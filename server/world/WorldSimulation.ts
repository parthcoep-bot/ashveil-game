// ============================================================================
// AETHERIA: SHATTERED SPIRE — 20HZ AUTHORITATIVE WORLD SIMULATION
// ============================================================================

import { SpatialGrid } from './SpatialGrid';
import { CollisionSystem } from '../../shared/physics/collision';
import { PlayerState, EnemyState, BossState, ProjectileState, LootDrop } from '../../shared/types/entities';
import { WallRect } from '../../shared/types/world';
import { GAME_CONSTANTS } from '../../shared/constants/balance';
import fs from 'fs';
import path from 'path';

export class WorldSimulation {
  public realmId: string;
  public shardId: string;
  public players: Map<string, PlayerState> = new Map();
  public enemies: Map<string, EnemyState> = new Map();
  public boss: BossState | null = null;
  public projectiles: ProjectileState[] = [];
  public lootDrops: LootDrop[] = [];
  public walls: WallRect[] = [];
  public spatialGrid: SpatialGrid<any> = new SpatialGrid(GAME_CONSTANTS.SPATIAL_CELL_SIZE_PX);

  private tickInterval: NodeJS.Timeout | null = null;
  private lastTickTime = Date.now();

  constructor(realmId: string, shardId: string, walls: WallRect[] = []) {
    this.realmId = realmId;
    this.shardId = shardId;
    this.walls = walls;
    this.loadSpawns();
  }

  private loadSpawns() {
    // Spawn minor archetype mobs around the realm
    const archetypes: EnemyState['archetype'][] = ['heavy_shield', 'ranged_kite', 'spear_charge', 'flank_dash', 'kiting_ranged', 'abyssal_pounce'];
    for (let i = 0; i < 20; i++) {
      const mobId = `mob_${this.realmId}_${i}`;
      const arch = archetypes[i % archetypes.length];
      const hx = 600 + (i % 5) * 350;
      const hy = 700 + Math.floor(i / 5) * 250;

      const enemy: EnemyState = {
        id: mobId,
        templateId: arch,
        name: arch.replace('_', ' ').toUpperCase(),
        realmId: this.realmId,
        x: hx,
        y: hy,
        vx: 0,
        vy: 0,
        angle: 0,
        hp: 120,
        maxHp: 120,
        poise: 50,
        maxPoise: 50,
        staggered: false,
        staggerTimerMs: 0,
        archetype: arch,
        element: 'terra',
        level: 3,
        homeX: hx,
        homeY: hy,
        dead: false
      };
      this.enemies.set(mobId, enemy);
      this.spatialGrid.insert(enemy);
    }

    // Spawn 2 armored Training Dummies in Oakhaven Bastion / Courtyard
    const dpsDummy: EnemyState = {
      id: `dummy_dps_${this.realmId}`,
      templateId: 'training_dummy_dps',
      name: 'TRAINING DUMMY (DPS)',
      realmId: this.realmId,
      x: 420,
      y: 820,
      vx: 0,
      vy: 0,
      angle: 0,
      hp: 999999,
      maxHp: 999999,
      poise: 9999,
      maxPoise: 9999,
      staggered: false,
      staggerTimerMs: 0,
      archetype: 'training_dummy_dps',
      element: 'terra',
      level: 1,
      homeX: 420,
      homeY: 820,
      dead: false,
      rollingDps: 0,
      damageHistory: []
    };
    this.enemies.set(dpsDummy.id, dpsDummy);
    this.spatialGrid.insert(dpsDummy);

    const parryDummy: EnemyState = {
      id: `dummy_parry_${this.realmId}`,
      templateId: 'training_dummy_parry',
      name: 'PARRY PRACTICE DUMMY',
      realmId: this.realmId,
      x: 490,
      y: 820,
      vx: 0,
      vy: 0,
      angle: 0,
      hp: 999999,
      maxHp: 999999,
      poise: 60,
      maxPoise: 60,
      staggered: false,
      staggerTimerMs: 0,
      archetype: 'training_dummy_parry',
      element: 'volt',
      level: 1,
      homeX: 490,
      homeY: 820,
      dead: false,
      telegraph: {
        type: 'amber_parryable',
        chargeProgress: 0,
        radius: 50
      }
    };
    this.enemies.set(parryDummy.id, parryDummy);
    this.spatialGrid.insert(parryDummy);
  }

  public start() {
    if (this.tickInterval) return;
    this.lastTickTime = Date.now();
    this.tickInterval = setInterval(() => this.tick(), GAME_CONSTANTS.SERVER_TICK_MS);
  }

  public stop() {
    if (this.tickInterval) {
      clearInterval(this.tickInterval);
      this.tickInterval = null;
    }
  }

  public tick() {
    const now = Date.now();
    const dt = Math.min((now - this.lastTickTime) / 1000, 0.1);
    this.lastTickTime = now;

    // 1. Tick Players (Buffs, stamina regen, poise, parry windows)
    for (const player of this.players.values()) {
      if (player.isParrying) {
        player.parryWindowRemainingMs -= dt * 1000;
        if (player.parryWindowRemainingMs <= 0) {
          player.isParrying = false;
        }
      }

      if (player.stamina < player.maxStamina) {
        player.stamina = Math.min(player.maxStamina, player.stamina + GAME_CONSTANTS.STAMINA_REGEN_PER_SEC * dt);
      }

      this.spatialGrid.update(player);
    }

    // 2. Tick Living World Enemies (Patrol, Alert '!', Chase, Leash)
    for (const enemy of this.enemies.values()) {
      if (enemy.dead) continue;

      // Special handling for Training Dummies in Courtyard
      if (enemy.archetype === 'training_dummy_dps') {
        enemy.hp = enemy.maxHp;
        enemy.vx = 0;
        enemy.vy = 0;
        const windowStart = now - 5000;
        if (enemy.damageHistory) {
          enemy.damageHistory = enemy.damageHistory.filter(h => h.time >= windowStart);
          const sumDmg = enemy.damageHistory.reduce((acc, h) => acc + h.damage, 0);
          enemy.rollingDps = Math.round(sumDmg / 5.0);
        }
        continue;
      }

      if (enemy.archetype === 'training_dummy_parry') {
        enemy.hp = enemy.maxHp;
        enemy.vx = 0;
        enemy.vy = 0;
        if (enemy.staggered) {
          enemy.staggerTimerMs -= dt * 1000;
          if (enemy.staggerTimerMs <= 0) {
            enemy.staggered = false;
            enemy.poise = enemy.maxPoise;
          }
          enemy.telegraph = undefined;
          continue;
        }

        // Periodic 3.5s amber parryable telegraph
        const cycleMs = (now % 3500);
        if (cycleMs < 1400) {
          enemy.telegraph = {
            type: 'amber_parryable',
            chargeProgress: cycleMs / 1400,
            radius: 50
          };
        } else if (cycleMs >= 1400 && cycleMs < 1650) {
          // Strike window - check if nearby player parried
          for (const p of this.players.values()) {
            if (p.isDowned) continue;
            const dist = Math.hypot(p.x - enemy.x, p.y - enemy.y);
            if (dist <= 65 && p.isParrying) {
              // Perfect parry deflect against the training dummy!
              enemy.staggered = true;
              enemy.staggerTimerMs = 2000;
              enemy.poise = 0;
              break;
            }
          }
          enemy.telegraph = undefined;
        } else {
          enemy.telegraph = undefined;
        }
        continue;
      }

      if (enemy.staggered) {
        enemy.staggerTimerMs -= dt * 1000;
        if (enemy.staggerTimerMs <= 0) {
          enemy.staggered = false;
          enemy.poise = enemy.maxPoise;
        }
        continue;
      }

      // Check for nearby players within 380px aggro range
      let targetPlayer: PlayerState | null = null;
      let closestDist = 380;

      for (const p of this.players.values()) {
        if (p.isDowned) continue;
        const dist = Math.hypot(p.x - enemy.x, p.y - enemy.y);
        if (dist < closestDist) {
          closestDist = dist;
          targetPlayer = p;
        }
      }

      if (targetPlayer) {
        enemy.targetId = targetPlayer.id;
        // Check leash distance (900px from home)
        const distFromHome = Math.hypot(enemy.x - enemy.homeX, enemy.y - enemy.homeY);
        if (distFromHome > 900) {
          // Leash back home
          const angleHome = Math.atan2(enemy.homeY - enemy.y, enemy.homeX - enemy.x);
          enemy.vx = Math.cos(angleHome) * 160;
          enemy.vy = Math.sin(angleHome) * 160;
          enemy.targetId = undefined;
        } else {
          // Wall-sliding chase
          const angleToP = Math.atan2(targetPlayer.y - enemy.y, targetPlayer.x - enemy.x);
          enemy.angle = angleToP;
          const chaseSpeed = 140;
          enemy.vx = Math.cos(angleToP) * chaseSpeed;
          enemy.vy = Math.sin(angleToP) * chaseSpeed;
        }
      } else {
        // Organic patrol around homeX, homeY
        const patrolDist = Math.hypot(enemy.x - enemy.homeX, enemy.y - enemy.homeY);
        if (patrolDist > 120) {
          const angleHome = Math.atan2(enemy.homeY - enemy.y, enemy.homeX - enemy.x);
          enemy.vx = Math.cos(angleHome) * 60;
          enemy.vy = Math.sin(angleHome) * 60;
        } else if (Math.random() < 0.05) {
          const randAngle = Math.random() * Math.PI * 2;
          enemy.vx = Math.cos(randAngle) * 50;
          enemy.vy = Math.sin(randAngle) * 50;
        }
      }

      // Resolve enemy movement against walls
      const nextX = enemy.x + enemy.vx * dt;
      const nextY = enemy.y + enemy.vy * dt;
      const resolved = CollisionSystem.resolveCircleVsWalls(nextX, nextY, 18, this.walls);
      enemy.x = resolved.x;
      enemy.y = resolved.y;

      this.spatialGrid.update(enemy);
    }

    // 3. Tick Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      proj.x += proj.vx * dt;
      proj.y += proj.vy * dt;
      proj.lifeMs -= dt * 1000;

      // Check wall collision
      const ray = CollisionSystem.raycastVsWalls(proj.x - proj.vx * dt, proj.y - proj.vy * dt, proj.x, proj.y, this.walls);
      if (ray.hit || proj.lifeMs <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }
    }
  }

  public validatePlayerInput(
    playerId: string,
    input: { seq: number; mx: number; my: number; angle: number; sprint: boolean; mounted: boolean; dt: number }
  ): { x: number; y: number; ackSeq: number } {
    const player = this.players.get(playerId);
    if (!player) return { x: 0, y: 0, ackSeq: input.seq };

    let baseSpeed = 260;
    if (input.mounted) baseSpeed *= GAME_CONSTANTS.MOUNT_SPEED_MULT;
    else if (input.sprint) baseSpeed *= 1.35;

    const clampedDt = Math.min(input.dt, 0.05);
    const mag = Math.hypot(input.mx, input.my);
    const normX = mag > 0 ? input.mx / mag : 0;
    const normY = mag > 0 ? input.my / mag : 0;

    const targetX = player.x + normX * baseSpeed * clampedDt;
    const targetY = player.y + normY * baseSpeed * clampedDt;

    // Shared deterministic collision resolution
    const resolved = CollisionSystem.resolveCircleVsWalls(targetX, targetY, 18, this.walls);
    player.x = resolved.x;
    player.y = resolved.y;
    player.vx = normX * baseSpeed;
    player.vy = normY * baseSpeed;
    player.angle = input.angle;
    player.facing = Math.cos(input.angle) >= 0 ? 1 : -1;
    player.animState = mag > 0.05 ? (input.sprint ? 'run' : 'walk') : 'idle';

    this.spatialGrid.update(player);

    return { x: player.x, y: player.y, ackSeq: input.seq };
  }
}
