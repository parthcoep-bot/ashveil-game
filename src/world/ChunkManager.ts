// ============================================================================
// AETHERIA: SHATTERED SPIRE - CHUNK STREAMING MANAGER
// ============================================================================
// Simulates, collides, and renders the active chunk grid around players
// with frustum culling, Fog-of-War tracking, and Metroidvania barrier interactions.

import {
  BREAKABLE_WALLS,
  generateShrinesForRealm,
  MEGA_REALMS,
  OPEN_WORLD_REALMS,
  SHORTCUT_GATES,
  WORLD_SHRINES,
  WorldGenerator
} from './WorldGenerator';
import { FogOfWar } from './FogOfWar';
import {
  BreakableWall,
  CHUNK_PIXEL_SIZE,
  CHUNK_TILES,
  CHUNKS_PER_AXIS,
  CoopVaultDef,
  FastTravelShrine,
  MegaWorldRealm,
  PortalExit,
  Realm,
  ShortcutGate,
  WorldChunk,
  WORLD_PIXEL_SIZE
} from '../types';

function hash2D(x: number, y: number, seed = 1337): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

const GOTHIC_REALM_PALETTES: Record<string, { base: string; stoneA: string; stoneB: string; crack: string; moss: string; accent: string }> = {
  realm_01_verdant_reach: {
    base: '#192219',
    stoneA: '#222d21',
    stoneB: '#161f16',
    crack: '#0c110c',
    moss: '#364a30',
    accent: '#c8a45d'
  },
  realm_02_whispering_canopy: {
    base: '#141321',
    stoneA: '#1d1a2e',
    stoneB: '#100f1b',
    crack: '#08070e',
    moss: '#3a2d54',
    accent: '#9d7cd8'
  },
  realm_03_cinderfall_wastes: {
    base: '#1f120e',
    stoneA: '#2b1913',
    stoneB: '#170d0a',
    crack: '#0a0504',
    moss: '#7c2d12',
    accent: '#d97706'
  },
  realm_04_sunken_sanctum: {
    base: '#101d24',
    stoneA: '#172933',
    stoneB: '#0c161c',
    crack: '#060c10',
    moss: '#28525c',
    accent: '#67a5ad'
  },
  realm_05_frostpeak_citadel: {
    base: '#161f29',
    stoneA: '#202d3b',
    stoneB: '#111821',
    crack: '#090d12',
    moss: '#4b657d',
    accent: '#cbd5e1'
  },
  realm_06_clockwork_gearhart: {
    base: '#211a12',
    stoneA: '#2e2418',
    stoneB: '#18120c',
    crack: '#0c0906',
    moss: '#6e5229',
    accent: '#c8a45d'
  },
  realm_07_aether_spire: {
    base: '#18131d',
    stoneA: '#241c2b',
    stoneB: '#110d14',
    crack: '#08060a',
    moss: '#5c4b2c',
    accent: '#e6c886'
  }
};

export class ChunkManager {
  private generator: WorldGenerator;
  private chunkCache: Map<string, WorldChunk> = new Map();
  public currentRealmId: string = 'realm_01_verdant_reach';
  public shrines: FastTravelShrine[] = [];
  public shortcutGates: ShortcutGate[] = [];
  public breakableWalls: BreakableWall[] = [];
  public portals: PortalExit[] = [];
  public coopVault?: CoopVaultDef;
  public fogOfWar: FogOfWar;
  public discoveredChunks: Set<string> = new Set();

  constructor(seed = 133742) {
    this.generator = new WorldGenerator(seed);
    this.fogOfWar = new FogOfWar({ realmId: this.currentRealmId });
    this.refreshRealmData();
    this.shortcutGates = JSON.parse(JSON.stringify(SHORTCUT_GATES));
    this.breakableWalls = JSON.parse(JSON.stringify(BREAKABLE_WALLS));
  }

  public refreshRealmData() {
    this.generator.setRealm(this.currentRealmId);
    const mr = this.generator.getMegaRealm(this.currentRealmId);
    this.shrines = generateShrinesForRealm(mr);
    this.portals = this.generator.getPortals(this.currentRealmId);
    this.coopVault = this.generator.getCoopVault(this.currentRealmId);
  }

  public switchRealm(newRealmId: string, spawnX?: number, spawnY?: number): { spawnX: number; spawnY: number } {
    const targetRealm = MEGA_REALMS.find(r => r.id === newRealmId);
    if (!targetRealm) {
      return { spawnX: spawnX ?? 32000, spawnY: spawnY ?? 32000 };
    }

    // Clean up old cached offscreen canvases
    for (const chunk of this.chunkCache.values()) {
      if (chunk.cachedCanvas) {
        chunk.cachedCanvas.width = 0;
        chunk.cachedCanvas.height = 0;
        delete chunk.cachedCanvas;
      }
    }
    this.chunkCache.clear();
    this.discoveredChunks.clear();

    this.currentRealmId = newRealmId;
    this.generator.setRealm(newRealmId);
    this.fogOfWar.setRealm(newRealmId);
    this.refreshRealmData();

    return {
      spawnX: spawnX ?? 32000,
      spawnY: spawnY ?? 32000
    };
  }

  public getNearbyPortal(x: number, y: number, radius = 95): PortalExit | null {
    for (const p of this.portals) {
      if (Math.hypot(x - p.x, y - p.y) <= radius) {
        return p;
      }
    }
    return null;
  }

  public getRealmAt(x: number, y: number): Realm {
    return this.generator.getRealm(this.currentRealmId);
  }

  public getMegaRealm(): MegaWorldRealm {
    return this.generator.getMegaRealm(this.currentRealmId);
  }

  // Get active 3x3 chunks surrounding a world position (camera or player)
  public getActiveChunks(centerWorldX: number, centerWorldY: number): WorldChunk[] {
    const centerChunkX = Math.floor(centerWorldX / CHUNK_PIXEL_SIZE);
    const centerChunkY = Math.floor(centerWorldY / CHUNK_PIXEL_SIZE);

    const active: WorldChunk[] = [];

    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const cx = centerChunkX + dx;
        const cy = centerChunkY + dy;

        if (cx >= 0 && cx <= 63 && cy >= 0 && cy <= 63) {
          const key = `${this.currentRealmId}:${cx},${cy}`;
          let chunk = this.chunkCache.get(key);
          if (!chunk) {
            chunk = this.generator.generateChunk(cx, cy, this.currentRealmId);
            this.chunkCache.set(key, chunk);
          }
          active.push(chunk);

          // Track Fog-of-War
          this.discoveredChunks.add(`${cx},${cy}`);
        }
      }
    }

    // Prune distant chunks to keep memory usage low and release GPU textures
    if (this.chunkCache.size > 25) {
      for (const [k, chunk] of this.chunkCache.entries()) {
        const parts = k.split(':');
        const coordPart = parts.length > 1 ? parts[1] : parts[0];
        const [kX, kY] = coordPart.split(',').map(Number);
        if (Math.abs(kX - centerChunkX) > 2 || Math.abs(kY - centerChunkY) > 2) {
          if (chunk.cachedCanvas) {
            chunk.cachedCanvas.width = 0;
            chunk.cachedCanvas.height = 0;
            delete chunk.cachedCanvas;
          }
          this.chunkCache.delete(k);
        }
      }
    }

    return active;
  }

  // Collision check against tile collision, locked shortcut gates, and intact breakable walls
  public isColliding(x: number, y: number, radius = 16): boolean {
    const chunkX = Math.floor(x / CHUNK_PIXEL_SIZE);
    const chunkY = Math.floor(y / CHUNK_PIXEL_SIZE);
    const key = `${this.currentRealmId}:${chunkX},${chunkY}`;

    let chunk = this.chunkCache.get(key);
    if (!chunk) {
      if (chunkX < 0 || chunkX > 63 || chunkY < 0 || chunkY > 63) return true;
      chunk = this.generator.generateChunk(chunkX, chunkY, this.currentRealmId);
      this.chunkCache.set(key, chunk);
    }

    // Local coordinates within the chunk
    const localX = x - chunk.worldX;
    const localY = y - chunk.worldY;
    const tileX = Math.floor(localX / 32);
    const tileY = Math.floor(localY / 32);

    if (tileX >= 0 && tileX < CHUNK_TILES && tileY >= 0 && tileY < CHUNK_TILES) {
      if (chunk.collisionTiles[tileY][tileX]) {
        return true;
      }
    }

    // Check Shortcut Gates
    for (const gate of this.shortcutGates) {
      if (gate.realmId === this.currentRealmId && !gate.isOpen) {
        if (Math.hypot(x - gate.x, y - gate.y) < radius + 24) {
          return true;
        }
      }
    }

    // Check Breakable Walls
    for (const wall of this.breakableWalls) {
      if (wall.realmId === this.currentRealmId && !wall.broken) {
        if (Math.hypot(x - wall.x, y - wall.y) < radius + 20) {
          return true;
        }
      }
    }

    return false;
  }

  // Damage or break a breakable wall if the hitting player has the matching required element
  public damageBreakableWall(x: number, y: number, damage: number, element: string): boolean {
    for (const wall of this.breakableWalls) {
      if (wall.realmId === this.currentRealmId && !wall.broken && Math.hypot(x - wall.x, y - wall.y) < 65) {
        if (wall.requiredElement === element || element === 'astral') {
          wall.hp -= damage;
          if (wall.hp <= 0) {
            wall.broken = true;
            return true;
          }
        }
      }
    }
    return false;
  }

  // Toggle a shortcut gate switch from the back side
  public interactShortcutGate(x: number, y: number): boolean {
    for (const gate of this.shortcutGates) {
      if (gate.realmId === this.currentRealmId && !gate.isOpen && Math.hypot(x - gate.x, y - gate.y) < 80) {
        gate.isOpen = true;
        return true;
      }
    }
    return false;
  }

  // Update interactions (Shrines & Shortcut Gates discovery/unlocking)
  public updateInteractions(x: number, y: number): { unlockedShrineName: string | null; openedGateId: string | null } {
    let unlockedShrineName: string | null = null;
    let openedGateId: string | null = null;

    for (const sh of this.shrines) {
      if (sh.realmId === this.currentRealmId && !sh.unlocked) {
        if (Math.hypot(x - sh.worldX, y - sh.worldY) < 70) {
          sh.unlocked = true;
          unlockedShrineName = sh.name;
          break;
        }
      }
    }

    for (const g of this.shortcutGates) {
      if (g.realmId === this.currentRealmId && !g.isOpen) {
        if (Math.hypot(x - g.x, y - g.y) < 70) {
          g.isOpen = true;
          openedGateId = g.id;
          break;
        }
      }
    }

    return { unlockedShrineName, openedGateId };
  }

  // Pre-render a chunk to an offscreen canvas for high-speed blitting (Weathered Ancient Stone Flagstones)
  public generateOffscreenCanvas(chunk: WorldChunk): HTMLCanvasElement | null {
    try {
      const offscreen = document.createElement('canvas');
      offscreen.width = CHUNK_PIXEL_SIZE;
      offscreen.height = CHUNK_PIXEL_SIZE;
      const oCtx = offscreen.getContext('2d');
      if (!oCtx) return null;

      const pal = GOTHIC_REALM_PALETTES[chunk.realmId] || GOTHIC_REALM_PALETTES.realm_01_verdant_reach;

      // Base weathered stone background
      oCtx.fillStyle = pal.base;
      oCtx.fillRect(0, 0, CHUNK_PIXEL_SIZE, CHUNK_PIXEL_SIZE);

      for (let ty = 0; ty < 32; ty++) {
        for (let tx = 0; tx < 32; tx++) {
          const lx = tx * 32;
          const ly = ty * 32;
          const wx = chunk.chunkX * 32 + tx;
          const wy = chunk.chunkY * 32 + ty;
          const h1 = hash2D(wx, wy, 101);
          const h2 = hash2D(wx, wy, 202);

          const gType = chunk.groundTiles[ty][tx];

          if (gType === 3) {
            // Inter-Realm Viaduct / Ancient Cathedral Road
            oCtx.fillStyle = '#1c1714';
            oCtx.fillRect(lx, ly, 32, 32);
            oCtx.fillStyle = '#2b231c';
            oCtx.fillRect(lx + 2, ly + 2, 28, 28);
            oCtx.strokeStyle = '#42372c';
            oCtx.lineWidth = 1;
            oCtx.strokeRect(lx + 2, ly + 2, 28, 28);

            // Ancient gold runic conduit
            oCtx.fillStyle = 'rgba(200, 164, 93, 0.35)';
            oCtx.fillRect(lx + 13, ly + 4, 6, 24);
            oCtx.fillStyle = '#c8a45d';
            oCtx.fillRect(lx + 15, ly + 8, 2, 16);
          } else {
            // Weathered Ashlar Flagstone (No flat green!)
            oCtx.fillStyle = h1 > 0.5 ? pal.stoneA : pal.stoneB;
            const inset = 1.5;
            oCtx.fillRect(lx + inset, ly + inset, 32 - inset * 2, 32 - inset * 2);

            // Architectural stone bevel highlight & shadow
            oCtx.fillStyle = 'rgba(230, 215, 185, 0.05)';
            oCtx.fillRect(lx + inset, ly + inset, 32 - inset * 2, 1.5);
            oCtx.fillStyle = 'rgba(0, 0, 0, 0.38)';
            oCtx.fillRect(lx + inset, ly + 32 - inset - 1.5, 32 - inset * 2, 1.5);

            // Mortar grout lines
            oCtx.strokeStyle = pal.crack;
            oCtx.lineWidth = 1;
            oCtx.strokeRect(lx + 0.5, ly + 0.5, 31, 31);

            // Weathered Cracks on flagstones
            if (h2 < 0.28) {
              oCtx.strokeStyle = pal.crack;
              oCtx.lineWidth = 1.2;
              oCtx.beginPath();
              oCtx.moveTo(lx + 4 + h1 * 10, ly + 3);
              oCtx.lineTo(lx + 13 + h2 * 12, ly + 15);
              oCtx.lineTo(lx + 9 + h1 * 16, ly + 27);
              oCtx.stroke();
            }

            // Organic Moss / Ash Overgrowth along seams
            if (h1 > 0.68) {
              oCtx.fillStyle = pal.moss;
              oCtx.globalAlpha = 0.42;
              oCtx.beginPath();
              oCtx.ellipse(lx + h2 * 24 + 4, ly + h1 * 24 + 4, 6 + h2 * 6, 3.5 + h1 * 4, h2 * Math.PI, 0, Math.PI * 2);
              oCtx.fill();
              oCtx.globalAlpha = 1.0;
            }

            // Occasional Ancient Carved Floor Rune (Cathedral Detail)
            if (h1 > 0.94) {
              oCtx.strokeStyle = pal.accent;
              oCtx.globalAlpha = 0.16;
              oCtx.lineWidth = 1;
              oCtx.beginPath();
              oCtx.arc(lx + 16, ly + 16, 8, 0, Math.PI * 2);
              oCtx.moveTo(lx + 10, ly + 16);
              oCtx.lineTo(lx + 22, ly + 16);
              oCtx.moveTo(lx + 16, ly + 10);
              oCtx.lineTo(lx + 16, ly + 22);
              oCtx.stroke();
              oCtx.globalAlpha = 1.0;
            }
          }

          // Layer 2: Decor
          const decor = chunk.decorTiles[ty][tx];
          if (decor > 0) {
            oCtx.fillStyle = pal.accent;
            oCtx.globalAlpha = 0.25;
            oCtx.beginPath();
            oCtx.arc(lx + 16, ly + 16, 2.5 + (decor % 2), 0, Math.PI * 2);
            oCtx.fill();
            oCtx.globalAlpha = 1.0;
          }

          // Layer 3: Solid Collision Clifftops & Ancient Rubble
          if (chunk.collisionTiles[ty][tx]) {
            oCtx.fillStyle = '#0a0807';
            oCtx.fillRect(lx, ly, 32, 32);
            oCtx.fillStyle = '#1c1714';
            oCtx.fillRect(lx + 2, ly + 2, 28, 28);
            oCtx.strokeStyle = '#332a22';
            oCtx.lineWidth = 1.5;
            oCtx.strokeRect(lx + 2, ly + 2, 28, 28);
          }
        }
      }

      return offscreen;
    } catch {
      return null;
    }
  }

  // Render ground, decor and collision boundaries for all active chunks
  public renderActiveChunks(
    ctx: CanvasRenderingContext2D,
    activeChunks: WorldChunk[],
    camX: number,
    camY: number,
    viewW: number,
    viewH: number,
    time: number
  ) {
    ctx.save();

    activeChunks.forEach(chunk => {
      // Frustum Culling
      if (
        chunk.worldX + CHUNK_PIXEL_SIZE < camX ||
        chunk.worldX > camX + viewW ||
        chunk.worldY + CHUNK_PIXEL_SIZE < camY ||
        chunk.worldY > camY + viewH
      ) {
        return;
      }

      // Generate offscreen canvas if not present
      if (!chunk.cachedCanvas) {
        chunk.cachedCanvas = this.generateOffscreenCanvas(chunk) ?? undefined;
      }

      if (chunk.cachedCanvas) {
        ctx.drawImage(chunk.cachedCanvas, chunk.worldX, chunk.worldY);
      } else {
        const realm = OPEN_WORLD_REALMS.find(r => r.id === chunk.realmId) || OPEN_WORLD_REALMS[0];
        for (let ty = 0; ty < 32; ty++) {
          for (let tx = 0; tx < 32; tx++) {
            const wx = chunk.worldX + tx * 32;
            const wy = chunk.worldY + ty * 32;
            if (wx + 32 < camX || wx > camX + viewW || wy + 32 < camY || wy > camY + viewH) continue;
            const gType = chunk.groundTiles[ty][tx];
            ctx.fillStyle = gType === 3 ? '#334155' : gType === 2 ? realm.grid : realm.floor;
            ctx.fillRect(wx, wy, 32, 32);
          }
        }
      }
    });

    // Render Metroidvania Barriers, Shrines, Portals and Co-op Vault
    this.renderWorldEntities(ctx, camX, camY, viewW, viewH, time);

    ctx.restore();
  }

  // Render Shrines, Shortcut Gates, Breakable Walls, Realm Portals, and Co-op Vault
  private renderWorldEntities(
    ctx: CanvasRenderingContext2D,
    camX: number,
    camY: number,
    viewW: number,
    viewH: number,
    time: number
  ) {
    // 1. Shrines
    this.shrines.forEach(sh => {
      if (sh.worldX < camX - 100 || sh.worldX > camX + viewW + 100 || sh.worldY < camY - 100 || sh.worldY > camY + viewH + 100) return;

      ctx.save();
      const glow = Math.sin(time * 3 + sh.worldX) * 6 + 18;
      ctx.strokeStyle = sh.unlocked ? '#38bdf8' : '#64748b';
      ctx.lineWidth = 3;
      ctx.shadowColor = sh.unlocked ? '#0284c7' : 'transparent';
      ctx.shadowBlur = glow;
      ctx.fillStyle = sh.unlocked ? 'rgba(56, 189, 248, 0.25)' : 'rgba(100, 116, 139, 0.15)';

      ctx.beginPath();
      const cryY = sh.worldY - 28 + Math.sin(time * 2 + sh.worldX) * 5;
      ctx.moveTo(sh.worldX, cryY - 24);
      ctx.lineTo(sh.worldX + 16, cryY);
      ctx.lineTo(sh.worldX, cryY + 24);
      ctx.lineTo(sh.worldX - 16, cryY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pedestal
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.moveTo(sh.worldX - 26, sh.worldY + 20);
      ctx.lineTo(sh.worldX + 26, sh.worldY + 20);
      ctx.lineTo(sh.worldX + 16, sh.worldY - 8);
      ctx.lineTo(sh.worldX - 16, sh.worldY - 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Name & Status
      ctx.fillStyle = sh.unlocked ? '#f8fafc' : '#94a3b8';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sh.name, sh.worldX, sh.worldY + 38);
      ctx.fillStyle = sh.unlocked ? '#38bdf8' : '#ef4444';
      ctx.font = '10px Inter, sans-serif';
      ctx.fillText(sh.unlocked ? 'AETHER RESONANCE ACTIVE' : 'TOUCH TO ACTIVATE WARP', sh.worldX, sh.worldY + 52);
      ctx.restore();
    });

    // 2. Glowing Realm Gate Portals
    this.portals.forEach(p => {
      if (p.x < camX - 120 || p.x > camX + viewW + 120 || p.y < camY - 120 || p.y > camY + viewH + 120) return;
      ctx.save();
      const pulse = Math.sin(time * 3) * 6;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.5;
      ctx.shadowColor = '#0284c7';
      ctx.shadowBlur = 18 + pulse;

      // Outer ring
      ctx.beginPath();
      ctx.arc(p.x, p.y, 44, 0, Math.PI * 2);
      ctx.stroke();

      // Swirling core
      ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 40, 0, Math.PI * 2);
      ctx.fill();

      // Gateway stone pillars
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.fillRect(p.x - 52, p.y - 20, 14, 40);
      ctx.strokeRect(p.x - 52, p.y - 20, 14, 40);
      ctx.fillRect(p.x + 38, p.y - 20, 14, 40);
      ctx.strokeRect(p.x + 38, p.y - 20, 14, 40);

      const targetR = MEGA_REALMS.find(r => r.id === p.toRealm);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`🌀 ${targetR?.name.toUpperCase() || 'REALM PORTAL'}`, p.x, p.y - 54);
      if (p.requires) {
        ctx.fillStyle = '#fde047';
        ctx.font = '10px Inter, sans-serif';
        ctx.fillText(`[SEALED: ${p.requires.toUpperCase()}]`, p.x, p.y - 40);
      } else {
        ctx.fillStyle = '#38bdf8';
        ctx.font = '10px Inter, sans-serif';
        ctx.fillText('PRESS [E] TO WARP', p.x, p.y - 40);
      }
      ctx.restore();
    });

    // 3. Synchronized Co-op Vault
    if (this.coopVault) {
      const cv = this.coopVault;
      if (cv.x >= camX - 150 && cv.x <= camX + viewW + 150 && cv.y >= camY - 150 && cv.y <= camY + viewH + 150) {
        ctx.save();
        ctx.strokeStyle = cv.isUnlocked ? '#4ade80' : '#fbbf24';
        ctx.lineWidth = 3;
        ctx.shadowColor = cv.isUnlocked ? '#22c55e' : '#f59e0b';
        ctx.shadowBlur = 16;
        ctx.strokeRect(cv.x - 60, cv.y - 60, 120, 120);

        ctx.fillStyle = 'rgba(251, 191, 36, 0.12)';
        ctx.fillRect(cv.x - 56, cv.y - 56, 112, 112);

        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 13px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✦ SYNCHRONIZED CO-OP VAULT ✦', cv.x, cv.y - 68);

        const sigilColors: Record<string, string> = {
          kaelen: '#38bdf8', sylphie: '#4ade80', bram: '#f59e0b',
          vespera: '#c084fc', tinker: '#84cc16', nyx: '#ef4444'
        };
        cv.requiredRoles.forEach((role, i) => {
          const ox = cv.x - ((cv.requiredRoles.length - 1) * 36) / 2 + i * 36;
          const isDone = cv.activatedRoles?.[role];
          ctx.fillStyle = isDone ? '#22c55e' : (sigilColors[role] || '#94a3b8');
          ctx.beginPath();
          ctx.arc(ox, cv.y + 10, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 10px Inter, sans-serif';
          ctx.fillText(role[0].toUpperCase(), ox, cv.y + 14);
        });

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '10px Inter, sans-serif';
        ctx.fillText(
          cv.isUnlocked ? 'VAULT UNLOCKED!' : `Required: ${cv.requiredRoles.join(' + ').toUpperCase()}`,
          cv.x,
          cv.y + 44
        );
        ctx.restore();
      }
    }

    // 4. Shortcut Gates
    this.shortcutGates.forEach(g => {
      if (g.realmId !== this.currentRealmId) return;
      if (g.x < camX - 100 || g.x > camX + viewW + 100 || g.y < camY - 100 || g.y > camY + viewH + 100) return;

      ctx.save();
      if (!g.isOpen) {
        ctx.fillStyle = '#475569';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.fillRect(g.x - 24, g.y - 12, 48, 24);
        ctx.strokeRect(g.x - 24, g.y - 12, 48, 24);

        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('LOCKED GATE (SWITCH BEHIND)', g.x, g.y - 18);
      } else {
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 2;
        ctx.strokeRect(g.x - 24, g.y - 12, 48, 24);
      }
      ctx.restore();
    });

    // 5. Breakable Walls
    this.breakableWalls.forEach(bw => {
      if (bw.realmId !== this.currentRealmId || bw.broken) return;
      if (bw.x < camX - 100 || bw.x > camX + viewW + 100 || bw.y < camY - 100 || bw.y > camY + viewH + 100) return;

      ctx.save();
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = bw.requiredElement === 'terra' ? '#f59e0b' : bw.requiredElement === 'pyre' ? '#f97316' : '#10b981';
      ctx.lineWidth = 2.5;

      ctx.fillRect(bw.x - 20, bw.y - 20, 40, 40);
      ctx.strokeRect(bw.x - 20, bw.y - 20, 40, 40);

      ctx.beginPath();
      ctx.moveTo(bw.x - 14, bw.y - 14);
      ctx.lineTo(bw.x, bw.y);
      ctx.lineTo(bw.x - 6, bw.y + 12);
      ctx.lineTo(bw.x + 14, bw.y + 8);
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`BREAK [${bw.requiredElement.toUpperCase()}]`, bw.x, bw.y - 24);
      ctx.restore();
    });
  }
}
