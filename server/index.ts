// ============================================================================
// AETHERIA: SHATTERED SPIRE — MMO SERVER BOOTSTRAP
// ============================================================================

import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import os from 'os';
import { DatabaseAdapter } from './db/DatabaseAdapter';
import { CharacterRepo } from './db/CharacterRepo';
import { InventoryRepo } from './db/InventoryRepo';
import { SocketHandler } from './net/SocketHandler';

const PORT = parseInt(process.env.PORT || '3000', 10);
const app = express();
const server = http.createServer(app);

// Initialize SQLite WAL Database
DatabaseAdapter.getInstance();

// Security & CORS
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: '*' }));
app.use(express.json());

// Serve static assets & client bundle
app.use(express.static(path.resolve(process.cwd(), 'dist')));
app.use('/public', express.static(path.resolve(process.cwd(), 'public')));
app.use('/data', express.static(path.resolve(process.cwd(), 'data')));

// Health & Status endpoints
app.get('/health', (_, res) => {
  res.json({ status: 'ok', time: Date.now() });
});

app.get('/api/status', (_, res) => {
  res.json({
    status: 'online',
    title: 'Aetheria: Shattered Spire MMO',
    version: '2.0.0',
    port: PORT
  });
});

app.get('/api/leaderboard', (_, res) => {
  try {
    const charRepo = new CharacterRepo();
    const leaderboard = charRepo.getLeaderboard();
    res.json({ success: true, leaderboard });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/inventory/salvage-junk', (req, res) => {
  try {
    const { charId } = req.body || {};
    if (!charId) return res.status(400).json({ success: false, error: 'charId required' });
    const invRepo = new InventoryRepo();
    const result = invRepo.salvageJunkItems(charId);
    res.json({ success: true, ...result });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Optional Live AI NPC Dialogue endpoint (gemini-2.5-flash with static script fallback)
app.post('/api/ai-dialogue', async (req, res) => {
  const { npcId, playerQuestion } = req.body || {};
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    // 100% seamless fallback to static lore script
    return res.json({
      success: true,
      mode: 'static_script',
      reply: 'The ancient bells echo with silence... (Add GEMINI_API_KEY in .env for dynamic AI conversation).'
    });
  }

  try {
    // If Gemini key is set, call Gemini API
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are an NPC in the dark-fantasy anime MMO "Aetheria: Shattered Spire". NPC ID: ${npcId}. Answer the player's question in character using solemn, gothic prose: "${playerQuestion}"`
          }]
        }]
      })
    });
    const data: any = await response.json();
    const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'May the light of the Prie-Dieu guide your blade.';
    res.json({ success: true, mode: 'ai_live', reply: replyText });
  } catch (err: any) {
    res.json({ success: true, mode: 'fallback', reply: 'The mists of Aetheria obscure my voice...' });
  }
});

// Socket.IO Server Setup
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
  pingInterval: 10000,
  pingTimeout: 5000
});

new SocketHandler(io);

// Detect LAN IP for local co-op
function getLocalLanIp(): string {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]!) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

server.listen(PORT, '0.0.0.0', () => {
  const lanIp = getLocalLanIp();
  console.log(`\n============================================================`);
  console.log(`🗡️  AETHERIA: SHATTERED SPIRE — AUTHORITATIVE MMO SERVER`);
  console.log(`============================================================`);
  console.log(`Local Access:   http://localhost:${PORT}`);
  console.log(`LAN Co-op URL:  http://${lanIp}:${PORT}`);
  console.log(`Tick Rate:      20Hz Authoritative Simulation`);
  console.log(`Spatial AOI:    256px Hash Grid (1600px Interest Radius)`);
  console.log(`Database:       SQLite WAL (Zero-Config Persistent Storage)`);
  console.log(`============================================================\n`);
});
