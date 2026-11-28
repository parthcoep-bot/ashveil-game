// ============================================================================
// AETHERIA: SHATTERED SPIRE — INVENTORY, PAPERDOLL & FORGE MODAL
// ============================================================================

import { InventoryItemRow } from '../../server/db/InventoryRepo';

export class InventoryAndForgeModal {
  private container: HTMLElement;
  public isOpen = false;
  private currentTab: 'inventory' | 'forge' | 'alchemy' = 'inventory';

  public onEquip?: (instanceId: string, slot: string) => void;
  public onUnequip?: (instanceId: string) => void;
  public onTemperWeapon?: (instanceId: string) => void;
  public onCraftAlchemy?: (recipeId: string) => void;
  public onSwitchLoadout?: (loadoutIndex: 1 | 2) => void;
  public onAutoSalvage?: () => void;
  public activeLoadout: 1 | 2 = 1;

  constructor(containerId = 'inventoryForgeOverlay') {
    let el = document.getElementById(containerId);
    if (!el) {
      el = document.createElement('div');
      el.id = containerId;
      document.body.appendChild(el);
    }
    this.container = el;
  }

  public open(items: InventoryItemRow[], shards: number, gold: number) {
    this.isOpen = true;
    this.render(items, shards, gold);
  }

  public close() {
    this.isOpen = false;
    this.container.innerHTML = '';
  }

  private render(items: InventoryItemRow[], shards: number, gold: number) {
    const equippedWeapon = items.find(i => i.equipped_slot === 'weapon');
    const equippedArmor = items.find(i => i.equipped_slot === 'armor');
    const equippedHeart = items.find(i => i.equipped_slot === 'heart');

    this.container.innerHTML = `
      <div style="position:fixed;inset:0;background:rgba(5,7,14,0.92);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;z-index:9990;font-family:'Cinzel',serif;color:#f1f5f9;padding:20px;">
        <div style="width:95vw;max-width:1050px;background:#0c0f18;border:1px solid #334155;border-radius:4px;box-shadow:0 0 50px rgba(0,0,0,0.9);display:flex;flex-direction:column;max-height:88vh;overflow:hidden;">
          <!-- Top Bar -->
          <div style="padding:14px 20px;border-bottom:1px solid #1e293b;display:flex;justify-content:space-between;align-items:center;background:#080c14;">
            <div style="display:flex;gap:16px;align-items:center;">
              <h2 style="font-family:'Pirata One';font-size:26px;color:#c8a45d;margin:0;letter-spacing:2px;">EQUIPMENT & SOUL FORGE</h2>
              <div style="display:flex;gap:8px;">
                <button id="tabInv" style="background:${this.currentTab === 'inventory' ? '#1e293b' : 'none'};border:1px solid ${this.currentTab === 'inventory' ? '#c8a45d' : '#334155'};color:#fff;padding:6px 12px;font-family:'Cinzel';cursor:pointer;border-radius:2px;">INVENTORY [I]</button>
                <button id="tabForge" style="background:${this.currentTab === 'forge' ? '#1e293b' : 'none'};border:1px solid ${this.currentTab === 'forge' ? '#c8a45d' : '#334155'};color:#fff;padding:6px 12px;font-family:'Cinzel';cursor:pointer;border-radius:2px;">FORGE (+0..+10)</button>
                <button id="tabAlch" style="background:${this.currentTab === 'alchemy' ? '#1e293b' : 'none'};border:1px solid ${this.currentTab === 'alchemy' ? '#c8a45d' : '#334155'};color:#fff;padding:6px 12px;font-family:'Cinzel';cursor:pointer;border-radius:2px;">TINKER'S ALCHEMY</button>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:16px;">
              <div style="font-family:'JetBrains Mono';font-size:13px;color:#38bdf8;">💎 ${shards} Shards</div>
              <div style="font-family:'JetBrains Mono';font-size:13px;color:#fde047;">🪙 ${gold} Gold</div>
              <button id="btnCloseModal" style="background:#1e293b;border:1px solid #475569;color:#cbd5e1;padding:6px 12px;cursor:pointer;font-family:'Cinzel';">CLOSE [ESC]</button>
            </div>
          </div>

          <!-- Body Content -->
          <div style="display:flex;flex:1;overflow:hidden;padding:20px;gap:20px;">
            <!-- Left: Paperdoll Slots -->
            <div style="width:320px;background:#070a10;border:1px solid #1e293b;border-radius:4px;padding:16px;display:flex;flex-direction:column;gap:12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <h3 style="font-size:14px;color:#94a3b8;margin:0;text-transform:uppercase;">Equipped Loadout</h3>
                <div style="font-size:10px;color:#64748b;">OUT OF COMBAT</div>
              </div>

              <!-- 2-Slot Quick Build Loadouts -->
              <div style="display:flex;gap:6px;">
                <button id="btnLoadout1" style="flex:1;background:${this.activeLoadout === 1 ? '#1e293b' : '#0c101c'};border:1px solid ${this.activeLoadout === 1 ? '#38bdf8' : '#334155'};color:${this.activeLoadout === 1 ? '#38bdf8' : '#94a3b8'};padding:6px 4px;font-family:'Cinzel';font-size:11px;cursor:pointer;border-radius:2px;">LOADOUT 1 (SOLO)</button>
                <button id="btnLoadout2" style="flex:1;background:${this.activeLoadout === 2 ? '#1e293b' : '#0c101c'};border:1px solid ${this.activeLoadout === 2 ? '#38bdf8' : '#334155'};color:${this.activeLoadout === 2 ? '#38bdf8' : '#94a3b8'};padding:6px 4px;font-family:'Cinzel';font-size:11px;cursor:pointer;border-radius:2px;">LOADOUT 2 (RAID)</button>
              </div>
              
              <!-- Weapon Slot -->
              <div style="background:#0c101c;border:1px solid #ca8a04;padding:10px;border-radius:3px;">
                <div style="font-size:11px;color:#ca8a04;">WEAPON (+${equippedWeapon?.upgrade_level || 0})</div>
                <div style="font-size:13px;color:#fff;font-weight:bold;">${equippedWeapon?.item_def_id || 'Empty'}</div>
              </div>

              <!-- Cloak Slot -->
              <div style="background:#0c101c;border:1px solid #38bdf8;padding:10px;border-radius:3px;">
                <div style="font-size:11px;color:#38bdf8;">ARMOR CLOAK</div>
                <div style="font-size:13px;color:#fff;font-weight:bold;">${equippedArmor?.item_def_id || 'Empty'}</div>
              </div>

              <!-- Blade Heart Slot -->
              <div style="background:#0c101c;border:1px solid #ef4444;padding:10px;border-radius:3px;">
                <div style="font-size:11px;color:#ef4444;">BLADE HEART (HIGH-RISK PASSIVE)</div>
                <div style="font-size:13px;color:#fff;font-weight:bold;">${equippedHeart?.item_def_id || 'None Equipped'}</div>
              </div>

              <!-- 4 Relic Bead Slots -->
              <div>
                <div style="font-size:11px;color:#c084fc;margin-bottom:4px;">RELIC BEADS (4 SLOTS)</div>
                <div style="display:grid;grid-template-columns:repeat(4, 1fr);gap:6px;">
                  ${[1, 2, 3, 4].map(idx => `
                    <div style="background:#0c101c;border:1px solid #334155;aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:2px;font-size:18px;">
                      📿
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>

            <!-- Right: Tab Content (Inventory Bag / Forge / Alchemy) -->
            <div style="flex:1;background:#05070c;border:1px solid #1e293b;border-radius:4px;padding:16px;overflow-y:auto;">
              ${this.currentTab === 'inventory' ? `
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                  <h3 style="font-size:14px;color:#94a3b8;margin:0;text-transform:uppercase;">Inventory Bag (${items.length}/40)</h3>
                  <button id="btnAutoSalvage" style="background:#78350f;border:1px solid #d97706;color:#fef08a;padding:5px 12px;font-family:'Cinzel';font-size:11px;font-weight:bold;cursor:pointer;border-radius:2px;">SALVAGE UNLOCKED (COMMON/RARE)</button>
                </div>
                <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:10px;">
                  ${items.map(item => `
                    <div style="background:#0c101c;border:1px solid #334155;padding:12px;border-radius:3px;display:flex;flex-direction:column;justify-content:space-between;">
                      <div>
                        <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;">${item.slot_type} • ${item.rarity}</div>
                        <div style="font-weight:bold;font-size:13px;color:#f8fafc;margin-top:2px;">${item.item_def_id}</div>
                      </div>
                      <div style="margin-top:10px;display:flex;justify-content:flex-end;">
                        ${item.equipped_slot ? `
                          <button class="btn-unequip" data-id="${item.instance_id}" style="background:#475569;border:none;color:#fff;padding:4px 8px;font-size:11px;font-family:'Cinzel';cursor:pointer;">UNEQUIP</button>
                        ` : `
                          <button class="btn-equip" data-id="${item.instance_id}" data-slot="${item.slot_type}" style="background:#0284c7;border:none;color:#fff;padding:4px 8px;font-size:11px;font-family:'Cinzel';cursor:pointer;">EQUIP</button>
                        `}
                      </div>
                    </div>
                  `).join('')}
                </div>
              ` : this.currentTab === 'forge' ? `
                <h3 style="font-size:14px;color:#ca8a04;margin:0 0 8px;text-transform:uppercase;">Master Kael & Forge-Master Brokk's Anvil</h3>
                <p style="font-size:12px;color:#94a3b8;margin-bottom:16px;">Temper weapons up to +10. Each tier increases base attack by +12%.</p>
                ${equippedWeapon ? `
                  <div style="background:#0c101c;border:1px solid #ca8a04;padding:16px;border-radius:4px;max-width:440px;">
                    <div style="font-size:16px;font-weight:bold;color:#fde047;">${equippedWeapon.item_def_id} (+${equippedWeapon.upgrade_level})</div>
                    <div style="font-size:12px;color:#94a3b8;margin:6px 0 14px;">Next Tier: +${equippedWeapon.upgrade_level + 1} (+12% ATK) • Cost: 3 Aether Shards</div>
                    <button id="btnTemperWeapon" data-id="${equippedWeapon.instance_id}" style="background:#854d0e;border:1px solid #eab308;color:#fef08a;padding:8px 16px;font-family:'Cinzel';font-weight:bold;cursor:pointer;">TEMPER WEAPON</button>
                  </div>
                ` : '<div style="color:#ef4444;font-size:13px;">No weapon currently equipped to temper.</div>'}
              ` : `
                <h3 style="font-size:14px;color:#38bdf8;margin:0 0 8px;text-transform:uppercase;">Tinker's Alchemy Lab</h3>
                <p style="font-size:12px;color:#94a3b8;margin-bottom:16px;">Transmute raw Aether Shards and Cinder Ore into restorative tonics and tactical bombs.</p>
                <div style="display:grid;grid-template-columns:repeat(2, 1fr);gap:10px;">
                  <div style="background:#0c101c;border:1px solid #1e293b;padding:12px;border-radius:3px;">
                    <div style="font-weight:bold;font-size:13px;color:#38bdf8;">Aether Flask (Refill)</div>
                    <div style="font-size:11px;color:#94a3b8;margin:4px 0 8px;">Restores 45% Max HP • Cost: 2 Shards</div>
                    <button class="btn-craft" data-recipe="alch_flask" style="background:#0369a1;border:none;color:#fff;padding:4px 10px;font-size:11px;font-family:'Cinzel';cursor:pointer;">CRAFT</button>
                  </div>
                  <div style="background:#0c101c;border:1px solid #1e293b;padding:12px;border-radius:3px;">
                    <div style="font-weight:bold;font-size:13px;color:#f59e0b;">Overclock Bomb</div>
                    <div style="font-size:11px;color:#94a3b8;margin:4px 0 8px;">Deals massive Poise Damage • Cost: 2 Gears</div>
                    <button class="btn-craft" data-recipe="alch_bomb" style="background:#b45309;border:none;color:#fff;padding:4px 10px;font-size:11px;font-family:'Cinzel';cursor:pointer;">CRAFT</button>
                  </div>
                </div>
              `}
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btnCloseModal')!.onclick = () => this.close();

    document.getElementById('tabInv')!.onclick = () => { this.currentTab = 'inventory'; this.render(items, shards, gold); };
    document.getElementById('tabForge')!.onclick = () => { this.currentTab = 'forge'; this.render(items, shards, gold); };
    document.getElementById('tabAlch')!.onclick = () => { this.currentTab = 'alchemy'; this.render(items, shards, gold); };

    // Equip / Unequip handlers
    this.container.querySelectorAll('.btn-equip').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id')!;
        const slot = btn.getAttribute('data-slot')!;
        if (this.onEquip) this.onEquip(id, slot);
      });
    });

    this.container.querySelectorAll('.btn-unequip').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id')!;
        if (this.onUnequip) this.onUnequip(id);
      });
    });

    const btnTemper = document.getElementById('btnTemperWeapon');
    if (btnTemper) {
      btnTemper.onclick = () => {
        const id = btnTemper.getAttribute('data-id')!;
        if (this.onTemperWeapon) this.onTemperWeapon(id);
      };
    }

    // Loadout preset buttons
    const btnL1 = document.getElementById('btnLoadout1');
    if (btnL1) {
      btnL1.onclick = () => {
        this.activeLoadout = 1;
        if (this.onSwitchLoadout) this.onSwitchLoadout(1);
        this.render(items, shards, gold);
      };
    }

    const btnL2 = document.getElementById('btnLoadout2');
    if (btnL2) {
      btnL2.onclick = () => {
        this.activeLoadout = 2;
        if (this.onSwitchLoadout) this.onSwitchLoadout(2);
        this.render(items, shards, gold);
      };
    }

    // Auto-salvage junk items button
    const btnSalvage = document.getElementById('btnAutoSalvage');
    if (btnSalvage) {
      btnSalvage.onclick = () => {
        if (this.onAutoSalvage) this.onAutoSalvage();
      };
    }
  }
}
