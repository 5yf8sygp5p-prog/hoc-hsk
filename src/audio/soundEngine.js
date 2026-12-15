// Pure Web Audio API combat synthesizer for HSK 1 3D Battle
// No external audio files required; safely no-ops if Web Audio API is unavailable.

class SoundEngine {
  constructor() {
    this._ctx = null;
    this._master = null;
    this._muted = false;
    this._noiseBuffer = null;
    this._driveCurves = new Map();
  }

  _getContext() {
    if (this._muted) return null;
    if (typeof window === 'undefined') return null;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    try {
      if (!this._ctx) {
        this._ctx = new AudioCtx();
        this._master = null;
      }
      if (this._ctx.state === 'suspended') {
        this._ctx.resume().catch(() => {});
      }
      return this._ctx;
    } catch {
      return null;
    }
  }

  // Master bus with gentle dynamics compression so layered SFX hit hard without clipping
  _getOutput(ctx) {
    if (this._master && this._master.context === ctx) {
      return this._master;
    }
    try {
      if (typeof ctx.createDynamicsCompressor === 'function') {
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.setValueAtTime(-10, ctx.currentTime);
        comp.knee.setValueAtTime(14, ctx.currentTime);
        comp.ratio.setValueAtTime(6, ctx.currentTime);
        comp.attack.setValueAtTime(0.003, ctx.currentTime);
        comp.release.setValueAtTime(0.16, ctx.currentTime);

        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.92, ctx.currentTime);

        comp.connect(masterGain);
        masterGain.connect(ctx.destination);
        this._master = comp;
        return comp;
      }
    } catch {
      // Fallback directly to destination
    }
    return ctx.destination;
  }

  _getNoiseBuffer(ctx) {
    if (this._noiseBuffer && this._noiseBuffer.sampleRate === ctx.sampleRate) {
      return this._noiseBuffer;
    }
    const duration = 1.5;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this._noiseBuffer = buffer;
    return buffer;
  }

  _getDriveCurve(amount = 24) {
    if (this._driveCurves.has(amount)) {
      return this._driveCurves.get(amount);
    }
    const samples = 1024;
    const curve = new Float32Array(samples);
    const k = amount;
    const deg = Math.PI / 180;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
    }
    this._driveCurves.set(amount, curve);
    return curve;
  }

  _createDrive(ctx, amount = 24) {
    if (typeof ctx.createWaveShaper !== 'function') return null;
    const shaper = ctx.createWaveShaper();
    shaper.curve = this._getDriveCurve(amount);
    shaper.oversample = '2x';
    return shaper;
  }

  // Reusable punchy sub-bass thump with optional soft saturation
  _playSubThump(ctx, out, startTime, {
    startFreq = 155,
    endFreq = 40,
    duration = 0.2,
    peakGain = 0.36,
    drive = 0,
    type = 'sine',
  } = {}) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration * 0.82);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    const shaper = drive > 0 ? this._createDrive(ctx, drive) : null;
    if (shaper) {
      osc.connect(shaper);
      shaper.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(out);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  // Reusable filtered noise burst / whoosh
  _playNoiseSweep(ctx, out, startTime, {
    filterType = 'bandpass',
    startFreq = 800,
    midFreq = null,
    midTime = 0.06,
    endFreq = 2400,
    q = 2.0,
    duration = 0.22,
    attack = 0.02,
    peakGain = 0.24,
    drive = 0,
  } = {}) {
    const noise = ctx.createBufferSource();
    noise.buffer = this._getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(q, startTime);
    filter.frequency.setValueAtTime(startFreq, startTime);
    if (midFreq !== null) {
      filter.frequency.exponentialRampToValueAtTime(midFreq, startTime + midTime);
      filter.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
    } else {
      filter.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    noise.connect(filter);
    const shaper = drive > 0 ? this._createDrive(ctx, drive) : null;
    if (shaper) {
      filter.connect(shaper);
      shaper.connect(gain);
    } else {
      filter.connect(gain);
    }
    gain.connect(out);

    noise.start(startTime);
    noise.stop(startTime + duration + 0.02);
  }

  // Dramatic resonant power-chord + energy impact boom layered onto critical attacks
  _playCritLayer(ctx, out, now) {
    // Deep saturated crit sub-boom
    this._playSubThump(ctx, out, now, {
      startFreq: 135,
      endFreq: 28,
      duration: 0.42,
      peakGain: 0.44,
      drive: 32,
      type: 'sine',
    });

    // High-energy shock crackle
    this._playNoiseSweep(ctx, out, now, {
      filterType: 'bandpass',
      startFreq: 3800,
      midFreq: 1900,
      midTime: 0.08,
      endFreq: 650,
      q: 1.4,
      duration: 0.28,
      attack: 0.008,
      peakGain: 0.28,
      drive: 26,
    });

    // Resonant power chord (D4 - A4 - D5 - A5) through sweeping resonant lowpass
    const chordFilter = ctx.createBiquadFilter();
    chordFilter.type = 'lowpass';
    chordFilter.Q.setValueAtTime(4.2, now);
    chordFilter.frequency.setValueAtTime(4600, now);
    chordFilter.frequency.exponentialRampToValueAtTime(750, now + 0.44);

    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(0.001, now);
    chordGain.gain.linearRampToValueAtTime(0.24, now + 0.015);
    chordGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    const shaper = this._createDrive(ctx, 18);
    if (shaper) {
      chordFilter.connect(shaper);
      shaper.connect(chordGain);
    } else {
      chordFilter.connect(chordGain);
    }
    chordGain.connect(out);

    const freqs = [293.66, 440.0, 587.33, 880.0];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f * (idx === 2 ? 1.004 : 1), now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.992, now + 0.45);
      osc.connect(chordFilter);
      osc.start(now);
      osc.stop(now + 0.5);
    });

    // Bright anime crit flash ping
    const ping = ctx.createOscillator();
    const pGain = ctx.createGain();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(2349.32, now + 0.01);
    ping.frequency.exponentialRampToValueAtTime(3520, now + 0.16);
    pGain.gain.setValueAtTime(0.001, now + 0.01);
    pGain.gain.linearRampToValueAtTime(0.14, now + 0.025);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    ping.connect(pGain);
    pGain.connect(out);
    ping.start(now + 0.01);
    ping.stop(now + 0.26);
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
      const out = this._getOutput(ctx);
      const now = ctx.currentTime;
      if (!isGo) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.24, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

        osc.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.2);
      } else {
        this._playSubThump(ctx, out, now, {
          startFreq: 160,
          endFreq: 55,
          duration: 0.18,
          peakGain: 0.26,
        });
        const notes = [880, 1174.66, 1318.51, 1760];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const start = now + idx * 0.04;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, start);

          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(0.22, start + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.34);

          osc.connect(gain);
          gain.connect(out);
          osc.start(start);
          osc.stop(start + 0.36);
        });
      }
    } catch {
      // Ignore audio scheduling errors
    }
  }

  // High-energy synthesized combat SFX per hero class, with optional crit layer
  playAttack(classType = 'swordsman', isCrit = false) {
    const ctx = this._getContext();
    if (!ctx) return;

    try {
      const out = this._getOutput(ctx);
      const now = ctx.currentTime;

      switch (classType) {
        case 'archer': {
          // Sonic laser burst: tight recoil thump + hyper-velocity laser zap + sonic air crack
          this._playSubThump(ctx, out, now, {
            startFreq: 185,
            endFreq: 52,
            duration: 0.16,
            peakGain: 0.34,
            drive: 16,
          });

          // Dual-oscillator sonic laser sweep
          const laserFilter = ctx.createBiquadFilter();
          laserFilter.type = 'bandpass';
          laserFilter.Q.setValueAtTime(3.2, now);
          laserFilter.frequency.setValueAtTime(3600, now);
          laserFilter.frequency.exponentialRampToValueAtTime(480, now + 0.22);

          const laserGain = ctx.createGain();
          laserGain.gain.setValueAtTime(0.001, now);
          laserGain.gain.linearRampToValueAtTime(0.28, now + 0.008);
          laserGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

          const shaper = this._createDrive(ctx, 22);
          if (shaper) {
            laserFilter.connect(shaper);
            shaper.connect(laserGain);
          } else {
            laserFilter.connect(laserGain);
          }
          laserGain.connect(out);

          [
            { type: 'sawtooth', start: 2900, end: 310 },
            { type: 'square', start: 1950, end: 220 },
          ].forEach(({ type, start, end }) => {
            const osc = ctx.createOscillator();
            osc.type = type;
            osc.frequency.setValueAtTime(start, now);
            osc.frequency.exponentialRampToValueAtTime(end, now + 0.2);
            osc.connect(laserFilter);
            osc.start(now);
            osc.stop(now + 0.25);
          });

          // Supersonic crackle / air zip
          this._playNoiseSweep(ctx, out, now + 0.015, {
            filterType: 'bandpass',
            startFreq: 5200,
            endFreq: 1100,
            q: 3.8,
            duration: 0.22,
            attack: 0.012,
            peakGain: 0.22,
          });
          break;
        }

        case 'mage': {
          // Plasma warp boom: deep warp sub-drop + arcane FM surge + high-voltage crackle
          this._playSubThump(ctx, out, now, {
            startFreq: 150,
            endFreq: 34,
            duration: 0.34,
            peakGain: 0.4,
            drive: 26,
          });

          // Plasma warp carrier + modulator
          const carrier = ctx.createOscillator();
          const mod = ctx.createOscillator();
          const modGain = ctx.createGain();
          const warpFilter = ctx.createBiquadFilter();
          const warpGain = ctx.createGain();

          carrier.type = 'sawtooth';
          carrier.frequency.setValueAtTime(220, now);
          carrier.frequency.exponentialRampToValueAtTime(760, now + 0.09);
          carrier.frequency.exponentialRampToValueAtTime(140, now + 0.32);

          mod.type = 'sine';
          mod.frequency.setValueAtTime(64, now);
          mod.frequency.exponentialRampToValueAtTime(190, now + 0.14);
          modGain.gain.setValueAtTime(240, now);
          modGain.gain.exponentialRampToValueAtTime(18, now + 0.32);

          warpFilter.type = 'lowpass';
          warpFilter.Q.setValueAtTime(5.5, now);
          warpFilter.frequency.setValueAtTime(700, now);
          warpFilter.frequency.exponentialRampToValueAtTime(3800, now + 0.1);
          warpFilter.frequency.exponentialRampToValueAtTime(500, now + 0.34);

          warpGain.gain.setValueAtTime(0.001, now);
          warpGain.gain.linearRampToValueAtTime(0.24, now + 0.025);
          warpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

          mod.connect(modGain);
          modGain.connect(carrier.frequency);
          carrier.connect(warpFilter);
          warpFilter.connect(warpGain);
          warpGain.connect(out);

          mod.start(now);
          carrier.start(now);
          mod.stop(now + 0.36);
          carrier.stop(now + 0.36);

          // Crystalline arcane shimmer + plasma crackle
          const shimmerFreqs = [659.25, 987.77, 1479.98, 1975.53];
          shimmerFreqs.forEach((f, idx) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            const t = now + idx * 0.026;
            osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(f, t);
            osc.frequency.exponentialRampToValueAtTime(f * 1.08, t + 0.2);

            g.gain.setValueAtTime(0.001, t);
            g.gain.linearRampToValueAtTime(0.11, t + 0.015);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);

            osc.connect(g);
            g.connect(out);
            osc.start(t);
            osc.stop(t + 0.26);
          });

          this._playNoiseSweep(ctx, out, now, {
            filterType: 'bandpass',
            startFreq: 1400,
            midFreq: 4600,
            midTime: 0.08,
            endFreq: 900,
            q: 2.2,
            duration: 0.28,
            attack: 0.02,
            peakGain: 0.2,
            drive: 16,
          });
          break;
        }

        case 'monk': {
          // Heavy double-punch + expanding ki shockwave
          // Strike 1: quick kinetic snap + punch
          this._playSubThump(ctx, out, now, {
            startFreq: 175,
            endFreq: 52,
            duration: 0.14,
            peakGain: 0.36,
            drive: 20,
          });
          this._playNoiseSweep(ctx, out, now, {
            filterType: 'bandpass',
            startFreq: 1600,
            endFreq: 520,
            q: 1.8,
            duration: 0.08,
            attack: 0.004,
            peakGain: 0.3,
            drive: 24,
          });

          // Strike 2 (85ms later): colossal heavy slam + shockwave rumble
          const t2 = now + 0.085;
          this._playSubThump(ctx, out, t2, {
            startFreq: 165,
            endFreq: 32,
            duration: 0.32,
            peakGain: 0.46,
            drive: 34,
          });
          this._playNoiseSweep(ctx, out, t2, {
            filterType: 'lowpass',
            startFreq: 2200,
            endFreq: 240,
            q: 1.6,
            duration: 0.26,
            attack: 0.006,
            peakGain: 0.32,
            drive: 28,
          });

          // Resonant ki shockwave ring
          const gong = ctx.createOscillator();
          const gongGain = ctx.createGain();
          gong.type = 'triangle';
          gong.frequency.setValueAtTime(246.94, t2);
          gong.frequency.exponentialRampToValueAtTime(110, t2 + 0.34);

          gongGain.gain.setValueAtTime(0.001, t2);
          gongGain.gain.linearRampToValueAtTime(0.24, t2 + 0.012);
          gongGain.gain.exponentialRampToValueAtTime(0.001, t2 + 0.36);

          gong.connect(gongGain);
          gongGain.connect(out);
          gong.start(t2);
          gong.stop(t2 + 0.38);
          break;
        }

        case 'swordsman':
        default: {
          // Icy slash + crystalline steel chime + punchy sub-bass cut
          this._playSubThump(ctx, out, now, {
            startFreq: 145,
            endFreq: 42,
            duration: 0.19,
            peakGain: 0.36,
            drive: 18,
          });

          // Razor icy blade whoosh
          this._playNoiseSweep(ctx, out, now, {
            filterType: 'bandpass',
            startFreq: 750,
            midFreq: 5200,
            midTime: 0.075,
            endFreq: 1200,
            q: 2.6,
            duration: 0.25,
            attack: 0.025,
            peakGain: 0.32,
            drive: 14,
          });

          // High-frequency frost crackle
          this._playNoiseSweep(ctx, out, now + 0.02, {
            filterType: 'highpass',
            startFreq: 4200,
            endFreq: 6800,
            q: 1.2,
            duration: 0.16,
            attack: 0.01,
            peakGain: 0.16,
          });

          // Icy crystalline chime + metallic steel edge
          const chimeNotes = [2093.0, 3135.96, 4186.01];
          chimeNotes.forEach((f, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const start = now + 0.02 + idx * 0.018;
            osc.type = idx === 0 ? 'sawtooth' : 'sine';
            osc.frequency.setValueAtTime(f, start);
            osc.frequency.exponentialRampToValueAtTime(f * 0.94, start + 0.2);

            const hp = ctx.createBiquadFilter();
            hp.type = 'highpass';
            hp.frequency.setValueAtTime(1600, start);

            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(idx === 0 ? 0.08 : 0.11, start + 0.012);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);

            osc.connect(hp);
            hp.connect(gain);
            gain.connect(out);
            osc.start(start);
            osc.stop(start + 0.24);
          });
          break;
        }
      }

      if (isCrit) {
        this._playCritLayer(ctx, out, now + 0.015);
      }
    } catch {
      // Ignore audio scheduling errors
    }
  }

  // Crisp percussive crunch + sub-bass body slam (stronger and longer rumble when isHeavy)
  playHit(isHeavy = false) {
    const ctx = this._getContext();
    if (!ctx) return;

    try {
      const out = this._getOutput(ctx);
      const now = ctx.currentTime;

      // Sub-bass body slam
      this._playSubThump(ctx, out, now, {
        startFreq: isHeavy ? 175 : 185,
        endFreq: isHeavy ? 26 : 40,
        duration: isHeavy ? 0.42 : 0.22,
        peakGain: isHeavy ? 0.52 : 0.42,
        drive: isHeavy ? 38 : 22,
      });

      // Crisp transient crunch (high-mid snap)
      this._playNoiseSweep(ctx, out, now, {
        filterType: 'bandpass',
        startFreq: isHeavy ? 3200 : 2800,
        endFreq: isHeavy ? 750 : 1100,
        q: 1.5,
        duration: isHeavy ? 0.13 : 0.08,
        attack: 0.003,
        peakGain: isHeavy ? 0.36 : 0.28,
        drive: isHeavy ? 32 : 20,
      });

      // Low-pass body impact burst
      this._playNoiseSweep(ctx, out, now, {
        filterType: 'lowpass',
        startFreq: isHeavy ? 1400 : 950,
        endFreq: isHeavy ? 160 : 260,
        q: 1.8,
        duration: isHeavy ? 0.28 : 0.13,
        attack: 0.004,
        peakGain: isHeavy ? 0.36 : 0.26,
        drive: isHeavy ? 26 : 12,
      });

      // Heavy hit extra rumble + resonant knock
      if (isHeavy) {
        const rumble = ctx.createOscillator();
        const rGain = ctx.createGain();
        rumble.type = 'triangle';
        rumble.frequency.setValueAtTime(92, now + 0.02);
        rumble.frequency.exponentialRampToValueAtTime(28, now + 0.45);

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(260, now + 0.02);

        rGain.gain.setValueAtTime(0.001, now + 0.02);
        rGain.gain.linearRampToValueAtTime(0.32, now + 0.045);
        rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

        rumble.connect(lp);
        lp.connect(rGain);
        rGain.connect(out);
        rumble.start(now + 0.02);
        rumble.stop(now + 0.5);
      }
    } catch {
      // Ignore audio scheduling errors
    }
  }

  // Quick metallic/energy spark sound for mid-air skirmish clashes
  playClash() {
    const ctx = this._getContext();
    if (!ctx) return;

    try {
      const out = this._getOutput(ctx);
      const now = ctx.currentTime;
      // Slight pitch jitter so rapid skirmish clashes feel organic and dynamic
      const jitter = 0.96 + Math.random() * 0.08;

      // Tight kinetic contact thump
      this._playSubThump(ctx, out, now, {
        startFreq: 230 * jitter,
        endFreq: 85,
        duration: 0.075,
        peakGain: 0.22,
        drive: 16,
      });

      // Metallic blade/energy clang (inharmonic partials)
      const partials = [
        { f: 1480 * jitter, g: 0.14, d: 0.17, type: 'triangle' },
        { f: 2340 * jitter, g: 0.12, d: 0.15, type: 'sawtooth' },
        { f: 3710 * jitter, g: 0.09, d: 0.12, type: 'sine' },
      ];
      partials.forEach(({ f, g, d, type }) => {
        const osc = ctx.createOscillator();
        const hp = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 0.92, now + d);

        hp.type = 'highpass';
        hp.frequency.setValueAtTime(1100, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(g, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.001, now + d);

        osc.connect(hp);
        hp.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + d + 0.02);
      });

      // Electric energy spark crackle
      this._playNoiseSweep(ctx, out, now, {
        filterType: 'highpass',
        startFreq: 3400,
        endFreq: 7200,
        q: 1.6,
        duration: 0.11,
        attack: 0.003,
        peakGain: 0.24,
        drive: 20,
      });
    } catch {
      // Ignore audio scheduling errors
    }
  }

  // Dramatic anime power-up riser + explosive impact chord for combo >= 3 / Ultimate strikes
  playUltimate() {
    const ctx = this._getContext();
    if (!ctx) return;

    try {
      const out = this._getOutput(ctx);
      const now = ctx.currentTime;
      const dropTime = now + 0.36;

      // Phase 1: Anime power-up riser (0.0s -> 0.36s)
      const riserFilter = ctx.createBiquadFilter();
      riserFilter.type = 'bandpass';
      riserFilter.Q.setValueAtTime(3.0, now);
      riserFilter.frequency.setValueAtTime(420, now);
      riserFilter.frequency.exponentialRampToValueAtTime(4800, dropTime);

      const riserGain = ctx.createGain();
      riserGain.gain.setValueAtTime(0.001, now);
      riserGain.gain.linearRampToValueAtTime(0.24, dropTime - 0.02);
      riserGain.gain.exponentialRampToValueAtTime(0.001, dropTime + 0.04);

      riserFilter.connect(riserGain);
      riserGain.connect(out);

      [
        { type: 'sawtooth', start: 185, end: 1174.66 },
        { type: 'triangle', start: 277.18, end: 1760.0 },
      ].forEach(({ type, start, end }) => {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(start, now);
        osc.frequency.exponentialRampToValueAtTime(end, dropTime);
        osc.connect(riserFilter);
        osc.start(now);
        osc.stop(dropTime + 0.05);
      });

      // Swirling energy charge noise
      this._playNoiseSweep(ctx, out, now, {
        filterType: 'bandpass',
        startFreq: 550,
        endFreq: 6200,
        q: 2.4,
        duration: 0.36,
        attack: 0.28,
        peakGain: 0.24,
      });

      // Rapid ascending crystalline power-up pings
      const chargeNotes = [587.33, 739.99, 880.0, 1174.66, 1479.98];
      chargeNotes.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const t = now + idx * 0.062;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);

        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.12, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.16);
      });

      // Phase 2: Explosive impact drop + heroic anime chord (at dropTime)
      this._playSubThump(ctx, out, dropTime, {
        startFreq: 165,
        endFreq: 24,
        duration: 0.68,
        peakGain: 0.56,
        drive: 40,
      });

      // Wide explosive shockwave burst
      this._playNoiseSweep(ctx, out, dropTime, {
        filterType: 'lowpass',
        startFreq: 5200,
        endFreq: 180,
        q: 1.2,
        duration: 0.55,
        attack: 0.008,
        peakGain: 0.38,
        drive: 30,
      });

      // Heroic resonant power chord (D4 - A4 - D5 - F#5 - A5 - D6)
      const chordFilter = ctx.createBiquadFilter();
      chordFilter.type = 'lowpass';
      chordFilter.Q.setValueAtTime(2.8, dropTime);
      chordFilter.frequency.setValueAtTime(6200, dropTime);
      chordFilter.frequency.exponentialRampToValueAtTime(1100, dropTime + 0.72);

      const chordGain = ctx.createGain();
      chordGain.gain.setValueAtTime(0.001, dropTime);
      chordGain.gain.linearRampToValueAtTime(0.28, dropTime + 0.02);
      chordGain.gain.exponentialRampToValueAtTime(0.001, dropTime + 0.78);

      const shaper = this._createDrive(ctx, 20);
      if (shaper) {
        chordFilter.connect(shaper);
        shaper.connect(chordGain);
      } else {
        chordFilter.connect(chordGain);
      }
      chordGain.connect(out);

      const chordFreqs = [293.66, 440.0, 587.33, 739.99, 880.0, 1174.66];
      chordFreqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx < 3 ? 'sawtooth' : 'triangle';
        const detune = idx % 2 === 0 ? 1.003 : 0.997;
        osc.frequency.setValueAtTime(f * detune, dropTime);
        osc.connect(chordFilter);
        osc.start(dropTime);
        osc.stop(dropTime + 0.82);
      });
    } catch {
      // Ignore audio scheduling errors
    }
  }

  // Pleasant rising major chord chime (C5 -> E5 -> G5 -> C6)
  playCorrect() {
    const ctx = this._getContext();
    if (!ctx) return;

    try {
      const out = this._getOutput(ctx);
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
        gain.connect(out);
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
      const out = this._getOutput(ctx);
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
        gain.connect(out);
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
      const out = this._getOutput(ctx);
      const now = ctx.currentTime;

      // Colossal K.O. sub-bass boom + shockwave explosion
      this._playSubThump(ctx, out, now, {
        startFreq: 155,
        endFreq: 24,
        duration: 0.62,
        peakGain: 0.56,
        drive: 38,
      });

      this._playNoiseSweep(ctx, out, now, {
        filterType: 'lowpass',
        startFreq: 3200,
        endFreq: 140,
        q: 1.4,
        duration: 0.46,
        attack: 0.008,
        peakGain: 0.36,
        drive: 28,
      });

      // Follow-up melody after K.O. impact
      if (isVictory) {
        // Triumphant major fanfare: C5 - E5 - G5 - C6 (sustained with bright harmony)
        const fanfare = [
          { f: 523.25, t: 0.24, d: 0.2 },
          { f: 659.25, t: 0.38, d: 0.2 },
          { f: 783.99, t: 0.52, d: 0.24 },
          { f: 1046.5, t: 0.7, d: 0.72 },
        ];
        fanfare.forEach(({ f, t, d }, idx) => {
          const start = now + t;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, start);

          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(0.24, start + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, start + d);

          osc.connect(gain);
          gain.connect(out);
          osc.start(start);
          osc.stop(start + d + 0.04);

          // Add triumphant harmonic chord on final sustained note
          if (idx === fanfare.length - 1) {
            [523.25, 659.25, 783.99].forEach((hf) => {
              const hOsc = ctx.createOscillator();
              const hGain = ctx.createGain();
              hOsc.type = 'sine';
              hOsc.frequency.setValueAtTime(hf, start);
              hGain.gain.setValueAtTime(0.001, start);
              hGain.gain.linearRampToValueAtTime(0.11, start + 0.03);
              hGain.gain.exponentialRampToValueAtTime(0.001, start + d);
              hOsc.connect(hGain);
              hGain.connect(out);
              hOsc.start(start);
              hOsc.stop(start + d + 0.04);
            });
          }
        });
      } else {
        // Somber descending defeat cadence: G4 - F4 - Eb4 - C4
        const cadence = [
          { f: 392.0, t: 0.26, d: 0.24 },
          { f: 349.23, t: 0.48, d: 0.24 },
          { f: 311.13, t: 0.7, d: 0.26 },
          { f: 261.63, t: 0.94, d: 0.64 },
        ];
        cadence.forEach(({ f, t, d }) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const start = now + t;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, start);

          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(0.19, start + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, start + d);

          osc.connect(gain);
          gain.connect(out);
          osc.start(start);
          osc.stop(start + d + 0.04);
        });
      }
    } catch {
      // Ignore audio scheduling errors
    }
  }

  // Dedicated victory / defeat convenience wrappers for full backward compatibility
  playVictory() {
    this.playKO(true);
  }

  playDefeat() {
    this.playKO(false);
  }
}

export const soundEngine = new SoundEngine();
export default soundEngine;
