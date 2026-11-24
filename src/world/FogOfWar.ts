// ============================================================================
// AETHERIA: SHATTERED SPIRE - FOG-OF-WAR & SHARED PARTY CARTOGRAPHY
// ============================================================================
// Lightweight 256px Uint8Array grid (250x250 = 62,500 bytes per 64k Realm)
// with Soft Vision Radius (560px), Hard Render Distance (920px),
// Sylphie's Flare Boost (1,800px), and real-time LAN party exploration sync.

export interface FogConfig {
  realmId: string;
  mapWidth: number;
  mapHeight: number;
  cellSize: number; // 256px
  baseVisionRadius: number; // 560px
  hardRenderDistance: number; // 920px
  flareVisionRadius: number; // 1800px
  unexploredColor: string; // #05070e
  exploredShroudAlpha: number; // 0.55
}

export class FogOfWar {
  public realmId: string;
  public mapWidth: number;
  public mapHeight: number;
  public cellSize: number;
  public cols: number;
  public rows: number;
  public totalCells: number;
  public baseVisionRadius: number;
  public hardRenderDistance: number;
  public flareVisionRadius: number;
  public unexploredColor: string;
  public exploredShroudAlpha: number;

  // 1 byte per 256px cell: 0 = unexplored, 1 = explored
  public grid: Uint8Array;
  private offscreenMask: HTMLCanvasElement | null = null;
  private offscreenCtx: CanvasRenderingContext2D | null = null;

  constructor(cfg: Partial<FogConfig> = {}) {
    this.realmId = cfg.realmId || 'realm_01_verdant_reach';
    this.mapWidth = cfg.mapWidth || 64000;
    this.mapHeight = cfg.mapHeight || 64000;
    this.cellSize = cfg.cellSize || 256;
    this.baseVisionRadius = cfg.baseVisionRadius || 560;
    this.hardRenderDistance = cfg.hardRenderDistance || 920;
    this.flareVisionRadius = cfg.flareVisionRadius || 1800;
    this.unexploredColor = cfg.unexploredColor || '#05070e';
    this.exploredShroudAlpha = cfg.exploredShroudAlpha ?? 0.55;

    this.cols = Math.ceil(this.mapWidth / this.cellSize);
    this.rows = Math.ceil(this.mapHeight / this.cellSize);
    this.totalCells = this.cols * this.rows;
    this.grid = new Uint8Array(this.totalCells);

    this.initOffscreen();
  }

  private initOffscreen() {
    try {
      this.offscreenMask = document.createElement('canvas');
      this.offscreenMask.width = 1200;
      this.offscreenMask.height = 800;
      this.offscreenCtx = this.offscreenMask.getContext('2d');
    } catch {
      this.offscreenMask = null;
      this.offscreenCtx = null;
    }
  }

  public setRealm(realmId: string, mapWidth = 64000, mapHeight = 64000) {
    this.realmId = realmId;
    this.mapWidth = mapWidth;
    this.mapHeight = mapHeight;
    this.cols = Math.ceil(this.mapWidth / this.cellSize);
    this.rows = Math.ceil(this.mapHeight / this.cellSize);
    this.totalCells = this.cols * this.rows;
    this.grid = new Uint8Array(this.totalCells);
  }

  public getCellIndex(worldX: number, worldY: number): number {
    if (worldX < 0 || worldX >= this.mapWidth || worldY < 0 || worldY >= this.mapHeight) return -1;
    const cx = Math.floor(worldX / this.cellSize);
    const cy = Math.floor(worldY / this.cellSize);
    return cy * this.cols + cx;
  }

  public isExplored(worldX: number, worldY: number): boolean {
    const idx = this.getCellIndex(worldX, worldY);
    if (idx < 0 || idx >= this.totalCells) return false;
    return this.grid[idx] === 1;
  }

  // Update vision around player position, returning newly revealed cell indices for party broadcast
  public updatePlayerVision(worldX: number, worldY: number, hasFlare = false): number[] {
    const vision = hasFlare ? this.flareVisionRadius : this.baseVisionRadius;
    const minX = Math.max(0, Math.floor((worldX - vision) / this.cellSize));
    const maxX = Math.min(this.cols - 1, Math.floor((worldX + vision) / this.cellSize));
    const minY = Math.max(0, Math.floor((worldY - vision) / this.cellSize));
    const maxY = Math.min(this.rows - 1, Math.floor((worldY + vision) / this.cellSize));

    const newlyRevealed: number[] = [];
    const visionSq = vision * vision;

    for (let cy = minY; cy <= maxY; cy++) {
      const cellCenterY = cy * this.cellSize + this.cellSize / 2;
      for (let cx = minX; cx <= maxX; cx++) {
        const cellCenterX = cx * this.cellSize + this.cellSize / 2;
        const distSq = (worldX - cellCenterX) ** 2 + (worldY - cellCenterY) ** 2;

        if (distSq <= visionSq) {
          const idx = cy * this.cols + cx;
          if (this.grid[idx] === 0) {
            this.grid[idx] = 1;
            newlyRevealed.push(idx);
          }
        }
      }
    }

    return newlyRevealed;
  }

  // Batch mark cells explored from party broadcast
  public revealCells(cellIndices: number[]) {
    for (let i = 0; i < cellIndices.length; i++) {
      const idx = cellIndices[i];
      if (idx >= 0 && idx < this.totalCells) {
        this.grid[idx] = 1;
      }
    }
  }

  // Hard Render Distance check: entities farther than 920px (or flare distance) are culled
  public isWithinRenderDistance(playerX: number, playerY: number, targetX: number, targetY: number, hasFlare = false): boolean {
    const limit = hasFlare ? this.flareVisionRadius : this.hardRenderDistance;
    return Math.hypot(playerX - targetX, playerY - targetY) <= limit;
  }

  // Draw smooth dark atmospheric twilight Fog-of-War vignette on main canvas (Zero clipping box!)
  public renderVignette(
    ctx: CanvasRenderingContext2D,
    screenWidth: number,
    screenHeight: number,
    screenCenterX: number,
    screenCenterY: number,
    hasFlare = false
  ) {
    const vision = hasFlare ? this.flareVisionRadius : this.baseVisionRadius;
    const innerRadius = vision * 0.75;
    const outerRadius = vision * 1.35;

    ctx.save();
    // Smooth radial gradient from transparent center to dark twilight fog edge
    const grad = ctx.createRadialGradient(
      screenCenterX,
      screenCenterY,
      innerRadius,
      screenCenterX,
      screenCenterY,
      outerRadius
    );
    grad.addColorStop(0, 'rgba(10, 8, 7, 0.0)');
    grad.addColorStop(0.65, 'rgba(10, 8, 7, 0.45)');
    grad.addColorStop(1, 'rgba(10, 8, 7, 0.88)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, screenWidth, screenHeight);
    ctx.restore();
  }

  // Export Fog-of-War exploration for save file
  public exportData(): number[] {
    const exploredIndices: number[] = [];
    for (let i = 0; i < this.totalCells; i++) {
      if (this.grid[i] === 1) exploredIndices.push(i);
    }
    return exploredIndices;
  }

  public importData(indices: number[]) {
    this.grid.fill(0);
    this.revealCells(indices);
  }
}
