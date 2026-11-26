{
  "meta": {
    "game_title": "Aetheria: Shattered Spire",
    "engine": "Godot 4.3+ (GDScript)",
    "rendering_method": "gl_compatibility",
    "multiplayer_api": "Godot High-Level Multiplayer (ENetMultiplayerPeer + MultiplayerSynchronizer)",
    "max_players": 6,
    "default_port": 7777,
    "aesthetic": "Blasphemous Gothic x Swordigo Walled Exploration x Anime Co-op Action"
  },
  "typography_and_palette": {
    "fonts": {
      "display_titles": "PirataOne-Regular.ttf",
      "ui_headers": "Cinzel-Bold.ttf",
      "story_dialogue": "CrimsonPro-Medium.ttf",
      "numbers_and_codes": "JetBrainsMono-Bold.ttf"
    },
    "colors": {
      "stone_void": "#080605",
      "stone_panel": "#1b1612",
      "wrought_iron": "#473b30",
      "antique_gold": "#cfa95e",
      "bright_gold": "#f2d99d",
      "dried_blood": "#8a1b1b",
      "crimson_telegraph": "#cf2a2a",
      "muted_verdigris": "#4b8691",
      "bone_parchment": "#f2e8cf"
    }
  },
  "input_map": {
    "move_up": ["KEY_W", "KEY_UP", "JOY_AXIS_LEFT_Y_NEG", "JOY_BUTTON_DPAD_UP"],
    "move_down": ["KEY_S", "KEY_DOWN", "JOY_AXIS_LEFT_Y_POS", "JOY_BUTTON_DPAD_DOWN"],
    "move_left": ["KEY_A", "KEY_LEFT", "JOY_AXIS_LEFT_X_NEG", "JOY_BUTTON_DPAD_LEFT"],
    "move_right": ["KEY_D", "KEY_RIGHT", "JOY_AXIS_LEFT_X_POS", "JOY_BUTTON_DPAD_RIGHT"],
    "attack": ["MOUSE_BUTTON_LEFT", "KEY_J", "JOY_BUTTON_X", "JOY_BUTTON_RIGHT_SHOULDER"],
    "parry": ["MOUSE_BUTTON_RIGHT", "KEY_K", "JOY_BUTTON_LEFT_SHOULDER", "JOY_AXIS_TRIGGER_LEFT"],
    "dodge": ["KEY_SPACE", "KEY_SHIFT", "JOY_BUTTON_A"],
    "skill": ["KEY_Q", "JOY_BUTTON_Y"],
    "ultimate": ["KEY_E", "JOY_AXIS_TRIGGER_RIGHT"],
    "interact_or_execute": ["KEY_F", "KEY_ENTER", "JOY_BUTTON_B"],
    "swap_core": ["KEY_TAB", "JOY_BUTTON_BACK"],
    "heal_flask": ["KEY_R", "JOY_BUTTON_DPAD_UP"],
    "summon_mount": ["KEY_X", "JOY_BUTTON_RIGHT_STICK"],
    "overdrive": ["KEY_C", "JOY_BUTTON_DPAD_DOWN"],
    "pause_settings": ["KEY_ESCAPE", "JOY_BUTTON_START"]
  },
  "heroes": [
    {
      "id": "kaelen",
      "name": "Kaelen",
      "title": "Spatial Duelist",
      "archetype": "Agile Frontline DPS",
      "element": "astral",
      "skill_element": "gale",
      "stats": { "hp": 195, "mp": 120, "atk": 34, "speed": 270, "poise_dmg": 24, "range": 100 },
      "skills": { "signature": "Eclipse Sever", "ultimate": "Horizon Fracture", "passive": "Beta Instinct (Perfect dodge slows nearby foes)" },
      "coop_role_task": "Slices shimmering Cyan Rift Walls blocking shortcuts & intercepts boss dash clones.",
      "character_design_2d": {
        "sprite_sheet": "res://assets/sprites/heroes/kaelen_sheet.png",
        "frame_size": [64, 64],
        "silhouette": "Sharp angular stance, long tattered midnight-navy trench coat tails with cyan motion trails",
        "palette": { "coat": "#15203b", "armor": "#64748b", "accent_glow": "#00f0ff", "hair": "#0f172a" },
        "weapons": "Twin Blades — Sky-Iron Saber & Obsidian Dirk emitting cyan-violet sparks",
        "animations": ["idle", "run", "attack_1", "attack_2", "attack_3", "parry", "dodge", "skill", "ult", "hurt", "downed"]
      },
      "voice_pack": {
        "profile": "Sharp determined young-adult male (anime protagonist dub energy)",
        "bus": "HeroVoice",
        "cues": {
          "attack": ["res://assets/audio/voices/kaelen/atk_01.ogg", "res://assets/audio/voices/kaelen/atk_02.ogg"],
          "parry": "res://assets/audio/voices/kaelen/parry.ogg",
          "skill": "res://assets/audio/voices/kaelen/skill_eclipse.ogg",
          "ult": "res://assets/audio/voices/kaelen/ult_horizon.ogg",
          "hurt": "res://assets/audio/voices/kaelen/hurt.ogg"
        }
      }
    },
    {
      "id": "sylphie",
      "name": "Sylphie",
      "title": "Sky-Strider",
      "archetype": "Aerial Ranger & Scout",
      "element": "gale",
      "skill_element": "gale",
      "stats": { "hp": 165, "mp": 130, "atk": 29, "speed": 288, "poise_dmg": 16, "range": 430 },
      "skills": { "signature": "Gale Step & Sky-Flare", "ultimate": "Thousand-Feather Storm", "passive": "Tailwind Aura (+15% Party Speed)" },
      "coop_role_task": "Fires Sky-Scout Flares (doubles party vision/render radius for 12s) & grounds flying bosses.",
      "character_design_2d": {
        "sprite_sheet": "res://assets/sprites/heroes/sylphie_sheet.png",
        "frame_size": [64, 64],
        "silhouette": "Light vertical silhouette with fluttering emerald ribbons, long silver braid, and winged greaves",
        "palette": { "tunic": "#1e4a35", "cloth": "#f8fafc", "accent_glow": "#cfa95e", "hair": "#e2e8f0" },
        "weapons": "Zephyr's Wing — transforming recurve bow-staff",
        "animations": ["idle", "run", "shoot", "volley", "parry", "dodge", "skill", "ult", "hurt", "downed"]
      },
      "voice_pack": {
        "profile": "Bright, agile, confident young female archer",
        "bus": "HeroVoice",
        "cues": {
          "attack": ["res://assets/audio/voices/sylphie/atk_01.ogg", "res://assets/audio/voices/sylphie/atk_02.ogg"],
          "parry": "res://assets/audio/voices/sylphie/parry.ogg",
          "skill": "res://assets/audio/voices/sylphie/skill_gale.ogg",
          "ult": "res://assets/audio/voices/sylphie/ult_storm.ogg",
          "hurt": "res://assets/audio/voices/sylphie/hurt.ogg"
        }
      }
    },
    {
      "id": "bram",
      "name": "Bram",
      "title": "Runic Bastion",
      "archetype": "Heavy Tank & Counter-Grappler",
      "element": "terra",
      "skill_element": "terra",
      "stats": { "hp": 275, "mp": 100, "atk": 28, "speed": 228, "poise_dmg": 46, "range": 98 },
      "skills": { "signature": "Aegis Bastion", "ultimate": "Titan's Suplex", "passive": "Unbreakable Anchor (+22% Damage Reduction)" },
      "coop_role_task": "Smashes cracked megalith walls, holds heavy pressure gates, and shields allies behind Aegis Dome during boss beams.",
      "character_design_2d": {
        "sprite_sheet": "res://assets/sprites/heroes/bram_sheet.png",
        "frame_size": [80, 80],
        "silhouette": "Broad towering triangular frame, heavy bronze mountain pauldrons, massive hexagonal tower shield",
        "palette": { "armor": "#784824", "under": "#1f2937", "accent_glow": "#cfa95e", "hair": "#2e1d12" },
        "weapons": "Aegis Monolith Tower Shield & Runic Broadsword",
        "animations": ["idle", "run", "attack_1", "attack_2", "parry_guard", "dodge", "skill", "ult", "hurt", "downed"]
      },
      "voice_pack": {
        "profile": "Deep, warm, booming protector baritone",
        "bus": "HeroVoice",
        "cues": {
          "attack": ["res://assets/audio/voices/bram/atk_01.ogg", "res://assets/audio/voices/bram/atk_02.ogg"],
          "parry": "res://assets/audio/voices/bram/parry.ogg",
          "skill": "res://assets/audio/voices/bram/skill_aegis.ogg",
          "ult": "res://assets/audio/voices/bram/ult_suplex.ogg",
          "hurt": "res://assets/audio/voices/bram/hurt.ogg"
        }
      }
    },
    {
      "id": "vespera",
      "name": "Vespera",
      "title": "Astral Decoder",
      "archetype": "AoE Caster & World Hacker",
      "element": "astral",
      "skill_element": "tide",
      "stats": { "hp": 155, "mp": 175, "atk": 36, "speed": 240, "poise_dmg": 18, "range": 380 },
      "skills": { "signature": "Gravity Well", "ultimate": "Starfall Cataclysm", "passive": "Root Access (+15% Boss Shield Damage)" },
      "coop_role_task": "Decrypts locked Architect Terminals, dispels Illusion Fog, and breaks Boss Firewall Shields.",
      "character_design_2d": {
        "sprite_sheet": "res://assets/sprites/heroes/vespera_sheet.png",
        "frame_size": [64, 64],
        "silhouette": "Regal hooded deep-violet gown with star-chart hem, orbiting brass astrolabe, and floating open grimoire",
        "palette": { "robe": "#3b155e", "lining": "#1e1b4b", "accent_glow": "#f2d99d", "hair": "#a78bfa" },
        "weapons": "Codex of Stars Floating Grimoire & Brass Astrolabe",
        "animations": ["idle", "run", "cast", "parry", "dodge", "skill", "ult", "hurt", "downed"]
      },
      "voice_pack": {
        "profile": "Poised, sharp, aristocratic alto",
        "bus": "HeroVoice",
        "cues": {
          "attack": ["res://assets/audio/voices/vespera/atk_01.ogg", "res://assets/audio/voices/vespera/atk_02.ogg"],
          "parry": "res://assets/audio/voices/vespera/parry.ogg",
          "skill": "res://assets/audio/voices/vespera/skill_gravity.ogg",
          "ult": "res://assets/audio/voices/vespera/ult_starfall.ogg",
          "hurt": "res://assets/audio/voices/vespera/hurt.ogg"
        }
      }
    },
    {
      "id": "tinker",
      "name": "Tinker",
      "title": "Alchemical Artificer",
      "archetype": "Combat Crafter, Healer & Gadgeteer",
      "element": "volt",
      "skill_element": "pyre",
      "stats": { "hp": 180, "mp": 150, "atk": 27, "speed": 254, "poise_dmg": 18, "range": 350 },
      "skills": { "signature": "Nano-Mist & Overclock Flask", "ultimate": "Mecha-Frame MK-IV", "passive": "Bit-1 & Bit-2 Auto-Firing Drones" },
      "coop_role_task": "Deploys portable Warming Campfires, repairs Sky-Rails, and maintains Nano-Mist cleanse/heal zones.",
      "character_design_2d": {
        "sprite_sheet": "res://assets/sprites/heroes/tinker_sheet.png",
        "frame_size": [64, 64],
        "silhouette": "Compact gadget-heavy jacket with brass forehead goggles, glowing potion bandolier, and 2 floating sphere drones",
        "palette": { "jacket": "#8f3d14", "canvas": "#473d35", "accent_glow": "#84cc16", "hair": "#9a3412" },
        "weapons": "Omni-Rig Wrist Crossbow + Bit-1 & Bit-2 Orbiting Drones",
        "animations": ["idle", "run", "shoot", "throw_flask", "parry", "dodge", "mecha_ult", "hurt", "downed"]
      },
      "voice_pack": {
        "profile": "Energetic, fast-talking enthusiastic teen male",
        "bus": "HeroVoice",
        "cues": {
          "attack": ["res://assets/audio/voices/tinker/atk_01.ogg", "res://assets/audio/voices/tinker/atk_02.ogg"],
          "parry": "res://assets/audio/voices/tinker/parry.ogg",
          "skill": "res://assets/audio/voices/tinker/skill_flask.ogg",
          "ult": "res://assets/audio/voices/tinker/ult_mecha.ogg",
          "hurt": "res://assets/audio/voices/tinker/hurt.ogg"
        }
      }
    },
    {
      "id": "nyx",
      "name": "Nyx",
      "title": "Phantom Striker",
      "archetype": "Stealth Assassin & Debuffer",
      "element": "pyre",
      "skill_element": "astral",
      "stats": { "hp": 170, "mp": 125, "atk": 38, "speed": 294, "poise_dmg": 22, "range": 90 },
      "skills": { "signature": "Chain Grapple", "ultimate": "Crimson Execution", "passive": "Shadow Veil (Dodge grants guaranteed Crit)" },
      "coop_role_task": "Stealths past alarm gates to pull rear levers & marks bosses with Crimson Mark (+35% party damage).",
      "character_design_2d": {
        "sprite_sheet": "res://assets/sprites/heroes/nyx_sheet.png",
        "frame_size": [64, 64],
        "silhouette": "Sleek obsidian shinobi bodysuit, crimson flowing scarf dissolving into shadow smoke, heterochromatic eyes",
        "palette": { "suit": "#111115", "scarf": "#dc2626", "accent_glow": "#fef08a", "hair": "#09090b" },
        "weapons": "Whisper & Fang — twin curved kunai on retractable shadow chains",
        "animations": ["idle", "run", "attack_1", "attack_2", "parry", "shadow_dash", "skill", "ult", "hurt", "downed"]
      },
      "voice_pack": {
        "profile": "Cool, razor-sharp, deadpan contralto",
        "bus": "HeroVoice",
        "cues": {
          "attack": ["res://assets/audio/voices/nyx/atk_01.ogg", "res://assets/audio/voices/nyx/atk_02.ogg"],
          "parry": "res://assets/audio/voices/nyx/parry.ogg",
          "skill": "res://assets/audio/voices/nyx/skill_grapple.ogg",
          "ult": "res://assets/audio/voices/nyx/ult_crimson.ogg",
          "hurt": "res://assets/audio/voices/nyx/hurt.ogg"
        }
      }
    }
  ],
  "npcs_and_villains": {
    "npcs": [
      { "id": "npc_veyra", "name": "Elder Veyra", "role": "Keeper of Oakhaven", "design": "Weathered green-gold robes, gnarled wooden staff, silver beard/braids", "voice_bus": "NPCVoice", "cue": "res://assets/audio/voices/npcs/veyra_greet.ogg" },
      { "id": "npc_kael", "name": "Forge-Master Kael", "role": "Runesmith (+0 to +10)", "design": "Broad dwarven blacksmith, mechanical iron arm, heavy forge hammer", "voice_bus": "NPCVoice", "cue": "res://assets/audio/voices/npcs/kael_forge.ogg" },
      { "id": "npc_saria", "name": "Priestess Saria", "role": "Soul Fracture Healer", "design": "Ivory-and-gold hooded vestments carrying a warm brass sanctuary lantern", "voice_bus": "NPCVoice", "cue": "res://assets/audio/voices/npcs/saria_bless.ogg" },
      { "id": "npc_aura", "name": "Alchemist Aura", "role": "Tonic & Flask Vendor", "design": "Starlight cloak with orbiting luminous green and violet potion vials", "voice_bus": "NPCVoice", "cue": "res://assets/audio/voices/npcs/aura_shop.ogg" }
    ],
    "side_villains": [
      { "id": "vil_vane", "name": "Crimson PK Vane", "realm": "cinderfall_wastes", "design": "Crimson-and-black duster coat, glowing blood-red kendo odachi", "hp": 1400, "telegraph": "amber_parryable" },
      { "id": "vil_ember_sentinel", "name": "Ember Sentinel", "realm": "cinderfall_wastes", "design": "Charred obsidian plate armor leaking lava cracks, dual magma greatswords", "hp": 1150, "telegraph": "crimson_unparryable" },
      { "id": "vil_corrupted_alchemist", "name": "Corrupted Alchemist", "realm": "whispering_canopy", "design": "Tattered plague-doctor coat and crow mask tossing violet blight flasks", "hp": 880, "telegraph": "amber_parryable" },
      { "id": "vil_shadow_stalker", "name": "Shadow-Stalker", "realm": "whispering_canopy", "design": "Ink-smoke shinobi silhouette dual-wielding cursed daggers", "hp": 760, "telegraph": "amber_parryable" }
    ],
    "realm_wardens": [
      { "id": "boss_sylvanus", "name": "Sylvanus, Root-Bound Colossus", "realm": "verdant_reach", "hp": 2200, "poise": 200, "weakness": "pyre", "design": "Towering stag-horned stone golem wrapped in glowing violet corrupted vines", "voice_bus": "BossGothic", "roar": "res://assets/audio/voices/bosses/sylvanus_roar.ogg" },
      { "id": "boss_oberon", "name": "Oberon, The Hollow Monarch", "realm": "whispering_canopy", "hp": 3100, "poise": 240, "weakness": "astral", "design": "Crowned fae duelist splitting into four twilight mirror illusions", "voice_bus": "BossGothic", "roar": "res://assets/audio/voices/bosses/oberon_laugh.ogg" },
      { "id": "boss_ignis_valkyrie", "name": "Ignis-Valkyrie, Ash-Winged Seraph", "realm": "cinderfall_wastes", "hp": 4200, "poise": 280, "weakness": "tide", "design": "Blazing ash-winged valkyrie wielding twin magma spears", "voice_bus": "BossGothic", "roar": "res://assets/audio/voices/bosses/valkyrie_intro.ogg" },
      { "id": "boss_charybdis", "name": "Charybdis, Abyssal Leviathan", "realm": "sunken_sanctum", "hp": 5200, "poise": 340, "weakness": "volt", "design": "Colossal bioluminescent deep-sea dragon serpent", "voice_bus": "BossGothic", "roar": "res://assets/audio/voices/bosses/charybdis_roar.ogg" },
      { "id": "boss_fenrir_zero", "name": "Fenrir-Zero, Cryo-Construct", "realm": "frostpeak_citadel", "hp": 6400, "poise": 400, "weakness": "pyre", "design": "Cybernetic glacier wolf guarding the buried data-center archive", "voice_bus": "BossGothic", "roar": "res://assets/audio/voices/bosses/fenrir_howl.ogg" },
      { "id": "boss_chronos_prime", "name": "Chronos-Prime, Grand Architect", "realm": "clockwork_gearhart", "hp": 7600, "poise": 460, "weakness": "volt", "design": "Massive brass clockwork colossus with spinning gears across its shoulders", "voice_bus": "BossGothic", "roar": "res://assets/audio/voices/bosses/chronos_bell.ogg" },
      { "id": "boss_aurelia", "name": "Aurelia, The Corrupted Sovereign", "realm": "aether_spire", "hp": 11500, "poise": 600, "weakness": "astral", "design": "Armored golden-and-obsidian sovereign wielding a radiant eclipse claymore", "voice_bus": "BossHologram", "roar": "res://assets/audio/voices/bosses/aurelia_intro.ogg" }
    ]
  },
  "real_human_voice_sources": {
    "policy": "100% Real Human Voice Actors & Public-Domain / CC0 Audio (Zero AI TTS)",
    "godot_audio_buses": {
      "HeroVoice": { "eq_presence_3khz_db": 3.5, "compressor_threshold_db": -16, "reverb_wet": 0.08 },
      "NPCVoice": { "eq_warmth_200hz_db": 2.0, "reverb_wet": 0.14 },
      "BossGothic": { "pitch_scale": 0.90, "low_shelf_db": 4.0, "reverb_wet": 0.38 },
      "BossHologram": { "bandpass_hz": 1800, "delay_ms": 140, "reverb_wet": 0.42 }
    },
    "free_download_hubs": [
      { "source": "OpenGameArt.org (CC0 / CC-BY Voice Acting)", "url": "https://opengameart.org/art-search-advanced?field_art_type_tid[]=13", "use_for": "Instant real human attack grunts, hurt cries, and RPG NPC barks" },
      { "source": "Freesound.org (Filter: Creative Commons 0)", "url": "https://freesound.org/", "use_for": "Warrior shouts, heavy armor clangs, gothic cathedral bells, sword parries" },
      { "source": "itch.io Free Voice Asset Packs", "url": "https://itch.io/game-assets/free/tag-voice", "use_for": "Indie anime-style combat shout starter packs" },
      { "source": "Internet Archive (Public Domain Classic Adventure/Fantasy Films)", "url": "https://archive.org/details/feature_films", "use_for": "Dramatic vintage royal/villain monologues and crowd ambiance" },
      { "source": "Casting Call Club (Free Volunteer Anime Dub VAs)", "url": "https://www.castingcall.club/", "use_for": "Custom real-human English anime dub lines for all 6 Starfall heroes" }
    ]
  }
}