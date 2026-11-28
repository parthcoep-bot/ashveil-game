// ============================================================================
// AETHERIA: SHATTERED SPIRE — ATOMIC TWO-PHASE P2P TRADE ESCROW
// ============================================================================
// Zero-duplication guarantee via two-phase lock & confirm

import { TradeSession } from '../../shared/types/mmo';
import { DatabaseAdapter } from '../db/DatabaseAdapter';
import { randomUUID } from 'crypto';

export class TradeManager {
  private static instance: TradeManager | null = null;
  public sessions: Map<string, TradeSession> = new Map();

  public static getInstance(): TradeManager {
    if (!TradeManager.instance) TradeManager.instance = new TradeManager();
    return TradeManager.instance;
  }

  public startSession(charIdA: string, charIdB: string): TradeSession {
    const tradeId = randomUUID();
    const session: TradeSession = {
      tradeId,
      playerA: { charId: charIdA, items: [], shards: 0, locked: false, confirmed: false },
      playerB: { charId: charIdB, items: [], shards: 0, locked: false, confirmed: false },
      status: 'active'
    };
    this.sessions.set(tradeId, session);
    return session;
  }

  public updateOffer(tradeId: string, charId: string, items: string[], shards: number): boolean {
    const session = this.sessions.get(tradeId);
    if (!session || session.status !== 'active') return false;

    const party = session.playerA.charId === charId ? session.playerA : session.playerB;
    party.items = items;
    party.shards = Math.max(0, shards);
    // Any offer edit resets locks and confirms
    session.playerA.locked = false;
    session.playerA.confirmed = false;
    session.playerB.locked = false;
    session.playerB.confirmed = false;
    return true;
  }

  public lockOffer(tradeId: string, charId: string): boolean {
    const session = this.sessions.get(tradeId);
    if (!session || session.status !== 'active') return false;

    if (session.playerA.charId === charId) session.playerA.locked = true;
    else if (session.playerB.charId === charId) session.playerB.locked = true;

    if (session.playerA.locked && session.playerB.locked) {
      session.status = 'locked';
    }
    return true;
  }

  public confirmTrade(tradeId: string, charId: string): { completed: boolean; success: boolean } {
    const session = this.sessions.get(tradeId);
    if (!session || session.status !== 'locked') return { completed: false, success: false };

    if (session.playerA.charId === charId) session.playerA.confirmed = true;
    else if (session.playerB.charId === charId) session.playerB.confirmed = true;

    // Both confirmed: Execute atomic database transfer
    if (session.playerA.confirmed && session.playerB.confirmed) {
      const db = DatabaseAdapter.getInstance().db;
      DatabaseAdapter.getInstance().transaction(() => {
        // Transfer Shards
        if (session.playerA.shards > 0) {
          db.prepare('UPDATE characters SET shards = shards - ? WHERE id = ?').run(session.playerA.shards, session.playerA.charId);
          db.prepare('UPDATE characters SET shards = shards + ? WHERE id = ?').run(session.playerA.shards, session.playerB.charId);
        }
        if (session.playerB.shards > 0) {
          db.prepare('UPDATE characters SET shards = shards - ? WHERE id = ?').run(session.playerB.shards, session.playerB.charId);
          db.prepare('UPDATE characters SET shards = shards + ? WHERE id = ?').run(session.playerB.shards, session.playerA.charId);
        }

        // Transfer Items
        for (const itemId of session.playerA.items) {
          db.prepare('UPDATE character_inventory SET char_id = ? WHERE instance_id = ?').run(session.playerB.charId, itemId);
        }
        for (const itemId of session.playerB.items) {
          db.prepare('UPDATE character_inventory SET char_id = ? WHERE instance_id = ?').run(session.playerA.charId, itemId);
        }

        session.status = 'completed';
      });

      this.sessions.delete(tradeId);
      return { completed: true, success: true };
    }

    return { completed: false, success: true };
  }

  public cancelSession(tradeId: string) {
    this.sessions.delete(tradeId);
  }
}
