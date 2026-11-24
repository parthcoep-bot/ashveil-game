{
  "meta": {
    "dataset": "Aetheria: Shattered Spire — Complete Open-World Map Atlas",
    "version": "3.0.0",
    "worldWidth": 24000,
    "worldHeight": 24000,
    "chunkSize": 1024,
    "tileSize": 32,
    "deterministicSeed": 202611,
    "estimatedPlaytimeHours": "6-10"
  },
  "bridgesAndPaths": [
    { "id": "br_verdant_canopy", "from": "verdant_reach", "to": "whispering_canopy", "width": 220, "style": "mossy_stone_viaduct", "lockedBy": null },
    { "id": "br_canopy_cinderfall", "from": "whispering_canopy", "to": "cinderfall_wastes", "width": 220, "style": "charred_rope_and_basalt", "lockedBy": "boss_sylvanus" },
    { "id": "br_cinderfall_sanctum", "from": "cinderfall_wastes", "to": "sunken_sanctum", "width": 220, "style": "steam_coral_aqueduct", "lockedBy": "boss_ignis_valkyrie" },
    { "id": "br_verdant_gearhart", "from": "verdant_reach", "to": "clockwork_gearhart", "width": 200, "style": "sky_wind_lift_chain", "lockedBy": "relic_zephyr_charm" },
    { "id": "br_gearhart_frostpeak", "from": "clockwork_gearhart", "to": "frostpeak_citadel", "width": 220, "style": "frozen_brass_railway", "lockedBy": null },
    { "id": "br_frostpeak_spire", "from": "frostpeak_citadel", "to": "aether_spire", "width": 240, "style": "crystalline_data_bridge", "lockedBy": "min_4_wardens" },
    { "id": "br_cinderfall_spire", "from": "cinderfall_wastes", "to": "aether_spire", "width": 240, "style": "obsidian_ascension_stair", "lockedBy": "min_4_wardens" }
  ],
  "realms": [
    {
      "id": "verdant_reach",
      "name": "Verdant Reach",
      "arc": "ARC I — THE BROKEN HORIZON",
      "levelRange": [1, 15],
      "center": { "x": 4800, "y": 18200 },
      "radius": 3400,
      "visuals": {
        "groundColor": "#143322",
        "secondaryColor": "#1e4a32",
        "accentColor": "#4ade80",
        "ambientLight": "#a7f3d0",
        "fogColor": "rgba(20, 51, 34, 0.18)",
        "weather": "drifting_petals",
        "musicTrack": "bgm_verdant_highlands.ogg"
      },
      "subZones": [
        { "id": "vr_oakhaven", "name": "Oakhaven Bastion (Hub Town)", "x": 4600, "y": 19200, "r": 750, "safeZone": true, "features": ["blacksmith", "quest_board", "inn_campfire", "training_dummies"] },
        { "id": "vr_emerald_ridge", "name": "Emerald Ridge (Spawn)", "x": 3800, "y": 20400, "r": 620, "safeZone": false, "features": ["tutorial_cliffs", "wolf_den"] },
        { "id": "vr_whispering_ruins", "name": "Whispering Marble Ruins", "x": 5900, "y": 19100, "r": 650, "safeZone": false, "features": ["golem_courtyard", "architect_tablet_01"] },
        { "id": "vr_windmill_outpost", "name": "Windmill Outpost", "x": 3600, "y": 17600, "r": 580, "safeZone": true, "features": ["giant_windmills", "campfire_skit_01"] },
        { "id": "vr_ancient_sanctum", "name": "The Ancient Sanctum (Boss Arena)", "x": 5400, "y": 15450, "r": 640, "safeZone": false, "features": ["oil_braziers_x4", "portcullis_gate"] }
      ],
      "shrines": [
        { "id": "shrine_oakhaven", "name": "Oakhaven Great Tree", "x": 4600, "y": 19050, "unlockedByDefault": true },
        { "id": "shrine_windmill", "name": "Windmill Outpost Shrine", "x": 3600, "y": 17600, "unlockedByDefault": false },
        { "id": "shrine_sanctum_steps", "name": "Ancient Sanctum Steps", "x": 5400, "y": 16150, "unlockedByDefault": false }
      ],
      "subDungeons": [
        { "id": "dng_sunken_aqueduct", "name": "The Sunken Aqueduct", "entrance": { "x": 3100, "y": 18400 }, "puzzle": "tide_volt_conduits", "miniBoss": "Aqueduct Sentinel", "rewardRelic": "rel_quiet_riposte" },
        { "id": "dng_temple_first_gale", "name": "Temple of the First Gale", "entrance": { "x": 6200, "y": 17400 }, "puzzle": "gale_wind_streams", "miniBoss": "Zephyr Harpy Matriarch", "rewardRelic": "rel_zephyr_charm" }
      ],
      "shortcutsAndSecrets": [
        { "id": "sec_vr_wall", "type": "breakable_wall", "requires": "terra_or_heavy", "x": 4900, "y": 16800, "reward": "Shortcut to Oakhaven + Chest (rel_blood_penance)" },
        { "id": "sec_vr_tablet", "type": "architect_tablet", "x": 5950, "y": 18980, "loreId": "log_000_aurelia" }
      ],
      "npcs": [
        { "id": "npc_veyra", "name": "Elder Veyra", "role": "Keeper of Oakhaven", "x": 4520, "y": 19120, "voicePack": "npc_elder_female" },
        { "id": "npc_kael_smith", "name": "Master Kael", "role": "Runesmith (+0 to +5)", "x": 4760, "y": 19180, "voicePack": "npc_blacksmith_gruff" },
        { "id": "npc_rookie_scout", "name": "Panicked Scout Leo", "role": "Side-Quest Giver", "x": 3920, "y": 20150, "voicePack": "npc_youth_male" }
      ],
      "spawnZones": [
        { "x": 4100, "y": 19900, "r": 450, "mobs": ["mob_alpha_wolf"], "count": 4 },
        { "x": 5850, "y": 19100, "r": 500, "mobs": ["mob_ruins_golem", "mob_alpha_wolf"], "count": 5 },
        { "x": 4700, "y": 17200, "r": 550, "mobs": ["mob_alpha_wolf", "mob_ruins_golem"], "count": 6 }
      ],
      "wardenBoss": { "id": "boss_sylvanus", "name": "Sylvanus, The Root-Bound Colossus", "x": 5400, "y": 15450, "arenaRadius": 540 }
    },
    {
      "id": "whispering_canopy",
      "name": "Whispering Canopy of Sylva",
      "arc": "ARC II — SPORES OF THE TWILIGHT MAZE",
      "levelRange": [16, 30],
      "center": { "x": 11500, "y": 19000 },
      "radius": 3300,
      "visuals": {
        "groundColor": "#131630",
        "secondaryColor": "#232052",
        "accentColor": "#c084fc",
        "ambientLight": "#818cf8",
        "fogColor": "rgba(35, 22, 68, 0.32)",
        "weather": "bioluminescent_spores",
        "musicTrack": "bgm_twilight_canopy.ogg"
      },
      "subZones": [
        { "id": "wc_glow_arch", "name": "Bioluminescent Entry Arch", "x": 9600, "y": 19200, "r": 550, "safeZone": false, "features": ["giant_mushrooms", "spore_lanterns"] },
        { "id": "wc_rope_village", "name": "Suspended Rope Village", "x": 11800, "y": 18400, "r": 620, "safeZone": true, "features": ["canopy_merchants", "campfire_skit_02"] },
        { "id": "wc_illusion_maze", "name": "Fog of Stolen Faces", "x": 10800, "y": 20500, "r": 780, "safeZone": false, "features": ["illusion_fog_hazard", "doppelganger_spawns"] },
        { "id": "wc_hollow_court", "name": "Oberon's Hollow Court (Boss Arena)", "x": 13200, "y": 16400, "r": 620, "safeZone": false, "features": ["mirror_pillars", "moonlit_floor"] }
      ],
      "shrines": [
        { "id": "shrine_canopy_arch", "name": "Bioluminescent Arch Shrine", "x": 9600, "y": 19200, "unlockedByDefault": false },
        { "id": "shrine_rope_village", "name": "Rope Village Hearth", "x": 11800, "y": 18400, "unlockedByDefault": false },
        { "id": "shrine_hollow_gate", "name": "Thorn-Mirror Gate", "x": 12900, "y": 17050, "unlockedByDefault": false }
      ],
      "subDungeons": [
        { "id": "dng_mirror_grotto", "name": "Grotto of Stolen Faces", "entrance": { "x": 10600, "y": 20600 }, "puzzle": "astral_true_reflection", "miniBoss": "Mirror Mimic Knight", "rewardRelic": "rel_truth_lens" },
        { "id": "dng_spore_catacomb", "name": "Mycelium Root-Crypt", "entrance": { "x": 12600, "y": 19900 }, "puzzle": "pyre_spore_clearing", "miniBoss": "Blight Matriarch", "rewardRelic": "rel_spore_vial" }
      ],
      "shortcutsAndSecrets": [
        { "id": "sec_wc_illusory", "type": "illusory_wall", "requires": "astral_sight_or_attack", "x": 12350, "y": 17850, "reward": "Shortcut to Hollow Gate + 5x Astral Dust" }
      ],
      "npcs": [
        { "id": "npc_sylva_seer", "name": "Seer Orin", "role": "Illusion Lorekeeper", "x": 11750, "y": 18350, "voicePack": "npc_mystic_male" },
        { "id": "npc_botanist", "name": "Herbalist Mira", "role": "Alchemy Vendor", "x": 11920, "y": 18480, "voicePack": "npc_cheerful_female" }
      ],
      "spawnZones": [
        { "x": 10300, "y": 19400, "r": 550, "mobs": ["mob_spore_stalker"], "count": 5 },
        { "x": 12400, "y": 19200, "r": 550, "mobs": ["mob_spore_stalker", "mob_ruins_golem"], "count": 6 }
      ],
      "wardenBoss": { "id": "boss_oberon", "name": "Oberon, The Hollow Monarch", "x": 13200, "y": 16400, "arenaRadius": 560 }
    },
    {
      "id": "cinderfall_wastes",
      "name": "Cinderfall Wastes",
      "arc": "ARC III — ASHES OF THE CRIMSON VOW",
      "levelRange": [31, 45],
      "center": { "x": 17600, "y": 14600 },
      "radius": 3500,
      "visuals": {
        "groundColor": "#2a1210",
        "secondaryColor": "#451a14",
        "accentColor": "#f97316",
        "ambientLight": "#fb923c",
        "fogColor": "rgba(69, 26, 20, 0.25)",
        "weather": "falling_embers",
        "musicTrack": "bgm_cinderfall_drums.ogg"
      },
      "subZones": [
        { "id": "cf_obsidian_span", "name": "Obsidian Canyon Entry", "x": 15400, "y": 16200, "r": 620, "safeZone": false, "features": ["magma_fissures", "heatstroke_hazard"] },
        { "id": "cf_ignis_forge", "name": "Ignis Forge (Dwarven Hub)", "x": 16800, "y": 15500, "r": 760, "safeZone": true, "features": ["master_smith_plus10", "bounty_board", "geothermal_vents"] },
        { "id": "cf_crimson_camp", "name": "Crimson Vow Toll-Gate", "x": 18800, "y": 15800, "r": 680, "safeZone": false, "features": ["pk_guild_ambush", "vane_duel_arena"] },
        { "id": "cf_seraph_crater", "name": "Ash-Winged Crater (Boss Arena)", "x": 19200, "y": 12400, "r": 680, "safeZone": false, "features": ["magma_ring", "updraft_vents"] }
      ],
      "shrines": [
        { "id": "shrine_obsidian_span", "name": "Obsidian Span Shrine", "x": 15400, "y": 16200, "unlockedByDefault": false },
        { "id": "shrine_ignis_forge", "name": "Geothermal Hearth", "x": 16800, "y": 15500, "unlockedByDefault": false },
        { "id": "shrine_seraph_rim", "name": "Ashen Caldera Rim", "x": 18900, "y": 13100, "unlockedByDefault": false }
      ],
      "subDungeons": [
        { "id": "dng_crimson_stronghold", "name": "Crimson Vow Stronghold", "entrance": { "x": 18800, "y": 15800 }, "puzzle": "pk_gauntlet_and_parry_duel", "miniBoss": "Vane, Crimson Vow Captain", "rewardRelic": "rel_vane_crest" },
        { "id": "dng_magma_foundry", "name": "Smoldering Phoenix Vault", "entrance": { "x": 17900, "y": 17100 }, "puzzle": "tide_lava_cooling", "miniBoss": "Ember Sentinel", "rewardRelic": "rel_phoenix_ember" }
      ],
      "shortcutsAndSecrets": [
        { "id": "sec_cf_lift", "type": "one_way_gate", "requires": "lever_from_caldera", "x": 17850, "y": 14100, "reward": "Fast elevator from Ignis Forge straight to Caldera Rim" }
      ],
      "npcs": [
        { "id": "npc_dwarven_smith", "name": "Forge-Master Brokk", "role": "Master Blacksmith (+6 to +10)", "x": 16720, "y": 15440, "voicePack": "npc_dwarf_booming" },
        { "id": "npc_escaped_player", "name": "Wounded Duelist Ren", "role": "Crimson Vow Intel", "x": 16960, "y": 15620, "voicePack": "npc_urgent_male" }
      ],
      "spawnZones": [
        { "x": 16100, "y": 16400, "r": 550, "mobs": ["mob_crimson_raider"], "count": 5 },
        { "x": 18400, "y": 14200, "r": 600, "mobs": ["mob_crimson_raider", "mob_ruins_golem"], "count": 6 }
      ],
      "wardenBoss": { "id": "boss_ignis_valkyrie", "name": "Ignis-Valkyrie, Ash-Winged Seraph", "x": 19200, "y": 12400, "arenaRadius": 600 }
    },
    {
      "id": "sunken_sanctum",
      "name": "Sunken Sanctum of Thalassa",
      "arc": "ARC IV — BENEATH THE FLOATING OCEAN",
      "levelRange": [46, 60],
      "center": { "x": 19400, "y": 6800 },
      "radius": 3200,
      "visuals": {
        "groundColor": "#0c2738",
        "secondaryColor": "#13425e",
        "accentColor": "#38bdf8",
        "ambientLight": "#7dd3fc",
        "fogColor": "rgba(12, 39, 56, 0.25)",
        "weather": "rising_bubbles",
        "musicTrack": "bgm_thalassa_choir.ogg"
      },
      "subZones": [
        { "id": "ss_coral_gate", "name": "Pearl Dome Entry", "x": 18200, "y": 8900, "r": 560, "safeZone": false, "features": ["coral_arches", "aqua_bubble_station"] },
        { "id": "ss_nerida_palace", "name": "Nerida Peacekeeper Enclave", "x": 19800, "y": 7100, "r": 650, "safeZone": true, "features": ["faction_choice_npc", "pearl_shop"] },
        { "id": "ss_galleon_grave", "name": "Sunken Galleon Graveyard", "x": 17600, "y": 6400, "r": 700, "safeZone": false, "features": ["shipwreck_chests", "abyssal_currents"] },
        { "id": "ss_leviathan_trench", "name": "Charybdis's Trench (Boss Arena)", "x": 20300, "y": 4400, "r": 680, "safeZone": false, "features": ["volt_coral_pillars_x4", "whirlpool_center"] }
      ],
      "shrines": [
        { "id": "shrine_coral_gate", "name": "Pearl Dome Shrine", "x": 18200, "y": 8900, "unlockedByDefault": false },
        { "id": "shrine_nerida_palace", "name": "Nerida Enclave Shrine", "x": 19800, "y": 7100, "unlockedByDefault": false },
        { "id": "shrine_abyss_drop", "name": "Leviathan Trench Rim", "x": 20100, "y": 5100, "unlockedByDefault": false }
      ],
      "subDungeons": [
        { "id": "dng_sunken_flagship", "name": "The Drowned Sovereign (Galleon)", "entrance": { "x": 17500, "y": 6350 }, "puzzle": "water_pressure_valves", "miniBoss": "Abyssal Admiral", "rewardRelic": "rel_aqua_charm" },
        { "id": "dng_pearl_vault", "name": "Sanctuary of the Tide-Mothers", "entrance": { "x": 21100, "y": 7500 }, "puzzle": "volt_conduit_chain", "miniBoss": "Zealot High Priest", "rewardRelic": "rel_nerida_pearl" }
      ],
      "shortcutsAndSecrets": [
        { "id": "sec_ss_current", "type": "tidal_jetstream", "requires": "rel_aqua_charm", "x": 18900, "y": 5900, "reward": "Instant swim-current shortcut to Leviathan Trench" }
      ],
      "npcs": [
        { "id": "npc_nerida_queen", "name": "Commander Thalira", "role": "Nerida Peacekeeper Leader", "x": 19780, "y": 7050, "voicePack": "npc_noble_female" }
      ],
      "spawnZones": [
        { "x": 18300, "y": 7700, "r": 580, "mobs": ["mob_abyssal_zealot"], "count": 5 },
        { "x": 19600, "y": 5800, "r": 550, "mobs": ["mob_abyssal_zealot"], "count": 6 }
      ],
      "wardenBoss": { "id": "boss_charybdis", "name": "Charybdis, The Abyssal Leviathan", "x": 20300, "y": 4400, "arenaRadius": 620 }
    },
    {
      "id": "frostpeak_citadel",
      "name": "Frostpeak Citadel",
      "arc": "ARC V — THE ARCHIVE BENEATH THE ICE",
      "levelRange": [61, 75],
      "center": { "x": 9600, "y": 10200 },
      "radius": 3100,
      "visuals": {
        "groundColor": "#17283b",
        "secondaryColor": "#274363",
        "accentColor": "#bae6fd",
        "ambientLight": "#e0f2fe",
        "fogColor": "rgba(186, 230, 253, 0.22)",
        "weather": "blizzard_snow",
        "musicTrack": "bgm_frostpeak_synth_strings.ogg"
      },
      "subZones": [
        { "id": "fp_glacier_pass", "name": "Aurora Glacier Pass", "x": 8600, "y": 12200, "r": 620, "safeZone": false, "features": ["hypothermia_hazard", "warming_braziers"] },
        { "id": "fp_data_ruins", "name": "Buried Genesis Data-Center", "x": 9800, "y": 9600, "r": 720, "safeZone": false, "features": ["server_racks_in_ice", "kaelen_zeroday_terminal"] },
        { "id": "fp_fenrir_vault", "name": "Archive of Genesis (Boss Arena)", "x": 10100, "y": 8400, "r": 650, "safeZone": false, "features": ["cryo_conduits", "shattered_glass_floor"] }
      ],
      "shrines": [
        { "id": "shrine_glacier_pass", "name": "Aurora Overlook", "x": 8600, "y": 12200, "unlockedByDefault": false },
        { "id": "shrine_genesis_gate", "name": "Genesis Data-Center Gate", "x": 9800, "y": 9600, "unlockedByDefault": false },
        { "id": "shrine_cryo_core", "name": "Frozen Server Core", "x": 10900, "y": 10800, "unlockedByDefault": false }
      ],
      "subDungeons": [
        { "id": "dng_beta_server", "name": "Sector 00: Closed Beta Vault", "entrance": { "x": 8400, "y": 9800 }, "puzzle": "vespera_root_access_terminals", "miniBoss": "Memory Phantom (Kaelen Echo)", "rewardRelic": "rel_genesis_chip" },
        { "id": "dng_frozen_falls", "name": "Cavern of Frozen Cascades", "entrance": { "x": 11200, "y": 10900 }, "puzzle": "pyre_ice_barriers", "miniBoss": "Glacier Behemoth", "rewardRelic": "rel_cryo_heart" }
      ],
      "shortcutsAndSecrets": [
        { "id": "sec_fp_icewall", "type": "ice_barrier", "requires": "pyre", "x": 9250, "y": 10950, "reward": "Melts direct tunnel from Aurora Pass to Genesis Vault" }
      ],
      "npcs": [
        { "id": "npc_hologram_dev", "name": "Echo of Dr. Elena (Log)", "role": "Archive Hologram", "x": 9740, "y": 9520, "voicePack": "npc_glitch_female" }
      ],
      "spawnZones": [
        { "x": 9100, "y": 11100, "r": 580, "mobs": ["mob_cryo_automaton"], "count": 5 },
        { "x": 10500, "y": 9800, "r": 580, "mobs": ["mob_cryo_automaton"], "count": 6 }
      ],
      "wardenBoss": { "id": "boss_fenrir_zero", "name": "Fenrir-Zero, The Cryo-Construct", "x": 10100, "y": 8400, "arenaRadius": 580 }
    },
    {
      "id": "clockwork_gearhart",
      "name": "Clockwork Metropolis of Gearhart",
      "arc": "ARC VI — GEARS OF THE SKY METROPOLIS",
      "levelRange": [76, 90],
      "center": { "x": 4800, "y": 6200 },
      "radius": 3100,
      "visuals": {
        "groundColor": "#292014",
        "secondaryColor": "#42331f",
        "accentColor": "#fbbf24",
        "ambientLight": "#fde68a",
        "fogColor": "rgba(66, 51, 31, 0.22)",
        "weather": "steam_sparks",
        "musicTrack": "bgm_gearhart_brass_rock.ogg"
      },
      "subZones": [
        { "id": "gh_sky_dock", "name": "Airship Sky-Dock Pier 7", "x": 4500, "y": 8200, "r": 640, "safeZone": true, "features": ["airship_fast_travel", "tinker_workshop"] },
        { "id": "gh_neon_foundry", "name": "Neon Steam Foundry", "x": 3400, "y": 6300, "r": 680, "safeZone": false, "features": ["moving_gear_bridges", "volt_generators"] },
        { "id": "gh_grand_belfry", "name": "Grand Clockwork Belfry (Boss Arena)", "x": 5200, "y": 4600, "r": 660, "safeZone": false, "features": ["temporal_anchors_x4", "giant_pendulum"] }
      ],
      "shrines": [
        { "id": "shrine_sky_dock", "name": "Sky-Dock Pier 7", "x": 4500, "y": 8200, "unlockedByDefault": false },
        { "id": "shrine_neon_foundry", "name": "Foundry Overpass", "x": 3500, "y": 6300, "unlockedByDefault": false },
        { "id": "shrine_belfry_lift", "name": "Belfry of Brass", "x": 5100, "y": 5400, "unlockedByDefault": false }
      ],
      "subDungeons": [
        { "id": "dng_rogue_airship", "name": "Dreadnought Airship 'Aegis-IX'", "entrance": { "x": 3100, "y": 7200 }, "puzzle": "boarding_combat_gauntlet", "miniBoss": "Automaton Captain", "rewardRelic": "rel_volt_coil" },
        { "id": "dng_pendulum_core", "name": "The Pendulum Escapement", "entrance": { "x": 6400, "y": 6100 }, "puzzle": "time_slow_gear_timing", "miniBoss": "Brass Executioner", "rewardRelic": "rel_brass_pendulum" }
      ],
      "shortcutsAndSecrets": [
        { "id": "sec_gh_rail", "type": "volt_rail_switch", "requires": "volt", "x": 4750, "y": 6700, "reward": "Activates high-speed sky-rail from Pier 7 to Grand Belfry" }
      ],
      "npcs": [
        { "id": "npc_chief_engineer", "name": "Chief Engineer Volt", "role": "Key of Unbinding Crafter", "x": 4450, "y": 8150, "voicePack": "npc_energetic_male" }
      ],
      "spawnZones": [
        { "x": 4100, "y": 7100, "r": 580, "mobs": ["mob_clockwork_knight"], "count": 5 },
        { "x": 5600, "y": 6000, "r": 580, "mobs": ["mob_clockwork_knight", "mob_cryo_automaton"], "count": 6 }
      ],
      "wardenBoss": { "id": "boss_chronos_prime", "name": "Chronos-Prime, The Grand Architect", "x": 5200, "y": 4600, "arenaRadius": 600 }
    },
    {
      "id": "aether_spire",
      "name": "The Aether Spire (Endgame)",
      "arc": "FINALE — SHATTERED SPIRE OF AURELIA",
      "levelRange": [91, 100],
      "center": { "x": 13200, "y": 3800 },
      "radius": 2800,
      "unlockRequirement": { "minWardensDefeated": 4 },
      "visuals": {
        "groundColor": "#1c152e",
        "secondaryColor": "#312352",
        "accentColor": "#fde047",
        "ambientLight": "#fef08a",
        "fogColor": "rgba(28, 21, 46, 0.20)",
        "weather": "golden_data_streams",
        "musicTrack": "bgm_aurelia_orchestral_finale.ogg"
      },
      "subZones": [
        { "id": "as_seventh_seal", "name": "Hall of the Seventh Seal", "x": 13200, "y": 5800, "r": 620, "safeZone": true, "features": ["final_campfire_skit", "full_party_restock"] },
        { "id": "as_mirror_stair", "name": "Stairway of Shattered Sky-Mirrors", "x": 13200, "y": 4500, "r": 720, "safeZone": false, "features": ["boss_gauntlet_echoes", "golden_bridges"] },
        { "id": "as_sovereign_apex", "name": "Apex of Aetheria (Final Boss Arena)", "x": 13200, "y": 2700, "r": 760, "safeZone": false, "features": ["sky_mirror_shatter", "6_way_link_art_circle"] }
      ],
      "shrines": [
        { "id": "shrine_spire_base", "name": "Hall of the Seventh Seal", "x": 13200, "y": 5800, "unlockedByDefault": false },
        { "id": "shrine_mirror_landing", "name": "Shattered Sky-Mirror", "x": 13200, "y": 4100, "unlockedByDefault": false },
        { "id": "shrine_apex_threshold", "name": "Threshold of Dawn", "x": 13200, "y": 3350, "unlockedByDefault": false }
      ],
      "subDungeons": [
        { "id": "dng_memory_prism", "name": "Prism of Unbound Souls", "entrance": { "x": 11600, "y": 4400 }, "puzzle": "elemental_resonance_trial", "miniBoss": "Sovereign Vanguard", "rewardRelic": "rel_starfall_crest" },
        { "id": "dng_kernel_sanctum", "name": "Core Kernel Chamber", "entrance": { "x": 14800, "y": 4400 }, "puzzle": "synchronized_coop_switches", "miniBoss": "Null-Data Seraph", "rewardRelic": "rel_aurelia_tear" }
      ],
      "shortcutsAndSecrets": [
        { "id": "sec_as_warp", "type": "golden_beacon", "requires": "boss_gauntlet_clear", "x": 13200, "y": 5300, "reward": "Direct golden lift straight to Apex Threshold" }
      ],
      "npcs": [
        { "id": "npc_aurelia_projection", "name": "Aurelia (Golden Projection)", "role": "Pre-Boss Confrontation", "x": 13200, "y": 3550, "voicePack": "boss_aurelia_ethereal" }
      ],
      "spawnZones": [
        { "x": 12400, "y": 4800, "r": 500, "mobs": ["mob_clockwork_knight", "mob_cryo_automaton"], "count": 4 },
        { "x": 14000, "y": 4800, "r": 500, "mobs": ["mob_clockwork_knight", "mob_abyssal_zealot"], "count": 4 }
      ],
      "wardenBoss": { "id": "boss_aurelia", "name": "Aurelia, The Corrupted Sovereign", "x": 13200, "y": 2700, "arenaRadius": 680 }
    }
  ]
}