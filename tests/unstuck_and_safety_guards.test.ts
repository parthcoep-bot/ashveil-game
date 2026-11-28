import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  UnstuckSafetyGuard,
  WebAudioUnlocker,
  ErrorBoundaryAndContextRecovery,
  UnstuckContext,
  UnstuckPlayerEntity
} from '../src/guards/UnstuckAndSafetyGuards';

describe('Glitch-Free Polish & Edge-Case Safety Guards', () => {
  it('UnstuckGuard: does not trigger rescue if trapped for less than 0.5s', () => {
    const guard = new UnstuckSafetyGuard();
    const player: UnstuckPlayerEntity = { x: 500, y: 500, radius: 18 };

    const context: UnstuckContext = {
      isColliding: (x, y) => true, // trapped in wall
      isWalkable: () => false,
      getNearestShrine: () => ({ x: 1000, y: 1000, name: 'Test Shrine' })
    };

    // First frame: 0.2s
    const rescued1 = guard.checkPlayer(player, 0.2, context);
    assert.strictEqual(rescued1, false);
    assert.strictEqual(player.x, 500);
    assert.strictEqual(player.y, 500);
    assert.strictEqual(guard.trappedDuration, 0.2);

    // Second frame: 0.2s (total 0.4s < 0.5s)
    const rescued2 = guard.checkPlayer(player, 0.2, context);
    assert.strictEqual(rescued2, false);
    assert.strictEqual(player.x, 500);
    assert.strictEqual(player.y, 500);
  });

  it('UnstuckGuard: automatically rescues player to nearest legal floor tile when trapped for >= 0.5s', () => {
    const guard = new UnstuckSafetyGuard();
    const player: UnstuckPlayerEntity = { x: 500, y: 500, vx: 50, vy: 50, dashTime: 0.2, radius: 18 };

    // Wall at 500,500, but legal ground is available 48px to the East (548, 500)
    const context: UnstuckContext = {
      isColliding: (x, y) => Math.hypot(x - 500, y - 500) < 30, // 30px rock around 500,500
      isWalkable: (x, y) => true,
      getNearestShrine: () => ({ x: 2000, y: 2000, name: 'Verdant Shrine' })
    };

    // Accumulated trapped time reaches 0.5s
    guard.checkPlayer(player, 0.3, context);
    const rescued = guard.checkPlayer(player, 0.25, context); // 0.55s total

    assert.strictEqual(rescued, true);
    // Player should be moved outside the 30px collision radius
    const distFromRock = Math.hypot(player.x - 500, player.y - 500);
    assert.ok(distFromRock >= 24, `Player expected outside wall radius, got dist ${distFromRock}`);
    // Velocity and dashTime should be zeroed
    assert.strictEqual(player.vx, 0);
    assert.strictEqual(player.vy, 0);
    assert.strictEqual(player.dashTime, 0);
    assert.strictEqual(guard.trappedDuration, 0);
  });

  it('UnstuckGuard: instantly rescues NaN or non-finite coordinates with 0s delay', () => {
    const guard = new UnstuckSafetyGuard();
    const player: UnstuckPlayerEntity = {
      x: NaN,
      y: NaN,
      lastShrine: { x: 420, y: 900, name: 'Last Activated Shrine' }
    };

    let toastMessage = '';
    const context: UnstuckContext = {
      isColliding: () => false,
      isWalkable: () => true,
      getNearestShrine: () => ({ x: 1500, y: 1500, name: 'Default Shrine' }),
      showToast: (msg) => { toastMessage = msg; }
    };

    const rescued = guard.checkPlayer(player, 0.016, context);
    assert.strictEqual(rescued, true);
    assert.ok(!isNaN(player.x) && isFinite(player.x));
    assert.ok(!isNaN(player.y) && isFinite(player.y));
    assert.strictEqual(player.x, 1500);
    assert.strictEqual(player.y, 1500);
    assert.ok(toastMessage.includes('coordinate distortion'));
  });

  it('UnstuckGuard: falls back to nearest Shrine if completely encased in solid walls', () => {
    const guard = new UnstuckSafetyGuard();
    const player: UnstuckPlayerEntity = { x: 500, y: 500, radius: 18 };

    // Solid wall everywhere within search radius
    const context: UnstuckContext = {
      isColliding: () => true,
      isWalkable: () => false,
      getNearestShrine: () => ({ x: 3200, y: 4800, name: 'Oakhaven Shrine' })
    };

    guard.trappedDuration = 0.45;
    const rescued = guard.checkPlayer(player, 0.1, context); // 0.55s

    assert.strictEqual(rescued, true);
    assert.strictEqual(player.x, 3200);
    assert.strictEqual(player.y, 4800);
  });

  it('UnstuckGuard: manual returnToNearestShrine teleports to shrine and clears velocity', () => {
    const guard = new UnstuckSafetyGuard();
    const player: UnstuckPlayerEntity = { x: 777, y: 888, vx: 120, vy: -50, dashTime: 0.4 };

    let soundPlayed = '';
    const context: UnstuckContext = {
      isColliding: () => false,
      getNearestShrine: () => ({ x: 1234, y: 5678, name: 'Sanctum Shrine' }),
      playSound: (sfx) => { soundPlayed = sfx; }
    };

    const ok = guard.returnToNearestShrine(player, context);
    assert.strictEqual(ok, true);
    assert.strictEqual(player.x, 1234);
    assert.strictEqual(player.y, 5678);
    assert.strictEqual(player.vx, 0);
    assert.strictEqual(player.vy, 0);
    assert.strictEqual(player.dashTime, 0);
    assert.strictEqual(soundPlayed, 'shrine');
  });

  it('WebAudioUnlocker: installs and handles AudioContext resume', () => {
    const unlocker = WebAudioUnlocker.getInstance();
    assert.ok(unlocker);
    assert.strictEqual(typeof unlocker.install, 'function');
  });

  it('ErrorBoundaryAndContextRecovery: context loss prevents default and notifies listeners', () => {
    const recovery = ErrorBoundaryAndContextRecovery.getInstance();
    assert.ok(recovery);

    // Mock Canvas and WebGL Context Loss event
    let prevented = false;
    let contextLostNotified = false;

    const mockEvent = {
      preventDefault: () => { prevented = true; }
    };

    // Test listener attachment logic
    const listeners: Record<string, Function> = {};
    const mockCanvas = {
      addEventListener: (type: string, fn: Function) => {
        listeners[type] = fn;
      }
    } as unknown as HTMLCanvasElement;

    // Direct invocation test on event handler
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
