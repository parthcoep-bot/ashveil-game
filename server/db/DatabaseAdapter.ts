// ============================================================================
// AETHERIA: SHATTERED SPIRE — SQLITE PERSISTENT DATABASE ADAPTER
// ============================================================================

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

export class DatabaseAdapter {
  private static instance: DatabaseAdapter | null = null;
  public db: Database.Database;

  private constructor(dbPath?: string) {
    const resolvedPath = dbPath || process.env.DB_PATH || path.resolve(process.cwd(), 'data/aetheria_mmo.db');
    const dir = path.dirname(resolvedPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    this.db = new Database(resolvedPath);
    // Performance & Safety Pragmas: WAL mode, foreign keys, synchronous NORMAL
    this.db.pragma('journal_mode = WAL');
    this.db.pragma('foreign_keys = ON');
    this.db.pragma('synchronous = NORMAL');
    this.initSchema();
  }

  public static getInstance(dbPath?: string): DatabaseAdapter {
    if (!DatabaseAdapter.instance) {
      DatabaseAdapter.instance = new DatabaseAdapter(dbPath);
    }
    return DatabaseAdapter.instance;
  }

  private initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        is_guest INTEGER DEFAULT 0,
        created_at INTEGER,
        last_login INTEGER,
        banned INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS characters (
        id TEXT PRIMARY KEY,
        account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        name TEXT UNIQUE NOT NULL,
        hero_id TEXT NOT NULL,
        level INTEGER DEFAULT 1,
        xp INTEGER DEFAULT 0,
        shards INTEGER DEFAULT 10,
        gold INTEGER DEFAULT 50,
        realm_id TEXT DEFAULT 'verdant_reach',
        x REAL DEFAULT 420,
        y REAL DEFAULT 950,
        hp INTEGER,
        max_hp INTEGER,
        mp INTEGER,
        max_mp INTEGER,
        soul_integrity INTEGER DEFAULT 6,
        guilt_stacks INTEGER DEFAULT 0,
        guilt_x REAL,
        guilt_y REAL,
        guilt_realm TEXT,
        forge_level INTEGER DEFAULT 0,
        max_flasks INTEGER DEFAULT 3,
        altar_tithe_tier INTEGER DEFAULT 0,
        equipped_heart TEXT,
        active_core TEXT,
        title TEXT DEFAULT 'Pilgrim',
        play_time_sec INTEGER DEFAULT 0,
        updated_at INTEGER
      );

      CREATE TABLE IF NOT EXISTS character_inventory (
        instance_id TEXT PRIMARY KEY,
        char_id TEXT NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
        item_def_id TEXT NOT NULL,
        slot_type TEXT NOT NULL,
        equipped_slot TEXT,
        rarity TEXT DEFAULT 'common',
        upgrade_level INTEGER DEFAULT 0,
        affixes_json TEXT DEFAULT '{}',
        quantity INTEGER DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS character_progress (
        char_id TEXT NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
        key_type TEXT NOT NULL,
        key_id TEXT NOT NULL,
        value_json TEXT,
        PRIMARY KEY (char_id, key_type, key_id)
      );

      CREATE TABLE IF NOT EXISTS guilds (
        id TEXT PRIMARY KEY,
        name TEXT UNIQUE NOT NULL,
        tag TEXT UNIQUE NOT NULL,
        leader_char_id TEXT NOT NULL,
        motd TEXT DEFAULT '',
        level INTEGER DEFAULT 1,
        xp INTEGER DEFAULT 0,
        bank_shards INTEGER DEFAULT 0,
        created_at INTEGER
      );

      CREATE TABLE IF NOT EXISTS guild_members (
        guild_id TEXT NOT NULL REFERENCES guilds(id) ON DELETE CASCADE,
        char_id TEXT UNIQUE NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
        rank TEXT DEFAULT 'member',
        joined_at INTEGER
      );

      CREATE TABLE IF NOT EXISTS auction_listings (
        id TEXT PRIMARY KEY,
        seller_char_id TEXT NOT NULL REFERENCES characters(id),
        seller_name TEXT NOT NULL,
        item_instance_id TEXT NOT NULL,
        item_def_id TEXT NOT NULL,
        item_snapshot_json TEXT NOT NULL,
        price_shards INTEGER NOT NULL,
        created_at INTEGER,
        expires_at INTEGER,
        status TEXT DEFAULT 'active'
      );

      CREATE TABLE IF NOT EXISTS mail_inbox (
        id TEXT PRIMARY KEY,
        to_char_id TEXT NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
        from_name TEXT NOT NULL,
        subject TEXT NOT NULL,
        body TEXT,
        attached_shards INTEGER DEFAULT 0,
        attached_item_json TEXT,
        claimed INTEGER DEFAULT 0,
        created_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_chars_account ON characters(account_id);
      CREATE INDEX IF NOT EXISTS idx_inv_char ON character_inventory(char_id);
      CREATE INDEX IF NOT EXISTS idx_auction_status ON auction_listings(status);
      CREATE INDEX IF NOT EXISTS idx_mail_char ON mail_inbox(to_char_id, claimed);
    `);
  }

  public transaction<T>(fn: () => T): T {
    return this.db.transaction(fn)();
  }

  public close() {
    this.db.close();
  }
}
