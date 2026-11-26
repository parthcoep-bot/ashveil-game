/**
 * AETHERIA: SHATTERED SPIRE - GOTHIC ENVIRONMENT SLICER & DRAW ENGINE
 * Hand-drawn, asset-matched tile grid processor with inset border-artifact
 * removal, transparent prop caching, and dynamic 2.5D layer rendering.
 */

export class GothicEnvironmentSlicer {
  constructor() {
    this.sheetLoaded = false;
    this.sheetImage = new Image();
    this.sheetImage.crossOrigin = 'anonymous';
    this.sheetImage.src = '/assets/sheets/environment_sections.png';
    this.tiles = {};
    this.cachedCanvases = new Map();

    this.sheetImage.onload = () => {
      this.preprocessEnvironmentTiles();
      this.sheetLoaded = true;
      console.log('✦ Aetheria Environment Slicer: Gothic maps loaded & compiled successfully.');
    };

    this.tileSize = 64;
  }

  preprocessEnvironmentTiles() {
    const W = this.sheetImage.naturalWidth || 1024;
    const H = this.sheetImage.naturalHeight || 764;
    const sx = W / 820, sy = H / 760;

    // Inset crop by 3px on each edge so grid seams / corner brackets never appear!
    const reg = (id, x, y, w, h, transparent = false) => {
      const rx = Math.max(0, Math.round(x * sx) + 3);
      const ry = Math.max(0, Math.round(y * sy) + 3);
      const rw = Math.max(8, Math.round(w * sx) - 6);
      const rh = Math.max(8, Math.round(h * sy) - 6);
      this.tiles[id] = { x: rx, y: ry, w: rw, h: rh, transparent };
      this.cachedCanvases.set(id, this._bakeTileCanvas(rx, ry, rw, rh, transparent));
    };

    // Verdant Reach & Canopy
    reg('verdant_ground_flat', 0, 140, 128, 64, false);
    reg('verdant_ground_slope_r', 128, 140, 64, 64, true);
    reg('verdant_wall_brick', 0, 0, 128, 128, false);
    reg('verdant_pillar', 280, 0, 48, 144, true);
    reg('verdant_root_platform', 500, 100, 96, 96, true);
    reg('verdant_background_forest', 596, 0, 110, 80, false);
    reg('verdant_staircase', 356, 145, 64, 64, true);

    // Cinderfall & Sunken Sanctum
    reg('cinder_lava_rock', 128, 256, 64, 64, false);
    reg('cinder_magma_pit', 192, 256, 64, 64, false);
    reg('cinder_wall_dark', 0, 256, 128, 128, false);
    reg('sanctum_ruin_arch', 390, 395, 64, 64, true);
    reg('sanctum_underground_cavern', 420, 470, 96, 64, false);
    reg('sanctum_scaffold_wooden', 360, 290, 48, 64, true);

    // Frostpeak & The Aether Spire
    reg('frost_ice_flat', 0, 580, 64, 64, false);
    reg('frost_snow_ledge', 128, 680, 64, 64, true);
    reg('frost_metal_gate', 128, 600, 64, 64, true);
    reg('spire_golden_trim', 420, 580, 80, 80, true);
    reg('spire_interior_arch', 530, 580, 110, 120, false);
    reg('spire_background_celestial', 710, 580, 110, 120, false);
    reg('spire_runic_barrier', 655, 690, 48, 64, true);
  }

  _bakeTileCanvas(sx, sy, sw, sh, removeBg) {
    const off = document.createElement('canvas');
    off.width = sw;
    off.height = sh;
    const c = off.getContext('2d', { willReadFrequently: removeBg });
    c.drawImage(this.sheetImage, sx, sy, sw, sh, 0, 0, sw, sh);
    if (!removeBg) return off;

    const imgData = c.getImageData(0, 0, sw, sh);
    const d = imgData.data;
    const bgR = d[0], bgG = d[1], bgB = d[2];
    const maxDistSq = 44 * 44;
    const isBg = (i) => {
      const luma = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      if (luma < 52) return false;
      const dr = d[i] - bgR, dg = d[i + 1] - bgG, db = d[i + 2] - bgB;
      return (dr * dr + dg * dg + db * db) < maxDistSq;
    };
    const visited = new Uint8Array(sw * sh);
    const queue = new Int32Array(sw * sh);
    let head = 0, tail = 0;
    const push = (x, y) => {
      const p = y * sw + x;
      if (visited[p] || !isBg(p * 4)) return;
      visited[p] = 1;
      queue[tail++] = p;
    };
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

  registerTile(id, x, y, w, h) {
    this.tiles[id] = { x, y, w, h };
  }

  drawBlock(ctx, id, x, y, targetWidth, targetHeight, flipX = false) {
    const cached = this.cachedCanvases.get(id);
    if (!this.sheetLoaded || !cached) {
      ctx.fillStyle = '#121216';
      ctx.fillRect(x, y, targetWidth, targetHeight);
      ctx.strokeStyle = '#1d1920';
      ctx.strokeRect(x, y, targetWidth, targetHeight);
      return false;
    }

    ctx.save();
    if (flipX) {
      ctx.translate(x + targetWidth, y);
      ctx.scale(-1, 1);
      ctx.drawImage(cached, 0, 0, targetWidth, targetHeight);
    } else {
      ctx.drawImage(cached, x, y, targetWidth, targetHeight);
    }
    ctx.restore();
    return true;
  }
}

if (typeof window !== 'undefined') window.GothicEnvironmentSlicer = GothicEnvironmentSlicer;
