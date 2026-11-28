// ============================================================================
// AETHERIA: SHATTERED SPIRE — 256PX SPATIAL HASH GRID
// ============================================================================

export interface SpatialEntity {
  id: string;
  x: number;
  y: number;
  radius?: number;
}

export class SpatialGrid<T extends SpatialEntity> {
  private cellSize: number;
  private cells: Map<string, Set<T>> = new Map();
  private entityToCell: Map<string, string> = new Map();

  constructor(cellSize = 256) {
    this.cellSize = cellSize;
  }

  private getCellKey(x: number, y: number): string {
    const cx = Math.floor(x / this.cellSize);
    const cy = Math.floor(y / this.cellSize);
    return `${cx},${cy}`;
  }

  public insert(entity: T) {
    const key = this.getCellKey(entity.x, entity.y);
    if (!this.cells.has(key)) {
      this.cells.set(key, new Set());
    }
    this.cells.get(key)!.add(entity);
    this.entityToCell.set(entity.id, key);
  }

  public update(entity: T) {
    const oldKey = this.entityToCell.get(entity.id);
    const newKey = this.getCellKey(entity.x, entity.y);
    if (oldKey === newKey) return;

    if (oldKey && this.cells.has(oldKey)) {
      this.cells.get(oldKey)!.delete(entity);
    }
    if (!this.cells.has(newKey)) {
      this.cells.set(newKey, new Set());
    }
    this.cells.get(newKey)!.add(entity);
    this.entityToCell.set(entity.id, newKey);
  }

  public remove(entityId: string) {
    const key = this.entityToCell.get(entityId);
    if (key && this.cells.has(key)) {
      for (const ent of this.cells.get(key)!) {
        if (ent.id === entityId) {
          this.cells.get(key)!.delete(ent);
          break;
        }
      }
    }
    this.entityToCell.delete(entityId);
  }

  /**
   * Queries all entities within radius of (x, y)
   */
  public queryRadius(x: number, y: number, radius: number): T[] {
    const minCx = Math.floor((x - radius) / this.cellSize);
    const maxCx = Math.floor((x + radius) / this.cellSize);
    const minCy = Math.floor((y - radius) / this.cellSize);
    const maxCy = Math.floor((y + radius) / this.cellSize);

    const results: T[] = [];
    const radSq = radius * radius;

    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cy = minCy; cy <= maxCy; cy++) {
        const key = `${cx},${cy}`;
        const set = this.cells.get(key);
        if (!set) continue;
        for (const entity of set) {
          const dx = entity.x - x;
          const dy = entity.y - y;
          if (dx * dx + dy * dy <= radSq) {
            results.push(entity);
          }
        }
      }
    }

    return results;
  }

  public clear() {
    this.cells.clear();
    this.entityToCell.clear();
  }
}
