// Procedural Web Audio Horror Engine for MADISON: DEAD AIR
// Zero external dependencies; unlocks automatically on first user gesture.

class HorrorAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.volume = 0.55;
    this.currentMood = null;
    this.ambientNodes = [];
    this.heartbeatTimer = null;
    this.typeTickAt = 0;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : this.volume;
    this.master.connect(this.ctx.destination);
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = !!muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.05);
    }
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.master && this.ctx && !this.muted) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  stopAmbient() {
    const now = this.ctx ? this.ctx.currentTime : 0;
    for (const node of this.ambientNodes) {
      try {
        if (node.gain && node.gain.gain) {
          node.gain.gain.setTargetAtTime(0.0001, now, 0.35);
        }
        if (node.src && node.src.stop) {
          node.src.stop(now + 1.1);
        }
      } catch {}
    }
    this.ambientNodes = [];
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  createNoiseBuffer(seconds = 3) {
    const ctx = this.ensure();
    if (!ctx) return null;
    const len = ctx.sampleRate * seconds;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      // soft brown/pinkish blend
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 3.0;
    }
    return buf;
  }

  setMood(mood = 'basement') {
    if (this.currentMood === mood && this.ambientNodes.length) return;
    this.currentMood = mood;
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    this.stopAmbient();

    const now = ctx.currentTime;
    const presets = {
      basement: { f1: 58, f2: 60.6, f3: 116, lp: 260, noise: 0.07, gain: 0.12 },
      corridor: { f1: 110, f2: 112.4, f3: 164.8, lp: 420, noise: 0.05, gain: 0.1 },
      static:   { f1: 72, f2: 75.5, f3: 218, lp: 900, noise: 0.14, gain: 0.11 },
      velvette: { f1: 82.4, f2: 123.5, f3: 155.6, lp: 340, noise: 0.04, gain: 0.1 },
      hypno:    { f1: 98, f2: 101.8, f3: 196.6, lp: 520, noise: 0.05, gain: 0.11 },
      madison:  { f1: 130.8, f2: 132.9, f3: 195.2, lp: 640, noise: 0.08, gain: 0.12 },
      calm:     { f1: 65.4, f2: 98, f3: 130.8, lp: 220, noise: 0.03, gain: 0.07 },
      dread:    { f1: 46, f2: 48.2, f3: 93.1, lp: 190, noise: 0.11, gain: 0.15 },
    };
    const p = presets[mood] || presets.basement;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = p.lp;
    filter.Q.value = 1.6;

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.exponentialRampToValueAtTime(p.gain, now + 1.2);

    filter.connect(bus);
    bus.connect(this.master);

    [p.f1, p.f2, p.f3].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 2 ? 'triangle' : 'sawtooth';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = idx === 2 ? 0.16 : 0.22;
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      this.ambientNodes.push({ src: osc, gain: bus });
    });

    // subtle LFO filter sweep
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = mood === 'hypno' ? 0.35 : 0.11;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = mood === 'hypno' ? 240 : 90;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start(now);
    this.ambientNodes.push({ src: lfo, gain: bus });

    // room hiss / rain
    const nbuf = this.createNoiseBuffer(3);
    if (nbuf) {
      const nsrc = ctx.createBufferSource();
      nsrc.buffer = nbuf;
      nsrc.loop = true;
      const nfilt = ctx.createBiquadFilter();
      nfilt.type = 'bandpass';
      nfilt.frequency.value = mood === 'static' ? 1800 : 620;
      nfilt.Q.value = mood === 'static' ? 0.9 : 0.6;
      const ng = ctx.createGain();
      ng.gain.value = p.noise;
      nsrc.connect(nfilt);
      nfilt.connect(ng);
      ng.connect(bus);
      nsrc.start(now);
      this.ambientNodes.push({ src: nsrc, gain: bus });
    }

    if (mood === 'dread' || mood === 'hypno') {
      const interval = mood === 'dread' ? 1050 : 1400;
      this.heartbeatTimer = setInterval(() => {
        if (!this.muted) this.playHeartbeat();
      }, interval);
    }
  }

  playHeartbeat() {
    const ctx = this.ctx;
    if (!ctx || !this.master || this.muted) return;
    const t = ctx.currentTime;
    const thump = (delay, peak, freq) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + delay);
      osc.frequency.exponentialRampToValueAtTime(28, t + delay + 0.14);
      g.gain.setValueAtTime(0.0001, t + delay);
      g.gain.exponentialRampToValueAtTime(peak, t + delay + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.18);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + delay);
      osc.stop(t + delay + 0.2);
    };
    thump(0, 0.24, 68);
    thump(0.22, 0.15, 58);
  }

  playTypeTick(speaker = 'narrator') {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = performance.now();
    if (now - this.typeTickAt < 46) return;
    this.typeTickAt = now;

    const pitchMap = {
      madison: 640,
      sasha: 310,
      velvette: 260,
      lux: 430,
      system: 920,
      samira: 360,
      narrator: 200,
    };
    const base = pitchMap[speaker] || 220;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = speaker === 'system' ? 'square' : 'triangle';
    osc.frequency.setValueAtTime(base + (Math.random() - 0.5) * 45, t);
    g.gain.setValueAtTime(0.026, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.038);
  }

  playSfx(name) {
    const ctx = this.ensure();
    if (!ctx || !this.master || this.muted) return;
    const t = ctx.currentTime;

    if (name === 'choice') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.exponentialRampToValueAtTime(620, t + 0.08);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.18);
    } else if (name === 'clue') {
      [523.25, 659.25, 783.99].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t + i * 0.07);
        g.gain.setValueAtTime(0.001, t + i * 0.07);
        g.gain.exponentialRampToValueAtTime(0.12, t + i * 0.07 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.07 + 0.35);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t + i * 0.07);
        osc.stop(t + i * 0.07 + 0.38);
      });
    } else if (name === 'snap' || name === 'glitch') {
      const buf = this.createNoiseBuffer(0.28);
      if (buf) {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filt = ctx.createBiquadFilter();
        filt.type = 'highpass';
        filt.frequency.value = name === 'snap' ? 900 : 1400;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.35, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + (name === 'snap' ? 0.14 : 0.25));
        src.connect(filt);
        filt.connect(g);
        g.connect(this.master);
        src.start(t);
        src.stop(t + 0.28);
      }
      const osc = ctx.createOscillator();
      const g2 = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(name === 'snap' ? 140 : 95, t);
      osc.frequency.exponentialRampToValueAtTime(34, t + 0.22);
      g2.gain.setValueAtTime(0.22, t);
      g2.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(g2);
      g2.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.26);
    } else if (name === 'eas') {
      [853, 960].forEach((f) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = f;
        g.gain.setValueAtTime(0.001, t);
        g.gain.setValueAtTime(0.09, t + 0.01);
        g.gain.setValueAtTime(0.001, t + 0.24);
        g.gain.setValueAtTime(0.09, t + 0.34);
        g.gain.setValueAtTime(0.001, t + 0.56);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.6);
      });
    } else if (name === 'sting') {
      [146.8, 155.6, 207.7].forEach((f) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = f;
        const filt = ctx.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(1600, t);
        filt.frequency.exponentialRampToValueAtTime(220, t + 1.2);
        g.gain.setValueAtTime(0.11, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.35);
        osc.connect(filt);
        filt.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 1.4);
      });
    } else if (name === 'string') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(587.3, t);
      osc.frequency.exponentialRampToValueAtTime(554.3, t + 0.7);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.85);
    } else if (name === 'ending') {
      [130.8, 155.6, 196, 261.6].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = f;
        g.gain.setValueAtTime(0.001, t + i * 0.14);
        g.gain.exponentialRampToValueAtTime(0.1, t + i * 0.14 + 0.1);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t + i * 0.14);
        osc.stop(t + 2.9);
      });
    }
  }
}

export const audio = new HorrorAudio();
