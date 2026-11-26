# Aetheria: Shattered Spire — Master Free Resources, Datasets & Integration Kit

This all-in-one guide combines every **100% free / open-source** art pack, real-human voice source, music/SFX bundle, open-source game library, asset optimization pipeline, JSON manifest dataset, and copy-paste **Google Antigravity** prompt you need to elevate *Aetheria: Shattered Spire* to studio quality at **$0 cost**.

---

## 1. Curated Free Resource Directory

### A. 2D Dark-Fantasy Sprites, Tilesets & UI Icons
| Resource | License | Best Used For | Where to Search / Download |
| :--- | :--- | :--- | :--- |
| **Mossy Cavern & 2D DarkCave Assets** (Maaot) | Free / CC | *Whispering Canopy*, *Hollow Catacombs*, sub-dungeons | `itch.io` → search `"Maaot Mossy Cavern"` |
| **Pixel Art Top Down – Basic** (Cainos) | Free | *Verdant Reach* grass, stone ruins, props, shrines | `itch.io` → search `"Cainos Pixel Art Top Down"` |
| **Necromancer & NightBorne Warrior** (CreativeKind) | Free | Dark-anime enemies, *Crimson Vow* raiders, mini-bosses | `itch.io` → search `"CreativeKind NightBorne"` |
| **Fantasy Knight** (aamatniekss) | Free | Base melee animation reference for *Kaelen* / *Bram* | `itch.io` → search `"aamatniekss Fantasy Knight"` |
| **Dark Ages UI** (Hypnobius) | Free | *Blasphemous*-style gothic HUD frames, boss HP bars | `itch.io` → search `"Dark Ages UI Hypnobius"` |
| **Game-icons.net (4,000+ SVGs)** | CC-BY 3.0 | 6 Soul Cores, 16 Relics, Tinker's alchemy, skill icons | `game-icons.net` (download as tintable `.svg`) |
| **Kenney.nl – Input Prompts & Particle Pack** | CC0 (Public Domain) | Custom Keybinding icons (WASD/Mouse/Touch) + elemental FX | `kenney.nl/assets` |

### B. Free Music & Souls-Like Sound Effects
| Resource | License | Best Used For |
| :--- | :--- | :--- |
| **Tallbeard Studios – FREE Music Loop Bundle** (`itch.io`) | CC0 | 200+ seamless exploration, town, and dungeon loops |
| **Orchestral Fantasy WIZARDS** (`itch.io`) | Free | Boss themes for *Sylvanus*, *Ignis-Valkyrie*, and *Aurelia* |
| **Be Not Afraid UI / Menu SFX** (`itch.io`) | Free | *Dark Souls* / *Blasphemous* Shrine chimes & Boss Felled stingers |
| **Sonniss GDC Game Audio Bundles** (`sonniss.com`) | Royalty-Free | Real metal sword parries, footsteps, bowstrings, fire & wind foley |

### C. 100% Free Real-Human Anime English Voices (Zero AI Voices)
* **Instant Combat Grunts & Barks:**
  * **OpenGameArt.org** → Voice Acting section (`"Voiceover Pack Fighter"`, `"Battle Grunts"`, `"RPG Voice Pack"` — filter for **CC0** / **CC-BY**).
  * **itch.io** → `itch.io/game-assets/free/tag-voice` (real indie voice actor starter packs).
  * **Freesound.org** → filter by **CC0** (`"female warrior shout"`, `"male sword grunt"`, `"anime gasp"`).
* **Custom Heavy Anime-Dub Voice Acting for $0:**
  * **Casting Call Club (`castingcall.club`)** — Post the short combat lines from `aetheria_voice_and_audio_manifest.json` (~12 lines per hero). Aspiring English anime dub VAs audition for free to build demo reels.
  * **Reddit (`r/RecordThisForFree` & `r/VoiceActing`)** — Post your 6-hero anime action RPG cast sheet with credit in the game's title screen.

### D. Open-Source Web Libraries & Tools
| Tool / Package | Install / Download | What It Upgrades |
| :--- | :--- | :--- |
| **PixiJS (`pixi.js`)** | `npm install pixi.js` | GPU WebGL 2D renderer — unlocks dynamic lighting, bloom, and 1,000+ Link Art particles at 60 FPS |
| **Howler.js (`howler`)** | `npm install howler` | Smooth Realm-to-Boss music crossfades, spatial audio, and automatic mobile browser audio unlocking |
| **nipplejs (`nipplejs`)** | `npm install nipplejs` | Smooth, floating, pressure-sensitive virtual joystick for mobile LAN players |
| **Tiled Map Editor** | `mapeditor.org` (Free Desktop App) | Paint your `64,000 × 64,000` Realm maps visually and export `.json` chunks |
| **Socket.io + Express** | `npm install express socket.io` | Offline Same-Wi-Fi LAN multiplayer (<15ms latency) + 4-digit Room Codes |

### E. Free Hosting & Local Testing Stack ($0)
* **Same Wi-Fi LAN:** Run `node server.js` on your laptop → friends open `http://192.168.x.x:3000`.
* **Instant Free Online Test Link from Localhost:** `npx cloudflared tunnel --url http://localhost:3000`.
* **Permanent Free Frontend Hosting:** **Cloudflare Pages** or **itch.io**.

---

## 2. Project Setup & Asset Optimization Pipeline

### Step 1: Install the Open-Source Upgrade Libraries
Run this inside your **Google Antigravity** terminal:
```bash
npm install pixi.js howler nipplejs express socket.io
```

### Step 2: Organize Your `public/assets/` Folder
Drop downloaded free assets into this exact structure so the dataset and Antigravity prompts find them automatically:
```text
public/
  assets/
    sprites/
      heroes/          # kaelen.webp, sylphie.webp, bram.webp, vespera.webp, tinker.webp, nyx.webp
      enemies/         # wolf.webp, golem.webp, crimson_raider.webp, clockwork_knight.webp
      bosses/          # sylvanus.webp, oberon.webp, ignis_valkyrie.webp, aurelia.webp
      particles/       # kenney_spark.webp, kenney_smoke.webp, slash_ribbon.webp
    tilesets/          # verdant_reach.webp, whispering_canopy.webp, cinderfall.webp, etc.
    icons/
      skills/          # SVG icons from game-icons.net
      relics/          # SVG icons from game-icons.net
      inputs/          # Kenney Input Prompts (key_w.webp, mouse_left.webp, mouse_right.webp)
    audio/
      music/           # bgm_verdant.ogg, bgm_boss_warden.ogg, bgm_aurelia_finale.ogg
      sfx/             # parry_clang.ogg, sword_slash.ogg, shrine_chime.ogg, execution_boom.ogg
      voices/          # Real human .ogg clips: kaelen/, sylphie/, bram/, vespera/, tinker/, nyx/, npcs/
    maps/              # Exported Tiled JSON chunks (e.g., verdant_0_0.json)
```

### Step 3: Keep Your Game Lightweight (Under 50 MB Total)
1. **Convert PNGs to `.webp`** (cuts image size by ~70% with full transparency) using free tools like `squoosh.app` or `cwebp`.
2. **Convert WAVs to `.ogg` (or `.mp3` at 96–128 kbps)** using free **Audacity** or `ffmpeg` so mobile friends on your Wi-Fi load in under 2 seconds.
3. **Lazy-Load by Realm:** Only preload `verdant_reach` assets on startup; stream other Realm textures/music only when the player approaches a Realm Portal.

---

## 3. Master Asset, Audio & Library Dataset (`src/data/assets_manifest.json`)

Save the JSON below as **`src/data/assets_manifest.json`** in your Antigravity project. Your renderer, audio engine, and keybinding UI will read directly from this file.

```json
{
  "meta": {
    "manifestVersion": "1.0.0",
    "game": "Aetheria: Shattered Spire",
    "basePath": "/assets/",
    "fallbackToProceduralIfMissing": true
  },
  "engineConfig": {
    "renderer": {
      "library": "pixi.js",
      "maxMobileDpr": 1.5,
      "antialias": true,
      "bloomEnabled": true,
      "dynamicLightingHalfRes": true
    },
    "audio": {
      "library": "howler",
      "musicCrossfadeMs": 1200,
      "masterVolume": 0.85,
      "musicVolume": 0.55,
      "sfxVolume": 0.85,
      "voiceVolume": 0.95,
      "voiceGruntCooldownMs": 800
    },
    "mobileControls": {
      "library": "nipplejs",
      "mode": "dynamic",
      "zoneColor": "#38bdf8",
      "joystickSizePx": 110,
      "autoAimRadiusPx": 460
    }
  },
  "sprites": {
    "heroes": {
      "kaelen":  { "sheet": "sprites/heroes/kaelen.webp",  "frameSize": 64, "palette": ["#121a2f", "#00f0ff"] },
      "sylphie": { "sheet": "sprites/heroes/sylphie.webp", "frameSize": 64, "palette": ["#f8fafc", "#10b981"] },
      "bram":    { "sheet": "sprites/heroes/bram.webp",    "frameSize": 80, "palette": ["#78350f", "#fbbf24"] },
      "vespera": { "sheet": "sprites/heroes/vespera.webp", "frameSize": 64, "palette": ["#3b0764", "#fde047"] },
      "tinker":  { "sheet": "sprites/heroes/tinker.webp",  "frameSize": 64, "palette": ["#ea580c", "#84cc16"] },
      "nyx":     { "sheet": "sprites/heroes/nyx.webp",     "frameSize": 64, "palette": ["#09090b", "#dc2626"] }
    },
    "particles": {
      "spark": "sprites/particles/kenney_spark.webp",
      "smoke": "sprites/particles/kenney_smoke.webp",
      "slashRibbon": "sprites/particles/slash_ribbon.webp"
    }
  },
  "uiIcons": {
    "elements": {
      "gale":   { "icon": "icons/skills/wind-slap.svg",    "tint": "#10b981" },
      "pyre":   { "icon": "icons/skills/fire-ring.svg",    "tint": "#f97316" },
      "tide":   { "icon": "icons/skills/water-splash.svg", "tint": "#38bdf8" },
      "terra":  { "icon": "icons/skills/stone-pile.svg",   "tint": "#f59e0b" },
      "volt":   { "icon": "icons/skills/lightning-arc.svg","tint": "#84cc16" },
      "astral": { "icon": "icons/skills/star-swirl.svg",   "tint": "#a855f7" }
    },
    "inputPrompts": {
      "Mouse0": "icons/inputs/mouse_left.webp",
      "Mouse2": "icons/inputs/mouse_right.webp",
      "Space":  "icons/inputs/key_space.webp",
      "KeyQ":   "icons/inputs/key_q.webp",
      "KeyE":   "icons/inputs/key_e.webp",
      "KeyF":   "icons/inputs/key_f.webp",
      "KeyX":   "icons/inputs/key_x.webp"
    }
  },
  "audio": {
    "musicByRealm": {
      "realm_01_verdant_reach":      "audio/music/bgm_verdant.ogg",
      "realm_02_whispering_canopy":  "audio/music/bgm_canopy.ogg",
      "realm_03_cinderfall_wastes":  "audio/music/bgm_cinderfall.ogg",
      "realm_04_sunken_sanctum":     "audio/music/bgm_sanctum.ogg",
      "realm_05_frostpeak_citadel":  "audio/music/bgm_frostpeak.ogg",
      "realm_06_clockwork_gearhart": "audio/music/bgm_gearhart.ogg",
      "realm_07_aether_spire":       "audio/music/bgm_spire.ogg",
      "realm_08_sunken_catacombs":   "audio/music/bgm_catacombs.ogg",
      "realm_09_crimson_badlands":   "audio/music/bgm_badlands.ogg",
      "realm_10_astral_origin_core": "audio/music/bgm_origin_core.ogg"
    },
    "bossMusic": {
      "standardWarden": "audio/music/bgm_boss_warden.ogg",
      "finalAurelia":   "audio/music/bgm_aurelia_finale.ogg"
    },
    "sfx": {
      "swordSlash":     "audio/sfx/sword_slash.ogg",
      "perfectParry":   "audio/sfx/parry_clang.ogg",
      "poiseBreak":     "audio/sfx/poise_shatter.ogg",
      "brutalExecute":  "audio/sfx/execution_boom.ogg",
      "linkArtCutIn":   "audio/sfx/link_art_chime.ogg",
      "shrineActivate": "audio/sfx/shrine_chime.ogg",
      "bossFelled":     "audio/sfx/boss_felled_stinger.ogg"
    },
    "realHumanVoices": {
      "policy": "Real human voice clips only (CC0 / CC-BY / Casting Call Club)",
      "heroes": {
        "kaelen":  { "parry": "audio/voices/kaelen/parry_01.ogg",  "ult": "audio/voices/kaelen/ult_horizon.ogg" },
        "sylphie": { "parry": "audio/voices/sylphie/parry_01.ogg", "ult": "audio/voices/sylphie/ult_feather.ogg" },
        "bram":    { "parry": "audio/voices/bram/parry_01.ogg",    "ult": "audio/voices/bram/ult_suplex.ogg" },
        "vespera": { "parry": "audio/voices/vespera/parry_01.ogg", "ult": "audio/voices/vespera/ult_starfall.ogg" },
        "tinker":  { "parry": "audio/voices/tinker/parry_01.ogg",  "ult": "audio/voices/tinker/ult_mecha.ogg" },
        "nyx":     { "parry": "audio/voices/nyx/parry_01.ogg",     "ult": "audio/voices/nyx/ult_crimson.ogg" }
      }
    }
  },
  "tiledMapLoader": {
    "chunkPattern": "maps/{realmId}_{chunkX}_{chunkY}.json",
    "fallbackToProceduralChunk": true,
    "layers": ["ground", "decor", "collision", "foreground"]
  }
}
```

---

## 4. Copy-Paste Prompts for Google Antigravity

Run these **4 prompts one by one** inside **Google Antigravity** after saving `src/data/assets_manifest.json`.

### Prompt 1 — Upgrade Renderer to PixiJS WebGL (60 FPS + Dynamic Lighting & Bloom)
> **Prompt:**
> Upgrade our 2D Canvas renderer (`src/engine/Renderer.ts`) to **PixiJS (`pixi.js`)** reading `src/data/assets_manifest.json`:
> 1. **Graceful Asset Loading:** Try loading hero/enemy `.webp` sprite sheets and Kenney particle textures from `assets_manifest.json`. If a file is missing during development, automatically fall back to our procedural cel-shaded anime silhouettes so the game never crashes.
> 2. **2.5D Y-Sorting & Layering:** Create separate `PIXI.Container` layers (`groundLayer`, `shadowLayer`, `entityLayer` with `sortableChildren = true`, `fxLayer` with additive blending, and `lightingLayer`).
> 3. **GPU Glow & Hit-Flash:** Use WebGL additive blending for elemental weapon trails, Link Art explosions, bioluminescent mushrooms, and Amber/Crimson *Blasphemous* parry telegraphs, plus a `45ms` white tint flash on enemy hits.
> 4. **Mobile Performance:** Cap PixiJS `resolution` to `Math.min(window.devicePixelRatio, 1.5)` on touch devices and reuse pooled `PIXI.Sprite` particles for zero GC stutters.

### Prompt 2 — Build the Howler.js Music, SFX & Real-Human Voice Manager
> **Prompt:**
> Create `src/audio/AudioManager.ts` powered by **Howler.js (`howler`)** reading `audio` from `src/data/assets_manifest.json` and `aetheria_voice_and_audio_manifest.json`:
> 1. **Seamless Music Crossfades:** Automatically fade (`1200ms`) between each Realm's exploration loop (`musicByRealm`) and `bossMusic` whenever a player enters or leaves a Realm Warden's arena.
> 2. **Real-Human Voice Playback with Cooldown Throttling:** Play hero battle grunts, Perfect Parry callouts, and Ultimate shouts from `realHumanVoices`, ensuring Ultimates/Link Arts cleanly interrupt grunts and enforcing an `800ms` cooldown so 6 co-op players never create audio clutter.
> 3. **Web Audio Synth Fallback:** If any `.ogg` file is not yet downloaded into `/public/assets/audio/`, silently fall back to our built-in Web Audio API synthesizer without logging errors.
> 4. **Settings Integration:** Connect Master, Music, SFX, and Voice volume sliders in the Pause/Settings modal (`Escape`) directly to `AudioManager` and persist them in `localStorage`.

### Prompt 3 — Integrate `nipplejs` Mobile Joystick & Kenney Input Prompt Icons
> **Prompt:**
> Upgrade `src/input/InputManager.ts` and the HUD using **nipplejs** and the **Kenney Input Prompts** + **Game-icons.net SVGs** defined in `src/data/assets_manifest.json`:
> 1. **Dynamic Floating Mobile Joystick:** Replace the static touch circle with `nipplejs` (`mode: 'dynamic'`) bound to the left half of the screen on touch devices, feeding normalized `(dx, dy)` vectors into player movement and Aether Mount steering.
> 2. **SVG Skill & Relic Icons:** Render the tinted `game-icons.net` `.svg` icons for all 6 Elemental Soul Cores, 16 Relics, and the bottom Action Bar.
> 3. **Live Keybinding Prompt Badges:** Whenever a player remaps a key in the Settings menu (e.g., remapping Parry to `Shift` or `Mouse2`), display the matching Kenney icon from `uiIcons.inputPrompts` (or a clean text badge fallback) on the HUD and floating `[F] Execute / Interact` prompts.

### Prompt 4 — Connect Tiled Map Editor `.json` Chunks to the 10-Realm Mega-World
> **Prompt:**
> Update `src/world/WorldGenerator.ts` so our `64,000 × 64,000` 10-Realm chunk streaming engine supports handcrafted **Tiled Map Editor** `.json` chunks alongside procedural terrain:
> * When streaming chunk `(realmId, chunkX, chunkY)`, first check if `/assets/maps/{realmId}_{chunkX}_{chunkY}.json` exists (e.g., for handcrafted Hub Towns like Oakhaven, Ignis Forge, or Boss Arenas).
> * If found, parse Tiled's `ground`, `decor`, `collision`, and `foreground` layers directly into the PixiJS chunk container.
> * If not found, fall back seamlessly to our deterministic seeded procedural generator so you can hand-craft key towns and boss arenas in Tiled while the vast open world generates automatically.

---

## 5. Quick Free-License Attribution Checklist (`CREDITS.txt`)

Whenever you ship your game on **itch.io** or **Cloudflare Pages**, drop a `CREDITS.txt` file in your project root for any **CC-BY** assets you used (CC0 assets require no credit, though crediting is always appreciated):

```text
AETHERIA: SHATTERED SPIRE — OPEN-SOURCE & CREATIVE COMMONS CREDITS
- Icons: Game-icons.net (CC-BY 3.0)
- UI & Particles: Kenney.nl (CC0)
- Audio / SFX: Sonniss GDC Audio Bundles, Tallbeard Studios (CC0), OpenGameArt contributors
- Real-Human Voice Cast: [List your Casting Call Club / itch.io / OpenGameArt VA names here]
- Open-Source Engine Libraries: PixiJS (MIT), Howler.js (MIT), nipplejs (MIT), Socket.io (MIT)
```