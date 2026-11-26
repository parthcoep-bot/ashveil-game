{
  "meta": {
    "dataset": "Aetheria: Shattered Spire — Walled Zones, Roads & Storyline",
    "version": "1.0.0",
    "designInspiration": "Swordigo (interconnected corridors, chests, secret walls) + Blasphemous (gothic stone walls, iron gates, shrines, tragic lore)",
    "tileSize": 64
  },
  "roadStyles": {
    "cobblestone": { "base": "#3b352d", "border": "#1a1612", "pebble": "#544c40", "torchSpacing": 280 },
    "mossy_flagstone": { "base": "#2b3329", "border": "#121711", "pebble": "#445240", "torchSpacing": 320 },
    "obsidian_causeway": { "base": "#241918", "border": "#0f0908", "pebble": "#4a2720", "torchSpacing": 240 },
    "cathedral_carpet": { "base": "#4a1216", "border": "#c8a45d", "pebble": "#6b1b20", "torchSpacing": 220 }
  },
  "wallStyles": {
    "stone_wall": { "top": "#3d362f", "front": "#211d19", "trim": "#594e43", "heightPx": 48, "destructible": false },
    "mossy_ruin_wall": { "top": "#2f3b2e", "front": "#1a2119", "trim": "#4b5e46", "heightPx": 52, "destructible": false },
    "iron_gate": { "top": "#2c2a29", "front": "#141211", "trim": "#c8a45d", "heightPx": 56, "destructible": false, "isGate": true },
    "breakable_wall": { "top": "#4a3e35", "front": "#2b221c", "trim": "#d97706", "heightPx": 48, "destructible": true }
  },
  "zones": [
    {
      "id": "zone_01_oakhaven_courtyard",
      "realmId": "verdant_reach",
      "name": "Oakhaven Bastion — The Weeping Courtyard",
      "bounds": { "x": 0, "y": 0, "w": 2400, "h": 1800 },
      "spawn": { "x": 420, "y": 900 },
      "roads": [
        {
          "id": "road_oakhaven_main",
          "style": "cobblestone",
          "width": 160,
          "points": [[240, 900], [1150, 900], [2380, 900]]
        },
        {
          "id": "road_shrine_plaza",
          "style": "mossy_flagstone",
          "width": 140,
          "points": [[1150, 900], [1150, 420]]
        }
      ],
      "walls": [
        { "id": "w_oh_north", "x": 0, "y": 0, "w": 2400, "h": 140, "style": "stone_wall" },
        { "id": "w_oh_south", "x": 0, "y": 1660, "w": 2400, "h": 140, "style": "stone_wall" },
        { "id": "w_oh_west", "x": 0, "y": 140, "w": 140, "h": 1520, "style": "stone_wall" },
        { "id": "w_oh_east_top", "x": 2260, "y": 140, "w": 140, "h": 620, "style": "stone_wall" },
        { "id": "w_oh_east_bot", "x": 2260, "y": 1040, "w": 140, "h": 620, "style": "stone_wall" },
        { "id": "w_oh_courtyard_left", "x": 720, "y": 460, "w": 240, "h": 120, "style": "mossy_ruin_wall" },
        { "id": "w_oh_courtyard_right", "x": 1440, "y": 460, "w": 240, "h": 120, "style": "mossy_ruin_wall" },
        { "id": "w_oh_secret_alcove", "x": 640, "y": 1340, "w": 180, "h": 90, "style": "breakable_wall", "hint": "Cracked masonry — smash with heavy attack or Bram's Slam" }
      ],
      "interactables": [
        { "id": "shrine_oakhaven", "type": "shrine", "x": 1150, "y": 360, "label": "Prie-Dieu of Oakhaven" },
        { "id": "npc_elder_veyra", "type": "npc", "x": 980, "y": 780, "name": "Elder Veyra", "storyEvent": "evt_02_veyra_warning" },
        { "id": "chest_starter_relic", "type": "chest", "x": 730, "y": 1520, "reward": "Bead of Quiet Riposte (+60ms Parry Window)" },
        { "id": "gate_oakhaven_east", "type": "iron_gate", "x": 2260, "y": 760, "w": 90, "h": 280, "lockedBy": "evt_02_veyra_warning", "label": "Eastern Pilgrimage Gate" }
      ],
      "storyTriggers": [
        { "id": "trg_01_awakening", "x": 520, "y": 900, "r": 160, "eventId": "evt_01_bell_of_silence", "once": true },
        { "id": "trg_02_east_gate", "x": 2120, "y": 900, "r": 150, "eventId": "evt_03_pilgrimage_begins", "once": true }
      ]
    },
    {
      "id": "zone_02_pilgrims_road",
      "realmId": "verdant_reach",
      "name": "The Pilgrim's Causeway & Sunken Bridge",
      "bounds": { "x": 2400, "y": 0, "w": 2800, "h": 1800 },
      "roads": [
        {
          "id": "road_pilgrim_main",
          "style": "mossy_flagstone",
          "width": 170,
          "points": [[2400, 900], [3200, 900], [3600, 620], [4400, 620], [5180, 900]]
        },
        {
          "id": "road_crypt_detour",
          "style": "cobblestone",
          "width": 120,
          "points": [[3200, 900], [3200, 1460], [4100, 1460]]
        }
      ],
      "walls": [
        { "id": "w_pr_north", "x": 2400, "y": 0, "w": 2800, "h": 140, "style": "mossy_ruin_wall" },
        { "id": "w_pr_south", "x": 2400, "y": 1660, "w": 2800, "h": 140, "style": "mossy_ruin_wall" },
        { "id": "w_pr_chasm_mid", "x": 3480, "y": 920, "w": 680, "h": 340, "style": "stone_wall" },
        { "id": "w_pr_ruin_barricade", "x": 4520, "y": 140, "w": 160, "h": 340, "style": "mossy_ruin_wall" },
        { "id": "w_pr_ruin_barricade_b", "x": 4520, "y": 1080, "w": 160, "h": 580, "style": "mossy_ruin_wall" },
        { "id": "w_pr_shortcut_wall", "x": 4160, "y": 1340, "w": 110, "h": 240, "style": "breakable_wall", "hint": "Secret passage to the Lever Chamber" }
      ],
      "interactables": [
        { "id": "lever_sanctum_bridge", "type": "lever", "x": 4360, "y": 1460, "unlocks": "gate_sanctum_entrance", "label": "Pull Ancient Portcullis Lever" },
        { "id": "tablet_aurelia_01", "type": "lore_tablet", "x": 3880, "y": 460, "storyEvent": "evt_04_architect_tablet" },
        { "id": "chest_pilgrim_gold", "type": "chest", "x": 2860, "y": 320, "reward": "Aether Shard x4 + Cooling Tonic" },
        { "id": "gate_sanctum_entrance", "type": "iron_gate", "x": 5060, "y": 720, "w": 100, "h": 340, "lockedBy": "lever_sanctum_bridge", "label": "Portcullis of the Root-Bound Sanctum" }
      ],
      "enemyEncounters": [
        { "x": 3000, "y": 880, "mobs": ["mob_alpha_wolf", "mob_alpha_wolf", "mob_alpha_wolf"] },
        { "x": 3950, "y": 620, "mobs": ["mob_ruins_golem", "mob_alpha_wolf"] },
        { "x": 3700, "y": 1460, "mobs": ["mob_crimson_raider", "mob_alpha_wolf"] }
      ],
      "storyTriggers": [
        { "id": "trg_03_ambush", "x": 3550, "y": 640, "r": 180, "eventId": "evt_05_crimson_vow_scouts", "once": true }
      ]
    },
    {
      "id": "zone_03_ancient_sanctum",
      "realmId": "verdant_reach",
      "name": "The Ancient Sanctum — Coliseum of Roots",
      "bounds": { "x": 5200, "y": 0, "w": 2200, "h": 1800 },
      "roads": [
        {
          "id": "road_sanctum_carpet",
          "style": "cathedral_carpet",
          "width": 180,
          "points": [[5200, 900], [6300, 900]]
        }
      ],
      "walls": [
        { "id": "w_as_north", "x": 5200, "y": 0, "w": 2200, "h": 160, "style": "stone_wall" },
        { "id": "w_as_south", "x": 5200, "y": 1640, "w": 2200, "h": 160, "style": "stone_wall" },
        { "id": "w_as_east", "x": 7240, "y": 160, "w": 160, "h": 1480, "style": "stone_wall" },
        { "id": "w_as_pillar_1", "x": 5840, "y": 440, "w": 110, "h": 110, "style": "mossy_ruin_wall" },
        { "id": "w_as_pillar_2", "x": 6720, "y": 440, "w": 110, "h": 110, "style": "mossy_ruin_wall" },
        { "id": "w_as_pillar_3", "x": 5840, "y": 1240, "w": 110, "h": 110, "style": "mossy_ruin_wall" },
        { "id": "w_as_pillar_4", "x": 6720, "y": 1240, "w": 110, "h": 110, "style": "mossy_ruin_wall" }
      ],
      "interactables": [
        { "id": "shrine_sanctum_victory", "type": "shrine", "x": 6980, "y": 900, "label": "Altar of the First Seal (Unlocks after Sylvanus)" },
        { "id": "portal_to_canopy", "type": "realm_portal", "x": 7120, "y": 900, "toRealm": "whispering_canopy", "requires": "boss_sylvanus" }
      ],
      "bossArena": {
        "bossId": "boss_sylvanus",
        "name": "SYLVANUS, THE ROOT-BOUND COLOSSUS",
        "spawn": { "x": 6420, "y": 900 },
        "lockGateOnEntry": true
      },
      "storyTriggers": [
        { "id": "trg_04_boss_intro", "x": 5650, "y": 900, "r": 220, "eventId": "evt_06_sylvanus_awakens", "once": true }
      ]
    }
  ],
  "storyline": {
    "title": "THE COVENANT OF THE SEVENTH BELL",
    "premise": "When a solar flare severed Aetheria from the real world, its sentient Architect—Aurelia—did not simply trap ten thousand players. She turned the Spire into a Gothic Trial of Penance: every death fractures a piece of a player's real-world memory, and only those who walk the Seven Walled Pilgrimages and shatter the Seven Wardens can ring the Seventh Bell and reclaim their souls.",
    "events": {
      "evt_01_bell_of_silence": {
        "arcCard": { "arc": "CHAPTER I — OAKHAVEN", "title": "THE BELL THAT NEVER STOPPED RINGING" },
        "cameraPanTo": { "x": 1150, "y": 360, "durationMs": 1400 },
        "lines": [
          { "speaker": "Kaelen", "role": "Spatial Duelist", "text": "The logout icon is gone... and look at the stone walls around Oakhaven. Those iron gates weren't here during the closed beta." },
          { "speaker": "Vespera", "role": "Astral Decoder", "text": "Someone rewrote the world's geometry into a closed pilgrimage. Every road leads east—toward the First Seal." },
          { "speaker": "Bram", "role": "Runic Bastion", "text": "Then we don't sit here waiting to lose our minds. Speak to Elder Veyra by the courtyard road, check your gear, and move as a unit." }
        ]
      },
      "evt_02_veyra_warning": {
        "unlocksGate": "gate_oakhaven_east",
        "lines": [
          { "speaker": "Elder Veyra", "role": "Keeper of Oakhaven", "text": "Listen well, children of Starfall. Beyond this Eastern Gate lies the Pilgrim's Causeway. The iron portcullis to Sylvanus's Coliseum has been sealed from the lower ruins." },
          { "speaker": "Elder Veyra", "role": "Keeper of Oakhaven", "text": "Follow the cobbled road south into the ruined cellar, shatter the cracked masonry, and pull the portcullis lever. Beware—wolves are not the only predators hunting the roads." },
          { "speaker": "Nyx", "role": "Phantom Striker", "text": "Crimson Vow. I spotted their scouts watching the bridge. Let's open the gate." }
        ]
      },
      "evt_03_pilgrimage_begins": {
        "toast": "Zone Entered: The Pilgrim's Causeway — Follow the lanterns east or explore south for the Portcullis Lever."
      },
      "evt_04_architect_tablet": {
        "lines": [
          { "speaker": "Architect Log #000", "role": "Carved in Gold", "text": "'In the glass world above, their spirits rusted. Here, behind stone walls and iron gates, only will survives. Break the Seven Wardens, or become statues in my garden. — Aurelia.'" },
          { "speaker": "Vespera", "role": "Astral Decoder", "text": "My sister's voice... it's unmistakable. She thinks she's saving us by locking us in here." }
        ]
      },
      "evt_05_crimson_vow_scouts": {
        "lines": [
          { "speaker": "Crimson Vow Scout", "role": "PK Guild Vanguard", "text": "Halt! By decree of Captain Vane, this causeway is Crimson Vow territory. Drop your Soul Cores—or lose a piece of your memory right here on the stones!" },
          { "speaker": "Sylphie", "role": "Sky-Strider", "text": "Yeah, hard pass. Kaelen, Bram—teach them why you don't block a road in front of Guild Starfall!" }
        ]
      },
      "evt_06_sylvanus_awakens": {
        "arcCard": { "arc": "WARDEN OF THE FIRST SEAL", "title": "SYLVANUS, THE ROOT-BOUND COLOSSUS" },
        "cameraPanTo": { "x": 6420, "y": 900, "durationMs": 1600 },
        "lines": [
          { "speaker": "Tinker", "role": "Alchemical Artificer", "text": "Whoa—the portcullis just slammed shut behind us! That stag's stone armor is woven with corrupted roots—hit it with Pyre and watch for its Amber parry flashes!" },
          { "speaker": "Kaelen", "role": "Spatial Duelist", "text": "Everyone, stay sharp! Break the First Seal and open the road to the Whispering Canopy!" }
        ]
      }
    }
  }
}