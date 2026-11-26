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

  interactWithNPC(npc, state, localPlayer) {
    if (!npc) return false;
    const id = npc.id || npc.spriteId;
    if (this.hooks.playSfx) this.hooks.playSfx('shrine');
    if (id === 'npc_elder_veyra' || id === 'npc_veyra') {
      if (this.hooks.unlockGate) { this.hooks.unlockGate('gate_east'); this.hooks.unlockGate('gate_oakhaven_east'); }
      this.hooks.openDialogue([
        { speaker: 'Elder Veyra', role: 'Keeper of Oakhaven', text: 'The Seventh Bell sealed Aetheria behind iron and stone. I have raised the Eastern Pilgrimage Gate for Guild Starfall.' },
        { speaker: 'Elder Veyra', role: 'Keeper of Oakhaven', text: 'Speak with Master Kael to temper your steel, Barnaby for Hearth Ale, and Priestess Saria by the Shrine before marching east.' }
      ]);
      return true;
    }
    if (id === 'npc_master_kael' || id === 'npc_kael') {
      if ((state.shards || 0) >= 3) {
        state.shards -= 3; state.forgeLevel = (state.forgeLevel || 0) + 1;
        if (this.hooks.playSfx) this.hooks.playSfx('parry');
        this.hooks.openDialogue([{ speaker: 'Master Kael', role: 'Runesmith', text: `Clang! Your weapon is now tempered to +${state.forgeLevel} (+15% ATK)! Return whenever you gather 3 more Aether Shards.` }]);
      } else {
        this.hooks.openDialogue([{ speaker: 'Master Kael', role: 'Runesmith', text: `Bring me 3 Aether Shards (you have ${state.shards || 0}) and I will temper your blade on my anvil. Check behind the cracked southern wall for a hidden Relic!` }]);
      }
      return true;
    }
    if (id === 'npc_priestess_saria' || id === 'npc_saria') {
      localPlayer.hp = localPlayer.maxHp; localPlayer.mp = localPlayer.maxMp;
      if (localPlayer.soulIntegrity < 6 && (state.shards || 0) >= 2) {
        state.shards -= 2; localPlayer.soulIntegrity++;
        this.hooks.showToast('Priestess Saria mended 1 Soul Fracture bar and restored your vitality!');
      } else this.hooks.showToast('Priestess Saria blessed you: HP & Aether fully restored!');
      this.hooks.openDialogue([{ speaker: 'Priestess Saria', role: 'Chapel Healer', text: 'May the warm lantern steady your soul, Pilgrim. Your wounds are mended—return whenever the darkness fractures your spirit.' }]);
      return true;
    }
    if (id === 'npc_barnaby') {
      if ((state.shards || 0) >= 1) {
        state.shards -= 1; state.flasks = Math.max(state.flasks || 0, 4); localPlayer.stamina = localPlayer.maxStamina || 100;
        this.hooks.openDialogue([{ speaker: 'Barnaby the Keep', role: 'Tavern Keeper', text: 'One mug of Hearth Ale! Your Aether Flasks are topped off to 4 and your stamina is full. Watch out for Crimson PK Vane on the eastern viaduct!' }]);
      } else {
        this.hooks.openDialogue([{ speaker: 'Barnaby the Keep', role: 'Tavern Keeper', text: 'Bring 1 Aether Shard and I will pour you my finest Hearth Ale to refill your Flasks!' }]);
      }
      return true;
    }
    if (id === 'npc_hermit_eldred') {
      this.hooks.openDialogue([
        { speaker: 'Hermit Eldred', role: 'Scroll-Keeper', text: 'Take my notes, Pilgrim: Sylvanus is weak to Pyre, and every golden Amber flash from the Lancers and Guards can be deflected with a Perfect Parry [RMB]!' },
        { speaker: 'Hermit Eldred', role: 'Scroll-Keeper', text: 'Pull the Portcullis Lever in the southern ruins to open the Coliseum of Roots.' }
      ]);
      return true;
    }
    if (id === 'npc_blind_beggar') {
      npc.alms = npc.alms || 0;
      if (npc.alms >= 3) {
        this.hooks.openDialogue([{ speaker: 'The Blind Beggar', role: 'Alms Seeker', text: 'You already wear the Ring of Sightless Parry. Listen for the iron before it strikes...' }]);
      } else if ((state.shards || 0) >= 1) {
        state.shards -= 1; npc.alms++;
        if (npc.alms >= 3) {
          state.relics = state.relics || [];
          state.relics.push({ id: 'rel_beggar_ring', name: 'Ring of Sightless Parry', desc: '+80ms Parry Window & +12% ATK' });
          this.hooks.showToast('SECRET RELIC UNLOCKED: Ring of Sightless Parry!');
          this.hooks.openDialogue([{ speaker: 'The Blind Beggar', role: 'Alms Seeker', text: 'Thrice you showed mercy. Take this Ring of Sightless Parry—now you will hear the steel before it falls.' }]);
        } else {
          this.hooks.openDialogue([{ speaker: 'The Blind Beggar', role: 'Alms Seeker', text: `Bless you, Pilgrim... (${npc.alms}/3 Aether Shards given).` }]);
        }
      } else {
        this.hooks.openDialogue([{ speaker: 'The Blind Beggar', role: 'Alms Seeker', text: 'Spare a single Aether Shard for one who listened too closely to the Seventh Bell?' }]);
      }
      return true;
    }
    return false;
  }

  collectInteractable(it, state, localPlayer) {
    if (!it || it.collected || it.opened || it.used) return false;
    it.collected = true; it.opened = true; it.used = true; it.despawnTimer = 0.55;
    if (this.hooks.playSfx) this.hooks.playSfx('shrine');
    if (this.hooks.spawnDust) {
      for (let i = 0; i < 14; i++) this.hooks.spawnDust(it.x + (Math.random() - 0.5) * 24, it.y - 8, '#facc15');
    }
    if (it.type === 'chest') {
      state.shards = (state.shards || 0) + (it.shards || 3);
      if (it.relic) { state.relics = state.relics || []; state.relics.push(it.relic); this.hooks.showToast(`Collected ${it.relic.name} (+${it.shards || 3} Shards)!`); }
      else this.hooks.showToast(`Chest opened! +${it.shards || 3} Aether Shards.`);
      return true;
    }
    if (it.type === 'easter_bonfire' || it.type === 'easter_statue' || it.type === 'easter_mimic') {
      state.shards = (state.shards || 0) + 4;
      localPlayer.hp = localPlayer.maxHp;
      this.hooks.showToast('Secret Collected! +4 Aether Shards & Full Vitality.');
      return true;
    }
    return true;
  }

  updateCollectibles(interactables, pickups, localPlayer, state, dt) {
    if (Array.isArray(interactables)) {
      for (let i = interactables.length - 1; i >= 0; i--) {
        const it = interactables[i];
        if (it.collected && it.despawnTimer !== undefined) {
          it.despawnTimer -= dt;
          if (it.despawnTimer <= 0) interactables.splice(i, 1);
        }
      }
    }
    if (Array.isArray(pickups) && localPlayer && !localPlayer.dead) {
      for (let i = pickups.length - 1; i >= 0; i--) {
        const pk = pickups[i], dx = localPlayer.x - pk.x, dy = localPlayer.y - pk.y, dist = Math.hypot(dx, dy);
        if (dist < 120 && dist > 1) { pk.x += (dx / dist) * 280 * dt; pk.y += (dy / dist) * 280 * dt; }
        if (dist < 28) {
          if (pk.type === 'heal') { localPlayer.hp = Math.min(localPlayer.maxHp, localPlayer.hp + Math.round(localPlayer.maxHp * 0.3)); this.hooks.showToast('+30% HP Restored'); }
          else { state.shards = (state.shards || 0) + (pk.amount || 1); this.hooks.showToast(`+${pk.amount || 1} Aether Shard`); }
          if (this.hooks.playSfx) this.hooks.playSfx('shrine');
          pickups.splice(i, 1);
        }
      }
    }
  }
}

export function drawUniqueHeroWeaponFX(ctx, p, time) {
  if (!p || p.dead) return;
  const heroId = (p.heroId || 'kaelen').toLowerCase(), ang = p.angle || 0, swing = p.swingAnim || 0;
  const swingProg = swing > 0 ? (1 - swing / 0.22) : 0;
  ctx.save(); ctx.translate(p.x, p.y - 22);
  if (swing > 0) {
    const alpha = Math.min(1, swing / 0.22), sweepStart = ang - 1.15 + swingProg * 0.4, sweepEnd = ang + 1.05;
    ctx.save(); ctx.lineCap = 'round';
    if (heroId === 'kaelen') {
      ctx.strokeStyle = `rgba(0, 240, 255, ${alpha * 0.85})`; ctx.lineWidth = 14 * alpha;
      ctx.beginPath(); ctx.arc(0, 0, 58, sweepStart, sweepEnd); ctx.stroke();
      ctx.strokeStyle = `rgba(224, 255, 255, ${alpha})`; ctx.lineWidth = 5 * alpha;
      ctx.beginPath(); ctx.arc(0, 0, 62, sweepStart + 0.15, sweepEnd); ctx.stroke();
    } else if (heroId === 'bram') {
      ctx.strokeStyle = `rgba(207, 169, 94, ${alpha * 0.9})`; ctx.lineWidth = 20 * alpha;
      ctx.beginPath(); ctx.arc(0, 0, 64, sweepStart, sweepEnd); ctx.stroke();
      ctx.strokeStyle = `rgba(255, 243, 207, ${alpha})`; ctx.lineWidth = 6 * alpha;
      ctx.beginPath(); ctx.arc(0, 0, 68, sweepStart + 0.2, sweepEnd); ctx.stroke();
    } else if (heroId === 'nyx') {
      ctx.strokeStyle = `rgba(220, 38, 38, ${alpha * 0.95})`; ctx.lineWidth = 10 * alpha;
      ctx.beginPath(); ctx.arc(0, 0, 52, sweepStart, sweepEnd); ctx.stroke();
      ctx.strokeStyle = `rgba(254, 202, 202, ${alpha})`; ctx.lineWidth = 4 * alpha;
      ctx.beginPath(); ctx.arc(0, 0, 44, sweepEnd, sweepStart, true); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.rotate(ang + (swing > 0 ? (-1.1 + swingProg * 2.2) : 0));
  if (heroId === 'kaelen') {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(10, -2.5, 10, 5);
    ctx.fillStyle = '#cfa95e'; ctx.fillRect(19, -8, 4, 16);
    ctx.beginPath(); ctx.moveTo(23, -4.5); ctx.lineTo(54, -2); ctx.lineTo(62, 0); ctx.lineTo(54, 3); ctx.lineTo(23, 4.5); ctx.closePath();
    ctx.fillStyle = '#e0f2fe'; ctx.fill(); ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(52, 0); ctx.stroke();
  } else if (heroId === 'bram') {
    ctx.fillStyle = '#451a03'; ctx.fillRect(8, -3, 12, 6); ctx.fillStyle = '#cfa95e'; ctx.fillRect(19, -11, 5, 22);
    ctx.beginPath(); ctx.moveTo(24, -7); ctx.lineTo(58, -5); ctx.lineTo(68, 0); ctx.lineTo(58, 5); ctx.lineTo(24, 7); ctx.closePath();
    ctx.fillStyle = '#78716c'; ctx.fill(); ctx.strokeStyle = '#f2d99d'; ctx.lineWidth = 2; ctx.stroke();
  } else if (heroId === 'nyx') {
    ctx.strokeStyle = '#cfa95e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(10, 0, 4, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, -4); ctx.quadraticCurveTo(32, -8, 46, 0); ctx.quadraticCurveTo(32, 6, 16, 4); ctx.closePath();
    ctx.fillStyle = '#18181b'; ctx.fill(); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.stroke();
  } else if (heroId === 'sylphie') {
    ctx.strokeStyle = '#cfa95e'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(14, 0, 18, -1.05, 1.05); ctx.stroke();
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(22, -16); ctx.lineTo(22, 16); ctx.stroke();
    ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(38, 0); ctx.stroke();
  } else if (heroId === 'vespera') {
    const hover = Math.sin(time * 5) * 3;
    ctx.fillStyle = '#3b155e'; ctx.strokeStyle = '#f2d99d'; ctx.lineWidth = 2;
    ctx.fillRect(22, -9 + hover, 14, 18); ctx.strokeRect(22, -9 + hover, 14, 18);
    ctx.fillStyle = '#a855f7'; ctx.beginPath(); ctx.arc(29, hover, 3.5, 0, Math.PI * 2); ctx.fill();
  } else if (heroId === 'tinker') {
    ctx.fillStyle = '#78350f'; ctx.fillRect(14, -3, 22, 6);
    ctx.strokeStyle = '#cfa95e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(30, -14); ctx.quadraticCurveTo(38, 0, 30, 14); ctx.stroke();
    ctx.fillStyle = '#84cc16'; ctx.fillRect(28, -2, 12, 4);
  }
  ctx.restore();
}
