# Aetheria: Shattered Spire — Master Fix Prompt & Free *Blasphemous*-Style Gothic Datasets

This package fixes **every visual glitch** from your screenshots (the giant black Fog-of-War box, the flat green grid squares, the overlapping HUD, and the generic blue/cyan "AI dashboard" UI) and gives you curated **100% free gothic art datasets** to make the game look and feel like ***Blasphemous***.

---

## 1. Exact Bugs Found in Your Screenshots (And How We Fixed Them)

1. **Giant Black Rectangle in Gameplay (`image_bfb30f.png`):** Caused by a Fog-of-War / Lighting canvas that wasn't synced with `devicePixelRatio` or had a mismatched `ctx.save()/ctx.restore()` camera transform. **Fixed** in `aetheria_blasphemous_renderer_fix.js` via `renderAtmosphericLighting()`.
2. **Ugly Green Grid Squares & Random Dots:** Caused by drawing raw solid-color rectangles on a loop. **Fixed** with `getOrCreateChunk()`, which pre-renders textured, cracked, mossy ancient stone flagstones with mortar bevels and cathedral runes at 60 FPS.
3. **Overlapping HUD Elements:** `SYLVANUS (842px)` arrow overlapped Kaelen's top-left card, and the Overdrive Bar collided with the Boss Bar. **Fixed** in `aetheria_ancient_ui_theme.css` with strict non-overlapping zones.
4. **"AI-Generated" Cyan/Blue SaaS Lobby & HUD (`image_bfb6b7.png`):** Replaced `bg-slate-950` + neon cyan `rounded-2xl` cards with an authentic **Ancient Gothic Palette**:
   * **Obsidian Stone:** `#0a0807` / `#1c1714`
   * **Tarnished Antique Gold:** `#c8a45d` / `#e6c886`
   * **Dried Blood Crimson:** `#6b1414` / `#991b1b`
   * **Aged Parchment Bone:** `#e5dcc5`
   * **Sharp 2px Beveled Stone Borders** with engraved corner filigree.

---

## 2. 100% Free *Blasphemous*-Style Gothic Asset Datasets (Drop into `/public/assets/`)

Download these free packs (all CC0 or Free Indie License) to replace procedural art with hand-drawn dark gothic pixel art:

| Category | Free Pack Name | Where to Get It | What It Replaces |
| :--- | :--- | :--- | :--- |
| **Gothic Cathedral & Stone Tilesets** | **GothicVania Church / Cemetery / Town** (Ansimuz) | `itch.io` → search `"Ansimuz GothicVania"` (CC0) | Ground flagstones, cathedral arches, iron gates, gravestones |
| **Mossy Ancient Ruins** | **Mossy Cavern** & **DarkCave Assets** (Maaot) | `itch.io` → search `"Maaot Mossy Cavern"` | *Verdant Reach* & *Whispering Canopy* ruins & foliage |
| **Dark Fantasy Knight & Bosses** | **Medieval Warrior Pack 3** & **Dark Fantasy Bosses** (LuizMelo) | `itch.io` → search `"LuizMelo Medieval Warrior"` (CC0) | Kaelen, Bram, Sylvanus, and heavy *Blasphemous* animations |
| **Gothic Rogues & Necromancers** | **NightBorne Warrior** & **Necromancer** (CreativeKind) | `itch.io` → search `"CreativeKind NightBorne"` | Nyx, Vespera, Crimson Vow raiders, Crypt enemies |
| **Ancient Ornate UI Frames** | **Dark Ages UI** (Hypnobius) & **RPG Pixel UI** | `itch.io` → search `"Dark Ages UI Hypnobius"` | Health bars, boss frames, inventory slots, engraved buttons |
| **Relic & Skill Icons (4,000+ SVGs)** | **Game-icons.net** | `game-icons.net` (CC-BY) | Tint all SVGs to `#c8a45d` (antique gold) or `#e5dcc5` (bone) |
| **Souls / Blasphemous SFX** | **Be Not Afraid UI SFX** + **Sonniss GDC Foley** | `itch.io` / `sonniss.com` | Heavy sword parries, cathedral bells, shrine chimes |

### Free Gothic Visuals Manifest (`src/data/gothic_assets_dataset.json`)
```json
{
  "theme": "blasphemous_ancient_gothic",
  "palette": {
    "stoneVoid": "#0a0807",
    "stonePanel": "#1c1714",
    "goldAntique": "#c8a45d",
    "crimsonBlood": "#991b1b",
    "parchmentBone": "#e5dcc5",
    "verdigrisAether": "#3b6e75"
  },
  "spriteSheets": {
    "kaelen": "/assets/sprites/heroes/kaelen_gothic.webp",
    "sylphie": "/assets/sprites/heroes/sylphie_gothic.webp",
    "bram": "/assets/sprites/heroes/bram_gothic.webp",
    "vespera": "/assets/sprites/heroes/vespera_gothic.webp",
    "tinker": "/assets/sprites/heroes/tinker_gothic.webp",
    "nyx": "/assets/sprites/heroes/nyx_gothic.webp"
  },
  "tilesets": {
    "verdant_reach": "/assets/tilesets/gothic_mossy_ruins.webp",
    "whispering_canopy": "/assets/tilesets/gothic_twilight_catacomb.webp",
    "cinderfall_wastes": "/assets/tilesets/gothic_obsidian_basalt.webp",
    "aether_spire": "/assets/tilesets/gothic_cathedral_gold.webp"
  }
}
```

---

## 3. MASTER FIX PROMPT — Copy & Paste Directly into Google Antigravity

Drop **`aetheria_ancient_ui_theme.css`** and **`aetheria_blasphemous_renderer_fix.js`** into your project's `src/` folder, then paste this exact prompt into **Google Antigravity**:

> **MASTER FIX PROMPT (Paste into Google Antigravity):**
> Perform a complete visual overhaul and bug-eradication pass on our game to make it **100% glitch-free** with an authentic **ancient dark-gothic (*Blasphemous*) aesthetic**:
>
> 1. **Fix the Giant Black Fog-of-War Box & Background Glitches:**
>    * Replace our current canvas renderer and broken fog-of-war code with `BlasphemousGothicRenderer` from `src/aetheria_blasphemous_renderer_fix.js`.
>    * Ensure `ctx.setTransform(dpr, 0, 0, dpr, 0, 0)` runs at the start of every frame, `ctx.save()` and `ctx.restore()` are strictly balanced, and the half-res `lightCanvas` resizes cleanly on window resize so **no black clipping box ever appears**.
>    * Remove all flat green tile squares/dots—use the cached `1024×1024` weathered stone flagstone chunks, 2.5D Y-sorted pillars/shrines, flickering torchlight pools, and multi-part gothic hero silhouettes.
>
> 2. **Replace the Generic Blue/Cyan UI with the Ancient Gothic Theme:**
>    * Import `src/aetheria_ancient_ui_theme.css` globally and remove all neon cyan (`cyan-400`, `sky-400`, `slate-950`, `rounded-2xl`) Tailwind classes from the Lobby and HUD.
>    * Use the ancient color palette (Obsidian `#0a0807`, Antique Gold `#c8a45d`, Dried Blood `#991b1b`, Bone Parchment `#e5dcc5`) with sharp `2px` engraved borders and `Cinzel` / `EB Garamond` typography.
>
> 3. **Fix All HUD Overlaps & Gameplay Glitches:**
>    * Enforce strict non-overlapping HUD zones: Player Vitality in `.hud-top-left`, Realm Name + Boss Bar cleanly stacked in `.hud-top-center`, Minimap in top-right, and Skill Bar in bottom-center. Clamp off-screen boss compass arrows with `90px` margin so they never overlap HUD cards.
>    * Fix player spawn/camera initialization so the hero is **always centered on screen** at full HP (`hp = maxHp`, `soulIntegrity = 6`) on game start, and clamp `dt = Math.min(0.05, rawDt)` so switching browser tabs never teleports the player or kills them instantly.
>    * Verify zero console errors, zero undefined references, and clean `npm run dev` + `node server.js` startup on both desktop and mobile viewports.