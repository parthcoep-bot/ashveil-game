/**
 * AETHERIA: SHATTERED SPIRE - AUTOMATIC NORMAL-MAP & SPECULAR-MAP BAKER
 * High-performance Sobel height-field filtering and material analysis for 2D sprites.
 * Generates tangent-space normal maps (_n) and metallic/specular/cavity maps (_s).
 * Enables characters, monsters, weapons, and gothic dungeon architecture to react
 * dynamically to 3D directional light sources with sharp specular rim-lighting
 * and deep gothic crevice shadows.
 */

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface PointLight {
  /** Screen or world X coordinate */
  x: number;
  /** Screen or world Y coordinate */
  y: number;
  /** Elevation above the 2D surface plane for 3D normal shading (default ~24-60) */
  z: number;
  /** Light color [r, g, b] in range [0, 1] */
  color: [number, number, number];
  /** Intensity multiplier (default ~1.0) */
  intensity: number;
  /** Illumination radius in pixels */
  radius: number;
  /** Attenuation falloff exponent (default 1.5, range 1.0 - 2.5) */
  falloff: number;
  /** Flame or magical flicker factor [0.0 = static, 0.3 = torch, 0.7 = chaotic] */
  flicker: number;
  /** 1.0 = casts 2D raymarched shadows from occlusion map, 0.0 = unshadowed glow */
  shadowCast: number;
}

export interface NormalBakeOptions {
  /** Height multiplier for normal slope steepness (default 2.5) */
  strength?: number;
  /** Invert green channel for top-down canvas Y orientation (default true) */
  invertY?: boolean;
  /** Subtle height blur passes before Sobel to eliminate 1px noise (default 1) */
  smoothPasses?: number;
  /** Bleed normals into transparent border fringe to prevent black halos (default true) */
  edgeBleed?: boolean;
  /** High-pass relief filter to accentuate micro-details like chainmail and stone (default 0.35) */
  highPassWeight?: number;
}

export interface SpecularBakeOptions {
  /** Sensitivity multiplier for metallic color detection (default 1.2) */
  metallicBoost?: number;
  /** Base roughness for non-metallic surfaces [0.0 - 1.0] (default 0.65) */
  roughnessBase?: number;
  /** Boost specular intensity along silhouette rims (default 1.4) */
  rimBoost?: number;
  /** Strength of cavity contact shadow calculation in deep crevices (default 1.5) */
  cavityStrength?: number;
}

export interface BakeOptions {
  normal?: NormalBakeOptions;
  specular?: SpecularBakeOptions;
}

export interface BakeResult {
  normalCanvas: HTMLCanvasElement;
  specularCanvas: HTMLCanvasElement;
  normalTexture?: WebGLTexture;
  specularTexture?: WebGLTexture;
}

// ============================================================================
// NORMAL & SPECULAR MAP BAKER
// ============================================================================

export class NormalMapBaker {
  private static instance: NormalMapBaker;
  private cache: Map<string, BakeResult> = new Map();
  private sharedCanvas: HTMLCanvasElement;
  private sharedCtx: CanvasRenderingContext2D;

  private constructor() {
    this.sharedCanvas = document.createElement('canvas');
    const ctx = this.sharedCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Failed to acquire 2D context for NormalMapBaker');
    this.sharedCtx = ctx;
  }

  public static getInstance(): NormalMapBaker {
    if (!NormalMapBaker.instance) {
      NormalMapBaker.instance = new NormalMapBaker();
    }
    return NormalMapBaker.instance;
  }

  /**
   * Bakes a tangent-space normal map (_n) from a sprite source using a Sobel filter.
   * Tangent normals are packed into RGB [0, 255] where:
   *   R = Normal.x * 0.5 + 0.5
   *   G = Normal.y * 0.5 + 0.5
   *   B = Normal.z * 0.5 + 0.5
   *   A = Original alpha
   */
  public bakeNormalMap(
    source: CanvasImageSource | ImageData,
    options: NormalBakeOptions = {}
  ): HTMLCanvasElement {
    const {
      strength = 2.5,
      invertY = true,
      smoothPasses = 1,
      edgeBleed = true,
      highPassWeight = 0.35
    } = options;

    const { width, height, data } = this.getImageData(source);
    const totalPixels = width * height;

    // 1. Generate normalized height field [0.0, 1.0] from luminance & alpha
    const heightField = new Float32Array(totalPixels);
    for (let i = 0; i < totalPixels; i++) {
      const idx = i * 4;
      const a = data[idx + 3] / 255;
      if (a <= 0.001) {
        heightField[i] = 0;
        continue;
      }
      const r = data[idx] / 255;
      const g = data[idx + 1] / 255;
      const b = data[idx + 2] / 255;
      // Perceptual luminance
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      heightField[i] = lum * a;
    }

    // 2. Optional Gaussian/Box blur smoothing passes to prevent 1-pixel jaggedness
    let currentHeight: Float32Array = heightField;
    for (let pass = 0; pass < smoothPasses; pass++) {
      currentHeight = this.smoothHeightField(currentHeight, width, height);
    }

    // 3. Optional High-pass relief injection (sharpens gothic filigree / stone cracks)
    if (highPassWeight > 0.01) {
      for (let i = 0; i < totalPixels; i++) {
        const diff = heightField[i] - currentHeight[i];
        currentHeight[i] = Math.max(0, Math.min(1, currentHeight[i] + diff * highPassWeight));
      }
    }

    // 4. Output Canvas and ImageData
    const outputCanvas = document.createElement('canvas');
    outputCanvas.width = width;
    outputCanvas.height = height;
    const outCtx = outputCanvas.getContext('2d');
    if (!outCtx) return outputCanvas;

    const outImgData = outCtx.createImageData(width, height);
    const outData = outImgData.data;

    const yFactor = invertY ? -1.0 : 1.0;

    // 5. Sobel Convolution Filter across 3x3 pixel neighborhoods
    for (let y = 0; y < height; y++) {
      const y0 = Math.max(0, y - 1);
      const y1 = y;
      const y2 = Math.min(height - 1, y + 1);

      const row0 = y0 * width;
      const row1 = y1 * width;
      const row2 = y2 * width;

      for (let x = 0; x < width; x++) {
        const x0 = Math.max(0, x - 1);
        const x1 = x;
        const x2 = Math.min(width - 1, x + 1);

        const currentIdx = (row1 + x1) * 4;
        const alpha = data[currentIdx + 3];

        if (alpha === 0) {
          // Default flat surface pointing towards camera: RGB = (128, 128, 255)
          outData[currentIdx] = 128;
          outData[currentIdx + 1] = 128;
          outData[currentIdx + 2] = 255;
          outData[currentIdx + 3] = 0;
          continue;
        }

        // Neighborhood height samples
        const tl = currentHeight[row0 + x0];
        const tc = currentHeight[row0 + x1];
        const tr = currentHeight[row0 + x2];

        const ml = currentHeight[row1 + x0];
        const mr = currentHeight[row1 + x2];

        const bl = currentHeight[row2 + x0];
        const bc = currentHeight[row2 + x1];
        const br = currentHeight[row2 + x2];

        // Sobel kernels
        // dx: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]
        const dx = (tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl);
        // dy: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]]
        const dy = (bl + 2.0 * bc + br) - (tl + 2.0 * tc + tr);

        // Tangent Normal vector
        const nx = -dx * strength;
        const ny = -dy * strength * yFactor;
        const nz = 1.0;

        // Normalize
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1.0;
        const normX = nx / len;
        const normY = ny / len;
        const normZ = nz / len;

        // Encode [-1, 1] to [0, 255]
        outData[currentIdx] = Math.round((normX * 0.5 + 0.5) * 255);
        outData[currentIdx + 1] = Math.round((normY * 0.5 + 0.5) * 255);
        outData[currentIdx + 2] = Math.round((normZ * 0.5 + 0.5) * 255);
        outData[currentIdx + 3] = alpha;
      }
    }

    // 6. Edge Bleed: Fill adjacent transparent pixels with nearest valid normal
    if (edgeBleed) {
      this.bleedNormalEdges(outData, width, height);
    }

    outCtx.putImageData(outImgData, 0, 0);
    return outputCanvas;
  }

  /**
   * Bakes a metallic/specular/cavity map (_s) for realistic gothic lighting:
   *   Red: Metallic factor [0 = dielectric/cloth, 255 = polished iron/gold]
   *   Green: Roughness [0 = mirror gloss, 255 = rough stone/cloth]
   *   Blue: Specular & Rim response boost [255 = sharp metallic rim]
   *   Alpha: Cavity AO / Contact Shadow [0 = deep crevice shadow, 255 = exposed]
   */
  public bakeSpecularMap(
    source: CanvasImageSource | ImageData,
    options: SpecularBakeOptions = {}
  ): HTMLCanvasElement {
    const {
      metallicBoost = 1.2,
      roughnessBase = 0.65,
      rimBoost = 1.4,
      cavityStrength = 1.5
    } = options;

    const { width, height, data } = this.getImageData(source);
    const totalPixels = width * height;

    const outputCanvas = document.createElement('canvas');
    outputCanvas.width = width;
    outputCanvas.height = height;
    const outCtx = outputCanvas.getContext('2d');
    if (!outCtx) return outputCanvas;

    const outImgData = outCtx.createImageData(width, height);
    const outData = outImgData.data;

    // Cache luminance array for cavity & roughness variance
    const lumArray = new Float32Array(totalPixels);
    for (let i = 0; i < totalPixels; i++) {
      const idx = i * 4;
      const r = data[idx] / 255;
      const g = data[idx + 1] / 255;
      const b = data[idx + 2] / 255;
      lumArray[i] = 0.299 * r + 0.587 * g + 0.114 * b;
    }

    for (let y = 0; y < height; y++) {
      const y0 = Math.max(0, y - 1);
      const y1 = y;
      const y2 = Math.min(height - 1, y + 1);

      const row0 = y0 * width;
      const row1 = y1 * width;
      const row2 = y2 * width;

      for (let x = 0; x < width; x++) {
        const x0 = Math.max(0, x - 1);
        const x1 = x;
        const x2 = Math.min(width - 1, x + 1);

        const idx = (row1 + x1) * 4;
        const alpha = data[idx + 3];

        if (alpha === 0) {
          outData[idx] = 0;
          outData[idx + 1] = 255;
          outData[idx + 2] = 0;
          outData[idx + 3] = 0;
          continue;
        }

        const r = data[idx] / 255;
        const g = data[idx + 1] / 255;
        const b = data[idx + 2] / 255;
        const lum = lumArray[row1 + x1];

        // 1. METALLIC DETECTION (Red Channel)
        // Gold / brass sheen: high R + high G, low B, saturated
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        const sat = maxC > 0 ? (maxC - minC) / maxC : 0;

        let metallic = 0.0;
        const isGold = (r > 0.45 && g > 0.35 && b < 0.35 && sat > 0.25);
        const isSteel = (sat < 0.15 && lum > 0.35); // Neutral silvery tone with contrast

        if (isGold) {
          metallic = Math.min(1.0, 0.75 + sat * 0.3) * metallicBoost;
        } else if (isSteel) {
          metallic = Math.min(1.0, (lum - 0.25) * 1.3) * metallicBoost;
        } else {
          // Dielectric baseline
          metallic = 0.05;
        }

        // 2. ROUGHNESS ESTIMATE (Green Channel)
        // High local frequency variance = high roughness; smooth gradients = low roughness
        const lTL = lumArray[row0 + x0];
        const lTR = lumArray[row0 + x2];
        const lBL = lumArray[row2 + x0];
        const lBR = lumArray[row2 + x2];
        const localVariance = Math.abs(lTL - lum) + Math.abs(lTR - lum) + Math.abs(lBL - lum) + Math.abs(lBR - lum);

        let roughness = roughnessBase + localVariance * 0.45;
        if (metallic > 0.5) {
          roughness = Math.max(0.12, roughness - 0.35); // Metals are shinier
        }
        roughness = Math.max(0.05, Math.min(1.0, roughness));

        // 3. SPECULAR & RIM BOOST (Blue Channel)
        // Boost specular response near edges where neighbor has 0 alpha (silhouette)
        let isSilhouette = false;
        if (
          data[(row0 + x1) * 4 + 3] === 0 ||
          data[(row2 + x1) * 4 + 3] === 0 ||
          data[(row1 + x0) * 4 + 3] === 0 ||
          data[(row1 + x2) * 4 + 3] === 0
        ) {
          isSilhouette = true;
        }

        let specIntensity = (1.0 - roughness) * (0.6 + metallic * 0.8);
        if (isSilhouette) {
          specIntensity = Math.min(1.0, specIntensity * rimBoost);
        }

        // 4. CAVITY / AMBIENT OCCLUSION (Alpha Channel)
        // Discrete Laplacian: 4*center - top - bottom - left - right
        const lT = lumArray[row0 + x1];
        const lB = lumArray[row2 + x1];
        const lL = lumArray[row1 + x0];
        const lR = lumArray[row1 + x2];
        const laplacian = (4.0 * lum) - (lT + lB + lL + lR);

        // Negative laplacian indicates a valley / crevice
        let cavityAO = 1.0;
        if (laplacian < 0) {
          cavityAO = Math.max(0.08, 1.0 + laplacian * cavityStrength);
        }

        outData[idx] = Math.round(Math.min(255, Math.max(0, metallic * 255)));
        outData[idx + 1] = Math.round(Math.min(255, Math.max(0, roughness * 255)));
        outData[idx + 2] = Math.round(Math.min(255, Math.max(0, specIntensity * 255)));
        outData[idx + 3] = Math.round(Math.min(255, Math.max(0, cavityAO * 255)));
      }
    }

    outCtx.putImageData(outImgData, 0, 0);
    return outputCanvas;
  }

  /**
   * Bakes both tangent-space normal map and specular map in one pass.
   */
  public bakeNormalAndSpecular(
    source: CanvasImageSource | ImageData,
    options: BakeOptions = {}
  ): BakeResult {
    const normalCanvas = this.bakeNormalMap(source, options.normal);
    const specularCanvas = this.bakeSpecularMap(source, options.specular);
    return { normalCanvas, specularCanvas };
  }

  /**
   * Cached lookup or generation for normal & specular maps by asset key.
   */
  public getOrBakeMaps(
    key: string,
    source: CanvasImageSource,
    options: BakeOptions = {}
  ): BakeResult {
    const existing = this.cache.get(key);
    if (existing) return existing;

    const result = this.bakeNormalAndSpecular(source, options);
    this.cache.set(key, result);
    return result;
  }

  /**
   * Clears in-memory baked maps cache.
   */
  public clearCache(): void {
    this.cache.clear();
  }

  // --------------------------------------------------------------------------
  // INTERNAL HELPERS
  // --------------------------------------------------------------------------

  private getImageData(source: CanvasImageSource | ImageData): {
    width: number;
    height: number;
    data: Uint8ClampedArray;
  } {
    if ('data' in source && source.data instanceof Uint8ClampedArray) {
      return {
        width: source.width,
        height: source.height,
        data: source.data
      };
    }

    const anySource = source as any;
    const width = Number(anySource.width || anySource.videoWidth || anySource.displayWidth || 256);
    const height = Number(anySource.height || anySource.videoHeight || anySource.displayHeight || 256);

    if (this.sharedCanvas.width !== width || this.sharedCanvas.height !== height) {
      this.sharedCanvas.width = width;
      this.sharedCanvas.height = height;
    }

    this.sharedCtx.clearRect(0, 0, width, height);
    this.sharedCtx.drawImage(source as CanvasImageSource, 0, 0);
    const imgData = this.sharedCtx.getImageData(0, 0, width, height);

    return {
      width,
      height,
      data: imgData.data
    };
  }

  private smoothHeightField(
    src: Float32Array,
    width: number,
    height: number
  ): Float32Array {
    const dst = new Float32Array(src.length);
    for (let y = 0; y < height; y++) {
      const y0 = Math.max(0, y - 1) * width;
      const y1 = y * width;
      const y2 = Math.min(height - 1, y + 1) * width;

      for (let x = 0; x < width; x++) {
        const x0 = Math.max(0, x - 1);
        const x1 = x;
        const x2 = Math.min(width - 1, x + 1);

        // 3x3 weighted Gaussian-like kernel
        const sum =
          src[y0 + x0] * 1 + src[y0 + x1] * 2 + src[y0 + x2] * 1 +
          src[y1 + x0] * 2 + src[y1 + x1] * 4 + src[y1 + x2] * 2 +
          src[y2 + x0] * 1 + src[y2 + x1] * 2 + src[y2 + x2] * 1;

        dst[y1 + x1] = sum / 16.0;
      }
    }
    return dst;
  }

  private bleedNormalEdges(
    data: Uint8ClampedArray,
    width: number,
    height: number
  ): void {
    // Single-pass edge dilate for border normals into transparent pixels
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        if (data[idx + 3] === 0) {
          // Check neighbors
          let found = false;
          const neighbors = [
            [-1, 0], [1, 0], [0, -1], [0, 1]
          ];
          for (let n = 0; n < neighbors.length; n++) {
            const nx = x + neighbors[n][0];
            const ny = y + neighbors[n][1];
            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
              const nIdx = (ny * width + nx) * 4;
              if (data[nIdx + 3] > 0) {
                data[idx] = data[nIdx];
                data[idx + 1] = data[nIdx + 1];
                data[idx + 2] = data[nIdx + 2];
                found = true;
                break;
              }
            }
          }
        }
      }
    }
  }
}

// ============================================================================
// WEBGL2 LIGHTING PASS PIPELINE & SHADER STRINGS
// ============================================================================

export const LIGHTING_PASS_VS = `#version 300 es
layout(location = 0) in vec2 a_position;
layout(location = 1) in vec2 a_texCoord;

out vec2 v_texCoord;

void main() {
    v_texCoord = a_texCoord;
    gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const LIGHTING_PASS_FS = `#version 300 es
/**
 * AETHERIA: SHATTERED SPIRE - REAL-TIME 2D DEFERRED LIGHTING PASS
 * Multi-Light WebGL2 Fragment Shader with Raycasted Soft Shadows,
 * Tangent-Space Normal Mapping, Specular Rim Lighting & Deep Gothic Atmosphere.
 * Supports up to 48 Dynamic Point Lights with Perlin Flame Flicker.
 */
precision highp float;

in vec2 v_texCoord;
out vec4 fragColor;

// Texture Samplers
uniform sampler2D u_albedoMap;     // Diffuse sprite & environment color (RGBA)
uniform sampler2D u_normalMap;     // Tangent-space normal map (_n) - RGB in [0,1], Alpha = edge mask
uniform sampler2D u_specularMap;   // Metallic (R), Roughness (G), Specular/Rim (B), AO/Cavity (A) (_s)
uniform sampler2D u_occlusionMap;  // Occlusion map for shadow casting (R > 0.3 = solid wall/pillar)

// Viewport & World Uniforms
uniform vec2 u_resolution;         // Screen / Render target resolution in pixels
uniform vec2 u_cameraOffset;       // Camera position in world space
uniform float u_time;              // Global time in seconds

// Atmosphere & Gothic Lighting Controls
uniform vec3 u_ambientColor;       // Deep ambient light tint (e.g. vec3(0.06, 0.08, 0.14))
uniform vec3 u_rimLightDir;        // Global 3D directional rim light vector (e.g. normalize(vec3(-0.5, -0.6, 0.7)))
uniform vec3 u_rimLightColor;      // Directional rim light color (e.g. cold moonlight or ethereal gold)
uniform float u_rimLightIntensity; // Directional rim light power [0.0 - 2.0]
uniform float u_globalShadowSoftness; // Shadow penumbra spread factor (default ~24.0)
uniform int u_shadowRaySteps;      // Raymarching steps per shadowed light (e.g. 32 to 64)

// Dynamic Point Light Structure
struct PointLight {
    vec3 position;    // Screen-space position (xy) and height elevation z (for 3D normal shading)
    vec4 color;       // Light color (rgb) and intensity multiplier (a)
    float radius;     // Illumination radius in pixels
    float falloff;    // Attenuation decay exponent (typically 1.0 - 2.5)
    float flicker;    // Flame/magic flicker amplitude [0.0 - 1.0]
    float shadowCast; // 1.0 = casts raymarched shadows, 0.0 = omni-glow without occlusion
};

const int MAX_LIGHTS = 48;
uniform PointLight u_lights[MAX_LIGHTS];
uniform int u_lightCount;

// Noise & Flicker Helpers
float hash1(float n) {
    return fract(sin(n) * 43758.5453123);
}

float hash2(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise1(float x) {
    float i = floor(x);
    float f = fract(x);
    float u = f * f * (3.0 - 2.0 * f);
    return mix(hash1(i), hash1(i + 1.0), u);
}

float calculatePerlinFlicker(float time, float seed) {
    float slowBreath = noise1(time * 2.2 + seed * 19.31) * 0.45;
    float medWaver   = noise1(time * 7.4 + seed * 43.17) * 0.35;
    float fastPop    = noise1(time * 21.0 + seed * 71.93) * 0.20;
    return (slowBreath + medWaver + fastPop) * 0.7 + 0.65;
}

vec3 applyColorTemperatureFalloff(vec3 baseColor, float distRatio) {
    vec3 warmCore   = mix(baseColor, vec3(1.0, 0.96, 0.88), 0.30);
    vec3 coldFringe = baseColor * vec3(1.15, 0.72, 0.48);
    return mix(warmCore, coldFringe, smoothstep(0.15, 0.95, distRatio));
}

float raymarchShadow(vec2 fragPx, vec2 lightPx, float lightRadius, float softness, int steps, float dither) {
    vec2 rayVec = lightPx - fragPx;
    float rayDist = length(rayVec);

    if (rayDist < 2.0) return 1.0;
    if (rayDist > lightRadius) return 0.0;

    vec2 rayDir = rayVec / rayDist;
    float maxSteps = clamp(float(steps), 12.0, 64.0);
    float stepSize = rayDist / maxSteps;

    float currentT = stepSize * (0.8 + 0.4 * dither);
    float shadowVisibility = 1.0;
    float minPenumbra = 1.0;

    vec2 currentUV = fragPx / u_resolution;
    float selfOcc = texture(u_occlusionMap, currentUV).r;
    if (selfOcc > 0.75) {
        return 0.05;
    }

    for (int s = 0; s < 64; s++) {
        if (float(s) >= maxSteps) break;
        if (currentT >= rayDist - 2.0) break;

        vec2 samplePos = fragPx + rayDir * currentT;
        vec2 sampleUV = samplePos / u_resolution;

        if (sampleUV.x < 0.0 || sampleUV.x > 1.0 || sampleUV.y < 0.0 || sampleUV.y > 1.0) {
            currentT += stepSize;
            continue;
        }

        float occ = texture(u_occlusionMap, sampleUV).r;

        if (occ > 0.35) {
            float blockerDist = currentT;
            float penumbra = clamp((1.0 - occ) * softness * (blockerDist / (rayDist + 0.001)), 0.0, 1.0);
            minPenumbra = min(minPenumbra, penumbra);

            if (occ > 0.85) {
                shadowVisibility = min(shadowVisibility, minPenumbra * 0.1);
                break;
            } else {
                shadowVisibility = min(shadowVisibility, minPenumbra);
            }
        } else {
            float edgeDist = 1.0 - occ;
            float penumbra = clamp(softness * (currentT / (rayDist + 0.001)), 0.0, 1.0);
            minPenumbra = min(minPenumbra, penumbra);
        }

        currentT += stepSize;
    }

    return clamp(shadowVisibility, 0.0, 1.0);
}

void main() {
    vec2 fragPx = v_texCoord * u_resolution;

    vec4 albedoTex = texture(u_albedoMap, v_texCoord);
    if (albedoTex.a < 0.01) {
        discard;
    }
    vec3 albedo = albedoTex.rgb;

    vec4 normalSample = texture(u_normalMap, v_texCoord);
    vec3 normal = normalSample.rgb * 2.0 - 1.0;
    normal.y = -normal.y;
    float normalLenSq = dot(normal, normal);
    if (normalLenSq < 0.001) {
        normal = vec3(0.0, 0.0, 1.0);
    } else {
        normal = normalize(normal);
    }

    vec4 specSample = texture(u_specularMap, v_texCoord);
    float metallic  = clamp(specSample.r, 0.0, 1.0);
    float roughness = clamp(specSample.g, 0.05, 1.0);
    float specRim   = clamp(specSample.b, 0.0, 1.0);
    float cavityAO  = clamp(specSample.a, 0.05, 1.0);

    vec3 V = vec3(0.0, 0.0, 1.0);
    float dither = hash2(fragPx + fract(u_time * 0.1));

    vec3 diffuseLightAcc = vec3(0.0);
    vec3 specularLightAcc = vec3(0.0);

    int activeCount = min(u_lightCount, MAX_LIGHTS);

    for (int i = 0; i < MAX_LIGHTS; i++) {
        if (i >= activeCount) break;

        PointLight light = u_lights[i];
        vec2 lightPx = light.position.xy;
        float lightZ = max(light.position.z, 8.0);

        vec2 toLight2D = lightPx - fragPx;
        float dist2D = length(toLight2D);

        if (dist2D >= light.radius) {
            continue;
        }

        float flickerFactor = 1.0;
        if (light.flicker > 0.001) {
            float seed = float(i) * 13.37;
            float rawFlicker = calculatePerlinFlicker(u_time, seed);
            flickerFactor = mix(1.0, rawFlicker, light.flicker);
        }

        float shadow = 1.0;
        if (light.shadowCast > 0.5) {
            float softness = max(u_globalShadowSoftness, 8.0);
            int steps = u_shadowRaySteps > 0 ? u_shadowRaySteps : 32;
            shadow = raymarchShadow(fragPx, lightPx, light.radius, softness, steps, dither);
            if (shadow <= 0.001) {
                continue;
            }
        }

        float normDist = dist2D / light.radius;
        float window = clamp(1.0 - pow(normDist, 2.0), 0.0, 1.0);
        float atten = (window * window) / (1.0 + pow(normDist, light.falloff) * 2.0);

        vec3 lightRgb = light.color.rgb;
        vec3 gradedColor = applyColorTemperatureFalloff(lightRgb, normDist);
        float intensity = light.color.a * flickerFactor;

        vec3 lightVec3D = vec3(toLight2D, lightZ);
        vec3 L = normalize(lightVec3D);
        vec3 H = normalize(L + V);

        float NdotL = dot(normal, L);
        float wrap = 0.22;
        float halfLambert = max((NdotL + wrap) / (1.0 + wrap), 0.0);
        float diffuseIntensity = pow(halfLambert, 1.4);

        float NdotH = max(dot(normal, H), 0.0);
        float shininess = mix(160.0, 8.0, roughness);
        float specExponent = pow(NdotH, shininess);
        vec3 specColor = mix(vec3(1.0), albedo, metallic * 0.85);
        vec3 pointSpecular = specColor * (specExponent * (1.2 + specRim * 1.5) * (1.0 - roughness * 0.6));

        vec3 lightFlux = gradedColor * (intensity * atten * shadow);
        diffuseLightAcc += lightFlux * diffuseIntensity;
        specularLightAcc += lightFlux * pointSpecular;
    }

    // Directional Rim-Lighting (Moonlight / Sky)
    vec3 rimDir = normalize(u_rimLightDir);
    float NdotV = max(dot(normal, V), 0.0);
    float rimSilhouette = pow(1.0 - NdotV, 3.2);
    float rimAlign = max(dot(normal, rimDir) * 0.65 + 0.35, 0.0);
    vec3 rimLight = u_rimLightColor * (rimSilhouette * rimAlign * u_rimLightIntensity * (0.5 + specRim * 1.5));

    // Ambient Lighting & Gothic Cavity Occlusion
    vec3 ambient = u_ambientColor * cavityAO;
    vec3 finalDiffuse = albedo * (ambient + diffuseLightAcc);
    vec3 finalSpecular = (specularLightAcc + rimLight) * cavityAO;

    vec3 finalColor = finalDiffuse + finalSpecular;
    fragColor = vec4(finalColor, albedoTex.a);
}
`;

/**
 * High-Level WebGL2 Deferred / Forward+ Lighting Pass Renderer.
 * Manages shader compilation, uniform caching, 48 dynamic lights, and full-screen quad rendering.
 */
export class LightingPassRenderer {
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private vbo: WebGLBuffer | null = null;

  // Cached uniform locations
  private uResolutionLoc: WebGLUniformLocation | null = null;
  private uCameraOffsetLoc: WebGLUniformLocation | null = null;
  private uTimeLoc: WebGLUniformLocation | null = null;
  private uAmbientColorLoc: WebGLUniformLocation | null = null;
  private uRimLightDirLoc: WebGLUniformLocation | null = null;
  private uRimLightColorLoc: WebGLUniformLocation | null = null;
  private uRimLightIntensityLoc: WebGLUniformLocation | null = null;
  private uGlobalShadowSoftnessLoc: WebGLUniformLocation | null = null;
  private uShadowRayStepsLoc: WebGLUniformLocation | null = null;
  private uLightCountLoc: WebGLUniformLocation | null = null;

  private uAlbedoMapLoc: WebGLUniformLocation | null = null;
  private uNormalMapLoc: WebGLUniformLocation | null = null;
  private uSpecularMapLoc: WebGLUniformLocation | null = null;
  private uOcclusionMapLoc: WebGLUniformLocation | null = null;

  private lightUniformLocs: Array<{
    position: WebGLUniformLocation | null;
    color: WebGLUniformLocation | null;
    radius: WebGLUniformLocation | null;
    falloff: WebGLUniformLocation | null;
    flicker: WebGLUniformLocation | null;
    shadowCast: WebGLUniformLocation | null;
  }> = [];

  // Default fallback 1x1 textures
  private defaultWhiteTex: WebGLTexture | null = null;
  private defaultFlatNormalTex: WebGLTexture | null = null;
  private defaultSpecTex: WebGLTexture | null = null;
  private defaultEmptyOcclusionTex: WebGLTexture | null = null;

  // Active lighting state
  private lights: PointLight[] = [];
  public ambientColor: [number, number, number] = [0.06, 0.08, 0.14];
  public rimLightDir: [number, number, number] = [-0.5, -0.6, 0.7];
  public rimLightColor: [number, number, number] = [0.45, 0.65, 0.95]; // Cold moonlight
  public rimLightIntensity: number = 0.85;
  public shadowSoftness: number = 24.0;
  public shadowRaySteps: number = 32;

  constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    this.initPipeline();
    this.initDefaultTextures();
  }

  private initPipeline(): void {
    const gl = this.gl;
    const vs = this.compileShader(gl.VERTEX_SHADER, LIGHTING_PASS_VS);
    const fs = this.compileShader(gl.FRAGMENT_SHADER, LIGHTING_PASS_FS);

    const prog = gl.createProgram();
    if (!prog) throw new Error('Failed to create WebGLProgram for LightingPass');
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const info = gl.getProgramInfoLog(prog);
      gl.deleteProgram(prog);
      throw new Error(`Failed to link LightingPass shader program: ${info}`);
    }

    this.program = prog;

    // Cache Global Uniform Locations
    this.uResolutionLoc = gl.getUniformLocation(prog, 'u_resolution');
    this.uCameraOffsetLoc = gl.getUniformLocation(prog, 'u_cameraOffset');
    this.uTimeLoc = gl.getUniformLocation(prog, 'u_time');
    this.uAmbientColorLoc = gl.getUniformLocation(prog, 'u_ambientColor');
    this.uRimLightDirLoc = gl.getUniformLocation(prog, 'u_rimLightDir');
    this.uRimLightColorLoc = gl.getUniformLocation(prog, 'u_rimLightColor');
    this.uRimLightIntensityLoc = gl.getUniformLocation(prog, 'u_rimLightIntensity');
    this.uGlobalShadowSoftnessLoc = gl.getUniformLocation(prog, 'u_globalShadowSoftness');
    this.uShadowRayStepsLoc = gl.getUniformLocation(prog, 'u_shadowRaySteps');
    this.uLightCountLoc = gl.getUniformLocation(prog, 'u_lightCount');

    // Texture Unit Samplers
    this.uAlbedoMapLoc = gl.getUniformLocation(prog, 'u_albedoMap');
    this.uNormalMapLoc = gl.getUniformLocation(prog, 'u_normalMap');
    this.uSpecularMapLoc = gl.getUniformLocation(prog, 'u_specularMap');
    this.uOcclusionMapLoc = gl.getUniformLocation(prog, 'u_occlusionMap');

    // Cache Light Array Uniforms (Up to 48 lights)
    this.lightUniformLocs = [];
    for (let i = 0; i < 48; i++) {
      this.lightUniformLocs.push({
        position: gl.getUniformLocation(prog, `u_lights[${i}].position`),
        color: gl.getUniformLocation(prog, `u_lights[${i}].color`),
        radius: gl.getUniformLocation(prog, `u_lights[${i}].radius`),
        falloff: gl.getUniformLocation(prog, `u_lights[${i}].falloff`),
        flicker: gl.getUniformLocation(prog, `u_lights[${i}].flicker`),
        shadowCast: gl.getUniformLocation(prog, `u_lights[${i}].shadowCast`)
      });
    }

    // Set static sampler texture units
    gl.useProgram(prog);
    gl.uniform1i(this.uAlbedoMapLoc, 0);
    gl.uniform1i(this.uNormalMapLoc, 1);
    gl.uniform1i(this.uSpecularMapLoc, 2);
    gl.uniform1i(this.uOcclusionMapLoc, 3);
    gl.useProgram(null);

    // Fullscreen Quad Geometry: [X, Y, U, V]
    const quadVertices = new Float32Array([
      // pos        // uv
      -1.0, -1.0,   0.0, 0.0,
       1.0, -1.0,   1.0, 0.0,
      -1.0,  1.0,   0.0, 1.0,
      -1.0,  1.0,   0.0, 1.0,
       1.0, -1.0,   1.0, 0.0,
       1.0,  1.0,   1.0, 1.0
    ]);

    this.vao = gl.createVertexArray();
    this.vbo = gl.createBuffer();

    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, quadVertices, gl.STATIC_DRAW);

    // Attribute 0: vec2 a_position
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);

    // Attribute 1: vec2 a_texCoord
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);

    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
  }

  private initDefaultTextures(): void {
    const gl = this.gl;
    // Default 1x1 White Texture
    this.defaultWhiteTex = this.create1x1Texture(new Uint8Array([255, 255, 255, 255]));
    // Default 1x1 Flat Normal Map: RGB = (128, 128, 255), Alpha = 255
    this.defaultFlatNormalTex = this.create1x1Texture(new Uint8Array([128, 128, 255, 255]));
    // Default 1x1 Specular Map: R=0 (dielectric), G=160 (rough), B=128 (moderate spec), A=255 (no cavity)
    this.defaultSpecTex = this.create1x1Texture(new Uint8Array([0, 160, 128, 255]));
    // Default 1x1 Occlusion Map: R=0 (completely transparent / no shadows)
    this.defaultEmptyOcclusionTex = this.create1x1Texture(new Uint8Array([0, 0, 0, 255]));
  }

  private create1x1Texture(pixel: Uint8Array): WebGLTexture {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D, null);
    return tex;
  }

  private compileShader(type: number, source: string): WebGLShader {
    const gl = this.gl;
    const shader = gl.createShader(type);
    if (!shader) throw new Error('Failed to create WebGLShader');
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const info = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`Shader compilation error: ${info}\nSource:\n${source}`);
    }
    return shader;
  }

  // --------------------------------------------------------------------------
  // LIGHT MANAGEMENT
  // --------------------------------------------------------------------------

  public clearLights(): void {
    this.lights.length = 0;
  }

  public addLight(light: PointLight): void {
    if (this.lights.length < 48) {
      this.lights.push(light);
    }
  }

  public setLights(lights: PointLight[]): void {
    this.lights = lights.slice(0, 48);
  }

  public getLightCount(): number {
    return this.lights.length;
  }

  // --------------------------------------------------------------------------
  // RENDERING
  // --------------------------------------------------------------------------

  /**
   * Executes the deferred lighting pass over the full screen.
   */
  public render(
    albedoTexture: WebGLTexture | null,
    normalTexture: WebGLTexture | null,
    specularTexture: WebGLTexture | null,
    occlusionTexture: WebGLTexture | null,
    width: number,
    height: number,
    time: number,
    cameraX: number = 0,
    cameraY: number = 0
  ): void {
    const gl = this.gl;
    if (!this.program || !this.vao) return;

    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);

    // Set Viewport
    gl.viewport(0, 0, width, height);

    // Global Uniforms
    gl.uniform2f(this.uResolutionLoc, width, height);
    gl.uniform2f(this.uCameraOffsetLoc, cameraX, cameraY);
    gl.uniform1f(this.uTimeLoc, time);
    gl.uniform3f(this.uAmbientColorLoc, this.ambientColor[0], this.ambientColor[1], this.ambientColor[2]);
    gl.uniform3f(this.uRimLightDirLoc, this.rimLightDir[0], this.rimLightDir[1], this.rimLightDir[2]);
    gl.uniform3f(this.uRimLightColorLoc, this.rimLightColor[0], this.rimLightColor[1], this.rimLightColor[2]);
    gl.uniform1f(this.uRimLightIntensityLoc, this.rimLightIntensity);
    gl.uniform1f(this.uGlobalShadowSoftnessLoc, this.shadowSoftness);
    gl.uniform1i(this.uShadowRayStepsLoc, this.shadowRaySteps);

    // Lights
    const count = Math.min(this.lights.length, 48);
    gl.uniform1i(this.uLightCountLoc, count);

    for (let i = 0; i < count; i++) {
      const l = this.lights[i];
      const locs = this.lightUniformLocs[i];
      gl.uniform3f(locs.position, l.x, l.y, l.z);
      gl.uniform4f(locs.color, l.color[0], l.color[1], l.color[2], l.intensity);
      gl.uniform1f(locs.radius, l.radius);
      gl.uniform1f(locs.falloff, l.falloff);
      gl.uniform1f(locs.flicker, l.flicker);
      gl.uniform1f(locs.shadowCast, l.shadowCast);
    }

    // Bind Textures
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, albedoTexture || this.defaultWhiteTex);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, normalTexture || this.defaultFlatNormalTex);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, specularTexture || this.defaultSpecTex);

    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, occlusionTexture || this.defaultEmptyOcclusionTex);

    // Draw full-screen quad
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // Clean up
    gl.bindVertexArray(null);
    gl.useProgram(null);
  }

  public destroy(): void {
    const gl = this.gl;
    if (this.program) gl.deleteProgram(this.program);
    if (this.vao) gl.deleteVertexArray(this.vao);
    if (this.vbo) gl.deleteBuffer(this.vbo);
    if (this.defaultWhiteTex) gl.deleteTexture(this.defaultWhiteTex);
    if (this.defaultFlatNormalTex) gl.deleteTexture(this.defaultFlatNormalTex);
    if (this.defaultSpecTex) gl.deleteTexture(this.defaultSpecTex);
    if (this.defaultEmptyOcclusionTex) gl.deleteTexture(this.defaultEmptyOcclusionTex);
  }
}
