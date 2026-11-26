<!-- ... existing code ... -->
> 5. **Fix the Beige Rectangle Behind Breakable Walls & Improve Dialogue Box Design:**
>    * Ensure `wall_breakable` uses the updated `AetheriaSheetAtlas` so its outer parchment rectangle is 100% transparent (only the cracked gothic masonry renders, with a subtle pulsing amber crack highlight).
>    * Ensure the NPC Dialogue Box uses our antique-gold gothic stone border (`Pirata One` speaker header + `Crimson Pro` `21px` parchment text) with clean `[SPACE] Continue` and `[ESC] Skip` white keycaps.

---

## Step 3: Fix Collected Chests/Items Disappearing + Unique Sword & Weapon Designs

Paste this prompt into **Google Antigravity** after updating `src/engine/aetheria_living_world_ai_engine.js`:

> **COLLECTIBLE DESPAWN & UNIQUE SWORD/WEAPON DESIGN PROMPT (Paste into Google Antigravity):**
>
> Update our interaction loop and hero renderer using the new helpers in `src/engine/aetheria_living_world_ai_engine.js`:
>
> 1. **Make Collected Chests, Easter Eggs & Pickups Cleanly Disappear:**
>    * When the player presses **`F`** on any chest or secret Easter egg, call `livingWorld.collectInteractable(it, state, localPlayer)`.
>    * Call `livingWorld.updateCollectibles(state.realm.interactables, state.pickups, localPlayer, state, dt)` every frame so collected chests/secrets play a `0.55s` golden sparkle fade-out (`ctx.globalAlpha = Math.max(0, it.despawnTimer / 0.55)`) and are **permanently spliced out of `state.realm.interactables`** (and dropped shards/orbs magnetically fly into the player and disappear on touch).
>    * Never show the `[F]` prompt for any item where `it.collected === true`.
>
> 2. **Unique Sword, Bow, Shield & Weapon Designs + Custom Slash Trails:**
>    * Import `drawUniqueHeroWeaponFX` from `src/engine/aetheria_living_world_ai_engine.js` and call `drawUniqueHeroWeaponFX(ctx, p, state.time)` right after drawing each hero sprite.
>    * Remove any old generic straight-line sword drawing so every hero displays their own unique, detailed gothic-anime weapon (Kaelen's gold-hilted cyan **Sky-Iron Saber** + twin-layer spatial crescent slash, Bram's **Runic Greatsword** + golden cleave, Nyx's curved crimson **Whisper & Fang** kunai + cross-slash, Sylphie's **Zephyr Recurve Bow**, Vespera's floating **Codex Grimoire**, and Tinker's **Brass Crossbow**).