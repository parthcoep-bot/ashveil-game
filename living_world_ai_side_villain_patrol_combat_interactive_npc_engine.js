/**
 * ============================================================================
 * AETHERIA: SHATTERED SPIRE — LIVING WORLD AI & INTERACTIVE NPC ENGINE
 * ============================================================================
 * Fixes two major gameplay issues immediately:
 *  1. SIDE VILLAINS NOT MOVING: Gives every mob/side-villain active Patrol
 *     waypoints, Aggro detection (!), smooth wall-sliding Chase, distinct
 *     archetype combat (flank-dash, ranged bolts, spear-charge, shield-bash),
 *     telegraph windups, and knockback physics.
 *  2. NON-INTERACTIVE NPCs: Makes all 6 NPCs (Elder Veyra, Master Kael,
 *     Priestess Saria, Barnaby the Keep, Hermit Eldred, The Blind Beggar)
 *     turn to face the player, breathe/bob, show glowing [F] prompts, and
 *     trigger real quests, forging, healing, buffs, and secret rewards.
 * ============================================================================
 */

export class LivingWorldController {
  constructor(gameHooks) {
    /**
     * gameHooks = {
     *   moveWithWallSlide(entity, dx, dy),
     *   spawnProjectile(proj),
     *   spawnDust(x, y, color),
     *   damagePlayer(player, dmg, enemy),
     *   openDialogue(lines, onComplete),
     *   showToast(msg),
     *   unlockGate(gateId),
     *   playSfx(name)
     * }
     */
    this.hooks = gameHooks;
  }

  /* ==========================================================================
     1. UPDATE ALL SIDE VILLAINS & BOSSES (Patrol -> Alert -> Chase -> Attack)
     ========================================================================== */
  updateVillains(enemies, players, dt, time) {
    const livingPlayers = Object.values(players).filter(p => p && !p.dead);

    for (const e of enemies) {
      if (e.dead) continue;

      // Initialize AI fields safely on first frame
      if (e.homeX === undefined) { e.homeX = e.x; e.homeY = e.y; }
      if (e.patrolTimer === undefined) {
        e.patrolTimer = Math.random() * 2.5;
        e.patrolAngle = Math.random() * Math.PI * 2;
        e.vx = 0; e.vy = 0;
        e.facingLeft = false;
        e.attackAnim = 0;
        e.hitShake = 0;
        e.dustTimer = 0;
        e.alertTimer = 0;
      }

      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.hitShake > 0) e.hitShake = Math.max(0, e.hitShake - dt * 4);
      if (e.attackAnim > 0) e.attackAnim = Math.max(0, e.attackAnim - dt * 3.5);
      if (e.alertTimer > 0) e.alertTimer = Math.max(0, e.alertTimer - dt);
      if (e.cdAtk > 0) e.cdAtk = Math.max(0, e.cdAtk - dt);
      if (e.cdSpec > 0) e.cdSpec = Math.max(0, e.cdSpec - dt);

      // Apply knockback velocity if recently struck
      if (e.knockVx || e.knockVy) {
        this.hooks.moveWithWallSlide(e, (e.knockVx || 0) * dt, (e.knockVy || 0) * dt);
        e.knockVx *= Math.pow(0.05, dt);
        e.knockVy *= Math.pow(0.05, dt);
        if (Math.hypot(e.knockVx, e.knockVy) < 8) { e.knockVx = 0; e.knockVy = 0; }
      }

      // Staggered / stunned villains cannot act
      if (e.staggerTimer > 0) {
        e.staggerTimer -= dt;
        e.vx = 0; e.vy = 0;
        continue;
      }

      // Find nearest living player within aggro range
      const aggroRange = e.isBoss ? 760 : 540;
      let target = null;
      let bestDist = aggroRange;
      for (const p of livingPlayers) {
        const d = Math.hypot(p.x - e.x, p.y - e.y);
        if (d < bestDist) { bestDist = d; target = p; }
      }

      // Active Attack Telegraph Windup -> Execute Strike
      if (e.telegraph) {
        e.telegraphTimer -= dt;
        e.vx = 0; e.vy = 0;
        if (target) e.facingLeft = target.x < e.x;
        if (e.telegraphTimer <= 0) {
          const strikeType = e.telegraph;
          e.telegraph = null;
          e.attackAnim = 1.0;

          // Lunge forward on melee strike
          if (target) {
            const ang = Math.atan2(target.y - e.y, target.x - e.x);
            this.hooks.moveWithWallSlide(e, Math.cos(ang) * 34, Math.sin(ang) * 34);
            const hitReach = (e.radius || 24) + (target.radius || 18) + 64;
            if (Math.hypot(target.x - e.x, target.y - e.y) <= hitReach) {
              const dmg = strikeType === 'crimson_unparryable' ? Math.round((e.atk || 22) * 1.45) : (e.atk || 22);
              this.hooks.damagePlayer(target, dmg, { ...e, telegraph: strikeType });
            }
          }
        }
        continue;
      }

      // --- STATE A: CHASE & COMBAT ---
      if (target) {
        if (!e.wasAggro) {
          e.wasAggro = true;
          e.alertTimer = 1.1; // Shows crisp '!' alert above villain
        }
        const ang = Math.atan2(target.y - e.y, target.x - e.x);
        e.facingLeft = Math.cos(ang) < 0;

        const isRanged = e.behavior === 'arcane_caster' || e.behavior === 'kiting_ranged' || e.spriteId === 'mob_aether_cultist' || e.spriteId === 'mob_ash_born_slinger';
        const spd = e.speed || e.spd || 135;

        if (isRanged) {
          // Ranged villains kite: approach to 290px, back up if too close (<150px), and fire bolts
          if (bestDist > 290) {
            e.vx = Math.cos(ang) * spd;
            e.vy = Math.sin(ang) * spd;
          } else if (bestDist < 150) {
            e.vx = -Math.cos(ang) * spd * 0.75;
            e.vy = -Math.sin(ang) * spd * 0.75;
          } else {
            // Strafe smoothly so they never look frozen
            const strafeAng = ang + (Math.sin(time * 1.5 + e.homeX) > 0 ? Math.PI / 2 : -Math.PI / 2);
            e.vx = Math.cos(strafeAng) * spd * 0.45;
            e.vy = Math.sin(strafeAng) * spd * 0.45;
          }
          this.hooks.moveWithWallSlide(e, e.vx * dt, e.vy * dt);

          if (e.cdAtk <= 0 && bestDist < 460) {
            e.cdAtk = 2.1;
            e.attackAnim = 1.0;
            this.hooks.spawnProjectile({
              x: e.x, y: e.y - 16,
              vx: Math.cos(ang) * 300, vy: Math.sin(ang) * 300,
              r: 7, dmg: e.atk || 22,
              color: e.spriteId === 'mob_ash_born_slinger' ? '#f97316' : '#a855f7',
              life: 1.8, fromEnemy: true
            });
          }
        } else {
          // Melee / Flank / Lancer / Boss AI: Actively close distance and wind up parryable/crimson blows
          const desiredRange = (e.radius || 24) + (target.radius || 18) + 22;
          if (bestDist > desiredRange) {
            const dashBoost = (e.behavior === 'flank_dash' && bestDist < 240) ? 1.35 : 1.0;
            e.vx = Math.cos(ang) * spd * dashBoost;
            e.vy = Math.sin(ang) * spd * dashBoost;
            this.hooks.moveWithWallSlide(e, e.vx * dt, e.vy * dt);
          } else {
            e.vx = 0; e.vy = 0;
            if (e.cdAtk <= 0) {
              e.cdAtk = e.isBoss ? 1.45 : 1.65;
              e.telegraph = (e.isBoss && Math.random() < 0.35) || e.behavior === 'abyssal_pounce'
                ? 'crimson_unparryable'
                : 'amber_parryable';
              e.telegraphTimer = e.isBoss ? 0.56 : 0.48;
            }
          }

          // Boss Radial Burst
          if (e.isBoss && e.cdSpec <= 0) {
            e.cdSpec = 3.8;
            e.attackAnim = 1.0;
            for (let i = 0; i < 8; i++) {
              const ba = ang + (Math.PI * 2 / 8) * i;
              this.hooks.spawnProjectile({
                x: e.x, y: e.y - 18,
                vx: Math.cos(ba) * 260, vy: Math.sin(ba) * 260,
                r: 8, dmg: Math.round((e.atk || 30) * 0.8),
                color: '#dc2626', life: 1.9, fromEnemy: true
              });
            }
          }
        }
      } else {
        // --- STATE B: ACTIVE PATROL (Villains NEVER stand frozen like statues!) ---
        e.wasAggro = false;
        e.patrolTimer -= dt;
        if (e.patrolTimer <= 0) {
          // Alternate between walking to a nearby patrol point and brief watch pause
          e.patrolling = !e.patrolling;
          e.patrolTimer = e.patrolling ? (1.4 + Math.random() * 1.8) : (0.9 + Math.random() * 1.2);
          const distHome = Math.hypot(e.homeX - e.x, e.homeY - e.y);
          if (distHome > 180) {
            e.patrolAngle = Math.atan2(e.homeY - e.y, e.homeX - e.x);
          } else {
            e.patrolAngle = Math.random() * Math.PI * 2;
          }
        }

        if (e.patrolling) {
          const pSpd = (e.speed || e.spd || 120) * 0.48;
          e.vx = Math.cos(e.patrolAngle) * pSpd;
          e.vy = Math.sin(e.patrolAngle) * pSpd;
          e.facingLeft = e.vx < 0;
          this.hooks.moveWithWallSlide(e, e.vx * dt, e.vy * dt);
        } else {
          e.vx = 0; e.vy = 0;
        }
      }

      // Spawn subtle footstep dust puffs while moving
      const movingNow = Math.hypot(e.vx, e.vy) > 20;
      e.isMoving = movingNow;
      if (movingNow) {
        e.dustTimer -= dt;
        if (e.dustTimer <= 0) {
          e.dustTimer = 0.24;
          this.hooks.spawnDust(e.x, e.y + 6, 'rgba(180, 165, 140, 0.35)');
        }
      }
    }
  }

  /* ==========================================================================
     2. LIVING NPC UPDATE (Turn to Face Player + Subtle Idle Sway)
     ========================================================================== */
  updateNPCs(npcs, localPlayer) {
    if (!localPlayer) return null;
    let nearestNpc = null;
    let bestDist = 130;

    for (const npc of npcs) {
      const d = Math.hypot(npc.x - localPlayer.x, npc.y - localPlayer.y);
      // NPC turns naturally toward the player when they walk near
      if (d < 260) {
        npc.facingLeft = localPlayer.x < npc.x;
      }
      npc.isNearPlayer = d < 130;
      if (d < bestDist) {
        bestDist = d;
        nearestNpc = npc;
      }
    }
    return nearestNpc;
  }

  /* ==========================================================================
     3. FULL INTERACTIVE NPC HANDLER (Works for ALL 6 Town & Road NPCs!)
     ========================================================================== */
  interactWithNPC(npc, state, localPlayer) {
    if (!npc) return false;
    const id = npc.id || npc.spriteId;
    this.hooks.playSfx('shrine');

    // 1. Elder Veyra — Main Story & Raises Eastern Pilgrimage Gate
    if (id === 'npc_elder_veyra' || id === 'npc_veyra') {
      this.hooks.unlockGate('gate_east');
      this.hooks.unlockGate('gate_oakhaven_east');
      this.hooks.openDialogue([
        { speaker: 'Elder Veyra', role: 'Keeper of Oakhaven', text: 'The Seventh Bell sealed Aetheria behind iron and stone. I have raised the Eastern Pilgrimage Gate for Guild Starfall.' },
        { speaker: 'Elder Veyra', role: 'Keeper of Oakhaven', text: 'Speak with Master Kael to temper your steel, Barnaby for Hearth Ale, and Priestess Saria by the Shrine before marching east.' }
      ]);
      return true;
    }

    // 2. Master Kael — Runesmith Weapon Forging (+15% ATK per tier)
    if (id === 'npc_master_kael' || id === 'npc_kael') {
      if ((state.shards || 0) >= 3) {
        state.shards -= 3;
        state.forgeLevel = (state.forgeLevel || 0) + 1;
        this.hooks.playSfx('parry');
        this.hooks.openDialogue([
          { speaker: 'Master Kael', role: 'Runesmith', text: `Clang! Your weapon is now tempered to +${state.forgeLevel} (+15% ATK)! Return whenever you gather 3 more Aether Shards.` }
        ]);
      } else {
        this.hooks.openDialogue([
          { speaker: 'Master Kael', role: 'Runesmith', text: `Bring me 3 Aether Shards (you have ${state.shards || 0}) and I will temper your blade on my anvil. Check behind the cracked southern wall for a hidden Relic!` }
        ]);
      }
      return true;
    }

    // 3. Priestess Saria — Full Heal & Cleanse Soul Fracture
    if (id === 'npc_priestess_saria' || id === 'npc_saria') {
      localPlayer.hp = localPlayer.maxHp;
      localPlayer.mp = localPlayer.maxMp;
      if (localPlayer.soulIntegrity < 6 && (state.shards || 0) >= 2) {
        state.shards -= 2;
        localPlayer.soulIntegrity++;
        this.hooks.showToast('Priestess Saria mended 1 Soul Fracture bar and restored your vitality!');
      } else {
        this.hooks.showToast('Priestess Saria blessed you: HP & Aether fully restored!');
      }
      this.hooks.openDialogue([
        { speaker: 'Priestess Saria', role: 'Chapel Healer', text: 'May the warm lantern steady your soul, Pilgrim. Your wounds are mended—return whenever the darkness fractures your spirit.' }
      ]);
      return true;
    }

    // 4. Barnaby the Keep — Hearth Ale (Refills Flasks + Stamina Boost)
    if (id === 'npc_barnaby') {
      if ((state.shards || 0) >= 1) {
        state.shards -= 1;
        state.flasks = Math.max(state.flasks || 0, 4);
        localPlayer.stamina = localPlayer.maxStamina || 100;
        this.hooks.openDialogue([
          { speaker: 'Barnaby the Keep', role: 'Tavern Keeper', text: 'One mug of Hearth Ale! Your Aether Flasks are topped off to 4 and your stamina is full. Watch out for Crimson PK Vane on the eastern viaduct!' }
        ]);
      } else {
        this.hooks.openDialogue([
          { speaker: 'Barnaby the Keep', role: 'Tavern Keeper', text: 'Bring 1 Aether Shard and I will pour you my finest Hearth Ale to refill your Flasks!' }
        ]);
      }
      return true;
    }

    // 5. Hermit Eldred — Boss Weakness Tips & Catacomb Scroll
    if (id === 'npc_hermit_eldred') {
      this.hooks.openDialogue([
        { speaker: 'Hermit Eldred', role: 'Scroll-Keeper', text: 'Take my notes, Pilgrim: Sylvanus is weak to Pyre, and every golden Amber flash from the Lancers and Guards can be deflected with a Perfect Parry [RMB]!' },
        { speaker: 'Hermit Eldred', role: 'Scroll-Keeper', text: 'Pull the Portcullis Lever in the southern ruins to open the Coliseum of Roots.' }
      ]);
      return true;
    }

    // 6. The Blind Beggar — 3-Shard Secret Quest for Ring of Sightless Parry
    if (id === 'npc_blind_beggar') {
      npc.almsGiven = npc.almsGiven || 0;
      if (npc.almsGiven >= 3) {
        this.hooks.openDialogue([
          { speaker: 'The Blind Beggar', role: 'Alms Seeker', text: 'You already wear the Ring of Sightless Parry. Listen for the iron before it strikes...' }
        ]);
      } else if ((state.shards || 0) >= 1) {
        state.shards -= 1;
        npc.almsGiven++;
        if (npc.almsGiven >= 3) {
          state.relics = state.relics || [];
          state.relics.push({ id: 'rel_beggar_ring', name: 'Ring of Sightless Parry', desc: '+80ms Parry Window & +12% ATK' });
          this.hooks.showToast('SECRET RELIC UNLOCKED: Ring of Sightless Parry!');
          this.hooks.openDialogue([
            { speaker: 'The Blind Beggar', role: 'Alms Seeker', text: 'Thrice you showed mercy. Take this Ring of Sightless Parry—now you will hear the steel before it falls.' }
          ]);
        } else {
          this.hooks.openDialogue([
            { speaker: 'The Blind Beggar', role: 'Alms Seeker', text: `Bless you, Pilgrim... (${npc.almsGiven}/3 Aether Shards given).` }
          ]);
        }
      } else {
        this.hooks.openDialogue([
          { speaker: 'The Blind Beggar', role: 'Alms Seeker', text: 'Spare a single Aether Shard for one who listened too closely to the Seventh Bell?' }
        ]);
      }
      return true;
    }

    return false;
  }

  /* ==========================================================================
     4. COLLECTIBLE CHESTS, ITEMS & EASTER EGGS (Cleanly Burst & Disappear!)
     ========================================================================== */
  collectInteractable(it, state, localPlayer) {
    if (!it || it.collected || it.opened || it.used) return false;

    // Mark as collected immediately so [F] prompt never re-appears
    it.collected = true;
    it.opened = true;
    it.used = true;
    it.despawnTimer = 0.55; // Smooth 0.55s golden vanish animation before removal

    this.hooks.playSfx('shrine');
    if (this.hooks.spawnDust) {
      for (let i = 0; i < 14; i++) {
        this.hooks.spawnDust(it.x + (Math.random() - 0.5) * 24, it.y - 8, '#facc15');
      }
    }

    if (it.type === 'chest') {
      state.shards = (state.shards || 0) + (it.shards || 3);
      if (it.relic) {
        state.relics = state.relics || [];
        state.relics.push(it.relic);
        this.hooks.showToast(`Collected ${it.relic.name} (+${it.shards || 3} Shards)!`);
      } else {
        this.hooks.showToast(`Chest opened! +${it.shards || 3} Aether Shards.`);
      }
      return true;
    }

    if (it.type === 'easter_bonfire' || it.type === 'easter_statue' || it.type === 'easter_mimic') {
      state.shards = (state.shards || 0) + 4;
      localPlayer.hp = localPlayer.maxHp;
      this.hooks.showToast(`Secret Collected! +4 Aether Shards & Full Vitality.`);
      return true;
    }

    return true;
  }

  /**
   * Call every frame in your main update(dt) loop:
   *  - Smoothly fades out & removes collected chests/items from state.realm.interactables
   *  - Magnetically pulls dropped shards/orbs into the player and removes them on pickup
   */
  updateCollectibles(interactables, pickups, localPlayer, state, dt) {
    // 1. Fade out and permanently remove collected chests / secrets
    if (Array.isArray(interactables)) {
      for (let i = interactables.length - 1; i >= 0; i--) {
        const it = interactables[i];
        if (it.collected && it.despawnTimer !== undefined) {
          it.despawnTimer -= dt;
          if (it.despawnTimer <= 0) {
            interactables.splice(i, 1); // Completely disappears from map & minimap!
          }
        }
      }
    }

    // 2. Magnetic pickup & instant removal for dropped loot orbs/shards
    if (Array.isArray(pickups) && localPlayer && !localPlayer.dead) {
      for (let i = pickups.length - 1; i >= 0; i--) {
        const pk = pickups[i];
        const dx = localPlayer.x - pk.x;
        const dy = localPlayer.y - pk.y;
        const dist = Math.hypot(dx, dy);

        // Gently magnetize toward player when within 120px
        if (dist < 120 && dist > 1) {
          pk.x += (dx / dist) * 280 * dt;
          pk.y += (dy / dist) * 280 * dt;
        }
        // Collect & disappear on touch
        if (dist < 28) {
          if (pk.type === 'heal') {
            localPlayer.hp = Math.min(localPlayer.maxHp, localPlayer.hp + Math.round(localPlayer.maxHp * 0.3));
            this.hooks.showToast('+30% HP Restored');
          } else {
            state.shards = (state.shards || 0) + (pk.amount || 1);
            this.hooks.showToast(`+${pk.amount || 1} Aether Shard`);
          }
          this.hooks.playSfx('shrine');
          pickups.splice(i, 1); // Disappears immediately!
        }
      }
    }
  }
}

/* ============================================================================
   5. UNIQUE SWORD, WEAPON & ATTACK TRAIL RENDERER (For All 6 Heroes)
   ============================================================================
   Call drawUniqueHeroWeaponFX(ctx, player, time) right after drawing the hero
   sprite so every hero wields a distinct, handcrafted gothic-anime weapon with
   custom metallic hilts, elemental runes, and tapered glowing slash arcs.
   ============================================================================ */
export function drawUniqueHeroWeaponFX(ctx, p, time) {
  if (!p || p.dead) return;
  const heroId = (p.heroId || 'kaelen').toLowerCase();
  const ang = p.angle || 0;
  const swing = p.swingAnim || 0; // 0..0.22 during active strike
  const swingProg = swing > 0 ? (1 - swing / 0.22) : 0;

  ctx.save();
  ctx.translate(p.x, p.y - 22);

  // 1. TAPERED ELEMENTAL SLASH RIBBON (Unique per Hero!)
  if (swing > 0) {
    const alpha = Math.min(1, swing / 0.22);
    const sweepStart = ang - 1.15 + swingProg * 0.4;
    const sweepEnd = ang + 1.05;

    ctx.save();
    ctx.lineCap = 'round';
    if (heroId === 'kaelen') {
      // Twin-Layer Cyan & White Spatial Crescent Slash
      ctx.strokeStyle = `rgba(0, 240, 255, ${alpha * 0.85})`;
      ctx.lineWidth = 14 * alpha;
      ctx.beginPath(); ctx.arc(0, 0, 58, sweepStart, sweepEnd); ctx.stroke();
      ctx.strokeStyle = `rgba(224, 255, 255, ${alpha})`;
      ctx.lineWidth = 5 * alpha;
      ctx.beginPath(); ctx.arc(0, 0, 62, sweepStart + 0.15, sweepEnd); ctx.stroke();
    } else if (heroId === 'bram') {
      // Heavy Golden-Amber Runic Shockwave Cleave
      ctx.strokeStyle = `rgba(207, 169, 94, ${alpha * 0.9})`;
      ctx.lineWidth = 20 * alpha;
      ctx.beginPath(); ctx.arc(0, 0, 64, sweepStart, sweepEnd); ctx.stroke();
      ctx.strokeStyle = `rgba(255, 243, 207, ${alpha})`;
      ctx.lineWidth = 6 * alpha;
      ctx.beginPath(); ctx.arc(0, 0, 68, sweepStart + 0.2, sweepEnd); ctx.stroke();
    } else if (heroId === 'nyx') {
      // Double Crimson Cross-Slash Arcs
      ctx.strokeStyle = `rgba(220, 38, 38, ${alpha * 0.95})`;
      ctx.lineWidth = 10 * alpha;
      ctx.beginPath(); ctx.arc(0, 0, 52, sweepStart, sweepEnd); ctx.stroke();
      ctx.strokeStyle = `rgba(254, 202, 202, ${alpha})`;
      ctx.lineWidth = 4 * alpha;
      ctx.beginPath(); ctx.arc(0, 0, 44, sweepEnd, sweepStart, true); ctx.stroke();
    }
    ctx.restore();
  }

  // 2. HELD SIGNATURE WEAPON DESIGN (Rotates smoothly with aim & swings!)
  const weaponRot = ang + (swing > 0 ? (-1.1 + swingProg * 2.2) : 0);
  ctx.rotate(weaponRot);

  if (heroId === 'kaelen') {
    // SKY-IRON SABER: Ornate Crossguard + Fuller Groove + Glowing Cyan Edge
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(10, -2.5, 10, 5); // Grip
    ctx.fillStyle = '#cfa95e';
    ctx.fillRect(19, -8, 4, 16);   // Antique Gold Crossguard
    ctx.beginPath();
    ctx.moveTo(23, -4.5); ctx.lineTo(54, -2); ctx.lineTo(62, 0); ctx.lineTo(54, 3); ctx.lineTo(23, 4.5);
    ctx.closePath();
    ctx.fillStyle = '#e0f2fe'; ctx.fill();
    ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = 2; ctx.stroke();
    // Glowing Spatial Rune Line down blade center
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(52, 0); ctx.stroke();
  } else if (heroId === 'bram') {
    // RUNIC GREATSWORD: Broad Engraved Claymore with Golden Pommel
    ctx.fillStyle = '#451a03'; ctx.fillRect(8, -3, 12, 6);
    ctx.fillStyle = '#cfa95e'; ctx.fillRect(19, -11, 5, 22);
    ctx.beginPath();
    ctx.moveTo(24, -7); ctx.lineTo(58, -5); ctx.lineTo(68, 0); ctx.lineTo(58, 5); ctx.lineTo(24, 7);
    ctx.closePath();
    ctx.fillStyle = '#78716c'; ctx.fill();
    ctx.strokeStyle = '#f2d99d'; ctx.lineWidth = 2; ctx.stroke();
  } else if (heroId === 'nyx') {
    // WHISPER & FANG: Curved Crimson-Edged Shinobi Kunai with Ring Pommel
    ctx.strokeStyle = '#cfa95e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(10, 0, 4, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(16, -4); ctx.quadraticCurveTo(32, -8, 46, 0); ctx.quadraticCurveTo(32, 6, 16, 4);
    ctx.closePath();
    ctx.fillStyle = '#18181b'; ctx.fill();
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.stroke();
  } else if (heroId === 'sylphie') {
    // ZEPHYR RECURVE BOW: Carved Gold-Emerald Bow + Glowing Gale Arrow
    ctx.strokeStyle = '#cfa95e'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(14, 0, 18, -1.05, 1.05); ctx.stroke();
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(22, -16); ctx.lineTo(22, 16); ctx.stroke();
    ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(38, 0); ctx.stroke();
  } else if (heroId === 'vespera') {
    // FLOATING CODEX GRIMOIRE & SPINNING ASTRAL SIGIL
    const hover = Math.sin(time * 5) * 3;
    ctx.fillStyle = '#3b155e'; ctx.strokeStyle = '#f2d99d'; ctx.lineWidth = 2;
    ctx.fillRect(22, -9 + hover, 14, 18);
    ctx.strokeRect(22, -9 + hover, 14, 18);
    ctx.fillStyle = '#a855f7';
    ctx.beginPath(); ctx.arc(29, hover, 3.5, 0, Math.PI * 2); ctx.fill();
  } else if (heroId === 'tinker') {
    // OMNI-RIG BRASS CROSSBOW
    ctx.fillStyle = '#78350f'; ctx.fillRect(14, -3, 22, 6);
    ctx.strokeStyle = '#cfa95e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(30, -14); ctx.quadraticCurveTo(38, 0, 30, 14); ctx.stroke();
    ctx.fillStyle = '#84cc16'; ctx.fillRect(28, -2, 12, 4);
  }

  ctx.restore();
}