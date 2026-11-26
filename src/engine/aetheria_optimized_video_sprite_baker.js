export const HERO_GRID_3X2 = {
  hero_kaelen:  { x0: 0.035, y0: 0.075, x1: 0.335, y1: 0.445, drawW: 112, drawH: 114 },
  hero_sylphie: { x0: 0.365, y0: 0.075, x1: 0.655, y1: 0.445, drawW: 110, drawH: 114 },
  hero_bram:    { x0: 0.680, y0: 0.075, x1: 0.965, y1: 0.445, drawW: 124, drawH: 122 },
  hero_vespera: { x0: 0.035, y0: 0.565, x1: 0.335, y1: 0.925, drawW: 108, drawH: 114 },
  hero_tinker:  { x0: 0.365, y0: 0.565, x1: 0.655, y1: 0.925, drawW: 108, drawH: 112 },
  hero_nyx:     { x0: 0.680, y0: 0.565, x1: 0.965, y1: 0.925, drawW: 110, drawH: 114 }
};

export const HERO_AURA_COLORS = {
  hero_kaelen: '#38bdf8',
  hero_sylphie: '#34d399',
  hero_bram: '#facc15',
  hero_vespera: '#c084fc',
  hero_tinker: '#a3e635',
  hero_nyx: '#f87171'
};

export class OptimizedHeroAnimator {
  constructor(options = {}) {
    this.staticImageUrl = options.staticImageUrl || '/assets/sheets/heroes_3x2.png';
    this.videoUrl = options.videoUrl || '/assets/sheets/heroes_animated.mp4';
    this.useVideo = options.useVideo === true;
    this.frameCount = options.frameCount || 10;
    this.frameSize = options.frameSize || 160;
    this.fps = options.fps || 8;
    this.cache = new Map();
    this.baking = false;
    this.videoBaked = false;
  }

  async init(onProgress = null) {
    await this.loadStaticFallback();
    if (this.useVideo) {
      this.bakeVideoFrames(onProgress).catch((err) => {
        console.warn('[HeroAnimator] Video bake skipped (using crisp static 3x2 sheet):', err.message);
      });
    }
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
        const res = this.sliceAndCleanCell(img, W, H, box);
        this.cache.set(heroId, { frames: [res.canvas], drawW: box.drawW, drawH: box.drawH, isAnimated: false });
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
      const startSec = Math.min(0.15, duration * 0.05);
      const endSec = Math.max(startSec + 0.3, duration - 0.15);
      for (let f = 0; f < this.frameCount; f++) {
        const targetTime = startSec + ((endSec - startSec) * f) / Math.max(1, this.frameCount - 1);
        await this.seekVideo(video, targetTime);
        for (const [heroId, box] of Object.entries(HERO_GRID_3X2)) {
          const res = this.sliceAndCleanCell(video, W, H, box);
          if (!res || res.coverage < 0.08) continue;
          const gpuFrame = (typeof createImageBitmap === 'function')
            ? await createImageBitmap(res.canvas)
            : res.canvas;
          baked[heroId].push(gpuFrame);
        }
        if (typeof onProgress === 'function') onProgress(Math.round(((f + 1) / this.frameCount) * 100));
        await new Promise((r) => setTimeout(r, 0));
      }
      for (const [heroId, box] of Object.entries(HERO_GRID_3X2)) {
        if (baked[heroId].length >= 3) {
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
    const samples = [
      (Math.floor(dw * 0.25)) * 4,
      (Math.floor(dw * 0.75)) * 4,
      ((dh - 1) * dw + Math.floor(dw * 0.25)) * 4,
      ((dh - 1) * dw + Math.floor(dw * 0.75)) * 4,
      (Math.floor(dh * 0.25) * dw) * 4,
      (Math.floor(dh * 0.75) * dw) * 4,
      (Math.floor(dh * 0.25) * dw + (dw - 1)) * 4,
      (Math.floor(dh * 0.75) * dw + (dw - 1)) * 4
    ];
    let bgR = 0, bgG = 0, bgB = 0;
    for (const s of samples) { bgR += d[s]; bgG += d[s + 1]; bgB += d[s + 2]; }
    bgR /= samples.length; bgG /= samples.length; bgB /= samples.length;
    const maxDistSq = 40 * 40;
    const isBg = (i) => {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      if (luma < 56) return false;
      const dr = r - bgR, dg = g - bgG, db = b - bgB;
      return (dr * dr + dg * dg + db * db) < maxDistSq;
    };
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
    let opaqueCount = 0;
    for (let i = 3; i < d.length; i += 4) { if (d[i] > 20) opaqueCount++; }
    ctx.putImageData(imgData, 0, 0);
    return { canvas: off, coverage: opaqueCount / (dw * dh) };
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
    const breath = Math.sin(time * 3.4) * 0.032;
    let sx = 1 - breath * 0.45, sy = 1 + breath;
    let hopY = 0, tilt = 0, lungeX = 0;
    if (isMoving) { const stride = time * 13.5; hopY = -Math.abs(Math.sin(stride)) * 7.5; tilt = Math.cos(stride) * 0.08; }
    if (attackProg > 0) { const thrust = Math.sin(attackProg * Math.PI); lungeX = thrust * 16; tilt += thrust * 0.18; sx *= 1.07; sy *= 0.94; }
    if (parryActive) tilt = -0.1;
    const w = entry.drawW * scale, h = entry.drawH * scale;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.beginPath(); ctx.ellipse(x, y + 6, w * 0.3, w * 0.11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(x, y + hopY);
    ctx.scale((flipX ? -1 : 1) * sx, sy);
    ctx.translate(lungeX, 0); ctx.rotate(tilt);
    if (hitFlash) ctx.filter = 'brightness(3.0) contrast(1.3)';
    ctx.drawImage(frame, -w / 2, -h + 10, w, h);
    ctx.restore();
    const auraColor = HERO_AURA_COLORS[key] || '#f2d99d';
    ctx.save(); ctx.fillStyle = auraColor;
    for (let i = 0; i < 3; i++) {
      const p = ((time * 0.65 + i * 0.33) % 1);
      ctx.globalAlpha = (1 - p) * 0.65;
      const mx = x + Math.sin(time * 3 + i * 2.1) * (w * 0.24);
      const my = y - 10 - p * (h * 0.72);
      ctx.beginPath(); ctx.arc(mx, my, 2.1 * scale, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return true;
  }

  drawLobbyPreview(canvasEl, heroId, time) {
    const ctx = canvasEl.getContext('2d');
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    this.drawHero(ctx, heroId, canvasEl.width / 2, canvasEl.height - 12, { time, scale: 0.92 });
  }
}
