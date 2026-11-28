// ============================================================================
// AETHERIA: SHATTERED SPIRE — GLOBAL MARKET & AUCTION HOUSE REPOSITORY
// ============================================================================

import { DatabaseAdapter } from './DatabaseAdapter';
import { randomUUID } from 'crypto';

export class MarketRepo {
  private db = DatabaseAdapter.getInstance().db;

  public createListing(sellerCharId: string, sellerName: string, itemInstanceId: string, priceShards: number): string {
    return DatabaseAdapter.getInstance().transaction(() => {
      const item = this.db.prepare('SELECT * FROM character_inventory WHERE instance_id = ? AND char_id = ?').get(itemInstanceId, sellerCharId) as any;
      if (!item) throw new Error('Item not found in inventory.');
      if (item.equipped_slot) throw new Error('Cannot list currently equipped item.');

      // Remove from seller inventory (escrowed)
      this.db.prepare('DELETE FROM character_inventory WHERE instance_id = ?').run(itemInstanceId);

      const listingId = randomUUID();
      const now = Date.now();
      const expiresAt = now + 48 * 3600 * 1000; // 48h

      this.db.prepare(`
        INSERT INTO auction_listings (
          id, seller_char_id, seller_name, item_instance_id, item_def_id,
          item_snapshot_json, price_shards, created_at, expires_at, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
      `).run(listingId, sellerCharId, sellerName, itemInstanceId, item.item_def_id, JSON.stringify(item), priceShards, now, expiresAt);

      return listingId;
    });
  }

  public getActiveListings(): any[] {
    return this.db.prepare("SELECT * FROM auction_listings WHERE status = 'active' ORDER BY created_at DESC LIMIT 50").all();
  }

  public buyListing(buyerCharId: string, buyerName: string, listingId: string): boolean {
    return DatabaseAdapter.getInstance().transaction(() => {
      const listing = this.db.prepare("SELECT * FROM auction_listings WHERE id = ? AND status = 'active'").get(listingId) as any;
      if (!listing) return false;
      if (listing.seller_char_id === buyerCharId) throw new Error('Cannot buy your own listing.');

      const buyer = this.db.prepare('SELECT shards FROM characters WHERE id = ?').get(buyerCharId) as any;
      if (!buyer || buyer.shards < listing.price_shards) throw new Error('Insufficient Aether Shards.');

      // Deduct from buyer
      this.db.prepare('UPDATE characters SET shards = shards - ? WHERE id = ?').run(listing.price_shards, buyerCharId);

      // Mark listing sold
      this.db.prepare("UPDATE auction_listings SET status = 'sold' WHERE id = ?").run(listingId);

      // Grant item to buyer
      const itemSnapshot = JSON.parse(listing.item_snapshot_json);
      const newInstanceId = randomUUID();
      this.db.prepare(`
        INSERT INTO character_inventory (instance_id, char_id, item_def_id, slot_type, rarity, upgrade_level, affixes_json, quantity)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        newInstanceId,
        buyerCharId,
        itemSnapshot.item_def_id,
        itemSnapshot.slot_type,
        itemSnapshot.rarity,
        itemSnapshot.upgrade_level || 0,
        itemSnapshot.affixes_json || '{}',
        itemSnapshot.quantity || 1
      );

      // Mail shards to seller (5% fee deducted)
      const fee = Math.floor(listing.price_shards * 0.05);
      const proceeds = listing.price_shards - fee;
      const mailId = randomUUID();
      this.db.prepare(`
        INSERT INTO mail_inbox (id, to_char_id, from_name, subject, body, attached_shards, created_at)
        VALUES (?, ?, 'Auction House', 'Item Sold!', ?, ?, ?)
      `).run(mailId, listing.seller_char_id, `Your item (${listing.item_def_id}) was purchased by ${buyerName}. Proceeds: ${proceeds} Shards (5% fee: ${fee}).`, proceeds, Date.now());

      return true;
    });
  }
}
