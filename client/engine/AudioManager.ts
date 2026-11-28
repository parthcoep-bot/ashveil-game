// ============================================================================
// AETHERIA: SHATTERED SPIRE — STUDIO AUDIO MIXING, DSP DUCKING & FOLEY ENGINE
// ============================================================================

export class AudioManager {
  private static instance: AudioManager | null = null;
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;

  public masterVolume = 0.8;
  public musicVolume = 0.7;
  public sfxVolume = 0.9;
  public voiceVolume = 0.9;

  // 750ms grunt throttling
  private lastGruntTime: Map<string, number> = new Map();

  private constructor() {
    const initAudio = () => {
      if (!this.audioCtx) {
        const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtxClass) {
          this.audioCtx = new AudioCtxClass();
          this.setupBuses();
        }
      }
      window.removeEventListener('click', initAudio);
      window.removeEventListener('keydown', initAudio);
    };
    window.addEventListener('click', initAudio);
    window.addEventListener('keydown', initAudio);
  }

  public static getInstance(): AudioManager {
    if (!AudioManager.instance) AudioManager.instance = new AudioManager();
    return AudioManager.instance;
  }

  private setupBuses() {
    if (!this.audioCtx) return;
    const ctx = this.audioCtx;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.masterVolume, ctx.currentTime);
    this.masterGain.connect(ctx.destination);

    // Music Bus with Low-Pass Filter
    this.musicFilter = ctx.createBiquadFilter();
    this.musicFilter.type = 'lowpass';
    this.musicFilter.frequency.setValueAtTime(20000, ctx.currentTime);

    this.musicGain = ctx.createGain();
    this.musicGain.gain.setValueAtTime(this.musicVolume, ctx.currentTime);

    this.musicGain.connect(this.musicFilter);
    this.musicFilter.connect(this.masterGain);

    // SFX Bus
    this.sfxGain = ctx.createGain();
    this.sfxGain.gain.setValueAtTime(this.sfxVolume, ctx.currentTime);
    this.sfxGain.connect(this.masterGain);
  }

  /**
   * 1. Dynamic Music Ducking (-6dB over 120ms, hold 1.1s, swell back over 600ms)
   */
  public duckMusic(amountDb = 6, holdMs = 1100) {
    if (!this.audioCtx || !this.musicGain) return;
    const now = this.audioCtx.currentTime;
    const duckedGain = this.musicVolume * Math.pow(10, -amountDb / 20);

    // Duck over 120ms
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setValueAtTime(this.musicGain.gain.value, now);
    this.musicGain.gain.linearRampToValueAtTime(duckedGain, now + 0.12);

    // Swell back after hold
    setTimeout(() => {
      if (!this.audioCtx || !this.musicGain) return;
      const t = this.audioCtx.currentTime;
      this.musicGain.gain.cancelScheduledValues(t);
      this.musicGain.gain.setValueAtTime(this.musicGain.gain.value, t);
      this.musicGain.gain.linearRampToValueAtTime(this.musicVolume, t + 0.6);
    }, holdMs);
  }

  /**
   * 2. Low-HP & Pause Menu Low-Pass Muffle (Sweeps from 20kHz down to 900Hz)
   */
  public setLowPassMuffle(muffled: boolean) {
    if (!this.audioCtx || !this.musicFilter) return;
    const now = this.audioCtx.currentTime;
    const targetFreq = muffled ? 900 : 20000;
    this.musicFilter.frequency.cancelScheduledValues(now);
    this.musicFilter.frequency.setValueAtTime(this.musicFilter.frequency.value, now);
    this.musicFilter.frequency.exponentialRampToValueAtTime(targetFreq, now + 0.35);
  }

  /**
   * 3. Pitch-Randomized Procedural Foley (0.92 to 1.08 scale)
   */
  public playSound(sound: 'slash' | 'parry' | 'shrine' | 'bell' | 'execution') {
    if (!this.audioCtx) return;
    const ctx = this.audioCtx;
    const now = ctx.currentTime;
    const pitchScale = 0.92 + Math.random() * 0.16; // Randomize pitch 0.92..1.08

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(this.sfxGain || ctx.destination);

    if (sound === 'parry') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1400 * pitchScale, now);
      osc.frequency.exponentialRampToValueAtTime(800 * pitchScale, now + 0.18);
      gain.gain.setValueAtTime(0.9, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    } else if (sound === 'slash') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420 * pitchScale, now);
      osc.frequency.exponentialRampToValueAtTime(110 * pitchScale, now + 0.14);
      gain.gain.setValueAtTime(0.65, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (sound === 'bell') {
      this.duckMusic(8, 1400); // Duck background music for cathedral bell
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220 * pitchScale, now);
      osc.frequency.exponentialRampToValueAtTime(110 * pitchScale, now + 1.8);
      gain.gain.setValueAtTime(1.0, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
      osc.start(now);
      osc.stop(now + 2.4);
    } else if (sound === 'shrine') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25 * pitchScale, now);
      osc.frequency.exponentialRampToValueAtTime(1046.5 * pitchScale, now + 0.5);
      gain.gain.setValueAtTime(0.75, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      osc.start(now);
      osc.stop(now + 0.8);
    } else if (sound === 'execution') {
      this.duckMusic(6, 1200);
      osc.type = 'square';
      osc.frequency.setValueAtTime(190 * pitchScale, now);
      osc.frequency.exponentialRampToValueAtTime(40 * pitchScale, now + 0.25);
      gain.gain.setValueAtTime(1.0, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    }
  }

  /**
   * 4. Surface-Aware Footsteps ('stone', 'cobble', 'puddle', 'carpet', 'ash')
   */
  public playFootstep(surface: 'stone' | 'cobble' | 'puddle' | 'carpet' | 'ash') {
    if (!this.audioCtx) return;
    const ctx = this.audioCtx;
    const now = ctx.currentTime;
    const pitch = 0.94 + Math.random() * 0.12;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(this.sfxGain || ctx.destination);

    if (surface === 'puddle') {
      // Wet splash
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600 * pitch, now);
      osc.frequency.exponentialRampToValueAtTime(200 * pitch, now + 0.08);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    } else if (surface === 'carpet') {
      // Muffled soft tap
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180 * pitch, now);
      osc.frequency.exponentialRampToValueAtTime(70 * pitch, now + 0.06);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    } else {
      // Stone / Cobble hard click
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320 * pitch, now);
      osc.frequency.exponentialRampToValueAtTime(100 * pitch, now + 0.07);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    }

    osc.start(now);
    osc.stop(now + 0.1);
  }

  /**
   * 5. Tactile Gothic UI Micro-SFX
   */
  public playUiSound(action: 'click' | 'hover' | 'equip' | 'temper') {
    if (!this.audioCtx) return;
    const ctx = this.audioCtx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(this.sfxGain || ctx.destination);

    if (action === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(580, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.04);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    } else if (action === 'hover') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(740, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.03);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    } else if (action === 'equip') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(450, now);
      osc.frequency.exponentialRampToValueAtTime(900, now + 0.08);
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    } else if (action === 'temper') {
      // Anvil strike
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(400, now + 0.22);
      gain.gain.setValueAtTime(0.65, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    }

    osc.start(now);
    osc.stop(now + 0.3);
  }

  /**
   * Real-human voice grunt with 750ms actor throttling
   */
  public playVoiceGrunt(actorId: string, gruntType: 'hit' | 'attack' | 'downed') {
    const now = Date.now();
    const last = this.lastGruntTime.get(actorId) || 0;
    if (now - last < 750) return;
    this.lastGruntTime.set(actorId, now);

    if (this.audioCtx) {
      const ctx = this.audioCtx;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = gruntType === 'downed' ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(gruntType === 'downed' ? 120 : 280, t);
      osc.frequency.exponentialRampToValueAtTime(70, t + 0.22);
      gain.gain.setValueAtTime(this.voiceVolume * this.masterVolume * 0.5, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(gain);
      gain.connect(this.sfxGain || ctx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    }
  }
}
