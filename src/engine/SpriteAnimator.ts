// ============================================================================
// AETHERIA: SHATTERED SPIRE - SPRITE ANIMATOR ENGINE
// ============================================================================
// Handles state-driven animation frames (idle, run, combo1, combo2, combo3,
// parry, dodge, hurt, execute) with support for external sprite sheets or
// high-fidelity procedural anime rendering fallback.

import { HeroId, Player } from '../types';

export type AnimationState =
  | 'idle'
  | 'run'
  | 'combo1'
  | 'combo2'
  | 'combo3'
  | 'parry'
  | 'dodge'
  | 'hurt'
  | 'execute';

export class SpriteAnimator {
  public static getPlayerAnimState(player: Player): AnimationState {
    if (player.isExecuting) return 'execute';
    if (player.isParrying) return 'parry';
    if (player.dashTime > 0) return 'dodge';
    if ((player.hitFlash || 0) > 0) return 'hurt';
    if (player.cdAtk > 0) {
      if (player.comboStep === 1) return 'combo1';
      if (player.comboStep === 2) return 'combo2';
      return 'combo3';
    }
    const isMoving = Math.hypot(player.vx, player.vy) > 0.4;
    return isMoving ? 'run' : 'idle';
  }
}
