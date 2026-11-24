// ============================================================================
// AETHERIA: SHATTERED SPIRE - BLASPHEMOUS COMBAT & PARRY SYSTEM
// ============================================================================
// Features:
// - Crisp Parry & Riposte (0.20s parry window, 0.45s recovery, 1.2s riposte 2.8x dmg)
// - Gold/Amber Parryable vs Crimson Unparryable attack telegraphs
// - Poise / Stagger Gauge on all enemies
// - Brutal Executions ([F / EXECUTE]) restoring 15% HP & 25% MP
// - 3-Hit Rhythmic Combo (Light -> Light -> Heavy Finisher) with forward momentum
// - Fast-recharge Stamina Bar
// - Guilt / Soul Fracture Remnants dropped on death

import {
  Enemy,
  FloatText,
  GuiltRemnant,
  Particle,
  Player,
  Projectile
} from '../types';

export interface ParryCombatResult {
  hitstopDurationMs: number;
  cameraShake: number;
  particles: Particle[];
  floatTexts: FloatText[];
  soundTrigger?: 'parry_deflect' | 'riposte_crit' | 'execute_slash' | 'stagger_break';
}

export class ParrySystem {
  public static PARRY_WINDOW = 0.20; // 200ms deflect window
  public static PARRY_RECOVERY = 0.45; // 450ms recovery if missed
  public static RIPOSTE_WINDOW = 1.20; // 1200ms riposte counter window
  public static EXECUTION_THRESHOLD_HP_RATIO = 0.15; // Execute below 15% HP or when staggered

  // Trigger Player Parry Input (RMB or dedicated button)
  public static startParry(player: Player): boolean {
    if (player.dead || player.isParrying || player.parryRecoveryTimer > 0 || player.stamina < 15) {
      return false;
    }

    player.stamina -= 15;
    player.isParrying = true;
    const bonusWindow = (player.relicBonuses?.['computed_parry_ms'] || 0) / 1000;
    player.parryWindowTimer = this.PARRY_WINDOW + bonusWindow;
    player.parryRecoveryTimer = this.PARRY_RECOVERY;
    return true;
  }

  // Update Player Combat Timers (Parry, Riposte, Stamina, Combo)
  public static updatePlayerCombatTimers(player: Player, dt: number) {
    // 1. Stamina Regeneration
    if (!player.dead) {
      player.staminaRegenTimer -= dt;
      if (player.staminaRegenTimer <= 0) {
        player.stamina = Math.min(player.maxStamina, player.stamina + 45 * dt);
      }
    }

    // 2. Parry Window & Recovery
    if (player.parryWindowTimer > 0) {
      player.parryWindowTimer -= dt;
      if (player.parryWindowTimer <= 0) {
        player.isParrying = false;
      }
    }
    if (player.parryRecoveryTimer > 0) {
      player.parryRecoveryTimer -= dt;
    }

    // 3. Riposte Window
    if (player.riposteWindowTimer > 0) {
      player.riposteWindowTimer -= dt;
    }

    // 4. 3-Hit Combo Reset Window
    if (player.comboTimer > 0) {
      player.comboTimer -= dt;
      if (player.comboTimer <= 0) {
        player.comboStep = 0;
      }
    }

    // 5. Execution Animation Lock
    if (player.isExecuting) {
      player.executionTimer -= dt;
      if (player.executionTimer <= 0) {
        player.isExecuting = false;
        player.invuln = 0.2;
      }
    }

    // 6. Player Poise Recovery
    if (player.isStaggered) {
      player.staggerTimer -= dt;
      if (player.staggerTimer <= 0) {
        player.isStaggered = false;
        player.poise = player.maxPoise;
      }
    } else {
      player.poise = Math.min(player.maxPoise, player.poise + 18 * dt);
    }
  }

  // Check incoming enemy attack against active parry window
  public static evaluateIncomingAttack(
    player: Player,
    enemy: Enemy,
    incomingDmg: number,
    isUnparryableCrimson = false
  ): { parried: boolean; finalDmg: number; result: ParryCombatResult } {
    const result: ParryCombatResult = {
      hitstopDurationMs: 0,
      cameraShake: 0,
      particles: [],
      floatTexts: []
    };

    // Crimson unparryable slams ignore deflects
    if (isUnparryableCrimson || enemy.currentTelegraph === 'unparryable_crimson') {
      return { parried: false, finalDmg: incomingDmg, result };
    }

    // Perfect Parry Check
    if (player.isParrying && player.parryWindowTimer > 0) {
      player.isParrying = false;
      player.parryWindowTimer = 0;
      player.parryRecoveryTimer = 0;
      player.riposteWindowTimer = this.RIPOSTE_WINDOW;
      player.stamina = Math.min(player.maxStamina, player.stamina + 20); // Reward stamina

      // Shatter Enemy Poise
      enemy.poise = Math.max(0, enemy.poise - 65);
      if (enemy.poise <= 0) {
        enemy.isStaggered = true;
        enemy.staggerTimer = 3.5;
        enemy.canBeExecuted = true;
        result.soundTrigger = 'stagger_break';
      } else {
        result.soundTrigger = 'parry_deflect';
      }

      result.hitstopDurationMs = 95; // 95ms hitstop freeze frame
      result.cameraShake = 7;

      // Golden Parry Spark Ring
      for (let i = 0; i < 18; i++) {
        const ang = (Math.PI * 2 * i) / 18;
        const spd = Math.random() * 120 + 80;
        result.particles.push({
          x: player.x,
          y: player.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: '#fef08a',
          size: 4,
          life: 0.35,
          maxLife: 0.35,
          glow: true
        });
      }

      result.floatTexts.push({
        x: player.x,
        y: player.y - 40,
        text: 'PERFECT PARRY!',
        color: '#fef08a',
        size: 16,
        life: 0.8,
        vy: -40
      });

      return { parried: true, finalDmg: 0, result };
    }

    return { parried: false, finalDmg: incomingDmg, result };
  }

  // 3-Hit Combo Strike (Light -> Light -> Heavy Finisher)
  public static executeComboAttack(
    player: Player,
    targetAngle: number
  ): { step: number; dmgMult: number; poiseDmg: number; lungeDist: number } {
    if (player.dead || player.stamina < 12 || player.cdAtk > 0) {
      return { step: 0, dmgMult: 0, poiseDmg: 0, lungeDist: 0 };
    }

    player.stamina -= 12;
    player.staminaRegenTimer = 0.55;

    let step = player.comboStep; // 0, 1, or 2
    let dmgMult = 1.0;
    let poiseDmg = 20;
    let lungeDist = 14;

    if (step === 0) {
      // 1st Light Slash
      dmgMult = 1.0;
      poiseDmg = 20;
      lungeDist = 12;
      player.cdAtk = 0.22;
      player.comboStep = 1;
      player.comboTimer = 0.75;
    } else if (step === 1) {
      // 2nd Light Slash
      dmgMult = 1.25;
      poiseDmg = 28;
      lungeDist = 16;
      player.cdAtk = 0.24;
      player.comboStep = 2;
      player.comboTimer = 0.85;
    } else {
      // 3rd Heavy Finisher
      dmgMult = 2.1;
      poiseDmg = 55;
      lungeDist = 26;
      player.cdAtk = 0.42;
      player.comboStep = 0;
      player.comboTimer = 0;
    }

    // Apply Riposte Multiplier if Riposte window is active
    if (player.riposteWindowTimer > 0) {
      const mult = player.relicBonuses?.['computed_riposte_mult'] || 2.8;
      dmgMult *= mult;
      poiseDmg *= 1.8;
      player.riposteWindowTimer = 0;
    }

    const poiseBonus = 1 + (player.relicBonuses?.['computed_poise_break_bonus'] || 0);
    poiseDmg = Math.round(poiseDmg * poiseBonus);

    // Forward Step Momentum
    player.vx += Math.cos(targetAngle) * lungeDist * 8;
    player.vy += Math.sin(targetAngle) * lungeDist * 8;

    return { step, dmgMult, poiseDmg, lungeDist };
  }

  // Trigger Brutal Anime-Gothic Execution [F / EXECUTE]
  public static triggerExecution(
    player: Player,
    enemy: Enemy
  ): { executed: boolean; result: ParryCombatResult } {
    const result: ParryCombatResult = {
      hitstopDurationMs: 0,
      cameraShake: 0,
      particles: [],
      floatTexts: []
    };

    const isLowHp = enemy.hp / enemy.maxHp <= this.EXECUTION_THRESHOLD_HP_RATIO;
    const isStaggered = enemy.isStaggered;

    if (!isLowHp && !isStaggered) {
      return { executed: false, result };
    }

    // Lock player into invulnerable execution animation
    player.isExecuting = true;
    player.executionTimer = 0.65;
    player.invuln = 0.8;
    player.executionTargetId = enemy.id;

    // Restore HP & MP (enhanced by Sigil of Crimson Penance relic)
    const healPct = player.relicBonuses?.['computed_exec_heal_pct'] || 0.15;
    const healHp = Math.round(player.maxHp * healPct);
    const healMp = Math.round(player.maxMp * 0.25);
    player.hp = Math.min(player.maxHp, player.hp + healHp);
    player.mp = Math.min(player.maxMp, player.mp + healMp);

    // Obliterate enemy
    enemy.hp = 0;
    enemy.dead = true;
    enemy.canBeExecuted = false;

    result.hitstopDurationMs = 120;
    result.cameraShake = 12;
    result.soundTrigger = 'execute_slash';

    // Crimson Blood / Aether Burst Particles
    for (let i = 0; i < 26; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = Math.random() * 180 + 70;
      result.particles.push({
        x: enemy.x,
        y: enemy.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: i % 2 === 0 ? '#e11d48' : '#38bdf8',
        size: 5,
        life: 0.5,
        maxLife: 0.5,
        glow: true
      });
    }

    result.floatTexts.push({
      x: enemy.x,
      y: enemy.y - 30,
      text: 'EXECUTION!',
      color: '#ef4444',
      size: 20,
      life: 1.0,
      vy: -50
    });

    result.floatTexts.push({
      x: player.x,
      y: player.y - 55,
      text: `+${healHp} HP  +${healMp} MP`,
      color: '#22c55e',
      size: 14,
      life: 1.0,
      vy: -35
    });

    return { executed: true, result };
  }

  // Create Guilt Remnant on Player Death
  public static createGuiltRemnant(player: Player): GuiltRemnant {
    const lostXp = Math.floor(player.xp * 0.5);
    player.xp -= lostXp;
    player.soulIntegrity = Math.max(1, player.soulIntegrity - 1);

    return {
      id: `guilt_${Date.now()}`,
      playerId: player.id,
      x: player.x,
      y: player.y,
      lostXp,
      fractureLevel: 7 - player.soulIntegrity
    };
  }

  // Recover Guilt Remnant when player walks over it
  public static recoverGuiltRemnant(
    player: Player,
    remnant: GuiltRemnant
  ): { recovered: boolean; xpGained: number } {
    if (Math.hypot(player.x - remnant.x, player.y - remnant.y) < 60) {
      player.xp += remnant.lostXp;
      player.soulIntegrity = Math.min(6, player.soulIntegrity + 1);
      return { recovered: true, xpGained: remnant.lostXp };
    }
    return { recovered: false, xpGained: 0 };
  }
}
