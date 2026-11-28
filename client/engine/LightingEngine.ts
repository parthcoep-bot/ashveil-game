// ============================================================================
// AETHERIA: SHATTERED SPIRE — HALF-RES DYNAMIC LIGHTING & GOD RAYS ENGINE
// ============================================================================

export interface LightSource {
  x: number;
  y: number;
  radius: number;
  color?: string;
  intensity: number;
  flickerSpeed?: number;
  isSkillLight?: boolean;
}

export interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export class LightingEngine {
  private lightCanvas: HTMLCanvasElement;
  private lightCtx: CanvasRenderingContext2D;
  private flickerTimer = 0;
  private dustMotes: DustMote[] = [];
  public godRaysEnabled = true;
  public isBloodMoonActive = false;

  constructor() {
    this.lightCanvas = document.createElement('canvas');
    this.lightCanvas.width = 640;
    this.lightCanvas.height = 360;
    this.lightCtx = this.lightCanvas.getContext('2d')!;

    // Pre-allocate 30 floating dust motes
    for (let i = 0; i < 30; i++) {
      this.dustMotes.push({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        vx: (Math.random() - 0.5) * 15,
        vy: -8 - Math.random() * 14,
        size: 1.5 + Math.random() * 1.5,
        alpha: 0.3 + Math.random() * 0.4
      });
    }
  }

  public update(dt: number, viewportW: number, viewportH: number) {
    this.flickerTimer += dt;

    // Update dust motes
    for (const m of this.dustMotes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -10) m.y = viewportH + 10;
      if (m.x < -10) m.x = viewportW + 10;
      if (m.x > viewportW + 10) m.x = -10;
    }
  }

  public renderLights(
    mainCtx: CanvasRenderingContext2D,
    cameraX: number,
    cameraY: number,
    viewportW: number,
    viewportH: number,
    lights: LightSource[],
    ambientDarkness = 0.72,
    realmId = 'verdant_reach'
  ) {
    const targetW = Math.max(320, Math.ceil(viewportW / 2));
    const targetH = Math.max(180, Math.ceil(viewportH / 2));

    if (this.lightCanvas.width !== targetW || this.lightCanvas.height !== targetH) {
      this.lightCanvas.width = targetW;
      this.lightCanvas.height = targetH;
    }

    const ctx = this.lightCtx;
    const scale = targetW / viewportW;

    // Dynamic 12-minute Day/Dusk/Night atmosphere cycle + Blood Moon
    const cycleProgress = (Date.now() / 1000 % 720) / 720;
    let computedDarkness = ambientDarkness;
    let atmosphereTint = 'rgba(0, 0, 0, 0)';
    let isMidnight = false;

    if (this.isBloodMoonActive) {
      computedDarkness = 0.86;
      atmosphereTint = 'rgba(185, 28, 28, 0.22)';
      isMidnight = true;
    } else if (cycleProgress < 0.25) {
      // Dawn: warm golden shimmer
      computedDarkness = 0.58;
      atmosphereTint = 'rgba(251, 191, 36, 0.08)';
    } else if (cycleProgress < 0.50) {
      // Day: clear visibility
      computedDarkness = 0.52;
      atmosphereTint = 'rgba(255, 255, 255, 0.02)';
    } else if (cycleProgress < 0.75) {
      // Dusk: amber-violet gothic haze
      computedDarkness = 0.74;
      atmosphereTint = 'rgba(192, 132, 252, 0.12)';
    } else {
      // Midnight: deep indigo shadows (lanterns boost radius by 1.25x)
      computedDarkness = 0.84;
      atmosphereTint = 'rgba(30, 58, 138, 0.18)';
      isMidnight = true;
    }

    // 1. Fill with ambient darkness
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(5, 7, 14, ${computedDarkness})`;
    ctx.fillRect(0, 0, targetW, targetH);

    // 2. Carve out light sources with 'destination-out'
    ctx.globalCompositeOperation = 'destination-out';

    for (const light of lights) {
      const lx = (light.x - cameraX) * scale;
      const ly = (light.y - cameraY) * scale;

      // Organic dual-sine flame flicker
      const t = this.flickerTimer * (light.flickerSpeed || 1);
      const flicker = (Math.sin(t * 7.3) * 0.5 + Math.sin(t * 13.1) * 0.5) * 0.09;
      const radiusMult = isMidnight ? 1.25 : 1.0;
      const rad = Math.max(12, light.radius * radiusMult * (1 + flicker) * scale);

      // 2-Stage Light Pool: Warm bright core + Soft outer penumbra
      const grad = ctx.createRadialGradient(lx, ly, 0, lx, ly, rad);
      grad.addColorStop(0, `rgba(0, 0, 0, ${light.intensity})`);
      grad.addColorStop(0.35, `rgba(0, 0, 0, ${light.intensity * 0.75})`);
      grad.addColorStop(0.7, `rgba(0, 0, 0, ${light.intensity * 0.3})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(lx, ly, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Blend lighting buffer onto main game canvas
    mainCtx.save();
    mainCtx.setTransform(1, 0, 0, 1, 0, 0); // draw in screen space
    mainCtx.globalCompositeOperation = 'multiply';
    mainCtx.drawImage(this.lightCanvas, 0, 0, viewportW, viewportH);

    // 4. Volumetric Cathedral God Rays (screen / lighter blend)
    if (this.godRaysEnabled) {
      this.renderGodRays(mainCtx, viewportW, viewportH, realmId);
    }

    // 5. Ambient Vignette
    const vigGrad = mainCtx.createRadialGradient(
      viewportW / 2, viewportH / 2, viewportH * 0.4,
      viewportW / 2, viewportH / 2, viewportH * 0.88
    );
    vigGrad.addColorStop(0, 'rgba(0,0,0,0)');
    vigGrad.addColorStop(1, 'rgba(0,0,0,0.58)');
    mainCtx.globalCompositeOperation = 'source-over';
    mainCtx.fillStyle = vigGrad;
    mainCtx.fillRect(0, 0, viewportW, viewportH);

    // 6. Global Atmospheric Tint Overlay (Day/Dusk/Midnight & Blood Moon)
    if (atmosphereTint !== 'rgba(0, 0, 0, 0)') {
      mainCtx.globalCompositeOperation = this.isBloodMoonActive ? 'source-over' : 'screen';
      mainCtx.fillStyle = atmosphereTint;
      mainCtx.fillRect(0, 0, viewportW, viewportH);
    }

    mainCtx.restore();
  }

  private renderGodRays(ctx: CanvasRenderingContext2D, w: number, h: number, realmId: string) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // Color based on realm
    let rayColor = 'rgba(242, 217, 157, '; // Warm gold (Verdant / Spire)
    if (realmId === 'whispering_canopy' || realmId === 'dread_frost') {
      rayColor = 'rgba(186, 230, 253, '; // Pale moonlit blue
    } else if (realmId === 'ignis_core') {
      rayColor = 'rgba(251, 146, 60, '; // Ember orange
    }

    // 4 soft diagonal light shafts (angle: 22deg, slowly drifting)
    const drift = Math.sin(this.flickerTimer * 0.25) * 40;
    const rayWidth = 110;

    for (let i = 0; i < 4; i++) {
      const startX = -100 + i * (w / 3) + drift;
      const alpha = 0.05 + Math.sin(this.flickerTimer * 0.5 + i) * 0.02;

      const grad = ctx.createLinearGradient(startX, 0, startX + 240, h);
      grad.addColorStop(0, rayColor + `${alpha * 1.5})`);
      grad.addColorStop(0.5, rayColor + `${alpha})`);
      grad.addColorStop(1, rayColor + '0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      ctx.lineTo(startX + rayWidth, 0);
      ctx.lineTo(startX + rayWidth + 280, h);
      ctx.lineTo(startX + 280, h);
      ctx.closePath();
      ctx.fill();
    }

    // Floating golden dust motes
    ctx.fillStyle = '#fde047';
    for (const m of this.dustMotes) {
      ctx.globalAlpha = m.alpha * 0.55;
      ctx.fillRect(m.x, m.y, m.size, m.size);
    }

    ctx.restore();
  }
}
