// Shared New Year's 2027 Event Module ("Midnight Lantern Festival")
// Works across Kitsune World and every standalone Kitsune spinoff via localStorage.
// Zero dependencies, self-contained CSS + Web Audio chimes + 60fps Fireworks Canvas.

const STORAGE_KEY = "kitsune.newyear2027.v1";
const STYLE_ID = "kny-2027-styles";
const TARGET_YEAR = 2027;
const TARGET_MS = new Date(TARGET_YEAR, 0, 1, 0, 0, 0, 0).getTime();

export const NY_APPS = [
  { id: "world", name: "Kitsune World", path: "/#world", icon: "🗺️", perk: "Fireworks sky & Festival Hall" },
  { id: "hub", name: "Kitsune OS Hub", path: "/hub/", icon: "⛩️", perk: "Suite countdown & launcher" },
  { id: "rpg", name: "Kitsune Quest", path: "/rpg/", icon: "剣", perk: "New Year's shrine blessing" },
  { id: "arcade", name: "Kitsune Arcade", path: "/arcade/", icon: "🎮", perk: "Festive +Koban bonus gift" },
  { id: "snake3d", name: "Serpent 3D", path: "/snake3d/", icon: "巳", perk: "Year of the Goat lantern glow" },
  { id: "garden", name: "Kitsune Garden", path: "/garden/", icon: "庭", perk: "Midnight wishes & petals" },
  { id: "observatory", name: "Observatory", path: "/observatory/", icon: "星", perk: "Starlight wish comet bonus" },
  { id: "tarot", name: "Kitsune Tarot", path: "/tarot/", icon: "占", perk: "2027 Omikuji fortune draw" },
  { id: "ambient", name: "Soundscape", path: "/ambient/", icon: "🌧️", perk: "108 Joya no Kane bell chime" },
  { id: "economy", name: "Economy", path: "/economy/", icon: "🪙", perk: "New Year's market dividend" },
  { id: "madison-vn", name: "Madison VN", path: "/madison-vn/", icon: "🎭", perk: "Midnight countdown stamp" },
  { id: "chat", name: "Kitsune Chat", path: "/chat/", icon: "💬", perk: "Wish lantern prompts" },
  { id: "reader", name: "Folio Reader", path: "/reader/", icon: "📖", perk: "Reading resolution lantern" },
  { id: "studio", name: "Kitsune Studio", path: "/studio/", icon: "✍️", perk: "2027 writing vow stamp" },
  { id: "browser", name: "Kitsune Browser", path: "/browser/", icon: "🌐", perk: "Festival passport stamp" },
  { id: "canvas", name: "Kitsune Canvas", path: "/canvas/", icon: "🖌️", perk: "Firework palette unlocked" },
  { id: "planner", name: "Kitsune Planner", path: "/planner/", icon: "暦", perk: "New Year ritual bonus" },
  { id: "radio", name: "Kitsune Radio", path: "/radio/", icon: "📻", perk: "Countdown listening stamp" },
  { id: "cinema", name: "Kitsune Cinema", path: "/cinema/", icon: "🎬", perk: "Midnight screening stamp" },
];

export const NY_PALETTES = [
  { id: "gold", name: "Midnight Gold", cost: 0, colors: ["#fde68a", "#fbbf24", "#f97316", "#fff7ed", "#f43f5e"] },
  { id: "sakura", name: "Sakura Dawn", cost: 90, colors: ["#fbcfe8", "#f472b6", "#fda4af", "#fde68a", "#ffffff"] },
  { id: "neon", name: "Kitsune Neon", cost: 140, colors: ["#22d3ee", "#a78bfa", "#f472b6", "#fde047", "#34d399"] },
  { id: "aurora", name: "Aurora Frost", cost: 200, colors: ["#a5f3fc", "#67e8f9", "#818cf8", "#6ee7b7", "#e0f2fe"] },
];

export const NY_TITLES = [
  { id: "title-dawn", name: "Dawn Keeper", cost: 80, desc: "Greeted the first sparks of 2027." },
  { id: "title-bell", name: "Bell Ringer", cost: 150, desc: "Echoed the Joya no Kane across the valley." },
  { id: "title-sovereign", name: "Midnight Sovereign", cost: 260, desc: "Master of the 2027 Lantern Festival." },
];

export const NY_OMIKUJI = [
  { rank: "Daikichi", label: "Great Blessing", color: "#fbbf24", line: "Every lantern you light this year answers back twice as bright. Bold journeys open cleanly." },
  { rank: "Chūkichi", label: "Middle Blessing", color: "#f472b6", line: "Steady craft turns small daily rituals into lasting wonders before spring arrives." },
  { rank: "Kichi", label: "Blessing", color: "#34d399", line: "An unexpected friend or story crosses your path near water or lantern light." },
  { rank: "Shōkichi", label: "Small Blessing", color: "#38bdf8", line: "Patience pays tenfold. Keep your curiosity sharp and let unhurried ideas bloom." },
  { rank: "Suekichi", label: "Future Blessing", color: "#c084fc", line: "What begins quietly in January blossoms unmistakably by autumn. Stay the course." },
];

export const NY_QUESTS = [
  { id: "q-gift", icon: "🎁", name: "Claim Daily Countdown Gift", target: 1, reward: 30, get: (s) => (s.lastGiftDay ? 1 : 0) },
  { id: "q-bell", icon: "🔔", name: "Ring Joya no Kane 10 Times", target: 10, reward: 60, get: (s) => Math.min(10, s.bells || 0) },
  { id: "q-wish", icon: "🏮", name: "Float a 2027 Wish Lantern", target: 1, reward: 50, get: (s) => Math.min(1, (s.wishes || []).length) },
  { id: "q-fire", icon: "🎆", name: "Launch 5 Firework Volleys", target: 5, reward: 45, get: (s) => Math.min(5, s.fireworks || 0) },
  { id: "q-fortune", icon: "🎋", name: "Draw a 2027 Omikuji", target: 1, reward: 35, get: (s) => (s.fortune ? 1 : 0) },
  { id: "q-apps3", icon: "🧭", name: "Visit 3 Kitsune Destinations", target: 3, reward: 80, get: (s) => Math.min(3, Object.keys(s.visited || {}).length) },
  { id: "q-apps8", icon: "🌍", name: "Visit 8 Kitsune Destinations", target: 8, reward: 160, get: (s) => Math.min(8, Object.keys(s.visited || {}).length) },
  { id: "q-bell108", icon: "⛩️", name: "Complete All 108 Shrine Bells", target: 108, reward: 220, get: (s) => Math.min(108, s.bells || 0) },
];

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function defaultState() {
  return {
    sparks: 50,
    bells: 0,
    fireworks: 0,
    lastGiftDay: "",
    giftStreak: 0,
    fortune: null,
    fortuneDay: "",
    wishes: [
      { text: "May 2027 be gentle, curious, and full of good stories.", at: "2026-12-28", app: "world" },
    ],
    visited: {},
    claimedQuests: {},
    unlockedPalettes: ["gold"],
    activePalette: "gold",
    unlockedTitles: [],
    activeTitle: "",
    soundOn: true,
  };
}

export function loadNYState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!raw || typeof raw !== "object") return defaultState();
    const base = defaultState();
    return {
      ...base,
      ...raw,
      visited: raw.visited && typeof raw.visited === "object" ? raw.visited : {},
      claimedQuests: raw.claimedQuests && typeof raw.claimedQuests === "object" ? raw.claimedQuests : {},
      unlockedPalettes: Array.isArray(raw.unlockedPalettes) && raw.unlockedPalettes.length ? raw.unlockedPalettes : ["gold"],
      unlockedTitles: Array.isArray(raw.unlockedTitles) ? raw.unlockedTitles : [],
      wishes: Array.isArray(raw.wishes) && raw.wishes.length ? raw.wishes.slice(0, 40) : base.wishes,
    };
  } catch {
    return defaultState();
  }
}

const listeners = new Set();
export function onNYChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function saveNYState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
  listeners.forEach((fn) => {
    try { fn(state); } catch {}
  });
}

export function getCountdown(now = Date.now()) {
  const diff = TARGET_MS - now;
  const isNewYear = diff <= 0;
  const abs = Math.abs(diff);
  const days = Math.floor(abs / 86400000);
  const hours = Math.floor((abs % 86400000) / 3600000);
  const mins = Math.floor((abs % 3600000) / 60000);
  const secs = Math.floor((abs % 60000) / 1000);
  const pad = (n) => String(n).padStart(2, "0");
  const label = isNewYear
    ? `Happy ${TARGET_YEAR}!`
    : days > 0
      ? `${days}d ${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`
      : `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
  const short = isNewYear ? `🎉 ${TARGET_YEAR}!` : days > 0 ? `${days}d ${pad(hours)}h` : `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
  return { isNewYear, days, hours, mins, secs, label, short, diff };
}

export function getActivePalette(state = loadNYState()) {
  return NY_PALETTES.find((p) => p.id === state.activePalette) || NY_PALETTES[0];
}

export function canClaimDailyGift(state = loadNYState()) {
  return state.lastGiftDay !== todayKey();
}

export function grantSuiteKoban(amount = 25) {
  if (!amount) return;
  try {
    const cur = Number(localStorage.getItem("kitsuneArcade.koban") || 0);
    if (!Number.isNaN(cur)) localStorage.setItem("kitsuneArcade.koban", JSON.stringify(cur + amount));
  } catch {}
  try {
    const cash = localStorage.getItem("kitsuneEconomy.cash");
    if (cash !== null) {
      const n = Number(JSON.parse(cash));
      if (!Number.isNaN(n)) localStorage.setItem("kitsuneEconomy.cash", JSON.stringify(Math.round((n + amount * 2) * 100) / 100));
    }
  } catch {}
}

export function stampVisitedApp(appId) {
  if (!appId) return { first: false, state: loadNYState() };
  const s = loadNYState();
  const isFirst = !s.visited[appId];
  s.visited[appId] = todayKey();
  if (isFirst) {
    s.sparks = (s.sparks || 0) + 40;
    grantSuiteKoban(25);
  }
  saveNYState(s);
  return { first: isFirst, state: s };
}

export function claimDailyGift() {
  const s = loadNYState();
  const today = todayKey();
  if (s.lastGiftDay === today) return { ok: false, state: s };
  s.lastGiftDay = today;
  s.giftStreak = (s.giftStreak || 0) + 1;
  const sparksGain = 60 + Math.min(s.giftStreak, 7) * 10;
  const kobanGain = 50 + Math.min(s.giftStreak, 7) * 10;
  s.sparks = (s.sparks || 0) + sparksGain;
  grantSuiteKoban(kobanGain);
  saveNYState(s);
  return { ok: true, sparksGain, kobanGain, state: s };
}

export function ringBell(count = 1) {
  const s = loadNYState();
  const prev = s.bells || 0;
  s.bells = Math.min(108, prev + count);
  const crossed = s.bells > prev;
  let bonus = 0;
  if (crossed) {
    bonus = 4;
    if (s.bells === 108) bonus += 150;
    else if (s.bells % 18 === 0) bonus += 25;
    s.sparks = (s.sparks || 0) + bonus;
  }
  saveNYState(s);
  if (s.soundOn) playBellChime(s.bells === 108);
  return { bells: s.bells, bonus, state: s };
}

export function addWish(text, appId = "world") {
  const clean = String(text || "").trim().slice(0, 140);
  if (!clean) return { ok: false, state: loadNYState() };
  const s = loadNYState();
  s.wishes = [{ text: clean, at: todayKey(), app: appId }, ...(s.wishes || [])].slice(0, 40);
  s.sparks = (s.sparks || 0) + 20;
  saveNYState(s);
  return { ok: true, wish: s.wishes[0], state: s };
}

export function drawOmikuji(forcePaid = false) {
  const s = loadNYState();
  const today = todayKey();
  if (s.fortuneDay === today && !forcePaid) return { ok: false, fortune: s.fortune, state: s };
  if (forcePaid) {
    if ((s.sparks || 0) < 15) return { ok: false, reason: "sparks", state: s };
    s.sparks -= 15;
  }
  const pick = NY_OMIKUJI[Math.floor(Math.random() * NY_OMIKUJI.length)];
  s.fortune = pick;
  s.fortuneDay = today;
  if (!forcePaid) s.sparks = (s.sparks || 0) + 15;
  saveNYState(s);
  return { ok: true, fortune: pick, state: s };
}

export function claimQuest(questId) {
  const q = NY_QUESTS.find((x) => x.id === questId);
  if (!q) return { ok: false, state: loadNYState() };
  const s = loadNYState();
  if (s.claimedQuests[questId] || q.get(s) < q.target) return { ok: false, state: s };
  s.claimedQuests[questId] = 1;
  s.sparks = (s.sparks || 0) + q.reward;
  grantSuiteKoban(Math.round(q.reward / 2));
  saveNYState(s);
  return { ok: true, reward: q.reward, state: s };
}

export function buyOrEquipPalette(paletteId) {
  const p = NY_PALETTES.find((x) => x.id === paletteId);
  if (!p) return { ok: false, state: loadNYState() };
  const s = loadNYState();
  if (!s.unlockedPalettes.includes(paletteId)) {
    if ((s.sparks || 0) < p.cost) return { ok: false, reason: "sparks", state: s };
    s.sparks -= p.cost;
    s.unlockedPalettes.push(paletteId);
  }
  s.activePalette = paletteId;
  saveNYState(s);
  return { ok: true, state: s };
}

export function buyOrEquipTitle(titleId) {
  const t = NY_TITLES.find((x) => x.id === titleId);
  if (!t) return { ok: false, state: loadNYState() };
  const s = loadNYState();
  if (!s.unlockedTitles.includes(titleId)) {
    if ((s.sparks || 0) < t.cost) return { ok: false, reason: "sparks", state: s };
    s.sparks -= t.cost;
    s.unlockedTitles.push(titleId);
  }
  s.activeTitle = titleId;
  saveNYState(s);
  return { ok: true, state: s };
}

export function exchangeSparksForKoban(cost = 60, koban = 120) {
  const s = loadNYState();
  if ((s.sparks || 0) < cost) return { ok: false, reason: "sparks", state: s };
  s.sparks -= cost;
  grantSuiteKoban(koban);
  saveNYState(s);
  return { ok: true, koban, state: s };
}

// ---------- Web Audio: Bronze temple bell & soft firework pop ----------
let audioCtx = null;
function getAudio() {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  return audioCtx;
}

export function playBellChime(grand = false) {
  const ctx = getAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const base = grand ? 174 : 212;
  const partials = grand ? [1, 2.0, 2.76, 3.85, 5.1] : [1, 2.01, 2.75, 4.08];
  partials.forEach((ratio, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(base * ratio, now);
    osc.frequency.exponentialRampToValueAtTime(base * ratio * 0.996, now + (grand ? 3.8 : 2.5));
    const amp = (grand ? 0.14 : 0.1) / (idx + 1);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(amp, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (grand ? 4.2 : 2.8) / (1 + idx * 0.25));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (grand ? 4.3 : 2.9));
  });
}

export function playFireworkPop() {
  const ctx = getAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const bufSize = Math.floor(ctx.sampleRate * 0.18);
  const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 2.2);
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(420 + Math.random() * 380, now);
  filter.Q.setValueAtTime(1.2, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
}

// ---------- Shared 60fps Fireworks Overlay ----------
let fwCanvas = null;
let fwCtx = null;
let fwParticles = [];
let fwRockets = [];
let fwRaf = 0;
let fwLast = 0;

function ensureFireworksCanvas() {
  if (fwCanvas && fwCanvas.isConnected) return fwCanvas;
  fwCanvas = document.createElement("canvas");
  fwCanvas.className = "kny-fw-canvas";
  fwCanvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(fwCanvas);
  fwCtx = fwCanvas.getContext("2d");
  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    fwCanvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    fwCanvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    fwCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);
  return fwCanvas;
}

function spawnBurst(x, y, colors) {
  const count = 42 + Math.floor(Math.random() * 22);
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
    const spd = 70 + Math.random() * 195;
    fwParticles.push({
      x, y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      age: 0,
      life: 0.95 + Math.random() * 0.65,
      size: 2 + Math.random() * 2.2,
      color: colors[i % colors.length],
    });
  }
}

function tickFireworks(ts) {
  if (!fwCtx || !fwCanvas) { fwRaf = 0; return; }
  const dt = Math.min(0.05, Math.max(0.001, (ts - fwLast) / 1000));
  fwLast = ts;
  fwCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  fwRockets = fwRockets.filter((r) => r.age < r.fuse);
  for (const r of fwRockets) {
    r.age += dt;
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    r.vy += 120 * dt;
    fwCtx.fillStyle = r.color;
    fwCtx.beginPath();
    fwCtx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
    fwCtx.fill();
    if (r.age >= r.fuse) {
      spawnBurst(r.x, r.y, r.colors);
      if (r.sound) playFireworkPop();
    }
  }

  fwParticles = fwParticles.filter((p) => p.age < p.life);
  for (const p of fwParticles) {
    p.age += dt;
    p.vx *= 0.985;
    p.vy = p.vy * 0.985 + 145 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const t = Math.max(0, 1 - p.age / p.life);
    fwCtx.globalAlpha = t;
    fwCtx.fillStyle = p.color;
    fwCtx.beginPath();
    fwCtx.arc(p.x, p.y, p.size * (0.45 + 0.55 * t), 0, Math.PI * 2);
    fwCtx.fill();
  }
  fwCtx.globalAlpha = 1;

  if (fwRockets.length || fwParticles.length) {
    fwRaf = requestAnimationFrame(tickFireworks);
  } else {
    fwRaf = 0;
    fwCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

export function launchFireworkVolley(count = 5, recordCount = true) {
  injectNYStyles();
  const s = loadNYState();
  const pal = getActivePalette(s);
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (recordCount) {
    s.fireworks = (s.fireworks || 0) + 1;
    saveNYState(s);
  }
  if (reduced) {
    if (s.soundOn) playBellChime(false);
    return;
  }
  ensureFireworksCanvas();
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const startX = window.innerWidth * (0.14 + Math.random() * 0.72);
      const startY = window.innerHeight + 10;
      const targetY = window.innerHeight * (0.16 + Math.random() * 0.34);
      const fuse = 0.52 + Math.random() * 0.28;
      const vy = (targetY - startY) / fuse - 60 * fuse;
      fwRockets.push({
        x: startX,
        y: startY,
        vx: (Math.random() - 0.5) * 48,
        vy,
        age: 0,
        fuse,
        color: pal.colors[i % pal.colors.length],
        colors: pal.colors,
        sound: s.soundOn,
      });
      if (!fwRaf) {
        fwLast = performance.now();
        fwRaf = requestAnimationFrame(tickFireworks);
      }
    }, i * 190);
  }
}

export function floatWishLantern(text) {
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;
  injectNYStyles();
  const el = document.createElement("div");
  el.className = "kny-wish-float";
  el.style.left = `${14 + Math.random() * 72}vw`;
  el.textContent = `🏮 ${String(text || "Happy 2027!").slice(0, 60)}`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 6800);
}

// ---------- Styles ----------
export function injectNYStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const st = document.createElement("style");
  st.id = STYLE_ID;
  st.textContent = `
    .kny-fw-canvas {
      position: fixed; inset: 0; width: 100vw; height: 100vh;
      pointer-events: none; z-index: 9990;
    }
    .kny-wish-float {
      position: fixed; bottom: -40px; z-index: 9992; pointer-events: none;
      max-width: 260px; padding: 8px 14px; border-radius: 999px;
      background: linear-gradient(135deg, rgba(251,191,36,0.92), rgba(249,115,22,0.88));
      color: #1c1006; font: 700 12px/1.3 "Plus Jakarta Sans", Inter, system-ui, sans-serif;
      box-shadow: 0 0 28px rgba(251,191,36,0.65);
      animation: knyFloatUp 6.6s ease-out forwards;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    @keyframes knyFloatUp {
      0% { transform: translateY(0) scale(0.92); opacity: 0; }
      10% { opacity: 1; }
      85% { opacity: 0.9; }
      100% { transform: translateY(-108vh) scale(1.04); opacity: 0; }
    }
    .kny-badge {
      position: fixed; right: 16px; bottom: 16px; z-index: 9950;
      display: inline-flex; align-items: center; gap: 8px;
      padding: 8px 14px; border-radius: 999px; cursor: pointer;
      border: 1px solid rgba(253,230,138,0.52);
      background: linear-gradient(135deg, rgba(26,18,46,0.94), rgba(48,20,42,0.92));
      color: #fef3c7; font: 700 12px/1 "Plus Jakarta Sans", Inter, system-ui, sans-serif;
      box-shadow: 0 10px 30px rgba(0,0,0,0.45), 0 0 18px rgba(251,191,36,0.18);
      backdrop-filter: blur(10px);
      transition: transform .15s ease, box-shadow .15s ease;
    }
    .kny-badge.pos-bl { right: auto; left: 16px; }
    .kny-badge.pos-tl { right: auto; left: 16px; bottom: auto; top: 68px; }
    .kny-badge.pos-tr { bottom: auto; top: 68px; }
    .kny-badge:hover { transform: translateY(-2px); box-shadow: 0 14px 34px rgba(0,0,0,0.5), 0 0 24px rgba(251,191,36,0.3); }
    .kny-badge-dot {
      width: 7px; height: 7px; border-radius: 50%; background: #fb7185;
      box-shadow: 0 0 8px #fb7185;
    }
    .kny-badge-sparks { color: #fde68a; font-variant-numeric: tabular-nums; }
    .kny-backdrop {
      position: fixed; inset: 0; z-index: 9960;
      background: rgba(8, 6, 20, 0.72); backdrop-filter: blur(9px);
      display: flex; align-items: center; justify-content: center; padding: 16px;
    }
    .kny-modal {
      width: min(760px, 96vw); max-height: min(86vh, 740px);
      display: flex; flex-direction: column; overflow: hidden;
      border-radius: 22px; color: #fef9ec;
      background: radial-gradient(circle at top right, rgba(251,191,36,0.15), transparent 45%),
                  linear-gradient(160deg, rgba(24,14,44,0.98), rgba(14,12,30,0.99));
      border: 1px solid rgba(253,230,138,0.38);
      box-shadow: 0 28px 80px rgba(0,0,0,0.65);
      font-family: "Plus Jakarta Sans", Inter, system-ui, sans-serif;
    }
    .kny-head {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: 16px 20px; border-bottom: 1px solid rgba(253,230,138,0.16);
      background: linear-gradient(90deg, rgba(251,191,36,0.18), rgba(244,114,182,0.12), rgba(56,189,248,0.1));
    }
    .kny-head h2 { margin: 0; font-size: 1.15rem; font-weight: 800; letter-spacing: -0.01em; }
    .kny-head p { margin: 2px 0 0; font-size: 0.76rem; color: #fde68a; opacity: 0.9; }
    .kny-head-right { display: flex; align-items: center; gap: 8px; }
    .kny-pill {
      padding: 5px 11px; border-radius: 999px; font-size: 0.74rem; font-weight: 700;
      background: rgba(255,255,255,0.08); border: 1px solid rgba(253,230,138,0.28);
      color: #fef3c7; font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    .kny-close {
      width: 32px; height: 32px; border-radius: 50%; cursor: pointer;
      border: 1px solid rgba(255,255,255,0.22); background: rgba(255,255,255,0.08);
      color: #fff; font-size: 1rem; line-height: 1;
    }
    .kny-tabs {
      display: flex; gap: 6px; padding: 10px 18px; overflow-x: auto;
      background: rgba(0,0,0,0.24); border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    .kny-tab {
      padding: 7px 14px; border-radius: 999px; border: 1px solid transparent;
      background: transparent; color: #cbd5e1; font-size: 0.79rem; font-weight: 700;
      cursor: pointer; white-space: nowrap;
    }
    .kny-tab.active {
      color: #1c1006; background: linear-gradient(135deg, #fde68a, #f59e0b);
      border-color: rgba(255,255,255,0.35);
    }
    .kny-body { padding: 18px 20px 22px; overflow-y: auto; flex: 1; }
    .kny-hero {
      padding: 18px; border-radius: 16px; text-align: center; margin-bottom: 14px;
      background: linear-gradient(135deg, rgba(251,191,36,0.16), rgba(244,63,94,0.14), rgba(56,189,248,0.12));
      border: 1px solid rgba(253,230,138,0.32);
    }
    .kny-countdown {
      font-size: clamp(1.45rem, 3.2vw, 2.15rem); font-weight: 800;
      color: #fde68a; font-variant-numeric: tabular-nums; letter-spacing: 0.02em;
      margin: 4px 0 6px;
    }
    .kny-hero-sub { font-size: 0.78rem; color: #e2e8f0; margin: 0 0 12px; }
    .kny-actions { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
    .kny-btn {
      padding: 9px 15px; border-radius: 12px; cursor: pointer;
      border: 1px solid rgba(253,230,138,0.45);
      background: linear-gradient(135deg, #f59e0b, #ea580c);
      color: #fff; font-size: 0.79rem; font-weight: 800;
    }
    .kny-btn.ghost {
      background: rgba(255,255,255,0.08); color: #fef3c7; border-color: rgba(255,255,255,0.18);
    }
    .kny-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .kny-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; }
    .kny-card {
      padding: 13px; border-radius: 14px;
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.11);
      display: flex; flex-direction: column; gap: 7px;
    }
    .kny-card h3 { margin: 0; font-size: 0.88rem; font-weight: 800; color: #fef3c7; }
    .kny-card p { margin: 0; font-size: 0.76rem; color: #cbd5e1; line-height: 1.45; }
    .kny-card.done { border-color: rgba(52,211,153,0.45); background: rgba(16,185,129,0.08); }
    .kny-wish-form { display: flex; gap: 8px; margin-bottom: 12px; }
    .kny-wish-form input {
      flex: 1; padding: 10px 12px; border-radius: 12px; font-size: 0.82rem;
      border: 1px solid rgba(253,230,138,0.3); background: rgba(0,0,0,0.35); color: #fff;
    }
    .kny-wish-item {
      padding: 10px 12px; border-radius: 12px; margin-bottom: 8px;
      background: rgba(251,191,36,0.07); border: 1px solid rgba(253,230,138,0.2);
      font-size: 0.81rem; color: #fef3c7;
    }
    .kny-wish-item small { display: block; color: #cbd5e1; font-size: 0.7rem; margin-top: 3px; }
    .kny-app-link {
      text-decoration: none; color: inherit; display: flex; align-items: center; gap: 10px;
      padding: 10px 12px; border-radius: 12px;
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
      transition: border-color .15s, background .15s;
    }
    .kny-app-link:hover { border-color: rgba(253,230,138,0.45); background: rgba(251,191,36,0.09); }
    .kny-app-link.visited { border-color: rgba(52,211,153,0.42); background: rgba(16,185,129,0.09); }
    .kny-app-ico { font-size: 1.25rem; width: 28px; text-align: center; }
    .kny-app-meta b { display: block; font-size: 0.8rem; color: #fef3c7; }
    .kny-app-meta small { display: block; font-size: 0.7rem; color: #cbd5e1; }
    .kny-stamp { margin-left: auto; font-size: 0.68rem; font-weight: 800; color: #6ee7b7; }
    .kny-swatch-row { display: flex; gap: 4px; margin: 2px 0; }
    .kny-swatch { width: 14px; height: 14px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.3); }
    .kny-toast {
      position: fixed; left: 50%; bottom: 26px; transform: translateX(-50%); z-index: 9995;
      padding: 9px 16px; border-radius: 999px;
      background: rgba(20,12,38,0.96); color: #fde68a;
      border: 1px solid rgba(253,230,138,0.45);
      font: 700 12px/1.2 "Plus Jakarta Sans", Inter, system-ui, sans-serif;
      box-shadow: 0 12px 32px rgba(0,0,0,0.5); pointer-events: none;
    }
    .kny-progress {
      height: 6px; border-radius: 999px; background: rgba(255,255,255,0.12); overflow: hidden; margin-top: 4px;
    }
    .kny-progress > i {
      display: block; height: 100%; border-radius: 999px;
      background: linear-gradient(90deg, #fbbf24, #f472b6);
    }
    .kny-hub-banner {
      display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;
      margin: 0 0 18px; padding: 14px 18px; border-radius: 16px;
      background: linear-gradient(120deg, rgba(251,191,36,0.16), rgba(244,114,182,0.12), rgba(56,189,248,0.1));
      border: 1px solid rgba(253,230,138,0.38);
      color: #fef3c7;
    }
    .kny-hub-banner strong { font-size: 0.95rem; display: block; }
    .kny-hub-banner span { font-size: 0.78rem; color: #e2e8f0; }
    @media (max-width: 600px) {
      .kny-badge { padding: 7px 11px; font-size: 11px; right: 10px; bottom: 10px; }
      .kny-badge.pos-bl { left: 10px; }
    }
  `;
  document.head.appendChild(st);
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function showNYToast(msg) {
  injectNYStyles();
  document.querySelector(".kny-toast")?.remove();
  const el = document.createElement("div");
  el.className = "kny-toast";
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

// ---------- Full Festival Modal (used by Kitsune World & every Spinoff) ----------
export function openNewYearsModal({ appId = "world", appName = "Kitsune Suite", onClose } = {}) {
  injectNYStyles();
  document.querySelector(".kny-backdrop")?.remove();

  let activeTab = "festival";
  let closed = false;
  const backdrop = document.createElement("div");
  backdrop.className = "kny-backdrop";
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");
  backdrop.setAttribute("aria-label", "New Year's 2027 Midnight Lantern Festival");

  const modal = document.createElement("div");
  modal.className = "kny-modal";
  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);

  function close() {
    if (closed) return;
    closed = true;
    clearInterval(timer);
    unsub();
    window.removeEventListener("keydown", onKey);
    backdrop.remove();
    onClose?.();
  }
  const onKey = (e) => { if (e.key === "Escape") close(); };
  window.addEventListener("keydown", onKey);
  backdrop.addEventListener("click", (e) => { if (e.target === backdrop) close(); });

  function render() {
    if (closed) return;
    const s = loadNYState();
    const cd = getCountdown();
    const visitedCount = Object.keys(s.visited || {}).length;
    const giftReady = canClaimDailyGift(s);
    const activeTitleObj = NY_TITLES.find((t) => t.id === s.activeTitle);
    const tabs = [
      ["festival", "🎆 Festival"],
      ["wishes", "🏮 Wish Lanterns"],
      ["quests", "📜 Quests"],
      ["passport", `🧭 Passport (${visitedCount}/${NY_APPS.length})`],
      ["shop", "🛍️ 2027 Shop"],
    ];

    let bodyHtml = "";
    if (activeTab === "festival") {
      bodyHtml = `
        <div class="kny-hero">
          <div style="font-size:.74rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#fda4af">
            ${cd.isNewYear ? "🎉 The New Year Has Arrived" : "Countdown to January 1, 2027"}
          </div>
          <div class="kny-countdown" data-ny-cd>${esc(cd.label)}</div>
          <p class="kny-hero-sub">Celebrating across Kitsune World and all ${NY_APPS.length - 1} spinoffs · Shared progress &amp; Starlight Sparks ✦</p>
          <div class="kny-actions">
            <button type="button" class="kny-btn" data-ny-fire>🎆 Launch Fireworks</button>
            <button type="button" class="kny-btn ghost" data-ny-sound>${s.soundOn ? "🔊 Sound On" : "🔇 Sound Off"}</button>
          </div>
        </div>
        <div class="kny-grid">
          <div class="kny-card ${giftReady ? "" : "done"}">
            <h3>🎁 Daily Countdown Gift</h3>
            <p>${giftReady ? "Claim today's Starlight Sparks & suite Koban bonus!" : `Claimed today · Streak: ${s.giftStreak || 1} day(s)`}</p>
            <button type="button" class="kny-btn" data-ny-gift ${giftReady ? "" : "disabled"}>${giftReady ? "Claim Gift" : "Claimed ✓"}</button>
          </div>
          <div class="kny-card ${s.bells >= 108 ? "done" : ""}">
            <h3>🔔 Joya no Kane (${s.bells || 0}/108)</h3>
            <p>Ring the bronze shrine bell to clear away the old year. Milestones at every 18 rings.</p>
            <div class="kny-progress"><i style="width:${Math.min(100, ((s.bells || 0) / 108) * 100)}%"></i></div>
            <button type="button" class="kny-btn" data-ny-bell ${s.bells >= 108 ? "disabled" : ""}>${s.bells >= 108 ? "108 Complete ✓" : "Ring Bell (+4 ✦)"}</button>
          </div>
          <div class="kny-card">
            <h3>🎋 2027 Omikuji Fortune</h3>
            ${s.fortune
              ? `<p><strong style="color:${esc(s.fortune.color)}">${esc(s.fortune.rank)} — ${esc(s.fortune.label)}</strong><br>${esc(s.fortune.line)}</p>`
              : `<p>Draw your fortune slip for the year ahead. First draw each day is free (+15 ✦)!</p>`}
            <button type="button" class="kny-btn ghost" data-ny-fortune>${s.fortuneDay === todayKey() ? "Re-draw (15 ✦)" : "Draw Free Fortune"}</button>
          </div>
        </div>
      `;
    } else if (activeTab === "wishes") {
      bodyHtml = `
        <form class="kny-wish-form" data-ny-wish-form>
          <input type="text" maxlength="140" placeholder="Write a wish for 2027 and release a glowing lantern..." required />
          <button type="submit" class="kny-btn">Release 🏮</button>
        </form>
        <p style="font-size:.75rem;color:#cbd5e1;margin:0 0 12px">Wishes float across your screen and stay saved across Kitsune World and every spinoff.</p>
        ${(s.wishes || []).map((w) => {
          const src = NY_APPS.find((a) => a.id === w.app)?.name || "Kitsune";
          return `<div class="kny-wish-item">🏮 ${esc(w.text)}<small>${esc(src)} · ${esc(w.at || "")}</small></div>`;
        }).join("")}
      `;
    } else if (activeTab === "quests") {
      bodyHtml = `<div class="kny-grid">` + NY_QUESTS.map((q) => {
        const cur = q.get(s);
        const done = cur >= q.target;
        const claimed = !!s.claimedQuests[q.id];
        return `
          <div class="kny-card ${claimed ? "done" : ""}">
            <h3>${q.icon} ${esc(q.name)}</h3>
            <p>Progress: ${cur}/${q.target} · Reward: <strong>+${q.reward} ✦</strong></p>
            <div class="kny-progress"><i style="width:${Math.min(100, (cur / q.target) * 100)}%"></i></div>
            <button type="button" class="kny-btn ${claimed ? "ghost" : ""}" data-ny-quest="${q.id}" ${!done || claimed ? "disabled" : ""}>
              ${claimed ? "Claimed ✓" : done ? `Claim +${q.reward} ✦` : "In Progress"}
            </button>
          </div>
        `;
      }).join("") + `</div>`;
    } else if (activeTab === "passport") {
      bodyHtml = `
        <p style="font-size:.78rem;color:#cbd5e1;margin:0 0 12px">Visit each Kitsune destination during the event to earn <strong>+40 ✦</strong> &amp; <strong>+25 Koban</strong> per first stamp!</p>
        <div class="kny-grid">
          ${NY_APPS.map((a) => {
            const v = !!s.visited[a.id];
            return `
              <a class="kny-app-link ${v ? "visited" : ""}" href="${a.path}">
                <span class="kny-app-ico">${a.icon}</span>
                <span class="kny-app-meta">
                  <b>${esc(a.name)}</b>
                  <small>${esc(a.perk)}</small>
                </span>
                <span class="kny-stamp">${v ? "STAMPED ✓" : "+40 ✦"}</span>
              </a>
            `;
          }).join("")}
        </div>
      `;
    } else if (activeTab === "shop") {
      bodyHtml = `
        <h3 style="margin:0 0 10px;font-size:.86rem;color:#fde68a">🎆 Firework Palettes</h3>
        <div class="kny-grid" style="margin-bottom:16px">
          ${NY_PALETTES.map((p) => {
            const owned = s.unlockedPalettes.includes(p.id);
            const eq = s.activePalette === p.id;
            return `
              <div class="kny-card ${eq ? "done" : ""}">
                <h3>${esc(p.name)}</h3>
                <div class="kny-swatch-row">${p.colors.map((c) => `<span class="kny-swatch" style="background:${c}"></span>`).join("")}</div>
                <button type="button" class="kny-btn ${owned && !eq ? "ghost" : ""}" data-ny-pal="${p.id}" ${eq ? "disabled" : ""}>
                  ${eq ? "Equipped ✓" : owned ? "Equip" : `Unlock (${p.cost} ✦)`}
                </button>
              </div>
            `;
          }).join("")}
        </div>
        <h3 style="margin:0 0 10px;font-size:.86rem;color:#fde68a">👑 Titles &amp; Koban Exchange</h3>
        <div class="kny-grid">
          ${NY_TITLES.map((t) => {
            const owned = s.unlockedTitles.includes(t.id);
            const eq = s.activeTitle === t.id;
            return `
              <div class="kny-card ${eq ? "done" : ""}">
                <h3>${esc(t.name)}</h3>
                <p>${esc(t.desc)}</p>
                <button type="button" class="kny-btn ${owned && !eq ? "ghost" : ""}" data-ny-title="${t.id}" ${eq ? "disabled" : ""}>
                  ${eq ? "Equipped ✓" : owned ? "Equip" : `Unlock (${t.cost} ✦)`}
                </button>
              </div>
            `;
          }).join("")}
          <div class="kny-card">
            <h3>🪙 Festival Koban Pouch</h3>
            <p>Exchange 60 Starlight Sparks for 120 Koban (Arcade + Economy bonus).</p>
            <button type="button" class="kny-btn" data-ny-koban ${s.sparks < 60 ? "disabled" : ""}>Exchange (60 ✦ → 120 KBN)</button>
          </div>
        </div>
      `;
    }

    modal.innerHTML = `
      <div class="kny-head">
        <div>
          <h2>🎆 New Year's 2027 · Midnight Lantern Festival</h2>
          <p>${esc(appName)}${activeTitleObj ? ` · Title: ${esc(activeTitleObj.name)}` : ""}</p>
        </div>
        <div class="kny-head-right">
          <span class="kny-pill">✦ ${Number(s.sparks || 0).toLocaleString()}</span>
          <button type="button" class="kny-close" data-ny-close aria-label="Close">×</button>
        </div>
      </div>
      <div class="kny-tabs">
        ${tabs.map(([id, label]) => `<button type="button" class="kny-tab ${activeTab === id ? "active" : ""}" data-ny-tab="${id}">${label}</button>`).join("")}
      </div>
      <div class="kny-body">${bodyHtml}</div>
    `;

    modal.querySelector("[data-ny-close]")?.addEventListener("click", close);
    modal.querySelectorAll("[data-ny-tab]").forEach((btn) => {
      btn.addEventListener("click", () => { activeTab = btn.dataset.nyTab; render(); });
    });
    modal.querySelector("[data-ny-fire]")?.addEventListener("click", () => {
      launchFireworkVolley(6, true);
      showNYToast("🎆 Happy New Year 2027 volley launched!");
    });
    modal.querySelector("[data-ny-sound]")?.addEventListener("click", () => {
      const cur = loadNYState();
      cur.soundOn = !cur.soundOn;
      saveNYState(cur);
    });
    modal.querySelector("[data-ny-gift]")?.addEventListener("click", () => {
      const r = claimDailyGift();
      if (r.ok) {
        launchFireworkVolley(4, false);
        showNYToast(`🎁 Claimed +${r.sparksGain} ✦ & +${r.kobanGain} Koban!`);
      }
    });
    modal.querySelector("[data-ny-bell]")?.addEventListener("click", () => {
      const r = ringBell(1);
      if (r.bells === 108) {
        launchFireworkVolley(10, false);
        showNYToast("⛩️ All 108 Joya no Kane bells rung! (+150 ✦ bonus)");
      } else if (r.bonus > 4) {
        showNYToast(`🔔 Bell ${r.bells}/108! Milestone bonus +${r.bonus} ✦`);
      } else if (r.bonus) {
        showNYToast(`🔔 Bell ${r.bells}/108 (+${r.bonus} ✦)`);
      }
    });
    modal.querySelector("[data-ny-fortune]")?.addEventListener("click", () => {
      const cur = loadNYState();
      const paid = cur.fortuneDay === todayKey();
      const r = drawOmikuji(paid);
      if (!r.ok) showNYToast("Need 15 ✦ to re-draw today's fortune.");
      else showNYToast(`🎋 ${r.fortune.rank}: ${r.fortune.label}`);
    });
    modal.querySelector("[data-ny-wish-form]")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = e.currentTarget.querySelector("input");
      const r = addWish(inp.value, appId);
      if (r.ok) {
        inp.value = "";
        floatWishLantern(r.wish.text);
        showNYToast("🏮 Wish lantern released (+20 ✦)!");
      }
    });
    modal.querySelectorAll("[data-ny-quest]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = claimQuest(btn.dataset.nyQuest);
        if (r.ok) {
          launchFireworkVolley(5, false);
          showNYToast(`✨ Quest reward claimed: +${r.reward} ✦!`);
        }
      });
    });
    modal.querySelectorAll("[data-ny-pal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = buyOrEquipPalette(btn.dataset.nyPal);
        if (!r.ok) showNYToast("Not enough Starlight Sparks ✦ yet.");
        else { launchFireworkVolley(4, false); showNYToast("🎆 Firework palette equipped!"); }
      });
    });
    modal.querySelectorAll("[data-ny-title]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = buyOrEquipTitle(btn.dataset.nyTitle);
        if (!r.ok) showNYToast("Not enough Starlight Sparks ✦ yet.");
        else showNYToast("👑 Title equipped!");
      });
    });
    modal.querySelector("[data-ny-koban]")?.addEventListener("click", () => {
      const r = exchangeSparksForKoban(60, 120);
      if (!r.ok) showNYToast("Need 60 ✦ for the Koban pouch.");
      else showNYToast(`🪙 Converted 60 ✦ → +${r.koban} Koban!`);
    });
  }

  const unsub = onNYChange(render);
  const timer = setInterval(() => {
    const el = modal.querySelector("[data-ny-cd]");
    if (el) el.textContent = getCountdown().label;
  }, 1000);
  render();
  return close;
}

// ---------- Floating Pill Badge (for Spinoffs) ----------
export function mountNewYearsBadge({ appId = "hub", pos = "br", mountBanner = false } = {}) {
  injectNYStyles();
  const appMeta = NY_APPS.find((a) => a.id === appId) || { id: appId, name: "Kitsune Suite" };
  const stamp = stampVisitedApp(appId);
  if (stamp.first) {
    showNYToast(`🎆 Passport stamped: ${appMeta.name} (+40 ✦ · +25 Koban)`);
  }

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `kny-badge${pos === "bl" ? " pos-bl" : pos === "tl" ? " pos-tl" : pos === "tr" ? " pos-tr" : ""}`;
  btn.setAttribute("aria-label", "Open New Year's 2027 Event");

  const updateBadge = () => {
    const s = loadNYState();
    const cd = getCountdown();
    const dot = canClaimDailyGift(s) ? `<span class="kny-badge-dot" aria-hidden="true"></span>` : "";
    btn.innerHTML = `<span>🎆 ${esc(cd.short)}</span><span class="kny-badge-sparks">✦ ${s.sparks || 0}</span>${dot}`;
  };
  updateBadge();
  btn.addEventListener("click", () => openNewYearsModal({ appId, appName: appMeta.name }));
  document.body.appendChild(btn);

  let bannerEl = null;
  if (mountBanner) {
    const host = document.querySelector("#app-grid") || document.querySelector("main");
    if (host?.parentElement) {
      bannerEl = document.createElement("div");
      bannerEl.className = "kny-hub-banner";
      bannerEl.innerHTML = `
        <div>
          <strong>🎆 New Year's 2027 · Midnight Lantern Festival</strong>
          <span data-ny-banner-cd>Live across Kitsune World &amp; all spinoffs</span>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button type="button" class="kny-btn" data-ny-banner-fire>Launch Fireworks</button>
          <button type="button" class="kny-btn ghost" data-ny-banner-open>Open Festival</button>
        </div>
      `;
      host.parentElement.insertBefore(bannerEl, host);
      bannerEl.querySelector("[data-ny-banner-fire]")?.addEventListener("click", () => launchFireworkVolley(6, true));
      bannerEl.querySelector("[data-ny-banner-open]")?.addEventListener("click", () => openNewYearsModal({ appId, appName: appMeta.name }));
    }
  }

  const updateBanner = () => {
    const el = bannerEl?.querySelector("[data-ny-banner-cd]");
    if (el) el.textContent = `${getCountdown().label} · Collect stamps, ring 108 bells & float 2027 wish lanterns`;
  };
  updateBanner();

  const unsub = onNYChange(updateBadge);
  const timer = setInterval(() => { updateBadge(); updateBanner(); }, 1000);
  return () => {
    unsub();
    clearInterval(timer);
    btn.remove();
    bannerEl?.remove();
  };
}

// Auto-mount when loaded as a standalone <script type="module" src="/js/new-years-2027.js" data-ny-app="...">
const currentScript = typeof document !== "undefined"
  ? document.querySelector('script[src*="/js/new-years-2027.js"][data-ny-app]')
  : null;
if (currentScript) {
  const boot = () => mountNewYearsBadge({
    appId: currentScript.dataset.nyApp || "hub",
    pos: currentScript.dataset.nyPos || "br",
    mountBanner: currentScript.hasAttribute("data-ny-banner"),
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
}
