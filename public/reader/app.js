// Folio — Standalone Deep Book & Manga Reader
import { STARTER_BOOKS, STARTER_MANGA, GUTENBERG_CLASSICS, ALL_STARTER } from "./catalog.js";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const debounce = (fn, ms = 250) => {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
};

// ==================== SCOPED STORAGE (folio.*) ====================
const store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(`folio.${key}`);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  },
  set(key, val) {
    try { localStorage.setItem(`folio.${key}`, JSON.stringify(val)); } catch {}
  },
};

const THEMES = [
  { id: "paper", label: "Paper", bg: "#f8f5ef", fg: "#221f1c" },
  { id: "sepia", label: "Sepia", bg: "#efe4cf", fg: "#3d2e1e" },
  { id: "matcha", label: "Matcha", bg: "#e8eee2", fg: "#222d20" },
  { id: "dusk", label: "Dusk", bg: "#151720", fg: "#e8e6e3" },
  { id: "night", label: "Night", bg: "#0f131f", fg: "#d7dce9" },
  { id: "oled", label: "OLED", bg: "#000000", fg: "#d1d1d4" },
];

const FONTS = [
  { id: "literata", label: "Literata (Book Serif)", stack: '"Literata", Georgia, serif' },
  { id: "newsreader", label: "Newsreader (Editorial)", stack: '"Newsreader", Georgia, serif' },
  { id: "sourceserif", label: "Source Serif 4", stack: '"Source Serif 4", Georgia, serif' },
  { id: "mincho", label: "Shippori Mincho", stack: '"Shippori Mincho", "Hiragino Mincho ProN", serif' },
  { id: "atkinson", label: "Atkinson Hyperlegible", stack: '"Atkinson Hyperlegible", system-ui, sans-serif' },
  { id: "lexend", label: "Lexend (Focus Sans)", stack: '"Lexend", system-ui, sans-serif' },
];

const DEFAULT_PREFS = {
  theme: "dusk",
  warmth: 0,
  brightness: 100,
  // Book prefs
  font: "literata",
  fontSize: 19,
  lineHeight: 1.72,
  measure: 64,
  paraGap: 1.05,
  letterSpacing: 0,
  wordSpacing: 0,
  align: "left",
  mode: "scroll", // scroll | paginated
  hyphenate: false,
  dropcaps: true,
  bionic: false,
  // Manga prefs
  mgMode: "single", // single | spread | scroll
  mgDir: "rtl", // rtl | ltr
  mgFit: "screen", // screen | height | width | original
  mgOffset: true,
  mgGap: 14,
  mgBri: 100,
  mgCon: 100,
  mgSat: 100,
  mgSepia: 0,
  mgInvert: false,
};

const state = {
  prefs: { ...DEFAULT_PREFS, ...store.get("prefs", {}) },
  progress: store.get("progress", {}), // { [itemId]: { pos, pct, updated, title, author, type, cover, total, label } }
  highlights: store.get("highlights", {}), // { [itemId]: [{ id, paraIdx, quote, color, note, created }] }
  bookmarks: store.get("bookmarks", {}), // { [itemId]: [{ id, pos, label, preview, created }] }
  stats: store.get("stats", { wordsRead: 0, secondsRead: 0 }),
  customItems: [], // Local dropped/opened items (memory-only for privacy)
  localLibrary: [], // From /api/library
  gutenbergResults: [],
  filter: "all",
  searchQuery: "",

  // Active reader session
  activeItem: null,
  drawerTab: null,
  zen: false,
  rulerOn: false,
  loupeOn: false,
  filmstripOn: false,

  // Book runtime
  paragraphs: [],
  chapters: [],
  entities: [],
  totalWords: 0,
  currentPara: 0,
  currentPage: 0,
  totalPages: 1,
  searchHits: [],
  sessionStart: 0,
  sessionStartPara: 0,
  autoScrollOn: false,
  autoScrollWpm: 220,
  autoScrollRaf: 0,
  ttsOn: false,
  ttsRate: 1.0,
  ttsPara: 0,
  pendingSelection: null,
  lastLookupWord: "",

  // Manga runtime
  mgPage: 0,
  mgZoom: 1,
  mgAutoOn: false,
  mgAutoSec: 6,
  mgAutoTimer: 0,
};

// Save helpers
const savePrefs = () => store.set("prefs", state.prefs);
const saveProgress = () => store.set("progress", state.progress);
const saveHighlights = () => store.set("highlights", state.highlights);
const saveBookmarks = () => store.set("bookmarks", state.bookmarks);
const saveStats = () => store.set("stats", state.stats);

let toastTimer = 0;
function toast(msg) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
}

// ==================== THEME & STYLE APPLICATION ====================
function applyPrefs() {
  const root = document.documentElement;
  const p = state.prefs;
  root.dataset.theme = p.theme;
  root.style.setProperty("--warmth", String(p.warmth / 100));
  root.style.setProperty("--brightness", String(p.brightness / 100));

  const fontObj = FONTS.find((f) => f.id === p.font) || FONTS[0];
  root.style.setProperty("--bk-font", fontObj.stack);
  root.style.setProperty("--bk-size", `${p.fontSize}px`);
  root.style.setProperty("--bk-lh", String(p.lineHeight));
  root.style.setProperty("--bk-measure", `${p.measure}ch`);
  root.style.setProperty("--bk-para-gap", `${p.paraGap}em`);
  root.style.setProperty("--bk-ls", `${p.letterSpacing}em`);
  root.style.setProperty("--bk-ws", `${p.wordSpacing}em`);
  root.style.setProperty("--bk-align", p.align);

  // Manga CSS vars
  root.style.setProperty("--mg-gap", `${p.mgGap}px`);
  root.style.setProperty("--mg-bri", String(p.mgBri / 100));
  root.style.setProperty("--mg-con", String(p.mgCon / 100));
  root.style.setProperty("--mg-sat", String(p.mgSat / 100));
  root.style.setProperty("--mg-sepia", String(p.mgSepia / 100));
  root.style.setProperty("--mg-inv", p.mgInvert ? "1" : "0");

  const metaTheme = $('meta[name="theme-color"]');
  const th = THEMES.find((t) => t.id === p.theme);
  if (metaTheme && th) metaTheme.setAttribute("content", th.bg);

  if (state.activeItem?.type === "book") {
    const art = $("#book-article");
    const stage = $("#book-stage");
    if (art) {
      art.classList.toggle("hyphenate", !!p.hyphenate);
      art.classList.toggle("dropcaps", !!p.dropcaps);
    }
    if (stage) {
      const pag = p.mode === "paginated";
      stage.classList.toggle("paginated", pag);
      $("#book-prev-page").hidden = !pag;
      $("#book-next-page").hidden = !pag;
      if (pag) requestAnimationFrame(() => updatePaginationLayout());
      else {
        if (art) {
          art.style.columnWidth = "";
          art.style.transform = "";
        }
        updateBookProgressUI();
      }
    }
  } else if (state.activeItem?.type === "manga") {
    renderMangaStage();
  }
}

function cycleTheme() {
  const idx = THEMES.findIndex((t) => t.id === state.prefs.theme);
  state.prefs.theme = THEMES[(idx + 1) % THEMES.length].id;
  savePrefs();
  applyPrefs();
  toast(`Theme: ${THEMES[(idx + 1) % THEMES.length].label}`);
}

// ==================== LIBRARY / SHELF VIEW ====================
function allKnownItems() {
  const map = new Map();
  for (const it of [...state.customItems, ...ALL_STARTER, ...state.localLibrary, ...state.gutenbergResults]) {
    if (!map.has(it.id)) map.set(it.id, it);
  }
  return [...map.values()];
}

function renderContinueCard() {
  const section = $("#continue-section");
  const entries = Object.entries(state.progress)
    .filter(([, p]) => p && p.pct > 0 && p.pct < 100)
    .sort((a, b) => (b[1].updated || 0) - (a[1].updated || 0));

  if (!entries.length) {
    section.hidden = true;
    return;
  }
  const [id, prog] = entries[0];
  const item = allKnownItems().find((x) => x.id === id);
  if (!item) {
    section.hidden = true;
    return;
  }
  section.hidden = false;
  section.innerHTML = `
    <div class="continue-card">
      ${item.cover
        ? `<img class="continue-cover" src="${esc(item.cover)}" alt="" loading="eager">`
        : `<div class="continue-cover item-cover-fallback"><span>${esc(item.type)}</span></div>`}
      <div>
        <div class="continue-kicker">Continue reading</div>
        <h2 class="continue-title">${esc(item.title)}</h2>
        <p class="continue-sub">${esc(item.author || item.series || item.subtitle || "")}</p>
        <div class="continue-bar-wrap">
          <div class="continue-bar"><i style="width:${Math.round(prog.pct)}%"></i></div>
          <span class="continue-meta">${Math.round(prog.pct)}% · ${esc(prog.label || (item.type === "manga" ? `Page ${(prog.pos || 0) + 1}` : "In progress"))}</span>
        </div>
      </div>
      <button class="pill-btn primary" type="button" id="continue-open-btn">
        <svg><use href="#i-play"/></svg>
        <span>Resume</span>
      </button>
    </div>
  `;
  $("#continue-open-btn").onclick = () => openItem(item);
}

function cardHtml(item) {
  const prog = state.progress[item.id];
  const pct = prog ? clamp(Math.round(prog.pct || 0), 0, 100) : 0;
  const sub = item.subtitle || item.author || item.label || item.series || "";
  const badge = item.type === "manga" ? `${item.pages}p` : (item.category === "classics" ? "Classic" : "Story");
  return `
    <button class="item-card" type="button" data-open-id="${esc(item.id)}">
      <div class="item-cover-wrap">
        ${item.cover
          ? `<img class="item-cover" src="${esc(item.cover)}" alt="${esc(item.title)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
             <div class="item-cover-fallback" style="display:none"><span>${esc(item.type)}</span><strong>${esc(item.title)}</strong></div>`
          : `<div class="item-cover-fallback"><span>${esc(item.type)}</span><strong>${esc(item.title)}</strong></div>`}
        <span class="item-type-badge">${esc(badge)}</span>
        ${pct > 0 ? `<div class="item-prog-bar"><i style="width:${pct}%"></i></div>` : ""}
      </div>
      <div class="item-info">
        <div class="item-title">${esc(item.title)}</div>
        <div class="item-sub">${esc(sub)}</div>
      </div>
    </button>
  `;
}

function renderShelf() {
  renderContinueCard();
  const container = $("#shelf-container");
  const totalHl = Object.values(state.highlights).reduce((a, arr) => a + (arr?.length || 0), 0);
  const mins = Math.max(0, Math.round((state.stats.secondsRead || 0) / 60));
  $("#lib-stats-pill").textContent = `${mins}m read · ${totalHl} highlights`;

  if (state.filter === "highlights") {
    const allHl = [];
    for (const [id, list] of Object.entries(state.highlights)) {
      const it = allKnownItems().find((x) => x.id === id);
      for (const h of list || []) allHl.push({ ...h, itemId: id, item: it });
    }
    allHl.sort((a, b) => (b.created || 0) - (a.created || 0));
    if (!allHl.length) {
      container.innerHTML = `<div class="empty-state"><h3>No highlights yet</h3><p>Open any story or book and select text to highlight passages or add marginalia notes.</p></div>`;
      return;
    }
    container.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <h3 class="shelf-group-title" style="margin:0">${allHl.length} Saved Highlights &amp; Notes</h3>
        <button class="pill-btn" type="button" id="export-all-hl-btn"><svg><use href="#i-download"/></svg><span>Export Markdown</span></button>
      </div>
      <div class="hl-feed">
        ${allHl.map((h) => `
          <article class="hl-feed-card" data-color="${esc(h.color || "amber")}">
            <blockquote class="hl-feed-quote">“${esc(h.quote)}”</blockquote>
            ${h.note ? `<p class="hl-feed-note">${esc(h.note)}</p>` : ""}
            <div class="hl-feed-meta">
              <span>${esc(h.item?.title || h.itemId)}</span>
              ${h.item ? `<button class="dtab" type="button" data-jump-book="${esc(h.itemId)}" data-jump-para="${h.paraIdx}">Jump ›</button>` : ""}
            </div>
          </article>
        `).join("")}
      </div>
    `;
    $("#export-all-hl-btn")?.addEventListener("click", () => exportHighlightsMarkdown(null));
    $$("[data-jump-book]", container).forEach((btn) => {
      btn.onclick = () => {
        const it = allKnownItems().find((x) => x.id === btn.dataset.jumpBook);
        if (it) openItem(it, { jumpPara: Number(btn.dataset.jumpPara) || 0 });
      };
    });
    return;
  }

  const q = state.searchQuery.trim().toLowerCase();
  const match = (it) => !q || [it.title, it.author, it.series, it.subtitle, it.blurb].filter(Boolean).join(" ").toLowerCase().includes(q);

  let html = "";
  const appendGroup = (title, items) => {
    const filtered = items.filter(match);
    if (!filtered.length) return;
    html += `<h3 class="shelf-group-title">${esc(title)}</h3><div class="shelf-grid">${filtered.map(cardHtml).join("")}</div>`;
  };

  if (state.filter === "all") {
    if (state.customItems.length) appendGroup("Opened From Your Device", state.customItems);
    if (q && state.gutenbergResults.length) appendGroup("Project Gutenberg Search Results", state.gutenbergResults);
    appendGroup("Illustrated Manga", STARTER_MANGA);
    appendGroup("Stories & Novellas", STARTER_BOOKS);
    appendGroup("Public-Domain Classics", GUTENBERG_CLASSICS);
    if (state.localLibrary.length) appendGroup("Local Library Folder", state.localLibrary);
  } else if (state.filter === "manga") {
    appendGroup("Illustrated Manga", [...state.customItems.filter((x) => x.type === "manga"), ...STARTER_MANGA, ...state.localLibrary]);
  } else if (state.filter === "book") {
    appendGroup("Stories & Novellas", [...state.customItems.filter((x) => x.type === "book"), ...STARTER_BOOKS]);
  } else if (state.filter === "classics") {
    appendGroup(q ? "Project Gutenberg Search" : "Public-Domain Classics", q && state.gutenbergResults.length ? state.gutenbergResults : GUTENBERG_CLASSICS);
  } else if (state.filter === "local") {
    appendGroup("Opened Files", state.customItems);
    appendGroup("Local Library Folder (/api/library)", state.localLibrary);
    if (!state.customItems.length && !state.localLibrary.length) {
      html = `<div class="empty-state"><h3>Your local shelf is empty</h3><p>Drop a <code>.txt</code>, <code>.md</code>, <code>.html</code>, or set of manga images anywhere on this page, or click <strong>Open file</strong> above.</p></div>`;
    }
  }

  if (!html) {
    html = `<div class="empty-state"><h3>No matching titles</h3><p>Try another keyword or switch tabs to browse the full shelf.</p></div>`;
  }
  container.innerHTML = html;

  $$("[data-open-id]", container).forEach((btn) => {
    btn.onclick = () => {
      const it = allKnownItems().find((x) => x.id === btn.dataset.openId);
      if (it) openItem(it);
    };
  });
}

async function fetchLocalLibrary() {
  try {
    const res = await fetch("/api/library");
    if (!res.ok) return;
    const data = await res.json();
    state.localLibrary = (data.results || []).map((v) => ({
      id: `lib-${v.id}`,
      title: v.title,
      series: v.series,
      subtitle: `${v.pages} pages · Local`,
      type: "manga",
      category: "local",
      dir: "rtl",
      pages: v.pages,
      cover: `/api/library/${encodeURIComponent(v.id)}/pages/0`,
      urls: Array.from({ length: v.pages }, (_, i) => `/api/library/${encodeURIComponent(v.id)}/pages/${i}`),
    }));
    if (state.filter === "local" || state.filter === "all") renderShelf();
  } catch {}
}

const searchGutenberg = debounce(async (query) => {
  if (query.trim().length < 2) {
    state.gutenbergResults = [];
    renderShelf();
    return;
  }
  try {
    const res = await fetch(`/api/books?search=${encodeURIComponent(query.trim())}&languages=en&sort=popular`);
    if (!res.ok) return;
    const data = await res.json();
    state.gutenbergResults = (data.results || []).slice(0, 12).map((b) => ({
      id: `pg-${b.id}`,
      pgId: b.id,
      title: b.title,
      author: (b.authors || []).join(", ") || "Unknown",
      type: "book",
      category: "classics",
      label: "Gutenberg",
      cover: b.cover,
      source: "gutenberg",
      blurb: b.summary || "",
    }));
    renderShelf();
  } catch {}
}, 420);

// ==================== LOCAL FILE IMPORT ====================
async function handleLocalFiles(fileList) {
  const files = [...fileList];
  if (!files.length) return;
  const images = files.filter((f) => f.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|avif|svg)$/i.test(f.name));
  const texts = files.filter((f) => /\.(txt|md|markdown|html?|text)$/i.test(f.name));

  if (images.length) {
    images.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
    const urls = images.map((f) => URL.createObjectURL(f));
    window.addEventListener("pagehide", (e) => {
      if (e.persisted) return;
      for (const u of urls) { try { URL.revokeObjectURL(u); } catch {} }
    }, { once: true });
    const folderName = images[0].webkitRelativePath?.split("/")[0] || images[0].name.replace(/\.[^.]+$/, "");
    const item = {
      id: `local-mg-${Date.now()}`,
      title: folderName,
      subtitle: `${urls.length} local images`,
      type: "manga",
      category: "local",
      dir: "rtl",
      pages: urls.length,
      cover: urls[0],
      urls,
    };
    state.customItems.unshift(item);
    renderShelf();
    openItem(item);
    return;
  }

  if (texts.length) {
    const f = texts[0];
    const raw = await f.text();
    const item = {
      id: `local-bk-${Date.now()}`,
      title: f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
      author: "Local File",
      type: "book",
      category: "local",
      label: f.name.split(".").pop().toUpperCase(),
      source: "inline",
      rawText: raw,
      isHtml: /\.html?$/i.test(f.name),
      isMd: /\.(md|markdown)$/i.test(f.name),
    };
    state.customItems.unshift(item);
    renderShelf();
    openItem(item);
    return;
  }

  toast("Drop a .txt, .md, .html file or image set.");
}

// ==================== OPEN / CLOSE ITEM ====================
async function openItem(item, opts = {}) {
  stopAllLiveModes();
  state.activeItem = item;
  state.drawerTab = null;
  state.zen = false;
  state.rulerOn = false;
  state.loupeOn = false;
  state.filmstripOn = false;

  $("#library-view").hidden = true;
  $("#reader-view").hidden = false;
  $("#reader-view").classList.remove("zen");
  $("#zen-exit-btn").hidden = true;
  $("#inspector-drawer").hidden = true;
  $("#selection-toolbar").hidden = true;

  $("#r-title").textContent = item.title;
  $("#r-subtitle").textContent = item.subtitle || item.author || item.series || "";

  if (item.type === "manga") {
    $("#book-stage").hidden = true;
    $("#manga-stage").hidden = false;
    buildMangaTopControls();
    await openManga(item, opts);
  } else {
    $("#manga-stage").hidden = true;
    $("#book-stage").hidden = false;
    buildBookTopControls();
    await openBook(item, opts);
  }
  applyPrefs();
}

function closeReader() {
  stopAllLiveModes();
  if (state.activeItem?.type === "book") {
    commitSessionStats();
    persistBookProgress();
  } else if (state.activeItem?.type === "manga") {
    persistMangaProgress();
  }
  state.activeItem = null;
  $("#reader-view").hidden = true;
  $("#library-view").hidden = false;
  $("#inspector-drawer").hidden = true;
  $("#selection-toolbar").hidden = true;
  renderShelf();
}

function stopAllLiveModes() {
  stopAutoScroll();
  stopTts();
  stopMangaAutoTurn();
  $("#live-dock").hidden = true;
  $("#focus-ruler").hidden = true;
  $("#manga-loupe").hidden = true;
}

function toggleZen() {
  state.zen = !state.zen;
  $("#reader-view").classList.toggle("zen", state.zen);
  $("#zen-exit-btn").hidden = !state.zen;
  if (state.zen) {
    state.drawerTab = null;
    $("#inspector-drawer").hidden = true;
  }
}

// ==================== BOOK ENGINE ====================
function buildBookTopControls() {
  $("#rt-controls").innerHTML = `
    <button class="icon-btn" id="b-btn-tts" type="button" title="Read aloud (R)" aria-label="Read aloud"><svg><use href="#i-speak"/></svg></button>
    <button class="icon-btn" id="b-btn-auto" type="button" title="Auto-scroll (A)" aria-label="Auto-scroll"><svg><use href="#i-play"/></svg></button>
    <button class="icon-btn" id="b-btn-ruler" type="button" title="Focus ruler (D)" aria-label="Focus ruler"><svg><use href="#i-ruler"/></svg></button>
    <span class="rt-sep"></span>
    <button class="icon-btn" id="b-btn-bm" type="button" title="Bookmark position (B)" aria-label="Bookmark"><svg><use href="#i-bookmark"/></svg></button>
    <button class="icon-btn" id="b-btn-toc" type="button" title="Contents (T)" aria-label="Contents"><svg><use href="#i-toc"/></svg></button>
    <button class="icon-btn" id="b-btn-notes" type="button" title="Highlights &amp; notes (N)" aria-label="Highlights and notes"><svg><use href="#i-note"/></svg></button>
    <button class="icon-btn" id="b-btn-search" type="button" title="Search in book (/)" aria-label="Search"><svg><use href="#i-search"/></svg></button>
    <button class="icon-btn" id="b-btn-xray" type="button" title="X-Ray entities (X)" aria-label="X-Ray"><svg><use href="#i-users"/></svg></button>
    <button class="icon-btn" id="b-btn-stats" type="button" title="Reading stats" aria-label="Stats"><svg><use href="#i-stats"/></svg></button>
    <span class="rt-sep"></span>
    <button class="icon-btn" id="b-btn-zen" type="button" title="Zen mode (Z)" aria-label="Zen mode"><svg><use href="#i-zen"/></svg></button>
    <button class="icon-btn" id="b-btn-studio" type="button" title="Typography studio (S)" aria-label="Typography studio"><svg><use href="#i-type"/></svg></button>
  `;
  $("#b-btn-tts").onclick = toggleTts;
  $("#b-btn-auto").onclick = toggleAutoScroll;
  $("#b-btn-ruler").onclick = toggleRuler;
  $("#b-btn-bm").onclick = addCurrentBookmark;
  $("#b-btn-toc").onclick = () => toggleDrawer("toc");
  $("#b-btn-notes").onclick = () => toggleDrawer("notes");
  $("#b-btn-search").onclick = () => toggleDrawer("search");
  $("#b-btn-xray").onclick = () => toggleDrawer("xray");
  $("#b-btn-stats").onclick = () => toggleDrawer("stats");
  $("#b-btn-zen").onclick = toggleZen;
  $("#b-btn-studio").onclick = () => toggleDrawer("studio");
}

function stripGutenbergBoilerplate(raw) {
  const start = raw.match(/\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^*]*\*\*\*/i);
  const end = raw.match(/\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^*]*\*\*\*/i);
  let text = raw;
  if (start) text = text.slice(start.index + start[0].length);
  if (end) text = text.slice(0, end.index);
  return text.trim();
}

function parseBookBlocks(raw, opts = {}) {
  const cleaned = stripGutenbergBoilerplate(raw.replace(/\r\n?/g, "\n"));
  const blocks = [];
  if (opts.isHtml) {
    const doc = new DOMParser().parseFromString(cleaned, "text/html");
    const els = $$("h1, h2, h3, p, blockquote, hr", doc.body);
    for (const el of els) {
      const txt = el.textContent.trim();
      if (el.tagName === "HR") { blocks.push({ type: "hr", text: "" }); continue; }
      if (!txt) continue;
      if (el.tagName === "H1" || el.tagName === "H2") blocks.push({ type: "h2", text: txt });
      else if (el.tagName === "H3") blocks.push({ type: "h3", text: txt });
      else blocks.push({ type: "p", text: txt });
    }
    return blocks;
  }

  const rawChunks = cleaned.split(/\n{2,}/);
  const chapterRe = /^(?:chapter|book|part|letter|act|prologue|epilogue|stave|section)\s+(?:[ivxlcdm]+|\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b.*$/i;
  for (const chunk of rawChunks) {
    const trimmed = chunk.trim();
    if (!trimmed) continue;
    if (/^(?:\*\s*\*\s*\*|-{3,}|_{3,}|~{3,}|✦.*)$/.test(trimmed)) {
      blocks.push({ type: "hr", text: "" });
      continue;
    }
    const mdHeading = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (mdHeading) {
      blocks.push({ type: mdHeading[1].length >= 3 ? "h3" : "h2", text: mdHeading[2].trim() });
      continue;
    }
    const oneLine = trimmed.replace(/\n+/g, " ").replace(/\s+/g, " ").trim();
    if (oneLine.length < 95 && (chapterRe.test(oneLine) || /^[IVXLC]+\.\s+[A-Z]/.test(oneLine))) {
      blocks.push({ type: "h2", text: oneLine });
      continue;
    }
    blocks.push({ type: "p", text: oneLine });
  }
  return blocks;
}

function bionicText(text) {
  return text.split(/(\s+)/).map((tok) => {
    if (/^\s+$/.test(tok) || tok.length < 2) return esc(tok);
    const m = tok.match(/^([^A-Za-zÀ-ÿ]*)([A-Za-zÀ-ÿ]+)([^A-Za-zÀ-ÿ]*)$/);
    if (!m) return esc(tok);
    const [, pre, word, post] = m;
    const cut = word.length <= 3 ? 1 : Math.ceil(word.length * 0.45);
    return `${esc(pre)}<b class="bionic">${esc(word.slice(0, cut))}</b>${esc(word.slice(cut))}${esc(post)}`;
  }).join("");
}

function extractEntities(blocks) {
  const stop = new Set(["The", "And", "But", "For", "Nor", "Yet", "Not", "She", "Her", "His", "Him", "They", "Them", "Their", "This", "That", "These", "Those", "There", "Here", "When", "Where", "What", "Which", "While", "With", "From", "Into", "Upon", "Over", "Under", "After", "Before", "About", "Again", "Still", "Even", "Only", "Just", "Then", "Than", "Once", "Very", "Much", "More", "Most", "Some", "Such", "Have", "Had", "Was", "Were", "Been", "Will", "Would", "Could", "Should", "Might", "Must", "Chapter", "Letter", "Part", "Book", "Yes", "Now", "Well", "One", "Two", "Three", "First", "Last", "Every", "Nothing", "Something", "Everything", "Someone", "Perhaps", "However", "Though", "Although", "Because", "Without", "Through", "Against", "Between", "Morning", "Evening", "Night", "Day", "Time", "Like", "Never", "Always", "Come", "Came", "Said", "Asked", "Looked", "Thought", "Made", "Know", "Knew", "Back", "Down", "Away", "Left", "Right"]);
  const counts = new Map();
  blocks.forEach((b, idx) => {
    if (b.type !== "p") return;
    // Capture capitalized words that are NOT at sentence start (strong proper-noun signal)
    const re = /(?:[a-z,;:]\s+)([A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,})?)/g;
    let m;
    while ((m = re.exec(b.text))) {
      const name = m[1].trim();
      if (stop.has(name.split(" ")[0])) continue;
      if (!counts.has(name)) counts.set(name, { name, count: 0, firstIdx: idx, sample: b.text.slice(0, 120) });
      counts.get(name).count++;
    }
  });
  return [...counts.values()]
    .filter((e) => e.count >= 2)
    .sort((a, b) => b.count - a.count)
    .slice(0, 28);
}

async function openBook(item, opts = {}) {
  const art = $("#book-article");
  art.innerHTML = `<div class="bk-header"><h1>${esc(item.title)}</h1><p>Opening…</p></div>`;
  let raw = "";
  try {
    if (item.source === "inline") raw = item.rawText || "";
    else if (item.source === "gutenberg") {
      const r = await fetch(`/api/books/${encodeURIComponent(item.pgId)}/text`);
      if (!r.ok) throw new Error(`Couldn't load book text (${r.status})`);
      raw = await r.text();
    } else {
      const r = await fetch(item.file);
      if (!r.ok) throw new Error(`Couldn't load story (${r.status})`);
      raw = await r.text();
    }
  } catch (e) {
    art.innerHTML = `<div class="empty-state"><h3>Unable to open</h3><p>${esc(e.message)}</p></div>`;
    return;
  }

  const blocks = parseBookBlocks(raw, { isHtml: item.isHtml, isMd: item.isMd });
  state.paragraphs = blocks;
  state.totalWords = blocks.reduce((sum, b) => sum + (b.text ? b.text.split(/\s+/).length : 0), 0);

  // Build chapters
  const chapters = [];
  blocks.forEach((b, i) => {
    if (b.type === "h2") chapters.push({ index: i, title: b.text, wordsBefore: 0 });
  });
  let running = 0;
  let chPtr = 0;
  blocks.forEach((b, i) => {
    if (chPtr < chapters.length && chapters[chPtr].index === i) chapters[chPtr++].wordsBefore = running;
    running += b.text ? b.text.split(/\s+/).length : 0;
  });
  chapters.forEach((c, i) => {
    const endWords = i + 1 < chapters.length ? chapters[i + 1].wordsBefore : state.totalWords;
    c.minutes = Math.max(1, Math.round((endWords - c.wordsBefore) / 240));
  });
  state.chapters = chapters;
  state.entities = extractEntities(blocks);

  renderBookArticle();

  const saved = state.progress[item.id];
  const startPara = opts.jumpPara != null ? opts.jumpPara : (saved?.pos || 0);
  state.currentPara = clamp(startPara, 0, Math.max(0, blocks.length - 1));
  state.sessionStart = Date.now();
  state.sessionStartPara = state.currentPara;

  requestAnimationFrame(() => {
    if (state.prefs.mode === "paginated") {
      updatePaginationLayout();
      jumpToParagraph(state.currentPara, false);
    } else {
      jumpToParagraph(state.currentPara, false);
    }
    updateBookProgressUI();
  });
}

function renderBookArticle() {
  const item = state.activeItem;
  const art = $("#book-article");
  const hls = state.highlights[item.id] || [];
  const hlByPara = new Map();
  for (const h of hls) {
    if (!hlByPara.has(h.paraIdx)) hlByPara.set(h.paraIdx, []);
    hlByPara.get(h.paraIdx).push(h);
  }

  const formatPara = (text, idx) => {
    let html = state.prefs.bionic ? bionicText(text) : esc(text);
    const list = hlByPara.get(idx);
    if (list?.length && !state.prefs.bionic) {
      for (const h of list) {
        const needle = esc(h.quote);
        if (needle && html.includes(needle)) {
          html = html.replace(
            needle,
            `<mark class="folio-hl ${h.note ? "has-note" : ""}" data-color="${esc(h.color || "amber")}" data-hl-id="${esc(h.id)}">${needle}</mark>`
          );
        }
      }
    }
    return html;
  };

  art.innerHTML = `
    <div class="bk-header">
      <h1>${esc(item.title)}</h1>
      <p>${esc([item.author, `${state.totalWords.toLocaleString()} words`, `~${Math.max(1, Math.round(state.totalWords / 240))} min read`].filter(Boolean).join(" · "))}</p>
    </div>
    ${state.paragraphs.map((b, i) => {
      if (b.type === "hr") return `<hr class="scene-break" data-idx="${i}">`;
      if (b.type === "h2") return `<h2 data-idx="${i}">${esc(b.text)}</h2>`;
      if (b.type === "h3") return `<h3 data-idx="${i}">${esc(b.text)}</h3>`;
      return `<p data-idx="${i}">${formatPara(b.text, i)}</p>`;
    }).join("")}
  `;

  $$("mark.folio-hl", art).forEach((m) => {
    m.onclick = (e) => {
      e.stopPropagation();
      const hl = (state.highlights[item.id] || []).find((x) => x.id === m.dataset.hlId);
      if (hl) openNoteDialog(hl);
    };
  });
}

function jumpToParagraph(idx, flash = true) {
  const clamped = clamp(idx, 0, Math.max(0, state.paragraphs.length - 1));
  state.currentPara = clamped;
  const target = $(`[data-idx="${clamped}"]`, $("#book-article"));
  if (!target) return;

  if (state.prefs.mode === "paginated") {
    const scroller = $("#book-scroll");
    const step = scroller.clientWidth - 40;
    const artRect = $("#book-article").getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    const rawOffset = tRect.left - artRect.left;
    const page = clamp(Math.floor(Math.max(0, rawOffset) / Math.max(1, step)), 0, Math.max(0, state.totalPages - 1));
    state.currentPage = page;
    $("#book-article").style.transform = `translateX(-${page * step}px)`;
  } else {
    target.scrollIntoView({ behavior: flash ? "smooth" : "auto", block: "center" });
  }
  if (flash) {
    target.classList.remove("jump-flash");
    void target.offsetWidth;
    target.classList.add("jump-flash");
  }
  updateBookProgressUI();
}

function updatePaginationLayout() {
  const scroller = $("#book-scroll");
  const art = $("#book-article");
  if (!scroller || !art || state.prefs.mode !== "paginated") return;
  const availW = scroller.clientWidth - 112;
  const cols = availW > 1050 ? 2 : 1;
  const colW = cols === 2 ? Math.floor((availW - 72) / 2) : Math.min(availW, 740);
  art.style.columnWidth = `${Math.max(260, colW)}px`;
  art.style.transform = "translateX(0px)";
  requestAnimationFrame(() => {
    const step = scroller.clientWidth - 40;
    state.totalPages = Math.max(1, Math.ceil(art.scrollWidth / Math.max(1, step)));
    state.currentPage = clamp(state.currentPage, 0, state.totalPages - 1);
    art.style.transform = `translateX(-${state.currentPage * step}px)`;
    updateBookProgressUI();
  });
}

function stepBookPage(delta) {
  if (state.prefs.mode === "paginated") {
    const scroller = $("#book-scroll");
    const step = scroller.clientWidth - 40;
    state.currentPage = clamp(state.currentPage + delta, 0, Math.max(0, state.totalPages - 1));
    $("#book-article").style.transform = `translateX(-${state.currentPage * step}px)`;
    const approxPct = state.totalPages > 1 ? state.currentPage / (state.totalPages - 1) : 1;
    state.currentPara = Math.round(approxPct * Math.max(0, state.paragraphs.length - 1));
    updateBookProgressUI();
  } else {
    const scroller = $("#book-scroll");
    scroller.scrollBy({ top: delta * Math.round(scroller.clientHeight * 0.85), behavior: "smooth" });
  }
}

function currentChapterObj() {
  let active = null;
  for (const ch of state.chapters) {
    if (ch.index <= state.currentPara) active = ch;
    else break;
  }
  return active;
}

function updateBookProgressUI() {
  if (state.activeItem?.type !== "book") return;
  let pct = 0;
  if (state.prefs.mode === "paginated") {
    pct = state.totalPages > 1 ? (state.currentPage / (state.totalPages - 1)) * 100 : 100;
  } else {
    const sc = $("#book-scroll");
    const max = sc.scrollHeight - sc.clientHeight;
    pct = max > 0 ? (sc.scrollTop / max) * 100 : 100;
    // Track current visible paragraph
    const mid = sc.scrollTop + sc.clientHeight * 0.35;
    let best = 0;
    for (const el of $$("[data-idx]", $("#book-article"))) {
      if (el.offsetTop <= mid) best = Number(el.dataset.idx);
      else break;
    }
    state.currentPara = best;
  }
  pct = clamp(pct, 0, 100);
  const wordsLeft = Math.round(state.totalWords * (1 - pct / 100));
  const minsLeft = Math.max(0, Math.ceil(wordsLeft / 240));
  const ch = currentChapterObj();

  $("#r-progress-badge").textContent = `${Math.round(pct)}%`;
  $("#r-eta-badge").textContent = minsLeft > 0 ? `${minsLeft} min left` : "Finished";
  $("#reader-progress-fill").style.width = `${pct}%`;
  $("#r-scrubber").value = String(Math.round(pct));
  $("#r-foot-left").textContent = ch ? ch.title : state.activeItem.title;
  $("#r-foot-right").textContent = state.prefs.mode === "paginated"
    ? `${state.currentPage + 1} / ${state.totalPages}`
    : `${Math.round(pct)}%`;

  // Update chapter prev/next buttons
  const chIdx = state.chapters.findIndex((c) => c === ch);
  $("#r-prev-label").textContent = state.chapters.length ? "Prev ch." : "Top";
  $("#r-next-label").textContent = state.chapters.length ? "Next ch." : "End";
  $("#r-prev-unit").disabled = state.prefs.mode !== "paginated" && state.currentPara === 0;
  $("#r-next-unit").disabled = state.chapters.length > 0 && chIdx >= state.chapters.length - 1 && pct >= 99;

  debouncedPersistBook();
}

function persistBookProgress() {
  const it = state.activeItem;
  if (!it || it.type !== "book") return;
  const pct = Number($("#r-scrubber").value) || 0;
  const ch = currentChapterObj();
  state.progress[it.id] = {
    pos: state.currentPara,
    pct,
    updated: Date.now(),
    title: it.title,
    author: it.author,
    type: "book",
    label: ch ? ch.title : `${Math.round(pct)}%`,
  };
  saveProgress();
}
const debouncedPersistBook = debounce(persistBookProgress, 500);

function commitSessionStats() {
  if (!state.sessionStart) return;
  const secs = Math.max(0, Math.round((Date.now() - state.sessionStart) / 1000));
  const parasMoved = Math.max(0, state.currentPara - state.sessionStartPara);
  let words = 0;
  for (let i = state.sessionStartPara; i < state.currentPara && i < state.paragraphs.length; i++) {
    words += state.paragraphs[i].text ? state.paragraphs[i].text.split(/\s+/).length : 0;
  }
  state.stats.secondsRead = (state.stats.secondsRead || 0) + secs;
  if (parasMoved > 0) state.stats.wordsRead = (state.stats.wordsRead || 0) + words;
  state.sessionStart = Date.now();
  state.sessionStartPara = state.currentPara;
  saveStats();
}

// ==================== SELECTION & HIGHLIGHTS ====================
function checkTextSelection() {
  if (state.activeItem?.type !== "book") return;
  const sel = window.getSelection();
  const bar = $("#selection-toolbar");
  if (!sel || sel.isCollapsed || !sel.toString().trim()) {
    bar.hidden = true;
    state.pendingSelection = null;
    return;
  }
  const quote = sel.toString().trim();
  const range = sel.getRangeAt(0);
  const startEl = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
  const paraEl = startEl?.closest?.("[data-idx]");
  if (!paraEl || !$("#book-article").contains(paraEl)) {
    bar.hidden = true;
    return;
  }
  const rect = range.getBoundingClientRect();
  state.pendingSelection = { quote, paraIdx: Number(paraEl.dataset.idx) };
  bar.style.left = `${clamp(rect.left + rect.width / 2, 160, window.innerWidth - 160)}px`;
  bar.style.top = `${Math.max(70, rect.top - 10)}px`;
  bar.hidden = false;
}

function addHighlight(color, note = "") {
  if (!state.pendingSelection || !state.activeItem) return;
  const { quote, paraIdx } = state.pendingSelection;
  const id = state.activeItem.id;
  if (!state.highlights[id]) state.highlights[id] = [];
  const hl = { id: `hl-${Date.now()}`, paraIdx, quote, color, note, created: Date.now() };
  state.highlights[id].push(hl);
  saveHighlights();
  window.getSelection()?.removeAllRanges();
  $("#selection-toolbar").hidden = true;
  state.pendingSelection = null;
  renderBookArticle();
  if (state.drawerTab === "notes") renderDrawerBody();
  toast(note ? "Note saved" : "Passage highlighted");
}

function openNoteDialog(existing = null, fromSelection = false) {
  const dlg = $("#note-dialog");
  const quoteEl = $("#note-dialog-quote");
  const textEl = $("#note-dialog-text");
  let chosenColor = existing?.color || "amber";

  const quote = existing?.quote || state.pendingSelection?.quote || "";
  quoteEl.textContent = quote ? `“${quote}”` : "";
  quoteEl.hidden = !quote;
  textEl.value = existing?.note || "";
  $("#note-dialog-title").textContent = existing ? "Edit Marginalia" : (state.activeItem?.type === "manga" ? `Note on Page ${state.mgPage + 1}` : "Add Marginalia Note");

  $$("#note-color-row .swatch-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.color === chosenColor);
    b.onclick = () => {
      chosenColor = b.dataset.color;
      $$("#note-color-row .swatch-btn").forEach((x) => x.classList.toggle("active", x === b));
    };
  });

  dlg.showModal();
  textEl.focus();

  $("#note-save-btn").onclick = (e) => {
    e.preventDefault();
    const noteText = textEl.value.trim();
    if (existing) {
      existing.note = noteText;
      existing.color = chosenColor;
      saveHighlights();
      if (state.activeItem?.type === "book") renderBookArticle();
      if (state.drawerTab === "notes") renderDrawerBody();
      toast("Note updated");
    } else if (fromSelection && state.pendingSelection) {
      addHighlight(chosenColor, noteText);
    } else if (state.activeItem?.type === "manga") {
      const id = state.activeItem.id;
      if (!state.highlights[id]) state.highlights[id] = [];
      state.highlights[id].push({
        id: `mn-${Date.now()}`,
        paraIdx: state.mgPage,
        quote: `Page ${state.mgPage + 1}`,
        color: chosenColor,
        note: noteText,
        created: Date.now(),
      });
      saveHighlights();
      if (state.drawerTab === "notes") renderDrawerBody();
      toast("Page note saved");
    }
    dlg.close();
  };
}

// ==================== BOOKMARKS ====================
function addCurrentBookmark() {
  const it = state.activeItem;
  if (!it) return;
  if (!state.bookmarks[it.id]) state.bookmarks[it.id] = [];
  const pos = it.type === "manga" ? state.mgPage : state.currentPara;
  const exists = state.bookmarks[it.id].findIndex((b) => b.pos === pos);
  if (exists >= 0) {
    state.bookmarks[it.id].splice(exists, 1);
    saveBookmarks();
    if (state.filmstripOn) renderFilmstrip();
    if (state.drawerTab === "notes") renderDrawerBody();
    toast("Bookmark removed");
    return;
  }
  const preview = it.type === "manga"
    ? `Page ${pos + 1} of ${it.pages}`
    : (state.paragraphs[pos]?.text || "").slice(0, 110);
  state.bookmarks[it.id].push({
    id: `bm-${Date.now()}`,
    pos,
    label: it.type === "manga" ? `Page ${pos + 1}` : (currentChapterObj()?.title || `Paragraph ${pos + 1}`),
    preview,
    created: Date.now(),
  });
  saveBookmarks();
  if (state.filmstripOn) renderFilmstrip();
  if (state.drawerTab === "notes") renderDrawerBody();
  toast("Bookmarked");
}

// ==================== READING AIDS (RULER, AUTO-SCROLL, TTS) ====================
function toggleRuler() {
  state.rulerOn = !state.rulerOn;
  $("#focus-ruler").hidden = !state.rulerOn;
  $("#b-btn-ruler")?.classList.toggle("active", state.rulerOn);
}

function moveRuler(clientY) {
  if (!state.rulerOn) return;
  const top = clamp(clientY - 55, 0, window.innerHeight - 120);
  const topShade = $("#focus-ruler .ruler-top");
  if (topShade) topShade.style.height = `${top}px`;
}

function toggleAutoScroll() {
  if (state.autoScrollOn) { stopAutoScroll(); return; }
  if (state.prefs.mode === "paginated") {
    toast("Auto-scroll works in Continuous Scroll mode");
    return;
  }
  state.autoScrollOn = true;
  $("#b-btn-auto")?.classList.add("active");
  showLiveDock("scroll");
  let last = performance.now();
  const tick = (now) => {
    if (!state.autoScrollOn) return;
    const dt = (now - last) / 1000;
    last = now;
    const pxPerSec = (state.autoScrollWpm / 220) * 32;
    $("#book-scroll").scrollTop += pxPerSec * dt;
    state.autoScrollRaf = requestAnimationFrame(tick);
  };
  state.autoScrollRaf = requestAnimationFrame(tick);
}

function stopAutoScroll() {
  state.autoScrollOn = false;
  cancelAnimationFrame(state.autoScrollRaf);
  $("#b-btn-auto")?.classList.remove("active");
  if (!state.ttsOn && !state.mgAutoOn) $("#live-dock").hidden = true;
}

function toggleTts() {
  if (state.ttsOn) { stopTts(); return; }
  if (!("speechSynthesis" in window)) { toast("Speech synthesis is not available in this browser."); return; }
  state.ttsOn = true;
  state.ttsPara = state.currentPara;
  $("#b-btn-tts")?.classList.add("active");
  showLiveDock("tts");
  speakParagraph(state.ttsPara);
}

function speakParagraph(idx) {
  if (!state.ttsOn || idx >= state.paragraphs.length) { stopTts(); return; }
  const block = state.paragraphs[idx];
  if (!block || !block.text) { speakParagraph(idx + 1); return; }
  state.ttsPara = idx;
  $$(".tts-active").forEach((el) => el.classList.remove("tts-active"));
  const pEl = $(`[data-idx="${idx}"]`, $("#book-article"));
  if (pEl) {
    pEl.classList.add("tts-active");
    pEl.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(block.text);
  utt.rate = state.ttsRate;
  utt.onend = () => { if (state.ttsOn) speakParagraph(idx + 1); };
  utt.onerror = () => { if (state.ttsOn) stopTts(); };
  speechSynthesis.speak(utt);
}

function stopTts() {
  state.ttsOn = false;
  try { speechSynthesis.cancel(); } catch {}
  $$(".tts-active").forEach((el) => el.classList.remove("tts-active"));
  $("#b-btn-tts")?.classList.remove("active");
  if (!state.autoScrollOn && !state.mgAutoOn) $("#live-dock").hidden = true;
}

function showLiveDock(mode) {
  const dock = $("#live-dock");
  dock.hidden = false;
  if (mode === "scroll") {
    dock.innerHTML = `
      <span>Auto-scroll</span>
      <input type="range" id="dock-wpm" min="80" max="500" step="20" value="${state.autoScrollWpm}">
      <span class="mono-badge" id="dock-wpm-v">${state.autoScrollWpm} wpm</span>
      <button class="icon-btn" id="dock-stop" type="button" aria-label="Stop"><svg><use href="#i-close"/></svg></button>
    `;
    $("#dock-wpm").oninput = (e) => {
      state.autoScrollWpm = Number(e.target.value);
      $("#dock-wpm-v").textContent = `${state.autoScrollWpm} wpm`;
    };
    $("#dock-stop").onclick = stopAutoScroll;
  } else if (mode === "tts") {
    dock.innerHTML = `
      <span>Read aloud</span>
      <button class="icon-btn" id="dock-prev" type="button" aria-label="Previous paragraph"><svg><use href="#i-back"/></svg></button>
      <button class="icon-btn" id="dock-next" type="button" aria-label="Next paragraph"><svg><use href="#i-next"/></svg></button>
      <input type="range" id="dock-rate" min="0.7" max="2.0" step="0.1" value="${state.ttsRate}">
      <span class="mono-badge" id="dock-rate-v">${state.ttsRate.toFixed(1)}×</span>
      <button class="icon-btn" id="dock-stop" type="button" aria-label="Stop"><svg><use href="#i-close"/></svg></button>
    `;
    $("#dock-prev").onclick = () => speakParagraph(Math.max(0, state.ttsPara - 1));
    $("#dock-next").onclick = () => speakParagraph(Math.min(state.paragraphs.length - 1, state.ttsPara + 1));
    $("#dock-rate").oninput = (e) => {
      state.ttsRate = Number(e.target.value);
      $("#dock-rate-v").textContent = `${state.ttsRate.toFixed(1)}×`;
      if (state.ttsOn) speakParagraph(state.ttsPara);
    };
    $("#dock-stop").onclick = stopTts;
  }
}

// ==================== MANGA ENGINE ====================
function buildMangaTopControls() {
  $("#rt-controls").innerHTML = `
    <button class="icon-btn" id="m-btn-loupe" type="button" title="Magnifier loupe (M)" aria-label="Magnifier loupe"><svg><use href="#i-zoom"/></svg></button>
    <button class="icon-btn" id="m-btn-film" type="button" title="Thumbnail filmstrip (T)" aria-label="Filmstrip"><svg><use href="#i-grid"/></svg></button>
    <button class="icon-btn" id="m-btn-bm" type="button" title="Bookmark page (B)" aria-label="Bookmark page"><svg><use href="#i-bookmark"/></svg></button>
    <button class="icon-btn" id="m-btn-note" type="button" title="Add page note" aria-label="Add page note"><svg><use href="#i-note"/></svg></button>
    <button class="icon-btn" id="m-btn-auto" type="button" title="Auto-turn pages (A)" aria-label="Auto-turn"><svg><use href="#i-play"/></svg></button>
    <span class="rt-sep"></span>
    <button class="icon-btn" id="m-btn-zen" type="button" title="Zen mode (Z)" aria-label="Zen mode"><svg><use href="#i-zen"/></svg></button>
    <button class="icon-btn" id="m-btn-studio" type="button" title="Image &amp; Layout Studio (S)" aria-label="Studio"><svg><use href="#i-sliders"/></svg></button>
  `;
  $("#m-btn-loupe").onclick = toggleLoupe;
  $("#m-btn-film").onclick = toggleFilmstrip;
  $("#m-btn-bm").onclick = addCurrentBookmark;
  $("#m-btn-note").onclick = () => openNoteDialog(null, false);
  $("#m-btn-auto").onclick = toggleMangaAutoTurn;
  $("#m-btn-zen").onclick = toggleZen;
  $("#m-btn-studio").onclick = () => toggleDrawer("mg-studio");
}

function getSeriesChapters(item) {
  if (!item?.series) return [];
  return allKnownItems()
    .filter((x) => x.type === "manga" && x.series === item.series)
    .sort((a, b) => (a.volume || 0) - (b.volume || 0));
}

async function openManga(item, opts = {}) {
  const saved = state.progress[item.id];
  state.mgPage = opts.from != null ? opts.from : clamp(saved?.pos || 0, 0, Math.max(0, item.pages - 1));
  state.mgZoom = 1;
  renderMangaStage();
  renderFilmstrip();
}

function renderMangaStage() {
  const it = state.activeItem;
  if (!it || it.type !== "manga") return;
  const stage = $("#manga-stage");
  const pagesEl = $("#manga-pages");
  const p = state.prefs;

  stage.className = `manga-stage mode-${p.mgMode} dir-${p.mgDir} fit-${p.mgFit}`;
  pagesEl.classList.toggle("spread", p.mgMode === "spread");

  if (p.mgMode === "scroll") {
    pagesEl.innerHTML = it.urls.map((u, idx) => `<img class="manga-page-img" src="${esc(u)}" alt="Page ${idx + 1}" loading="lazy" data-pg="${idx}">`).join("");
    pagesEl.style.transform = state.mgZoom !== 1 ? `scale(${state.mgZoom})` : "";
  } else {
    const shown = [state.mgPage];
    if (p.mgMode === "spread") {
      const isCoverOffset = p.mgOffset && state.mgPage === 0;
      if (!isCoverOffset && state.mgPage + 1 < it.pages) shown.push(state.mgPage + 1);
    }
    pagesEl.innerHTML = shown.map((idx) => `<img class="manga-page-img" src="${esc(it.urls[idx])}" alt="Page ${idx + 1}" data-pg="${idx}">`).join("");
    pagesEl.style.transform = state.mgZoom !== 1 ? `scale(${state.mgZoom})` : "";
  }

  const pct = it.pages > 1 ? ((state.mgPage) / (it.pages - 1)) * 100 : 100;
  $("#r-progress-badge").textContent = `${state.mgPage + 1} / ${it.pages}`;
  $("#r-eta-badge").textContent = p.mgDir.toUpperCase();
  $("#reader-progress-fill").style.width = `${clamp(pct, 0, 100)}%`;
  $("#r-scrubber").max = String(Math.max(0, it.pages - 1));
  $("#r-scrubber").value = String(state.mgPage);
  $("#r-foot-left").textContent = it.series ? `${it.series} · Vol ${it.volume || 1}` : it.title;
  $("#r-foot-right").textContent = `${state.mgPage + 1} / ${it.pages}`;

  const chs = getSeriesChapters(it);
  const ci = chs.findIndex((c) => c.id === it.id);
  $("#r-prev-label").textContent = chs.length > 1 ? "Prev ch." : "Prev";
  $("#r-next-label").textContent = chs.length > 1 ? "Next ch." : "Next";
  $("#r-prev-unit").disabled = chs.length <= 1 || ci <= 0;
  $("#r-next-unit").disabled = chs.length <= 1 || ci >= chs.length - 1;

  $$(".film-thumb").forEach((t, i) => t.classList.toggle("active", i === state.mgPage));
  persistMangaProgress();
}

function stepMangaPage(delta) {
  const it = state.activeItem;
  if (!it || it.type !== "manga") return;
  const step = state.prefs.mgMode === "spread" && !(state.prefs.mgOffset && state.mgPage === 0) ? 2 : 1;
  const next = clamp(state.mgPage + delta * step, 0, Math.max(0, it.pages - 1));
  if (next === state.mgPage) {
    if (delta > 0) {
      const chs = getSeriesChapters(it);
      const ci = chs.findIndex((c) => c.id === it.id);
      if (ci >= 0 && chs[ci + 1]) toast("Press Next ch. below for the next chapter");
    }
    return;
  }
  state.mgPage = next;
  renderMangaStage();
}

function persistMangaProgress() {
  const it = state.activeItem;
  if (!it || it.type !== "manga") return;
  const pct = it.pages > 1 ? ((state.mgPage + 1) / it.pages) * 100 : 100;
  state.progress[it.id] = {
    pos: state.mgPage,
    pct: clamp(pct, 0, 100),
    updated: Date.now(),
    title: it.title,
    author: it.series,
    type: "manga",
    label: `Page ${state.mgPage + 1}/${it.pages}`,
  };
  saveProgress();
}

function renderFilmstrip() {
  const it = state.activeItem;
  const strip = $("#manga-filmstrip");
  if (!it || it.type !== "manga") { strip.hidden = true; return; }
  const bms = new Set((state.bookmarks[it.id] || []).map((b) => b.pos));
  strip.innerHTML = it.urls.map((u, i) => `
    <button class="film-thumb ${i === state.mgPage ? "active" : ""} ${bms.has(i) ? "bookmarked" : ""}" type="button" data-thumb="${i}" aria-label="Go to page ${i + 1}">
      <img src="${esc(u)}" alt="" loading="lazy">
      <span>${i + 1}</span>
    </button>
  `).join("");
  $$(".film-thumb", strip).forEach((b) => {
    b.onclick = () => {
      state.mgPage = Number(b.dataset.thumb);
      renderMangaStage();
    };
  });
}

function toggleFilmstrip() {
  state.filmstripOn = !state.filmstripOn;
  $("#manga-filmstrip").hidden = !state.filmstripOn;
  $("#m-btn-film")?.classList.toggle("active", state.filmstripOn);
  if (state.filmstripOn) renderFilmstrip();
}

function toggleLoupe() {
  state.loupeOn = !state.loupeOn;
  $("#manga-loupe").hidden = !state.loupeOn;
  $("#m-btn-loupe")?.classList.toggle("active", state.loupeOn);
  if (state.loupeOn) toast("Loupe active — hover over the page");
}

function updateLoupe(e) {
  if (!state.loupeOn) return;
  const loupe = $("#manga-loupe");
  const img = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".manga-page-img");
  if (!img) { loupe.hidden = true; return; }
  const r = img.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  loupe.hidden = false;
  loupe.style.left = `${e.clientX}px`;
  loupe.style.top = `${e.clientY}px`;
  loupe.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
  loupe.style.backgroundSize = `${r.width * 2.5}px ${r.height * 2.5}px`;
  loupe.style.backgroundPosition = `${x * 100}% ${y * 100}%`;
}

function toggleMangaAutoTurn() {
  if (state.mgAutoOn) { stopMangaAutoTurn(); return; }
  state.mgAutoOn = true;
  $("#m-btn-auto")?.classList.add("active");
  const dock = $("#live-dock");
  dock.hidden = false;
  dock.innerHTML = `
    <span>Auto-turn</span>
    <input type="range" id="mg-auto-sec" min="2" max="20" step="1" value="${state.mgAutoSec}">
    <span class="mono-badge" id="mg-auto-v">${state.mgAutoSec}s</span>
    <button class="icon-btn" id="dock-stop" type="button" aria-label="Stop"><svg><use href="#i-close"/></svg></button>
  `;
  const restart = () => {
    clearInterval(state.mgAutoTimer);
    state.mgAutoTimer = setInterval(() => stepMangaPage(1), state.mgAutoSec * 1000);
  };
  $("#mg-auto-sec").oninput = (e) => {
    state.mgAutoSec = Number(e.target.value);
    $("#mg-auto-v").textContent = `${state.mgAutoSec}s`;
    restart();
  };
  $("#dock-stop").onclick = stopMangaAutoTurn;
  restart();
}

function stopMangaAutoTurn() {
  state.mgAutoOn = false;
  clearInterval(state.mgAutoTimer);
  $("#m-btn-auto")?.classList.remove("active");
  if (!state.autoScrollOn && !state.ttsOn) $("#live-dock").hidden = true;
}

// ==================== UNIFIED INSPECTOR DRAWER ====================
function toggleDrawer(tab) {
  const drawer = $("#inspector-drawer");
  if (state.drawerTab === tab && !drawer.hidden) {
    state.drawerTab = null;
    drawer.hidden = true;
    return;
  }
  state.drawerTab = tab;
  drawer.hidden = false;
  renderDrawerTabs();
  renderDrawerBody();
}

function renderDrawerTabs() {
  const isBook = state.activeItem?.type === "book";
  const tabs = isBook
    ? [
        ["toc", "Contents"],
        ["notes", "Notes"],
        ["search", "Search"],
        ["xray", "X-Ray"],
        ["stats", "Stats"],
        ["lookup", "Dict"],
        ["studio", "Studio"],
      ]
    : [
        ["mg-studio", "Studio"],
        ["notes", "Notes"],
      ];
  $("#drawer-tabs").innerHTML = tabs.map(([id, label]) =>
    `<button class="dtab ${state.drawerTab === id ? "active" : ""}" type="button" data-dtab="${id}">${label}</button>`
  ).join("");
  $$("[data-dtab]", $("#drawer-tabs")).forEach((b) => {
    b.onclick = () => { state.drawerTab = b.dataset.dtab; renderDrawerTabs(); renderDrawerBody(); };
  });
}

function renderDrawerBody() {
  const body = $("#drawer-body");
  const tab = state.drawerTab;
  const it = state.activeItem;
  if (!it) return;

  if (tab === "toc") {
    if (!state.chapters.length) {
      body.innerHTML = `<div class="empty-state" style="padding:36px 16px"><h3>Single chapter</h3><p>No sub-chapter headings were detected in this text.</p></div>`;
      return;
    }
    const active = currentChapterObj();
    body.innerHTML = state.chapters.map((ch) => `
      <button class="list-item ${active === ch ? "active" : ""}" type="button" data-ch="${ch.index}">
        <div class="list-item-head"><span>${esc(ch.title)}</span><span class="list-item-meta">${ch.minutes}m</span></div>
      </button>
    `).join("");
    $$("[data-ch]", body).forEach((b) => {
      b.onclick = () => jumpToParagraph(Number(b.dataset.ch));
    });
  } else if (tab === "notes") {
    const hls = state.highlights[it.id] || [];
    const bms = state.bookmarks[it.id] || [];
    body.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <strong style="font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--ink-faint)">${hls.length} Notes · ${bms.length} Marks</strong>
        ${hls.length ? `<button class="pill-btn" type="button" id="dr-export-md" style="height:30px;font-size:12px"><svg><use href="#i-download"/></svg><span>Markdown</span></button>` : ""}
      </div>
      ${bms.length ? `<div class="studio-group"><h4>Bookmarks</h4>${bms.map((b) => `
        <div class="list-item">
          <div class="list-item-head">
            <button style="background:none;border:0;padding:0;text-align:left;font-weight:600;flex:1" data-bm-jump="${b.pos}">${esc(b.label)}</button>
            <button class="icon-btn" style="width:24px;height:24px" data-bm-del="${esc(b.id)}" aria-label="Delete bookmark"><svg style="width:13px;height:13px"><use href="#i-trash"/></svg></button>
          </div>
          <div class="list-item-sub">${esc(b.preview)}</div>
        </div>
      `).join("")}</div>` : ""}
      <div class="studio-group"><h4>Highlights &amp; Marginalia</h4>
      ${hls.length ? hls.map((h) => `
        <div class="list-item" style="border-left:3px solid var(--hl-${esc(h.color || "amber")}-solid)">
          <div class="list-item-sub" style="color:var(--ink);font-family:var(--bk-font)">“${esc(h.quote)}”</div>
          ${h.note ? `<div class="list-item-sub" style="margin-top:4px;background:var(--surface-2);padding:6px 8px;border-radius:6px">${esc(h.note)}</div>` : ""}
          <div style="display:flex;gap:8px;margin-top:6px">
            <button class="dtab" type="button" data-hl-jump="${h.paraIdx}">Jump</button>
            <button class="dtab" type="button" data-hl-edit="${esc(h.id)}">Edit</button>
            <button class="dtab" type="button" data-hl-del="${esc(h.id)}">Delete</button>
          </div>
        </div>
      `).join("") : `<p style="font-size:13px;color:var(--ink-soft)">Select text while reading to highlight passages or attach notes.</p>`}
      </div>
    `;
    $("#dr-export-md")?.addEventListener("click", () => exportHighlightsMarkdown(it.id));
    $$("[data-bm-jump]", body).forEach((b) => b.onclick = () => {
      if (it.type === "manga") { state.mgPage = Number(b.dataset.bmJump); renderMangaStage(); }
      else jumpToParagraph(Number(b.dataset.bmJump));
    });
    $$("[data-bm-del]", body).forEach((b) => b.onclick = () => {
      state.bookmarks[it.id] = (state.bookmarks[it.id] || []).filter((x) => x.id !== b.dataset.bmDel);
      saveBookmarks(); renderDrawerBody();
    });
    $$("[data-hl-jump]", body).forEach((b) => b.onclick = () => {
      if (it.type === "manga") { state.mgPage = Number(b.dataset.hlJump); renderMangaStage(); }
      else jumpToParagraph(Number(b.dataset.hlJump));
    });
    $$("[data-hl-edit]", body).forEach((b) => b.onclick = () => {
      const h = (state.highlights[it.id] || []).find((x) => x.id === b.dataset.hlEdit);
      if (h) openNoteDialog(h);
    });
    $$("[data-hl-del]", body).forEach((b) => b.onclick = () => {
      state.highlights[it.id] = (state.highlights[it.id] || []).filter((x) => x.id !== b.dataset.hlDel);
      saveHighlights(); if (it.type === "book") renderBookArticle(); renderDrawerBody();
    });
  } else if (tab === "search") {
    body.innerHTML = `
      <div class="search-box">
        <input id="inbook-q" type="search" placeholder="Search inside this book…" autocomplete="off">
        <button class="pill-btn primary" id="inbook-go" type="button">Find</button>
      </div>
      <div id="inbook-results"></div>
    `;
    const run = () => {
      const q = $("#inbook-q").value.trim().toLowerCase();
      const out = $("#inbook-results");
      if (q.length < 2) { out.innerHTML = ""; return; }
      const hits = [];
      state.paragraphs.forEach((b, idx) => {
        if (!b.text) return;
        const pos = b.text.toLowerCase().indexOf(q);
        if (pos >= 0) {
          const start = Math.max(0, pos - 40);
          const snippet = b.text.slice(start, pos + q.length + 70);
          hits.push({ idx, snippet });
        }
      });
      if (!hits.length) { out.innerHTML = `<p style="font-size:13px;color:var(--ink-soft)">No matches for “${esc(q)}”.</p>`; return; }
      out.innerHTML = `<p class="list-item-meta" style="margin:0 0 10px">${hits.length} paragraph${hits.length === 1 ? "" : "s"} found</p>` +
        hits.slice(0, 60).map((h) => `
          <button class="list-item" type="button" data-hit="${h.idx}">
            <div class="list-item-sub">…${esc(h.snippet).replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig"), (m) => `<mark class="search-hit">${m}</mark>`)}…</div>
            <div class="list-item-meta">Paragraph ${h.idx + 1}</div>
          </button>
        `).join("");
      $$("[data-hit]", out).forEach((b) => b.onclick = () => jumpToParagraph(Number(b.dataset.hit)));
    };
    $("#inbook-go").onclick = run;
    $("#inbook-q").oninput = debounce(run, 180);
    $("#inbook-q").focus();
  } else if (tab === "xray") {
    body.innerHTML = `
      <p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 14px">Automatically detected recurring people, places, and proper nouns in this text.</p>
      ${state.entities.length ? state.entities.map((e) => `
        <button class="list-item" type="button" data-ent="${e.firstIdx}">
          <div class="list-item-head"><span>${esc(e.name)}</span><span class="mono-badge">${e.count}×</span></div>
          <div class="list-item-sub">${esc(e.sample)}…</div>
        </button>
      `).join("") : `<p style="font-size:13px;color:var(--ink-soft)">Not enough recurring proper nouns detected in this short piece.</p>`}
    `;
    $$("[data-ent]", body).forEach((b) => b.onclick = () => jumpToParagraph(Number(b.dataset.ent)));
  } else if (tab === "stats") {
    const sessSecs = Math.max(1, Math.round((Date.now() - state.sessionStart) / 1000));
    const pct = Number($("#r-scrubber").value) || 0;
    const wordsRemaining = Math.round(state.totalWords * (1 - pct / 100));
    body.innerHTML = `
      <div class="stat-grid">
        <div class="stat-card"><strong>${state.totalWords.toLocaleString()}</strong><span>Total words</span></div>
        <div class="stat-card"><strong>${pct}%</strong><span>Completed</span></div>
        <div class="stat-card"><strong>${wordsRemaining.toLocaleString()}</strong><span>Words remaining</span></div>
        <div class="stat-card"><strong>${Math.max(1, Math.ceil(wordsRemaining / 240))}m</strong><span>Est. finish time</span></div>
        <div class="stat-card"><strong>${Math.floor(sessSecs / 60)}m ${sessSecs % 60}s</strong><span>This session</span></div>
        <div class="stat-card"><strong>${(state.highlights[it.id] || []).length}</strong><span>Highlights here</span></div>
      </div>
      <div class="studio-group">
        <h4>Lifetime Reading</h4>
        <div class="list-item">
          <div class="list-item-head"><span>Time spent reading</span><span class="mono-badge">${Math.round((state.stats.secondsRead || 0) / 60)} min</span></div>
        </div>
        <div class="list-item">
          <div class="list-item-head"><span>Words tracked</span><span class="mono-badge">${(state.stats.wordsRead || 0).toLocaleString()}</span></div>
        </div>
      </div>
    `;
  } else if (tab === "lookup") {
    body.innerHTML = `
      <div class="search-box">
        <input id="dict-q" type="search" placeholder="Look up a word…" value="${esc(state.lastLookupWord)}" autocomplete="off">
        <button class="pill-btn primary" id="dict-go" type="button">Define</button>
      </div>
      <div id="dict-out"><p style="font-size:13px;color:var(--ink-soft)">Type a word or select text and click the globe button.</p></div>
    `;
    const go = async () => {
      const w = $("#dict-q").value.trim().split(/\s+/)[0].replace(/[^A-Za-z'-]/g, "");
      if (!w) return;
      state.lastLookupWord = w;
      const out = $("#dict-out");
      out.innerHTML = `<p style="font-size:13px;color:var(--ink-soft)">Looking up “${esc(w)}”…</p>`;
      try {
        const dictUrl = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(w)}`;
        let data = null;
        try {
          const res = await fetch(dictUrl);
          if (res.ok) data = await res.json();
        } catch {}
        if (!data) {
          const px = await fetch(`/api/browse?url=${encodeURIComponent(dictUrl)}`);
          if (!px.ok) throw new Error("Dictionary lookup unavailable.");
          const wrapped = await px.json();
          if (wrapped.text) { try { data = JSON.parse(wrapped.text); } catch {} }
        }
        if (!Array.isArray(data) || !data[0]) throw new Error("No entry found.");
        const entry = data[0];
        out.innerHTML = `
          <div class="dict-card">
            <h4>${esc(entry.word)}</h4>
            ${entry.phonetic ? `<span class="dict-phonetic">${esc(entry.phonetic)}</span>` : ""}
            ${(entry.meanings || []).slice(0, 4).map((m) => `
              <div style="margin-top:8px">
                <strong style="font-size:11px;text-transform:uppercase;color:var(--ink-faint)">${esc(m.partOfSpeech)}</strong>
                ${(m.definitions || []).slice(0, 2).map((d) => `<p class="dict-def">${esc(d.definition)}</p>`).join("")}
              </div>
            `).join("")}
          </div>
        `;
      } catch (e) {
        out.innerHTML = `<p style="font-size:13px;color:var(--ink-soft)">${esc(e.message)}</p>`;
      }
    };
    $("#dict-go").onclick = go;
    if (state.lastLookupWord) go();
  } else if (tab === "studio") {
    const p = state.prefs;
    body.innerHTML = `
      <div class="studio-group"><h4>Theme Palette</h4><div class="theme-grid">${THEMES.map((t) =>
        `<button class="theme-chip ${p.theme === t.id ? "active" : ""}" data-set-theme="${t.id}" style="background:${t.bg};color:${t.fg}">${t.label}</button>`
      ).join("")}</div></div>

      <div class="studio-group"><h4>Reading Mode</h4><div class="seg">
        <button data-set-mode="scroll" class="${p.mode === "scroll" ? "active" : ""}">Continuous</button>
        <button data-set-mode="paginated" class="${p.mode === "paginated" ? "active" : ""}">Paginated</button>
      </div></div>

      <div class="studio-group"><h4>Typeface</h4>
        <select class="studio-select" id="st-font">${FONTS.map((f) => `<option value="${f.id}" ${p.font === f.id ? "selected" : ""}>${esc(f.label)}</option>`).join("")}</select>
      </div>

      <div class="studio-group"><h4>Font Size <span id="v-fs">${p.fontSize}px</span></h4><input class="studio-range" id="st-fs" type="range" min="14" max="32" step="1" value="${p.fontSize}"></div>
      <div class="studio-group"><h4>Line Height <span id="v-lh">${p.lineHeight}</span></h4><input class="studio-range" id="st-lh" type="range" min="1.3" max="2.3" step="0.05" value="${p.lineHeight}"></div>
      <div class="studio-group"><h4>Line Width <span id="v-mw">${p.measure}ch</span></h4><input class="studio-range" id="st-mw" type="range" min="42" max="88" step="2" value="${p.measure}"></div>
      <div class="studio-group"><h4>Paragraph Spacing <span id="v-pg">${p.paraGap}em</span></h4><input class="studio-range" id="st-pg" type="range" min="0.4" max="2.0" step="0.1" value="${p.paraGap}"></div>
      <div class="studio-group"><h4>Letter Spacing <span id="v-ls">${p.letterSpacing}em</span></h4><input class="studio-range" id="st-ls" type="range" min="-0.02" max="0.12" step="0.01" value="${p.letterSpacing}"></div>

      <div class="studio-group"><h4>Alignment</h4><div class="seg">
        <button data-set-align="left" class="${p.align === "left" ? "active" : ""}">Left</button>
        <button data-set-align="justify" class="${p.align === "justify" ? "active" : ""}">Justify</button>
      </div></div>

      <div class="studio-group"><h4>Typography Craft</h4>
        <label class="toggle-row"><span>Drop Caps</span><input type="checkbox" id="st-drop" ${p.dropcaps ? "checked" : ""}></label>
        <label class="toggle-row"><span>Hyphenation</span><input type="checkbox" id="st-hyph" ${p.hyphenate ? "checked" : ""}></label>
        <label class="toggle-row"><span>Bionic Focus Reading</span><input type="checkbox" id="st-bio" ${p.bionic ? "checked" : ""}></label>
      </div>

      <div class="studio-group"><h4>Warmth Filter <span id="v-wm">${p.warmth}%</span></h4><input class="studio-range" id="st-wm" type="range" min="0" max="80" step="5" value="${p.warmth}"></div>
      <div class="studio-group"><h4>Brightness <span id="v-br">${p.brightness}%</span></h4><input class="studio-range" id="st-br" type="range" min="50" max="115" step="5" value="${p.brightness}"></div>
    `;
    bindStudioControls(body);
  } else if (tab === "mg-studio") {
    const p = state.prefs;
    body.innerHTML = `
      <div class="studio-group"><h4>Theme</h4><div class="theme-grid">${THEMES.map((t) =>
        `<button class="theme-chip ${p.theme === t.id ? "active" : ""}" data-set-theme="${t.id}" style="background:${t.bg};color:${t.fg}">${t.label}</button>`
      ).join("")}</div></div>
      <div class="studio-group"><h4>Layout Mode</h4><div class="seg">
        <button data-mg-mode="single" class="${p.mgMode === "single" ? "active" : ""}">Single</button>
        <button data-mg-mode="spread" class="${p.mgMode === "spread" ? "active" : ""}">Spread</button>
        <button data-mg-mode="scroll" class="${p.mgMode === "scroll" ? "active" : ""}">Strip</button>
      </div></div>
      <div class="studio-group"><h4>Reading Direction</h4><div class="seg">
        <button data-mg-dir="rtl" class="${p.mgDir === "rtl" ? "active" : ""}">RTL (Manga)</button>
        <button data-mg-dir="ltr" class="${p.mgDir === "ltr" ? "active" : ""}">LTR (Comic)</button>
      </div></div>
      <div class="studio-group"><h4>Fit</h4><div class="seg">
        <button data-mg-fit="screen" class="${p.mgFit === "screen" ? "active" : ""}">Screen</button>
        <button data-mg-fit="height" class="${p.mgFit === "height" ? "active" : ""}">Height</button>
        <button data-mg-fit="width" class="${p.mgFit === "width" ? "active" : ""}">Width</button>
      </div></div>
      <div class="studio-group">
        <label class="toggle-row"><span>Offset Cover in Spread</span><input type="checkbox" id="mg-offset" ${p.mgOffset ? "checked" : ""}></label>
        <label class="toggle-row"><span>Invert Night Ink</span><input type="checkbox" id="mg-invert" ${p.mgInvert ? "checked" : ""}></label>
      </div>
      <div class="studio-group"><h4>Image Presets</h4><div class="seg">
        <button data-mg-preset="normal">Normal</button>
        <button data-mg-preset="eink">Crisp Ink</button>
        <button data-mg-preset="paper">Warm</button>
      </div></div>
      <div class="studio-group"><h4>Brightness <span id="v-mgb">${p.mgBri}%</span></h4><input class="studio-range" id="mg-bri" type="range" min="50" max="130" step="5" value="${p.mgBri}"></div>
      <div class="studio-group"><h4>Contrast <span id="v-mgc">${p.mgCon}%</span></h4><input class="studio-range" id="mg-con" type="range" min="70" max="170" step="5" value="${p.mgCon}"></div>
      <div class="studio-group"><h4>Saturation <span id="v-mgs">${p.mgSat}%</span></h4><input class="studio-range" id="mg-sat" type="range" min="0" max="180" step="10" value="${p.mgSat}"></div>
      <div class="studio-group"><h4>Strip Gap <span id="v-mgg">${p.mgGap}px</span></h4><input class="studio-range" id="mg-gap" type="range" min="0" max="48" step="2" value="${p.mgGap}"></div>
    `;
    bindMangaStudioControls(body);
  }
}

function bindStudioControls(body) {
  const p = state.prefs;
  $$("[data-set-theme]", body).forEach((b) => b.onclick = () => { p.theme = b.dataset.setTheme; savePrefs(); applyPrefs(); renderDrawerBody(); });
  $$("[data-set-mode]", body).forEach((b) => b.onclick = () => { p.mode = b.dataset.setMode; savePrefs(); applyPrefs(); renderDrawerBody(); });
  $$("[data-set-align]", body).forEach((b) => b.onclick = () => { p.align = b.dataset.setAlign; savePrefs(); applyPrefs(); renderDrawerBody(); });
  $("#st-font").onchange = (e) => { p.font = e.target.value; savePrefs(); applyPrefs(); };
  const bindRange = (id, key, labelId, suffix = "") => {
    $(id).oninput = (e) => {
      p[key] = Number(e.target.value);
      $(labelId).textContent = `${p[key]}${suffix}`;
      savePrefs();
      applyPrefs();
    };
  };
  bindRange("#st-fs", "fontSize", "#v-fs", "px");
  bindRange("#st-lh", "lineHeight", "#v-lh", "");
  bindRange("#st-mw", "measure", "#v-mw", "ch");
  bindRange("#st-pg", "paraGap", "#v-pg", "em");
  bindRange("#st-ls", "letterSpacing", "#v-ls", "em");
  bindRange("#st-wm", "warmth", "#v-wm", "%");
  bindRange("#st-br", "brightness", "#v-br", "%");
  $("#st-drop").onchange = (e) => { p.dropcaps = e.target.checked; savePrefs(); applyPrefs(); };
  $("#st-hyph").onchange = (e) => { p.hyphenate = e.target.checked; savePrefs(); applyPrefs(); };
  $("#st-bio").onchange = (e) => { p.bionic = e.target.checked; savePrefs(); renderBookArticle(); };
}

function bindMangaStudioControls(body) {
  const p = state.prefs;
  $$("[data-set-theme]", body).forEach((b) => b.onclick = () => { p.theme = b.dataset.setTheme; savePrefs(); applyPrefs(); renderDrawerBody(); });
  $$("[data-mg-mode]", body).forEach((b) => b.onclick = () => { p.mgMode = b.dataset.mgMode; savePrefs(); applyPrefs(); renderDrawerBody(); });
  $$("[data-mg-dir]", body).forEach((b) => b.onclick = () => { p.mgDir = b.dataset.mgDir; savePrefs(); applyPrefs(); renderDrawerBody(); });
  $$("[data-mg-fit]", body).forEach((b) => b.onclick = () => { p.mgFit = b.dataset.mgFit; savePrefs(); applyPrefs(); renderDrawerBody(); });
  $("#mg-offset").onchange = (e) => { p.mgOffset = e.target.checked; savePrefs(); applyPrefs(); };
  $("#mg-invert").onchange = (e) => { p.mgInvert = e.target.checked; savePrefs(); applyPrefs(); };
  $$("[data-mg-preset]", body).forEach((b) => b.onclick = () => {
    const k = b.dataset.mgPreset;
    if (k === "normal") { p.mgBri = 100; p.mgCon = 100; p.mgSat = 100; p.mgSepia = 0; p.mgInvert = false; }
    else if (k === "eink") { p.mgBri = 105; p.mgCon = 145; p.mgSat = 0; p.mgSepia = 0; p.mgInvert = false; }
    else if (k === "paper") { p.mgBri = 98; p.mgCon = 105; p.mgSat = 85; p.mgSepia = 35; p.mgInvert = false; }
    savePrefs(); applyPrefs(); renderDrawerBody();
  });
  const bindRange = (id, key, labelId, suffix = "") => {
    $(id).oninput = (e) => {
      p[key] = Number(e.target.value);
      $(labelId).textContent = `${p[key]}${suffix}`;
      savePrefs(); applyPrefs();
    };
  };
  bindRange("#mg-bri", "mgBri", "#v-mgb", "%");
  bindRange("#mg-con", "mgCon", "#v-mgc", "%");
  bindRange("#mg-sat", "mgSat", "#v-mgs", "%");
  bindRange("#mg-gap", "mgGap", "#v-mgg", "px");
}

function exportHighlightsMarkdown(onlyItemId) {
  const ids = onlyItemId ? [onlyItemId] : Object.keys(state.highlights);
  const lines = ["# Folio Highlights & Marginalia", ""];
  let count = 0;
  for (const id of ids) {
    const list = state.highlights[id] || [];
    if (!list.length) continue;
    const it = allKnownItems().find((x) => x.id === id);
    lines.push(`## ${it?.title || id}`, "");
    for (const h of list) {
      count++;
      lines.push(`> ${h.quote}`);
      if (h.note) lines.push("", `*Note:* ${h.note}`);
      lines.push("", `— *${h.color || "amber"}*`, "");
    }
  }
  if (!count) { toast("No highlights to export"); return; }
  const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = onlyItemId ? "folio-notes.md" : "folio-all-highlights.md";
  a.click();
  URL.revokeObjectURL(a.href);
  toast(`Exported ${count} highlight${count === 1 ? "" : "s"}`);
}

// ==================== GLOBAL EVENT WIRING ====================
function wire() {
  applyPrefs();
  renderShelf();
  fetchLocalLibrary();

  // Library controls
  $("#lib-theme-btn").onclick = cycleTheme;
  $("#lib-help-btn").onclick = () => $("#help-dialog").showModal();
  $("#help-close-btn").onclick = () => $("#help-dialog").close();

  // Light-dismiss for native dialogs
  $$("dialog.folio-dialog").forEach((dlg) => {
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) dlg.close();
    });
  });

  $("#open-local-btn").onclick = () => $("#local-file-input").click();
  $("#local-file-input").onchange = (e) => handleLocalFiles(e.target.files);

  $$(".filter-tabs .tab").forEach((tab) => {
    tab.onclick = () => {
      state.filter = tab.dataset.filter;
      $$(".filter-tabs .tab").forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      renderShelf();
    };
  });

  $("#lib-search").oninput = (e) => {
    state.searchQuery = e.target.value;
    renderShelf();
    searchGutenberg(state.searchQuery);
  };

  // Drag & drop files anywhere
  let dragDepth = 0;
  window.addEventListener("dragenter", (e) => {
    if (!e.dataTransfer?.types?.includes("Files")) return;
    dragDepth++;
    $("#drop-overlay").hidden = false;
  });
  window.addEventListener("dragover", (e) => {
    if (e.dataTransfer?.types?.includes("Files")) e.preventDefault();
  });
  window.addEventListener("dragleave", () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (!dragDepth) $("#drop-overlay").hidden = true;
  });
  window.addEventListener("drop", (e) => {
    e.preventDefault();
    dragDepth = 0;
    $("#drop-overlay").hidden = true;
    if (e.dataTransfer?.files?.length) handleLocalFiles(e.dataTransfer.files);
  });

  // Reader chrome
  $("#r-back-btn").onclick = closeReader;
  $("#zen-exit-btn").onclick = toggleZen;
  $("#drawer-close").onclick = () => { state.drawerTab = null; $("#inspector-drawer").hidden = true; };

  $("#book-scroll").addEventListener("scroll", () => {
    if (state.prefs.mode === "scroll") updateBookProgressUI();
  }, { passive: true });
  $("#book-prev-page").onclick = () => stepBookPage(-1);
  $("#book-next-page").onclick = () => stepBookPage(1);

  // Scrubber
  $("#r-scrubber").oninput = (e) => {
    const val = Number(e.target.value);
    if (state.activeItem?.type === "manga") {
      state.mgPage = clamp(val, 0, Math.max(0, state.activeItem.pages - 1));
      renderMangaStage();
    } else if (state.activeItem?.type === "book") {
      if (state.prefs.mode === "paginated") {
        state.currentPage = Math.round((val / 100) * Math.max(0, state.totalPages - 1));
        const step = $("#book-scroll").clientWidth - 40;
        $("#book-article").style.transform = `translateX(-${state.currentPage * step}px)`;
        updateBookProgressUI();
      } else {
        const sc = $("#book-scroll");
        sc.scrollTop = (val / 100) * Math.max(0, sc.scrollHeight - sc.clientHeight);
      }
    }
  };

  // Prev/Next chapter/volume
  $("#r-prev-unit").onclick = () => {
    if (state.activeItem?.type === "manga") {
      const chs = getSeriesChapters(state.activeItem);
      const ci = chs.findIndex((c) => c.id === state.activeItem.id);
      if (ci > 0) openItem(chs[ci - 1], { from: 0 });
    } else {
      const active = currentChapterObj();
      const ci = state.chapters.indexOf(active);
      if (ci > 0) jumpToParagraph(state.chapters[ci - 1].index);
      else jumpToParagraph(0);
    }
  };
  $("#r-next-unit").onclick = () => {
    if (state.activeItem?.type === "manga") {
      const chs = getSeriesChapters(state.activeItem);
      const ci = chs.findIndex((c) => c.id === state.activeItem.id);
      if (ci >= 0 && chs[ci + 1]) openItem(chs[ci + 1], { from: 0 });
    } else {
      const active = currentChapterObj();
      const ci = state.chapters.indexOf(active);
      if (ci >= 0 && state.chapters[ci + 1]) jumpToParagraph(state.chapters[ci + 1].index);
      else jumpToParagraph(state.paragraphs.length - 1);
    }
  };

  // Selection toolbar
  document.addEventListener("mouseup", () => setTimeout(checkTextSelection, 10));
  document.addEventListener("keyup", (e) => { if (e.shiftKey) checkTextSelection(); });
  $$("#selection-toolbar [data-hl]").forEach((b) => {
    b.onmousedown = (e) => e.preventDefault();
    b.onclick = () => addHighlight(b.dataset.hl);
  });
  $$("#selection-toolbar [data-sel]").forEach((b) => {
    b.onmousedown = (e) => e.preventDefault();
    b.onclick = () => {
      const act = b.dataset.sel;
      const sel = state.pendingSelection;
      if (!sel) return;
      if (act === "note") openNoteDialog(null, true);
      else if (act === "copy") {
        navigator.clipboard?.writeText(`“${sel.quote}” — ${state.activeItem?.title || ""}`);
        toast("Quote copied");
        $("#selection-toolbar").hidden = true;
      } else if (act === "lookup") {
        state.lastLookupWord = sel.quote.split(/\s+/)[0];
        $("#selection-toolbar").hidden = true;
        toggleDrawer("lookup");
      } else if (act === "speak") {
        try {
          speechSynthesis.cancel();
          speechSynthesis.speak(new SpeechSynthesisUtterance(sel.quote));
        } catch {}
        $("#selection-toolbar").hidden = true;
      }
    };
  });

  // Manga tap zones & loupe
  $("#manga-zone-left").onclick = () => stepMangaPage(state.prefs.mgDir === "rtl" ? 1 : -1);
  $("#manga-zone-right").onclick = () => stepMangaPage(state.prefs.mgDir === "rtl" ? -1 : 1);
  window.addEventListener("mousemove", (e) => {
    moveRuler(e.clientY);
    updateLoupe(e);
  });

  // Resize listener for pagination recalculation
  window.addEventListener("resize", debounce(() => {
    if (state.activeItem?.type === "book" && state.prefs.mode === "paginated") updatePaginationLayout();
  }, 150));

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea, select")) {
      if (e.key === "Escape") e.target.blur();
      return;
    }
    const inReader = !!state.activeItem;
    if (e.key === "?") { $("#help-dialog").showModal(); return; }
    if (e.key === "/") {
      e.preventDefault();
      if (inReader && state.activeItem.type === "book") toggleDrawer("search");
      else $("#lib-search").focus();
      return;
    }
    if (!inReader) return;

    if (e.key === "Escape") {
      if (!$("#inspector-drawer").hidden) { state.drawerTab = null; $("#inspector-drawer").hidden = true; }
      else if (state.zen) toggleZen();
      else closeReader();
      return;
    }
    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "k") {
      if (state.activeItem.type === "manga") stepMangaPage(state.prefs.mgDir === "rtl" ? 1 : -1);
      else stepBookPage(-1);
    } else if (e.key === "ArrowRight" || e.key.toLowerCase() === "j") {
      if (state.activeItem.type === "manga") stepMangaPage(state.prefs.mgDir === "rtl" ? -1 : 1);
      else stepBookPage(1);
    } else if (e.key === " ") {
      e.preventDefault();
      if (state.activeItem.type === "manga") stepMangaPage(e.shiftKey ? -1 : 1);
      else stepBookPage(e.shiftKey ? -1 : 1);
    } else if (e.key.toLowerCase() === "z") toggleZen();
    else if (e.key.toLowerCase() === "b") addCurrentBookmark();
    else if (e.key.toLowerCase() === "s") toggleDrawer(state.activeItem.type === "manga" ? "mg-studio" : "studio");
    else if (e.key.toLowerCase() === "t") {
      if (state.activeItem.type === "manga") toggleFilmstrip();
      else toggleDrawer("toc");
    } else if (e.key.toLowerCase() === "n") toggleDrawer("notes");
    else if (e.key.toLowerCase() === "x" && state.activeItem.type === "book") toggleDrawer("xray");
    else if (e.key.toLowerCase() === "d" && state.activeItem.type === "book") toggleRuler();
    else if (e.key.toLowerCase() === "r" && state.activeItem.type === "book") toggleTts();
    else if (e.key.toLowerCase() === "a") {
      if (state.activeItem.type === "manga") toggleMangaAutoTurn();
      else toggleAutoScroll();
    } else if (e.key.toLowerCase() === "m" && state.activeItem.type === "manga") toggleLoupe();
    else if (e.key.toLowerCase() === "f") {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    }
  });
}

wire();
