// ============================================================================
// AETHERIA: SHATTERED SPIRE — SOCIAL MODALS (PARTY FINDER, GUILD, TRADE)
// ============================================================================

import { PartyMember, Guild, TradeSession } from '../../shared/types/mmo';

export class SocialModals {
  private container: HTMLElement;
  public isOpen = false;

  public onInvitePartyMember?: (targetCharId: string) => void;
  public onLeaveParty?: () => void;
  public onRallyBeacon?: () => void;
  public onAcceptTrade?: (tradeId: string) => void;
  public onLockTrade?: (tradeId: string) => void;
  public onConfirmTrade?: (tradeId: string) => void;

  constructor(containerId = 'socialModalsOverlay') {
    let el = document.getElementById(containerId);
    if (!el) {
      el = document.createElement('div');
      el.id = containerId;
      document.body.appendChild(el);
    }
    this.container = el;
  }

  public openPartyFinder(partyMembers: PartyMember[]) {
    this.isOpen = true;
    this.container.innerHTML = `
      <div style="position:fixed;inset:0;background:rgba(5,7,14,0.92);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;z-index:9990;font-family:'Cinzel',serif;color:#f1f5f9;padding:20px;">
        <div style="width:90vw;max-width:800px;background:#0c0f18;border:1px solid #334155;border-radius:4px;box-shadow:0 0 40px rgba(0,0,0,0.9);padding:24px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;border-bottom:1px solid #1e293b;padding-bottom:12px;">
            <div>
              <h2 style="font-family:'Pirata One';font-size:26px;color:#38bdf8;margin:0;">FELLOWSHIP & PARTY FINDER</h2>
              <div style="font-size:12px;color:#94a3b8;">1–6 Player Co-op • Downed/Revive System • Shared Fog Cartography</div>
            </div>
            <button id="btnCloseSocial" style="background:#1e293b;border:1px solid #475569;color:#cbd5e1;padding:6px 12px;cursor:pointer;font-family:'Cinzel';">CLOSE [P]</button>
          </div>

          <!-- Active Members List -->
          <div style="display:grid;grid-template-columns:repeat(2, 1fr);gap:10px;margin-bottom:20px;">
            ${partyMembers.map(m => `
              <div style="background:#070a10;border:1px solid #1e293b;padding:12px;border-radius:3px;display:flex;align-items:center;gap:12px;">
                <div style="font-size:24px;">⚔️</div>
                <div style="flex:1;">
                  <div style="font-weight:bold;font-size:14px;color:#fff;">${m.name} ${m.isLeader ? '<span style="color:#fde047;font-size:11px;">[LEADER]</span>' : ''}</div>
                  <div style="font-size:11px;color:#94a3b8;">Lv. ${m.level} ${m.heroId.toUpperCase()} • ${m.realmId}</div>
                  <div style="font-family:'JetBrains Mono';font-size:11px;color:#ef4444;margin-top:2px;">HP: ${m.hp}/${m.maxHp}</div>
                </div>
              </div>
            `).join('')}
          </div>

          <div style="display:flex;justify-content:space-between;gap:12px;">
            <button id="btnDropRally" style="background:#0284c7;border:1px solid #38bdf8;color:#fff;padding:10px 18px;font-family:'Cinzel';font-weight:bold;cursor:pointer;">DROP RALLY BEACON (45S)</button>
            <button id="btnLeaveParty" style="background:#991b1b;border:1px solid #ef4444;color:#fff;padding:10px 18px;font-family:'Cinzel';cursor:pointer;">LEAVE PARTY</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btnCloseSocial')!.onclick = () => this.close();

    const btnRally = document.getElementById('btnDropRally');
    if (btnRally) btnRally.onclick = () => { if (this.onRallyBeacon) this.onRallyBeacon(); };

    const btnLeave = document.getElementById('btnLeaveParty');
    if (btnLeave) btnLeave.onclick = () => { if (this.onLeaveParty) this.onLeaveParty(); this.close(); };
  }

  public openLeaderboard(data: { topLevel: any[]; topWardens: any[]; topSpeed: any[] }) {
    this.isOpen = true;
    this.container.innerHTML = `
      <div style="position:fixed;inset:0;background:rgba(5,7,14,0.94);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;z-index:9990;font-family:'Cinzel',serif;color:#f1f5f9;padding:20px;">
        <div style="width:90vw;max-width:850px;background:#0c0f18;border:1px solid #c8a45d;border-radius:4px;box-shadow:0 0 50px rgba(200,164,93,0.3);padding:28px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;border-bottom:1px solid #334155;padding-bottom:12px;">
            <div>
              <h2 style="font-family:'Pirata One';font-size:32px;color:#c8a45d;margin:0;">HALL OF THE SEVENTH BELL</h2>
              <div style="font-size:12px;color:#94a3b8;">Chronicles of Aetheria's Ascended Pilgrims • Live Server Rankings</div>
            </div>
            <button id="btnCloseLeaderboard" style="background:#1e293b;border:1px solid #c8a45d;color:#fde047;padding:6px 14px;cursor:pointer;font-family:'Cinzel';font-weight:bold;">CLOSE [ESC]</button>
          </div>

          <!-- Leaderboard Tabs -->
          <div style="display:flex;gap:8px;margin-bottom:16px;">
            <button id="tabTopLevel" class="lb-tab" style="background:#854d0e;border:1px solid #eab308;color:#fef08a;padding:8px 16px;cursor:pointer;font-family:'Cinzel';font-size:12px;">HIGHEST LEVEL</button>
            <button id="tabTopWardens" class="lb-tab" style="background:#070a10;border:1px solid #334155;color:#94a3b8;padding:8px 16px;cursor:pointer;font-family:'Cinzel';font-size:12px;">WARDENS SLAIN & FAITH</button>
            <button id="tabTopSpeed" class="lb-tab" style="background:#070a10;border:1px solid #334155;color:#94a3b8;padding:8px 16px;cursor:pointer;font-family:'Cinzel';font-size:12px;">CHRONICLES OF ASCENT</button>
          </div>

          <!-- Leaderboard Content -->
          <div id="lbContent" style="background:#070a10;border:1px solid #1e293b;padding:16px;border-radius:3px;max-height:360px;overflow-y:auto;">
          </div>
        </div>
      </div>
    `;

    document.getElementById('btnCloseLeaderboard')!.onclick = () => this.close();

    const renderRows = (rows: any[], columns: { title: string; key: string; format?: (v: any) => string }[]) => {
      const contentEl = document.getElementById('lbContent');
      if (!contentEl) return;
      if (rows.length === 0) {
        contentEl.innerHTML = '<div style="color:#64748b;text-align:center;padding:24px;">No pilgrims have etched their names upon the bell yet.</div>';
        return;
      }
      contentEl.innerHTML = `
        <table style="width:100%;border-collapse:collapse;font-size:13px;text-align:left;">
          <thead>
            <tr style="border-bottom:1px solid #334155;color:#c8a45d;font-family:'Cinzel';">
              <th style="padding:8px;">RANK</th>
              <th style="padding:8px;">PILGRIM</th>
              <th style="padding:8px;">ORDER</th>
              ${columns.map(c => `<th style="padding:8px;">${c.title}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows.map((r, i) => `
              <tr style="border-bottom:1px solid #131b2a;${i === 0 ? 'background:rgba(200,164,93,0.1);font-weight:bold;' : ''}">
                <td style="padding:8px;color:${i === 0 ? '#fde047' : i === 1 ? '#cbd5e1' : i === 2 ? '#f59e0b' : '#64748b'};">${i === 0 ? '👑 I' : i === 1 ? '🥈 II' : i === 2 ? '🥉 III' : `${i + 1}`}</td>
                <td style="padding:8px;color:#fff;">${r.name} <span style="font-size:11px;color:#94a3b8;">${r.title ? `[${r.title}]` : ''}</span></td>
                <td style="padding:8px;color:#38bdf8;text-transform:uppercase;">${r.hero_id || 'KAELEN'}</td>
                ${columns.map(c => `<td style="padding:8px;color:#cbd5e1;font-family:'JetBrains Mono';">${c.format ? c.format(r[c.key]) : r[c.key]}</td>`).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    };

    const tabLevel = document.getElementById('tabTopLevel')!;
    const tabWardens = document.getElementById('tabTopWardens')!;
    const tabSpeed = document.getElementById('tabTopSpeed')!;

    const setTab = (activeTab: HTMLElement, renderFn: () => void) => {
      [tabLevel, tabWardens, tabSpeed].forEach(t => {
        t.style.background = '#070a10';
        t.style.borderColor = '#334155';
        t.style.color = '#94a3b8';
      });
      activeTab.style.background = '#854d0e';
      activeTab.style.borderColor = '#eab308';
      activeTab.style.color = '#fef08a';
      renderFn();
    };

    tabLevel.onclick = () => setTab(tabLevel, () => renderRows(data.topLevel, [{ title: 'LEVEL', key: 'level' }, { title: 'EXP', key: 'xp', format: v => v ? v.toLocaleString() : '0' }, { title: 'REALM', key: 'realm_id' }]));
    tabWardens.onclick = () => setTab(tabWardens, () => renderRows(data.topWardens, [{ title: 'TITHE TIER', key: 'altar_tithe_tier', format: v => `TIER ${v || 0}` }, { title: 'SHARDS', key: 'shards', format: v => v ? v.toLocaleString() : '0' }]));
    tabSpeed.onclick = () => setTab(tabSpeed, () => renderRows(data.topSpeed, [{ title: 'LEVEL', key: 'level' }, { title: 'PLAYTIME', key: 'play_time_sec', format: v => `${Math.floor((v || 0) / 3600)}h ${Math.floor(((v || 0) % 3600) / 60)}m` }]));

    // Initial render
    tabLevel.click();
  }

  public close() {
    this.isOpen = false;
    this.container.innerHTML = '';
  }
}
