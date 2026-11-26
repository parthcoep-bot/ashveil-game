# Aetheria: Shattered Spire — HD Realism, High-Resolution & Studio Quality Master Prompt

Upload your current game files into **Google Antigravity**, then paste the single **Master Prompt** below to dramatically increase the game's **resolution, realistic lighting, textures, physics, and overall visual fidelity** while integrating every polish feature (skippable tutorial, white key-action HUD, boss cutscenes, clean walls, Easter eggs, and multiplayer).

---

## Copy-Paste Master Prompt (For Google Antigravity)

> **MASTER HD REALISM & HIGH-RESOLUTION UPGRADE PROMPT:**
>
> Upgrade **Aetheria: Shattered Spire** (`localhost:3000`) to a **high-resolution, realistic 2.5D dark-fantasy visual and technical standard** (inspired by the atmospheric depth of *Blasphemous*, *Diablo II: Resurrected*, and *Hades*), while keeping all gameplay systems, multiplayer, and polish features completely glitch-free and locked at 60 FPS.
>
> ### 1. True High-Resolution & Crisp Rendering Pipeline (Native Retina / 2K / 4K)
> * **Full High-DPI Scaling:** Render the game canvas at true native display resolution (`dpr = Math.min(window.devicePixelRatio || 1, 2.5)` on desktop and `2.0` on mobile) with a **Resolution Scale** selector (`100%`, `125%`, `150%`, `Native Ultra`) inside `Settings`.
> * **Crisp Anti-Aliasing & High-Density Textures:** Eliminate blurry upscaling and blocky flat-color shapes. Upgrade chunk ground textures to **high-resolution (`1024×1024` at `2×` internal pixel density)** procedural/textured stone tiles with multi-layered grain, micro-cracks, beveled mortar seams, moss fibers, pebbles, puddles, and weathered stains baked once into an offscreen LRU chunk cache.
> * **WebGL / PixiJS Shader Acceleration (with Automatic High-DPI Canvas2D Fallback):** Use WebGL shaders when available for real-time **bloom**, **soft vignette**, **subtle filmic tone-mapping**, and **normal-mapped surface lighting** so stone walls, armor, and puddles react realistically to torches and elemental skills.
>
> ### 2. Realistic 2.5D Lighting, Dynamic Shadows & Atmospheric Depth
> * **Dynamic Cast Shadows:** Cast soft, angled real-time shadows from every stone wall, pillar, lantern post, tree, boss, and hero. Shadows should subtly shift direction and length based on the nearest bright light source (Shrines, road lanterns, fire skills).
> * **Realistic Torchlight & Volumetric Feel:** Replace flat circles of light with **multi-layered warm radial light pools** (bright amber core + soft orange penumbra + subtle organic flame flicker), plus **drifting volumetric light shafts (god rays)** angling down across courtyards and boss coliseums.
> * **Wet-Stone Reflections & Environmental Life:** Add subtle shimmering reflections on rain-slicked cobblestones near water/shrines, gentle wind-sway on foliage and hanging banners, floating dust motes in light beams, rising ember sparks with glowing tails, and ambient fireflies/ash per Realm.
>
> ### 3. Realistic Character Shading, Cloth Physics & Visceral Combat Impact
> * **High-Resolution Articulated Characters (Zero Circles/Flat Blocks):** Upgrade all 6 heroes (**Kaelen, Sylphie, Bram, Vespera, Tinker, Nyx**), NPCs, mobs, and Boss Wardens with layered rim-lighting (catching warm torchlight on their armor edges), metallic weapon specular highlights, grounded footstep dust puffs, and realistic multi-segment **flowing cape/scarf physics** that react to movement speed and dashes.
> * **Automatically Load High-Res Sprites/Textures:** Support high-resolution `.webp` / `.png` sprite sheets and PBR diffuse/normal textures in `/public/assets/` whenever present, falling back seamlessly to our high-detail layered renderer.
> * **Realistic Combat Physics & Impact Juice:**
>   * **Perfect Parry (`RMB`):** Burst of bright physics-simulated metal sparks that arc with gravity and bounce off the stone floor, `90ms` hitstop freeze, subtle shockwave distortion ring, and crisp metallic steel-on-steel foley.
>   * **Persistent Battle Decals:** Leave fading blade gouges, scorch marks, frost patches, and crimson droplets on the flagstones during fights (pooled up to 60 decals for zero memory bloat).
>   * **Spring-Damped Cinematic Camera:** Smooth look-ahead camera toward the aim direction, micro-zoom (`1.06×`) on Parries/Executions, and directional camera recoil on heavy hits.
>
> ### 4. High-Resolution Handcrafted UI/UX & Full Polish Integration
> * **Razor-Sharp Vector/High-DPI HUD:** Ensure all text, borders, and health bars render razor-sharp on 1080p/1440p/4K screens using our handcrafted dark-fantasy typography (`Pirata One`, `Cinzel`, `Crimson Pro`, `JetBrains Mono`) and ancient stone/antique-gold/dried-blood palette.
> * **Include Every Polish Feature Cleanly:**
>   1. **Skippable 2-Step Controls Tutorial** on first launch (`Skip Tutorial [ESC]`) + replayable from Pause Menu.
>   2. **Optimized White Key-Action Bottom Bar** (every keycap in pure crisp `#ffffff` paired with its exact action name: `LMB STRIKE`, `RMB PARRY`, `SPACE DODGE`, `Q SKILL`, `E ULTIMATE`, `F USE / EXEC`, `R FLASK`, `TAB SWAP CORE`, `X STEED`).
>   3. **Souls-Style Health & Boss Bars** with smooth delayed white damage-trail animations and Poise/Stagger gauges.
>   4. **Skippable Letterbox Boss Cutscenes** (smooth camera pan, boss roar, dramatic quote, `Skip Cutscene [SPACE]`).
>   5. **Clean Walled Roads & Zones** (zero unnecessary mid-road blocking walls; only purposeful perimeter ramparts, locked story gates, and glowing cracked secret walls).
>   6. **All 4 Easter Eggs** (Coiled Bonfire Sword, Golden Bell Dev Statue, Giggling Mimic Chest, `Up Up Down Down` secret code) + **Real Pause Menu (`Esc`)**, **Auto-Save / Continue Journey**, **Objective Tracker**, **Combo Style Rank (`D`–`SS`)**, **Achievements**, **Play-Anywhere Multiplayer (Unique Hero & Name)**, **Controller Support**, and **Real-Human Voice Packs**.
>
> ### 5. Graphics Quality Presets & Locked 60 FPS Optimization
> * Add a **Graphics Quality** selector inside `Settings` (`Ultra HD`, `High`, `Balanced`, `Performance`) that dynamically adjusts resolution scale, shadow softness, bloom, and max particle count.
> * Use **object pooling** for particles, sparks, and projectiles, frustum culling for off-screen walls/lights, and clamped fixed-timestep updates (`dt <= 0.05s`) so there are zero stutters, zero black-box lighting glitches, and zero console errors on both laptops and phones.

---

## Optional: 100% Free 2K/4K Realistic Textures (CC0 Public Domain)

If you want real photographic stone, moss, and metal surfaces inside `/public/assets/textures/` for Antigravity to load onto your flagstones and walls:

| Source | License | What to Grab (Download 1K `.jpg`/`.webp` for fast web loading) |
| :--- | :--- | :--- |
| **Poly Haven (`polyhaven.com/textures`)** | CC0 (Public Domain) | *Medieval Cobblestone*, *Mossy Stone Wall*, *Cracked Castle Floor*, *Rusted Iron* (includes Diffuse + Normal maps) |
| **AmbientCG (`ambientcg.com`)** | CC0 (Public Domain) | *PavingStones*, *RockMoss*, *BricksMedieval*, *MetalPlates* |
| **Sonniss GDC Audio (`sonniss.com`)** | Royalty-Free | Realistic steel sword parries, stone footsteps, torch crackles, and thunder/wind ambiance |