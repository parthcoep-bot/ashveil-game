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
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json());

// Health check endpoint for free cloud hosting (Render.com / Railway / Cloudflare)
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', activeRooms: rooms.size });
});

// Expose Master Data endpoint
app.get('/api/master-data', (req, res) => {
  if (masterData) {
    return res.json(masterData);
  }
  res.status(404).json({ error: 'Master dataset not found.' });
});

// Serve static files with no-cache headers during development
const staticOptions = {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.html') || filePath.endsWith('.js')) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
  }
};
app.use(express.static(path.join(__dirname, 'dist'), staticOptions));
app.use(express.static(path.join(__dirname, 'public'), staticOptions));
app.use(express.static(__dirname, staticOptions));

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
    const roomCode = req.query.roomCode || req.query.room || req.query.join || '';
    const joinUrl = roomCode ? `${serverUrl}/?room=${roomCode}` : serverUrl;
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

// =========================================================================
// SECURITY & INPUT VALIDATION ENGINE (Token Bucket, Anti-Teleport, Cooldowns)
// =========================================================================

class TokenBucket {
  constructor(capacity = 80, refillRate = 40) {
    this.capacity = capacity;     // Max burst tokens
    this.refillRate = refillRate; // Refill tokens per second
    this.tokens = capacity;
    this.lastRefill = Date.now();
  }

  consume(cost = 1) {
    const now = Date.now();
    const elapsedSec = (now - this.lastRefill) / 1000;
    this.lastRefill = now;
    this.tokens = Math.min(this.capacity, this.tokens + elapsedSec * this.refillRate);
    if (this.tokens >= cost) {
      this.tokens -= cost;
      return true;
    }
    return false;
  }
}

// Maps per socket
const socketRateLimiters = new Map();  // socket.id -> TokenBucket
const playerMovementState = new Map(); // socket.id -> { x, y, timestamp, realmId }
const playerActionState = new Map();   // socket.id -> { [action]: timestamp }

// Movement speed constraints (pixels per second)
// Normal walking is ~180-260 px/s, dash is ~600 px/s.
// Generous allowance for network latency jitter & dash chains: 1100 px/s.
const MAX_MOVEMENT_SPEED_PX_PER_SEC = 1100;
const MAX_POSITION_LEAD_SLACK = 80; // Buffer for latency jitter

// Minimum cooldowns for player actions (ms)
const ACTION_COOLDOWNS = {
  attack: 110,      // Minimum attack swing animation window
  dash: 450,        // Dash cooldown (base is 1200ms+, with items min 500ms)
  skill: 1200,      // Hero Skill cooldown (base 3000ms+)
  ult: 3000,        // Ultimate cooldown
  parry: 350,       // Shield block / parry window
  core_swap: 150,   // Elemental core swap
  interact: 150     // World chest/lever interaction
};

function validateAndClampMovement(socketId, data) {
  if (!data || typeof data.x !== 'number' || typeof data.y !== 'number') {
    return false;
  }
  // Sanitize NaN / Infinity
  if (!Number.isFinite(data.x) || !Number.isFinite(data.y)) {
    console.warn(`[Security] Invalid non-finite position from ${socketId}: x=${data.x}, y=${data.y}`);
    return false;
  }

  const now = Date.now();
  const prev = playerMovementState.get(socketId);

  // If warp, teleport, respawn, or realm changed, allow direct reposition
  if (!prev || data.isWarp || data.isTeleport || data.isRespawn || (data.realmId && prev.realmId && data.realmId !== prev.realmId)) {
    playerMovementState.set(socketId, {
      x: data.x,
      y: data.y,
      timestamp: now,
      realmId: data.realmId || (prev && prev.realmId)
    });
    return true;
  }

  const dtSec = Math.max(0.016, (now - prev.timestamp) / 1000);

  // If client tabbed out or paused for more than 3 seconds, reset without clamping
  if (dtSec > 3.0) {
    playerMovementState.set(socketId, {
      x: data.x,
      y: data.y,
      timestamp: now,
      realmId: data.realmId || prev.realmId
    });
    return true;
  }

  const dx = data.x - prev.x;
  const dy = data.y - prev.y;
  const dist = Math.hypot(dx, dy);
  const maxAllowedDist = (MAX_MOVEMENT_SPEED_PX_PER_SEC * dtSec) + MAX_POSITION_LEAD_SLACK;

  if (dist > maxAllowedDist) {
    // Clamp to max allowable distance along direction vector to prevent teleport hacks
    const ratio = maxAllowedDist / dist;
    data.x = Math.round(prev.x + dx * ratio);
    data.y = Math.round(prev.y + dy * ratio);
    data._clamped = true;
  }

  playerMovementState.set(socketId, {
    x: data.x,
    y: data.y,
    timestamp: now,
    realmId: data.realmId || prev.realmId
  });
  return true;
}

function validateActionCooldown(socketId, actionType) {
  if (!actionType) return true;
  const actKey = String(actionType).toLowerCase();
  const minCd = ACTION_COOLDOWNS[actKey];
  if (!minCd) return true; // Unregulated action or unknown

  const now = Date.now();
  let acts = playerActionState.get(socketId);
  if (!acts) {
    acts = {};
    playerActionState.set(socketId, acts);
  }

  const lastTime = acts[actKey] || 0;
  if (now - lastTime < minCd) {
    return false; // Action throttled: violates server cooldown
  }

  acts[actKey] = now;
  return true;
}

// Socket.io Room & Relay Management (Up to 6 Players, Sub-20ms Latency)
const rooms = new Map();

io.on('connection', (socket) => {
  let currentRoom = null;
  let playerId = socket.id;

  // Initialize per-socket token bucket rate limiter
  const limiter = new TokenBucket(80, 40);
  socketRateLimiters.set(socket.id, limiter);

  // Incoming socket packet rate limiting middleware
  socket.use(([event, ...args], next) => {
    if (!limiter.consume(1)) {
      console.warn(`[LAN Server] Rate limit exceeded for socket ${socket.id} on event: ${event}`);
      socket.emit('rate_limit_exceeded', { event, message: 'Rate limit exceeded. Packet dropped.' });
      return; // Drops packet without processing
    }
    next();
  });

  // Helper to extract room roster
  const getRoomRoster = (room) => {
    const takenHeroes = {};
    const takenNames = [];
    for (const p of room.players.values()) {
      takenHeroes[p.heroId] = p.name;
      takenNames.push(p.name.toLowerCase());
    }
    return {
      code: room.code,
      realmId: room.realmId || 'realm_01_verdant_reach',
      takenHeroes,
      takenNames,
      count: room.players.size
    };
  };

  // 1. Host room (Supports both host_room and create_room)
  const handleHost = (data, callback) => {
    const code = String((data && (data.code || data.roomCode)) || Math.floor(1000 + Math.random() * 9000)).trim();
    currentRoom = code;
    socket.join(code);
    socket.data = socket.data || {};
    socket.data.roomCode = code;

    const hostName = (data && (data.playerName || data.name)) || 'Starfall Host';
    const heroId = (data && data.heroId) || 'kaelen';
    const realmId = (data && data.realmId) || 'realm_01_verdant_reach';

    const roomData = {
      code,
      hostId: socket.id,
      hostName,
      realm: (data && data.realm) || 'Verdant Reach',
      realmId,
      createdAt: Date.now(),
      players: new Map([[socket.id, {
        id: socket.id,
        name: hostName,
        heroId,
        realmId,
        x: (data && data.x) || 420,
        y: (data && data.y) || 900,
        isHost: true
      }]])
    };
    rooms.set(code, roomData);

    const lanIp = getLocalLanIp();
    const resPayload = {
      ok: true,
      success: true,
      code,
      playerId: socket.id,
      hostId: socket.id,
      realmId,
      roster: getRoomRoster(roomData),
      lanUrl: `http://${lanIp}:${PORT}`
    };
    if (callback) callback(resPayload);
    console.log(`[LAN Server] Room created: ${code} by ${roomData.hostName} (${socket.id}) - Hero: ${heroId}`);
  };

  socket.on('host_room', handleHost);
  socket.on('create_room', handleHost);

  // 2. Query Room Roster / Check availability before choosing hero
  socket.on('get_roster', (data, callback) => {
    const cleanCode = String((data && (data.code || data.roomCode)) || '').trim();
    const room = rooms.get(cleanCode);

    if (!room) {
      if (callback) callback({ ok: false, success: false, error: `Spire Room "${cleanCode}" not found on server.` });
      return;
    }

    if (callback) {
      callback({
        ok: true,
        success: true,
        code: cleanCode,
        roster: getRoomRoster(room)
      });
    }
  });

  // 3. Join room (Enforces single-hero exclusivity per room)
  socket.on('join_room', (data, callback) => {
    const cleanCode = String((data && (data.code || data.roomCode)) || '').trim();
    const room = rooms.get(cleanCode);

    if (!room) {
      if (callback) callback({ ok: false, success: false, error: `Spire Room "${cleanCode}" not found on this server.` });
      return;
    }

    if (room.players.size >= 6) {
      if (callback) callback({ ok: false, success: false, error: 'Spire Room is full (6/6 Heroes).' });
      return;
    }

    const pName = String((data && (data.playerName || data.name)) || 'Starfall Ally').trim().slice(0, 16);
    const hero = (data && data.heroId) || 'sylphie';

    // Verify hero exclusivity: each person gets only 1 character
    for (const p of room.players.values()) {
      if (p.heroId === hero) {
        if (callback) callback({ ok: false, success: false, error: `Hero "${hero}" is already claimed by ${p.name}. Pick another hero.` });
        return;
      }
      if (p.name.toLowerCase() === pName.toLowerCase()) {
        if (callback) callback({ ok: false, success: false, error: `Name "${pName}" is already taken in this room. Inscribe another name.` });
        return;
      }
    }

    currentRoom = cleanCode;
    socket.join(cleanCode);
    socket.data = socket.data || {};
    socket.data.roomCode = cleanCode;

    const hostP = room.players.get(room.hostId);
    const spawnX = hostP ? hostP.x + 50 : 420;
    const spawnY = hostP ? hostP.y : 900;

    const playerObj = {
      id: socket.id,
      name: pName,
      heroId: hero,
      realmId: (data && data.realmId) || room.realmId || 'realm_01_verdant_reach',
      x: spawnX,
      y: spawnY,
      isHost: false
    };
    room.players.set(socket.id, playerObj);

    // Broadcast new player joined to everyone in the room
    io.to(cleanCode).emit('player_joined', playerObj);
    io.to(cleanCode).emit('roster_update', getRoomRoster(room));

    if (callback) {
      callback({
        ok: true,
        success: true,
        code: cleanCode,
        playerId: socket.id,
        hostId: room.hostId,
        realmId: room.realmId,
        players: Object.fromEntries(room.players),
        roster: getRoomRoster(room)
      });
    }
    console.log(`[LAN Server] Player "${pName}" claimed hero "${hero}" in room ${cleanCode}`);
  });

  // Live NetSync Ping/Pong Telemetry
  socket.on('net:ping', (data, cb) => {
    if (typeof cb === 'function') cb(data);
    else socket.emit('net:pong', data);
  });

  // Client position sync (both client_pos and client_sync)
  const handleClientPos = (data) => {
    if (!data) return;
    const code = (socket.data && socket.data.roomCode) || currentRoom;
    if (!code) return;

    // Validate and clamp player movement to prevent speedhacks and teleportation
    if (!validateAndClampMovement(socket.id, data)) {
      return;
    }

    const room = rooms.get(code);
    if (room && room.players.has(socket.id)) {
      const p = room.players.get(socket.id);
      if (data.x !== undefined) p.x = data.x;
      if (data.y !== undefined) p.y = data.y;
      if (data.realmId) p.realmId = data.realmId;
    }

    socket.to(code).volatile.emit('client_pos', { id: socket.id, ...data });
    socket.to(code).volatile.emit('remote_client_sync', { id: socket.id, ...data });
  };
  socket.on('client_pos', handleClientPos);
  socket.on('client_sync', handleClientPos);

  // Client action (both client_action and player_action)
  const handleClientAction = (data) => {
    if (!data) return;
    const code = (socket.data && socket.data.roomCode) || currentRoom;
    if (!code) return;

    // Server-side action cooldown validation
    const actionType = data.act || data.action || data.type;
    if (!validateActionCooldown(socket.id, actionType)) {
      return;
    }

    socket.to(code).emit('client_action', { id: socket.id, ...data });
    socket.to(code).emit('remote_player_action', { id: socket.id, ...data });
  };
  socket.on('client_action', handleClientAction);
  socket.on('player_action', handleClientAction);

  // Broadcast events (Sakuga cut-ins, banners, toasts)
  socket.on('broadcast_event', (payload) => {
    const code = (socket.data && socket.data.roomCode) || currentRoom;
    if (!code) return;
    socket.to(code).emit('broadcast_event', payload);
  });

  // World interactions (Gates, Levers, Secret Walls)
  socket.on('world_interact_sync', (syncData) => {
    const code = (socket.data && socket.data.roomCode) || currentRoom;
    if (!code) return;
    socket.to(code).emit('world_interact_sync', syncData);
  });

  // Host authoritative world state sync with Interest Management (1600px radius filter)
  const handleWorldState = (payload) => {
    if (!currentRoom || !payload) return;
    const room = rooms.get(currentRoom);
    if (!room) return;

    // Authoritative check: only current room host can broadcast world state
    if (room.hostId && socket.id !== room.hostId) {
      return;
    }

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
  };
  socket.on('world_state', handleWorldState);
  socket.on('host_world_state', handleWorldState);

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
    // Cleanup security tracking for this socket
    socketRateLimiters.delete(socket.id);
    playerMovementState.delete(socket.id);
    playerActionState.delete(socket.id);

    if (currentRoom && rooms.has(currentRoom)) {
      const room = rooms.get(currentRoom);
      const wasHost = room.hostId === socket.id;
      const leavingPlayer = room.players.get(socket.id);
      room.players.delete(socket.id);

      socket.to(currentRoom).emit('player_left', { id: socket.id, name: leavingPlayer ? leavingPlayer.name : undefined });

      if (room.players.size === 0) {
        rooms.delete(currentRoom);
        console.log(`[LAN Server] Room ${currentRoom} has no remaining players and was deleted.`);
      } else {
        if (wasHost) {
          // Host Migration: elect next connected player as new host!
          const nextPlayerEntry = room.players.entries().next().value;
          if (nextPlayerEntry) {
            const [newHostId, newHostPlayer] = nextPlayerEntry;
            room.hostId = newHostId;
            room.hostName = newHostPlayer.name;
            newHostPlayer.isHost = true;

            console.log(`[LAN Server] Host disconnected from room ${currentRoom}. Electing new host: ${newHostPlayer.name} (${newHostId})`);

            io.to(currentRoom).emit('host_migrated', {
              previousHostId: socket.id,
              newHostId: newHostId,
              newHostName: newHostPlayer.name,
              roomCode: currentRoom,
              roster: getRoomRoster(room)
            });
          }
        }

        // Broadcast updated roster so disconnected player's hero becomes available again
        io.to(currentRoom).emit('roster_update', getRoomRoster(room));
        console.log(`[LAN Server] Room ${currentRoom} roster updated (${room.players.size} players remaining).`);
      }
    }
  });
});

if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, '0.0.0.0', () => {
    const lanIp = getLocalLanIp();
    console.log(`=======================================================`);
    console.log(`✨ AETHERIA: SHATTERED SPIRE — True Offline LAN Server`);
    console.log(`🌐 Localhost:  http://localhost:${PORT}`);
    console.log(`📡 Same Wi-Fi: http://${lanIp}:${PORT}`);
    console.log(`📱 QR Code:    http://${lanIp}:${PORT}/api/lan-info`);
    console.log(`=======================================================`);
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`[LAN Server] Port ${PORT} in use; server already bound.`);
    } else {
      console.error('[LAN Server] Server error:', err);
    }
  });
}

module.exports = {
  app,
  server,
  io,
  rooms,
  TokenBucket,
  validateAndClampMovement,
  validateActionCooldown,
  ACTION_COOLDOWNS,
  MAX_MOVEMENT_SPEED_PX_PER_SEC
};
