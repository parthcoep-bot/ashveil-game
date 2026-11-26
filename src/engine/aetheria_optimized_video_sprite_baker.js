export const HERO_GRID_3X2 = {
  hero_kaelen:  { x0: 0.02, y0: 0.06, x1: 0.34, y1: 0.45, drawW: 110, drawH: 112 },
  hero_sylphie: { x0: 0.35, y0: 0.06, x1: 0.66, y1: 0.45, drawW: 108, drawH: 112 },
  hero_bram:    { x0: 0.67, y0: 0.06, x1: 0.98, y1: 0.45, drawW: 122, drawH: 120 },
  hero_vespera: { x0: 0.02, y0: 0.56, x1: 0.34, y1: 0.93, drawW: 106, drawH: 112 },
  hero_tinker:  { x0: 0.35, y0: 0.56, x1: 0.66, y1: 0.93, drawW: 106, drawH: 110 },
  hero_nyx:     { x0: 0.67, y0: 0.56, x1: 0.98, y1: 0.93, drawW: 108, drawH: 112 }
};

export class OptimizedHeroAnimator {
  constructor(options = {}) {
    this.staticImageUrl = options.staticImageUrl || '/assets/sheets/heroes_3x2.png';
    this.videoUrl = options.videoUrl || '/assets/sheets/heroes_animated.mp4';
    this.frameCount = options.frameCount || 10;
    this.frameSize = options.frameSize || 160;
    this.fps = options.fps || 8;
    this.cache = new Map();
    this.baking = false;
    this.videoBaked = false;
  }

  async init(onProgress = null) {
    await this.loadStaticFallback();
    this.bakeVideoFrames(onProgress).catch((err) => {
      console.warn('[HeroAnimator] Video bake skipped (using crisp static 3x2 sheet):', err.message);
    });
  }

  async loadStaticFallback() {
    try {
      const img = await new Promise((resolve, reject) => {
        const i = new Image();
        i.crossOrigin = 'anonymous';
        i.onload = () => resolve(i);
        i.onerror = () => reject(new Error(`Missing ${this.staticImageUrl}`));
        i.src = this.staticImageUrl;
      });
      const W = img.naturalWidth, H = img.naturalHeight;
      for (const [heroId, box] of Object.entries(HERO_GRID_3X2)) {
        const frame = this.sliceAndCleanCell(img, W, H, box);
        this.cache.set(heroId, { frames: [frame], drawW: box.drawW, drawH: box.drawH, isAnimated: false });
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
      const W = video.videoWidth, H = video.videoHeight;
      if (W < 64 || H < 64) throw new Error('Invalid video dimensions');
      const baked = {};
      for (const heroId of Object.keys(HERO_GRID_3X2)) baked[heroId] = [];
      const usableDur = Math.max(0.4, duration - 0.08);
      for (let f = 0; f < this.frameCount; f++) {
        const targetTime = (usableDur * f) / Math.max(1, this.frameCount - 1);
        await this.seekVideo(video, targetTime);
        for (const [heroId, box] of Object.entries(HERO_GRID_3X2)) {
          const cleanCanvas = this.sliceAndCleanCell(video, W, H, box);
          const gpuFrame = (typeof createImageBitmap === 'function')
            ? await createImageBitmap(cleanCanvas)
            : cleanCanvas;
          baked[heroId].push(gpuFrame);
        }
        if (typeof onProgress === 'function') onProgress(Math.round(((f + 1) / this.frameCount) * 100));
        await new Promise((r) => setTimeout(r, 0));
      }
      for (const [heroId, box] of Object.entries(HERO_GRID_3X2)) {
        if (baked[heroId].length > 0) {
          this.cache.set(heroId, { frames: baked[heroId], drawW: box.drawW, drawH: box.drawH, isAnimated: true });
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
      const onSeeked = () => { video.removeEventListener('seeked', onSeeked); resolve(); };
      video.addEventListener('seeked', onSeeked, { once: true });
      video.currentTime = timeSec;
    });
  }

  sliceAndCleanCell(source, srcW, srcH, box) {
    const sx = Math.floor(box.x0 * srcW), sy = Math.floor(box.y0 * srcH);
    const sw = Math.floor((box.x1 - box.x0) * srcW), sh = Math.floor((box.y1 - box.y0) * srcH);
    const scale = Math.min(this.frameSize / sw, this.frameSize / sh);
    const dw = Math.max(16, Math.round(sw * scale)), dh = Math.max(16, Math.round(sh * scale));
    const off = document.createElement('canvas'); off.width = dw; off.height = dh;
    const ctx = off.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(source, sx, sy, sw, sh, 0, 0, dw, dh);
    const imgData = ctx.getImageData(0, 0, dw, dh), d = imgData.data;
    const corners = [0, (dw - 1) * 4, ((dh - 1) * dw) * 4, ((dh - 1) * dw + (dw - 1)) * 4];
    let bgR = 0, bgG = 0, bgB = 0;
    for (const c of corners) { bgR += d[c]; bgG += d[c + 1]; bgB += d[c + 2]; }
    bgR /= 4; bgG /= 4; bgB /= 4;
    const threshold = 104;
    const isBg = (i) => Math.abs(d[i] - bgR) + Math.abs(d[i + 1] - bgG) + Math.abs(d[i + 2] - bgB) < threshold;
    const visited = new Uint8Array(dw * dh), queue = new Int32Array(dw * dh);
    let head = 0, tail = 0;
    const push = (x, y) => { const p = y * dw + x; if (visited[p] || !isBg(p * 4)) return; visited[p] = 1; queue[tail++] = p; };
    for (let x = 0; x < dw; x++) { push(x, 0); push(x, dh - 1); }
    for (let y = 0; y < dh; y++) { push(0, y); push(dw - 1, y); }
    while (head < tail) {
      const p = queue[head++], x = p % dw, y = (p - x) / dw;
      d[p * 4 + 3] = 0;
      if (x > 0) push(x - 1, y); if (x < dw - 1) push(x + 1, y);
      if (y > 0) push(x, y - 1); if (y < dh - 1) push(x, y + 1);
    }
    for (let y = 1; y < dh - 1; y++) {
      for (let x = 1; x < dw - 1; x++) {
        const idx = (y * dw + x) * 4;
        if (d[idx + 3] > 0) {
          const adjClear = d[idx - 1] === 0 || d[idx + 7] === 0 || d[idx - dw * 4 + 3] === 0 || d[idx + dw * 4 + 3] === 0;
          if (adjClear && isBg(idx)) d[idx + 3] = 90;
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
    return off;
  }

  has(heroId) {
    const key = heroId.startsWith('hero_') ? heroId : `hero_${heroId.toLowerCase()}`;
    return this.cache.has(key);
  }

  drawHero(ctx, heroId, x, y, opts = {}) {
    const key = heroId.startsWith('hero_') ? heroId : `hero_${heroId.toLowerCase()}`;
    const entry = this.cache.get(key);
    if (!entry || entry.frames.length === 0) return false;
    const { time = performance.now() / 1000, isMoving = false, flipX = false, attackProg = 0, parryActive = false, hitFlash = false, scale = 1 } = opts;
    const n = entry.frames.length;
    let frameIdx = 0;
    if (n > 1) {
      const cycle = (n - 1) * 2;
      const speedMult = isMoving ? 1.55 : 1.0;
      const step = Math.floor(time * this.fps * speedMult) % cycle;
      frameIdx = step < n ? step : (cycle - step);
    }
    const frame = entry.frames[frameIdx];
    let hopY = 0, tilt = 0, lungeX = 0;
    if (isMoving) { const stride = time * 13.5; hopY = -Math.abs(Math.sin(stride)) * 7.5; tilt = Math.cos(stride) * 0.08; }
    if (attackProg > 0) { const thrust = Math.sin(attackProg * Math.PI); lungeX = thrust * 16; tilt += thrust * 0.18; }
    if (parryActive) tilt = -0.1;
    const w = entry.drawW * scale, h = entry.drawH * scale;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.beginPath(); ctx.ellipse(x, y + 6, w * 0.3, w * 0.11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(x, y + hopY);
    if (flipX) ctx.scale(-1, 1);
    ctx.translate(lungeX, 0); ctx.rotate(tilt);
    if (hitFlash) ctx.filter = 'brightness(3.0) contrast(1.3)';
    ctx.drawImage(frame, -w / 2, -h + 10, w, h);
    ctx.restore();
    return true;
  }

  drawLobbyPreview(canvasEl, heroId, time) {
    const ctx = canvasEl.getContext('2d');
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    this.drawHero(ctx, heroId, canvasEl.width / 2, canvasEl.height - 12, { time, scale: 0.92 });
  }
}
