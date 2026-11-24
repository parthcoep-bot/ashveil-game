// ============================================================================
// AETHERIA: SHATTERED SPIRE - MEGA-WORLD (64K x 64K) DETERMINISTIC GENERATOR
// ============================================================================
// Powers 10 Standalone 64,000 x 64,000 streamed Realm Maps (4.096 Billion px^2 each)
// from `aetheria_coop_roles_and_mega_world.json` with procedural roads,
// landmarks, Shrines, Sub-Dungeons, Co-op Vaults, and seamless Portal Exits.

import megaWorldData from '../data/aetheria_coop_roles_and_mega_world.json';
import masterData from '../data/aetheria_master_data.json';

export const MASTER_DATA = masterData;
import {
  BreakableWall,
  BridgeDef,
  CHUNK_PIXEL_SIZE,
  CHUNK_TILES,
  CHUNKS_PER_AXIS,
  CoopVaultDef,
  ElementKey,
  FastTravelShrine,
  MegaWorldRealm,
  PortalExit,
  Realm,
  ShortcutGate,
  WorldChunk,
  WORLD_PIXEL_SIZE
} from '../types';

export function createPRNG(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return h;
}

export const MEGA_REALMS: MegaWorldRealm[] = megaWorldData.megaWorldRealms as MegaWorldRealm[];

export const REALM_THEMES: Record<string, { floor: string; grid: string; accent: string; bossHp: number; weakness: ElementKey }> = {
  realm_01_verdant_reach: { floor: '#143322', grid: '#1e4a32', accent: '#4ade80', bossHp: 2200, weakness: 'pyre' },
  realm_02_whispering_canopy: { floor: '#131630', grid: '#232052', accent: '#c084fc', bossHp: 3100, weakness: 'astral' },
  realm_03_cinderfall_wastes: { floor: '#2a1210', grid: '#451a14', accent: '#f97316', bossHp: 4200, weakness: 'tide' },
  realm_04_sunken_sanctum: { floor: '#0d2238', grid: '#153e5e', accent: '#38bdf8', bossHp: 5200, weakness: 'volt' },
  realm_05_frostpeak_citadel: { floor: '#1e293b', grid: '#334155', accent: '#93c5fd', bossHp: 6400, weakness: 'pyre' },
  realm_06_clockwork_gearhart: { floor: '#2b1d0c', grid: '#452f18', accent: '#fbbf24', bossHp: 7600, weakness: 'volt' },
  realm_07_aether_spire: { floor: '#18182e', grid: '#27274e', accent: '#e879f9', bossHp: 11500, weakness: 'astral' },
  realm_08_sunken_catacombs: { floor: '#1a0f1c', grid: '#2f1833', accent: '#e11d48', bossHp: 8800, weakness: 'astral' },
  realm_09_crimson_badlands: { floor: '#301311', grid: '#4f1e1a', accent: '#ef4444', bossHp: 9500, weakness: 'tide' },
  realm_10_astral_origin_core: { floor: '#090d1f', grid: '#131c3b', accent: '#a855f7', bossHp: 16000, weakness: 'gale' },
};

// Map into Realm format for UI HUD and combat systems
export const OPEN_WORLD_REALMS: Realm[] = MEGA_REALMS.map(r => {
  const theme = REALM_THEMES[r.id] || { floor: '#143322', grid: '#1e4a32', accent: '#4ade80', bossHp: 3000, weakness: 'pyre' as ElementKey };
  return {
    id: r.id,
    arc: r.theme,
    epTitle: r.name,
    name: r.name,
    lvl: `LVL ${r.levelRange[0]}–${r.levelRange[1]}`,
    cx: 32000,
    cy: 32000,
    r: 31000,
    floor: theme.floor,
    grid: theme.grid,
    accent: theme.accent,
    bossName: r.wardenBoss.name,
    bossSub: r.wardenBoss.id,
    bossEl: theme.weakness,
    bossHp: theme.bossHp,
    isFinal: r.id === 'realm_07_aether_spire' || r.id === 'realm_10_astral_origin_core'
  };
});

// Deterministic Shrines for any 64,000 x 64,000 Realm
export function generateShrinesForRealm(r: MegaWorldRealm): FastTravelShrine[] {
  const shrines: FastTravelShrine[] = [];
  // Central Hub Shrine
  shrines.push({
    id: `shrine_${r.id}_hub`,
    name: `${r.name} Central Spire`,
    realmId: r.id,
    worldX: 32000,
    worldY: 32000,
    unlocked: r.id === 'realm_01_verdant_reach',
    resonancePulse: r.id === 'realm_01_verdant_reach' ? 1.0 : 0
  });

  // Shrine near Boss Arena
  shrines.push({
    id: `shrine_${r.id}_boss`,
    name: `${r.wardenBoss.name.split(',')[0]} Approach`,
    realmId: r.id,
    worldX: r.wardenBoss.x,
    worldY: r.wardenBoss.y + 1100,
    unlocked: false,
    resonancePulse: 0
  });

  // Shrines in outer exploration quadrants
  const quadLocations = [
    { name: 'North Outpost', x: 18000, y: 16000 },
    { name: 'East Overlook', x: 48000, y: 18000 },
    { name: 'South Chasm', x: 20000, y: 48000 },
    { name: 'West Bastion', x: 46000, y: 46000 }
  ];

  for (let i = 0; i < Math.min(r.shrinesCount - 2, quadLocations.length); i++) {
    const q = quadLocations[i];
    shrines.push({
      id: `shrine_${r.id}_${i + 1}`,
      name: `${r.name} - ${q.name}`,
      realmId: r.id,
      worldX: q.x,
      worldY: q.y,
      unlocked: false,
      resonancePulse: 0
    });
  }

  return shrines;
}

// Global active shrines
export const WORLD_SHRINES: FastTravelShrine[] = generateShrinesForRealm(MEGA_REALMS[0]);

// Metroidvania shortcut gates & breakable walls
export const SHORTCUT_GATES: ShortcutGate[] = [
  { id: 'gate_verdant_aqueduct', x: 32000, y: 30000, realmId: 'realm_01_verdant_reach', isOpen: false, switchSide: 'right' },
  { id: 'gate_canopy_lagoon', x: 34000, y: 28000, realmId: 'realm_02_whispering_canopy', isOpen: false, switchSide: 'top' },
  { id: 'gate_cinder_forge', x: 30000, y: 35000, realmId: 'realm_03_cinderfall_wastes', isOpen: false, switchSide: 'bottom' }
];

export const BREAKABLE_WALLS: BreakableWall[] = [
  { id: 'bw_verd_1', x: 33000, y: 31000, hp: 120, broken: false, requiredElement: 'terra' },
  { id: 'bw_can_1', x: 35000, y: 29000, hp: 180, broken: false, requiredElement: 'pyre' },
  { id: 'bw_cin_1', x: 31000, y: 34000, hp: 220, broken: false, requiredElement: 'gale' }
];

export class WorldGenerator {
  public currentRealmId: string;
  private seed: number;

  constructor(seed = 202611) {
    this.seed = seed;
    this.currentRealmId = 'realm_01_verdant_reach';
  }

  public setRealm(realmId: string) {
    this.currentRealmId = realmId;
  }

  public getRealm(realmId = this.currentRealmId): Realm {
    return OPEN_WORLD_REALMS.find(r => r.id === realmId) || OPEN_WORLD_REALMS[0];
  }

  public getMegaRealm(realmId = this.currentRealmId): MegaWorldRealm {
    return MEGA_REALMS.find(r => r.id === realmId) || MEGA_REALMS[0];
  }

  public getRealmAt(x: number, y: number): Realm {
    return this.getRealm(this.currentRealmId);
  }

  public getPortals(realmId = this.currentRealmId): PortalExit[] {
    const mr = this.getMegaRealm(realmId);
    return mr.portalExits || [];
  }

  public getCoopVault(realmId = this.currentRealmId): CoopVaultDef | undefined {
    const mr = this.getMegaRealm(realmId);
    return mr.coopVault;
  }

  // Check if a tile lies along the arterial paved stone roads between Hub, Portals, and Boss
  public isTileOnRoad(px: number, py: number, mr: MegaWorldRealm): boolean {
    const hubX = 32000;
    const hubY = 32000;

    // Check road to each portal
    for (const p of mr.portalExits) {
      if (this.pointToSegmentDist(px, py, hubX, hubY, p.x, p.y) <= 130) {
        return true;
      }
    }

    // Check road to Boss arena
    if (this.pointToSegmentDist(px, py, hubX, hubY, mr.wardenBoss.x, mr.wardenBoss.y) <= 140) {
      return true;
    }

    // Check road to Co-op Vault
    if (mr.coopVault && this.pointToSegmentDist(px, py, hubX, hubY, mr.coopVault.x, mr.coopVault.y) <= 120) {
      return true;
    }

    return false;
  }

  private pointToSegmentDist(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - ax, py - ay);

    let t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    const projX = ax + t * dx;
    const projY = ay + t * dy;
    return Math.hypot(px - projX, py - projY);
  }

  // Check if a handcrafted Tiled Map Editor .json chunk is registered or fetch it
  private tiledChunkRegistry: Map<string, { ground: number[][]; decor: number[][]; collision: boolean[][]; foreground: number[][] }> = new Map();
  private pendingTiledFetches: Set<string> = new Set();

  public registerTiledChunk(realmId: string, chunkX: number, chunkY: number, tiledJson: any) {
    const key = `${realmId}:${chunkX},${chunkY}`;
    try {
      const ground: number[][] = [];
      const decor: number[][] = [];
      const collision: boolean[][] = [];
      const foreground: number[][] = [];

      const findLayer = (name: string) => tiledJson.layers?.find((l: any) => l.name === name)?.data;
      const gData = findLayer('ground');
      const dData = findLayer('decor');
      const cData = findLayer('collision');
      const fData = findLayer('foreground');

      for (let ty = 0; ty < CHUNK_TILES; ty++) {
        ground[ty] = [];
        decor[ty] = [];
        collision[ty] = [];
        foreground[ty] = [];

        for (let tx = 0; tx < CHUNK_TILES; tx++) {
          const idx = ty * CHUNK_TILES + tx;
          ground[ty][tx] = gData ? gData[idx] || 0 : 0;
          decor[ty][tx] = dData ? dData[idx] || 0 : 0;
          collision[ty][tx] = cData ? cData[idx] > 0 : false;
          foreground[ty][tx] = fData ? fData[idx] || 0 : 0;
        }
      }

      this.tiledChunkRegistry.set(key, { ground, decor, collision, foreground });
    } catch (e) {
      console.warn(`Failed to parse Tiled chunk ${key}`, e);
    }
  }

  public tryFetchTiledChunk(realmId: string, chunkX: number, chunkY: number) {
    const key = `${realmId}:${chunkX},${chunkY}`;
    if (this.tiledChunkRegistry.has(key) || this.pendingTiledFetches.has(key)) return;

    this.pendingTiledFetches.add(key);
    const url = `/assets/maps/${realmId}_${chunkX}_${chunkY}.json`;

    if (typeof fetch !== 'undefined') {
      fetch(url)
        .then(res => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then(data => {
          this.registerTiledChunk(realmId, chunkX, chunkY, data);
        })
        .catch(() => {
          // Silent fallback to procedural generation
        })
        .finally(() => {
          this.pendingTiledFetches.delete(key);
        });
    }
  }

  // Generate 32x32 tiles (1024x1024px) for chunk (chunkX, chunkY) in the active 64k Realm
  public generateChunk(chunkX: number, chunkY: number, realmId = this.currentRealmId): WorldChunk {
    const mr = this.getMegaRealm(realmId);
    const realm = this.getRealm(realmId);

    const worldX = chunkX * CHUNK_PIXEL_SIZE;
    const worldY = chunkY * CHUNK_PIXEL_SIZE;

    // Check if handcrafted Tiled chunk exists
    const key = `${realmId}:${chunkX},${chunkY}`;
    const tiled = this.tiledChunkRegistry.get(key);
    if (tiled) {
      return {
        chunkX,
        chunkY,
        worldX,
        worldY,
        realmId: realm.id,
        groundTiles: JSON.parse(JSON.stringify(tiled.ground)),
        decorTiles: JSON.parse(JSON.stringify(tiled.decor)),
        collisionTiles: JSON.parse(JSON.stringify(tiled.collision)),
        foregroundTiles: JSON.parse(JSON.stringify(tiled.foreground))
      };
    }

    // Trigger asynchronous background fetch for Tiled chunk if not already attempted
    this.tryFetchTiledChunk(realmId, chunkX, chunkY);
    const centerWorldX = worldX + CHUNK_PIXEL_SIZE / 2;
    const centerWorldY = worldY + CHUNK_PIXEL_SIZE / 2;

    const rHash = hashString(realmId);
    const prng = createPRNG(this.seed ^ rHash ^ (chunkX * 73856093) ^ (chunkY * 19349663));

    const groundTiles: number[][] = [];
    const decorTiles: number[][] = [];
    const collisionTiles: boolean[][] = [];
    const foregroundTiles: number[][] = [];

    const shrines = generateShrinesForRealm(mr);

    for (let ty = 0; ty < CHUNK_TILES; ty++) {
      groundTiles[ty] = [];
      decorTiles[ty] = [];
      collisionTiles[ty] = [];
      foregroundTiles[ty] = [];

      for (let tx = 0; tx < CHUNK_TILES; tx++) {
        const tileWorldX = worldX + tx * 32;
        const tileWorldY = worldY + ty * 32;

        const noise = prng();
        const onRoad = this.isTileOnRoad(tileWorldX, tileWorldY, mr);

        let solid = false;

        if (onRoad) {
          groundTiles[ty][tx] = 3; // Paved Stone Road Viaduct
          solid = false;
        } else {
          // Terrain color variation
          groundTiles[ty][tx] = noise > 0.82 ? 2 : noise > 0.44 ? 1 : 0;

          // Outer map boundary peaks (beyond 63,900 or under 64)
          const isNearBorder =
            tileWorldX <= 64 || tileWorldX >= 63936 || tileWorldY <= 64 || tileWorldY >= 63936;

          if (isNearBorder) {
            // Check if near portal exit
            const nearPortal = mr.portalExits.some(p => Math.hypot(tileWorldX - p.x, tileWorldY - p.y) < 320);
            if (!nearPortal) solid = true;
          } else if (noise > 0.94) {
            // Occasional boulder/ruin formation (kept outside story zones 0..8000, 0..3000)
            if (tileWorldX >= 8000 || tileWorldY >= 3000) {
              solid = true;
            }
          }

          // Shrines & Boss clearing
          shrines.forEach(sh => {
            if (Math.hypot(tileWorldX - sh.worldX, tileWorldY - sh.worldY) < 160) {
              solid = false;
            }
          });

          if (Math.hypot(tileWorldX - mr.wardenBoss.x, tileWorldY - mr.wardenBoss.y) < 480) {
            solid = false; // Boss arena clearing
          }

          if (mr.coopVault && Math.hypot(tileWorldX - mr.coopVault.x, tileWorldY - mr.coopVault.y) < 220) {
            solid = false; // Vault clearing
          }
        }

        collisionTiles[ty][tx] = solid;
        decorTiles[ty][tx] = !solid && !onRoad && noise < 0.22 ? Math.floor(noise * 8) + 1 : 0;
        foregroundTiles[ty][tx] = !onRoad && noise > 0.89 ? 1 : 0;
      }
    }

    return {
      chunkX,
      chunkY,
      worldX,
      worldY,
      realmId: realm.id,
      groundTiles,
      decorTiles,
      collisionTiles,
      foregroundTiles
    };
  }
}
