// ============================================================================
// AETHERIA: SHATTERED SPIRE - HYBRID LAN (SOCKET.IO) + PEERJS FALLBACK NETWORK
// ============================================================================
// Features:
// - Primary: Same-Wi-Fi LAN sub-15ms Socket.io with LAN IP auto-discovery QR code
// - Online Fallback: Seamless PeerJS WebRTC P2P when LAN node server is not running
// - 4-Digit Spire Room Codes ('spire-{code}')
// - 1600px Server Interest Management
// - Shared Starfall Cartography, Tactical Pings, Rally Beacons, Overdrive & Co-op Vaults

import { io, Socket } from 'socket.io-client';
import Peer, { DataConnection } from 'peerjs';
import { CoopVaultDef, HeroId, RallyBeacon, TacticalPing } from './types';
import { NetSync } from './net/NetSync';

const DEFAULT_WS_URL = (import.meta as any).env?.VITE_WS_URL || 'ws://localhost:3000';

export interface LanInfo {
  lanIp: string;
  port: number;
  serverUrl: string;
  joinUrl?: string;
  qrDataUrl: string;
  rooms?: { code: string; hostName: string; playerCount: number; maxPlayers: number }[];
  activeRooms?: { code: string; hostName: string; playerCount: number; maxPlayers: number }[];
}

export class NetworkManager {
  private socket: Socket | null = null;
  public mode: 'solo' | 'host' | 'client' = 'solo';
  public roomCode: string | null = null;
  public localId: string = 'p_' + Math.random().toString(36).slice(2, 8);
  private lastSyncTime = 0;

  // Senior Multiplayer Netcode Engine
  public netSync: NetSync = NetSync.getInstance();
  private pingHeartbeatTimer: any = null;

  // PeerJS WebRTC P2P Fallback
  public isPeerFallback = false;
  private peer: Peer | null = null;
  private peerConnections: Map<string, DataConnection> = new Map();
  private clientPeerConn: DataConnection | null = null;

  // Callbacks
  public onPlayerJoined?: (data: { id: string; name: string; heroId: HeroId; realmId?: string }) => void;
  public onPlayerLeft?: (data: { id: string }) => void;
  public onHostMigrated?: (data: { previousHostId: string; newHostId: string; newHostName: string; roomCode: string; roster: any; isHost: boolean }) => void;
  public onWorldState?: (payload: any) => void;
  public onRemoteClientSync?: (data: { id: string; x: number; y: number; angle: number; anim: number; realmId?: string }) => void;
  public onRemoteAction?: (data: { id: string; act: string; angle: number; extra?: any }) => void;
  public onCutIn?: (data: any) => void;
  public onToast?: (data: { msg: string; kind?: 'info' | 'success' | 'danger' }) => void;
  public onRemoteCartographyReveal?: (data: { cells: number[] }) => void;
  public onRemoteTacticalPing?: (data: TacticalPing) => void;
  public onRemoteRallyBeacon?: (data: RallyBeacon) => void;
  public onRemoteStarfallOverdrive?: (data: { charge: number; triggered: boolean }) => void;
  public onRemoteCoopVaultSync?: (data: CoopVaultDef) => void;
  public onWorldInteractSync?: (data: any) => void;

  public async fetchLanInfo(): Promise<LanInfo | null> {
    try {
      const res = await fetch('/api/lan-info');
      if (res.ok) {
        return (await res.json()) as LanInfo;
      }
    } catch (e) {
      console.warn('Could not fetch LAN info from local server', e);
    }
    return null;
  }

  // =========================================================================
  // HOST ROOM (SOCKET.IO PRIMARY WITH PEERJS FALLBACK)
  // =========================================================================
  public host(
    playerName: string,
    heroId: HeroId,
    onReady: (code: string) => void,
    onError: (err: string) => void
  ) {
    const code = String(Math.floor(1000 + Math.random() * 9000));

    // Try LAN Socket.io first
    try {
      this.socket = io(DEFAULT_WS_URL, {
        reconnection: false,
        timeout: 2500,
        transports: ['websocket', 'polling']
      });

      this.socket.on('connect', () => {
        this.localId = this.socket!.id!;
        this.isPeerFallback = false;
        this.socket!.emit('create_room', { code, name: playerName, heroId }, (res: any) => {
          if (res.success) {
            this.mode = 'host';
            this.roomCode = res.code;
            this.netSync.telemetry.setTransport('socket');
            this.setupSocketListeners();
            this.startPingHeartbeat();
            onReady(res.code);
          } else {
            this.startPeerHostFallback(code, playerName, heroId, onReady, onError);
          }
        });
      });

      this.socket.on('connect_error', () => {
        console.info('[Network] LAN Socket.io unreachable, activating PeerJS P2P fallback...');
        this.startPeerHostFallback(code, playerName, heroId, onReady, onError);
      });
    } catch (e: any) {
      this.startPeerHostFallback(code, playerName, heroId, onReady, onError);
    }
  }

  private startPeerHostFallback(
    code: string,
    playerName: string,
    heroId: HeroId,
    onReady: (code: string) => void,
    onError: (err: string) => void
  ) {
    this.isPeerFallback = true;
    this.mode = 'host';
    this.roomCode = code;

    try {
      const peerId = `aetheria-spire-${code}`;
      this.peer = new Peer(peerId, { debug: 1 });

      this.peer.on('open', (id) => {
        this.localId = id;
        this.netSync.telemetry.setTransport('p2p');
        this.setupPeerHostListeners();
        this.startPingHeartbeat();
        onReady(code);
      });

      this.peer.on('error', (err: any) => {
        // If peerId exists, try random fallback
        if (err.type === 'unavailable-id') {
          const altCode = String(Math.floor(1000 + Math.random() * 9000));
          this.startPeerHostFallback(altCode, playerName, heroId, onReady, onError);
        } else {
          onError(`PeerJS Host error: ${err.message}`);
        }
      });
    } catch (err: any) {
      onError(`Failed to start P2P Host: ${err.message}`);
    }
  }

  // =========================================================================
  // JOIN ROOM (SOCKET.IO PRIMARY WITH PEERJS FALLBACK)
  // =========================================================================
  public join(
    targetUrl: string,
    code: string,
    playerName: string,
    heroId: HeroId,
    onSuccess: () => void,
    onError: (err: string) => void
  ) {
    const cleanCode = code.trim();

    try {
      const baseUrl = targetUrl ? (targetUrl.startsWith('http') || targetUrl.startsWith('ws') ? targetUrl : `http://${targetUrl}`) : DEFAULT_WS_URL;
      this.socket = io(baseUrl, {
        reconnection: false,
        timeout: 2500,
        transports: ['websocket', 'polling']
      });

      this.socket.on('connect', () => {
        this.localId = this.socket!.id!;
        this.isPeerFallback = false;
        this.socket!.emit('join_room', { code: cleanCode, name: playerName, heroId }, (res: any) => {
          if (res.success) {
            this.mode = 'client';
            this.roomCode = res.code;
            this.netSync.telemetry.setTransport('socket');
            this.setupSocketListeners();
            this.startPingHeartbeat();
            onSuccess();
          } else {
            this.startPeerJoinFallback(cleanCode, playerName, heroId, onSuccess, onError);
          }
        });
      });

      this.socket.on('connect_error', () => {
        console.info('[Network] Socket.io unreachable, attempting PeerJS P2P join...');
        this.startPeerJoinFallback(cleanCode, playerName, heroId, onSuccess, onError);
      });
    } catch (e: any) {
      this.startPeerJoinFallback(cleanCode, playerName, heroId, onSuccess, onError);
    }
  }

  private startPeerJoinFallback(
    code: string,
    playerName: string,
    heroId: HeroId,
    onSuccess: () => void,
    onError: (err: string) => void
  ) {
    this.isPeerFallback = true;
    this.mode = 'client';
    this.roomCode = code;

    try {
      this.peer = new Peer({ debug: 1 });

      this.peer.on('open', (myId) => {
        this.localId = myId;
        const hostPeerId = `aetheria-spire-${code}`;
        const conn = this.peer!.connect(hostPeerId, { reliable: true });

        conn.on('open', () => {
          this.clientPeerConn = conn;
          this.netSync.telemetry.setTransport('p2p');
          conn.send({
            type: 'player_joined',
            data: { id: myId, name: playerName, heroId, realmId: 'realm_01_verdant_reach' }
          });
          this.setupPeerClientListeners(conn);
          this.startPingHeartbeat();
          onSuccess();
        });

        conn.on('error', (err) => {
          onError(`PeerJS connection error: ${err}`);
        });

        setTimeout(() => {
          if (!this.clientPeerConn) {
            onError(`Could not find Spire Host "${code}". Verify Room Code and LAN Wi-Fi.`);
          }
        }, 5000);
      });

      this.peer.on('error', (err: any) => {
        onError(`PeerJS client error: ${err.message}`);
      });
    } catch (err: any) {
      onError(`Failed to join via P2P: ${err.message}`);
    }
  }

  // =========================================================================
  // LISTENERS SETUP
  // =========================================================================
  private setupSocketListeners() {
    if (!this.socket) return;

    this.socket.on('player_joined', (data) => this.onPlayerJoined?.(data));
    this.socket.on('player_left', (data) => this.onPlayerLeft?.(data));
    this.socket.on('host_migrated', (data: any) => {
      const isHost = (this.socket && data.newHostId === this.socket.id) || data.newHostId === this.localId;
      if (isHost) {
        this.mode = 'host';
        this.onToast?.({ msg: '👑 The previous host disconnected. You are now the Room Host!', kind: 'success' });
      } else {
        this.onToast?.({ msg: `👑 Room Host migrated to ${data.newHostName}.`, kind: 'info' });
      }
      this.onHostMigrated?.({ ...data, isHost });
    });
    this.socket.on('world_state', (payload) => this.onWorldState?.(payload));
    this.socket.on('remote_client_sync', (data) => this.onRemoteClientSync?.(data));
    this.socket.on('client_pos', (data) => this.onRemoteClientSync?.(data));
    this.socket.on('remote_player_action', (data) => this.onRemoteAction?.(data));
    this.socket.on('client_action', (data) => this.onRemoteAction?.(data));
    this.socket.on('world_interact_sync', (data) => this.onWorldInteractSync?.(data));
    this.socket.on('cutin', (data) => this.onCutIn?.(data));
    this.socket.on('toast', (data) => this.onToast?.(data));
    this.socket.on('remote_cartography_reveal', (data) => this.onRemoteCartographyReveal?.(data));
    this.socket.on('remote_tactical_ping', (data) => this.onRemoteTacticalPing?.(data));
    this.socket.on('remote_rally_beacon', (data) => this.onRemoteRallyBeacon?.(data));
    this.socket.on('remote_starfall_overdrive', (data) => this.onRemoteStarfallOverdrive?.(data));
    this.socket.on('remote_coop_vault_sync', (data) => this.onRemoteCoopVaultSync?.(data));
    this.socket.on('net:pong', (data: any) => {
      if (data && data.t) {
        this.netSync.telemetry.recordPing(Date.now() - data.t);
      }
    });
    this.socket.on('disconnect', () => {
      this.netSync.reconnect.triggerReconnection('Socket disconnected');
    });
    this.socket.on('connect_error', () => {
      this.netSync.reconnect.triggerReconnection('Socket connection error');
    });
  }

  private setupPeerHostListeners() {
    if (!this.peer) return;

    this.peer.on('connection', (conn) => {
      this.peerConnections.set(conn.peer, conn);

      conn.on('data', (packet: any) => {
        if (!packet || !packet.type) return;

        if (packet.type === 'player_joined') {
          this.onPlayerJoined?.(packet.data);
          // Broadcast to other peers
          this.broadcastPeerPacket(packet, conn.peer);
        } else if (packet.type === 'net:ping') {
          conn.send({ type: 'net:pong', data: packet.data });
        } else if (packet.type === 'net:pong' && packet.data?.t) {
          this.netSync.telemetry.recordPing(Date.now() - packet.data.t);
        } else if (packet.type === 'client_sync') {
          this.onRemoteClientSync?.({ id: conn.peer, ...packet.data });
          this.broadcastPeerPacket({ type: 'remote_client_sync', data: { id: conn.peer, ...packet.data } }, conn.peer);
        } else if (packet.type === 'player_action') {
          this.onRemoteAction?.({ id: conn.peer, ...packet.data });
          this.broadcastPeerPacket({ type: 'remote_player_action', data: { id: conn.peer, ...packet.data } }, conn.peer);
        } else {
          this.handleIncomingPeerEvent(packet.type, packet.data);
          this.broadcastPeerPacket(packet, conn.peer);
        }
      });

      conn.on('close', () => {
        this.peerConnections.delete(conn.peer);
        this.onPlayerLeft?.({ id: conn.peer });
        this.broadcastPeerPacket({ type: 'player_left', data: { id: conn.peer } });
      });
    });
  }

  private setupPeerClientListeners(conn: DataConnection) {
    conn.on('data', (packet: any) => {
      if (!packet || !packet.type) return;
      if (packet.type === 'net:ping') {
        conn.send({ type: 'net:pong', data: packet.data });
        return;
      } else if (packet.type === 'net:pong' && packet.data?.t) {
        this.netSync.telemetry.recordPing(Date.now() - packet.data.t);
        return;
      }
      this.handleIncomingPeerEvent(packet.type, packet.data);
    });
    conn.on('close', () => {
      this.netSync.reconnect.triggerReconnection('P2P Host connection closed');
    });
  }

  private handleIncomingPeerEvent(type: string, data: any) {
    if (type === 'world_state') this.onWorldState?.(data);
    else if (type === 'remote_client_sync') this.onRemoteClientSync?.(data);
    else if (type === 'remote_player_action') this.onRemoteAction?.(data);
    else if (type === 'cutin') this.onCutIn?.(data);
    else if (type === 'toast') this.onToast?.(data);
    else if (type === 'remote_cartography_reveal') this.onRemoteCartographyReveal?.(data);
    else if (type === 'remote_tactical_ping') this.onRemoteTacticalPing?.(data);
    else if (type === 'remote_rally_beacon') this.onRemoteRallyBeacon?.(data);
    else if (type === 'remote_starfall_overdrive') this.onRemoteStarfallOverdrive?.(data);
    else if (type === 'remote_coop_vault_sync') this.onRemoteCoopVaultSync?.(data);
    else if (type === 'world_interact_sync') this.onWorldInteractSync?.(data);
  }

  private broadcastPeerPacket(packet: any, excludePeerId?: string) {
    for (const [peerId, conn] of this.peerConnections.entries()) {
      if (peerId !== excludePeerId && conn.open) {
        conn.send(packet);
      }
    }
  }

  // =========================================================================
  // PACKET SENDER METHODS (UNIFIED SOCKET.IO + PEERJS)
  // =========================================================================
  public sendClientSync(x: number, y: number, angle: number, anim: number, realmId?: string) {
    if (this.mode !== 'client') return;
    const payload = {
      x: Math.round(x),
      y: Math.round(y),
      angle: +angle.toFixed(2),
      anim: +anim.toFixed(2),
      realmId
    };

    if (this.isPeerFallback && this.clientPeerConn?.open) {
      this.clientPeerConn.send({ type: 'client_sync', data: payload });
    } else if (this.socket && this.socket.connected) {
      this.socket.emit('client_sync', payload);
    }
  }

  public sendHostState(payload: any, now: number) {
    if (this.mode !== 'host') return;
    if (now - this.lastSyncTime < 50) return; // 20Hz broadcast
    this.lastSyncTime = now;

    if (this.isPeerFallback) {
      this.broadcastPeerPacket({ type: 'world_state', data: payload });
    } else if (this.socket && this.socket.connected) {
      this.socket.emit('host_world_state', payload);
    }
  }

  public sendAction(act: string, angle: number, extra?: any) {
    const payload = { act, angle, extra };
    if (this.isPeerFallback && this.clientPeerConn?.open) {
      this.clientPeerConn.send({ type: 'player_action', data: payload });
    } else if (this.socket && this.socket.connected) {
      this.socket.emit('player_action', payload);
    }
  }

  public broadcastCutIn(data: any) {
    if (this.isPeerFallback) {
      this.broadcastPeerPacket({ type: 'cutin', data });
    } else if (this.socket && this.socket.connected) {
      this.socket.emit('broadcast_cutin', data);
    }
  }

  public broadcastToast(msg: string, kind: 'info' | 'success' | 'danger' = 'info') {
    if (this.isPeerFallback) {
      this.broadcastPeerPacket({ type: 'toast', data: { msg, kind } });
    } else if (this.socket && this.socket.connected) {
      this.socket.emit('broadcast_toast', { msg, kind });
    }
  }

  public broadcastCartographyReveal(cells: number[]) {
    if (this.isPeerFallback) {
      this.broadcastPeerPacket({ type: 'remote_cartography_reveal', data: { cells } });
    } else if (this.socket && this.socket.connected) {
      this.socket.emit('cartography_reveal', { cells });
    }
  }

  public broadcastTacticalPing(ping: TacticalPing) {
    if (this.isPeerFallback) {
      this.broadcastPeerPacket({ type: 'remote_tactical_ping', data: ping });
    } else if (this.socket && this.socket.connected) {
      this.socket.emit('tactical_ping', ping);
    }
  }

  public broadcastRallyBeacon(beacon: RallyBeacon) {
    if (this.isPeerFallback) {
      this.broadcastPeerPacket({ type: 'remote_rally_beacon', data: beacon });
    } else if (this.socket && this.socket.connected) {
      this.socket.emit('rally_beacon', beacon);
    }
  }

  public broadcastStarfallOverdrive(charge: number, triggered = false) {
    if (this.isPeerFallback) {
      this.broadcastPeerPacket({ type: 'remote_starfall_overdrive', data: { charge, triggered } });
    } else if (this.socket && this.socket.connected) {
      this.socket.emit('starfall_overdrive', { charge, triggered });
    }
  }

  public broadcastCoopVaultSync(vault: CoopVaultDef) {
    if (this.isPeerFallback) {
      this.broadcastPeerPacket({ type: 'remote_coop_vault_sync', data: vault });
    } else if (this.socket && this.socket.connected) {
      this.socket.emit('coop_vault_sync', vault);
    }
  }

  public broadcastWorldInteract(data: any) {
    if (this.isPeerFallback) {
      this.broadcastPeerPacket({ type: 'world_interact_sync', data });
    } else if (this.socket && this.socket.connected) {
      this.socket.emit('world_interact_sync', data);
    }
  }

  public getInviteLink(): string {
    if (!this.roomCode) return window.location.href;
    const base = window.location.origin + window.location.pathname;
    return `${base}?room=${encodeURIComponent(this.roomCode)}`;
  }

  public hostGlobal(
    playerName: string,
    heroId: HeroId,
    onReady: (code: string) => void,
    onError: (err: string) => void
  ) {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    this.startPeerHostFallback(code, playerName, heroId, onReady, onError);
  }

  public hostLan(
    playerName: string,
    heroId: HeroId,
    onReady: (code: string) => void,
    onError: (err: string) => void
  ) {
    this.host(playerName, heroId, onReady, onError);
  }

  public joinSpire(
    code: string,
    playerName: string,
    heroId: HeroId,
    preferMode: 'auto' | 'socket' | 'p2p' = 'auto',
    onSuccess: () => void,
    onError: (err: string) => void
  ) {
    const cleanCode = code.trim();
    if (preferMode === 'p2p') {
      this.startPeerJoinFallback(cleanCode, playerName, heroId, onSuccess, onError);
      return;
    }
    // Try LAN socket first, fallback to P2P automatically
    this.join('', cleanCode, playerName, heroId, onSuccess, (err) => {
      if (preferMode === 'auto') {
        console.info('[Network] Socket join failed, trying P2P WebRTC fallback...');
        this.startPeerJoinFallback(cleanCode, playerName, heroId, onSuccess, onError);
      } else {
        onError(err);
      }
    });
  }

  public isConnected(): boolean {
    if (this.isPeerFallback) {
      return this.mode === 'host' ? this.peerConnections.size > 0 : !!(this.clientPeerConn?.open);
    }
    return !!(this.socket && this.socket.connected);
  }

  public startPingHeartbeat() {
    this.stopPingHeartbeat();
    this.pingHeartbeatTimer = setInterval(() => {
      const now = Date.now();
      if (this.socket && this.socket.connected) {
        this.socket.emit('net:ping', { t: now }, (res: any) => {
          if (res && res.t) {
            this.netSync.telemetry.recordPing(Date.now() - res.t);
          }
        });
      } else if (this.isPeerFallback && this.clientPeerConn?.open) {
        this.clientPeerConn.send({ type: 'net:ping', data: { t: now } });
      }
    }, 1500);
  }

  public stopPingHeartbeat() {
    if (this.pingHeartbeatTimer) {
      clearInterval(this.pingHeartbeatTimer);
      this.pingHeartbeatTimer = null;
    }
  }

  public disconnect() {
    this.stopPingHeartbeat();
    try {
      if (this.socket) {
        this.socket.disconnect();
        this.socket = null;
      }
      if (this.peer) {
        this.peer.destroy();
        this.peer = null;
      }
      for (const c of this.peerConnections.values()) c.close();
      this.peerConnections.clear();
      this.clientPeerConn = null;
    } catch {}
    this.mode = 'solo';
    this.roomCode = null;
    this.netSync.telemetry.setTransport('solo');
  }
}
