// ============================================================================
// AETHERIA: SHATTERED SPIRE — MMO CLIENT WITH PREDICTION & INTERPOLATION
// ============================================================================

import { io, Socket } from 'socket.io-client';
import { PlayerInputPacket, CombatActionPacket } from '../../shared/schemas/packets';
import { ClientAoiDelta } from '../../server/net/DeltaCompressor';
import { CollisionSystem } from '../../shared/physics/collision';
import { WallRect } from '../../shared/types/world';

const DEFAULT_WS_URL = (import.meta as any).env?.VITE_WS_URL || 'ws://localhost:3000';

export interface RemoteEntity {
  id: string;
  type: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  hp: number;
  maxHp: number;
  animState: string;
  facing: number;
  heroId?: string;
  name?: string;
  emote?: {
    type: 'bow' | 'cheer' | 'kneel' | 'taunt' | 'sit';
    startedAt: number;
    durationMs: number;
  };
  archetype?: string;
  rollingDps?: number;
  telegraph?: {
    type: 'amber_parryable' | 'crimson_unparryable';
    chargeProgress: number;
    radius: number;
  };
  interpBuffer: Array<{ time: number; x: number; y: number; angle: number }>;
}

export class MmoClient {
  public socket: Socket | null = null;
  public localId: string | null = null;
  public localCharId: string | null = null;
  public connected = false;
  public pingMs = 0;
  public cachedToken: string | null = null;

  // Client-Side Prediction history
  private pendingInputs: Array<{ seq: number; mx: number; my: number; dt: number }> = [];
  private currentSeq = 0;

  // Remote entities map (Interpolated)
  public remoteEntities: Map<string, RemoteEntity> = new Map();
  public walls: WallRect[] = [];

  // Callbacks
  public onAoiDelta?: (delta: ClientAoiDelta) => void;
  public onHealed?: (data: { hp: number; mp: number }) => void;
  public onParryTelegraph?: (data: { playerId: string; x: number; y: number }) => void;
  public onEmote?: (data: { playerId: string; emote: any; x: number; y: number }) => void;
  public onChatMessage?: (msg: any) => void;
  public onReconnecting?: () => void;
  public onReconnected?: () => void;

  public connect(url: string = DEFAULT_WS_URL): Promise<boolean> {
    return new Promise((resolve) => {
      this.socket = io(url, {
        reconnectionAttempts: 3,
        timeout: 4000
      });

      this.socket.on('connect', () => {
        const wasReconnect = !this.connected && !!this.cachedToken;
        this.connected = true;
        this.localId = this.socket!.id || null;
        this.startPingMeasurement();
        if (wasReconnect) {
          this.socket!.emit('auth:token', { token: this.cachedToken, charId: this.localCharId });
          if (this.onReconnected) this.onReconnected();
        }
        resolve(true);
      });

      this.socket.on('disconnect', () => {
        this.connected = false;
        if (this.onReconnecting) this.onReconnecting();
      });

      this.socket.on('connect_error', () => {
        this.connected = false;
        if (this.onReconnecting) this.onReconnecting();
        resolve(false);
      });

      this.socket.on('player:ack', (ack: { x: number; y: number; ackSeq: number }) => {
        // Remove acknowledged inputs
        this.pendingInputs = this.pendingInputs.filter(inp => inp.seq > ack.ackSeq);
      });

      this.socket.on('world:aoi_delta', (delta: ClientAoiDelta) => {
        this.handleAoiDelta(delta);
        if (this.onAoiDelta) this.onAoiDelta(delta);
      });

      this.socket.on('player:healed', (data) => {
        if (this.onHealed) this.onHealed(data);
      });

      this.socket.on('combat:parry_attempt', (data) => {
        if (this.onParryTelegraph) this.onParryTelegraph(data);
      });

      this.socket.on('player:emote', (data) => {
        const ent = this.remoteEntities.get(data.playerId);
        if (ent) {
          ent.emote = { type: data.emote, startedAt: Date.now(), durationMs: 4000 };
        }
        if (this.onEmote) this.onEmote(data);
      });

      this.socket.on('chat:message', (msg) => {
        if (this.onChatMessage) this.onChatMessage(msg);
      });
    });
  }

  public sendChat(channel: string, text: string, recipientName?: string) {
    if (!this.socket || !this.connected) return;
    this.socket.emit('chat:send', { channel, text, recipientName });
  }

  public sendEmote(type: 'bow' | 'cheer' | 'kneel' | 'taunt' | 'sit') {
    if (!this.socket || !this.connected) return;
    this.socket.emit('player:emote', { type });
  }

  private startPingMeasurement() {
    setInterval(() => {
      if (!this.socket || !this.connected) return;
      const start = Date.now();
      this.socket.emit('ping', () => {
        this.pingMs = Date.now() - start;
      });
    }, 3000);
  }

  private handleAoiDelta(delta: ClientAoiDelta) {
    const now = Date.now();

    // 1. Entities entering AOI
    for (const ent of delta.entered) {
      if (ent.id === this.localId) continue;
      this.remoteEntities.set(ent.id, {
        id: ent.id,
        type: ent.type,
        x: ent.x,
        y: ent.y,
        vx: ent.vx,
        vy: ent.vy,
        angle: ent.angle,
        hp: ent.hp,
        maxHp: ent.maxHp,
        animState: ent.animState,
        facing: ent.facing,
        heroId: ent.heroId,
        name: ent.name,
        emote: ent.emote,
        archetype: ent.archetype,
        rollingDps: ent.rollingDps,
        telegraph: ent.telegraph,
        interpBuffer: [{ time: now, x: ent.x, y: ent.y, angle: ent.angle }]
      });
    }

    // 2. Entities updated in AOI
    for (const u of delta.updated) {
      if (u.id === this.localId) continue;
      const existing = this.remoteEntities.get(u.id);
      if (existing) {
        existing.vx = u.vx;
        existing.vy = u.vy;
        existing.hp = u.hp;
        existing.animState = u.animState;
        existing.facing = u.facing;
        if (u.emote !== undefined) existing.emote = u.emote;
        if (u.rollingDps !== undefined) existing.rollingDps = u.rollingDps;
        if (u.telegraph !== undefined) existing.telegraph = u.telegraph;
        existing.interpBuffer.push({ time: now, x: u.x, y: u.y, angle: u.angle });
        // Keep last 10 snapshots in buffer
        if (existing.interpBuffer.length > 10) existing.interpBuffer.shift();
      }
    }

    // 3. Entities exiting AOI
    for (const exitedId of delta.exitedIds) {
      this.remoteEntities.delete(exitedId);
    }
  }

  /**
   * Client-Side Prediction for local player
   */
  public predictLocalMovement(
    player: { x: number; y: number; vx: number; vy: number; angle: number },
    mx: number,
    my: number,
    dt: number,
    sprint = false,
    mounted = false
  ) {
    this.currentSeq++;
    const seq = this.currentSeq;
    this.pendingInputs.push({ seq, mx, my, dt });

    let speed = 260;
    if (mounted) speed *= 2.15;
    else if (sprint) speed *= 1.35;

    const mag = Math.hypot(mx, my);
    const nx = mag > 0 ? mx / mag : 0;
    const ny = mag > 0 ? my / mag : 0;

    const nextX = player.x + nx * speed * dt;
    const nextY = player.y + ny * speed * dt;

    // Apply deterministic wall-sliding collision
    const resolved = CollisionSystem.resolveCircleVsWalls(nextX, nextY, 18, this.walls);
    player.x = resolved.x;
    player.y = resolved.y;
    player.vx = nx * speed;
    player.vy = ny * speed;

    if (this.socket && this.connected) {
      const packet: PlayerInputPacket = {
        seq,
        mx,
        my,
        angle: player.angle,
        sprint,
        mounted,
        dt
      };
      this.socket.emit('player:input', packet);
    }
  }

  /**
   * Smooth 100ms Hermite/Linear Interpolation for remote players & mobs
   */
  public updateInterpolation(renderDelayMs = 100) {
    const renderTime = Date.now() - renderDelayMs;

    for (const ent of this.remoteEntities.values()) {
      const buf = ent.interpBuffer;
      if (buf.length < 2) continue;

      // Find the two surrounding snapshots
      let p0 = buf[0];
      let p1 = buf[buf.length - 1];

      for (let i = 0; i < buf.length - 1; i++) {
        if (buf[i].time <= renderTime && buf[i + 1].time >= renderTime) {
          p0 = buf[i];
          p1 = buf[i + 1];
          break;
        }
      }

      const totalSpan = p1.time - p0.time;
      const progress = totalSpan > 0 ? Math.max(0, Math.min(1, (renderTime - p0.time) / totalSpan)) : 1;

      ent.x = p0.x + (p1.x - p0.x) * progress;
      ent.y = p0.y + (p1.y - p0.y) * progress;
      ent.angle = p0.angle + (p1.angle - p0.angle) * progress;
    }
  }

  public sendCombatAction(type: CombatActionPacket['type'], angle: number, targetId?: string) {
    if (!this.socket || !this.connected) return;
    this.socket.emit('combat:action', { type, angle, targetId });
  }

  public sendWorldInteract(type: 'shrine' | 'lever' | 'chest' | 'gate' | 'break_wall' | 'talk_npc', id: string) {
    if (!this.socket || !this.connected) return;
    this.socket.emit('world:interact', { type, id });
  }

  public setAuthToken(token: string, charId?: string) {
    this.cachedToken = token;
    if (charId) this.localCharId = charId;
  }
}
