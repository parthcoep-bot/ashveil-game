/**
 * ============================================================================
 * AETHERIA: SHATTERED SPIRE — OFFLINE WI-FI LAN & ROOM CODE SERVER
 * ============================================================================
 * Supports 2–6 players on the same Wi-Fi (Laptops + Mobile Phones) with <15ms
 * latency and zero internet required, plus 4-digit Server/Room Codes.
 *
 * QUICK START (Run in your Google Antigravity terminal):
 *   1. npm init -y
 *   2. npm install express socket.io
 *   3. Place your HTML/Vite build inside a ./public folder (or same directory)
 *   4. node server.js
 *   5. Open the printed LAN URL (e.g., http://192.168.1.12:3000) on any phone
 *      or laptop connected to the same Wi-Fi!
 * ============================================================================
 */

const express = require('express');
const http = require('http');
const os = require('os');
const path = require('path');
const { Server } = require('socket.io');

const PORT = process.env.PORT || 3000;
const MAX_PLAYERS_PER_ROOM = 6;

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
  pingInterval: 5000,
  pingTimeout: 10000
});

// Serve static game files from ./public (falls back to current directory)
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(__dirname));

// In-memory active rooms registry: roomCode -> Room Object
const rooms = new Map();

/**
 * Detects the host machine's local Wi-Fi / Ethernet IPv4 address
 * so mobile devices on the same router can connect immediately.
 */
function getLocalLanIp() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return '127.0.0.1';
}

/**
 * Generates a unique 4-digit Room / Server Code (e.g., "4821").
 */
function generateRoomCode() {
  let code;
  do {
    code = String(Math.floor(1000 + Math.random() * 9000));
  } while (rooms.has(code));
  return code;
}

/**
 * REST Endpoint: Returns LAN IP, Port, and list of active LAN rooms
 * so the game Lobby UI can display a "LAN Server Browser" and QR Code!
 */
app.get('/api/lan-info', (req, res) => {
  try {
    const lanIp = getLocalLanIp();
    const activeRooms = Array.from(rooms.values()).map((r) => ({
      code: r.code,
      hostName: r.hostName,
      realm: r.realm,
      playerCount: Object.keys(r.players).length,
      maxPlayers: MAX_PLAYERS_PER_ROOM
    }));

    res.json({
      lanIp,
      port: PORT,
      lanUrl: `http://${lanIp}:${PORT}`,
      rooms: activeRooms
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to read LAN info' });
  }
});

/**
 * Socket.io Real-Time Multiplayer Lifecycle
 */
io.on('connection', (socket) => {
  console.log(`[NET] Player connected: ${socket.id}`);

  // 1. HOST A NEW REALM (Generates 4-Digit Server Code + Visible on LAN Browser)
  socket.on('host_room', ({ playerName, heroId, realm = 'Verdant Reach' } = {}, callback) => {
    try {
      const code = generateRoomCode();
      const room = {
        code,
        hostId: socket.id,
        hostName: playerName || 'Host',
        realm,
        createdAt: Date.now(),
        players: {
          [socket.id]: {
            id: socket.id,
            name: playerName || 'Host',
            heroId: heroId || 'kaelen',
            isHost: true
          }
        }
      };

      rooms.set(code, room);
      socket.join(code);
      socket.data.roomCode = code;

      console.log(`[ROOM ${code}] Hosted by ${room.hostName} (${socket.id})`);
      if (typeof callback === 'function') {
        callback({ ok: true, code, lanUrl: `http://${getLocalLanIp()}:${PORT}`, room });
      }
    } catch (err) {
      if (typeof callback === 'function') callback({ ok: false, error: err.message });
    }
  });

  // 2. JOIN BY SERVER CODE OR DIRECT LAN ROOM CLICK
  socket.on('join_room', ({ code, playerName, heroId } = {}, callback) => {
    try {
      const cleanCode = String(code || '').trim();
      const room = rooms.get(cleanCode);

      if (!room) {
        if (typeof callback === 'function') callback({ ok: false, error: 'Room code not found on this server.' });
        return;
      }

      if (Object.keys(room.players).length >= MAX_PLAYERS_PER_ROOM) {
        if (typeof callback === 'function') callback({ ok: false, error: 'Realm is full (6/6 players).' });
        return;
      }

      const playerInfo = {
        id: socket.id,
        name: playerName || 'Starfall Ally',
        heroId: heroId || 'sylphie',
        isHost: false
      };

      room.players[socket.id] = playerInfo;
      socket.join(cleanCode);
      socket.data.roomCode = cleanCode;

      // Notify Host & existing party members
      socket.to(cleanCode).emit('player_joined', playerInfo);
      console.log(`[ROOM ${cleanCode}] ${playerInfo.name} joined (${Object.keys(room.players).length}/6)`);

      if (typeof callback === 'function') {
        callback({ ok: true, code: cleanCode, hostId: room.hostId, players: room.players });
      }
    } catch (err) {
      if (typeof callback === 'function') callback({ ok: false, error: err.message });
    }
  });

  // 3. FAST 20Hz WORLD STATE SYNC (Host -> All Clients in Room)
  socket.on('world_state', (snapshot) => {
    const code = socket.data.roomCode;
    if (!code) return;
    // Volatile emit drops stale packets on congested Wi-Fi for silky-smooth motion
    socket.to(code).volatile.emit('world_state', snapshot);
  });

  // 4. CLIENT POSITION & INPUT SYNC (Client -> Host)
  socket.on('client_pos', (posData) => {
    const code = socket.data.roomCode;
    const room = rooms.get(code);
    if (!room) return;
    io.to(room.hostId).volatile.emit('client_pos', { id: socket.id, ...posData });
  });

  // 5. RELIABLE COMBAT ACTIONS (Attack, Parry, Dodge, Skill, Ult, Execute, Interact)
  socket.on('client_action', (actionData) => {
    const code = socket.data.roomCode;
    const room = rooms.get(code);
    if (!room) return;
    io.to(room.hostId).emit('client_action', { id: socket.id, ...actionData });
  });

  // 6. ANIME EVENTS (Sakuga Link Art Cut-Ins, Episode Title Cards, Campfire Skits)
  socket.on('broadcast_event', (eventPayload) => {
    const code = socket.data.roomCode;
    if (!code) return;
    socket.to(code).emit('broadcast_event', eventPayload);
  });

  // 7. CLEAN DISCONNECT & AUTOMATIC HOST MIGRATION
  socket.on('disconnect', () => {
    const code = socket.data.roomCode;
    if (!code || !rooms.has(code)) return;

    const room = rooms.get(code);
    const leavingPlayer = room.players[socket.id];
    delete room.players[socket.id];

    const remainingIds = Object.keys(room.players);
    if (remainingIds.length === 0) {
      rooms.delete(code);
      console.log(`[ROOM ${code}] Closed (empty).`);
      return;
    }

    // If Host disconnected, promote next player automatically
    if (room.hostId === socket.id) {
      const newHostId = remainingIds[0];
      room.hostId = newHostId;
      room.hostName = room.players[newHostId].name;
      room.players[newHostId].isHost = true;
      io.to(code).emit('host_migrated', { newHostId, hostName: room.hostName });
      console.log(`[ROOM ${code}] Host migrated to ${room.hostName}`);
    }

    io.to(code).emit('player_left', {
      id: socket.id,
      name: leavingPlayer ? leavingPlayer.name : 'Ally'
    });
  });
});

// Start Server on 0.0.0.0 so all devices on the same Wi-Fi can reach it
server.listen(PORT, '0.0.0.0', () => {
  const lanIp = getLocalLanIp();
  console.log('\n===============================================================');
  console.log(' ✦ AETHERIA: SHATTERED SPIRE — LAN & ROOM CODE SERVER ONLINE ✦');
  console.log('===============================================================');
  console.log(`  Local Laptop URL : http://localhost:${PORT}`);
  console.log(`  Same Wi-Fi URL   : http://${lanIp}:${PORT}  <-- Open on Phones/Laptops`);
  console.log('===============================================================\n');
});