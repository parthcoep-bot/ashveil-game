// ============================================================================
// AETHERIA: SHATTERED SPIRE - CUSTOM INPUT, NIPPLEJS JOYSTICK & KEYBIND MANAGER
// ============================================================================
// Features:
// - Dynamic action mapping powered by `aetheria_world_dataset.json`
// - Dynamic Floating Mobile Joystick powered by `nipplejs` (`mode: 'dynamic'`)
// - Kenney Input Prompt badges & Game-icons.net SVG element icons from `assets_manifest.json`
// - Press-Any-Key capture mode with conflict resolution
// - Persistent storage to `localStorage` under `aetheria_keybinds_v1`
// - Live HUD button label updates (e.g. Parry -> 'RMB' or 'SHIFT')
// - Mobile touch layout customization (scale, opacity, left-handed mode)

import nipplejs from 'nipplejs';
import worldDataset from '../data/aetheria_world_dataset.json';
import assetsManifest from '../data/assets_manifest.json';

export type ActionName =
  | 'moveUp'
  | 'moveDown'
  | 'moveLeft'
  | 'moveRight'
  | 'lightAttack'
  | 'parry'
  | 'dodge'
  | 'signatureSkill'
  | 'ultimateArt'
  | 'executeOrInteract'
  | 'quickHeal'
  | 'cycleSoulCore'
  | 'worldMap'
  | 'inventory'
  | 'questJournal'
  | 'partyPing'
  | 'pauseSettings';

export interface KeybindDef {
  label: string;
  primary: string;
  secondary: string | null;
  category: 'Movement' | 'Combat' | 'Items' | 'Interface' | 'Multiplayer';
}

export interface KeyPromptInfo {
  label: string;
  key: string;
  iconUrl?: string;
  isMouse: boolean;
}

const STORAGE_KEY = 'aetheria_keybinds_v1';
const SETTINGS_STORAGE_KEY = 'aetheria_settings_v1';

export class InputManager {
  private static instance: InputManager;
  public keybinds: Record<ActionName, KeybindDef>;
  public activeKeys: Set<string> = new Set();
  public pressedThisFrame: Set<string> = new Set();
  public releasedThisFrame: Set<string> = new Set();

  public downCodes: Set<string> = new Set();
  public downKeys: Set<string> = new Set();
  public actionBuffer: Map<string, number> = new Map();
  public bufferWindowMs: number = 150;
  public gameActive: boolean = false;

  public mousePos = { x: 0, y: 0 };
  public capturingAction: { action: ActionName; slot: 'primary' | 'secondary' } | null = null;
  private captureCallback: ((assignedKey: string) => void) | null = null;

  // NippleJS Virtual Joystick
  public joystickVector = { x: 0, y: 0 };
  private nippleInstance: any = null;

  // Mobile Settings
  public settings = {
    hudScale: 1.0,
    mobileButtonOpacity: 0.85,
    mobileAutoAim: true,
    mobileLeftHandedMode: false,
    showDamageNumbers: true,
    screenShakeIntensity: 0.85
  };

  private constructor() {
    this.keybinds = JSON.parse(JSON.stringify(worldDataset.defaultKeybindings));
    this.loadFromStorage();
    this.initListeners();
  }

  public static get(): InputManager {
    if (!InputManager.instance) {
      InputManager.instance = new InputManager();
    }
    return InputManager.instance;
  }

  /**
   * Call this the moment the player enters the game from the Lobby!
   * Blurs any focused <input> or <button> so keyboard events go straight to the game.
   */
  public activateGameplayFocus(canvas?: HTMLCanvasElement | null) {
    this.gameActive = true;
    this.activeKeys.clear();
    this.downCodes.clear();
    this.downKeys.clear();
    this.pressedThisFrame.clear();
    this.releasedThisFrame.clear();

    if (document.activeElement && typeof (document.activeElement as HTMLElement).blur === 'function') {
      (document.activeElement as HTMLElement).blur();
    }
    const c = canvas || document.getElementById('gameCanvas') as HTMLCanvasElement;
    if (c) {
      c.setAttribute('tabindex', '0');
      c.focus({ preventScroll: true });
    }
  }

  /**
   * Returns true ONLY if the user is actively typing in a visible text field
   */
  public isTypingInInput(): boolean {
    const el = document.activeElement as HTMLElement | null;
    if (!el) return false;
    const tag = el.tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA') return false;
    // Ignore hidden inputs (like the lobby name field after lobby is hidden!)
    return el.offsetParent !== null;
  }

  public triggerAction(actionName: string) {
    this.actionBuffer.set(actionName, performance.now());
  }

  /**
   * Consume buffered combat input (for crisp Blasphemous parry & combo chaining)
   */
  public consumeBufferedAction(actionName: string): boolean {
    const ts = this.actionBuffer.get(actionName);
    if (!ts) return false;
    if (performance.now() - ts <= this.bufferWindowMs) {
      this.actionBuffer.delete(actionName);
      return true;
    }
    this.actionBuffer.delete(actionName);
    return false;
  }

  private initListeners() {
    window.addEventListener('keydown', (e) => {
      if (this.isTypingInInput()) return;

      const code = e.code;
      const keyLower = (e.key || '').toLowerCase();

      // Prevent browser scrolling on gameplay keys during active play
      if (this.gameActive && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(code)) {
        e.preventDefault();
      }

      if (this.capturingAction) {
        e.preventDefault();
        e.stopPropagation();
        this.finishCapture(code);
        return;
      }

      if (!this.activeKeys.has(code)) {
        this.pressedThisFrame.add(code);
      }
      this.activeKeys.add(code);
      this.downCodes.add(code);
      if (keyLower) {
        this.downKeys.add(keyLower);
        this.activeKeys.add(`Key_${keyLower}`);
      }
    }, true);

    window.addEventListener('keyup', (e) => {
      this.activeKeys.delete(e.code);
      this.downCodes.delete(e.code);
      if (e.key) {
        const keyLower = e.key.toLowerCase();
        this.downKeys.delete(keyLower);
        this.activeKeys.delete(`Key_${keyLower}`);
      }
      this.releasedThisFrame.add(e.code);
      if (e.code === 'Tab') {
        document.getElementById('radialWheelModal')?.classList.add('hidden');
      }
    }, true);

    // Clear stuck keys when switching tabs or minimizing
    window.addEventListener('blur', () => {
      this.activeKeys.clear();
      this.downCodes.clear();
      this.downKeys.clear();
      this.pressedThisFrame.clear();
      this.releasedThisFrame.clear();
    });

    window.addEventListener('mousedown', (e) => {
      const code = `Mouse${e.button}`;
      if (this.capturingAction) {
        e.preventDefault();
        e.stopPropagation();
        this.finishCapture(code);
        return;
      }

      if (!this.activeKeys.has(code)) {
        this.pressedThisFrame.add(code);
      }
      this.activeKeys.add(code);
      this.downCodes.add(code);
    });

    window.addEventListener('mouseup', (e) => {
      const code = `Mouse${e.button}`;
      this.activeKeys.delete(code);
      this.downCodes.delete(code);
      this.releasedThisFrame.add(code);
    });

    window.addEventListener('mousemove', (e) => {
      this.mousePos.x = e.clientX;
      this.mousePos.y = e.clientY;
    });

    window.addEventListener('contextmenu', (e) => {
      e.preventDefault();
    });
  }

  // =========================================================================
  // NIPPLEJS DYNAMIC FLOATING VIRTUAL JOYSTICK
  // =========================================================================
  public initDynamicJoystick(container: HTMLElement) {
    if (this.nippleInstance) {
      try {
        this.nippleInstance.destroy();
      } catch (e) {}
      this.nippleInstance = null;
    }

    try {
      this.nippleInstance = nipplejs.create({
        zone: container,
        mode: 'dynamic',
        color: assetsManifest.engineConfig.mobileControls.zoneColor ?? '#38bdf8',
        size: assetsManifest.engineConfig.mobileControls.joystickSizePx ?? 110,
        fadeTime: 200,
        catchDistance: 150
      });

      this.nippleInstance.on('move', (_evt: any, data: any) => {
        if (data && data.vector) {
          // Normalize (dx, dy) where screen Y is inverted
          this.joystickVector.x = data.vector.x;
          this.joystickVector.y = -data.vector.y;
        }
      });

      this.nippleInstance.on('end', () => {
        this.joystickVector.x = 0;
        this.joystickVector.y = 0;
      });
    } catch (e) {
      console.warn('NippleJS joystick initialization failed, fallback active', e);
    }
  }

  // Calculate composite movement vector from keyboard + joystick
  public getMoveVector(): { x: number; y: number } {
    let dx = 0;
    let dy = 0;

    const left = this.isActionDown('moveLeft') || this.activeKeys.has('KeyA') || this.activeKeys.has('ArrowLeft') || this.downCodes.has('ArrowLeft') || this.downKeys.has('arrowleft') || this.downKeys.has('a');
    const right = this.isActionDown('moveRight') || this.activeKeys.has('KeyD') || this.activeKeys.has('ArrowRight') || this.downCodes.has('ArrowRight') || this.downKeys.has('arrowright') || this.downKeys.has('d');
    const up = this.isActionDown('moveUp') || this.activeKeys.has('KeyW') || this.activeKeys.has('ArrowUp') || this.downCodes.has('ArrowUp') || this.downKeys.has('arrowup') || this.downKeys.has('w');
    const down = this.isActionDown('moveDown') || this.activeKeys.has('KeyS') || this.activeKeys.has('ArrowDown') || this.downCodes.has('ArrowDown') || this.downKeys.has('arrowdown') || this.downKeys.has('s');

    if (left) dx -= 1;
    if (right) dx += 1;
    if (up) dy -= 1;
    if (down) dy += 1;

    // Apply analog joystick vector if active
    if (Math.abs(this.joystickVector.x) > 0.05 || Math.abs(this.joystickVector.y) > 0.05) {
      dx = this.joystickVector.x;
      dy = this.joystickVector.y;
    }

    const len = Math.hypot(dx, dy);
    if (len > 1) {
      dx /= len;
      dy /= len;
    }

    return { x: dx, y: dy };
  }

  // Clear single-frame press/release buffers (call once at end of frame)
  public postUpdate() {
    this.pressedThisFrame.clear();
    this.releasedThisFrame.clear();
  }

  // Action queries
  public isActionDown(action: ActionName): boolean {
    const bind = this.keybinds[action];
    if (!bind) return false;
    return !!(
      (bind.primary && this.activeKeys.has(bind.primary)) ||
      (bind.secondary && this.activeKeys.has(bind.secondary))
    );
  }

  public isActionPressed(action: ActionName): boolean {
    const bind = this.keybinds[action];
    if (!bind) return false;
    return !!(
      (bind.primary && this.pressedThisFrame.has(bind.primary)) ||
      (bind.secondary && this.pressedThisFrame.has(bind.secondary))
    );
  }

  public isActionReleased(action: ActionName): boolean {
    const bind = this.keybinds[action];
    if (!bind) return false;
    return !!(
      (bind.primary && this.releasedThisFrame.has(bind.primary)) ||
      (bind.secondary && this.releasedThisFrame.has(bind.secondary))
    );
  }

  // Remapping & Capture
  public startCapture(action: ActionName, slot: 'primary' | 'secondary', onComplete: (key: string) => void) {
    this.capturingAction = { action, slot };
    this.captureCallback = onComplete;
  }

  private finishCapture(newKey: string) {
    if (!this.capturingAction) return;
    const { action, slot } = this.capturingAction;

    // Resolve conflicts: swap if newKey is already used
    for (const [otherAct, def] of Object.entries(this.keybinds)) {
      if (otherAct !== action) {
        if (def.primary === newKey) {
          def.primary = this.keybinds[action][slot] || '';
        } else if (def.secondary === newKey) {
          def.secondary = this.keybinds[action][slot] || null;
        }
      }
    }

    this.keybinds[action][slot] = newKey;
    this.saveToStorage();

    if (this.captureCallback) {
      this.captureCallback(newKey);
    }
    this.capturingAction = null;
    this.captureCallback = null;
  }

  public resetToDefaults() {
    this.keybinds = JSON.parse(JSON.stringify(worldDataset.defaultKeybindings));
    this.saveToStorage();
  }

  // User-friendly key display label
  public getKeyDisplayLabel(action: ActionName): string {
    const bind = this.keybinds[action];
    if (!bind || !bind.primary) return 'NONE';

    const k = bind.primary;
    if (k === 'Mouse0') return 'LMB';
    if (k === 'Mouse1') return 'MMB';
    if (k === 'Mouse2') return 'RMB';
    if (k.startsWith('Key')) return k.replace('Key', '');
    if (k.startsWith('Digit')) return k.replace('Digit', '');
    if (k === 'Space') return 'SPACE';
    if (k === 'ShiftLeft' || k === 'ShiftRight') return 'SHIFT';
    if (k === 'ControlLeft' || k === 'ControlRight') return 'CTRL';
    return k.toUpperCase();
  }

  // Prompt Info with Kenney icon fallback from assets_manifest.json
  public getKeyPromptInfo(action: ActionName): KeyPromptInfo {
    const bind = this.keybinds[action];
    const key = bind?.primary || '';
    const label = this.getKeyDisplayLabel(action);
    const prompts: Record<string, string> = assetsManifest.uiIcons.inputPrompts;
    const iconUrl = prompts[key];
    const isMouse = key.startsWith('Mouse');

    return {
      label,
      key,
      iconUrl,
      isMouse
    };
  }

  // Get SVG icon path and tint for elemental Soul Cores
  public getElementSvgInfo(element: string): { icon: string; tint: string } {
    const elements: Record<string, { icon: string; tint: string }> = assetsManifest.uiIcons.elements;
    return elements[element] || { icon: 'icons/skills/star-swirl.svg', tint: '#a855f7' };
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.keybinds));
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.settings));
    } catch (e) {
      console.warn('Failed to save keybinds to storage', e);
    }
  }

  private loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const loaded = JSON.parse(raw);
        this.keybinds = { ...this.keybinds, ...loaded };
      }
      const rawSet = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (rawSet) {
        const loadedSet = JSON.parse(rawSet);
        this.settings = { ...this.settings, ...loadedSet };
      }
    } catch (e) {
      console.warn('Failed to load keybinds from storage', e);
    }
  }
}
