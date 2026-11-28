// ============================================================================
// AETHERIA: SHATTERED SPIRE — MULTI-CHANNEL GOTHIC CHAT PANEL
// ============================================================================

import { ChatMessage } from '../../shared/types/mmo';

export class ChatPanel {
  private container: HTMLElement;
  private messagesContainer: HTMLElement | null = null;
  private inputEl: HTMLInputElement | null = null;
  private activeChannel: ChatMessage['channel'] = 'world';
  public isFocused = false;

  public onSendMessage?: (channel: ChatMessage['channel'], text: string, itemLinkId?: string) => void;
  public onTriggerEmote?: (type: 'bow' | 'cheer' | 'kneel' | 'taunt' | 'sit') => void;

  constructor(containerId = 'mmoChatBox') {
    let el = document.getElementById(containerId);
    if (!el) {
      el = document.createElement('div');
      el.id = containerId;
      document.body.appendChild(el);
    }
    this.container = el;
    this.render();
  }

  private render() {
    this.container.innerHTML = `
      <div id="chatWrapper" style="position:fixed;bottom:20px;left:20px;width:380px;height:240px;background:rgba(8,12,20,0.85);backdrop-filter:blur(6px);border:1px solid #334155;border-radius:4px;display:flex;flex-direction:column;z-index:9000;font-family:'Crimson Pro',serif;box-shadow:0 0 20px rgba(0,0,0,0.8);">
        <!-- Channel Tabs -->
        <div style="display:flex;background:#05070a;border-bottom:1px solid #1e293b;padding:4px 8px;gap:6px;font-family:'Cinzel';font-size:11px;">
          <button class="chat-tab" data-ch="world" style="background:none;border:none;color:#fde047;cursor:pointer;font-weight:bold;padding:2px 6px;">[WORLD]</button>
          <button class="chat-tab" data-ch="zone" style="background:none;border:none;color:#94a3b8;cursor:pointer;padding:2px 6px;">[ZONE]</button>
          <button class="chat-tab" data-ch="party" style="background:none;border:none;color:#38bdf8;cursor:pointer;padding:2px 6px;">[PARTY]</button>
          <button class="chat-tab" data-ch="guild" style="background:none;border:none;color:#4ade80;cursor:pointer;padding:2px 6px;">[GUILD]</button>
          <button class="chat-tab" data-ch="whisper" style="background:none;border:none;color:#c084fc;cursor:pointer;padding:2px 6px;">[WHISPER]</button>
        </div>

        <!-- Messages Feed -->
        <div id="chatMessages" style="flex:1;overflow-y:auto;padding:8px 12px;display:flex;flex-direction:column;gap:4px;font-size:14px;color:#cbd5e1;line-height:1.35;">
          <div style="color:#c8a45d;font-style:italic;font-size:13px;">Welcome to Aetheria: Shattered Spire. Press [ENTER] to chat.</div>
        </div>

        <!-- Quick Emote Bar -->
        <div style="display:flex;background:#090d15;border-top:1px solid #1e293b;padding:3px 8px;gap:4px;font-family:'Cinzel';font-size:10px;align-items:center;">
          <span style="color:#64748b;margin-right:2px;">EMOTE:</span>
          ${(['bow', 'cheer', 'kneel', 'taunt', 'sit'] as const).map(em => `
            <button class="btn-emote" data-em="${em}" style="background:#131b2a;border:1px solid #334155;color:#fde047;border-radius:2px;padding:2px 5px;cursor:pointer;font-family:'Cinzel';font-size:10px;">/${em}</button>
          `).join('')}
        </div>

        <!-- Input Bar (Never steals WASD when unfocused!) -->
        <form id="chatForm" style="display:flex;border-top:1px solid #1e293b;background:#05070a;padding:4px 8px;">
          <input id="chatInput" type="text" maxlength="200" placeholder="Type message... (Press Enter)" style="flex:1;background:none;border:none;color:#fff;font-family:'JetBrains Mono';font-size:12px;outline:none;" />
          <button type="submit" style="background:#854d0e;border:none;color:#fef08a;font-family:'Cinzel';font-size:11px;padding:4px 8px;cursor:pointer;">SEND</button>
        </form>
      </div>
    `;

    this.messagesContainer = document.getElementById('chatMessages');
    this.inputEl = document.getElementById('chatInput') as HTMLInputElement;

    // Track focus state so game controls don't trigger while typing
    this.inputEl.onfocus = () => { this.isFocused = true; };
    this.inputEl.onblur = () => { this.isFocused = false; };

    // Enter key toggle
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        if (!this.isFocused) {
          e.preventDefault();
          this.inputEl?.focus();
        }
      } else if (e.key === 'Escape') {
        if (this.isFocused) {
          this.inputEl?.blur();
        }
      }
    });

    // Form submit
    const form = document.getElementById('chatForm') as HTMLFormElement;
    form.onsubmit = (e) => {
      e.preventDefault();
      const text = this.inputEl?.value.trim();
      if (text && this.onSendMessage) {
        this.onSendMessage(this.activeChannel, text);
        this.inputEl!.value = '';
        this.inputEl!.blur();
      }
    };

    // Tab buttons
    this.container.querySelectorAll('.chat-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        this.activeChannel = tab.getAttribute('data-ch') as any;
        this.container.querySelectorAll('.chat-tab').forEach(t => (t as HTMLElement).style.fontWeight = 'normal');
        (tab as HTMLElement).style.fontWeight = 'bold';
      });
    });

    // Emote buttons
    this.container.querySelectorAll('.btn-emote').forEach(btn => {
      btn.addEventListener('click', () => {
        const em = btn.getAttribute('data-em') as any;
        if (em && this.onTriggerEmote) {
          this.onTriggerEmote(em);
        } else if (em && this.onSendMessage) {
          this.onSendMessage(this.activeChannel, `/${em}`);
        }
      });
    });
  }

  public addMessage(msg: ChatMessage) {
    if (!this.messagesContainer) return;
    const div = document.createElement('div');
    const color = msg.channel === 'party' ? '#38bdf8' :
                  msg.channel === 'guild' ? '#4ade80' :
                  msg.channel === 'whisper' ? '#c084fc' :
                  msg.channel === 'system' ? '#f59e0b' : '#fde047';

    div.innerHTML = `
      <span style="color:${color};font-weight:bold;font-size:12px;">[${msg.channel.toUpperCase()}]</span>
      ${msg.senderGuildTag ? `<span style="color:#4ade80;font-size:11px;">&lt;${msg.senderGuildTag}&gt;</span>` : ''}
      <span style="color:#e2e8f0;font-weight:bold;">${msg.senderName}:</span>
      <span>${msg.text}</span>
      ${msg.itemLink ? `<span style="color:#fde047;border:1px solid #ca8a04;padding:1px 4px;font-size:11px;border-radius:2px;cursor:pointer;">[${msg.itemLink.name} +${msg.itemLink.upgradeLevel}]</span>` : ''}
    `;
    this.messagesContainer.appendChild(div);
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }
}
