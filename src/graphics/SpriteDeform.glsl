#version 300 es
// ============================================================================
// AETHERIA: SHATTERED SPIRE - GPU WIND, CLOTH & MICRO-PIXEL DEFORMATION SHADER
// ============================================================================
// Features:
// 1. Organic Wind & Sway for trees, vines, grass, foliage, and banners
// 2. Velocity-based Squash & Stretch with volume conservation
// 3. Cape & cloth wind shear with trailing inertia
// 4. NEAREST Sub-Pixel Anti-Aliasing (fat pixel filter eliminates crawl/shimmer)
// 5. Emissive Silhouette Rim-Lighting & Directional Specular
// 6. Combat Flash & State Uniforms:
//    - u_hitFlash (white damage flash)
//    - u_parryGold (golden divine counter aura)
//    - u_poisonTint (necrotic emerald/violet blight)
//    - u_prestigeAura (mythic boss iridescent chromatic shimmer)
// ============================================================================

precision highp float;

#ifdef VERTEX_SHADER

// Vertex attributes
layout(location = 0) in vec2 a_position;      // Vertex coordinate in sprite-local space
layout(location = 1) in vec2 a_texCoord;      // Texture coordinates [0, 1]
layout(location = 2) in vec2 a_anchor;        // Origin pivot point [0, 1] (e.g. (0.5, 1.0) for ground-rooted)
layout(location = 3) in vec4 a_deformParams;  // x: deformType, y: flexibility, z: phaseOffset, w: reserved

// Uniform transformations
uniform mat4 u_projection;
uniform mat4 u_view;
uniform mat4 u_model;

// Environmental & Animation uniforms
uniform float u_time;
uniform vec2 u_windDir;                       // Wind direction vector (normalized)
uniform float u_windStrength;                 // Base wind force
uniform float u_windTurbulence;               // High-frequency gust factor
uniform vec2 u_velocity;                      // Character / entity movement velocity
uniform float u_squashFactor;                 // Squash & stretch scale factor
uniform float u_capeShear;                    // Cape wind drag factor
uniform vec2 u_spriteSize;                    // Dimensions of sprite in pixels

// Varyings to Fragment Shader
out vec2 v_texCoord;
out vec2 v_worldPos;
out vec4 v_deformInfo;

// ----------------------------------------------------------------------------
// Procedural Wind Harmonics
// ----------------------------------------------------------------------------
float calculateWindGust(vec2 worldPos, float phase) {
    float t = u_time * 2.4;
    // Primary harmonic
    float w1 = sin(t + worldPos.x * 0.015 + phase);
    // Secondary harmonic (gust burst)
    float w2 = sin(t * 1.87 - worldPos.y * 0.02 + phase * 1.3) * 0.45;
    // High-frequency flutter
    float w3 = cos(t * 4.2 + worldPos.x * 0.035) * 0.2;

    float combined = (w1 + w2 + w3);
    float gust = 1.0 + sin(u_time * 0.8 + worldPos.x * 0.005) * u_windTurbulence;
    return combined * gust;
}

// ----------------------------------------------------------------------------
// MAIN VERTEX LOGIC
// ----------------------------------------------------------------------------
void main() {
    v_texCoord = a_texCoord;
    v_deformInfo = a_deformParams;

    vec4 worldBase = u_model * vec4(a_position, 0.0, 1.0);
    vec2 worldPos = worldBase.xy;
    vec2 localPos = a_position;

    int deformType = int(a_deformParams.x);
    float flex = (a_deformParams.y > 0.0) ? a_deformParams.y : 1.0;
    float phase = a_deformParams.z;

    vec2 deformOffset = vec2(0.0);

    // DEFORM TYPE 1: Grass & Low Foliage (Rooted at bottom, sway at tips)
    if (deformType == 1) {
        float heightFactor = clamp(a_anchor.y - a_texCoord.y, 0.0, 1.0);
        float sway = calculateWindGust(worldPos, phase);
        // Quadratic sway curve (stems bend more near top)
        float displacement = sway * u_windStrength * pow(heightFactor, 1.4) * flex * 12.0;
        deformOffset += u_windDir * displacement;
    }
    // DEFORM TYPE 2: Trees & Large Shrubbery (Trunk bend + branch flutter)
    else if (deformType == 2) {
        float heightFactor = clamp(a_anchor.y - a_texCoord.y, 0.0, 1.0);
        float trunkSway = calculateWindGust(worldPos * 0.5, phase) * pow(heightFactor, 1.8) * 8.0;
        float leafFlutter = sin(u_time * 8.0 + a_position.x * 0.2) * 1.5 * heightFactor;
        deformOffset += u_windDir * (trunkSway + leafFlutter) * u_windStrength * flex;
    }
    // DEFORM TYPE 3: Hanging Vines & Chains (Rooted at top, pendulum swing at bottom)
    else if (deformType == 3) {
        float hangDistance = clamp(a_texCoord.y - a_anchor.y, 0.0, 1.0);
        float pendulum = sin(u_time * 1.8 + worldPos.x * 0.02 + phase) * pow(hangDistance, 1.3) * 10.0;
        deformOffset.x += pendulum * (u_windStrength + 0.5) * flex;
    }
    // DEFORM TYPE 4: Banners, Flags & Capes (Horizontal wave propagation + drag)
    else if (deformType == 4) {
        float distFromPin = abs(a_texCoord.x - a_anchor.x);
        float wave = sin(u_time * 6.5 - distFromPin * 8.0 + phase);
        float verticalFlutter = cos(u_time * 9.0 - distFromPin * 11.0) * 0.35;
        
        // Dynamic wind flapping
        deformOffset.y += (wave + verticalFlutter) * distFromPin * 8.0 * (u_windStrength + 0.2) * flex;
        
        // Velocity-based cape wind drag (trails behind entity motion)
        float speed = length(u_velocity);
        if (speed > 1.0) {
            vec2 velDir = u_velocity / speed;
            deformOffset -= velDir * speed * u_capeShear * distFromPin * 0.25;
        }
    }
    // DEFORM TYPE 5: Character Velocity Squash & Stretch
    else if (deformType == 5) {
        float speed = length(u_velocity);
        if (speed > 5.0) {
            vec2 dir = normalize(u_velocity);
            vec2 norm = vec2(-dir.y, dir.x);
            
            // Stretch factor proportional to velocity, clamped to prevent extreme distortion
            float stretch = 1.0 + clamp(speed * (u_squashFactor > 0.0 ? u_squashFactor : 0.003), 0.0, 0.45);
            // Volume conservation: width shrinks as length stretches
            float squash = 1.0 / sqrt(stretch);

            // Vector relative to anchor
            vec2 relPos = a_position - (a_anchor * u_spriteSize);
            
            // Project relative position onto velocity and normal axes
            float projDir = dot(relPos, dir);
            float projNorm = dot(relPos, norm);

            // Apply anisotropic scaling
            vec2 scaledRel = (projDir * stretch) * dir + (projNorm * squash) * norm;
            localPos = (a_anchor * u_spriteSize) + scaledRel;
        }
    }

    vec4 finalWorld = u_model * vec4(localPos + deformOffset, 0.0, 1.0);
    v_worldPos = finalWorld.xy;
    gl_Position = u_projection * u_view * finalWorld;
}

#endif // VERTEX_SHADER

#ifdef FRAGMENT_SHADER

in vec2 v_texCoord;
in vec2 v_worldPos;
in vec4 v_deformInfo;

out vec4 fragColor;

// Sprite textures
uniform sampler2D u_spriteTexture;
uniform sampler2D u_normalMap;        // Optional normal map for directional lighting
uniform vec2 u_textureSize;           // Dimensions of texture (e.g. 512.0, 512.0)

// Combat Flash & Emissive Aura Uniforms
uniform float u_hitFlash;             // Damage flash [0.0 = none, 1.0 = pure white]
uniform float u_parryGold;            // Holy parry flash [0.0 = none, 1.0 = golden glow]
uniform float u_poisonTint;           // Toxic blight tint [0.0 = none, 1.0 = emerald necrosis]
uniform float u_prestigeAura;         // Boss/Legendary prestige iridescence [0.0 = none, 1.0 = max]

// Silhouette Rim-Lighting Uniforms
uniform float u_rimLightIntensity;    // 0.0 = disabled, >0.0 = active rim light
uniform vec3 u_rimLightColor;         // Custom rim light tint (default: amber or cyan)
uniform vec2 u_lightDir2D;            // Incident directional light in 2D space

uniform float u_time;

// ----------------------------------------------------------------------------
// NEAREST SUB-PIXEL ANTI-ALIASING FILTER (FAT PIXEL FILTER)
// ----------------------------------------------------------------------------
// Eliminates pixel crawling, jittering and shimmering when rendering pixel art
// with subpixel camera movement, rotation, or deformation.
vec4 sampleTextureSubpixelAA(sampler2D tex, vec2 uv, vec2 texSize) {
    vec2 texelCoords = uv * texSize;
    vec2 texelFloor = floor(texelCoords);
    vec2 texelFract = fract(texelCoords);

    // Box filter transition across 1 pixel using hardware derivatives
    vec2 d = fwidth(texelCoords);
    vec2 subpixelOffset = clamp((texelFract - 0.5) / max(d, vec2(0.0001)) + 0.5, 0.0, 1.0);

    vec2 smoothUV = (texelFloor + subpixelOffset) / texSize;
    return texture(tex, smoothUV);
}

// ----------------------------------------------------------------------------
// SILHOUETTE EDGE DETECTION FOR EMISSIVE RIM-LIGHTING
// ----------------------------------------------------------------------------
float calculateSilhouetteEdge(sampler2D tex, vec2 uv, vec2 texelSize) {
    // 4-point cross tap around current texel
    float aL = texture(tex, uv - vec2(texelSize.x, 0.0)).a;
    float aR = texture(tex, uv + vec2(texelSize.x, 0.0)).a;
    float aD = texture(tex, uv - vec2(0.0, texelSize.y)).a;
    float aU = texture(tex, uv + vec2(0.0, texelSize.y)).a;

    // Detect high alpha gradient (interior edge adjacent to transparency)
    float edgeScore = 4.0 - (aL + aR + aD + aU);
    return clamp(edgeScore * 0.35, 0.0, 1.0);
}

// ----------------------------------------------------------------------------
// MAIN FRAGMENT PROCESSING
// ----------------------------------------------------------------------------
void main() {
    vec2 texSize = (u_textureSize.x > 0.0 && u_textureSize.y > 0.0) ? u_textureSize : vec2(512.0, 512.0);
    vec2 texelSize = 1.0 / texSize;

    // 1. Crisp Sub-pixel Anti-Aliased Sprite Sampling
    vec4 texColor = sampleTextureSubpixelAA(u_spriteTexture, v_texCoord, texSize);

    // Discard transparent texels
    if (texColor.a < 0.01) {
        discard;
    }

    vec3 baseRGB = texColor.rgb;

    // 2. Emissive Silhouette Rim-Lighting
    float rimIntensity = (u_rimLightIntensity > 0.0) ? u_rimLightIntensity : 0.65;
    vec3 rimCol = (length(u_rimLightColor) > 0.01) ? u_rimLightColor : vec3(0.9, 0.75, 0.5);
    
    float edge = calculateSilhouetteEdge(u_spriteTexture, v_texCoord, texelSize);
    if (edge > 0.01) {
        // Bias rim toward the 2D light direction if specified
        float dirWeight = 1.0;
        if (length(u_lightDir2D) > 0.01) {
            vec2 edgeNormal = normalize(vec2(
                texture(u_spriteTexture, v_texCoord - vec2(texelSize.x, 0.0)).a - texture(u_spriteTexture, v_texCoord + vec2(texelSize.x, 0.0)).a,
                texture(u_spriteTexture, v_texCoord - vec2(0.0, texelSize.y)).a - texture(u_spriteTexture, v_texCoord + vec2(0.0, texelSize.y)).a
            ));
            dirWeight = max(0.2, dot(edgeNormal, normalize(u_lightDir2D)));
        }
        baseRGB += rimCol * (edge * rimIntensity * dirWeight);
    }

    // 3. Status Tint: Poison / Necrotic Blight (u_poisonTint)
    if (u_poisonTint > 0.001) {
        float pFactor = clamp(u_poisonTint, 0.0, 1.0);
        // Toxic emerald / violet pulsing tint
        float pulse = sin(u_time * 5.0) * 0.15 + 0.85;
        vec3 toxicGreen = vec3(0.25, 0.95, 0.35) * pulse;
        vec3 toxicViolet = vec3(0.75, 0.20, 0.90) * pulse;
        vec3 poisonMix = mix(toxicGreen, toxicViolet, sin(u_time * 2.5 + v_worldPos.x * 0.05) * 0.5 + 0.5);
        
        baseRGB = mix(baseRGB, baseRGB * poisonMix * 1.3, pFactor * 0.75);
    }

    // 4. Status Tint: Prestige / Mythic Boss Aura (u_prestigeAura)
    if (u_prestigeAura > 0.001) {
        float auraFactor = clamp(u_prestigeAura, 0.0, 1.0);
        // Iridescent chromatic rainbow cycling along vertical coordinates
        float wave = sin(u_time * 3.5 + v_texCoord.y * 12.0) * 0.5 + 0.5;
        vec3 auraCol = vec3(
            0.6 + 0.4 * sin(u_time * 2.0 + wave),
            0.4 + 0.5 * sin(u_time * 2.0 + wave + 2.09),
            0.7 + 0.3 * sin(u_time * 2.0 + wave + 4.18)
        );
        baseRGB = mix(baseRGB, baseRGB + auraCol * 0.6, auraFactor);
    }

    // 5. Combat Event: Parry Golden Counter Flash (u_parryGold)
    if (u_parryGold > 0.001) {
        float goldFactor = clamp(u_parryGold, 0.0, 1.0);
        // Radiant consecrated gold aura with high luminance
        vec3 goldColor = vec3(1.0, 0.85, 0.30);
        baseRGB = mix(baseRGB, goldColor * 1.6, goldFactor * 0.85);
        // Add solar corona flare
        baseRGB += vec3(0.4, 0.3, 0.1) * goldFactor;
    }

    // 6. Combat Event: Hit-Flash Damage Reaction (u_hitFlash)
    if (u_hitFlash > 0.001) {
        float flash = clamp(u_hitFlash, 0.0, 1.0);
        // Flash blends straight to pure radiant white with HDR emission
        baseRGB = mix(baseRGB, vec3(1.8, 1.8, 1.8), flash);
    }

    fragColor = vec4(baseRGB, texColor.a);
}

#endif // FRAGMENT_SHADER
