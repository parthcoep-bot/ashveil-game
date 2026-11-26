/**
 * ============================================================================
 * AETHERIA: SHATTERED SPIRE — PLAY-ANYWHERE NETWORK MANAGER (ONLINE + LAN)
 * ============================================================================
 * Lets 2–6 players play together from ANYWHERE in the world (different Wi-Fi,
 * 4G/5G mobile data, or same Wi-Fi LAN) at $0 cost.
 *
 * MODES SUPPORTED AUTOMATICALLY:
 *   1. 'lan_or_cloud' (Socket.io): Connects to server.js whether it's running
 *      on your laptop Wi-Fi, exposed via Cloudflare Tunnel, or hosted free on
 *      Render.com.
 *   2. 'global_p2p' (PeerJS WebRTC + STUN): Zero-backend global multiplayer
 *      using 4-digit Room Codes & 1-click Invite Links. Works on itch.io,
 *      Cloudflare Pages, GitHub Pages, or localhost!
 * ============================================================================
 */

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' }
];

export class AnywhereNetworkManager {
  constructor(callbacks = {}) {
    this.callbacks = callbacks; // { onPlayerJoin, onPlayerLeave, onWorldState, onClientPos, onClientAction, onEvent, onStatus }
    this.transport = 'offline'; // 'socket' | 'peerjs' | 'offline'
    this.role = 'solo';         // 'solo' | 'host' | 'client'
    this.roomCode = null;
    this.localId = 'p_' + Math.random().toString(36).slice(2, 8);
    this.maxPlayers = 6;

    // Socket.io state
    this.socket = null;
    this.serverUrl = null;

    // PeerJS (Global WebRTC P2P) state
    this.peer = null;
    this.peerConns = new Map(); // peerId -> DataConnection (Host)
    this.hostConn = null;       // DataConnection (Client)
    this.lastSyncMs = 0;
  }

  emitStatus(message, kind = 'info') {
    if (typeof this.callbacks.onStatus === 'function') {
      this.callbacks.onStatus(message, kind);
    }
  }

  /**
   * Detects if a Socket.io server (Local LAN or Cloud Render/Cloudflare) is reachable,
   * and checks URL parameters for a 1-click Invite Link (?join=4821&net=p2p).
   */
  async detectEnvironment(customCloudServerUrl = null) {
    const params = new URLSearchParams(window.location.search);
    const inviteCode = params.get('join');
    const inviteNet = params.get('net'); // 'p2p' or 'socket'

    let lanInfo = null;
    const probeBase = customCloudServerUrl || '';
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 2000);
      const res = await fetch(`${probeBase}/api/lan-info`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        lanInfo = await res.json();
        this.serverUrl = customCloudServerUrl || window.location.origin;
      }
    } catch (e) {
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
   * Generates a 1-click Shareable Invite Link for WhatsApp / Discord
   * Friends anywhere just tap the link to join your room immediately!
   */
  getInviteLink() {
    if (!this.roomCode) return window.location.href;
    const base = window.location.origin + window.location.pathname;
    const netParam = this.transport === 'peerjs' ? 'p2p' : 'socket';
    return `${base}?join=${encodeURIComponent(this.roomCode)}&net=${netParam}`;
  }

  /* ==========================================================================
     HOST A ROOM (Prefer 'p2p' for Global Play-Anywhere without a server,
                  or 'socket' for LAN / Cloud Server)
     ========================================================================== */
  async hostRoom({ playerName, heroId, realm = 'Verdant Reach', preferMode = 'auto' } = {}) {
    this.disconnect();
    const useSocket = (preferMode === 'socket') || (preferMode === 'auto' && this.serverUrl && typeof window.io !== 'undefined');

    if (useSocket) {
      return this.hostViaSocket({ playerName, heroId, realm });
    }
    return this.hostViaPeerJS({ playerName, heroId, realm });
  }

  hostViaSocket({ playerName, heroId, realm }) {
    return new Promise((resolve, reject) => {
      try {
        this.socket = window.io(this.serverUrl, { transports: ['websocket', 'polling'] });
        this.transport = 'socket';

        this.socket.on('connect', () => {
          this.localId = this.socket.id;
          this.socket.emit('host_room', { playerName, heroId, realm }, (res) => {
            if (!res || !res.ok) {
              reject(new Error(res?.error || 'Failed to host on server.'));
              return;
            }
            this.role = 'host';
            this.roomCode = res.code;
            this.bindSocketListeners();
            this.emitStatus(`Hosted Realm ${res.code} (Server Online)`, 'success');
            resolve({ code: res.code, transport: 'socket', inviteUrl: this.getInviteLink(), lanUrl: res.lanUrl });
          });
        });

        this.socket.on('connect_error', () => {
          reject(new Error('Could not reach Socket.io server. Switching to Global P2P recommended.'));
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  hostViaPeerJS({ playerName, heroId }) {
    return new Promise((resolve, reject) => {
      try {
        if (typeof window.Peer === 'undefined') {
          reject(new Error('PeerJS library not loaded. Include PeerJS script in index.html.'));
          return;
        }
        const code = String(Math.floor(1000 + Math.random() * 9000));
        this.peer = new window.Peer(`aetheria-global-${code}`, {
          config: { iceServers: ICE_SERVERS }
        });
        this.transport = 'peerjs';

        const timeout = setTimeout(() => reject(new Error('Global signaling server timed out.')), 9000);

        this.peer.on('open', (id) => {
          clearTimeout(timeout);
          this.localId = id;
          this.role = 'host';
          this.roomCode = code;
          this.emitStatus(`Global Spire ${code} Open! Friends anywhere can join.`, 'success');
          resolve({ code, transport: 'peerjs', inviteUrl: this.getInviteLink() });
        });

        this.peer.on('connection', (conn) => {
          if (this.peerConns.size >= this.maxPlayers - 1) {
            conn.on('open', () => { conn.send({ type: 'ROOM_FULL' }); conn.close(); });
            return;
          }
          this.peerConns.set(conn.peer, conn);
          conn.on('data', (msg) => this.handlePeerHostMessage(conn, msg));
          conn.on('close', () => {
            this.peerConns.delete(conn.peer);
            if (this.callbacks.onPlayerLeave) this.callbacks.onPlayerLeave({ id: conn.peer });
          });
        });

        this.peer.on('error', (err) => {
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
  async joinRoom({ code, playerName, heroId, preferMode = 'auto' } = {}) {
    this.disconnect();
    const cleanCode = String(code || '').trim().replace(/[^0-9A-Za-z]/g, '');
    if (!cleanCode) throw new Error('Please enter a valid 4-digit Room Code.');

    const useSocket = (preferMode === 'socket') || (preferMode === 'auto' && this.serverUrl && typeof window.io !== 'undefined');
    if (useSocket) {
      try {
        return await this.joinViaSocket({ code: cleanCode, playerName, heroId });
      } catch (e) {
        // If room isn't on local LAN server, automatically try Global P2P!
        if (preferMode === 'auto') {
          return this.joinViaPeerJS({ code: cleanCode, playerName, heroId });
        }
        throw e;
      }
    }
    return this.joinViaPeerJS({ code: cleanCode, playerName, heroId });
  }

  joinViaSocket({ code, playerName, heroId }) {
    return new Promise((resolve, reject) => {
      try {
        this.socket = window.io(this.serverUrl, { transports: ['websocket', 'polling'] });
        this.transport = 'socket';

        this.socket.on('connect', () => {
          this.localId = this.socket.id;
          this.socket.emit('join_room', { code, playerName, heroId }, (res) => {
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

  joinViaPeerJS({ code, playerName, heroId }) {
    return new Promise((resolve, reject) => {
      try {
        if (typeof window.Peer === 'undefined') {
          reject(new Error('PeerJS library not loaded.'));
          return;
        }
        this.peer = new window.Peer(undefined, { config: { iceServers: ICE_SERVERS } });
        this.transport = 'peerjs';

        const timeout = setTimeout(() => reject(new Error('Connection timed out. Verify Host Spire Code is open.')), 10000);

        this.peer.on('open', (myId) => {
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

          conn.on('data', (msg) => this.handlePeerClientMessage(msg));
          conn.on('close', () => this.emitStatus('Disconnected from Host.', 'danger'));
          conn.on('error', (err) => {
            clearTimeout(timeout);
            reject(new Error('Peer connection error: ' + err.message));
          });
        });

        this.peer.on('error', (err) => {
          clearTimeout(timeout);
          reject(new Error(`Could not find Global Spire ${code} (${err.type}).`));
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  /* ==========================================================================
     INTERNAL MESSAGE ROUTING (Identical Callbacks for LAN & Global Online)
     ========================================================================== */
  bindSocketListeners() {
    this.socket.on('player_joined', (p) => this.callbacks.onPlayerJoin?.(p));
    this.socket.on('player_left', (p) => this.callbacks.onPlayerLeave?.(p));
    this.socket.on('world_state', (snap) => this.callbacks.onWorldState?.(snap));
    this.socket.on('client_pos', (pos) => this.callbacks.onClientPos?.(pos));
    this.socket.on('client_action', (act) => this.callbacks.onClientAction?.(act));
    this.socket.on('broadcast_event', (ev) => this.callbacks.onEvent?.(ev));
  }

  handlePeerHostMessage(conn, msg) {
    if (!msg || !msg.type) return;
    if (msg.type === 'JOIN') this.callbacks.onPlayerJoin?.({ id: conn.peer, name: msg.name, heroId: msg.heroId });
    else if (msg.type === 'POS') this.callbacks.onClientPos?.({ id: conn.peer, ...msg });
    else if (msg.type === 'ACT') this.callbacks.onClientAction?.({ id: conn.peer, ...msg });
  }

  handlePeerClientMessage(msg) {
    if (!msg || !msg.type) return;
    if (msg.type === 'ROOM_FULL') this.emitStatus('Spire is full (6/6 players).', 'danger');
    else if (msg.type === 'WORLD_STATE') this.callbacks.onWorldState?.(msg.snapshot);
    else if (msg.type === 'EVENT') this.callbacks.onEvent?.(msg.payload);
  }

  /* ==========================================================================
     GAME LOOP SEND HELPERS (20Hz Throttled World Sync + Instant Actions)
     ========================================================================== */
  sendWorldState(snapshot, nowMs = performance.now()) {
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

  sendClientPosition(posData, nowMs = performance.now()) {
    if (this.role !== 'client' || nowMs - this.lastSyncMs < 50) return;
    this.lastSyncMs = nowMs;

    if (this.transport === 'socket' && this.socket?.connected) {
      this.socket.emit('client_pos', posData);
    } else if (this.transport === 'peerjs' && this.hostConn?.open) {
      this.hostConn.send({ type: 'POS', ...posData });
    }
  }

  sendClientAction(actionData) {
    if (this.role !== 'client') return;
    if (this.transport === 'socket' && this.socket?.connected) {
      this.socket.emit('client_action', actionData);
    } else if (this.transport === 'peerjs' && this.hostConn?.open) {
      this.hostConn.send({ type: 'ACT', ...actionData });
    }
  }

  broadcastEvent(payload) {
    if (this.role !== 'host') return;
    if (this.transport === 'socket' && this.socket?.connected) {
      this.socket.emit('broadcast_event', payload);
    } else if (this.transport === 'peerjs') {
      for (const conn of this.peerConns.values()) {
        if (conn.open) conn.send({ type: 'EVENT', payload });
      }
    }
  }

  disconnect() {
    try {
      if (this.socket) { this.socket.disconnect(); this.socket = null; }
      if (this.hostConn) { this.hostConn.close(); this.hostConn = null; }
      for (const c of this.peerConns.values()) c.close();
      this.peerConns.clear();
      if (this.peer) { this.peer.destroy(); this.peer = null; }
    } catch (e) {}
    this.role = 'solo';
    this.roomCode = null;
    this.transport = 'offline';
  }
}