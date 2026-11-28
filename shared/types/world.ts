// ============================================================================
// AETHERIA: SHATTERED SPIRE — SHARED WORLD & DUNGEON TYPES
// ============================================================================

import { ElementType } from './combat';

export interface WallRect {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  style: 'stone_wall' | 'mossy_ruin_wall' | 'iron_gate' | 'breakable_wall' | 'rift_wall';
  destructible?: boolean;
  hp?: number;
  broken?: boolean;
}

export interface RoadPolyline {
  id: string;
  style: 'cobblestone' | 'mossy_flagstone' | 'obsidian_causeway' | 'cathedral_carpet';
  width: number;
  points: [number, number][];
}

export interface HazardZone {
  id: string;
  type: 'lava' | 'abyssal_water' | 'illusion_fog' | 'heatstroke' | 'hypothermia' | 'lightning_storm';
  x: number;
  y: number;
  radius: number;
  tickDamage: number;
  elementCounter?: ElementType;
}

export interface ShrineDef {
  id: string;
  name: string;
  x: number;
  y: number;
  titheTier: number;
}

export interface RealmDef {
  id: string;
  name: string;
  arcTitle: string;
  recommendedLevel: [number, number];
  bounds: { cx: number; cy: number; radius: number };
  palette: {
    ground: string;
    accent: string;
    ambientLight: string;
    weather: string;
  };
  environmentalHazard?: HazardZone;
  shrines: ShrineDef[];
  subDungeons: {
    id: string;
    name: string;
    x: number;
    y: number;
    puzzleElement: string;
    rewardRelic: string;
  }[];
}

export interface DungeonChamberDef {
  id: string;
  index: number;
  name: string;
  bounds: { x: number; y: number; w: number; h: number };
  walls: WallRect[];
  spawns: { templateId: string; x: number; y: number }[];
  puzzleLeverId?: string;
  gateId?: string;
  isVault?: boolean;
}

export interface DungeonDef {
  id: string;
  realmId: string;
  name: string;
  recommendedLevel: number;
  elementTheme: ElementType;
  chambers: DungeonChamberDef[];
  bossTemplateId: string;
  vaultRelicId: string;
}
