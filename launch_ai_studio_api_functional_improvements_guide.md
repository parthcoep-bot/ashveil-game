# Launching Your Localhost Game, Using Your Google AI Studio API Key & Functional Upgrades

## 1. Can You Use a Google AI Studio API Key to Launch / Host the Game?

**Short answer: No—a Google AI Studio API key does not host or launch websites/game servers.**  
It is a key that lets your game **talk to Gemini AI models** (to generate live NPC conversations, dynamic side-quests, boss taunts, or procedural Campfire Skits).

To **launch and share** your localhost game with friends for **$0**, use one of these 3 methods:

### Method A: Same Wi-Fi (0 Setup, Best for Friends in the Same Room/House)
1. Start your `server.js` in Antigravity (`node server.js`).
2. Look at the terminal output for your local Wi-Fi URL (e.g., `http://192.168.1.12:3000`).
3. Any laptop or phone on the same Wi-Fi opens that link in Chrome/Safari and joins immediately.

### Method B: Instant Free Public Link from Localhost (Play with Friends Anywhere)
If your friends are on **different Wi-Fi networks** and you want to test right now without deploying:
1. Keep your game running on `http://localhost:3000`.
2. Open a second terminal in Antigravity and run:
   ```bash
   npx cloudflared tunnel --url http://localhost:3000
   ```
3. Cloudflare gives you a free temporary `https://something.trycloudflare.com` link. Send it to up to 5 friends—they can play with you live from anywhere while your laptop hosts!

### Method C: Permanent Free Hosting (When Ready to Publish)
* **Frontend:** Push to GitHub and deploy free on **Cloudflare Pages** or **itch.io**.
* **Multiplayer Server (`server.js`):** Deploy free on **Render.com** (Free Web Service) or keep **PeerJS** for serverless P2P rooms.

---

## 2. How to ACTUALLY Use Your Google AI Studio API Key Inside the Game

You can turn your API key into a **"Living AI World"** feature—letting players talk freely to NPCs (like Elder Veyra or Master Kael), generate fresh Campfire Skits based on the boss you just fought, or receive custom daily bounty quests.

> **CRITICAL SECURITY RULE:** Never paste your API key into frontend `.html` or client `.js` files (anyone inspecting the browser could steal it). Always store it in a `.env` file on your backend `server.js`!

### Step 1: Install the SDK & `.env` in your Antigravity terminal
```bash
npm install @google/genai dotenv
```

### Step 2: Create a `.env` file in your project root
```env
GEMINI_API_KEY=your_google_ai_studio_api_key_here
```

### Step 3: Paste this Prompt into Google Antigravity to Add Live AI NPCs & Skits
> **Prompt:**
> Add an AI Narrative Proxy endpoint `POST /api/ai-dialogue` to `server.js` using `@google/genai` (reading `process.env.GEMINI_API_KEY` from `.env`, using `gemini-2.5-flash` for low-latency responses).
> * Accept `{ npcName, realm, playerHero, recentEvent, playerMessage }` and return a concise, in-character 2-sentence anime RPG reply in JSON.
> * Add a simple rate limiter (max 15 requests/minute per player) and a graceful offline fallback to static lines from `aetheria_world_dataset.json` if no API key is set or the user is playing offline on LAN.
> * In the game's NPC Dialogue modal, add an optional **"Ask Anything"** input box so players can type questions to Elder Veyra or Blacksmith Kael about bosses, weaknesses, and lore.

---

## 3. Top 5 Functional Improvements to Make the Game Feel Complete

Right now you have the map, combat, and multiplayer foundation. Paste these 5 prompts into **Google Antigravity** (one by one) to make the game feel rock-solid and production-ready:

### Improvement 1 — Auto-Save, Load & Character Profile Persistence
> **Prompt:**
> Implement a reliable `SaveManager` (`src/core/SaveManager.ts`) using `localStorage` with schema versioning (`aetheria_save_v2`). Automatically save whenever the player rests at an Aether Shrine, defeats a Boss, or crafts an item. Save: hero level, XP, Soul Integrity, unlocked Fast-Travel Shrines, equipped Weapon & upgrade tier (`+0` to `+10`), equipped Relics (up to 4 slots), inventory materials, and completed quests. Add **"Continue Journey"**, **"New Game"**, and **"Export / Import Save (.json)"** buttons to the Title Screen.

### Improvement 2 — Inventory, Relic Slots & Blacksmith Forging UI (`aetheria_items_bestiary_dataset.json`)
> **Prompt:**
> Load `aetheria_items_bestiary_dataset.json` into the game. Build a clean tabbed **Character & Forge Modal (`I`)** with 3 tabs:
> 1. **Weapons & Upgrade:** Equip hero-specific weapons and spend dropped materials (`Aether Shard`, `Cinder Ore`, `Chronos Gear`) at Oakhaven or Ignis Forge to upgrade damage (`+0` to `+10`).
> 2. **Relics (4 Slots):** Equip discoverable *Blasphemous*-style Relics (e.g., *Bead of Quiet Riposte*, *Ember Step Charm*, *Vampiric Execution Sigil*) and apply their passive hooks directly inside `CombatEngine.ts`.
> 3. **Tinker's Alchemy:** Craft `Aether Flasks`, `Cooling Tonics` (for Cinderfall Heatstroke), and `Overclock Bombs` on the fly using collected monster drops.

### Improvement 3 — Co-op Downed State & Ally Revive Mechanic
> **Prompt:**
> Improve 2–6 player co-op teamwork by adding a **Downed (Bleeding Out) State** before triggering a full Soul Fracture death:
> * When a player hits `0 HP` in multiplayer, they kneel for `15 seconds` with a pulsing beacon visible to allies.
> * Any teammate who stands nearby and holds Interact (`F`) for `2.5 seconds` revives them at `40% HP` **without losing a Soul Integrity bar**.
> * Only if the 15s timer expires (or the whole party wipes) does the player suffer a Soul Fracture and respawn at the last Aether Shrine.

### Improvement 4 — Combat Feel Polish (Input Buffering, Coyote Dodge & Target Lock-On)
> **Prompt:**
> Polish `src/combat/` so melee and parry timing feel crisp on both 60Hz laptops and mobile touchscreens:
> * Add a `150ms` **Input Buffer** so pressing Attack, Dodge, or Parry slightly before the previous animation ends still triggers smoothly on the very next frame.
> * Add **Target Lock-On (`Middle Click` or `V` / Mobile Lock Button)** that keeps the player's attacks and camera slightly biased toward the locked boss while showing a crisp reticle around them.
> * Add **Damage Number Clustering** and a brief `40ms` white hit-flash shader on enemies whenever they take damage.

### Improvement 5 — Mobile Performance & Smart Touch UX
> **Prompt:**
> Optimize mobile gameplay so the game runs at a locked 60 FPS on mid-range phones:
> * Cap `devicePixelRatio` to `Math.min(window.devicePixelRatio, 1.75)` on mobile viewports and pool particle objects (object pooling) instead of allocating new objects every frame.
> * Make the left virtual joystick **floating** (appears wherever the left thumb touches the bottom-left quadrant) and add a dedicated glowing **PARRY** button next to Attack that pulses gold whenever a nearby enemy flashes an Amber parryable telegraph.