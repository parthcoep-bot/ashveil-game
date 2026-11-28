// ============================================================================
// AETHERIA: SHATTERED SPIRE — AUTHORITATIVE SOCKET.IO HANDLER & AOI BROADCASTER
// ============================================================================

import { Server, Socket } from 'socket.io';
import { ShardManager } from '../world/ShardManager';
import { DeltaCompressor, EntitySnapshot } from './DeltaCompressor';
import { AccountRepo } from '../db/AccountRepo';
import { CharacterRepo } from '../db/CharacterRepo';
import { PlayerInputPacketSchema, CombatActionPacketSchema, WorldInteractPacketSchema, SendChatPacketSchema } from '../../shared/schemas/packets';
import { PlayerState } from '../../shared/types/entities';
import { GAME_CONSTANTS } from '../../shared/constants/balance';
import { ChatManager } from '../social/ChatManager';

interface AuthenticatedSocket extends Socket {
  accountId?: string;
  charId?: string;
  shardKey?: string;
}

export class SocketHandler {
  private io: Server;
  private shardManager = ShardManager.getInstance();
  private deltaCompressor = new DeltaCompressor();
  private accountRepo = new AccountRepo();
  private charRepo = new CharacterRepo();

  constructor(io: Server) {
    this.io = io;
    this.setupListeners();
    this.startAoiBroadcastLoop();
  }

  private setupListeners() {
    this.io.on('connection', (socket: AuthenticatedSocket) => {
      // 1. Auth: Guest
      socket.on('auth:guest', (_, callback) => {
        try {
          const guest = this.accountRepo.createGuest();
          socket.accountId = guest.accountId;
          callback({ success: true, ...guest });
        } catch (err: any) {
          callback({ success: false, error: err.message });
        }
      });

      // 2. Auth: Register
      socket.on('auth:register', (data, callback) => {
        try {
          const res = this.accountRepo.register(data.username, data.password);
          socket.accountId = res.accountId;
          callback({ success: true, ...res });
        } catch (err: any) {
          callback({ success: false, error: err.message });
        }
      });

      // 3. Auth: Login
      socket.on('auth:login', (data, callback) => {
        try {
          const res = this.accountRepo.login(data.username, data.password);
          socket.accountId = res.accountId;
          callback({ success: true, ...res });
        } catch (err: any) {
          callback({ success: false, error: err.message });
        }
      });

      // 4. Character: List
      socket.on('char:list', (_, callback) => {
        if (!socket.accountId) return callback({ success: false, error: 'Unauthorized' });
        const list = this.charRepo.getByAccount(socket.accountId);
        callback({ success: true, characters: list });
      });

      // 5. Character: Create
      socket.on('char:create', (data, callback) => {
        if (!socket.accountId) return callback({ success: false, error: 'Unauthorized' });
        try {
          const char = this.charRepo.create(socket.accountId, data.name, data.heroId);
          callback({ success: true, character: char });
        } catch (err: any) {
          callback({ success: false, error: err.message });
        }
      });

      // 6. Character: Select & Join Shard
      socket.on('char:select', (data, callback) => {
        if (!socket.accountId) return callback({ success: false, error: 'Unauthorized' });
        const char = this.charRepo.getById(data.characterId);
        if (!char || char.account_id !== socket.accountId) {
          return callback({ success: false, error: 'Character not found' });
        }

        socket.charId = char.id;
        const shard = this.shardManager.findAvailableShard(char.realm_id || 'verdant_reach');
        socket.shardKey = shard.shardId;

        const playerState: PlayerState = {
          id: socket.id,
          charId: char.id,
          username: char.name,
          heroId: char.hero_id,
          level: char.level,
          hp: char.hp || 185,
          maxHp: char.max_hp || 185,
          mp: char.mp || 110,
          maxMp: char.max_mp || 110,
          stamina: 100,
          maxStamina: 100,
          soulIntegrity: char.soul_integrity,
          guiltStacks: char.guilt_stacks,
          isParrying: false,
          parryWindowRemainingMs: 0,
          isDodging: false,
          isDowned: false,
          bleedoutTimerMs: 0,
          isMounted: false,
          activeCore: (char.active_core as any) || 'astral',
          equippedHeart: char.equipped_heart,
          animState: 'idle',
          facing: 1,
          buffs: [],
          currentRealm: char.realm_id,
          title: char.title,
          comboCount: 0,
          styleRank: 'D',
          x: char.x || 420,
          y: char.y || 950,
          vx: 0,
          vy: 0,
          angle: 0
        };

        shard.players.set(socket.id, playerState);
        shard.spatialGrid.insert(playerState);

        callback({ success: true, character: char, shardId: shard.shardId, playerState });
      });

      // 7. Authoritative Player Input
      socket.on('player:input', (raw) => {
        const parsed = PlayerInputPacketSchema.safeParse(raw);
        if (!parsed.success || !socket.shardKey) return;
        const shard = this.shardManager.shards.get(socket.shardKey);
        if (!shard) return;

        const ack = shard.validatePlayerInput(socket.id, parsed.data);
        socket.emit('player:ack', ack);
      });

      // 8. Combat Action
      socket.on('combat:action', (raw) => {
        const parsed = CombatActionPacketSchema.safeParse(raw);
        if (!parsed.success || !socket.shardKey) return;
        const shard = this.shardManager.shards.get(socket.shardKey);
        if (!shard) return;

        const player = shard.players.get(socket.id);
        if (!player || player.isDowned) return;

        if (parsed.data.type === 'parry') {
          player.isParrying = true;
          player.parryWindowRemainingMs = GAME_CONSTANTS.PARRY_WINDOW_MS;
          // Broadcast parry telegraph to nearby players in AOI
          const nearby = shard.spatialGrid.queryRadius(player.x, player.y, GAME_CONSTANTS.AOI_RADIUS_PX);
          for (const ent of nearby) {
            if (ent.id !== socket.id && shard.players.has(ent.id)) {
              this.io.to(ent.id).emit('combat:parry_attempt', { playerId: socket.id, x: player.x, y: player.y });
            }
          }
        }
      });

      // 9. World Interact
      socket.on('world:interact', (raw) => {
        const parsed = WorldInteractPacketSchema.safeParse(raw);
        if (!parsed.success || !socket.shardKey) return;
        const shard = this.shardManager.shards.get(socket.shardKey);
        if (!shard) return;

        const player = shard.players.get(socket.id);
        if (!player) return;

        if (parsed.data.type === 'shrine') {
          player.hp = player.maxHp;
          player.mp = player.maxMp;
          socket.emit('player:healed', { hp: player.hp, mp: player.mp });
        }
      });

      // 10. Chat Message & Slash Emotes (/bow, /cheer, /kneel, /taunt, /sit)
      socket.on('chat:send', (raw) => {
        const parsed = SendChatPacketSchema.safeParse(raw);
        if (!parsed.success || !socket.shardKey || !socket.charId) return;
        const shard = this.shardManager.shards.get(socket.shardKey);
        if (!shard) return;
        const player = shard.players.get(socket.id);
        if (!player) return;

        const chatMgr = ChatManager.getInstance();
        if (!chatMgr.canSendMessage(socket.charId)) {
          return socket.emit('chat:error', { error: 'You are speaking too quickly.' });
        }

        const text = parsed.data.text.trim();
        const emote = chatMgr.parseEmote(text);

        if (emote) {
          player.emote = {
            type: emote,
            startedAt: Date.now(),
            durationMs: 4000
          };

          const actionMsg = chatMgr.createMessage('zone', socket.charId, player.username, chatMgr.getEmoteDescription(player.username, emote));
          for (const pid of shard.players.keys()) {
            this.io.to(pid).emit('chat:message', actionMsg);
            this.io.to(pid).emit('player:emote', { playerId: socket.id, emote, x: player.x, y: player.y });
          }
        } else {
          const chatMsg = chatMgr.createMessage(parsed.data.channel, socket.charId, player.username, text);
          if (parsed.data.channel === 'world') {
            this.io.emit('chat:message', chatMsg);
          } else {
            for (const pid of shard.players.keys()) {
              this.io.to(pid).emit('chat:message', chatMsg);
            }
          }
        }
      });

      // 11. Direct Emote Trigger
      socket.on('player:emote', (data: { type: 'bow' | 'cheer' | 'kneel' | 'taunt' | 'sit' }) => {
        if (!socket.shardKey || !socket.charId) return;
        const shard = this.shardManager.shards.get(socket.shardKey);
        if (!shard) return;
        const player = shard.players.get(socket.id);
        if (!player) return;

        player.emote = {
          type: data.type,
          startedAt: Date.now(),
          durationMs: 4000
        };

        const chatMgr = ChatManager.getInstance();
        const actionMsg = chatMgr.createMessage('zone', socket.charId, player.username, chatMgr.getEmoteDescription(player.username, data.type));
        for (const pid of shard.players.keys()) {
          this.io.to(pid).emit('chat:message', actionMsg);
          this.io.to(pid).emit('player:emote', { playerId: socket.id, emote: data.type, x: player.x, y: player.y });
        }
      });

      // Live NetSync Ping/Pong Telemetry
      socket.on('net:ping', (data, cb) => {
        if (typeof cb === 'function') cb(data);
        else socket.emit('net:pong', data);
      });

      // 12. Disconnect & Persistence
      socket.on('disconnect', () => {
        this.deltaCompressor.removeClient(socket.id);
        if (socket.shardKey) {
          const shard = this.shardManager.shards.get(socket.shardKey);
          if (shard) {
            const player = shard.players.get(socket.id);
            if (player && socket.charId) {
              this.charRepo.savePosition(socket.charId, shard.realmId, player.x, player.y, player.hp, player.mp);
            }
            shard.players.delete(socket.id);
            shard.spatialGrid.remove(socket.id);
          }
        }
      });
    });
  }

  /**
   * 20Hz Spatial AOI Delta Broadcast Loop
   */
  private startAoiBroadcastLoop() {
    setInterval(() => {
      for (const [shardKey, shard] of this.shardManager.shards.entries()) {
        for (const [socketId, player] of shard.players.entries()) {
          // Query only entities inside 1600px AOI radius
          const nearbyEntities = shard.spatialGrid.queryRadius(player.x, player.y, GAME_CONSTANTS.AOI_RADIUS_PX);
          const snapshots: EntitySnapshot[] = nearbyEntities.map(ent => ({
            id: ent.id,
            type: shard.players.has(ent.id) ? 'player' : 'enemy',
            x: ent.x,
            y: ent.y,
            vx: ent.vx || 0,
            vy: ent.vy || 0,
            angle: ent.angle || 0,
            hp: ent.hp || 100,
            maxHp: ent.maxHp || 100,
            animState: ent.animState || 'idle',
            facing: ent.facing || 1,
            heroId: ent.heroId,
            name: ent.name || ent.username,
            emote: ent.emote,
            archetype: ent.archetype,
            rollingDps: ent.rollingDps,
            telegraph: ent.telegraph
          }));

          const delta = this.deltaCompressor.getDelta(socketId, snapshots);
          if (delta.entered.length > 0 || delta.updated.length > 0 || delta.exitedIds.length > 0) {
            this.io.to(socketId).volatile.emit('world:aoi_delta', delta);
          }
        }
      }
    }, GAME_CONSTANTS.SERVER_TICK_MS);
  }
}
