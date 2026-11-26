# Aetheria: Shattered Spire — *Blasphemous*-Level Detailing & Gothic Features Expansion Pack

What makes *Blasphemous* feel unforgettable isn't just dark colors—it's **layered atmospheric craftsmanship, environmental storytelling, weighty combat feedback, and risk-reward gothic systems**.

This pack gives you the exact **visual micro-details, gameplay features, ready-to-insert JSON dataset, and Google Antigravity Master Prompt** to bring *Aetheria: Shattered Spire* to that same level of richness without hurting 60 FPS performance.

---

## 1. Visual & Environmental Micro-Details (The *Blasphemous* Standard)

### A. Multi-Layer Depth & Foreground Framing
* **Distant Gothic Silhouette Layer (0.2× Parallax):** Towering ruined cathedrals, broken aqueduct arches, jagged spires, and a massive pale-gold or blood-red moon slowly drifting behind cloud banks.
* **Foreground Framing Layer (1.25× Parallax):** Dark, out-of-focus silhouettes passing *in front* of the camera—dangling iron chains, gnarled thorn branches, stone archway edges, and cathedral pillar tops—creating instant cinematic depth.
* **Weathered Architecture:** Add cracked mosaic floor medallions, arched wall alcoves with kneeling penitent statues, rusted wrought-iron fences, and hanging tattered guild banners that sway organically with wind physics.

### B. Living Environmental Props & Surface Reactions
* **Flickering Tallow Candle Clusters:** Placed at Shrines, boss doors, and alcoves—each with soft warm light flicker, rising smoke wisps, and melted wax bases.
* **Swinging Censers & Hanging Cages:** Suspended chains in dungeons and boss coliseums that gently sway and clank when an explosion or heavy skill goes off nearby.
* **Surface-Aware Footsteps & Decals:**
  * Stepping through **rain puddles** creates expanding ripple rings and splash droplets.
  * Walking over **ash, moss, or dry stone** kicks up tiny surface-colored dust puffs and triggers distinct footstep foley (`stone`, `puddle`, `carpet`, `ash`).
  * Combat leaves **fading floor decals** (blade gouges, frost rime, scorch marks, crimson droplets) pooled cleanly for zero lag.

---

## 2. Signature *Blasphemous*-Inspired Gameplay Features

### 1. Guilt Effigies & Confessor Statues (Meaningful Death Loop)
* When a player dies, a glowing **Thorn-Wrapped Guilt Effigy** remains at their exact death spot, and a thorn-choked segment locks `15%` of their Max Aether/Fervour bar (stacking up to 3 times).
* Returning to touch your Guilt Effigy shatters it in golden light, restoring your Aether bar and granting a brief surge of stamina—or you can visit a hidden **Confessor Statue** and pay Aether Shards to absolve all Guilt.

### 2. Blade Hearts (High-Risk, High-Reward Weapon Modifiers)
* Alongside passive Relics, players can slot **1 Blade Heart** at a Shrine. Unlike simple stat boosts, every Blade Heart transforms your playstyle with a bold trade-off (e.g., *Heart of the Unforgiving Bell*: `+40% Parry Riposte damage, but Aether Flasks heal 25% less`).

### 3. Whispering Corpses (Environmental Storytelling & Secret Hints)
* Place fallen pilgrims along roadsides, corners, and secret alcoves. Pressing **`F` (Listen)** plays a soft eerie chime and displays a haunting 1–2 line final memory that either expands the lore of *The Seventh Bell* or gives a cryptic clue to a nearby **breakable wall, hidden lever, or boss weakness**.

### 4. Upgradable Prie-Dieu Altars (Tithe System)
* Players can offer Aether Shards as **Tithes** at any Shrine to permanently upgrade all Altars across the world:
  * **Tier 1 (5 Shards):** Altars refill Aether/MP to 100% on rest.
  * **Tier 2 (12 Shards):** Unlocks **Fast-Travel** directly between any two discovered Shrines.
  * **Tier 3 (25 Shards):** Resting at an Altar automatically cleanses 1 bar of Soul Fracture / Guilt.

### 5. Contextual Brutal Executions & Boss Phase Transformations
* When an enemy's Poise breaks or HP drops below `20%`, pressing **`F`** triggers a fast, invulnerable **archetype-specific execution** (`110ms` hitstop, `1.08×` camera zoom, gothic vignette pulse, and shower of sparks) that restores `20% HP` and `25% Aether`.
* At `50% HP`, Realm Warden bosses visibly transform—cracking armor plates, glowing interior wounds, shifting arena weather (ash storm / crimson lightning), and a deep **Cathedral Bell Toll**.

### 6. Flask Vessels & Blood Fountains
* Hide **Empty Flask Vessels** behind breakable walls and secret puzzles. Bring them to an ancient **Crimson Fountain** to permanently increase your max Aether Flask charges (from `3` up to `6`).

---

## 3. Ready-to-Insert JSON Dataset (`src/data/blasphemous_details_data.json`)

Save this JSON in `src/data/blasphemous_details_data.json` so Google Antigravity can wire every Blade Heart, Whispering Corpse, Altar Upgrade, and Gothic Prop directly into your world.

```json
{
  "meta": {
    "pack": "Aetheria: Shattered Spire — Blasphemous Detailing Pack",
    "version": "1.0.0"
  },
  "altarTitheTiers": [
    { "tier": 1, "costShards": 5,  "title": "Offering of Fervour", "effect": "full_aether_on_rest", "desc": "Resting at any Shrine completely refills Aether/MP." },
    { "tier": 2, "costShards": 12, "title": "Pilgrim's Covenant",  "effect": "shrine_fast_travel",  "desc": "Unlocks direct Fast-Travel between all discovered Shrines." },
    { "tier": 3, "costShards": 25, "title": "Absolution of Gold",  "effect": "auto_cleanse_guilt",  "desc": "Resting at a Shrine automatically cleanses Guilt & 1 Soul Fracture." }
  ],
  "bladeHearts": [
    {
      "id": "heart_unforgiving_bell",
      "name": "Heart of the Unforgiving Bell",
      "upside": "+45% Perfect Parry Riposte Damage & Wider Spark Burst",
      "downside": "Aether Flasks restore 25% less HP.",
      "stats": { "riposteMult": 1.45, "flaskHealMult": 0.75 },
      "lore": "Cast from the clapper of Oakhaven's fallen bell. It rewards only those who meet iron with iron."
    },
    {
      "id": "heart_crimson_incense",
      "name": "Heart of Crimson Incense",
      "upside": "Every 3rd melee strike launches a piercing crimson crescent wave.",
      "downside": "Dodge Roll costs +30% more Stamina.",
      "stats": { "thirdHitWave": true, "dodgeStaminaMult": 1.30 },
      "lore": "Burned in the Sanctum censers until the smoke turned sharp as glass."
    },
    {
      "id": "heart_weeping_iron",
      "name": "Heart of Weeping Iron",
      "upside": "+35% Poise Stagger Damage & Executions grant a 60 HP Shield.",
      "downside": "Movement speed reduced by 8%.",
      "stats": { "poiseMult": 1.35, "execShield": 60, "speedMult": 0.92 },
      "lore": "Heavy as an unbroken vow, forged for pilgrims who refuse to yield a single step."
    },
    {
      "id": "heart_shattered_glass",
      "name": "Heart of Shattered Sky-Glass",
      "upside": "All Elemental Link Arts & Ultimates deal +40% Damage.",
      "downside": "You take +20% more damage from unparried hits.",
      "stats": { "ultAndLinkMult": 1.40, "damageTakenMult": 1.20 },
      "lore": "A sliver of Aurelia's fractured mirror. Brilliant, lethal, and unforgiving."
    }
  ],
  "whisperingCorpses": [
    {
      "id": "corpse_01_oakhaven",
      "realm": "verdant_reach",
      "x": 790,
      "y": 1240,
      "name": "Fallen Mason",
      "whisper": "\"My chisel broke on the southern stones... strike the glowing cracks thrice, and claim the bead I hid behind them.\""
    },
    {
      "id": "corpse_02_causeway",
      "realm": "verdant_reach",
      "x": 3340,
      "y": 1020,
      "name": "Lost Pilgrim",
      "whisper": "\"The great iron portcullis would not budge. Its chain leads down the southern stairs, where the Crimson raiders make camp.\""
    },
    {
      "id": "corpse_03_sanctum",
      "realm": "verdant_reach",
      "x": 4760,
      "y": 820,
      "name": "Charred Pyromancer",
      "whisper": "\"Sylvanus laughs at cold steel... swap your Core to Pyre, burn its vine armor, and meet its golden antler sweep with a Parry.\""
    },
    {
      "id": "corpse_04_north_wall",
      "realm": "verdant_reach",
      "x": 3650,
      "y": 430,
      "name": "Silent Bell-Ringer",
      "whisper": "\"Behind the cracked northern stone stands a gilded idol from before the Spire fell. Ring it, and your feet shall grow swift.\""
    }
  ],
  "environmentalProps": [
    { "type": "candle_cluster", "lightRadius": 120, "flickerSpeed": 9.5, "smokeParticles": true },
    { "type": "weeping_statue", "castsShadow": true, "ambientSound": "soft_wind_chime" },
    { "type": "hanging_censer", "swayAmplitude": 0.14, "reactsToExplosions": true, "lightRadius": 150 },
    { "type": "rain_puddle",    "ripplesOnStep": true, "surfaceFoley": "puddle", "reflectsTorchlight": true },
    { "type": "tattered_banner","windSway": true, "colors": ["#6b1414", "#cfa95e"] },
    { "type": "confessor_statue","interactable": true, "absolutionCostPerGuilt": 3 }
  ],
  "executionStyles": {
    "wolf_or_beast":  { "hitstopMs": 100, "zoom": 1.07, "fx": "crimson_arc_flurry", "healPct": 0.18 },
    "armored_knight": { "hitstopMs": 125, "zoom": 1.09, "fx": "golden_helm_shatter", "healPct": 0.22 },
    "cultist_raider": { "hitstopMs": 110, "zoom": 1.08, "fx": "cross_slash_burst",  "healPct": 0.20 },
    "boss_finisher":  { "hitstopMs": 180, "zoom": 1.12, "fx": "cathedral_bell_shatter", "healPct": 0.50 }
  }
}
```

---

## 4. Copy-Paste Master Prompt (For Google Antigravity)

Save `src/data/blasphemous_details_data.json`, then paste this prompt directly into **Google Antigravity**:

> **BLASPHEMOUS-LEVEL DETAILING & GOTHIC FEATURES PROMPT (Paste into Google Antigravity):**
>
> Load `src/data/blasphemous_details_data.json` and elevate **Aetheria: Shattered Spire** to a true ***Blasphemous*-tier dark-fantasy standard** of environmental detailing, gothic systems, and combat weight while maintaining locked 60 FPS:
>
> ### 1. Multi-Layer Gothic World Detailing & Living Props
> * **Parallax & Foreground Depth:** Add a subtle distant gothic skyline silhouette (`0.2×` parallax: broken spires, cathedral arches, pale moon behind drifting mist) and a **foreground framing layer** (`1.25×` parallax: dark hanging iron chains, archway stone corners, dead thorn branches) rendered in front of the world.
> * **Rich Animated Props:** Place `candle_cluster` (warm flickering light + rising wax-smoke wisps), `weeping_statue` (angled cast shadows), `hanging_censer` (sways smoothly and swings harder during nearby explosions/boss roars), `tattered_banner` (wind-sway cloth physics), and `rain_puddle` (expanding ripple rings + splash droplets + puddle footstep audio when walked over) along courtyards, roads, and boss coliseums.
> * **Persistent Pooled Battle Decals:** Leave fading sword gouges, scorch marks, frost patches, and crimson droplets on the flagstones during combat (pooled at max 60 decals for zero lag).
>
> ### 2. Signature *Blasphemous* Gameplay Mechanics
> * **Guilt Effigies & Confessor Statues:** On death, spawn a glowing thorn-wrapped **Guilt Effigy** at the player's death coordinates and visually wrap `15%` of their MP/Fervour bar in dark thorns (up to 3 stacks). Touching the effigy shatters it and restores the bar; players can also absolve all Guilt at a **Confessor Statue** (`3 Shards` per stack).
> * **Blade Hearts (`[I] Relics` Menu):** Add a dedicated **Blade Heart** slot loaded from `bladeHearts` in `blasphemous_details_data.json`, clearly displaying both the **Golden Upside** and **Crimson Downside** trade-off, and apply its modifiers directly inside the combat engine (including the 3rd-hit crimson crescent wave for *Heart of Crimson Incense*).
> * **Whispering Corpses:** Place the fallen pilgrims from `whisperingCorpses` along the roads. Pressing **`F` (Listen)** plays a haunting chime and opens a brief ghostly whisper box revealing lore and hints to nearby secret walls and boss weaknesses.
> * **Upgradable Prie-Dieu Shrines (Tithe System):** When interacting with a Shrine, offer a clean **"Offer Tithe"** menu using `altarTitheTiers` (unlocking Full Aether Rest, Shrine-to-Shrine Fast Travel, and Automatic Guilt Cleansing).
> * **Empty Flask Vessels & Crimson Fountains:** Hide 2 **Empty Vessels** behind breakable secret walls that players can fill at a Crimson Fountain to permanently expand max Aether Flasks up to `6`.
>
> ### 3. Visceral Combat, Contextual Executions & Boss Phase II Visuals
> * **Contextual Executions (`F`):** Use `executionStyles` to trigger `110ms–180ms` hitstop, `1.08×` smooth camera zoom-in, a crimson-gold vignette pulse, distinct visual slash FX, and HP/Aether restoration.
> * **Boss 50% HP Transformation:** When any Realm Warden drops below `50% HP`, toll a deep **Cathedral Bell**, crack their armor visually with glowing wounds, shift the arena lighting/weather (ash storm or crimson lightning), and display a gothic phase subtitle.
> * **Diegetic UI Details:** Show cracked/draining glass Flask icons on the HUD, thorn-overlaid Guilt segments on the Aether bar, and ensure all new systems stay cleanly integrated with our Pause Menu, Auto-Save, White Key-Action Bar, Controller Support, and Co-op Multiplayer with zero glitches.