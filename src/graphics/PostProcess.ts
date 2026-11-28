// ============================================================================
// AETHERIA: SHATTERED SPIRE - MULTI-PASS HDR POST-PROCESSING STACK (WEBGL2)
// ============================================================================
// Features:
// 1. Bright-Pass extraction (>0.78 luminance with smooth knee)
// 2. 2-Pass Separable Kawase/Gaussian Bloom filter (Ping-Pong FBOs)
// 3. Filmic ACES Tone Mapping (Stephen Hill / Narkowicz curve)
// 4. Biome Color Grading LUTs across all 7 Realms (smooth cross-fade)
// 5. Gothic Vignette (deep charcoal/abyssal edge falloff)
// 6. 2% Film Grain (high-frequency temporal film grain)
// 7. Impact-triggered Chromatic Aberration & Shockwave Refraction Ring
// ============================================================================

export interface BiomeGrading {
  id: string;
  name: string;
  shadowTint: [number, number, number];    // RGB multiplier for shadows
  midTint: [number, number, number];       // RGB multiplier for midtones
  highlightTint: [number, number, number]; // RGB multiplier for highlights
  contrast: number;                        // Contrast adjustment (1.0 = neutral)
  saturation: number;                      // Saturation adjustment (1.0 = neutral)
  temperature: number;                     // -1.0 (cool/blue) to +1.0 (warm/amber)
  vignetteStrength: number;                // Vignette darkness multiplier
}

export const BIOME_GRADING_PROFILES: Record<string, BiomeGrading> = {
  verdant: {
    id: 'verdant',
    name: 'Verdant Reach',
    shadowTint: [0.75, 0.95, 0.80],
    midTint: [0.92, 1.05, 0.90],
    highlightTint: [1.02, 1.10, 0.95],
    contrast: 1.08,
    saturation: 1.15,
    temperature: 0.1,
    vignetteStrength: 0.75
  },
  canopy: {
    id: 'canopy',
    name: 'Whispering Canopy',
    shadowTint: [0.70, 0.65, 0.95],
    midTint: [0.85, 0.80, 1.12],
    highlightTint: [1.05, 0.95, 1.20],
    contrast: 1.12,
    saturation: 1.20,
    temperature: -0.3,
    vignetteStrength: 0.85
  },
  cinderfall: {
    id: 'cinderfall',
    name: 'Cinderfall Wastes',
    shadowTint: [1.15, 0.70, 0.60],
    midTint: [1.20, 0.85, 0.70],
    highlightTint: [1.30, 1.05, 0.80],
    contrast: 1.25,
    saturation: 1.25,
    temperature: 0.6,
    vignetteStrength: 0.90
  },
  sanctum: {
    id: 'sanctum',
    name: 'Sunken Sanctum',
    shadowTint: [0.60, 0.80, 1.10],
    midTint: [0.75, 0.95, 1.15],
    highlightTint: [0.85, 1.10, 1.25],
    contrast: 1.10,
    saturation: 1.10,
    temperature: -0.5,
    vignetteStrength: 0.82
  },
  frostpeak: {
    id: 'frostpeak',
    name: 'Frostpeak Citadel',
    shadowTint: [0.70, 0.85, 1.15],
    midTint: [0.85, 0.98, 1.20],
    highlightTint: [1.05, 1.15, 1.30],
    contrast: 1.18,
    saturation: 0.92,
    temperature: -0.65,
    vignetteStrength: 0.80
  },
  gearhart: {
    id: 'gearhart',
    name: 'Clockwork Gearhart',
    shadowTint: [1.05, 0.85, 0.65],
    midTint: [1.15, 0.95, 0.75],
    highlightTint: [1.25, 1.10, 0.85],
    contrast: 1.15,
    saturation: 1.05,
    temperature: 0.45,
    vignetteStrength: 0.85
  },
  spire: {
    id: 'spire',
    name: 'The Aether Spire',
    shadowTint: [0.90, 0.70, 1.15],
    midTint: [1.05, 0.85, 1.10],
    highlightTint: [1.25, 1.20, 0.90],
    contrast: 1.28,
    saturation: 1.30,
    temperature: 0.15,
    vignetteStrength: 0.95
  }
};

export interface Shockwave {
  x: number;          // Normalized screen X [0..1]
  y: number;          // Normalized screen Y [0..1]
  radius: number;     // Current normalized radius
  maxRadius: number;  // Maximum expansion radius
  thickness: number;  // Ring thickness [0..1]
  strength: number;   // Distortion magnitude
  life: number;       // Elapsed time (s)
  duration: number;   // Total duration (s)
}

// Fullscreen quad vertex shader
const VS_FULLSCREEN = `#version 300 es
precision highp float;
layout(location = 0) in vec2 a_position;
out vec2 v_uv;

void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

// Pass 1: Bright-Pass Extraction (>0.78 lum threshold with smooth knee)
const FS_BRIGHT_PASS = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_sceneTexture;
uniform float u_lumThreshold; // Default 0.78
uniform float u_knee;         // Default 0.15

void main() {
    vec4 col = texture(u_sceneTexture, v_uv);
    // Relative luminance (Rec. 709)
    float lum = dot(col.rgb, vec3(0.2126, 0.7152, 0.0722));
    
    // Smooth knee curve to avoid sharp cutoff banding
    float soft = lum - u_lumThreshold + u_knee;
    soft = clamp(soft, 0.0, 2.0 * u_knee);
    soft = (soft * soft) / (4.0 * u_knee + 1e-4);
    
    float weight = max(soft, lum - u_lumThreshold) / max(lum, 1e-4);
    weight = clamp(weight, 0.0, 1.0);
    
    fragColor = vec4(col.rgb * weight, col.a);
}
`;

// Pass 2: Separable Gaussian / Kawase Blur
const FS_BLUR_SEPARABLE = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_image;
uniform vec2 u_direction; // e.g. (1.0 / width, 0.0) or (0.0, 1.0 / height)
uniform float u_blurRadius;

// 9-tap Gaussian weights (sigma ~ 3.0)
const float weights[5] = float[](0.2270270, 0.1945946, 0.1216216, 0.0540540, 0.0162162);

void main() {
    vec2 offset = u_direction * u_blurRadius;
    vec3 result = texture(u_image, v_uv).rgb * weights[0];
    
    for (int i = 1; i < 5; i++) {
        vec2 step = offset * float(i);
        result += texture(u_image, v_uv + step).rgb * weights[i];
        result += texture(u_image, v_uv - step).rgb * weights[i];
    }
    
    fragColor = vec4(result, 1.0);
}
`;

// Pass 3: Composite Post-Processing Stack (ACES Tone Mapping, Biome LUT, Vignette, 2% Grain, Shockwaves, CA)
const FS_COMPOSITE = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_sceneTexture;
uniform sampler2D u_bloomTexture;
uniform vec2 u_resolution;
uniform float u_time;

// Bloom settings
uniform float u_bloomIntensity; // e.g. 0.85

// Chromatic Aberration
uniform float u_chromaticAberration; // Impact CA magnitude

// Shockwave parameters (up to 4 simultaneous shockwaves)
struct ShockwaveData {
    vec2 center;
    float radius;
    float thickness;
    float strength;
    float active;
};
uniform ShockwaveData u_shockwaves[4];

// Gothic Vignette
uniform float u_vignetteRadius;   // e.g. 0.85
uniform float u_vignetteSoftness; // e.g. 0.45
uniform float u_vignetteStrength; // e.g. 0.85

// Biome Color Grading (Interpolated between Biome A and Biome B)
uniform vec3 u_shadowTint;
uniform vec3 u_midTint;
uniform vec3 u_highlightTint;
uniform float u_contrast;
uniform float u_saturation;
uniform float u_temperature;

// Filmic Exposure
uniform float u_exposure;

// High-frequency temporal film grain (2%)
float hash(vec2 p, float t) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(sin(dot(p, vec2(12.9898, 78.233)) + t * 59.54) * 43758.5453123);
}

// Filmic ACES Tone Mapping (Stephen Hill / Narkowicz fit)
vec3 acesFilm(vec3 x) {
    float a = 2.51;
    float b = 0.03;
    float c = 2.43;
    float d = 0.59;
    float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
    vec2 uv = v_uv;
    vec2 aspect = vec2(u_resolution.x / u_resolution.y, 1.0);

    // 1. Calculate cumulative shockwave refraction displacement
    vec2 shockwaveOffset = vec2(0.0);
    float shockwaveEdgeGlow = 0.0;
    
    for (int i = 0; i < 4; i++) {
        if (u_shockwaves[i].active > 0.5) {
            vec2 diff = (uv - u_shockwaves[i].center) * aspect;
            float dist = length(diff);
            float ringDist = abs(dist - u_shockwaves[i].radius);
            
            if (ringDist < u_shockwaves[i].thickness) {
                float ringProfile = 1.0 - (ringDist / u_shockwaves[i].thickness);
                ringProfile = smoothstep(0.0, 1.0, ringProfile);
                vec2 dir = normalize(diff / aspect);
                float disp = ringProfile * u_shockwaves[i].strength;
                shockwaveOffset += dir * disp;
                shockwaveEdgeGlow += ringProfile * u_shockwaves[i].strength * 1.5;
            }
        }
    }
    
    vec2 distortedUV = uv - shockwaveOffset;

    // 2. Chromatic Aberration with Radial + Shockwave Splitting
    vec2 caVector = (distortedUV - 0.5);
    float caMagnitude = u_chromaticAberration + shockwaveEdgeGlow * 0.015;
    vec2 caOffset = caVector * caMagnitude;
    
    float r = texture(u_sceneTexture, distortedUV + caOffset).r;
    float g = texture(u_sceneTexture, distortedUV).g;
    float b = texture(u_sceneTexture, distortedUV - caOffset).b;
    vec3 sceneColor = vec3(r, g, b);

    // 3. Bloom Addition
    vec3 bloomColor = texture(u_bloomTexture, distortedUV).rgb;
    vec3 combined = sceneColor + bloomColor * u_bloomIntensity + vec3(shockwaveEdgeGlow * 0.25);

    // 4. Exposure adjustment
    combined *= u_exposure;

    // 5. Filmic ACES Tone Mapping
    vec3 mapped = acesFilm(combined);

    // 6. Biome Color Grading LUT Math
    // Luminance mask for Shadows, Midtones, Highlights
    float lum = dot(mapped, vec3(0.2126, 0.7152, 0.0722));
    float shadowMask = 1.0 - smoothstep(0.0, 0.45, lum);
    float highlightMask = smoothstep(0.55, 1.0, lum);
    float midMask = clamp(1.0 - shadowMask - highlightMask, 0.0, 1.0);

    vec3 graded = mapped;
    graded *= (u_shadowTint * shadowMask + u_midTint * midMask + u_highlightTint * highlightMask);

    // Temperature balance (warm amber vs cool blue)
    vec3 tempColor = u_temperature > 0.0
        ? mix(graded, graded * vec3(1.15, 1.05, 0.85), u_temperature)
        : mix(graded, graded * vec3(0.85, 1.02, 1.25), -u_temperature);
    graded = tempColor;

    // Saturation
    float gray = dot(graded, vec3(0.299, 0.587, 0.114));
    graded = mix(vec3(gray), graded, u_saturation);

    // Contrast
    graded = (graded - 0.5) * u_contrast + 0.5;
    graded = clamp(graded, 0.0, 1.0);

    // 7. Gothic Vignette (Heavy gothic perimeter shadow)
    vec2 vigCoord = (uv - 0.5) * vec2(u_resolution.x / u_resolution.y * 0.85, 1.0);
    float vigDist = length(vigCoord);
    float vigFactor = smoothstep(u_vignetteRadius, u_vignetteRadius - u_vignetteSoftness, vigDist);
    // Blend to gothic abyssal dark brown/black
    vec3 gothicVoid = vec3(0.015, 0.012, 0.02);
    graded = mix(graded * gothicVoid, graded, mix(1.0 - u_vignetteStrength, 1.0, vigFactor));

    // 8. 2% Film Grain (Subtle high-frequency cinematic analog grain)
    float grain = (hash(uv * u_resolution * 0.5, u_time) - 0.5) * 0.04; // -0.02 to +0.02 (2% amplitude)
    graded += grain * (0.35 + 0.65 * (1.0 - lum)); // Slightly more apparent in shadows

    fragColor = vec4(clamp(graded, 0.0, 1.0), 1.0);
}
`;

export class PostProcessStack {
  private gl: WebGL2RenderingContext | null = null;
  private width = 1280;
  private height = 720;
  private initialized = false;

  // Vertex quad buffers
  private quadVao: WebGLVertexArrayObject | null = null;
  private quadVbo: WebGLBuffer | null = null;

  // Shaders & Programs
  private progBrightPass: WebGLProgram | null = null;
  private progBlur: WebGLProgram | null = null;
  private progComposite: WebGLProgram | null = null;

  // Framebuffers & Textures for Multi-Pass Bloom
  private sceneFbo: WebGLFramebuffer | null = null;
  public sceneTexture: WebGLTexture | null = null;

  private brightFbo: WebGLFramebuffer | null = null;
  private brightTexture: WebGLTexture | null = null;

  // 2 Ping-Pong FBOs for separable bloom
  private blurFbos: [WebGLFramebuffer | null, WebGLFramebuffer | null] = [null, null];
  private blurTextures: [WebGLTexture | null, WebGLTexture | null] = [null, null];

  // PostFX State
  private time = 0;
  private bloomIntensity = 0.85;
  private lumThreshold = 0.78;
  private knee = 0.12;
  private blurRadius = 1.6;
  private exposure = 1.05;
  private chromaticAberration = 0.0;
  private caDecaySpeed = 4.5;

  // Active Shockwaves (up to 4)
  private shockwaves: Shockwave[] = [];

  // Biome color grading interpolation
  private currentBiome: BiomeGrading = BIOME_GRADING_PROFILES['verdant'];
  private targetBiome: BiomeGrading = BIOME_GRADING_PROFILES['verdant'];
  private biomeTransitionProgress = 1.0;
  private biomeTransitionSpeed = 1.0; // 1 second cross-fade

  // Interpolated grading values
  private currentShadowTint: [number, number, number] = [1, 1, 1];
  private currentMidTint: [number, number, number] = [1, 1, 1];
  private currentHighlightTint: [number, number, number] = [1, 1, 1];
  private currentContrast = 1.0;
  private currentSaturation = 1.0;
  private currentTemperature = 0.0;
  private currentVignetteStrength = 0.85;

  constructor(gl?: WebGL2RenderingContext | null, width = 1280, height = 720) {
    if (gl) {
      this.init(gl, width, height);
    }
  }

  public init(gl: WebGL2RenderingContext, width: number, height: number): boolean {
    this.gl = gl;
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);

    try {
      // 1. Setup Fullscreen Quad
      this.quadVao = gl.createVertexArray();
      gl.bindVertexArray(this.quadVao);

      const positions = new Float32Array([
        -1.0, -1.0,
         1.0, -1.0,
        -1.0,  1.0,
        -1.0,  1.0,
         1.0, -1.0,
         1.0,  1.0
      ]);

      this.quadVbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quadVbo);
      gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);

      // 2. Compile Shaders
      this.progBrightPass = this.createProgram(VS_FULLSCREEN, FS_BRIGHT_PASS);
      this.progBlur = this.createProgram(VS_FULLSCREEN, FS_BLUR_SEPARABLE);
      this.progComposite = this.createProgram(VS_FULLSCREEN, FS_COMPOSITE);

      if (!this.progBrightPass || !this.progBlur || !this.progComposite) {
        console.error('[PostProcess] Failed to build post-processing shader programs');
        return false;
      }

      // 3. Create FBOs and Textures
      this.setupFramebuffers();

      this.setBiome('verdant', 0);
      this.initialized = true;
      return true;
    } catch (e) {
      console.warn('[PostProcess] WebGL2 initialization failed, running with canvas 2D fallback:', e);
      this.initialized = false;
      return false;
    }
  }

  private createShader(type: number, source: string): WebGLShader | null {
    if (!this.gl) return null;
    const shader = this.gl.createShader(type);
    if (!shader) return null;
    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);
    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      console.error('[PostProcess] Shader compile error:', this.gl.getShaderInfoLog(shader));
      this.gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  private createProgram(vsSource: string, fsSource: string): WebGLProgram | null {
    if (!this.gl) return null;
    const vs = this.createShader(this.gl.VERTEX_SHADER, vsSource);
    const fs = this.createShader(this.gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) return null;

    const prog = this.gl.createProgram();
    if (!prog) return null;
    this.gl.attachShader(prog, vs);
    this.gl.attachShader(prog, fs);
    this.gl.linkProgram(prog);

    if (!this.gl.getProgramParameter(prog, this.gl.LINK_STATUS)) {
      console.error('[PostProcess] Program link error:', this.gl.getProgramInfoLog(prog));
      this.gl.deleteProgram(prog);
      return null;
    }
    return prog;
  }

  private setupFramebuffers(): void {
    if (!this.gl) return;
    const gl = this.gl;

    // Delete existing resources if resizing
    this.cleanupFramebuffers();

    // Determine texture format: RGBA16F if EXT_color_buffer_float is supported, else RGBA8
    const extFloat = gl.getExtension('EXT_color_buffer_float');
    const internalFormat = extFloat ? gl.RGBA16F : gl.RGBA8;
    const type = extFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;

    // 1. Raw Scene FBO
    this.sceneTexture = this.createTexture(this.width, this.height, internalFormat, gl.RGBA, type);
    this.sceneFbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sceneFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.sceneTexture, 0);

    // 2. Downscaled Bloom Textures (1/2 resolution for crisp glow & peak performance)
    const bloomW = Math.max(1, Math.floor(this.width / 2));
    const bloomH = Math.max(1, Math.floor(this.height / 2));

    this.brightTexture = this.createTexture(bloomW, bloomH, internalFormat, gl.RGBA, type);
    this.brightFbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.brightFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.brightTexture, 0);

    // 3. Ping-Pong Blur FBOs
    for (let i = 0; i < 2; i++) {
      this.blurTextures[i] = this.createTexture(bloomW, bloomH, internalFormat, gl.RGBA, type);
      this.blurFbos[i] = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.blurFbos[i]);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.blurTextures[i], 0);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private createTexture(w: number, h: number, internalFormat: number, format: number, type: number): WebGLTexture | null {
    if (!this.gl) return null;
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D, null);
    return tex;
  }

  private cleanupFramebuffers(): void {
    if (!this.gl) return;
    const gl = this.gl;

    if (this.sceneFbo) gl.deleteFramebuffer(this.sceneFbo);
    if (this.sceneTexture) gl.deleteTexture(this.sceneTexture);

    if (this.brightFbo) gl.deleteFramebuffer(this.brightFbo);
    if (this.brightTexture) gl.deleteTexture(this.brightTexture);

    for (let i = 0; i < 2; i++) {
      if (this.blurFbos[i]) gl.deleteFramebuffer(this.blurFbos[i]);
      if (this.blurTextures[i]) gl.deleteTexture(this.blurTextures[i]);
    }
  }

  public resize(width: number, height: number): void {
    if (this.width === width && this.height === height) return;
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    if (this.initialized && this.gl) {
      this.setupFramebuffers();
    }
  }

  /**
   * Set active biome with optional smooth transition duration in seconds
   */
  public setBiome(biomeId: string, durationSec = 1.0): void {
    const profile = BIOME_GRADING_PROFILES[biomeId] || BIOME_GRADING_PROFILES['verdant'];
    if (durationSec <= 0) {
      this.currentBiome = profile;
      this.targetBiome = profile;
      this.biomeTransitionProgress = 1.0;
      this.copyBiomeDirect(profile);
    } else {
      this.targetBiome = profile;
      this.biomeTransitionProgress = 0.0;
      this.biomeTransitionSpeed = 1.0 / durationSec;
    }
  }

  private copyBiomeDirect(p: BiomeGrading): void {
    this.currentShadowTint = [...p.shadowTint];
    this.currentMidTint = [...p.midTint];
    this.currentHighlightTint = [...p.highlightTint];
    this.currentContrast = p.contrast;
    this.currentSaturation = p.saturation;
    this.currentTemperature = p.temperature;
    this.currentVignetteStrength = p.vignetteStrength;
  }

  /**
   * Trigger screen-space impact chromatic aberration and shockwave refraction ring
   */
  public triggerImpact(screenX: number, screenY: number, intensity = 0.025, maxRadius = 0.45, duration = 0.6): void {
    this.triggerChromaticAberration(intensity);
    this.triggerShockwave(screenX, screenY, intensity * 1.5, maxRadius, duration);
  }

  /**
   * Trigger standalone Chromatic Aberration flash (e.g. on heavy parry or boss hit)
   */
  public triggerChromaticAberration(intensity = 0.02): void {
    this.chromaticAberration = Math.max(this.chromaticAberration, intensity);
  }

  /**
   * Trigger an expanding shockwave refraction ring at normalized screen coordinates [0..1]
   */
  public triggerShockwave(screenNormX: number, screenNormY: number, strength = 0.035, maxRadius = 0.5, duration = 0.55): void {
    if (this.shockwaves.length >= 4) {
      this.shockwaves.shift(); // Evict oldest active shockwave
    }
    this.shockwaves.push({
      x: Math.max(0, Math.min(1, screenNormX)),
      y: Math.max(0, Math.min(1, screenNormY)),
      radius: 0.0,
      maxRadius: Math.max(0.1, maxRadius),
      thickness: 0.08,
      strength: strength,
      life: 0.0,
      duration: duration
    });
  }

  public update(dt: number): void {
    this.time += dt;

    // Decay Chromatic Aberration
    if (this.chromaticAberration > 0.0001) {
      this.chromaticAberration -= this.chromaticAberration * this.caDecaySpeed * dt;
      if (this.chromaticAberration < 0.0001) this.chromaticAberration = 0;
    }

    // Update Shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life += dt;
      const progress = sw.life / sw.duration;
      if (progress >= 1.0) {
        this.shockwaves.splice(i, 1);
      } else {
        // Expand ring with ease-out cubic
        const t = progress;
        const easeOut = 1 - Math.pow(1 - t, 3);
        sw.radius = easeOut * sw.maxRadius;
        // Fade out strength as it spreads
        sw.strength *= (1.0 - dt * 2.5);
      }
    }

    // Update Biome cross-fade
    if (this.biomeTransitionProgress < 1.0) {
      this.biomeTransitionProgress = Math.min(1.0, this.biomeTransitionProgress + this.biomeTransitionSpeed * dt);
      const t = this.biomeTransitionProgress;
      const smooth = t * t * (3 - 2 * t);

      const src = this.currentBiome;
      const dst = this.targetBiome;

      for (let c = 0; c < 3; c++) {
        this.currentShadowTint[c] = src.shadowTint[c] * (1 - smooth) + dst.shadowTint[c] * smooth;
        this.currentMidTint[c] = src.midTint[c] * (1 - smooth) + dst.midTint[c] * smooth;
        this.currentHighlightTint[c] = src.highlightTint[c] * (1 - smooth) + dst.highlightTint[c] * smooth;
      }
      this.currentContrast = src.contrast * (1 - smooth) + dst.contrast * smooth;
      this.currentSaturation = src.saturation * (1 - smooth) + dst.saturation * smooth;
      this.currentTemperature = src.temperature * (1 - smooth) + dst.temperature * smooth;
      this.currentVignetteStrength = src.vignetteStrength * (1 - smooth) + dst.vignetteStrength * smooth;

      if (this.biomeTransitionProgress >= 1.0) {
        this.currentBiome = this.targetBiome;
      }
    }
  }

  /**
   * Bind this FBO to render the game scene into the HDR post-processing buffer
   */
  public bindSceneFramebuffer(): void {
    if (!this.gl || !this.sceneFbo) return;
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, this.sceneFbo);
    this.gl.viewport(0, 0, this.width, this.height);
  }

  /**
   * Upload an external HTML5 canvas or image directly into scene texture
   */
  public uploadCanvas(canvas: HTMLCanvasElement): void {
    if (!this.gl || !this.sceneTexture) return;
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.sceneTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.bindTexture(gl.TEXTURE_2D, null);
  }

  /**
   * Execute the full Multi-Pass Post-Processing Stack and output to target FBO (null for canvas screen)
   */
  public render(targetFbo: WebGLFramebuffer | null = null): void {
    if (!this.gl || !this.initialized || !this.quadVao) return;
    const gl = this.gl;

    gl.bindVertexArray(this.quadVao);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);

    const bloomW = Math.max(1, Math.floor(this.width / 2));
    const bloomH = Math.max(1, Math.floor(this.height / 2));

    // ------------------------------------------------------------------------
    // PASS 1: Bright-Pass Extraction (>0.78 lum) -> brightFbo
    // ------------------------------------------------------------------------
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.brightFbo);
    gl.viewport(0, 0, bloomW, bloomH);
    gl.useProgram(this.progBrightPass);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.sceneTexture);
    gl.uniform1i(gl.getUniformLocation(this.progBrightPass!, 'u_sceneTexture'), 0);
    gl.uniform1f(gl.getUniformLocation(this.progBrightPass!, 'u_lumThreshold'), this.lumThreshold);
    gl.uniform1f(gl.getUniformLocation(this.progBrightPass!, 'u_knee'), this.knee);

    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // ------------------------------------------------------------------------
    // PASS 2: 2-Pass Separable Kawase/Gaussian Bloom (Horizontal & Vertical)
    // ------------------------------------------------------------------------
    gl.useProgram(this.progBlur);
    gl.uniform1f(gl.getUniformLocation(this.progBlur!, 'u_blurRadius'), this.blurRadius);

    // Blur 1: Horizontal Pass (brightTexture -> blurFbos[0])
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.blurFbos[0]);
    gl.viewport(0, 0, bloomW, bloomH);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.brightTexture);
    gl.uniform1i(gl.getUniformLocation(this.progBlur!, 'u_image'), 0);
    gl.uniform2f(gl.getUniformLocation(this.progBlur!, 'u_direction'), 1.0 / bloomW, 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // Blur 2: Vertical Pass (blurTextures[0] -> blurFbos[1])
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.blurFbos[1]);
    gl.viewport(0, 0, bloomW, bloomH);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.blurTextures[0]);
    gl.uniform1i(gl.getUniformLocation(this.progBlur!, 'u_image'), 0);
    gl.uniform2f(gl.getUniformLocation(this.progBlur!, 'u_direction'), 0.0, 1.0 / bloomH);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // Additional subtle wide blur tap for deep atmospheric gothic bloom
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.blurFbos[0]);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.blurTextures[1]);
    gl.uniform2f(gl.getUniformLocation(this.progBlur!, 'u_direction'), 2.2 / bloomW, 2.2 / bloomH);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // ------------------------------------------------------------------------
    // PASS 3: Composite Post-Process Stack -> targetFbo (Screen)
    // ------------------------------------------------------------------------
    gl.bindFramebuffer(gl.FRAMEBUFFER, targetFbo);
    gl.viewport(0, 0, this.width, this.height);
    gl.useProgram(this.progComposite);

    // Bind Scene Texture on unit 0
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.sceneTexture);
    gl.uniform1i(gl.getUniformLocation(this.progComposite!, 'u_sceneTexture'), 0);

    // Bind Final Bloom Texture on unit 1
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.blurTextures[0]);
    gl.uniform1i(gl.getUniformLocation(this.progComposite!, 'u_bloomTexture'), 1);

    // Uniforms
    gl.uniform2f(gl.getUniformLocation(this.progComposite!, 'u_resolution'), this.width, this.height);
    gl.uniform1f(gl.getUniformLocation(this.progComposite!, 'u_time'), this.time);
    gl.uniform1f(gl.getUniformLocation(this.progComposite!, 'u_bloomIntensity'), this.bloomIntensity);
    gl.uniform1f(gl.getUniformLocation(this.progComposite!, 'u_chromaticAberration'), this.chromaticAberration);
    gl.uniform1f(gl.getUniformLocation(this.progComposite!, 'u_exposure'), this.exposure);

    // Vignette
    gl.uniform1f(gl.getUniformLocation(this.progComposite!, 'u_vignetteRadius'), 0.85);
    gl.uniform1f(gl.getUniformLocation(this.progComposite!, 'u_vignetteSoftness'), 0.45);
    gl.uniform1f(gl.getUniformLocation(this.progComposite!, 'u_vignetteStrength'), this.currentVignetteStrength);

    // Biome Color Grading LUT
    gl.uniform3fv(gl.getUniformLocation(this.progComposite!, 'u_shadowTint'), this.currentShadowTint);
    gl.uniform3fv(gl.getUniformLocation(this.progComposite!, 'u_midTint'), this.currentMidTint);
    gl.uniform3fv(gl.getUniformLocation(this.progComposite!, 'u_highlightTint'), this.currentHighlightTint);
    gl.uniform1f(gl.getUniformLocation(this.progComposite!, 'u_contrast'), this.currentContrast);
    gl.uniform1f(gl.getUniformLocation(this.progComposite!, 'u_saturation'), this.currentSaturation);
    gl.uniform1f(gl.getUniformLocation(this.progComposite!, 'u_temperature'), this.currentTemperature);

    // Shockwaves (up to 4)
    for (let i = 0; i < 4; i++) {
      const activeLoc = gl.getUniformLocation(this.progComposite!, `u_shockwaves[${i}].active`);
      if (i < this.shockwaves.length) {
        const sw = this.shockwaves[i];
        gl.uniform1f(activeLoc, 1.0);
        gl.uniform2f(gl.getUniformLocation(this.progComposite!, `u_shockwaves[${i}].center`), sw.x, sw.y);
        gl.uniform1f(gl.getUniformLocation(this.progComposite!, `u_shockwaves[${i}].radius`), sw.radius);
        gl.uniform1f(gl.getUniformLocation(this.progComposite!, `u_shockwaves[${i}].thickness`), sw.thickness);
        gl.uniform1f(gl.getUniformLocation(this.progComposite!, `u_shockwaves[${i}].strength`), sw.strength);
      } else {
        gl.uniform1f(activeLoc, 0.0);
      }
    }

    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.bindVertexArray(null);
  }

  /**
   * Seamless 2D Canvas Fallback Renderer for low-end devices or non-WebGL2 presets
   */
  public renderCanvas2DFallback(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    ctx.save();

    // 1. Biome Tint overlay
    const biome = this.targetBiome;
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgb(${Math.round(biome.shadowTint[0] * 240)}, ${Math.round(biome.shadowTint[1] * 240)}, ${Math.round(biome.shadowTint[2] * 240)})`;
    ctx.globalAlpha = 0.15;
    ctx.fillRect(0, 0, width, height);

    // 2. Gothic Vignette
    ctx.globalCompositeOperation = 'source-over';
    const grad = ctx.createRadialGradient(
      width / 2, height / 2, Math.min(width, height) * 0.35,
      width / 2, height / 2, Math.max(width, height) * 0.65
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(1, `rgba(4, 3, 6, ${0.75 * this.currentVignetteStrength})`);
    ctx.fillStyle = grad;
    ctx.globalAlpha = 1.0;
    ctx.fillRect(0, 0, width, height);

    // 3. Impact Chromatic Aberration flash fallback
    if (this.chromaticAberration > 0.005) {
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = 'rgba(255, 30, 80, 0.12)';
      ctx.fillRect(0, 0, width, height);
    }

    ctx.restore();
  }

  // Getters & Setters
  public setBloomIntensity(val: number): void { this.bloomIntensity = Math.max(0, val); }
  public getBloomIntensity(): number { return this.bloomIntensity; }
  public setLumThreshold(val: number): void { this.lumThreshold = Math.max(0, val); }
  public setBlurRadius(val: number): void { this.blurRadius = Math.max(0.1, val); }
  public setExposure(val: number): void { this.exposure = Math.max(0.1, val); }
  public isInitialized(): boolean { return this.initialized; }

  public destroy(): void {
    if (!this.gl) return;
    this.cleanupFramebuffers();
    if (this.quadVbo) this.gl.deleteBuffer(this.quadVbo);
    if (this.quadVao) this.gl.deleteVertexArray(this.quadVao);
    if (this.progBrightPass) this.gl.deleteProgram(this.progBrightPass);
    if (this.progBlur) this.gl.deleteProgram(this.progBlur);
    if (this.progComposite) this.gl.deleteProgram(this.progComposite);
    this.initialized = false;
  }
}
