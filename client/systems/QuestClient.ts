// ============================================================================
// AETHERIA: SHATTERED SPIRE — NARRATIVE & QUEST CLIENT TRACKER
// ============================================================================

export interface QuestObjective {
  id: string;
  description: string;
  currentCount: number;
  targetCount: number;
  completed: boolean;
}

export interface QuestDef {
  id: string;
  act: number;
  title: string;
  summary: string;
  objectives: QuestObjective[];
  state: 'active' | 'completed' | 'turned_in';
}

export class QuestClient {
  public quests: QuestDef[] = [];
  public activeQuest: QuestDef | null = null;
  private trackerEl: HTMLElement | null = null;

  constructor(trackerId = 'objectiveTracker') {
    this.trackerEl = document.getElementById(trackerId);
  }

  public init(quests: QuestDef[]) {
    this.quests = quests;
    this.activeQuest = quests.find(q => q.state === 'active') || quests[0] || null;
    this.renderTracker();
  }

  public advanceObjective(objectiveId: string, count = 1) {
    if (!this.activeQuest) return;
    const obj = this.activeQuest.objectives.find(o => o.id === objectiveId);
    if (obj && !obj.completed) {
      obj.currentCount = Math.min(obj.targetCount, obj.currentCount + count);
      if (obj.currentCount >= obj.targetCount) {
        obj.completed = true;
      }
      this.renderTracker();
    }
  }

  public renderTracker() {
    if (!this.trackerEl) {
      let el = document.getElementById('objectiveTracker');
      if (!el) {
        el = document.createElement('div');
        el.id = 'objectiveTracker';
        document.body.appendChild(el);
      }
      this.trackerEl = el;
    }

    if (!this.activeQuest) {
      this.trackerEl.innerHTML = '';
      return;
    }

    this.trackerEl.innerHTML = `
      <div style="position:fixed;top:80px;right:20px;width:280px;background:rgba(8,12,20,0.85);backdrop-filter:blur(6px);border:1px solid #334155;border-radius:4px;padding:12px;font-family:'Cinzel',serif;color:#f1f5f9;z-index:8500;box-shadow:0 0 15px rgba(0,0,0,0.6);">
        <div style="font-size:11px;color:#c8a45d;letter-spacing:1px;text-transform:uppercase;">ACT ${this.activeQuest.act} QUEST</div>
        <div style="font-weight:bold;font-size:14px;color:#fff;margin:2px 0 6px;">${this.activeQuest.title}</div>
        <div style="font-family:'Crimson Pro';font-size:12px;color:#94a3b8;margin-bottom:8px;line-height:1.3;">${this.activeQuest.summary}</div>
        
        <div style="display:flex;flex-direction:column;gap:4px;font-family:'JetBrains Mono';font-size:11px;">
          ${this.activeQuest.objectives.map(o => `
            <div style="color:${o.completed ? '#4ade80' : '#cbd5e1'};">
              ${o.completed ? '✓' : '○'} ${o.description} (${o.currentCount}/${o.targetCount})
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
}
