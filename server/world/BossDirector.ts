// ============================================================================
// AETHERIA: SHATTERED SPIRE — MULTI-PHASE REALM WARDEN BOSS DIRECTOR
// ============================================================================

import { BossState, PlayerState } from '../../shared/types/entities';
import { ElementType } from '../../shared/types/combat';
import { GAME_CONSTANTS } from '../../shared/constants/balance';

export interface BossAttackPattern {
  id: string;
  name: string;
  windupMs: number;
  durationMs: number;
  telegraphType: 'amber_parryable' | 'crimson_unparryable';
  damage: number;
  radius: number;
}

export class BossDirector {
  public boss: BossState;
  private attackCooldownMs = 2800;
  private attackTimerMs = 0;
  private activeAttack: BossAttackPattern | null = null;

  public onPhaseTransition?: (newPhase: number) => void;
  public onCutsceneTrigger?: (bossId: string, title: string) => void;

  constructor(bossDef: { id: string; name: string; title: string; realmId: string; hp: number; element: ElementType; weakness: ElementType; x: number; y: number }) {
    this.boss = {
      id: bossDef.id,
      bossId: bossDef.id,
      name: bossDef.name,
      title: bossDef.title,
      realmId: bossDef.realmId,
      hp: bossDef.hp,
      maxHp: bossDef.hp,
      poise: 120,
      maxPoise: 120,
      staggered: false,
      staggerTimerMs: 0,
      phase: 1,
      bellPhaseActive: false,
      element: bossDef.element,
      weaknessElement: bossDef.weakness,
      dead: false,
      activeAttacks: [],
      x: bossDef.x,
      y: bossDef.y,
      vx: 0,
      vy: 0,
      angle: 0
    };
  }

  public scaleForPlayers(playerCount: number) {
    if (playerCount <= 1) return;
    const extra = playerCount - 1;
    const hpScale = 1 + extra * GAME_CONSTANTS.BOSS_HP_SCALE_PER_PLAYER;
    const poiseScale = 1 + extra * GAME_CONSTANTS.BOSS_POISE_SCALE_PER_PLAYER;
    this.boss.maxHp = Math.round(this.boss.maxHp * hpScale);
    this.boss.hp = this.boss.maxHp;
    this.boss.maxPoise = Math.round(this.boss.maxPoise * poiseScale);
    this.boss.poise = this.boss.maxPoise;
  }

  public update(dt: number, players: PlayerState[]): { attackTriggered?: BossAttackPattern; phaseChanged?: boolean } {
    if (this.boss.dead) return {};

    // 1. Check 50% HP Cathedral Bell Phase II Transformation
    if (this.boss.hp <= this.boss.maxHp * 0.5 && this.boss.phase === 1) {
      this.boss.phase = 2;
      this.boss.bellPhaseActive = true;
      this.boss.poise = this.boss.maxPoise; // Poise refresh
      if (this.onPhaseTransition) this.onPhaseTransition(2);
      return { phaseChanged: true };
    }

    // 2. Poise Stagger recovery
    if (this.boss.staggered) {
      this.boss.staggerTimerMs -= dt * 1000;
      if (this.boss.staggerTimerMs <= 0) {
        this.boss.staggered = false;
        this.boss.poise = this.boss.maxPoise;
      }
      return {};
    }

    // 3. Boss Attack AI Cycle
    this.attackTimerMs += dt * 1000;
    const attackCd = this.boss.bellPhaseActive ? this.attackCooldownMs * 0.8 : this.attackCooldownMs;

    if (this.attackTimerMs >= attackCd && players.length > 0) {
      this.attackTimerMs = 0;
      // Choose attack pattern
      const isAmber = Math.random() < 0.65;
      const attack: BossAttackPattern = {
        id: `atk_${Date.now()}`,
        name: isAmber ? 'Cathedral Cleave' : 'Abyssal Eruption',
        windupMs: isAmber ? 850 : 1200,
        durationMs: 400,
        telegraphType: isAmber ? 'amber_parryable' : 'crimson_unparryable',
        damage: this.boss.bellPhaseActive ? 55 : 40,
        radius: isAmber ? 130 : 210
      };
      this.activeAttack = attack;
      return { attackTriggered: attack };
    }

    return {};
  }
}
