// Kitsune Koto — Procedural Plucked String & Zen Percussion Web Audio Engine

export class KotoAudio {
  constructor() {
    this.ctx = null;
    this.noiseBuf = null;
    this.volume = 0.72;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(this.ctx.destination);
      const len = Math.floor(this.ctx.sampleRate * 0.5);
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  pluck(freq, oshide = false, dur = 2.1) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Harmonic string body (fundamental + 2nd + 3rd)
    const body = ctx.createGain();
    body.gain.setValueAtTime(0.001, now);
    body.gain.linearRampToValueAtTime(0.32, now + 0.006);
    body.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(Math.min(7200, freq * 8), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.4), now + dur * 0.75);

    body.connect(filter).connect(this.master);

    [
      { mul: 1, type: "triangle", g: 0.72 },
      { mul: 2, type: "sine", g: 0.28 },
      { mul: 3, type: "sine", g: 0.12 },
    ].forEach((h) => {
      const osc = ctx.createOscillator();
      osc.type = h.type;
      const base = freq * h.mul;
      osc.frequency.setValueAtTime(base, now);
      if (oshide) {
        osc.frequency.setValueAtTime(base, now + 0.08);
        osc.frequency.exponentialRampToValueAtTime(base * 1.0595, now + 0.26);
      }
      const hg = ctx.createGain();
      hg.gain.value = h.g;
      osc.connect(hg).connect(body);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    });

    // Crisp plectrum (tsume) transient
    const n = ctx.createBufferSource();
    n.buffer = this.noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = Math.min(4800, freq * 4.5);
    bp.Q.value = 3.2;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.18, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    n.connect(bp).connect(ng).connect(this.master);
    n.start(now);
    n.stop(now + 0.045);
  }

  playPerc(kind) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (kind === "taiko") {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(112, now);
      osc.frequency.exponentialRampToValueAtTime(44, now + 0.26);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.42, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(g).connect(this.master);
      osc.start(now);
      osc.stop(now + 0.38);
    } else if (kind === "shime") {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.08);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.2, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(g).connect(this.master);
      osc.start(now);
      osc.stop(now + 0.13);
    } else if (kind === "wood") {
      const osc = ctx.createOscillator();
      osc.type = "square";
      osc.frequency.setValueAtTime(980, now);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1150;
      bp.Q.value = 9;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(bp).connect(g).connect(this.master);
      osc.start(now);
      osc.stop(now + 0.08);
    } else {
      // Wind chime
      [1567.98, 2093.0].forEach((f, i) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + i * 0.02);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.08, now + i * 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
        osc.connect(g).connect(this.master);
        osc.start(now + i * 0.02);
        osc.stop(now + 0.95);
      });
    }
  }
}
