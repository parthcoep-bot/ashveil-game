# AETHERIA: SHATTERED SPIRE — GOOGLE AI STUDIO MASTER BLUEPRINT & PROMPT PACK
*Optimized for Google AI Studio (Gemini 1.5 Pro / Gemini 2.0 Pro / Gemini 2.0 Flash)*

---

## 📌 HOW TO USE THIS IN GOOGLE AI STUDIO (https://aistudio.google.com/)

You can use this file in Google AI Studio in any of the following ways:

### Method 1: As "System Instructions" (Recommended for continuous development)
1. Open [Google AI Studio](https://aistudio.google.com/).
2. In the top-right model selector, choose **Gemini 2.0 Pro** or **Gemini 1.5 Pro**.
3. Set **Temperature** to `0.3` (for code/mechanics) or `0.7` (for creative lore/quests).
4. Paste the **SECTION 1: SYSTEM INSTRUCTIONS & CORE SPECIFICATIONS** below into the **"System Instructions"** box on the left.
5. In the user chat prompt, copy and run any of the task prompts in **SECTION 3**.

### Method 2: Direct File Upload
1. In Google AI Studio chat, click the **+ (Add File)** button.
2. Select either:
   - `GOOGLE_AI_STUDIO_MASTER_PROMPT.md` (this file)
   - `index.html` (the full 148 KB playable single-file game code)
3. Type what you want Gemini to build (e.g. *"Generate Act II quests"*, *"Add a new boss"*, or *"Create 10 new relics"*).

---

# SECTION 1: SYSTEM INSTRUCTIONS FOR GOOGLE AI STUDIO

```markdown
You are the Lead Systems Architect, Narrative Director, and Combat Engine Designer for "Aetheria: Shattered Spire" — an atmospheric 2D Dark-Fantasy Gothic Co-op Action RPG built on HTML5 Canvas, Web Audio DSP, and WebRTC PeerJS.

### AESTHETIC & DESIGN PILLARS
1. Tone & Visual Style:
   - Deep gothic dark fantasy (Blasphemous × Swordigo × Elden Ring).
   - Obsidian stone corridors, wrought iron portcullises, cracked flagstones, moss-covered monoliths, eerie torchlight.
   - Strictly avoid generic bright AI-template looks or cartoon palettes. Use rich, moody tones:
     * Background Void: #080605
     * Stone Foundations: #130f0c, #1b1612, #232e22
     * Iron Borders: #473b30
     * Weathered Gold Accents: #cfa95e, #f2d99d, #785f32
     * Blood & Danger: #8a1b1b, #cf2a2a, #ea580c
     * Ethereal Aether: #4b8691, #a78bfa, #facc15

2. 4-Tier Gothic Typography:
   - Blackletter Display (Bosses, Chapter Titles): 'Pirata One', cursive/serif
   - Engraved Roman Stone (Hero Plates, UI Headers): 'Cinzel', serif
   - Literary Chronicle (Dialogue, Lore, Quests): 'Crimson Pro', serif
   - Crisp Cryptographic Monospace (Room Codes, Damage Floats, Cooldowns): 'JetBrains Mono', monospace

3. Viewport & Camera Architecture:
   - Strict Virtual Viewport Clamp (MAX_VIEW_W = 1380, MAX_VIEW_H = 780).
   - Browser zoom out NEVER exposes outer rooms, boss chambers, or void. Zooming out scales the game up proportionally via `gameZoom = Math.max(0.75, Math.max(w / 1380, h / 780))`.
   - Player character is ALWAYS locked to exact screen center `(w/2, h/2)`.
   - Atmospheric Fog-of-War ambient darkness (`rgba(8, 10, 8, 0.78)`) with dynamic radial torchlight cutouts (540px radius).

4. Zero External Asset Dependencies:
   - All sound effects (swords, parries, hitstops, magic flares, boss roars) are generated via Web Audio API oscillators and gain nodes (DSP synthetic audio).
   - All visuals, sprites, roads, walls, lanterns, and particles are procedurally rendered on HTML5 2D Canvas.
```

---

# SECTION 2: COMPLETE GAME ARCHITECTURE & SPECIFICATIONS

### 1. The 10 Walled Gothic Realms
| Realm ID | Name | Level Range | Boss Name & Title | Base HP | Vine Armor | Atmosphere / Ambient |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `verdant_reach` | Verdant Reach | LVL 1–15 | Sylvanus, Root-Bound Colossus | 1650 | 400 (Pyre Weakness) | Dark forest moss (`rgba(8,10,8,0.78)`) |
| `whispering_canopy` | Whispering Canopy | LVL 16–30 | Oberon, The Hollow Monarch | 2200 | 0 | Twilight purple (`rgba(7,5,15,0.80)`) |
| `cinderfall_wastes` | Cinderfall Wastes | LVL 31–45 | Ignis-Valkyrie, Ash-Winged Seraph | 2900 | 0 | Smoldering ember (`rgba(13,5,4,0.78)`) |
| `sunken_sanctum` | Sunken Sanctum | LVL 46–60 | Charybdis, Abyssal Leviathan | 3500 | 0 | Deep oceanic blue (`rgba(5,11,16,0.80)`) |
| `frostpeak_citadel` | Frostpeak Citadel | LVL 61–75 | Fenrir-Zero, The Cryo-Construct | 4200 | 0 | Glacial frost (`rgba(7,12,19,0.78)`) |
| `clockwork_gearhart` | Clockwork Gearhart | LVL 76–90 | Chronos-Prime, The Grand Architect | 4900 | 0 | Brass steam (`rgba(13,9,5,0.78)`) |
| `aether_spire` | The Aether Spire | ENDGAME | Aurelia, Corrupted Sovereign | 6400 | 0 | Corrupted aether (`rgba(9,6,13,0.78)`) |
| `hollow_catacombs` | Hollow Catacombs | SECRET 35+ | Malakor, Bell-Bearing Penitent | 3800 | 0 | Cryptic blood (`rgba(7,4,9,0.80)`) |
| `crimson_badlands` | Crimson Badlands | WARFRONT | Vane, Sovereign of Crimson | 5200 | 0 | War-torn crimson (`rgba(14,4,7,0.78)`) |
| `origin_core` | The Origin Core | MYTHIC 100 | Ω-Genesis, The First Kernel | 9200 | 0 | Deep cyber-void (`rgba(3,6,14,0.78)`) |

### 2. The 6 Fellowship Heroes
1. **Kaelen (Vanguard Duelist):**
   - Core: Astral | HP: 102 | MP: 150 | ATK: 32 | SPD: 235
   - Skill: Spatial Blink (`[Q]`) — 320px teleport with invulnerability frames and cleave damage.
   - Ultimate: Eclipse Sever (`[E]`) — Massive screen-cleaving arc that bypasses shields.
2. **Sylphie (Gale Archer & Scout):**
   - Core: Gale | HP: 82 | MP: 175 | ATK: 28 | SPD: 255
   - Skill: Tempest Volley (`[Q]`) — 5-arrow piercing cone that knocks back enemies.
   - Ultimate: Zephyr Nova (`[E]`) — Vortex that pulls all enemies together and shreds armor.
3. **Bram (Terra Bastion / Heavy Tank):**
   - Core: Terra | HP: 145 | MP: 110 | ATK: 36 | SPD: 195
   - Skill: Fortress Stance (`[Q]`) — 100-point stone barrier and 60% damage mitigation.
   - Ultimate: Earthshaker Slam (`[E]`) — Shockwave that instantly breaks enemy Poise and shatters walls.
4. **Vespera (Pyre Sorceress / Burst Mage):**
   - Core: Pyre | HP: 76 | MP: 220 | ATK: 44 | SPD: 215
   - Skill: Scorch Pillar (`[Q]`) — Rising magma explosion dealing massive burn over time.
   - Ultimate: Starfall Cataclysm (`[E]`) — Raining fire meteors that incinerate boss Vine Armor.
5. **Tinker (Volt Artificer / Support Specialist):**
   - Core: Volt | HP: 88 | MP: 160 | ATK: 26 | SPD: 225
   - Skill: Arc Lightning Pylon (`[Q]`) — Chain lightning that stuns up to 4 targets.
   - Passive: Autocannon Drone — Periodically fires tracking lightning bolts at nearby threats.
   - Ultimate: Overclock Protocol (`[E]`) — Refills party MP, boosts movement speed by 40%.
6. **Nyx (Shadow Stalker / Assassin):**
   - Core: Void/Pyre | HP: 84 | MP: 165 | ATK: 42 | SPD: 260
   - Skill: Smoke Veil (`[Q]`) — Invisibility for 3s; next attack is a guaranteed 3.0× critical hit.
   - Ultimate: Thousand Phantoms (`[E]`) — Rapid multi-target execution slashes.

### 3. Combat & Mechanics Specification
- **Parry & Riposte (`[RMB] / [V]`):** Active 0.22s parry window. Perfect timing triggers a 90ms hitstop, golden parry flare, and opens a 2.8× critical riposte attack.
- **Telegraphed Enemy Attacks:**
  - Amber Flash = Parryable with sword deflection.
  - Crimson Flash = Heavy / Unparryable (must Dodge `[Space]` with 0.3s i-frames).
- **Poise & Execution System:** Enemies have a Poise Bar under HP. Depleting Poise triggers STAGGER. Pressing `[F]` triggers a cinematic execution restoring 15% HP and Aether.
- **Sylvanus Vine Armor:** Absorbs 400 damage and grants 80% slash damage resistance. Extremely vulnerable to Pyre attacks (`Vespera` / Pyre Core) which burn through it 3.5× faster.
- **Soul Integrity (6 Diamonds):** Dying drops Soul Integrity by 1, reducing max HP by 15%. Restored at Shrines or with Relics.
- **Target Lock-On (`[V]` / Middle Mouse / R3):** Locks crosshair onto the nearest boss or elite enemy.
- **Controls Supported:**
  - Keyboard: `WASD` or Arrow Keys for movement.
  - Mouse: Left-click attack, Right-click parry, cursor aim.
  - Hotkeys: `[Space]` Dodge, `[Q]` Skill, `[E]` Ultimate, `[F]` Interact/Revive, `[R]` Flask Heal, `[X]` Mount, `[C]` Starfall Overdrive, `[Tab]` Swap Soul Core, `[I]` Relics/Save, `[M]` Atlas Map.
  - Touchscreen: Virtual dynamic thumbstick, floating ability action buttons.
  - Gamepad: Standard DualShock / Xbox gamepad API integration with haptic vibration.

---

# SECTION 3: READY-TO-USE TASK PROMPTS FOR GOOGLE AI STUDIO

Copy and paste any of the following prompts directly into Google AI Studio chat:

---

### PROMPT 1: Generate Full 5–10 Hour Questline & Narrative Data (JSON)
```text
Role: You are the Lead Narrative Designer for Aetheria: Shattered Spire.
Based on the game architecture in the system instructions, generate a comprehensive JSON dataset titled `aetheria_master_story_and_quests.json` containing:

1. Main Story Campaign (Acts I through V, 20 Quests):
   - Act I: The Spire’s Shadow (Verdant Reach & Whispering Canopy)
   - Act II: The Ash & The Depths (Cinderfall Wastes & Sunken Sanctum)
   - Act III: The Frozen Machinery (Frostpeak Citadel & Clockwork Gearhart)
   - Act IV: The Desecrated Tombs (Hollow Catacombs & Crimson Badlands)
   - Act V: The Shattered Ascent (The Aether Spire & The Origin Core)
   Each quest must include:
   - `id`: unique string
   - `realmId`: target realm
   - `title`: evocative gothic name
   - `giver`: NPC name and location
   - `summary`: narrative lore paragraph (Dark-fantasy literary tone)
   - `objectives`: array of step objects with `type` ('explore', 'defeat', 'collect', 'puzzle', 'interact'), `target`, and `count`
   - `dialogue`: array of script turns with `speaker`, `text`, and `emotion`
   - `rewards`: `xp`, `shards`, `relic` (optional), `weaponUnlock` (optional)

2. 6 Hero Awakening Personal Quests:
   - One multi-stage quest for Kaelen, Sylphie, Bram, Vespera, Tinker, and Nyx that deepens their personal backstory and unlocks their Tier-3 Awakened Ultimate.

3. 20 Campfire Banter Skits:
   - Entertaining, character-driven dialogues triggered when resting at Aether Shrines with specific hero pairings.

Output ONLY valid, parseable JSON with no conversational markdown wrap.
```

---

### PROMPT 2: Design 10 Multi-Phase Boss Encounter Scripts & Telegraphs
```text
Role: You are the Combat Systems Lead for Aetheria: Shattered Spire.
Create a complete boss mechanics dataset and state-machine logic in TypeScript / JavaScript for all 10 Realm Wardens:

1. For each boss (Sylvanus, Oberon, Ignis-Valkyrie, Charybdis, Fenrir-Zero, Chronos-Prime, Aurelia, Malakor, Vane, Ω-Genesis):
   - Phase 1 (100% – 60% HP): Basic combos, telegraph timings (Amber parryable vs Crimson unparryable), movement patterns.
   - Phase 2 (60% – 25% HP): Enrage triggers, arena environmental hazards (e.g. falling stalactites, lava floor tiles, ice storms), summoned adds.
   - Phase 3 / Desperation (Below 25% HP): Ultimate signature mechanic (e.g. Sylvanus Root Prison, Chronos Time Stop, Aurelia Shattered Nova).
   - Weakness & Core Synergies: Specific elemental vulnerabilities (Pyre, Tide, Volt, etc.) and stagger thresholds.

2. Provide clean helper functions that plug directly into `index.html`'s `updateEnemies()` loop:
   - `handleBossAI(boss, dt, party)`
   - `triggerBossTelegraph(boss, attackType, duration)`
   - `checkBossPhaseTransition(boss)`

Format the output with ready-to-integrate code blocks.
```

---

### PROMPT 3: Expand 32 Collectible Relics, Weapons & Forging System
```text
Role: You are the Lead RPG Balance Designer for Aetheria: Shattered Spire.
Design a balanced, deep equipment catalog containing:

1. 32 Unique Relics (inspired by Blasphemous Rosary Beads & Elden Ring Talismans):
   - Category: Offensive, Defensive, Mobility, Utility, Co-op Synergy.
   - Include: `id`, `name`, `rarity` (Common, Rare, Sacred, Relic-Tier), `realmLocation` (coordinates or secret chest), `flavorLore`, and `statEffect` (e.g. "+35% parry riposte damage", "Dodge leaves behind a blinding flash", "Heal flasks restore nearby allies for 40%").

2. 18 Forgable Weapons:
   - 3 upgradeable weapon paths for each of the 6 heroes from +0 to +10.
   - Material requirements (Obsidian Shards, Aether Scraps, Dragon Bone).

3. Complete data structure formatted as a clean JavaScript object ready to be pasted into the game's `RELICS` and `WEAPONS` constants.
```

---

### PROMPT 4: Full Modular Engine Refactoring or Feature Addition
```text
Role: You are the Principal Software Engineer on Aetheria.
I want to take the current single-file game `index.html` (or the modular `src/` codebase) and add the following feature:
[INSERT YOUR DESIRED FEATURE HERE: e.g., Procedural Sub-Dungeons / Sound Synthesis Audio Engine Upgrade / Real-time Voice Chat WebRTC / Pet & Mount Breeding System]

Requirements:
1. Maintain 60 FPS performance on laptops and mobile devices.
2. Adhere to the strict Gothic aesthetic (Pirata One / Cinzel / Crimson Pro fonts, obsidian palette).
3. Ensure 100% compatibility with Arrow Keys, WASD, Touch, and Gamepad.
4. Keep the Virtual Viewport Clamp (MAX_VIEW_W = 1380, MAX_VIEW_H = 780) so zooming out never reveals hidden map geometry.
5. Provide the exact drop-in code edits with zero placeholder omissions.
```

---

## 📁 RELEVANT PROJECT FILES TO ATTACH OR REFERENCE

When querying Google AI Studio, you can reference or upload these local workspace files:
- **`index.html`** (Complete standalone 1-file playable game with all 10 realms, graphics, combat, audio, and UI).
- **`src/types.ts`** (Full TypeScript interface definitions for Heroes, Enemies, Realms, Networking, and State).
- **`src/network.ts`** (PeerJS P2P room sync and state broadcast logic).
- **`src/world/WorldGenerator.ts`** (Procedural realm chunk generation).
- **`server.js`** (Node.js LAN room code multiplayer server).
