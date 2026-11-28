// ============================================================================
// AETHERIA: SHATTERED SPIRE - UNIFIED GRAPHICS PIPELINE & INTEGRATION
// ============================================================================

import { graphicsSettings, GraphicsPreset, GraphicsSettings } from './GraphicsSettings';
import { PostProcessStack, BIOME_GRADING_PROFILES } from './PostProcess';
import { LightingPassRenderer, PointLight, NormalMapBaker } from './NormalMapBaker';
import { GpuParticleSystem } from './GpuParticles';
import { Player, Enemy, Projectile, Shrine, Realm } from '../types';

export class GraphicsPipeline {
  private static instance: GraphicsPipeline;

  private webglCanvas: HTMLCanvasElement | null = null;
  private gl: WebGL2RenderingContext | null = null;

  public postProcess: PostProcessStack | null = null;
  public lightingPass: LightingPassRenderer | null = null;
  public gpuParticles: GpuParticleSystem | null = null;
  public normalMapBaker: NormalMapBaker | null = null;

  private initialized = false;
  private isWebglSupported = false;
  private width = 1280;
  private height = 720;
  private lastTime = 0;

  private constructor() {}

  public static getInstance(): GraphicsPipeline {
    if (!GraphicsPipeline.instance) {
      GraphicsPipeline.instance = new GraphicsPipeline();
    }
    return GraphicsPipeline.instance;
  }

  /**
   * Initializes the WebGL2 Graphics Pipeline overlay.
   * Creates or binds to a WebGL2 canvas layered directly over the primary 2D canvas.
   * @param primaryCanvas The game's 2D canvas
   */
  public init(primaryCanvas: HTMLCanvasElement): boolean {
    if (this.initialized) return this.isWebglSupported;

    this.width = primaryCanvas.width || window.innerWidth;
    this.height = primaryCanvas.height || window.innerHeight;

    try {
      // 1. Locate or create overlay WebGL2 canvas
      let postCanvas = document.getElementById('webglPostCanvas') as HTMLCanvasElement | null;
      if (!postCanvas) {
        postCanvas = document.createElement('canvas');
        postCanvas.id = 'webglPostCanvas';
        postCanvas.tabIndex = -1;
        postCanvas.style.position = 'absolute';
        postCanvas.style.top = '0';
        postCanvas.style.left = '0';
        postCanvas.style.width = '100vw';
        postCanvas.style.height = '100vh';
        postCanvas.style.pointerEvents = 'none'; // Ensure all clicks & inputs pass through to gameCanvas
        postCanvas.style.zIndex = '2'; // Above gameCanvas, below HUD modals

        if (primaryCanvas.parentElement) {
          primaryCanvas.parentElement.insertBefore(postCanvas, primaryCanvas.nextSibling);
        } else {
          document.body.appendChild(postCanvas);
        }
      }

      this.webglCanvas = postCanvas;
      this.webglCanvas.width = this.width;
      this.webglCanvas.height = this.height;

      // 2. Request WebGL2 Context with alpha support for seamless compositing
      const gl = postCanvas.getContext('webgl2', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      });

      if (!gl) {
        console.warn('[GraphicsPipeline] WebGL2 not supported on this device. Falling back to PERFORMANCE (2D Canvas).');
        this.fallbackToPerformance();
        this.initialized = true;
        return false;
      }

      this.gl = gl;
      this.isWebglSupported = true;

      // 3. Initialize Shader Passes & Systems
      this.postProcess = new PostProcessStack(gl, this.width, this.height);
      this.lightingPass = new LightingPassRenderer(gl);
      this.gpuParticles = new GpuParticleSystem(gl);
      this.normalMapBaker = NormalMapBaker.getInstance();

      // 4. Listen for quality preset changes
      graphicsSettings.addListener((settings) => this.onSettingsChanged(settings));
      this.applySettings(graphicsSettings.getSettings());

      this.initialized = true;
      console.log('[GraphicsPipeline] WebGL2 Pipeline Initialized. Active Preset:', graphicsSettings.getPreset());
      return true;
    } catch (err) {
      console.error('[GraphicsPipeline] Failed to initialize WebGL2 pipeline:', err);
      this.fallbackToPerformance();
      this.initialized = true;
      return false;
    }
  }

  public fallbackToPerformance(): void {
    this.isWebglSupported = false;
    graphicsSettings.setPreset('PERFORMANCE');
    if (this.webglCanvas) {
      this.webglCanvas.style.display = 'none';
    }
  }

  public getCanvas(): HTMLCanvasElement | null {
    return this.webglCanvas;
  }

  public getGl(): WebGL2RenderingContext | null {
    return this.gl;
  }

  public handleContextLost(): void {
    console.warn('[GraphicsPipeline] WebGL2 Context Lost event received.');
    this.isWebglSupported = false;
    if (this.webglCanvas) {
      this.webglCanvas.style.display = 'none';
    }
    graphicsSettings.setPreset('PERFORMANCE');
  }

  public handleContextRestored(): boolean {
    console.log('[GraphicsPipeline] WebGL2 Context Restored. Reinitializing pipeline...');
    if (!this.webglCanvas) return false;
    try {
      const gl = this.webglCanvas.getContext('webgl2', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      });
      if (!gl) return false;
      this.gl = gl;
      this.isWebglSupported = true;
      this.postProcess = new PostProcessStack(gl, this.width, this.height);
      this.lightingPass = new LightingPassRenderer(gl);
      this.gpuParticles = new GpuParticleSystem(gl);
      this.applySettings(graphicsSettings.getSettings());
      return true;
    } catch (e) {
      console.error('[GraphicsPipeline] Failed to restore WebGL2 context:', e);
      this.fallbackToPerformance();
      return false;
    }
  }

  public resize(width: number, height: number): void {
    this.width = width;
    this.height = height;

    if (this.webglCanvas) {
      this.webglCanvas.width = width;
      this.webglCanvas.height = height;
    }

    if (this.gl) {
      this.gl.viewport(0, 0, width, height);
    }

    if (this.postProcess) {
      this.postProcess.resize(width, height);
    }
  }

  public onSettingsChanged(settings: GraphicsSettings): void {
    this.applySettings(settings);
  }

  private applySettings(settings: GraphicsSettings): void {
    if (!this.webglCanvas) return;

    if (settings.preset === 'PERFORMANCE' || !settings.webgl2 || !this.isWebglSupported) {
      // Hide WebGL overlay; let 2D canvas show directly
      this.webglCanvas.style.display = 'none';
    } else {
      this.webglCanvas.style.display = 'block';

      // Update Lighting configuration
      if (this.lightingPass) {
        if (settings.raycastShadows) {
          this.lightingPass.shadowRaySteps = 32;
          this.lightingPass.shadowSoftness = 24.0;
        } else {
          // HIGH preset: No Raycast Shadows
          this.lightingPass.shadowRaySteps = 0;
          this.lightingPass.shadowSoftness = 0.0;
        }
      }
    }
  }

  /**
   * Builds dynamic point lights from active entities in the scene.
   */
  public updateLights(
    players: Record<string, Player>,
    enemies: Enemy[],
    projectiles: Projectile[],
    shrines: Shrine[],
    camera: { x: number; y: number },
    time: number
  ): void {
    if (!this.lightingPass || !this.isWebglSupported) return;

    this.lightingPass.clearLights();
    const settings = graphicsSettings.getSettings();
    if (!settings.dynamicLights) return;

    const shadowCastVal = settings.raycastShadows ? 1.0 : 0.0;

    // 1. Player Lantern / Aura Lights
    for (const p of Object.values(players)) {
      if (p.dead) continue;
      const screenX = p.x - camera.x;
      const screenY = p.y - camera.y;

      // In-view culling with 300px margin
      if (screenX < -300 || screenX > this.width + 300 || screenY < -300 || screenY > this.height + 300) {
        continue;
      }

      const isLocal = true;
      const lightRadius = isLocal ? 320 : 260;
      const flicker = 0.08 * Math.sin(time * 5.0 + p.x);

      this.lightingPass.addLight({
        x: screenX,
        y: screenY,
        z: 45.0,
        color: [1.0, 0.88, 0.65], // Warm amber lantern light
        intensity: 1.25,
        radius: lightRadius,
        falloff: 1.8,
        flicker,
        shadowCast: shadowCastVal,
      });

      // Golden Parry or Riposte Aura Light
      if (p.isParrying || p.riposteWindowTimer > 0) {
        this.lightingPass.addLight({
          x: screenX,
          y: screenY - 20,
          z: 30.0,
          color: [1.0, 0.84, 0.2], // Blazing gold
          intensity: 1.8,
          radius: 200,
          falloff: 2.2,
          flicker: 0.15,
          shadowCast: 0.0,
        });
      }
    }

    // 2. Boss & Dangerous Enemy Lights
    for (const e of enemies) {
      if (e.dead) continue;
      const screenX = e.x - camera.x;
      const screenY = e.y - camera.y;
      if (screenX < -250 || screenX > this.width + 250 || screenY < -250 || screenY > this.height + 250) {
        continue;
      }

      if (e.isBoss) {
        this.lightingPass.addLight({
          x: screenX,
          y: screenY,
          z: 55.0,
          color: [0.95, 0.15, 0.18], // Crimson Boss Dread Light
          intensity: 1.8,
          radius: 420,
          falloff: 1.6,
          flicker: 0.12,
          shadowCast: shadowCastVal,
        });
      } else if (e.name.toLowerCase().includes('specter') || e.name.toLowerCase().includes('wraith')) {
        this.lightingPass.addLight({
          x: screenX,
          y: screenY,
          z: 35.0,
          color: [0.4, 0.8, 1.0], // Eerie cyan spectral light
          intensity: 1.0,
          radius: 180,
          falloff: 2.0,
          flicker: 0.2,
          shadowCast: 0.0,
        });
      }
    }

    // 3. Shrines
    for (const s of shrines) {
      const screenX = s.x - camera.x;
      const screenY = s.y - camera.y;
      if (screenX < -200 || screenX > this.width + 200 || screenY < -200 || screenY > this.height + 200) {
        continue;
      }

      this.lightingPass.addLight({
        x: screenX,
        y: screenY,
        z: 40.0,
        color: [0.4, 0.9, 0.7],
        intensity: 1.4,
        radius: 280,
        falloff: 1.7,
        flicker: 0.05,
        shadowCast: shadowCastVal,
      });
    }

    // 4. Magical Projectiles
    for (const pr of projectiles.slice(0, 8)) {
      const screenX = pr.x - camera.x;
      const screenY = pr.y - camera.y;
      if (screenX < -100 || screenX > this.width + 100 || screenY < -100 || screenY > this.height + 100) {
        continue;
      }

      this.lightingPass.addLight({
        x: screenX,
        y: screenY,
        z: 20.0,
        color: [0.9, 0.7, 0.3],
        intensity: 0.9,
        radius: 140,
        falloff: 2.2,
        flicker: 0.3,
        shadowCast: 0.0,
      });
    }
  }

  /**
   * Main Post-Processing, Lighting & Particle composite execution.
   * Called at the end of renderGame().
   */
  public executePostPass(
    primaryCanvas: HTMLCanvasElement,
    primaryCtx: CanvasRenderingContext2D,
    realm: Realm,
    camera: { x: number; y: number },
    time: number
  ): void {
    const nowMs = performance.now();
    const dt = this.lastTime > 0 ? Math.min((nowMs - this.lastTime) / 1000, 0.1) : 0.016;
    this.lastTime = nowMs;

    // Record frame timestamp for dynamic auto-FPS scaling
    graphicsSettings.recordFrame(nowMs);

    const settings = graphicsSettings.getSettings();

    // ------------------------------------------------------------------------
    // CASE A: PERFORMANCE PRESET (2D Canvas Fallback)
    // ------------------------------------------------------------------------
    if (settings.preset === 'PERFORMANCE' || !settings.webgl2 || !this.isWebglSupported || !this.gl) {
      if (this.webglCanvas) this.webglCanvas.style.display = 'none';

      // Use smooth 2D Canvas Fallback post-processing (vignette & biome tint)
      if (this.postProcess) {
        this.postProcess.setBiome(realm.id, 1.0);
        this.postProcess.renderCanvas2DFallback(primaryCtx, this.width, this.height);
      }
      return;
    }

    // ------------------------------------------------------------------------
    // CASE B: ULTRA / HIGH PRESET (WebGL2 HDR Post-Process & Particles)
    // ------------------------------------------------------------------------
    if (this.webglCanvas) this.webglCanvas.style.display = 'block';

    const gl = this.gl;
    gl.viewport(0, 0, this.width, this.height);
    gl.clearColor(0.0, 0.0, 0.0, 0.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    // 1. Upload the 2D scene canvas into the PostProcess HDR buffer
    if (this.postProcess && settings.postProcessing) {
      this.postProcess.setBiome(realm.id, dt);
      this.postProcess.uploadCanvas(primaryCanvas);
      this.postProcess.update(dt);
      this.postProcess.render(null); // Render to screen / overlay
    }

    // 2. Instanced GPU Particles Render
    if (this.gpuParticles && settings.gpuParticles) {
      this.gpuParticles.update(dt);
      this.gpuParticles.render(camera.x, camera.y, this.width, this.height);
    }
  }

  /**
   * Spawns a physical impact shockwave and chromatic aberration pulse
   */
  public triggerImpact(screenX: number, screenY: number, intensity = 0.035, maxRadius = 0.45, duration = 0.6): void {
    if (this.postProcess && graphicsSettings.getSettings().chromaticAberration) {
      this.postProcess.triggerImpact(screenX, screenY, intensity, maxRadius, duration);
    }
  }

  /**
   * Emits GPU particles (sparks, blood, embers)
   */
  public emitParticles(
    x: number,
    y: number,
    type: 'spark' | 'blood' | 'dust' | 'ember' | 'snow' | 'rain',
    count: number,
    color?: string
  ): void {
    if (!this.gpuParticles || !graphicsSettings.getSettings().gpuParticles) return;

    switch (type) {
      case 'spark':
        this.gpuParticles.emitSparks(x, y, count);
        break;
      case 'blood':
        this.gpuParticles.emitBlood(x, y, count);
        break;
      case 'ember':
        this.gpuParticles.emitSoulEmbers(x, y, count, color);
        break;
      case 'rain':
        this.gpuParticles.emitRain(x, y, 400, 300, count);
        break;
      case 'snow':
        this.gpuParticles.emitSnow(x, y, 400, 300, count);
        break;
      case 'dust':
        this.gpuParticles.emitAsh(x, y, 400, 300, count);
        break;
    }
  }
}

export const graphicsPipeline = GraphicsPipeline.getInstance();
