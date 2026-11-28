// ============================================================================
// AETHERIA: SHATTERED SPIRE — PROCEDURAL LOOT & AFFIX GENERATOR
// ============================================================================

import { LootDrop } from '../../shared/types/entities';
import { randomUUID } from 'crypto';

export class LootGenerator {
  public static AFFIX_POOL = [
    { key: 'critPct', label: '+Crit%', min: 3, max: 12 },
    { key: 'parryWindowMs', label: '+Parry Window', min: 20, max: 60 },
    { key: 'poiseDmg', label: '+Poise Dmg', min: 4, max: 15 },
    { key: 'aetherRegen', label: '+Aether Regen', min: 2, max: 8 },
    { key: 'lifestealPct', label: '+Lifesteal%', min: 2, max: 6 }
  ];

  /**
   * Generates instanced loot drop from slain mobs or dungeon vaults
   */
  public static generateDrop(
    x: number,
    y: number,
    ownerCharId: string,
    tier: 'mob' | 'elite' | 'boss' | 'vault'
  ): LootDrop {
    // Determine rarity
    let rarity: LootDrop['rarity'] = 'common';
    let affixCount = 0;

    const roll = Math.random();
    if (tier === 'vault' || tier === 'boss') {
      if (roll < 0.25) { rarity = 'mythic'; affixCount = 3; }
      else if (roll < 0.65) { rarity = 'legendary'; affixCount = 2; }
      else { rarity = 'epic'; affixCount = 2; }
    } else if (tier === 'elite') {
      if (roll < 0.20) { rarity = 'legendary'; affixCount = 2; }
      else if (roll < 0.60) { rarity = 'epic'; affixCount = 1; }
      else { rarity = 'rare'; affixCount = 1; }
    } else {
      if (roll < 0.05) { rarity = 'epic'; affixCount = 1; }
      else if (roll < 0.25) { rarity = 'rare'; affixCount = 1; }
      else { rarity = 'common'; affixCount = 0; }
    }

    // Roll random affixes
    const affixes: Record<string, number> = {};
    if (affixCount > 0) {
      const shuffled = [...LootGenerator.AFFIX_POOL].sort(() => Math.random() - 0.5);
      for (let i = 0; i < affixCount; i++) {
        const aff = shuffled[i];
        const val = Math.floor(Math.random() * (aff.max - aff.min + 1)) + aff.min;
        affixes[aff.key] = val;
      }
    }

    const itemDefId = rarity === 'mythic' ? 'wpn_starfall_horizon' :
                      rarity === 'legendary' ? 'relic_quiet_riposte' :
                      rarity === 'epic' ? 'arm_iron_cuirass' : 'mat_aether_shard';

    return {
      id: randomUUID(),
      x: x + (Math.random() - 0.5) * 30,
      y: y + (Math.random() - 0.5) * 30,
      itemDefId,
      rarity,
      amount: rarity === 'common' ? Math.floor(Math.random() * 3 + 1) : 1,
      ownerCharId,
      createdMs: Date.now(),
      affixes
    };
  }

  /**
   * Checks magnetic pickup radius (80px)
   */
  public static checkMagneticPickup(playerX: number, playerY: number, loot: LootDrop): boolean {
    const dist = Math.hypot(loot.x - playerX, loot.y - playerY);
    return dist <= 80;
  }
}
