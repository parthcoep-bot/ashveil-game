/**
 * AETHERIA: SHATTERED SPIRE - SEAMLESS MAP & BACKDROP LOADER
 * Orchestrates multi-plate tile parsing, transparent barrier/gate baking, and dynamic layering.
 */

export class AetheriaSeamlessMapLoader {
  constructor() {
    this.platesLoaded = { plateA: false, plateB: false, plateC: false };
    this.tileLibrary = {};
    this.cachedTiles = new Map();
    this.images = { plateA: new Image(), plateB: new Image(), plateC: null };
    this.images.plateA.crossOrigin = 'anonymous';
    this.images.plateA.onload = () => {
      this.platesLoaded.plateA = true;
      this.registerPlateATiles();
      console.log('✦ Aetheria map plate A parsed, textured & ready.');
    };
    this.images.plateA.src = '/assets/sheets/map_plate_a.png';

    this.images.plateB.crossOrigin = 'anonymous';
    this.images.plateB.onload = () => {
      this.platesLoaded.plateB = true;
      this.registerPlateBTiles();
      console.log('✦ Aetheria map plate B parsed, textured & ready.');
    };
    this.images.plateB.onerror = () => { /* Plate B optional until uploaded */ };
    this.images.plateB.src = '/assets/sheets/map_plate_b.png';
  }

  registerPlateATiles() {
    const img = this.images.plateA;
    const sx = (img.naturalWidth || 1024) / 860;
    const sy = (img.naturalHeight || 764) / 890;

    const reg = (id, x, y, w, h, transparent = false) => {
      const rx = Math.max(0, Math.round(x * sx) + 2);
      const ry = Math.max(0, Math.round(y * sy) + 2);
      const rw = Math.max(8, Math.round(w * sx) - 4);
      const rh = Math.max(8, Math.round(h * sy) - 4);
      this.addTile(id, 'plateA', rx, ry, rw, rh);
      this.cachedTiles.set(id, this._bakeTile(img, rx, ry, rw, rh, transparent));
    };

    // GOTHIC BOUNDARIES & WALLS
    reg('brick_brown', 24, 60, 64, 64, false);
    reg('brick_gray_decay', 88, 60, 64, 64, false);
    reg('mossy_stone_wall', 160, 60, 64, 64, false);
    reg('cracked_obsidian_wall', 228, 60, 64, 64, false);
    reg('rubble_boundary_l', 296, 60, 128, 64, true);
    reg('rubble_boundary_r', 440, 60, 64, 64, true);
    reg('arch_window_medium', 655, 60, 48, 64, false);
    reg('bg_dark_cathedral', 710, 60, 124, 64, false);
    reg('bg_forest_canopy', 710, 200, 124, 64, false);

    // DUNGEONS, CAVES & LEDGES
    reg('dirt_sub_flat', 24, 410, 64, 64, false);
    reg('cave_obsidian_jagged', 160, 410, 64, 64, false);
    reg('cavern_overgrowth_l', 296, 410, 64, 64, true);
    reg('cavern_overgrowth_r', 360, 410, 64, 64, true);
    reg('mossy_staircase', 580, 410, 64, 64, true);
    reg('hanging_ivy_spores', 438, 410, 64, 64, true);
    reg('dungeon_cap_l', 650, 410, 64, 64, true);
    reg('dungeon_cap_mid', 714, 410, 64, 64, true);
    reg('dungeon_cap_r', 778, 410, 64, 64, true);

    // BARRIERS, GATES & DECOR
    reg('wrought_iron_gate', 24, 760, 128, 110, true);
    reg('portcullis_iron_bars', 226, 760, 64, 64, true);
    reg('secret_crumbling_wall', 302, 760, 200, 110, true);
    reg('climbable_ladder_wood', 516, 760, 48, 110, true);
    reg('scaffolding_wood_braced', 642, 760, 64, 64, true);
    reg('stone_steps_heavy', 728, 730, 110, 48, true);
    reg('gothic_shrine_ruin', 855, 730, 48, 110, true);
  }

  registerPlateBTiles() {
    const img = this.images.plateB;
    const sx = (img.naturalWidth || 1024) / 1000;
    const sy = (img.naturalHeight || 764) / 890;
    const reg = (id, x, y, w, h, transparent = false) => {
      const rx = Math.max(0, Math.round(x * sx) + 2);
      const ry = Math.max(0, Math.round(y * sy) + 2);
      const rw = Math.max(8, Math.round(w * sx) - 4);
      const rh = Math.max(8, Math.round(h * sy) - 4);
      this.addTile(id, 'plateB', rx, ry, rw, rh);
      this.cachedTiles.set(id, this._bakeTile(img, rx, ry, rw, rh, transparent));
    };

    // WASTELANDS & NATURAL BOUNDARIES (REALMS 4-6)
    reg('fractured_basalt', 24, 52, 64, 64, false);
    reg('basalt_magma_seep', 160, 52, 64, 64, false);
    reg('volcanic_stone', 228, 52, 64, 64, false);
    reg('lava_falls', 160, 196, 64, 64, false);
    reg('obsidian_edge_l', 296, 52, 128, 64, true);
    reg('obsidian_edge_r', 438, 52, 64, 64, true);
    reg('volcanic_ledge', 580, 52, 64, 64, true);
    reg('bg_volcano_peaks', 710, 52, 124, 64, false);

    // CITADELS & FORTRESSES (REALMS 4-6)
    reg('frost_stone', 24, 400, 64, 64, false);
    reg('snow_block', 160, 400, 64, 64, false);
    reg('citadel_masonry', 296, 400, 128, 64, false);
    reg('stone_bridge_arch', 296, 544, 128, 64, true);
    reg('gothic_gatehouse_l', 580, 400, 64, 64, true);
    reg('gothic_gatehouse_r', 644, 400, 64, 64, true);
    reg('snowy_scaffolding', 710, 400, 64, 64, true);
    reg('bg_frozen_fortress', 840, 400, 124, 64, false);

    // NATURAL ELEMENTS & INDUSTRIAL DECOR
    reg('rusted_cog', 24, 730, 64, 64, true);
    reg('rusted_cog_small', 88, 730, 64, 64, true);
    reg('hanging_chain', 296, 730, 32, 64, true);
    reg('crushed_ice_hazard', 438, 730, 64, 64, true);
    reg('cavern_icicles', 506, 730, 64, 64, true);
    reg('ice_ladder', 580, 730, 48, 110, true);
    reg('heavy_iron_gate', 710, 730, 128, 110, true);
    reg('frozen_arch_ruin', 852, 730, 124, 110, true);
  }

  _bakeTile(img, sx, sy, sw, sh, removeBg) {
    const off = document.createElement('canvas');
    off.width = sw; off.height = sh;
    const c = off.getContext('2d', { willReadFrequently: removeBg });
    c.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    if (!removeBg) return off;
    const imgData = c.getImageData(0, 0, sw, sh), d = imgData.data;
    const bgR = d[0], bgG = d[1], bgB = d[2], maxDistSq = 44 * 44;
    const isBg = (i) => {
      const luma = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      if (luma < 52) return false;
      const dr = d[i] - bgR, dg = d[i + 1] - bgG, db = d[i + 2] - bgB;
      return (dr * dr + dg * dg + db * db) < maxDistSq;
    };
    const visited = new Uint8Array(sw * sh), queue = new Int32Array(sw * sh);
    let head = 0, tail = 0;
    const push = (x, y) => { const p = y * sw + x; if (visited[p] || !isBg(p * 4)) return; visited[p] = 1; queue[tail++] = p; };
    for (let x = 0; x < sw; x++) { push(x, 0); push(x, sh - 1); }
    for (let y = 0; y < sh; y++) { push(0, y); push(sw - 1, y); }
    while (head < tail) {
      const p = queue[head++], x = p % sw, y = (p - x) / sw;
      d[p * 4 + 3] = 0;
      if (x > 0) push(x - 1, y); if (x < sw - 1) push(x + 1, y);
      if (y > 0) push(x, y - 1); if (y < sh - 1) push(x, y + 1);
    }
    c.putImageData(imgData, 0, 0);
    return off;
  }

  addTile(id, plateKey, sx, sy, sw, sh) {
    this.tileLibrary[id] = { plate: plateKey, x: sx, y: sy, w: sw, h: sh };
  }

  renderMapTile(ctx, tileId, dx, dy, dw, dh) {
    const cached = this.cachedTiles.get(tileId);
    if (!cached) return false;
    ctx.drawImage(cached, dx, dy, dw, dh);
    return true;
  }
}

if (typeof window !== 'undefined') window.AetheriaSeamlessMapLoader = AetheriaSeamlessMapLoader;
