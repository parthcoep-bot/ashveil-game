// ============================================================================
// AETHERIA: SHATTERED SPIRE — GUILD REPOSITORY
// ============================================================================

import { DatabaseAdapter } from './DatabaseAdapter';
import { randomUUID } from 'crypto';

export class GuildRepo {
  private db = DatabaseAdapter.getInstance().db;

  public createGuild(leaderCharId: string, name: string, tag: string): { guildId: string } {
    return DatabaseAdapter.getInstance().transaction(() => {
      const existingName = this.db.prepare('SELECT id FROM guilds WHERE name = ? OR tag = ?').get(name, tag);
      if (existingName) {
        throw new Error('Guild name or tag is already registered.');
      }

      const id = randomUUID();
      const now = Date.now();

      this.db.prepare(`
        INSERT INTO guilds (id, name, tag, leader_char_id, motd, level, xp, bank_shards, created_at)
        VALUES (?, ?, ?, ?, 'Welcome to the Guild!', 1, 0, 0, ?)
      `).run(id, name, tag, leaderCharId, now);

      this.db.prepare(`
        INSERT INTO guild_members (guild_id, char_id, rank, joined_at)
        VALUES (?, ?, 'leader', ?)
      `).run(id, leaderCharId, now);

      return { guildId: id };
    });
  }

  public getGuildByCharId(charId: string): any {
    return this.db.prepare(`
      SELECT g.*, gm.rank
      FROM guilds g
      JOIN guild_members gm ON g.id = gm.guild_id
      WHERE gm.char_id = ?
    `).get(charId);
  }

  public getMembers(guildId: string): any[] {
    return this.db.prepare(`
      SELECT c.id, c.name, c.hero_id, c.level, gm.rank, gm.joined_at
      FROM guild_members gm
      JOIN characters c ON gm.char_id = c.id
      WHERE gm.guild_id = ?
    `).all(guildId);
  }

  public depositBank(charId: string, guildId: string, amount: number): boolean {
    return DatabaseAdapter.getInstance().transaction(() => {
      const char = this.db.prepare('SELECT shards FROM characters WHERE id = ?').get(charId) as any;
      if (!char || char.shards < amount) return false;

      this.db.prepare('UPDATE characters SET shards = shards - ? WHERE id = ?').run(amount, charId);
      this.db.prepare('UPDATE guilds SET bank_shards = bank_shards + ? WHERE id = ?').run(amount, guildId);
      return true;
    });
  }
}
