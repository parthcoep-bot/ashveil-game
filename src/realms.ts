import { Enemy, LoreLog, Prop, Realm, Shrine, TemporalAnchor } from './types';

export const WORLD_SIZE = 5400;

export const REALMS: Realm[] = [
  {
    id: 'verdant',
    arc: 'ARC I — EPISODE 01',
    epTitle: 'THE SKY THAT FORGOT HOW TO FALL',
    name: 'Verdant Reach',
    lvl: 'LVL 1–15',
    cx: 1200,
    cy: 4050,
    r: 760,
    floor: '#143322',
    grid: '#1e4a32',
    accent: '#4ade80',
    bossName: 'SYLVANUS',
    bossSub: 'The Root-Bound Colossus',
    bossEl: 'terra',
    bossHp: 1400
  },
  {
    id: 'canopy',
    arc: 'ARC II — EPISODE 06',
    epTitle: 'SPORES OF THE TWILIGHT MAZE',
    name: 'Whispering Canopy',
    lvl: 'LVL 16–30',
    cx: 2700,
    cy: 4200,
    r: 740,
    floor: '#131630',
    grid: '#232052',
    accent: '#c084fc',
    bossName: 'OBERON',
    bossSub: 'The Hollow Monarch',
    bossEl: 'astral',
    bossHp: 1850
  },
  {
    id: 'cinderfall',
    arc: 'ARC III — EPISODE 11',
    epTitle: 'ASHES OF THE CRIMSON VOW',
    name: 'Cinderfall Wastes',
    lvl: 'LVL 31–45',
    cx: 3850,
    cy: 3150,
    r: 760,
    floor: '#2a1210',
    grid: '#451a14',
    accent: '#f97316',
    bossName: 'IGNIS-VALKYRIE',
    bossSub: 'Ash-Winged Seraph',
    bossEl: 'pyre',
    bossHp: 2400
  },
  {
    id: 'sanctum',
    arc: 'ARC IV — EPISODE 15',
    epTitle: 'BENEATH THE FLOATING OCEAN',
    name: 'Sunken Sanctum',
    lvl: 'LVL 46–60',
    cx: 4350,
    cy: 1550,
    r: 740,
    floor: '#0c2738',
    grid: '#13425e',
    accent: '#38bdf8',
    bossName: 'CHARYBDIS',
    bossSub: 'The Abyssal Leviathan',
    bossEl: 'tide',
    bossHp: 2900
  },
  {
    id: 'frostpeak',
    arc: 'ARC V — EPISODE 18',
    epTitle: 'THE ARCHIVE BENEATH THE ICE',
    name: 'Frostpeak Citadel',
    lvl: 'LVL 61–75',
    cx: 2150,
    cy: 2350,
    r: 700,
    floor: '#17283b',
    grid: '#274363',
    accent: '#bae6fd',
    bossName: 'FENRIR-ZERO',
    bossSub: 'The Cryo-Construct',
    bossEl: 'tide',
    bossHp: 3400
  },
  {
    id: 'gearhart',
    arc: 'ARC VI — EPISODE 21',
    epTitle: 'GEARS OF THE SKY METROPOLIS',
    name: 'Clockwork Gearhart',
    lvl: 'LVL 76–90',
    cx: 1150,
    cy: 1400,
    r: 720,
    floor: '#292014',
    grid: '#42331f',
    accent: '#fbbf24',
    bossName: 'CHRONOS-PRIME',
    bossSub: 'The Grand Architect',
    bossEl: 'volt',
    bossHp: 4000
  },
  {
    id: 'spire',
    arc: 'FINALE — EPISODE 25',
    epTitle: 'SHATTERED SPIRE OF AURELIA',
    name: 'The Aether Spire',
    lvl: 'ENDGAME',
    cx: 2950,
    cy: 900,
    r: 680,
    floor: '#1c152e',
    grid: '#312352',
    accent: '#fde047',
    bossName: 'AURELIA',
    bossSub: 'The Corrupted Sovereign',
    bossEl: 'astral',
    bossHp: 5600,
    isFinal: true
  }
];

export const BRIDGES: [string, string][] = [
  ['verdant', 'canopy'],
  ['canopy', 'cinderfall'],
  ['cinderfall', 'sanctum'],
  ['verdant', 'gearhart'],
  ['gearhart', 'frostpeak'],
  ['frostpeak', 'spire'],
  ['cinderfall', 'spire']
];

export const LORE_LOGS: LoreLog[] = [
  {
    id: 'log_000_aurelia',
    realmId: 'verdant',
    title: 'Log #000: Neural Protocol Genesis',
    author: 'Architect Aurelia',
    date: 'CYCLE 0.1',
    snippet: 'Only those who master the Seven Realms deserve to rewrite reality...',
    content:
      "If you are reading this, the simulation sandbox has failed its containment threshold. Aetheria was built not as a cage, but as an evolutionary gauntlet. The Spire stands locked behind the resonance of the Seven Realm Wardens. Do not fight alone; resonance was coded for unity.",
    unlocked: true
  },
  {
    id: 'log_001_sylvanus',
    realmId: 'verdant',
    title: 'Research Note: Sylvanus & Symbiotic Flora',
    author: 'Scholar Veyra',
    date: 'CYCLE 14.8',
    snippet: 'Ordinary blades bounce off the Ironwood Vines. Only Pyre fire can unbind him.',
    content:
      "Sylvanus's outer carapace is bound by Ironbark Briar. All physical, tide, and terra attacks are absorbed by 85%. You MUST equip and switch to a Pyre Soul Core to incinerate the vines before your strikes can reach the living core.",
    unlocked: false
  },
  {
    id: 'log_003_ignis',
    realmId: 'cinderfall',
    title: 'Combat Dossier: The Sky-Diving Valkyrie',
    author: 'Commander Vane',
    date: 'CYCLE 22.3',
    snippet: 'When Ignis takes to the clouds, prepare the Bastion or the Gale Snare.',
    content:
      "Ignis-Valkyrie ascends beyond reach before delivering a supersonic flaming dive-bomb. Standard dodges cannot escape the blast radius. A frontline Bastion using Bram's Aegis shield or a Sky-Strider timing Sylphie's Gale Snare right before impact will intercept the dive, grounding her in a 4.5s critical stagger window!",
    unlocked: false
  },
  {
    id: 'log_006_gearhart',
    realmId: 'gearhart',
    title: 'Tactical Blueprint: Chronos-Prime Temporal Anchors',
    author: 'Tinker Mk-II Logs',
    date: 'CYCLE 41.0',
    snippet: 'Destroy the 4 cardinal anchors, or Chronos rewinds every wound.',
    content:
      "Chronos-Prime draws constant chronal energy from four Cardinal Temporal Anchors placed at North, South, East, and West. So long as any anchor stands, Chronos takes 90% reduced damage and reverses time every 8 seconds. Party members must split up and shatter all four anchors to stabilize the timeline!",
    unlocked: false
  }
];

export const CAMPFIRE_SKITS = [
  {
    title: "Chef Tinker's Mystery Stew",
    buff: 'Party Affinity: +20% ATK for 45s',
    lines: [
      {
        hero: 'bram',
        text: "Tinker, tell me that glowing purple liquid you just poured into our dinner isn't the leftover slime-extract from the ruins."
      },
      {
        hero: 'tinker',
        text: "It's concentrated stamina essence, Bram! Refined at four hundred degrees! Plus five percent agility! Probably!"
      },
      {
        hero: 'nyx',
        text: "I'm eating dried rations."
      },
      {
        hero: 'sylphie',
        text: "Honestly, if this weren't a life-or-death trap, this place would be paradise. Look at the twin moons..."
      },
      {
        hero: 'bram',
        text: "When we crack that Spire open, we'll make sure you get to see real stars from a mountaintop too."
      }
    ]
  },
  {
    title: "Architect Aurelia's Secret",
    buff: 'Party Affinity: Full Aether & Shield',
    lines: [
      {
        hero: 'vespera',
        text: "I decrypted Log #000 from the ruins. 'Aurelia' was my older sister's codename when she led neural AI design. She vanished six months ago."
      },
      {
        hero: 'kaelen',
        text: "Wait... 'Only those who master the Seven Realms deserve to rewrite their reality.' This isn't a server glitch—it's a trial."
      },
      {
        hero: 'tinker',
        text: "Then we'll hack her Spire from the inside out! Bit-1 and Bit-2 are already scanning the bridge frequencies."
      }
    ]
  },
  {
    title: "Shadows of the Crimson Vow",
    buff: 'Party Affinity: +25% Speed for 45s',
    lines: [
      {
        hero: 'nyx',
        text: "Vane and the Crimson Vow PK guild are patrolling Cinderfall Wastes, stealing Soul Cores from rookies."
      },
      {
        hero: 'kaelen',
        text: "Then we don't just climb the Aether Spire to escape. We clear the path for everyone trapped here."
      },
      {
        hero: 'sylphie',
        text: "Guild Starfall—six heroes, zero fractures! Let's show them what a real Link Art looks like!"
      }
    ]
  }
];

function seededRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function buildAetheriaWorld(): {
  shrines: Shrine[];
  props: Prop[];
  enemies: Enemy[];
} {
  const rand = seededRand(202611);
  const shrines: Shrine[] = [];
  const props: Prop[] = [];
  const enemies: Enemy[] = [];

  REALMS.forEach((rm, idx) => {
    // 1. Shrines
    shrines.push({
      id: 'shrine_' + rm.id,
      realmId: rm.id,
      name: rm.name + ' Shrine',
      x: rm.cx,
      y: rm.cy + rm.r * 0.42,
      radius: 26
    });

    // 2. Props
    for (let i = 0; i < 18; i++) {
      const ang = rand() * Math.PI * 2;
      const dist = 220 + rand() * (rm.r - 280);
      props.push({
        x: rm.cx + Math.cos(ang) * dist,
        y: rm.cy + Math.sin(ang) * dist,
        radius: 16 + rand() * 14,
        realmId: rm.id
      });
    }

    // 3. Regular Realm Mobs
    const mobNames: Record<string, [string, string]> = {
      verdant: ['Corrupted Alpha Wolf', 'Ruins Stone Golem'],
      canopy: ['Spore Stalker', 'Illusion Wisp'],
      cinderfall: ['Crimson Vow PK Raider', 'Magma Drake'],
      sanctum: ['Abyssal Zealot', 'Coral Serpent'],
      frostpeak: ['Cryo Automaton', 'Glacier Stalker'],
      gearhart: ['Rogue Clockwork Knight', 'Aether Drone'],
      spire: ['Sovereign Sentinel', 'Data Wraith']
    };

    const names = mobNames[rm.id] || ['Void Scourge', 'Rune Golem'];
    for (let m = 0; m < 5; m++) {
      const ang = (Math.PI * 2 / 5) * m + 0.4;
      const dist = rm.r * 0.52;
      const tier = idx + 1;
      enemies.push({
        id: `e_${rm.id}_mob_${m}`,
        name: names[m % 2],
        subtitle: `Lv.${tier * 12} ${rm.name} Guard`,
        realmId: rm.id,
        isBoss: false,
        isFinal: false,
        isCalamity: false,
        x: rm.cx + Math.cos(ang) * dist,
        y: rm.cy + Math.sin(ang) * dist,
        homeX: rm.cx + Math.cos(ang) * dist,
        homeY: rm.cy + Math.sin(ang) * dist,
        radius: m % 2 === 0 ? 18 : 22,
        maxHp: 95 + tier * 65,
        hp: 95 + tier * 65,
        atk: 12 + tier * 6,
        speed: 115 + (m % 2 === 0 ? 35 : 0),
        xp: 30 + tier * 18,
        color: rm.accent,
        ranged: m % 2 === 1,
        phase: 1,
        poise: 80 + tier * 20,
        maxPoise: 80 + tier * 20,
        isStaggered: false,
        staggerTimer: 0,
        canBeExecuted: false,
        currentTelegraph: 'none',
        telegraphTimer: 0,
        telegraphMaxTime: 0,
        primedEl: null,
        primedTimer: 0,
        primedBy: null,
        stunTimer: 0,
        burnTimer: 0,
        cdAtk: 1.0,
        cdSpecial: 3.4,
        dead: false,
        respawnTimer: 0
      });
    }

    // 4. Realm Warden Boss with UNIQUE Multi-Phase Mechanics
    const bossX = rm.cx;
    const bossY = rm.cy - rm.r * 0.25;

    const boss: Enemy = {
      id: `boss_${rm.id}`,
      name: rm.bossName,
      subtitle: rm.bossSub,
      realmId: rm.id,
      isBoss: true,
      isFinal: !!rm.isFinal,
      isCalamity: false,
      x: bossX,
      y: bossY,
      homeX: bossX,
      homeY: bossY,
      radius: rm.isFinal ? 52 : 40,
      maxHp: rm.bossHp,
      hp: rm.bossHp,
      atk: 25 + idx * 7,
      speed: 125 + idx * 4,
      xp: 280 + idx * 120,
      color: rm.accent,
      bossEl: rm.bossEl,
      ranged: false,
      phase: 1,
      poise: 180 + idx * 50,
      maxPoise: 180 + idx * 50,
      isStaggered: false,
      staggerTimer: 0,
      canBeExecuted: false,
      currentTelegraph: 'none',
      telegraphTimer: 0,
      telegraphMaxTime: 0,
      primedEl: null,
      primedTimer: 0,
      primedBy: null,
      stunTimer: 0,
      burnTimer: 0,
      cdAtk: 1.0,
      cdSpecial: 3.4,
      dead: false,
      respawnTimer: 0
    };

    // MECHANIC 1: Sylvanus Vine Armor (burn vines with Pyre first!)
    if (rm.id === 'verdant') {
      boss.sylvanusVineArmor = {
        active: true,
        maxArmor: 600,
        currentArmor: 600,
        regenTimer: 0
      };
    }

    // MECHANIC 2: Ignis-Valkyrie Aerial Dive-Bombs (countered by Bram's Bastion or Sylphie's Snare!)
    if (rm.id === 'cinderfall') {
      boss.ignisAerial = {
        state: 'ground',
        timer: 7.0,
        targetX: 0,
        targetY: 0,
        counterWindow: false
      };
    }

    // MECHANIC 3: Chronos-Prime 4 Destructible Temporal Anchors
    if (rm.id === 'gearhart') {
      const anchorDist = 180;
      const anchors: TemporalAnchor[] = [
        { id: 'anchor_n', x: bossX, y: bossY - anchorDist, radius: 18, hp: 220, maxHp: 220, active: true, color: '#fbbf24' },
        { id: 'anchor_e', x: bossX + anchorDist, y: bossY, radius: 18, hp: 220, maxHp: 220, active: true, color: '#fbbf24' },
        { id: 'anchor_s', x: bossX, y: bossY + anchorDist, radius: 18, hp: 220, maxHp: 220, active: true, color: '#fbbf24' },
        { id: 'anchor_w', x: bossX - anchorDist, y: bossY, radius: 18, hp: 220, maxHp: 220, active: true, color: '#fbbf24' }
      ];
      boss.chronosAnchors = anchors;
      boss.chronosRewindTimer = 8.0;
    }

    enemies.push(boss);
  });

  return { shrines, props, enemies };
}

export function getRealmAt(x: number, y: number): Realm {
  let best = REALMS[0];
  let bestD = Infinity;
  for (const rm of REALMS) {
    const d = Math.hypot(x - rm.cx, y - rm.cy);
    if (d < rm.r) return rm;
    if (d < bestD) {
      bestD = d;
      best = rm;
    }
  }
  return best;
}

export function isPointOnWalkable(x: number, y: number, defeatedWardensCount: number): boolean {
  for (const rm of REALMS) {
    if (rm.isFinal && defeatedWardensCount < 3) {
      if (Math.hypot(x - rm.cx, y - rm.cy) < rm.r) return false;
    }
    if (Math.hypot(x - rm.cx, y - rm.cy) <= rm.r - 12) return true;
  }

  for (const [idA, idB] of BRIDGES) {
    if ((idA === 'spire' || idB === 'spire') && defeatedWardensCount < 3) continue;
    const a = REALMS.find(r => r.id === idA);
    const b = REALMS.find(r => r.id === idB);
    if (a && b) {
      if (distToSegment(x, y, a.cx, a.cy, b.cx, b.cy) < 62) return true;
    }
  }
  return false;
}

export function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
  if (l2 === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
}
