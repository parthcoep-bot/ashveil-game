// ============================================================================
// AETHERIA: SHATTERED SPIRE - 5,000-PARTICLE INSTANCED WEBGL2 PARTICLE SYSTEM
// ============================================================================
// Features:
// 1. Zero-GC Flat-TypedArray Architecture (5,000 particles capacity)
// 2. WebGL2 Instanced Quad Rendering (gl.vertexAttribDivisor)
// 3. Realistic Particle Simulation with Gravity & Elastic Floor Bouncing
// 4. Six Specialized Particle Types:
//    - SPARKS: High-velocity incandescent ricochets with bounce & stretch
//    - BLOOD: Directional visceral arterial spray with ground splatting
//    - RAIN: Wind-sheared precipitation needles with floor splash bouncing
//    - SNOW: Atmospheric crystal drift with turbulent sine-sway
//    - ASH: Cinderfall embers with thermal updrafts and flickering cores
//    - SOUL_EMBER: Ethereal death soul-wisps rising with spectral curl
// 5. High-performance 2D Canvas fallback renderer for legacy presets
// ============================================================================

export enum ParticleType {
  SPARK = 0,
  BLOOD = 1,
  RAIN = 2,
  SNOW = 3,
  ASH = 4,
  SOUL_EMBER = 5
}

export interface EmitOptions {
  vx?: number;
  vy?: number;
  spread?: number;
  speed?: number;
  size?: number;
  life?: number;
  color?: [number, number, number, number];
  floorY?: number;
  gravity?: number;
  elasticity?: number;
}

const MAX_PARTICLES = 5000;
const FLOATS_PER_INSTANCE = 14; // [x, y, z, vx, vy, vz, r, g, b, a, size, rotation, lifeNorm, type]

// Vertex shader for instanced particles with velocity-aligned billboarding
const VS_PARTICLES = `#version 300 es
precision highp float;

// Base quad geometry (per-vertex)
layout(location = 0) in vec2 a_quadPos; // [-0.5, 0.5]

// Instanced attributes
layout(location = 1) in vec3 a_instPos;      // (x, y, z)
layout(location = 2) in vec3 a_instVel;      // (vx, vy, vz)
layout(location = 3) in vec4 a_instColor;    // (r, g, b, a)
layout(location = 4) in vec4 a_instParams;   // (size, rotation, lifeNorm, type)

uniform mat4 u_viewProjection;

out vec2 v_uv;
out vec4 v_color;
out float v_lifeNorm;
flat out int v_type;

void main() {
    v_uv = a_quadPos + 0.5;
    v_color = a_instColor;
    float size = a_instParams.x;
    float rot = a_instParams.y;
    v_lifeNorm = a_instParams.z;
    int pType = int(a_instParams.w + 0.5);
    v_type = pType;

    vec2 posOffset = a_quadPos * size;

    // Type 0 (Sparks) and Type 2 (Rain) align and stretch along velocity
    if (pType == 0 || pType == 2) {
        float speed = length(a_instVel.xy);
        if (speed > 10.0) {
            vec2 dir = normalize(a_instVel.xy);
            vec2 perp = vec2(-dir.y, dir.x);
            float stretch = clamp(speed * 0.035, 1.0, 5.0);
            posOffset = (dir * a_quadPos.y * stretch + perp * a_quadPos.x) * size;
        }
    } else {
        // Standard 2D rotation for snow, ash, soul embers, blood
        float cosR = cos(rot);
        float sinR = sin(rot);
        posOffset = vec2(
            posOffset.x * cosR - posOffset.y * sinR,
            posOffset.x * sinR + posOffset.y * cosR
        );
    }

    vec3 worldPos = a_instPos + vec3(posOffset, 0.0);
    gl_Position = u_viewProjection * vec4(worldPos, 1.0);
}
`;

// Fragment shader for specialized gothic particle appearance
const FS_PARTICLES = `#version 300 es
precision highp float;

in vec2 v_uv;
in vec4 v_color;
in float v_lifeNorm;
flat in int v_type;

out vec4 fragColor;

void main() {
    vec2 p = v_uv - 0.5;
    float dist = length(p) * 2.0;

    if (v_type == 0) {
        // SPARKS: Hot incandescent white-yellow core with rapid falloff
        float core = clamp(1.0 - dist, 0.0, 1.0);
        float glow = pow(core, 2.5);
        vec3 col = mix(v_color.rgb, vec3(1.0, 0.98, 0.85), core * 0.7);
        fragColor = vec4(col, v_color.a * glow);
    } 
    else if (v_type == 1) {
        // BLOOD: Viscous dark droplet with sharp rim
        if (dist > 1.0) discard;
        float droplet = smoothstep(1.0, 0.2, dist);
        vec3 deepRed = mix(vec3(0.25, 0.02, 0.02), v_color.rgb, droplet);
        fragColor = vec4(deepRed, v_color.a * droplet);
    } 
    else if (v_type == 2) {
        // RAIN: Slender needle streak
        float xDist = abs(p.x) * 4.0;
        float yDist = abs(p.y) * 1.2;
        if (xDist > 1.0 || yDist > 1.0) discard;
        float alpha = (1.0 - xDist) * (1.0 - yDist) * v_color.a;
        fragColor = vec4(v_color.rgb, alpha);
    } 
    else if (v_type == 3) {
        // SNOW: Soft crystalline circle with delicate edge
        float snow = smoothstep(1.0, 0.0, dist);
        fragColor = vec4(v_color.rgb, v_color.a * snow * 0.85);
    } 
    else if (v_type == 4) {
        // ASH: Burnt charcoal mote with flickering internal ember core
        if (dist > 1.0) discard;
        float core = clamp(1.0 - dist * 1.5, 0.0, 1.0);
        vec3 ashColor = mix(vec3(0.12, 0.1, 0.12), v_color.rgb, core);
        fragColor = vec4(ashColor, v_color.a * (1.0 - dist * dist));
    } 
    else {
        // SOUL_EMBER: Spectral ethereal wisp with pulsing aura
        float wisp = smoothstep(1.0, 0.1, dist);
        float halo = pow(clamp(1.0 - dist, 0.0, 1.0), 1.8);
        vec3 spectral = mix(v_color.rgb, vec3(0.7, 0.9, 1.0), wisp * 0.5);
        fragColor = vec4(spectral, v_color.a * halo);
    }
}
`;

export class GpuParticleSystem {
  private gl: WebGL2RenderingContext | null = null;
  private initialized = false;

  // Quad Geometry & Instanced Buffers
  private quadVao: WebGLVertexArrayObject | null = null;
  private quadVbo: WebGLBuffer | null = null;
  private instancedVbo: WebGLBuffer | null = null;
  private program: WebGLProgram | null = null;
  private uViewProjLoc: WebGLUniformLocation | null = null;

  // Zero-GC Preallocated Particle State Arrays
  public readonly maxParticles = MAX_PARTICLES;
  public activeCount = 0;
  private nextIndex = 0;

  // Contiguous Float32Arrays for CPU physics update (0 allocations per frame)
  private posX = new Float32Array(MAX_PARTICLES);
  private posY = new Float32Array(MAX_PARTICLES);
  private posZ = new Float32Array(MAX_PARTICLES);
  private velX = new Float32Array(MAX_PARTICLES);
  private velY = new Float32Array(MAX_PARTICLES);
  private velZ = new Float32Array(MAX_PARTICLES);
  private colorR = new Float32Array(MAX_PARTICLES);
  private colorG = new Float32Array(MAX_PARTICLES);
  private colorB = new Float32Array(MAX_PARTICLES);
  private colorA = new Float32Array(MAX_PARTICLES);
  private size = new Float32Array(MAX_PARTICLES);
  private baseSize = new Float32Array(MAX_PARTICLES);
  private rotation = new Float32Array(MAX_PARTICLES);
  private rotSpeed = new Float32Array(MAX_PARTICLES);
  private life = new Float32Array(MAX_PARTICLES);
  private maxLife = new Float32Array(MAX_PARTICLES);
  private floorY = new Float32Array(MAX_PARTICLES);
  private elasticity = new Float32Array(MAX_PARTICLES);
  private gravity = new Float32Array(MAX_PARTICLES);
  private drag = new Float32Array(MAX_PARTICLES);
  private pType = new Uint8Array(MAX_PARTICLES);
  private bounces = new Uint8Array(MAX_PARTICLES);
  private active = new Uint8Array(MAX_PARTICLES);

  // Preallocated buffer for GPU streaming
  private instancedData = new Float32Array(MAX_PARTICLES * FLOATS_PER_INSTANCE);

  // View-Projection Matrix preallocated (4x4)
  private viewProj = new Float32Array(16);

  // Wind and ambient turbulence
  public windX = 15.0;
  public windY = 0.0;
  private time = 0;

  constructor(gl?: WebGL2RenderingContext | null) {
    if (gl) {
      this.init(gl);
    }
  }

  public init(gl: WebGL2RenderingContext): boolean {
    this.gl = gl;
    try {
      // 1. Setup Base Quad VAO
      this.quadVao = gl.createVertexArray();
      gl.bindVertexArray(this.quadVao);

      const quadVertices = new Float32Array([
        -0.5, -0.5,
         0.5, -0.5,
        -0.5,  0.5,
        -0.5,  0.5,
         0.5, -0.5,
         0.5,  0.5
      ]);

      this.quadVbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quadVbo);
      gl.bufferData(gl.ARRAY_BUFFER, quadVertices, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

      // 2. Setup Instanced VBO with divisor 1
      this.instancedVbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.instancedVbo);
      gl.bufferData(gl.ARRAY_BUFFER, this.instancedData.byteLength, gl.DYNAMIC_DRAW);

      const stride = FLOATS_PER_INSTANCE * 4; // 56 bytes

      // a_instPos (vec3) -> location 1
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 0);
      gl.vertexAttribDivisor(1, 1);

      // a_instVel (vec3) -> location 2
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 3, gl.FLOAT, false, stride, 12);
      gl.vertexAttribDivisor(2, 1);

      // a_instColor (vec4) -> location 3
      gl.enableVertexAttribArray(3);
      gl.vertexAttribPointer(3, 4, gl.FLOAT, false, stride, 24);
      gl.vertexAttribDivisor(3, 1);

      // a_instParams (vec4: size, rotation, lifeNorm, type) -> location 4
      gl.enableVertexAttribArray(4);
      gl.vertexAttribPointer(4, 4, gl.FLOAT, false, stride, 40);
      gl.vertexAttribDivisor(4, 1);

      gl.bindVertexArray(null);

      // 3. Compile Shaders
      this.program = this.createProgram(VS_PARTICLES, FS_PARTICLES);
      if (!this.program) {
        console.error('[GpuParticles] Failed to compile particle shader program');
        return false;
      }
      this.uViewProjLoc = gl.getUniformLocation(this.program, 'u_viewProjection');

      this.initialized = true;
      return true;
    } catch (e) {
      console.warn('[GpuParticles] WebGL2 initialization failed, using canvas fallback:', e);
      this.initialized = false;
      return false;
    }
  }

  private createShader(type: number, src: string): WebGLShader | null {
    if (!this.gl) return null;
    const shader = this.gl.createShader(type);
    if (!shader) return null;
    this.gl.shaderSource(shader, src);
    this.gl.compileShader(shader);
    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      console.error('[GpuParticles] Shader compilation error:', this.gl.getShaderInfoLog(shader));
      this.gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  private createProgram(vsSrc: string, fsSrc: string): WebGLProgram | null {
    if (!this.gl) return null;
    const vs = this.createShader(this.gl.VERTEX_SHADER, vsSrc);
    const fs = this.createShader(this.gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;

    const prog = this.gl.createProgram();
    if (!prog) return null;
    this.gl.attachShader(prog, vs);
    this.gl.attachShader(prog, fs);
    this.gl.linkProgram(prog);

    if (!this.gl.getProgramParameter(prog, this.gl.LINK_STATUS)) {
      console.error('[GpuParticles] Program link error:', this.gl.getProgramInfoLog(prog));
      this.gl.deleteProgram(prog);
      return null;
    }
    return prog;
  }

  /**
   * Core particle emitter with zero object allocation
   */
  public emit(type: ParticleType, x: number, y: number, count = 1, options?: EmitOptions): void {
    const opt = options || {};
    const defaultSpeed = type === ParticleType.SPARK ? 320 : type === ParticleType.BLOOD ? 240 : 100;
    const speed = opt.speed !== undefined ? opt.speed : defaultSpeed;
    const spread = opt.spread !== undefined ? opt.spread : Math.PI * 2;
    const baseLife = opt.life !== undefined ? opt.life : 0.8;
    const baseSz = opt.size !== undefined ? opt.size : 6.0;

    for (let c = 0; c < count; c++) {
      const idx = this.nextIndex;
      this.nextIndex = (this.nextIndex + 1) % MAX_PARTICLES;

      if (this.active[idx] === 0) {
        this.activeCount++;
      }

      this.active[idx] = 1;
      this.pType[idx] = type;
      this.posX[idx] = x;
      this.posY[idx] = y;
      this.posZ[idx] = 0.0;
      this.bounces[idx] = 0;

      // Type-specific physical initializations
      let angle = (Math.random() - 0.5) * spread;
      if (opt.vx !== undefined && opt.vy !== undefined) {
        const baseAngle = Math.atan2(opt.vy, opt.vx);
        angle += baseAngle;
      }

      const rndSpeed = speed * (0.6 + Math.random() * 0.8);
      this.velX[idx] = Math.cos(angle) * rndSpeed;
      this.velY[idx] = Math.sin(angle) * rndSpeed;
      this.velZ[idx] = 0.0;

      this.rotation[idx] = Math.random() * Math.PI * 2;
      this.rotSpeed[idx] = (Math.random() - 0.5) * 6.0;

      // Floor & Bounce physics setup
      this.floorY[idx] = opt.floorY !== undefined ? opt.floorY : y + 30 + Math.random() * 80;

      switch (type) {
        case ParticleType.SPARK:
          this.colorR[idx] = 1.0;
          this.colorG[idx] = 0.8 + Math.random() * 0.2;
          this.colorB[idx] = 0.2 + Math.random() * 0.3;
          this.colorA[idx] = 1.0;
          this.gravity[idx] = opt.gravity !== undefined ? opt.gravity : 580;
          this.elasticity[idx] = opt.elasticity !== undefined ? opt.elasticity : 0.62;
          this.drag[idx] = 0.985;
          this.maxLife[idx] = baseLife * (0.5 + Math.random() * 0.8);
          this.size[idx] = baseSz * (0.8 + Math.random() * 0.6);
          break;

        case ParticleType.BLOOD:
          this.colorR[idx] = 0.75 + Math.random() * 0.25;
          this.colorG[idx] = 0.02 + Math.random() * 0.05;
          this.colorB[idx] = 0.05 + Math.random() * 0.08;
          this.colorA[idx] = 0.95;
          this.gravity[idx] = opt.gravity !== undefined ? opt.gravity : 520;
          this.elasticity[idx] = opt.elasticity !== undefined ? opt.elasticity : 0.20;
          this.drag[idx] = 0.97;
          this.maxLife[idx] = baseLife * (0.7 + Math.random() * 0.6);
          this.size[idx] = baseSz * (0.7 + Math.random() * 0.8);
          break;

        case ParticleType.RAIN:
          this.colorR[idx] = 0.65;
          this.colorG[idx] = 0.85;
          this.colorB[idx] = 1.0;
          this.colorA[idx] = 0.55 + Math.random() * 0.3;
          this.velY[idx] = Math.abs(this.velY[idx]) + 750 + Math.random() * 300;
          this.velX[idx] = this.windX + (Math.random() - 0.5) * 40;
          this.gravity[idx] = 300;
          this.elasticity[idx] = 0.30;
          this.drag[idx] = 0.995;
          this.maxLife[idx] = baseLife * (0.8 + Math.random() * 0.5);
          this.size[idx] = baseSz * 0.8;
          break;

        case ParticleType.SNOW:
          this.colorR[idx] = 0.90 + Math.random() * 0.1;
          this.colorG[idx] = 0.95 + Math.random() * 0.05;
          this.colorB[idx] = 1.0;
          this.colorA[idx] = 0.75 + Math.random() * 0.25;
          this.velY[idx] = 45 + Math.random() * 55;
          this.velX[idx] = (Math.random() - 0.5) * 30;
          this.gravity[idx] = 15;
          this.elasticity[idx] = 0.0;
          this.drag[idx] = 0.99;
          this.maxLife[idx] = baseLife * (1.2 + Math.random() * 1.5);
          this.size[idx] = baseSz * (0.6 + Math.random() * 0.8);
          break;

        case ParticleType.ASH:
          this.colorR[idx] = 1.0;
          this.colorG[idx] = 0.45 + Math.random() * 0.35;
          this.colorB[idx] = 0.1;
          this.colorA[idx] = 0.85;
          // Thermal updraft (rises against gravity)
          this.velY[idx] = -35 - Math.random() * 50;
          this.velX[idx] = (Math.random() - 0.5) * 45;
          this.gravity[idx] = -25;
          this.elasticity[idx] = 0.0;
          this.drag[idx] = 0.98;
          this.maxLife[idx] = baseLife * (1.0 + Math.random() * 1.2);
          this.size[idx] = baseSz * (0.7 + Math.random() * 0.6);
          break;

        case ParticleType.SOUL_EMBER:
          this.colorR[idx] = 0.45 + Math.random() * 0.3;
          this.colorG[idx] = 0.80 + Math.random() * 0.2;
          this.colorB[idx] = 1.0;
          this.colorA[idx] = 0.90;
          this.velY[idx] = -80 - Math.random() * 70;
          this.velX[idx] = (Math.random() - 0.5) * 50;
          this.gravity[idx] = -50;
          this.elasticity[idx] = 0.0;
          this.drag[idx] = 0.975;
          this.maxLife[idx] = baseLife * (1.1 + Math.random() * 0.9);
          this.size[idx] = baseSz * (0.9 + Math.random() * 0.7);
          break;
      }

      // Override colors if provided
      if (opt.color) {
        this.colorR[idx] = opt.color[0];
        this.colorG[idx] = opt.color[1];
        this.colorB[idx] = opt.color[2];
        this.colorA[idx] = opt.color[3];
      }

      this.life[idx] = this.maxLife[idx];
      this.baseSize[idx] = this.size[idx];
    }
  }

  // Convenience Emitters
  public emitSparks(x: number, y: number, count = 16, dirX = 0, dirY = -1, speed = 360): void {
    this.emit(ParticleType.SPARK, x, y, count, { vx: dirX, vy: dirY, speed, spread: 1.2, life: 0.7, size: 5 });
  }

  public emitBlood(x: number, y: number, count = 22, dirX = 1, dirY = 0, speed = 280): void {
    this.emit(ParticleType.BLOOD, x, y, count, { vx: dirX, vy: dirY, speed, spread: 1.4, life: 0.9, size: 6 });
  }

  public emitRain(areaX: number, areaY: number, width: number, height: number, count = 30): void {
    for (let i = 0; i < count; i++) {
      const rx = areaX - 100 + Math.random() * (width + 200);
      const ry = areaY - 40 + Math.random() * (height + 40);
      this.emit(ParticleType.RAIN, rx, ry, 1, { life: 0.8, size: 7, floorY: ry + 150 + Math.random() * 200 });
    }
  }

  public emitSnow(areaX: number, areaY: number, width: number, height: number, count = 12): void {
    for (let i = 0; i < count; i++) {
      const rx = areaX - 100 + Math.random() * (width + 200);
      const ry = areaY - 20 + Math.random() * (height + 20);
      this.emit(ParticleType.SNOW, rx, ry, 1, { life: 3.5, size: 5, floorY: ry + 300 + Math.random() * 400 });
    }
  }

  public emitAsh(areaX: number, areaY: number, width: number, height: number, count = 15): void {
    for (let i = 0; i < count; i++) {
      const rx = areaX + Math.random() * width;
      const ry = areaY + Math.random() * height;
      this.emit(ParticleType.ASH, rx, ry, 1, { life: 2.2, size: 6 });
    }
  }

  public emitSoulEmbers(x: number, y: number, count = 18, colorHex?: string): void {
    let col: [number, number, number, number] = [0.4, 0.85, 1.0, 0.95];
    if (colorHex) {
      // Parse basic hex if passed
      const r = parseInt(colorHex.slice(1, 3), 16) / 255 || 0.5;
      const g = parseInt(colorHex.slice(3, 5), 16) / 255 || 0.8;
      const b = parseInt(colorHex.slice(5, 7), 16) / 255 || 1.0;
      col = [r, g, b, 0.95];
    }
    this.emit(ParticleType.SOUL_EMBER, x, y, count, { color: col, speed: 120, life: 1.4, size: 8 });
  }

  /**
   * Physics Simulation Step (Vectorized Flat-Array Execution, Zero Allocations)
   */
  public update(dt: number): void {
    this.time += dt;
    const clampedDt = Math.min(dt, 0.05); // Prevent tunneling on sudden lag spikes
    let activeRemain = 0;

    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (this.active[i] === 0) continue;

      this.life[i] -= clampedDt;
      if (this.life[i] <= 0) {
        this.active[i] = 0;
        continue;
      }

      activeRemain++;
      const type = this.pType[i];
      const lifeNorm = this.life[i] / this.maxLife[i];

      // Gravity and Drag
      this.velY[i] += this.gravity[i] * clampedDt;
      this.velX[i] *= this.drag[i];
      this.velY[i] *= this.drag[i];

      // Atmospheric sway / curl noise for Snow, Ash, Soul Embers
      if (type === ParticleType.SNOW) {
        this.velX[i] = Math.sin(this.time * 2.5 + i * 0.4) * 28.0 + this.windX * 0.4;
      } else if (type === ParticleType.ASH) {
        this.velX[i] += Math.sin(this.time * 3.0 + i) * 14.0 * clampedDt;
      } else if (type === ParticleType.SOUL_EMBER) {
        // Spiral wisp oscillation
        this.velX[i] = Math.sin(this.life[i] * 7.0 + i) * 45.0;
      }

      // Position update
      const newX = this.posX[i] + this.velX[i] * clampedDt;
      const newY = this.posY[i] + this.velY[i] * clampedDt;

      // Floor Bouncing Simulation
      const fY = this.floorY[i];
      if (newY >= fY && this.velY[i] > 0) {
        if (type === ParticleType.SPARK || type === ParticleType.BLOOD || type === ParticleType.RAIN) {
          this.posY[i] = fY;
          this.velY[i] = -this.velY[i] * this.elasticity[i];
          this.velX[i] *= 0.65; // Floor friction
          this.bounces[i]++;

          // Micro-splash on first bounce for sparks/blood/rain
          if (this.bounces[i] >= 3 || Math.abs(this.velY[i]) < 25) {
            this.velY[i] = 0;
            this.gravity[i] = 0;
            if (type === ParticleType.BLOOD) {
              this.size[i] = this.baseSize[i] * 1.5; // Flatten into puddle splat
            }
          }
        } else {
          // Snow / Ash dissipates on floor
          this.life[i] = Math.min(this.life[i], 0.2);
          this.posY[i] = newY;
        }
      } else {
        this.posX[i] = newX;
        this.posY[i] = newY;
      }

      // Rotation
      this.rotation[i] += this.rotSpeed[i] * clampedDt;

      // Life-based size & alpha modulation
      if (type === ParticleType.SOUL_EMBER) {
        // Pulsing ethereal size
        this.size[i] = this.baseSize[i] * (0.8 + 0.3 * Math.sin(this.life[i] * 10.0));
      } else if (type === ParticleType.SPARK) {
        // Shrinks as it cools
        this.size[i] = this.baseSize[i] * Math.pow(lifeNorm, 0.7);
      }
    }

    this.activeCount = activeRemain;
  }

  /**
   * Instanced WebGL2 Render Call
   */
  public render(cameraX: number, cameraY: number, viewWidth: number, viewHeight: number): void {
    if (!this.gl || !this.initialized || this.activeCount === 0 || !this.quadVao || !this.program) {
      return;
    }

    const gl = this.gl;

    // 1. Pack active particle instances into preallocated Float32Array
    let count = 0;
    let offset = 0;

    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (this.active[i] === 0) continue;

      const lifeNorm = this.life[i] / this.maxLife[i];

      // a_instPos (vec3)
      this.instancedData[offset++] = this.posX[i];
      this.instancedData[offset++] = this.posY[i];
      this.instancedData[offset++] = this.posZ[i];

      // a_instVel (vec3)
      this.instancedData[offset++] = this.velX[i];
      this.instancedData[offset++] = this.velY[i];
      this.instancedData[offset++] = this.velZ[i];

      // a_instColor (vec4: r, g, b, a * fade)
      this.instancedData[offset++] = this.colorR[i];
      this.instancedData[offset++] = this.colorG[i];
      this.instancedData[offset++] = this.colorB[i];
      this.instancedData[offset++] = this.colorA[i] * Math.min(1.0, lifeNorm * 1.5);

      // a_instParams (vec4: size, rotation, lifeNorm, type)
      this.instancedData[offset++] = this.size[i];
      this.instancedData[offset++] = this.rotation[i];
      this.instancedData[offset++] = lifeNorm;
      this.instancedData[offset++] = this.pType[i];

      count++;
    }

    if (count === 0) return;

    // 2. Stream instance data into VBO (single subData transfer)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instancedVbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.instancedData.subarray(0, count * FLOATS_PER_INSTANCE));

    // 3. Setup Orthographic Camera Matrix [cameraX, cameraY, w, h] -> WebGL NDC [-1, 1]
    // 2D orthographic projection matrix:
    // [ 2/w,     0,   0,   -(2*camX + w)/w ]
    // [   0,  -2/h,   0,    (2*camY + h)/h ] (inverted Y for canvas 2D coordinate match)
    // [   0,     0,  -1,                 0 ]
    // [   0,     0,   0,                 1 ]
    const w = viewWidth;
    const h = viewHeight;
    this.viewProj[0] = 2.0 / w;
    this.viewProj[1] = 0.0;
    this.viewProj[2] = 0.0;
    this.viewProj[3] = 0.0;

    this.viewProj[4] = 0.0;
    this.viewProj[5] = -2.0 / h;
    this.viewProj[6] = 0.0;
    this.viewProj[7] = 0.0;

    this.viewProj[8] = 0.0;
    this.viewProj[9] = 0.0;
    this.viewProj[10] = 1.0;
    this.viewProj[11] = 0.0;

    this.viewProj[12] = -(2.0 * cameraX + w) / w;
    this.viewProj[13] = (2.0 * cameraY + h) / h;
    this.viewProj[14] = 0.0;
    this.viewProj[15] = 1.0;

    // 4. Render Instanced Draw
    gl.useProgram(this.program);
    gl.uniformMatrix4fv(this.uViewProjLoc, false, this.viewProj);

    gl.enable(gl.BLEND);
    // Premultiplied / Additive blended particles for incandescent gothic glow
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

    gl.bindVertexArray(this.quadVao);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, count);

    gl.bindVertexArray(null);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }

  /**
   * 2D Canvas Fallback Renderer for low-end / canvas 2D fallback mode
   */
  public renderCanvas2D(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number): void {
    if (this.activeCount === 0) return;

    ctx.save();
    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (this.active[i] === 0) continue;

      const px = this.posX[i] - cameraX;
      const py = this.posY[i] - cameraY;
      const lifeNorm = this.life[i] / this.maxLife[i];
      const alpha = this.colorA[i] * Math.min(1.0, lifeNorm * 1.5);
      const sz = this.size[i];
      const type = this.pType[i];

      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = `rgb(${Math.round(this.colorR[i] * 255)}, ${Math.round(this.colorG[i] * 255)}, ${Math.round(this.colorB[i] * 255)})`;

      if (type === ParticleType.SPARK) {
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(px, py, sz * 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === ParticleType.BLOOD) {
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(px, py, sz * 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === ParticleType.RAIN) {
        ctx.shadowBlur = 0;
        ctx.fillRect(px, py, 1.5, sz * 2.0);
      } else if (type === ParticleType.SOUL_EMBER) {
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(px, py, sz * 0.7, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(px, py, sz * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  public clear(): void {
    this.active.fill(0);
    this.activeCount = 0;
    this.nextIndex = 0;
  }

  public destroy(): void {
    if (!this.gl) return;
    if (this.quadVbo) this.gl.deleteBuffer(this.quadVbo);
    if (this.instancedVbo) this.gl.deleteBuffer(this.instancedVbo);
    if (this.quadVao) this.gl.deleteVertexArray(this.quadVao);
    if (this.program) this.gl.deleteProgram(this.program);
    this.initialized = false;
  }
}
