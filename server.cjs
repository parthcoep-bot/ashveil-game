const http = require('http');
const path = require('path');
const fs = require('fs');
const os = require('os');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');
const QRCode = require('qrcode');

// Load aetheria_master_data.json as the Single Source of Truth
let masterData = null;
try {
  const masterPath = path.join(__dirname, 'src', 'data', 'aetheria_master_data.json');
  if (fs.existsSync(masterPath)) {
    masterData = JSON.parse(fs.readFileSync(masterPath, 'utf8'));
    console.log('[LAN Server] Successfully loaded aetheria_master_data.json as Single Source of Truth.');
  }
} catch (e) {
  console.warn('[LAN Server] Could not read master data:', e.message);
}

const app = express();
app.use(cors());
app.use(express.json());

// Expose Master Data endpoint
app.get('/api/master-data', (req, res) => {
  if (masterData) {
    return res.json(masterData);
  }
  res.status(404).json({ error: 'Master dataset not found.' });
});

// Serve static files (prefer production dist build if built, fallback to root)
app.use(express.static(path.join(__dirname, 'dist')));
app.use(express.static(__dirname));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  },
  pingInterval: 5000,
  pingTimeout: 10000
});

const PORT = process.env.PORT || 3000;

// LAN IP Auto-discovery
function getLocalLanIp() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    const netList = interfaces[name] || [];
    for (const net of netList) {
      if (net.family === 'IPv4' && !net.internal) {
        if (
          net.address.startsWith('192.168.') ||
          net.address.startsWith('10.') ||
          net.address.startsWith('172.')
        ) {
          return net.address;
        }
      }
    }
  }
  return '127.0.0.1';
}

// LAN Discovery API endpoint
app.get('/api/lan-info', async (req, res) => {
  try {
    const lanIp = getLocalLanIp();
    const serverUrl = `http://${lanIp}:${PORT}`;
    const roomCode = req.query.roomCode || '';
    const joinUrl = roomCode ? `${serverUrl}?join=${roomCode}` : serverUrl;
    const qrDataUrl = await QRCode.toDataURL(joinUrl, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 256,
      color: {
        dark: '#0284c7',
        light: '#ffffff'
      }
    });

    const activeRooms = Array.from(rooms.values()).map((r) => ({
      code: r.code,
      hostName: r.hostName || 'Aetheria Host',
      playerCount: r.players ? r.players.size : 1,
      maxPlayers: 6
    }));

    res.json({
      lanIp,
      port: PORT,
      serverUrl,
      joinUrl,
      qrDataUrl,
      rooms: activeRooms,
      activeRooms
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Rate limiter for AI narrative endpoint (max 15 req/min per IP)
const aiRateLimitMap = new Map();
function checkAiRateLimit(ip) {
  const now = Date.now();
  const entry = aiRateLimitMap.get(ip) || { count: 0, resetAt: now + 60000 };
  if (now > entry.resetAt) {
    entry.count = 1;
    entry.resetAt = now + 60000;
  } else {
    entry.count++;
  }
  aiRateLimitMap.set(ip, entry);
  return entry.count <= 15;
}

// In-character offline fallback dialogue tailored to realms and NPCs
const STATIC_NPC_LORE = {
  'Elder Veyra': {
    verdant: 'The Spire’s roots drink deep from the Aether stream. Beware Sylvanus—his thorn armor will deflect all blades unless scorched away with Pyre flame first!',
    cinderfall: 'The heat of Mount Caldera melts weaker souls. Drink a Cooling Tonic or keep Tide resonance active to avoid heat exhaustion.',
    gearhart: 'The ticking clockwork anchors of Gearhart are not invincible. Destroy all four temporal anchors to break Chronos-Prime’s time-dilation field!',
    default: 'The seven seals tremble, Starfall warrior. Rest at the Aether Shrines to anchor your fleeting soul.'
  },
  'Master Kael': {
    cinderfall: 'When Ignis-Valkyrie ascends for her aerial dive-bomb, raise Bram’s Aegis Bastion or catch her in Sylphie’s Gale Vortex Snare!',
    gearhart: 'Chrono-Prime’s blades strike with temporal echoes. Time your parries right as the golden amber glint flashes!',
    default: 'Bring me enough Cinder Ore and Aether Shards, and I will forge your blade to +10 warden-cleaving perfection.'
  },
  'Tinker': {
    default: 'Alchemy is pure science! Need an Aether Flask or Overclock Bomb? Collect drops from mobs and craft them directly in your inventory!'
  }
};

// AI Narrative Proxy Endpoint (POST /api/ai-dialogue)
app.post('/api/ai-dialogue', async (req, res) => {
  const clientIp = req.ip || req.connection.remoteAddress || '127.0.0.1';
  if (!checkAiRateLimit(clientIp)) {
    return res.status(429).json({ error: 'Rate limit exceeded (max 15 requests/minute). Please wait.' });
  }

  const { npcName = 'Elder Veyra', realm = 'verdant', playerHero = 'Kaelen', recentEvent = 'none', playerMessage = '' } = req.body || {};

  // Check if GEMINI_API_KEY is available for live AI narrative
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const promptText = `You are ${npcName}, an NPC in the anime dark-fantasy ARPG "Aetheria: Shattered Spire".
Setting: Current Realm: ${realm}.
Talking to Player Hero: ${playerHero}.
Recent Game Event: ${recentEvent}.
Player's Question / Statement: "${playerMessage || 'Tell me about this realm and its Warden.'}".
Reply in character with EXACTLY 2 atmospheric, concise anime RPG sentences. Give tactical tips about boss mechanics (Sylvanus vine shield, Ignis-Valkyrie dive-bombs, or Chronos-Prime temporal anchors) or world lore.`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: {
            maxOutputTokens: 120,
            temperature: 0.7
          }
        })
      });

      if (response.ok) {
        const json = await response.json();
        const replyText = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (replyText) {
          return res.json({ reply: replyText, source: 'gemini-2.5-flash' });
        }
      }
    } catch (apiErr) {
      console.warn('Gemini API fetch error, falling back to static lore:', apiErr.message);
    }
  }

  // Fallback to static lore lines
  const npcLore = STATIC_NPC_LORE[npcName] || STATIC_NPC_LORE['Elder Veyra'];
  const reply = npcLore[realm] || npcLore.default || 'May the Aether guide your blade, Starfall warrior.';
  return res.json({ reply, source: 'offline-lore-dataset' });
});

// Socket.io Room & Relay Management (Up to 6 Players, Sub-20ms Latency)
const rooms = new Map();

io.on('connection', (socket) => {
  let currentRoom = null;
  let playerId = socket.id;

  socket.on('create_room', (data, callback) => {
    const code = data.code || String(Math.floor(1000 + Math.random() * 9000));
    currentRoom = code;
    socket.join(code);

    const roomData = {
      code,
      hostId: socket.id,
      players: new Map([[socket.id, {
        id: socket.id,
        name: data.name,
        heroId: data.heroId,
        realmId: data.realmId || 'realm_01_verdant_reach',
        x: data.x || 32000,
        y: data.y || 32000
      }]])
    };
    rooms.set(code, roomData);

    if (callback) callback({ success: true, code, playerId: socket.id });
    console.log(`[LAN Server] Room created: ${code} by ${data.name} (${socket.id})`);
  });

  socket.on('join_room', (data, callback) => {
    const cleanCode = String(data.code).trim();
    const room = rooms.get(cleanCode);

    if (!room) {
      if (callback) callback({ success: false, error: 'Spire Room not found on LAN.' });
      return;
    }

    if (room.players.size >= 6) {
      if (callback) callback({ success: false, error: 'Spire Room is full (6/6 Heroes).' });
      return;
    }

    currentRoom = cleanCode;
    socket.join(cleanCode);
    room.players.set(socket.id, {
      id: socket.id,
      name: data.name,
      heroId: data.heroId,
      realmId: data.realmId || 'realm_01_verdant_reach',
      x: data.x || 32000,
      y: data.y || 32000
    });

    // Notify room host of new player
    socket.to(cleanCode).emit('player_joined', {
      id: socket.id,
      name: data.name,
      heroId: data.heroId,
      realmId: data.realmId || 'realm_01_verdant_reach'
    });

    if (callback) callback({ success: true, code: cleanCode, playerId: socket.id });
    console.log(`[LAN Server] Player ${data.name} joined room ${cleanCode}`);
  });

  // Client position & realm sync
  socket.on('client_sync', (data) => {
    if (!currentRoom) return;
    const room = rooms.get(currentRoom);
    if (room && room.players.has(socket.id)) {
      const p = room.players.get(socket.id);
      if (data.x !== undefined) p.x = data.x;
      if (data.y !== undefined) p.y = data.y;
      if (data.realmId) p.realmId = data.realmId;
    }

    socket.to(currentRoom).emit('remote_client_sync', {
      id: socket.id,
      ...data
    });
  });

  // Host authoritative world state sync with Interest Management (1600px radius filter)
  socket.on('host_world_state', (payload) => {
    if (!currentRoom) return;
    const room = rooms.get(currentRoom);
    if (!room) return;
    const playerCount = room.players.size;

    // Scale Boss HP (+45% per extra player) and Poise (+30% per extra player)
    if (playerCount > 1 && payload.enemies) {
      payload.enemies.forEach(e => {
        if (e.isBoss && !e._scaled) {
          const hpMultiplier = 1 + (playerCount - 1) * 0.45;
          const poiseMultiplier = 1 + (playerCount - 1) * 0.30;
          e.maxHp = Math.round(e.maxHp * hpMultiplier);
          e.hp = Math.round(e.hp * hpMultiplier);
          e.maxPoise = Math.round((e.maxPoise || 100) * poiseMultiplier);
          e.poise = e.maxPoise;
          e._scaled = true;
        }
      });
    }

    const hostRealmId = payload.realmId || 'realm_01_verdant_reach';
    const INTEREST_RADIUS_SQ = 1600 * 1600;

    // Dispatch interest-culled world packets to each client
    for (const [sId, p] of room.players.entries()) {
      if (sId === socket.id) continue; // Skip host

      const clientSocket = io.sockets.sockets.get(sId);
      if (!clientSocket) continue;

      const pRealm = p.realmId || hostRealmId;

      // Filter enemies & projectiles within 1600px of player (or bosses)
      const nearbyEnemies = (payload.enemies || []).filter(e => {
        const eRealm = e.realmId || hostRealmId;
        if (eRealm !== pRealm) return false;
        if (e.isBoss) return true; // Always sync bosses for party HUD
        const distSq = (e.x - p.x) ** 2 + (e.y - p.y) ** 2;
        return distSq <= INTEREST_RADIUS_SQ;
      });

      const nearbyProjectiles = (payload.projectiles || []).filter(pr => {
        const prRealm = pr.realmId || hostRealmId;
        if (prRealm !== pRealm) return false;
        const distSq = (pr.x - p.x) ** 2 + (pr.y - p.y) ** 2;
        return distSq <= INTEREST_RADIUS_SQ;
      });

      const nearbyPickups = (payload.pickups || []).filter(pk => {
        const pkRealm = pk.realmId || hostRealmId;
        if (pkRealm !== pRealm) return false;
        const distSq = (pk.x - p.x) ** 2 + (pk.y - p.y) ** 2;
        return distSq <= INTEREST_RADIUS_SQ;
      });

      clientSocket.emit('world_state', {
        ...payload,
        enemies: nearbyEnemies,
        projectiles: nearbyProjectiles,
        pickups: nearbyPickups
      });
    }
  });

  // Actions: attack, dash, skill, ult, core_swap, interact
  socket.on('player_action', (data) => {
    if (!currentRoom) return;
    socket.to(currentRoom).emit('remote_player_action', {
      id: socket.id,
      ...data
    });
  });

  // Cut-in / Episode banners
  socket.on('broadcast_cutin', (data) => {
    if (!currentRoom) return;
    io.to(currentRoom).emit('cutin', data);
  });

  socket.on('broadcast_toast', (data) => {
    if (!currentRoom) return;
    io.to(currentRoom).emit('toast', data);
  });

  // Shared Fog-of-War Cartography Sync
  socket.on('cartography_reveal', (data) => {
    if (!currentRoom) return;
    socket.to(currentRoom).emit('remote_cartography_reveal', data);
  });

  // Co-op Tactical Pings
  socket.on('tactical_ping', (data) => {
    if (!currentRoom) return;
    io.to(currentRoom).emit('remote_tactical_ping', data);
  });

  // Rally Beacon Deployment & Warp
  socket.on('rally_beacon', (data) => {
    if (!currentRoom) return;
    io.to(currentRoom).emit('remote_rally_beacon', data);
  });

  // 6-Way Starfall Resonance Overdrive Charge & Clash
  socket.on('starfall_overdrive', (data) => {
    if (!currentRoom) return;
    io.to(currentRoom).emit('remote_starfall_overdrive', data);
  });

  // Synchronized Co-op Vault Sigil Activation
  socket.on('coop_vault_sync', (data) => {
    if (!currentRoom) return;
    io.to(currentRoom).emit('remote_coop_vault_sync', data);
  });

  socket.on('disconnect', () => {
    if (currentRoom && rooms.has(currentRoom)) {
      const room = rooms.get(currentRoom);
      room.players.delete(socket.id);
      socket.to(currentRoom).emit('player_left', { id: socket.id });

      if (room.hostId === socket.id || room.players.size === 0) {
        rooms.delete(currentRoom);
        console.log(`[LAN Server] Room ${currentRoom} closed.`);
      }
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  const lanIp = getLocalLanIp();
  console.log(`=======================================================`);
  console.log(`✨ AETHERIA: SHATTERED SPIRE — True Offline LAN Server`);
  console.log(`🌐 Localhost:  http://localhost:${PORT}`);
  console.log(`📡 Same Wi-Fi: http://${lanIp}:${PORT}`);
  console.log(`📱 QR Code:    http://${lanIp}:${PORT}/api/lan-info`);
  console.log(`=======================================================`);
});
