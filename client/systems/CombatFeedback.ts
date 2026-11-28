// ============================================================================
// AETHERIA: SHATTERED SPIRE — COMBAT FEEDBACK & CHROMATIC IMPACT ENGINE
// ============================================================================

import { CameraController } from '../engine/CameraController';

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  size: number;
  alpha: number;
  life: number;
  vy: number;
}

export class CombatFeedback {
  private static instance: CombatFeedback | null = null;
  public hitstopTimer = 0;
  public chromaticPulse = 0;
  public chromaticOffset = 0;
  public vignettePulse = 0;
  public shockwave = { active: false, x: 0, y: 0, radius: 20, maxRadius: 260, progress: 0 };
  public floatingTexts: FloatingText[] = [];

  // Style Rank (D, C, B, A, S, SS)
  public styleScore = 0;
  public styleRank: 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' = 'D';

  public static getInstance(): CombatFeedback {
    if (!CombatFeedback.instance) CombatFeedback.instance = new CombatFeedback();
    return CombatFeedback.instance;
  }

  public update(dt: number) {
    // 1. Hitstop countdown
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
    }

    // 2. Chromatic RGB split pulse
    if (this.chromaticPulse > 0) {
      this.chromaticPulse = Math.max(0, this.chromaticPulse - dt * 3.5);
    }

    // 3. Vignette pulse
    if (this.vignettePulse > 0) {
      this.vignettePulse = Math.max(0, this.vignettePulse - dt * 2.8);
    }

    // 4. Radial shockwave expansion
    if (this.shockwave.active) {
      this.shockwave.progress += dt * 2.5;
      this.shockwave.radius = 20 + this.shockwave.progress * (this.shockwave.maxRadius - 20);
      if (this.shockwave.progress >= 1.0) {
        this.shockwave.active = false;
      }
    }

    // 5. Floating text updates
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      ft.alpha = Math.max(0, ft.life / 0.8);
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }

    // 6. Style rank decay
    this.styleScore = Math.max(0, this.styleScore - dt * 5);
    this.updateStyleRank();
  }

  public triggerPerfectParry(camera: CameraController, x: number, y: number) {
    this.hitstopTimer = 0.09; // 90ms hitstop
    this.chromaticPulse = 1.0;
    this.chromaticOffset = 3.5; // 3.5px horizontal R/B offset
    camera.triggerParryZoom(1.07, 120);
    camera.addShake(0.6);
    this.addStyleScore(20);
    this.addFloatingText(x, y - 20, 'PARRY!', '#fde047', 16);
  }

  public triggerBrutalExecution(camera: CameraController, x: number, y: number) {
    this.hitstopTimer = 0.12; // 120ms hitstop
    this.vignettePulse = 1.0;
    camera.triggerParryZoom(1.10, 160);
    camera.addShake(0.85);
    this.addStyleScore(50);
    this.addFloatingText(x, y - 24, 'EXECUTION!', '#ef4444', 20);
  }

  public triggerLinkArt(camera: CameraController, x: number, y: number, name: string) {
    this.hitstopTimer = 0.13; // 130ms hitstop
    this.chromaticPulse = 1.0;
    this.chromaticOffset = 4.0; // 4px RGB split
    this.shockwave = { active: true, x, y, radius: 20, maxRadius: 260, progress: 0 };
    camera.addShake(1.1);
    this.addStyleScore(60);
    this.addFloatingText(x, y - 30, name, '#c084fc', 22);
  }

  public addFloatingText(x: number, y: number, text: string, color = '#ffffff', size = 14) {
    this.floatingTexts.push({
      id: Math.random().toString(),
      x: x + (Math.random() - 0.5) * 16,
      y,
      text,
      color,
      size,
      alpha: 1.0,
      life: 0.8,
      vy: -55
    });
  }

  private addStyleScore(amount: number) {
    this.styleScore += amount;
    this.updateStyleRank();
  }

  private updateStyleRank() {
    if (this.styleScore >= 180) this.styleRank = 'SS';
    else if (this.styleScore >= 130) this.styleRank = 'S';
    else if (this.styleScore >= 90) this.styleRank = 'A';
    else if (this.styleScore >= 55) this.styleRank = 'B';
    else if (this.styleScore >= 25) this.styleRank = 'C';
    else this.styleRank = 'D';
  }

  public renderScreenEffects(ctx: CanvasRenderingContext2D, w: number, h: number) {
    // 1. Shockwave Ring
    if (this.shockwave.active) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, ' + (1 - this.shockwave.progress) * 0.8 + ')';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(this.shockwave.x, this.shockwave.y, this.shockwave.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Chromatic RGB split pulse on screen
    if (this.chromaticPulse > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = this.chromaticPulse * 0.35;
      // Red shift
      ctx.fillStyle = '#ff0033';
      ctx.fillRect(-this.chromaticOffset, 0, w, h);
      // Cyan shift
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(this.chromaticOffset, 0, w, h);
      ctx.restore();
    }

    // 3. Execution Crimson-Gold Vignette
    if (this.vignettePulse > 0.05) {
      ctx.save();
      const grad = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.85);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(1, `rgba(185, 28, 28, ${this.vignettePulse * 0.45})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  public renderFloatingTexts(ctx: CanvasRenderingContext2D) {
    for (const ft of this.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = ft.alpha;
      ctx.font = `bold ${ft.size}px 'Cinzel', serif`;
      ctx.textAlign = 'center';
      // Outline
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.strokeText(ft.text, ft.x, ft.y);
      // Text
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }
}
