/**
 * ============================================================================
 * AETHERIA: SHATTERED SPIRE — PLAY-ANYWHERE NETWORK MANAGER (ONLINE + LAN)
 * ============================================================================
 * Lets 2–6 players play together from ANYWHERE in the world (different Wi-Fi,
 * 4G/5G mobile data, or same Wi-Fi LAN) at $0 cost.
 *
 * MODES SUPPORTED AUTOMATICALLY:
 *   1. 'socket' (LAN or Cloud Server): Connects to server.js / server.cjs
 *   2. 'peerjs' (Global WebRTC P2P): Zero-backend global multiplayer
 *      using 4-digit Room Codes & 1-click Invite Links (?join=4821&net=p2p).
 *   3. 'offline' (Solo Play)
 * ============================================================================
 */

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' }
];

export interface AnywhereNetCallbacks {
  onPlayerJoin?: (player: any) => void;
  onPlayerLeave?: (data: { id: string; name?: string }) => void;
  onWorldState?: (snapshot: any) => void;
  onClientPos?: (pos: any) => void;
  onClientAction?: (act: any) => void;
  onEvent?: (payload: any) => void;
  onWorldInteractSync?: (data: any) => void;
  onStatus?: (message: string, kind: 'info' | 'success' | 'danger') => void;
  onHostMigrated?: (data: { previousHostId: string; newHostId: string; newHostName: string; isYou: boolean }) => void;
}

export class AnywhereNetworkManager {
  public callbacks: AnywhereNetCallbacks;
  public transport: 'socket' | 'peerjs' | 'offline';
  public role: 'solo' | 'host' | 'client';
  public roomCode: string | null;
  public localId: string;
  public maxPlayers: number;

  // Socket.io state
  public socket: any;
  public serverUrl: string | null;

  // PeerJS (Global WebRTC P2P) state
  public peer: any;
  public peerConns: Map<string, any>;
  public hostConn: any;
  private lastSyncMs: number;

  constructor(callbacks: AnywhereNetCallbacks = {}) {
    this.callbacks = callbacks;
    this.transport = 'offline';
    this.role = 'solo';
    this.roomCode = null;
    this.localId = 'p_' + Math.random().toString(36).slice(2, 8);
    this.maxPlayers = 6;

    this.socket = null;
    this.serverUrl = null;

    this.peer = null;
    this.peerConns = new Map();
    this.hostConn = null;
    this.lastSyncMs = 0;
  }

  public emitStatus(message: string, kind: 'info' | 'success' | 'danger' = 'info') {
    if (typeof this.callbacks.onStatus === 'function') {
      this.callbacks.onStatus(message, kind);
    }
  }

  /**
   * Detects if a Socket.io server is reachable, and inspects URL parameters
   * for 1-click Invite Links (?join=4821&net=p2p).
   */
  public async detectEnvironment(customCloudServerUrl: string | null = null): Promise<{
    hasSocketServer: boolean;
    lanInfo: any;
    inviteCode: string | null;
    inviteNet: string | null;
  }> {
    const params = new URLSearchParams(window.location.search);
    const inviteCode = params.get('room') || params.get('join');
    const inviteNet = params.get('net');

    let lanInfo: any = null;
    const probeBase = customCloudServerUrl || '';
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 2000);
      const res = await fetch(`${probeBase}/api/lan-info`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        lanInfo = await res.json();
        this.serverUrl = customCloudServerUrl || (import.meta as any).env?.VITE_WS_URL || 'ws://localhost:3000';
      }
    } catch {
      lanInfo = null;
    }

    return {
      hasSocketServer: !!lanInfo,
      lanInfo,
      inviteCode,
      inviteNet
    };
  }

  /**
   * Generates a 1-click Shareable Invite Link for WhatsApp / Discord / LAN
   */
  public getInviteLink(): string {
    if (!this.roomCode) return window.location.href;
    const base = window.location.origin + window.location.pathname;
    return `${base}?room=${encodeURIComponent(this.roomCode)}`;
  }

  /* ==========================================================================
     HOST A ROOM (Prefer 'p2p' for Global Play-Anywhere, 'socket' for LAN)
     ========================================================================== */
  public async hostRoom({
    playerName,
    heroId,
    realm = 'Verdant Reach',
    preferMode = 'auto'
  }: {
    playerName?: string;
    heroId?: string;
    realm?: string;
    preferMode?: 'auto' | 'socket' | 'p2p';
  } = {}): Promise<{ code: string; transport: string; inviteUrl: string; lanUrl?: string }> {
    this.disconnect();
    const useSocket =
      preferMode === 'socket' ||
      (preferMode === 'auto' && this.serverUrl && typeof (window as any).io !== 'undefined');

    if (useSocket) {
      return this.hostViaSocket({ playerName, heroId, realm });
    }
    return this.hostViaPeerJS({ playerName, heroId, realm });
  }

  private hostViaSocket({
    playerName,
    heroId,
    realm
  }: {
    playerName?: string;
    heroId?: string;
    realm?: string;
  }): Promise<{ code: string; transport: string; inviteUrl: string; lanUrl?: string }> {
    return new Promise((resolve, reject) => {
      try {
        const io = (window as any).io;
        if (!io) {
          reject(new Error('Socket.io library not loaded.'));
          return;
        }
        this.socket = io(this.serverUrl || undefined, { transports: ['websocket', 'polling'] });
        this.transport = 'socket';

        this.socket.on('connect', () => {
          this.localId = this.socket.id;
          this.socket.emit('host_room', { playerName, heroId, realm }, (res: any) => {
            if (!res || !res.ok) {
              reject(new Error(res?.error || 'Failed to host on server.'));
              return;
            }
            this.role = 'host';
            this.roomCode = res.code;
            this.bindSocketListeners();
            this.emitStatus(`Hosted Realm ${res.code} (LAN Server Online)`, 'success');
            resolve({
              code: res.code,
              transport: 'socket',
              inviteUrl: this.getInviteLink(),
              lanUrl: res.lanUrl
            });
          });
        });

        this.socket.on('connect_error', () => {
          reject(new Error('Could not reach Socket.io server. Try Global P2P instead.'));
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  private hostViaPeerJS({
    playerName,
    heroId,
    realm
  }: {
    playerName?: string;
    heroId?: string;
    realm?: string;
  }): Promise<{ code: string; transport: string; inviteUrl: string }> {
    return new Promise((resolve, reject) => {
      try {
        const PeerClass = (window as any).Peer;
        if (!PeerClass) {
          reject(new Error('PeerJS library not loaded. Make sure PeerJS script is loaded.'));
          return;
        }
        const code = String(Math.floor(1000 + Math.random() * 9000));
        this.peer = new PeerClass(`aetheria-global-${code}`, {
          config: { iceServers: ICE_SERVERS }
        });
        this.transport = 'peerjs';

        const timeout = setTimeout(() => reject(new Error('Global signaling server timed out.')), 9000);

        this.peer.on('open', (id: string) => {
          clearTimeout(timeout);
          this.localId = id;
          this.role = 'host';
          this.roomCode = code;
          this.emitStatus(`Global Spire ${code} Open! Share link with friends worldwide.`, 'success');
          resolve({ code, transport: 'peerjs', inviteUrl: this.getInviteLink() });
        });

        this.peer.on('connection', (conn: any) => {
          if (this.peerConns.size >= this.maxPlayers - 1) {
            conn.on('open', () => {
              conn.send({ type: 'ROOM_FULL' });
              conn.close();
            });
            return;
          }
          this.peerConns.set(conn.peer, conn);
          conn.on('data', (msg: any) => this.handlePeerHostMessage(conn, msg));
          conn.on('close', () => {
            this.peerConns.delete(conn.peer);
            this.callbacks.onPlayerLeave?.({ id: conn.peer });
          });
        });

        this.peer.on('error', (err: any) => {
          clearTimeout(timeout);
          reject(new Error(`Global P2P error (${err.type}). Try hosting again.`));
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  /* ==========================================================================
     JOIN A ROOM FROM ANYWHERE (By 4-Digit Code or 1-Click Invite Link)
     ========================================================================== */
  public async joinRoom({
    code,
    playerName,
    heroId,
    preferMode = 'auto'
  }: {
    code?: string;
    playerName?: string;
    heroId?: string;
    preferMode?: 'auto' | 'socket' | 'p2p';
  } = {}): Promise<{ code: string; transport: string; players?: any }> {
    this.disconnect();
    const cleanCode = String(code || '').trim().replace(/[^0-9A-Za-z]/g, '');
    if (!cleanCode) throw new Error('Please enter a valid 4-digit Room Code.');

    const useSocket =
      preferMode === 'socket' ||
      (preferMode === 'auto' && this.serverUrl && typeof (window as any).io !== 'undefined');

    if (useSocket) {
      try {
        return await this.joinViaSocket({ code: cleanCode, playerName, heroId });
      } catch (e) {
        if (preferMode === 'auto') {
          return this.joinViaPeerJS({ code: cleanCode, playerName, heroId });
        }
        throw e;
      }
    }
    return this.joinViaPeerJS({ code: cleanCode, playerName, heroId });
  }

  private joinViaSocket({
    code,
    playerName,
    heroId
  }: {
    code: string;
    playerName?: string;
    heroId?: string;
  }): Promise<{ code: string; transport: string; players?: any }> {
    return new Promise((resolve, reject) => {
      try {
        const io = (window as any).io;
        if (!io) {
          reject(new Error('Socket.io library not loaded.'));
          return;
        }
        this.socket = io(this.serverUrl || undefined, { transports: ['websocket', 'polling'] });
        this.transport = 'socket';

        this.socket.on('connect', () => {
          this.localId = this.socket.id;
          this.socket.emit('join_room', { code, playerName, heroId }, (res: any) => {
            if (!res || !res.ok) {
              this.socket.disconnect();
              reject(new Error(res?.error || 'Room not found on server.'));
              return;
            }
            this.role = 'client';
            this.roomCode = code;
            this.bindSocketListeners();
            this.emitStatus(`Joined Spire ${code}!`, 'success');
            resolve({ code, transport: 'socket', players: res.players });
          });
        });

        this.socket.on('connect_error', () => reject(new Error('Server unreachable.')));
      } catch (err) {
        reject(err);
      }
    });
  }

  private joinViaPeerJS({
    code,
    playerName,
    heroId
  }: {
    code: string;
    playerName?: string;
    heroId?: string;
  }): Promise<{ code: string; transport: string }> {
    return new Promise((resolve, reject) => {
      try {
        const PeerClass = (window as any).Peer;
        if (!PeerClass) {
          reject(new Error('PeerJS library not loaded.'));
          return;
        }
        this.peer = new PeerClass(undefined, { config: { iceServers: ICE_SERVERS } });
        this.transport = 'peerjs';

        const timeout = setTimeout(
          () => reject(new Error('Connection timed out. Verify Host Spire Code is active.')),
          10000
        );

        this.peer.on('open', (myId: string) => {
          this.localId = myId;
          const conn = this.peer.connect(`aetheria-global-${code}`, { reliable: true });
          this.hostConn = conn;

          conn.on('open', () => {
            clearTimeout(timeout);
            this.role = 'client';
            this.roomCode = code;
            conn.send({ type: 'JOIN', id: myId, name: playerName, heroId });
            this.emitStatus(`Connected to Global Spire ${code}!`, 'success');
            resolve({ code, transport: 'peerjs' });
          });

          conn.on('data', (msg: any) => this.handlePeerClientMessage(msg));
          conn.on('close', () => this.emitStatus('Disconnected from Host.', 'danger'));
          conn.on('error', (err: any) => {
            clearTimeout(timeout);
            reject(new Error('Peer connection error: ' + err.message));
          });
        });

        this.peer.on('error', (err: any) => {
          clearTimeout(timeout);
          reject(new Error(`Could not find Global Spire ${code} (${err.type}).`));
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  /* ==========================================================================
     INTERNAL MESSAGE ROUTING
     ========================================================================== */
  private bindSocketListeners() {
    this.socket.on('player_joined', (p: any) => this.callbacks.onPlayerJoin?.(p));
    this.socket.on('player_left', (p: any) => this.callbacks.onPlayerLeave?.(p));
    this.socket.on('host_migrated', (data: any) => {
      const isYou = data.newHostId === this.localId || (this.socket && data.newHostId === this.socket.id);
      if (isYou) {
        this.role = 'host';
        this.emitStatus('👑 The previous host disconnected. You are now the Room Host!', 'success');
      } else {
        this.emitStatus(`👑 Host migrated to ${data.newHostName}.`, 'info');
      }
      this.callbacks.onHostMigrated?.({ ...data, isYou });
    });
    this.socket.on('world_state', (snap: any) => this.callbacks.onWorldState?.(snap));
    this.socket.on('client_pos', (pos: any) => this.callbacks.onClientPos?.(pos));
    this.socket.on('client_action', (act: any) => this.callbacks.onClientAction?.(act));
    this.socket.on('broadcast_event', (ev: any) => this.callbacks.onEvent?.(ev));
    this.socket.on('world_interact_sync', (data: any) => this.callbacks.onWorldInteractSync?.(data));
  }

  private handlePeerHostMessage(conn: any, msg: any) {
    if (!msg || !msg.type) return;
    if (msg.type === 'JOIN') {
      this.callbacks.onPlayerJoin?.({ id: conn.peer, name: msg.name, heroId: msg.heroId });
    } else if (msg.type === 'POS') {
      this.callbacks.onClientPos?.({ id: conn.peer, ...msg });
    } else if (msg.type === 'ACT') {
      this.callbacks.onClientAction?.({ id: conn.peer, ...msg });
    } else if (msg.type === 'INTERACT') {
      this.callbacks.onWorldInteractSync?.(msg.data);
      // Fan out to all other clients
      for (const [id, c] of this.peerConns.entries()) {
        if (id !== conn.peer && c.open) {
          c.send({ type: 'INTERACT', data: msg.data });
        }
      }
    }
  }

  private handlePeerClientMessage(msg: any) {
    if (!msg || !msg.type) return;
    if (msg.type === 'ROOM_FULL') this.emitStatus('Spire is full (6/6 players).', 'danger');
    else if (msg.type === 'WORLD_STATE') this.callbacks.onWorldState?.(msg.snapshot);
    else if (msg.type === 'EVENT') this.callbacks.onEvent?.(msg.payload);
    else if (msg.type === 'INTERACT') this.callbacks.onWorldInteractSync?.(msg.data);
  }

  /* ==========================================================================
     GAME LOOP SEND HELPERS (20Hz Throttled World Sync + Instant Actions)
     ========================================================================== */
  public sendWorldState(snapshot: any, nowMs = performance.now()) {
    if (this.role !== 'host' || nowMs - this.lastSyncMs < 50) return;
    this.lastSyncMs = nowMs;

    if (this.transport === 'socket' && this.socket?.connected) {
      this.socket.emit('world_state', snapshot);
    } else if (this.transport === 'peerjs') {
      for (const conn of this.peerConns.values()) {
        if (conn.open) conn.send({ type: 'WORLD_STATE', snapshot });
      }
    }
  }

  public sendClientPosition(posData: any, nowMs = performance.now()) {
    if (this.role !== 'client' || nowMs - this.lastSyncMs < 50) return;
    this.lastSyncMs = nowMs;

    if (this.transport === 'socket' && this.socket?.connected) {
      this.socket.emit('client_pos', posData);
    } else if (this.transport === 'peerjs' && this.hostConn?.open) {
      this.hostConn.send({ type: 'POS', ...posData });
    }
  }

  public sendClientAction(actionData: any) {
    if (this.role !== 'client') return;
    if (this.transport === 'socket' && this.socket?.connected) {
      this.socket.emit('client_action', actionData);
    } else if (this.transport === 'peerjs' && this.hostConn?.open) {
      this.hostConn.send({ type: 'ACT', ...actionData });
    }
  }

  public broadcastEvent(payload: any) {
    if (this.transport === 'socket' && this.socket?.connected) {
      this.socket.emit('broadcast_event', payload);
    } else if (this.transport === 'peerjs') {
      if (this.role === 'host') {
        for (const conn of this.peerConns.values()) {
          if (conn.open) conn.send({ type: 'EVENT', payload });
        }
      } else if (this.hostConn?.open) {
        this.hostConn.send({ type: 'EVENT', payload });
      }
    }
  }

  public broadcastWorldInteract(data: any) {
    if (this.transport === 'socket' && this.socket?.connected) {
      this.socket.emit('world_interact_sync', data);
    } else if (this.transport === 'peerjs') {
      if (this.role === 'host') {
        for (const conn of this.peerConns.values()) {
          if (conn.open) conn.send({ type: 'INTERACT', data });
        }
      } else if (this.hostConn?.open) {
        this.hostConn.send({ type: 'INTERACT', data });
      }
    }
  }

  public disconnect() {
    try {
      if (this.socket) {
        this.socket.disconnect();
        this.socket = null;
      }
      if (this.hostConn) {
        this.hostConn.close();
        this.hostConn = null;
      }
      for (const c of this.peerConns.values()) c.close();
      this.peerConns.clear();
      if (this.peer) {
        this.peer.destroy();
        this.peer = null;
      }
    } catch {}
    this.role = 'solo';
    this.roomCode = null;
    this.transport = 'offline';
  }
}
