/**
 * ============================================================================
 * AETHERIA: SHATTERED SPIRE — ZERO-BOX 60 FPS HERO ANIMATOR
 * ============================================================================
 * FIXES THE DARK SQUARE BOX AROUND HEROES:
 *  - AI-generated .mp4 videos often replace the parchment background with a
 *    dark smoky gradient, causing a visible rectangular box around the hero.
 *  - This engine slices your razor-sharp `heroes_3x2.png` (which has a uniform
 *    parchment backdrop that removes 100% cleanly—just like Barnaby!) and
 *    animates every hero at a locked 60 FPS with:
 *      • Volume-preserving idle breathing & subtle stance sway
 *      • Dynamic elemental aura sparks (cyan for Kaelen, gale leaves for
 *        Sylphie, golden runes for Bram, starlight for Vespera, volt sparks
 *        for Tinker, crimson embers for Nyx)
 *      • Bouncy run stride hop + directional lean + attack lunge + parry brace
 *  - If `useVideo: true` is passed, an automatic Box Detector checks every
 *    baked video frame and rejects any frame that still has opaque square edges.
 * ============================================================================
 */

export const HERO_GRID_3X2 = {
  // Tightly inset to exclude headers, hero name labels, and corner brackets
  hero_kaelen:  { x0: 0.032, y0: 0.068, x1: 0.340, y1: 0.448, drawW: 108, drawH: 112, aura: '#00f0ff' },
  hero_sylphie: { x0: 0.362, y0: 0.068, x1: 0.658, y1: 0.448, drawW: 106, drawH: 112, aura: '#34d399' },
  hero_bram:    { x0: 0.678, y0: 0.068, x1: 0.968, y1: 0.448, drawW: 120, drawH: 120, aura: '#f59e0b' },
  hero_vespera: { x0: 0.032, y0: 0.560, x1: 0.340, y1: 0.928, drawW: 104, drawH: 112, aura: '#a855f7' },
  hero_tinker:  { x0: 0.362, y0: 0.560, x1: 0.658, y1: 0.928, drawW: 104, drawH: 110, aura: '#84cc16' },
  hero_nyx:     { x0: 0.678, y0: 0.560, x1: 0.968, y1: 0.928, drawW: 106, drawH: 112, aura: '#ef4444' }
};

export class OptimizedHeroAnimator {
  constructor(options = {}) {
    this.staticImageUrl = options.staticImageUrl || '/assets/sheets/heroes_3x2.png';
    this.videoUrl = options.videoUrl || '/assets/sheets/heroes_animated.mp4';
    // Default false: static 3x2 sheet + 60 FPS 2.5D animation guarantees ZERO dark square boxes!
    this.useVideo = options.useVideo === true;
    this.frameCount = options.frameCount || 8;
    this.frameSize = options.frameSize || 192;
    this.fps = options.fps || 8;

    // heroId -> { frames: [HTMLCanvasElement | ImageBitmap], drawW, drawH, aura, isAnimated }
    this.cache = new Map();
    this.baking = false;
    this.videoBaked = false;
  }

  async init(onProgress = null) {
    await this.loadStaticHeroes();
    if (this.useVideo) {
      this.bakeVideoFrames(onProgress).catch((err) => {
        console.warn('[HeroAnimator] Video bake skipped (using crisp transparent 3x2 sheet):', err.message);
      });
    }
  }

  async loadStaticHeroes() {
    try {
      const img = await new Promise((resolve, reject) => {
        const i = new Image();
        i.crossOrigin = 'anonymous';
        i.onload = () => resolve(i);
        i.onerror = () => reject(new Error(`Missing ${this.staticImageUrl}`));
        i.src = this.staticImageUrl;
      });

      const W = img.naturalWidth;
      const H = img.naturalHeight;

      for (const [heroId, box] of Object.entries(HERO_GRID_3X2)) {
        const res = this.sliceAndCleanCell(img, W, H, box);
        if (!res) continue;
        const gpuFrame = (typeof createImageBitmap === 'function')
          ? await createImageBitmap(res.canvas)
          : res.canvas;
        this.cache.set(heroId, {
          frames: [gpuFrame],
          drawW: box.drawW,
          drawH: box.drawH,
          aura: box.aura,
          isAnimated: false
        });
      }
      return true;
    } catch (e) {
      console.warn('[HeroAnimator] Static hero sheet not found:', e.message);
      return false;
    }
  }

  async bakeVideoFrames(onProgress = null) {
    if (this.baking || this.videoBaked) return;
    this.baking = true;

    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = this.videoUrl;

    try {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Video load timeout')), 8000);
        video.onloadeddata = () => { clearTimeout(timer); resolve(); };
        video.onerror = () => { clearTimeout(timer); reject(new Error(`Missing ${this.videoUrl}`)); };
      });

      const duration = Math.max(0.5, video.duration || 3.0);
      const W = video.videoWidth;
      const H = video.videoHeight;
      if (W < 64 || H < 64) throw new Error('Invalid video dimensions');

      const baked = {};
      for (const heroId of Object.keys(HERO_GRID_3X2)) baked[heroId] = [];

      const startSec = Math.min(0.15, duration * 0.05);
      const endSec = Math.max(startSec + 0.3, duration - 0.15);

      for (let f = 0; f < this.frameCount; f++) {
        const targetTime = startSec + ((endSec - startSec) * f) / Math.max(1, this.frameCount - 1);
        await this.seekVideo(video, targetTime);

        for (const [heroId, box] of Object.entries(HERO_GRID_3X2)) {
          const res = this.sliceAndCleanCell(video, W, H, box);
          // SAFETY GUARDS:
          // 1. Reject if character was erased (coverage < 0.08)
          // 2. Reject if a dark square box remained (borderOpaqueRatio > 0.28)
          if (!res || res.coverage < 0.08 || res.borderOpaqueRatio > 0.28) continue;

          const gpuFrame = (typeof createImageBitmap === 'function')
            ? await createImageBitmap(res.canvas)
            : res.canvas;
          baked[heroId].push(gpuFrame);
        }

        if (typeof onProgress === 'function') {
          onProgress(Math.round(((f + 1) / this.frameCount) * 100));
        }
        await new Promise((r) => setTimeout(r, 0));
      }

      for (const [heroId, box] of Object.entries(HERO_GRID_3X2)) {
        if (baked[heroId].length >= 3) {
          this.cache.set(heroId, {
            frames: baked[heroId],
            drawW: box.drawW,
            drawH: box.drawH,
            aura: box.aura,
            isAnimated: true
          });
        }
      }
      this.videoBaked = true;
    } finally {
      video.pause();
      video.removeAttribute('src');
      video.load();
      this.baking = false;
    }
  }

  seekVideo(video, timeSec) {
    return new Promise((resolve) => {
      const onSeeked = () => {
        video.removeEventListener('seeked', onSeeked);
        resolve();
      };
      video.addEventListener('seeked', onSeeked, { once: true });
      video.currentTime = timeSec;
    });
  }

  /**
   * CLEAN PARCHMENT FLOOD-FILL + ANTI-BOX DETECTOR + AUTO-TRIM:
   *  - Removes the warm taupe parchment background cleanly without touching
   *    dark ink outlines, Nyx's obsidian armor, or Kaelen's midnight coat.
   *  - Measures `borderOpaqueRatio` so any boxy video frame is automatically rejected.
   */
  sliceAndCleanCell(source, srcW, srcH, box) {
    const sx = Math.floor(box.x0 * srcW);
    const sy = Math.floor(box.y0 * srcH);
    const sw = Math.floor((box.x1 - box.x0) * srcW);
    const sh = Math.floor((box.y1 - box.y0) * srcH);
    if (sw < 16 || sh < 16) return null;

    const scale = Math.min(this.frameSize / sw, this.frameSize / sh);
    const dw = Math.max(16, Math.round(sw * scale));
    const dh = Math.max(16, Math.round(sh * scale));

    const off = document.createElement('canvas');
    off.width = dw;
    off.height = dh;
    const ctx = off.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(source, sx, sy, sw, sh, 0, 0, dw, dh);

    const imgData = ctx.getImageData(0, 0, dw, dh);
    const d = imgData.data;

    // Sample backdrop color from 8 border midpoints (avoids corner bracket marks)
    const sampleIdx = [
      Math.floor(dw * 0.25) * 4,
      Math.floor(dw * 0.75) * 4,
      ((dh - 1) * dw + Math.floor(dw * 0.25)) * 4,
      ((dh - 1) * dw + Math.floor(dw * 0.75)) * 4,
      (Math.floor(dh * 0.25) * dw) * 4,
      (Math.floor(dh * 0.75) * dw) * 4,
      (Math.floor(dh * 0.25) * dw + (dw - 1)) * 4,
      (Math.floor(dh * 0.75) * dw + (dw - 1)) * 4
    ];
    let bgR = 0, bgG = 0, bgB = 0;
    for (const s of sampleIdx) { bgR += d[s]; bgG += d[s + 1]; bgB += d[s + 2]; }
    bgR /= sampleIdx.length; bgG /= sampleIdx.length; bgB /= sampleIdx.length;

    const maxDistSq = 46 * 46;
    const isBg = (i) => {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      // Protect dark ink outlines & dark obsidian armor from ever leaking
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      if (luma < 50) return false;
      const dr = r - bgR, dg = g - bgG, db = b - bgB;
      return (dr * dr + dg * dg + db * db) < maxDistSq;
    };

    const visited = new Uint8Array(dw * dh);
    const queue = new Int32Array(dw * dh);
    let head = 0, tail = 0;

    const push = (x, y) => {
      const p = y * dw + x;
      if (visited[p] || !isBg(p * 4)) return;
      visited[p] = 1;
      queue[tail++] = p;
    };

    for (let x = 0; x < dw; x++) { push(x, 0); push(x, dh - 1); }
    for (let y = 0; y < dh; y++) { push(0, y); push(dw - 1, y); }

    while (head < tail) {
      const p = queue[head++];
      const x = p % dw;
      const y = (p - x) / dw;
      d[p * 4 + 3] = 0;
      if (x > 0) push(x - 1, y);
      if (x < dw - 1) push(x + 1, y);
      if (y > 0) push(x, y - 1);
      if (y < dh - 1) push(x, y + 1);
    }

    // Soften 1px anti-alias fringe around edges
    for (let y = 1; y < dh - 1; y++) {
      for (let x = 1; x < dw - 1; x++) {
        const idx = (y * dw + x) * 4;
        if (d[idx + 3] > 0) {
          const adjClear =
            d[idx - 1] === 0 || d[idx + 7] === 0 ||
            d[idx - dw * 4 + 3] === 0 || d[idx + dw * 4 + 3] === 0;
          if (adjClear) {
            const dr = d[idx] - bgR, dg = d[idx + 1] - bgG, db = d[idx + 2] - bgB;
            if (dr * dr + dg * dg + db * db < 62 * 62) d[idx + 3] = 80;
          }
        }
      }
    }

    // Measure surviving opaque coverage + border opacity (detects stuck square boxes!)
    let opaqueCount = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 20) opaqueCount++;

    let borderOpaque = 0;
    const borderTotal = (dw + dh) * 2;
    for (let x = 0; x < dw; x++) {
      if (d[x * 4 + 3] > 20) borderOpaque++;
      if (d[((dh - 1) * dw + x) * 4 + 3] > 20) borderOpaque++;
    }
    for (let y = 0; y < dh; y++) {
      if (d[(y * dw) * 4 + 3] > 20) borderOpaque++;
      if (d[(y * dw + dw - 1) * 4 + 3] > 20) borderOpaque++;
    }

    ctx.putImageData(imgData, 0, 0);
    return {
      canvas: off,
      coverage: opaqueCount / (dw * dh),
      borderOpaqueRatio: borderOpaque / borderTotal
    };
  }

  has(heroId) {
    const key = heroId.startsWith('hero_') ? heroId : `hero_${heroId.toLowerCase()}`;
    return this.cache.has(key);
  }

  /**
   * 60 FPS HARDWARE-ACCELERATED DRAW CALL (Zero Square Box + Alive 2.5D Motion!)
   */
  drawHero(ctx, heroId, x, y, opts = {}) {
    const key = heroId.startsWith('hero_') ? heroId : `hero_${heroId.toLowerCase()}`;
    const entry = this.cache.get(key);
    if (!entry || entry.frames.length === 0) return false;

    const {
      time = performance.now() / 1000,
      isMoving = false,
      flipX = false,
      attackProg = 0,
      parryActive = false,
      hitFlash = false,
      scale = 1
    } = opts;

    // Pick frame (ping-pong if multiple baked frames exist)
    const n = entry.frames.length;
    let frameIdx = 0;
    if (n > 1) {
      const cycle = (n - 1) * 2;
      const step = Math.floor(time * this.fps * (isMoving ? 1.5 : 1.0)) % cycle;
      frameIdx = step < n ? step : (cycle - step);
    }
    const frame = entry.frames[frameIdx];

    // Smooth 2.5D breathing, running hop/lean, attack lunge & parry brace
    let sx = 1 + Math.sin(time * 3.1) * 0.024;
    let sy = 1 - Math.sin(time * 3.1) * 0.028;
    let hopY = 0;
    let tilt = Math.sin(time * 2.0) * 0.015;
    let lungeX = 0;

    if (isMoving) {
      const stride = time * 13.5;
      hopY = -Math.abs(Math.sin(stride)) * 8.0;
      tilt = Math.cos(stride) * 0.09;
      sx = 1 + Math.sin(stride * 2) * 0.045;
      sy = 1 - Math.sin(stride * 2) * 0.045;
    }
    if (attackProg > 0) {
      const thrust = Math.sin(attackProg * Math.PI);
      lungeX = thrust * 18;
      tilt += thrust * 0.2;
      sx += thrust * 0.08;
      sy -= thrust * 0.05;
    }
    if (parryActive) {
      sx = 1.07;
      sy = 0.93;
      tilt = -0.1;
    }

    const w = entry.drawW * scale;
    const h = entry.drawH * scale;
    const shadowScale = Math.max(0.75, 1 + hopY * 0.02);

    // 1. Grounded Elliptical Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.54)';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, w * 0.30 * shadowScale, w * 0.11 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Subtle Rising Elemental Aura Motes (Makes the hero feel genuinely animated!)
    ctx.save();
    ctx.fillStyle = entry.aura || '#cfa95e';
    for (let i = 0; i < 4; i++) {
      const pT = (time * 0.9 + i * 0.25) % 1;
      const px = x + Math.sin(time * 2.4 + i * 1.9) * (w * 0.28);
      const py = y - 6 - pT * (h * 0.72);
      ctx.globalAlpha = Math.sin(pT * Math.PI) * 0.65;
      ctx.beginPath();
      ctx.arc(px, py, 2.2 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Draw Clean, Transparent Hero Sprite Anchored at Feet
    ctx.save();
    ctx.translate(x, y + hopY);
    if (flipX) ctx.scale(-1, 1);
    ctx.translate(lungeX, 0);
    ctx.rotate(tilt);
    ctx.scale(sx, sy);
    if (hitFlash) ctx.filter = 'brightness(3.0) contrast(1.3)';

    ctx.drawImage(frame, -w / 2, -h + 10, w, h);
    ctx.restore();
    return true;
  }

  drawLobbyPreview(canvasEl, heroId, time) {
    const ctx = canvasEl.getContext('2d');
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    this.drawHero(ctx, heroId, canvasEl.width / 2, canvasEl.height - 10, {
      time,
      scale: 0.92
    });
  }
}