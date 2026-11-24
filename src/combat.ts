import { ELEMENTS, getActiveElement, LINK_ARTS } from './heroes';
import { ParrySystem } from './combat/ParrySystem';
import { InventoryManager } from './rpg/Inventory';
import { Sound } from './audio';
import { AoeZone, Enemy, FloatText, Particle, Pickup, Player, Projectile } from './types';

export interface CombatContext {
  players: Record<string, Player>;
  enemies: Enemy[];
  projectiles: Projectile[];
  aoeZones: AoeZone[];
  particles: Particle[];
  floatTexts: FloatText[];
  pickups: Pickup[];
  camera: { x: number; y: number; shake: number };
  hitstop: number;
  defeatedWardens: Record<string, boolean>;
  calamity: number;
  localId: string;
  onLinkArtTriggered?: (h1: string, el1: string, h2: string, el2: string, title: string, color: string) => void;
  onBossDefeated?: (boss: Enemy) => void;
  playSound?: (sfx: string) => void;
}

const particlePool: Particle[] = [];

export function spawnParticles(
  particles: Particle[],
  x: number,
  y: number,
  color: string,
  count = 8,
  speed = 130,
  life = 0.45
) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = (0.3 + Math.random() * 0.8) * speed;
    let p = particlePool.pop();
    if (p) {
      p.x = x;
      p.y = y;
      p.vx = Math.cos(a) * s;
      p.vy = Math.sin(a) * s;
      p.color = color;
      p.size = 2 + Math.random() * 3.5;
      p.life = life;
      p.maxLife = life;
    } else {
      p = {
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        color,
        size: 2 + Math.random() * 3.5,
        life,
        maxLife: life
      };
    }
    particles.push(p);
  }
}

export function recycleParticle(p: Particle): void {
  if (particlePool.length < 500) {
    particlePool.push(p);
  }
}

export function addFloatText(
  floatTexts: FloatText[],
  x: number,
  y: number,
  text: string,
  color = '#fff',
  size = 14
) {
  // Clustered jitter offset for consecutive hits
  const jx = x + (Math.random() - 0.5) * 16;
  const jy = y + (Math.random() - 0.5) * 12;
  floatTexts.push({ x: jx, y: jy, text, color, size, life: 0.95, vy: -44 });
}

export function triggerLinkArt(
  ctx: CombatContext,
  enemy: Enemy,
  el1: any,
  hero1Name: string,
  el2: any,
  hero2Name: string,
  attacker: Player | null
): boolean {
  const art = LINK_ARTS.find(
    l => (l.pair[0] === el1 && l.pair[1] === el2) || (l.pair[0] === el2 && l.pair[1] === el1)
  );
  if (!art) return false;

  enemy.primedEl = null;
  enemy.primedTimer = 0;
  ctx.hitstop = 0.15; // Anime Sakuga impact freeze!
  ctx.camera.shake = 16;
  ctx.playSound?.('linkArt');

  ctx.onLinkArtTriggered?.(hero1Name, el1, hero2Name, el2, art.name, art.color);
  spawnParticles(ctx.particles, enemy.x, enemy.y, art.color, 55, 290, 0.85);

  const baseDmg = (attacker ? attacker.atk : 30) * art.dmgMult;

  ctx.enemies.forEach(e => {
    if (!e.dead && Math.hypot(e.x - enemy.x, e.y - enemy.y) <= art.radius) {
      if (art.effect === 'stun') e.stunTimer = 2.8;
      if (art.effect === 'burn') e.burnTimer = 4.5;
      if (art.effect === 'pull') {
        e.x += (enemy.x - e.x) * 0.55;
        e.y += (enemy.y - e.y) * 0.55;
      }
      applyDamageToEnemy(ctx, e, baseDmg, attacker, null, true);
    }
  });

  return true;
}

export function applyDamageToEnemy(
  ctx: CombatContext,
  enemy: Enemy,
  rawDmg: number,
  attacker: Player | null,
  element: any = null,
  fromLinkArt: boolean = false
): void {
  if (enemy.dead) return;

  let dmg = rawDmg * (attacker && attacker.buffAtk > 0 ? 1.25 : 1);
  if (attacker && attacker.mechaTime > 0) dmg *= 1.45;

  let crit = false;
  if (attacker && attacker.shadowCrit) {
    dmg *= 2.0;
    crit = true;
    attacker.shadowCrit = false;
  } else if (Math.random() < 0.15) {
    dmg *= 1.5;
    crit = true;
  }

  // Vespera Root Access passive: +15% damage to boss barriers/shields
  if (attacker && attacker.heroId === 'vespera' && enemy.isBoss) {
    dmg *= 1.15;
  }

  // =========================================================================
  // BOSS UNIQUE MECHANIC 1: SYLVANUS VINE ARMOR
  // Ironwood Vines absorb 85% of incoming damage UNLESS burned off with PYRE!
  // =========================================================================
  if (enemy.sylvanusVineArmor && enemy.sylvanusVineArmor.active) {
    if (element === 'pyre') {
      const burnArmorDmg = Math.round(dmg * 2.2);
      enemy.sylvanusVineArmor.currentArmor -= burnArmorDmg;
      addFloatText(ctx.floatTexts, enemy.x, enemy.y - enemy.radius - 24, `🔥 VINES BURNED -${burnArmorDmg}!`, '#f97316', 15);
      spawnParticles(ctx.particles, enemy.x, enemy.y, '#f97316', 20, 160, 0.5);

      if (enemy.sylvanusVineArmor.currentArmor <= 0) {
        enemy.sylvanusVineArmor.active = false;
        enemy.sylvanusVineArmor.regenTimer = 14.0; // Vines stay broken for 14 seconds
        enemy.stunTimer = 3.0; // Stun on vine break!
        ctx.camera.shake = 14;
        addFloatText(ctx.floatTexts, enemy.x, enemy.y - enemy.radius - 36, `💥 VINE ARMOR SHATTERED! 2X DMG`, '#facc15', 18);
        spawnParticles(ctx.particles, enemy.x, enemy.y, '#4ade80', 40, 240, 0.8);
      }
      dmg = Math.round(dmg * 0.6); // Direct damage while burning
    } else {
      // Non-Pyre attack: 85% damage reduction!
      dmg = Math.max(1, Math.round(dmg * 0.15));
      addFloatText(ctx.floatTexts, enemy.x, enemy.y - enemy.radius - 12, `[ARMORED -85%]`, '#86efac', 11);
    }
  } else if (enemy.sylvanusVineArmor && !enemy.sylvanusVineArmor.active) {
    // Vines broken: Sylvanus takes double damage!
    dmg *= 2.0;
  }

  // =========================================================================
  // BOSS UNIQUE MECHANIC 2: IGNIS-VALKYRIE AERIAL DIVE-BOMB
  // While airborne or in dive preparation, boss is invulnerable
  // =========================================================================
  if (enemy.ignisAerial) {
    if (enemy.ignisAerial.state === 'airborne' || enemy.ignisAerial.state === 'takeoff') {
      addFloatText(ctx.floatTexts, enemy.x, enemy.y - enemy.radius, `[AIRBORNE: IMMUNE]`, '#fb7185', 11);
      return;
    }
    if (enemy.ignisAerial.state === 'countered_stagger') {
      // Countered state: critical vulnerable window!
      dmg *= 2.2;
    }
  }

  // =========================================================================
  // BOSS UNIQUE MECHANIC 3: CHRONOS-PRIME TEMPORAL ANCHORS
  // While any of the 4 anchors is active, Chronos takes 90% reduced damage!
  // =========================================================================
  if (enemy.chronosAnchors) {
    const activeAnchors = enemy.chronosAnchors.filter(a => a.active);
    if (activeAnchors.length > 0) {
      dmg = Math.max(1, Math.round(dmg * 0.1));
      addFloatText(
        ctx.floatTexts,
        enemy.x,
        enemy.y - enemy.radius - 14,
        `[TEMPORAL BARRIER: ${activeAnchors.length}/4 ANCHORS]`,
        '#fbbf24',
        11
      );
    }
  }

  dmg = Math.round(dmg);
  enemy.hp -= dmg;
  enemy.hitFlash = 0.14;

  // Shatter Enemy Poise (Blasphemous Combat)
  const poiseDmg = Math.round((attacker?.heroId === 'bram' ? 38 : 20) * (attacker?.weapon ? 1 + attacker.weapon.level * 0.1 : 1));
  enemy.poise = Math.max(0, (enemy.poise || 100) - poiseDmg);
  if (enemy.poise <= 0 && !enemy.isStaggered) {
    enemy.isStaggered = true;
    enemy.staggerTimer = 3.5;
    enemy.canBeExecuted = true;
    addFloatText(ctx.floatTexts, enemy.x, enemy.y - enemy.radius - 20, '⚡ POISE BROKEN! [F / EXECUTE]', '#eab308', 15);
  }
  if (enemy.hp / enemy.maxHp <= 0.15) {
    enemy.canBeExecuted = true;
  }

  addFloatText(
    ctx.floatTexts,
    enemy.x + (Math.random() - 0.5) * 20,
    enemy.y - enemy.radius,
    fromLinkArt ? `✦${dmg}!` : crit ? `${dmg}!` : `${dmg}`,
    fromLinkArt ? '#fde047' : crit ? '#38bdf8' : '#ffffff',
    fromLinkArt ? 20 : crit ? 16 : 13
  );

  const elColor = element && (ELEMENTS as Record<string, any>)[element]?.color ? (ELEMENTS as Record<string, any>)[element].color : enemy.color;
  spawnParticles(ctx.particles, enemy.x, enemy.y, elColor, 6, 110, 0.28);
  if (attacker && attacker.id === ctx.localId) {
    ctx.playSound?.('hit');
  }

  // Elemental Resonance Tagging -> Trigger Link Art!
  if (element && !fromLinkArt && enemy.hp > 0) {
    if (enemy.primedEl && enemy.primedEl !== element) {
      const fired = triggerLinkArt(
        ctx,
        enemy,
        enemy.primedEl,
        enemy.primedBy || 'Ally',
        element,
        attacker ? attacker.name : 'Hero',
        attacker
      );
      if (!fired) {
        enemy.primedEl = element;
        enemy.primedTimer = 4.5;
        enemy.primedBy = attacker ? attacker.name : 'Hero';
      }
    } else {
      enemy.primedEl = element;
      enemy.primedTimer = 4.5;
      enemy.primedBy = attacker ? attacker.name : 'Hero';
    }
  }

  // Boss Phase 2 Enrage Transition at 50% HP
  if (enemy.isBoss && enemy.phase === 1 && enemy.hp <= enemy.maxHp * 0.5 && enemy.hp > 0) {
    enemy.phase = 2;
    enemy.speed *= 1.25;
    enemy.atk = Math.round(enemy.atk * 1.25);
    ctx.camera.shake = 14;
    addFloatText(ctx.floatTexts, enemy.x, enemy.y - enemy.radius - 30, `✦ PHASE II: ENRAGED! ✦`, '#ef4444', 16);
    spawnParticles(ctx.particles, enemy.x, enemy.y, '#ef4444', 35, 200, 0.7);
  }

  // Boss / Mob Defeated
  if (enemy.hp <= 0) {
    enemy.dead = true;
    enemy.respawnTimer = enemy.isBoss || enemy.isCalamity ? 999999 : 20;
    spawnParticles(ctx.particles, enemy.x, enemy.y, enemy.color, enemy.isBoss ? 55 : 18, 230, 0.85);

    // Grant Party XP
    Object.values(ctx.players).forEach(p => {
      if (p.dead) return;
      p.xp += enemy.xp;
      while (p.xp >= p.xpNext) {
        p.xp -= p.xpNext;
        p.level++;
        p.xpNext = Math.round(p.xpNext * 1.35);
        p.baseMaxHp += 24;
        p.hp = p.maxHp;
        p.atk += 5;
        addFloatText(ctx.floatTexts, p.x, p.y - 28, `LEVEL UP! Lv.${p.level}`, '#fde047', 15);
        if (p.id === ctx.localId) ctx.playSound?.('shrine');
      }
    });

    // Drop Aether Tear or Heal Orb
    if (enemy.isBoss || enemy.isCalamity || Math.random() < 0.35) {
      ctx.pickups.push({
        id: 'pk_' + Math.random().toString(36).slice(2, 7),
        x: enemy.x,
        y: enemy.y,
        type: enemy.isBoss || enemy.isCalamity || Math.random() < 0.35 ? 'tear' : 'heal'
      });
    }

    // Drop Crafting Materials from Bestiary Dataset
    const mats = InventoryManager.rollEnemyDrops(enemy.name || enemy.id);
    mats.forEach((mId, idx) => {
      const a = ((Math.PI * 2) / mats.length) * idx;
      ctx.pickups.push({
        id: 'mat_' + Math.random().toString(36).slice(2, 7),
        x: enemy.x + Math.cos(a) * 22,
        y: enemy.y + Math.sin(a) * 22,
        type: 'material',
        materialName: mId
      });
    });

    if (enemy.isBoss) {
      ctx.onBossDefeated?.(enemy);
    }
  }
}

export function damagePlayer(ctx: CombatContext, player: Player, rawDmg: number, attacker?: Enemy): void {
  if (player.dead || player.invuln > 0 || player.isDowned) return;

  // Check Perfect Parry
  if (player.isParrying && player.parryWindowTimer > 0 && attacker) {
    const { parried, finalDmg, result } = ParrySystem.evaluateIncomingAttack(player, attacker, rawDmg);
    if (parried) {
      ctx.particles.push(...result.particles);
      ctx.floatTexts.push(...result.floatTexts);
      ctx.camera.shake = result.cameraShake;
      ctx.hitstop = result.hitstopDurationMs / 1000;
      ctx.playSound?.(result.soundTrigger || 'parry_deflect');
      const v = Sound.playHeroVoice(player.heroId, 'perfect_parry');
      if (v.scriptText) {
        addFloatText(ctx.floatTexts, player.x, player.y - 50, `"${v.scriptText}"`, '#fef08a', 13);
      }
      return;
    }
  }

  // Bram Runic Bastion passive: 22% built-in damage reduction
  let rem = Math.round(rawDmg * (player.heroId === 'bram' ? 0.78 : 1));

  if (player.shield > 0) {
    const abs = Math.min(player.shield, rem);
    player.shield -= abs;
    rem -= abs;
  }

  if (rem > 0) {
    player.hp -= rem;
    player.hitFlash = 0.14;
    addFloatText(ctx.floatTexts, player.x, player.y - 24, `-${rem}`, '#fb7185', 14);
    if (player.id === ctx.localId) {
      ctx.camera.shake = 7;
      ctx.playSound?.('hit');
    }
  }

  if (player.hp <= 0) {
    player.hp = 0;

    // Check Phoenix Ember relic (auto-revive once per rest with 50% HP)
    if (player.relicBonuses && player.relicBonuses['auto_revive_once']) {
      delete player.relicBonuses['auto_revive_once'];
      player.hp = Math.round(player.maxHp * 0.5);
      player.invuln = 1.6;
      spawnParticles(ctx.particles, player.x, player.y, '#f97316', 30, 200, 0.7);
      addFloatText(ctx.floatTexts, player.x, player.y - 40, '🔥 PHOENIX REBIRTH!', '#f97316', 18);
      ctx.playSound?.('ult');
      return;
    }

    // Co-op Downed State check (if other players or AI allies are active and alive)
    const activeAllies = Object.values(ctx.players).filter(p => p.id !== player.id && !p.dead && !p.isDowned);
    if (activeAllies.length > 0 && !player.isDowned) {
      player.isDowned = true;
      player.downedTimer = 15.0; // 15s bleedout timer
      player.invuln = 0.8;
      addFloatText(ctx.floatTexts, player.x, player.y - 36, '⚠️ DOWNED! HOLD [F] TO REVIVE', '#fbbf24', 16);
      const v = Sound.playHeroVoice(player.heroId, 'downed');
      if (v.scriptText) {
        addFloatText(ctx.floatTexts, player.x, player.y - 52, `"${v.scriptText}"`, '#f87171', 13);
      }
      return;
    }

    // Full Death / Soul Fracture
    player.isDowned = false;
    player.dead = true;
    player.respawnTimer = 4.0;
    if (player.soulIntegrity > 1) {
      player.soulIntegrity--;
    }
    const penaltyReduction = player.relicBonuses?.['soul_fracture_penalty_reduction'] ? 0.5 : 1.0;
    const penalty = (6 - player.soulIntegrity) * 0.15 * penaltyReduction;
    player.maxHp = Math.max(45, Math.round(player.baseMaxHp * (1 - penalty)));
    addFloatText(ctx.floatTexts, player.x, player.y - 36, `SOUL FRACTURE (${player.soulIntegrity}/6)`, '#ef4444', 16);
  }
}

/**
 * Updates boss specific mechanics:
 * 1. Sylvanus Vine Armor regeneration if not burned
 * 2. Ignis Aerial Dive-Bomb sequence and Counter interception
 * 3. Chronos-Prime Temporal Anchors & Time Rewind Loop
 */
export function updateBossMechanics(ctx: CombatContext, dt: number): void {
  for (const e of ctx.enemies) {
    if (e.dead || !e.isBoss) continue;

    // 1. Sylvanus
    if (e.sylvanusVineArmor) {
      if (!e.sylvanusVineArmor.active) {
        e.sylvanusVineArmor.regenTimer -= dt;
        if (e.sylvanusVineArmor.regenTimer <= 0) {
          e.sylvanusVineArmor.active = true;
          e.sylvanusVineArmor.currentArmor = e.sylvanusVineArmor.maxArmor;
          addFloatText(ctx.floatTexts, e.x, e.y - e.radius - 20, `🌿 VINE ARMOR RECONSTRUCTED!`, '#4ade80', 14);
          spawnParticles(ctx.particles, e.x, e.y, '#4ade80', 25, 140, 0.5);
        }
      }
    }

    // 2. Ignis Aerial Dive-Bomb
    if (e.ignisAerial) {
      const ia = e.ignisAerial;
      ia.timer -= dt;

      if (ia.state === 'ground' && ia.timer <= 0) {
        // Take off into clouds
        ia.state = 'takeoff';
        ia.timer = 1.4;
        addFloatText(ctx.floatTexts, e.x, e.y - e.radius - 20, `🦅 IGNIS ASCENDS INTO THE SKY!`, '#f97316', 15);
        spawnParticles(ctx.particles, e.x, e.y, '#f97316', 30, 220, 0.6);
      } else if (ia.state === 'takeoff' && ia.timer <= 0) {
        // Airborne & picking dive target
        ia.state = 'airborne';
        ia.timer = 2.2;
        // Target nearest living player
        const allP = Object.values(ctx.players).filter(p => !p.dead);
        if (allP.length > 0) {
          const target = allP[Math.floor(Math.random() * allP.length)];
          ia.targetX = target.x;
          ia.targetY = target.y;
          // Spawn telegraphed AoE dive ring
          ctx.aoeZones.push({
            x: ia.targetX,
            y: ia.targetY,
            radius: 140,
            timer: 0,
            duration: 2.2,
            dmg: e.atk * 2.5,
            color: '#f97316',
            isCounterable: true
          });
        }
      } else if (ia.state === 'airborne' && ia.timer <= 0) {
        // Dive-bomb impact!
        ia.state = 'ground';
        ia.timer = e.phase === 2 ? 8.0 : 12.0;
        e.x = ia.targetX;
        e.y = ia.targetY;
        ctx.camera.shake = 16;
        ctx.playSound?.('ult');
        spawnParticles(ctx.particles, e.x, e.y, '#ea580c', 45, 280, 0.8);
      } else if (ia.state === 'countered_stagger') {
        if (ia.timer <= 0) {
          ia.state = 'ground';
          ia.timer = 10.0;
          addFloatText(ctx.floatTexts, e.x, e.y - e.radius, `Ignis Recovers`, '#f97316', 12);
        }
      }
    }

    // 3. Chronos-Prime Temporal Anchors
    if (e.chronosAnchors) {
      const activeAnchors = e.chronosAnchors.filter(a => a.active);
      if (activeAnchors.length > 0) {
        e.chronosRewindTimer = (e.chronosRewindTimer || 8.0) - dt;
        if (e.chronosRewindTimer <= 0) {
          e.chronosRewindTimer = 8.0;
          // Temporal rewind: heal 12% of Max HP if anchors are still fueling Chronos!
          const heal = Math.round(e.maxHp * 0.12);
          e.hp = Math.min(e.maxHp, e.hp + heal);
          addFloatText(ctx.floatTexts, e.x, e.y - e.radius - 24, `⏳ TEMPORAL REWIND +${heal} HP!`, '#fbbf24', 15);
          spawnParticles(ctx.particles, e.x, e.y, '#fbbf24', 28, 160, 0.6);
        }
      }
    }
  }
}

/**
 * Checks if a player's skill can counter Ignis-Valkyrie's dive-bomb!
 * (Bram's Aegis Bastion or Sylphie's Gale Snare used within the dive target area)
 */
export function checkDiveCounter(ctx: CombatContext, player: Player): boolean {
  for (const e of ctx.enemies) {
    if (!e.dead && e.ignisAerial && e.ignisAerial.state === 'airborne') {
      const d = Math.hypot(player.x - e.ignisAerial.targetX, player.y - e.ignisAerial.targetY);
      if (d <= 160) {
        // Counter Successful!
        e.ignisAerial.state = 'countered_stagger';
        e.ignisAerial.timer = 4.5; // 4.5s critical stagger window
        e.stunTimer = 4.5;
        e.x = e.ignisAerial.targetX;
        e.y = e.ignisAerial.targetY;
        ctx.camera.shake = 18;
        ctx.hitstop = 0.2;
        ctx.playSound?.('linkArt');

        addFloatText(
          ctx.floatTexts,
          e.x,
          e.y - e.radius - 36,
          `✦ DIVE INTERCEPTED! BOSS STAGGERED (2.2X DMG) ✦`,
          '#fde047',
          18
        );
        spawnParticles(ctx.particles, e.x, e.y, '#fde047', 60, 300, 0.9);
        return true;
      }
    }
  }
  return false;
}

/**
 * Attacks against Chronos's Temporal Anchors.
 */
export function attackTemporalAnchors(ctx: CombatContext, x: number, y: number, radius: number, dmg: number): boolean {
  let hit = false;
  for (const e of ctx.enemies) {
    if (!e.dead && e.chronosAnchors) {
      for (const a of e.chronosAnchors) {
        if (a.active && Math.hypot(a.x - x, a.y - y) <= radius + a.radius) {
          a.hp -= dmg;
          addFloatText(ctx.floatTexts, a.x, a.y - a.radius, `-${dmg}`, '#fbbf24', 13);
          spawnParticles(ctx.particles, a.x, a.y, '#fbbf24', 8, 120, 0.35);
          hit = true;
          if (a.hp <= 0) {
            a.active = false;
            addFloatText(ctx.floatTexts, a.x, a.y - a.radius - 16, `ANCHOR SHATTERED!`, '#ef4444', 15);
            spawnParticles(ctx.particles, a.x, a.y, '#ef4444', 30, 200, 0.7);
            ctx.camera.shake = 10;
            const remaining = e.chronosAnchors.filter(anc => anc.active).length;
            if (remaining === 0) {
              addFloatText(ctx.floatTexts, e.x, e.y - e.radius - 30, `✦ ALL 4 ANCHORS DESTROYED! TEMPORAL BARRIER COLLAPSED! ✦`, '#38bdf8', 18);
              e.stunTimer = 4.0;
            }
          }
        }
      }
    }
  }
  return hit;
}
