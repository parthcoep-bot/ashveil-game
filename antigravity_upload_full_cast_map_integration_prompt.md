// ... existing code ...
> 2. In `drawHero()`, **only** call `drawUniqueHeroWeaponFX(ctx, p, state.time)` when `p.swingAnim > 0` (during an active attack swing) so a duplicate floating kunai/sword does not hover over the animated hero sprite while standing idle—since the animated hero artwork already holds their real weapon!
> 3. Also slightly inset the NPC/Villain slice padding (`padX = colW * 0.07`, top/bottom inset `+2%`) in `aetheria_sheet_slicer_and_loader.js` so faint corner crop marks around **Barnaby** and **Elder Veyra** are completely removed.

---

## Step 6: Remove the Dark Square Box Around Animated Heroes (Make KAL Look as Clean as Barnaby!)

Replace `src/engine/aetheria_optimized_video_sprite_baker.js` with the newly cleaned file above, then paste this short instruction into **Google Antigravity**:

> **REMOVE DARK SQUARE BOX FIX (Paste into Google Antigravity):**
> Replace `src/engine/aetheria_optimized_video_sprite_baker.js` with the updated file and initialize it with `new OptimizedHeroAnimator({ staticImageUrl: '/assets/sheets/heroes_3x2.png', useVideo: false })`.
>
> This permanently removes the dark rectangular video-background box around **Kaelen (KAL)** and all 6 heroes by using the clean transparent `heroes_3x2.png` cutouts with 60 FPS 2.5D breathing, rising elemental aura motes, bouncy run stride, directional lean, and attack lunge—matching Barnaby's crisp transparent look!