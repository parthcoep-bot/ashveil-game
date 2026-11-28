#version 300 es
// ============================================================================
// AETHERIA: SHATTERED SPIRE - REAL-TIME WATER & RAIN PUDDLE GLSL SHADER
// ============================================================================
// Features:
// 1. Inverted sprite & scene reflections distorted by dynamic wave normal maps
// 2. Concentric dynamic ripples triggered by player/enemy footsteps & raindrops
// 3. Multi-frequency Gerstner wave displacement & caustic highlights
// 4. Heat-haze turbulence UV offset distortion (magma / volcanic / swamp haze)
// 5. Fresnel reflectance blending (Schlick's approximation)
// 6. Murky gothic deep vs shallow water color gradient & shoreline foam fringe
// ============================================================================

precision highp float;

#ifdef VERTEX_SHADER

layout(location = 0) in vec2 a_position;
layout(location = 1) in vec2 a_texCoord;

uniform mat4 u_projection;
uniform mat4 u_view;
uniform mat4 u_model;

out vec2 v_uv;
out vec2 v_screenCoord;
out vec2 v_worldPos;

void main() {
    v_uv = a_texCoord;
    vec4 worldPos = u_model * vec4(a_position, 0.0, 1.0);
    v_worldPos = worldPos.xy;
    vec4 clipPos = u_projection * u_view * worldPos;
    gl_Position = clipPos;
    // Map normalized device coords [-1, 1] to screen texture UV [0, 1]
    v_screenCoord = (clipPos.xy / clipPos.w) * 0.5 + 0.5;
}

#endif // VERTEX_SHADER

#ifdef FRAGMENT_SHADER

in vec2 v_uv;
in vec2 v_screenCoord;
in vec2 v_worldPos;

out vec4 fragColor;

// Texture samplers
uniform sampler2D u_sceneTexture;       // Background/underwater scene (refraction)
uniform sampler2D u_reflectionTexture;  // Inverted scene/sprites above water
uniform sampler2D u_normalMap;          // Optional water normal map (or procedural fallback)
uniform sampler2D u_noiseTexture;       // Perlin/Simplex noise texture

// Global environmental uniforms
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_cameraPos;
uniform float u_waterLevel;             // World Y line of the water body

// Water aesthetic colors & parameters
uniform vec4 u_waterDeepColor;          // Murky deep water tint (default: vec4(0.02, 0.08, 0.14, 0.90))
uniform vec4 u_waterShallowColor;       // Shallow water tint (default: vec4(0.08, 0.22, 0.30, 0.65))
uniform vec4 u_foamColor;               // Shoreline foam color (default: vec4(0.85, 0.92, 0.98, 0.85))
uniform float u_waveSpeed;              // Wave progression speed (default: 1.2)
uniform float u_waveFrequency;          // Wave density (default: 0.05)
uniform float u_waveStrength;           // Surface normal perturbation factor (default: 0.035)
uniform float u_clarity;                // Water clarity [0.0 = muddy, 1.0 = crystalline] (default: 0.6)
uniform float u_fresnelPower;           // Exponent for Schlick Fresnel (default: 4.0)

// Dynamic concentric footstep & raindrop ripples
// Each ripple: xy = world position, z = spawn timestamp in seconds, w = amplitude/radius multiplier
#define MAX_RIPPLES 32
uniform vec4 u_ripples[MAX_RIPPLES];
uniform int u_rippleCount;
uniform float u_rippleSpeed;            // Expansion velocity in px/s (default: 120.0)
uniform float u_rippleFrequency;        // Ring wave frequency (default: 0.15)
uniform float u_rippleDecay;            // Decay rate over time (default: 1.8)

// Heat-haze distortion uniforms (for volcanic / infernal / summer heat shimmer)
uniform float u_heatHazeStrength;       // 0.0 = disabled, >0.0 = active heat haze
uniform float u_heatHazeSpeed;          // Heat wave scroll speed (default: 2.5)

// ----------------------------------------------------------------------------
// Procedural Pseudo-Random & 2D Simplex/Perlin Noise
// ----------------------------------------------------------------------------
vec2 hash2(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    return mix(
        mix(dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
            dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
        mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
            dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
        u.y
    );
}

// ----------------------------------------------------------------------------
// Multi-Octave Wave Height & Normal Generation
// ----------------------------------------------------------------------------
float calculateWaveHeight(vec2 worldCoord) {
    float time = u_time * u_waveSpeed;
    float freq = u_waveFrequency;
    
    // Wave octave 1: primary directional wave
    float h1 = sin(worldCoord.x * freq + time * 1.5 + worldCoord.y * freq * 0.4);
    // Wave octave 2: secondary cross wave
    float h2 = sin((worldCoord.x * 0.7 - worldCoord.y * 1.2) * freq * 1.3 - time * 2.1) * 0.5;
    // Wave octave 3: fine ripple chop
    float h3 = cos((worldCoord.x * 1.6 + worldCoord.y * 0.9) * freq * 2.8 + time * 3.4) * 0.25;
    // Continuous noise perturbation
    float n = noise2D(worldCoord * 0.02 + vec2(time * 0.1, -time * 0.08)) * 0.35;

    return (h1 + h2 + h3 + n);
}

// ----------------------------------------------------------------------------
// Concentric Ripple Wave Generation (Footsteps & Raindrops)
// ----------------------------------------------------------------------------
vec2 calculateConcentricRipples(vec2 worldCoord) {
    vec2 rippleOffset = vec2(0.0);
    float speed = (u_rippleSpeed > 0.0) ? u_rippleSpeed : 120.0;
    float freq = (u_rippleFrequency > 0.0) ? u_rippleFrequency : 0.18;
    float decay = (u_rippleDecay > 0.0) ? u_rippleDecay : 1.7;

    for (int i = 0; i < MAX_RIPPLES; i++) {
        if (i >= u_rippleCount) break;

        vec4 r = u_ripples[i];
        vec2 center = r.xy;
        float birthTime = r.z;
        float intensity = (r.w > 0.0) ? r.w : 1.0;

        float age = u_time - birthTime;
        if (age < 0.0 || age > 3.0) continue; // Ripple has died out

        float dist = length(worldCoord - center);
        float currentRadius = age * speed;
        float distDelta = dist - currentRadius;

        // Ripple ring envelope (Gaussian ring profile)
        float ringWidth = 24.0 + age * 8.0;
        float envelope = exp(-0.5 * (distDelta * distDelta) / (ringWidth * ringWidth));
        
        // Time and distance decay
        float timeDecay = exp(-age * decay);
        float distDecay = 1.0 / (1.0 + dist * 0.008);

        // Sinusoidal crest and trough
        float wave = sin(distDelta * freq) * envelope * timeDecay * distDecay * intensity;

        // Normal perturbation along radial vector
        if (dist > 0.001) {
            vec2 dir = (worldCoord - center) / dist;
            rippleOffset += dir * wave * 0.04;
        }
    }

    return rippleOffset;
}

// ----------------------------------------------------------------------------
// Heat-Haze Distortion UV Offset
// ----------------------------------------------------------------------------
vec2 calculateHeatHaze(vec2 uv, vec2 worldCoord) {
    if (u_heatHazeStrength <= 0.0001) return vec2(0.0);

    float t = u_time * u_heatHazeSpeed;
    // High-frequency turbulent vertical distortion
    float hazeX = sin(worldCoord.y * 0.08 + t * 4.0) * cos(worldCoord.x * 0.04 + t * 2.0);
    float hazeY = cos(worldCoord.y * 0.12 + t * 5.5) * sin(worldCoord.x * 0.06 - t * 3.0);
    
    // Add micro-noise
    float micro = noise2D(worldCoord * 0.05 + vec2(0.0, t * 1.5));

    return vec2(hazeX * 0.5 + micro * 0.5, hazeY) * (u_heatHazeStrength * 0.015);
}

// ----------------------------------------------------------------------------
// MAIN FRAGMENT PROCESSING
// ----------------------------------------------------------------------------
void main() {
    vec2 worldCoord = v_worldPos;

    // 1. Compute Wave Normals via Finite Differences
    float eps = 1.5;
    float hL = calculateWaveHeight(worldCoord - vec2(eps, 0.0));
    float hR = calculateWaveHeight(worldCoord + vec2(eps, 0.0));
    float hD = calculateWaveHeight(worldCoord - vec2(0.0, eps));
    float hU = calculateWaveHeight(worldCoord + vec2(0.0, eps));

    vec2 waveGrad = vec2(hR - hL, hU - hD) * 0.5;
    vec3 waveNormal = normalize(vec3(-waveGrad * u_waveStrength, 1.0));

    // 2. Add Concentric Footstep & Raindrop Ripples
    vec2 rippleNormals = calculateConcentricRipples(worldCoord);
    waveNormal.xy += rippleNormals;
    waveNormal = normalize(waveNormal);

    // 3. Heat Haze UV Offset
    vec2 heatHazeUV = calculateHeatHaze(v_screenCoord, worldCoord);

    // 4. Inverted Reflection UV Mapping
    // In a 2.5D side/isometric projection, reflection mirrors vertically across water surface
    vec2 screenUV = v_screenCoord + heatHazeUV;
    
    // Reflection sampling: invert Y relative to the water line or screen coord
    vec2 reflectionUV = vec2(screenUV.x + waveNormal.x * 0.025, 1.0 - screenUV.y + waveNormal.y * 0.025);
    reflectionUV = clamp(reflectionUV, 0.001, 0.999);

    // Refraction sampling: look through water into submerged tiles / entities
    vec2 refractionUV = screenUV + waveNormal.xy * (0.015 * (1.0 - u_clarity * 0.5));
    refractionUV = clamp(refractionUV, 0.001, 0.999);

    // 5. Sample Textures
    vec4 refractionColor = texture(u_sceneTexture, refractionUV);
    vec4 reflectionColor = texture(u_reflectionTexture, reflectionUV);

    // Fallback if no separate reflection texture bound: sample scene with inverted offset
    if (length(reflectionColor.rgb) < 0.001 && reflectionColor.a < 0.01) {
        reflectionColor = texture(u_sceneTexture, vec2(refractionUV.x, clamp(1.0 - refractionUV.y, 0.0, 1.0)));
        reflectionColor.rgb *= vec3(0.7, 0.85, 1.0); // Slight sky reflection tint
    }

    // 6. Fresnel Effect (Schlick's approximation)
    // Looking straight down: low reflection, high refraction. Glancing angle: strong reflection.
    vec3 viewDir = vec3(0.0, 0.0, 1.0); // Orthographic top-down / 2.5D view vector
    float NdotV = max(dot(waveNormal, viewDir), 0.0);
    float f0 = 0.04; // Typical water reflectance at normal incidence
    float fresnel = f0 + (1.0 - f0) * pow(1.0 - NdotV, (u_fresnelPower > 0.0 ? u_fresnelPower : 4.0));
    fresnel = clamp(fresnel * 1.5, 0.15, 0.85);

    // 7. Depth Gradient & Murky Gothic Coloring
    // Deep vs shallow blend based on vertical distance from water edge (v_uv.y)
    float depthFactor = smoothstep(0.0, 0.8, v_uv.y);
    vec4 waterBodyTint = mix(u_waterShallowColor, u_waterDeepColor, depthFactor);

    // Combine underwater refraction with water depth tint
    vec3 submerged = mix(refractionColor.rgb, waterBodyTint.rgb, waterBodyTint.a * (1.0 - u_clarity * 0.3));

    // Combine refraction with inverted reflection via Fresnel factor
    vec3 finalColor = mix(submerged, reflectionColor.rgb * 1.15, fresnel);

    // 8. Caustic Sunlight / Moonlight Highlights
    float caustic = pow(max(0.0, waveNormal.y * 0.6 + waveNormal.x * 0.4), 8.0) * 0.35;
    finalColor += vec3(caustic) * (u_clarity * 0.8);

    // 9. Shoreline / Puddle Edge Foam
    float foamLine = smoothstep(0.08, 0.0, v_uv.y) + smoothstep(0.92, 1.0, v_uv.y);
    float foamNoise = noise2D(worldCoord * 0.1 + vec2(u_time * 0.5, 0.0));
    float foam = smoothstep(0.4, 0.7, foamNoise) * foamLine;
    finalColor = mix(finalColor, u_foamColor.rgb, foam * u_foamColor.a);

    // 10. Specular Sun/Light Glint
    vec3 lightDir = normalize(vec3(0.4, 0.6, 0.7));
    vec3 halfVec = normalize(lightDir + viewDir);
    float spec = pow(max(dot(waveNormal, halfVec), 0.0), 32.0);
    finalColor += vec3(1.0, 0.95, 0.85) * (spec * 0.6);

    fragColor = vec4(finalColor, max(waterBodyTint.a, 0.75));
}

#endif // FRAGMENT_SHADER
