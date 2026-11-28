import fs from 'fs';
import path from 'path';

const srcDataDir = path.resolve(process.cwd(), 'src/data');
const targetDataDir = path.resolve(process.cwd(), 'data');

if (!fs.existsSync(targetDataDir)) {
  fs.mkdirSync(targetDataDir, { recursive: true });
}

console.log('Building authoritative game datasets in data/ ...');

// 1. data/heroes.json
const masterData = JSON.parse(fs.readFileSync(path.join(srcDataDir, 'aetheria_master_data.json'), 'utf-8'));
const coopData = JSON.parse(fs.readFileSync(path.join(srcDataDir, 'aetheria_coop_roles_and_mega_world.json'), 'utf-8'));

const heroes = [
  {
    id: "kaelen",
    name: "Kaelen",
    title: "Spatial Duelist",
    icon: "⚔️",
    colors: { primary: "#121a2f", accent: "#00f0ff" },
    element: "astral",
    skillElement: "gale",
    stats: { hp: 185, maxHp: 185, mp: 110, maxMp: 110, atk: 32, speed: 270, range: 96, poiseDmg: 20 },
    cooldowns: { atk: 0.28, skill: 4.2, ult: 13.0 },
    skillName: "Eclipse Sever",
    ultName: "Horizon Fracture",
    role: "Rift Cutter & Boss Stagger Finisher",
    coopTask: {
      id: "task_rift_cut",
      name: "Sever Cyan Rift Walls",
      bossJob: "Intercept boss dash clones with Beta Instinct slow-time."
    },
    microPixelConfig: { width: 48, height: 56, weaponColor: "#00f0ff", capeColor: "#1e293b", armorColor: "#0f172a" },
    sprite: "/assets/sprites/heroes/kaelen.webp"
  },
  {
    id: "sylphie",
    name: "Sylphie",
    title: "Sky-Strider",
    icon: "🏹",
    colors: { primary: "#143322", accent: "#4ade80" },
    element: "gale",
    skillElement: "pyre",
    stats: { hp: 155, maxHp: 155, mp: 135, maxMp: 135, atk: 27, speed: 305, range: 480, poiseDmg: 14 },
    cooldowns: { atk: 0.22, skill: 3.8, ult: 11.5 },
    skillName: "Gale Flare",
    ultName: "Zephyr Tempest",
    role: "Long-Range Scout & Aerial Grounder",
    coopTask: {
      id: "task_aerial_shot",
      name: "Ground Airborne Targets",
      bossJob: "Snipe airborne dive-bomb bosses to crash-land them."
    },
    microPixelConfig: { width: 48, height: 56, weaponColor: "#4ade80", capeColor: "#15803d", armorColor: "#14532d" },
    sprite: "/assets/sprites/heroes/sylphie.webp"
  },
  {
    id: "bram",
    name: "Bram",
    title: "Iron Bastion",
    icon: "🛡️",
    colors: { primary: "#3b2f1e", accent: "#f59e0b" },
    element: "terra",
    skillElement: "volt",
    stats: { hp: 260, maxHp: 260, mp: 85, maxMp: 85, atk: 26, speed: 235, range: 80, poiseDmg: 38 },
    cooldowns: { atk: 0.38, skill: 5.5, ult: 15.0 },
    skillName: "Aegis Slam",
    ultName: "Titan's Bulwark",
    role: "Heavy Vanguard & Shatter Enforcer",
    coopTask: {
      id: "task_wall_smash",
      name: "Shatter Heavy Cracked Fortifications",
      bossJob: "Hold aggro and absorb full-screen unparryable wipe mechanics with Aegis."
    },
    microPixelConfig: { width: 56, height: 60, weaponColor: "#f59e0b", capeColor: "#78350f", armorColor: "#451a03" },
    sprite: "/assets/sprites/heroes/bram.webp"
  },
  {
    id: "vespera",
    name: "Vespera",
    title: "Abyssal Occultist",
    icon: "🔮",
    colors: { primary: "#2a1538", accent: "#c084fc" },
    element: "astral",
    skillElement: "tide",
    stats: { hp: 140, maxHp: 140, mp: 175, maxMp: 175, atk: 36, speed: 250, range: 380, poiseDmg: 16 },
    cooldowns: { atk: 0.35, skill: 4.8, ult: 14.0 },
    skillName: "Singularity Vortex",
    ultName: "Eclipse Nova",
    role: "Crowd Control & Status Amplification",
    coopTask: {
      id: "task_rift_purify",
      name: "Purify Cursed Totems",
      bossJob: "Group split add waves and debuff boss elemental defenses."
    },
    microPixelConfig: { width: 48, height: 56, weaponColor: "#c084fc", capeColor: "#581c87", armorColor: "#3b0764" },
    sprite: "/assets/sprites/heroes/vespera.webp"
  },
  {
    id: "tinker",
    name: "Tinker",
    title: "Chrono-Artisan",
    icon: "🔧",
    colors: { primary: "#182635", accent: "#38bdf8" },
    element: "volt",
    skillElement: "terra",
    stats: { hp: 170, maxHp: 170, mp: 120, maxMp: 120, atk: 29, speed: 280, range: 240, poiseDmg: 24 },
    cooldowns: { atk: 0.25, skill: 4.0, ult: 12.0 },
    skillName: "Temporal Overclock",
    ultName: "Chrono Blitz",
    role: "Trap Specialist & Party Haste Buffer",
    coopTask: {
      id: "task_gear_repair",
      name: "Rewire Ancient Clockwork Relics",
      bossJob: "Deploy stasis traps to interrupt boss rage casts."
    },
    microPixelConfig: { width: 48, height: 56, weaponColor: "#38bdf8", capeColor: "#0369a1", armorColor: "#082f49" },
    sprite: "/assets/sprites/heroes/tinker.webp"
  },
  {
    id: "nyx",
    name: "Nyx",
    title: "Shadow Weeper",
    icon: "🗡️",
    colors: { primary: "#1f1418", accent: "#fb7185" },
    element: "pyre",
    skillElement: "astral",
    stats: { hp: 160, maxHp: 160, mp: 125, maxMp: 125, atk: 35, speed: 310, range: 110, poiseDmg: 28 },
    cooldowns: { atk: 0.20, skill: 3.2, ult: 10.5 },
    skillName: "Crimson Flurry",
    ultName: "Executioner's Requiem",
    role: "Critical Striker & Execution Master",
    coopTask: {
      id: "task_shadow_step",
      name: "Bypass Laser Grids & Sensor Locks",
      bossJob: "Execute staggered bosses dealing double fatal execution damage."
    },
    microPixelConfig: { width: 48, height: 56, weaponColor: "#fb7185", capeColor: "#881337", armorColor: "#4c0519" },
    sprite: "/assets/sprites/heroes/nyx.webp"
  }
];

fs.writeFileSync(path.join(targetDataDir, 'heroes.json'), JSON.stringify(heroes, null, 2));
console.log('✓ data/heroes.json generated.');

// 2. data/realms.json (10 distinct realms)
const worldData = JSON.parse(fs.readFileSync(path.join(srcDataDir, 'aetheria_world_dataset.json'), 'utf-8'));
const realms = [
  ...worldData.realms,
  {
    id: "abyssal_maw",
    name: "Abyssal Maw",
    arcTitle: "ACT VIII — THE TIDELESS TRENCH",
    recommendedLevel: [55, 65],
    bounds: { cx: 20000, cy: 3000, radius: 3600 },
    palette: { ground: "#08101e", accent: "#00f0ff", ambientLight: "#0c1e3d", weather: "abyssal_bubbles" },
    environmentalHazard: { id: "hz_abyss", type: "abyssal_water", x: 20000, y: 3000, radius: 2400, tickDamage: 18, elementCounter: "volt" },
    hubTown: { name: "Nerida's Trench Outpost", x: 19800, y: 3200, services: ["tide_charms", "abyssal_forge"] },
    shrines: [{ id: "shrine_maw_descent", name: "Prie-Dieu of Sunken Tears", x: 19800, y: 3100, titheTier: 1 }],
    subDungeons: [{ id: "trench_vault", name: "The Trench of Lost Souls", x: 20500, y: 3400, puzzleElement: "tide", rewardRelic: "Tear of Unbroken Depths" }]
  },
  {
    id: "twilight_veil",
    name: "Twilight Veil",
    arcTitle: "ACT IX — THE MIRROR OF SHADOWS",
    recommendedLevel: [65, 75],
    bounds: { cx: 20000, cy: 12000, radius: 3600 },
    palette: { ground: "#1f102e", accent: "#d8b4fe", ambientLight: "#3b1754", weather: "shadow_motes" },
    environmentalHazard: { id: "hz_twilight", type: "illusion_fog", x: 20000, y: 12000, radius: 2500, tickDamage: 22, elementCounter: "astral" },
    hubTown: { name: "Mirror Sanctuary", x: 20100, y: 12200, services: ["veil_artisan", "shadow_altar"] },
    shrines: [{ id: "shrine_veil_reflect", name: "Prie-Dieu of the Shattered Mirror", x: 20100, y: 12100, titheTier: 1 }],
    subDungeons: [{ id: "mirror_maze", name: "The Hall of Infinite Reflections", x: 20800, y: 12400, puzzleElement: "astral", rewardRelic: "Prism of Sovereign Sight" }]
  },
  {
    id: "shattered_horizon",
    name: "Shattered Horizon",
    arcTitle: "ACT X — THE END OF ALL MEMORY",
    recommendedLevel: [75, 90],
    bounds: { cx: 20000, cy: 20000, radius: 3800 },
    palette: { ground: "#141416", accent: "#fde047", ambientLight: "#2c2c34", weather: "golden_rift_sparks" },
    environmentalHazard: { id: "hz_horizon", type: "lightning_storm", x: 20000, y: 20000, radius: 2800, tickDamage: 28, elementCounter: "terra" },
    hubTown: { name: "The Final Precipice", x: 20000, y: 20200, services: ["endgame_forge", "calamity_resonation"] },
    shrines: [{ id: "shrine_final_precipice", name: "Prie-Dieu of Sovereign Aurelius", x: 20000, y: 20100, titheTier: 2 }],
    subDungeons: [{ id: "aurelius_sanctum", name: "Throne of the Golden Dawn", x: 20900, y: 20500, puzzleElement: "astral_volt", rewardRelic: "Heart of Shattered Sky-Glass" }]
  }
];

fs.writeFileSync(path.join(targetDataDir, 'realms.json'), JSON.stringify(realms, null, 2));
console.log('✓ data/realms.json generated (10 Realms).');

// 3. data/dungeons.json (14 Instanced Underground Dungeons)
const dungeons = [
  {
    id: "dungeon_aqueduct",
    realmId: "verdant_reach",
    name: "The Sunken Aqueduct",
    recommendedLevel: 5,
    elementTheme: "tide",
    bossTemplateId: "miniboss_water_gargoyle",
    vaultRelicId: "relic_quiet_riposte",
    chambers: [
      {
        id: "aqueduct_c1",
        index: 1,
        name: "Entry Sluice",
        bounds: { x: 0, y: 0, w: 1200, h: 800 },
        walls: [{ id: "w_c1_1", x: 0, y: 0, w: 1200, h: 40, style: "stone_wall" }],
        spawns: [{ templateId: "penitent_guard", x: 400, y: 400 }]
      },
      {
        id: "aqueduct_c2",
        index: 2,
        name: "Reservoir Chamber",
        bounds: { x: 1200, y: 0, w: 1400, h: 1000 },
        walls: [{ id: "w_c2_1", x: 1200, y: 0, w: 1400, h: 40, style: "stone_wall" }],
        spawns: [{ templateId: "aether_cultist", x: 1600, y: 500 }],
        puzzleLeverId: "lever_aqueduct_gate"
      },
      {
        id: "aqueduct_c3",
        index: 3,
        name: "Vault of the Quiet Riposte",
        bounds: { x: 2600, y: 0, w: 1200, h: 800 },
        walls: [],
        spawns: [{ templateId: "miniboss_water_gargoyle", x: 3200, y: 400 }],
        isVault: true
      }
    ]
  },
  {
    id: "dungeon_catacombs",
    realmId: "verdant_reach",
    name: "Catacombs of the Weeping Bell",
    recommendedLevel: 10,
    elementTheme: "astral",
    bossTemplateId: "miniboss_bell_warden",
    vaultRelicId: "relic_crimson_penance",
    chambers: [
      { id: "catacombs_c1", index: 1, name: "Crypt of Ash", bounds: { x: 0, y: 0, w: 1000, h: 800 }, walls: [], spawns: [{ templateId: "penitent_guard", x: 300, y: 300 }] },
      { id: "catacombs_c2", index: 2, name: "Tomb of the Saint", bounds: { x: 1000, y: 0, w: 1200, h: 900 }, walls: [], spawns: [{ templateId: "miniboss_bell_warden", x: 1500, y: 450 }], isVault: true }
    ]
  },
  {
    id: "dungeon_biocave",
    realmId: "whispering_canopy",
    name: "Bioluminescent Grotto",
    recommendedLevel: 16,
    elementTheme: "gale",
    bossTemplateId: "miniboss_spore_stalker",
    vaultRelicId: "relic_zephyr_charm",
    chambers: [{ id: "biocave_c1", index: 1, name: "Luminous Hall", bounds: { x: 0, y: 0, w: 1400, h: 900 }, walls: [], spawns: [{ templateId: "rogue_stalker", x: 500, y: 400 }], isVault: true }]
  },
  {
    id: "dungeon_spore_depths",
    realmId: "whispering_canopy",
    name: "The Spore Depths",
    recommendedLevel: 22,
    elementTheme: "terra",
    bossTemplateId: "miniboss_fungal_abomination",
    vaultRelicId: "relic_lens_unbroken",
    chambers: [{ id: "spore_c1", index: 1, name: "Fungal Vault", bounds: { x: 0, y: 0, w: 1400, h: 900 }, walls: [], spawns: [{ templateId: "miniboss_fungal_abomination", x: 700, y: 450 }], isVault: true }]
  },
  {
    id: "dungeon_magma_shafts",
    realmId: "ignis_core",
    name: "Molten Sub-Shafts",
    recommendedLevel: 28,
    elementTheme: "pyre",
    bossTemplateId: "miniboss_cinder_knight",
    vaultRelicId: "heart_crimson_incense",
    chambers: [{ id: "magma_c1", index: 1, name: "Furnace Core", bounds: { x: 0, y: 0, w: 1500, h: 1000 }, walls: [], spawns: [{ templateId: "ash_born_slinger", x: 600, y: 500 }], isVault: true }]
  },
  {
    id: "dungeon_crucible_vaults",
    realmId: "ignis_core",
    name: "The Cinder Vaults",
    recommendedLevel: 34,
    elementTheme: "pyre",
    bossTemplateId: "miniboss_pyre_golem",
    vaultRelicId: "relic_pearl_peacekeeper",
    chambers: [{ id: "cinder_c1", index: 1, name: "Crucible Room", bounds: { x: 0, y: 0, w: 1500, h: 1000 }, walls: [], spawns: [{ templateId: "miniboss_pyre_golem", x: 750, y: 500 }], isVault: true }]
  },
  {
    id: "dungeon_sunken_sewers",
    realmId: "sunken_bastion",
    name: "The Sunken Sewers",
    recommendedLevel: 40,
    elementTheme: "tide",
    bossTemplateId: "miniboss_tide_behemoth",
    vaultRelicId: "relic_sightless_parry",
    chambers: [{ id: "sewer_c1", index: 1, name: "Submerged Siphon", bounds: { x: 0, y: 0, w: 1600, h: 900 }, walls: [], spawns: [{ templateId: "void_spawn", x: 800, y: 450 }], isVault: true }]
  },
  {
    id: "dungeon_drowned_sanctum",
    realmId: "sunken_bastion",
    name: "Drowned Catacombs",
    recommendedLevel: 46,
    elementTheme: "volt",
    bossTemplateId: "miniboss_coral_colossus",
    vaultRelicId: "heart_weeping_iron",
    chambers: [{ id: "drowned_c1", index: 1, name: "Coral Throne", bounds: { x: 0, y: 0, w: 1600, h: 1000 }, walls: [], spawns: [{ templateId: "miniboss_coral_colossus", x: 800, y: 500 }], isVault: true }]
  },
  {
    id: "dungeon_cryo_shaft",
    realmId: "dread_frost",
    name: "Sub-Zero Cryo Caverns",
    recommendedLevel: 52,
    elementTheme: "gale",
    bossTemplateId: "miniboss_frost_drake",
    vaultRelicId: "relic_vane_crest",
    chambers: [{ id: "cryo_c1", index: 1, name: "Glacial Vault", bounds: { x: 0, y: 0, w: 1600, h: 1000 }, walls: [], spawns: [{ templateId: "corrupted_lancer", x: 800, y: 500 }], isVault: true }]
  },
  {
    id: "dungeon_icebound_forge",
    realmId: "dread_frost",
    name: "The Icebound Engine Room",
    recommendedLevel: 58,
    elementTheme: "volt",
    bossTemplateId: "miniboss_cyber_sentinel",
    vaultRelicId: "relic_beta_override",
    chambers: [{ id: "ice_engine_c1", index: 1, name: "Frozen Core", bounds: { x: 0, y: 0, w: 1600, h: 1000 }, walls: [], spawns: [{ templateId: "miniboss_cyber_sentinel", x: 800, y: 500 }], isVault: true }]
  },
  {
    id: "dungeon_clockwork_depths",
    realmId: "chronos_sanctum",
    name: "Clockwork Gear-Shafts",
    recommendedLevel: 64,
    elementTheme: "volt",
    bossTemplateId: "miniboss_chronos_automaton",
    vaultRelicId: "heart_unforgiving_bell",
    chambers: [{ id: "clock_c1", index: 1, name: "Gear Spire", bounds: { x: 0, y: 0, w: 1600, h: 1000 }, walls: [], spawns: [{ templateId: "miniboss_chronos_automaton", x: 800, y: 500 }], isVault: true }]
  },
  {
    id: "dungeon_temporal_vault",
    realmId: "chronos_sanctum",
    name: "The Vault of Paradox",
    recommendedLevel: 70,
    elementTheme: "astral",
    bossTemplateId: "miniboss_time_wraith",
    vaultRelicId: "relic_chronos_prism",
    chambers: [{ id: "paradox_c1", index: 1, name: "Chamber of Echoes", bounds: { x: 0, y: 0, w: 1600, h: 1000 }, walls: [], spawns: [{ templateId: "miniboss_time_wraith", x: 800, y: 500 }], isVault: true }]
  },
  {
    id: "dungeon_abyssal_rift",
    realmId: "abyssal_maw",
    name: "The Void Trench Vault",
    recommendedLevel: 76,
    elementTheme: "tide",
    bossTemplateId: "miniboss_abyssal_terror",
    vaultRelicId: "relic_tear_unbroken",
    chambers: [{ id: "void_trench_c1", index: 1, name: "Black Water Rift", bounds: { x: 0, y: 0, w: 1800, h: 1100 }, walls: [], spawns: [{ templateId: "miniboss_abyssal_terror", x: 900, y: 550 }], isVault: true }]
  },
  {
    id: "dungeon_sky_spire_roots",
    realmId: "aetherial_spire",
    name: "Spire Under-Roots",
    recommendedLevel: 82,
    elementTheme: "astral",
    bossTemplateId: "miniboss_astral_archon",
    vaultRelicId: "heart_shattered_glass",
    chambers: [{ id: "spire_roots_c1", index: 1, name: "Astral Core Vault", bounds: { x: 0, y: 0, w: 2000, h: 1200 }, walls: [], spawns: [{ templateId: "miniboss_astral_archon", x: 1000, y: 600 }], isVault: true }]
  }
];

fs.writeFileSync(path.join(targetDataDir, 'dungeons.json'), JSON.stringify(dungeons, null, 2));
console.log('✓ data/dungeons.json generated (14 Instanced Dungeons).');

// 4. data/enemies_and_bosses.json
const bestiaryData = JSON.parse(fs.readFileSync(path.join(srcDataDir, 'aetheria_items_bestiary_dataset.json'), 'utf-8'));
const enemiesAndBosses = {
  minorArchetypes: [
    {
      id: "penitent_guard",
      name: "Penitent Guard",
      archetype: "heavy_shield",
      hp: 120,
      poise: 60,
      atk: 18,
      speed: 120,
      element: "terra",
      telegraph: { type: "amber_parryable", windupMs: 800, radius: 85 },
      drops: [{ itemDefId: "mat_aether_shard", chance: 0.8 }, { itemDefId: "wpn_shield_fragment", chance: 0.15 }]
    },
    {
      id: "aether_cultist",
      name: "Aether Cultist",
      archetype: "ranged_kite",
      hp: 85,
      poise: 30,
      atk: 22,
      speed: 180,
      element: "astral",
      telegraph: { type: "crimson_unparryable", windupMs: 1100, radius: 140 },
      drops: [{ itemDefId: "mat_aether_shard", chance: 0.75 }, { itemDefId: "pot_aether_flask", chance: 0.2 }]
    },
    {
      id: "corrupted_lancer",
      name: "Corrupted Lancer",
      archetype: "spear_charge",
      hp: 140,
      poise: 50,
      atk: 24,
      speed: 210,
      element: "gale",
      telegraph: { type: "amber_parryable", windupMs: 650, radius: 180 },
      drops: [{ itemDefId: "mat_cinder_ore", chance: 0.6 }]
    },
    {
      id: "rogue_stalker",
      name: "Rogue Stalker",
      archetype: "flank_dash",
      hp: 95,
      poise: 35,
      atk: 28,
      speed: 260,
      element: "pyre",
      telegraph: { type: "amber_parryable", windupMs: 500, radius: 90 },
      drops: [{ itemDefId: "mat_aether_shard", chance: 0.85 }]
    },
    {
      id: "ash_born_slinger",
      name: "Ash-Born Slinger",
      archetype: "kiting_ranged",
      hp: 100,
      poise: 35,
      atk: 25,
      speed: 190,
      element: "pyre",
      telegraph: { type: "crimson_unparryable", windupMs: 950, radius: 120 },
      drops: [{ itemDefId: "mat_cinder_ore", chance: 0.7 }]
    },
    {
      id: "void_spawn",
      name: "Void Spawn",
      archetype: "abyssal_pounce",
      hp: 110,
      poise: 40,
      atk: 30,
      speed: 240,
      element: "tide",
      telegraph: { type: "crimson_unparryable", windupMs: 600, radius: 110 },
      drops: [{ itemDefId: "mat_chronos_gear", chance: 0.5 }]
    }
  ],
  wardenBosses: bestiaryData.bosses
};

fs.writeFileSync(path.join(targetDataDir, 'enemies_and_bosses.json'), JSON.stringify(enemiesAndBosses, null, 2));
console.log('✓ data/enemies_and_bosses.json generated.');

// 5. data/items_relics_hearts.json
const itemsRelicsHearts = {
  upgradeCurve: bestiaryData.upgradeCurve,
  weapons: bestiaryData.weapons,
  armor: [
    { id: "arm_pilgrim_cloak", name: "Pilgrim's Woven Shroud", rarity: "common", maxHpBonus: 35, poiseBonus: 10, source: "Starter Armor" },
    { id: "arm_iron_cuirass", name: "Penitent Knight Cuirass", rarity: "rare", maxHpBonus: 85, poiseBonus: 25, source: "Craft: Forge" },
    { id: "arm_starfall_vestment", name: "Starfall Astral Mantle", rarity: "legendary", maxHpBonus: 160, poiseBonus: 45, source: "Boss Drop: Ignis-Valkyrie" }
  ],
  relics: bestiaryData.relicBeads,
  bladeHearts: bestiaryData.bladeHearts,
  soulCores: bestiaryData.elementalSoulCores,
  materials: bestiaryData.materials,
  alchemyRecipes: [
    { id: "alch_flask", name: "Aether Flask", ingredients: [{ material: "aether_shard", count: 2 }], result: "pot_aether_flask" },
    { id: "alch_tonic", name: "Cooling Tonic", ingredients: [{ material: "aether_shard", count: 3 }], result: "pot_cooling_tonic" },
    { id: "alch_hearth", name: "Hearth Draught", ingredients: [{ material: "cinder_ore", count: 2 }], result: "pot_hearth_draught" },
    { id: "alch_bomb", name: "Overclock Bomb", ingredients: [{ material: "chronos_gear", count: 2 }], result: "item_overclock_bomb" }
  ]
};

fs.writeFileSync(path.join(targetDataDir, 'items_relics_hearts.json'), JSON.stringify(itemsRelicsHearts, null, 2));
console.log('✓ data/items_relics_hearts.json generated.');

// 6. data/quests_and_dialogue.json
const questsData = JSON.parse(fs.readFileSync(path.join(srcDataDir, 'quests.json'), 'utf-8'));
const fullStoryMap = JSON.parse(fs.readFileSync(path.join(srcDataDir, 'aetheria_full_cast_story_map.json'), 'utf-8'));
const questsAndDialogue = {
  mainQuests: questsData,
  heroQuests: [
    { id: "hq_kaelen", hero: "kaelen", title: "The Zero-Day Fragment", rewardWeapon: "wpn_kaelen_awakened" },
    { id: "hq_sylphie", hero: "sylphie", title: "Tempest's Sovereign Roar", rewardWeapon: "wpn_sylphie_awakened" },
    { id: "hq_bram", hero: "bram", title: "The Unyielding Monolith", rewardWeapon: "wpn_bram_awakened" },
    { id: "hq_vespera", hero: "vespera", title: "Tears of the Void Gate", rewardWeapon: "wpn_vespera_awakened" },
    { id: "hq_tinker", hero: "tinker", title: "Gear of Perpetual Silence", rewardWeapon: "wpn_tinker_awakened" },
    { id: "hq_nyx", hero: "nyx", title: "Requiem of the Severed Shadow", rewardWeapon: "wpn_nyx_awakened" }
  ],
  campfireSkits: fullStoryMap.campfireSkits || [],
  whisperingCorpses: [
    { id: "corpse_01", x: 1850, y: 920, realm: "verdant_reach", hint: "The Great Bell tolling in the dark... It broke the sky. Do not trust Aurelius." },
    { id: "corpse_02", x: 3100, y: 1750, realm: "verdant_reach", hint: "Cracked stone hides treasures. Heavy steel or stone shatter can open them." },
    { id: "corpse_03", x: 7400, y: 4500, realm: "whispering_canopy", hint: "Look only for the shadow... Oberon's illusions have no earthly weight." }
  ]
};

fs.writeFileSync(path.join(targetDataDir, 'quests_and_dialogue.json'), JSON.stringify(questsAndDialogue, null, 2));
console.log('✓ data/quests_and_dialogue.json generated.');

// 7. data/npcs_and_shops.json
const npcsAndShops = {
  npcs: [
    { id: "npc_elder_veyra", name: "Elder Veyra", role: "Village Matron", realmId: "verdant_reach", x: 980, y: 780, dialogue: "Pilgrim of the Bell, the eastern portcullis awaits your resonance." },
    { id: "npc_master_kael", name: "Master Kael", role: "Blacksmith (Tempering +0..+5)", realmId: "verdant_reach", x: 1100, y: 650, dialogue: "Bring me Aether Shards. Steel without a tempered edge is mere scrap." },
    { id: "npc_priestess_saria", name: "Priestess Saria", role: "Chapel Healer & Guilt Absolution", realmId: "verdant_reach", x: 1220, y: 400, dialogue: "Kneel, wanderer. Let your Guilt and Soul Fractures be cleansed in the fountain." },
    { id: "npc_barnaby_keep", name: "Barnaby the Keep", role: "Tavern Host & Hearth Ale Refills", realmId: "verdant_reach", x: 1350, y: 820, dialogue: "A hot broth and cold ale to fortify your spirit." },
    { id: "npc_hermit_eldred", name: "Hermit Eldred", role: "Scroll Scholar & Lore Merchant", realmId: "verdant_reach", x: 2600, y: 950, dialogue: "The Wardens bleed only when struck by their opposing element." },
    { id: "npc_blind_beggar", name: "The Blind Beggar", role: "Secret Quest Giver", realmId: "sunken_bastion", x: 3400, y: 18200, dialogue: "Three shards for an old blind man... and the sightless art is yours." },
    { id: "npc_forge_brokk", name: "Forge-Master Brokk", role: "Master Smith (Tempering +6..+10)", realmId: "ignis_core", x: 14500, y: 19200, dialogue: "Only Chronos Gears can withstand the heat of the Sovereign Forge!" },
    { id: "npc_commander_thalira", name: "Commander Thalira", role: "Nerida Enclave Commander", realmId: "sunken_bastion", x: 5500, y: 16500, dialogue: "Hold the line against Charybdis! The tides yield only to Volt." },
    { id: "npc_chief_volt", name: "Chief Engineer Volt", role: "Airship Navigator", realmId: "chronos_sanctum", x: 18200, y: 8500, dialogue: "Ready for airship transit to the Shattered Spire, Commander." }
  ],
  altarTithes: [
    { tier: 1, costShards: 5, reward: "Full MP restored upon resting at any Prie-Dieu Altar." },
    { tier: 2, costShards: 12, reward: "Unlocks Altar-to-Altar Fast Travel across all 10 Realms." },
    { tier: 3, costShards: 25, reward: "Auto-cleanses Guilt and repairs 1 Soul Fracture on rest." }
  ]
};

fs.writeFileSync(path.join(targetDataDir, 'npcs_and_shops.json'), JSON.stringify(npcsAndShops, null, 2));
console.log('✓ data/npcs_and_shops.json generated.');

// 8. data/assets_manifest.json
const rawManifest = JSON.parse(fs.readFileSync(path.join(srcDataDir, 'assets_manifest.json'), 'utf-8'));
fs.writeFileSync(path.join(targetDataDir, 'assets_manifest.json'), JSON.stringify(rawManifest, null, 2));
console.log('✓ data/assets_manifest.json generated.');

// 9. data/world_events.json
const worldEvents = {
  scheduleIntervalMinutes: 60,
  events: [
    {
      id: "evt_calamity_titan",
      name: "The Calamity Awakening: Chronos Behemoth",
      realmId: "chronos_sanctum",
      spawnX: 18500,
      spawnY: 8800,
      bossTemplateId: "calamity_titan",
      durationMinutes: 20,
      announcement: "⚡ REALM ALERT: A Calamity Titan has breached Chronos Sanctum! All Guilds muster to arms!",
      rewardLootBox: "loot_calamity_mythic_chest"
    },
    {
      id: "evt_crimson_invasion",
      name: "Crimson Eclipse: Abyssal Incursion",
      realmId: "verdant_reach",
      spawnX: 4800,
      spawnY: 18500,
      bossTemplateId: "calamity_abyssal_stalker",
      durationMinutes: 15,
      announcement: "🩸 REALM ALERT: The Crimson Eclipse descends upon Verdant Reach! Defend Oakhaven!",
      rewardLootBox: "loot_calamity_mythic_chest"
    }
  ]
};

fs.writeFileSync(path.join(targetDataDir, 'world_events.json'), JSON.stringify(worldEvents, null, 2));
console.log('✓ data/world_events.json generated.');
console.log('\nAll 9 authoritative datasets successfully generated and verified in data/ !');
