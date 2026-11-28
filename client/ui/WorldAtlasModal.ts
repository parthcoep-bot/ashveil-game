// ============================================================================
// AETHERIA: SHATTERED SPIRE — 10-REALM WORLD ATLAS & SHRINE FAST TRAVEL MODAL
// ============================================================================

import { RealmDef, ShrineDef } from '../../shared/types/world';

export class WorldAtlasModal {
  private container: HTMLElement;
  private realms: RealmDef[] = [];
  private activeRealmId: string = 'verdant_reach';
  private unlockedShrines: Set<string> = new Set();
  public isOpen = false;

  public onFastTravel?: (shrineId: string, realmId: string) => void;
  public onWarpToRallyBeacon?: (beacon: { x: number; y: number; realmId: string }) => void;

  constructor(containerId = 'worldAtlasOverlay') {
    let el = document.getElementById(containerId);
    if (!el) {
      el = document.createElement('div');
      el.id = containerId;
      document.body.appendChild(el);
    }
    this.container = el;
  }

  public init(realms: RealmDef[], unlockedShrines: string[] = []) {
    this.realms = realms;
    this.unlockedShrines = new Set(unlockedShrines);
  }

  public open(currentRealmId: string, currentX: number, currentY: number) {
    this.isOpen = true;
    this.activeRealmId = currentRealmId;
    this.render(currentX, currentY);
  }

  public close() {
    this.isOpen = false;
    this.container.innerHTML = '';
  }

  private render(playerX: number, playerY: number) {
    const curRealm = this.realms.find(r => r.id === this.activeRealmId) || this.realms[0];

    this.container.innerHTML = `
      <div style="position:fixed;inset:0;background:rgba(5,7,14,0.92);backdrop-filter:blur(8px);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:9990;font-family:'Cinzel',serif;color:#f1f5f9;padding:24px;">
        <div style="width:95vw;max-width:1100px;background:#0c0f18;border:1px solid #334155;border-radius:4px;box-shadow:0 0 50px rgba(0,0,0,0.9);display:flex;flex-direction:column;max-height:90vh;overflow:hidden;">
          <!-- Header -->
          <div style="padding:16px 24px;border-bottom:1px solid #1e293b;display:flex;justify-content:space-between;align-items:center;background:#080c14;">
            <div>
              <h2 style="font-family:'Pirata One';font-size:28px;color:#c8a45d;margin:0;letter-spacing:2px;">WORLD ATLAS — 10 REALMS OF AETHERIA</h2>
              <div style="font-size:12px;color:#94a3b8;">[M] or [ESC] to Close • Prie-Dieu Fast Travel • Shared Cartography</div>
            </div>
            <button id="btnCloseAtlas" style="background:#1e293b;border:1px solid #475569;color:#cbd5e1;padding:6px 14px;cursor:pointer;font-family:'Cinzel';">CLOSE [ESC]</button>
          </div>

          <!-- Body: Realm Selector Tabs & Map Canvas -->
          <div style="display:flex;flex:1;overflow:hidden;">
            <!-- 10 Realm Tab List -->
            <div style="width:280px;background:#070a10;border-right:1px solid #1e293b;overflow-y:auto;padding:12px;">
              ${this.realms.map((r) => `
                <div class="realm-tab" data-realm="${r.id}" style="padding:12px;border-radius:3px;margin-bottom:8px;cursor:pointer;border:1px solid ${r.id === this.activeRealmId ? '#c8a45d' : '#1e293b'};background:${r.id === this.activeRealmId ? '#172033' : '#0c0f18'};transition:0.15s;">
                  <div style="font-weight:bold;font-size:14px;color:${r.id === this.activeRealmId ? '#fde047' : '#e2e8f0'};">${r.name}</div>
                  <div style="font-size:10px;color:#94a3b8;margin-top:2px;">Lv. ${r.recommendedLevel[0]}–${r.recommendedLevel[1]}</div>
                  <div style="font-size:11px;color:#38bdf8;margin-top:4px;">${r.subDungeons?.length || 0} Dungeons • ${r.shrines?.length || 0} Shrines</div>
                </div>
              `).join('')}
            </div>

            <!-- Realm Interactive Map View -->
            <div style="flex:1;padding:24px;display:flex;flex-direction:column;justify-content:space-between;background:#05070c;">
              <div>
                <h3 style="margin:0 0 4px;font-size:22px;color:#f8fafc;">${curRealm.name}</h3>
                <div style="font-size:12px;color:#c8a45d;letter-spacing:1px;margin-bottom:16px;">${curRealm.arcTitle || 'THE UNMAPPED REALM'}</div>

                <!-- Shrines List for Fast Travel -->
                <div style="margin-bottom:16px;">
                  <h4 style="font-size:13px;color:#94a3b8;margin:0 0 8px;text-transform:uppercase;">Prie-Dieu Shrines (Fast Travel)</h4>
                  <div style="display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;">
                    ${curRealm.shrines.map((sh) => {
                      const unlocked = this.unlockedShrines.has(sh.id);
                      return `
                        <div style="background:#0c101c;border:1px solid ${unlocked ? '#38bdf8' : '#1e293b'};padding:10px;border-radius:3px;display:flex;justify-content:space-between;align-items:center;">
                          <div>
                            <div style="font-size:13px;color:${unlocked ? '#f8fafc' : '#64748b'};font-weight:bold;">🕯️ ${sh.name}</div>
                            <div style="font-size:10px;color:${unlocked ? '#38bdf8' : '#475569'};">${unlocked ? 'Unlocked Altar' : 'Undiscovered'}</div>
                          </div>
                          ${unlocked ? `<button class="btn-fast-travel" data-shrine="${sh.id}" style="background:#0369a1;border:none;color:#fff;padding:4px 10px;font-size:11px;font-family:'Cinzel';cursor:pointer;border-radius:2px;">WARP</button>` : ''}
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>

                <!-- Sub-Dungeons in this Realm -->
                <div>
                  <h4 style="font-size:13px;color:#94a3b8;margin:0 0 8px;text-transform:uppercase;">Underground Dungeons & Vaults</h4>
                  <div style="display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;">
                    ${curRealm.subDungeons.map((d) => `
                      <div style="background:#0c101c;border:1px solid #1e293b;padding:10px;border-radius:3px;">
                        <div style="font-size:13px;color:#f8fafc;font-weight:bold;">⚔️ ${d.name}</div>
                        <div style="font-size:11px;color:#eab308;margin-top:2px;">Relic: ${d.rewardRelic}</div>
                      </div>
                    `).join('')}
                  </div>
                </div>
              </div>

              <!-- Environmental Hazard Alert -->
              <div style="background:#1c1018;border:1px solid #7f1d1d;padding:12px;border-radius:4px;display:flex;align-items:center;gap:12px;">
                <span style="font-size:20px;">⚠️</span>
                <div style="font-size:12px;color:#fca5a5;">
                  <strong>Hazard Notice:</strong> ${curRealm.environmentalHazard ? `Active ${curRealm.environmentalHazard.type.toUpperCase()} hazard in deep zones. Counter with ${curRealm.environmentalHazard.elementCounter?.toUpperCase() || 'Elemental Soul Core'}.` : 'No active environmental hazard detected.'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btnCloseAtlas')!.onclick = () => this.close();

    // Realm tab switching
    this.container.querySelectorAll('.realm-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        this.activeRealmId = tab.getAttribute('data-realm') || 'verdant_reach';
        this.render(playerX, playerY);
      });
    });

    // Fast travel buttons
    this.container.querySelectorAll('.btn-fast-travel').forEach(btn => {
      btn.addEventListener('click', () => {
        const shrineId = btn.getAttribute('data-shrine')!;
        if (this.onFastTravel) {
          this.onFastTravel(shrineId, this.activeRealmId);
          this.close();
        }
      });
    });
  }
}
