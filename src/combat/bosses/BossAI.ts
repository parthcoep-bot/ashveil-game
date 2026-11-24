// ============================================================================
// AETHERIA: SHATTERED SPIRE - BEHAVIOR-TREE BOSS AI & ARENA MECHANICS
// ============================================================================
// Dedicated multi-phase AI for all 7 Realm Wardens:
// 1. Sylvanus: Vine Armor (Pyre burn) + Amber antler sweeps
// 2. Oberon: Phase 2 Quadruple Illusions + Astral counter
// 3. Ignis-Valkyrie: Crimson aerial dive-bombs + Bram/Sylphie stagger slam
// 4. Charybdis: Pulling whirlpools + Volt coral pillar overcharge
// 5. Fenrir-Zero: 3-hit cybernetic claw chain (all 3 parryable)
// 6. Chronos-Prime: 45s Time Rewind + 4 rotating Temporal Anchors
// 7. Aurelia: 3-Phase Sovereign duel + Bullet-hell sky mirrors + Seal clash

import { AoeZone, AttackTelegraphType, Enemy, Particle, Player, Projectile } from '../../types';

export class BossAIManager {
  // Main update loop for boss behavior trees
  public static updateBoss(
    boss: Enemy,
    dt: number,
    players: Player[],
    projectiles: Projectile[],
    aoeZones: AoeZone[],
    particles: Particle[],
    time: number
  ) {
    if (boss.dead || !boss.isBoss) return;

    // Poise / Stagger Recovery
    if (boss.isStaggered) {
      boss.staggerTimer -= dt;
      if (boss.staggerTimer <= 0) {
        boss.isStaggered = false;
        boss.poise = boss.maxPoise;
        boss.canBeExecuted = false;
      }
      return; // Staggered bosses cannot attack
    }

    // Telegraph Timer Decay
    if (boss.telegraphTimer > 0) {
      boss.telegraphTimer -= dt;
      if (boss.telegraphTimer <= 0) {
        boss.currentTelegraph = 'none';
      }
    }

    // Find nearest living player target
    let nearestPlayer: Player | null = null;
    let minDist = Infinity;
    for (const p of players) {
      if (!p.dead) {
        const d = Math.hypot(p.x - boss.x, p.y - boss.y);
        if (d < minDist) {
          minDist = d;
          nearestPlayer = p;
        }
      }
    }
    if (!nearestPlayer) return;

    // Switch by Warden ID
    switch (boss.id) {
      case 'warden_sylvanus':
        this.updateSylvanus(boss, nearestPlayer, dt, projectiles, aoeZones, time);
        break;
      case 'warden_oberon':
        this.updateOberon(boss, nearestPlayer, dt, projectiles, time);
        break;
      case 'warden_ignis':
        this.updateIgnisValkyrie(boss, nearestPlayer, dt, aoeZones, time);
        break;
      case 'warden_charybdis':
        this.updateCharybdis(boss, nearestPlayer, dt, aoeZones, projectiles, time);
        break;
      case 'warden_fenrir':
        this.updateFenrirZero(boss, nearestPlayer, dt, projectiles, time);
        break;
      case 'warden_chronos':
        this.updateChronosPrime(boss, nearestPlayer, dt, projectiles, time);
        break;
      case 'warden_aurelia':
        this.updateAurelia(boss, nearestPlayer, dt, projectiles, aoeZones, time);
        break;
    }
  }

  // 1. Sylvanus: Vine Armor & Sweeping Antlers
  private static updateSylvanus(
    boss: Enemy,
    target: Player,
    dt: number,
    projectiles: Projectile[],
    aoeZones: AoeZone[],
    time: number
  ) {
    // Vine Armor Passive Regeneration
    if (boss.sylvanusVineArmor && !boss.sylvanusVineArmor.active) {
      boss.sylvanusVineArmor.regenTimer -= dt;
      if (boss.sylvanusVineArmor.regenTimer <= 0) {
        boss.sylvanusVineArmor.active = true;
        boss.sylvanusVineArmor.currentArmor = boss.sylvanusVineArmor.maxArmor;
      }
    }

    boss.cdAtk -= dt;
    if (boss.cdAtk <= 0) {
      boss.cdAtk = 2.4;
      const angle = Math.atan2(target.y - boss.y, target.x - boss.x);

      // 50% chance parryable antler sweep (Gold), 50% chance root quake
      if (Math.random() > 0.5) {
        boss.currentTelegraph = 'parryable_gold';
        boss.telegraphTimer = 0.55;

        setTimeout(() => {
          if (!boss.dead && !boss.isStaggered) {
            projectiles.push({
              x: boss.x,
              y: boss.y,
              vx: Math.cos(angle) * 320,
              vy: Math.sin(angle) * 320,
              radius: 22,
              dmg: 75,
              color: '#fef08a',
              life: 1.2,
              fromEnemy: true,
              telegraph: 'parryable_gold'
            });
          }
        }, 550);
      } else {
        // Unparryable Crimson Root Quake
        boss.currentTelegraph = 'unparryable_crimson';
        boss.telegraphTimer = 0.7;

        setTimeout(() => {
          if (!boss.dead && !boss.isStaggered) {
            aoeZones.push({
              x: target.x,
              y: target.y,
              radius: 110,
              timer: 1.2,
              duration: 1.2,
              dmg: 110,
              color: '#ef4444',
              telegraph: 'unparryable_crimson'
            });
          }
        }, 700);
      }
    }
  }

  // 2. Oberon: Quadruple Illusions in Phase 2
  private static updateOberon(
    boss: Enemy,
    target: Player,
    dt: number,
    projectiles: Projectile[],
    time: number
  ) {
    if (boss.hp < boss.maxHp * 0.5 && boss.phase === 1) {
      boss.phase = 2;
      // Spawn 3 illusionary mirrors
      boss.oberonIllusionCopies = [
        { id: 'ob_1', x: boss.x + 180, y: boss.y + 120, hp: 1, isReal: false },
        { id: 'ob_2', x: boss.x - 180, y: boss.y + 120, hp: 1, isReal: false },
        { id: 'ob_3', x: boss.x, y: boss.y - 180, hp: 1, isReal: false }
      ];
    }

    boss.cdAtk -= dt;
    if (boss.cdAtk <= 0) {
      boss.cdAtk = 2.0;
      boss.currentTelegraph = 'parryable_gold';
      boss.telegraphTimer = 0.45;

      const angle = Math.atan2(target.y - boss.y, target.x - boss.x);
      setTimeout(() => {
        if (!boss.dead && !boss.isStaggered) {
          projectiles.push({
            x: boss.x,
            y: boss.y,
            vx: Math.cos(angle) * 360,
            vy: Math.sin(angle) * 360,
            radius: 16,
            dmg: 85,
            color: '#c084fc',
            life: 1.5,
            fromEnemy: true,
            telegraph: 'parryable_gold'
          });
        }
      }, 450);
    }
  }

  // 3. Ignis-Valkyrie: Aerial Dive-Bombs
  private static updateIgnisValkyrie(
    boss: Enemy,
    target: Player,
    dt: number,
    aoeZones: AoeZone[],
    time: number
  ) {
    if (!boss.ignisAerial) {
      boss.ignisAerial = {
        state: 'ground',
        timer: 5.0,
        targetX: target.x,
        targetY: target.y,
        counterWindow: false
      };
    }

    const dive = boss.ignisAerial;
    dive.timer -= dt;

    if (dive.state === 'ground' && dive.timer <= 0) {
      dive.state = 'airborne';
      dive.timer = 2.2;
      dive.targetX = target.x;
      dive.targetY = target.y;
      boss.currentTelegraph = 'unparryable_crimson';
    } else if (dive.state === 'airborne' && dive.timer <= 0) {
      dive.state = 'diving';
      dive.timer = 1.0;
      dive.counterWindow = true; // Open Bram / Sylphie counter window
    } else if (dive.state === 'diving' && dive.timer <= 0) {
      // Land dive-bomb
      dive.state = 'ground';
      dive.timer = 6.0;
      dive.counterWindow = false;
      boss.currentTelegraph = 'none';

      aoeZones.push({
        x: dive.targetX,
        y: dive.targetY,
        radius: 160,
        timer: 1.0,
        duration: 1.0,
        dmg: 150,
        color: '#ef4444',
        telegraph: 'unparryable_crimson'
      });
    }
  }

  // 4. Charybdis: Pulling Whirlpool & Volt Pillar Charge
  private static updateCharybdis(
    boss: Enemy,
    target: Player,
    dt: number,
    aoeZones: AoeZone[],
    projectiles: Projectile[],
    time: number
  ) {
    boss.cdAtk -= dt;
    if (boss.cdAtk <= 0) {
      boss.cdAtk = 3.5;
      boss.currentTelegraph = 'unparryable_crimson';
      boss.telegraphTimer = 0.8;

      aoeZones.push({
        x: boss.x,
        y: boss.y,
        radius: 240,
        timer: 2.5,
        duration: 2.5,
        dmg: 90,
        color: '#38bdf8',
        isCounterable: true,
        telegraph: 'unparryable_crimson'
      });
    }
  }

  // 5. Fenrir-Zero: 3-Hit Cybernetic Claw Combo
  private static updateFenrirZero(
    boss: Enemy,
    target: Player,
    dt: number,
    projectiles: Projectile[],
    time: number
  ) {
    boss.cdAtk -= dt;
    if (boss.cdAtk <= 0) {
      boss.cdAtk = 2.8;
      boss.currentTelegraph = 'parryable_gold';
      boss.telegraphTimer = 0.35;

      const angle = Math.atan2(target.y - boss.y, target.x - boss.x);
      // Fire 3 quick successive claw slashes (all 3 parryable)
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          if (!boss.dead && !boss.isStaggered) {
            projectiles.push({
              x: boss.x,
              y: boss.y,
              vx: Math.cos(angle + (i - 1) * 0.2) * 380,
              vy: Math.sin(angle + (i - 1) * 0.2) * 380,
              radius: 18,
              dmg: 70,
              color: '#bae6fd',
              life: 1.0,
              fromEnemy: true,
              telegraph: 'parryable_gold'
            });
          }
        }, i * 220);
      }
    }
  }

  // 6. Chronos-Prime: 45s Time Rewind & Temporal Anchors
  private static updateChronosPrime(
    boss: Enemy,
    target: Player,
    dt: number,
    projectiles: Projectile[],
    time: number
  ) {
    if (!boss.chronosRewindTimer) boss.chronosRewindTimer = 45;
    boss.chronosRewindTimer -= dt;

    if (boss.chronosRewindTimer <= 0) {
      boss.chronosRewindTimer = 45;
      const anyAnchorActive = boss.chronosAnchors?.some(a => a.active);
      if (anyAnchorActive) {
        // Heal 25% HP rewind
        boss.hp = Math.min(boss.maxHp, boss.hp + boss.maxHp * 0.25);
      }
    }

    boss.cdAtk -= dt;
    if (boss.cdAtk <= 0) {
      boss.cdAtk = 2.2;
      boss.currentTelegraph = 'parryable_gold';
      boss.telegraphTimer = 0.4;

      const angle = Math.atan2(target.y - boss.y, target.x - boss.x);
      setTimeout(() => {
        if (!boss.dead && !boss.isStaggered) {
          projectiles.push({
            x: boss.x,
            y: boss.y,
            vx: Math.cos(angle) * 340,
            vy: Math.sin(angle) * 340,
            radius: 20,
            dmg: 95,
            color: '#fbbf24',
            life: 1.4,
            fromEnemy: true,
            telegraph: 'parryable_gold'
          });
        }
      }, 400);
    }
  }

  // 7. Aurelia, The Corrupted Sovereign: 3-Phase Duel & Bullet-Hell
  private static updateAurelia(
    boss: Enemy,
    target: Player,
    dt: number,
    projectiles: Projectile[],
    aoeZones: AoeZone[],
    time: number
  ) {
    // Phase 1 -> Phase 2 (50% HP) -> Phase 3 (20% HP)
    if (boss.hp < boss.maxHp * 0.2) boss.phase = 3;
    else if (boss.hp < boss.maxHp * 0.5) boss.phase = 2;

    boss.cdAtk -= dt;
    if (boss.cdAtk <= 0) {
      boss.cdAtk = boss.phase === 3 ? 1.4 : boss.phase === 2 ? 1.8 : 2.4;

      if (boss.phase === 2) {
        // Phase 2: Ring of 8 Sky Mirror projectiles
        boss.currentTelegraph = 'parryable_gold';
        boss.telegraphTimer = 0.3;

        for (let i = 0; i < 8; i++) {
          const ang = (Math.PI * 2 * i) / 8 + time;
          projectiles.push({
            x: boss.x,
            y: boss.y,
            vx: Math.cos(ang) * 260,
            vy: Math.sin(ang) * 260,
            radius: 14,
            dmg: 65,
            color: '#fde047',
            life: 1.8,
            fromEnemy: true,
            telegraph: 'parryable_gold'
          });
        }
      } else if (boss.phase === 3) {
        // Phase 3: Sovereign Crimson Cleave
        boss.currentTelegraph = 'unparryable_crimson';
        boss.telegraphTimer = 0.5;

        setTimeout(() => {
          if (!boss.dead && !boss.isStaggered) {
            aoeZones.push({
              x: target.x,
              y: target.y,
              radius: 180,
              timer: 0.9,
              duration: 0.9,
              dmg: 180,
              color: '#ec4899',
              telegraph: 'unparryable_crimson'
            });
          }
        }, 500);
      }
    }
  }
}
