// ============================================================================
// AETHERIA: SHATTERED SPIRE — INVENTORY & ATOMIC FORGE REPOSITORY
// ============================================================================

import { DatabaseAdapter } from './DatabaseAdapter';
import { randomUUID } from 'crypto';

export interface InventoryItemRow {
  instance_id: string;
  char_id: string;
  item_def_id: string;
  slot_type: string;
  equipped_slot: string | null;
  rarity: string;
  upgrade_level: number;
  affixes_json: string;
  quantity: number;
}

export class InventoryRepo {
  private db = DatabaseAdapter.getInstance().db;

  public getCharacterInventory(charId: string): InventoryItemRow[] {
    return this.db.prepare('SELECT * FROM character_inventory WHERE char_id = ?').all(charId) as InventoryItemRow[];
  }

  public getItem(instanceId: string): InventoryItemRow | undefined {
    return this.db.prepare('SELECT * FROM character_inventory WHERE instance_id = ?').get(instanceId) as InventoryItemRow | undefined;
  }

  public addItem(charId: string, itemDefId: string, slotType: string, rarity = 'common', quantity = 1, affixes = {}): InventoryItemRow {
    const id = randomUUID();
    const affixesJson = JSON.stringify(affixes);
    this.db.prepare(`
      INSERT INTO character_inventory (instance_id, char_id, item_def_id, slot_type, rarity, affixes_json, quantity)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, charId, itemDefId, slotType, rarity, affixesJson, quantity);

    return this.getItem(id)!;
  }

  public equipItem(charId: string, instanceId: string, targetSlot: string): boolean {
    return DatabaseAdapter.getInstance().transaction(() => {
      const item = this.getItem(instanceId);
      if (!item || item.char_id !== charId) return false;

      // Unequip any current item in targetSlot
      this.db.prepare(`
        UPDATE character_inventory
        SET equipped_slot = NULL
        WHERE char_id = ? AND equipped_slot = ?
      `).run(charId, targetSlot);

      // Equip target item
      this.db.prepare(`
        UPDATE character_inventory
        SET equipped_slot = ?
        WHERE instance_id = ?
      `).run(targetSlot, instanceId);

      return true;
    });
  }

  public unequipItem(charId: string, instanceId: string): boolean {
    const res = this.db.prepare(`
      UPDATE character_inventory
      SET equipped_slot = NULL
      WHERE instance_id = ? AND char_id = ?
    `).run(instanceId, charId);
    return res.changes > 0;
  }

  public upgradeWeapon(charId: string, instanceId: string, costShards: number): { success: boolean; newLevel: number } {
    return DatabaseAdapter.getInstance().transaction(() => {
      const char = this.db.prepare('SELECT shards FROM characters WHERE id = ?').get(charId) as any;
      if (!char || char.shards < costShards) return { success: false, newLevel: 0 };

      const item = this.getItem(instanceId);
      if (!item || item.char_id !== charId || item.slot_type !== 'weapon' || item.upgrade_level >= 10) {
        return { success: false, newLevel: 0 };
      }

      const nextLevel = item.upgrade_level + 1;
      this.db.prepare('UPDATE characters SET shards = shards - ? WHERE id = ?').run(costShards, charId);
      this.db.prepare('UPDATE character_inventory SET upgrade_level = ? WHERE instance_id = ?').run(nextLevel, instanceId);

      return { success: true, newLevel: nextLevel };
    });
  }

  public salvageJunkItems(charId: string): { salvagedCount: number; shardsAwarded: number } {
    return DatabaseAdapter.getInstance().transaction(() => {
      // Find unequipped common and rare items
      const junk = this.db.prepare(`
        SELECT instance_id, rarity, quantity
        FROM character_inventory
        WHERE char_id = ? AND equipped_slot IS NULL AND (rarity = 'common' OR rarity = 'rare')
      `).all(charId) as Array<{ instance_id: string; rarity: string; quantity: number }>;

      if (junk.length === 0) {
        return { salvagedCount: 0, shardsAwarded: 0 };
      }

      let shardsAwarded = 0;
      for (const item of junk) {
        const shardYield = item.rarity === 'rare' ? 5 : 2;
        shardsAwarded += shardYield * (item.quantity || 1);
        this.db.prepare('DELETE FROM character_inventory WHERE instance_id = ?').run(item.instance_id);
      }

      this.db.prepare('UPDATE characters SET shards = shards + ? WHERE id = ?').run(shardsAwarded, charId);

      return { salvagedCount: junk.length, shardsAwarded };
    });
  }
}
