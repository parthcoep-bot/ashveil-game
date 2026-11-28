// ============================================================================
// AETHERIA: SHATTERED SPIRE - 2.5D DARK-ANIME RENDERER & VISUALS
// ============================================================================
// Features:
// - Chunk-streaming 24,000x24,000 open-world renderer (4 tile layers)
// - Blasphemous Combat HUD:
//     * Visible Poise / Stagger bars under Enemy HP
//     * Amber/Gold Parryable vs Crimson Unparryable attack telegraphs
//     * [F / EXECUTE] prompt on staggered & <15% HP enemies
//     * Stamina bar under Player HP
//     * Riposte Counter indicator
//     * Guilt Remnant pillars of light
// - 2.5D Multi-Layered Parallax Backgrounds across 7 Realms
// - Offscreen Additive Dynamic Lighting & Ambient Biome Darkness
// - Weather Particles (petals, spores, embers, snow crystals)
// - Full World Atlas Minimap with Fog-of-War discovery tracking

import {
  AoeZone,
  Enemy,
  FloatText,
  GuiltRemnant,
  HeroId,
  Particle,
  Pickup,
  Player,
  Projectile,
  Prop,
  RallyBeacon,
  Realm,
  RoleObstacle,
  Shrine,
  TacticalPing,
  WORLD_PIXEL_SIZE
} from './types';
import { ELEMENTS, HEROES } from './heroes';
import { OPEN_WORLD_REALMS } from './world/WorldGenerator';
import { ChunkManager } from './world/ChunkManager';
import { QuestEngine } from './story/QuestEngine';
import { StoryDirector } from './story/StoryDirector';
import assetsManifest from './data/assets_manifest.json';
import { graphicsPipeline } from './graphics/GraphicsPipeline';
import { graphicsSettings } from './graphics/GraphicsSettings';

// ============================================================================
// ASSET LOADER (MANIFEST-DRIVEN SPRITE PRELOADER WITH PROCEDURAL FALLBACK)
// ============================================================================
export class AssetLoader {
  private static heroSprites: Map<string, HTMLImageElement> = new Map();
  private static particleSprites: Map<string, HTMLImageElement> = new Map();
  private static failedUrls: Set<string> = new Set();

  public static init() {
    if (typeof Image === 'undefined') return;

    // Preload hero sprite sheets from manifest
    const heroes = assetsManifest.sprites.heroes as Record<string, { sheet: string; frameSize: number }>;
    for (const [id, def] of Object.entries(heroes)) {
      this.loadImage(def.sheet, (img) => {
        this.heroSprites.set(id, img);
      });
    }

    // Preload Kenney particles
    const particles = assetsManifest.sprites.particles as Record<string, string>;
    for (const [k, path] of Object.entries(particles)) {
      this.loadImage(path, (img) => {
        this.particleSprites.set(k, img);
      });
    }
  }

  private static loadImage(src: string, onSuccess: (img: HTMLImageElement) => void) {
    if (this.failedUrls.has(src)) return;
    const img = new Image();
    const fullPath = src.startsWith('/') || src.startsWith('http') ? src : `/${src}`;
    img.src = fullPath;
    img.onload = () => onSuccess(img);
    img.onerror = () => {
      this.failedUrls.add(src);
    };
  }

  public static getHeroSprite(heroId: string): HTMLImageElement | null {
    const img = this.heroSprites.get(heroId);
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }

  public static getParticleSprite(key: string): HTMLImageElement | null {
    const img = this.particleSprites.get(key);
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }
}

AssetLoader.init();

export interface RenderContext {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  minimapCanvas: HTMLCanvasElement;
  mmCtx: CanvasRenderingContext2D;
  camera: { x: number; y: number };
  time: number;
  localId: string;
  players: Record<string, Player>;
  enemies: Enemy[];
  projectiles: Projectile[];
  aoeZones: AoeZone[];
  particles: Particle[];
  floatTexts: FloatText[];
  pickups: Pickup[];
  shrines: Shrine[];
  props: Prop[];
  defeatedWardensCount: number;
  chunkManager?: ChunkManager;
  guiltRemnants?: GuiltRemnant[];
  questEngine?: QuestEngine;
  tacticalPings?: TacticalPing[];
  rallyBeacons?: RallyBeacon[];
  roleObstacles?: RoleObstacle[];
  starfallOverdriveCharge?: number;
  storyDirector?: StoryDirector;
}

interface WeaponTrailPoint {
  x: number;
  y: number;
  alpha: number;
  color: string;
  size: number;
}

interface HeroPalette {
  primary: string;
  secondary: string;
  accent: string;
  hair: string;
  weapon: string;
}

const HERO_PALETTES: Record<HeroId, HeroPalette> = {
  kaelen: { primary: '#2563eb', secondary: '#1e3a8a', accent: '#93c5fd', hair: '#1e293b', weapon: '#60a5fa' },
  sylphie: { primary: '#059669', secondary: '#064e3b', accent: '#a7f3d0', hair: '#34d399', weapon: '#6ee7b7' },
  bram: { primary: '#d97706', secondary: '#78350f', accent: '#fde68a', hair: '#92400e', weapon: '#f59e0b' },
  vespera: { primary: '#9333ea', secondary: '#581c87', accent: '#e9d5ff', hair: '#c084fc', weapon: '#d8b4fe' },
  tinker: { primary: '#0284c7', secondary: '#0c4a6e', accent: '#7dd3fc', hair: '#ea580c', weapon: '#38bdf8' },
  nyx: { primary: '#e11d48', secondary: '#4c0519', accent: '#fecdd3', hair: '#020617', weapon: '#f43f5e' }
};

const weaponTrails: Map<string, WeaponTrailPoint[]> = new Map();
let lightCanvas: HTMLCanvasElement | null = null;
let lightCtx: CanvasRenderingContext2D | null = null;

// Weather System Motes
interface WeatherMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
}
let weatherMotes: WeatherMote[] = [];

function initWeather() {
  if (weatherMotes.length > 0) return;
  for (let i = 0; i < 90; i++) {
    weatherMotes.push({
      x: Math.random() * 4000,
      y: Math.random() * 2500,
      vx: (Math.random() - 0.5) * 0.6,
      vy: Math.random() * 0.8 + 0.3,
      r: Math.random() * 3 + 1,
      color: '#a7f3d0',
      life: Math.random() * Math.PI * 2
    });
  }
}

// ============================================================================
// MAIN GAME RENDER PIPELINE
// ============================================================================
export function renderGame(rc: RenderContext): void {
  const {
    canvas,
    ctx,
    minimapCanvas,
    mmCtx,
    camera,
    time,
    localId,
    players,
    enemies,
    projectiles,
    aoeZones,
    particles,
    floatTexts,
    pickups,
    defeatedWardensCount,
    chunkManager,
    guiltRemnants,
    questEngine
  } = rc;

  initWeather();

  // Initialize WebGL2 Unified Graphics Pipeline Overlay
  graphicsPipeline.init(canvas);

  // Lazy init off-screen lighting canvas
  if (!lightCanvas || lightCanvas.width !== canvas.width || lightCanvas.height !== canvas.height) {
    lightCanvas = document.createElement('canvas');
    lightCanvas.width = canvas.width;
    lightCanvas.height = canvas.height;
    lightCtx = lightCanvas.getContext('2d');
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  ctx.clearRect(0, 0, w, h);

  const localPlayer = players[localId];
  const refX = localPlayer ? localPlayer.x : camera.x + w / 2;
  const refY = localPlayer ? localPlayer.y : camera.y + h / 2;
  const curRealm = chunkManager ? chunkManager.getRealmAt(refX, refY) : OPEN_WORLD_REALMS[0];

  // 1. Layered 2.5D Parallax Background
  renderParallaxBackground(ctx, curRealm, camera, time, w, h);

  // 2. World Space Rendering
  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  // Render Chunk-Streaming 24k World Tiles (Ground, Decor, Collision, Foreground)
  if (chunkManager) {
    const activeChunks = chunkManager.getActiveChunks(refX, refY);
    chunkManager.renderActiveChunks(ctx, activeChunks, camera.x, camera.y, w, h, time);
  }

  // Render Paved Roads & Lanterns
  if (rc.storyDirector) {
    rc.storyDirector.renderRoads(ctx, time);
    rc.storyDirector.renderWalls(ctx, time);
    rc.storyDirector.renderInteractables(ctx, time);
  }

  // Guilt Remnants (Dropped on Death)
  if (guiltRemnants) {
    renderGuiltRemnants(ctx, guiltRemnants, time);
  }

  // Pickups
  renderPickups(ctx, pickups, time);

  // AOE Zones & Attack Reticles
  renderAoeZones(ctx, aoeZones);

  // Boss Mechanics & Telegraph Indicators
  renderBossMechanics(ctx, enemies, time);

  // Weapon Trails
  renderWeaponTrails(ctx);

  const fow = chunkManager?.fogOfWar;
  const hasFlare = (localPlayer?.skyFlareTimer || 0) > 0;

  // Role-Specific Obstacles (Cyan Rift Walls, Terminals, Megaliths, Laser Gates)
  if (rc.roleObstacles) {
    renderRoleObstacles(ctx, rc.roleObstacles, time);
  }

  // Tactical Pings & Rally Beacons
  if (rc.tacticalPings) {
    renderTacticalPings(ctx, rc.tacticalPings, time);
  }
  if (rc.rallyBeacons) {
    renderRallyBeacons(ctx, rc.rallyBeacons, time);
  }

  // 2.5D Y-Sorted Entity Layer (Players & Enemies sorted by Y position)
  type RenderableEntity = { type: 'player'; obj: Player; y: number } | { type: 'enemy'; obj: Enemy; y: number };
  const entityList: RenderableEntity[] = [];

  Object.values(players).forEach(p => {
    if (!p.dead) {
      updateWeaponTrail(p);
      entityList.push({ type: 'player', obj: p, y: p.y });
    }
  });

  enemies.forEach(e => {
    if (!e.dead) {
      if (fow && !fow.isWithinRenderDistance(refX, refY, e.x, e.y, hasFlare)) return;
      entityList.push({ type: 'enemy', obj: e, y: e.y });
    }
  });

  // Sort entities from top to bottom for natural 2.5D depth
  entityList.sort((a, b) => a.y - b.y);

  for (const ent of entityList) {
    if (ent.type === 'player') {
      renderAnimeCharacter(ctx, ent.obj, ent.obj.id === localId, time);
    } else {
      renderEnemy(ctx, ent.obj, time, localPlayer?.lockedTargetId === ent.obj.id);
    }
  }

  // Projectiles
  renderProjectiles(ctx, projectiles);

  // Particles
  renderParticles(ctx, particles);

  // Floating Combat Numbers
  renderFloatTexts(ctx, floatTexts);

  ctx.restore();

  // 3. Dynamic Lighting Pass (Additive Light Halos + Vignette)
  if (lightCanvas && lightCtx) {
    renderDynamicLightingPass(ctx, lightCanvas, lightCtx, players, enemies, camera, curRealm, time);
  }
  // Update Deferred WebGL2 Lights
  graphicsPipeline.updateLights(players, enemies, projectiles, rc.shrines || [], camera, time);

  // 4. Atmospheric Fog-of-War Exploration Vignette (Soft 560px / Flare 1,800px)
  if (fow) {
    const screenCenterX = localPlayer ? localPlayer.x - camera.x : w / 2;
    const screenCenterY = localPlayer ? localPlayer.y - camera.y : h / 2;
    fow.renderVignette(ctx, w, h, screenCenterX, screenCenterY, hasFlare);
  }

  // 5. Off-screen Compass Indicators (Teammates, Pings, Rally Beacons, Boss outside viewport)
  const boss = enemies.find(e => e.isBoss && !e.dead);
  renderOffScreenCompassIndicators(
    ctx,
    w,
    h,
    camera,
    localPlayer,
    players,
    rc.tacticalPings || [],
    rc.rallyBeacons || [],
    boss
  );

  // 6. 6-Way Starfall Resonance Overdrive Party Bar
  if (rc.starfallOverdriveCharge !== undefined) {
    renderStarfallOverdriveHUD(ctx, w, rc.starfallOverdriveCharge, time);
  }

  // 7. Quest & Story Cutscene Overlay
  if (questEngine) {
    questEngine.renderOverlay(ctx, w, h);
  }
  if (rc.storyDirector) {
    rc.storyDirector.renderDialogueOverlay(ctx, w, h);
  }

  // 5. Update Minimap / World Radar
  if (minimapCanvas && mmCtx) {
    drawMinimap(
      mmCtx,
      minimapCanvas.width,
      minimapCanvas.height,
      players,
      enemies,
      localId,
      defeatedWardensCount,
      chunkManager
    );
  }

  // 8. Unified WebGL2 HDR Post-Processing Pass (Bloom, ACES Tone Mapping, Biome LUTs, Shockwaves, Vignette, GPU Particles)
  // Seamlessly falls back to 2D Canvas Fallback if preset is PERFORMANCE or WebGL2 is unsupported.
  graphicsPipeline.executePostPass(canvas, ctx, curRealm, camera, time);
}

// ============================================================================
// 1. 2.5D PARALLAX BACKGROUND
// ============================================================================
function renderParallaxBackground(
  ctx: CanvasRenderingContext2D,
  realm: Realm,
  cam: { x: number; y: number },
  time: number,
  w: number,
  h: number
) {
  const isJungle = realm.id === 'canopy';
  const isForest = realm.id === 'verdant';
  const isCinder = realm.id === 'cinderfall';
  const isFrost = realm.id === 'frostpeak';

  // Base Sky Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  if (isJungle) {
    skyGrad.addColorStop(0, '#040711');
    skyGrad.addColorStop(0.5, '#0b1626');
    skyGrad.addColorStop(1, '#08252a');
  } else if (isForest) {
    skyGrad.addColorStop(0, '#0e2438');
    skyGrad.addColorStop(0.5, '#1e4863');
    skyGrad.addColorStop(1, '#477a6a');
  } else if (isCinder) {
    skyGrad.addColorStop(0, '#1c0909');
    skyGrad.addColorStop(0.5, '#3b1212');
    skyGrad.addColorStop(1, '#571c14');
  } else if (isFrost) {
    skyGrad.addColorStop(0, '#0b1a2b');
    skyGrad.addColorStop(0.5, '#17324d');
    skyGrad.addColorStop(1, '#2c4b69');
  } else {
    skyGrad.addColorStop(0, '#0a0b16');
    skyGrad.addColorStop(0.5, '#15172b');
    skyGrad.addColorStop(1, '#25213d');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // Twin Moons
  ctx.save();
  const moonX = w * 0.78 - cam.x * 0.015;
  const moonY = h * 0.22 - cam.y * 0.015;

  const moonGlow = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 80);
  moonGlow.addColorStop(0, isJungle ? 'rgba(56, 189, 248, 0.4)' : isCinder ? 'rgba(249, 115, 22, 0.4)' : 'rgba(253, 224, 71, 0.4)');
  moonGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 80, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isJungle ? '#7dd3fc' : isCinder ? '#fed7aa' : '#fef08a';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Mountain & Spire Silhouette
  ctx.save();
  const mountOffX = cam.x * 0.06;
  ctx.fillStyle = isJungle ? '#071520' : isCinder ? '#240f0e' : '#15313d';
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w + 120; x += 120) {
    const worldX = x + mountOffX;
    const peakY = h * 0.52 + Math.sin(worldX * 0.003) * 70 + Math.cos(worldX * 0.007) * 35;
    ctx.lineTo(x, peakY);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ============================================================================
// 2. GUILT REMNANTS & PICKUPS
// ============================================================================
function renderGuiltRemnants(ctx: CanvasRenderingContext2D, remnants: GuiltRemnant[], time: number) {
  remnants.forEach(r => {
    ctx.save();
    const pulse = Math.sin(time * 4) * 6 + 18;

    // Pillar of light to sky
    const beamGrad = ctx.createLinearGradient(r.x, r.y - 180, r.x, r.y);
    beamGrad.addColorStop(0, 'rgba(239, 68, 68, 0)');
    beamGrad.addColorStop(1, 'rgba(239, 68, 68, 0.45)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(r.x - 14, r.y - 180, 28, 180);

    // Ground Rune
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#b91c1c';
    ctx.shadowBlur = pulse;
    ctx.beginPath();
    ctx.arc(r.x, r.y, 22, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#fee2e2';
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GUILT REMNANT', r.x, r.y - 30);
    ctx.fillText(`[RECOVER +${r.lostXp} XP]`, r.x, r.y + 36);
    ctx.restore();
  });
}

function renderPickups(ctx: CanvasRenderingContext2D, pickups: Pickup[], time: number) {
  pickups.forEach(p => {
    ctx.save();
    const bob = Math.sin(time * 5 + p.x) * 4;
    const isCore = p.type === 'core_drop';
    const isRelic = p.type === 'relic_drop';

    ctx.fillStyle = isRelic ? '#ec4899' : isCore ? '#f59e0b' : p.type === 'heal' ? '#22c55e' : '#38bdf8';
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 14;

    ctx.beginPath();
    ctx.arc(p.x, p.y + bob, isRelic ? 16 : isCore ? 14 : 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  });
}

function renderAoeZones(ctx: CanvasRenderingContext2D, zones: AoeZone[]) {
  zones.forEach(z => {
    ctx.save();
    const isCrimson = z.telegraph === 'unparryable_crimson';
    ctx.strokeStyle = isCrimson ? '#ef4444' : z.color;
    ctx.lineWidth = isCrimson ? 4 : 3;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 16;

    ctx.beginPath();
    ctx.arc(z.x, z.y, z.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = ctx.strokeStyle;
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.arc(z.x, z.y, z.radius, 0, Math.PI * 2);
    ctx.fill();

    if (isCrimson) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('UNPARRYABLE SLAM! (DODGE)', z.x, z.y - z.radius - 8);
    }
    ctx.restore();
  });
}

// ============================================================================
// 3. BOSS MECHANICS & TELEGRAPH INDICATORS
// ============================================================================
function renderBossMechanics(ctx: CanvasRenderingContext2D, enemies: Enemy[], time: number) {
  enemies.forEach(e => {
    if (e.dead) return;

    // Telegraph Rings around Boss
    if (e.currentTelegraph === 'parryable_gold') {
      ctx.save();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#eab308';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius + 18, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PARRYABLE ATTACK! [RMB]', e.x, e.y - e.radius - 28);
      ctx.restore();
    } else if (e.currentTelegraph === 'unparryable_crimson') {
      ctx.save();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4.5;
      ctx.shadowColor = '#dc2626';
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius + 22, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('UNPARRYABLE CRIMSON SLAM! [DODGE]', e.x, e.y - e.radius - 28);
      ctx.restore();
    }
  });
}

// ============================================================================
// 4. WEAPON TRAILS & ANIME CHARACTERS (WITH STAMINA & BLASPHEMOUS HUD)
// ============================================================================
function updateWeaponTrail(p: Player) {
  let trail = weaponTrails.get(p.id);
  if (!trail) {
    trail = [];
    weaponTrails.set(p.id, trail);
  }

  const isMoving = Math.hypot(p.vx, p.vy) > 0.4;
  const isAttacking = p.cdAtk > 0;
  const palette = HERO_PALETTES[p.heroId] || HERO_PALETTES.kaelen;

  if (isMoving || isAttacking) {
    const activeCore = p.equippedCores[p.activeCoreIndex];
    const elemColor = activeCore ? (ELEMENTS[activeCore.element]?.color || palette.weapon) : palette.weapon;
    const facingLeft = Math.cos(p.angle) < 0;

    trail.unshift({
      x: p.x + (facingLeft ? -18 : 18),
      y: p.y - 10,
      alpha: 0.85,
      color: elemColor,
      size: isAttacking ? 12 : 5
    });
  }

  for (let i = trail.length - 1; i >= 0; i--) {
    trail[i].alpha -= 0.08;
    if (trail[i].alpha <= 0) {
      trail.splice(i, 1);
    }
  }
}

function renderWeaponTrails(ctx: CanvasRenderingContext2D) {
  ctx.save();
  weaponTrails.forEach(trail => {
    if (trail.length < 2) return;
    for (let i = 0; i < trail.length - 1; i++) {
      const pt1 = trail[i];
      const pt2 = trail[i + 1];

      ctx.strokeStyle = pt1.color;
      ctx.globalAlpha = pt1.alpha;
      ctx.lineWidth = pt1.size * pt1.alpha;
      ctx.beginPath();
      ctx.moveTo(pt1.x, pt1.y);
      ctx.lineTo(pt2.x, pt2.y);
      ctx.stroke();
    }
  });
  ctx.restore();
}

function renderAnimeCharacter(
  ctx: CanvasRenderingContext2D,
  p: Player,
  isLocal: boolean,
  time: number
) {
  const palette = HERO_PALETTES[p.heroId] || HERO_PALETTES.kaelen;

  ctx.save();
  ctx.translate(p.x, p.y);

  // Directional Flip
  const facingLeft = Math.cos(p.angle) < 0;
  if (facingLeft) {
    ctx.scale(-1, 1);
  }

  // Aether Hover-Mount (KeyX)
  if (p.isMounted) {
    ctx.save();
    const hoverOffset = Math.sin(time * 5 + p.x * 0.1) * 3;
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 3;
    ctx.shadowColor = palette.accent;
    ctx.shadowBlur = 16;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 14 + hoverOffset, 24, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Luminous speed trail lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-18, 12 + hoverOffset);
    ctx.lineTo(-34, 12 + hoverOffset);
    ctx.moveTo(-12, 16 + hoverOffset);
    ctx.lineTo(-28, 16 + hoverOffset);
    ctx.stroke();
    ctx.restore();
  }

  // Hit-Flash Shader
  const isHitFlashing = (p.hitFlash || 0) > 0;
  if (isHitFlashing) {
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 15;
  }

  // Downed State Beacon & Revive Banner
  if (p.isDowned) {
    ctx.save();
    const pulse = Math.sin(time * 6) * 6 + 26;
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(0, 10, pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#78350f';
    ctx.fillRect(-45, -55, 90, 16);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-45, -55, 90, 16);

    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 9px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`DOWNED (${(p.downedTimer || 0).toFixed(1)}s)`, 0, -43);

    if ((p.reviveProgress || 0) > 0) {
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(-45, -37, Math.min(90, (p.reviveProgress! / 2.5) * 90), 4);
    }
    ctx.restore();
  }

  const isMoving = Math.hypot(p.vx, p.vy) > 0.4;
  const walkCycle = isMoving ? Math.sin(p.anim * 8) : 0;
  const idleBreath = Math.sin(time * 3 + p.x * 0.02) * 2;

  // Shadow
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 22, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Diegetic Feet Indicators (Stamina Arc & Parry Deflect Ring)
  const feetY = 22;
  const feetR = 24;
  const stamRatio = Math.max(0, p.stamina / p.maxStamina);
  const stamAngle = stamRatio * Math.PI;
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, feetY, feetR, Math.PI / 2 - stamAngle / 2, Math.PI / 2 + stamAngle / 2);
  ctx.stroke();

  if (p.isParrying) {
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3.5;
    ctx.shadowColor = '#fef08a';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(0, feetY, feetR + 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Articulated Multi-Part Gothic Hero Model
  const heroId = (p.heroId || 'kaelen').toLowerCase();
  const moving = Math.hypot(p.vx || 0, p.vy || 0) > 0.4 || (p.anim || 0) > 0;
  const stride = moving ? Math.sin((p.anim || time * 8) * 8) : 0;
  const breath = Math.sin(time * 3.2) * 1.4;

  // Tapered Gothic Sword-Arc Slash Ribbon
  if (p.swingAnim > 0) {
    ctx.save();
    const alpha = Math.min(1, p.swingAnim / 0.22);
    ctx.strokeStyle = heroId === 'kaelen' ? `rgba(0, 240, 255, ${alpha})` :
                      heroId === 'nyx' ? `rgba(220, 38, 38, ${alpha})` :
                      `rgba(230, 200, 134, ${alpha})`;
    ctx.lineWidth = 8 * alpha;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -14, 54, p.angle - 1.0, p.angle + 1.0);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(0, breath);

  // Color specs matched to character sheet
  const specs: Record<string, { coat: string; armor: string; trim: string; hair: string; skin: string; scale: number }> = {
    kaelen:  { coat: '#141d33', armor: '#64748b', trim: '#00f0ff', hair: '#0f172a', skin: '#e8d5c4', scale: 1.0 },
    sylphie: { coat: '#1e4633', armor: '#d6e3d8', trim: '#c8a45d', hair: '#e2e8f0', skin: '#f0dfd0', scale: 0.96 },
    bram:    { coat: '#3b2416', armor: '#784824', trim: '#c8a45d', hair: '#2e1d12', skin: '#d8b498', scale: 1.18 },
    vespera: { coat: '#3b155e', armor: '#1e1b4b', trim: '#e6c886', hair: '#a78bfa', skin: '#efe2d8', scale: 0.98 },
    tinker:  { coat: '#8a3b14', armor: '#473d35', trim: '#84cc16', hair: '#9a3412', skin: '#ead0bc', scale: 0.92 },
    nyx:     { coat: '#111114', armor: '#1f1f24', trim: '#dc2626', hair: '#09090b', skin: '#ebd8cc', scale: 0.96 }
  };
  const sp = specs[heroId] || specs.kaelen;
  ctx.scale(sp.scale, sp.scale);

  const ink = '#080605';
  const legL = stride * 6;
  const legR = -stride * 6;

  // Flowing Back Cape / Scarf / Coat-Tails
  const flutter = Math.sin(time * 7 + (p.x * 0.02)) * 3;
  ctx.fillStyle = isHitFlashing ? '#ffffff' : (heroId === 'nyx' ? '#991b1b' : sp.coat);
  ctx.beginPath();
  ctx.moveTo(-7, -28);
  ctx.lineTo(-17 - flutter, 4);
  ctx.lineTo(-4, 6);
  ctx.lineTo(4, -26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Articulated Legs & Armored Boots
  ctx.fillStyle = isHitFlashing ? '#ffffff' : '#1c1917';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  // Back leg
  ctx.beginPath();
  ctx.rect(-7 + legL * 0.5, -8, 5, 16);
  ctx.fill(); ctx.stroke();
  // Front leg
  ctx.beginPath();
  ctx.rect(2 + legR * 0.5, -8, 5, 16);
  ctx.fill(); ctx.stroke();

  // Torso / Gothic Armor Tunic (Angular silhouette, never a circle)
  ctx.fillStyle = isHitFlashing ? '#ffffff' : sp.coat;
  ctx.beginPath();
  ctx.moveTo(-9, -28);
  ctx.lineTo(9, -28);
  ctx.lineTo(11, -5);
  ctx.lineTo(-11, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Chestplate / Tabard Accent
  ctx.fillStyle = isHitFlashing ? '#ffffff' : sp.armor;
  ctx.fillRect(-7, -26, 14, 11);
  ctx.fillStyle = isHitFlashing ? '#ffffff' : sp.trim;
  ctx.fillRect(-2, -26, 4, 18); // Center filigree tabard

  // Pauldrons (Heavy for Bram)
  ctx.fillStyle = isHitFlashing ? '#ffffff' : sp.armor;
  ctx.beginPath();
  ctx.rect(heroId === 'bram' ? -14 : -11, -29, heroId === 'bram' ? 9 : 6, 7);
  ctx.rect(heroId === 'bram' ? 5 : 5, -29, heroId === 'bram' ? 9 : 6, 7);
  ctx.fill(); ctx.stroke();

  // Head & Face
  ctx.fillStyle = isHitFlashing ? '#ffffff' : sp.skin;
  ctx.fillRect(-5.5, -40, 11, 11);
  ctx.strokeRect(-5.5, -40, 11, 11);

  // Eyes
  ctx.fillStyle = isHitFlashing ? '#ffffff' : (heroId === 'kaelen' ? '#00f0ff' : (heroId === 'nyx' ? '#fde047' : '#111'));
  ctx.fillRect(1, -36, 2.5, 2);

  // Distinct Hair / Hood / Helm / Goggles / Mask
  ctx.fillStyle = isHitFlashing ? '#ffffff' : sp.hair;
  if (heroId === 'vespera') {
    // Violet Gothic Hood
    ctx.fillStyle = isHitFlashing ? '#ffffff' : '#3b155e';
    ctx.beginPath();
    ctx.moveTo(-8, -30); ctx.lineTo(-7, -43); ctx.lineTo(7, -43); ctx.lineTo(8, -32);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (heroId === 'bram') {
    // Crested Bronze Helm
    ctx.fillStyle = isHitFlashing ? '#ffffff' : '#784824';
    ctx.fillRect(-6.5, -43, 13, 7);
    ctx.strokeRect(-6.5, -43, 13, 7);
  } else {
    // Spiky / Styled Hair
    ctx.beginPath();
    ctx.moveTo(-7, -36); ctx.lineTo(-8, -44); ctx.lineTo(0, -46); ctx.lineTo(7, -43); ctx.lineTo(6, -37);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (heroId === 'tinker') {
      // Brass Goggles on forehead
      ctx.fillStyle = isHitFlashing ? '#ffffff' : '#c8a45d';
      ctx.fillRect(-5, -42, 4, 3);
      ctx.fillRect(1, -42, 4, 3);
    }
    if (heroId === 'nyx') {
      // Lower-face shinobi mask + crimson lock
      ctx.fillStyle = isHitFlashing ? '#ffffff' : '#18181b';
      ctx.fillRect(-5.5, -33, 11, 4);
      ctx.fillStyle = isHitFlashing ? '#ffffff' : '#dc2626';
      ctx.fillRect(2, -43, 3, 6);
    }
  }

  // SIGNATURE WEAPONS (Matches character sheet!)
  if (!isHitFlashing) {
    if (heroId === 'kaelen') {
      // Twin Glowing Cyan Blades
      ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(8, -18); ctx.lineTo(29, -28); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -16); ctx.lineTo(-24, -10); ctx.stroke();
    } else if (heroId === 'sylphie') {
      // Curved Zephyr Bow
      ctx.strokeStyle = '#c8a45d'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(10, -18, 15, -1.1, 1.1); ctx.stroke();
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(16, -31); ctx.lineTo(16, -5); ctx.stroke();
    } else if (heroId === 'bram') {
      // Massive Hexagonal Aegis Tower Shield
      ctx.fillStyle = '#5c3419'; ctx.strokeStyle = '#c8a45d'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(7, -31); ctx.lineTo(20, -25); ctx.lineTo(20, 2);
      ctx.lineTo(13, 10); ctx.lineTo(7, 2); ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (heroId === 'vespera') {
      // Floating Open Grimoire + Spinning Astrolabe
      ctx.fillStyle = '#e5dcc5'; ctx.strokeStyle = '#c8a45d'; ctx.lineWidth = 1.5;
      ctx.fillRect(14, -26 + Math.sin(time * 4) * 2, 10, 8);
      ctx.strokeRect(14, -26 + Math.sin(time * 4) * 2, 10, 8);
      ctx.beginPath(); ctx.arc(-14, -36, 7, 0, Math.PI * 2); ctx.stroke();
    } else if (heroId === 'tinker') {
      // Crossbow + Orbiting Bit-1 & Bit-2 Drones
      ctx.fillStyle = '#78716c'; ctx.fillRect(8, -20, 14, 4);
      ctx.fillStyle = '#84cc16';
      ctx.fillRect(Math.cos(time * 3.5) * 22 - 3, -34 + Math.sin(time * 3.5) * 6, 6, 6);
      ctx.fillRect(Math.cos(time * 3.5 + Math.PI) * 22 - 3, -34 + Math.sin(time * 3.5 + Math.PI) * 6, 6, 6);
    } else if (heroId === 'nyx') {
      // Twin Chain-Daggers
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(8, -18); ctx.lineTo(22, -24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -18); ctx.lineTo(-22, -12); ctx.stroke();
    }
  }

  ctx.restore();

  ctx.restore(); // Restore directional flip

  // Overhead HUD: Nameplate, HP Bar, Stamina Bar, Riposte Indicator
  renderPlayerOverheadHUD(ctx, p, isLocal);
}

function renderPlayerOverheadHUD(ctx: CanvasRenderingContext2D, p: Player, isLocal: boolean) {
  ctx.save();
  const hudY = p.y - 52;

  // Riposte Ready Indicator
  if (p.riposteWindowTimer > 0) {
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#000000';
    ctx.shadowBlur = 4;
    ctx.fillText('⚡ RIPOSTE READY (2.8× DMG) ⚡', p.x, hudY - 18);
  }

  // Name & Level
  ctx.font = 'bold 11px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = isLocal ? '#38bdf8' : '#e2e8f0';
  ctx.shadowColor = '#000000';
  ctx.shadowBlur = 4;
  ctx.fillText(`${p.name} [Lv.${p.level}]`, p.x, hudY);

  // HP Bar
  const barW = 48;
  const barH = 5;
  const barX = p.x - barW / 2;
  const barY = hudY + 4;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
  const hpRatio = Math.max(0, p.hp / p.maxHp);
  ctx.fillStyle = hpRatio > 0.4 ? '#22c55e' : hpRatio > 0.2 ? '#eab308' : '#ef4444';
  ctx.fillRect(barX, barY, barW * hpRatio, barH);

  // Stamina Bar (Blasphemous action bar)
  const stamY = barY + 7;
  const stamH = 3;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(barX - 1, stamY - 1, barW + 2, stamH + 2);
  const stamRatio = Math.max(0, p.stamina / p.maxStamina);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(barX, stamY, barW * stamRatio, stamH);

  // 3 Soul Core Mini Dots
  p.equippedCores.forEach((core, idx) => {
    const dotX = p.x - 12 + idx * 12;
    const dotY = stamY + 9;
    const elem = core ? ELEMENTS[core.element] : null;

    ctx.fillStyle = elem ? elem.color : '#475569';
    ctx.beginPath();
    ctx.arc(dotX, dotY, idx === p.activeCoreIndex ? 4 : 2.5, 0, Math.PI * 2);
    ctx.fill();

    if (idx === p.activeCoreIndex) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  });

  ctx.restore();
}

// ============================================================================
// 5. ENEMIES (WITH POISE BAR & [F / EXECUTE] PROMPT)
// ============================================================================
function renderEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number, isLocked = false) {
  // Lock-On Reticle
  if (isLocked) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.rotate(time * 2.5);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 14;
    const s = e.radius + 14;
    ctx.strokeRect(-s, -s, s * 2, s * 2);

    // Corner targeting marks
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-s - 3, -s - 3, 6, 6);
    ctx.fillRect(s - 3, -s - 3, 6, 6);
    ctx.fillRect(-s - 3, s - 3, 6, 6);
    ctx.fillRect(s - 3, s - 3, 6, 6);
    ctx.restore();
  }

  const r = e.radius || 22;
  const bob = Math.sin(time * 4 + (e.x * 0.03)) * 2;
  const isBoss = e.isBoss;
  const isHit = (e.hitFlash || 0) > 0;

  // Blasphemous Parryable (Amber Gold) vs Unparryable (Blood Crimson) Telegraph Ring
  if (e.currentTelegraph === 'parryable_gold' || e.currentTelegraph === 'unparryable_crimson') {
    ctx.save();
    ctx.strokeStyle = e.currentTelegraph === 'parryable_gold' ? '#e6c886' : '#dc2626';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(e.x, e.y - r * 0.3, r + 12 + Math.sin(time * 24) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(e.x, e.y + bob);

  // Ground Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.6, r * 1.15, r * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isBoss) {
    // TOWERING HORNED STAG COLOSSUS (SYLVANUS) / GOTHIC WARDEN SILHOUETTE
    const bodyCol = isHit ? '#ffffff' : '#3a343b';
    const vineCol = isHit ? '#ffffff' : '#9333ea';

    // Heavy Legs
    ctx.fillStyle = isHit ? '#ffffff' : '#231f24';
    ctx.strokeStyle = '#090706';
    ctx.lineWidth = 2.5;
    ctx.fillRect(-r * 0.55, -r * 0.1, r * 0.36, r * 0.65);
    ctx.strokeRect(-r * 0.55, -r * 0.1, r * 0.36, r * 0.65);
    ctx.fillRect(r * 0.19, -r * 0.1, r * 0.36, r * 0.65);
    ctx.strokeRect(r * 0.19, -r * 0.1, r * 0.36, r * 0.65);

    // Broad Stone & Vine Torso
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, -r * 1.15);
    ctx.lineTo(r * 0.85, -r * 1.15);
    ctx.lineTo(r * 0.55, 0);
    ctx.lineTo(-r * 0.55, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Core Crystal in Chest (Matches Sylvanus lore!)
    ctx.fillStyle = isHit ? '#ffffff' : '#c084fc';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.9);
    ctx.lineTo(r * 0.22, -r * 0.62);
    ctx.lineTo(0, -r * 0.34);
    ctx.lineTo(-r * 0.22, -r * 0.62);
    ctx.closePath();
    ctx.fill();

    // Massive Hanging Arms
    ctx.fillStyle = bodyCol;
    ctx.fillRect(-r * 1.15, -r * 1.05, r * 0.32, r * 0.95);
    ctx.strokeRect(-r * 1.15, -r * 1.05, r * 0.32, r * 0.95);
    ctx.fillRect(r * 0.83, -r * 1.05, r * 0.32, r * 0.95);
    ctx.strokeRect(r * 0.83, -r * 1.05, r * 0.32, r * 0.95);

    // Horned Stag Skull / Crown Head
    ctx.fillStyle = bodyCol;
    ctx.fillRect(-r * 0.32, -r * 1.55, r * 0.64, r * 0.45);
    ctx.strokeRect(-r * 0.32, -r * 1.55, r * 0.64, r * 0.45);

    // Branching Antlers (Crimson/Violet Corrupted Roots)
    ctx.strokeStyle = vineCol;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-r * 0.25, -r * 1.55); ctx.lineTo(-r * 0.85, -r * 2.15);
    ctx.moveTo(-r * 0.55, -r * 1.85); ctx.lineTo(-r * 0.35, -r * 2.25);
    ctx.moveTo(r * 0.25, -r * 1.55);  ctx.lineTo(r * 0.85, -r * 2.15);
    ctx.moveTo(r * 0.55, -r * 1.85);  ctx.lineTo(r * 0.35, -r * 2.25);
    ctx.stroke();

    // Glowing Eyes
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-r * 0.18, -r * 1.38, 5, 4);
    ctx.fillRect(r * 0.08, -r * 1.38, 5, 4);
  } else {
    // ARTICULATED DARK-GOTHIC CULTIST / RAIDER / KNIGHT MOB
    ctx.fillStyle = isHit ? '#ffffff' : '#261e22';
    ctx.strokeStyle = '#090706';
    ctx.lineWidth = 1.8;

    // Legs
    ctx.fillRect(-6, -6, 4.5, 14);
    ctx.fillRect(1.5, -6, 4.5, 14);

    // Tattered Cloak & Torso
    ctx.beginPath();
    ctx.moveTo(-10, -26);
    ctx.lineTo(10, -26);
    ctx.lineTo(13, 2);
    ctx.lineTo(-13, 2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Pointed Blasphemous-Style Hood / Helm
    ctx.beginPath();
    ctx.moveTo(-8, -26);
    ctx.lineTo(0, -42);
    ctx.lineTo(8, -26);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Glowing Crimson Eyes
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-4, -31, 3, 2.5);
    ctx.fillRect(1, -31, 3, 2.5);

    // Held Cleaver / Spear
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(10, -16);
    ctx.lineTo(22, -28);
    ctx.stroke();
  }

  ctx.restore();

  // Execution Prompt [F / EXECUTE]
  const isExecutable = e.canBeExecuted || (e.hp / e.maxHp <= 0.15);
  if (isExecutable) {
    ctx.save();
    const bob = Math.sin(time * 6) * 4;
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.fillRect(e.x - 48, e.y - e.radius - 40 + bob, 96, 20);
    ctx.strokeRect(e.x - 48, e.y - e.radius - 40 + bob, 96, 20);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚡ [F] EXECUTE ⚡', e.x, e.y - e.radius - 26 + bob);
    ctx.restore();
  }

  // Overhead Health Bar
  const barW = e.radius * 2.2;
  const barH = isBoss ? 7 : 4;
  const barX = e.x - barW / 2;
  const barY = e.y - e.radius - (isBoss ? 24 : 14);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
  const hpRatio = Math.max(0, e.hp / e.maxHp);
  ctx.fillStyle = isBoss ? '#ec4899' : '#ef4444';
  ctx.fillRect(barX, barY, barW * hpRatio, barH);

  // Poise Bar (Blasphemous Stagger Gauge)
  const poiseY = barY + barH + 2;
  const poiseH = 3;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(barX - 1, poiseY - 1, barW + 2, poiseH + 2);
  const poiseRatio = Math.max(0, e.poise / e.maxPoise);
  ctx.fillStyle = e.isStaggered ? '#ef4444' : '#eab308'; // Turns red when staggered
  ctx.fillRect(barX, poiseY, barW * poiseRatio, poiseH);

  if (isBoss) {
    ctx.fillStyle = '#f43f5e';
    ctx.font = 'bold 13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${e.name} [PHASE ${e.phase || 1}]`, e.x, barY - 8);
  }
}

// ============================================================================
// 6. PROJECTILES, PARTICLES & FLOAT TEXTS
// ============================================================================
function renderProjectiles(ctx: CanvasRenderingContext2D, projectiles: Projectile[]) {
  projectiles.forEach(p => {
    ctx.save();
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 12;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = p.color;
    ctx.lineWidth = p.radius * 0.7;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - p.vx * 0.08, p.y - p.vy * 0.08);
    ctx.stroke();
    ctx.restore();
  });
}

function renderParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  particles.forEach(p => {
    ctx.save();
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 8;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function renderFloatTexts(ctx: CanvasRenderingContext2D, floatTexts: FloatText[]) {
  floatTexts.forEach(f => {
    ctx.save();
    const alpha = Math.max(0, f.life / 0.8);
    ctx.globalAlpha = alpha;
    ctx.font = `bold ${f.size}px Inter, sans-serif`;
    ctx.fillStyle = f.color;
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.textAlign = 'center';

    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  });
}

// ============================================================================
// 7. DYNAMIC LIGHTING PASS
// ============================================================================
function renderDynamicLightingPass(
  ctx: CanvasRenderingContext2D,
  lCanvas: HTMLCanvasElement,
  lCtx: CanvasRenderingContext2D,
  players: Record<string, Player>,
  enemies: Enemy[],
  camera: { x: number; y: number },
  realm: Realm,
  time: number
) {
  const w = lCanvas.width;
  const h = lCanvas.height;

  lCtx.clearRect(0, 0, w, h);

  // Biome Ambient Darkness
  const isJungle = realm.id === 'canopy';
  lCtx.fillStyle = isJungle ? 'rgba(3, 7, 18, 0.72)' : 'rgba(5, 12, 24, 0.42)';
  lCtx.fillRect(0, 0, w, h);

  lCtx.globalCompositeOperation = 'destination-out';

  // Player Halos
  Object.values(players).forEach(p => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const sx = (p.x - camera.x) * dpr;
    const sy = (p.y - camera.y) * dpr;
    const radius = ((p.dead ? 160 : 240) + Math.sin(time * 3 + p.x) * 15) * dpr;

    const grad = lCtx.createRadialGradient(sx, sy, 10, sx, sy, radius);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.45)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

    lCtx.fillStyle = grad;
    lCtx.beginPath();
    lCtx.arc(sx, sy, radius, 0, Math.PI * 2);
    lCtx.fill();
  });

  lCtx.globalCompositeOperation = 'source-over';

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(lCanvas, 0, 0);
  ctx.restore();
}

// ============================================================================
// 8. WORLD ATLAS RADAR & MINIMAP (WITH FOG-OF-WAR & SHRINES)
// ============================================================================
export function drawMinimap(
  mmCtx: CanvasRenderingContext2D,
  w: number,
  h: number,
  players: Record<string, Player>,
  enemies: Enemy[],
  localId: string,
  defeatedCount: number,
  chunkManager?: ChunkManager
): void {
  mmCtx.clearRect(0, 0, w, h);

  // Void Background
  mmCtx.fillStyle = '#060a14';
  mmCtx.fillRect(0, 0, w, h);

  const scale = w / WORLD_PIXEL_SIZE;

  // Render 7 Realm Circles
  OPEN_WORLD_REALMS.forEach(r => {
    const rx = r.cx * scale;
    const ry = r.cy * scale;
    const rr = r.r * scale;

    mmCtx.fillStyle = r.floor;
    mmCtx.beginPath();
    mmCtx.arc(rx, ry, rr, 0, Math.PI * 2);
    mmCtx.fill();

    mmCtx.strokeStyle = r.accent;
    mmCtx.lineWidth = 1.5;
    mmCtx.stroke();
  });

  // Render Shrines
  if (chunkManager) {
    chunkManager.shrines.forEach(sh => {
      const sx = sh.worldX * scale;
      const sy = sh.worldY * scale;

      mmCtx.fillStyle = sh.unlocked ? '#38bdf8' : '#64748b';
      mmCtx.beginPath();
      mmCtx.arc(sx, sy, 3.5, 0, Math.PI * 2);
      mmCtx.fill();
    });
  }

  // Boss Markers
  enemies.forEach(e => {
    if (e.isBoss && !e.dead) {
      mmCtx.fillStyle = '#ec4899';
      mmCtx.beginPath();
      mmCtx.arc(e.x * scale, e.y * scale, 5, 0, Math.PI * 2);
      mmCtx.fill();
    }
  });

  // Player Markers
  Object.values(players).forEach(p => {
    if (p.dead) return;
    const px = p.x * scale;
    const py = p.y * scale;

    mmCtx.fillStyle = p.id === localId ? '#38bdf8' : '#22c55e';
    mmCtx.beginPath();
    mmCtx.arc(px, py, p.id === localId ? 5 : 3.5, 0, Math.PI * 2);
    mmCtx.fill();

    if (p.id === localId) {
      mmCtx.strokeStyle = '#ffffff';
      mmCtx.lineWidth = 1.5;
      mmCtx.stroke();
    }
  });
}

// ============================================================================
// ROLE OBSTACLES, PINGS, COMPASS & STARFALL OVERDRIVE RENDERERS
// ============================================================================

function renderRoleObstacles(ctx: CanvasRenderingContext2D, obstacles: RoleObstacle[], time: number) {
  obstacles.forEach(obs => {
    if (obs.solved) return;
    ctx.save();
    const pulse = Math.sin(time * 4) * 4;

    if (obs.type === 'cyan_rift_wall') {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#0284c7';
      ctx.shadowBlur = 14 + pulse;
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, obs.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚔️ CYAN RIFT WALL (KAELEN)', obs.x, obs.y - obs.radius - 8);
    } else if (obs.type === 'cracked_megalith') {
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.fillRect(obs.x - 30, obs.y - 30, 60, 60);
      ctx.strokeRect(obs.x - 30, obs.y - 30, 60, 60);

      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🛡️ CRACKED MEGALITH (BRAM)', obs.x, obs.y - 36);
    } else if (obs.type === 'architect_terminal') {
      ctx.fillStyle = '#1e1b4b';
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = 12;
      ctx.strokeRect(obs.x - 22, obs.y - 22, 44, 44);

      ctx.fillStyle = '#f5d0fe';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✨ ARCHITECT TERMINAL (VESPERA)', obs.x, obs.y - 28);
    } else if (obs.type === 'broken_sky_rail') {
      ctx.strokeStyle = '#84cc16';
      ctx.lineWidth = 3;
      ctx.strokeRect(obs.x - 25, obs.y - 12, 50, 24);

      ctx.fillStyle = '#ecfccb';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🔧 BROKEN SKY-RAIL (TINKER)', obs.x, obs.y - 18);
    } else if (obs.type === 'stealth_laser_gate') {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(obs.x - 35, obs.y);
      ctx.lineTo(obs.x + 35, obs.y);
      ctx.stroke();

      ctx.fillStyle = '#fee2e2';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🗡️ LASER GATE (NYX STEALTH)', obs.x, obs.y - 12);
    }
    ctx.restore();
  });
}

function renderTacticalPings(ctx: CanvasRenderingContext2D, pings: TacticalPing[], time: number) {
  pings.forEach(p => {
    ctx.save();
    const pulse = (time * 3) % 1;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 12;

    // Expanding beacon waves
    ctx.beginPath();
    ctx.arc(p.x, p.y, 14 + pulse * 32, 0, Math.PI * 2);
    ctx.globalAlpha = 1 - pulse;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Center icon
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`📍 ${p.label}`, p.x, p.y - 18);
    ctx.restore();
  });
}

function renderRallyBeacons(ctx: CanvasRenderingContext2D, beacons: RallyBeacon[], time: number) {
  beacons.forEach(b => {
    ctx.save();
    const pulse = Math.sin(time * 5) * 6;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#0284c7';
    ctx.shadowBlur = 18 + pulse;

    ctx.beginPath();
    ctx.arc(b.x, b.y, 28, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`📡 ${b.ownerName.toUpperCase()}'S RALLY BEACON`, b.x, b.y - 36);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '10px Inter, sans-serif';
    ctx.fillText(`CLICK MINIMAP OR [E] TO WARP (${Math.ceil(b.life)}s)`, b.x, b.y - 22);
    ctx.restore();
  });
}

function renderOffScreenCompassIndicators(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: { x: number; y: number },
  localPlayer: Player | undefined,
  players: Record<string, Player>,
  pings: TacticalPing[] = [],
  beacons: RallyBeacon[] = [],
  boss?: Enemy
) {
  if (!localPlayer) return;

  const pad = 90; // Clamped with 90px margin so arrows never collide with HUD cards
  const centerX = w / 2;
  const centerY = h / 2;
  const camCenterX = cam.x + centerX;
  const camCenterY = cam.y + centerY;

  interface TargetPoint {
    name: string;
    x: number;
    y: number;
    color: string;
    icon: string;
  }

  const targets: TargetPoint[] = [];

  // Teammates
  for (const p of Object.values(players)) {
    if (p.id === localPlayer.id || p.dead) continue;
    targets.push({
      name: p.name,
      x: p.x,
      y: p.y,
      color: HEROES[p.heroId]?.accent || '#38bdf8',
      icon: '🛡️'
    });
  }

  // Tactical Pings
  for (const ping of pings) {
    targets.push({
      name: ping.label,
      x: ping.x,
      y: ping.y,
      color: ping.color || '#fde047',
      icon: '📍'
    });
  }

  // Rally Beacons
  for (const b of beacons) {
    targets.push({
      name: `${b.ownerName}'s Beacon`,
      x: b.x,
      y: b.y,
      color: '#38bdf8',
      icon: '📡'
    });
  }

  // Boss
  if (boss && !boss.dead) {
    targets.push({
      name: boss.name.split(',')[0],
      x: boss.x,
      y: boss.y,
      color: '#ef4444',
      icon: '💀'
    });
  }

  for (const tg of targets) {
    // Skip if target is inside screen bounds
    if (tg.x >= cam.x && tg.x <= cam.x + w && tg.y >= cam.y && tg.y <= cam.y + h) continue;

    const dx = tg.x - camCenterX;
    const dy = tg.y - camCenterY;
    const dist = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);

    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const halfW = w / 2 - pad;
    const halfH = h / 2 - pad;

    let edgeX = centerX + cos * halfW;
    let edgeY = centerY + sin * halfH;

    const slope = halfH / halfW;
    if (Math.abs(sin / cos) > slope) {
      edgeY = sin > 0 ? h - pad : pad;
      edgeX = centerX + (edgeY - centerY) * (cos / sin);
    } else {
      edgeX = cos > 0 ? w - pad : pad;
      edgeY = centerY + (edgeX - centerX) * (sin / cos);
    }

    // Strict HUD Overlap Prevention:
    // 1. Never collide with top-left Player Vitality card (w: 320, h: 200)
    if (edgeX < 320 && edgeY < 200) {
      if (edgeX < edgeY) {
        edgeY = 200;
      } else {
        edgeX = 320;
      }
    }
    // 2. Never collide with top-center Realm Pill & Boss HUD
    if (edgeY < 120 && edgeX > w / 2 - 280 && edgeX < w / 2 + 280) {
      edgeY = 120;
    }

    ctx.save();
    ctx.translate(edgeX, edgeY);

    ctx.rotate(angle);
    ctx.fillStyle = tg.color;
    ctx.shadowColor = tg.color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-8, -8);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-8, 8);
    ctx.closePath();
    ctx.fill();

    ctx.rotate(-angle);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${tg.icon} ${tg.name} (${Math.round(dist)}px)`, 0, -14);
    ctx.restore();
  }
}

function renderStarfallOverdriveHUD(
  ctx: CanvasRenderingContext2D,
  w: number,
  chargePct: number,
  time: number
) {
  const barW = 340;
  const barH = 14;
  const barX = (w - barW) / 2;
  const barY = 28;

  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = chargePct >= 100 ? '#facc15' : '#475569';
  ctx.lineWidth = 2;
  ctx.shadowColor = chargePct >= 100 ? '#eab308' : 'transparent';
  ctx.shadowBlur = chargePct >= 100 ? 14 + Math.sin(time * 6) * 6 : 0;
  ctx.fillRect(barX, barY, barW, barH);
  ctx.strokeRect(barX, barY, barW, barH);

  const fillW = Math.max(0, Math.min(barW, (barW * chargePct) / 100));
  const grad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
  grad.addColorStop(0, '#f59e0b');
  grad.addColorStop(0.5, '#facc15');
  grad.addColorStop(1, '#fef08a');
  ctx.fillStyle = grad;
  ctx.fillRect(barX + 2, barY + 2, fillW - 4, barH - 4);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 11px Inter, sans-serif';
  ctx.textAlign = 'center';
  const label =
    chargePct >= 100
      ? '✦ [T] 6-WAY STARFALL RESONANCE OVERDRIVE READY! ✦'
      : `STARFALL RESONANCE OVERDRIVE (${Math.round(chargePct)}%)`;
  ctx.fillText(label, w / 2, barY - 8);
  ctx.restore();
}

