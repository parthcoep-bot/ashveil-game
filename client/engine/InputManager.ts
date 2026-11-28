// ============================================================================
// AETHERIA: SHATTERED SPIRE — CROSS-PLATFORM INPUT & 150MS BUFFER MANAGER
// ============================================================================

export interface KeymapConfig {
  moveUp: string;
  moveDown: string;
  moveLeft: string;
  moveRight: string;
  attack: string;
  parry: string;
  dodge: string;
  skill: string;
  ultimate: string;
  executeOrInteract: string;
  flask: string;
  swapCore: string;
  steed: string;
  lockOn: string;
  photoMode: string;
}

export class InputManager {
  private static instance: InputManager | null = null;
  public keysDown: Set<string> = new Set();
  public mouse = { x: 0, y: 0, down: false, rightDown: false };
  public inputBuffer: Array<{ action: string; time: number }> = [];
  public bufferWindowMs = 160;
  public lockedTargetId: string | null = null;
  public photoModeActive = false;

  // Key mappings persisted in localStorage
  public keymap: KeymapConfig = {
    moveUp: 'KeyW',
    moveDown: 'KeyS',
    moveLeft: 'KeyA',
    moveRight: 'KeyD',
    attack: 'Mouse0',
    parry: 'Mouse2',
    dodge: 'Space',
    skill: 'KeyQ',
    ultimate: 'KeyE',
    executeOrInteract: 'KeyF',
    flask: 'KeyR',
    swapCore: 'Tab',
    steed: 'KeyX',
    lockOn: 'KeyV',
    photoMode: 'F9'
  };

  public onActionTriggered?: (action: string) => void;
  public onToggleLockOn?: () => void;
  public onTogglePhotoMode?: () => void;

  private constructor() {
    this.loadKeymap();
    this.setupListeners();
  }

  public static getInstance(): InputManager {
    if (!InputManager.instance) InputManager.instance = new InputManager();
    return InputManager.instance;
  }

  private loadKeymap() {
    try {
      const saved = localStorage.getItem('aetheria_keymap');
      if (saved) {
        this.keymap = { ...this.keymap, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore
    }
  }

  public saveKeymap(newMap: Partial<KeymapConfig>) {
    this.keymap = { ...this.keymap, ...newMap };
    localStorage.setItem('aetheria_keymap', JSON.stringify(this.keymap));
  }

  private setupListeners() {
    window.addEventListener('keydown', (e) => {
      // Don't intercept if typing in chat/input form
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      this.keysDown.add(e.code);

      // Check actions
      const act = this.getActionForKey(e.code);
      if (act) {
        this.bufferAction(act);
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keysDown.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keysDown.clear(); // Prevents stuck keys on window switch
    });

    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    window.addEventListener('mousedown', (e) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'BUTTON' || tag === 'INPUT') return;

      if (e.button === 0) {
        this.mouse.down = true;
        this.bufferAction('attack');
      } else if (e.button === 1) {
        // Middle click = Smart Target Lock-On toggle
        e.preventDefault();
        if (this.onToggleLockOn) this.onToggleLockOn();
        this.bufferAction('lockOn');
      } else if (e.button === 2) {
        this.mouse.rightDown = true;
        this.bufferAction('parry');
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouse.down = false;
      else if (e.button === 2) this.mouse.rightDown = false;
    });

    window.addEventListener('contextmenu', (e) => {
      e.preventDefault(); // Prevent right-click browser menu
    });
  }

  public bufferAction(action: string) {
    const now = Date.now();
    this.inputBuffer.push({ action, time: now });
    if (this.onActionTriggered) this.onActionTriggered(action);
  }

  public consumeBufferedAction(action: string): boolean {
    const now = Date.now();
    this.inputBuffer = this.inputBuffer.filter(inp => now - inp.time <= this.bufferWindowMs);
    const idx = this.inputBuffer.findIndex(inp => inp.action === action);
    if (idx !== -1) {
      this.inputBuffer.splice(idx, 1);
      return true;
    }
    return false;
  }

  public getMovementVector(): { mx: number; my: number } {
    let mx = 0;
    let my = 0;
    if (this.keysDown.has(this.keymap.moveUp)) my -= 1;
    if (this.keysDown.has(this.keymap.moveDown)) my += 1;
    if (this.keysDown.has(this.keymap.moveLeft)) mx -= 1;
    if (this.keysDown.has(this.keymap.moveRight)) mx += 1;
    return { mx, my };
  }

  private getActionForKey(code: string): string | null {
    if (code === this.keymap.dodge) return 'dodge';
    if (code === this.keymap.skill) return 'skill';
    if (code === this.keymap.ultimate) return 'ultimate';
    if (code === this.keymap.executeOrInteract) return 'executeOrInteract';
    if (code === this.keymap.flask) return 'flask';
    if (code === this.keymap.swapCore) return 'swapCore';
    if (code === this.keymap.steed) return 'steed';
    if (code === this.keymap.lockOn) {
      if (this.onToggleLockOn) this.onToggleLockOn();
      return 'lockOn';
    }
    if (code === this.keymap.photoMode) {
      this.photoModeActive = !this.photoModeActive;
      if (this.onTogglePhotoMode) this.onTogglePhotoMode();
      return 'photoMode';
    }
    return null;
  }
}
