{
  "meta": {
    "gameTitle": "Aetheria: Shattered Spire",
    "version": "2.0.0",
    "targetPlaytimeHours": "5-10",
    "combatStyle": "Blasphemous-Inspired Parry/Poise/Execution + Anime Elemental Link Arts"
  },
  "worldConfig": {
    "worldWidth": 24000,
    "worldHeight": 24000,
    "chunkSize": 1024,
    "tileSize": 32,
    "deterministicSeed": 202611,
    "activeChunkRadius": 1,
    "coopScaling": {
      "bossHpMultiplierPerExtraPlayer": 0.45,
      "bossPoiseMultiplierPerExtraPlayer": 0.30
    }
  },
  "defaultKeybindings": {
    "moveUp": { "label": "Move North", "primary": "KeyW", "secondary": "ArrowUp", "category": "Movement" },
    "moveDown": { "label": "Move South", "primary": "KeyS", "secondary": "ArrowDown", "category": "Movement" },
    "moveLeft": { "label": "Move West", "primary": "KeyA", "secondary": "ArrowLeft", "category": "Movement" },
    "moveRight": { "label": "Move East", "primary": "KeyD", "secondary": "ArrowRight", "category": "Movement" },
    "lightAttack": { "label": "Light Attack / 3-Hit Combo", "primary": "Mouse0", "secondary": "KeyJ", "category": "Combat" },
    "parry": { "label": "Parry / Riposte (Blasphemous Deflect)", "primary": "Mouse2", "secondary": "KeyK", "category": "Combat" },
    "dodge": { "label": "Dodge Roll / Dash (i-Frames)", "primary": "Space", "secondary": "ShiftLeft", "category": "Combat" },
    "signatureSkill": { "label": "Signature Elemental Skill", "primary": "KeyQ", "secondary": "Digit1", "category": "Combat" },
    "ultimateArt": { "label": "Ultimate / Link Art Finisher", "primary": "KeyE", "secondary": "Digit2", "category": "Combat" },
    "executeOrInteract": { "label": "Brutal Execution / Interact Shrine", "primary": "KeyF", "secondary": "Enter", "category": "Combat" },
    "quickHeal": { "label": "Drink Aether Flask / Tonic", "primary": "KeyR", "secondary": "Digit3", "category": "Items" },
    "cycleSoulCore": { "label": "Swap Active Soul Core Element", "primary": "Tab", "secondary": "KeyC", "category": "Items" },
    "worldMap": { "label": "Toggle 7-Realm World Atlas", "primary": "KeyM", "secondary": null, "category": "Interface" },
    "inventory": { "label": "Equipment, Soul Cores & Relics", "primary": "KeyI", "secondary": "KeyB", "category": "Interface" },
    "questJournal": { "label": "Chronicle & Quest Tracker", "primary": "KeyL", "secondary": null, "category": "Interface" },
    "partyPing": { "label": "Co-op Tactical Ping / Link Ready", "primary": "KeyG", "secondary": null, "category": "Multiplayer" },
    "pauseSettings": { "label": "Settings & Keybinding Menu", "primary": "Escape", "secondary": null, "category": "Interface" }
  },
  "uiUxSettingsDefaults": {
    "hudScale": 1.0,
    "showDamageNumbers": true,
    "showParryTimingFlash": true,
    "screenShakeIntensity": 0.85,
    "hitstopEnabled": true,
    "mobileAutoAim": true,
    "mobileButtonOpacity": 0.82,
    "mobileLeftHandedMode": false
  },
  "realms": [
    {
      "id": "verdant_reach",
      "name": "Verdant Reach",
      "arcTitle": "ARC I — THE BROKEN HORIZON",
      "recommendedLevel": [1, 15],
      "bounds": { "cx": 4800, "cy": 18200, "radius": 3400 },
      "palette": { "ground": "#143322", "accent": "#4ade80", "ambientLight": "#a7f3d0", "weather": "drifting_petals" },
      "environmentalHazard": null,
      "hubTown": {
        "name": "Oakhaven Bastion",
        "x": 4600,
        "y": 19200,
        "services": ["blacksmith_upgrade", "quest_board", "campfire_skits", "lan_party_bell"]
      },
      "shrines": [
        { "id": "shrine_oakhaven", "name": "Oakhaven Great Tree", "x": 4600, "y": 19050 },
        { "id": "shrine_windmill", "name": "Windmill Outpost", "x": 3600, "y": 17600 },
        { "id": "shrine_sanctum_gate", "name": "Ancient Sanctum Steps", "x": 5400, "y": 16100 }
      ],
      "subDungeons": [
        { "id": "sunken_aqueduct", "name": "The Sunken Aqueduct", "x": 3100, "y": 18400, "puzzleElement": "tide_volt", "rewardRelic": "Bead of Quiet Riposte" },
        { "id": "temple_first_gale", "name": "Temple of the First Gale", "x": 6200, "y": 17400, "puzzleElement": "gale", "rewardRelic": "Zephyr Feather Charm" }
      ],
      "metroidvaniaShortcuts": [
        { "id": "shortcut_verdant_wall", "type": "breakable_wall", "requiredElement": "terra", "x": 4900, "y": 16800, "connectsTo": "shrine_oakhaven" }
      ],
      "wardenBoss": {
        "id": "boss_sylvanus",
        "name": "Sylvanus, The Root-Bound Colossus",
        "x": 5400,
        "y": 15450,
        "hp": 2200,
        "poise": 180,
        "weakness": "pyre",
        "mechanics": [
          { "name": "Antler Sweep", "telegraph": "amber_parryable", "staggerOnParry": 65 },
          { "name": "Root Eruption", "telegraph": "crimson_unparryable", "counter": "dodge_or_aerial" },
          { "name": "Stone-Vine Armor", "description": "80% damage reduction until burned with Pyre or ignited Arena Oil Braziers." }
        ]
      }
    },
    {
      "id": "whispering_canopy",
      "name": "Whispering Canopy of Sylva",
      "arcTitle": "ARC II — SPORES OF THE TWILIGHT MAZE",
      "recommendedLevel": [16, 30],
      "bounds": { "cx": 11500, "cy": 19000, "radius": 3300 },
      "palette": { "ground": "#131630", "accent": "#c084fc", "ambientLight": "#818cf8", "weather": "bioluminescent_spores" },
      "environmentalHazard": { "type": "illusion_fog", "counter": "vespera_astral_sight_or_lantern_relic" },
      "shrines": [
        { "id": "shrine_canopy_entry", "name": "Bioluminescent Arch", "x": 9600, "y": 19200 },
        { "id": "shrine_rope_village", "name": "Suspended Rope Village", "x": 11800, "y": 18400 },
        { "id": "shrine_hollow_court", "name": "Thorn-Mirror Gate", "x": 12900, "y": 17000 }
      ],
      "subDungeons": [
        { "id": "mirror_grotto", "name": "Grotto of Stolen Faces", "x": 10600, "y": 20600, "puzzleElement": "astral", "rewardRelic": "Lens of Unbroken Truth" }
      ],
      "wardenBoss": {
        "id": "boss_oberon",
        "name": "Oberon, The Hollow Monarch",
        "x": 13200,
        "y": 16400,
        "hp": 3100,
        "poise": 220,
        "weakness": "astral",
        "mechanics": [
          { "name": "Fae Rapier Thrust", "telegraph": "amber_parryable", "staggerOnParry": 80 },
          { "name": "Fourfold Mirage", "telegraph": "phase_2", "description": "Splits into 4 clones; only the real Oberon casts a ground shadow." }
        ]
      }
    },
    {
      "id": "cinderfall_wastes",
      "name": "Cinderfall Wastes",
      "arcTitle": "ARC III — ASHES OF THE CRIMSON VOW",
      "recommendedLevel": [31, 45],
      "bounds": { "cx": 17600, "cy": 14600, "radius": 3500 },
      "palette": { "ground": "#2a1210", "accent": "#f97316", "ambientLight": "#fb923c", "weather": "falling_embers" },
      "environmentalHazard": { "type": "heatstroke_meter", "counter": "tide_soul_core_or_cooling_tonic" },
      "hubTown": {
        "name": "Ignis Forge (Subterranean City)",
        "x": 16800,
        "y": 15600,
        "services": ["master_weapon_forging", "crimson_vow_bounty_board", "alchemist_shop"]
      },
      "shrines": [
        { "id": "shrine_cinder_bridge", "name": "Obsidian Span", "x": 15400, "y": 16200 },
        { "id": "shrine_ignis_forge", "name": "Geothermal Hearth", "x": 16800, "y": 15500 },
        { "id": "shrine_seraph_crater", "name": "Ashen Caldera Rim", "x": 18900, "y": 13100 }
      ],
      "subDungeons": [
        { "id": "crimson_vow_fort", "name": "Crimson Vow Stronghold", "x": 18800, "y": 15800, "puzzleElement": "combat_gauntlet", "rewardRelic": "Vane's Broken Kendo Crest" }
      ],
      "wardenBoss": {
        "id": "boss_ignis_valkyrie",
        "name": "Ignis-Valkyrie, Ash-Winged Seraph",
        "x": 19200,
        "y": 12400,
        "hp": 4200,
        "poise": 280,
        "weakness": "tide",
        "mechanics": [
          { "name": "Dual Magma Spear Combo", "telegraph": "amber_parryable", "staggerOnParry": 75 },
          { "name": "Sky Dive-Bomb", "telegraph": "crimson_unparryable", "counter": "sylphie_vortex_snare_or_bram_aegis" }
        ]
      }
    },
    {
      "id": "sunken_sanctum",
      "name": "Sunken Sanctum of Thalassa",
      "arcTitle": "ARC IV — BENEATH THE FLOATING OCEAN",
      "recommendedLevel": [46, 60],
      "bounds": { "cx": 19400, "cy": 6800, "radius": 3200 },
      "palette": { "ground": "#0c2738", "accent": "#38bdf8", "ambientLight": "#7dd3fc", "weather": "rising_bubbles" },
      "environmentalHazard": { "type": "abyssal_current", "counter": "aqua_bubble_charm" },
      "shrines": [
        { "id": "shrine_coral_gate", "name": "Pearl Dome Entry", "x": 18200, "y": 8900 },
        { "id": "shrine_nerida_palace", "name": "Nerida Peacekeeper Camp", "x": 19800, "y": 7100 },
        { "id": "shrine_abyss_drop", "name": "Leviathan Trench", "x": 20100, "y": 5100 }
      ],
      "wardenBoss": {
        "id": "boss_charybdis",
        "name": "Charybdis, The Abyssal Leviathan",
        "x": 20300,
        "y": 4400,
        "hp": 5200,
        "poise": 340,
        "weakness": "volt",
        "mechanics": [
          { "name": "Whirlpool Charge", "telegraph": "crimson_unparryable", "description": "Lure Charybdis into Volt-charged Coral Pillars to electrocute and stagger it." }
        ]
      }
    },
    {
      "id": "frostpeak_citadel",
      "name": "Frostpeak Citadel",
      "arcTitle": "ARC V — THE ARCHIVE BENEATH THE ICE",
      "recommendedLevel": [61, 75],
      "bounds": { "cx": 9600, "cy": 10200, "radius": 3100 },
      "palette": { "ground": "#17283b", "accent": "#bae6fd", "ambientLight": "#e0f2fe", "weather": "blizzard_snow" },
      "environmentalHazard": { "type": "hypothermia", "counter": "campfires_or_pyre_skills" },
      "shrines": [
        { "id": "shrine_glacier_pass", "name": "Aurora Overlook", "x": 8600, "y": 12200 },
        { "id": "shrine_genesis_vault", "name": "Buried Data-Center Gate", "x": 9800, "y": 9600 }
      ],
      "wardenBoss": {
        "id": "boss_fenrir_zero",
        "name": "Fenrir-Zero, The Cryo-Construct",
        "x": 10100,
        "y": 8400,
        "hp": 6400,
        "poise": 400,
        "weakness": "pyre",
        "mechanics": [
          { "name": "Triple Cyber-Claw Rush", "telegraph": "amber_parryable", "description": "Parrying all 3 strikes in rhythm instantly shatters Fenrir's Poise." }
        ]
      }
    },
    {
      "id": "clockwork_gearhart",
      "name": "Clockwork Metropolis of Gearhart",
      "arcTitle": "ARC VI — GEARS OF THE SKY METROPOLIS",
      "recommendedLevel": [76, 90],
      "bounds": { "cx": 4800, "cy": 6200, "radius": 3100 },
      "palette": { "ground": "#292014", "accent": "#fbbf24", "ambientLight": "#fde68a", "weather": "steam_sparks" },
      "environmentalHazard": { "type": "rotating_gear_platforms", "counter": "timing_and_gale_dash" },
      "shrines": [
        { "id": "shrine_airship_dock", "name": "Sky-Dock Pier 7", "x": 4500, "y": 8200 },
        { "id": "shrine_grand_belfry", "name": "Belfry of Brass", "x": 5100, "y": 5400 }
      ],
      "wardenBoss": {
        "id": "boss_chronos_prime",
        "name": "Chronos-Prime, The Grand Architect",
        "x": 5200,
        "y": 4600,
        "hp": 7600,
        "poise": 460,
        "weakness": "volt",
        "mechanics": [
          { "name": "Temporal Rewind", "telegraph": "arena_objective", "description": "Every 45s heals 25% HP unless players shatter 4 Temporal Anchors simultaneously." }
        ]
      }
    },
    {
      "id": "aether_spire",
      "name": "The Aether Spire (Endgame)",
      "arcTitle": "FINALE — SHATTERED SPIRE OF AURELIA",
      "recommendedLevel": [91, 100],
      "unlockRequirement": { "minWardensDefeated": 4 },
      "bounds": { "cx": 13200, "cy": 3800, "radius": 2800 },
      "palette": { "ground": "#1c152e", "accent": "#fde047", "ambientLight": "#fef08a", "weather": "golden_data_streams" },
      "shrines": [
        { "id": "shrine_spire_base", "name": "Hall of the Seventh Seal", "x": 13200, "y": 5800 },
        { "id": "shrine_apex_mirror", "name": "Shattered Sky-Mirror", "x": 13200, "y": 4100 }
      ],
      "wardenBoss": {
        "id": "boss_aurelia",
        "name": "Aurelia, The Corrupted Sovereign",
        "x": 13200,
        "y": 2900,
        "hp": 11500,
        "poise": 600,
        "phases": 3,
        "mechanics": [
          { "name": "Phase 1 — Golden Duelist", "telegraph": "amber_parryable", "description": "High-speed blade choreography rewarding perfect parries." },
          { "name": "Phase 2 — Shattered Sky-Mirrors", "telegraph": "crimson_unparryable", "description": "Spatial beams and data-storms across floating platforms." },
          { "name": "Phase 3 — 6-Way Resonance Clash", "telegraph": "link_art_qte", "description": "Party must trigger 2 Link Arts to break Aurelia's Core and free the server." }
        ]
      }
    }
  ],
  "starterQuests": [
    {
      "id": "mq_01_solar_anomaly",
      "type": "main",
      "realm": "verdant_reach",
      "title": "The Sky That Forgot How to Fall",
      "objectives": [
        "Defeat the Corrupted Alpha Wolf pack on Emerald Ridge (0/4)",
        "Rescue Tinker & Vespera at Whispering Ruins",
        "Activate the Oakhaven Great Tree Shrine"
      ],
      "rewards": { "xp": 350, "item": "Gale Soul Core", "unlocks": "Guild Starfall Formation" }
    },
    {
      "id": "mq_02_root_colossus",
      "type": "main",
      "realm": "verdant_reach",
      "title": "The Root That Binds the Sky",
      "objectives": [
        "Decrypt Architect Log #000 at Windmill Outpost",
        "Forge or equip a Pyre Soul Core to burn vine armor",
        "Defeat Sylvanus, The Root-Bound Colossus"
      ],
      "rewards": { "xp": 900, "item": "Terra-Gale Soul Core", "unlocks": "Bridge to Whispering Canopy & Cinderfall" }
    },
    {
      "id": "sq_kaelen_zeroday",
      "type": "hero_secret",
      "hero": "kaelen",
      "realm": "frostpeak_citadel",
      "title": "The Zero-Day Fragment",
      "objectives": [
        "Locate the hidden Beta Terminal in Frostpeak Data-Center Ruins",
        "Survive the Memory Phantom duel using Perfect Parries (0/3)"
      ],
      "rewards": { "xp": 1500, "unlocks": "Awakened Ultimate: Horizon Fracture Zero" }
    },
    {
      "id": "sq_nyx_crimson_vow",
      "type": "hero_secret",
      "hero": "nyx",
      "realm": "cinderfall_wastes",
      "title": "Severing the Crimson Vow",
      "objectives": [
        "Infiltrate the Crimson Vow Stronghold in Cinderfall Wastes",
        "Defeat Vane in a 1v1 or Co-op Ambush without losing Soul Integrity"
      ],
      "rewards": { "xp": 1400, "item": "Whisper & Fang (Awakened)", "unlocks": "Awakened Ultimate: Crimson Execution EX" }
    }
  ]
}