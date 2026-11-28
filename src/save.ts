import { BASE_SOUL_CORES, HEROES } from './heroes';
import { ALL_RELICS } from './rpg/Inventory';
import { GameSaveData, HeroId, SoulCore } from './types';

const SAVE_KEY = 'ashveil_save_v2';
const LEGACY_SAVE_KEY = 'aetheria_shattered_spire_save_v2';

export function loadGameSave(): GameSaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem(LEGACY_SAVE_KEY);
    if (raw) {
      const data: GameSaveData = JSON.parse(raw);
      if (data && data.version >= 1) {
        if (!data.materials) {
          data.materials = { aether_shard: 6, verdant_herb: 4, cinder_ore: 0, chronos_gear: 0, aqua_dew: 0, volt_scrap: 0, astral_dust: 0 };
        }
        if (!data.inventoryItems) {
          data.inventoryItems = { item_aether_flask: 3, item_cooling_tonic: 1, item_hearth_draught: 0, item_overclock_bomb: 1, item_purify_tear: 1 };
        }
        return data;
      }
    }
  } catch (e) {
    console.warn('Failed to parse save game from localStorage', e);
  }

  // Initial Fresh Save Data
  const initialData: GameSaveData = {
    version: 2,
    heroLevels: {
      kaelen: { level: 1, xp: 0, maxHp: HEROES.kaelen.hp, atk: HEROES.kaelen.atk },
      sylphie: { level: 1, xp: 0, maxHp: HEROES.sylphie.hp, atk: HEROES.sylphie.atk },
      bram: { level: 1, xp: 0, maxHp: HEROES.bram.hp, atk: HEROES.bram.atk },
      vespera: { level: 1, xp: 0, maxHp: HEROES.vespera.hp, atk: HEROES.vespera.atk },
      tinker: { level: 1, xp: 0, maxHp: HEROES.tinker.hp, atk: HEROES.tinker.atk },
      nyx: { level: 1, xp: 0, maxHp: HEROES.nyx.hp, atk: HEROES.nyx.atk }
    },
    defeatedWardens: {},
    unlockedLoreLogs: ['log_000_aurelia'],
    collectedSoulCores: [...BASE_SOUL_CORES],
    collectedRelics: [ALL_RELICS[0].id],
    equippedCoreIds: {
      kaelen: [BASE_SOUL_CORES[0].id, BASE_SOUL_CORES[1].id, BASE_SOUL_CORES[2].id],
      sylphie: [BASE_SOUL_CORES[1].id, BASE_SOUL_CORES[0].id, BASE_SOUL_CORES[5].id],
      bram: [BASE_SOUL_CORES[3].id, BASE_SOUL_CORES[2].id, BASE_SOUL_CORES[4].id],
      vespera: [BASE_SOUL_CORES[0].id, BASE_SOUL_CORES[5].id, BASE_SOUL_CORES[4].id],
      tinker: [BASE_SOUL_CORES[4].id, BASE_SOUL_CORES[2].id, BASE_SOUL_CORES[1].id],
      nyx: [BASE_SOUL_CORES[2].id, BASE_SOUL_CORES[0].id, BASE_SOUL_CORES[1].id]
    },
    equippedRelicIds: {
      kaelen: [ALL_RELICS[0].id],
      sylphie: [ALL_RELICS[0].id],
      bram: [ALL_RELICS[0].id],
      vespera: [ALL_RELICS[0].id],
      tinker: [ALL_RELICS[0].id],
      nyx: [ALL_RELICS[0].id]
    },
    weaponUpgrades: {
      kaelen: 0,
      sylphie: 0,
      bram: 0,
      vespera: 0,
      tinker: 0,
      nyx: 0
    },
    unlockedShrines: ['shrine_verdant_hub'],
    discoveredChunks: ['4,18', '3,18', '4,19'],
    activeQuestIds: ['quest_act1_main', 'quest_hero_kaelen'],
    completedQuestIds: [],
    highestRealmReached: 'verdant',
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
    }
  };

  saveGameProgress(initialData);
  return initialData;
}

export function resetGameSave(): GameSaveData {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (e) {}
  return loadGameSave();
}

export function saveGameProgress(data: GameSaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save to localStorage', e);
  }
}

export function recordDefeatedWarden(realmId: string): GameSaveData {
  const save = loadGameSave();
  save.defeatedWardens[realmId] = true;
  saveGameProgress(save);
  return save;
}

export function unlockLoreLog(logId: string): GameSaveData {
  const save = loadGameSave();
  if (!save.unlockedLoreLogs.includes(logId)) {
    save.unlockedLoreLogs.push(logId);
    saveGameProgress(save);
  }
  return save;
}

export function saveHeroProgress(heroId: HeroId, level: number, xp: number, maxHp: number, atk: number): void {
  const save = loadGameSave();
  save.heroLevels[heroId] = { level, xp, maxHp, atk };
  saveGameProgress(save);
}

export function saveEquippedCores(heroId: HeroId, cores: [SoulCore, SoulCore, SoulCore]): void {
  const save = loadGameSave();
  save.equippedCoreIds[heroId] = [cores[0].id, cores[1].id, cores[2].id];
  saveGameProgress(save);
}

// Export Save Data as JSON Download
export function exportSaveAsJson(): string {
  const save = loadGameSave();
  return JSON.stringify(save, null, 2);
}

// Import Save Data from JSON String
export function importSaveFromJson(jsonString: string): boolean {
  try {
    const data: GameSaveData = JSON.parse(jsonString);
    if (data && data.version) {
      saveGameProgress(data);
      return true;
    }
  } catch (e) {
    console.error('Failed to import save from JSON', e);
  }
  return false;
}
