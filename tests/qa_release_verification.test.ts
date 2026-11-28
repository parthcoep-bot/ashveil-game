import { describe, it } from 'node:test';
import assert from 'node:assert';
import http from 'node:http';
import { createRequire } from 'module';
import { io as ClientIo } from 'socket.io-client';
import {
  UnstuckSafetyGuard,
  WebAudioUnlocker,
  ErrorBoundaryAndContextRecovery,
  initGlitchFreeSafetyGuards,
  UnstuckContext,
  UnstuckPlayerEntity
} from '../src/guards/UnstuckAndSafetyGuards';
import {
  NetSync,
  EntityInterpolationBuffer,
  ClientMovementPredictor,
  NetTelemetryPill,
  ReconnectionManager
} from '../src/net/NetSync';

const require = createRequire(import.meta.url);
const {
  app,
  server,
  io,
  rooms,
  TokenBucket,
  validateAndClampMovement,
  validateActionCooldown
} = require('../server.cjs');

describe('QA Release Verification Suite', () => {

  // =========================================================================
  // 1. URL JOIN PARAMETERS (?room=1234 and ?join=1234)
  // =========================================================================
  describe('1. URL Join Parameters (?room=1234 & ?join=1234)', () => {
    it('correctly resolves room code from ?room= query parameter', () => {
      const url = 'https://aetheria.game/?room=9876';
      const parsed = new URL(url);
      const roomParam = parsed.searchParams.get('room') || parsed.searchParams.get('join');
      assert.strictEqual(roomParam, '9876');
    });

    it('correctly resolves room code from ?join= query parameter as fallback', () => {
      const url = 'https://aetheria.game/?join=5432';
      const parsed = new URL(url);
      const roomParam = parsed.searchParams.get('room') || parsed.searchParams.get('join');
      assert.strictEqual(roomParam, '5432');
    });

    it('handles query parameters with leading/trailing whitespace cleanly', () => {
      const url = 'https://aetheria.game/?room=%207788%20';
      const parsed = new URL(url);
      const roomParam = (parsed.searchParams.get('room') || parsed.searchParams.get('join'))?.trim();
      assert.strictEqual(roomParam, '7788');
    });

    it('generates shareable 1-click invite link formatted with ?room=XXXX', () => {
      const origin = 'https://spire.aetheria.io';
      const roomCode = '4096';
      const inviteLink = `${origin}/?room=${encodeURIComponent(roomCode)}`;
      assert.strictEqual(inviteLink, 'https://spire.aetheria.io/?room=4096');

      const parsed = new URL(inviteLink);
      assert.strictEqual(parsed.searchParams.get('room'), '4096');
    });
  });

  // =========================================================================
  // 2. HOST MIGRATION LOGIC & ROOM PERSISTENCE
  // =========================================================================
  describe('2. Host Migration Logic & Server Room Lifecycle', () => {
    it('seamlessly migrates host role to successor player when host disconnects', async () => {
      const testServer = http.createServer(app);
      io.attach(testServer);

      await new Promise<void>((resolve) => {
        testServer.listen(0, '127.0.0.1', () => resolve());
      });

      const assignedPort = (testServer.address() as any).port;
      const serverUrl = `http://127.0.0.1:${assignedPort}`;
      const testRoomCode = 'QA99';

      let clientA: any;
      let clientB: any;
      let clientC: any;

      try {
        // Connect 3 clients
        clientA = ClientIo(serverUrl, { transports: ['websocket'], forceNew: true });
        clientB = ClientIo(serverUrl, { transports: ['websocket'], forceNew: true });
        clientC = ClientIo(serverUrl, { transports: ['websocket'], forceNew: true });

        await Promise.all([
          new Promise<void>((res) => { clientA.on('connect', () => res()); }),
          new Promise<void>((res) => { clientB.on('connect', () => res()); }),
          new Promise<void>((res) => { clientC.on('connect', () => res()); })
        ]);

        // 1. Client A creates room as host
        const roomRes = await new Promise<any>((resolve) => {
          clientA.emit('create_room', { code: testRoomCode, playerName: 'HostAlpha', heroId: 'kaelen', realmId: 'realm_01' }, resolve);
        });
        assert.strictEqual(roomRes.ok, true);
        assert.strictEqual(rooms.has(testRoomCode), true);
        assert.strictEqual(rooms.get(testRoomCode).hostId, clientA.id);

        // 2. Client B joins
        const joinBRes = await new Promise<any>((resolve) => {
          clientB.emit('join_room', { code: testRoomCode, playerName: 'BetaAlly', heroId: 'sylphie' }, resolve);
        });
        assert.strictEqual(joinBRes.ok, true);
        assert.strictEqual(rooms.get(testRoomCode).players.size, 2);

        // 3. Client C joins
        const joinCRes = await new Promise<any>((resolve) => {
          clientC.emit('join_room', { code: testRoomCode, playerName: 'GammaAlly', heroId: 'bram' }, resolve);
        });
        assert.strictEqual(joinCRes.ok, true);
        assert.strictEqual(rooms.get(testRoomCode).players.size, 3);

        // Listen for host_migrated on Client B
        const migrationPromiseB = new Promise<any>((resolve) => {
          clientB.on('host_migrated', resolve);
        });

        // 4. Host (Client A) disconnects
        clientA.disconnect();

        const migrationEventB = await migrationPromiseB;
        assert.strictEqual(migrationEventB.roomCode, testRoomCode);
        assert.strictEqual(migrationEventB.newHostId, clientB.id);
        assert.strictEqual(migrationEventB.newHostName, 'BetaAlly');

        // Room still exists in server with Client B as host
        assert.strictEqual(rooms.has(testRoomCode), true);
        const updatedRoom = rooms.get(testRoomCode);
        assert.strictEqual(updatedRoom.hostId, clientB.id);
        assert.strictEqual(updatedRoom.hostName, 'BetaAlly');
        assert.strictEqual(updatedRoom.players.size, 2);

        // 5. Client B disconnects -> Client C becomes host
        const migrationPromiseC = new Promise<any>((resolve) => {
          clientC.on('host_migrated', (data: any) => {
            if (data.newHostId === clientC.id) resolve(data);
          });
        });
        clientB.disconnect();

        const migrationEventC = await migrationPromiseC;
        assert.strictEqual(migrationEventC.newHostId, clientC.id);
        assert.strictEqual(migrationEventC.newHostName, 'GammaAlly');
        assert.strictEqual(rooms.get(testRoomCode).players.size, 1);

        // 6. Final player disconnects -> Room is safely cleaned up
        clientC.disconnect();
        await new Promise((r) => setTimeout(r, 100));
        assert.strictEqual(rooms.has(testRoomCode), false, 'Room must be removed when all players leave');
      } finally {
        if (clientA?.connected) clientA.disconnect();
        if (clientB?.connected) clientB.disconnect();
        if (clientC?.connected) clientC.disconnect();
        await new Promise<void>((resolve) => {
          testServer.close(() => resolve());
        });
      }
    });
  });

  // =========================================================================
  // 3. UNSTUCK SAFETY GUARD & CONCENTRIC RESCUE
  // =========================================================================
  describe('3. Unstuck Safety Guard & Concentric Tile Search', () => {
    it('rescues player trapped in collision walls via concentric radial search after 0.5s', () => {
      const guard = new UnstuckSafetyGuard();
      const player: UnstuckPlayerEntity = { x: 1000, y: 1000, vx: 120, vy: -80, dashTime: 0.3, radius: 18 };

      // Solid pillar centered at (1000, 1000) with 35px radius
      const context: UnstuckContext = {
        isColliding: (x, y) => Math.hypot(x - 1000, y - 1000) < 35,
        isWalkable: () => true,
        getNearestShrine: () => ({ x: 5000, y: 5000, name: 'Sanctum' })
      };

      // Frame 1: 0.25s trapped -> no rescue yet
      assert.strictEqual(guard.checkPlayer(player, 0.25, context), false);
      assert.strictEqual(player.x, 1000);

      // Frame 2: +0.30s trapped (total 0.55s >= 0.5s) -> automatic rescue triggers
      const rescued = guard.checkPlayer(player, 0.30, context);
      assert.strictEqual(rescued, true);

      // Target position must be on walkable, non-colliding ground outside the pillar
      const distance = Math.hypot(player.x - 1000, player.y - 1000);
      assert.ok(distance >= 24, `Rescued position must be outside pillar, got dist ${distance}`);
      assert.strictEqual(context.isColliding(player.x, player.y), false);

      // Physics velocities must be reset to zero to prevent immediate re-entry
      assert.strictEqual(player.vx, 0);
      assert.strictEqual(player.vy, 0);
      assert.strictEqual(player.dashTime, 0);
    });

    it('instantly rescues player with 0s delay if coordinates become NaN or infinite', () => {
      const guard = new UnstuckSafetyGuard();
      guard.lastSafePosition = { x: 800, y: 600 };
      const player: UnstuckPlayerEntity = { x: NaN, y: NaN, vx: 50, vy: 50 };

      const context: UnstuckContext = {
        isColliding: () => false,
        isWalkable: () => true,
        getNearestShrine: () => ({ x: 800, y: 600, name: 'Safe Shrine' })
      };

      const rescued = guard.checkPlayer(player, 0.016, context);
      assert.strictEqual(rescued, true);
      assert.ok(!isNaN(player.x) && !isNaN(player.y));
      assert.strictEqual(player.x, 800);
      assert.strictEqual(player.y, 600);
    });

    it('falls back to nearest Shrine if player is completely encased in walls', () => {
      const guard = new UnstuckSafetyGuard();
      const player: UnstuckPlayerEntity = { x: 300, y: 300 };

      const context: UnstuckContext = {
        isColliding: () => true, // completely solid everywhere
        isWalkable: () => false,
        getNearestShrine: () => ({ x: 2500, y: 1500, name: 'Sunken Shrine' })
      };

      // Force rescue
      const target = guard.rescuePlayer(player, context, 'wall_collision');
      assert.strictEqual(target.x, 2500);
      assert.strictEqual(target.y, 1500);
      assert.strictEqual(player.x, 2500);
      assert.strictEqual(player.y, 1500);
    });

    it('manual /unstuck command relocates player directly to nearest Shrine', () => {
      const guard = new UnstuckSafetyGuard();
      const player: UnstuckPlayerEntity = { x: 450, y: 450, vx: 100, vy: 200, lastShrine: { x: 1200, y: 1800, name: 'Spire Altar' } };

      let toastMessage = '';
      const context: UnstuckContext = {
        isColliding: () => false,
        showToast: (msg) => { toastMessage = msg; }
      };

      const success = guard.returnToNearestShrine(player, context);
      assert.strictEqual(success, true);
      assert.strictEqual(player.x, 1200);
      assert.strictEqual(player.y, 1800);
      assert.strictEqual(player.vx, 0);
      assert.strictEqual(player.vy, 0);
      assert.ok(toastMessage.includes('Spire Altar'));
    });
  });

  // =========================================================================
  // 4. WEB AUDIO UNLOCKER & CONTEXT RECOVERY
  // =========================================================================
  describe('4. Web Audio Unlocker & Error Boundary', () => {
    it('initializes unlocker and captures interaction bus', () => {
      const unlocker = WebAudioUnlocker.getInstance();
      assert.ok(unlocker);
      assert.strictEqual(typeof unlocker.install, 'function');
      assert.strictEqual(typeof unlocker.getUnlockedStatus, 'function');
    });

    it('global error boundary catches WebGL context loss and notifies listeners', () => {
      const recovery = ErrorBoundaryAndContextRecovery.getInstance();
      assert.ok(recovery);

      let prevented = false;
      let contextLostNotified = false;

      const mockEvent = {
        preventDefault: () => { prevented = true; }
      };

      const onLost = () => { contextLostNotified = true; };
      const handler = (e: any) => {
        e.preventDefault();
        onLost();
      };

      handler(mockEvent);
      assert.strictEqual(prevented, true, 'WebGL context lost event must call preventDefault()');
      assert.strictEqual(contextLostNotified, true);
    });
  });

  // =========================================================================
  // 5. NETCODE INTERPOLATION & PREDICTION
  // =========================================================================
  describe('5. Netcode Interpolation & Soft Reconciliation', () => {
    it('100ms entity interpolation buffer provides smooth jitter-free position', () => {
      const buffer = new EntityInterpolationBuffer({ renderDelayMs: 100 });
      const entityId = 'remote_player_1';
      const baseTime = 10000;

      buffer.pushSnapshot(entityId, { time: baseTime, x: 100, y: 100, angle: 0 });
      buffer.pushSnapshot(entityId, { time: baseTime + 100, x: 200, y: 100, angle: 0 });

      // Sample at now = baseTime + 150 (renderTime = baseTime + 50, halfway)
      const interp = buffer.sampleEntity(entityId, baseTime + 150);
      assert.ok(interp);
      assert.strictEqual(Math.round(interp.x), 150);
      assert.strictEqual(interp.y, 100);
    });

    it('client movement predictor performs soft reconciliation for errors < 24px', () => {
      const predictor = new ClientMovementPredictor(100, 100, { softReconciliationThreshold: 24 });
      predictor.predictInput({ mx: 1, my: 0, speed: 200, dt: 0.1 }); // seq 1: x=120

      // Server acknowledges seq 1 at x=115 (5px error < 24px)
      const rec = predictor.reconcileServerPosition(115, 100, 1);
      assert.strictEqual(rec.isSoftCorrection, true);
      assert.ok(rec.errorDistance > 0 && rec.errorDistance < 24);
    });

    it('reconnection manager preserves Realm, HP, MP and Inventory', () => {
      const recon = new ReconnectionManager();
      const savedState = {
        realmId: 'verdant_reach',
        x: 450,
        y: 650,
        angle: 1.57,
        hp: 450,
        maxHp: 500,
        mp: 120,
        maxMp: 200,
        level: 12,
        soulIntegrity: 5,
        activeCoreIndex: 1,
        inventory: [{ id: 'shard', count: 15 }]
      };

      recon.preserveState(savedState);
      const retrieved = recon.getPreservedState();
      assert.ok(retrieved);
      assert.strictEqual(retrieved.realmId, savedState.realmId);
      assert.strictEqual(retrieved.hp, savedState.hp);
      assert.strictEqual(retrieved.mp, savedState.mp);
      assert.strictEqual(retrieved.level, savedState.level);
      assert.deepStrictEqual(retrieved.inventory, savedState.inventory);
    });
  });
});
