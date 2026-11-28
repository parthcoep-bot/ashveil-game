// ============================================================================
// AETHERIA: SHATTERED SPIRE - GLITCH-FREE POLISH & EDGE-CASE SAFETY GUARDS
// ============================================================================
// 1. Automatic Unstuck Safety Guard:
//    - Real-time trapped detection (inside walls, out-of-bounds, or NaN coords).
//    - Automatic concentric floor search (24px - 320px) to nearest legal tile.
//    - Fallback to nearest Aether Shrine if player is completely encased in walls.
//    - /unstuck command & Pause Menu "Return to Nearest Shrine" integration.
// 2. Web Audio API Unlocker:
//    - Universal touch/click/keypress unlocking across desktop, mobile & iframes (itch.io).
//    - Silent 1-sample buffer playback for iOS Safari & WebKit requirements.
//    - Visibilitychange auto-resume for tab switching.
// 3. Global Error Boundary & WebGL Context Loss Recovery:
//    - window.onerror & unhandledrejection handlers for transient shader/audio failures.
//    - WebGL webglcontextlost / webglcontextrestored listeners with preventDefault().
//    - Seamless fallback to 2D Canvas Fallback mode if WebGL GPU context drops.

import { graphicsPipeline } from '../graphics/GraphicsPipeline';
import { graphicsSettings } from '../graphics/GraphicsSettings';

// ============================================================================
// 1. AUTOMATIC UNSTUCK SAFETY GUARD
// ============================================================================

export interface UnstuckPlayerEntity {
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  dashTime?: number;
  radius?: number;
  lastShrine?: { x: number; y: number; name?: string };
}

export interface UnstuckContext {
  isColliding: (x: number, y: number, radius?: number) => boolean;
  isWalkable?: (x: number, y: number) => boolean;
  getNearestShrine?: (x: number, y: number) => { x: number; y: number; name?: string } | null;
  spawnParticles?: (x: number, y: number, color: string, count: number, speed: number, life: number) => void;
  playSound?: (sfx: string) => void;
  showToast?: (message: string, type?: 'info' | 'success' | 'warn' | 'error') => void;
  worldBounds?: { minX: number; minY: number; maxX: number; maxY: number };
}

export class UnstuckSafetyGuard {
  private static instance: UnstuckSafetyGuard;

  public trappedDuration = 0;
  public lastSafePosition: { x: number; y: number } = { x: 32000, y: 32000 };
  public maxTrappedTime = 0.5; // Trigger unstuck if trapped for > 0.5s

  public static getInstance(): UnstuckSafetyGuard {
    if (!UnstuckSafetyGuard.instance) {
      UnstuckSafetyGuard.instance = new UnstuckSafetyGuard();
    }
    return UnstuckSafetyGuard.instance;
  }

  /**
   * Evaluates the player's position each frame and triggers unstuck protection if trapped.
   * @returns true if an unstuck correction occurred this frame.
   */
  public checkPlayer(player: UnstuckPlayerEntity, dt: number, context: UnstuckContext): boolean {
    if (!player) return false;

    // 1. Instant rescue for NaN / non-finite coordinates
    if (isNaN(player.x) || isNaN(player.y) || !isFinite(player.x) || !isFinite(player.y)) {
      console.warn('[UnstuckGuard] Player coordinates became NaN or non-finite! Rescuing instantly...');
      this.rescuePlayer(player, context, 'nan_coordinates');
      this.trappedDuration = 0;
      return true;
    }

    const radius = player.radius || 18;
    const bounds = context.worldBounds || { minX: 100, minY: 100, maxX: 64000, maxY: 64000 };

    // 2. Check out-of-bounds
    const isOutOfBounds =
      player.x < bounds.minX ||
      player.y < bounds.minY ||
      player.x > bounds.maxX ||
      player.y > bounds.maxY;

    // 3. Check inside solid collision walls
    const isInsideWall = context.isColliding(player.x, player.y, radius);
    const isNotWalkable = context.isWalkable ? !context.isWalkable(player.x, player.y) : false;

    const isTrapped = isOutOfBounds || isInsideWall || isNotWalkable;

    if (isTrapped) {
      this.trappedDuration += dt;
      if (this.trappedDuration >= this.maxTrappedTime) {
        console.warn(`[UnstuckGuard] Player trapped inside wall/bounds for ${this.trappedDuration.toFixed(2)}s! Rescuing...`);
        this.rescuePlayer(player, context, isOutOfBounds ? 'out_of_bounds' : 'wall_collision');
        this.trappedDuration = 0;
        return true;
      }
    } else {
      // Safely decay trapped timer and record latest safe coordinate
      this.trappedDuration = Math.max(0, this.trappedDuration - dt * 2);
      this.lastSafePosition = { x: player.x, y: player.y };
    }

    return false;
  }

  /**
   * Automatically repositions player to the nearest legal floor tile or nearest shrine.
   */
  public rescuePlayer(
    player: UnstuckPlayerEntity,
    context: UnstuckContext,
    reason: 'nan_coordinates' | 'wall_collision' | 'out_of_bounds' | 'manual'
  ): { x: number; y: number } {
    const oldX = isNaN(player.x) ? this.lastSafePosition.x : player.x;
    const oldY = isNaN(player.y) ? this.lastSafePosition.y : player.y;

    let target: { x: number; y: number } | null = null;

    // For wall entrapment, attempt to find the nearest legal floor tile first
    if (reason === 'wall_collision') {
      target = this.findNearestLegalFloorTile(oldX, oldY, player.radius || 18, context);
    }

    // If no floor tile found or for other reasons, fall back to nearest shrine or last safe position
    if (!target) {
      if (context.getNearestShrine) {
        const nearestShrine = context.getNearestShrine(oldX, oldY);
        if (nearestShrine) {
          target = { x: nearestShrine.x, y: nearestShrine.y };
        }
      }
    }

    if (!target && player.lastShrine) {
      target = { x: player.lastShrine.x, y: player.lastShrine.y };
    }

    if (!target) {
      target = { ...this.lastSafePosition };
    }

    // Apply repositioning
    player.x = target.x;
    player.y = target.y;
    player.vx = 0;
    player.vy = 0;
    if (player.dashTime) player.dashTime = 0;

    // Visual & audio feedback
    if (context.spawnParticles) {
      if (!isNaN(oldX) && !isNaN(oldY)) {
        context.spawnParticles(oldX, oldY, '#cfa95e', 24, 160, 0.5);
      }
      context.spawnParticles(target.x, target.y, '#4ade80', 32, 180, 0.6);
    }

    if (context.playSound) {
      context.playSound('shrine');
    }

    if (context.showToast) {
      const msg =
        reason === 'nan_coordinates'
          ? '✦ Safety Guard: Recovered from coordinate distortion! ✦'
          : reason === 'manual'
            ? '✦ /unstuck: Safely relocated to nearest Aether Shrine ✦'
            : '🛡️ Safety Guard: Automatically pushed to safe floor ground!';
      context.showToast(msg, 'info');
    }

    return target;
  }

  /**
   * Concentric radial search to find the nearest legal non-colliding floor position.
   */
  public findNearestLegalFloorTile(
    startX: number,
    startY: number,
    radius: number,
    context: UnstuckContext
  ): { x: number; y: number } | null {
    const searchRadii = [24, 48, 72, 96, 128, 160, 200, 256, 320];
    const anglesCount = 16;
    const angleStep = (Math.PI * 2) / anglesCount;
    const bounds = context.worldBounds || { minX: 100, minY: 100, maxX: 64000, maxY: 64000 };

    for (const r of searchRadii) {
      for (let i = 0; i < anglesCount; i++) {
        const ang = i * angleStep;
        const candX = startX + Math.cos(ang) * r;
        const candY = startY + Math.sin(ang) * r;

        // Check bounds
        if (candX < bounds.minX || candY < bounds.minY || candX > bounds.maxX || candY > bounds.maxY) {
          continue;
        }

        // Check collisions & walkability
        if (!context.isColliding(candX, candY, radius)) {
          if (!context.isWalkable || context.isWalkable(candX, candY)) {
            return { x: candX, y: candY };
          }
        }
      }
    }

    return null;
  }

  /**
   * Teleports player directly to nearest Shrine (e.g., from /unstuck or Pause Menu button).
   */
  public returnToNearestShrine(player: UnstuckPlayerEntity, context: UnstuckContext): boolean {
    if (!player) return false;

    let target: { x: number; y: number; name?: string } | null = null;
    if (context.getNearestShrine) {
      target = context.getNearestShrine(player.x, player.y);
    }
    if (!target && player.lastShrine) {
      target = { ...player.lastShrine };
    }

    if (!target) {
      target = { x: 32000, y: 32000, name: 'Sanctum' };
    }

    const oldX = player.x;
    const oldY = player.y;

    player.x = target.x;
    player.y = target.y;
    player.vx = 0;
    player.vy = 0;
    if (player.dashTime) player.dashTime = 0;
    this.trappedDuration = 0;
    this.lastSafePosition = { x: target.x, y: target.y };

    if (context.spawnParticles) {
      context.spawnParticles(oldX, oldY, '#38bdf8', 20, 140, 0.4);
      context.spawnParticles(target.x, target.y, '#cfa95e', 36, 200, 0.6);
    }

    if (context.playSound) {
      context.playSound('shrine');
    }

    if (context.showToast) {
      context.showToast(`✦ Relocated to ${target.name || 'Nearest Aether Shrine'} ✦`, 'success');
    }

    return true;
  }

  /**
   * Registers global console / chat / command bindings (/unstuck, window.unstuck, etc.).
   */
  public registerGlobalCommands(
    getPlayer: () => UnstuckPlayerEntity | null,
    getContext: () => UnstuckContext
  ): void {
    if (typeof window === 'undefined') return;

    const executeUnstuck = () => {
      const p = getPlayer();
      if (!p) {
        console.warn('[UnstuckGuard] No active player found to unstuck.');
        return false;
      }
      return this.returnToNearestShrine(p, getContext());
    };

    (window as any).unstuck = executeUnstuck;
    (window as any).__unstuck = executeUnstuck;
    (window as any).__returnToNearestShrine = executeUnstuck;

    // Chat / Console command parser
    (window as any).__executeCommand = (input: string) => {
      const trimmed = (input || '').trim().toLowerCase();
      if (trimmed === '/unstuck' || trimmed === 'unstuck') {
        return executeUnstuck();
      }
      return false;
    };

    // Global key listener for quick /unstuck typing
    let recentKeys = '';
    window.addEventListener('keydown', (e) => {
      // Don't capture when user is typing in standard inputs
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        if (e.key === 'Enter') {
          const val = (target as HTMLInputElement).value || '';
          if (val.trim().toLowerCase() === '/unstuck') {
            executeUnstuck();
            (target as HTMLInputElement).value = '';
          }
        }
        return;
      }

      // Typing /unstuck directly in-game
      if (e.key.length === 1 || e.key === 'Enter' || e.key === '/') {
        recentKeys = (recentKeys + e.key.toLowerCase()).slice(-12);
        if (recentKeys.endsWith('/unstuck') || recentKeys.endsWith('unstuck')) {
          executeUnstuck();
          recentKeys = '';
        }
      }
    });
  }
}

// ============================================================================
// 2. WEB AUDIO API UNLOCKER
// ============================================================================

export class WebAudioUnlocker {
  private static instance: WebAudioUnlocker;
  private isUnlocked = false;
  private attached = false;

  public static getInstance(): WebAudioUnlocker {
    if (!WebAudioUnlocker.instance) {
      WebAudioUnlocker.instance = new WebAudioUnlocker();
    }
    return WebAudioUnlocker.instance;
  }

  /**
   * Installs universal audio unlocking listeners across desktop, mobile, and iframe embeds (itch.io).
   */
  public install(onUnlocked?: () => void): void {
    if (typeof window === 'undefined' || this.attached) return;
    this.attached = true;

    const unlockEvents = ['pointerdown', 'keydown', 'touchstart', 'mousedown', 'touchend', 'click'];

    const tryUnlock = () => {
      if (this.isUnlocked) return;

      // Ensure iframe embed receives user focus
      try {
        if (window.top !== window.self) {
          window.focus();
        }
      } catch (e) {
        // Cross-origin iframe boundary
      }

      // 1. Gather all potential AudioContext instances
      const contexts: AudioContext[] = [];

      // Howler Context
      const howlerGlobal = (window as any).Howler;
      if (howlerGlobal && howlerGlobal.ctx) {
        contexts.push(howlerGlobal.ctx);
      }

      // Game's standalone AudioEngine context
      const audioEngine = (window as any).AudioEngine;
      if (audioEngine) {
        if (typeof audioEngine.init === 'function') audioEngine.init();
        if (audioEngine.ctx) contexts.push(audioEngine.ctx);
      }

      // Any custom window context
      if ((window as any).__gameAudioCtx) {
        contexts.push((window as any).__gameAudioCtx);
      }

      let anyUnlocked = false;

      for (const ctx of contexts) {
        if (!ctx) continue;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }

        // iOS Safari / WebKit 1-sample silent buffer unlock requirement
        try {
          const buffer = ctx.createBuffer(1, 1, 22050);
          const source = ctx.createBufferSource();
          source.buffer = buffer;
          source.connect(ctx.destination);
          source.start(0);
        } catch (e) {}

        if (ctx.state === 'running') {
          anyUnlocked = true;
        }
      }

      this.isUnlocked = true;
      (window as any).__audioUnlocked = true;

      // Cleanup one-time listeners
      unlockEvents.forEach((evt) => {
        window.removeEventListener(evt, tryUnlock, true);
        document.removeEventListener(evt, tryUnlock, true);
      });

      if (onUnlocked) onUnlocked();
      console.log('[WebAudioUnlocker] AudioContext unlocked successfully across interaction bus.');
    };

    unlockEvents.forEach((evt) => {
      window.addEventListener(evt, tryUnlock, { capture: true, passive: true });
      document.addEventListener(evt, tryUnlock, { capture: true, passive: true });
    });

    // Auto-resume if tab loses and regains focus (e.g. mobile browser task switching)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        const howlerGlobal = (window as any).Howler;
        if (howlerGlobal && howlerGlobal.ctx && howlerGlobal.ctx.state === 'suspended') {
          howlerGlobal.ctx.resume().catch(() => {});
        }
        const audioEngine = (window as any).AudioEngine;
        if (audioEngine && audioEngine.ctx && audioEngine.ctx.state === 'suspended') {
          audioEngine.ctx.resume().catch(() => {});
        }
      }
    });
  }

  public getUnlockedStatus(): boolean {
    return this.isUnlocked;
  }
}

// ============================================================================
// 3. GLOBAL ERROR BOUNDARY & WEBGL CONTEXT LOSS RECOVERY
// ============================================================================

export interface ErrorBoundaryOptions {
  onContextLost?: () => void;
  onContextRestored?: () => void;
  showToast?: (message: string, type: 'info' | 'success' | 'warn' | 'error') => void;
}

export class ErrorBoundaryAndContextRecovery {
  private static instance: ErrorBoundaryAndContextRecovery;
  private installed = false;
  private isContextLost = false;

  public static getInstance(): ErrorBoundaryAndContextRecovery {
    if (!ErrorBoundaryAndContextRecovery.instance) {
      ErrorBoundaryAndContextRecovery.instance = new ErrorBoundaryAndContextRecovery();
    }
    return ErrorBoundaryAndContextRecovery.instance;
  }

  /**
   * Installs global error boundary and WebGL context loss listeners.
   */
  public install(options?: ErrorBoundaryOptions): void {
    if (typeof window === 'undefined' || this.installed) return;
    this.installed = true;

    // 1. Global Window Error Boundary
    window.addEventListener('error', (event) => {
      const msg = event.message || String(event.error);
      const isWebGLShaderError =
        msg.includes('WebGL') ||
        msg.includes('glCreateShader') ||
        msg.includes('compileShader') ||
        msg.includes('linkProgram') ||
        msg.includes('uniform') ||
        msg.includes('drawArrays');

      const isAudioError =
        msg.includes('AudioContext') ||
        msg.includes('decodeAudioData') ||
        msg.includes('AudioNode');

      if (isWebGLShaderError) {
        console.warn('[ErrorBoundary] Transient WebGL shader error caught:', msg);
        graphicsPipeline.fallbackToPerformance();
        if (options?.showToast) {
          options.showToast('⚠️ Graphics fallback: Switched to 2D Canvas Fallback.', 'warn');
        }
        event.preventDefault();
        return;
      }

      if (isAudioError) {
        console.warn('[ErrorBoundary] Transient Web Audio error caught:', msg);
        event.preventDefault();
        return;
      }

      // Suppress unhandled runtime exception popups from freezing the main loop
      console.warn('[ErrorBoundary] Handled uncaught exception safely:', msg);
    });

    // 2. Unhandled Promise Rejections (e.g., interrupted audio fetch/decode)
    window.addEventListener('unhandledrejection', (event) => {
      const reason = event.reason ? String(event.reason.message || event.reason) : 'Unknown Promise Rejection';
      if (reason.includes('audio') || reason.includes('WebGL') || reason.includes('AbortError')) {
        console.warn('[ErrorBoundary] Handled transient unhandled rejection safely:', reason);
        event.preventDefault();
      }
    });

    // 3. WebGL Context Loss Recovery
    this.attachContextLossListeners(options);
  }

  /**
   * Attaches webglcontextlost and webglcontextrestored listeners to WebGL canvases.
   */
  public attachContextLossListeners(options?: ErrorBoundaryOptions): void {
    const attachToCanvas = (canvas: HTMLCanvasElement) => {
      if ((canvas as any).__hasContextLossListeners) return;
      (canvas as any).__hasContextLossListeners = true;

      canvas.addEventListener(
        'webglcontextlost',
        (event) => {
          // IMPORTANT: Must call preventDefault() to notify the browser that the app will restore context
          event.preventDefault();
          this.isContextLost = true;
          console.warn('[WebGLRecovery] WebGL Context Lost! Engaging 2D Canvas Fallback mode.');

          graphicsPipeline.handleContextLost();

          if (options?.onContextLost) options.onContextLost();
          if (options?.showToast) {
            options.showToast('⚠️ WebGL Context Lost: Operating in 2D Fallback Mode', 'warn');
          }
        },
        false
      );

      canvas.addEventListener(
        'webglcontextrestored',
        () => {
          console.log('[WebGLRecovery] WebGL Context Restored! Reinitializing shaders and pipeline.');
          this.isContextLost = false;

          const restored = graphicsPipeline.handleContextRestored();

          if (options?.onContextRestored) options.onContextRestored();
          if (options?.showToast) {
            options.showToast(
              restored
                ? '✦ WebGL Context Restored: High-Fidelity Graphics Resumed ✦'
                : '⚠️ 2D Canvas Fallback Active.',
              restored ? 'success' : 'info'
            );
          }
        },
        false
      );
    };

    // Attach to existing post canvas or observe when it's added
    const postCanvas = document.getElementById('webglPostCanvas') as HTMLCanvasElement | null;
    if (postCanvas) {
      attachToCanvas(postCanvas);
    }

    // Canvas observer in case canvas is dynamically mounted
    const observer = new MutationObserver(() => {
      const cvs = document.getElementById('webglPostCanvas') as HTMLCanvasElement | null;
      if (cvs && !(cvs as any).__hasContextLossListeners) {
        attachToCanvas(cvs);
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }

  public isLost(): boolean {
    return this.isContextLost;
  }
}

// ============================================================================
// COMBINED INITIALIZATION ENTRYPOINT
// ============================================================================

export function initGlitchFreeSafetyGuards(options: {
  getPlayer: () => UnstuckPlayerEntity | null;
  getContext: () => UnstuckContext;
  showToast?: (message: string, type?: 'info' | 'success' | 'warn' | 'error') => void;
}): {
  unstuckGuard: UnstuckSafetyGuard;
  audioUnlocker: WebAudioUnlocker;
  errorRecovery: ErrorBoundaryAndContextRecovery;
} {
  const unstuckGuard = UnstuckSafetyGuard.getInstance();
  const audioUnlocker = WebAudioUnlocker.getInstance();
  const errorRecovery = ErrorBoundaryAndContextRecovery.getInstance();

  unstuckGuard.registerGlobalCommands(options.getPlayer, options.getContext);
  audioUnlocker.install();
  errorRecovery.install({ showToast: options.showToast });

  return { unstuckGuard, audioUnlocker, errorRecovery };
}
