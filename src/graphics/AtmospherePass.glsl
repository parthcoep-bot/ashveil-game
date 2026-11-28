#version 300 es
// ============================================================================
// AETHERIA: SHATTERED SPIRE - VOLUMETRIC ATMOSPHERE & PARALLAX DEPTH PASS
// ============================================================================
// Features:
// 1. Multi-Layer Volumetric Ground Fog:
//    - Dual-octave FBM mist layers with parallax wind drift
//    - Exponential height falloff hugging terrain & floor tiles
//    - Soft depth blending & murky gothic biome color absorption
// 2. Angled God Rays (Volumetric Crepuscular Light Shafts):
//    - Screen-space radial & directional raymarching from celestial source
//    - Occlusion accumulation from spire silhouettes & roofs
//    - Exponential distance decay & Mie-scattering phase function
// 3. Floating Sun/Moonlit Dust Motes:
//    - Procedural microscopic motes drifting through light beams
//    - Animated scintillation & phase shimmer when caught in god rays
// 4. Tilt-Shift Depth-of-Field (Miniature Gothic Aesthetic):
//    - Tunable horizontal/angled focal plane & depth range
//    - Multi-tap Poisson disc bokeh blur with chromatic fringe
// ============================================================================

precision highp float;

#ifdef VERTEX_SHADER

// Fullscreen quad input
layout(location = 0) in vec2 a_position;
layout(location = 1) in vec2 a_texCoord;

out vec2 v_uv;
out vec2 v_screenCoord;

void main() {
    v_uv = a_texCoord;
    v_screenCoord = a_position; // Normalized Device Coordinates [-1, 1]
    gl_Position = vec4(a_position, 0.0, 1.0);
}

#endif // VERTEX_SHADER

#ifdef FRAGMENT_SHADER

in vec2 v_uv;
in vec2 v_screenCoord;

out vec4 fragColor;

// Texture samplers
uniform sampler2D u_sceneColor;       // Rendered main game scene (HDR / LDR)
uniform sampler2D u_depthTexture;     // Depth buffer or layer occluder map
uniform sampler2D u_noiseTexture;     // Atmospheric noise map (or procedural fallback)

// Screen & Camera Uniforms
uniform vec2 u_resolution;
uniform vec2 u_cameraPos;
uniform float u_time;

// 1. Multi-Layer Volumetric Fog Uniforms
uniform vec4 u_fogColor;              // Gothic mist color (default: vec4(0.12, 0.16, 0.22, 0.75))
uniform vec4 u_groundMistColor;       // Low-lying dense ground mist (default: vec4(0.08, 0.12, 0.18, 0.85))
uniform float u_fogDensity;           // Base fog opacity [0.0 = none, 1.0 = thick soup]
uniform float u_fogHeight;            // World Y coordinate of fog base
uniform float u_fogFalloff;           // Exponential vertical height falloff rate
uniform vec2 u_fogWind;               // Wind drift vector (px/s)
uniform float u_fogTurbulence;        // Wisp swirling factor

// 2. Angled God Rays Uniforms
uniform vec2 u_lightSourceScreenPos;  // Screen-space light position [0..1, 0..1] (e.g. (0.35, -0.15))
uniform vec3 u_godRayColor;           // Light shaft tint (default: vec3(1.0, 0.92, 0.78))
uniform float u_godRayIntensity;      // Brightness multiplier [0.0 = off, 1.0 = normal, 2.0+ = dramatic]
uniform float u_godRayDecay;          // March decay per step (default: 0.96)
uniform float u_godRayWeight;         // Ray sample weight (default: 0.25)
uniform float u_godRayDensity;        // Ray step spacing (default: 0.85)
uniform int u_godRaySamples;          // Raymarch sample count (default: 36, max: 64)
uniform float u_godRayAngle;          // Directional ray tilt angle (radians)

// 3. Floating Dust Motes Uniforms
uniform float u_moteDensity;          // Particle frequency [0.0 = none, 1.0 = dense]
uniform float u_moteSpeed;            // Particle drift speed
uniform vec3 u_moteColor;             // Particle tint (default: vec3(1.0, 0.95, 0.85))

// 4. Tilt-Shift Depth-of-Field Uniforms
uniform bool u_enableTiltShift;       // Toggle tilt-shift effect
uniform float u_focusPlane;           // Screen Y center of sharp focus band [0.0 to 1.0] (default: 0.55)
uniform float u_focusRange;           // Half-height of sharp focal band (default: 0.18)
uniform float u_blurRadius;           // Maximum bokeh blur radius (default: 6.0)

// ----------------------------------------------------------------------------
// Procedural Hash & Simplex-style Noise
// ----------------------------------------------------------------------------
float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
}

float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    return mix(
        mix(hash12(i + vec2(0.0, 0.0)), hash12(i + vec2(1.0, 0.0)), u.x),
        mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
        u.y
    );
}

float fbm2D(vec2 p) {
    float total = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);

    for (int i = 0; i < 4; i++) {
        total += amp * noise2D(p);
        p = rot * p * 2.02;
        amp *= 0.5;
    }
    return total;
}

// ----------------------------------------------------------------------------
// 1. MULTI-LAYER VOLUMETRIC GROUND FOG
// ----------------------------------------------------------------------------
vec4 calculateVolumetricFog(vec2 uv, vec2 worldCoord) {
    if (u_fogDensity <= 0.001) return vec4(0.0);

    vec2 wind = (length(u_fogWind) > 0.0) ? u_fogWind : vec2(18.0, 4.0);
    float t = u_time * 0.05;

    // Layer 1: Dense low-altitude ground fog
    vec2 fogCoord1 = (worldCoord + wind * u_time) * 0.0012;
    float noiseL1 = fbm2D(fogCoord1 + vec2(t * 0.2, 0.0));
    
    // Layer 2: Faster wispy high-altitude mist drifting obliquely
    vec2 fogCoord2 = (worldCoord + vec2(-wind.x * 0.7, wind.y * 1.3) * u_time) * 0.0028;
    float noiseL2 = fbm2D(fogCoord2 - vec2(0.0, t * 0.4));

    // Vertical height exponential decay relative to terrain ground level
    float falloff = (u_fogFalloff > 0.0) ? u_fogFalloff : 0.0035;
    float groundDiff = max(0.0, worldCoord.y - u_fogHeight);
    float heightAttenuation = exp(-groundDiff * falloff);

    // Screen Y gradient (stronger towards bottom of viewport for depth perspective)
    float screenYGrad = smoothstep(0.1, 0.9, uv.y);

    // Composite density
    float mistDensity1 = smoothstep(0.25, 0.75, noiseL1) * heightAttenuation;
    float mistDensity2 = smoothstep(0.35, 0.85, noiseL2) * pow(heightAttenuation, 0.65) * 0.6;

    float combinedMist = (mistDensity1 + mistDensity2) * u_fogDensity * screenYGrad;
    combinedMist = clamp(combinedMist, 0.0, 0.92);

    // Blend ground mist tint with upper atmospheric fog tint
    vec3 fogRGB = mix(u_groundMistColor.rgb, u_fogColor.rgb, pow(1.0 - heightAttenuation, 1.2));

    return vec4(fogRGB, combinedMist);
}

// ----------------------------------------------------------------------------
// 2. ANGLED GOD RAYS (CREPUSCULAR LIGHT MARCHING)
// ----------------------------------------------------------------------------
vec3 calculateGodRays(vec2 uv) {
    if (u_godRayIntensity <= 0.001) return vec3(0.0);

    vec2 lightPos = u_lightSourceScreenPos;
    if (lightPos.x == 0.0 && lightPos.y == 0.0) {
        // Default light source positioned near upper sky
        lightPos = vec2(0.45, -0.2);
    }

    // Direction from light source towards current pixel
    vec2 deltaTexCoord = (uv - lightPos);
    
    // Apply directional angle slant if specified
    if (abs(u_godRayAngle) > 0.001) {
        float cosA = cos(u_godRayAngle);
        float sinA = sin(u_godRayAngle);
        deltaTexCoord = vec2(
            deltaTexCoord.x * cosA - deltaTexCoord.y * sinA,
            deltaTexCoord.x * sinA + deltaTexCoord.y * cosA
        );
    }

    int samples = (u_godRaySamples > 0 && u_godRaySamples <= 64) ? u_godRaySamples : 36;
    deltaTexCoord *= (u_godRayDensity > 0.0 ? u_godRayDensity : 0.85) / float(samples);

    vec2 sampleUV = uv;
    vec3 rayAccum = vec3(0.0);
    float illuminationDecay = 1.0;
    float decayRate = (u_godRayDecay > 0.0) ? u_godRayDecay : 0.96;
    float weight = (u_godRayWeight > 0.0) ? u_godRayWeight : 0.22;

    // Raymarch towards light source
    for (int i = 0; i < 64; i++) {
        if (i >= samples) break;

        sampleUV -= deltaTexCoord;

        // Boundary check
        if (sampleUV.x < 0.0 || sampleUV.x > 1.0 || sampleUV.y < 0.0 || sampleUV.y > 1.0) {
            break;
        }

        // Sample scene sample luminance as occluder
        vec4 sampleColor = texture(u_sceneColor, sampleUV);
        float luminance = dot(sampleColor.rgb, vec3(0.299, 0.587, 0.114));

        // High luminance sky / sun cracks transmit light, dark roofs/spires occlude
        float transmission = smoothstep(0.4, 0.95, luminance);
        vec3 lightSample = sampleColor.rgb * transmission;

        lightSample *= illuminationDecay * weight;
        rayAccum += lightSample;
        illuminationDecay *= decayRate;
    }

    vec3 tint = (length(u_godRayColor) > 0.01) ? u_godRayColor : vec3(1.0, 0.92, 0.78);
    return rayAccum * tint * u_godRayIntensity;
}

// ----------------------------------------------------------------------------
// 3. FLOATING DUST MOTES
// ----------------------------------------------------------------------------
vec3 calculateDustMotes(vec2 uv, vec2 worldCoord, float rayMask) {
    if (u_moteDensity <= 0.001) return vec3(0.0);

    float speed = (u_moteSpeed > 0.0) ? u_moteSpeed : 1.0;
    float t = u_time * speed * 0.4;
    vec3 moteColor = (length(u_moteColor) > 0.01) ? u_moteColor : vec3(1.0, 0.95, 0.85);

    // Divide screen into cellular grid
    vec2 gridPos = (worldCoord * 0.08) + vec2(sin(t * 0.5) * 8.0, -t * 12.0);
    vec2 cellId = floor(gridPos);
    vec2 cellFract = fract(gridPos);

    float motes = 0.0;

    // Check 3x3 neighboring cells for mote particles
    for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
            vec2 neighbor = vec2(float(x), float(y));
            vec2 seed = cellId + neighbor;
            vec2 motePos = hash22(seed); // Random point in cell [0, 1]

            // Animated brownian motion
            motePos += vec2(
                sin(t * 1.5 + seed.x * 23.1) * 0.25,
                cos(t * 1.8 + seed.y * 19.4) * 0.25
            );

            float d = length(cellFract - (neighbor + motePos));
            
            // Micro-particle Gaussian kernel
            float moteRadius = 0.08 * (0.5 + 0.5 * hash12(seed + 41.0));
            float intensity = exp(- (d * d) / (moteRadius * moteRadius));

            // Scintillation / twinkle
            float twinkle = sin(u_time * 4.0 + seed.x * 50.0 + seed.y * 30.0) * 0.5 + 0.5;
            motes += intensity * twinkle;
        }
    }

    // Boost motes when illuminated by God Rays
    float rayBoost = 1.0 + rayMask * 3.5;
    return moteColor * motes * (u_moteDensity * 0.45) * rayBoost;
}

// ----------------------------------------------------------------------------
// 4. TILT-SHIFT DEPTH OF FIELD (POISSON DISC BOKEH BLUR)
// ----------------------------------------------------------------------------
vec4 applyTiltShift(sampler2D tex, vec2 uv, vec2 resolution) {
    if (!u_enableTiltShift) {
        return texture(tex, uv);
    }

    float focusCenter = (u_focusPlane > 0.0) ? u_focusPlane : 0.55;
    float focusRange = (u_focusRange > 0.0) ? u_focusRange : 0.16;
    float maxBlur = (u_blurRadius > 0.0) ? u_blurRadius : 5.0;

    // Calculate distance from sharp focal line
    float distFromFocus = abs(uv.y - focusCenter);
    // Smooth transition from sharp zone to out-of-focus bokeh
    float coc = smoothstep(focusRange, focusRange * 2.2, distFromFocus) * maxBlur;

    if (coc < 0.1) {
        return texture(tex, uv);
    }

    // 12-sample Poisson disc pattern for circular bokeh discs
    vec2 texel = (1.0 / resolution) * coc;
    vec2 taps[12] = vec2[](
        vec2(-0.326, -0.406), vec2(-0.840, -0.074),
        vec2(-0.696,  0.457), vec2(-0.203,  0.621),
        vec2( 0.962, -0.195), vec2( 0.473, -0.480),
        vec2( 0.519,  0.767), vec2( 0.185, -0.893),
        vec2( 0.507,  0.064), vec2( 0.896,  0.412),
        vec2(-0.322, -0.933), vec2(-0.792, -0.598)
    );

    vec4 accum = texture(tex, uv) * 2.0;
    float totalWeight = 2.0;

    for (int i = 0; i < 12; i++) {
        vec2 offset = taps[i] * texel;
        // Subtle chromatic fringe on bokeh discs (miniature lens dispersion)
        vec4 tapColor;
        tapColor.r = texture(tex, uv + offset * 1.03).r;
        tapColor.g = texture(tex, uv + offset).g;
        tapColor.b = texture(tex, uv + offset * 0.97).b;
        tapColor.a = texture(tex, uv + offset).a;

        // Weight highlights slightly higher for luminous bokeh circles
        float lum = dot(tapColor.rgb, vec3(0.299, 0.587, 0.114));
        float bokehWeight = 1.0 + pow(lum, 3.0) * 1.5;

        accum += tapColor * bokehWeight;
        totalWeight += bokehWeight;
    }

    return accum / totalWeight;
}

// ----------------------------------------------------------------------------
// MAIN PASS COMPOSITOR
// ----------------------------------------------------------------------------
void main() {
    vec2 res = (u_resolution.x > 0.0 && u_resolution.y > 0.0) ? u_resolution : vec2(1920.0, 1080.0);
    vec2 worldCoord = (v_uv - 0.5) * res + u_cameraPos;

    // 1. Tilt-Shift Depth-of-Field Blur
    vec4 sceneColor = applyTiltShift(u_sceneColor, v_uv, res);

    // 2. Angled God Rays (Volumetric Light Shafts)
    vec3 godRays = calculateGodRays(v_uv);
    float rayLuminance = dot(godRays, vec3(0.299, 0.587, 0.114));

    // 3. Floating Dust Motes (Sparkling in Light Shafts)
    vec3 dustMotes = calculateDustMotes(v_uv, worldCoord, rayLuminance);

    // 4. Multi-Layer Volumetric Ground Fog
    vec4 fog = calculateVolumetricFog(v_uv, worldCoord);

    // ------------------------------------------------------------------------
    // Layer Compositing
    // ------------------------------------------------------------------------
    vec3 composite = sceneColor.rgb;

    // Blend scene under atmospheric ground fog
    composite = mix(composite, fog.rgb, fog.a);

    // Additively blend God Rays (with soft screen blend to avoid harsh clipping)
    composite = 1.0 - (1.0 - composite) * (1.0 - clamp(godRays, 0.0, 0.95));

    // Add floating sunlit dust motes
    composite += dustMotes;

    fragColor = vec4(composite, sceneColor.a);
}

#endif // FRAGMENT_SHADER
