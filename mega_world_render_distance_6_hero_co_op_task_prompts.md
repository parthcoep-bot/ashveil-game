# Aetheria: Shattered Spire — Mega-World (`64k × 64k` per Realm), Render Distance & 6-Hero Co-op Task Prompts

Drop **`aetheria_coop_roles_and_mega_world.json`** into your `src/data/` folder in **Google Antigravity**, then run these 4 prompts in order.

### Quick Note on Map Scale Math
Your player sprite is `32 × 32` pixels (`1,024 px²`).
* Each individual Realm in `aetheria_coop_roles_and_mega_world.json` is **`64,000 × 64,000` pixels** (`4,096,000,000 px²`)—which is **4,000,000× larger** than the player's footprint and **2,000×** the player's width.
* Across **10 separate Realm Maps** (the original 7 + 3 secret/post-game Realms: *Hollow Catacombs*, *Crimson Badlands*, and *The Origin Core*), your game has **10× more playable land** than a single 24k map—and because each Realm streams in `1024 × 1024` chunks, it uses almost **zero extra RAM**.
* *(If you ever want an even bigger single map, you can change `mapWidth`/`mapHeight` in the JSON to `128000` or `480000` and the chunk engine will still run at 60 FPS—just keep Aether Mounts enabled so crossing it stays fun!)*

---

## Prompt 1 — Multi-Realm `64,000 × 64,000` Streaming Engine & Realm Portals *(Paste into Google Antigravity)*

> **Prompt:**
> Upgrade `src/world/WorldGenerator.ts` and `server.js` to load `aetheria_coop_roles_and_mega_world.json`:
> 1. **10 Standalone `64,000 × 64,000` Realm Maps:** Instead of placing all realms on one tiny canvas, treat each entry in `megaWorldRealms` as its own massive `64,000 × 64,000` streamed world (`62 × 62` chunks of `1024px`). Generate procedural terrain, roads, landmarks, 4–6 Shrines, 3–4 Sub-Dungeons, and the Realm Warden Boss deterministically from `(realm.id + chunkX + chunkY)`.
> 2. **Seamless Realm Gate Portals:** Render glowing **Realm Portals** at every `portalExits` coordinate. When the party (or an individual player) enters a portal, smoothly transition to the target Realm map, unload old chunks from memory, and stream the new Realm's chunks.
> 3. **Server Interest Management (`serverInterestRadiusPx: 1600`):** In `server.js`, track which `realmId` and `(x, y)` each of the 6 players is in. Only broadcast nearby enemies and projectiles within `1600px` of each player so all 6 players can split up to explore opposite corners of a `64,000 × 64,000` map with **zero network lag**.

---

## Prompt 2 — Strict Render Distance, Dynamic Fog-of-War & Shared Party Scouting *(Paste into Google Antigravity)*

> **Prompt:**
> Implement a true **Render Distance & Fog-of-War Exploration System** (`src/world/FogOfWar.ts` + `Renderer.ts`) using `renderDistanceAndExploration` from `aetheria_coop_roles_and_mega_world.json`:
> 1. **Hard Render Distance (`920px`) & Soft Vision Radius (`560px`):** Only render terrain details, enemies, loot chests, and secrets inside the player's active vision radius. Outside `560px`, smoothly fade the screen edges into atmospheric dark twilight fog (`unexploredColor`), and stop rendering entities beyond `920px` so players genuinely have to explore the massive map.
> 2. **Shared 6-Player Cartography:** Maintain a lightweight `Uint8Array` Fog-of-War grid (`256px` cells) for each Realm. Whenever *any* of the 6 teammates walks into an unexplored area, broadcast the revealed cell index to the party so everyone's World Atlas (`M`) updates live in real time.
> 3. **Sylphie's Sky-Scout Flare & Rally Beacons:**
>    * When Sylphie uses her exploration task (`Sky-Scout Flare`), expand the party's vision radius to `1,800px` for `12s` and reveal nearby secrets/elites on the minimap.
>    * Let any player drop a **Rally Beacon** (45s cooldown) so teammates exploring 30,000px away can click the beacon on the World Map (`M`) to warp straight to them for a boss or dungeon.

---

## Prompt 3 — 6-Hero Role-Specific Co-op Tasks & Synchronized Vaults *(Paste into Google Antigravity)*

> **Prompt:**
> Implement `heroSpecificCoopTasks` and `sharedPartyCoopFeatures` from `aetheria_coop_roles_and_mega_world.json` inside `src/coop/RoleTaskSystem.ts`:
> * **World Obstacles Tied to Specific Heroes:** Spawn role-locked world interactions across every `64,000 × 64,000` Realm:
>   * **Kaelen:** Shimmering *Cyan Rift Walls* that only break when hit by Eclipse Sever.
>   * **Sylphie:** *Sky-Scout Flares* (render distance boost) + *Aerial Boss Weak-Point Rings* to ground flying Wardens.
>   * **Bram:** *Cracked Megaliths* & *Heavy Pressure Gates* + physical *Safe-Cone Shielding* behind Aegis Bastion during boss screen-wide beams.
>   * **Vespera:** *Locked Golden Architect Terminals* (activate Sky-Bridges & dispel Illusion Fog) + *Boss Firewall Glyph Circles* to shatter boss invulnerability shields.
>   * **Tinker:** *Portable Warming Campfires* (counter Frostpeak Hypothermia), *Broken Sky-Rails*, and *Nano-Mist Cleanse Zones*.
>   * **Nyx:** *Stealth Laser/Alarm Gates* (slip through in Shadow Veil to pull rear levers for the team) + *Crimson Mark* (+35% party damage on bosses).
> * **Synchronized Co-op Vaults (`coopVault`):** At each Realm's `coopVault` coordinates, require the listed heroes (`requiredRoles`) to activate their class sigils within a `6-second` window to unlock mythic Relics and Weapon blueprints.
> * **Solo / Small-Party Failsafe:** If a party has fewer than 6 players (e.g., 2–3 friends), allow players to summon the missing Starfall AI heroes (`🤖`) who will automatically run to and perform their class's role task when pinged!

---

## Prompt 4 — Aether Mounts, Co-op Ping Wheel & Party Coordination HUD *(Paste into Google Antigravity)*

> **Prompt:**
> Add high-speed exploration and team coordination UX so traversing `64,000 × 64,000` Realms with 5–6 friends feels fast, social, and intuitive:
> 1. **Aether Hover-Mounts (`KeyX` / Mobile Mount Button):** Out of combat, players can summon an elemental Aether Mount (`2.15×` movement speed, glowing trail) to cross giant biomes quickly. Taking damage or attacking smoothly dismounts into combat.
> 2. **Co-op Tactical Ping Wheel (`KeyG` hold / Mobile Ping Button):** Lets any player drop glowing directional world markers (*"Scout Here"*, *"Need Vespera/Bram/Kaelen!"*, *"Boss Vulnerable!"*, *"Link Art Ready!"*) that appear as off-screen compass arrows for teammates even if they are outside render distance.
> 3. **6-Way Resonance Overdrive Bar:** Add a shared golden **Starfall Party Gauge** at the top of the HUD that fills whenever any teammate completes a Role Task, Perfect Parry, or Link Art. At `100%`, any player can trigger a 3-second synchronized prompt for all teammates to unleash a massive **6-Way Starfall Resonance Overdrive**.