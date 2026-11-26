# Aetheria: Shattered Spire — Map Cleanup & Realistic Animated Hero Fix Prompt

Drop **`aetheria_realistic_world_and_rig.js`** into `src/engine/`, then paste the single prompt below into **Google Antigravity**. This strips out all the misaligned sprite-sheet wall/bush stickers and replaces the bouncing JPG hero cutout with a genuinely articulated, physics-animated 2.5D hero.

---

## Copy-Paste Cleanup & Realism Fix Prompt (For Google Antigravity)

> **MAP CLEANUP & REALISTIC ARTICULATED HERO FIX (Paste into Google Antigravity):**
>
> Look at our current renderer: slicing the multi-panel concept art sheets (`environment_sections.png`, `map_plate_a/b/c.png`) caused misaligned forest boxes and corner brackets to tile along the walls, random bush stickers to float on the floor, and a static JPG hero image to bounce up and down with a yellow ring stuck behind him.
>
> Fix ALL of this cleanly using `src/engine/aetheria_realistic_world_and_rig.js`:
>
> 1. **Strip Out All Broken Sheet-Sliced Walls, Floors & Random Stickers:**
>    * Remove all code that draws `map_plate_a/b/c.png` or `environment_sections.png` onto walls, floors, or random scattered `decorProps`.
>    * Instantiate `const worldRenderer = new CohesiveGothicWorldRenderer();` in our main renderer.
>    * Draw the ground using `worldRenderer.getGroundChunk(state.realmId, cx, cy)` (clean, staggered weathered gothic flagstones with subtle cracks, mortar moss, and rain puddles—no green ovals!).
>    * Draw roads and lanterns using `const lanterns = worldRenderer.drawRoadsAndLanterns(ctx, state.realm.roads, state.realmId, state.time)`.
>    * Draw all walls using `worldRenderer.drawWalls(ctx, state.realm.walls, state.realmId, camX, camY, width, height)` so every wall is crisp 2.5D stone masonry with brick courses and cast shadows—ZERO pasted boxes or corner brackets!
>
> 2. **Replace the Static Bouncing JPG Hero with True Articulated 2.5D Skeletal Animation:**
>    * Stop drawing `heroes_3x2.png` / `OptimizedHeroAnimator` for the player hero (a single static pose looks like a bouncing cardboard cutout).
>    * Instantiate `const heroRig = new ArticulatedHeroRig();` and:
>      * Inside `update(dt)`, call `heroRig.update(p, dt, state.time, spawnDustParticle)` for every player so their **5-node Verlet flowing cape** reacts to movement/dashes and their **legs step smoothly** with footstep dust.
>      * Inside `render()`, draw every player with `heroRig.draw(ctx, p, state.time)`.
>    * Remove any permanent yellow ring drawn around the player—the golden/white ring should ONLY appear when `p.parryTimer > 0` or `p.shield > 0`.
>
> 3. **Keep All Good Gameplay Systems Intact:**
>    * Keep our distinct multi-realm layouts (`buildUniqueRealmMap` paths/walls/hazards per realm), enterable Dungeons, moving/patrolling enemies (`LivingWorldController`), all 6 interactive NPCs, disappearing collected chests, white key-action HUD, boss cutscenes, and 60 FPS stability with zero console errors.