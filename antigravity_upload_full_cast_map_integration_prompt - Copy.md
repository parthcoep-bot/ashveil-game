# Aetheria: Shattered Spire — Upload Your Character & Map Sheets into Google Antigravity

## Step 1: Save Your Uploaded Images with These Exact Names

Upload the images we generated into `public/assets/sheets/` inside your **Google Antigravity** workspace:

| Uploaded Image | Save Path in Antigravity |
| :--- | :--- |
| **NPCs, Minor Villains & Major Villains Sheet** (Elder Veyra, Master Kael, Saria, Barnaby, Eldred, Blind Beggar, 6 Cultists/Mobs, 6 Bosses) | `public/assets/sheets/sheet_npcs_villains.png` |
| **Walled Bastion & Ruined Interior Map Blocks** (Walls, arches, roads, iron gates, Prie-Dieu Shrine, chests, lanterns) | `public/assets/sheets/sheet_tiles_bastion.png` |
| **Underground, Cavern, Bridges & Sewer Map Blocks** (Caves, viaduct bridges, rope bridges, levers, cages, glowing mushrooms) | `public/assets/sheets/sheet_tiles_caverns.png` |
| **6 Heroes & Side Villains Sheet** (Kaelen, Sylphie, Bram, Vespera, Tinker, Nyx + Vane, Ember Sentinel, Corrupted Alchemist, Shadow-Stalker) | `public/assets/sheets/sheet_heroes.png` |

Also place these three files in `src/`:
* `src/data/aetheria_full_cast_story_map.json`
* `src/engine/aetheria_sheet_slicer_and_loader.js`
* `src/engine/aetheria_living_world_ai_engine.js`

---

## Step 2: EMERGENCY FIX PROMPT — Living Animations, Hero Sprites, Moving Side Villains & Interactive NPCs

Paste this prompt directly into **Google Antigravity** to fix every single issue shown in your latest screenshots:

> **LIVING ANIMATION, HERO SPRITES, MOVING VILLAINS & INTERACTIVE NPC FIX PROMPT (Paste into Google Antigravity):**
>
> Update `src/engine/aetheria_sheet_slicer_and_loader.js` and add `src/engine/aetheria_living_world_ai_engine.js` to fix all 5 issues in our current build:
>
> 1. **Use Real Illustrated Hero Sprites (`sheet_heroes.png`) & Remove Cartoon Circle Fallback:**
>    * `AetheriaSheetAtlas` now automatically slices `hero_kaelen`, `hero_sylphie`, `hero_bram`, `hero_vespera`, `hero_tinker`, `hero_nyx`, plus `vil_crimson_vane`, `vil_ember_sentinel`, `vil_corrupted_alchemist`, and `vil_shadow_stalker` from `public/assets/sheets/sheet_heroes.png`.
>    * Render the player and all party heroes using `sheetAtlas.drawAnimatedCharacter(ctx, 'hero_' + p.heroId, p.x, p.y, { isMoving, flipX, attackProg, parryActive, hitFlash, time })`.
>    * **Remove the permanent yellow circle** drawn around the player—only draw a brief flash ring when `parryTimer > 0` or `shield > 0`.
>
> 2. **Eliminate the Static "Picture Stuck to Screen" Look (2.5D Procedural Animation for Everyone):**
>    * Replace all static `drawImage` character calls with `sheetAtlas.drawAnimatedCharacter(...)` for **all Heroes, NPCs, Side Villains, and Bosses**.
>    * Every character must visibly **breathe when idle** (squash & stretch), **hop, lean forward, flip direction, and kick up footstep dust when walking**, **pull back during attack telegraphs**, **lunge forward on swings with a glowing Bézier slash arc**, and **shake/flash white on hit**.
>
> 3. **Make All Side Villains Actively Patrol, Chase & Fight (`LivingWorldController`):**
>    * Instantiate `const livingWorld = new LivingWorldController({ moveWithWallSlide, spawnProjectile, spawnDust, damagePlayer, openDialogue, showToast, unlockGate, playSfx })`.
>    * Call `livingWorld.updateVillains(state.enemies, state.players, dt, state.time)` every frame so every Side Villain (Rogue Stalker, Penitent Guard, Aether Cultist, Corrupted Lancer, Ash-Born Slinger, Void Spawn) **actively patrols when idle, alerts (`!`) when you approach, chases smoothly around walls, kites/shoots or dashes, and winds up parryable Amber / unparryable Crimson attacks**.
>
> 4. **Make ALL 6 NPCs Interactive (`[F]` Prompt + Turn to Face Player + Real Services):**
>    * Call `const nearNpc = livingWorld.updateNPCs(state.npcs, localPlayer)` every frame so Barnaby the Keep, Elder Veyra, Master Kael, Priestess Saria, Hermit Eldred, and The Blind Beggar turn to face the player and display the **`[F] Speak to <Name>`** prompt whenever the player walks within `130px`.
>    * When the player presses **`F`** near any NPC, call `livingWorld.interactWithNPC(nearNpc, state, localPlayer)` so every single NPC opens our gothic Story Dialogue Box and executes their real service (Gate unlock, Weapon Forging, Soul Fracture Cleansing, Hearth Ale Flask refill, Boss Tips, and Blind Beggar Secret Relic Quest).
>
> 5. **Fix the Beige Rectangle Behind Breakable Walls & Improve Dialogue Box Design:**
>    * Ensure `wall_breakable` uses the updated `AetheriaSheetAtlas` so its outer parchment rectangle is 100% transparent (only the cracked gothic masonry renders, with a subtle pulsing amber crack highlight).
>    * Ensure the NPC Dialogue Box uses our antique-gold gothic stone border (`Pirata One` speaker header + `Crimson Pro` `21px` parchment text) with clean `[SPACE] Continue` and `[ESC] Skip` white keycaps.