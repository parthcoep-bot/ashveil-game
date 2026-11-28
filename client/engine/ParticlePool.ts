// ============================================================================
// AETHERIA: SHATTERED SPIRE — 600-OBJECT PRE-ALLOCATED PARTICLE POOL
// ============================================================================

export interface SlashRibbon {
  active: boolean;
  x1: number;
  y1: number;
  cx: number;
  cy: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface Particle {
  active: boolean;
  type: 'spark' | 'blood' | 'dust' | 'ripple' | 'petal' | 'ash' | 'bubble';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  decay: number;
  groundY?: number;
  tailLength?: number;
}

export class ParticlePool {
  private pool: Particle[] = [];
  private slashRibbons: SlashRibbon[] = [];
  public maxParticles: number;
  public maxActiveLimit = 600;

  constructor(maxParticles = 600) {
    this.maxParticles = maxParticles;
    this.maxActiveLimit = maxParticles;
    for (let i = 0; i < maxParticles; i++) {
      this.pool.push({
        active: false,
        type: 'spark',
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 2,
        color: '#ffffff',
        alpha: 1,
        life: 0,
        maxLife: 1,
        decay: 1
      });
    }

    // Pre-allocate 16 slash ribbons
    for (let i = 0; i < 16; i++) {
      this.slashRibbons.push({
        active: false,
        x1: 0, y1: 0, cx: 0, cy: 0, x2: 0, y2: 0,
        color: '#ffffff',
        life: 0, maxLife: 0.18
      });
    }
  }

  public setMaxActive(limit: number) {
    this.maxActiveLimit = Math.min(this.maxParticles, Math.max(50, limit));
  }

  public spawn(
    type: Particle['type'],
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    color: string,
    life = 0.5,
    groundY?: number
  ): Particle | null {
    const limit = Math.min(this.maxParticles, this.maxActiveLimit);
    for (let i = 0; i < limit; i++) {
      const p = this.pool[i];
      if (!p.active) {
        p.active = true;
        p.type = type;
        p.x = x;
        p.y = y;
        p.vx = vx;
        p.vy = vy;
        p.size = size;
        p.color = color;
        p.alpha = 1;
        p.life = life;
        p.maxLife = life;
        p.decay = 1 / life;
        p.groundY = groundY;
        p.tailLength = type === 'spark' ? 6 : 0;
        return p;
      }
    }
    return null;
  }

  public burst(type: Particle['type'], x: number, y: number, color: string, count = 12, speed = 120, life = 0.45, groundY?: number) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = speed * (0.5 + Math.random() * 0.7);
      const vx = Math.cos(angle) * spd;
      const vy = Math.sin(angle) * spd - (type === 'spark' ? 80 : 0);
      const size = type === 'ripple' ? 4 + Math.random() * 6 : 2 + Math.random() * 3;
      this.spawn(type, x, y, vx, vy, size, color, life * (0.7 + Math.random() * 0.6), groundY || (y + 14));
    }
  }

  public spawnSlashRibbon(x: number, y: number, angle: number, radius = 45, color = '#38bdf8') {
    for (const r of this.slashRibbons) {
      if (!r.active) {
        r.active = true;
        r.life = 0.18; // 180ms fade
        r.maxLife = 0.18;
        r.color = color;
        const startAng = angle - 0.6;
        const midAng = angle;
        const endAng = angle + 0.6;
        r.x1 = x + Math.cos(startAng) * radius;
        r.y1 = y + Math.sin(startAng) * radius;
        r.cx = x + Math.cos(midAng) * (radius * 1.35);
        r.cy = y + Math.sin(midAng) * (radius * 1.35);
        r.x2 = x + Math.cos(endAng) * radius;
        r.y2 = y + Math.sin(endAng) * radius;
        break;
      }
    }
  }

  public update(dt: number) {
    // 1. Update Particles
    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.pool[i];
      if (!p.active) continue;

      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }

      // Physics-bouncing sparks
      if (p.type === 'spark') {
        p.vy += 520 * dt; // vertical gravity
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.groundY !== undefined && p.y >= p.groundY) {
          p.y = p.groundY;
          p.vy = -p.vy * 0.45; // bounce
          p.vx *= 0.82; // friction along stone
        }
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      p.alpha = Math.max(0, p.life / p.maxLife);

      if (p.type === 'ripple') {
        p.size += dt * 25;
      } else if (p.type === 'blood') {
        p.vx *= 0.88;
        p.vy += 80 * dt;
      }
    }

    // 2. Update Slash Ribbons
    for (const r of this.slashRibbons) {
      if (!r.active) continue;
      r.life -= dt;
      if (r.life <= 0) {
        r.active = false;
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D) {
    // 1. Render Tapered Slash Ribbons
    for (const r of this.slashRibbons) {
      if (!r.active) continue;
      const progress = 1 - r.life / r.maxLife; // 0..1
      const alpha = 1 - progress;

      ctx.save();
      ctx.lineCap = 'round';

      // Layer 1: Outer Elemental Glow (14px -> 2px)
      ctx.globalAlpha = alpha * 0.75;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = Math.max(1, 14 * (1 - progress));
      ctx.beginPath();
      ctx.moveTo(r.x1, r.y1);
      ctx.quadraticCurveTo(r.cx, r.cy, r.x2, r.y2);
      ctx.stroke();

      // Layer 2: Razor-Sharp Pure White Inner Core (4px -> 1px)
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1, 4 * (1 - progress));
      ctx.stroke();

      ctx.restore();
    }

    // 2. Render Particles & Bouncing Sparks
    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.pool[i];
      if (!p.active) continue;

      ctx.save();
      ctx.globalAlpha = p.alpha;
      if (p.type === 'ripple') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.type === 'spark') {
        // Glowing spark with trail
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        if (p.tailLength && (p.vx !== 0 || p.vy !== 0)) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
      ctx.restore();
    }
  }
}
