// src-olivier/audio.js — Lush 4-part procedural New Year soundtrack, SFX & Telegram Haptics.

const NOTE_FREQ = {
  E2: 82.41, F2: 87.31, G2: 98.0, A2: 110.0, B2: 123.47,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5,
};

// 96 eighth-note steps (12 bars):
// Bars 0-3: «В лесу родилась ёлочка»
// Bars 4-7: «Jingle Bells» chorus
// Bars 8-11: «Carol of the Bells» / festive music-box turnaround
const BGM_MELODY = [
  // Bars 0-3: В лесу родилась ёлочка
  'G4', 'E5', 'E5', 'D5',  'E5', 'C5', 'G4', 'G4',
  'G4', 'E5', 'E5', 'F5',  'D5', null, 'G5', 'F5',
  'E5', 'A4', 'A4', 'F5',  'F5', 'E5', 'D5', 'C5',
  'G4', 'E5', 'E5', 'D5',  'E5', 'C5', 'D5', 'E5',
  // Bars 4-7: Jingle Bells
  'E5', 'E5', 'E5', null,  'E5', 'E5', 'E5', null,
  'E5', 'G5', 'C5', 'D5',  'E5', null, 'F5', 'E5',
  'F5', 'F5', 'F5', 'F5',  'F5', 'E5', 'E5', 'E5',
  'G5', 'G5', 'F5', 'D5',  'C5', null, 'E5', 'G5',
  // Bars 8-11: Sparkling Carol turnaround
  'A5', 'G5', 'F5', 'E5',  'D5', 'E5', 'F5', 'D5',
  'E5', 'D5', 'C5', 'B4',  'C5', 'D5', 'E5', 'C5',
  'D5', 'F5', 'A5', 'G5',  'F5', 'E5', 'D5', 'G4',
  'E5', 'D5', 'C5', 'B4',  'C5', null, null, null,
];

// Gentle harmony counter-line (thirds/sixths below lead)
const BGM_HARMONY = [
  null, 'C5', null, 'B4',  'C5', 'G4', null, 'E4',
  null, 'C5', null, 'D5',  'B4', null, 'E5', 'D5',
  'C5', null, null, 'C5',  'D5', 'C5', 'B4', 'A4',
  null, 'C5', null, 'B4',  'C5', 'G4', 'B4', 'C5',

  'C5', null, 'C5', null,  'C5', null, 'C5', null,
  'C5', 'E5', 'G4', 'B4',  'C5', null, 'D5', 'C5',
  'D5', null, 'C5', null,  'D5', 'C5', 'B4', 'C5',
  'E5', 'D5', 'B4', 'G4',  'E4', null, 'C5', 'E5',

  'F5', 'E5', 'D5', 'C5',  'B4', 'C5', 'D5', 'B4',
  'C5', 'B4', 'A4', 'G4',  'A4', 'B4', 'C5', 'A4',
  'B4', 'D5', 'F5', 'E5',  'D5', 'C5', 'B4', null,
  'C5', 'B4', 'G4', 'F4',  'E4', null, null, null,
];

const BGM_CHORDS = [
  // 1 chord per 8 steps (12 bars total)
  ['C3', 'E3', 'G3', 'B3'], // Cmaj7
  ['C3', 'E3', 'G3', 'C4'], // C
  ['F3', 'A3', 'C4', 'E4'], // Fmaj7
  ['G3', 'B3', 'D4', 'F4'], // G7

  ['C3', 'E3', 'G3', 'C4'], // C
  ['A2', 'C3', 'E3', 'G3'], // Am7
  ['F3', 'A3', 'C4', 'F4'], // F
  ['G3', 'B3', 'D4', 'G4'], // G

  ['F3', 'A3', 'C4', 'E4'], // Fmaj7
  ['A2', 'C3', 'E3', 'G3'], // Am7
  ['D3', 'F3', 'A3', 'C4'], // Dm7
  ['G3', 'B3', 'D4', 'F4'], // G7 -> C
];

const BGM_BASS = [
  'C3', null, 'E3', null,  'G3', null, 'E3', null,
  'C3', null, 'G2', null,  'G2', null, 'B2', null,
  'F2', null, 'A2', null,  'C3', null, 'A2', null,
  'G2', null, 'D3', null,  'C3', null, 'G2', null,

  'C3', null, 'E3', null,  'G2', null, 'E3', null,
  'A2', null, 'E3', null,  'A2', null, 'G2', null,
  'F2', null, 'C3', null,  'C3', null, 'E3', null,
  'G2', null, 'D3', null,  'C3', null, 'G2', null,

  'F2', null, 'C3', null,  'D3', null, 'G2', null,
  'A2', null, 'E3', null,  'A2', null, 'E3', null,
  'D3', null, 'A2', null,  'G2', null, 'B2', null,
  'G2', null, 'D3', null,  'C3', null, 'G2', null,
];

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.bgmEl = null;
    this.muted = false;
    this.lastSquirtAt = 0;
    this.lastStirAt = 0;
    this.bgmBaseVolume = 0.42;
    this.bgmDuckTimer = null;
    this.bgmFadeRaf = null;

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (!this.bgmEl) return;
        if (document.hidden || this.muted) this.bgmEl.pause();
        else this.bgmEl.play().catch(() => {});
      });
    }
  }

  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.bgmEl && typeof Audio !== 'undefined') {
      this.bgmEl = new Audio('./music.mp3');
      this.bgmEl.loop = true;
      this.bgmEl.preload = 'auto';
      this.bgmEl.volume = this.bgmBaseVolume;
    }
    if (!this.muted) {
      this.startMusic();
    }
  }

  startMusic() {
    if (this.bgmEl && this.bgmEl.paused && !document.hidden) {
      this.bgmEl.play().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (!this.muted) {
      this.init();
      this.startMusic();
    } else if (this.bgmEl) {
      this.bgmEl.pause();
    }
    return this.muted;
  }

  haptic(kind = 'light') {
    try {
      const hf = window.Telegram?.WebApp?.HapticFeedback;
      if (!hf) return;
      if (kind === 'success' || kind === 'warning' || kind === 'error') {
        hf.notificationOccurred(kind);
      } else if (kind === 'select') {
        hf.selectionChanged();
      } else {
        hf.impactOccurred(kind);
      }
    } catch {}
  }

  playChop(combo = 1) {
    this.haptic(combo >= 3 ? 'medium' : 'light');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const pitchBoost = Math.min(1.45, 1 + (combo - 1) * 0.07);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(175 * pitchBoost, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.085);
    gain.gain.setValueAtTime(0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);

    const bufSize = Math.floor(this.ctx.sampleRate * 0.045);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900 * pitchBoost, now);
    filter.Q.value = 1.6;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.28, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    noise.connect(filter).connect(nGain).connect(this.ctx.destination);
    noise.start(now);
  }

  playWoodMiss() {
    this.haptic('rigid');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(145, now + 0.065);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  playCheckpoint(step = 0) {
    this.haptic('light');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [659.25, 739.99, 830.61, 987.77, 1108.73, 1318.51, 1479.98, 1661.22];
    const freq = notes[step % notes.length];
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playBowlToss() {
    this.haptic('heavy');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const t = now + idx * 0.035;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.23);
    });
  }

  playYeet() {
    this.haptic('success');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(940, now + 0.22);
    g.gain.setValueAtTime(0.26, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  playPenalty() {
    this.haptic('error');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [190, 138].forEach((freq, i) => {
      const t = now + i * 0.09;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.17);
    });
  }

  playMeow(angry = false) {
    this.haptic(angry ? 'medium' : 'warning');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    if (angry) {
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.linearRampToValueAtTime(880, now + 0.07);
      osc.frequency.exponentialRampToValueAtTime(360, now + 0.26);
    } else {
      osc.frequency.setValueAtTime(460, now);
      osc.frequency.linearRampToValueAtTime(690, now + 0.11);
      osc.frequency.exponentialRampToValueAtTime(410, now + 0.32);
    }
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.Q.value = 3.2;
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.33);
    osc.connect(filter).connect(g).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  playPeaPlink(count = 0) {
    if (count % 2 === 0) this.haptic('select');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const scale = [587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
    const freq = scale[count % scale.length] * (0.98 + Math.random() * 0.04);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playMayoSquirt() {
    const tMs = performance.now();
    if (tMs - this.lastSquirtAt < 65) return;
    this.lastSquirtAt = tMs;
    this.haptic('select');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const bufSize = Math.floor(this.ctx.sampleRate * 0.055);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) d[i] = (Math.random() * 2 - 1) * 0.7;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420 + Math.random() * 280, now);
    filter.Q.value = 4.5;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    src.connect(filter).connect(g).connect(this.ctx.destination);
    src.start(now);
  }

  playStir(speed = 1) {
    const tMs = performance.now();
    if (tMs - this.lastStirAt < 110) return;
    this.lastStirAt = tMs;
    this.haptic('soft');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const bufSize = Math.floor(this.ctx.sampleRate * 0.09);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.sin((i / bufSize) * Math.PI);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(500 + Math.min(900, speed * 250), now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    src.connect(filter).connect(g).connect(this.ctx.destination);
    src.start(now);
  }

  playGarnish() {
    this.haptic('medium');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
    g.gain.setValueAtTime(0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playChimes() {
    this.haptic('success');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [[523.25, 0.0], [659.25, 0.22], [783.99, 0.44], [523.25, 0.68], [1046.5, 0.98]].forEach(([freq, offset]) => {
      const t = now + offset;
      [1, 2.0, 3.01].forEach((harm, hi) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * harm, t);
        g.gain.setValueAtTime(0.18 / (hi + 1), t);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 1.1);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 1.15);
      });
    });
  }

  playGlassClink() {
    this.haptic('light');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [2480, 3720].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(i === 0 ? 0.14 : 0.06, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.7);
    });
  }

  playScrape() {
    this.haptic('soft');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const bufSize = Math.floor(this.ctx.sampleRate * 0.16);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.sin((i / bufSize) * Math.PI);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(920, now);
    filter.frequency.exponentialRampToValueAtTime(1650, now + 0.15);
    filter.Q.value = 1.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(filter).connect(g).connect(this.ctx.destination);
    src.start(now);
  }

  playTick() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.032);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.042);
  }

  playGrate() {
    this.haptic('light');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const bufSize = Math.floor(this.ctx.sampleRate * 0.085);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.sin((i / bufSize) * Math.PI);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400 + Math.random() * 600, now);
    bp.Q.value = 1.9;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.088);
    src.connect(bp).connect(g).connect(this.ctx.destination);
    src.start(now);
  }

  // Leafy spruce needle rustle + faint ornament twinkle
  playTreeRustle() {
    this.haptic('soft');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.28);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      d[i] = (Math.random() * 2 - 1) * env * 0.7;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, now);
    bp.frequency.exponentialRampToValueAtTime(3400, now + 0.26);
    bp.Q.value = 1.1;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    src.connect(bp).connect(g).connect(this.ctx.destination);
    src.start(now);
    // Delicate ornament chime
    [1760, 2349].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + 0.04 + idx * 0.05);
      og.gain.setValueAtTime(0.07, now + 0.04 + idx * 0.05);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(og).connect(this.ctx.destination);
      osc.start(now + 0.04 + idx * 0.05);
      osc.stop(now + 0.36);
    });
  }

  // Crisp double wooden jaw clack-clack for Nutcracker!
  playNutcrackerClack() {
    this.haptic('rigid');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.11].forEach((off, i) => {
      const t = now + off;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(i === 0 ? 520 : 440, t);
      osc.frequency.exponentialRampToValueAtTime(160, t + 0.045);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1100, t);
      g.gain.setValueAtTime(0.22, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      osc.connect(lp).connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.06);
    });
  }

  // Wrapping-paper pop + celebratory triad for present boxes
  playGiftPop() {
    this.haptic('success');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const pop = this.ctx.createOscillator();
    const pg = this.ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(190, now);
    pop.frequency.exponentialRampToValueAtTime(620, now + 0.07);
    pg.gain.setValueAtTime(0.24, now);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    pop.connect(pg).connect(this.ctx.destination);
    pop.start(now);
    pop.stop(now + 0.1);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      const t = now + 0.05 + idx * 0.045;
      const osc = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      og.gain.setValueAtTime(0.11, t);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(og).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.27);
    });
  }

  // Cozy winter snow wind whoosh for Snowman
  playSnowWhoosh() {
    this.haptic('light');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.48);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.setValueAtTime(380, now);
    lp.frequency.exponentialRampToValueAtTime(1450, now + 0.22);
    lp.frequency.exponentialRampToValueAtTime(420, now + 0.46);
    lp.Q.value = 1.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    src.connect(lp).connect(g).connect(this.ctx.destination);
    src.start(now);
  }

  fadeMusicTo(target, ms = 180) {
    if (!this.bgmEl) return;
    if (this.bgmFadeRaf) { cancelAnimationFrame(this.bgmFadeRaf); this.bgmFadeRaf = null; }
    const startVol = this.bgmEl.volume;
    const clamped = Math.max(0, Math.min(1, target));
    const started = performance.now();
    const step = (now) => {
      if (!this.bgmEl) return;
      const k = Math.min(1, (now - started) / Math.max(1, ms));
      this.bgmEl.volume = startVol + (clamped - startVol) * k;
      if (k < 1) this.bgmFadeRaf = requestAnimationFrame(step);
      else this.bgmFadeRaf = null;
    };
    this.bgmFadeRaf = requestAnimationFrame(step);
  }

  duckMusic(level = 0.09, holdMs = 2000) {
    if (!this.bgmEl) return;
    if (this.bgmDuckTimer) clearTimeout(this.bgmDuckTimer);
    this.fadeMusicTo(level, 120);
    if (holdMs > 0) {
      this.bgmDuckTimer = setTimeout(() => {
        this.bgmDuckTimer = null;
        this.fadeMusicTo(this.bgmBaseVolume, 380);
      }, holdMs);
    }
  }

  restoreMusic() {
    if (this.bgmDuckTimer) { clearTimeout(this.bgmDuckTimer); this.bgmDuckTimer = null; }
    this.fadeMusicTo(this.bgmBaseVolume, 300);
  }

  // Loud, unmistakable classic retro double-ring telephone alert (ducks BGM so it cuts right through!).
  playPhoneRing() {
    this.haptic('warning');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    this.duckMusic(0.09, 1750);
    const now = this.ctx.currentTime;
    const master = this.ctx.createGain();
    master.gain.setValueAtTime(0.95, now);
    master.connect(this.ctx.destination);

    // Classic "drrring-drrring!" double burst with bright harmonic bell overtone for phone speakers.
    [0.0, 0.56].forEach((burstStart) => {
      for (let i = 0; i < 6; i++) {
        const t = now + burstStart + i * 0.068;
        [
          { f: 440, type: 'sine', amp: 0.24 },
          { f: 480, type: 'sine', amp: 0.20 },
          { f: 960, type: 'triangle', amp: 0.11 },
          { f: 1440, type: 'sine', amp: 0.05 },
        ].forEach(({ f, type, amp }) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(amp, t + 0.006);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
          osc.connect(g).connect(master);
          osc.start(t);
          osc.stop(t + 0.064);
        });
      }
    });
  }

  // Crisp champagne cork pop + fizzy sparkle!
  playCorkPop() {
    this.haptic('heavy');
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Hollow suction "THWOP!"
    const pop = this.ctx.createOscillator();
    const pg = this.ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(160, now);
    pop.frequency.exponentialRampToValueAtTime(860, now + 0.055);
    pop.frequency.exponentialRampToValueAtTime(220, now + 0.11);
    pg.gain.setValueAtTime(0.38, now);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    pop.connect(pg).connect(this.ctx.destination);
    pop.start(now);
    pop.stop(now + 0.13);

    // Bubbly foam fizz
    const len = Math.floor(this.ctx.sampleRate * 0.42);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.42));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2800, now);
    const fg = this.ctx.createGain();
    fg.gain.setValueAtTime(0.24, now + 0.02);
    fg.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    src.connect(hp).connect(fg).connect(this.ctx.destination);
    src.start(now + 0.02);
  }
}

export const sfx = new SoundEngine();
