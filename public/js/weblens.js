// Kitsune Browser · Creative Lenses, Ambient Soundscape, Study Flashcards & Reading Postcard
import { $, $$, esc, toast, modal } from "./util.js";

const PREF_LENS = "kitsune.webLens";
let _activeLens = "";
try { _activeLens = localStorage.getItem(PREF_LENS) || ""; } catch {}

export const LENSES = [
  { id: "", name: "Original", icon: "🌐", desc: "Page's normal styling" },
  { id: "manga", name: "Manga Print", icon: "🖋️", desc: "Inked comic borders & halftone paper" },
  { id: "broadsheet", name: "Broadsheet", icon: "📰", desc: "Vintage serif multi-column newspaper" },
  { id: "eink", name: "E-Ink Paper", icon: "📖", desc: "Calm, glare-free monochrome paper" },
  { id: "terminal", name: "CRT Terminal", icon: "💻", desc: "Phosphor amber hacker zine + scanlines" },
  { id: "study", name: "Study Blueprint", icon: "🧠", desc: "Crisp highlights + blue-line study grid" },
  { id: "zen", name: "Zen Spotlight", icon: "✨", desc: "Softly dims all except hovered section" },
];

const LENS_CSS = {
  manga: `
    :host, .kb-html, .kb-reader, body {
      background: #faf6ee !important;
      background-image: radial-gradient(rgba(20,20,20,.08) 1px, transparent 1px) !important;
      background-size: 8px 8px !important;
      color: #111 !important;
      font-family: "Atkinson Hyperlegible", "Inter", system-ui, sans-serif !important;
    }
    article, main, section, .kb-art {
      background: #fffdf8 !important;
      border: 3px solid #111 !important;
      box-shadow: 6px 6px 0 #111 !important;
      padding: 18px 22px !important;
      margin: 14px auto !important;
      border-radius: 4px !important;
    }
    h1, h2, h3 {
      text-transform: uppercase !important;
      letter-spacing: 0.03em !important;
      border-bottom: 3px solid #111 !important;
      padding-bottom: 4px !important;
      color: #111 !important;
    }
    img { filter: grayscale(0.85) contrast(1.25) !important; border: 2px solid #111 !important; }
    a { color: #111 !important; text-decoration: underline 2px solid #111 !important; font-weight: 700 !important; }
  `,
  broadsheet: `
    :host, .kb-html, .kb-reader, body {
      background: #f3ecdd !important;
      color: #1f1b16 !important;
      font-family: "Literata", "Georgia", "Times New Roman", serif !important;
      line-height: 1.65 !important;
    }
    h1 {
      font-size: 2.35em !important;
      text-align: center !important;
      border-top: 4px double #1f1b16 !important;
      border-bottom: 2px solid #1f1b16 !important;
      padding: 10px 0 !important;
      margin: 12px 0 18px !important;
      letter-spacing: -0.01em !important;
    }
    h2, h3 {
      border-bottom: 1px solid rgba(31,27,22,.35) !important;
      padding-bottom: 3px !important;
      font-variant: small-caps !important;
      letter-spacing: 0.03em !important;
    }
    .kb-art, article {
      column-width: 24ch;
      column-gap: 28px;
      column-rule: 1px solid rgba(31,27,22,.22);
    }
    .kb-art h1, .kb-art h2, article h1, article h2, img, figure, table, pre {
      column-span: all;
    }
    .kb-art > p:first-of-type::first-letter, article > p:first-of-type::first-letter {
      float: left;
      font-size: 3.4em;
      line-height: 0.85;
      padding: 4px 8px 0 0;
      font-weight: 700;
    }
    img { filter: sepia(0.28) contrast(1.06) !important; }
  `,
  eink: `
    :host, .kb-html, .kb-reader, body {
      background: #eae8e1 !important;
      color: #181816 !important;
      font-family: "Literata", Georgia, serif !important;
      letter-spacing: 0.005em !important;
      line-height: 1.78 !important;
    }
    * { box-shadow: none !important; text-shadow: none !important; background-color: transparent !important; }
    img, video { filter: grayscale(1) contrast(1.08) !important; }
    a { color: #181816 !important; text-decoration: underline !important; }
    blockquote, pre, code { border: 1px solid #999 !important; background: #e1dfd8 !important; padding: 2px 6px !important; }
  `,
  terminal: `
    :host, .kb-html, .kb-reader, body {
      background: #0c0e10 !important;
      background-image: repeating-linear-gradient(0deg, rgba(255,191,80,.035) 0 1px, transparent 1px 3px) !important;
      color: #ffcf70 !important;
      font-family: "IBM Plex Mono", ui-monospace, SFMono-Regular, monospace !important;
      line-height: 1.65 !important;
    }
    * { background-color: transparent !important; color: #ffcf70 !important; border-color: rgba(255,191,80,.35) !important; box-shadow: none !important; }
    h1::before { content: "$ "; opacity: 0.7; }
    h2::before { content: "## "; opacity: 0.7; }
    h3::before { content: ">>> "; opacity: 0.7; }
    a { color: #7ee787 !important; text-decoration: underline !important; }
    code, pre { background: rgba(255,191,80,.08) !important; border: 1px solid rgba(255,191,80,.3) !important; }
    img { filter: sepia(1) hue-rotate(-5deg) saturate(1.8) contrast(1.05) opacity(0.9) !important; border: 1px solid rgba(255,191,80,.4) !important; }
  `,
  study: `
    :host, .kb-html, .kb-reader, body {
      background: #f5f9ff !important;
      background-image: linear-gradient(rgba(37,99,235,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,.06) 1px, transparent 1px) !important;
      background-size: 24px 24px !important;
      color: #10213d !important;
      font-family: "Inter", system-ui, sans-serif !important;
      line-height: 1.75 !important;
    }
    h1, h2, h3 {
      color: #1d4ed8 !important;
      border-left: 4px solid #2563eb !important;
      padding-left: 10px !important;
    }
    strong, b { background: rgba(250, 204, 21, 0.35) !important; padding: 0 2px !important; border-radius: 3px !important; }
    blockquote {
      border-left: 4px solid #0ea5e9 !important;
      background: rgba(14,165,233,.08) !important;
      padding: 10px 14px !important;
      border-radius: 0 8px 8px 0 !important;
    }
    a { color: #1d4ed8 !important; }
  `,
  zen: `
    p, li, blockquote, pre, h1, h2, h3, h4, figure, table {
      transition: opacity 0.18s ease, filter 0.18s ease !important;
      opacity: 0.3 !important;
    }
    p:hover, li:hover, blockquote:hover, pre:hover, h1:hover, h2:hover, h3:hover, h4:hover, figure:hover, table:hover {
      opacity: 1 !important;
      filter: none !important;
    }
  `,
};

export const currentLens = () => _activeLens;

export function applyLens(root, id = _activeLens) {
  _activeLens = id || "";
  try { localStorage.setItem(PREF_LENS, _activeLens); } catch {}
  if (!root) return;
  const target = root.shadowRoot || root;
  const old = target.querySelector?.("#kb-lens-css");
  if (old) old.remove();
  if (!_activeLens || !LENS_CSS[_activeLens]) return;
  const st = document.createElement("style");
  st.id = "kb-lens-css";
  st.textContent = LENS_CSS[_activeLens];
  target.appendChild(st);
}

// ---------- Zero-File Synthesized Ambient Soundscape (Web Audio API) ----------
let _audio = null;
let _soundKind = "off";
let _soundVol = 0.25;

function ensureAudio() {
  if (!_audio) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    _audio = { ctx: new AC(), nodes: [], master: null };
    _audio.master = _audio.ctx.createGain();
    _audio.master.gain.value = _soundVol;
    _audio.master.connect(_audio.ctx.destination);
  }
  if (_audio.ctx.state === "suspended") _audio.ctx.resume().catch(() => {});
  return _audio;
}

function stopSoundNodes() {
  if (!_audio) return;
  _audio.nodes.forEach((n) => { try { n.stop?.(); n.disconnect?.(); } catch {} });
  _audio.nodes = [];
}

function createNoiseBuffer(ctx, kind) {
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const out = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    if (kind === "brown") {
      last = (last + 0.02 * white) / 1.02;
      out[i] = last * 3.2;
    } else if (kind === "pink") {
      last = 0.96 * last + 0.04 * white;
      out[i] = (last * 2.4 + white * 0.12);
    } else {
      out[i] = white;
    }
  }
  return buf;
}

export function setSoundscape(kind) {
  _soundKind = kind;
  stopSoundNodes();
  if (kind === "off") return;
  const a = ensureAudio();
  if (!a) return toast("Web Audio isn't available in this browser.");
  const { ctx, master } = a;

  const src = ctx.createBufferSource();
  src.buffer = createNoiseBuffer(ctx, kind === "fire" ? "brown" : kind === "wind" ? "pink" : "pink");
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  if (kind === "rain") { filter.type = "bandpass"; filter.frequency.value = 1100; filter.Q.value = 0.55; }
  else if (kind === "cafe") { filter.type = "lowpass"; filter.frequency.value = 420; filter.Q.value = 0.7; }
  else if (kind === "fire") { filter.type = "lowpass"; filter.frequency.value = 260; filter.Q.value = 0.8; }
  else if (kind === "wind") { filter.type = "bandpass"; filter.frequency.value = 340; filter.Q.value = 1.6; }

  const gain = ctx.createGain();
  gain.gain.value = kind === "fire" ? 0.95 : kind === "rain" ? 0.55 : 0.65;

  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
  a.nodes.push(src, filter, gain);

  // Subtle slow modulation for wind
  if (kind === "wind") {
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.12;
    lfoGain.gain.value = 160;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    a.nodes.push(lfo, lfoGain);
  }
}

export function setSoundVolume(v) {
  _soundVol = Math.max(0, Math.min(1, v));
  if (_audio?.master) _audio.master.gain.value = _soundVol;
}

// ---------- Study Flashcard Generator ----------
function buildFlashcards(root) {
  const target = root?.shadowRoot || root;
  if (!target?.querySelectorAll) return [];
  const cards = [];
  const heads = [...target.querySelectorAll("h2, h3, h4")].slice(0, 14);
  for (const h of heads) {
    const q = (h.textContent || "").replace(/\s+/g, " ").trim();
    if (!q || q.length < 4 || q.length > 110) continue;
    let el = h.nextElementSibling;
    let ans = "";
    while (el && !/^H[1-4]$/.test(el.tagName)) {
      if (/^(P|LI|BLOCKQUOTE)$/.test(el.tagName)) {
        const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
        if (txt.length > 24) { ans = txt.slice(0, 320); break; }
      }
      el = el.nextElementSibling;
    }
    if (ans) cards.push({ q, a: ans });
  }
  return cards;
}

// ---------- Canvas Reading Postcard Generator ----------
function renderPostcard(canvas, title, site, quote, mins) {
  const W = 900, H = 472;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  // Background gradient
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#14182e");
  g.addColorStop(0.55, "#2b1e3d");
  g.addColorStop(1, "#5c2f3f");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Subtle glow circle
  const rg = ctx.createRadialGradient(W * 0.82, H * 0.2, 20, W * 0.82, H * 0.2, 280);
  rg.addColorStop(0, "rgba(255,190,110,.28)");
  rg.addColorStop(1, "rgba(255,190,110,0)");
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, W, H);
  // Frame
  ctx.strokeStyle = "rgba(255,255,255,.18)";
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  // Tag
  ctx.fillStyle = "#f5b971";
  ctx.font = "700 15px -apple-system, system-ui, sans-serif";
  ctx.fillText(`KITSUNE READING CARD  ·  ${site.toUpperCase()}  ·  ~${mins} MIN READ`, 60, 78);
  // Title wrap
  ctx.fillStyle = "#fff8ee";
  ctx.font = "700 40px Georgia, serif";
  const wrapText = (text, x, y, maxW, lh, maxLines) => {
    const words = String(text || "").split(/\s+/);
    let line = "", lines = 0;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, y + lines * lh);
        lines++;
        if (lines >= maxLines) return y + lines * lh;
        line = w;
      } else line = test;
    }
    if (line) { ctx.fillText(line, x, y + lines * lh); lines++; }
    return y + lines * lh;
  };
  const afterTitle = wrapText(title || "Untitled Page", 60, 145, W - 120, 48, 3);
  // Pull-quote
  if (quote) {
    ctx.fillStyle = "rgba(255,248,238,.82)";
    ctx.font = "italic 22px Georgia, serif";
    wrapText(`“${quote.slice(0, 220)}”`, 60, Math.min(afterTitle + 36, 320), W - 120, 32, 3);
  }
  // Footer
  ctx.fillStyle = "rgba(255,255,255,.55)";
  ctx.font = "500 15px -apple-system, system-ui, sans-serif";
  ctx.fillText("Captured in Kitsune Browser · Script-free reading", 60, H - 54);
}

// ---------- Interactive Modal ----------
export function openLensModal(ctx) {
  const t = ctx.T();
  const root = ctx.getRoot?.();
  const m = modal({
    title: "Lenses & Reading Studio",
    wide: true,
    body: `
      <p class="hint" style="margin-top:0">Transform any live page in one click. Non-destructive and switches back anytime.</p>
      <div class="kb-lens-grid" id="kl-grid">
        ${LENSES.map((l) => `<button type="button" class="kb-lens-card" data-lens="${l.id}" aria-pressed="${_activeLens === l.id}">
          <span class="kb-lens-ico">${l.icon}</span>
          <strong>${esc(l.name)}</strong>
          <small>${esc(l.desc)}</small>
        </button>`).join("")}
      </div>

      <div class="kb-snd-panel">
        <div class="kb-snd-head"><span>Ambient Soundscape (synthesized offline)</span><span class="muted" id="kl-snd-lbl">${_soundKind === "off" ? "Off" : _soundKind}</span></div>
        <div class="kb-snd-btns">
          ${[["off", "🔇 Off"], ["rain", "🌧 Rain"], ["cafe", "☕ Cafe"], ["fire", "🔥 Fireplace"], ["wind", "🍃 Wind"]]
            .map(([k, n]) => `<button type="button" class="kb-snd-btn" data-snd="${k}" aria-pressed="${_soundKind === k}">${n}</button>`).join("")}
        </div>
        <div class="kb-snd-vol"><span>Volume</span><input type="range" id="kl-vol" min="0" max="1" step="0.02" value="${_soundVol}"></div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
        <button type="button" class="btn" id="kl-quiz">🧠 Generate Study Flashcards</button>
        <button type="button" class="btn btn-accent" id="kl-card">🎨 Create Reading Postcard</button>
      </div>
      <div id="kl-extra"></div>
    `,
    actions: `<button class="btn btn-accent" type="button" data-close>Done</button>`,
  });

  m.root.addEventListener("click", (e) => {
    const lb = e.target.closest("[data-lens]");
    if (lb) {
      applyLens(root, lb.dataset.lens);
      $$("[data-lens]", m.root).forEach((b) => b.setAttribute("aria-pressed", String(b === lb)));
      ctx.onLensChange?.(lb.dataset.lens);
      toast(lb.dataset.lens ? `Lens: ${LENSES.find((x) => x.id === lb.dataset.lens)?.name}` : "Original page style restored", { ms: 1500 });
      return;
    }
    const sb = e.target.closest("[data-snd]");
    if (sb) {
      setSoundscape(sb.dataset.snd);
      $$("[data-snd]", m.root).forEach((b) => b.setAttribute("aria-pressed", String(b === sb)));
      $("#kl-snd-lbl", m.root).textContent = sb.dataset.snd === "off" ? "Off" : sb.dataset.snd;
    }
  });

  $("#kl-vol", m.root).oninput = (e) => setSoundVolume(parseFloat(e.target.value));

  $("#kl-quiz", m.root).onclick = () => {
    const extra = $("#kl-extra", m.root);
    const cards = buildFlashcards(root);
    if (!cards.length) {
      extra.innerHTML = `<p class="hint" style="margin-top:10px">Open an article with headings to generate flashcards.</p>`;
      return;
    }
    extra.innerHTML = `<div style="margin-top:12px"><h4 style="margin:0 0 8px">Study Flashcards (${cards.length}) — click to reveal</h4>${cards.map((c) => `<details class="kb-quiz-card"><summary>${esc(c.q)}?</summary><p>${esc(c.a)}</p></details>`).join("")}</div>`;
  };

  $("#kl-card", m.root).onclick = () => {
    const extra = $("#kl-extra", m.root);
    const target = root?.shadowRoot || root;
    const quote = target?.querySelector?.("blockquote, p")?.textContent?.replace(/\s+/g, " ").trim() || "";
    const words = (target?.textContent || "").trim().split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.round(words / 220));
    extra.innerHTML = `<div class="kb-postcard-wrap"><canvas id="kl-canvas"></canvas><div style="margin-top:8px"><button type="button" class="btn btn-accent" id="kl-dl">Download PNG</button></div></div>`;
    const canvas = $("#kl-canvas", extra);
    renderPostcard(canvas, t?.title || "Reading Card", ctx.host(t?.url || "") || "Kitsune", quote, mins);
    $("#kl-dl", extra).onclick = () => {
      const a = document.createElement("a");
      a.download = `kitsune-card-${(ctx.host(t?.url || "") || "page").replace(/\W+/g, "-")}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
    };
  };
}
