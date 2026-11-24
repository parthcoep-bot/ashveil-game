import { ElementInfo, ElementKey, HeroConfig, HeroId, LinkArt, Player, SoulCore } from './types';
import masterData from './data/aetheria_master_data.json';

export const MASTER_DATA = masterData;

export const ELEMENTS: Record<ElementKey, ElementInfo> = {
  gale: {
    name: 'Gale',
    icon: '🌪️',
    color: '#10b981',
    glow: 'rgba(16, 185, 129, 0.6)',
    advantageAgainst: 'terra',
    description: 'High-speed wind energy. Slices defense and triggers whirlwind vortexes.'
  },
  pyre: {
    name: 'Pyre',
    icon: '🔥',
    color: '#f97316',
    glow: 'rgba(249, 115, 22, 0.6)',
    advantageAgainst: 'gale',
    description: 'Incinerating flame. Essential for burning through regenerative vine armor.'
  },
  tide: {
    name: 'Tide',
    icon: '💧',
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.6)',
    advantageAgainst: 'pyre',
    description: 'Hydro-kinetic surge. Slows enemies and primes electric overload.'
  },
  terra: {
    name: 'Terra',
    icon: '🪨',
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.6)',
    advantageAgainst: 'volt',
    description: 'Seismic density. Anchors party defense and shatters heavy armor.'
  },
  volt: {
    name: 'Volt',
    icon: '⚡',
    color: '#84cc16',
    glow: 'rgba(132, 204, 22, 0.6)',
    advantageAgainst: 'tide',
    description: 'Electromagnetic fury. Chains between targets and overloads machinery.'
  },
  astral: {
    name: 'Astral',
    icon: '✨',
    color: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.6)',
    advantageAgainst: 'astral',
    description: 'Cosmic gravitational flux. Creates black holes and tears spacetime.'
  }
};

export const LINK_ARTS: LinkArt[] = [
  { pair: ['gale', 'pyre'], name: 'CRIMSON TEMPEST', color: '#fb7185', dmgMult: 4.5, radius: 230, effect: 'burn' },
  { pair: ['tide', 'volt'], name: 'OVERLOAD VORTEX', color: '#38bdf8', dmgMult: 4.2, radius: 210, effect: 'stun' },
  { pair: ['astral', 'gale'], name: 'ECLIPSE INFERNO', color: '#c084fc', dmgMult: 4.8, radius: 240, effect: 'pull' },
  { pair: ['terra', 'pyre'], name: 'MAGMA SHATTER', color: '#f59e0b', dmgMult: 4.6, radius: 210, effect: 'stun' },
  { pair: ['astral', 'volt'], name: 'STARFALL BREACH', color: '#fde047', dmgMult: 4.7, radius: 235, effect: 'stun' },
  { pair: ['tide', 'astral'], name: 'ABYSSAL SINGULARITY', color: '#818cf8', dmgMult: 4.4, radius: 220, effect: 'pull' },
  { pair: ['gale', 'tide'], name: 'TYPHOON DELUGE', color: '#2dd4bf', dmgMult: 4.3, radius: 225, effect: 'pull' },
  { pair: ['terra', 'volt'], name: 'SEISMIC DISCHARGE', color: '#eab308', dmgMult: 4.5, radius: 220, effect: 'stun' }
];

export const BASE_SOUL_CORES: SoulCore[] = [
  {
    id: 'core_astral_nova',
    element: 'astral',
    name: 'Astral Core: Singularity',
    icon: '✨',
    rank: 1,
    statBonus: { atk: 6, mp: 20 },
    passiveDesc: '+15% Crit rate on cosmic slashes'
  },
  {
    id: 'core_gale_zephyr',
    element: 'gale',
    name: 'Gale Core: Zephyr Wing',
    icon: '🌪️',
    rank: 1,
    statBonus: { spd: 30, atk: 4 },
    passiveDesc: '+15% Movement speed and dash distance'
  },
  {
    id: 'core_pyre_blaze',
    element: 'pyre',
    name: 'Pyre Core: Wildfire',
    icon: '🔥',
    rank: 1,
    statBonus: { atk: 8 },
    passiveDesc: 'Burns targets; bypasses vine and plant armor'
  },
  {
    id: 'core_terra_granite',
    element: 'terra',
    name: 'Terra Core: Bulwark',
    icon: '🪨',
    rank: 1,
    statBonus: { hp: 50, atk: 3 },
    passiveDesc: '+15% Damage reduction against boss slams'
  },
  {
    id: 'core_volt_surge',
    element: 'volt',
    name: 'Volt Core: Lightning Coil',
    icon: '⚡',
    rank: 1,
    statBonus: { atk: 5, spd: 15 },
    passiveDesc: 'Chain shocks nearby targets on basic hits'
  },
  {
    id: 'core_tide_cascade',
    element: 'tide',
    name: 'Tide Core: Ocean Crest',
    icon: '💧',
    rank: 1,
    statBonus: { hp: 35, mp: 25 },
    passiveDesc: 'Regenerates 5 MP per second while moving'
  }
];

export const HEROES: Record<HeroId, HeroConfig> = {
  kaelen: {
    id: 'kaelen',
    name: 'Kaelen',
    title: 'Spatial Duelist',
    icon: '⚔️',
    primary: '#121a2f',
    secondary: '#4a5568',
    accent: '#00f0ff',
    element: 'astral',
    skillEl: 'gale',
    hp: 185,
    mp: 110,
    speed: 270,
    atk: 32,
    range: 96,
    atkCd: 0.28,
    skillCd: 4.2,
    ultCd: 13,
    skillName: 'Eclipse Sever',
    ultName: 'Horizon Fracture',
    passive: 'Beta Instinct (Perfect dodge slows nearby foes)',
    desc: 'Twin-blade frontline duelist. Blinks through targets with cyan spatial slashes.'
  },
  sylphie: {
    id: 'sylphie',
    name: 'Sylphie',
    title: 'Sky-Strider',
    icon: '🏹',
    primary: '#f8fafc',
    secondary: '#10b981',
    accent: '#f59e0b',
    element: 'gale',
    skillEl: 'gale',
    hp: 155,
    mp: 125,
    speed: 285,
    atk: 27,
    range: 430,
    atkCd: 0.25,
    skillCd: 4.0,
    ultCd: 13,
    skillName: 'Gale Step',
    ultName: 'Thousand-Feather Storm',
    passive: 'Tailwind Aura (+15% Party Speed)',
    desc: 'Aerial bow-staff ranger. High-speed wind volleys & rapid sky-dash mobility.'
  },
  bram: {
    id: 'bram',
    name: 'Bram',
    title: 'Runic Bastion',
    icon: '🛡️',
    primary: '#78350f',
    secondary: '#1f2937',
    accent: '#fbbf24',
    element: 'terra',
    skillEl: 'terra',
    hp: 265,
    mp: 95,
    speed: 225,
    atk: 26,
    range: 92,
    atkCd: 0.40,
    skillCd: 5.0,
    ultCd: 14,
    skillName: 'Aegis Bastion',
    ultName: "Titan's Suplex",
    passive: 'Unbreakable Anchor (Damage reduction & aerial interceptor)',
    desc: 'Tower-shield tank. Deploys golden dome shields and counters aerial dive-bombs.'
  },
  vespera: {
    id: 'vespera',
    name: 'Vespera',
    title: 'Astral Decoder',
    icon: '🔮',
    primary: '#3b0764',
    secondary: '#1e1b4b',
    accent: '#fde047',
    element: 'astral',
    skillEl: 'tide',
    hp: 145,
    mp: 170,
    speed: 235,
    atk: 34,
    range: 370,
    atkCd: 0.34,
    skillCd: 4.8,
    ultCd: 15,
    skillName: 'Gravity Well',
    ultName: 'Starfall Cataclysm',
    passive: 'Root Access (Bonus damage to boss barriers)',
    desc: 'Floating grimoire caster. Pulls foes into black holes and rains starlight meteors.'
  },
  tinker: {
    id: 'tinker',
    name: 'Tinker',
    title: 'Alchemical Artificer',
    icon: '⚙️',
    primary: '#ea580c',
    secondary: '#d6d3d1',
    accent: '#84cc16',
    element: 'volt',
    skillEl: 'pyre',
    hp: 170,
    mp: 145,
    speed: 250,
    atk: 25,
    range: 340,
    atkCd: 0.30,
    skillCd: 5.2,
    ultCd: 15,
    skillName: 'Nano-Mist & Overclock',
    ultName: 'Mecha-Frame MK-IV',
    passive: 'Bit-1 & Bit-2 Drones (Auto-fire & heal pulses)',
    desc: 'Combat gadgeteer with orbiting drones, party heals, and explosive volt-pyre flasks.'
  },
  nyx: {
    id: 'nyx',
    name: 'Nyx',
    title: 'Phantom Striker',
    icon: '🗡️',
    primary: '#09090b',
    secondary: '#dc2626',
    accent: '#fef08a',
    element: 'pyre',
    skillEl: 'astral',
    hp: 160,
    mp: 120,
    speed: 290,
    atk: 36,
    range: 86,
    atkCd: 0.22,
    skillCd: 3.8,
    ultCd: 12,
    skillName: 'Chain Grapple',
    ultName: 'Crimson Execution',
    passive: 'Shadow Veil (Dash grants guaranteed crit)',
    desc: 'Stealth chain-dagger assassin. Teleports behind targets for lethal crimson executes.'
  }
};

/**
 * Creates default 3-slot loadout based on the hero's affinities.
 */
export function getDefaultCoresForHero(heroId: HeroId): [SoulCore, SoulCore, SoulCore] {
  switch (heroId) {
    case 'kaelen':
      return [BASE_SOUL_CORES[0], BASE_SOUL_CORES[1], BASE_SOUL_CORES[2]]; // Astral, Gale, Pyre
    case 'sylphie':
      return [BASE_SOUL_CORES[1], BASE_SOUL_CORES[0], BASE_SOUL_CORES[5]]; // Gale, Astral, Tide
    case 'bram':
      return [BASE_SOUL_CORES[3], BASE_SOUL_CORES[2], BASE_SOUL_CORES[4]]; // Terra, Pyre, Volt
    case 'vespera':
      return [BASE_SOUL_CORES[0], BASE_SOUL_CORES[5], BASE_SOUL_CORES[4]]; // Astral, Tide, Volt
    case 'tinker':
      return [BASE_SOUL_CORES[4], BASE_SOUL_CORES[2], BASE_SOUL_CORES[1]]; // Volt, Pyre, Gale
    case 'nyx':
      return [BASE_SOUL_CORES[2], BASE_SOUL_CORES[0], BASE_SOUL_CORES[1]]; // Pyre, Astral, Gale
  }
}

export function createPlayerInstance(
  id: string,
  name: string,
  heroId: HeroId,
  x: number,
  y: number,
  isAI: boolean = false,
  equippedCores?: [SoulCore, SoulCore, SoulCore]
): Player {
  const h = HEROES[heroId] || HEROES.kaelen;
  const cores = equippedCores || getDefaultCoresForHero(heroId);

  const player: Player = {
    id,
    name: name || h.name,
    heroId,
    isAI,
    x,
    y,
    vx: 0,
    vy: 0,
    angle: 0,
    radius: 18,
    level: 1,
    xp: 0,
    xpNext: 100,
    baseMaxHp: h.hp,
    maxHp: h.hp,
    hp: h.hp,
    maxMp: h.mp,
    mp: h.mp,
    atk: h.atk,
    speed: h.speed,
    soulIntegrity: 6,
    equippedCores: cores,
    activeCoreIndex: 0,
    stamina: 100,
    maxStamina: 100,
    staminaRegenTimer: 0,
    poise: 100,
    maxPoise: 100,
    isStaggered: false,
    staggerTimer: 0,
    isParrying: false,
    parryWindowTimer: 0,
    parryRecoveryTimer: 0,
    riposteWindowTimer: 0,
    comboStep: 0,
    comboTimer: 0,
    comboBuffered: false,
    isExecuting: false,
    executionTimer: 0,
    weapon: {
      id: `wpn_${heroId}_starter`,
      name: `${h.name}'s Relic Blade`,
      level: 0,
      baseAtk: h.atk,
      atkBonusPerLevel: 6,
      specialTrait: 'Standard Edge'
    },
    equippedRelics: ['rel_quiet_riposte'],
    materials: {
      aether_shard: 6,
      verdant_herb: 4,
      cinder_ore: 0,
      chronos_gear: 0,
      aqua_dew: 0,
      volt_scrap: 0,
      astral_dust: 0
    },
    inventoryItems: {
      item_aether_flask: 3,
      item_cooling_tonic: 1,
      item_hearth_draught: 0,
      item_overclock_bomb: 1,
      item_purify_tear: 1
    },
    relicBonuses: {},
    lockedTargetId: null,
    isDowned: false,
    downedTimer: 0,
    revivingTargetId: null,
    reviveProgress: 0,
    cdAtk: 0,
    cdDash: 0,
    cdSkill: 0,
    cdUlt: 0,
    cdDrone: 0,
    dashTime: 0,
    invuln: 0,
    shield: 0,
    buffAtk: 0,
    buffSpd: 0,
    shadowCrit: false,
    mechaTime: 0,
    dead: false,
    respawnTimer: 0,
    lastShrine: { x: 32000, y: 32000 },
    anim: 0,
    swingAnim: 0
  };

  recalculatePlayerStats(player);
  return player;
}

export function getActiveElement(player: Player): ElementKey {
  const activeCore = player.equippedCores[player.activeCoreIndex];
  return activeCore ? activeCore.element : HEROES[player.heroId].element;
}

export function swapActiveCore(player: Player, slotIndex: number): boolean {
  if (slotIndex < 0 || slotIndex > 2) return false;
  if (player.activeCoreIndex === slotIndex) return false;
  player.activeCoreIndex = slotIndex;
  recalculatePlayerStats(player);
  return true;
}

export function recalculatePlayerStats(player: Player): void {
  const base = HEROES[player.heroId];
  let bonusAtk = 0;
  let bonusHp = 0;
  let bonusSpd = 0;
  let bonusMp = 0;

  // Add stat bonuses from all 3 equipped cores
  player.equippedCores.forEach(c => {
    if (!c) return;
    if (c.statBonus.atk) bonusAtk += c.statBonus.atk;
    if (c.statBonus.hp) bonusHp += c.statBonus.hp;
    if (c.statBonus.spd) bonusSpd += c.statBonus.spd;
    if (c.statBonus.mp) bonusMp += c.statBonus.mp;
  });

  // Level scaling
  const lvlBonusAtk = (player.level - 1) * 5;
  const lvlBonusHp = (player.level - 1) * 24;

  player.baseMaxHp = base.hp + bonusHp + lvlBonusHp;
  player.atk = base.atk + bonusAtk + lvlBonusAtk;
  player.speed = base.speed + bonusSpd;
  player.maxMp = base.mp + bonusMp;

  // Soul Fracture penalty
  const penalty = (6 - player.soulIntegrity) * 0.15;
  player.maxHp = Math.max(45, Math.round(player.baseMaxHp * (1 - penalty)));
  if (player.hp > player.maxHp) player.hp = player.maxHp;
}
