// ============================================================================
// AETHERIA: SHATTERED SPIRE — CHARACTER REPOSITORY
// ============================================================================

import { DatabaseAdapter } from './DatabaseAdapter';
import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';

export interface CharacterRow {
  id: string;
  account_id: string;
  name: string;
  hero_id: string;
  level: number;
  xp: number;
  shards: number;
  gold: number;
  realm_id: string;
  x: number;
  y: number;
  hp: number;
  max_hp: number;
  mp: number;
  max_mp: number;
  soul_integrity: number;
  guilt_stacks: number;
  guilt_x?: number;
  guilt_y?: number;
  guilt_realm?: string;
  forge_level: number;
  max_flasks: number;
  altar_tithe_tier: number;
  equipped_heart?: string;
  active_core: string;
  title: string;
  play_time_sec: number;
  updated_at: number;
}

export class CharacterRepo {
  private db = DatabaseAdapter.getInstance().db;
  private heroesData: any[];

  constructor() {
    const heroesPath = path.resolve(process.cwd(), 'data/heroes.json');
    this.heroesData = JSON.parse(fs.readFileSync(heroesPath, 'utf-8'));
  }

  public getByAccount(accountId: string): CharacterRow[] {
    return this.db.prepare('SELECT * FROM characters WHERE account_id = ?').all(accountId) as CharacterRow[];
  }

  public getById(charId: string): CharacterRow | undefined {
    return this.db.prepare('SELECT * FROM characters WHERE id = ?').get(charId) as CharacterRow | undefined;
  }

  public create(accountId: string, name: string, heroId: string): CharacterRow {
    const existing = this.db.prepare('SELECT id FROM characters WHERE name = ?').get(name);
    if (existing) {
      throw new Error(`Character name "${name}" is already taken.`);
    }

    const hero = this.heroesData.find(h => h.id === heroId);
    if (!hero) {
      throw new Error(`Invalid hero class: ${heroId}`);
    }

    const id = randomUUID();
    const now = Date.now();

    const char: CharacterRow = {
      id,
      account_id: accountId,
      name,
      hero_id: heroId,
      level: 1,
      xp: 0,
      shards: 10,
      gold: 50,
      realm_id: 'verdant_reach',
      x: 420,
      y: 950,
      hp: hero.stats.hp,
      max_hp: hero.stats.hp,
      mp: hero.stats.mp,
      max_mp: hero.stats.mp,
      soul_integrity: 6,
      guilt_stacks: 0,
      forge_level: 0,
      max_flasks: 3,
      altar_tithe_tier: 0,
      active_core: hero.element,
      title: 'Pilgrim',
      play_time_sec: 0,
      updated_at: now
    };

    DatabaseAdapter.getInstance().transaction(() => {
      this.db.prepare(`
        INSERT INTO characters (
          id, account_id, name, hero_id, level, xp, shards, gold,
          realm_id, x, y, hp, max_hp, mp, max_mp, soul_integrity,
          guilt_stacks, forge_level, max_flasks, altar_tithe_tier,
          active_core, title, play_time_sec, updated_at
        ) VALUES (
          @id, @account_id, @name, @hero_id, @level, @xp, @shards, @gold,
          @realm_id, @x, @y, @hp, @max_hp, @mp, @max_mp, @soul_integrity,
          @guilt_stacks, @forge_level, @max_flasks, @altar_tithe_tier,
          @active_core, @title, @play_time_sec, @updated_at
        )
      `).run(char);

      // Give starter weapon
      const starterWeaponId = `wpn_${heroId}_starter`;
      const wpnInstanceId = randomUUID();
      this.db.prepare(`
        INSERT INTO character_inventory (instance_id, char_id, item_def_id, slot_type, equipped_slot, rarity, upgrade_level)
        VALUES (?, ?, ?, 'weapon', 'weapon', 'common', 0)
      `).run(wpnInstanceId, id, starterWeaponId);

      // Give starter cloak
      const cloakInstanceId = randomUUID();
      this.db.prepare(`
        INSERT INTO character_inventory (instance_id, char_id, item_def_id, slot_type, equipped_slot, rarity)
        VALUES (?, ?, 'arm_pilgrim_cloak', 'armor', 'armor', 'common')
      `).run(cloakInstanceId, id);
    });

    return char;
  }

  public savePosition(charId: string, realmId: string, x: number, y: number, hp: number, mp: number) {
    this.db.prepare(`
      UPDATE characters
      SET realm_id = ?, x = ?, y = ?, hp = ?, mp = ?, updated_at = ?
      WHERE id = ?
    `).run(realmId, x, y, hp, mp, Date.now(), charId);
  }

  public updateGuilt(charId: string, guiltStacks: number, guiltX?: number, guiltY?: number, guiltRealm?: string) {
    this.db.prepare(`
      UPDATE characters
      SET guilt_stacks = ?, guilt_x = ?, guilt_y = ?, guilt_realm = ?, updated_at = ?
      WHERE id = ?
    `).run(guiltStacks, guiltX || null, guiltY || null, guiltRealm || null, Date.now(), charId);
  }

  public setProgress(charId: string, keyType: string, keyId: string, value: any) {
    this.db.prepare(`
      INSERT INTO character_progress (char_id, key_type, key_id, value_json)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(char_id, key_type, key_id) DO UPDATE SET value_json = excluded.value_json
    `).run(charId, keyType, keyId, JSON.stringify(value));
  }

  public getProgress(charId: string, keyType: string): Record<string, any> {
    const rows = this.db.prepare('SELECT key_id, value_json FROM character_progress WHERE char_id = ? AND key_type = ?').all(charId, keyType) as any[];
    const result: Record<string, any> = {};
    for (const r of rows) {
      try {
        result[r.key_id] = JSON.parse(r.value_json);
      } catch {
        result[r.key_id] = r.value_json;
      }
    }
    return result;
  }

  public getLeaderboard() {
    const topLevel = this.db.prepare(`
      SELECT name, hero_id, level, xp, realm_id, title
      FROM characters
      ORDER BY level DESC, xp DESC
      LIMIT 10
    `).all();

    const topWardens = this.db.prepare(`
      SELECT name, hero_id, level, altar_tithe_tier, shards, title
      FROM characters
      ORDER BY altar_tithe_tier DESC, shards DESC
      LIMIT 10
    `).all();

    const topSpeed = this.db.prepare(`
      SELECT name, hero_id, level, play_time_sec, title
      FROM characters
      ORDER BY level DESC, play_time_sec ASC
      LIMIT 10
    `).all();

    return { topLevel, topWardens, topSpeed };
  }
}
