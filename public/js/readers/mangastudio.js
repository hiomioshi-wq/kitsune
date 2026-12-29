// Manga Reader Studio: image enhancement filter presets, live contrast/saturation
// sliders, panel spotlight mask, floating thumbnail filmstrip dock, session pace HUD,
// procedural page-turn paper SFX, and one-click reading macro profiles.
import { $, $$, esc, toast, modal } from "../util.js";
import { pageSrc } from "../store.js";


const STORE_KEY = "kitsune.mangaStudio.v1";

const PRESETS = {
  original: { label: "Original", sub: "Unfiltered art", contrast: 100, saturate: 100, sepia: 0, invert: 0, grayscale: 0 },
  crisp: { label: "Crisp Ink", sub: "High-contrast B&W", contrast: 132, saturate: 0, sepia: 0, invert: 0, grayscale: 100 },
  paper: { label: "Paper Warm", sub: "Soft cream tint", contrast: 106, saturate: 90, sepia: 24, invert: 0, grayscale: 0 },
  sepia: { label: "Archive Sepia", sub: "Vintage print", contrast: 112, saturate: 75, sepia: 55, invert: 0, grayscale: 0 },
  midnight: { label: "Midnight Invert", sub: "Dark room safe", contrast: 108, saturate: 85, sepia: 8, invert: 100, grayscale: 0 },
  vibrant: { label: "Vibrant Pop", sub: "Rich webtoon color", contrast: 112, saturate: 138, sepia: 0, invert: 0, grayscale: 0 },
  noir: { label: "Noir High-Key", sub: "Dramatic ink B&W", contrast: 158, saturate: 0, sepia: 0, invert: 0, grayscale: 100 },
  matcha: { label: "Matcha Print", sub: "Soft botanical", contrast: 104, saturate: 78, sepia: 28, invert: 0, grayscale: 0 },
};

const DEFAULT_PREFS = {
  preset: "original",
  contrast: 100,
  saturate: 100,
  sepia: 0,
  invert: 0,
  grayscale: 0,
  mask: "off", // off | dim | warm
  maskSize: 180,
  filmstrip: false,
  hud: false,
  hudCollapsed: false,
  sfx: false,
};

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : { ...DEFAULT_PREFS };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}
function savePrefs(p) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); } catch {}
}

let S = {
  ctx: null,
  prefs: loadPrefs(),
  drawer: null,
  hudEl: null,
  maskEl: null,
  filmEl: null,
  maskHandler: null,
  timer: 0,
  tab: "filters",
  sessionStart: Date.now(),
  pagesSeen: new Set(),
  lastPage: -1,
  audioCtx: null,
};

function hasAnyActive() {
  const p = S.prefs;
  return !!(
    p.preset !== "original" ||
    p.contrast !== 100 ||
    p.saturate !== 100 ||
    p.sepia > 0 ||
    p.invert > 0 ||
    p.grayscale > 0 ||
    p.mask !== "off" ||
    p.filmstrip ||
    p.hud ||
    p.sfx
  );
}

function updateTriggerDot() {
  $("#r-studio")?.classList.toggle("has-active", hasAnyActive());
}

// ---------- Procedural Web Audio Page-Turn SFX ----------
export function playPageTurn() {
  if (!S.prefs.sfx) return;
  try {
    if (!S.audioCtx) S.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const ac = S.audioCtx;
    if (ac.state === "suspended") ac.resume().catch(() => {});
    const dur = 0.085;
    const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.sin((i / data.length) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.14;
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1600, ac.currentTime);
    filter.frequency.exponentialRampToValueAtTime(750, ac.currentTime + dur);
    filter.Q.value = 1.1;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.001, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.18, ac.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start();
  } catch {}
}

// ---------- Live Image Enhancement Filter Pipeline ----------
function applyFilters() {
  const stage = $("#r-stage");
  if (!stage) return;
  const p = S.prefs;
  const parts = [];
  if (p.contrast !== 100) parts.push(`contrast(${p.contrast}%)`);
  if (p.saturate !== 100) parts.push(`saturate(${p.saturate}%)`);
  if (p.sepia > 0) parts.push(`sepia(${p.sepia}%)`);
  if (p.grayscale > 0) parts.push(`grayscale(${p.grayscale}%)`);
  if (p.invert > 0) parts.push(`invert(${p.invert}%)`);
  stage.style.filter = parts.join(" ");
}

// ---------- Panel Spotlight Mask ----------
function syncMask() {
  if (S.prefs.mask === "off") {
    S.maskEl?.remove();
    S.maskEl = null;
    if (S.maskHandler) {
      window.removeEventListener("pointermove", S.maskHandler);
      S.maskHandler = null;
    }
    return;
  }
  if (!S.maskEl) {
    const el = document.createElement("div");
    el.className = "rs-mask-wrap";
    el.innerHTML = `<div class="rs-mask-top"></div><div class="rs-mask-band"></div><div class="rs-mask-bot"></div>`;
    document.body.append(el);
    S.maskEl = el;
  }
  S.maskEl.classList.toggle("warm", S.prefs.mask === "warm");
  let y = Math.round(window.innerHeight * 0.45);
  const draw = () => {
    if (!S.maskEl) return;
    const h = Number(S.prefs.maskSize) || 180;
    const topH = Math.max(0, Math.min(window.innerHeight - h, y - h / 2));
    const botTop = topH + h;
    const [top, band, bot] = S.maskEl.children;
    top.style.top = "0px";
    top.style.height = `${topH}px`;
    band.style.top = `${topH}px`;
    band.style.height = `${h}px`;
    bot.style.top = `${botTop}px`;
    bot.style.height = `${Math.max(0, window.innerHeight - botTop)}px`;
  };
  if (!S.maskHandler) {
    S.maskHandler = (e) => {
      if ($("#reader")?.hidden) return;
      y = e.clientY;
      draw();
    };
    window.addEventListener("pointermove", S.maskHandler, { passive: true });
  }
  draw();
}

// ---------- Floating Thumbnail Filmstrip Dock ----------
function syncFilmstrip() {
  if (!S.prefs.filmstrip || !S.ctx || $("#reader")?.hidden) {
    S.filmEl?.remove();
    S.filmEl = null;
    return;
  }
  const it = S.ctx.item();
  if (!it?.pages) return;
  if (!S.filmEl) {
    const dock = document.createElement("div");
    dock.className = "rs-filmstrip";
    dock.setAttribute("role", "navigation");
    dock.setAttribute("aria-label", "Page filmstrip");
    dock.onclick = (e) => {
      const btn = e.target.closest("[data-fp]");
      if (btn) S.ctx.jump(+btn.dataset.fp);
    };
    document.body.append(dock);
    S.filmEl = dock;
  }
  const cur = S.ctx.page();
  const marks = new Set((S.ctx.marks?.() || []).map((m) => m.pos));
  const notes = new Set(Object.keys(S.ctx.notes?.() || {}).map((k) => +k));
  const maxShown = Math.min(it.pages, 60);
  const start = Math.max(0, Math.min(it.pages - maxShown, cur - Math.floor(maxShown / 2)));
  const end = start + maxShown;

  if (S.filmEl.dataset.range !== `${it.id}:${start}:${end}`) {
    S.filmEl.dataset.range = `${it.id}:${start}:${end}`;
    let html = "";
    for (let i = start; i < end; i++) {
      const dot = marks.has(i) ? `<span class="rs-film-dot" style="background:#ffd36b"></span>` : notes.has(i) ? `<span class="rs-film-dot" style="background:#7fd6c2"></span>` : "";
      html += `<button type="button" class="rs-film-item${i === cur ? " cur" : ""}" data-fp="${i}" aria-label="Page ${i + 1}"><img alt="" loading="lazy" data-fi="${i}">${dot}<span class="rs-film-num">${i + 1}</span></button>`;
    }
    S.filmEl.innerHTML = html;
    // Lazy hydrate mini thumbnails
    S.filmEl.querySelectorAll("img[data-fi]").forEach((img) => {
      const p = +img.dataset.fi;
      pageSrc(it, p).then((src) => { if (img.isConnected) img.src = src; }).catch(() => {});
    });
  } else {
    $$(".rs-film-item", S.filmEl).forEach((el) => {
      el.classList.toggle("cur", +el.dataset.fp === cur);
    });
  }
  S.filmEl.querySelector(".rs-film-item.cur")?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
}

// ---------- Manga Session Pace HUD ----------
function syncHud() {
  if (!S.prefs.hud || !S.ctx || $("#reader")?.hidden) {
    S.hudEl?.remove();
    S.hudEl = null;
    clearInterval(S.timer);
    S.timer = 0;
    return;
  }
  if (!S.hudEl) {
    const hud = document.createElement("div");
    hud.className = "rs-hud";
    hud.style.bottom = S.prefs.filmstrip ? "150px" : "58px";
    hud.onclick = (e) => {
      if (e.target.closest(".rs-hud-x")) {
        S.prefs.hud = false;
        savePrefs(S.prefs);
        syncHud();
        updateTriggerDot();
        renderDrawer();
        return;
      }
      S.prefs.hudCollapsed = !S.prefs.hudCollapsed;
      savePrefs(S.prefs);
      hud.classList.toggle("collapsed", S.prefs.hudCollapsed);
    };
    document.body.append(hud);
    S.hudEl = hud;
  }
  S.hudEl.style.bottom = S.prefs.filmstrip ? "150px" : "58px";
  S.hudEl.classList.toggle("collapsed", !!S.prefs.hudCollapsed);

  const tick = () => {
    if (!S.hudEl || !S.ctx || $("#reader")?.hidden) return;
    const it = S.ctx.item();
    const total = it?.pages || 1;
    const cur = S.ctx.page() + 1;
    const readCount = Math.max(1, S.pagesSeen.size);
    const secs = Math.max(1, Math.floor((Date.now() - S.sessionStart) / 1000));
    const secPerPage = secs / readCount;
    const leftPages = Math.max(0, total - cur);
    const etaMins = Math.round((leftPages * secPerPage) / 60);
    const etaClock = leftPages > 0 ? new Date(Date.now() + leftPages * secPerPage * 1000).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "Done";
    const pct = Math.round((cur / total) * 100);

    S.hudEl.innerHTML = `
      <span class="rs-hud-dot" aria-hidden="true"></span>
      <strong>${cur}/${total}</strong>
      <span class="rs-hud-detail" style="display:inline-flex;align-items:center;gap:10px">
        <span class="rs-hud-sep"></span>
        <span><strong>${secPerPage.toFixed(1)}s</strong> <span class="rs-hud-muted">/pg</span></span>
        <span class="rs-hud-sep"></span>
        <span class="rs-hud-bar"><i style="width:${pct}%"></i></span>
        <span class="rs-hud-muted">${leftPages ? `ETA ${etaClock}${etaMins ? ` (${etaMins}m)` : ""}` : "Finished"}</span>
      </span>
      <button type="button" class="rs-hud-x" aria-label="Hide Pace HUD">×</button>
    `;
  };
  tick();
  if (!S.timer) S.timer = setInterval(tick, 1000);
}

// ---------- Studio Drawer ----------
function applyPreset(id) {
  const pre = PRESETS[id];
  if (!pre) return;
  S.prefs.preset = id;
  S.prefs.contrast = pre.contrast;
  S.prefs.saturate = pre.saturate;
  S.prefs.sepia = pre.sepia;
  S.prefs.invert = pre.invert;
  S.prefs.grayscale = pre.grayscale;
  savePrefs(S.prefs);
  applyFilters();
  updateTriggerDot();
  renderDrawer();
}

function renderDrawer() {
  if (!S.drawer) return;
  const body = $("#rs-mg-body", S.drawer);
  if (!body) return;
  const p = S.prefs;
  $$(".rs-tab", S.drawer).forEach((t) => t.setAttribute("aria-selected", String(t.dataset.tab === S.tab)));

  if (S.tab === "filters") {
    body.innerHTML = `
      <div class="rs-sec">
        <div class="rs-sec-label">Color &amp; Ink Presets</div>
        <div class="rs-grid-2">
          ${Object.entries(PRESETS)
            .map(([id, pr]) => `<button type="button" class="rs-tile" data-pre="${id}" aria-pressed="${p.preset === id}"><b>${pr.label}</b><small>${pr.sub}</small></button>`)
            .join("")}
        </div>
      </div>
      <div class="rs-sec">
        <div class="rs-sec-label">Fine-Tune Pipeline</div>
        <div class="rs-slider-row">
          <label>Contrast <strong>${p.contrast}%</strong></label>
          <input type="range" id="rs-mg-con" min="60" max="170" step="2" value="${p.contrast}">
        </div>
        <div class="rs-slider-row">
          <label>Saturation <strong>${p.saturate}%</strong></label>
          <input type="range" id="rs-mg-sat" min="0" max="180" step="5" value="${p.saturate}">
        </div>
        <div class="rs-slider-row">
          <label>Paper Warmth (Sepia) <strong>${p.sepia}%</strong></label>
          <input type="range" id="rs-mg-sep" min="0" max="80" step="2" value="${p.sepia}">
        </div>
        <button type="button" class="rs-btn rs-btn-sm" data-pre="original" style="width:100%">Reset filters</button>
      </div>
    `;
  } else if (S.tab === "cinema") {
    body.innerHTML = `
      <div class="rs-sec">
        <div class="rs-sec-label">One-Click Macro Profiles</div>
        <div class="rs-grid-2">
          <button type="button" class="rs-tile" data-macro="classic"><b>Classic Manga</b><small>Crisp Ink · SFX · HUD</small></button>
          <button type="button" class="rs-tile" data-macro="night"><b>Late Night</b><small>Invert · Mask · Quiet</small></button>
          <button type="button" class="rs-tile" data-macro="webtoon"><b>Vibrant Flow</b><small>Pop Color · Filmstrip</small></button>
          <button type="button" class="rs-tile" data-macro="archive"><b>Art Archive</b><small>Original · Clean view</small></button>
        </div>
      </div>
      <div class="rs-sec">
        <div class="rs-sec-label">Cinema &amp; Creative 3.0</div>
        <div class="rs-grid-2">
          <button type="button" class="rs-tile" data-m3="autopan"><b>Auto-Pan Cinema</b><small>Hands-free slideshow</small></button>
          <button type="button" class="rs-tile" data-m3="wall"><b>Visual Page Wall</b><small>Filter &amp; jump grid</small></button>
          <button type="button" class="rs-tile" data-m3="sketch"><b>Sketch Overlay</b><small>Draw &amp; save PNG</small></button>
          <button type="button" class="rs-tile" data-m3="stitch"><b>Spread Stitcher</b><small>Export 2-page PNG</small></button>
          <button type="button" class="rs-tile" data-m3="mixer" style="grid-column:1/-1"><b>Mood Mixer Studio</b><small>8-track live ambient soundscapes &amp; visualizer</small></button>
        </div>
      </div>
    `;
  } else {
    body.innerHTML = `
      <div class="rs-sec">
        <div class="rs-sec-label">Reader Tools</div>
        <div class="rs-grid-2">
          <button type="button" class="rs-tile" data-act="filmstrip" aria-pressed="${p.filmstrip}"><b>Filmstrip Dock</b><small>Quick visual scrub</small></button>
          <button type="button" class="rs-tile" data-act="hud" aria-pressed="${p.hud}"><b>Session HUD</b><small>Pace &amp; finish ETA</small></button>
          <button type="button" class="rs-tile" data-act="sfx" aria-pressed="${p.sfx}"><b>Page-Turn SFX</b><small>Soft paper rustle</small></button>
          <button type="button" class="rs-tile" data-act="guided"><b>Guided Panels</b><small>Panel-by-panel (G)</small></button>
        </div>
      </div>
      <div class="rs-sec">
        <div class="rs-sec-label"><span>Panel Spotlight Mask</span><span>${p.mask === "off" ? "Off" : p.maskSize + "px"}</span></div>
        <div class="rs-chip-row" style="margin-bottom:8px">
          ${[["off", "Off"], ["dim", "Dark Mask"], ["warm", "Warm Strip"]]
            .map(([v, l]) => `<button type="button" class="rs-chip" data-mask="${v}" aria-pressed="${p.mask === v}">${l}</button>`)
            .join("")}
        </div>
        ${p.mask !== "off" ? `<div class="rs-slider-row"><label>Band height <strong>${p.maskSize}px</strong></label><input type="range" id="rs-mg-mh" min="90" max="420" step="10" value="${p.maskSize}"></div>` : ""}
      </div>
      <div class="rs-sec">
        <div class="rs-sec-label">Quick Action</div>
        <div class="rs-grid-2">
          <button type="button" class="rs-btn rs-btn-sm" data-click="r-clip">Clip Panel (C)</button>
          <button type="button" class="rs-btn rs-btn-sm" data-click="r-text">Page OCR (O)</button>
        </div>
      </div>
    `;
  }

  body.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.pre) { applyPreset(b.dataset.pre); return; }
    if (b.dataset.m3 === "autopan") { toggleDrawer(false); toggleAutoPan(S.ctx, 6); return; }
    if (b.dataset.m3 === "wall") { toggleDrawer(false); openMangaWall(S.ctx); return; }
    if (b.dataset.m3 === "sketch") { toggleDrawer(false); toggleSketchMode(); return; }
    if (b.dataset.m3 === "stitch") { toggleDrawer(false); openSpreadStitcher(S.ctx); return; }
    if (b.dataset.m3 === "mixer") { toggleDrawer(false); import("../ambient-mixer.js").then((m) => m.openMoodMixer(true)).catch((err) => toast(err.message)); return; }
    if (b.dataset.macro) {
      const m = b.dataset.macro;
      if (m === "classic") { Object.assign(S.prefs, PRESETS.crisp, { preset: "crisp", sfx: true, hud: true, mask: "off" }); }
      else if (m === "night") { Object.assign(S.prefs, PRESETS.midnight, { preset: "midnight", sfx: false, mask: "dim", maskSize: 200 }); }
      else if (m === "webtoon") { Object.assign(S.prefs, PRESETS.vibrant, { preset: "vibrant", filmstrip: true, mask: "off" }); }
      else if (m === "archive") { Object.assign(S.prefs, PRESETS.original, { preset: "original", mask: "off", filmstrip: false, hud: false }); }
      savePrefs(S.prefs); applyFilters(); syncMask(); syncFilmstrip(); syncHud(); updateTriggerDot(); renderDrawer();
      toast(`Applied ${b.querySelector("b")?.textContent || "profile"}.`);
      return;
    }
    if (b.dataset.act === "filmstrip") { S.prefs.filmstrip = !S.prefs.filmstrip; savePrefs(S.prefs); syncFilmstrip(); syncHud(); }
    else if (b.dataset.act === "hud") { S.prefs.hud = !S.prefs.hud; savePrefs(S.prefs); syncHud(); }
    else if (b.dataset.act === "sfx") { S.prefs.sfx = !S.prefs.sfx; savePrefs(S.prefs); if (S.prefs.sfx) playPageTurn(); toast(S.prefs.sfx ? "Page-turn SFX on." : "Page-turn SFX off."); }
    else if (b.dataset.act === "guided") { toggleDrawer(false); $("#r-guided")?.click(); return; }
    else if (b.dataset.mask) { S.prefs.mask = b.dataset.mask; savePrefs(S.prefs); syncMask(); }
    else if (b.dataset.click) { toggleDrawer(false); document.getElementById(b.dataset.click)?.click(); return; }
    updateTriggerDot();
    renderDrawer();
  };

  $("#rs-mg-con", body)?.addEventListener("input", (e) => {
    S.prefs.contrast = +e.target.value; S.prefs.preset = "custom"; savePrefs(S.prefs); applyFilters(); updateTriggerDot();
  });
  $("#rs-mg-sat", body)?.addEventListener("input", (e) => {
    S.prefs.saturate = +e.target.value; S.prefs.preset = "custom"; savePrefs(S.prefs); applyFilters(); updateTriggerDot();
  });
  $("#rs-mg-sep", body)?.addEventListener("input", (e) => {
    S.prefs.sepia = +e.target.value; S.prefs.preset = "custom"; savePrefs(S.prefs); applyFilters(); updateTriggerDot();
  });
  $("#rs-mg-mh", body)?.addEventListener("input", (e) => {
    S.prefs.maskSize = +e.target.value; savePrefs(S.prefs); syncMask(); renderDrawer();
  });
}

export function toggleDrawer(force) {
  const open = force !== undefined ? force : !S.drawer;
  if (!open) { S.drawer?.remove(); S.drawer = null; return; }
  if (S.drawer) return;
  const d = document.createElement("div");
  d.className = "rs-drawer";
  d.setAttribute("role", "dialog");
  d.setAttribute("aria-label", "Manga Reader Studio");
  d.innerHTML = `
    <div class="rs-drawer-head">
      <span class="rs-drawer-title">Manga Studio <span class="rs-badge">3.0</span></span>
      <button type="button" class="rs-btn rs-btn-sm" id="rs-mg-x">Done</button>
    </div>
    <div class="rs-tabs" role="tablist">
      <button type="button" class="rs-tab" role="tab" data-tab="filters" aria-selected="true">Filters</button>
      <button type="button" class="rs-tab" role="tab" data-tab="tools" aria-selected="false">Dock &amp; HUD</button>
      <button type="button" class="rs-tab" role="tab" data-tab="cinema" aria-selected="false">Cinema 3.0</button>
    </div>
    <div id="rs-mg-body"></div>
  `;
  document.body.append(d);
  S.drawer = d;
  $("#rs-mg-x", d).onclick = () => toggleDrawer(false);
  d.querySelector(".rs-tabs").onclick = (e) => {
    const t = e.target.closest("[data-tab]");
    if (!t) return;
    S.tab = t.dataset.tab;
    renderDrawer();
  };
  renderDrawer();
}

export function onPageChange(pageIdx) {
  if (!S.ctx) return;
  if (S.lastPage !== -1 && S.lastPage !== pageIdx) playPageTurn();
  S.lastPage = pageIdx;
  S.pagesSeen.add(pageIdx);
  if (S.prefs.filmstrip) syncFilmstrip();
}

export function detach() {
  detachAll();
  toggleDrawer(false);
  S.hudEl?.remove(); S.hudEl = null;
  S.maskEl?.remove(); S.maskEl = null;
  S.filmEl?.remove(); S.filmEl = null;
  clearInterval(S.timer); S.timer = 0;
  if (S.maskHandler) {
    window.removeEventListener("pointermove", S.maskHandler);
    S.maskHandler = null;
  }
  const stage = $("#r-stage");
  if (stage) stage.style.filter = "";
  S.ctx = null;
}

export function attach(ctx) {
  detach();
  S.ctx = ctx;
  S.sessionStart = Date.now();
  S.pagesSeen = new Set([ctx.page()]);
  S.lastPage = ctx.page();
  setTimeout(() => {
    if (!S.ctx || $("#reader")?.hidden) return;
    applyFilters();
    syncMask();
    syncFilmstrip();
    syncHud();
    updateTriggerDot();
  }, 120);
  return { toggleDrawer, onPageChange, playPageTurn, detach };
}

// --- Merged from mangastudio3.js ---
// Manga Studio 3.0: Auto-Pan Cinema Slideshow with edge progress bar,
// Visual Page Wall Grid with filters, Freehand Sketch & Annotation Canvas,
// Spread Stitcher PNG Exporter, and Quick Reading Macro helpers.

// ---------- 1. Auto-Pan Cinema Slideshow Mode ----------
let autoPan = { on: false, paused: false, sec: 6, elapsed: 0, last: 0, raf: 0, bar: null, pill: null, ctx: null };

export function toggleAutoPan(ctx, sec = 6, force) {
  const start = force !== undefined ? force : !autoPan.on;
  if (!start) {
    autoPan.on = false;
    cancelAnimationFrame(autoPan.raf);
    autoPan.bar?.remove(); autoPan.bar = null;
    autoPan.pill?.remove(); autoPan.pill = null;
    return;
  }
  if (autoPan.on) return;
  autoPan.ctx = ctx;
  autoPan.sec = sec;
  autoPan.on = true;
  autoPan.paused = false;
  autoPan.elapsed = 0;
  autoPan.last = performance.now();

  const bar = document.createElement("div");
  bar.className = "rs-edge-prog";
  bar.innerHTML = `<i></i>`;
  document.body.append(bar);
  autoPan.bar = bar;

  const pill = document.createElement("div");
  pill.className = "rs-cruise";
  pill.innerHTML = `
    <button type="button" class="rs-btn rs-btn-sm" id="rs-ap-pp">Pause</button>
    <button type="button" class="rs-btn rs-btn-sm" id="rs-ap-dn">−</button>
    <span id="rs-ap-sec">${autoPan.sec}s</span>
    <button type="button" class="rs-btn rs-btn-sm" id="rs-ap-up">+</button>
    <button type="button" class="rs-btn rs-btn-sm" id="rs-ap-x">×</button>
  `;
  document.body.append(pill);
  autoPan.pill = pill;

  $("#rs-ap-pp", pill).onclick = () => { autoPan.paused = !autoPan.paused; $("#rs-ap-pp", pill).textContent = autoPan.paused ? "Resume" : "Pause"; };
  $("#rs-ap-dn", pill).onclick = () => { autoPan.sec = Math.max(2, autoPan.sec - 1); $("#rs-ap-sec", pill).textContent = `${autoPan.sec}s`; };
  $("#rs-ap-up", pill).onclick = () => { autoPan.sec = Math.min(20, autoPan.sec + 1); $("#rs-ap-sec", pill).textContent = `${autoPan.sec}s`; };
  $("#rs-ap-x", pill).onclick = () => toggleAutoPan(ctx, sec, false);

  const step = (now) => {
    if (!autoPan.on || $("#reader")?.hidden) { toggleAutoPan(ctx, sec, false); return; }
    const dt = Math.min(100, now - autoPan.last);
    autoPan.last = now;
    if (!autoPan.paused) {
      autoPan.elapsed += dt / 1000;
      const pct = Math.min(100, (autoPan.elapsed / autoPan.sec) * 100);
      autoPan.bar.firstElementChild.style.width = `${pct}%`;
      if (autoPan.elapsed >= autoPan.sec) {
        autoPan.elapsed = 0;
        if (autoPan.ctx.atEnd?.()) {
          toggleAutoPan(ctx, sec, false);
          toast("Cinema slideshow reached the end.");
          return;
        }
        autoPan.ctx.go?.(1);
      }
    }
    autoPan.raf = requestAnimationFrame(step);
  };
  autoPan.raf = requestAnimationFrame(step);
}

// ---------- 2. Visual Manga Wall Grid ----------
export function openMangaWall(ctx) {
  const it = ctx.item();
  if (!it?.pages) return;
  const marks = new Set((ctx.marks?.() || []).map((m) => m.pos));
  const notes = new Set(Object.keys(ctx.notes?.() || {}).map((k) => +k));
  const cur = ctx.page();
  let filter = "all";

  const m = modal({
    title: `Page Wall · ${it.title || "Manga"} (${it.pages} pages)`,
    wide: true,
    body: `
      <div class="chips" id="rs-mw-tabs" style="margin-bottom:10px">
        <button class="chip" type="button" data-f="all" aria-pressed="true">All (${it.pages})</button>
        <button class="chip" type="button" data-f="bm" aria-pressed="false">Bookmarked (${marks.size})</button>
        <button class="chip" type="button" data-f="note" aria-pressed="false">Annotated (${notes.size})</button>
      </div>
      <div class="rs-wall-grid" id="rs-mw-grid"></div>
    `,
  });

  const draw = () => {
    const grid = $("#rs-mw-grid", m.root);
    const list = [];
    for (let i = 0; i < it.pages; i++) {
      if (filter === "bm" && !marks.has(i)) continue;
      if (filter === "note" && !notes.has(i)) continue;
      list.push(i);
    }
    if (!list.length) {
      grid.innerHTML = `<p class="muted" style="grid-column:1/-1;margin:12px 0">No pages match this filter yet.</p>`;
      return;
    }
    grid.innerHTML = list
      .map((i) => `<button type="button" class="rs-wall-card${i === cur ? " cur" : ""}" data-p="${i}" aria-label="Jump to page ${i + 1}">
        <img alt="" loading="lazy" data-wi="${i}">
        <span class="rs-wall-meta"><span>${i + 1}</span><span>${marks.has(i) ? "🔖" : ""}${notes.has(i) ? "📝" : ""}</span></span>
      </button>`)
      .join("");
    grid.querySelectorAll("img[data-wi]").forEach((img) => {
      pageSrc(it, +img.dataset.wi).then((src) => { if (img.isConnected) img.src = src; }).catch(() => {});
    });
  };
  $("#rs-mw-tabs", m.root).onclick = (e) => {
    const b = e.target.closest("[data-f]");
    if (!b) return;
    filter = b.dataset.f;
    $$("#rs-mw-tabs .chip", m.root).forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
    draw();
  };
  $("#rs-mw-grid", m.root).onclick = (e) => {
    const b = e.target.closest("[data-p]");
    if (b) { m.close(); ctx.jump(+b.dataset.p); }
  };
  draw();
}

// ---------- 3. Freehand Sketch & Annotation Canvas Overlay ----------
let sketch = { on: false, canvas: null, bar: null, color: "#facc15", width: 4, strokes: [] };

export function toggleSketchMode(force) {
  const open = force !== undefined ? force : !sketch.on;
  if (!open) {
    sketch.on = false;
    sketch.canvas?.remove(); sketch.canvas = null;
    sketch.bar?.remove(); sketch.bar = null;
    sketch.strokes = [];
    return;
  }
  if (sketch.on) return;
  sketch.on = true;
  sketch.strokes = [];

  const c = document.createElement("canvas");
  c.className = "rs-draw-canvas";
  c.width = window.innerWidth;
  c.height = window.innerHeight;
  document.body.append(c);
  sketch.canvas = c;
  const g = c.getContext("2d");

  let drawing = false, curStroke = null;
  const redraw = () => {
    g.clearRect(0, 0, c.width, c.height);
    for (const s of sketch.strokes) {
      if (s.pts.length < 2) continue;
      g.strokeStyle = s.color;
      g.lineWidth = s.width;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.beginPath();
      g.moveTo(s.pts[0].x, s.pts[0].y);
      for (let i = 1; i < s.pts.length; i++) g.lineTo(s.pts[i].x, s.pts[i].y);
      g.stroke();
    }
  };
  c.onpointerdown = (e) => {
    drawing = true;
    curStroke = { color: sketch.color, width: sketch.width, pts: [{ x: e.clientX, y: e.clientY }] };
    sketch.strokes.push(curStroke);
  };
  c.onpointermove = (e) => {
    if (!drawing || !curStroke) return;
    curStroke.pts.push({ x: e.clientX, y: e.clientY });
    redraw();
  };
  const end = () => { drawing = false; curStroke = null; };
  c.onpointerup = end;
  c.onpointercancel = end;

  const colors = ["#facc15", "#fb7185", "#38bdf8", "#4ade80", "#ffffff"];
  const bar = document.createElement("div");
  bar.className = "rs-draw-bar";
  bar.innerHTML = `
    ${colors.map((col) => `<button type="button" class="rs-swatch${col === sketch.color ? " on" : ""}" data-col="${col}" style="background:${col}" aria-label="Color ${col}"></button>`).join("")}
    <span class="rs-hud-sep"></span>
    <button type="button" class="rs-btn rs-btn-sm" id="rs-sk-undo">Undo</button>
    <button type="button" class="rs-btn rs-btn-sm" id="rs-sk-clr">Clear</button>
    <button type="button" class="rs-btn rs-btn-sm rs-btn-accent" id="rs-sk-save">Save PNG</button>
    <button type="button" class="rs-btn rs-btn-sm" id="rs-sk-x">Done</button>
  `;
  document.body.append(bar);
  sketch.bar = bar;

  bar.onclick = (e) => {
    const sw = e.target.closest("[data-col]");
    if (sw) {
      sketch.color = sw.dataset.col;
      $$(".rs-swatch", bar).forEach((x) => x.classList.toggle("on", x === sw));
      return;
    }
    if (e.target.id === "rs-sk-undo") { sketch.strokes.pop(); redraw(); }
    else if (e.target.id === "rs-sk-clr") { sketch.strokes = []; redraw(); }
    else if (e.target.id === "rs-sk-save") {
      const a = document.createElement("a");
      a.href = c.toDataURL("image/png");
      a.download = "kitsune-manga-sketch.png";
      a.click();
      toast("Saved sketch overlay PNG.");
    } else if (e.target.id === "rs-sk-x") toggleSketchMode(false);
  };
  toast("Sketch mode on — draw right on the page.");
}

// ---------- 4. Spread Stitcher & PNG Exporter ----------
export async function openSpreadStitcher(ctx) {
  const it = ctx.item();
  const pages = ctx.visible?.() || [ctx.page()];
  const ordered = ctx.dir?.() === "rtl" && pages.length === 2 ? [pages[1], pages[0]] : pages;
  let gap = 14, bg = "#0f111c";

  const m = modal({
    title: "Spread Stitcher & Exporter",
    wide: true,
    body: `
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px;font-size:12.5px">
        <label>Gap: <strong id="rs-st-gv">${gap}px</strong> <input type="range" id="rs-st-g" min="0" max="60" value="${gap}"></label>
        <div class="chips" id="rs-st-bg">
          ${[["#0f111c", "Dark"], ["#ffffff", "White"], ["#f4ead5", "Cream"]].map(([v, l]) => `<button type="button" class="chip" data-bg="${v}" aria-pressed="${v === bg}">${l}</button>`).join("")}
        </div>
      </div>
      <div style="display:grid;place-items:center;background:rgba(0,0,0,.22);border-radius:12px;padding:12px;overflow:auto">
        <canvas id="rs-st-cv" style="max-width:100%;max-height:52vh;border-radius:6px"></canvas>
      </div>
    `,
    actions: `<button class="btn btn-accent" type="button" id="rs-st-dl">Download PNG</button><button class="btn" type="button" data-close>Close</button>`,
  });

  const imgs = [];
  for (const p of ordered) {
    try {
      const src = await pageSrc(it, p);
      const im = new Image();
      im.crossOrigin = "anonymous";
      await new Promise((res, rej) => { im.onload = res; im.onerror = rej; im.src = src; });
      imgs.push(im);
    } catch {}
  }
  if (!imgs.length) { $("#rs-st-cv", m.root).replaceWith("Couldn't load images for stitching."); return; }

  const draw = () => {
    const cv = $("#rs-st-cv", m.root);
    if (!cv) return;
    const h = Math.max(...imgs.map((i) => i.naturalHeight || i.height));
    const widths = imgs.map((i) => Math.round(((i.naturalWidth || i.width) / Math.max(1, i.naturalHeight || i.height)) * h));
    const w = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, imgs.length - 1);
    cv.width = w;
    cv.height = h;
    const g = cv.getContext("2d");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    let x = 0;
    imgs.forEach((im, idx) => { g.drawImage(im, x, 0, widths[idx], h); x += widths[idx] + gap; });
  };
  $("#rs-st-g", m.root).oninput = (e) => { gap = +e.target.value; $("#rs-st-gv", m.root).textContent = `${gap}px`; draw(); };
  $("#rs-st-bg", m.root).onclick = (e) => {
    const b = e.target.closest("[data-bg]");
    if (!b) return;
    bg = b.dataset.bg;
    $$("#rs-st-bg .chip", m.root).forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
    draw();
  };
  $("#rs-st-dl", m.root).onclick = () => {
    try {
      const a = document.createElement("a");
      a.href = $("#rs-st-cv", m.root).toDataURL("image/png");
      a.download = `${String(it.title || "spread").replace(/[^\w\s-]/g, "").slice(0, 36)}-p${pages.map((x) => x + 1).join("-")}.png`;
      a.click();
      toast("Downloaded stitched spread.");
    } catch {
      toast("Remote image CORS blocked PNG export — try a local/original volume.");
    }
  };
  draw();
}

export function detachAll() {
  toggleAutoPan(null, 6, false);
  toggleSketchMode(false);
}
