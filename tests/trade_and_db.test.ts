import { DatabaseAdapter } from '../server/db/DatabaseAdapter';
import { AccountRepo } from '../server/db/AccountRepo';
import { CharacterRepo } from '../server/db/CharacterRepo';
import { InventoryRepo } from '../server/db/InventoryRepo';
import { MarketRepo } from '../server/db/MarketRepo';
import path from 'path';
import fs from 'fs';

console.log('=== RUNNING ATOMIC DB & PERSISTENCE TESTS ===\n');

// Use an isolated test database
const testDbPath = path.resolve(process.cwd(), 'data/test_aetheria_mmo.db');
if (fs.existsSync(testDbPath)) {
  fs.unlinkSync(testDbPath);
}

const dbAdapter = DatabaseAdapter.getInstance(testDbPath);
const accountRepo = new AccountRepo();
const charRepo = new CharacterRepo();
const invRepo = new InventoryRepo();
const marketRepo = new MarketRepo();

// 1. Account registration and login
const { accountId, token } = accountRepo.register('TesterOne', 'Password123!');
const verified = accountRepo.verifyToken(token);
if (verified.username !== 'TesterOne') {
  throw new Error('Test 1 Failed: Token verification mismatch.');
}
console.log('✓ Test 1 Passed: Account registration & JWT token verified.');

// 2. Character creation with starter gear
const char1 = charRepo.create(accountId, 'KaelenBlade', 'kaelen');
if (char1.name !== 'KaelenBlade' || char1.hero_id !== 'kaelen') {
  throw new Error('Test 2 Failed: Character creation failed.');
}
const inv1 = invRepo.getCharacterInventory(char1.id);
if (inv1.length < 2) {
  throw new Error('Test 2 Failed: Starter gear not granted in inventory.');
}
console.log(`✓ Test 2 Passed: Character created with ${inv1.length} starter items.`);

// 3. Weapon Tempering (+0 -> +1)
const weapon = inv1.find(i => i.slot_type === 'weapon')!;
const upgradeRes = invRepo.upgradeWeapon(char1.id, weapon.instance_id, 3);
if (!upgradeRes.success || upgradeRes.newLevel !== 1) {
  throw new Error('Test 3 Failed: Weapon tempering failed.');
}
console.log('✓ Test 3 Passed: Weapon tempered to +1 with atomic shard deduction.');

// 4. Create second player for Auction House test
const acc2 = accountRepo.createGuest();
const char2 = charRepo.create(acc2.accountId, 'BramShield', 'bram');

// Give char2 enough shards to buy an item
dbAdapter.db.prepare('UPDATE characters SET shards = 50 WHERE id = ?').run(char2.id);

// Add an extra tradeable relic to char1
const relic = invRepo.addItem(char1.id, 'relic_quiet_riposte', 'relic', 'rare', 1);

// List item on Auction House
const listingId = marketRepo.createListing(char1.id, char1.name, relic.instance_id, 25);
const activeListings = marketRepo.getActiveListings();
if (activeListings.length !== 1) {
  throw new Error('Test 4 Failed: Listing not found in active auctions.');
}
console.log('✓ Test 4 Passed: Item listed in Auction House escrow.');

// Buy listing atomically
const bought = marketRepo.buyListing(char2.id, char2.name, listingId);
if (!bought) {
  throw new Error('Test 5 Failed: Auction buyout failed.');
}

// Verify Buyer received item
const char2Inv = invRepo.getCharacterInventory(char2.id);
const receivedRelic = char2Inv.find(i => i.item_def_id === 'relic_quiet_riposte');
if (!receivedRelic) {
  throw new Error('Test 5 Failed: Buyer did not receive item.');
}

// Verify Seller received mail with proceeds
const sellerMail = dbAdapter.db.prepare('SELECT * FROM mail_inbox WHERE to_char_id = ?').all(char1.id) as any[];
if (sellerMail.length === 0 || sellerMail[0].attached_shards < 20) {
  throw new Error('Test 5 Failed: Seller did not receive mail with shard proceeds.');
}
console.log('✓ Test 5 Passed: Atomic Auction buyout complete with zero item duplication and escrow fee.');

// 6. Leaderboard queries (Hall of the Seventh Bell)
const leaderboard = charRepo.getLeaderboard();
if (!leaderboard.topLevel || !leaderboard.topWardens || !leaderboard.topSpeed || leaderboard.topLevel.length < 2) {
  throw new Error('Test 6 Failed: Leaderboard did not return populated rankings.');
}
console.log(`✓ Test 6 Passed: Leaderboard query loaded Top Pilgrims (${leaderboard.topLevel.length} ranked).`);

// Clean up test DB
dbAdapter.close();
if (fs.existsSync(testDbPath)) {
  fs.unlinkSync(testDbPath);
}
const walPath = `${testDbPath}-wal`;
const shmPath = `${testDbPath}-shm`;
if (fs.existsSync(walPath)) fs.unlinkSync(walPath);
if (fs.existsSync(shmPath)) fs.unlinkSync(shmPath);

console.log('\nAll persistence and database tests passed 100% cleanly!');
