// Kitsune Observatory — Interactive Celestial Dome Engine
import {
  CONSTELLATIONS,
  getMoonPhase,
  getUpcomingShowers,
  getDailyReading,
} from "./data.js";
import { StarAudio } from "./audio.js";

const STORE_KEY = "kitsuneObservatory.state.v1";
const KOBAN_KEY = "kitsuneArcade.koban";
const NY_KEY = "kitsune.newyear2027.v1";

const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const audio = new StarAudio();

function defaultState() {
  return {
    sky: "twilight",
    discovered: {}, // { [constellationId]: timestamp }
    edges: {},      // { [constellationId]: ["0-1", ...] }
    meteorsCaught: 0,
    cometsSent: 0,
    showersSeen: 0,
    wishes: [
      { text: "Clear skies over Foxhold for every reader and dreamer.", at: new Date().toISOString().slice(0, 10) },
    ],
    opts: {
      milkyWay: true,
      grid: true,
      labels: true,
      horizon: true,
      sound: true,
      breeze: false,
    },
  };
}

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (!raw || typeof raw !== "object") return defaultState();
    const base = defaultState();
    return {
      ...base,
      ...raw,
      discovered: raw.discovered && typeof raw.discovered === "object" ? raw.discovered : {},
      edges: raw.edges && typeof raw.edges === "object" ? raw.edges : {},
      wishes: Array.isArray(raw.wishes) && raw.wishes.length ? raw.wishes.slice(0, 40) : base.wishes,
      opts: { ...base.opts, ...(raw.opts || {}) },
    };
  } catch {
    return defaultState();
  }
}

let state = loadState();
audio.enabled = state.opts.sound;
document.documentElement.dataset.sky = state.sky || "twilight";

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {}
}

function addRewards(koban = 0, sparks = 0) {
  if (koban > 0) {
    try {
      const cur = Number(localStorage.getItem(KOBAN_KEY) || "0") || 0;
      localStorage.setItem(KOBAN_KEY, String(cur + koban));
    } catch {}
  }
  if (sparks > 0) {
    try {
      const ny = JSON.parse(localStorage.getItem(NY_KEY) || "null");
      if (ny && typeof ny === "object") {
        ny.sparks = (Number(ny.sparks) || 0) + sparks;
        localStorage.setItem(NY_KEY, JSON.stringify(ny));
      }
    } catch {}
  }
}

let toastTimer = null;
function showToast(msg) {
  const el = $("#ob-toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function edgeKey(a, b) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

function hasEdge(cid, a, b) {
  const list = state.edges[cid] || [];
  return list.includes(edgeKey(a, b));
}

function recordEdge(cid, a, b) {
  if (!state.edges[cid]) state.edges[cid] = [];
  const k = edgeKey(a, b);
  if (state.edges[cid].includes(k)) return false;
  state.edges[cid].push(k);
  return true;
}

// Camera state
const cam = { x: 0, y: 0.08, zoom: 1.0, tx: 0, ty: 0.08, tzoom: 1.0 };
let selectedStar = null; // { c, idx }
let hoveredStar = null;
let hintTarget = null;   // { c, a, b, until }
let drawerOpen = window.innerWidth > 760;
let activeTab = "atlas";

// Canvas setup
const canvas = $("#sky-canvas");
const ctx = canvas.getContext("2d");
let W = 1280, H = 720, DPR = 1;

function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = Math.floor(W * DPR);
  canvas.height = Math.floor(H * DPR);
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;
}
resize();
window.addEventListener("resize", resize);

// Background starfield
const STAR_COLORS = ["#f8fafc", "#e0f2fe", "#fde68a", "#fed7aa", "#ddd6fe", "#fbcfe8"];
const bgStars = Array.from({ length: 340 }, (_, i) => ({
  x: (Math.sin(i * 12.9898) * 43758.5453) % 1,
  y: (Math.sin(i * 78.233) * 19341.123) % 1,
  r: 0.6 + Math.random() * 1.6,
  phase: Math.random() * Math.PI * 2,
  speed: 0.6 + Math.random() * 1.8,
  color: STAR_COLORS[i % STAR_COLORS.length],
  depth: 0.25 + (i % 5) * 0.16,
})).map((s) => ({ ...s, x: (s.x + 1) % 1 * 2 - 1, y: (s.y + 1) % 1 * 1.6 - 0.9 }));

// Active FX
const meteors = [];
const comets = [];
const bursts = [];
let showerUntil = 0;
let nextAutoMeteor = performance.now() + 2800;

function spawnMeteor(color = null, isWish = false, wishText = "") {
  const fromLeft = Math.random() > 0.25;
  const startX = fromLeft ? -0.9 + Math.random() * 1.2 : 0.9 - Math.random() * 0.6;
  const startY = -0.82 + Math.random() * 0.45;
  const speed = isWish ? 0.22 : 0.48 + Math.random() * 0.36;
  const angle = fromLeft ? 0.34 + Math.random() * 0.24 : Math.PI - (0.34 + Math.random() * 0.24);
  const palette = ["#fde68a", "#7dd3fc", "#fbcfe8", "#6ee7b7", "#c4b5fd"];
  const obj = {
    x: startX,
    y: startY,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life: isWish ? 4.8 : 1.55 + Math.random() * 0.6,
    age: 0,
    color: color || palette[Math.floor(Math.random() * palette.length)],
    isWish,
    wishText,
    caught: false,
    trail: [],
  };
  if (isWish) comets.push(obj);
  else meteors.push(obj);
}

function addBurst(wx, wy, color, count = 18) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + Math.random() * 0.35;
    const sp = 0.08 + Math.random() * 0.26;
    bursts.push({
      x: wx,
      y: wy,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0.7 + Math.random() * 0.6,
      age: 0,
      color,
      size: 1.5 + Math.random() * 2.5,
    });
  }
}

function worldToScreen(wx, wy) {
  const scale = Math.min(W, H) * 0.72 * cam.zoom;
  return {
    x: W * 0.5 + (wx - cam.x) * scale,
    y: H * 0.52 + (wy - cam.y) * scale,
  };
}

function screenToWorld(sx, sy) {
  const scale = Math.min(W, H) * 0.72 * cam.zoom;
  return {
    x: (sx - W * 0.5) / scale + cam.x,
    y: (sy - H * 0.52) / scale + cam.y,
  };
}

// Drawing helpers
function drawSkyGradient(t) {
  const cs = getComputedStyle(document.documentElement);
  const top = cs.getPropertyValue("--bg-top").trim() || "#070b1a";
  const mid = cs.getPropertyValue("--bg-mid").trim() || "#101938";
  const hor = cs.getPropertyValue("--bg-hor").trim() || "#27325c";
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, top);
  grad.addColorStop(0.62, mid);
  grad.addColorStop(1, hor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  if (state.opts.milkyWay) {
    const nebA = cs.getPropertyValue("--nebula-a").trim();
    const nebB = cs.getPropertyValue("--nebula-b").trim();
    const nebC = cs.getPropertyValue("--nebula-c").trim();
    ctx.save();
    ctx.translate(W * 0.5 - cam.x * 110, H * 0.44 - cam.y * 90);
    ctx.rotate(-0.42);
    const mw = ctx.createRadialGradient(0, 0, 20, 0, 0, Math.max(W, H) * 0.62);
    mw.addColorStop(0, nebA || "rgba(99,102,241,0.2)");
    mw.addColorStop(0.45, nebB || "rgba(56,189,248,0.14)");
    mw.addColorStop(0.75, nebC || "rgba(244,114,182,0.08)");
    mw.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = mw;
    ctx.scale(1.9, 0.56);
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(W, H) * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Subtle aurora ribbons when in aurora sky
  if (state.sky === "aurora") {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let k = 0; k < 2; k++) {
      ctx.beginPath();
      const baseY = H * (0.28 + k * 0.12);
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= W; x += 28) {
        const y = baseY + Math.sin(x * 0.006 + t * 0.6 + k * 2.1) * 34 + Math.cos(x * 0.011 - t * 0.4) * 16;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, baseY - 120);
      ctx.lineTo(0, baseY - 120);
      ctx.closePath();
      const ag = ctx.createLinearGradient(0, baseY - 120, 0, baseY + 20);
      ag.addColorStop(0, "rgba(52,211,153,0)");
      ag.addColorStop(0.55, k === 0 ? "rgba(52,211,153,0.15)" : "rgba(103,232,249,0.13)");
      ag.addColorStop(1, "rgba(52,211,153,0)");
      ctx.fillStyle = ag;
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawGrid() {
  if (!state.opts.grid) return;
  ctx.save();
  ctx.strokeStyle = "rgba(199, 210, 254, 0.07)";
  ctx.lineWidth = 1;
  const center = worldToScreen(0, -0.15);
  const scale = Math.min(W, H) * 0.72 * cam.zoom;
  [0.25, 0.5, 0.75, 1.0].forEach((r) => {
    ctx.beginPath();
    ctx.arc(center.x, center.y, r * scale, 0, Math.PI * 2);
    ctx.stroke();
  });
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(center.x - Math.cos(a) * scale, center.y - Math.sin(a) * scale);
    ctx.lineTo(center.x + Math.cos(a) * scale, center.y + Math.sin(a) * scale);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBgStars(t) {
  const scale = Math.min(W, H) * 0.72;
  for (const s of bgStars) {
    const x = W * 0.5 + (s.x - cam.x * s.depth) * scale * (0.85 + cam.zoom * 0.25);
    const y = H * 0.52 + (s.y - cam.y * s.depth) * scale * (0.85 + cam.zoom * 0.25);
    if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
    const tw = 0.48 + 0.52 * Math.sin(t * s.speed + s.phase);
    ctx.globalAlpha = 0.25 + tw * 0.65;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(x, y, s.r * (0.85 + tw * 0.35), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon() {
  const moon = getMoonPhase(new Date());
  const p = worldToScreen(-0.68, -0.58);
  const r = 24 * Math.min(1.25, Math.max(0.85, cam.zoom));
  ctx.save();
  const glow = ctx.createRadialGradient(p.x, p.y, r * 0.6, p.x, p.y, r * 3.4);
  glow.addColorStop(0, "rgba(254, 243, 199, 0.32)");
  glow.addColorStop(1, "rgba(254, 243, 199, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r * 3.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fillStyle = "#fef3c7";
  ctx.fill();

  // Phase shadow mask
  const offset = (0.5 - moon.phase) * r * 2.1;
  ctx.globalCompositeOperation = "source-atop";
  ctx.fillStyle = "rgba(10, 14, 30, 0.88)";
  ctx.beginPath();
  ctx.arc(p.x + offset, p.y, r * 0.96, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawConstellations(t) {
  const now = performance.now();
  for (const c of CONSTELLATIONS) {
    const done = Boolean(state.discovered[c.id]);

    // Guide / completed edges
    for (const [a, b] of c.edges) {
      const sa = worldToScreen(c.stars[a].x, c.stars[a].y);
      const sb = worldToScreen(c.stars[b].x, c.stars[b].y);
      const traced = hasEdge(c.id, a, b);
      const isHint = hintTarget && hintTarget.c.id === c.id && ((hintTarget.a === a && hintTarget.b === b) || (hintTarget.a === b && hintTarget.b === a)) && now < hintTarget.until;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(sa.x, sa.y);
      ctx.lineTo(sb.x, sb.y);
      if (traced || done) {
        ctx.strokeStyle = c.color;
        ctx.lineWidth = done ? 2.4 : 2.0;
        ctx.shadowColor = c.color;
        ctx.shadowBlur = done ? 12 : 7;
        ctx.globalAlpha = done ? 0.92 : 0.78;
      } else if (isHint) {
        ctx.setLineDash([7, 6]);
        ctx.lineDashOffset = -t * 28;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.0;
        ctx.globalAlpha = 0.85;
      } else {
        ctx.setLineDash([3, 7]);
        ctx.strokeStyle = "rgba(226, 232, 240, 0.22)";
        ctx.lineWidth = 1.1;
      }
      ctx.stroke();
      ctx.restore();
    }

    // Active drag/trace rubber line
    if (selectedStar && selectedStar.c.id === c.id && pointerPos) {
      const s0 = worldToScreen(c.stars[selectedStar.idx].x, c.stars[selectedStar.idx].y);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(s0.x, s0.y);
      ctx.lineTo(pointerPos.x, pointerPos.y);
      ctx.strokeStyle = c.color;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.globalAlpha = 0.8;
      ctx.stroke();
      ctx.restore();
    }

    // Star nodes
    c.stars.forEach((st, idx) => {
      const p = worldToScreen(st.x, st.y);
      const isSelected = selectedStar && selectedStar.c.id === c.id && selectedStar.idx === idx;
      const isHover = hoveredStar && hoveredStar.c.id === c.id && hoveredStar.idx === idx;
      const r = Math.max(3.6, (5.8 - st.mag * 0.9) * Math.min(1.25, Math.max(0.85, cam.zoom)));
      const pulse = 1 + 0.14 * Math.sin(t * 2.8 + idx * 1.1);

      ctx.save();
      const glow = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, r * (isSelected ? 4.8 : isHover ? 4.0 : 2.8));
      glow.addColorStop(0, done ? c.color : "#fffbeb");
      glow.addColorStop(0.35, c.color + (done ? "aa" : "55"));
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * (isSelected ? 4.8 : 3.2) * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isSelected || isHover ? "#ffffff" : done ? "#fef3c7" : "#e2e8f0";
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * (isHover ? 1.25 : 1), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Label
    if (state.opts.labels) {
      const avgX = c.stars.reduce((s, st) => s + st.x, 0) / c.stars.length;
      const maxY = Math.max(...c.stars.map((st) => st.y));
      const lp = worldToScreen(avgX, maxY + 0.055);
      ctx.save();
      ctx.font = done ? "700 12px 'Plus Jakarta Sans', sans-serif" : "600 11px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = done ? c.color : "rgba(226, 232, 240, 0.58)";
      ctx.fillText(done ? `✦ ${c.name}` : c.name, lp.x, lp.y);
      ctx.restore();
    }
  }
}

function drawMeteors(dt) {
  const drawList = (arr) => {
    for (let i = arr.length - 1; i >= 0; i--) {
      const m = arr[i];
      m.age += dt;
      if (m.age >= m.life || m.caught) {
        arr.splice(i, 1);
        continue;
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.trail.push({ x: m.x, y: m.y });
      if (m.trail.length > (m.isWish ? 28 : 16)) m.trail.shift();

      const alpha = Math.max(0, 1 - m.age / m.life);
      if (m.trail.length > 1) {
        const tail = worldToScreen(m.trail[0].x, m.trail[0].y);
        const head = worldToScreen(m.x, m.y);
        ctx.save();
        const lg = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
        lg.addColorStop(0, "rgba(255,255,255,0)");
        lg.addColorStop(1, m.color);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = lg;
        ctx.lineWidth = m.isWish ? 3.5 : 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tail.x, tail.y);
        ctx.lineTo(head.x, head.y);
        ctx.stroke();

        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(head.x, head.y, m.isWish ? 4.5 : 2.8, 0, Math.PI * 2);
        ctx.fill();

        if (m.isWish && m.wishText) {
          ctx.font = "italic 12px 'Newsreader', Georgia, serif";
          ctx.fillStyle = "#fef3c7";
          ctx.fillText(m.wishText.slice(0, 44), head.x + 12, head.y - 8);
        }
        ctx.restore();
      }
    }
  };
  drawList(meteors);
  drawList(comets);

  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i];
    b.age += dt;
    if (b.age >= b.life) {
      bursts.splice(i, 1);
      continue;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    const p = worldToScreen(b.x, b.y);
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - b.age / b.life);
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, b.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawHorizon() {
  if (!state.opts.horizon) return;
  ctx.save();
  const base = H;
  // Distant ridge
  ctx.fillStyle = "rgba(6, 9, 20, 0.72)";
  ctx.beginPath();
  ctx.moveTo(0, base);
  for (let x = 0; x <= W; x += 40) {
    const h = 76 + Math.sin(x * 0.0042 + 1.1) * 28 + Math.cos(x * 0.011) * 14;
    ctx.lineTo(x, base - h);
  }
  ctx.lineTo(W, base);
  ctx.closePath();
  ctx.fill();

  // Foreground hill & shrine silhouette
  ctx.fillStyle = "#04060f";
  ctx.beginPath();
  ctx.moveTo(0, base);
  for (let x = 0; x <= W; x += 32) {
    const h = 42 + Math.sin(x * 0.0065) * 18 + Math.sin(x * 0.023) * 6;
    ctx.lineTo(x, base - h);
  }
  ctx.lineTo(W, base);
  ctx.closePath();
  ctx.fill();

  // Minimalist Torii silhouette on left hill
  const tx = W * 0.16;
  const ty = base - 58;
  ctx.fillStyle = "#08050c";
  ctx.fillRect(tx - 16, ty - 28, 4, 34);
  ctx.fillRect(tx + 12, ty - 28, 4, 34);
  ctx.fillRect(tx - 24, ty - 31, 48, 4);
  ctx.fillRect(tx - 19, ty - 22, 38, 3);
  ctx.fillStyle = "rgba(251, 113, 133, 0.35)";
  ctx.beginPath();
  ctx.arc(tx, ty - 14, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Interaction
let dragging = false;
let dragMoved = false;
let dragStart = { x: 0, y: 0, cx: 0, cy: 0 };
let pointerPos = null;

function findStarAt(sx, sy, radius = 19) {
  let best = null;
  let bestD = radius;
  for (const c of CONSTELLATIONS) {
    c.stars.forEach((st, idx) => {
      const p = worldToScreen(st.x, st.y);
      const d = Math.hypot(p.x - sx, p.y - sy);
      if (d < bestD) {
        bestD = d;
        best = { c, idx };
      }
    });
  }
  return best;
}

function tryCatchMeteor(sx, sy) {
  for (const m of meteors) {
    if (m.caught) continue;
    const p = worldToScreen(m.x, m.y);
    if (Math.hypot(p.x - sx, p.y - sy) < 30) {
      m.caught = true;
      state.meteorsCaught += 1;
      saveState();
      addRewards(10, 8);
      addBurst(m.x, m.y, m.color, 20);
      audio.playMeteorCatch();
      showToast(`☄ Caught a shooting star! (+10 Koban · +8 ✦)`);
      updateHud();
      if (activeTab === "atlas") renderDrawer();
      return true;
    }
  }
  return false;
}

function handleStarClick(hit) {
  const { c, idx } = hit;
  audio.playStar(idx);
  const hint = $("#ob-hint");

  if (!selectedStar) {
    selectedStar = { c, idx };
    canvas.classList.add("tracing");
    if (hint) hint.textContent = `Tracing ${c.name} — click a connected star from "${c.stars[idx].name}".`;
    return;
  }

  if (selectedStar.c.id === c.id && selectedStar.idx === idx) {
    selectedStar = null;
    canvas.classList.remove("tracing");
    if (hint) hint.textContent = "Trace paused. Click any star to continue.";
    return;
  }

  if (selectedStar.c.id !== c.id) {
    selectedStar = { c, idx };
    if (hint) hint.textContent = `Switched to ${c.name} — click a connected star from "${c.stars[idx].name}".`;
    return;
  }

  const a = selectedStar.idx;
  const b = idx;
  const valid = c.edges.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  if (!valid) {
    selectedStar = { c, idx };
    if (hint) hint.textContent = `Not linked directly — moved anchor to "${c.stars[idx].name}".`;
    return;
  }

  const added = recordEdge(c.id, a, b);
  const stB = c.stars[b];
  if (added) addBurst(stB.x, stB.y, c.color, 12);

  // Check completion
  const total = c.edges.length;
  const doneCount = (state.edges[c.id] || []).length;
  if (doneCount >= total && !state.discovered[c.id]) {
    state.discovered[c.id] = Date.now();
    addRewards(c.rewardKoban, c.rewardSparks);
    audio.playConstellationComplete();
    addBurst(stB.x, stB.y, c.color, 34);
    showToast(`✦ Discovered ${c.name} (${c.jp})! +${c.rewardKoban} Koban · +${c.rewardSparks} ✦`);
    selectedStar = null;
    canvas.classList.remove("tracing");
    if (hint) hint.textContent = `${c.name} completed! Pick another constellation to trace.`;
  } else {
    selectedStar = { c, idx: b };
    if (hint) hint.textContent = `${c.name}: ${doneCount}/${total} star-lines connected.`;
  }
  saveState();
  updateHud();
  if (activeTab === "atlas") renderDrawer();
}

canvas.addEventListener("pointerdown", (e) => {
  if (tryCatchMeteor(e.clientX, e.clientY)) return;
  dragging = true;
  dragMoved = false;
  dragStart = { x: e.clientX, y: e.clientY, cx: cam.tx, cy: cam.ty };
  canvas.classList.add("dragging");
});

window.addEventListener("pointermove", (e) => {
  pointerPos = { x: e.clientX, y: e.clientY };
  if (dragging) {
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    if (Math.hypot(dx, dy) > 5) dragMoved = true;
    if (dragMoved) {
      const scale = Math.min(W, H) * 0.72 * cam.zoom;
      cam.tx = Math.max(-0.9, Math.min(0.9, dragStart.cx - dx / scale));
      cam.ty = Math.max(-0.6, Math.min(0.45, dragStart.cy - dy / scale));
    }
  } else {
    hoveredStar = findStarAt(e.clientX, e.clientY, 18);
  }
});

window.addEventListener("pointercancel", () => {
  dragging = false;
  canvas.classList.remove("dragging");
});

window.addEventListener("pointerup", (e) => {
  if (!dragging) return;
  dragging = false;
  canvas.classList.remove("dragging");
  if (!dragMoved) {
    const hit = findStarAt(e.clientX, e.clientY, 20);
    if (hit) handleStarClick(hit);
    else if (selectedStar) {
      selectedStar = null;
      canvas.classList.remove("tracing");
    }
  }
});

canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  const next = cam.tzoom * (e.deltaY < 0 ? 1.12 : 0.9);
  cam.tzoom = Math.max(0.75, Math.min(2.6, next));
}, { passive: false });

// Focus constellation helper
function focusConstellation(c) {
  const ax = c.stars.reduce((s, st) => s + st.x, 0) / c.stars.length;
  const ay = c.stars.reduce((s, st) => s + st.y, 0) / c.stars.length;
  cam.tx = ax;
  cam.ty = ay + 0.04;
  cam.tzoom = 1.45;
  const missing = c.edges.find(([a, b]) => !hasEdge(c.id, a, b));
  if (missing) {
    hintTarget = { c, a: missing[0], b: missing[1], until: performance.now() + 5000 };
  }
  audio.playStar(CONSTELLATIONS.indexOf(c));
}

function triggerMeteorShower() {
  showerUntil = performance.now() + 14000;
  state.showersSeen += 1;
  saveState();
  for (let i = 0; i < 6; i++) spawnMeteor();
  audio.playWishComet();
  showToast("☄ Meteor shower overhead — tap streaking stars to catch them!");
}

function sendWishComet(text) {
  const clean = text.trim();
  if (!clean) return;
  state.wishes.unshift({ text: clean, at: new Date().toISOString().slice(0, 10) });
  state.wishes = state.wishes.slice(0, 40);
  state.cometsSent += 1;
  saveState();
  addRewards(12, 10);
  spawnMeteor("#fde047", true, clean);
  audio.playWishComet();
  showToast("🌠 Wish comet launched across Foxhold! (+12 Koban · +10 ✦)");
  renderDrawer();
}

function updateHud() {
  const count = Object.keys(state.discovered).length;
  const moon = getMoonPhase(new Date());
  $("#hud-const").innerHTML = `<b>${count}</b>/${CONSTELLATIONS.length}`;
  $("#hud-meteors").innerHTML = `☄ <b>${state.meteorsCaught}</b>`;
  $("#hud-moon").textContent = moon.emoji;
  $("#hud-moon").title = `${moon.name} (${moon.illumination}% lit)`;
}

function renderDrawer() {
  const body = $("#drawer-body");
  if (!body) return;
  const count = Object.keys(state.discovered).length;

  if (activeTab === "atlas") {
    body.innerHTML = `
      <div class="atlas-stats">
        <div class="stat-box"><strong>${count}/${CONSTELLATIONS.length}</strong><span>Traced</span></div>
        <div class="stat-box"><strong>${state.meteorsCaught}</strong><span>Meteors</span></div>
        <div class="stat-box"><strong>${state.cometsSent}</strong><span>Wishes</span></div>
      </div>
      ${CONSTELLATIONS.map((c) => {
        const done = Boolean(state.discovered[c.id]);
        const traced = (state.edges[c.id] || []).length;
        return `
          <button type="button" class="c-card${done ? " done" : ""}" data-focus="${c.id}">
            <div class="c-card-top">
              <div>
                <span class="c-card-name" style="color:${done ? c.color : "inherit"}">${esc(c.name)}</span>
                <span class="c-card-jp">${esc(c.jp)}</span>
              </div>
              <span class="c-badge">${done ? "✦ Found" : `${traced}/${c.edges.length}`}</span>
            </div>
            <p>${done ? esc(c.lore) : `${esc(c.season)} · ${esc(c.rarity)} · Reward: ${c.rewardKoban} Koban, ${c.rewardSparks} ✦`}</p>
          </button>
        `;
      }).join("")}
    `;
    body.querySelectorAll("[data-focus]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = CONSTELLATIONS.find((x) => x.id === btn.dataset.focus);
        if (c) focusConstellation(c);
      });
    });
    return;
  }

  if (activeTab === "sky") {
    const moon = getMoonPhase(new Date());
    const showers = getUpcomingShowers(new Date());
    const reading = getDailyReading(new Date(), count);
    body.innerHTML = `
      <div class="moon-card">
        <div class="moon-glyph">${moon.emoji}</div>
        <div>
          <strong>${esc(moon.name)} · ${moon.illumination}%</strong>
          <small>Lunar age: ${moon.age.toFixed(1)}d · Full in ${moon.daysToFull}d · New in ${moon.daysToNew}d</small>
        </div>
      </div>
      <div class="section-lbl">Tonight's Astral Reading</div>
      <div class="reading-box">“${esc(reading)}”</div>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div class="section-lbl" style="margin:8px 0">Meteor Shower Calendar</div>
        <button type="button" class="icon-chip" id="sky-sim-shower">Simulate</button>
      </div>
      ${showers.map((s) => `
        <div class="shower-row">
          <div>
            <strong>${esc(s.name)}</strong>
            <small>${esc(s.note)} · ZHR ~${s.zhr}/hr</small>
          </div>
          <span class="shower-pill">${s.daysAway === 0 ? "TONIGHT" : `${s.daysAway}d`}</span>
        </div>
      `).join("")}
    `;
    $("#sky-sim-shower")?.addEventListener("click", triggerMeteorShower);
    return;
  }

  if (activeTab === "wishes") {
    body.innerHTML = `
      <form id="wish-form" class="wish-form">
        <label for="wish-input" class="section-lbl" style="margin:0">Launch a Wish Comet</label>
        <textarea id="wish-input" maxlength="140" placeholder="Write a quiet wish for the sky dome…"></textarea>
        <button type="submit" class="primary-btn">🌠 Launch Wish Comet</button>
      </form>
      <div class="section-lbl">Recent Sky Wishes (${state.wishes.length})</div>
      ${state.wishes.map((w) => `
        <div class="wish-item">
          <p>${esc(w.text)}</p>
          <small>${esc(w.at || "")}</small>
        </div>
      `).join("")}
    `;
    $("#wish-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("#wish-input");
      if (!input?.value.trim()) return;
      sendWishComet(input.value);
      input.value = "";
    });
    return;
  }

  if (activeTab === "controls") {
    const toggle = (k, lbl) => `
      <label class="toggle-row">
        <span>${lbl}</span>
        <input type="checkbox" data-opt="${k}" ${state.opts[k] ? "checked" : ""}>
      </label>
    `;
    body.innerHTML = `
      <div class="section-lbl" style="margin-top:0">Dome Overlays</div>
      ${toggle("milkyWay", "Milky Way & Nebula")}
      ${toggle("grid", "Celestial Coordinate Grid")}
      ${toggle("labels", "Constellation Labels")}
      ${toggle("horizon", "Horizon & Torii Silhouette")}
      <div class="section-lbl">Audio</div>
      ${toggle("sound", "Star-Harp Chimes")}
      ${toggle("breeze", "Cosmic Breeze Ambience")}
      <div class="section-lbl">Shortcuts</div>
      <div style="font-size:11.5px;color:var(--muted);line-height:1.65;font-family:var(--font-mono)">
        M · Meteor shower<br>
        H · Hint next star line<br>
        C · Center sky dome<br>
        L · Toggle labels<br>
        G · Toggle grid<br>
        S · Toggle sound
      </div>
      <button type="button" id="reset-btn" class="danger-btn">Reset Traced Constellations</button>
    `;
    body.querySelectorAll("[data-opt]").forEach((el) => {
      el.addEventListener("change", () => {
        const k = el.dataset.opt;
        state.opts[k] = el.checked;
        if (k === "sound") {
          audio.enabled = el.checked;
          $("#btn-sound")?.classList.toggle("active", el.checked);
        }
        if (k === "breeze") audio.setBreeze(el.checked);
        saveState();
      });
    });
    $("#reset-btn")?.addEventListener("click", () => {
      if (!confirm("Reset all traced constellation progress?")) return;
      state.discovered = {};
      state.edges = {};
      selectedStar = null;
      hintTarget = null;
      canvas.classList.remove("tracing");
      saveState();
      updateHud();
      renderDrawer();
      showToast("Constellation chart reset.");
    });
  }
}

// Wire header, tabs, dock
document.querySelectorAll(".mood-btn").forEach((btn) => {
  if (btn.dataset.sky === state.sky) btn.classList.add("active");
  else btn.classList.remove("active");
  btn.addEventListener("click", () => {
    state.sky = btn.dataset.sky;
    document.documentElement.dataset.sky = state.sky;
    document.querySelectorAll(".mood-btn").forEach((b) => b.classList.toggle("active", b === btn));
    saveState();
  });
});

document.querySelectorAll(".dtab").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeTab = btn.dataset.tab;
    document.querySelectorAll(".dtab").forEach((b) => b.classList.toggle("active", b === btn));
    renderDrawer();
  });
});

function setDrawer(open) {
  drawerOpen = open;
  $("#ob-drawer")?.classList.toggle("closed", !open);
  $("#drawer-toggle")?.setAttribute("aria-expanded", String(open));
}
setDrawer(drawerOpen);
$("#drawer-toggle")?.addEventListener("click", () => setDrawer(!drawerOpen));

$("#btn-shower")?.addEventListener("click", triggerMeteorShower);
$("#btn-hint")?.addEventListener("click", () => {
  const next = CONSTELLATIONS.find((c) => !state.discovered[c.id]);
  if (!next) {
    showToast("✦ All 12 constellations discovered!");
    return;
  }
  focusConstellation(next);
  showToast(`✨ Hinting next star-line in ${next.name}`);
});
$("#btn-wish")?.addEventListener("click", () => {
  activeTab = "wishes";
  document.querySelectorAll(".dtab").forEach((b) => b.classList.toggle("active", b.dataset.tab === "wishes"));
  setDrawer(true);
  renderDrawer();
  setTimeout(() => $("#wish-input")?.focus(), 80);
});
$("#btn-sound")?.classList.toggle("active", state.opts.sound);
$("#btn-sound")?.addEventListener("click", () => {
  state.opts.sound = !state.opts.sound;
  audio.enabled = state.opts.sound;
  $("#btn-sound")?.classList.toggle("active", state.opts.sound);
  saveState();
  showToast(state.opts.sound ? "Star-Harp enabled" : "Star-Harp muted");
});
$("#btn-center")?.addEventListener("click", () => {
  cam.tx = 0; cam.ty = 0.08; cam.tzoom = 1.0;
});
$("#btn-export")?.addEventListener("click", () => {
  try {
    const a = document.createElement("a");
    a.download = "kitsune-observatory.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
    showToast("Saved snapshot: kitsune-observatory.png");
  } catch {
    showToast("Could not export PNG.");
  }
});

window.addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
  const k = e.key.toLowerCase();
  if (k === "m") triggerMeteorShower();
  else if (k === "c") { cam.tx = 0; cam.ty = 0.08; cam.tzoom = 1.0; }
  else if (k === "h") $("#btn-hint")?.click();
  else if (k === "l") { state.opts.labels = !state.opts.labels; saveState(); }
  else if (k === "g") { state.opts.grid = !state.opts.grid; saveState(); }
  else if (k === "s") $("#btn-sound")?.click();
  else if (k === "escape") { selectedStar = null; canvas.classList.remove("tracing"); }
});

// Main loop
let lastTs = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  const t = ts * 0.001;

  // Smooth camera ease
  cam.x += (cam.tx - cam.x) * Math.min(1, dt * 8);
  cam.y += (cam.ty - cam.y) * Math.min(1, dt * 8);
  cam.zoom += (cam.tzoom - cam.zoom) * Math.min(1, dt * 8);

  if (ts >= nextAutoMeteor) {
    spawnMeteor();
    nextAutoMeteor = ts + (ts < showerUntil ? 450 + Math.random() * 500 : 4200 + Math.random() * 5500);
  }

  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  drawSkyGradient(t);
  drawGrid();
  drawBgStars(t);
  drawMoon();
  drawConstellations(t);
  drawMeteors(dt);
  drawHorizon();

  requestAnimationFrame(frame);
}

updateHud();
renderDrawer();
requestAnimationFrame(frame);
