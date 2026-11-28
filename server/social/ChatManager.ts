// ============================================================================
// AETHERIA: SHATTERED SPIRE — MULTI-CHANNEL CHAT MANAGER
// ============================================================================

import { ChatMessage } from '../../shared/types/mmo';
import { GAME_CONSTANTS } from '../../shared/constants/balance';
import { randomUUID } from 'crypto';

export type EmoteType = 'bow' | 'cheer' | 'kneel' | 'taunt' | 'sit';

export class ChatManager {
  private static instance: ChatManager | null = null;
  // Per-character message timestamp window for rate limiting
  private messageTimestamps: Map<string, number[]> = new Map();

  public static getInstance(): ChatManager {
    if (!ChatManager.instance) ChatManager.instance = new ChatManager();
    return ChatManager.instance;
  }

  public parseEmote(text: string): EmoteType | null {
    const trimmed = text.trim().toLowerCase();
    if (trimmed.startsWith('/bow')) return 'bow';
    if (trimmed.startsWith('/cheer')) return 'cheer';
    if (trimmed.startsWith('/kneel')) return 'kneel';
    if (trimmed.startsWith('/taunt')) return 'taunt';
    if (trimmed.startsWith('/sit')) return 'sit';
    return null;
  }

  public getEmoteDescription(name: string, emote: EmoteType): string {
    switch (emote) {
      case 'bow': return `${name} bows with solemn reverence.`;
      case 'cheer': return `${name} raises their blade and cheers triumphantly!`;
      case 'kneel': return `${name} drops to one knee in solemn penance.`;
      case 'taunt': return `${name} beckons forward with a mocking challenge!`;
      case 'sit': return `${name} sits upon the cold stone to rest.`;
    }
  }

  public canSendMessage(charId: string): boolean {
    const now = Date.now();
    const windowStart = now - GAME_CONSTANTS.CHAT_RATE_LIMIT_WINDOW_MS;
    let list = this.messageTimestamps.get(charId) || [];
    list = list.filter(t => t > windowStart);
    if (list.length >= GAME_CONSTANTS.CHAT_RATE_LIMIT_COUNT) {
      return false;
    }
    list.push(now);
    this.messageTimestamps.set(charId, list);
    return true;
  }

  public createMessage(
    channel: ChatMessage['channel'],
    senderCharId: string,
    senderName: string,
    text: string,
    senderGuildTag?: string,
    recipientName?: string,
    itemLink?: ChatMessage['itemLink']
  ): ChatMessage {
    return {
      id: randomUUID(),
      channel,
      senderCharId,
      senderName,
      senderGuildTag,
      recipientName,
      text: text.slice(0, 200),
      itemLink,
      timestamp: Date.now()
    };
  }
}
