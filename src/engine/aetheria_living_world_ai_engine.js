export class LivingWorldController {
  constructor(gameHooks) {
    this.hooks = gameHooks;
  }

  updateVillains(enemies, players, dt, time) {
    const livingPlayers = Object.values(players).filter(p => p && !p.dead);
    for (const e of enemies) {
      if (e.dead) continue;
      if (e.homeX === undefined) { e.homeX = e.x; e.homeY = e.y; }
      if (e.patrolTimer === undefined) {
        e.patrolTimer = Math.random() * 2.5;
        e.patrolAngle = Math.random() * Math.PI * 2;
        e.vx = 0; e.vy = 0; e.facingLeft = false;
        e.attackAnim = 0; e.hitShake = 0; e.dustTimer = 0; e.alertTimer = 0;
      }
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.hitShake > 0) e.hitShake = Math.max(0, e.hitShake - dt * 4);
      if (e.attackAnim > 0) e.attackAnim = Math.max(0, e.attackAnim - dt * 3.5);
      if (e.alertTimer > 0) e.alertTimer = Math.max(0, e.alertTimer - dt);
      if (e.cdAtk > 0) e.cdAtk = Math.max(0, e.cdAtk - dt);
      if (e.cdSpec > 0) e.cdSpec = Math.max(0, e.cdSpec - dt);

      if (e.knockVx || e.knockVy) {
        this.hooks.moveWithWallSlide(e, (e.knockVx || 0) * dt, (e.knockVy || 0) * dt);
        e.knockVx *= Math.pow(0.05, dt); e.knockVy *= Math.pow(0.05, dt);
        if (Math.hypot(e.knockVx, e.knockVy) < 8) { e.knockVx = 0; e.knockVy = 0; }
      }
      if (e.staggerTimer > 0) { e.staggerTimer -= dt; e.vx = 0; e.vy = 0; continue; }

      const aggroRange = e.isBoss ? 1150 : 540;
      let target = null, bestDist = aggroRange;
      for (const p of livingPlayers) {
        if (e.isBoss && p.x < 5060) continue;
        if (!e.isBoss && (p.x < 2320 || p.x >= 4900)) continue;
        const d = Math.hypot(p.x - e.x, p.y - e.y);
        if (d < bestDist && this.hooks.hasLineOfSight(e.x, e.y, p.x, p.y)) { bestDist = d; target = p; }
      }

      if (e.telegraph) {
        e.telegraphTimer -= dt; e.vx = 0; e.vy = 0;
        if (target) e.facingLeft = target.x < e.x;
        if (e.telegraphTimer <= 0) {
          const strikeType = e.telegraph; e.telegraph = null; e.attackAnim = 1.0;
          if (target) {
            const ang = Math.atan2(target.y - e.y, target.x - e.x);
            this.hooks.moveWithWallSlide(e, Math.cos(ang) * 34, Math.sin(ang) * 34);
            const hitReach = (e.radius || 24) + (target.radius || 18) + 64;
            if (Math.hypot(target.x - e.x, target.y - e.y) <= hitReach && this.hooks.hasLineOfSight(e.x, e.y, target.x, target.y)) {
              const dmg = strikeType === 'crimson_unparryable' ? Math.round((e.atk || 22) * 1.45) : (e.atk || 22);
              this.hooks.damagePlayer(target, dmg, { ...e, telegraph: strikeType });
            }
          }
        }
        continue;
      }

      if (target) {
        if (!e.wasAggro) { e.wasAggro = true; e.alertTimer = 1.1; }
        const ang = Math.atan2(target.y - e.y, target.x - e.x);
        e.facingLeft = Math.cos(ang) < 0;
        const isRanged = e.ranged || e.spriteId === 'mob_aether_cultist' || e.spriteId === 'mob_ash_born_slinger';
        const spd = e.speed || e.spd || 135;

        if (isRanged) {
          if (bestDist > 290) { e.vx = Math.cos(ang) * spd; e.vy = Math.sin(ang) * spd; }
          else if (bestDist < 150) { e.vx = -Math.cos(ang) * spd * 0.75; e.vy = -Math.sin(ang) * spd * 0.75; }
          else {
            const sa = ang + (Math.sin(time * 1.5 + e.homeX) > 0 ? Math.PI / 2 : -Math.PI / 2);
            e.vx = Math.cos(sa) * spd * 0.45; e.vy = Math.sin(sa) * spd * 0.45;
          }
          this.hooks.moveWithWallSlide(e, e.vx * dt, e.vy * dt);
          if (e.cdAtk <= 0 && bestDist < 460) {
            e.cdAtk = 2.1; e.attackAnim = 1.0;
            this.hooks.spawnProjectile({ x: e.x, y: e.y - 16, vx: Math.cos(ang) * 300, vy: Math.sin(ang) * 300, r: 7, dmg: e.atk || 22, color: e.spriteId === 'mob_ash_born_slinger' ? '#f97316' : '#a855f7', life: 1.8, fromEnemy: true });
          }
        } else {
          const desiredRange = (e.radius || 24) + (target.radius || 18) + 22;
          if (bestDist > desiredRange) {
            const dashBoost = (e.spriteId === 'mob_rogue_stalker' && bestDist < 240) ? 1.35 : 1.0;
            e.vx = Math.cos(ang) * spd * dashBoost; e.vy = Math.sin(ang) * spd * dashBoost;
            this.hooks.moveWithWallSlide(e, e.vx * dt, e.vy * dt);
          } else {
            e.vx = 0; e.vy = 0;
            if (e.cdAtk <= 0) {
              e.cdAtk = e.isBoss ? 1.45 : 1.65;
              e.telegraph = (e.unparryable || (e.isBoss && Math.random() < 0.35)) ? 'crimson_unparryable' : 'amber_parryable';
              e.telegraphTimer = e.isBoss ? 0.56 : 0.48;
            }
          }
          if (e.isBoss && e.cdSpec <= 0) {
            e.cdSpec = 3.8; e.attackAnim = 1.0;
            for (let i = 0; i < 8; i++) {
              const ba = ang + (Math.PI * 2 / 8) * i;
              this.hooks.spawnProjectile({ x: e.x, y: e.y - 18, vx: Math.cos(ba) * 260, vy: Math.sin(ba) * 260, r: 8, dmg: Math.round((e.atk || 30) * 0.8), color: '#dc2626', life: 1.9, fromEnemy: true });
            }
          }
        }
      } else {
        e.wasAggro = false;
        if (!e.isBoss) {
          e.patrolTimer -= dt;
          if (e.patrolTimer <= 0) {
            e.patrolling = !e.patrolling;
            e.patrolTimer = e.patrolling ? (1.4 + Math.random() * 1.8) : (0.9 + Math.random() * 1.2);
            const distHome = Math.hypot(e.homeX - e.x, e.homeY - e.y);
            e.patrolAngle = distHome > 180 ? Math.atan2(e.homeY - e.y, e.homeX - e.x) : Math.random() * Math.PI * 2;
          }
          if (e.patrolling) {
            const pSpd = (e.speed || e.spd || 120) * 0.48;
            e.vx = Math.cos(e.patrolAngle) * pSpd; e.vy = Math.sin(e.patrolAngle) * pSpd;
            e.facingLeft = e.vx < 0;
            this.hooks.moveWithWallSlide(e, e.vx * dt, e.vy * dt);
          } else { e.vx = 0; e.vy = 0; }
        } else {
          const distHome = Math.hypot(e.homeX - e.x, e.homeY - e.y);
          if (distHome > 18) {
            const ha = Math.atan2(e.homeY - e.y, e.homeX - e.x);
            e.vx = Math.cos(ha) * (e.spd || 126) * 0.85;
            this.hooks.moveWithWallSlide(e, e.vx * dt, Math.sin(ha) * (e.spd || 126) * 0.85 * dt);
            if (e.hp < e.maxHp && distHome < 90) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.08 * dt);
          } else e.vx = 0;
        }
      }

      if (e.isBoss) { e.x = Math.max(5090, Math.min(6820, e.x)); e.y = Math.max(175, Math.min(1625, e.y)); }
      else { e.x = Math.max(2340, Math.min(4880, e.x)); }

      e.isMoving = Math.hypot(e.vx, e.vy) > 20;
      if (e.isMoving) {
        e.dustTimer -= dt;
        if (e.dustTimer <= 0) { e.dustTimer = 0.24; this.hooks.spawnDust(e.x, e.y + 6, 'rgba(180, 165, 140, 0.35)'); }
      }
    }
  }

  updateNPCs(interactables, localPlayer) {
    if (!localPlayer || !interactables) return null;
    for (const it of interactables) {
      if (['npc', 'forge', 'healer', 'tavern', 'lore_npc', 'beggar'].includes(it.type)) {
        const d = Math.hypot(it.x - localPlayer.x, it.y - localPlayer.y);
        if (d < 260) it.facingLeft = localPlayer.x < it.x;
        it.isNearPlayer = d < 130;
      }
    }
    return null;
  }
}
