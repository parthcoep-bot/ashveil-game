{
  "meta": {
    "title": "Aetheria: Shattered Spire",
    "version": "1.0.0-final",
    "maxPlayers": 6,
    "fallbackToProceduralIfAssetsMissing": true
  },
  "engine": {
    "playerSizePx": 32,
    "chunkSizePx": 1024,
    "visionRadiusPx": 560,
    "hardRenderDistancePx": 920,
    "serverInterestRadiusPx": 1600,
    "mountSpeedMultiplier": 2.15,
    "parryWindowMs": 200,
    "riposteDamageMult": 2.8,
    "soulFractureMaxBars": 6,
    "soulFractureHpPenalty": 0.15,
    "bossHpScalePerExtraPlayer": 0.45
  },
  "defaultKeybinds": {
    "moveUp": "KeyW",
    "moveDown": "KeyS",
    "moveLeft": "KeyA",
    "moveRight": "KeyD",
    "attack": "Mouse0",
    "parry": "Mouse2",
    "dodge": "Space",
    "skill": "KeyQ",
    "ultimate": "KeyE",
    "executeOrInteract": "KeyF",
    "healFlask": "KeyR",
    "summonMount": "KeyX",
    "tacticalPing": "KeyG",
    "worldMap": "KeyM",
    "inventory": "KeyI",
    "quests": "KeyJ",
    "settings": "Escape"
  },
  "elements": {
    "gale": { "name": "Gale", "icon": "🌪️", "color": "#10b981" },
    "pyre": { "name": "Pyre", "icon": "🔥", "color": "#f97316" },
    "tide": { "name": "Tide", "icon": "💧", "color": "#38bdf8" },
    "terra": { "name": "Terra", "icon": "🪨", "color": "#f59e0b" },
    "volt": { "name": "Volt", "icon": "⚡", "color": "#84cc16" },
    "astral": { "name": "Astral", "icon": "✨", "color": "#a855f7" }
  },
  "linkArts": [
    { "id": "la_crimson_tempest", "pair": ["gale", "pyre"], "name": "CRIMSON TEMPEST", "color": "#fb7185", "dmgMult": 4.5, "radius": 230, "effect": "burn" },
    { "id": "la_overload_vortex", "pair": ["tide", "volt"], "name": "OVERLOAD VORTEX", "color": "#38bdf8", "dmgMult": 4.2, "radius": 220, "effect": "stun" },
    { "id": "la_eclipse_inferno", "pair": ["astral", "gale"], "name": "ECLIPSE INFERNO", "color": "#c084fc", "dmgMult": 4.8, "radius": 240, "effect": "pull" },
    { "id": "la_magma_shatter", "pair": ["terra", "pyre"], "name": "MAGMA SHATTER", "color": "#f59e0b", "dmgMult": 4.6, "radius": 210, "effect": "stun" },
    { "id": "la_starfall_breach", "pair": ["astral", "volt"], "name": "STARFALL BREACH", "color": "#fde047", "dmgMult": 4.7, "radius": 235, "effect": "stun" },
    { "id": "la_abyssal_singularity", "pair": ["tide", "astral"], "name": "ABYSSAL SINGULARITY", "color": "#818cf8", "dmgMult": 4.4, "radius": 225, "effect": "pull" }
  ],
  "heroes": [
    {
      "id": "kaelen",
      "name": "Kaelen",
      "title": "Spatial Duelist",
      "icon": "⚔️",
      "colors": { "primary": "#121a2f", "accent": "#00f0ff" },
      "element": "astral",
      "skillElement": "gale",
      "stats": { "hp": 185, "mp": 110, "atk": 32, "speed": 270, "range": 96, "poiseDmg": 20 },
      "cooldowns": { "atk": 0.28, "skill": 4.2, "ult": 13.0 },
      "skillName": "Eclipse Sever",
      "ultName": "Horizon Fracture",
      "coopTask": { "id": "task_rift_cut", "name": "Sever Cyan Rift Walls", "bossJob": "Intercept boss dash clones with Beta Instinct slow-time." },
      "sprite": "/assets/sprites/heroes/kaelen.webp",
      "voiceDir": "/assets/audio/voices/kaelen/"
    },
    {
      "id": "sylphie",
      "name": "Sylphie",
      "title": "Sky-Strider",
      "icon": "🏹",
      "colors": { "primary": "#f8fafc", "accent": "#10b981" },
      "element": "gale",
      "skillElement": "gale",
      "stats": { "hp": 155, "mp": 125, "atk": 27, "speed": 285, "range": 430, "poiseDmg": 15 },
      "cooldowns": { "atk": 0.25, "skill": 4.0, "ult": 13.0 },
      "skillName": "Gale Step",
      "ultName": "Thousand-Feather Storm",
      "coopTask": { "id": "task_sky_flare", "name": "Sky-Scout Flare (2x Render Distance)", "bossJob": "Ground flying bosses with Vortex Snare." },
      "sprite": "/assets/sprites/heroes/sylphie.webp",
      "voiceDir": "/assets/audio/voices/sylphie/"
    },
    {
      "id": "bram",
      "name": "Bram",
      "title": "Runic Bastion",
      "icon": "🛡️",
      "colors": { "primary": "#78350f", "accent": "#fbbf24" },
      "element": "terra",
      "skillElement": "terra",
      "stats": { "hp": 265, "mp": 95, "atk": 26, "speed": 225, "range": 92, "poiseDmg": 42 },
      "cooldowns": { "atk": 0.40, "skill": 5.0, "ult": 14.0 },
      "skillName": "Aegis Bastion",
      "ultName": "Titan's Suplex",
      "coopTask": { "id": "task_monolith_smash", "name": "Smash Cracked Megaliths & Hold Heavy Gates", "bossJob": "Block screen-wide boss beams behind Aegis Bastion." },
      "sprite": "/assets/sprites/heroes/bram.webp",
      "voiceDir": "/assets/audio/voices/bram/"
    },
    {
      "id": "vespera",
      "name": "Vespera",
      "title": "Astral Decoder",
      "icon": "🔮",
      "colors": { "primary": "#3b0764", "accent": "#fde047" },
      "element": "astral",
      "skillElement": "tide",
      "stats": { "hp": 145, "mp": 170, "atk": 34, "speed": 235, "range": 370, "poiseDmg": 16 },
      "cooldowns": { "atk": 0.34, "skill": 4.8, "ult": 15.0 },
      "skillName": "Gravity Well",
      "ultName": "Starfall Cataclysm",
      "coopTask": { "id": "task_decrypt_node", "name": "Hack Architect Terminals & Dispel Fog", "bossJob": "Break Boss Firewall Shields inside glyph circles." },
      "sprite": "/assets/sprites/heroes/vespera.webp",
      "voiceDir": "/assets/audio/voices/vespera/"
    },
    {
      "id": "tinker",
      "name": "Tinker",
      "title": "Alchemical Artificer",
      "icon": "⚙️",
      "colors": { "primary": "#ea580c", "accent": "#84cc16" },
      "element": "volt",
      "skillElement": "pyre",
      "stats": { "hp": 170, "mp": 145, "atk": 25, "speed": 250, "range": 340, "poiseDmg": 18 },
      "cooldowns": { "atk": 0.30, "skill": 5.2, "ult": 15.0 },
      "skillName": "Nano-Mist & Overclock",
      "ultName": "Mecha-Frame MK-IV",
      "coopTask": { "id": "task_field_construct", "name": "Build Campfires, Sky-Rails & Volt Generators", "bossJob": "Deploy Nano-Mist Cleanse Zones & shred boss armor." },
      "sprite": "/assets/sprites/heroes/tinker.webp",
      "voiceDir": "/assets/audio/voices/tinker/"
    },
    {
      "id": "nyx",
      "name": "Nyx",
      "title": "Phantom Striker",
      "icon": "🗡️",
      "colors": { "primary": "#09090b", "accent": "#dc2626" },
      "element": "pyre",
      "skillElement": "astral",
      "stats": { "hp": 160, "mp": 120, "atk": 36, "speed": 290, "range": 86, "poiseDmg": 22 },
      "cooldowns": { "atk": 0.22, "skill": 3.8, "ult": 12.0 },
      "skillName": "Chain Grapple",
      "ultName": "Crimson Execution",
      "coopTask": { "id": "task_shadow_infiltrate", "name": "Stealth Past Alarm Gates & Pull Rear Levers", "bossJob": "Apply Crimson Mark (+35% party damage) to bosses." },
      "sprite": "/assets/sprites/heroes/nyx.webp",
      "voiceDir": "/assets/audio/voices/nyx/"
    }
  ],
  "realms": [
    {
      "id": "realm_01_verdant",
      "name": "Verdant Reach",
      "arc": "ARC I — THE BROKEN HORIZON",
      "levelRange": [1, 15],
      "width": 64000,
      "height": 64000,
      "spawn": { "x": 32000, "y": 54000 },
      "palette": { "ground": "#143322", "accent": "#4ade80", "fog": "rgba(10, 26, 18, 0.25)", "weather": "petals" },
      "music": "/assets/audio/music/bgm_verdant.ogg",
      "shrines": [
        { "id": "sh_v1", "name": "Oakhaven Great Tree", "x": 32000, "y": 53500, "unlocked": true },
        { "id": "sh_v2", "name": "Windmill Outpost", "x": 18000, "y": 34000, "unlocked": false },
        { "id": "sh_v3", "name": "Ancient Sanctum Steps", "x": 32000, "y": 14000, "unlocked": false }
      ],
      "portals": [
        { "toRealm": "realm_02_canopy", "x": 60500, "y": 32000, "requires": null },
        { "toRealm": "realm_06_gearhart", "x": 32000, "y": 3500, "requires": "rel_zephyr_charm" }
      ],
      "coopVault": { "x": 19500, "y": 46000, "requiredRoles": ["bram", "vespera"], "rewardRelic": "rel_blood_penance" },
      "mobs": ["mob_alpha_wolf", "mob_ruins_golem"],
      "boss": { "id": "boss_sylvanus", "name": "Sylvanus, Root-Bound Colossus", "x": 32000, "y": 9500, "hp": 2200, "poise": 180, "atk": 28, "weakness": "pyre" }
    },
    {
      "id": "realm_02_canopy",
      "name": "Whispering Canopy",
      "arc": "ARC II — SPORES OF THE TWILIGHT MAZE",
      "levelRange": [16, 30],
      "width": 64000,
      "height": 64000,
      "spawn": { "x": 4500, "y": 32000 },
      "palette": { "ground": "#131630", "accent": "#c084fc", "fog": "rgba(25, 16, 52, 0.38)", "weather": "spores" },
      "music": "/assets/audio/music/bgm_canopy.ogg",
      "shrines": [
        { "id": "sh_c1", "name": "Bioluminescent Arch", "x": 5200, "y": 32000, "unlocked": false },
        { "id": "sh_c2", "name": "Suspended Rope Village", "x": 32000, "y": 34000, "unlocked": false }
      ],
      "portals": [
        { "toRealm": "realm_01_verdant", "x": 3000, "y": 32000, "requires": null },
        { "toRealm": "realm_03_cinderfall", "x": 60500, "y": 24000, "requires": "boss_sylvanus" },
        { "toRealm": "realm_08_catacombs", "x": 32000, "y": 60500, "requires": "task_rift_cut" }
      ],
      "coopVault": { "x": 44000, "y": 42000, "requiredRoles": ["vespera", "sylphie"], "rewardRelic": "rel_truth_lens" },
      "mobs": ["mob_spore_stalker", "mob_ruins_golem"],
      "boss": { "id": "boss_oberon", "name": "Oberon, The Hollow Monarch", "x": 51000, "y": 14000, "hp": 3100, "poise": 220, "atk": 34, "weakness": "astral" }
    },
    {
      "id": "realm_03_cinderfall",
      "name": "Cinderfall Wastes",
      "arc": "ARC III — ASHES OF THE CRIMSON VOW",
      "levelRange": [31, 45],
      "width": 64000,
      "height": 64000,
      "spawn": { "x": 4500, "y": 32000 },
      "palette": { "ground": "#2a1210", "accent": "#f97316", "fog": "rgba(56, 20, 14, 0.30)", "weather": "embers" },
      "music": "/assets/audio/music/bgm_cinderfall.ogg",
      "shrines": [
        { "id": "sh_cf1", "name": "Obsidian Span", "x": 6000, "y": 32000, "unlocked": false },
        { "id": "sh_cf2", "name": "Ignis Forge Hearth", "x": 28000, "y": 36000, "unlocked": false }
      ],
      "portals": [
        { "toRealm": "realm_02_canopy", "x": 3000, "y": 32000, "requires": null },
        { "toRealm": "realm_04_sanctum", "x": 58000, "y": 8000, "requires": "boss_ignis_valkyrie" },
        { "toRealm": "realm_09_badlands", "x": 60500, "y": 48000, "requires": "task_shadow_infiltrate" }
      ],
      "coopVault": { "x": 28500, "y": 51000, "requiredRoles": ["bram", "tinker", "nyx"], "rewardRelic": "rel_vane_crest" },
      "mobs": ["mob_crimson_raider", "mob_ruins_golem"],
      "boss": { "id": "boss_ignis_valkyrie", "name": "Ignis-Valkyrie, Ash-Winged Seraph", "x": 49000, "y": 16000, "hp": 4200, "poise": 280, "atk": 40, "weakness": "tide" }
    },
    {
      "id": "realm_04_sanctum",
      "name": "Sunken Sanctum of Thalassa",
      "arc": "ARC IV — BENEATH THE FLOATING OCEAN",
      "levelRange": [46, 60],
      "width": 64000,
      "height": 64000,
      "spawn": { "x": 7000, "y": 54000 },
      "palette": { "ground": "#0c2738", "accent": "#38bdf8", "fog": "rgba(10, 32, 48, 0.28)", "weather": "bubbles" },
      "music": "/assets/audio/music/bgm_sanctum.ogg",
      "shrines": [
        { "id": "sh_s1", "name": "Pearl Dome Entry", "x": 8500, "y": 53000, "unlocked": false },
        { "id": "sh_s2", "name": "Nerida Enclave", "x": 34000, "y": 32000, "unlocked": false }
      ],
      "portals": [
        { "toRealm": "realm_03_cinderfall", "x": 5500, "y": 56000, "requires": null },
        { "toRealm": "realm_05_frostpeak", "x": 3500, "y": 18000, "requires": null }
      ],
      "coopVault": { "x": 41000, "y": 29000, "requiredRoles": ["tinker", "sylphie"], "rewardRelic": "rel_nerida_pearl" },
      "mobs": ["mob_abyssal_zealot"],
      "boss": { "id": "boss_charybdis", "name": "Charybdis, Abyssal Leviathan", "x": 52000, "y": 11000, "hp": 5200, "poise": 340, "atk": 46, "weakness": "volt" }
    },
    {
      "id": "realm_05_frostpeak",
      "name": "Frostpeak Citadel",
      "arc": "ARC V — THE ARCHIVE BENEATH THE ICE",
      "levelRange": [61, 75],
      "width": 64000,
      "height": 64000,
      "spawn": { "x": 58000, "y": 36000 },
      "palette": { "ground": "#17283b", "accent": "#bae6fd", "fog": "rgba(186, 230, 253, 0.22)", "weather": "snow" },
      "music": "/assets/audio/music/bgm_frostpeak.ogg",
      "shrines": [
        { "id": "sh_f1", "name": "Aurora Overlook", "x": 55000, "y": 36000, "unlocked": false },
        { "id": "sh_f2", "name": "Genesis Data-Center", "x": 32000, "y": 28000, "unlocked": false }
      ],
      "portals": [
        { "toRealm": "realm_04_sanctum", "x": 60500, "y": 36000, "requires": null },
        { "toRealm": "realm_06_gearhart", "x": 3500, "y": 32000, "requires": null },
        { "toRealm": "realm_07_spire", "x": 32000, "y": 3500, "requires": "min_4_wardens" }
      ],
      "coopVault": { "x": 19500, "y": 22000, "requiredRoles": ["vespera", "kaelen", "tinker"], "rewardRelic": "rel_genesis_chip" },
      "mobs": ["mob_cryo_automaton"],
      "boss": { "id": "boss_fenrir_zero", "name": "Fenrir-Zero, Cryo-Construct", "x": 32000, "y": 12000, "hp": 6400, "poise": 400, "atk": 52, "weakness": "pyre" }
    },
    {
      "id": "realm_06_gearhart",
      "name": "Clockwork Gearhart",
      "arc": "ARC VI — GEARS OF THE SKY METROPOLIS",
      "levelRange": [76, 90],
      "width": 64000,
      "height": 64000,
      "spawn": { "x": 32000, "y": 58000 },
      "palette": { "ground": "#292014", "accent": "#fbbf24", "fog": "rgba(52, 38, 22, 0.25)", "weather": "sparks" },
      "music": "/assets/audio/music/bgm_gearhart.ogg",
      "shrines": [
        { "id": "sh_g1", "name": "Sky-Dock Pier 7", "x": 32000, "y": 56500, "unlocked": false },
        { "id": "sh_g2", "name": "Belfry of Brass", "x": 32000, "y": 22000, "unlocked": false }
      ],
      "portals": [
        { "toRealm": "realm_01_verdant", "x": 32000, "y": 60500, "requires": null },
        { "toRealm": "realm_05_frostpeak", "x": 60500, "y": 32000, "requires": null }
      ],
      "coopVault": { "x": 14000, "y": 19000, "requiredRoles": ["tinker", "nyx", "bram"], "rewardRelic": "rel_brass_pendulum" },
      "mobs": ["mob_clockwork_knight", "mob_cryo_automaton"],
      "boss": { "id": "boss_chronos_prime", "name": "Chronos-Prime, Grand Architect", "x": 32000, "y": 10000, "hp": 7600, "poise": 460, "atk": 58, "weakness": "volt" }
    },
    {
      "id": "realm_07_spire",
      "name": "The Aether Spire",
      "arc": "FINALE — SHATTERED SPIRE OF AURELIA",
      "levelRange": [91, 100],
      "width": 64000,
      "height": 64000,
      "spawn": { "x": 32000, "y": 58000 },
      "palette": { "ground": "#1c152e", "accent": "#fde047", "fog": "rgba(28, 21, 46, 0.20)", "weather": "datastreams" },
      "music": "/assets/audio/music/bgm_spire.ogg",
      "shrines": [
        { "id": "sh_sp1", "name": "Hall of the Seventh Seal", "x": 32000, "y": 56000, "unlocked": false },
        { "id": "sh_sp2", "name": "Threshold of Dawn", "x": 32000, "y": 18000, "unlocked": false }
      ],
      "portals": [
        { "toRealm": "realm_05_frostpeak", "x": 32000, "y": 60500, "requires": null },
        { "toRealm": "realm_10_origin", "x": 32000, "y": 3500, "requires": "boss_aurelia" }
      ],
      "coopVault": { "x": 32000, "y": 32000, "requiredRoles": ["kaelen", "sylphie", "bram", "vespera", "tinker", "nyx"], "rewardRelic": "rel_starfall_crest" },
      "mobs": ["mob_clockwork_knight", "mob_abyssal_zealot"],
      "boss": { "id": "boss_aurelia", "name": "Aurelia, The Corrupted Sovereign", "x": 32000, "y": 8500, "hp": 11500, "poise": 600, "atk": 68, "weakness": "astral", "isFinal": true }
    },
    {
      "id": "realm_08_catacombs",
      "name": "The Hollow Catacombs",
      "arc": "SECRET ARC — BELLS OF PENANCE",
      "levelRange": [35, 55],
      "width": 64000,
      "height": 64000,
      "spawn": { "x": 32000, "y": 5500 },
      "palette": { "ground": "#17141d", "accent": "#dc2626", "fog": "rgba(18, 12, 22, 0.42)", "weather": "ash" },
      "music": "/assets/audio/music/bgm_catacombs.ogg",
      "shrines": [{ "id": "sh_cat1", "name": "Weeping Ossuary Gate", "x": 32000, "y": 7500, "unlocked": false }],
      "portals": [{ "toRealm": "realm_02_canopy", "x": 32000, "y": 3000, "requires": null }],
      "coopVault": { "x": 48000, "y": 48000, "requiredRoles": ["kaelen", "bram", "nyx"], "rewardRelic": "rel_phoenix_ember" },
      "mobs": ["mob_spore_stalker", "mob_crimson_raider"],
      "boss": { "id": "boss_malakor", "name": "Malakor, Bell-Bearing Penitent", "x": 32000, "y": 54000, "hp": 4800, "poise": 360, "atk": 48, "weakness": "pyre" }
    },
    {
      "id": "realm_09_badlands",
      "name": "Crimson Badlands",
      "arc": "WARFRONT ARC — CRIMSON VOW",
      "levelRange": [55, 80],
      "width": 64000,
      "height": 64000,
      "spawn": { "x": 5500, "y": 32000 },
      "palette": { "ground": "#261014", "accent": "#ef4444", "fog": "rgba(42, 12, 16, 0.30)", "weather": "embers" },
      "music": "/assets/audio/music/bgm_badlands.ogg",
      "shrines": [{ "id": "sh_bad1", "name": "Ash Trench Outpost", "x": 7500, "y": 32000, "unlocked": false }],
      "portals": [{ "toRealm": "realm_03_cinderfall", "x": 3000, "y": 32000, "requires": null }],
      "coopVault": { "x": 51000, "y": 22000, "requiredRoles": ["nyx", "sylphie", "kaelen"], "rewardRelic": "rel_vane_crest" },
      "mobs": ["mob_crimson_raider", "mob_clockwork_knight"],
      "boss": { "id": "boss_vane", "name": "Vane, Sovereign of Crimson Vow", "x": 54000, "y": 32000, "hp": 6800, "poise": 380, "atk": 56, "weakness": "gale" }
    },
    {
      "id": "realm_10_origin",
      "name": "The Origin Core",
      "arc": "MYTHIC RAID — ZERO KERNEL",
      "levelRange": [100, 120],
      "width": 64000,
      "height": 64000,
      "spawn": { "x": 32000, "y": 58000 },
      "palette": { "ground": "#070b18", "accent": "#00f0ff", "fog": "rgba(6, 10, 24, 0.20)", "weather": "datastreams" },
      "music": "/assets/audio/music/bgm_origin_core.ogg",
      "shrines": [{ "id": "sh_org1", "name": "Zero-Point Relay", "x": 32000, "y": 55500, "unlocked": false }],
      "portals": [{ "toRealm": "realm_07_spire", "x": 32000, "y": 60500, "requires": null }],
      "coopVault": { "x": 32000, "y": 32000, "requiredRoles": ["kaelen", "sylphie", "bram", "vespera", "tinker", "nyx"], "rewardRelic": "rel_aurelia_tear" },
      "mobs": ["mob_clockwork_knight", "mob_cryo_automaton"],
      "boss": { "id": "boss_genesis", "name": "Ω-GENESIS, The First Kernel", "x": 32000, "y": 9000, "hp": 16000, "poise": 800, "atk": 80, "weakness": "astral" }
    }
  ],
  "enemies": {
    "mob_alpha_wolf": { "name": "Corrupted Alpha Wolf", "hp": 140, "poise": 45, "atk": 18, "speed": 175, "xp": 35, "color": "#4ade80", "drops": ["verdant_herb", "aether_shard"] },
    "mob_ruins_golem": { "name": "Ruins Stone Golem", "hp": 290, "poise": 110, "atk": 28, "speed": 90, "xp": 60, "color": "#a8a29e", "drops": ["aether_shard", "astral_dust"] },
    "mob_spore_stalker": { "name": "Twilight Spore Stalker", "hp": 260, "poise": 70, "atk": 26, "speed": 150, "xp": 75, "color": "#c084fc", "drops": ["astral_dust", "verdant_herb"] },
    "mob_crimson_raider": { "name": "Crimson Vow PK Raider", "hp": 380, "poise": 95, "atk": 35, "speed": 165, "xp": 110, "color": "#ef4444", "drops": ["cinder_ore", "aether_shard"] },
    "mob_abyssal_zealot": { "name": "Abyssal Nerida Zealot", "hp": 460, "poise": 115, "atk": 40, "speed": 145, "xp": 145, "color": "#38bdf8", "drops": ["aqua_dew", "astral_dust"] },
    "mob_cryo_automaton": { "name": "Archive Cryo-Automaton", "hp": 580, "poise": 150, "atk": 46, "speed": 120, "xp": 190, "color": "#bae6fd", "drops": ["volt_scrap", "cinder_ore"] },
    "mob_clockwork_knight": { "name": "Rogue Clockwork Knight", "hp": 720, "poise": 180, "atk": 54, "speed": 140, "xp": 240, "color": "#fbbf24", "drops": ["chronos_gear", "volt_scrap"] }
  },
  "relics": [
    { "id": "rel_quiet_riposte", "name": "Bead of Quiet Riposte", "effect": "parryWindowMs", "value": 60, "desc": "+60ms Perfect Parry window." },
    { "id": "rel_zephyr_charm", "name": "Zephyr Feather Charm", "effect": "dodgeCostMult", "value": 0.75, "desc": "-25% Dodge stamina & unlocks Gearhart Sky-Lift." },
    { "id": "rel_blood_penance", "name": "Sigil of Crimson Penance", "effect": "execHealPct", "value": 0.25, "desc": "Brutal Executions heal 25% Max HP." },
    { "id": "rel_truth_lens", "name": "Lens of Unbroken Truth", "effect": "revealIllusions", "value": 1, "desc": "Dispels Canopy fog & reveals secret walls." },
    { "id": "rel_vane_crest", "name": "Vane's Broken Kendo Crest", "effect": "riposteMult", "value": 3.5, "desc": "Riposte deals 3.5x damage." },
    { "id": "rel_nerida_pearl", "name": "Pearl of the Peacekeepers", "effect": "reviveSpeedMult", "value": 2.0, "desc": "2x faster Co-op Ally Revives." },
    { "id": "rel_genesis_chip", "name": "Beta-Tester Override Chip", "effect": "fracturePenaltyMult", "value": 0.5, "desc": "Cuts Soul Fracture HP penalty in half." },
    { "id": "rel_brass_pendulum", "name": "Chronos Brass Pendulum", "effect": "cooldownMult", "value": 0.82, "desc": "-18% Skill & Ultimate cooldowns." },
    { "id": "rel_phoenix_ember", "name": "Ashen Phoenix Feather", "effect": "autoReviveOnce", "value": 0.5, "desc": "Auto-revive once per Shrine rest with 50% HP." },
    { "id": "rel_starfall_crest", "name": "Guild Starfall Emblem", "effect": "linkArtBonusPct", "value": 0.35, "desc": "+35% Co-op Link Art damage." },
    { "id": "rel_aurelia_tear", "name": "Tear of the Seventh Seal", "effect": "allStatsBonusPct", "value": 0.15, "desc": "+15% Max HP, ATK & Aether." }
  ],
  "alchemy": [
    { "id": "aether_flask", "name": "Aether Healing Flask", "effect": "Heal 55% HP", "cost": { "verdant_herb": 2, "aether_shard": 1 } },
    { "id": "cooling_tonic", "name": "Tide-Mist Cooling Tonic", "effect": "120s Heatstroke immunity", "cost": { "aqua_dew": 2, "verdant_herb": 1 } },
    { "id": "overclock_bomb", "name": "Overclock Grenade", "effect": "Shreds 30% Boss Armor + Volt", "cost": { "volt_scrap": 2, "cinder_ore": 1 } },
    { "id": "purify_tear", "name": "Refined Aether Tear", "effect": "Cleanses 1 Soul Fracture bar", "cost": { "aether_shard": 4, "astral_dust": 2 } }
  ],
  "quests": [
    { "id": "q_01", "type": "main", "realm": "realm_01_verdant", "title": "The Sky That Forgot How to Fall", "goal": "Defeat Sylvanus in Verdant Reach to break the First Seal.", "rewardXp": 900 },
    { "id": "q_02", "type": "main", "realm": "realm_02_canopy", "title": "Spores of the Twilight Maze", "goal": "Dispel the Illusion Fog and defeat Oberon, The Hollow Monarch.", "rewardXp": 1400 },
    { "id": "q_03", "type": "main", "realm": "realm_03_cinderfall", "title": "Ashes of the Crimson Vow", "goal": "Defeat Ignis-Valkyrie in Cinderfall Wastes.", "rewardXp": 2000 },
    { "id": "q_04", "type": "main", "realm": "realm_07_spire", "title": "Shatter the Seventh Seal", "goal": "Break 4 Realm Seals, enter The Aether Spire, and defeat Aurelia.", "rewardXp": 5000 },
    { "id": "q_s1", "type": "secret", "realm": "realm_08_catacombs", "title": "Bells of the Hollow Catacombs", "goal": "Use Kaelen's Rift Cut in Whispering Canopy to find and slay Malakor.", "rewardXp": 2400 },
    { "id": "q_s2", "type": "secret", "realm": "realm_09_badlands", "title": "Severing the Crimson Vow", "goal": "Use Nyx's Shadow Infiltrate in Cinderfall to defeat Vane.", "rewardXp": 3200 }
  ],
  "campfireSkits": [
    {
      "title": "Chef Tinker's Mystery Stew",
      "buff": "+20% ATK for 45s",
      "lines": [
        { "hero": "bram", "text": "Tinker, tell me that glowing purple liquid isn't leftover slime-extract from the ruins." },
        { "hero": "tinker", "text": "Concentrated stamina essence! Refined at four hundred degrees! Plus five percent agility! Probably!" },
        { "hero": "nyx", "text": "I'm eating dried rations." }
      ]
    },
    {
      "title": "Architect Aurelia's Secret",
      "buff": "Full Aether & 80 Shield",
      "lines": [
        { "hero": "vespera", "text": "Aurelia was my older sister's codename when she led neural AI design. This Spire isn't a glitch—it's a trial." },
        { "hero": "kaelen", "text": "Then Guild Starfall clears all Seven Realms together and brings everyone home." }
      ]
    }
  ]
}