# AETHERIA: SHATTERED SPIRE — STUDIO POLISH & GAME EFFECTS FOLLOW-UP PROMPT
*(Optimized for Google Antigravity running **Gemini Flash on Medium Effort**)*

> **WHEN TO USE THIS PROMPT:**
> Run this **after** Antigravity finishes the main MMO build from `aetheria_mmo_master_antigravity_prompt.md`.
>
> **WHY THIS IS TUNED FOR GEMINI FLASH (MEDIUM EFFORT):**
> Every upgrade below is broken into **6 tight, atomic phases** with exact pixel/millisecond values, exact target files, and strict build checks after each phase. This prevents Flash from losing context, rewriting working MMO code, or leaving half-finished effects.

---

# BEGIN STUDIO POLISH FOLLOW-UP DIRECTIVE

You are now executing the **Studio Polish, VFX & Game-Feel Pass** on our working **Aetheria: Shattered Spire** MMO codebase. The core MMO server, database, combat, and 10 realms are already built—**DO NOT break or rewrite working server/database/auth/multiplayer logic.**

Work through **Phases A through F strictly in order**. After completing **EACH** phase, run `npm run typecheck` and verify zero TypeScript or console errors before moving to the next phase. Keep all particle/VFX systems object-pooled so the game stays locked at **60 FPS** on both laptops and mobile devices.

---

## PHASE A: STUDIO-GRADE COMBAT JUICE & IMPACT EFFECTS
*Target files: `client/systems/CombatFeedback.ts`, `client/engine/ParticlePool.ts`, `client/engine/WorldRenderer.ts`*

Upgrade combat feedback so every sword swing, parry, dodge, and execution feels heavy, crisp, and studio-grade:

1. **Directional Hitstop & Chromatic Split (`CombatFeedback.ts`):**
   - Add a `chromaticPulse` timer (`0..1`). Trigger it on:
     - **Perfect Parry:** `90ms` hitstop + `0.28s` chromatic RGB split (`3.5px` horizontal R/B offset on the impact ring) + `1.07x` camera micro-zoom.
     - **Brutal Execution:** `120ms` hitstop + `0.35s` crimson-gold vignette pulse + `1.10x` camera micro-zoom.
     - **Link Art Detonation:** `130ms` hitstop + `0.40s` radial shockwave ring (`radius: 20 -> 260px`) + `4px` RGB split.
2. **Anime Afterimage Ghost Trails (`WorldRenderer.ts`):**
   - Maintain a ring buffer of up to `24` afterimage ghosts (`{ x, y, spriteId, flipX, tint, alpha, life }`).
   - Emit translucent, element-tinted silhouettes every `35ms` whenever a hero performs a **Dodge Roll (`SPACE`)**, **Kaelen's Eclipse Sever**, **Nyx's Chain Grapple**, or sprints on an **Aether Steed**.
3. **Physics-Bouncing Parry Sparks & Tapered Slash Ribbons (`ParticlePool.ts`):**
   - Give spark particles vertical gravity (`vy += 520 * dt`) and a virtual ground bounce plane (`y >= groundY -> vy = -vy * 0.45`, sparks scatter along the flagstones with glowing tails).
   - Upgrade melee attack arcs into **two-layer tapered Bézier slash ribbons**: outer elemental glow (`width: 14px -> 2px`) + razor-sharp pure white inner core (`width: 4px -> 1px`) fading cleanly over `180ms`.
4. **Visceral Hit-Flash & Low-HP Heartbeat (`WorldRenderer.ts` & `HudController.ts`):**
   - Enemies flash pure white (`brightness(3.2)`) for `45ms` on hit and recoil `4px` away from the strike direction.
   - When local player HP drops below `25%`, pulse a subtle dried-crimson edge vignette (`rgba(138, 27, 27, 0.32)`) synced to a slow `1.1Hz` heartbeat.

*Phase A Gate:* Run `npm run typecheck`. Verify dodging spawns afterimages, parrying bursts bouncing gold sparks + micro-zoom, and FPS stays at 60.

---

## PHASE B: ATMOSPHERIC LIGHTING, GOD RAYS & LIVING ENVIRONMENT EFFECTS
*Target files: `client/engine/LightingEngine.ts`, `client/engine/WorldRenderer.ts`, `client/engine/ParticlePool.ts`*

Elevate the 2.5D gothic world atmosphere to *Blasphemous* / *Hades* visual quality:

1. **Volumetric Cathedral God Rays (`LightingEngine.ts`):**
   - Render `4` soft diagonal light shafts (`angle: 22deg`, warm gold `#f2d99d` at `alpha: 0.045–0.075` in Verdant/Spire, pale moonlit blue in Canopy/Frostpeak, ember orange in Cinderfall) slowly drifting across the screen in `screen`/`lighter` blend mode.
   - Spawn tiny golden dust motes (`1.5–2.5px`) that brighten softly whenever they drift through a light shaft.
2. **Multi-Layer Flickering Torch & Shrine Light Pools (`LightingEngine.ts`):**
   - Upgrade every road lantern, Shrine candle cluster, campfire, and lava fissure to emit a **2-stage light pool**: warm bright core (`rgba(255, 215, 130, 0.24)`) + soft outer penumbra (`rgba(235, 135, 45, 0.12)`) with organic dual-sine flame flicker (`sin(t*7.3)*0.5 + sin(t*13.1)*0.5`).
   - Add **Dynamic Skill Lighting**: Elemental projectiles, Link Arts, and Ultimates temporarily punch colored radial light into the half-res lighting buffer as they fly across dark corridors.
3. **Interactive Rain Puddles & Persistent Pooled Battle Decals (`WorldRenderer.ts`):**
   - Stepping through any rain puddle spawns expanding concentric ripple rings (`2` staggered rings) + `4` tiny water splash droplets.
   - Keep a fixed circular pool of `60` battle decals (blade gouges, crimson droplets, scorch rings, frost rime) that slowly fade out over `25 seconds` so battlefields look scarred after a boss fight without hurting memory.
4. **Biome Weather & Foreground Parallax Framing (`WorldRenderer.ts`):**
   - Tune each Realm's ambient particle emitter: drifting pale petals & fireflies (Verdant), glowing violet spores (Canopy), rising glowing ash embers (Cinderfall), rising bubbles (Sanctum), angled blizzard snow (Frostpeak), drifting brass sparks (Gearhart), golden data runes (Spire).
   - Render subtle `1.25x` foreground parallax silhouettes (swaying iron chains, ruined archway corners, tattered crimson banners) at the top corners of the viewport—keeping the center `85%` of the screen 100% clear for combat readability.

*Phase B Gate:* Run `npm run typecheck`. Verify zero black-box lighting glitches on resize and smooth 60 FPS across all Graphics Presets (`Ultra HD / High / Balanced / Performance`).

---

## PHASE C: CINEMATIC CAMERA, SAKUGA CUT-INS & LOOT BEAMS
*Target files: `client/engine/CameraController.ts`, `client/ui/CutsceneOverlay.ts`, `client/engine/WorldRenderer.ts`*

Add studio-level presentation to exploration, boss fights, and loot drops:

1. **Spring-Damped Camera with Aim Look-Ahead (`CameraController.ts`):**
   - Add smooth cursor/aim look-ahead (up to `55px` bias toward mouse/right-stick direction) using critically damped spring interpolation so movement feels silky and responsive.
   - Smoothly bias the camera `25%` toward an active Realm Warden Boss when fighting inside a Boss Coliseum so both player and boss stay cleanly framed.
   - Add directional camera recoil (`6px` impulse opposite the attack angle) on Heavy Finishers, Ultimates, and Boss Slams.
2. **Anime Speedlines on Sakuga Link Arts (`CutsceneOverlay.ts`):**
   - During the `1.35s` split-screen Link Art cut-in, render crisp animated radial anime speedlines behind the two hero portraits and flash the resonance name (`CRIMSON TEMPEST`, `STARFALL BREACH`, etc.) with a gold metallic sheen sweep.
3. **Boss Phase II Cathedral Bell Shockwave (`WorldRenderer.ts` & `CutsceneOverlay.ts`):**
   - At `50% HP`, expand a visible golden-crimson **Bell Soundwave Ring** across the entire arena, tint the boss with glowing cracked-armor fissures, and intensify the Realm's weather particles by `1.6x`.
4. **MMO Rarity Loot Beams (Diablo / Path of Exile Style) (`WorldRenderer.ts`):**
   - When enemies or Dungeon Vaults drop loot bags on the ground, render a crisp vertical **Pillar of Light** rising from the drop based on rarity:
     - `Common`: Soft parchment shimmer (`28px` high)
     - `Rare`: Cobalt-verdigris beam (`64px` high)
     - `Epic`: Deep violet beam (`96px` high)
     - `Legendary`: Radiant antique gold beam (`140px` high + floating sparkles)
     - `Mythic`: Crimson-gold cathedral beam (`185px` high + subtle chime on drop)
   - Ensure collected chests and loot bags burst in sparks, fade over `0.55s`, and disappear permanently.

*Phase C Gate:* Run `npm run typecheck`. Verify loot beams render cleanly, disappear on pickup, and boss Phase II transitions feel dramatic.

---

## PHASE D: STUDIO AUDIO MIXING, DYNAMIC DUCKING & FOLEY POLISH
*Target files: `client/engine/AudioManager.ts`*

Make the soundscape feel engineered like a commercial indie RPG:

1. **Dynamic Music Ducking:**
   - Whenever a Boss Roar, Cathedral Bell, Sakuga Link Art, or NPC Voice Clip plays, smoothly duck the background music bus by `-6dB` over `120ms`, hold for `1.1s`, and smoothly swell back over `600ms`.
2. **Pitch-Randomized Combat Foley (Zero Repetitive Audio):**
   - Randomize playback rate (`0.92` to `1.08`) on every sword swing, arrow loose, footstep, hit impact, and coin/shard pickup so rapid combos sound organic.
   - Add **Surface-Aware Footsteps**: detect whether the player is walking on `stone`, `cobble`, `puddle`, `carpet`, or `ash` and adjust footstep pitch/filter accordingly.
3. **Low-HP & Pause Menu Low-Pass Muffle:**
   - Route music through a Web Audio `BiquadFilterNode` (`lowpass`). Normally open at `20,000Hz`; smoothly sweep down to `900Hz` when the Pause Menu (`ESC`) is open or when HP drops below `20%` for an immersive underwater/heartbeat tension effect.
4. **Tactile Gothic UI Micro-SFX:**
   - Bind subtle, low-volume carved-stone click and antique-metal hover sounds to all HUD buttons, Inventory equip actions, and Forge tempering.

*Phase D Gate:* Run `npm run typecheck`. Verify zero Web Audio `AudioContext` errors before user gesture and clean mute/volume slider control.

---

## PHASE E: MMO SOCIAL DELIGHT, EMOTES, TRAINING DUMMIES & LEADERBOARD
*Target files: `server/social/ChatManager.ts`, `server/world/WorldSimulation.ts`, `client/ui/HudController.ts`, `client/engine/WorldRenderer.ts`*

Make the Oakhaven Hub Town feel like a living, breathing MMO city:

1. **Synced Multiplayer Emotes (`ChatManager.ts` & `WorldRenderer.ts`):**
   - Add 5 slash emotes usable in chat or via a quick Emote button: `/bow`, `/cheer`, `/kneel`, `/taunt`, `/sit`.
   - Broadcast emote state to nearby players in AOI, displaying a subtle floating gothic emote badge + animation pose on the character's micro-pixel sprite.
2. **Interactive Oakhaven Training Dummies (`WorldSimulation.ts`):**
   - Place `2` armored Training Dummies in the Oakhaven Courtyard (one standard **DPS Dummy** displaying live 5-second rolling DPS above its head; one **Parry Practice Dummy** that periodically flashes an Amber parryable telegraph so new players can practice *Blasphemous* Ripostes safely in town!).
3. **Hall of the Seventh Bell Leaderboard Monument (`server/db/CharacterRepo.ts` & `client/ui/SocialModals.ts`):**
   - Place an engraved golden **Leaderboard Obelisk** in Oakhaven Town (`[F] Inspect`). Clicking it fetches `GET /api/leaderboard` from SQLite showing Top 10 Players by **Level**, **Wardens Slain**, and **Fastest Boss Clear**—updating live as players progress.
4. **Enhanced Graphics Quality Presets (`client/ui/TutorialAndPauseModal.ts`):**
   - Wire the `Graphics Quality` setting (`Ultra HD`, `High`, `Balanced`, `Performance`) to dynamically control:
     - `Ultra HD`: Full DPR (up to `2.0`), God Rays ON, Afterimages ON, Foreground Chains ON, `600` max particles.
     - `High`: DPR `1.5`, God Rays ON, Afterimages ON, `350` max particles.
     - `Balanced`: DPR `1.25`, God Rays OFF, Afterimages ON, `200` max particles.
     - `Performance`: DPR `1.0`, half-res lighting simplified, `100` max particles (guaranteed 60 FPS on older laptops/phones).

*Phase E Gate:* Run `npm run typecheck`. Verify Training Dummies report live DPS, Parry Dummy triggers Perfect Parry sparks, Emotes sync across 2 tabs, and Leaderboard loads cleanly.

---

## PHASE F: FINAL STUDIO QA, VISUAL REGRESSION & PERFORMANCE AUDIT
*Target: Entire Workspace*

Run a strict final verification pass:
1. Run `npm run typecheck && npm run build` — must pass with **zero errors and zero warnings**.
2. Run all unit tests (`combat.test.ts`, `trade_and_db.test.ts`) and the 50-bot MMO load test (`mmo_bot_loadtest.ts`) — confirm average server tick remains `< 20ms`.
3. Visual & UX Regression Audit (verify every item is true):
   - Zero flat circle/rectangle characters, NPCs, or shrines.
   - Zero permanent yellow ring around the hero.
   - Zero opaque square boxes around sprites or walls.
   - Collected chests and loot drops cleanly burst and disappear.
   - White keycap + action labels (`LMB STRIKE`, `RMB PARRY`, etc.) remain crisp and unobstructed on `1280x720` and `390x844`.
   - Chat box never steals `WASD` movement keys when closed.
4. Print a concise summary of all Studio Effects added, test results, and the exact command to launch the finished MMO (`npm run start`).

# END STUDIO POLISH FOLLOW-UP DIRECTIVE