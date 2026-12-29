// Kitsune Serpent 3D — Upgraded Atmospheric Shrine Renderer & Game Engine
// Zero-dependency custom 3D perspective engine with additive bloom, continuous
// dragon-serpent geometry, floating shrine islands, Torii gates & Web Audio synth

const LS_PREFS = "kitsuneSnake3D.prefs";
const LS_BEST = "kitsuneSnake3D.best";
const LS_KOBAN = "kitsuneSnake3D.koban";
const LS_SKIN_STATS = "kitsuneSnake3D.skinStats";
const LS_ACH = "kitsuneSnake3D.achievements";

const readJSON = (k, fb) => {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : fb;
  } catch {
    return fb;
  }
};
const writeJSON = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const normAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

const PACE_MS = { calm: 240, normal: 180, turbo: 128 };
const CAM_MODES = ["orbit", "chase", "zen"];
const CAM_LABELS = { orbit: "Orbit", chase: "Chase", zen: "Zen" };
const REDUCED_MOTION = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false;

// ==================== DOM ====================
const $ = (s) => document.querySelector(s);
const canvas = $("#snake-canvas");
const ctx = canvas.getContext("2d");

const els = {
  score: $("#hud-score"),
  best: $("#hud-best"),
  len: $("#hud-len"),
  comboPill: $("#hud-combo-pill"),
  combo: $("#hud-combo"),
  comboBarFill: $("#combo-bar-fill"),
  slowPill: $("#hud-slow-pill"),
  slow: $("#hud-slow"),
  shieldPill: $("#hud-shield-pill"),
  shield: $("#hud-shield"),
  dashPill: $("#hud-dash-pill"),
  dashBtn: $("#dash-btn"),
  camBtn: $("#cam-btn"),
  camLabel: $("#cam-label"),
  pauseBtn: $("#pause-btn"),
  soundBtn: $("#sound-btn"),
  soundIcon: $("#sound-icon"),
  themeBtn: $("#theme-btn"),
  layerGauge: $("#layer-gauge"),
  gaugeHead: $("#gauge-head"),
  gaugeFood: $("#gauge-food"),
  gaugeVal: $("#gauge-val"),
  legendY: $("#legend-y"),
  padY: $("#pad-y"),
  toast: $("#stage-toast"),
  startOv: $("#start-overlay"),
  pauseOv: $("#pause-overlay"),
  overOv: $("#over-overlay"),
  startBtn: $("#start-btn"),
  surpriseBtn: $("#surprise-btn"),
  resumeBtn: $("#resume-btn"),
  restartBtnPause: $("#restart-btn-pause"),
  menuBtnPause: $("#menu-btn-pause"),
  retryBtn: $("#retry-btn"),
  copyScoreBtn: $("#copy-score-btn"),
  menuBtnOver: $("#menu-btn-over"),
  ovKoban: $("#ov-koban"),
  ovAch: $("#ov-ach"),
  achBtn: $("#ach-btn"),
  achPanel: $("#ach-panel"),
  mobsToggle: $("#mobs-toggle"),
  sizeGroup: $("#size-group"),
  skinBtn: $("#skin-btn"),
  skinDot: $("#skin-dot"),
  skinLabel: $("#skin-label"),
  biomeBtn: $("#biome-btn"),
  biomeIcon: $("#biome-icon"),
  biomeLabel: $("#biome-label"),
  skinGrid: $("#skin-grid"),
  skinSearch: $("#skin-search"),
  skinLatin: $("#skin-latin"),
  skinTrait: $("#skin-trait"),
  overReason: $("#over-reason"),
  resScore: $("#res-score"),
  resBest: $("#res-best"),
  resLen: $("#res-len"),
  resOrbs: $("#res-orbs"),
  resCombo: $("#res-combo"),
  resKoban: $("#res-koban"),
};

// ==================== HABITAT BIOMES ====================
const BIOMES = [
  {
    id: "shrine",
    name: "Shrine",
    icon: "🌙",
    sky: ["#050711", "#0d1329", "#1f1833", "#2f1e2e"],
    skyLight: ["#e9dcc9", "#f4e5cd", "#f3d5bc", "#dfbaa0"],
    disc: ["#fff9eb", "#f7deb4", "#e8b474"],
    halo: ["rgba(255,232,194,0.34)", "rgba(245,158,66,0.11)"],
    ridge1: "rgba(24,19,42,0.65)",
    ridge2: "rgba(13,14,28,0.82)",
    mist: "rgba(96,84,132,0.17)",
    petal: "rgba(249,168,212,0.36)",
    ember: "rgba(255,200,110,0.42)",
    tileA: "#232a46", tileB: "#1b2139",
    cubeFloor: "rgba(15,22,42,0.58)", cubeWall: "rgba(24,22,46,0.34)",
    frame: "rgba(245,158,66,0.55)", moss: "rgba(56,138,118,0.34)",
    moat: "rgba(45,135,152,0.22)", moatEdge: "rgba(78,205,196,0.38)",
    stars: true,
  },
  {
    id: "jungle",
    name: "Jungle",
    icon: "🌿",
    sky: ["#04120e", "#082920", "#113d2e", "#1e4b36"],
    skyLight: ["#d4edda", "#e2f5e6", "#d7eed8", "#b9dec0"],
    disc: ["#fffbe6", "#d9f99d", "#84cc16"],
    halo: ["rgba(163,230,53,0.28)", "rgba(16,185,129,0.12)"],
    ridge1: "rgba(8,38,28,0.72)",
    ridge2: "rgba(4,24,18,0.88)",
    mist: "rgba(74,158,128,0.18)",
    petal: "rgba(134,239,172,0.4)",
    ember: "rgba(217,249,157,0.55)",
    tileA: "#163b2c", tileB: "#112e23",
    cubeFloor: "rgba(10,36,26,0.62)", cubeWall: "rgba(14,44,32,0.34)",
    frame: "rgba(132,204,22,0.56)", moss: "rgba(132,204,22,0.34)",
    moat: "rgba(16,185,129,0.22)", moatEdge: "rgba(134,239,172,0.4)",
    stars: true,
  },
  {
    id: "desert",
    name: "Desert",
    icon: "🏜️",
    sky: ["#1a0d12", "#471e1f", "#8a3c29", "#c86d3b"],
    skyLight: ["#fbe9d0", "#f9d6b0", "#f0b88a", "#d99262"],
    disc: ["#fffbeb", "#fde68a", "#f59e0b"],
    halo: ["rgba(251,191,36,0.38)", "rgba(234,88,12,0.14)"],
    ridge1: "rgba(72,28,22,0.72)",
    ridge2: "rgba(42,16,14,0.86)",
    mist: "rgba(217,128,74,0.16)",
    petal: "rgba(253,186,116,0.36)",
    ember: "rgba(254,240,138,0.42)",
    tileA: "#5a3224", tileB: "#47261c",
    cubeFloor: "rgba(62,28,20,0.58)", cubeWall: "rgba(84,38,26,0.32)",
    frame: "rgba(251,191,36,0.6)", moss: "rgba(217,119,6,0.3)",
    moat: "rgba(234,88,12,0.22)", moatEdge: "rgba(251,191,36,0.42)",
    stars: false,
  },
  {
    id: "reef",
    name: "Reef",
    icon: "🌊",
    sky: ["#020b1a", "#05223d", "#074263", "#0a6b82"],
    skyLight: ["#cffafe", "#a5f3fc", "#67e8f9", "#38bdf8"],
    disc: ["#ecfeff", "#67e8f9", "#06b6d4"],
    halo: ["rgba(103,232,249,0.34)", "rgba(14,165,233,0.12)"],
    ridge1: "rgba(5,40,66,0.72)",
    ridge2: "rgba(2,22,42,0.86)",
    mist: "rgba(56,189,248,0.16)",
    petal: "rgba(165,243,252,0.42)",
    ember: "rgba(224,242,254,0.52)",
    tileA: "#0e3b52", tileB: "#0a2d40",
    cubeFloor: "rgba(6,34,54,0.62)", cubeWall: "rgba(8,52,78,0.32)",
    frame: "rgba(56,189,248,0.62)", moss: "rgba(45,212,191,0.32)",
    moat: "rgba(6,182,212,0.24)", moatEdge: "rgba(103,232,249,0.48)",
    stars: true,
  },
  {
    id: "newyear",
    name: "2027 Eve",
    icon: "🎆",
    sky: ["#090517", "#180d33", "#361842", "#4a2430"],
    skyLight: ["#fef3c7", "#fde68a", "#fbcfe8", "#ddd6fe"],
    disc: ["#fffbeb", "#fde68a", "#f59e0b"],
    halo: ["rgba(253,230,138,0.42)", "rgba(244,114,182,0.16)"],
    ridge1: "rgba(38,18,56,0.74)",
    ridge2: "rgba(18,10,34,0.88)",
    mist: "rgba(251,191,36,0.14)",
    petal: "rgba(253,230,138,0.52)",
    ember: "rgba(244,114,182,0.55)",
    tileA: "#2a1d44", tileB: "#1e1433",
    cubeFloor: "rgba(28,16,46,0.64)", cubeWall: "rgba(54,28,74,0.34)",
    frame: "rgba(251,191,36,0.78)", moss: "rgba(244,114,182,0.32)",
    moat: "rgba(251,191,36,0.22)", moatEdge: "rgba(253,230,138,0.52)",
    stars: true,
  },
];

// ==================== REAL SNAKE SPECIES SKINS ====================
const SKINS = [
  {
    id: "ny2027",
    name: "Midnight Spark",
    latin: "New Year's 2027 Limited",
    trait: "Gold Crown",
    swatch: "linear-gradient(120deg, #fde68a 0%, #f59e0b 48%, #f472b6 100%)",
    glow: "rgba(253,230,138,1)",
    bodyGlow: "rgba(251,191,36,1)",
    tailGlow: "rgba(244,114,182,1)",
    head: { base: "#fbbf24", hi: "#fffbeb", dark: "#451a03", snout: "#fde68a", eye: "#f43f5e", slit: false, ears: true, whiskers: true },
    tail: { base: "#f472b6", hi: "#fce7f3", dark: "#500724" },
    seg: (i) => (i % 2 === 0
      ? { base: "#fde68a", hi: "#fffbeb", dark: "#78350f", bridge: "#f59e0b", ridge: "rgba(255,251,235,0.65)" }
      : { base: "#f472b6", hi: "#fce7f3", dark: "#4c0519", bridge: "#ec4899", ridge: "rgba(253,230,138,0.52)" }),
  },
  {
    id: "kitsune",
    name: "Kitsune",
    latin: "Lantern Fox Spirit",
    trait: "Fox Ears",
    swatch: "linear-gradient(120deg, #4ecdc4 0%, #f59e42 52%, #ef6351 100%)",
    glow: "rgba(78,205,196,1)",
    bodyGlow: "rgba(245,158,66,1)",
    tailGlow: "rgba(78,205,196,1)",
    head: { base: "#4ecdc4", hi: "#eafffc", dark: "#133c42", snout: "#7ce3db", eye: "#ffd166", slit: false, ears: true, whiskers: true },
    tail: { base: "#4ecdc4", hi: "#e8fffa", dark: "#133c42" },
    seg: (i) => (i % 2 === 0
      ? { base: "#f59e42", hi: "#fff0c4", dark: "#4c220c", bridge: "#d96b38", ridge: "rgba(255,224,150,0.52)" }
      : { base: "#ef6351", hi: "#ffd8cf", dark: "#3d1216", bridge: "#c74434", ridge: "rgba(255,224,150,0.45)" }),
  },
  {
    id: "insularis",
    name: "Blue Insularis",
    latin: "Trimeresurus insularis",
    trait: "Slit Eyes",
    swatch: "linear-gradient(120deg, #00b4d8 0%, #48cae4 50%, #90e0ef 100%)",
    glow: "rgba(56,189,248,1)",
    bodyGlow: "rgba(0,180,216,1)",
    tailGlow: "rgba(186,230,253,1)",
    head: { base: "#129ed6", hi: "#ccf4ff", dark: "#083344", snout: "#38bdf8", eye: "#f59e0b", slit: true, viper: true },
    tail: { base: "#bae6fd", hi: "#ffffff", dark: "#0c4a6e" },
    seg: (i) => (i % 2 === 0
      ? { base: "#06b6d4", hi: "#cffafe", dark: "#083344", bridge: "#0284c7", ridge: "rgba(186,230,253,0.62)" }
      : { base: "#22d3ee", hi: "#ecfeff", dark: "#0e7490", bridge: "#0891b2", ridge: "rgba(224,242,254,0.55)" }),
  },
  {
    id: "taipan",
    name: "Inland Taipan",
    latin: "Oxyuranus microlepidotus",
    trait: "Dark Crown",
    swatch: "linear-gradient(120deg, #111827 0%, #a1824a 45%, #c9a66b 75%, #4b3a22 100%)",
    glow: "rgba(217,174,104,1)",
    bodyGlow: "rgba(196,154,84,1)",
    tailGlow: "rgba(234,179,84,1)",
    head: { base: "#1c1917", hi: "#57534e", dark: "#09090b", snout: "#292524", eye: "#f59e0b", slit: false },
    tail: { base: "#443728", hi: "#a88b62", dark: "#140f0a" },
    seg: (i) => (i % 3 === 0
      ? { base: "#574429", hi: "#b89c72", dark: "#1f1810", bridge: "#473720", ridge: "rgba(214,186,132,0.42)" }
      : { base: "#b8965c", hi: "#f3e3c3", dark: "#3e2f1a", bridge: "#9a7c47", ridge: "rgba(255,241,208,0.5)" }),
  },
  {
    id: "fwc",
    name: "False Water Cobra",
    latin: "Hydrodynastes gigas",
    trait: "Flared Hood",
    swatch: "linear-gradient(120deg, #c29552 0%, #1c1917 34%, #b68a48 66%, #1f1b18 100%)",
    glow: "rgba(217,164,82,1)",
    bodyGlow: "rgba(194,149,82,1)",
    tailGlow: "rgba(217,164,82,1)",
    head: { base: "#b38443", hi: "#efd7ab", dark: "#2b1d0c", snout: "#8c622d", eye: "#fbbf24", slit: false, hood: true, stripe: true },
    tail: { base: "#1f1c18", hi: "#6b5a42", dark: "#0a0908" },
    seg: (i) => (i % 2 === 0
      ? { base: "#c49650", hi: "#f6e3bf", dark: "#36250f", bridge: "#9c7438", ridge: "rgba(255,232,178,0.45)" }
      : { base: "#26211c", hi: "#635547", dark: "#0c0a08", bridge: "#1f1a15", ridge: "rgba(196,150,80,0.34)" }),
  },
  {
    id: "parrot",
    name: "Parrot Snake",
    latin: "Leptophis ahaetulla",
    trait: "Eye Stripe",
    swatch: "linear-gradient(120deg, #22c55e 0%, #84cc16 55%, #fde047 100%)",
    glow: "rgba(74,222,128,1)",
    bodyGlow: "rgba(132,204,22,1)",
    tailGlow: "rgba(250,204,21,1)",
    head: { base: "#22c55e", hi: "#dcfce7", dark: "#064e3b", snout: "#86efac", eye: "#facc15", slit: false, stripe: true },
    tail: { base: "#eab308", hi: "#fef9c3", dark: "#422006" },
    seg: (i) => (i % 2 === 0
      ? { base: "#22c55e", hi: "#d9f99d", dark: "#064e3b", bridge: "#16a34a", ridge: "rgba(253,224,71,0.72)" }
      : { base: "#65a30d", hi: "#ecfccb", dark: "#1a2e05", bridge: "#4d7c0f", ridge: "rgba(254,240,138,0.68)" }),
  },
  {
    id: "coral",
    name: "Coral Milk Snake",
    latin: "Lampropeltis triangulum",
    trait: "Tri-Banded",
    swatch: "linear-gradient(120deg, #dc2626 0%, #111827 36%, #fef3c7 52%, #111827 68%, #dc2626 100%)",
    glow: "rgba(239,68,68,1)",
    bodyGlow: "rgba(220,38,38,1)",
    tailGlow: "rgba(254,243,199,1)",
    head: { base: "#18181b", hi: "#52525b", dark: "#09090b", snout: "#27272a", eye: "#f59e0b", slit: false },
    tail: { base: "#18181b", hi: "#71717a", dark: "#09090b" },
    seg: (i) => {
      const m = i % 4;
      if (m === 0) return { base: "#dc2626", hi: "#fecaca", dark: "#450a0a", bridge: "#b91c1c", ridge: "rgba(254,202,202,0.4)" };
      if (m === 2) return { base: "#f5e6b8", hi: "#ffffff", dark: "#5c4a1f", bridge: "#e5d198", ridge: "rgba(255,255,255,0.5)" };
      return { base: "#1c1917", hi: "#57534e", dark: "#09090b", bridge: "#171412", ridge: "rgba(168,162,158,0.28)" };
    },
  },
  {
    id: "etb",
    name: "Emerald Tree Boa",
    latin: "Corallus caninus",
    trait: "Viper Head",
    swatch: "linear-gradient(120deg, #059669 0%, #10b981 50%, #ecfdf5 72%, #047857 100%)",
    glow: "rgba(16,185,129,1)",
    bodyGlow: "rgba(5,150,105,1)",
    tailGlow: "rgba(236,253,245,1)",
    head: { base: "#059669", hi: "#a7f3d0", dark: "#022c22", snout: "#10b981", eye: "#facc15", slit: true, viper: true },
    tail: { base: "#fef3c7", hi: "#ffffff", dark: "#713f12" },
    seg: (i) => (i % 3 === 0
      ? { base: "#10b981", hi: "#ecfdf5", dark: "#064e3b", bridge: "#059669", ridge: "rgba(255,255,255,0.86)" }
      : { base: "#047857", hi: "#6ee7b7", dark: "#022c22", bridge: "#065f46", ridge: "rgba(236,253,245,0.52)" }),
  },
  {
    id: "gaboon",
    name: "Gaboon Viper",
    latin: "Bitis gabonica",
    trait: "Nose Horns",
    swatch: "linear-gradient(120deg, #c4b5a5 0%, #4c1d3d 38%, #1c1917 65%, #d6c7b2 100%)",
    glow: "rgba(214,199,178,1)",
    bodyGlow: "rgba(167,118,142,1)",
    tailGlow: "rgba(214,199,178,1)",
    head: { base: "#c8b9a6", hi: "#f5efe6", dark: "#3b2c2a", snout: "#a89886", eye: "#d9c3a3", slit: true, viper: true, horns: true },
    tail: { base: "#4c1d3d", hi: "#a36c8e", dark: "#170914" },
    seg: (i) => {
      const m = i % 3;
      if (m === 0) return { base: "#d1c1ad", hi: "#f7f1e8", dark: "#44362c", bridge: "#a89681", ridge: "rgba(255,248,236,0.55)" };
      if (m === 1) return { base: "#58284a", hi: "#a87098", dark: "#1d0c18", bridge: "#3d1a33", ridge: "rgba(214,199,178,0.42)" };
      return { base: "#241f1c", hi: "#6b5d56", dark: "#0a0807", bridge: "#1a1614", ridge: "rgba(209,193,173,0.38)" };
    },
  },
  {
    id: "mangrove",
    name: "Mangrove Snake",
    latin: "Boiga dendrophila",
    trait: "Gold Rings",
    swatch: "linear-gradient(120deg, #0a0a0c 0%, #171717 42%, #facc15 56%, #0a0a0c 70%)",
    glow: "rgba(250,204,21,1)",
    bodyGlow: "rgba(234,179,8,1)",
    tailGlow: "rgba(250,204,21,1)",
    head: { base: "#111216", hi: "#52525b", dark: "#050507", snout: "#1f2026", eye: "#fde047", slit: true },
    tail: { base: "#facc15", hi: "#fef9c3", dark: "#422006" },
    seg: (i) => (i % 3 === 0
      ? { base: "#eab308", hi: "#fef9c3", dark: "#422006", bridge: "#ca8a04", ridge: "rgba(254,240,138,0.65)" }
      : { base: "#111216", hi: "#3f3f46", dark: "#040406", bridge: "#0c0d10", ridge: "rgba(250,204,21,0.22)" }),
  },
  {
    id: "burmese",
    name: "Albino Burmese",
    latin: "Python bivittatus",
    trait: "Golden Albino",
    swatch: "linear-gradient(120deg, #fef9e7 0%, #f59e0b 48%, #fb923c 80%, #fffbeb 100%)",
    glow: "rgba(251,191,36,1)",
    bodyGlow: "rgba(245,158,11,1)",
    tailGlow: "rgba(254,243,199,1)",
    head: { base: "#fef3c7", hi: "#ffffff", dark: "#92400e", snout: "#fde68a", eye: "#ef4444", slit: true },
    tail: { base: "#fb923c", hi: "#ffedd5", dark: "#7c2d12" },
    seg: (i) => (i % 2 === 0
      ? { base: "#fef3c7", hi: "#ffffff", dark: "#a16207", bridge: "#fde68a", ridge: "rgba(255,255,255,0.7)" }
      : { base: "#f59e0b", hi: "#fde68a", dark: "#78350f", bridge: "#d97706", ridge: "rgba(254,243,199,0.58)" }),
  },
  {
    id: "mamba",
    name: "Black Mamba",
    latin: "Dendroaspis polylepis",
    trait: "Sleek Slate",
    swatch: "linear-gradient(120deg, #1f2937 0%, #4b5563 50%, #6b7280 80%, #111827 100%)",
    glow: "rgba(148,163,184,1)",
    bodyGlow: "rgba(100,116,139,1)",
    tailGlow: "rgba(203,213,225,1)",
    head: { base: "#272e3a", hi: "#94a3b8", dark: "#0b0f17", snout: "#374151", eye: "#e2e8f0", slit: false, coffin: true },
    tail: { base: "#1f2937", hi: "#64748b", dark: "#0a0e14" },
    seg: (i) => (i % 2 === 0
      ? { base: "#374151", hi: "#9ca3af", dark: "#0f172a", bridge: "#27303f", ridge: "rgba(203,213,225,0.36)" }
      : { base: "#475569", hi: "#cbd5e1", dark: "#1e293b", bridge: "#334155", ridge: "rgba(226,232,240,0.32)" }),
  },
  {
    id: "hognose",
    name: "Western Hognose",
    latin: "Heterodon nasicus",
    trait: "Shovel Snout",
    swatch: "linear-gradient(120deg, #d6b88e 0%, #6f4e37 45%, #c9a679 78%, #3f2b1d 100%)",
    glow: "rgba(214,184,142,1)",
    bodyGlow: "rgba(176,132,88,1)",
    tailGlow: "rgba(214,184,142,1)",
    head: { base: "#c9a679", hi: "#f2e3cd", dark: "#3f2b1d", snout: "#b58e62", eye: "#f59e0b", slit: false, hood: true, shovel: true },
    tail: { base: "#5c4033", hi: "#a68265", dark: "#21150f" },
    seg: (i) => (i % 2 === 0
      ? { base: "#d6b88e", hi: "#f6ebda", dark: "#4a3321", bridge: "#b59164", ridge: "rgba(255,243,224,0.48)" }
      : { base: "#6f4e37", hi: "#b89072", dark: "#26180f", bridge: "#563b28", ridge: "rgba(214,184,142,0.35)" }),
  },
  {
    id: "bushviper",
    name: "Bush Viper",
    latin: "Atheris squamigera",
    trait: "Keeled Scales",
    swatch: "linear-gradient(120deg, #dc2626 0%, #f59e0b 45%, #84cc16 100%)",
    glow: "rgba(249,115,22,1)",
    bodyGlow: "rgba(234,88,12,1)",
    tailGlow: "rgba(250,204,21,1)",
    head: { base: "#ea580c", hi: "#fed7aa", dark: "#431407", snout: "#f59e0b", eye: "#fde047", slit: true, viper: true },
    tail: { base: "#facc15", hi: "#fef9c3", dark: "#713f12" },
    seg: (i) => (i % 2 === 0
      ? { base: "#ea580c", hi: "#fde047", dark: "#431407", bridge: "#c2410c", ridge: "rgba(254,240,138,0.68)" }
      : { base: "#65a30d", hi: "#bef264", dark: "#1a2e05", bridge: "#4d7c0f", ridge: "rgba(251,146,60,0.62)" }),
  },
  {
    id: "rainbow",
    name: "Rainbow Boa",
    latin: "Epicrates cenchria",
    trait: "Iridescent",
    swatch: "linear-gradient(120deg, #ea580c 0%, #d946ef 36%, #06b6d4 68%, #f59e0b 100%)",
    glow: "rgba(217,70,239,1)",
    bodyGlow: "rgba(234,88,12,1)",
    tailGlow: "rgba(56,189,248,1)",
    head: { base: "#c2410c", hi: "#f5d0fe", dark: "#3b0764", snout: "#e879f9", eye: "#facc15", slit: true },
    tail: { base: "#06b6d4", hi: "#f5d0fe", dark: "#164e63" },
    seg: (i) => {
      const hue = Math.round((i * 28 + clock * 42) % 360);
      return {
        base: `hsl(${hue} 78% 54%)`,
        hi: `hsl(${(hue + 24) % 360} 92% 84%)`,
        dark: `hsl(${hue} 60% 18%)`,
        bridge: `hsl(${hue} 72% 44%)`,
        ridge: `hsla(${(hue + 40) % 360}, 95%, 80%, 0.6)`,
      };
    },
  },
  {
    id: "gtp",
    name: "Green Tree Python",
    latin: "Morelia viridis",
    trait: "Canopy Neon",
    swatch: "linear-gradient(120deg, #84cc16 0%, #10b981 52%, #38bdf8 100%)",
    glow: "rgba(132,204,22,1)",
    bodyGlow: "rgba(16,185,129,1)",
    tailGlow: "rgba(56,189,248,1)",
    head: { base: "#4ade80", hi: "#ecfccb", dark: "#064e3b", snout: "#a3e635", eye: "#fde047", slit: true, viper: true },
    tail: { base: "#38bdf8", hi: "#e0f2fe", dark: "#0c4a6e" },
    seg: (i) => (i % 3 === 0
      ? { base: "#84cc16", hi: "#e0f2fe", dark: "#1a2e05", bridge: "#65a30d", ridge: "rgba(186,230,253,0.72)" }
      : { base: "#10b981", hi: "#d9f99d", dark: "#064e3b", bridge: "#059669", ridge: "rgba(217,249,157,0.58)" }),
  },
  {
    id: "corn",
    name: "Corn Snake",
    latin: "Pantherophis guttatus",
    trait: "Amber Saddles",
    swatch: "linear-gradient(120deg, #f97316 0%, #dc2626 48%, #fbbf24 82%, #ea580c 100%)",
    glow: "rgba(249,115,22,1)",
    bodyGlow: "rgba(234,88,12,1)",
    tailGlow: "rgba(251,191,36,1)",
    head: { base: "#ea580c", hi: "#fed7aa", dark: "#431407", snout: "#fb923c", eye: "#facc15", slit: false },
    tail: { base: "#f59e0b", hi: "#fef3c7", dark: "#78350f" },
    seg: (i) => (i % 2 === 0
      ? { base: "#dc2626", hi: "#fed7aa", dark: "#450a0a", bridge: "#b91c1c", ridge: "rgba(254,215,170,0.52)" }
      : { base: "#fb923c", hi: "#fef3c7", dark: "#7c2d12", bridge: "#ea580c", ridge: "rgba(255,237,213,0.58)" }),
  },
  {
    id: "boomslang",
    name: "Boomslang",
    latin: "Dispholidus typus",
    trait: "Big Eyes",
    swatch: "linear-gradient(120deg, #4ade80 0%, #16a34a 52%, #a3e635 100%)",
    glow: "rgba(74,222,128,1)",
    bodyGlow: "rgba(34,197,94,1)",
    tailGlow: "rgba(163,230,53,1)",
    head: { base: "#22c55e", hi: "#dcfce7", dark: "#052e16", snout: "#4ade80", eye: "#34d399", slit: false, bigEyes: true },
    tail: { base: "#84cc16", hi: "#ecfccb", dark: "#1a2e05" },
    seg: (i) => (i % 2 === 0
      ? { base: "#16a34a", hi: "#bbf7d0", dark: "#052e16", bridge: "#15803d", ridge: "rgba(217,249,157,0.58)" }
      : { base: "#4ade80", hi: "#ecfccb", dark: "#14532d", bridge: "#22c55e", ridge: "rgba(220,252,231,0.54)" }),
  },
  {
    id: "kingcobra",
    name: "King Cobra",
    latin: "Ophiophagus hannah",
    trait: "Royal Hood",
    swatch: "linear-gradient(120deg, #4d5d43 0%, #27272a 36%, #e5d5b5 54%, #3f4c36 100%)",
    glow: "rgba(163,177,138,1)",
    bodyGlow: "rgba(130,145,108,1)",
    tailGlow: "rgba(229,213,181,1)",
    head: { base: "#3f4c36", hi: "#cbd5c0", dark: "#141a11", snout: "#55644a", eye: "#fbbf24", slit: false, hood: true },
    tail: { base: "#272c23", hi: "#879678", dark: "#0f120d" },
    seg: (i) => (i % 3 === 0
      ? { base: "#e5d5b5", hi: "#ffffff", dark: "#4a402f", bridge: "#cbb892", ridge: "rgba(255,250,235,0.52)" }
      : { base: "#44523b", hi: "#9fb092", dark: "#141a11", bridge: "#36422f", ridge: "rgba(229,213,181,0.34)" }),
  },
  {
    id: "rattler",
    name: "Diamondback",
    latin: "Crotalus atrox",
    trait: "Rattle Tail",
    swatch: "linear-gradient(120deg, #a89172 0%, #4e3b2a 42%, #d6c3a5 66%, #3d2c1e 100%)",
    glow: "rgba(214,195,165,1)",
    bodyGlow: "rgba(168,145,114,1)",
    tailGlow: "rgba(234,216,184,1)",
    head: { base: "#8c7456", hi: "#e6d8c3", dark: "#2b2016", snout: "#a89172", eye: "#f59e0b", slit: true, viper: true },
    tail: { base: "#e6d8c3", hi: "#ffffff", dark: "#5c4a33", rattle: true },
    seg: (i) => (i % 2 === 0
      ? { base: "#a89172", hi: "#f0e4d2", dark: "#3b2e21", bridge: "#8c7456", ridge: "rgba(255,244,228,0.45)" }
      : { base: "#4e3b2a", hi: "#b59d82", dark: "#1d150e", bridge: "#3f3022", ridge: "rgba(214,195,165,0.4)" }),
  },
  {
    id: "seakrait",
    name: "Banded Sea Krait",
    latin: "Laticauda colubrina",
    trait: "Reef Rings",
    swatch: "linear-gradient(120deg, #2563eb 0%, #09090b 38%, #60a5fa 68%, #09090b 100%)",
    glow: "rgba(59,130,246,1)",
    bodyGlow: "rgba(37,99,235,1)",
    tailGlow: "rgba(147,197,253,1)",
    head: { base: "#1d4ed8", hi: "#dbeafe", dark: "#0b1120", snout: "#60a5fa", eye: "#fde047", slit: false },
    tail: { base: "#60a5fa", hi: "#eff6ff", dark: "#1e3a8a" },
    seg: (i) => (i % 2 === 0
      ? { base: "#3b82f6", hi: "#dbeafe", dark: "#172554", bridge: "#2563eb", ridge: "rgba(219,234,254,0.58)" }
      : { base: "#11131a", hi: "#52586b", dark: "#030407", bridge: "#0c0e14", ridge: "rgba(96,165,250,0.34)" }),
  },
  {
    id: "blueracer",
    name: "Blue Racer",
    latin: "Coluber constrictor foxii",
    trait: "Swift Slate",
    swatch: "linear-gradient(120deg, #1e3a8a 0%, #3b82f6 52%, #e0f2fe 100%)",
    glow: "rgba(96,165,250,1)",
    bodyGlow: "rgba(59,130,246,1)",
    tailGlow: "rgba(186,230,253,1)",
    head: { base: "#2563eb", hi: "#e0f2fe", dark: "#1e3a8a", snout: "#60a5fa", eye: "#fef08a", slit: false },
    tail: { base: "#38bdf8", hi: "#ffffff", dark: "#0c4a6e" },
    seg: (i) => (i % 2 === 0
      ? { base: "#3b82f6", hi: "#e0f2fe", dark: "#1e3a8a", bridge: "#2563eb", ridge: "rgba(224,242,254,0.6)" }
      : { base: "#475569", hi: "#bae6fd", dark: "#0f172a", bridge: "#334155", ridge: "rgba(186,230,253,0.48)" }),
  },
  {
    id: "aodaisho",
    name: "Japanese Rat Snake",
    latin: "Elaphe climacophora",
    trait: "Shrine Guardian",
    swatch: "linear-gradient(120deg, #3f6212 0%, #65a30d 50%, #a3e635 85%, #d9f99d 100%)",
    glow: "rgba(132,204,22,1)",
    bodyGlow: "rgba(101,163,13,1)",
    tailGlow: "rgba(217,249,157,1)",
    head: { base: "#4d7c0f", hi: "#ecfccb", dark: "#1a2e05", snout: "#65a30d", eye: "#fde047", slit: false },
    tail: { base: "#65a30d", hi: "#ecfccb", dark: "#1a2e05" },
    seg: (i) => (i % 2 === 0
      ? { base: "#65a30d", hi: "#ecfccb", dark: "#1a2e05", bridge: "#4d7c0f", ridge: "rgba(236,252,203,0.52)" }
      : { base: "#4f7a38", hi: "#d9f99d", dark: "#182b12", bridge: "#3f632c", ridge: "rgba(217,249,157,0.44)" }),
  },
  {
    id: "piebald",
    name: "Piebald Ball Python",
    latin: "Python regius",
    trait: "Piebald Morph",
    swatch: "linear-gradient(120deg, #f8fafc 0%, #f8fafc 32%, #92400e 52%, #d97706 72%, #f8fafc 100%)",
    glow: "rgba(248,250,252,1)",
    bodyGlow: "rgba(217,119,6,1)",
    tailGlow: "rgba(248,250,252,1)",
    head: { base: "#78350f", hi: "#fde68a", dark: "#291507", snout: "#b45309", eye: "#1c1917", slit: false },
    tail: { base: "#f8fafc", hi: "#ffffff", dark: "#64748b" },
    seg: (i) => {
      const m = i % 4;
      if (m === 0 || m === 1) return { base: "#f8fafc", hi: "#ffffff", dark: "#94a3b8", bridge: "#e2e8f0", ridge: "rgba(255,255,255,0.8)" };
      if (m === 2) return { base: "#92400e", hi: "#fde68a", dark: "#291507", bridge: "#78350f", ridge: "rgba(253,230,138,0.48)" };
      return { base: "#d97706", hi: "#fef3c7", dark: "#451a03", bridge: "#b45309", ridge: "rgba(254,243,199,0.52)" };
    },
  },
  {
    id: "whitelip",
    name: "White-Lipped Python",
    latin: "Leiopython albertisii",
    trait: "Oil Iridescent",
    swatch: "linear-gradient(120deg, #18181b 0%, #523b28 45%, #8b5cf6 75%, #f4f4f5 100%)",
    glow: "rgba(196,181,253,1)",
    bodyGlow: "rgba(167,139,250,1)",
    tailGlow: "rgba(244,244,245,1)",
    head: { base: "#18181b", hi: "#f4f4f5", dark: "#09090b", snout: "#f4f4f5", eye: "#e4e4e7", slit: true },
    tail: { base: "#3b2f26", hi: "#a8a29e", dark: "#120e0b" },
    seg: (i) => {
      const hue = Math.round((210 + i * 24 + clock * 26) % 360);
      return {
        base: i % 2 === 0 ? "#2b2119" : "#1e1a1b",
        hi: `hsl(${hue} 70% 78%)`,
        dark: "#09090b",
        bridge: "#1f1916",
        ridge: `hsla(${hue}, 82%, 76%, 0.45)`,
      };
    },
  },
  {
    id: "eyelash",
    name: "Eyelash Viper",
    latin: "Bothriechis schlegelii",
    trait: "Brow Lashes",
    swatch: "linear-gradient(120deg, #facc15 0%, #fbbf24 55%, #f97316 100%)",
    glow: "rgba(250,204,21,1)",
    bodyGlow: "rgba(245,158,11,1)",
    tailGlow: "rgba(254,240,138,1)",
    head: { base: "#facc15", hi: "#fef9c3", dark: "#713f12", snout: "#eab308", eye: "#f97316", slit: true, viper: true, horns: true },
    tail: { base: "#eab308", hi: "#fef9c3", dark: "#713f12" },
    seg: (i) => (i % 2 === 0
      ? { base: "#facc15", hi: "#fef9c3", dark: "#713f12", bridge: "#eab308", ridge: "rgba(255,251,235,0.68)" }
      : { base: "#f59e0b", hi: "#fde68a", dark: "#78350f", bridge: "#d97706", ridge: "rgba(254,240,138,0.62)" }),
  },
];

// ==================== STATE ====================
const prefs = Object.assign(
  { theme: "dark", sound: true, mode: "wrap", size: 10, pace: "normal", skin: "kitsune", biome: "shrine", guides: true, mobs: true },
  readJSON(LS_PREFS, {})
);
const getSkin = () => SKINS.find((s) => s.id === prefs.skin) || SKINS[0];
const getBiome = () => BIOMES.find((b) => b.id === prefs.biome) || BIOMES[0];
const bests = Object.assign({ wrap: 0, solid: 0, terrace: 0 }, readJSON(LS_BEST, {}));
const skinStats = readJSON(LS_SKIN_STATS, {});
const achievements = readJSON(LS_ACH, {});
let totalKoban = Number(readJSON(LS_KOBAN, 0)) || 0;

document.documentElement.dataset.theme = prefs.theme;

let state = "menu"; // "menu" | "playing" | "paused" | "over"
let camMode = "orbit";
let width = 800;
let height = 600;
let dpr = 1;

const cam = {
  yaw: 0.72,
  pitch: 0.5,
  dist: 20,
  targetYaw: 0.72,
  targetPitch: 0.5,
  targetDist: 20,
  shake: 0,
};

let dragging = false;
let dragLastX = 0;
let dragLastY = 0;
let dragMoved = 0;
let dragStartX = 0;
let dragStartY = 0;
let dragStartTime = 0;
let beatBestThisRun = false;

// Game data
let N = prefs.size;
let snake = [];
let prevSnake = [];
let dir = { x: 1, y: 0, z: 0 };
let inputQueue = [];
let obstacles = new Set();
let toriiGates = []; // [{ x1, z1, x2, z2, axis }]
let cornerLanterns = [];
let mossSeeds = [];
let food = null;
let bonusFood = null;
let mobs = []; // [{ type: 'wisp'|'drone'|'mouse', x, y, z, px, py, pz, dx, dy, dz, moveT, stepMs, respawnT }]
let mobAccum = 0;
let score = 0;
let orbsEaten = 0;
let preyCaught = 0;
let combo = 1;
let maxCombo = 1;
let comboTimer = 0;
let slowTimer = 0;
let shieldCount = 0;
let invulnTimer = 0;
let dashing = false;
let stepAccum = 0;
let stepDur = PACE_MS[prefs.pace];
let lastTs = 0;
let clock = 0;
let wrapFlash = 0;
let eatPulse = 0;
let toastTimer = 0;

// FX & Environment
let particles = [];
let floaters = [];
let ambient = [];
let stars = [];
let clouds = [];
let outerLanterns = [];

// ==================== WEB AUDIO SYNTH ====================
let audioCtx = null;
const PENTATONIC = [293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99];

function ensureAudio() {
  if (!prefs.sound) return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(freq, dur = 0.14, type = "triangle", vol = 0.08, slideTo = null) {
  const ac = ensureAudio();
  if (!ac) return;
  const now = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

const sfx = {
  eat(c, type) {
    const f = PENTATONIC[clamp(c - 1, 0, PENTATONIC.length - 1)];
    if (type === "jade") {
      tone(f, 0.24, "sine", 0.09, f * 1.25);
      setTimeout(() => tone(f * 1.5, 0.28, "sine", 0.06), 70);
    } else if (type === "fox") {
      tone(f, 0.16, "triangle", 0.09);
      setTimeout(() => tone(f * 1.25, 0.18, "triangle", 0.08), 55);
      setTimeout(() => tone(f * 1.5, 0.26, "sine", 0.08), 115);
    } else {
      tone(f, 0.14, "triangle", 0.08, f * 1.06);
    }
  },
  vertical(up) {
    tone(up ? 260 : 210, 0.075, "sine", 0.032, up ? 340 : 160);
  },
  wrap() {
    tone(520, 0.16, "sine", 0.045, 760);
  },
  start() {
    tone(293.66, 0.12, "triangle", 0.06);
    setTimeout(() => tone(440, 0.18, "triangle", 0.07), 70);
    setTimeout(() => tone(587.33, 0.28, "sine", 0.06), 145);
  },
  over() {
    tone(185, 0.55, "sawtooth", 0.055, 92);
    tone(220, 0.45, "triangle", 0.05, 110);
  },
  spawnBonus(type) {
    if (type === "jade") {
      tone(587.33, 0.16, "sine", 0.045, 783.99);
    } else {
      tone(523.25, 0.12, "triangle", 0.045);
      setTimeout(() => tone(659.25, 0.16, "sine", 0.04), 60);
    }
  },
  comboEnd() {
    tone(293.66, 0.18, "sine", 0.032, 220);
  },
};

// ==================== HELPERS ====================
const cellKey = (x, y, z) => `${x},${y},${z}`;
const is3D = () => prefs.mode !== "terrace";
const worldCoord = (c) => c - (N - 1) / 2;

function showToast(text) {
  els.toast.textContent = text;
  els.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("show"), 1150);
}

function updateSoundIcon() {
  els.soundIcon.innerHTML = prefs.sound
    ? `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>`
    : `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>`;
  els.soundBtn.setAttribute("aria-pressed", String(!prefs.sound));
}

const ACH_LIST = [
  { id: "first-orb", title: "First Lantern", desc: "Collect your first orb (+15 KBN)" },
  { id: "combo-5", title: "Chain Master", desc: "Reach a ×5 combo (+25 KBN)" },
  { id: "len-20", title: "Great Serpent", desc: "Grow to length 20+ (+30 KBN)" },
  { id: "shield-save", title: "Nine Lives", desc: "Survive via Spirit Shield (+20 KBN)" },
  { id: "score-500", title: "Shrine Legend", desc: "Score 500+ in one run (+50 KBN)" },
  { id: "prey-hunter", title: "Apex Hunter", desc: "Catch 3 prey mobs in one run (+30 KBN)" },
  { id: "spirit-slayer", title: "Spirit Slayer", desc: "Dash-banish a Wisp or Tengu (+35 KBN)" },
];

function renderAchievements() {
  const unlocked = ACH_LIST.filter((a) => achievements[a.id]).length;
  if (els.ovAch) els.ovAch.textContent = `${unlocked}/${ACH_LIST.length}`;
  if (!els.achPanel) return;
  els.achPanel.innerHTML = ACH_LIST.map((a) => {
    const done = Boolean(achievements[a.id]);
    return `<div class="ach-item${done ? " done" : ""}">
      <span aria-hidden="true">${done ? "✓" : "○"}</span>
      <div><strong>${a.title}</strong><small>${a.desc}</small></div>
    </div>`;
  }).join("");
}

function unlockAch(id, title, reward = 15) {
  if (achievements[id]) return;
  achievements[id] = Date.now();
  writeJSON(LS_ACH, achievements);
  totalKoban += reward;
  writeJSON(LS_KOBAN, totalKoban);
  renderAchievements();
  showToast(`🏆 ${title} (+${reward} KBN)`);
  tone(523.25, 0.12, "triangle", 0.08);
  setTimeout(() => tone(659.25, 0.14, "triangle", 0.08), 75);
  setTimeout(() => tone(783.99, 0.24, "sine", 0.08), 150);
}

function syncHUD() {
  els.score.textContent = String(score);
  els.best.textContent = String(bests[prefs.mode] || 0);
  const bw = $("#best-wrap"), bs = $("#best-solid"), bt = $("#best-terrace");
  if (bw) bw.textContent = `Best ${bests.wrap || 0}`;
  if (bs) bs.textContent = `Best ${bests.solid || 0}`;
  if (bt) bt.textContent = `Best ${bests.terrace || 0}`;
  els.len.textContent = String(snake.length);
  els.ovKoban.textContent = String(totalKoban);

  if (combo > 1 && state === "playing") {
    els.comboPill.hidden = false;
    els.combo.textContent = `×${combo}`;
  } else {
    els.comboPill.hidden = true;
  }

  if (slowTimer > 0 && state === "playing") {
    els.slowPill.hidden = false;
    els.slow.textContent = `${Math.ceil(slowTimer)}s`;
  } else {
    els.slowPill.hidden = true;
  }

  if (els.shieldPill) {
    els.shieldPill.hidden = !(shieldCount > 0 && state === "playing");
    if (els.shield) els.shield.textContent = String(shieldCount);
  }
  if (els.dashPill) {
    els.dashPill.hidden = !(dashing && state === "playing");
  }
  if (els.dashBtn) {
    els.dashBtn.classList.toggle("active", dashing && state === "playing");
  }

  const showY = is3D();
  els.layerGauge.classList.toggle("hidden", !showY);
  els.padY.classList.toggle("hidden", !showY);
  els.legendY.style.display = showY ? "" : "none";
  els.sizeGroup.classList.toggle("disabled", !showY);

  if (showY && snake.length) {
    const hy = snake[0].y;
    const fy = food ? food.y : hy;
    const denom = Math.max(1, N - 1);
    els.gaugeHead.style.bottom = `${(hy / denom) * 100}%`;
    els.gaugeFood.style.bottom = `${(fy / denom) * 100}%`;
    if (food) {
      const dist = Math.abs(snake[0].x - food.x) + Math.abs(snake[0].y - food.y) + Math.abs(snake[0].z - food.z);
      els.gaugeVal.textContent = `${hy} · ${dist}d`;
    } else {
      els.gaugeVal.textContent = String(hy);
    }
  }

  els.camLabel.textContent = CAM_LABELS[camMode];
  els.pauseBtn.disabled = state !== "playing" && state !== "paused";
}

// ==================== ENVIRONMENT SEEDING ====================
function seedEnvironment() {
  stars = [];
  for (let i = 0; i < 110; i++) {
    stars.push({
      u: Math.random(),
      v: Math.random() * 0.78,
      r: 0.6 + Math.random() * 1.45,
      tw: 1 + Math.random() * 3.2,
      ph: Math.random() * Math.PI * 2,
      warm: Math.random() < 0.28,
    });
  }

  clouds = [];
  for (let i = 0; i < 10; i++) {
    clouds.push({
      angle: (i / 10) * Math.PI * 2 + Math.random() * 0.3,
      dist: 11 + Math.random() * 9,
      y: -7.5 - Math.random() * 3.2,
      rx: 4.5 + Math.random() * 3.5,
      ry: 1.1 + Math.random() * 0.7,
      sp: 0.03 + Math.random() * 0.05,
    });
  }

  outerLanterns = [];
  const olCount = 8;
  for (let i = 0; i < olCount; i++) {
    outerLanterns.push({
      angle: (i / olCount) * Math.PI * 2 + 0.22,
      dist: 10.6 + (i % 2) * 1.8,
      y: (i % 2 === 0 ? 2.4 : -1.2) + Math.random() * 1.4,
      ph: Math.random() * Math.PI * 2,
      sp: 0.55 + Math.random() * 0.45,
    });
  }

  ambient = [];
  const count = REDUCED_MOTION ? 20 : 62;
  for (let i = 0; i < count; i++) {
    ambient.push({
      x: (Math.random() - 0.5) * 24,
      y: (Math.random() - 0.5) * 18,
      z: (Math.random() - 0.5) * 24,
      r: 0.09 + Math.random() * 0.16,
      speed: 0.25 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSp: (Math.random() - 0.5) * 2.2,
      kind: Math.random() < 0.44 ? "petal" : "ember",
    });
  }
}

function burst(wx, wy, wz, color, count = 20, speed = 5.5) {
  const n = REDUCED_MOTION ? Math.min(8, count) : count;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const b = (Math.random() - 0.5) * Math.PI;
    const sp = speed * (0.35 + Math.random() * 0.95);
    particles.push({
      x: wx,
      y: wy,
      z: wz,
      vx: Math.cos(a) * Math.cos(b) * sp,
      vy: Math.sin(b) * sp + 1.0,
      vz: Math.sin(a) * Math.cos(b) * sp,
      life: 0.5 + Math.random() * 0.5,
      maxLife: 1.0,
      r: 0.1 + Math.random() * 0.16,
      color,
      shape: i % 3 === 0 ? "diamond" : "orb",
    });
  }
}

function spawnFloater(wx, wy, wz, text, color) {
  floaters.push({ x: wx, y: wy, z: wz, text, color, life: 1.05, maxLife: 1.05 });
}

// ==================== WORLD / GAME SETUP ====================
function buildObstacles() {
  obstacles = new Set();
  toriiGates = [];
  cornerLanterns = [];
  mossSeeds = [];

  if (prefs.mode !== "terrace") return;

  // Deterministic moss tufts & decorative tiles
  for (let x = 0; x < N; x++) {
    for (let z = 0; z < N; z++) {
      const hash = ((x * 73856093) ^ (z * 19349663)) & 255;
      if (hash < 28) mossSeeds.push({ x, z, size: 0.14 + (hash % 12) * 0.01 });
    }
  }

  // Two monumental Torii gateways framing the upper & lower terrace corridors
  // Pillars occupy single cells so there's wide, fair clearance all around them!
  const gates = [
    { x1: 2, z1: 2, x2: 2, z2: 4 },
    { x1: N - 3, z1: N - 5, x2: N - 3, z2: N - 3 },
  ];
  for (const g of gates) {
    obstacles.add(cellKey(g.x1, 0, g.z1));
    obstacles.add(cellKey(g.x2, 0, g.z2));
    toriiGates.push(g);
  }

  // Four corner stone lanterns outside the playable grid
  const half = N / 2;
  const off = half + 0.52;
  cornerLanterns = [
    { wx: -off, wz: -off },
    { wx: off, wz: -off },
    { wx: off, wz: off },
    { wx: -off, wz: off },
  ];
}

function isOccupied(x, y, z) {
  if (obstacles.has(cellKey(x, y, z))) return true;
  if (snake.some((s) => s.x === x && s.y === y && s.z === z)) return true;
  if (food && food.x === x && food.y === y && food.z === z) return true;
  if (bonusFood && bonusFood.x === x && bonusFood.y === y && bonusFood.z === z) return true;
  return false;
}

function randomFreeCell() {
  for (let i = 0; i < 450; i++) {
    const x = Math.floor(Math.random() * N);
    const z = Math.floor(Math.random() * N);
    const y = is3D() ? Math.floor(Math.random() * N) : 0;
    if (!isOccupied(x, y, z)) return { x, y, z };
  }
  return { x: Math.floor(N / 2), y: is3D() ? Math.floor(N / 2) : 0, z: Math.floor(N / 2) };
}

function spawnFood(isBonus = false) {
  const pos = randomFreeCell();
  if (isBonus) {
    const r = Math.random();
    const type = r < 0.34 ? "jade" : r < 0.68 ? "fox" : "shield";
    bonusFood = { ...pos, type, ttl: 12, maxTtl: 12 };
    if (state === "playing") sfx.spawnBonus(type === "shield" ? "jade" : type);
  } else {
    food = { ...pos, type: "amber", ttl: 0, maxTtl: 0 };
  }
}

function resetCameraForMode() {
  if (prefs.mode === "terrace") {
    cam.targetYaw = 0.56;
    cam.targetPitch = 0.72;
    cam.targetDist = N * 1.66;
  } else {
    cam.targetYaw = 0.72;
    cam.targetPitch = 0.48;
    cam.targetDist = N * 2.04;
  }
  cam.yaw = cam.targetYaw;
  cam.pitch = cam.targetPitch;
  cam.dist = cam.targetDist;
}

function spawnSingleMob(type) {
  let pos = randomFreeCell();
  const h = snake[0];
  for (let i = 0; i < 40; i++) {
    if (!h || Math.abs(pos.x - h.x) + Math.abs(pos.y - h.y) + Math.abs(pos.z - h.z) >= 4) break;
    pos = randomFreeCell();
  }
  const axis = Math.random() < 0.5 ? { dx: 1, dy: 0, dz: 0 } : { dx: 0, dy: 0, dz: 1 };
  const stepMs = type === "mouse" ? 420 : type === "frog" ? 720 : type === "tengu" ? 900 : type === "drone" ? 460 : 620;
  return {
    type,
    x: pos.x, y: pos.y, z: pos.z,
    px: pos.x, py: pos.y, pz: pos.z,
    dx: axis.dx, dy: axis.dy, dz: axis.dz,
    stepMs,
    acc: 0,
  };
}

function seedMobs() {
  mobs = [];
  if (prefs.mobs === false) return;
  mobs.push(spawnSingleMob("wisp"));
  mobs.push(spawnSingleMob("drone"));
  mobs.push(spawnSingleMob("mouse"));
  mobs.push(spawnSingleMob("frog"));
  mobs.push(spawnSingleMob("tengu"));
}

function stepSingleMob(m) {
  m.px = m.x; m.py = m.y; m.pz = m.z;
  const h = snake[0];
  if (m.type === "drone") {
    // Straight-line patrol bouncing cleanly off walls and obstacles
    let nx = m.x + m.dx, ny = m.y + m.dy, nz = m.z + m.dz;
    if (nx < 0 || nx >= N || nz < 0 || nz >= N || obstacles.has(cellKey(nx, ny, nz))) {
      m.dx = -m.dx; m.dy = -m.dy; m.dz = -m.dz;
      nx = clamp(m.x + m.dx, 0, N - 1);
      nz = clamp(m.z + m.dz, 0, N - 1);
    }
    if (!obstacles.has(cellKey(nx, ny, nz))) { m.x = nx; m.y = ny; m.z = nz; }
  } else if (m.type === "wisp") {
    // Lazy spirit float wandering inside the 3D arena
    const dirs = is3D()
      ? [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]]
      : [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];
    const pick = Math.random() < 0.55 ? [m.dx, m.dy, m.dz] : dirs[Math.floor(Math.random() * dirs.length)];
    let nx = m.x + pick[0], ny = m.y + pick[1], nz = m.z + pick[2];
    if (prefs.mode === "wrap") {
      nx = (nx + N) % N; ny = is3D() ? (ny + N) % N : 0; nz = (nz + N) % N;
    } else {
      if (nx < 0 || nx >= N || nz < 0 || nz >= N || (is3D() && (ny < 0 || ny >= N))) return;
    }
    if (!obstacles.has(cellKey(nx, ny, nz))) {
      m.dx = pick[0]; m.dy = pick[1]; m.dz = pick[2];
      m.x = nx; m.y = ny; m.z = nz;
    }
  } else if (m.type === "mouse") {
    // Golden Spirit Mouse flees away from the serpent head!
    const dirs = is3D()
      ? [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]]
      : [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];
    let best = null, bestD = -1;
    for (const d of dirs) {
      let nx = m.x + d[0], ny = m.y + d[1], nz = m.z + d[2];
      if (prefs.mode === "wrap") {
        nx = (nx + N) % N; ny = is3D() ? (ny + N) % N : 0; nz = (nz + N) % N;
      } else {
        if (nx < 0 || nx >= N || nz < 0 || nz >= N || (is3D() && (ny < 0 || ny >= N))) continue;
      }
      if (obstacles.has(cellKey(nx, ny, nz))) continue;
      const dist = h ? Math.abs(nx - h.x) + Math.abs(ny - h.y) + Math.abs(nz - h.z) : Math.random();
      const score = dist + Math.random() * 0.6;
      if (score > bestD) { bestD = score; best = { nx, ny, nz, d }; }
    }
    if (best) {
      m.x = best.nx; m.y = best.ny; m.z = best.nz;
      m.dx = best.d[0]; m.dy = best.d[1]; m.dz = best.d[2];
    }
  } else if (m.type === "frog") {
    // Lantern Frog hops 2 cells at a time rhythmically
    const dirs = is3D()
      ? [[2,0,0],[-2,0,0],[0,0,2],[0,0,-2],[0,2,0],[0,-2,0]]
      : [[2,0,0],[-2,0,0],[0,0,2],[0,0,-2]];
    const d = dirs[Math.floor(Math.random() * dirs.length)];
    let nx = m.x + d[0], ny = m.y + d[1], nz = m.z + d[2];
    if (prefs.mode === "wrap") {
      nx = (nx + N) % N; ny = is3D() ? (ny + N) % N : 0; nz = (nz + N) % N;
    } else {
      if (nx < 0 || nx >= N || nz < 0 || nz >= N || (is3D() && (ny < 0 || ny >= N))) return;
    }
    if (!obstacles.has(cellKey(nx, ny, nz))) {
      m.x = nx; m.y = ny; m.z = nz;
      m.dx = Math.sign(d[0]); m.dy = Math.sign(d[1]); m.dz = Math.sign(d[2]);
    }
  } else if (m.type === "tengu") {
    // Slow menacing Shadow Tengu gently stalks the serpent head
    const dirs = is3D()
      ? [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]]
      : [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];
    let best = null, bestD = 1e9;
    for (const d of dirs) {
      let nx = m.x + d[0], ny = m.y + d[1], nz = m.z + d[2];
      if (prefs.mode === "wrap") {
        nx = (nx + N) % N; ny = is3D() ? (ny + N) % N : 0; nz = (nz + N) % N;
      } else {
        if (nx < 0 || nx >= N || nz < 0 || nz >= N || (is3D() && (ny < 0 || ny >= N))) continue;
      }
      if (obstacles.has(cellKey(nx, ny, nz))) continue;
      const dist = h ? Math.abs(nx - h.x) + Math.abs(ny - h.y) + Math.abs(nz - h.z) : 0;
      const sc = dist + Math.random() * 0.4;
      if (sc < bestD) { bestD = sc; best = { nx, ny, nz, d }; }
    }
    if (best) {
      m.x = best.nx; m.y = best.ny; m.z = best.nz;
      m.dx = best.d[0]; m.dy = best.d[1]; m.dz = best.d[2];
    }
  }
}

function checkMobCollision(hx, hy, hz) {
  if (state !== "playing" || !mobs.length) return false;
  for (let i = mobs.length - 1; i >= 0; i--) {
    const m = mobs[i];
    if (m.x !== hx || m.y !== hy || m.z !== hz) continue;
    const wx = worldCoord(m.x), wy = is3D() ? worldCoord(m.y) : 0.15, wz = worldCoord(m.z);
    if (m.type === "mouse") {
      // Catching the Golden Spirit Mouse!
      const pts = Math.round(40 * combo * (dashing ? 1.5 : 1));
      score += pts;
      preyCaught++;
      if (preyCaught >= 3) unlockAch("prey-hunter", "Apex Hunter", 30);
      comboTimer = 5.2;
      eatPulse = 1;
      orbsEaten++;
      sfx.eat(Math.min(8, combo + 1), "fox");
      burst(wx, wy, wz, "#fde047", 24, 6);
      spawnFloater(wx, wy + 0.65, wz, `🐁 +${pts}`, "#fde047");
      showToast(`Spirit Mouse! +${pts}`);
      snake.push({ ...snake[snake.length - 1] });
      mobs[i] = spawnSingleMob("mouse");
      syncHUD();
      return false;
    }
    if (m.type === "frog") {
      // Catching the Lantern Frog grants +55 × combo AND brief Zen slow-mo!
      const pts = Math.round(55 * combo * (dashing ? 1.5 : 1));
      score += pts;
      preyCaught++;
      if (preyCaught >= 3) unlockAch("prey-hunter", "Apex Hunter", 30);
      slowTimer = Math.max(slowTimer, 3.2);
      comboTimer = 5.2;
      eatPulse = 1;
      orbsEaten++;
      sfx.eat(Math.min(8, combo + 1), "jade");
      burst(wx, wy, wz, "#4ade80", 26, 6.4);
      spawnFloater(wx, wy + 0.65, wz, `🐸 +${pts}`, "#4ade80");
      showToast(`Lantern Frog! +${pts} · Zen!`);
      snake.push({ ...snake[snake.length - 1] });
      mobs[i] = spawnSingleMob("frog");
      syncHUD();
      return false;
    }
    if ((m.type === "wisp" || m.type === "tengu") && dashing) {
      // Dash-banish hostile spirit mobs for bonus points!
      const pts = m.type === "tengu" ? 100 : 60;
      score += pts;
      unlockAch("spirit-slayer", "Spirit Slayer", 35);
      sfx.eat(6, "jade");
      burst(wx, wy, wz, m.type === "tengu" ? "#f43f5e" : "#818cf8", 30, 7.2);
      spawnFloater(wx, wy + 0.65, wz, `⚡ +${pts}`, m.type === "tengu" ? "#fda4af" : "#a5b4fc");
      showToast(`${m.type === "tengu" ? "Tengu" : "Wisp"} Banished! +${pts}`);
      mobs[i] = spawnSingleMob(m.type);
      syncHUD();
      return false;
    }
    if (shieldCount > 0 && invulnTimer <= 0) {
      shieldCount--;
      invulnTimer = 1.4;
      unlockAch("shield-save", "Nine Lives", 20);
      showToast("🛡 Shield Saved You!");
      burst(wx, wy, wz, "#a78bfa", 28, 7);
      tone(392, 0.22, "sine", 0.08, 659.25);
      mobs[i] = spawnSingleMob(m.type);
      syncHUD();
      return false;
    }
    if (invulnTimer <= 0) {
      endGame(m.type === "wisp" ? "Consumed by an Onibi Wisp" : m.type === "tengu" ? "Caught by a Shadow Tengu" : "Struck a Patrol Drone");
      return true;
    }
  }
  return false;
}


function initGame(forMenu = false) {
  N = prefs.mode === "terrace" ? 12 : prefs.size;
  buildObstacles();

  const mid = Math.floor(N / 2);
  const startY = is3D() ? mid : 0;
  snake = [
    { x: mid, y: startY, z: mid },
    { x: mid - 1, y: startY, z: mid },
    { x: mid - 2, y: startY, z: mid },
    { x: mid - 3, y: startY, z: mid },
  ];
  prevSnake = snake.map((s) => ({ ...s }));
  dir = { x: 1, y: 0, z: 0 };
  inputQueue = [];
  food = null;
  bonusFood = null;
  score = 0;
  orbsEaten = 0;
  preyCaught = 0;
  combo = 1;
  maxCombo = 1;
  comboTimer = 0;
  slowTimer = 0;
  shieldCount = 0;
  invulnTimer = 0;
  dashing = false;
  stepAccum = 0;
  stepDur = PACE_MS[prefs.pace] || 180;
  wrapFlash = 0;
  eatPulse = 0;
  beatBestThisRun = false;
  particles = [];
  floaters = [];

  spawnFood(false);
  seedMobs();
  if (forMenu) {
    state = "menu";
    resetCameraForMode();
  }
  syncHUD();
}

function startGame() {
  ensureAudio();
  initGame(false);
  state = "playing";
  els.startOv.hidden = true;
  els.pauseOv.hidden = true;
  els.overOv.hidden = true;
  resetCameraForMode();
  canvas.focus({ preventScroll: true });
  sfx.start();
  syncHUD();
}

function togglePause() {
  if (state === "playing") {
    state = "paused";
    const ps = $("#p-score"), pl = $("#p-len"), pc = $("#p-combo");
    if (ps) ps.textContent = String(score);
    if (pl) pl.textContent = String(snake.length);
    if (pc) pc.textContent = `×${combo}`;
    els.pauseOv.hidden = false;
    syncHUD();
  } else if (state === "paused") {
    state = "playing";
    els.pauseOv.hidden = true;
    canvas.focus({ preventScroll: true });
    lastTs = performance.now();
    syncHUD();
  }
}

function returnToMenu() {
  state = "menu";
  els.pauseOv.hidden = true;
  els.overOv.hidden = true;
  els.startOv.hidden = false;
  initGame(true);
}

function endGame(reason) {
  state = "over";
  sfx.over();
  cam.shake = REDUCED_MOTION ? 0 : 0.78;
  const h = snake[0];
  burst(worldCoord(h.x), worldCoord(is3D() ? h.y : 0), worldCoord(h.z), "#ef6351", 40, 8.2);

  if (score > (bests[prefs.mode] || 0)) {
    bests[prefs.mode] = score;
    writeJSON(LS_BEST, bests);
  }
  const earned = Math.max(2, Math.floor(score / 8));
  totalKoban += earned;
  writeJSON(LS_KOBAN, totalKoban);

  els.overReason.textContent = reason;
  const ovSp = $("#over-species");
  if (ovSp) {
    const curS = getSkin();
    const totalForSkin = skinStats[curS.id] || 0;
    ovSp.innerHTML = `<span class="skin-swatch" style="background:${curS.swatch};width:18px;height:12px;"></span><span>${curS.name}</span><span style="color:var(--muted);font-family:var(--font-mono);font-size:11px;">${totalForSkin} lifetime</span>`;
  }
  els.resScore.textContent = String(score);
  els.resBest.textContent = String(bests[prefs.mode] || 0);
  els.resLen.textContent = String(snake.length);
  els.resOrbs.textContent = String(orbsEaten);
  els.resCombo.textContent = `×${maxCombo}`;
  els.resKoban.textContent = `+${earned}`;
  els.overOv.hidden = false;
  syncHUD();
}

// ==================== CONTROLS ====================
function queueDir(vec) {
  if (!is3D() && vec.y !== 0) return;
  const last = inputQueue.length ? inputQueue[inputQueue.length - 1] : dir;
  if (vec.x === -last.x && vec.y === -last.y && vec.z === -last.z) return;
  if (vec.x === last.x && vec.y === last.y && vec.z === last.z) return;
  if (inputQueue.length < 2) inputQueue.push(vec);
}

function screenCardinalToWorld(card) {
  const fx = -Math.sin(cam.yaw);
  const fz = -Math.cos(cam.yaw);
  const rx = Math.cos(cam.yaw);
  const rz = -Math.sin(cam.yaw);

  let vx = 0, vz = 0;
  if (card === "north") { vx = fx; vz = fz; }
  else if (card === "south") { vx = -fx; vz = -fz; }
  else if (card === "east") { vx = rx; vz = rz; }
  else if (card === "west") { vx = -rx; vz = -rz; }

  if (Math.abs(vx) >= Math.abs(vz)) {
    return { x: vx >= 0 ? 1 : -1, y: 0, z: 0 };
  }
  return { x: 0, y: 0, z: vz >= 0 ? 1 : -1 };
}

function handleCommand(cmd) {
  if (state !== "playing") return;
  if (cmd === "up") queueDir({ x: 0, y: 1, z: 0 });
  else if (cmd === "down") queueDir({ x: 0, y: -1, z: 0 });
  else queueDir(screenCardinalToWorld(cmd));
}

function cycleCamera() {
  const idx = CAM_MODES.indexOf(camMode);
  camMode = CAM_MODES[(idx + 1) % CAM_MODES.length];
  if (camMode === "zen") {
    cam.targetPitch = 1.24;
    cam.targetDist = N * (prefs.mode === "terrace" ? 1.54 : 1.98);
  } else if (camMode === "orbit") {
    resetCameraForMode();
  }
  showToast(`Camera: ${CAM_LABELS[camMode]}`);
  syncHUD();
}

// ==================== DEMO AI ====================
function pickDemoDir() {
  const head = snake[0];
  const target = food || { x: Math.floor(N / 2), y: is3D() ? Math.floor(N / 2) : 0, z: Math.floor(N / 2) };
  const dirs = is3D()
    ? [
        { x: 1, y: 0, z: 0 }, { x: -1, y: 0, z: 0 },
        { x: 0, y: 0, z: 1 }, { x: 0, y: 0, z: -1 },
        { x: 0, y: 1, z: 0 }, { x: 0, y: -1, z: 0 },
      ]
    : [
        { x: 1, y: 0, z: 0 }, { x: -1, y: 0, z: 0 },
        { x: 0, y: 0, z: 1 }, { x: 0, y: 0, z: -1 },
      ];

  let best = dir;
  let bestScore = -1e9;
  for (const d of dirs) {
    if (d.x === -dir.x && d.y === -dir.y && d.z === -dir.z) continue;
    let nx = head.x + d.x;
    let ny = head.y + d.y;
    let nz = head.z + d.z;
    if (prefs.mode === "wrap") {
      nx = (nx + N) % N;
      ny = (ny + N) % N;
      nz = (nz + N) % N;
    } else {
      if (nx < 0 || nx >= N || nz < 0 || nz >= N || (is3D() && (ny < 0 || ny >= N))) continue;
    }
    if (obstacles.has(cellKey(nx, ny, nz))) continue;
    if (snake.slice(0, -1).some((s) => s.x === nx && s.y === ny && s.z === nz)) continue;

    const dist = Math.abs(target.x - nx) + Math.abs(target.y - ny) + Math.abs(target.z - nz);
    const sc = -dist + Math.random() * 0.25;
    if (sc > bestScore) { bestScore = sc; best = d; }
  }
  return best;
}

// ==================== SIMULATION STEP ====================
function stepSimulation() {
  prevSnake = snake.map((s) => ({ ...s }));

  if (state === "menu") {
    dir = pickDemoDir();
  } else if (inputQueue.length) {
    const next = inputQueue.shift();
    if (next.y !== 0 && next.y !== dir.y) sfx.vertical(next.y > 0);
    dir = next;
  }

  const head = snake[0];
  let nx = head.x + dir.x;
  let ny = head.y + dir.y;
  let nz = head.z + dir.z;
  let wrapped = false;

  if (prefs.mode === "wrap") {
    if (nx < 0 || nx >= N) { nx = (nx + N) % N; wrapped = true; }
    if (ny < 0 || ny >= N) { ny = (ny + N) % N; wrapped = true; }
    if (nz < 0 || nz >= N) { nz = (nz + N) % N; wrapped = true; }
    if (wrapped && state === "playing") {
      wrapFlash = 0.55;
      sfx.wrap();
      burst(worldCoord(nx), worldCoord(ny), worldCoord(nz), "#4ecdc4", 16, 4.2);
    }
  } else {
    if (nx < 0 || nx >= N || nz < 0 || nz >= N || (is3D() && (ny < 0 || ny >= N))) {
      if (state === "menu") { initGame(true); return; }
      if (shieldCount > 0 && invulnTimer <= 0) {
        shieldCount--;
        invulnTimer = 1.4;
        nx = (nx + N) % N;
        ny = is3D() ? (ny + N) % N : 0;
        nz = (nz + N) % N;
        unlockAch("shield-save", "Nine Lives", 20);
        showToast("🛡 Shield Saved You!");
        burst(worldCoord(nx), worldCoord(is3D() ? ny : 0), worldCoord(nz), "#a78bfa", 28, 7);
        tone(392, 0.22, "sine", 0.08, 659.25);
        syncHUD();
      } else {
        return endGame(is3D() ? "Struck the Shrine Wall" : "Fell off the Terrace");
      }
    }
  }

  if (obstacles.has(cellKey(nx, ny, nz))) {
    if (state === "menu") { initGame(true); return; }
    if (shieldCount > 0 && invulnTimer <= 0) {
      shieldCount--;
      invulnTimer = 1.4;
      unlockAch("shield-save", "Nine Lives", 20);
      showToast("🛡 Shield Saved You!");
      burst(worldCoord(nx), worldCoord(is3D() ? ny : 0), worldCoord(nz), "#a78bfa", 28, 7);
      tone(392, 0.22, "sine", 0.08, 659.25);
      syncHUD();
      return;
    }
    if (invulnTimer <= 0) return endGame("Hit a Torii Pillar");
  }

  const eatingMain = food && nx === food.x && ny === food.y && nz === food.z;
  const eatingBonus = bonusFood && nx === bonusFood.x && ny === bonusFood.y && nz === bonusFood.z;
  const checkLen = eatingMain || eatingBonus ? snake.length : snake.length - 1;
  for (let i = 0; i < checkLen; i++) {
    const s = snake[i];
    if (s.x === nx && s.y === ny && s.z === nz) {
      if (state === "menu") { initGame(true); return; }
      if (shieldCount > 0 && invulnTimer <= 0) {
        shieldCount--;
        invulnTimer = 1.4;
        unlockAch("shield-save", "Nine Lives", 20);
        showToast("🛡 Shield Saved You!");
        burst(worldCoord(nx), worldCoord(is3D() ? ny : 0), worldCoord(nz), "#a78bfa", 28, 7);
        tone(392, 0.22, "sine", 0.08, 659.25);
        syncHUD();
        break;
      }
      if (invulnTimer <= 0) return endGame("Crossed Your Own Tail");
    }
  }

  snake.unshift({ x: nx, y: ny, z: nz });
  if (eatingMain || eatingBonus) {
    const item = eatingBonus ? bonusFood : food;
    const wy = is3D() ? worldCoord(item.y) : 0;
    const wx = worldCoord(item.x);
    const wz = worldCoord(item.z);

    if (state === "playing") {
      orbsEaten++;
      skinStats[prefs.skin] = (skinStats[prefs.skin] || 0) + 1;
      writeJSON(LS_SKIN_STATS, skinStats);
      combo = comboTimer > 0 ? Math.min(8, combo + 1) : 1;
      maxCombo = Math.max(maxCombo, combo);
      comboTimer = 5.2;

      const base = item.type === "fox" ? 50 : item.type === "jade" ? 25 : item.type === "shield" ? 30 : 10;
      const dashMult = dashing ? 1.5 : 1;
      const pts = Math.round(base * combo * dashMult);
      score += pts;
      const sp = els.score.closest(".stat-pill");
      if (sp) { sp.classList.remove("pop"); void sp.offsetWidth; sp.classList.add("pop"); }
      eatPulse = 1;
      sfx.eat(combo, item.type === "shield" ? "jade" : item.type);

      const col = item.type === "jade" ? "#4ecdc4" : item.type === "fox" ? "#ef6351" : item.type === "shield" ? "#a78bfa" : "#f59e42";
      burst(wx, wy, wz, col, item.type === "fox" ? 32 : 22, 6.2);
      spawnFloater(wx, wy + 0.65, wz, combo > 1 ? `+${pts} ×${combo}` : `+${pts}`, col);

      if (item.type === "jade") {
        slowTimer = 6.5;
        showToast("Zen Glide · Slowed!");
      } else if (item.type === "fox") {
        showToast(`Fox Orb · +${pts}`);
      } else if (item.type === "shield") {
        shieldCount = Math.min(2, shieldCount + 1);
        showToast("🛡 Spirit Shield Ready!");
      }

      if (orbsEaten === 1) unlockAch("first-orb", "First Lantern", 15);
      if (combo >= 5) unlockAch("combo-5", "Chain Master", 25);
      if (snake.length >= 20) unlockAch("len-20", "Great Serpent", 30);
      if (score >= 500) unlockAch("score-500", "Shrine Legend", 50);

      if (score > (bests[prefs.mode] || 0)) {
        const hadBest = (bests[prefs.mode] || 0) > 0;
        bests[prefs.mode] = score;
        writeJSON(LS_BEST, bests);
        if (hadBest && !beatBestThisRun) {
          beatBestThisRun = true;
          showToast("★ New Personal Best!");
          burst(wx, wy + 0.4, wz, "#eab354", 26, 6.8);
          tone(587.33, 0.14, "triangle", 0.08);
          setTimeout(() => tone(880, 0.24, "sine", 0.07), 80);
        }
      }

      const baseMs = PACE_MS[prefs.pace] || 180;
      stepDur = Math.max(74, baseMs - Math.floor(orbsEaten / 3) * 6);
    }

    if (eatingBonus) {
      bonusFood = null;
    } else {
          spawnFood(false);
      if (state === "playing" && !bonusFood && orbsEaten % 4 === 0) {
        spawnFood(true);
      }
    }
    syncHUD();
  } else {
    snake.pop();
  }
  checkMobCollision(nx, ny, nz);
}

// ==================== 3D PROJECTION ====================
function getBasis() {
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const cx = cam.dist * cp * sy;
  const cyPos = cam.dist * sp;
  const cz = cam.dist * cp * cy;

  const fx = -cx, fy = -cyPos, fz = -cz;
  const fl = Math.hypot(fx, fy, fz) || 1;
  const fwd = { x: fx / fl, y: fy / fl, z: fz / fl };

  let rx = fwd.y * 0 - fwd.z * 1;
  let ry = fwd.z * 0 - fwd.x * 0;
  let rz = fwd.x * 1 - fwd.y * 0;
  const rl = Math.hypot(rx, ry, rz) || 1;
  const right = { x: rx / rl, y: ry / rl, z: rz / rl };

  const up = {
    x: right.y * fwd.z - right.z * fwd.y,
    y: right.z * fwd.x - right.x * fwd.z,
    z: right.x * fwd.y - right.y * fwd.x,
  };

  return { pos: { x: cx, y: cyPos, z: cz }, fwd, right, up };
}

function project(wx, wy, wz, basis, fov) {
  const dx = wx - basis.pos.x;
  const dy = wy - basis.pos.y;
  const dz = wz - basis.pos.z;
  const z = dx * basis.fwd.x + dy * basis.fwd.y + dz * basis.fwd.z;
  if (z <= 0.25) return null;
  const x = dx * basis.right.x + dy * basis.right.y + dz * basis.right.z;
  const y = dx * basis.up.x + dy * basis.up.y + dz * basis.up.z;
  const s = fov / z;
  const shakeX = cam.shake > 0 ? (Math.random() - 0.5) * cam.shake * 14 : 0;
  const shakeY = cam.shake > 0 ? (Math.random() - 0.5) * cam.shake * 14 : 0;
  return { x: width * 0.5 + x * s + shakeX, y: height * 0.5 - y * s + shakeY, z, s };
}

// ==================== PRIMITIVES ====================
function drawLine3D(a, b, basis, fov, stroke, lineWidth = 1, dash = null) {
  const p1 = project(a[0], a[1], a[2], basis, fov);
  const p2 = project(b[0], b[1], b[2], basis, fov);
  if (!p1 || !p2) return;
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.stroke();
  ctx.restore();
}

function drawQuad3D(pts, basis, fov, fill, stroke = null, lw = 1) {
  const proj = pts.map((p) => project(p[0], p[1], p[2], basis, fov));
  if (proj.some((p) => !p)) return;
  ctx.beginPath();
  ctx.moveTo(proj[0].x, proj[0].y);
  for (let i = 1; i < proj.length; i++) ctx.lineTo(proj[i].x, proj[i].y);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function drawBox3D(cx, cy, cz, rx, ry, rz, basis, fov, palette, stroke = null) {
  const v = [
    [cx - rx, cy - ry, cz - rz], [cx + rx, cy - ry, cz - rz],
    [cx + rx, cy - ry, cz + rz], [cx - rx, cy - ry, cz + rz],
    [cx - rx, cy + ry, cz - rz], [cx + rx, cy + ry, cz - rz],
    [cx + rx, cy + ry, cz + rz], [cx - rx, cy + ry, cz + rz],
  ];
  const faces = [
    { q: [v[0], v[1], v[5], v[4]], n: [0, 0, -1], c: palette.back || palette.side },
    { q: [v[1], v[2], v[6], v[5]], n: [1, 0, 0], c: palette.right || palette.side },
    { q: [v[2], v[3], v[7], v[6]], n: [0, 0, 1], c: palette.front || palette.side },
    { q: [v[3], v[0], v[4], v[7]], n: [-1, 0, 0], c: palette.left || palette.side },
    { q: [v[4], v[5], v[6], v[7]], n: [0, 1, 0], c: palette.top },
    { q: [v[3], v[2], v[1], v[0]], n: [0, -1, 0], c: palette.bottom || palette.side },
  ];
  for (const f of faces) {
    const fc = [(f.q[0][0] + f.q[2][0]) * 0.5, (f.q[0][1] + f.q[2][1]) * 0.5, (f.q[0][2] + f.q[2][2]) * 0.5];
    const dot = (basis.pos.x - fc[0]) * f.n[0] + (basis.pos.y - fc[1]) * f.n[1] + (basis.pos.z - fc[2]) * f.n[2];
    if (dot > 0) drawQuad3D(f.q, basis, fov, f.c, stroke, 0.7);
  }
}

function drawBloomGlow(px, py, r, color, alpha = 0.35) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const mid = color.replace(/[\d.]+\)$/, `${alpha})`);
  const g = ctx.createRadialGradient(px, py, r * 0.08, px, py, r);
  g.addColorStop(0, mid);
  g.addColorStop(0.42, color.replace(/[\d.]+\)$/, `${(alpha * 0.38).toFixed(3)})`));
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(px, py, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ==================== BACKDROP: SKY, MOON, STARS & MOUNTAINS ====================
function drawBackdrop(isLight) {
  const biome = getBiome();
  const skyStops = isLight ? biome.skyLight : biome.sky;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, skyStops[0]);
  sky.addColorStop(0.42, skyStops[1]);
  sky.addColorStop(0.76, skyStops[2]);
  sky.addColorStop(1, skyStops[3]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Subtle twinkling stars (dark mode)
  if (!isLight && biome.stars) {
    for (const st of stars) {
      const tw = 0.45 + 0.55 * Math.sin(clock * st.tw + st.ph);
      const sx = (((st.u - cam.yaw * 0.08) % 1) + 1) % 1 * width;
      const sy = st.v * height;
      ctx.fillStyle = st.warm
        ? `rgba(255, 224, 178, ${tw * 0.72})`
        : `rgba(220, 232, 255, ${tw * 0.65})`;
      ctx.beginPath();
      ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Parallax moon / sun / reef glow with halo
  const moonX = width * (0.74 - Math.sin(cam.yaw * 0.45) * 0.16);
  const moonY = height * (0.24 - (cam.pitch - 0.5) * 0.09);
  const moonR = clamp(Math.min(width, height) * 0.085, 36, 68);

  const halo = ctx.createRadialGradient(moonX, moonY, moonR * 0.6, moonX, moonY, moonR * 4.2);
  halo.addColorStop(0, biome.halo[0]);
  halo.addColorStop(0.4, biome.halo[1]);
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR * 4.2, 0, Math.PI * 2);
  ctx.fill();

  const disc = ctx.createRadialGradient(moonX - moonR * 0.2, moonY - moonR * 0.2, moonR * 0.1, moonX, moonY, moonR);
  disc.addColorStop(0, biome.disc[0]);
  disc.addColorStop(0.82, biome.disc[1]);
  disc.addColorStop(1, biome.disc[2]);
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
  ctx.fill();

  // Layered distant silhouettes with parallax
  const drawRidge = (baseY, amp, freq, shift, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, height);
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = t * width;
      const a = t * freq + cam.yaw * shift;
      const h = Math.sin(a) * amp + Math.sin(a * 2.3 + 1.4) * amp * 0.42 + Math.cos(a * 0.7) * amp * 0.3;
      ctx.lineTo(x, height * baseY - Math.abs(h));
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  };

  if (isLight) {
    drawRidge(0.86, 48, 5.2, 0.9, "rgba(186, 152, 134, 0.38)");
    drawRidge(0.92, 34, 6.8, 1.5, "rgba(148, 114, 102, 0.34)");
  } else {
    drawRidge(0.85, 58, 5.0, 0.85, biome.ridge1);
    drawRidge(0.92, 38, 6.5, 1.45, biome.ridge2);
  }
}

function drawMistClouds(basis, fov, isLight) {
  const biome = getBiome();
  ctx.save();
  for (const c of clouds) {
    const a = c.angle + clock * c.sp;
    const wx = Math.cos(a) * c.dist;
    const wz = Math.sin(a) * c.dist;
    const p = project(wx, c.y, wz, basis, fov);
    if (!p) continue;
    const rx = c.rx * p.s;
    const ry = c.ry * p.s;
    const g = ctx.createRadialGradient(p.x, p.y, rx * 0.1, p.x, p.y, rx);
    if (isLight) {
      g.addColorStop(0, "rgba(255, 248, 236, 0.35)");
      g.addColorStop(1, "rgba(255, 248, 236, 0)");
    } else {
      g.addColorStop(0, biome.mist);
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ==================== ARENA & ARCHITECTURE ====================
function drawTerraceIsland(basis, fov, isLight) {
  const biome = getBiome();
  const half = N / 2;
  const topY = -0.46;
  const rimY = -1.05;
  const rockY = -3.6;

  // Water/mist halo ring beneath the island
  const waterPulse = Math.sin(clock * 1.4) * 0.18;
  drawQuad3D(
    [[-half - 0.85, topY - 0.28, -half - 0.85], [half + 0.85, topY - 0.28, -half - 0.85],
     [half + 0.85, topY - 0.28, half + 0.85], [-half - 0.85, topY - 0.28, half + 0.85]],
    basis, fov,
    isLight ? "rgba(13, 148, 136, 0.24)" : biome.moat,
    isLight ? "rgba(13, 148, 136, 0.5)" : biome.moatEdge,
    1.2 + waterPulse * 0.4
  );

  // Floating island tapered rocky underbelly
  const rockC = isLight ? "#8d7c6b" : "#151626";
  const rockC2 = isLight ? "#736355" : "#0e101c";
  const apex = [0, rockY, 0];
  const underSides = [
    [[-half - 0.25, rimY, half + 0.25], [half + 0.25, rimY, half + 0.25], apex],
    [[half + 0.25, rimY, half + 0.25], [half + 0.25, rimY, -half - 0.25], apex],
    [[half + 0.25, rimY, -half - 0.25], [-half - 0.25, rimY, -half - 0.25], apex],
    [[-half - 0.25, rimY, -half - 0.25], [-half - 0.25, rimY, half + 0.25], apex],
  ];
  underSides.forEach((tri, idx) => {
    drawQuad3D([tri[0], tri[1], tri[2], tri[2]], basis, fov, idx % 2 === 0 ? rockC : rockC2);
  });

  // Stone platform slab bevel
  drawBox3D(0, (topY + rimY) * 0.5, 0, half + 0.35, (topY - rimY) * 0.5, half + 0.35, basis, fov, {
    top: isLight ? "#d6cbb6" : "#242a44",
    front: isLight ? "#b7a790" : "#1a1f36",
    right: isLight ? "#a6957f" : "#151a2e",
    left: isLight ? "#c2b39c" : "#1f243d",
    back: isLight ? "#9a8973" : "#121628",
  }, isLight ? "rgba(80,62,48,0.22)" : "rgba(255,215,160,0.14)");

  // Checkered stone tiles inside the terrace
  const tileA = isLight ? "#e6dcc8" : biome.tileA;
  const tileB = isLight ? "#d9ceb7" : biome.tileB;
  const tileEdge = isLight ? "rgba(92,74,56,0.14)" : "rgba(255,255,255,0.06)";
  for (let x = 0; x < N; x++) {
    for (let z = 0; z < N; z++) {
      const wx = worldCoord(x);
      const wz = worldCoord(z);
      const r = 0.49;
      drawQuad3D(
        [[wx - r, topY + 0.01, wz - r], [wx + r, topY + 0.01, wz - r],
         [wx + r, topY + 0.01, wz + r], [wx - r, topY + 0.01, wz + r]],
        basis, fov, (x + z) % 2 === 0 ? tileA : tileB, tileEdge, 0.7
      );
    }
  }

  // Moss patches
  for (const m of mossSeeds) {
    const p = project(worldCoord(m.x) + 0.16, topY + 0.02, worldCoord(m.z) - 0.12, basis, fov);
    if (!p) continue;
    ctx.fillStyle = isLight ? "rgba(92, 134, 82, 0.42)" : biome.moss;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, Math.max(1.5, m.size * p.s), Math.max(1, m.size * 0.55 * p.s), 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Vermilion perimeter railing trim
  const trimCol = isLight ? "rgba(194, 65, 12, 0.58)" : "rgba(245, 158, 66, 0.5)";
  const corners = [
    [-half, topY + 0.03, -half], [half, topY + 0.03, -half],
    [half, topY + 0.03, half], [-half, topY + 0.03, half],
  ];
  for (let i = 0; i < 4; i++) {
    drawLine3D(corners[i], corners[(i + 1) % 4], basis, fov, trimCol, 2);
  }
}

function drawShrineCube(basis, fov, isLight) {
  const biome = getBiome();
  const half = N / 2;
  const backX = basis.pos.x >= 0 ? -half : half;
  const backZ = basis.pos.z >= 0 ? -half : half;
  const floorY = basis.pos.y >= 0 ? -half : half;

  const isWrap = prefs.mode === "wrap";
  const frameCol = wrapFlash > 0
    ? "rgba(78, 205, 196, 0.92)"
    : (isLight ? "rgba(180, 74, 24, 0.65)" : biome.frame);

  // Translucent shoji / backlit sanctuary walls
  const floorFill = isLight ? "rgba(222, 210, 190, 0.5)" : biome.cubeFloor;
  const wallFill = isLight ? "rgba(248, 238, 220, 0.34)" : biome.cubeWall;
  const gridCol = isLight ? "rgba(92, 62, 42, 0.14)" : "rgba(245, 190, 120, 0.085)";
  const subCol = isLight ? "rgba(13, 148, 136, 0.16)" : "rgba(78, 205, 196, 0.1)";

  drawQuad3D([[-half, floorY, -half], [half, floorY, -half], [half, floorY, half], [-half, floorY, half]], basis, fov, floorFill);
  drawQuad3D([[backX, -half, -half], [backX, half, -half], [backX, half, half], [backX, -half, half]], basis, fov, wallFill);
  drawQuad3D([[-half, -half, backZ], [half, -half, backZ], [half, half, backZ], [-half, half, backZ]], basis, fov, wallFill);

  // Subtle floor alternating tiles
  for (let i = 0; i < N; i += 2) {
    for (let j = 0; j < N; j += 2) {
      const tx = -half + i, tz = -half + j;
      drawQuad3D(
        [[tx, floorY + 0.01, tz], [tx + 1, floorY + 0.01, tz],
         [tx + 1, floorY + 0.01, tz + 1], [tx, floorY + 0.01, tz + 1]],
        basis, fov, isLight ? "rgba(255,255,255,0.12)" : "rgba(78,205,196,0.035)"
      );
    }
  }

  // Grid lines on the 3 back faces
  for (let i = 1; i < N; i++) {
    const t = -half + i;
    const major = i === Math.floor(N / 2);
    const col = major ? subCol : gridCol;
    const lw = major ? 1.3 : 0.9;
    drawLine3D([t, floorY, -half], [t, floorY, half], basis, fov, col, lw);
    drawLine3D([-half, floorY, t], [half, floorY, t], basis, fov, col, lw);
    drawLine3D([backX, t, -half], [backX, t, half], basis, fov, col, lw);
    drawLine3D([backX, -half, t], [backX, half, t], basis, fov, col, lw);
    drawLine3D([t, -half, backZ], [t, half, backZ], basis, fov, col, lw);
    drawLine3D([-half, t, backZ], [half, t, backZ], basis, fov, col, lw);
  }

  // Portal diamond emblem on center of back walls in Wrap mode
  if (isWrap) {
    const pCol = isLight ? "rgba(13, 148, 136, 0.35)" : "rgba(78, 205, 196, 0.28)";
    const r = 1.4 + Math.sin(clock * 2.2) * 0.14;
    const floorD = [[0, floorY + 0.02, -r], [r, floorY + 0.02, 0], [0, floorY + 0.02, r], [-r, floorY + 0.02, 0]];
    const wallXD = [[backX, -r, 0], [backX, 0, r], [backX, r, 0], [backX, 0, -r]];
    const wallZD = [[-r, 0, backZ], [0, r, backZ], [r, 0, backZ], [0, -r, backZ]];
    for (const q of [floorD, wallXD, wallZD]) drawQuad3D(q, basis, fov, null, pCol, 1.4);
  }

  // Sculpted outer timber/brass frame edges
  const c = [
    [-half, -half, -half], [half, -half, -half], [half, half, -half], [-half, half, -half],
    [-half, -half, half], [half, -half, half], [half, half, half], [-half, half, half],
  ];
  const edges = [
    [0,1],[1,2],[2,3],[3,0],
    [4,5],[5,6],[6,7],[7,4],
    [0,4],[1,5],[2,6],[3,7],
  ];
  for (const [a, b] of edges) drawLine3D(c[a], c[b], basis, fov, frameCol, wrapFlash > 0 ? 3.2 : 2.1);

  // Brass corner lantern finial nodes
  for (const pt of c) {
    const p = project(pt[0], pt[1], pt[2], basis, fov);
    if (!p) continue;
    const r = Math.max(2.6, 0.19 * p.s);
    if (!isLight) drawBloomGlow(p.x, p.y, r * 3.4, wrapFlash > 0 ? "rgba(78,205,196,1)" : "rgba(245,158,66,1)", 0.25);
    ctx.fillStyle = wrapFlash > 0 ? "#81ecec" : "#f7c873";
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ==================== SCULPTED 3D PROPS ====================
function drawToriiGate(gate, basis, fov) {
  const x1 = worldCoord(gate.x1), z1 = worldCoord(gate.z1);
  const x2 = worldCoord(gate.x2), z2 = worldCoord(gate.z2);
  const cx = (x1 + x2) * 0.5, cz = (z1 + z2) * 0.5;
  const spanZ = Math.abs(z2 - z1) * 0.5;
  const baseY = -0.45;
  const topY = 2.05;

  const plinthPal = { top: "#3b3c4d", front: "#272838", right: "#1f202f", left: "#2f3042", back: "#191a26" };
  const vermilionPal = { top: "#f06d59", front: "#d64538", right: "#b03228", left: "#c43a2f", back: "#91261e" };
  const roofPal = { top: "#282633", front: "#1a1824", right: "#13121b", left: "#22202d", back: "#100f17" };

  // Basalt plinths & vermilion pillars
  for (const pz of [z1, z2]) {
    drawBox3D(x1, baseY + 0.14, pz, 0.34, 0.14, 0.34, basis, fov, plinthPal);
    drawBox3D(x1, baseY + 1.24, pz, 0.22, 1.0, 0.22, basis, fov, vermilionPal);
  }
  // Lower tie beam (nuki)
  drawBox3D(cx, baseY + 1.92, cz, 0.18, 0.12, spanZ + 0.52, basis, fov, vermilionPal);
  // Upper lintel (kasagi) + dark tiled roof cap
  drawBox3D(cx, topY + 0.08, cz, 0.26, 0.13, spanZ + 0.72, basis, fov, vermilionPal);
  drawBox3D(cx, topY + 0.22, cz, 0.34, 0.07, spanZ + 0.88, basis, fov, roofPal);
  // Gold central shrine plaque (gakuzuka)
  drawBox3D(cx, baseY + 2.22, cz, 0.14, 0.2, 0.18, basis, fov, {
    top: "#ffd166", front: "#1c1821", right: "#eab354", left: "#eab354", back: "#1c1821",
  }, "#ffd166");
}

function drawStoneLantern(wx, wz, basis, fov, isLight) {
  const baseY = -0.45;
  const stone = { top: "#c2bab0", front: "#8c857d", right: "#706962", left: "#9e968d", back: "#635d56" };
  drawBox3D(wx, baseY + 0.18, wz, 0.34, 0.18, 0.34, basis, fov, stone);
  drawBox3D(wx, baseY + 0.68, wz, 0.16, 0.34, 0.16, basis, fov, stone);
  // Glowing firebox
  const p = project(wx, baseY + 1.18, wz, basis, fov);
  if (p) {
    const r = Math.max(4, 0.22 * p.s);
    if (!isLight) drawBloomGlow(p.x, p.y, r * 4.5, "rgba(255,180,82,1)", 0.38);
    ctx.fillStyle = "#ffe59e";
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  drawBox3D(wx, baseY + 1.48, wz, 0.42, 0.12, 0.42, basis, fov, {
    top: "#57524c", front: "#3d3935", right: "#2f2c29", left: "#4a4540", back: "#292623",
  });
}

function drawFloatingLantern(fl, basis, fov, isLight) {
  const a = fl.angle + clock * 0.08;
  const wx = Math.cos(a) * fl.dist;
  const wz = Math.sin(a) * fl.dist;
  const wy = fl.y + Math.sin(clock * fl.sp + fl.ph) * 0.65;
  const p = project(wx, wy, wz, basis, fov);
  if (!p) return;
  const r = Math.max(2.8, 0.32 * p.s);
  if (!isLight) drawBloomGlow(p.x, p.y, r * 4.2, "rgba(245,158,66,1)", 0.26);
  ctx.fillStyle = isLight ? "#e87a38" : "#ffb35c";
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, r * 0.85, r * 1.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff4d6";
  ctx.beginPath();
  ctx.arc(p.x, p.y, r * 0.4, 0, Math.PI * 2);
  ctx.fill();
}

// ==================== AXIS GUIDES ====================
function drawAxisGuides(wx, wy, wz, color, basis, fov, isFood = false) {
  if (!is3D()) return;
  const half = N / 2;
  const backX = basis.pos.x >= 0 ? -half : half;
  const backZ = basis.pos.z >= 0 ? -half : half;
  const floorY = basis.pos.y >= 0 ? -half : half;

  const targets = [
    [wx, floorY, wz],
    [backX, wy, wz],
    [wx, wy, backZ],
  ];
  for (const t of targets) {
    drawLine3D([wx, wy, wz], t, basis, fov, color, isFood ? 1.25 : 0.95, [4, 5]);
    const p = project(t[0], t[1], t[2], basis, fov);
    if (p) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = isFood ? 1.9 : 1.2;
      const rr = Math.max(2.5, (isFood ? 0.34 + Math.sin(clock * 5) * 0.05 : 0.22) * p.s);
      ctx.beginPath();
      ctx.arc(p.x, p.y, rr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

// ==================== SERPENT & ORBS ====================
function drawShadedSphere(px, py, radius, baseHex, hiHex, darkHex = "#120f1c") {
  const grad = ctx.createRadialGradient(
    px - radius * 0.32, py - radius * 0.35, radius * 0.1,
    px, py, radius
  );
  grad.addColorStop(0, hiHex);
  grad.addColorStop(0.55, baseHex);
  grad.addColorStop(1, darkHex);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(px, py, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawDragonHead(p, wx, wy, wz, radPx, basis, fov, isLight, skin) {
  const h = skin.head;
  if (!isLight) {
    const auraBoost = combo >= 3 ? 0.52 + Math.sin(clock * 10) * 0.1 : 0.32;
    drawBloomGlow(p.x, p.y, radPx * (combo >= 3 ? 3.8 : 2.9), skin.glow, auraBoost);
  }
  if (shieldCount > 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(196, 181, 253, ${0.65 + Math.sin(clock * 8) * 0.22})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radPx * 1.48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const sx = dir.z !== 0 ? 0.3 : 0;
  const sz = dir.x !== 0 ? 0.3 : 0;

  // False Water Cobra flared neck hood behind the head
  if (h.hood) {
    const hoodP = project(wx - dir.x * 0.32, wy, wz - dir.z * 0.32, basis, fov);
    if (hoodP) {
      ctx.save();
      ctx.fillStyle = h.dark;
      ctx.beginPath();
      ctx.ellipse(hoodP.x, hoodP.y, radPx * 1.48, radPx * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = h.base;
      ctx.beginPath();
      ctx.ellipse(hoodP.x, hoodP.y, radPx * 1.24, radPx * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Swept-back kitsune ears (Kitsune skin only)
  if (h.ears) {
    const earTips = [
      [wx - dir.x * 0.35 + sx, wy + 0.56, wz - dir.z * 0.35 + sz],
      [wx - dir.x * 0.35 - sx, wy + 0.56, wz - dir.z * 0.35 - sz],
    ];
    for (const tip of earTips) {
      const tp = project(tip[0], tip[1], tip[2], basis, fov);
      if (!tp) continue;
      ctx.fillStyle = "#3ebbb2";
      ctx.beginPath();
      ctx.moveTo(tp.x, tp.y);
      ctx.lineTo(p.x - radPx * 0.32, p.y - radPx * 0.18);
      ctx.lineTo(p.x + radPx * 0.32, p.y - radPx * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ef6351";
      ctx.beginPath();
      ctx.moveTo(lerp(p.x, tp.x, 0.78), lerp(p.y, tp.y, 0.78));
      ctx.lineTo(p.x - radPx * 0.14, p.y - radPx * 0.22);
      ctx.lineTo(p.x + radPx * 0.14, p.y - radPx * 0.22);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Broad triangular viper jaw ridges for Blue Insularis
  if (h.viper) {
    const jl = project(wx - dir.x * 0.16 + sx * 1.35, wy - 0.04, wz - dir.z * 0.16 + sz * 1.35, basis, fov);
    const jr = project(wx - dir.x * 0.16 - sx * 1.35, wy - 0.04, wz - dir.z * 0.16 - sz * 1.35, basis, fov);
    if (jl) drawShadedSphere(jl.x, jl.y, radPx * 0.62, h.base, h.hi, h.dark);
    if (jr) drawShadedSphere(jr.x, jr.y, radPx * 0.62, h.base, h.hi, h.dark);
  }

  // Sculpted head sphere
  drawShadedSphere(p.x, p.y, radPx, h.base, h.hi, h.dark);

  // Forward snout bridge
  const sn = project(wx + dir.x * 0.34, wy + dir.y * 0.26 - (h.shovel ? -0.04 : 0.03), wz + dir.z * 0.34, basis, fov);
  if (sn) {
    drawShadedSphere(sn.x, sn.y, radPx * (h.shovel ? 0.64 : 0.58), h.snout, h.hi, h.dark);
  }

  // Western Hognose upturned shovel tip
  if (h.shovel) {
    const sh = project(wx + dir.x * 0.52, wy + dir.y * 0.2 + 0.14, wz + dir.z * 0.52, basis, fov);
    if (sh) {
      ctx.fillStyle = h.hi;
      ctx.beginPath();
      ctx.moveTo(sh.x, sh.y - radPx * 0.28);
      ctx.lineTo(sh.x + radPx * 0.26, sh.y + radPx * 0.12);
      ctx.lineTo(sh.x - radPx * 0.26, sh.y + radPx * 0.12);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Gaboon Viper twin nose horns
  if (h.horns) {
    for (const sign of [-1, 1]) {
      const base = project(wx + dir.x * 0.42 + sx * 0.28 * sign, wy + 0.08, wz + dir.z * 0.42 + sz * 0.28 * sign, basis, fov);
      const tip = project(wx + dir.x * 0.52 + sx * 0.38 * sign, wy + 0.34, wz + dir.z * 0.52 + sz * 0.38 * sign, basis, fov);
      if (base && tip) {
        ctx.strokeStyle = h.hi;
        ctx.lineWidth = Math.max(2, radPx * 0.14);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(base.x, base.y);
        ctx.lineTo(tip.x, tip.y);
        ctx.stroke();
      }
    }
  }

  // Black Mamba subtle sleek coffin-shaped crown ridge
  if (h.coffin) {
    const cTop = project(wx - dir.x * 0.12, wy + 0.28, wz - dir.z * 0.12, basis, fov);
    const cFront = project(wx + dir.x * 0.42, wy + 0.16, wz + dir.z * 0.42, basis, fov);
    if (cTop && cFront) {
      ctx.strokeStyle = "rgba(203, 213, 225, 0.45)";
      ctx.lineWidth = Math.max(1.8, radPx * 0.14);
      ctx.beginPath();
      ctx.moveTo(cTop.x, cTop.y);
      ctx.lineTo(cFront.x, cFront.y);
      ctx.stroke();
    }
  }

  // Periodic forked tongue flick (subtle & lifelike)
  const flickWave = Math.sin(clock * 2.1);
  if (flickWave > 0.86) {
    const ext = (flickWave - 0.86) / 0.14;
    const tLen = 0.55 + ext * 0.42;
    const t0 = project(wx + dir.x * 0.45, wy + dir.y * 0.25 - 0.04, wz + dir.z * 0.45, basis, fov);
    const t1 = project(wx + dir.x * (0.45 + tLen * 0.7), wy + dir.y * 0.25 - 0.04 + Math.sin(clock * 32) * 0.05, wz + dir.z * (0.45 + tLen * 0.7), basis, fov);
    const f1 = project(wx + dir.x * (0.45 + tLen) + sx * 0.32, wy + dir.y * 0.25 - 0.06, wz + dir.z * (0.45 + tLen) + sz * 0.32, basis, fov);
    const f2 = project(wx + dir.x * (0.45 + tLen) - sx * 0.32, wy + dir.y * 0.25 - 0.06, wz + dir.z * (0.45 + tLen) - sz * 0.32, basis, fov);
    if (t0 && t1 && f1 && f2) {
      ctx.save();
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = Math.max(1.4, radPx * 0.09);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(t0.x, t0.y);
      ctx.lineTo(t1.x, t1.y);
      ctx.moveTo(t1.x, t1.y);
      ctx.lineTo(f1.x, f1.y);
      ctx.moveTo(t1.x, t1.y);
      ctx.lineTo(f2.x, f2.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Dark sleek cheek/eye stripe (Parrot Snake & False Water Cobra)
  if (h.stripe) {
    ctx.save();
    ctx.strokeStyle = "rgba(10, 12, 14, 0.85)";
    ctx.lineWidth = Math.max(2, radPx * 0.2);
    ctx.lineCap = "round";
    for (const sign of [-1, 1]) {
      const a = project(wx + dir.x * 0.38 + sx * 0.72 * sign, wy + 0.05, wz + dir.z * 0.38 + sz * 0.72 * sign, basis, fov);
      const b = project(wx - dir.x * 0.28 + sx * 0.85 * sign, wy + 0.02, wz - dir.z * 0.28 + sz * 0.85 * sign, basis, fov);
      if (a && b) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Flowing spirit whiskers (Kitsune skin only)
  if (h.whiskers) {
    const wBack = [wx - dir.x * 0.45, wy + Math.sin(clock * 7) * 0.06, wz - dir.z * 0.45];
    for (const sign of [-1, 1]) {
      const ws = project(wx + sx * 0.85 * sign, wy - 0.02, wz + sz * 0.85 * sign, basis, fov);
      const we = project(wBack[0] + sx * 1.9 * sign, wBack[1] + 0.08, wBack[2] + sz * 1.9 * sign, basis, fov);
      if (ws && we) {
        ctx.strokeStyle = "rgba(255, 240, 200, 0.7)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(ws.x, ws.y);
        ctx.lineTo(we.x, we.y);
        ctx.stroke();
      }
    }
  }

  // Eyes (round or vertical viper slit for Blue Insularis)
  const eyeOffX = dir.z !== 0 ? 0.18 : 0;
  const eyeOffZ = dir.x !== 0 ? 0.18 : 0;
  for (const sign of [-1, 1]) {
    const e = project(
      wx + dir.x * 0.36 + eyeOffX * sign,
      wy + dir.y * 0.28 + 0.1,
      wz + dir.z * 0.36 + eyeOffZ * sign,
      basis, fov
    );
    if (!e) continue;
    const er = Math.max(1.9, (h.bigEyes ? 0.145 : 0.1) * p.s);
    if (h.slit) {
      ctx.fillStyle = h.eye;
      ctx.beginPath();
      ctx.arc(e.x, e.y, er, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#090b10";
      ctx.beginPath();
      ctx.ellipse(e.x, e.y, er * 0.26, er * 0.86, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "#0b0e18";
      ctx.beginPath();
      ctx.arc(e.x, e.y, er, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = h.eye;
      ctx.beginPath();
      ctx.arc(e.x, e.y, er * 0.56, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawLanternOrb(orb, p, rPx, isLight) {
  if (orb.type === "amber") {
    if (!isLight) drawBloomGlow(p.x, p.y, rPx * 3.8, "rgba(245,158,66,1)", 0.44);
    // Paper lantern body
    drawShadedSphere(p.x, p.y, rPx, "#f59e42", "#fff3cc", "#6b260c");
    // Top & bottom lacquer caps
    ctx.fillStyle = "#2b1c18";
    ctx.fillRect(p.x - rPx * 0.42, p.y - rPx * 1.05, rPx * 0.84, rPx * 0.22);
    ctx.fillRect(p.x - rPx * 0.36, p.y + rPx * 0.84, rPx * 0.72, rPx * 0.2);
    // Subtle lantern ribs
    ctx.strokeStyle = "rgba(120, 42, 12, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rPx * 0.96, rPx * 0.36, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Orbiting spark
    const ox = p.x + Math.cos(clock * 4.5) * rPx * 1.45;
    const oy = p.y + Math.sin(clock * 4.5) * rPx * 0.55;
    ctx.fillStyle = "#fff1c2";
    ctx.beginPath();
    ctx.arc(ox, oy, Math.max(1.8, rPx * 0.22), 0, Math.PI * 2);
    ctx.fill();
  } else if (orb.type === "jade") {
    if (!isLight) drawBloomGlow(p.x, p.y, rPx * 4.2, "rgba(78,205,196,1)", 0.46);
    // Faceted spirit diamond
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.sin(clock * 3) * 0.2);
    ctx.fillStyle = "#4ecdc4";
    ctx.beginPath();
    ctx.moveTo(0, -rPx * 1.25);
    ctx.lineTo(rPx * 0.92, 0);
    ctx.lineTo(0, rPx * 1.25);
    ctx.lineTo(-rPx * 0.92, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#e0fffa";
    ctx.beginPath();
    ctx.moveTo(0, -rPx * 1.25);
    ctx.lineTo(rPx * 0.42, 0);
    ctx.lineTo(0, rPx * 0.25);
    ctx.lineTo(-rPx * 0.42, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (orb.type === "shield") {
    if (!isLight) drawBloomGlow(p.x, p.y, rPx * 4.2, "rgba(167,139,250,1)", 0.48);
    drawShadedSphere(p.x, p.y, rPx, "#8b5cf6", "#ede9fe", "#2e1065");
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(p.x, p.y, rPx * 1.38, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    if (!isLight) drawBloomGlow(p.x, p.y, rPx * 4.4, "rgba(239,99,81,1)", 0.5);
    drawShadedSphere(p.x, p.y, rPx * 1.05, "#ef6351", "#fff0e8", "#5c1414");
    ctx.strokeStyle = "rgba(255, 224, 178, 0.75)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rPx * 1.6, rPx * 0.65, clock * 1.5, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Bonus countdown ring
  if (orb.maxTtl > 0) {
    const frac = clamp(orb.ttl / orb.maxTtl, 0, 1);
    ctx.save();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, rPx * 1.65, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
    ctx.stroke();
    ctx.restore();
  }
}

// ==================== MAIN RENDER ====================
function render() {
  const isLight = document.documentElement.dataset.theme === "light";
  drawBackdrop(isLight);

  const basis = getBasis();
  const fov = Math.min(width, height) * 0.94;

  drawMistClouds(basis, fov, isLight);

  // Outer floating shrine lanterns behind the arena
  for (const fl of outerLanterns) drawFloatingLantern(fl, basis, fov, isLight);

  // Ambient biome particles (petals / leaves / dust / bubbles)
  const biomeNow = getBiome();
  for (const a of ambient) {
    const wy = a.y + Math.sin(clock * a.speed + a.phase) * 1.1;
    const p = project(a.x, wy, a.z, basis, fov);
    if (!p) continue;
    if (a.kind === "petal") {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(a.rot + clock * a.rotSp);
      ctx.fillStyle = isLight ? "rgba(232, 118, 128, 0.45)" : biomeNow.petal;
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.max(1.8, a.r * p.s * 1.45), Math.max(1, a.r * p.s * 0.65), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = isLight ? "rgba(217, 119, 6, 0.25)" : biomeNow.ember;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1.1, a.r * p.s * 0.72), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Arena architecture
  if (is3D()) drawShrineCube(basis, fov, isLight);
  else drawTerraceIsland(basis, fov, isLight);

  const alpha = state === "paused" ? 1 : clamp(stepAccum / stepDur, 0, 1);

  // Interpolated head position
  const hCur = snake[0];
  const hPrev = prevSnake[0] || hCur;
  const hx = Math.abs(hCur.x - hPrev.x) > 1 ? hCur.x : lerp(hPrev.x, hCur.x, alpha);
  const hy = Math.abs(hCur.y - hPrev.y) > 1 ? hCur.y : lerp(hPrev.y, hCur.y, alpha);
  const hz = Math.abs(hCur.z - hPrev.z) > 1 ? hCur.z : lerp(hPrev.z, hCur.z, alpha);

  // Spatial axis guides (3D modes) + pulsing alignment lock-on beam
  if (is3D() && prefs.guides !== false) {
    drawAxisGuides(worldCoord(hx), worldCoord(hy), worldCoord(hz), isLight ? "rgba(13,148,136,0.48)" : "rgba(78,205,196,0.4)", basis, fov, false);
    if (food) {
      drawAxisGuides(worldCoord(food.x), worldCoord(food.y), worldCoord(food.z), isLight ? "rgba(217,107,39,0.62)" : "rgba(245,158,66,0.58)", basis, fov, true);
      const matches = (hCur.x === food.x ? 1 : 0) + (hCur.y === food.y ? 1 : 0) + (hCur.z === food.z ? 1 : 0);
      if (matches >= 2) {
        drawLine3D(
          [worldCoord(hx), worldCoord(hy), worldCoord(hz)],
          [worldCoord(food.x), worldCoord(food.y), worldCoord(food.z)],
          basis, fov,
          `rgba(255, 224, 130, ${0.42 + Math.sin(clock * 12) * 0.26})`,
          2.2,
          [6, 5]
        );
      }
    }
    if (bonusFood) {
      const bc = bonusFood.type === "jade" ? "rgba(78,205,196,0.62)" : "rgba(239,99,81,0.62)";
      drawAxisGuides(worldCoord(bonusFood.x), worldCoord(bonusFood.y), worldCoord(bonusFood.z), bc, basis, fov, true);
    }
    // Portal wrap-exit preview ring when approaching a boundary in Cube Wrap
    if (prefs.mode === "wrap" && state === "playing") {
      const ex = hCur.x + dir.x, ey = hCur.y + dir.y, ez = hCur.z + dir.z;
      if (ex < 0 || ex >= N || ey < 0 || ey >= N || ez < 0 || ez >= N) {
        const wx = worldCoord((ex + N) % N);
        const wy = worldCoord((ey + N) % N);
        const wz = worldCoord((ez + N) % N);
        const ep = project(wx, wy, wz, basis, fov);
        if (ep) {
          ctx.save();
          ctx.strokeStyle = "rgba(78, 205, 196, 0.85)";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(ep.x, ep.y, Math.max(5, 0.42 * ep.s), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  const drawList = [];

  // Terrace Torii gates & corner lanterns
  for (const g of toriiGates) {
    const p = project(worldCoord((g.x1 + g.x2) * 0.5), 0.7, worldCoord((g.z1 + g.z2) * 0.5), basis, fov);
    if (p) drawList.push({ z: p.z, draw: () => drawToriiGate(g, basis, fov) });
  }
  for (const cl of cornerLanterns) {
    const p = project(cl.wx, 0.3, cl.wz, basis, fov);
    if (p) drawList.push({ z: p.z, draw: () => drawStoneLantern(cl.wx, cl.wz, basis, fov, isLight) });
  }

  // Compute interpolated 3D spine positions for continuous dragon-serpent connectors
  const segPts = snake.map((cur, i) => {
    const prv = prevSnake[i] || cur;
    const wrapped = Math.abs(cur.x - prv.x) > 1 || Math.abs(cur.y - prv.y) > 1 || Math.abs(cur.z - prv.z) > 1;
    const gx = wrapped ? cur.x : lerp(prv.x, cur.x, alpha);
    const gy = wrapped ? cur.y : lerp(prv.y, cur.y, alpha);
    const gz = wrapped ? cur.z : lerp(prv.z, cur.z, alpha);
    return { wx: worldCoord(gx), wy: is3D() ? worldCoord(gy) : 0.1, wz: worldCoord(gz) };
  });

  const skin = getSkin();

  // Continuous tapered spine bridges between adjacent segments
  for (let i = 0; i < segPts.length - 1; i++) {
    const a = segPts[i], b = segPts[i + 1];
    if (Math.hypot(a.wx - b.wx, a.wy - b.wy, a.wz - b.wz) > 1.8) continue; // skip portal wrap gap
    const pa = project(a.wx, a.wy, a.wz, basis, fov);
    const pb = project(b.wx, b.wy, b.wz, basis, fov);
    if (!pa || !pb) continue;
    const midZ = (pa.z + pb.z) * 0.5 + 0.08;
    const t = i / Math.max(1, segPts.length - 1);
    const lw = Math.max(4, lerp(0.72, 0.34, t) * ((pa.s + pb.s) * 0.5));
    const sc = skin.seg(i);
    drawList.push({
      z: midZ,
      draw: () => {
        ctx.save();
        ctx.strokeStyle = sc.bridge;
        ctx.lineWidth = lw;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
        // Dorsal ridge highlight stripe
        ctx.strokeStyle = sc.ridge;
        ctx.lineWidth = Math.max(1.5, lw * 0.24);
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y - lw * 0.12);
        ctx.lineTo(pb.x, pb.y - lw * 0.12);
        ctx.stroke();
        ctx.restore();
      },
    });
  }

  // Individual sculpted dragon-serpent beads + tail foxfire
  for (let i = segPts.length - 1; i >= 0; i--) {
    const pt = segPts[i];
    const p = project(pt.wx, pt.wy, pt.wz, basis, fov);
    if (!p) continue;
    const t = i / Math.max(1, segPts.length - 1);
    const isHead = i === 0;
    const isTail = i === segPts.length - 1;
    const pulse = eatPulse > 0 ? Math.max(0, 1 - Math.abs(i - (1 - eatPulse) * 6) * 0.45) * 0.11 : 0;
    const radPx = Math.max(3.2, ((isHead ? 0.46 : lerp(0.4, 0.22, t)) + pulse) * p.s);

    // Contact shadow on terrace stone
    if (!is3D()) {
      const sp = project(pt.wx, -0.43, pt.wz, basis, fov);
      if (sp) {
        drawList.push({
          z: sp.z + 120,
          draw: () => {
            ctx.fillStyle = "rgba(8, 8, 16, 0.34)";
            ctx.beginPath();
            ctx.ellipse(sp.x, sp.y, radPx * 0.95, radPx * 0.46, 0, 0, Math.PI * 2);
            ctx.fill();
          },
        });
      }
    }

    const sc = skin.seg(i);
    drawList.push({
      z: p.z,
      draw: () => {
        if (isHead) {
          drawDragonHead(p, pt.wx, pt.wy, pt.wz, radPx, basis, fov, isLight, skin);
        } else {
          if (!isLight && (i < 4 || isTail)) {
            drawBloomGlow(p.x, p.y, radPx * (isTail ? 3.2 : 2.1), isTail ? skin.tailGlow : skin.bodyGlow, isTail ? 0.3 : 0.15);
          }
          if (isTail) {
            drawShadedSphere(p.x, p.y, radPx, skin.tail.base, skin.tail.hi, skin.tail.dark);
            if (skin.tail.rattle) {
              const vib = Math.sin(clock * 46) * radPx * 0.14;
              for (let k = 1; k <= 3; k++) {
                ctx.fillStyle = k % 2 === 0 ? "#f5ebd8" : "#bfa989";
                ctx.beginPath();
                ctx.ellipse(p.x + vib, p.y - radPx * (0.45 * k), radPx * (0.58 - k * 0.08), radPx * 0.24, 0, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
          else drawShadedSphere(p.x, p.y, radPx, sc.base, sc.hi, sc.dark);
        }
      },
    });
  }

  // 3D Shrine Mobs (Onibi Wisp, Patrol Drone, Golden Spirit Mouse)
  for (const m of mobs) {
    const t = clamp(m.acc / m.stepMs, 0, 1);
    const wrapped = Math.abs(m.x - m.px) > 1 || Math.abs(m.y - m.py) > 1 || Math.abs(m.z - m.pz) > 1;
    const gx = wrapped ? m.x : lerp(m.px, m.x, t);
    const gy = wrapped ? m.y : lerp(m.py, m.y, t);
    const gz = wrapped ? m.z : lerp(m.pz, m.z, t);
    const wx = worldCoord(gx);
    const bob = Math.sin(clock * (m.type === "mouse" ? 10 : 5) + m.x) * (m.type === "wisp" ? 0.18 : 0.06);
    const wy = (is3D() ? worldCoord(gy) : 0.24) + bob;
    const wz = worldCoord(gz);
    const p = project(wx, wy, wz, basis, fov);
    if (!p) continue;
    const rPx = Math.max(5, 0.36 * p.s);

    drawList.push({
      z: p.z,
      draw: () => {
        // Proximity danger ring for hostile mobs within 2 cells of the head
        const isHostile = m.type === "wisp" || m.type === "drone" || m.type === "tengu";
        if (isHostile && state === "playing" && snake.length) {
          const d = Math.abs(m.x - snake[0].x) + Math.abs(m.y - snake[0].y) + Math.abs(m.z - snake[0].z);
          if (d <= 2) {
            ctx.save();
            ctx.strokeStyle = `rgba(244, 63, 94, ${0.5 + Math.sin(clock * 14) * 0.3})`;
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.arc(p.x, p.y, rPx * 1.65, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }
        if (m.type === "wisp") {
          if (!isLight) drawBloomGlow(p.x, p.y, rPx * 3.8, "rgba(129,140,248,1)", 0.44);
          // Ghostly flame silhouette
          ctx.save();
          ctx.fillStyle = "#6366f1";
          ctx.beginPath();
          ctx.arc(p.x, p.y, rPx * 0.92, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#c7d2fe";
          ctx.beginPath();
          ctx.moveTo(p.x - rPx * 0.52, p.y - rPx * 0.1);
          ctx.lineTo(p.x, p.y - rPx * 1.45);
          ctx.lineTo(p.x + rPx * 0.52, p.y - rPx * 0.1);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#0b0e18";
          ctx.beginPath();
          ctx.arc(p.x - rPx * 0.28, p.y, rPx * 0.16, 0, Math.PI * 2);
          ctx.arc(p.x + rPx * 0.28, p.y, rPx * 0.16, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (m.type === "drone") {
          if (!isLight) drawBloomGlow(p.x, p.y, rPx * 3.1, "rgba(239,68,68,1)", 0.32);
          // Armored stone patrol drone with glowing red eye
          drawShadedSphere(p.x, p.y, rPx * 1.05, "#475569", "#94a3b8", "#0f172a");
          ctx.strokeStyle = "#eab354";
          ctx.lineWidth = Math.max(1.5, rPx * 0.16);
          ctx.beginPath();
          ctx.arc(p.x, p.y, rPx * 0.98, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.arc(p.x, p.y, rPx * 0.34, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fecaca";
          ctx.beginPath();
          ctx.arc(p.x - rPx * 0.1, p.y - rPx * 0.1, rPx * 0.12, 0, Math.PI * 2);
          ctx.fill();
        } else if (m.type === "frog") {
          // Lantern Frog (prey mob!)
          if (!isLight) drawBloomGlow(p.x, p.y, rPx * 3.1, "rgba(74,222,128,1)", 0.36);
          ctx.fillStyle = "#22c55e";
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, rPx * 1.02, rPx * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
          // Bulbous golden frog eyes
          ctx.fillStyle = "#fef08a";
          ctx.beginPath();
          ctx.arc(p.x - rPx * 0.44, p.y - rPx * 0.56, rPx * 0.32, 0, Math.PI * 2);
          ctx.arc(p.x + rPx * 0.44, p.y - rPx * 0.56, rPx * 0.32, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#0b0e18";
          ctx.beginPath();
          ctx.arc(p.x - rPx * 0.44, p.y - rPx * 0.56, rPx * 0.15, 0, Math.PI * 2);
          ctx.arc(p.x + rPx * 0.44, p.y - rPx * 0.56, rPx * 0.15, 0, Math.PI * 2);
          ctx.fill();
        } else if (m.type === "tengu") {
          // Shadow Tengu Hunter Orb (obsidian + crimson mask)
          if (!isLight) drawBloomGlow(p.x, p.y, rPx * 4.0, "rgba(225,29,72,1)", 0.44);
          drawShadedSphere(p.x, p.y, rPx * 1.12, "#1f1218", "#581c3c", "#080305");
          ctx.strokeStyle = "#f43f5e";
          ctx.lineWidth = Math.max(1.8, rPx * 0.16);
          ctx.beginPath();
          ctx.arc(p.x, p.y, rPx * 1.05, 0, Math.PI * 2);
          ctx.stroke();
          // Glowing angry slanted eyes
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.moveTo(p.x - rPx * 0.52, p.y - rPx * 0.2);
          ctx.lineTo(p.x - rPx * 0.14, p.y - rPx * 0.02);
          ctx.lineTo(p.x - rPx * 0.46, p.y + rPx * 0.14);
          ctx.closePath();
          ctx.moveTo(p.x + rPx * 0.52, p.y - rPx * 0.2);
          ctx.lineTo(p.x + rPx * 0.14, p.y - rPx * 0.02);
          ctx.lineTo(p.x + rPx * 0.46, p.y + rPx * 0.14);
          ctx.closePath();
          ctx.fill();
        } else {
          // Golden Spirit Mouse (prey!)
          if (!isLight) drawBloomGlow(p.x, p.y, rPx * 3.0, "rgba(253,224,71,1)", 0.38);
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(p.x - rPx * 0.56, p.y - rPx * 0.56, rPx * 0.36, 0, Math.PI * 2);
          ctx.arc(p.x + rPx * 0.56, p.y - rPx * 0.56, rPx * 0.36, 0, Math.PI * 2);
          ctx.fill();
          drawShadedSphere(p.x, p.y, rPx * 0.85, "#fbbf24", "#fef9c3", "#713f12");
          ctx.fillStyle = "#1c1917";
          ctx.beginPath();
          ctx.arc(p.x - rPx * 0.25, p.y - rPx * 0.1, rPx * 0.14, 0, Math.PI * 2);
          ctx.arc(p.x + rPx * 0.25, p.y - rPx * 0.1, rPx * 0.14, 0, Math.PI * 2);
          ctx.fill();
        }
      },
    });
  }

  // Orbs
  const orbs = [food, bonusFood].filter(Boolean);
  for (const orb of orbs) {
    const bob = Math.sin(clock * 4.0) * 0.14;
    const wx = worldCoord(orb.x);
    const wy = (is3D() ? worldCoord(orb.y) : 0.28) + bob;
    const wz = worldCoord(orb.z);
    const p = project(wx, wy, wz, basis, fov);
    if (!p) continue;
    const rPx = Math.max(5.5, (0.37 + Math.sin(clock * 6) * 0.03) * p.s);

    if (!is3D()) {
      const sp = project(wx, -0.43, wz, basis, fov);
      if (sp) {
        drawList.push({
          z: sp.z + 110,
          draw: () => {
            ctx.fillStyle = "rgba(0,0,0,0.3)";
            ctx.beginPath();
            ctx.ellipse(sp.x, sp.y, rPx * 0.85, rPx * 0.42, 0, 0, Math.PI * 2);
            ctx.fill();
          },
        });
      }
    }
    drawList.push({ z: p.z, draw: () => drawLanternOrb(orb, p, rPx, isLight) });
  }

  // Particles
  for (const pt of particles) {
    const p = project(pt.x, pt.y, pt.z, basis, fov);
    if (!p) continue;
    const a = clamp(pt.life / pt.maxLife, 0, 1);
    drawList.push({
      z: p.z,
      draw: () => {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = pt.color;
        const r = Math.max(1.4, pt.r * p.s * a);
        if (pt.shape === "diamond") {
          ctx.translate(p.x, p.y);
          ctx.rotate(Math.PI / 4);
          ctx.fillRect(-r, -r, r * 2, r * 2);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      },
    });
  }

  drawList.sort((a, b) => b.z - a.z);
  for (const item of drawList) item.draw();

  // Floating score popups
  ctx.save();
  ctx.font = `700 14px "IBM Plex Mono", monospace`;
  ctx.textAlign = "center";
  for (const fl of floaters) {
    const p = project(fl.x, fl.y, fl.z, basis, fov);
    if (!p) continue;
    ctx.globalAlpha = clamp(fl.life / fl.maxLife, 0, 1);
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillText(fl.text, p.x + 1, p.y + 1);
    ctx.fillStyle = fl.color;
    ctx.fillText(fl.text, p.x, p.y);
  }
  ctx.restore();
}

// ==================== LOOP ====================
function tick(ts) {
  const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000 || 0.016));
  lastTs = ts;
  clock += dt;

  if (state === "menu" && !dragging && !REDUCED_MOTION) {
    cam.targetYaw += dt * 0.2;
  } else if (camMode === "chase" && state === "playing" && !dragging) {
    const desired = Math.atan2(-dir.x, -dir.z);
    if (dir.x !== 0 || dir.z !== 0) {
      cam.targetYaw += normAngle(desired - cam.targetYaw) * Math.min(1, dt * 3.8);
    }
    cam.targetPitch = prefs.mode === "terrace" ? 0.68 : 0.42;
  }

  cam.yaw += (cam.targetYaw - cam.yaw) * Math.min(1, dt * 10);
  cam.pitch += (cam.targetPitch - cam.pitch) * Math.min(1, dt * 10);
  cam.dist += (cam.targetDist - cam.dist) * Math.min(1, dt * 10);
  if (cam.shake > 0) cam.shake = Math.max(0, cam.shake - dt * 2.8);
  if (wrapFlash > 0) wrapFlash = Math.max(0, wrapFlash - dt * 1.4);
  if (eatPulse > 0) eatPulse = Math.max(0, eatPulse - dt * 3.2);

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    p.vy -= 4.5 * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i];
    f.y += 1.45 * dt;
    f.life -= dt;
    if (f.life <= 0) floaters.splice(i, 1);
  }

  if (state === "playing") {
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (els.comboBarFill) els.comboBarFill.style.width = `${clamp((comboTimer / 5.2) * 100, 0, 100)}%`;
      if (comboTimer <= 0) {
        if (combo >= 3) sfx.comboEnd();
        combo = 1;
        syncHUD();
      }
    } else if (els.comboBarFill) {
      els.comboBarFill.style.width = "0%";
    }
    if (slowTimer > 0) {
      slowTimer = Math.max(0, slowTimer - dt);
      syncHUD();
    }
    if (bonusFood) {
      bonusFood.ttl -= dt;
      if (bonusFood.ttl <= 0) bonusFood = null;
    }

    if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);
    if (dashing && Math.random() < 0.45 && snake.length) {
      const sh = snake[0];
      burst(worldCoord(sh.x), worldCoord(is3D() ? sh.y : 0), worldCoord(sh.z), "#fde047", 1, 2.2);
    }
    const baseEff = slowTimer > 0 ? stepDur * 1.55 : stepDur;
    const effDur = dashing ? baseEff * 0.58 : baseEff;
    stepAccum += dt * 1000;
    while (stepAccum >= effDur && state === "playing") {
      stepAccum -= effDur;
      stepSimulation();
    }
    // Step wandering 3D shrine mobs
    if (mobs.length && state === "playing") {
      const mScale = slowTimer > 0 ? 0.6 : 1;
      for (const m of mobs) {
        m.acc += dt * 1000 * mScale;
        if (m.acc >= m.stepMs) {
          m.acc -= m.stepMs;
          stepSingleMob(m);
          if (snake.length) checkMobCollision(snake[0].x, snake[0].y, snake[0].z);
        }
      }
    }
  } else if (state === "menu") {
    stepAccum += dt * 1000;
    if (stepAccum >= 220) {
      stepAccum -= 220;
      stepSimulation();
    }
  }

  render();
  requestAnimationFrame(tick);
}

// ==================== RESIZE & EVENTS ====================
function resize() {
  const rect = canvas.getBoundingClientRect();
  width = Math.max(300, rect.width);
  height = Math.max(260, rect.height);
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resize);
new ResizeObserver(resize).observe(canvas);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && state === "playing") togglePause();
});

window.addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target && e.target.id === "kitsune-os-dock-host") return;
  const k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();

  if (state === "menu" && k === "enter") return startGame();
  if (state === "over" && (k === "enter" || k === "r")) return startGame();
  if (k === "p" || k === "escape") {
    if (state === "playing" || state === "paused") return togglePause();
  }
  if (k === "v") return cycleCamera();
  if (k === "k") return cycleSkin();
  if (k === "b") return cycleBiome();
  if (k === "f") {
    if (!dashing) { dashing = true; syncHUD(); }
    return;
  }
  if (k === "g") {
    prefs.guides = prefs.guides === false;
    writeJSON(LS_PREFS, prefs);
    showToast(`Axis Guides: ${prefs.guides ? "On" : "Off"}`);
    return;
  }
  if (k === "m") { els.soundBtn.click(); return; }
  if (k === "t") { els.themeBtn.click(); return; }
  if (k === "r" && state === "playing") return startGame();
  if (state !== "playing") return;

  if (k === "arrowup" || k === "w") handleCommand("north");
  else if (k === "arrowdown" || k === "s") handleCommand("south");
  else if (k === "arrowleft" || k === "a") handleCommand("west");
  else if (k === "arrowright" || k === "d") handleCommand("east");
  else if (k === "e" || k === " ") handleCommand("up");
  else if (k === "q" || k === "shift") handleCommand("down");
});

window.addEventListener("keyup", (e) => {
  if (e.key.toLowerCase() === "f" && dashing) {
    dashing = false;
    syncHUD();
  }
});

if (els.dashBtn) {
  const dashOn = (e) => { e.preventDefault(); if (state === "playing") { dashing = true; syncHUD(); } };
  const dashOff = () => { if (dashing) { dashing = false; syncHUD(); } };
  els.dashBtn.addEventListener("pointerdown", dashOn);
  els.dashBtn.addEventListener("pointerup", dashOff);
  els.dashBtn.addEventListener("pointercancel", dashOff);
  els.dashBtn.addEventListener("pointerleave", dashOff);
}

canvas.addEventListener("pointerdown", (e) => {
  dragging = true;
  dragLastX = e.clientX;
  dragLastY = e.clientY;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
  dragStartTime = performance.now();
  dragMoved = 0;
  canvas.setPointerCapture?.(e.pointerId);
});
canvas.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const dx = e.clientX - dragLastX;
  const dy = e.clientY - dragLastY;
  dragLastX = e.clientX;
  dragLastY = e.clientY;
  dragMoved += Math.abs(dx) + Math.abs(dy);
  cam.targetYaw -= dx * 0.0075;
  cam.targetPitch = clamp(cam.targetPitch + dy * 0.0065, -0.32, 1.38);
  if (dragMoved > 12 && camMode === "chase") { camMode = "orbit"; syncHUD(); }
});
const endDrag = (e) => {
  if (dragging && e && e.pointerType === "touch" && state === "playing") {
    const dt = performance.now() - dragStartTime;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    if (dt < 260 && Math.hypot(dx, dy) > 28) {
      if (Math.abs(dx) >= Math.abs(dy)) handleCommand(dx > 0 ? "east" : "west");
      else handleCommand(dy > 0 ? "south" : "north");
    }
  }
  dragging = false;
};
canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointercancel", endDrag);

canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  cam.targetDist = clamp(cam.targetDist + e.deltaY * 0.015, N * 1.15, N * 3.1);
}, { passive: false });

canvas.addEventListener("dblclick", () => {
  camMode = "orbit";
  resetCameraForMode();
  showToast("Camera reset");
  syncHUD();
});

document.querySelectorAll("#touch-pad button[data-dir]").forEach((btn) => {
  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    ensureAudio();
    handleCommand(btn.dataset.dir);
  });
});

function renderSkinPicker() {
  const cur = getSkin();
  const q = (els.skinSearch?.value || "").trim().toLowerCase();
  els.skinDot.style.background = cur.swatch;
  els.skinLabel.textContent = cur.name.split(" ").slice(-1)[0];
  els.skinLatin.textContent = cur.latin;
  const eaten = skinStats[cur.id] || 0;
  els.skinTrait.textContent = eaten > 0 ? `${cur.trait} · ${eaten}` : cur.trait;
  const list = SKINS.filter((s) => !q || `${s.name} ${s.latin} ${s.trait}`.toLowerCase().includes(q));
  els.skinGrid.innerHTML = list.length
    ? list.map((s) => `
      <button type="button" class="skin-card${s.id === cur.id ? " active" : ""}" data-skin="${s.id}" role="radio" aria-checked="${s.id === cur.id}" title="${s.name} (${s.latin}) — ${s.trait}${skinStats[s.id] ? ` · ${skinStats[s.id]} orbs` : ""}">
        <span class="skin-swatch" style="background:${s.swatch}"></span>
        <span class="skin-name">${s.name}</span>
      </button>
    `).join("")
    : `<div style="grid-column:1/-1;font-size:12px;color:var(--muted);padding:8px 2px;">No matching species.</div>`;
  els.skinGrid.querySelectorAll(".skin-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      prefs.skin = btn.dataset.skin;
      writeJSON(LS_PREFS, prefs);
      renderSkinPicker();
      showToast(`${getSkin().name}`);
    });
  });
}

if (els.skinSearch) {
  els.skinSearch.addEventListener("input", renderSkinPicker);
  els.skinSearch.addEventListener("keydown", (e) => e.stopPropagation());
}

function cycleSkin() {
  const idx = SKINS.findIndex((s) => s.id === prefs.skin);
  prefs.skin = SKINS[(idx + 1) % SKINS.length].id;
  writeJSON(LS_PREFS, prefs);
  renderSkinPicker();
  showToast(`Skin: ${getSkin().name}`);
}

function syncBiomeUI() {
  const b = getBiome();
  els.biomeIcon.textContent = b.icon;
  els.biomeLabel.textContent = b.name;
}

function cycleBiome() {
  const idx = BIOMES.findIndex((b) => b.id === prefs.biome);
  prefs.biome = BIOMES[(idx + 1) % BIOMES.length].id;
  writeJSON(LS_PREFS, prefs);
  syncBiomeUI();
  showToast(`Habitat: ${getBiome().name}`);
}

els.skinBtn.addEventListener("click", cycleSkin);
els.biomeBtn.addEventListener("click", cycleBiome);
els.camBtn.addEventListener("click", cycleCamera);
els.pauseBtn.addEventListener("click", togglePause);
els.soundBtn.addEventListener("click", () => {
  prefs.sound = !prefs.sound;
  writeJSON(LS_PREFS, prefs);
  updateSoundIcon();
  if (prefs.sound) tone(440, 0.1, "sine", 0.05);
});
els.themeBtn.addEventListener("click", () => {
  prefs.theme = prefs.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = prefs.theme;
  writeJSON(LS_PREFS, prefs);
});

document.querySelectorAll(".mode-card").forEach((card) => {
  card.addEventListener("click", () => {
    prefs.mode = card.dataset.mode;
    writeJSON(LS_PREFS, prefs);
    document.querySelectorAll(".mode-card").forEach((c) => {
      const on = c === card;
      c.classList.toggle("active", on);
      c.setAttribute("aria-checked", String(on));
    });
    initGame(true);
  });
});

document.querySelectorAll(".opt-chip[data-size]").forEach((chip) => {
  chip.addEventListener("click", () => {
    prefs.size = Number(chip.dataset.size);
    writeJSON(LS_PREFS, prefs);
    document.querySelectorAll(".opt-chip[data-size]").forEach((c) => c.classList.toggle("active", c === chip));
    initGame(true);
  });
});

document.querySelectorAll(".opt-chip[data-pace]").forEach((chip) => {
  chip.addEventListener("click", () => {
    prefs.pace = chip.dataset.pace;
    writeJSON(LS_PREFS, prefs);
    document.querySelectorAll(".opt-chip[data-pace]").forEach((c) => c.classList.toggle("active", c === chip));
  });
});

const HABITAT_MAP = {
  kitsune: "shrine",
  coral: "shrine",
  mamba: "desert",
  taipan: "desert",
  hognose: "desert",
  insularis: "reef",
  parrot: "jungle",
  etb: "jungle",
  gtp: "jungle",
  rainbow: "jungle",
  bushviper: "jungle",
  gaboon: "jungle",
  mangrove: "jungle",
  fwc: "jungle",
  burmese: "jungle",
  corn: "desert",
  boomslang: "jungle",
  kingcobra: "jungle",
  rattler: "desert",
  seakrait: "reef",
  blueracer: "jungle",
  aodaisho: "shrine",
  piebald: "shrine",
  whitelip: "jungle",
  eyelash: "jungle",
};

function pickSurprise() {
  const pool = SKINS.filter((s) => s.id !== prefs.skin);
  const pick = pool[Math.floor(Math.random() * pool.length)] || SKINS[0];
  prefs.skin = pick.id;
  prefs.biome = HABITAT_MAP[pick.id] || "shrine";
  writeJSON(LS_PREFS, prefs);
  renderSkinPicker();
  syncBiomeUI();
  showToast(`${pick.name} · ${getBiome().name}`);
}

if (els.mobsToggle) {
  const syncMobsBtn = () => {
    const on = prefs.mobs !== false;
    els.mobsToggle.textContent = on ? "On" : "Off";
    els.mobsToggle.classList.toggle("active", on);
    els.mobsToggle.setAttribute("aria-pressed", String(on));
  };
  syncMobsBtn();
  els.mobsToggle.addEventListener("click", () => {
    prefs.mobs = prefs.mobs === false;
    writeJSON(LS_PREFS, prefs);
    syncMobsBtn();
    seedMobs();
    showToast(`Mobs: ${prefs.mobs ? "On" : "Off"}`);
  });
}

els.startBtn.addEventListener("click", startGame);
els.surpriseBtn.addEventListener("click", pickSurprise);
if (els.achBtn && els.achPanel) {
  els.achBtn.addEventListener("click", () => {
    const open = els.achPanel.hidden;
    els.achPanel.hidden = !open;
    els.achBtn.setAttribute("aria-expanded", String(open));
    renderAchievements();
  });
}
els.resumeBtn.addEventListener("click", togglePause);
els.restartBtnPause.addEventListener("click", startGame);
els.menuBtnPause.addEventListener("click", returnToMenu);
els.retryBtn.addEventListener("click", startGame);
if (els.copyScoreBtn) {
  els.copyScoreBtn.addEventListener("click", async () => {
    const modeName = prefs.mode === "wrap" ? "Cube Wrap" : prefs.mode === "solid" ? "Solid Cube" : "Shrine Terrace";
    const text = `Kitsune Serpent 3D · ${getSkin().name} (${getBiome().name}) · ${modeName} · Score ${score} · Len ${snake.length} · ×${maxCombo}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied score summary!");
    } catch {
      showToast("Clipboard unavailable");
    }
  });
}
els.menuBtnOver.addEventListener("click", returnToMenu);

document.querySelectorAll(".mode-card").forEach((c) => {
  const on = c.dataset.mode === prefs.mode;
  c.classList.toggle("active", on);
  c.setAttribute("aria-checked", String(on));
});
document.querySelectorAll(".opt-chip[data-size]").forEach((c) => c.classList.toggle("active", Number(c.dataset.size) === prefs.size));
document.querySelectorAll(".opt-chip[data-pace]").forEach((c) => c.classList.toggle("active", c.dataset.pace === prefs.pace));

updateSoundIcon();
renderSkinPicker();
renderAchievements();
syncBiomeUI();
seedEnvironment();
resize();
initGame(true);
lastTs = performance.now();
requestAnimationFrame(tick);
