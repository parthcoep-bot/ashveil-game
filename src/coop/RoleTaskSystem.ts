// ============================================================================
// AETHERIA: SHATTERED SPIRE - 6-HERO ROLE-SPECIFIC CO-OP TASK SYSTEM
// ============================================================================
// Governs role-locked world obstacles, synchronized 6-seal co-op vaults,
// safe-cone shielding, and solo/small-party AI helper failsafes.

import { CoopVaultDef, Enemy, HeroId, Particle, Player, RoleObstacle } from '../types';
import { HEROES } from '../heroes';

export class RoleTaskSystem {
  public obstacles: Map<string, RoleObstacle[]> = new Map();
  public activeVault?: CoopVaultDef;
  public vaultTimer = 0;
  public vaultTimeLimit = 6.0;

  constructor() {
    this.initWorldObstacles();
  }

  // Populate deterministic role tasks for each of the 10 Mega Realms
  private initWorldObstacles() {
    const realms = [
      'realm_01_verdant_reach',
      'realm_02_whispering_canopy',
      'realm_03_cinderfall_wastes',
      'realm_04_sunken_sanctum',
      'realm_05_frostpeak_citadel',
      'realm_06_clockwork_gearhart',
      'realm_07_aether_spire',
      'realm_08_sunken_catacombs',
      'realm_09_crimson_badlands',
      'realm_10_astral_origin_core'
    ];

    for (const rId of realms) {
      const list: RoleObstacle[] = [
        {
          id: `obs_${rId}_kaelen_rift`,
          type: 'cyan_rift_wall',
          realmId: rId,
          x: 29500,
          y: 31000,
          radius: 36,
          solved: false,
          requiredHero: 'kaelen',
          label: 'Shimmering Cyan Rift Wall',
          hint: 'Only Kaelen can slice open with Eclipse Sever'
        },
        {
          id: `obs_${rId}_bram_megalith`,
          type: 'cracked_megalith',
          realmId: rId,
          x: 34500,
          y: 33000,
          radius: 40,
          solved: false,
          requiredHero: 'bram',
          label: 'Ancient Cracked Megalith',
          hint: 'Requires Bram heavy slam to shatter'
        },
        {
          id: `obs_${rId}_vespera_terminal`,
          type: 'architect_terminal',
          realmId: rId,
          x: 31000,
          y: 34500,
          radius: 32,
          solved: false,
          requiredHero: 'vespera',
          label: 'Locked Golden Architect Terminal',
          hint: "Requires Vespera's Root Access decryption"
        },
        {
          id: `obs_${rId}_tinker_rail`,
          type: 'broken_sky_rail',
          realmId: rId,
          x: 33000,
          y: 29500,
          radius: 36,
          solved: false,
          requiredHero: 'tinker',
          label: 'Damaged Sky-Rail Conduits',
          hint: 'Requires Tinker field engineering repair'
        },
        {
          id: `obs_${rId}_nyx_lasers`,
          type: 'stealth_laser_gate',
          realmId: rId,
          x: 30000,
          y: 33500,
          radius: 38,
          solved: false,
          requiredHero: 'nyx',
          label: 'Laser Security Portcullis',
          hint: 'Requires Nyx Shadow Veil to bypass and pull rear switch'
        }
      ];

      this.obstacles.set(rId, list);
    }
  }

  public getObstaclesForRealm(realmId: string): RoleObstacle[] {
    return this.obstacles.get(realmId) || [];
  }

  // Attempt to interact with or break a role obstacle
  public tryInteractObstacle(
    player: Player,
    obs: RoleObstacle,
    action: string
  ): { success: boolean; message: string } {
    if (obs.solved) return { success: false, message: 'Already completed.' };

    if (obs.type === 'cyan_rift_wall') {
      if (player.heroId === 'kaelen' && (action === 'skill' || action === 'ult')) {
        obs.solved = true;
        return { success: true, message: '⚔️ Kaelen severed the spatial rift!' };
      }
      return { success: false, message: 'Impenetrable rift! Only Kaelen can slice this with Eclipse Sever.' };
    }

    if (obs.type === 'cracked_megalith') {
      if (player.heroId === 'bram' && (action === 'skill' || action === 'ult' || action === 'combo_atk')) {
        obs.solved = true;
        return { success: true, message: '🛡️ Bram shattered the ancient megalith!' };
      }
      return { success: false, message: 'Reinforced megalith! Only Bram can break this stone.' };
    }

    if (obs.type === 'architect_terminal') {
      if (player.heroId === 'vespera' && action === 'interact') {
        obs.solved = true;
        return { success: true, message: "✨ Vespera decrypted the Architect's root terminal!" };
      }
      return { success: false, message: 'Encrypted terminal! Only Vespera can decrypt the syntax.' };
    }

    if (obs.type === 'broken_sky_rail') {
      if (player.heroId === 'tinker' && action === 'interact') {
        obs.solved = true;
        return { success: true, message: '🔧 Tinker repaired the Sky-Rail generator!' };
      }
      return { success: false, message: 'Broken machinery! Only Tinker has the tools to repair this.' };
    }

    if (obs.type === 'stealth_laser_gate') {
      if (player.heroId === 'nyx' && (player.invuln > 0 || player.dashTime > 0 || action === 'interact')) {
        obs.solved = true;
        return { success: true, message: '🗡️ Nyx slipped past the laser alarms and disabled the grid!' };
      }
      return { success: false, message: 'Lethal laser alarm! Only Nyx can shadow-slip to the rear lever.' };
    }

    return { success: false, message: 'Invalid action.' };
  }

  // Update synchronized 6-seal co-op vault
  public updateVault(
    vault: CoopVaultDef,
    players: Player[],
    dt: number
  ): { unlockedNow: boolean; resetNow: boolean } {
    if (vault.isUnlocked) return { unlockedNow: false, resetNow: false };

    if (!vault.activatedRoles) vault.activatedRoles = {};

    // Check which heroes are currently standing on vault sigils
    let anyActive = false;
    for (const p of players) {
      if (p.dead || p.isDowned) continue;
      const dist = Math.hypot(p.x - vault.x, p.y - vault.y);
      if (dist <= 75 && vault.requiredRoles.includes(p.heroId)) {
        vault.activatedRoles[p.heroId] = true;
        anyActive = true;
      }
    }

    // Timer countdown once at least one role is activated
    const activatedCount = Object.keys(vault.activatedRoles).length;
    if (activatedCount > 0) {
      this.vaultTimer += dt;

      // Check if all required roles are activated within 6 seconds
      const allDone = vault.requiredRoles.every(r => vault.activatedRoles?.[r]);
      if (allDone && this.vaultTimer <= this.vaultTimeLimit) {
        vault.isUnlocked = true;
        this.vaultTimer = 0;
        return { unlockedNow: true, resetNow: false };
      }

      // Expired: reset sigils
      if (this.vaultTimer > this.vaultTimeLimit) {
        vault.activatedRoles = {};
        this.vaultTimer = 0;
        return { unlockedNow: false, resetNow: true };
      }
    } else {
      this.vaultTimer = 0;
    }

    return { unlockedNow: false, resetNow: false };
  }

  // Bram Aegis Bastion Safe-Cone: protects teammates behind Bram from screen-wide boss attacks
  public isPlayerProtectedByAegisCone(player: Player, bram: Player, bossX: number, bossY: number): boolean {
    if (bram.heroId !== 'bram' || bram.cdSkill > 10.0 || bram.dead) return false;
    // Check if Bram is between player and boss
    const distToBram = Math.hypot(player.x - bram.x, player.y - bram.y);
    if (distToBram > 220) return false;

    // Angle from Boss to Bram
    const angBossToBram = Math.atan2(bram.y - bossY, bram.x - bossX);
    // Angle from Bram to Player
    const angBramToPlayer = Math.atan2(player.y - bram.y, player.x - bram.x);

    const diff = Math.abs(Math.atan2(Math.sin(angBramToPlayer - angBossToBram), Math.cos(angBramToPlayer - angBossToBram)));
    return diff < 0.95; // ~55 degree cone behind Bram
  }

  // Solo / Small-Party Failsafe: Summon Starfall AI ally to assist with role task
  public summonAIFailsafeHero(
    role: HeroId,
    targetX: number,
    targetY: number,
    existingPlayers: Record<string, Player>
  ): Player | null {
    // Check if hero already present
    const exists = Object.values(existingPlayers).some(p => p.heroId === role);
    if (exists) return null;

    const h = HEROES[role];
    const aiId = `ai_failsafe_${role}`;

    const aiPlayer: Player = {
      id: aiId,
      name: `${h.name} (AI)`,
      heroId: role,
      isAI: true,
      x: targetX + (Math.random() - 0.5) * 60,
      y: targetY + (Math.random() - 0.5) * 60,
      vx: 0,
      vy: 0,
      angle: 0,
      radius: 16,
      level: 25,
      xp: 0,
      xpNext: 1000,
      baseMaxHp: h.hp * 1.5,
      maxHp: h.hp * 1.5,
      hp: h.hp * 1.5,
      maxMp: 100,
      mp: 100,
      atk: h.atk,
      speed: h.speed,
      soulIntegrity: 6,
      equippedCores: [
        { id: `core_${h.element}`, element: h.element, name: `${h.element.toUpperCase()} Core`, icon: '✦', rank: 3, statBonus: {}, passiveDesc: '' },
        { id: `core_${h.element}_2`, element: h.element, name: `${h.element.toUpperCase()} Core`, icon: '✦', rank: 3, statBonus: {}, passiveDesc: '' },
        { id: `core_${h.element}_3`, element: h.element, name: `${h.element.toUpperCase()} Core`, icon: '✦', rank: 3, statBonus: {}, passiveDesc: '' }
      ],
      activeCoreIndex: 0,
      stamina: 100,
      maxStamina: 100,
      staminaRegenTimer: 0,
      poise: 100,
      maxPoise: 100,
      isStaggered: false,
      staggerTimer: 0,
      isParrying: false,
      parryWindowTimer: 0,
      parryRecoveryTimer: 0,
      riposteWindowTimer: 0,
      comboStep: 0,
      comboTimer: 0,
      comboBuffered: false,
      isExecuting: false,
      executionTimer: 0,
      weapon: {
        id: `wpn_${role}`,
        name: `${h.name}'s Signature`,
        level: 3,
        baseAtk: 25,
        atkBonusPerLevel: 5,
        specialTrait: 'Party Resonator',
        rarity: 'rare'
      },
      equippedRelics: [],
      materials: {},
      inventoryItems: {},
      relicBonuses: {},
      lockedTargetId: null,
      isDowned: false,
      downedTimer: 0,
      revivingTargetId: null,
      reviveProgress: 0,
      cdAtk: 0,
      cdDash: 0,
      cdSkill: 0,
      cdUlt: 0,
      cdDrone: 0,
      dashTime: 0,
      invuln: 0,
      shield: 40,
      buffAtk: 0,
      buffSpd: 0,
      shadowCrit: false,
      mechaTime: 0,
      dead: false,
      respawnTimer: 0,
      lastShrine: { x: targetX, y: targetY },
      anim: 0,
      swingAnim: 0
    };

    return aiPlayer;
  }
}
