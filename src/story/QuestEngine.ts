// ============================================================================
// AETHERIA: SHATTERED SPIRE - QUEST & CUTSCENE STORY ENGINE
// ============================================================================
// Features:
// - Data-driven quest tracking (Main story Acts I–V + Hero personal questlines)
// - Episodic Anime Title Cards
// - Interactive Dialogue Cutscenes with Anime Portraits
// - Objective location radar and map markers

import questDataJson from '../data/quests.json';
import masterData from '../data/aetheria_master_data.json';

export const MASTER_DATA = masterData;
import { DialogueLine, HeroId, Player, QuestData } from '../types';

export class QuestEngine {
  public quests: QuestData[] = [];
  public activeCutscene: {
    dialogues: DialogueLine[];
    currentIndex: number;
    active: boolean;
    onComplete?: () => void;
  } | null = null;

  public titleCard: {
    text: string;
    subtext: string;
    timer: number;
    alpha: number;
  } | null = null;

  constructor() {
    this.quests = JSON.parse(JSON.stringify(questDataJson));
  }

  // Show Episodic Anime Title Card (e.g. entering new Realm or Act)
  public triggerTitleCard(text: string, subtext: string) {
    this.titleCard = {
      text,
      subtext,
      timer: 3.5,
      alpha: 1.0
    };
  }

  public update(dt: number) {
    if (this.titleCard) {
      this.titleCard.timer -= dt;
      if (this.titleCard.timer <= 0) {
        this.titleCard = null;
      } else if (this.titleCard.timer < 0.6) {
        this.titleCard.alpha = this.titleCard.timer / 0.6;
      }
    }
  }

  // Start Dialogue Cutscene
  public startCutscene(dialogues: DialogueLine[], onComplete?: () => void) {
    this.activeCutscene = {
      dialogues,
      currentIndex: 0,
      active: true,
      onComplete
    };
  }

  public advanceCutscene(): boolean {
    if (!this.activeCutscene || !this.activeCutscene.active) return false;
    this.activeCutscene.currentIndex++;
    if (this.activeCutscene.currentIndex >= this.activeCutscene.dialogues.length) {
      if (this.activeCutscene.onComplete) {
        this.activeCutscene.onComplete();
      }
      this.activeCutscene.active = false;
      this.activeCutscene = null;
      return false; // Finished
    }
    return true; // Still active
  }

  // Update Quest Objectives
  public onEvent(type: 'defeat' | 'explore' | 'interact' | 'talk', targetId: string, count = 1) {
    this.quests.forEach(q => {
      if (q.state !== 'active') return;
      q.objectives.forEach(obj => {
        if (!obj.completed && obj.type === type && (obj.targetId === targetId || !obj.targetId)) {
          obj.currentCount += count;
          if (obj.currentCount >= obj.targetCount) {
            obj.completed = true;
          }
        }
      });

      // Check if all objectives complete
      const allDone = q.objectives.every(o => o.completed);
      if (allDone) {
        q.state = 'completed';
        this.triggerTitleCard('QUEST COMPLETE', q.title);
      }
    });
  }

  // Render Episodic Title Card & Active Cutscene HUD
  public renderOverlay(ctx: CanvasRenderingContext2D, w: number, h: number) {
    // 1. Episodic Anime Title Card
    if (this.titleCard) {
      ctx.save();
      ctx.globalAlpha = this.titleCard.alpha;

      // Dark cinematic letterbox bars
      ctx.fillStyle = '#060a14';
      ctx.fillRect(0, 0, w, 60);
      ctx.fillRect(0, h - 60, w, 60);

      // Title Card Text
      ctx.font = '900 32px Inter, sans-serif';
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 10;
      ctx.fillText(this.titleCard.text, w / 2, h * 0.38);

      ctx.font = 'bold 16px Inter, sans-serif';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(this.titleCard.subtext, w / 2, h * 0.38 + 32);

      ctx.restore();
    }

    // 2. Interactive Dialogue Cutscene Box
    if (this.activeCutscene && this.activeCutscene.active) {
      const line = this.activeCutscene.dialogues[this.activeCutscene.currentIndex];
      if (!line) return;

      ctx.save();
      const boxW = Math.min(760, w - 40);
      const boxH = 150;
      const boxX = (w - boxW) / 2;
      const boxY = h - boxH - 70;

      // Box Background
      ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.roundRect(boxX, boxY, boxW, boxH, 12);
      ctx.fill();
      ctx.stroke();

      // Speaker Name Banner
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(boxX + 20, boxY - 14, 180, 26);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(line.speaker.toUpperCase(), boxX + 110, boxY + 4);

      // Dialogue Text
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '15px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(line.text, boxX + 24, boxY + 45, boxW - 48);

      // Advance prompt
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('Press [SPACE] or Click to Continue ➔', boxX + boxW - 20, boxY + boxH - 15);

      ctx.restore();
    }
  }
}
