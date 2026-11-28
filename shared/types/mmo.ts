// ============================================================================
// AETHERIA: SHATTERED SPIRE — SHARED MMO & SOCIAL TYPES
// ============================================================================

export interface Account {
  id: string;
  username: string;
  isGuest: boolean;
  createdAt: number;
  lastLogin: number;
  banned: boolean;
}

export interface CharacterSummary {
  id: string;
  accountId: string;
  name: string;
  heroId: string;
  level: number;
  shards: number;
  gold: number;
  realmId: string;
  title: string;
  playTimeSec: number;
}

export interface PartyMember {
  charId: string;
  name: string;
  heroId: string;
  level: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  realmId: string;
  isDowned: boolean;
  isLeader: boolean;
}

export interface Party {
  id: string;
  leaderId: string;
  members: PartyMember[];
  rallyBeacon?: {
    x: number;
    y: number;
    realmId: string;
    placedBy: string;
    expiresAt: number;
  };
}

export interface Guild {
  id: string;
  name: string;
  tag: string;
  leaderCharId: string;
  motd: string;
  level: number;
  xp: number;
  bankShards: number;
  memberCount: number;
}

export interface TradeSession {
  tradeId: string;
  playerA: { charId: string; items: string[]; shards: number; locked: boolean; confirmed: boolean };
  playerB: { charId: string; items: string[]; shards: number; locked: boolean; confirmed: boolean };
  status: 'active' | 'locked' | 'completed' | 'cancelled';
}

export interface AuctionListing {
  id: string;
  sellerCharId: string;
  sellerName: string;
  itemInstanceId: string;
  itemDefId: string;
  itemSnapshotJson: string;
  priceShards: number;
  createdAt: number;
  expiresAt: number;
  status: 'active' | 'sold' | 'expired' | 'cancelled';
}

export interface ChatMessage {
  id: string;
  channel: 'world' | 'zone' | 'party' | 'guild' | 'whisper' | 'system';
  senderCharId: string;
  senderName: string;
  senderGuildTag?: string;
  recipientName?: string;
  text: string;
  itemLink?: {
    itemDefId: string;
    name: string;
    rarity: string;
    upgradeLevel: number;
  };
  timestamp: number;
}
