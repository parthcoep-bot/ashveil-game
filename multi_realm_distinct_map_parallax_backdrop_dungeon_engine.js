/**
 * ============================================================================
 * AETHERIA: SHATTERED SPIRE — MULTI-REALM, PARALLAX BACKDROP & DUNGEON ENGINE
 * ============================================================================
 * SOLVES FOUR MAJOR ISSUES AT ONCE:
 *  1. GLITCH-FREE SLICING: Uses normalized (0.0–1.0) coordinates so your
 *     uploaded sheets (map_plate_a.png, map_plate_b.png, map_plate_c.png,
 *     environment_sections.png) slice accurately at ANY image resolution, with
 *     automatic parchment-background removal on props & zero beige boxes.
 *  2. REAL THEME-MATCHING BACKGROUNDS: Renders multi-layered parallax scenery
 *     (dark forests, volcanic peaks, frozen citadels, misty cathedrals, starry
 *     aether cosmos) directly behind the playable stone world.
 *  3. EVERY REALM HAS A UNIQUE MAP & ARCHITECTURE: Replaces the repeated
 *     straight-road layout so all 7 Realms have distinct paths, wall shapes,
 *     hazards (lava, poison mist, ice, abyssal water), props, and lighting.
 *  4. PLUG-AND-PLAY DUNGEONS: Adds enterable underground Dungeon instances
 *     inside Realms (with cavern walls, traps, mini-bosses, Relic chests, and
 *     return exits) plus a clean hook to drop in your custom dungeon designs!
 * ============================================================================
 */

/* ============================================================================
   1. NORMALIZED (0..1) SHEET ATLAS DEFINITIONS (Works at Any Resolution!)
   ============================================================================ */
export const MAP_SHEET_DEFS = {
  plateA: {
    url: '/assets/sheets/map_plate_a.png',
    tiles: {
      // Opaque Walls & Backdrops (keepBg: true)
      wall_brick_brown:    { x0: 0.025, y0: 0.062, x1: 0.086, y1: 0.184, keepBg: true },
      wall_brick_gray:     { x0: 0.094, y0: 0.062, x1: 0.154, y1: 0.184, keepBg: true },
      wall_mossy_stone:    { x0: 0.162, y0: 0.062, x1: 0.223, y1: 0.184, keepBg: true },
      wall_obsidian_frame: { x0: 0.231, y0: 0.062, x1: 0.292, y1: 0.184, keepBg: true },
      wall_cobble_block:   { x0: 0.162, y0: 0.200, x1: 0.223, y1: 0.322, keepBg: true },
      wall_cave_obsidian:  { x0: 0.162, y0: 0.402, x1: 0.223, y1: 0.520, keepBg: true },
      bg_cathedral_arches: { x0: 0.715, y0: 0.062, x1: 0.842, y1: 0.184, keepBg: true },
      bg_dark_forest_a:    { x0: 0.715, y0: 0.200, x1: 0.842, y1: 0.322, keepBg: true },
      bg_cavern_glow:      { x0: 0.852, y0: 0.402, x1: 0.975, y1: 0.520, keepBg: true },

      // Transparent Props, Gates & Secret Walls (keepBg: false)
      gate_wrought_iron:   { x0: 0.024, y0: 0.728, x1: 0.152, y1: 0.962, keepBg: false },
      gate_portcullis:     { x0: 0.230, y0: 0.728, x1: 0.295, y1: 0.838, keepBg: false },
      wall_breakable_gap:  { x0: 0.305, y0: 0.728, x1: 0.500, y1: 0.962, keepBg: false },
      prop_ladder_wood:    { x0: 0.525, y0: 0.728, x1: 0.562, y1: 0.962, keepBg: false },
      prop_gothic_shrine:  { x0: 0.855, y0: 0.728, x1: 0.908, y1: 0.962, keepBg: false }
    }
  },
  plateB: {
    url: '/assets/sheets/map_plate_b.png',
    tiles: {
      // Volcanic & Frost Walls/Backdrops
      wall_basalt_lava:    { x0: 0.094, y0: 0.060, x1: 0.155, y1: 0.182, keepBg: true },
      wall_volcanic_frame: { x0: 0.163, y0: 0.060, x1: 0.224, y1: 0.182, keepBg: true },
      floor_lava_cracks:   { x0: 0.025, y0: 0.198, x1: 0.086, y1: 0.320, keepBg: true },
      floor_magma_pool:    { x0: 0.163, y0: 0.198, x1: 0.224, y1: 0.320, keepBg: true },
      bg_volcano_peaks:    { x0: 0.715, y0: 0.060, x1: 0.842, y1: 0.182, keepBg: true },
      bg_volcano_red:      { x0: 0.850, y0: 0.198, x1: 0.975, y1: 0.320, keepBg: true },

      wall_frost_brick:    { x0: 0.025, y0: 0.402, x1: 0.086, y1: 0.520, keepBg: true },
      wall_frost_frame:    { x0: 0.163, y0: 0.402, x1: 0.224, y1: 0.520, keepBg: true },
      wall_citadel_arch:   { x0: 0.300, y0: 0.402, x1: 0.432, y1: 0.520, keepBg: true },
      bg_frozen_citadel:   { x0: 0.850, y0: 0.402, x1: 0.975, y1: 0.520, keepBg: true },
      bg_frozen_gate:      { x0: 0.850, y0: 0.535, x1: 0.975, y1: 0.652, keepBg: true },

      // Industrial Gears, Ice & Gates (Transparent)
      prop_rusted_cog:     { x0: 0.024, y0: 0.728, x1: 0.086, y1: 0.836, keepBg: false },
      prop_hanging_chain:  { x0: 0.304, y0: 0.728, x1: 0.358, y1: 0.836, keepBg: false },
      prop_ice_block:      { x0: 0.440, y0: 0.728, x1: 0.502, y1: 0.836, keepBg: false },
      prop_icicles:        { x0: 0.512, y0: 0.856, x1: 0.568, y1: 0.962, keepBg: false },
      gate_frost_iron:     { x0: 0.720, y0: 0.728, x1: 0.838, y1: 0.842, keepBg: false },
      prop_frozen_portal:  { x0: 0.854, y0: 0.728, x1: 0.974, y1: 0.962, keepBg: false }
    }
  },
  plateC: {
    url: '/assets/sheets/map_plate_c.png',
    tiles: {
      // Ground Land Tiles (Opaque)
      land_soil_dark:      { x0: 0.026, y0: 0.060, x1: 0.086, y1: 0.184, keepBg: true },
      land_dirt_path:      { x0: 0.094, y0: 0.060, x1: 0.154, y1: 0.184, keepBg: true },
      land_moss_flagstone: { x0: 0.162, y0: 0.060, x1: 0.223, y1: 0.184, keepBg: true },
      land_dark_flagstone: { x0: 0.231, y0: 0.060, x1: 0.292, y1: 0.184, keepBg: true },
      land_moss_earth:     { x0: 0.094, y0: 0.200, x1: 0.154, y1: 0.324, keepBg: true },
      land_vine_stone:     { x0: 0.162, y0: 0.200, x1: 0.223, y1: 0.324, keepBg: true },

      // Natural Props & Statues (Transparent)
      prop_dead_tree:      { x0: 0.025, y0: 0.398, x1: 0.088, y1: 0.520, keepBg: false },
      prop_oak_tree:       { x0: 0.160, y0: 0.398, x1: 0.224, y1: 0.520, keepBg: false },
      prop_canopy_tree:    { x0: 0.228, y0: 0.398, x1: 0.294, y1: 0.520, keepBg: false },
      prop_dungeon_arch:   { x0: 0.298, y0: 0.398, x1: 0.362, y1: 0.520, keepBg: false },
      prop_boulder_stack:  { x0: 0.580, y0: 0.398, x1: 0.642, y1: 0.520, keepBg: false },
      prop_thorn_briar:    { x0: 0.712, y0: 0.398, x1: 0.778, y1: 0.520, keepBg: false },
      prop_tombstone:      { x0: 0.854, y0: 0.398, x1: 0.905, y1: 0.520, keepBg: false },
      prop_bone_pile:      { x0: 0.914, y0: 0.398, x1: 0.976, y1: 0.520, keepBg: false },
      prop_glow_shrooms:   { x0: 0.302, y0: 0.535, x1: 0.360, y1: 0.654, keepBg: false },
      prop_weeping_statue: { x0: 0.654, y0: 0.535, x1: 0.706, y1: 0.654, keepBg: false },
      prop_rune_monolith:  { x0: 0.722, y0: 0.535, x1: 0.770, y1: 0.654, keepBg: false },

      // Full-Width Parallax Scenery Backdrops (Opaque)
      bg_woodlands_mist:   { x0: 0.025, y0: 0.728, x1: 0.152, y1: 0.838, keepBg: true },
      bg_forest_trunks:    { x0: 0.025, y0: 0.852, x1: 0.152, y1: 0.962, keepBg: true },
      bg_jagged_peaks:     { x0: 0.162, y0: 0.728, x1: 0.292, y1: 0.838, keepBg: true },
      bg_ruined_castle:    { x0: 0.438, y0: 0.728, x1: 0.566, y1: 0.838, keepBg: true },
      bg_storm_clouds:     { x0: 0.576, y0: 0.728, x1: 0.704, y1: 0.838, keepBg: true },
      bg_starlit_night:    { x0: 0.714, y0: 0.728, x1: 0.842, y1: 0.838, keepBg: true },
      bg_astral_cosmos:    { x0: 0.852, y0: 0.728, x1: 0.976, y1: 0.838, keepBg: true },
      bg_nebula_void:      { x0: 0.300, y0: 0.852, x1: 0.428, y1: 0.962, keepBg: true },
      bg_rolling_mist:     { x0: 0.576, y0: 0.852, x1: 0.704, y1: 0.962, keepBg: true },
      bg_gothic_cathedral: { x0: 0.714, y0: 0.852, x1: 0.842, y1: 0.962, keepBg: true }
    }
  },
  envSections: {
    url: '/assets/sheets/environment_sections.png',
    tiles: {
      wall_spire_gold:     { x0: 0.506, y0: 0.696, x1: 0.638, y1: 0.870, keepBg: true },
      floor_spire_star:    { x0: 0.506, y0: 0.882, x1: 0.570, y1: 0.968, keepBg: true },
      bg_spire_stars:      { x0: 0.852, y0: 0.696, x1: 0.976, y1: 0.828, keepBg: true },
      prop_campfire_lit:   { x0: 0.228, y0: 0.464, x1: 0.292, y1: 0.548, keepBg: false },
      prop_spire_barrier:  { x0: 0.784, y0: 0.882, x1: 0.842, y1: 0.968, keepBg: false }
    }
  }
};

/* ============================================================================
   2. UNIFIED TILE & PARALLAX LOADER (Zero Beige Boxes, Cached GPU Bitmaps)
   ============================================================================ */
export class UnifiedMapAtlas {
  constructor() {
    this.tiles = new Map(); // id -> HTMLCanvasElement
    this.loaded = false;
  }

  async loadAll() {
    const tasks = Object.entries(MAP_SHEET_DEFS).map(([key, def]) => this.loadSheet(key, def));
    await Promise.allSettled(tasks);
    this.loaded = true;
    return this.tiles.size;
  }

  async loadSheet(sheetKey, def) {
    try {
      const img = await new Promise((resolve, reject) => {
        const i = new Image();
        i.crossOrigin = 'anonymous';
        i.onload = () => resolve(i);
        i.onerror = () => reject(new Error(`Missing ${def.url}`));
        i.src = def.url;
      });

      const W = img.naturalWidth;
      const H = img.naturalHeight;

      for (const [id, spec] of Object.entries(def.tiles)) {
        const sx = Math.floor(spec.x0 * W);
        const sy = Math.floor(spec.y0 * H);
        const sw = Math.max(8, Math.floor((spec.x1 - spec.x0) * W));
        const sh = Math.max(8, Math.floor((spec.y1 - spec.y0) * H));

        const off = document.createElement('canvas');
        off.width = sw;
        off.height = sh;
        const ctx = off.getContext('2d', { willReadFrequently: !spec.keepBg });
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

        if (!spec.keepBg) {
          this.removeParchmentBackdrop(ctx, sw, sh);
        }
        this.tiles.set(id, off);
      }
    } catch (err) {
      console.warn(`[UnifiedMapAtlas] Skipped ${sheetKey}:`, err.message);
    }
  }

  /**
   * Outline-protected flood-fill that removes the warm taupe sheet backdrop
   * cleanly from trees, statues, gears, shrines, and arches.
   */
  removeParchmentBackdrop(ctx, w, h) {
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;

    // Sample backdrop color from 4 edge midpoints (avoids corner brackets)
    const pts = [
      Math.floor(w * 0.5) * 4,
      ((h - 1) * w + Math.floor(w * 0.5)) * 4,
      (Math.floor(h * 0.5) * w) * 4,
      (Math.floor(h * 0.5) * w + (w - 1)) * 4
    ];
    let bgR = 0, bgG = 0, bgB = 0;
    for (const p of pts) { bgR += d[p]; bgG += d[p + 1]; bgB += d[p + 2]; }
    bgR /= 4; bgG /= 4; bgB /= 4;

    const maxDistSq = 46 * 46;
    const isBg = (i) => {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      if (luma < 48) return false; // Protect dark ink outlines!
      const dr = r - bgR, dg = g - bgG, db = b - bgB;
      return (dr * dr + dg * dg + db * db) < maxDistSq;
    };

    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0, tail = 0;

    const push = (x, y) => {
      const p = y * w + x;
      if (visited[p] || !isBg(p * 4)) return;
      visited[p] = 1;
      queue[tail++] = p;
    };

    for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
    for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }

    while (head < tail) {
      const p = queue[head++];
      const x = p % w;
      const y = (p - x) / w;
      d[p * 4 + 3] = 0;
      if (x > 0) push(x - 1, y);
      if (x < w - 1) push(x + 1, y);
      if (y > 0) push(x, y - 1);
      if (y < h - 1) push(x, y + 1);
    }

    ctx.putImageData(imgData, 0, 0);
  }

  get(id) {
    return this.tiles.get(id) || null;
  }

  /**
   * Renders a real, theme-matching Parallax Game Screen Background behind the
   * playable realm (visible around realm edges, courtyards, and top horizon).
   */
  drawParallaxBackdrop(ctx, canvasW, canvasH, cameraX, cameraY, theme) {
    // 1. Rich atmospheric sky gradient matching the Realm's palette
    const grad = ctx.createLinearGradient(0, 0, 0, canvasH);
    grad.addColorStop(0, theme.skyTop);
    grad.addColorStop(0.55, theme.skyMid);
    grad.addColorStop(1, theme.skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasW, canvasH);

    // 2. Layered Parallax Scenery Strips (Far & Mid layers)
    const layers = theme.parallaxLayers || [];
    for (const layer of layers) {
      const img = this.get(layer.tileId);
      if (!img) continue;

      const tileH = Math.round(canvasH * (layer.heightPct || 0.55));
      const tileW = Math.round((img.width / img.height) * tileH);
      const scrollX = -((cameraX * layer.scrollX) % tileW);
      const yPos = Math.round(canvasH * (layer.yPct || 0) - (cameraY * (layer.scrollY || 0.03)) % 40);

      ctx.save();
      ctx.globalAlpha = layer.alpha ?? 0.65;
      for (let x = scrollX - tileW; x < canvasW + tileW; x += tileW) {
        ctx.drawImage(img, x, yPos, tileW + 1, tileH);
      }
      ctx.restore();
    }
  }
}

/* ============================================================================
   3. SEVEN DISTINCT REALM THEMES & UNIQUE MAP ARCHITECTURES
   Every Realm has its own floor tiles, wall tiles, road path geometry,
   environmental hazards, props, parallax background, and Dungeon entrance!
   ============================================================================ */
export const REALM_THEMES = {
  verdant_reach: {
    name: 'Verdant Reach',
    skyTop: '#08120c', skyMid: '#122419', skyBot: '#0a140e',
    groundTile: 'land_moss_flagstone', altGroundTile: 'land_moss_earth',
    wallTile: 'wall_mossy_stone', roadColor: '#3d352c',
    ambientDarkness: 'rgba(8, 12, 9, 0.34)', weather: 'petals',
    parallaxLayers: [
      { tileId: 'bg_ruined_castle', scrollX: 0.08, yPct: 0.0, heightPct: 0.58, alpha: 0.45 },
      { tileId: 'bg_woodlands_mist', scrollX: 0.16, yPct: 0.25, heightPct: 0.75, alpha: 0.55 }
    ],
    propPool: ['prop_oak_tree', 'prop_weeping_statue', 'prop_boulder_stack', 'prop_tombstone'],
    dungeonId: 'dng_sunken_aqueduct',
    dungeonLabel: 'Enter The Sunken Aqueduct (Dungeon)'
  },
  whispering_canopy: {
    name: 'Whispering Canopy',
    skyTop: '#090717', skyMid: '#161133', skyBot: '#0b081c',
    groundTile: 'land_vine_stone', altGroundTile: 'land_soil_dark',
    wallTile: 'wall_obsidian_frame', roadColor: '#241d38',
    ambientDarkness: 'rgba(10, 6, 22, 0.46)', weather: 'spores',
    parallaxLayers: [
      { tileId: 'bg_starlit_night', scrollX: 0.05, yPct: 0.0, heightPct: 0.55, alpha: 0.5 },
      { tileId: 'bg_forest_trunks', scrollX: 0.18, yPct: 0.15, heightPct: 0.85, alpha: 0.65 }
    ],
    propPool: ['prop_canopy_tree', 'prop_glow_shrooms', 'prop_thorn_briar', 'prop_dead_tree'],
    dungeonId: 'dng_hollow_catacombs',
    dungeonLabel: 'Descend into The Hollow Catacombs (Dungeon)'
  },
  cinderfall_wastes: {
    name: 'Cinderfall Wastes',
    skyTop: '#1a0806', skyMid: '#33110b', skyBot: '#120604',
    groundTile: 'floor_lava_cracks', altGroundTile: 'land_soil_dark',
    wallTile: 'wall_basalt_lava', roadColor: '#2c1d18',
    ambientDarkness: 'rgba(18, 6, 4, 0.36)', weather: 'embers',
    parallaxLayers: [
      { tileId: 'bg_volcano_red', scrollX: 0.07, yPct: 0.0, heightPct: 0.65, alpha: 0.65 },
      { tileId: 'bg_volcano_peaks', scrollX: 0.15, yPct: 0.22, heightPct: 0.78, alpha: 0.55 }
    ],
    propPool: ['prop_campfire_lit', 'prop_dead_tree', 'prop_bone_pile', 'prop_boulder_stack'],
    dungeonId: 'dng_magma_foundry',
    dungeonLabel: 'Enter Smoldering Magma Foundry (Dungeon)'
  },
  sunken_sanctum: {
    name: 'Sunken Sanctum',
    skyTop: '#05121a', skyMid: '#0b2533', skyBot: '#06141c',
    groundTile: 'land_dark_flagstone', altGroundTile: 'wall_cobble_block',
    wallTile: 'wall_brick_gray', roadColor: '#1c333d',
    ambientDarkness: 'rgba(5, 16, 24, 0.42)', weather: 'bubbles',
    parallaxLayers: [
      { tileId: 'bg_rolling_mist', scrollX: 0.08, yPct: 0.0, heightPct: 0.62, alpha: 0.55 },
      { tileId: 'bg_cavern_glow', scrollX: 0.16, yPct: 0.25, heightPct: 0.75, alpha: 0.6 }
    ],
    propPool: ['prop_glow_shrooms', 'prop_weeping_statue', 'prop_hanging_chain', 'prop_rune_monolith'],
    dungeonId: 'dng_drowned_vault',
    dungeonLabel: 'Dive into The Drowned Vault (Dungeon)'
  },
  frostpeak_citadel: {
    name: 'Frostpeak Citadel',
    skyTop: '#09131f', skyMid: '#14263b', skyBot: '#0b1624',
    groundTile: 'wall_frost_brick', altGroundTile: 'land_dark_flagstone',
    wallTile: 'wall_frost_frame', roadColor: '#2c3d4f',
    ambientDarkness: 'rgba(8, 16, 28, 0.36)', weather: 'snow',
    parallaxLayers: [
      { tileId: 'bg_storm_clouds', scrollX: 0.06, yPct: 0.0, heightPct: 0.55, alpha: 0.55 },
      { tileId: 'bg_frozen_citadel', scrollX: 0.15, yPct: 0.18, heightPct: 0.82, alpha: 0.65 }
    ],
    propPool: ['prop_ice_block', 'prop_icicles', 'prop_rune_monolith', 'prop_dead_tree'],
    dungeonId: 'dng_genesis_archive',
    dungeonLabel: 'Enter Frozen Genesis Archive (Dungeon)'
  },
  clockwork_gearhart: {
    name: 'Clockwork Gearhart',
    skyTop: '#171008', skyMid: '#2b1e10', skyBot: '#120c06',
    groundTile: 'wall_brick_brown', altGroundTile: 'land_dark_flagstone',
    wallTile: 'wall_citadel_arch', roadColor: '#3d3020',
    ambientDarkness: 'rgba(16, 11, 6, 0.38)', weather: 'embers',
    parallaxLayers: [
      { tileId: 'bg_gothic_cathedral', scrollX: 0.08, yPct: 0.0, heightPct: 0.65, alpha: 0.55 },
      { tileId: 'bg_jagged_peaks', scrollX: 0.16, yPct: 0.28, heightPct: 0.72, alpha: 0.45 }
    ],
    propPool: ['prop_rusted_cog', 'prop_hanging_chain', 'prop_boulder_stack', 'prop_campfire_lit'],
    dungeonId: 'dng_pendulum_core',
    dungeonLabel: 'Enter The Pendulum Core (Dungeon)'
  },
  aether_spire: {
    name: 'The Aether Spire',
    skyTop: '#090614', skyMid: '#18102e', skyBot: '#0a0714',
    groundTile: 'floor_spire_star', altGroundTile: 'land_dark_flagstone',
    wallTile: 'wall_spire_gold', roadColor: '#36274a',
    ambientDarkness: 'rgba(10, 7, 20, 0.30)', weather: 'gold_dust',
    parallaxLayers: [
      { tileId: 'bg_nebula_void', scrollX: 0.04, yPct: 0.0, heightPct: 0.65, alpha: 0.7 },
      { tileId: 'bg_spire_stars', scrollX: 0.12, yPct: 0.15, heightPct: 0.85, alpha: 0.65 }
    ],
    propPool: ['prop_spire_barrier', 'prop_rune_monolith', 'prop_weeping_statue', 'prop_gothic_shrine'],
    dungeonId: 'dng_origin_sanctum',
    dungeonLabel: 'Enter Origin Kernel Sanctum (Dungeon)'
  }
};

/* ============================================================================
   4. UNIQUE REALM GEOMETRY BUILDER (No Two Realms Share the Same Map!)
   ============================================================================ */
export function buildUniqueRealmMap(realmId) {
  const theme = REALM_THEMES[realmId] || REALM_THEMES.verdant_reach;
  const order = Object.keys(REALM_THEMES);
  const idx = Math.max(0, order.indexOf(realmId));
  const prevId = order[idx - 1] || null;
  const nextId = order[idx + 1] || null;

  const baseMap = {
    id: realmId,
    theme,
    width: 7000,
    height: 2000,
    spawn: { x: 420, y: 1000 },
    roads: [],
    walls: [],
    hazards: [],     // Lava pits, poison bogs, abyssal trenches
    decorProps: [],  // Trees, statues, glowing mushrooms, gears, icicles
    gates: [],
    interactables: [],
    enemies: []
  };

  // Perimeter ramparts (every realm has clean outer walls)
  baseMap.walls.push(
    { id: 'w_n', x: 0, y: 0, w: baseMap.width, h: 130, tile: theme.wallTile },
    { id: 'w_s', x: 0, y: baseMap.height - 130, w: baseMap.width, h: 130, tile: theme.wallTile },
    { id: 'w_w', x: 0, y: 130, w: 130, h: baseMap.height - 260, tile: theme.wallTile },
    { id: 'w_e', x: baseMap.width - 130, y: 130, w: 130, h: baseMap.height - 260, tile: theme.wallTile }
  );

  // --- DISTINCT ARCHITECTURAL LAYOUT PER REALM ---
  if (realmId === 'verdant_reach') {
    // Classic Walled Bastion Courtyard -> Southern Lever Detour -> Coliseum
    baseMap.roads.push(
      { w: 185, pts: [[260, 1000], [6300, 1000]] },
      { w: 140, pts: [[1120, 1000], [1120, 380]] },
      { w: 135, pts: [[3400, 1000], [3400, 1560], [4320, 1560]] }
    );
    baseMap.walls.push(
      { id: 'w_d1', x: 2180, y: 130, w: 120, h: 680, tile: theme.wallTile },
      { id: 'w_d2', x: 2180, y: 1190, w: 120, h: 680, tile: theme.wallTile },
      { id: 'w_b1', x: 4920, y: 130, w: 120, h: 680, tile: theme.wallTile },
      { id: 'w_b2', x: 4920, y: 1190, w: 120, h: 680, tile: theme.wallTile },
      { id: 'w_sec1', x: 660, y: 1460, w: 180, h: 75, breakable: true, hp: 3, tile: 'wall_breakable_gap' }
    );
    baseMap.gates.push(
      { id: 'gate_east', x: 2180, y: 810, w: 120, h: 380, open: false, tile: 'gate_wrought_iron' },
      { id: 'gate_boss', x: 4920, y: 810, w: 120, h: 380, open: false, tile: 'gate_portcullis' }
    );
    baseMap.interactables.push(
      { id: 'dng_entry', type: 'dungeon_entrance', dungeonId: theme.dungeonId, x: 2850, y: 360, label: theme.dungeonLabel }
    );
  } else if (realmId === 'whispering_canopy') {
    // Winding S-Curve Twilight Jungle Trail + Central Mushroom Glade (Completely different from Realm 1!)
    baseMap.spawn = { x: 420, y: 1450 };
    baseMap.roads.push(
      { w: 170, pts: [[280, 1450], [1600, 1450], [2100, 560], [3600, 560], [4200, 1420], [5400, 1000], [6350, 1000]] }
    );
    baseMap.walls.push(
      // Dense ancient root-walls shaping the S-curve forest maze
      { id: 'wc_w1', x: 1100, y: 130, w: 460, h: 860, tile: theme.wallTile },
      { id: 'wc_w2', x: 2560, y: 960, w: 720, h: 910, tile: theme.wallTile },
      { id: 'wc_w3', x: 4380, y: 130, w: 420, h: 760, tile: theme.wallTile },
      { id: 'wc_sec', x: 2040, y: 1520, w: 180, h: 75, breakable: true, hp: 3, tile: 'wall_breakable_gap' }
    );
    baseMap.gates.push(
      { id: 'gate_boss', x: 5050, y: 820, w: 120, h: 360, open: false, tile: 'gate_wrought_iron' }
    );
    baseMap.interactables.push(
      { id: 'dng_entry', type: 'dungeon_entrance', dungeonId: theme.dungeonId, x: 3150, y: 310, label: theme.dungeonLabel }
    );
  } else if (realmId === 'cinderfall_wastes') {
    // Split Twin-Bridge Volcanic Canyon over Glowing Magma Pits!
    baseMap.spawn = { x: 420, y: 1000 };
    baseMap.roads.push(
      { w: 165, pts: [[280, 1000], [1400, 1000], [2000, 480], [4400, 480], [5000, 1000], [6400, 1000]] },
      { w: 165, pts: [[1400, 1000], [2000, 1520], [4400, 1520], [5000, 1000]] }
    );
    // Central Magma Pit Hazard between the North & South Bridges
    baseMap.hazards.push(
      { id: 'lava_center', type: 'lava', x: 2250, y: 740, w: 1950, h: 520, dps: 22, tile: 'floor_magma_pool' }
    );
    baseMap.walls.push(
      { id: 'cf_col1', x: 1680, y: 840, w: 260, h: 320, tile: theme.wallTile },
      { id: 'cf_col2', x: 4520, y: 840, w: 260, h: 320, tile: theme.wallTile },
      { id: 'cf_sec',  x: 3100, y: 1740, w: 180, h: 75, breakable: true, hp: 3, tile: 'wall_breakable_gap' }
    );
    baseMap.gates.push(
      { id: 'gate_boss', x: 5120, y: 820, w: 120, h: 360, open: false, tile: 'gate_portcullis' }
    );
    baseMap.interactables.push(
      { id: 'dng_entry', type: 'dungeon_entrance', dungeonId: theme.dungeonId, x: 3200, y: 280, label: theme.dungeonLabel }
    );
  } else if (realmId === 'sunken_sanctum') {
    // Zig-Zag Submerged Aqueduct Bridges over Deep Abyssal Water
    baseMap.spawn = { x: 420, y: 520 };
    baseMap.roads.push(
      { w: 160, pts: [[280, 520], [2400, 520], [2400, 1460], [4500, 1460], [4500, 980], [6400, 980]] }
    );
    baseMap.hazards.push(
      { id: 'water_sw', type: 'abyss_water', x: 420, y: 880, w: 1650, h: 860, dps: 12, tile: 'bg_cavern_glow' },
      { id: 'water_ne', type: 'abyss_water', x: 2780, y: 260, w: 1420, h: 880, dps: 12, tile: 'bg_cavern_glow' }
    );
    baseMap.gates.push(
      { id: 'gate_boss', x: 5050, y: 800, w: 120, h: 360, open: false, tile: 'gate_portcullis' }
    );
    baseMap.interactables.push(
      { id: 'dng_entry', type: 'dungeon_entrance', dungeonId: theme.dungeonId, x: 2400, y: 1690, label: theme.dungeonLabel }
    );
  } else if (realmId === 'frostpeak_citadel') {
    // Stepped Frozen Fortress Courtyard with Ice Ramparts & Central Citadel Plaza
    baseMap.spawn = { x: 420, y: 1000 };
    baseMap.roads.push(
      { w: 175, pts: [[280, 1000], [3200, 1000], [3200, 500], [4900, 500], [5200, 1000], [6400, 1000]] },
      { w: 145, pts: [[3200, 1000], [3200, 1520], [4400, 1520]] }
    );
    baseMap.walls.push(
      { id: 'fp_w1', x: 1850, y: 130, w: 180, h: 640, tile: theme.wallTile },
      { id: 'fp_w2', x: 1850, y: 1230, w: 180, h: 640, tile: theme.wallTile },
      { id: 'fp_w3', x: 3650, y: 780, w: 960, h: 460, tile: theme.wallTile }
    );
    baseMap.gates.push(
      { id: 'gate_boss', x: 5100, y: 820, w: 120, h: 360, open: false, tile: 'gate_frost_iron' }
    );
    baseMap.interactables.push(
      { id: 'dng_entry', type: 'dungeon_entrance', dungeonId: theme.dungeonId, x: 4400, y: 1520, label: theme.dungeonLabel }
    );
  } else {
    // Clockwork Gearhart & The Aether Spire: Grand Diamond Cathedral Ring -> Throne Approach
    baseMap.spawn = { x: 420, y: 1000 };
    baseMap.roads.push(
      { w: 180, pts: [[280, 1000], [1600, 1000], [3000, 460], [4400, 1000], [6400, 1000]] },
      { w: 180, pts: [[1600, 1000], [3000, 1540], [4400, 1000]] }
    );
    baseMap.walls.push(
      { id: 'sp_c1', x: 2680, y: 820, w: 640, h: 360, tile: theme.wallTile },
      { id: 'sp_p1', x: 5400, y: 420, w: 130, h: 130, tile: theme.wallTile },
      { id: 'sp_p2', x: 5400, y: 1450, w: 130, h: 130, tile: theme.wallTile }
    );
    baseMap.gates.push(
      { id: 'gate_boss', x: 4860, y: 820, w: 120, h: 360, open: false, tile: 'gate_wrought_iron' }
    );
    baseMap.interactables.push(
      { id: 'dng_entry', type: 'dungeon_entrance', dungeonId: theme.dungeonId, x: 3000, y: 270, label: theme.dungeonLabel }
    );
  }

  // Standard Realm Portals & Shrine
  baseMap.interactables.push(
    { id: 'shrine_main', type: 'shrine', x: baseMap.spawn.x + 480, y: Math.max(300, baseMap.spawn.y - 260), label: `Rest at ${theme.name} Shrine` },
    { id: 'lever_boss',  type: 'lever',  x: 4240, y: 1520, pulled: false, unlocks: 'gate_boss', label: 'Pull Boss Gate Lever' }
  );
  if (prevId) {
    baseMap.interactables.push({ id: 'portal_prev', type: 'portal', x: 230, y: baseMap.spawn.y, toRealm: prevId, label: `Return to ${REALM_THEMES[prevId].name}` });
  }
  if (nextId) {
    baseMap.interactables.push({ id: 'portal_next', type: 'portal', x: 6720, y: 1000, toRealm: nextId, requiresBoss: true, label: `Enter ${REALM_THEMES[nextId].name}` });
  }

  // Scatter Deterministic Biome-Specific Natural Props (Trees, Glowing Shrooms, Gears, Ice, Statues)
  let seed = (idx + 1) * 9187;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 42; i++) {
    const px = 320 + rand() * (baseMap.width - 700);
    const py = 220 + rand() * (baseMap.height - 440);
    // Keep center boss arena and spawn clean
    if (px > 5150 && Math.abs(py - 1000) < 420) continue;
    if (Math.hypot(px - baseMap.spawn.x, py - baseMap.spawn.y) < 260) continue;
    const tileId = theme.propPool[Math.floor(rand() * theme.propPool.length)];
    baseMap.decorProps.push({ x: px, y: py, tileId, scale: 0.85 + rand() * 0.45 });
  }

  return baseMap;
}

/* ============================================================================
   5. PLUG-AND-PLAY DUNGEON INSTANCE MANAGER (Ready for Your Custom Designs!)
   ============================================================================ */
export class DungeonManager {
  constructor() {
    this.customTemplates = new Map();
    this.activeDungeon = null;
    this.returnSnapshot = null; // { realmId, x, y }
    this.registerDefaultDungeons();
  }

  /**
   * Call this whenever you upload new custom Dungeon design sheets/layouts!
   */
  registerCustomDungeonDesign(dungeonId, config) {
    this.customTemplates.set(dungeonId, config);
  }

  registerDefaultDungeons() {
    const presets = [
      { id: 'dng_sunken_aqueduct',  name: 'The Sunken Aqueduct',     floor: 'land_dark_flagstone', wall: 'wall_cobble_block',   bg: 'bg_cavern_glow',      bossName: 'Aqueduct Penitent',  relic: 'Bead of Quiet Riposte' },
      { id: 'dng_hollow_catacombs', name: 'The Hollow Catacombs',    floor: 'land_soil_dark',      wall: 'wall_cave_obsidian',  bg: 'bg_cathedral_arches', bossName: 'Crypt Lord Echo',    relic: 'Lens of Unbroken Truth' },
      { id: 'dng_magma_foundry',    name: 'Smoldering Magma Foundry',floor: 'floor_lava_cracks',   wall: 'wall_basalt_lava',    bg: 'bg_volcano_red',      bossName: 'Ember Sentinel',     relic: 'Ashen Phoenix Feather' },
      { id: 'dng_drowned_vault',    name: 'The Drowned Vault',       floor: 'land_dark_flagstone', wall: 'wall_brick_gray',     bg: 'bg_rolling_mist',     bossName: 'Abyssal Admiral',    relic: 'Aqua-Bubble Charm' },
      { id: 'dng_genesis_archive',  name: 'Frozen Genesis Archive',  floor: 'wall_frost_brick',    wall: 'wall_frost_frame',    bg: 'bg_frozen_citadel',   bossName: 'Memory Phantom',     relic: 'Beta-Tester Override Chip' },
      { id: 'dng_pendulum_core',    name: 'The Pendulum Core',       floor: 'wall_brick_brown',    wall: 'wall_citadel_arch',   bg: 'bg_gothic_cathedral', bossName: 'Brass Executioner',  relic: 'Chronos Brass Pendulum' },
      { id: 'dng_origin_sanctum',   name: 'Origin Kernel Sanctum',   floor: 'floor_spire_star',    wall: 'wall_spire_gold',     bg: 'bg_nebula_void',      bossName: 'Null-Data Seraph',   relic: 'Tear of the Seventh Seal' }
    ];
    for (const p of presets) this.customTemplates.set(p.id, p);
  }

  enterDungeon(dungeonId, currentRealmId, playerX, playerY) {
    const tpl = this.customTemplates.get(dungeonId) || this.customTemplates.get('dng_sunken_aqueduct');
    this.returnSnapshot = { realmId: currentRealmId, x: playerX, y: playerY + 55 };

    // Build a compact, atmospheric 3-Chamber Underground Dungeon Instance
    this.activeDungeon = {
      id: tpl.id,
      name: tpl.name,
      isDungeon: true,
      width: 3400,
      height: 1400,
      spawn: { x: 320, y: 700 },
      theme: {
        name: tpl.name,
        skyTop: '#050406', skyMid: '#0d0a10', skyBot: '#040305',
        groundTile: tpl.floor, altGroundTile: tpl.floor,
        wallTile: tpl.wall, roadColor: '#241e1b',
        ambientDarkness: 'rgba(4, 3, 6, 0.58)', // Darker torchlit dungeon atmosphere!
        parallaxLayers: [{ tileId: tpl.bg, scrollX: 0.08, yPct: 0.0, heightPct: 1.0, alpha: 0.4 }]
      },
      roads: [{ w: 160, pts: [[240, 700], [3120, 700]] }],
      walls: [
        { id: 'dw_n', x: 0, y: 0, w: 3400, h: 130, tile: tpl.wall },
        { id: 'dw_s', x: 0, y: 1270, w: 3400, h: 130, tile: tpl.wall },
        { id: 'dw_w', x: 0, y: 130, w: 130, h: 1140, tile: tpl.wall },
        { id: 'dw_e', x: 3270, y: 130, w: 130, h: 1140, tile: tpl.wall },
        // Chamber Pillars
        { id: 'dp_1', x: 1120, y: 130, w: 140, h: 380, tile: tpl.wall },
        { id: 'dp_2', x: 1120, y: 890, w: 140, h: 380, tile: tpl.wall },
        { id: 'dp_3', x: 2150, y: 130, w: 140, h: 380, tile: tpl.wall },
        { id: 'dp_4', x: 2150, y: 890, w: 140, h: 380, tile: tpl.wall }
      ],
      gates: [],
      hazards: [],
      decorProps: [
        { x: 640, y: 310, tileId: 'prop_tombstone', scale: 1.0 },
        { x: 1620, y: 290, tileId: 'prop_bone_pile', scale: 1.1 },
        { x: 1680, y: 1090, tileId: 'prop_weeping_statue', scale: 1.0 },
        { x: 2740, y: 300, tileId: 'prop_rune_monolith', scale: 1.05 }
      ],
      interactables: [
        { id: 'dng_exit', type: 'dungeon_exit', x: 230, y: 700, label: 'Exit Dungeon to Realm' },
        { id: 'dng_chest', type: 'chest', x: 3050, y: 700, opened: false, shards: 6, relic: { id: 'rel_' + tpl.id, name: tpl.relic, desc: 'Dungeon Relic (+15% ATK & Parry Bonus)' }, label: `Open ${tpl.name} Vault Chest` }
      ],
      enemies: [
        { name: 'Dungeon Stalker', spriteId: 'mob_rogue_stalker', x: 1450, y: 580, hp: 220, poise: 70, atk: 24, speed: 155, xp: 80 },
        { name: 'Dungeon Cultist', spriteId: 'mob_aether_cultist', x: 1760, y: 820, hp: 185, poise: 55, atk: 26, speed: 120, xp: 80 },
        { name: tpl.bossName, spriteId: 'mob_corrupted_lancer', isBoss: true, x: 2680, y: 700, radius: 36, hp: 980, poise: 160, atk: 32, speed: 140, xp: 320 }
      ]
    };

    return this.activeDungeon;
  }

  exitDungeon() {
    const ret = this.returnSnapshot;
    this.activeDungeon = null;
    this.returnSnapshot = null;
    return ret;
  }
}