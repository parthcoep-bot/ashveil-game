// ============================================================================
// AETHERIA: SHATTERED SPIRE — AUTH & 6-HERO CHARACTER SELECT CONTROLLER
// ============================================================================

export interface HeroChoice {
  id: string;
  name: string;
  title: string;
  icon: string;
  element: string;
  role: string;
  stats: { hp: number; mp: number; atk: number; speed: number; poiseDmg: number };
  skillName: string;
  ultName: string;
  colors: { primary: string; accent: string };
  coopTask: { name: string; bossJob: string };
}

export class AuthAndCharSelect {
  private container: HTMLElement;
  private heroes: HeroChoice[] = [];
  private selectedHeroIndex = 0;
  private previewCanvas: HTMLCanvasElement | null = null;
  private previewCtx: CanvasRenderingContext2D | null = null;
  private animTimer = 0;

  public onPlayAsGuest?: () => void;
  public onLogin?: (u: string, p: string) => void;
  public onRegister?: (u: string, p: string) => void;
  public onSelectCharacter?: (charId: string) => void;
  public onCreateCharacter?: (name: string, heroId: string) => void;

  constructor(containerId = 'authOverlay') {
    let el = document.getElementById(containerId);
    if (!el) {
      el = document.createElement('div');
      el.id = containerId;
      document.body.appendChild(el);
    }
    this.container = el;
  }

  public init(heroes: HeroChoice[]) {
    this.heroes = heroes;
    this.renderAuthModal();
  }

  public renderAuthModal() {
    this.container.innerHTML = `
      <div class="auth-modal-backdrop" style="position:fixed;inset:0;background:rgba(5,7,14,0.92);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;z-index:9999;font-family:'Cinzel',serif;color:#f1f5f9;">
        <div class="auth-box" style="background:#0c0f17;border:1px solid #334155;box-shadow:0 0 35px rgba(0,0,0,0.8),inset 0 0 15px rgba(200,164,93,0.1);padding:32px;border-radius:4px;width:440px;max-width:92vw;">
          <div style="text-align:center;margin-bottom:24px;">
            <h1 style="font-family:'Pirata One',cursive;font-size:38px;color:#c8a45d;margin:0;letter-spacing:2px;text-shadow:0 0 12px rgba(200,164,93,0.4);">AETHERIA</h1>
            <p style="font-size:13px;color:#94a3b8;margin:4px 0 0;letter-spacing:1px;text-transform:uppercase;">Shattered Spire — MMO Edition</p>
          </div>

          <div id="authTabs" style="display:flex;gap:8px;margin-bottom:20px;border-bottom:1px solid #1e293b;padding-bottom:8px;">
            <button id="tabLogin" style="flex:1;background:none;border:none;color:#c8a45d;border-bottom:2px solid #c8a45d;padding:8px;font-family:'Cinzel';font-weight:bold;cursor:pointer;">LOGIN</button>
            <button id="tabRegister" style="flex:1;background:none;border:none;color:#64748b;padding:8px;font-family:'Cinzel';cursor:pointer;">REGISTER</button>
          </div>

          <form id="authForm" style="display:flex;flex-direction:column;gap:14px;">
            <div>
              <label style="display:block;font-size:12px;color:#94a3b8;margin-bottom:4px;">ACCOUNT USERNAME</label>
              <input id="authUsername" type="text" autocomplete="username" required minlength="3" style="width:100%;box-sizing:border-box;background:#05070a;border:1px solid #334155;padding:10px 12px;color:#fff;font-family:'JetBrains Mono',monospace;border-radius:2px;" placeholder="PenitentPilgrim" />
            </div>
            <div>
              <label style="display:block;font-size:12px;color:#94a3b8;margin-bottom:4px;">PASSWORD</label>
              <input id="authPassword" type="password" autocomplete="current-password" required minlength="6" style="width:100%;box-sizing:border-box;background:#05070a;border:1px solid #334155;padding:10px 12px;color:#fff;font-family:'JetBrains Mono',monospace;border-radius:2px;" placeholder="••••••••" />
            </div>
            <div id="authError" style="color:#ef4444;font-size:12px;display:none;font-family:'Crimson Pro';"></div>

            <button id="btnSubmitAuth" type="submit" style="background:#854d0e;border:1px solid #ca8a04;color:#fef08a;padding:12px;font-weight:bold;font-family:'Cinzel';cursor:pointer;letter-spacing:1px;transition:0.2s;margin-top:6px;">ENTER SHATTERED SPIRE</button>
            <button id="btnGuestPlay" type="button" style="background:#1e293b;border:1px solid #475569;color:#cbd5e1;padding:10px;font-family:'Cinzel';cursor:pointer;font-size:12px;">⚡ INSTANT GUEST PLAY (1-CLICK)</button>
          </form>
        </div>
      </div>
    `;

    let isRegisterMode = false;
    const tabLogin = document.getElementById('tabLogin')!;
    const tabRegister = document.getElementById('tabRegister')!;
    const btnSubmit = document.getElementById('btnSubmitAuth')!;

    tabLogin.onclick = () => {
      isRegisterMode = false;
      tabLogin.style.color = '#c8a45d';
      tabLogin.style.borderBottom = '2px solid #c8a45d';
      tabRegister.style.color = '#64748b';
      tabRegister.style.borderBottom = 'none';
      btnSubmit.textContent = 'ENTER SHATTERED SPIRE';
    };

    tabRegister.onclick = () => {
      isRegisterMode = true;
      tabRegister.style.color = '#c8a45d';
      tabRegister.style.borderBottom = '2px solid #c8a45d';
      tabLogin.style.color = '#64748b';
      tabLogin.style.borderBottom = 'none';
      btnSubmit.textContent = 'CREATE GUILD ACCOUNT';
    };

    const form = document.getElementById('authForm') as HTMLFormElement;
    form.onsubmit = (e) => {
      e.preventDefault();
      const u = (document.getElementById('authUsername') as HTMLInputElement).value.trim();
      const p = (document.getElementById('authPassword') as HTMLInputElement).value;
      if (isRegisterMode) {
        if (this.onRegister) this.onRegister(u, p);
      } else {
        if (this.onLogin) this.onLogin(u, p);
      }
    };

    document.getElementById('btnGuestPlay')!.onclick = () => {
      if (this.onPlayAsGuest) this.onPlayAsGuest();
    };
  }

  public showCharacterSelect(existingCharacters: any[], onDone: (charId: string) => void) {
    this.container.innerHTML = `
      <div class="char-select-backdrop" style="position:fixed;inset:0;background:radial-gradient(circle at center, #111827 0%, #030712 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:9999;font-family:'Cinzel',serif;color:#f1f5f9;padding:24px;">
        <div style="text-align:center;margin-bottom:20px;">
          <h2 style="font-family:'Pirata One';font-size:36px;color:#c8a45d;margin:0;letter-spacing:2px;">CHOOSE YOUR GUILD STARFALL HERO</h2>
          <p style="font-size:13px;color:#94a3b8;margin:4px 0 0;">6-Way Elemental Synergy • Real-Time Role Specialization</p>
        </div>

        <div style="display:flex;gap:28px;max-width:1100px;width:95vw;align-items:stretch;background:#0b0f19;border:1px solid #334155;border-radius:4px;padding:24px;box-shadow:0 0 50px rgba(0,0,0,0.9);">
          <!-- Hero Grid -->
          <div style="flex:1;display:grid;grid-template-columns:repeat(3, 1fr);gap:12px;">
            ${this.heroes.map((h, i) => `
              <div class="hero-card" data-index="${i}" style="background:${i === this.selectedHeroIndex ? '#1e293b' : '#080c14'};border:1px solid ${i === this.selectedHeroIndex ? h.colors.accent : '#1e293b'};padding:14px;border-radius:4px;cursor:pointer;transition:0.2s;text-align:center;">
                <div style="font-size:28px;margin-bottom:6px;">${h.icon}</div>
                <div style="font-weight:bold;font-size:15px;color:${h.colors.accent};">${h.name}</div>
                <div style="font-size:11px;color:#94a3b8;">${h.title}</div>
              </div>
            `).join('')}
          </div>

          <!-- Hero Detailed Paperdoll & Micro-Pixel Canvas -->
          <div id="heroDetailPane" style="flex:1.2;background:#05070c;border:1px solid #1e293b;border-radius:4px;padding:20px;display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div style="display:flex;align-items:center;gap:16px;margin-bottom:12px;">
                <canvas id="heroPreviewCanvas" width="96" height="112" style="background:#090d16;border:1px solid #334155;image-rendering:pixelated;border-radius:4px;width:96px;height:112px;"></canvas>
                <div>
                  <h3 id="heroDetailName" style="margin:0;font-size:24px;color:#f8fafc;">${this.heroes[this.selectedHeroIndex].name}</h3>
                  <div id="heroDetailRole" style="font-size:12px;color:#38bdf8;">${this.heroes[this.selectedHeroIndex].role}</div>
                </div>
              </div>

              <div id="heroStatsGrid" style="display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;font-family:'JetBrains Mono';font-size:12px;background:#0c101c;padding:12px;border-radius:4px;margin-bottom:12px;">
                <div>HP: <span id="statHp" style="color:#ef4444;">185</span></div>
                <div>MP: <span id="statMp" style="color:#38bdf8;">110</span></div>
                <div>ATK: <span id="statAtk" style="color:#f59e0b;">32</span></div>
                <div>SPD: <span id="statSpd" style="color:#10b981;">270</span></div>
                <div style="grid-column:span 2;">POISE DMG: <span id="statPoise" style="color:#c084fc;">20</span></div>
              </div>

              <div style="font-size:12px;color:#cbd5e1;line-height:1.5;">
                <div><strong>Signature Skill:</strong> <span id="skillName" style="color:#fde047;">Eclipse Sever</span></div>
                <div><strong>Ultimate Art:</strong> <span id="ultName" style="color:#ec4899;">Horizon Fracture</span></div>
                <div style="margin-top:6px;color:#94a3b8;"><strong>Co-op Task:</strong> <span id="coopTask">Sever Cyan Rift Walls</span></div>
              </div>
            </div>

            <!-- Create / Select Form -->
            <div style="margin-top:16px;">
              <input id="charNameInput" type="text" maxlength="20" placeholder="Enter Character Name..." style="width:100%;box-sizing:border-box;background:#090d16;border:1px solid #334155;padding:10px 12px;color:#fff;font-family:'JetBrains Mono';border-radius:2px;margin-bottom:10px;" />
              <button id="btnConfirmHero" style="width:100%;background:#854d0e;border:1px solid #ca8a04;color:#fef08a;padding:12px;font-family:'Cinzel';font-weight:bold;cursor:pointer;letter-spacing:1px;">AWAKEN PILGRIM & ENTER WORLD</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.previewCanvas = document.getElementById('heroPreviewCanvas') as HTMLCanvasElement;
    this.previewCtx = this.previewCanvas.getContext('2d');
    this.setupHeroSelectListeners(onDone);
    this.startMicroPixelPreview();
  }

  private setupHeroSelectListeners(onDone: (charId: string) => void) {
    const cards = this.container.querySelectorAll('.hero-card');
    cards.forEach(card => {
      card.addEventListener('click', () => {
        const idx = parseInt(card.getAttribute('data-index') || '0', 10);
        this.selectedHeroIndex = idx;
        this.updateDetailPane();
        cards.forEach(c => {
          (c as HTMLElement).style.background = '#080c14';
          (c as HTMLElement).style.border = '1px solid #1e293b';
        });
        const selectedHero = this.heroes[idx];
        (card as HTMLElement).style.background = '#1e293b';
        (card as HTMLElement).style.border = `1px solid ${selectedHero.colors.accent}`;
      });
    });

    const btnConfirm = document.getElementById('btnConfirmHero');
    if (btnConfirm) {
      btnConfirm.onclick = () => {
        const nameInput = document.getElementById('charNameInput') as HTMLInputElement;
        const name = nameInput.value.trim() || `Pilgrim_${Math.floor(Math.random() * 8999 + 1000)}`;
        const hero = this.heroes[this.selectedHeroIndex];
        if (this.onCreateCharacter) {
          this.onCreateCharacter(name, hero.id);
        }
      };
    }
  }

  private updateDetailPane() {
    const h = this.heroes[this.selectedHeroIndex];
    document.getElementById('heroDetailName')!.textContent = h.name;
    document.getElementById('heroDetailRole')!.textContent = h.role;
    document.getElementById('statHp')!.textContent = h.stats.hp.toString();
    document.getElementById('statMp')!.textContent = h.stats.mp.toString();
    document.getElementById('statAtk')!.textContent = h.stats.atk.toString();
    document.getElementById('statSpd')!.textContent = h.stats.speed.toString();
    document.getElementById('statPoise')!.textContent = h.stats.poiseDmg.toString();
    document.getElementById('skillName')!.textContent = h.skillName;
    document.getElementById('ultName')!.textContent = h.ultName;
    document.getElementById('coopTask')!.textContent = h.coopTask.name;
  }

  private startMicroPixelPreview() {
    const render = () => {
      if (!this.previewCtx || !this.previewCanvas) return;
      this.animTimer += 0.05;
      const ctx = this.previewCtx;
      const w = this.previewCanvas.width;
      const h = this.previewCanvas.height;
      const hero = this.heroes[this.selectedHeroIndex];

      ctx.clearRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = false;

      // Draw shadow
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.beginPath();
      ctx.ellipse(w / 2, h - 16, 24, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Draw breathing anatomical micro-pixel hero representation
      const breatheY = Math.sin(this.animTimer * 2) * 2;
      const cx = w / 2;
      const cy = h / 2 + breatheY;

      // Cape
      ctx.fillStyle = hero.colors.primary;
      ctx.fillRect(cx - 16, cy - 10, 32, 34);

      // Armor / Torso
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(cx - 12, cy - 16, 24, 26);

      // Head / Helmet
      ctx.fillStyle = '#334155';
      ctx.fillRect(cx - 10, cy - 32, 20, 16);

      // Glowing Eyes / Visor Accent
      ctx.fillStyle = hero.colors.accent;
      ctx.fillRect(cx - 6, cy - 26, 12, 4);

      // Weapon
      ctx.fillStyle = hero.colors.accent;
      ctx.fillRect(cx + 14, cy - 24, 4, 38);
      ctx.fillStyle = '#c8a45d';
      ctx.fillRect(cx + 12, cy + 6, 8, 4);

      requestAnimationFrame(render);
    };
    render();
  }

  public hide() {
    this.container.innerHTML = '';
  }
}
