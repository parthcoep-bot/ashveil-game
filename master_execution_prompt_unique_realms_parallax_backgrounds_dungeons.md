# Aetheria: Shattered Spire — Multi-Realm Overhaul, Theme Backgrounds & Dungeons Prompt

Follow these 2 quick steps to make every Realm look completely different, add real theme-matching parallax backgrounds, and enable enterable underground Dungeons (ready for your upcoming dungeon designs).

## Step 1: Verify Your Uploaded Sheet Filenames

Place your generated map sheets inside `public/assets/sheets/` with these exact names, and drop **`aetheria_multi_realm_dungeon_engine.js`** into `src/engine/`:

| Generated Image | Save Path in Project |
| :--- | :--- |
| Gothic Boundaries, Dungeons & Gates Sheet | `public/assets/sheets/map_plate_a.png` |
| Wastelands, Citadels & Industrial Sheet | `public/assets/sheets/map_plate_b.png` |
| Land Tiles, Natural Assets & Parallax Scenery Sheet | `public/assets/sheets/map_plate_c.png` |
| Verdant / Cinderfall / Frostpeak / Spire Sections Sheet | `public/assets/sheets/environment_sections.png` |
| 6-Hero 3×2 Character Sheet | `public/assets/sheets/heroes_3x2.png` |
| NPCs, Minor & Major Villains Sheet | `public/assets/sheets/sheet_npcs_villains.png` |

---

## Step 2: Paste This Master Prompt into Google Antigravity

> **MULTI-REALM DISTINCT MAPS, PARALLAX BACKGROUNDS & DUNGEONS PROMPT (Paste into Google Antigravity):**
>
> Integrate `UnifiedMapAtlas`, `buildUniqueRealmMap`, `REALM_THEMES`, and `DungeonManager` from `src/engine/aetheria_multi_realm_dungeon_engine.js` into our game engine and renderer to fix repeated maps, add real theme-matching backgrounds, and enable enterable Dungeons:
>
> 1. **Load All Map Sheets Once (Zero Glitches / Zero Beige Boxes):**
>    * Instantiate `const mapAtlas = new UnifiedMapAtlas(); await mapAtlas.loadAll();` and `const dungeonMgr = new DungeonManager();` during game boot.
>    * Because `UnifiedMapAtlas` uses normalized `(0..1)` coordinates and automatic parchment flood-fill removal, replace any old hardcoded pixel slicers (`64x64` guesses) with `mapAtlas.get(tileId)`.
>
> 2. **Real Theme-Matching Parallax Game Screen Backgrounds:**
>    * At the start of every frame in `Renderer.render()`, call `mapAtlas.drawParallaxBackdrop(ctx, width, height, camera.x, camera.y, activeMap.theme)` BEFORE drawing the world chunks.
>    * Leave a subtle scenic border around the outer northern/southern edges of the map (or render ground chunks only within `[0..map.width, 0..map.height]`) so the player clearly sees the live parallax forest, volcanic mountains, frozen citadel, or starry aether cosmos behind the stone ramparts!
>    * Render ground chunks using `mapAtlas.get(activeMap.theme.groundTile)` and `altGroundTile` (with `ctx.imageSmoothingEnabled = false` / crisp DPR scaling) and draw every wall using `mapAtlas.get(wl.tile)` so there are zero blurry textures or mismatched seams.
>
> 3. **Every Realm Looks & Plays Completely Different:**
>    * Replace our old uniform `buildRealmLayout(realmId)` with `buildUniqueRealmMap(realmId)` so each of the 7 Realms has its own distinct geometry, roads, walls, props, and hazards:
>      * **Verdant Reach:** Walled courtyard + oak trees + weeping statues + southern lever detour.
>      * **Whispering Canopy:** Winding S-curve twilight forest trail + glowing mushroom groves + thorn briars.
>      * **Cinderfall Wastes:** Split Twin-Bridge canyon over a central **Lava Hazard Pit** (`dps: 22` if stepped in) + campfires & basalt walls.
>      * **Sunken Sanctum:** Zig-zag submerged viaduct bridges over **Abyssal Water Hazards** + glowing cavern backdrops.
>      * **Frostpeak Citadel:** Stepped frozen fortress courtyard + ice blocks + blizzard snow + frozen iron gates.
>      * **Clockwork Gearhart & The Aether Spire:** Diamond cathedral ring + rusted cogs / golden spire walls + starry nebula backdrop.
>    * Render `activeMap.decorProps` Y-sorted alongside characters, and apply `activeMap.hazards` damage-over-time cleanly with visual ember/splash feedback.
>
> 4. **Enterable Underground Dungeons (Ready for Upcoming Custom Dungeon Designs):**
>    * Render every `type: 'dungeon_entrance'` interactable using `mapAtlas.get('prop_dungeon_arch')` (a dramatic dark stone cavern/vine arch) with a glowing `[F]` prompt.
>    * When the player presses `F` at a `dungeon_entrance`, call `const dng = dungeonMgr.enterDungeon(it.dungeonId, state.realmId, player.x, player.y)`, swap the active map to `dng`, clear the chunk cache, spawn the dungeon's enemies & Vault Chest, and display the Dungeon Title Banner.
>    * When the player presses `F` at `type: 'dungeon_exit'`, call `const ret = dungeonMgr.exitDungeon()` and return them smoothly to their exact saved `(realmId, x, y)` outside the dungeon entrance!
>    * Expose `window.registerCustomDungeonDesign = (id, cfg) => dungeonMgr.registerCustomDungeonDesign(id, cfg)` so I can drop in my custom dungeon designs next without rewriting the engine.
>
> 5. **Keep All Previous Fixes Intact & Glitch-Free:**
>    * Preserve `OptimizedHeroAnimator` (`useVideo: false` for zero dark boxes around heroes), `LivingWorldController` (moving/patrolling side villains, all 6 interactive NPCs, disappearing collected chests), white key-action HUD, boss cutscenes, and 60 FPS stability with zero console errors.