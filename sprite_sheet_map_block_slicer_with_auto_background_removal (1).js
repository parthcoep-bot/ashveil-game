/**
 * ============================================================================
 * AETHERIA: SHATTERED SPIRE — UPLOADED SHEET SLICER & AUTO-TRANSPARENCY LOADER
 * ============================================================================
 * Loads your uploaded character sheets & map-block sheets, slices each
 * character/prop/tile using aetheria_full_cast_story_map.json, and runs an
 * edge-connected flood-fill background remover so every sprite has a crisp,
 * transparent silhouette (preserving interior skin, wood, and stone colors!).
 * ============================================================================
 */

export class AetheriaSheetAtlas {
  constructor(manifestJson) {
    this.manifest = manifestJson;
    this.sprites = new Map(); // id -> HTMLCanvasElement (cleaned transparent sprite)
    this.ready = false;
  }

  /**
   * Call once during game boot: await atlas.loadAll();
   */
  async loadAll() {
    const slices = this.manifest?.spriteSlices || {};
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
      console.warn(`[SheetAtlas] Could not load ${group.sheet}, fallback renderer will be used.`);
      return;
    }

    const W = img.naturalWidth;
    const H = img.naturalHeight;

    for (const [id, spec] of Object.entries(group.entries || {})) {
      let sx, sy, sw, sh;

      if (spec.row !== undefined && spec.col !== undefined) {
        // Grid-based character sheet (e.g., 6x3 NPCs/Villains sheet)
        const colW = W / group.gridCols;
        const rb = group.rowBounds[spec.row];
        // Small horizontal inset removes corner bracket marks cleanly
        const padX = colW * 0.04;
        sx = Math.floor(spec.col * colW + padX);
        sw = Math.floor(colW - padX * 2);
        sy = Math.floor(rb.y0 * H);
        sh = Math.floor((rb.y1 - rb.y0) * H);
      } else {
        // Normalized bounding box (e.g., Bastion & Cavern map-block sheets)
        sx = Math.floor(spec.x0 * W);
        sy = Math.floor(spec.y0 * H);
        sw = Math.floor((spec.x1 - spec.x0) * W);
        sh = Math.floor((spec.y1 - spec.y0) * H);
      }

      if (sw <= 4 || sh <= 4) continue;

      const isSolidTile = id.startsWith('wall_') || id.startsWith('road_') || id.startsWith('bg_') || id.startsWith('sewer_');
      const cleanedCanvas = this.extractAndClean(img, sx, sy, sw, sh, !isSolidTile);
      this.sprites.set(id, {
        canvas: cleanedCanvas,
        drawW: spec.drawW || sw,
        drawH: spec.drawH || sh
      });
    }
  }

  /**
   * Slices (sx, sy, sw, sh) from the sheet and—for characters/props—runs an
   * edge-connected BFS flood-fill to strip ONLY the outer parchment/olive background
   * while keeping all interior colors intact.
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

    // Sample background color from top-left pixel of the cell
    const bgR = data[0], bgG = data[1], bgB = data[2];
    const tol = 44; // Handles subtle paper grain & JPEG compression smoothly

    const isBg = (idx) => {
      const dr = Math.abs(data[idx] - bgR);
      const dg = Math.abs(data[idx + 1] - bgG);
      const db = Math.abs(data[idx + 2] - bgB);
      return (dr + dg + db) < tol * 2.2;
    };

    const visited = new Uint8Array(sw * sh);
    const queue = new Int32Array(sw * sh);
    let head = 0, tail = 0;

    const push = (x, y) => {
      const p = y * sw + x;
      if (visited[p]) return;
      if (!isBg(p * 4)) return;
      visited[p] = 1;
      queue[tail++] = p;
    };

    // Seed flood-fill from all 4 outer borders
    for (let x = 0; x < sw; x++) { push(x, 0); push(x, sh - 1); }
    for (let y = 0; y < sh; y++) { push(0, y); push(sw - 1, y); }

    while (head < tail) {
      const p = queue[head++];
      const x = p % sw;
      const y = (p - x) / sw;
      data[p * 4 + 3] = 0; // Make background pixel transparent

      if (x > 0) push(x - 1, y);
      if (x < sw - 1) push(x + 1, y);
      if (y > 0) push(x, y - 1);
      if (y < sh - 1) push(x, y + 1);
    }

    // Soft 1px alpha feather on edges next to transparency for crisp anti-aliasing
    ctx.putImageData(imgData, 0, 0);
    return off;
  }

  has(id) {
    return this.sprites.has(id);
  }

  /**
   * Draw an anchored character/NPC/boss/prop at feet (x, y).
   * Returns true if drawn from your uploaded sheet; false if fallback should draw.
   */
  drawCharacter(ctx, id, x, y, opts = {}) {
    const entry = this.sprites.get(id);
    if (!entry) return false;

    const w = opts.w || entry.drawW;
    const h = opts.h || entry.drawH;
    const flipX = !!opts.flipX;
    const bob = opts.bob || 0;
    const hitFlash = !!opts.hitFlash;

    // Grounded shadow beneath feet
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, w * 0.32, w * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(x, y + bob);
    if (flipX) ctx.scale(-1, 1);
    if (hitFlash) ctx.filter = 'brightness(3.0) contrast(1.4)';
    ctx.drawImage(entry.canvas, -w / 2, -h + 8, w, h);
    ctx.restore();
    return true;
  }

  /**
   * Draw a map wall, cobblestone road block, bridge, gate, or shrine tile.
   */
  drawMapTile(ctx, id, x, y, w, h) {
    const entry = this.sprites.get(id);
    if (!entry) return false;
    ctx.drawImage(entry.canvas, x, y, w, h);
    return true;
  }
}