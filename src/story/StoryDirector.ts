// ============================================================================
// AETHERIA: SHATTERED SPIRE — STORY DIRECTOR & ZONE EXPLORATION MANAGER
// ============================================================================
// Powers:
// - Paved Road Rendering (Cobblestone, Mossy Flagstone, Cathedral Carpet) with Curbs & Lanterns
// - 2.5D Solid Stone Walls (Front Depth, Top Bevel, Drop Shadows)
// - Smooth Circle-vs-AABB Wall-Sliding Collision Resolution
// - Swordigo/Blasphemous Dungeon Mechanics:
//     * Breakable Cracked Walls (Destructible on heavy attacks / Bram slam)
//     * Locked Iron Portcullis Gates & Levers
//     * Treasure Chests & Lore Tablets
//     * Boss Arena Entry Lock-in
// - Cinematic Storyline Triggers & Road Camera Pan Director

import zoneDataset from '../data/aetheria_zones_walls_story_dataset.json';
import { Player, Enemy } from '../types';

export interface RoadDef {
  id: string;
  style: string;
  width: number;
  points: [number, number][];
}

export interface WallDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  style: string;
  hint?: string;
  hp?: number;
  broken?: boolean;
}

export interface InteractableDef {
  id: string;
  type: 'shrine' | 'npc' | 'chest' | 'lever' | 'lore_tablet' | 'iron_gate' | 'realm_portal';
  x: number;
  y: number;
  w?: number;
  h?: number;
  name?: string;
  label?: string;
  prompt?: string;
  reward?: string;
  storyEvent?: string;
  unlocks?: string;
  lockedBy?: string;
  toRealm?: string;
  requires?: string;
  opened?: boolean;
}

export interface StoryTriggerDef {
  id: string;
  x: number;
  y: number;
  r: number;
  eventId: string;
  once: boolean;
}

export interface ZoneDef {
  id: string;
  realmId: string;
  name: string;
  bounds: { x: number; y: number; w: number; h: number };
  spawn?: { x: number; y: number };
  roads: RoadDef[];
  walls: WallDef[];
  interactables: InteractableDef[];
  enemyEncounters?: { x: number; y: number; mobs: string[] }[];
  bossArena?: {
    bossId: string;
    name: string;
    spawn: { x: number; y: number };
    lockGateOnEntry: boolean;
  };
  storyTriggers: StoryTriggerDef[];
}

export interface DialogueLine {
  speaker: string;
  role: string;
  text: string;
}

export interface StoryEventDef {
  arcCard?: { arc: string; title: string };
  cameraPanTo?: { x: number; y: number; durationMs: number };
  unlocksGate?: string;
  toast?: string;
  lines?: DialogueLine[];
}

export class StoryDirector {
  public static instance: StoryDirector;
  public zones: ZoneDef[] = [];
  public currentZoneIndex: number = 0;
  public activeZone: ZoneDef;
  public triggeredEvents: Set<string> = new Set();
  public brokenWalls: Set<string> = new Set();
  public unlockedGates: Set<string> = new Set();
  public openedChests: Set<string> = new Set();
  public pulledLevers: Set<string> = new Set();

  // Active dialogue box state
  public activeDialogue: {
    eventId: string;
    lines: DialogueLine[];
    lineIndex: number;
    charIndex: number;
    active: boolean;
    onComplete?: () => void;
  } | null = null;

  // Camera pan override
  public cameraPan: {
    targetX: number;
    targetY: number;
    duration: number;
    timer: number;
    active: boolean;
  } | null = null;

  // Road lanterns cached with light positions
  public roadLanterns: { x: number; y: number }[] = [];

  constructor() {
    this.zones = JSON.parse(JSON.stringify(zoneDataset.zones));
    this.activeZone = this.zones[0];
    this.initRoadLanterns();
  }

  public static get(): StoryDirector {
    if (!StoryDirector.instance) {
      StoryDirector.instance = new StoryDirector();
    }
    return StoryDirector.instance;
  }

  private initRoadLanterns() {
    this.roadLanterns = [];
    for (const zone of this.zones) {
      for (const road of zone.roads) {
        const styleInfo = (zoneDataset.roadStyles as any)[road.style] || { torchSpacing: 280 };
        const spacing = styleInfo.torchSpacing || 280;
        for (let i = 0; i < road.points.length - 1; i++) {
          const p1 = road.points[i];
          const p2 = road.points[i + 1];
          const dist = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
          const steps = Math.max(1, Math.floor(dist / spacing));
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const rx = p1[0] + (p2[0] - p1[0]) * t;
            const ry = p1[1] + (p2[1] - p1[1]) * t;
            // Place lanterns on alternating sides of the road curb
            const perpX = -(p2[1] - p1[1]) / (dist || 1);
            const perpY = (p2[0] - p1[0]) / (dist || 1);
            const offset = (s % 2 === 0 ? 1 : -1) * (road.width / 2 + 18);
            this.roadLanterns.push({
              x: rx + perpX * offset,
              y: ry + perpY * offset
            });
          }
        }
      }
    }
  }

  // Check which zone player currently resides in
  public updateCurrentZone(playerX: number, playerY: number, showBannerCallback?: (name: string) => void) {
    for (let i = 0; i < this.zones.length; i++) {
      const z = this.zones[i];
      if (
        playerX >= z.bounds.x &&
        playerX < z.bounds.x + z.bounds.w &&
        playerY >= z.bounds.y &&
        playerY < z.bounds.y + z.bounds.h
      ) {
        if (this.currentZoneIndex !== i) {
          this.currentZoneIndex = i;
          this.activeZone = z;
          if (showBannerCallback) {
            showBannerCallback(z.name);
          }
        }
        break;
      }
    }
  }

  // Circle vs Wall AABB Sliding Collision Resolution
  public resolveWallCollision(x: number, y: number, radius = 18): { x: number; y: number } {
    let resolvedX = x;
    let resolvedY = y;

    // Check all walls across loaded zones
    for (const zone of this.zones) {
      for (const wall of zone.walls) {
        if (this.brokenWalls.has(wall.id)) continue;

        // Bounding box for wall
        const minX = wall.x;
        const maxX = wall.x + wall.w;
        const minY = wall.y;
        const maxY = wall.y + wall.h;

        // Resolve X axis first
        const nearestX1 = Math.max(minX, Math.min(resolvedX, maxX));
        const nearestY1 = Math.max(minY, Math.min(y, maxY));
        const dx1 = resolvedX - nearestX1;
        const dy1 = y - nearestY1;
        const dist1 = Math.hypot(dx1, dy1);

        if (dist1 < radius) {
          if (dist1 > 0.001) {
            resolvedX = nearestX1 + (dx1 / dist1) * radius;
          } else {
            // Center is inside box, push outward along nearest edge
            const dLeft = Math.abs(resolvedX - minX);
            const dRight = Math.abs(resolvedX - maxX);
            resolvedX = dLeft < dRight ? minX - radius : maxX + radius;
          }
        }

        // Resolve Y axis independently (smooth wall sliding!)
        const nearestX2 = Math.max(minX, Math.min(resolvedX, maxX));
        const nearestY2 = Math.max(minY, Math.min(resolvedY, maxY));
        const dx2 = resolvedX - nearestX2;
        const dy2 = resolvedY - nearestY2;
        const dist2 = Math.hypot(dx2, dy2);

        if (dist2 < radius) {
          if (dist2 > 0.001) {
            resolvedY = nearestY2 + (dy2 / dist2) * radius;
          } else {
            const dTop = Math.abs(resolvedY - minY);
            const dBot = Math.abs(resolvedY - maxY);
            resolvedY = dTop < dBot ? minY - radius : maxY + radius;
          }
        }
      }

      // Check iron gates (locked gates are solid AABB walls)
      for (const item of zone.interactables) {
        if (item.type === 'iron_gate' && !this.unlockedGates.has(item.id)) {
          const gw = item.w || 90;
          const gh = item.h || 280;
          const minX = item.x;
          const maxX = item.x + gw;
          const minY = item.y;
          const maxY = item.y + gh;

          const nearestX = Math.max(minX, Math.min(resolvedX, maxX));
          const nearestY = Math.max(minY, Math.min(resolvedY, maxY));
          const dx = resolvedX - nearestX;
          const dy = resolvedY - nearestY;
          const dist = Math.hypot(dx, dy);

          if (dist < radius) {
            if (dist > 0.001) {
              resolvedX = nearestX + (dx / dist) * radius;
              resolvedY = nearestY + (dy / dist) * radius;
            } else {
              resolvedX = minX - radius;
            }
          }
        }
      }
    }

    return { x: resolvedX, y: resolvedY };
  }

  // Check if a point collides with any solid wall or closed gate
  public isColliding(x: number, y: number, radius = 16): boolean {
    for (const zone of this.zones) {
      for (const wall of zone.walls) {
        if (this.brokenWalls.has(wall.id)) continue;
        const nearestX = Math.max(wall.x, Math.min(x, wall.x + wall.w));
        const nearestY = Math.max(wall.y, Math.min(y, wall.y + wall.h));
        if (Math.hypot(x - nearestX, y - nearestY) < radius) return true;
      }
      for (const item of zone.interactables) {
        if (item.type === 'iron_gate' && !this.unlockedGates.has(item.id)) {
          const gw = item.w || 90;
          const gh = item.h || 280;
          const nearestX = Math.max(item.x, Math.min(x, item.x + gw));
          const nearestY = Math.max(item.y, Math.min(y, item.y + gh));
          if (Math.hypot(x - nearestX, y - nearestY) < radius) return true;
        }
      }
    }
    return false;
  }

  // Damage breakable wall (3 hits or Pyre/Terra breaks it)
  public hitWall(x: number, y: number, radius = 40): { hit: boolean; brokenNow: boolean; wall?: WallDef } {
    for (const zone of this.zones) {
      for (const wall of zone.walls) {
        if (wall.style === 'breakable_wall' && !this.brokenWalls.has(wall.id)) {
          const nearestX = Math.max(wall.x, Math.min(x, wall.x + wall.w));
          const nearestY = Math.max(wall.y, Math.min(y, wall.y + wall.h));
          if (Math.hypot(x - nearestX, y - nearestY) < radius) {
            wall.hp = (wall.hp ?? 3) - 1;
            if (wall.hp <= 0) {
              this.brokenWalls.add(wall.id);
              wall.broken = true;
              return { hit: true, brokenNow: true, wall };
            }
            return { hit: true, brokenNow: false, wall };
          }
        }
      }
    }
    return { hit: false, brokenNow: false };
  }

  // Check proximity interactables (NPCs, Chests, Levers, Lore Tablets, Shrines, Gates)
  public getNearbyInteractable(x: number, y: number, radius = 90): InteractableDef | null {
    for (const zone of this.zones) {
      for (const item of zone.interactables) {
        if (item.type === 'chest' && this.openedChests.has(item.id)) continue;
        const cx = item.x + (item.w ? item.w / 2 : 0);
        const cy = item.y + (item.h ? item.h / 2 : 0);
        if (Math.hypot(x - cx, y - cy) < radius) {
          return item;
        }
      }
    }
    return null;
  }

  // Trigger Story Triggers on road / zone entry
  public checkStoryTriggers(playerX: number, playerY: number): string | null {
    for (const zone of this.zones) {
      for (const trg of zone.storyTriggers) {
        if (trg.once && this.triggeredEvents.has(trg.id)) continue;
        if (Math.hypot(playerX - trg.x, playerY - trg.y) <= trg.r) {
          this.triggeredEvents.add(trg.id);
          return trg.eventId;
        }
      }
    }
    return null;
  }

  public isDialogueActive(): boolean {
    return !!(this.activeDialogue && this.activeDialogue.active);
  }

  public isCameraPanning(): boolean {
    return !!(this.cameraPan && this.cameraPan.active);
  }

  public pullLever(leverId: string): boolean {
    if (this.pulledLevers.has(leverId)) return false;
    this.pulledLevers.add(leverId);
    return true;
  }

  public openChest(chestId: string): boolean {
    if (this.openedChests.has(chestId)) return false;
    this.openedChests.add(chestId);
    return true;
  }

  // Start story event dialogue & camera pan
  public triggerStoryEvent(
    eventId: string,
    callbacksOrHeroId?: string | {
      onArcCard?: (arc: string, title: string) => void;
      onToast?: (msg: string) => void;
      onGateUnlock?: (gateId: string) => void;
    }
  ) {
    const callbacks = (typeof callbacksOrHeroId === 'object' && callbacksOrHeroId !== null)
      ? callbacksOrHeroId
      : {};
    const eventDef = (zoneDataset.storyline.events as Record<string, StoryEventDef>)[eventId];
    if (!eventDef) return;

    if (eventDef.arcCard && callbacks.onArcCard) {
      callbacks.onArcCard(eventDef.arcCard.arc, eventDef.arcCard.title);
    }

    if (eventDef.toast && callbacks.onToast) {
      callbacks.onToast(eventDef.toast);
    }

    if (eventDef.unlocksGate) {
      this.unlockedGates.add(eventDef.unlocksGate);
      if (callbacks.onGateUnlock) callbacks.onGateUnlock(eventDef.unlocksGate);
    }

    if (eventDef.cameraPanTo) {
      this.cameraPan = {
        targetX: eventDef.cameraPanTo.x,
        targetY: eventDef.cameraPanTo.y,
        duration: eventDef.cameraPanTo.durationMs / 1000,
        timer: eventDef.cameraPanTo.durationMs / 1000,
        active: true
      };
    }

    if (eventDef.lines && eventDef.lines.length > 0) {
      this.activeDialogue = {
        eventId,
        lines: eventDef.lines,
        lineIndex: 0,
        charIndex: 0,
        active: true
      };
    }
  }

  // Advance dialogue or skip
  public advanceDialogue(): boolean {
    if (!this.activeDialogue || !this.activeDialogue.active) return false;
    this.activeDialogue.lineIndex++;
    this.activeDialogue.charIndex = 0;
    if (this.activeDialogue.lineIndex >= this.activeDialogue.lines.length) {
      if (this.activeDialogue.onComplete) this.activeDialogue.onComplete();
      this.activeDialogue.active = false;
      this.activeDialogue = null;
      return false;
    }
    return true;
  }

  public skipDialogue() {
    if (!this.activeDialogue) return;
    if (this.activeDialogue.onComplete) this.activeDialogue.onComplete();
    this.activeDialogue.active = false;
    this.activeDialogue = null;
  }

  public update(dt: number) {
    if (this.cameraPan && this.cameraPan.active) {
      this.cameraPan.timer -= dt;
      if (this.cameraPan.timer <= 0) {
        this.cameraPan.active = false;
        this.cameraPan = null;
      }
    }
    if (this.activeDialogue && this.activeDialogue.active) {
      const curLine = this.activeDialogue.lines[this.activeDialogue.lineIndex];
      if (curLine && this.activeDialogue.charIndex < curLine.text.length) {
        this.activeDialogue.charIndex = Math.min(
          curLine.text.length,
          this.activeDialogue.charIndex + Math.ceil(dt * 45)
        );
      }
    }
  }

  // =========================================================================
  // RENDER PIPELINE: ROADS, 2.5D WALLS & INTERACTABLES
  // =========================================================================

  // 1. Draw Paved Roads, Curbing & Roadside Lanterns
  public renderRoads(ctx: CanvasRenderingContext2D, time: number) {
    for (const zone of this.zones) {
      for (const road of zone.roads) {
        const style = (zoneDataset.roadStyles as any)[road.style] || zoneDataset.roadStyles.cobblestone;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Dark curb border
        ctx.strokeStyle = style.border;
        ctx.lineWidth = road.width + 16;
        ctx.beginPath();
        road.points.forEach((pt, i) => {
          if (i === 0) ctx.moveTo(pt[0], pt[1]);
          else ctx.lineTo(pt[0], pt[1]);
        });
        ctx.stroke();

        // Road Flagstone Base
        ctx.strokeStyle = style.base;
        ctx.lineWidth = road.width;
        ctx.beginPath();
        road.points.forEach((pt, i) => {
          if (i === 0) ctx.moveTo(pt[0], pt[1]);
          else ctx.lineTo(pt[0], pt[1]);
        });
        ctx.stroke();

        // Ornate Center Tread
        ctx.strokeStyle = style.pebble;
        ctx.lineWidth = Math.max(6, road.width * 0.16);
        ctx.setLineDash([20, 14]);
        ctx.beginPath();
        road.points.forEach((pt, i) => {
          if (i === 0) ctx.moveTo(pt[0], pt[1]);
          else ctx.lineTo(pt[0], pt[1]);
        });
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    // Draw Road Lanterns
    for (const l of this.roadLanterns) {
      ctx.save();
      const flicker = Math.sin(time * 6 + l.x) * 0.15 + 0.85;

      // Soft Torch Glow
      const rad = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, 46);
      rad.addColorStop(0, `rgba(251, 191, 36, ${0.45 * flicker})`);
      rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rad;
      ctx.beginPath();
      ctx.arc(l.x, l.y, 46, 0, Math.PI * 2);
      ctx.fill();

      // Wrought-iron post & brass lantern
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(l.x - 3, l.y - 12, 6, 24);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(l.x - 4, l.y - 18, 8, 8);
      ctx.strokeStyle = '#c8a45d';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(l.x - 4, l.y - 18, 8, 8);
      ctx.restore();
    }
  }

  // 2. Draw 2.5D Solid Stone Walls with Real Depth, Beveled Tops & Drop Shadows
  public renderWalls(ctx: CanvasRenderingContext2D, time: number) {
    for (const zone of this.zones) {
      for (const wall of zone.walls) {
        if (this.brokenWalls.has(wall.id)) continue;
        const style = (zoneDataset.wallStyles as any)[wall.style] || zoneDataset.wallStyles.stone_wall;
        const hPx = style.heightPx || 48;

        ctx.save();

        // Drop shadow on ground
        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.fillRect(wall.x - 8, wall.y + wall.h, wall.w + 16, 18);

        // Front face (vertical depth)
        ctx.fillStyle = style.front;
        ctx.fillRect(wall.x, wall.y + wall.h - hPx, wall.w, hPx);

        // Front stone ashlar grooves
        ctx.strokeStyle = '#0c0a09';
        ctx.lineWidth = 1.5;
        for (let y = wall.y + wall.h - hPx + 16; y < wall.y + wall.h; y += 16) {
          ctx.beginPath();
          ctx.moveTo(wall.x, y);
          ctx.lineTo(wall.x + wall.w, y);
          ctx.stroke();
        }

        // Top beveled cap
        ctx.fillStyle = style.top;
        ctx.fillRect(wall.x, wall.y, wall.w, wall.h - hPx);

        // Outer trim highlight
        ctx.strokeStyle = style.trim;
        ctx.lineWidth = 2;
        ctx.strokeRect(wall.x, wall.y, wall.w, wall.h);

        // Cracked breakable wall glowing amber fissures
        if (wall.style === 'breakable_wall') {
          const pulse = Math.sin(time * 5 + wall.x) * 0.3 + 0.7;
          ctx.strokeStyle = `rgba(245, 158, 11, ${pulse})`;
          ctx.lineWidth = 2.5;
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.moveTo(wall.x + wall.w * 0.3, wall.y + 10);
          ctx.lineTo(wall.x + wall.w * 0.5, wall.y + wall.h * 0.5);
          ctx.lineTo(wall.x + wall.w * 0.7, wall.y + wall.h - 10);
          ctx.stroke();
        }

        ctx.restore();
      }

      // Draw Gates (locked vs open)
      for (const item of zone.interactables) {
        if (item.type === 'iron_gate') {
          const isUnlocked = this.unlockedGates.has(item.id);
          const gw = item.w || 90;
          const gh = item.h || 280;

          ctx.save();
          if (!isUnlocked) {
            // Heavy vertical iron portcullis bars
            ctx.fillStyle = '#171717';
            ctx.fillRect(item.x, item.y, gw, gh);

            ctx.strokeStyle = '#c8a45d';
            ctx.lineWidth = 3;
            ctx.strokeRect(item.x, item.y, gw, gh);

            // Spiked iron bars
            ctx.strokeStyle = '#78716c';
            ctx.lineWidth = 3.5;
            for (let bx = item.x + 12; bx < item.x + gw; bx += 14) {
              ctx.beginPath();
              ctx.moveTo(bx, item.y);
              ctx.lineTo(bx, item.y + gh);
              ctx.stroke();
            }

            // Heavy padlocks & warning sigil
            ctx.fillStyle = '#f59e0b';
            ctx.font = 'bold 11px Cinzel, serif';
            ctx.textAlign = 'center';
            ctx.fillText('🔒 PORTCULLIS', item.x + gw / 2, item.y - 12);
          } else {
            // Open gate pillars on sides
            ctx.fillStyle = '#292524';
            ctx.fillRect(item.x - 12, item.y, 16, gh);
            ctx.fillRect(item.x + gw - 4, item.y, 16, gh);
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(item.x - 12, item.y, 16, gh);
            ctx.strokeRect(item.x + gw - 4, item.y, 16, gh);
          }
          ctx.restore();
        }
      }
    }
  }

  // 3. Draw Interactables (Chests, Levers, Lore Tablets, NPCs)
  public renderInteractables(ctx: CanvasRenderingContext2D, time: number) {
    for (const zone of this.zones) {
      for (const item of zone.interactables) {
        ctx.save();
        if (item.type === 'chest') {
          const opened = this.openedChests.has(item.id);
          ctx.fillStyle = opened ? '#3f3f46' : '#854d0e';
          ctx.strokeStyle = opened ? '#71717a' : '#facc15';
          ctx.lineWidth = 2.5;
          ctx.fillRect(item.x - 20, item.y - 14, 40, 28);
          ctx.strokeRect(item.x - 20, item.y - 14, 40, 28);

          if (!opened) {
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(item.x - 5, item.y - 4, 10, 8);
            ctx.font = 'bold 11px Cinzel, serif';
            ctx.fillStyle = '#facc15';
            ctx.textAlign = 'center';
            ctx.fillText('👑 RELIC CHEST', item.x, item.y - 20);
          }
        } else if (item.type === 'lever') {
          const pulled = this.pulledLevers.has(item.id);
          ctx.fillStyle = '#1c1917';
          ctx.fillRect(item.x - 14, item.y - 10, 28, 20);
          ctx.strokeStyle = '#c8a45d';
          ctx.lineWidth = 2;
          ctx.strokeRect(item.x - 14, item.y - 10, 28, 20);

          ctx.strokeStyle = pulled ? '#22c55e' : '#ef4444';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(item.x, item.y);
          ctx.lineTo(item.x + (pulled ? 12 : -12), item.y - 18);
          ctx.stroke();

          ctx.fillStyle = '#f59e0b';
          ctx.font = 'bold 10px Cinzel, serif';
          ctx.textAlign = 'center';
          ctx.fillText(pulled ? '✓ PULLED' : '[F] LEVER', item.x, item.y - 24);
        } else if (item.type === 'lore_tablet') {
          ctx.fillStyle = '#1c1917';
          ctx.strokeStyle = '#c8a45d';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(item.x - 16, item.y - 24, 32, 48, 8);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#facc15';
          ctx.font = 'bold 11px Cinzel, serif';
          ctx.textAlign = 'center';
          ctx.fillText('📜 TABLET', item.x, item.y - 30);
        } else if (item.type === 'npc') {
          // NPC character halo
          const bob = Math.sin(time * 3) * 3;
          ctx.fillStyle = 'rgba(200, 164, 93, 0.2)';
          ctx.beginPath();
          ctx.arc(item.x, item.y + bob, 22, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#c8a45d';
          ctx.font = 'bold 12px Cinzel, serif';
          ctx.textAlign = 'center';
          ctx.fillText(`✦ ${item.name || 'NPC'}`, item.x, item.y - 26);
        }
        ctx.restore();
      }
    }
  }

  // 4. Render Gothic Bottom-Screen Story Dialogue Box
  public renderDialogueOverlay(ctx: CanvasRenderingContext2D, w: number, h: number) {
    if (!this.activeDialogue || !this.activeDialogue.active) return;
    const line = this.activeDialogue.lines[this.activeDialogue.lineIndex];
    if (!line) return;

    ctx.save();
    const boxW = Math.min(840, w - 40);
    const boxH = 140;
    const boxX = (w - boxW) / 2;
    const boxY = h - boxH - 24;

    // Obsidian Panel with Antique Gold Border
    ctx.fillStyle = 'rgba(10, 8, 7, 0.94)';
    ctx.strokeStyle = '#c8a45d';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#000000';
    ctx.shadowBlur = 18;
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    // Speaker Name & Role Pill
    ctx.fillStyle = '#c8a45d';
    ctx.font = 'bold 14px Cinzel, serif';
    ctx.textAlign = 'left';
    ctx.fillText(line.speaker.toUpperCase(), boxX + 22, boxY + 28);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px Inter, sans-serif';
    ctx.fillText(`• ${line.role}`, boxX + 30 + ctx.measureText(line.speaker.toUpperCase()).width, boxY + 28);

    // Typewriter Text
    const fullText = line.text;
    const visibleText = fullText.slice(0, this.activeDialogue.charIndex);
    ctx.fillStyle = '#e5dcc5';
    ctx.font = '13.5px Inter, sans-serif';

    // Simple Word Wrap
    const words = visibleText.split(' ');
    let lineStr = '';
    let curY = boxY + 54;
    for (const wd of words) {
      const testLine = lineStr + wd + ' ';
      if (ctx.measureText(testLine).width > boxW - 50) {
        ctx.fillText(lineStr, boxX + 22, curY);
        lineStr = wd + ' ';
        curY += 22;
      } else {
        lineStr = testLine;
      }
    }
    ctx.fillText(lineStr, boxX + 22, curY);

    // Advance Prompt Pill
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 11px Cinzel, serif';
    ctx.textAlign = 'right';
    const isLast = this.activeDialogue.lineIndex >= this.activeDialogue.lines.length - 1;
    ctx.fillText(isLast ? '[SPACE / CLICK] FINISH ▸' : '[SPACE / CLICK] NEXT ▸', boxX + boxW - 20, boxY + boxH - 14);

    ctx.restore();
  }
}
