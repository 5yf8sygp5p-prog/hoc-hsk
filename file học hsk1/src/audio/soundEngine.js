// Pure Web Audio API synthesizer for HSK 1 3D Battle
// No external audio files required; safely no-ops if Web Audio API is unavailable.

class SoundEngine {
  constructor() {
    this._ctx = null;
    this._muted = false;
    this._noiseBuffer = null;
  }

  _getContext() {
    if (this._muted) return null;
    if (typeof window === 'undefined') return null;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    try {
      if (!this._ctx) {
        this._ctx = new AudioCtx();
      }
      if (this._ctx.state === 'suspended') {
        this._ctx.resume().catch(() => {});
      }
      return this._ctx;
    } catch {
      return null;
    }
  }

  _getNoiseBuffer(ctx) {
    if (this._noiseBuffer && this._noiseBuffer.sampleRate === ctx.sampleRate) {
      return this._noiseBuffer;
    }
    const duration = 1.0;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this._noiseBuffer = buffer;
    return buffer;
  }

  setMuted(muted) {
    this._muted = Boolean(muted);
  }

  isMuted() {
    return this._muted;
  }

  // Crisp countdown beep (3-2-1) and higher bright chime on Go!
  playCountdown(isGo = false) {
    const ctx = this._getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      if (!isGo) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.22, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
      } else {
        const notes = [880, 1174.66, 1318.51];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const start = now + idx * 0.045;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, start);

          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(0.22, start + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.35);
        });
      }
    } catch {
      // Ignore audio scheduling errors
    }
  }

  // Distinct synthesized SFX per hero class
  playAttack(classType = 'swordsman') {
    const ctx = this._getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      switch (classType) {
        case 'archer': {
          // Bow twang + arrow whistle
          const twangOsc = ctx.createOscillator();
          const twangGain = ctx.createGain();
          twangOsc.type = 'triangle';
          twangOsc.frequency.setValueAtTime(240, now);
          twangOsc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
          twangOsc.frequency.exponentialRampToValueAtTime(165, now + 0.22);

          twangGain.gain.setValueAtTime(0.001, now);
          twangGain.gain.linearRampToValueAtTime(0.28, now + 0.01);
          twangGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

          twangOsc.connect(twangGain);
          twangGain.connect(ctx.destination);
          twangOsc.start(now);
          twangOsc.stop(now + 0.26);

          // Arrow air zip
          const noise = ctx.createBufferSource();
          noise.buffer = this._getNoiseBuffer(ctx);
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.Q.setValueAtTime(5, now);
          filter.frequency.setValueAtTime(2800, now + 0.03);
          filter.frequency.exponentialRampToValueAtTime(1200, now + 0.22);

          const nGain = ctx.createGain();
          nGain.gain.setValueAtTime(0.001, now + 0.03);
          nGain.gain.linearRampToValueAtTime(0.18, now + 0.07);
          nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

          noise.connect(filter);
          filter.connect(nGain);
          nGain.connect(ctx.destination);
          noise.start(now + 0.03);
          noise.stop(now + 0.25);
          break;
        }

        case 'mage': {
          // Magic shimmer: crystalline rising arpeggio + soft airy sweep
          const freqs = [587.33, 880, 1174.66, 1567.98, 1760];
          freqs.forEach((f, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const t = now + idx * 0.032;
            osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(f, t);
            osc.frequency.exponentialRampToValueAtTime(f * 1.06, t + 0.2);

            gain.gain.setValueAtTime(0.001, t);
            gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.28);
          });
          break;
        }

        case 'monk': {
          // Staff strike: woody percussive crack + warm resonant chime
          const crack = ctx.createBufferSource();
          crack.buffer = this._getNoiseBuffer(ctx);
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(950, now);
          bp.Q.setValueAtTime(2.5, now);

          const cGain = ctx.createGain();
          cGain.gain.setValueAtTime(0.32, now);
          cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

          crack.connect(bp);
          bp.connect(cGain);
          cGain.connect(ctx.destination);
          crack.start(now);
          crack.stop(now + 0.1);

          // Deep staff / temple gong body
          const bodyOsc = ctx.createOscillator();
          const bodyGain = ctx.createGain();
          bodyOsc.type = 'sine';
          bodyOsc.frequency.setValueAtTime(220, now);
          bodyOsc.frequency.exponentialRampToValueAtTime(130, now + 0.28);

          bodyGain.gain.setValueAtTime(0.001, now);
          bodyGain.gain.linearRampToValueAtTime(0.26, now + 0.01);
          bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

          bodyOsc.connect(bodyGain);
          bodyGain.connect(ctx.destination);
          bodyOsc.start(now);
          bodyOsc.stop(now + 0.34);
          break;
        }

        case 'swordsman':
        default: {
          // Blade whoosh (filtered noise sweep) + metallic edge shimmer
          const noise = ctx.createBufferSource();
          noise.buffer = this._getNoiseBuffer(ctx);
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.Q.setValueAtTime(2.2, now);
          filter.frequency.setValueAtTime(600, now);
          filter.frequency.exponentialRampToValueAtTime(3400, now + 0.09);
          filter.frequency.exponentialRampToValueAtTime(900, now + 0.24);

          const nGain = ctx.createGain();
          nGain.gain.setValueAtTime(0.001, now);
          nGain.gain.linearRampToValueAtTime(0.28, now + 0.05);
          nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

          noise.connect(filter);
          filter.connect(nGain);
          nGain.connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.26);

          // Metallic steel ring
          const steel = ctx.createOscillator();
          const sGain = ctx.createGain();
          steel.type = 'sawtooth';
          steel.frequency.setValueAtTime(1850, now + 0.02);
          steel.frequency.exponentialRampToValueAtTime(1120, now + 0.16);

          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.setValueAtTime(1400, now);

          sGain.gain.setValueAtTime(0.001, now + 0.02);
          sGain.gain.linearRampToValueAtTime(0.08, now + 0.04);
          sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

          steel.connect(hp);
          hp.connect(sGain);
          sGain.connect(ctx.destination);
          steel.start(now + 0.02);
          steel.stop(now + 0.2);
          break;
        }
      }
    } catch {
      // Ignore audio scheduling errors
    }
  }

  // Punchy low impact thud
  playHit() {
    const ctx = this._getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // Sub punch
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.38, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);

      // Low-pass impact burst
      const noise = ctx.createBufferSource();
      noise.buffer = this._getNoiseBuffer(ctx);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(650, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.24, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

      noise.connect(lp);
      lp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.11);
    } catch {
      // Ignore audio scheduling errors
    }
  }

  // Pleasant rising major chord chime (C5 -> E5 -> G5 -> C6)
  playCorrect() {
    const ctx = this._getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5];

      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + idx * 0.045;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.16, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.3);
      });
    } catch {
      // Ignore audio scheduling errors
    }
  }

  // Short descending buzzer
  playWrong() {
    const ctx = this._getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes = [240, 175];

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + idx * 0.11;

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, start);
        osc.frequency.linearRampToValueAtTime(freq * 0.88, start + 0.11);

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(900, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.15, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);

        osc.connect(lp);
        lp.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.15);
      });
    } catch {
      // Ignore audio scheduling errors
    }
  }

  // Dramatic K.O. hit + victory fanfare (true) or defeat cadence (false)
  playKO(isVictory = true) {
    const ctx = this._getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // Dramatic K.O. boom
      const boom = ctx.createOscillator();
      const bGain = ctx.createGain();
      boom.type = 'sine';
      boom.frequency.setValueAtTime(140, now);
      boom.frequency.exponentialRampToValueAtTime(32, now + 0.45);

      bGain.gain.setValueAtTime(0.001, now);
      bGain.gain.linearRampToValueAtTime(0.45, now + 0.015);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      boom.connect(bGain);
      bGain.connect(ctx.destination);
      boom.start(now);
      boom.stop(now + 0.52);

      // Follow-up melody after K.O. impact
      if (isVictory) {
        // Triumphant major fanfare: C5 - E5 - G5 - C6 (sustained)
        const fanfare = [
          { f: 523.25, t: 0.22, d: 0.18 },
          { f: 659.25, t: 0.36, d: 0.18 },
          { f: 783.99, t: 0.5, d: 0.22 },
          { f: 1046.5, t: 0.68, d: 0.65 },
        ];
        fanfare.forEach(({ f, t, d }) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const start = now + t;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, start);

          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(0.22, start + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, start + d);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + d + 0.04);
        });
      } else {
        // Somber descending defeat cadence: G4 - F4 - Eb4 - C4
        const cadence = [
          { f: 392.0, t: 0.24, d: 0.24 },
          { f: 349.23, t: 0.46, d: 0.24 },
          { f: 311.13, t: 0.68, d: 0.26 },
          { f: 261.63, t: 0.92, d: 0.6 },
        ];
        cadence.forEach(({ f, t, d }) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const start = now + t;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, start);

          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, start + d);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + d + 0.04);
        });
      }
    } catch {
      // Ignore audio scheduling errors
    }
  }
}

export const soundEngine = new SoundEngine();
export default soundEngine;
