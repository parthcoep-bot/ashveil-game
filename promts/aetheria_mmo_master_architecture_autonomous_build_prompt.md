# AETHERIA: SHATTERED SPIRE — ULTIMATE 5–6 HOUR AUTONOMOUS MMO MASTER PROMPT FOR GOOGLE ANTIGRAVITY

> **HOW TO USE THIS DOCUMENT:**
> 1. Place this file in the root of your **Google Antigravity** workspace alongside your existing project files (`server.js`, `aetheria_complete_edition.html`, `aetheria_master_data.json`, `aetheria_full_cast_story_map.json`, `aetheria_items_bestiary_dataset.json`, `aetheria_voice_and_audio_manifest.json`, and your sprite sheets in `public/assets/sheets/`).
> 2. Copy everything from **"BEGIN AUTONOMOUS ENGINEERING DIRECTIVE"** to the very end of this file and paste it into **Google Antigravity** (or instruct Antigravity: *"Read `aetheria_mmo_master_antigravity_prompt.md` in full and execute all 12 Milestones sequentially with zero skipped steps until every verification gate passes"*).
> 3. Let Antigravity work autonomously through all 12 engineering phases—building, testing, refactoring, and verifying every MMO subsystem, database table, rendering layer, combat state machine, and UI panel.

---

# BEGIN AUTONOMOUS ENGINEERING DIRECTIVE

You are acting as a **Principal Game Systems Architect, Lead MMO Backend Engineer, Graphics Programmer, Combat Designer, and Senior UI/UX Engineer** tasked with executing a complete, multi-hour (5–6 hour) production transformation of **Aetheria: Shattered Spire** from a single-room browser prototype into a **high-quality, persistent, cross-platform 2.5D Dark-Fantasy Anime Multiplayer MMO Action RPG**.

Your creative and technical north star is the fusion of four acclaimed pillars:
1. ***Blasphemous* (Atmospheric & Combat Weight):** Handcrafted gothic masonry, wrought-iron gates, Prie-Dieu shrines, flickering candle clusters, hanging foreground chains, crisp **Parry & Riposte** deflect windows, visible **Poise/Stagger**, brutal **Contextual Executions**, high-risk **Blade Hearts**, **Guilt Effigies**, **Whispering Corpses**, and tragic bell-tolling lore.
2. ***Swordigo* & *Elden Ring* (Walled Open-World Discovery):** Interconnected walled courtyards, cobbled lantern roads, breakable cracked secret walls hiding relic vaults, one-way Metroidvania shortcut levers, enterable multi-chamber underground Dungeons, and 10 distinct high-scale Realms where no two Realms ever share the same map geometry.
3. ***Genshin Impact* / *Granblue Fantasy: Relink* (Anime Co-op Synergy):** 6 distinct playable **Guild Starfall** heroes (**Kaelen, Sylphie, Bram, Vespera, Tinker, Nyx**), 6-element **Resonance Link Arts** with split-screen **Sakuga Cut-Ins**, role-specific co-op world puzzles, and a shared **6-Way Starfall Overdrive** gauge.
4. **Modern Action MMO Architecture (*Path of Exile* / *Lost Ark* / *Albion Online*):** Persistent SQLite/PostgreSQL character accounts, multi-player Realm Shards with **Area-of-Interest (AOI) Spatial Interest Management** supporting 50–100+ concurrent players per shard, seamless instanced 1–6 player Dungeons & Boss Raids, Guilds, Party Finder, multi-channel live chat, secure player-to-player Trading, a Global Market Board / Auction House, and hourly Server-Wide Calamity World Boss events.

---

## AUTONOMOUS EXECUTION RULES & NON-NEGOTIABLE ENGINEERING STANDARDS

Before writing a single line of code, you MUST commit to the following strict engineering rules throughout the entire 5–6 hour build:

1. **Zero Slop & Workspace Hygiene:** First audit the existing workspace and remove all superseded, duplicate, or unused prototype files, broken map slicers, `.mp4` video artifacts with opaque backdrops, and dead CSS/JS files. Maintain a pristine, strictly typed TypeScript monorepo (`client/`, `server/`, `shared/`, `data/`, `public/`).
2. **Strict TypeScript Everywhere:** Enable `"strict": true`, `"noImplicitAny": true`, and `"strictNullChecks": true` in `tsconfig.json`. Every network packet, database row, entity component, combat state, and JSON dataset must be validated with **Zod** schemas in `shared/schemas/`.
3. **Zero Runtime Glitches or Missing-Asset Crashes:** Every single external sprite, texture, audio file, or voice clip MUST pass through a resilient `AssetManager` that attempts to load the `.webp` / `.png` / `.ogg` asset and **gracefully falls back** to our high-DPI Micro-Pixel SVG Baker or procedural Web Audio Foley if the file is not yet downloaded—guaranteeing zero broken-image icons, zero uncaught promise rejections, and zero console errors.
4. **Locked 60 FPS Performance Budget:**
   - Server simulation tick: fixed `20Hz` (`50ms`) authoritative world loop with volatile delta-compressed AOI broadcasts and `100%` reliable combat/trade/inventory packets.
   - Client simulation & rendering: fixed `60Hz` physics accumulator (`dt` clamped to `<= 0.05s`) with `100ms` entity interpolation for remote MMO players, object-pooled particles (`<= 600` active), LRU offscreen-cached `1024×1024` terrain chunks, and adaptive mobile DPR (`Math.min(dpr, 1.75)`).
5. **Visual Quality Guarantees (Never Regress):**
   - **NEVER** draw flat circles/balls or plain rectangles for characters, NPCs, shrines, or bosses.
   - **NEVER** draw a permanent yellow ring around the hero (rings appear ONLY during active Parry, Shield, or Lock-On).
   - **NEVER** paste raw uncleaned multi-panel sprite sheets onto walls or ground tiles.
   - **ALWAYS** render characters, NPCs, villains, and bosses through the **Micro-Pixel Anatomical Animator** (where individual leg, cape, torso, and weapon pixels move crisply with `imageSmoothingEnabled = false`) or true multi-frame `.webp` sprite sheets.
   - **ALWAYS** make collected chests, dropped loot, and one-time secrets burst in sparks, fade out over `0.55s`, and permanently disappear from the map and minimap.
6. **Phased Self-Verification:** Complete the **12 Milestones** in Section 13 sequentially. After EACH milestone, run `npm run typecheck`, `npm run build`, and automated smoke tests before proceeding to the next milestone. Never leave half-wired stubs or `// TODO` comments in gameplay-critical code.

---

# SECTION 1: COMPLETE FREE & OPEN-SOURCE GAME DEVELOPMENT RESOURCE & DATASET REGISTRY

You must design the entire `AssetManager`, `AudioManager`, and `MapLoader` so they seamlessly ingest 100% free, legal (CC0 Public Domain, CC-BY, MIT, Apache-2.0) community assets and datasets. Create a `docs/FREE_ASSET_SOURCES.md` and `data/assets_manifest.json` containing this complete registry, plus a CLI helper script `scripts/verify-assets.ts` that checks which optional packs are installed and reports procedural fallback coverage.

### 1.1 Free 2D Sprites, Characters, NPCs & Bosses
| Asset Category | Free Source / Pack Name | License | URL / Search Path | Target Folder in Project |
| :--- | :--- | :--- | :--- | :--- |
| **Dark-Fantasy Heroes & Knights** | LuizMelo — *Martial Hero 1–3*, *Medieval King Pack 2*, *Wizard Pack* | CC0 (Public Domain) | `https://luizmelo.itch.io/` | `public/assets/sprites/heroes/` |
| **Gothic Enemies & Bosses** | CreativeKind — *NightBorne Warrior*, *Necromancer*, *Mecha-Stone Golem* | Free Indie / CC-BY | `https://creativekind.itch.io/` | `public/assets/sprites/enemies/` & `bosses/` |
| **Fantasy Warriors & Rogues** | aamatniekss — *Fantasy Knight*, *Skeleton Enemies*, *Dark Fantasy Pack* | Free / CC0 | `https://aamatniekss.itch.io/` | `public/assets/sprites/enemies/` |
| **Medieval Townfolk & NPCs** | CraftPix / OpenGameArt — *Free Village NPCs*, *Blacksmith & Healer* | CC0 / Free | `https://opengameart.org/` (`"RPG NPC sprite"`) | `public/assets/sprites/npcs/` |
| **Monsters & Dungeon Creatures** | 0x72 — *16x16 DungeonTileset II* (reference silhouettes & props) | CC0 | `https://0x72.itch.io/dungeontileset-ii` | `public/assets/sprites/props/` |
| **Custom Uploaded Cast Sheets** | Project's `heroes_3x2.png` & `sheet_npcs_villains.png` | Project Owned | `public/assets/sheets/` | Auto-sliced into Micro-Pixel Engine |

### 1.2 Free 2D Tilesets, Walls, Dungeons & PBR Surface Textures
| Asset Category | Free Source / Pack Name | License | URL / Search Path | Target Folder in Project |
| :--- | :--- | :--- | :--- | :--- |
| **Top-Down Stone Walls & Ruins** | Cainos — *Pixel Art Top Down: Basic* | Free | `https://cainos.itch.io/pixel-art-top-down-basic` | `public/assets/tilesets/verdant/` |
| **Blasphemous-Style Catacombs** | Szadi Art — *Rogue Fantasy Catacombs* & *Prison* | Free | `https://szadiart.itch.io/` | `public/assets/tilesets/catacombs/` |
| **Bioluminescent Caverns** | Maaot — *Mossy Cavern* & *2D DarkCave Assets* | Free | `https://maaot.itch.io/` | `public/assets/tilesets/canopy/` |
| **High Forest & Ruined Castles** | Anokolisa — *Legacy Fantasy: High Forest* | Free | `https://anokolisa.itch.io/` | `public/assets/tilesets/bastion/` |
| **Dungeon Props, Levers & Doors** | Kenney.nl — *Dungeon Pack*, *RPG Urban Pack*, *Particle Pack* | CC0 | `https://kenney.nl/assets` | `public/assets/sprites/props/` |
| **Photorealistic 1K/2K Stone & Metal** | Poly Haven — *Medieval Cobblestone*, *Mossy Stone Wall*, *Rusted Iron* | CC0 | `https://polyhaven.com/textures` | `public/assets/textures/pbr/` |
| **Paving Stones & Lava Rock** | AmbientCG — *PavingStones*, *RockMoss*, *BricksMedieval*, *Lava* | CC0 | `https://ambientcg.com/` | `public/assets/textures/pbr/` |
| **Tiled Map Editor (Handcrafted Towns)** | Tiled Map Editor (Exports `.json` chunks) | GPL / Free Tool | `https://www.mapeditor.org/` | `public/assets/maps/` |

### 1.3 Free Gothic UI Frames, Skill Icons & Input Prompts
| Asset Category | Free Source / Pack Name | License | URL / Search Path | Target Folder in Project |
| :--- | :--- | :--- | :--- | :--- |
| **4,000+ Vector Skill & Relic Icons** | Game-icons.net (Tintable `.svg` icons for all 6 Elements, Relics, Blade Hearts, Items) | CC-BY 3.0 | `https://game-icons.net/` | `public/assets/icons/` |
| **Blasphemous-Style Gothic HUD** | Hypnobius — *Dark Ages UI* | Free | `https://itch.io/` (`"Dark Ages UI Hypnobius"`) | `public/assets/ui/` |
| **Keyboard, Mouse & Gamepad Icons** | Kenney.nl — *Input Prompts* (Xbox, PlayStation, Keyboard, Mouse, Touch) | CC0 | `https://kenney.nl/assets/input-prompts` | `public/assets/icons/inputs/` |
| **Gothic & Literary Typography** | Google Fonts — `Pirata One`, `Cinzel`, `Crimson Pro`, `JetBrains Mono` | OFL (Open Font) | `https://fonts.google.com/` | Loaded via CSS + local `.woff2` fallback |

### 1.4 Free Real-Human Voices, Orchestral Music & Foley SFX (ZERO AI TTS)
| Audio Category | Free Source / Pack Name | License | URL / Search Path | Target Folder in Project |
| :--- | :--- | :--- | :--- | :--- |
| **Real-Human Combat Grunts & Barks** | OpenGameArt.org — *Voiceover Pack Fighter*, *RPG Voice Pack*, *Battle Grunts* | CC0 / CC-BY | `https://opengameart.org/` (Type: Voice) | `public/assets/audio/voices/` |
| **Real-Human Shouts & Foley** | Freesound.org (Filter: `License: Creative Commons 0`) | CC0 | `https://freesound.org/` | `public/assets/audio/voices/` & `sfx/` |
| **Indie Voice Actor Starter Packs** | itch.io Free Voice Asset Packs | Free / CC-BY | `https://itch.io/game-assets/free/tag-voice` | `public/assets/audio/voices/` |
| **Volunteer Anime-Dub Voice Actors** | Casting Call Club & Reddit `r/RecordThisForFree` | Volunteer Credit | `https://www.castingcall.club/` | `public/assets/audio/voices/{heroId}/` |
| **200+ Seamless Exploration Loops** | Tallbeard Studios — *FREE Music Loop Bundle* | CC0 | `https://tallbeard.itch.io/` | `public/assets/audio/music/` |
| **Dark Orchestral Boss Themes** | OpenGameArt & itch.io — *Orchestral Fantasy WIZARDS*, *Gothic Dark Ambient* | CC0 / CC-BY | `https://opengameart.org/` | `public/assets/audio/music/bosses/` |
| **Souls-Like Chimes & Metal Parries** | Sonniss GDC Game Audio Bundles & *Be Not Afraid UI SFX* | Royalty-Free | `https://sonniss.com/gameaudiogdc` | `public/assets/audio/sfx/` |

### 1.5 Free Open-Source Engineering Libraries & $0 Hosting Stack
- **Client Rendering & UI:** `vite`, `typescript`, `pixi.js` (optional WebGL acceleration with Canvas2D Micro-Pixel fallback), `howler` (audio crossfades), `nipplejs` (floating mobile joystick), `zod` (runtime schema validation).
- **MMO Server & Persistence:** `node` (v20+), `express`, `socket.io`, `better-sqlite3` (zero-config persistent ACID relational DB with automatic WAL mode; abstract behind a `DatabaseAdapter` interface so PostgreSQL/Supabase can drop in via `DATABASE_URL`), `bcryptjs` (account password hashing), `jsonwebtoken` (session auth), `helmet`, `cors`, `express-rate-limit`.
- **Zero-Cost Hosting & Playtesting:**
  - **Local Wi-Fi LAN:** `npm run dev` on host laptop (`http://192.168.x.x:3000`) with automatic QR code generation in the lobby.
  - **Instant Public Playtest:** `npx cloudflared tunnel --url http://localhost:3000` ($0).
  - **Permanent Free Deployment:** Frontend on **Cloudflare Pages** or **itch.io** ($0); Authoritative MMO Backend on **Render.com** or **Fly.io** free tier ($0), with automatic **PeerJS WebRTC** fallback if no Socket.io backend is configured.

---

# SECTION 2: PRODUCTION MONOREPO ARCHITECTURE & DIRECTORY STRUCTURE

Refactor the entire repository into a clean, modular, strictly typed TypeScript monorepo. Delete all legacy duplicate scripts and build the following exact structure:

```text
aetheria-mmo/
├── package.json                       # Workspace scripts: dev, build, start, typecheck, test, seed, bot-loadtest
├── tsconfig.base.json                 # Strict TS config shared across client, server, shared
├── .env.example                       # PORT, JWT_SECRET, DB_PATH, MAX_PLAYERS_PER_SHARD, GEMINI_API_KEY (optional)
├── data/                              # Authoritative JSON Game Datasets (loaded by both Server & Client)
│   ├── heroes.json                    # 6 Guild Starfall heroes, stats, skills, passives, micro-pixel configs
│   ├── realms.json                    # 10 Realms (7 Core + 3 Endgame/Secret), distinct layouts, hazards, shrines
│   ├── dungeons.json                  # 14 Enterable Underground Dungeons with multi-chamber layouts & mini-bosses
│   ├── enemies_and_bosses.json        # Bestiary, behavior trees, parryable/unparryable frame data, drop tables
│   ├── items_relics_hearts.json       # Weapons (+0..+10), Armor, 24 Relics, 8 Blade Hearts, 6 Soul Cores, Alchemy
│   ├── quests_and_dialogue.json       # Acts I-V (25 Main Quests), 6 Hero Quests, 20 Side Quests, 20 Campfire Skits
│   ├── npcs_and_shops.json            # 9 Interactive NPCs, shop inventories, forging curves, tithe tiers
│   ├── assets_manifest.json           # Free asset paths, fallback flags, audio buses, voice cues
│   └── world_events.json              # Hourly World Boss spawns, Calamity invasions, global buffs
├── shared/                            # Shared Types, Constants, Physics & Zod Packet Schemas
│   ├── types/
│   │   ├── entities.ts                # PlayerState, EnemyState, BossState, NpcState, ProjectileState, LootDrop
│   │   ├── combat.ts                  # DamagePacket, ElementType, LinkArtDef, TelegraphType, BuffState
│   │   ├── mmo.ts                     # Account, Guild, Party, TradeSession, AuctionListing, ChatMessage
│   │   └── world.ts                   # RealmDef, DungeonDef, WallRect, RoadPolyline, HazardZone, Interactable
│   ├── schemas/
│   │   └── packets.ts                 # Zod schemas validating every Client->Server & Server->Client packet
│   ├── physics/
│   │   └── collision.ts               # Shared deterministic Circle-vs-AABB wall sliding & Ray/Projectile-vs-Wall
│   └── constants/
│       └── balance.ts                 # XP curve, upgrade curve, Soul Fracture penalties, AOI radii, tick rates
├── server/                            # Authoritative Node.js + Express + Socket.io + SQLite MMO Server
│   ├── index.ts                       # Express + Socket.io bootstrap, LAN IP detector, /health, /api/status
│   ├── db/
│   │   ├── DatabaseAdapter.ts         # SQLite (better-sqlite3 WAL) schema init, migrations & prepared queries
│   │   ├── AccountRepo.ts             # Register, login, guest upgrade, JWT verification, anti-multi-login
│   │   ├── CharacterRepo.ts           # Create/load/save characters, unique name enforcement, position persistence
│   │   ├── InventoryRepo.ts           # Atomic item grants, weapon forging, relic/heart equipping, stack splitting
│   │   ├── GuildRepo.ts               # Guild creation, ranks, roster, MOTD, guild bank transactions
│   │   └── MarketRepo.ts              # Global Auction House listings, buyouts, escrow, mail delivery
│   ├── world/
│   │   ├── ShardManager.ts            # Manages Realm Shards (up to 100 players/shard) & Instanced Dungeons (1-6P)
│   │   ├── SpatialGrid.ts             # 256px Spatial Hash Grid for O(1) AOI interest queries & combat checks
│   │   ├── WorldSimulation.ts         # 20Hz authoritative tick: movement validation, AI, combat, loot, weather
│   │   ├── BossDirector.ts            # Multi-phase Boss Behavior Trees, Phase II bell transitions, anti-cheese
│   │   ├── WorldEventScheduler.ts     # Hourly Calamity World Boss invasions & realm-wide announcements
│   │   └── DungeonInstance.ts         # Instanced 1-6P dungeon lifecycle, lockouts, scaling, cleanup on empty
│   ├── combat/
│   │   ├── CombatResolver.ts          # Authoritative damage, crit, Parry/Riposte, Poise, Execution, Link Arts
│   │   └── LootGenerator.ts           # Procedural item rarity/affix rolls, instanced player loot drops, despawn
│   ├── social/
│   │   ├── PartyManager.ts            # 1-6P Fellowship creation, Party Finder board, role checks, co-op scaling
│   │   ├── GuildManager.ts            # Live guild roster sync, guild buffs, guild chat routing
│   │   ├── ChatManager.ts             # Multi-channel chat (/say, /party, /guild, /world, /whisper), rate limit
│   │   └── TradeManager.ts            # Atomic two-phase P2P trade escrow (prevents duplication glitches)
│   └── net/
│       ├── SocketHandler.ts           # Auth middleware, Zod validation, anti-cheat speed/cooldown verification
│       └── DeltaCompressor.ts         # Per-player AOI snapshot diffing (only sends changed entities within 1600px)
├── client/                            # Vite + TypeScript High-DPI 2.5D MMO Client
│   ├── index.html                     # Semantic shell with Pirata One, Cinzel, Crimson Pro, JetBrains Mono
│   ├── main.ts                        # Boot sequence, asset preloading, main 60 FPS loop
│   ├── styles/
│   │   ├── gothic-theme.css           # Ancient stone, antique gold, dried crimson, white keycaps, zero SaaS glow
│   │   └── mmo-panels.css             # Responsive layouts for Chat, Guild, Party, Trade, Market, Inventory, Atlas
│   ├── engine/
│   │   ├── AssetManager.ts            # Loads .webp/.png sheets + SVG fallback baking + progress bar
│   │   ├── MicroPixelEngine.ts        # Breaks PNGs/SVGs into 48x56/72x80 animated micro-pixel frames
│   │   ├── WorldRenderer.ts           # 10-layer 2.5D gothic pipeline: Parallax, Flagstones, Puddles, Walls, Lights
│   │   ├── LightingEngine.ts          # Half-res dynamic torchlight, flickering candles, god rays, vignette
│   │   ├── ParticlePool.ts            # Pre-allocated 600-object pool (sparks, blood, motes, weather, decals)
│   │   ├── CameraController.ts        # Spring-damped follow, aim look-ahead, parry zoom, boss cutscene panning
│   │   ├── AudioManager.ts            # Howler.js + Web Audio DSP chains + Real-Human Voice Pack loader
│   │   └── InputManager.ts            # Keyboard (remappable), Mouse, 150ms Input Buffer, Gamepad API, nipplejs
│   ├── net/
│   │   ├── MmoClient.ts               # Socket.io MMO client + Entity Interpolation + Client-Side Prediction
│   │   └── OfflineFallback.ts         # Seamless local solo/PeerJS simulation if running without backend
│   ├── systems/
│   │   ├── QuestClient.ts             # Live Objective Tracker, Whispering Corpses, Story Cutscenes, Lore Codex
│   │   ├── CombatFeedback.ts          # Hitstop, white hit-flash, floating damage clustering, Style Rank (D-SS)
│   │   └── AchievementSystem.ts       # Achievement popups, Easter Egg tracking, Titles
│   └── ui/
│       ├── AuthAndCharSelect.ts       # Login/Register/Guest + Live Animated Micro-Pixel 6-Hero Character Select
│       ├── HudController.ts           # Souls HP/MP/Stamina trails, Guilt thorns, White Key-Action Bar, Minimap
│       ├── ChatPanel.ts               # Tabbed MMO chat (/world, /party, /guild, /whisper) + item tooltips
│       ├── InventoryAndForgeModal.ts  # Weapons, Armor, 4 Relics, Blade Heart, Soul Cores, Alchemy, +0..+10 Forge
│       ├── SocialModals.ts            # Party Finder, Guild Management, Friends List, P2P Trade, Auction House
│       ├── WorldAtlasModal.ts         # 10-Realm Fog-of-War Interactive Map, Shrine Fast Travel, Rally Beacons
│       ├── TutorialAndPauseModal.ts   # Skippable 2-Step Controls Tutorial, Pause Menu, Settings & Key Remapper
│       └── CutsceneOverlay.ts         # Skippable Letterbox Boss Cutscenes & Sakuga Link Art Split-Screen
├── public/
│   └── assets/                        # Organized free assets & uploaded sprite sheets
└── tests/
    ├── combat.test.ts                 # Unit tests for Parry, Riposte, Poise, Link Arts, Blade Hearts
    ├── trade_and_db.test.ts           # Atomic DB tests proving zero item duplication in Trade & Auction House
    └── mmo_bot_loadtest.ts            # Spawns 50 simulated MMO socket bots to verify <25ms server tick time
```

---

# SECTION 3: AUTHORITATIVE MMO SERVER, DATABASE & WIRE PROTOCOL

You must build a **genuinely authoritative MMO backend**—never trust client-reported damage, gold/shards, item ownership, or teleportation.

### 3.1 Persistent SQLite / PostgreSQL Database Schema (`server/db/DatabaseAdapter.ts`)
Use `better-sqlite3` with `PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;` so the MMO runs with zero external database installation, while keeping SQL standard enough to switch to PostgreSQL via env var. Create these exact tables:

1. `accounts (id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, is_guest INTEGER DEFAULT 0, created_at INTEGER, last_login INTEGER, banned INTEGER DEFAULT 0)`
2. `characters (id TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id), name TEXT UNIQUE NOT NULL, hero_id TEXT NOT NULL, level INTEGER DEFAULT 1, xp INTEGER DEFAULT 0, shards INTEGER DEFAULT 10, gold INTEGER DEFAULT 50, realm_id TEXT DEFAULT 'verdant_reach', x REAL DEFAULT 420, y REAL DEFAULT 950, hp INTEGER, max_hp INTEGER, mp INTEGER, max_mp INTEGER, soul_integrity INTEGER DEFAULT 6, guilt_stacks INTEGER DEFAULT 0, guilt_x REAL, guilt_y REAL, guilt_realm TEXT, forge_level INTEGER DEFAULT 0, max_flasks INTEGER DEFAULT 3, altar_tithe_tier INTEGER DEFAULT 0, equipped_heart TEXT, active_core TEXT, title TEXT DEFAULT 'Pilgrim', play_time_sec INTEGER DEFAULT 0, updated_at INTEGER)`
3. `character_inventory (instance_id TEXT PRIMARY KEY, char_id TEXT NOT NULL REFERENCES characters(id) ON DELETE CASCADE, item_def_id TEXT NOT NULL, slot_type TEXT NOT NULL, equipped_slot TEXT, rarity TEXT DEFAULT 'common', upgrade_level INTEGER DEFAULT 0, affixes_json TEXT DEFAULT '{}', quantity INTEGER DEFAULT 1)`
4. `character_progress (char_id TEXT NOT NULL REFERENCES characters(id) ON DELETE CASCADE, key_type TEXT NOT NULL, key_id TEXT NOT NULL, value_json TEXT, PRIMARY KEY (char_id, key_type, key_id))` *(Stores unlocked shrines, defeated bosses, completed quests, discovered fog cells, achievements, and collected one-time chests/Easter eggs so collected chests NEVER respawn for that character!)*
5. `guilds (id TEXT PRIMARY KEY, name TEXT UNIQUE NOT NULL, tag TEXT UNIQUE NOT NULL, leader_char_id TEXT NOT NULL, motd TEXT DEFAULT '', level INTEGER DEFAULT 1, xp INTEGER DEFAULT 0, bank_shards INTEGER DEFAULT 0, created_at INTEGER)`
6. `guild_members (guild_id TEXT NOT NULL REFERENCES guilds(id) ON DELETE CASCADE, char_id TEXT UNIQUE NOT NULL REFERENCES characters(id) ON DELETE CASCADE, rank TEXT DEFAULT 'member', joined_at INTEGER)`
7. `auction_listings (id TEXT PRIMARY KEY, seller_char_id TEXT NOT NULL REFERENCES characters(id), seller_name TEXT NOT NULL, item_instance_id TEXT NOT NULL, item_def_id TEXT NOT NULL, item_snapshot_json TEXT NOT NULL, price_shards INTEGER NOT NULL, created_at INTEGER, expires_at INTEGER, status TEXT DEFAULT 'active')`
8. `mail_inbox (id TEXT PRIMARY KEY, to_char_id TEXT NOT NULL REFERENCES characters(id), from_name TEXT NOT NULL, subject TEXT NOT NULL, body TEXT, attached_shards INTEGER DEFAULT 0, attached_item_json TEXT, claimed INTEGER DEFAULT 0, created_at INTEGER)`

### 3.2 Spatial Interest Management (AOI) & Shard Architecture
- Each of the 10 Realms runs as a **Realm Shard** inside `ShardManager` (supporting up to `100` concurrent players per shard; automatically spins up `Verdant Reach #2` if `#1` exceeds `80` players).
- Maintain a `256px` **Spatial Hash Grid** (`server/world/SpatialGrid.ts`) updated every `50ms` tick.
- For each connected socket, query ONLY entities (remote players, enemies, bosses, projectiles, loot drops, interactables) within `1600px` (`AOI_RADIUS`) of that player.
- Use `DeltaCompressor` to send full entity state when an entity enters a player's AOI, compact changed-field deltas (`x, y, vx, vy, angle, hp, animState`) while inside AOI, and an `exitedIds: string[]` array when an entity leaves AOI or dies. This keeps bandwidth under **8–15 KB/sec per player** even in a busy 60-player town!

### 3.3 Anti-Cheat & Authoritative Validation
- **Movement Validation:** Server receives `{ seq, mx, my, angle, sprint, mounted, dt }` inputs from the client, simulates movement through `shared/physics/collision.ts`, and sends back `{ ackSeq, x, y }`. The client performs **Client-Side Prediction** for instant zero-lag feel and smoothly reconciles if server position diverges by `> 6px`. Speed-hacking or walking through locked iron gates is impossible.
- **Combat Validation:** Client sends `{ type: 'attack' | 'parry' | 'dodge' | 'skill' | 'ultimate' | 'execute', angle, targetId }`. Server validates cooldowns, MP/Stamina costs, range, and line-of-sight before applying damage and broadcasting hit/parry/execution events to nearby players.
- **Atomic Economy:** Every Trade, Auction House buyout, Forge upgrade, and Shop purchase runs inside a synchronous SQLite `db.transaction(() => { ... })` so crashes or double-clicks can never duplicate items or shards.

### 3.4 Complete Socket.io Wire Protocol (`shared/schemas/packets.ts`)
Define strict Zod schemas for all packets:
- **Auth & Lobby:** `auth:register`, `auth:login`, `auth:guest`, `char:list`, `char:create`, `char:select`, `char:delete`.
- **World & Movement:** `world:join_realm`, `world:enter_dungeon`, `world:exit_dungeon`, `world:fast_travel`, `player:input`, `world:snapshot_delta`, `world:interact`, `world:collect_loot`.
- **Combat:** `combat:action`, `combat:damage_event`, `combat:parry_success`, `combat:link_art`, `combat:execution`, `combat:boss_phase`, `combat:player_downed`, `combat:revive_start`, `combat:revive_complete`.
- **RPG & Economy:** `inv:equip`, `inv:unequip`, `inv:equip_heart`, `inv:swap_core`, `inv:use_item`, `forge:temper`, `alchemy:craft`, `altar:offer_tithe`, `npc:interact`, `quest:accept`, `quest:turn_in`.
- **MMO Social:** `chat:send`, `chat:receive`, `party:create`, `party:invite`, `party:accept`, `party:leave`, `party:ping`, `party:rally_beacon`, `guild:create`, `guild:invite`, `guild:kick`, `guild:promote`, `guild:bank_deposit`, `trade:request`, `trade:accept`, `trade:update_offer`, `trade:lock`, `trade:confirm`, `trade:cancel`, `market:search`, `market:list`, `market:buy`, `mail:list`, `mail:claim`.

---

# SECTION 4: SOCIAL MMO SYSTEMS (GUILDS, PARTIES, CHAT, TRADING, MARKET & WORLD EVENTS)

Implement every core social system expected in a high-quality Multiplayer MMO:

1. **Multi-Channel Live MMO Chat (`client/ui/ChatPanel.ts` & `server/social/ChatManager.ts`):**
   - Collapsible, semi-transparent bottom-left gothic chat box (`Enter` to type, `Esc` to unfocus—NEVER steals `WASD` while closed!).
   - Channels: `[World]` (server-wide), `[Zone]` (current Realm), `[Party]` (blue/gold), `[Guild]` (emerald), `[Whisper]` (`/w PlayerName msg`), and `[System]` (loot, boss kills, world events).
   - Support **Clickable Item Links** (Shift-click any weapon or relic in Inventory to post `[Zero-Day Horizon Blades +5]` in chat; hovering shows its full stat tooltip).
   - Server-side rate limiting (max 5 messages / 5 seconds) and profanity filter.

2. **6-Player Fellowship / Party Finder (`server/social/PartyManager.ts`):**
   - Open Party Finder (`[P]`) to browse open groups recruiting for Dungeons or Realm Wardens, or create a 1–6 player Fellowship with one click.
   - Displays all 6 teammates' live HP/MP, Hero class, current Realm, and Downed/Revive status on the left HUD.
   - **Co-op Synergy Features:**
     - **Downed & Revive:** In a party, hitting `0 HP` puts a player in a `15s` bleeding-out state with a pulsing beacon. Any teammate holding `F` for `2.5s` revives them at `40% HP` with **zero Soul Fracture penalty**.
     - **Shared Cartography:** Exploring Fog-of-War cells in any Realm reveals them for the entire party.
     - **Rally Beacons:** Any teammate can drop a glowing Rally Beacon (`45s` cooldown) allowing distant party members to warp directly to them from the Atlas (`M`).
     - **Co-op Tactical Ping Wheel (`G`):** Drop directional pings (*"Focus Boss"*, *"Need Heal"*, *"Link Art Ready!"*, *"Need Role Task"*) visible as compass arrows at screen edges.

3. **Guild System (`server/social/GuildManager.ts`):**
   - Players can found a Guild (`[U]`, costs `20 Shards`) with a unique Name and 3–4 letter `[TAG]` displayed beside every member's nameplate in the world (e.g., `[STAR] Kaelen`).
   - Ranks: `Guild Master`, `Officer`, `Vanguard`, `Initiate`.
   - **Guild Perks (Level 1–10):** Completing quests and slaying bosses grants Guild XP, unlocking passive bonuses for all online members (`+5% XP`, `+5% Shard Drops`, `+10% Mount Speed`, `Free Shrine Fast-Travel`).

4. **Secure Player-to-Player Trading & Global Auction House:**
   - **P2P Trade (`server/social/TradeManager.ts`):** Click any nearby player or type `/trade Name` to open a dual-pane Trade Window. Both players place unlocked items/shards -> both click **Lock Offer** (any edit resets both locks to prevent scams!) -> both click **Confirm Trade** -> atomic SQLite transaction swaps items and logs the receipt.
   - **Global Market Board / Auction House (`server/db/MarketRepo.ts`):** Accessible from Market Boards in Hub Towns (Oakhaven, Ignis Forge, Sky-Dock Pier 7). Filter by category (Weapons, Relics, Blade Hearts, Materials), rarity, and price. Buying an item deducts shards from the buyer, delivers the item immediately to their inventory, and mails the proceeds (minus a 5% sink fee) to the seller's `mail_inbox` even if they are offline!

5. **Hourly Server-Wide Calamity World Events (`server/world/WorldEventScheduler.ts`):**
   - Every 30 minutes (configurable for testing via `/admin event`), a server-wide Cathedral Bell tolls and announces a **Calamity Invasion** in a random Realm (e.g., *"A Blood Moon rises over Verdant Reach — The Apex Calamity Wyvern descends in 60 seconds!"*).
   - Up to 30+ players on the shard can converge on the event marker; everyone who deals `>= 2%` damage receives scaled Mythic loot chests, Aether Tears, and Leaderboard points.

---

# SECTION 5: 10-REALM STREAMED OPEN WORLD & 14 ENTERABLE DUNGEONS

Every single Realm MUST look, feel, and play completely differently. Replace any repeated linear layout with **10 handcrafted architectural blueprints** in `data/realms.json` and `server/world/WorldSimulation.ts`:

1. **Realm 1 — Verdant Reach (Lvl 1–15):** Walled Oakhaven Bastion Hub Town (Elder Veyra, Master Kael, Priestess Saria, Barnaby the Keep, Market Board, Training Dummies), cobbled lantern roads, southern lever branch, 2 breakable secret walls, rain puddles, *Sub-Dungeons: The Sunken Aqueduct & Temple of the First Gale*, Boss: **Sylvanus, The Root-Bound Colossus**.
2. **Realm 2 — Whispering Canopy (Lvl 16–30):** Winding S-curve twilight jungle causeway, Illusion Fog hazard (dispelled by Vespera or *Lens of Unbroken Truth*), Suspended Rope Village, Hermit Eldred, glowing mushroom groves, *Sub-Dungeons: Grotto of Stolen Faces & Mycelium Root-Crypt*, Boss: **Oberon, The Hollow Monarch**.
3. **Realm 3 — Cinderfall Wastes (Lvl 31–45):** Split Twin-Bridge basalt canyon spanning glowing **Live Lava Pits** (`22 DPS` hazard), Ignis Forge dwarven hub (Forge-Master Brokk `+6..+10`), Heatstroke environmental meter, Crimson Vow Toll-Gate ambush, *Sub-Dungeons: Crimson Vow Stronghold & Smoldering Phoenix Vault*, Boss: **Ignis-Valkyrie** & Mini-Boss **Crimson PK Vane**.
4. **Realm 4 — Sunken Sanctum of Thalassa (Lvl 46–60):** Zig-zag submerged stone viaducts over **Abyssal Water Trenches**, Nerida Peacekeeper Enclave (Commander Thalira), Volt-charged Coral Pillars, *Sub-Dungeons: The Drowned Sovereign Galleon & Sanctuary of the Tide-Mothers*, Boss: **Leviathan Charybdis**.
5. **Realm 5 — Frostpeak Citadel (Lvl 61–75):** Stepped frozen fortress courtyards, blizzard visibility & Hypothermia gauge (countered by Tinker's campfires or Pyre skills), Buried Genesis Data-Center ruins, *Sub-Dungeons: Sector 00 Closed Beta Vault & Cavern of Frozen Cascades*, Boss: **Fenrir-Zero**.
6. **Realm 6 — Clockwork Metropolis of Gearhart (Lvl 76–90):** Interlocking rotating brass gear platforms, Sky-Dock Pier 7 (Chief Engineer Volt), steam-vent timing hazards, *Sub-Dungeons: Dreadnought Airship Aegis-IX & The Pendulum Escapement*, Boss: **Chronos-Prime**.
7. **Realm 7 — The Aether Spire (Lvl 91–100 Endgame):** Grand Diamond Cathedral Ring, floating geometric sky-mirrors, golden data-streams, *Sub-Dungeons: Prism of Unbound Souls & Core Kernel Chamber*, Final Boss: **Sovereign Aurelius / Aurelia (3-Phase Finale)**.
8. **Realm 8 — The Hollow Catacombs (Secret Realm, Lvl 35–55):** Accessed via Kaelen's Cyan Rift Cut in Whispering Canopy; *Blasphemous*-inspired ossuary, hanging iron cages, weeping statues, Boss: **Malakor, The Crypt Lord**.
9. **Realm 9 — Crimson Badlands (Warfront Realm, Lvl 55–80):** Accessed via Nyx's Shadow Infiltrate in Cinderfall; shattered guild fortresses, optional flagged PvP Duel Circles, Boss: **Vane, Sovereign of the Crimson Vow**.
10. **Realm 10 — The Origin Core (Post-Game Mythic Raid, Lvl 100–120):** Zero-gravity wireframe cosmos requiring a 6-Hero Synchronized Seal Vault, Raid Boss: **Ω-GENESIS, The First Kernel**.

### Instanced 1–6 Player Underground Dungeons (`server/world/DungeonInstance.ts`)
- Every Realm displays glowing stone **Dungeon Arches (`[F]`)**.
- Entering creates a private instanced map for the player (or their entire 1–6P Fellowship), scales enemy HP/Poise by party size (`+40%` per extra player), features 3 distinct chambers (Trash Wave + Environmental Puzzle/Trap + Subterranean Champion Mini-Boss + Relic Vault Chest), and returns players cleanly to their exact saved overworld coordinates upon exiting.
- Include a plug-and-play `registerCustomDungeon(id, jsonBlueprint)` loader so new dungeon layouts dropped into `public/assets/maps/dungeons/` auto-register without code edits.

---

# SECTION 6: MICRO-PIXEL & HIGH-DPI 2.5D GOTHIC RENDERING ENGINE

Your renderer (`client/engine/WorldRenderer.ts`, `MicroPixelEngine.ts`, `LightingEngine.ts`) MUST deliver unmistakable dark-fantasy quality at a locked 60 FPS:

### 6.1 Micro-Pixel Sprite Breakdown & Anatomical Pixel-Motion (`client/engine/MicroPixelEngine.ts`)
Every character, NPC, villain, boss, and ornate prop PNG/SVG is broken down into a crisp micro-pixel grid (`48×56` for heroes/NPCs/mobs, `72×80` for bosses, `56×64` for shrines/chests) and pre-baked into integer-aligned animated frames:
- **Anatomical Pixel Classification:** Tag every opaque pixel as `head` (`ny < 0.27`), `torso`, `legL` (`ny > 0.64, x < cx`), `legR` (`ny > 0.64, x >= cx`), `cape` (trailing outer-back pixels), or `weapon` (bright saturated outer pixels).
- **True Pixel-Level Motion:**
  - `idle` (4 frames): Head & upper torso breathe `1px`, cape pixels ripple gently, bright weapon/flame pixels pulse.
  - `walk` (8 frames): `legL` and `legR` pixels alternate stepping forward/up and back/down proportionally to boot height; cape pixels billow backward in a travelling wave; torso leans `+1px` forward.
  - `attack` (4 frames): Weapon and torso pixels surge forward with brightness boost; cape snaps backward.
  - `parry` (2 frames): Tight defensive brace with metallic white-gold rim pixels.
- **Crisp Rendering:** Always draw with `ctx.imageSmoothingEnabled = false` and integer coordinates (`Math.round(x)`), emitting subtle detached micro-pixel motes (`2–3px`) matching each hero's weapon color while moving or dashing.
- **Outline-Protected Background Removal:** When slicing uploaded sheets (`heroes_3x2.png`, `sheet_npcs_villains.png`), use 8-point border sampling + Euclidean color distance (`< 46`) while protecting dark ink outlines (`luma < 50`) and rejecting any frame with opaque square borders (`borderOpaqueRatio > 0.28`).

### 6.2 10-Layer 2.5D Atmospheric Render Stack
Render strictly in this exact order every frame (resetting `ctx.setTransform(dpr, 0, 0, dpr, 0, 0)` at frame start to prevent cumulative transform bugs):
1. **Layer 0 — Theme Parallax Sky & Distant Gothic Skyline (`0.12×` scroll):** Pale/blood moon, drifting clouds, ruined cathedral spires, volcanic peaks, frozen citadels, or cosmic nebula matching the current Realm.
2. **Layer 1 — Cached Staggered Flagstone Terrain Chunks (`512×512` LRU):** Weathered ashlar flagstones with top-left bevels, mortar seams, hairline cracks, and edge moss (clamped to `[0..map.width, 0..map.height]` so parallax scenery peeks cleanly outside ramparts).
3. **Layer 2 — Environmental Hazards, Interactive Rain Puddles & Pooled Battle Decals:** Animated lava fissures / abyssal water; rain puddles that spawn expanding concentric ripple rings + splash foley when stepped in; up to 60 pooled fading sword gouges, scorch marks, frost patches, and crimson droplets.
4. **Layer 3 — Bordered Cobblestone Causeways & Wrought-Iron Road Lanterns:** Clean `butt`-capped mitered roads with paving seams and evenly spaced flickering iron streetlamps.
5. **Layer 4 — 2.5D Stone Ramparts, Breakable Cracked Walls & Iron Portcullis Gates:** Vertical masonry front face + raised `28px` beveled parapet cap + grounded drop-shadow; glowing amber cracks on breakable walls.
6. **Layer 5 — Y-Sorted Entities (`sort((a,b) => a.y - b.y)`):** Shrines, Whispering Corpses, Guilt Effigies, Chests (fading cleanly on collection), 6+ Interactive NPCs (turning toward nearby players), Patrolling Villains, Bosses, and all Remote + Local MMO Heroes with tapered elemental slash ribbons on active swings.
7. **Layer 6 — Pooled Particles, Micro-Pixel Motes, Projectiles & Clustered Combat Numbers:** Gravity-bouncing parry spark showers, rising campfire/candle smoke, weather (`petals`, `spores`, `embers`, `bubbles`, `snow`, `gold_dust`).
8. **Layer 7 — Dynamic Half-Res Lighting & Volumetric God Rays (`LightingEngine.ts`):** Soft warm flickering radial pools punched out around players, lanterns, shrines, candles, and fire skills, plus subtle angled cathedral light shafts.
9. **Layer 8 — Foreground Framing Layer (`1.25×` Parallax):** Dark silhouetted hanging iron chains, archway corners, and dead thorn boughs passing in front of the camera for authentic *Blasphemous* depth.
10. **Layer 9 — Filmic Vignette & Hit/Parry Chromatic Pulse:** Subtle edge vignette + crisp flash on Perfect Parries and Executions.

---

# SECTION 7: BLASPHEMOUS × ANIME COMBAT ENGINE, LINK ARTS & HERO KITS

### 7.1 Combat State Machine & Frame Data (`server/combat/CombatResolver.ts`)
- **3-Hit Rhythmic Combo (`LMB`):** Light (`1.0×`) → Light (`1.15×`) → Heavy Finisher (`1.55×`, high Poise break) with `150ms` **Input Buffering** and subtle forward step momentum.
- **Perfect Parry & Riposte (`RMB` / `LB`):**
  - `200ms` active deflect window (`+60ms` with *Bead of Quiet Riposte*, `+80ms` with *Ring of Sightless Parry*), `450ms` recovery on whiff.
  - Enemy attacks telegraph **AMBER/GOLD** (parryable) vs. **CRIMSON** (unparryable—must Dodge Roll).
  - Landing a Perfect Parry triggers: `90ms` hitstop freeze, `1.07×` micro camera zoom, gravity-bouncing metal sparks, metallic cathedral clang SFX, instant Poise stagger on the attacker, `+22%` Starfall Overdrive, and a `1.6s` **Riposte Counter** window (`2.8×` damage; `3.5×` with *Vane's Kendo Crest*; `×1.45` with *Heart of the Unforgiving Bell*).
- **Dodge Roll (`SPACE`):** Costs `18` Stamina, `0.18s` dash burst, `0.34s` invulnerability frames (i-frames).
- **Poise, Stagger & Brutal Executions (`F`):** Breaking an enemy's Poise bar or dropping them below `20% HP` enables an invulnerable **Contextual Execution** (`120ms` hitstop, `1.09×` zoom, restores `20% HP` & `25% MP`, triggers *Heart of Weeping Iron* shield).
- **6-Bar Soul Fracture & Guilt Effigy System:** Dying fractures 1 of 6 Soul Integrity gems (`-15%` Max HP cap per fracture) and spawns a glowing thorn-wrapped **Guilt Effigy** locking `15%` of Max MP (up to 3 stacks). Touching your Effigy shatters it and restores MP; Priestess Saria or Upgraded Tier-3 Prie-Dieu Shrines cleanse fractures.

### 7.2 Elemental Resonance Matrix & Sakuga Link Arts
Every player can cycle their active Soul Core (`TAB`) across 6 elements (`Astral`, `Gale`, `Pyre`, `Tide`, `Terra`, `Volt`). Hitting an enemy already primed with a complementary element within `4.5s` detonates a **Link Art** with a brief **Sakuga Split-Screen Cut-In** for participating party members:
1. `Gale + Pyre` → **Crimson Tempest** (`4.5×` AoE fire cyclone + 4s Burn + Armor Shred)
2. `Tide + Volt` → **Overload Vortex** (`4.3×` chain lightning + `2.6s` Stun)
3. `Astral + Gale` → **Eclipse Inferno** (`4.8×` gravity pull + True Damage burst)
4. `Terra + Pyre` → **Magma Shatter** (`4.6×` massive Poise shatter + `2.6s` Stun)
5. `Astral + Volt` → **Starfall Breach** (`4.7×` spatial lightning pillar + Stun)
6. `Tide + Astral` → **Abyssal Singularity** (`4.4×` vortex pull + MP refund)

### 7.3 All 6 Guild Starfall Heroes & Co-op Role Tasks
Implement every hero's distinct melee/ranged feel, Signature Skill (`Q`), Ultimate (`E`), Passive, and Co-op World Task:
- **Kaelen (Spatial Duelist — Astral/Gale):** Twin cyan blades. `Q`: *Eclipse Sever* (spatial blink slash, slices Cyan Rift Walls). `E`: *Horizon Fracture* (AoE rift storm). Passive: *Beta Instinct* (perfect dodge slows nearby foes).
- **Sylphie (Sky-Strider — Gale):** Bow-staff ranger. `Q`: *Gale Step & Sky-Flare* (triple wind volley + doubles party vision radius for 12s + grounds flying bosses). `E`: *Thousand-Feather Storm*. Passive: *Tailwind Aura* (`+15%` party move speed).
- **Bram (Runic Bastion — Terra):** Heavy tower-shield tank. `Q`: *Aegis Bastion* (`+85` party shield + Terra stagger + blocks boss screen beams + smashes cracked megaliths). `E`: *Titan's Suplex* (4s boss stagger). Passive: *Unbreakable Anchor* (`-22%` damage taken).
- **Vespera (Astral Decoder — Astral/Tide):** Floating grimoire caster. `Q`: *Gravity Well* (pulls enemies inward + decrypts Architect Terminals & breaks Boss Firewall Shields). `E`: *Starfall Cataclysm*. Passive: *Root Access* (`+15%` boss damage).
- **Tinker (Alchemical Artificer — Volt/Pyre):** Gadgeteer. `Q`: *Nano-Mist & Overclock Flask* (`35%` party AoE heal/cleanse + explosive Pyre flask + deploys warming campfires/volt generators). `E`: *Mecha-Frame MK-IV* (`14s` exo-suit `+45%` ATK & `+110` Shield). Passive: Orbiting *Bit-1 & Bit-2* auto-firing Volt drones.
- **Nyx (Phantom Striker — Pyre/Astral):** Chain-dagger assassin. `Q`: *Chain Grapple* (gap-close + applies `+35%` party *Crimson Mark* + stealths past alarm gates). `E`: *Crimson Execution*. Passive: *Shadow Veil* (dodge grants guaranteed `2.1×` Crit).

---

# SECTION 8: BOSS BEHAVIOR TREES & LIVING WORLD ENEMY AI

### 8.1 Living World Patrol & Archetype AI (`server/world/WorldSimulation.ts`)
Side villains and overworld mobs MUST NEVER stand frozen like statues:
- **Active Patrol Routes:** Every mob patrols organically around its `homeX, homeY` territory, pausing briefly to scan before stepping to the next waypoint with micro-pixel walk frames and footstep dust.
- **Alert & Wall-Sliding Chase:** Spotting a player triggers a golden `!` alert above the mob, transitioning into smooth wall-sliding chase. If lured `> 900px` from home, mobs cleanly leash back and regenerate.
- **6 Distinct Minor Villain Archetypes:**
  1. *Penitent Guard* (`heavy_shield` — slow, high Poise, parryable mace overhead).
  2. *Aether Cultist* (`ranged_kite` — keeps `240px` distance, strafes, casts homing violet bolts).
  3. *Corrupted Lancer* (`spear_charge` — long Amber-parryable lance lunge).
  4. *Rogue Stalker* (`flank_dash` — fast burst dash to player's flank).
  5. *Ash-Born Slinger* (`kiting_ranged` — lobs burning Pyre embers).
  6. *Void Spawn* (`abyssal_pounce` — aggressive Crimson-unparryable leap).

### 8.2 Multi-Phase Realm Warden Boss Director (`server/world/BossDirector.ts`)
Every Warden triggers a **Skippable Letterbox Boss Cutscene** (`Skip [SPACE]`) on first encounter and a **Cathedral Bell Phase II Transformation** at `50% HP` (cracking armor VFX, shifting arena weather, `+20%` speed, expanded move patterns):
- **Sylvanus:** Vine Armor (`50%` DR until hit by Pyre or ignited arena braziers); parryable Antler Sweep; Phase II Root Eruption waves.
- **Oberon:** Splits into 4 Twilight Illusions at `50% HP` (only the true Oberon casts a ground shadow).
- **Ignis-Valkyrie:** Airborne Crimson dive-bomb lanes countered by Sylphie's Flare or Bram's Aegis; parryable Twin Magma Spear combo.
- **Charybdis:** Pulling whirlpool currents; lure its charge into Volt-charged Coral Pillars for massive electrocution stagger.
- **Fenrir-Zero:** 3-hit sequential parryable Cyber-Claw combo (parrying all 3 shatters Poise instantly) + sweeping Cryo laser.
- **Chronos-Prime:** Every `45s` channels Temporal Rewind (heals `20%` HP unless players shatter 4 Temporal Anchors).
- **Sovereign Aurelius (3-Phase Finale):** Phase 1 Golden Duelist (crisp parry choreography) → Phase 2 Shattered Sky-Mirrors (bullet-hell beams) → Phase 3 Synchronized Starfall Resonance Clash.

---

# SECTION 9: DEEP RPG PROGRESSION, ITEMS, BLADE HEARTS, FORGING & ALCHEMY

Load `data/items_relics_hearts.json` on both server and client:
- **Equipment Paperdoll (`[I]` Modal):**
  - **1 Weapon Slot** (Hero-specific; upgradeable `+0` to `+10` at Master Kael / Forge-Master Brokk using `Aether Shards`, `Cinder Ore`, `Chronos Gears`; `+12%` ATK per tier).
  - **1 Armor Cloak Slot** (Grants Max HP, Elemental Resist, Poise).
  - **4 Relic Bead Slots** (24 discoverable *Blasphemous*-style Beads: *Bead of Quiet Riposte*, *Zephyr Feather Charm*, *Sigil of Crimson Penance*, *Lens of Unbroken Truth*, *Vane's Kendo Crest*, *Pearl of the Peacekeepers*, *Beta-Tester Override Chip*, *Ring of Sightless Parry*, etc.).
  - **1 Blade Heart Slot** (High-risk trade-offs: *Heart of the Unforgiving Bell*, *Heart of Crimson Incense*, *Heart of Weeping Iron*, *Heart of Shattered Sky-Glass*, plus 4 endgame Hearts).
  - **3 Elemental Soul Core Slots** (Cycle in combat with `TAB`).
- **Procedural Loot & Rarity System:** Enemies and Dungeon Vaults drop instanced loot bags (`Common`, `Rare`, `Epic`, `Legendary`, `Mythic`) with up to 3 random stat affixes (`+Crit%`, `+Parry Window`, `+Poise Dmg`, `+Aether Regen`, `+Lifesteal`).
- **Upgradable Prie-Dieu Altars (Tithe System):** Offer Shards at Shrines to permanently unlock: Tier 1 (`5 Shards`: Full MP on rest), Tier 2 (`12 Shards`: Shrine-to-Shrine Fast Travel across all Realms), Tier 3 (`25 Shards`: Auto-cleanse Guilt & 1 Soul Fracture on rest).
- **Flask Vessels & Tinker's Alchemy:** Discover Empty Vessels behind breakable walls to expand Max Flasks (`3 -> 6`); craft `Aether Flasks`, `Cooling Tonics`, `Hearth Draughts`, `Overclock Bombs`, and `Refined Aether Tears`.

---

# SECTION 10: 5–10 HOUR NARRATIVE, QUEST ENGINE, 9 INTERACTIVE NPCS & LORE CODEX

- **Data-Driven Quest Engine (`data/quests_and_dialogue.json`):**
  - **25 Main Story Quests** spanning Acts I–V (*The Covenant of the Seventh Bell*).
  - **6 Hero Personal Quests** unlocking each hero's **Awakened Legendary Weapon & Ultimate**.
  - **20 Side Quests, Daily Bounties & Secret Quests** (including The Blind Beggar's 3-Alms Quest, Crimson Vow Bounties, and Nerida Faction Choice).
  - **20 Campfire Skits** triggered at Shrines granting `45s` Party Affinity buffs.
- **9 Fully Interactive NPCs (All Turn Toward Player, Breathe in Micro-Pixels, Show `[F]` Prompt):**
  1. **Elder Veyra** (Oakhaven — Main Story & Raises Eastern Gate)
  2. **Master Kael** (Oakhaven — Weapon Tempering `+0..+5`)
  3. **Priestess Saria** (Oakhaven Chapel — Full Heal, Guilt Absolution & Soul Fracture Mending)
  4. **Barnaby the Keep** (Oakhaven Tavern — Hearth Ale Flask Refill & Stamina Buff)
  5. **Hermit Eldred** (Causeway — Boss Weakness Scrolls & Catacomb Key)
  6. **The Blind Beggar** (Sunken Sewers — 3-Shard Secret Quest → *Ring of Sightless Parry*)
  7. **Forge-Master Brokk** (Ignis Forge — Master Tempering `+6..+10`)
  8. **Commander Thalira** (Sunken Sanctum — Nerida Enclave Quests & Tide Charms)
  9. **Chief Engineer Volt** (Gearhart Pier 7 — Airship Travel & Key of Unbinding)
- **Whispering Corpses & 4 World Easter Eggs:** Place fallen pilgrims along roadsides offering cryptic hints (`[F] Listen`), plus the **Coiled Bonfire Sword**, **Golden Bell Dev Statue**, **Giggling Mimic Chest**, and **`Up Up Down Down` Secret Code**.
- **Optional Live AI NPC Mode:** If `process.env.GEMINI_API_KEY` is configured in `.env`, expose a rate-limited `POST /api/ai-dialogue` endpoint (`gemini-2.5-flash`) allowing players to ask NPCs free-form lore/boss questions, with 100% seamless offline fallback to static JSON scripts when no API key is set.

---

# SECTION 11: AUDIO, MUSIC CROSSFADES & REAL-HUMAN VOICE DSP ENGINE

Build `client/engine/AudioManager.ts` using **Howler.js** + **Web Audio API**:
1. **Seamless 1200ms Music Crossfades:** Automatically crossfade between each Realm's exploration theme, Underground Dungeon ambient track, and Orchestral Boss Warden theme upon entering/exiting arenas.
2. **Real-Human Voice Pack Engine (Zero AI TTS):** Load `.ogg`/`.mp3`/`.wav` clips from `public/assets/audio/voices/` (plus runtime drag-and-drop loader in `Settings`) and route them through Web Audio DSP chains:
   - `hero_anime_punch`: High-pass `95Hz` + `+3.5dB` presence shelf at `3.2kHz` + `4:1` compressor (`-16dB` threshold) + `8%` reverb.
   - `boss_heavy_gothic`: `0.90×` pitch scale + `+4dB` low-shelf at `180Hz` + `35%` cathedral convolution reverb.
   - `spirit_hologram`: `1.8kHz` bandpass + `140ms` stereo echo.
   - Enforce `750ms` per-actor grunt throttling so 6-player co-op battles sound punchy and clean; Ultimates & Link Arts cleanly interrupt grunts.
3. **Surface-Aware Footsteps & Procedural Foley Fallback:** Distinct footstep SFX on `stone`, `puddle`, `carpet`, `snow`, and `ash`. If any `.ogg` file is missing, fall back silently to synthesized Web Audio gothic foley (sword slashes, metallic parries, iron portcullis chains, cathedral bells, boss roars).

---

# SECTION 12: AAA GOTHIC UI/UX, CONTROLS & CROSS-PLATFORM INPUT

1. **Handcrafted Typography & Palette (Zero Generic SaaS Styling):**
   - `Pirata One` for Title, Realm Banners, Boss Names, Speaker Names, Combo Style Rank (`D`–`SS`).
   - `Cinzel` for engraved stone buttons, headers, and action names.
   - `Crimson Pro` (`21px+` high-contrast white on obsidian) for story dialogue, Whispering Corpses, and lore.
   - `JetBrains Mono` for HP/MP numbers, Room/Shard codes, FPS/Ping counter, cooldown timers, and crisp white keycaps.
2. **Optimized In-Game HUD (`client/ui/HudController.ts`):**
   - **Souls-Style Vital Bars:** Player HP, MP (with thorn-choked Guilt overlay), Stamina, 6 Soul Integrity Diamonds, and Boss HP/Poise bars with smooth delayed **white damage-trail** animations.
   - **Pure White Key-and-Action Bottom Bar:** Every slot displays a pure white bordered keycap (`#ffffff`) paired with its exact action name (`LMB STRIKE`, `RMB PARRY`, `SPACE DODGE`, `Q SKILL`, `E ULTIMATE`, `F USE / EXEC`, `R FLASK`, `TAB SWAP CORE`, `X STEED`), with gold pulse on `PARRY` during nearby Amber enemy flashes.
   - **Minimap + Live FPS & Server Ping (`ms`)**, **Live Objective Tracker**, **Combo Style Rank (`D`–`SS`)**, **Toast & Achievement Popup Stacks**.
3. **Skippable Controls Tutorial & Real Pause Menu (`ESC`):**
   - First-time players get a crisp 2-step **Controls & Combat Tutorial** (`Skip Tutorial [ESC]`, replayable anytime from Pause Menu).
   - `ESC` opens the Settings/Pause Menu (pauses solo/offline play; keeps MMO world live with a safe-zone warning in multiplayer) with **Text Scale Slider (90%–135%)**, **Graphics Quality Preset (`Ultra HD / High / Balanced / Performance`)**, **Master/Music/SFX/Voice Volume Sliders**, **Full Press-Any-Key Remapper** (persisted in `localStorage` and dynamically updating bottom HUD keycaps), and **Real-Human Voice Pack Loader**.
4. **Full Cross-Platform Input (`client/engine/InputManager.ts`):**
   - **Laptop Keyboard & Mouse:** Auto-blur hidden lobby/chat inputs on gameplay focus; bind both `e.code` and `e.key`; clear stuck keys on window blur.
   - **Full Gamepad API (Xbox / PlayStation / Generic):** Left Stick move, Right Stick aim, `X/RB` Strike, `LB/LT` Parry, `A` Dodge/Advance, `B` Interact/Execute/Revive, `Y` Skill, `RT` Ultimate, `Select` Swap Core, `Start` Menu.
   - **Mobile Touch (`nipplejs`):** Floating dynamic left-quadrant virtual joystick, smart enemy auto-aim, and ergonomic right-thumb button cluster with gold-pulsing Parry button.

---

# SECTION 13: 12-MILESTONE AUTONOMOUS EXECUTION SCHEDULE (5–6 HOURS) & QA GATES

Execute these **12 Milestones strictly in order**. Do NOT skip verification gates. After completing each milestone, run the specified build/test check and fix any error immediately before advancing.

- **Milestone 1 (0:00–0:25) — Workspace Purge & Strict Monorepo Scaffold:**
  - Audit workspace, remove duplicate/legacy slicers, unused videos, and dead files.
  - Initialize TypeScript monorepo (`client/`, `server/`, `shared/`, `data/`), install dependencies (`vite`, `typescript`, `express`, `socket.io`, `better-sqlite3`, `bcryptjs`, `jsonwebtoken`, `zod`, `howler`, `nipplejs`, `helmet`, `cors`), and verify `npm run typecheck` passes cleanly.
- **Milestone 2 (0:25–0:55) — Authoritative Game Datasets (`data/*.json`) & Shared Physics:**
  - Generate and validate all 9 JSON datasets (`heroes`, `realms`, `dungeons`, `enemies_and_bosses`, `items_relics_hearts`, `quests_and_dialogue`, `npcs_and_shops`, `assets_manifest`, `world_events`) against Zod schemas in `shared/`.
  - Implement shared deterministic Circle-vs-AABB wall sliding and projectile-vs-wall collision in `shared/physics/collision.ts`.
- **Milestone 3 (0:55–1:35) — SQLite Persistence, Accounts & Character Management:**
  - Implement `DatabaseAdapter.ts`, `AccountRepo.ts`, `CharacterRepo.ts`, `InventoryRepo.ts`, `GuildRepo.ts`, and `MarketRepo.ts` with WAL mode and atomic transactions.
  - Build Auth & Animated Micro-Pixel 6-Hero Character Select screen (`AuthAndCharSelect.ts`) supporting Register, Login, and 1-Click Guest Play.
- **Milestone 4 (1:35–2:20) — Authoritative MMO Shard Engine & Spatial AOI Networking:**
  - Build `ShardManager.ts`, `SpatialGrid.ts`, `WorldSimulation.ts` (20Hz tick), `DeltaCompressor.ts`, and `SocketHandler.ts`.
  - Build `MmoClient.ts` with Client-Side Prediction, server reconciliation, and `100ms` remote player interpolation, plus `OfflineFallback.ts` for solo/PeerJS mode.
  - *Gate:* Open 2 browser clients, verify both see each other smoothly move, attack, and collide with walls at `<30ms` LAN latency.
- **Milestone 5 (2:20–3:05) — Micro-Pixel Engine & 10-Layer 2.5D Gothic World Renderer:**
  - Implement `MicroPixelEngine.ts` (auto-slicing uploaded sheets + embedded SVG fallbacks into crisp animated micro-pixel frames with zero boxes and zero permanent yellow rings).
  - Implement `WorldRenderer.ts`, `LightingEngine.ts`, `ParticlePool.ts`, and `CameraController.ts` with Parallax Skylines, Flagstone Chunks, Interactive Rain Puddles, Pooled Battle Decals, 2.5D Ramparts, and Foreground Hanging Chains.
- **Milestone 6 (3:05–3:45) — Blasphemous × Anime Combat, Link Arts & Boss Behavior Trees:**
  - Implement `CombatResolver.ts` (3-Hit Combo, `150ms` Input Buffer, Parry/Riposte with `90ms` hitstop, Dodge i-frames, Poise/Stagger, Brutal Executions, Soul Fracture & Guilt Effigies, Blade Hearts, 6-Element Link Arts with Sakuga Cut-Ins, 6-Way Starfall Overdrive).
  - Implement `BossDirector.ts` (all Realm Wardens, 50% HP Cathedral Bell Phase II, Skippable Letterbox Boss Cutscenes) and Living World Mob Patrol/Chase/Kite AI.
- **Milestone 7 (3:45–4:20) — All 10 Unique Realms & 14 Instanced Underground Dungeons:**
  - Wire distinct architectural layouts, environmental hazards (Lava, Abyssal Water, Illusion Fog, Heatstroke, Hypothermia), Metroidvania breakable walls & levers, and `DungeonInstance.ts` (1–6P scaled dungeons with Vault Chests and seamless return).
- **Milestone 8 (4:20–4:50) — Deep RPG Progression: Items, Relics, Blade Hearts, Forging & Alchemy:**
  - Implement `LootGenerator.ts` (procedural affixes, magnetic pickup, disappearing chests), `InventoryAndForgeModal.ts`, `+0..+10` Tempering, Tinker's Alchemy, and 3-Tier Prie-Dieu Altar Tithes.
- **Milestone 9 (4:50–5:20) — Full MMO Social Suite (Chat, Party Finder, Guilds, P2P Trade, Auction House, World Events):**
  - Implement `ChatPanel.ts`, `PartyManager.ts` (with Downed/Revive & Rally Beacons), `GuildManager.ts`, atomic `TradeManager.ts`, `MarketRepo.ts` Auction House, `mail_inbox`, and `WorldEventScheduler.ts` Calamity Invasions.
- **Milestone 10 (5:20–5:40) — Narrative Engine, 9 Interactive NPCs, Whispering Corpses & Easter Eggs:**
  - Wire `QuestClient.ts`, all 9 interactive NPCs, 20 Campfire Skits, Whispering Corpses, 4 Easter Eggs, Achievements, and optional `POST /api/ai-dialogue` Gemini proxy.
- **Milestone 11 (5:40–5:55) — Audio, Real-Human Voice DSP, Cross-Platform Input & UI Polish:**
  - Wire `AudioManager.ts` (Howler.js crossfades + Web Audio DSP + Real-Human Voice Pack loader + procedural foley fallback), `InputManager.ts` (Key Remapper + Gamepad API + `nipplejs` mobile touch), Skippable Tutorial, White Key-Action HUD, and Graphics Quality Presets.
- **Milestone 12 (5:55–6:15) — Automated QA, 50-Bot Load Test & Final Production Verification:**
  - Run `tests/combat.test.ts` and `tests/trade_and_db.test.ts` (assert zero duplication, valid Parry/Link Art math).
  - Run `tests/mmo_bot_loadtest.ts` spawning **50 concurrent simulated MMO players** moving, chatting, and fighting in Verdant Reach; verify average server tick remains `< 20ms` and heap memory stays stable.
  - Run `npm run typecheck && npm run build` and verify **zero TypeScript errors, zero console errors, zero visual glitches, and clean 60 FPS** on both desktop (`1280×720`) and mobile (`390×844`) viewports.

---

# END AUTONOMOUS ENGINEERING DIRECTIVE