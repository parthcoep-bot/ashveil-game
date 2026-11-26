# Aetheria: Shattered Spire — *Swordigo × Blasphemous* Walls, Roads, Storyline & Free Resources Kit

Drop **`aetheria_zones_walls_story_dataset.json`** into your `src/data/` folder in **Google Antigravity**. Then use the free tileset packs and the 3 copy-paste prompts below to turn your plain open field into a rich, walled dark-fantasy adventure with paved roads, locked gates, secret rooms, and an unforgettable story.

---

## 1. 100% Free Resources for Walls, Roads, Castles & *Swordigo / Blasphemous* Environments

All of these packs are **free** (CC0 or free indie license) and give you real stone walls, cobblestone roads, iron gates, torches, and treasure chests:

| Asset Pack | Source & Search Term | What It Gives Your Game |
| :--- | :--- | :--- |
| **Cainos — Pixel Art Top Down: Basic** | `itch.io` → *"Cainos Pixel Art Top Down Basic"* | Stone walls with 2.5D height, stairs, cobblestone roads, mossy ruins, statues, and chests (**Best match for Verdant Reach & Swordigo feel**) |
| **Szadi Art — Rogue Fantasy Catacombs / Prison** | `itch.io` → *"Szadi Art Rogue Fantasy Catacombs"* | Gothic stone walls, iron portcullis gates, flickering wall torches, cracked breakable walls (**Best match for Blasphemous feel**) |
| **Anokolisa — Legacy Fantasy: High Forest & Castle** | `itch.io` → *"Anokolisa Legacy Fantasy"* | Rich dark-fantasy forest paths, ruined stone pillars, arches, and mossy cliff edges |
| **Maaot — 2D DarkCave & Mossy Cavern** | `itch.io` → *"Maaot Mossy Cavern"* | Bioluminescent jungle walls, hanging vines, and underground corridors for *Whispering Canopy* |
| **Kenney — Dungeon Pack / RPG Urban Pack** | `kenney.nl/assets` (CC0 Public Domain) | Clean road tiles, wooden bridges, barrels, crates, levers, and town props |
| **OpenGameArt — Gothic Castle Tileset** | `opengameart.org` → *"Gothic Castle Tileset"* | Cathedral carpets, stained-glass floor reflections, and ornate boss arena columns |

---

## 2. Copy-Paste Prompts for Google Antigravity

Run these **3 prompts one by one** so Antigravity builds the walled zones, roads, interactive gates, and storyline cleanly with zero bugs.

### Prompt 1 — Build 2.5D Stone Walls, Cobblestone Roads & Smooth Wall-Sliding Collision
> **Prompt (Paste into Google Antigravity):**
> Load `src/data/aetheria_zones_walls_story_dataset.json` into our world and renderer (`src/aetheria_blasphemous_renderer_fix.js`):
> 1. **Render Paved Roads (`zone.roads`):** Before drawing entities, draw every road polyline using `roadStyles` (weathered cobblestone, mossy flagstones, or crimson cathedral carpet) with dark stone border curbing and flickering wrought-iron **Road Lanterns** placed automatically every `torchSpacing` pixels along the path (casting warm torchlight pools in our lighting layer!).
> 2. **Render 2.5D Solid Stone Walls (`zone.walls`):** Draw every wall rectangle with real vertical depth—a darker brick **front face** (`heightPx: 48`), a lighter beveled **top cap**, mossy cracks, and a soft ground drop-shadow—so the world feels like enclosed *Blasphemous* / *Swordigo* courtyards and corridors instead of a flat empty field.
> 3. **Smooth Circle-vs-AABB Wall Collision:** Prevent players, AI allies, enemies, and projectiles from passing through any solid wall or locked `iron_gate`. Resolve X and Y axes independently so characters **slide smoothly along walls** without ever snagging or getting stuck.
> 4. **Zone Transitions:** When a player walks east through the open gate from `zone_01_oakhaven_courtyard` (`x > 2400`) into `zone_02_pilgrims_road` (and then `zone_03_ancient_sanctum`), seamlessly stream the next zone's walls, roads, and encounters and display the new zone banner.

### Prompt 2 — *Swordigo*-Style Exploration: Locked Gates, Levers, Breakable Secret Walls & Chests
> **Prompt (Paste into Google Antigravity):**
> Implement interactive dungeon exploration mechanics from `aetheria_zones_walls_story_dataset.json`:
> 1. **Breakable Cracked Walls (`style: "breakable_wall"`):** Render glowing amber hairline cracks on these walls. When hit by 3 heavy attacks, a Pyre/Terra skill, or Bram's Seismic Slam, shatter the wall with flying stone debris particles and a heavy rumble SFX, revealing hidden treasure alcoves and shortcuts (just like *Swordigo* and *Blasphemous*).
> 2. **Locked Iron Portcullis Gates & Levers:** Render locked `iron_gate` objects as heavy spiked wrought-iron bars blocking the road. When a player interacts (`F`) with the linked `lever` (or finishes Elder Veyra's story dialogue), smoothly animate the iron gate sliding open, pan the camera briefly to show the gate opening, and play a heavy iron-chain sound effect.
> 3. **Treasure Chests & Lore Tablets:** Add interactive ornate chests (`type: "chest"`) that pop open with golden light and award Relics/materials directly into the player's inventory, plus glowing carved `lore_tablet` stones along the roads.

### Prompt 3 — Cinematic Storyline & Road-Trigger Director
> **Prompt (Paste into Google Antigravity):**
> Build a `StoryDirector` (`src/story/StoryDirector.ts`) powered by `storyline` and `storyTriggers` in `aetheria_zones_walls_story_dataset.json`:
> 1. **Automatic Road & Zone Triggers:** Whenever the player enters any `storyTriggers` radius (for the first time), smoothly trigger the matching `storyline.events[eventId]`:
>    - If `arcCard` is present, display our ancient-gold gothic Chapter/Boss Title Card.
>    - If `cameraPanTo` is set, smoothly glide the camera to highlight the Shrine, Gate, or Boss for `durationMs` before returning to the player.
>    - Display the gothic bottom-screen **Story Dialogue Box** with character portraits, names, roles, and typewriter text (`Space` / `Enter` / Click to advance, `Esc` to skip).
> 2. **Boss Coliseum Lock-In:** When `trg_04_boss_intro` fires in `zone_03_ancient_sanctum`, slam the entrance portcullis shut behind the party, awaken **Sylvanus**, and only reopen the gate + activate the **Realm Portal to Whispering Canopy** once Sylvanus is defeated.
> 3. **Co-op Sync:** In LAN multiplayer, broadcast triggered story events and unlocked gates/levers via `server.js` so all 2–6 players experience the story and opened shortcuts together.