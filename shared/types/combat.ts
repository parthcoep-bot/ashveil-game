// ============================================================================
// AETHERIA: SHATTERED SPIRE — SHARED COMBAT TYPES
// ============================================================================

export type ElementType = 'gale' | 'pyre' | 'tide' | 'terra' | 'volt' | 'astral';

export type CombatActionType = 'attack' | 'parry' | 'dodge' | 'skill' | 'ultimate' | 'execute';

export type TelegraphType = 'amber_parryable' | 'crimson_unparryable' | 'frost_ground' | 'void_rift';

export interface DamagePacket {
  id: string;
  sourceId: string;
  targetId: string;
  amount: number;
  element: ElementType;
  isCrit: boolean;
  isRiposte: boolean;
  poiseDamage: number;
  knockback: { x: number; y: number; force: number };
  timestamp: number;
}

export interface LinkArtDef {
  id: string;
  pair: [ElementType, ElementType];
  name: string;
  color: string;
  dmgMult: number;
  radius: number;
  effect: 'burn' | 'stun' | 'pull' | 'freeze';
  sakugaBannerText: string;
}

export interface BuffState {
  id: string;
  name: string;
  type: 'attack_up' | 'speed_up' | 'dr_up' | 'regen' | 'guilt_curse' | 'burn' | 'freeze' | 'shock';
  durationMs: number;
  remainingMs: number;
  magnitude: number;
}

export interface BladeHeartEffect {
  id: string;
  name: string;
  description: string;
  positive: string;
  negative: string;
  parryWindowDeltaMs?: number;
  attackMult?: number;
  receivedDamageMult?: number;
  mpCostMult?: number;
}
