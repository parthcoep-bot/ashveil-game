# Aetheria: Shattered Spire — Free Dev, Hosting & Size Optimization Guide

Good news first: **a 5–10 hour 2D open-world RPG will NOT be too big to run locally or in the cloud.**

Because your world uses **chunk-streaming** and **seeded procedural + JSON map generation**, the entire 24,000 × 24,000 map, 25-chapter story, and 40+ quests will take up less than **2–5 MB** of code and text. Even after adding full anime sprite sheets, tilesets, and music, a well-optimized 2D HTML5 game stays around **20–80 MB total**—light enough to run smoothly on any laptop, mid-range phone, and free cloud tier.

---

## 1. Best Free Options to Host the Game Client (Frontend)

You can host your Vite/TypeScript game build for **$0** and share a link with friends on laptops or mobile browsers:

| Platform | Free Tier Limits | Best For |
| :--- | :--- | :--- |
| **Cloudflare Pages** | Unlimited bandwidth, 25 MB max per single file, auto-deploy from GitHub | **Best overall** for fast global loading + mobile testing |
| **itch.io** | Free HTML5 game hosting (up to 1 GB zip upload) | **Best for playtesters** & sharing dev builds like a real indie game |
| **GitHub Pages** | 1 GB repo limit, 100 GB/month bandwidth | Simple, reliable hosting directly from your GitHub repo |
| **Vercel / Netlify** | 100 GB/month bandwidth, instant preview URLs on every git push | Testing every update live in seconds |

---

## 2. Best Free Options for Multiplayer During Development

You do **not** need to pay for a dedicated game server while developing:

### Option A: Same Wi-Fi Local Host (**$0, Zero Lag, Zero Cloud Needed**)
* Run your `Node.js + Socket.io` server directly on your own laptop (`npm run dev:lan`).
* Your laptop acts as the server on your home Wi-Fi (e.g., `http://192.168.1.10:3000`).
* Up to 6 friends on laptops or phones on the same Wi-Fi simply open that URL in Chrome/Safari and play at `<15ms` latency with **zero internet usage**.

### Option B: PeerJS / WebRTC P2P (**$0 Forever, Works Online**)
* Keep the **PeerJS** system already built into `aetheria_shattered_spire.html`.
* One player's browser acts as the Host, and friends connect directly via Room Code—requiring **no backend server at all**. Works seamlessly on Cloudflare Pages, Vercel, or itch.io.

### Option C: Free Cloud WebSocket Server (For Online Playtesting)
* **Render.com (Free Web Service):** Runs a `Node.js + Socket.io` server for free. *Catch:* It sleeps after 15 minutes of no players and takes ~30 seconds to wake up when the first player joins—totally fine for development and friend playtests.
* **Supabase Realtime / Firebase Realtime Database (Free Tiers):** Great if you also want **free cloud save files** (hero level, unlocked Shrines, inventory) alongside multiplayer room syncing.

---

## 3. What If Your Own Laptop Is Slow or Low on Storage?

If you meant developing/running the project locally feels heavy on your machine, you can code and run the entire Vite + Node.js project in a **free cloud IDE** right inside your browser:

* **Firebase Studio (Google):** Free cloud workspace with built-in Node.js, Vite live preview, and AI integration.
* **GitHub Codespaces:** **60 free hours/month** of a cloud Linux dev machine with port forwarding (so you can share a live URL to test multiplayer on your phone).
* **StackBlitz:** Runs Node.js + Vite directly inside your browser tab with instant sharing.

---

## 4. 4 Rules to Keep Your 5–10 Hour Game Small & Fast

Tell **Google Antigravity** to follow these 4 rules so your game never bloats:

1. **Seeded World Generation + Small JSON Overlays:** Never save a 24,000 × 24,000 map as a giant image or raw tile array. Store a deterministic seed + small JSON list of towns, dungeons, and boss coordinates (~50 KB total).
2. **Use `.webp` for Sprites & Tilesets:** Convert PNG sprite sheets to `.webp`—it cuts file sizes by **60–75%** while keeping sharp transparency.
3. **Lazy-Load by Realm:** Only load the sprites/music for *Verdant Reach* at startup; fetch *Cinderfall Wastes* or *Gearhart* assets in the background only when the player approaches that Realm.
4. **Compressed `.ogg` / `.mp3` Audio (or Web Audio Synth):** Keep background loops short (30–60s seamless loops at 96–128 kbps) so your entire soundtrack stays under 10 MB.

---

## Recommended Free Dev Stack for You Right Now

* **Code & AI Building:** Google Antigravity + Google AI Studio (JSON quests/art)
* **Local Wi-Fi Testing:** Run `Vite + Node.js LAN Server` on your laptop (`$0`)
* **Online Playtesting:** Deploy frontend to **Cloudflare Pages** or **itch.io** (`$0`) + **PeerJS** (or **Render.com** free tier for Socket.io)
* **Save Files:** Browser `localStorage` + JSON export/import (`$0`)