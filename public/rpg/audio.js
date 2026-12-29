// Kitsune Quest — Procedural Web Audio SFX Engine
let ctx = null;
let enabled = true;

function ensureCtx() {
  if (!enabled) return null;
  if (!ctx && typeof window !== "undefined") {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur = 0.12, type = "triangle", gain = 0.08, endFreq = null, delay = 0) {
  const c = ensureCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq != null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(gain, now + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

export function setAudioEnabled(val) {
  enabled = !!val;
}

export function isAudioEnabled() {
  return enabled;
}

export const sfx = {
  step() { tone(165 + Math.random() * 25, 0.045, "sine", 0.035, 95); },
  hit() { tone(190, 0.1, "sawtooth", 0.075, 65); tone(95, 0.08, "triangle", 0.06, 48, 0.02); },
  crit() {
    tone(420, 0.09, "square", 0.06, 180);
    tone(780, 0.16, "triangle", 0.08, 360, 0.03);
  },
  magic() {
    tone(360, 0.22, "sine", 0.06, 720);
    tone(540, 0.24, "triangle", 0.05, 880, 0.05);
  },
  heal() {
    [440, 554, 659, 880].forEach((n, i) => tone(n, 0.18, "sine", 0.05, n * 1.01, i * 0.055));
  },
  guard() { tone(260, 0.14, "triangle", 0.06, 390); },
  chest() {
    [523, 659, 784, 1046].forEach((n, i) => tone(n, 0.2, "triangle", 0.065, null, i * 0.07));
  },
  levelUp() {
    [392, 523, 659, 784, 1046].forEach((n, i) => tone(n, 0.28, "triangle", 0.07, null, i * 0.075));
  },
  defeat() {
    [330, 294, 247, 196].forEach((n, i) => tone(n, 0.25, "sawtooth", 0.04, n * 0.92, i * 0.11));
  },
  enemyHit() { tone(125, 0.14, "sawtooth", 0.07, 52); },
  gate() {
    tone(294, 0.22, "sine", 0.06, 440);
    tone(440, 0.28, "sine", 0.05, 587, 0.08);
  },
};
