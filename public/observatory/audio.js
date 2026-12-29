// Procedural Web Audio Star-Harp & Cosmic Breeze Synth (zero external assets)

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export class StarAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.breezeNode = null;
    this.breezeGain = null;
    this.breezeOn = false;
  }

  ensure() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playStar(index = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freq = PENTATONIC[Math.abs(index) % PENTATONIC.length];
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    overtone.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    overtone.frequency.setValueAtTime(freq * 2, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    const og = ctx.createGain();
    og.gain.value = 0.03;
    osc.connect(gain);
    overtone.connect(og).connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    overtone.start(now);
    osc.stop(now + 1.0);
    overtone.stop(now + 1.0);
  }

  playConstellationComplete() {
    const ctx = this.ensure();
    if (!ctx) return;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    const now = ctx.currentTime;
    chord.forEach((f, i) => {
      const t = now + i * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.09, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.9);
    });
  }

  playMeteorCatch() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(2100, now + 0.16);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.1, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  playWishComet() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [261.63, 392.0, 523.25].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.008, now + 1.6);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.06 / (idx + 1), now + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.3);
    });
  }

  setBreeze(on) {
    this.breezeOn = on;
    if (!on) {
      if (this.breezeGain && this.ctx) {
        const now = this.ctx.currentTime;
        const cur = Math.max(0.0001, this.breezeGain.gain.value);
        this.breezeGain.gain.cancelScheduledValues(now);
        this.breezeGain.gain.setValueAtTime(cur, now);
        this.breezeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      }
      return;
    }
    const ctx = this.ensure();
    if (!ctx) return;
    if (!this.breezeNode) {
      const len = ctx.sampleRate * 3;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (last + 0.02 * white) / 1.02;
        last = data[i];
        data[i] *= 2.4;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 340;
      filter.Q.value = 0.7;
      const gain = ctx.createGain();
      gain.gain.value = 0.0001;
      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start();
      this.breezeNode = src;
      this.breezeGain = gain;
    }
    const now = ctx.currentTime;
    const cur = Math.max(0.0001, this.breezeGain.gain.value);
    this.breezeGain.gain.cancelScheduledValues(now);
    this.breezeGain.gain.setValueAtTime(cur, now);
    this.breezeGain.gain.exponentialRampToValueAtTime(0.045, now + 0.6);
  }
}
