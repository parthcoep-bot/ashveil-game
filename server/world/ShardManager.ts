// ============================================================================
// AETHERIA: SHATTERED SPIRE — SHARD MANAGER
// ============================================================================

import { WorldSimulation } from './WorldSimulation';
import { GAME_CONSTANTS } from '../../shared/constants/balance';
import { WallRect } from '../../shared/types/world';
import fs from 'fs';
import path from 'path';

export class ShardManager {
  private static instance: ShardManager | null = null;
  // Shard map key: `${realmId}#${shardIndex}`
  public shards: Map<string, WorldSimulation> = new Map();
  private realmWalls: Map<string, WallRect[]> = new Map();

  private constructor() {
    this.loadRealms();
  }

  public static getInstance(): ShardManager {
    if (!ShardManager.instance) {
      ShardManager.instance = new ShardManager();
    }
    return ShardManager.instance;
  }

  private loadRealms() {
    const zonesPath = path.resolve(process.cwd(), 'src/data/aetheria_zones_walls_story_dataset.json');
    if (fs.existsSync(zonesPath)) {
      const dataset = JSON.parse(fs.readFileSync(zonesPath, 'utf-8'));
      const walls: WallRect[] = [];
      for (const zone of dataset.zones) {
        for (const w of zone.walls) {
          walls.push(w);
        }
      }
      this.realmWalls.set('verdant_reach', walls);
    }

    // Initialize Shard #1 for the 10 Realms
    const realms = [
      'verdant_reach', 'whispering_canopy', 'ignis_core', 'sunken_bastion',
      'dread_frost', 'chronos_sanctum', 'aetherial_spire', 'abyssal_maw',
      'twilight_veil', 'shattered_horizon'
    ];

    for (const r of realms) {
      this.getOrCreateShard(r, 1);
    }
  }

  public getOrCreateShard(realmId: string, shardIndex = 1): WorldSimulation {
    const key = `${realmId}#${shardIndex}`;
    if (!this.shards.has(key)) {
      const walls = this.realmWalls.get(realmId) || [];
      const sim = new WorldSimulation(realmId, key, walls);
      sim.start();
      this.shards.set(key, sim);
    }
    return this.shards.get(key)!;
  }

  /**
   * Find an available shard for a player, dynamically scaling if shard > 80 players.
   */
  public findAvailableShard(realmId: string): WorldSimulation {
    let index = 1;
    while (true) {
      const shard = this.getOrCreateShard(realmId, index);
      if (shard.players.size < GAME_CONSTANTS.SHARD_SOFT_CAP) {
        return shard;
      }
      index++;
    }
  }

  public stopAll() {
    for (const sim of this.shards.values()) {
      sim.stop();
    }
    this.shards.clear();
  }
}
