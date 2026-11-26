/**
 * ============================================================================
 * AETHERIA: SHATTERED SPIRE — ILLUSTRATED 2D GOTHIC SPRITE PACK
 * ============================================================================
 * Replaces all boxy/rectangle placeholders (Player, Elder Veyra, Master Kael,
 * Aether Shrine, Road Lanterns, Chests, Cultists, and Sylvanus) with crisp,
 * high-DPI illustrated 2D dark-fantasy sprites baked from embedded SVGs.
 *
 * BONUS: Automatically checks /assets/sprites/<id>.webp (or .png) first so
 * you can drop in downloaded itch.io / OpenGameArt sprites anytime!
 * ============================================================================
 */

const SVG_SPRITES = {
  /* --------------------------------------------------------------------------
     HERO 1: KAELEN (Spatial Duelist — Midnight Coat, Spiky Hair, Twin Cyan Blades)
     -------------------------------------------------------------------------- */
  hero_kaelen: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 112">
    <defs>
      <linearGradient id="kCoat" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e2d4d"/><stop offset="100%" stop-color="#0d1324"/></linearGradient>
      <linearGradient id="kBlade" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0ffff"/><stop offset="50%" stop-color="#00f0ff"/><stop offset="100%" stop-color="#0284c7"/></linearGradient>
    </defs>
    <!-- Tattered Billowing Coat Back -->
    <path d="M36 48 L16 94 L28 90 L34 98 L48 88 L62 98 L72 90 L58 48 Z" fill="#0d1324" stroke="#070606" stroke-width="2.5"/>
    <!-- Left Offhand Cyan Blade -->
    <path d="M32 62 L6 78 L12 83 L36 68 Z" fill="url(#kBlade)" stroke="#082f49" stroke-width="1.5"/>
    <!-- Armored Boots & Legs -->
    <path d="M38 78 L34 104 L43 104 L46 80 Z" fill="#1e293b" stroke="#070606" stroke-width="2"/>
    <path d="M52 78 L55 104 L64 104 L59 78 Z" fill="#1e293b" stroke="#070606" stroke-width="2"/>
    <rect x="33" y="96" width="11" height="9" rx="2" fill="#0f172a" stroke="#64748b" stroke-width="1.5"/>
    <rect x="54" y="96" width="11" height="9" rx="2" fill="#0f172a" stroke="#64748b" stroke-width="1.5"/>
    <!-- Coat Torso & Silver Chestplate -->
    <path d="M35 44 L61 44 L65 82 L53 78 L48 84 L43 78 L31 82 Z" fill="url(#kCoat)" stroke="#070606" stroke-width="2.5"/>
    <path d="M40 46 L56 46 L54 68 L48 73 L42 68 Z" fill="#475569" stroke="#070606" stroke-width="2"/>
    <path d="M48 47 L48 71" stroke="#00f0ff" stroke-width="2.5"/>
    <!-- Shoulder Pauldrons & High Collar -->
    <path d="M29 44 Q38 36 44 45 L33 53 Z" fill="#64748b" stroke="#070606" stroke-width="2"/>
    <path d="M67 44 Q58 36 52 45 L63 53 Z" fill="#64748b" stroke="#070606" stroke-width="2"/>
    <path d="M39 38 L48 46 L57 38 L55 48 L41 48 Z" fill="#1e293b" stroke="#00f0ff" stroke-width="1.2"/>
    <!-- Head & Face -->
    <ellipse cx="48" cy="31" rx="10" ry="11" fill="#edd8c7" stroke="#070606" stroke-width="2"/>
    <rect x="44" y="30" width="3.5" height="2.5" fill="#00f0ff"/>
    <rect x="51" y="30" width="3.5" height="2.5" fill="#00f0ff"/>
    <!-- Spiky Anime Hair -->
    <path d="M36 31 L32 20 L40 22 L42 12 L49 18 L57 11 L57 21 L65 19 L60 31 Q54 24 48 26 Q42 24 36 31 Z" fill="#0f172a" stroke="#070606" stroke-width="2"/>
    <!-- Main Hand Glowing Cyan Saber -->
    <path d="M61 58 L92 32 L86 28 L57 53 Z" fill="url(#kBlade)" stroke="#082f49" stroke-width="1.5"/>
    <circle cx="59" cy="56" r="4" fill="#cbd5e1" stroke="#070606" stroke-width="1.5"/>
  </svg>`,

  /* --------------------------------------------------------------------------
     HERO 2: SYLPHIE (Sky-Strider — Emerald Tunic, Golden Hair, Curved Bow)
     -------------------------------------------------------------------------- */
  hero_sylphie: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 112">
    <path d="M34 48 L22 86 L42 82 L54 82 L70 86 L58 48 Z" fill="#14532d" stroke="#070606" stroke-width="2.2"/>
    <path d="M40 78 L38 103 L45 103 L47 78 Z" fill="#452c1e" stroke="#070606" stroke-width="2"/>
    <path d="M51 78 L53 103 L60 103 L57 78 Z" fill="#452c1e" stroke="#070606" stroke-width="2"/>
    <path d="M37 45 L59 45 L64 80 L48 84 L32 80 Z" fill="#22704a" stroke="#070606" stroke-width="2.2"/>
    <path d="M42 46 L54 46 L52 72 L44 72 Z" fill="#ecfdf5" stroke="#cfa95e" stroke-width="1.5"/>
    <ellipse cx="48" cy="31" rx="9.5" ry="10.5" fill="#f3dfd0" stroke="#070606" stroke-width="2"/>
    <path d="M36 33 Q34 15 48 15 Q62 15 60 33 L65 44 L58 38 Q52 24 48 25 Q42 24 38 38 L31 44 Z" fill="#e6c886" stroke="#070606" stroke-width="2"/>
    <circle cx="45" cy="31" r="1.6" fill="#065f46"/><circle cx="52" cy="31" r="1.6" fill="#065f46"/>
    <!-- Curved Zephyr Bow -->
    <path d="M66 26 Q86 55 66 84" fill="none" stroke="#cfa95e" stroke-width="4" stroke-linecap="round"/>
    <line x1="66" y1="27" x2="66" y2="83" stroke="#e2e8f0" stroke-width="1.4"/>
    <line x1="56" y1="55" x2="86" y2="55" stroke="#67e8f9" stroke-width="2.5"/>
  </svg>`,

  /* --------------------------------------------------------------------------
     HERO 3: BRAM (Runic Bastion — Heavy Bronze Armor & Hexagonal Tower Shield)
     -------------------------------------------------------------------------- */
  hero_bram: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 104 116">
    <path d="M34 80 L30 108 L45 108 L47 80 Z" fill="#5c381c" stroke="#070606" stroke-width="2.5"/>
    <path d="M55 80 L57 108 L72 108 L68 80 Z" fill="#5c381c" stroke="#070606" stroke-width="2.5"/>
    <path d="M28 42 L74 42 L70 84 L32 84 Z" fill="#784824" stroke="#070606" stroke-width="2.5"/>
    <path d="M38 46 L64 46 L60 76 L42 76 Z" fill="#9c6234" stroke="#cfa95e" stroke-width="2"/>
    <!-- Heavy Mountain Pauldrons -->
    <ellipse cx="26" cy="48" rx="13" ry="10" fill="#8c5427" stroke="#070606" stroke-width="2.5"/>
    <ellipse cx="76" cy="48" rx="13" ry="10" fill="#8c5427" stroke="#070606" stroke-width="2.5"/>
    <!-- Crested Bronze Helm -->
    <path d="M39 22 Q51 12 63 22 L62 40 L40 40 Z" fill="#8c5427" stroke="#070606" stroke-width="2.5"/>
    <rect x="44" y="29" width="14" height="4" fill="#14110f"/>
    <rect x="49" y="14" width="4" height="24" fill="#cfa95e"/>
    <!-- Massive Hexagonal Aegis Tower Shield -->
    <path d="M62 36 L88 44 L88 90 L75 104 L62 90 Z" fill="#472c18" stroke="#cfa95e" stroke-width="3.5"/>
    <path d="M75 44 L75 94 M65 66 L85 66" stroke="#cfa95e" stroke-width="2.5"/>
  </svg>`,

  /* --------------------------------------------------------------------------
     HERO 4: VESPERA (Astral Decoder — Hooded Violet Robe, Floating Grimoire)
     -------------------------------------------------------------------------- */
  hero_vespera: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 112">
    <path d="M34 44 L22 104 L74 104 L62 44 Z" fill="#3b155e" stroke="#070606" stroke-width="2.5"/>
    <path d="M42 46 L54 46 L60 102 L36 102 Z" fill="#1e1b4b" stroke="#cfa95e" stroke-width="1.8"/>
    <!-- Gothic Pointed Hood -->
    <path d="M33 42 Q32 14 48 12 Q64 14 63 42 L56 46 L40 46 Z" fill="#4c1d75" stroke="#070606" stroke-width="2.5"/>
    <ellipse cx="48" cy="32" rx="8.5" ry="9" fill="#efe2d8"/>
    <circle cx="45" cy="32" r="1.8" fill="#a855f7"/><circle cx="51" cy="32" r="1.8" fill="#a855f7"/>
    <!-- Floating Astrolabe & Open Grimoire -->
    <circle cx="20" cy="40" r="10" fill="none" stroke="#f2d99d" stroke-width="2"/>
    <circle cx="20" cy="40" r="4" fill="#f2d99d"/>
    <path d="M68 50 L80 46 L90 50 L80 60 Z" fill="#f4ebd4" stroke="#cfa95e" stroke-width="2"/>
  </svg>`,

  /* --------------------------------------------------------------------------
     HERO 5: TINKER (Alchemical Artificer — Goggles, Rust Coat, Orbiting Drones)
     -------------------------------------------------------------------------- */
  hero_tinker: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 112">
    <rect x="38" y="80" width="8" height="22" fill="#3b2f26" stroke="#070606" stroke-width="2"/>
    <rect x="50" y="80" width="8" height="22" fill="#3b2f26" stroke="#070606" stroke-width="2"/>
    <path d="M34 46 L62 46 L64 84 L32 84 Z" fill="#8f3d14" stroke="#070606" stroke-width="2.2"/>
    <line x1="36" y1="48" x2="60" y2="80" stroke="#cfa95e" stroke-width="4"/>
    <ellipse cx="48" cy="32" rx="10" ry="10.5" fill="#ead0bc" stroke="#070606" stroke-width="2"/>
    <path d="M36 28 Q48 12 60 28 Z" fill="#7c2d12" stroke="#070606" stroke-width="2"/>
    <!-- Brass Goggles -->
    <circle cx="43" cy="24" r="4.5" fill="#38bdf8" stroke="#cfa95e" stroke-width="2"/>
    <circle cx="53" cy="24" r="4.5" fill="#38bdf8" stroke="#cfa95e" stroke-width="2"/>
    <!-- Orbiting Bit-1 & Bit-2 Drones -->
    <circle cx="16" cy="38" r="6" fill="#475569" stroke="#84cc16" stroke-width="2"/>
    <circle cx="80" cy="44" r="6" fill="#475569" stroke="#84cc16" stroke-width="2"/>
  </svg>`,

  /* --------------------------------------------------------------------------
     HERO 6: NYX (Phantom Striker — Obsidian Suit, Flowing Crimson Scarf, Daggers)
     -------------------------------------------------------------------------- */
  hero_nyx: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 112">
    <!-- Flowing Crimson Scarf -->
    <path d="M40 42 Q16 36 8 54 Q20 50 32 54 L46 48 Z" fill="#b91c1c" stroke="#070606" stroke-width="2"/>
    <path d="M39 76 L32 104 L41 104 L46 78 Z" fill="#111115" stroke="#070606" stroke-width="2"/>
    <path d="M51 76 L58 104 L67 104 L58 78 Z" fill="#111115" stroke="#070606" stroke-width="2"/>
    <path d="M37 44 L59 44 L57 78 L39 78 Z" fill="#18181b" stroke="#070606" stroke-width="2.2"/>
    <path d="M38 42 L58 42 L56 49 L40 49 Z" fill="#dc2626"/>
    <ellipse cx="48" cy="30" rx="9.5" ry="10.5" fill="#ebd8cc" stroke="#070606" stroke-width="2"/>
    <rect x="39" y="31" width="18" height="9" rx="3" fill="#18181b"/>
    <path d="M37 29 Q48 12 60 29 Z" fill="#09090b" stroke="#070606" stroke-width="2"/>
    <rect x="43" y="28" width="3" height="2" fill="#facc15"/><rect x="50" y="28" width="3" height="2" fill="#ef4444"/>
    <!-- Twin Kunai Daggers -->
    <path d="M62 56 L86 44 L78 62 Z" fill="#cbd5e1" stroke="#dc2626" stroke-width="1.8"/>
    <path d="M34 58 L12 72 L22 54 Z" fill="#cbd5e1" stroke="#dc2626" stroke-width="1.8"/>
  </svg>`,

  /* --------------------------------------------------------------------------
     NPC 1: ELDER VEYRA (Ancient Sage — Emerald-Gold Robes, Silver Beard, Living Staff)
     -------------------------------------------------------------------------- */
  npc_veyra: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 116">
    <!-- Flowing Sage Robe & Golden Trim -->
    <path d="M32 42 L20 108 L76 108 L64 42 Z" fill="#1d3b28" stroke="#070606" stroke-width="2.5"/>
    <path d="M40 44 L56 44 L60 106 L36 106 Z" fill="#13291b" stroke="#cfa95e" stroke-width="2.2"/>
    <!-- Shoulder Shawl -->
    <path d="M26 48 Q48 34 70 48 L64 62 Q48 54 32 62 Z" fill="#2c593c" stroke="#cfa95e" stroke-width="1.8"/>
    <!-- Head, Laurel Crown & Long Silver Beard -->
    <ellipse cx="48" cy="28" rx="10" ry="11" fill="#e8d4c0" stroke="#070606" stroke-width="2"/>
    <path d="M38 22 Q48 12 58 22" fill="none" stroke="#4ade80" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M39 32 Q48 56 57 32 Z" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>
    <circle cx="44.5" cy="27" r="1.5" fill="#1e293b"/><circle cx="51.5" cy="27" r="1.5" fill="#1e293b"/>
    <!-- Gnarled Ancient Wooden Staff with Sprouting Leaves -->
    <path d="M74 20 L70 108" stroke="#5c3a1e" stroke-width="5" stroke-linecap="round"/>
    <path d="M74 24 Q84 14 82 28 Z" fill="#4ade80" stroke="#14532d" stroke-width="1.2"/>
    <circle cx="74" cy="20" r="5" fill="#f2d99d" opacity="0.85"/>
  </svg>`,

  /* --------------------------------------------------------------------------
     NPC 2: MASTER KAEL (Dwarven Runesmith — Red Beard, Leather Apron, Hammer & Anvil)
     -------------------------------------------------------------------------- */
  npc_kael: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 116">
    <!-- Dwarven Boots & Broad Frame -->
    <rect x="34" y="88" width="14" height="20" fill="#29201a" stroke="#070606" stroke-width="2.5"/>
    <rect x="54" y="88" width="14" height="20" fill="#29201a" stroke="#070606" stroke-width="2.5"/>
    <!-- Blacksmith Leather Apron -->
    <path d="M28 46 L74 46 L72 94 L30 94 Z" fill="#5c2c18" stroke="#070606" stroke-width="2.5"/>
    <path d="M36 46 L66 46 L64 88 L38 88 Z" fill="#3d1e12" stroke="#cfa95e" stroke-width="1.8"/>
    <!-- Mechanical Iron Left Arm -->
    <rect x="68" y="48" width="13" height="28" rx="4" fill="#64748b" stroke="#070606" stroke-width="2"/>
    <!-- Head & Braided Red Beard -->
    <ellipse cx="51" cy="30" rx="12" ry="12" fill="#e6bfa6" stroke="#070606" stroke-width="2"/>
    <path d="M38 33 Q51 64 64 33 L60 52 L51 58 L42 52 Z" fill="#b43c14" stroke="#070606" stroke-width="2"/>
    <rect x="45" y="27" width="3" height="2.5" fill="#1e1b18"/><rect x="54" y="27" width="3" height="2.5" fill="#1e1b18"/>
    <!-- Heavy Runic Forge Hammer -->
    <line x1="22" y1="68" x2="84" y2="62" stroke="#573a24" stroke-width="5"/>
    <rect x="10" y="54" width="22" height="24" rx="2" fill="#475569" stroke="#cfa95e" stroke-width="2"/>
    <!-- Glowing Forge Anvil Beside Him -->
    <path d="M84 92 L108 92 L104 102 L108 108 L86 108 L90 102 Z" fill="#334155" stroke="#070606" stroke-width="2"/>
    <ellipse cx="96" cy="91" rx="8" ry="2.5" fill="#f97316"/>
  </svg>`,

  /* --------------------------------------------------------------------------
     AETHER PRIE-DIEU SHRINE (Blasphemous-Style Gothic Stone Altar — NO BOX!)
     -------------------------------------------------------------------------- */
  prop_shrine: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 144">
    <!-- Stepped Stone Dais -->
    <rect x="14" y="122" width="92" height="14" fill="#2c2520" stroke="#070606" stroke-width="2.5"/>
    <rect x="24" y="110" width="72" height="14" fill="#3b322b" stroke="#070606" stroke-width="2.5"/>
    <!-- Gothic Pointed Cathedral Archway -->
    <path d="M26 112 L26 50 Q26 16 60 8 Q94 16 94 50 L94 112 Z" fill="#26201c" stroke="#070606" stroke-width="3"/>
    <path d="M36 112 L36 54 Q36 28 60 20 Q84 28 84 54 L84 112 Z" fill="#120e0c" stroke="#cfa95e" stroke-width="2"/>
    <!-- Crimson Altar Tapestry -->
    <path d="M46 68 L74 68 L74 112 L60 102 L46 112 Z" fill="#7c1818" stroke="#cfa95e" stroke-width="1.8"/>
    <!-- Carved Stone Altar Table -->
    <rect x="30" y="76" width="60" height="14" fill="#473c33" stroke="#cfa95e" stroke-width="2"/>
    <!-- Left & Right Flickering Tallow Candles -->
    <rect x="34" y="62" width="6" height="14" fill="#f4ebd4" stroke="#070606" stroke-width="1.5"/>
    <ellipse cx="37" cy="57" rx="3.5" ry="6" fill="#facc15"/>
    <rect x="80" y="62" width="6" height="14" fill="#f4ebd4" stroke="#070606" stroke-width="1.5"/>
    <ellipse cx="83" cy="57" rx="3.5" ry="6" fill="#facc15"/>
    <!-- Floating Golden Reliquary Flame -->
    <circle cx="60" cy="48" r="16" fill="#cfa95e" opacity="0.22"/>
    <path d="M60 28 L69 48 L60 62 L51 48 Z" fill="#fff3cf" stroke="#cfa95e" stroke-width="2"/>
  </svg>`,

  /* --------------------------------------------------------------------------
     GOTHIC WROUGHT-IRON ROAD LANTERN (Curved Arm + Glowing Glass Cage)
     -------------------------------------------------------------------------- */
  prop_lantern: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 96">
    <rect x="24" y="84" width="16" height="8" fill="#29221c" stroke="#070606" stroke-width="2"/>
    <path d="M32 84 L32 22 Q32 10 46 14 L48 22" fill="none" stroke="#1c1917" stroke-width="5" stroke-linecap="round"/>
    <path d="M42 22 L54 22 L52 38 L44 38 Z" fill="#facc15" stroke="#1c1917" stroke-width="2.2"/>
    <path d="M40 22 L48 14 L56 22 Z" fill="#1c1917"/>
    <circle cx="48" cy="30" r="14" fill="#f59e0b" opacity="0.28"/>
  </svg>`,

  /* --------------------------------------------------------------------------
     ORNATE GOTHIC TREASURE CHEST
     -------------------------------------------------------------------------- */
  prop_chest: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 64">
    <rect x="8" y="24" width="56" height="32" rx="3" fill="#5c3618" stroke="#070606" stroke-width="2.5"/>
    <path d="M8 26 Q36 12 64 26 Z" fill="#784824" stroke="#070606" stroke-width="2.5"/>
    <rect x="8" y="24" width="56" height="6" fill="#cfa95e" stroke="#070606" stroke-width="1.5"/>
    <rect x="18" y="18" width="6" height="38" fill="#cfa95e" stroke="#070606" stroke-width="1.2"/>
    <rect x="48" y="18" width="6" height="38" fill="#cfa95e" stroke="#070606" stroke-width="1.2"/>
    <rect x="31" y="26" width="10" height="12" rx="2" fill="#f2d99d" stroke="#070606" stroke-width="1.8"/>
  </svg>`,

  /* --------------------------------------------------------------------------
     ENEMY: PENITENT CULTIST / CRIMSON RAIDER (Pointed Blasphemous Hood & Cleaver)
     -------------------------------------------------------------------------- */
  enemy_mob: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 104">
    <path d="M26 44 L18 96 L70 96 L62 44 Z" fill="#2b1b20" stroke="#070606" stroke-width="2.5"/>
    <path d="M36 46 L52 46 L54 94 L34 94 Z" fill="#170f12" stroke="#7c1818" stroke-width="1.8"/>
    <!-- Tall Pointed Capirote / Penitent Hood -->
    <path d="M30 44 L44 6 L58 44 Z" fill="#3a2329" stroke="#070606" stroke-width="2.5"/>
    <rect x="38" y="32" width="4" height="3" fill="#ef4444"/>
    <rect x="46" y="32" width="4" height="3" fill="#ef4444"/>
    <!-- Curved Jagged Cleaver -->
    <path d="M58 58 L84 26 L78 22 L54 52 Z" fill="#94a3b8" stroke="#070606" stroke-width="2"/>
  </svg>`,

  /* --------------------------------------------------------------------------
     BOSS: SYLVANUS (Towering Horned Stag Colossus with Corrupted Violet Vines)
     -------------------------------------------------------------------------- */
  boss_sylvanus: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 180">
    <!-- Branching Corrupted Violet Stag Antlers -->
    <path d="M62 44 L22 10 M42 28 L46 6 M34 22 L12 24" stroke="#9333ea" stroke-width="6" stroke-linecap="round"/>
    <path d="M98 44 L138 10 M118 28 L114 6 M126 22 L148 24" stroke="#9333ea" stroke-width="6" stroke-linecap="round"/>
    <!-- Massive Stone Legs -->
    <rect x="44" y="122" width="24" height="50" fill="#2d2930" stroke="#070606" stroke-width="3"/>
    <rect x="92" y="122" width="24" height="50" fill="#2d2930" stroke="#070606" stroke-width="3"/>
    <!-- Colossal Stone & Root Torso -->
    <path d="M32 54 L128 54 L112 130 L48 130 Z" fill="#423c47" stroke="#070606" stroke-width="3.5"/>
    <!-- Hanging Stone Gauntlet Arms -->
    <path d="M32 58 L12 126 L30 132 L44 74 Z" fill="#37323b" stroke="#070606" stroke-width="3"/>
    <path d="M128 58 L148 126 L130 132 L116 74 Z" fill="#37323b" stroke="#070606" stroke-width="3"/>
    <!-- Corrupted Vines Wrapping Chest -->
    <path d="M38 66 Q80 96 122 66 M44 106 Q80 82 116 106" fill="none" stroke="#a855f7" stroke-width="4.5"/>
    <!-- Glowing Astral Chest Crystal -->
    <path d="M80 68 L94 90 L80 112 L66 90 Z" fill="#e9d5ff" stroke="#a855f7" stroke-width="3"/>
    <!-- Stag Skull Head -->
    <path d="M60 36 L100 36 L94 64 L66 64 Z" fill="#524b57" stroke="#070606" stroke-width="3"/>
    <rect x="68" y="46" width="7" height="5" fill="#facc15"/>
    <rect x="85" y="46" width="7" height="5" fill="#facc15"/>
  </svg>`
};

export class GothicSpriteAtlas {
  constructor() {
    this.images = new Map();
    this.loadEmbeddedSVGs();
  }

  /**
   * Bakes every embedded SVG into an Image immediately (works 100% offline, zero CORS issues).
   * Then optionally upgrades any sprite if a custom .webp/.png exists in /assets/sprites/.
   */
  loadEmbeddedSVGs() {
    for (const [key, svg] of Object.entries(SVG_SPRITES)) {
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim());
      this.images.set(key, img);

      // Optional override: if user drops real itch.io / OpenGameArt PNG/WebP in /assets/sprites/
      const custom = new Image();
      custom.onload = () => this.images.set(key, custom);
      custom.src = `/assets/sprites/${key}.webp`;
    }
  }

  get(key) {
    const img = this.images.get(key);
    return (img && img.complete && img.naturalWidth > 0) ? img : null;
  }

  /**
   * Draw an illustrated sprite anchored at its feet (x, y) with breathing/stride & facing flip.
   */
  drawAnchored(ctx, key, x, y, drawW, drawH, { flipX = false, bob = 0, hitFlash = false, shadowScale = 1 } = {}) {
    const img = this.get(key);
    if (!img) return false;

    // Grounded elliptical cast shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, drawW * 0.34 * shadowScale, drawW * 0.13 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(x, y + bob);
    if (flipX) ctx.scale(-1, 1);
    if (hitFlash) ctx.filter = 'brightness(3.2) contrast(1.4)';
    ctx.drawImage(img, -drawW / 2, -drawH + 10, drawW, drawH);
    ctx.restore();
    return true;
  }
}

/**
 * Replaces flat brown road stripes & awkward rounded end-caps with weathered cobblestone pavers.
 */
export function drawTexturedCobbleRoad(ctx, pts, width, style = 'cobblestone') {
  if (!pts || pts.length < 2) return;
  ctx.save();
  ctx.lineCap = 'butt'; // Fixes the ugly giant rounded end-cap sticking out of the road!
  ctx.lineJoin = 'miter';

  // Outer dark curbstone border
  ctx.strokeStyle = '#14100d';
  ctx.lineWidth = width + 18;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();

  // Inner weathered stone bed
  ctx.strokeStyle = style === 'mossy' ? '#263024' : '#352e27';
  ctx.lineWidth = width;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();

  // Subtle cobblestone paving seams along the road segments
  ctx.strokeStyle = 'rgba(12, 9, 7, 0.42)';
  ctx.lineWidth = 2;
  ctx.setLineDash([28, 12]);
  for (const offset of [-width * 0.28, 0, width * 0.28]) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + offset) : ctx.moveTo(x, y + offset)));
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}