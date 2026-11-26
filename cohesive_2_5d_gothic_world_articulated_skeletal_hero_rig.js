/**
 * ============================================================================
 * AETHERIA: SHATTERED SPIRE — COHESIVE 2.5D WORLD & ARTICULATED HERO RIG
 * ============================================================================
 * PERMANENTLY FIXES:
 *  1. Removes all misaligned sprite-sheet wall/floor collage glitches, corner
 *     brackets, and random floating bush/mushroom stickers.
 *  2. Replaces the bouncing static JPG hero cutout with a true multi-jointed
 *     2.5D Articulated Skeletal Rig:
 *       - Independent stepping legs, knees & armored boots synced to speed
 *       - 5-node Verlet physics-simulated flowing cape / scarf
 *       - Independent aiming/swinging arms & glowing signature weapons
 *       - Directional torso lean, breathing, footstep dust & torch rim-light
 *       - Removes the permanent yellow circle around the hero
 * ============================================================================
 */

/* ============================================================================
   1. CURATED DARK-FANTASY REALM PALETTES (Cohesive, Zero Collage Clutter)
   ============================================================================ */
export const COHESIVE_REALM_STYLES = {
  verdant_reach: {
    name: 'Verdant Reach',
    groundBase: '#182118', stoneLight: '#243022', stoneDark: '#141c14',
    mortar: '#0b100b', moss: '#2e4529', puddle: 'rgba(28, 46, 44, 0.45)',
    wallTop: '#333b32', wallFace: '#1e241e', wallTrim: '#4b5748',
    roadBase: '#332c25', roadStone: '#40382f', roadCurb: '#14110e',
    ambient: 'rgba(6, 10, 8, 0.36)', torchGlow: 'rgba(245, 175, 75, 0.28)',
    weather: 'petals'
  },
  whispering_canopy: {
    name: 'Whispering Canopy',
    groundBase: '#121121', stoneLight: '#1c1a30', stoneDark: '#0e0d1a',
    mortar: '#07060f', moss: '#2f244f', puddle: 'rgba(42, 32, 74, 0.48)',
    wallTop: '#2a2640', wallFace: '#171426', wallTrim: '#483f6e',
    roadBase: '#231e33', roadStone: '#2e2742', roadCurb: '#0d0a17',
    ambient: 'rgba(7, 5, 18, 0.48)', torchGlow: 'rgba(135, 175, 255, 0.28)',
    weather: 'spores'
  },
  cinderfall_wastes: {
    name: 'Cinderfall Wastes',
    groundBase: '#1c110e', stoneLight: '#291914', stoneDark: '#140c09',
    mortar: '#0a0504', moss: '#6e2810', puddle: 'rgba(215, 72, 22, 0.32)',
    wallTop: '#3b241d', wallFace: '#21130f', wallTrim: '#5c3629',
    roadBase: '#2b1e19', roadStone: '#382721', roadCurb: '#120a08',
    ambient: 'rgba(14, 5, 3, 0.40)', torchGlow: 'rgba(255, 115, 40, 0.34)',
    weather: 'embers'
  },
  sunken_sanctum: {
    name: 'Sunken Sanctum',
    groundBase: '#0e1b22', stoneLight: '#162933', stoneDark: '#0a141a',
    mortar: '#050b0e', moss: '#214852', puddle: 'rgba(45, 128, 152, 0.38)',
    wallTop: '#243c47', wallFace: '#132229', wallTrim: '#3b5d6b',
    roadBase: '#1c2c33', roadStone: '#253942', roadCurb: '#081014',
    ambient: 'rgba(4, 12, 18, 0.44)', torchGlow: 'rgba(90, 200, 220, 0.28)',
    weather: 'bubbles'
  },
  frostpeak_citadel: {
    name: 'Frostpeak Citadel',
    groundBase: '#151f2b', stoneLight: '#202e3e', stoneDark: '#101821',
    mortar: '#080c12', moss: '#4e6880', puddle: 'rgba(140, 195, 235, 0.32)',
    wallTop: '#36485c', wallFace: '#1d2936', wallTrim: '#637d99',
    roadBase: '#273340', roadStone: '#324152', roadCurb: '#0d141c',
    ambient: 'rgba(7, 13, 22, 0.38)', torchGlow: 'rgba(180, 225, 255, 0.26)',
    weather: 'snow'
  },
  clockwork_gearhart: {
    name: 'Clockwork Gearhart',
    groundBase: '#1f1810', stoneLight: '#2e2418', stoneDark: '#16110b',
    mortar: '#0b0805', moss: '#694e26', puddle: 'rgba(185, 135, 55, 0.24)',
    wallTop: '#453523', wallFace: '#261d13', wallTrim: '#785c38',
    roadBase: '#33281c', roadStone: '#403223', roadCurb: '#140f0a',
    ambient: 'rgba(14, 9, 5, 0.40)', torchGlow: 'rgba(240, 185, 85, 0.32)',
    weather: 'embers'
  },
  aether_spire: {
    name: 'The Aether Spire',
    groundBase: '#15101f', stoneLight: '#211930', stoneDark: '#0f0b17',
    mortar: '#07050b', moss: '#5c4b2c', puddle: 'rgba(215, 180, 95, 0.22)',
    wallTop: '#382c4d', wallFace: '#1e172b', wallTrim: '#cfa95e',
    roadBase: '#281f38', roadStone: '#342847', roadCurb: '#0e0a14',
    ambient: 'rgba(8, 5, 16, 0.34)', torchGlow: 'rgba(242, 217, 157, 0.32)',
    weather: 'gold_dust'
  }
};

/* ============================================================================
   2. COHESIVE 2.5D GOTHIC WORLD RENDERER (Zero Collage Glitches / Stickers)
   ============================================================================ */
export class CohesiveGothicWorldRenderer {
  constructor() {
    this.chunkSize = 512;
    this.chunkCache = new Map();
    this.maxChunks = 20;
  }

  clearCache() {
    this.chunkCache.clear();
  }

  hash(x, y, seed = 1337) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  /**
   * Bakes clean, weathered gothic stone flagstones (staggered ashlar masonry,
   * bevel highlights, hairline cracks, subtle puddles) with ZERO ugly green
   * ovals or pasted sheet borders.
   */
  getGroundChunk(realmId, cx, cy) {
    const key = `${realmId}_${cx}_${cy}`;
    if (this.chunkCache.has(key)) return this.chunkCache.get(key);

    const pal = COHESIVE_REALM_STYLES[realmId] || COHESIVE_REALM_STYLES.verdant_reach;
    const off = document.createElement('canvas');
    off.width = this.chunkSize;
    off.height = this.chunkSize;
    const g = off.getContext('2d');

    g.fillStyle = pal.mortar;
    g.fillRect(0, 0, this.chunkSize, this.chunkSize);

    const tileH = 64;
    const rows = this.chunkSize / tileH;

    for (let r = 0; r < rows; r++) {
      const worldRow = cy * rows + r;
      const stagger = (worldRow & 1) ? 32 : 0;
      const py = r * tileH;

      for (let c = -1; c <= this.chunkSize / 64; c++) {
        const worldCol = cx * 8 + c;
        const h1 = this.hash(worldCol, worldRow, 11);
        const h2 = this.hash(worldCol, worldRow, 29);
        const h3 = this.hash(worldCol, worldRow, 53);

        const px = c * 64 + stagger;
        const w = 62;
        const h = 62;

        // Subtle stone tone variation
        g.fillStyle = h1 > 0.55 ? pal.stoneLight : (h1 < 0.25 ? pal.stoneDark : pal.groundBase);
        g.fillRect(px + 1, py + 1, w, h);

        // Top-left stone bevel & bottom-right shadow
        g.fillStyle = 'rgba(255, 248, 232, 0.045)';
        g.fillRect(px + 1, py + 1, w, 2);
        g.fillRect(px + 1, py + 1, 2, h);
        g.fillStyle = 'rgba(0, 0, 0, 0.34)';
        g.fillRect(px + 1, py + h - 1, w, 2);
        g.fillRect(px + w - 1, py + 1, 2, h);

        // Micro stone grain speckles
        g.fillStyle = 'rgba(0, 0, 0, 0.16)';
        for (let s = 0; s < 3; s++) {
          const sx = px + 6 + this.hash(worldCol * 7 + s, worldRow, 71) * 48;
          const sy = py + 6 + this.hash(worldCol, worldRow * 7 + s, 97) * 48;
          g.fillRect(sx, sy, 3, 2);
        }

        // Hairline weathered fracture on 22% of stones
        if (h2 < 0.22) {
          g.strokeStyle = pal.mortar;
          g.lineWidth = 1.2;
          g.beginPath();
          g.moveTo(px + 10 + h1 * 18, py + 4);
          g.lineTo(px + 22 + h3 * 22, py + 31);
          g.lineTo(px + 14 + h2 * 30, py + 58);
          g.stroke();
        }

        // Subtle seam moss creeping ONLY along mortar edges (no big ovals!)
        if (h3 > 0.78) {
          g.fillStyle = pal.moss;
          g.globalAlpha = 0.42;
          g.fillRect(px + 2, py + 2, 16 + h1 * 18, 4);
          g.fillRect(px + 2, py + 2, 4, 12 + h2 * 14);
          g.globalAlpha = 1;
        }

        // Occasional rain-slicked puddle shimmer
        if (h2 > 0.93) {
          g.fillStyle = pal.puddle;
          g.beginPath();
          g.ellipse(px + 32, py + 34, 18, 9, 0.2, 0, Math.PI * 2);
          g.fill();
        }
      }
    }

    if (this.chunkCache.size >= this.maxChunks) {
      this.chunkCache.delete(this.chunkCache.keys().next().value);
    }
    this.chunkCache.set(key, off);
    return off;
  }

  /**
   * Draws clean, architectural 2.5D stone rampart walls with brick courses,
   * top bevels, and grounded cast shadows — ZERO tiled sprite-sheet borders!
   */
  drawWalls(ctx, walls, realmId, camX, camY, viewW, viewH) {
    const pal = COHESIVE_REALM_STYLES[realmId] || COHESIVE_REALM_STYLES.verdant_reach;
    const wallLift = 28;

    for (const wl of walls) {
      if (wl.breakable && wl.hp <= 0) continue;
      if (wl.x + wl.w < camX - 60 || wl.x > camX + viewW + 60 || wl.y + wl.h < camY - 60 || wl.y > camY + viewH + 60) {
        continue;
      }

      // 1. Grounded cast shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
      ctx.fillRect(wl.x + 10, wl.y + 12, wl.w, wl.h);

      // 2. Front vertical stone masonry face
      ctx.fillStyle = wl.breakable ? '#36261d' : pal.wallFace;
      ctx.fillRect(wl.x, wl.y, wl.w, wl.h);

      // Horizontal masonry courses on front face
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.lineWidth = 1.5;
      for (let by = wl.y + 16; by < wl.y + wl.h; by += 18) {
        ctx.beginPath();
        ctx.moveTo(wl.x, by);
        ctx.lineTo(wl.x + wl.w, by);
        ctx.stroke();
      }

      // 3. Raised 2.5D stone parapet top cap
      ctx.fillStyle = wl.breakable ? '#4f3829' : pal.wallTop;
      ctx.fillRect(wl.x, wl.y - wallLift, wl.w, wl.h);

      // Stone block divisions along parapet top
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.lineWidth = 1.5;
      for (let bx = wl.x + 48; bx < wl.x + wl.w; bx += 48) {
        ctx.beginPath();
        ctx.moveTo(bx, wl.y - wallLift);
        ctx.lineTo(bx, wl.y - wallLift + wl.h);
        ctx.stroke();
      }

      // Beveled rim highlight & crisp dark outline
      ctx.fillStyle = 'rgba(255, 245, 225, 0.08)';
      ctx.fillRect(wl.x, wl.y - wallLift, wl.w, 3);
      ctx.strokeStyle = '#070605';
      ctx.lineWidth = 2;
      ctx.strokeRect(wl.x, wl.y - wallLift, wl.w, wl.h);

      // Glowing amber hairline cracks for secret breakable walls
      if (wl.breakable) {
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(wl.x + wl.w * 0.28, wl.y - wallLift + 8);
        ctx.lineTo(wl.x + wl.w * 0.52, wl.y - wallLift + wl.h * 0.48);
        ctx.lineTo(wl.x + wl.w * 0.38, wl.y - wallLift + wl.h * 0.92);
        ctx.stroke();
      }
    }
  }

  /**
   * Draws clean, bordered cobblestone causeways with stone curbing and
   * warm flickering wrought-iron lanterns (no awkward rounded end-caps).
   */
  drawRoadsAndLanterns(ctx, roads, realmId, time) {
    const pal = COHESIVE_REALM_STYLES[realmId] || COHESIVE_REALM_STYLES.verdant_reach;
    const lanterns = [];

    for (const rd of roads) {
      if (!rd.pts || rd.pts.length < 2) continue;
      ctx.save();
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'miter';

      // Dark stone curb
      ctx.strokeStyle = pal.roadCurb;
      ctx.lineWidth = rd.w + 18;
      ctx.beginPath();
      rd.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();

      // Main weathered stone bed
      ctx.strokeStyle = pal.roadBase;
      ctx.lineWidth = rd.w;
      ctx.beginPath();
      rd.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();

      // Subtle center paving seams
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.lineWidth = 2;
      ctx.setLineDash([26, 14]);
      ctx.beginPath();
      rd.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Place clean wrought-iron lanterns evenly along the road
      for (let i = 0; i < rd.pts.length - 1; i++) {
        const [x1, y1] = rd.pts[i];
        const [x2, y2] = rd.pts[i + 1];
        const len = Math.hypot(x2 - x1, y2 - y1);
        const count = Math.max(1, Math.floor(len / 420));
        for (let s = 1; s < count; s++) {
          const t = s / count;
          const lx = x1 + (x2 - x1) * t;
          const ly = y1 + (y2 - y1) * t - rd.w * 0.56;
          lanterns.push({ x: lx, y: ly });

          // Cast shadow + iron post + glowing flame
          ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
          ctx.beginPath();
          ctx.ellipse(lx, ly + 4, 10, 4, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#1c1815';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(lx, ly + 2);
          ctx.lineTo(lx, ly - 32);
          ctx.quadraticCurveTo(lx, ly - 40, lx + 10, ly - 36);
          ctx.stroke();

          const flick = 0.85 + Math.sin(time * 9 + lx) * 0.15;
          ctx.fillStyle = `rgba(250, 204, 105, ${flick})`;
          ctx.fillRect(lx + 6, ly - 34, 7, 10);
        }
      }
    }
    return lanterns;
  }
}

/* ============================================================================
   3. TRUE ARTICULATED 2.5D SKELETAL HERO RIG (Real Walking, Flowing Cape!)
   ============================================================================ */
const HERO_RIG_SPECS = {
  kaelen:  { coat: '#16213b', armor: '#64748b', cape: '#1c2b4d', accent: '#00f0ff', hair: '#0f172a', skin: '#e8d4c2', scale: 1.0,  weapon: 'twin_cyan' },
  sylphie: { coat: '#1b4732', armor: '#d6e3d8', cape: '#133826', accent: '#cfa95e', hair: '#e6c886', skin: '#f0dfd0', scale: 0.96, weapon: 'bow' },
  bram:    { coat: '#3d2415', armor: '#804c26', cape: '#521b14', accent: '#cfa95e', hair: '#2e1d12', skin: '#d8b498', scale: 1.15, weapon: 'shield_sword' },
  vespera: { coat: '#3a155e', armor: '#1e1b4b', cape: '#2a0f45', accent: '#f2d99d', hair: '#a78bfa', skin: '#efe2d8', scale: 0.98, weapon: 'grimoire' },
  tinker:  { coat: '#8a3a14', armor: '#473d35', cape: '#57240d', accent: '#84cc16', hair: '#7c2d12', skin: '#ead0bc', scale: 0.94, weapon: 'crossbow' },
  nyx:     { coat: '#121216', armor: '#202028', cape: '#991b1b', accent: '#ef4444', hair: '#09090b', skin: '#ebd8cc', scale: 0.96, weapon: 'twin_kunai' }
};

export class ArticulatedHeroRig {
  constructor() {
    // playerId -> { walkCycle, capeNodes: [{x,y}, ...], dustTimer }
    this.rigStates = new Map();
  }

  getState(p) {
    const id = p.id || 'local';
    if (!this.rigStates.has(id)) {
      const nodes = [];
      for (let i = 0; i < 5; i++) nodes.push({ x: p.x, y: p.y - 28 + i * 7 });
      this.rigStates.set(id, { walkCycle: 0, capeNodes: nodes, dustTimer: 0 });
    }
    return this.rigStates.get(id);
  }

  /**
   * Call once per frame before drawing to step cape Verlet physics & walk phase
   */
  update(p, dt, time, spawnDustFn = null) {
    const st = this.getState(p);
    const speed = Math.hypot(p.vx || 0, p.vy || 0);
    const isMoving = speed > 12;

    if (isMoving) {
      st.walkCycle += dt * Math.min(18, 7 + speed * 0.032);
      st.dustTimer -= dt;
      if (st.dustTimer <= 0 && typeof spawnDustFn === 'function') {
        st.dustTimer = 0.18;
        spawnDustFn(p.x, p.y + 8, 'rgba(185, 175, 155, 0.35)');
      }
    } else {
      // Smoothly settle legs back to neutral stance
      st.walkCycle *= Math.pow(0.08, dt);
    }

    // 5-Node Verlet Flowing Cape / Scarf Chain anchored at Hero's shoulders
    const facingDir = Math.cos(p.angle || 0) < 0 ? -1 : 1;
    const anchorX = p.x - facingDir * 4;
    const anchorY = p.y - 34;
    const nodes = st.capeNodes;

    nodes[0].x = anchorX;
    nodes[0].y = anchorY;

    const windX = -facingDir * (isMoving ? 28 : 8) + Math.sin(time * 4.5 + p.x * 0.01) * 10;
    const gravityY = 38;
    const segLen = 7.5;

    for (let i = 1; i < nodes.length; i++) {
      // Snap if hero teleported/warped far
      if (Math.hypot(nodes[i].x - anchorX, nodes[i].y - anchorY) > 120) {
        nodes[i].x = anchorX - facingDir * i * 4;
        nodes[i].y = anchorY + i * segLen;
      }
      nodes[i].x += (windX - (p.vx || 0) * 0.14) * dt;
      nodes[i].y += gravityY * dt;

      // Distance constraint to previous node
      const prev = nodes[i - 1];
      const dx = nodes[i].x - prev.x;
      const dy = nodes[i].y - prev.y;
      const d = Math.hypot(dx, dy) || 1;
      nodes[i].x = prev.x + (dx / d) * segLen;
      nodes[i].y = prev.y + (dy / d) * segLen;
    }
  }

  /**
   * Renders a genuinely animated, multi-jointed 2.5D hero (NO static JPG,
   * NO permanent yellow ring!) with stepping legs, knee bend, flowing cape,
   * torso lean, and independent aiming/swinging weapons.
   */
  draw(ctx, p, time) {
    if (!p || p.dead) return;
    const heroId = (p.heroId || 'kaelen').toLowerCase();
    const sp = HERO_RIG_SPECS[heroId] || HERO_RIG_SPECS.kaelen;
    const st = this.getState(p);

    const speed = Math.hypot(p.vx || 0, p.vy || 0);
    const isMoving = speed > 12;
    const facingLeft = Math.cos(p.angle || 0) < 0;
    const dir = facingLeft ? -1 : 1;

    const cycle = st.walkCycle;
    const strideA = isMoving ? Math.sin(cycle) : 0;
    const strideB = isMoving ? Math.sin(cycle + Math.PI) : 0;
    const liftA = isMoving ? Math.max(0, -Math.cos(cycle)) * 6 : 0;
    const liftB = isMoving ? Math.max(0, -Math.cos(cycle + Math.PI)) * 6 : 0;
    const bodyBob = isMoving ? Math.abs(Math.sin(cycle)) * -3.5 : Math.sin(time * 3.0) * 1.2;
    const bodyLean = isMoving ? 0.11 : 0;

    const swing = p.swingAnim || 0;
    const swingProg = swing > 0 ? (1 - swing / 0.22) : 0;

    // 1. Soft Grounded Contact Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.56)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 8, 18 * sp.scale, 7 * sp.scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Active Parry / Shield Aura ONLY when actually active (NO permanent yellow ring!)
    if (p.parryTimer > 0 || p.shield > 0) {
      ctx.strokeStyle = p.parryTimer > 0 ? '#ffffff' : 'rgba(207, 169, 94, 0.7)';
      ctx.lineWidth = p.parryTimer > 0 ? 3.5 : 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 24, 30, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 3. Draw Physics-Simulated Flowing Cape / Scarf Behind Hero (World Space)
    const nodes = st.capeNodes;
    ctx.save();
    ctx.fillStyle = sp.cape;
    ctx.strokeStyle = '#070605';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(nodes[0].x - 5, nodes[0].y);
    for (let i = 1; i < nodes.length; i++) ctx.lineTo(nodes[i].x - (5 + i * 2.2), nodes[i].y);
    for (let i = nodes.length - 1; i >= 1; i--) ctx.lineTo(nodes[i].x + (5 + i * 2.2), nodes[i].y);
    ctx.lineTo(nodes[0].x + 5, nodes[0].y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 4. Articulated Character Body (Anchored at Hip/Feet)
    ctx.save();
    ctx.translate(p.x, p.y + bodyBob);
    ctx.scale(dir * sp.scale, sp.scale);

    // --- BACK LEG (Thigh + Knee + Armored Boot) ---
    this.drawLeg(ctx, -3, -16, strideB * 10, liftB, '#11141c', '#090a0f');

    // --- BACK ARM & OFFHAND WEAPON ---
    this.drawBackWeapon(ctx, sp, strideA, swingProg, time);

    // --- FRONT LEG (Thigh + Knee + Armored Boot) ---
    this.drawLeg(ctx, 3, -16, strideA * 10, liftA, '#1e2433', '#0f121a');

    // --- TORSO & LAYERED ARMOR (Leans forward naturally when running!) ---
    ctx.save();
    ctx.translate(0, -16);
    ctx.rotate(bodyLean + (swing > 0 ? Math.sin(swingProg * Math.PI) * 0.22 : 0));

    // Coat / Tunic Body
    ctx.fillStyle = sp.coat;
    ctx.strokeStyle = '#070605';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, -24);
    ctx.lineTo(9, -24);
    ctx.lineTo(11, 2);
    ctx.lineTo(-11, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Armored Chestplate + Rim Highlight
    ctx.fillStyle = sp.armor;
    ctx.fillRect(-7, -22, 14, 13);
    ctx.fillStyle = sp.accent;
    ctx.fillRect(-1.5, -22, 3, 20); // Center tabard trim

    // Shoulder Pauldron
    ctx.fillStyle = sp.armor;
    ctx.beginPath();
    ctx.ellipse(-6, -22, 6, 4.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // --- HEAD, FACE & HAIR / HOOD ---
    ctx.fillStyle = sp.skin;
    ctx.beginPath();
    ctx.ellipse(1, -33, 6.8, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing Eye
    ctx.fillStyle = sp.accent;
    ctx.fillRect(3.5, -34, 2.8, 2);

    // Styled Hair / Hood / Helm
    ctx.fillStyle = sp.hair;
    if (heroId === 'vespera') {
      ctx.fillStyle = '#3a155e';
      ctx.beginPath();
      ctx.moveTo(-7, -26); ctx.lineTo(-7, -42); ctx.lineTo(8, -42); ctx.lineTo(7, -29);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (heroId === 'bram') {
      ctx.fillStyle = '#804c26';
      ctx.fillRect(-7, -42, 15, 9);
      ctx.strokeRect(-7, -42, 15, 9);
      ctx.fillStyle = '#cfa95e';
      ctx.fillRect(-1, -44, 4, 11);
    } else {
      ctx.beginPath();
      ctx.moveTo(-7, -33); ctx.lineTo(-9, -41); ctx.lineTo(-1, -43); ctx.lineTo(6, -42); ctx.lineTo(9, -36); ctx.lineTo(5, -35);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      if (heroId === 'nyx') {
        ctx.fillStyle = '#18181b';
        ctx.fillRect(-4, -31, 11, 4.5);
      }
    }

    // --- FRONT ARM & PRIMARY WEAPON (Swings & aims cleanly!) ---
    this.drawFrontWeapon(ctx, sp, strideB, swing, swingProg, time);

    ctx.restore(); // end torso
    ctx.restore(); // end hero

    // 5. Tapered Elemental Slash Arc During Active Strike
    if (swing > 0) {
      const alpha = Math.min(1, swing / 0.22);
      ctx.save();
      ctx.translate(p.x, p.y - 24);
      ctx.lineCap = 'round';
      ctx.strokeStyle = sp.accent;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = 12 * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, 56, p.angle - 1.05, p.angle + 1.05);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4 * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, 60, p.angle - 0.85, p.angle + 0.95);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Clean Gothic Nameplate
    ctx.font = '700 12px Cinzel, serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(p.name || 'Hero', p.x, p.y - 64 * sp.scale);
  }

  drawLeg(ctx, hipX, hipY, stepX, liftY, thighCol, bootCol) {
    const kneeX = hipX + stepX * 0.55 + 2;
    const kneeY = hipY + 9 - liftY * 0.4;
    const footX = hipX + stepX;
    const footY = hipY + 18 - liftY;

    ctx.lineCap = 'round';
    ctx.strokeStyle = '#070605';
    ctx.lineWidth = 7.5;
    ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(kneeX, kneeY); ctx.lineTo(footX, footY); ctx.stroke();

    ctx.strokeStyle = thighCol;
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(kneeX, kneeY); ctx.stroke();

    ctx.strokeStyle = bootCol;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(kneeX, kneeY); ctx.lineTo(footX, footY); ctx.stroke();

    // Boot toe
    ctx.fillStyle = bootCol;
    ctx.fillRect(footX - 2, footY - 2, 7, 4);
  }

  drawBackWeapon(ctx, sp, stride, swingProg, time) {
    ctx.save();
    ctx.translate(-8, -32);
    ctx.rotate(-0.4 + stride * 0.25);
    if (sp.weapon === 'twin_cyan') {
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(-22, 16); ctx.stroke();
    } else if (sp.weapon === 'twin_kunai') {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(-16, 12); ctx.stroke();
    } else if (sp.weapon === 'crossbow') {
      // Orbiting Bit-1 Drone
      ctx.fillStyle = '#84cc16';
      ctx.beginPath(); ctx.arc(-14, -12 + Math.sin(time * 4) * 4, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  drawFrontWeapon(ctx, sp, stride, swing, swingProg, time) {
    ctx.save();
    ctx.translate(6, -16);
    const armRot = swing > 0 ? (-1.2 + swingProg * 2.5) : (0.15 + stride * 0.25);
    ctx.rotate(armRot);

    // Forearm sleeve
    ctx.strokeStyle = sp.coat;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, 4); ctx.stroke();

    if (sp.weapon === 'twin_cyan') {
      // Ornate Gold-Hilted Cyan Spatial Blade
      ctx.fillStyle = '#cfa95e'; ctx.fillRect(9, -1, 3, 10);
      ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(12, 4); ctx.lineTo(44, -6); ctx.stroke();
      ctx.strokeStyle = '#e0ffff'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(13, 4); ctx.lineTo(42, -5); ctx.stroke();
    } else if (sp.weapon === 'shield_sword') {
      // Massive Hexagonal Aegis Tower Shield
      ctx.fillStyle = '#472c18'; ctx.strokeStyle = '#cfa95e'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(6, -16); ctx.lineTo(18, -12); ctx.lineTo(18, 16); ctx.lineTo(12, 22); ctx.lineTo(6, 16);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (sp.weapon === 'bow') {
      ctx.strokeStyle = '#cfa95e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(10, 2, 16, -1.1, 1.1); ctx.stroke();
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(18, -12); ctx.lineTo(18, 16); ctx.stroke();
    } else if (sp.weapon === 'grimoire') {
      ctx.fillStyle = '#f4ebd4'; ctx.strokeStyle = '#cfa95e'; ctx.lineWidth = 1.8;
      ctx.fillRect(14, -4 + Math.sin(time * 5) * 3, 10, 12);
      ctx.strokeRect(14, -4 + Math.sin(time * 5) * 3, 10, 12);
    } else if (sp.weapon === 'crossbow') {
      ctx.fillStyle = '#78350f'; ctx.fillRect(8, 1, 16, 4);
      ctx.strokeStyle = '#84cc16'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(20, -8); ctx.lineTo(20, 12); ctx.stroke();
    } else if (sp.weapon === 'twin_kunai') {
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(10, 4); ctx.lineTo(30, -2); ctx.stroke();
    }

    ctx.restore();
  }
}