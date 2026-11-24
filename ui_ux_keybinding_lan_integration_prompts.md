# Aetheria: Shattered Spire — Prompts for LAN + Server Code, UI/UX Overhaul & Key Remapping

Drop **`server.js`** and **`aetheria_world_dataset.json`** into your **Google Antigravity** project folder, then run these 4 prompts in order.

---

## Prompt 1 — Connect Dual Multiplayer (Offline Wi-Fi LAN + Server Code + PeerJS Fallback)
*(Paste into Google Antigravity)*

> **Prompt:**
> Integrate the `server.js` Socket.io server into the game's Multiplayer Lobby and Network Manager (`src/net/NetworkManager.ts`):
> 1. **Auto-Detect Local Wi-Fi Server:** On lobby load, fetch `/api/lan-info`. If `server.js` is running locally, show a **"LOCAL WI-FI LAN ONLINE"** green badge, display the clickable list of active rooms on the same Wi-Fi, and let players join with **1 click** OR by typing a **4-digit Server/Room Code**.
> 2. **Instant Phone-Join QR Code:** When a player clicks **Host Realm**, display their 4-digit **Server Code** AND render a scannable **QR Code** (pointing to `lanUrl` from `/api/lan-info`, e.g., `http://192.168.1.12:3000?join=4821`) right on the Host HUD/Lobby so friends on mobile phones can scan and join immediately without typing an IP.
> 3. **Automatic Online Fallback:** If `/api/lan-info` is unreachable (e.g., when hosted statically on Cloudflare Pages or itch.io), automatically fall back to **PeerJS WebRTC Room Codes** so the exact same lobby UI works both offline on Wi-Fi and online.

---

## Prompt 2 — Full Custom Keybinding & Controls Remapper
*(Paste into Google Antigravity)*

> **Prompt:**
> Build an interactive **Controls & Keybinding System** (`src/input/InputManager.ts` + `SettingsModal`) powered by `defaultKeybindings` in `aetheria_world_dataset.json`:
> * **Dynamic Action Mapping:** Replace all hardcoded `KeyW`, `KeyQ`, `Space`, etc. checks with `InputManager.isActionPressed('parry')`, `InputManager.isActionDown('moveUp')`, etc.
> * **Press-Any-Key Remapping UI:** Inside the Pause/Settings menu (`Escape` or ⚙️ button), group actions by category (*Movement, Combat, Items, Interface, Multiplayer*). Clicking any key slot enters *"Press any key or mouse button..."* capture mode.
> * **Conflict Detection & Persistence:** If the user assigns a key already used by another action, automatically swap or highlight the conflict cleanly. Save custom keybinds to `localStorage` under `aetheria_keybinds_v1`, include a **"Reset to Defaults"** button, and dynamically update the key labels shown on the bottom HUD skill bar (e.g., if Parry is remapped to `Shift`, the HUD icon immediately displays `SHIFT`).
> * **Mobile Touch Layout Controls:** Add sliders in the same Settings modal for **Button Opacity**, **HUD Scale**, **Auto-Aim Toggle**, and **Left-Handed Joystick Swap**.

---

## Prompt 3 — AAA Dark-Anime UI/UX & Gameplay Feel Overhaul
*(Paste into Google Antigravity)*

> **Prompt:**
> Redesign the in-game UI/UX to blend *Blasphemous*'s gothic clarity with *Genshin Impact / Granblue*'s crisp anime polish:
> * **Diegetic Combat Feedback:** Add a thin **Stamina Arc** and **Parry Cooldown Indicator** right near the player character's feet (so players never have to take their eyes off boss telegraphs), plus a glowing **Poise / Stagger Bar** beneath every enemy's HP bar.
> * **Clean Collapsible HUD:** Make the Quest Tracker (right side) and Party Frame (left side) sleek and semi-transparent during combat so 85%+ of the screen stays unobstructed on both laptops and mobile screens.
> * **Radial Quick-Wheel (`Tab` hold or Mobile Wheel Button):** Let players smoothly swap their active **Elemental Soul Core** (`Gale`, `Pyre`, `Tide`, `Terra`, `Volt`, `Astral`) or trigger Co-op Tactical Pings (*"Link Art Ready!"*, *"Need Heal!"*, *"Focus Boss!"*) without pausing gameplay.
> * **Crisp Micro-Interactions:** Add subtle audio-visual feedback for every UI button, smooth slide/fade transitions for modals, a **Death / Soul Fracture Remnant** marker on the minimap, and a one-click **Fast Travel** confirmation panel when clicking any unlocked Shrine on the World Atlas (`M`).

---

## Prompt 4 — Load the 24,000 × 24,000 World Dataset into the Chunk Engine
*(Paste into Google Antigravity)*

> **Prompt:**
> Wire `aetheria_world_dataset.json` into `src/world/WorldGenerator.ts` and `src/story/QuestEngine.ts`:
> * Read `worldConfig` (`24000 × 24000`, `1024px` chunks) and generate all 7 Realms from the `realms` array, placing every **Hub Town**, **Fast-Travel Shrine**, **Sub-Dungeon entrance**, **Metroidvania breakable wall**, and **Realm Warden Boss** at their exact dataset coordinates.
> * Use each Realm's `palette` and `weather` (`drifting_petals`, `bioluminescent_spores`, `falling_embers`, `blizzard_snow`, etc.) to drive ambient lighting and particle emitters as the player crosses Realm borders.
> * Load `starterQuests` into the Quest Tracker HUD and attach each boss's `mechanics` (`amber_parryable` vs. `crimson_unparryable` attack telegraphs) directly to the Boss AI state machine.