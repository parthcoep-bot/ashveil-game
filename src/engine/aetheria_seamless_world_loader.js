/**
 * AETHERIA: SHATTERED SPIRE - SEAMLESS WORLD & BACKDROP LOADER (PLATE C)
 * Orchestrates multi-plate parsing, land tiling, transparent nature props, and parallax backgrounds.
 */

export class AetheriaSeamlessWorldLoader {
  constructor() {
    this.loaded = false;
    this.sheet = new Image();
    this.sheet.crossOrigin = 'anonymous';
    this.tileLib = {};
    this.cachedTiles = new Map();

    this.sheet.onload = () => {
      this.registerPlateCTiles();
      this.loaded = true;
      console.log('✦ Aetheria Seamless World: Ground tiles, nature assets, & backdrops loaded.');
    };
    this.sheet.src = '/assets/sheets/map_plate_c.png';

    this.parallaxScales = {
      mist: 0.1,
      mountains: 0.2,
      ruins: 0.35,
      forest: 0.5,
      hills: 0.65
    };
  }

  registerPlateCTiles() {
    const sx = (this.sheet.naturalWidth || 1024) / 1000;
    const sy = (this.sheet.naturalHeight || 576) / 980;
    const reg = (id, x, y, w, h, type = 'block', transparent = false) => {
      const rx = Math.max(0, Math.round(x * sx) + 2);
      const ry = Math.max(0, Math.round(y * sy) + 2);
      const rw = Math.max(8, Math.round(w * sx) - 4);
      const rh = Math.max(8, Math.round(h * sy) - 4);
      this.tileLib[id] = { x: rx, y: ry, w: rw, h: rh, type };
      this.cachedTiles.set(id, this._bakeTile(rx, ry, rw, rh, transparent));
    };

    // GOTHIC LAND TILES & PLATFORMS
    reg('dirt_flat', 24, 52, 64, 64, 'block', false);
    reg('dirt_dark', 24, 196, 64, 64, 'block', false);
    reg('moss_rock_flat', 88, 52, 64, 64, 'block', false);
    reg('moss_soil_rough', 88, 196, 64, 64, 'block', false);
    reg('stone_paved', 152, 52, 64, 64, 'block', false);
    reg('stone_paved_overgrown', 152, 196, 64, 64, 'block', false);
    reg('deep_masonry_dark', 222, 52, 64, 64, 'block', false);
    reg('shrub_clump_dense', 222, 196, 64, 64, 'block', true);

    // Sloped paths
    reg('slope_stone_r', 290, 52, 64, 64, 'block', true);
    reg('slope_moss_r', 290, 196, 64, 64, 'block', true);
    reg('slope_overgrown_l', 354, 128, 64, 64, 'block', true);
    reg('slope_stone_l', 428, 52, 64, 64, 'block', true);
    reg('slope_moss_l', 428, 196, 64, 64, 'block', true);

    // Hanging overgrowth, floating islands & stone stairs
    reg('hanging_foliage_cliff', 506, 52, 56, 110, 'block', true);
    reg('floating_island_sm', 570, 52, 56, 48, 'block', true);
    reg('floating_island_lg', 634, 52, 56, 48, 'block', true);
    reg('cliff_face_left', 700, 52, 56, 110, 'block', true);
    reg('stone_stairs_elevated', 772, 52, 56, 110, 'block', true);
    reg('overgrown_plateau_cap_l', 840, 52, 64, 110, 'block', true);
    reg('overgrown_plateau_cap_r', 912, 52, 64, 110, 'block', true);

    // ENVIRONMENTAL & NATURAL DETAILED ASSETS
    reg('dead_tree_a', 24, 396, 56, 110, 'block', true);
    reg('dead_tree_b', 86, 396, 56, 110, 'block', true);
    reg('leafy_tree_gnarled', 152, 396, 64, 110, 'block', true);
    reg('giant_forest_tree', 222, 396, 64, 110, 'block', true);
    reg('cavern_tunnel_entrance', 290, 396, 56, 110, 'block', true);
    reg('draping_vine_heavy', 354, 396, 56, 110, 'block', true);
    reg('draping_ivy_lacing', 428, 396, 56, 110, 'block', true);
    reg('hanging_forest_canopy_dark', 502, 396, 56, 110, 'block', true);
    reg('tiered_slate_rocks', 570, 396, 56, 48, 'block', true);
    reg('boulder_cluster_rugged', 634, 396, 56, 48, 'block', true);
    reg('bramble_thorn_thicket', 700, 396, 56, 110, 'block', true);
    reg('wild_bloodshed_shrubbery', 772, 396, 56, 110, 'block', true);
    reg('weathered_gothic_sarcophagus', 840, 396, 48, 110, 'block', true);
    reg('ancient_bone_heap', 904, 396, 56, 48, 'block', true);

    // Lower Foliage / Runic Shrines
    reg('gnarled_undergrowth_stump', 24, 544, 56, 48, 'block', true);
    reg('creeping_tangled_vines', 86, 544, 56, 48, 'block', true);
    reg('ancient_rotting_stump_moss', 152, 544, 56, 48, 'block', true);
    reg('shroom_growth_shelves', 222, 544, 56, 48, 'block', true);
    reg('glowing_shroom_patch', 290, 544, 56, 48, 'block', true);
    reg('overgrown_shelf_mushrooms', 354, 544, 56, 48, 'block', true);
    reg('mossy_earth_ledge_overhang', 428, 544, 56, 48, 'block', true);
    reg('clambering_vines_thick', 502, 544, 56, 48, 'block', true);
    reg('dangling_ivy_creeper', 570, 544, 56, 48, 'block', true);
    reg('crumbling_grave_marker_stone', 634, 544, 48, 48, 'block', true);
    reg('shattered_shrine_statue_priest', 700, 544, 48, 110, 'block', true);
    reg('ancient_rune_stone_glow_blue', 762, 544, 48, 48, 'block', true);
    reg('decayed_monolith_glowing', 824, 544, 48, 48, 'block', true);
    reg('interred_bones_rubble', 884, 544, 56, 48, 'block', true);

    // BACKGROUND PARALLAX SCENERY
    reg('bg_deep_woodlands', 24, 756, 128, 64, 'background', false);
    reg('bg_dark_forest_trees', 24, 888, 128, 64, 'background', false);
    reg('bg_volcano_peaks_distant', 160, 756, 128, 64, 'background', false);
    reg('bg_jagged_mountains_jagged', 160, 888, 128, 64, 'background', false);
    reg('bg_ruined_fortress_distant', 296, 756, 128, 64, 'background', false);
    reg('bg_starry_night_deep', 296, 888, 128, 64, 'background', false);
    reg('bg_cosmic_aether_portal', 432, 756, 128, 64, 'background', false);
    reg('bg_celestial_dust_void', 432, 888, 128, 64, 'background', false);
    reg('bg_heavy_storm_clouds', 568, 756, 128, 64, 'background', false);
    reg('bg_smoky_rolling_mist', 568, 888, 128, 64, 'background', false);
    reg('bg_shattered_cathedral_hills', 704, 756, 128, 64, 'background', false);
    reg('bg_distant_cathedral_ruins', 704, 888, 128, 64, 'background', false);
    reg('bg_skyline_gothic_citadels', 840, 756, 128, 64, 'background', false);
    reg('bg_creeper_city_silhouette', 840, 888, 128, 64, 'background', false);
  }

  _bakeTile(sx, sy, sw, sh, removeBg) {
    const off = document.createElement('canvas');
    off.width = sw; off.height = sh;
    const c = off.getContext('2d', { willReadFrequently: removeBg });
    c.drawImage(this.sheet, sx, sy, sw, sh, 0, 0, sw, sh);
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

  add(id, sx, sy, sw, sh) { this.tileLib[id] = { x: sx, y: sy, w: sw, h: sh, type: 'block' }; }
  addBg(id, sx, sy, sw, sh) { this.tileLib[id] = { x: sx, y: sy, w: sw, h: sh, type: 'background' }; }

  drawTile(ctx, id, dx, dy, dw, dh, flipX = false) {
    const cached = this.cachedTiles.get(id);
    if (!this.loaded || !cached) return false;
    ctx.save();
    if (flipX) {
      ctx.translate(dx + dw, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(cached, 0, 0, dw, dh);
    } else {
      ctx.drawImage(cached, dx, dy, dw, dh);
    }
    ctx.restore();
    return true;
  }

  drawParallaxRow(ctx, id, cameraX, yOffset, width, height, scaleKey) {
    const cached = this.cachedTiles.get(id);
    if (!this.loaded || !cached) return false;
    const scale = this.parallaxScales[scaleKey] || 0.1;
    const scrollX = -(cameraX * scale) % width;
    const totalPasses = Math.ceil((ctx.canvas.width || 1380) / width) + 2;
    for (let i = -1; i < totalPasses; i++) {
      ctx.drawImage(cached, scrollX + (i * width), yOffset, width, height);
    }
    return true;
  }
}

if (typeof window !== 'undefined') window.AetheriaSeamlessWorldLoader = AetheriaSeamlessWorldLoader;
