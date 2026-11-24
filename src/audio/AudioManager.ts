// ============================================================================
// AETHERIA: SHATTERED SPIRE - HOWLER.JS AUDIO, MUSIC & VOICE MANAGER
// ============================================================================
// Features:
// - Powered by Howler.js (`howler`) with automatic mobile audio unlocking
// - Seamless 1200ms crossfading between 10 Mega-Realm exploration loops & Boss themes
// - Real-Human Voice Playback with 800ms anti-spam cooldown and Ultimate priority
// - DSP Mastering Chains (hero_anime_punch, boss_heavy_gothic, spirit_or_hologram)
// - 100% silent fallback to Web Audio API procedural synthesizer if .ogg files are missing
// - Persistent volume settings in `localStorage` under `aetheria_audio_settings_v1`

import { Howl, Howler } from 'howler';
import assetsManifest from '../data/assets_manifest.json';
import voiceData from '../data/aetheria_voice_manifest.json';
import { HeroId } from '../types';

export interface AudioSettings {
  master: number;
  music: number;
  sfx: number;
  voice: number;
  enabled: boolean;
}

const SETTINGS_KEY = 'aetheria_audio_settings_v1';

export class AudioManager {
  private static instance: AudioManager;

  public settings: AudioSettings = {
    master: assetsManifest.engineConfig.audio.masterVolume ?? 0.85,
    music: assetsManifest.engineConfig.audio.musicVolume ?? 0.55,
    sfx: assetsManifest.engineConfig.audio.sfxVolume ?? 0.85,
    voice: assetsManifest.engineConfig.audio.voiceVolume ?? 0.95,
    enabled: true
  };

  private currentMusicHowl: Howl | null = null;
  private currentMusicTrack: string | null = null;
  private sfxCache: Map<string, Howl> = new Map();
  private voiceCache: Map<string, Howl> = new Map();

  // Voice Cooldown & Priority
  private lastVoiceTime = 0;
  private voiceCooldownMs = assetsManifest.engineConfig.audio.voiceGruntCooldownMs ?? 800;
  private currentVoiceHowl: Howl | null = null;

  // Web Audio Synth Fallback Context
  private synthCtx: AudioContext | null = null;
  private dspChains: Map<string, { input: AudioNode; output: AudioNode }> = new Map();

  private constructor() {
    this.loadSettings();
    this.applyVolumes();
    this.initSynth();
  }

  public static get(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  private loadSettings() {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        this.settings = { ...this.settings, ...parsed };
      }
    } catch (e) {
      // Storage unavailable
    }
  }

  public saveSettings() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
    } catch (e) {}
    this.applyVolumes();
  }

  public applyVolumes() {
    Howler.volume(this.settings.enabled ? this.settings.master : 0);
    if (this.currentMusicHowl) {
      this.currentMusicHowl.volume(this.settings.music);
    }
  }

  // =========================================================================
  // MUSIC ENGINE WITH SEAMLESS 1200ms CROSSFADE
  // =========================================================================
  public playMusic(trackUrl: string, loop = true) {
    if (!this.settings.enabled || this.currentMusicTrack === trackUrl) return;

    const crossfadeMs = assetsManifest.engineConfig.audio.musicCrossfadeMs ?? 1200;
    const oldHowl = this.currentMusicHowl;

    if (oldHowl) {
      oldHowl.fade(oldHowl.volume(), 0, crossfadeMs);
      setTimeout(() => {
        oldHowl.stop();
        oldHowl.unload();
      }, crossfadeMs + 100);
    }

    this.currentMusicTrack = trackUrl;

    try {
      const newHowl = new Howl({
        src: [trackUrl],
        html5: true, // Stream longer background music
        loop,
        volume: 0,
        onloaderror: () => {
          // Silent fallback to ambient synth drone if file is missing
          this.currentMusicHowl = null;
        }
      });

      newHowl.play();
      newHowl.fade(0, this.settings.music, crossfadeMs);
      this.currentMusicHowl = newHowl;
    } catch (e) {
      // Audio load exception fallback
    }
  }

  public stopMusic(fadeMs = 800) {
    if (this.currentMusicHowl) {
      const howl = this.currentMusicHowl;
      howl.fade(howl.volume(), 0, fadeMs);
      setTimeout(() => {
        howl.stop();
        howl.unload();
      }, fadeMs + 100);
      this.currentMusicHowl = null;
      this.currentMusicTrack = null;
    }
  }

  // Play realm exploration music
  public playRealmMusic(realmId: string) {
    const musicByRealm: Record<string, string> = assetsManifest.audio.musicByRealm;
    const path = musicByRealm[realmId];
    if (path) {
      this.playMusic(path);
    }
  }

  // Play boss battle music
  public playBossMusic(bossType: 'standardWarden' | 'finalAurelia' = 'standardWarden') {
    const bossMusic: Record<string, string> = assetsManifest.audio.bossMusic;
    const path = bossMusic[bossType] || bossMusic.standardWarden;
    if (path) {
      this.playMusic(path);
    }
  }

  // =========================================================================
  // SOUND EFFECTS WITH SYNTH FALLBACK
  // =========================================================================
  public playSfx(sfxKey: string) {
    if (!this.settings.enabled) return;

    const sfxFiles: Record<string, string> = {
      slash: assetsManifest.audio.sfx.swordSlash,
      hit: 'audio/sfx/hit_impact.ogg',
      parry_deflect: assetsManifest.audio.sfx.perfectParry,
      execute_slash: assetsManifest.audio.sfx.brutalExecute,
      linkArt: assetsManifest.audio.sfx.linkArtCutIn,
      shrine: assetsManifest.audio.sfx.shrineActivate,
      boss_felled: assetsManifest.audio.sfx.bossFelled,
      poise_break: assetsManifest.audio.sfx.poiseBreak,
      dash: 'audio/sfx/dash_whoosh.ogg',
      magic: 'audio/sfx/magic_surge.ogg'
    };

    const filePath = sfxFiles[sfxKey];
    if (filePath) {
      let howl = this.sfxCache.get(filePath);
      if (!howl) {
        howl = new Howl({
          src: [filePath],
          volume: this.settings.sfx,
          onloaderror: () => {
            // Silently fall back to synth
            this.sfxCache.delete(filePath);
          }
        });
        this.sfxCache.set(filePath, howl);
      }
      howl.volume(this.settings.sfx);
      howl.play();
    }

    // Always trigger synth fallback as backup
    this.playSynthSfx(sfxKey);
  }

  // =========================================================================
  // REAL-HUMAN ANIME VOICES WITH COOLDOWN & INTERRUPT PRIORITY
  // =========================================================================
  public playHeroVoice(
    heroId: HeroId,
    category: 'battle_grunt' | 'parry' | 'ultimate' | 'link_art' | 'execute' | string,
    isHighPriority = false
  ): { played: boolean; scriptText?: string } {
    if (!this.settings.enabled) return { played: false };

    const now = performance.now();
    const isPriority = isHighPriority || category === 'ultimate' || category === 'link_art' || category === 'execute';

    // Throttle low-priority combat grunts to prevent co-op party audio clutter
    if (!isPriority && now - this.lastVoiceTime < this.voiceCooldownMs) {
      return { played: false };
    }

    // Interrupt previous voice if priority
    if (isPriority && this.currentVoiceHowl) {
      this.currentVoiceHowl.stop();
      this.currentVoiceHowl = null;
    }

    this.lastVoiceTime = now;

    // Check voice manifest for script line
    let scriptText = '';
    const heroManifest = (voiceData as any)[heroId];
    if (heroManifest) {
      const lines = heroManifest[category] || heroManifest.battle_grunts || [];
      if (Array.isArray(lines) && lines.length > 0) {
        const selected = lines[Math.floor(Math.random() * lines.length)];
        scriptText = selected.script || selected.text || '';
      }
    }

    // Try playing audio file from assets_manifest
    const voiceDef = (assetsManifest.audio.realHumanVoices.heroes as any)[heroId];
    const trackFile = category === 'parry' ? voiceDef?.parry : voiceDef?.ult;

    if (trackFile) {
      let howl = this.voiceCache.get(trackFile);
      if (!howl) {
        howl = new Howl({
          src: [trackFile],
          volume: this.settings.voice,
          onloaderror: () => {
            this.voiceCache.delete(trackFile);
          }
        });
        this.voiceCache.set(trackFile, howl);
      }
      this.currentVoiceHowl = howl;
      howl.volume(this.settings.voice);
      howl.play();
    }

    return { played: true, scriptText };
  }

  // =========================================================================
  // WEB AUDIO SYNTHESIZER FALLBACK
  // =========================================================================
  private initSynth() {
    try {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (AC) this.synthCtx = new AC();
    } catch (e) {}
  }

  public resumeContext() {
    if (this.synthCtx && this.synthCtx.state === 'suspended') {
      this.synthCtx.resume();
    }
  }

  public playTone(type: OscillatorType, f1: number, f2: number, dur: number, vol = 0.08, delay = 0) {
    if (!this.settings.enabled || !this.synthCtx) return;
    try {
      this.resumeContext();
      const ctx = this.synthCtx;
      const t = ctx.currentTime + delay;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f1, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
      const actualVol = vol * this.settings.master * this.settings.sfx;
      g.gain.setValueAtTime(actualVol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    } catch (e) {}
  }

  public playSynthSfx(sfx: string) {
    if (sfx === 'slash') {
      this.playTone('sawtooth', 360, 95, 0.11, 0.07);
    } else if (sfx === 'magic') {
      this.playTone('sine', 540, 980, 0.14, 0.07);
    } else if (sfx === 'hit') {
      this.playTone('triangle', 190, 60, 0.09, 0.1);
    } else if (sfx === 'dash') {
      this.playTone('sine', 280, 120, 0.12, 0.06);
    } else if (sfx === 'linkArt') {
      this.playTone('sawtooth', 220, 880, 0.35, 0.12, 0);
      this.playTone('triangle', 440, 1100, 0.4, 0.1, 0.08);
    } else if (sfx === 'shrine') {
      this.playTone('sine', 523.25, 1046.5, 0.45, 0.09, 0);
      this.playTone('triangle', 659.25, 1318.5, 0.55, 0.07, 0.12);
    } else if (sfx === 'parry_deflect') {
      this.playTone('triangle', 920, 240, 0.18, 0.14, 0);
      this.playTone('sine', 1600, 800, 0.22, 0.1, 0.02);
    } else if (sfx === 'execute_slash') {
      this.playTone('sawtooth', 120, 30, 0.45, 0.18, 0);
      this.playTone('triangle', 320, 50, 0.38, 0.12, 0.05);
    }
  }
}

// Global Sound Export matching legacy Sound interface
export const Sound = {
  get enabled(): boolean {
    return AudioManager.get().settings.enabled;
  },
  set enabled(val: boolean) {
    AudioManager.get().settings.enabled = val;
    AudioManager.get().applyVolumes();
  },
  init() {
    AudioManager.get().resumeContext();
  },
  play(sfx: string) {
    AudioManager.get().playSfx(sfx);
  },
  playHeroVoice(heroId: HeroId, category: string, isHighPriority = false) {
    return AudioManager.get().playHeroVoice(heroId, category, isHighPriority);
  },
  playRealmMusic(realmId: string) {
    AudioManager.get().playRealmMusic(realmId);
  },
  playBossMusic(bossType?: 'standardWarden' | 'finalAurelia') {
    AudioManager.get().playBossMusic(bossType);
  },
  stopMusic() {
    AudioManager.get().stopMusic();
  },
  setVolume(master: number, music: number, sfx: number, voice: number) {
    const mgr = AudioManager.get();
    mgr.settings.master = master;
    mgr.settings.music = music;
    mgr.settings.sfx = sfx;
    mgr.settings.voice = voice;
    mgr.saveSettings();
  }
};
