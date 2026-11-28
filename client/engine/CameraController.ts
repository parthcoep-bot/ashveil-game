// ============================================================================
// AETHERIA: SHATTERED SPIRE — CAMERA CONTROLLER
// ============================================================================

export class CameraController {
  public x = 0;
  public y = 0;
  public targetX = 0;
  public targetY = 0;
  public zoom = 1.0;
  public targetZoom = 1.0;

  // Spring & Aim Lookahead
  public springSpeed = 8.5;
  public lookaheadDist = 55;

  // Boss Coliseum Framing Bias (25%) & Locked Target Bias
  public bossTarget: { x: number; y: number } | null = null;
  public lockedTarget: { x: number; y: number } | null = null;

  // Screen Shake & Accessibility
  public shakeIntensity = 0;
  public shakeDecay = 7.5;
  public screenShakeScale = 1.0; // 0..1 scale configurable via accessibility settings
  private shakeOffsetX = 0;
  private shakeOffsetY = 0;

  // Cutscene Letterbox Pan
  public isPanning = false;
  public panDuration = 0;
  public panTimer = 0;

  public update(dt: number, focusX: number, focusY: number, aimAngle: number, viewportW: number, viewportH: number) {
    // 1. Aim lookahead
    const lookX = Math.cos(aimAngle) * this.lookaheadDist;
    const lookY = Math.sin(aimAngle) * this.lookaheadDist;

    if (!this.isPanning) {
      let desiredX = focusX + lookX;
      let desiredY = focusY + lookY;
      // Bias 50% toward locked target if locked on, or 25% towards boss
      if (this.lockedTarget) {
        desiredX = focusX * 0.5 + this.lockedTarget.x * 0.5;
        desiredY = focusY * 0.5 + this.lockedTarget.y * 0.5;
      } else if (this.bossTarget) {
        desiredX = desiredX * 0.75 + this.bossTarget.x * 0.25;
        desiredY = desiredY * 0.75 + this.bossTarget.y * 0.25;
      }
      this.targetX = desiredX - viewportW / (2 * this.zoom);
      this.targetY = desiredY - viewportH / (2 * this.zoom);
    }

    // 2. Spring damping
    const factor = Math.min(1, dt * this.springSpeed);
    this.x += (this.targetX - this.x) * factor;
    this.y += (this.targetY - this.y) * factor;
    this.zoom += (this.targetZoom - this.zoom) * factor;

    // 3. Screen shake (scaled by accessibility slider)
    if (this.shakeIntensity > 0) {
      this.shakeIntensity = Math.max(0, this.shakeIntensity - this.shakeDecay * dt);
      const shakeAmt = this.shakeIntensity * 12 * this.screenShakeScale;
      this.shakeOffsetX = (Math.random() - 0.5) * 2 * shakeAmt;
      this.shakeOffsetY = (Math.random() - 0.5) * 2 * shakeAmt;
    } else {
      this.shakeOffsetX = 0;
      this.shakeOffsetY = 0;
    }

    // 4. Cutscene pan timer
    if (this.isPanning) {
      this.panTimer -= dt;
      if (this.panTimer <= 0) {
        this.isPanning = false;
      }
    }
  }

  public addShake(intensity: number) {
    this.shakeIntensity = Math.min(1.5, this.shakeIntensity + intensity);
  }

  public addRecoil(angle: number, impulse = 6) {
    this.shakeOffsetX -= Math.cos(angle) * impulse;
    this.shakeOffsetY -= Math.sin(angle) * impulse;
  }

  public triggerParryZoom(zoom = 1.12, durationMs = 120) {
    this.targetZoom = zoom;
    setTimeout(() => {
      this.targetZoom = 1.0;
    }, durationMs);
  }

  public panTo(targetX: number, targetY: number, durationSec = 2.0) {
    this.isPanning = true;
    this.targetX = targetX;
    this.targetY = targetY;
    this.panDuration = durationSec;
    this.panTimer = durationSec;
  }

  public applyTransform(ctx: CanvasRenderingContext2D) {
    ctx.translate(Math.round(-this.x + this.shakeOffsetX), Math.round(-this.y + this.shakeOffsetY));
    ctx.scale(this.zoom, this.zoom);
  }
}
