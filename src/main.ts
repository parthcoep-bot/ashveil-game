import { Sound, AudioManager } from './audio';
import {
  addFloatText,
  applyDamageToEnemy,
  attackTemporalAnchors,
  checkDiveCounter,
  CombatContext,
  damagePlayer,
  spawnParticles,
  recycleParticle,
  updateBossMechanics
} from './combat';
import {
  BASE_SOUL_CORES,
  createPlayerInstance,
  ELEMENTS,
  getActiveElement,
  HEROES,
  recalculatePlayerStats,
  swapActiveCore
} from './heroes';
import { LanInfo, NetworkManager } from './network';
import { ReconnectionManager } from './net/NetSync';
import { initGlitchFreeSafetyGuards, UnstuckSafetyGuard } from './guards/UnstuckAndSafetyGuards';
import {
  buildAetheriaWorld,
  CAMPFIRE_SKITS,
  getRealmAt,
  isPointOnWalkable,
  LORE_LOGS,
  REALMS
} from './realms';
import { drawMinimap, renderGame } from './renderer';
import { ChunkManager } from './world/ChunkManager';
import { QuestEngine } from './story/QuestEngine';
import { StoryDirector } from './story/StoryDirector';
import { ParrySystem } from './combat/ParrySystem';
import { BossAIManager } from './combat/bosses/BossAI';
import { InventoryManager, ALL_RELICS, DATASET_WEAPONS, DATASET_RECIPES, UPGRADE_CURVE } from './rpg/Inventory';
import { InputManager, ActionName } from './input/InputManager';
import {
  loadGameSave,
  recordDefeatedWarden,
  saveEquippedCores,
  saveGameProgress,
  saveHeroProgress,
  unlockLoreLog,
  resetGameSave,
  exportSaveAsJson,
  importSaveFromJson
} from './save';
import { Enemy, GuiltRemnant, HeroId, Player, RallyBeacon, RoleObstacle, SoulCore, TacticalPing } from './types';
import { RoleTaskSystem } from './coop/RoleTaskSystem';
import { MEGA_REALMS } from './world/WorldGenerator';

// =========================================================================
// STATE & NETWORKING INITIALIZATION
// =========================================================================
const save = loadGameSave();
const net = new NetworkManager();

const state = {
  started: false,
  selectedHero: 'kaelen' as HeroId,
  players: {} as Record<string, Player>,
  enemies: [] as Enemy[],
  projectiles: [] as any[],
  aoeZones: [] as any[],
  particles: [] as any[],
  floatTexts: [] as any[],
  pickups: [] as any[],
  shrines: [] as any[],
  props: [] as any[],
  defeatedWardens: { ...save.defeatedWardens },
  calamity: 0,
  skitIndex: 0,
  activeSkit: null as any,
  visitedRealms: new Set<string>(['realm_01_verdant_reach']),
  currentRealmId: 'realm_01_verdant_reach',
  camera: { x: 32000, y: 32000, shake: 0 },
  time: 0,
  hitstop: 0,
  aiGuildActive: false,
  lanInfo: null as LanInfo | null,
  chunkManager: new ChunkManager(),
  questEngine: new QuestEngine(),
  storyDirector: StoryDirector.get(),
  guiltRemnants: [] as GuiltRemnant[],
  hazardTimer: 0,
  tacticalPings: [] as TacticalPing[],
  rallyBeacons: [] as RallyBeacon[],
  roleSystem: new RoleTaskSystem(),
  starfallOverdriveCharge: 0,
  mouseWorldX: 32000,
  mouseWorldY: 32000
};

function defeatedCount(): number {
  return Object.keys(state.defeatedWardens).filter(k => k !== 'spire' && state.defeatedWardens[k]).length;
}

// =========================================================================
// COMBAT CONTEXT BINDINGS
// =========================================================================
function getCombatContext(): CombatContext {
  return {
    players: state.players,
    enemies: state.enemies,
    projectiles: state.projectiles,
    aoeZones: state.aoeZones,
    particles: state.particles,
    floatTexts: state.floatTexts,
    pickups: state.pickups,
    camera: state.camera,
    hitstop: state.hitstop,
    defeatedWardens: state.defeatedWardens,
    calamity: state.calamity,
    localId: net.localId,
    onLinkArtTriggered: (h1, e1, h2, e2, title, color) => {
      showSakugaCutIn(h1, e1, h2, e2, title, color);
      net.broadcastCutIn({ h1, e1, h2, e2, title, color });
      const v = Sound.playHeroVoice(h1 as HeroId, 'link_art_callout');
      if (v.scriptText) {
        const p = state.players[net.localId];
        if (p) addFloatText(state.floatTexts, p.x, p.y - 60, `"${v.scriptText}"`, color, 14);
      }
    },
    onBossDefeated: (boss) => {
      state.defeatedWardens[boss.realmId] = true;
      recordDefeatedWarden(boss.realmId);

      // Unlock relevant lore log on defeat
      if (boss.realmId === 'verdant') unlockLoreLog('log_001_sylvanus');
      if (boss.realmId === 'cinderfall') unlockLoreLog('log_003_ignis');
      if (boss.realmId === 'gearhart') unlockLoreLog('log_006_gearhart');

      const cnt = defeatedCount();
      const sub =
        boss.isFinal
          ? 'THE SHATTERED SPIRE IS LIBERATED! AETHERIA IS UNBOUND!'
          : cnt >= 3
            ? '✦ ALL 3 SPIRE SEALS BROKEN! THE AETHER SPIRE IS UNLOCKED! ✦'
            : `Spire Seals Broken: ${cnt}/3`;

      showEpisodeBanner(boss.isFinal ? 'FINALE VICTORY' : 'WARDEN FELLED', `${boss.name} VANQUISHED`, sub);
      Sound.play('linkArt');
      updateHUD();
    },
    playSound: (sfx) => Sound.play(sfx)
  };
}

// =========================================================================
// HERO ACTION EXECUTION (Attack, Dash, Skill, Ult, Soul Core Swap)
// =========================================================================
function performAction(player: Player, act: string, angle: number, extra?: any): void {
  const h = HEROES[player.heroId];
  player.angle = angle;
  const ctx = getCombatContext();
  const activeEl = getActiveElement(player);

  // Dismount on action
  if (player.isMounted) {
    player.isMounted = false;
    player.speed = h.speed;
  }

  // Check Role-Specific World Obstacles
  const obstacles = state.roleSystem.getObstaclesForRealm(state.chunkManager.currentRealmId);
  for (const obs of obstacles) {
    if (!obs.solved && Math.hypot(player.x - obs.x, player.y - obs.y) < obs.radius + 50) {
      const res = state.roleSystem.tryInteractObstacle(player, obs, act);
      showToast(res.message, res.success ? 'success' : 'info');
      if (res.success) {
        state.starfallOverdriveCharge = Math.min(100, state.starfallOverdriveCharge + 35);
        Sound.play('shrine');
      }
    }
  }

  if (act === 'parry') {
    const started = ParrySystem.startParry(player);
    if (started) {
      if (player.id === net.localId) Sound.play('parry_deflect');
      spawnParticles(state.particles, player.x, player.y, '#fef08a', 8, 80, 0.25);
    }
    return;
  }

  if (act === 'interact') {
    // Check for brutal execution target within 95px
    const execTarget = state.enemies.find(
      e => !e.dead && Math.hypot(e.x - player.x, e.y - player.y) < 95 && (e.canBeExecuted || e.hp / e.maxHp <= 0.15)
    );
    if (execTarget) {
      const res = ParrySystem.triggerExecution(player, execTarget);
      if (res.executed) {
        if (player.id === net.localId) Sound.play('execute_slash');
        const v = Sound.playHeroVoice(player.heroId, 'execute');
        if (v.scriptText) {
          addFloatText(state.floatTexts, player.x, player.y - 48, `"${v.scriptText}"`, '#ef4444', 13);
        }
        state.particles.push(...res.result.particles);
        state.floatTexts.push(...res.result.floatTexts);
        state.camera.shake = res.result.cameraShake;
        state.hitstop = res.result.hitstopDurationMs / 1000;
        return;
      }
    }
  }

  if ((act === 'atk' || act === 'combo_atk') && player.cdAtk <= 0) {
    const combo = ParrySystem.executeComboAttack(player, angle);
    player.swingAnim = 0.22;

    if (player.heroId === 'kaelen' || player.heroId === 'bram' || player.heroId === 'nyx') {
      if (player.id === net.localId) Sound.play('slash');
      // Check temporal anchors around melee swing
      attackTemporalAnchors(ctx, player.x + Math.cos(angle) * (h.range * 0.7), player.y + Math.sin(angle) * (h.range * 0.7), 40, player.atk * combo.dmgMult);

      // Check breakable walls
      state.chunkManager.damageBreakableWall(
        player.x + Math.cos(angle) * 50,
        player.y + Math.sin(angle) * 50,
        player.atk * combo.dmgMult,
        activeEl
      );

      if (state.storyDirector) {
        const hitX = player.x + Math.cos(angle) * 55;
        const hitY = player.y + Math.sin(angle) * 55;
        const broke = state.storyDirector.hitWall(hitX, hitY, player.atk * combo.dmgMult);
        if (broke) {
          Sound.play('execute_slash');
          state.camera.shake = 12;
          spawnParticles(state.particles, hitX, hitY, '#d97706', 22, 180, 0.6);
          addFloatText(state.floatTexts, hitX, hitY - 20, 'SECRET WALL SHATTERED!', '#fbbf24', 16);
          net.broadcastWorldInteract({ type: 'break_wall', x: hitX, y: hitY });
        }
      }

      state.enemies.forEach(e => {
        if (e.dead) return;
        const d = Math.hypot(e.x - player.x, e.y - player.y);
        if (d <= h.range + e.radius) {
          const diff = Math.abs(
            Math.atan2(Math.sin(Math.atan2(e.y - player.y, e.x - player.x) - angle), Math.cos(Math.atan2(e.y - player.y, e.x - player.x) - angle))
          );
          if (diff < 1.18) {
            applyDamageToEnemy(ctx, e, player.atk * combo.dmgMult, player, activeEl);
          }
        }
      });
    } else {
      if (player.id === net.localId) Sound.play('magic');
      const sp = player.heroId === 'sylphie' ? 580 : 440;
      state.projectiles.push({
        x: player.x + Math.cos(angle) * 20,
        y: player.y + Math.sin(angle) * 20,
        vx: Math.cos(angle) * sp,
        vy: Math.sin(angle) * sp,
        radius: player.heroId === 'vespera' ? 8 : 6,
        dmg: player.atk * combo.dmgMult,
        color: ELEMENTS[activeEl]?.color || h.accent,
        life: h.range / sp,
        ownerId: player.id,
        fromEnemy: false,
        element: activeEl,
        homing: player.heroId === 'vespera'
      });
    }
  } else if (act === 'dash' && player.cdDash <= 0) {
    player.cdDash = 1.5;
    player.dashTime = 0.18;
    player.invuln = 0.32;
    player.vx = Math.cos(angle) * 700;
    player.vy = Math.sin(angle) * 700;
    if (player.heroId === 'nyx') player.shadowCrit = true;
    spawnParticles(state.particles, player.x, player.y, h.accent, 12, 100, 0.32);
    if (player.id === net.localId) Sound.play('dash');
  } else if (act === 'skill' && player.cdSkill <= 0 && player.mp >= 22) {
    player.cdSkill = h.skillCd;
    player.mp -= 22;
    if (player.id === net.localId) Sound.play('magic');
    const v = Sound.playHeroVoice(player.heroId, 'skill_cast');
    if (v.scriptText) {
      addFloatText(state.floatTexts, player.x, player.y - 48, `"${v.scriptText}"`, '#fde047', 12);
    } else {
      addFloatText(state.floatTexts, player.x, player.y - 30, h.skillName, h.accent, 13);
    }

    if (player.heroId === 'sylphie') {
      player.skyFlareTimer = 12.0;
      showToast('🏹 Sky-Scout Flare fired! Render distance doubled to 1,800px!', 'success');
      spawnParticles(state.particles, player.x, player.y, '#38bdf8', 25, 200, 0.8);
    }

    // UNIQUE MECHANIC COUNTER CHECK:
    // Bram's Aegis Bastion or Sylphie's Gale Step intercepts Ignis-Valkyrie dive-bombs!
    if (player.heroId === 'bram' || player.heroId === 'sylphie') {
      checkDiveCounter(ctx, player);
    }

    if (player.heroId === 'kaelen') {
      const tx = player.x + Math.cos(angle) * 165;
      const ty = player.y + Math.sin(angle) * 165;
      if (isPointOnWalkable(tx, ty, defeatedCount())) {
        player.x = tx;
        player.y = ty;
      }
      spawnParticles(state.particles, player.x, player.y, '#00f0ff', 24, 190, 0.45);
      state.enemies.forEach(e => {
        if (!e.dead && Math.hypot(e.x - player.x, e.y - player.y) < 145) {
          applyDamageToEnemy(ctx, e, player.atk * 2.1, player, 'gale');
        }
      });
    } else if (player.heroId === 'sylphie') {
      player.buffSpd = 6;
      [-0.22, 0, 0.22].forEach(off => {
        const a = angle + off;
        state.projectiles.push({
          x: player.x,
          y: player.y,
          vx: Math.cos(a) * 600,
          vy: Math.sin(a) * 600,
          radius: 7,
          dmg: player.atk * 1.25,
          color: '#10b981',
          life: 0.78,
          ownerId: player.id,
          fromEnemy: false,
          element: 'gale'
        });
      });
    } else if (player.heroId === 'bram') {
      Object.values(state.players).forEach(al => {
        if (!al.dead && Math.hypot(al.x - player.x, al.y - player.y) < 240) al.shield += 85;
      });
      state.enemies.forEach(e => {
        if (!e.dead && Math.hypot(e.x - player.x, e.y - player.y) < 165) {
          e.stunTimer = 1.6;
          applyDamageToEnemy(ctx, e, player.atk * 1.7, player, 'terra');
        }
      });
      spawnParticles(state.particles, player.x, player.y, '#fbbf24', 28, 190, 0.5);
    } else if (player.heroId === 'vespera') {
      const tx = player.x + Math.cos(angle) * 180;
      const ty = player.y + Math.sin(angle) * 180;
      spawnParticles(state.particles, tx, ty, '#a855f7', 30, 180, 0.55);
      state.enemies.forEach(e => {
        if (!e.dead && Math.hypot(e.x - tx, e.y - ty) < 210) {
          e.x += (tx - e.x) * 0.55;
          e.y += (ty - e.y) * 0.55;
          applyDamageToEnemy(ctx, e, player.atk * 1.8, player, 'tide');
        }
      });
    } else if (player.heroId === 'tinker') {
      Object.values(state.players).forEach(al => {
        if (!al.dead && Math.hypot(al.x - player.x, al.y - player.y) < 260) {
          const heal = Math.round(al.maxHp * 0.35);
          al.hp = Math.min(al.maxHp, al.hp + heal);
          addFloatText(state.floatTexts, al.x, al.y - 24, `+${heal} HP`, '#4ade80', 14);
        }
      });
      state.projectiles.push({
        x: player.x,
        y: player.y,
        vx: Math.cos(angle) * 420,
        vy: Math.sin(angle) * 420,
        radius: 11,
        dmg: player.atk * 1.9,
        color: '#f97316',
        life: 0.7,
        ownerId: player.id,
        fromEnemy: false,
        element: 'pyre',
        explosive: true
      });
    } else if (player.heroId === 'nyx') {
      const tx = player.x + Math.cos(angle) * 175;
      const ty = player.y + Math.sin(angle) * 175;
      if (isPointOnWalkable(tx, ty, defeatedCount())) {
        player.x = tx;
        player.y = ty;
      }
      player.shadowCrit = true;
      player.invuln = 0.5;
      spawnParticles(state.particles, player.x, player.y, '#dc2626', 22, 160, 0.4);
      state.enemies.forEach(e => {
        if (!e.dead && Math.hypot(e.x - player.x, e.y - player.y) < 120) {
          applyDamageToEnemy(ctx, e, player.atk * 2.0, player, 'pyre');
        }
      });
    }
  } else if (act === 'ult' && player.cdUlt <= 0 && player.mp >= 45) {
    player.cdUlt = h.ultCd;
    player.mp -= 45;
    state.camera.shake = 14;
    if (player.id === net.localId) Sound.play('ult');
    const v = Sound.playHeroVoice(player.heroId, 'ultimate');
    if (v.scriptText) {
      addFloatText(state.floatTexts, player.x, player.y - 54, `"${v.scriptText}"`, '#fde047', 14);
    } else {
      addFloatText(state.floatTexts, player.x, player.y - 36, `✦ ${h.ultName.toUpperCase()} ✦`, '#fde047', 15);
    }

    if (player.heroId === 'tinker') {
      player.mechaTime = 14;
      player.shield += 120;
      spawnParticles(state.particles, player.x, player.y, '#84cc16', 40, 220, 0.7);
    } else {
      const tx = player.heroId === 'vespera' || player.heroId === 'sylphie' ? player.x + Math.cos(angle) * 200 : player.x;
      const ty = player.heroId === 'vespera' || player.heroId === 'sylphie' ? player.y + Math.sin(angle) * 200 : player.y;
      spawnParticles(state.particles, tx, ty, h.accent, 48, 260, 0.8);

      // Hit anchors
      attackTemporalAnchors(ctx, tx, ty, 200, player.atk * 3.5);

      state.enemies.forEach(e => {
        if (!e.dead && Math.hypot(e.x - tx, e.y - ty) < 250) {
          if (player.heroId === 'bram') e.stunTimer = 4.0;
          applyDamageToEnemy(ctx, e, player.atk * 4.4, player, activeEl);
        }
      });
    }
  } else if (act === 'swap_core') {
    const slotIndex = typeof extra?.slot === 'number' ? extra.slot : 0;
    if (swapActiveCore(player, slotIndex)) {
      if (player.id === net.localId) {
        Sound.play('coreSwap');
        const c = player.equippedCores[slotIndex];
        showToast(`Equipped: ${c.icon} ${c.name} (${c.element.toUpperCase()})`, 'info');
      }
      updateCoreSlotUI(player);
    }
  } else if (act === 'interact') {
    // 1. Advance active story dialogue
    if (state.storyDirector?.isDialogueActive()) {
      state.storyDirector.advanceDialogue();
      return;
    }

    // 2. StoryDirector interactables (Chests, Levers, NPCs, Lore Tablets)
    if (state.storyDirector) {
      const item = state.storyDirector.getNearbyInteractable(player.x, player.y, 90);
      if (item) {
        if (item.type === 'npc' || item.type === 'lore_tablet') {
          if (item.storyEvent) state.storyDirector.triggerStoryEvent(item.storyEvent, player.heroId);
        } else if (item.type === 'lever') {
          const opened = state.storyDirector.pullLever(item.id);
          if (opened) {
            Sound.play('shrine');
            showToast('⚙️ Heavy Iron Portcullis raised!', 'success');
            addFloatText(state.floatTexts, item.x, item.y - 20, 'GATE OPENED', '#c8a45d', 15);
            net.broadcastWorldInteract({ type: 'lever', id: item.id });
          }
        } else if (item.type === 'chest') {
          const opened = state.storyDirector.openChest(item.id);
          if (opened) {
            Sound.play('shrine');
            showToast(`🎁 Relic Chest Opened: ${item.reward || 'Ancient Spoils'}!`, 'success');
            addFloatText(state.floatTexts, item.x, item.y - 20, `+${item.reward}`, '#fde047', 16);
            net.broadcastWorldInteract({ type: 'chest', id: item.id, reward: item.reward });
          }
        }
        return;
      }
    }

    // 3. Shrines
    for (const sh of state.shrines) {
      if (Math.hypot(sh.x - player.x, sh.y - player.y) < 88) {
        player.hp = player.maxHp;
        player.mp = player.maxMp;
        player.lastShrine = { x: sh.x, y: sh.y + 30 };
        spawnParticles(state.particles, player.x, player.y, '#38bdf8', 26, 150, 0.65);
        if (player.id === net.localId) {
          Sound.play('shrine');
          openCampfireSkit();
        }
        break;
      }
    }
  }
}

// Wire world interaction network sync
net.onWorldInteractSync = (data) => {
  if (!state.storyDirector || !data) return;
  if (data.type === 'lever') {
    state.storyDirector.pullLever(data.id);
  } else if (data.type === 'chest') {
    state.storyDirector.openChest(data.id);
  } else if (data.type === 'break_wall') {
    state.storyDirector.hitWall(data.x, data.y, 999);
  }
};

// =========================================================================
// NETWORK EVENT HANDLERS
// =========================================================================
net.onPlayerJoined = (data) => {
  if (!state.players[data.id]) {
    state.players[data.id] = createPlayerInstance(data.id, data.name, data.heroId, 420 + (Math.random() - 0.5) * 80, 900);
    showToast(`${data.name} joined Guild Starfall!`, 'success');
    updatePartyUI();
  }
};

net.onPlayerLeft = (data) => {
  if (state.players[data.id]) {
    showToast(`${state.players[data.id].name} left the realm.`, 'info');
    delete state.players[data.id];
    updatePartyUI();
  }
};

net.onRemoteClientSync = (data) => {
  const p = state.players[data.id];
  if (p && !p.dead) {
    net.netSync.pushEntitySnapshot(data.id, data.x, data.y, data.angle, undefined, undefined, data.anim);
    p.anim = data.anim;
  }
};

net.onRemoteAction = (data) => {
  const p = state.players[data.id];
  if (p && !p.dead) {
    performAction(p, data.act, data.angle, data.extra);
  }
};

net.onRemoteCartographyReveal = (data) => {
  state.chunkManager.fogOfWar.revealCells(data.cells);
};

net.onRemoteTacticalPing = (ping) => {
  state.tacticalPings.push(ping);
  Sound.play('magic');
  showToast(`📍 Party Ping: "${ping.label}"`, 'info');
};

net.onRemoteRallyBeacon = (beacon) => {
  state.rallyBeacons.push(beacon);
  Sound.play('shrine');
  showToast(`📡 ${beacon.ownerName} dropped a Rally Beacon!`, 'success');
};

net.onRemoteStarfallOverdrive = (data) => {
  state.starfallOverdriveCharge = data.charge;
  if (data.triggered) {
    triggerOverdriveClash();
  }
};

net.onRemoteCoopVaultSync = (vault) => {
  state.chunkManager.coopVault = vault;
};

net.onWorldState = (payload) => {
  const seen = new Set();
  payload.players.forEach((sp: any) => {
    seen.add(sp.id);
    if (!state.players[sp.id]) {
      state.players[sp.id] = createPlayerInstance(sp.id, sp.name, sp.heroId, sp.x, sp.y, sp.isAI);
    }
    const p = state.players[sp.id];
    if (sp.id !== net.localId) {
      net.netSync.pushEntitySnapshot(sp.id, sp.x, sp.y, sp.angle, undefined, undefined, sp.anim, sp);
      Object.assign(p, {
        hp: sp.hp,
        maxHp: sp.maxHp,
        mp: sp.mp,
        maxMp: sp.maxMp,
        level: sp.level,
        soulIntegrity: sp.soulIntegrity,
        dead: sp.dead,
        shield: sp.shield,
        swingAnim: sp.swingAnim,
        activeCoreIndex: sp.activeCoreIndex
      });
    } else if (p.dead && !sp.dead) {
      p.x = sp.x;
      p.y = sp.y;
      net.netSync.movementPredictor.setPosition(sp.x, sp.y);
      Object.assign(p, {
        hp: sp.hp,
        maxHp: sp.maxHp,
        mp: sp.mp,
        maxMp: sp.maxMp,
        level: sp.level,
        soulIntegrity: sp.soulIntegrity,
        dead: sp.dead,
        shield: sp.shield,
        swingAnim: sp.swingAnim,
        activeCoreIndex: sp.activeCoreIndex
      });
    } else {
      // Soft server reconciliation (lerp corrections < 24px)
      net.netSync.reconcileServerPosition(sp.x, sp.y);
      Object.assign(p, {
        hp: sp.hp,
        maxHp: sp.maxHp,
        mp: sp.mp,
        maxMp: sp.maxMp,
        level: sp.level,
        soulIntegrity: sp.soulIntegrity,
        dead: sp.dead,
        shield: sp.shield,
        swingAnim: sp.swingAnim,
        activeCoreIndex: sp.activeCoreIndex
      });
    }
  });

  Object.keys(state.players).forEach(id => {
    if (!seen.has(id) && id !== net.localId) {
      delete state.players[id];
      net.netSync.entityBuffer.removeEntity(id);
    }
  });

  if (Array.isArray(payload.enemies)) {
    for (const e of payload.enemies) {
      net.netSync.pushEntitySnapshot(e.id, e.x, e.y, undefined, undefined, undefined, undefined, e);
    }
  }

  state.enemies = payload.enemies;
  state.projectiles = payload.projectiles;
  state.aoeZones = payload.aoeZones;
  state.pickups = payload.pickups;
  state.defeatedWardens = payload.defeatedWardens;
  state.calamity = payload.calamity;
  updatePartyUI();
};

net.onCutIn = (data) => {
  showSakugaCutIn(data.h1, data.e1, data.h2, data.e2, data.title, data.color);
};

net.onToast = (data) => {
  showToast(data.msg, data.kind);
};

// =========================================================================
// SIMULATION UPDATE LOOP
// =========================================================================
function updateSimulation(dt: number) {
  state.time += dt;
  if (state.hitstop > 0) {
    state.hitstop -= dt;
    return;
  }
  if (state.camera.shake > 0) {
    state.camera.shake = Math.max(0, state.camera.shake - dt * 30);
  }

  const me = state.players[net.localId];
  if (!me) return;

  // 100ms Entity Interpolation Buffer for remote players & enemies
  const now = performance.now();
  for (const p of Object.values(state.players)) {
    if (p.id !== net.localId && !p.dead) {
      const interpolated = net.netSync.getInterpolatedEntity(p.id, now);
      if (interpolated) {
        p.x = interpolated.x;
        p.y = interpolated.y;
        p.angle = interpolated.angle;
      }
    }
  }
  for (const e of state.enemies) {
    if (!e.dead) {
      const interpolated = net.netSync.getInterpolatedEntity(e.id, now);
      if (interpolated) {
        e.x = interpolated.x;
        e.y = interpolated.y;
      }
    }
  }

  // Local authoritative respawn check (prevents permanent 0 HP / death lock in all modes)
  if (me.dead) {
    me.respawnTimer -= dt;
    if (me.respawnTimer <= 0) {
      me.dead = false;
      me.hp = me.maxHp;
      me.mp = me.maxMp;
      me.x = me.lastShrine?.x || 420;
      me.y = me.lastShrine?.y || 900;
      me.invuln = 2.5;
      showToast('✦ Resurrected at Aether Shrine ✦', 'info');
      Sound.play('shrine');
    }
  }

  // Local Movement & Inputs
  if (!me.dead) {
    const im = InputManager.get();
    const moveVec = im.getMoveVector();
    let mx = moveVec.x;
    let my = moveVec.y;
    if (joystick.active) {
      mx = joystick.dx;
      my = joystick.dy;
    }

    const mag = Math.hypot(mx, my);
    if (mag > 0.05) {
      mx /= Math.max(1, mag);
      my /= Math.max(1, mag);
      me.anim += dt * 10;
    }

    const hasSylphie = Object.values(state.players).some(p => p.heroId === 'sylphie' && !p.dead);
    const mountMultiplier = me.isMounted ? 2.15 : 1.0;
    const spd = me.speed * (hasSylphie ? 1.15 : 1) * (me.buffSpd > 0 ? 1.25 : 1) * mountMultiplier;

    const nx = me.dashTime > 0 ? me.x + me.vx * dt : me.x + mx * spd * dt;
    const ny = me.dashTime > 0 ? me.y + me.vy * dt : me.y + my * spd * dt;
    if (me.dashTime > 0) me.dashTime -= dt;

    // 1. Resolve against StoryDirector 2.5D stone walls & gates with smooth sliding
    let resolvedX = nx;
    let resolvedY = ny;
    if (state.storyDirector) {
      const res = state.storyDirector.resolveWallCollision(resolvedX, resolvedY, me.radius || 18);
      resolvedX = res.x;
      resolvedY = res.y;
    }

    // 2. Check world chunk collision with axis-independent sliding
    const canWalk = (wx: number, wy: number) => !state.chunkManager.isColliding(wx, wy, me.radius || 18);
    let finalX = me.x;
    let finalY = me.y;
    if (canWalk(resolvedX, resolvedY)) {
      finalX = resolvedX;
      finalY = resolvedY;
    } else if (canWalk(resolvedX, me.y)) {
      finalX = resolvedX;
    } else if (canWalk(me.x, resolvedY)) {
      finalY = resolvedY;
    }

    if (net.mode === 'client') {
      const pred = net.netSync.predictMovement({
        mx,
        my,
        sprint: im.isActionDown('dodge') || me.isMounted,
        speed: spd,
        dt,
        angle: me.angle
      }, (cx, cy, targetX, targetY) => {
        let rx = targetX;
        let ry = targetY;
        if (state.storyDirector) {
          const res = state.storyDirector.resolveWallCollision(rx, ry, me.radius || 18);
          rx = res.x;
          ry = res.y;
        }
        if (!canWalk(rx, ry)) {
          if (canWalk(rx, cy)) ry = cy;
          else if (canWalk(cx, ry)) rx = cx;
          else { rx = cx; ry = cy; }
        }
        return { x: rx, y: ry };
      });
      me.x = pred.visualX;
      me.y = pred.visualY;
    } else {
      me.x = finalX;
      me.y = finalY;
    }

    // Automatic Unstuck Safety Guard
    UnstuckSafetyGuard.getInstance().checkPlayer(me, dt, {
      isColliding: (wx, wy, rad) => state.chunkManager.isColliding(wx, wy, rad || 18),
      isWalkable: (wx, wy) => isPointOnWalkable(wx, wy, defeatedCount()),
      getNearestShrine: (wx, wy) => {
        let bestDist = Infinity;
        let best: any = null;
        for (const s of state.shrines) {
          const d = Math.hypot(s.x - wx, s.y - wy);
          if (d < bestDist) {
            bestDist = d;
            best = s;
          }
        }
        return best || me.lastShrine || { x: 32000, y: 32000, name: 'Sanctum' };
      },
      spawnParticles: (px, py, color, count, speed, life) => {
        for (let i = 0; i < count; i++) {
          const ang = Math.random() * Math.PI * 2;
          const sp = (Math.random() * 0.7 + 0.3) * speed;
          state.particles.push({
            x: px,
            y: py,
            vx: Math.cos(ang) * sp,
            vy: Math.sin(ang) * sp,
            life,
            maxLife: life,
            color,
            size: 3
          } as any);
        }
      },
      playSound: (sfx) => Sound.play(sfx),
      showToast: (msg, type) => showToast(msg, type === 'warn' || type === 'error' ? 'danger' : type === 'success' ? 'success' : 'info')
    });

    // Preserve player state across Wi-Fi reconnects
    net.netSync.reconnect.preserveState({
      realmId: state.chunkManager.currentRealmId,
      x: me.x,
      y: me.y,
      angle: me.angle,
      hp: me.hp,
      maxHp: me.maxHp,
      mp: me.mp,
      maxMp: me.maxMp,
      level: me.level,
      soulIntegrity: me.soulIntegrity,
      activeCoreIndex: me.activeCoreIndex,
      inventory: save.inventoryItems,
      roomCode: net.roomCode,
      mode: net.mode
    });

    // Shared Cartography Update (broadcast newly revealed 256px cells)
    const newlyRevealed = state.chunkManager.fogOfWar.updatePlayerVision(me.x, me.y, (me.skyFlareTimer || 0) > 0);
    if (newlyRevealed.length > 0) {
      net.broadcastCartographyReveal(newlyRevealed);
    }

    if (me.skyFlareTimer && me.skyFlareTimer > 0) me.skyFlareTimer -= dt;
    if (me.rallyBeaconCooldown && me.rallyBeaconCooldown > 0) me.rallyBeaconCooldown -= dt;

    // Co-op Vault Synchronization Tick
    if (state.chunkManager.coopVault) {
      const vRes = state.roleSystem.updateVault(state.chunkManager.coopVault, Object.values(state.players), dt);
      if (vRes.unlockedNow) {
        state.starfallOverdriveCharge = 100;
        showEpisodeBanner('VAULT UNLOCKED', '✦ MYTHIC SANCTUM OPENED ✦', 'Synchronized Co-op Vault Cleared!');
        showToast('🎉 Synchronized Co-op Vault unlocked! +500 Soul Tears!', 'success');
        Sound.play('ult');
        net.broadcastCoopVaultSync(state.chunkManager.coopVault);
      }
    }

    // StoryDirector Tick & Zone Discovery
    if (state.storyDirector) {
      state.storyDirector.update(dt);
      state.storyDirector.updateCurrentZone(me.x, me.y, (name) => {
        showEpisodeBanner('ZONE ENTERED', name, 'VERDANT REACH • ACT I');
      });
      const tr = state.storyDirector.checkStoryTriggers(me.x, me.y);
      if (tr) {
        state.storyDirector.triggerStoryEvent(tr, me.heroId);
      }
    }

    // Interaction Prompts (Story Director NPCs/Chests/Levers + World Portals)
    const nearbyStoryItem = state.storyDirector?.getNearbyInteractable(me.x, me.y, 85);
    const nearbyPortal = state.chunkManager.getNearbyPortal(me.x, me.y, 90);
    const interactPromptEl = document.getElementById('interactPrompt');
    const interactLabelEl = document.getElementById('interactLabel');
    if (interactPromptEl && interactLabelEl) {
      if (state.storyDirector?.isDialogueActive()) {
        interactPromptEl.classList.remove('hidden');
        interactLabelEl.textContent = '[F / Space] Advance Dialogue';
      } else if (nearbyStoryItem) {
        interactPromptEl.classList.remove('hidden');
        interactLabelEl.textContent = `[F] ${nearbyStoryItem.prompt || 'Interact'}`;
      } else if (nearbyPortal) {
        interactPromptEl.classList.remove('hidden');
        const targetR = MEGA_REALMS.find(r => r.id === nearbyPortal.toRealm);
        interactLabelEl.textContent = `[F] Enter Portal to ${targetR?.name || 'New Realm'}`;
      } else {
        interactPromptEl.classList.add('hidden');
      }
    }

    // Aiming (with Target Lock-On support)
    if (me.lockedTargetId) {
      const lockEnemy = state.enemies.find(e => e.id === me.lockedTargetId && !e.dead);
      if (lockEnemy && Math.hypot(lockEnemy.x - me.x, lockEnemy.y - me.y) < 750) {
        me.angle = Math.atan2(lockEnemy.y - me.y, lockEnemy.x - me.x);
      } else {
        me.lockedTargetId = null;
      }
    } else if (touchMode) {
      const ne = findNearestEnemy(me.x, me.y, 460);
      if (ne) me.angle = Math.atan2(ne.y - me.y, ne.x - me.x);
      else if (mag > 0.1) me.angle = Math.atan2(my, mx);
    } else {
      me.angle = Math.atan2(
        state.camera.y + mouse.y - me.y,
        state.camera.x + mouse.x - me.x
      );
    }

    // Process 150ms input buffer queue
    processBufferedInputs(me);

    if (mouse.down) queueOrExecuteAction('atk');
  }

  // Smooth Camera Follow (Camera x/y = top-left corner; centers player: camera = player - half_viewport)
  const halfW = window.innerWidth / 2;
  const halfH = window.innerHeight / 2;
  let camTargetX = me.x - halfW;
  let camTargetY = me.y - halfH;

  if (state.storyDirector && state.storyDirector.isCameraPanning()) {
    const pan = state.storyDirector.cameraPan!;
    camTargetX = pan.targetX - halfW;
    camTargetY = pan.targetY - halfH;
  } else if (me.lockedTargetId) {
    const lockEnemy = state.enemies.find(e => e.id === me.lockedTargetId && !e.dead);
    if (lockEnemy) {
      const lockCenterX = me.x + (lockEnemy.x - me.x) * 0.25;
      const lockCenterY = me.y + (lockEnemy.y - me.y) * 0.25;
      camTargetX = lockCenterX - halfW;
      camTargetY = lockCenterY - halfH;
    }
  }

  // Camera lerp (always smoothly centers the hero)
  state.camera.x += (camTargetX - state.camera.x) * Math.min(1, dt * 8);
  state.camera.y += (camTargetY - state.camera.y) * Math.min(1, dt * 8);

  // Chunk Manager interactions (Shrines & Shortcut Gates)
  const inter = state.chunkManager.updateInteractions(me.x, me.y);
  if (inter.unlockedShrineName) {
    showToast(`⛩️ Aether Shrine Activated: ${inter.unlockedShrineName}`, 'success');
    Sound.play('shrine');
  }
  if (inter.openedGateId) {
    showToast('🔓 Shortcut Gate Unlocked!', 'success');
    Sound.play('shrine');
  }

  // Guilt Remnants recovery
  for (let i = state.guiltRemnants.length - 1; i >= 0; i--) {
    const gr = state.guiltRemnants[i];
    if (gr.playerId === me.id) {
      const rec = ParrySystem.recoverGuiltRemnant(me, gr);
      if (rec.recovered) {
        showToast(`🩸 Guilt Cleanse: Recovered +${rec.xpGained} Lost XP!`, 'success');
        Sound.play('shrine');
        state.guiltRemnants.splice(i, 1);
      }
    }
  }

  // Quest Story Engine update
  state.questEngine.update(dt);

  // Realm Transition Check
  const rm = getRealmAt(me.x, me.y);
  if (rm.id !== state.currentRealmId) {
    state.currentRealmId = rm.id;
    document.getElementById('realmPill')!.textContent = `${rm.name} • ${rm.lvl}`;
    if (!state.visitedRealms.has(rm.id)) {
      state.visitedRealms.add(rm.id);
      showEpisodeBanner(rm.arc, rm.epTitle, `${rm.name} • ${rm.lvl}`);
    }
  }

  // Environmental Hazards Check (from Aetheria World Dataset)
  if (!me.dead) {
    const activeEl = getActiveElement(me);
    const nearSafeZone = state.shrines.some(sh => Math.hypot(sh.x - me.x, sh.y - me.y) < 180);

    if (!nearSafeZone) {
      if (rm.id === 'cinderfall_wastes' || rm.id === 'cinderfall') {
        if (activeEl !== 'tide') {
          state.hazardTimer += dt;
          if (state.hazardTimer > 5.0) {
            state.hazardTimer = 0;
            damagePlayer(getCombatContext(), me, 12);
            addFloatText(state.floatTexts, me.x, me.y - 45, '🔥 HEATSTROKE! Equip Tide Core', '#f97316', 13);
          }
        } else {
          state.hazardTimer = 0;
        }
      } else if (rm.id === 'frostpeak_citadel' || rm.id === 'frostpeak') {
        if (activeEl !== 'pyre') {
          state.hazardTimer += dt;
          if (state.hazardTimer > 5.0) {
            state.hazardTimer = 0;
            damagePlayer(getCombatContext(), me, 10);
            addFloatText(state.floatTexts, me.x, me.y - 45, '❄️ HYPOTHERMIA! Equip Pyre Core', '#38bdf8', 13);
          }
        } else {
          state.hazardTimer = 0;
        }
      } else if (rm.id === 'whispering_canopy' || rm.id === 'canopy') {
        if (activeEl !== 'astral' && me.heroId !== 'vespera') {
          state.hazardTimer += dt;
          if (state.hazardTimer > 7.0) {
            state.hazardTimer = 0;
            addFloatText(state.floatTexts, me.x, me.y - 45, '🌫️ ILLUSION FOG! Equip Astral Core', '#c084fc', 13);
          }
        } else {
          state.hazardTimer = 0;
        }
      } else {
        state.hazardTimer = 0;
      }
    } else {
      state.hazardTimer = 0;
    }
  }

  // Tick hitFlash timers
  Object.values(state.players).forEach(p => {
    if (p.hitFlash && p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);
  });
  state.enemies.forEach(e => {
    if (e.hitFlash && e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
  });

  // Particle & Floating text updates
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= 0.94;
    pt.vy *= 0.94;
    pt.life -= dt;
    if (pt.life <= 0) {
      recycleParticle(pt);
      state.particles.splice(i, 1);
    }
  }

  for (let i = state.floatTexts.length - 1; i >= 0; i--) {
    const ft = state.floatTexts[i];
    ft.y += ft.vy * dt;
    ft.life -= dt;
    if (ft.life <= 0) state.floatTexts.splice(i, 1);
  }

  // Update Tactical Pings and Rally Beacons
  state.tacticalPings = state.tacticalPings.filter(p => { p.life -= dt; return p.life > 0; });
  state.rallyBeacons = state.rallyBeacons.filter(b => { b.life -= dt; return b.life > 0; });

  // If Client, send position sync to Host & return
  if (net.mode === 'client') {
    net.sendClientSync(me.x, me.y, me.angle, me.anim, state.chunkManager.currentRealmId);
    ['cdAtk', 'cdDash', 'cdSkill', 'cdUlt'].forEach(k => {
      if ((me as any)[k] > 0) (me as any)[k] = Math.max(0, (me as any)[k] - dt);
    });
    return;
  }

  // Authoritative Host Simulation
  const ctx = getCombatContext();
  updateBossMechanics(ctx, dt);

  // Players Cooldowns & Regen
  const allP = Object.values(state.players);
  for (const p of allP) {
    ['cdAtk', 'cdDash', 'cdSkill', 'cdUlt', 'cdDrone', 'invuln', 'swingAnim', 'buffAtk', 'buffSpd', 'mechaTime'].forEach(k => {
      if ((p as any)[k] > 0) (p as any)[k] = Math.max(0, (p as any)[k] - dt);
    });

    if (p.dead) {
      p.respawnTimer -= dt;
      if (p.respawnTimer <= 0) {
        p.dead = false;
        p.hp = p.maxHp;
        p.mp = p.maxMp;
        p.x = p.lastShrine.x;
        p.y = p.lastShrine.y;
        p.invuln = 2.0;
      }
      continue;
    }

    p.mp = Math.min(p.maxMp, p.mp + 10 * dt);

    // AI Companions
    if (p.isAI) {
      const leader = state.players[net.localId];
      const target = findNearestEnemy(p.x, p.y, 430);
      if (target) {
        const ang = Math.atan2(target.y - p.y, target.x - p.x);
        const dist = Math.hypot(target.x - p.x, target.y - p.y);
        p.angle = ang;
        const want = HEROES[p.heroId].range * 0.78;
        if (dist > want) {
          const nx = p.x + Math.cos(ang) * p.speed * 0.9 * dt;
          const ny = p.y + Math.sin(ang) * p.speed * 0.9 * dt;
          if (isPointOnWalkable(nx, ny, defeatedCount())) {
            p.x = nx;
            p.y = ny;
            p.anim += dt * 8;
          }
        }
        if (dist < HEROES[p.heroId].range + 30) {
          performAction(p, 'atk', ang);
          if (p.cdSkill <= 0 && p.mp >= 22) performAction(p, 'skill', ang);
          if (target.isBoss && p.cdUlt <= 0 && p.mp >= 45) performAction(p, 'ult', ang);
        }
      } else if (leader && !leader.dead) {
        const dist = Math.hypot(leader.x - p.x, leader.y - p.y);
        if (dist > 105) {
          const ang = Math.atan2(leader.y - p.y, leader.x - p.x);
          p.angle = ang;
          p.x += Math.cos(ang) * p.speed * 1.05 * dt;
          p.y += Math.sin(ang) * p.speed * 1.05 * dt;
          p.anim += dt * 8;
        }
      }
    }
  }

  // Pickups
  for (let i = state.pickups.length - 1; i >= 0; i--) {
    const pk = state.pickups[i];
    for (const p of allP) {
      if (!p.dead && Math.hypot(p.x - pk.x, p.y - pk.y) < 34) {
        if (pk.type === 'tear') {
          if (p.soulIntegrity < 6) {
            p.soulIntegrity++;
            recalculatePlayerStats(p);
            addFloatText(state.floatTexts, p.x, p.y - 26, '✦ AETHER TEAR: SOUL CLEANSED!', '#38bdf8', 14);
          } else {
            p.hp = p.maxHp;
            addFloatText(state.floatTexts, p.x, p.y - 26, '✦ AETHER TEAR: FULL RESTORE', '#38bdf8', 13);
          }
        } else if (pk.type === 'material') {
          const mat = pk.materialName || 'aether_shard';
          p.materials = p.materials || {};
          p.materials[mat] = (p.materials[mat] || 0) + (pk.amount || 1);
          addFloatText(state.floatTexts, p.x, p.y - 26, `+${pk.amount || 1} ${mat.replace(/_/g, ' ')}`, '#fde047', 14);
        } else {
          p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.35));
          addFloatText(state.floatTexts, p.x, p.y - 24, '+HEAL ORB', '#4ade80', 13);
        }
        Sound.play('shrine');
        state.pickups.splice(i, 1);
        break;
      }
    }
  }

  // Co-op Downed State & Teammate Revive Loop
  for (const p of allP) {
    if (p.isDowned) {
      p.downedTimer -= dt;
      if (p.downedTimer <= 0) {
        p.isDowned = false;
        p.dead = true;
        p.reviveProgress = 0;
        damagePlayer(getCombatContext(), p, 9999);
        addFloatText(state.floatTexts, p.x, p.y - 20, '💀 HERO FALLEN', '#ef4444', 16);
      }
    }
  }

  // Teammate Revive with [F]
  const downedAlly = allP.find(p => p.id !== me.id && p.isDowned && Math.hypot(p.x - me.x, p.y - me.y) < 85);
  if (downedAlly) {
    const promptEl = document.getElementById('interactPrompt');
    const labelEl = document.getElementById('interactLabel');
    if (promptEl && labelEl) {
      promptEl.classList.remove('hidden');
      labelEl.textContent = `Hold [F] to Revive ${downedAlly.name} (${downedAlly.reviveProgress.toFixed(1)}/2.5s)`;
    }

    const im = InputManager.get();
    const isHoldingRevive = im.isActionDown('executeOrInteract') || keys['KeyF'];
    if (isHoldingRevive && !me.isDowned && !me.dead) {
      const reviveSpeed = me.relicBonuses['coop_revive_speed_mult'] || 1.0;
      downedAlly.reviveProgress += dt * reviveSpeed;
      spawnParticles(state.particles, downedAlly.x, downedAlly.y, '#38bdf8', 3, 50, 0.3);

      if (downedAlly.reviveProgress >= 2.5) {
        downedAlly.isDowned = false;
        downedAlly.downedTimer = 0;
        downedAlly.reviveProgress = 0;
        downedAlly.hp = Math.round(downedAlly.maxHp * 0.4);
        spawnParticles(state.particles, downedAlly.x, downedAlly.y, '#4ade80', 25, 120, 0.7);
        addFloatText(state.floatTexts, downedAlly.x, downedAlly.y - 30, '✦ REVIVED (NO FRACTURE)!', '#4ade80', 16);
        const v = Sound.playHeroVoice(downedAlly.heroId, 'revived');
        if (v.scriptText) {
          addFloatText(state.floatTexts, downedAlly.x, downedAlly.y - 50, `"${v.scriptText}"`, '#4ade80', 14);
        }
        showToast(`❤️ Revived ${downedAlly.name}! No Soul Integrity lost.`, 'success');
        Sound.play('shrine');
      }
    } else {
      downedAlly.reviveProgress = Math.max(0, downedAlly.reviveProgress - dt * 1.5);
    }
  }

  // Enemies Behavior
  for (const e of state.enemies) {
    if (e.dead) {
      e.respawnTimer -= dt;
      if (e.respawnTimer <= 0) {
        e.dead = false;
        e.hp = e.maxHp;
        e.x = e.homeX;
        e.y = e.homeY;
      }
      continue;
    }
    if (e.primedTimer > 0) {
      e.primedTimer -= dt;
      if (e.primedTimer <= 0) e.primedEl = null;
    }
    if (e.stunTimer > 0) {
      e.stunTimer -= dt;
      continue;
    }
    if (e.burnTimer > 0) {
      e.burnTimer -= dt;
      e.hp -= 20 * dt;
      if (e.hp <= 0) applyDamageToEnemy(ctx, e, 1, allP[0]);
    }
    if (e.cdAtk > 0) e.cdAtk -= dt;
    if (e.cdSpecial > 0) e.cdSpecial -= dt;

    let target: Player | null = null;
    let bestD = e.isBoss ? 560 : 380;
    for (const p of allP) {
      if (p.dead) continue;
      const d = Math.hypot(p.x - e.x, p.y - e.y);
      if (d < bestD) {
        bestD = d;
        target = p;
      }
    }

    if (target) {
      const ang = Math.atan2(target.y - e.y, target.x - e.x);
      if (bestD > e.radius + target.radius + 8) {
        e.x += Math.cos(ang) * e.speed * dt;
        e.y += Math.sin(ang) * e.speed * dt;
      } else if (e.cdAtk <= 0) {
        e.cdAtk = e.isBoss ? 1.1 : 1.3;
        damagePlayer(ctx, target, e.atk);
      }

      if (e.isBoss && e.cdSpecial <= 0) {
        e.cdSpecial = e.phase === 2 ? 2.5 : 3.6;
        state.aoeZones.push({
          x: target.x,
          y: target.y,
          radius: e.isFinal ? 120 : 92,
          timer: 0,
          duration: e.phase === 2 ? 0.95 : 1.25,
          dmg: e.atk * 1.45,
          color: e.color
        });
      }
    } else {
      const d = Math.hypot(e.homeX - e.x, e.homeY - e.y);
      if (d > 16) {
        e.x += ((e.homeX - e.x) / d) * e.speed * 0.5 * dt;
        e.y += ((e.homeY - e.y) / d) * e.speed * 0.5 * dt;
      }
    }
  }

  // AoE Zones
  for (let i = state.aoeZones.length - 1; i >= 0; i--) {
    const z = state.aoeZones[i];
    z.timer += dt;
    if (z.timer >= z.duration) {
      spawnParticles(state.particles, z.x, z.y, z.color, 26, 200, 0.55);
      allP.forEach(p => {
        if (!p.dead && Math.hypot(p.x - z.x, p.y - z.y) < z.radius + p.radius) {
          damagePlayer(ctx, p, z.dmg);
        }
      });
      state.aoeZones.splice(i, 1);
    }
  }

  // Projectiles
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const pr = state.projectiles[i];
    if (pr.homing && !pr.fromEnemy) {
      const t = findNearestEnemy(pr.x, pr.y, 260);
      if (t) {
        const des = Math.atan2(t.y - pr.y, t.x - pr.x);
        const sp = Math.hypot(pr.vx, pr.vy);
        pr.vx += (Math.cos(des) * sp - pr.vx) * dt * 5;
        pr.vy += (Math.sin(des) * sp - pr.vy) * dt * 5;
      }
    }
    pr.x += pr.vx * dt;
    pr.y += pr.vy * dt;
    pr.life -= dt;

    let rem = pr.life <= 0;
    if (!rem) {
      if (pr.fromEnemy) {
        for (const p of allP) {
          if (!p.dead && Math.hypot(p.x - pr.x, p.y - pr.y) < p.radius + pr.radius) {
            damagePlayer(ctx, p, pr.dmg);
            rem = true;
            break;
          }
        }
      } else {
        const ow = state.players[pr.ownerId];
        for (const e of state.enemies) {
          if (!e.dead && Math.hypot(e.x - pr.x, e.y - pr.y) < e.radius + pr.radius) {
            applyDamageToEnemy(ctx, e, pr.dmg, ow, pr.element);
            rem = true;
            break;
          }
        }
      }
    }
    if (rem) state.projectiles.splice(i, 1);
  }

  // Host broadcast world state
  if (net.mode === 'host') {
    net.sendHostState(
      {
        players: Object.values(state.players).map(p => ({
          id: p.id,
          name: p.name,
          heroId: p.heroId,
          isAI: p.isAI,
          x: Math.round(p.x),
          y: Math.round(p.y),
          angle: +p.angle.toFixed(2),
          hp: Math.round(p.hp),
          maxHp: p.maxHp,
          mp: Math.round(p.mp),
          maxMp: p.maxMp,
          level: p.level,
          soulIntegrity: p.soulIntegrity,
          dead: p.dead,
          shield: p.shield,
          swingAnim: p.swingAnim,
          activeCoreIndex: p.activeCoreIndex
        })),
        enemies: state.enemies.filter(e => !e.dead).map(e => ({
          id: e.id,
          name: e.name,
          subtitle: e.subtitle,
          realmId: e.realmId,
          isBoss: e.isBoss,
          isFinal: e.isFinal,
          isCalamity: e.isCalamity,
          x: Math.round(e.x),
          y: Math.round(e.y),
          radius: e.radius,
          hp: Math.round(e.hp),
          maxHp: e.maxHp,
          color: e.color,
          phase: e.phase,
          primedEl: e.primedEl,
          stunTimer: e.stunTimer,
          dead: false,
          sylvanusVineArmor: e.sylvanusVineArmor,
          ignisAerial: e.ignisAerial,
          chronosAnchors: e.chronosAnchors
        })),
        projectiles: state.projectiles.map(pr => ({ x: Math.round(pr.x), y: Math.round(pr.y), radius: pr.radius, color: pr.color })),
        aoeZones: state.aoeZones.map(z => ({ x: Math.round(z.x), y: Math.round(z.y), radius: z.radius, progress: +(z.timer / z.duration).toFixed(2), color: z.color })),
        pickups: state.pickups,
        defeatedWardens: state.defeatedWardens,
        calamity: state.calamity
      },
      performance.now()
    );
  }
}

function findNearestEnemy(x: number, y: number, maxD: number): Enemy | null {
  let best: Enemy | null = null;
  let bd = maxD;
  for (const e of state.enemies) {
    if (e.dead) continue;
    const d = Math.hypot(e.x - x, e.y - y);
    if (d < bd) {
      bd = d;
      best = e;
    }
  }
  return best;
}

function triggerLocalAction(act: string, extra?: any): void {
  const me = state.players[net.localId];
  if (!me || me.dead || !state.started) return;
  Sound.init();

  if (net.mode === 'client') {
    net.sendAction(act, me.angle, extra);
    if (act === 'swap_core') {
      performAction(me, act, me.angle, extra);
    }
  } else {
    performAction(me, act, me.angle, extra);
  }
}

// =========================================================================
// 150MS INPUT BUFFERING & TARGET LOCK-ON
// =========================================================================
interface BufferedInput {
  action: string;
  extra?: any;
  timestamp: number;
}
const inputBuffer: BufferedInput[] = [];
const BUFFER_WINDOW_MS = 150;

function canPlayerAct(player: Player, act: string): boolean {
  if (player.dead || player.isDowned) return false;
  if (act === 'atk' || act === 'combo_atk') return player.cdAtk <= 0 && player.dashTime <= 0;
  if (act === 'dash') return player.cdDash <= 0;
  if (act === 'parry') return (player.parryRecoveryTimer || 0) <= 0 && player.dashTime <= 0;
  if (act === 'skill') return player.cdSkill <= 0 && player.mp >= 22;
  if (act === 'ult') return player.cdUlt <= 0 && player.mp >= 45;
  return true;
}

function queueOrExecuteAction(act: string, extra?: any): void {
  const me = state.players[net.localId];
  if (!me || me.dead || me.isDowned || !state.started) return;

  if (canPlayerAct(me, act)) {
    triggerLocalAction(act, extra);
  } else {
    inputBuffer.push({ action: act, extra, timestamp: performance.now() });
    if (inputBuffer.length > 5) inputBuffer.shift();
  }
}

function processBufferedInputs(me: Player): void {
  const now = performance.now();
  while (inputBuffer.length > 0 && now - inputBuffer[0].timestamp > BUFFER_WINDOW_MS) {
    inputBuffer.shift();
  }
  if (inputBuffer.length > 0 && canPlayerAct(me, inputBuffer[0].action)) {
    const next = inputBuffer.shift()!;
    triggerLocalAction(next.action, next.extra);
  }
}

function toggleTargetLock(): void {
  const me = state.players[net.localId];
  if (!me || me.dead) return;
  if (me.lockedTargetId) {
    me.lockedTargetId = null;
    showToast('🔓 Target Lock Released', 'info');
  } else {
    const nearest = findNearestEnemy(me.x, me.y, 600);
    if (nearest) {
      me.lockedTargetId = nearest.id;
      showToast(`🎯 Locked On: ${nearest.name}`, 'info');
      Sound.play('parry_deflect');
    } else {
      showToast('No enemies in lock-on range', 'info');
    }
  }
}

// =========================================================================
// AETHER MOUNT, PINGS, RALLY BEACONS & STARFALL OVERDRIVE ACTIONS
// =========================================================================
function toggleMount(player: Player) {
  player.isMounted = !player.isMounted;
  player.speed = player.isMounted ? HEROES[player.heroId].speed * 2.15 : HEROES[player.heroId].speed;
  if (player.isMounted) {
    showToast('🐎 Aether Hover-Mount Summoned! (2.15x speed)', 'info');
    Sound.play('magic');
    spawnParticles(state.particles, player.x, player.y, HEROES[player.heroId].accent, 18, 120, 0.4);
  } else {
    showToast('Dismounted.', 'info');
  }
}

let pingIndex = 0;
const PING_PRESETS: Array<{ type: TacticalPing['type']; label: string; color: string }> = [
  { type: 'scout', label: 'Scout Here', color: '#38bdf8' },
  { type: 'need_role', label: 'Need Hero Role Task!', color: '#c084fc' },
  { type: 'boss_vulnerable', label: 'Boss Vulnerable!', color: '#ef4444' },
  { type: 'link_art', label: 'Link Art Ready!', color: '#4ade80' },
  { type: 'rally_beacon', label: 'Drop Rally Beacon', color: '#facc15' }
];

function dropTacticalPing() {
  const me = state.players[net.localId];
  if (!me) return;
  const preset = PING_PRESETS[pingIndex % PING_PRESETS.length];
  pingIndex++;

  if (preset.type === 'rally_beacon') {
    dropRallyBeacon();
    return;
  }

  const ping: TacticalPing = {
    id: 'ping_' + Date.now(),
    x: state.mouseWorldX || me.x,
    y: state.mouseWorldY || me.y,
    realmId: state.chunkManager.currentRealmId,
    type: preset.type,
    label: preset.label,
    color: preset.color,
    ownerId: me.id,
    ownerHeroId: me.heroId,
    timestamp: Date.now(),
    life: 12.0,
    maxLife: 12.0
  };

  state.tacticalPings.push(ping);
  net.broadcastTacticalPing(ping);
  Sound.play('magic');
  showToast(`📍 Tactical Ping: "${preset.label}"! (Press [G] to cycle)`, 'info');
}

function dropRallyBeacon() {
  const me = state.players[net.localId];
  if (!me) return;
  if ((me.rallyBeaconCooldown || 0) > 0) {
    showToast(`Rally Beacon on cooldown (${Math.ceil(me.rallyBeaconCooldown || 0)}s)`, 'danger');
    return;
  }
  me.rallyBeaconCooldown = 45.0;
  const beacon: RallyBeacon = {
    id: 'beacon_' + Date.now(),
    ownerId: me.id,
    ownerName: me.name,
    realmId: state.chunkManager.currentRealmId,
    x: me.x,
    y: me.y,
    life: 60.0,
    maxLife: 60.0
  };
  state.rallyBeacons.push(beacon);
  net.broadcastRallyBeacon(beacon);
  Sound.play('shrine');
  showToast(`📡 Rally Beacon deployed at (${Math.round(me.x)}, ${Math.round(me.y)})! Active for 60s.`, 'success');
}

function triggerStarfallOverdrive() {
  if (state.starfallOverdriveCharge < 100) {
    showToast(`Starfall Overdrive charging: ${Math.round(state.starfallOverdriveCharge)}% (complete role tasks / parries)`, 'info');
    return;
  }
  state.starfallOverdriveCharge = 0;
  net.broadcastStarfallOverdrive(0, true);
  triggerOverdriveClash();
}

function triggerOverdriveClash() {
  const me = state.players[net.localId];
  const heroId = me?.heroId || 'kaelen';
  showEpisodeBanner('STARFALL RESONANCE OVERDRIVE', '✦ 6-WAY RESONANCE CLASH ✦', 'Unleashing All 6 Elemental Ultimates!');
  Sound.playHeroVoice(heroId, 'ultimate');
  Sound.play('ult');
  state.camera.shake = 26;

  state.enemies.forEach(e => {
    if (!e.dead) {
      applyDamageToEnemy(getCombatContext(), e, 3200, me || Object.values(state.players)[0], 'astral');
    }
  });

  if (me) {
    spawnParticles(state.particles, me.x, me.y, '#facc15', 60, 300, 1.2);
  }
}

function summonAIFailsafe() {
  const activeRoles = new Set(Object.values(state.players).map(p => p.heroId));
  const missingRole = (['kaelen', 'sylphie', 'bram', 'vespera', 'tinker', 'nyx'] as HeroId[]).find(r => !activeRoles.has(r));

  if (!missingRole) {
    showToast('Party already has all 6 Starfall roles present!', 'info');
    return;
  }

  const me = state.players[net.localId];
  const spawnX = me ? me.x + 80 : 32000;
  const spawnY = me ? me.y + 40 : 32000;

  const ai = state.roleSystem.summonAIFailsafeHero(missingRole, spawnX, spawnY, state.players);
  if (ai) {
    state.players[ai.id] = ai;
    showToast(`🤖 Summoned Starfall AI Ally: ${HEROES[missingRole].name}!`, 'success');
    Sound.play('shrine');
    updatePartyUI();
  }
}

function tryEnterPortal() {
  const me = state.players[net.localId];
  if (!me) return;
  const p = state.chunkManager.getNearbyPortal(me.x, me.y, 110);
  if (!p) return;

  const req = p.requires;
  let canPass = !req;
  if (req === 'boss_sylvanus' && state.defeatedWardens['realm_01_verdant_reach']) canPass = true;
  if (req === 'boss_ignis_valkyrie' && state.defeatedWardens['realm_03_cinderfall_wastes']) canPass = true;
  if (req === 'min_4_wardens' && defeatedCount() >= 4) canPass = true;
  if (req === 'boss_aurelia' && state.defeatedWardens['realm_07_aether_spire']) canPass = true;
  if (req && (me.equippedRelics.includes(req) || ALL_RELICS.find(r => r.id === req)?.unlocked)) canPass = true;

  if (canPass) {
    const res = state.chunkManager.switchRealm(p.toRealm, 32000, 32000);
    me.x = res.spawnX;
    me.y = res.spawnY;
    me.currentRealmId = p.toRealm;
    const targetR = MEGA_REALMS.find(r => r.id === p.toRealm);
    showEpisodeBanner('REALM TRANSITION', targetR?.name || 'NEW REALM', targetR?.theme || '');
    showToast(`🌀 Stepped through gate into ${targetR?.name}!`, 'success');
    Sound.play('shrine');
    Sound.playRealmMusic(p.toRealm);
    net.sendClientSync(me.x, me.y, me.angle, me.anim, p.toRealm);
  } else {
    showToast(`🔒 Portal Sealed! Requires: ${req?.toUpperCase()}`, 'danger');
    Sound.play('parry_deflect');
  }
}

// =========================================================================
// UI & INPUT CONTROLS
// =========================================================================
const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const mmCanvas = document.getElementById('minimapCanvas') as HTMLCanvasElement;
const mmCtx = mmCanvas.getContext('2d')!;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const keys: Record<string, boolean> = {};
const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, down: false };
const joystick = { active: false, id: null as number | null, sx: 0, sy: 0, dx: 0, dy: 0 };
let touchMode = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

window.addEventListener('keydown', (e) => {
  if (InputManager.get().isTypingInInput()) return;
  const im = InputManager.get();
  if (im.capturingAction) return;
  keys[e.code] = true;
  if (!state.started) return;

  const me = state.players[net.localId];

  // Elemental Soul Core Hot-Swapping via Keys 1, 2, 3 or Radial Quick-Wheel
  if (e.code === 'Digit1') triggerLocalAction('swap_core', { slot: 0 });
  else if (e.code === 'Digit2') triggerLocalAction('swap_core', { slot: 1 });
  else if (e.code === 'Digit3') triggerLocalAction('swap_core', { slot: 2 });
  else if (im.isActionPressed('cycleSoulCore') || e.code === 'Tab') {
    e.preventDefault();
    document.getElementById('radialWheelModal')?.classList.remove('hidden');
  } else if (im.isActionPressed('dodge') || e.code === 'Space' || e.code === 'ShiftLeft') {
    e.preventDefault();
    queueOrExecuteAction('dash');
  } else if (im.isActionPressed('signatureSkill') || e.code === 'KeyQ') queueOrExecuteAction('skill');
  else if (im.isActionPressed('ultimateArt') || e.code === 'KeyE') {
    const nearP = state.chunkManager.getNearbyPortal(me?.x || 0, me?.y || 0, 110);
    if (nearP) {
      tryEnterPortal();
    } else {
      queueOrExecuteAction('ult');
    }
  } else if (im.isActionPressed('executeOrInteract') || e.code === 'KeyF') triggerLocalAction('interact');
  else if (e.code === 'KeyV') {
    e.preventDefault();
    toggleTargetLock();
  } else if (im.isActionPressed('parry')) {
    queueOrExecuteAction('parry');
  } else if (e.code === 'KeyX') {
    e.preventDefault();
    if (me) toggleMount(me);
  } else if (e.code === 'KeyG') {
    e.preventDefault();
    dropTacticalPing();
  } else if (e.code === 'KeyB') {
    e.preventDefault();
    dropRallyBeacon();
  } else if (e.code === 'KeyT') {
    e.preventDefault();
    triggerStarfallOverdrive();
  } else if (e.code === 'F1') {
    e.preventDefault();
    summonAIFailsafe();
  } else if (im.isActionPressed('quickHeal') || e.code === 'KeyR') {
    e.preventDefault();
    if (me) {
      const res = InventoryManager.useQuickItem(me, 'item_aether_flask');
      showToast(res.message, res.success ? 'success' : 'info');
      if (res.success) Sound.play('shrine');
      updateHUD();
    }
  } else if (im.isActionPressed('worldMap') || e.code === 'KeyM') toggleModal('mapModal');
  else if (im.isActionPressed('questJournal') || e.code === 'KeyJ') toggleModal('journalModal');
  else if (im.isActionPressed('inventory') || e.code === 'KeyC' || e.code === 'KeyI') toggleModal('coreInventoryModal');
  else if (im.isActionPressed('pauseSettings') || e.code === 'Escape') toggleModal('settingsModal');
  else if (im.isActionPressed('partyPing')) dropTacticalPing();
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
  if (e.code === 'Tab') {
    document.getElementById('radialWheelModal')?.classList.add('hidden');
  }
});

window.addEventListener('blur', () => {
  for (const k of Object.keys(keys)) {
    keys[k] = false;
  }
  mouse.down = false;
});

canvas.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  state.mouseWorldX = state.camera.x + mouse.x;
  state.mouseWorldY = state.camera.y + mouse.y;
});

canvas.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  if (state.started) {
    queueOrExecuteAction('parry');
  }
});

canvas.addEventListener('mousedown', (e) => {
  if (!state.started) return;
  InputManager.get().activateGameplayFocus(canvas);
  if (e.button === 0) {
    mouse.down = true;
    queueOrExecuteAction('atk');
  } else if (e.button === 1) {
    e.preventDefault();
    toggleTargetLock();
  } else if (e.button === 2) {
    queueOrExecuteAction('parry');
  }
});

window.addEventListener('mouseup', () => {
  mouse.down = false;
});

// Mobile Joystick
const jz = document.getElementById('joystickZone')!;
if (jz) {
  InputManager.get().initDynamicJoystick(jz);
}
const jk = document.getElementById('joystickKnob')!;
if (jz && jk) {
  jz.addEventListener(
    'touchstart',
    (e) => {
      e.preventDefault();
      const t = e.changedTouches[0];
      const r = jz.getBoundingClientRect();
      joystick.active = true;
      joystick.id = t.identifier;
      joystick.sx = r.left + r.width / 2;
      joystick.sy = r.top + r.height / 2;
      updateJoy(t.clientX, t.clientY);
    },
    { passive: false }
  );

  jz.addEventListener(
    'touchmove',
    (e) => {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === joystick.id) updateJoy(t.clientX, t.clientY);
      }
    },
    { passive: false }
  );
}

const stopJoy = () => {
  joystick.active = false;
  joystick.dx = 0;
  joystick.dy = 0;
  jk.style.transform = 'translate(0,0)';
};
jz.addEventListener('touchend', stopJoy);
jz.addEventListener('touchcancel', stopJoy);

function updateJoy(cx: number, cy: number) {
  let dx = cx - joystick.sx;
  let dy = cy - joystick.sy;
  const d = Math.hypot(dx, dy);
  if (d > 46) {
    dx = (dx / d) * 46;
    dy = (dy / d) * 46;
  }
  jk.style.transform = `translate(${dx}px,${dy}px)`;
  joystick.dx = dx / 46;
  joystick.dy = dy / 46;
}

// Floating Joystick: reposition joystickZone on touchstart in bottom-left screen
window.addEventListener('touchstart', (e) => {
  for (let i = 0; i < e.changedTouches.length; i++) {
    const t = e.changedTouches[i];
    if (t.clientX < window.innerWidth * 0.45 && t.clientY > window.innerHeight * 0.45) {
      jz.style.left = `${Math.max(10, t.clientX - 72)}px`;
      jz.style.bottom = `${Math.max(10, window.innerHeight - t.clientY - 72)}px`;
      joystick.active = true;
      joystick.id = t.identifier;
      joystick.sx = t.clientX;
      joystick.sy = t.clientY;
      updateJoy(t.clientX, t.clientY);
    }
  }
}, { passive: true });

// Mobile Touch Action Buttons (Attack, Dodge, Skill, Ult, Parry)
['tBtnAtk', 'tBtnDash', 'tBtnSkill', 'tBtnUlt', 'tBtnParry'].forEach(id => {
  const el = document.getElementById(id);
  if (!el) return;
  const act = id === 'tBtnAtk' ? 'atk' : id === 'tBtnDash' ? 'dash' : id === 'tBtnSkill' ? 'skill' : id === 'tBtnUlt' ? 'ult' : 'parry';
  el.addEventListener('touchstart', (e) => {
    e.preventDefault();
    queueOrExecuteAction(act);
  }, { passive: false });
  el.addEventListener('click', () => queueOrExecuteAction(act));
});

// Touch Target Lock-on Button
const tBtnLock = document.getElementById('tBtnLock');
if (tBtnLock) {
  tBtnLock.addEventListener('touchstart', (e) => {
    e.preventDefault();
    toggleTargetLock();
  }, { passive: false });
  tBtnLock.addEventListener('click', () => toggleTargetLock());
}

// Soul Core Quick-Swap Slot Button Click Handlers
[0, 1, 2].forEach(slot => {
  document.getElementById(`btnCoreSlot${slot}`)!.onclick = () => {
    triggerLocalAction('swap_core', { slot });
  };
});

// UI Cut-Ins & Banner
function showSakugaCutIn(h1: string, e1: string, h2: string, e2: string, title: string, color: string) {
  const ov = document.getElementById('sakugaOverlay')!;
  const card = document.getElementById('sakugaCard')!;
  const e1Info = (ELEMENTS as Record<string, any>)[e1];
  const e2Info = (ELEMENTS as Record<string, any>)[e2];
  document.getElementById('sakugaHero1')!.textContent = h1.toUpperCase();
  document.getElementById('sakugaEl1')!.textContent = `${e1Info?.icon || ''} ${e1Info?.name || e1}`;
  document.getElementById('sakugaHero2')!.textContent = h2.toUpperCase();
  document.getElementById('sakugaEl2')!.textContent = `${e2Info?.icon || ''} ${e2Info?.name || e2}`;
  document.getElementById('sakugaTitle')!.textContent = title;
  document.getElementById('sakugaLeft')!.style.borderColor = e1Info?.color || color;
  document.getElementById('sakugaRight')!.style.borderColor = e2Info?.color || color;
  ov.classList.remove('hidden');
  card.classList.remove('sakuga-active');
  void card.offsetWidth;
  card.classList.add('sakuga-active');
  setTimeout(() => ov.classList.add('hidden'), 1400);
}

function showEpisodeBanner(arc: string, title: string, sub: string) {
  const ov = document.getElementById('episodeOverlay')!;
  const card = document.getElementById('episodeCard')!;
  document.getElementById('episodeArc')!.textContent = arc;
  document.getElementById('episodeTitle')!.textContent = title;
  document.getElementById('episodeSub')!.textContent = sub;
  ov.classList.remove('hidden');
  card.classList.remove('episode-banner');
  void card.offsetWidth;
  card.classList.add('episode-banner');
  setTimeout(() => ov.classList.add('hidden'), 3650);
}

function showToast(msg: string, kind: 'info' | 'success' | 'danger' = 'info') {
  const d = document.createElement('div');
  const cols = {
    info: 'border-cyan-400/50 text-cyan-100',
    success: 'border-emerald-400/60 text-emerald-100',
    danger: 'border-rose-500/70 text-rose-100'
  };
  d.className = `aether-panel px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-center border ${cols[kind]}`;
  d.textContent = msg;
  document.getElementById('toastStack')!.appendChild(d);
  setTimeout(() => d.remove(), 3400);
}

function openCampfireSkit() {
  const skit = CAMPFIRE_SKITS[state.skitIndex % CAMPFIRE_SKITS.length];
  state.skitIndex++;
  state.activeSkit = { skit, idx: 0 };
  renderSkitLine();
  document.getElementById('skitModal')!.classList.remove('hidden');
}

function renderSkitLine() {
  const { skit, idx } = state.activeSkit;
  const ln = skit.lines[idx];
  const h = HEROES[ln.hero as HeroId];
  document.getElementById('skitHeader')!.textContent = `🔥 CAMPFIRE SKIT — ${skit.title}`;
  document.getElementById('skitStep')!.textContent = `${idx + 1} / ${skit.lines.length}`;
  const av = document.getElementById('skitAvatar')!;
  av.textContent = h.icon;
  av.style.borderColor = h.accent;
  document.getElementById('skitSpeaker')!.textContent = `${h.name} (${h.title})`;
  document.getElementById('skitLine')!.textContent = `"${ln.text}"`;
}

function closeSkit() {
  document.getElementById('skitModal')!.classList.add('hidden');
  const me = state.players[net.localId];
  if (me && state.activeSkit) {
    me.buffAtk = 45;
    me.buffSpd = 45;
    me.shield += 60;
    showToast('Campfire Skit Complete! ' + state.activeSkit.skit.buff, 'success');
  }
  state.activeSkit = null;
}

document.getElementById('btnSkitNext')!.onclick = () => {
  if (!state.activeSkit) return;
  state.activeSkit.idx++;
  if (state.activeSkit.idx >= state.activeSkit.skit.lines.length) closeSkit();
  else renderSkitLine();
};
document.getElementById('btnSkitSkip')!.onclick = closeSkit;

function toggleModal(id: string) {
  const el = document.getElementById(id)!;
  const open = el.classList.contains('hidden');
  el.classList.toggle('hidden');

  if (open && id === 'mapModal') {
    const fc = document.getElementById('fullMapCanvas') as HTMLCanvasElement;
    drawMinimap(fc.getContext('2d')!, fc.width, fc.height, state.players, state.enemies, net.localId, defeatedCount());
    drawMinimap(fc.getContext('2d')!, fc.width, fc.height, state.players, state.enemies, net.localId, defeatedCount(), state.chunkManager);
  }
  if (open && id === 'journalModal') {
    refreshLoreLogsUI();
  }
  if (open && id === 'coreInventoryModal') {
    refreshCoreInventoryUI();
  }
  if (open && id === 'settingsModal') {
    refreshSettingsUI();
  }
}

function refreshLoreLogsUI() {
  const curSave = loadGameSave();
  document.getElementById('loreLogsList')!.innerHTML = LORE_LOGS.map(log => {
    const isUnlocked = curSave.unlockedLoreLogs.includes(log.id);
    return `<div class="p-2.5 rounded-xl ${isUnlocked ? 'bg-slate-900/90 border border-cyan-400/35' : 'bg-slate-950/60 border border-white/5 opacity-60'}">
      <div class="flex justify-between items-center mb-1">
        <span class="font-bold text-amber-200">${log.title}</span>
        <span class="text-[10px] text-cyan-300">${isUnlocked ? log.date : 'LOCKED'}</span>
      </div>
      <p class="text-[11px] text-slate-300 mb-1">${isUnlocked ? log.snippet : 'Defeat the Realm Warden or discover ancient relics to decrypt this record.'}</p>
      ${isUnlocked ? `<div class="text-[10px] text-slate-400 border-t border-white/10 pt-1 leading-relaxed">${log.content}</div>` : ''}
    </div>`;
  }).join('');

  document.getElementById('wardenList')!.innerHTML = REALMS.map(rm => {
    const done = !!curSave.defeatedWardens[rm.id];
    return `<div class="flex justify-between p-2 rounded-lg bg-slate-950/60 border border-white/10">
      <span>${rm.isFinal ? '👑' : '⚔️'} <b>${rm.bossName}</b> (${rm.name} • ${rm.lvl})</span>
      <span class="${done ? 'text-emerald-400 font-bold' : 'text-slate-400'}">${done ? '✓ SEAL BROKEN' : rm.isFinal && defeatedCount() < 3 ? 'Locked (3 Seals)' : 'Active'}</span>
    </div>`;
  }).join('');
}

function setupInventoryModalTabs() {
  const tabs = [
    { btn: 'tabBtnWeapons', pane: 'tabContentWeapons' },
    { btn: 'tabBtnRelics', pane: 'tabContentRelics' },
    { btn: 'tabBtnAlchemy', pane: 'tabContentAlchemy' },
    { btn: 'tabBtnCores', pane: 'tabContentCores' }
  ];
  tabs.forEach(t => {
    const b = document.getElementById(t.btn);
    if (b) {
      b.onclick = () => {
        tabs.forEach(o => {
          document.getElementById(o.pane)?.classList.add('hidden');
          const ob = document.getElementById(o.btn);
          if (ob) {
            ob.className = 'tab-btn px-3 py-1.5 rounded-lg bg-slate-900 text-slate-400 hover:text-slate-200 border border-transparent transition flex items-center gap-1.5';
          }
        });
        document.getElementById(t.pane)?.classList.remove('hidden');
        b.className = 'tab-btn px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-200 border border-cyan-400/50 flex items-center gap-1.5 transition';
      };
    }
  });
}

function refreshCoreInventoryUI() {
  const me = state.players[net.localId];
  if (!me) return;
  const curSave = loadGameSave();

  // Tab 1: Weapons & Forge
  const weapon = DATASET_WEAPONS.find(w => w.hero === me.heroId) || DATASET_WEAPONS[0];
  const weaponLevel = curSave.weaponUpgrades[me.heroId] || 0;
  const atkMultiplier = 1 + (weaponLevel * UPGRADE_CURVE.damageBonusPerLevelPct) / 100;
  const currentAtk = Math.round(weapon.baseAtk * atkMultiplier);

  const heroIconEl = document.getElementById('weaponHeroIcon');
  if (heroIconEl) heroIconEl.textContent = HEROES[me.heroId].icon;
  const wNameEl = document.getElementById('weaponName');
  if (wNameEl) wNameEl.textContent = weapon.name;
  const wTypeEl = document.getElementById('weaponType');
  if (wTypeEl) wTypeEl.textContent = `${weapon.rarity.toUpperCase()} • Rank +${weaponLevel}`;
  const wAtkEl = document.getElementById('weaponAtkStat');
  if (wAtkEl) wAtkEl.textContent = `${currentAtk} ATK`;
  const wDescEl = document.getElementById('weaponTraitDesc');
  if (wDescEl) wDescEl.textContent = weapon.passive;
  const wBadgeEl = document.getElementById('weaponUpgradeTierBadge');
  if (wBadgeEl) wBadgeEl.textContent = `Tier ${weaponLevel} / 10`;

  const req = InventoryManager.getUpgradeRequirements(weaponLevel);
  const userMatCount = me.materials[req.material] || 0;
  const userTears = me.materials['aether_shard'] || 0;

  const costEl = document.getElementById('upgradeCostInfo');
  const btnUp = document.getElementById('btnUpgradeWeapon') as HTMLButtonElement | null;
  if (costEl && btnUp) {
    if (weaponLevel >= 10) {
      costEl.innerHTML = `<span class="text-amber-400 font-bold">✦ MAX FORGE RANK REACHED (+10) ✦</span>`;
      btnUp.disabled = true;
    } else {
      btnUp.disabled = false;
      costEl.innerHTML = `
        <div class="flex justify-between"><span>Required Materials:</span><span class="${userMatCount >= req.materialCount ? 'text-emerald-300 font-bold' : 'text-rose-400 font-bold'}">${req.material.replace(/_/g, ' ').toUpperCase()}: ${userMatCount}/${req.materialCount}</span></div>
        <div class="flex justify-between"><span>Aether Shards / Soul Dust:</span><span class="${userTears >= req.soulTears ? 'text-cyan-300 font-bold' : 'text-rose-400 font-bold'}">${userTears}/${req.soulTears}</span></div>
      `;
    }

    btnUp.onclick = () => {
      const res = InventoryManager.upgradeWeapon(me, userTears);
      if (res.success) {
        showToast(res.message, 'success');
        Sound.play('shrine');
        refreshCoreInventoryUI();
        updateHUD();
      } else {
        showToast(res.message, 'danger');
      }
    };
  }

  // Tab 2: Relics (4 Slots Active)
  const activeSlotsGrid = document.getElementById('relicActiveSlotsGrid');
  if (activeSlotsGrid) {
    activeSlotsGrid.innerHTML = [0, 1, 2, 3].map(slotIdx => {
      const relId = me.equippedRelics[slotIdx];
      const rel = ALL_RELICS.find(r => r.id === relId);
      if (rel) {
        return `
          <div class="p-2.5 rounded-xl bg-slate-900 border border-amber-400/60 flex flex-col justify-between text-center relative">
            <span class="text-xl">${rel.icon}</span>
            <span class="font-bold text-[11px] text-amber-200 truncate">${rel.name}</span>
            <span class="text-[9px] text-cyan-300 truncate">${rel.realmId.toUpperCase()}</span>
            <button data-relic-id="${rel.id}" class="btn-unequip-relic mt-1.5 px-2 py-0.5 rounded bg-rose-950/60 hover:bg-rose-900 border border-rose-500/40 text-[9px] text-rose-300 transition">Unequip</button>
          </div>
        `;
      }
      return `
        <div class="p-2.5 rounded-xl bg-slate-950/60 border border-dashed border-slate-700 flex flex-col items-center justify-center text-slate-500 text-center min-h-[90px]">
          <span class="text-base">🛡️</span>
          <span class="text-[10px] mt-1">Slot ${slotIdx + 1} Empty</span>
        </div>
      `;
    }).join('');

    activeSlotsGrid.querySelectorAll<HTMLButtonElement>('.btn-unequip-relic').forEach(btn => {
      btn.onclick = () => {
        const relId = btn.dataset.relicId || '';
        InventoryManager.unequipRelic(me, relId);
        showToast('Relic unequipped.', 'info');
        refreshCoreInventoryUI();
        updateHUD();
      };
    });
  }

  const vaultGrid = document.getElementById('relicVaultGrid');
  if (vaultGrid) {
    vaultGrid.innerHTML = ALL_RELICS.map(r => {
      const isEquipped = me.equippedRelics.includes(r.id);
      return `
        <div class="p-2.5 rounded-xl bg-slate-900/80 border ${isEquipped ? 'border-amber-400/60' : 'border-cyan-400/25'} flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-1">
              <span class="font-bold text-amber-200">${r.icon} ${r.name}</span>
              <span class="text-[9px] uppercase tracking-wider text-cyan-300 bg-cyan-950/60 px-1.5 py-0.5 rounded">${r.realmId}</span>
            </div>
            <div class="text-[10px] text-slate-300 leading-snug mb-2">${r.description}</div>
          </div>
          <div>
            ${isEquipped
              ? '<span class="text-[10px] text-emerald-400 font-bold">✓ EQUIPPED</span>'
              : `<button data-relic="${r.id}" class="btn-equip-relic w-full py-1 rounded bg-cyan-900/60 hover:bg-cyan-800 border border-cyan-400/50 text-[10px] text-cyan-100 font-bold transition">Equip Relic</button>`
            }
          </div>
        </div>
      `;
    }).join('');

    vaultGrid.querySelectorAll<HTMLButtonElement>('.btn-equip-relic').forEach(btn => {
      btn.onclick = () => {
        const relId = btn.dataset.relic!;
        InventoryManager.equipRelic(me, relId);
        showToast(`Equipped ${ALL_RELICS.find(r => r.id === relId)?.name}!`, 'success');
        Sound.play('shrine');
        refreshCoreInventoryUI();
        updateHUD();
      };
    });
  }

  // Tab 3: Tinker's Alchemy
  const materials = me.materials || {};
  const matGrid = document.getElementById('materialsGrid');
  if (matGrid) {
    matGrid.innerHTML = Object.entries(materials).map(([mat, count]) => `
      <div class="p-2 rounded-lg bg-slate-950/70 border border-white/10 flex justify-between items-center">
        <span class="text-slate-300 capitalize">${mat.replace(/_/g, ' ')}</span>
        <span class="font-bold text-amber-300 font-mono">${count}</span>
      </div>
    `).join('');
  }

  const alchList = document.getElementById('alchemyRecipesList');
  if (alchList) {
    alchList.innerHTML = DATASET_RECIPES.map(rec => {
      const canCraft = rec.ingredients.every(ing => (materials[ing.id] || 0) >= ing.qty);
      const ownedCount = me.inventoryItems?.[rec.id] || 0;
      return `
        <div class="p-3 rounded-xl bg-slate-900/80 border ${canCraft ? 'border-teal-400/50' : 'border-white/10'} flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div class="flex-1">
            <div class="flex items-center gap-2 mb-1">
              <span class="font-bold text-teal-200">${rec.name}</span>
              <span class="text-[10px] text-slate-400 bg-slate-950 px-2 py-0.5 rounded">Owned: ${ownedCount}</span>
            </div>
            <div class="text-[11px] text-slate-300 mb-1.5">${rec.effect}</div>
            <div class="text-[10px] text-slate-400 flex flex-wrap gap-2">
              ${rec.ingredients.map(ing => `<span class="${(materials[ing.id] || 0) >= ing.qty ? 'text-emerald-400' : 'text-rose-400'}">${ing.qty}x ${ing.id.replace(/_/g, ' ')} (${materials[ing.id] || 0})</span>`).join(' • ')}
            </div>
          </div>
          <button data-recipe="${rec.id}" class="btn-craft-recipe px-4 py-2 rounded-xl text-xs font-bold font-anime tracking-wider ${canCraft ? 'bg-teal-600 hover:bg-teal-500 text-white' : 'bg-slate-800 text-slate-500 cursor-not-allowed'} transition shrink-0">
            CRAFT
          </button>
        </div>
      `;
    }).join('');

    alchList.querySelectorAll<HTMLButtonElement>('.btn-craft-recipe').forEach(btn => {
      btn.onclick = () => {
        const recId = btn.dataset.recipe!;
        const res = InventoryManager.craftItem(me, recId);
        if (res.success) {
          showToast(res.message, 'success');
          Sound.play('shrine');
          refreshCoreInventoryUI();
          updateHUD();
        } else {
          showToast(res.message, 'danger');
        }
      };
    });
  }

  // Tab 4: Soul Cores
  const coreGrid = document.getElementById('coreInventoryGrid');
  if (coreGrid) {
    coreGrid.innerHTML = BASE_SOUL_CORES.map(core => {
      const isEquipped = me.equippedCores.some(c => c && c.id === core.id);
      const el = ELEMENTS[core.element];
      return `<div class="p-3 rounded-xl bg-slate-900/90 border ${isEquipped ? 'border-amber-400' : 'border-cyan-400/30'} flex flex-col justify-between">
        <div>
          <div class="flex justify-between items-center mb-1">
            <span class="font-bold text-slate-100">${core.icon} ${core.name}</span>
            <span class="text-[10px] px-1.5 py-0.5 rounded bg-white/10" style="color: ${el.color}">${el.name}</span>
          </div>
          <div class="text-[10px] text-slate-400 mb-2">${core.passiveDesc}</div>
        </div>
        <div class="text-[10px] font-semibold text-amber-300">
          ${isEquipped ? '✓ EQUIPPED IN 3-SLOT BELT' : 'AVAILABLE IN INVENTORY'}
        </div>
      </div>`;
    }).join('');
  }
}

function refreshSettingsUI() {
  const im = InputManager.get();
  const listEl = document.getElementById('keybindsList');
  if (!listEl) return;

  const categories: Record<string, [ActionName, any][]> = {};
  for (const [action, def] of Object.entries(im.keybinds) as [ActionName, any][]) {
    const cat = def.category || 'General';
    if (!categories[cat]) categories[cat] = [];
    categories[cat].push([action, def]);
  }

  let html = '';
  for (const [cat, binds] of Object.entries(categories)) {
    html += `<div class="p-3 rounded-xl bg-slate-900/80 border border-slate-700/60 mb-3">
      <div class="text-[11px] uppercase tracking-wider text-amber-300 font-bold mb-2 pb-1 border-b border-white/10">${cat} Controls</div>
      <div class="space-y-2">`;
    for (const [action, def] of binds) {
      const isCapturingPri = im.capturingAction?.action === action && im.capturingAction.slot === 'primary';
      const isCapturingSec = im.capturingAction?.action === action && im.capturingAction.slot === 'secondary';

      const priText = isCapturingPri ? '⚠️ PRESS KEY' : def.primary ? im.getKeyDisplayLabel(action) : 'None';
      const secText = isCapturingSec ? '⚠️ PRESS KEY' : def.secondary ? def.secondary.replace('Key', '') : 'None';

      html += `<div class="flex items-center justify-between text-xs">
        <span class="text-slate-200 font-medium">${def.label}</span>
        <div class="flex items-center gap-2">
          <button data-action="${action}" data-slot="primary" class="rebind-btn px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border ${isCapturingPri ? 'border-amber-400 bg-amber-950/60 text-amber-200 animate-pulse' : 'border-cyan-400/30 text-cyan-200'} font-mono min-w-[70px] text-center transition">
            ${priText}
          </button>
          <button data-action="${action}" data-slot="secondary" class="rebind-btn px-2 py-1 rounded bg-slate-800/60 hover:bg-slate-700 border ${isCapturingSec ? 'border-amber-400 bg-amber-950/60 text-amber-200 animate-pulse' : 'border-slate-600 text-slate-400'} font-mono min-w-[50px] text-center text-[10px] transition">
            ${secText}
          </button>
        </div>
      </div>`;
    }
    html += `</div></div>`;
  }

  listEl.innerHTML = html;

  listEl.querySelectorAll<HTMLButtonElement>('.rebind-btn').forEach(btn => {
    btn.onclick = () => {
      const act = btn.dataset.action as ActionName;
      const slot = btn.dataset.slot as 'primary' | 'secondary';
      im.startCapture(act, slot, () => {
        refreshSettingsUI();
        showToast(`Rebound ${im.keybinds[act].label}!`, 'success');
      });
      refreshSettingsUI();
    };
  });

  const sliderScale = document.getElementById('sliderHudScale') as HTMLInputElement;
  const sliderTouch = document.getElementById('sliderTouchOpacity') as HTMLInputElement;
  const chkAim = document.getElementById('chkAutoAim') as HTMLInputElement;
  const chkLeft = document.getElementById('chkLeftHanded') as HTMLInputElement;

  if (sliderScale) {
    sliderScale.value = String(im.settings.hudScale);
    document.getElementById('valHudScale')!.textContent = `${Math.round(im.settings.hudScale * 100)}%`;
  }
  if (sliderTouch) {
    sliderTouch.value = String(im.settings.mobileButtonOpacity);
    document.getElementById('valTouchOpacity')!.textContent = `${Math.round(im.settings.mobileButtonOpacity * 100)}%`;
  }
  if (chkAim) chkAim.checked = im.settings.mobileAutoAim;
  if (chkLeft) chkLeft.checked = im.settings.mobileLeftHandedMode;

  const audioMgr = AudioManager.get();
  const sMaster = document.getElementById('sliderMasterVol') as HTMLInputElement;
  const sMusic = document.getElementById('sliderMusicVol') as HTMLInputElement;
  const sSfx = document.getElementById('sliderSfxVol') as HTMLInputElement;
  const sVoice = document.getElementById('sliderVoiceVol') as HTMLInputElement;

  if (sMaster) {
    sMaster.value = String(audioMgr.settings.master);
    document.getElementById('valMasterVol')!.textContent = `${Math.round(audioMgr.settings.master * 100)}%`;
  }
  if (sMusic) {
    sMusic.value = String(audioMgr.settings.music);
    document.getElementById('valMusicVol')!.textContent = `${Math.round(audioMgr.settings.music * 100)}%`;
  }
  if (sSfx) {
    sSfx.value = String(audioMgr.settings.sfx);
    document.getElementById('valSfxVol')!.textContent = `${Math.round(audioMgr.settings.sfx * 100)}%`;
  }
  if (sVoice) {
    sVoice.value = String(audioMgr.settings.voice);
    document.getElementById('valVoiceVol')!.textContent = `${Math.round(audioMgr.settings.voice * 100)}%`;
  }
}

function updateCoreSlotUI(player: Player) {
  [0, 1, 2].forEach(slot => {
    const btn = document.getElementById(`btnCoreSlot${slot}`)!;
    const core = player.equippedCores[slot];
    if (core) {
      document.getElementById(`slot${slot}Icon`)!.textContent = core.icon;
      document.getElementById(`slot${slot}Name`)!.textContent = ELEMENTS[core.element]?.name || core.name;
    }
    if (player.activeCoreIndex === slot) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

function updatePartyUI() {
  const ps = Object.values(state.players);
  document.getElementById('netModeLabel')!.textContent = `Guild Starfall (${ps.length}/6)`;
  document.getElementById('partyList')!.innerHTML = ps
    .map(p => {
      const h = HEROES[p.heroId];
      return `<div class="flex justify-between"><span>${h.icon} ${p.name}</span><span class="${p.dead ? 'text-rose-400' : 'text-emerald-300'}">${p.dead ? 'FRACTURED' : Math.round((p.hp / p.maxHp) * 100) + '%'}</span></div>`;
    })
    .join('');
}

function updateHUD() {
  const me = state.players[net.localId];
  if (!me) return;
  const h = HEROES[me.heroId];

  document.getElementById('hudHeroIcon')!.textContent = h.icon;
  document.getElementById('hudHeroName')!.textContent = me.name;
  document.getElementById('hudHeroSub')!.textContent = `Lv. ${me.level} • ${h.title}`;
  document.getElementById('hudSealsCount')!.textContent = `${defeatedCount()}/6`;
  document.getElementById('hudHpBar')!.style.width = `${Math.max(0, (me.hp / me.maxHp) * 100)}%`;
  document.getElementById('hudHpText')!.textContent = `${Math.round(me.hp)} / ${me.maxHp}`;
  document.getElementById('hudMpBar')!.style.width = `${Math.max(0, (me.mp / me.maxMp) * 100)}%`;
  document.getElementById('hudMpText')!.textContent = `${Math.round(me.mp)} / ${me.maxMp}`;

  // Soul Gems
  const gems = document.getElementById('soulGemsRow')!;
  if (gems.dataset.val !== String(me.soulIntegrity)) {
    gems.dataset.val = String(me.soulIntegrity);
    gems.innerHTML = Array.from(
      { length: 6 },
      (_, i) => `<div class="soul-gem ${i < me.soulIntegrity ? '' : 'fractured'}"></div>`
    ).join('');
  }

  document.getElementById('calamityPct')!.textContent = `${Math.round(state.calamity)}%`;
  document.getElementById('calamityBar')!.style.width = `${state.calamity}%`;

  const setCd = (id: string, v: number) => {
    const el = document.getElementById(id)!;
    if (v > 0.05) {
      el.classList.remove('hidden');
      el.classList.add('flex');
      el.textContent = v.toFixed(1);
    } else {
      el.classList.add('hidden');
      el.classList.remove('flex');
    }
  };
  setCd('cdDash', me.cdDash);
  setCd('cdSkill', me.cdSkill);
  setCd('cdUlt', me.cdUlt);

  // Active Boss HUD & Unique Mechanics Bar
  let boss: Enemy | null = null;
  for (const e of state.enemies) {
    if (!e.dead && e.isBoss && Math.hypot(e.x - me.x, e.y - me.y) < 650) {
      boss = e;
      break;
    }
  }

  const bh = document.getElementById('bossHud')!;
  const mechRow = document.getElementById('bossMechanicRow')!;
  const mechLabel = document.getElementById('bossMechanicLabel')!;
  const mechBar = document.getElementById('bossMechanicBar')!;

  if (boss) {
    bh.classList.remove('hidden');
    document.getElementById('bossNameText')!.textContent = `${boss.name}, ${boss.subtitle}`;
    document.getElementById('bossMetaText')!.textContent =
      boss.phase === 2 ? 'PHASE II: ENRAGED' : boss.primedEl ? `PRIMED: ${boss.primedEl.toUpperCase()}` : '';
    document.getElementById('bossHpBar')!.style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
    document.getElementById('bossHpNum')!.textContent = `${Math.round(boss.hp)} / ${boss.maxHp}`;

    // Sylvanus Vine Shield
    if (boss.sylvanusVineArmor && boss.sylvanusVineArmor.active) {
      mechRow.classList.remove('hidden');
      mechLabel.textContent = '🌿 Vine Armor (Pyre Weakness):';
      mechBar.style.backgroundColor = '#22c55e';
      mechBar.style.width = `${(boss.sylvanusVineArmor.currentArmor / boss.sylvanusVineArmor.maxArmor) * 100}%`;
    }
    // Ignis Aerial State
    else if (boss.ignisAerial && boss.ignisAerial.state !== 'ground') {
      mechRow.classList.remove('hidden');
      mechLabel.textContent = `🦅 Flight State: ${boss.ignisAerial.state.toUpperCase()}`;
      mechBar.style.backgroundColor = '#f97316';
      mechBar.style.width = '100%';
    }
    // Chronos Temporal Anchors
    else if (boss.chronosAnchors) {
      const active = boss.chronosAnchors.filter(a => a.active).length;
      mechRow.classList.remove('hidden');
      mechLabel.textContent = `⏳ Temporal Anchors Active: ${active}/4`;
      mechBar.style.backgroundColor = '#fbbf24';
      mechBar.style.width = `${(active / 4) * 100}%`;
    } else {
      mechRow.classList.add('hidden');
    }
  } else {
    bh.classList.add('hidden');
  }

  // Shrine Prompt
  const nearShrine = state.shrines.find(sh => Math.hypot(sh.x - me.x, sh.y - me.y) < 88);
  document.getElementById('interactPrompt')!.classList.toggle('hidden', !nearShrine);

  // Parry cooldown & Flask Count in Desktop Bar
  setCd('cdParry', me.parryRecoveryTimer || 0);
  const badgeFlask = document.getElementById('badgeFlaskCount');
  if (badgeFlask) {
    badgeFlask.textContent = String(me.inventoryItems?.['item_aether_flask'] || 0);
  }

  // Mobile glowing PARRY button: pulses gold on amber parryable telegraphs
  const tBtnParry = document.getElementById('tBtnParry');
  if (tBtnParry) {
    const hasAmber = state.enemies.some(e => !e.dead && e.telegraphTimer > 0 && e.currentTelegraph === 'parryable_gold' && Math.hypot(e.x - me.x, e.y - me.y) < 220);
    if (hasAmber) {
      tBtnParry.classList.add('animate-pulse', 'border-amber-300', 'shadow-[0_0_20px_#f59e0b]');
    } else {
      tBtnParry.classList.remove('animate-pulse', 'border-amber-300', 'shadow-[0_0_20px_#f59e0b]');
    }
  }
}

function refreshSavePreviewUI() {
  const curSave = loadGameSave();
  const heroLevel = curSave.heroLevels[state.selectedHero]?.level || 1;
  const heroName = HEROES[state.selectedHero]?.name || 'Kaelen';
  const sealCount = Object.keys(curSave.defeatedWardens || {}).length;

  const prevEl = document.getElementById('saveHeroPreview');
  if (prevEl) prevEl.textContent = `Level ${heroLevel} • ${heroName}`;
  const sealsEl = document.getElementById('saveSealsPreview');
  if (sealsEl) sealsEl.textContent = `${sealCount}/6 Wardens`;
}

function renderHeroCards() {
  const grid = document.getElementById('heroGrid')!;
  grid.innerHTML = '';
  Object.values(HEROES).forEach(h => {
    const el = ELEMENTS[h.element];
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `hero-card rounded-xl p-3 text-left ${state.selectedHero === h.id ? 'selected' : ''}`;
    card.innerHTML = `
      <div class="flex items-center justify-between mb-1">
        <span class="font-anime text-sm font-bold text-amber-200">${h.icon} ${h.name}</span>
        <span class="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-cyan-200">${el.icon} ${el.name}</span>
      </div>
      <div class="text-[11px] font-semibold text-sky-300 mb-1">${h.title}</div>
      <p class="text-[11px] text-slate-400 leading-snug mb-1.5">${h.desc}</p>
      <div class="text-[10px] text-amber-300/90 font-semibold">Q: ${h.skillName} • E: ${h.ultName}</div>
    `;
    card.onclick = () => {
      state.selectedHero = h.id;
      renderHeroCards();
      refreshSavePreviewUI();
    };
    grid.appendChild(card);
  });
  refreshSavePreviewUI();
}

function startGame(mode: 'solo' | 'host' | 'client') {
  const customName = (document.getElementById('playerNameInput') as HTMLInputElement).value.trim();
  Sound.init();
  Sound.playRealmMusic(state.chunkManager.currentRealmId);
  const world = buildAetheriaWorld();
  state.shrines = world.shrines;
  state.props = world.props;
  state.enemies = world.enemies;

  // Add Oakhaven Courtyard Safe Shrine so environmental hazards never trigger in town
  if (!state.shrines.some(s => s.id === 'shrine_oakhaven')) {
    state.shrines.unshift({
      id: 'shrine_oakhaven',
      name: 'Oakhaven Bastion Shrine',
      realmId: 'verdant',
      x: 420,
      y: 840,
      radius: 32
    });
  }

  state.players = {};
  state.players[net.localId] = createPlayerInstance(
    net.localId,
    customName || HEROES[state.selectedHero].name,
    state.selectedHero,
    420,
    900
  );
  const me = state.players[net.localId];
  me.hp = me.maxHp;
  me.dead = false;
  me.soulIntegrity = 6;
  me.lastShrine = { x: 420, y: 900 };
  state.camera.x = me.x - window.innerWidth / 2;
  state.camera.y = me.y - window.innerHeight / 2;
  state.started = true;
  net.mode = mode;

  document.getElementById('lobbyOverlay')!.classList.add('hidden');
  document.getElementById('hudOverlay')!.classList.remove('hidden');
  if (touchMode) document.getElementById('touchControls')!.classList.remove('hidden');

  InputManager.get().activateGameplayFocus(canvas);

  updateCoreSlotUI(state.players[net.localId]);
  updatePartyUI();
  showEpisodeBanner('ARC I — EPISODE 01', 'THE SKY THAT FORGOT HOW TO FALL', 'VERDANT REACH • LVL 1–15');
}

// =========================================================================
// LOBBY & BUTTON EVENT BINDINGS
// =========================================================================
document.getElementById('btnStartSolo')!.onclick = () => startGame('solo');

// Title Screen Profile & Save Management
const btnContinue = document.getElementById('btnContinueJourney');
if (btnContinue) {
  btnContinue.onclick = () => startGame('solo');
}

const btnNew = document.getElementById('btnNewGame');
if (btnNew) {
  btnNew.onclick = () => {
    if (confirm('Reset your journey and restore a clean slate?')) {
      resetGameSave();
      showToast('Save reset. Fresh journey ready!', 'info');
      renderHeroCards();
      refreshSavePreviewUI();
    }
  };
}

const btnExport = document.getElementById('btnExportSave');
if (btnExport) {
  btnExport.onclick = () => {
    const jsonStr = exportSaveAsJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aetheria_save_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('💾 Save exported successfully!', 'success');
  };
}

const inputImport = document.getElementById('inputImportSave') as HTMLInputElement | null;
if (inputImport) {
  inputImport.onchange = () => {
    const file = inputImport.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        if (text && importSaveFromJson(text)) {
          showToast('📥 Save imported successfully!', 'success');
          renderHeroCards();
          refreshSavePreviewUI();
        } else {
          showToast('Failed to import save JSON.', 'danger');
        }
      };
      reader.readAsText(file);
    }
  };
}

// Quick Flask Desktop Slot
const slotFlask = document.getElementById('slotFlask');
if (slotFlask) {
  slotFlask.onclick = () => {
    const me = state.players[net.localId];
    if (me) {
      const res = InventoryManager.useQuickItem(me, 'item_aether_flask');
      showToast(res.message, res.success ? 'success' : 'info');
      if (res.success) Sound.play('shrine');
      updateHUD();
    }
  };
}

setupInventoryModalTabs();

// 1. Host Global Online Spire via PeerJS WebRTC (Free, zero-server)
const btnHostGlobal = document.getElementById('btnHostGlobal');
if (btnHostGlobal) {
  btnHostGlobal.onclick = () => {
    const st = document.getElementById('lobbyStatus')!;
    st.textContent = 'Opening Global Online Spire via PeerJS WebRTC...';
    const name = (document.getElementById('playerNameInput') as HTMLInputElement).value.trim();

    net.hostGlobal(
      name,
      state.selectedHero,
      (code) => {
        startGame('host');
        showToast(`✦ Global Spire Open! Room Code: ${code} ✦`, 'success');
        document.getElementById('btnCopyInvite')?.classList.remove('hidden');
      },
      (err) => {
        st.textContent = err;
      }
    );
  };
}

// 2. Host Local Wi-Fi LAN Spire via Socket.io
document.getElementById('btnHostCoop')!.onclick = () => {
  const st = document.getElementById('lobbyStatus')!;
  st.textContent = 'Opening LAN Spire on local port 3000...';
  const name = (document.getElementById('playerNameInput') as HTMLInputElement).value.trim();

  net.hostLan(
    name,
    state.selectedHero,
    (code) => {
      startGame('host');
      showToast(`LAN Spire Open! Code: ${code}`, 'success');
      document.getElementById('btnShowQr')!.classList.remove('hidden');
      document.getElementById('btnCopyInvite')?.classList.remove('hidden');

      if (state.lanInfo) {
        (document.getElementById('qrImage') as HTMLImageElement).src = state.lanInfo.qrDataUrl;
        document.getElementById('qrServerUrl')!.textContent = state.lanInfo.serverUrl;
        document.getElementById('qrRoomCode')!.textContent = code;
        document.getElementById('qrModal')!.classList.remove('hidden');
      }
    },
    (err) => {
      st.textContent = err;
    }
  );
};

// 3. Join Spire by 4-Digit Code (checks LAN first, then Global Online P2P)
document.getElementById('btnJoinCoop')!.onclick = () => {
  const st = document.getElementById('lobbyStatus')!;
  const code = (document.getElementById('joinCodeInput') as HTMLInputElement).value.trim();
  const name = (document.getElementById('playerNameInput') as HTMLInputElement).value.trim();

  if (!code) {
    st.textContent = 'Please enter a 4-digit Spire Code.';
    return;
  }

  st.textContent = `Connecting to Spire ${code}...`;
  net.joinSpire(
    code,
    name,
    state.selectedHero,
    'auto',
    () => {
      startGame('client');
      showToast(`Joined Spire ${code}!`, 'success');
      document.getElementById('btnCopyInvite')?.classList.remove('hidden');
    },
    (err) => {
      st.textContent = err;
    }
  );
};

// 4. 1-Click Shareable Invite Link button in HUD
const btnCopyInvite = document.getElementById('btnCopyInvite');
if (btnCopyInvite) {
  btnCopyInvite.onclick = () => {
    const link = net.getInviteLink();
    navigator.clipboard?.writeText(link).then(() => {
      showToast('📋 1-Click Invite Link copied to clipboard! Send to friends.', 'success');
    }).catch(() => {
      prompt('Share this 1-click invite link:', link);
    });
  };
}

// 5. Detect 1-Click Invite in URL (?join=4821&net=p2p) on page load
const urlParams = new URLSearchParams(window.location.search);
const inviteCode = urlParams.get('join');
if (inviteCode) {
  const codeClean = inviteCode.trim();
  const inputEl = document.getElementById('joinCodeInput') as HTMLInputElement;
  if (inputEl) inputEl.value = codeClean;

  const banner = document.getElementById('inviteBanner');
  const codeSpan = document.getElementById('inviteBannerCode');
  if (banner && codeSpan) {
    codeSpan.textContent = codeClean;
    banner.classList.remove('hidden');
  }

  const btnAutoJoin = document.getElementById('btnAutoJoinInvite');
  if (btnAutoJoin) {
    btnAutoJoin.onclick = () => {
      const name = (document.getElementById('playerNameInput') as HTMLInputElement).value.trim();
      net.joinSpire(
        codeClean,
        name,
        state.selectedHero,
        urlParams.get('net') === 'p2p' ? 'p2p' : 'auto',
        () => {
          startGame('client');
          showToast(`Joined Friend's Spire ${codeClean}!`, 'success');
        },
        (err) => {
          showToast(`Could not join Spire: ${err}`, 'danger');
        }
      );
    };
  }
}

document.getElementById('btnShowQr')!.onclick = () => {
  if (state.lanInfo && net.roomCode) {
    (document.getElementById('qrImage') as HTMLImageElement).src = state.lanInfo.qrDataUrl;
    document.getElementById('qrServerUrl')!.textContent = state.lanInfo.serverUrl;
    document.getElementById('qrRoomCode')!.textContent = net.roomCode;
    document.getElementById('qrModal')!.classList.remove('hidden');
  }
};
document.getElementById('btnCloseQr')!.onclick = () => {
  document.getElementById('qrModal')!.classList.add('hidden');
};

document.getElementById('btnInteract')!.onclick = () => triggerLocalAction('interact');
document.getElementById('btnMap')!.onclick = () => toggleModal('mapModal');
document.getElementById('minimapCanvas')!.onclick = () => toggleModal('mapModal');
document.getElementById('closeMapModal')!.onclick = () => toggleModal('mapModal');
document.getElementById('btnJournal')!.onclick = () => toggleModal('journalModal');
document.getElementById('closeJournalModal')!.onclick = () => toggleModal('journalModal');
document.getElementById('btnCoreInventory')!.onclick = () => toggleModal('coreInventoryModal');
document.getElementById('closeCoreInventoryModal')!.onclick = () => toggleModal('coreInventoryModal');

document.getElementById('btnSummonGuild')!.onclick = () => {
  if (net.mode === 'client') {
    showToast('Only Host or Solo can summon the Starfall AI Guild.', 'info');
    return;
  }
  state.aiGuildActive = !state.aiGuildActive;
  if (state.aiGuildActive) {
    const me = state.players[net.localId];
    const others = (Object.keys(HEROES) as HeroId[]).filter(k => k !== me.heroId);
    others.forEach((hid, idx) => {
      const a = ((Math.PI * 2) / others.length) * idx;
      state.players['ai_' + hid] = createPlayerInstance(
        'ai_' + hid,
        HEROES[hid].name,
        hid,
        me.x + Math.cos(a) * 70,
        me.y + Math.sin(a) * 70,
        true
      );
    });
    showToast('Starfall AI Guild (6/6 Heroes) assembled! Switch cores to trigger Link Arts!', 'success');
  } else {
    Object.keys(state.players).forEach(id => {
      if (state.players[id].isAI) delete state.players[id];
    });
    showToast('Starfall AI allies dismissed.', 'info');
  }
  updatePartyUI();
};

document.getElementById('btnAudio')!.onclick = () => {
  Sound.enabled = !Sound.enabled;
  document.getElementById('btnAudio')!.textContent = Sound.enabled ? '🔊' : '🔇';
};

document.getElementById('btnTouch')!.onclick = () => {
  touchMode = !touchMode;
  document.getElementById('touchControls')!.classList.toggle('hidden', !touchMode);
};

document.getElementById('btnMount')?.addEventListener('click', () => {
  const me = state.players[net.localId];
  if (me) toggleMount(me);
});

document.getElementById('btnPing')?.addEventListener('click', () => {
  dropTacticalPing();
});

document.getElementById('btnBeacon')?.addEventListener('click', () => {
  dropRallyBeacon();
});

document.getElementById('btnOverdrive')?.addEventListener('click', () => {
  triggerStarfallOverdrive();
});

document.getElementById('tBtnMount')?.addEventListener('click', () => {
  const me = state.players[net.localId];
  if (me) toggleMount(me);
});

document.getElementById('tBtnPing')?.addEventListener('click', () => {
  dropTacticalPing();
});

// =========================================================================
// SETTINGS & CONTROLS BINDINGS
// =========================================================================
document.getElementById('btnSettingsLobby')!.onclick = () => toggleModal('settingsModal');
document.getElementById('closeSettingsModal')!.onclick = () => toggleModal('settingsModal');
document.getElementById('btnSaveSettings')!.onclick = () => {
  AudioManager.get().saveSettings();
  toggleModal('settingsModal');
  showToast('Settings, Audio & Keybindings Saved!', 'success');
};
document.getElementById('btnResetKeybinds')!.onclick = () => {
  InputManager.get().resetToDefaults();
  refreshSettingsUI();
  showToast('Keybindings reset to defaults.', 'info');
};

// Audio Volume Sliders (Howler.js Integration)
const sMaster = document.getElementById('sliderMasterVol') as HTMLInputElement;
sMaster?.addEventListener('input', () => {
  const val = parseFloat(sMaster.value);
  AudioManager.get().settings.master = val;
  AudioManager.get().applyVolumes();
  document.getElementById('valMasterVol')!.textContent = `${Math.round(val * 100)}%`;
});

const sMusic = document.getElementById('sliderMusicVol') as HTMLInputElement;
sMusic?.addEventListener('input', () => {
  const val = parseFloat(sMusic.value);
  AudioManager.get().settings.music = val;
  AudioManager.get().applyVolumes();
  document.getElementById('valMusicVol')!.textContent = `${Math.round(val * 100)}%`;
});

const sSfx = document.getElementById('sliderSfxVol') as HTMLInputElement;
sSfx?.addEventListener('input', () => {
  const val = parseFloat(sSfx.value);
  AudioManager.get().settings.sfx = val;
  AudioManager.get().applyVolumes();
  document.getElementById('valSfxVol')!.textContent = `${Math.round(val * 100)}%`;
});

const sVoice = document.getElementById('sliderVoiceVol') as HTMLInputElement;
sVoice?.addEventListener('input', () => {
  const val = parseFloat(sVoice.value);
  AudioManager.get().settings.voice = val;
  AudioManager.get().applyVolumes();
  document.getElementById('valVoiceVol')!.textContent = `${Math.round(val * 100)}%`;
});

// Touch sliders & options
const sliderScale = document.getElementById('sliderHudScale') as HTMLInputElement;
sliderScale?.addEventListener('input', () => {
  const val = parseFloat(sliderScale.value);
  InputManager.get().settings.hudScale = val;
  document.getElementById('valHudScale')!.textContent = `${Math.round(val * 100)}%`;
  const hud = document.getElementById('hudOverlay');
  if (hud) hud.style.transform = `scale(${val})`;
});

const sliderTouch = document.getElementById('sliderTouchOpacity') as HTMLInputElement;
sliderTouch?.addEventListener('input', () => {
  const val = parseFloat(sliderTouch.value);
  InputManager.get().settings.mobileButtonOpacity = val;
  document.getElementById('valTouchOpacity')!.textContent = `${Math.round(val * 100)}%`;
  const tc = document.getElementById('touchControls');
  if (tc) tc.style.opacity = String(val);
});

const chkAim = document.getElementById('chkAutoAim') as HTMLInputElement;
chkAim?.addEventListener('change', () => {
  InputManager.get().settings.mobileAutoAim = chkAim.checked;
});

const chkLeft = document.getElementById('chkLeftHanded') as HTMLInputElement;
chkLeft?.addEventListener('change', () => {
  InputManager.get().settings.mobileLeftHandedMode = chkLeft.checked;
  const joy = document.getElementById('joystickZone');
  if (joy) {
    if (chkLeft.checked) {
      joy.style.left = 'auto';
      joy.style.right = '20px';
    } else {
      joy.style.left = '20px';
      joy.style.right = 'auto';
    }
  }
});

// =========================================================================
// RADIAL QUICK-WHEEL SLOTS
// =========================================================================
document.querySelectorAll<HTMLButtonElement>('.wheel-slot').forEach(btn => {
  const slotIdx = parseInt(btn.dataset.coreSlot || '0', 10);
  btn.onclick = () => {
    triggerLocalAction('swap_core', { slot: slotIdx });
    document.getElementById('radialWheelModal')?.classList.add('hidden');
    showToast(`Swapped Soul Core to Slot ${slotIdx + 1}!`, 'success');
  };
  btn.onmouseenter = () => {
    const elNames = ['GALE', 'PYRE', 'TIDE', 'TERRA', 'VOLT', 'ASTRAL'];
    const elIcons = ['🌪️', '🔥', '💧', '🪨', '⚡', '✨'];
    const cName = document.getElementById('wheelCenterName');
    const cIcon = document.getElementById('wheelCenterIcon');
    if (cName) cName.textContent = elNames[slotIdx] || 'ELEMENT';
    if (cIcon) cIcon.textContent = elIcons[slotIdx] || '✦';
  };
});

// =========================================================================
// FAST-TRAVEL MODAL & FULL MAP CLICK
// =========================================================================
let pendingWarpTarget: { id: string; name: string; worldX: number; worldY: number } | null = null;
const fullMapCanvas = document.getElementById('fullMapCanvas') as HTMLCanvasElement;
if (fullMapCanvas) {
  fullMapCanvas.addEventListener('click', (e) => {
    const rect = fullMapCanvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 24000;
    const clickY = ((e.clientY - rect.top) / rect.height) * 24000;

    let nearest: any = null;
    let minDist = 1800; // Hit radius on map
    const shrines = state.chunkManager?.shrines || [];
    for (const sh of shrines) {
      const d = Math.hypot(sh.worldX - clickX, sh.worldY - clickY);
      if (d < minDist) {
        minDist = d;
        nearest = sh;
      }
    }

    if (nearest) {
      if (nearest.unlocked || Math.hypot(nearest.worldX - 32000, nearest.worldY - 32000) < 500) {
        pendingWarpTarget = nearest;
        const nameEl = document.getElementById('fastTravelTargetName');
        if (nameEl) nameEl.textContent = `Warp to ${nearest.name || 'Aether Shrine'}?`;
        document.getElementById('fastTravelModal')?.classList.remove('hidden');
      } else {
        showToast('Shrine is still dormant! Discover and activate it first.', 'info');
      }
    }
  });
}

document.getElementById('btnCancelWarp')?.addEventListener('click', () => {
  document.getElementById('fastTravelModal')?.classList.add('hidden');
  pendingWarpTarget = null;
});

document.getElementById('btnConfirmWarp')?.addEventListener('click', () => {
  if (pendingWarpTarget) {
    const me = state.players[net.localId];
    if (me) {
      me.x = pendingWarpTarget.worldX;
      me.y = pendingWarpTarget.worldY + 40;
      state.camera.x = me.x - window.innerWidth / 2;
      state.camera.y = me.y - window.innerHeight / 2;
      showToast(`Warped to ${pendingWarpTarget.name}!`, 'success');
      Sound.play('shrine');
    }
    document.getElementById('fastTravelModal')?.classList.add('hidden');
    document.getElementById('mapModal')?.classList.add('hidden');
    pendingWarpTarget = null;
  }
});

// =========================================================================
// MAIN ANIMATION LOOP
// =========================================================================
let lastT = performance.now();
function gameLoop(now: number) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;

  if (state.started) {
    updateSimulation(dt);
    updateHUD();
  }

  renderGame({
    canvas,
    ctx,
    minimapCanvas: mmCanvas,
    mmCtx,
    camera: state.camera,
    time: state.time,
    localId: net.localId,
    players: state.players,
    enemies: state.enemies,
    projectiles: state.projectiles,
    aoeZones: state.aoeZones,
    particles: state.particles,
    floatTexts: state.floatTexts,
    pickups: state.pickups,
    shrines: state.shrines,
    props: state.props,
    defeatedWardensCount: defeatedCount(),
    chunkManager: state.chunkManager,
    questEngine: state.questEngine,
    guiltRemnants: state.guiltRemnants,
    tacticalPings: state.tacticalPings,
    rallyBeacons: state.rallyBeacons,
    roleObstacles: state.roleSystem.getObstaclesForRealm(state.chunkManager.currentRealmId),
    starfallOverdriveCharge: state.starfallOverdriveCharge,
    storyDirector: state.storyDirector
  });

  InputManager.get().postUpdate();
  net.netSync.update(dt, now);
  requestAnimationFrame(gameLoop);
}

// =========================================================================
// BOOTSTRAP
// =========================================================================
window.onload = async () => {
  renderHeroCards();

  // Non-intrusive auto-reconnection handler preserving Realm, HP, MP, and Inventory
  net.netSync.reconnect = new ReconnectionManager({
    onReconnectAttempt: async () => {
      if (net.roomCode) {
        try {
          const me = state.players[net.localId];
          await new Promise((res, rej) => {
            net.joinSpire(net.roomCode!, me?.name || 'Pilgrim', me?.heroId || 'kaelen', 'auto', () => res(true), (err) => rej(err));
          });
          return true;
        } catch {
          return false;
        }
      }
      return false;
    },
    onReconnectSuccess: () => {
      const cached = net.netSync.reconnect.getPreservedState();
      if (cached) {
        const me = state.players[net.localId];
        if (me) {
          me.hp = cached.hp;
          me.maxHp = cached.maxHp;
          me.mp = cached.mp;
          me.maxMp = cached.maxMp;
          me.level = cached.level;
          me.soulIntegrity = cached.soulIntegrity;
          me.activeCoreIndex = cached.activeCoreIndex;
          if (cached.inventory) save.inventoryItems = cached.inventory;
        }
        showToast('✦ Connection Restored! Realm & Inventory Preserved. ✦', 'success');
        updateHUD();
      }
    }
  });

  // Check URL params for 1-click ?room=xxxx or ?join=xxxx auto-fill
  const params = new URLSearchParams(window.location.search);
  const joinParam = params.get('room') || params.get('join');
  if (joinParam) {
    const codeInput = document.getElementById('joinCodeInput') as HTMLInputElement;
    if (codeInput) codeInput.value = joinParam;
    showToast(`Joining Spire ${joinParam} from invitation link!`, 'info');
  }

  // Initialize Glitch-Free Safety Guards (Unstuck / Web Audio Unlocker / WebGL Error Boundary)
  initGlitchFreeSafetyGuards({
    getPlayer: () => state.players[net.localId] || null,
    getContext: () => ({
      isColliding: (wx, wy, rad) => state.chunkManager.isColliding(wx, wy, rad || 18),
      isWalkable: (wx, wy) => isPointOnWalkable(wx, wy, defeatedCount()),
      getNearestShrine: (wx, wy) => {
        let bestDist = Infinity;
        let best: any = null;
        for (const s of state.shrines) {
          const d = Math.hypot(s.x - wx, s.y - wy);
          if (d < bestDist) {
            bestDist = d;
            best = s;
          }
        }
        return best || state.players[net.localId]?.lastShrine || { x: 32000, y: 32000, name: 'Sanctum' };
      },
      spawnParticles: (px, py, color, count, speed, life) => {
        for (let i = 0; i < count; i++) {
          const ang = Math.random() * Math.PI * 2;
          const sp = (Math.random() * 0.7 + 0.3) * speed;
          state.particles.push({
            x: px,
            y: py,
            vx: Math.cos(ang) * sp,
            vy: Math.sin(ang) * sp,
            life,
            maxLife: life,
            color,
            size: 3
          } as any);
        }
      },
      playSound: (sfx) => Sound.play(sfx),
      showToast: (msg, type) => showToast(msg, type === 'warn' || type === 'error' ? 'danger' : type === 'success' ? 'success' : 'info')
    }),
    showToast: (msg, type) => showToast(msg, type === 'warn' || type === 'error' ? 'danger' : type === 'success' ? 'success' : 'info')
  });

  // Auto-detect LAN IP on start
  const info = await net.fetchLanInfo();
  if (info) {
    state.lanInfo = info;
    const badge = document.getElementById('lanIpBadge');
    if (badge) {
      badge.textContent = `📡 LAN Server: ${info.serverUrl}`;
    }

    const roomsContainer = document.getElementById('lanRoomsContainer');
    const roomsList = document.getElementById('lanRoomsList');
    if (roomsContainer && roomsList && (info as any).activeRooms && (info as any).activeRooms.length > 0) {
      roomsContainer.classList.remove('hidden');
      roomsList.innerHTML = (info as any).activeRooms.map((r: any) => `
        <button type="button" class="w-full text-left px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-[11px] text-cyan-200 border border-cyan-400/30 flex justify-between items-center transition" onclick="document.getElementById('joinCodeInput').value='${r.code}';">
          <span>Spire <b>#${r.code}</b> (${r.hostName})</span>
          <span class="text-emerald-400 text-[10px]">${r.playerCount}/6</span>
        </button>
      `).join('');
    }
  }

  requestAnimationFrame(gameLoop);
};
