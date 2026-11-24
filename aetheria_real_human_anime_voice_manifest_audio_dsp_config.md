{
  "meta": {
    "dataset": "Aetheria: Shattered Spire — Real Human (Non-AI) Anime English Voice Manifest",
    "version": "1.0.0",
    "audioPolicy": "100% Real Human Voice Actors / CC0 & CC-BY Human Vocal Packs (Zero AI TTS)",
    "basePath": "/public/audio/voices/",
    "preferredFormat": ".ogg (fallback .mp3, 96kbps mono for fast mobile loading)"
  },
  "webAudioMasteringChains": {
    "hero_anime_punch": {
      "description": "Crisp broadcast anime-dub presence: subtle high-shelf boost + gentle compressor so battle shouts cut cleanly over music.",
      "highpassHz": 95,
      "presenceBoostDb": 3.5,
      "presenceFreqHz": 3200,
      "compressorThresholdDb": -16,
      "compressorRatio": 4.0,
      "reverbWet": 0.08
    },
    "boss_heavy_gothic": {
      "description": "Blasphemous-meets-anime cathedral weight: slight pitch drop (-8%), low-end warmth, and cavern reverb.",
      "playbackRate": 0.92,
      "lowShelfDb": 4.0,
      "lowShelfFreqHz": 180,
      "reverbWet": 0.34,
      "reverbDecaySec": 2.4
    },
    "spirit_or_hologram": {
      "description": "Used for Aurelia projections and Archive Echoes.",
      "bandpassFreqHz": 1800,
      "delaySec": 0.14,
      "delayFeedback": 0.25,
      "reverbWet": 0.40
    }
  },
  "heroes": {
    "kaelen": {
      "voiceProfile": "Sharp, determined young-adult male (Kirito / Ichigo anime protagonist energy)",
      "dspPreset": "hero_anime_punch",
      "cues": {
        "attack_grunts": ["kaelen/atk_01.ogg", "kaelen/atk_02.ogg", "kaelen/atk_03.ogg"],
        "perfect_parry": ["kaelen/parry_01.ogg", "kaelen/parry_02.ogg"],
        "skill_cast": "kaelen/skill_eclipse_sever.ogg",
        "ultimate": "kaelen/ult_horizon_fracture.ogg",
        "link_art_callout": "kaelen/link_now_together.ogg",
        "execute": "kaelen/exec_shatter.ogg",
        "hurt": ["kaelen/hurt_01.ogg", "kaelen/hurt_02.ogg"],
        "downed": "kaelen/downed_help.ogg",
        "revived": "kaelen/revived_thanks.ogg"
      },
      "voiceActorScriptLines": {
        "perfect_parry": "Too slow! — Read you like an open book!",
        "skill_cast": "Eclipse Sever!",
        "ultimate": "Split the sky—HORIZON FRACTURE!",
        "link_art_callout": "Resonance locked! Hit 'em with everything!"
      }
    },
    "sylphie": {
      "voiceProfile": "Bright, agile, confident young female (Sinon / Ganyu anime ranger energy)",
      "dspPreset": "hero_anime_punch",
      "cues": {
        "attack_grunts": ["sylphie/atk_01.ogg", "sylphie/atk_02.ogg", "sylphie/atk_03.ogg"],
        "perfect_parry": ["sylphie/parry_01.ogg"],
        "skill_cast": "sylphie/skill_gale_step.ogg",
        "ultimate": "sylphie/ult_feather_storm.ogg",
        "link_art_callout": "sylphie/link_watch_the_skies.ogg",
        "execute": "sylphie/exec_bullseye.ogg",
        "hurt": ["sylphie/hurt_01.ogg", "sylphie/hurt_02.ogg"],
        "downed": "sylphie/downed.ogg",
        "revived": "sylphie/revived.ogg"
      },
      "voiceActorScriptLines": {
        "perfect_parry": "Catch the wind!",
        "skill_cast": "Gale Step—taking the high ground!",
        "ultimate": "Skies, answer me! THOUSAND-FEATHER STORM!",
        "link_art_callout": "On my mark—ride the gale!"
      }
    },
    "bram": {
      "voiceProfile": "Deep, booming, warm protector baritone (All Might / Reinhardt / Braum energy)",
      "dspPreset": "hero_anime_punch",
      "cues": {
        "attack_grunts": ["bram/atk_01.ogg", "bram/atk_02.ogg", "bram/atk_03.ogg"],
        "perfect_parry": ["bram/parry_01.ogg", "bram/parry_02.ogg"],
        "skill_cast": "bram/skill_aegis_bastion.ogg",
        "ultimate": "bram/ult_titans_suplex.ogg",
        "link_art_callout": "bram/link_behind_me.ogg",
        "execute": "bram/exec_ground_breaker.ogg",
        "hurt": ["bram/hurt_01.ogg", "bram/hurt_02.ogg"],
        "downed": "bram/downed.ogg",
        "revived": "bram/revived.ogg"
      },
      "voiceActorScriptLines": {
        "perfect_parry": "Hah! Not an inch! — Break against my shield!",
        "skill_cast": "Get behind me—AEGIS BASTION!",
        "ultimate": "Stand firm! TITAN'S SUPLEX!",
        "link_art_callout": "I've got 'em pinned! Finish it!"
      }
    },
    "vespera": {
      "voiceProfile": "Poised, sharp, aristocratic alto (Mona / Weiss / Bayonetta anime mage energy)",
      "dspPreset": "hero_anime_punch",
      "cues": {
        "attack_grunts": ["vespera/atk_01.ogg", "vespera/atk_02.ogg"],
        "perfect_parry": ["vespera/parry_01.ogg"],
        "skill_cast": "vespera/skill_gravity_well.ogg",
        "ultimate": "vespera/ult_starfall.ogg",
        "link_art_callout": "vespera/link_kernel_override.ogg",
        "execute": "vespera/exec_erased.ogg",
        "hurt": ["vespera/hurt_01.ogg", "vespera/hurt_02.ogg"],
        "downed": "vespera/downed.ogg",
        "revived": "vespera/revived.ogg"
      },
      "voiceActorScriptLines": {
        "perfect_parry": "Predictable syntax.",
        "skill_cast": "Collapse—GRAVITY WELL!",
        "ultimate": "Heavens rewrite! STARFALL CATACLYSM!",
        "link_art_callout": "Shields decrypted—synchronize Link Art!"
      }
    },
    "tinker": {
      "voiceProfile": "High-energy, fast-talking enthusiastic teen male (Deku / Rocket / Bennett energy)",
      "dspPreset": "hero_anime_punch",
      "cues": {
        "attack_grunts": ["tinker/atk_01.ogg", "tinker/atk_02.ogg"],
        "perfect_parry": ["tinker/parry_01.ogg"],
        "skill_cast": "tinker/skill_overclock.ogg",
        "ultimate": "tinker/ult_mecha_frame.ogg",
        "link_art_callout": "tinker/link_boom_time.ogg",
        "execute": "tinker/exec_scrap_heap.ogg",
        "hurt": ["tinker/hurt_01.ogg", "tinker/hurt_02.ogg"],
        "downed": "tinker/downed.ogg",
        "revived": "tinker/revived.ogg"
      },
      "voiceActorScriptLines": {
        "perfect_parry": "Whoa—field-tested deflection!",
        "skill_cast": "Fire in the hole! Overclock Flask!",
        "ultimate": "Bit-1, Bit-2—DEPLOY MECHA-FRAME MARK FOUR!",
        "link_art_callout": "Element primed! Light it up!"
      }
    },
    "nyx": {
      "voiceProfile": "Cool, razor-sharp, deadpan contralto (Mikasa / Akame / Yoruichi energy)",
      "dspPreset": "hero_anime_punch",
      "cues": {
        "attack_grunts": ["nyx/atk_01.ogg", "nyx/atk_02.ogg", "nyx/atk_03.ogg"],
        "perfect_parry": ["nyx/parry_01.ogg"],
        "skill_cast": "nyx/skill_chain_grapple.ogg",
        "ultimate": "nyx/ult_crimson_execution.ogg",
        "link_art_callout": "nyx/link_target_marked.ogg",
        "execute": "nyx/exec_lights_out.ogg",
        "hurt": ["nyx/hurt_01.ogg", "nyx/hurt_02.ogg"],
        "downed": "nyx/downed.ogg",
        "revived": "nyx/revived.ogg"
      },
      "voiceActorScriptLines": {
        "perfect_parry": "Missed.",
        "skill_cast": "Nowhere to run.",
        "ultimate": "Fade to red—CRIMSON EXECUTION!",
        "link_art_callout": "Armor broken. End them."
      }
    }
  },
  "bossesAndNpcs": {
    "boss_sylvanus": { "dspPreset": "boss_heavy_gothic", "roar": "bosses/sylvanus_roar.ogg", "phase2": "bosses/sylvanus_phase2.ogg" },
    "boss_ignis_valkyrie": { "dspPreset": "boss_heavy_gothic", "intro": "bosses/valkyrie_intro.ogg", "dive": "bosses/valkyrie_burn.ogg" },
    "boss_chronos_prime": { "dspPreset": "boss_heavy_gothic", "rewind": "bosses/chronos_rewind.ogg" },
    "boss_aurelia": { "dspPreset": "spirit_or_hologram", "intro": "bosses/aurelia_welcome.ogg", "phase2": "bosses/aurelia_shatter.ogg", "defeat": "bosses/aurelia_free.ogg" },
    "npc_veyra": { "dspPreset": "hero_anime_punch", "greet": ["npcs/veyra_greet_01.ogg", "npcs/veyra_greet_02.ogg"] },
    "npc_kael_smith": { "dspPreset": "hero_anime_punch", "greet": ["npcs/kael_forge_01.ogg", "npcs/kael_upgrade.ogg"] }
  }
}