#version 300 es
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

// ----------------------------------------------------------------------------
// NOISE & PERLIN FLICKER HELPERS
// ----------------------------------------------------------------------------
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

// Multi-octave Perlin-like flame & torch jitter (organic micro-pops & breathing)
float calculatePerlinFlicker(float time, float seed) {
    float slowBreath = noise1(time * 2.2 + seed * 19.31) * 0.45;
    float medWaver   = noise1(time * 7.4 + seed * 43.17) * 0.35;
    float fastPop    = noise1(time * 21.0 + seed * 71.93) * 0.20;
    // Map to range centered on 1.0 with natural fluctuation
    return (slowBreath + medWaver + fastPop) * 0.7 + 0.65;
}

// ----------------------------------------------------------------------------
// COLOR TEMPERATURE FALLOFF
// Shifts warm fire core towards deep amber/gothic ruby embers at perimeter
// ----------------------------------------------------------------------------
vec3 applyColorTemperatureFalloff(vec3 baseColor, float distRatio) {
    vec3 warmCore   = mix(baseColor, vec3(1.0, 0.96, 0.88), 0.30);
    vec3 coldFringe = baseColor * vec3(1.15, 0.72, 0.48); // Gothic ember shift
    return mix(warmCore, coldFringe, smoothstep(0.15, 0.95, distRatio));
}

// ----------------------------------------------------------------------------
// 2D RAYMARCHED SOFT SHADOW
// Traces a ray from current pixel towards the light position across u_occlusionMap
// Computes soft penumbra using distance-to-blocker ratio
// ----------------------------------------------------------------------------
float raymarchShadow(vec2 fragPx, vec2 lightPx, float lightRadius, float softness, int steps, float dither) {
    vec2 rayVec = lightPx - fragPx;
    float rayDist = length(rayVec);

    // If fragment is outside light radius or already on light source, skip ray
    if (rayDist < 2.0) return 1.0;
    if (rayDist > lightRadius) return 0.0;

    vec2 rayDir = rayVec / rayDist;
    float maxSteps = clamp(float(steps), 12.0, 64.0);
    float stepSize = rayDist / maxSteps;

    // Jitter start offset using dither to eliminate banding
    float currentT = stepSize * (0.8 + 0.4 * dither);
    float shadowVisibility = 1.0;
    float minPenumbra = 1.0;

    // Early exit if the pixel itself is inside a solid wall
    vec2 currentUV = fragPx / u_resolution;
    float selfOcc = texture(u_occlusionMap, currentUV).r;
    if (selfOcc > 0.75) {
        return 0.05; // Deep shadow inside solid geometry
    }

    for (int s = 0; s < 64; s++) {
        if (float(s) >= maxSteps) break;
        if (currentT >= rayDist - 2.0) break;

        vec2 samplePos = fragPx + rayDir * currentT;
        vec2 sampleUV = samplePos / u_resolution;

        // Boundary check
        if (sampleUV.x < 0.0 || sampleUV.x > 1.0 || sampleUV.y < 0.0 || sampleUV.y > 1.0) {
            currentT += stepSize;
            continue;
        }

        float occ = texture(u_occlusionMap, sampleUV).r;

        if (occ > 0.35) {
            // Blocker encountered
            float blockerDist = currentT;
            // Soft penumbra calculation based on distance from receiver to blocker vs light
            float penumbra = clamp((1.0 - occ) * softness * (blockerDist / (rayDist + 0.001)), 0.0, 1.0);
            minPenumbra = min(minPenumbra, penumbra);

            // If opaque blocker
            if (occ > 0.85) {
                shadowVisibility = min(shadowVisibility, minPenumbra * 0.1);
                break;
            } else {
                shadowVisibility = min(shadowVisibility, minPenumbra);
            }
        } else {
            // Empty space: update soft edge penumbra
            float edgeDist = 1.0 - occ;
            float penumbra = clamp(softness * (currentT / (rayDist + 0.001)), 0.0, 1.0);
            minPenumbra = min(minPenumbra, penumbra);
        }

        currentT += stepSize;
    }

    return clamp(shadowVisibility, 0.0, 1.0);
}

// ----------------------------------------------------------------------------
// MAIN SHADER EXECUTION
// ----------------------------------------------------------------------------
void main() {
    // Current fragment position in screen pixels
    vec2 fragPx = v_texCoord * u_resolution;

    // Sample Albedo Map
    vec4 albedoTex = texture(u_albedoMap, v_texCoord);
    if (albedoTex.a < 0.01) {
        discard;
    }
    vec3 albedo = albedoTex.rgb;

    // Sample Normal Map (_n)
    // RGB unpack: [0, 1] -> [-1, 1] tangent-space normal vector
    vec4 normalSample = texture(u_normalMap, v_texCoord);
    vec3 normal = normalSample.rgb * 2.0 - 1.0;
    // Invert green channel for top-down 2D canvas Y-axis coordinates
    normal.y = -normal.y;
    // Ensure normalization, fallback to flat normal facing viewer if degenerate
    float normalLenSq = dot(normal, normal);
    if (normalLenSq < 0.001) {
        normal = vec3(0.0, 0.0, 1.0);
    } else {
        normal = normalize(normal);
    }

    // Sample Specular & Material Map (_s)
    // R: Metallic [0 = dielectrics, 1 = gothic iron/gold]
    // G: Roughness [0 = mirror polished, 1 = chalky weathered stone]
    // B: Specular & Rim response boost
    // A: Ambient Occlusion / Crevice Cavity Shadow
    vec4 specSample = texture(u_specularMap, v_texCoord);
    float metallic  = clamp(specSample.r, 0.0, 1.0);
    float roughness = clamp(specSample.g, 0.05, 1.0);
    float specRim   = clamp(specSample.b, 0.0, 1.0);
    float cavityAO  = clamp(specSample.a, 0.05, 1.0);

    // View Vector (orthographic 2.5D camera pointing directly along +Z axis)
    vec3 V = vec3(0.0, 0.0, 1.0);

    // Dithering hash for smooth penumbra gradients without banding
    float dither = hash2(fragPx + fract(u_time * 0.1));

    // Accumulated Light Accumulators
    vec3 diffuseLightAcc = vec3(0.0);
    vec3 specularLightAcc = vec3(0.0);

    int activeCount = min(u_lightCount, MAX_LIGHTS);

    for (int i = 0; i < MAX_LIGHTS; i++) {
        if (i >= activeCount) break;

        PointLight light = u_lights[i];
        vec2 lightPx = light.position.xy;
        float lightZ = max(light.position.z, 8.0); // Minimum height elevation for natural 3D relief

        vec2 toLight2D = lightPx - fragPx;
        float dist2D = length(toLight2D);

        // Cull lights out of reach
        if (dist2D >= light.radius) {
            continue;
        }

        // Flame / Magic Perlin Flicker
        float flickerFactor = 1.0;
        if (light.flicker > 0.001) {
            float seed = float(i) * 13.37;
            float rawFlicker = calculatePerlinFlicker(u_time, seed);
            flickerFactor = mix(1.0, rawFlicker, light.flicker);
        }

        // 2D Raymarched Soft Shadows
        float shadow = 1.0;
        if (light.shadowCast > 0.5) {
            float softness = max(u_globalShadowSoftness, 8.0);
            int steps = u_shadowRaySteps > 0 ? u_shadowRaySteps : 32;
            shadow = raymarchShadow(fragPx, lightPx, light.radius, softness, steps, dither);
            if (shadow <= 0.001) {
                continue; // Fully occluded
            }
        }

        // Distance & Inverse-Square Attenuation
        float normDist = dist2D / light.radius;
        // Smooth windowed polynomial falloff
        float window = clamp(1.0 - pow(normDist, 2.0), 0.0, 1.0);
        float atten = (window * window) / (1.0 + pow(normDist, light.falloff) * 2.0);

        // Color Temperature Gradient Falloff
        vec3 lightRgb = light.color.rgb;
        vec3 gradedColor = applyColorTemperatureFalloff(lightRgb, normDist);
        float intensity = light.color.a * flickerFactor;

        // 3D Light Vector
        vec3 lightVec3D = vec3(toLight2D, lightZ);
        vec3 L = normalize(lightVec3D);

        // Halfway Vector for Blinn-Phong Specular
        vec3 H = normalize(L + V);

        // Diffuse Lambertian with Gothic Half-Lambert wrap for smooth dark transitions
        float NdotL = dot(normal, L);
        float wrap = 0.22;
        float halfLambert = max((NdotL + wrap) / (1.0 + wrap), 0.0);
        // Deep gothic shadow steepening
        float diffuseIntensity = pow(halfLambert, 1.4);

        // Sharp Specular Highlight
        float NdotH = max(dot(normal, H), 0.0);
        float shininess = mix(160.0, 8.0, roughness);
        float specExponent = pow(NdotH, shininess);
        // Metal tints specular with albedo; dielectric has white specular
        vec3 specColor = mix(vec3(1.0), albedo, metallic * 0.85);
        vec3 pointSpecular = specColor * (specExponent * (1.2 + specRim * 1.5) * (1.0 - roughness * 0.6));

        // Accumulate this light
        vec3 lightFlux = gradedColor * (intensity * atten * shadow);
        diffuseLightAcc += lightFlux * diffuseIntensity;
        specularLightAcc += lightFlux * pointSpecular;
    }

    // ------------------------------------------------------------------------
    // SHARP SPECULAR RIM-LIGHTING (Moonlight / Celestial / Backlight Direction)
    // ------------------------------------------------------------------------
    vec3 rimDir = normalize(u_rimLightDir);
    float NdotV = max(dot(normal, V), 0.0);
    // Silhouette curvature: strongest where surface faces perpendicular to camera
    float rimSilhouette = pow(1.0 - NdotV, 3.2);
    // Alignment with rim light direction in tangent space
    float rimAlign = max(dot(normal, rimDir) * 0.65 + 0.35, 0.0);
    // Sharp specular rim crest
    vec3 rimLight = u_rimLightColor * (rimSilhouette * rimAlign * u_rimLightIntensity * (0.5 + specRim * 1.5));

    // ------------------------------------------------------------------------
    // AMBIENT LIGHTING & DEEP GOTHIC OCCLUSION
    // ------------------------------------------------------------------------
    // Deep gothic ambient with cavity occlusion in crevices and beneath armor
    vec3 ambient = u_ambientColor * cavityAO;

    // Total Diffuse Term
    vec3 finalDiffuse = albedo * (ambient + diffuseLightAcc);

    // Total Specular & Rim Term (crevice AO also dampens specular in deep folds)
    vec3 finalSpecular = (specularLightAcc + rimLight) * cavityAO;

    // Composite Final Fragment
    vec3 finalColor = finalDiffuse + finalSpecular;

    // Preserve original sprite alpha
    fragColor = vec4(finalColor, albedoTex.a);
}
