<!-- ... existing code ... -->
> 2. **Unique Sword, Bow, Shield & Weapon Designs + Custom Slash Trails:**
>    * Import `drawUniqueHeroWeaponFX` from `src/engine/aetheria_living_world_ai_engine.js` and call `drawUniqueHeroWeaponFX(ctx, p, state.time)` right after drawing each hero sprite.
>    * Remove any old generic straight-line sword drawing so every hero displays their own unique, detailed gothic-anime weapon (Kaelen's gold-hilted cyan **Sky-Iron Saber** + twin-layer spatial crescent slash, Bram's **Runic Greatsword** + golden cleave, Nyx's curved crimson **Whisper & Fang** kunai + cross-slash, Sylphie's **Zephyr Recurve Bow**, Vespera's floating **Codex Grimoire**, and Tinker's **Brass Crossbow**).

---

## Step 4: Upload & Optimize Your Animated 6-Hero Video + 3×2 Picture (60 FPS Baker)

### 1. Save Your Uploaded Files in These Exact Paths
* Save the **3×2 Guild Starfall Hero Picture** as: `public/assets/sheets/heroes_3x2.png`
* Save the **Animated 6-Hero Video** as: `public/assets/sheets/heroes_animated.mp4`
* Drop **`aetheria_optimized_video_sprite_baker.js`** into: `src/engine/aetheria_optimized_video_sprite_baker.js`

### 2. Copy-Paste Master Optimization Prompt for Google Antigravity

> **OPTIMIZED VIDEO-TO-SPRITE ANIMATION & 60 FPS PERFORMANCE PROMPT (Paste into Google Antigravity):**
>
> Integrate `OptimizedHeroAnimator` from `src/engine/aetheria_optimized_video_sprite_baker.js` to render all 6 playable Guild Starfall heroes (**Kaelen, Sylphie, Bram, Vespera, Tinker, Nyx**) using `public/assets/sheets/heroes_3x2.png` and `public/assets/sheets/heroes_animated.mp4` at a locked **60 FPS**:
>
> 1. **Zero-Lag Startup Baking (NEVER Decode `<video>` Inside the Render Loop):**
>    * Instantiate `const heroAnimator = new OptimizedHeroAnimator({ staticImageUrl: '/assets/sheets/heroes_3x2.png', videoUrl: '/assets/sheets/heroes_animated.mp4', frameCount: 10, frameSize: 160, fps: 8 });` and call `heroAnimator.init()` once when the app boots.
>    * Heroes will immediately render cleanly from `heroes_3x2.png` on frame 1, and as soon as the 10 transparent `ImageBitmap` frames finish baking from `heroes_animated.mp4` (taking ~0.5s in the background), the video decoder is released from memory and all 6 heroes automatically switch to smooth ping-pong animation with **zero CPU overhead**.
>
> 2. **In-Game Animated Hero Rendering:**
>    * Inside `drawHero(ctx, p)`, call `heroAnimator.drawHero(ctx, p.heroId, p.x, p.y, { time: state.time, isMoving: Math.hypot(p.vx || 0, p.vy || 0) > 12, flipX: Math.cos(p.angle) < 0, attackProg: p.swingAnim > 0 ? (1 - p.swingAnim / 0.22) : 0, parryActive: p.parryTimer > 0, hitFlash: p.hitFlash > 0 })`.
>    * Remove any fallback circle/rectangle/cartoon hero drawing and remove the permanent yellow circle around the player (show shield/parry rings only when `p.parryTimer > 0 || p.shield > 0`).
>    * Keep `drawUniqueHeroWeaponFX(ctx, p, state.time)` for slash trails when `p.swingAnim > 0` so weapon swings match the animated hero artwork seamlessly.
>
> 3. **Animated Lobby Character Select Cards:**
>    * Add a small `110×110` `<canvas>` preview inside each of the 6 Hero Cards on the Title/Lobby screen and update them using `heroAnimator.drawLobbyPreview(canvasEl, hero.id, now / 1000)` while the lobby is visible (stop updating lobby canvases once gameplay starts to save GPU/battery).
>
> 4. **Extra 60 FPS Performance Optimizations:**
>    * Cap canvas DPR to `Math.min(window.devicePixelRatio || 1, 2)` on desktop and `1.5` on mobile, cull off-screen enemies/props outside the camera viewport, and avoid creating new `Image` or `Canvas` objects inside `render()` or `update()`.