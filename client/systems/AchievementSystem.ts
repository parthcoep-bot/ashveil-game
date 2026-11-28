// ============================================================================
// AETHERIA: SHATTERED SPIRE — ACHIEVEMENT & EASTER EGG SYSTEM
// ============================================================================

export interface Achievement {
  id: string;
  title: string;
  description: string;
  rewardTitle?: string;
  unlocked: boolean;
}

export class AchievementSystem {
  private static instance: AchievementSystem | null = null;
  private container: HTMLElement;
  public achievements: Map<string, Achievement> = new Map();

  // Konami Code sequence: Up Up Down Down Left Right Left Right B A
  private konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyA'];
  private konamiIndex = 0;

  public onEasterEggUnlocked?: (name: string, reward: string) => void;

  private constructor() {
    let el = document.getElementById('achievementToastStack');
    if (!el) {
      el = document.createElement('div');
      el.id = 'achievementToastStack';
      el.style.cssText = 'position:fixed;top:20px;right:20px;display:flex;flex-direction:column;gap:8px;z-index:9999;pointer-events:none;';
      document.body.appendChild(el);
    }
    this.container = el;
    this.initDefaultAchievements();
    this.setupKonamiListener();
  }

  public static getInstance(): AchievementSystem {
    if (!AchievementSystem.instance) AchievementSystem.instance = new AchievementSystem();
    return AchievementSystem.instance;
  }

  private initDefaultAchievements() {
    const list: Achievement[] = [
      { id: 'ach_parry_master', title: 'Deflect of the Seventh Bell', description: 'Perform 10 Perfect Parries.', rewardTitle: 'Iron Duelist', unlocked: false },
      { id: 'ach_executioner', title: 'No Mercy for the Damned', description: 'Execute a staggered Realm Warden.', rewardTitle: 'Executioner', unlocked: false },
      { id: 'ach_link_resonance', title: 'Starfall Synergy', description: 'Trigger a 6-Element Link Art with an ally.', rewardTitle: 'Resonant', unlocked: false },
      { id: 'ach_konami_secret', title: 'Ancient Developer Rite', description: 'Entered the secret code of the Ancients.', rewardTitle: 'Retro Pilgrim', unlocked: false }
    ];
    for (const a of list) {
      this.achievements.set(a.id, a);
    }
  }

  private setupKonamiListener() {
    window.addEventListener('keydown', (e) => {
      const expected = this.konamiSequence[this.konamiIndex];
      if (e.code === expected) {
        this.konamiIndex++;
        if (this.konamiIndex === this.konamiSequence.length) {
          this.konamiIndex = 0;
          this.unlock('ach_konami_secret');
          if (this.onEasterEggUnlocked) {
            this.onEasterEggUnlocked('Konami Code of the Ancients', '+500 Gold & Retro Pilgrim Title');
          }
        }
      } else {
        this.konamiIndex = 0;
      }
    });
  }

  public unlock(achievementId: string) {
    const ach = this.achievements.get(achievementId);
    if (ach && !ach.unlocked) {
      ach.unlocked = true;
      this.showToast(ach.title, ach.description, ach.rewardTitle);
    }
  }

  public showToast(title: string, desc: string, rewardTitle?: string) {
    const toast = document.createElement('div');
    toast.style.cssText = `
      background:#0c0f18;
      border:1px solid #c8a45d;
      box-shadow:0 0 20px rgba(200,164,93,0.3);
      padding:12px 18px;
      border-radius:3px;
      font-family:'Cinzel',serif;
      color:#fff;
      display:flex;
      align-items:center;
      gap:12px;
      animation:fadeInSlide 0.3s ease-out;
      pointer-events:auto;
    `;

    toast.innerHTML = `
      <div style="font-size:24px;">🏆</div>
      <div>
        <div style="font-size:11px;color:#c8a45d;letter-spacing:1px;text-transform:uppercase;">ACHIEVEMENT UNLOCKED</div>
        <div style="font-weight:bold;font-size:14px;color:#fde047;">${title}</div>
        <div style="font-family:'Crimson Pro';font-size:12px;color:#94a3b8;">${desc}</div>
        ${rewardTitle ? `<div style="font-size:11px;color:#38bdf8;margin-top:2px;">Title Unlocked: <strong>${rewardTitle}</strong></div>` : ''}
      </div>
    `;

    this.container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.5s';
      setTimeout(() => toast.remove(), 500);
    }, 4500);
  }
}
