// ============================================================================
// AETHERIA: SHATTERED SPIRE — SKIPPABLE TUTORIAL & PAUSE / SETTINGS MODAL
// ============================================================================

import { InputManager } from '../engine/InputManager';
import { AudioManager } from '../engine/AudioManager';

export class TutorialAndPauseModal {
  private container: HTMLElement;
  public isOpen = false;
  public qualityPreset: 'Ultra HD' | 'High' | 'Balanced' | 'Performance' = 'High';
  public onQualityChanged?: (preset: 'Ultra HD' | 'High' | 'Balanced' | 'Performance') => void;
  public onScreenShakeChanged?: (scale: number) => void;
  public onColorblindToggled?: (enabled: boolean) => void;
  public onTogglePhotoMode?: () => void;
  public screenShakeScale = 1.0;
  public colorblindEnabled = false;

  constructor(containerId = 'tutorialPauseOverlay') {
    let el = document.getElementById(containerId);
    if (!el) {
      el = document.createElement('div');
      el.id = containerId;
      document.body.appendChild(el);
    }
    this.container = el;
  }

  public showTutorial(onComplete: () => void) {
    this.isOpen = true;
    this.container.innerHTML = `
      <div style="position:fixed;inset:0;background:rgba(5,7,14,0.94);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;z-index:9999;font-family:'Cinzel',serif;color:#f1f5f9;padding:24px;">
        <div style="width:90vw;max-width:680px;background:#0c0f18;border:1px solid #c8a45d;border-radius:4px;box-shadow:0 0 50px rgba(200,164,93,0.3);padding:32px;text-align:center;">
          <h2 style="font-family:'Pirata One';font-size:36px;color:#c8a45d;margin:0 0 8px;">PILGRIM'S COMBAT COVENANT</h2>
          <p style="font-family:'Crimson Pro';font-size:16px;color:#cbd5e1;line-height:1.5;margin-bottom:24px;">
            Aetheria's combat demands discipline and timing. Master the two core pillars of survival:
          </p>

          <div style="display:grid;grid-template-columns:repeat(2, 1fr);gap:16px;text-align:left;margin-bottom:28px;">
            <div style="background:#070a10;border:1px solid #eab308;padding:16px;border-radius:3px;">
              <div style="color:#fde047;font-weight:bold;font-size:14px;margin-bottom:4px;">1. AMBER DEFLECT (PARRY)</div>
              <div style="font-family:'Crimson Pro';font-size:13px;color:#94a3b8;line-height:1.4;">
                When an enemy or Warden flashes <strong>AMBER</strong>, press <strong>RMB [PARRY]</strong> right as the strike lands. Parrying shatters enemy poise and rewards a 2.8x critical Riposte.
              </div>
            </div>

            <div style="background:#070a10;border:1px solid #dc2626;padding:16px;border-radius:3px;">
              <div style="color:#ef4444;font-weight:bold;font-size:14px;margin-bottom:4px;">2. CRIMSON DODGE (ROLL)</div>
              <div style="font-family:'Crimson Pro';font-size:13px;color:#94a3b8;line-height:1.4;">
                When an enemy flashes <strong>CRIMSON</strong>, the strike is unparryable. Press <strong>SPACE [DODGE]</strong> to use invulnerability i-frames and roll to safety.
              </div>
            </div>
          </div>

          <button id="btnFinishTutorial" style="background:#854d0e;border:1px solid #eab308;color:#fef08a;padding:12px 32px;font-family:'Cinzel';font-weight:bold;cursor:pointer;letter-spacing:1px;font-size:14px;">ENTER THE SHATTERED SPIRE [SPACE / ENTER]</button>
          <div style="margin-top:12px;font-size:12px;color:#64748b;">Press [ESC] anytime to Skip</div>
        </div>
      </div>
    `;

    const finish = () => {
      this.close();
      onComplete();
    };

    document.getElementById('btnFinishTutorial')!.onclick = finish;
    const escListener = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.code === 'Space' || e.code === 'Enter') {
        window.removeEventListener('keydown', escListener);
        finish();
      }
    };
    window.addEventListener('keydown', escListener);
  }

  public openPauseMenu(onResume: () => void) {
    this.isOpen = true;
    const audio = AudioManager.getInstance();

    this.container.innerHTML = `
      <div style="position:fixed;inset:0;background:rgba(5,7,14,0.92);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;z-index:9995;font-family:'Cinzel',serif;color:#f1f5f9;padding:20px;">
        <div style="width:90vw;max-width:540px;background:#0c0f18;border:1px solid #334155;border-radius:4px;box-shadow:0 0 50px rgba(0,0,0,0.9);padding:28px;">
          <h2 style="font-family:'Pirata One';font-size:32px;color:#c8a45d;margin:0 0 4px;text-align:center;">PAUSE & SETTINGS</h2>
          <p style="font-size:11px;color:#94a3b8;text-align:center;margin-bottom:20px;">MMO World simulation remains live in non-safe zones.</p>

          <!-- Graphics Quality Preset -->
          <div style="margin-bottom:18px;">
            <label style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:6px;">GRAPHICS QUALITY PRESET</label>
            <div style="display:grid;grid-template-columns:repeat(4, 1fr);gap:6px;">
              ${['Performance', 'Balanced', 'High', 'Ultra HD'].map(preset => `
                <button class="btn-preset" data-preset="${preset}" style="background:${this.qualityPreset === preset ? '#1e293b' : '#070a10'};border:1px solid ${this.qualityPreset === preset ? '#38bdf8' : '#334155'};color:#fff;padding:8px 4px;font-family:'Cinzel';font-size:11px;cursor:pointer;">${preset}</button>
              `).join('')}
            </div>
          </div>

          <!-- Audio Sliders -->
          <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:24px;">
            <div>
              <div style="display:flex;justify-content:space-between;font-size:12px;color:#cbd5e1;margin-bottom:4px;">
                <span>Master Volume</span>
                <span id="txtMasterVol">${Math.round(audio.masterVolume * 100)}%</span>
              </div>
              <input id="sliderMasterVol" type="range" min="0" max="100" value="${Math.round(audio.masterVolume * 100)}" style="width:100%;accent-color:#c8a45d;" />
            </div>

            <div>
              <div style="display:flex;justify-content:space-between;font-size:12px;color:#cbd5e1;margin-bottom:4px;">
                <span>SFX & Combat Foley</span>
                <span id="txtSfxVol">${Math.round(audio.sfxVolume * 100)}%</span>
              </div>
              <input id="sliderSfxVol" type="range" min="0" max="100" value="${Math.round(audio.sfxVolume * 100)}" style="width:100%;accent-color:#38bdf8;" />
            </div>

            <!-- Accessibility & Screen Shake -->
            <div>
              <div style="display:flex;justify-content:space-between;font-size:12px;color:#cbd5e1;margin-bottom:4px;">
                <span>Screen-Shake Intensity</span>
                <span id="txtScreenShake">${Math.round(this.screenShakeScale * 100)}%</span>
              </div>
              <input id="sliderScreenShake" type="range" min="0" max="100" value="${Math.round(this.screenShakeScale * 100)}" style="width:100%;accent-color:#fde047;" />
            </div>

            <!-- Colorblind Telegraph Toggle -->
            <label style="display:flex;align-items:center;gap:8px;font-size:12px;color:#cbd5e1;cursor:pointer;margin-top:4px;">
              <input id="chkColorblind" type="checkbox" ${this.colorblindEnabled ? 'checked' : ''} style="accent-color:#eab308;cursor:pointer;" />
              <span>Colorblind Telegraph Mode (Gold Diamond ◆ / Crimson X ✕)</span>
            </label>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;">
            <button id="btnPhotoMode" style="background:#0f172a;border:1px solid #38bdf8;color:#38bdf8;padding:10px;font-family:'Cinzel';cursor:pointer;letter-spacing:1px;font-size:12px;">TOGGLE PHOTO MODE [F9]</button>
            <button id="btnResumeGame" style="background:#854d0e;border:1px solid #ca8a04;color:#fef08a;padding:12px;font-family:'Cinzel';font-weight:bold;cursor:pointer;letter-spacing:1px;">RESUME EXPLORATION [ESC]</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btnResumeGame')!.onclick = () => {
      this.close();
      onResume();
    };

    // Quality preset click
    this.container.querySelectorAll('.btn-preset').forEach(btn => {
      btn.addEventListener('click', () => {
        this.qualityPreset = btn.getAttribute('data-preset') as any;
        this.container.querySelectorAll('.btn-preset').forEach(b => {
          (b as HTMLElement).style.borderColor = '#334155';
          (b as HTMLElement).style.background = '#070a10';
        });
        (btn as HTMLElement).style.borderColor = '#38bdf8';
        (btn as HTMLElement).style.background = '#1e293b';
        if (this.onQualityChanged) {
          this.onQualityChanged(this.qualityPreset);
        }
      });
    });

    // Volume slider inputs
    const sliderMaster = document.getElementById('sliderMasterVol') as HTMLInputElement;
    sliderMaster.oninput = () => {
      audio.masterVolume = parseInt(sliderMaster.value, 10) / 100;
      document.getElementById('txtMasterVol')!.textContent = `${sliderMaster.value}%`;
    };

    const sliderSfx = document.getElementById('sliderSfxVol') as HTMLInputElement;
    sliderSfx.oninput = () => {
      audio.sfxVolume = parseInt(sliderSfx.value, 10) / 100;
      document.getElementById('txtSfxVol')!.textContent = `${sliderSfx.value}%`;
    };

    // Screen Shake Slider
    const sliderShake = document.getElementById('sliderScreenShake') as HTMLInputElement;
    if (sliderShake) {
      sliderShake.oninput = () => {
        this.screenShakeScale = parseInt(sliderShake.value, 10) / 100;
        document.getElementById('txtScreenShake')!.textContent = `${sliderShake.value}%`;
        localStorage.setItem('aetheria_screenshake', sliderShake.value);
        if (this.onScreenShakeChanged) this.onScreenShakeChanged(this.screenShakeScale);
      };
    }

    // Colorblind Telegraph Mode Checkbox
    const chkColorblind = document.getElementById('chkColorblind') as HTMLInputElement;
    if (chkColorblind) {
      chkColorblind.onchange = () => {
        this.colorblindEnabled = chkColorblind.checked;
        localStorage.setItem('aetheria_colorblind', this.colorblindEnabled ? '1' : '0');
        if (this.onColorblindToggled) this.onColorblindToggled(this.colorblindEnabled);
      };
    }

    // Photo Mode Toggle Button
    const btnPhoto = document.getElementById('btnPhotoMode');
    if (btnPhoto) {
      btnPhoto.onclick = () => {
        this.close();
        if (this.onTogglePhotoMode) this.onTogglePhotoMode();
      };
    }
  }

  public applyQualityPreset(
    preset: 'Ultra HD' | 'High' | 'Balanced' | 'Performance',
    systems: { worldRenderer?: { setQualityPreset: (p: any) => void }; lightingEngine?: { godRaysEnabled: boolean }; particlePool?: { setMaxActive: (n: number) => void } }
  ) {
    this.qualityPreset = preset;
    if (systems.worldRenderer) {
      systems.worldRenderer.setQualityPreset(preset);
    }
    if (systems.lightingEngine) {
      systems.lightingEngine.godRaysEnabled = preset === 'Ultra HD' || preset === 'High';
    }
    if (systems.particlePool) {
      const maxP = preset === 'Ultra HD' ? 600 :
                   preset === 'High' ? 350 :
                   preset === 'Balanced' ? 200 : 100;
      systems.particlePool.setMaxActive(maxP);
    }
  }

  public close() {
    this.isOpen = false;
    this.container.innerHTML = '';
  }
}
