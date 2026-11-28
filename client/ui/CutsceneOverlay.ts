// ============================================================================
// AETHERIA: SHATTERED SPIRE — SAKUGA LINK ART CUT-IN & BOSS CUTSCENE OVERLAY
// ============================================================================

export class CutsceneOverlay {
  private container: HTMLElement;
  public isCutsceneActive = false;
  private linkArtTimer = 0;

  constructor(containerId = 'cutsceneOverlayRoot') {
    let el = document.getElementById(containerId);
    if (!el) {
      el = document.createElement('div');
      el.id = containerId;
      el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9980;';
      document.body.appendChild(el);
    }
    this.container = el;
  }

  /**
   * 1.35s Split-Screen Sakuga Link Art Cut-In with Animated Radial Anime Speedlines
   */
  public triggerSakugaLinkArt(heroA: string, heroB: string, linkArtName: string, onComplete?: () => void) {
    this.container.innerHTML = `
      <div id="sakugaCutIn" style="position:fixed;inset:0;background:rgba(5,7,14,0.7);display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;animation:sakugaZoom 0.25s ease-out;">
        <!-- Animated Radial Anime Speedlines Canvas -->
        <canvas id="speedlinesCanvas" width="800" height="400" style="position:absolute;inset:0;width:100%;height:100%;opacity:0.35;pointer-events:none;"></canvas>

        <!-- Split Screen Hero Diagonal Panes -->
        <div style="display:flex;width:100%;height:55%;position:relative;align-items:center;justify-content:center;gap:40px;">
          <!-- Hero A Left Diagonal -->
          <div style="flex:1;background:linear-gradient(135deg, rgba(30,41,59,0.9), rgba(15,23,42,0.95));transform:skewX(-16deg);border-top:3px solid #00f0ff;border-bottom:3px solid #00f0ff;box-shadow:0 0 35px rgba(0,240,255,0.4);display:flex;align-items:center;justify-content:center;height:85%;">
            <div style="transform:skewX(16deg);font-family:'Pirata One';font-size:38px;color:#00f0ff;letter-spacing:3px;">${heroA.toUpperCase()}</div>
          </div>

          <!-- Resonance Clash Center Spark -->
          <div style="font-size:48px;z-index:10;text-shadow:0 0 25px #fde047;">⚡</div>

          <!-- Hero B Right Diagonal -->
          <div style="flex:1;background:linear-gradient(135deg, rgba(30,41,59,0.9), rgba(15,23,42,0.95));transform:skewX(-16deg);border-top:3px solid #f97316;border-bottom:3px solid #f97316;box-shadow:0 0 35px rgba(249,115,22,0.4);display:flex;align-items:center;justify-content:center;height:85%;">
            <div style="transform:skewX(16deg);font-family:'Pirata One';font-size:38px;color:#f97316;letter-spacing:3px;">${heroB.toUpperCase()}</div>
          </div>
        </div>

        <!-- Metallic Gold Sheen Banner -->
        <div style="margin-top:24px;position:relative;overflow:hidden;padding:8px 36px;">
          <h1 style="font-family:'Pirata One';font-size:46px;color:#fde047;letter-spacing:4px;margin:0;text-shadow:0 0 20px rgba(253,224,71,0.8);background:linear-gradient(90deg, #ca8a04 0%, #fef08a 50%, #ca8a04 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">
            ${linkArtName.toUpperCase()}
          </h1>
        </div>
      </div>
    `;

    // Draw animated radial speedlines
    const cvs = document.getElementById('speedlinesCanvas') as HTMLCanvasElement;
    if (cvs) {
      cvs.width = window.innerWidth;
      cvs.height = window.innerHeight;
      const ctx = cvs.getContext('2d')!;
      const cx = cvs.width / 2;
      const cy = cvs.height / 2;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      for (let i = 0; i < 60; i++) {
        const ang = Math.random() * Math.PI * 2;
        const innerRad = 80 + Math.random() * 60;
        const outerRad = Math.max(cx, cy) * 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * innerRad, cy + Math.sin(ang) * innerRad);
        ctx.lineTo(cx + Math.cos(ang) * outerRad, cy + Math.sin(ang) * outerRad);
        ctx.stroke();
      }
    }

    // Auto-dismiss after 1.35s
    setTimeout(() => {
      const el = document.getElementById('sakugaCutIn');
      if (el) {
        el.style.opacity = '0';
        el.style.transition = 'opacity 0.25s ease-out';
        setTimeout(() => {
          this.container.innerHTML = '';
          if (onComplete) onComplete();
        }, 250);
      }
    }, 1350);
  }

  /**
   * Skippable Letterbox Boss Cutscene Banner
   */
  public showBossIntroduction(bossName: string, bossTitle: string, onSkip?: () => void) {
    this.isCutsceneActive = true;
    this.container.innerHTML = `
      <div id="bossLetterbox" style="position:fixed;inset:0;display:flex;flex-direction:column;justify-content:space-between;pointer-events:auto;z-index:9985;font-family:'Cinzel',serif;">
        <!-- Top Letterbox Bar -->
        <div style="background:#000;height:70px;width:100%;display:flex;align-items:center;justify-content:space-between;padding:0 30px;">
          <span style="font-size:12px;color:#c8a45d;letter-spacing:2px;">REALM WARDEN ENCOUNTER</span>
          <button id="btnSkipCutscene" style="background:#1e293b;border:1px solid #475569;color:#fff;padding:6px 14px;cursor:pointer;font-family:'Cinzel';font-size:11px;">SKIP [SPACE / ESC]</button>
        </div>

        <!-- Center Boss Title Card -->
        <div style="text-align:center;animation:fadeInSlide 0.5s ease-out;">
          <h1 style="font-family:'Pirata One';font-size:52px;color:#fde047;letter-spacing:4px;margin:0;text-shadow:0 0 25px rgba(253,224,71,0.5);">${bossName}</h1>
          <div style="font-size:16px;color:#cbd5e1;letter-spacing:2px;margin-top:6px;">— ${bossTitle.toUpperCase()} —</div>
        </div>

        <!-- Bottom Letterbox Bar -->
        <div style="background:#000;height:70px;width:100%;"></div>
      </div>
    `;

    const skip = () => {
      this.isCutsceneActive = false;
      this.container.innerHTML = '';
      if (onSkip) onSkip();
    };

    document.getElementById('btnSkipCutscene')!.onclick = skip;
    const keyListener = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'Escape') {
        window.removeEventListener('keydown', keyListener);
        skip();
      }
    };
    window.addEventListener('keydown', keyListener);

    // Auto-dismiss after 3.5s if not skipped
    setTimeout(() => {
      if (this.isCutsceneActive) skip();
    }, 3500);
  }
}
