// Kitsune Garden — Karesansui Sand & Shrine Sandbox
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

const KEYS = {
  state: "kitsuneGarden.state",
  prefs: "kitsuneGarden.prefs",
};

const loadJSON = (k, fb) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } };
const saveJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const MOODS = {
  morning: { sandBase: [224, 217, 203], ridgeHi: 28, ridgeLo: 28, tint: [255, 250, 240, 0.08], glow: 0.15 },
  dusk:    { sandBase: [200, 184, 162], ridgeHi: 30, ridgeLo: 34, tint: [242, 168, 92, 0.08],  glow: 0.72 },
  night:   { sandBase: [118, 128, 146], ridgeHi: 26, ridgeLo: 36, tint: [32, 50, 88, 0.24],   glow: 1.0  },
  sakura:  { sandBase: [212, 194, 192], ridgeHi: 26, ridgeLo: 32, tint: [244, 168, 188, 0.09], glow: 0.65 },
  newyear: { sandBase: [110, 100, 132], ridgeHi: 36, ridgeLo: 34, tint: [251, 191, 36, 0.14],  glow: 1.15 },
};

const DEFAULT_PROPS = [
  { id: "p1", type: "rock",    nx: 0.24, ny: 0.42, scale: 1.15, seed: 1.2 },
  { id: "p2", type: "rock",    nx: 0.29, ny: 0.50, scale: 0.72, seed: 2.8 },
  { id: "p3", type: "lantern", nx: 0.76, ny: 0.34, scale: 1.0,  seed: 0.4 },
  { id: "p4", type: "torii",   nx: 0.52, ny: 0.26, scale: 1.0,  seed: 0.9 },
  { id: "p5", type: "basin",   nx: 0.68, ny: 0.68, scale: 1.0,  seed: 1.7 },
  { id: "p6", type: "bamboo",  nx: 0.14, ny: 0.22, scale: 1.05, seed: 3.1 },
];

const prefs = { mood: "dusk", sound: true, ...loadJSON(KEYS.prefs, {}) };
const saved = loadJSON(KEYS.state, null);

let props = Array.isArray(saved?.props) ? saved.props : DEFAULT_PROPS.map((p) => ({ ...p }));
let tool = "rake-fine";
let placeType = null;
let dragProp = null;
let isDown = false;
let lastPt = null;
let strokeCount = Number(saved?.strokes || 0);

// Canvas & heightfield
const sandCanvas = $("#sand-canvas");
const sCtx = sandCanvas.getContext("2d");
const fxCanvas = $("#fx-canvas");
const fCtx = fxCanvas.getContext("2d");
const wrap = $(".canvas-wrap");

const CELL = 2; // 2px heightfield cell for crisp ridges + 60fps
let W = 0, H = 0, GW = 0, GH = 0;
let heightField = null;
let grainField = null;
let imgData = null;

// Ambient particles (petals / fireflies)
let particles = [];

// ==================== AUDIO ====================
let audioCtx = null;
let rakeNoiseBuf = null;
let lastRakeSound = 0;
function ensureAudio() {
  if (!prefs.sound) return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  return audioCtx;
}
function playRakeTick() {
  const nowMs = performance.now();
  if (nowMs - lastRakeSound < 90) return;
  lastRakeSound = nowMs;
  const ctx = ensureAudio();
  if (!ctx) return;
  const dur = 0.09;
  if (!rakeNoiseBuf || rakeNoiseBuf.sampleRate !== ctx.sampleRate) {
    rakeNoiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = rakeNoiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  }
  const src = ctx.createBufferSource();
  src.buffer = rakeNoiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = tool === "rake-wide" ? 720 : tool === "smooth" ? 480 : 1150;
  bp.Q.value = 1.4;
  const g = ctx.createGain();
  g.gain.value = 0.04;
  src.connect(bp); bp.connect(g); g.connect(ctx.destination);
  src.start();
}
function playStoneClack(pitch = 190) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(pitch, now);
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.45, now + 0.14);
  g.gain.setValueAtTime(0.001, now);
  g.gain.exponentialRampToValueAtTime(0.11, now + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
  osc.connect(g); g.connect(ctx.destination);
  osc.start(now); osc.stop(now + 0.2);
}
function playChime(freq = 523.25) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(0.07, now + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
  osc.connect(g); g.connect(ctx.destination);
  osc.start(now); osc.stop(now + 0.95);
}

// ==================== HEIGHTFIELD & SHADING ====================
function initBuffers() {
  const rect = wrap.getBoundingClientRect();
  W = Math.max(320, Math.round(rect.width));
  H = Math.max(220, Math.round(rect.height));
  GW = Math.ceil(W / CELL);
  GH = Math.ceil(H / CELL);

  sandCanvas.width = GW;
  sandCanvas.height = GH;
  fxCanvas.width = W;
  fxCanvas.height = H;

  heightField = new Float32Array(GW * GH);
  grainField = new Float32Array(GW * GH);
  for (let i = 0; i < grainField.length; i++) grainField[i] = (Math.random() - 0.5) * 9;
  imgData = sCtx.createImageData(GW, GH);

  fillWavePattern();
  haloAllStones(false);
  renderSandRegion(0, 0, GW - 1, GH - 1);
  resetParticles();
}

function renderSandRegion(x0, y0, x1, y1) {
  const m = MOODS[prefs.mood] || MOODS.dusk;
  const [br, bg, bb] = m.sandBase;
  const [tr, tg, tb, ta] = m.tint;
  const data = imgData.data;

  const sx0 = Math.max(1, x0 | 0);
  const sy0 = Math.max(1, y0 | 0);
  const sx1 = Math.min(GW - 2, x1 | 0);
  const sy1 = Math.min(GH - 2, y1 | 0);

  for (let y = sy0; y <= sy1; y++) {
    const row = y * GW;
    for (let x = sx0; x <= sx1; x++) {
      const i = row + x;
      const dx = heightField[i + 1] - heightField[i - 1];
      const dy = heightField[i + GW] - heightField[i - GW];
      // Directional raking light from upper-left
      const shade = (-dx * 0.65 - dy * 0.85) * 1.1;
      const delta = shade >= 0 ? shade * m.ridgeHi : shade * m.ridgeLo;
      const g = grainField[i];
      const idx = i * 4;
      let r = br + delta + g;
      let gr = bg + delta + g;
      let b = bb + delta + g;
      // Blend mood tint softly
      r = r * (1 - ta) + tr * ta;
      gr = gr * (1 - ta) + tg * ta;
      b = b * (1 - ta) + tb * ta;
      data[idx] = Math.max(0, Math.min(255, r));
      data[idx + 1] = Math.max(0, Math.min(255, gr));
      data[idx + 2] = Math.max(0, Math.min(255, b));
      data[idx + 3] = 255;
    }
  }
  sCtx.putImageData(imgData, 0, 0, sx0, sy0, sx1 - sx0 + 1, sy1 - sy0 + 1);
}

function fillParallelPattern() {
  for (let y = 0; y < GH; y++) {
    const v = Math.sin(y * 0.62) * 0.65;
    const row = y * GW;
    for (let x = 0; x < GW; x++) heightField[row + x] = v;
  }
  renderSandRegion(0, 0, GW - 1, GH - 1);
}

function fillWavePattern() {
  for (let y = 0; y < GH; y++) {
    const row = y * GW;
    for (let x = 0; x < GW; x++) {
      const wave = Math.sin(x * 0.045) * 12;
      heightField[row + x] = Math.sin((y + wave) * 0.56) * 0.68;
    }
  }
  renderSandRegion(0, 0, GW - 1, GH - 1);
}

function stampHalo(px, py, radius) {
  const gx = px / CELL;
  const gy = py / CELL;
  const inner = radius / CELL;
  const outer = inner + 28;
  const x0 = Math.max(1, Math.floor(gx - outer));
  const x1 = Math.min(GW - 2, Math.ceil(gx + outer));
  const y0 = Math.max(1, Math.floor(gy - outer));
  const y1 = Math.min(GH - 2, Math.ceil(gy + outer));

  for (let y = y0; y <= y1; y++) {
    const dy = y - gy;
    const row = y * GW;
    for (let x = x0; x <= x1; x++) {
      const dx = x - gx;
      const dist = Math.hypot(dx, dy);
      if (dist >= inner * 0.7 && dist <= outer) {
        const blend = dist < outer - 6 ? 1 : (outer - dist) / 6;
        const target = Math.sin((dist - inner) * 0.72) * 0.78;
        heightField[row + x] = heightField[row + x] * (1 - blend) + target * blend;
      }
    }
  }
  renderSandRegion(x0 - 2, y0 - 2, x1 + 2, y1 + 2);
}

function haloAllStones(play = true) {
  for (const p of props) {
    const rad = p.type === "rock" ? 34 * p.scale : p.type === "basin" ? 26 * p.scale : p.type === "lantern" ? 22 * p.scale : p.type === "flat" ? 22 * p.scale : 0;
    if (rad > 0) stampHalo(p.nx * W, p.ny * H, rad);
  }
  if (play) { playChime(440); showToast("Concentric ripples raked around stones"); }
}

function rakeSegment(ax, ay, bx, by) {
  const dist = Math.hypot(bx - ax, by - ay);
  if (dist < 1) return;
  const nx = -(by - ay) / dist;
  const ny = (bx - ax) / dist;
  const steps = Math.ceil(dist / 1.5);

  const isWide = tool === "rake-wide";
  const isSmooth = tool === "smooth";
  const halfSpan = isWide ? 24 : isSmooth ? 22 : 14;
  const toothFreq = isWide ? 0.42 : 0.72;

  let minX = GW, minY = GH, maxX = 0, maxY = 0;
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const cx = (ax + (bx - ax) * t) / CELL;
    const cy = (ay + (by - ay) * t) / CELL;
    for (let o = -halfSpan; o <= halfSpan; o += 0.9) {
      const gx = Math.round(cx + nx * o);
      const gy = Math.round(cy + ny * o);
      if (gx < 1 || gx >= GW - 1 || gy < 1 || gy >= GH - 1) continue;
      const idx = gy * GW + gx;
      const edge = 1 - Math.abs(o) / (halfSpan + 1);
      if (isSmooth) {
        heightField[idx] *= 1 - edge * 0.42;
      } else {
        const target = Math.sin(o * toothFreq) * 0.85;
        heightField[idx] = heightField[idx] * (1 - edge * 0.65) + target * (edge * 0.65);
      }
      if (gx < minX) minX = gx;
      if (gx > maxX) maxX = gx;
      if (gy < minY) minY = gy;
      if (gy > maxY) maxY = gy;
    }
  }
  renderSandRegion(minX - 2, minY - 2, maxX + 2, maxY + 2);
  playRakeTick();
}

// ==================== PROPS DRAWING ====================
function propRadius(p) {
  const s = p.scale || 1;
  return { rock: 30 * s, flat: 22 * s, lantern: 20 * s, torii: 38 * s, bamboo: 26 * s, basin: 24 * s }[p.type] || 24;
}

function drawProp(ctx, p, t) {
  const x = p.nx * W;
  const y = p.ny * H;
  const s = p.scale || 1;
  const glow = MOODS[prefs.mood]?.glow ?? 0.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  // Soft ground shadow
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  ctx.ellipse(6, 12, 26, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  if (p.type === "rock") {
    const g = ctx.createRadialGradient(-8, -10, 4, 0, 0, 32);
    g.addColorStop(0, "#7b7a78");
    g.addColorStop(0.55, "#4f4e4d");
    g.addColorStop(1, "#2f2e2d");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-26, 8);
    ctx.bezierCurveTo(-30, -14, -10, -26, 10, -22);
    ctx.bezierCurveTo(28, -16, 30, 6, 20, 14);
    ctx.bezierCurveTo(4, 18, -14, 18, -26, 8);
    ctx.closePath();
    ctx.fill();
    // Moss patch
    ctx.fillStyle = "rgba(92, 134, 82, 0.72)";
    ctx.beginPath();
    ctx.ellipse(-6, -12, 12, 7, -0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.type === "flat") {
    ctx.fillStyle = "#6b6963";
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 14, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (p.type === "lantern") {
    // Stone base & pillar
    ctx.fillStyle = "#5c5955";
    ctx.fillRect(-10, 4, 20, 8);
    ctx.fillRect(-5, -8, 10, 14);
    // Warm glow
    if (glow > 0.2) {
      const pulse = 0.88 + 0.12 * Math.sin(t * 2.4 + p.seed * 5);
      const rg = ctx.createRadialGradient(0, -14, 2, 0, -14, 46 * pulse);
      rg.addColorStop(0, `rgba(255, 210, 120, ${0.55 * glow})`);
      rg.addColorStop(0.5, `rgba(245, 160, 72, ${0.18 * glow})`);
      rg.addColorStop(1, "rgba(245, 160, 72, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, -14, 46 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }
    // Firebox
    ctx.fillStyle = glow > 0.25 ? "#ffd479" : "#d9b98b";
    ctx.fillRect(-7, -18, 14, 11);
    ctx.strokeStyle = "#413e3a";
    ctx.lineWidth = 2;
    ctx.strokeRect(-7, -18, 14, 11);
    // Curved roof
    ctx.fillStyle = "#4d4b48";
    ctx.beginPath();
    ctx.moveTo(-18, -16);
    ctx.quadraticCurveTo(0, -34, 18, -16);
    ctx.closePath();
    ctx.fill();
  } else if (p.type === "torii") {
    // Vermilion shrine gate
    ctx.fillStyle = "#b93d2d";
    ctx.fillRect(-24, -22, 7, 36);
    ctx.fillRect(17, -22, 7, 36);
    ctx.fillRect(-29, -12, 58, 5);
    ctx.fillStyle = "#c94635";
    ctx.beginPath();
    ctx.moveTo(-36, -24);
    ctx.quadraticCurveTo(0, -32, 36, -24);
    ctx.lineTo(32, -17);
    ctx.quadraticCurveTo(0, -23, -32, -17);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#2b2220";
    ctx.fillRect(-5, -22, 10, 12);
    ctx.fillStyle = "#f0c16a";
    ctx.fillRect(-2, -19, 4, 6);
  } else if (p.type === "basin") {
    ctx.fillStyle = "#5b5c58";
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3f7680";
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    // Water shimmer
    ctx.strokeStyle = "rgba(190, 236, 245, 0.45)";
    ctx.lineWidth = 1.2;
    const r = 4 + ((t * 6 + p.seed * 4) % 8);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    // Bamboo ladle
    ctx.strokeStyle = "#9b7b4d";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, -16);
    ctx.lineTo(18, -6);
    ctx.stroke();
  } else if (p.type === "bamboo") {
    ctx.strokeStyle = "#5d874b";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    for (const [dx, dy, len] of [[-10, 4, 34], [0, 8, 42], [11, 2, 30]]) {
      const sway = Math.sin(t * 1.4 + dx) * 2;
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.quadraticCurveTo(dx + sway, dy - len * 0.5, dx + sway * 1.8, dy - len);
      ctx.stroke();
      ctx.fillStyle = "#76a460";
      ctx.beginPath();
      ctx.ellipse(dx + sway * 1.6 + 8, dy - len + 6, 9, 3.2, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(dx + sway * 1.6 - 7, dy - len + 12, 8, 3, 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ==================== PARTICLES ====================
function resetParticles() {
  const count = prefs.mood === "sakura" ? 26 : prefs.mood === "night" ? 18 : 0;
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    vx: 0.35 + Math.random() * 0.45,
    vy: 0.3 + Math.random() * 0.5,
    r: 2 + Math.random() * 3.5,
    ph: Math.random() * Math.PI * 2,
  }));
}

function renderFX() {
  const t = performance.now() * 0.001;
  fCtx.clearRect(0, 0, W, H);
  // Sort by y for natural depth
  const sorted = props.slice().sort((a, b) => a.ny - b.ny);
  for (const p of sorted) drawProp(fCtx, p, t);

  if (prefs.mood === "sakura") {
    for (const pt of particles) {
      pt.x += pt.vx + Math.sin(t + pt.ph) * 0.28;
      pt.y += pt.vy;
      if (pt.x > W + 10) pt.x = -10;
      if (pt.y > H + 10) pt.y = -10;
      fCtx.save();
      fCtx.translate(pt.x, pt.y);
      fCtx.rotate(t + pt.ph);
      fCtx.fillStyle = "rgba(255, 198, 214, 0.82)";
      fCtx.beginPath();
      fCtx.ellipse(0, 0, pt.r * 1.4, pt.r * 0.8, 0, 0, Math.PI * 2);
      fCtx.fill();
      fCtx.restore();
    }
  } else if (prefs.mood === "night") {
    for (const pt of particles) {
      pt.x += Math.sin(t * 0.6 + pt.ph) * 0.3;
      pt.y += Math.cos(t * 0.5 + pt.ph) * 0.22;
      const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.8 + pt.ph));
      fCtx.fillStyle = `rgba(248, 212, 122, ${a})`;
      fCtx.beginPath();
      fCtx.arc(pt.x, pt.y, pt.r * 0.55, 0, Math.PI * 2);
      fCtx.fill();
    }
  } else if (prefs.mood === "newyear") {
    const nyCols = ["253,230,138", "251,191,36", "244,114,182", "165,243,252", "255,247,237"];
    particles.forEach((pt, idx) => {
      pt.x += Math.sin(t * 0.8 + pt.ph) * 0.45;
      pt.y -= 0.18 + (idx % 3) * 0.08;
      if (pt.y < -12) { pt.y = H + 10; pt.x = Math.random() * W; }
      const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 3.1 + pt.ph));
      const c = nyCols[idx % nyCols.length];
      fCtx.fillStyle = `rgba(${c}, ${twinkle})`;
      fCtx.beginPath();
      fCtx.arc(pt.x, pt.y, pt.r * (idx % 4 === 0 ? 0.9 : 0.6), 0, Math.PI * 2);
      fCtx.fill();
      if (idx % 5 === 0 && twinkle > 0.72) {
        fCtx.strokeStyle = `rgba(${c}, ${twinkle * 0.65})`;
        fCtx.lineWidth = 1;
        fCtx.beginPath();
        fCtx.moveTo(pt.x - 5, pt.y); fCtx.lineTo(pt.x + 5, pt.y);
        fCtx.moveTo(pt.x, pt.y - 5); fCtx.lineTo(pt.x, pt.y + 5);
        fCtx.stroke();
      }
    });
  }
  requestAnimationFrame(renderFX);
}

// ==================== POINTER INTERACTION ====================
function getPt(e) {
  const rect = sandCanvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

function hitProp(x, y) {
  for (let i = props.length - 1; i >= 0; i--) {
    const p = props[i];
    if (Math.hypot(x - p.nx * W, y - p.ny * H) <= propRadius(p)) return p;
  }
  return null;
}

sandCanvas.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  const pt = getPt(e);
  const hit = hitProp(pt.x, pt.y);
  if (hit) {
    props = props.filter((p) => p.id !== hit.id);
    playStoneClack(150);
    saveState();
    showToast("Object removed");
  }
});

sandCanvas.addEventListener("pointerdown", (e) => {
  if (e.button === 2) return;
  const pt = getPt(e);
  if (e.shiftKey) {
    const hit = hitProp(pt.x, pt.y);
    if (hit) {
      props = props.filter((p) => p.id !== hit.id);
      playStoneClack(150);
      saveState();
    }
    return;
  }

  if (placeType) {
    const p = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type: placeType,
      nx: Math.max(0.05, Math.min(0.95, pt.x / W)),
      ny: Math.max(0.06, Math.min(0.94, pt.y / H)),
      scale: placeType === "rock" ? 0.8 + Math.random() * 0.45 : 1.0,
      seed: Math.random() * 5,
    };
    props.push(p);
    if (["rock", "lantern", "basin", "flat"].includes(placeType)) stampHalo(pt.x, pt.y, propRadius(p) + 4);
    playStoneClack(placeType === "basin" ? 310 : placeType === "rock" ? 175 : 230);
    saveState();
    return;
  }

  if (tool === "move") {
    dragProp = hitProp(pt.x, pt.y);
    isDown = !!dragProp;
    if (dragProp) sandCanvas.setPointerCapture(e.pointerId);
    return;
  }

  isDown = true;
  lastPt = pt;
  sandCanvas.setPointerCapture(e.pointerId);
});

sandCanvas.addEventListener("pointermove", (e) => {
  if (!isDown) return;
  const pt = getPt(e);
  if (tool === "move" && dragProp) {
    dragProp.nx = Math.max(0.04, Math.min(0.96, pt.x / W));
    dragProp.ny = Math.max(0.05, Math.min(0.95, pt.y / H));
    return;
  }
  if (lastPt) {
    rakeSegment(lastPt.x, lastPt.y, pt.x, pt.y);
    lastPt = pt;
  }
});

const endPointer = () => {
  if (isDown && !placeType && tool !== "move") {
    strokeCount++;
    saveState();
  }
  if (dragProp) {
    playStoneClack(185);
    saveState();
  }
  isDown = false;
  dragProp = null;
  lastPt = null;
};
sandCanvas.addEventListener("pointerup", endPointer);
sandCanvas.addEventListener("pointercancel", endPointer);

// ==================== UI & SAVE ====================
function saveState() {
  saveJSON(KEYS.state, { props, strokes: strokeCount, updatedAt: Date.now() });
}
function showToast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 2000);
}
function syncCursor() {
  wrap.classList.toggle("is-move", tool === "move" && !placeType);
  wrap.classList.toggle("is-place", !!placeType);
  $("#dock-hint").textContent = placeType
    ? `Click anywhere in the sand to place a ${placeType}. Right-click to remove.`
    : tool === "move"
    ? "Drag any stone, lantern, or torii to reposition it. Right-click to remove."
    : "Drag across the sand to rake. Right-click (or Shift-click) any stone to remove it.";
}

$$(".mood-btn").forEach((btn) => {
  btn.onclick = () => {
    prefs.mood = btn.dataset.mood;
    document.documentElement.dataset.mood = prefs.mood;
    saveJSON(KEYS.prefs, prefs);
    $$(".mood-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderSandRegion(0, 0, GW - 1, GH - 1);
    resetParticles();
    playChime(prefs.mood === "night" ? 392 : 523.25);
  };
});

$$(".tool-btn").forEach((btn) => {
  btn.onclick = () => {
    tool = btn.dataset.tool;
    placeType = null;
    $$(".tool-btn").forEach((b) => b.classList.toggle("active", b === btn));
    $$(".prop-btn").forEach((b) => b.classList.remove("active"));
    syncCursor();
  };
});

$$(".prop-btn").forEach((btn) => {
  btn.onclick = () => {
    const next = btn.dataset.prop;
    placeType = placeType === next ? null : next;
    $$(".prop-btn").forEach((b) => b.classList.toggle("active", b.dataset.prop === placeType));
    $$(".tool-btn").forEach((b) => b.classList.toggle("active", !placeType && b.dataset.tool === tool));
    syncCursor();
  };
});

$("#pat-parallel").onclick = () => { fillParallelPattern(); playChime(440); };
$("#pat-wave").onclick = () => { fillWavePattern(); playChime(493.88); };
$("#pat-halo").onclick = () => haloAllStones(true);
$("#clear-props").onclick = () => {
  props = [];
  saveState();
  playStoneClack(140);
  showToast("Cleared all objects");
};

$("#save-btn").onclick = () => {
  saveState();
  playChime(587.33);
  showToast("Garden saved in browser");
};

$("#export-btn").onclick = () => {
  const out = document.createElement("canvas");
  out.width = W; out.height = H;
  const octx = out.getContext("2d");
  octx.imageSmoothingEnabled = true;
  octx.drawImage(sandCanvas, 0, 0, W, H);
  octx.drawImage(fxCanvas, 0, 0);
  const a = document.createElement("a");
  a.href = out.toDataURL("image/png");
  a.download = `kitsune-garden-${prefs.mood}.png`;
  a.click();
  showToast("Exported garden PNG");
};

$("#sound-btn").onclick = () => {
  prefs.sound = !prefs.sound;
  saveJSON(KEYS.prefs, prefs);
  $("#sound-btn").style.opacity = prefs.sound ? "1" : "0.45";
  if (prefs.sound) playChime(523.25);
};

// Boot
document.documentElement.dataset.mood = prefs.mood;
$$(".mood-btn").forEach((b) => b.classList.toggle("active", b.dataset.mood === prefs.mood));
$("#sound-btn").style.opacity = prefs.sound ? "1" : "0.45";
window.addEventListener("resize", initBuffers);
initBuffers();
syncCursor();
renderFX();
