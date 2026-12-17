import noirSynthUrl from '../assets/audio/noir-synth.mp3';
import rainNightUrl from '../assets/audio/rain-night.mp3';
import fireEmbersUrl from '../assets/audio/fire-embers.mp3';
import phoneRingUrl from '../assets/audio/phone-ring.mp3';
import raidSirenUrl from '../assets/audio/raid-siren.mp3';
import lakeNightUrl from '../assets/audio/lake-night.mp3';

// Scene-matched soundscape metadata shown subtly in the UI
export const SOUND_SCENES = {
  street: { label: 'ДОЖДЬ · НОЧНОЙ ЛА', synth: 0.34, rain: 0.46, fire: 0, siren: 0, lake: 0 },
  tactical: { label: 'ДОЖДЬ · ПЕРЕУЛОК', synth: 0.38, rain: 0.34, fire: 0, siren: 0.08, lake: 0 },
  creator: { label: 'ПОЖАР · СИГНАЛ 02:47', synth: 0.34, rain: 0.14, fire: 0.56, siren: 0, lake: 0 },
  dossier: { label: 'НУАР · ДОСЬЕ', synth: 0.42, rain: 0.28, fire: 0, siren: 0, lake: 0 },
  timeline: { label: 'НОЧНАЯ ТРАССА · 1993', synth: 0.44, rain: 0.38, fire: 0, siren: 0, lake: 0 },
  raid: { label: 'СИРЕНЫ · ШТУРМ 19:47', synth: 0.46, rain: 0.24, fire: 0, siren: 0.38, lake: 0 },
  prologueFire: { label: 'ПОЖАР МАСТЕРСКОЙ', synth: 0.36, rain: 0.26, fire: 0.48, siren: 0.12, lake: 0 },
  lake: { label: 'ОЗЕРО · ТИХАЯ НОЧЬ', synth: 0.24, rain: 0, fire: 0, siren: 0, lake: 0.56 },
};

export class NoirAudio {
  constructor() {
    this.enabled = false;
    this.initialized = false;
    this.currentSceneKey = 'street';
    this.onSceneChange = null;

    this.tracks = {};
    this.targetVolumes = { synth: 0, rain: 0, fire: 0, siren: 0, lake: 0 };
    this.currentVolumes = { synth: 0, rain: 0, fire: 0, siren: 0, lake: 0 };
    this.fadeRaf = null;
    this.sfxCtx = null;

    this.ringAudio = null;
  }

  initTracks() {
    if (this.initialized) return;
    this.initialized = true;

    const makeLoop = (url) => {
      const el = new Audio(url);
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0;
      el.playsInline = true;
      return el;
    };

    this.tracks = {
      synth: makeLoop(noirSynthUrl),
      rain: makeLoop(rainNightUrl),
      fire: makeLoop(fireEmbersUrl),
      siren: makeLoop(raidSirenUrl),
      lake: makeLoop(lakeNightUrl),
    };

    this.ringAudio = new Audio(phoneRingUrl);
    this.ringAudio.loop = true;
    this.ringAudio.preload = 'auto';
    this.ringAudio.volume = 0.44;
    this.ringAudio.playsInline = true;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      this.sfxCtx = new AudioCtx();
    }

    // Pause cleanly if phone switches tabs/sleeps
    document.addEventListener('visibilitychange', () => {
      if (!this.enabled) return;
      if (document.hidden) {
        Object.values(this.tracks).forEach((t) => t.pause());
        if (this.ringAudio) this.ringAudio.pause();
      } else {
        this.resumeActiveTracks();
      }
    });
  }

  toggle() {
    if (!this.enabled) {
      this.enable();
    } else {
      this.disable();
    }
    return this.enabled;
  }

  enable() {
    this.initTracks();
    this.enabled = true;

    if (this.sfxCtx && this.sfxCtx.state === 'suspended') {
      this.sfxCtx.resume().catch(() => {});
    }

    // Unlock all loop tracks on user tap (required for iOS Safari & Android Chrome)
    Object.values(this.tracks).forEach((el) => {
      const p = el.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    });

    this.applySceneMix(this.currentSceneKey);
    this.startFadeLoop();
    this.playClick(340);
  }

  disable() {
    this.enabled = false;
    this.stopRing();
    Object.keys(this.targetVolumes).forEach((k) => {
      this.targetVolumes[k] = 0;
    });
    this.startFadeLoop();
  }

  resumeActiveTracks() {
    if (!this.enabled) return;
    Object.entries(this.tracks).forEach(([key, el]) => {
      if (this.targetVolumes[key] > 0.005 || this.currentVolumes[key] > 0.005) {
        const p = el.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    });
  }

  setSceneForSlide(slideIndex, opts = {}) {
    let key = 'street';
    switch (slideIndex) {
      case 0:
        key = 'street';
        break;
      case 1:
        key = 'tactical';
        break;
      case 2:
        key = 'creator';
        break;
      case 3:
        key = 'dossier';
        break;
      case 4:
        key = 'timeline';
        break;
      case 5: {
        const fl = opts.storyFloor ?? 0;
        if (fl === 0) key = 'prologueFire';
        else if (fl === 3 || fl === 7) key = 'lake';
        else if (fl === 4 || fl === 5) key = 'raid';
        else key = 'tactical';
        break;
      }
      case 6:
        key = 'lake';
        break;
    }

    this.currentSceneKey = key;
    if (this.onSceneChange) {
      this.onSceneChange(SOUND_SCENES[key].label);
    }

    if (slideIndex === 2 && !opts.callAnswered) {
      this.startRing();
    } else {
      this.stopRing();
    }

    if (this.enabled) {
      this.applySceneMix(key);
      this.resumeActiveTracks();
      this.startFadeLoop();
    }
  }

  applySceneMix(key) {
    const profile = SOUND_SCENES[key] || SOUND_SCENES.street;
    this.targetVolumes.synth = profile.synth;
    this.targetVolumes.rain = profile.rain;
    this.targetVolumes.fire = profile.fire;
    this.targetVolumes.siren = profile.siren;
    this.targetVolumes.lake = profile.lake;
  }

  startRing() {
    if (!this.enabled || !this.ringAudio) return;
    this.ringAudio.currentTime = 0;
    const p = this.ringAudio.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }

  stopRing() {
    if (this.ringAudio) {
      this.ringAudio.pause();
      this.ringAudio.currentTime = 0;
    }
  }

  startFadeLoop() {
    if (this.fadeRaf) return;
    const step = () => {
      let moving = false;
      Object.keys(this.tracks).forEach((k) => {
        const target = this.enabled ? this.targetVolumes[k] : 0;
        const curr = this.currentVolumes[k];
        const diff = target - curr;
        if (Math.abs(diff) > 0.004) {
          this.currentVolumes[k] = curr + diff * 0.08;
          moving = true;
        } else {
          this.currentVolumes[k] = target;
        }
        const el = this.tracks[k];
        if (el) {
          el.volume = Math.max(0, Math.min(1, this.currentVolumes[k]));
          if (!this.enabled && el.volume <= 0.002 && !el.paused) {
            el.pause();
          }
        }
      });

      if (moving) {
        this.fadeRaf = requestAnimationFrame(step);
      } else {
        this.fadeRaf = null;
      }
    };
    this.fadeRaf = requestAnimationFrame(step);
  }

  getCurrentLabel() {
    return (SOUND_SCENES[this.currentSceneKey] || SOUND_SCENES.street).label;
  }

  // Tactile mechanical shutter click (Signalis UI feel)
  playClick(freq = 280) {
    if (!this.enabled || !this.sfxCtx) return;
    const now = this.sfxCtx.currentTime;
    const osc = this.sfxCtx.createOscillator();
    const gain = this.sfxCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.36, now + 0.055);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(this.sfxCtx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  // Cinematic low-end analog tape whoosh on slide fly-through
  playTransition() {
    if (!this.enabled || !this.sfxCtx) return;
    const now = this.sfxCtx.currentTime;
    const osc = this.sfxCtx.createOscillator();
    const gain = this.sfxCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.24);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(this.sfxCtx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  // Receiver pick-up encrypted lock beep when answering Creator's call
  playSignalPulse() {
    if (!this.enabled || !this.sfxCtx) return;
    const now = this.sfxCtx.currentTime;
    [520, 780].forEach((f, idx) => {
      const osc = this.sfxCtx.createOscillator();
      const gain = this.sfxCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.001, now + idx * 0.11);
      gain.gain.linearRampToValueAtTime(0.1, now + idx * 0.11 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.18);
      osc.connect(gain);
      gain.connect(this.sfxCtx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.2);
    });
  }

  // Realistic soft paper page-flip rustle for Ethan's notepad
  playPageFlip() {
    if (!this.enabled || !this.sfxCtx) return;
    const sr = this.sfxCtx.sampleRate;
    const len = Math.floor(sr * 0.16);
    const buffer = this.sfxCtx.createBuffer(1, len, sr);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.35;
    }
    const src = this.sfxCtx.createBufferSource();
    src.buffer = buffer;

    const filter = this.sfxCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1850;
    filter.Q.value = 1.4;

    const gain = this.sfxCtx.createGain();
    gain.gain.value = 0.28;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxCtx.destination);
    src.start();
  }
}
