// ============================================================================
// AETHERIA: SHATTERED SPIRE - CORE TYPE DEFINITIONS
// ============================================================================

export type ElementKey = 'gale' | 'pyre' | 'tide' | 'terra' | 'volt' | 'astral';

export interface ElementInfo {
  name: string;
  icon: string;
  color: string;
  glow: string;
  advantageAgainst: ElementKey;
  description: string;
}

export type HeroId = 'kaelen' | 'sylphie' | 'bram' | 'vespera' | 'tinker' | 'nyx';

// ============================================================================
// SOUL CORES, RELICS & WEAPONS (RPG SYSTEM)
// ============================================================================
export interface SoulCore {
  id: string;
  element: ElementKey;
  name: string;
  icon: string;
  rank: number;
  statBonus: {
    atk?: number;
    hp?: number;
    spd?: number;
    mp?: number;
    poise?: number;
    stamina?: number;
  };
  passiveDesc: string;
}

export interface Relic {
  id: string;
  name: string;
  icon: string;
  realmId: string;
  description: string;
  effectType:
  | 'parry_window'
  | 'dodge_fire_trail'
  | 'see_illusions'
  | 'execution_heal'
  | 'fast_aether_regen'
  | 'poise_boost'
  | 'stamina_reduction'
  | 'crit_surge';
  effectValue: number;
  unlocked: boolean;
}

export interface WeaponDef {
  id: string;
  hero: HeroId;
  name: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  baseAtk: number;
  poiseDmg: number;
  element: ElementKey;
  passive: string;
  source: string;
}

export interface WeaponData {
  id?: string;
  name: string;
  level: number; // +0 to +10
  baseAtk: number;
  atkBonusPerLevel: number;
  specialTrait: string;
  rarity?: 'common' | 'rare' | 'epic' | 'legendary';
  poiseDmg?: number;
}

export interface AlchemyIngredient {
  id: string;
  qty: number;
}

export interface AlchemyRecipe {
  id: string;
  name: string;
  effect: string;
  ingredients: AlchemyIngredient[];
}

export interface BestiaryDrop {
  id: string;
  chance: number;
}

export interface BestiaryMove {
  name: string;
  telegraph: string;
  dmgMult: number;
}

export interface BestiaryEntry {
  id: string;
  name: string;
  realm: string;
  hp: number;
  poise: number;
  atk: number;
  speed: number;
  behavior: string;
  moves: BestiaryMove[];
  drops: BestiaryDrop[];
}

// ============================================================================
// MAP ATLAS & VOICE MANIFEST TYPES
// ============================================================================
export interface BridgeDef {
  id: string;
  from: string;
  to: string;
  width: number;
  style: string;
  lockedBy: string | null;
}

export interface SubZoneDef {
  id: string;
  name: string;
  x: number;
  y: number;
  r: number;
  safeZone: boolean;
  features: string[];
}

export interface SubDungeonDef {
  id: string;
  name: string;
  entrance: { x: number; y: number };
  puzzle: string;
  miniBoss: string;
  rewardRelic: string;
}

export interface ShortcutSecretDef {
  id: string;
  type: string;
  requires?: string;
  x: number;
  y: number;
  reward: string;
  loreId?: string;
}

export interface NpcDef {
  id: string;
  name: string;
  role: string;
  x: number;
  y: number;
  voicePack: string;
}

export interface SpawnZoneDef {
  x: number;
  y: number;
  r: number;
  mobs: string[];
  count: number;
}

export interface WebAudioDspPreset {
  description: string;
  highpassHz?: number;
  presenceBoostDb?: number;
  presenceFreqHz?: number;
  compressorThresholdDb?: number;
  compressorRatio?: number;
  reverbWet?: number;
  playbackRate?: number;
  lowShelfDb?: number;
  lowShelfFreqHz?: number;
  reverbDecaySec?: number;
  bandpassFreqHz?: number;
  delaySec?: number;
  delayFeedback?: number;
}

export interface HeroVoiceCues {
  attack_grunts: string[];
  perfect_parry: string[];
  skill_cast: string;
  ultimate: string;
  link_art_callout: string;
  execute: string;
  hurt: string[];
  downed: string;
  revived: string;
}

export interface HeroVoiceProfile {
  voiceProfile: string;
  dspPreset: string;
  cues: HeroVoiceCues;
  voiceActorScriptLines?: Record<string, string>;
}

// ============================================================================
// CHUNK-STREAMING 24,000x24,000 OPEN WORLD TYPES
// ============================================================================
export const WORLD_PIXEL_SIZE = 24000;
export const TILE_SIZE = 32;
export const CHUNK_TILES = 32;
export const CHUNK_PIXEL_SIZE = TILE_SIZE * CHUNK_TILES; // 1024px
export const CHUNKS_PER_AXIS = WORLD_PIXEL_SIZE / CHUNK_PIXEL_SIZE; // 24 chunks

export type TileLayerType = 'ground' | 'decor' | 'collision' | 'foreground';

export interface TileData {
  id: number;
  walkable: boolean;
  color: string;
  detailColor?: string;
  hasCollision?: boolean;
  isBreakableWall?: boolean;
  isElementalRoadblock?: ElementKey;
  isShortcutGate?: { id: string; open: boolean; switchX: number; switchY: number };
}

export interface WorldChunk {
  chunkX: number;
  chunkY: number;
  worldX: number;
  worldY: number;
  realmId: string;
  groundTiles: number[][]; // 32x32
  decorTiles: number[][];
  collisionTiles: boolean[][];
  foregroundTiles: number[][];
  cachedCanvas?: HTMLCanvasElement;
}

export interface FastTravelShrine {
  id: string;
  name: string;
  realmId: string;
  worldX: number;
  worldY: number;
  unlocked: boolean;
  resonancePulse: number;
}

export interface ShortcutGate {
  id: string;
  x: number;
  y: number;
  realmId: string;
  isOpen: boolean;
  switchSide: 'left' | 'right' | 'top' | 'bottom';
}

export interface BreakableWall {
  id: string;
  realmId?: string;
  x: number;
  y: number;
  hp: number;
  broken: boolean;
  requiredElement: 'terra' | 'pyre' | 'gale';
}

export interface GuiltRemnant {
  id: string;
  playerId: string;
  x: number;
  y: number;
  lostXp: number;
  fractureLevel: number;
}

// ============================================================================
// HERO & PLAYER TYPES (BLASPHEMOUS COMBAT INTEGRATION)
// ============================================================================
export interface HeroConfig {
  id: HeroId;
  name: string;
  title: string;
  icon: string;
  primary: string;
  secondary: string;
  accent: string;
  element: ElementKey;
  skillEl: ElementKey;
  hp: number;
  mp: number;
  speed: number;
  atk: number;
  range: number;
  atkCd: number;
  skillCd: number;
  ultCd: number;
  skillName: string;
  ultName: string;
  passive: string;
  desc: string;
}

export interface Player {
  id: string;
  name: string;
  heroId: HeroId;
  isAI: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  radius: number;
  level: number;
  xp: number;
  xpNext: number;
  baseMaxHp: number;
  maxHp: number;
  hp: number;
  maxMp: number;
  mp: number;
  atk: number;
  speed: number;
  soulIntegrity: number; // 1 to 6 (Blasphemous Guilt / Soul Fracture)

  // 3-Slot Elemental Soul Core System
  equippedCores: [SoulCore, SoulCore, SoulCore];
  activeCoreIndex: number; // 0, 1, or 2

  // Blasphemous Combat Systems
  stamina: number;
  maxStamina: number;
  staminaRegenTimer: number;

  poise: number;
  maxPoise: number;
  isStaggered: boolean;
  staggerTimer: number;

  // Parry & Riposte
  isParrying: boolean;
  parryWindowTimer: number; // 0.20s window
  parryRecoveryTimer: number; // 0.45s recovery if missed
  riposteWindowTimer: number; // 1.2s riposte window deals 2.8x damage

  // 3-Hit Combo
  comboStep: number; // 0, 1, 2 (Light, Light, Heavy)
  comboTimer: number; // Reset window
  comboBuffered: boolean;

  // Executions
  isExecuting: boolean;
  executionTimer: number;
  executionTargetId?: string;

  // Weapon & Relics & Materials
  weapon: WeaponData;
  equippedRelics: string[]; // Up to 4 active relics
  materials: Record<string, number>; // dropped crafting ingredients
  inventoryItems: Record<string, number>; // crafted flasks & tonics
  relicBonuses: Record<string, number>; // computed active bonuses

  // Target Lock-On & Co-op Downed State
  lockedTargetId: string | null;
  isDowned: boolean;
  downedTimer: number; // 15s bleedout timer before death
  revivingTargetId: string | null;
  reviveProgress: number; // 0 to 2.5s

  cdAtk: number;
  cdDash: number;
  cdSkill: number;
  cdUlt: number;
  cdDrone: number;
  dashTime: number;
  invuln: number;
  shield: number;
  buffAtk: number;
  buffSpd: number;
  shadowCrit: boolean;
  mechaTime: number;
  dead: boolean;
  respawnTimer: number;
  lastShrine: { x: number; y: number };
  anim: number;
  swingAnim: number;
  hitFlash?: number;

  // Mega-World, Mount & Co-op Exploration State
  currentRealmId?: string;
  isMounted?: boolean;
  mountSpeedMult?: number;
  rallyBeaconCooldown?: number;
  skyFlareTimer?: number;
}

// ============================================================================
// ENEMY, BOSS & BEHAVIOR TREE TYPES
// ============================================================================
export interface TemporalAnchor {
  id: string;
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  active: boolean;
  color: string;
}

export type AttackTelegraphType = 'none' | 'parryable_gold' | 'unparryable_crimson';

export interface Enemy {
  id: string;
  name: string;
  subtitle: string;
  realmId: string;
  isBoss: boolean;
  isMiniBoss?: boolean;
  isFinal: boolean;
  isCalamity: boolean;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  radius: number;
  maxHp: number;
  hp: number;
  atk: number;
  speed: number;
  xp: number;
  color: string;
  ranged: boolean;
  bossEl?: ElementKey;
  phase: number;

  // Blasphemous Stagger & Execution Gauge
  poise: number;
  maxPoise: number;
  isStaggered: boolean;
  staggerTimer: number;
  canBeExecuted: boolean;

  // Attack Telegraphing
  currentTelegraph: AttackTelegraphType;
  telegraphTimer: number;
  telegraphMaxTime: number;

  // Elemental resonance tagging
  primedEl: ElementKey | null;
  primedTimer: number;
  primedBy: string | null;
  stunTimer: number;
  burnTimer: number;
  cdAtk: number;
  cdSpecial: number;
  dead: boolean;
  respawnTimer: number;
  hitFlash?: number;

  // Boss Specific Mechanics
  sylvanusVineArmor?: {
    active: boolean;
    maxArmor: number;
    currentArmor: number;
    regenTimer: number;
  };
  ignisAerial?: {
    state: 'ground' | 'takeoff' | 'airborne' | 'diving' | 'countered_stagger';
    timer: number;
    targetX: number;
    targetY: number;
    counterWindow: boolean;
  };
  chronosAnchors?: TemporalAnchor[];
  chronosRewindTimer?: number;
  oberonIllusionCopies?: Array<{ id: string; x: number; y: number; hp: number; isReal: boolean }>;
  charybdisVortex?: { active: boolean; x: number; y: number; pullRadius: number; timer: number };
}

// ============================================================================
// COMBAT PARTICLES, PROJECTILES & ZONES
// ============================================================================
export interface Projectile {
  id?: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  dmg: number;
  color: string;
  life: number;
  ownerId?: string;
  fromEnemy: boolean;
  element?: ElementKey;
  homing?: boolean;
  explosive?: boolean;
  piercing?: boolean;
  telegraph?: AttackTelegraphType;
}

export interface AoeZone {
  x: number;
  y: number;
  radius: number;
  timer: number;
  duration: number;
  dmg: number;
  color: string;
  progress?: number;
  isCounterable?: boolean;
  telegraph?: AttackTelegraphType;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  glow?: boolean;
}

export interface FloatText {
  x: number;
  y: number;
  text: string;
  color: string;
  size: number;
  life: number;
  vy: number;
}

export interface Pickup {
  id: string;
  x: number;
  y: number;
  type: 'tear' | 'heal' | 'core_drop' | 'relic_drop' | 'material';
  coreReward?: SoulCore;
  relicReward?: Relic;
  materialName?: string;
}

export interface Shrine {
  id: string;
  realmId: string;
  name: string;
  x: number;
  y: number;
  radius: number;
}

export interface Prop {
  x: number;
  y: number;
  radius: number;
  realmId: string;
  type?: 'brazier' | 'gear' | 'pillar' | 'crystal' | 'chest';
}

export interface Realm {
  id: string;
  arc: string;
  epTitle: string;
  name: string;
  lvl: string;
  cx: number;
  cy: number;
  r: number;
  floor: string;
  grid: string;
  accent: string;
  bossName: string;
  bossSub: string;
  bossEl: ElementKey;
  bossHp: number;
  isFinal?: boolean;
}

// ============================================================================
// STORY, QUESTS & DIALOGUE TYPES
// ============================================================================
export interface QuestObjective {
  id: string;
  description: string;
  type: 'explore' | 'defeat' | 'collect' | 'talk' | 'interact';
  targetId?: string;
  targetCount: number;
  currentCount: number;
  completed: boolean;
  targetX?: number;
  targetY?: number;
}

export interface QuestData {
  id: string;
  act: number; // 1 to 5
  realmId: string;
  title: string;
  summary: string;
  heroSpecific?: HeroId;
  objectives: QuestObjective[];
  rewards: {
    xp: number;
    soulTears: number;
    coreReward?: SoulCore;
    relicReward?: Relic;
  };
  state: 'locked' | 'active' | 'completed';
}

export interface DialogueLine {
  speaker: string;
  speakerIcon?: string;
  portrait?: string;
  text: string;
  choiceOptions?: Array<{ text: string; nextDialogueId?: string; choiceTag?: string }>;
}

export interface LoreLog {
  id: string;
  realmId: string;
  title: string;
  author: string;
  date: string;
  snippet: string;
  content: string;
  unlocked: boolean;
  statBonus?: string;
}

export interface GameSaveData {
  version: number;
  heroLevels: Record<HeroId, { level: number; xp: number; maxHp: number; atk: number }>;
  defeatedWardens: Record<string, boolean>;
  unlockedLoreLogs: string[];
  collectedSoulCores: SoulCore[];
  collectedRelics: string[];
  equippedCoreIds: Record<HeroId, [string, string, string]>;
  equippedRelicIds: Record<HeroId, string[]>;
  weaponUpgrades: Record<HeroId, number>;
  unlockedShrines: string[];
  discoveredChunks: string[]; // "chunkX,chunkY"
  activeQuestIds: string[];
  completedQuestIds: string[];
  highestRealmReached: string;
  materials?: Record<string, number>;
  inventoryItems?: Record<string, number>;
}

export interface LinkArt {
  pair: [ElementKey, ElementKey];
  name: string;
  color: string;
  dmgMult: number;
  radius: number;
  effect: 'burn' | 'stun' | 'pull';
}

// ============================================================================
// MEGA-WORLD (64K x 64K), FOG-OF-WAR, CO-OP ROLES & MOUNTS
// ============================================================================
export interface PortalExit {
  toRealm: string;
  x: number;
  y: number;
  requires: string | null;
}

export interface CoopVaultDef {
  x: number;
  y: number;
  requiredRoles: HeroId[];
  isUnlocked?: boolean;
  activationWindowRemaining?: number;
  activatedRoles?: Record<string, boolean>;
}

export interface MegaWorldRealm {
  id: string;
  name: string;
  mapWidth: number;
  mapHeight: number;
  levelRange: [number, number];
  theme: string;
  portalExits: PortalExit[];
  shrinesCount: number;
  subDungeonsCount: number;
  coopVault: CoopVaultDef;
  wardenBoss: { id: string; name: string; x: number; y: number };
}

export interface RoleObstacle {
  id: string;
  type:
    | 'cyan_rift_wall'
    | 'cracked_megalith'
    | 'heavy_pressure_gate'
    | 'architect_terminal'
    | 'broken_sky_rail'
    | 'stealth_laser_gate'
    | 'warming_campfire'
    | 'boss_weakpoint_ring'
    | 'boss_firewall_circle';
  realmId: string;
  x: number;
  y: number;
  radius: number;
  solved: boolean;
  requiredHero: HeroId;
  label: string;
  hint: string;
}

export interface TacticalPing {
  id: string;
  x: number;
  y: number;
  realmId: string;
  type: 'scout' | 'need_role' | 'boss_vulnerable' | 'link_art' | 'rally_beacon';
  label: string;
  color: string;
  ownerId: string;
  ownerHeroId: HeroId;
  timestamp: number;
  life: number;
  maxLife: number;
}

export interface RallyBeacon {
  id: string;
  ownerId: string;
  ownerName: string;
  realmId: string;
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

