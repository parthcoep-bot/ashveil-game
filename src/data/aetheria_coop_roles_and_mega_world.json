{
  "meta": {
    "dataset": "Aetheria: Shattered Spire — 6-Player Co-op Role Tasks & Multi-Realm Mega-World",
    "version": "4.0.0",
    "maxPlayersPerParty": 6,
    "scaleNote": "Each Realm is its own standalone 64,000 x 64,000 px streamed map (4,096,000,000 px^2 — over 4,000,000x a 32px player's footprint and 2,000x player width). Across 10 Realms, total playable area is 40.96 Billion px^2."
  },
  "renderDistanceAndExploration": {
    "playerSizePx": 32,
    "chunkSizePx": 1024,
    "baseVisionRadiusPx": 560,
    "hardRenderDistancePx": 920,
    "serverInterestRadiusPx": 1600,
    "fogOfWar": {
      "enabled": true,
      "unexploredColor": "#05070e",
      "exploredShroudAlpha": 0.55,
      "sharedPartyDiscovery": true,
      "persistInSaveFile": true,
      "minimapFogTileSizePx": 256
    },
    "traversalEnhancements": {
      "aetherMountSpeedMultiplier": 2.15,
      "mountSummonKey": "KeyX",
      "rallyBeaconCooldownSec": 45,
      "rallyBeaconDescription": "Any player who discovers a distant Dungeon or Boss can drop a Rally Beacon so the other 5 players can warp directly to them."
    }
  },
  "sharedPartyCoopFeatures": [
    {
      "id": "coop_shared_cartography",
      "name": "Shared Starfall Cartography",
      "description": "Players can split up across a 64,000 x 64,000 Realm to scout faster. Every chunk revealed by one player immediately clears the Fog-of-War on all 6 teammates' World Atlases."
    },
    {
      "id": "coop_resonance_ritual_locks",
      "name": "Synchronized 6-Seal Vaults",
      "description": "Legendary vaults and Boss Gates require teammates to stand on elemental pressure plates or perform their role-specific task within a 6-second synchronized window."
    },
    {
      "id": "coop_tactical_ping_wheel",
      "name": "Live Tactical Ping & Objective Lines",
      "pings": ["Scout Here", "Need Role Task!", "Boss Vulnerable!", "Link Art Ready!", "Drop Rally Beacon"]
    },
    {
      "id": "coop_6way_link_clash",
      "name": "6-Way Starfall Resonance Overdrive",
      "description": "When all active party members fill the shared Party Resonance Bar by completing their role tasks, pressing Ultimate together triggers a full-screen 6-hero anime combo dealing massive true damage."
    }
  ],
  "heroSpecificCoopTasks": {
    "kaelen": {
      "heroName": "Kaelen (Spatial Duelist)",
      "teamRole": "Rift Cutter & Boss Stagger Finisher",
      "explorationTask": {
        "id": "task_kaelen_rift_cut",
        "name": "Sever Spatial Barriers",
        "mechanic": "Only Kaelen's Eclipse Sever can slice open shimmering Cyan Rift Walls blocking secret shortcuts and hidden mini-bosses across the 64k maps."
      },
      "bossRaidTask": {
        "id": "task_kaelen_echo_parry",
        "name": "Intercept Speed-Blades",
        "mechanic": "During boss rush phases, Kaelen can dash-intercept high-speed clones and trigger Beta Instinct time-slow bubbles that slow boss projectiles for the whole party."
      }
    },
    "sylphie": {
      "heroName": "Sylphie (Sky-Strider)",
      "teamRole": "Long-Range Scout & Aerial Grounder",
      "explorationTask": {
        "id": "task_sylphie_sky_flare",
        "name": "Sky-Scout Flare (Render Boost)",
        "mechanic": "Fires an ascending Wind Flare that temporarily doubles the entire party's Render Distance & Fog-of-War reveal radius (to 1,800px) for 12 seconds, pinging hidden chests and elites."
      },
      "bossRaidTask": {
        "id": "task_sylphie_vortex_ground",
        "name": "Ground Airborne Wardens",
        "mechanic": "Shoots glowing weak-point rings on flying bosses (like Ignis-Valkyrie or Apex Wyverns) using Vortex Snare to yank them down so melee teammates can execute them."
      }
    },
    "bram": {
      "heroName": "Bram (Runic Bastion)",
      "teamRole": "Immovable Anchor & Heavy Breaker",
      "explorationTask": {
        "id": "task_bram_monolith_smash",
        "name": "Shatter Cracked Megaliths & Hold Heavy Gates",
        "mechanic": "Bram's Seismic Slam breaks reinforced boulder walls and holds down Giant Pressure Gates so the other 5 players can sprint inside treasure vaults."
      },
      "bossRaidTask": {
        "id": "task_bram_clash_wall",
        "name": "Boss Clash & Arena Beam Block",
        "mechanic": "When a boss fires a massive screen-wide Crimson Laser or Dive-Bomb, Bram plants Aegis Bastion to create a physical safe cone behind him that protects the entire party."
      }
    },
    "vespera": {
      "heroName": "Vespera (Astral Decoder)",
      "teamRole": "World Hacker & Illusion Dispeller",
      "explorationTask": {
        "id": "task_vespera_decrypt_nodes",
        "name": "Hack Architect Terminals & Dispel Fog",
        "mechanic": "Only Vespera's Root Access can decrypt locked golden Architect Terminals to activate Sky-Bridges, reveal invisible paths, and clear Whispering Canopy Illusion Fog."
      },
      "bossRaidTask": {
        "id": "task_vespera_shield_hack",
        "name": "Break Boss Firewall Shields",
        "mechanic": "Bosses periodically activate Invulnerable Data Shields. Vespera must stand inside glowing glyph circles to channel a 3-second kernel breach while teammates protect her."
      }
    },
    "tinker": {
      "heroName": "Tinker (Alchemical Artificer)",
      "teamRole": "Field Engineer & Supply Architect",
      "explorationTask": {
        "id": "task_tinker_field_constructs",
        "name": "Build Field Campfires, Zip-Rails & Power Generators",
        "mechanic": "Can deploy portable Warming Campfires in Frostpeak blizzards, repair broken Sky-Rails in Gearhart, and drop Volt Generators to power ancient dungeon doors."
      },
      "bossRaidTask": {
        "id": "task_tinker_armor_shred",
        "name": "Overclock Turret & Cleanse Station",
        "mechanic": "Maintains Nano-Mist Cleanse Zones that remove lethal Heatstroke, Poison, or Soul Corruption debuffs from teammates during prolonged raid fights."
      }
    },
    "nyx": {
      "heroName": "Nyx (Phantom Striker)",
      "teamRole": "Stealth Infiltrator & Weak-Point Spotter",
      "explorationTask": {
        "id": "task_nyx_shadow_infiltrate",
        "name": "Bypass Laser Grids & Unlock Rear Shortcuts",
        "mechanic": "Uses Shadow Veil stealth to slip past instant-kill alarm traps or locked portcullises and pull rear levers to open the main road for the rest of the team."
      },
      "bossRaidTask": {
        "id": "task_nyx_mark_execution",
        "name": "Expose Boss Vital Points",
        "mechanic": "Grapples behind bosses to apply 'Crimson Mark' (+35% damage taken from all teammates) and disables healing totems/anchors before bosses can regenerate."
      }
    }
  },
  "megaWorldRealms": [
    {
      "id": "realm_01_verdant_reach",
      "name": "Verdant Reach",
      "mapWidth": 64000,
      "mapHeight": 64000,
      "levelRange": [1, 15],
      "theme": "Emerald Highlands, Windmill Towns & Overgrown Marble Ruins",
      "portalExits": [
        { "toRealm": "realm_02_whispering_canopy", "x": 61200, "y": 32000, "requires": null },
        { "toRealm": "realm_06_clockwork_gearhart", "x": 32000, "y": 2800, "requires": "relic_zephyr_charm" }
      ],
      "shrinesCount": 6,
      "subDungeonsCount": 4,
      "coopVault": { "x": 18400, "y": 46200, "requiredRoles": ["bram", "vespera"] },
      "wardenBoss": { "id": "boss_sylvanus", "name": "Sylvanus, The Root-Bound Colossus", "x": 32000, "y": 9500 }
    },
    {
      "id": "realm_02_whispering_canopy",
      "name": "Whispering Canopy of Sylva",
      "mapWidth": 64000,
      "mapHeight": 64000,
      "levelRange": [16, 30],
      "theme": "Bioluminescent Twilight Jungle, 10-Mile Trees & Illusion Mazes",
      "portalExits": [
        { "toRealm": "realm_01_verdant_reach", "x": 2800, "y": 32000, "requires": null },
        { "toRealm": "realm_03_cinderfall_wastes", "x": 61200, "y": 24000, "requires": "boss_sylvanus" },
        { "toRealm": "realm_08_sunken_catacombs", "x": 34000, "y": 61200, "requires": "task_kaelen_rift_cut" }
      ],
      "shrinesCount": 6,
      "subDungeonsCount": 4,
      "coopVault": { "x": 44200, "y": 41800, "requiredRoles": ["vespera", "sylphie"] },
      "wardenBoss": { "id": "boss_oberon", "name": "Oberon, The Hollow Monarch", "x": 51000, "y": 14000 }
    },
    {
      "id": "realm_03_cinderfall_wastes",
      "name": "Cinderfall Wastes",
      "mapWidth": 64000,
      "mapHeight": 64000,
      "levelRange": [31, 45],
      "theme": "Obsidian Canyons, Magma Rivers, Ignis Forge & Crimson Vow Territory",
      "portalExits": [
        { "toRealm": "realm_02_whispering_canopy", "x": 2800, "y": 32000, "requires": null },
        { "toRealm": "realm_04_sunken_sanctum", "x": 58000, "y": 8000, "requires": "boss_ignis_valkyrie" },
        { "toRealm": "realm_09_crimson_badlands", "x": 61200, "y": 48000, "requires": "task_nyx_shadow_infiltrate" }
      ],
      "shrinesCount": 6,
      "subDungeonsCount": 4,
      "coopVault": { "x": 28500, "y": 51200, "requiredRoles": ["bram", "tinker", "nyx"] },
      "wardenBoss": { "id": "boss_ignis_valkyrie", "name": "Ignis-Valkyrie, Ash-Winged Seraph", "x": 49000, "y": 16500 }
    },
    {
      "id": "realm_04_sunken_sanctum",
      "name": "Sunken Sanctum of Thalassa",
      "mapWidth": 64000,
      "mapHeight": 64000,
      "levelRange": [46, 60],
      "theme": "Floating Sky-Ocean Basin, Coral Forests & Sunken Galleons",
      "portalExits": [
        { "toRealm": "realm_03_cinderfall_wastes", "x": 6000, "y": 56000, "requires": null },
        { "toRealm": "realm_05_frostpeak_citadel", "x": 2800, "y": 18000, "requires": null }
      ],
      "shrinesCount": 6,
      "subDungeonsCount": 4,
      "coopVault": { "x": 41000, "y": 29000, "requiredRoles": ["tinker", "sylphie"] },
      "wardenBoss": { "id": "boss_charybdis", "name": "Charybdis, The Abyssal Leviathan", "x": 52000, "y": 11000 }
    },
    {
      "id": "realm_05_frostpeak_citadel",
      "name": "Frostpeak Citadel",
      "mapWidth": 64000,
      "mapHeight": 64000,
      "levelRange": [61, 75],
      "theme": "Razor Glaciers, Aurora Blizzards & Buried Genesis Data-Center",
      "portalExits": [
        { "toRealm": "realm_04_sunken_sanctum", "x": 61200, "y": 36000, "requires": null },
        { "toRealm": "realm_06_clockwork_gearhart", "x": 2800, "y": 32000, "requires": null },
        { "toRealm": "realm_07_aether_spire", "x": 32000, "y": 2800, "requires": "min_4_wardens" }
      ],
      "shrinesCount": 6,
      "subDungeonsCount": 4,
      "coopVault": { "x": 19500, "y": 22000, "requiredRoles": ["vespera", "kaelen", "tinker"] },
      "wardenBoss": { "id": "boss_fenrir_zero", "name": "Fenrir-Zero, The Cryo-Construct", "x": 32000, "y": 12000 }
    },
    {
      "id": "realm_06_clockwork_gearhart",
      "name": "Clockwork Metropolis of Gearhart",
      "mapWidth": 64000,
      "mapHeight": 64000,
      "levelRange": [76, 90],
      "theme": "Interlocking Giant Brass Gears, Sky-Rails & Airship Armada",
      "portalExits": [
        { "toRealm": "realm_01_verdant_reach", "x": 32000, "y": 61200, "requires": null },
        { "toRealm": "realm_05_frostpeak_citadel", "x": 61200, "y": 32000, "requires": null }
      ],
      "shrinesCount": 6,
      "subDungeonsCount": 4,
      "coopVault": { "x": 14000, "y": 19000, "requiredRoles": ["tinker", "nyx", "bram"] },
      "wardenBoss": { "id": "boss_chronos_prime", "name": "Chronos-Prime, The Grand Architect", "x": 32000, "y": 10000 }
    },
    {
      "id": "realm_07_aether_spire",
      "name": "The Aether Spire (Ascension)",
      "mapWidth": 64000,
      "mapHeight": 64000,
      "levelRange": [91, 100],
      "theme": "Floating Geometric Sky-Mirrors & Golden Data-Streams",
      "portalExits": [
        { "toRealm": "realm_05_frostpeak_citadel", "x": 32000, "y": 61200, "requires": null },
        { "toRealm": "realm_10_astral_origin_core", "x": 32000, "y": 2800, "requires": "boss_aurelia" }
      ],
      "shrinesCount": 5,
      "subDungeonsCount": 3,
      "coopVault": { "x": 32000, "y": 32000, "requiredRoles": ["kaelen", "sylphie", "bram", "vespera", "tinker", "nyx"] },
      "wardenBoss": { "id": "boss_aurelia", "name": "Aurelia, The Corrupted Sovereign", "x": 32000, "y": 8500 }
    },
    {
      "id": "realm_08_sunken_catacombs",
      "name": "The Hollow Catacombs (Secret Gothic Realm)",
      "mapWidth": 64000,
      "mapHeight": 64000,
      "levelRange": [35, 55],
      "theme": "Blasphemous-Inspired Subterranean Ossuary, Blood Bells & Weeping Statues",
      "portalExits": [
        { "toRealm": "realm_02_whispering_canopy", "x": 32000, "y": 2800, "requires": null }
      ],
      "shrinesCount": 5,
      "subDungeonsCount": 3,
      "coopVault": { "x": 48000, "y": 48000, "requiredRoles": ["kaelen", "bram", "nyx"] },
      "wardenBoss": { "id": "boss_penitent_warden", "name": "Malakor, The Bell-Bearing Penitent", "x": 32000, "y": 54000 }
    },
    {
      "id": "realm_09_crimson_badlands",
      "name": "Crimson Badlands (PK Warfront Realm)",
      "mapWidth": 64000,
      "mapHeight": 64000,
      "levelRange": [55, 80],
      "theme": "Shattered Guild Fortresses, Ash Trenches & Rogue Player Strongholds",
      "portalExits": [
        { "toRealm": "realm_03_cinderfall_wastes", "x": 2800, "y": 32000, "requires": null }
      ],
      "shrinesCount": 5,
      "subDungeonsCount": 3,
      "coopVault": { "x": 51000, "y": 22000, "requiredRoles": ["nyx", "sylphie", "kaelen"] },
      "wardenBoss": { "id": "boss_vane_eclipse", "name": "Vane, Sovereign of the Crimson Vow", "x": 54000, "y": 32000 }
    },
    {
      "id": "realm_10_astral_origin_core",
      "name": "The Origin Core (Post-Game Mythic Raid Realm)",
      "mapWidth": 64000,
      "mapHeight": 64000,
      "levelRange": [100, 120],
      "theme": "Zero-Gravity Wireframe Cosmos & Unbound Architect Megastructures",
      "portalExits": [
        { "toRealm": "realm_07_aether_spire", "x": 32000, "y": 61200, "requires": null }
      ],
      "shrinesCount": 4,
      "subDungeonsCount": 2,
      "coopVault": { "x": 32000, "y": 32000, "requiredRoles": ["kaelen", "sylphie", "bram", "vespera", "tinker", "nyx"] },
      "wardenBoss": { "id": "boss_zero_architect", "name": "Ω-GENESIS, The First Kernel", "x": 32000, "y": 9000 }
    }
  ]
}