// ============================================================================
// AETHERIA: SHATTERED SPIRE — INSTANCED 1–6 PLAYER DUNGEON LIFECYCLE
// ============================================================================

import { WorldSimulation } from './WorldSimulation';
import { DungeonDef } from '../../shared/types/world';
import { PlayerState } from '../../shared/types/entities';

export class DungeonInstance {
  public instanceId: string;
  public dungeonDef: DungeonDef;
  public simulation: WorldSimulation;
  public partyId?: string;
  public createdAt = Date.now();
  public cleared = false;

  constructor(instanceId: string, dungeonDef: DungeonDef, partyId?: string) {
    this.instanceId = instanceId;
    this.dungeonDef = dungeonDef;
    this.partyId = partyId;

    // Flatten chamber walls
    const walls = dungeonDef.chambers.flatMap(c => c.walls);
    this.simulation = new WorldSimulation(dungeonDef.realmId, instanceId, walls);
    this.simulation.start();
  }

  public addPlayer(player: PlayerState) {
    this.simulation.players.set(player.id, player);
    this.simulation.spatialGrid.insert(player);
  }

  public removePlayer(playerId: string) {
    this.simulation.players.delete(playerId);
    this.simulation.spatialGrid.remove(playerId);
    if (this.simulation.players.size === 0) {
      this.cleanup();
    }
  }

  public cleanup() {
    this.simulation.stop();
  }
}
