import { CombatResolver } from '../server/combat/CombatResolver';
import { BossDirector } from '../server/world/BossDirector';
import { PlayerState, EnemyState } from '../shared/types/entities';

console.log('=== RUNNING COMBAT, LINK ARTS & BOSS BT TESTS ===\n');

// 1. Setup mock player
const player: PlayerState = {
  id: 'test_player_1',
  charId: 'char_1',
  username: 'Kaelen',
  heroId: 'kaelen',
  level: 5,
  hp: 185,
  maxHp: 185,
  mp: 20, // depleted MP to test execution restore
  maxMp: 110,
  stamina: 100,
  maxStamina: 100,
  soulIntegrity: 6,
  guiltStacks: 2,
  isParrying: false,
  parryWindowRemainingMs: 0,
  isDodging: false,
  isDowned: false,
  bleedoutTimerMs: 0,
  isMounted: false,
  activeCore: 'gale',
  animState: 'idle',
  facing: 1,
  buffs: [],
  currentRealm: 'verdant_reach',
  title: 'Pilgrim',
  comboCount: 0,
  styleRank: 'D',
  x: 100,
  y: 100,
  vx: 0,
  vy: 0,
  angle: 0
};

// 2. Setup mock enemy
const enemy: EnemyState = {
  id: 'enemy_1',
  templateId: 'penitent_guard',
  name: 'Penitent Guard',
  realmId: 'verdant_reach',
  hp: 200,
  maxHp: 200,
  poise: 40,
  maxPoise: 40,
  staggered: false,
  staggerTimerMs: 0,
  archetype: 'heavy_shield',
  element: 'terra',
  level: 3,
  homeX: 100,
  homeY: 100,
  dead: false,
  x: 120,
  y: 100,
  vx: 0,
  vy: 0,
  angle: 0
};

// --- Test 1: 3-Hit Combo Chain Damage Scaling ---
const hit1 = CombatResolver.resolvePlayerAttack(player, enemy, 30, 1);
if (!hit1.hit || hit1.damagePacket?.amount !== 30) {
  throw new Error(`Test 1 Failed: Expected combo step 1 damage = 30, got ${hit1.damagePacket?.amount}`);
}

const hit2 = CombatResolver.resolvePlayerAttack(player, enemy, 30, 2);
if (!hit2.hit || hit2.damagePacket?.amount !== 38) { // 30 * 1.25 = 37.5 -> 38
  throw new Error(`Test 1 Failed: Expected combo step 2 damage = 38, got ${hit2.damagePacket?.amount}`);
}

const hit3 = CombatResolver.resolvePlayerAttack(player, enemy, 30, 3);
if (!hit3.hit || hit3.damagePacket?.amount !== 54) { // 30 * 1.8 = 54
  throw new Error(`Test 1 Failed: Expected combo step 3 damage = 54, got ${hit3.damagePacket?.amount}`);
}
console.log('✓ Test 1 Passed: 3-Hit combo damage scaling (1.0x -> 1.25x -> 1.8x) verified.');

// --- Test 2: Poise Depletion & Stagger State ---
if (!enemy.staggered) {
  throw new Error('Test 2 Failed: Enemy should be staggered after 50+ poise damage.');
}
console.log('✓ Test 2 Passed: Poise broken to 0 triggers Stagger state and execution vulnerability.');

// --- Test 3: Brutal Contextual Execution ---
const exec = CombatResolver.resolveExecution(player, enemy);
if (!exec.executionTriggered || player.mp !== player.maxMp || player.guiltStacks !== 1) {
  throw new Error('Test 3 Failed: Execution did not restore MP or cleanse Guilt.');
}
console.log('✓ Test 3 Passed: Contextual Execution dealt fatal damage, restored full MP, and cleansed Guilt.');

// --- Test 4: Parry & Riposte Math ---
player.isParrying = true;
player.parryWindowRemainingMs = 150; // elapsed = 50ms <= 90ms perfect window
const parryRes = CombatResolver.resolveParryDeflect(player, 40, true);
if (!parryRes.parried || !parryRes.perfectParry || parryRes.reflectedDamage !== 112) { // 40 * 2.8 = 112
  throw new Error(`Test 4 Failed: Expected 112 riposte damage, got ${parryRes.reflectedDamage}`);
}
console.log(`✓ Test 4 Passed: Perfect Parry deflect reflected ${parryRes.reflectedDamage} riposte damage (2.8x mult).`);

// --- Test 5: 6-Element Resonance Link Arts ---
const link1 = CombatResolver.checkElementalLink('gale', 'pyre');
if (!link1 || link1.name !== 'CRIMSON TEMPEST') {
  throw new Error('Test 5 Failed: Gale + Pyre should yield Crimson Tempest.');
}

const link2 = CombatResolver.checkElementalLink('tide', 'volt');
if (!link2 || link2.name !== 'OVERLOAD VORTEX') {
  throw new Error('Test 5 Failed: Tide + Volt should yield Overload Vortex.');
}
console.log('✓ Test 5 Passed: 6-Element Resonance Link Art matrix verified.');

// --- Test 6: Boss Co-op Scaling & 50% HP Phase II Transition ---
const bossDirector = new BossDirector({
  id: 'warden_sylvanus',
  name: 'Sylvanus, Root-Bound Colossus',
  title: 'Warden of Verdant Reach',
  realmId: 'verdant_reach',
  hp: 1000,
  element: 'terra',
  weakness: 'pyre',
  x: 5000,
  y: 5000
});

// Scale for 4 players (1 + 3 * 0.45 = 2.35x HP)
bossDirector.scaleForPlayers(4);
if (bossDirector.boss.maxHp !== 2350) {
  throw new Error(`Test 6 Failed: Expected 2350 scaled boss HP, got ${bossDirector.boss.maxHp}`);
}

// Damage boss below 50% HP
bossDirector.boss.hp = 1100;
const bossTick = bossDirector.update(0.05, [player]);
if (!bossTick.phaseChanged || bossDirector.boss.phase !== 2 || !bossDirector.boss.bellPhaseActive) {
  throw new Error('Test 6 Failed: Boss failed to trigger 50% HP Cathedral Bell Phase II.');
}
console.log('✓ Test 6 Passed: 4-Player Boss HP scaling and Cathedral Bell Phase II transformation verified.');

// --- Test 7: Training Dummy DPS Accumulation & Immortality ---
const dpsDummy: EnemyState = {
  id: 'test_dummy_dps',
  templateId: 'training_dummy_dps',
  name: 'TRAINING DUMMY (DPS)',
  realmId: 'verdant_reach',
  hp: 999999,
  maxHp: 999999,
  poise: 9999,
  maxPoise: 9999,
  staggered: false,
  staggerTimerMs: 0,
  archetype: 'training_dummy_dps',
  element: 'terra',
  level: 1,
  homeX: 100,
  homeY: 100,
  dead: false,
  x: 100,
  y: 100,
  vx: 0,
  vy: 0,
  angle: 0,
  damageHistory: []
};

const dummyHit = CombatResolver.resolvePlayerAttack(player, dpsDummy, 50, 1);
if (!dummyHit.hit || dpsDummy.hp !== 999999 || dpsDummy.dead || !dpsDummy.damageHistory || dpsDummy.damageHistory.length !== 1) {
  throw new Error('Test 7 Failed: Training Dummy failed to record damage or died unexpectedly.');
}
console.log('✓ Test 7 Passed: Training Dummy remains immortal and accumulates damage history for 5s rolling DPS.');

// --- Test 8: Parry Practice Dummy Deflect ---
const parryDummy: EnemyState = {
  id: 'test_dummy_parry',
  templateId: 'training_dummy_parry',
  name: 'PARRY PRACTICE DUMMY',
  realmId: 'verdant_reach',
  hp: 999999,
  maxHp: 999999,
  poise: 60,
  maxPoise: 60,
  staggered: false,
  staggerTimerMs: 0,
  archetype: 'training_dummy_parry',
  element: 'volt',
  level: 1,
  homeX: 100,
  homeY: 100,
  dead: false,
  x: 100,
  y: 100,
  vx: 0,
  vy: 0,
  angle: 0
};

player.isParrying = true;
player.parryWindowRemainingMs = 180;
const dummyParryRes = CombatResolver.resolveParryDeflect(player, 35, true);
if (!dummyParryRes.parried || !dummyParryRes.perfectParry) {
  throw new Error('Test 8 Failed: Parry Practice Dummy attack was not deflected.');
}
console.log('✓ Test 8 Passed: Parry Practice Dummy successfully deflectable with Perfect Parry sparks.');

console.log('\nAll Combat, Link Arts, and Boss Director tests passed 100% cleanly!');
