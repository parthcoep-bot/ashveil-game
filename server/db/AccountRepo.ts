// ============================================================================
// AETHERIA: SHATTERED SPIRE — ACCOUNT REPOSITORY
// ============================================================================

import { DatabaseAdapter } from './DatabaseAdapter';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';

const JWT_SECRET = process.env.JWT_SECRET || 'aetheria_shattered_spire_super_secret_jwt_2026';

export interface AccountRow {
  id: string;
  username: string;
  password_hash: string;
  is_guest: number;
  created_at: number;
  last_login: number;
  banned: number;
}

export class AccountRepo {
  private db = DatabaseAdapter.getInstance().db;

  public register(username: string, passwordPlain: string): { accountId: string; token: string } {
    const existing = this.db.prepare('SELECT id FROM accounts WHERE username = ?').get(username);
    if (existing) {
      throw new Error('Username already taken.');
    }

    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(passwordPlain, salt);
    const id = randomUUID();
    const now = Date.now();

    this.db.prepare(`
      INSERT INTO accounts (id, username, password_hash, is_guest, created_at, last_login)
      VALUES (?, ?, ?, 0, ?, ?)
    `).run(id, username, hash, now, now);

    const token = jwt.sign({ accountId: id, username, isGuest: false }, JWT_SECRET, { expiresIn: '7d' });
    return { accountId: id, token };
  }

  public login(username: string, passwordPlain: string): { accountId: string; token: string } {
    const row = this.db.prepare('SELECT * FROM accounts WHERE username = ?').get(username) as AccountRow | undefined;
    if (!row) {
      throw new Error('Invalid username or password.');
    }
    if (row.banned) {
      throw new Error('Account is banned.');
    }

    const valid = bcrypt.compareSync(passwordPlain, row.password_hash);
    if (!valid) {
      throw new Error('Invalid username or password.');
    }

    this.db.prepare('UPDATE accounts SET last_login = ? WHERE id = ?').run(Date.now(), row.id);
    const token = jwt.sign({ accountId: row.id, username: row.username, isGuest: !!row.is_guest }, JWT_SECRET, { expiresIn: '7d' });
    return { accountId: row.id, token };
  }

  public createGuest(deviceId?: string): { accountId: string; token: string; username: string } {
    const id = randomUUID();
    const shortId = id.slice(0, 6);
    const username = `Guest_${shortId}`;
    const salt = bcrypt.genSaltSync(8);
    const hash = bcrypt.hashSync(id, salt);
    const now = Date.now();

    this.db.prepare(`
      INSERT INTO accounts (id, username, password_hash, is_guest, created_at, last_login)
      VALUES (?, ?, ?, 1, ?, ?)
    `).run(id, username, hash, now, now);

    const token = jwt.sign({ accountId: id, username, isGuest: true }, JWT_SECRET, { expiresIn: '30d' });
    return { accountId: id, token, username };
  }

  public verifyToken(token: string): { accountId: string; username: string; isGuest: boolean } {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      return { accountId: decoded.accountId, username: decoded.username, isGuest: decoded.isGuest };
    } catch {
      throw new Error('Invalid or expired authentication token.');
    }
  }
}
