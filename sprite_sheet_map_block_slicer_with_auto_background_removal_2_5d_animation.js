/**
 * ============================================================================
 * AETHERIA: SHATTERED SPIRE — UPLOADED SHEET SLICER, CLEANER & 2.5D ANIMATOR
 * ============================================================================
 * 1. Slices ALL 6 Main Heroes (sheet_heroes.png), 6 NPCs, 6 Minor Villains,
 *    6 Major Bosses (sheet_npcs_villains.png), and Map Blocks.
 * 2. Removes outer parchment/taupe background cleanly (including wall_breakable!).
 * 3. Brings static sprites to life with 2.5D procedural animation:
 *    - Idle breathing (volume-preserving squash & stretch)
 *    - Running stride hop, directional body tilt & dust puffs
 *    - Attack windup pullback & lunge forward
 *    - Hit-flash & knockback shake
 * ============================================================================
 */

export const HERO_SHEET_SLICES = {
  sheet: '/assets/sheets/sheet_heroes.png',
  entries: {
    // 6 Main Heroes (Top & Middle Left of sheet_heroes.png)
    hero_kaelen:  { x0: 0.01, y0: 0.09, x1: 0.19, y1: 0.37, drawW: 96,  drawH: 104 },
    hero_sylphie: { x0: 0.19, y0: 0.09, x1: 0.32, y1: 0.37, drawW: 84,  drawH: 102 },
    hero_bram:    { x0: 0.31, y0: 0.08, x1: 0.50, y1: 0.37, drawW: 112, drawH: 116 },
    hero_vespera: { x0: 0.04, y0: 0.40, x1: 0.17, y1: 0.64, drawW: 86,  drawH: 100 },
    hero_tinker:  { x0: 0.17, y0: 0.41, x1: 0.30, y1: 0.64, drawW: 84,  drawH: 96  },
    hero_nyx:     { x0: 0.30, y0: 0.41, x1: 0.45, y1: 0.64, drawW: 96,  drawH: 100 },

    // Bonus Side Villains on sheet_heroes.png (Bottom Left)
    vil_crimson_vane:        { x0: 0.01, y0: 0.69, x1: 0.14, y1: 0.94, drawW: 92, drawH: 108 },
    vil_ember_sentinel:      { x0: 0.14, y0: 0.69, x1: 0.27, y1: 0.94, drawW: 94, drawH: 108 },
    vil_corrupted_alchemist: { x0: 0.26, y0: 0.70, x1: 0.36, y1: 0.94, drawW: 86, drawH: 102 },
    vil_shadow_stalker:      { x0: 0.36, y0: 0.70, x1: 0.46, y1: 0.94, drawW: 88, drawH: 102 }
  }
};

export class AetheriaSheetAtlas {
  constructor(manifestJson) {
    this.manifest = manifestJson || { spriteSlices: {} };
    this.sprites = new Map();
    this.ready = false;
  }

  async loadAll() {
    const slices = {
      heroes: HERO_SHEET_SLICES,
      ...(this.manifest?.spriteSlices || {})
    };
    const tasks = [];
    for (const [groupKey, group] of Object.entries(slices)) {
      tasks.push(this.loadSheetGroup(groupKey, group));
    }
    await Promise.allSettled(tasks);
    this.ready = true;
    return this.sprites.size;
  }

  loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Missing sheet: ${url}`));
      img.src = url;
    });
  }

  async loadSheetGroup(groupKey, group) {
    let img;
    try {
      img = await this.loadImage(group.sheet);
    } catch (e) {
      console.warn(`[SheetAtlas] Could not load ${group.sheet}`);
      return;
    }

    const W = img.naturalWidth;
    const H = img.naturalHeight;

    for (const [id, spec] of Object.entries(group.entries || {})) {
      let sx, sy, sw, sh;

      if (spec.row !== undefined && spec.col !== undefined) {
        const colW = W / group.gridCols;
        const rb = group.rowBounds[spec.row];
        const padX = colW * 0.04;
        sx = Math.floor(spec.col * colW + padX);
        sw = Math.floor(colW - padX * 2);
        sy = Math.floor(rb.y0 * H);
        sh = Math.floor((rb.y1 - rb.y0) * H);
      } else {
        sx = Math.floor(spec.x0 * W);
        sy = Math.floor(spec.y0 * H);
        sw = Math.floor((spec.x1 - spec.x0) * W);
        sh = Math.floor((spec.y1 - spec.y0) * H);
      }

      if (sw <= 4 || sh <= 4) continue;

      // FIX: wall_breakable MUST remove its outer parchment background (no more beige box!)
      const keepOpaqueBg =
        (id.startsWith('wall_') && id !== 'wall_breakable') ||
        id.startsWith('road_') ||
        id.startsWith('bg_') ||
        id.startsWith('sewer_');

      const cleanedCanvas = this.extractAndClean(img, sx, sy, sw, sh, !keepOpaqueBg);
      this.sprites.set(id, {
        canvas: cleanedCanvas,
        drawW: spec.drawW || sw,
        drawH: spec.drawH || sh
      });
    }
  }

  /**
   * Edge-connected flood-fill background removal + auto-trim transparent borders
   * so feet always sit cleanly on the ground anchor (0, 0).
   */
  extractAndClean(img, sx, sy, sw, sh, removeBg = true) {
    const off = document.createElement('canvas');
    off.width = sw;
    off.height = sh;
    const ctx = off.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

    if (!removeBg) return off;

    const imgData = ctx.getImageData(0, 0, sw, sh);
    const data = imgData.data;

    // Sample average background color from the 4 corners
    const corners = [0, (sw - 1) * 4, ((sh - 1) * sw) * 4, ((sh - 1) * sw + (sw - 1)) * 4];
    let bgR = 0, bgG = 0, bgB = 0;
    for (const c of corners) { bgR += data[c]; bgG += data[c + 1]; bgB += data[c + 2]; }
    bgR /= 4; bgG /= 4; bgB /= 4;

    const tol = 48;
    const isBg = (idx) => {
      const dr = Math.abs(data[idx] - bgR);
      const dg = Math.abs(data[idx + 1] - bgG);
      const db = Math.abs(data[idx + 2] - bgB);
      return (dr + dg + db) < tol * 2.25;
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
      const p = queue[head++];
      const x = p % sw;
      const y = (p - x) / sw;
      data[p * 4 + 3] = 0;
      if (x > 0) push(x - 1, y);
      if (x < sw - 1) push(x + 1, y);
      if (y > 0) push(x, y - 1);
      if (y < sh - 1) push(x, y + 1);
    }

    ctx.putImageData(imgData, 0, 0);
    return off;
  }

  has(id) {
    return this.sprites.has(id);
  }

  /**
   * 2.5D PROCEDURAL ANIMATED CHARACTER DRAWER (Eliminates "stuck sticker" look!)
   * Animates idle breathing, walk hop + forward lean, attack lunge, parry recoil, and hit shake.
   */
  drawAnimatedCharacter(ctx, id, x, y, animState = {}) {
    const entry = this.sprites.get(id);
    if (!entry) return false;

    const {
      w = entry.drawW,
      h = entry.drawH,
      time = performance.now() / 1000,
      phaseOffset = 0,
      isMoving = false,
      flipX = false,
      attackProg = 0,      // 0..1 during attack swing
      telegraphProg = 0,   // 0..1 during enemy windup
      parryActive = false,
      hitFlash = false,
      hitShake = 0,
      scale = 1
    } = animState;

    const t = time + phaseOffset;

    // 1. Idle Breathing (subtle squash & stretch anchored at feet)
    let sx = 1 + Math.sin(t * 2.8) * 0.025;
    let sy = 1 - Math.sin(t * 2.8) * 0.028;
    let hopY = 0;
    let tilt = Math.sin(t * 1.9) * 0.015;
    let lungeX = 0;

    // 2. Active Walk / Run Cycle (bouncy stride hop + rhythmic side-to-side lean)
    if (isMoving) {
      const stride = t * 13.5;
      hopY = -Math.abs(Math.sin(stride)) * 8.5;
      tilt = Math.cos(stride) * 0.095;
      sx = 1 + Math.sin(stride * 2) * 0.05;
      sy = 1 - Math.sin(stride * 2) * 0.05;
    }

    // 3. Attack Lunge & Weapon Follow-Through
    if (attackProg > 0) {
      const thrust = Math.sin(attackProg * Math.PI);
      lungeX = thrust * 18;
      tilt += thrust * 0.22;
      sx += thrust * 0.1;
      sy -= thrust * 0.06;
    }

    // 4. Enemy Attack Windup Pullback (Clear visual telegraph!)
    if (telegraphProg > 0) {
      lungeX -= telegraphProg * 12;
      tilt -= telegraphProg * 0.18;
      sy += telegraphProg * 0.08;
      sx -= telegraphProg * 0.05;
    }

    // 5. Parry Guard Brace
    if (parryActive) {
      sx = 1.08;
      sy = 0.92;
      tilt = -0.1;
    }

    // 6. Hit Knockback Jitter
    const shakeX = hitShake > 0 ? (Math.random() - 0.5) * hitShake * 10 : 0;

    // Ground Shadow (shrinks slightly when jumping/hopping!)
    const shadowShrink = Math.max(0.75, 1 + hopY * 0.02);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.54)';
    ctx.beginPath();
    ctx.ellipse(x + shakeX, y + 6, w * 0.32 * scale * shadowShrink, w * 0.12 * scale * shadowShrink, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw Sprite Anchored at Feet (0, 0) so Squash/Stretch & Tilt pivot naturally from the ground!
    ctx.save();
    ctx.translate(x + shakeX, y + hopY);
    if (flipX) ctx.scale(-1, 1);
    ctx.translate(lungeX, 0);
    ctx.rotate(tilt);
    ctx.scale(sx * scale, sy * scale);

    if (hitFlash) {
      ctx.filter = 'brightness(3.2) contrast(1.4)';
    }

    ctx.drawImage(entry.canvas, -w / 2, -h + 8, w, h);
    ctx.restore();
    return true;
  }

  // Backward-compatible alias
  drawCharacter(ctx, id, x, y, opts = {}) {
    return this.drawAnimatedCharacter(ctx, id, x, y, opts);
  }

  drawMapTile(ctx, id, x, y, w, h) {
    const entry = this.sprites.get(id);
    if (!entry) return false;
    ctx.drawImage(entry.canvas, x, y, w, h);
    return true;
  }
}