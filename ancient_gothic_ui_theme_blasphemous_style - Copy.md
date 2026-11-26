/\* ============================================================================
AETHERIA: SHATTERED SPIRE — ANCIENT GOTHIC UI/UX THEME (BLASPHEMOUS STYLE)
Replaces generic cyan/blue SaaS cards with tarnished gold, weathered stone,
dried blood crimson, bone parchment, and wrought-iron engraved frames.
============================================================================ \*/

@import url('https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@700;900&family=Cinzel:wght@600;700;800&family=EB+Garamond:ital,wght@0,500;0,600;1,500&display=swap');

:root {
/\* Ancient Gothic Color Palette */
--stone-void:       #0a0807;
--stone-dark:       #14110f;
--stone-panel:      #1c1714;
--stone-elevated:   #26201b;
--iron-border:      #3d332a;
--gold-antique:     #c8a45d;
--gold-bright:      #e6c886;
--gold-dim:         #786035;
--crimson-dried:    #6b1414;
--crimson-blood:    #991b1b;
--crimson-bright:   #b91c1c;
--aether-aged:      #3b6e75; /* Muted ancient verdigris-teal, not neon cyan \*/
--aether-glow:      #67a5ad;
--parchment-bone:   #e5dcc5;
--parchment-muted:  #a89d86;
--olive-moss:       #3d4f38;
}

* {
  box-sizing: border-box;
  user-select: none;
  \-webkit-user-select: none;
  }

html, body {
margin: 0;
padding: 0;
width: 100%;
height: 100%;
overflow: hidden;
background-color: var(--stone-void);
color: var(--parchment-bone);
font-family: 'EB Garamond', Georgia, serif;
}

.font-title, .font-anime, h1, h2, h3 {
font-family: 'Cinzel', serif;
letter-spacing: 0.08em;
}

/\* ============================================================================

1. ENGRAVED STONE & WROUGHT-IRON PANELS (Sharp Gothic Corners, Zero SaaS Glow)
   ============================================================================ */
   .gothic-panel,
   .aether-panel,
   .fantasy-panel {
   background:
   radial-gradient(circle at 50% 0%, rgba(200, 164, 93, 0.06), transparent 65%),
   linear-gradient(180deg, rgba(28, 23, 20, 0.96) 0%, rgba(14, 11, 10, 0.98) 100%) !important;
   border: 2px solid var(--iron-border) !important;
   border-radius: 2px !important; /* Sharp architectural stone, NOT rounded-2xl \*/
   box-shadow:
   0 12px 32px rgba(0, 0, 0, 0.88),
   inset 0 0 0 1px rgba(200, 164, 93, 0.22),
   inset 0 2px 12px rgba(0, 0, 0, 0.75) !important;
   backdrop-filter: none !important;
   position: relative;
   }

/\* Corner Rivet / Filigree Accents \*/
.gothic-panel::before,
.gothic-panel::after {
content: '';
position: absolute;
width: 7px;
height: 7px;
border: 1.5px solid var(--gold-antique);
pointer-events: none;
}
.gothic-panel::before { top: -2px; left: -2px; border-right: none; border-bottom: none; }
.gothic-panel::after  { bottom: -2px; right: -2px; border-left: none; border-top: none; }

/\* ============================================================================
2\. ANCIENT ENGRAVED BUTTONS
============================================================================ \*/
.gothic-btn,
.aether-btn,
.fantasy-btn {
font-family: 'Cinzel', serif;
font-weight: 700;
text-transform: uppercase;
letter-spacing: 0.14em;
color: var(--parchment-bone) !important;
background: linear-gradient(180deg, #2b221b 0%, #17120e 100%) !important;
border: 1.5px solid var(--gold-dim) !important;
border-radius: 2px !important;
box-shadow:
0 4px 10px rgba(0, 0, 0, 0.8),
inset 0 1px 0 rgba(230, 200, 134, 0.2) !important;
transition: border-color 0.15s ease, background 0.15s ease, transform 0.1s ease;
cursor: pointer;
}

.gothic-btn:hover,
.aether-btn:hover,
.fantasy-btn:hover {
border-color: var(--gold-bright) !important;
background: linear-gradient(180deg, #3c2f24 0%, #201812 100%) !important;
color: var(--gold-bright) !important;
box-shadow: 0 0 14px rgba(200, 164, 93, 0.25) !important;
}

.gothic-btn:active,
.aether-btn:active {
transform: translateY(1px);
}

.gothic-btn-crimson {
background: linear-gradient(180deg, #6b1414 0%, #3b0a0a 100%) !important;
border-color: #a83232 !important;
}
.gothic-btn-crimson:hover {
background: linear-gradient(180deg, #8a1c1c 0%, #4d0d0d 100%) !important;
border-color: var(--gold-antique) !important;
}

/\* ============================================================================
3\. LOBBY / TITLE SCREEN (Authentic Dark-Gothic Cathedral Aesthetic)
============================================================================ \*/
#lobbyOverlay {
background:
radial-gradient(ellipse at 50% 25%, rgba(107, 20, 20, 0.22) 0%, rgba(10, 8, 7, 0.96) 72%),
#0a0807 !important;
}

#lobbyOverlay h1 {
font-family: 'Cinzel Decorative', 'Cinzel', serif !important;
color: var(--gold-antique) !important;
background: linear-gradient(180deg, #f3e2b8 0%, #c8a45d 55%, #785b2c 100%) !important;
\-webkit-background-clip: text !important;
\-webkit-text-fill-color: transparent !important;
text-shadow: 0 4px 20px rgba(0, 0, 0, 0.9);
letter-spacing: 0.14em;
}

.hero-card,
.class-card {
background: linear-gradient(180deg, #1a1512 0%, #100d0b 100%) !important;
border: 1.5px solid #332a22 !important;
border-radius: 2px !important;
color: var(--parchment-bone) !important;
}

.hero-card:hover,
.class-card:hover {
border-color: var(--gold-dim) !important;
background: linear-gradient(180deg, #241d18 0%, #15110e 100%) !important;
}

.hero-card.selected,
.class-card.selected {
border-color: var(--gold-bright) !important;
background: linear-gradient(180deg, #2c2118 0%, #17110d 100%) !important;
box-shadow: inset 0 0 18px rgba(200, 164, 93, 0.16), 0 0 12px rgba(200, 164, 93, 0.22) !important;
}

input\[type="text"\] {
background: #0d0a09 !important;
border: 1.5px solid var(--iron-border) !important;
border-radius: 2px !important;
color: var(--parchment-bone) !important;
font-family: 'Cinzel', serif;
}
input\[type="text"\]:focus {
border-color: var(--gold-antique) !important;
outline: none !important;
}

/\* ============================================================================
4\. NON-OVERLAPPING IN-GAME HUD LAYOUT (Fixes All Screenshot Overlaps)
============================================================================ \*/
#hudOverlay {
pointer-events: none;
position: fixed;
inset: 0;
z-index: 30;
}

/\* Top-Left: Compact Blasphemous-Style Vitality Frame \*/
.hud-top-left {
position: fixed;
top: 14px;
left: 14px;
width: 268px;
display: flex;
flex-direction: column;
gap: 8px;
pointer-events: auto;
}

/\* Health (Blood Crimson) & Fervour/Aether (Verdigris Teal) Bars \*/
.bar-track {
width: 100%;
height: 11px;
background: #090706;
border: 1px solid #473b2e;
position: relative;
overflow: hidden;
}

.bar-hp-fill {
height: 100%;
background: linear-gradient(90deg, #5c0f0f 0%, #991b1b 65%, #c22828 100%) !important;
box-shadow: inset 0 1px 0 rgba(255, 200, 200, 0.25);
transition: width 0.14s ease;
}

.bar-mp-fill {
height: 100%;
background: linear-gradient(90deg, #1f4045 0%, #3b6e75 70%, #67a5ad 100%) !important;
transition: width 0.14s ease;
}

.bar-stamina-fill {
height: 100%;
background: linear-gradient(90deg, #4f411d 0%, #b59247 100%) !important;
transition: width 0.08s linear;
}

/\* Top-Center: Clean Non-Overlapping Realm Title & Boss Health Bar \*/
.hud-top-center {
position: fixed;
top: 14px;
left: 50%;
transform: translateX(-50%);
width: min(520px, 48vw);
display: flex;
flex-direction: column;
align-items: center;
gap: 6px;
pointer-events: none;
}

#realmPill {
background: linear-gradient(90deg, transparent, rgba(16, 12, 10, 0.92) 18%, rgba(16, 12, 10, 0.92) 82%, transparent) !important;
border: none !important;
border-top: 1px solid rgba(200, 164, 93, 0.45) !important;
border-bottom: 1px solid rgba(200, 164, 93, 0.45) !important;
border-radius: 0 !important;
color: var(--gold-bright) !important;
padding: 4px 28px !important;
font-family: 'Cinzel', serif;
letter-spacing: 0.24em;
font-size: 12px;
}

/\* Blasphemous-Style Boss Bar (Bottom-Center or Clean Top-Center below Realm Pill) \*/
#bossHud {
width: 100%;
padding: 8px 14px !important;
border-color: var(--gold-dim) !important;
}

#bossNameText {
color: var(--gold-bright) !important;
font-family: 'Cinzel', serif;
text-transform: uppercase;
letter-spacing: 0.12em;
}

#bossHpBar {
background: linear-gradient(90deg, #520c0c 0%, #8f1616 70%, #c83e2b 100%) !important;
}

/\* Soul Fracture Diamonds (Aged Gold & Cracked Crimson) \*/
.soul-gem {
width: 11px !important;
height: 11px !important;
border: 1.5px solid var(--gold-antique) !important;
background: linear-gradient(135deg, #e6c886, #8f6b32) !important;
box-shadow: 0 0 6px rgba(200, 164, 93, 0.45) !important;
}
.soul-gem.fractured {
border-color: #6b1414 !important;
background: #1c0909 !important;
box-shadow: none !important;
}

/\* Bottom Skill Bar: Engraved Relic Slots \*/
#desktopSkillBar {
border: 2px solid var(--iron-border) !important;
border-radius: 2px !important;
background: rgba(14, 11, 10, 0.94) !important;
padding: 8px 12px !important;
}

#desktopSkillBar > div {
border-radius: 2px !important;
border-color: var(--gold-dim) !important;
background: #0c0908 !important;
}

/\* Hide noisy overlapping boss arrows when inside the top-left HUD zone \*/
.boss-compass-arrow {
z-index: 20;
pointer-events: none;
}

@media (max-width: 768px) {
.hud-top-left { width: 210px; top: 8px; left: 8px; }
.hud-top-center { width: 56vw; top: 8px; }
}