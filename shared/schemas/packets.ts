// ============================================================================
// AETHERIA: SHATTERED SPIRE — STRICT ZOD PACKET SCHEMAS
// ============================================================================

import { z } from 'zod';

export const ElementTypeSchema = z.enum(['gale', 'pyre', 'tide', 'terra', 'volt', 'astral']);
export const CombatActionTypeSchema = z.enum(['attack', 'parry', 'dodge', 'skill', 'ultimate', 'execute']);

// Auth & Lobby Packets
export const RegisterPacketSchema = z.object({
  username: z.string().min(3).max(24).regex(/^[a-zA-Z0-9_-]+$/),
  password: z.string().min(6).max(64)
});

export const LoginPacketSchema = z.object({
  username: z.string(),
  password: z.string()
});

export const GuestPacketSchema = z.object({
  deviceId: z.string().optional()
});

export const CreateCharacterPacketSchema = z.object({
  name: z.string().min(3).max(20).regex(/^[a-zA-Z0-9 ]+$/),
  heroId: z.enum(['kaelen', 'sylphie', 'bram', 'vespera', 'tinker', 'nyx'])
});

export const SelectCharacterPacketSchema = z.object({
  characterId: z.string()
});

// World & Movement Packets
export const PlayerInputPacketSchema = z.object({
  seq: z.number().int().nonnegative(),
  mx: z.number().min(-1).max(1),
  my: z.number().min(-1).max(1),
  angle: z.number(),
  sprint: z.boolean().default(false),
  mounted: z.boolean().default(false),
  dt: z.number().min(0).max(0.1)
});

export const WorldInteractPacketSchema = z.object({
  type: z.enum(['shrine', 'lever', 'chest', 'gate', 'break_wall', 'talk_npc', 'portal']),
  id: z.string(),
  x: z.number().optional(),
  y: z.number().optional()
});

export const CollectLootPacketSchema = z.object({
  lootId: z.string()
});

export const FastTravelPacketSchema = z.object({
  targetShrineId: z.string()
});

// Combat Packets
export const CombatActionPacketSchema = z.object({
  type: CombatActionTypeSchema,
  angle: z.number(),
  targetId: z.string().optional()
});

export const SwapCorePacketSchema = z.object({
  element: ElementTypeSchema
});

// Social Packets
export const SendChatPacketSchema = z.object({
  channel: z.enum(['world', 'zone', 'party', 'guild', 'whisper']),
  recipientName: z.string().optional(),
  text: z.string().min(1).max(200),
  itemLinkId: z.string().optional()
});

export const CreatePartyPacketSchema = z.object({
  name: z.string().max(30).optional()
});

export const InvitePartyPacketSchema = z.object({
  targetCharId: z.string()
});

export const RallyBeaconPacketSchema = z.object({
  x: z.number(),
  y: z.number()
});

export const TacticalPingPacketSchema = z.object({
  type: z.enum(['focus_boss', 'need_heal', 'link_ready', 'role_task', 'scout_here']),
  x: z.number(),
  y: z.number()
});

// Inventory, Tempering & Market
export const EquipItemPacketSchema = z.object({
  instanceId: z.string(),
  slot: z.enum(['weapon', 'armor', 'relic_1', 'relic_2', 'relic_3', 'relic_4', 'heart', 'core_1', 'core_2', 'core_3'])
});

export const TemperWeaponPacketSchema = z.object({
  instanceId: z.string()
});

export const OfferTithePacketSchema = z.object({
  shrineId: z.string(),
  tier: z.number().int().min(1).max(3)
});

export const MarketListPacketSchema = z.object({
  itemInstanceId: z.string(),
  priceShards: z.number().int().positive()
});

export const MarketBuyPacketSchema = z.object({
  listingId: z.string()
});

export type RegisterPacket = z.infer<typeof RegisterPacketSchema>;
export type LoginPacket = z.infer<typeof LoginPacketSchema>;
export type PlayerInputPacket = z.infer<typeof PlayerInputPacketSchema>;
export type CombatActionPacket = z.infer<typeof CombatActionPacketSchema>;
export type SendChatPacket = z.infer<typeof SendChatPacketSchema>;
