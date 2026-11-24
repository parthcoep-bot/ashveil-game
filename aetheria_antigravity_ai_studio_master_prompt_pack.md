# Aetheria: Shattered Spire — Master Prompt Pack (5–10 Hour Open-World + Blasphemous Combat)

Use these prompts in order inside **Google Antigravity** (for code architecture, engine systems, and refactoring) and **Google AI Studio** (for generating massive JSON content databases, lore, quests, and art assets).

---

## Recommended Build Order
1. **Prompt 1** → Refactor into a modular TypeScript + Vite engine with a **Chunk-Streaming 24,000×24,000 Open World**.
2. **Prompt 2** → Generate the **7 Realms, 14 Sub-Dungeons, and Metroidvania Shortcuts** (5–10 hours of exploration).
3. **Prompt 3** → Upgrade combat to **Blasphemous-Style Action** (Parry/Riposte, Poise, Hitstop, Executions, Stamina).
4. **Prompt 4** → Build the **Data-Driven Story, Quest & Cutscene Engine** + generate 40+ quests in AI Studio.
5. **Prompt 5** → Upgrade **Bosses & Enemy AI** with parryable/unparryable telegraphs and multi-phase mechanics.
6. **Prompt 6** → Upgrade **2.5D Dark-Anime Visuals, Dynamic Lighting & Sprite Pipelines**.
7. **Prompt 7** → Add **True Offline Same-Wi-Fi LAN Multiplayer (Node.js + Socket.io) & Save System**.

---

## PHASE 1: Massive Open-World Map Engine (5–10 Hours of Exploration)

### Prompt 1A — Streaming Chunk-Based World Engine *(Paste into Google Antigravity)*
> **Prompt:**
> Refactor `aetheria_shattered_spire.html` into a modular Vite + TypeScript project (`src/engine/`, `src/world/`, `src/combat/`, `src/story/`, `src/net/`).
>
> Replace the single 5400px canvas arena with a **Chunk-Streaming Open-World Engine** capable of running a **24,000 × 24,000 pixel world** at 60 FPS on both laptops and mobile devices:
> - Divide the world into `1024 × 1024` pixel chunks (`32 × 32` tiles per chunk, `32px` tile size).
> - Only simulate, collide, and render the `3 × 3` grid of active chunks around each connected player (spatial hashing + frustum culling).
> - Support 4 tile layers: `ground`, `decor` (grass, ruins, glowing spores, brass gears), `collision` (cliffs, walls, rivers, destructible illusory walls), and `foreground` (tree canopies, hanging chains, mist overlays for 2.5D depth).
> - Add **Fast-Travel Aether Resonance Shrines** (21 shrines total—3 per Realm) that unlock when touched, allowing players to warp across the massive map from the World Atlas (`M`).
> - Include a **Fog-of-War World Map** that reveals regions as players explore them, tracking discovered shrines, secret doors, bosses, and active quests.

### Prompt 1B — 7 Realms, Towns, Sub-Dungeons & Metroidvania Shortcuts *(Paste into Google Antigravity)*
> **Prompt:**
> Create a hybrid procedural + handcrafted map generator (`src/world/WorldGenerator.ts`) using a deterministic seed so all 6 multiplayer clients generate the exact same 24,000 × 24,000 world without downloading giant map files.
>
> Build all **7 Realms** from *Aetheria: Shattered Spire*, each spanning roughly `6000 × 6000` pixels with distinct sub-zones, towns, and environmental hazards:
> 1. **Verdant Reach (Lvl 1–15):** Oakhaven Hub Town (NPCs, Blacksmith, Quest Board), Emerald Ridge, Whispering Ruins, *Sub-Dungeon 1: The Sunken Aqueduct*, *Sub-Dungeon 2: Temple of the First Gale*, and the Ancient Sanctum (Sylvanus).
> 2. **Whispering Canopy (Lvl 16–30):** Bioluminescent Twilight Jungle, Rope-Bridge Village, Illusion Fog Maze (spawns shadow doppelgängers unless Vespera's Astral Sight or a Lantern Relic is active), and Oberon's Hollow Court.
> 3. **Cinderfall Wastes (Lvl 31–45):** Obsidian Canyons, Magma Rivers, *Ignis Forge* underground dwarven city, Crimson Vow PK Outpost, Heatstroke environmental meter (countered by Tide cores or cooling tonics), and Ignis-Valkyrie's Crater.
> 4. **Sunken Sanctum of Thalassa (Lvl 46–60):** Floating Ocean Dome, Coral Forests, Sunken Galleons, Nerida Civil War encampments, Volt-charged Coral Pillars, and Charybdis's Abyss.
> 5. **Frostpeak Citadel (Lvl 61–75):** Razor Glaciers, Blizzard visibility & Hypothermia gauge (warm up at campfires/Pyre skills), Buried Data-Center Ruins, and Fenrir-Zero's Vault.
> 6. **Clockwork Metropolis of Gearhart (Lvl 76–90):** Interlocking moving brass gear platforms, Airship Docks, Steam Factories, and Chronos-Prime's Belfry.
> 7. **The Aether Spire (Lvl 91–100 Endgame):** Multi-floor vertical gauntlet inside the spire leading to Aurelia, The Corrupted Sovereign.
>
> **Open-World Metroidvania Twist:** Add **one-way locked shortcut gates**, **breakable cracked walls** (broken by Terra/heavy attacks), and **elemental roadblocks** (ice walls melted by Pyre, wind chasms crossed by Gale) so exploring loops back to earlier Shrines just like *Blasphemous* and *Elden Ring*.

---

## PHASE 2: *Blasphemous*-Style Visceral Action Combat (With Open-World RPG Twist)

### Prompt 2A — Parry, Riposte, Poise, Hitstop & Brutal Executions *(Paste into Google Antigravity)*
> **Prompt:**
> Overhaul `src/combat/` to feel as heavy, deliberate, and rewarding as **Blasphemous**, blended with fast anime co-op RPG flair:
> 1. **Crisp Parry & Riposte (`RMB` / Dedicated Mobile Parry Button):**
>    - Pressing Parry opens a `0.20s` deflect window (`0.45s` recovery if missed).
>    - **Enemy Attack Telegraphs:** Normal attacks flash **Amber/Gold** (parryable). Heavy/boss slams flash **Crimson** (unparryable—must Dodge/Dash with i-frames).
>    - **Perfect Parry Feedback:** Triggers a `90ms` hitstop freeze-frame, metallic chime, white-gold flash ring, slight camera zoom-in, and opens a `1.2s` **Riposte Counter** window dealing `2.8×` damage.
> 2. **Poise / Stagger Gauge & Brutal Executions:**
>    - Every enemy and mini-boss has a visible **Poise Bar** beneath their HP. Heavy attacks, parries, and Terra/Bram skills shatter Poise.
>    - When an enemy is staggered or below `15% HP`, an **[F / EXECUTE]** prompt appears. Triggering it plays a fast, invulnerable **Anime-Gothic Execution animation** (slash flurry / spear impale / astral shatter) that restores `15% HP`, `25% Aether`, and grants bonus Soul Tears.
> 3. **Weighty 3-Hit Combo & Directional Dodge:**
>    - Replace spam-clicking with a rhythmic **3-hit melee/ranged combo** (Light → Light → Heavy Finisher) with brief input buffering (`150ms`) and forward step momentum.
>    - Add a **Stamina Bar** (fast regeneration) so players balance dodging, parrying, and combos.
> 4. **Keep the RPG Twist:** Integrate this with the **6-Bar Soul Fracture System** (dying leaves a **Guilt/Fracture Remnant** at your death spot—just like *Blasphemous* Guilt Fragments—returning to touch it or using an Aether Tear restores your Max HP and corrupted skill slot!).

### Prompt 2B — Equippable 3-Slot Soul Cores, Relics & Weapons *(Paste into Google Antigravity)*
> **Prompt:**
> Implement a full **RPG Equipment & Build System** (`src/rpg/Inventory.ts` + UI modal on `I` / Bag button):
> - **3-Slot Elemental Soul Cores:** Players collect Soul Cores (`Gale`, `Pyre`, `Tide`, `Terra`, `Volt`, `Astral`) from bosses and secret chests, and can equip up to 3 simultaneously to customize their combo element, parry counter-element, and **Link Art** synergies with co-op friends.
> - **Relics & Beads (Inspired by Blasphemous Rosary Beads):** Add 24 discoverable Relics hidden across the 7 realms (e.g., *Wider Parry Window*, *Fire Trail on Dodge*, *See Illusory Walls*, *Lifesteal on Execution*, *Faster Aether Regen*).
> - **Weapon Forging & Upgrades:** At Oakhaven and Ignis Forge blacksmiths, players spend materials dropped by monsters to upgrade weapons from `+0` to `+10`.

---

## PHASE 3: 5–10 Hour Story, Quests & Content Generation

### Prompt 3A — Story, Quest & Cutscene State Machine *(Paste into Google Antigravity)*
> **Prompt:**
> Build a data-driven **Narrative & Quest Engine** (`src/story/QuestEngine.ts`) that loads chapters, side quests, NPC schedules, and cutscenes from JSON files (`src/data/quests.json`, `src/data/dialogues.json`, `src/data/lore.json`):
> - **Main Storyline (Acts I–V, 25 Chapters):** Track active story objectives on a collapsible HUD tracker, trigger **Episodic Anime Title Cards** when entering new story beats, and spawn story-specific NPCs/ambushes (like the **Crimson Vow PK Guild** ambushing players in Cinderfall Wastes).
> - **6 Hero Personal Questlines:** Each of the 6 heroes (Kaelen's *Zero-Day Fragment*, Sylphie's *Neural Bridge*, Bram's *Oakhaven Rookies*, Vespera's *Sister Aurelia Logs*, Tinker's *Key of Unbinding*, Nyx's *Rival Vane*) has a 3-part personal quest chain that unlocks their **Awakened Ultimate**.
> - **Environmental Storytelling:** Place 35+ glowing **Architect Data Tablets** and **Campfire Skit** triggers at Shrines that unlock entries in the Codex and grant permanent minor stat bonuses.
> - **Dynamic Cutscene Director:** Allow JSON scripts to move the camera smoothly to landmarks/bosses, display expressive anime dialogue portraits, trigger screen shakes, and branch choices (e.g., spare or execute a Crimson Vow lieutenant).

### Prompt 3B — Generate 5–10 Hours of Story & Quest Data *(Paste into Google AI Studio)*
> **Prompt:**
> You are the Lead Narrative Designer for the 2D dark-anime open-world Action RPG **Aetheria: Shattered Spire** (combining *Elden Ring* open-world mystery, *Blasphemous* gothic weight, and *Sword Art Online* / *Genshin* party camaraderie).
>
> Generate a clean, valid JSON file (`quests_and_world_data.json`) designed to provide **5–10 hours of gameplay** across the 7 Realms:
> 1. **Main Story Chain (21 Major Quests across Acts I–V):** Each with `id`, `realm`, `title`, `objectives` (explore, collect, defeat, solve puzzle, talk), `dialogueScript` (with speaker hero/NPC and lines), and `rewards`.
> 2. **28 Side Quests & Secret Quests:** Include hidden puzzle quests, Crimson Vow bounty hunts, Nerida faction choices, and the 6 Hero Personal Quests.
> 3. **24 Collectible Relics & 18 Weapons:** With dark-anime lore descriptions, stats, and exact map locations/drop sources.
> 4. **20 Campfire Skits:** Funny, emotional, and lore-heavy party banter between Kaelen, Sylphie, Bram, Vespera, Tinker, and Nyx.
>
> Output strictly structured JSON that my TypeScript `QuestEngine` can import directly.

---

## PHASE 4: *Blasphemous*-Tier Bosses & Multi-Phase Encounters

### Prompt 4 — Boss AI State Machine & Arena Mechanics *(Paste into Google Antigravity)*
> **Prompt:**
> Upgrade all 7 Realm Wardens and 7 Mini-Bosses into dedicated **Behavior-Tree Boss Classes** (`src/combat/bosses/`) with distinct attack patterns, parryable vs. crimson unparryable telegraphs, and arena mechanics:
> - **Sylvanus (Verdant Reach):** Starts with 80% Vine Armor; players must apply **Pyre** or ignite arena oil braziers to expose its glowing Astral Core. Sweeping antler strikes are **parryable**.
> - **Oberon (Whispering Canopy):** Splits into 4 elemental illusions in Phase 2; only the real Oberon casts a shadow (or glows under Astral attacks).
> - **Ignis-Valkyrie (Cinderfall Wastes):** High-speed aerial dive-bombs (unparryable crimson lanes) countered by Bram's Aegis Bastion or Sylphie's Vortex Snare to slam her to the ground for a 4-second riposte window.
> - **Charybdis (Sunken Sanctum):** Summons pulling whirlpools; players lure its charge into **Volt-charged Coral Pillars** to electrocute and stagger it.
> - **Fenrir-Zero (Frostpeak Citadel):** Cybernetic ice-wolf with 3-hit claw combos (all 3 parryable in sequence for a massive stagger break) and freezing laser sweeps.
> - **Chronos-Prime (Gearhart):** Every 45 seconds begins a **Time Rewind** cast that heals 25% HP unless the party destroys 4 rotating Temporal Anchors around the clockwork arena.
> - **Aurelia, The Corrupted Sovereign (Final Boss):** 3-Phase epic fight—Phase 1 (Golden Duelist), Phase 2 (Shattered Sky Mirrors & Bullet-Hell), Phase 3 (Synchronized Link Art Clash to break the Seventh Seal).

---

## PHASE 5: Visuals, 2.5D Dark-Anime Shaders & Art Pipeline

### Prompt 5A — 2.5D Painterly/Pixel Renderer & Dynamic Lighting *(Paste into Google Antigravity)*
> **Prompt:**
> Upgrade `src/engine/Renderer.ts` to support a rich **2.5D Dark-Anime Gothic Aesthetic** (blending *Blasphemous* atmosphere with vibrant anime skills):
> - **Animated Multi-Part Sprites / Sprite Sheets:** Add a `SpriteAnimator` class supporting `idle`, `run`, `combo1`, `combo2`, `combo3`, `parry`, `dodge`, `hurt`, and `execute` animations, with a fallback procedural layered anime character renderer until custom PNG sprite sheets are dropped into `/public/sprites/`.
> - **Dynamic 2D Lighting & Bloom Layer:** Use an offscreen multiply/screen lighting canvas so torches, Aether Shrines, bioluminescent mushrooms in Whispering Canopy, magma rivers in Cinderfall, and glowing anime weapon trails cast real colored light onto the environment.
> - **Combat Juice:** Add directional slash-arc ribbon trails, lingering scorch/frost decals on the ground, chromatic aberration pulse during Perfect Parries & Sakuga Link Arts, and weather systems (falling petals in Verdant, ash embers in Cinderfall, blizzard snow in Frostpeak).

### Prompt 5B — Sprite & Tileset Generation Prompts *(Use in Google AI Studio / Nano Banana)*
> **Hero Sprite Sheet Prompt:**
> *"2D top-down/2.5D action RPG pixel-painterly sprite sheet for anime character Kaelen (midnight navy tattered trench coat, glowing cyan twin blades, spiky dark hair), dark gothic fantasy lighting inspired by Blasphemous and Granblue Fantasy, 4-direction walk cycle and 3-frame sword slash combo, clean transparent background, consistent proportions, game-ready asset."*
>
> **Realm Tileset Prompt:**
> *"Seamless 2D top-down RPG tileset (32x32 grid) for 'Whispering Canopy', a bioluminescent dark-fantasy twilight jungle with glowing cyan and violet mushrooms, mossy ancient marble ruins, dark stone paths, and hanging vines. High-detail gothic anime painterly style, top-down 3/4 perspective, clean edges for tilemap engine."*

---

## PHASE 6: True Offline Same-Wi-Fi LAN Multiplayer & Save System

### Prompt 6 — Offline Wi-Fi LAN Server + Persistent Saves *(Paste into Google Antigravity)*
> **Prompt:**
> Add a lightweight **Local Wi-Fi Multiplayer Server** (`server/lanServer.ts`) using **Node.js + Express + Socket.io** so 2–6 players on the same Wi-Fi router (laptops + phones) can play together with **zero internet required** and `<15ms` latency:
> - When the Host runs `npm run dev:lan`, print the local Wi-Fi URL (e.g., `http://192.168.1.15:3000`) and display a **scannable QR Code** right on the game's Host Lobby screen so friends on mobile phones can scan and join instantly in their browser.
> - Keep PeerJS as an automatic fallback when playing over the internet without a local server.
> - **Co-op Boss Scaling:** Dynamically scale Boss HP (`+45%` per extra player) and Poise (`+30%` per extra player) so 4–6 player raids stay challenging and exciting.
> - **Persistent Save System:** Auto-save character level, unlocked Shrines, inventory, Soul Cores, Relics, defeated Wardens, and active Story Chapter to `localStorage` (and optional JSON export/import file) every time a player rests at an Aether Shrine.