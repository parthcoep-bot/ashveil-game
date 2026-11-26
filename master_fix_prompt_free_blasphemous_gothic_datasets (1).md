<!-- ... existing code ... -->
>    * Fix player spawn/camera initialization so the hero is **always centered on screen** at full HP (`hp = maxHp`, `soulIntegrity = 6`) on game start, and clamp `dt = Math.min(0.05, rawDt)` so switching browser tabs never teleports the player or kills them instantly.
>    * Verify zero console errors, zero undefined references, and clean `npm run dev` + `node server.js` startup on both desktop and mobile viewports.

---

## 4. EMERGENCY FIX PROMPT — Laptop Keyboard + Articulated *Blasphemous* Characters (Zero Balls/Circles)

Drop **`aetheria_input_fix.js`** and the updated **`aetheria_blasphemous_renderer_fix.js`** into your `src/` folder, then paste this exact prompt into **Google Antigravity**:

> **KEYBOARD & CHARACTER MODEL FIX PROMPT (Paste into Google Antigravity):**
> Fix two critical bugs right now:
>
> 1. **Fix Laptop Keyboard Not Working:**
>    * Replace our current keyboard/mouse listeners with `InputController` from `src/aetheria_input_fix.js`.
>    * Call `input.activateGameplayFocus()` the instant the player clicks **Enter Aetheria**, **Host LAN Spire**, or **Join LAN Spire** so hidden lobby `<input>` fields and buttons are blurred and never swallow `WASD`, `Arrows`, `Space`, `Q`, `E`, `F`, or `Esc`.
>    * Read player movement every frame from `input.getMoveVector()` and handle combat actions (`attack`, `parry`, `dodge`, `skill`, `ultimate`, `interact`) through `InputController`'s `onAction` callback.
>
> 2. **Eliminate All Round Ball/Circle Characters — Use Articulated *Blasphemous* Character Models:**
>    * Remove every `ctx.arc(...)` used to draw player or enemy bodies anywhere in the codebase.
>    * Use the updated `drawGothicHero` and `drawGothicEnemy` in `src/aetheria_blasphemous_renderer_fix.js` so **Kaelen, Sylphie, Bram, Vespera, Tinker, Nyx, Sylvanus, and all mobs** render as detailed, articulated multi-part gothic characters (with animated legs, capes, hoods/helms, and signature weapons matching our character sheet).
>    * Also wire `renderer.loadSprite(heroId, '/assets/sprites/heroes/' + heroId + '.webp')` so whenever I drop sliced PNG/WebP images from my character sheet into `public/assets/sprites/heroes/`, the game automatically renders those exact character illustrations.