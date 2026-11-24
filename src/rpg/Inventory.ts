// ============================================================================
// AETHERIA: SHATTERED SPIRE - RPG INVENTORY, WEAPONS, RELICS & ALCHEMY
// ============================================================================
// Loaded directly from `aetheria_items_bestiary_dataset.json`:
// - 12 Hero Weapons (Starter & Awakened) with +0 to +10 Forging
// - 16 Gothic Relics with dynamic passive combat hooks
// - 5 Tinker Alchemy Crafting Recipes
// - 7 Bestiary mob definitions with drop tables

import itemsData from '../data/aetheria_items_bestiary_dataset.json';
import masterData from '../data/aetheria_master_data.json';

export const MASTER_DATA = masterData;
import {
  AlchemyRecipe,
  BestiaryEntry,
  Player,
  Relic,
  WeaponDef
} from '../types';

export const DATASET_WEAPONS: WeaponDef[] = itemsData.weapons as WeaponDef[];
export const DATASET_RECIPES: AlchemyRecipe[] = itemsData.alchemyRecipes as AlchemyRecipe[];
export const DATASET_BESTIARY: BestiaryEntry[] = itemsData.bestiary as BestiaryEntry[];
export const UPGRADE_CURVE = itemsData.upgradeCurve;

// Build Relic array compatible with Relic interface
export const ALL_RELICS: Relic[] = itemsData.relics.map(r => ({
  id: r.id,
  name: r.name,
  icon: getRelicIcon(r.id),
  realmId: r.realm,
  description: r.description,
  effectType: mapRelicEffectType(r.effectKey),
  effectValue: r.effectValue,
  unlocked: r.id === 'rel_quiet_riposte'
}));

function getRelicIcon(id: string): string {
  const icons: Record<string, string> = {
    rel_quiet_riposte: '🛡️',
    rel_zephyr_charm: '🪶',
    rel_blood_penance: '🩸',
    rel_truth_lens: '👁️',
    rel_spore_vial: '🍄',
    rel_ember_step: '🔥',
    rel_vane_crest: '⚔️',
    rel_aqua_charm: '🫧',
    rel_nerida_pearl: '🦪',
    rel_cryo_heart: '❄️',
    rel_genesis_chip: '💾',
    rel_brass_pendulum: '🕰️',
    rel_volt_coil: '⚡',
    rel_phoenix_ember: '🪶',
    rel_starfall_crest: '✨',
    rel_aurelia_tear: '👑'
  };
  return icons[id] || '✦';
}

function mapRelicEffectType(key: string): any {
  if (key === 'parry_window_ms') return 'parry_window';
  if (key === 'dodge_fire_trail') return 'dodge_fire_trail';
  if (key === 'reveal_illusions') return 'see_illusions';
  if (key === 'execution_heal_pct') return 'execution_heal';
  if (key === 'tide_resist_and_swim') return 'fast_aether_regen';
  if (key === 'poise_break_bonus_pct') return 'poise_boost';
  if (key === 'dodge_stamina_cost_mult') return 'stamina_reduction';
  return 'crit_surge';
}

export class InventoryManager {
  // Get upgrade requirements for weapon rank
  public static getUpgradeRequirements(currentLevel: number): {
    material: string;
    materialCount: number;
    soulTears: number;
  } {
    if (currentLevel < 3) {
      return { material: 'aether_shard', materialCount: (currentLevel + 1) * 3, soulTears: (currentLevel + 1) * 100 };
    } else if (currentLevel < 7) {
      return { material: 'cinder_ore', materialCount: (currentLevel - 2) * 4, soulTears: (currentLevel + 1) * 150 };
    } else {
      return { material: 'chronos_gear', materialCount: (currentLevel - 6) * 5, soulTears: (currentLevel + 1) * 200 };
    }
  }

  // Upgrade Player Weapon (+0 to +10)
  public static upgradeWeapon(player: Player, soulTearsAvailable: number): {
    success: boolean;
    costTears: number;
    message: string;
  } {
    if (player.weapon.level >= 10) {
      return { success: false, costTears: 0, message: 'Weapon is already at maximum rank (+10)!' };
    }

    const nextLevel = player.weapon.level + 1;
    const req = this.getUpgradeRequirements(player.weapon.level);
    player.materials = player.materials || {};

    if (soulTearsAvailable < req.soulTears) {
      return { success: false, costTears: req.soulTears, message: `Need ${req.soulTears} Soul Tears to forge +${nextLevel}!` };
    }

    const matCount = player.materials[req.material] || 0;
    if (matCount < req.materialCount) {
      const matName = req.material.replace(/_/g, ' ').toUpperCase();
      return {
        success: false,
        costTears: 0,
        message: `Missing materials! Need ${req.materialCount}x ${matName} (You have ${matCount})`
      };
    }

    // Deduct materials
    player.materials[req.material] -= req.materialCount;
    player.weapon.level = nextLevel;
    player.weapon.baseAtk = Math.round(player.weapon.baseAtk * 1.12); // +12% per rank

    // Unlock special weapon trait milestones
    if (nextLevel === 3) player.weapon.specialTrait = 'Keen Edge (+10% Crit Chance)';
    if (nextLevel === 6) player.weapon.specialTrait = 'Aether Bleed (Attacks shred 20% enemy armor)';
    if (nextLevel === 10) player.weapon.specialTrait = 'Sovereign Cleave (Heavy finishers trigger spatial shockwaves)';

    return {
      success: true,
      costTears: req.soulTears,
      message: `Forged ${player.weapon.name} to +${nextLevel}! (${player.weapon.specialTrait})`
    };
  }

  // Equip Relic into active loadout (max 4 active relics)
  public static equipRelic(player: Player, relicId: string): boolean {
    if (!player.equippedRelics) player.equippedRelics = [];
    if (player.equippedRelics.includes(relicId)) return false;
    if (player.equippedRelics.length >= 4) {
      player.equippedRelics.shift(); // Un-equip oldest if at cap
    }
    player.equippedRelics.push(relicId);
    this.recalculateRelicBonuses(player);
    return true;
  }

  public static unequipRelic(player: Player, relicId: string): boolean {
    if (!player.equippedRelics) return false;
    const idx = player.equippedRelics.indexOf(relicId);
    if (idx !== -1) {
      player.equippedRelics.splice(idx, 1);
      this.recalculateRelicBonuses(player);
      return true;
    }
    return false;
  }

  // Recalculate player combat parameters and passive hooks based on equipped relics
  public static recalculateRelicBonuses(player: Player) {
    player.relicBonuses = {};

    let parryWindowMsBonus = 0;
    let dodgeStaminaMult = 1.0;
    let executionHealPct = 0.15;
    let riposteDmgMult = 2.8;
    let poiseBreakBonus = 0;
    let linkArtDmgBonus = 0;
    let allStatsBonus = 0;

    (player.equippedRelics || []).forEach(relId => {
      const def = itemsData.relics.find(r => r.id === relId);
      if (!def) return;

      player.relicBonuses[def.effectKey] = def.effectValue;

      if (def.effectKey === 'parry_window_ms') parryWindowMsBonus += def.effectValue;
      if (def.effectKey === 'dodge_stamina_cost_mult') dodgeStaminaMult *= def.effectValue;
      if (def.effectKey === 'execution_heal_pct') executionHealPct = def.effectValue;
      if (def.effectKey === 'riposte_dmg_mult') riposteDmgMult = def.effectValue;
      if (def.effectKey === 'poise_break_bonus_pct') poiseBreakBonus += def.effectValue;
      if (def.effectKey === 'link_art_dmg_bonus_pct') linkArtDmgBonus += def.effectValue;
      if (def.effectKey === 'all_stats_bonus_pct') allStatsBonus += def.effectValue;
    });

    player.relicBonuses['computed_parry_ms'] = parryWindowMsBonus;
    player.relicBonuses['computed_dodge_cost_mult'] = dodgeStaminaMult;
    player.relicBonuses['computed_exec_heal_pct'] = executionHealPct;
    player.relicBonuses['computed_riposte_mult'] = riposteDmgMult;
    player.relicBonuses['computed_poise_break_bonus'] = poiseBreakBonus;
    player.relicBonuses['computed_link_art_bonus'] = linkArtDmgBonus;
    player.relicBonuses['computed_all_stats_bonus'] = allStatsBonus;

    if (allStatsBonus > 0) {
      player.maxHp = Math.round(player.baseMaxHp * (1 + allStatsBonus));
      player.atk = Math.round((player.atk || 30) * (1 + allStatsBonus));
    }
  }

  // Craft Alchemy Recipe
  public static craftItem(player: Player, recipeId: string): { success: boolean; message: string } {
    const recipe = DATASET_RECIPES.find(r => r.id === recipeId);
    if (!recipe) return { success: false, message: 'Alchemy recipe not found!' };

    player.materials = player.materials || {};
    player.inventoryItems = player.inventoryItems || {};

    for (const ing of recipe.ingredients) {
      if ((player.materials[ing.id] || 0) < ing.qty) {
        return { success: false, message: `Missing ${ing.qty}x ${ing.id.replace(/_/g, ' ')}` };
      }
    }

    for (const ing of recipe.ingredients) {
      player.materials[ing.id] -= ing.qty;
    }

    player.inventoryItems[recipeId] = (player.inventoryItems[recipeId] || 0) + 1;
    return { success: true, message: `Synthesized ${recipe.name}!` };
  }

  // Use Quick Item
  public static useQuickItem(player: Player, itemId: string): { success: boolean; message: string } {
    if (!player.inventoryItems || (player.inventoryItems[itemId] || 0) <= 0) {
      return { success: false, message: 'No items remaining!' };
    }

    player.inventoryItems[itemId]--;

    if (itemId === 'item_aether_flask') {
      player.hp = Math.min(player.maxHp, player.hp + player.maxHp * 0.55);
      return { success: true, message: 'Consumed Aether Flask: Restored 55% Max HP!' };
    } else if (itemId === 'item_cooling_tonic') {
      player.relicBonuses['heatstroke_immune'] = 120;
      return { success: true, message: 'Consumed Tide Tonic: 120s Heatstroke Immunity!' };
    } else if (itemId === 'item_hearth_draught') {
      player.relicBonuses['hypothermia_immune'] = 120;
      player.buffAtk = 120;
      return { success: true, message: 'Consumed Hearth Draught: 120s Hypothermia Immunity & +15% ATK!' };
    } else if (itemId === 'item_purify_tear') {
      if (player.soulIntegrity < 6) {
        player.soulIntegrity = Math.min(6, player.soulIntegrity + 1);
        return { success: true, message: 'Poured Refined Tear: Cleansed 1 Soul Fracture bar!' };
      }
      return { success: true, message: 'Soul Integrity is already intact (6/6)!' };
    }

    return { success: true, message: 'Item activated.' };
  }

  // Roll Monster Drops from Bestiary
  public static rollEnemyDrops(enemyNameOrId: string): string[] {
    const entry = DATASET_BESTIARY.find(b =>
      b.id === enemyNameOrId || enemyNameOrId.toLowerCase().includes(b.name.toLowerCase().split(' ')[0])
    );
    if (!entry) return ['aether_shard'];

    const drops: string[] = [];
    entry.drops.forEach(d => {
      if (Math.random() <= d.chance) drops.push(d.id);
    });

    return drops.length > 0 ? drops : ['aether_shard'];
  }
}
