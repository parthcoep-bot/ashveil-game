// ============================================================================
// AETHERIA: SHATTERED SPIRE — AUTHORITATIVE COMBAT RESOLVER
// ============================================================================
// Powers:
// - 3-Hit Combo Chain with escalating damage (1.0x, 1.25x, 1.8x)
// - 160ms Input Buffer
// - Crisp Parry & Riposte (200ms deflect, 90ms perfect window, 2.8x critical riposte)
// - Dodge Roll i-Frames (300ms) with Stamina cost
// - Poise & Stagger System (3.5s execution vulnerability window)
// - Brutal Contextual Executions (Press [F] for execution + Guilt cleanse + MP gain)
// - 6-Element Resonance Link Arts with Sakuga Cut-In triggers
// - 6-Way Starfall Overdrive gauge

import { PlayerState, EnemyState, BossState } from '../../shared/types/entities';
import { ElementType, DamagePacket, LinkArtDef } from '../../shared/types/combat';
import { GAME_CONSTANTS } from '../../shared/constants/balance';
import { randomUUID } from 'crypto';

export interface CombatResult {
  hit: boolean;
  damagePacket?: DamagePacket;
  parried?: boolean;
  perfectParry?: boolean;
  staggerTriggered?: boolean;
  executionTriggered?: boolean;
  linkArtTriggered?: LinkArtDef;
  targetKilled?: boolean;
  overdriveGained?: number;
}

export class CombatResolver {
  public static LINK_ARTS: LinkArtDef[] = [
    { id: 'la_crimson_tempest', pair: ['gale', 'pyre'], name: 'CRIMSON TEMPEST', color: '#fb7185', dmgMult: 4.5, radius: 230, effect: 'burn', sakugaBannerText: 'SAKUGA: CRIMSON TEMPEST' },
    { id: 'la_overload_vortex', pair: ['tide', 'volt'], name: 'OVERLOAD VORTEX', color: '#38bdf8', dmgMult: 4.2, radius: 220, effect: 'stun', sakugaBannerText: 'SAKUGA: OVERLOAD VORTEX' },
    { id: 'la_eclipse_inferno', pair: ['astral', 'gale'], name: 'ECLIPSE INFERNO', color: '#c084fc', dmgMult: 4.8, radius: 240, effect: 'pull', sakugaBannerText: 'SAKUGA: ECLIPSE INFERNO' },
    { id: 'la_magma_shatter', pair: ['terra', 'pyre'], name: 'MAGMA SHATTER', color: '#f59e0b', dmgMult: 4.6, radius: 210, effect: 'stun', sakugaBannerText: 'SAKUGA: MAGMA SHATTER' },
    { id: 'la_starfall_breach', pair: ['astral', 'volt'], name: 'STARFALL BREACH', color: '#fde047', dmgMult: 4.7, radius: 235, effect: 'stun', sakugaBannerText: 'SAKUGA: STARFALL BREACH' },
    { id: 'la_abyssal_singularity', pair: ['tide', 'astral'], name: 'ABYSSAL SINGULARITY', color: '#818cf8', dmgMult: 4.4, radius: 225, effect: 'pull', sakugaBannerText: 'SAKUGA: ABYSSAL SINGULARITY' }
  ];

  /**
   * Resolves light attack 3-hit combo against a target enemy
   */
  public static resolvePlayerAttack(
    attacker: PlayerState,
    target: EnemyState | BossState,
    baseAtk: number,
    comboStep: 1 | 2 | 3 = 1
  ): CombatResult {
    if (target.dead) return { hit: false };

    // Range check (hero range + 10px leeway)
    const dist = Math.hypot(target.x - attacker.x, target.y - attacker.y);
    if (dist > 120) return { hit: false };

    // 3-Hit combo multipliers
    const comboMult = comboStep === 3 ? 1.8 : comboStep === 2 ? 1.25 : 1.0;
    const poiseMult = comboStep === 3 ? 2.5 : 1.0;

    let damage = Math.round(baseAtk * comboMult);
    let poiseDamage = Math.round(20 * poiseMult);

    // Apply Blade Heart modifications
    if (attacker.equippedHeart === 'heart_unforgiving_bell') {
      damage = Math.round(damage * 1.30);
    }

    // Apply damage to target
    if ('archetype' in target && (target.archetype === 'training_dummy_dps' || target.archetype === 'training_dummy_parry')) {
      target.hp = target.maxHp;
      target.dead = false;
      if (target.archetype === 'training_dummy_dps') {
        if (!target.damageHistory) target.damageHistory = [];
        target.damageHistory.push({ time: Date.now(), damage });
      }
    } else {
      target.hp = Math.max(0, target.hp - damage);
      target.poise = Math.max(0, target.poise - poiseDamage);
    }

    let staggerTriggered = false;
    if (target.poise <= 0 && !target.staggered) {
      target.staggered = true;
      target.staggerTimerMs = GAME_CONSTANTS.EXECUTION_WINDOW_MS;
      staggerTriggered = true;
    }

    const targetKilled = target.hp <= 0 && !('archetype' in target && (target.archetype === 'training_dummy_dps' || target.archetype === 'training_dummy_parry'));
    if (targetKilled) target.dead = true;

    // Knockback
    const angle = Math.atan2(target.y - attacker.y, target.x - attacker.x);
    const kbForce = comboStep === 3 ? 240 : 120;

    const packet: DamagePacket = {
      id: randomUUID(),
      sourceId: attacker.id,
      targetId: target.id,
      amount: damage,
      element: attacker.activeCore,
      isCrit: comboStep === 3,
      isRiposte: false,
      poiseDamage,
      knockback: { x: Math.cos(angle) * kbForce, y: Math.sin(angle) * kbForce, force: kbForce },
      timestamp: Date.now()
    };

    return {
      hit: true,
      damagePacket: packet,
      staggerTriggered,
      targetKilled,
      overdriveGained: comboStep === 3 ? 8 : 4
    };
  }

  /**
   * Resolves Parry & Riposte deflect window
   */
  public static resolveParryDeflect(
    defender: PlayerState,
    incomingDamage: number,
    isAmberTelegraph: boolean
  ): { parried: boolean; perfectParry: boolean; reflectedDamage: number } {
    if (!defender.isParrying || !isAmberTelegraph) {
      return { parried: false, perfectParry: false, reflectedDamage: 0 };
    }

    const elapsed = GAME_CONSTANTS.PARRY_WINDOW_MS - defender.parryWindowRemainingMs;
    const perfectParry = elapsed <= GAME_CONSTANTS.PERFECT_PARRY_WINDOW_MS;
    const riposteDamage = Math.round(incomingDamage * (perfectParry ? GAME_CONSTANTS.RIPOSTE_DAMAGE_MULT : 1.8));

    // Reset parry and restore stamina
    defender.isParrying = false;
    defender.stamina = Math.min(defender.maxStamina, defender.stamina + 30);

    return {
      parried: true,
      perfectParry,
      reflectedDamage: riposteDamage
    };
  }

  /**
   * Resolves Brutal Contextual Execution against a staggered foe
   */
  public static resolveExecution(
    attacker: PlayerState,
    target: EnemyState | BossState
  ): CombatResult {
    if (!target.staggered || target.dead) return { hit: false };

    const executionDamage = Math.round(target.maxHp * 0.65 + 150);
    target.hp = Math.max(0, target.hp - executionDamage);
    target.staggered = false;
    target.staggerTimerMs = 0;

    const targetKilled = target.hp <= 0;
    if (targetKilled) target.dead = true;

    // Execution Reward: Full MP, cleanse 1 Guilt stack, restore 25% HP
    attacker.mp = attacker.maxMp;
    attacker.hp = Math.min(attacker.maxHp, Math.round(attacker.hp + attacker.maxHp * 0.25));
    if (attacker.guiltStacks > 0) attacker.guiltStacks--;

    const packet: DamagePacket = {
      id: randomUUID(),
      sourceId: attacker.id,
      targetId: target.id,
      amount: executionDamage,
      element: attacker.activeCore,
      isCrit: true,
      isRiposte: true,
      poiseDamage: 999,
      knockback: { x: 0, y: 0, force: 0 },
      timestamp: Date.now()
    };

    return {
      hit: true,
      damagePacket: packet,
      executionTriggered: true,
      targetKilled,
      overdriveGained: 25
    };
  }

  /**
   * Checks elemental resonance between two players for 6-Element Link Arts
   */
  public static checkElementalLink(elemA: ElementType, elemB: ElementType): LinkArtDef | null {
    for (const la of CombatResolver.LINK_ARTS) {
      if (
        (la.pair[0] === elemA && la.pair[1] === elemB) ||
        (la.pair[0] === elemB && la.pair[1] === elemA)
      ) {
        return la;
      }
    }
    return null;
  }
}
