import { CollisionSystem } from '../shared/physics/collision';
import { WallRect } from '../shared/types/world';

console.log('=== RUNNING COLLISION & PHYSICS TESTS ===\n');

const testWalls: WallRect[] = [
  { id: 'wall_north', x: 0, y: 0, w: 1000, h: 50, style: 'stone_wall' },
  { id: 'wall_west', x: 0, y: 50, w: 50, h: 900, style: 'stone_wall' },
  { id: 'wall_broken', x: 200, y: 200, w: 100, h: 50, style: 'breakable_wall', broken: true }
];

// Test 1: No collision in open space
const res1 = CollisionSystem.resolveCircleVsWalls(500, 500, 20, testWalls);
if (res1.collided || res1.x !== 500 || res1.y !== 500) {
  throw new Error(`Test 1 Failed: Expected no collision at (500,500), got (${res1.x}, ${res1.y})`);
}
console.log('✓ Test 1 Passed: Free movement in open space.');

// Test 2: North wall collision pushes Y down
const res2 = CollisionSystem.resolveCircleVsWalls(500, 60, 20, testWalls);
if (!res2.collided || res2.y < 70) {
  throw new Error(`Test 2 Failed: Expected circle pushed down to >= 70, got ${res2.y}`);
}
console.log(`✓ Test 2 Passed: Wall collision resolved (pushed Y to ${res2.y.toFixed(2)}).`);

// Test 3: Wall sliding (X moving freely while pressed against North wall)
const res3 = CollisionSystem.resolveCircleVsWalls(520, 60, 20, testWalls);
if (res3.x !== 520 || res3.y < 70) {
  throw new Error(`Test 3 Failed: Wall sliding failed on X axis, got x=${res3.x}, y=${res3.y}`);
}
console.log('✓ Test 3 Passed: Deterministic wall sliding along X axis preserved.');

// Test 4: Broken walls are ignored
const res4 = CollisionSystem.resolveCircleVsWalls(250, 220, 20, testWalls);
if (res4.collided) {
  throw new Error('Test 4 Failed: Collided with broken wall.');
}
console.log('✓ Test 4 Passed: Broken destructible walls pass through cleanly.');

// Test 5: Raycast hits solid wall
const ray1 = CollisionSystem.raycastVsWalls(500, 200, 500, 10, testWalls);
if (!ray1.hit || ray1.wallId !== 'wall_north') {
  throw new Error(`Test 5 Failed: Expected raycast hit on wall_north, got hit=${ray1.hit}`);
}
console.log(`✓ Test 5 Passed: Raycast hit detected on ${ray1.wallId} at y=${ray1.hitY.toFixed(2)}.`);

console.log('\nAll collision and physics tests passed 100% cleanly!');
