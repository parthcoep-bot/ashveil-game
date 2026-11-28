// ============================================================================
// AETHERIA: SHATTERED SPIRE — SOULS-STYLE HUD & WHITE KEY-ACTION BAR
// ============================================================================

import { PlayerState, BossState } from '../../shared/types/entities';

export class HudController {
  private container: HTMLElement;
  private whiteDamageHp = 185;
  private isParryPulsing = false;

  constructor(containerId = 'mmoHudOverlay') {
    let el = document.getElementById(containerId);
    if (!el) {
      el = document.createElement('div');
      el.id = containerId;
      document.body.appendChild(el);
    }
    this.container = el;
    this.render();
  }

  private render() {
    this.container.innerHTML = `
      <div id="hudRoot" style="position:fixed;inset:0;pointer-events:none;z-index:8000;font-family:'Cinzel',serif;color:#f1f5f9;">
        <!-- Top Center Auto-Reconnect Banner -->
        <div id="hudReconnectBanner" style="position:absolute;top:16px;left:50%;transform:translateX(-50%);display:none;background:rgba(180,83,9,0.92);border:1px solid #f59e0b;color:#fef3c7;border-radius:4px;padding:6px 18px;font-family:'Cinzel',serif;font-size:12px;font-weight:bold;letter-spacing:1px;box-shadow:0 0 20px rgba(245,158,11,0.5);pointer-events:none;z-index:9000;">
          ⚡ RECONNECTING TO SPIRE... (Attempting auto-handshake)
        </div>

        <!-- Top-Left Souls Vital Bars -->
        <div style="position:absolute;top:20px;left:20px;width:320px;display:flex;flex-direction:column;gap:6px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div id="hudPlayerName" style="font-weight:bold;font-size:15px;color:#c8a45d;">PILGRIM</div>
            <div id="hudPingFps" style="font-family:'JetBrains Mono';font-size:11px;color:#94a3b8;">60 FPS • 18ms</div>
          </div>

          <!-- HP Bar with delayed white damage trail -->
          <div style="background:#090d16;border:1px solid #334155;height:16px;border-radius:2px;position:relative;overflow:hidden;">
            <div id="hudHpWhiteTrail" style="position:absolute;top:0;left:0;bottom:0;width:100%;background:#ffffff;transition:width 0.4s ease-out;"></div>
            <div id="hudHpBar" style="position:absolute;top:0;left:0;bottom:0;width:100%;background:linear-gradient(90deg, #b91c1c 0%, #ef4444 100%);transition:width 0.1s linear;"></div>
          </div>

          <!-- MP Bar with Thorn-Choked Guilt Overlay -->
          <div style="background:#090d16;border:1px solid #334155;height:12px;border-radius:2px;position:relative;overflow:hidden;">
            <div id="hudMpBar" style="position:absolute;top:0;left:0;bottom:0;width:100%;background:linear-gradient(90deg, #0284c7 0%, #38bdf8 100%);"></div>
            <div id="hudGuiltThorns" style="position:absolute;top:0;right:0;bottom:0;width:0%;background:repeating-linear-gradient(45deg, #451a03, #451a03 4px, #78350f 4px, #78350f 8px);opacity:0.85;"></div>
          </div>

          <!-- Stamina Bar -->
          <div style="background:#090d16;border:1px solid #334155;height:8px;border-radius:2px;position:relative;overflow:hidden;">
            <div id="hudStaminaBar" style="position:absolute;top:0;left:0;bottom:0;width:100%;background:#10b981;"></div>
          </div>

          <!-- 6 Soul Integrity Diamonds -->
          <div id="hudSoulDiamonds" style="display:flex;gap:4px;margin-top:2px;">
            ${[1, 2, 3, 4, 5, 6].map(i => `<span id="diamond_${i}" style="color:#38bdf8;font-size:12px;">◆</span>`).join('')}
          </div>
        </div>

        <!-- Low-HP 1.1Hz Heartbeat Dried-Crimson Edge Vignette -->
        <div id="hudLowHpVignette" style="position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity 0.25s ease-out;box-shadow:inset 0 0 80px rgba(138, 27, 27, 0.45);border:2px solid rgba(185, 28, 28, 0.35);"></div>

        <!-- Boss Bar (Top Center) -->
        <div id="hudBossContainer" style="position:absolute;top:24px;left:50%;transform:translateX(-50%);width:520px;display:none;flex-direction:column;align-items:center;">
          <div id="hudBossName" style="font-family:'Pirata One';font-size:22px;color:#fde047;letter-spacing:1px;margin-bottom:4px;">WARDEN SYLVANUS</div>
          <div style="width:100%;background:#090d16;border:1px solid #ca8a04;height:14px;border-radius:2px;position:relative;overflow:hidden;">
            <div id="hudBossHpWhite" style="position:absolute;top:0;left:0;bottom:0;width:100%;background:#ffffff;transition:width 0.4s ease-out;"></div>
            <div id="hudBossHp" style="position:absolute;top:0;left:0;bottom:0;width:100%;background:linear-gradient(90deg, #991b1b, #dc2626);"></div>
          </div>
          <!-- Poise Bar -->
          <div style="width:100%;background:#090d16;border:1px solid #334155;height:5px;border-radius:1px;margin-top:3px;position:relative;overflow:hidden;">
            <div id="hudBossPoise" style="position:absolute;top:0;left:0;bottom:0;width:100%;background:#c084fc;"></div>
          </div>
        </div>

        <!-- Bottom Pure White Key-and-Action Bar -->
        <div id="hudBottomKeycaps" style="position:absolute;bottom:20px;left:50%;transform:translateX(-50%);display:flex;gap:10px;align-items:center;">
          ${[
            { key: 'LMB', label: 'STRIKE' },
            { key: 'RMB', label: 'PARRY', id: 'keycapParry' },
            { key: 'SPACE', label: 'DODGE' },
            { key: 'Q', label: 'SKILL' },
            { key: 'E', label: 'ULTIMATE' },
            { key: 'F', label: 'USE / EXEC' },
            { key: 'R', label: 'FLASK' },
            { key: 'TAB', label: 'SWAP CORE' },
            { key: 'X', label: 'STEED' }
          ].map(k => `
            <div id="${k.id || ''}" style="background:rgba(12,15,24,0.9);border:1px solid #ffffff;border-radius:3px;padding:6px 10px;display:flex;flex-direction:column;align-items:center;min-width:54px;box-shadow:0 0 10px rgba(0,0,0,0.8);transition:0.2s;">
              <span style="font-family:'JetBrains Mono';font-size:12px;font-weight:bold;color:#ffffff;">${k.key}</span>
              <span style="font-size:9px;color:#cbd5e1;margin-top:2px;letter-spacing:0.5px;">${k.label}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  public update(player: PlayerState, boss: BossState | null, fps: number, pingMs: number, nearbyAmberTelegraph: boolean) {
    // Update player bars
    const hpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
    const mpPct = Math.max(0, Math.min(100, (player.mp / player.maxMp) * 100));
    const staPct = Math.max(0, Math.min(100, (player.stamina / player.maxStamina) * 100));

    const hpBar = document.getElementById('hudHpBar');
    const hpWhite = document.getElementById('hudHpWhiteTrail');
    if (hpBar) hpBar.style.width = `${hpPct}%`;
    if (hpWhite) hpWhite.style.width = `${hpPct}%`;

    const mpBar = document.getElementById('hudMpBar');
    if (mpBar) mpBar.style.width = `${mpPct}%`;

    const staBar = document.getElementById('hudStaminaBar');
    if (staBar) staBar.style.width = `${staPct}%`;

    // Low-HP Heartbeat Vignette Pulse
    const lowHpEl = document.getElementById('hudLowHpVignette');
    if (lowHpEl) {
      if (player.hp <= player.maxHp * 0.25) {
        const beat = (Math.sin(Date.now() * 0.0069) + 1) / 2; // ~1.1 Hz
        lowHpEl.style.opacity = (0.2 + beat * 0.45).toFixed(2);
      } else {
        lowHpEl.style.opacity = '0';
      }
    }

    // Ping & FPS with color-coded telemetry
    const pingEl = document.getElementById('hudPingFps');
    if (pingEl) {
      const pingColor = pingMs < 60 ? '#10b981' : (pingMs < 120 ? '#f59e0b' : '#ef4444');
      pingEl.innerHTML = `<span>${Math.round(fps)} FPS</span> • <span style="color:${pingColor};font-weight:bold;">${pingMs}ms</span>`;
    }

    // Boss bar
    const bossContainer = document.getElementById('hudBossContainer');
    if (bossContainer) {
      if (boss && !boss.dead) {
        bossContainer.style.display = 'flex';
        document.getElementById('hudBossName')!.textContent = `${boss.name} — ${boss.bellPhaseActive ? 'PHASE II' : 'PHASE I'}`;
        const bossHpPct = Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100));
        document.getElementById('hudBossHp')!.style.width = `${bossHpPct}%`;
        document.getElementById('hudBossHpWhite')!.style.width = `${bossHpPct}%`;
        const bossPoisePct = Math.max(0, Math.min(100, (boss.poise / boss.maxPoise) * 100));
        document.getElementById('hudBossPoise')!.style.width = `${bossPoisePct}%`;
      } else {
        bossContainer.style.display = 'none';
      }
    }

    // Gold pulse on PARRY keycap during nearby Amber enemy flash
    const parryKeycap = document.getElementById('keycapParry');
    if (parryKeycap) {
      if (nearbyAmberTelegraph) {
        parryKeycap.style.borderColor = '#fde047';
        parryKeycap.style.boxShadow = '0 0 15px rgba(253, 224, 71, 0.8)';
      } else {
        parryKeycap.style.borderColor = '#ffffff';
        parryKeycap.style.boxShadow = '0 0 10px rgba(0,0,0,0.8)';
      }
    }
  }

  public setReconnecting(reconnecting: boolean) {
    const banner = document.getElementById('hudReconnectBanner');
    if (banner) {
      banner.style.display = reconnecting ? 'block' : 'none';
    }
  }

  public setVisible(visible: boolean) {
    const root = document.getElementById('hudRoot');
    if (root) {
      root.style.display = visible ? 'block' : 'none';
    }
  }

  public isVisible(): boolean {
    const root = document.getElementById('hudRoot');
    return root ? root.style.display !== 'none' : true;
  }
}
