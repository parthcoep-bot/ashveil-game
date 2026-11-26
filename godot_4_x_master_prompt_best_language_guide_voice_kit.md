# Aetheria: Shattered Spire — Godot 4.x Master Prompt, Best Language Guide & Voice Pack Kit

Based on your engine comparison table, **Godot 4.x** is the ideal engine for **Aetheria: Shattered Spire**:
* **100% Free & Open Source (MIT License)** — zero royalties, zero subscriptions.
* **Very Low PC Requirements** — runs smoothly on almost any laptop and exports cleanly to **Windows, macOS, Linux, Android APK, iOS, and Web HTML5**.
* **Built-in High-Level Multiplayer API** — `ENetMultiplayerPeer`, `MultiplayerSpawner`, `MultiplayerSynchronizer`, and `@rpc` handle 2–6 player LAN & online co-op out of the box with no third-party SDK fees.
* **Native 2D / 2.5D Lighting & Y-Sorting** — `CanvasModulate`, `PointLight2D`, `LightOccluder2D`, and `TileMapLayer` give you genuine *Blasphemous × Swordigo* atmosphere with zero canvas glitches.

---

## 0. Choosing the Best Coding Language for Your Game

In Godot 4.x, you have two top-tier language choices. Here is which one is best for *Aetheria: Shattered Spire*:

| Language | Why It's Great | Best For | Export Support |
| :--- | :--- | :--- | :--- |
| **Strictly-Typed GDScript 2.0** *(Recommended #1)* | Python-like readability, zero compile wait times, built specifically for Godot's scene tree & `@rpc` multiplayer, and **Google Antigravity writes cleaner, fewer-bug code in it**. Adding strict static types (`var hp: int = 195`) gives near-C# speed and catches typos before you even hit Play. | **Best overall for 2D/2.5D co-op RPGs**, fast iteration, and solo/small-team builds. | Windows, macOS, Linux, **Android, iOS, & Web HTML5** |
| **C# (.NET 8)** *(Alternative)* | Industry-standard OOP language (same language used in Unity), fastest raw CPU performance for massive simulations, strong refactoring tools. | Large studio teams or if you plan to port the codebase to Unity later. | Windows, macOS, Linux, Android, iOS *(Web HTML5 export is still experimental in Godot 4 C#)* |

**Verdict:** Use **Strictly-Typed GDScript 2.0** so you get **full PC + Android + Web browser exports** and the fastest, cleanest iteration inside Google Antigravity. *(If you still prefer C#, simply add the 1-line C# override noted at the bottom of Section 1.)*

---

## 1. Master Prompt for Google Antigravity (Build the Complete Godot 4.x Project)

Place **`aetheria_godot4_data.json`** inside `res://data/aetheria_godot4_data.json` in your Antigravity workspace, then copy and paste the entire prompt below into **Google Antigravity**:

> **GODOT 4.x (STRICTLY-TYPED GDSCRIPT 2.0) MASTER PRODUCTION PROMPT FOR GOOGLE ANTIGRAVITY:**
>
> Build a complete, glitch-free, playable **Godot 4.3+** 2D/2.5D dark-fantasy co-op Action RPG titled **Aetheria: Shattered Spire** (*Blasphemous* × *Swordigo* × *Elden Ring* anime fantasy), reading all hero stats, character design palettes, bosses, NPCs, input bindings, and voice paths from `res://data/aetheria_godot4_data.json`.
>
> ### A. Strict Coding Standards (Best Language Practices — Zero Runtime Glitches)
> Write all scripts in **Strictly-Typed GDScript 2.0**:
> * Every variable, function parameter, and return value **must** have explicit static type annotations (e.g., `var hp: int = 195`, `func take_damage(amount: int, element: String) -> void:`).
> * Use `class_name` for every core entity (`HeroPlayer`, `EnemyBase`, `BossWarden`, `InteractableProp`), typed `Array[Dictionary]` / `Array[Node2D]`, and decoupled `signal` events so UI never crashes if a node is freed.
> * Guard every node lookup and JSON key with safe defaults so missing sprites or audio clips never throw null-reference errors.
>
> ### B. Project Structure & `project.godot`
> Generate a clean, import-ready Godot 4.x project with:
> * `project.godot` configured for `1280x720` (`canvas_items` stretch mode), `gl_compatibility` renderer (runs on any laptop/phone), full `InputMap` actions from `aetheria_godot4_data.json` (Keyboard + Mouse + Xbox/PlayStation Gamepad), and Autoloads: `GameData.gd`, `NetworkManager.gd`, `VoiceManager.gd`, and `SaveManager.gd`.
> * `scenes/ui/Lobby.tscn` + `scripts/ui/Lobby.gd`
> * `scenes/world/WorldRealm.tscn` + `scripts/world/WorldRealm.gd`
> * `scenes/entities/Player.tscn` + `scripts/entities/Player.gd`
> * `scenes/entities/EnemyBase.tscn` + `scripts/entities/EnemyBase.gd`
> * `scenes/entities/BossWarden.tscn` + `scripts/entities/BossWarden.gd`
> * `scenes/ui/HUD.tscn` + `scripts/ui/HUD.gd`
> * `scenes/ui/DialogueBox.tscn` + `scripts/ui/DialogueBox.gd`
> * `default_bus_layout.tres` (Master, Music, SFX, `HeroVoice`, `NPCVoice`, `BossGothic`, `BossHologram`).
>
> ### C. Built-in High-Level Multiplayer (Host Plays + Unique Hero & Name Room Flow)
> Implement `NetworkManager.gd` using Godot 4's native `ENetMultiplayerPeer` (port `7777`, max `6` peers) plus UDP LAN room discovery on port `7778` and Room Code / IP joining:
> 1. **Create Room (Host Plays Immediately):** Host inscribes their pilgrim name, picks 1 of the 6 heroes, clicks **Create Room & Enter Game**, starts the ENet server, broadcasts a 4-digit Room Code + local LAN IP (`IP.get_local_addresses()`), and spawns directly into Oakhaven Bastion.
> 2. **Join Room (Unique Character & Unique Name Enforcement):** Friends enter the Host's IP/Code -> client connects and receives the live `@rpc` room roster -> any hero already claimed is **locked with a crimson "CLAIMED BY [NAME]" badge** -> client must choose an unclaimed hero and a unique name -> Host validates via `@rpc("any_peer", "reliable")` and spawns them via `MultiplayerSpawner` right beside the Host so all 2–6 players see each other's articulated avatars, weapons, parries, and nameplates synced at 20Hz via `MultiplayerSynchronizer`.
> 3. **Solo + AI Fellowship:** Allow spawning the remaining Starfall heroes as AI allies (`is_ai: bool = true`) when playing solo or with fewer than 6 friends.
>
> ### D. Walled *Swordigo × Blasphemous* World, 2.5D Lighting & Zero Glitches
> * Build `WorldRealm.tscn` with `y_sort_enabled = true`, `TileMapLayer` (or procedural `StaticBody2D` stone walls with 2.5D height + drop shadows), paved cobblestone roads lined with flickering `PointLight2D` lanterns, `CanvasModulate` atmospheric gothic darkness, locked `iron_gate` nodes, interactive `lever` switches, breakable cracked secret walls (shatter in 3 hits to reveal Relic chests), and Realm Portals across all 7 Realms.
> * Use `CharacterBody2D.move_and_slide()` for smooth wall sliding and `Area2D` projectiles that collide cleanly with walls and closed gates.
>
> ### E. Articulated 2D Characters (Zero Round Balls) & *Blasphemous* Combat
> * In `Player.gd` and `EnemyBase.gd`, automatically load `.png`/`.webp` sprite sheets from `res://assets/sprites/` if present; if missing, draw articulated multi-part gothic characters via `_draw()` matching the exact palettes, cloaks, helmets, and weapons in `aetheria_godot4_data.json` (**Kaelen**, **Sylphie**, **Bram**, **Vespera**, **Tinker** with orbiting Bit-1/Bit-2 drones, **Nyx**, and **Sylvanus** horned stag colossus).
> * Implement **Parry & Riposte (`RMB` / `LB`)** against Amber-flashing attacks (`0.09s` hitstop via `Engine.time_scale`, `2.8x` Riposte), Crimson unparryable telegraphs, visible **Poise/Stagger bars**, **Brutal Executions (`F` / `B`)**, **Elemental Link Art Sakuga cut-ins**, **6-Bar Soul Fracture**, **Co-op Downed & Ally Revive (`15s`)**, and all **6 Hero Co-op Role Tasks**.
>
> ### F. Handcrafted Gothic UI, Enlarged Dialogue & Real-Human Voice Engine
> * Style all Control nodes with a custom `Theme` (`res://assets/themes/gothic_theme.tres`): obsidian stone `#1b1612`, antique gold `#cfa95e`, dried blood `#8a1b1b`, bone parchment `#f2e8cf`, and distinct typography (`Pirata One` titles, `Cinzel` headers, `Crimson Pro` `22px+` dialogue, `JetBrains Mono` numbers/codes) plus a live **Text Scale slider** in Settings.
> * In `VoiceManager.gd`, load real human `.ogg`/`.wav` clips from `res://assets/audio/voices/` into `AudioStreamPlayer2D` nodes routed to the `HeroVoice`, `NPCVoice`, and `BossGothic` buses (configured with `AudioEffectEQ`, `AudioEffectCompressor`, and `AudioEffectReverb`), with `750ms` grunt throttling and zero robotic AI TTS.
> * Include `TouchScreenButton` / floating virtual joystick overlay that activates automatically on Android/iOS or when toggled in Settings.

> **Optional C# (.NET 8) Override:** If you want to build this in **Godot 4.3+ (.NET Edition)** using **C#** instead of GDScript, simply add this single sentence to the top of the prompt above:  
> *"Write all scripts in C# (.NET 8) for Godot 4.3+ .NET Edition with a valid `.csproj` file, `[Export]` properties, `[Rpc]` attributes, and C# `event` signals instead of GDScript."*

---

## 2. 2D Character Design Blueprint for Godot (`AnimatedSprite2D` / `_draw()`)

When slicing your character sheets into `res://assets/sprites/`, use a consistent **64×64 px** grid (and **80×80 px** for Bram, **128×128 px** for Boss Wardens) with `CanvasItem → Texture → Filter = Nearest` (for crisp pixel-gothic) or `Linear` (for hand-painted 2.5D):

| Character | Role | Primary Silhouette & Colors | Signature 2D Prop / FX in Godot |
| :--- | :--- | :--- | :--- |
| **Kaelen** | Vanguard / Spatial Duelist | Tattered midnight-navy coat (`#15203b`), spiky dark hair | Twin cyan blades (`#00f0ff`) + `GPUParticles2D` afterimage trail |
| **Sylphie** | Aerial Ranger / Scout | Pearl tunic (`#f8fafc`), emerald capelet (`#1e4a35`), silver braid | Transforming bow-staff + ascending `PointLight2D` Sky-Flare |
| **Bram** | Heavy Tank / Bastion | Broad bronze armor (`#784824`), horned/crested helm | Massive hexagonal Aegis Tower Shield + golden shockwave shader |
| **Vespera** | Astral Mage / Hacker | Hooded violet gown (`#3b155e`), lavender hair | Floating open Grimoire + rotating brass Astrolabe halo |
| **Tinker** | Artificer / Healer | Rust jacket (`#8f3d14`), brass goggles, potion bandolier | Wrist crossbow + 2 orbiting `Node2D` drones (`Bit-1`, `Bit-2`) |
| **Nyx** | Phantom Assassin | Obsidian shinobi suit (`#111115`), crimson scarf (`#dc2626`) | Twin chain-daggers + black ink-smoke stealth particles |
| **Sylvanus** | Realm 1 Warden | Towering stag-horned stone colossus with violet corrupted vines | Glowing chest core `PointLight2D` + Pyre-burnable vine armor |
| **Vane** | Crimson Vow Rival | Crimson-black duster coat, silver hair | Glowing blood-red kendo odachi + parryable dash slashes |

---

## 3. Free Real-Human Voice Packs & Gothic Art Assets (Drop Into `res://assets/`)

### 100% Free Real-Human English Voices (Zero AI)
1. **OpenGameArt.org (CC0 / CC-BY):** Search *"Voiceover Pack Fighter"*, *"Battle Grunts"*, and *"RPG Voice Pack"* → export as `.ogg` into `res://assets/audio/voices/{hero_id}/`.
2. **Freesound.org (Filter: CC0):** Grab real human battle shouts, metal sword parries, iron portcullis chains, and gothic church bells.
3. **itch.io (`itch.io/game-assets/free/tag-voice`):** Free indie voice actor combat packs.
4. **Archive.org (Public Domain Classic Films):** Extract dramatic vintage royal/villain lines for bosses like *Oberon* and *Chronos-Prime*.
5. **Casting Call Club (`castingcall.club`):** Post the 6-hero combat lines from `aetheria_godot4_data.json` to recruit free volunteer English anime dub VAs for your credits.

### 100% Free *Blasphemous × Swordigo* 2D Art Packs
* **Walls, Roads & Dungeons:** *Cainos — Pixel Art Top Down Basic* (`itch.io`), *Szadi Art — Rogue Fantasy Catacombs* (`itch.io`), *Maaot — Mossy Cavern* (`itch.io`).
* **Gothic UI & Icons:** *Hypnobius — Dark Ages UI* (`itch.io`), *Game-icons.net* (4,000+ CC-BY SVGs), *Kenney Input Prompts* (CC0 Keyboard + Xbox/PS controller icons).
* **Music & SFX:** *Tallbeard Studios — Free Music Loop Bundle* (CC0), *Be Not Afraid UI SFX* (`itch.io`), *Sonniss GDC Audio Bundles*.

---

## 4. How to Run & Export Your Godot 4.x Game (3 Steps)
1. Download **Godot 4.3+ (Standard edition for GDScript, ~60 MB — or .NET edition for C#)** free from `godotengine.org`.
2. Let **Google Antigravity** generate the project folder using the Master Prompt above (with `res://data/aetheria_godot4_data.json` in place).
3. Open Godot → click **Import** → select `project.godot` → press **F5** to play immediately on your laptop, or go to **Project → Export** to build a native **Windows `.exe`**, **Android `.apk`**, or **Web HTML5** build for friends!