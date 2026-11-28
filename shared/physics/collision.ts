// ============================================================================
// AETHERIA: SHATTERED SPIRE — SHARED DETERMINISTIC PHYSICS & COLLISION
// ============================================================================
// Shared between Authoritative Server (20Hz) and Client Prediction (60Hz)

import { WallRect } from '../types/world';

export interface CollisionCircle {
  x: number;
  y: number;
  radius: number;
}

export interface CollisionResult {
  x: number;
  y: number;
  collided: boolean;
  normalX: number;
  normalY: number;
}

export class CollisionSystem {
  /**
   * Deterministic Circle-vs-AABB Wall Sliding Resolution.
   * Resolves X and Y independently to allow smooth sliding along walls and diagonals.
   */
  public static resolveCircleVsWalls(
    x: number,
    y: number,
    radius: number,
    walls: WallRect[]
  ): CollisionResult {
    let resolvedX = x;
    let resolvedY = y;
    let collided = false;
    let normX = 0;
    let normY = 0;

    for (const wall of walls) {
      if (wall.broken) continue;

      const minX = wall.x;
      const maxX = wall.x + wall.w;
      const minY = wall.y;
      const maxY = wall.y + wall.h;

      // --- Resolve X Axis ---
      const nearestX1 = Math.max(minX, Math.min(resolvedX, maxX));
      const nearestY1 = Math.max(minY, Math.min(y, maxY));
      const dx1 = resolvedX - nearestX1;
      const dy1 = y - nearestY1;
      const dist1 = Math.hypot(dx1, dy1);

      if (dist1 < radius) {
        collided = true;
        if (dist1 > 0.0001) {
          const push = radius - dist1;
          const nx = dx1 / dist1;
          resolvedX += nx * push;
          normX = nx;
        } else {
          // Inside wall, push out along nearest boundary
          const dLeft = Math.abs(resolvedX - minX);
          const dRight = Math.abs(resolvedX - maxX);
          resolvedX = dLeft < dRight ? minX - radius : maxX + radius;
          normX = dLeft < dRight ? -1 : 1;
        }
      }

      // --- Resolve Y Axis (Enables seamless wall-sliding) ---
      const nearestX2 = Math.max(minX, Math.min(resolvedX, maxX));
      const nearestY2 = Math.max(minY, Math.min(resolvedY, maxY));
      const dx2 = resolvedX - nearestX2;
      const dy2 = resolvedY - nearestY2;
      const dist2 = Math.hypot(dx2, dy2);

      if (dist2 < radius) {
        collided = true;
        if (dist2 > 0.0001) {
          const push = radius - dist2;
          const ny = dy2 / dist2;
          resolvedY += ny * push;
          normY = ny;
        } else {
          const dTop = Math.abs(resolvedY - minY);
          const dBot = Math.abs(resolvedY - maxY);
          resolvedY = dTop < dBot ? minY - radius : maxY + radius;
          normY = dTop < dBot ? -1 : 1;
        }
      }
    }

    return {
      x: resolvedX,
      y: resolvedY,
      collided,
      normalX: normX,
      normalY: normY
    };
  }

  /**
   * Ray vs AABB intersection test for arrows, spells, and line-of-sight checks.
   */
  public static raycastVsWalls(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    walls: WallRect[]
  ): { hit: boolean; hitX: number; hitY: number; wallId?: string } {
    let closestDist = Infinity;
    let hitX = x2;
    let hitY = y2;
    let hitWallId: string | undefined;

    const dx = x2 - x1;
    const dy = y2 - y1;
    const totalDist = Math.hypot(dx, dy);
    if (totalDist < 0.0001) return { hit: false, hitX, hitY };

    for (const wall of walls) {
      if (wall.broken) continue;

      // Standard slab ray-AABB test
      const minX = wall.x;
      const maxX = wall.x + wall.w;
      const minY = wall.y;
      const maxY = wall.y + wall.h;

      let tmin = 0;
      let tmax = 1;

      // X slab
      if (Math.abs(dx) > 0.00001) {
        let t1 = (minX - x1) / dx;
        let t2 = (maxX - x1) / dx;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      } else if (x1 < minX || x1 > maxX) {
        continue;
      }

      // Y slab
      if (Math.abs(dy) > 0.00001) {
        let t1 = (minY - y1) / dy;
        let t2 = (maxY - y1) / dy;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      } else if (y1 < minY || y1 > maxY) {
        continue;
      }

      if (tmin >= 0 && tmin < 1) {
        const curDist = tmin * totalDist;
        if (curDist < closestDist) {
          closestDist = curDist;
          hitX = x1 + dx * tmin;
          hitY = y1 + dy * tmin;
          hitWallId = wall.id;
        }
      }
    }

    return {
      hit: closestDist < Infinity,
      hitX,
      hitY,
      wallId: hitWallId
    };
  }

  /**
   * Fast proximity check
   */
  public static distance(x1: number, y1: number, x2: number, y2: number): number {
    return Math.hypot(x2 - x1, y2 - y1);
  }
}
