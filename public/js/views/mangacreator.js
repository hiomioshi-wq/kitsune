// Manga Creator Pro: multi-page manga & comic studio with custom panel splitting,
// per-panel Ink Studio drawing, screentones/speedlines, draggable-tail bubbles, SFX presets,
// RTL/LTR/Webtoon modes, undo/redo, and one-click Publish + Share Hub export.
import { $, $$, esc, icon, toast, modal, uid, clamp } from "../util.js";
import { kvGet, kvSet, saveItem } from "../store.js";
import { setCrumbs } from "../main.js";
import { openShareHub } from "../sharehub.js";

const PAGE_W = 1200;
const PAGE_H = 1800;

// Panel polygons/rects in normalized [0..1] coordinates: [x, y, w, h]
const TEMPLATES = {
  splash: { name: "Full Splash", panels: [[0, 0, 1, 1]] },
  rows2: { name: "2-Tier", panels: [[0, 0, 1, 0.48], [0, 0.48, 1, 0.52]] },
  rows3: { name: "3-Tier", panels: [[0, 0, 1, 0.33], [0, 0.33, 1, 0.34], [0, 0.67, 1, 0.33]] },
  yonkoma: { name: "4-Koma", panels: [[0.14, 0, 0.72, 0.25], [0.14, 0.25, 0.72, 0.25], [0.14, 0.5, 0.72, 0.25], [0.14, 0.75, 0.72, 0.25]] },
  grid4: { name: "4-Grid", panels: [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]] },
  manga5: { name: "Manga 5", panels: [[0.42, 0, 0.58, 0.3], [0, 0, 0.42, 0.3], [0, 0.3, 1, 0.34], [0.55, 0.64, 0.45, 0.36], [0, 0.64, 0.55, 0.36]] },
  action6: { name: "Action 6", panels: [[0.35, 0, 0.65, 0.28], [0, 0, 0.35, 0.28], [0, 0.28, 0.52, 0.38], [0.52, 0.28, 0.48, 0.38], [0.4, 0.66, 0.6, 0.34], [0, 0.66, 0.4, 0.34]] },
  topHero: { name: "Hero Top", panels: [[0, 0, 1, 0.56], [0.5, 0.56, 0.5, 0.44], [0, 0.56, 0.5, 0.44]] },
  botHero: { name: "Hero Bottom", panels: [[0.5, 0, 0.5, 0.42], [0, 0, 0.5, 0.42], [0, 0.42, 1, 0.58]] },
  focus3: { name: "Focus + Reaction", panels: [[0, 0, 0.68, 0.64], [0.68, 0, 0.32, 0.32], [0.68, 0.32, 0.32, 0.32], [0, 0.64, 1, 0.36]] },
  sixGrid: { name: "6-Grid", panels: [0, 1, 2].flatMap((r) => [[0.5, r / 3, 0.5, 1 / 3], [0, r / 3, 0.5, 1 / 3]]) },
  cinematic: { name: "Widescreen 3", panels: [[0, 0.05, 1, 0.28], [0, 0.36, 1, 0.28], [0, 0.67, 1, 0.28]] },
};

const PAPERS = {
  white: { name: "Manga White", bg: "#ffffff", ink: "#111111" },
  cream: { name: "Warm Cream", bg: "#f7f0df", ink: "#1d1812" },
  news: { name: "Newsprint", bg: "#ebe6dc", ink: "#202020" },
  noir: { name: "Midnight Noir", bg: "#101116", ink: "#f2f2f6" },
};

const EFFECTS = [
  ["none", "None"],
  ["halftone", "Halftone Dots"],
  ["speed", "Radial Speedlines"],
  ["motion", "Horizontal Motion"],
  ["hatch", "Crosshatch"],
  ["vignette", "Dramatic Vignette"],
];

const FILTERS = [
  ["none", "Original Color"],
  ["grayscale(1) contrast(1.35)", "Manga B&W Ink"],
  ["grayscale(1) contrast(2.2)", "High-Contrast Ink"],
  ["sepia(0.85) contrast(1.1)", "Vintage Sepia"],
  ["invert(1)", "Negative Flashback"],
];

const BUBBLE_TYPES = {
  speech: "Speech",
  shout: "Shout!",
  thought: "Thought",
  whisper: "Whisper",
  caption: "Narration",
  sfx: "SFX",
};

const SFX_PRESETS = ["BAM!", "WHOOSH!", "CRACK!", "CLANG!", "ゴゴゴ", "ドドド", "SPARKLE ✦", "THUMP..."];
const STICKERS = ["💢", "💧", "✨", "❗", "❓", "💫", "🌸", "⚡"];
const DIALOGUE_PRESETS = ["NANI?!", "Wait—!", "Let's go!", "To be continued..."];
const FONTS = {
  manga: ['"Zen Kaku Gothic New", system-ui, sans-serif', "Manga Sans"],
  impact: ['"Dela Gothic One", Impact, sans-serif', "Impact Display"],
  serif: ['Georgia, "Times New Roman", serif', "Editorial Serif"],
  hand: ['"Comic Sans MS", "Chalkboard SE", cursive', "Handwritten"],
};

function makePanel(rect) {
  return {
    id: uid("pn-"),
    rect: [...rect], // [x, y, w, h]
    art: null,       // Blob or dataUrl
    panX: 0,
    panY: 0,
    zoom: 1,
    effect: "none",
  };
}

function blankPage(tpl = "manga5") {
  const T = TEMPLATES[tpl] || TEMPLATES.manga5;
  return {
    id: uid("pg-"),
    gutter: 22,
    margin: 46,
    border: 5,
    paper: "white",
    panels: T.panels.map(makePanel),
    bubbles: [],
  };
}

const state = {
  project: null,
  pageIdx: 0,
  selPanel: 0,
  selBubble: null, // bubble id
  drag: null,      // { mode: 'bubble'|'tail'|'pan', id, ox, oy, sx, sy }
  bitmaps: new Map(),
  undo: [],
  redo: [],
  showOrder: true,
  scriptOpen: false,
};

let saveTimer = null;
function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    if (state.project) kvSet("mangaProDraft", state.project);
  }, 350);
}

function snapshot() {
  if (!state.project) return;
  // Clone lightweight structure (blobs stay as references)
  const clone = {
    ...state.project,
    pages: state.project.pages.map((pg) => ({
      ...pg,
      panels: pg.panels.map((p) => ({ ...p, rect: [...p.rect] })),
      bubbles: pg.bubbles.map((b) => ({ ...b })),
    })),
  };
  state.undo.push(clone);
  if (state.undo.length > 30) state.undo.shift();
  state.redo.length = 0;
}

function applyUndo(dir) {
  const src = dir < 0 ? state.undo : state.redo;
  const dst = dir < 0 ? state.redo : state.undo;
  if (!src.length) return false;
  dst.push(state.project);
  state.project = src.pop();
  state.pageIdx = clamp(state.pageIdx, 0, state.project.pages.length - 1);
  state.selBubble = null;
  persist();
  return true;
}

async function loadDraft() {
  const saved = await kvGet("mangaProDraft", null);
  if (saved?.pages?.length) return saved;
  // Migrate from legacy panelDraft if present
  const legacy = await kvGet("panelDraft", null);
  if (legacy?.pages?.length) {
    return {
      id: legacy.id || uid("mp-"),
      title: legacy.title || "",
      dir: "rtl",
      script: "",
      pages: legacy.pages.map((p) => {
        const T = TEMPLATES[p.layout] || TEMPLATES.manga5;
        return {
          id: p.id || uid("pg-"),
          gutter: p.gutter ?? 22,
          margin: p.margin ?? 46,
          border: p.border ?? 5,
          paper: p.paper || "white",
          panels: T.panels.map((r, i) => ({
            ...makePanel(r),
            art: p.art?.[i] || null,
          })),
          bubbles: (p.bubbles || []).map((b) => ({
            ...b,
            tailX: b.tailX ?? b.x + 20,
            tailY: b.tailY ?? b.y + 95,
          })),
        };
      }),
    };
  }
  return {
    id: uid("mp-"),
    title: "",
    dir: "rtl",
    script: "",
    pages: [blankPage("manga5")],
  };
}

async function getBitmap(art) {
  if (!art) return null;
  if (state.bitmaps.has(art)) return state.bitmaps.get(art);
  let bmp;
  if (art instanceof Blob) {
    bmp = await createImageBitmap(art);
  } else if (typeof art === "string") {
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = art; });
    bmp = img;
  }
  if (bmp) state.bitmaps.set(art, bmp);
  return bmp;
}

function panelPixelRect(pg, pn) {
  const m = pg.margin;
  const g = pg.gutter / 2;
  const iw = PAGE_W - 2 * m;
  const ih = PAGE_H - 2 * m;
  const [x, y, w, h] = pn.rect;
  return {
    x: m + x * iw + (x > 0.001 ? g : 0),
    y: m + y * ih + (y > 0.001 ? g : 0),
    w: w * iw - (x > 0.001 ? g : 0) - (x + w < 0.999 ? g : 0),
    h: h * ih - (y > 0.001 ? g : 0) - (y + h < 0.999 ? g : 0),
  };
}

function drawPanelEffect(g, r, effect, ink) {
  if (!effect || effect === "none") return;
  g.save();
  if (effect === "halftone") {
    g.fillStyle = "rgba(17,17,17,0.16)";
    const step = 18;
    for (let y = r.y + 8; y < r.y + r.h; y += step) {
      const rad = 1.5 + ((y - r.y) / r.h) * 3.2;
      for (let x = r.x + 8; x < r.x + r.w; x += step) {
        g.beginPath();
        g.arc(x, y, rad, 0, Math.PI * 2);
        g.fill();
      }
    }
  } else if (effect === "speed") {
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    const maxR = Math.hypot(r.w, r.h) * 0.7;
    const minR = Math.min(r.w, r.h) * 0.24;
    g.strokeStyle = ink;
    g.globalAlpha = 0.45;
    for (let i = 0; i < 68; i++) {
      const a = (i / 68) * Math.PI * 2;
      const inner = minR + ((i * 19) % 45);
      g.lineWidth = (i % 3 === 0 ? 4 : 2);
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      g.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
      g.stroke();
    }
  } else if (effect === "motion") {
    g.strokeStyle = ink;
    g.globalAlpha = 0.28;
    for (let y = r.y + 12; y < r.y + r.h; y += 16) {
      g.lineWidth = (y % 32 === 0) ? 3 : 1.5;
      g.beginPath();
      g.moveTo(r.x, y);
      g.lineTo(r.x + r.w, y);
      g.stroke();
    }
  } else if (effect === "hatch") {
    g.strokeStyle = ink;
    g.globalAlpha = 0.14;
    g.lineWidth = 1.5;
    for (let d = -r.h; d < r.w + r.h; d += 18) {
      g.beginPath();
      g.moveTo(r.x + d, r.y);
      g.lineTo(r.x + d - r.h * 0.6, r.y + r.h);
      g.stroke();
    }
  } else if (effect === "vignette") {
    const grad = g.createRadialGradient(
      r.x + r.w / 2, r.y + r.h / 2, Math.min(r.w, r.h) * 0.2,
      r.x + r.w / 2, r.y + r.h / 2, Math.hypot(r.w, r.h) * 0.55
    );
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(0,0,0,0.45)");
    g.fillStyle = grad;
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  g.restore();
}

function wrapLines(g, text, maxW) {
  const out = [];
  for (const para of String(text || "").split("\n")) {
    let line = "";
    for (const word of para.split(/\s+/)) {
      const t = line ? line + " " + word : word;
      if (g.measureText(t).width > maxW && line) { out.push(line); line = word; }
      else line = t;
    }
    out.push(line);
  }
  return out;
}

function drawBubble(g, b, ink, paperBg) {
  const fs = b.size || 34;
  if (b.kind === "sfx") {
    g.save();
    g.translate(b.x, b.y);
    g.rotate(((b.rot ?? -8) * Math.PI) / 180);
    g.font = `900 ${Math.round(fs * 1.9)}px "Dela Gothic One", Impact, system-ui, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";
    g.lineWidth = Math.max(8, fs * 0.36);
    g.strokeStyle = paperBg;
    g.strokeText(b.text, 0, 0);
    g.fillStyle = b.color || "#e03e2d";
    g.fillText(b.text, 0, 0);
    g.restore();
    const w = Math.max(120, g.measureText(b.text).width + 30);
    b._box = { x: b.x - w / 2, y: b.y - fs * 1.1, w, h: fs * 2.2 };
    return;
  }

  const fontSpec = (FONTS[b.font] || FONTS.manga)[0];
  g.font = `700 ${fs}px ${fontSpec}`;
  const lines = wrapLines(g, b.text, Math.max(80, (b.w || 280) - fs * 1.3));
  const lh = fs * 1.24;
  const th = lines.length * lh;
  const bw = b.w || 280;
  const bh = Math.max(th + fs * 1.4, fs * 2.4);
  const x = b.x - bw / 2;
  const y = b.y - bh / 2;
  const tx = b.tailX ?? b.x + 20;
  const ty = b.tailY ?? b.y + bh / 2 + 44;

  g.save();
  g.globalAlpha = b.alpha ?? 1;
  if (b.shadow) {
    g.shadowColor = "rgba(0,0,0,0.38)";
    g.shadowBlur = 14;
    g.shadowOffsetX = 6;
    g.shadowOffsetY = 8;
  }
  g.lineWidth = 4.5;
  g.strokeStyle = "#111111";
  g.fillStyle = b.fill || "#ffffff";

  if (b.kind === "caption") {
    g.fillStyle = b.fill || "#fff9e4";
    g.fillRect(x, y, bw, bh);
    g.strokeRect(x, y, bw, bh);
  } else if (b.kind === "shout") {
    // Spiky action burst polygon
    const spikes = 16;
    g.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i / (spikes * 2)) * Math.PI * 2;
      const rx = (i % 2 === 0 ? bw * 0.58 : bw * 0.44);
      const ry = (i % 2 === 0 ? bh * 0.62 : bh * 0.45);
      const px = b.x + Math.cos(ang) * rx;
      const py = b.y + Math.sin(ang) * ry;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
    g.stroke();
  } else if (b.kind === "thought") {
    g.beginPath();
    g.ellipse(b.x, b.y, bw / 2, bh / 2, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    // Trailing thought dots toward tail
    for (const t of [0.58, 0.78, 0.94]) {
      const dx = b.x + (tx - b.x) * t;
      const dy = b.y + (ty - b.y) * t;
      const r = (1 - t) * 26 + 5;
      g.beginPath();
      g.arc(dx, dy, r, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
  } else {
    // Speech or Whisper
    if (b.kind === "whisper") g.setLineDash([10, 7]);
    // Draw tail first, then ellipse so interior is seamless
    const ang = Math.atan2(ty - b.y, tx - b.x);
    const perp = ang + Math.PI / 2;
    const base1x = b.x + Math.cos(perp) * 16;
    const base1y = b.y + Math.sin(perp) * 16;
    const base2x = b.x - Math.cos(perp) * 16;
    const base2y = b.y - Math.sin(perp) * 16;

    g.beginPath();
    g.moveTo(base1x, base1y);
    g.lineTo(tx, ty);
    g.lineTo(base2x, base2y);
    g.closePath();
    g.fill();
    g.stroke();

    g.beginPath();
    g.ellipse(b.x, b.y, bw / 2, bh / 2, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.setLineDash([]);
    // Cover internal tail seam
    g.beginPath();
    g.ellipse(b.x, b.y, bw / 2 - 2.5, bh / 2 - 2.5, 0, 0, Math.PI * 2);
    g.fill();
  }

  // Draw text
  g.fillStyle = b.color || "#111111";
  g.textAlign = "center";
  g.textBaseline = "middle";
  const y0 = b.y - th / 2 + lh / 2;
  lines.forEach((ln, i) => g.fillText(ln, b.x, y0 + i * lh));
  g.restore();

  b._box = { x, y, w: bw, h: bh };
}

export async function renderPageToCanvas(pg, canvas, interactive = false, pageNum = 0) {
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const g = canvas.getContext("2d");
  const paper = PAPERS[pg.paper] || PAPERS.white;
  g.fillStyle = paper.bg;
  g.fillRect(0, 0, PAGE_W, PAGE_H);

  for (let i = 0; i < pg.panels.length; i++) {
    const pn = pg.panels[i];
    const r = panelPixelRect(pg, pn);
    const rad = pg.radius || 0;
    g.save();
    g.beginPath();
    if (rad > 0 && g.roundRect) g.roundRect(r.x, r.y, r.w, r.h, rad);
    else g.rect(r.x, r.y, r.w, r.h);
    g.clip();

    g.fillStyle = pn.bg || (pg.paper === "noir" ? "#1b1d26" : "#f5f5f8");
    g.fillRect(r.x, r.y, r.w, r.h);

    const bmp = await getBitmap(pn.art);
    if (bmp) {
      const baseScale = Math.max(r.w / bmp.width, r.h / bmp.height);
      const sc = baseScale * (pn.zoom || 1);
      const dw = bmp.width * sc;
      const dh = bmp.height * sc;
      const dx = r.x + (r.w - dw) / 2 + (pn.panX || 0);
      const dy = r.y + (r.h - dh) / 2 + (pn.panY || 0);
      g.save();
      if (pn.filter && pn.filter !== "none") g.filter = pn.filter;
      g.translate(dx + dw / 2, dy + dh / 2);
      if (pn.rot) g.rotate((pn.rot * Math.PI) / 180);
      if (pn.flipX) g.scale(-1, 1);
      g.drawImage(bmp, -dw / 2, -dh / 2, dw, dh);
      g.restore();
    } else if (interactive) {
      g.fillStyle = "rgba(128,128,128,0.28)";
      g.font = "700 24px system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(`Panel ${i + 1}`, r.x + r.w / 2, r.y + r.h / 2 - 14);
      g.font = "500 17px system-ui, sans-serif";
      g.fillText("Draw, drop image, or pick effect", r.x + r.w / 2, r.y + r.h / 2 + 16);
    }

    drawPanelEffect(g, r, pn.effect, paper.ink);
    g.restore();

    // Panel border
    if (pg.border > 0) {
      g.strokeStyle = pg.borderColor || paper.ink;
      g.lineWidth = pg.border;
      if ((pg.radius || 0) > 0 && g.roundRect) {
        g.beginPath();
        g.roundRect(r.x, r.y, r.w, r.h, pg.radius);
        g.stroke();
      } else {
        g.strokeRect(r.x, r.y, r.w, r.h);
      }
    }

    if (interactive) {
      // Selected panel highlight
      if (state.selPanel === i && !state.selBubble) {
        g.save();
        g.strokeStyle = "#ff6b4a";
        g.lineWidth = 5;
        g.setLineDash([14, 8]);
        g.strokeRect(r.x + 3, r.y + 3, r.w - 6, r.h - 6);
        g.restore();
      }
      if (state.showOrder) {
        g.save();
        g.fillStyle = "rgba(255,107,74,0.92)";
        g.beginPath();
        g.arc(r.x + 24, r.y + 24, 16, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#ffffff";
        g.font = "800 16px system-ui, sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(String(i + 1), r.x + 24, r.y + 25);
        g.restore();
      }
    }
  }

  for (const b of pg.bubbles) {
    drawBubble(g, b, paper.ink, paper.bg);
    if (interactive && b.id === state.selBubble && b._box) {
      g.save();
      g.strokeStyle = "#ff6b4a";
      g.lineWidth = 3;
      g.setLineDash([8, 6]);
      g.strokeRect(b._box.x - 8, b._box.y - 8, b._box.w + 16, b._box.h + 16);
      // Tail handle for speech/thought
      if (b.kind === "speech" || b.kind === "thought" || b.kind === "whisper") {
        const tx = b.tailX ?? b.x + 20;
        const ty = b.tailY ?? b.y + 95;
        g.setLineDash([]);
        g.fillStyle = "#ff6b4a";
        g.beginPath();
        g.arc(tx, ty, 12, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "#fff";
        g.lineWidth = 3;
        g.stroke();
      }
      g.restore();
    }
  }

  if (pageNum > 0) {
    g.save();
    g.fillStyle = paper.ink;
    g.globalAlpha = 0.55;
    g.font = "700 20px system-ui, sans-serif";
    g.textAlign = "center";
    g.fillText(`— ${pageNum} —`, PAGE_W / 2, PAGE_H - 16);
    g.restore();
  }

  if (interactive && state.drag?.mode === "bubble") {
    const b = pg.bubbles.find((x) => x.id === state.drag.id);
    if (b && Math.abs(b.x - PAGE_W / 2) < 8) {
      g.save();
      g.strokeStyle = "rgba(255,107,74,0.7)";
      g.lineWidth = 2;
      g.setLineDash([8, 6]);
      g.beginPath();
      g.moveTo(PAGE_W / 2, 0);
      g.lineTo(PAGE_W / 2, PAGE_H);
      g.stroke();
      g.restore();
    }
  }
}

export async function render(view) {
  setCrumbs([["Create", "create"], ["Manga Creator Pro", "panels"]]);
  state.project = await loadDraft();
  state.pageIdx = clamp(state.pageIdx, 0, state.project.pages.length - 1);

  view.innerHTML = `
    <div class="mc-shell">
      <header class="mc-top">
        <div class="mc-title-wrap">
          <a class="btn btn-sm" href="#create">← Create</a>
          <input class="field mc-title" id="mc-title" placeholder="Untitled Manga / Comic" value="${esc(state.project.title || "")}">
          <select class="field mc-dir" id="mc-dir" aria-label="Reading direction">
            <option value="rtl" ${state.project.dir === "rtl" ? "selected" : ""}>RTL (Manga)</option>
            <option value="ltr" ${state.project.dir === "ltr" ? "selected" : ""}>LTR (Comic)</option>
          </select>
        </div>
        <div class="mc-top-acts">
          <button class="btn btn-sm" type="button" id="mc-undo" title="Undo (Ctrl/Cmd+Z)">↶ Undo</button>
          <button class="btn btn-sm" type="button" id="mc-redo" title="Redo">↷ Redo</button>
          <button class="btn btn-sm" type="button" id="mc-preview" title="Live Reading Preview">👁️ Preview</button>
          <button class="btn btn-sm" type="button" id="mc-script-btn">📝 Script</button>
          <button class="btn btn-sm" type="button" id="mc-order-btn">${state.showOrder ? "Hide #s" : "Show #s"}</button>
          <button class="btn btn-sm" type="button" id="mc-pgnum-btn" title="Toggle page number footer">${state.project.showPageNums ? "Pg #s: ON" : "Pg #s: OFF"}</button>
          <button class="btn btn-sm" type="button" id="mc-save-proj" title="Export editable .kitsune.json">💾 Backup</button>
          <button class="btn btn-sm" type="button" id="mc-load-proj" title="Import .kitsune.json">📂 Load</button>
          <button class="btn btn-sm" type="button" id="mc-batch-btn" title="Batch import multiple images across panels & pages">📸 Batch Import</button>
          <button class="btn btn-sm" type="button" id="mc-page-png" title="Download current page as PNG">📷 Page PNG</button>
          <button class="btn btn-sm" type="button" id="mc-strip-png" title="Download all pages stitched as a Webtoon Strip PNG">📜 Strip PNG</button>
          <input type="file" id="mc-proj-file" accept=".json,.kitsune.json" hidden>
          <input type="file" id="mc-batch-file" accept="image/*" multiple hidden>
          <button class="btn btn-sm btn-accent" type="button" id="mc-publish">✨ Publish & Share</button>
        </div>
      </header>

      <div class="mc-main">
        <aside class="mc-left">
          <section class="mc-box">
            <h4>📐 Page Templates</h4>
            <div class="mc-tpls">
              ${Object.entries(TEMPLATES).map(([k, v]) => `<button type="button" class="mc-tpl" data-tpl="${k}">${esc(v.name)}</button>`).join("")}
            </div>
            <div class="mc-sliders">
              <label>Paper <select class="field" id="mc-paper">${Object.entries(PAPERS).map(([k, v]) => `<option value="${k}">${esc(v.name)}</option>`).join("")}</select></label>
              <label>Gutter <input type="range" id="mc-gutter" min="0" max="48" step="2"></label>
              <label>Border <input type="range" id="mc-border" min="0" max="12" step="1"></label>
              <label>Border Color <input type="color" id="mc-bdr-color" value="#111111"></label>
              <label>Corner Radius <input type="range" id="mc-radius" min="0" max="36" step="2"></label>
              <button class="btn btn-sm" type="button" id="mc-apply-all" title="Copy paper, gutter, border & radius to all pages">Apply Style to All Pages</button>
            </div>
          </section>

          <section class="mc-box" id="mc-panel-box">
            <h4>🖼️ Selected Panel <span id="mc-pnum">#1</span></h4>
            <div class="mc-btn-grid">
              <button class="btn btn-sm btn-accent" type="button" id="mc-draw">✏️ Draw in Panel</button>
              <button class="btn btn-sm" type="button" id="mc-img">📁 Import Image</button>
              <button class="btn btn-sm" type="button" id="mc-split-h">⬓ Split Horiz</button>
              <button class="btn btn-sm" type="button" id="mc-split-v">⬒ Split Vert</button>
              <button class="btn btn-sm" type="button" id="mc-flip-art">⇄ Flip Art</button>
              <button class="btn btn-sm" type="button" id="mc-swap-panel">🔀 Swap Next</button>
              <button class="btn btn-sm" type="button" id="mc-clear-art">🧹 Clear Art</button>
              <button class="btn btn-sm" type="button" id="mc-del-panel">🗑️ Del Panel</button>
            </div>
            <div class="mc-sliders" style="margin-top:8px">
              <label>Effect
                <select class="field" id="mc-effect">
                  ${EFFECTS.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join("")}
                </select>
              </label>
              <label>Art Filter
                <select class="field" id="mc-filter">
                  ${FILTERS.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join("")}
                </select>
              </label>
              <label>Art Zoom <input type="range" id="mc-zoom" min="0.5" max="3" step="0.05" value="1"></label>
              <label>Art Rotate <input type="range" id="mc-art-rot" min="-180" max="180" step="2" value="0"></label>
              <label>Panel Bg <input type="color" id="mc-pbg" value="#f5f5f8"></label>
              <button class="btn btn-sm" type="button" id="mc-reset-pan">Reset Transform</button>
            </div>
            <input type="file" id="mc-file" accept="image/*" hidden>
          </section>
        </aside>

        <div class="mc-stage-wrap">
          <div class="mc-stage" id="mc-stage">
            <canvas id="mc-canvas"></canvas>
          </div>
          <div class="mc-filmstrip" id="mc-pages"></div>
        </div>

        <aside class="mc-right">
          <section class="mc-box">
            <h4>💬 Add Bubble / SFX</h4>
            <div class="mc-btn-grid">
              ${Object.entries(BUBBLE_TYPES).map(([k, n]) => `<button class="btn btn-sm" type="button" data-addb="${k}">+ ${esc(n)}</button>`).join("")}
            </div>
            <div class="mc-sfx-row">
              ${SFX_PRESETS.map((s) => `<button type="button" class="mc-sfx-chip" data-sfx="${esc(s)}">${esc(s)}</button>`).join("")}
            </div>
            <div class="mc-sfx-row" style="margin-top:4px">
              ${STICKERS.map((s) => `<button type="button" class="mc-sfx-chip" data-sticker="${esc(s)}" title="Add sticker">${esc(s)}</button>`).join("")}
            </div>
            <div class="mc-sfx-row" style="margin-top:4px">
              ${DIALOGUE_PRESETS.map((s) => `<button type="button" class="mc-sfx-chip" data-qline="${esc(s)}">${esc(s)}</button>`).join("")}
            </div>
          </section>

          <section class="mc-box" id="mc-bubble-box" hidden>
            <h4>✏️ Edit Bubble</h4>
            <textarea class="field" id="mc-btext" rows="3" placeholder="Dialogue or SFX…"></textarea>
            <div class="mc-sliders">
              <label>Font <select class="field" id="mc-bfont">${Object.entries(FONTS).map(([k, [, n]]) => `<option value="${k}">${esc(n)}</option>`).join("")}</select></label>
              <label>Size <input type="range" id="mc-bsize" min="18" max="76" step="2"></label>
              <label>Width <input type="range" id="mc-bw" min="140" max="640" step="10"></label>
              <label>Opacity <input type="range" id="mc-balpha" min="0.3" max="1" step="0.05"></label>
              <label>Rotate (SFX) <input type="range" id="mc-brot" min="-45" max="45" step="1"></label>
              <div style="display:flex;gap:10px;align-items:center">
                <label style="flex:1">Text <input type="color" id="mc-bcolor" value="#111111"></label>
                <label style="flex:1">Fill <input type="color" id="mc-bfill" value="#ffffff"></label>
              </div>
              <label style="flex-direction:row;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" id="mc-bshadow"> Drop Shadow</label>
            </div>
            <div class="mc-btn-grid" style="margin-top:6px">
              <button class="btn btn-sm" type="button" id="mc-bcenter">⌖ Center</button>
              <button class="btn btn-sm" type="button" id="mc-bdup">⧉ Duplicate</button>
              <button class="btn btn-sm" type="button" id="mc-bfront">⬆ To Front</button>
              <button class="btn btn-sm" type="button" id="mc-bdel">🗑️ Delete</button>
            </div>
          </section>

          <section class="mc-box" id="mc-script-box" ${state.scriptOpen ? "" : "hidden"}>
            <h4>📝 Episode Script & Notes</h4>
            <textarea class="field" id="mc-script" rows="9" placeholder="Write scene beats, character dialogue, or SFX notes here…">${esc(state.project.script || "")}</textarea>
          </section>
        </aside>
      </div>
    </div>
  `;

  const canvas = $("#mc-canvas", view);
  const stage = $("#mc-stage", view);
  const page = () => state.project.pages[state.pageIdx];

  const thumbs = new Map();
  const updateThumb = (pg) => {
    const tc = document.createElement("canvas");
    tc.width = 48; tc.height = 72;
    tc.getContext("2d").drawImage(canvas, 0, 0, 48, 72);
    thumbs.set(pg.id, tc.toDataURL("image/jpeg", 0.75));
  };

  async function draw() {
    const pg = page();
    const num = state.project.showPageNums ? state.pageIdx + 1 : 0;
    await renderPageToCanvas(pg, canvas, true, num);
    updateThumb(pg);
    syncInspectors();
    renderFilmstrip();
  }

  function syncInspectors() {
    const pg = page();
    $("#mc-paper", view).value = pg.paper || "white";
    $("#mc-gutter", view).value = pg.gutter ?? 22;
    $("#mc-border", view).value = pg.border ?? 5;
    $("#mc-bdr-color", view).value = pg.borderColor || (PAPERS[pg.paper] || PAPERS.white).ink;
    $("#mc-radius", view).value = pg.radius ?? 0;

    const pn = pg.panels[state.selPanel];
    $("#mc-pnum", view).textContent = pn ? `#${state.selPanel + 1}` : "—";
    if (pn) {
      $("#mc-effect", view).value = pn.effect || "none";
      $("#mc-filter", view).value = pn.filter || "none";
      $("#mc-zoom", view).value = pn.zoom || 1;
      $("#mc-art-rot", view).value = pn.rot || 0;
      $("#mc-pbg", view).value = pn.bg || (pg.paper === "noir" ? "#1b1d26" : "#f5f5f8");
    }

    const b = pg.bubbles.find((x) => x.id === state.selBubble);
    const bBox = $("#mc-bubble-box", view);
    bBox.hidden = !b;
    if (b) {
      $("#mc-btext", view).value = b.text || "";
      $("#mc-bfont", view).value = b.font || "manga";
      $("#mc-bsize", view).value = b.size || 34;
      $("#mc-bw", view).value = b.w || 280;
      $("#mc-balpha", view).value = b.alpha ?? 1;
      $("#mc-brot", view).value = b.rot || 0;
      $("#mc-bcolor", view).value = b.color || (b.kind === "sfx" ? "#e03e2d" : "#111111");
      $("#mc-bfill", view).value = b.fill || (b.kind === "caption" ? "#fff9e4" : "#ffffff");
      $("#mc-bshadow", view).checked = !!b.shadow;
    }
  }

  function renderFilmstrip() {
    const strip = $("#mc-pages", view);
    strip.innerHTML = state.project.pages.map((pg, i) => `
      <div class="mc-pg-tab ${i === state.pageIdx ? "on" : ""}" data-pg="${i}">
        ${thumbs.get(pg.id) ? `<img class="mc-pg-thumb" src="${thumbs.get(pg.id)}" alt="Page ${i + 1}">` : ""}
        ${i > 0 ? `<button type="button" data-movepg="${i}:-1" title="Move left">◀</button>` : ""}
        <span>P${i + 1}</span>
        ${i < state.project.pages.length - 1 ? `<button type="button" data-movepg="${i}:1" title="Move right">▶</button>` : ""}
        ${state.project.pages.length > 1 ? `<button type="button" data-delpg="${i}" title="Delete page">×</button>` : ""}
      </div>
    `).join("") + `
      <button type="button" class="btn btn-sm" id="mc-add-pg">+ Page</button>
      <button type="button" class="btn btn-sm" id="mc-dup-pg">⧉ Duplicate</button>
      <button type="button" class="btn btn-sm" id="mc-cover-pg" title="Insert a styled cover page as Page 1">📘 Cover Page</button>
      <button type="button" class="btn btn-sm" id="mc-clr-pg" title="Clear all art & bubbles on this page">🧹 Clear Page</button>
      <span class="muted" style="font-size:12px;margin-left:auto">${state.project.pages.length}p · ${state.project.pages.reduce((a, p) => a + p.panels.length, 0)} panels · ${state.project.pages.reduce((a, p) => a + p.bubbles.length, 0)} bubbles</span>
    `;
  }

  function canvasCoords(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * PAGE_W,
      y: ((e.clientY - r.top) / r.height) * PAGE_H,
    };
  }

  // Pointer interactions: drag bubbles, drag bubble tail handle, select panel, pan panel art
  canvas.addEventListener("pointerdown", (e) => {
    const pt = canvasCoords(e);
    const pg = page();

    // 1. Check tail handle of selected bubble
    const selB = pg.bubbles.find((b) => b.id === state.selBubble);
    if (selB && (selB.kind === "speech" || selB.kind === "thought" || selB.kind === "whisper")) {
      const tx = selB.tailX ?? selB.x + 20;
      const ty = selB.tailY ?? selB.y + 95;
      if (Math.hypot(pt.x - tx, pt.y - ty) < 26) {
        snapshot();
        state.drag = { mode: "tail", id: selB.id };
        canvas.setPointerCapture(e.pointerId);
        return;
      }
    }

    // 2. Hit-test bubbles top-down
    for (let i = pg.bubbles.length - 1; i >= 0; i--) {
      const b = pg.bubbles[i];
      const box = b._box;
      if (box && pt.x >= box.x - 10 && pt.x <= box.x + box.w + 10 && pt.y >= box.y - 10 && pt.y <= box.y + box.h + 10) {
        snapshot();
        state.selBubble = b.id;
        state.drag = { mode: "bubble", id: b.id, ox: pt.x - b.x, oy: pt.y - b.y };
        canvas.setPointerCapture(e.pointerId);
        draw();
        return;
      }
    }

    // 3. Hit-test panels
    state.selBubble = null;
    for (let i = 0; i < pg.panels.length; i++) {
      const r = panelPixelRect(pg, pg.panels[i]);
      if (pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h) {
        state.selPanel = i;
        if (pg.panels[i].art) {
          snapshot();
          state.drag = { mode: "pan", idx: i, sx: pt.x, sy: pt.y, px: pg.panels[i].panX || 0, py: pg.panels[i].panY || 0 };
          canvas.setPointerCapture(e.pointerId);
        }
        draw();
        return;
      }
    }
    draw();
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!state.drag) return;
    const pt = canvasCoords(e);
    const pg = page();
    if (state.drag.mode === "bubble") {
      const b = pg.bubbles.find((x) => x.id === state.drag.id);
      if (!b) return;
      let nx = pt.x - state.drag.ox;
      if (Math.abs(nx - PAGE_W / 2) < 16) nx = PAGE_W / 2;
      const dx = nx - b.x;
      const dy = pt.y - state.drag.oy - b.y;
      b.x += dx;
      b.y += dy;
      if (b.tailX != null) b.tailX += dx;
      if (b.tailY != null) b.tailY += dy;
      draw();
    } else if (state.drag.mode === "tail") {
      const b = pg.bubbles.find((x) => x.id === state.drag.id);
      if (!b) return;
      b.tailX = pt.x;
      b.tailY = pt.y;
      draw();
    } else if (state.drag.mode === "pan") {
      const pn = pg.panels[state.drag.idx];
      if (!pn) return;
      pn.panX = state.drag.px + (pt.x - state.drag.sx);
      pn.panY = state.drag.py + (pt.y - state.drag.sy);
      draw();
    }
  });

  canvas.addEventListener("pointerup", () => {
    if (state.drag) { state.drag = null; persist(); }
  });

  // Drag & drop image files directly onto stage
  stage.addEventListener("dragover", (e) => { e.preventDefault(); stage.classList.add("drop"); });
  stage.addEventListener("dragleave", () => stage.classList.remove("drop"));
  stage.addEventListener("drop", (e) => {
    e.preventDefault();
    stage.classList.remove("drop");
    const file = e.dataTransfer?.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    snapshot();
    pn.art = file;
    pn.panX = 0; pn.panY = 0; pn.zoom = 1;
    persist();
    draw();
    toast(`Dropped art into Panel #${state.selPanel + 1}`);
  });

  // Header controls
  $("#mc-title", view).oninput = (e) => { state.project.title = e.target.value; persist(); };
  $("#mc-dir", view).onchange = (e) => { state.project.dir = e.target.value; persist(); };
  $("#mc-undo", view).onclick = () => { if (applyUndo(-1)) draw(); else toast("Nothing to undo."); };
  $("#mc-redo", view).onclick = () => { if (applyUndo(1)) draw(); else toast("Nothing to redo."); };
  $("#mc-script-btn", view).onclick = () => {
    state.scriptOpen = !state.scriptOpen;
    $("#mc-script-box", view).hidden = !state.scriptOpen;
  };
  $("#mc-script", view).oninput = (e) => { state.project.script = e.target.value; persist(); };
  $("#mc-order-btn", view).onclick = () => {
    state.showOrder = !state.showOrder;
    $("#mc-order-btn", view).textContent = state.showOrder ? "Hide #s" : "Show #s";
    draw();
  };
  $("#mc-pgnum-btn", view).onclick = () => {
    state.project.showPageNums = !state.project.showPageNums;
    $("#mc-pgnum-btn", view).textContent = state.project.showPageNums ? "Pg #s: ON" : "Pg #s: OFF";
    persist();
    draw();
  };

  // Templates & Page settings
  view.addEventListener("click", async (e) => {
    const tplBtn = e.target.closest("[data-tpl]");
    if (tplBtn) {
      snapshot();
      const T = TEMPLATES[tplBtn.dataset.tpl];
      const oldArts = page().panels.map((p) => p.art);
      page().panels = T.panels.map((r, i) => ({ ...makePanel(r), art: oldArts[i] || null }));
      state.selPanel = 0;
      persist();
      draw();
      return;
    }

    const addB = e.target.closest("[data-addb]");
    if (addB) {
      snapshot();
      const kind = addB.dataset.addb;
      const pn = page().panels[state.selPanel];
      const r = pn ? panelPixelRect(page(), pn) : { x: 300, y: 400, w: 400, h: 300 };
      const b = {
        id: uid("bb-"),
        kind,
        x: r.x + r.w / 2,
        y: r.y + Math.min(140, r.h * 0.35),
        w: kind === "caption" ? 320 : 270,
        size: kind === "sfx" ? 44 : 32,
        text: kind === "sfx" ? "BAM!" : kind === "caption" ? "Meanwhile…" : "Dialogue here!",
        rot: kind === "sfx" ? -10 : 0,
        color: kind === "sfx" ? "#e03e2d" : "#111111",
        tailX: r.x + r.w / 2 + 24,
        tailY: r.y + Math.min(240, r.h * 0.65),
      };
      page().bubbles.push(b);
      state.selBubble = b.id;
      persist();
      draw();
      return;
    }

    const sfxBtn = e.target.closest("[data-sfx], [data-sticker]");
    if (sfxBtn) {
      snapshot();
      const pn = page().panels[state.selPanel];
      const r = pn ? panelPixelRect(page(), pn) : { x: 300, y: 400, w: 400, h: 300 };
      const isSticker = !!sfxBtn.dataset.sticker;
      const b = {
        id: uid("bb-"),
        kind: "sfx",
        x: r.x + r.w / 2,
        y: r.y + r.h / 2,
        w: 240,
        size: isSticker ? 54 : 48,
        text: isSticker ? sfxBtn.dataset.sticker : sfxBtn.dataset.sfx,
        rot: isSticker ? 0 : -12,
        color: "#e03e2d",
      };
      page().bubbles.push(b);
      state.selBubble = b.id;
      persist();
      draw();
      return;
    }

    const qLine = e.target.closest("[data-qline]");
    if (qLine) {
      snapshot();
      const pn = page().panels[state.selPanel];
      const r = pn ? panelPixelRect(page(), pn) : { x: 300, y: 400, w: 400, h: 300 };
      const b = {
        id: uid("bb-"),
        kind: qLine.dataset.qline === "To be continued..." ? "caption" : "speech",
        x: r.x + r.w / 2,
        y: r.y + Math.min(140, r.h * 0.35),
        w: 270,
        size: 32,
        text: qLine.dataset.qline,
        color: "#111111",
        tailX: r.x + r.w / 2 + 24,
        tailY: r.y + Math.min(240, r.h * 0.65),
      };
      page().bubbles.push(b);
      state.selBubble = b.id;
      persist();
      draw();
      return;
    }

    const movePg = e.target.closest("[data-movepg]");
    if (movePg) {
      e.stopPropagation();
      const [idxStr, deltaStr] = movePg.dataset.movepg.split(":");
      const i = Number(idxStr), j = i + Number(deltaStr);
      if (j < 0 || j >= state.project.pages.length) return;
      snapshot();
      const [moved] = state.project.pages.splice(i, 1);
      state.project.pages.splice(j, 0, moved);
      state.pageIdx = j;
      persist();
      draw();
      return;
    }

    const delPg = e.target.closest("[data-delpg]");
    if (delPg) {
      e.stopPropagation();
      if (state.project.pages.length <= 1) return;
      snapshot();
      const idx = Number(delPg.dataset.delpg);
      state.project.pages.splice(idx, 1);
      state.pageIdx = clamp(state.pageIdx, 0, state.project.pages.length - 1);
      state.selBubble = null;
      persist();
      draw();
      return;
    }

    const pgTab = e.target.closest("[data-pg]");
    if (pgTab) {
      state.pageIdx = Number(pgTab.dataset.pg);
      state.selPanel = 0;
      state.selBubble = null;
      draw();
      return;
    }
  });

  $("#mc-paper", view).onchange = (e) => { snapshot(); page().paper = e.target.value; persist(); draw(); };
  $("#mc-gutter", view).oninput = (e) => { page().gutter = Number(e.target.value); persist(); draw(); };
  $("#mc-border", view).oninput = (e) => { page().border = Number(e.target.value); persist(); draw(); };
  $("#mc-bdr-color", view).oninput = (e) => { page().borderColor = e.target.value; persist(); draw(); };
  $("#mc-radius", view).oninput = (e) => { page().radius = Number(e.target.value); persist(); draw(); };
  $("#mc-apply-all", view).onclick = () => {
    const cur = page();
    snapshot();
    for (const p of state.project.pages) {
      p.paper = cur.paper;
      p.gutter = cur.gutter;
      p.border = cur.border;
      p.borderColor = cur.borderColor;
      p.radius = cur.radius;
    }
    persist();
    draw();
    toast(`Applied page style to all ${state.project.pages.length} pages!`);
  };
  $("#mc-flip-art", view).onclick = () => {
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    snapshot();
    pn.flipX = !pn.flipX;
    persist();
    draw();
  };
  $("#mc-page-png", view).onclick = async () => {
    const off = document.createElement("canvas");
    await renderPageToCanvas(page(), off, false);
    const blob = await new Promise((res) => off.toBlob(res, "image/png"));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${(state.project.title || "manga").replace(/[^\w.-]+/g, "_")}-p${state.pageIdx + 1}.png`;
    document.body.append(a); a.click(); a.remove();
    toast(`Exported Page ${state.pageIdx + 1} PNG!`);
  };
  $("#mc-strip-png", view).onclick = async () => {
    toast("Stitching Webtoon strip…");
    const pages = state.project.pages;
    const stripW = 900;
    const pageH = Math.round((PAGE_H / PAGE_W) * stripW);
    const gap = 18;
    const c = document.createElement("canvas");
    c.width = stripW;
    c.height = Math.min(28000, pages.length * pageH + (pages.length - 1) * gap);
    const g = c.getContext("2d");
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, c.width, c.height);
    const off = document.createElement("canvas");
    for (let i = 0; i < pages.length; i++) {
      await renderPageToCanvas(pages[i], off, false, state.project.showPageNums ? i + 1 : 0);
      g.drawImage(off, 0, i * (pageH + gap), stripW, pageH);
    }
    const blob = await new Promise((res) => c.toBlob(res, "image/png"));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${(state.project.title || "manga").replace(/[^\w.-]+/g, "_")}-strip.png`;
    document.body.append(a); a.click(); a.remove();
    toast(`Exported ${pages.length}-page Webtoon Strip PNG!`);
  };

  $("#mc-swap-panel", view).onclick = () => {
    const pg = page();
    if (pg.panels.length < 2) return toast("Need at least 2 panels to swap.");
    const a = pg.panels[state.selPanel];
    const nextIdx = (state.selPanel + 1) % pg.panels.length;
    const b = pg.panels[nextIdx];
    snapshot();
    for (const k of ["art", "panX", "panY", "zoom", "effect", "filter", "flipX"]) {
      [a[k], b[k]] = [b[k], a[k]];
    }
    state.selPanel = nextIdx;
    persist();
    draw();
  };
  $("#mc-filter", view).onchange = (e) => {
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    snapshot();
    pn.filter = e.target.value;
    persist();
    draw();
  };
  $("#mc-draw", view).onclick = async () => {
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    const r = panelPixelRect(page(), pn);
    const { openInk } = await import("../ink.js");
    openInk({
      w: Math.max(400, Math.round(r.w)),
      h: Math.max(400, Math.round(r.h)),
      title: `Panel ${state.selPanel + 1} Art`,
      onSave: (blob) => {
        snapshot();
        pn.art = blob;
        pn.panX = 0; pn.panY = 0; pn.zoom = 1;
        persist();
        draw();
      },
    });
  };

  $("#mc-batch-btn", view).onclick = () => $("#mc-batch-file", view).click();
  $("#mc-batch-file", view).onchange = (e) => {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    snapshot();
    let pIdx = state.pageIdx;
    let panIdx = state.selPanel;
    for (const file of files) {
      while (true) {
        if (pIdx >= state.project.pages.length) state.project.pages.push(blankPage("manga5"));
        const pg = state.project.pages[pIdx];
        if (panIdx < pg.panels.length) {
          pg.panels[panIdx].art = file;
          pg.panels[panIdx].panX = 0;
          pg.panels[panIdx].panY = 0;
          pg.panels[panIdx].zoom = 1;
          panIdx++;
          break;
        }
        pIdx++;
        panIdx = 0;
      }
    }
    e.target.value = "";
    persist();
    draw();
    toast(`Imported ${files.length} images across your manga pages!`);
  };

  $("#mc-img", view).onclick = () => $("#mc-file", view).click();
  $("#mc-file", view).onchange = (e) => {
    const file = e.target.files?.[0];
    const pn = page().panels[state.selPanel];
    if (!file || !pn) return;
    snapshot();
    pn.art = file;
    pn.panX = 0; pn.panY = 0; pn.zoom = 1;
    e.target.value = "";
    persist();
    draw();
  };

  $("#mc-split-h", view).onclick = () => {
    const pg = page(), pn = pg.panels[state.selPanel];
    if (!pn || pn.rect[3] < 0.12) return toast("Panel too small to split.");
    snapshot();
    const [x, y, w, h] = pn.rect;
    pn.rect = [x, y, w, h / 2];
    pg.panels.splice(state.selPanel + 1, 0, makePanel([x, y + h / 2, w, h / 2]));
    persist();
    draw();
  };

  $("#mc-split-v", view).onclick = () => {
    const pg = page(), pn = pg.panels[state.selPanel];
    if (!pn || pn.rect[2] < 0.12) return toast("Panel too small to split.");
    snapshot();
    const [x, y, w, h] = pn.rect;
    pn.rect = [x, y, w / 2, h];
    pg.panels.splice(state.selPanel + 1, 0, makePanel([x + w / 2, y, w / 2, h]));
    persist();
    draw();
  };

  $("#mc-clear-art", view).onclick = () => {
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    snapshot();
    pn.art = null; pn.panX = 0; pn.panY = 0; pn.zoom = 1;
    persist();
    draw();
  };

  $("#mc-del-panel", view).onclick = () => {
    const pg = page();
    if (pg.panels.length <= 1) return toast("Need at least one panel on a page.");
    snapshot();
    pg.panels.splice(state.selPanel, 1);
    state.selPanel = clamp(state.selPanel, 0, pg.panels.length - 1);
    persist();
    draw();
  };

  $("#mc-effect", view).onchange = (e) => {
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    snapshot();
    pn.effect = e.target.value;
    persist();
    draw();
  };
  $("#mc-zoom", view).oninput = (e) => {
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    pn.zoom = Number(e.target.value);
    persist();
    draw();
  };
  $("#mc-art-rot", view).oninput = (e) => {
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    pn.rot = Number(e.target.value);
    persist();
    draw();
  };
  $("#mc-pbg", view).oninput = (e) => {
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    pn.bg = e.target.value;
    persist();
    draw();
  };
  $("#mc-reset-pan", view).onclick = () => {
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    pn.panX = 0; pn.panY = 0; pn.zoom = 1; pn.rot = 0;
    persist();
    draw();
  };

  // Bubble inspector
  $("#mc-btext", view).oninput = (e) => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (b) { b.text = e.target.value; persist(); draw(); }
  };
  $("#mc-bfont", view).onchange = (e) => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (b) { snapshot(); b.font = e.target.value; persist(); draw(); }
  };
  $("#mc-bsize", view).oninput = (e) => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (b) { b.size = Number(e.target.value); persist(); draw(); }
  };
  $("#mc-bw", view).oninput = (e) => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (b) { b.w = Number(e.target.value); persist(); draw(); }
  };
  $("#mc-balpha", view).oninput = (e) => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (b) { b.alpha = Number(e.target.value); persist(); draw(); }
  };
  $("#mc-brot", view).oninput = (e) => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (b) { b.rot = Number(e.target.value); persist(); draw(); }
  };
  $("#mc-bcolor", view).oninput = (e) => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (b) { b.color = e.target.value; persist(); draw(); }
  };
  $("#mc-bfill", view).oninput = (e) => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (b) { b.fill = e.target.value; persist(); draw(); }
  };
  $("#mc-bshadow", view).onchange = (e) => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (b) { snapshot(); b.shadow = e.target.checked; persist(); draw(); }
  };
  $("#mc-bcenter", view).onclick = () => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    const pn = page().panels[state.selPanel];
    if (!b || !pn) return;
    snapshot();
    const r = panelPixelRect(page(), pn);
    const dx = (r.x + r.w / 2) - b.x;
    const dy = (r.y + r.h / 2) - b.y;
    b.x += dx; b.y += dy;
    if (b.tailX != null) b.tailX += dx;
    if (b.tailY != null) b.tailY += dy;
    persist();
    draw();
  };
  $("#mc-bdup", view).onclick = () => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (!b) return;
    snapshot();
    const copy = { ...b, id: uid("bb-"), x: b.x + 36, y: b.y + 36 };
    if (copy.tailX != null) copy.tailX += 36;
    if (copy.tailY != null) copy.tailY += 36;
    page().bubbles.push(copy);
    state.selBubble = copy.id;
    persist();
    draw();
  };
  $("#mc-bfront", view).onclick = () => {
    const pg = page();
    const idx = pg.bubbles.findIndex((x) => x.id === state.selBubble);
    if (idx < 0 || idx === pg.bubbles.length - 1) return;
    snapshot();
    const [b] = pg.bubbles.splice(idx, 1);
    pg.bubbles.push(b);
    persist();
    draw();
  };
  $("#mc-bdel", view).onclick = () => {
    const pg = page();
    const idx = pg.bubbles.findIndex((x) => x.id === state.selBubble);
    if (idx < 0) return;
    snapshot();
    pg.bubbles.splice(idx, 1);
    state.selBubble = null;
    persist();
    draw();
  };

  // Live Reading Preview
  $("#mc-preview", view).onclick = async () => {
    const off = document.createElement("canvas");
    const urls = [];
    for (const pg of state.project.pages) {
      await renderPageToCanvas(pg, off, false);
      urls.push(off.toDataURL("image/png"));
    }
    let idx = state.pageIdx, strip = false;
    const m = modal({
      title: `Preview: ${state.project.title || "Untitled Manga"}`,
      body: `
        <div class="mc-prev-bar">
          <button class="btn btn-sm" type="button" id="mpv-mode">Mode: Single Page</button>
          <span id="mpv-pg">Page ${idx + 1} / ${urls.length}</span>
        </div>
        <div id="mpv-stage" class="mc-prev-stage"></div>
      `,
      actions: `<button class="btn btn-sm" type="button" id="mpv-prev">◀ Prev</button><button class="btn btn-sm" type="button" id="mpv-next">Next ▶</button><button class="btn" type="button" data-close>Close</button>`,
    });
    const renderPrev = () => {
      const stg = $("#mpv-stage", m.root);
      $("#mpv-pg", m.root).textContent = strip ? `${urls.length} pages (Strip)` : `Page ${idx + 1} / ${urls.length}`;
      stg.innerHTML = strip
        ? urls.map((u) => `<img src="${u}" style="width:100%;max-width:640px;display:block;margin:0 auto 12px;border-radius:6px">`).join("")
        : `<img src="${urls[idx]}" style="max-width:100%;max-height:66vh;display:block;margin:0 auto;border-radius:8px;box-shadow:0 10px 30px rgba(0,0,0,.35)">`;
    };
    $("#mpv-mode", m.root).onclick = () => {
      strip = !strip;
      $("#mpv-mode", m.root).textContent = strip ? "Mode: Webtoon Strip" : "Mode: Single Page";
      renderPrev();
    };
    $("#mpv-prev", m.root).onclick = () => { if (!strip && idx > 0) { idx--; renderPrev(); } };
    $("#mpv-next", m.root).onclick = () => { if (!strip && idx < urls.length - 1) { idx++; renderPrev(); } };
    renderPrev();
  };

  // Backup & Load editable .kitsune.json project
  $("#mc-save-proj", view).onclick = async () => {
    const serializeArt = async (art) => {
      if (!art) return null;
      if (typeof art === "string") return art;
      if (art instanceof Blob) {
        return await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(art); });
      }
      return null;
    };
    const out = {
      ...state.project,
      pages: await Promise.all(state.project.pages.map(async (pg) => ({
        ...pg,
        panels: await Promise.all(pg.panels.map(async (pn) => ({ ...pn, art: await serializeArt(pn.art) }))),
      }))),
    };
    const blob = new Blob([JSON.stringify(out)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${(state.project.title || "manga-project").replace(/[^\w.-]+/g, "_")}.kitsune.json`;
    document.body.append(a); a.click(); a.remove();
    toast("Saved editable .kitsune.json project!");
  };

  $("#mc-load-proj", view).onclick = () => $("#mc-proj-file", view).click();
  $("#mc-proj-file", view).onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data?.pages?.length) throw new Error("Invalid project file.");
      snapshot();
      state.project = data;
      state.pageIdx = 0;
      state.selPanel = 0;
      state.selBubble = null;
      persist();
      draw();
      toast(`Loaded “${data.title || "Untitled"}”!`);
    } catch (err) { toast(err.message || "Could not load project."); }
    e.target.value = "";
  };

  // Keyboard shortcuts
  const onKey = (e) => {
    if (!view.isConnected) { window.removeEventListener("keydown", onKey); return; }
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey ? applyUndo(1) : applyUndo(-1)) draw();
      return;
    }
    if ((e.key === "Delete" || e.key === "Backspace") && state.selBubble) {
      e.preventDefault();
      $("#mc-bdel", view).click();
      return;
    }
    if (state.selBubble && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      const b = page().bubbles.find((x) => x.id === state.selBubble);
      if (!b) return;
      e.preventDefault();
      const step = e.shiftKey ? 16 : 4;
      const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
      const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
      b.x += dx; b.y += dy;
      if (b.tailX != null) b.tailX += dx;
      if (b.tailY != null) b.tailY += dy;
      persist();
      draw();
    }
  };
  window.addEventListener("keydown", onKey);

  // Filmstrip buttons
  $("#mc-pages", view).addEventListener("click", (e) => {
    if (e.target.id === "mc-add-pg") {
      snapshot();
      state.project.pages.push(blankPage("manga5"));
      state.pageIdx = state.project.pages.length - 1;
      state.selPanel = 0;
      state.selBubble = null;
      persist();
      draw();
    } else if (e.target.id === "mc-dup-pg") {
      snapshot();
      const cur = page();
      const copy = {
        ...cur,
        id: uid("pg-"),
        panels: cur.panels.map((p) => ({ ...p, id: uid("pn-"), rect: [...p.rect] })),
        bubbles: cur.bubbles.map((b) => ({ ...b, id: uid("bb-") })),
      };
      state.project.pages.splice(state.pageIdx + 1, 0, copy);
      state.pageIdx++;
      persist();
      draw();
    } else if (e.target.id === "mc-cover-pg") {
      snapshot();
      const title = (state.project.title || "UNTITLED MANGA").toUpperCase();
      const creator = localStorage.getItem("kitsuneCreator") || "Creator";
      const cover = blankPage("splash");
      cover.paper = "cream";
      cover.panels[0].effect = "speed";
      cover.bubbles = [
        { id: uid("bb-"), kind: "sfx", x: 600, y: 280, w: 960, size: 58, text: title, rot: -4, color: "#d93829" },
        { id: uid("bb-"), kind: "caption", x: 600, y: 1580, w: 460, size: 32, font: "serif", text: `Story & Art by ${creator}`, color: "#111111", fill: "#fff9e4" },
      ];
      state.project.pages.unshift(cover);
      state.pageIdx = 0;
      state.selPanel = 0;
      state.selBubble = null;
      persist();
      draw();
      toast("Inserted styled Cover Page as Page 1!");
    } else if (e.target.id === "mc-clr-pg") {
      snapshot();
      const pg = page();
      pg.panels.forEach((pn) => { pn.art = null; pn.panX = 0; pn.panY = 0; pn.zoom = 1; pn.rot = 0; pn.effect = "none"; pn.filter = "none"; pn.flipX = false; });
      pg.bubbles = [];
      state.selBubble = null;
      persist();
      draw();
      toast("Cleared current page (Cmd/Ctrl+Z to undo).");
    }
  });

  // Publish & Share Hub
  $("#mc-publish", view).onclick = async () => {
    const m = modal({
      title: "Publish & Share Manga",
      body: `
        <form class="form" id="mp-pub">
          <div><label class="lbl">Title</label><input class="field" id="mp-t" required value="${esc(state.project.title || "Untitled Manga")}"></div>
          <div><label class="lbl">Creator Name</label><input class="field" id="mp-c" required value="${esc(localStorage.getItem("kitsuneCreator") || "Creator")}"></div>
          <div><label class="lbl">Description</label><textarea class="field" id="mp-d" rows="2" placeholder="A short blurb for readers…"></textarea></div>
          <div><label class="lbl">License</label>
            <select class="field" id="mp-l">
              <option value="cc-by">CC BY 4.0 (Share with credit)</option>
              <option value="cc-by-sa">CC BY-SA 4.0</option>
              <option value="cc-by-nc">CC BY-NC 4.0</option>
              <option value="cc0">CC0 (Public domain)</option>
              <option value="arr">All rights reserved</option>
            </select>
          </div>
          <p class="status" id="mp-st"></p>
        </form>
      `,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="mp-pub">Publish & Open Share Hub</button>`,
    });
    $("#mp-pub", m.root).onsubmit = async (e) => {
      e.preventDefault();
      const st = $("#mp-st", m.root);
      st.textContent = "Rendering pages…";
      try {
        const title = $("#mp-t", m.root).value.trim() || "Untitled Manga";
        const creator = $("#mp-c", m.root).value.trim() || "Creator";
        const description = $("#mp-d", m.root).value.trim();
        const license = $("#mp-l", m.root).value;
        localStorage.setItem("kitsuneCreator", creator);
        state.project.title = title;
        persist();

        const offscreen = document.createElement("canvas");
        const blobs = [];
        for (let i = 0; i < state.project.pages.length; i++) {
          st.textContent = `Rendering page ${i + 1}/${state.project.pages.length}…`;
          await renderPageToCanvas(state.project.pages[i], offscreen, false, state.project.showPageNums ? i + 1 : 0);
          const blob = await new Promise((res) => offscreen.toBlob(res, "image/png"));
          blobs.push(blob);
        }

        const item = await saveItem({
          id: uid("v-"),
          type: "manga",
          title,
          author: creator,
          series: title,
          description,
          dir: state.project.dir || "rtl",
          pages: blobs.length,
          source: { kind: "blobs", blobs },
          cover: blobs[0],
          origin: "Manga Creator Pro",
          tags: ["my works", "manga creator"],
          status: "unread",
          rating: 0,
          added: Math.floor(Date.now() / 1000),
          work: { creator, license, created: Math.floor(Date.now() / 1000) },
        });
        m.close();
        toast(`Published “${title}”! Opening Share Hub…`);
        openShareHub(item);
      } catch (err) {
        st.className = "status err";
        st.textContent = err.message || "Publish failed.";
      }
    };
  };

  draw();
}
