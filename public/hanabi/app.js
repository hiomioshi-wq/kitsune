// Kitsune Hanabi — Festival Edition (14 Shells, 12 Palettes, Boat, Sky Lanterns, Fever & Sequencer)
import { HanabiAudio } from "/hanabi/audio.js";

const STORAGE_KEY = "kitsuneHanabi.state.v1";

const SHELL_TYPES = [
  { id: "chrysanthemum", icon: "🌼", name: "Chrysanthemum", desc: "Classic trailing spherical burst" },
  { id: "peony", icon: "🌸", name: "Peony", desc: "Crisp round bloom of bright stars" },
  { id: "willow", icon: "🌾", name: "Weeping Willow", desc: "Long golden cascading arcs" },
  { id: "ring", icon: "◎", name: "Double Ring", desc: "Concentric halo rings in the sky" },
  { id: "kitsune", icon: "🦊", name: "Kitsune Star", desc: "Fox-mask silhouette with ear tips" },
  { id: "sakura", icon: "💮", name: "Sakura Petal", desc: "Five-lobed blossom burst" },
  { id: "crossette", icon: "✳", name: "Crossette", desc: "Splitting sub-burst crackle web" },
  { id: "kamuro", icon: "✨", name: "Kamuro Rain", desc: "Dense shimmering brocade curtain" },
  { id: "ninetail", icon: "🔥", name: "Nine-Tail Comet", desc: "Nine sweeping curved fox tails" },
  { id: "saturn", icon: "🪐", name: "Saturn Planet", desc: "Core sphere with tilted orbital ring" },
  { id: "galaxy", icon: "🌀", name: "Spiral Galaxy", desc: "Twin rotating logarithmic star arms" },
  { id: "heart", icon: "💖", name: "Heart Cluster", desc: "Luminous double-curve heart bloom" },
  { id: "thunder", icon: "⚡", name: "Thunder Brocade", desc: "Twin crackle rings & strobe flash" },
  { id: "waterfall", icon: "💧", name: "Falling Cascade", desc: "Horizontal silver curtain drop" },
];

const PALETTES = [
  { id: "foxfire", name: "Foxfire Amber", colors: ["#fef08a", "#fbbf24", "#fb923c", "#f43f5e"] },
  { id: "sakura", name: "Sakura Dusk", colors: ["#fff1f2", "#fda4af", "#f472b6", "#c084fc"] },
  { id: "edo", name: "Edo Indigo", colors: ["#e0f2fe", "#7dd3fc", "#818cf8", "#fbbf24"] },
  { id: "jade", name: "Jade Comet", colors: ["#ecfdf5", "#6ee7b7", "#2dd4bf", "#38bdf8"] },
  { id: "shrine", name: "Crimson Shrine", colors: ["#fef9c3", "#fb7185", "#ef4444", "#f97316"] },
  { id: "aurora", name: "Aurora Opal", colors: ["#a7f3d0", "#67e8f9", "#a78bfa", "#f9a8d4"] },
  { id: "gold", name: "Midnight Gold", colors: ["#ffffff", "#fef08a", "#f59e0b", "#d97706"] },
  { id: "ny2027", name: "New Year 2027", colors: ["#fef08a", "#fde047", "#f472b6", "#38bdf8"] },
  { id: "cyber", name: "Cyber Tokyo", colors: ["#22d3ee", "#e879f9", "#fde047", "#fb7185"] },
  { id: "matcha", name: "Matcha Lantern", colors: ["#fef9c3", "#a3e635", "#34d399", "#fbbf24"] },
  { id: "lotus", name: "Lotus Pearl", colors: ["#fff7ed", "#fbcfe8", "#c4b5fd", "#7dd3fc"] },
  { id: "solar", name: "Solar Flare", colors: ["#ffffff", "#fde047", "#f97316", "#dc2626"] },
];

const MOOD_SKIES = {
  festival: { top: "#050816", mid: "#101735", hor: "#2d2649", wTop: "#0c1428", wBot: "#040712", moon: "#fef3c7", glow: "rgba(251,191,36,0.12)" },
  newyear: { top: "#06061a", mid: "#1c133b", hor: "#4f2a4c", wTop: "#14102d", wBot: "#04040e", moon: "#fde68a", glow: "rgba(244,114,182,0.16)" },
  summer: { top: "#04101a", mid: "#0a263a", hor: "#194d5c", wTop: "#082436", wBot: "#020c14", moon: "#e0f2fe", glow: "rgba(56,189,248,0.14)" },
  eclipse: { top: "#0d0407", mid: "#280c14", hor: "#5c1c1e", wTop: "#200910", wBot: "#080205", moon: "#fb7185", glow: "rgba(244,63,94,0.22)" },
};

const SHOW_PRESETS = [
  { id: "shrine", name: "Shrine Opening", meta: "100 BPM · Foxfire & Sakura", bpm: 100, steps: [1,0,0,1,0,1,0,0, 1,0,1,0,0,1,1,0], shells: ["chrysanthemum","peony","sakura"], palette: "foxfire" },
  { id: "sakura", name: "Sakura Drift", meta: "92 BPM · Pastel petals & hearts", bpm: 92, steps: [1,0,1,0,1,0,1,0, 0,1,0,1,1,0,1,1], shells: ["sakura","heart","ring"], palette: "sakura" },
  { id: "willow", name: "Golden Willow", meta: "78 BPM · Slow cascading brocades", bpm: 78, steps: [1,0,0,0,1,0,0,0, 1,0,1,0,1,0,1,0], shells: ["willow","waterfall","kamuro"], palette: "gold" },
  { id: "ninetail", name: "Nine-Tail Finale", meta: "128 BPM · Fox stars & comets", bpm: 128, steps: [1,0,1,1,0,1,1,0, 1,1,0,1,1,1,0,1], shells: ["ninetail","kitsune","thunder"], palette: "solar" },
  { id: "tokyo", name: "Tokyo Neon", meta: "132 BPM · Cyber galaxies & rings", bpm: 132, steps: [1,1,0,1,1,0,1,0, 1,0,1,1,0,1,1,1], shells: ["galaxy","saturn","ring","crossette"], palette: "cyber" },
  { id: "serenade", name: "Lantern Serenade", meta: "72 BPM · Soft lotus & cascades", bpm: 72, steps: [1,0,0,0,0,0,1,0, 0,0,1,0,0,0,1,0], shells: ["peony","saturn","waterfall"], palette: "lotus" },
  { id: "finale27", name: "Grand Finale 2027", meta: "144 BPM · Full festival barrage", bpm: 144, steps: [1,1,0,1,1,0,1,1, 1,0,1,1,1,1,1,1], shells: ["kitsune","ninetail","crossette","kamuro","galaxy","thunder"], palette: "ny2027" },
];

const DEFAULT_WISHES = [
  { text: "Bright nights and gentle tides in 2027", time: "Foxhold" },
  { text: "Good books, warm tea, and quiet mornings", time: "Shrine" },
  { text: "May every wandering lantern find the bay", time: "Harbor" },
];

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        shellsLaunched: Number(p.shellsLaunched) || 0,
        lanternsFloated: Number(p.lanternsFloated) || 0,
        showsCompleted: Number(p.showsCompleted) || 0,
        bestCombo: Number(p.bestCombo) || 0,
        mood: p.mood || "festival",
        shellType: p.shellType || "chrysanthemum",
        paletteId: p.paletteId || "foxfire",
        shellSize: Number(p.shellSize) || 1.0,
        gravity: Number(p.gravity) || 1.0,
        reflections: p.reflections !== false,
        chimes: p.chimes !== false,
        boat: p.boat !== false,
        firefliesOn: p.firefliesOn !== false,
        showCountdown: p.showCountdown === true,
        taikoOnBeat: p.taikoOnBeat !== false,
        wishes: Array.isArray(p.wishes) && p.wishes.length ? p.wishes.slice(0, 24) : DEFAULT_WISHES.slice(),
        seq: Array.isArray(p.seq) && p.seq.length === 16 ? p.seq : [1,0,0,1,0,1,0,0,1,0,1,0,1,0,1,1],
      };
    }
  } catch {}
  return {
    shellsLaunched: 0,
    lanternsFloated: 0,
    showsCompleted: 0,
    bestCombo: 0,
    mood: "festival",
    shellType: "chrysanthemum",
    paletteId: "foxfire",
    shellSize: 1.0,
    gravity: 1.0,
    reflections: true,
    chimes: true,
    boat: true,
    firefliesOn: true,
    showCountdown: false,
    taikoOnBeat: true,
    wishes: DEFAULT_WISHES.slice(),
    seq: [1,0,0,1,0,1,0,0,1,0,1,0,1,0,1,1],
  };
}

const state = loadState();
const audio = new HanabiAudio();
audio.chimes = state.chimes;

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  updateHud();
}

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const canvas = $("#sky-canvas");
const ctx = canvas.getContext("2d");

let W = window.innerWidth;
let H = window.innerHeight;
let DPR = Math.min(window.devicePixelRatio || 1, 2);
let horizonY = H * 0.72;

// World objects
const stars = [];
const rockets = [];
const particles = [];
const lanterns = [];
const skyLanterns = [];
const meteors = [];
const fireflies = [];
const flashes = [];
const boat = { x: -160, speed: 15 };

let shake = 0;
let autoShow = false;
let autoTimer = null;
let seqStep = -1;
let seqBpm = 104;
let activePreset = null;
let activeTab = "shells";
let dragging = false;
let lastDragLaunch = 0;
let toastTimer = null;

// Combo / Fever meter
let combo = 0;
let comboTimer = null;
let feverMult = 1;

function bumpCombo() {
  combo += 1;
  if (combo > state.bestCombo) state.bestCombo = combo;
  const nextMult = combo >= 24 ? 4 : combo >= 12 ? 3 : combo >= 5 ? 2 : 1;
  if (nextMult > feverMult) {
    feverMult = nextMult;
    audio.playFeverFanfare();
    const banner = $("#fever-banner");
    banner.textContent = `FESTIVAL FEVER ×${feverMult}!`;
    banner.classList.add("show");
    setTimeout(() => banner.classList.remove("show"), 1800);
    // Bonus celebratory side-shells
    launchShell(W * 0.14, horizonY * 0.34, { type: "kitsune", size: 0.95 });
    launchShell(W * 0.86, horizonY * 0.34, { type: "kitsune", size: 0.95 });
  }
  const tag = $("#hud-fever");
  if (tag) {
    tag.textContent = `×${feverMult}`;
    tag.classList.toggle("hot", feverMult >= 2);
  }
  clearTimeout(comboTimer);
  comboTimer = setTimeout(() => {
    combo = 0;
    feverMult = 1;
    if (tag) {
      tag.textContent = "×1";
      tag.classList.remove("hot");
    }
  }, 2600);
}

function resize() {
  W = window.innerWidth;
  H = window.innerHeight;
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(W * DPR);
  canvas.height = Math.floor(H * DPR);
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  horizonY = Math.round(H * 0.72);
  seedStars();
  seedFireflies();
}

function seedStars() {
  stars.length = 0;
  const count = Math.min(200, Math.floor((W * horizonY) / 4800));
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * (horizonY - 24),
      r: 0.5 + Math.random() * 1.45,
      tw: Math.random() * Math.PI * 2,
      sp: 0.6 + Math.random() * 1.8,
    });
  }
}

function seedFireflies() {
  fireflies.length = 0;
  for (let i = 0; i < 22; i++) {
    fireflies.push({
      x: Math.random() * W,
      y: horizonY - 40 + Math.random() * 70,
      vx: (Math.random() - 0.5) * 14,
      vy: (Math.random() - 0.5) * 8,
      ph: Math.random() * Math.PI * 2,
      r: 1.4 + Math.random() * 1.4,
    });
  }
}

function seedLanterns() {
  lanterns.length = 0;
  const initial = Math.min(12, Math.max(6, state.wishes.length + 3));
  for (let i = 0; i < initial; i++) {
    const wish = state.wishes[i % state.wishes.length];
    lanterns.push({
      x: Math.random() * W,
      y: horizonY + 18 + Math.random() * Math.max(40, (H - horizonY) * 0.72),
      vx: 6 + Math.random() * 10,
      bob: Math.random() * Math.PI * 2,
      scale: 0.68 + Math.random() * 0.6,
      wish: wish?.text || "",
      hue: 28 + Math.random() * 20,
    });
  }
  skyLanterns.length = 0;
  for (let i = 0; i < 6; i++) {
    skyLanterns.push({
      x: Math.random() * W,
      y: Math.random() * (horizonY - 60),
      vy: 9 + Math.random() * 10,
      sway: Math.random() * Math.PI * 2,
      scale: 0.55 + Math.random() * 0.55,
      hue: 26 + Math.random() * 22,
    });
  }
}

function releaseSkyLantern() {
  skyLanterns.push({
    x: W * (0.18 + Math.random() * 0.64),
    y: horizonY - 12,
    vy: 14 + Math.random() * 10,
    sway: Math.random() * Math.PI * 2,
    scale: 0.8 + Math.random() * 0.5,
    hue: 26 + Math.random() * 24,
  });
  if (skyLanterns.length > 26) skyLanterns.shift();
  state.lanternsFloated += 1;
  saveState();
  audio.playLanternChime();
  toast("🏮 Sky lantern released into the night");
}

function spawnMeteor() {
  if (meteors.length > 2) return;
  meteors.push({
    x: Math.random() * W * 0.7,
    y: Math.random() * (horizonY * 0.35),
    vx: 320 + Math.random() * 200,
    vy: 110 + Math.random() * 90,
    life: 0.65 + Math.random() * 0.35,
    maxLife: 1,
  });
}

function getPalette(id = state.paletteId) {
  return PALETTES.find((p) => p.id === id) || PALETTES[0];
}

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

function updateHud() {
  $("#hud-shells").innerHTML = `✦ <b>${state.shellsLaunched.toLocaleString()}</b>`;
  $("#hud-lanterns").innerHTML = `🏮 <b>${state.lanternsFloated.toLocaleString()}</b>`;
}

function updateCountdown() {
  const box = $("#ny-countdown");
  const visible = state.mood === "newyear" || state.showCountdown;
  box.classList.toggle("visible", visible);
  if (!visible) return;
  const target = new Date("2027-01-01T00:00:00").getTime();
  const diff = Math.max(0, target - Date.now());
  if (diff === 0) {
    $("#ny-clock").textContent = "HAPPY 2027! 🎆";
    return;
  }
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  $("#ny-clock").textContent = `${String(d).padStart(2, "0")}d ${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
}
setInterval(updateCountdown, 1000);

// Launch a shell toward (tx, ty)
function launchShell(tx, ty, opts = {}) {
  const x0 = opts.x0 ?? (tx + (Math.random() - 0.5) * 140);
  const clampedX = Math.max(40, Math.min(W - 40, tx));
  const clampedY = Math.max(52, Math.min(horizonY - 60, ty));
  const pal = getPalette(opts.paletteId || state.paletteId);
  const type = opts.type || state.shellType;
  const size = (opts.size ?? state.shellSize) * (0.9 + Math.random() * 0.22);

  const distY = horizonY - clampedY;
  const flight = Math.max(0.42, Math.min(0.95, distY / 540));

  rockets.push({
    x: x0, y: horizonY, x0, y0: horizonY,
    tx: clampedX, ty: clampedY,
    t: 0, dur: flight,
    color: pal.colors[Math.floor(Math.random() * pal.colors.length)],
    palette: pal.colors,
    type, size, trail: [],
  });

  state.shellsLaunched += 1;
  bumpCombo();
  saveState();
  audio.playLaunch((clampedX / W) * 2 - 1);
  $("#hn-hint")?.classList.add("fade");
}

function addParticle(x, y, vx, vy, color, life, radius, drag = 0.985, opts = {}) {
  if (particles.length > 3200) return;
  particles.push({
    x, y, vx, vy, color, life, maxLife: life, r: radius, drag,
    grav: opts.grav ?? 1.0,
    strobe: !!opts.strobe,
    cross: !!opts.cross,
    willow: !!opts.willow,
    prevX: x, prevY: y,
  });
}

function explodeShell(r) {
  const { tx: x, ty: y, palette, type, size } = r;
  const pan = (x / W) * 2 - 1;
  const pick = () => palette[Math.floor(Math.random() * palette.length)];

  flashes.push({ x, y, r: 170 * size, alpha: 0.44, color: r.color });
  shake = Math.min(8, shake + 2.2 * size);
  audio.playBurst(size, pan, type === "crossette" || type === "kamuro" || type === "thunder");

  if (type === "chrysanthemum") {
    const n = Math.round(78 * size);
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.08;
      const spd = (90 + Math.random() * 145) * size;
      addParticle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, pick(), 1.3 + Math.random() * 0.7, 2.2, 0.982, { grav: 0.95 });
    }
  } else if (type === "peony") {
    const n = Math.round(88 * size);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (40 + Math.pow(Math.random(), 0.65) * 190) * size;
      addParticle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, pick(), 0.95 + Math.random() * 0.5, 2.4, 0.968, { grav: 0.72, strobe: Math.random() < 0.25 });
    }
  } else if (type === "willow") {
    const n = Math.round(62 * size);
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.1;
      const spd = (65 + Math.random() * 95) * size;
      addParticle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, i % 3 === 0 ? "#fef08a" : "#f59e0b", 2.1 + Math.random() * 0.9, 2.1, 0.988, { grav: 1.15, willow: true });
    }
  } else if (type === "ring") {
    [{ n: 36, spd: 165 * size, col: palette[0] }, { n: 24, spd: 96 * size, col: palette[2] || palette[1] }].forEach((rg) => {
      for (let i = 0; i < rg.n; i++) {
        const a = (Math.PI * 2 * i) / rg.n;
        addParticle(x, y, Math.cos(a) * rg.spd, Math.sin(a) * rg.spd, rg.col, 1.35 + Math.random() * 0.35, 2.5, 0.976, { grav: 0.55 });
      }
    });
  } else if (type === "kitsune") {
    const pts = [];
    const s = 12 * size;
    for (let t = 0; t <= 1; t += 0.2) pts.push([-4.2 + t * 1.4, -2.5 - t * 4.5]);
    for (let t = 0; t <= 1; t += 0.2) pts.push([-2.8 + t * 2.0, -7.0 + t * 3.8]);
    for (let t = 0; t <= 1; t += 0.25) pts.push([-0.8 + t * 1.6, -3.2]);
    for (let t = 0; t <= 1; t += 0.2) pts.push([0.8 + t * 2.0, -3.2 - t * 3.8]);
    for (let t = 0; t <= 1; t += 0.2) pts.push([2.8 + t * 1.4, -7.0 + t * 4.5]);
    for (let t = 0; t <= 1; t += 0.14) pts.push([4.2 + Math.sin(t * Math.PI) * 1.6 - t * 4.2, -2.5 + t * 7.8]);
    for (let t = 0; t <= 1; t += 0.14) pts.push([-(4.2 + Math.sin(t * Math.PI) * 1.6 - t * 4.2), -2.5 + t * 7.8]);
    pts.forEach(([px, py]) => addParticle(x, y, px * s * 1.55, py * s * 1.55, palette[0], 1.5 + Math.random() * 0.4, 2.7, 0.96, { grav: 0.35, strobe: true }));
    addParticle(x, y, -2.1 * s * 1.5, -0.6 * s * 1.5, "#fb7185", 1.7, 3.6, 0.96, { grav: 0.32 });
    addParticle(x, y, 2.1 * s * 1.5, -0.6 * s * 1.5, "#fb7185", 1.7, 3.6, 0.96, { grav: 0.32 });
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * Math.PI * 2;
      addParticle(x, y, Math.cos(a) * (20 + Math.random() * 80) * size, Math.sin(a) * (20 + Math.random() * 80) * size, palette[1] || "#fbbf24", 1.0, 1.8, 0.97, { grav: 0.5 });
    }
  } else if (type === "sakura") {
    const n = Math.round(72 * size);
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n;
      const lobe = 0.65 + 0.48 * Math.pow(Math.abs(Math.cos(2.5 * a)), 0.7);
      addParticle(x, y, Math.cos(a) * 165 * lobe * size, Math.sin(a) * 165 * lobe * size, i % 2 === 0 ? "#fff1f2" : palette[1] || "#f472b6", 1.45 + Math.random() * 0.45, 2.3, 0.972, { grav: 0.62 });
    }
  } else if (type === "crossette") {
    const n = Math.round(14 * size);
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.15;
      const spd = (140 + Math.random() * 60) * size;
      addParticle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, pick(), 0.55 + Math.random() * 0.25, 3.0, 0.975, { grav: 0.75, cross: true });
    }
  } else if (type === "ninetail") {
    for (let tail = 0; tail < 9; tail++) {
      const baseA = -Math.PI * 0.95 + (tail / 8) * Math.PI * 0.9;
      for (let k = 0; k < 10; k++) {
        const spd = (50 + k * 22) * size;
        const curve = baseA + k * 0.035 * (tail < 4 ? -1 : 1);
        addParticle(x, y, Math.cos(curve) * spd, Math.sin(curve) * spd, k > 7 ? "#ffffff" : pick(), 1.65 + k * 0.05, 2.4 - k * 0.08, 0.982, { grav: 0.65, willow: true });
      }
    }
  } else if (type === "saturn") {
    // Inner glowing core sphere
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (20 + Math.random() * 72) * size;
      addParticle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, palette[1] || "#fbbf24", 1.35 + Math.random() * 0.35, 2.3, 0.97, { grav: 0.45 });
    }
    // Tilted orbital ring
    const tilt = -0.35;
    for (let i = 0; i < 52; i++) {
      const a = (Math.PI * 2 * i) / 52;
      const rx = Math.cos(a) * 185 * size;
      const ry = Math.sin(a) * 48 * size;
      const vx = rx * Math.cos(tilt) - ry * Math.sin(tilt);
      const vy = rx * Math.sin(tilt) + ry * Math.cos(tilt);
      addParticle(x, y, vx, vy, palette[0], 1.55, 2.2, 0.974, { grav: 0.4, strobe: i % 4 === 0 });
    }
  } else if (type === "galaxy") {
    const arms = 3;
    for (let aIdx = 0; aIdx < arms; aIdx++) {
      const off = (Math.PI * 2 * aIdx) / arms;
      for (let k = 0; k < 28; k++) {
        const ang = off + k * 0.2;
        const spd = (18 + k * 7.2) * size;
        addParticle(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd, palette[k % palette.length], 1.5 + k * 0.025, 2.2, 0.972, { grav: 0.38, strobe: k % 5 === 0 });
      }
    }
  } else if (type === "heart") {
    const n = Math.round(68 * size);
    for (let i = 0; i < n; i++) {
      const th = (Math.PI * 2 * i) / n;
      const hx = 16 * Math.pow(Math.sin(th), 3);
      const hy = -(13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th));
      addParticle(x, y, hx * 9.5 * size, hy * 9.5 * size, i % 3 === 0 ? "#fff1f2" : palette[2] || "#f472b6", 1.55 + Math.random() * 0.3, 2.5, 0.968, { grav: 0.45, strobe: i % 6 === 0 });
    }
  } else if (type === "thunder") {
    for (let i = 0; i < 48; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (80 + Math.random() * 140) * size;
      addParticle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, "#ffffff", 0.65 + Math.random() * 0.35, 3.1, 0.96, { grav: 0.6, strobe: true });
    }
    for (let i = 0; i < 36; i++) {
      const a = (Math.PI * 2 * i) / 36;
      addParticle(x, y, Math.cos(a) * 195 * size, Math.sin(a) * 195 * size, pick(), 1.45, 2.4, 0.98, { grav: 1.0, strobe: true });
    }
  } else if (type === "waterfall") {
    for (let i = 0; i < 72; i++) {
      const spread = (i / 71 - 0.5) * 320 * size;
      addParticle(x, y, spread * 0.9, -20 + Math.random() * 40, i % 3 === 0 ? "#ffffff" : palette[0], 2.2 + Math.random() * 0.8, 2.1, 0.986, { grav: 1.25, willow: true, strobe: Math.random() < 0.28 });
    }
  } else {
    // Kamuro rain
    const n = Math.round(115 * size);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (55 + Math.random() * 195) * size;
      addParticle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, i % 4 === 0 ? "#ffffff" : pick(), 1.85 + Math.random() * 0.85, 2.0, 0.986, { grav: 1.18, willow: true, strobe: Math.random() < 0.35 });
    }
  }
}

function launchSalvo(count = 3, opts = {}) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      launchShell(W * (0.14 + Math.random() * 0.72), horizonY * (0.16 + Math.random() * 0.42), opts);
    }, i * 150);
  }
}

function runGrandFinale() {
  toast("🎆 Grand Finale launched!");
  const types = SHELL_TYPES.map((s) => s.id);
  const pals = ["ny2027", "foxfire", "cyber", "sakura", "solar", "aurora"];
  for (let i = 0; i < 18; i++) {
    setTimeout(() => {
      launchShell(W * (0.08 + Math.random() * 0.84), horizonY * (0.14 + Math.random() * 0.45), {
        type: types[i % types.length],
        paletteId: pals[i % pals.length],
        size: 1.05 + Math.random() * 0.3,
      });
    }, i * 165);
  }
  state.showsCompleted += 1;
  saveState();
}

function toggleAutoShow(preset = null) {
  if (preset) {
    activePreset = preset;
    state.seq = preset.steps.slice();
    seqBpm = preset.bpm;
    state.paletteId = preset.palette;
    autoShow = true;
    saveState();
    toast(`♪ Playing: ${preset.name}`);
  } else {
    autoShow = !autoShow;
    if (!autoShow) activePreset = null;
  }

  clearInterval(autoTimer);
  const btn = $("#btn-auto");
  if (autoShow) {
    btn.classList.add("active");
    btn.textContent = "■ Stop Show";
    seqStep = -1;
    const ms = Math.round((60 / seqBpm / 2) * 1000);
    autoTimer = setInterval(() => {
      seqStep = (seqStep + 1) % 16;
      if (state.taikoOnBeat && seqStep % 4 === 0) audio.playTaiko();
      if (state.seq[seqStep]) {
        const shells = activePreset?.shells || [state.shellType, "peony", "chrysanthemum"];
        const chosen = shells[Math.floor(Math.random() * shells.length)];
        launchShell(W * (0.14 + Math.random() * 0.72), horizonY * (0.18 + Math.random() * 0.40), { type: chosen });
      }
      if (seqStep === 15) {
        state.showsCompleted += 1;
        saveState();
      }
      if (activeTab === "show") highlightPlayhead();
    }, ms);
  } else {
    btn.classList.remove("active");
    btn.textContent = "▶ Auto Show";
    seqStep = -1;
    if (activeTab === "show") highlightPlayhead();
  }
  if (activeTab === "show") renderDrawer();
}

function floatWishLantern(text) {
  const clean = text.trim().slice(0, 64);
  if (!clean) return;
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  state.wishes.unshift({ text: clean, time });
  if (state.wishes.length > 24) state.wishes.pop();
  state.lanternsFloated += 1;
  saveState();

  lanterns.push({
    x: W * (0.28 + Math.random() * 0.44),
    y: horizonY + 26 + Math.random() * Math.max(40, (H - horizonY) * 0.55),
    vx: 8 + Math.random() * 9,
    bob: Math.random() * Math.PI * 2,
    scale: 0.92 + Math.random() * 0.3,
    wish: clean,
    hue: 30 + Math.random() * 18,
  });
  if (lanterns.length > 24) lanterns.shift();

  audio.playLanternChime();
  toast("🏮 Wish lantern released onto the bay");
  if (activeTab === "lanterns") renderDrawer();
}

function savePostcard() {
  try {
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `kitsune-hanabi-${Date.now()}.png`;
    a.click();
    toast("📷 Festival postcard saved as PNG!");
  } catch {
    toast("Could not export postcard.");
  }
}

// ---------- Rendering ----------
function drawBackdrop(t) {
  const m = MOOD_SKIES[state.mood] || MOOD_SKIES.festival;

  const sg = ctx.createLinearGradient(0, 0, 0, horizonY);
  sg.addColorStop(0, m.top);
  sg.addColorStop(0.58, m.mid);
  sg.addColorStop(1, m.hor);
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, W, horizonY + 2);

  for (const s of stars) {
    const a = 0.38 + 0.52 * (0.5 + 0.5 * Math.sin(t * s.sp + s.tw));
    ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Moon
  const mx = W * 0.2;
  const my = Math.max(96, horizonY * 0.24);
  const mg = ctx.createRadialGradient(mx, my, 10, mx, my, 118);
  mg.addColorStop(0, m.glow);
  mg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(mx, my, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = m.moon;
  ctx.beginPath();
  ctx.arc(mx, my, 24, 0, Math.PI * 2);
  ctx.fill();

  // Burst sky flashes
  for (let i = flashes.length - 1; i >= 0; i--) {
    const f = flashes[i];
    const fg = ctx.createRadialGradient(f.x, f.y, 4, f.x, f.y, f.r);
    fg.addColorStop(0, hexAlpha(f.color, f.alpha));
    fg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant pine ridge hills
  ctx.fillStyle = "#080c1a";
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const px = (W / steps) * i;
    const py = horizonY - 18 - Math.sin(i * 0.85 + 1.2) * 22 - Math.cos(i * 1.65) * 11;
    ctx.lineTo(px, py);
  }
  ctx.lineTo(W, horizonY + 2);
  ctx.closePath();
  ctx.fill();

  // Left shoreline festival pier & twinkling lantern garland
  const pierW = Math.min(180, W * 0.16);
  ctx.fillStyle = "#09070f";
  ctx.fillRect(0, horizonY - 6, pierW, 10);
  ctx.fillRect(pierW - 18, horizonY - 22, 4, 24);
  ctx.fillRect(14, horizonY - 28, 4, 30);
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(16, horizonY - 25);
  ctx.quadraticCurveTo(pierW * 0.5, horizonY - 12, pierW - 16, horizonY - 20);
  ctx.stroke();
  for (let i = 1; i <= 6; i++) {
    const lx = 16 + ((pierW - 32) / 7) * i;
    const ly = horizonY - 18 + Math.sin(i * 0.9) * 3;
    ctx.fillStyle = i % 2 === 0 ? "#fbbf24" : "#fb7185";
    ctx.beginPath();
    ctx.arc(lx, ly, 2.7 + Math.sin(t * 3 + i) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Torii gate silhouette
  const tx = W * 0.44;
  const ty = horizonY;
  const ts = Math.max(0.75, Math.min(1.15, W / 1100));
  ctx.fillStyle = "#0b0610";
  ctx.fillRect(tx - 26 * ts, ty - 62 * ts, 7 * ts, 64 * ts);
  ctx.fillRect(tx + 19 * ts, ty - 62 * ts, 7 * ts, 64 * ts);
  ctx.fillRect(tx - 38 * ts, ty - 48 * ts, 76 * ts, 5 * ts);
  ctx.beginPath();
  ctx.moveTo(tx - 46 * ts, ty - 65 * ts);
  ctx.quadraticCurveTo(tx, ty - 58 * ts, tx + 46 * ts, ty - 65 * ts);
  ctx.lineTo(tx + 42 * ts, ty - 57 * ts);
  ctx.quadraticCurveTo(tx, ty - 51 * ts, tx - 42 * ts, ty - 57 * ts);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(251, 113, 133, 0.28)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(tx - 40 * ts, ty - 57 * ts);
  ctx.quadraticCurveTo(tx, ty - 52 * ts, tx + 40 * ts, ty - 57 * ts);
  ctx.stroke();

  // Bay water
  const wg = ctx.createLinearGradient(0, horizonY, 0, H);
  wg.addColorStop(0, m.wTop);
  wg.addColorStop(1, m.wBot);
  ctx.fillStyle = wg;
  ctx.fillRect(0, horizonY, W, H - horizonY);

  for (let i = 0; i < 16; i++) {
    const wy = horizonY + 8 + i * ((H - horizonY) / 17);
    const sw = 24 + i * 7 + Math.sin(t * 1.4 + i) * 14;
    ctx.fillStyle = `rgba(254,243,199,${Math.max(0.02, 0.14 - i * 0.008).toFixed(3)})`;
    ctx.fillRect(mx - sw / 2 + Math.sin(t * 0.9 + i * 1.3) * 8, wy, sw, 2);
  }
}

function drawBoat(t) {
  if (!state.boat) return;
  const by = horizonY + 20 + Math.sin(t * 1.2) * 1.5;
  const bx = boat.x;
  ctx.save();
  ctx.translate(bx, by);

  // Soft water glow under yakatabune
  const bg = ctx.createRadialGradient(0, 6, 4, 0, 6, 56);
  bg.addColorStop(0, "rgba(251,191,36,0.28)");
  bg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.ellipse(0, 8, 56, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hull
  ctx.fillStyle = "#0a070f";
  ctx.beginPath();
  ctx.moveTo(-48, -2);
  ctx.lineTo(48, -2);
  ctx.lineTo(36, 9);
  ctx.lineTo(-36, 9);
  ctx.closePath();
  ctx.fill();

  // Cabin & roof
  ctx.fillRect(-28, -18, 56, 16);
  ctx.beginPath();
  ctx.moveTo(-36, -18);
  ctx.lineTo(36, -18);
  ctx.lineTo(28, -25);
  ctx.lineTo(-28, -25);
  ctx.closePath();
  ctx.fill();

  // Warm cabin windows
  for (let i = -2; i <= 2; i++) {
    ctx.fillStyle = i === 0 ? "#fef08a" : "#fbbf24";
    ctx.fillRect(i * 10 - 3.5, -14, 7, 8);
  }

  // Hanging bow & stern red lanterns
  ctx.fillStyle = "#fb7185";
  ctx.beginPath();
  ctx.arc(-38, -11, 3, 0, Math.PI * 2);
  ctx.arc(38, -11, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSkyLanterns(t) {
  for (const sl of skyLanterns) {
    const sx = sl.x + Math.sin(t * 0.9 + sl.sway) * 12;
    const sy = sl.y;
    const r = 7 * sl.scale;
    const g = ctx.createRadialGradient(sx, sy, 1, sx, sy, 26 * sl.scale);
    g.addColorStop(0, `hsla(${sl.hue}, 96%, 72%, 0.42)`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, 26 * sl.scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `hsla(${sl.hue}, 92%, 78%, 0.92)`;
    ctx.beginPath();
    ctx.roundRect(sx - r * 0.7, sy - r, r * 1.4, r * 1.7, 3);
    ctx.fill();
  }
}

function drawLanterns(t) {
  for (const l of lanterns) {
    const bobY = Math.sin(t * 1.8 + l.bob) * 2.2;
    const x = l.x;
    const y = l.y + bobY;
    const w = 13 * l.scale;
    const h = 16 * l.scale;

    const rg = ctx.createRadialGradient(x, y + h * 0.4, 2, x, y + h * 0.4, 34 * l.scale);
    rg.addColorStop(0, `hsla(${l.hue}, 95%, 68%, 0.34)`);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(x, y + h * 0.45, 34 * l.scale, 16 * l.scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#2b190d";
    ctx.fillRect(x - w * 0.72, y + h * 0.3, w * 1.44, 3.2 * l.scale);

    const lg = ctx.createLinearGradient(x, y - h * 0.65, x, y + h * 0.3);
    lg.addColorStop(0, "#fffbeb");
    lg.addColorStop(0.6, "#fde68a");
    lg.addColorStop(1, "#f59e0b");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h * 0.65, w, h, 3 * l.scale);
    ctx.fill();
  }
}

function hexAlpha(hex, a) {
  const c = hex.replace("#", "");
  const n = parseInt(c.length === 3 ? c.split("").map((x) => x + x).join("") : c, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
}

// ---------- Loop ----------
let lastTs = performance.now();
function loop(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  const t = ts / 1000;

  ctx.save();
  if (shake > 0.1) {
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    shake *= 0.88;
  }

  drawBackdrop(t);

  // Ambient shooting stars
  if (Math.random() < dt * 0.16) spawnMeteor();
  for (let i = meteors.length - 1; i >= 0; i--) {
    const m = meteors[i];
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    m.life -= dt;
    const a = Math.max(0, m.life / m.maxLife);
    ctx.strokeStyle = `rgba(255,255,255,${(a * 0.8).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(m.x, m.y);
    ctx.lineTo(m.x - m.vx * 0.12, m.y - m.vy * 0.12);
    ctx.stroke();
    if (m.life <= 0) meteors.splice(i, 1);
  }

  // Rising sky lanterns
  for (const sl of skyLanterns) {
    sl.y -= sl.vy * dt;
    if (sl.y < -30) {
      sl.y = horizonY - 6;
      sl.x = Math.random() * W;
    }
  }
  drawSkyLanterns(t);

  // Yakatabune boat
  boat.x += boat.speed * dt;
  if (boat.x > W + 90) boat.x = -90;
  drawBoat(t);

  // Flashes
  for (let i = flashes.length - 1; i >= 0; i--) {
    flashes[i].alpha -= dt * 1.1;
    if (flashes[i].alpha <= 0) flashes.splice(i, 1);
  }

  // Rockets
  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    r.t += dt / r.dur;
    const p = Math.min(1, r.t);
    const ease = 1 - Math.pow(1 - p, 2.3);
    r.x = r.x0 + (r.tx - r.x0) * ease;
    r.y = r.y0 + (r.ty - r.y0) * ease;
    r.trail.push({ x: r.x, y: r.y });
    if (r.trail.length > 10) r.trail.shift();

    for (let k = 0; k < r.trail.length - 1; k++) {
      ctx.strokeStyle = hexAlpha(r.color, (k / r.trail.length) * 0.65);
      ctx.lineWidth = 1.6 + (k / r.trail.length) * 1.2;
      ctx.beginPath();
      ctx.moveTo(r.trail[k].x, r.trail[k].y);
      ctx.lineTo(r.trail[k + 1].x, r.trail[k + 1].y);
      ctx.stroke();
    }
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
    ctx.fill();

    if (r.t >= 1) {
      explodeShell(r);
      rockets.splice(i, 1);
    }
  }

  // Particles + reflections
  const gravBase = 78 * state.gravity;
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.prevX = p.x;
    p.prevY = p.y;
    p.vx *= Math.pow(p.drag, dt * 60);
    p.vy *= Math.pow(p.drag, dt * 60);
    p.vy += gravBase * p.grav * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;

    if (p.life <= 0) {
      if (p.cross) {
        for (let k = 0; k < 4; k++) {
          const a = (Math.PI / 2) * k + Math.random() * 0.5;
          addParticle(p.x, p.y, Math.cos(a) * 85, Math.sin(a) * 85, p.color, 0.55, 2.0, 0.96, { grav: 0.7 });
        }
      }
      particles.splice(i, 1);
      continue;
    }

    const alphaRatio = p.life / p.maxLife;
    let alpha = Math.max(0, Math.min(1, alphaRatio * 1.15));
    if (p.strobe && Math.sin(ts * 0.045 + i) < -0.25) alpha *= 0.25;

    ctx.strokeStyle = hexAlpha(p.color, alpha * (p.willow ? 0.78 : 0.62));
    ctx.lineWidth = p.willow ? p.r * 1.1 : p.r * 0.85;
    ctx.beginPath();
    ctx.moveTo(p.prevX, p.prevY);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();

    ctx.fillStyle = hexAlpha(p.color, alpha);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * Math.max(0.45, alphaRatio), 0, Math.PI * 2);
    ctx.fill();

    if (state.reflections && p.y < horizonY && i % 2 === 0) {
      const dist = horizonY - p.y;
      const ry = horizonY + dist * 0.55;
      if (ry < H) {
        const wobble = Math.sin(t * 5 + ry * 0.08 + i) * 3.5;
        ctx.fillStyle = hexAlpha(p.color, alpha * 0.24);
        ctx.beginPath();
        ctx.ellipse(p.x + wobble, ry, p.r * 2.1, p.r * 0.9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Fireflies near shoreline
  if (state.firefliesOn) {
    for (const f of fireflies) {
      f.x += f.vx * dt;
      f.y += f.vy * dt + Math.sin(t * 2 + f.ph) * 0.25;
      if (f.x < 0) f.x = W;
      if (f.x > W) f.x = 0;
      if (f.y < horizonY - 50) f.y = horizonY + 18;
      if (f.y > horizonY + 34) f.y = horizonY - 30;
      const a = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.6 + f.ph), 2);
      ctx.fillStyle = `rgba(217, 249, 157, ${(a * 0.78).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // River lanterns
  for (const l of lanterns) {
    l.x += l.vx * dt;
    if (l.x > W + 40) l.x = -40;
  }
  drawLanterns(t);

  ctx.restore();
  requestAnimationFrame(loop);
}

// ---------- Drawer UI ----------
function highlightPlayhead() {
  document.querySelectorAll(".seq-cell").forEach((cell) => {
    cell.classList.toggle("playhead", Number(cell.dataset.step) === seqStep);
  });
}

function renderDrawer() {
  const body = $("#drawer-body");
  document.querySelectorAll(".dtab").forEach((b) => b.classList.toggle("active", b.dataset.tab === activeTab));

  if (activeTab === "shells") {
    body.innerHTML = `
      <div>
        <div class="section-label"><span>Shell Shape</span><span>${SHELL_TYPES.length} types</span></div>
        <div class="shell-grid">
          ${SHELL_TYPES.map((s) => `
            <button class="shell-card ${state.shellType === s.id ? "active" : ""}" data-shell="${s.id}" type="button">
              <span class="shell-card-ico">${s.icon}</span>
              <span class="shell-card-name">${esc(s.name)}</span>
              <span class="shell-card-desc">${esc(s.desc)}</span>
            </button>
          `).join("")}
        </div>
      </div>
      <div>
        <div class="section-label"><span>Color Palette</span><span>${PALETTES.length}</span></div>
        <div class="palette-list">
          ${PALETTES.map((p) => `
            <button class="pal-btn ${state.paletteId === p.id ? "active" : ""}" data-pal="${p.id}" type="button">
              <span>${esc(p.name)}</span>
              <span class="swatches">${p.colors.map((c) => `<span class="sw" style="background:${c}"></span>`).join("")}</span>
            </button>
          `).join("")}
        </div>
      </div>
    `;
    body.querySelectorAll("[data-shell]").forEach((btn) => {
      btn.onclick = () => {
        state.shellType = btn.dataset.shell;
        saveState();
        renderDrawer();
        launchShell(W * 0.42, horizonY * 0.36);
      };
    });
    body.querySelectorAll("[data-pal]").forEach((btn) => {
      btn.onclick = () => {
        state.paletteId = btn.dataset.pal;
        saveState();
        renderDrawer();
        launchShell(W * 0.46, horizonY * 0.34);
      };
    });
  } else if (activeTab === "show") {
    body.innerHTML = `
      <div>
        <div class="section-label"><span>Choreographed Shows</span><span>${SHOW_PRESETS.length} presets</span></div>
        <div class="preset-list">
          ${SHOW_PRESETS.map((pr) => `
            <button class="preset-btn ${activePreset?.id === pr.id && autoShow ? "active" : ""}" data-preset="${pr.id}" type="button">
              <span>
                <span class="preset-name">${esc(pr.name)}</span>
                <span class="preset-meta">${esc(pr.meta)}</span>
              </span>
              <span class="preset-play">${activePreset?.id === pr.id && autoShow ? "■" : "▶"}</span>
            </button>
          `).join("")}
        </div>
      </div>
      <div>
        <div class="section-label"><span>16-Beat Custom Sequencer</span><span>${seqBpm} BPM</span></div>
        <div class="seq-wrap">
          <div class="seq-grid">
            ${state.seq.map((on, i) => `
              <button class="seq-cell ${on ? "on" : ""} ${i === seqStep ? "playhead" : ""}" data-step="${i}" type="button">${i + 1}</button>
            `).join("")}
          </div>
          <div class="row-btns">
            <button id="seq-toggle" class="mini-btn primary" type="button">${autoShow ? "■ Stop" : "▶ Play"}</button>
            <button id="seq-rand" class="mini-btn" type="button">Shuffle</button>
            <button id="seq-clear" class="mini-btn" type="button">Clear</button>
          </div>
        </div>
      </div>
      <div class="ctrl-row">
        <div class="ctrl-head"><span>Show Tempo</span><span>${seqBpm} BPM</span></div>
        <input id="seq-bpm" type="range" min="60" max="168" value="${seqBpm}">
      </div>
      <label class="toggle-row">
        <span>Taiko Drum Pulse (on beat)</span>
        <input id="opt-taiko" type="checkbox" ${state.taikoOnBeat ? "checked" : ""}>
      </label>
    `;
    body.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.onclick = () => {
        const pr = SHOW_PRESETS.find((x) => x.id === btn.dataset.preset);
        if (activePreset?.id === pr.id && autoShow) toggleAutoShow();
        else toggleAutoShow(pr);
      };
    });
    body.querySelectorAll(".seq-cell").forEach((cell) => {
      cell.onclick = () => {
        const i = Number(cell.dataset.step);
        state.seq[i] = state.seq[i] ? 0 : 1;
        cell.classList.toggle("on", !!state.seq[i]);
        saveState();
      };
    });
    body.querySelector("#seq-toggle").onclick = () => toggleAutoShow();
    body.querySelector("#seq-rand").onclick = () => {
      state.seq = state.seq.map(() => (Math.random() < 0.55 ? 1 : 0));
      saveState();
      renderDrawer();
    };
    body.querySelector("#seq-clear").onclick = () => {
      state.seq = Array(16).fill(0);
      saveState();
      renderDrawer();
    };
    body.querySelector("#seq-bpm").oninput = (e) => {
      seqBpm = Number(e.target.value);
      e.target.previousElementSibling.lastElementChild.textContent = `${seqBpm} BPM`;
      if (autoShow) { toggleAutoShow(); toggleAutoShow(); }
    };
    body.querySelector("#opt-taiko").onchange = (e) => {
      state.taikoOnBeat = e.target.checked;
      saveState();
    };
  } else if (activeTab === "lanterns") {
    body.innerHTML = `
      <div>
        <div class="section-label"><span>Float a Wish Lantern</span><span>Tōrō Nagashi</span></div>
        <form id="wish-form" class="wish-form">
          <input id="wish-input" class="wish-input" type="text" maxlength="64" placeholder="Write a wish to drift across the bay…" required>
          <div class="row-btns">
            <button class="mini-btn primary" type="submit">🏮 River Lantern</button>
            <button id="btn-sky-from-tab" class="mini-btn" type="button">✨ Sky Lantern</button>
          </div>
        </form>
      </div>
      <div>
        <div class="section-label"><span>Recent Wishes</span><span>${state.wishes.length}</span></div>
        <div class="wish-list">
          ${state.wishes.map((w) => `
            <div class="wish-item">
              <span class="wish-item-text">“${esc(w.text)}”</span>
              <span class="wish-item-time">${esc(w.time || "")}</span>
            </div>
          `).join("")}
        </div>
      </div>
    `;
    body.querySelector("#wish-form").onsubmit = (e) => {
      e.preventDefault();
      const inp = body.querySelector("#wish-input");
      floatWishLantern(inp.value);
      inp.value = "";
    };
    body.querySelector("#btn-sky-from-tab").onclick = releaseSkyLantern;
  } else {
    body.innerHTML = `
      <div class="ctrl-row">
        <div class="ctrl-head"><span>Shell Size</span><span>${state.shellSize.toFixed(1)}×</span></div>
        <input id="opt-size" type="range" min="0.6" max="1.6" step="0.1" value="${state.shellSize}">
      </div>
      <div class="ctrl-row">
        <div class="ctrl-head"><span>Gravity</span><span>${state.gravity.toFixed(1)}×</span></div>
        <input id="opt-grav" type="range" min="0.4" max="1.8" step="0.1" value="${state.gravity}">
      </div>
      <div class="ctrl-row">
        <div class="ctrl-head"><span>Master Volume</span><span>${Math.round(audio.volume * 100)}%</span></div>
        <input id="opt-vol" type="range" min="0" max="1" step="0.05" value="${audio.volume}">
      </div>
      <label class="toggle-row"><span>Water Reflections</span><input id="opt-refl" type="checkbox" ${state.reflections ? "checked" : ""}></label>
      <label class="toggle-row"><span>Yakatabune Festival Boat</span><input id="opt-boat" type="checkbox" ${state.boat ? "checked" : ""}></label>
      <label class="toggle-row"><span>Shoreline Fireflies</span><input id="opt-flies" type="checkbox" ${state.firefliesOn ? "checked" : ""}></label>
      <label class="toggle-row"><span>2027 Countdown Overlay</span><input id="opt-cd" type="checkbox" ${state.showCountdown ? "checked" : ""}></label>
      <label class="toggle-row"><span>Pentatonic Chime Sparkle</span><input id="opt-chimes" type="checkbox" ${state.chimes ? "checked" : ""}></label>
      <div class="row-btns">
        <button id="opt-clear-sky" class="mini-btn" type="button">Clear Sky</button>
        <button id="opt-reset" class="mini-btn" type="button">Reset Stats</button>
      </div>
      <div style="font:500 11px/1.4 var(--font-mono);color:var(--muted);text-align:center">Best Combo: ${state.bestCombo} · Shows: ${state.showsCompleted}</div>
    `;
    body.querySelector("#opt-size").oninput = (e) => { state.shellSize = Number(e.target.value); e.target.previousElementSibling.lastElementChild.textContent = `${state.shellSize.toFixed(1)}×`; saveState(); };
    body.querySelector("#opt-grav").oninput = (e) => { state.gravity = Number(e.target.value); e.target.previousElementSibling.lastElementChild.textContent = `${state.gravity.toFixed(1)}×`; saveState(); };
    body.querySelector("#opt-vol").oninput = (e) => { audio.setVolume(Number(e.target.value)); e.target.previousElementSibling.lastElementChild.textContent = `${Math.round(audio.volume * 100)}%`; };
    body.querySelector("#opt-refl").onchange = (e) => { state.reflections = e.target.checked; saveState(); };
    body.querySelector("#opt-boat").onchange = (e) => { state.boat = e.target.checked; saveState(); };
    body.querySelector("#opt-flies").onchange = (e) => { state.firefliesOn = e.target.checked; saveState(); };
    body.querySelector("#opt-cd").onchange = (e) => { state.showCountdown = e.target.checked; updateCountdown(); saveState(); };
    body.querySelector("#opt-chimes").onchange = (e) => { state.chimes = e.target.checked; audio.chimes = state.chimes; saveState(); };
    body.querySelector("#opt-clear-sky").onclick = () => { particles.length = 0; rockets.length = 0; toast("Sky cleared"); };
    body.querySelector("#opt-reset").onclick = () => { state.shellsLaunched = 0; state.lanternsFloated = 0; state.showsCompleted = 0; state.bestCombo = 0; saveState(); renderDrawer(); toast("Festival stats reset."); };
  }
}

// ---------- Events ----------
function setMood(mood) {
  state.mood = mood;
  document.documentElement.setAttribute("data-mood", mood);
  document.querySelectorAll(".mood-btn").forEach((b) => b.classList.toggle("active", b.dataset.mood === mood));
  updateCountdown();
  saveState();
}

document.querySelectorAll(".mood-btn").forEach((btn) => { btn.onclick = () => setMood(btn.dataset.mood); });
document.querySelectorAll(".dtab").forEach((btn) => {
  btn.onclick = () => { activeTab = btn.dataset.tab; renderDrawer(); };
});

$("#drawer-toggle").onclick = () => {
  const collapsed = $("#hn-drawer").classList.toggle("collapsed");
  $("#drawer-toggle").setAttribute("aria-expanded", String(!collapsed));
};

$("#btn-salvo").onclick = () => launchSalvo(4);
$("#btn-finale").onclick = () => runGrandFinale();
$("#btn-sky-lantern").onclick = () => releaseSkyLantern();
$("#btn-auto").onclick = () => toggleAutoShow();
$("#btn-snapshot").onclick = () => savePostcard();
$("#btn-sound").onclick = (e) => {
  audio.enabled = !audio.enabled;
  e.currentTarget.classList.toggle("active", audio.enabled);
  e.currentTarget.textContent = audio.enabled ? "🔊 Audio" : "🔇 Muted";
};

canvas.addEventListener("pointerdown", (e) => {
  if (e.button !== 0 && e.pointerType === "mouse") return;
  dragging = true;
  lastDragLaunch = performance.now();
  launchShell(e.clientX, Math.min(e.clientY, horizonY - 60));
});
canvas.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const now = performance.now();
  if (now - lastDragLaunch > 130) {
    lastDragLaunch = now;
    launchShell(e.clientX, Math.min(e.clientY, horizonY - 60));
  }
});
window.addEventListener("pointerup", () => { dragging = false; });

window.addEventListener("keydown", (e) => {
  if (e.target.matches("input, textarea, select")) return;
  if (e.code === "Space") { e.preventDefault(); launchSalvo(3); }
  else if (e.key.toLowerCase() === "f") runGrandFinale();
  else if (e.key.toLowerCase() === "l") releaseSkyLantern();
  else if (e.key.toLowerCase() === "c") { particles.length = 0; rockets.length = 0; }
  else if (e.key.toLowerCase() === "m") $("#btn-sound").click();
  else if (e.key >= "1" && e.key <= "8") {
    const idx = Number(e.key) - 1;
    if (SHELL_TYPES[idx]) {
      state.shellType = SHELL_TYPES[idx].id;
      saveState();
      if (activeTab === "shells") renderDrawer();
      toast(`${SHELL_TYPES[idx].icon} ${SHELL_TYPES[idx].name}`);
    }
  }
});

window.addEventListener("resize", resize);

// Boot
setMood(state.mood);
resize();
seedLanterns();
updateHud();
updateCountdown();
renderDrawer();
requestAnimationFrame(loop);

setTimeout(() => launchShell(W * 0.34, horizonY * 0.34, { type: "ninetail", paletteId: "foxfire", size: 1.15 }), 420);
setTimeout(() => launchShell(W * 0.54, horizonY * 0.38, { type: "saturn", paletteId: "ny2027", size: 1.05 }), 820);
