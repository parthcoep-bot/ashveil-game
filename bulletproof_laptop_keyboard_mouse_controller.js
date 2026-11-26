/**
 * ============================================================================
 * AETHERIA: SHATTERED SPIRE — BULLETPROOF LAPTOP KEYBOARD & MOUSE CONTROLLER
 * ============================================================================
 * Fixes every common reason laptop keyboards stop working in HTML5/Vite games:
 *  1. Automatically blurs focused Lobby buttons/inputs when gameplay starts
 *     (prevents Spacebar re-clicking hidden buttons or blocking WASD).
 *  2. Tracks BOTH e.code ("KeyW") AND e.key ("w") so international keyboards,
 *     Caps Lock, and custom keybindings always register.
 *  3. Clears all held keys on window blur / Alt-Tab (prevents stuck movement).
 *  4. Prevents browser scrolling on Space / Arrow keys / Tab during gameplay.
 *  5. Built-in 150ms Input Buffer for crisp Blasphemous Parry & Combo timing.
 * ============================================================================
 */

export const DEFAULT_KEYBINDS = {
  moveUp:     ['KeyW', 'ArrowUp'],
  moveDown:   ['KeyS', 'ArrowDown'],
  moveLeft:   ['KeyA', 'ArrowLeft'],
  moveRight:  ['KeyD', 'ArrowRight'],
  attack:     ['Mouse0', 'KeyJ'],
  parry:      ['Mouse2', 'KeyK'],
  dodge:      ['Space', 'ShiftLeft', 'ShiftRight'],
  skill:      ['KeyQ', 'Digit1'],
  ultimate:   ['KeyE', 'Digit2'],
  interact:   ['KeyF', 'Enter'],
  heal:       ['KeyR', 'Digit3'],
  mount:      ['KeyX'],
  worldMap:   ['KeyM'],
  inventory:  ['KeyI', 'KeyB'],
  settings:   ['Escape']
};

export class InputController {
  constructor(canvas, onActionCallback = null) {
    this.canvas = canvas;
    this.onAction = onActionCallback;

    // Load saved custom keybinds or fall back to defaults
    this.keybinds = this.loadKeybinds();

    // Live state
    this.downCodes = new Set();
    this.downKeys = new Set();
    this.mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, left: false, right: false };
    this.joystick = { active: false, dx: 0, dy: 0 };
    this.actionBuffer = new Map(); // actionName -> timestamp (ms)
    this.bufferWindowMs = 150;
    this.gameActive = false;

    this.bindEvents();
  }

  /**
   * Call this the moment the player enters the game from the Lobby!
   * Blurs any focused <input> or <button> so keyboard events go straight to the game.
   */
  activateGameplayFocus() {
    this.gameActive = true;
    this.downCodes.clear();
    this.downKeys.clear();
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    if (this.canvas) {
      this.canvas.setAttribute('tabindex', '0');
      this.canvas.focus({ preventScroll: true });
    }
  }

  loadKeybinds() {
    try {
      const raw = localStorage.getItem('aetheria_keybinds_v2');
      if (raw) return { ...DEFAULT_KEYBINDS, ...JSON.parse(raw) };
    } catch (e) { /* Ignore storage errors */ }
    return JSON.parse(JSON.stringify(DEFAULT_KEYBINDS));
  }

  saveKeybinds() {
    try {
      localStorage.setItem('aetheria_keybinds_v2', JSON.stringify(this.keybinds));
    } catch (e) { /* Ignore storage errors */ }
  }

  remapAction(actionName, newCode) {
    if (!this.keybinds[actionName]) return;
    this.keybinds[actionName] = [newCode];
    this.saveKeybinds();
  }

  resetKeybinds() {
    this.keybinds = JSON.parse(JSON.stringify(DEFAULT_KEYBINDS));
    this.saveKeybinds();
  }

  /**
   * Returns true ONLY if the user is actively typing in a visible text field
   */
  isTypingInInput() {
    const el = document.activeElement;
    if (!el) return false;
    const tag = el.tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA') return false;
    // Ignore hidden inputs (like the lobby name field after lobby is hidden!)
    return el.offsetParent !== null;
  }

  matchesAction(actionName, code, keyLower) {
    const binds = this.keybinds[actionName] || [];
    for (const b of binds) {
      if (b === code) return true;
      // Fallback match for letter keys (e.g. "KeyW" matches "w")
      if (b.startsWith('Key') && b.slice(3).toLowerCase() === keyLower) return true;
    }
    return false;
  }

  triggerAction(actionName) {
    this.actionBuffer.set(actionName, performance.now());
    if (typeof this.onAction === 'function') {
      this.onAction(actionName);
    }
  }

  bindEvents() {
    // Capture-phase keydown on window ensures no UI wrapper accidentally swallows keys
    window.addEventListener('keydown', (e) => {
      if (this.isTypingInInput()) return;

      const code = e.code;
      const keyLower = (e.key || '').toLowerCase();

      // Prevent browser scrolling on gameplay keys
      if (this.gameActive && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(code)) {
        e.preventDefault();
      }

      const wasDown = this.downCodes.has(code);
      this.downCodes.add(code);
      if (keyLower) this.downKeys.add(keyLower);

      if (!this.gameActive || wasDown) return;

      // Dispatch discrete combat/UI actions
      const triggerActions = ['attack', 'parry', 'dodge', 'skill', 'ultimate', 'interact', 'heal', 'mount', 'worldMap', 'inventory', 'settings'];
      for (const act of triggerActions) {
        if (this.matchesAction(act, code, keyLower)) {
          this.triggerAction(act);
        }
      }
    }, true);

    window.addEventListener('keyup', (e) => {
      this.downCodes.delete(e.code);
      if (e.key) this.downKeys.delete(e.key.toLowerCase());
    }, true);

    // Clear stuck keys when switching tabs or minimizing
    window.addEventListener('blur', () => {
      this.downCodes.clear();
      this.downKeys.clear();
      this.mouse.left = false;
      this.mouse.right = false;
    });

    // Mouse aiming & Left/Right click combat
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    if (this.canvas) {
      this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
      this.canvas.addEventListener('mousedown', (e) => {
        if (!this.gameActive) return;
        this.activateGameplayFocus();
        if (e.button === 0) {
          this.mouse.left = true;
          this.triggerAction('attack');
        } else if (e.button === 2) {
          this.mouse.right = true;
          this.triggerAction('parry');
        }
      });
    }

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouse.left = false;
      if (e.button === 2) this.mouse.right = false;
    });
  }

  /**
   * Check if a movement/hold action is currently pressed
   */
  isActionDown(actionName) {
    if (this.isTypingInInput()) return false;
    const binds = this.keybinds[actionName] || [];
    for (const b of binds) {
      if (b === 'Mouse0' && this.mouse.left) return true;
      if (b === 'Mouse2' && this.mouse.right) return true;
      if (this.downCodes.has(b)) return true;
      if (b.startsWith('Key') && this.downKeys.has(b.slice(3).toLowerCase())) return true;
    }
    return false;
  }

  /**
   * Returns normalized { x, y } movement vector from Laptop Keyboard OR Mobile Joystick
   */
  getMoveVector() {
    if (this.joystick.active) {
      return { x: this.joystick.dx, y: this.joystick.dy };
    }
    let mx = 0;
    let my = 0;
    if (this.isActionDown('moveUp')) my -= 1;
    if (this.isActionDown('moveDown')) my += 1;
    if (this.isActionDown('moveLeft')) mx -= 1;
    if (this.isActionDown('moveRight')) mx += 1;

    const mag = Math.hypot(mx, my);
    if (mag > 0) {
      mx /= mag;
      my /= mag;
    }
    return { x: mx, y: my };
  }

  /**
   * Consume buffered combat input (for crisp Blasphemous parry & combo chaining)
   */
  consumeBufferedAction(actionName) {
    const ts = this.actionBuffer.get(actionName);
    if (!ts) return false;
    if (performance.now() - ts <= this.bufferWindowMs) {
      this.actionBuffer.delete(actionName);
      return true;
    }
    this.actionBuffer.delete(actionName);
    return false;
  }
}