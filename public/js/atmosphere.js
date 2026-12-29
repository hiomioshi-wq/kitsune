// Kitsune Reading Atmosphere — lightweight, GPU-friendly ambient weather/vibe overlay.
// Modes: off | rain | snow | petals | fireflies | embers | stars | aurora | lanterns | dust | confetti

const KEY = "kitsune.atmosphere";
const INTENSITY_KEY = "kitsune.atmosphere.intensity";
export const ATMOSPHERE_MODES = [
  { id: "off", label: "Off", emoji: "○" },
  { id: "rain", label: "Rain", emoji: "🌧" },
  { id: "snow", label: "Snow", emoji: "❄" },
  { id: "petals", label: "Petals", emoji: "🌸" },
  { id: "fireflies", label: "Fireflies", emoji: "✨" },
  { id: "embers", label: "Embers", emoji: "🔥" },
  { id: "stars", label: "Stars", emoji: "★" },
  { id: "aurora", label: "Aurora", emoji: "🌌" },
  { id: "lanterns", label: "Lanterns", emoji: "🏮" },
  { id: "dust", label: "Sun Dust", emoji: "☀" },
  { id: "confetti", label: "Confetti", emoji: "🎉" },
];
const MODES = new Set(ATMOSPHERE_MODES.map((m) => m.id));
const INTENSITIES = { soft: 0.55, normal: 1, lush: 1.55 };

let canvas = null;
let ctx = null;
let raf = 0;
let mode = "off";
let intensity = "normal";
let particles = [];
let burstParticles = [];
let w = 0;
let h = 0;
let dpr = 1;
let paused = false;
let clock = 0;
let pointer = { x: -999, y: -999, active: false };

const reduceMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const subs = new Set();
export const onAtmosphereChange = (fn) => (subs.add(fn), () => subs.delete(fn));
const emit = () => subs.forEach((fn) => { try { fn({ mode, intensity }); } catch {} });

function ensureCanvas() {
  if (canvas?.isConnected) return;
  canvas = document.createElement("canvas");
  canvas.id = "kt-atmos-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  ctx = canvas.getContext("2d");
  resize();
}

function resize() {
  if (!canvas) return;
  dpr = Math.min(2, window.devicePixelRatio || 1);
  w = window.innerWidth;
  h = window.innerHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

const CONFETTI_COLORS = ["#ff8a5b", "#ffd166", "#7bdff2", "#b8f2e6", "#f7a1c4", "#c3b1ff"];

function spawn(kind, scatter = false) {
  const x = Math.random() * w;
  const y = scatter ? Math.random() * h : (kind === "embers" || kind === "lanterns") ? h + 24 : -16;
  switch (kind) {
    case "rain":
      return { x, y, vx: -1.4 - Math.random() * 0.8, vy: 11 + Math.random() * 7, len: 14 + Math.random() * 14, a: 0.14 + Math.random() * 0.18 };
    case "snow":
      return { x, y, r: 1.2 + Math.random() * 2.5, vy: 0.6 + Math.random() * 1.1, sway: Math.random() * Math.PI * 2, spd: 0.012 + Math.random() * 0.015, a: 0.35 + Math.random() * 0.45 };
    case "petals":
      return { x, y, s: 4 + Math.random() * 4.5, vx: 0.4 + Math.random() * 0.8, vy: 0.8 + Math.random() * 1.1, rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.04, sway: Math.random() * Math.PI * 2, a: 0.45 + Math.random() * 0.35 };
    case "fireflies":
      return { x: Math.random() * w, y: Math.random() * h, r: 1.5 + Math.random() * 2.2, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.25, ph: Math.random() * Math.PI * 2, ps: 0.02 + Math.random() * 0.025 };
    case "embers":
      return { x, y, r: 1.2 + Math.random() * 2.2, vx: (Math.random() - 0.5) * 0.6, vy: -(1.1 + Math.random() * 1.6), sway: Math.random() * Math.PI * 2, a: 0.4 + Math.random() * 0.45, hue: 18 + Math.random() * 28 };
    case "stars":
      return { x: Math.random() * w, y: Math.random() * h, r: 0.8 + Math.random() * 1.6, ph: Math.random() * Math.PI * 2, ps: 0.01 + Math.random() * 0.022 };
    case "aurora":
      return { x: Math.random() * w, y: Math.random() * h * 0.6, r: 0.7 + Math.random() * 1.3, ph: Math.random() * Math.PI * 2, ps: 0.008 + Math.random() * 0.018 };
    case "lanterns": {
      const s = 9 + Math.random() * 10;
      return { x, y: scatter ? Math.random() * h : h + 30 + Math.random() * 60, s, vy: -(0.35 + Math.random() * 0.45), sway: Math.random() * Math.PI * 2, spd: 0.008 + Math.random() * 0.012, ph: Math.random() * Math.PI * 2, hue: 26 + Math.random() * 18, a: 0.72 + Math.random() * 0.22 };
    }
    case "dust":
      return { x: Math.random() * w, y: Math.random() * h, r: 0.9 + Math.random() * 2.1, vx: 0.12 + Math.random() * 0.22, vy: (Math.random() - 0.5) * 0.18, ph: Math.random() * Math.PI * 2, ps: 0.012 + Math.random() * 0.02, a: 0.22 + Math.random() * 0.35 };
    case "confetti":
      return { x, y, w: 5 + Math.random() * 5, h: 3 + Math.random() * 4, vx: (Math.random() - 0.5) * 1.6, vy: 1.5 + Math.random() * 2.2, rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.12, tilt: Math.random() * Math.PI, color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)], a: 0.85 };
    default:
      return null;
  }
}

const BASE_COUNTS = { rain: 58, snow: 48, petals: 28, fireflies: 26, embers: 34, stars: 64, aurora: 42, lanterns: 14, dust: 52, confetti: 42 };

function seed(kind) {
  const scale = INTENSITIES[intensity] || 1;
  const n = Math.max(4, Math.round((BASE_COUNTS[kind] || 0) * scale));
  particles = Array.from({ length: n }, () => spawn(kind, true)).filter(Boolean);
}

function isDark() {
  const dt = document.documentElement.dataset.theme;
  if (dt === "dark") return true;
  if (dt === "light") return false;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

function drawAurora(dark) {
  const bands = [
    { yBase: h * 0.18, amp: 38, freq: 0.0022, spd: 0.008, color: dark ? "rgba(88, 224, 178, 0.16)" : "rgba(72, 190, 165, 0.12)" },
    { yBase: h * 0.25, amp: 46, freq: 0.0017, spd: -0.006, color: dark ? "rgba(124, 152, 255, 0.14)" : "rgba(110, 140, 235, 0.1)" },
    { yBase: h * 0.13, amp: 28, freq: 0.0029, spd: 0.011, color: dark ? "rgba(218, 134, 255, 0.11)" : "rgba(198, 120, 225, 0.08)" },
  ];
  const scale = INTENSITIES[intensity] || 1;
  ctx.save();
  for (const b of bands) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    const step = 32;
    for (let x = 0; x <= w + step; x += step) {
      const y = b.yBase + Math.sin(x * b.freq + clock * b.spd) * b.amp + Math.cos(x * b.freq * 1.9 - clock * b.spd * 0.7) * (b.amp * 0.45);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, 0);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 0, 0, b.yBase + b.amp * 1.5);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(0.55, b.color);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = Math.min(1, 0.65 + scale * 0.35);
    ctx.fillStyle = grad;
    ctx.fill();
  }
  ctx.restore();
  // Subtle twinkling stars under the aurora
  ctx.fillStyle = dark ? "#f5f8ff" : "#9aa8c7";
  for (const p of particles) {
    p.ph += p.ps;
    ctx.globalAlpha = (dark ? 0.12 : 0.06) + (dark ? 0.48 : 0.2) * (0.5 + 0.5 * Math.sin(p.ph));
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSunbeams(dark) {
  ctx.save();
  const alpha = dark ? 0.045 : 0.09;
  for (let i = 0; i < 3; i++) {
    const x0 = w * (0.12 + i * 0.32) + Math.sin(clock * 0.004 + i) * 28;
    const beamW = Math.max(90, w * 0.14);
    const g = ctx.createLinearGradient(x0, 0, x0 + 180, h * 0.9);
    g.addColorStop(0, dark ? `rgba(255, 226, 168, ${alpha})` : `rgba(255, 214, 130, ${alpha})`);
    g.addColorStop(1, "rgba(255, 220, 150, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0 + beamW, 0);
    ctx.lineTo(x0 + beamW + 240, h);
    ctx.lineTo(x0 + 140, h);
    ctx.closePath();
    ctx.globalAlpha = 1;
    ctx.fill();
  }
  ctx.restore();
}

function drawBurst() {
  if (!burstParticles.length) return;
  for (let i = burstParticles.length - 1; i >= 0; i--) {
    const p = burstParticles[i];
    p.vy += 0.14;
    p.vx *= 0.985;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    p.life -= 0.012;
    if (p.life <= 0 || p.y > h + 40) {
      burstParticles.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  }
}

function tick() {
  raf = 0;
  if (!ctx || (mode === "off" && !burstParticles.length) || paused) return;
  clock++;
  ctx.clearRect(0, 0, w, h);
  const dark = isDark();

  if (mode === "rain") {
    ctx.strokeStyle = dark ? "rgba(175, 210, 255, 1)" : "rgba(75, 110, 155, 1)";
    ctx.lineWidth = 1.1;
    ctx.lineCap = "round";
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      ctx.globalAlpha = p.a;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.vx * (p.len / 10), p.y + p.len);
      ctx.stroke();
      p.x += p.vx;
      p.y += p.vy;
      if (p.y > h + 20 || p.x < -20) particles[i] = spawn("rain", false);
    }
  } else if (mode === "snow") {
    ctx.fillStyle = dark ? "#f2f6ff" : "#b8cbe0";
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.sway += p.spd;
      let dx = Math.sin(p.sway) * 0.45;
      if (pointer.active) {
        const dist = Math.hypot(p.x - pointer.x, p.y - pointer.y);
        if (dist < 110 && dist > 1) dx += ((p.x - pointer.x) / dist) * 0.85;
      }
      p.x += dx;
      p.y += p.vy;
      ctx.globalAlpha = p.a * (dark ? 0.9 : 0.72);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      if (p.y > h + 12) particles[i] = spawn("snow", false);
    }
  } else if (mode === "petals") {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.sway += 0.022;
      p.rot += p.vr;
      p.x += p.vx + Math.sin(p.sway) * 0.7;
      p.y += p.vy;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.a;
      ctx.fillStyle = dark ? "#ffb7cf" : "#f08cad";
      ctx.beginPath();
      ctx.ellipse(0, 0, p.s, p.s * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (p.y > h + 18 || p.x > w + 24) particles[i] = spawn("petals", false);
    }
  } else if (mode === "fireflies") {
    for (const p of particles) {
      p.ph += p.ps;
      p.x += p.vx + Math.sin(p.ph * 0.6) * 0.18;
      p.y += p.vy + Math.cos(p.ph * 0.5) * 0.14;
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;
      if (p.y < -10) p.y = h + 10;
      if (p.y > h + 10) p.y = -10;
      const glow = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(p.ph));
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
      g.addColorStop(0, `rgba(255, 224, 118, ${glow * (dark ? 0.95 : 0.7)})`);
      g.addColorStop(1, "rgba(255, 200, 75, 0)");
      ctx.globalAlpha = 1;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (mode === "embers") {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.sway += 0.03;
      p.x += p.vx + Math.sin(p.sway) * 0.45;
      p.y += p.vy;
      p.a *= 0.996;
      ctx.globalAlpha = p.a;
      ctx.fillStyle = `hsl(${p.hue} 96% ${dark ? 62 : 52}%)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      if (p.y < -14 || p.a < 0.06) particles[i] = spawn("embers", false);
    }
  } else if (mode === "stars") {
    ctx.fillStyle = dark ? "#ffecc2" : "#c98b40";
    for (const p of particles) {
      p.ph += p.ps;
      ctx.globalAlpha = (dark ? 0.12 : 0.08) + (dark ? 0.55 : 0.32) * (0.5 + 0.5 * Math.sin(p.ph));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (mode === "aurora") {
    drawAurora(dark);
  } else if (mode === "lanterns") {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.sway += p.spd;
      p.ph += 0.045;
      p.x += Math.sin(p.sway) * 0.42;
      p.y += p.vy;
      const flicker = 0.8 + 0.2 * Math.sin(p.ph);
      const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.s * 3.2);
      glow.addColorStop(0, `hsla(${p.hue}, 96%, 68%, ${0.42 * flicker * (dark ? 1 : 0.6)})`);
      glow.addColorStop(1, "rgba(255, 160, 60, 0)");
      ctx.globalAlpha = p.a;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.s * 3.2, 0, Math.PI * 2);
      ctx.fill();
      // Paper lantern body
      ctx.fillStyle = `hsla(${p.hue}, 92%, ${dark ? 74 : 62}%, ${0.88 * flicker})`;
      ctx.beginPath();
      ctx.roundRect(p.x - p.s * 0.55, p.y - p.s * 0.72, p.s * 1.1, p.s * 1.44, p.s * 0.38);
      ctx.fill();
      // Inner flame dot
      ctx.fillStyle = `rgba(255, 250, 210, ${0.95 * flicker})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y + p.s * 0.22, p.s * 0.22, 0, Math.PI * 2);
      ctx.fill();
      if (p.y < -p.s * 4) particles[i] = spawn("lanterns", false);
    }
  } else if (mode === "dust") {
    drawSunbeams(dark);
    for (const p of particles) {
      p.ph += p.ps;
      p.x += p.vx + Math.sin(p.ph * 0.7) * 0.14;
      p.y += p.vy + Math.cos(p.ph * 0.5) * 0.1;
      if (p.x > w + 10) p.x = -10;
      if (p.y < -10) p.y = h + 10;
      if (p.y > h + 10) p.y = -10;
      ctx.globalAlpha = p.a * (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(p.ph)));
      ctx.fillStyle = dark ? "#ffe8b6" : "#d7a44b";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (mode === "confetti") {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.rot += p.vr;
      p.tilt += 0.08;
      p.x += p.vx + Math.sin(p.tilt) * 0.5;
      p.y += p.vy;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, Math.max(0.25, Math.abs(Math.cos(p.tilt))));
      ctx.globalAlpha = p.a;
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
      if (p.y > h + 18) particles[i] = spawn("confetti", false);
    }
  }

  drawBurst();
  ctx.globalAlpha = 1;
  if (mode === "off" && !burstParticles.length) {
    ctx.clearRect(0, 0, w, h);
    if (canvas) canvas.hidden = true;
    return;
  }
  raf = requestAnimationFrame(tick);
}

export function getAtmosphere() {
  try {
    const saved = localStorage.getItem(KEY) || "off";
    return MODES.has(saved) ? saved : "off";
  } catch {
    return "off";
  }
}

export function getAtmosphereIntensity() {
  try {
    const saved = localStorage.getItem(INTENSITY_KEY) || "normal";
    return INTENSITIES[saved] ? saved : "normal";
  } catch {
    return "normal";
  }
}

export function setAtmosphereIntensity(next) {
  const lvl = INTENSITIES[next] ? next : "normal";
  intensity = lvl;
  try { localStorage.setItem(INTENSITY_KEY, lvl); } catch {}
  if (mode !== "off") seed(mode);
  emit();
  return lvl;
}

export function suggestAtmosphereForNow(date = new Date()) {
  const hr = date.getHours();
  const mo = date.getMonth();
  if (mo === 11 || mo === 0) return hr >= 18 || hr < 6 ? "aurora" : "snow";
  if (hr >= 5 && hr < 11) return "dust";
  if (hr >= 11 && hr < 17) return mo >= 2 && mo <= 4 ? "petals" : "dust";
  if (hr >= 17 && hr < 21) return "lanterns";
  return "stars";
}

export function burstConfetti({ x = window.innerWidth / 2, y = window.innerHeight * 0.35, count = 48 } = {}) {
  if (reduceMotion()) return;
  ensureCanvas();
  canvas.hidden = false;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.8 + Math.random() * 6.5;
    burstParticles.push({
      x,
      y,
      w: 5 + Math.random() * 6,
      h: 3 + Math.random() * 4,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 3.2,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.25,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      life: 0.9 + Math.random() * 0.45,
    });
  }
  if (!raf && !paused) raf = requestAnimationFrame(tick);
}

export function setAtmosphere(next, { userTriggered = false } = {}) {
  const m = MODES.has(next) ? next : "off";
  mode = m;
  try { localStorage.setItem(KEY, m); } catch {}
  emit();
  if (m === "off" || (!userTriggered && reduceMotion())) {
    if (!burstParticles.length) {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (ctx) ctx.clearRect(0, 0, w, h);
      if (canvas) canvas.hidden = true;
    }
    return m;
  }
  ensureCanvas();
  canvas.hidden = false;
  seed(m);
  if (!raf && !paused) raf = requestAnimationFrame(tick);
  return m;
}

export function startAtmosphere() {
  intensity = getAtmosphereIntensity();
  window.addEventListener("resize", () => {
    resize();
    if (mode !== "off") seed(mode);
  }, { passive: true });
  window.addEventListener("pointermove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  }, { passive: true });
  window.addEventListener("pointerleave", () => { pointer.active = false; }, { passive: true });
  document.addEventListener("visibilitychange", () => {
    paused = document.hidden;
    if (!paused && (mode !== "off" || burstParticles.length) && !raf) raf = requestAnimationFrame(tick);
  });
  setAtmosphere(getAtmosphere());
}
