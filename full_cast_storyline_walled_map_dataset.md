{
  "meta": {
    "game": "Aetheria: Shattered Spire",
    "version": "5.0.0-full-cast",
    "sheets": {
      "heroes": "/assets/sheets/sheet_heroes.png",
      "npcs_villains": "/assets/sheets/sheet_npcs_villains.png",
      "tiles_bastion": "/assets/sheets/sheet_tiles_bastion.png",
      "tiles_caverns": "/assets/sheets/sheet_tiles_caverns.png"
    }
  },
  "spriteSlices": {
    "npcs_villains": {
      "sheet": "/assets/sheets/sheet_npcs_villains.png",
      "gridCols": 6,
      "gridRows": 3,
      "rowBounds": [
        { "y0": 0.05, "y1": 0.30 },
        { "y0": 0.36, "y1": 0.61 },
        { "y0": 0.67, "y1": 0.94 }
      ],
      "entries": {
        "npc_elder_veyra":      { "row": 0, "col": 0, "drawW": 78, "drawH": 96 },
        "npc_master_kael":      { "row": 0, "col": 1, "drawW": 94, "drawH": 96 },
        "npc_priestess_saria":  { "row": 0, "col": 2, "drawW": 76, "drawH": 94 },
        "npc_barnaby":          { "row": 0, "col": 3, "drawW": 78, "drawH": 94 },
        "npc_hermit_eldred":    { "row": 0, "col": 4, "drawW": 82, "drawH": 96 },
        "npc_blind_beggar":     { "row": 0, "col": 5, "drawW": 78, "drawH": 92 },

        "mob_penitent_guard":   { "row": 1, "col": 0, "drawW": 82, "drawH": 96 },
        "mob_aether_cultist":   { "row": 1, "col": 1, "drawW": 80, "drawH": 94 },
        "mob_corrupted_lancer": { "row": 1, "col": 2, "drawW": 102, "drawH": 96 },
        "mob_rogue_stalker":    { "row": 1, "col": 3, "drawW": 86, "drawH": 94 },
        "mob_ash_born_slinger": { "row": 1, "col": 4, "drawW": 86, "drawH": 94 },
        "mob_void_spawn":       { "row": 1, "col": 5, "drawW": 94, "drawH": 96 },

        "boss_aurelius":        { "row": 2, "col": 0, "drawW": 146, "drawH": 168 },
        "boss_malakor":         { "row": 2, "col": 1, "drawW": 140, "drawH": 164 },
        "boss_chronos_prime":   { "row": 2, "col": 2, "drawW": 150, "drawH": 168 },
        "boss_charybdis":       { "row": 2, "col": 3, "drawW": 164, "drawH": 160 },
        "boss_sylvanus":        { "row": 2, "col": 4, "drawW": 166, "drawH": 176 },
        "boss_vane":            { "row": 2, "col": 5, "drawW": 116, "drawH": 134 }
      }
    },
    "tiles_bastion": {
      "sheet": "/assets/sheets/sheet_tiles_bastion.png",
      "entries": {
        "wall_stone_block":   { "x0": 0.02, "y0": 0.05, "x1": 0.15, "y1": 0.29 },
        "wall_brick_dark":    { "x0": 0.15, "y0": 0.05, "x1": 0.22, "y1": 0.17 },
        "arch_cathedral":     { "x0": 0.25, "y0": 0.05, "x1": 0.44, "y1": 0.29 },
        "pillar_intact":      { "x0": 0.45, "y0": 0.05, "x1": 0.49, "y1": 0.29 },
        "pillar_broken":      { "x0": 0.50, "y0": 0.05, "x1": 0.54, "y1": 0.29 },
        "wall_mossy":         { "x0": 0.65, "y0": 0.05, "x1": 0.71, "y1": 0.29 },
        "battlement_top":     { "x0": 0.85, "y0": 0.05, "x1": 0.98, "y1": 0.16 },
        "road_cobble":        { "x0": 0.22, "y0": 0.36, "x1": 0.36, "y1": 0.47 },
        "road_moss_brick":    { "x0": 0.36, "y0": 0.36, "x1": 0.50, "y1": 0.47 },
        "stairs_stone":       { "x0": 0.50, "y0": 0.36, "x1": 0.57, "y1": 0.47 },
        "gate_portcullis":    { "x0": 0.02, "y0": 0.66, "x1": 0.11, "y1": 0.81 },
        "gate_ornate":        { "x0": 0.15, "y0": 0.66, "x1": 0.22, "y1": 0.81 },
        "wall_breakable":     { "x0": 0.30, "y0": 0.66, "x1": 0.38, "y1": 0.81 },
        "prop_runestone":     { "x0": 0.23, "y0": 0.82, "x1": 0.29, "y1": 0.96 },
        "prop_shrine_altar":  { "x0": 0.30, "y0": 0.81, "x1": 0.38, "y1": 0.96 },
        "prop_thorns":        { "x0": 0.52, "y0": 0.66, "x1": 0.59, "y1": 0.77 },
        "prop_spikes":        { "x0": 0.52, "y0": 0.78, "x1": 0.59, "y1": 0.86 },
        "prop_lantern":       { "x0": 0.66, "y0": 0.78, "x1": 0.70, "y1": 0.87 },
        "prop_chest_gold":    { "x0": 0.76, "y0": 0.78, "x1": 0.82, "y1": 0.86 },
        "prop_chest_crimson": { "x0": 0.52, "y0": 0.87, "x1": 0.59, "y1": 0.96 },
        "bg_cathedral_sky":   { "x0": 0.83, "y0": 0.66, "x1": 0.98, "y1": 0.81 },
        "bg_dark_forest":     { "x0": 0.83, "y0": 0.82, "x1": 0.98, "y1": 0.96 }
      }
    },
    "tiles_caverns": {
      "sheet": "/assets/sheets/sheet_tiles_caverns.png",
      "entries": {
        "cave_arch":          { "x0": 0.02, "y0": 0.05, "x1": 0.15, "y1": 0.29 },
        "stone_bridge_arch":  { "x0": 0.51, "y0": 0.05, "x1": 0.71, "y1": 0.29 },
        "bridge_viaduct":     { "x0": 0.02, "y0": 0.36, "x1": 0.15, "y1": 0.47 },
        "sewer_drain":        { "x0": 0.36, "y0": 0.36, "x1": 0.50, "y1": 0.47 },
        "rope_bridge":        { "x0": 0.71, "y0": 0.36, "x1": 0.85, "y1": 0.47 },
        "prop_crate":         { "x0": 0.02, "y0": 0.66, "x1": 0.07, "y1": 0.74 },
        "prop_hanging_cage":  { "x0": 0.23, "y0": 0.66, "x1": 0.27, "y1": 0.80 },
        "prop_gravestone":    { "x0": 0.30, "y0": 0.66, "x1": 0.36, "y1": 0.80 },
        "prop_lever":         { "x0": 0.02, "y0": 0.81, "x1": 0.06, "y1": 0.89 },
        "prop_chandelier":    { "x0": 0.24, "y0": 0.81, "x1": 0.30, "y1": 0.89 },
        "prop_gargoyle":      { "x0": 0.39, "y0": 0.81, "x1": 0.44, "y1": 0.89 },
        "prop_glow_shroom":   { "x0": 0.66, "y0": 0.76, "x1": 0.72, "y1": 0.86 },
        "prop_bone_pile":     { "x0": 0.52, "y0": 0.87, "x1": 0.60, "y1": 0.96 }
      }
    }
  },
  "npcs": [
    {
      "id": "npc_elder_veyra",
      "name": "Elder Veyra",
      "role": "Keeper of Oakhaven",
      "zoneId": "zone_01_oakhaven",
      "x": 960,
      "y": 760,
      "service": "main_quest_gate",
      "unlocksGate": "gate_oakhaven_east",
      "dialogue": [
        "The Seventh Bell tolled at dusk, sealing the roads of Aetheria behind iron and stone.",
        "Speak with Master Kael and Priestess Saria before you depart. I have raised the Eastern Pilgrimage Gate—seek Hermit Eldred along the Causeway."
      ]
    },
    {
      "id": "npc_master_kael",
      "name": "Master Kael",
      "role": "Runesmith & Weapon Forger",
      "zoneId": "zone_01_oakhaven",
      "x": 1340,
      "y": 760,
      "service": "weapon_forge",
      "costShards": 3,
      "dialogue": [
        "Steel dulls fast against corrupted roots and penitent plate. Bring me 3 Aether Shards and I will temper your edge (+15% ATK).",
        "If you break the cracked southern masonry, there is an old Relic chest I bricked up before the Spire fell."
      ]
    },
    {
      "id": "npc_priestess_saria",
      "name": "Priestess Saria",
      "role": "Chapel Healer & Soul Cleanser",
      "zoneId": "zone_01_oakhaven",
      "x": 1150,
      "y": 460,
      "service": "cleanse_soul_fracture",
      "costShards": 2,
      "dialogue": [
        "Every fall fractures a sliver of your memory. Kneel at the Prie-Dieu Shrine to save your pilgrimage, or bring 2 Shards so I may mend a fractured Soul Bar."
      ]
    },
    {
      "id": "npc_barnaby",
      "name": "Barnaby the Keep",
      "role": "Tavern Keeper of the Weeping Tankard",
      "zoneId": "zone_01_oakhaven",
      "x": 680,
      "y": 760,
      "service": "hearth_ale_buff",
      "costShards": 1,
      "dialogue": [
        "Warm Hearth Ale—restores your Flasks and grants +20% Stamina Regen for 90 seconds!",
        "Word from the bridges is Crimson PK Vane is taxing travellers east of the Causeway. Watch for his glowing red blade."
      ]
    },
    {
      "id": "npc_hermit_eldred",
      "name": "Hermit Eldred",
      "role": "Scroll-Keeper of the Causeway",
      "zoneId": "zone_02_causeway",
      "x": 3180,
      "y": 730,
      "service": "lore_and_catacomb_key",
      "dialogue": [
        "Take this Architect Scroll! Sylvanus guards the Eastern Sanctum, but beneath the southern sewer grate lies the Hollow Catacombs where Malakor the Crypt Lord tolls his bell.",
        "Burn Sylvanus's vine armor with Pyre, and meet the Corrupted Lancers' golden flashes with a crisp Parry."
      ]
    },
    {
      "id": "npc_blind_beggar",
      "name": "The Blind Beggar",
      "role": "Alms Seeker of the Sunken Sewers",
      "zoneId": "zone_02_causeway",
      "x": 3540,
      "y": 1400,
      "service": "alms_secret_quest",
      "almsRequired": 3,
      "rewardRelic": { "id": "rel_beggar_ring", "name": "Ring of Sightless Parry", "desc": "+80ms Perfect Parry Window & Reveals Cracked Walls" },
      "dialogue": [
        "Spare a single Aether Shard for one who listened too closely to the Seventh Bell?",
        "Give thrice, Pilgrim, and I shall place upon your hand the ring that hears iron before it strikes."
      ]
    }
  ],
  "minorVillains": [
    {
      "id": "mob_penitent_guard",
      "name": "Penitent Guard",
      "hp": 220, "poise": 110, "atk": 22, "speed": 105, "xp": 55,
      "telegraph": "amber_parryable",
      "behavior": "shield_bruiser",
      "zones": ["zone_02_causeway", "zone_03_sanctum", "zone_06_spire"]
    },
    {
      "id": "mob_aether_cultist",
      "name": "Aether Cultist",
      "hp": 145, "poise": 50, "atk": 24, "speed": 115, "xp": 50,
      "telegraph": "ranged_bolt",
      "behavior": "arcane_caster",
      "zones": ["zone_02_causeway", "zone_04_catacombs", "zone_06_spire"]
    },
    {
      "id": "mob_corrupted_lancer",
      "name": "Corrupted Lancer",
      "hp": 250, "poise": 95, "atk": 28, "speed": 142, "xp": 75,
      "telegraph": "amber_parryable",
      "behavior": "spear_charge",
      "zones": ["zone_02_causeway", "zone_03_sanctum", "zone_05_cinder_bridge"]
    },
    {
      "id": "mob_rogue_stalker",
      "name": "Rogue Stalker",
      "hp": 165, "poise": 60, "atk": 26, "speed": 182, "xp": 65,
      "telegraph": "amber_parryable",
      "behavior": "flank_dash",
      "zones": ["zone_02_causeway", "zone_05_cinder_bridge"]
    },
    {
      "id": "mob_ash_born_slinger",
      "name": "Ash-Born Slinger",
      "hp": 150, "poise": 45, "atk": 23, "speed": 145, "xp": 60,
      "telegraph": "pyre_shot",
      "behavior": "kiting_ranged",
      "zones": ["zone_05_cinder_bridge"]
    },
    {
      "id": "mob_void_spawn",
      "name": "Void Spawn",
      "hp": 210, "poise": 75, "atk": 32, "speed": 170, "xp": 85,
      "telegraph": "crimson_unparryable",
      "behavior": "abyssal_pounce",
      "zones": ["zone_04_catacombs", "zone_06_spire"]
    }
  ],
  "majorVillains": [
    {
      "id": "boss_sylvanus",
      "name": "Sylvanus, The Root-Bound",
      "chapter": "ACT I — THE FIRST SEAL",
      "zoneId": "zone_03_sanctum",
      "x": 6150, "y": 900,
      "hp": 1850, "poise": 210, "atk": 30, "weakness": "pyre",
      "quote": "\"Roots outlive kings. Kneel beneath the canopy or become its moss.\"",
      "drops": "First Seal + Verdant Core"
    },
    {
      "id": "boss_malakor",
      "name": "Malakor, The Crypt Lord",
      "chapter": "ACT II — BELLS OF THE HOLLOW CATACOMBS",
      "zoneId": "zone_04_catacombs",
      "x": 5800, "y": 900,
      "hp": 2450, "poise": 240, "atk": 36, "weakness": "astral",
      "quote": "\"Every bell you ring summons the dead you left behind.\"",
      "drops": "Crypt Scythe Relic + Second Seal"
    },
    {
      "id": "boss_vane",
      "name": "Crimson PK Vane",
      "chapter": "ACT III — TOLL OF THE CRIMSON VOW",
      "zoneId": "zone_05_cinder_bridge",
      "x": 5600, "y": 900,
      "hp": 2950, "poise": 260, "atk": 42, "weakness": "gale",
      "quote": "\"Only the strong keep their Soul Cores. Draw your steel, Starfall!\"",
      "drops": "Vane's Kendo Crest + Third Seal"
    },
    {
      "id": "boss_charybdis",
      "name": "Leviathan Charybdis",
      "chapter": "ACT IV — FLOODED AQUEDUCT ABYSS",
      "zoneId": "zone_05_cinder_bridge",
      "x": 6200, "y": 900,
      "hp": 3600, "poise": 310, "atk": 46, "weakness": "volt",
      "quote": "\"The drowned ocean swallows spire and pilgrim alike!\"",
      "drops": "Abyssal Tide Core + Fourth Seal"
    },
    {
      "id": "boss_chronos_prime",
      "name": "Chronos-Prime",
      "chapter": "ACT V — BELFRY OF BRASS",
      "zoneId": "zone_06_spire",
      "x": 4200, "y": 900,
      "hp": 4400, "poise": 380, "atk": 52, "weakness": "volt",
      "quote": "\"TEMPORAL DEVIATION DETECTED. REWINDING PILGRIM EXISTENCE.\"",
      "drops": "Chronos Pendulum + Fifth Seal"
    },
    {
      "id": "boss_aurelius",
      "name": "Sovereign Aurelius",
      "chapter": "FINALE — THE SEVENTH BELL",
      "zoneId": "zone_06_spire",
      "x": 6250, "y": 900,
      "hp": 6500, "poise": 520, "atk": 62, "weakness": "astral",
      "quote": "\"Six heroes, one shattered crown. Break my eclipse and reclaim the waking world!\"",
      "drops": "Crown of Dawn (True Ending)"
    }
  ],
  "storyMapZones": [
    {
      "id": "zone_01_oakhaven",
      "name": "Oakhaven Walled Bastion",
      "tileset": "tiles_bastion",
      "npcs": ["npc_elder_veyra", "npc_master_kael", "npc_priestess_saria", "npc_barnaby"],
      "mobs": [],
      "boss": null,
      "props": ["prop_shrine_altar", "prop_lantern", "prop_chest_gold", "wall_breakable", "gate_ornate"]
    },
    {
      "id": "zone_02_causeway",
      "name": "Pilgrim's Causeway & Sunken Sewers",
      "tileset": "tiles_bastion",
      "secondaryTileset": "tiles_caverns",
      "npcs": ["npc_hermit_eldred", "npc_blind_beggar"],
      "mobs": ["mob_penitent_guard", "mob_aether_cultist", "mob_corrupted_lancer", "mob_rogue_stalker"],
      "boss": null,
      "props": ["prop_lever", "sewer_drain", "prop_gravestone", "prop_glow_shroom", "prop_spikes"]
    },
    {
      "id": "zone_03_sanctum",
      "name": "Coliseum of Roots",
      "tileset": "tiles_bastion",
      "npcs": [],
      "mobs": ["mob_penitent_guard", "mob_corrupted_lancer"],
      "boss": "boss_sylvanus",
      "props": ["arch_cathedral", "pillar_broken", "prop_thorns", "prop_shrine_altar"]
    },
    {
      "id": "zone_04_catacombs",
      "name": "The Hollow Catacombs (Underground)",
      "tileset": "tiles_caverns",
      "npcs": [],
      "mobs": ["mob_aether_cultist", "mob_void_spawn"],
      "boss": "boss_malakor",
      "props": ["cave_arch", "prop_hanging_cage", "prop_bone_pile", "prop_chandelier", "prop_gargoyle"]
    },
    {
      "id": "zone_05_cinder_bridge",
      "name": "Crimson Viaduct & Flooded Abyss",
      "tileset": "tiles_caverns",
      "npcs": [],
      "mobs": ["mob_rogue_stalker", "mob_ash_born_slinger", "mob_corrupted_lancer"],
      "boss": "boss_vane",
      "secondaryBoss": "boss_charybdis",
      "props": ["bridge_viaduct", "rope_bridge", "prop_crate", "prop_chest_crimson"]
    },
    {
      "id": "zone_06_spire",
      "name": "The Aether Spire — Belfry & Throne",
      "tileset": "tiles_bastion",
      "npcs": [],
      "mobs": ["mob_penitent_guard", "mob_aether_cultist", "mob_void_spawn"],
      "boss": "boss_chronos_prime",
      "finalBoss": "boss_aurelius",
      "props": ["arch_cathedral", "pillar_intact", "gate_portcullis", "bg_cathedral_sky"]
    }
  ]
}