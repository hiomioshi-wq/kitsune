// Kitsune Hanabi — Procedural Web Audio Fireworks & Koto Chime Synth

const PENTATONIC = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

export class HanabiAudio {
  constructor() {
    this.ctx = null;
    this.noiseBuf = null;
    this.enabled = true;
    this.chimes = true;
    this.volume = 0.65;
  }

  ensure() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(this.ctx.destination);
      this.noiseBuf = this._makeNoise(1.6);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
    }
  }

  _makeNoise(seconds) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  playLaunch(pan = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.42 + Math.random() * 0.2;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 11;
    filter.frequency.setValueAtTime(620 + Math.random() * 240, now);
    filter.frequency.exponentialRampToValueAtTime(1900 + Math.random() * 600, now + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.06, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    const panner = this._panner(pan);
    src.connect(filter).connect(g).connect(panner).connect(this.master);
    src.start(now);
    src.stop(now + dur + 0.05);
  }

  playBurst(size = 1, pan = 0, crackle = false) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const panner = this._panner(pan);
    panner.connect(this.master);

    // 1. Resonant low boom thump
    const osc = ctx.createOscillator();
    osc.type = "sine";
    const baseFreq = 92 + Math.random() * 28;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.36 * size);

    const og = ctx.createGain();
    og.gain.setValueAtTime(0.28 * Math.min(1.2, size), now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.42 * size);
    osc.connect(og).connect(panner);
    osc.start(now);
    osc.stop(now + 0.46 * size);

    // 2. Burst noise bloom
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(2600 + Math.random() * 1400, now);
    lp.frequency.exponentialRampToValueAtTime(180, now + 0.72 * size);

    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.24 * Math.min(1.2, size), now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.85 * size);
    src.connect(lp).connect(ng).connect(panner);
    src.start(now);
    src.stop(now + 0.9 * size);

    // 3. Optional secondary crackle pops
    if (crackle) {
      const pops = 4 + Math.floor(Math.random() * 5);
      for (let i = 0; i < pops; i++) {
        const t = now + 0.14 + Math.random() * 0.48;
        const ps = ctx.createBufferSource();
        ps.buffer = this.noiseBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.value = 3400 + Math.random() * 2000;
        const pg = ctx.createGain();
        pg.gain.setValueAtTime(0.06, t);
        pg.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
        ps.connect(hp).connect(pg).connect(panner);
        ps.start(t);
        ps.stop(t + 0.05);
      }
    }

    // 4. Optional pentatonic star-chime sparkle
    if (this.chimes) {
      const freq = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)];
      const co = ctx.createOscillator();
      co.type = "triangle";
      co.frequency.setValueAtTime(freq, now + 0.01);
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.001, now);
      cg.gain.linearRampToValueAtTime(0.055, now + 0.02);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      co.connect(cg).connect(panner);
      co.start(now);
      co.stop(now + 0.95);
    }
  }

  playLanternChime() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, now + i * 0.07);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + i * 0.07);
      g.gain.linearRampToValueAtTime(0.05, now + i * 0.07 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 1.1);
      osc.connect(g).connect(this.master);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 1.15);
    });
  }

  playFeverFanfare() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, now + i * 0.055);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + i * 0.055);
      g.gain.linearRampToValueAtTime(0.07, now + i * 0.055 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.65);
      osc.connect(g).connect(this.master);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.7);
    });
  }

  playTaiko() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(46, now + 0.24);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(g).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  _panner(pan) {
    if (this.ctx.createStereoPanner) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = Math.max(-0.85, Math.min(0.85, pan));
      return p;
    }
    const g = this.ctx.createGain();
    return g;
  }
}
