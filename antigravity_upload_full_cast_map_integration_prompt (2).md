// ... existing code ...
> 4. **Extra 60 FPS Performance Optimizations:**
>    * Cap canvas DPR to `Math.min(window.devicePixelRatio || 1, 2)` on desktop and `1.5` on mobile, cull off-screen enemies/props outside the camera viewport, and avoid creating new `Image` or `Canvas` objects inside `render()` or `update()`.

---

## Step 5: Fix Invisible Dark-Armored Heroes (Nyx/Kaelen) & Clean Weapon Overlay

Replace `src/engine/aetheria_optimized_video_sprite_baker.js` with the updated file above, then paste this quick fix into **Google Antigravity**:

> **INVISIBLE HERO & ANIMATION POLISH FIX PROMPT (Paste into Google Antigravity):**
>
> 1. Replace `src/engine/aetheria_optimized_video_sprite_baker.js` with the updated outline-protected version so dark-armored heroes like **Nyx** and **Kaelen** are **100% solid and visible** (never erased by background removal) and corner bracket marks are cropped out cleanly.
> 2. In `drawHero()`, **only** call `drawUniqueHeroWeaponFX(ctx, p, state.time)` when `p.swingAnim > 0` (during an active attack swing) so a duplicate floating kunai/sword does not hover over the animated hero sprite while standing idle—since the animated hero artwork already holds their real weapon!
> 3. Also slightly inset the NPC/Villain slice padding (`padX = colW * 0.07`, top/bottom inset `+2%`) in `aetheria_sheet_slicer_and_loader.js` so faint corner crop marks around **Barnaby** and **Elder Veyra** are completely removed.