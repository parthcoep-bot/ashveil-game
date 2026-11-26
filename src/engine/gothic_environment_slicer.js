/**
 * AETHERIA: SHATTERED SPIRE - GOTHIC ENVIRONMENT SLICER & DRAW ENGINE
 * Hand-drawn, asset-matched tile grid processor with dynamic 2.5D layer optimization.
 */

export class GothicEnvironmentSlicer {
  constructor() {
    this.sheetLoaded = false;
    this.sheetImage = new Image();
    this.sheetImage.crossOrigin = 'anonymous';
    this.sheetImage.src = '/assets/sheets/environment_sections.png';
    this.tiles = {};

    this.sheetImage.onload = () => {
      this.preprocessEnvironmentTiles();
      this.sheetLoaded = true;
      console.log('✦ Aetheria Environment Slicer: Gothic maps loaded & compiled successfully.');
    };

    this.tileSize = 64;
  }

  preprocessEnvironmentTiles() {
    const sx = (this.sheetImage.naturalWidth || 1024) / 820;
    const sy = (this.sheetImage.naturalHeight || 768) / 760;
    const reg = (id, x, y, w, h) => this.registerTile(id, Math.round(x * sx), Math.round(y * sy), Math.round(w * sx), Math.round(h * sy));

    reg('verdant_ground_flat', 0, 140, 128, 64);
    reg('verdant_ground_slope_r', 128, 140, 64, 64);
    reg('verdant_wall_brick', 0, 0, 128, 128);
    reg('verdant_pillar', 280, 0, 48, 144);
    reg('verdant_root_platform', 500, 100, 96, 96);
    reg('verdant_background_forest', 596, 0, 110, 80);
    reg('verdant_staircase', 356, 145, 64, 64);

    reg('cinder_lava_rock', 128, 256, 64, 64);
    reg('cinder_magma_pit', 192, 256, 64, 64);
    reg('cinder_wall_dark', 0, 256, 128, 128);
    reg('sanctum_ruin_arch', 390, 395, 64, 64);
    reg('sanctum_underground_cavern', 420, 470, 96, 64);
    reg('sanctum_scaffold_wooden', 360, 290, 48, 64);

    reg('frost_ice_flat', 0, 580, 64, 64);
    reg('frost_snow_ledge', 128, 680, 64, 64);
    reg('frost_metal_gate', 128, 600, 64, 64);
    reg('spire_golden_trim', 420, 580, 80, 80);
    reg('spire_interior_arch', 530, 580, 110, 120);
    reg('spire_background_celestial', 710, 580, 110, 120);
    reg('spire_runic_barrier', 655, 690, 48, 64);
  }

  registerTile(id, x, y, w, h) {
    this.tiles[id] = { x, y, w, h };
  }

  drawBlock(ctx, id, x, y, targetWidth, targetHeight, flipX = false) {
    if (!this.sheetLoaded || !this.tiles[id]) {
      ctx.fillStyle = '#121216';
      ctx.fillRect(x, y, targetWidth, targetHeight);
      ctx.strokeStyle = '#1d1920';
      ctx.strokeRect(x, y, targetWidth, targetHeight);
      return false;
    }

    const tile = this.tiles[id];
    ctx.save();
    if (flipX) {
      ctx.translate(x + targetWidth, y);
      ctx.scale(-1, 1);
      x = 0;
      y = 0;
    }
    ctx.drawImage(this.sheetImage, tile.x, tile.y, tile.w, tile.h, x, y, targetWidth, targetHeight);
    ctx.restore();
    return true;
  }
}

if (typeof window !== 'undefined') window.GothicEnvironmentSlicer = GothicEnvironmentSlicer;
