// ============================================================================
// AETHERIA: SHATTERED SPIRE - GRAPHICS SETTINGS & DYNAMIC QUALITY SCALER
// ============================================================================

export type GraphicsPreset = 'ULTRA' | 'HIGH' | 'PERFORMANCE' | 'CUSTOM';

export interface GraphicsSettings {
  preset: GraphicsPreset;
  /** Whether WebGL2 pipeline is enabled. If false, renderer uses 2D Canvas Fallback. */
  webgl2: boolean;
  /** Automatic normal-map generation and tangent-space specular lighting */
  normalMapping: boolean;
  /** Dynamic point lights (up to 48 lights) */
  dynamicLights: boolean;
  /** 2D raymarching / shadow-volume raycast shadows */
  raycastShadows: boolean;
  /** Interactive reflective water and ripple distortion shader */
  waterShader: boolean;
  /** GPU organic sway, velocity deformation, and sub-pixel AA shader */
  spriteDeform: boolean;
  /** Volumetric atmosphere fog and god rays */
  atmosphereFog: boolean;
  godRays: boolean;
  /** HDR post-processing stack (ACES tone mapping, LUTs, vignette, film grain) */
  postProcessing: boolean;
  /** Kawase/Gaussian Bloom extraction and blur */
  bloom: boolean;
  /** Impact chromatic aberration and shockwaves */
  chromaticAberration: boolean;
  /** Zero-GC instanced WebGL2 particle system */
  gpuParticles: boolean;
  /** Maximum particles allowed concurrently */
  maxParticles: number;
  /** Dynamic Auto-FPS scaling when performance drops below threshold */
  autoFpsScaling: boolean;
  /** Target framerate (typically 60) */
  targetFps: number;
  /** Minimum FPS threshold before triggering automatic downgrade (default 48) */
  minFpsThreshold: number;
}

export const PRESET_ULTRA: Readonly<GraphicsSettings> = {
  preset: 'ULTRA',
  webgl2: true,
  normalMapping: true,
  dynamicLights: true,
  raycastShadows: true,
  waterShader: true,
  spriteDeform: true,
  atmosphereFog: true,
  godRays: true,
  postProcessing: true,
  bloom: true,
  chromaticAberration: true,
  gpuParticles: true,
  maxParticles: 5000,
  autoFpsScaling: true,
  targetFps: 60,
  minFpsThreshold: 48,
};

export const PRESET_HIGH: Readonly<GraphicsSettings> = {
  preset: 'HIGH',
  webgl2: true,
  normalMapping: true,
  dynamicLights: true,
  raycastShadows: false, // High preset: No Raycast Shadows
  waterShader: true,
  spriteDeform: true,
  atmosphereFog: true,
  godRays: false,
  postProcessing: true,
  bloom: true,
  chromaticAberration: true,
  gpuParticles: true,
  maxParticles: 2000,
  autoFpsScaling: true,
  targetFps: 60,
  minFpsThreshold: 48,
};

export const PRESET_PERFORMANCE: Readonly<GraphicsSettings> = {
  preset: 'PERFORMANCE',
  webgl2: false, // Performance preset: 2D Canvas Fallback
  normalMapping: false,
  dynamicLights: false,
  raycastShadows: false,
  waterShader: false,
  spriteDeform: false,
  atmosphereFog: false,
  godRays: false,
  postProcessing: false,
  bloom: false,
  chromaticAberration: false,
  gpuParticles: false,
  maxParticles: 300,
  autoFpsScaling: true,
  targetFps: 60,
  minFpsThreshold: 48,
};

const STORAGE_KEY = 'aetheria_graphics_settings';

export class GraphicsSettingsManager {
  private static instance: GraphicsSettingsManager;
  private settings: GraphicsSettings;
  private listeners: Set<(settings: GraphicsSettings) => void> = new Set();

  // FPS Tracking & Auto-scaling
  private frameTimestamps: number[] = [];
  private lastScaleCheck: number = 0;
  private currentFps: number = 60;
  private consecutiveLowFpsFrames: number = 0;
  private readonly CHECK_INTERVAL_MS = 2000; // Check performance every 2 seconds
  private readonly LOW_FPS_SUSTAIN_MS = 2000;
  private lowFpsStartTime: number | null = null;

  private constructor() {
    this.settings = this.loadSettings();
  }

  public static getInstance(): GraphicsSettingsManager {
    if (!GraphicsSettingsManager.instance) {
      GraphicsSettingsManager.instance = new GraphicsSettingsManager();
    }
    return GraphicsSettingsManager.instance;
  }

  private loadSettings(): GraphicsSettings {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          return { ...PRESET_ULTRA, ...parsed };
        }
      }
    } catch {
      // Ignore storage access errors
    }
    return { ...PRESET_ULTRA };
  }

  public saveSettings(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
      }
    } catch {
      // Ignore storage errors
    }
  }

  public getSettings(): Readonly<GraphicsSettings> {
    return this.settings;
  }

  public getPreset(): GraphicsPreset {
    return this.settings.preset;
  }

  public setPreset(preset: GraphicsPreset): void {
    let newSettings: GraphicsSettings;
    switch (preset) {
      case 'ULTRA':
        newSettings = { ...PRESET_ULTRA };
        break;
      case 'HIGH':
        newSettings = { ...PRESET_HIGH };
        break;
      case 'PERFORMANCE':
        newSettings = { ...PRESET_PERFORMANCE };
        break;
      case 'CUSTOM':
        newSettings = { ...this.settings, preset: 'CUSTOM' };
        break;
    }
    this.settings = newSettings;
    this.saveSettings();
    this.notifyListeners();
  }

  public updateSettings(partial: Partial<GraphicsSettings>): void {
    this.settings = {
      ...this.settings,
      ...partial,
      preset: partial.preset || 'CUSTOM',
    };
    this.saveSettings();
    this.notifyListeners();
  }

  public addListener(listener: (settings: GraphicsSettings) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    for (const listener of this.listeners) {
      try {
        listener(this.settings);
      } catch (err) {
        console.error('[GraphicsSettings] Listener error:', err);
      }
    }
  }

  /**
   * Called every frame in the render loop to monitor FPS and handle dynamic auto-scaling.
   * @param nowMs Current performance.now() timestamp
   */
  public recordFrame(nowMs: number = performance.now()): void {
    this.frameTimestamps.push(nowMs);

    // Keep timestamps from the last 1.5 seconds
    const cutoff = nowMs - 1500;
    while (this.frameTimestamps.length > 0 && this.frameTimestamps[0] < cutoff) {
      this.frameTimestamps.shift();
    }

    if (this.frameTimestamps.length >= 2) {
      const duration = (this.frameTimestamps[this.frameTimestamps.length - 1] - this.frameTimestamps[0]) / 1000;
      if (duration > 0) {
        this.currentFps = Math.round((this.frameTimestamps.length - 1) / duration);
      }
    }

    // Auto-FPS Scaling logic
    if (this.settings.autoFpsScaling && nowMs - this.lastScaleCheck >= 1000) {
      this.checkAutoScaling(nowMs);
      this.lastScaleCheck = nowMs;
    }
  }

  public getCurrentFps(): number {
    return this.currentFps;
  }

  private checkAutoScaling(nowMs: number): void {
    const minFps = this.settings.minFpsThreshold || 48;

    if (this.currentFps < minFps && this.currentFps > 0) {
      if (this.lowFpsStartTime === null) {
        this.lowFpsStartTime = nowMs;
      } else if (nowMs - this.lowFpsStartTime >= this.LOW_FPS_SUSTAIN_MS) {
        // Sustained low FPS detected: scale down
        this.scaleDownQuality();
        this.lowFpsStartTime = null;
      }
    } else {
      this.lowFpsStartTime = null;
    }
  }

  /**
   * Automatically steps down graphics quality to preserve fluid framerates.
   * ULTRA -> HIGH -> PERFORMANCE
   */
  public scaleDownQuality(): void {
    const current = this.settings.preset;
    if (current === 'ULTRA') {
      console.warn(`[GraphicsSettings] Sustained FPS < ${this.settings.minFpsThreshold}. Auto-scaling from ULTRA to HIGH preset.`);
      this.setPreset('HIGH');
      this.dispatchQualityNotice('Graphics scaled to HIGH (dynamic optimization)');
    } else if (current === 'HIGH') {
      console.warn(`[GraphicsSettings] Sustained FPS < ${this.settings.minFpsThreshold}. Auto-scaling from HIGH to PERFORMANCE (2D Canvas) preset.`);
      this.setPreset('PERFORMANCE');
      this.dispatchQualityNotice('Graphics scaled to PERFORMANCE (dynamic optimization)');
    }
  }

  private dispatchQualityNotice(message: string): void {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('graphics-quality-change', { detail: { message, preset: this.settings.preset } }));
    }
  }
}

export const graphicsSettings = GraphicsSettingsManager.getInstance();
