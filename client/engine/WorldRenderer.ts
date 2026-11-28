// ============================================================================
// AETHERIA: SHATTERED SPIRE — 10-LAYER 2.5D GOTHIC WORLD RENDERER
// ============================================================================

import { CameraController } from './CameraController';
import { LightingEngine, LightSource } from './LightingEngine';
import { ParticlePool } from './ParticlePool';
import { MicroPixelEngine } from './MicroPixelEngine';
import { WallRect, RoadPolyline } from '../../shared/types/world';
import { PlayerState, EnemyState, BossState, LootDrop } from '../../shared/types/entities';

export interface WorldRenderContext {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  camera: CameraController;
  lighting: LightingEngine;
  particles: ParticlePool;
  localPlayer: PlayerState;
  remotePlayers: Map<string, any>;
  enemies: EnemyState[];
  boss: BossState | null;
  lootDrops: LootDrop[];
  walls: WallRect[];
  roads: RoadPolyline[];
  lights: LightSource[];
  time: number;
  weather: 'drifting_petals' | 'rain' | 'ash' | 'shadow_motes';
}

export interface BattleDecal {
  x: number;
  y: number;
  type: 'gouge' | 'blood' | 'scorch' | 'frost';
  color: string;
  alpha: number;
  size: number;
  angle: number;
  life: number;
}

export interface AfterimageGhost {
  x: number;
  y: number;
  facing: number;
  tint: string;
  alpha: number;
  life: number;
  maxLife: number;
}

interface AmbientCritter {
  type: 'moth' | 'crow' | 'rat';
  x: number;
  y: number;
  vx: number;
  vy: number;
  homeX: number;
  homeY: number;
  fleeing: boolean;
  angle: number;
}

export class WorldRenderer {
  private groundChunkCache: Map<string, HTMLCanvasElement> = new Map();
  private chunkSize = 1024;
  private afterimages: AfterimageGhost[] = [];
  private afterimageTimer = 0;
  private battleDecals: BattleDecal[] = [];
  public afterimagesEnabled = true;
  public foregroundChainsEnabled = true;
  public dprScale = 1.5;
  public lockedTargetId: string | null = null;
  public colorblindTelegraphMode = false;
  private staminaFullFadeTimer = 0.6;
  private critters: AmbientCritter[] = [];

  constructor() {
    // Pre-allocate up to 24 ambient scattering critters (moths, crows, rats)
    for (let i = 0; i < 10; i++) {
      const hx = 400 + i * 120;
      const hy = 780 + (i % 3) * 60;
      this.critters.push({ type: 'moth', x: hx, y: hy, vx: 0, vy: 0, homeX: hx, homeY: hy, fleeing: false, angle: i });
    }
    for (let i = 0; i < 8; i++) {
      const hx = 300 + i * 200;
      const hy = 660;
      this.critters.push({ type: 'crow', x: hx, y: hy, vx: 0, vy: 0, homeX: hx, homeY: hy, fleeing: false, angle: 0 });
    }
    for (let i = 0; i < 6; i++) {
      const hx = 350 + i * 240;
      const hy = 920;
      this.critters.push({ type: 'rat', x: hx, y: hy, vx: 30, vy: 0, homeX: hx, homeY: hy, fleeing: false, angle: 0 });
    }
  }

  public setQualityPreset(preset: 'Ultra HD' | 'High' | 'Balanced' | 'Performance') {
    if (preset === 'Ultra HD') {
      this.dprScale = 2.0;
      this.afterimagesEnabled = true;
      this.foregroundChainsEnabled = true;
    } else if (preset === 'High') {
      this.dprScale = 1.5;
      this.afterimagesEnabled = true;
      this.foregroundChainsEnabled = true;
    } else if (preset === 'Balanced') {
      this.dprScale = 1.25;
      this.afterimagesEnabled = true;
      this.foregroundChainsEnabled = false;
    } else {
      this.dprScale = 1.0;
      this.afterimagesEnabled = false;
      this.foregroundChainsEnabled = false;
    }
  }

  public addBattleDecal(x: number, y: number, type: BattleDecal['type'] = 'blood', color = '#7f1d1d') {
    if (this.battleDecals.length >= 60) {
      this.battleDecals.shift();
    }
    this.battleDecals.push({
      x,
      y,
      type,
      color,
      alpha: 0.85,
      size: type === 'scorch' ? 24 : type === 'gouge' ? 18 : 10,
      angle: Math.random() * Math.PI * 2,
      life: 25.0 // 25 seconds fade
    });
  }

  public addAfterimage(x: number, y: number, facing: number, tint = '#38bdf8') {
    if (this.afterimages.length >= 24) {
      this.afterimages.shift();
    }
    this.afterimages.push({
      x,
      y,
      facing,
      tint,
      alpha: 0.65,
      life: 0.28,
      maxLife: 0.28
    });
  }

  public render(rc: WorldRenderContext) {
    const { ctx, canvas, camera } = rc;
    const w = canvas.width;
    const h = canvas.height;

    // Clear
    ctx.clearRect(0, 0, w, h);

    // ========================================================================
    // LAYER 1: PARALLAX SKYLINE & GOTHIC SPIRES
    // ========================================================================
    this.renderParallaxSkyline(ctx, camera.x, camera.y, w, h, rc.weather);

    // World Space Transform
    ctx.save();
    camera.applyTransform(ctx);

    // ========================================================================
    // LAYER 2: COBBLESTONE & FLAGSTONE GROUND CHUNKS
    // ========================================================================
    this.renderGround(ctx, camera.x, camera.y, w, h, rc.roads);

    // ========================================================================
    // LAYER 3: INTERACTIVE RAIN PUDDLES & RIPPLES
    // ========================================================================
    this.renderPuddles(ctx, rc);

    // ========================================================================
    // LAYER 4: BATTLE DECALS (POOLED BLOOD & SCORCH MARKS)
    // ========================================================================
    this.renderBattleDecals(ctx);

    // ========================================================================
    // LAYER 5: 2.5D STONE WALLS & IRON RAMPARTS
    // ========================================================================
    this.render25DWalls(ctx, rc.walls);

    // ========================================================================
    // LAYER 6: DYNAMIC GROUND SHADOWS
    // ========================================================================
    this.renderGroundShadows(ctx, rc);

    // ========================================================================
    // LAYER 7: MICRO-PIXEL ENTITIES (HEROES, MOBS, BOSSES, LOOT)
    // ========================================================================
    this.renderEntities(ctx, rc);

    // Target Lock-On Reticle
    if (this.lockedTargetId) {
      let lockedTarget: { x: number; y: number } | null = null;
      for (const e of rc.enemies) {
        if (e.id === this.lockedTargetId && !e.dead) { lockedTarget = e; break; }
      }
      if (!lockedTarget) {
        const rp = rc.remotePlayers.get(this.lockedTargetId);
        if (rp) lockedTarget = rp;
      }
      if (lockedTarget) {
        this.renderTargetLockReticle(ctx, lockedTarget.x, lockedTarget.y - 14, rc.time);
      }
    }

    // ========================================================================
    // LAYER 8: VISUAL COMBAT EFFECTS & PARTICLES
    // ========================================================================
    rc.particles.render(ctx);

    ctx.restore(); // Exit world transform

    // ========================================================================
    // LAYER 9: DYNAMIC LIGHTING (TORCHLIGHT, CANDLES, VIGNETTE)
    // ========================================================================
    rc.lighting.renderLights(ctx, camera.x, camera.y, w, h, rc.lights, 0.74);

    // ========================================================================
    // LAYER 10: FOREGROUND ATMOSPHERE & HANGING CHAINS
    // ========================================================================
    this.renderForegroundAtmosphere(ctx, w, h, rc.time, rc.weather);

    // ========================================================================
    // LAYER 11: EDGE-OF-SCREEN COMPASS (DOWNED ALLIES, RALLY, WORLD BOSS)
    // ========================================================================
    this.renderOffScreenCompass(ctx, w, h, camera, rc.localPlayer, rc.remotePlayers, rc.boss);
  }

  // Layer 1: Parallax Skyline
  private renderParallaxSkyline(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number, weather: string) {
    // Gothic Dusk Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, '#090d16');
    skyGrad.addColorStop(0.6, '#1e1424');
    skyGrad.addColorStop(1, '#2c1820');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Distant Spire Silhouettes (0.15x parallax)
    const px = (cx * 0.15) % 400;
    ctx.fillStyle = '#0a0d14';
    ctx.beginPath();
    for (let x = -400; x < w + 400; x += 180) {
      const rx = x - px;
      ctx.moveTo(rx, h);
      ctx.lineTo(rx + 25, h - 140);
      ctx.lineTo(rx + 35, h - 220); // Spire peak
      ctx.lineTo(rx + 45, h - 140);
      ctx.lineTo(rx + 70, h);
    }
    ctx.fill();
  }

  // Layer 2: Flagstone Ground & Roads
  private renderGround(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number, roads: RoadPolyline[]) {
    ctx.fillStyle = '#141824'; // dark flagstone ground
    ctx.fillRect(cx - 100, cy - 100, w + 200, h + 200);

    // Render paved roads
    for (const road of roads) {
      if (road.points.length < 2) continue;
      ctx.save();
      ctx.strokeStyle = '#232938';
      ctx.lineWidth = road.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(road.points[0][0], road.points[0][1]);
      for (let i = 1; i < road.points.length; i++) {
        ctx.lineTo(road.points[i][0], road.points[i][1]);
      }
      ctx.stroke();

      // Road curb trim
      ctx.strokeStyle = '#181d28';
      ctx.lineWidth = road.width + 12;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Layer 3: Puddle Ripples
  private renderPuddles(ctx: CanvasRenderingContext2D, rc: WorldRenderContext) {
    // Step ripples when moving: 2 concentric staggered rings + 4 droplets
    if (rc.localPlayer.vx !== 0 || rc.localPlayer.vy !== 0) {
      if (Math.random() < 0.22) {
        rc.particles.spawn('ripple', rc.localPlayer.x, rc.localPlayer.y + 12, 0, 0, 4, 'rgba(56, 189, 248, 0.5)', 0.65);
        setTimeout(() => {
          rc.particles.spawn('ripple', rc.localPlayer.x, rc.localPlayer.y + 12, 0, 0, 7, 'rgba(56, 189, 248, 0.35)', 0.5);
        }, 80);
        // 4 tiny water splash droplets
        for (let i = 0; i < 4; i++) {
          const ang = (Math.PI * 2 * i) / 4 + (Math.random() - 0.5) * 0.3;
          rc.particles.spawn('dust', rc.localPlayer.x, rc.localPlayer.y + 12, Math.cos(ang) * 45, Math.sin(ang) * 45 - 20, 2, 'rgba(186, 230, 253, 0.7)', 0.35);
        }
      }
    }
  }

  // Layer 4: Render 60 Persistent Battle Decals (fade over 25 seconds)
  private renderBattleDecals(ctx: CanvasRenderingContext2D) {
    for (let i = this.battleDecals.length - 1; i >= 0; i--) {
      const dec = this.battleDecals[i];
      dec.life -= 0.016;
      dec.alpha = Math.max(0, dec.life / 25.0);
      if (dec.life <= 0) {
        this.battleDecals.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(dec.x, dec.y);
      ctx.rotate(dec.angle);
      ctx.globalAlpha = dec.alpha * 0.65;

      if (dec.type === 'blood') {
        ctx.fillStyle = dec.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, dec.size, dec.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (dec.type === 'scorch') {
        ctx.strokeStyle = '#1c1917';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, dec.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (dec.type === 'gouge') {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-dec.size, 0);
        ctx.lineTo(dec.size, 0);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Layer 5: 2.5D Walls with Depth Bevel
  private render25DWalls(ctx: CanvasRenderingContext2D, walls: WallRect[]) {
    for (const wall of walls) {
      if (wall.broken) continue;

      // 1. Drop shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.fillRect(wall.x - 6, wall.y + wall.h - 4, wall.w + 12, 14);

      // 2. Wall front face (dark stone)
      ctx.fillStyle = '#1e2430';
      ctx.fillRect(wall.x, wall.y + 16, wall.w, wall.h - 16);

      // 3. Wall top bevel (lighter flagstone)
      ctx.fillStyle = wall.style === 'breakable_wall' ? '#451a03' : '#334155';
      ctx.fillRect(wall.x, wall.y, wall.w, 16);

      // 4. Cracked highlight for breakable walls
      if (wall.style === 'breakable_wall') {
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(wall.x + 8, wall.y + 4);
        ctx.lineTo(wall.x + 22, wall.y + 14);
        ctx.lineTo(wall.x + 36, wall.y + 6);
        ctx.stroke();
      }
    }
  }

  // Layer 6: Dynamic Ground Shadows
  private renderGroundShadows(ctx: CanvasRenderingContext2D, rc: WorldRenderContext) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';

    // Local player shadow
    ctx.beginPath();
    ctx.ellipse(rc.localPlayer.x, rc.localPlayer.y + 14, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Remote players shadows
    for (const rp of rc.remotePlayers.values()) {
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y + 14, 18, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Enemies shadows
    for (const e of rc.enemies) {
      if (e.dead) continue;
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + 14, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gothic Runic Ground Decals for telegraphs
    this.renderGothicTelegraphDecals(ctx, rc.enemies, rc.time);

    // Diegetic Feet-Level Stamina & Parry Arc
    this.renderDiegeticStaminaArc(ctx, rc.localPlayer, 0.016);

    // Ambient Scattering Critters (Moths, Crows, Rats)
    this.updateAndRenderCritters(ctx, rc.localPlayer.x, rc.localPlayer.y, 0.016, rc.time);
  }

  // Diegetic Feet-Level Curved Stamina Arc
  private renderDiegeticStaminaArc(ctx: CanvasRenderingContext2D, player: PlayerState, dt: number) {
    if (player.stamina < player.maxStamina || player.isParrying) {
      this.staminaFullFadeTimer = 0.6;
    } else if (this.staminaFullFadeTimer > 0) {
      this.staminaFullFadeTimer -= dt;
    }

    if (this.staminaFullFadeTimer <= 0) return;
    const alpha = Math.min(1, this.staminaFullFadeTimer / 0.6);
    const pct = Math.max(0, Math.min(1, player.stamina / player.maxStamina));

    ctx.save();
    ctx.translate(player.x, player.y + 14);

    // Background track arc (-0.75pi to +0.75pi)
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = `rgba(30, 41, 59, ${alpha * 0.65})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 9, 0, -Math.PI * 0.75, Math.PI * 0.75);
    ctx.stroke();

    // Active stamina filled arc
    const endAngle = -Math.PI * 0.75 + (Math.PI * 1.5 * pct);
    ctx.strokeStyle = player.isParrying ? `rgba(253, 224, 71, ${alpha})` : `rgba(200, 164, 93, ${alpha * 0.9})`;
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = player.isParrying ? 8 : 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 9, 0, -Math.PI * 0.75, endAngle);
    ctx.stroke();

    ctx.restore();
  }

  // Gothic Runic Ground Telegraph Decals
  private renderGothicTelegraphDecals(ctx: CanvasRenderingContext2D, enemies: EnemyState[], time: number) {
    for (const enemy of enemies) {
      if (enemy.dead || !enemy.telegraph) continue;
      const rad = enemy.telegraph.radius || 50;
      const prog = Math.min(1, Math.max(0, enemy.telegraph.chargeProgress || 0));
      const isAmber = enemy.telegraph.type === 'amber_parryable';
      const color = isAmber ? '#fde047' : '#ef4444';

      ctx.save();
      ctx.translate(enemy.x, enemy.y + 10);

      // 1. Engraved outer rune ring (2.5D perspective ellipse)
      ctx.strokeStyle = isAmber ? 'rgba(253, 224, 71, 0.7)' : 'rgba(239, 68, 68, 0.7)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(0, 0, rad, rad * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 8 Runic tick marks along the ring
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rx = Math.cos(a) * rad;
        const ry = Math.sin(a) * (rad * 0.55);
        ctx.beginPath();
        ctx.moveTo(rx * 0.9, ry * 0.9);
        ctx.lineTo(rx * 1.1, ry * 1.1);
        ctx.stroke();
      }

      // 2. Filling inner ground energy expanding from center to edge
      ctx.fillStyle = isAmber ? `rgba(253, 224, 71, ${0.14 + 0.28 * prog})` : `rgba(239, 68, 68, ${0.14 + 0.28 * prog})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, rad * prog, rad * 0.55 * prog, 0, 0, Math.PI * 2);
      ctx.fill();

      // 3. Colorblind Accessibility Shapes (Gold Diamond / Crimson X)
      if (this.colorblindTelegraphMode) {
        ctx.save();
        if (isAmber) {
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.moveTo(0, -rad * 0.35);
          ctx.lineTo(rad * 0.22, 0);
          ctx.lineTo(0, rad * 0.35);
          ctx.lineTo(-rad * 0.22, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 3.5;
          const xs = rad * 0.22;
          ctx.beginPath();
          ctx.moveTo(-xs, -xs);
          ctx.lineTo(xs, xs);
          ctx.moveTo(xs, -xs);
          ctx.lineTo(-xs, xs);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.restore();
    }
  }

  // Lightweight Ambient Critters (Moths, Crows, Rats)
  private updateAndRenderCritters(ctx: CanvasRenderingContext2D, px: number, py: number, dt: number, time: number) {
    for (const crit of this.critters) {
      if (crit.type === 'moth') {
        crit.angle += dt * 3.5;
        crit.x = crit.homeX + Math.cos(crit.angle) * 28;
        crit.y = crit.homeY + Math.sin(crit.angle * 1.8) * 16;
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(crit.x, crit.y, 1.5, 1.5);
      } else if (crit.type === 'crow') {
        const dist = Math.hypot(px - crit.x, py - crit.y);
        if (dist < 140) crit.fleeing = true;
        if (crit.fleeing) {
          crit.x += 80 * dt;
          crit.y -= 140 * dt;
        }
        // Micro-pixel crow
        ctx.fillStyle = '#0f172a';
        const wingFlap = crit.fleeing ? Math.sin(time * 24) * 4 : 0;
        ctx.fillRect(crit.x - 3, crit.y - 4 + wingFlap, 6, 4);
      } else if (crit.type === 'rat') {
        crit.x += crit.vx * dt;
        if (Math.abs(crit.x - crit.homeX) > 80) crit.vx *= -1;
        // Micro-pixel rat
        ctx.fillStyle = '#334155';
        ctx.fillRect(crit.x - 2, crit.y - 2, 4, 2);
      }
    }
  }

  // Layer 7: Micro-Pixel Entities
  private renderEntities(ctx: CanvasRenderingContext2D, rc: WorldRenderContext) {
    // 0. Update & Render Anime Afterimage Ghost Trails
    if (this.afterimagesEnabled) {
      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        const ghost = this.afterimages[i];
        ghost.life -= 0.016;
        ghost.alpha = Math.max(0, ghost.life / ghost.maxLife);
        if (ghost.life <= 0) {
          this.afterimages.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = ghost.alpha * 0.45;
        MicroPixelEngine.renderHero(ctx, {
          x: ghost.x,
          y: ghost.y,
          facing: ghost.facing,
          angle: 0,
          animState: 'idle',
          animTimer: rc.time,
          colors: { primary: ghost.tint, accent: ghost.tint }
        });
        ctx.restore();
      }
    }

    // 0.5 Hall of the Seventh Bell Leaderboard Monument
    this.renderLeaderboardObelisk(ctx, 530, 760, rc.time);

    // 1. MMO Rarity Vertical Loot Beams (Diablo / Path of Exile style)
    for (const loot of rc.lootDrops) {
      ctx.save();
      const bob = Math.sin(rc.time * 4 + loot.x) * 3;
      const beamHeight = loot.rarity === 'mythic' ? 185 :
                         loot.rarity === 'legendary' ? 140 :
                         loot.rarity === 'epic' ? 96 :
                         loot.rarity === 'rare' ? 64 : 28;
      const beamColor = loot.rarity === 'mythic' ? 'rgba(239, 68, 68, ' :
                        loot.rarity === 'legendary' ? 'rgba(253, 224, 71, ' :
                        loot.rarity === 'epic' ? 'rgba(192, 132, 252, ' :
                        loot.rarity === 'rare' ? 'rgba(56, 189, 248, ' : 'rgba(203, 213, 225, ';

      // Vertical Pillar of Light
      const grad = ctx.createLinearGradient(loot.x, loot.y, loot.x, loot.y - beamHeight);
      grad.addColorStop(0, beamColor + '0.75)');
      grad.addColorStop(0.5, beamColor + '0.45)');
      grad.addColorStop(1, beamColor + '0)');

      ctx.fillStyle = grad;
      ctx.fillRect(loot.x - 4, loot.y - beamHeight, 8, beamHeight);

      // Inner Core
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.fillRect(loot.x - 1.5, loot.y - beamHeight * 0.8, 3, beamHeight * 0.8);

      // Loot item bag
      ctx.fillStyle = loot.rarity === 'mythic' ? '#dc2626' :
                      loot.rarity === 'legendary' ? '#fde047' :
                      loot.rarity === 'epic' ? '#c084fc' :
                      loot.rarity === 'rare' ? '#38bdf8' : '#e2e8f0';
      ctx.fillRect(loot.x - 6, loot.y - 12 + bob, 12, 12);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(loot.x - 7, loot.y - 13 + bob, 14, 14);

      // Sparkle floating around beam
      if (loot.rarity === 'legendary' || loot.rarity === 'mythic') {
        const sparkY = loot.y - (Math.abs(Math.sin(rc.time * 3 + loot.x)) * (beamHeight * 0.7));
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(loot.x + Math.sin(rc.time * 5) * 6 - 1.5, sparkY - 1.5, 3, 3);
      }

      ctx.restore();
    }

    // 2. Minor Enemies
    for (const enemy of rc.enemies) {
      if (enemy.dead) continue;
      MicroPixelEngine.renderEnemy(ctx, enemy, rc.time);
    }

    // 3. Remote MMO Players
    for (const rp of rc.remotePlayers.values()) {
      MicroPixelEngine.renderHero(ctx, {
        x: rp.x,
        y: rp.y,
        facing: rp.facing || 1,
        angle: rp.angle || 0,
        animState: rp.animState || 'idle',
        animTimer: rc.time,
        emote: rp.emote,
        weaponUpgradeLevel: 7,
        colors: { primary: '#1e293b', accent: '#00f0ff' }
      });
    }

    // 4. Local Hero
    MicroPixelEngine.renderHero(ctx, {
      x: rc.localPlayer.x,
      y: rc.localPlayer.y,
      facing: rc.localPlayer.facing,
      angle: rc.localPlayer.angle,
      animState: rc.localPlayer.animState,
      animTimer: rc.time,
      isParrying: rc.localPlayer.isParrying,
      emote: rc.localPlayer.emote,
      weaponUpgradeLevel: 7,
      colors: { primary: '#121a2f', accent: '#00f0ff' }
    });
  }

  // Hall of the Seventh Bell Leaderboard Monument
  private renderLeaderboardObelisk(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
    ctx.save();
    ctx.translate(x, y);

    // Stone plinth
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-22, 10, 44, 12);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-18, 4, 36, 6);

    // Dark obsidian tapered obelisk shaft
    ctx.fillStyle = '#0c101a';
    ctx.beginPath();
    ctx.moveTo(-12, 4);
    ctx.lineTo(-6, -60);
    ctx.lineTo(6, -60);
    ctx.lineTo(12, 4);
    ctx.closePath();
    ctx.fill();

    // Golden rune inlays
    ctx.strokeStyle = '#c8a45d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -52);
    ctx.moveTo(-4, -16);
    ctx.lineTo(4, -16);
    ctx.moveTo(-3, -32);
    ctx.lineTo(3, -32);
    ctx.stroke();

    // Floating golden apex crystal
    const crystalBob = Math.sin(time * 3) * 3;
    ctx.fillStyle = '#fde047';
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(0, -74 + crystalBob);
    ctx.lineTo(7, -66 + crystalBob);
    ctx.lineTo(0, -58 + crystalBob);
    ctx.lineTo(-7, -66 + crystalBob);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // Overhead interactive prompt
    ctx.font = 'bold 10px "Cinzel", serif';
    const label = '[F] HALL OF THE SEVENTH BELL';
    const tw = ctx.measureText(label).width;
    const bw = tw + 14;
    const badgeY = -92;

    ctx.fillStyle = 'rgba(10, 14, 22, 0.9)';
    ctx.fillRect(-bw / 2, badgeY - 8, bw, 16);
    ctx.strokeStyle = '#c8a45d';
    ctx.lineWidth = 1;
    ctx.strokeRect(-bw / 2, badgeY - 8, bw, 16);

    ctx.fillStyle = '#fde047';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, badgeY);

    ctx.restore();
  }

  // Layer 10: Foreground Atmosphere & Hanging Chains
  private renderForegroundAtmosphere(ctx: CanvasRenderingContext2D, w: number, h: number, time: number, weather: string) {
    if (!this.foregroundChainsEnabled) return;
    // Hanging Wrought-Iron Foreground Chains
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const baseX = (w / 5) * (i + 1);
      const sway = Math.sin(time * 1.5 + i) * 12;
      ctx.beginPath();
      ctx.moveTo(baseX, 0);
      ctx.quadraticCurveTo(baseX + sway * 0.5, h * 0.25, baseX + sway, h * 0.45);
      ctx.stroke();
    }
  }

  // Rotating Gothic Diamond Lock-On Reticle
  private renderTargetLockReticle(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 2.2);

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.0;
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 8;

    const s = 18;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s, 0);
    ctx.lineTo(0, s);
    ctx.lineTo(-s, 0);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-2, -s - 4, 4, 3);
    ctx.fillRect(-2, s + 1, 4, 3);
    ctx.fillRect(-s - 4, -2, 3, 4);
    ctx.fillRect(s + 1, -2, 3, 4);

    ctx.restore();
  }

  // Edge-of-Screen Minimal Compass Arrows
  private renderOffScreenCompass(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    camera: any,
    localPlayer: PlayerState,
    remotePlayers: Map<string, any>,
    boss: any
  ) {
    // 1. Downed Party Allies (Pulsing Crimson)
    for (const rp of remotePlayers.values()) {
      if (rp.isDowned) {
        this.drawCompassIndicator(ctx, w, h, camera, rp.x, rp.y, '#ef4444', 'DOWNED ALLY');
      }
    }

    // 2. Calamity World Boss (Radiant Gold)
    if (boss && !boss.dead) {
      this.drawCompassIndicator(ctx, w, h, camera, boss.x, boss.y, '#fde047', 'WARDEN BOSS');
    }
  }

  private drawCompassIndicator(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    camera: any,
    targetWorldX: number,
    targetWorldY: number,
    color: string,
    label: string
  ) {
    const screenX = (targetWorldX - camera.x) * camera.zoom;
    const screenY = (targetWorldY - camera.y) * camera.zoom;

    // Skip if target is already cleanly visible on screen
    if (screenX >= 50 && screenX <= w - 50 && screenY >= 50 && screenY <= h - 50) return;

    const angle = Math.atan2(screenY - h / 2, screenX - w / 2);
    const borderMargin = 28;
    const clampX = Math.max(borderMargin, Math.min(w - borderMargin, w / 2 + Math.cos(angle) * (w / 2 - borderMargin)));
    const clampY = Math.max(borderMargin, Math.min(h - borderMargin, h / 2 + Math.sin(angle) * (h / 2 - borderMargin)));

    ctx.save();
    ctx.translate(clampX, clampY);
    ctx.rotate(angle);

    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-8, -7);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-8, 7);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}
