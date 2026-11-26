# Aetheria: Shattered Spire — Replace Boxy Sprites with Real 2D Character, NPC & Shrine Art

Right now your **UI/HUD and lighting look awesome**, but the in-world characters (**Elder Veyra**, **Master Kael**, **Kaelen**), the **Shrine**, the **lanterns**, and the **road** are still drawing flat rectangles.

Upload **`aetheria_gothic_sprites_pack.js`** into `src/` in **Google Antigravity**, then paste the prompt below to immediately replace every rectangle with illustrated 2D gothic art.

---

## 1. Copy-Paste Prompt for Google Antigravity

> **SPRITE & ART REPLACEMENT PROMPT (Paste into Google Antigravity):**
>
> Import `GothicSpriteAtlas` and `drawTexturedCobbleRoad` from `src/aetheria_gothic_sprites_pack.js` into our main renderer and replace every flat rectangle character, NPC, shrine, lantern, chest, enemy, and road:
>
> 1. **Instantiate Atlas:** Create `const spriteAtlas = new GothicSpriteAtlas();` once in the renderer constructor.
> 2. **Heroes (All 6 Starfall Characters):** In `drawHero()`, call `spriteAtlas.drawAnchored(ctx, 'hero_' + p.heroId, p.x, p.y, 76, 90, { flipX: Math.cos(p.angle) < 0, bob: Math.sin(p.anim) * 3 })`. Remove the old `fillRect` blocky hero drawing code and remove the yellow circle around the player unless a shield/parry is actively triggered.
> 3. **NPCs (Elder Veyra & Master Kael):**
>    * Render **Elder Veyra** using `spriteAtlas.drawAnchored(ctx, 'npc_veyra', it.x, it.y, 76, 92, { bob: Math.sin(time * 2) * 1.5 })`.
>    * Render **Master Kael** (with his hammer & glowing forge anvil) using `spriteAtlas.drawAnchored(ctx, 'npc_kael', it.x, it.y, 92, 96, { bob: Math.sin(time * 2.5) * 1.2 })`.
> 4. **Aether Shrine, Road Lanterns & Chests (No More Boxes):**
>    * Render Shrines with `spriteAtlas.drawAnchored(ctx, 'prop_shrine', it.x, it.y, 108, 128)`.
>    * Render Road Lanterns with `spriteAtlas.drawAnchored(ctx, 'prop_lantern', lx, ly, 46, 68)` so they look like curved wrought-iron gothic streetlamps with warm amber glow.
>    * Render Treasure Chests with `spriteAtlas.drawAnchored(ctx, 'prop_chest', it.x, it.y, 58, 52)`.
> 5. **Enemies & Boss Sylvanus:**
>    * Render regular enemies with `spriteAtlas.drawAnchored(ctx, 'enemy_mob', e.x, e.y, 74, 88, { flipX: e.vx < 0, hitFlash: e.hitFlash > 0 })`.
>    * Render Boss Sylvanus with `spriteAtlas.drawAnchored(ctx, 'boss_sylvanus', e.x, e.y, 165, 185, { hitFlash: e.hitFlash > 0 })`.
> 6. **Fix the Road Shape:** Replace the flat brown road stroke with `drawTexturedCobbleRoad(ctx, rd.pts, rd.w, rd.style)` so the road has weathered cobblestone seams and clean square intersections (no awkward rounded end-cap sticking over the main road).

---

## 2. Optional: Best 100% Free Internet Sprite Packs to Drop Into `/public/assets/sprites/`

Because `GothicSpriteAtlas` automatically checks `/public/assets/sprites/<key>.webp` first, you can also download any of these **100% free** pixel-art / gothic sprite packs and drop them in with zero code changes:

| What It Replaces | Free Pack Name (Search on itch.io / OpenGameArt) | File Name to Save As |
| :--- | :--- | :--- |
| **Shrine, Statues, Stone Pillars, Chests, Cobblestone** | **Cainos — Pixel Art Top Down: Basic** (`itch.io`, Free) | `prop_shrine.webp`, `prop_chest.webp` |
| **Gothic Torches, Iron Gates, Dark Walls** | **Szadi Art — Rogue Fantasy Catacombs** (`itch.io`, Free) | `prop_lantern.webp` |
| **NPCs (Elder Sage & Blacksmith)** | **CraftPix / OpenGameArt — Free Medieval Village NPCs** | `npc_veyra.webp`, `npc_kael.webp` |
| **Dark-Fantasy Heroes & Knights** | **LuizMelo — Martial Hero / Medieval King Pack** (`itch.io`, CC0) | `hero_kaelen.webp`, `hero_bram.webp` |
| **Gothic Bosses & Enemies** | **CreativeKind — NightBorne / Necromancer** (`itch.io`, Free) | `enemy_mob.webp`, `boss_sylvanus.webp` |