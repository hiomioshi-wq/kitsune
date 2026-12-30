// Manga / comic reader.
import { $, $$, esc, icon, toast, clamp, coverHtml, topModal, modal } from "../util.js";
import { settings, saveSettings, pageSrc, getProgress, setProgress, logStat, sessionTimer, getMarks, setMarks, seriesGroups, coverSrc, progressPct, allProgress, kvGet, kvSet, kvFlush, seriesKey } from "../store.js";

const R = { item: null, i: 0, seen: new Set(), timer: null, io: null, lazy: null, zoom: 1, tx: 0, ty: 0, auto: 0, autoRaf: 0, marks: [], loadSeq: 0, seq: 0 };
const el = () => $("#reader");

export async function openManga(item, opts = {}) {
  const opener = el().contains(document.activeElement) ? R.opener : document.activeElement;
  closeManga(true);
  R.opener = opener;
  if (!Number.isInteger(item?.pages) || item.pages < 1) { if (item) toast("This volume has no pages."); return; }
  const seq = ++R.seq;
  R.item = item;
  R.onNext = opts.onNext || null;
  R.onPrev = opts.onPrev || null;
  R.nextLabel = opts.nextLabel || "";
  const saved = await getProgress(item.id);
  if (R.seq !== seq) return;
  R.i = opts.from != null ? clamp(opts.from, 0, item.pages - 1) : Number.isInteger(saved?.pos) ? clamp(saved.pos, 0, item.pages - 1) : 0;
  if (saved && saved.pos >= item.pages - 1 && opts.from == null) R.i = 0;
  R.seen = new Set();
  R.marks = await getMarks("bookmarks", item.id);
  if (R.seq !== seq) return;
  R.notes = ((await kvGet("pageNotes", {})) || {})[item.id] || {};
  if (R.seq !== seq) return;
  R.turns = []; R.dwell = {}; R.lastP = null;
  R.timer = sessionTimer(item.id);
  R.zoom = 1; R.tx = R.ty = 0; R.rot = 0;
  R.wide = new Set(); R.spKey = null; R.mag = false; R.guided = false; R.panels = null; R.pi = 0;
  // Direction and layout are remembered for the whole series (a webtoon stays a long strip, a manga stays right to left).
  R.sk = seriesKey(item);
  R.sp = settings.manga.seriesMemory === false ? {} : ((await kvGet("seriesPrefs", {}))[R.sk] || {});
  if (R.seq !== seq) return;
  build();
  const r = el();
  r.hidden = false;
  document.body.style.overflow = "hidden";
  applyLayout();
  if (item.origin === "Kitsune Original" && item.series && (!R.onNext || !R.onPrev)) {
    import("../originals.js").then(({ ORIGINALS, itemOut, addOriginal }) => {
      if (R.seq !== seq) return;
      const list = ORIGINALS.filter((o) => o.type === "manga" && o.series === item.series && itemOut(o))
        .sort((a, b) => (a.volume || 0) - (b.volume || 0));
      const idx = list.findIndex((o) => o.id === item.id);
      if (idx < 0) return;
      if (!R.onNext && list[idx + 1]) {
        const nx = list[idx + 1];
        R.nextLabel = nx.title;
        R.onNext = async () => openManga(await addOriginal(nx), { from: 0 });
        const btn = $("#r-nextvol");
        if (btn) { btn.hidden = false; btn.title = nx.title; btn.textContent = "Next chapter ›"; }
      }
      if (!R.onPrev && list[idx - 1]) {
        const pv = list[idx - 1];
        R.onPrev = async () => openManga(await addOriginal(pv), { from: 0 });
      }
    }).catch(() => {});
  }
  $("#r-close").focus();
  R.ui = null; import("./mangaui.js").then((m) => { if (R.seq === seq) { R.ui = m.attach(plusCtx(), opts.from == null ? saved : null); } }).catch(() => {});
  R.studio = null; import("./mangastudio.js").then((m) => { if (R.seq === seq) { R.studio = m.attach(plusCtx()); } }).catch(() => {});
  navigator.wakeLock?.request?.("screen").then((l) => { if (R.seq === seq) R.wake = l; else l.release?.().catch(() => {}); }).catch(() => {});
}

function dir() { return R.sp?.dir || (R.item.dir === "scroll" ? settings.manga.dir : R.item.dir || settings.manga.dir); }
function mode() { return R.sp?.mode || (R.item.dir === "scroll" ? "scroll" : settings.manga.mode); }
function volumeAt(step) {
  const group = seriesGroups().find((g) => g.items.some((i) => i.id === R.item.id));
  const idx = group ? group.items.findIndex((i) => i.id === R.item.id) : -1;
  return idx >= 0 ? group.items[idx + step] || null : null;
}
const nextVolume = () => volumeAt(1), prevVolume = () => volumeAt(-1);
// Fetch the first pages of the next volume while you finish this one, so it opens straight away.
let warmed = null;
async function warmNext() {
  const nx = nextVolume();
  if (!nx || warmed === nx.id || nx.type !== "manga") return;
  warmed = nx.id;
  for (let k = 0; k < Math.min(3, nx.pages || 0); k++) { try { const im = new Image(); im.src = await pageSrc(nx, k); } catch { break; } }
}

function build() {
  const it = R.item;
  el().innerHTML = `
    <div class="r-bar" role="toolbar" focusgroup="toolbar wrap" aria-label="Manga reader controls">
      <button class="icon-btn" id="r-close" aria-label="Close reader" title="Close reader">${icon("back")}</button>
      <div class="r-title"><strong>${esc(it.title)}</strong><span>${esc([it.series || it.author, it.credit?.license].filter(Boolean).join(" · "))}</span></div>
      <span class="r-count" id="r-count"></span>
      <span class="r-toolbar-sep" role="separator" aria-orientation="vertical"></span>
      <button class="icon-btn" id="r-note-dot" hidden aria-label="This page has a note (K)" title="Your note on this page (K)" style="font-size:16px">📝</button>
      <button class="icon-btn" id="r-bm" aria-label="Bookmark this page (B)" title="Bookmark (B)">${icon("bookmark")}</button>
      <button class="icon-btn" id="r-thumbs-btn" aria-label="All pages (T)" aria-expanded="false" aria-controls="r-thumbs" title="All pages (T)">${icon("grid")}</button>
      <button class="icon-btn" id="r-text" aria-label="Page text: read, select and translate the words (O)" aria-expanded="false" aria-controls="pt-panel" title="Page text OCR & Translate (O)">${icon("highlight")}</button>
      <span class="r-toolbar-sep" role="separator" aria-orientation="vertical"></span>
      <button class="icon-btn" id="r-zoom" aria-label="Zoom (Z)" title="Zoom (Z)">${icon("zoom")}</button>
      <button class="icon-btn" id="r-guided" aria-label="Guided view, panel by panel (G)" title="Guided panel view (G)" aria-pressed="false">${icon("pages")}</button>
      <button class="icon-btn" id="r-full" aria-label="Full screen (F)" title="Full screen (F)">${icon("expand")}</button>
      <span class="r-toolbar-sep" role="separator" aria-orientation="vertical"></span>
      <button class="icon-btn rs-trigger-btn" id="r-studio" aria-label="Manga Studio 2.0 (Shift+S)" title="Manga Studio 2.0: Filters, Filmstrip &amp; SFX">${icon("star")}</button>
      <button class="icon-btn" id="r-quick" aria-label="Quick menu (/)" title="Quick menu (/)" >${icon("spark")}</button>
      <button class="icon-btn" id="r-info" aria-label="Source, license & attribution" title="Source & license">${icon("globe")}</button>
      <button class="icon-btn" id="r-set-btn" aria-label="Reader settings (S)" aria-expanded="false" aria-controls="r-panel" title="Settings & Tools (S)">${icon("sliders")}</button>
    </div>
    <div class="r-panel" id="r-panel" role="region" aria-label="Reader settings" hidden>
      <div class="r-set"><h4>Smart Reader Tools</h4><div class="kr-feat-grid"><button class="kr-feat-btn" type="button" onclick="document.getElementById('r-guided').click()"><strong>Guided View</strong><small>Panel-by-panel (G)</small></button><button class="kr-feat-btn" type="button" onclick="document.getElementById('r-text').click()"><strong>Page Text &amp; OCR</strong><small>Select &amp; translate (O)</small></button><button class="kr-feat-btn" type="button" onclick="document.getElementById('r-clip').click()"><strong>Clip Panel</strong><small>Save any panel (C)</small></button><button class="kr-feat-btn" type="button" onclick="document.getElementById('r-mag').click()"><strong>Magnifier Loupe</strong><small>Inspect fine art (M)</small></button></div></div>
      <div class="r-set"><h4 id="r-layout-label">Layout</h4><div class="seg" role="group" aria-labelledby="r-layout-label" data-k="mode">${[["single", "Single"], ["double", "Spread"], ["scroll", "Long strip / webtoon"]].map(([v, l]) => `<button type="button" data-v="${v}">${l}</button>`).join("")}</div></div>
      <div class="r-set"><h4 id="r-direction-label">Direction</h4><div class="seg" role="group" aria-labelledby="r-direction-label" data-k="dir">${[["rtl", "Right to left"], ["ltr", "Left to right"]].map(([v, l]) => `<button type="button" data-v="${v}">${l}</button>`).join("")}</div></div>
      <div class="r-set"><h4 id="r-fit-label">Fit</h4><div class="seg" role="group" aria-labelledby="r-fit-label" data-k="fit">${[["height", "Screen"], ["tall", "Height"], ["width", "Width"], ["original", "Original"]].map(([v, l]) => `<button type="button" data-v="${v}">${l}</button>`).join("")}</div></div>
      <div class="r-set"><label class="check"><input type="checkbox" id="r-offset"> Shift spreads by one page (when pairs look wrong)</label>
        <label class="check"><input type="checkbox" id="r-gap"> Gaps between pages in long strip</label>
        <div class="r-set" id="r-gap-wrap" style="padding:2px 0 6px"><h4 style="font-size:12px">Strip gap size <span id="r-gap-v"></span></h4><input type="range" id="r-gap-size" min="0" max="64" step="2"></div>
        <label class="check"><input type="checkbox" id="r-oled"> True OLED black background</label>
        <label class="check"><input type="checkbox" id="r-lightbg"> Light background</label>
        <label class="check"><input type="checkbox" id="r-trim"> Auto-crop white borders (your own files)</label>
        <div class="r-set" style="padding:2px 0 6px"><h4 style="font-size:12px">Edge crop (all sources) <span id="r-crop-v"></span></h4><input type="range" id="r-crop" min="0" max="16" step="1"></div>
        <label class="check"><input type="checkbox" id="r-series"> Remember layout and direction for this series</label>
        <label class="check"><input type="checkbox" id="r-enhance"> Sharpen low-resolution scans</label>
        <label class="check"><input type="checkbox" id="r-haptics"> Subtle haptic vibration on page turns</label></div>
      <div class="r-set"><h4 id="r-zones-label">Tap zones</h4><div class="seg" id="r-zones" role="group" aria-labelledby="r-zones-label">${[["sides", "Edges"], ["wide", "Halves"], ["lshape", "L-zone"], ["vertical", "Top/Bot"], ["off", "Off"]].map(([v, l]) => `<button type="button" data-z="${v}">${l}</button>`).join("")}</div>
        <label class="check"><input type="checkbox" id="r-invert"> Swap the left and right taps</label>
        <p class="r-keys" style="margin:4px 0 0">Page-turner remotes and media keys turn pages too, and so do volume keys on devices that pass them to the browser.</p></div>
      <div class="r-set"><h4>Brightness <span id="r-bri-v"></span></h4><input type="range" id="r-bri" min="40" max="120" step="5"></div>
      <div class="r-set"><h4>Contrast <span id="r-con-v"></span></h4><input type="range" id="r-con" min="60" max="180" step="5"></div>
      <div class="r-set"><h4>Saturation <span id="r-sat-v"></span></h4><input type="range" id="r-sat" min="0" max="200" step="10"></div>
      <div class="r-set"><h4>Night warmth <span id="r-warm-v"></span></h4><input type="range" id="r-warm" min="0" max="60" step="5">
        <button class="btn btn-sm" type="button" id="r-filter-reset" style="margin-top:6px;background:#2b2f55;border-color:#3a3e66;color:#fff;justify-self:start">Reset image filters</button></div>
      <div class="r-set"><h4 id="r-animation-label">Page turn</h4><div class="seg" id="r-anim" role="group" aria-labelledby="r-animation-label">${[["slide", "Slide"], ["fade", "Fade"], ["none", "Instant"]].map(([v, l]) => `<button type="button" data-a="${v}" aria-pressed="${(settings.manga.anim || "slide") === v}">${l}</button>`).join("")}</div></div>
      <div class="r-set"><h4 id="r-color-label">Colour</h4><div class="seg" id="r-color" role="group" aria-labelledby="r-color-label">${[["normal", "Normal"], ["invert", "Night (invert)"], ["gray", "Grayscale"], ["eink", "E-Ink"], ["paper", "Paper"], ["candle", "Candle"]].map(([v, l]) => `<button type="button" data-c="${v}" aria-pressed="${(settings.manga.color || "normal") === v}">${l}</button>`).join("")}</div></div>
      <div class="r-set"><h4 id="r-preload-label">Preload pages ahead</h4><div class="seg" id="r-preload" role="group" aria-labelledby="r-preload-label">${[2, 4, 8, 12].map((n) => `<button type="button" data-pl="${n}" aria-pressed="${Number(settings.manga.preload || 4) === n}">${n}</button>`).join("")}</div></div>
      <div class="r-set"><h4 id="r-split-label">Wide-page split</h4><div class="seg" id="r-split" role="group" aria-labelledby="r-split-label">${[["off", "Full"], ["left", "Left ½"], ["right", "Right ½"]].map(([v, l]) => `<button type="button" data-sp="${v}" aria-pressed="${(R.splitHalf || "off") === v}">${l}</button>`).join("")}</div></div>
      <div class="r-set"><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-sm" type="button" id="r-mag" aria-pressed="false" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Magnifier (M)</button><button class="btn btn-sm" type="button" id="r-reset-fx" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Reset filters &amp; crop</button></div></div>
      <div class="r-set"><h4 id="r-focus-label">Focus timer</h4><div class="seg" id="r-focus" role="group" aria-labelledby="r-focus-label">${[15, 25, 45].map((n) => `<button type="button" data-min="${n}">${n} min</button>`).join("")}</div></div>
      <div class="r-set"><h4>This volume</h4><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-sm" type="button" id="r-cover" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Use this page as the cover</button><button class="btn btn-sm" type="button" id="r-save" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Save this page (D)</button><button class="btn btn-sm" type="button" id="r-copy" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Copy image</button><button class="btn btn-sm" type="button" id="r-clip" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Clip a panel (C)</button><button class="btn btn-sm" type="button" id="r-auto-turn" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Auto-turn pages (A)</button><button class="btn btn-sm" type="button" id="r-goto" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Go to page… (J)</button><button class="btn btn-sm" type="button" id="r-rate" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Rate this volume</button><button class="btn btn-sm" type="button" id="r-note" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Note on this page (K)</button><button class="btn btn-sm" type="button" id="r-notes" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Notes and bookmarks (L)</button><button class="btn btn-sm" type="button" id="r-pace" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Your pace (I)</button><button class="btn btn-sm" type="button" id="r-sleep" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Sleep timer</button><button class="btn btn-sm" type="button" id="r-random" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Random page you've read (R)</button><button class="btn btn-sm" type="button" id="r-fitcycle" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Cycle fit (W)</button><button class="btn btn-sm" type="button" id="r-rotate" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Rotate page (E)</button><button class="btn btn-sm" type="button" id="r-vols" style="background:#2b2f55;border-color:#3a3e66;color:#fff">All volumes (V)</button><button class="btn btn-sm" type="button" id="r-goalbtn" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Goal for this sitting (U)</button><button class="btn btn-sm" type="button" id="r-spread" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Save spread as one image (Y)</button><button class="btn btn-sm" type="button" id="r-sheet" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Contact sheet (X)</button><button class="btn btn-sm" type="button" id="r-linger" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Pages you lingered on (P)</button><button class="btn btn-sm" type="button" id="r-cast" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Cast notebook (Q)</button><button class="btn btn-sm" type="button" id="r-wheel" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Mouse wheel turns pages: ${settings.manga.wheelTurn ? "on" : "off"}</button><button class="btn btn-sm" type="button" id="r-autohide" style="background:#2b2f55;border-color:#3a3e66;color:#fff">Auto-hide controls (H): ${settings.manga.autoHide ? "on" : "off"}</button></div></div>
      <p class="r-keys">Wide two-page drawings show on their own in Spread, so the pairs after them stay right.<br>← → turn · Space next · Home/End first/last · [ ] previous/next volume<br>T pages · B bookmark · Z zoom · F full screen · ? help · Esc close<br>Double-click to zoom · drag to pan · Ctrl+scroll zooms</p>
    </div>
    <div class="r-stage" id="r-stage">
      <div class="r-pages" id="r-pages"></div>
      <button class="r-zone r-zone-l" id="r-zone-l" aria-label="Turn page (left side)"></button>
      <button class="r-zone r-zone-r" id="r-zone-r" aria-label="Turn page (right side)"></button>
      <div class="r-loupe" id="r-loupe" hidden></div>
    </div>
    <div class="r-autoscroll" id="r-auto" hidden>
      <button class="icon-btn" id="r-auto-down" aria-label="Slower">−</button><span id="r-auto-v">Auto 0</span><button class="icon-btn" id="r-auto-up" aria-label="Faster">+</button>
    </div>
    <div class="r-foot"><span class="r-count" id="r-foot-l"></span><input type="range" id="r-slider" min="1" max="${it.pages}" value="1" aria-label="Page"><span class="r-count" id="r-foot-r">${it.pages}</span><button class="r-nextvol" type="button" id="r-nextvol" hidden>Next volume ›</button></div>
    <div class="r-prog-line" id="r-prog-line" aria-hidden="true"><i></i></div>
    <p class="sr-only" id="r-live" aria-live="polite"></p>
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="r-sharpen" color-interpolation-filters="sRGB"><feConvolveMatrix order="3" kernelMatrix="0 -0.6 0 -0.6 3.4 -0.6 0 -0.6 0" preserveAlpha="true"/></filter></svg>
    <div class="r-thumbs" id="r-thumbs" hidden></div>
    <div class="r-end" id="r-end" hidden></div>`;
  wire();
}

function applyLayout() {
  const r = el(), m = settings.manga;
  const gapPx = Number(m.gapSize ?? 16);
  const cropPct = Number(m.cropPct || 0);
  r.className = `reader mode-${mode()} fit-${m.fit} dir-${dir()} zones-${m.zones || "sides"} ${m.gap ? "gap" : ""} ${m.oled ? "oled-bg" : ""} ${m.lightBg && !m.oled ? "light-bg" : ""} ${m.enhance ? "enhance" : ""} ${cropPct > 0 ? "edge-crop" : ""}`;
  r.style.setProperty("--r-gap", `${m.gap ? gapPx : 0}px`);
  r.style.setProperty("--r-crop", `${cropPct}%`);
  r.style.setProperty("--r-crop-scale", cropPct > 0 ? (100 / Math.max(40, 100 - 2 * cropPct)).toFixed(4) : "1");
  $$("#r-panel [data-k]").forEach((g) => $$("button", g).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === ({ mode: mode(), dir: dir(), fit: m.fit })[g.dataset.k]))));
  $("#r-enhance").checked = !!m.enhance; $("#r-invert").checked = !!m.invertTaps; $("#r-series").checked = m.seriesMemory !== false;
  $("#r-oled").checked = !!m.oled; $("#r-haptics").checked = m.haptics !== false;
  $$("#r-zones button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.z === (m.zones || "sides"))));
  { const nx = nextVolume(), nb = $("#r-nextvol"); nb.hidden = !nx && !R.onNext; nb.textContent = R.onNext && !nx ? "Next chapter ›" : "Next volume ›"; if (nx || R.nextLabel) nb.title = R.nextLabel || nx?.title || "Next"; }
  $("#r-offset").checked = !!m.offset; $("#r-gap").checked = !!m.gap; $("#r-lightbg").checked = !!m.lightBg; $("#r-trim").checked = !!m.trim;
  $("#r-gap-size").value = gapPx; $("#r-gap-v").textContent = gapPx ? gapPx + "px" : "0px";
  $("#r-gap-wrap").hidden = mode() !== "scroll" || !m.gap;
  $("#r-crop").value = cropPct; $("#r-crop-v").textContent = cropPct ? cropPct + "%" : "off";
  $("#r-bri").value = m.brightness; $("#r-warm").value = m.warmth;
  $("#r-con").value = m.contrast ?? 100; $("#r-sat").value = m.saturate ?? 100;
  $("#r-bri-v").textContent = m.brightness + "%"; $("#r-warm-v").textContent = m.warmth ? m.warmth + "%" : "off";
  $("#r-con-v").textContent = (m.contrast ?? 100) + "%"; $("#r-sat-v").textContent = (m.saturate ?? 100) + "%";
  $("#r-pages").style.flexDirection = mode() === "scroll" ? "column" : dir() === "rtl" ? "row-reverse" : "row";
  $("#r-pages").style.filter = filterCss();
  $("#r-auto").hidden = mode() !== "scroll";
  resetZoom();
  render();
}

// ---------- page rendering ----------
// Two-page spreads. The cover stands alone, and so does any wide page
// (a double-page drawing), so the pairs after it stay correct.
function spreads() {
  const n = R.item.pages, off = !!settings.manga.offset;
  const key = `${n}:${off}:${[...R.wide].sort((a, b) => a - b).join(",")}`;
  if (R.spKey === key) return R.sp;
  const out = [];
  let i = 0;
  if (!off) { out.push([0]); i = 1; }
  while (i < n) {
    if (R.wide.has(i) || i + 1 >= n || R.wide.has(i + 1)) { out.push([i]); i++; }
    else { out.push([i, i + 1]); i += 2; }
  }
  R.spKey = key; R.sp = out;
  return out;
}
const spreadIndex = (i) => Math.max(0, spreads().findIndex((s) => s.includes(i)));
function visible() {
  if (mode() !== "double") return [R.i];
  return spreads()[spreadIndex(R.i)];
}
function noteSize(i, w, h) {
  if (w > h * 1.15 && !R.wide.has(i)) {
    R.wide.add(i);
    if (mode() === "double" && visible().length === 2 && $("#r-pages img[data-i='" + i + "']")) render();
  }
}

// Trim white page margins. Only works for pages the browser may inspect
// (your own files and same-site pages); others are shown untouched.
const trimCache = new Map();
async function trimmed(src, key) {
  if (trimCache.has(key)) return trimCache.get(key);
  const im = new Image(); im.src = src; await im.decode();
  const W = im.naturalWidth, H = im.naturalHeight, s = Math.min(1, 500 / Math.max(W, H));
  const c = document.createElement("canvas"); c.width = Math.round(W * s); c.height = Math.round(H * s);
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(im, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height).data; // throws for other sites' images
  const ink = (x, y) => { const k = (y * c.width + x) * 4; return d[k] < 232 || d[k + 1] < 232 || d[k + 2] < 232; };
  const rowHas = (y) => { let n = 0; for (let x = 0; x < c.width; x++) if (ink(x, y) && ++n > c.width * 0.004) return true; return false; };
  const colHas = (x) => { let n = 0; for (let y = 0; y < c.height; y++) if (ink(x, y) && ++n > c.height * 0.004) return true; return false; };
  let top = 0, bottom = c.height - 1, left = 0, right = c.width - 1;
  while (top < bottom && !rowHas(top)) top++;
  while (bottom > top && !rowHas(bottom)) bottom--;
  while (left < right && !colHas(left)) left++;
  while (right > left && !colHas(right)) right--;
  const pad = Math.round(Math.min(c.width, c.height) * 0.012);
  top = Math.max(0, top - pad); left = Math.max(0, left - pad); bottom = Math.min(c.height - 1, bottom + pad); right = Math.min(c.width - 1, right + pad);
  const kept = ((right - left) * (bottom - top)) / (c.width * c.height);
  if (kept > 0.96 || kept < 0.3) return src; // nothing worth trimming, or a mostly blank page
  const out = document.createElement("canvas");
  out.width = Math.round((right - left + 1) / s); out.height = Math.round((bottom - top + 1) / s);
  out.getContext("2d").drawImage(im, left / s, top / s, out.width, out.height, 0, 0, out.width, out.height);
  const blob = await new Promise((r) => out.toBlob(r, "image/jpeg", 0.92));
  if (!blob) return src;
  const url = URL.createObjectURL(blob);
  trimCache.set(key, url);
  if (trimCache.size > 60) { const [k, u] = trimCache.entries().next().value; if (u.startsWith("blob:")) URL.revokeObjectURL(u); trimCache.delete(k); }
  return url;
}

async function setImg(img, i) {
  const item = R.item, seq = R.loadSeq;
  const announceFailure = (message) => {
    if (seq !== R.loadSeq) return;
    const text = `Page ${i + 1} could not be displayed. ${message || "This page did not load."}`;
    img.replaceWith(placeholder(i, text));
    const live = $("#r-live");
    if (live) live.textContent = text;
  };
  try {
    let src = await pageSrc(item, i);
    if (seq !== R.loadSeq) return;
    if (settings.manga.trim) src = await trimmed(src, src).catch(() => src);
    if (seq !== R.loadSeq) return;
    img.onload = () => { if (seq === R.loadSeq) noteSize(i, img.naturalWidth, img.naturalHeight); };
    img.onerror = () => announceFailure("This page did not load.");
    img.src = src;
  } catch (e) { announceFailure(e?.message); }
}

async function useAsCover() {
  const it = R.item, p = visible()[0];
  try {
    const { makeCoverBlob, saveItem } = await import("../store.js");
    try { it.coverBlob = await makeCoverBlob(await pageSrc(it, p)); delete it.coverPage; it.coverV = Date.now(); }
    catch { delete it.coverBlob; it.coverPage = p; } // pages from other sites can't be copied, so point at the page instead
    await saveItem(it);
    toast(`Page ${p + 1} is now the cover.`);
  } catch (e) { toast(e.message); }
}
const placeholder = (i, msg) => { const d = document.createElement("div"); d.className = "r-ph"; d.dataset.i = i; d.textContent = msg || `Page ${i + 1}`; return d; };

function render() {
  const box = $("#r-pages"), n = R.item.pages;
  R.io?.disconnect(); R.lazy?.disconnect();
  $("#r-end").hidden = true;
  const seq = ++R.loadSeq;
  if (mode() === "scroll") {
    box.innerHTML = "";
    const frag = document.createDocumentFragment();
    for (let i = 0; i < n; i++) { const img = document.createElement("img"); img.dataset.i = i; img.alt = `Page ${i + 1}`; img.decoding = "async"; img.style.minHeight = "40vh"; frag.append(img); }
    box.append(frag);
    R.lazy = new IntersectionObserver((ents) => {
      if (seq !== R.loadSeq) return;
      for (const en of ents) if (en.isIntersecting) { R.lazy.unobserve(en.target); setImg(en.target, Number(en.target.dataset.i)); en.target.addEventListener("load", () => (en.target.style.minHeight = ""), { once: true }); }
    }, { root: $("#r-stage"), rootMargin: "150% 0px" });
    R.io = new IntersectionObserver((ents) => {
      if (seq !== R.loadSeq) return;
      for (const en of ents) if (en.isIntersecting) { R.i = Number(en.target.dataset.i); onPage(); }
    }, { root: $("#r-stage"), rootMargin: "-48% 0px -48% 0px" });
    $$("img", box).forEach((im) => { R.lazy.observe(im); R.io.observe(im); });
    requestAnimationFrame(() => { if (seq === R.loadSeq) box.children[R.i]?.scrollIntoView({ block: "start" }); });
    onPage();
    return;
  }
  const pages = visible();
  box.innerHTML = pages.map((i) => `<img data-i="${i}" alt="Page ${i + 1}" decoding="async">`).join("");
  // Page-turn animation: forward in a right-to-left book comes in from the left.
  const anim = settings.manga.anim || "slide";
  box.classList.remove("turn-from-left", "turn-from-right", "turn-fade");
  if (R.turn && anim !== "none") {
    void box.offsetWidth; // restart the animation
    const fromLeft = (R.turn > 0) === (dir() === "rtl");
    box.classList.add(anim === "fade" ? "turn-fade" : fromLeft ? "turn-from-left" : "turn-from-right");
  }
  R.turn = 0;
  $$("img", box).forEach((img) => setImg(img, Number(img.dataset.i)));
  $("#r-stage").scrollTo(0, 0);
  onPage();
  // preload ahead (configurable: 2, 4, 8, or 12 pages)
  const ahead = Math.max(1, Math.min(16, Number(settings.manga.preload || 4)));
  (async () => { for (let k = 1; k <= ahead; k++) { const p = pages.at(-1) + k; if (p >= n || seq !== R.loadSeq) break; try { const s = await pageSrc(R.item, p); const im = new Image(); im.onload = () => { if (seq === R.loadSeq) noteSize(p, im.naturalWidth, im.naturalHeight); }; im.src = s; } catch {} } })();
}

let saveT, pendingProgress;
function flushProgress() {
  clearTimeout(saveT);
  if (!pendingProgress) return;
  const { id, pos, total } = pendingProgress;
  pendingProgress = null;
  return setProgress(id, { pos, total }).catch(() => {});
}
addEventListener("pagehide", () => flushProgress()?.then(kvFlush));
function onPage() {
  const n = R.item.pages, pages = mode() === "double" ? visible() : [R.i];
  const pct = n > 0 ? Math.min(100, Math.round(((pages.at(-1) + 1) / n) * 100)) : 0;
  const pl = $("#r-prog-line i"); if (pl) pl.style.width = `${pct}%`;
  const etaTxt = (() => {
    if (!R.turns || R.turns.length < 3) return "";
    const recent = R.turns.slice(-12);
    const secPerPage = Math.max(2, Math.min(180, (recent.at(-1) - recent[0]) / 1000 / Math.max(1, recent.length - 1)));
    const leftPages = Math.max(0, n - 1 - pages.at(-1));
    const mins = Math.ceil((leftPages * secPerPage) / 60);
    return leftPages > 0 && mins > 0 ? ` · ~${mins}m left` : "";
  })();
  $("#r-count").textContent = `${pages.map((p) => p + 1).join("–")} / ${n}${etaTxt}`;
  $("#r-foot-l").textContent = pages[0] + 1;
  $("#r-live").textContent = `Page ${pages.map((p) => p + 1).join(" and ")} of ${n}`;
  if (pages.at(-1) >= n - 3) warmNext();
  R.turns?.push(Date.now()); if (R.turns?.length > 400) R.turns.splice(0, 200);
  if (R.dwell) { const now = Date.now(); if (R.lastP != null && !document.hidden) R.dwell[R.lastP] = (R.dwell[R.lastP] || 0) + Math.min(180000, now - R.lastT); R.lastP = pages[0]; R.lastT = now; }
  R.ui?.ticks?.();
  R.studio?.onPageChange?.(pages[0]);
  const nd = $("#r-note-dot"); if (nd) nd.hidden = !pages.some((q) => R.notes?.[q]);
  if (R.plusOn && pages.at(-1) >= n - 1) plus((m) => m.sleepAtEnd(plusCtx()));
  if (R.plusOn) plus((m) => m.goalTick(plusCtx()));
  const pc = R.item.pageCredits?.[pages[0]], sub = $(".r-title span");
  if (sub) sub.textContent = pc ? [pc.title, pc.creator, pc.license].filter(Boolean).join(" · ") : [R.item.series || R.item.author, R.item.credit?.license].filter(Boolean).join(" · ");
  const slider = $("#r-slider");
  slider.value = R.i + 1;
  slider.setAttribute("aria-valuetext", `Page${pages.length > 1 ? "s" : ""} ${pages.map((p) => p + 1).join(" and ")} of ${n}`);
  $("#r-bm").setAttribute("aria-pressed", String(R.marks.some((b) => pages.includes(b.pos))));
  let fresh = 0;
  for (const p of pages) if (!R.seen.has(p)) { R.seen.add(p); fresh++; }
  if (fresh) logStat({ pages: fresh, itemId: R.item.id });
  clearTimeout(saveT);
  pendingProgress = { id: R.item.id, pos: pages.at(-1), total: n };
  saveT = setTimeout(flushProgress, 300);
}

function go(delta) {
  // Guided view moves panel by panel before turning the page.
  if (R.guided && mode() === "single" && R.panels?.length) {
    const next = R.pi + delta;
    if (next >= 0 && next < R.panels.length) { R.pi = next; return showPanel(); }
    const np = R.i + delta;
    if (np < 0) return toast("This is the first page.");
    if (np >= R.item.pages) return showEnd();
    R.i = np; R.turn = 0; R.panels = null; render();
    return guidePage(delta < 0);
  }
  if (mode() === "scroll") { const st = $("#r-stage"); st.scrollBy({ top: delta * st.clientHeight * 0.85, behavior: "smooth" }); return; }
  if (R.zoom > 1) resetZoom();
  const n = R.item.pages;
  let next;
  if (mode() === "double") {
    const sp = spreads(), k = spreadIndex(R.i) + delta;
    next = k < 0 ? -1 : k >= sp.length ? n : sp[k][0];
  } else next = R.i + delta;
  if (next < 0) return toast("This is the first page.");
  if (next >= n) return showEnd();
  R.i = next; R.turn = delta;
  if (settings.manga.haptics !== false) navigator.vibrate?.(8);
  render(); document.dispatchEvent(new Event("kitsune:turn"));
}
const leftAction = () => go((dir() === "rtl") !== !!settings.manga.invertTaps ? 1 : -1);
const rightAction = () => go((dir() === "rtl") !== !!settings.manga.invertTaps ? -1 : 1);
// Arrow keys always follow the page direction; only taps can be swapped.
const keyLeft = () => go(dir() === "rtl" ? 1 : -1);
const keyRight = () => go(dir() === "rtl" ? -1 : 1);
function openVolume(v, which) { if (!v) return toast(which === "next" ? "This is the last volume you have." : "This is the first volume you have."); openManga(v, { from: 0 }); }
function jump(i) { R.i = clamp(i, 0, R.item.pages - 1); if (mode() === "scroll") $("#r-pages").children[R.i]?.scrollIntoView({ block: "start" }); else render(); }

// ---------- end of volume ----------
async function showEnd() {
  document.dispatchEvent(new Event("kitsune:done"));
  flushProgress();
  setProgress(R.item.id, { pos: R.item.pages - 1, total: R.item.pages }).catch(() => {});
  const group = seriesGroups().find((g) => g.items.some((i) => i.id === R.item.id));
  const idx = group ? group.items.findIndex((i) => i.id === R.item.id) : -1;
  const next = idx >= 0 ? group.items[idx + 1] : null;
  let nextOrig = null, origMod = null, upcomingOrig = null;
  if (!next && !R.onNext && R.item.origin === "Kitsune Original" && R.item.series) {
    try {
      origMod = await import("../originals.js");
      const seq = origMod.ORIGINALS
        .filter((o) => o.type === "manga" && o.series === R.item.series && (o.volume || 0) > (R.item.volume || 0))
        .sort((a, b) => (a.volume || 0) - (b.volume || 0));
      if (seq[0]) {
        if (origMod.itemOut(seq[0])) nextOrig = seq[0];
        else upcomingOrig = seq[0];
      }
    } catch {}
  }
  const hasNext = !!(next || R.onNext || nextOrig);
  const nextTitle = next ? next.title : nextOrig ? nextOrig.title : R.nextLabel || "Next chapter";
  const nextCover = next ? coverHtml(coverSrc(next), next.title) : nextOrig ? coverHtml(nextOrig.cover, nextOrig.title) : "";
  const end = $("#r-end");
  end.innerHTML = `<div>${nextCover}
    <p class="eyebrow" style="color:#8c8eaa">End of ${esc(R.item.title)}</p>
    <h3>${hasNext ? `Next: ${esc(nextTitle)}` : upcomingOrig ? `Next: ${esc(upcomingOrig.title)} (unlocks ${origMod.itemOutWhen(upcomingOrig).toLocaleDateString(undefined, { month: "short", day: "numeric" })})` : "You finished this volume."}</h3>
    <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
      ${hasNext ? `<button class="btn btn-accent btn-lg" type="button" id="r-next-vol">${icon("book")}${next ? "Read next volume" : "Read next chapter"}</button>` : ""}
      <button class="btn" type="button" id="r-end-rate">${R.item.rating ? "★".repeat(R.item.rating) + " Change rating" : "★ Rate this volume"}</button>
      <button class="btn" type="button" id="r-end-back">Back to the last page</button>
      <button class="btn" type="button" id="r-end-close">Close</button></div>
    ${!hasNext && R.item.link ? `<a class="btn" style="margin-top:4px" href="#manga/${R.item.link.anilistId}">See the series</a>` : ""}</div>`;
  end.hidden = false;
  $("#r-next-vol")?.addEventListener("click", async () => {
    if (next) return openManga(next, { from: 0 });
    if (R.onNext) return R.onNext();
    if (nextOrig && origMod) {
      const item = await origMod.addOriginal(nextOrig);
      return openManga(item, { from: 0 });
    }
  });
  $("#r-end-back").onclick = () => (end.hidden = true);
  $("#r-end-rate").onclick = () => plus((m) => m.rateVolume(R.item));
  $("#r-end-close").onclick = () => closeManga();
  $("#r-end a")?.addEventListener("click", () => closeManga());
  ($("#r-next-vol") || $("#r-end-close")).focus();
}

// ---------- thumbnails ----------
async function showAttribution() {
  const it = R.item, cr = it.credit || {}, pc = it.pageCredits?.[R.i] || null;
  const creator = pc?.creator || cr.creator || it.author || "";
  const license = pc?.license || cr.license || (it.origin ? `Provided by ${it.origin}` : "Personal / local file");
  const url = pc?.url || cr.url || it.source?.url || "";
  const note = pc?.note || cr.note || it.description || "";
  const cite = [pc?.title || it.title, creator ? `by ${creator}` : "", license, url].filter(Boolean).join(" — ");
  const { getItem, saveItem } = await import("../store.js");
  const canSave = it.source?.kind === "urls" && !getItem(it.id);
  const m = modal({
    title: "Source, license & attribution",
    body: `<dl class="facts" style="margin:0 0 12px">
      <div><dt>Title</dt><dd>${esc(it.title)}</dd></div>
      ${pc?.title ? `<div><dt>Current plate (p. ${R.i + 1})</dt><dd>${esc(pc.title)}</dd></div>` : ""}
      ${it.series ? `<div><dt>Series</dt><dd>${esc(it.series)}</dd></div>` : ""}
      ${creator ? `<div><dt>Creator / Artist</dt><dd>${esc(creator)}</dd></div>` : ""}
      <div><dt>License / Rights</dt><dd>${esc(license)}</dd></div>
      ${it.origin ? `<div><dt>Source</dt><dd>${esc(it.origin)}</dd></div>` : ""}
    </dl>${note ? `<p class="muted" style="font-size:13.5px;line-height:1.5;margin:0 0 12px">${esc(note.slice(0, 500))}</p>` : ""}`,
    actions: `<button class="btn" type="button" id="at-copy">Copy attribution</button>${canSave ? `<button class="btn" type="button" id="at-shelf">Save to shelf</button>` : ""}${url ? `<a class="btn btn-accent" href="${esc(url)}" target="_blank" rel="noopener">Open original source ↗</a>` : `<button class="btn btn-accent" type="button" data-close>Close</button>`}`,
  });
  $("#at-copy", m.root).onclick = async () => {
    try { await navigator.clipboard.writeText(cite); toast("Attribution copied."); }
    catch { toast("Couldn't copy automatically."); }
  };
  $("#at-shelf", m.root)?.addEventListener("click", async () => {
    await saveItem({ ...it, added: Math.floor(Date.now() / 1000), status: "reading", tags: it.tags || [], rating: it.rating || 0 });
    $("#at-shelf", m.root).disabled = true;
    $("#at-shelf", m.root).textContent = "Saved ✓";
    toast(`Saved “${it.title}” to your Manga Shelf.`);
  });
}

function showThumbs() {
  const t = $("#r-thumbs");
  const trigger = $("#r-thumbs-btn");
  if (!t.hidden) {
    t.hidden = true;
    trigger?.setAttribute("aria-expanded", "false");
    trigger?.focus({ preventScroll: true });
    return;
  }
  const n = R.item.pages;
  t.innerHTML = `<div class="r-thumbs-grid" role="group" aria-label="Pages in this volume">${Array.from({ length: n }, (_, i) => `<button type="button" data-p="${i}" class="${i === R.i ? "cur" : ""}" aria-label="Page ${i + 1}${i === R.i ? ", current page" : ""}${R.marks.some((b) => b.pos === i) ? ", bookmarked" : ""}" ${i === R.i ? 'aria-current="page"' : ""}><span class="t"><img data-i="${i}" alt=""></span><span aria-hidden="true">${R.marks.some((b) => b.pos === i) ? "★ " : ""}${i + 1}</span></button>`).join("")}</div>`;
  t.hidden = false;
  trigger?.setAttribute("aria-expanded", "true");
  const io = new IntersectionObserver((ents) => { for (const en of ents) if (en.isIntersecting) { io.unobserve(en.target); setImg(en.target, Number(en.target.dataset.i)); } }, { root: t, rootMargin: "300px" });
  $$("img", t).forEach((im) => io.observe(im));
  t.onclick = (e) => { const b = e.target.closest("[data-p]"); if (b) { t.hidden = true; trigger?.setAttribute("aria-expanded", "false"); io.disconnect(); jump(Number(b.dataset.p)); trigger?.focus({ preventScroll: true }); } };
  $(`[data-p="${R.i}"]`, t)?.scrollIntoView({ block: "center" });
  $(`[data-p="${R.i}"]`, t)?.focus({ preventScroll: true });
}

// ---------- bookmarks ----------
async function toggleBookmark() {
  const p = mode() === "double" ? visible()[0] : R.i;
  const i = R.marks.findIndex((b) => b.pos === p);
  if (i >= 0) { R.marks.splice(i, 1); toast("Bookmark removed."); }
  else { R.marks.push({ pos: p, label: `Page ${p + 1}`, created: Math.floor(Date.now() / 1000) }); R.marks.sort((a, b) => a.pos - b.pos); toast(`Bookmarked page ${p + 1}.`); }
  await setMarks("bookmarks", R.item.id, R.marks);
  onPage();
}

// ---------- zoom & pan ----------
function applyZoom() {
  const box = $("#r-pages");
  let rot = "";
  if (R.rot) { const side = R.rot % 180 !== 0, st = $("#r-stage"), w = box.offsetWidth || 1, h = box.offsetHeight || 1; const k = side ? Math.min(st.clientWidth / h, st.clientHeight / w, 1.6) : 1; rot = ` rotate(${R.rot}deg)${side ? ` scale(${k.toFixed(3)})` : ""}`; box.style.transformOrigin = "center center"; }
  box.style.transform = (R.zoom > 1 ? `translate(${R.tx}px, ${R.ty}px) scale(${R.zoom})` : "") + rot;
  $("#r-zoom").setAttribute("aria-pressed", String(R.zoom > 1));
  $("#r-stage").style.cursor = R.zoom > 1 ? "grab" : "";
}
function resetZoom() { R.zoom = 1; R.tx = R.ty = 0; if ($("#r-pages")) applyZoom(); }
function zoomAt(z, cx, cy) {
  const st = $("#r-stage").getBoundingClientRect();
  const x = (cx ?? st.left + st.width / 2) - st.left, y = (cy ?? st.top + st.height / 2) - st.top;
  const nz = clamp(z, 1, 4);
  R.tx = x - ((x - R.tx) * nz) / R.zoom; R.ty = y - ((y - R.ty) * nz) / R.zoom;
  R.zoom = nz;
  if (nz === 1) R.tx = R.ty = 0;
  applyZoom();
}

// ---------- guided view: find panels and step through them ----------
const panelCache = new Map();
// Finds panels by cutting the page along empty gutters (rows first, then columns in each row).
async function detectPanels(src, key) {
  if (panelCache.has(key)) return panelCache.get(key);
  const im = new Image(); im.src = src; await im.decode();
  const s = Math.min(1, 480 / im.naturalHeight), w = Math.round(im.naturalWidth * s), h = Math.round(im.naturalHeight * s);
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(im, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data; // throws for other sites' images
  // Gutter colour: the most common border colour (white or black pages).
  const corner = (x, y) => { const k = (y * w + x) * 4; return d[k] + d[k + 1] + d[k + 2]; };
  const bg = [corner(1, 1), corner(w - 2, 1), corner(1, h - 2), corner(w - 2, h - 2)].sort((a, b) => a - b)[2];
  const isBg = (x, y) => Math.abs(corner(x, y) - bg) < 60;
  const rowEmpty = (y, x0, x1) => { let n = 0; for (let x = x0; x < x1; x++) if (!isBg(x, y) && ++n > (x1 - x0) * 0.015) return false; return true; };
  const colEmpty = (x, y0, y1) => { let n = 0; for (let y = y0; y < y1; y++) if (!isBg(x, y) && ++n > (y1 - y0) * 0.015) return false; return true; };
  const bands = (len, empty, minSize) => {
    const out = []; let start = -1;
    for (let i = 0; i <= len; i++) {
      const e = i === len || empty(i);
      if (!e && start < 0) start = i;
      if (e && start >= 0) { if (i - start >= minSize) out.push([start, i]); start = -1; }
    }
    return out;
  };
  const panels = [];
  for (const [y0, y1] of bands(h, (y) => rowEmpty(y, 0, w), h * 0.06)) {
    const cols = bands(w, (x) => colEmpty(x, y0, y1), w * 0.08);
    for (const [x0, x1] of cols.length ? cols : [[0, w]]) {
      // A second pass inside tall cells catches stacked panels within a column.
      const sub = bands(y1 - y0, (yy) => rowEmpty(y0 + yy, x0, x1), h * 0.06);
      for (const [a, b] of sub.length > 1 ? sub : [[0, y1 - y0]]) panels.push({ x: x0 / w, y: (y0 + a) / h, w: (x1 - x0) / w, h: (b - a) / h, row: y0 + a });
    }
  }
  // Reading order: top to bottom; within a row, right to left for manga.
  const rtl = dir() === "rtl";
  panels.sort((p, q) => (Math.abs(p.row - q.row) < h * 0.05 ? (rtl ? q.x - p.x : p.x - q.x) : p.row - q.row));
  const result = panels.length > 1 ? panels : [{ x: 0, y: 0, w: 1, h: 1 }];
  panelCache.set(key, result);
  return result;
}

function showPanel() {
  const img = $("#r-pages img"); const st = $("#r-stage");
  if (!img || !R.panels?.length) return;
  const p = R.panels[clamp(R.pi, 0, R.panels.length - 1)];
  img.style.transformOrigin = "0 0";
  img.style.transition = "transform .35s cubic-bezier(.2,.7,.2,1)";
  img.style.transform = "";
  const ir = img.getBoundingClientRect(), sr = st.getBoundingClientRect();
  const pw = p.w * ir.width, ph = p.h * ir.height;
  const s = Math.min((sr.width * 0.96) / pw, (sr.height * 0.92) / ph, 4);
  const cx = (p.x + p.w / 2) * ir.width, cy = (p.y + p.h / 2) * ir.height;
  const tx = sr.left + sr.width / 2 - ir.left - cx * s, ty = sr.top + sr.height / 2 - ir.top - cy * s;
  img.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
  $("#r-count").textContent = `${R.i + 1} / ${R.item.pages} · panel ${R.pi + 1}/${R.panels.length}`;
}

async function guidePage(fromEnd = false) {
  const img = $("#r-pages img"); if (!img) return;
  if (!img.complete) await new Promise((r) => img.addEventListener("load", r, { once: true }));
  try { R.panels = await detectPanels(img.currentSrc || img.src, R.item.id + ":" + R.i); }
  catch { R.guided = false; $("#r-guided")?.setAttribute("aria-pressed", "false"); toast("Guided view needs pages the browser can inspect, like your own files. This page is from another site."); return; }
  R.pi = fromEnd ? R.panels.length - 1 : 0;
  showPanel();
}

function toggleGuided(force) {
  R.guided = force ?? !R.guided;
  $("#r-guided")?.setAttribute("aria-pressed", String(R.guided));
  if (R.guided && mode() !== "single") { settings.manga.mode = "single"; saveSettings(); applyLayout(); }
  if (R.guided) { toast("Guided view: tap or press → to go panel by panel. G turns it off."); guidePage(); }
  else { const img = $("#r-pages img"); if (img) img.style.transform = ""; onPage(); }
}

// ---------- colour modes ----------
function filterCss() {
  const m = settings.manga;
  const mode = {
    invert: "invert(1) hue-rotate(180deg)",
    gray: "grayscale(1) contrast(1.08)",
    eink: "grayscale(1) contrast(1.65) brightness(1.08)",
    paper: "sepia(.35) contrast(.95)",
    candle: "sepia(.55) brightness(.88) contrast(.96)",
    manga_ink: "grayscale(1) contrast(1.9) brightness(1.14)",
    neon_night: "invert(.92) hue-rotate(180deg) sepia(.28) brightness(.9)",
    blueprint: "grayscale(1) sepia(1) hue-rotate(175deg) saturate(1.4) brightness(.92)",
  }[m.color] || "";
  const con = m.contrast ?? 100, sat = m.saturate ?? 100;
  return `${m.enhance ? "url(#r-sharpen) contrast(1.04)" : ""} brightness(${m.brightness}%) contrast(${con}%) saturate(${sat}%) sepia(${m.warmth}%) ${mode}`.trim();
}

// ---------- magnifier ----------
function toggleMagnifier(force) {
  R.mag = force ?? !R.mag;
  $("#r-mag").setAttribute("aria-pressed", String(R.mag));
  $("#r-loupe").hidden = true;
  $("#r-stage").style.cursor = R.mag ? "crosshair" : "";
  toast(R.mag ? "Magnifier on. Move over the page; press M to turn it off." : "Magnifier off.");
}
let loupeRaf = 0, loupeX = 0, loupeY = 0;
function moveLoupe(e) {
  if (!R.mag) return;
  loupeX = e.clientX;
  loupeY = e.clientY;
  if (loupeRaf) return;
  loupeRaf = requestAnimationFrame(() => {
    loupeRaf = 0;
    if (!R.mag) return;
    const img = document.elementsFromPoint(loupeX, loupeY).find((x) => x.tagName === "IMG" && x.closest("#r-pages"));
    const loupe = $("#r-loupe");
    if (!img) { loupe.hidden = true; return; }
    const r = img.getBoundingClientRect(), st = $("#r-stage").getBoundingClientRect();
    const Z = 2.6, size = 220;
    const src = img.currentSrc || img.src;
    loupe.hidden = false;
    loupe.style.left = loupeX - st.left - size / 2 + "px";
    loupe.style.top = loupeY - st.top - size / 2 + "px";
    if (loupe.dataset.src !== src) {
      loupe.dataset.src = src;
      loupe.style.backgroundImage = `url("${src}")`;
    }
    loupe.style.backgroundSize = `${r.width * Z}px ${r.height * Z}px`;
    loupe.style.backgroundPosition = `${-(loupeX - r.left) * Z + size / 2}px ${-(loupeY - r.top) * Z + size / 2}px`;
    loupe.style.filter = filterCss();
  });
}

// ---------- auto-scroll (long strip) ----------
function setAuto(v) {
  R.auto = clamp(v, 0, 10);
  const label = $("#r-auto-v");
  if (label) label.textContent = R.auto ? `Auto ${R.auto}` : "Auto off";
  cancelAnimationFrame(R.autoRaf);
  if (!R.auto) return;
  let last = performance.now();
  const step = (t) => { const st = $("#r-stage"); if (!st || el().hidden) return; st.scrollTop += ((t - last) / 1000) * R.auto * 40; last = t; R.autoRaf = requestAnimationFrame(step); };
  R.autoRaf = requestAnimationFrame(step);
}

// ---------- wiring ----------
function setPref(k, v) {
  if ((k === "dir" || k === "mode") && settings.manga.seriesMemory !== false) {
    R.sp = { ...R.sp, [k]: v };
    const sk = R.sk, sp = R.sp;
    kvGet("seriesPrefs", {}).then((all) => kvSet("seriesPrefs", { ...all, [sk]: sp }));
    return applyLayout();
  }
  if (k === "dir" && R.item.dir && R.item.dir !== "scroll") { R.item.dir = v; import("../store.js").then((s) => s.saveItem(R.item)); }
  else if (k === "mode" && R.item.dir === "scroll" && v !== "scroll") { R.item.dir = null; settings.manga.mode = v; saveSettings(); }
  else { settings.manga[k] = v; saveSettings(); }
  applyLayout();
}

function openText() { import("../pagetext.js").then((m) => m.togglePageText({ item: R.item, pages: () => (mode() === "double" ? visible() : [R.i]), jump })).catch((e) => toast(e.message)); }
function wire() {
  $("#r-close").onclick = () => closeManga();
  $("#r-zone-l").onclick = leftAction;
  $("#r-zone-r").onclick = rightAction;
  $("#r-slider").oninput = (e) => jump(Number(e.target.value) - 1);
  $("#r-bm").onclick = toggleBookmark;
  $("#r-thumbs-btn").onclick = showThumbs;
  $("#r-full").onclick = toggleFull;
  $("#r-text").onclick = openText;
  $("#r-zoom").onclick = () => (R.zoom > 1 ? resetZoom() : zoomAt(2));
  $("#r-info").onclick = showAttribution;
  $("#r-set-btn").onclick = () => {
    const p = $("#r-panel"), trigger = $("#r-set-btn");
    p.hidden = !p.hidden;
    trigger.setAttribute("aria-expanded", String(!p.hidden));
    if (p.hidden) trigger.focus({ preventScroll: true });
  };
  $("#r-panel").addEventListener("click", (e) => { const b = e.target.closest("[data-k] button"); if (b) setPref(b.parentElement.dataset.k, b.dataset.v); });
  $("#r-enhance").onchange = (e) => { settings.manga.enhance = e.target.checked; saveSettings(); applyLayout(); };
  $("#r-invert").onchange = (e) => { settings.manga.invertTaps = e.target.checked; saveSettings(); };
  $("#r-series").onchange = (e) => {
    settings.manga.seriesMemory = e.target.checked; saveSettings();
    if (!e.target.checked) { const sk = R.sk; R.sp = {}; kvGet("seriesPrefs", {}).then((all) => { const rest = { ...all }; Reflect.deleteProperty(rest, sk); kvSet("seriesPrefs", rest); }); applyLayout(); }
  };
  $("#r-zones").onclick = (e) => { const b = e.target.closest("[data-z]"); if (!b) return; settings.manga.zones = b.dataset.z; saveSettings(); applyLayout(); };
  $("#r-nextvol").onclick = () => (R.onNext ? R.onNext() : openVolume(nextVolume(), "next"));
  $("#r-offset").onchange = (e) => { settings.manga.offset = e.target.checked; saveSettings(); applyLayout(); };
  $("#r-gap").onchange = (e) => { settings.manga.gap = e.target.checked; saveSettings(); applyLayout(); };
  $("#r-gap-size").oninput = (e) => { settings.manga.gapSize = Number(e.target.value); saveSettings(); el().style.setProperty("--r-gap", `${settings.manga.gap ? settings.manga.gapSize : 0}px`); $("#r-gap-v").textContent = settings.manga.gapSize + "px"; };
  $("#r-oled").onchange = (e) => { settings.manga.oled = e.target.checked; if (e.target.checked) settings.manga.lightBg = false; saveSettings(); applyLayout(); };
  $("#r-lightbg").onchange = (e) => { settings.manga.lightBg = e.target.checked; if (e.target.checked) settings.manga.oled = false; saveSettings(); applyLayout(); };
  $("#r-trim").onchange = (e) => { settings.manga.trim = e.target.checked; saveSettings(); applyLayout(); };
  $("#r-crop").oninput = (e) => { const c = Number(e.target.value); settings.manga.cropPct = c; saveSettings(); el().classList.toggle("edge-crop", c > 0); el().style.setProperty("--r-crop", `${c}%`); el().style.setProperty("--r-crop-scale", c > 0 ? (100 / Math.max(40, 100 - 2 * c)).toFixed(4) : "1"); $("#r-crop-v").textContent = c ? c + "%" : "off"; };
  $("#r-haptics").onchange = (e) => { settings.manga.haptics = e.target.checked; saveSettings(); };
  $("#r-bri").oninput = (e) => { settings.manga.brightness = Number(e.target.value); saveSettings(); $("#r-pages").style.filter = filterCss(); $("#r-bri-v").textContent = settings.manga.brightness + "%"; };
  $("#r-con").oninput = (e) => { settings.manga.contrast = Number(e.target.value); saveSettings(); $("#r-pages").style.filter = filterCss(); $("#r-con-v").textContent = settings.manga.contrast + "%"; };
  $("#r-sat").oninput = (e) => { settings.manga.saturate = Number(e.target.value); saveSettings(); $("#r-pages").style.filter = filterCss(); $("#r-sat-v").textContent = settings.manga.saturate + "%"; };
  $("#r-warm").oninput = (e) => { settings.manga.warmth = Number(e.target.value); saveSettings(); $("#r-pages").style.filter = filterCss(); $("#r-warm-v").textContent = settings.manga.warmth ? settings.manga.warmth + "%" : "off"; };
  $("#r-filter-reset").onclick = () => {
    settings.manga.brightness = 100;
    settings.manga.contrast = 100;
    settings.manga.saturate = 100;
    settings.manga.warmth = 0;
    settings.manga.enhance = false;
    settings.manga.color = "normal";
    saveSettings();
    syncPanel();
    $("#r-pages").style.filter = filterCss();
    toast("Image filters reset.");
  };
  $("#r-color").onclick = (e) => {
    const b = e.target.closest("[data-c]"); if (!b) return;
    settings.manga.color = b.dataset.c; saveSettings();
    $$("#r-color button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $("#r-pages").style.filter = filterCss();
  };
  $("#r-preload").onclick = (e) => {
    const b = e.target.closest("[data-pl]"); if (!b) return;
    settings.manga.preload = Number(b.dataset.pl); saveSettings();
    $$("#r-preload button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    toast(`Preloading ${settings.manga.preload} pages ahead.`);
  };
  $("#r-split").onclick = (e) => {
    const b = e.target.closest("[data-sp]"); if (!b) return;
    R.splitHalf = b.dataset.sp;
    $$("#r-split button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    el().classList.toggle("split-left", R.splitHalf === "left");
    el().classList.toggle("split-right", R.splitHalf === "right");
  };
  $("#r-mag").onclick = () => toggleMagnifier();
  $("#r-reset-fx").onclick = () => {
    Object.assign(settings.manga, { brightness: 100, contrast: 100, saturate: 100, warmth: 0, cropPct: 0, color: "normal", enhance: false, oled: false, lightBg: false });
    R.splitHalf = "off";
    saveSettings();
    applyLayout();
    toast("Image filters, crop & colour reset.");
  };
  $("#r-anim").onclick = (e) => { const b = e.target.closest("[data-a]"); if (!b) return; settings.manga.anim = b.dataset.a; saveSettings(); $$("#r-anim button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); };
  $("#r-stage").addEventListener("pointermove", moveLoupe, { passive: true });
  $("#r-stage").addEventListener("pointerleave", () => { if (R.mag) $("#r-loupe").hidden = true; });
  $("#r-cover").onclick = useAsCover;
  $("#r-save").onclick = () => savePage(false);
  $("#r-copy").onclick = () => savePage(true);
  $("#r-clip").onclick = () => plus((m) => m.clipPanel(plusCtx()));
  $("#r-auto-turn").onclick = () => plus((m) => m.autoTurn(plusCtx()));
  $("#r-goto").onclick = () => plus((m) => m.goToPage(plusCtx()));
  $("#r-rate").onclick = () => plus((m) => m.rateVolume(R.item));
  $("#r-note").onclick = $("#r-note-dot").onclick = () => plus((m) => m.notePage(plusCtx()));
  $("#r-notes").onclick = () => plus((m) => m.notesList(plusCtx()));
  $("#r-pace").onclick = () => plus((m) => m.pace(plusCtx()));
  $("#r-sleep").onclick = () => plus((m) => m.sleepTimer(plusCtx()));
  $("#r-random").onclick = () => plus((m) => m.randomPage(plusCtx()));
  $("#r-fitcycle").onclick = () => cycleFit();
  $("#r-studio").onclick = () => import("./mangastudio.js").then((m) => { if (!R.studio) R.studio = m.attach(plusCtx()); m.toggleDrawer(); }).catch((e) => toast(e.message));
  $("#r-quick").onclick = () => import("./mangaui.js").then((m) => m.quickMenu());
  $("#r-rotate").onclick = () => rotate();
  $("#r-vols").onclick = () => plus((m) => m.volumeSwitcher(plusCtx()));
  $("#r-goalbtn").onclick = () => plus((m) => m.sittingGoal(plusCtx()));
  $("#r-autohide").onclick = () => toggleAutoHide();
  $("#r-spread").onclick = () => plus((m) => m.saveSpread(plusCtx()));
  $("#r-sheet").onclick = () => plus((m) => m.contactSheet(plusCtx()));
  $("#r-linger").onclick = () => plus((m) => m.lingered(plusCtx()));
  $("#r-cast").onclick = () => import("../cast.js").then((m) => m.castDialog(R.item)).catch((e) => toast(e.message));
  $("#r-wheel").onclick = () => { settings.manga.wheelTurn = !settings.manga.wheelTurn; saveSettings(); $("#r-wheel").textContent = `Mouse wheel turns pages: ${settings.manga.wheelTurn ? "on" : "off"}`; toast(settings.manga.wheelTurn ? "Scroll the wheel to turn pages (when the page fits the screen)." : "The wheel scrolls the page again."); };
  armHide();
  $("#r-guided").onclick = () => toggleGuided();
  $("#r-focus").onclick = async (e) => { const x = e.target.closest("[data-min]"); if (x) (await import("../focus.js")).startFocus(Number(x.dataset.min)); };
  $("#r-auto-up").onclick = () => setAuto(R.auto + 1);
  $("#r-auto-down").onclick = () => setAuto(R.auto - 1);

  const stage = $("#r-stage");
  stage.addEventListener("click", (e) => {
    if (e.target.closest(".r-zone") || R.dragged) return;
    el().classList.toggle("chrome-off");
    $("#r-panel").hidden = true;
  });
  stage.addEventListener("dblclick", (e) => { if (mode() === "scroll") return; e.preventDefault(); R.zoom > 1 ? resetZoom() : zoomAt(2.2, e.clientX, e.clientY); });
  stage.addEventListener("wheel", (e) => {
    if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoomAt(R.zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY); return; }
    // optional: the wheel turns pages, once the page has nothing left to scroll in that direction
    if (!settings.manga.wheelTurn || mode() === "scroll" || R.zoom > 1 || Math.abs(e.deltaY) < 4) return;
    const st = e.currentTarget, down = e.deltaY > 0, room = down ? st.scrollTop + st.clientHeight < st.scrollHeight - 2 : st.scrollTop > 2;
    if (room) return; e.preventDefault(); if (Date.now() - (R.wheelAt || 0) < 450) return; R.wheelAt = Date.now(); go(down ? 1 : -1);
  }, { passive: false });
  // drag to pan when zoomed; swipe to turn when not
  let start = null;
  stage.addEventListener("pointerdown", (e) => { start = { x: e.clientX, y: e.clientY, tx: R.tx, ty: R.ty, t: Date.now() }; R.dragged = false; if (R.zoom > 1) stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointermove", (e) => {
    if (!start || R.zoom <= 1) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) R.dragged = true;
    R.tx = start.tx + dx; R.ty = start.ty + dy; applyZoom();
  });
  stage.addEventListener("pointerup", (e) => {
    if (start && R.zoom <= 1 && mode() !== "scroll" && e.pointerType !== "mouse") {
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - start.t < 600) { R.dragged = true; dx > 0 ? leftAction() : rightAction(); }
    }
    start = null;
    setTimeout(() => (R.dragged = false), 0);
  });
}

function toggleFull() {
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  else el().requestFullscreen?.().catch(() => toast("Full screen isn't available here."));
}

export function closeManga(silent = false) {
  if (!R.item) return;
  R.seq++;
  R.loadSeq++;
  flushProgress();
  R.timer?.stop(); R.io?.disconnect(); R.lazy?.disconnect(); setAuto(0);
  clearTimeout(hideT);
  if (R.item && R.dwell) { const d = { ...R.dwell }; if (R.lastP != null) d[R.lastP] = (d[R.lastP] || 0) + Math.min(180000, Date.now() - R.lastT); const id = R.item.id; import("./mangaplus.js").then((m) => m.keepDwell(id, d)).catch(() => {}); R.dwell = null; }
  if (R.plusOn) import("./mangaplus.js").then((m) => { m.stopAutoTurn(); m.stopSleep(); m.stopGoal(); }).catch(() => {});
  R.studio?.detach?.(); R.studio = null;
  import("../pagetext.js").then((m) => m.closePageText()).catch(() => {});
  R.wake?.release?.().catch(() => {}); R.wake = null;
  const r = el(); r.hidden = true; r.innerHTML = "";
  document.body.style.overflow = "";
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  R.item = null;
  if (!silent) (R.opener?.isConnected && R.opener !== document.body ? R.opener : $("#view"))?.focus({ preventScroll: true });
  R.opener = null;
  if (!silent) import("../main.js").then((m) => { if (!location.hash || /^#(home|library|item|series)/.test(location.hash)) m.refresh(); });
}

document.addEventListener("keydown", (e) => {
  if (el().hidden || !R.item || topModal() || e.target.matches?.("input, textarea, select, [contenteditable='true']")) return;
  const k = e.key;
  if (e.defaultPrevented || e.isComposing || (e.target !== document && !el().contains(e.target))) return;
  if (k !== " " && k.length === 1 && settings.a11y.shortcuts === false) return;
  if (k === " " && e.target.closest?.("button, a[href], summary, [role=button]")) return;
  if (k === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); import("./mangaui.js").then((m) => m.quickMenu()); return; }
  if (k === "Escape") { e.preventDefault(); if (!$("#r-thumbs").hidden) { $("#r-thumbs").hidden = true; $("#r-thumbs-btn")?.setAttribute("aria-expanded", "false"); $("#r-thumbs-btn")?.focus({ preventScroll: true }); } else if ($("#pt-panel") && !$("#pt-panel").hidden) { $("#pt-panel").hidden = true; $("#r-text")?.setAttribute("aria-expanded", "false"); $("#r-text")?.focus({ preventScroll: true }); } else if (!$("#r-panel").hidden) { $("#r-panel").hidden = true; $("#r-set-btn")?.setAttribute("aria-expanded", "false"); $("#r-set-btn")?.focus({ preventScroll: true }); } else if (R.zoom > 1) resetZoom(); else closeManga(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (k === "ArrowLeft") { e.preventDefault(); keyLeft(); }
  else if (k === "ArrowRight") { e.preventDefault(); keyRight(); }
  else if (k === "AudioVolumeDown" || k === "MediaTrackNext" || k === "MediaFastForward") { e.preventDefault(); go(1); }
  else if (k === "AudioVolumeUp" || k === "MediaTrackPrevious" || k === "MediaRewind") { e.preventDefault(); go(-1); }
  else if (k === "]") (R.onNext ? R.onNext() : openVolume(nextVolume(), "next"));
  else if (k === "[") (R.onPrev ? R.onPrev() : openVolume(prevVolume(), "prev"));
  else if ((k === " " || k === "PageDown") && mode() !== "scroll") { e.preventDefault(); go(e.shiftKey ? -1 : 1); }
  else if (k === "PageUp" && mode() !== "scroll") { e.preventDefault(); go(-1); }
  else if (k === "Home") { e.preventDefault(); jump(0); }
  else if (k === "End") { e.preventDefault(); jump(R.item.pages - 1); }
  else if (k === "t" || k === "T") showThumbs();
  else if (k === "b" || k === "B") toggleBookmark();
  else if (k === "f" || k === "F") {
    if (e.shiftKey) { R.flip = !R.flip; const pg = $("#r-pages"); if (pg) pg.style.transform = R.flip ? "scaleX(-1)" : ""; toast(R.flip ? "Flipped horizontally." : "Normal orientation."); }
    else toggleFull();
  }
  else if (k === "z" || k === "Z") (R.zoom > 1 ? resetZoom() : zoomAt(2));
  else if (k === "S" && e.shiftKey) import("./mangastudio.js").then((m) => { if (!R.studio) R.studio = m.attach(plusCtx()); m.toggleDrawer(); }).catch((err) => toast(err.message));
  else if (k === "s" || k === "S") $("#r-set-btn").click();
  else if (k === "+" || k === "=") zoomAt(R.zoom * 1.25);
  else if (k === "-") zoomAt(R.zoom / 1.25);
  else if (k === "?") import("../main.js").then((m) => m.showShortcuts());
  else if (k === "m" || k === "M") toggleMagnifier();
  else if (k === "d" || k === "D") savePage(false);
  else if (k === "c" || k === "C") {
    if (e.shiftKey) {
      const order = ["normal", "invert", "gray", "eink", "paper", "candle", "manga_ink", "neon_night", "blueprint"];
      const nx = order[(order.indexOf(settings.manga.color || "normal") + 1) % order.length];
      settings.manga.color = nx; saveSettings(); $("#r-pages").style.filter = filterCss();
      toast(`Colour mode: ${nx.replace("_", " ")}.`);
    } else plus((m) => m.clipPanel(plusCtx()));
  }
  else if (k === "a" || k === "A") plus((m) => m.autoTurn(plusCtx()));
  else if (k === "j" || k === "J") plus((m) => m.goToPage(plusCtx()));
  else if (k === "k" || k === "K") plus((m) => m.notePage(plusCtx()));
  else if (k === "l" || k === "L") plus((m) => m.notesList(plusCtx()));
  else if (k === "i" || k === "I") plus((m) => m.pace(plusCtx()));
  else if (k === "r" || k === "R") plus((m) => m.randomPage(plusCtx()));
  else if (k === "w" || k === "W") cycleFit();
  else if (k === "e" || k === "E") rotate();
  else if (k === "v" || k === "V") plus((m) => m.volumeSwitcher(plusCtx()));
  else if (k === "u" || k === "U") plus((m) => m.sittingGoal(plusCtx()));
  else if (k === "h" || k === "H") toggleAutoHide();
  else if (k === "y" || k === "Y") plus((m) => m.saveSpread(plusCtx()));
  else if (k === "x" || k === "X") plus((m) => m.contactSheet(plusCtx()));
  else if (k === "q" || k === "Q") {
    if (e.shiftKey) {
      const m = modal({
        title: `Save quote · ${R.item.title} (p. ${R.i + 1})`,
        body: `<div style="display:grid;gap:10px">
          <textarea class="field" id="rq-tx" rows="3" placeholder="Type the line or dialogue…" style="width:100%"></textarea>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <input class="field" id="rq-ch" placeholder="Character (optional)">
            <select class="field" id="rq-cat"><option>Iconic</option><option>Deep</option><option>Hype</option><option>Heartbreaking</option><option>Funny</option><option>Cozy</option></select>
          </div>
        </div>`,
        actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" type="button" id="rq-save">Save to Quotes Vault</button>`,
      });
      $("#rq-save", m.root)?.addEventListener("click", async () => {
        const text = $("#rq-tx", m.root).value.trim();
        if (!text) return toast("Enter a quote first.");
        const list = await kvGet("mangaQuotes", []);
        list.unshift({ id: "qt-" + Date.now(), text, series: R.item.series || R.item.title, character: $("#rq-ch", m.root).value.trim(), chapter: `p.${R.i + 1}`, category: $("#rq-cat", m.root).value, ts: Date.now() });
        await kvSet("mangaQuotes", list);
        m.close();
        toast("Saved to your Quotes Vault!");
      });
    } else import("../cast.js").then((m) => m.castDialog(R.item)).catch((e) => toast(e.message));
  }
  else if (k === "p" || k === "P") {
    if (e.shiftKey) {
      const order = ["off", "right", "left"];
      R.splitHalf = order[(order.indexOf(R.splitHalf || "off") + 1) % order.length];
      el().classList.toggle("split-left", R.splitHalf === "left");
      el().classList.toggle("split-right", R.splitHalf === "right");
      toast(`Wide-page split: ${R.splitHalf}.`);
    } else plus((m) => m.lingered(plusCtx()));
  }
  else if (k === "g" || k === "G") toggleGuided();
  else if (k === "o" || k === "O") {
    if (e.shiftKey) { settings.manga.oled = !settings.manga.oled; if (settings.manga.oled) settings.manga.lightBg = false; saveSettings(); applyLayout(); toast(settings.manga.oled ? "OLED black on." : "OLED black off."); }
    else openText();
  }
  else if (k === "n" || k === "N") { settings.manga.color = settings.manga.color === "invert" ? "normal" : "invert"; saveSettings(); $("#r-pages").style.filter = filterCss(); toast(settings.manga.color === "invert" ? "Night colours on." : "Night colours off."); }
});

// ---------- save or copy the page you're on ----------
// extras live in their own file, loaded the first time you use one
const plus = (f) => import("./mangaplus.js").then((m) => { R.plusOn = true; return f(m); }).catch((e) => toast(e.message));
const plusCtx = () => ({ item: () => R.item, page: () => R.i, jump, go, isOpen: () => !el().hidden && !!R.item, atEnd: () => (mode() === "double" ? visible().at(-1) : R.i) >= R.item.pages - 1,
  marks: () => R.marks, setNotes: (n) => { R.notes = n; onPage(); }, turns: () => R.turns || [], seen: () => R.seen.size, maxSeen: () => Math.max(0, ...R.seen), close: () => closeManga(), notes: () => R.notes, zoomed: () => R.zoom > 1, noClick: () => { R.dragged = true; }, openItem: (v) => openManga(v, {}), visible: () => (mode() === "double" ? visible() : [R.i]), dir, dwell: () => { const d = { ...(R.dwell || {}) }; if (R.lastP != null) d[R.lastP] = (d[R.lastP] || 0) + Math.min(180000, Date.now() - R.lastT); return d; } });
// E: turn the page a quarter at a time, for sideways spreads; it fits the turned page to the screen
function rotate() { R.rot = ((R.rot || 0) + 90) % 360; applyZoom(); toast(R.rot ? `Rotated ${R.rot}°` : "Upright again"); }
// H: the bars fade after a few seconds without moving the pointer, and come back when you move it
let hideT = 0;
function armHide() {
  clearTimeout(hideT); if (!settings.manga.autoHide || !R.item || el().hidden) return;
  if (el().querySelector("#r-panel:not([hidden]), #r-thumbs:not([hidden])")) return;
  hideT = setTimeout(() => { if (R.item && !el().hidden && !el().querySelector("#r-panel:not([hidden]), #r-thumbs:not([hidden])")) el().classList.add("chrome-off"); }, 3000);
}
function toggleAutoHide() { settings.manga.autoHide = !settings.manga.autoHide; saveSettings(); const b = $("#r-autohide"); if (b) b.textContent = `Auto-hide controls (H): ${settings.manga.autoHide ? "on" : "off"}`; if (!settings.manga.autoHide) { clearTimeout(hideT); el().classList.remove("chrome-off"); } else armHide(); toast(settings.manga.autoHide ? "Controls hide after 3 seconds. Move the pointer to bring them back." : "Controls stay on screen."); }
document.addEventListener("pointermove", (e) => { if (!settings.manga.autoHide || !R.item || el().hidden || e.pointerType === "touch") return; if (el().classList.contains("chrome-off") && !e.target.closest?.("#r-stage")) el().classList.remove("chrome-off"); else if (el().classList.contains("chrome-off") && (e.clientY < 70 || e.clientY > innerHeight - 70)) el().classList.remove("chrome-off"); armHide(); }, { passive: true });
// W: Screen → Height → Width → Original, through the same buttons as the settings panel
function cycleFit() { const order = ["height", "tall", "width", "original"], names = { height: "Fit the screen", tall: "Fit the height", width: "Fit the width", original: "Original size" }; const v = order[(order.indexOf(settings.manga.fit) + 1) % order.length]; setPref("fit", v); toast(names[v]); }
async function savePage(copy) {
  const it = R.item, p = visible()[0];
  try {
    const src = await pageSrc(it, p);
    let blob = null;
    try { const r = await fetch(src); if (r.ok) blob = await r.blob(); } catch {}
    if ((!blob || !/^image\//.test(blob.type)) && /^https?:/.test(src)) { const r = await fetch("/api/browse/img?url=" + encodeURIComponent(src)); if (r.ok) blob = await r.blob(); }
    if (!blob) throw new Error();
    if (copy) {
      let png = blob;
      if (blob.type !== "image/png") { const bmp = await createImageBitmap(blob); const c = document.createElement("canvas"); c.width = bmp.width; c.height = bmp.height; c.getContext("2d").drawImage(bmp, 0, 0); png = await new Promise((ok) => c.toBlob(ok, "image/png")); }
      await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
      return toast(`Page ${p + 1} copied.`);
    }
    const ext = (blob.type.split("/")[1] || "jpg").replace("jpeg", "jpg").split(";")[0];
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${(it.title || "page").replace(/[^\w\s-]/g, "").trim().slice(0, 50)} p${p + 1}.${ext}`; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast(`Saved page ${p + 1}.`);
  } catch { toast(copy ? "Couldn't copy this page." : "Couldn't save this page."); }
}
