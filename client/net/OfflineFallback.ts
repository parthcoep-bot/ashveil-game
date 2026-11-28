// ============================================================================
// AETHERIA: SHATTERED SPIRE — SEAMLESS OFFLINE & PEERJS FALLBACK
// ============================================================================

import { PlayerState, EnemyState } from '../../shared/types/entities';
import { CollisionSystem } from '../../shared/physics/collision';
import { WallRect } from '../../shared/types/world';

export class OfflineFallbackSimulation {
  public localPlayer: PlayerState;
  public enemies: EnemyState[] = [];
  public walls: WallRect[] = [];

  constructor(localPlayer: PlayerState, walls: WallRect[] = []) {
    this.localPlayer = localPlayer;
    this.walls = walls;
    this.initLocalEnemies();
  }

  private initLocalEnemies() {
    const archetypes: EnemyState['archetype'][] = ['heavy_shield', 'ranged_kite', 'spear_charge', 'flank_dash'];
    for (let i = 0; i < 8; i++) {
      const arch = archetypes[i % archetypes.length];
      const hx = 650 + (i % 4) * 300;
      const hy = 750 + Math.floor(i / 4) * 220;
      this.enemies.push({
        id: `offline_mob_${i}`,
        templateId: arch,
        name: arch.toUpperCase(),
        realmId: 'verdant_reach',
        x: hx,
        y: hy,
        vx: 0,
        vy: 0,
        angle: 0,
        hp: 100,
        maxHp: 100,
        poise: 50,
        maxPoise: 50,
        staggered: false,
        staggerTimerMs: 0,
        archetype: arch,
        element: 'terra',
        level: 2,
        homeX: hx,
        homeY: hy,
        dead: false
      });
    }
  }

  public update(dt: number) {
    // Local simulation update
    for (const enemy of this.enemies) {
      if (enemy.dead) continue;
      const dist = Math.hypot(this.localPlayer.x - enemy.x, this.localPlayer.y - enemy.y);
      if (dist < 340) {
        const ang = Math.atan2(this.localPlayer.y - enemy.y, this.localPlayer.x - enemy.x);
        enemy.angle = ang;
        enemy.vx = Math.cos(ang) * 120;
        enemy.vy = Math.sin(ang) * 120;
      } else {
        enemy.vx = 0;
        enemy.vy = 0;
      }
      const nextX = enemy.x + enemy.vx * dt;
      const nextY = enemy.y + enemy.vy * dt;
      const res = CollisionSystem.resolveCircleVsWalls(nextX, nextY, 18, this.walls);
      enemy.x = res.x;
      enemy.y = res.y;
    }
  }
}
