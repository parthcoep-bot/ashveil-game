// ============================================================================
// AETHERIA: SHATTERED SPIRE — AOI DELTA COMPRESSOR
// ============================================================================

export interface EntitySnapshot {
  id: string;
  type: 'player' | 'enemy' | 'boss' | 'projectile' | 'loot';
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  hp: number;
  maxHp: number;
  animState: string;
  facing: number;
  [key: string]: any;
}

export interface ClientAoiDelta {
  entered: EntitySnapshot[];
  updated: Array<{
    id: string;
    x: number;
    y: number;
    vx: number;
    vy: number;
    angle: number;
    hp: number;
    animState: string;
    facing: number;
    emote?: any;
    rollingDps?: number;
    telegraph?: any;
  }>;
  exitedIds: string[];
}

export class DeltaCompressor {
  // Track previous visible entity IDs per client socket ID
  private clientKnownEntities: Map<string, Map<string, { x: number; y: number; hp: number; animState: string }>> = new Map();

  public getDelta(socketId: string, currentVisibleEntities: EntitySnapshot[]): ClientAoiDelta {
    let known = this.clientKnownEntities.get(socketId);
    if (!known) {
      known = new Map();
      this.clientKnownEntities.set(socketId, known);
    }

    const currentMap = new Map<string, EntitySnapshot>();
    for (const ent of currentVisibleEntities) {
      currentMap.set(ent.id, ent);
    }

    const entered: EntitySnapshot[] = [];
    const updated: ClientAoiDelta['updated'] = [];
    const exitedIds: string[] = [];

    // Find entered & updated
    for (const [id, ent] of currentMap.entries()) {
      const prev = known.get(id);
      if (!prev) {
        // Newly entered AOI
        entered.push(ent);
        known.set(id, { x: ent.x, y: ent.y, hp: ent.hp, animState: ent.animState });
      } else {
        // Check if delta is significant (>0.5px movement or hp or anim change)
        const dx = Math.abs(ent.x - prev.x);
        const dy = Math.abs(ent.y - prev.y);
        const hpChanged = ent.hp !== prev.hp;
        const animChanged = ent.animState !== prev.animState;

        if (dx > 0.5 || dy > 0.5 || hpChanged || animChanged) {
          updated.push({
            id: ent.id,
            x: Math.round(ent.x * 10) / 10,
            y: Math.round(ent.y * 10) / 10,
            vx: Math.round(ent.vx * 10) / 10,
            vy: Math.round(ent.vy * 10) / 10,
            angle: Math.round(ent.angle * 100) / 100,
            hp: ent.hp,
            animState: ent.animState,
            facing: ent.facing,
            emote: ent.emote,
            rollingDps: ent.rollingDps,
            telegraph: ent.telegraph
          });
          known.set(id, { x: ent.x, y: ent.y, hp: ent.hp, animState: ent.animState });
        }
      }
    }

    // Find exited
    for (const id of known.keys()) {
      if (!currentMap.has(id)) {
        exitedIds.push(id);
        known.delete(id);
      }
    }

    return { entered, updated, exitedIds };
  }

  public removeClient(socketId: string) {
    this.clientKnownEntities.delete(socketId);
  }
}
