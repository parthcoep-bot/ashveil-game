/**
 * ============================================================================
 * AETHERIA: SHATTERED SPIRE — MICRO-PIXEL CONVERTER & PIXEL-MOTION ENGINE
 * ============================================================================
 */

export class MicroPixelSpriteEngine {
  constructor(options = {}) {
    this.pixelW = options.pixelW || 48;
    this.pixelH = options.pixelH || 56;
    this.sprites = new Map();
    this.pixelMotes = [];
  }

  registerFromSource(id, source, { drawW = 84, drawH = 98, isBoss = false } = {}) {
    if (!source) return false;
    const pw = isBoss ? 72 : this.pixelW;
    const ph = isBoss ? 80 : this.pixelH;
    const grid = this.extractMicroPixels(source, pw, ph);
    if (!grid || grid.pixels.length < 20) return false;

    const idleFrames = [];
    for (let f = 0; f < 4; f++) idleFrames.push(this.bakePixelFrame(grid, pw, ph, 'idle', f / 4));
    const walkFrames = [];
    for (let f = 0; f < 8; f++) walkFrames.push(this.bakePixelFrame(grid, pw, ph, 'walk', f / 8));
    const attackFrames = [];
    for (let f = 0; f < 4; f++) attackFrames.push(this.bakePixelFrame(grid, pw, ph, 'attack', f / 4));

    this.sprites.set(id, { idle: idleFrames, walk: walkFrames, attack: attackFrames, drawW, drawH, accentColor: grid.accentColor });
    return true;
  }

  extractMicroPixels(source, pw, ph) {
    const tmp = document.createElement('canvas');
    tmp.width = pw; tmp.height = ph;
    const tctx = tmp.getContext('2d', { willReadFrequently: true });
    tctx.imageSmoothingEnabled = false;
    const sw = source.naturalWidth || source.width, sh = source.naturalHeight || source.height;
    if (!sw || !sh) return null;
    const pad = 3, scale = Math.min((pw - pad * 2) / sw, (ph - pad * 2) / sh);
    const dw = Math.max(1, Math.round(sw * scale)), dh = Math.max(1, Math.round(sh * scale));
    const ox = Math.floor((pw - dw) / 2), oy = ph - pad - dh;
    tctx.drawImage(source, 0, 0, sw, sh, ox, oy, dw, dh);
    const data = tctx.getImageData(0, 0, pw, ph).data;

    let minX = pw, maxX = 0, minY = ph, maxY = 0;
    for (let y = 0; y < ph; y++) {
      for (let x = 0; x < pw; x++) {
        if (data[(y * pw + x) * 4 + 3] > 90) {
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX <= minX || maxY <= minY) return null;

    const bw = maxX - minX + 1, bh = maxY - minY + 1, centerX = minX + bw * 0.5;
    const pixels = [];
    let bestSat = 0, accentColor = '#cfa95e';

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const idx = (y * pw + x) * 4, a = data[idx + 3];
        if (a < 95) continue;
        const r = Math.min(255, Math.round(data[idx] / 12) * 12);
        const g = Math.min(255, Math.round(data[idx + 1] / 12) * 12);
        const b = Math.min(255, Math.round(data[idx + 2] / 12) * 12);
        const ny = (y - minY) / bh, nx = (x - minX) / bw;
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        if (sat > bestSat && luma > 90) { bestSat = sat; accentColor = `rgb(${r},${g},${b})`; }
        let zone = 'torso';
        if (sat > 85 && luma > 125 && (nx < 0.26 || nx > 0.74)) zone = 'weapon';
        else if (ny < 0.27) zone = 'head';
        else if (ny > 0.64) zone = x < centerX ? 'legL' : 'legR';
        else if (nx < 0.28 && ny >= 0.24 && ny <= 0.72) zone = 'cape';
        pixels.push({ x, y, nx, ny, r, g, b, a: 255, zone });
      }
    }
    return { pixels, minX, maxX, minY, maxY, bw, bh, accentColor };
  }

  bakePixelFrame(grid, pw, ph, mode, phase) {
    const off = document.createElement('canvas');
    off.width = pw; off.height = ph;
    const ctx = off.getContext('2d'), out = ctx.createImageData(pw, ph), dst = out.data;
    const tau = phase * Math.PI * 2, sinT = Math.sin(tau), cosT = Math.cos(tau);

    for (const px of grid.pixels) {
      let dx = 0, dy = 0, brightBoost = 0;
      if (mode === 'idle') {
        if (px.zone === 'head') dy = sinT > 0.35 ? 1 : 0;
        else if (px.zone === 'torso') dy = (px.ny < 0.45 && sinT > 0.45) ? 1 : 0;
        else if (px.zone === 'cape') { dx = Math.round(Math.sin(tau + px.ny * 5) * 1.1); dy = Math.round(Math.cos(tau + px.nx * 4) * 0.6); }
        else if (px.zone === 'weapon') { dy = Math.round(sinT * 0.8); brightBoost = sinT > 0.5 ? 24 : 0; }
      } else if (mode === 'walk') {
        const stepBounce = -Math.round(Math.abs(sinT) * 1.4);
        if (px.zone === 'legL') { const lf = (px.ny - 0.64) / 0.36; dx = Math.round(sinT * 3.2 * lf); dy = Math.round(Math.min(0, -cosT) * 2.2 * lf); }
        else if (px.zone === 'legR') { const lf = (px.ny - 0.64) / 0.36; dx = Math.round(-sinT * 3.2 * lf); dy = Math.round(Math.min(0, cosT) * 2.2 * lf); }
        else if (px.zone === 'cape') { dx = Math.round(-1.5 + Math.sin(tau * 2 + px.ny * 6) * 1.6); dy = stepBounce + Math.round(Math.cos(tau + px.ny * 5) * 0.8); }
        else if (px.zone === 'head') { dx = 1; dy = stepBounce; }
        else if (px.zone === 'weapon') { dx = Math.round(sinT * 1.5); dy = stepBounce + Math.round(cosT * 1.0); brightBoost = 14; }
        else { dx = px.ny < 0.48 ? 1 : 0; dy = stepBounce; }
      } else if (mode === 'attack') {
        const thrust = Math.sin(phase * Math.PI);
        if (px.zone === 'weapon') { dx = Math.round(thrust * 5); dy = Math.round(-thrust * 2); brightBoost = Math.round(thrust * 65); }
        else if (px.zone === 'torso' || px.zone === 'head') dx = Math.round(thrust * 2.5);
        else if (px.zone === 'cape') dx = Math.round(-thrust * 2.5);
      }
      const tx = px.x + dx, ty = px.y + dy;
      if (tx < 0 || tx >= pw || ty < 0 || ty >= ph) continue;
      const di = (ty * pw + tx) * 4;
      dst[di] = Math.min(255, px.r + brightBoost); dst[di + 1] = Math.min(255, px.g + brightBoost);
      dst[di + 2] = Math.min(255, px.b + brightBoost); dst[di + 3] = px.a;
    }
    ctx.putImageData(out, 0, 0);
    return off;
  }

  emitPixelMote(x, y, color) {
    if (this.pixelMotes.length > 80) return;
    this.pixelMotes.push({
      x: x + (Math.random() - 0.5) * 18, y: y - 8 - Math.random() * 24,
      vx: (Math.random() - 0.5) * 28, vy: -12 - Math.random() * 24,
      size: Math.random() > 0.5 ? 3 : 2, color, life: 0.35 + Math.random() * 0.25, maxLife: 0.6
    });
  }

  updateMotes(dt) {
    for (let i = this.pixelMotes.length - 1; i >= 0; i--) {
      const m = this.pixelMotes[i];
      m.x += m.vx * dt; m.y += m.vy * dt; m.life -= dt;
      if (m.life <= 0) this.pixelMotes.splice(i, 1);
    }
  }

  drawMotes(ctx) {
    for (const m of this.pixelMotes) {
      ctx.globalAlpha = Math.max(0, m.life / m.maxLife);
      ctx.fillStyle = m.color;
      ctx.fillRect(Math.round(m.x), Math.round(m.y), m.size, m.size);
    }
    ctx.globalAlpha = 1;
  }

  has(id) { return this.sprites.has(id); }

  draw(ctx, id, x, y, opts = {}) {
    const entry = this.sprites.get(id);
    if (!entry) return false;
    const { time = performance.now() / 1000, isMoving = false, isAttacking = false, attackProg = 0, flipX = false, hitFlash = false, scale = 1 } = opts;
    let frame;
    if (isAttacking) frame = entry.attack[Math.min(entry.attack.length - 1, Math.floor(attackProg * entry.attack.length))];
    else if (isMoving) { frame = entry.walk[Math.floor(time * 12) % entry.walk.length]; if (Math.random() < 0.22) this.emitPixelMote(x, y, entry.accentColor); }
    else frame = entry.idle[Math.floor(time * 4.5) % entry.idle.length];

    const w = Math.round(entry.drawW * scale), h = Math.round(entry.drawH * scale);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y + 5), w * 0.28, w * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(x), Math.round(y));
    if (flipX) ctx.scale(-1, 1);
    if (hitFlash) ctx.filter = 'brightness(3.0) contrast(1.4)';
    ctx.drawImage(frame, Math.round(-w / 2), Math.round(-h + 8), w, h);
    ctx.restore();
    return true;
  }
}
