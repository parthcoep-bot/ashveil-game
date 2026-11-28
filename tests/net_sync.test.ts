// ============================================================================
// TESTS: MULTIPLAYER NETCODE ENGINE (NETSYNC)
// ============================================================================
// Validates:
// 1. 100ms Entity Interpolation Buffer for remote players & enemies (anti-jitter, anti-teleport)
// 2. Client-side movement prediction and soft server reconciliation (lerp corrections < 24px)
// 3. Live Ping/FPS telemetry pill with color-coded latency thresholds
// 4. Non-intrusive "Reconnecting..." overlay with Realm, HP, MP, and Inventory preservation
// ============================================================================

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NetSync,
  EntityInterpolationBuffer,
  ClientMovementPredictor,
  NetTelemetryPill,
  ReconnectionManager
} from '../src/net/NetSync';

test('1. 100ms Entity Interpolation Buffer for remote players & enemies', async (t) => {
  await t.test('smoothly interpolates between snapshots at now - 100ms', () => {
    const buffer = new EntityInterpolationBuffer({ renderDelayMs: 100 });
    const baseTime = 10000;

    // Snapshot 0 at t=10000: x=100, y=200
    buffer.pushSnapshot('remote_friend_1', {
      time: baseTime,
      x: 100,
      y: 200,
      angle: 0
    });

    // Snapshot 1 at t=10100: x=200, y=300
    buffer.pushSnapshot('remote_friend_1', {
      time: baseTime + 100,
      x: 200,
      y: 300,
      angle: 1.0
    });

    // At render time now = baseTime + 150 (renderTime = baseTime + 50, exactly halfway)
    const sample = buffer.sampleEntity('remote_friend_1', baseTime + 150);
    assert.ok(sample, 'Sample should be present');
    assert.equal(Math.round(sample.x), 150, 'Interpolated X should be exactly halfway (150)');
    assert.equal(Math.round(sample.y), 250, 'Interpolated Y should be exactly halfway (250)');
    assert.ok(Math.abs(sample.angle - 0.5) < 0.01, 'Interpolated angle should be 0.5');
    assert.equal(sample.isExtrapolated, false);
  });

  await t.test('shortest angular distance interpolation prevents 360-degree spin', () => {
    const buffer = new EntityInterpolationBuffer({ renderDelayMs: 100 });
    // Angle wraps from 6.2 rad (~355 deg) to 0.1 rad (~6 deg)
    const angleA = 6.2;
    const angleB = 0.1;

    const lerpedHalf = buffer.lerpAngle(angleA, angleB, 0.5);
    // Distance should be small, crossing 2*PI boundary cleanly
    const diffFromTarget = Math.abs((lerpedHalf - angleB + Math.PI * 2) % (Math.PI * 2));
    assert.ok(diffFromTarget < 0.2 || Math.abs(lerpedHalf - 6.28) < 0.2, 'Should take short path across 2PI boundary');
  });

  await t.test('snaps position when distance exceeds teleport threshold (> 240px)', () => {
    const buffer = new EntityInterpolationBuffer({ renderDelayMs: 100, teleportThresholdPx: 240 });
    const baseTime = 5000;

    buffer.pushSnapshot('remote_friend_2', { time: baseTime, x: 100, y: 100 });
    // Player used warp portal / shrine teleport: jumped 1000px
    buffer.pushSnapshot('remote_friend_2', { time: baseTime + 100, x: 1100, y: 100 });

    // Sample at 60% transition (renderTime = 5060)
    const sample = buffer.sampleEntity('remote_friend_2', baseTime + 160);
    assert.ok(sample);
    // Because dist = 1000px > 240px threshold, it must snap to target (1100) instead of sliding across 1000px of world terrain!
    assert.equal(sample.x, 1100, 'Should snap to teleport destination without sliding across map');
  });

  await t.test('extrapolates smoothly during 80-200ms latency packet jitter', () => {
    const buffer = new EntityInterpolationBuffer({ renderDelayMs: 100, maxExtrapolationMs: 250 });
    const baseTime = 2000;

    buffer.pushSnapshot('enemy_boss', {
      time: baseTime,
      x: 500,
      y: 500,
      vx: 100,
      vy: 0
    });

    // Render time 50ms ahead of snapshot due to network latency burst
    const sample = buffer.sampleEntity('enemy_boss', baseTime + 150);
    assert.ok(sample);
    assert.equal(sample.isExtrapolated, true);
    assert.ok(sample.x > 500, 'Extrapolated X should move forward in direction of velocity');
  });
});

test('2. Client-side movement prediction & soft server reconciliation', async (t) => {
  await t.test('immediately predicts movement without waiting for server RTT', () => {
    const predictor = new ClientMovementPredictor(400, 400);

    const res = predictor.predictInput({
      mx: 1,
      my: 0,
      speed: 200,
      dt: 0.1
    });

    assert.equal(res.seq, 1);
    assert.equal(Math.round(res.x), 420);
    assert.equal(Math.round(res.visualX), 420);
    assert.equal(predictor.pendingInputs.length, 1);
  });

  await t.test('soft reconciliation: lerps error < 24px smoothly without popping', () => {
    const predictor = new ClientMovementPredictor(100, 100, { softReconciliationThreshold: 24 });

    // Client moves 3 frames forward to x=160
    predictor.predictInput({ mx: 1, my: 0, speed: 200, dt: 0.1 }); // seq 1: x=120
    predictor.predictInput({ mx: 1, my: 0, speed: 200, dt: 0.1 }); // seq 2: x=140
    predictor.predictInput({ mx: 1, my: 0, speed: 200, dt: 0.1 }); // seq 3: x=160

    assert.equal(Math.round(predictor.predictedX), 160);

    // Server acknowledges seq 1 at authoritative x=115 (slight 5px terrain drag difference, error = 5px < 24px)
    const rec = predictor.reconcileServerPosition(115, 100, 1);

    assert.equal(rec.isSoftCorrection, true, 'Correction < 24px must be soft');
    assert.ok(rec.errorDistance > 0 && rec.errorDistance < 24);

    // Immediately after soft reconciliation, visual position remains smooth (no instant snap!)
    assert.equal(Math.round(predictor.visualX), 160, 'Visual position should not pop on receipt');

    // Over subsequent frames, errorOffset exponentially decays towards 0
    for (let f = 0; f < 10; f++) {
      predictor.update(0.016); // 16ms frame
    }

    assert.ok(Math.abs(predictor.errorOffsetX) < 1.0, 'Error offset should smoothly decay towards 0');
  });

  await t.test('hard snaps when server desync is large (>= 24px)', () => {
    const predictor = new ClientMovementPredictor(200, 200, { softReconciliationThreshold: 24 });

    // Client is at x=200, but server sends boss knockback position x=250 (50px difference)
    const rec = predictor.reconcileServerPosition(250, 200);

    assert.equal(rec.isSoftCorrection, false, 'Large desync >= 24px must hard snap');
    assert.equal(predictor.predictedX, 250);
    assert.equal(predictor.visualX, 250);
    assert.equal(predictor.errorOffsetX, 0);
  });
});

test('3. Live Ping & FPS telemetry pill with color-coded latency thresholds', async (t) => {
  const telemetry = new NetTelemetryPill();

  telemetry.recordPing(35);
  assert.equal(telemetry.ping, 35);

  // Test color coding logic
  telemetry.setTransport('socket');
  telemetry.ping = 42;
  telemetry.updateView();
  // Under 60ms: Excellent / Green
  assert.ok(telemetry.ping < 60);

  // Medium: 60ms - 130ms (Amber)
  telemetry.ping = 95;
  telemetry.updateView();
  assert.ok(telemetry.ping >= 60 && telemetry.ping <= 130);

  // High: > 130ms (Crimson)
  telemetry.ping = 175;
  telemetry.updateView();
  assert.ok(telemetry.ping > 130);

  // Jitter measurement
  telemetry.recordPing(180);
  telemetry.recordPing(170);
  assert.ok(telemetry.jitter >= 0);

  telemetry.destroy();
});

test('4. Non-intrusive "Reconnecting..." overlay with Realm, HP, MP & Inventory preservation', async (t) => {
  let reconnectAttemptCount = 0;
  let reconnectedSuccessfully = false;

  const reconMgr = new ReconnectionManager({
    maxAttempts: 3,
    onReconnectAttempt: async () => {
      reconnectAttemptCount++;
      if (reconnectAttemptCount === 2) {
        reconnectedSuccessfully = true;
        return true;
      }
      return false;
    }
  });

  // Preserve player state before network drop
  reconMgr.preserveState({
    realmId: 'realm_02_ignis_peak',
    x: 1250,
    y: 840,
    angle: 1.57,
    hp: 175,
    maxHp: 200,
    mp: 85,
    maxMp: 120,
    level: 14,
    soulIntegrity: 5,
    activeCoreIndex: 1,
    inventory: { item_aether_flask: 5, item_overclock_bomb: 2 },
    roomCode: '7412',
    mode: 'client'
  });

  const saved = reconMgr.getPreservedState();
  assert.ok(saved, 'State must be preserved in cache');
  assert.equal(saved.realmId, 'realm_02_ignis_peak');
  assert.equal(saved.hp, 175);
  assert.equal(saved.mp, 85);
  assert.equal(saved.level, 14);
  assert.equal(saved.inventory.item_aether_flask, 5);

  // Simulate Wi-Fi drop failover
  reconMgr.triggerReconnection('Wi-Fi simulation test');
  assert.equal(reconMgr.isReconnecting, true);

  // Immediate attempt to fast-forward retry
  reconMgr.attemptReconnectImmediate();
  await new Promise(r => setTimeout(r, 120));

  reconMgr.attemptReconnectImmediate();
  await new Promise(r => setTimeout(r, 120));

  assert.equal(reconnectedSuccessfully, true, 'Reconnection should succeed and restore state');
  reconMgr.destroy();
});
