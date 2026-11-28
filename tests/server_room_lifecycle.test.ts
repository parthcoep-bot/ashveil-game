import { test } from 'node:test';
import assert from 'node:assert';
import http from 'http';
import { createRequire } from 'module';
import { io as ClientIo } from 'socket.io-client';

const require = createRequire(import.meta.url);
const {
  app,
  server,
  io,
  rooms,
  TokenBucket,
  validateAndClampMovement,
  validateActionCooldown,
  ACTION_COOLDOWNS,
  MAX_MOVEMENT_SPEED_PX_PER_SEC
} = require('../server.cjs');

test('TokenBucket: enforces burst limit and refills over time', async () => {
  const bucket = new TokenBucket(5, 10); // capacity 5, refill 10/s
  assert.strictEqual(bucket.consume(1), true);
  assert.strictEqual(bucket.consume(1), true);
  assert.strictEqual(bucket.consume(1), true);
  assert.strictEqual(bucket.consume(1), true);
  assert.strictEqual(bucket.consume(1), true);
  // Exhausted
  assert.strictEqual(bucket.consume(1), false);

  // Wait 250ms -> should refill ~2.5 tokens
  await new Promise((r) => setTimeout(r, 250));
  assert.strictEqual(bucket.consume(1), true);
  assert.strictEqual(bucket.consume(1), true);
});

test('Movement Validation: clamps illegal teleport hacks and allows legal movement', () => {
  const socketId = 'test_sock_speed';

  // Initial legal position
  const initial: any = { x: 400, y: 400, realmId: 'realm_01' };
  assert.strictEqual(validateAndClampMovement(socketId, initial), true);
  assert.strictEqual(initial.x, 400);
  assert.strictEqual(initial.y, 400);

  // Legal displacement: 50px away
  const legalMove: any = { x: 440, y: 430, realmId: 'realm_01' };
  assert.strictEqual(validateAndClampMovement(socketId, legalMove), true);
  assert.strictEqual(legalMove.x, 440);
  assert.strictEqual(legalMove.y, 430);

  // Teleport hack: jumping 3000px instantaneously
  const teleportAttempt: any = { x: 3440, y: 3430, realmId: 'realm_01' };
  assert.strictEqual(validateAndClampMovement(socketId, teleportAttempt), true);
  assert.strictEqual(teleportAttempt._clamped, true);
  // Clamped coordinates should be significantly less than 3440
  assert.ok(teleportAttempt.x < 600, `Expected clamped x < 600, got ${teleportAttempt.x}`);
  assert.ok(teleportAttempt.y < 600, `Expected clamped y < 600, got ${teleportAttempt.y}`);

  // Permitted warp with flag
  const permittedWarp: any = { x: 5000, y: 5000, isWarp: true, realmId: 'realm_01' };
  assert.strictEqual(validateAndClampMovement(socketId, permittedWarp), true);
  assert.strictEqual(permittedWarp.x, 5000);
  assert.strictEqual(permittedWarp.y, 5000);

  // Non-finite position rejection
  assert.strictEqual(validateAndClampMovement(socketId, { x: NaN, y: 500 }), false);
  assert.strictEqual(validateAndClampMovement(socketId, { x: 500, y: Infinity }), false);
});

test('Action Cooldowns: enforces minimum interval between player actions', async () => {
  const socketId = 'test_sock_actions';

  // First attack passes
  assert.strictEqual(validateActionCooldown(socketId, 'attack'), true);
  // Immediate second attack (0ms elapsed) fails
  assert.strictEqual(validateActionCooldown(socketId, 'attack'), false);

  // Wait for attack cooldown (min 110ms)
  await new Promise((r) => setTimeout(r, 120));
  assert.strictEqual(validateActionCooldown(socketId, 'attack'), true);

  // Dash cooldown
  assert.strictEqual(validateActionCooldown(socketId, 'dash'), true);
  assert.strictEqual(validateActionCooldown(socketId, 'dash'), false);
  await new Promise((r) => setTimeout(r, 460));
  assert.strictEqual(validateActionCooldown(socketId, 'dash'), true);
});

test('Host Migration & Room Lifecycle: room persists and migrates host when host disconnects', async () => {
  const testServer = http.createServer(app);
  io.attach(testServer);

  await new Promise<void>((resolve) => {
    testServer.listen(0, '127.0.0.1', () => resolve());
  });

  const assignedPort = (testServer.address() as any).port;
  const serverUrl = `http://127.0.0.1:${assignedPort}`;
  let clientA: any;
  let clientB: any;
  let clientC: any;

  try {
    // 1. Client A (Host) connects and creates room 7711
    clientA = ClientIo(serverUrl, { transports: ['websocket'], forceNew: true });
    clientB = ClientIo(serverUrl, { transports: ['websocket'], forceNew: true });
    clientC = ClientIo(serverUrl, { transports: ['websocket'], forceNew: true });

    await Promise.all([
      new Promise<void>((res) => { clientA.on('connect', () => res()); }),
      new Promise<void>((res) => { clientB.on('connect', () => res()); }),
      new Promise<void>((res) => { clientC.on('connect', () => res()); })
    ]);

    const roomCode = '7711';

    // Client A creates room
    const hostRes: any = await new Promise((resolve) => {
      clientA.emit(
        'create_room',
        { code: roomCode, playerName: 'HostAlpha', heroId: 'kaelen', realmId: 'realm_01' },
        resolve
      );
    });
    assert.strictEqual(hostRes.ok, true);
    assert.strictEqual(rooms.has(roomCode), true);
    assert.strictEqual(rooms.get(roomCode).hostName, 'HostAlpha');

    // Client B joins room
    const joinResB: any = await new Promise((resolve) => {
      clientB.emit(
        'join_room',
        { code: roomCode, playerName: 'BetaAlly', heroId: 'sylphie' },
        resolve
      );
    });
    assert.strictEqual(joinResB.ok, true);

    // Client C joins room
    const joinResC: any = await new Promise((resolve) => {
      clientC.emit(
        'join_room',
        { code: roomCode, playerName: 'GammaAlly', heroId: 'bram' },
        resolve
      );
    });
    assert.strictEqual(joinResC.ok, true);

    const roomObj = rooms.get(roomCode);
    assert.strictEqual(roomObj.players.size, 3);
    assert.strictEqual(roomObj.hostId, clientA.id);

    // Listen for host migration on Client B
    const migrationPromiseB = new Promise<any>((resolve) => {
      clientB.on('host_migrated', (data: any) => resolve(data));
    });

    // 2. Client A (Host) disconnects!
    clientA.disconnect();

    const migrationData = await migrationPromiseB;
    assert.strictEqual(migrationData.roomCode, roomCode);
    assert.strictEqual(migrationData.newHostId, clientB.id);
    assert.strictEqual(migrationData.newHostName, 'BetaAlly');

    // Verify room STILL EXISTS in server state!
    assert.strictEqual(rooms.has(roomCode), true);
    const updatedRoom = rooms.get(roomCode);
    assert.strictEqual(updatedRoom.hostId, clientB.id);
    assert.strictEqual(updatedRoom.hostName, 'BetaAlly');
    assert.strictEqual(updatedRoom.players.size, 2);

    // 3. Client B disconnects -> Client C becomes host
    const migrationPromiseC = new Promise<any>((resolve) => {
      clientC.on('host_migrated', (data: any) => {
        if (data.newHostId === clientC.id) resolve(data);
      });
    });

    clientB.disconnect();

    const migrationDataC = await migrationPromiseC;
    assert.strictEqual(migrationDataC.newHostId, clientC.id);
    assert.strictEqual(migrationDataC.newHostName, 'GammaAlly');
    assert.strictEqual(rooms.get(roomCode).players.size, 1);

    // 4. Client C disconnects -> Room now has 0 players and is deleted
    clientC.disconnect();
    await new Promise((r) => setTimeout(r, 100));
    assert.strictEqual(rooms.has(roomCode), false);
  } finally {
    if (clientA) clientA.disconnect();
    if (clientB) clientB.disconnect();
    if (clientC) clientC.disconnect();
    await new Promise<void>((resolve) => {
      testServer.close(() => resolve());
    });
  }
});
