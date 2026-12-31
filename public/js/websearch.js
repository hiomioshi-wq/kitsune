// Kitsune Browser Native Search UI v2 — flagship, calm, theme-native SERP.
// Features: frosted sticky header, live SERP autocomplete, animated tab bar,
// time-range & safe-search controls, source latency telemetry popover,
// interactive color swatch / dictionary (with audio) / unit-converter / calc
// cards, hero #1 result elevation, inline bookmarking synced to webBookmarks,
// copyable npm install commands, Discussions tab, full-screen image lightbox
// with ←/→ nav, seamless Load More, gorgeous empty homepage, and full
// keyboard navigation (/, j/k, Enter, r, p, s, t, ?).
import { $, $$, esc, icon, toast, api } from "./util.js";
import { kvGet, kvSet, lib } from "./store.js";

const PREF_DISABLED = "kitsune.searchDisabledSources";
const PREF_SAFE = "kitsune.searchSafe";
const PREF_RECENT = "kitsune.searchRecent";
const PREF_DENSITY = "kitsune.searchDensity";
const PREF_PINNED = "kitsune.searchPinned";
const PREF_BLOCKED = "kitsune.searchBlockedHosts";

const getBlockedHosts = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(PREF_BLOCKED) || "[]");
    return Array.isArray(raw) ? raw.filter(Boolean).map((h) => String(h).toLowerCase()) : [];
  } catch { return []; }
};
const setBlockedHosts = (list) => {
  try { localStorage.setItem(PREF_BLOCKED, JSON.stringify([...new Set(list.map((h) => String(h).toLowerCase()).filter(Boolean))].slice(0, 120))); } catch {}
};

const TABS = [
  { id: "web", label: "Web", icon: "globe" },
  { id: "images", label: "Images", icon: "grid" },
  { id: "discussions", label: "Forums", icon: "spark" },
  { id: "papers", label: "Papers", icon: "book" },
  { id: "news", label: "News", icon: "fire" },
  { id: "code", label: "Code", icon: "server" },
  { id: "wiki", label: "Wiki", icon: "shelf" },
];

const TIMES = [
  { id: "any", label: "Any time" },
  { id: "day", label: "Past 24h" },
  { id: "week", label: "Past week" },
  { id: "month", label: "Past month" },
  { id: "year", label: "Past year" },
];

const EXTERNAL_FALLBACKS = [
  { name: "Bing", url: (q) => `https://www.bing.com/search?q=${encodeURIComponent(q)}` },
  { name: "DuckDuckGo", url: (q) => `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}` },
  { name: "Brave", url: (q) => `https://search.brave.com/search?q=${encodeURIComponent(q)}` },
  { name: "Mojeek", url: (q) => `https://www.mojeek.com/search?q=${encodeURIComponent(q)}` },
  { name: "Wikipedia", url: (q) => `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(q)}` },
];

const SOURCE_SHORT = {
  bing: "Bing",
  ddg: "DDG",
  mojeek: "Mojeek",
  wiby: "Wiby",
  marginalia: "Marginalia",
  archive: "Archive",
  wiki: "Wiki",
  wikisource: "Wikisource",
  hn: "HN",
  reddit: "Reddit",
  devto: "DEV",
  spaceflight: "Space",
  github: "GitHub",
  npm: "npm",
  pypi: "PyPI",
  crates: "Crates",
  mdn: "MDN",
  gutenberg: "Gutenberg",
  stackoverflow: "SO",
  openalex: "OpenAlex",
  arxiv: "arXiv",
  pubmed: "PubMed",
  crossref: "CrossRef",
  openlibrary: "OpenLib",
  commons: "Commons",
  openverse: "Openverse",
};

const LANG_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572A5",
  Rust: "#dea584",
  Go: "#00ADD8",
  Java: "#b07219",
  C: "#555555",
  "C++": "#f34b7d",
  Ruby: "#701516",
  Swift: "#F05138",
  Kotlin: "#A97BFF",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Shell: "#89e051",
};

const ALL_SOURCES = [
  ["bing", "Bing Web", "Live Web Index"],
  ["ddg", "DuckDuckGo", "Private Web"],
  ["wiby", "Wiby", "Small Web"],
  ["archive", "Internet Archive", "Books & Media"],
  ["wiki", "Wikipedia", "Encyclopedia"],
  ["hn", "Hacker News", "Tech News"],
  ["reddit", "Reddit", "Discussions"],
  ["github", "GitHub", "Repositories"],
  ["mdn", "MDN Web Docs", "Documentation"],
  ["npm", "npm", "JS Packages"],
  ["pypi", "PyPI", "Python Packages"],
  ["crates", "crates.io", "Rust Crates"],
  ["stackoverflow", "Stack Overflow", "Q&A"],
  ["pubmed", "PubMed", "Biomedical"],
  ["openalex", "OpenAlex", "Scholarly"],
  ["arxiv", "arXiv", "Preprints"],
  ["crossref", "CrossRef", "DOIs & Citations"],
  ["gutenberg", "Gutenberg", "Free Ebooks"],
  ["commons", "Wikimedia Commons", "Images"],
  ["openverse", "Openverse", "CC Images"],
];

const QUICK_REFINEMENTS = [
  { label: "Wikipedia", op: "site:wikipedia.org" },
  { label: "GitHub", op: "site:github.com" },
  { label: "Reddit", op: "site:reddit.com" },
  { label: "MDN", op: "site:developer.mozilla.org" },
  { label: "Archive.org", op: "site:archive.org" },
  { label: "PDF files", op: "filetype:pdf", append: true },
  { label: "Since 2024", op: "after:2024", append: true },
  { label: "Since 2026", op: "after:2026", append: true },
];

const QUICK_BANGS = {
  "!w": (q) => buildSearchUrl(q, { tab: "wiki" }),
  "!wiki": (q) => buildSearchUrl(q, { tab: "wiki" }),
  "!i": (q) => buildSearchUrl(q, { tab: "images" }),
  "!img": (q) => buildSearchUrl(q, { tab: "images" }),
  "!p": (q) => buildSearchUrl(q, { tab: "papers" }),
  "!arx": (q) => buildSearchUrl(q, { tab: "papers" }),
  "!n": (q) => buildSearchUrl(q, { tab: "news" }),
  "!news": (q) => buildSearchUrl(q, { tab: "news" }),
  "!c": (q) => buildSearchUrl(q, { tab: "code" }),
  "!code": (q) => buildSearchUrl(q, { tab: "code" }),
  "!f": (q) => buildSearchUrl(q, { tab: "discussions" }),
  "!r": (q) => buildSearchUrl(`site:reddit.com ${q}`, { tab: "discussions" }),
  "!gh": (q) => buildSearchUrl(`site:github.com ${q}`, { tab: "code" }),
  "!mdn": (q) => buildSearchUrl(`site:developer.mozilla.org ${q}`, { tab: "code" }),
  "!ia": (q) => buildSearchUrl(`site:archive.org ${q}`, { tab: "web" }),
  "!pm": (q) => buildSearchUrl(`site:pubmed.ncbi.nlm.nih.gov ${q}`, { tab: "papers" }),
};

const EXAMPLE_QUERIES = [
  { q: "kitsune folklore", tab: "web" },
  { q: "#ff6b35", tab: "web" },
  { q: "100 km to mi", tab: "web" },
  { q: "define serendipity", tab: "web" },
  { q: "woodblock prints", tab: "images" },
  { q: "rust async runtime", tab: "code" },
  { q: "attention is all you need", tab: "papers" },
];

const getDisabled = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(PREF_DISABLED) || "[]");
    return Array.isArray(raw) ? raw.filter(Boolean) : [];
  } catch { return []; }
};
const setDisabled = (list) => {
  try { localStorage.setItem(PREF_DISABLED, JSON.stringify([...new Set(list)])); } catch {}
};
const getSafe = () => localStorage.getItem(PREF_SAFE) !== "0";
const setSafe = (on) => { try { localStorage.setItem(PREF_SAFE, on ? "1" : "0"); } catch {} };
const getDensity = () => localStorage.getItem(PREF_DENSITY) === "compact" ? "compact" : "comfortable";
const setDensity = (d) => { try { localStorage.setItem(PREF_DENSITY, d === "compact" ? "compact" : "comfortable"); } catch {} };

function genPassword(len = 20) {
  const n = Math.max(8, Math.min(64, Number(len) || 20));
  const chars = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%^&*-_+=";
  const arr = new Uint32Array(n);
  crypto.getRandomValues(arr);
  return [...arr].map((v) => chars[v % chars.length]).join("");
}

function tryDevTool(raw) {
  const t = String(raw || "").trim();
  const low = t.toLowerCase();
  let m;
  if (/^(uuid|guid|new uuid)$/i.test(t)) {
    return { kind: "uuid", tag: "UUID v4", title: crypto.randomUUID(), detail: "Generated locally on your device", regen: true };
  }
  if ((m = low.match(/^(?:pass|password|gen password|random password)(?:\s+(\d{1,2}))?$/))) {
    const len = Number(m[1]) || 20;
    return { kind: "password", tag: `Password · ${len} chars`, title: genPassword(len), detail: "Cryptographically random, generated offline", regen: true, len };
  }
  if ((m = t.match(/^(?:base64|b64)\s+(.+)$/i))) {
    try {
      const bytes = new TextEncoder().encode(m[1]);
      let bin = "";
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      const enc = btoa(bin);
      return { kind: "tool", tag: "Base64 encode", title: enc, detail: `${m[1].length} chars → ${enc.length} chars` };
    } catch {}
  }
  if ((m = t.match(/^(?:unbase64|b64d|decode base64)\s+(.+)$/i))) {
    try {
      const bin = atob(m[1].trim());
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const dec = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      return { kind: "tool", tag: "Base64 decode", title: dec, detail: "Decoded locally" };
    } catch { return { kind: "tool", tag: "Base64 decode", title: "Invalid Base64 string", detail: "Check padding or characters" }; }
  }
  if ((m = t.match(/^(?:url|urlencode)\s+(.+)$/i))) {
    return { kind: "tool", tag: "URL encode", title: encodeURIComponent(m[1]), detail: "Percent-encoded locally" };
  }
  if ((m = t.match(/^(?:unurl|urldecode)\s+(.+)$/i))) {
    try { return { kind: "tool", tag: "URL decode", title: decodeURIComponent(m[1]), detail: "Decoded locally" }; } catch {}
  }
  if (/^(?:unix|timestamp|epoch|now)$/i.test(t)) {
    const sec = Math.floor(Date.now() / 1000);
    return { kind: "tool", tag: "Unix timestamp", title: String(sec), detail: new Date().toUTCString() };
  }
  if ((m = low.match(/^(?:unix|epoch)\s+(\d{10,13})$/))) {
    const rawN = Number(m[1]);
    const ms = m[1].length === 13 ? rawN : rawN * 1000;
    const d = new Date(ms);
    if (!isNaN(d)) return { kind: "tool", tag: "Epoch → Date", title: d.toLocaleString(), detail: d.toISOString() };
  }
  if ((m = low.match(/^timer\s+(\d+)\s*(s|sec|secs|second|seconds|m|min|mins|minute|minutes|h|hr|hrs|hour|hours)?$/))) {
    const n = Number(m[1]), u = (m[2] || "m")[0];
    const secs = u === "h" ? n * 3600 : u === "s" ? n : n * 60;
    if (secs > 0 && secs <= 86400) return { kind: "timer", tag: "Countdown timer", seconds: secs };
  }
  if ((m = t.match(/^(?:count|wc|words)\s+([\s\S]+)$/i))) {
    const s = m[1];
    const words = s.trim() ? s.trim().split(/\s+/).length : 0;
    return { kind: "tool", tag: "Text stats", title: `${words} word${words === 1 ? "" : "s"} · ${s.length} chars`, detail: `${s.replace(/\s/g, "").length} chars without spaces · ~${Math.max(1, Math.ceil(words / 220))} min read` };
  }
  if ((m = low.match(/^(?:bin|binary)\s+(\d{1,12})$/))) {
    const n = Number(m[1]);
    return { kind: "tool", tag: "Binary", title: `0b${n.toString(2)}`, detail: `Decimal ${n} · Hex 0x${n.toString(16).toUpperCase()}` };
  }
  if ((m = low.match(/^(?:hex|hexadecimal)\s+(\d{1,12})$/))) {
    const n = Number(m[1]);
    return { kind: "tool", tag: "Hexadecimal", title: `0x${n.toString(16).toUpperCase()}`, detail: `Decimal ${n} · Binary 0b${n.toString(2)}` };
  }
  if ((m = low.match(/^0x([0-9a-f]{1,12})$/i))) {
    const n = parseInt(m[1], 16);
    return { kind: "tool", tag: "Hex → Decimal", title: n.toLocaleString(), detail: `0x${m[1].toUpperCase()} · Binary 0b${n.toString(2)}` };
  }
  if ((m = t.match(/^json\s+([\s\S]+)$/i))) {
    try {
      const pretty = JSON.stringify(JSON.parse(m[1]), null, 2);
      return { kind: "tool", tag: "Valid JSON", title: pretty.slice(0, 180) + (pretty.length > 180 ? "…" : ""), detail: `${pretty.split("\n").length} lines · formatted locally` };
    } catch (err) {
      return { kind: "tool", tag: "Invalid JSON", title: String(err.message || "Syntax error"), detail: "Check quotes, commas, or brackets" };
    }
  }
  return null;
}

function formatCitation(r) {
  const author = (r.meta?.authors || [])[0] || r.host || "Unknown";
  const year = r.meta?.year || (r.date ? String(r.date).slice(0, 4) : "n.d.");
  const venue = r.meta?.venue ? ` ${r.meta.venue}.` : "";
  return `${author} (${year}). ${r.title}.${venue} ${r.url}`;
}

const getRecent = () => {
  try {
    const r = JSON.parse(localStorage.getItem(PREF_RECENT) || "[]");
    return Array.isArray(r) ? r.slice(0, 8) : [];
  } catch { return []; }
};
const getPinned = () => {
  try {
    const r = JSON.parse(localStorage.getItem(PREF_PINNED) || "[]");
    return Array.isArray(r) ? r.slice(0, 12) : [];
  } catch { return []; }
};
const setPinned = (list) => {
  try { localStorage.setItem(PREF_PINNED, JSON.stringify(list.slice(0, 12))); } catch {}
};
const pushRecent = (q) => {
  const s = String(q || "").trim();
  if (!s) return;
  try {
    const next = [s, ...getRecent().filter((x) => x.toLowerCase() !== s.toLowerCase())].slice(0, 8);
    localStorage.setItem(PREF_RECENT, JSON.stringify(next));
  } catch {}
};

export function isSearchUrl(url) {
  return typeof url === "string" && /^kitsune:search(\?|$)/i.test(url.trim());
}

export function buildSearchUrl(q, { tab = "web", page = 1, sort = "relevance", time = "any" } = {}) {
  const p = new URLSearchParams();
  if (String(q || "").trim()) p.set("q", String(q || "").trim());
  if (tab && tab !== "web") p.set("tab", tab);
  if (page > 1) p.set("page", String(page));
  if (sort && sort !== "relevance") p.set("sort", sort);
  if (time && time !== "any") p.set("time", time);
  return `kitsune:search?${p.toString()}`;
}

export function parseSearchUrl(url) {
  const qs = String(url || "").replace(/^kitsune:search\??/i, "");
  const p = new URLSearchParams(qs);
  return {
    q: (p.get("q") || "").trim(),
    tab: TABS.some((t) => t.id === p.get("tab")) ? p.get("tab") : "web",
    page: Math.max(1, Number(p.get("page")) || 1),
    sort: p.get("sort") === "date" ? "date" : "relevance",
    time: TIMES.some((t) => t.id === p.get("time")) ? p.get("time") : "any",
  };
}

const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./i, ""); } catch { return ""; } };
const faviconOf = (u) => { try { return new URL("/favicon.ico", u).href; } catch { return ""; } };

function relativeTime(dateStr) {
  const ts = Date.parse(dateStr || "");
  if (!Number.isFinite(ts)) return "";
  const diff = Date.now() - ts;
  if (diff < 0) return "";
  const min = Math.floor(diff / 60000);
  if (min < 60) return min <= 1 ? "just now" : `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d ago`;
  const mo = Math.floor(day / 30);
  if (mo < 12) return `${mo}mo ago`;
  return new Date(ts).toLocaleDateString(undefined, { year: "numeric", month: "short" });
}

function highlight(text, query) {
  const safe = esc(text || "");
  const terms = [...new Set(
    String(query || "")
      .replace(/site:\S+|intitle:|-\S+|"/g, " ")
      .split(/[^\p{L}\p{N}]+/u)
      .filter((w) => w.length >= 2)
  )].sort((a, b) => b.length - a.length).slice(0, 8);
  if (!terms.length) return safe;
  const re = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return safe.replace(re, "<mark>$1</mark>");
}

// ---------- client-side instant tools (color swatch, unit conversion) ----------

function hexToRgbHsl(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const mx = Math.max(rn, gn, bn), mn = Math.min(rn, gn, bn), d = mx - mn;
  let h = 0;
  if (d) h = mx === rn ? ((gn - bn) / d + (gn < bn ? 6 : 0)) : mx === gn ? (bn - rn) / d + 2 : (rn - gn) / d + 4;
  const l = (mx + mn) / 2;
  const s = d ? Math.round(d / (1 - Math.abs(2 * l - 1)) * 100) : 0;
  return { hex: "#" + hex.replace("#", "").toLowerCase(), rgb: `rgb(${r}, ${g}, ${b})`, hsl: `hsl(${Math.round(h * 60)}, ${s}%, ${Math.round(l * 100)}%)` };
}

function tryColorCard(raw) {
  const t = String(raw || "").trim();
  const hm = t.match(/^#([0-9a-f]{6})$/i);
  if (hm) return hexToRgbHsl(hm[1]);
  const rm = t.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i);
  if (rm) {
    const [r, g, b] = [+rm[1], +rm[2], +rm[3]];
    if (r <= 255 && g <= 255 && b <= 255) return hexToRgbHsl([r, g, b].map((x) => x.toString(16).padStart(2, "0")).join(""));
  }
  return null;
}

const UNIT_FACTORS = {
  km: ["len", 1000], m: ["len", 1], cm: ["len", 0.01], mm: ["len", 0.001],
  mi: ["len", 1609.344], mile: ["len", 1609.344], miles: ["len", 1609.344],
  ft: ["len", 0.3048], feet: ["len", 0.3048], in: ["len", 0.0254], yd: ["len", 0.9144],
  kg: ["mass", 1000], g: ["mass", 1], mg: ["mass", 0.001], lb: ["mass", 453.59237], lbs: ["mass", 453.59237], oz: ["mass", 28.3495],
  b: ["data", 1], kb: ["data", 1e3], mb: ["data", 1e6], gb: ["data", 1e9], tb: ["data", 1e12],
  kib: ["data", 1024], mib: ["data", 1024 ** 2], gib: ["data", 1024 ** 3],
  l: ["vol", 1], ml: ["vol", 0.001], gal: ["vol", 3.78541], cup: ["vol", 0.236588], cups: ["vol", 0.236588],
};

function tryUnitConvert(raw) {
  const m = String(raw || "").trim().toLowerCase().match(/^(-?\d+(?:\.\d+)?)\s*([a-z°]+)\s+(?:to|in|into)\s+([a-z°]+)$/);
  if (!m) return null;
  const val = parseFloat(m[1]), from = m[2].replace("°", ""), to = m[3].replace("°", "");
  if (from === to) return null;
  // Temperature
  const tempMap = { c: "c", celsius: "c", f: "f", fahrenheit: "f", k: "k", kelvin: "k" };
  if (tempMap[from] && tempMap[to]) {
    const f1 = tempMap[from], f2 = tempMap[to];
    let c = f1 === "c" ? val : f1 === "f" ? (val - 32) * 5 / 9 : val - 273.15;
    let out = f2 === "c" ? c : f2 === "f" ? c * 9 / 5 + 32 : c + 273.15;
    const fmt = Number(out.toFixed(2)).toLocaleString();
    return { tag: "Temperature", title: `${fmt}°${f2.toUpperCase()}`, detail: `${val}°${f1.toUpperCase()} converted`, value: `${fmt}°${f2.toUpperCase()}` };
  }
  const u1 = UNIT_FACTORS[from], u2 = UNIT_FACTORS[to];
  if (u1 && u2 && u1[0] === u2[0]) {
    const out = (val * u1[1]) / u2[1];
    const fmt = Number(out.toFixed(out >= 100 ? 2 : 4)).toLocaleString(undefined, { maximumFractionDigits: 4 });
    return { tag: "Unit converter", title: `${fmt} ${m[3].toUpperCase()}`, detail: `${val.toLocaleString()} ${m[2].toUpperCase()} = ${fmt} ${m[3].toUpperCase()}`, value: fmt };
  }
  return null;
}

async function searchLocalKitsune(query) {
  const q = query.toLowerCase().trim();
  if (q.length < 2) return [];
  const terms = q.split(/\s+/).filter((t) => t.length >= 2);
  if (!terms.length) return [];
  const matchAll = (hay) => terms.every((t) => hay.includes(t));
  const out = [];

  try {
    for (const it of Array.isArray(lib?.items) ? lib.items : []) {
      const hay = `${it.title || ""} ${it.author || ""} ${it.series || ""} ${(it.tags || []).join(" ")}`.toLowerCase();
      if (matchAll(hay)) {
        out.push({ kind: "Library", icon: "shelf", title: it.title || "Untitled", sub: it.author || it.series || "Your library", hash: `#item/${encodeURIComponent(it.id)}` });
        if (out.length >= 3) break;
      }
    }
  } catch {}

  const [marks, hist] = await Promise.all([
    kvGet("webBookmarks", []).catch(() => []),
    kvGet("webHistory", []).catch(() => []),
  ]);
  const seenUrl = new Set();
  for (const m of marks || []) {
    if (!m?.url || seenUrl.has(m.url)) continue;
    if (matchAll(`${m.title || ""} ${m.url}`.toLowerCase())) {
      seenUrl.add(m.url);
      out.push({ kind: "Bookmark", icon: "bookmark", title: m.title || hostOf(m.url), sub: hostOf(m.url), url: m.url });
      if (out.length >= 6) break;
    }
  }
  for (const h of hist || []) {
    if (!h?.url || seenUrl.has(h.url) || isSearchUrl(h.url)) continue;
    if (matchAll(`${h.title || ""} ${h.url}`.toLowerCase())) {
      seenUrl.add(h.url);
      out.push({ kind: "History", icon: "clock", title: h.title || hostOf(h.url), sub: hostOf(h.url), url: h.url });
      if (out.length >= 6) break;
    }
  }
  return out;
}

// ---------- card renderers ----------

function renderResultCard(r, query, idx, bookmarkedSet, { hero = false } = {}) {
  const h = r.host || hostOf(r.url);
  const crumbs = Array.isArray(r.breadcrumb) && r.breadcrumb.length ? ` › ${r.breadcrumb.join(" › ")}` : "";
  const badges = (r.sources || []).map((s) => `<span class="ks-src-tag" data-src="${esc(s)}">${esc(SOURCE_SHORT[s] || s)}</span>`).join("");
  const consensus = (r.sources || []).length > 1
    ? `<span class="ks-consensus" title="Corroborated by ${r.sources.length} independent sources">✦ ${r.sources.length}× match</span>`
    : "";
  const age = relativeTime(r.date);
  const saved = bookmarkedSet.has(r.url);
  const langColor = r.meta?.language ? LANG_COLORS[r.meta.language] || "" : "";

  const metaBits = [];
  if (r.meta?.subreddit) metaBits.push(`<span class="ks-pill ks-pill-accent">${esc(r.meta.subreddit)}</span>`);
  if (r.meta?.outlet) metaBits.push(`<span class="ks-pill">${esc(r.meta.outlet)}</span>`);
  if (r.meta?.language) metaBits.push(`<span class="ks-pill">${langColor ? `<i class="ks-dot" style="background:${langColor}"></i>` : ""}${esc(r.meta.language)}</span>`);
  if (r.meta?.stars > 0) metaBits.push(`<span class="ks-pill">★ ${Number(r.meta.stars).toLocaleString()}</span>`);
  if (r.meta?.forks > 0) metaBits.push(`<span class="ks-pill">${Number(r.meta.forks).toLocaleString()} forks</span>`);
  if (r.meta?.points > 0) metaBits.push(`<span class="ks-pill">▲ ${Number(r.meta.points).toLocaleString()}</span>`);
  if (r.meta?.answers != null) metaBits.push(`<span class="ks-pill${r.meta.answered ? " ok" : ""}">${r.meta.answered ? "✓ " : ""}${r.meta.answers} ans</span>`);
  if (r.meta?.comments > 0) metaBits.push(`<span class="ks-pill">${Number(r.meta.comments).toLocaleString()} comments</span>`);
  if (r.meta?.citations > 0) metaBits.push(`<span class="ks-pill">${Number(r.meta.citations).toLocaleString()} cites</span>`);
  if (r.meta?.openAccess) metaBits.push(`<span class="ks-pill ok">Open access</span>`);
  if (r.meta?.venue) metaBits.push(`<span class="ks-pill">${esc(r.meta.venue)}</span>`);
  if (r.meta?.readMin) metaBits.push(`<span class="ks-pill">${r.meta.readMin} min read</span>`);
  if (age) metaBits.push(`<span class="ks-date">${esc(age)}</span>`);

  const installHtml = r.meta?.install
    ? `<button type="button" class="ks-install" data-ks-copy="${esc(r.meta.install)}" title="Copy install command"><code>$ ${esc(r.meta.install)}</code><span>Copy</span></button>`
    : "";

  const thumbHtml = r.thumb && r.kind !== "image"
    ? `<img class="ks-card-thumb" src="${esc(r.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`
    : "";

  const delay = Math.min(idx, 10) * 28;
  return `
    <article class="ks-card${hero ? " ks-card-hero" : ""}${thumbHtml ? " has-thumb" : ""}" style="animation-delay:${delay}ms" data-idx="${idx}" data-url="${esc(r.url)}" data-title="${esc(r.title)}" data-sources="${esc((r.sources || []).join(","))}">
      <div class="ks-card-body">
        <div class="ks-card-top">
          <span class="ks-fav-wrap"><img class="ks-fav" src="${esc(faviconOf(r.url))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentElement.classList.add('fb');this.remove()"></span>
          <span class="ks-host">${esc(h)}<span class="ks-crumb">${esc(crumbs)}</span></span>
          <span class="ks-badges">${consensus}${badges}</span>
        </div>
        <h3 class="ks-title"><a href="${esc(r.url)}" data-ks-open="${esc(r.url)}">${highlight(r.title, query)}</a></h3>
        ${r.snippet ? `<p class="ks-snip">${highlight(r.snippet, query)}</p>` : ""}
        ${installHtml}
        <div class="ks-card-foot">
          <div class="ks-meta">${metaBits.join("")}</div>
          <div class="ks-acts">
            <button type="button" data-ks-quick="${esc(r.url)}" title="Expand quick summary inline">Quick read</button>
            <button type="button" data-ks-reader="${esc(r.url)}" title="Reader Mode (r)">Reader</button>
            <button type="button" data-ks-peek="${esc(r.url)}" title="Side Peek (p)">Peek</button>
            <button type="button" data-ks-save="${esc(r.url)}" class="${saved ? "saved" : ""}" title="${saved ? "Remove bookmark" : "Save bookmark (s)"}">${saved ? "Saved" : "Save"}</button>
            ${(r.kind === "paper" || r.kind === "book") ? `<button type="button" data-ks-copy="${esc(formatCitation(r))}" title="Copy APA-style citation">Cite</button>` : ""}
            <button type="button" data-ks-mute="${esc(h)}" title="Mute ${esc(h)} from future search results">Mute</button>
            <button type="button" data-ks-copy="${esc(r.url)}" title="Copy link">Copy</button>
            <button type="button" data-ks-newtab="${esc(r.url)}" title="Open in new tab">↗</button>
            ${r.meta?.discussUrl ? `<button type="button" data-ks-open="${esc(r.meta.discussUrl)}" title="Open discussion">Discuss</button>` : ""}
          </div>
        </div>
        <div class="ks-quick-box" hidden></div>
      </div>
      ${thumbHtml}
    </article>`;
}

function renderImageCard(r, idx) {
  const dims = r.meta?.width && r.meta?.height ? `${r.meta.width}×${r.meta.height}` : "";
  const delay = Math.min(idx, 14) * 22;
  return `
    <figure class="ks-img-card" style="animation-delay:${delay}ms" data-idx="${idx}" data-url="${esc(r.url)}" data-img="${esc(r.imageUrl || r.thumb)}" data-title="${esc(r.title)}" data-license="${esc(r.meta?.license || "")}" data-dims="${esc(dims)}">
      <button type="button" class="ks-img-btn" data-ks-lightbox="${idx}">
        <img src="${esc(r.thumb)}" alt="${esc(r.title)}" loading="lazy" referrerpolicy="no-referrer">
        <div class="ks-img-ov">
          <span class="ks-img-badge">${esc(r.meta?.license || SOURCE_SHORT[r.source] || r.source)}</span>
          ${dims ? `<span class="ks-img-dims">${esc(dims)}</span>` : ""}
        </div>
      </button>
      <figcaption>
        <a href="${esc(r.url)}" data-ks-open="${esc(r.url)}">${esc(r.title)}</a>
        <small>${esc(hostOf(r.url))}</small>
      </figcaption>
    </figure>`;
}

function renderDictionaryCard(dict) {
  if (!dict?.meanings?.length) return "";
  return `
    <div class="ks-dict">
      <div class="ks-dict-head">
        <div>
          <span class="ks-instant-tag">Dictionary</span>
          <h3>${esc(dict.word)}${dict.phonetic ? ` <span class="ks-phonetic">${esc(dict.phonetic)}</span>` : ""}</h3>
        </div>
        ${dict.audio ? `<button type="button" class="ks-audio-btn" data-ks-audio="${esc(dict.audio)}" title="Listen">${icon("speak")} Pronounce</button>` : ""}
      </div>
      <div class="ks-dict-body">
        ${dict.meanings.map((m) => `
          <div class="ks-dict-pos">
            <span class="ks-pos-pill">${esc(m.pos)}</span>
            <ol>
              ${m.defs.map((d) => `<li><span>${esc(d.text)}</span>${d.example ? `<em>“${esc(d.example)}”</em>` : ""}</li>`).join("")}
            </ol>
          </div>`).join("")}
      </div>
    </div>`;
}

// ---------- main render ----------

let activeSeq = 0;

export async function renderSearchView(body, url, ctx) {
  const { q, tab, page, sort, time } = parseSearchUrl(url);
  const my = ++activeSeq;
  let activeSourceFilter = "";
  let selectedIdx = -1;
  let allImages = [];
  let loadedPage = page;
  let suggSeq = 0;

  const navigate = (nextQ, opts = {}) => {
    const raw = String(nextQ ?? q).trim();
    const bm = raw.match(/^(![a-z]{1,6})\s+(.+)$/i);
    if (bm && QUICK_BANGS[bm[1].toLowerCase()]) {
      ctx.go(QUICK_BANGS[bm[1].toLowerCase()](bm[2].trim()));
      return;
    }
    const target = buildSearchUrl(raw, {
      tab: opts.tab ?? tab,
      page: opts.page ?? 1,
      sort: opts.sort ?? sort,
      time: opts.time ?? time,
    });
    ctx.go(target);
  };

  // Gorgeous centered homepage when query is empty
  if (!q) {
    const recent = getRecent();
    const pinned = getPinned();
    body.innerHTML = `
      <div class="ks-wrap ks-home-wrap" tabindex="-1">
        <div class="ks-home">
          <div class="ks-home-glow" aria-hidden="true"></div>
          <div class="ks-home-logo">
            <span class="ks-home-fox"><svg width="36" height="36"><use href="#fox"/></svg></span>
            <div>
              <h1>Kitsune Search</h1>
              <p>Private meta-search across independent indexes — zero trackers, instant answers, clean reading.</p>
            </div>
          </div>
          <form class="ks-home-form" id="ks-home-form" role="search">
            <span class="ks-home-ico">${icon("search")}</span>
            <input id="ks-home-q" type="search" placeholder="Search the web, images, papers, forums, or code…" aria-label="Search Kitsune" autocomplete="off" autofocus>
            <button type="submit" class="btn btn-accent">Search</button>
          </form>
          <div class="ks-home-tabs" role="tablist">
            ${TABS.map((t) => `<button type="button" class="ks-home-tab${t.id === tab ? " on" : ""}" data-home-tab="${t.id}">${icon(t.icon)}<span>${esc(t.label)}</span></button>`).join("")}
          </div>
          ${pinned.length ? `
            <div class="ks-home-sec">
              <div class="ks-home-sec-head"><span>Pinned searches</span></div>
              <div class="ks-home-chips">${pinned.map((pq) => `<button type="button" class="ks-rel-chip" data-home-go="${esc(pq.q)}" data-home-gtab="${esc(pq.tab || "web")}">${icon("bookmark")}<span>${esc(pq.q)}</span>${pq.tab && pq.tab !== "web" ? `<em>${esc(pq.tab)}</em>` : ""}<i data-unpin="${esc(pq.q)}" title="Unpin" style="font-style:normal;opacity:.6;margin-left:2px">×</i></button>`).join("")}</div>
            </div>` : ""}
          ${recent.length ? `
            <div class="ks-home-sec">
              <div class="ks-home-sec-head"><span>Recent searches</span><button type="button" class="link-btn" id="ks-clear-recent">Clear</button></div>
              <div class="ks-home-chips">${recent.map((rq) => `<button type="button" class="ks-rel-chip" data-home-go="${esc(rq)}">${icon("clock")}<span>${esc(rq)}</span></button>`).join("")}</div>
            </div>` : ""}
          <div class="ks-home-sec">
            <div class="ks-home-sec-head"><span>Try searching</span></div>
            <div class="ks-home-chips">${EXAMPLE_QUERIES.map((ex) => `<button type="button" class="ks-rel-chip" data-home-go="${esc(ex.q)}" data-home-gtab="${ex.tab}"><span>${esc(ex.q)}</span>${ex.tab !== "web" ? `<em>${ex.tab}</em>` : ""}</button>`).join("")}</div>
          </div>
          <div class="ks-home-sec">
            <div class="ks-home-sec-head"><span>Instant tools</span></div>
            <div class="ks-home-chips">${[["uuid", "New UUID"], ["password 24", "Password"], ["timer 5m", "5m Timer"], ["#6c5ce7", "Color Picker"], ["100 km to mi", "Unit Converter"], ["define ephemeral", "Dictionary"]].map(([val, lbl]) => `<button type="button" class="ks-rel-chip" data-home-go="${esc(val)}" data-home-gtab="web"><span>${esc(lbl)}</span></button>`).join("")}</div>
          </div>
        </div>
      </div>`;
    let homeTab = tab;
    $("#ks-home-form", body).onsubmit = (e) => {
      e.preventDefault();
      const v = $("#ks-home-q", body).value.trim();
      if (v) navigate(v, { tab: homeTab, page: 1 });
    };
    $("#ks-clear-recent", body)?.addEventListener("click", () => {
      try { localStorage.removeItem(PREF_RECENT); } catch {}
      renderSearchView(body, buildSearchUrl("", { tab: homeTab }), ctx);
    });
    body.addEventListener("click", (e) => {
      const unpin = e.target.closest("[data-unpin]");
      if (unpin) {
        e.stopPropagation();
        setPinned(getPinned().filter((p) => p.q !== unpin.dataset.unpin));
        renderSearchView(body, buildSearchUrl("", { tab: homeTab }), ctx);
        return;
      }
      const tb = e.target.closest("[data-home-tab]");
      if (tb) {
        homeTab = tb.dataset.homeTab;
        $$("[data-home-tab]", body).forEach((x) => x.classList.toggle("on", x === tb));
        $("#ks-home-q", body)?.focus();
        return;
      }
      const goBtn = e.target.closest("[data-home-go]");
      if (goBtn) navigate(goBtn.dataset.homeGo, { tab: goBtn.dataset.homeGtab || homeTab, page: 1 });
    });
    return { title: "Kitsune Search" };
  }

  pushRecent(q);

  body.innerHTML = `
    <div class="ks-wrap${getDensity() === "compact" ? " ks-compact" : ""}" tabindex="-1">
      <header class="ks-head">
        <div class="ks-head-top">
          <button type="button" class="ks-brand" data-ks-home title="Kitsune Search home">
            <span class="ks-brand-mark"><svg width="18" height="18" aria-hidden="true"><use href="#fox"/></svg></span>
            <span>Kitsune</span>
          </button>
          <div class="ks-form-wrap">
            <form class="ks-form" id="ks-form" role="search">
              <input id="ks-q" type="search" value="${esc(q)}" placeholder="Search the web, or try site:github.com, &quot;exact&quot;, -word" aria-label="Search Kitsune" autocomplete="off">
              <button type="button" class="ks-clear" id="ks-clear" aria-label="Clear">×</button>
              <button type="submit" class="ks-submit" aria-label="Search">${icon("search")}</button>
            </form>
            <div class="ks-sugg" id="ks-sugg" hidden></div>
          </div>
          <div class="ks-head-right">
            <button type="button" class="ks-icon-btn" id="ks-keys-btn" title="Keyboard shortcuts (?)" aria-label="Keyboard shortcuts">?</button>
            <button type="button" class="ks-icon-btn" id="ks-gear" title="Sources &amp; privacy" aria-label="Search settings">${icon("gear")}</button>
          </div>
        </div>
        <nav class="ks-tabs" aria-label="Search categories">
          ${TABS.map((t) => `<button type="button" class="ks-tab${t.id === tab ? " on" : ""}" data-ks-tab="${t.id}">${icon(t.icon)}<span>${esc(t.label)}</span></button>`).join("")}
          <a class="ks-tab ks-tab-all" href="#search/${encodeURIComponent(q)}" title="Search your books, manga, museums &amp; archives">${icon("compass")}<span>Library+</span></a>
          <div class="ks-tabs-spacer"></div>
          ${tab !== "images" ? `
            <div class="ks-filters">
              <select class="ks-select" id="ks-time" aria-label="Time range">
                ${TIMES.map((t) => `<option value="${t.id}"${time === t.id ? " selected" : ""}>${esc(t.label)}</option>`).join("")}
              </select>
              <select class="ks-select" id="ks-sort" aria-label="Sort results">
                <option value="relevance"${sort === "relevance" ? " selected" : ""}>Relevance</option>
                <option value="date"${sort === "date" ? " selected" : ""}>Newest</option>
              </select>
            </div>` : ""}
        </nav>
      </header>

      <div id="ks-settings" class="ks-settings" hidden></div>

      <main class="ks-main">
        <div id="ks-dym"></div>
        <div id="ks-intent"></div>
        <div id="ks-instant"></div>
        <div id="ks-dict"></div>
        <div id="ks-local"></div>
        <div id="ks-status" class="ks-status"><span class="kb-spin"></span> Searching across independent indexes…</div>

        <div class="ks-layout${tab === "images" ? " ks-layout-full" : ""}">
          <section class="ks-results-col">
            <div id="ks-ops" class="ks-ops" hidden></div>
            <div id="ks-results" class="${tab === "images" ? "ks-img-grid" : "ks-list"}">
              ${Array.from({ length: tab === "images" ? 10 : 5 }).map((_, i) => `<div class="ks-skel" style="animation-delay:${i * 60}ms"></div>`).join("")}
            </div>
            <div id="ks-related" class="ks-related" hidden></div>
            <div id="ks-pager" class="ks-pager" hidden></div>
            <div id="ks-fallback" class="ks-fallback">
              <span>Also try:</span>
              ${EXTERNAL_FALLBACKS.map((f) => `<button type="button" data-ks-open="${esc(f.url(q))}">${esc(f.name)}</button>`).join("")}
              <span style="margin-left:auto;opacity:.65;font-size:11.5px">Press <kbd>?</kbd> for shortcuts</span>
            </div>
          </section>
          ${tab !== "images" ? `<aside id="ks-aside" class="ks-aside"></aside>` : ""}
        </div>
      </main>
    </div>`;

  const wrap = $(".ks-wrap", body);
  const qInput = $("#ks-q", wrap);
  const suggBox = $("#ks-sugg", wrap);

  // Load bookmarked URLs for live Save toggles
  const bookmarkedList = await kvGet("webBookmarks", []).catch(() => []);
  const bookmarkedSet = new Set((bookmarkedList || []).map((m) => m.url).filter(Boolean));

  const toggleBookmark = async (targetUrl, title, btn) => {
    const marks = [...((await kvGet("webBookmarks", []).catch(() => [])) || [])];
    const idx = marks.findIndex((m) => m.url === targetUrl);
    if (idx >= 0) {
      marks.splice(idx, 1);
      bookmarkedSet.delete(targetUrl);
      if (btn) { btn.classList.remove("saved"); btn.textContent = "Save"; }
      toast("Removed from bookmarks.", { ms: 1600 });
    } else {
      marks.unshift({ url: targetUrl, title: title || hostOf(targetUrl), t: Date.now() });
      bookmarkedSet.add(targetUrl);
      if (btn) { btn.classList.add("saved"); btn.textContent = "Saved"; }
      toast("Saved to bookmarks.", { ms: 1600 });
    }
    await kvSet("webBookmarks", marks.slice(0, 500));
  };

  // SERP live autocomplete dropdown (with ArrowDown/ArrowUp/Enter keyboard support)
  let suggTimer = null;
  let suggIdx = -1;
  qInput.addEventListener("input", () => {
    clearTimeout(suggTimer);
    suggIdx = -1;
    const val = qInput.value.trim();
    if (val.length < 2 || val.toLowerCase() === q.toLowerCase()) { suggBox.hidden = true; return; }
    suggTimer = setTimeout(async () => {
      const sMy = ++suggSeq;
      try {
        const d = await api(`search/suggest?q=${encodeURIComponent(val)}`);
        if (sMy !== suggSeq || document.activeElement !== qInput) return;
        const list = d?.suggestions || [];
        if (!list.length) { suggBox.hidden = true; return; }
        suggBox.innerHTML = list.map((s) => `<button type="button" data-ks-rel="${esc(s.text)}">${icon("search")}<span>${esc(s.text)}</span>${s.source === "wiki" ? `<em>Wiki</em>` : ""}</button>`).join("");
        suggBox.hidden = false;
      } catch { suggBox.hidden = true; }
    }, 150);
  });
  qInput.addEventListener("keydown", (e) => {
    if (suggBox.hidden) return;
    const opts = $$("button", suggBox);
    if (!opts.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      suggIdx = (suggIdx + (e.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length;
      opts.forEach((o, i) => o.classList.toggle("on", i === suggIdx));
      qInput.value = opts[suggIdx].dataset.ksRel || qInput.value;
    } else if (e.key === "Enter" && suggIdx >= 0 && opts[suggIdx]) {
      e.preventDefault();
      suggBox.hidden = true;
      navigate(opts[suggIdx].dataset.ksRel, { page: 1 });
    }
  });
  qInput.addEventListener("blur", () => setTimeout(() => { suggBox.hidden = true; }, 160));

  $("#ks-form", wrap).onsubmit = (e) => {
    e.preventDefault();
    suggBox.hidden = true;
    const v = qInput.value.trim();
    if (v) navigate(v, { page: 1 });
  };
  $("#ks-clear", wrap)?.addEventListener("click", () => { qInput.value = ""; suggBox.hidden = true; qInput.focus(); });
  $("#ks-sort", wrap)?.addEventListener("change", (e) => navigate(q, { sort: e.target.value, page: 1 }));
  $("#ks-time", wrap)?.addEventListener("change", (e) => navigate(q, { time: e.target.value, page: 1 }));
  $("[data-ks-home]", wrap)?.addEventListener("click", () => navigate("", { page: 1 }));
  $("#ks-keys-btn", wrap)?.addEventListener("click", () => openShortcutsModal());

  let lastSources = [];
  let lastResults = [];
  const drawSettings = () => {
    const panel = $("#ks-settings", wrap);
    const disabled = new Set(getDisabled());
    const safeOn = getSafe();
    const compact = getDensity() === "compact";
    const statById = new Map(lastSources.map((s) => [s.id, s]));
    panel.innerHTML = `
      <div class="ks-settings-head">
        <div><strong>Search sources &amp; privacy</strong><small class="muted">Toggle individual indexes, density, Safe Search, or export results</small></div>
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">
          <label class="ks-safe-toggle"><input type="checkbox" id="ks-compact-cb"${compact ? " checked" : ""}> <span>Compact view</span></label>
          <label class="ks-safe-toggle"><input type="checkbox" id="ks-safe-cb"${safeOn ? " checked" : ""}> <span>Safe Search</span></label>
          <button type="button" class="link-btn" id="ks-src-reset">Reset</button>
        </div>
      </div>
      <div class="ks-settings-grid">
        ${ALL_SOURCES.map(([id, label, desc]) => {
          const st = statById.get(id);
          const badge = st ? `<span class="ks-lat ${st.ok ? "ok" : "err"}">${st.ok ? `${st.ms}ms · ${st.count}` : "offline"}</span>` : "";
          return `<label class="ks-src-opt"><input type="checkbox" data-src-toggle="${id}"${disabled.has(id) ? "" : " checked"}> <span class="ks-src-opt-t"><strong>${esc(label)}</strong><small>${esc(desc)}</small></span>${badge}</label>`;
        }).join("")}
      </div>
      ${getBlockedHosts().length ? `
        <div class="ks-muted-hosts">
          <div class="ks-muted-head"><strong>Muted domains (${getBlockedHosts().length})</strong><button type="button" class="link-btn" id="ks-unmute-all">Unmute all</button></div>
          <div class="ks-muted-chips">${getBlockedHosts().map((h) => `<button type="button" class="ks-op-pill" data-ks-unmute="${esc(h)}" title="Unmute ${esc(h)}">${esc(h)} <span aria-hidden="true">×</span></button>`).join("")}</div>
        </div>` : ""}
      <div class="ks-settings-foot">
        <button type="button" class="btn btn-sm" id="ks-pin-search">${getPinned().some((p) => p.q.toLowerCase() === q.toLowerCase() && (p.tab || "web") === tab) ? "Unpin search" : "Pin search"}</button>
        <button type="button" class="btn btn-sm" id="ks-copy-search-url">Copy search link</button>
        ${lastResults.length ? `<button type="button" class="btn btn-sm" id="ks-exp-md">Copy Markdown</button><button type="button" class="btn btn-sm" id="ks-exp-json">Download JSON</button>` : ""}
        <div style="flex:1"></div>
        <button type="button" class="btn btn-sm" id="ks-src-cancel">Close</button>
        <button type="button" class="btn btn-sm btn-accent" id="ks-src-apply">Apply &amp; re-search</button>
      </div>`;
    $("#ks-pin-search", panel)?.addEventListener("click", (ev) => {
      const cur = getPinned();
      const exists = cur.some((p) => p.q.toLowerCase() === q.toLowerCase() && (p.tab || "web") === tab);
      if (exists) {
        setPinned(cur.filter((p) => !(p.q.toLowerCase() === q.toLowerCase() && (p.tab || "web") === tab)));
        ev.target.textContent = "Pin search";
        toast("Unpinned search.", { ms: 1400 });
      } else {
        setPinned([{ q, tab }, ...cur]);
        ev.target.textContent = "Unpin search";
        toast("Pinned to Kitsune Search home.", { ms: 1600 });
      }
    });
    $("#ks-copy-search-url", panel)?.addEventListener("click", () => {
      navigator.clipboard?.writeText(buildSearchUrl(q, { tab, sort, time })).then(() => toast("Copied search link."), () => {});
    });
    $("#ks-compact-cb", panel).onchange = (ev) => {
      const on = ev.target.checked;
      setDensity(on ? "compact" : "comfortable");
      wrap.classList.toggle("ks-compact", on);
    };
    $("#ks-exp-md", panel)?.addEventListener("click", () => {
      const md = `# Kitsune Search: ${q}\n\n` + lastResults.map((r, i) => `${i + 1}. [${r.title}](${r.url})${r.snippet ? `\n   ${r.snippet}` : ""}`).join("\n");
      navigator.clipboard?.writeText(md).then(() => toast("Copied results as Markdown."), () => {});
    });
    $("#ks-exp-json", panel)?.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify({ query: q, tab, results: lastResults }, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `kitsune-search-${q.replace(/[^a-z0-9]+/gi, "-").slice(0, 32) || "results"}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    $("#ks-src-cancel", panel).onclick = () => { panel.hidden = true; };
    $("#ks-unmute-all", panel)?.addEventListener("click", () => { setBlockedHosts([]); drawSettings(); toast("Unmuted all domains."); });
    panel.querySelectorAll("[data-ks-unmute]").forEach((btn) => btn.addEventListener("click", () => {
      const target = btn.dataset.ksUnmute;
      setBlockedHosts(getBlockedHosts().filter((x) => x !== target));
      drawSettings();
      toast(`Unmuted ${target}`);
    }));
    $("#ks-src-reset", panel).onclick = () => { setDisabled([]); setSafe(true); panel.hidden = true; navigate(q, { page: 1 }); };
    $("#ks-src-apply", panel).onclick = () => {
      const next = [];
      $$("[data-src-toggle]", panel).forEach((cb) => { if (!cb.checked) next.push(cb.dataset.srcToggle); });
      setDisabled(next);
      setSafe($("#ks-safe-cb", panel).checked);
      panel.hidden = true;
      navigate(q, { page: 1 });
    };
  };
  $("#ks-gear", wrap)?.addEventListener("click", () => {
    const panel = $("#ks-settings", wrap);
    if (!panel.hidden) { panel.hidden = true; return; }
    drawSettings();
    panel.hidden = false;
  });

  const updateSelected = () => {
    const cards = $$(".ks-card:not([hidden]), .ks-img-card", wrap);
    cards.forEach((c, i) => c.classList.toggle("is-sel", i === selectedIdx));
    if (selectedIdx >= 0 && cards[selectedIdx]) cards[selectedIdx].scrollIntoView({ block: "nearest", behavior: "smooth" });
  };

  // Delegated click handler
  wrap.addEventListener("click", (e) => {
    const tabBtn = e.target.closest("[data-ks-tab]");
    if (tabBtn) { navigate(q, { tab: tabBtn.dataset.ksTab, page: 1 }); return; }

    const relBtn = e.target.closest("[data-ks-rel]");
    if (relBtn) { suggBox.hidden = true; navigate(relBtn.dataset.ksRel, { page: 1 }); return; }

    const refBtn = e.target.closest("[data-ks-refine]");
    if (refBtn) {
      const op = refBtn.dataset.ksRefine;
      const append = refBtn.dataset.ksAppend === "1";
      if (append) {
        const nextQ = q.includes(op) ? q : `${q} ${op}`.trim();
        navigate(nextQ, { page: 1 });
      } else {
        const base = q.replace(/\s*site:\S+/gi, "").trim();
        navigate(`${base} ${op}`, { page: 1 });
      }
      return;
    }

    const rmOpBtn = e.target.closest("[data-ks-rm-op]");
    if (rmOpBtn) {
      const op = rmOpBtn.dataset.ksRmOp;
      const nextQ = q.replace(op, " ").replace(/\s+/g, " ").trim();
      navigate(nextQ || q, { page: 1 });
      return;
    }

    const filterBtn = e.target.closest("[data-ks-filter]");
    if (filterBtn) {
      const src = filterBtn.dataset.ksFilter;
      activeSourceFilter = activeSourceFilter === src ? "" : src;
      $$("[data-ks-filter]", wrap).forEach((b) => b.classList.toggle("on", b.dataset.ksFilter === activeSourceFilter));
      $$(".ks-card", wrap).forEach((card) => {
        const list = (card.dataset.sources || "").split(",");
        card.hidden = !!activeSourceFilter && !list.includes(activeSourceFilter);
      });
      return;
    }

    const audioBtn = e.target.closest("[data-ks-audio]");
    if (audioBtn) {
      try { new Audio(audioBtn.dataset.ksAudio).play(); } catch {}
      return;
    }

    const copyBtn = e.target.closest("[data-ks-copy]");
    if (copyBtn) {
      navigator.clipboard?.writeText(copyBtn.dataset.ksCopy).then(() => toast("Copied to clipboard.", { ms: 1400 }), () => {});
      return;
    }

    const muteBtn = e.target.closest("[data-ks-mute]");
    if (muteBtn) {
      const h = (muteBtn.dataset.ksMute || "").toLowerCase();
      if (!h) return;
      setBlockedHosts([...getBlockedHosts(), h]);
      $$(".ks-card", wrap).forEach((c) => {
        if (hostOf(c.dataset.url || "").toLowerCase() === h) c.remove();
      });
      toast(`Muted ${h}. Undo in Search Settings.`, { ms: 2600 });
      return;
    }

    const saveBtn = e.target.closest("[data-ks-save]");
    if (saveBtn) {
      const card = saveBtn.closest(".ks-card");
      toggleBookmark(saveBtn.dataset.ksSave, card?.dataset.title || "", saveBtn);
      return;
    }

    const quickBtn = e.target.closest("[data-ks-quick]");
    if (quickBtn) {
      const card = quickBtn.closest(".ks-card");
      const box = card?.querySelector(".ks-quick-box");
      if (!box) return;
      if (!box.hidden && box.dataset.loaded === "1") { box.hidden = true; quickBtn.textContent = "Quick read"; return; }
      box.hidden = false;
      if (box.dataset.loaded === "1") { quickBtn.textContent = "Hide"; return; }
      quickBtn.textContent = "Loading…";
      box.innerHTML = `<span class="muted" style="font-size:12.5px">Fetching clean excerpt…</span>`;
      api("browse?url=" + encodeURIComponent(quickBtn.dataset.ksQuick)).then((r) => {
        if (!r?.html) throw new Error("No readable HTML available.");
        const d = new DOMParser().parseFromString(r.html, "text/html");
        d.querySelectorAll("script,style,nav,header,footer,aside,noscript,svg,form").forEach((n) => n.remove());
        const paras = [...d.querySelectorAll("article p, main p, p")].map((p) => p.textContent.replace(/\s+/g, " ").trim()).filter((t) => t.length > 60).slice(0, 3);
        const text = paras.join(" ").slice(0, 560);
        const words = (d.body?.textContent || "").trim().split(/\s+/).filter(Boolean).length;
        const mins = Math.max(1, Math.round(words / 220));
        box.dataset.loaded = "1";
        quickBtn.textContent = "Hide";
        box.innerHTML = text
          ? `<p>${highlight(text, q)}${text.length >= 560 ? "…" : ""}</p><div class="ks-quick-meta"><span>~${words.toLocaleString()} words · ${mins} min read</span><button type="button" class="link-btn" data-ks-reader="${esc(quickBtn.dataset.ksQuick)}">Open full Reader Mode →</button></div>`
          : `<span class="muted" style="font-size:12.5px">Couldn't extract a clean excerpt. Try Peek or Reader Mode.</span>`;
      }).catch(() => {
        quickBtn.textContent = "Quick read";
        box.innerHTML = `<span class="muted" style="font-size:12.5px">Couldn't preview this page inline. Try opening it in a tab.</span>`;
      });
      return;
    }

    const readerBtn = e.target.closest("[data-ks-reader]");
    if (readerBtn) { ctx.openReader?.(readerBtn.dataset.ksReader); return; }

    const peekBtn = e.target.closest("[data-ks-peek]");
    if (peekBtn) { ctx.peek?.(peekBtn.dataset.ksPeek); return; }

    const newTabBtn = e.target.closest("[data-ks-newtab]");
    if (newTabBtn) { ctx.go(newTabBtn.dataset.ksNewtab, { newTab: true }); return; }

    const hashBtn = e.target.closest("[data-ks-hash]");
    if (hashBtn) { location.hash = hashBtn.dataset.ksHash; return; }

    const lbBtn = e.target.closest("[data-ks-lightbox]");
    if (lbBtn) {
      openImageLightbox(allImages, Number(lbBtn.dataset.ksLightbox) || 0, ctx);
      return;
    }

    const moreBtn = e.target.closest("#ks-load-more");
    if (moreBtn) { loadMore(moreBtn); return; }

    const openEl = e.target.closest("[data-ks-open]");
    if (openEl) {
      e.preventDefault();
      ctx.go(openEl.dataset.ksOpen, { newTab: e.metaKey || e.ctrlKey || e.shiftKey });
    }
  });

  // Keyboard navigation
  wrap.addEventListener("keydown", (e) => {
    if (e.target === qInput || e.target.tagName === "SELECT" || e.target.tagName === "INPUT") {
      if (e.key === "Escape") { suggBox.hidden = true; qInput.blur(); wrap.focus(); }
      return;
    }
    const cards = $$(".ks-card:not([hidden]), .ks-img-card", wrap);
    if (e.key === "/") { e.preventDefault(); qInput.focus(); qInput.select(); return; }
    if (e.key === "?") { e.preventDefault(); openShortcutsModal(); return; }
    if (e.key === "t") {
      e.preventDefault();
      const idx = TABS.findIndex((x) => x.id === tab);
      navigate(q, { tab: TABS[(idx + 1) % TABS.length].id, page: 1 });
      return;
    }
    if (e.key === "j" || e.key === "ArrowDown") { e.preventDefault(); if (cards.length) { selectedIdx = Math.min(cards.length - 1, selectedIdx + 1); updateSelected(); } return; }
    if (e.key === "k" || e.key === "ArrowUp") { e.preventDefault(); if (cards.length) { selectedIdx = Math.max(0, selectedIdx - 1); updateSelected(); } return; }
    if (selectedIdx >= 0 && cards[selectedIdx]) {
      const card = cards[selectedIdx];
      const u = card.dataset.url;
      if (e.key === "Enter") { e.preventDefault(); ctx.go(u, { newTab: e.shiftKey || e.metaKey || e.ctrlKey }); }
      if (e.key === "r") { e.preventDefault(); ctx.openReader?.(u); }
      if (e.key === "p") { e.preventDefault(); ctx.peek?.(u); }
      if (e.key === "q") { e.preventDefault(); card.querySelector("[data-ks-quick]")?.click(); }
      if (e.key === "m") { e.preventDefault(); card.querySelector("[data-ks-mute]")?.click(); }
      if (e.key === "s") { e.preventDefault(); toggleBookmark(u, card.dataset.title || "", card.querySelector("[data-ks-save]")); }
      if (e.key === "c") { e.preventDefault(); navigator.clipboard?.writeText(u).then(() => toast("Copied link.", { ms: 1300 }), () => {}); }
    }
  });

  // Client-side instant cards (color swatch, dev tools, unit conversion, math, webanswers)
  const instantSlot = $("#ks-instant", wrap);
  const color = tryColorCard(q);
  const devTool = !color ? tryDevTool(q) : null;
  const unit = !color && !devTool ? tryUnitConvert(q) : null;
  const syncInst = !color && !devTool && !unit ? ctx.instantMatch?.(q) : null;

  if (color) {
    instantSlot.innerHTML = `
      <div class="ks-color-card">
        <div class="ks-color-swatch" style="background:${color.hex}"></div>
        <div class="ks-color-vals">
          <span class="ks-instant-tag">Color preview</span>
          <div class="ks-color-grid">
            <button type="button" data-ks-copy="${color.hex}"><em>HEX</em><code>${color.hex}</code></button>
            <button type="button" data-ks-copy="${color.rgb}"><em>RGB</em><code>${color.rgb}</code></button>
            <button type="button" data-ks-copy="${color.hsl}"><em>HSL</em><code>${color.hsl}</code></button>
          </div>
        </div>
      </div>`;
  } else if (devTool?.kind === "timer") {
    let left = devTool.seconds;
    let running = true;
    const fmt = (s) => {
      const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
      return `${h ? `${h}:` : ""}${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
    };
    instantSlot.innerHTML = `
      <div class="ks-instant ks-timer">
        <div><span class="ks-instant-tag">Countdown timer</span><strong id="ks-timer-val">${fmt(left)}</strong><small id="ks-timer-msg">Running…</small></div>
        <div style="display:flex;gap:6px"><button type="button" class="btn btn-sm" id="ks-timer-toggle">Pause</button><button type="button" class="btn btn-sm" id="ks-timer-reset">Reset</button></div>
      </div>`;
    const iv = setInterval(() => {
      if (my !== activeSeq || !instantSlot.isConnected) { clearInterval(iv); return; }
      if (!running) return;
      left = Math.max(0, left - 1);
      const valEl = $("#ks-timer-val", instantSlot);
      if (valEl) valEl.textContent = fmt(left);
      if (left === 0) {
        running = false;
        const msgEl = $("#ks-timer-msg", instantSlot);
        if (msgEl) msgEl.textContent = "Time's up!";
        toast("Timer finished!", { ms: 4000 });
        clearInterval(iv);
      }
    }, 1000);
    $("#ks-timer-toggle", instantSlot)?.addEventListener("click", (ev) => {
      running = !running;
      ev.target.textContent = running ? "Pause" : "Resume";
      const msgEl = $("#ks-timer-msg", instantSlot);
      if (msgEl) msgEl.textContent = running ? "Running…" : "Paused";
    });
    $("#ks-timer-reset", instantSlot)?.addEventListener("click", () => {
      left = devTool.seconds;
      const valEl = $("#ks-timer-val", instantSlot);
      if (valEl) valEl.textContent = fmt(left);
    });
  } else if (devTool) {
    instantSlot.innerHTML = `
      <div class="ks-instant">
        <div><span class="ks-instant-tag">${esc(devTool.tag)}</span><strong class="ks-mono-val" id="ks-dev-val">${esc(devTool.title)}</strong><small>${esc(devTool.detail)}</small></div>
        <div style="display:flex;gap:6px">
          ${devTool.regen ? `<button type="button" class="btn btn-sm" id="ks-dev-regen">New</button>` : ""}
          <button type="button" class="btn btn-sm btn-accent" id="ks-dev-copy" data-ks-copy="${esc(devTool.title)}">Copy</button>
        </div>
      </div>`;
    $("#ks-dev-regen", instantSlot)?.addEventListener("click", () => {
      const next = devTool.kind === "uuid" ? crypto.randomUUID() : genPassword(devTool.len);
      $("#ks-dev-val", instantSlot).textContent = next;
      $("#ks-dev-copy", instantSlot).dataset.ksCopy = next;
    });
  } else if (unit) {
    instantSlot.innerHTML = `
      <div class="ks-instant">
        <div><span class="ks-instant-tag">${esc(unit.tag)}</span><strong>${esc(unit.title)}</strong><small>${esc(unit.detail)}</small></div>
        <button type="button" class="btn btn-sm btn-accent" data-ks-copy="${esc(unit.value)}">Copy</button>
      </div>`;
  } else if (syncInst && syncInst.kind === "calc") {
    instantSlot.innerHTML = `
      <div class="ks-instant">
        <div><span class="ks-instant-tag">${esc(syncInst.tag)}</span><strong>${esc(syncInst.title)}</strong></div>
        <button type="button" class="btn btn-sm btn-accent" data-ks-copy="${esc(syncInst.value)}">Copy</button>
      </div>`;
  } else {
    import("./webanswers.js").then((A) => A.answer(q)).then((ans) => {
      if (my !== activeSeq || !ans) return;
      instantSlot.innerHTML = `
        <div class="ks-instant">
          <div><span class="ks-instant-tag">${esc(ans.kind)}</span><strong>${esc(ans.value)}</strong><small>${esc(ans.detail)}</small></div>
          <button type="button" class="btn btn-sm btn-accent" data-ks-copy="${esc(ans.value)}">Copy</button>
        </div>`;
    }).catch(() => {});
  }

  // Local Kitsune matches (works 100% offline)
  searchLocalKitsune(q).then((local) => {
    if (my !== activeSeq || !local.length) return;
    $("#ks-local", wrap).innerHTML = `
      <div class="ks-local">
        <span class="ks-local-lbl">In your Kitsune</span>
        ${local.map((it) => it.hash
          ? `<button type="button" class="ks-local-chip" data-ks-hash="${esc(it.hash)}">${icon(it.icon)}<em>${esc(it.kind)}</em><span>${esc(it.title)}</span></button>`
          : `<button type="button" class="ks-local-chip" data-ks-open="${esc(it.url)}">${icon(it.icon)}<em>${esc(it.kind)}</em><span>${esc(it.title)}</span></button>`
        ).join("")}
      </div>`;
  }).catch(() => {});

  const fetchPage = async (pg) => {
    const disabled = getDisabled();
    const blocked = getBlockedHosts();
    const params = new URLSearchParams({ q, tab, page: String(pg), sort, time, safe: getSafe() ? "1" : "0" });
    if (disabled.length) params.set("excludeSources", disabled.join(","));
    if (blocked.length) params.set("excludeHosts", blocked.join(","));
    return api(`search?${params.toString()}`);
  };

  let data;
  try {
    data = await fetchPage(page);
  } catch (e) {
    if (my !== activeSeq) return;
    $("#ks-status", wrap).innerHTML = `<span class="ks-err-txt">Search service error: ${esc(e.message || e)}</span>`;
    $("#ks-results", wrap).innerHTML = `<div class="ks-empty"><h3>Couldn't reach live search</h3><p class="muted">Your local Kitsune matches still work above, or open your query on an external engine below.</p></div>`;
    return;
  }
  if (my !== activeSeq) return;
  lastSources = data.sources || [];
  const blockedSet = new Set(getBlockedHosts());
  const rawResults = data.results || [];
  const mutedCount = blockedSet.size ? rawResults.filter((r) => blockedSet.has((r.host || hostOf(r.url)).toLowerCase())).length : 0;
  lastResults = blockedSet.size ? rawResults.filter((r) => !blockedSet.has((r.host || hostOf(r.url)).toLowerCase())) : rawResults;
  data.results = lastResults;
  data.total = lastResults.length;

  // Smart intent jump banner
  const intentLabels = { code: ["Code", "code"], papers: ["Papers", "papers"], discussions: ["Forums", "discussions"], news: ["News", "news"] };
  if (tab === "web" && intentLabels[data.intent]) {
    const [lbl, tid] = intentLabels[data.intent];
    $("#ks-intent", wrap).innerHTML = `<div class="ks-intent-bar"><span>This looks like a <strong>${lbl.toLowerCase()}</strong> query.</span><button type="button" data-ks-tab="${tid}">Switch to ${lbl} tab →</button></div>`;
  }

  // Did you mean banner
  if (data.didYouMean) {
    $("#ks-dym", wrap).innerHTML = `<div class="ks-dym">Did you mean <button type="button" data-ks-rel="${esc(data.didYouMean)}">${esc(data.didYouMean)}</button>?</div>`;
  }

  // Dictionary card
  if (data.dictionary) {
    $("#ks-dict", wrap).innerHTML = renderDictionaryCard(data.dictionary);
  }

  // Status bar + clickable source chips with latency + Open top 3
  const okSources = lastSources.filter((s) => s.ok && s.count > 0);
  const srcChips = okSources.map((s) => `<button type="button" class="ks-src-chip" data-ks-filter="${esc(s.id)}" title="${esc(s.name)} responded in ${s.ms || 0}ms">${esc(s.name)} <b>${s.count}</b></button>`).join("");
  const top3Btn = tab !== "images" && data.results?.length >= 3
    ? `<button type="button" class="ks-src-chip" id="ks-open-top3" title="Open the top 3 results in new tabs">Open top 3 ↗</button>`
    : "";
  $("#ks-status", wrap).innerHTML = `
    <span class="ks-count"><strong>${data.total}</strong> result${data.total === 1 ? "" : "s"} · <strong>${data.tookMs}ms</strong>${data.cached ? " · cached" : ""}${mutedCount ? ` · <span class="muted">${mutedCount} muted</span>` : ""}</span>
    ${srcChips ? `<span class="ks-src-bar">${srcChips}${top3Btn}</span>` : top3Btn}`;
  $("#ks-open-top3", wrap)?.addEventListener("click", () => {
    data.results.slice(0, 3).forEach((r) => ctx.go(r.url, { newTab: true }));
    toast("Opened top 3 results in new tabs.", { ms: 1800 });
  });

  // Direct Featured Answer card (when answering questions without a Knowledge Card)
  if (data.directAnswer && !color && !devTool && !unit && !syncInst) {
    const da = data.directAnswer;
    instantSlot.innerHTML = `
      <div class="ks-direct-answer">
        <span class="ks-instant-tag">Featured answer · ${esc(da.source || da.host)}</span>
        <p class="ks-da-text">${highlight(da.snippet, q)}</p>
        <div class="ks-da-foot">
          <a href="${esc(da.url)}" data-ks-open="${esc(da.url)}"><strong>${esc(da.title)}</strong> <span>${esc(da.host)}</span></a>
          <div style="display:flex;gap:6px;flex-shrink:0">
            <button type="button" class="btn btn-sm" data-ks-reader="${esc(da.url)}">Reader</button>
            <button type="button" class="btn btn-sm btn-accent" data-ks-open="${esc(da.url)}">Open</button>
          </div>
        </div>
      </div>`;
  }

  // Operator pills (clickable to remove that operator and re-search)
  const ops = [];
  (data.operators?.sites || []).forEach((s) => ops.push(`site:${s}`));
  (data.operators?.phrases || []).forEach((p) => ops.push(`"${p}"`));
  (data.operators?.excludes || []).forEach((x) => ops.push(`-${x}`));
  (data.operators?.intitles || []).forEach((t) => ops.push(`intitle:${t}`));
  (data.operators?.inurls || []).forEach((u) => ops.push(`inurl:${u}`));
  (data.operators?.filetypes || []).forEach((f) => ops.push(`filetype:${f}`));
  if (data.operators?.afterYear) ops.push(`after:${data.operators.afterYear}`);
  if (data.operators?.beforeYear) ops.push(`before:${data.operators.beforeYear}`);
  if (ops.length) {
    const opsEl = $("#ks-ops", wrap);
    opsEl.innerHTML = ops.map((o) => `<button type="button" class="ks-op-pill" data-ks-rm-op="${esc(o)}" title="Remove ${esc(o)}">${esc(o)} <span aria-hidden="true">×</span></button>`).join("");
    opsEl.hidden = false;
  }

  // Results
  const resEl = $("#ks-results", wrap);
  if (data.results?.length) {
    if (tab === "images") {
      allImages = data.results;
      resEl.innerHTML = data.results.map((r, i) => renderImageCard(r, i)).join("");
    } else {
      resEl.innerHTML = data.results.map((r, i) => renderResultCard(r, q, i, bookmarkedSet, { hero: i === 0 && page === 1 && tab === "web" && r.score >= 16 })).join("");
    }
  } else {
    const anyFailed = lastSources.some((s) => !s.ok);
    resEl.innerHTML = `
      <div class="ks-empty">
        <h3>${anyFailed ? "No live results came back" : `No results for “${esc(q)}”`}</h3>
        <p class="muted">${anyFailed
          ? "The upstream search indexes couldn't be reached right now. Try a fallback engine below or check your connection."
          : "Try broader keywords, switch the time filter to Any time, or jump to another tab."}</p>
      </div>`;
  }

  // Sidebar: Knowledge Card + Quick Refinements
  const aside = $("#ks-aside", wrap);
  if (aside) {
    const knowHtml = data.answer ? `
      <div class="ks-know">
        ${data.answer.thumb ? `<div class="ks-know-media"><img class="ks-know-img" src="${esc(data.answer.thumb)}" alt="${esc(data.answer.title)}" referrerpolicy="no-referrer"></div>` : ""}
        <div class="ks-know-body">
          <span class="ks-know-src">${esc(data.answer.source)}</span>
          <h2>${esc(data.answer.title)}</h2>
          ${data.answer.description ? `<p class="ks-know-desc">${esc(data.answer.description)}</p>` : ""}
          <p class="ks-know-text">${esc(data.answer.extract)}</p>
          <div class="ks-know-acts">
            <button type="button" class="btn btn-sm btn-accent" data-ks-open="${esc(data.answer.url)}">Read article</button>
            <button type="button" class="btn btn-sm" data-ks-reader="${esc(data.answer.url)}">Reader Mode</button>
          </div>
        </div>
      </div>` : "";
    const refineHtml = `
      <div class="ks-panel">
        <h4>Focus this search</h4>
        <div class="ks-refine-grid">
          ${QUICK_REFINEMENTS.map((r) => `<button type="button" class="ks-refine-btn" data-ks-refine="${esc(r.op)}"${r.append ? ` data-ks-append="1"` : ""}>${esc(r.label)}</button>`).join("")}
        </div>
        <p class="ks-bang-hint">Bangs: <kbd>!w</kbd> wiki · <kbd>!i</kbd> images · <kbd>!p</kbd> papers · <kbd>!c</kbd> code · <kbd>!n</kbd> news · <kbd>!r</kbd> reddit · <kbd>!gh</kbd> github · <kbd>!ia</kbd> archive</p>
      </div>`;
    aside.innerHTML = knowHtml + refineHtml;
  }

  // Related queries
  if (data.related?.length) {
    const relEl = $("#ks-related", wrap);
    relEl.innerHTML = `<span class="ks-rel-lbl">Related</span>${data.related.map((rq) => `<button type="button" class="ks-rel-chip" data-ks-rel="${esc(rq)}">${icon("search")}<span>${esc(rq)}</span></button>`).join("")}`;
    relEl.hidden = false;
  }

  // Seamless Load more pagination
  if (data.results?.length >= 10) {
    const pager = $("#ks-pager", wrap);
    pager.innerHTML = `<button type="button" class="btn ks-more-btn" id="ks-load-more">Load more results</button>`;
    pager.hidden = false;
  }

  async function loadMore(btn) {
    btn.disabled = true;
    btn.textContent = "Loading more…";
    try {
      const nextPage = loadedPage + 1;
      const more = await fetchPage(nextPage);
      if (my !== activeSeq) return;
      loadedPage = nextPage;
      const existing = new Set($$(".ks-card, .ks-img-card", resEl).map((el) => el.dataset.url));
      const fresh = (more.results || []).filter((r) => !existing.has(r.url));
      if (!fresh.length) { btn.textContent = "No more results"; return; }
      const baseIdx = $$(".ks-card, .ks-img-card", resEl).length;
      if (tab === "images") {
        allImages = [...allImages, ...fresh];
        resEl.insertAdjacentHTML("beforeend", fresh.map((r, i) => renderImageCard(r, baseIdx + i)).join(""));
      } else {
        resEl.insertAdjacentHTML("beforeend", fresh.map((r, i) => renderResultCard(r, q, baseIdx + i, bookmarkedSet)).join(""));
      }
      btn.disabled = false;
      btn.textContent = "Load more results";
    } catch {
      btn.disabled = false;
      btn.textContent = "Retry loading more";
    }
  }

  return { title: `${q} — Kitsune Search`, count: data.total || 0 };
}

function openShortcutsModal() {
  $(".ks-lb")?.remove();
  const m = document.createElement("div");
  m.className = "ks-lb";
  m.innerHTML = `
    <div class="ks-lb-bg" data-close></div>
    <div class="ks-modal" role="dialog" aria-label="Keyboard shortcuts">
      <div class="ks-modal-head"><h3>Keyboard shortcuts</h3><button type="button" class="ks-clear" data-close>×</button></div>
      <div class="ks-key-grid">
        <div><kbd>/</kbd><span>Focus search box</span></div>
        <div><kbd>j</kbd> / <kbd>↓</kbd><span>Next result</span></div>
        <div><kbd>k</kbd> / <kbd>↑</kbd><span>Previous result</span></div>
        <div><kbd>Enter</kbd><span>Open selected result</span></div>
        <div><kbd>q</kbd><span>Toggle Quick read excerpt</span></div>
        <div><kbd>r</kbd><span>Open in Reader Mode</span></div>
        <div><kbd>p</kbd><span>Open in side Peek</span></div>
        <div><kbd>s</kbd><span>Save / unsave bookmark</span></div>
        <div><kbd>m</kbd><span>Mute selected site</span></div>
        <div><kbd>c</kbd><span>Copy selected result link</span></div>
        <div><kbd>t</kbd><span>Cycle search tabs</span></div>
      </div>
    </div>`;
  document.body.append(m);
  const close = () => { m.remove(); document.removeEventListener("keydown", onKey); };
  const onKey = (e) => { if (e.key === "Escape") close(); };
  m.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) close(); });
  document.addEventListener("keydown", onKey);
}

function openImageLightbox(images, startIdx, ctx) {
  if (!images.length) return;
  $(".ks-lb")?.remove();
  let idx = Math.max(0, Math.min(images.length - 1, startIdx));
  const lb = document.createElement("div");
  lb.className = "ks-lb";
  const draw = () => {
    const r = images[idx];
    const dims = r.meta?.width && r.meta?.height ? `${r.meta.width}×${r.meta.height}` : "";
    lb.innerHTML = `
      <div class="ks-lb-bg" data-close></div>
      <button type="button" class="ks-lb-nav prev" data-prev aria-label="Previous">‹</button>
      <div class="ks-lb-box" role="dialog" aria-label="${esc(r.title)}">
        <img src="${esc(r.imageUrl || r.thumb)}" alt="${esc(r.title)}" referrerpolicy="no-referrer">
        <div class="ks-lb-bar">
          <div style="min-width:0"><strong>${esc(r.title)}</strong><small>${esc([r.meta?.license, dims, `${idx + 1} / ${images.length}`].filter(Boolean).join(" · "))}</small></div>
          <div class="ks-lb-acts">
            <button type="button" class="btn btn-sm btn-accent" data-open>Visit source</button>
            <button type="button" class="btn btn-sm" data-close>Close</button>
          </div>
        </div>
      </div>
      <button type="button" class="ks-lb-nav next" data-next aria-label="Next">›</button>`;
  };
  draw();
  document.body.append(lb);
  const close = () => { lb.remove(); document.removeEventListener("keydown", onKey); };
  const step = (d) => { idx = (idx + d + images.length) % images.length; draw(); };
  lb.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) close();
    if (e.target.closest("[data-prev]")) step(-1);
    if (e.target.closest("[data-next]")) step(1);
    if (e.target.closest("[data-open]")) { const u = images[idx].url; close(); ctx.go(u); }
  });
  const onKey = (e) => {
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  };
  document.addEventListener("keydown", onKey);
}
