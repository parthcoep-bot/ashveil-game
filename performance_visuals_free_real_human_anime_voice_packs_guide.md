# Aetheria: Shattered Spire — Smooth 60 FPS Engine, Better Visuals & 100% Free Real-Human Voice Packs

Drop **`aetheria_complete_map_atlas.json`** and **`aetheria_voice_and_audio_manifest.json`** into your **Google Antigravity** project folder, then follow the 3 upgrade sections below.

---

## PART 1: Where to Get 100% FREE, Real Human (Non-AI) Anime English Voices

Because you want **authentic human acting** with heavy anime-dub intensity (and zero robotic AI voices), here are the best completely free, legal sources for indie games:

### 1. Instant Free Real-Human Combat & NPC Voice Packs (CC0 / CC-BY)
Download real recorded human grunts, battle shouts, laughs, and RPG NPC greetings right now:
* **OpenGameArt.org (Voice Acting Section):** Search `"Voiceover Pack Fighter"`, `"RPG Voice Pack"`, and `"Battle Grunts"`. Look for **CC0 (Public Domain)** or **CC-BY 3.0/4.0** tags—free for commercial and indie games.
* **itch.io Free Game Assets (`itch.io/game-assets/free/tag-voice`):** Many real indie voice actors release free starter packs of anime-style combat shouts, pain grunts, and medieval/fantasy NPC barks.
* **Freesound.org (Filter: License = Creative Commons 0):** Search `"female warrior shout"`, `"male sword grunt"`, `"evil laugh"`, `"anime gasp"`. Great for layering real human effort sounds on melee swings and parries.

### 2. Get Custom Heavy Anime-Style English Voice Actors for FREE
If you want real human actors to actually shout **"ECLIPSE SEVER!"**, **"HORIZON FRACTURE!"**, and act out your **Campfire Skits** for $0:
* **Casting Call Club (`castingcall.club`):** The #1 hub where thousands of aspiring anime English dub voice actors audition for free indie RPGs to build their demo reels. Post your script from `aetheria_voice_and_audio_manifest.json` (each hero only needs ~12 short lines!) and you will get dozens of real anime-style auditions within 48 hours.
* **Reddit `r/RecordThisForFree` & `r/VoiceActing`:** Post a small, clear character sheet (e.g., *6 anime heroes, 10 combat lines each, credit in game*). Real amateur dub VAs love anime action RPG projects.

### 3. Drop-In Audio Engine Prompt (For Google Antigravity)
Paste this prompt into **Google Antigravity** so your game automatically loads real `.ogg`/`.mp3` files from `/public/audio/voices/` and runs them through the anime-dub mastering chain:

> **Prompt:**
> Build a `VoiceAudioEngine` (`src/audio/VoiceAudioEngine.ts`) that loads `aetheria_voice_and_audio_manifest.json`:
> * Preload the active party's hero combat clips (`attack_grunts`, `perfect_parry`, `skill_cast`, `ultimate`, `link_art_callout`) into Web Audio `AudioBuffer` memory when entering a Realm so there is **zero playback lag** on mobile or desktop.
> * Route every real human voice clip through the Web Audio API DSP nodes defined in `webAudioMasteringChains` (`hero_anime_punch` high-pass + 3.2kHz presence EQ + compressor; `boss_heavy_gothic` low-shelf + convolution reverb; `spirit_or_hologram` bandpass + echo).
> * Add **Voice Cooldown Throttling** (e.g., attack grunts play on 35% of swings with a `0.8s` cooldown; Ultimates and Link Arts interrupt grunts cleanly) so 6 players fighting together sound like a hype anime battle instead of overlapping noise.
> * If a `.ogg` file is not yet placed in `/public/audio/voices/`, fail silently without crashing and fall back to synthesized combat SFX.

---

## PART 2: Make the Game Run Smoother (Locked 60 FPS on Laptop & Mobile)

Paste this prompt into **Google Antigravity** to eliminate frame drops, GC stutters, and mobile battery drain across your `24,000 × 24,000` world:

> **Prompt:**
> Optimize the rendering and simulation loop (`src/engine/`) for locked 60 FPS across laptops and mid-range mobile devices:
> 1. **Offscreen Chunk Caching:** Instead of redrawing hundreds of floor tiles, roads, and static props every frame, pre-render each `1024 × 1024` chunk from `aetheria_complete_map_atlas.json` onto an offscreen `HTMLCanvasElement` (LRU cache keeping the 12 most recent chunks). Blit only visible chunks with a single `ctx.drawImage()` call.
> 2. **Object Pooling (Zero Garbage Collection Spikes):** Replace `new` / `.push()` / `.splice()` for `particles`, `projectiles`, and `floatingTexts` with pre-allocated fixed-size object pools (`Pool<T>` of 400 particles, 150 projectiles, 60 damage numbers).
> 3. **Spatial Hash Grid for Collisions:** Replace `O(N²)` projectile-vs-enemy and player-vs-obstacle loops with a `128px` cell **Spatial Hash Grid** so 6-player co-op battles with 40+ active projectiles stay under `2ms` CPU per frame.
> 4. **Fixed Timestep Simulation + Render Interpolation:** Run physics/combat at a fixed `60Hz` accumulator (`dt = 1/60`) with clamped max frame delta (`0.05s`) so high-refresh `120Hz/144Hz` monitors and laggy phones move at identical speeds.
> 5. **Adaptive Mobile DPR:** Cap canvas pixel ratio to `Math.min(window.devicePixelRatio, 1.5)` on touch devices and add a **Graphics Quality toggle** (`High / Balanced / Performance`) in Settings.

---

## PART 3: Make the Game Look Dramatically Better (2.5D Dark-Anime Polish)

Paste this prompt into **Google Antigravity** to elevate the look from prototype circles to a rich, atmospheric *Blasphemous × Anime* 2.5D action RPG:

> **Prompt:**
> Upgrade `src/engine/Renderer.ts` to read `visuals` from `aetheria_complete_map_atlas.json` and add 5 high-impact visual layers:
> 1. **2.5D Y-Sorted Depth & Cast Shadows:** Sort all heroes, enemies, trees, pillars, and shrines by their bottom `y` coordinate every frame so characters walk naturally *behind* and *in front of* ruins and trees. Draw soft directional oval ground shadows beneath every entity.
> 2. **Dynamic 2D Colored Lighting Layer:** Maintain a half-resolution offscreen lighting canvas filled with each Realm's `fogColor` / twilight darkness, then punch out soft radial colored light sources (`globalCompositeOperation = 'lighter'`) around Aether Shrines, torches, bioluminescent mushrooms in Whispering Canopy, magma rivers in Cinderfall, and glowing anime skills.
> 3. **Anime Cel-Shaded Outlines, Hit-Flash & Slash Ribbons:** Give every character and boss a crisp `2.5px` dark-ink silhouette outline. When hit, flash the entity pure white for `45ms`. Render melee attacks as tapered, glowing **Bézier Sword-Arc Ribbons** that fade over `180ms` rather than plain arcs.
> 4. **Animated Multi-Part Character Renderer (Sprite-Ready):** Upgrade heroes from circles to stylized 2.5D anime silhouettes (head + fluttering hair/scarf physics, torso/coat, animated legs, and held signature weapons: Kaelen's twin cyan blades, Bram's hexagonal tower shield, Tinker's orbiting Bit-1/Bit-2 drones, Vespera's floating grimoire) with automatic PNG/WebP sprite-sheet override whenever `/public/sprites/{heroId}.webp` exists.
> 5. **Camera Juice & Realm Weather:** Add smooth look-ahead camera bias toward the player's aim direction, subtle zoom-in (`1.08×`) during Perfect Parries and Brutal Executions, and Realm-specific weather particles (`drifting_petals`, `bioluminescent_spores`, `falling_embers`, `rising_bubbles`, `blizzard_snow`, `golden_data_streams`).