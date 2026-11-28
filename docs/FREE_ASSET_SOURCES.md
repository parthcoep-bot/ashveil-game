# Aetheria: Shattered Spire — Free & Open-Source Asset Registry

This document records the curated, 100% legal (CC0 Public Domain, CC-BY, MIT, Apache-2.0) game assets and fallback specifications used across the Aetheria MMO engine.

## 1. 2D Sprites, Characters, NPCs & Bosses
- **Dark-Fantasy Heroes & Knights**: LuizMelo — *Martial Hero 1–3*, *Medieval King Pack 2*, *Wizard Pack* (CC0)
  - Target: `public/assets/sprites/heroes/`
- **Gothic Enemies & Bosses**: CreativeKind — *NightBorne Warrior*, *Necromancer*, *Mecha-Stone Golem* (Free Indie / CC-BY)
  - Target: `public/assets/sprites/enemies/` & `bosses/`
- **Fantasy Warriors & Rogues**: aamatniekss — *Fantasy Knight*, *Skeleton Enemies* (Free / CC0)
  - Target: `public/assets/sprites/enemies/`
- **Medieval Townfolk & NPCs**: CraftPix / OpenGameArt — *Free Village NPCs* (CC0 / Free)
  - Target: `public/assets/sprites/npcs/`
- **Monsters & Props**: 0x72 — *16x16 DungeonTileset II* (CC0)
  - Target: `public/assets/sprites/props/`
- **Custom Cast Sheets**: `heroes_3x2.png` & `sheet_npcs_villains.png` (Project Owned)
  - Target: `public/assets/sheets/`

## 2. Tilesets, Walls, Dungeons & Textures
- **Top-Down Stone Walls & Ruins**: Cainos — *Pixel Art Top Down: Basic* (Free)
  - Target: `public/assets/tilesets/verdant/`
- **Blasphemous-Style Catacombs**: Szadi Art — *Rogue Fantasy Catacombs* & *Prison* (Free)
  - Target: `public/assets/tilesets/catacombs/`
- **Bioluminescent Caverns**: Maaot — *Mossy Cavern* & *2D DarkCave Assets* (Free)
  - Target: `public/assets/tilesets/canopy/`
- **High Forest & Ruined Castles**: Anokolisa — *Legacy Fantasy: High Forest* (Free)
  - Target: `public/assets/tilesets/bastion/`
- **Dungeon Props, Levers & Doors**: Kenney.nl — *Dungeon Pack*, *Particle Pack* (CC0)
  - Target: `public/assets/sprites/props/`
- **Photorealistic PBR Surfaces**: Poly Haven & AmbientCG — *Medieval Cobblestone*, *Mossy Stone*, *Rusted Iron* (CC0)
  - Target: `public/assets/textures/pbr/`

## 3. Gothic UI, Skill Icons & Inputs
- **Vector Skill & Relic Icons**: Game-icons.net (CC-BY 3.0) — Tintable SVG icons
  - Target: `public/assets/icons/`
- **Gothic HUD**: Hypnobius — *Dark Ages UI* (Free)
  - Target: `public/assets/ui/`
- **Input Prompts**: Kenney.nl — Keyboard, Mouse, Xbox, PS, Touch (CC0)
  - Target: `public/assets/icons/inputs/`
- **Typography**: Google Fonts — `Pirata One`, `Cinzel`, `Crimson Pro`, `JetBrains Mono` (OFL)

## 4. Audio, Orchestral Loops & Voices (Zero AI TTS)
- **Combat Grunts & Barks**: OpenGameArt.org & Freesound.org (CC0 / CC-BY)
  - Target: `public/assets/audio/voices/`
- **200+ Exploration Music Loops**: Tallbeard Studios — *FREE Music Loop Bundle* (CC0)
  - Target: `public/assets/audio/music/`
- **Dark Orchestral Boss Themes**: OpenGameArt / Itch.io (CC0 / CC-BY)
  - Target: `public/assets/audio/music/bosses/`
- **Souls-Like Chimes & Parries**: Sonniss GDC Game Audio Bundles (Royalty-Free)
  - Target: `public/assets/audio/sfx/`

## 5. Resilient Asset Fallback Guarantee
All asset loaders in `AssetManager` fall back gracefully to:
1. Procedural High-DPI Micro-Pixel SVG Baker (characters, props, icons).
2. Synthesized Web Audio API Gothic Foley & Chimes (parries, footsteps, bells).
Zero missing-asset crashes, zero console errors, zero broken-image icons.
