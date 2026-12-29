// Kitsune Gravity Lab — Real-Time 2D Rigid-Body DOM Physics Sandbox
// Zero-dependency SAT (Separating Axis Theorem) oriented-bounding-box physics engine
// with sequential impulse solver, friction, restitution, angular momentum, spring tethers,
// live 2x2 DOM element shattering, black-hole vortex, shockwave blasts, domino cascade,
// procedural Web Audio impact foley, gyroscope tilt gravity, and lossless instant restore.
import { esc, toast } from "./util.js";

const MAX_BODIES = 110;
const SKIP_TAGS = new Set([
  "SCRIPT", "STYLE", "META", "LINK", "TITLE", "NOSCRIPT", "HEAD", "BR", "WBR",
  "PARAM", "SOURCE", "TRACK", "TEMPLATE", "DIALOG",
]);
const LEAF_PREFER = new Set([
  "BUTTON", "A", "IMG", "SVG", "VIDEO", "CANVAS", "INPUT", "SELECT", "TEXTAREA",
  "H1", "H2", "H3", "H4", "H5", "H6", "P", "LI", "BLOCKQUOTE", "FIGCAPTION",
  "LABEL", "CODE", "PRE", "SUMMARY", "TR",
]);

const PRESETS = {
  earth:    { label: "Earth",     gx: 0, gy: 980,  bounce: 0.42, friction: 0.48, air: 0.008, walls: true,  quake: false },
  moon:     { label: "Moon",      gx: 0, gy: 240,  bounce: 0.58, friction: 0.36, air: 0.004, walls: true,  quake: false },
  zerog:    { label: "Zero-G",    gx: 0, gy: 0,    bounce: 0.86, friction: 0.14, air: 0.002, walls: true,  quake: false },
  jupiter:  { label: "Jupiter",   gx: 0, gy: 2150, bounce: 0.22, friction: 0.72, air: 0.012, walls: true,  quake: false },
  antigrav: { label: "Anti-Grav", gx: 0, gy: -720, bounce: 0.52, friction: 0.34, air: 0.006, walls: true,  quake: false },
  quake:    { label: "Quake",     gx: 0, gy: 1050, bounce: 0.55, friction: 0.40, air: 0.006, walls: true,  quake: true  },
};

const TOOLS = [
  { id: "grab",    key: "1", label: "Grab",    hint: "Drag and whip any element to throw it with real spin" },
  { id: "bomb",    key: "2", label: "Blast",   hint: "Click anywhere to detonate a radial shockwave" },
  { id: "vortex",  key: "3", label: "Vortex",  hint: "Hold to pull elements into a swirling black hole" },
  { id: "repel",   key: "4", label: "Repel",   hint: "Hold to blast elements away with an air cannon" },
  { id: "pin",     key: "5", label: "Pin",     hint: "Click an element to pin or unpin it in mid-air" },
  { id: "shatter", key: "6", label: "Shatter", hint: "Click an element to slice it into 4 flying DOM shards" },
  { id: "spring",  key: "7", label: "Spring",  hint: "Drag between two elements to weld an elastic tether" },
];

let activeSession = null;

// ---------------- Procedural Web Audio Foley ----------------
class Foley {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.lastHit = 0;
  }
  ensure() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    return this.ctx;
  }
  impact(strength, mass = 1) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = performance.now();
    if (now - this.lastHit < 26) return;
    const n = Math.min(1, Math.max(0, (strength - 130) / 1100));
    if (n <= 0.04) return;
    this.lastHit = now;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const baseFreq = Math.max(70, Math.min(340, 210 / Math.pow(Math.max(0.4, mass), 0.28))) + (Math.random() - 0.5) * 35;
    osc.type = n > 0.55 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(baseFreq * (1.2 + n * 0.4), t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(42, baseFreq * 0.48), t + 0.08 + n * 0.06);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.09 * n, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.09 + n * 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.18);
  }
  blast() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + 0.34);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(620, t);
    filter.frequency.exponentialRampToValueAtTime(90, t + 0.32);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    osc.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.38);
  }
  shatter() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.14);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.setValueAtTime(2400, t);
    hp.Q.setValueAtTime(1.1, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    src.connect(hp);
    hp.connect(g);
    g.connect(ctx.destination);
    src.start(t);
  }
  ping(freq = 540) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.35, t + 0.08);
    g.gain.setValueAtTime(0.06, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.12);
  }
}

// ---------------- Math Helpers (2D OBB + SAT) ----------------
function getAxes(b) {
  const c = Math.cos(b.angle), s = Math.sin(b.angle);
  return [{ x: c, y: s }, { x: -s, y: c }];
}

function getCorners(b) {
  const c = Math.cos(b.angle), s = Math.sin(b.angle);
  const wx = c * b.hw, wy = s * b.hw;
  const hx = -s * b.hh, hy = c * b.hh;
  return [
    { x: b.x - wx - hx, y: b.y - wy - hy },
    { x: b.x + wx - hx, y: b.y + wy - hy },
    { x: b.x + wx + hx, y: b.y + wy + hy },
    { x: b.x - wx + hx, y: b.y - wy + hy },
  ];
}

function projectCorners(corners, axis) {
  let min = corners[0].x * axis.x + corners[0].y * axis.y;
  let max = min;
  for (let i = 1; i < 4; i++) {
    const p = corners[i].x * axis.x + corners[i].y * axis.y;
    if (p < min) min = p;
    if (p > max) max = p;
  }
  return [min, max];
}

function satCollide(a, b) {
  // Fast broadphase circle check
  const dx = b.x - a.x, dy = b.y - a.y;
  const rSum = a.radius + b.radius;
  if (dx * dx + dy * dy > rSum * rSum) return null;

  const cornersA = getCorners(a);
  const cornersB = getCorners(b);
  const axesA = getAxes(a);
  const axesB = getAxes(b);
  const axes = [axesA[0], axesA[1], axesB[0], axesB[1]];

  let minOverlap = Infinity;
  let bestAxis = null;

  for (let i = 0; i < 4; i++) {
    const axis = axes[i];
    const [minA, maxA] = projectCorners(cornersA, axis);
    const [minB, maxB] = projectCorners(cornersB, axis);
    const overlap = Math.min(maxA, maxB) - Math.max(minA, minB);
    if (overlap <= 0) return null;
    if (overlap < minOverlap) {
      minOverlap = overlap;
      bestAxis = axis;
    }
  }

  // Ensure normal points from A to B
  let nx = bestAxis.x, ny = bestAxis.y;
  if (dx * nx + dy * ny < 0) {
    nx = -nx;
    ny = -ny;
  }

  // Estimate contact point from deepest support vertices along normal
  let bestA = -Infinity, cAx = 0, cAy = 0, nA = 0;
  for (let i = 0; i < 4; i++) {
    const proj = cornersA[i].x * nx + cornersA[i].y * ny;
    if (proj > bestA + 2.5) {
      bestA = proj; cAx = cornersA[i].x; cAy = cornersA[i].y; nA = 1;
    } else if (Math.abs(proj - bestA) <= 2.5) {
      cAx += cornersA[i].x; cAy += cornersA[i].y; nA++;
    }
  }
  let bestB = Infinity, cBx = 0, cBy = 0, nB = 0;
  for (let i = 0; i < 4; i++) {
    const proj = cornersB[i].x * nx + cornersB[i].y * ny;
    if (proj < bestB - 2.5) {
      bestB = proj; cBx = cornersB[i].x; cBy = cornersB[i].y; nB = 1;
    } else if (Math.abs(proj - bestB) <= 2.5) {
      cBx += cornersB[i].x; cBy += cornersB[i].y; nB++;
    }
  }
  const cx = (cAx / nA + cBx / nB) * 0.5;
  const cy = (cAy / nA + cBy / nB) * 0.5;

  return { a, b, nx, ny, depth: minOverlap, cx, cy };
}

function pointInBody(px, py, b) {
  const dx = px - b.x, dy = py - b.y;
  const c = Math.cos(-b.angle), s = Math.sin(-b.angle);
  const lx = dx * c - dy * s;
  const ly = dx * s + dy * c;
  return Math.abs(lx) <= b.hw + 4 && Math.abs(ly) <= b.hh + 4;
}

// ---------------- Smart DOM Extraction ----------------
function extractElements(sourceRoot) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const root = sourceRoot?.shadowRoot || sourceRoot || document.body;
  const chosen = [];
  const chosenSet = new Set();

  function isVisible(el, rect) {
    if (rect.width < 22 || rect.height < 16) return false;
    if (rect.bottom < -40 || rect.top > vh + 40 || rect.right < -40 || rect.left > vw + 40) return false;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.05) return false;
    return true;
  }

  function hasVisualBox(el) {
    const cs = getComputedStyle(el);
    const bg = cs.backgroundColor;
    const hasBg = bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent";
    const hasBorder = (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopColor !== "transparent" && cs.borderTopColor !== "rgba(0, 0, 0, 0)") ||
                      (parseFloat(cs.borderLeftWidth) > 0 && cs.borderLeftColor !== "transparent");
    const hasShadow = cs.boxShadow && cs.boxShadow !== "none";
    const hasImg = cs.backgroundImage && cs.backgroundImage !== "none";
    return hasBg || hasBorder || hasShadow || hasImg;
  }

  function walk(el, depth) {
    if (!el || chosen.length >= MAX_BODIES || depth > 14) return;
    if (el.nodeType !== 1) return;
    const tag = el.tagName?.toUpperCase?.();
    if (!tag || SKIP_TAGS.has(tag)) return;
    if (el.classList?.contains?.("wphy-root") || el.classList?.contains?.("wphy-canvas") || el.classList?.contains?.("wphy-shard")) return;
    if (el.closest?.(".wphy-root")) return;

    let rect;
    try { rect = el.getBoundingClientRect(); } catch { return; }
    if (!isVisible(el, rect)) return;

    const area = rect.width * rect.height;
    const viewArea = vw * vh;
    const tooBig = area > viewArea * 0.28 || (rect.width > vw * 0.86 && rect.height > vh * 0.42);
    const isCardLike = el.children.length > 0 && area <= viewArea * 0.16 && area >= 2600 && rect.width <= 460 && rect.height <= 360 && hasVisualBox(el);
    const isLeafPrefer = LEAF_PREFER.has(tag) && !tooBig && area >= 520;
    const isSimple = el.children.length === 0 && area >= 400 && (el.textContent?.trim()?.length > 0 || hasVisualBox(el) || tag === "IMG" || tag === "SVG");

    // Pick crisp tangible cards, images, headings, buttons, pills without grabbing huge layout wrappers
    if (!tooBig && (isLeafPrefer || isCardLike || isSimple)) {
      // Avoid picking an ancestor if already chosen
      if (!chosenSet.has(el)) {
        chosenSet.add(el);
        chosen.push({ el, rect });
        return; // Don't recurse inside a chosen physics body!
      }
    }

    for (const child of el.children) {
      walk(child, depth + 1);
      if (chosen.length >= MAX_BODIES) return;
    }
  }

  walk(root, 0);

  // Fallback if page is sparse: grab smaller visible elements directly
  if (chosen.length < 8) {
    const all = root.querySelectorAll ? root.querySelectorAll("div, section, article, button, a, p, h1, h2, h3, img, span") : [];
    for (const el of all) {
      if (chosen.length >= 48) break;
      if (chosenSet.has(el) || el.closest?.(".wphy-root")) continue;
      let rect;
      try { rect = el.getBoundingClientRect(); } catch { continue; }
      if (!isVisible(el, rect)) continue;
      const area = rect.width * rect.height;
      if (area > vw * vh * 0.25 || area < 350) continue;
      if ([...chosenSet].some((p) => p.contains(el) || el.contains(p))) continue;
      chosenSet.add(el);
      chosen.push({ el, rect });
    }
  }

  return chosen;
}

// ---------------- Main Entry ----------------
export function openPhysics(opts = {}) {
  if (activeSession) {
    activeSession.destroy(true);
    return;
  }

  const getRoot = typeof opts.getRoot === "function" ? opts.getRoot : () => document.body;
  const sourceRoot = getRoot() || document.body;
  const extracted = extractElements(sourceRoot);

  if (extracted.length < 3) {
    toast("Not enough visible elements on this page for Gravity Lab.");
    return;
  }

  const foley = new Foley();
  let presetKey = "earth";
  const cfg = { ...PRESETS.earth, timeScale: 1, debug: false, gyro: false };
  let activeTool = "grab";
  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let running = true;
  let rafId = 0;
  let lastTime = performance.now();
  let fpsSmooth = 60;
  let shakeMag = 0;
  let contactCount = 0;

  // Store original styles for lossless restore
  const savedStyles = new Map();
  const shards = [];
  const bodies = [];
  const springs = [];
  const particles = [];
  const shockwaves = [];
  const debugContacts = [];

  // Lock body scroll smoothly while playing
  const origBodyOverflow = document.body.style.overflow;
  const origHtmlOverflow = document.documentElement.style.overflow;
  document.body.style.overflow = "hidden";
  document.documentElement.style.overflow = "hidden";

  // Build Overlay UI
  const overlay = document.createElement("div");
  overlay.className = "wphy-root";

  const canvas = document.createElement("canvas");
  canvas.className = "wphy-canvas";
  canvas.dataset.tool = activeTool;
  const ctx = canvas.getContext("2d");

  const hintEl = document.createElement("div");
  hintEl.className = "wphy-hint";
  hintEl.textContent = TOOLS[0].hint;

  const topHud = document.createElement("div");
  topHud.className = "wphy-hud-top";
  topHud.innerHTML = `
    <div class="wphy-brand"><span class="wphy-dot"></span>Gravity Lab</div>
    <div class="wphy-stats">
      <span class="wphy-stat">FPS<b id="wphy-fps">60</b></span>
      <span class="wphy-stat">Bodies<b id="wphy-bodies">${extracted.length}</b></span>
      <span class="wphy-stat">Contacts<b id="wphy-contacts">0</b></span>
      <span class="wphy-stat">Energy<b id="wphy-energy">0</b></span>
      <span class="wphy-stat">Springs<b id="wphy-springs">0</b></span>
    </div>
    <button type="button" class="wphy-exit" data-act="exit" title="Restore page (Esc)">Restore &amp; Exit</button>
  `;

  const dock = document.createElement("div");
  dock.className = "wphy-dock";
  dock.innerHTML = `
    <div class="wphy-row">
      ${TOOLS.map((t) => `<button type="button" class="wphy-btn${t.id === activeTool ? " is-active" : ""}" data-tool="${t.id}" title="${esc(t.hint)}"><span class="wphy-key">${t.key}</span>${esc(t.label)}</button>`).join("")}
      <span class="wphy-sep"></span>
      <button type="button" class="wphy-btn is-accent" data-act="domino" title="Arrange into a domino cascade and tip the first one">Dominoes</button>
      <button type="button" class="wphy-btn" data-act="rain" title="Re-drop all elements from the sky">Rain</button>
      <button type="button" class="wphy-btn" data-act="blast" title="Detonate a shockwave in the center">Boom</button>
      <button type="button" class="wphy-btn" data-act="jolt" title="Earthquake shake">Jolt</button>
      <button type="button" class="wphy-btn wphy-collapse-btn" data-act="collapse" title="Toggle sliders">Controls</button>
    </div>
    <div class="wphy-row wphy-row-presets">
      ${Object.entries(PRESETS).map(([k, p]) => `<button type="button" class="wphy-btn${k === presetKey ? " is-active" : ""}" data-preset="${k}">${esc(p.label)}</button>`).join("")}
      <span class="wphy-sep"></span>
      <button type="button" class="wphy-btn is-active" data-toggle="walls">Walls</button>
      <button type="button" class="wphy-btn" data-toggle="debug">Vectors</button>
      <button type="button" class="wphy-btn" data-toggle="sound">SFX</button>
      <button type="button" class="wphy-btn" data-toggle="gyro">Tilt</button>
      <button type="button" class="wphy-btn" data-act="unpin">Unpin All</button>
      <button type="button" class="wphy-btn" data-act="clearsprings">Snap Springs</button>
    </div>
    <div class="wphy-row wphy-row-sliders">
      <label class="wphy-slider">Gravity <input type="range" data-sl="gy" min="-1500" max="2600" step="20" value="${cfg.gy}"><b data-sv="gy">${cfg.gy}</b></label>
      <label class="wphy-slider">Bounce <input type="range" data-sl="bounce" min="0" max="1" step="0.02" value="${cfg.bounce}"><b data-sv="bounce">${cfg.bounce.toFixed(2)}</b></label>
      <label class="wphy-slider">Friction <input type="range" data-sl="friction" min="0" max="1" step="0.02" value="${cfg.friction}"><b data-sv="friction">${cfg.friction.toFixed(2)}</b></label>
      <label class="wphy-slider">Time <input type="range" data-sl="timeScale" min="0.1" max="2" step="0.05" value="${cfg.timeScale}"><b data-sv="timeScale">${cfg.timeScale.toFixed(2)}×</b></label>
    </div>
  `;

  overlay.append(canvas, topHud, hintEl, dock);
  document.body.appendChild(overlay);

  const fpsEl = topHud.querySelector("#wphy-fps");
  const bodiesEl = topHud.querySelector("#wphy-bodies");
  const contactsEl = topHud.querySelector("#wphy-contacts");
  const energyEl = topHud.querySelector("#wphy-energy");
  const springsEl = topHud.querySelector("#wphy-springs");

  function resize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    canvas.style.width = `${vw}px`;
    canvas.style.height = `${vh}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  // Save inline style & detach every extracted element into fixed screen space
  const STYLE_KEYS = [
    "position", "left", "top", "right", "bottom", "width", "height",
    "margin", "transform", "transformOrigin", "zIndex", "visibility",
    "pointerEvents", "boxSizing", "willChange", "transition", "opacity",
  ];

  // Snapshot ALL rects BEFORE mutating any DOM styles (prevents layout thrashing!)
  let nextId = 1;
  for (const { el, rect } of extracted) {
    const prev = {};
    for (const k of STYLE_KEYS) prev[k] = el.style[k];
    savedStyles.set(el, prev);

    const w = Math.max(18, rect.width);
    const h = Math.max(14, rect.height);
    const hw = w * 0.5;
    const hh = h * 0.5;
    const cx = rect.left + hw;
    const cy = rect.top + hh;
    const mass = Math.max(0.6, Math.min(18, (w * h) / 4200));
    const inertia = (mass * (w * w + h * h)) / 12;

    bodies.push({
      id: nextId++,
      el,
      x: cx,
      y: cy,
      ox: cx,
      oy: cy,
      w, h, hw, hh,
      radius: Math.hypot(hw, hh),
      angle: 0,
      vx: (Math.random() - 0.5) * 45,
      vy: (Math.random() - 0.5) * 25,
      omega: (Math.random() - 0.5) * 0.4,
      mass,
      invMass: 1 / mass,
      inertia,
      invInertia: 1 / inertia,
      pinned: false,
      isShard: false,
      shattered: false,
      color: ["#38bdf8", "#818cf8", "#34d399", "#fbbf24", "#f472b6"][nextId % 5],
    });
  }

  // Apply fixed detachment styles in one clean batch
  for (const b of bodies) {
    const s = b.el.style;
    b.el.classList.add("wphy-body");
    s.position = "fixed";
    s.left = "0px";
    s.top = "0px";
    s.right = "auto";
    s.bottom = "auto";
    s.margin = "0px";
    s.width = `${b.w}px`;
    s.height = `${b.h}px`;
    s.boxSizing = "border-box";
    s.transformOrigin = "center center";
    s.zIndex = "99970";
    s.pointerEvents = "none";
    s.transition = "none";
    s.transform = `translate3d(${(b.x - b.hw).toFixed(1)}px, ${(b.y - b.hh).toFixed(1)}px, 0) rotate(${b.angle.toFixed(4)}rad)`;
  }

  // ---------------- FX Helpers ----------------
  function spawnParticles(x, y, count, color, speed = 260, size = 3) {
    for (let i = 0; i < count; i++) {
      if (particles.length > 260) break;
      const a = Math.random() * Math.PI * 2;
      const sp = (0.25 + Math.random() * 0.85) * speed;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        size: size * (0.6 + Math.random() * 0.8),
        color,
      });
    }
  }

  function detonate(x, y, power = 1400, radius = 380) {
    shockwaves.push({ x, y, r: 8, maxR: radius, life: 0.48, maxLife: 0.48 });
    spawnParticles(x, y, 26, "#fbbf24", 460, 3.5);
    spawnParticles(x, y, 16, "#f87171", 340, 2.5);
    shakeMag = Math.min(18, shakeMag + 10);
    foley.blast();
    for (const b of bodies) {
      if (b.pinned || b.shattered) continue;
      const dx = b.x - x, dy = b.y - y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist > radius) continue;
      const falloff = Math.pow(1 - dist / radius, 1.35);
      const impulse = power * falloff;
      b.vx += (dx / dist) * impulse * b.invMass;
      b.vy += ((dy / dist) * impulse - 180 * falloff) * b.invMass;
      b.omega += ((Math.random() - 0.5) * 14 * falloff);
    }
  }

  function shatterBody(b) {
    if (b.shattered || b.isShard || b.w < 26 || b.h < 22) return false;
    if (bodies.length >= 165) {
      toast("Max shard limit reached — hit Rain or Restore to clear.");
      return false;
    }
    b.shattered = true;
    b.el.style.visibility = "hidden";
    b.pinned = true;

    const cols = 2, rows = 2;
    const sw = b.w / cols;
    const sh = b.h / rows;
    const cos = Math.cos(b.angle), sin = Math.sin(b.angle);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const clone = b.el.cloneNode(true);
        clone.classList.add("wphy-shard");
        clone.removeAttribute("id");
        const topPct = r * 50;
        const bottomPct = (1 - r) * 50;
        const leftPct = c * 50;
        const rightPct = (1 - c) * 50;
        clone.style.visibility = "visible";
        clone.style.position = "fixed";
        clone.style.left = "0px";
        clone.style.top = "0px";
        clone.style.width = `${b.w}px`;
        clone.style.height = `${b.h}px`;
        clone.style.clipPath = `inset(${topPct}% ${rightPct}% ${bottomPct}% ${leftPct}%)`;
        clone.style.transformOrigin = `${(c + 0.5) * 50}% ${(r + 0.5) * 50}%`;
        document.body.appendChild(clone);
        shards.push(clone);

        // Local center offset relative to parent center
        const lx = (c - 0.5) * sw;
        const ly = (r - 0.5) * sh;
        const wx = b.x + lx * cos - ly * sin;
        const wy = b.y + lx * sin + ly * cos;
        const mass = Math.max(0.25, b.mass / 4);
        const inertia = (mass * (sw * sw + sh * sh)) / 12;

        bodies.push({
          id: nextId++,
          el: clone,
          x: wx,
          y: wy,
          ox: b.x,
          oy: b.y,
          w: b.w,
          h: b.h,
          hw: sw * 0.5,
          hh: sh * 0.5,
          shardOffX: (c + 0.5) * sw,
          shardOffY: (r + 0.5) * sh,
          radius: Math.hypot(sw * 0.5, sh * 0.5),
          angle: b.angle,
          vx: b.vx + (lx * 4.5) + (Math.random() - 0.5) * 180,
          vy: b.vy + (ly * 4.5) - 160 + (Math.random() - 0.5) * 120,
          omega: b.omega + (Math.random() - 0.5) * 12,
          mass,
          invMass: 1 / mass,
          inertia,
          invInertia: 1 / inertia,
          pinned: false,
          isShard: true,
          shattered: false,
          color: "#38bdf8",
        });
      }
    }

    spawnParticles(b.x, b.y, 18, "#e0f2fe", 320, 2.8);
    shakeMag = Math.min(12, shakeMag + 4);
    foley.shatter();
    bodiesEl.textContent = String(bodies.filter((x) => !x.shattered).length);
    return true;
  }

  function arrangeDominoes() {
    const live = bodies.filter((b) => !b.shattered && !b.isShard).slice(0, 16);
    if (live.length < 3) return;
    springs.length = 0;
    const gap = Math.min(58, (vw - 160) / live.length);
    const startX = (vw - gap * (live.length - 1)) * 0.5;
    const floorY = vh - 12;

    // Make non-domino bodies drift out of the way softly
    const set = new Set(live);
    for (const b of bodies) {
      if (b.shattered || set.has(b)) continue;
      b.pinned = false;
      b.y = Math.min(b.y, 140);
      b.vx = (Math.random() - 0.5) * 80;
      b.vy = -60;
    }

    live.forEach((b, i) => {
      b.pinned = false;
      // Rotate tall if wider than tall
      const standAngle = b.w > b.h ? Math.PI / 2 : 0;
      const halfTall = Math.max(b.hw, b.hh);
      b.angle = standAngle;
      b.x = startX + i * gap;
      b.y = floorY - halfTall - 2;
      b.vx = 0;
      b.vy = 0;
      b.omega = 0;
    });

    // Wait one moment then push the first domino!
    setTimeout(() => {
      if (!running || !live[0]) return;
      live[0].vx = 180;
      live[0].omega = 5.4;
      foley.ping(440);
      spawnParticles(live[0].x, live[0].y - 20, 10, "#fbbf24", 180, 2.5);
    }, 320);

    toast("Domino cascade armed!");
  }

  function rainDrop() {
    for (const b of bodies) {
      if (b.shattered) continue;
      b.pinned = false;
      b.x = 40 + Math.random() * (vw - 80);
      b.y = -40 - Math.random() * vh * 0.75;
      b.vx = (Math.random() - 0.5) * 140;
      b.vy = Math.random() * 120;
      b.omega = (Math.random() - 0.5) * 4.5;
    }
    foley.ping(360);
  }

  function joltAll() {
    shakeMag = 14;
    foley.blast();
    for (const b of bodies) {
      if (b.pinned || b.shattered) continue;
      b.vx += (Math.random() - 0.5) * 520;
      b.vy -= 260 + Math.random() * 420;
      b.omega += (Math.random() - 0.5) * 11;
    }
  }

  // ---------------- Pointer Interaction ----------------
  const pointer = { x: vw / 2, y: vh / 2, down: false, body: null, localX: 0, localY: 0, prevX: 0, prevY: 0, springFrom: null };

  function pickBody(px, py) {
    for (let i = bodies.length - 1; i >= 0; i--) {
      const b = bodies[i];
      if (!b.shattered && pointInBody(px, py, b)) return b;
    }
    return null;
  }

  function onPointerDown(e) {
    if (e.button === 2) return;
    const x = e.clientX, y = e.clientY;
    pointer.x = x; pointer.y = y; pointer.prevX = x; pointer.prevY = y;
    pointer.down = true;
    canvas.setPointerCapture?.(e.pointerId);

    if (activeTool === "grab") {
      const b = pickBody(x, y);
      if (b && !b.pinned) {
        pointer.body = b;
        const dx = x - b.x, dy = y - b.y;
        const c = Math.cos(-b.angle), s = Math.sin(-b.angle);
        pointer.localX = dx * c - dy * s;
        pointer.localY = dx * s + dy * c;
      }
    } else if (activeTool === "bomb") {
      detonate(x, y);
    } else if (activeTool === "pin") {
      const b = pickBody(x, y);
      if (b) {
        b.pinned = !b.pinned;
        if (b.pinned) { b.vx = 0; b.vy = 0; b.omega = 0; }
        foley.ping(b.pinned ? 680 : 380);
        spawnParticles(x, y, 8, b.pinned ? "#fbbf24" : "#94a3b8", 160, 2.2);
      }
    } else if (activeTool === "shatter") {
      const b = pickBody(x, y);
      if (b) shatterBody(b);
    } else if (activeTool === "spring") {
      pointer.springFrom = pickBody(x, y);
    }
  }

  function onPointerMove(e) {
    pointer.prevX = pointer.x;
    pointer.prevY = pointer.y;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  }

  function onPointerUp(e) {
    if (activeTool === "spring" && pointer.springFrom) {
      const target = pickBody(e.clientX, e.clientY);
      if (target && target !== pointer.springFrom && !target.shattered) {
        const rest = Math.max(40, Math.hypot(target.x - pointer.springFrom.x, target.y - pointer.springFrom.y));
        springs.push({ a: pointer.springFrom, b: target, rest, k: 18, damp: 0.9 });
        foley.ping(580);
        springsEl.textContent = String(springs.length);
      }
      pointer.springFrom = null;
    }
    pointer.down = false;
    pointer.body = null;
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);

  // ---------------- Gyroscope Tilt Gravity ----------------
  function onDeviceOrient(e) {
    if (!cfg.gyro || e.gamma == null || e.beta == null) return;
    const gMag = Math.max(400, Math.abs(cfg.gy) || 980);
    const gx = Math.sin((Math.max(-60, Math.min(60, e.gamma)) * Math.PI) / 180) * gMag;
    const gy = Math.sin((Math.max(-60, Math.min(75, e.beta)) * Math.PI) / 180) * gMag;
    cfg.gx = gx;
    cfg.gy = gy;
  }
  window.addEventListener("deviceorientation", onDeviceOrient);

  // ---------------- Toolbar Events ----------------
  function setTool(id) {
    activeTool = id;
    canvas.dataset.tool = id;
    dock.querySelectorAll("[data-tool]").forEach((btn) => btn.classList.toggle("is-active", btn.dataset.tool === id));
    const found = TOOLS.find((t) => t.id === id);
    if (found) hintEl.textContent = found.hint;
  }

  function applyPreset(key) {
    const p = PRESETS[key];
    if (!p) return;
    presetKey = key;
    cfg.gx = p.gx; cfg.gy = p.gy; cfg.bounce = p.bounce;
    cfg.friction = p.friction; cfg.air = p.air; cfg.walls = p.walls; cfg.quake = p.quake;
    dock.querySelectorAll("[data-preset]").forEach((btn) => btn.classList.toggle("is-active", btn.dataset.preset === key));
    dock.querySelector('[data-toggle="walls"]')?.classList.toggle("is-active", cfg.walls);
    syncSliders();
    toast(`Physics: ${p.label}`);
  }

  function syncSliders() {
    for (const k of ["gy", "bounce", "friction", "timeScale"]) {
      const inp = dock.querySelector(`[data-sl="${k}"]`);
      const out = dock.querySelector(`[data-sv="${k}"]`);
      if (inp) inp.value = String(cfg[k]);
      if (out) out.textContent = k === "gy" ? String(Math.round(cfg[k])) : k === "timeScale" ? `${cfg[k].toFixed(2)}×` : cfg[k].toFixed(2);
    }
  }

  topHud.addEventListener("click", (e) => {
    if (e.target.closest('[data-act="exit"]')) destroy(true);
  });

  dock.addEventListener("click", (e) => {
    const toolBtn = e.target.closest("[data-tool]");
    if (toolBtn) return setTool(toolBtn.dataset.tool);

    const presetBtn = e.target.closest("[data-preset]");
    if (presetBtn) return applyPreset(presetBtn.dataset.preset);

    const togBtn = e.target.closest("[data-toggle]");
    if (togBtn) {
      const k = togBtn.dataset.toggle;
      if (k === "walls") { cfg.walls = !cfg.walls; togBtn.classList.toggle("is-active", cfg.walls); }
      else if (k === "debug") { cfg.debug = !cfg.debug; togBtn.classList.toggle("is-active", cfg.debug); }
      else if (k === "sound") { foley.enabled = !foley.enabled; togBtn.classList.toggle("is-active", foley.enabled); if (foley.enabled) foley.ping(520); }
      else if (k === "gyro") {
        if (!cfg.gyro && typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
          DeviceOrientationEvent.requestPermission().then((res) => {
            cfg.gyro = res === "granted";
            togBtn.classList.toggle("is-active", cfg.gyro);
          }).catch(() => toast("Gyroscope permission denied."));
        } else {
          cfg.gyro = !cfg.gyro;
          togBtn.classList.toggle("is-active", cfg.gyro);
          if (!cfg.gyro) cfg.gx = 0;
        }
      }
      return;
    }

    const actBtn = e.target.closest("[data-act]");
    if (!actBtn) return;
    const act = actBtn.dataset.act;
    if (act === "domino") arrangeDominoes();
    else if (act === "rain") rainDrop();
    else if (act === "blast") detonate(vw * 0.5, vh * 0.5, 1750, Math.min(vw, vh) * 0.65);
    else if (act === "jolt") joltAll();
    else if (act === "unpin") { bodies.forEach((b) => { if (!b.shattered) b.pinned = false; }); foley.ping(340); }
    else if (act === "clearsprings") { springs.length = 0; springsEl.textContent = "0"; foley.ping(290); }
    else if (act === "collapse") dock.classList.toggle("is-collapsed");
  });

  dock.addEventListener("input", (e) => {
    const sl = e.target.closest("[data-sl]");
    if (!sl) return;
    const k = sl.dataset.sl;
    cfg[k] = parseFloat(sl.value);
    syncSliders();
  });

  function onKey(e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); destroy(true); return; }
    if (e.altKey && (e.key === "p" || e.key === "P")) { e.preventDefault(); e.stopPropagation(); destroy(true); return; }
    if (e.target?.matches?.("input, textarea, select")) return;
    const tool = TOOLS.find((t) => t.key === e.key);
    if (tool) { e.preventDefault(); setTool(tool.id); return; }
    if (e.key === " ") { e.preventDefault(); detonate(pointer.x, pointer.y, 1500, 360); }
    else if (e.key === "r" || e.key === "R") { e.preventDefault(); rainDrop(); }
    else if (e.key === "d" || e.key === "D") { e.preventDefault(); arrangeDominoes(); }
    else if (e.key === "v" || e.key === "V") { e.preventDefault(); cfg.debug = !cfg.debug; dock.querySelector('[data-toggle="debug"]')?.classList.toggle("is-active", cfg.debug); }
  }
  window.addEventListener("keydown", onKey, true);
  window.addEventListener("resize", resize);

  // ---------------- Physics Step ----------------
  function step(rawDt) {
    const dt = Math.min(0.032, rawDt) * cfg.timeScale;
    const substeps = 2;
    const sdt = dt / substeps;
    debugContacts.length = 0;
    contactCount = 0;

    for (let sub = 0; sub < substeps; sub++) {
      // Quake seismic tremors
      let qx = 0, qy = 0;
      if (cfg.quake) {
        qx = (Math.random() - 0.5) * 900;
        qy = Math.random() < 0.08 ? -650 : 0;
        if (Math.random() < 0.04) shakeMag = Math.max(shakeMag, 6);
      }

      // 1. Apply forces & integrate velocities
      for (const b of bodies) {
        if (b.pinned || b.shattered) continue;

        b.vx += (cfg.gx + qx) * sdt;
        b.vy += (cfg.gy + qy) * sdt;

        // Vortex / Black Hole
        if (pointer.down && activeTool === "vortex") {
          const dx = pointer.x - b.x, dy = pointer.y - b.y;
          const dist = Math.hypot(dx, dy) + 28;
          const pull = 280000 / (dist * 0.72 + 120);
          const nx = dx / dist, ny = dy / dist;
          b.vx += (nx * pull - ny * pull * 0.55) * sdt;
          b.vy += (ny * pull + nx * pull * 0.55) * sdt;
          b.omega += 2.2 * sdt;
        }
        // Repulsor / Air Cannon
        else if (pointer.down && activeTool === "repel") {
          const dx = b.x - pointer.x, dy = b.y - pointer.y;
          const dist = Math.hypot(dx, dy) + 12;
          if (dist < 380) {
            const push = (1 - dist / 380) * 2600;
            b.vx += (dx / dist) * push * sdt;
            b.vy += (dy / dist) * push * sdt;
            b.omega += (Math.random() - 0.5) * 6 * sdt;
          }
        }

        // Air drag
        const drag = Math.max(0, 1 - cfg.air);
        b.vx *= drag;
        b.vy *= drag;
        b.omega *= 0.992;
      }

      // Grab spring (super responsive!)
      if (pointer.down && activeTool === "grab" && pointer.body && !pointer.body.pinned) {
        const b = pointer.body;
        const c = Math.cos(b.angle), s = Math.sin(b.angle);
        const wx = b.x + pointer.localX * c - pointer.localY * s;
        const wy = b.y + pointer.localX * s + pointer.localY * c;
        const dx = pointer.x - wx, dy = pointer.y - wy;
        const rx = wx - b.x, ry = wy - b.y;
        const fx = dx * 52 - b.vx * 6.5;
        const fy = dy * 52 - b.vy * 6.5;
        b.vx += fx * sdt;
        b.vy += fy * sdt;
        const torque = rx * fy - ry * fx;
        b.omega += torque * b.invInertia * sdt * 0.55;
      }

      // User spring tethers
      for (const sp of springs) {
        if (sp.a.shattered || sp.b.shattered) continue;
        const dx = sp.b.x - sp.a.x, dy = sp.b.y - sp.a.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const stretch = dist - sp.rest;
        const nx = dx / dist, ny = dy / dist;
        const rvx = sp.b.vx - sp.a.vx, rvy = sp.b.vy - sp.a.vy;
        const relV = rvx * nx + rvy * ny;
        const f = stretch * sp.k + relV * sp.damp;
        const fx = nx * f, fy = ny * f;
        if (!sp.a.pinned) { sp.a.vx += fx * sp.a.invMass * sdt; sp.a.vy += fy * sp.a.invMass * sdt; }
        if (!sp.b.pinned) { sp.b.vx -= fx * sp.b.invMass * sdt; sp.b.vy -= fy * sp.b.invMass * sdt; }
      }

      // 2. Integrate positions
      for (const b of bodies) {
        if (b.pinned || b.shattered) continue;
        b.x += b.vx * sdt;
        b.y += b.vy * sdt;
        b.angle += b.omega * sdt;
      }

      // 3. Detect OBB-vs-OBB collisions
      const manifolds = [];
      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i];
        if (a.shattered) continue;
        for (let j = i + 1; j < bodies.length; j++) {
          const b = bodies[j];
          if (b.shattered || (a.pinned && b.pinned)) continue;
          const m = satCollide(a, b);
          if (m) manifolds.push(m);
        }
      }
      contactCount = Math.max(contactCount, manifolds.length);

      // 4. Sequential impulse resolution
      for (let it = 0; it < 4; it++) {
        for (const m of manifolds) {
          const { a, b, nx, ny, cx, cy } = m;
          const rax = cx - a.x, ray = cy - a.y;
          const rbx = cx - b.x, rby = cy - b.y;

          const vax = a.vx - a.omega * ray;
          const vay = a.vy + a.omega * rax;
          const vbx = b.vx - b.omega * rby;
          const vby = b.vy + b.omega * rbx;

          const rvx = vbx - vax;
          const rvy = vby - vay;
          const velAlongN = rvx * nx + rvy * ny;
          if (velAlongN > 0) continue;

          const raCrossN = rax * ny - ray * nx;
          const rbCrossN = rbx * ny - rby * nx;
          const invMassSum = (a.pinned ? 0 : a.invMass + raCrossN * raCrossN * a.invInertia) +
                             (b.pinned ? 0 : b.invMass + rbCrossN * rbCrossN * b.invInertia);
          if (invMassSum === 0) continue;

          const e = Math.abs(velAlongN) < 42 ? 0 : cfg.bounce;
          const j = (-(1 + e) * velAlongN) / invMassSum;
          const ix = j * nx, iy = j * ny;

          if (!a.pinned) {
            a.vx -= ix * a.invMass;
            a.vy -= iy * a.invMass;
            a.omega -= (rax * iy - ray * ix) * a.invInertia;
          }
          if (!b.pinned) {
            b.vx += ix * b.invMass;
            b.vy += iy * b.invMass;
            b.omega += (rbx * iy - rby * ix) * b.invInertia;
          }

          if (it === 0 && sub === 0 && Math.abs(velAlongN) > 175) {
            foley.impact(Math.abs(velAlongN), Math.min(a.mass, b.mass));
          }

          // Coulomb friction impulse
          let tx = rvx - velAlongN * nx;
          let ty = rvy - velAlongN * ny;
          const tLen = Math.hypot(tx, ty);
          if (tLen > 1e-4) {
            tx /= tLen; ty /= tLen;
            const raCrossT = rax * ty - ray * tx;
            const rbCrossT = rbx * ty - rby * tx;
            const invMassT = (a.pinned ? 0 : a.invMass + raCrossT * raCrossT * a.invInertia) +
                             (b.pinned ? 0 : b.invMass + rbCrossT * rbCrossT * b.invInertia);
            const jt = -(rvx * tx + rvy * ty) / (invMassT || 1);
            const mu = cfg.friction;
            const fImp = Math.abs(jt) < j * mu ? jt : -j * mu * Math.sign(jt);
            const fx = fImp * tx, fy = fImp * ty;
            if (!a.pinned) {
              a.vx -= fx * a.invMass;
              a.vy -= fy * a.invMass;
              a.omega -= (rax * fy - ray * fx) * a.invInertia;
            }
            if (!b.pinned) {
              b.vx += fx * b.invMass;
              b.vy += fy * b.invMass;
              b.omega += (rbx * fy - rby * fx) * b.invInertia;
            }
          }
        }
      }

      // 5. Positional correction (Baumgarte slop)
      for (const m of manifolds) {
        const { a, b, nx, ny, depth } = m;
        const slop = 0.4;
        const percent = 0.55;
        const invSum = (a.pinned ? 0 : a.invMass) + (b.pinned ? 0 : b.invMass);
        if (invSum === 0) continue;
        const corr = (Math.max(depth - slop, 0) / invSum) * percent;
        if (!a.pinned) { a.x -= nx * corr * a.invMass; a.y -= ny * corr * a.invMass; }
        if (!b.pinned) { b.x += nx * corr * b.invMass; b.y += ny * corr * b.invMass; }
        if (sub === substeps - 1 && cfg.debug) debugContacts.push(m);
      }

      // 6. Viewport wall/floor/ceiling collisions (exact rotated corners!)
      if (cfg.walls) {
        const pad = 6;
        const topWall = pad;
        const bottomWall = vh - pad;
        const leftWall = pad;
        const rightWall = vw - pad;

        for (const b of bodies) {
          if (b.pinned || b.shattered) continue;
          const corners = getCorners(b);
          const checkWall = (nx, ny, maxPen, cx, cy) => {
            if (maxPen <= 0) return;
            b.x += nx * maxPen;
            b.y += ny * maxPen;
            const rx = cx - b.x, ry = cy - b.y;
            const vx = b.vx - b.omega * ry;
            const vy = b.vy + b.omega * rx;
            const vn = vx * nx + vy * ny;
            if (vn >= 0) return;
            const rCrossN = rx * ny - ry * nx;
            const invM = b.invMass + rCrossN * rCrossN * b.invInertia;
            const e = Math.abs(vn) < 55 ? 0 : cfg.bounce;
            const j = (-(1 + e) * vn) / invM;
            b.vx += nx * j * b.invMass;
            b.vy += ny * j * b.invMass;
            b.omega += rCrossN * j * b.invInertia;

            // Floor/wall friction
            const tx = -ny, ty = nx;
            const vt = vx * tx + vy * ty;
            const rCrossT = rx * ty - ry * tx;
            const invT = b.invMass + rCrossT * rCrossT * b.invInertia;
            let jt = -vt / invT;
            const maxJt = j * cfg.friction;
            jt = Math.max(-maxJt, Math.min(maxJt, jt));
            b.vx += tx * jt * b.invMass;
            b.vy += ty * jt * b.invMass;
            b.omega += rCrossT * jt * b.invInertia;

            if (sub === 0 && Math.abs(vn) > 210) foley.impact(Math.abs(vn), b.mass);
          };

          // Bottom
          let pen = 0, cx = 0, cy = 0, cnt = 0;
          for (const c of corners) if (c.y > bottomWall) { pen = Math.max(pen, c.y - bottomWall); cx += c.x; cy += c.y; cnt++; }
          if (cnt) checkWall(0, -1, pen, cx / cnt, cy / cnt);

          // Top
          pen = 0; cx = 0; cy = 0; cnt = 0;
          for (const c of corners) if (c.y < topWall) { pen = Math.max(pen, topWall - c.y); cx += c.x; cy += c.y; cnt++; }
          if (cnt) checkWall(0, 1, pen, cx / cnt, cy / cnt);

          // Left
          pen = 0; cx = 0; cy = 0; cnt = 0;
          for (const c of corners) if (c.x < leftWall) { pen = Math.max(pen, leftWall - c.x); cx += c.x; cy += c.y; cnt++; }
          if (cnt) checkWall(1, 0, pen, cx / cnt, cy / cnt);

          // Right
          pen = 0; cx = 0; cy = 0; cnt = 0;
          for (const c of corners) if (c.x > rightWall) { pen = Math.max(pen, c.x - rightWall); cx += c.x; cy += c.y; cnt++; }
          if (cnt) checkWall(-1, 0, pen, cx / cnt, cy / cnt);
        }
      }
    }
  }

  // ---------------- Render ----------------
  function render(dt) {
    // Sync real DOM transforms
    let sx = 0, sy = 0;
    if (shakeMag > 0.2) {
      sx = (Math.random() - 0.5) * shakeMag * 2;
      sy = (Math.random() - 0.5) * shakeMag * 2;
      shakeMag *= 0.86;
    } else shakeMag = 0;

    let totalKE = 0;
    for (const b of bodies) {
      if (b.shattered) continue;
      if (b.isShard) {
        const tx = b.x - b.shardOffX + sx;
        const ty = b.y - b.shardOffY + sy;
        b.el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${b.angle.toFixed(4)}rad)`;
      } else {
        const tx = b.x - b.hw + sx;
        const ty = b.y - b.hh + sy;
        b.el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${b.angle.toFixed(4)}rad)`;
      }
      totalKE += 0.5 * b.mass * (b.vx * b.vx + b.vy * b.vy) + 0.5 * b.inertia * b.omega * b.omega;
    }

    // Clear FX canvas
    ctx.clearRect(0, 0, vw, vh);

    // Draw subtle screen border when walls are on
    if (cfg.walls) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
      ctx.lineWidth = 2;
      ctx.strokeRect(5, 5, vw - 10, vh - 10);
    }

    // Draw Springs
    for (const sp of springs) {
      if (sp.a.shattered || sp.b.shattered) continue;
      const dist = Math.hypot(sp.b.x - sp.a.x, sp.b.y - sp.a.y);
      const strain = Math.min(1, Math.abs(dist - sp.rest) / 180);
      ctx.strokeStyle = strain > 0.6 ? "#fb7185" : strain > 0.25 ? "#fbbf24" : "#38bdf8";
      ctx.lineWidth = 2.6 - strain * 0.8;
      ctx.beginPath();
      const segs = 12;
      const dx = (sp.b.x - sp.a.x) / segs, dy = (sp.b.y - sp.a.y) / segs;
      const nx = -dy, ny = dx;
      const nLen = Math.hypot(nx, ny) || 1;
      const amp = Math.max(2, (1 - strain) * 8);
      for (let i = 0; i <= segs; i++) {
        const px = sp.a.x + dx * i + (i > 0 && i < segs ? (nx / nLen) * (i % 2 ? amp : -amp) : 0);
        const py = sp.a.y + dy * i + (i > 0 && i < segs ? (ny / nLen) * (i % 2 ? amp : -amp) : 0);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Active spring preview line
    if (activeTool === "spring" && pointer.down && pointer.springFrom) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(pointer.springFrom.x, pointer.springFrom.y);
      ctx.lineTo(pointer.x, pointer.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Grab tether line
    if (activeTool === "grab" && pointer.down && pointer.body) {
      const b = pointer.body;
      const c = Math.cos(b.angle), s = Math.sin(b.angle);
      const wx = b.x + pointer.localX * c - pointer.localY * s;
      const wy = b.y + pointer.localX * s + pointer.localY * c;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.9)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(pointer.x, pointer.y);
      ctx.stroke();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.arc(wx, wy, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    // Vortex visual
    if (activeTool === "vortex" && pointer.down) {
      const grad = ctx.createRadialGradient(pointer.x, pointer.y, 4, pointer.x, pointer.y, 120);
      grad.addColorStop(0, "rgba(15, 23, 42, 0.92)");
      grad.addColorStop(0.28, "rgba(99, 102, 241, 0.55)");
      grad.addColorStop(0.55, "rgba(56, 189, 248, 0.18)");
      grad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(pointer.x, pointer.y, 120, 0, Math.PI * 2); ctx.fill();
      if (Math.random() < 0.7) {
        const a = Math.random() * Math.PI * 2;
        particles.push({
          x: pointer.x + Math.cos(a) * 90,
          y: pointer.y + Math.sin(a) * 90,
          vx: -Math.cos(a) * 140 - Math.sin(a) * 120,
          vy: -Math.sin(a) * 140 + Math.cos(a) * 120,
          life: 0.4, maxLife: 0.4, size: 2.2, color: "#a5b4fc",
        });
      }
    }

    // Repel visual
    if (activeTool === "repel" && pointer.down) {
      const t = (performance.now() * 0.004) % 1;
      for (let i = 0; i < 2; i++) {
        const r = ((t + i * 0.5) % 1) * 180;
        ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - r / 180) * 0.45})`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(pointer.x, pointer.y, r, 0, Math.PI * 2); ctx.stroke();
      }
    }

    // Pin markers
    for (const b of bodies) {
      if (!b.pinned || b.shattered) continue;
      ctx.fillStyle = "#f59e0b";
      ctx.strokeStyle = "#fef3c7";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(b.x, b.y, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Debug Vector Overlay (OBB wireframes, velocity arrows, contacts)
    if (cfg.debug) {
      for (const b of bodies) {
        if (b.shattered) continue;
        const corners = getCorners(b);
        ctx.strokeStyle = b.pinned ? "rgba(251, 191, 36, 0.8)" : "rgba(52, 211, 153, 0.72)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(corners[0].x, corners[0].y);
        for (let i = 1; i < 4; i++) ctx.lineTo(corners[i].x, corners[i].y);
        ctx.closePath();
        ctx.stroke();
        // Velocity vector
        ctx.strokeStyle = "rgba(56, 189, 248, 0.9)";
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x + b.vx * 0.08, b.y + b.vy * 0.08);
        ctx.stroke();
        ctx.fillStyle = "#f472b6";
        ctx.beginPath(); ctx.arc(b.x, b.y, 2.5, 0, Math.PI * 2); ctx.fill();
      }
      for (const m of debugContacts) {
        ctx.fillStyle = "#f43f5e";
        ctx.beginPath(); ctx.arc(m.cx, m.cy, 4, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.life -= dt;
      if (s.life <= 0) { shockwaves.splice(i, 1); continue; }
      const p = 1 - s.life / s.maxLife;
      const r = s.maxR * (1 - Math.pow(1 - p, 3));
      ctx.strokeStyle = `rgba(251, 191, 36, ${(1 - p) * 0.85})`;
      ctx.lineWidth = 6 * (1 - p) + 1;
      ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, Math.PI * 2); ctx.stroke();
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 420 * dt;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Telemetry
    fpsEl.textContent = String(Math.round(fpsSmooth));
    contactsEl.textContent = String(contactCount);
    energyEl.textContent = `${(totalKE / 100000).toFixed(1)}k`;
  }

  function loop(now) {
    if (!running) return;
    const rawDt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (rawDt > 0.001) fpsSmooth = fpsSmooth * 0.9 + (1 / rawDt) * 0.1;
    step(rawDt);
    render(rawDt);
    rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);

  function destroy(showToast = false) {
    if (!running) return;
    running = false;
    cancelAnimationFrame(rafId);
    window.removeEventListener("keydown", onKey, true);
    window.removeEventListener("resize", resize);
    window.removeEventListener("deviceorientation", onDeviceOrient);

    // Restore every original DOM element losslessly
    for (const [el, prev] of savedStyles.entries()) {
      el.classList.remove("wphy-body");
      for (const k of STYLE_KEYS) el.style[k] = prev[k];
    }
    // Remove cloned shards
    for (const sh of shards) sh.remove();
    // Remove overlay & restore scrolling
    overlay.remove();
    document.body.style.overflow = origBodyOverflow;
    document.documentElement.style.overflow = origHtmlOverflow;
    if (foley.ctx) foley.ctx.close().catch(() => {});
    activeSession = null;
    if (showToast) toast("Page restored.");
  }

  activeSession = { destroy };
  toast(`Gravity Lab active — ${extracted.length} live elements detached. Press Esc to restore.`);
  return activeSession;
}
