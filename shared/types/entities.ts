// ============================================================================
// AETHERIA: SHATTERED SPIRE — SHARED ENTITY TYPES
// ============================================================================

import { ElementType, BuffState } from './combat';

export interface EntityTransform {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
}

export interface PlayerState extends EntityTransform {
  id: string;
  charId: string;
  username: string;
  heroId: string;
  level: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  stamina: number;
  maxStamina: number;
  soulIntegrity: number; // 0..6
  guiltStacks: number;
  isParrying: boolean;
  parryWindowRemainingMs: number;
  isDodging: boolean;
  isDowned: boolean;
  bleedoutTimerMs: number;
  isMounted: boolean;
  activeCore: ElementType;
  equippedHeart?: string;
  animState: string;
  facing: number;
  buffs: BuffState[];
  currentRealm: string;
  currentDungeon?: string;
  guildTag?: string;
  partyId?: string;
  title: string;
  comboCount: number;
  styleRank: 'D' | 'C' | 'B' | 'A' | 'S' | 'SS';
  emote?: {
    type: 'bow' | 'cheer' | 'kneel' | 'taunt' | 'sit';
    startedAt: number;
    durationMs: number;
  };
}

export interface EnemyState extends EntityTransform {
  id: string;
  templateId: string;
  name: string;
  realmId: string;
  hp: number;
  maxHp: number;
  poise: number;
  maxPoise: number;
  staggered: boolean;
  staggerTimerMs: number;
  archetype: 'heavy_shield' | 'ranged_kite' | 'spear_charge' | 'flank_dash' | 'kiting_ranged' | 'abyssal_pounce' | 'training_dummy_dps' | 'training_dummy_parry';
  element: ElementType;
  level: number;
  homeX: number;
  homeY: number;
  targetId?: string;
  dead: boolean;
  rollingDps?: number;
  damageHistory?: Array<{ time: number; damage: number }>;
  telegraph?: {
    type: 'amber_parryable' | 'crimson_unparryable';
    chargeProgress: number; // 0..1
    radius: number;
  };
}

export interface BossState extends EntityTransform {
  id: string;
  bossId: string;
  name: string;
  title: string;
  realmId: string;
  hp: number;
  maxHp: number;
  poise: number;
  maxPoise: number;
  staggered: boolean;
  staggerTimerMs: number;
  phase: 1 | 2 | 3;
  bellPhaseActive: boolean;
  element: ElementType;
  weaknessElement: ElementType;
  targetId?: string;
  dead: boolean;
  activeAttacks: string[];
  shieldHp?: number;
  shieldMaxHp?: number;
}

export interface NpcState {
  id: string;
  name: string;
  role: string;
  realmId: string;
  x: number;
  y: number;
  dialogueScriptId: string;
  shopInventoryId?: string;
}

export interface ProjectileState {
  id: string;
  ownerId: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  element: ElementType;
  damage: number;
  poiseDamage: number;
  parryable: boolean;
  lifeMs: number;
}

export interface LootDrop {
  id: string;
  x: number;
  y: number;
  itemDefId: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
  amount: number;
  ownerCharId?: string; // Instanced loot: only visible/pickable by this player
  createdMs: number;
  affixes?: Record<string, number>;
}
