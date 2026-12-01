class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.lastTapSound = 0;
    this.lastDartSound = 0;
    this.lastCatchSound = 0;
    this.unlocked = false;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.unlocked && this.ctx) {
      try {
        const buffer = this.ctx.createBuffer(1, 1, 22050);
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(this.ctx.destination);
        source.start(0);
        this.unlocked = true;
      } catch {
        // Ignore unlock error
      }
    }
    return this.ctx;
  }

  unlock() {
    if (!this.enabled) return;
    this.ensureContext();
  }

  playTone(ctx, { type = 'sine', fStart, fPeak = null, fEnd, start, dur, vol }) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fStart, start);
    if (fPeak !== null) {
      osc.frequency.exponentialRampToValueAtTime(fPeak, start + dur * 0.4);
      osc.frequency.exponentialRampToValueAtTime(fEnd, start + dur);
    } else if (fEnd && fEnd !== fStart) {
      osc.frequency.exponentialRampToValueAtTime(fEnd, start + dur);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol, start + Math.min(0.012, dur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(start);
    osc.stop(start + dur + 0.01);
  }

  playUiTick() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(ctx, {
      type: 'sine',
      fStart: 640,
      fEnd: 900,
      start: ctx.currentTime,
      dur: 0.038,
      vol: 0.04,
    });
  }

  playExitDone() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, idx) => {
      this.playTone(ctx, {
        type: 'sine',
        fStart: freq,
        fEnd: freq,
        start: now + idx * 0.075,
        dur: 0.22,
        vol: 0.065,
      });
    });
  }

  playTap(world) {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastTapSound < 105) return;
    this.lastTapSound = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (world === 'koi') {
      const base = 250 + Math.random() * 65;
      this.playTone(ctx, { fStart: base, fEnd: base * 1.85, start: now, dur: 0.095, vol: 0.05 });
    } else if (world === 'firefly') {
      this.playTone(ctx, {
        type: 'triangle',
        fStart: 760 + Math.random() * 120,
        fEnd: 520,
        start: now,
        dur: 0.06,
        vol: 0.024,
      });
    } else if (world === 'mouse' || world === 'spider') {
      this.playTone(ctx, {
        fStart: world === 'spider' ? 210 : 160,
        fEnd: 82,
        start: now,
        dur: 0.06,
        vol: 0.048,
      });
    } else if (world === 'feather') {
      this.playTone(ctx, {
        type: 'triangle',
        fStart: 920,
        fEnd: 640,
        start: now,
        dur: 0.055,
        vol: 0.025,
      });
    } else {
      this.playTone(ctx, {
        fStart: 540 + Math.random() * 80,
        fEnd: 420,
        start: now,
        dur: 0.05,
        vol: 0.028,
      });
    }
  }

  playDart(world) {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastDartSound < 750) return;
    this.lastDartSound = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (world === 'firefly') {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(310 + Math.random() * 60, now);
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(34, now);
      lfoGain.gain.setValueAtTime(35, now);

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.026, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.onended = () => {
        lfo.disconnect();
        lfoGain.disconnect();
        osc.disconnect();
        gain.disconnect();
      };
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.16);
      lfo.stop(now + 0.16);
    } else if (world === 'mouse' || world === 'spider') {
      const duration = 0.085;
      const length = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / length) * Math.PI) * 0.38;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2400, now);
      filter.Q.setValueAtTime(2.0, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.onended = () => {
        noise.disconnect();
        filter.disconnect();
        gain.disconnect();
      };
      noise.start(now);
    }
  }

  playCatch(world) {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastCatchSound < 60) return;
    this.lastCatchSound = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (world === 'koi') {
      [380, 570].forEach((f, idx) => {
        this.playTone(ctx, {
          fStart: f,
          fEnd: f * 2.1,
          start: now + idx * 0.055,
          dur: 0.18,
          vol: idx === 0 ? 0.1 : 0.07,
        });
      });
    } else if (world === 'firefly') {
      [1046.5, 1318.5, 1568.0].forEach((f, idx) => {
        this.playTone(ctx, {
          fStart: f + Math.random() * 15,
          fEnd: f,
          start: now + idx * 0.035,
          dur: 0.25,
          vol: 0.055,
        });
      });
    } else if (world === 'mouse') {
      [0, 0.085].forEach((offset, idx) => {
        this.playTone(ctx, {
          fStart: 2150,
          fPeak: idx === 0 ? 3150 : 2850,
          fEnd: 1950,
          start: now + offset,
          dur: 0.075,
          vol: idx === 0 ? 0.072 : 0.052,
        });
      });
    } else if (world === 'spider') {
      [420, 620].forEach((freq, idx) => {
        this.playTone(ctx, {
          type: 'triangle',
          fStart: freq,
          fEnd: freq * 0.72,
          start: now + idx * 0.045,
          dur: 0.1,
          vol: 0.078,
        });
      });
    } else if (world === 'feather') {
      [2093, 3136].forEach((f, idx) => {
        this.playTone(ctx, {
          fStart: f + Math.random() * 35,
          fEnd: f,
          start: now + idx * 0.03,
          dur: 0.22,
          vol: idx === 0 ? 0.055 : 0.038,
        });
      });
    } else {
      this.playTone(ctx, {
        fStart: 780,
        fEnd: 1320,
        start: now,
        dur: 0.15,
        vol: 0.085,
      });
    }
  }
}

export const soundEngine = new SoundEngine();
