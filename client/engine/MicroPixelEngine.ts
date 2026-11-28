// ============================================================================
// AETHERIA: SHATTERED SPIRE — MICRO-PIXEL ANATOMICAL ANIMATOR
// ============================================================================
// Guarantees:
// - Zero flat circles/balls or raw rectangles for characters or bosses
// - Zero permanent yellow rings (rings appear only on active parry/shield)
// - Facing direction strictly matches movement / attack angle
// - Synchronized weapon swinging in-hand (zero floating random weapons)

export interface MicroPixelRenderConfig {
  x: number;
  y: number;
  facing: number; // 1 = right, -1 = left
  angle: number;
  animState: string; // 'idle' | 'walk' | 'run' | 'attack' | 'parry' | 'downed'
  animTimer: number;
  comboStep?: number; // 1, 2, 3
  isParrying?: boolean;
  colors: { primary: string; accent: string };
  weaponColor?: string;
  weaponUpgradeLevel?: number; // +7 to +10 emits prestigious orbiting sparks
  isBoss?: boolean;
  emote?: {
    type: 'bow' | 'cheer' | 'kneel' | 'taunt' | 'sit';
    startedAt: number;
    durationMs: number;
  };
}

export class MicroPixelEngine {
  public static renderHero(ctx: CanvasRenderingContext2D, cfg: MicroPixelRenderConfig) {
    ctx.save();
    ctx.translate(Math.round(cfg.x), Math.round(cfg.y));
    ctx.scale(cfg.facing, 1);
    ctx.imageSmoothingEnabled = false;

    const t = cfg.animTimer;
    const isMoving = cfg.animState === 'walk' || cfg.animState === 'run';
    const moveFreq = cfg.animState === 'run' ? 14 : 9;

    // 1. Procedural Walk/Run Leg Bobbing
    const legOffset = isMoving ? Math.sin(t * moveFreq) * 5 : 0;
    const bodyBob = isMoving ? Math.abs(Math.sin(t * moveFreq)) * 2 : Math.sin(t * 3) * 1;

    // 2. Flowing Cape (Back layer)
    const capeFlutter = isMoving ? Math.sin(t * moveFreq * 1.2) * 6 : Math.sin(t * 2) * 2;
    ctx.fillStyle = cfg.colors.primary;
    ctx.beginPath();
    ctx.moveTo(-10, -22 + bodyBob);
    ctx.lineTo(-24 - Math.abs(capeFlutter), 14);
    ctx.lineTo(-6, 12);
    ctx.closePath();
    ctx.fill();

    // 3. Legs & Iron Boots
    ctx.fillStyle = '#0f172a';
    // Back leg
    ctx.fillRect(-8 - legOffset * 0.6, 6, 6, 14);
    ctx.fillStyle = '#334155';
    ctx.fillRect(-8 - legOffset * 0.6, 16, 7, 5); // boot
    // Front leg
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(2 + legOffset * 0.6, 6, 6, 14);
    ctx.fillStyle = '#475569';
    ctx.fillRect(2 + legOffset * 0.6, 16, 7, 5); // boot

    // 4. Torso & Gothic Armor
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-10, -20 + bodyBob, 20, 24);
    // Gold/Trim Inlay
    ctx.fillStyle = cfg.colors.accent;
    ctx.fillRect(-6, -16 + bodyBob, 12, 3);
    ctx.fillRect(-2, -13 + bodyBob, 4, 12);

    // 5. Helmet & Visor
    ctx.fillStyle = '#334155';
    ctx.fillRect(-8, -34 + bodyBob, 16, 14);
    // Glowing Anime Visor Eye
    ctx.fillStyle = cfg.colors.accent;
    ctx.fillRect(0, -28 + bodyBob, 8, 3);

    // 6. In-Hand Weapon Rigging (Synced with 3-hit combo chain, Parry & Emotes)
    const isEmoting = cfg.emote && (Date.now() - cfg.emote.startedAt < cfg.emote.durationMs);
    ctx.save();
    if (cfg.animState === 'attack') {
      const step = cfg.comboStep || 1;
      const swingProgress = Math.min(1, Math.max(0, (t % 0.3) / 0.3));
      let swingAngle = 0;
      if (step === 1) {
        // Horizontal forward slash (-40 deg to +60 deg)
        swingAngle = -0.6 + swingProgress * 1.8;
      } else if (step === 2) {
        // Upward diagonal undercut (+70 deg to -50 deg)
        swingAngle = 1.2 - swingProgress * 2.0;
      } else {
        // Heavy 360 spin plunge
        swingAngle = -2.0 + swingProgress * Math.PI * 2;
      }
      ctx.translate(6, -10 + bodyBob);
      ctx.rotate(swingAngle);
      // Blade
      ctx.fillStyle = cfg.weaponColor || cfg.colors.accent;
      ctx.fillRect(0, -32, 5, 34);
      // Crossguard & Hilt
      ctx.fillStyle = '#c8a45d';
      ctx.fillRect(-4, 0, 13, 4);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, 4, 4, 8);
    } else if (cfg.isParrying) {
      // Crisp 45-degree defensive parry poise
      ctx.translate(8, -12 + bodyBob);
      ctx.rotate(-0.75);
      ctx.fillStyle = cfg.weaponColor || cfg.colors.accent;
      ctx.fillRect(0, -28, 5, 32);
      ctx.fillStyle = '#c8a45d';
      ctx.fillRect(-4, 0, 13, 4);
    } else if (isEmoting && cfg.emote) {
      ctx.translate(8, -8 + bodyBob);
      if (cfg.emote.type === 'cheer') {
        // Sword raised straight up into the air triumphantly!
        ctx.rotate(-2.4 + Math.sin(t * 8) * 0.15);
        ctx.fillStyle = cfg.weaponColor || cfg.colors.accent;
        ctx.fillRect(0, -32, 5, 34);
        ctx.fillStyle = '#c8a45d';
        ctx.fillRect(-4, 0, 13, 4);
      } else if (cfg.emote.type === 'bow' || cfg.emote.type === 'kneel') {
        // Sword held point-down into stone in solemn devotion
        ctx.rotate(1.57);
        ctx.fillStyle = cfg.weaponColor || cfg.colors.accent;
        ctx.fillRect(0, -28, 4, 30);
        ctx.fillStyle = '#c8a45d';
        ctx.fillRect(-3, 0, 10, 3);
      } else if (cfg.emote.type === 'taunt') {
        // Beckoning blade pointed forward horizontally
        ctx.rotate(0.05 + Math.sin(t * 6) * 0.1);
        ctx.fillStyle = cfg.weaponColor || cfg.colors.accent;
        ctx.fillRect(0, -30, 5, 32);
        ctx.fillStyle = '#c8a45d';
        ctx.fillRect(-4, 0, 13, 4);
      } else {
        // Sit: sword resting flat
        ctx.rotate(1.5);
        ctx.fillStyle = cfg.weaponColor || cfg.colors.accent;
        ctx.fillRect(0, -24, 4, 26);
      }
    } else {
      // Idle / Running ready grip
      ctx.translate(10, -6 + bodyBob);
      ctx.rotate(0.35 + (isMoving ? Math.sin(t * moveFreq) * 0.15 : 0));
      ctx.fillStyle = cfg.weaponColor || cfg.colors.accent;
      ctx.fillRect(0, -26, 4, 28);
      ctx.fillStyle = '#c8a45d';
      ctx.fillRect(-3, 0, 10, 3);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, 3, 3, 6);
    }
    ctx.restore();

    // 7. Active Parry Gold Flash Ring (ONLY appears while parrying, NEVER permanent!)
    if (cfg.isParrying) {
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, -8, 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 7.5 Tempered Weapon Prestige Auras (+7 to +10)
    if (cfg.weaponUpgradeLevel && cfg.weaponUpgradeLevel >= 7) {
      ctx.save();
      const sparkCount = cfg.weaponUpgradeLevel >= 10 ? 5 : 3;
      const auraColor = cfg.weaponUpgradeLevel >= 10 ? '#fde047' : '#38bdf8';
      ctx.fillStyle = auraColor;
      ctx.shadowColor = auraColor;
      ctx.shadowBlur = 8;
      for (let s = 0; s < sparkCount; s++) {
        const sparkAngle = t * 4 + (s * (Math.PI * 2 / sparkCount));
        const sparkR = 10 + Math.sin(t * 6 + s) * 3;
        const sx = 10 + Math.cos(sparkAngle) * sparkR;
        const sy = -18 + Math.sin(sparkAngle) * (sparkR * 0.6);
        ctx.fillRect(sx - 1, sy - 1, 2.5, 2.5);
      }
      ctx.restore();
    }

    // 8. Floating Gothic Emote Badge
    if (isEmoting && cfg.emote) {
      ctx.save();
      ctx.scale(cfg.facing, 1); // unflip facing
      const badgeY = -52 + Math.sin(t * 3.5) * 2;
      const emoteLabels: Record<string, string> = {
        bow: 'BOW', cheer: 'CHEER', kneel: 'KNEEL', taunt: 'TAUNT', sit: 'REST'
      };
      const emoteIcons: Record<string, string> = {
        bow: '🙇', cheer: '⚔️', kneel: '🧎', taunt: '🗡️', sit: '🧘'
      };
      const badgeText = `${emoteIcons[cfg.emote.type] || '⚔️'} ${emoteLabels[cfg.emote.type] || 'EMOTE'}`;
      ctx.font = 'bold 10px "Cinzel", serif';
      const tw = ctx.measureText(badgeText).width;
      const bw = tw + 14;

      ctx.fillStyle = 'rgba(10, 14, 22, 0.9)';
      ctx.fillRect(-bw / 2, badgeY - 8, bw, 16);
      ctx.strokeStyle = '#c8a45d';
      ctx.lineWidth = 1;
      ctx.strokeRect(-bw / 2, badgeY - 8, bw, 16);

      ctx.fillStyle = '#fde047';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeText, 0, badgeY);
      ctx.restore();
    }

    ctx.restore();
  }

  public static renderEnemy(ctx: CanvasRenderingContext2D, enemy: any, time: number) {
    ctx.save();
    ctx.translate(Math.round(enemy.x), Math.round(enemy.y));

    // Handle Training Dummies
    if (enemy.archetype === 'training_dummy_dps' || enemy.archetype === 'training_dummy_parry') {
      ctx.imageSmoothingEnabled = false;

      // 1. Cobblestone Base & Iron Mount
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-14, 10, 28, 8);
      ctx.fillStyle = '#334155';
      ctx.fillRect(-10, 6, 20, 5);

      // 2. Heavy Oak Post
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-6, -18, 12, 26);
      ctx.fillStyle = '#475569';
      ctx.fillRect(-7, -4, 14, 4);

      // 3. Woven Straw Torso & Studded Armor
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-12, -26, 24, 22);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-8, -24, 16, 16);
      ctx.fillStyle = '#c8a45d';
      ctx.fillRect(-4, -20, 8, 8);

      // 4. Wooden Cross-Armature
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-22, -22, 44, 6);

      // 5. Training Head & Target Mask
      ctx.fillStyle = '#b45309';
      ctx.fillRect(-8, -38, 16, 14);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-2, -34, 4, 8);
      ctx.fillRect(-4, -32, 8, 4);

      // DPS Dummy: Render Live 5-second Rolling DPS overhead
      if (enemy.archetype === 'training_dummy_dps') {
        const dps = Math.round(enemy.rollingDps || 0);
        const label = `DPS: ${dps.toLocaleString()}`;
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        const tw = ctx.measureText(label).width;
        const bw = tw + 16;
        const badgeY = -52 + Math.sin(time * 3) * 2;

        ctx.fillStyle = 'rgba(10, 14, 22, 0.92)';
        ctx.fillRect(-bw / 2, badgeY - 8, bw, 18);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1;
        ctx.strokeRect(-bw / 2, badgeY - 8, bw, 18);

        ctx.fillStyle = '#fde047';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, 0, badgeY + 1);
      }

      // Parry Practice Dummy: Practice Sword & Amber Telegraph
      if (enemy.archetype === 'training_dummy_parry') {
        ctx.save();
        ctx.translate(14, -22);
        ctx.rotate(-0.6);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(0, -28, 5, 30);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-3, 0, 11, 4);
        ctx.restore();

        ctx.font = 'bold 10px "Cinzel", serif';
        const label = enemy.staggered ? 'POISE BROKEN! [RIPOSTED]' : 'PARRY DUMMY [RMB DEFLECT]';
        const tw = ctx.measureText(label).width;
        const bw = tw + 14;
        const badgeY = -54;

        ctx.fillStyle = enemy.staggered ? 'rgba(30, 58, 138, 0.9)' : 'rgba(10, 14, 22, 0.9)';
        ctx.fillRect(-bw / 2, badgeY - 8, bw, 16);
        ctx.strokeStyle = enemy.staggered ? '#38bdf8' : '#eab308';
        ctx.lineWidth = 1;
        ctx.strokeRect(-bw / 2, badgeY - 8, bw, 16);

        ctx.fillStyle = enemy.staggered ? '#38bdf8' : '#fde047';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, 0, badgeY);

        // Amber Telegraph Ring
        if (enemy.telegraph && enemy.telegraph.type === 'amber_parryable') {
          const prog = enemy.telegraph.chargeProgress || 0;
          const rad = enemy.telegraph.radius || 50;

          ctx.save();
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2.5;
          ctx.shadowColor = '#fde047';
          ctx.shadowBlur = 12;

          ctx.beginPath();
          ctx.ellipse(0, 12, rad, rad * 0.55, 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = `rgba(253, 224, 71, ${0.12 + 0.28 * prog})`;
          ctx.beginPath();
          ctx.ellipse(0, 12, rad * prog, rad * 0.55 * prog, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      ctx.restore();
      return;
    }

    const facing = Math.cos(enemy.angle || 0) >= 0 ? 1 : -1;
    ctx.scale(facing, 1);
    ctx.imageSmoothingEnabled = false;

    const bob = Math.sin(time * 6 + enemy.x) * 2;

    // Body
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-12, -24 + bob, 24, 24);

    // Armor trim based on element
    ctx.fillStyle = enemy.element === 'pyre' ? '#ef4444' : enemy.element === 'volt' ? '#eab308' : '#78716c';
    ctx.fillRect(-8, -20 + bob, 16, 4);

    // Horns / Helmet
    ctx.fillStyle = '#44403c';
    ctx.fillRect(-10, -32 + bob, 20, 10);

    // Eyes
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(2, -28 + bob, 6, 3);

    // Weapon
    ctx.fillStyle = '#a8a29e';
    ctx.fillRect(10, -22 + bob, 4, 26);

    ctx.restore();
  }
}
