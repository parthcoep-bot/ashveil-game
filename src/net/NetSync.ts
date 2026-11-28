// ============================================================================
// AETHERIA: SHATTERED SPIRE — MULTIPLAYER NETCODE ENGINE (NETSYNC)
// ============================================================================
// Features:
// 1. 100ms Entity Interpolation Buffer for remote players and enemies
//    - Jitter-free, anti-teleport entity interpolation on 80-200ms latency
//    - Shortest angular distance lerping and graceful packet-loss extrapolation
// 2. Client-Side Movement Prediction & Soft Server Reconciliation
//    - Zero-latency local input prediction with collision responsiveness
//    - Smooth exponential decay lerp for errors < 24px (no jarring snapping)
// 3. Live Ping & FPS Telemetry HUD Pill
//    - Top-right corner glassmorphic badge (`60 FPS • 42ms`)
//    - Emerald (<60ms), Amber (60-130ms), Crimson (>130ms) latency color-coding
// 4. Non-Intrusive "Reconnecting..." Overlay with Full State Preservation
//    - Wi-Fi drop detection, auto-exponential backoff
//    - Preserves Realm, HP, MP, Inventory, and Soul Integrity across dropouts
// ============================================================================

export interface EntitySnapshotSample {
  time: number;
  x: number;
  y: number;
  angle?: number;
  vx?: number;
  vy?: number;
  anim?: number | string;
  extra?: Record<string, any>;
}

export interface InterpolatedEntityState {
  id: string;
  x: number;
  y: number;
  angle: number;
  vx: number;
  vy: number;
  anim?: number | string;
  isExtrapolated: boolean;
  extra?: Record<string, any>;
}

export interface ClientMovementInput {
  seq?: number;
  mx: number;
  my: number;
  sprint?: boolean;
  speed: number;
  dt: number;
  angle?: number;
}

export interface PendingPredictedInput {
  seq: number;
  mx: number;
  my: number;
  sprint: boolean;
  speed: number;
  dt: number;
  angle: number;
  predictedX: number;
  predictedY: number;
  timestamp: number;
}

export interface PreservedPlayerState {
  realmId: string;
  x: number;
  y: number;
  angle: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  level: number;
  soulIntegrity: number;
  activeCoreIndex: number;
  inventory?: any;
  roomCode?: string | null;
  mode?: string;
  savedAt: number;
}

// ============================================================================
// 1. ENTITY INTERPOLATION BUFFER (100MS DELAY BUFFER)
// ============================================================================

export class EntityInterpolationBuffer {
  /** Target buffer delay in milliseconds (default 100ms for 80-200ms latency) */
  public renderDelayMs: number;
  /** Max history to keep per entity (ms) */
  public maxHistoryMs: number;
  /** Max distance threshold to snap rather than lerp (e.g. portal / realm teleport) */
  public teleportThresholdPx: number;
  /** Max extrapolation window during packet dropouts before freezing (ms) */
  public maxExtrapolationMs: number;

  private entityBuffers: Map<string, EntitySnapshotSample[]> = new Map();

  constructor(options: {
    renderDelayMs?: number;
    maxHistoryMs?: number;
    teleportThresholdPx?: number;
    maxExtrapolationMs?: number;
  } = {}) {
    this.renderDelayMs = options.renderDelayMs ?? 100;
    this.maxHistoryMs = options.maxHistoryMs ?? 2000;
    this.teleportThresholdPx = options.teleportThresholdPx ?? 240;
    this.maxExtrapolationMs = options.maxExtrapolationMs ?? 250;
  }

  /**
   * Adds an authoritative snapshot sample for an entity.
   */
  public pushSnapshot(entityId: string, sample: EntitySnapshotSample): void {
    let buf = this.entityBuffers.get(entityId);
    if (!buf) {
      buf = [];
      this.entityBuffers.set(entityId, buf);
    }

    const t = sample.time || performance.now();
    const cleanSample: EntitySnapshotSample = {
      ...sample,
      time: t,
      angle: sample.angle ?? 0,
      vx: sample.vx ?? 0,
      vy: sample.vy ?? 0
    };

    // Keep chronological order
    if (buf.length === 0 || t >= buf[buf.length - 1].time) {
      buf.push(cleanSample);
    } else {
      // Out-of-order packet insertion
      let idx = buf.length - 1;
      while (idx >= 0 && buf[idx].time > t) {
        idx--;
      }
      buf.splice(idx + 1, 0, cleanSample);
    }

    // Prune expired historical samples
    const expireTime = t - this.maxHistoryMs;
    while (buf.length > 2 && buf[0].time < expireTime) {
      buf.shift();
    }
  }

  /**
   * Computes the interpolated state of a specific entity at target render time.
   */
  public sampleEntity(entityId: string, now: number = performance.now()): InterpolatedEntityState | null {
    const buf = this.entityBuffers.get(entityId);
    if (!buf || buf.length === 0) return null;

    const renderTime = now - this.renderDelayMs;

    // Render time is ahead of our newest sample: Packet lag or dropout (Extrapolate)
    const newest = buf[buf.length - 1];
    if (renderTime > newest.time) {
      const deltaMs = renderTime - newest.time;
      if (deltaMs <= this.maxExtrapolationMs) {
        // Linear velocity extrapolation with slight velocity damping
        const dtSec = deltaMs / 1000;
        const damping = Math.max(0, 1 - (deltaMs / this.maxExtrapolationMs) * 0.4);
        return {
          id: entityId,
          x: newest.x + (newest.vx ?? 0) * dtSec * damping,
          y: newest.y + (newest.vy ?? 0) * dtSec * damping,
          angle: newest.angle ?? 0,
          vx: (newest.vx ?? 0) * damping,
          vy: (newest.vy ?? 0) * damping,
          anim: newest.anim,
          isExtrapolated: true,
          extra: newest.extra
        };
      } else {
        // Freeze at newest position if packet loss is excessive
        return {
          id: entityId,
          x: newest.x,
          y: newest.y,
          angle: newest.angle ?? 0,
          vx: 0,
          vy: 0,
          anim: newest.anim,
          isExtrapolated: true,
          extra: newest.extra
        };
      }
    }

    // Only 1 snapshot available and renderTime <= snapshot.time
    if (buf.length === 1) {
      const s0 = buf[0];
      return {
        id: entityId,
        x: s0.x,
        y: s0.y,
        angle: s0.angle ?? 0,
        vx: s0.vx ?? 0,
        vy: s0.vy ?? 0,
        anim: s0.anim,
        isExtrapolated: false,
        extra: s0.extra
      };
    }

    // Render time is before our oldest sample
    if (renderTime <= buf[0].time) {
      const s0 = buf[0];
      return {
        id: entityId,
        x: s0.x,
        y: s0.y,
        angle: s0.angle ?? 0,
        vx: s0.vx ?? 0,
        vy: s0.vy ?? 0,
        anim: s0.anim,
        isExtrapolated: false,
        extra: s0.extra
      };
    }

    // Normal Interpolation: Find bracket [s0, s1] such that s0.time <= renderTime <= s1.time
    let s0 = buf[0];
    let s1 = buf[1];

    for (let i = 0; i < buf.length - 1; i++) {
      if (buf[i].time <= renderTime && renderTime <= buf[i + 1].time) {
        s0 = buf[i];
        s1 = buf[i + 1];
        break;
      }
    }

    const duration = s1.time - s0.time;
    const alpha = duration > 0.0001 ? Math.max(0, Math.min(1, (renderTime - s0.time) / duration)) : 0;

    // Teleport threshold check
    const distSq = (s1.x - s0.x) ** 2 + (s1.y - s0.y) ** 2;
    if (distSq > this.teleportThresholdPx ** 2) {
      // Teleport: Snap directly rather than sliding across world
      const active = alpha >= 0.5 ? s1 : s0;
      return {
        id: entityId,
        x: active.x,
        y: active.y,
        angle: active.angle ?? 0,
        vx: active.vx ?? 0,
        vy: active.vy ?? 0,
        anim: active.anim,
        isExtrapolated: false,
        extra: active.extra
      };
    }

    // Smooth Lerp Position
    const x = s0.x + (s1.x - s0.x) * alpha;
    const y = s0.y + (s1.y - s0.y) * alpha;

    // Shortest angular distance interpolation
    const angle = this.lerpAngle(s0.angle ?? 0, s1.angle ?? 0, alpha);

    // Velocity estimation
    const vx = (s1.vx ?? 0) * alpha + (s0.vx ?? 0) * (1 - alpha);
    const vy = (s1.vy ?? 0) * alpha + (s0.vy ?? 0) * (1 - alpha);

    return {
      id: entityId,
      x,
      y,
      angle,
      vx,
      vy,
      anim: alpha >= 0.5 ? s1.anim : s0.anim,
      isExtrapolated: false,
      extra: alpha >= 0.5 ? s1.extra : s0.extra
    };
  }

  /**
   * Helper to interpolate an array of remote entities in-place.
   */
  public interpolateEntities<T extends { id: string; x: number; y: number; angle?: number; vx?: number; vy?: number; anim?: any }>(
    entities: T[],
    now: number = performance.now()
  ): void {
    for (const ent of entities) {
      const sample = this.sampleEntity(ent.id, now);
      if (sample) {
        ent.x = sample.x;
        ent.y = sample.y;
        if (ent.angle !== undefined) ent.angle = sample.angle;
        if (ent.vx !== undefined) ent.vx = sample.vx;
        if (ent.vy !== undefined) ent.vy = sample.vy;
        if (sample.anim !== undefined) ent.anim = sample.anim;
      }
    }
  }

  /**
   * Shortest path angle lerp preventing 360-degree spin.
   */
  public lerpAngle(a: number, b: number, t: number): number {
    let diff = (b - a) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }

  public removeEntity(entityId: string): void {
    this.entityBuffers.delete(entityId);
  }

  public clear(): void {
    this.entityBuffers.clear();
  }

  public getEntityCount(): number {
    return this.entityBuffers.size;
  }
}

// ============================================================================
// 2. CLIENT-SIDE MOVEMENT PREDICTION & SOFT SERVER RECONCILIATION
// ============================================================================

export class ClientMovementPredictor {
  public predictedX: number;
  public predictedY: number;
  public angle: number;

  /** Visual position exposed to rendering (incorporates soft error offset) */
  public visualX: number;
  public visualY: number;

  /** Soft error offset currently being decayed */
  public errorOffsetX: number = 0;
  public errorOffsetY: number = 0;

  /** Sequences and pending unacknowledged inputs */
  public currentSeq: number = 0;
  public lastAckSeq: number = 0;
  public pendingInputs: PendingPredictedInput[] = [];

  /** Soft reconciliation distance threshold (24px) */
  public softReconciliationThreshold: number;
  /** Exponential decay rate for soft error offset (per second) */
  public errorDecayRate: number;

  constructor(startX = 420, startY = 900, options: {
    softReconciliationThreshold?: number;
    errorDecayRate?: number;
  } = {}) {
    this.predictedX = startX;
    this.predictedY = startY;
    this.visualX = startX;
    this.visualY = startY;
    this.angle = 0;
    this.softReconciliationThreshold = options.softReconciliationThreshold ?? 24;
    this.errorDecayRate = options.errorDecayRate ?? 18; // smooth ~120-180ms visual convergence
  }

  /**
   * Predicts movement locally on the client immediately.
   */
  public predictInput(
    input: ClientMovementInput,
    collisionResolver?: (curX: number, curY: number, nextX: number, nextY: number) => { x: number; y: number }
  ): { seq: number; x: number; y: number; visualX: number; visualY: number } {
    this.currentSeq++;
    const seq = this.currentSeq;

    let len = Math.hypot(input.mx, input.my);
    let vx = 0;
    let vy = 0;

    if (len > 0.001) {
      const sprintMult = input.sprint ? 1.45 : 1.0;
      const speed = input.speed * sprintMult;
      vx = (input.mx / len) * speed;
      vy = (input.my / len) * speed;
      if (input.angle !== undefined) {
        this.angle = input.angle;
      } else {
        this.angle = Math.atan2(input.my, input.mx);
      }
    }

    const nextX = this.predictedX + vx * input.dt;
    const nextY = this.predictedY + vy * input.dt;

    if (collisionResolver) {
      const resolved = collisionResolver(this.predictedX, this.predictedY, nextX, nextY);
      this.predictedX = resolved.x;
      this.predictedY = resolved.y;
    } else {
      this.predictedX = nextX;
      this.predictedY = nextY;
    }

    this.pendingInputs.push({
      seq,
      mx: input.mx,
      my: input.my,
      sprint: !!input.sprint,
      speed: input.speed,
      dt: input.dt,
      angle: this.angle,
      predictedX: this.predictedX,
      predictedY: this.predictedY,
      timestamp: performance.now()
    });

    // Update visual position
    this.visualX = this.predictedX + this.errorOffsetX;
    this.visualY = this.predictedY + this.errorOffsetY;

    return {
      seq,
      x: this.predictedX,
      y: this.predictedY,
      visualX: this.visualX,
      visualY: this.visualY
    };
  }

  /**
   * Reconciles authoritative server position against local prediction.
   * If error < 24px: Performs SOFT reconciliation (lerps error smoothly over time).
   * If error >= 24px: Performs hard snap to authoritative server position.
   */
  public reconcileServerPosition(
    serverX: number,
    serverY: number,
    ackSeq?: number,
    replayCollisionResolver?: (curX: number, curY: number, nextX: number, nextY: number) => { x: number; y: number }
  ): { errorDistance: number; isSoftCorrection: boolean } {
    if (ackSeq !== undefined) {
      this.lastAckSeq = Math.max(this.lastAckSeq, ackSeq);
      // Remove all inputs up to acknowledged sequence
      this.pendingInputs = this.pendingInputs.filter(inp => inp.seq > ackSeq);
    }

    // Replay remaining unacknowledged inputs starting from authoritative server position
    let replayedX = serverX;
    let replayedY = serverY;

    for (const inp of this.pendingInputs) {
      let len = Math.hypot(inp.mx, inp.my);
      if (len > 0.001) {
        const sprintMult = inp.sprint ? 1.45 : 1.0;
        const speed = inp.speed * sprintMult;
        const vx = (inp.mx / len) * speed;
        const vy = (inp.my / len) * speed;
        const targetX = replayedX + vx * inp.dt;
        const targetY = replayedY + vy * inp.dt;

        if (replayCollisionResolver) {
          const resolved = replayCollisionResolver(replayedX, replayedY, targetX, targetY);
          replayedX = resolved.x;
          replayedY = resolved.y;
        } else {
          replayedX = targetX;
          replayedY = targetY;
        }
      }
      inp.predictedX = replayedX;
      inp.predictedY = replayedY;
    }

    // Discrepancy between our current predicted position and the replayed authoritative position
    const diffX = replayedX - this.predictedX;
    const diffY = replayedY - this.predictedY;
    const errorDistance = Math.hypot(diffX, diffY);

    if (errorDistance < 0.05) {
      // In perfect sync: no adjustment needed
      return { errorDistance, isSoftCorrection: false };
    }

    if (errorDistance < this.softReconciliationThreshold) {
      // SOFT RECONCILIATION:
      // Transfer the positional difference to errorOffset, and update predicted position.
      // Visual position (predicted + offset) remains identical at the moment of packet receipt,
      // and smoothly glides to the corrected state over subsequent frames!
      this.errorOffsetX -= diffX;
      this.errorOffsetY -= diffY;
      this.predictedX = replayedX;
      this.predictedY = replayedY;
      this.visualX = this.predictedX + this.errorOffsetX;
      this.visualY = this.predictedY + this.errorOffsetY;
      return { errorDistance, isSoftCorrection: true };
    } else {
      // HARD SNAP: Large desync (> 24px, knockback, or teleport)
      this.predictedX = replayedX;
      this.predictedY = replayedY;
      this.errorOffsetX = 0;
      this.errorOffsetY = 0;
      this.visualX = replayedX;
      this.visualY = replayedY;
      return { errorDistance, isSoftCorrection: false };
    }
  }

  /**
   * Updates soft reconciliation error decay each frame.
   */
  public update(dt: number): void {
    if (Math.abs(this.errorOffsetX) > 0.001 || Math.abs(this.errorOffsetY) > 0.001) {
      const decayFactor = Math.exp(-this.errorDecayRate * dt);
      this.errorOffsetX *= decayFactor;
      this.errorOffsetY *= decayFactor;

      if (Math.abs(this.errorOffsetX) < 0.01) this.errorOffsetX = 0;
      if (Math.abs(this.errorOffsetY) < 0.01) this.errorOffsetY = 0;
    }

    this.visualX = this.predictedX + this.errorOffsetX;
    this.visualY = this.predictedY + this.errorOffsetY;
  }

  public setPosition(x: number, y: number): void {
    this.predictedX = x;
    this.predictedY = y;
    this.errorOffsetX = 0;
    this.errorOffsetY = 0;
    this.visualX = x;
    this.visualY = y;
    this.pendingInputs = [];
  }
}

// ============================================================================
// 3. LIVE PING & FPS TELEMETRY HUD PILL
// ============================================================================

export class NetTelemetryPill {
  private element: HTMLElement | null = null;
  private dotElement: HTMLElement | null = null;
  private textElement: HTMLElement | null = null;

  public fps = 60;
  public ping = 0;
  public jitter = 0;
  public transport = 'solo';

  private frameCount = 0;
  private lastFpsSampleTime = performance.now();
  private pingSamples: number[] = [];
  private lastPingSentTime = 0;
  private heartbeatIntervalTimer: any = null;

  constructor() {
    this.initDOM();
  }

  private initDOM(): void {
    if (typeof document === 'undefined') return;

    let existing = document.getElementById('net-telemetry-pill');
    if (existing) {
      existing.remove();
    }

    const pill = document.createElement('div');
    pill.id = 'net-telemetry-pill';
    pill.setAttribute(
      'style',
      `
      position: fixed;
      top: 14px;
      right: 18px;
      z-index: 99999;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: rgba(19, 15, 12, 0.88);
      border: 1px solid rgba(207, 169, 94, 0.45);
      border-radius: 9999px;
      padding: 5px 14px;
      box-shadow: 0 4px 18px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(244, 235, 212, 0.12);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      font-family: 'JetBrains Mono', monospace, monospace;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.04em;
      color: #f4ebd4;
      pointer-events: auto;
      user-select: none;
      transition: border-color 0.25s ease, background-color 0.25s ease;
    `
    );

    const dot = document.createElement('span');
    dot.id = 'net-telemetry-dot';
    dot.setAttribute(
      'style',
      `
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background-color: #10b981;
      box-shadow: 0 0 8px #10b981;
      display: inline-block;
      transition: background-color 0.25s ease, box-shadow 0.25s ease;
    `
    );

    const text = document.createElement('span');
    text.id = 'net-telemetry-text';
    text.textContent = '60 FPS • 0ms';

    pill.appendChild(dot);
    pill.appendChild(text);

    // Add tooltip info on hover
    pill.title = 'Multiplayer Latency & Engine Framerate';

    // Try placing in hudOverlay first if available, else directly in document.body
    const hudOverlay = document.getElementById('hudOverlay') || document.body;
    hudOverlay.appendChild(pill);

    this.element = pill;
    this.dotElement = dot;
    this.textElement = text;
  }

  /**
   * Called on every animation/render frame.
   */
  public recordFrame(now: number = performance.now()): void {
    this.frameCount++;
    const delta = now - this.lastFpsSampleTime;
    if (delta >= 500) {
      this.fps = Math.round((this.frameCount * 1000) / delta);
      this.frameCount = 0;
      this.lastFpsSampleTime = now;
      this.updateView();
    }
  }

  /**
   * Records a measured RTT ping sample in milliseconds.
   */
  public recordPing(rttMs: number): void {
    const cleanPing = Math.max(1, Math.round(rttMs));
    if (this.ping === 0) {
      this.ping = cleanPing;
    } else {
      // Exponential moving average
      this.ping = Math.round(this.ping * 0.75 + cleanPing * 0.25);
    }

    this.pingSamples.push(cleanPing);
    if (this.pingSamples.length > 10) this.pingSamples.shift();

    if (this.pingSamples.length >= 2) {
      let sumDiff = 0;
      for (let i = 1; i < this.pingSamples.length; i++) {
        sumDiff += Math.abs(this.pingSamples[i] - this.pingSamples[i - 1]);
      }
      this.jitter = Math.round(sumDiff / (this.pingSamples.length - 1));
    }

    this.updateView();
  }

  public setTransport(transport: string): void {
    this.transport = transport;
    this.updateView();
  }

  /**
   * Updates pill DOM text and color-coded latency status.
   */
  public updateView(): void {
    if (!this.textElement || !this.dotElement) return;

    let dotColor = '#10b981'; // Emerald (< 60ms)
    let pingDisplay = `${this.ping}ms`;

    if (this.transport === 'offline' || this.transport === 'solo') {
      dotColor = '#94a3b8'; // Slate/Muted
      pingDisplay = 'SOLO';
    } else if (this.ping < 60) {
      dotColor = '#10b981'; // Emerald / Excellent
    } else if (this.ping <= 130) {
      dotColor = '#f59e0b'; // Amber / Medium
    } else {
      dotColor = '#ef4444'; // Crimson / High latency
    }

    this.dotElement.style.backgroundColor = dotColor;
    this.dotElement.style.boxShadow = `0 0 8px ${dotColor}`;

    const text = `${this.fps} FPS • ${pingDisplay}`;
    this.textElement.textContent = text;
    if (this.element) {
      this.element.title = `Latency: ${this.ping}ms | Jitter: ${this.jitter}ms | Mode: ${this.transport.toUpperCase()}`;
    }
  }

  /**
   * Pure canvas fallback renderer if DOM is omitted.
   */
  public renderCanvas(ctx: CanvasRenderingContext2D, canvasWidth: number): void {
    ctx.save();
    const text = `${this.fps} FPS • ${this.ping > 0 ? this.ping + 'ms' : 'SOLO'}`;
    ctx.font = '700 12px "JetBrains Mono", monospace';
    const textW = ctx.measureText(text).width;
    const pillW = textW + 28;
    const pillH = 26;
    const x = canvasWidth - pillW - 16;
    const y = 14;

    ctx.fillStyle = 'rgba(19, 15, 12, 0.88)';
    ctx.strokeStyle = 'rgba(207, 169, 94, 0.45)';
    ctx.lineWidth = 1;

    // Rounded pill
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, pillW, pillH, 13) : ctx.rect(x, y, pillW, pillH);
    ctx.fill();
    ctx.stroke();

    // Dot color
    let dotColor = '#10b981';
    if (this.transport === 'solo' || this.transport === 'offline') dotColor = '#94a3b8';
    else if (this.ping > 130) dotColor = '#ef4444';
    else if (this.ping >= 60) dotColor = '#f59e0b';

    ctx.fillStyle = dotColor;
    ctx.beginPath();
    ctx.arc(x + 12, y + 13, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f4ebd4';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 20, y + 13);
    ctx.restore();
  }

  public destroy(): void {
    if (this.heartbeatIntervalTimer) {
      clearInterval(this.heartbeatIntervalTimer);
      this.heartbeatIntervalTimer = null;
    }
    if (this.element) {
      this.element.remove();
      this.element = null;
    }
  }
}

// ============================================================================
// 4. NON-INTRUSIVE RECONNECTING OVERLAY & STATE PRESERVATION
// ============================================================================

export class ReconnectionManager {
  private overlayElement: HTMLElement | null = null;
  private attemptTextElement: HTMLElement | null = null;

  public isReconnecting = false;
  public attemptCount = 0;
  public maxAttempts = 6;
  public reconnectTimeout: any = null;

  private onReconnectAttemptCallback?: () => Promise<boolean> | boolean;
  private onReconnectSuccessCallback?: () => void;

  private cachedState: PreservedPlayerState | null = null;
  private storageKey = 'aetheria_reconnect_snapshot_v1';

  constructor(options: {
    maxAttempts?: number;
    onReconnectAttempt?: () => Promise<boolean> | boolean;
    onReconnectSuccess?: () => void;
  } = {}) {
    this.maxAttempts = options.maxAttempts ?? 6;
    this.onReconnectAttemptCallback = options.onReconnectAttempt;
    this.onReconnectSuccessCallback = options.onReconnectSuccess;

    this.bindWindowEvents();
    this.initOverlayDOM();
    this.loadCachedStateFromStorage();
  }

  private bindWindowEvents(): void {
    if (typeof window === 'undefined') return;

    window.addEventListener('offline', () => {
      console.warn('[NetSync] Network offline detected (Wi-Fi drop). Initiating non-intrusive failover.');
      this.triggerReconnection('Wi-Fi / Internet disconnected');
    });

    window.addEventListener('online', () => {
      console.info('[NetSync] Network online restored. Instant reconnection triggered.');
      if (this.isReconnecting) {
        this.attemptReconnectImmediate();
      }
    });
  }

  private initOverlayDOM(): void {
    if (typeof document === 'undefined') return;

    let existing = document.getElementById('net-reconnecting-banner');
    if (existing) existing.remove();

    const banner = document.createElement('div');
    banner.id = 'net-reconnecting-banner';
    banner.setAttribute(
      'style',
      `
      position: fixed;
      top: 18px;
      left: 50%;
      transform: translateX(-50%) translateY(-100px);
      z-index: 999999;
      display: flex;
      align-items: center;
      gap: 12px;
      background: linear-gradient(135deg, rgba(27, 22, 18, 0.94), rgba(40, 20, 20, 0.94));
      border: 1px solid rgba(220, 38, 38, 0.65);
      border-radius: 12px;
      padding: 10px 18px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.75), 0 0 16px rgba(220, 38, 38, 0.35);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      font-family: 'Cinzel', serif;
      color: #f4ebd4;
      pointer-events: auto;
      user-select: none;
      transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease;
      opacity: 0;
    `
    );

    // Glowing spinner icon
    const spinner = document.createElement('div');
    spinner.setAttribute(
      'style',
      `
      width: 18px;
      height: 18px;
      border: 2px solid rgba(244, 235, 212, 0.2);
      border-top-color: #f59e0b;
      border-radius: 50%;
      animation: netSyncSpin 0.8s linear infinite;
    `
    );

    // Ensure CSS animation keyframes exist
    if (!document.getElementById('net-sync-keyframes')) {
      const style = document.createElement('style');
      style.id = 'net-sync-keyframes';
      style.textContent = `
        @keyframes netSyncSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `;
      document.head.appendChild(style);
    }

    const content = document.createElement('div');
    content.style.display = 'flex';
    content.style.flexDirection = 'column';
    content.style.gap = '2px';

    const title = document.createElement('div');
    title.style.fontSize = '13px';
    title.style.fontWeight = '700';
    title.style.letterSpacing = '0.05em';
    title.style.color = '#f2d99d';
    title.textContent = 'Connection Interrupted';

    const subtitle = document.createElement('div');
    subtitle.id = 'net-reconnect-subtext';
    subtitle.style.fontSize = '11px';
    subtitle.style.fontFamily = "'Crimson Pro', Georgia, serif";
    subtitle.style.color = '#b8aa90';
    subtitle.textContent = 'Reconnecting... Realm, HP, MP & Inventory safely preserved.';

    content.appendChild(title);
    content.appendChild(subtitle);

    const retryBtn = document.createElement('button');
    retryBtn.textContent = 'Retry';
    retryBtn.setAttribute(
      'style',
      `
      background: rgba(120, 95, 50, 0.35);
      border: 1px solid rgba(207, 169, 94, 0.6);
      border-radius: 6px;
      color: #f4ebd4;
      font-family: 'Cinzel', serif;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 10px;
      cursor: pointer;
      margin-left: 6px;
      transition: background 0.2s ease;
    `
    );
    retryBtn.onmouseenter = () => (retryBtn.style.background = 'rgba(207, 169, 94, 0.4)');
    retryBtn.onmouseleave = () => (retryBtn.style.background = 'rgba(120, 95, 50, 0.35)');
    retryBtn.onclick = () => this.attemptReconnectImmediate();

    banner.appendChild(spinner);
    banner.appendChild(content);
    banner.appendChild(retryBtn);

    document.body.appendChild(banner);

    this.overlayElement = banner;
    this.attemptTextElement = subtitle;
  }

  /**
   * Caches critical game state so Wi-Fi drops never wipe realm progress, inventory, or health.
   */
  public preserveState(state: {
    realmId: string;
    x: number;
    y: number;
    angle?: number;
    hp: number;
    maxHp: number;
    mp: number;
    maxMp: number;
    level: number;
    soulIntegrity: number;
    activeCoreIndex: number;
    inventory?: any;
    roomCode?: string | null;
    mode?: string;
  }): void {
    this.cachedState = {
      realmId: state.realmId,
      x: state.x,
      y: state.y,
      angle: state.angle ?? 0,
      hp: state.hp,
      maxHp: state.maxHp,
      mp: state.mp,
      maxMp: state.maxMp,
      level: state.level,
      soulIntegrity: state.soulIntegrity,
      activeCoreIndex: state.activeCoreIndex,
      inventory: state.inventory,
      roomCode: state.roomCode,
      mode: state.mode,
      savedAt: Date.now()
    };

    if (typeof sessionStorage !== 'undefined') {
      try {
        sessionStorage.setItem(this.storageKey, JSON.stringify(this.cachedState));
      } catch {}
    }
  }

  public getPreservedState(): PreservedPlayerState | null {
    if (this.cachedState) return this.cachedState;
    return this.loadCachedStateFromStorage();
  }

  private loadCachedStateFromStorage(): PreservedPlayerState | null {
    if (typeof sessionStorage === 'undefined') return null;
    try {
      const raw = sessionStorage.getItem(this.storageKey);
      if (raw) {
        this.cachedState = JSON.parse(raw);
        return this.cachedState;
      }
    } catch {}
    return null;
  }

  /**
   * Displays the non-intrusive reconnection banner and schedules exponential backoff retries.
   */
  public triggerReconnection(reason = 'Network disconnect'): void {
    if (this.isReconnecting) return;
    this.isReconnecting = true;
    this.attemptCount = 0;

    console.info(`[NetSync] Non-intrusive reconnection banner activated (${reason}).`);
    this.showBanner();
    this.scheduleNextAttempt(800);
  }

  public showBanner(): void {
    if (!this.overlayElement) return;
    this.overlayElement.style.transform = 'translateX(-50%) translateY(0)';
    this.overlayElement.style.opacity = '1';
  }

  public hideBanner(): void {
    if (!this.overlayElement) return;
    this.overlayElement.style.transform = 'translateX(-50%) translateY(-100px)';
    this.overlayElement.style.opacity = '0';
  }

  private scheduleNextAttempt(delayMs: number): void {
    if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);

    this.reconnectTimeout = setTimeout(async () => {
      if (!this.isReconnecting) return;

      this.attemptCount++;
      if (this.attemptTextElement) {
        this.attemptTextElement.textContent = `Reconnecting... (Attempt ${this.attemptCount}/${this.maxAttempts}) Realm, HP, MP & Inventory preserved.`;
      }

      let success = false;
      if (this.onReconnectAttemptCallback) {
        try {
          success = await this.onReconnectAttemptCallback();
        } catch {
          success = false;
        }
      }

      if (success) {
        this.resolveReconnectionSuccess();
      } else {
        if (this.attemptCount >= this.maxAttempts) {
          if (this.attemptTextElement) {
            this.attemptTextElement.textContent =
              'Host unreachable. Offline Play active. (State safely preserved).';
          }
        } else {
          // Exponential backoff: 1s, 2s, 4s, 8s...
          const nextDelay = Math.min(10000, 1000 * Math.pow(1.8, this.attemptCount));
          this.scheduleNextAttempt(nextDelay);
        }
      }
    }, delayMs);
  }

  public attemptReconnectImmediate(): void {
    if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
    this.scheduleNextAttempt(50);
  }

  public resolveReconnectionSuccess(): void {
    this.isReconnecting = false;
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    if (this.attemptTextElement) {
      this.attemptTextElement.textContent = '✦ Connection Restored! Syncing realm...';
    }

    setTimeout(() => {
      this.hideBanner();
      if (this.onReconnectSuccessCallback) {
        this.onReconnectSuccessCallback();
      }
    }, 900);
  }

  public destroy(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    if (this.overlayElement) {
      this.overlayElement.remove();
      this.overlayElement = null;
    }
  }
}

// ============================================================================
// 5. UNIFIED NETSYNC ENGINE
// ============================================================================

export class NetSync {
  private static instance: NetSync | null = null;

  public entityBuffer: EntityInterpolationBuffer;
  public movementPredictor: ClientMovementPredictor;
  public telemetry: NetTelemetryPill;
  public reconnect: ReconnectionManager;

  constructor() {
    this.entityBuffer = new EntityInterpolationBuffer({
      renderDelayMs: 100, // 100ms entity interpolation buffer
      maxHistoryMs: 2000,
      teleportThresholdPx: 240,
      maxExtrapolationMs: 250
    });

    this.movementPredictor = new ClientMovementPredictor(420, 900, {
      softReconciliationThreshold: 24, // Lerp corrections < 24px rather than snapping
      errorDecayRate: 18
    });

    this.telemetry = new NetTelemetryPill();
    this.reconnect = new ReconnectionManager();
  }

  public static getInstance(): NetSync {
    if (!NetSync.instance) {
      NetSync.instance = new NetSync();
    }
    return NetSync.instance;
  }

  /**
   * Feed a snapshot of a remote entity into the interpolation buffer.
   */
  public pushEntitySnapshot(
    id: string,
    x: number,
    y: number,
    angle?: number,
    vx?: number,
    vy?: number,
    anim?: any,
    extra?: Record<string, any>,
    timestamp?: number
  ): void {
    this.entityBuffer.pushSnapshot(id, {
      time: timestamp ?? performance.now(),
      x,
      y,
      angle: angle ?? 0,
      vx: vx ?? 0,
      vy: vy ?? 0,
      anim,
      extra
    });
  }

  /**
   * Sample the interpolated state of a remote entity.
   */
  public getInterpolatedEntity(id: string, now?: number): InterpolatedEntityState | null {
    return this.entityBuffer.sampleEntity(id, now);
  }

  /**
   * Predict local client movement immediately and record input.
   */
  public predictMovement(
    input: ClientMovementInput,
    collisionResolver?: (curX: number, curY: number, nextX: number, nextY: number) => { x: number; y: number }
  ) {
    return this.movementPredictor.predictInput(input, collisionResolver);
  }

  /**
   * Reconcile server authoritative position:
   * Lerps errors < 24px; snaps errors >= 24px.
   */
  public reconcileServerPosition(
    serverX: number,
    serverY: number,
    ackSeq?: number,
    replayCollisionResolver?: (curX: number, curY: number, nextX: number, nextY: number) => { x: number; y: number }
  ) {
    return this.movementPredictor.reconcileServerPosition(
      serverX,
      serverY,
      ackSeq,
      replayCollisionResolver
    );
  }

  /**
   * Main per-frame update loop.
   */
  public update(dt: number, now: number = performance.now()): void {
    this.movementPredictor.update(dt);
    this.telemetry.recordFrame(now);
  }

  public destroy(): void {
    this.entityBuffer.clear();
    this.telemetry.destroy();
    this.reconnect.destroy();
  }
}
