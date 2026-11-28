import test from 'node:test';
import assert from 'node:assert';
import {
  GraphicsSettingsManager,
  PRESET_ULTRA,
  PRESET_HIGH,
  PRESET_PERFORMANCE,
} from '../src/graphics/GraphicsSettings';

test('Graphics Settings & Presets: Defaults and Definitions', () => {
  // Ultra preset verification
  assert.strictEqual(PRESET_ULTRA.preset, 'ULTRA');
  assert.strictEqual(PRESET_ULTRA.webgl2, true);
  assert.strictEqual(PRESET_ULTRA.bloom, true);
  assert.strictEqual(PRESET_ULTRA.raycastShadows, true);
  assert.strictEqual(PRESET_ULTRA.dynamicLights, true);
  assert.strictEqual(PRESET_ULTRA.maxParticles, 5000);

  // High preset verification (No Raycast Shadows)
  assert.strictEqual(PRESET_HIGH.preset, 'HIGH');
  assert.strictEqual(PRESET_HIGH.webgl2, true);
  assert.strictEqual(PRESET_HIGH.bloom, true);
  assert.strictEqual(PRESET_HIGH.raycastShadows, false, 'HIGH preset must disable raycast shadows');
  assert.strictEqual(PRESET_HIGH.dynamicLights, true);
  assert.strictEqual(PRESET_HIGH.maxParticles, 2000);

  // Performance preset verification (2D Canvas Fallback)
  assert.strictEqual(PRESET_PERFORMANCE.preset, 'PERFORMANCE');
  assert.strictEqual(PRESET_PERFORMANCE.webgl2, false, 'PERFORMANCE preset must use 2D canvas fallback');
  assert.strictEqual(PRESET_PERFORMANCE.raycastShadows, false);
  assert.strictEqual(PRESET_PERFORMANCE.bloom, false);
});

test('Graphics Settings: Preset Switching and Listeners', () => {
  const manager = GraphicsSettingsManager.getInstance();

  let notified = false;
  const unsubscribe = manager.addListener((settings) => {
    notified = true;
  });

  manager.setPreset('HIGH');
  assert.strictEqual(manager.getPreset(), 'HIGH');
  assert.strictEqual(manager.getSettings().raycastShadows, false);
  assert.strictEqual(notified, true);

  manager.setPreset('PERFORMANCE');
  assert.strictEqual(manager.getPreset(), 'PERFORMANCE');
  assert.strictEqual(manager.getSettings().webgl2, false);

  manager.setPreset('ULTRA');
  assert.strictEqual(manager.getPreset(), 'ULTRA');
  assert.strictEqual(manager.getSettings().raycastShadows, true);

  unsubscribe();
});

test('Graphics Settings: Dynamic Auto-FPS Scaling (FPS < 48)', () => {
  const manager = GraphicsSettingsManager.getInstance();
  manager.setPreset('ULTRA');

  // Simulate frames dropping below 48 FPS (e.g. 35 FPS, ~28.5ms per frame)
  let simulatedTime = 10000;
  // Feed 60 frames at 35 FPS (~28.5ms intervals)
  for (let i = 0; i < 60; i++) {
    simulatedTime += 28.57;
    manager.recordFrame(simulatedTime);
  }

  const fps = manager.getCurrentFps();
  assert.ok(fps < 48, `Current FPS should be < 48, got: ${fps}`);

  // After sustained duration (2.0s), quality should auto-scale to HIGH
  simulatedTime += 2100;
  manager.recordFrame(simulatedTime);

  assert.strictEqual(
    manager.getPreset(),
    'HIGH',
    'Should have auto-scaled from ULTRA to HIGH preset when FPS < 48 sustained'
  );

  // Continue low FPS for another sustained window
  for (let i = 0; i < 60; i++) {
    simulatedTime += 28.57;
    manager.recordFrame(simulatedTime);
  }
  simulatedTime += 2100;
  manager.recordFrame(simulatedTime);

  assert.strictEqual(
    manager.getPreset(),
    'PERFORMANCE',
    'Should have auto-scaled from HIGH to PERFORMANCE (2D Canvas) preset when FPS < 48 sustained'
  );
});
