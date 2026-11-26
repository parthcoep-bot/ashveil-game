# Aetheria: Shattered Spire — Play-Anywhere Multiplayer Guide ($0 Free)

With **`aetheria_anywhere_net.js`** and the updated **`server.js`**, you and up to 5 friends can play together from **anywhere in the world** (different Wi-Fi, 4G/5G mobile data, different cities) AND still play offline on the same Wi-Fi LAN.

---

## 3 Free Ways to Play From Anywhere

### Option 1: Built-In Global P2P Room Codes (Zero Server Setup — Recommended)
* Uses **PeerJS WebRTC + Google/Cloudflare STUN servers** inside `aetheria_anywhere_net.js`.
* Deploy your frontend for **$0** on **Cloudflare Pages** or **itch.io**.
* Click **Host Global Spire**, copy the **1-Click Invite Link** (e.g., `https://your-game.pages.dev/?join=4821&net=p2p`), and send it on WhatsApp or Discord. Friends anywhere tap the link and spawn right beside you!

### Option 2: Instant Play-Anywhere from Your Laptop (No Deployment Needed)
Want friends in another city to join your Antigravity `localhost:3000` **right now**?
1. Terminal 1: `node server.js`
2. Terminal 2:
   ```bash
   npx cloudflared tunnel --url http://localhost:3000
   ```
3. Send the free `https://xxxxx.trycloudflare.com` URL to up to 5 friends. Everyone plays on your Socket.io server with low latency!

### Option 3: Permanent Free Cloud Server (Render.com)
1. Push your project (including `server.js` and `package.json`) to GitHub.
2. On **Render.com**, click **New → Web Service**, connect your repo, set Start Command to `node server.js`, and choose the **Free** tier.
3. Render automatically uses `/health` (now built into `server.js`) and gives you a permanent `https://aetheria-server.onrender.com` URL for global Socket.io multiplayer.

---

## Copy-Paste Prompt for Google Antigravity

Drop **`aetheria_anywhere_net.js`** into `src/net/` and paste this into **Google Antigravity**:

> **PLAY-ANYWHERE MULTIPLAYER PROMPT (Paste into Google Antigravity):**
> Integrate `AnywhereNetworkManager` from `src/net/aetheria_anywhere_net.js` as our unified multiplayer engine:
> 1. **Dual-Mode Lobby Controls:** On the Lobby screen, offer two clean gothic buttons under Multiplayer:
>    - **Host Global Online Spire** (calls `net.hostRoom({ preferMode: 'p2p', ... })` so friends anywhere in the world can join with a 4-digit code even without a backend server).
>    - **Host Local Wi-Fi LAN** (calls `net.hostRoom({ preferMode: 'socket', ... })` when `/api/lan-info` is detected).
>    - Keep a single **Join by 4-Digit Code** input that calls `net.joinRoom({ preferMode: 'auto', ... })` so it automatically checks LAN first and then Global Online P2P.
> 2. **1-Click Invite Link & Auto-Join:**
>    - When hosting, add a **"Copy Invite Link"** button in the HUD that copies `net.getInviteLink()` to the clipboard.
>    - On page load, call `await net.detectEnvironment()`. If `inviteCode` is present in the URL (`?join=4821&net=p2p`), pre-fill the Room Code box and show a prominent **"JOIN FRIEND'S SPIRE (4821)"** button right on the title screen.
> 3. **Sync Everything Across the Internet:**
>    - Wire `net.sendWorldState()`, `net.sendClientPosition()`, `net.sendClientAction()`, and `net.broadcastEvent()` so player movement, *Blasphemous* parries, Link Art Sakuga cut-ins, opened iron gates, pulled levers, shattered secret walls, and boss phases stay 100% synced for all 2–6 players worldwide.
> 4. Ensure PeerJS (`https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js`) is loaded in `index.html` so Global P2P works immediately.