// Kitsune Browser — Arc-Inspired Tabbed Web & Power Workspace
import { API_CATEGORIES, API_DIRECTORY } from "./directory.js";
import { DEFAULT_FEEDS, sanitizeUrl, parseFeedXml, mountToolsView, playSoftChime } from "./extras.js";
import { buildCitations, extractTopTerms } from "./wave3.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const THEMES = [
  { id: "midnight", color: "#f2a057" },
  { id: "daylight", color: "#c86428" },
  { id: "obsidian", color: "#e5a365" },
  { id: "sakura", color: "#f48fb1" },
  { id: "forest", color: "#6ee7b7" },
];

const DEFAULT_SPACES = [
  { id: "general", name: "General", color: "#f2a057" },
  { id: "research", name: "Research", color: "#60a5fa" },
  { id: "creative", name: "Creative", color: "#f48fb1" },
  { id: "suite", name: "Suite", color: "#6ee7b7" },
];

const DEFAULT_SPEED_DIAL = [
  { title: "Folio Reader", url: "/reader/", icon: "📖", sub: "Books & Manga" },
  { title: "Kitsune Arcade", url: "/arcade/", icon: "🎮", sub: "Mini-Games" },
  { title: "Kitsune Studio", url: "/studio/", icon: "✍️", sub: "Writing Desk" },
  { title: "Soundscape", url: "/ambient/", icon: "🌧️", sub: "Ambient & Focus" },
  { title: "Economy", url: "/economy/", icon: "🪙", sub: "Koban Exchange" },
  { title: "320+ APIs Hub", url: "kitsune://apis", icon: "⚡", sub: "Open Data & Feeds" },
  { title: "Bookmarks", url: "kitsune://bookmarks", icon: "★", sub: "Saved & Reading List" },
  { title: "History", url: "kitsune://history", icon: "🕒", sub: "Activity & Search" },
  { title: "Main Kitsune", url: "/", icon: "🦊", sub: "Full App Suite" },
  { title: "Wikipedia", url: "https://en.m.wikipedia.org/wiki/Special:Random", icon: "🌐", sub: "Random Article" },
  { title: "Project Gutenberg", url: "https://www.gutenberg.org/", icon: "📚", sub: "Public Domain" },
];

const BANGS = {
  "!w": (q) => `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(q)}`,
  "!wk": (q) => `https://en.wiktionary.org/wiki/Special:Search?search=${encodeURIComponent(q)}`,
  "!commons": (q) => `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(q)}`,
  "!gh": (q) => `https://github.com/search?q=${encodeURIComponent(q)}`,
  "!gl": (q) => `https://gitlab.com/search?search=${encodeURIComponent(q)}`,
  "!arx": (q) => `https://arxiv.org/search/?query=${encodeURIComponent(q)}&searchtype=all`,
  "!bio": (q) => `https://www.biorxiv.org/search/${encodeURIComponent(q)}`,
  "!pm": (q) => `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(q)}`,
  "!epmc": (q) => `https://europepmc.org/search?query=${encodeURIComponent(q)}`,
  "!oa": (q) => `https://openalex.org/works?page=1&filter=default.search:${encodeURIComponent(q)}`,
  "!ss": (q) => `https://www.semanticscholar.org/search?q=${encodeURIComponent(q)}`,
  "!scholar": (q) => `https://scholar.google.com/scholar?q=${encodeURIComponent(q)}`,
  "!doi": (q) => `https://doi.org/${encodeURIComponent(q.replace(/^https?:\/\/doi\.org\//i, ""))}`,
  "!gut": (q) => `https://www.gutenberg.org/ebooks/search/?query=${encodeURIComponent(q)}`,
  "!ol": (q) => `https://openlibrary.org/search?q=${encodeURIComponent(q)}`,
  "!se": (q) => `https://standardebooks.org/ebooks?query=${encodeURIComponent(q)}`,
  "!ia": (q) => `https://archive.org/search?query=${encodeURIComponent(q)}`,
  "!wb": (q) => `https://web.archive.org/web/*/${encodeURIComponent(q)}`,
  "!yt": (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
  "!rd": (q) => `https://www.reddit.com/search/?q=${encodeURIComponent(q)}`,
  "!hn": (q) => `https://hn.algolia.com/?q=${encodeURIComponent(q)}`,
  "!lob": (q) => `https://lobste.rs/search?q=${encodeURIComponent(q)}&what=stories`,
  "!mdn": (q) => `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(q)}`,
  "!so": (q) => `https://stackoverflow.com/search?q=${encodeURIComponent(q)}`,
  "!npm": (q) => `https://www.npmjs.com/search?q=${encodeURIComponent(q)}`,
  "!py": (q) => `https://pypi.org/search/?q=${encodeURIComponent(q)}`,
  "!rs": (q) => `https://crates.io/search?q=${encodeURIComponent(q)}`,
  "!go": (q) => `https://pkg.go.dev/search?q=${encodeURIComponent(q)}`,
  "!hf": (q) => `https://huggingface.co/models?search=${encodeURIComponent(q)}`,
  "!caniuse": (q) => `https://caniuse.com/?search=${encodeURIComponent(q)}`,
  "!rfc": (q) => `https://www.rfc-editor.org/search/rfc_search_detail.php?title=${encodeURIComponent(q)}`,
  "!def": (q) => `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(q)}`,
  "!syn": (q) => `https://www.merriam-webster.com/thesaurus/${encodeURIComponent(q)}`,
  "!etym": (q) => `https://www.etymonline.com/search?q=${encodeURIComponent(q)}`,
  "!osm": (q) => `https://www.openstreetmap.org/search?query=${encodeURIComponent(q)}`,
  "!mal": (q) => `https://myanimelist.net/search/all?q=${encodeURIComponent(q)}`,
  "!al": (q) => `https://anilist.co/search/anime?search=${encodeURIComponent(q)}`,
  "!imdb": (q) => `https://www.imdb.com/find/?q=${encodeURIComponent(q)}`,
  "!mb": (q) => `https://musicbrainz.org/search?query=${encodeURIComponent(q)}&type=artist`,
  "!nasa": (q) => `https://images.nasa.gov/search?q=${encodeURIComponent(q)}`,
  "!bbc": (q) => `https://www.bbc.co.uk/search?q=${encodeURIComponent(q)}`,
  "!marg": (q) => `https://search.marginalia.nu/search?query=${encodeURIComponent(q)}`,
  "!sep": (q) => `https://plato.stanford.edu/search/searcher.py?query=${encodeURIComponent(q)}`,
  "!oeis": (q) => `https://oeis.org/search?q=${encodeURIComponent(q)}`,
  "!ddg": (q) => `https://duckduckgo.com/?q=${encodeURIComponent(q)}`,
  "!brave": (q) => `https://search.brave.com/search?q=${encodeURIComponent(q)}`,
  "!devdocs": (q) => `https://devdocs.io/#q=${encodeURIComponent(q)}`,
  "!cheat": (q) => `https://cheat.sh/${encodeURIComponent(q)}`,
  "!wbk": (q) => `https://en.wikibooks.org/wiki/Special:Search?search=${encodeURIComponent(q)}`,
  "!wsv": (q) => `https://en.wikiversity.org/wiki/Special:Search?search=${encodeURIComponent(q)}`,
  "!wsq": (q) => `https://en.wikiquote.org/wiki/Special:Search?search=${encodeURIComponent(q)}`,
  "!wsr": (q) => `https://en.wikisource.org/wiki/Special:Search?search=${encodeURIComponent(q)}`,
  "!wvy": (q) => `https://en.wikivoyage.org/wiki/Special:Search?search=${encodeURIComponent(q)}`,
  "!ocw": (q) => `https://ocw.mit.edu/search/?q=${encodeURIComponent(q)}`,
  "!fcc": (q) => `https://www.freecodecamp.org/news/search/?query=${encodeURIComponent(q)}`,
  "!arch": (q) => `https://wiki.archlinux.org/index.php?search=${encodeURIComponent(q)}`,
  "!nix": (q) => `https://search.nixos.org/packages?query=${encodeURIComponent(q)}`,
  "!crates": (q) => `https://crates.io/search?q=${encodeURIComponent(q)}`,
  "!api": (q) => `kitsune://apis?q=${encodeURIComponent(q)}`,
  "!k": (q) => `kitsune://search?q=${encodeURIComponent(q)}&tab=web`,
};

const store = {
  get(k, fb) { try { const v = localStorage.getItem(`kitsuneBrowser.${k}`); return v ? JSON.parse(v) : fb; } catch { return fb; } },
  set(k, v) { try { localStorage.setItem(`kitsuneBrowser.${k}`, JSON.stringify(v)); } catch {} },
};

const uid = (p = "id") => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
const mkTab = (url = "kitsune://newtab", title = "New Tab", spaceId = "general", mode = null) => ({
  id: uid("tab"),
  url,
  title,
  spaceId,
  pinned: false,
  mode: mode || state?.prefs?.defaultMode || "live",
  history: [url],
  idx: 0,
});

const savedSession = store.get("session", null);
const rawTabs = Array.isArray(savedSession?.tabs) && savedSession.tabs.length
  ? savedSession.tabs.filter((t) => t && typeof t.url === "string")
  : [];
const initialTabs = rawTabs.length
  ? rawTabs
  : [{ id: uid("tab"), url: "kitsune://newtab", title: "New Tab", spaceId: "general", pinned: false, mode: "live", history: ["kitsune://newtab"], idx: 0 }];

const state = {
  prefs: {
    theme: "midnight",
    defaultMode: "live",
    defaultSearchTab: "web",
    rmSize: 19,
    rmFont: "serif",
    rmPaper: "theme",
    rmLeadIdx: 1,
    rmWidthIdx: 1,
    zoom: 100,
    zen: false,
    stripTrackers: true,
    ...store.get("prefs", {}),
  },
  isLoading: false,
  trackersStripped: store.get("trackersStripped", 0),
  collections: store.get("collections", []),
  feeds: (() => {
    const saved = store.get("feeds", null);
    if (!Array.isArray(saved) || !saved.length) return DEFAULT_FEEDS;
    const urls = new Set(saved.map((f) => String(f.url || "").toLowerCase()));
    return [...saved, ...DEFAULT_FEEDS.filter((f) => !urls.has(f.url.toLowerCase()))];
  })(),
  feedItems: [],
  activeFeedId: "all",
  activeFeedCat: "All",
  feedStats: { ok: 0, total: 0 },
  todos: store.get("todos", []),
  pomoSessions: store.get("pomoSessions", 0),
  customBangs: store.get("customBangs", {}),
  spaces: store.get("spaces", DEFAULT_SPACES),
  activeSpaceId: savedSession?.activeSpaceId || "general",
  tabs: initialTabs.map((t) => ({ spaceId: "general", pinned: false, mode: "live", history: [t.url], idx: 0, ...t })),
  closedTabs: store.get("closedTabs", []),
  activeId: null,
  bookmarks: store.get("bookmarks", [
    { title: "Folio Reader", url: "/reader/", folder: "Suite" },
    { title: "Kitsune Arcade", url: "/arcade/", folder: "Suite" },
    { title: "Kitsune Economy", url: "/economy/", folder: "Suite" },
    { title: "320+ Open APIs Hub", url: "kitsune://apis", folder: "APIs" },
  ]),
  readingList: store.get("readingList", []),
  history: store.get("history", []),
  speedDial: store.get("speedDial", DEFAULT_SPEED_DIAL),
  customApis: store.get("customApis", []),
  notes: store.get("notes", ""),
  clips: store.get("clips", []),
  split: { open: false, url: "/studio/", mode: "live", widthPct: 48, ...store.get("split", {}) },
  lastArticle: null,
  lastJson: null,
  jsonView: "tree", // tree | raw
  jsonFilter: "",
  apiCat: "All",
  apiKind: "all",
  apiShowAll: false,
  bmView: "bookmarks",
  bmFolder: "All",
  rlFilter: "all",
  histFilter: "all",
  feedQuery: "",
  tabFilter: "",
  notesOpen: false,
  notesTab: "scratch",
};

if (!state.spaces.some((s) => s.id === state.activeSpaceId)) state.activeSpaceId = state.spaces[0]?.id || "general";
state.tabs.forEach((t) => { if (!state.spaces.some((s) => s.id === t.spaceId)) t.spaceId = state.activeSpaceId; });
state.activeId = state.tabs.some((t) => t.id === savedSession?.activeId && t.spaceId === state.activeSpaceId)
  ? savedSession.activeId
  : (state.tabs.find((t) => t.spaceId === state.activeSpaceId)?.id || state.tabs[0].id);

const savePrefs = () => store.set("prefs", state.prefs);
const saveTrackers = () => store.set("trackersStripped", state.trackersStripped);
const saveCollections = () => store.set("collections", state.collections);
const saveFeeds = () => store.set("feeds", state.feeds);
const saveTodos = () => store.set("todos", state.todos);
const savePomo = () => store.set("pomoSessions", state.pomoSessions);
const saveCustomBangs = () => store.set("customBangs", state.customBangs);
const saveSpaces = () => store.set("spaces", state.spaces);
const saveBookmarks = () => store.set("bookmarks", state.bookmarks);
const saveReadingList = () => store.set("readingList", state.readingList);
const saveHistory = () => store.set("history", state.history.slice(0, 250));
const saveSpeedDial = () => store.set("speedDial", state.speedDial);
const saveCustomApis = () => store.set("customApis", state.customApis);
const saveNotes = () => store.set("notes", state.notes);
const saveClips = () => store.set("clips", state.clips.slice(0, 120));
const saveSplit = () => store.set("split", state.split);
const saveClosed = () => store.set("closedTabs", state.closedTabs.slice(0, 20));
const saveSession = () => store.set("session", { tabs: state.tabs, activeId: state.activeId, activeSpaceId: state.activeSpaceId });

const allApis = () => [...state.customApis.map((a) => ({ ...a, custom: true })), ...API_DIRECTORY];

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg; el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, 2100);
}

function setLoading(on) {
  state.isLoading = !!on;
  $("#load-bar").hidden = !on;
  const activeEl = $(".tab-item.active");
  if (!activeEl) return;
  let dot = activeEl.querySelector(".tab-load-dot");
  if (on && !dot) {
    dot = document.createElement("span");
    dot.className = "tab-load-dot";
    dot.setAttribute("aria-hidden", "true");
    activeEl.insertBefore(dot, activeEl.querySelector(".tab-close"));
  } else if (!on && dot) {
    dot.remove();
  }
}

const MONO_PALETTE = ["#e06c4f", "#4c8bf5", "#9b6df3", "#2ea982", "#d97736", "#d45484", "#3b8ea5", "#6a8e4e"];
function domainColor(host) {
  let h = 0;
  for (let i = 0; i < host.length; i++) h = (h * 31 + host.charCodeAt(i)) >>> 0;
  return MONO_PALETTE[h % MONO_PALETTE.length];
}
function tabIconHtml(url) {
  if (isExternalUrl(url)) {
    try {
      const host = new URL(url).hostname.replace(/^www\./, "");
      const letter = (host[0] || "W").toUpperCase();
      return `<span class="tab-monogram" style="background:${domainColor(host)}" aria-hidden="true">${esc(letter)}</span>`;
    } catch {}
  }
  return `<span class="tab-glyph" aria-hidden="true">${tabGlyph(url)}</span>`;
}

function applyZoom() {
  const z = Math.min(140, Math.max(80, Number(state.prefs.zoom) || 100));
  state.prefs.zoom = z;
  const lbl = $("#st-zoom-val");
  if (lbl) lbl.textContent = `${z}%`;
  const scale = z / 100;
  const rm = $("#rm-article");
  if (rm) rm.style.fontSize = `${Math.round((state.prefs.rmSize || 19) * scale)}px`;
  ["#newtab-view", "#search-view", "#apis-view", "#bookmarks-view", "#history-view", "#feeds-view", "#settings-view"].forEach((s) => {
    const el = $(s);
    if (el) el.style.zoom = z === 100 ? "" : String(scale);
  });
}

function activeTab() {
  return state.tabs.find((t) => t.id === state.activeId) || state.tabs.find((t) => t.spaceId === state.activeSpaceId) || state.tabs[0];
}

function spaceTabs(spaceId = state.activeSpaceId) {
  return state.tabs.filter((t) => t.spaceId === spaceId);
}

function tabGlyph(url) {
  url = String(url || "");
  if (url === "kitsune://newtab") return "✦";
  if (url.startsWith("kitsune://search")) return "⌕";
  if (url.startsWith("kitsune://apis")) return "⚡";
  if (url === "kitsune://bookmarks") return "★";
  if (url === "kitsune://history") return "🕒";
  if (url === "kitsune://feeds") return "📡";
  if (url === "kitsune://tools") return "🛠";
  if (url === "kitsune://settings") return "⚙";
  if (url === "/reader/") return "📖";
  if (url === "/arcade/") return "🎮";
  if (url === "/studio/") return "✍️";
  if (url === "/ambient/") return "🌧";
  if (url === "/economy/") return "🪙";
  if (url === "/") return "🦊";
  if (/wikipedia\.org/i.test(url)) return "🅦";
  if (/github\.com/i.test(url)) return "⌘";
  if (/arxiv\.org/i.test(url)) return "α";
  if (/\.json(\?|$)/i.test(url) || /\/api\//i.test(url)) return "{}";
  return "◎";
}

function normalizeUrl(raw) {
  const s = String(raw || "").trim();
  if (!s) return "kitsune://newtab";
  if (s.startsWith("kitsune://") || s.startsWith("/")) return s;
  // Bang shortcuts (built-in + custom)
  const bangMatch = s.match(/^(![a-z0-9-]+)\s+(.+)$/i);
  if (bangMatch) {
    const key = bangMatch[1].toLowerCase();
    const query = bangMatch[2].trim();
    if (BANGS[key]) return BANGS[key](query);
    if (state.customBangs?.[key]) return state.customBangs[key].replace(/%s/g, encodeURIComponent(query));
  }
  if (/^https?:\/\//i.test(s)) {
    if (!state.prefs.stripTrackers) return s;
    const res = sanitizeUrl(s);
    if (res.stripped > 0) { state.trackersStripped += res.stripped; saveTrackers(); }
    return res.url;
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(s) && !s.includes(" ")) return `https://${s}`;
  return `kitsune://search?q=${encodeURIComponent(s)}&tab=${encodeURIComponent(state.prefs.defaultSearchTab || "web")}`;
}

function parseKitsuneUrl(url) {
  if (!url.startsWith("kitsune://")) return null;
  const qIdx = url.indexOf("?");
  const route = qIdx >= 0 ? url.slice(10, qIdx) : url.slice(10);
  const sp = new URLSearchParams(qIdx >= 0 ? url.slice(qIdx + 1) : "");
  return { route, params: sp };
}

function parseSearchUrl(url) {
  const p = parseKitsuneUrl(url);
  if (!p || p.route !== "search") return null;
  return { q: p.params.get("q") || "", tab: p.params.get("tab") || state.prefs.defaultSearchTab || "web" };
}

function friendlyTitle(url) {
  if (url === "kitsune://newtab") return "New Tab";
  if (url.startsWith("kitsune://apis")) return "320+ APIs Hub";
  if (url === "kitsune://bookmarks") return "Bookmarks & Reading";
  if (url === "kitsune://history") return "History";
  if (url === "kitsune://feeds") return "RSS Feeds";
  if (url === "kitsune://tools") return "Dev Workbench";
  if (url === "kitsune://settings") return "Settings";
  const sr = parseSearchUrl(url);
  if (sr) return sr.q ? `${sr.q} — Search` : "Kitsune Search";
  const sd = state.speedDial.find((d) => d.url === url);
  if (sd) return sd.title;
  try { return new URL(url, location.origin).hostname.replace(/^www\./, ""); }
  catch { return url; }
}

function isExternalUrl(url) {
  return /^https?:\/\//i.test(String(url || "")) && !String(url || "").startsWith(location.origin);
}

function recordHistory(url, title) {
  if (!url || url === "kitsune://newtab" || url === "kitsune://history" || url === "kitsune://settings") return;
  const now = Date.now();
  const prev = state.history.find((h) => h.url === url);
  const entry = {
    title: title || friendlyTitle(url),
    url,
    ts: now,
    time: new Date(now).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    visits: (prev?.visits || 0) + 1,
  };
  state.history = [entry, ...state.history.filter((h) => h.url !== url)].slice(0, 250);
  saveHistory();
}

function navigate(raw, pushHistory = true) {
  const url = normalizeUrl(raw);
  const tab = activeTab();
  if (pushHistory && tab.url !== url) {
    tab.history = (tab.history || []).slice(0, (tab.idx || 0) + 1);
    tab.history.push(url);
    tab.idx = tab.history.length - 1;
  }
  tab.url = url;
  tab.title = friendlyTitle(url);
  if (url.startsWith("kitsune://apis")) {
    const p = parseKitsuneUrl(url);
    const q = p?.params.get("q");
    if (q !== null && q !== undefined) $("#api-search").value = q;
  }
  recordHistory(url, tab.title);
  closeOmniboxDropdown();
  clearFindHighlights();
  $("#scroll-top-btn").hidden = true;
  renderAll();
}

function addTab(url = "kitsune://newtab", opts = {}) {
  const t = mkTab(url, friendlyTitle(url), opts.spaceId || state.activeSpaceId, opts.mode || null);
  if (typeof opts.afterIndex === "number") state.tabs.splice(opts.afterIndex + 1, 0, t);
  else state.tabs.push(t);
  state.activeSpaceId = t.spaceId;
  state.activeId = t.id;
  renderAll();
  return t;
}

function closeTab(id) {
  const tab = state.tabs.find((t) => t.id === id);
  if (!tab) return;
  const inSpace = spaceTabs(tab.spaceId);
  if (inSpace.length === 1) {
    if (tab.url === "kitsune://newtab") return;
    tab.url = "kitsune://newtab";
    tab.title = "New Tab";
    tab.history = ["kitsune://newtab"];
    tab.idx = 0;
    renderAll();
    return;
  }
  state.closedTabs.unshift({ ...tab });
  saveClosed();
  const idx = state.tabs.findIndex((t) => t.id === id);
  if (idx < 0) return;
  state.tabs.splice(idx, 1);
  if (state.activeId === id) {
    const rem = spaceTabs(state.activeSpaceId);
    state.activeId = rem[Math.max(0, rem.length - 1)].id;
  }
  renderAll();
}

function reopenClosedTab() {
  const last = state.closedTabs.shift();
  if (!last) { toast("No recently closed tabs"); return; }
  saveClosed();
  const t = { ...last, id: uid("tab"), spaceId: state.activeSpaceId };
  state.tabs.push(t);
  state.activeId = t.id;
  renderAll();
  toast(`Reopened ${t.title}`);
}

function switchSpace(spaceId) {
  if (!state.spaces.some((s) => s.id === spaceId)) return;
  state.activeSpaceId = spaceId;
  if (state.tabFilter) {
    state.tabFilter = "";
    const tf = $("#tab-filter-input");
    if (tf) { tf.value = ""; tf.hidden = true; }
  }
  const st = spaceTabs(spaceId);
  if (!st.length) {
    const t = mkTab("kitsune://newtab", "New Tab", spaceId);
    state.tabs.push(t);
    state.activeId = t.id;
  } else {
    state.activeId = st[0].id;
  }
  renderAll();
}

function togglePinTab(id) {
  const t = state.tabs.find((x) => x.id === id);
  if (!t) return;
  t.pinned = !t.pinned;
  renderAll();
  toast(t.pinned ? `Pinned ${t.title}` : `Unpinned ${t.title}`);
}

function toggleReadLater(url, title = null, excerpt = "") {
  if (!url || url.startsWith("kitsune://newtab")) return;
  const i = state.readingList.findIndex((r) => r.url === url);
  if (i >= 0) {
    state.readingList.splice(i, 1);
    saveReadingList();
    toast("Removed from Reading List");
  } else {
    state.readingList.unshift({
      url,
      title: title || friendlyTitle(url),
      excerpt: excerpt.slice(0, 320),
      read: false,
      added: Date.now(),
    });
    saveReadingList();
    toast("Saved to Reading List");
  }
  renderAll();
}

function openSplitWith(url, mode = "live") {
  state.split.open = true;
  if (url) state.split.url = normalizeUrl(url);
  if (mode) state.split.mode = mode;
  saveSplit();
  renderSplitPane();
}

function renderSplitPane() {
  const pane = $("#split-pane");
  const resizer = $("#split-resizer");
  const btn = $("#split-btn");
  pane.hidden = !state.split.open;
  resizer.hidden = !state.split.open;
  btn.classList.toggle("active", state.split.open);
  if (!state.split.open) return;

  pane.style.width = `${Math.min(72, Math.max(24, state.split.widthPct || 48))}%`;
  $("#split-url-input").value = state.split.url;
  $("#split-mode-sel").value = state.split.mode || "live";
  const isExt = isExternalUrl(state.split.url);
  const target = isExt && state.split.mode === "live"
    ? `/api/browse/live?url=${encodeURIComponent(state.split.url)}`
    : (state.split.url.startsWith("kitsune://") ? "/browser/" : state.split.url);
  const frame = $("#split-frame");
  if (frame.dataset.loadedUrl !== target) {
    frame.dataset.loadedUrl = target;
    frame.src = target;
  }
}

function renderAll() {
  document.documentElement.dataset.theme = state.prefs.theme;
  $("#br-shell").classList.toggle("zen-mode", !!state.prefs.zen);
  const tab = activeTab();
  const isNew = tab.url === "kitsune://newtab";
  const sr = parseSearchUrl(tab.url);
  const isSearch = !!sr;
  const isApis = tab.url.startsWith("kitsune://apis");
  const isBmPage = tab.url === "kitsune://bookmarks";
  const isHistPage = tab.url === "kitsune://history";
  const isFeedsPage = tab.url === "kitsune://feeds";
  const isToolsPage = tab.url === "kitsune://tools";
  const isSetPage = tab.url === "kitsune://settings";
  const isExt = isExternalUrl(tab.url);
  const showReader = isExt && tab.mode === "reader";

  // Address bar & controls
  $("#top-url-input").value = isNew ? "" : (isSearch ? sr.q : tab.url);
  $("#url-proto").textContent = tabGlyph(tab.url);
  const badge = $("#url-mode-badge");
  if (isNew) { badge.textContent = "Start"; badge.className = "url-mode-badge"; }
  else if (isSearch) { badge.textContent = "Search"; badge.className = "url-mode-badge"; }
  else if (showReader) { badge.textContent = "Reader"; badge.className = "url-mode-badge mode-reader"; }
  else if (isExt && (tab.mode || "live") === "live") { badge.textContent = "Proxy"; badge.className = "url-mode-badge mode-proxy"; }
  else if (isExt) { badge.textContent = "Direct"; badge.className = "url-mode-badge mode-direct"; }
  else { badge.textContent = "Internal"; badge.className = "url-mode-badge"; }

  const isBmNow = state.bookmarks.some((b) => b.url === tab.url);
  const topBm = $("#top-bm-btn");
  topBm.hidden = isNew;
  topBm.classList.toggle("starred", isBmNow);
  topBm.title = isBmNow ? "Remove bookmark (Ctrl+D)" : "Bookmark current tab (Ctrl+D)";
  $("#copy-url-btn").hidden = isNew;

  // Back / Forward disabled state & tooltips
  const hist = tab.history || [tab.url];
  const canBack = (tab.idx || 0) > 0;
  const canFwd = (tab.idx || 0) < hist.length - 1;
  $("#nav-back").disabled = !canBack;
  $("#nav-fwd").disabled = !canFwd;
  $("#nav-back").title = canBack ? `Back to ${friendlyTitle(hist[tab.idx - 1])} (Alt+Left)` : "Back (Alt+Left)";
  $("#nav-fwd").title = canFwd ? `Forward to ${friendlyTitle(hist[tab.idx + 1])} (Alt+Right)` : "Forward (Alt+Right)";

  $("#ext-tools").hidden = !isExt;
  $("#mode-live-btn").classList.toggle("active", (tab.mode || "live") === "live");
  $("#mode-reader-btn").classList.toggle("active", tab.mode === "reader");
  $("#mode-direct-btn").classList.toggle("active", tab.mode === "direct");
  const inRl = state.readingList.some((r) => r.url === tab.url);
  $("#read-later-btn").textContent = inRl ? "✓ Saved" : "＋ Read";
  $("#read-later-btn").classList.toggle("active", inRl);
  $("#open-ext-btn").onclick = () => window.open(tab.url, "_blank", "noopener");

  // Active highlight on pinned sidebar launcher tiles
  $$("#pinned-grid .pin-tile").forEach((tile) => {
    const dest = tile.dataset.nav || "";
    const match = dest === "/" ? tab.url === "/" : tab.url.startsWith(dest);
    tile.classList.toggle("active", match);
  });

  // Unread reading list badge
  const unread = state.readingList.filter((r) => !r.read).length;
  const rlBadge = $("#rl-badge");
  rlBadge.hidden = unread === 0;
  rlBadge.textContent = unread;

  // Slim Bottom Status Bar
  const curSpace = state.spaces.find((s) => s.id === state.activeSpaceId);
  $("#st-space-dot").style.background = curSpace?.color || "#f2a057";
  $("#st-space-name").textContent = curSpace?.name || "General";
  $("#st-url").textContent = tab.url;
  $("#st-shield").textContent = `🛡 ${state.trackersStripped}`;
  $("#st-rm-pct").hidden = !showReader;
  applyZoom();

  // Reader paper tint, font, width & line-spacing sync
  const rmView = $("#reader-mode-view");
  const paper = state.prefs.rmPaper || "theme";
  if (paper === "theme") rmView.removeAttribute("data-paper");
  else rmView.setAttribute("data-paper", paper);
  const paperLabels = { theme: "Paper", sepia: "Sepia", paper: "Light", ink: "Ink" };
  $("#rm-paper").textContent = paperLabels[paper] || "Paper";
  const rmWidths = [620, 760, 960];
  const rmLeads = [1.55, 1.78, 2.08];
  const rmLeadNames = ["Compact", "Comfort", "Airy"];
  const rmArt = $("#rm-article");
  if (rmArt) {
    rmArt.style.fontFamily = state.prefs.rmFont === "sans" ? "var(--font-ui)" : "var(--font-serif)";
    rmArt.style.maxWidth = `${rmWidths[(state.prefs.rmWidthIdx ?? 1) % rmWidths.length]}px`;
    rmArt.style.lineHeight = String(rmLeads[(state.prefs.rmLeadIdx ?? 1) % rmLeads.length]);
  }
  $("#rm-font").textContent = state.prefs.rmFont === "sans" ? "Sans" : "Serif";
  $("#rm-lead").textContent = rmLeadNames[(state.prefs.rmLeadIdx ?? 1) % rmLeadNames.length];
  $("#rm-bm").textContent = isBmNow ? "★" : "☆";
  $("#rm-bm").classList.toggle("active", isBmNow);

  // Mobile scrim sync
  const sbClosed = $("#br-shell").classList.contains("sb-closed") || !!state.prefs.zen;
  $("#sb-scrim").hidden = sbClosed || window.innerWidth > 820;

  // Spaces Bar
  $("#spaces-bar").innerHTML = state.spaces.map((s) => {
    const ct = spaceTabs(s.id).length;
    return `<button class="space-pill ${s.id === state.activeSpaceId ? "active" : ""}" data-space-id="${esc(s.id)}" type="button" role="tab" aria-selected="${s.id === state.activeSpaceId}" title="Click to switch · Double-click to rename · Right-click to delete">
      <span class="space-dot" style="background:${esc(s.color)}"></span>
      <span>${esc(s.name)}</span>
      <span class="space-ct">${ct}</span>
    </button>`;
  }).join("");
  $$("[data-space-id]").forEach((b) => {
    b.onclick = () => switchSpace(b.dataset.spaceId);
    b.ondragover = (e) => { if (!dragTabId) return; e.preventDefault(); b.classList.add("drop-target"); };
    b.ondragleave = () => b.classList.remove("drop-target");
    b.ondrop = (e) => {
      e.preventDefault();
      b.classList.remove("drop-target");
      if (!dragTabId) return;
      const t = state.tabs.find((x) => x.id === dragTabId);
      const sp = state.spaces.find((s) => s.id === b.dataset.spaceId);
      if (t && sp && t.spaceId !== sp.id) {
        t.spaceId = sp.id;
        toast(`Moved “${t.title}” to ${sp.name}`);
        if (state.activeId === t.id) switchSpace(sp.id);
        else renderAll();
      }
      dragTabId = null;
    };
    b.ondblclick = (e) => {
      e.preventDefault();
      const sp = state.spaces.find((s) => s.id === b.dataset.spaceId);
      if (!sp) return;
      openFormDialog("Edit Space", [
        { name: "name", label: "Space Name", value: sp.name, required: true },
        { name: "color", label: "Color", type: "select", value: sp.color, options: [
          { value: "#f2a057", label: "Amber" }, { value: "#60a5fa", label: "Sky" },
          { value: "#f48fb1", label: "Sakura" }, { value: "#6ee7b7", label: "Mint" },
          { value: "#c084fc", label: "Violet" }, { value: "#f87171", label: "Coral" },
        ] },
      ], ({ name, color }) => {
        sp.name = name.trim() || sp.name;
        sp.color = color || sp.color;
        saveSpaces(); renderAll(); toast(`Updated space: ${sp.name}`);
      });
    };
    b.oncontextmenu = (e) => {
      e.preventDefault();
      const id = b.dataset.spaceId;
      const sp = state.spaces.find((s) => s.id === id);
      if (!sp) return;
      const r = b.getBoundingClientRect();
      const menuItems = [
        { label: `New Tab in ${sp.name}`, run: () => addTab("kitsune://newtab", { spaceId: id }) },
        { label: "Rename / Change Color", run: () => b.ondblclick(e) },
        { label: "Copy Space Tabs as Markdown", run: () => {
          const md = spaceTabs(id).map((t) => `- [${t.title}](${t.url})`).join("\n");
          navigator.clipboard?.writeText(md).then(() => toast(`Copied ${spaceTabs(id).length} tab links`), () => toast("Couldn't copy."));
        } },
        { label: "Save Space as Collection", run: () => { switchSpace(id); saveCurrentSpaceAsCollection(); } },
      ];
      if (state.spaces.length > 1) {
        menuItems.push({ sep: true });
        menuItems.push({ label: `Delete Space “${sp.name}”`, danger: true, run: () => {
          const fallback = state.spaces.find((s) => s.id !== id).id;
          state.tabs.forEach((t) => { if (t.spaceId === id) t.spaceId = fallback; });
          state.spaces = state.spaces.filter((s) => s.id !== id);
          if (state.activeSpaceId === id) state.activeSpaceId = fallback;
          saveSpaces(); renderAll(); toast(`Deleted space “${sp.name}”`);
        } });
      }
      showGenericCtxMenu(menuItems, r.left, r.bottom + 4);
    };
  });

  // Tabs (pinned + unpinned in active space)
  const filterLow = state.tabFilter.trim().toLowerCase();
  const sTabs = spaceTabs(state.activeSpaceId).filter((t) => !filterLow || t.title.toLowerCase().includes(filterLow) || t.url.toLowerCase().includes(filterLow));
  const pinned = sTabs.filter((t) => t.pinned);
  const regular = sTabs.filter((t) => !t.pinned);
  $("#tab-count-label").textContent = `Tabs (${spaceTabs(state.activeSpaceId).length})`;

  const renderTabItem = (t) => `
    <div class="tab-item ${t.id === state.activeId ? "active" : ""} ${t.pinned ? "pinned" : ""}" data-tab-id="${esc(t.id)}" draggable="true" role="tab" aria-selected="${t.id === state.activeId}" title="${esc(t.title)} — ${esc(t.url)}">
      ${tabIconHtml(t.url)}
      <span class="tab-title">${esc(t.title)}</span>
      ${state.isLoading && t.id === state.activeId ? `<span class="tab-load-dot" aria-hidden="true"></span>` : ""}
      ${isExternalUrl(t.url) && t.mode === "reader" ? `<span class="tab-mode-tag">RM</span>` : ""}
      <button class="tab-close" data-close-id="${esc(t.id)}" data-close-pinned="${t.pinned ? "1" : ""}" type="button" aria-label="${t.pinned ? "Unpin tab" : "Close tab"}" title="${t.pinned ? "Unpin tab" : "Close tab"}">${t.pinned ? "📌" : "×"}</button>
    </div>`;

  $("#pinned-tabs-list").innerHTML = pinned.map(renderTabItem).join("");
  $("#tab-list").innerHTML = regular.length
    ? regular.map(renderTabItem).join("")
    : (filterLow && !pinned.length ? `<div style="padding:10px 8px;font-size:11.5px;color:var(--ink-faint);text-align:center">No matching tabs</div>` : "");
  wireTabInteractions();
  const activeTabEl = $(".tab-item.active");
  if (activeTabEl) activeTabEl.scrollIntoView({ block: "nearest" });

  // Sidebar Bookmarks (compact top 12)
  const isBm = isBmNow;
  $("#bm-toggle-btn").textContent = isBm ? "★" : "☆";
  $("#bm-list").innerHTML = state.bookmarks.slice(0, 12).map((b, i) => `
    <div class="bm-item" data-nav="${esc(b.url)}" role="button" tabindex="0">
      <span class="tab-glyph">${tabGlyph(b.url)}</span>
      <span class="tab-title">${esc(b.title)}</span>
      <button class="bm-del" data-bm-del="${i}" type="button" title="Remove bookmark" aria-label="Remove bookmark">×</button>
    </div>`).join("");
  $$("#bm-list [data-nav]").forEach((b) => {
    b.onclick = (e) => {
      if (e.target.closest("[data-bm-del]")) return;
      navigate(b.dataset.nav);
    };
    b.onauxclick = (e) => {
      if (e.button === 1 && !e.target.closest("[data-bm-del]")) { e.preventDefault(); addTab(b.dataset.nav); }
    };
    b.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); navigate(b.dataset.nav); }
    };
  });
  $$("[data-bm-del]").forEach((b) => b.onclick = (e) => {
    e.stopPropagation();
    state.bookmarks.splice(Number(b.dataset.bmDel), 1);
    saveBookmarks(); renderAll();
  });

  saveSession();
  renderSplitPane();

  // Primary Viewport visibility
  $("#newtab-view").hidden = !isNew;
  $("#search-view").hidden = !isSearch;
  $("#apis-view").hidden = !isApis;
  $("#bookmarks-view").hidden = !isBmPage;
  $("#history-view").hidden = !isHistPage;
  $("#feeds-view").hidden = !isFeedsPage;
  $("#tools-view").hidden = !isToolsPage;
  $("#settings-view").hidden = !isSetPage;
  $("#reader-mode-view").hidden = !showReader;
  $("#frame-wrap").hidden = isNew || isSearch || isApis || isBmPage || isHistPage || isFeedsPage || isToolsPage || isSetPage || showReader;

  if (isSearch) renderSearchView(sr.q, sr.tab);
  else if (isApis) renderApisView();
  else if (isBmPage) renderBookmarksPage();
  else if (isHistPage) renderHistoryPage();
  else if (isFeedsPage) renderFeedsPage();
  else if (isToolsPage) { if (!$("#tools-view").dataset.mounted) { mountToolsView($("#tools-view"), toast); $("#tools-view").dataset.mounted = "1"; } }
  else if (isSetPage) renderSettingsPage();
  else if (showReader) renderReaderMode(tab.url);
  else if (!isNew) {
    const frame = $("#br-frame");
    const targetSrc = isExt && (tab.mode || "live") === "live"
      ? `/api/browse/live?url=${encodeURIComponent(tab.url)}`
      : tab.url;
    if (frame.dataset.loadedUrl !== targetSrc) {
      setLoading(true);
      frame.dataset.loadedUrl = targetSrc;
      frame.src = targetSrc;
    }
    $("#frame-note").hidden = !(isExt && tab.mode === "direct");
  } else {
    renderNewTab();
  }
}

let dragTabId = null;
function wireTabInteractions() {
  $$(".tab-item").forEach((el) => {
    const id = el.dataset.tabId;
    el.onclick = (e) => {
      if (e.target.closest("[data-close-id]")) return;
      state.activeId = id;
      $("#scroll-top-btn").hidden = true;
      renderAll();
    };
    el.ondblclick = (e) => {
      if (e.target.closest("[data-close-id]")) return;
      togglePinTab(id);
    };
    el.onauxclick = (e) => { if (e.button === 1) { e.preventDefault(); closeTab(id); } };
    el.oncontextmenu = (e) => { e.preventDefault(); showTabContextMenu(id, e.clientX, e.clientY); };
    el.ondragstart = (e) => { dragTabId = id; e.dataTransfer.effectAllowed = "move"; };
    el.ondragover = (e) => { e.preventDefault(); if (dragTabId !== id) el.classList.add("drag-over"); };
    el.ondragleave = () => el.classList.remove("drag-over");
    el.ondrop = (e) => {
      e.preventDefault();
      el.classList.remove("drag-over");
      if (!dragTabId || dragTabId === id) return;
      const fromIdx = state.tabs.findIndex((t) => t.id === dragTabId);
      const toIdx = state.tabs.findIndex((t) => t.id === id);
      if (fromIdx < 0 || toIdx < 0) return;
      const [moved] = state.tabs.splice(fromIdx, 1);
      moved.pinned = state.tabs.find((t) => t.id === id)?.pinned ?? moved.pinned;
      state.tabs.splice(toIdx, 0, moved);
      dragTabId = null;
      renderAll();
    };
  });
  $$("[data-close-id]").forEach((b) => b.onclick = (e) => {
    e.stopPropagation();
    if (b.dataset.closePinned === "1") togglePinTab(b.dataset.closeId);
    else closeTab(b.dataset.closeId);
  });
}

function showGenericCtxMenu(items, x, y) {
  const menu = $("#tab-ctx-menu");
  menu.innerHTML = items.map((a, i) => a.sep
    ? `<div class="ctx-sep"></div>`
    : `<button class="ctx-item ${a.danger ? "danger" : ""}" data-ctx="${i}" type="button">${esc(a.label)}</button>`).join("");
  menu.style.left = `${Math.min(x, window.innerWidth - 220)}px`;
  menu.style.top = `${Math.min(y, window.innerHeight - Math.min(340, items.length * 36 + 20))}px`;
  menu.hidden = false;
  $$("[data-ctx]", menu).forEach((b) => b.onclick = () => {
    menu.hidden = true;
    items[Number(b.dataset.ctx)].run();
  });
}

function showTabContextMenu(tabId, x, y) {
  const t = state.tabs.find((z) => z.id === tabId);
  if (!t) return;
  const idx = state.tabs.findIndex((z) => z.id === tabId);
  showGenericCtxMenu([
    { label: t.pinned ? "Unpin Tab" : "Pin Tab", run: () => togglePinTab(t.id) },
    { label: "New Tab to Right", run: () => addTab("kitsune://newtab", { afterIndex: idx, spaceId: t.spaceId }) },
    { label: "Duplicate Tab", run: () => addTab(t.url, { afterIndex: idx, spaceId: t.spaceId, mode: t.mode }) },
    { label: "Open in Split View", run: () => openSplitWith(t.url, t.mode === "direct" ? "direct" : "live") },
    ...state.spaces.filter((s) => s.id !== t.spaceId).map((s) => ({ label: `Move to Space: ${s.name}`, run: () => { t.spaceId = s.id; toast(`Moved to ${s.name}`); renderAll(); } })),
    { sep: true },
    { label: "Reload Tab", run: () => { state.activeId = t.id; $("#br-frame").dataset.loadedUrl = ""; renderAll(); } },
    { label: "Copy URL", run: () => navigator.clipboard?.writeText(t.url).then(() => toast("Copied tab URL"), () => toast("Couldn't copy.")) },
    { sep: true },
    { label: "Close Other Tabs in Space", run: () => { state.tabs = state.tabs.filter((z) => z.spaceId !== t.spaceId || z.id === t.id || z.pinned); state.activeId = t.id; renderAll(); } },
    { label: "Close Tab", danger: true, run: () => closeTab(t.id) },
  ], x, y);
}

function sortSpaceTabsByDomain() {
  const spId = state.activeSpaceId;
  const pinned = state.tabs.filter((t) => t.spaceId === spId && t.pinned);
  const regular = state.tabs.filter((t) => t.spaceId === spId && !t.pinned);
  const others = state.tabs.filter((t) => t.spaceId !== spId);
  const key = (t) => { try { return new URL(t.url, location.origin).hostname.replace(/^www\./, "") + t.title; } catch { return t.title; } };
  regular.sort((a, b) => key(a).localeCompare(key(b)));
  state.tabs = [...others, ...pinned, ...regular];
  renderAll();
  toast("Sorted tabs by domain");
}

function dedupeSpaceTabs() {
  const spId = state.activeSpaceId;
  const seen = new Set();
  let removed = 0;
  state.tabs = state.tabs.filter((t) => {
    if (t.spaceId !== spId || t.pinned || t.url === "kitsune://newtab") return true;
    if (seen.has(t.url)) { removed++; return false; }
    seen.add(t.url);
    return true;
  });
  if (!state.tabs.some((t) => t.id === state.activeId)) state.activeId = spaceTabs(spId)[0]?.id || state.tabs[0]?.id;
  renderAll();
  toast(removed ? `Closed ${removed} duplicate tab${removed === 1 ? "" : "s"}` : "No duplicate tabs found");
}

// ---------- Interactive JSON Tree Builder ----------
function renderJsonNode(val, key = null, depth = 0) {
  const kHtml = key !== null ? `<span class="jk">"${esc(key)}"</span>: ` : "";
  if (val === null) return `<div>${kHtml}<span class="jnull">null</span></div>`;
  if (typeof val === "string") return `<div>${kHtml}<span class="js">"${esc(val.length > 260 ? val.slice(0, 260) + "…" : val)}"</span></div>`;
  if (typeof val === "number") return `<div>${kHtml}<span class="jn">${val}</span></div>`;
  if (typeof val === "boolean") return `<div>${kHtml}<span class="jb">${val}</span></div>`;
  if (Array.isArray(val)) {
    const open = depth < 2 && val.length <= 20 ? "open" : "";
    if (!val.length) return `<div>${kHtml}[]</div>`;
    return `<details ${open}><summary>${kHtml}[${val.length} items]</summary>${val.slice(0, 80).map((item, i) => renderJsonNode(item, i, depth + 1)).join("")}${val.length > 80 ? `<div class="jnull">… +${val.length - 80} more items (switch to Raw or Download .json)</div>` : ""}</details>`;
  }
  const keys = Object.keys(val);
  const open = depth < 2 ? "open" : "";
  if (!keys.length) return `<div>${kHtml}{}</div>`;
  return `<details ${open}><summary>${kHtml}{${keys.length} keys}</summary>${keys.slice(0, 100).map((k) => renderJsonNode(val[k], k, depth + 1)).join("")}${keys.length > 100 ? `<div class="jnull">… +${keys.length - 100} more keys</div>` : ""}</details>`;
}

function paintJsonInspector() {
  const art = $("#rm-article");
  const j = state.lastJson;
  if (!j) return;
  const f = (state.jsonFilter || "").trim().toLowerCase();
  let viewHtml = "";
  if (state.jsonView === "raw") {
    const lines = f ? j.pretty.split("\n").filter((l) => l.toLowerCase().includes(f)).join("\n") : j.pretty;
    viewHtml = `<pre>${esc(lines.slice(0, 100000))}</pre>`;
  } else {
    let data = j.parsed;
    if (f && Array.isArray(data)) data = data.filter((item) => JSON.stringify(item).toLowerCase().includes(f));
    else if (f && data && typeof data === "object") {
      const hit = {};
      for (const [k, v] of Object.entries(data)) {
        if (k.toLowerCase().includes(f) || JSON.stringify(v).toLowerCase().includes(f)) hit[k] = v;
      }
      data = hit;
    }
    viewHtml = `<div class="json-tree">${renderJsonNode(data)}</div>`;
  }
  const kb = (j.pretty.length / 1024).toFixed(1);
  art.innerHTML = `
    <div class="rm-meta">JSON Inspector · ${esc(j.url)} · ${kb} KB · ${Array.isArray(j.parsed) ? `Array(${j.parsed.length})` : `${Object.keys(j.parsed || {}).length} root keys`}</div>
    <div class="json-bar">
      <input id="json-filter-in" type="search" placeholder="Filter keys or values…" value="${esc(state.jsonFilter)}">
      ${state.jsonView === "tree" ? `<button class="api-btn" id="jv-expand" type="button">Expand All</button><button class="api-btn" id="jv-collapse" type="button">Collapse All</button>` : ""}
      <div class="mode-seg">
        <button class="seg-btn ${state.jsonView === "tree" ? "active" : ""}" id="jv-tree" type="button">Tree</button>
        <button class="seg-btn ${state.jsonView === "raw" ? "active" : ""}" id="jv-raw" type="button">Raw</button>
      </div>
    </div>
    ${viewHtml}`;
  $("#jv-tree").onclick = () => { state.jsonView = "tree"; paintJsonInspector(); };
  $("#jv-raw").onclick = () => { state.jsonView = "raw"; paintJsonInspector(); };
  if ($("#jv-expand")) $("#jv-expand").onclick = () => $$("details", art).forEach((d) => { d.open = true; });
  if ($("#jv-collapse")) $("#jv-collapse").onclick = () => $$("details", art).forEach((d) => { d.open = false; });
  const fin = $("#json-filter-in");
  fin.oninput = () => { state.jsonFilter = fin.value; const pos = fin.selectionStart; paintJsonInspector(); const nf = $("#json-filter-in"); nf.focus(); nf.setSelectionRange(pos, pos); };
}

let rmSeq = 0;
async function renderReaderMode(url) {
  const art = $("#rm-article");
  const seq = ++rmSeq;
  state.lastJson = null;
  $("#reader-mode-view").scrollTop = 0;
  $("#rm-progress-fill").style.width = "0%";
  $("#rm-pct-pill").hidden = true;
  $("#rm-outline").hidden = true;
  setLoading(true);
  art.innerHTML = `<div class="rm-meta">Kitsune Reader Mode</div><p>Extracting clean article from ${esc(url)}…</p>`;
  try {
    const res = await fetch(`/api/browse?url=${encodeURIComponent(url)}`);
    if (!res.ok) throw new Error(`Proxy answered ${res.status}`);
    const page = await res.json();
    if (seq !== rmSeq) return;
    setLoading(false);

    if (page.kind === "json" || (page.text && /^\s*[\[{]/.test(page.text))) {
      try {
        const parsed = JSON.parse(page.text);
        const pretty = JSON.stringify(parsed, null, 2);
        state.lastJson = { parsed, pretty, url: page.url || url };
        state.lastArticle = { title: friendlyTitle(url), url: page.url || url, plain: pretty, words: 0, host: "", isJson: true };
        state.jsonFilter = "";
        art.classList.remove("is-article");
        paintJsonInspector();
        return;
      } catch {}
    }
    if (page.kind === "text") {
      const bodyText = (page.text || "").slice(0, 80000);
      state.lastArticle = { title: friendlyTitle(url), url: page.url || url, plain: bodyText, words: bodyText.split(/\s+/).length, host: "" };
      art.classList.remove("is-article");
      art.innerHTML = `<div class="rm-meta">TEXT Response · ${esc(page.url || url)}</div><pre>${esc(bodyText)}</pre>`;
      return;
    }

    const doc = new DOMParser().parseFromString(page.html || "", "text/html");
    const baseHref = page.url || url;
    const title = doc.querySelector("h1, title")?.textContent?.trim() || friendlyTitle(url);
    doc.querySelectorAll("script, style, nav, header, footer, aside, form, noscript, iframe, svg").forEach((n) => n.remove());
    const root = doc.querySelector("article, main, [role='main']") || doc.body;
    const blocks = [];
    let words = 0;
    const seen = new Set();
    const resolveAbs = (raw) => { try { const u = new URL(raw, baseHref); return /^https?:$/i.test(u.protocol) ? u.href : ""; } catch { return ""; } };
    const cleanInline = (el) => {
      const txt = el.textContent.trim();
      return esc(txt);
    };
    root.querySelectorAll("h1, h2, h3, p, blockquote, pre, ul, ol, table, img").forEach((el) => {
      if (el.closest("ul, ol, table, blockquote, pre") && !["UL", "OL", "TABLE", "BLOCKQUOTE", "PRE"].includes(el.tagName)) return;
      if (seen.has(el)) return;
      seen.add(el);
      if (el.tagName === "IMG") {
        const src = resolveAbs(el.getAttribute("src") || el.getAttribute("data-src") || "");
        if (src && !/pixel|tracking|spacer|1x1|avatar/i.test(src)) {
          blocks.push(`<img src="${esc(src)}" alt="${esc(el.getAttribute("alt") || "")}" loading="lazy" referrerpolicy="no-referrer">`);
        }
        return;
      }
      if (el.tagName === "UL" || el.tagName === "OL") {
        const items = [...el.querySelectorAll(":scope > li")].map((li) => li.textContent.trim()).filter(Boolean);
        if (items.length) {
          words += items.join(" ").split(/\s+/).length;
          const tag = el.tagName.toLowerCase();
          blocks.push(`<${tag}>${items.slice(0, 60).map((t) => `<li>${esc(t)}</li>`).join("")}</${tag}>`);
        }
        return;
      }
      if (el.tagName === "TABLE") {
        const rows = [...el.querySelectorAll("tr")].slice(0, 25);
        if (rows.length) {
          const rHtml = rows.map((tr) => `<tr>${[...tr.querySelectorAll("th, td")].slice(0, 10).map((c) => {
            const t = c.tagName.toLowerCase();
            return `<${t}>${esc(c.textContent.trim())}</${t}>`;
          }).join("")}</tr>`).join("");
          blocks.push(`<table>${rHtml}</table>`);
        }
        return;
      }
      if (el.tagName === "H1" && el.textContent.trim() === title) return;
      const txt = el.textContent.trim();
      if (!txt || txt.length < 3) return;
      words += txt.split(/\s+/).length;
      if (el.tagName === "H2") blocks.push(`<h2>${cleanInline(el)}</h2>`);
      else if (el.tagName === "H3") blocks.push(`<h3>${cleanInline(el)}</h3>`);
      else if (el.tagName === "BLOCKQUOTE") blocks.push(`<blockquote>${cleanInline(el)}</blockquote>`);
      else if (el.tagName === "PRE") blocks.push(`<pre>${esc(txt)}</pre>`);
      else blocks.push(`<p>${cleanInline(el)}</p>`);
    });
    const host = (() => { try { return new URL(baseHref).hostname.replace(/^www\./, ""); } catch { return ""; } })();
    const mins = Math.max(1, Math.round(words / 240));
    const plain = root.textContent.replace(/\n{3,}/g, "\n\n").trim();
    state.lastArticle = { title, url: baseHref, plain, words, mins, host };
    art.style.fontFamily = state.prefs.rmFont === "sans" ? "var(--font-ui)" : "var(--font-serif)";
    applyZoom();
    art.classList.toggle("is-article", words >= 40 && blocks.length >= 2);
    art.innerHTML = `<div class="rm-meta">${esc(host)} · ${words.toLocaleString()} words · ~${mins} min read</div><h1>${esc(title)}</h1>${blocks.slice(0, 320).join("") || "<p>No readable article text found. Try <strong>Proxy</strong> or <strong>Direct</strong> mode.</p>"}`;
    $("#st-rm-pct").textContent = `~${mins} min left`;
  } catch (e) {
    if (seq !== rmSeq) return;
    setLoading(false);
    art.innerHTML = `<div class="rm-meta">Reader Mode unavailable</div><p>${esc(e.message)}. Try switching to <strong>Proxy</strong> or <strong>Direct</strong>.</p>`;
  }
}

function highlightQuery(text, query) {
  const safe = esc(text || "");
  const terms = [...new Set(String(query || "").trim().split(/\s+/).filter((t) => t.length >= 2).slice(0, 6))];
  if (!terms.length) return safe;
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return safe.replace(new RegExp(`(${escaped.join("|")})`, "gi"), `<mark class="sr-hi">$1</mark>`);
}

let searchSeq = 0;
async function renderSearchView(query, tabName = "web") {
  $("#sr-input").value = query;
  $$(".sr-tab", $("#sr-tabs")).forEach((b) => b.classList.toggle("active", b.dataset.srTab === tabName));
  const bangRow = $("#sr-bang-row");
  if (bangRow) {
    if (query.trim()) {
      const quick = [
        { k: "!w", lbl: "Wikipedia" }, { k: "!gh", lbl: "GitHub" },
        { k: "!arx", lbl: "arXiv" }, { k: "!pm", lbl: "PubMed" },
        { k: "!oa", lbl: "OpenAlex" }, { k: "!gut", lbl: "Gutenberg" },
        { k: "!ia", lbl: "Archive.org" }, { k: "!hn", lbl: "HN" },
        { k: "!yt", lbl: "YouTube" }, { k: "!rd", lbl: "Reddit" },
      ];
      bangRow.innerHTML = `<span class="sr-bang-lbl">Try on:</span>` + quick.map((x) => `<button class="sr-bang-btn" type="button" data-sr-bang="${x.k}">${x.lbl}</button>`).join("");
      $$("[data-sr-bang]", bangRow).forEach((b) => b.onclick = () => navigate(`${b.dataset.srBang} ${query}`));
    } else bangRow.innerHTML = "";
  }
  const body = $("#sr-body");
  const meta = $("#sr-meta");
  if (!query.trim()) {
    meta.textContent = "";
    body.innerHTML = `<div class="sr-empty">Type anything above to search with <strong>Kitsune Search</strong> or use bangs like <code>!w</code>, <code>!gh</code>, <code>!arx</code>, <code>!api</code>.</div>`;
    return;
  }
  const seq = ++searchSeq;
  setLoading(true);
  meta.textContent = "Searching Kitsune Engine…";
  body.innerHTML = `<div class="sr-empty">Fetching results for “${esc(query)}”…</div>`;
  try {
    const res = await fetch(`/api/search?q=${encodeURIComponent(query)}&tab=${encodeURIComponent(tabName)}`);
    if (!res.ok) throw new Error(`Search answered ${res.status}`);
    const data = await res.json();
    if (seq !== searchSeq) return;
    setLoading(false);

    meta.textContent = `${data.total || 0} result${data.total === 1 ? "" : "s"} · ${data.tookMs || 0} ms · Kitsune Search`;
    let html = "";
    if (data.didYouMean) html += `<div class="sr-didyoumean">Did you mean <button type="button" data-sr-q="${esc(data.didYouMean)}">${esc(data.didYouMean)}</button>?</div>`;
    if (data.dictionary?.meanings?.length) {
      html += `<div class="sr-dict">
        <div class="sr-answer-k">Dictionary</div>
        <h3>${esc(data.dictionary.word)} ${data.dictionary.phonetic ? `<span style="font-family:var(--font-mono);font-size:13px;color:var(--ink-faint)">${esc(data.dictionary.phonetic)}</span>` : ""}</h3>
        ${data.dictionary.meanings.slice(0, 2).map((m) => `<p style="margin:6px 0;font-size:13.5px"><strong style="color:var(--ink)">${esc(m.partOfSpeech || "")}:</strong> ${esc(m.defs?.[0]?.text || "")}</p>`).join("")}
      </div>`;
    }
    if (data.answer?.extract) {
      html += `<div class="sr-answer">
        <div class="sr-answer-k">${esc(data.answer.source || "Instant Answer")}</div>
        <h3>${esc(data.answer.title)}</h3>
        <p>${esc(data.answer.extract)}</p>
        ${data.answer.url ? `<button class="sr-ext" type="button" data-sr-open="${esc(data.answer.url)}">Read source ›</button>` : ""}
      </div>`;
    }

    const items = data.results || [];
    if (items.length) {
      html += `<div class="sr-list">${items.map((r) => {
        let host = r.source || "";
        try { host = new URL(r.url).hostname.replace(/^www\./, ""); } catch {}
        return `<article class="sr-card">
          <div class="sr-url-row">
            <span class="sr-domain">${esc(host)}${r.source ? ` · ${esc(r.source)}` : ""}</span>
            <div class="sr-card-btns">
              <button class="sr-ext" type="button" data-sr-tabnew="${esc(r.url)}" title="Open in new tab">+Tab</button>
              <button class="sr-ext" type="button" data-sr-bm="${esc(r.url)}" data-sr-bmt="${esc(r.title)}" title="Bookmark result">☆</button>
              <button class="sr-ext" type="button" data-sr-reader="${esc(r.url)}" title="Open in Reader Mode">Reader</button>
              <button class="sr-ext" type="button" data-sr-split="${esc(r.url)}" title="Open in Split View">◫</button>
              <button class="sr-ext" type="button" data-sr-ext="${esc(r.url)}" title="Open in real browser tab">↗</button>
            </div>
          </div>
          <button class="sr-title-btn" type="button" data-sr-open="${esc(r.url)}">${highlightQuery(r.title, query)}</button>
          ${r.snippet ? `<p class="sr-snippet">${highlightQuery(r.snippet, query)}</p>` : ""}
        </article>`;
      }).join("")}</div>`;
    } else if (!data.answer && !data.dictionary) {
      html += `<div class="sr-empty">No results found for “${esc(query)}”. Try another tab or broader query.</div>`;
    }

    if (data.related?.length) {
      html += `<div class="sr-related">${data.related.slice(0, 8).map((q) => `<button class="sr-rel-chip" type="button" data-sr-q="${esc(q)}">${esc(q)}</button>`).join("")}</div>`;
    }
    body.innerHTML = html;

    $$("[data-sr-open]", body).forEach((b) => b.onclick = () => navigate(b.dataset.srOpen));
    $$("[data-sr-tabnew]", body).forEach((b) => b.onclick = () => { addTab(b.dataset.srTabnew); toast("Opened in new tab"); });
    $$("[data-sr-bm]", body).forEach((b) => b.onclick = () => {
      const u = b.dataset.srBm;
      if (state.bookmarks.some((x) => x.url === u)) { toast("Already bookmarked"); return; }
      state.bookmarks.push({ title: b.dataset.srBmt || friendlyTitle(u), url: u, folder: "Search" });
      saveBookmarks(); b.textContent = "★"; toast("Bookmarked result");
    });
    $$("[data-sr-reader]", body).forEach((b) => b.onclick = () => { activeTab().mode = "reader"; navigate(b.dataset.srReader); });
    $$("[data-sr-split]", body).forEach((b) => b.onclick = () => openSplitWith(b.dataset.srSplit, "live"));
    $$("[data-sr-ext]", body).forEach((b) => b.onclick = () => window.open(b.dataset.srExt, "_blank", "noopener"));
    $$("[data-sr-q]", body).forEach((b) => b.onclick = () => navigate(`kitsune://search?q=${encodeURIComponent(b.dataset.srQ)}&tab=${encodeURIComponent(tabName)}`));
  } catch (e) {
    if (seq !== searchSeq) return;
    setLoading(false);
    meta.textContent = "Search unavailable";
    body.innerHTML = `<div class="sr-empty">Could not reach <code>/api/search</code> (${esc(e.message)}).</div>`;
  }
}

// ---------- Enhanced 320+ APIs Hub ----------
function renderApisView() {
  const list = allApis();
  $("#apis-heading").textContent = `${list.length} Open APIs & Knowledge Hub`;
  const catsEl = $("#api-cats");
  const allCats = ["All", "★ Saved", ...(state.customApis.length ? ["Custom"] : []), ...API_CATEGORIES];
  const catCount = (c) => c === "All" ? list.length : c === "★ Saved" ? list.filter((a) => state.bookmarks.some((b) => b.url === a.url)).length : c === "Custom" ? state.customApis.length : list.filter((a) => a.cat === c).length;
  catsEl.innerHTML = allCats.map((c) => `<button class="sr-tab ${state.apiCat === c ? "active" : ""}" data-acat="${esc(c)}" type="button">${esc(c)} <span style="opacity:.6;font-size:10.5px">(${catCount(c)})</span></button>`).join("");
  $$("[data-acat]", catsEl).forEach((b) => b.onclick = () => { state.apiCat = b.dataset.acat; state.apiShowAll = false; renderApisList(); });
  $$("[data-akind]").forEach((b) => {
    b.classList.toggle("active", b.dataset.akind === state.apiKind);
    b.onclick = () => {
      state.apiKind = b.dataset.akind;
      $$("[data-akind]").forEach((x) => x.classList.toggle("active", x.dataset.akind === state.apiKind));
      renderApisList();
    };
  });
  $("#api-search").oninput = () => renderApisList();
  $("#api-search").onkeydown = (e) => {
    if (e.key === "Escape" && $("#api-search").value) { e.stopPropagation(); $("#api-search").value = ""; renderApisList(); }
  };
  renderApisList();
}

let currentFilteredApis = [];
function renderApisList() {
  const list = allApis();
  const q = ($("#api-search").value || "").trim().toLowerCase();
  const filtered = list.filter((a) => {
    if (state.apiCat === "Custom" && !a.custom) return false;
    else if (state.apiCat === "★ Saved" && !state.bookmarks.some((b) => b.url === a.url)) return false;
    else if (state.apiCat !== "All" && state.apiCat !== "Custom" && state.apiCat !== "★ Saved" && a.cat !== state.apiCat) return false;
    if (state.apiKind !== "all" && a.kind !== state.apiKind) return false;
    if (!q) return true;
    return [a.name, a.desc, a.cat, a.url].join(" ").toLowerCase().includes(q);
  });
  currentFilteredApis = filtered;
  const cap = state.apiShowAll ? filtered.length : Math.min(filtered.length, 90);
  $("#api-count").textContent = `Showing ${cap} of ${filtered.length} matching (${list.length} total open APIs & sources)`;
  const showBtn = $("#api-show-all-btn");
  showBtn.hidden = filtered.length <= 90 || state.apiShowAll;
  showBtn.textContent = `Show all ${filtered.length}`;

  $("#apis-grid").innerHTML = filtered.slice(0, cap).map((a, i) => `
    <article class="api-card">
      <div class="api-card-top">
        <strong>${esc(a.name)}</strong>
        <span class="api-badge ${a.custom ? "custom" : (a.kind === "web" ? "web" : "")}">${a.custom ? "Custom" : (a.kind === "api" ? "JSON" : "Web")}</span>
      </div>
      <p>${esc(a.desc)}</p>
      <div class="api-cat">${esc(a.cat)}</div>
      <div class="api-actions">
        <button class="api-btn primary" type="button" data-api-run="${i}">${a.kind === "api" ? "Open" : "Browse"}</button>
        ${a.kind === "api" ? `<button class="api-btn" type="button" data-api-preview="${i}">Preview</button>` : ""}
        ${a.kind === "api" ? `<button class="api-btn" type="button" data-api-ping="${i}">Ping</button>` : ""}
        <button class="api-btn" type="button" data-api-split="${i}" title="Open in Split View">◫</button>
        <button class="api-btn" type="button" data-api-copy="${i}">Copy</button>
        <button class="api-btn" type="button" data-api-bm="${i}">★</button>
        ${a.custom ? `<button class="api-btn" type="button" data-api-del="${i}" title="Delete custom API">×</button>` : ""}
      </div>
    </article>`).join("");

  $$("[data-api-run]", $("#apis-grid")).forEach((b) => b.onclick = () => {
    const a = filtered[Number(b.dataset.apiRun)];
    if (!a) return;
    activeTab().mode = a.kind === "api" ? "reader" : "live";
    navigate(a.url);
  });
  $$("[data-api-preview]", $("#apis-grid")).forEach((b) => b.onclick = () => previewApiModal(filtered[Number(b.dataset.apiPreview)]));
  $$("[data-api-ping]", $("#apis-grid")).forEach((b) => b.onclick = () => pingApiBtn(b, filtered[Number(b.dataset.apiPing)]));
  $$("[data-api-split]", $("#apis-grid")).forEach((b) => b.onclick = () => {
    const a = filtered[Number(b.dataset.apiSplit)];
    if (a) openSplitWith(a.url, "live");
  });
  $$("[data-api-copy]", $("#apis-grid")).forEach((b) => b.onclick = () => {
    const a = filtered[Number(b.dataset.apiCopy)];
    if (a) navigator.clipboard?.writeText(a.url).then(() => toast(`Copied ${a.name} URL`), () => toast("Couldn't copy."));
  });
  $$("[data-api-bm]", $("#apis-grid")).forEach((b) => b.onclick = () => {
    const a = filtered[Number(b.dataset.apiBm)];
    if (!a) return;
    if (!state.bookmarks.some((x) => x.url === a.url)) {
      state.bookmarks.push({ title: a.name, url: a.url, folder: "APIs" });
      saveBookmarks(); toast(`Bookmarked ${a.name}`);
      renderAll();
    } else toast("Already bookmarked");
  });
  $$("[data-api-del]", $("#apis-grid")).forEach((b) => b.onclick = () => {
    const a = filtered[Number(b.dataset.apiDel)];
    state.customApis = state.customApis.filter((x) => x.url !== a.url || x.name !== a.name);
    saveCustomApis(); toast(`Removed ${a.name}`);
    renderApisView();
  });
}

async function pingApiBtn(btn, api) {
  if (!api) return false;
  btn.textContent = "…"; btn.classList.remove("ok", "err");
  const t0 = performance.now();
  try {
    const r = await fetch(`/api/browse?url=${encodeURIComponent(api.url)}`);
    const ms = Math.round(performance.now() - t0);
    if (r.ok) {
      const d = await r.json().catch(() => ({}));
      const st = d.status || r.status;
      btn.textContent = `${st} · ${ms}ms`;
      const good = st >= 200 && st < 400;
      btn.classList.add(good ? "ok" : "err");
      return good;
    }
    btn.textContent = `ERR ${r.status}`;
    btn.classList.add("err");
    return false;
  } catch {
    btn.textContent = "OFFLINE";
    btn.classList.add("err");
    return false;
  }
}

function highlightJson(raw) {
  const s = esc(raw);
  return s.replace(/("(?:\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, (m) => {
    if (/^"/.test(m)) return m.endsWith(":") ? `<span class="jk">${m}</span>` : `<span class="js">${m}</span>`;
    if (/true|false/.test(m)) return `<span class="jb">${m}</span>`;
    if (/null/.test(m)) return `<span class="jnull">${m}</span>`;
    return `<span class="jn">${m}</span>`;
  });
}

async function previewApiModal(api) {
  if (!api) return;
  const dlg = $("#api-preview-dialog");
  const body = $("#api-preview-body");
  body.innerHTML = `<h3>${esc(api.name)}</h3><p>Fetching live JSON from <code>${esc(api.url)}</code>…</p>`;
  dlg.showModal();
  const t0 = performance.now();
  try {
    const r = await fetch(`/api/browse?url=${encodeURIComponent(api.url)}`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const d = await r.json();
    const ms = Math.round(performance.now() - t0);
    let formatted = d.text || d.html || JSON.stringify(d, null, 2);
    let isJson = false;
    try { formatted = JSON.stringify(JSON.parse(d.text), null, 2); isJson = true; } catch {}
    const slice = formatted.slice(0, 40000);
    body.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <h3 style="margin:0">${esc(api.name)}</h3>
        <span class="api-badge">${d.status || r.status} · ${ms}ms</span>
      </div>
      <div style="font-family:var(--font-mono);font-size:11px;color:var(--ink-faint);margin-top:4px;word-break:break-all">${esc(api.url)}</div>
      <pre class="preview-pre">${isJson ? highlightJson(slice) : esc(slice)}</pre>
      <div class="dlg-actions" style="flex-wrap:wrap">
        <button class="pill-btn" id="ap-pin" type="button">Pin to Dial</button>
        <button class="pill-btn" id="ap-copy-url" type="button">Copy URL</button>
        <button class="pill-btn" id="ap-copy" type="button">Copy JSON</button>
        <button class="pill-btn primary" id="ap-open" type="button">Open in Inspector</button>
        <button class="pill-btn" id="ap-close" type="button">Close</button>
      </div>`;
    $("#ap-pin").onclick = () => {
      if (!state.speedDial.some((d) => d.url === api.url)) {
        state.speedDial.push({ title: api.name, url: api.url, icon: "⚡", sub: api.cat || "API" });
        saveSpeedDial();
        toast(`Pinned ${api.name} to Speed Dial`);
      } else toast("Already on Speed Dial");
    };
    $("#ap-copy-url").onclick = () => navigator.clipboard?.writeText(api.url).then(() => toast("Copied API URL"), () => toast("Couldn't copy."));
    $("#ap-copy").onclick = () => navigator.clipboard?.writeText(formatted).then(() => toast("Copied response"), () => toast("Couldn't copy."));
    $("#ap-open").onclick = () => { dlg.close(); activeTab().mode = "reader"; navigate(api.url); };
    $("#ap-close").onclick = () => dlg.close();
  } catch (e) {
    body.innerHTML = `<h3>${esc(api.name)}</h3><p>Preview failed: ${esc(e.message)}</p><div class="dlg-actions"><button class="pill-btn" id="ap-close" type="button">Close</button></div>`;
    $("#ap-close").onclick = () => dlg.close();
  }
}

// ---------- Bookmarks & Reading List Page ----------
function renderBookmarksPage() {
  const bmCounts = { bookmarks: state.bookmarks.length, reading: state.readingList.length, collections: state.collections.length };
  const bmLabels = { bookmarks: "Bookmarks", reading: "Reading List", collections: "Collections" };
  $$("[data-bmv]", $("#bm-view-tabs")).forEach((b) => {
    const k = b.dataset.bmv;
    b.textContent = `${bmLabels[k] || k} (${bmCounts[k] ?? 0})`;
    b.classList.toggle("active", k === state.bmView);
    b.onclick = () => { state.bmView = k; renderBookmarksPage(); };
  });
  const q = ($("#bm-search-input").value || "").trim().toLowerCase();
  $("#bm-search-input").oninput = () => renderBookmarksPage();
  const folderBar = $("#bm-folder-chips");
  const listEl = $("#bm-page-list");

  if (state.bmView === "bookmarks") {
    const folders = ["All", ...new Set(state.bookmarks.map((b) => b.folder || "General"))];
    if (!folders.includes(state.bmFolder)) state.bmFolder = "All";
    const items = state.bookmarks.map((b, i) => ({ ...b, _i: i })).filter((b) => {
      if (state.bmFolder !== "All" && (b.folder || "General") !== state.bmFolder) return false;
      return !q || [b.title, b.url, b.folder].join(" ").toLowerCase().includes(q);
    });
    folderBar.innerHTML = folders.map((f) => `<button class="sr-tab ${state.bmFolder === f ? "active" : ""}" data-bf="${esc(f)}" type="button">${esc(f)}</button>`).join("")
      + (state.bmFolder !== "All" && items.length ? `<button class="ghost-btn" id="bm-open-folder" type="button" style="margin-left:auto">Open all (${items.length})</button>` : "");
    $$("[data-bf]", folderBar).forEach((b) => b.onclick = () => { state.bmFolder = b.dataset.bf; renderBookmarksPage(); });
    if ($("#bm-open-folder")) $("#bm-open-folder").onclick = () => {
      items.slice(0, 12).forEach((b) => addTab(b.url));
      toast(`Opened ${Math.min(12, items.length)} tabs from ${state.bmFolder}`);
    };
    listEl.innerHTML = items.length ? items.map((b) => `
      <div class="pv-row">
        <div class="pv-row-main" data-pv-open="${esc(b.url)}">
          <strong>${tabIconHtml(b.url)}<span>${esc(b.title)}</span></strong>
          <span>${esc(b.url)} · ${esc(b.folder || "General")}</span>
        </div>
        <div class="pv-row-btns">
          <button class="api-btn" data-pv-copy="${esc(b.url)}" type="button" title="Copy URL">Copy</button>
          <button class="api-btn" data-pv-split="${esc(b.url)}" type="button" title="Open in Split View">◫</button>
          <button class="api-btn" data-pv-edit-bm="${b._i}" type="button" title="Edit bookmark">Edit</button>
          <button class="api-btn" data-pv-del-bm="${b._i}" type="button">Delete</button>
        </div>
      </div>`).join("") : `<div class="sr-empty">No bookmarks match your filter.</div>`;
    $$("[data-pv-edit-bm]", listEl).forEach((btn) => btn.onclick = () => {
      const idx = Number(btn.dataset.pvEditBm);
      const bm = state.bookmarks[idx];
      if (!bm) return;
      openFormDialog("Edit Bookmark", [
        { name: "title", label: "Title", value: bm.title, required: true },
        { name: "url", label: "URL", value: bm.url, required: true },
        { name: "folder", label: "Folder", value: bm.folder || "General" },
      ], (v) => { state.bookmarks[idx] = { ...bm, ...v }; saveBookmarks(); renderAll(); toast("Bookmark updated"); });
    });
    $$("[data-pv-del-bm]", listEl).forEach((b) => b.onclick = () => {
      state.bookmarks.splice(Number(b.dataset.pvDelBm), 1);
      saveBookmarks(); renderAll();
    });
  } else if (state.bmView === "collections") {
    folderBar.innerHTML = `<button class="pill-btn primary sm" id="col-save-cur" type="button">+ Save Current Space (${spaceTabs(state.activeSpaceId).length} tabs)</button>`;
    $("#col-save-cur").onclick = saveCurrentSpaceAsCollection;
    const items = state.collections.map((c, i) => ({ ...c, _i: i })).filter((c) => !q || c.name.toLowerCase().includes(q));
    listEl.innerHTML = items.length ? items.map((c) => `
      <div class="pv-row">
        <div class="pv-row-main" data-col-open="${c._i}">
          <strong>🗂 ${esc(c.name)} (${c.tabs.length} tabs)</strong>
          <span>Saved ${new Date(c.created).toLocaleDateString()} · ${esc(c.tabs.slice(0, 3).map((t) => t.title).join(", "))}${c.tabs.length > 3 ? "…" : ""}</span>
        </div>
        <div class="pv-row-btns">
          <button class="api-btn primary" data-col-open="${c._i}" type="button">Restore</button>
          <button class="api-btn" data-col-del="${c._i}" type="button">Delete</button>
        </div>
      </div>`).join("") : `<div class="sr-empty">No saved tab collections yet. Click <strong>+ Save Current Space</strong> to snapshot your open tabs.</div>`;
    $$("[data-col-open]", listEl).forEach((el) => el.onclick = () => restoreCollection(Number(el.dataset.colOpen)));
    $$("[data-col-del]", listEl).forEach((b) => b.onclick = () => {
      state.collections.splice(Number(b.dataset.colDel), 1);
      saveCollections(); renderBookmarksPage();
    });
  } else {
    const unreadCt = state.readingList.filter((r) => !r.read).length;
    folderBar.innerHTML = [
      ["all", `All (${state.readingList.length})`],
      ["unread", `Unread (${unreadCt})`],
      ["read", `Read (${state.readingList.length - unreadCt})`],
    ].map(([k, lbl]) => `<button class="sr-tab ${state.rlFilter === k ? "active" : ""}" data-rlf="${k}" type="button">${lbl}</button>`).join("")
      + (unreadCt ? `<button class="ghost-btn" id="rl-mark-all" type="button" style="margin-left:auto">Mark all read</button>` : "");
    $$("[data-rlf]", folderBar).forEach((b) => b.onclick = () => { state.rlFilter = b.dataset.rlf; renderBookmarksPage(); });
    if ($("#rl-mark-all")) $("#rl-mark-all").onclick = () => {
      state.readingList.forEach((r) => { r.read = true; });
      saveReadingList(); renderAll(); toast("Marked all reading items read");
    };
    const items = state.readingList.map((r, i) => ({ ...r, _i: i })).filter((r) => {
      if (state.rlFilter === "unread" && r.read) return false;
      if (state.rlFilter === "read" && !r.read) return false;
      return !q || [r.title, r.url, r.excerpt].join(" ").toLowerCase().includes(q);
    });
    listEl.innerHTML = items.length ? items.map((r) => `
      <div class="pv-row">
        <div class="pv-row-main" data-pv-open-rm="${esc(r.url)}">
          <strong>${r.read ? "✓ " : "● "}${esc(r.title)}</strong>
          <span>${esc(r.url)} · ${new Date(r.added).toLocaleDateString()}</span>
          ${r.excerpt ? `<p>${esc(r.excerpt)}</p>` : ""}
        </div>
        <div class="pv-row-btns">
          <button class="api-btn" data-rl-toggle="${r._i}" type="button">${r.read ? "Unread" : "Mark Read"}</button>
          <button class="api-btn" data-rl-del="${r._i}" type="button">Remove</button>
        </div>
      </div>`).join("") : `<div class="sr-empty">Your Reading List is empty. Click <strong>＋ Read</strong> on any webpage to save it here.</div>`;
    $$("[data-pv-open-rm]", listEl).forEach((el) => el.onclick = () => { activeTab().mode = "reader"; navigate(el.dataset.pvOpenRm); });
    $$("[data-rl-toggle]", listEl).forEach((b) => b.onclick = () => {
      const item = state.readingList[Number(b.dataset.rlToggle)];
      if (item) { item.read = !item.read; saveReadingList(); renderAll(); }
    });
    $$("[data-rl-del]", listEl).forEach((b) => b.onclick = () => {
      state.readingList.splice(Number(b.dataset.rlDel), 1);
      saveReadingList(); renderAll();
    });
  }
  $$("[data-pv-open]", listEl).forEach((el) => el.onclick = () => navigate(el.dataset.pvOpen));
  $$("[data-pv-copy]", listEl).forEach((el) => el.onclick = () => navigator.clipboard?.writeText(el.dataset.pvCopy).then(() => toast("Copied URL"), () => toast("Couldn't copy.")));
  $$("[data-pv-split]", listEl).forEach((el) => el.onclick = () => openSplitWith(el.dataset.pvSplit, "live"));
}

// ---------- History Manager Page ----------
function renderHistoryPage() {
  const q = ($("#hist-search-input").value || "").trim().toLowerCase();
  $("#hist-search-input").oninput = () => renderHistoryPage();
  $$("[data-hf]", $("#hist-filter-tabs")).forEach((b) => {
    b.classList.toggle("active", b.dataset.hf === state.histFilter);
    b.onclick = () => { state.histFilter = b.dataset.hf; renderHistoryPage(); };
  });
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  const groups = { Today: [], Yesterday: [], Earlier: [] };
  state.history.forEach((h, i) => {
    if (state.histFilter === "search" && !h.url.startsWith("kitsune://search")) return;
    if (state.histFilter === "external" && !isExternalUrl(h.url)) return;
    if (state.histFilter === "api" && !(/\/api\/|\.json(\?|$)/i.test(h.url) || h.url.startsWith("kitsune://apis"))) return;
    if (q && ![h.title, h.url].join(" ").toLowerCase().includes(q)) return;
    const d = h.ts ? new Date(h.ts).toDateString() : "";
    const g = d === today ? "Today" : d === yesterday ? "Yesterday" : "Earlier";
    groups[g].push({ ...h, _i: i });
  });
  const html = Object.entries(groups).filter(([, arr]) => arr.length).map(([label, arr]) => `
    <div class="pv-group-title">${label} (${arr.length})</div>
    ${arr.map((h) => `
      <div class="pv-row">
        <div class="pv-row-main" data-h-open="${esc(h.url)}">
          <strong>${tabIconHtml(h.url)}<span>${esc(h.title)}</span></strong>
          <span>${esc(h.url)} · ${esc(h.time || "")}${h.visits > 1 ? ` · ${h.visits} visits` : ""}</span>
        </div>
        <div class="pv-row-btns">
          <button class="api-btn" data-h-copy="${esc(h.url)}" type="button" title="Copy URL">Copy</button>
          <button class="api-btn" data-h-split="${esc(h.url)}" type="button">◫</button>
          <button class="api-btn" data-h-del="${h._i}" type="button">×</button>
        </div>
      </div>`).join("")}`).join("");
  const el = $("#hist-page-list");
  el.innerHTML = html || `<div class="sr-empty">No history entries found.</div>`;
  $$("[data-h-open]", el).forEach((x) => x.onclick = () => navigate(x.dataset.hOpen));
  $$("[data-h-copy]", el).forEach((x) => x.onclick = () => navigator.clipboard?.writeText(x.dataset.hCopy).then(() => toast("Copied URL"), () => toast("Couldn't copy.")));
  $$("[data-h-split]", el).forEach((x) => x.onclick = () => openSplitWith(x.dataset.hSplit, "live"));
  $$("[data-h-del]", el).forEach((b) => b.onclick = () => {
    state.history.splice(Number(b.dataset.hDel), 1);
    saveHistory(); renderHistoryPage();
  });
}

// ---------- Settings Page ----------
function renderSettingsPage() {
  $("#settings-body").innerHTML = `
    <div class="set-card">
      <h3>Theme</h3>
      <p>Choose a palette for Kitsune Browser chrome, reader mode, and start page.</p>
      <div class="theme-swatches">
        ${THEMES.map((t) => `<button class="swatch-btn ${state.prefs.theme === t.id ? "active" : ""}" data-set-theme="${t.id}" type="button">
          <span class="swatch-dot" style="background:${t.color}"></span>${t.id}
        </button>`).join("")}
      </div>
    </div>
    <div class="set-card">
      <h3>Browsing Defaults</h3>
      <p>Default rendering mode for external sites and default Kitsune Search tab.</p>
      <div class="dlg-field">
        <label>Default External Mode</label>
        <select id="set-def-mode">
          <option value="live" ${state.prefs.defaultMode === "live" ? "selected" : ""}>Live Proxy (/api/browse/live)</option>
          <option value="reader" ${state.prefs.defaultMode === "reader" ? "selected" : ""}>Clean Reader Mode (/api/browse)</option>
          <option value="direct" ${state.prefs.defaultMode === "direct" ? "selected" : ""}>Direct Iframe</option>
        </select>
      </div>
      <div class="dlg-field">
        <label>Default Search Tab</label>
        <select id="set-def-stab">
          ${["web", "news", "academic", "code", "discuss"].map((s) => `<option value="${s}" ${state.prefs.defaultSearchTab === s ? "selected" : ""}>${s}</option>`).join("")}
        </select>
      </div>
      <label class="set-toggle">
        <input id="set-strip-trackers" type="checkbox" ${state.prefs.stripTrackers ? "checked" : ""}>
        <span>Strip URL tracking params (utm_*, fbclid, gclid…)</span>
      </label>
      <div class="ntw-sub">${state.trackersStripped.toLocaleString()} tracking parameters stripped so far</div>
    </div>
    <div class="set-card">
      <h3>Backup &amp; Restore</h3>
      <p>Export all Spaces, tabs, bookmarks, reading list, notes, clips, speed dial, and custom APIs as a JSON backup.</p>
      <div class="pv-actions">
        <button id="set-export" class="pill-btn primary" type="button">Export Backup</button>
        <label class="pill-btn" style="display:inline-flex;align-items:center;cursor:pointer">Import JSON<input id="set-import" type="file" accept=".json" hidden></label>
        <button id="set-reset-dial" class="pill-btn" type="button">Reset Speed Dial</button>
        <button id="set-clear-closed" class="pill-btn" type="button">Clear Closed Tabs</button>
        <button id="set-reset" class="pill-btn" type="button" style="color:var(--danger)">Reset Data</button>
      </div>
    </div>
    <div class="set-card">
      <h3>Custom !Bangs</h3>
      <p>Define your own omnibox search shortcuts using <code>%s</code> for the query (e.g. <code>!npm</code> → <code>https://www.npmjs.com/search?q=%s</code>).</p>
      <details style="margin-bottom:8px">
        <summary style="cursor:pointer;font-size:12px;color:var(--accent);font-weight:600">View ${Object.keys(BANGS).length} built-in !bangs (click to try)</summary>
        <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:8px">
          ${Object.keys(BANGS).map((k) => `<button type="button" class="api-btn" data-try-bang="${esc(k)} " style="font-family:var(--font-mono);font-size:11px;padding:2px 7px;height:24px">${esc(k)}</button>`).join("")}
        </div>
      </details>
      <div class="bang-mgr-list" id="set-bang-list">
        ${Object.entries(state.customBangs || {}).map(([k, v]) => `<div class="bang-mgr-row"><span><strong>${esc(k)}</strong> → ${esc(v)}</span><button class="api-btn" data-bang-del="${esc(k)}" type="button">×</button></div>`).join("") || `<span class="ntw-sub">No custom bangs yet.</span>`}
      </div>
      <div class="pv-actions">
        <button id="set-bang-add" class="pill-btn sm primary" type="button">+ Add Custom Bang</button>
      </div>
    </div>
    <div class="set-card">
      <h3>Keyboard Shortcuts</h3>
      <div class="kbd-list">
        <div class="kbd-row"><span>Command Palette</span><kbd>Ctrl / ⌘ + K</kbd></div>
        <div class="kbd-row"><span>New Tab</span><kbd>Ctrl / ⌘ + T</kbd></div>
        <div class="kbd-row"><span>Close Tab</span><kbd>Ctrl / ⌘ + W</kbd></div>
        <div class="kbd-row"><span>Reopen Closed Tab</span><kbd>Ctrl / ⌘ + Shift + T</kbd></div>
        <div class="kbd-row"><span>Focus Address Bar</span><kbd>Ctrl / ⌘ + L</kbd></div>
        <div class="kbd-row"><span>Bookmark Current Tab</span><kbd>Ctrl / ⌘ + D</kbd></div>
        <div class="kbd-row"><span>Find in Page</span><kbd>Ctrl / ⌘ + F</kbd></div>
        <div class="kbd-row"><span>Toggle Reader Mode</span><kbd>Alt + R</kbd></div>
        <div class="kbd-row"><span>Toggle Split View</span><kbd>Alt + S</kbd></div>
        <div class="kbd-row"><span>Toggle Notes Drawer</span><kbd>Alt + N</kbd></div>
        <div class="kbd-row"><span>Toggle Zen Mode</span><kbd>Alt + Z</kbd></div>
        <div class="kbd-row"><span>Tab Overview Grid</span><kbd>Alt + O</kbd></div>
        <div class="kbd-row"><span>Switch to Tab 1–9</span><kbd>Ctrl / ⌘ + 1–9</kbd></div>
        <div class="kbd-row"><span>Cycle Next / Prev Tab</span><kbd>Ctrl / ⌘ + Shift + ] / [</kbd></div>
        <div class="kbd-row"><span>Switch to Space 1–9</span><kbd>Alt + 1–9</kbd></div>
        <div class="kbd-row"><span>Zoom In / Out / Reset</span><kbd>Alt + = / − / 0</kbd></div>
        <div class="kbd-row"><span>Focus Active Search</span><kbd>/</kbd></div>
        <div class="kbd-row"><span>Pin / Unpin Tab</span><kbd>Double-click Tab</kbd></div>
        <div class="kbd-row"><span>History / Closed Tabs Menu</span><kbd>Right-click ‹ › ↺</kbd></div>
      </div>
    </div>`;

  $$("[data-set-theme]").forEach((b) => b.onclick = () => {
    state.prefs.theme = b.dataset.setTheme;
    savePrefs(); renderAll();
    toast(`Theme: ${state.prefs.theme}`);
  });
  $("#set-def-mode").onchange = (e) => { state.prefs.defaultMode = e.target.value; savePrefs(); toast("Default mode saved"); };
  $("#set-def-stab").onchange = (e) => { state.prefs.defaultSearchTab = e.target.value; savePrefs(); toast("Default search tab saved"); };
  $("#set-strip-trackers").onchange = (e) => { state.prefs.stripTrackers = e.target.checked; savePrefs(); toast(e.target.checked ? "Privacy Shield enabled" : "Privacy Shield disabled"); };
  $("#set-export").onclick = exportFullBackup;
  $("#set-import").onchange = importFullBackup;
  $("#set-reset-dial").onclick = () => {
    if (!confirm("Restore default Speed Dial shortcuts?")) return;
    state.speedDial = [...DEFAULT_SPEED_DIAL];
    saveSpeedDial(); toast("Speed Dial restored to defaults");
  };
  $("#set-clear-closed").onclick = () => {
    state.closedTabs = []; saveClosed(); toast("Cleared recently closed tabs");
  };
  $("#set-bang-add").onclick = () => openFormDialog("Add Custom !Bang", [
    { name: "key", label: "Trigger (starts with !)", placeholder: "!npm", required: true },
    { name: "tpl", label: "URL Template (%s = query)", placeholder: "https://www.npmjs.com/search?q=%s", required: true },
  ], ({ key, tpl }) => {
    const clean = key.trim().toLowerCase().startsWith("!") ? key.trim().toLowerCase() : `!${key.trim().toLowerCase()}`;
    state.customBangs[clean] = tpl.trim();
    saveCustomBangs(); renderSettingsPage(); toast(`Added bang ${clean}`);
  });
  $$("[data-bang-del]").forEach((b) => b.onclick = () => {
    delete state.customBangs[b.dataset.bangDel];
    saveCustomBangs(); renderSettingsPage(); toast("Removed custom bang");
  });
  $$("[data-try-bang]").forEach((b) => b.onclick = () => {
    const inp = $("#top-url-input");
    inp.value = b.dataset.tryBang;
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
  });
  $("#set-reset").onclick = () => {
    if (!confirm("Reset all Kitsune Browser data (tabs, spaces, bookmarks, notes, history)?")) return;
    Object.keys(localStorage).filter((k) => k.startsWith("kitsuneBrowser.")).forEach((k) => localStorage.removeItem(k));
    location.reload();
  };
}

function exportFullBackup() {
  const payload = {
    version: 3,
    exportedAt: new Date().toISOString(),
    prefs: state.prefs,
    spaces: state.spaces,
    tabs: state.tabs,
    bookmarks: state.bookmarks,
    readingList: state.readingList,
    collections: state.collections,
    feeds: state.feeds,
    todos: state.todos,
    pomoSessions: state.pomoSessions,
    customBangs: state.customBangs,
    trackersStripped: state.trackersStripped,
    speedDial: state.speedDial,
    customApis: state.customApis,
    notes: state.notes,
    clips: state.clips,
  };
  downloadFile("kitsune-browser-backup.json", JSON.stringify(payload, null, 2), "application/json");
  toast("Exported browser backup");
}

function importFullBackup(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const d = JSON.parse(String(reader.result));
      if (d.prefs) { state.prefs = { ...state.prefs, ...d.prefs }; savePrefs(); }
      if (Array.isArray(d.spaces) && d.spaces.length) { state.spaces = d.spaces; saveSpaces(); }
      if (Array.isArray(d.tabs) && d.tabs.length) { const validTabs = d.tabs.filter((t) => t && t.id); if (validTabs.length) { state.tabs = validTabs; state.activeId = validTabs[0].id; } }
      if (Array.isArray(d.bookmarks)) { state.bookmarks = d.bookmarks; saveBookmarks(); }
      if (Array.isArray(d.readingList)) { state.readingList = d.readingList; saveReadingList(); }
      if (Array.isArray(d.collections)) { state.collections = d.collections; saveCollections(); }
      if (Array.isArray(d.feeds) && d.feeds.length) { state.feeds = d.feeds; saveFeeds(); }
      if (Array.isArray(d.todos)) { state.todos = d.todos; saveTodos(); }
      if (typeof d.pomoSessions === "number") { state.pomoSessions = d.pomoSessions; savePomo(); }
      if (d.customBangs && typeof d.customBangs === "object") { state.customBangs = d.customBangs; saveCustomBangs(); }
      if (typeof d.trackersStripped === "number") { state.trackersStripped = d.trackersStripped; saveTrackers(); }
      if (Array.isArray(d.speedDial)) { state.speedDial = d.speedDial; saveSpeedDial(); }
      if (Array.isArray(d.customApis)) { state.customApis = d.customApis; saveCustomApis(); }
      if (typeof d.notes === "string") { state.notes = d.notes; saveNotes(); }
      if (Array.isArray(d.clips)) { state.clips = d.clips; saveClips(); }
      renderAll();
      toast("Backup restored!");
    } catch { toast("Invalid backup JSON"); }
  };
  reader.onerror = () => toast("Couldn't read backup file");
  reader.readAsText(file);
}

function downloadFile(name, text, type = "text/plain;charset=utf-8") {
  const el = document.createElement("a");
  const url = URL.createObjectURL(new Blob([text], { type }));
  el.href = url;
  el.download = name;
  el.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------- New Tab Start Page ----------
function renderNewTab() {
  const now = new Date();
  const h = now.getHours();
  $("#nt-clock").textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  $("#nt-date").textContent = now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
  $("#nt-greeting").textContent = h < 12 ? "Good morning." : h < 18 ? "Good afternoon." : "Good evening.";

  const unread = state.readingList.filter((r) => !r.read).length;
  $("#nt-stats").innerHTML = `
    <button class="stat-pill" type="button" data-nav-stat="kitsune://apis"><strong>${allApis().length}</strong><span>Open APIs</span></button>
    <button class="stat-pill" type="button" data-nav-stat="kitsune://bookmarks"><strong>${state.bookmarks.length}</strong><span>Bookmarks</span></button>
    <button class="stat-pill" type="button" data-nav-stat="kitsune://bookmarks:rl"><strong>${unread}</strong><span>Unread</span></button>
    <button class="stat-pill" type="button" data-nav-stat="kitsune://history"><strong>${state.history.length}</strong><span>History</span></button>
    <div class="stat-pill" style="cursor:default"><strong>${state.tabs.length} / ${state.spaces.length}</strong><span>Tabs / Spaces</span></div>`;
  $$("[data-nav-stat]").forEach((b) => b.onclick = () => {
    if (b.dataset.navStat === "kitsune://bookmarks:rl") { state.bmView = "reading"; navigate("kitsune://bookmarks"); }
    else navigate(b.dataset.navStat);
  });

  const openSec = $("#nt-open-section");
  const otherTabs = state.tabs.filter((t) => t.id !== state.activeId && t.url !== "kitsune://newtab").slice(0, 6);
  openSec.hidden = !otherTabs.length;
  if (otherTabs.length) {
    $("#nt-resume-row").innerHTML = otherTabs.map((t) => {
      const sp = state.spaces.find((s) => s.id === t.spaceId);
      return `<button class="nt-resume-card" type="button" data-resume-tab="${esc(t.id)}">
        ${tabIconHtml(t.url)}
        <div class="nt-resume-meta">
          <strong>${esc(t.title)}</strong>
          <small>${esc(sp?.name || "Space")} · ${esc(t.url.replace(/^https?:\/\//, "").slice(0, 32))}</small>
        </div>
      </button>`;
    }).join("");
    $$("[data-resume-tab]", $("#nt-resume-row")).forEach((b) => b.onclick = () => {
      const t = state.tabs.find((x) => x.id === b.dataset.resumeTab);
      if (t) { state.activeSpaceId = t.spaceId; state.activeId = t.id; renderAll(); }
    });
  }

  let dragDialIdx = null;
  $("#dial-grid").innerHTML = state.speedDial.map((d, i) => `
    <button class="dial-card" type="button" draggable="true" data-dial="${esc(d.url)}" data-dial-idx="${i}">
      <span class="dial-edit" data-dial-edit="${i}" role="button" title="Edit shortcut">✎</span>
      <span class="dial-del" data-dial-del="${i}" role="button" title="Remove shortcut">×</span>
      <div class="dial-ico">${esc(d.icon || "🔗")}</div>
      <strong>${esc(d.title)}</strong>
      <span>${esc(d.sub || d.url)}</span>
    </button>`).join("");
  $$("[data-dial]").forEach((b) => {
    const i = Number(b.dataset.dialIdx);
    b.onclick = (e) => {
      if (e.target.closest("[data-dial-del]") || e.target.closest("[data-dial-edit]")) return;
      navigate(b.dataset.dial);
    };
    b.ondragstart = (e) => { dragDialIdx = i; e.dataTransfer.effectAllowed = "move"; };
    b.ondragover = (e) => { if (dragDialIdx !== null && dragDialIdx !== i) { e.preventDefault(); b.classList.add("drag-over"); } };
    b.ondragleave = () => b.classList.remove("drag-over");
    b.ondrop = (e) => {
      e.preventDefault(); b.classList.remove("drag-over");
      if (dragDialIdx === null || dragDialIdx === i) return;
      const [moved] = state.speedDial.splice(dragDialIdx, 1);
      state.speedDial.splice(i, 0, moved);
      dragDialIdx = null;
      saveSpeedDial(); renderNewTab();
    };
  });
  $$("[data-dial-edit]").forEach((b) => b.onclick = (e) => {
    e.stopPropagation();
    const idx = Number(b.dataset.dialEdit);
    const d = state.speedDial[idx];
    if (!d) return;
    openFormDialog("Edit Speed Dial Shortcut", [
      { name: "title", label: "Title", value: d.title, required: true },
      { name: "url", label: "URL or Path", value: d.url, required: true },
      { name: "icon", label: "Emoji Icon", value: d.icon || "🔗" },
      { name: "sub", label: "Subtitle", value: d.sub || "" },
    ], (v) => { state.speedDial[idx] = v; saveSpeedDial(); renderNewTab(); toast("Shortcut updated"); });
  });
  $$("[data-dial-del]").forEach((b) => b.onclick = (e) => {
    e.stopPropagation();
    state.speedDial.splice(Number(b.dataset.dialDel), 1);
    saveSpeedDial(); renderNewTab();
  });

  const rlSec = $("#nt-rl-section");
  const rlUnread = state.readingList.filter((r) => !r.read).slice(0, 4);
  rlSec.hidden = !rlUnread.length;
  if (rlUnread.length) {
    $("#nt-rl-list").innerHTML = rlUnread.map((r) => `
      <button class="hist-row" type="button" data-nt-rl="${esc(r.url)}">
        <strong>● ${esc(r.title)}</strong>
        <span>Read ›</span>
      </button>`).join("");
    $$("[data-nt-rl]").forEach((b) => b.onclick = () => { activeTab().mode = "reader"; navigate(b.dataset.ntRl); });
  }
  renderTodosWidget();
  renderPomoWidget();
  const ntNotes = $("#nt-notes-input");
  if (ntNotes && document.activeElement !== ntNotes) {
    ntNotes.value = state.notes || "";
    $("#nt-notes-meta").textContent = state.notes.trim() ? `${state.notes.trim().split(/\s+/).length} words · synced` : "Auto-saved locally";
  }

  const sec = $("#history-section");
  if (!state.history.length) { sec.hidden = true; return; }
  sec.hidden = false;
  $("#history-list").innerHTML = state.history.slice(0, 7).map((item) => `
    <button class="hist-row" type="button" data-hist="${esc(item.url)}">
      <strong>${tabGlyph(item.url)} ${esc(item.title)}</strong>
      <span>${esc(item.time || "")}</span>
    </button>`).join("");
  $$("[data-hist]").forEach((b) => b.onclick = () => navigate(b.dataset.hist));
}

// ---------- Notes & Clipper Drawer ----------
function renderNotesDrawer() {
  const drawer = $("#notes-drawer");
  drawer.hidden = !state.notesOpen;
  $("#notes-btn").classList.toggle("active", state.notesOpen);
  $("#clips-count").textContent = state.clips.length;
  $$("[data-ndt]").forEach((b) => b.classList.toggle("active", b.dataset.ndt === state.notesTab));
  $("#nd-scratch-panel").hidden = state.notesTab !== "scratch";
  $("#nd-clips-panel").hidden = state.notesTab !== "clips";
  if (state.notesTab === "scratch") {
    $("#nd-textarea").value = state.notes;
    $("#nd-stats").textContent = `${state.notes.length} chars · ${state.notes.trim() ? state.notes.trim().split(/\s+/).length : 0} words`;
  } else {
    $("#nd-clips-list").innerHTML = state.clips.length ? state.clips.map((c, i) => `
      <div class="clip-card">
        <strong>${esc(c.title)}</strong>
        ${c.text ? `<p>${esc(c.text)}</p>` : ""}
        <div class="clip-card-meta">
          <span>${esc(c.time)}</span>
          <div style="display:flex;gap:4px">
            <button class="api-btn" data-clip-open="${esc(c.url)}" type="button">Open</button>
            <button class="api-btn" data-clip-del="${i}" type="button">×</button>
          </div>
        </div>
      </div>`).join("") : `<div style="color:var(--ink-faint);font-size:12px;text-align:center;padding:24px 8px">No clips yet. Click <strong>+ Clip Page</strong> or select text in Reader Mode and click <strong>Clip</strong>.</div>`;
    $$("[data-clip-open]", $("#nd-clips-list")).forEach((b) => b.onclick = () => navigate(b.dataset.clipOpen));
    $$("[data-clip-del]", $("#nd-clips-list")).forEach((b) => b.onclick = () => {
      state.clips.splice(Number(b.dataset.clipDel), 1);
      saveClips(); renderNotesDrawer();
    });
  }
}

function addClip(title, url, text = "") {
  state.clips.unshift({ title, url, text: text.slice(0, 600), time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) });
  saveClips();
  toast("Saved clip to Notes Drawer");
  if (state.notesOpen) renderNotesDrawer();
}

// ---------- Smart Omnibox Dropdown ----------
let omniSelIdx = -1;
let omniItems = [];
let omniTimer = 0;

function closeOmniboxDropdown() {
  const box = $("#top-suggest");
  box.hidden = true;
  omniSelIdx = -1;
  omniItems = [];
}

function renderOmniboxItems() {
  const box = $("#top-suggest");
  if (!omniItems.length) { box.hidden = true; return; }
  box.innerHTML = omniItems.map((it, i) => `
    <button class="omni-item ${i === omniSelIdx ? "sel" : ""}" data-oi="${i}" type="button">
      <div class="omni-item-main">
        <strong>${esc(it.label)}</strong>
        <small>${esc(it.sub)}</small>
      </div>
      <span class="omni-kind ${it.badgeCls || ""}">${esc(it.kind)}</span>
    </button>`).join("");
  box.hidden = false;
  $$("[data-oi]", box).forEach((b) => b.onmousedown = (e) => {
    e.preventDefault();
    const item = omniItems[Number(b.dataset.oi)];
    if (item) item.run();
  });
}

function tryEvalMath(raw) {
  const expr = String(raw || "").trim().replace(/^=\s*/, "");
  if (!expr || expr.length > 64) return null;
  if (!/^[\d\s+\-*/().%^]+$/.test(expr) || !/[\+\-\*/%\^]/.test(expr) || !/\d/.test(expr)) return null;
  try {
    const safe = expr.replace(/\^/g, "**");
    const val = Function(`"use strict"; return (${safe});`)();
    if (typeof val !== "number" || !Number.isFinite(val)) return null;
    const formatted = Number.isInteger(val) ? String(val) : String(Number(val.toPrecision(10)));
    return { expr, result: formatted };
  } catch { return null; }
}

function tryUnitConvert(raw) {
  const m = String(raw || "").trim().match(/^(-?\d+(?:\.\d+)?)\s*([a-z]+)\s+(?:to|in)\s+([a-z]+)$/i);
  if (!m) return null;
  const v = Number(m[1]);
  const from = m[2].toLowerCase(), to = m[3].toLowerCase();
  const pairs = {
    "km>mi": (x) => x * 0.621371, "mi>km": (x) => x / 0.621371,
    "m>ft": (x) => x * 3.28084, "ft>m": (x) => x / 3.28084,
    "cm>in": (x) => x / 2.54, "in>cm": (x) => x * 2.54,
    "kg>lb": (x) => x * 2.20462, "lb>kg": (x) => x / 2.20462,
    "kg>lbs": (x) => x * 2.20462, "lbs>kg": (x) => x / 2.20462,
    "g>oz": (x) => x * 0.035274, "oz>g": (x) => x / 0.035274,
    "c>f": (x) => x * 9 / 5 + 32, "f>c": (x) => (x - 32) * 5 / 9,
    "tb>gb": (x) => x * 1024, "gb>tb": (x) => x / 1024,
    "gb>mb": (x) => x * 1024, "mb>gb": (x) => x / 1024,
    "mb>kb": (x) => x * 1024, "kb>mb": (x) => x / 1024,
  };
  const fn = pairs[`${from}>${to}`];
  if (!fn) return null;
  const out = Number(fn(v).toPrecision(6));
  return { expr: `${v} ${from} → ${to}`, result: `${out} ${to}` };
}

function updateOmniboxSuggestions(raw) {
  const q = raw.trim();
  const low = q.toLowerCase();
  if (!q) { closeOmniboxDropdown(); return; }
  const lead = [];
  const unitHit = tryUnitConvert(q);
  if (unitHit) {
    lead.push({
      label: `= ${unitHit.result}`,
      sub: `${unitHit.expr} · Click to copy`,
      kind: "Unit",
      badgeCls: "calc",
      run: () => {
        navigator.clipboard?.writeText(unitHit.result).then(() => toast(`Copied ${unitHit.result}`), () => toast(unitHit.result));
        closeOmniboxDropdown();
      },
    });
  }
  const mathHit = tryEvalMath(q);
  if (mathHit) {
    lead.push({
      label: `= ${mathHit.result}`,
      sub: `${mathHit.expr} · Click to copy answer`,
      kind: "Calc",
      badgeCls: "calc",
      run: () => {
        navigator.clipboard?.writeText(mathHit.result).then(() => toast(`Copied ${mathHit.result}`), () => toast(mathHit.result));
        closeOmniboxDropdown();
      },
    });
  }
  const bangMatch = q.match(/^(![a-z0-9-]+)\s+(.*)$/i);
  if (bangMatch) {
    const bKey = bangMatch[1].toLowerCase();
    const bQuery = bangMatch[2].trim();
    if (BANGS[bKey] || state.customBangs?.[bKey]) {
      lead.push({
        label: bQuery ? `${bKey} ${bQuery}` : `Type query after ${bKey}`,
        sub: BANGS[bKey] ? BANGS[bKey](bQuery || "…") : state.customBangs[bKey].replace(/%s/g, encodeURIComponent(bQuery || "…")),
        kind: "Bang",
        badgeCls: "bang",
        run: () => navigate(q),
      });
    }
  } else if (/^https?:\/\//i.test(q) || (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(q) && !q.includes(" "))) {
    lead.push({ label: `Open ${q}`, sub: normalizeUrl(q), kind: "Go", run: () => navigate(q) });
  } else {
    lead.push({ label: `Search Kitsune for “${q}”`, sub: `kitsune://search?q=${q}`, kind: "Search", run: () => navigate(q) });
  }
  const base = [
    ...lead,
    ...state.tabs.filter((t) => t.title.toLowerCase().includes(low) || t.url.toLowerCase().includes(low)).slice(0, 3)
      .map((t) => ({ label: t.title, sub: t.url, kind: "Tab", run: () => { state.activeSpaceId = t.spaceId; state.activeId = t.id; closeOmniboxDropdown(); renderAll(); } })),
    ...state.bookmarks.filter((b) => b.title.toLowerCase().includes(low) || b.url.toLowerCase().includes(low)).slice(0, 3)
      .map((b) => ({ label: b.title, sub: b.url, kind: "Bookmark", run: () => navigate(b.url) })),
    ...state.history.filter((h) => h.title.toLowerCase().includes(low) || h.url.toLowerCase().includes(low)).slice(0, 3)
      .map((h) => ({ label: h.title, sub: h.url, kind: "History", run: () => navigate(h.url) })),
    ...allApis().filter((a) => a.name.toLowerCase().includes(low)).slice(0, 2)
      .map((a) => ({ label: a.name, sub: a.desc, kind: "API", run: () => { activeTab().mode = a.kind === "api" ? "reader" : "live"; navigate(a.url); } })),
  ];
  omniItems = base.slice(0, 8);
  omniSelIdx = -1;
  renderOmniboxItems();

  clearTimeout(omniTimer);
  if (q.length >= 2 && !q.startsWith("http") && !q.startsWith("/") && !q.startsWith("!")) {
    omniTimer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(q)}`);
        if (!res.ok) return;
        const data = await res.json();
        const sugs = (data.suggestions || []).slice(0, 4).map((s) => ({
          label: s.text, sub: `Search with Kitsune`, kind: "Search", run: () => navigate(s.text),
        }));
        if (document.activeElement === $("#top-url-input")) {
          omniItems = [...base.slice(0, 5), ...sugs];
          renderOmniboxItems();
        }
      } catch {}
    }, 180);
  }
}

// ---------- Find-in-Page ----------
let findHits = [];
let findIdx = -1;

function clearFindHighlights() {
  $$("mark.kf-hit").forEach((m) => {
    const p = m.parentNode;
    if (p) { p.replaceChild(document.createTextNode(m.textContent), m); p.normalize(); }
  });
  findHits = []; findIdx = -1;
  $("#find-count").textContent = "0/0";
}

function runFind(query) {
  clearFindHighlights();
  if (!query || query.length < 2) return;
  const target = ["#reader-mode-view", "#search-view", "#apis-view", "#bookmarks-view", "#history-view"].map((s) => $(s)).find((el) => el && !el.hidden);
  if (!target) { $("#find-count").textContent = "N/A"; return; }
  const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
  const low = query.toLowerCase();
  const nodes = [];
  let n;
  while ((n = walker.nextNode())) {
    if (n.nodeValue.toLowerCase().includes(low) && !n.parentElement.closest("script,style,input,button")) nodes.push(n);
    if (nodes.length > 200) break;
  }
  nodes.forEach((node) => {
    const idx = node.nodeValue.toLowerCase().indexOf(low);
    if (idx < 0) return;
    const range = document.createRange();
    range.setStart(node, idx);
    range.setEnd(node, idx + query.length);
    const mark = document.createElement("mark");
    mark.className = "kf-hit";
    try { range.surroundContents(mark); findHits.push(mark); } catch {}
  });
  if (findHits.length) { findIdx = 0; focusFindHit(); }
}

function focusFindHit() {
  if (!findHits.length) return;
  findHits.forEach((m, i) => m.classList.toggle("active", i === findIdx));
  findHits[findIdx].scrollIntoView({ block: "center", behavior: "smooth" });
  $("#find-count").textContent = `${findIdx + 1}/${findHits.length}`;
}

// ---------- Generic Form Dialog ----------
function openFormDialog(title, fields, onSubmit) {
  const dlg = $("#form-dialog");
  $("#form-dialog-title").textContent = title;
  $("#form-dialog-fields").innerHTML = fields.map((f) => `
    <label class="dlg-field">
      <span>${esc(f.label)}</span>
      ${f.type === "select"
        ? `<select name="${esc(f.name)}">${f.options.map((o) => `<option value="${esc(o.value)}" ${f.value === o.value ? "selected" : ""}>${esc(o.label)}</option>`).join("")}</select>`
        : `<input name="${esc(f.name)}" type="${f.type || "text"}" value="${esc(f.value || "")}" placeholder="${esc(f.placeholder || "")}" ${f.required ? "required" : ""}>`}
    </label>`).join("");
  dlg.showModal();
  const form = $("#form-dialog-el");
  form.onsubmit = (e) => {
    e.preventDefault();
    const vals = Object.fromEntries(new FormData(form).entries());
    dlg.close();
    onSubmit(vals);
  };
  $("#form-dialog-cancel").onclick = () => dlg.close();
}

// ---------- Wave 2: Collections, RSS Feed Reader, Pomodoro, Tasks, Daily Wiki, Overview ----------
function saveCurrentSpaceAsCollection() {
  const sp = state.spaces.find((s) => s.id === state.activeSpaceId);
  const tabs = spaceTabs(state.activeSpaceId).map((t) => ({ url: t.url, title: t.title, mode: t.mode || "live" }));
  openFormDialog("Save Space as Collection", [
    { name: "name", label: "Collection Name", value: `${sp?.name || "Space"} — ${new Date().toLocaleDateString()}`, required: true },
  ], ({ name }) => {
    state.collections.unshift({ id: uid("col"), name: name.trim(), tabs, created: Date.now() });
    saveCollections();
    toast(`Saved collection "${name.trim()}" (${tabs.length} tabs)`);
    if (activeTab().url === "kitsune://bookmarks") { state.bmView = "collections"; renderBookmarksPage(); }
  });
}

function restoreCollection(idx) {
  const c = state.collections[idx];
  if (!c) return;
  const spId = uid("sp");
  state.spaces.push({ id: spId, name: c.name.slice(0, 18), color: "#c084fc" });
  saveSpaces();
  c.tabs.forEach((t) => state.tabs.push(mkTab(t.url, t.title, spId, t.mode)));
  switchSpace(spId);
  toast(`Restored "${c.name}" into a new Space`);
}

let feedsLoadedOnce = false;
async function refreshAllFeeds() {
  const status = $("#feed-status");
  if (status) status.textContent = `Refreshing ${state.feeds.length} feeds…`;
  setLoading(true);
  const results = [];
  let okCt = 0;
  await Promise.allSettled(state.feeds.map(async (f) => {
    const r = await fetch(`/api/browse?url=${encodeURIComponent(f.url)}`);
    if (!r.ok) return;
    const d = await r.json();
    const xml = d.text || d.html || "";
    const parsed = parseFeedXml(xml, f.name);
    parsed.forEach((it) => { it.feedId = f.id; it.cat = f.cat || "Custom"; });
    if (parsed.length) okCt++;
    results.push(...parsed);
  }));
  setLoading(false);
  results.sort((a, b) => (Date.parse(b.pubDate) || 0) - (Date.parse(a.pubDate) || 0));
  state.feedItems = results;
  state.feedStats = { ok: okCt, total: state.feeds.length };
  feedsLoadedOnce = true;
  if (activeTab().url === "kitsune://feeds") renderFeedsList();
}

function renderFeedsPage() {
  const cats = ["All", ...new Set(state.feeds.map((f) => f.cat || "Custom"))];
  if (!cats.includes(state.activeFeedCat)) state.activeFeedCat = "All";
  const catChips = $("#feed-cat-chips");
  catChips.innerHTML = cats.map((c) => {
    const n = c === "All" ? state.feeds.length : state.feeds.filter((f) => (f.cat || "Custom") === c).length;
    return `<button class="sr-tab ${state.activeFeedCat === c ? "active" : ""}" data-fcat="${esc(c)}" type="button">${esc(c)} <span style="opacity:.6;font-size:10px">(${n})</span></button>`;
  }).join("");
  $$("[data-fcat]", catChips).forEach((b) => b.onclick = () => {
    state.activeFeedCat = b.dataset.fcat;
    state.activeFeedId = "all";
    renderFeedsPage();
  });

  const visibleFeeds = state.activeFeedCat === "All"
    ? state.feeds
    : state.feeds.filter((f) => (f.cat || "Custom") === state.activeFeedCat);
  const chips = $("#feed-chips");
  chips.innerHTML = [
    `<button class="sr-tab ${state.activeFeedId === "all" ? "active" : ""}" data-fid="all" type="button">All in ${esc(state.activeFeedCat)} (${visibleFeeds.length})</button>`,
    ...visibleFeeds.map((f) => `<button class="sr-tab ${state.activeFeedId === f.id ? "active" : ""}" data-fid="${esc(f.id)}" type="button" title="Right-click to remove feed">${esc(f.name)}</button>`),
  ].join("");
  $$("[data-fid]", chips).forEach((b) => {
    b.onclick = () => { state.activeFeedId = b.dataset.fid; renderFeedsPage(); };
    b.oncontextmenu = (e) => {
      e.preventDefault();
      if (b.dataset.fid === "all") return;
      if (confirm(`Remove feed "${b.textContent}"?`)) {
        state.feeds = state.feeds.filter((f) => f.id !== b.dataset.fid);
        state.activeFeedId = "all";
        saveFeeds(); renderFeedsPage();
      }
    };
  });
  if (!feedsLoadedOnce) refreshAllFeeds();
  else renderFeedsList();
}

function renderFeedsList() {
  const q = (state.feedQuery || "").trim().toLowerCase();
  const items = state.feedItems.filter((it) => {
    if (state.activeFeedCat !== "All" && (it.cat || "Custom") !== state.activeFeedCat) return false;
    if (state.activeFeedId !== "all" && it.feedId !== state.activeFeedId) return false;
    return !q || [it.title, it.desc, it.feed].join(" ").toLowerCase().includes(q);
  });
  const statTail = state.feedStats?.total ? ` · ${state.feedStats.ok}/${state.feedStats.total} feeds responded` : "";
  $("#feed-status").textContent = items.length ? `${items.length} article${items.length === 1 ? "" : "s"}${q ? ` matching “${q}”` : ""}${statTail}` : `No feed items match. Click ↻ Refresh All or adjust filter.${statTail}`;
  const el = $("#feed-list");
  el.innerHTML = items.slice(0, 100).map((it) => {
    const seen = state.history.some((h) => h.url === it.link);
    return `
    <div class="pv-row ${seen ? "visited" : ""}">
      <div class="pv-row-main" data-feed-rm="${esc(it.link)}">
        <strong>${tabIconHtml(it.link)}<span>${esc(it.title)}</span></strong>
        <span>${esc(it.feed)}${it.pubDate ? ` · ${esc(new Date(it.pubDate).toLocaleDateString() || it.pubDate)}` : ""}${seen ? " · read" : ""}</span>
        ${it.desc ? `<p>${esc(it.desc)}</p>` : ""}
      </div>
      <div class="pv-row-btns">
        <button class="api-btn" data-feed-split="${esc(it.link)}" type="button" title="Open in Split View">◫</button>
        <button class="api-btn" data-feed-rl="${esc(it.link)}" data-feed-title="${esc(it.title)}" type="button" title="Save to Reading List">＋ Read</button>
      </div>
    </div>`;
  }).join("") || `<div class="sr-empty">No articles loaded. Try adding another RSS/Atom feed or clicking ↻ Refresh All.</div>`;
  $$("[data-feed-rm]", el).forEach((x) => x.onclick = () => { activeTab().mode = "reader"; navigate(x.dataset.feedRm); });
  $$("[data-feed-split]", el).forEach((x) => x.onclick = () => openSplitWith(x.dataset.feedSplit, "live"));
  $$("[data-feed-rl]", el).forEach((x) => x.onclick = () => toggleReadLater(x.dataset.feedRl, x.dataset.feedTitle));
}

// Pomodoro Focus Timer
const POMO_PRESETS = [{ label: "25/5", focus: 25, brk: 5 }, { label: "50/10", focus: 50, brk: 10 }, { label: "15/3", focus: 15, brk: 3 }];
let pomoPresetIdx = 0;
let pomoTimer = null;
let pomoSecs = 25 * 60;
let pomoBreak = false;
function renderPomoWidget() {
  const mm = String(Math.floor(pomoSecs / 60)).padStart(2, "0");
  const ss = String(pomoSecs % 60).padStart(2, "0");
  const disp = $("#pomo-display");
  if (!disp) return;
  const preset = POMO_PRESETS[pomoPresetIdx % POMO_PRESETS.length];
  disp.textContent = `${mm}:${ss}`;
  const total = (pomoBreak ? preset.brk : preset.focus) * 60;
  const pct = Math.max(0, Math.min(100, ((total - pomoSecs) / total) * 100));
  const fill = $("#pomo-fill");
  if (fill) fill.style.width = `${pct}%`;
  $("#pomo-phase").textContent = pomoBreak ? "Break" : "Focus";
  $("#pomo-toggle").textContent = pomoTimer ? "Pause" : "Start";
  $("#pomo-mode").textContent = pomoBreak ? "Focus" : "Break";
  if ($("#pomo-preset")) $("#pomo-preset").textContent = preset.label;
  $("#pomo-sessions").textContent = `${state.pomoSessions} focus session${state.pomoSessions === 1 ? "" : "s"} completed`;
}
function togglePomo() {
  if (pomoTimer) { clearInterval(pomoTimer); pomoTimer = null; renderPomoWidget(); return; }
  pomoTimer = setInterval(() => {
    pomoSecs--;
    if (pomoSecs <= 0) {
      clearInterval(pomoTimer); pomoTimer = null;
      playSoftChime();
      const preset = POMO_PRESETS[pomoPresetIdx % POMO_PRESETS.length];
      if (!pomoBreak) { state.pomoSessions++; savePomo(); toast("Focus session complete! Take a break."); }
      else toast("Break over — ready to focus!");
      pomoBreak = !pomoBreak;
      pomoSecs = (pomoBreak ? preset.brk : preset.focus) * 60;
    }
    renderPomoWidget();
  }, 1000);
  renderPomoWidget();
}

// Quick Tasks Widget
function renderTodosWidget() {
  const list = $("#todo-list");
  if (!list) return;
  const doneCt = state.todos.filter((t) => t.done).length;
  $("#todo-count").textContent = `${doneCt}/${state.todos.length}`;
  const clrBtn = $("#todo-clear-done");
  if (clrBtn) clrBtn.hidden = doneCt === 0;
  list.innerHTML = state.todos.map((t, i) => `
    <div class="todo-row ${t.done ? "done" : ""}">
      <input type="checkbox" data-todo-chk="${i}" ${t.done ? "checked" : ""}>
      <span>${esc(t.text)}</span>
      <button class="todo-del" data-todo-del="${i}" type="button">×</button>
    </div>`).join("");
  $$("[data-todo-chk]", list).forEach((c) => c.onchange = () => {
    state.todos[Number(c.dataset.todoChk)].done = c.checked;
    saveTodos(); renderTodosWidget();
  });
  $$("[data-todo-del]", list).forEach((b) => b.onclick = () => {
    state.todos.splice(Number(b.dataset.todoDel), 1);
    saveTodos(); renderTodosWidget();
  });
}

// Daily Wikipedia Discovery Widget
async function loadDailyWiki() {
  const box = $("#wiki-daily-body");
  if (!box) return;
  box.innerHTML = `<p class="ntw-sub">Loading discovery…</p>`;
  try {
    const r = await fetch(`/api/browse?url=${encodeURIComponent("https://en.wikipedia.org/api/rest_v1/page/random/summary")}`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const d = await r.json();
    const sum = JSON.parse(d?.text || "{}");
    const pageUrl = sum.content_urls?.desktop?.page || "https://en.wikipedia.org/";
    box.innerHTML = `
      <strong>${esc(sum.title || "Wikipedia")}</strong>
      <p style="margin:0">${esc((sum.extract || "").slice(0, 175))}${sum.extract?.length > 175 ? "…" : ""}</p>
      <div style="display:flex;gap:6px;margin-top:4px">
        <button class="api-btn primary" id="wiki-open-rm" type="button">Read</button>
        <button class="api-btn" id="wiki-save-rl" type="button">＋ Read Later</button>
      </div>`;
    $("#wiki-open-rm").onclick = () => { activeTab().mode = "reader"; navigate(pageUrl); };
    $("#wiki-save-rl").onclick = () => toggleReadLater(pageUrl, sum.title, sum.extract || "");
  } catch {
    box.innerHTML = `<p class="ntw-sub">Could not reach Wikipedia right now.</p>`;
  }
}

// Visual Tab Overview Grid Modal (Alt+O)
function openTabOverview() {
  const dlg = $("#overview-dialog");
  const grid = $("#overview-grid");
  const searchIn = $("#ov-search");
  const paintGrid = () => {
    const q = (searchIn.value || "").trim().toLowerCase();
    const list = state.tabs.filter((t) => !q || t.title.toLowerCase().includes(q) || t.url.toLowerCase().includes(q) || (state.spaces.find((s) => s.id === t.spaceId)?.name || "").toLowerCase().includes(q));
    grid.innerHTML = list.map((t) => {
      const sp = state.spaces.find((s) => s.id === t.spaceId);
      return `<div class="ov-card ${t.id === state.activeId ? "active" : ""}" data-ov-tab="${esc(t.id)}">
        <div class="ov-card-top">
          <span class="ov-space"><span class="space-dot" style="background:${esc(sp?.color || "#f2a057")}"></span>${esc(sp?.name || "Space")}</span>
          <button class="ov-close" data-ov-close="${esc(t.id)}" type="button" title="Close tab">×</button>
        </div>
        <div class="ov-card-title">${tabIconHtml(t.url)}<span>${esc(t.title)}</span></div>
        <small>${esc(t.url)}</small>
      </div>`;
    }).join("") || `<div class="sr-empty" style="grid-column:1/-1">No open tabs match “${esc(q)}”.</div>`;
    $$("[data-ov-tab]", grid).forEach((c) => c.onclick = (e) => {
      if (e.target.closest("[data-ov-close]")) return;
      const t = state.tabs.find((x) => x.id === c.dataset.ovTab);
      if (t) { state.activeSpaceId = t.spaceId; state.activeId = t.id; dlg.close(); renderAll(); }
    });
    $$("[data-ov-close]", grid).forEach((b) => b.onclick = (e) => {
      e.stopPropagation();
      closeTab(b.dataset.ovClose);
      paintGrid();
    });
  };
  searchIn.value = "";
  searchIn.oninput = paintGrid;
  paintGrid();
  $("#ov-save-col").onclick = () => { dlg.close(); saveCurrentSpaceAsCollection(); };
  $("#ov-close").onclick = () => dlg.close();
  if (!dlg.open) dlg.showModal();
  searchIn.focus();
}

// ---------- Wire All Events ----------
function wire() {
  renderAll();
  $("#br-frame").addEventListener("load", () => setLoading(false));

  setInterval(() => {
    if (activeTab().url === "kitsune://newtab") {
      $("#nt-clock").textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
  }, 15000);

  $$("#pinned-grid [data-nav], .sb-link-head[data-nav], .sb-foot-btn[data-nav]").forEach((b) => {
    b.onclick = () => navigate(b.dataset.nav);
    if (b.getAttribute("role") === "button") {
      b.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); navigate(b.dataset.nav); } };
    }
  });
  $$(".bang-chip").forEach((b) => b.onclick = () => { const inp = $("#nt-search-input"); inp.value = b.dataset.bang; inp.focus(); });

  $("#top-omni-form").onsubmit = (e) => {
    e.preventDefault();
    if (omniSelIdx >= 0 && omniItems[omniSelIdx]) { omniItems[omniSelIdx].run(); return; }
    navigate($("#top-url-input").value);
  };
  $("#top-url-input").addEventListener("input", (e) => updateOmniboxSuggestions(e.target.value));
  $("#top-url-input").addEventListener("blur", () => setTimeout(closeOmniboxDropdown, 140));
  $("#top-url-input").addEventListener("keydown", (e) => {
    if (!omniItems.length || $("#top-suggest").hidden) return;
    if (e.key === "ArrowDown") { e.preventDefault(); omniSelIdx = (omniSelIdx + 1) % omniItems.length; renderOmniboxItems(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); omniSelIdx = (omniSelIdx - 1 + omniItems.length) % omniItems.length; renderOmniboxItems(); }
    else if (e.key === "Escape") closeOmniboxDropdown();
  });
  $("#top-bm-btn").onclick = () => $("#bm-toggle-btn").click();
  $("#copy-url-btn").onclick = () => { const t = activeTab(); if (t?.url) navigator.clipboard?.writeText(t.url).then(() => toast("Copied URL"), () => toast("Couldn't copy.")); };

  $("#nt-search-input").addEventListener("blur", () => setTimeout(() => { $("#nt-suggest").hidden = true; }, 160));
  $("#nt-search-input").addEventListener("keydown", (e) => { if (e.key === "Escape") $("#nt-suggest").hidden = true; });

  $("#nt-search-form").onsubmit = (e) => { e.preventDefault(); $("#nt-suggest").hidden = true; navigate($("#nt-search-input").value); };
  $("#sr-form").onsubmit = (e) => {
    e.preventDefault();
    const cur = parseSearchUrl(activeTab().url);
    navigate(`kitsune://search?q=${encodeURIComponent($("#sr-input").value.trim())}&tab=${encodeURIComponent(cur?.tab || "web")}`);
  };
  $$(".sr-tab", $("#sr-tabs")).forEach((b) => b.onclick = () => {
    const cur = parseSearchUrl(activeTab().url);
    navigate(`kitsune://search?q=${encodeURIComponent(cur?.q || $("#sr-input").value.trim())}&tab=${encodeURIComponent(b.dataset.srTab)}`);
  });

  // Live New Tab autocomplete
  let sugT = 0;
  $("#nt-search-input").oninput = () => {
    const q = $("#nt-search-input").value.trim();
    const box = $("#nt-suggest");
    clearTimeout(sugT);
    if (q.length < 2 || /^https?:\/\//i.test(q) || q.startsWith("/") || q.startsWith("!")) { box.hidden = true; return; }
    sugT = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(q)}`);
        if (!res.ok) return;
        const data = await res.json();
        const list = data.suggestions || [];
        if (!list.length) { box.hidden = true; return; }
        box.innerHTML = list.map((s) => `<button class="sug-row" type="button" data-sug="${esc(s.text)}"><strong>${esc(s.text)}</strong><span>${esc(s.source || "web")}</span></button>`).join("");
        box.hidden = false;
        $$("[data-sug]", box).forEach((b) => b.onclick = () => { box.hidden = true; navigate(b.dataset.sug); });
      } catch { box.hidden = true; }
    }, 180);
  };

  // Spaces, tabs, sidebar controls
  $("#add-space-btn").onclick = () => openFormDialog("Create New Space", [
    { name: "name", label: "Space Name", placeholder: "e.g. Reading, Study, Work", required: true },
    { name: "color", label: "Color", type: "select", options: [
      { value: "#f2a057", label: "Amber" }, { value: "#60a5fa", label: "Sky" },
      { value: "#f48fb1", label: "Sakura" }, { value: "#6ee7b7", label: "Mint" },
      { value: "#c084fc", label: "Violet" },
    ] },
  ], ({ name, color }) => {
    const s = { id: uid("sp"), name: name.trim(), color };
    state.spaces.push(s);
    saveSpaces();
    switchSpace(s.id);
    toast(`Created space: ${s.name}`);
  });

  $("#new-tab-btn").onclick = () => addTab();
  $("#nt-open-ov-btn").onclick = openTabOverview;
  $("#tab-sort-btn").onclick = (e) => {
    e.stopPropagation();
    const r = e.currentTarget.getBoundingClientRect();
    showGenericCtxMenu([
      { label: "Sort Tabs by Domain", run: sortSpaceTabsByDomain },
      { label: "Close Duplicate Tabs", run: dedupeSpaceTabs },
      { label: "Copy Space Tabs as Markdown", run: () => {
        const md = spaceTabs(state.activeSpaceId).map((t) => `- [${t.title}](${t.url})`).join("\n");
        navigator.clipboard?.writeText(md).then(() => toast(`Copied ${spaceTabs(state.activeSpaceId).length} tab links`), () => toast("Couldn't copy."));
      } },
      { label: "Save Space as Collection", run: saveCurrentSpaceAsCollection },
      { sep: true },
      { label: "Tab Overview Grid", run: openTabOverview },
    ], r.left, r.bottom + 4);
  };
  $("#reopen-tab-btn").onclick = reopenClosedTab;
  $("#reopen-tab-btn").oncontextmenu = (e) => {
    e.preventDefault();
    if (!state.closedTabs.length) { toast("No recently closed tabs"); return; }
    const r = e.currentTarget.getBoundingClientRect();
    showGenericCtxMenu(
      state.closedTabs.slice(0, 10).map((t, i) => ({
        label: `↺ ${t.title || friendlyTitle(t.url)}`,
        run: () => {
          const [picked] = state.closedTabs.splice(i, 1);
          saveClosed();
          if (picked) { const nt = { ...picked, id: uid("tab"), spaceId: state.activeSpaceId }; state.tabs.push(nt); state.activeId = nt.id; renderAll(); }
        },
      })),
      r.left, r.bottom + 4
    );
  };
  $("#tab-filter-btn").onclick = () => {
    const inp = $("#tab-filter-input");
    inp.hidden = !inp.hidden;
    if (!inp.hidden) inp.focus();
    else { inp.value = ""; state.tabFilter = ""; renderAll(); }
  };
  $("#tab-filter-input").oninput = (e) => { state.tabFilter = e.target.value; renderAll(); };
  $("#sb-toggle-btn").onclick = () => {
    $("#br-shell").classList.toggle("sb-closed");
    const sbClosed = $("#br-shell").classList.contains("sb-closed") || !!state.prefs.zen;
    $("#sb-scrim").hidden = sbClosed || window.innerWidth > 820;
  };
  $("#sb-scrim").onclick = () => { $("#br-shell").classList.add("sb-closed"); $("#sb-scrim").hidden = true; };
  $("#zen-btn").onclick = () => { state.prefs.zen = !state.prefs.zen; savePrefs(); renderAll(); toast(state.prefs.zen ? "Zen Mode on (Alt+Z to exit)" : "Zen Mode off"); };
  $("#frame-note-close").onclick = () => { $("#frame-note").hidden = true; };
  $("#fn-proxy").onclick = () => { activeTab().mode = "live"; $("#br-frame").dataset.loadedUrl = ""; renderAll(); };
  $("#fn-reader").onclick = () => { activeTab().mode = "reader"; renderAll(); };
  $("#fn-ext").onclick = () => { const u = activeTab()?.url; if (u) window.open(u, "_blank", "noopener"); };

  $("#nav-back").onclick = () => { const t = activeTab(); if (t.idx > 0) { t.idx--; navigate(t.history[t.idx], false); } };
  $("#nav-fwd").onclick = () => { const t = activeTab(); if (t.idx < t.history.length - 1) { t.idx++; navigate(t.history[t.idx], false); } };
  const showHistStack = (e, dir) => {
    const t = activeTab();
    const hist = t.history || [t.url];
    const items = [];
    if (dir === "back") {
      for (let i = (t.idx || 0) - 1; i >= 0; i--) items.push({ label: friendlyTitle(hist[i]), run: () => { t.idx = i; navigate(hist[i], false); } });
    } else {
      for (let i = (t.idx || 0) + 1; i < hist.length; i++) items.push({ label: friendlyTitle(hist[i]), run: () => { t.idx = i; navigate(hist[i], false); } });
    }
    if (!items.length) return;
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    showGenericCtxMenu(items.slice(0, 12), r.left, r.bottom + 4);
  };
  $("#nav-back").oncontextmenu = (e) => showHistStack(e, "back");
  $("#nav-fwd").oncontextmenu = (e) => showHistStack(e, "fwd");
  $("#nav-reload").onclick = () => { $("#br-frame").dataset.loadedUrl = ""; renderAll(); };
  $("#nav-home").onclick = () => navigate("kitsune://newtab");

  $("#bm-toggle-btn").onclick = () => {
    const t = activeTab();
    if (t.url === "kitsune://newtab") return;
    const i = state.bookmarks.findIndex((b) => b.url === t.url);
    if (i >= 0) { state.bookmarks.splice(i, 1); toast("Bookmark removed"); }
    else { state.bookmarks.push({ title: t.title, url: t.url, folder: "General" }); toast("Bookmarked"); }
    saveBookmarks(); renderAll();
  };
  $("#read-later-btn").onclick = () => {
    const t = activeTab();
    toggleReadLater(t.url, state.lastArticle?.title || t.title, state.lastArticle?.plain?.slice(0, 260) || "");
  };

  $("#clear-history-btn").onclick = () => { state.history = []; saveHistory(); renderNewTab(); toast("History cleared"); };
  $("#hist-clear-all-btn").onclick = () => { if (confirm("Clear all browsing history?")) { state.history = []; saveHistory(); renderHistoryPage(); toast("History cleared"); } };

  $("#theme-btn").onclick = () => {
    const i = THEMES.findIndex((t) => t.id === state.prefs.theme);
    state.prefs.theme = THEMES[(i + 1) % THEMES.length].id;
    savePrefs(); renderAll();
    toast(`Theme: ${state.prefs.theme}`);
  };

  // Add shortcut / bookmark / custom API buttons
  $("#add-dial-btn").onclick = () => openFormDialog("Add Speed Dial Shortcut", [
    { name: "title", label: "Title", required: true, placeholder: "e.g. MDN Docs" },
    { name: "url", label: "URL or Path", required: true, placeholder: "https://developer.mozilla.org" },
    { name: "icon", label: "Emoji Icon", value: "🔗" },
    { name: "sub", label: "Subtitle", placeholder: "Short description" },
  ], (v) => { state.speedDial.push(v); saveSpeedDial(); renderNewTab(); toast("Shortcut added"); });

  $("#bm-add-btn").onclick = () => openFormDialog("Add Bookmark", [
    { name: "title", label: "Title", required: true },
    { name: "url", label: "URL", required: true, placeholder: "https://…" },
    { name: "folder", label: "Folder", value: "Research" },
  ], (v) => { state.bookmarks.push(v); saveBookmarks(); renderAll(); toast("Bookmark added"); });

  $("#bm-export-btn").onclick = () => {
    downloadFile("kitsune-bookmarks.json", JSON.stringify({ bookmarks: state.bookmarks, readingList: state.readingList }, null, 2), "application/json");
    toast("Exported bookmarks");
  };
  $("#bm-import-input").onchange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(String(reader.result));
        let added = 0;
        if (Array.isArray(d.bookmarks)) {
          const seen = new Set(state.bookmarks.map((b) => b.url));
          for (const b of d.bookmarks) { if (b?.url && !seen.has(b.url)) { state.bookmarks.push(b); seen.add(b.url); added++; } }
          saveBookmarks();
        }
        if (Array.isArray(d.readingList)) {
          const seenRl = new Set(state.readingList.map((r) => r.url));
          for (const r of d.readingList) { if (r?.url && !seenRl.has(r.url)) { state.readingList.push(r); seenRl.add(r.url); added++; } }
          saveReadingList();
        }
        renderAll();
        toast(added ? `Imported ${added} new item${added === 1 ? "" : "s"}` : "No new items found");
      } catch { toast("Invalid bookmarks JSON"); }
      e.target.value = "";
    };
    reader.readAsText(file);
  };

  $("#api-add-btn").onclick = () => openFormDialog("Add Custom Open API", [
    { name: "name", label: "API Name", required: true, placeholder: "e.g. Cat Facts" },
    { name: "url", label: "Endpoint URL", required: true, placeholder: "https://api.example.com/data" },
    { name: "desc", label: "Description", placeholder: "What does it return?" },
    { name: "kind", label: "Kind", type: "select", options: [{ value: "api", label: "JSON API" }, { value: "web", label: "Web Page" }] },
    { name: "cat", label: "Category", value: "Custom" },
  ], (v) => { state.customApis.unshift(v); saveCustomApis(); renderApisView(); toast(`Added ${v.name}`); });

  $("#api-show-all-btn").onclick = () => { state.apiShowAll = true; renderApisList(); };
  $("#api-surprise-btn").onclick = () => {
    const pool = allApis().filter((a) => a.kind === "api");
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    previewApiModal(pick);
  };
  $("#api-ping-batch-btn").onclick = async () => {
    const btns = $$("[data-api-ping]", $("#apis-grid")).slice(0, 12);
    if (!btns.length) { toast("No JSON APIs visible"); return; }
    toast(`Pinging ${btns.length} endpoints…`);
    let ok = 0;
    await Promise.all(btns.map(async (b) => {
      const api = currentFilteredApis[Number(b.dataset.apiPing)];
      if (await pingApiBtn(b, api)) ok++;
    }));
    toast(`Health check: ${ok}/${btns.length} reachable`);
  };

  // Rendering modes
  const setMode = (m) => { activeTab().mode = m; $("#br-frame").dataset.loadedUrl = ""; renderAll(); };
  $("#mode-live-btn").onclick = () => setMode("live");
  $("#mode-reader-btn").onclick = () => setMode("reader");
  $("#mode-direct-btn").onclick = () => setMode("direct");

  // Wayback Machine
  $("#wayback-btn").onclick = async () => {
    const u = activeTab()?.url || "";
    if (!/^https?:\/\//i.test(u)) return;
    toast("Checking Wayback Machine…");
    try {
      const r = await fetch(`/api/browse?url=${encodeURIComponent("https://archive.org/wayback/available?url=" + encodeURIComponent(u))}`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const d = await r.json();
      const body = d?.text ? JSON.parse(d.text) : d;
      const snap = body?.archived_snapshots?.closest?.url;
      if (snap) { navigate(snap); toast("Loaded Wayback snapshot"); }
      else toast("No Wayback snapshot found");
    } catch { toast("Wayback check unavailable"); }
  };

  // Reader Mode toolbar
  const RM_WIDTHS = [620, 760, 960];
  const RM_LEADS = [1.55, 1.78, 2.08];
  const RM_LEAD_NAMES = ["Compact", "Comfort", "Airy"];
    const applyRmStyle = () => {
    const art = $("#rm-article");
    art.style.fontSize = `${Math.round((state.prefs.rmSize || 19) * ((state.prefs.zoom || 100) / 100))}px`;
    art.style.fontFamily = state.prefs.rmFont === "sans" ? "var(--font-ui)" : "var(--font-serif)";
    art.style.maxWidth = `${RM_WIDTHS[(state.prefs.rmWidthIdx ?? 1) % RM_WIDTHS.length]}px`;
    art.style.lineHeight = String(RM_LEADS[(state.prefs.rmLeadIdx ?? 1) % RM_LEADS.length]);
    $("#rm-font").textContent = state.prefs.rmFont === "sans" ? "Sans" : "Serif";
    $("#rm-lead").textContent = RM_LEAD_NAMES[(state.prefs.rmLeadIdx ?? 1) % RM_LEAD_NAMES.length];
  };
  $("#rm-lead").onclick = () => {
    state.prefs.rmLeadIdx = ((state.prefs.rmLeadIdx ?? 1) + 1) % RM_LEADS.length;
    savePrefs(); applyRmStyle();
    toast(`Line spacing: ${RM_LEAD_NAMES[state.prefs.rmLeadIdx]}`);
  };
  $("#rm-dec").onclick = () => { state.prefs.rmSize = Math.max(14, (state.prefs.rmSize || 19) - 2); savePrefs(); applyRmStyle(); applyZoom(); };
  $("#rm-inc").onclick = () => { state.prefs.rmSize = Math.min(30, (state.prefs.rmSize || 19) + 2); savePrefs(); applyRmStyle(); applyZoom(); };
  $("#rm-font").onclick = () => { state.prefs.rmFont = state.prefs.rmFont === "sans" ? "serif" : "sans"; savePrefs(); applyRmStyle(); };
  const RM_PAPERS = ["theme", "sepia", "paper", "ink"];
  $("#rm-paper").onclick = () => {
    const idx = RM_PAPERS.indexOf(state.prefs.rmPaper || "theme");
    state.prefs.rmPaper = RM_PAPERS[(idx + 1) % RM_PAPERS.length];
    savePrefs(); renderAll();
  };
  $("#rm-width").onclick = () => {
    state.prefs.rmWidthIdx = ((state.prefs.rmWidthIdx ?? 1) + 1) % RM_WIDTHS.length;
    savePrefs(); applyRmStyle();
    toast(`Width: ${["Narrow", "Comfort", "Wide"][state.prefs.rmWidthIdx]}`);
  };
  $("#rm-bm").onclick = () => $("#bm-toggle-btn").click();
  $("#rm-outline-btn").onclick = () => {
    const ol = $("#rm-outline");
    ol.hidden = !ol.hidden;
    if (ol.hidden) return;
    const headings = $$("h1, h2, h3", $("#rm-article"));
    const terms = extractTopTerms(state.lastArticle?.plain || "", 10);
    ol.innerHTML = `
      <div class="ntw-head"><strong>Article Outline &amp; Key Terms</strong><span class="ntw-sub">${headings.length} headings</span></div>
      <div class="rm-outline-links">${headings.length ? headings.slice(0, 24).map((h, i) => `<button class="rm-ol-btn" data-ol-idx="${i}" type="button">${esc(h.textContent.trim().slice(0, 44))}</button>`).join("") : `<span class="ntw-sub">No headings detected.</span>`}</div>
      ${terms.length ? `<div class="rm-terms">${terms.map((t) => `<button type="button" class="rm-term" data-ol-term="${esc(t.word)}" title="Find “${esc(t.word)}” in article">${esc(t.word)} ×${t.count}</button>`).join("")}</div>` : ""}`;
    $$("[data-ol-idx]", ol).forEach((b) => b.onclick = () => headings[Number(b.dataset.olIdx)]?.scrollIntoView({ behavior: "smooth", block: "start" }));
    $$("[data-ol-term]", ol).forEach((b) => b.onclick = () => {
      $("#find-bar").hidden = false;
      $("#find-input").value = b.dataset.olTerm;
      runFind(b.dataset.olTerm);
    });
  };
  $("#rm-cite-btn").onclick = () => {
    const a = state.lastArticle || { title: activeTab().title, url: activeTab().url, host: "" };
    const cites = buildCitations(a);
    const dlg = $("#cite-dialog");
    const body = $("#cite-body");
    body.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <h3 style="margin:0">Cite Source</h3>
        <button class="pill-btn sm" id="cite-close" type="button">Close</button>
      </div>
      ${cites.map((c, i) => `
        <div class="cite-row">
          <div class="cite-row-head"><span>${esc(c.label)}</span><button class="api-btn" data-cite-copy="${i}" type="button">Copy</button></div>
          <pre>${esc(c.text)}</pre>
        </div>`).join("")}`;
    $$("[data-cite-copy]", body).forEach((b) => b.onclick = () => {
      const cite = cites[Number(b.dataset.citeCopy)];
      if (cite) navigator.clipboard?.writeText(cite.text).then(() => toast(`Copied ${cite.label} citation`), () => toast("Couldn't copy."));
    });
    $("#cite-close").onclick = () => dlg.close();
    dlg.showModal();
  };
  $("#reader-mode-view").addEventListener("scroll", (e) => {
    const el = e.target;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const pct = Math.min(100, Math.round((el.scrollTop / max) * 100));
    $("#rm-progress-fill").style.width = `${pct}%`;
    const pill = $("#rm-pct-pill");
    pill.hidden = pct === 0;
    pill.textContent = `${pct}%`;
    const minsLeft = state.lastArticle?.mins ? Math.max(0, Math.ceil(state.lastArticle.mins * (1 - pct / 100))) : 0;
    $("#st-rm-pct").textContent = minsLeft > 0 ? `${pct}% · ~${minsLeft}m left` : `${pct}% read`;
  });
  // Status bar quick actions & zoom
  $("#st-url").onclick = () => { const u = activeTab()?.url; if (u) navigator.clipboard?.writeText(u).then(() => toast("Copied current URL"), () => toast("Couldn't copy.")); };
  $("#st-zoom-out").onclick = () => { state.prefs.zoom = Math.max(80, (state.prefs.zoom || 100) - 10); savePrefs(); applyZoom(); };
  $("#st-zoom-in").onclick = () => { state.prefs.zoom = Math.min(140, (state.prefs.zoom || 100) + 10); savePrefs(); applyZoom(); };
  $("#st-zoom-val").onclick = () => { state.prefs.zoom = 100; savePrefs(); applyZoom(); toast("Zoom reset to 100%"); };
  $("#st-zen").onclick = () => $("#zen-btn").click();
  $("#st-shield").onclick = () => navigate("kitsune://settings");
  $$(".br-statusbar [data-nav]").forEach((b) => b.onclick = () => navigate(b.dataset.nav));
  $("#rm-clip").onclick = () => {
    const sel = String(window.getSelection() || "").trim();
    const a = state.lastArticle;
    if (!a) return;
    addClip(a.title, a.url, sel || a.plain.slice(0, 260));
    state.notesOpen = true; state.notesTab = "clips"; renderNotesDrawer();
  };
  $("#rm-copy").onclick = () => {
    if (!state.lastArticle?.plain) return;
    navigator.clipboard?.writeText(state.lastArticle.plain).then(() => toast(state.lastArticle.isJson ? "Copied JSON" : "Copied clean article text"), () => toast("Couldn't copy."));
  };
  $("#rm-copy-md").onclick = () => {
    const a = state.lastArticle;
    if (!a?.plain) return;
    const md = a.isJson ? "```json\n" + a.plain + "\n```" : `# ${a.title}\n\nSource: ${a.url}\n\n${a.plain}`;
    navigator.clipboard?.writeText(md).then(() => toast("Copied as Markdown"), () => toast("Couldn't copy."));
  };
  $("#rm-export").onclick = () => {
    if (!state.lastArticle) return;
    const a = state.lastArticle;
    const slug = (a.title || "article").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 48);
    if (a.isJson) { downloadFile(`${slug}.json`, a.plain, "application/json"); toast("Saved JSON file"); }
    else { downloadFile(`${slug}.md`, `# ${a.title}\n\nSource: ${a.url}\n\n${a.plain}`, "text/markdown;charset=utf-8"); toast("Saved Markdown article"); }
  };
  $("#rm-print").onclick = () => window.print();
  $("#rm-to-studio").onclick = () => {
    if (!state.lastArticle) return;
    try {
      const drafts = JSON.parse(localStorage.getItem("kitsuneStudio.drafts") || "[]");
      drafts.unshift({
        id: `d-${Date.now()}`,
        title: state.lastArticle.title,
        body: `> Saved from Kitsune Browser: ${state.lastArticle.url}\n\n${state.lastArticle.plain.slice(0, 24000)}`,
        updated: Date.now(),
      });
      localStorage.setItem("kitsuneStudio.drafts", JSON.stringify(drafts));
      toast("Sent to Kitsune Studio!");
    } catch { toast("Could not save to Studio"); }
  };
  let ttsActive = false;
  $("#rm-tts").onclick = () => {
    if (!("speechSynthesis" in window)) { toast("Speech unavailable"); return; }
    if (ttsActive) { speechSynthesis.cancel(); ttsActive = false; $("#rm-tts").classList.remove("active"); return; }
    if (!state.lastArticle?.plain) return;
    ttsActive = true; $("#rm-tts").classList.add("active");
    const u = new SpeechSynthesisUtterance(state.lastArticle.plain.slice(0, 6000));
    u.onend = () => { ttsActive = false; $("#rm-tts").classList.remove("active"); };
    speechSynthesis.speak(u);
  };

  // Split View controls
  $("#split-btn").onclick = () => { state.split.open = !state.split.open; saveSplit(); renderSplitPane(); };
  $("#split-close-btn").onclick = () => { state.split.open = false; saveSplit(); renderSplitPane(); };
  $("#split-omni-form").onsubmit = (e) => { e.preventDefault(); openSplitWith($("#split-url-input").value, $("#split-mode-sel").value); };
  $("#split-mode-sel").onchange = (e) => { state.split.mode = e.target.value; $("#split-frame").dataset.loadedUrl = ""; saveSplit(); renderSplitPane(); };
  $("#split-pop-btn").onclick = () => { const u = state.split.url; state.split.open = false; saveSplit(); addTab(u); };
  $("#split-reload-btn").onclick = () => { $("#split-frame").dataset.loadedUrl = ""; renderSplitPane(); toast("Reloaded split pane"); };
  $("#split-swap-btn").onclick = () => {
    const left = activeTab().url;
    const right = state.split.url;
    if (!left.startsWith("kitsune://")) state.split.url = left;
    saveSplit();
    navigate(right);
  };
  // Floating Scroll-to-Top pill for long views
  const scrollTopBtn = $("#scroll-top-btn");
  const getActiveScroller = () => ["#reader-mode-view", "#search-view", "#apis-view", "#bookmarks-view", "#history-view", "#feeds-view", "#newtab-view", "#settings-view", "#tools-view"].map((s) => $(s)).find((el) => el && !el.hidden);
  ["#reader-mode-view", "#search-view", "#apis-view", "#bookmarks-view", "#history-view", "#feeds-view", "#newtab-view", "#settings-view", "#tools-view"].forEach((s) => {
    const el = $(s);
    if (el) el.addEventListener("scroll", () => { scrollTopBtn.hidden = el.scrollTop < 380; }, { passive: true });
  });
  scrollTopBtn.onclick = () => {
    const el = getActiveScroller();
    if (el) el.scrollTo({ top: 0, behavior: "smooth" });
  };
  // Draggable Split Resizer (double-click to reset 50/50)
  let resizing = false;
  $("#split-resizer").addEventListener("pointerdown", () => { resizing = true; $("#split-resizer").classList.add("dragging"); });
  $("#split-resizer").addEventListener("dblclick", () => {
    state.split.widthPct = 48;
    $("#split-pane").style.width = "48%";
    saveSplit();
    toast("Split panes reset 50/50");
  });
  window.addEventListener("pointermove", (e) => {
    if (!resizing) return;
    const rect = $("#br-body").getBoundingClientRect();
    const pct = ((rect.right - e.clientX - (state.notesOpen ? 320 : 0)) / rect.width) * 100;
    state.split.widthPct = Math.min(72, Math.max(24, pct));
    $("#split-pane").style.width = `${state.split.widthPct}%`;
  });
  const stopResize = () => {
    if (resizing) { resizing = false; $("#split-resizer").classList.remove("dragging"); saveSplit(); }
  };
  window.addEventListener("pointerup", stopResize);
  window.addEventListener("pointercancel", stopResize);

  // Notes Drawer
  $("#notes-btn").onclick = () => { state.notesOpen = !state.notesOpen; renderNotesDrawer(); };
  $("#nd-close").onclick = () => { state.notesOpen = false; renderNotesDrawer(); };
  $$("[data-ndt]").forEach((b) => b.onclick = () => { state.notesTab = b.dataset.ndt; renderNotesDrawer(); });
  $("#nd-textarea").oninput = (e) => {
    state.notes = e.target.value;
    saveNotes();
    $("#nd-stats").textContent = `${state.notes.length} chars · ${state.notes.trim() ? state.notes.trim().split(/\s+/).length : 0} words`;
    if ($("#nt-notes-input") && document.activeElement !== $("#nt-notes-input")) $("#nt-notes-input").value = state.notes;
  };
  $("#nt-notes-input").oninput = (e) => {
    state.notes = e.target.value;
    saveNotes();
    $("#nt-notes-meta").textContent = state.notes.trim() ? `${state.notes.trim().split(/\s+/).length} words · synced` : "Auto-saved locally";
    if (state.notesOpen) $("#nd-textarea").value = state.notes;
  };
  $("#nt-notes-open-btn").onclick = () => { state.notesOpen = true; state.notesTab = "scratch"; renderNotesDrawer(); };
  $("#nd-export").onclick = () => {
    const clipMd = state.clips.map((c) => `- [${c.title}](${c.url})${c.text ? `\n  > ${c.text}` : ""}`).join("\n");
    const md = `# Kitsune Browser Notes\n\n${state.notes || "_No scratchpad notes yet._"}\n${clipMd ? `\n## Saved Clips\n${clipMd}\n` : ""}`;
    downloadFile(`kitsune-notes-${new Date().toISOString().slice(0, 10)}.md`, md, "text/markdown;charset=utf-8");
    toast("Exported notes as Markdown");
  };
  $("#nd-copy").onclick = () => navigator.clipboard?.writeText(state.notes).then(() => toast("Notes copied"), () => toast("Couldn't copy."));
  $("#nd-clear").onclick = () => { if (confirm("Clear scratchpad?")) { state.notes = ""; saveNotes(); renderNotesDrawer(); } };
  $("#nd-clip-page").onclick = () => {
    const t = activeTab();
    addClip(t.title, t.url, state.lastArticle?.plain?.slice(0, 220) || "");
  };
  $("#nd-send-studio").onclick = () => {
    try {
      const drafts = JSON.parse(localStorage.getItem("kitsuneStudio.drafts") || "[]");
      const clipMd = state.clips.map((c) => `- [${c.title}](${c.url})${c.text ? `\n  > ${c.text}` : ""}`).join("\n");
      drafts.unshift({
        id: `d-${Date.now()}`,
        title: `Browser Notes — ${new Date().toLocaleDateString()}`,
        body: `${state.notes}\n\n${clipMd ? `## Clips\n${clipMd}` : ""}`.trim(),
        updated: Date.now(),
      });
      localStorage.setItem("kitsuneStudio.drafts", JSON.stringify(drafts));
      toast("Notes sent to Kitsune Studio!");
    } catch { toast("Could not send to Studio"); }
  };

  // Find-in-Page
  const openFind = () => { $("#find-bar").hidden = false; $("#find-input").focus(); $("#find-input").select(); };
  const closeFind = () => { $("#find-bar").hidden = true; clearFindHighlights(); };
  $("#find-input").oninput = (e) => runFind(e.target.value);
  $("#find-prev").onclick = () => { if (findHits.length) { findIdx = (findIdx - 1 + findHits.length) % findHits.length; focusFindHit(); } };
  $("#find-next").onclick = () => { if (findHits.length) { findIdx = (findIdx + 1) % findHits.length; focusFindHit(); } };
  $("#find-close").onclick = closeFind;
  $("#find-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); (e.shiftKey ? $("#find-prev") : $("#find-next")).click(); }
    else if (e.key === "Escape") closeFind();
  });

  // Open Graph Info Dialog
  $("#info-btn").onclick = async () => {
    const u = activeTab()?.url;
    if (!u) return;
    const dlg = $("#info-dialog"), body = $("#info-body");
    body.innerHTML = `<p>Fetching Open Graph preview for <strong>${esc(u)}</strong>…</p>`;
    dlg.showModal();
    try {
      const r = await fetch(`/api/browse/preview?url=${encodeURIComponent(u)}`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const d = await r.json();
      body.innerHTML = `
        ${d.image ? `<img src="${esc(d.image)}" alt="">` : ""}
        <h3>${esc(d.title || friendlyTitle(u))}</h3>
        <p>${esc(d.description || "No description provided by this site.")}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;font-family:var(--font-mono);font-size:11px;color:var(--ink-faint)">
          <span>${esc(d.site || friendlyTitle(u))}</span>
          <button class="pill-btn" id="info-close" type="button">Close</button>
        </div>`;
      $("#info-close").onclick = () => dlg.close();
    } catch {
      body.innerHTML = `<p>Could not load preview metadata.</p><button class="pill-btn" id="info-close" type="button">Close</button>`;
      $("#info-close").onclick = () => dlg.close();
    }
  };

  // Wave 2 wiring: Overview, Feeds, Pomodoro, Tasks, Daily Wiki
  $("#overview-btn").onclick = openTabOverview;
  $("#pomo-toggle").onclick = togglePomo;
  $("#pomo-reset").onclick = () => {
    const p = POMO_PRESETS[pomoPresetIdx % POMO_PRESETS.length];
    clearInterval(pomoTimer); pomoTimer = null; pomoSecs = (pomoBreak ? p.brk : p.focus) * 60; renderPomoWidget();
  };
  $("#pomo-mode").onclick = () => {
    const p = POMO_PRESETS[pomoPresetIdx % POMO_PRESETS.length];
    clearInterval(pomoTimer); pomoTimer = null; pomoBreak = !pomoBreak; pomoSecs = (pomoBreak ? p.brk : p.focus) * 60; renderPomoWidget();
  };
  $("#pomo-preset").onclick = () => {
    pomoPresetIdx = (pomoPresetIdx + 1) % POMO_PRESETS.length;
    const p = POMO_PRESETS[pomoPresetIdx];
    clearInterval(pomoTimer); pomoTimer = null; pomoBreak = false; pomoSecs = p.focus * 60; renderPomoWidget();
    toast(`Timer preset: ${p.label} min`);
  };
  $("#todo-form").onsubmit = (e) => {
    e.preventDefault();
    const txt = $("#todo-input").value.trim();
    if (!txt) return;
    state.todos.push({ text: txt, done: false });
    $("#todo-input").value = "";
    saveTodos(); renderTodosWidget();
  };
  $("#todo-clear-done").onclick = () => {
    state.todos = state.todos.filter((t) => !t.done);
    saveTodos(); renderTodosWidget();
  };
  $("#wiki-refresh-btn").onclick = loadDailyWiki;
  $("#feed-refresh-btn").onclick = refreshAllFeeds;
  $("#feed-export-btn").onclick = () => {
    downloadFile("kitsune-feeds.json", JSON.stringify(state.feeds, null, 2), "application/json");
    toast(`Exported ${state.feeds.length} feeds`);
  };
  $("#feed-search-input").oninput = (e) => { state.feedQuery = e.target.value; renderFeedsList(); };
  $("#feed-add-btn").onclick = () => openFormDialog("Add RSS / Atom Feed", [
    { name: "name", label: "Feed Name", required: true, placeholder: "e.g. Ars Technica" },
    { name: "url", label: "Feed XML URL", required: true, placeholder: "https://example.com/rss.xml" },
    { name: "cat", label: "Category", value: "Custom" },
  ], (v) => {
    state.feeds.push({ id: uid("fd"), name: v.name.trim(), url: v.url.trim(), cat: v.cat || "Custom" });
    saveFeeds();
    feedsLoadedOnce = false;
    renderFeedsPage();
    toast(`Added feed: ${v.name}`);
  });

  // Dismiss menus & dialog backdrops (with bounds fallback when closedby isn't supported)
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#tab-ctx-menu")) $("#tab-ctx-menu").hidden = true;
    if (!e.target.closest(".nt-search") && !e.target.closest("#nt-suggest")) $("#nt-suggest").hidden = true;
  });
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    ["#cmdk-dialog", "#info-dialog", "#api-preview-dialog", "#overview-dialog", "#cite-dialog", "#form-dialog"].forEach((s) => {
      const dlg = $(s);
      if (!dlg) return;
      dlg.addEventListener("click", (e) => {
        if (e.target !== dlg) return;
        const rect = dlg.getBoundingClientRect();
        const inside = rect.top <= e.clientY && e.clientY <= rect.top + rect.height && rect.left <= e.clientX && e.clientX <= rect.left + rect.width;
        if (!inside) dlg.close();
      });
    });
  }

  // Enhanced Keyboard-Driven Command Palette (Cmd/Ctrl+K)
  const openCmdk = () => {
    const dlg = $("#cmdk-dialog"), inp = $("#cmdk-input"), list = $("#cmdk-list");
    let sel = 0;
    let current = [];
    const paint = () => {
      list.innerHTML = current.map((x, i) => `<button class="cmdk-item ${i === sel ? "sel" : ""}" type="button" data-ci="${i}"><strong>${esc(x.label)}</strong><span>${esc(x.kind)}</span></button>`).join("");
      $$("[data-ci]", list).forEach((b) => b.onclick = () => { dlg.close(); current[Number(b.dataset.ci)].run(); });
      const activeEl = list.querySelector(".cmdk-item.sel");
      if (activeEl) activeEl.scrollIntoView({ block: "nearest" });
    };
    const build = (q = "") => {
      const low = q.trim().toLowerCase();
      const base = [
        ...state.tabs.map((t) => ({ label: `${t.id === state.activeId ? "• " : ""}Tab: ${t.title}`, kind: state.spaces.find((s) => s.id === t.spaceId)?.name || "Tab", run: () => { state.activeSpaceId = t.spaceId; state.activeId = t.id; renderAll(); } })),
        ...state.spaces.map((s) => ({ label: `Space: ${s.name} (${spaceTabs(s.id).length})`, kind: "Space", run: () => switchSpace(s.id) })),
        ...state.speedDial.map((d) => ({ label: `${d.icon} ${d.title}`, kind: "App", run: () => navigate(d.url) })),
        ...state.bookmarks.map((b) => ({ label: `★ ${b.title}`, kind: "Bookmark", run: () => navigate(b.url) })),
        ...state.readingList.slice(0, 12).map((r) => ({ label: `📖 ${r.title}`, kind: "Reading", run: () => { activeTab().mode = "reader"; navigate(r.url); } })),
        { label: "New Tab", kind: "Action", run: () => addTab() },
        { label: "Reopen Closed Tab", kind: "Action", run: reopenClosedTab },
        { label: "Duplicate Active Tab", kind: "Action", run: () => addTab(activeTab().url) },
        { label: "Toggle Pin Active Tab", kind: "Action", run: () => togglePinTab(activeTab().id) },
        { label: "Sort Tabs by Domain", kind: "Action", run: sortSpaceTabsByDomain },
        { label: "Close Duplicate Tabs", kind: "Action", run: dedupeSpaceTabs },
        { label: "Copy Space Tabs as Markdown", kind: "Action", run: () => {
          const md = spaceTabs(state.activeSpaceId).map((t) => `- [${t.title}](${t.url})`).join("\n");
          navigator.clipboard?.writeText(md).then(() => toast(`Copied ${spaceTabs(state.activeSpaceId).length} tab links`), () => toast("Couldn't copy."));
        } },
        { label: "Surprise Me: Random Open API", kind: "API", run: () => $("#api-surprise-btn").click() },
        { label: "Export Feeds JSON", kind: "Action", run: () => $("#feed-export-btn").click() },
        { label: "Toggle Split View", kind: "Action", run: () => { state.split.open = !state.split.open; saveSplit(); renderSplitPane(); } },
        { label: "Toggle Notes & Clips Drawer", kind: "Action", run: () => { state.notesOpen = !state.notesOpen; renderNotesDrawer(); } },
        { label: "Toggle Focus / Zen Mode", kind: "Action", run: () => $("#zen-btn").click() },
        { label: "Toggle Sidebar", kind: "Action", run: () => $("#br-shell").classList.toggle("sb-closed") },
        { label: "Open 320+ APIs Hub", kind: "Page", run: () => navigate("kitsune://apis") },
        { label: "Open RSS & Atom Feed Reader", kind: "Page", run: () => navigate("kitsune://feeds") },
        { label: "Open Dev & Quick Tools Workbench", kind: "Page", run: () => navigate("kitsune://tools") },
        { label: "Open Tab Overview Grid", kind: "Action", run: openTabOverview },
        { label: "Save Current Space as Collection", kind: "Action", run: saveCurrentSpaceAsCollection },
        { label: "Open Bookmarks & Reading List", kind: "Page", run: () => navigate("kitsune://bookmarks") },
        { label: "Open History Manager", kind: "Page", run: () => navigate("kitsune://history") },
        { label: "Open Browser Settings", kind: "Page", run: () => navigate("kitsune://settings") },
        { label: "Export Full Backup JSON", kind: "Action", run: exportFullBackup },
        { label: "Cycle Theme", kind: "Action", run: () => $("#theme-btn").click() },
      ];
      if (low.length >= 2) {
        allApis().filter((a) => a.name.toLowerCase().includes(low) || a.desc.toLowerCase().includes(low)).slice(0, 8).forEach((a) => {
          base.push({ label: `⚡ ${a.name}`, kind: "API", run: () => { activeTab().mode = a.kind === "api" ? "reader" : "live"; navigate(a.url); } });
        });
      }
      current = base.filter((x) => !low || x.label.toLowerCase().includes(low) || x.kind.toLowerCase().includes(low)).slice(0, 40);
      if (low) {
        const isUrl = /^https?:\/\//i.test(q.trim()) || (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(q.trim()) && !q.trim().includes(" "));
        current.push({
          label: isUrl ? `Open ${q.trim()}` : `Search Kitsune for “${q.trim()}”`,
          kind: isUrl ? "Go" : "Search",
          run: () => navigate(q.trim()),
        });
      }
      sel = 0;
      paint();
    };
    inp.value = ""; build(); dlg.showModal(); inp.focus();
    inp.oninput = () => build(inp.value);
    inp.onkeydown = (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % Math.max(1, current.length); paint(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + Math.max(1, current.length)) % Math.max(1, current.length); paint(); }
      else if (e.key === "Enter" && current[sel]) { e.preventDefault(); dlg.close(); current[sel].run(); }
    };
  };
  $("#cmdk-btn").onclick = openCmdk;
  $("#sb-cmdk-btn").onclick = openCmdk;

  // Global keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    const mod = e.metaKey || e.ctrlKey;
    const key = e.key.toLowerCase();
    if (!mod && !e.altKey && key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || "") && !e.target?.isContentEditable && !document.querySelector("dialog[open]")) {
      const viewSearch = [
        ["#newtab-view", "#nt-search-input"],
        ["#search-view", "#sr-input"],
        ["#apis-view", "#api-search"],
        ["#bookmarks-view", "#bm-search-input"],
        ["#history-view", "#hist-search-input"],
        ["#feeds-view", "#feed-search-input"],
      ].find(([v]) => !$(v)?.hidden);
      const target = viewSearch ? $(viewSearch[1]) : $("#top-url-input");
      if (target) { e.preventDefault(); target.focus(); target.select(); return; }
    }
    if (key === "escape") {
      if (!$("#tab-ctx-menu").hidden) { $("#tab-ctx-menu").hidden = true; return; }
      if (!$("#find-bar").hidden) { closeFind(); return; }
      if (!$("#top-suggest").hidden) { closeOmniboxDropdown(); return; }
      if (!$("#nt-suggest").hidden) { $("#nt-suggest").hidden = true; return; }
      if (state.prefs.zen && !document.querySelector("dialog[open]")) { state.prefs.zen = false; savePrefs(); renderAll(); toast("Zen Mode off"); return; }
    }
    if (mod && key === "k") { e.preventDefault(); openCmdk(); }
    else if (mod && e.shiftKey && key === "t") { e.preventDefault(); reopenClosedTab(); }
    else if (mod && key === "t") { e.preventDefault(); addTab(); }
    else if (mod && key === "w") { const t = activeTab(); if (t) { e.preventDefault(); closeTab(t.id); } }
    else if (mod && key === "l") { e.preventDefault(); $("#top-url-input").focus(); $("#top-url-input").select(); }
    else if (mod && key === "d") { e.preventDefault(); $("#bm-toggle-btn").click(); }
    else if (mod && key === "f") { e.preventDefault(); openFind(); }
    else if (e.altKey && key === "r") {
      const t = activeTab();
      if (t && isExternalUrl(t.url)) { e.preventDefault(); setMode(t.mode === "reader" ? "live" : "reader"); }
    } else if (e.altKey && key === "s") { e.preventDefault(); $("#split-btn").click(); }
    else if (e.altKey && key === "n") { e.preventDefault(); $("#notes-btn").click(); }
    else if (e.altKey && key === "z") { e.preventDefault(); $("#zen-btn").click(); }
    else if (e.altKey && key === "o") { e.preventDefault(); openTabOverview(); }
    else if (mod && e.shiftKey && (e.key === "]" || e.key === "}")) {
      e.preventDefault();
      const st = spaceTabs(state.activeSpaceId);
      const idx = st.findIndex((t) => t.id === state.activeId);
      if (st.length > 1) { state.activeId = st[(idx + 1) % st.length].id; renderAll(); }
    } else if (mod && e.shiftKey && (e.key === "[" || e.key === "{")) {
      e.preventDefault();
      const st = spaceTabs(state.activeSpaceId);
      const idx = st.findIndex((t) => t.id === state.activeId);
      if (st.length > 1) { state.activeId = st[(idx - 1 + st.length) % st.length].id; renderAll(); }
    } else if (e.altKey && /^[1-9]$/.test(key)) {
      const sp = state.spaces[Number(key) - 1];
      if (sp) { e.preventDefault(); switchSpace(sp.id); }
    } else if (e.altKey && (e.key === "=" || e.key === "+")) {
      e.preventDefault(); $("#st-zoom-in").click();
    } else if (e.altKey && e.key === "-") {
      e.preventDefault(); $("#st-zoom-out").click();
    } else if (e.altKey && e.key === "0") {
      e.preventDefault(); $("#st-zoom-val").click();
    } else if (mod && /^[1-9]$/.test(key)) {
      const idx = Number(key) - 1;
      const st = spaceTabs(state.activeSpaceId);
      if (st[idx]) { e.preventDefault(); state.activeId = st[idx].id; renderAll(); }
    }
    else if (e.altKey && e.key === "ArrowLeft") { e.preventDefault(); $("#nav-back").click(); }
    else if (e.altKey && e.key === "ArrowRight") { e.preventDefault(); $("#nav-fwd").click(); }
  });
}

wire();
