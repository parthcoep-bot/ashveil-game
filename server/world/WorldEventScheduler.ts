// ============================================================================
// AETHERIA: SHATTERED SPIRE — HOURLY CALAMITY WORLD BOSS EVENT SCHEDULER
// ============================================================================

import { ShardManager } from '../world/ShardManager';

export interface WorldEventDef {
  id: string;
  name: string;
  realmId: string;
  spawnX: number;
  spawnY: number;
  bossTemplateId: string;
  durationMinutes: number;
  announcement: string;
  rewardLootBox: string;
}

export class WorldEventScheduler {
  private static instance: WorldEventScheduler | null = null;
  public activeEvent: WorldEventDef | null = null;
  private intervalTimer: NodeJS.Timeout | null = null;

  public onBroadcastAnnouncement?: (msg: string) => void;

  public static getInstance(): WorldEventScheduler {
    if (!WorldEventScheduler.instance) WorldEventScheduler.instance = new WorldEventScheduler();
    return WorldEventScheduler.instance;
  }

  public start() {
    if (this.intervalTimer) return;
    // Check every hour (or every 10 min in test mode)
    this.intervalTimer = setInterval(() => this.triggerNextEvent(), 3600000);
  }

  public triggerNextEvent() {
    const event: WorldEventDef = {
      id: `calamity_${Date.now()}`,
      name: 'The Calamity Awakening: Chronos Behemoth',
      realmId: 'chronos_sanctum',
      spawnX: 18500,
      spawnY: 8800,
      bossTemplateId: 'calamity_titan',
      durationMinutes: 20,
      announcement: '⚡ REALM ALERT: A Calamity Titan has breached Chronos Sanctum! All Guilds muster to arms!',
      rewardLootBox: 'loot_calamity_mythic_chest'
    };

    this.activeEvent = event;
    if (this.onBroadcastAnnouncement) {
      this.onBroadcastAnnouncement(event.announcement);
    }

    // Spawn boss in target shard
    const shard = ShardManager.getInstance().getOrCreateShard(event.realmId, 1);
    // Automatically despawn after duration
    setTimeout(() => {
      if (this.activeEvent?.id === event.id) {
        this.activeEvent = null;
      }
    }, event.durationMinutes * 60000);
  }

  public stop() {
    if (this.intervalTimer) {
      clearInterval(this.intervalTimer);
      this.intervalTimer = null;
    }
  }
}
