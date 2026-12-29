// Kitsune Browser Pro: Vertical Tab Sidebar, Status Bar, Reading Progress,
// Floating Reader Pill, Smart Omnibox (!bangs, instant math, unit conversion,
// kitsune: pages), Command Center Hub, Tab Health tools, plus Pro Member Extras:
// - Live Membership Tier awareness (Free stays 100% free; Plus & Premium unlock extras)
// - Focus Shield Mode (Focus Timer + Web Audio Ambient Soundscapes + Eye Comfort)
// - AI Page Briefing (6 modes) & Multi-Tab Research Synthesis (Premium)
// - Smart Domain Rules (auto mode, dark page, zoom, tab group color)
// - Reading Analytics & 14-Day Heatmap (with CSV / Markdown export)
// - Custom !bangs Manager & Enhanced Instant Converters
// - One-Click Quote Capture to Member Quote Vault (flows to Poster Maker)
// - Auto-Suspend Idle Tabs timer & RAM Saved indicator
// - Workspace JSON Export / Import & Snapshot History
import { $, $$, esc, icon, toast, modal, plural, downloadBlob } from "./util.js";
import { kvGet, kvSet } from "./store.js";
import {
  hasTier,
  getTier,
  getTierLimits,
  getMembership,
  saveMembership,
  onMembershipChange,
} from "./membership.js";

const PREF_VERT = "kitsune.webVerticalTabs";
const PREF_STATUS = "kitsune.webStatusBar";
const PREF_GROUPS = "kitsune.webTabGroups";
const PREF_RULES = "kitsune.webProRules.v1";
const PREF_BANGS = "kitsune.webProBangs.v1";
const PREF_STATS = "kitsune.webProStats.v1";
const PREF_AUTOSUSPEND = "kitsune.webAutoSuspendMin";
const PREF_SNAPS = "kitsune.webProSnapshots.v1";
const PREF_NOTES = "kitsune.webProNotes.v1";
const PREF_QUEUE = "kitsune.webProQueue.v1";
const PREF_BLOCKLIST = "kitsune.webProFocusBlock.v1";

const DEFAULT_FOCUS_BLOCK = ["reddit.com", "x.com", "twitter.com", "news.ycombinator.com", "youtube.com"];

const NOTE_TAGS = [
  { id: "important", label: "Important" },
  { id: "factcheck", label: "Fact-Check" },
  { id: "quote", label: "Quote" },
  { id: "idea", label: "Idea" },
  { id: "later", label: "Follow Up" },
];

const PRO_TEMPLATES = [
  {
    id: "research",
    name: "Deep Research",
    color: "blue",
    desc: "Wikipedia, arXiv, Marginalia",
    tabs: [
      { title: "Wikipedia", url: "https://en.wikipedia.org/wiki/Main_Page", mode: "reader" },
      { title: "arXiv", url: "https://arxiv.org/", mode: "page" },
      { title: "Marginalia", url: "https://search.marginalia.nu/", mode: "page" },
    ],
  },
  {
    id: "reading",
    name: "Classic Reading",
    color: "amber",
    desc: "Standard Ebooks, Public Domain Review, Wikisource",
    tabs: [
      { title: "Standard Ebooks", url: "https://standardebooks.org/ebooks", mode: "page" },
      { title: "Public Domain Review", url: "https://publicdomainreview.org/", mode: "reader" },
      { title: "Wikisource", url: "https://en.wikisource.org/wiki/Main_Page", mode: "page" },
    ],
  },
  {
    id: "dev",
    name: "Developer Docs",
    color: "green",
    desc: "MDN, Hacker News, GitHub",
    tabs: [
      { title: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/", mode: "page" },
      { title: "Hacker News", url: "https://news.ycombinator.com/", mode: "page" },
      { title: "GitHub Explore", url: "https://github.com/explore", mode: "page" },
    ],
  },
  {
    id: "essays",
    name: "Longform Essays",
    color: "purple",
    desc: "Aeon, The Marginalian, Smithsonian",
    tabs: [
      { title: "Aeon", url: "https://aeon.co/", mode: "reader" },
      { title: "The Marginalian", url: "https://www.themarginalian.org/", mode: "reader" },
      { title: "Smithsonian Magazine", url: "https://www.smithsonianmag.com/", mode: "reader" },
    ],
  },
];

let _focusPausedUntil = 0;

export const GROUP_COLORS = {
  red: { label: "Red", hex: "#e5534b" },
  amber: { label: "Amber", hex: "#e3b341" },
  green: { label: "Green", hex: "#3fb950" },
  blue: { label: "Blue", hex: "#539bf5" },
  purple: { label: "Purple", hex: "#b083f0" },
  pink: { label: "Pink", hex: "#f47067" },
};

const BANGS = {
  k: { name: "Kitsune Search", tpl: "kitsune:search?q={q}" },
  w: { name: "Wikipedia", tpl: "https://en.wikipedia.org/w/index.php?search={q}" },
  d: { name: "DuckDuckGo", tpl: "https://html.duckduckgo.com/html/?q={q}" },
  m: { name: "Marginalia", tpl: "https://search.marginalia.nu/search?query={q}" },
  b: { name: "Brave Search", tpl: "https://search.brave.com/search?q={q}" },
  gh: { name: "GitHub", tpl: "https://github.com/search?q={q}" },
  yt: { name: "YouTube", tpl: "https://www.youtube.com/results?search_query={q}" },
  r: { name: "Reddit", tpl: "https://www.reddit.com/search/?q={q}" },
  mdn: { name: "MDN Docs", tpl: "https://developer.mozilla.org/en-US/search?q={q}" },
  so: { name: "Stack Overflow", tpl: "https://stackoverflow.com/search?q={q}" },
  hn: { name: "Hacker News", tpl: "https://hn.algolia.com/?q={q}" },
  se: { name: "Standard Ebooks", tpl: "https://standardebooks.org/ebooks?query={q}" },
  wt: { name: "Wiktionary", tpl: "https://en.wiktionary.org/w/index.php?search={q}" },
  arxiv: { name: "arXiv", tpl: "https://arxiv.org/search/?query={q}&searchtype=all" },
  npm: { name: "npm", tpl: "https://www.npmjs.com/search?q={q}" },
  pypi: { name: "PyPI", tpl: "https://pypi.org/search/?q={q}" },
  maps: { name: "OpenStreetMap", tpl: "https://www.openstreetmap.org/search?query={q}" },
  ytm: { name: "YouTube Music", tpl: "https://music.youtube.com/search?q={q}" },
  wiki: { name: "Wikipedia", tpl: "https://en.wikipedia.org/w/index.php?search={q}" },
  dict: { name: "Wiktionary", tpl: "https://en.wiktionary.org/w/index.php?search={q}" },
};

const AI_MODES = [
  {
    id: "tldr",
    label: "TL;DR",
    title: "Pro TL;DR Briefing",
    desc: "3 crisp bullets + bottom line",
    prompt: "Give me a sharp TL;DR of this page: 3 concise bullet points covering the core facts, followed by a single-sentence bottom line.",
  },
  {
    id: "takeaways",
    label: "Key Takeaways",
    title: "Pro Key Takeaways",
    desc: "Structured insights & nuance",
    prompt: "Extract the 5–7 most valuable takeaways from this page as clear, scannable bullets. Note any caveats, assumptions, or open questions.",
  },
  {
    id: "eli5",
    label: "ELI5",
    title: "Pro Simple Explanation",
    desc: "Plain-English breakdown",
    prompt: "Explain this page's main topic simply, as if to a curious beginner, using one clear analogy and avoiding jargon.",
  },
  {
    id: "cards",
    label: "Flashcards",
    title: "Pro Study Flashcards",
    desc: "Q&A deck for recall",
    prompt: "Turn the key concepts on this page into 6 concise study flashcards formatted as:\nQ: ...\nA: ...",
  },
  {
    id: "critique",
    label: "Fact-Check",
    title: "Pro Critical Audit",
    desc: "Claims, sources & biases",
    prompt: "Audit the main claims made on this page. List: (1) core verifiable claims, (2) evidence cited on the page, (3) potential gaps, biases, or things worth double-checking.",
  },
  {
    id: "actions",
    label: "Action Items",
    title: "Pro Action Items",
    desc: "Concrete next steps",
    prompt: "Extract a prioritized checklist of concrete, practical action items or recommendations from this page.",
  },
];

const AMBIENT_TRACKS = [
  { id: "rain", label: "Soft Rain", freq: 1100, q: 0.7, gain: 0.14 },
  { id: "fire", label: "Fireplace", freq: 340, q: 1.4, gain: 0.22 },
  { id: "wind", label: "Night Wind", freq: 520, q: 2.1, gain: 0.12 },
  { id: "library", label: "Library Hum", freq: 180, q: 0.9, gain: 0.18 },
];

const collapsedGroups = new Set();
let _hoverUrl = "";
let _readStats = { words: 0, pct: 0, minLeft: 0 };
let _filterQ = "";
let _suspendedCount = 0;
let _autoSuspendTimer = null;
let _focusTimer = { active: false, mins: 25, endsAt: 0, iv: null, mode: "focus" };
let _ambientCtx = null;
let _ambientNodes = {};
let _membershipUnsub = null;
let _activeCtx = null;

// ---------- Safe storage helpers ----------
const getBool = (k, def = false) => {
  try {
    const v = localStorage.getItem(k);
    return v === null ? def : v === "1";
  } catch { return def; }
};
const setBool = (k, on) => { try { localStorage.setItem(k, on ? "1" : "0"); } catch {} };

const getJson = (k, def) => {
  try {
    const raw = localStorage.getItem(k);
    return raw ? JSON.parse(raw) : def;
  } catch { return def; }
};
const setJson = (k, val) => {
  try { localStorage.setItem(k, JSON.stringify(val)); } catch {}
};

const groupNames = () => getJson(PREF_GROUPS, {}) || {};
const setGroupName = (color, name) => {
  const g = groupNames();
  if (name) g[color] = name; else delete g[color];
  setJson(PREF_GROUPS, g);
};

// ---------- Tier helpers ----------
export const isProMember = () => hasTier("plus");
export const isPremiumMember = () => hasTier("premium");
export const proTierLabel = () => {
  const t = getTier();
  return t === "premium" ? "Premium" : t === "plus" ? "Pro" : "Free";
};

function requirePro(featureName = "This feature", minTier = "plus") {
  if (hasTier(minTier)) return true;
  const label = minTier === "premium" ? "Premium" : "Plus / Pro";
  toast(`${featureName} is part of Kitsune ${label}.`, {
    ms: 5000,
    action: "View Plans",
    onAction: () => { location.hash = "premium"; },
  });
  return false;
}

export function bindMembershipChrome(ctx) {
  _activeCtx = ctx;
  syncProChrome(ctx);
  if (!_membershipUnsub) {
    _membershipUnsub = onMembershipChange(() => {
      if (_activeCtx?.B?.view?.isConnected) syncProChrome(_activeCtx);
    });
  }
  ensureAutoSuspendLoop(ctx);
}

export function syncProChrome(ctx = _activeCtx) {
  const view = ctx?.B?.view;
  if (!view) return;
  const kb = $("#kb", view);
  const tier = getTier();
  const pro = hasTier("plus");
  const prem = hasTier("premium");
  if (kb) {
    kb.classList.toggle("kb-is-pro", pro);
    kb.classList.toggle("kb-is-premium", prem);
    kb.classList.toggle("kb-focus-shield", !!_focusTimer.active);
  }
  const badge = $("#kb-pro-badge", view);
  if (badge) {
    badge.className = `kb-pro-badge ${prem ? "premium" : pro ? "plus" : "free"}`;
    const timerTxt = _focusTimer.active ? ` · ${fmtTimerLeft()}` : "";
    badge.innerHTML = `<span class="kb-pro-dot" aria-hidden="true"></span><span>${prem ? "PRO+" : pro ? "PRO" : "Pro"}${esc(timerTxt)}</span>`;
    badge.title = pro
      ? `Kitsune Browser ${proTierLabel()} — open Pro Suite (Alt+H)`
      : "Explore Kitsune Browser Pro features";
  }
  const stPro = $("#kb-st-pro", view);
  if (stPro) {
    stPro.hidden = !pro;
    stPro.textContent = _focusTimer.active ? `⏱ ${fmtTimerLeft()}` : _suspendedCount > 0 ? `⚡ ${_suspendedCount} saved` : prem ? "★ PRO+" : "✦ PRO";
  }
  const stFocus = $("#kb-st-focus", view);
  if (stFocus) {
    stFocus.classList.toggle("on", !!_focusTimer.active || Object.keys(_ambientNodes).length > 0);
  }
}

// ---------- Custom !Bangs (Pro) ----------
export function getCustomBangs() {
  const list = getJson(PREF_BANGS, []);
  return Array.isArray(list) ? list : [];
}

export function saveCustomBangs(list) {
  const clean = (Array.isArray(list) ? list : [])
    .filter((b) => b && b.key && b.tpl && b.tpl.includes("{q}"))
    .map((b) => ({
      key: String(b.key).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12),
      name: String(b.name || b.key).trim().slice(0, 40),
      tpl: String(b.tpl).trim(),
    }))
    .filter((b) => b.key);
  setJson(PREF_BANGS, clean);
  return clean;
}

function allBangs() {
  const map = { ...BANGS };
  if (isProMember()) {
    for (const b of getCustomBangs()) {
      map[b.key] = { name: b.name, tpl: b.tpl, custom: true };
    }
  }
  return map;
}

// ---------- Safe instant math & Pro unit converters ----------
function safeCalc(expr) {
  const s = String(expr || "").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/,/g, "").trim();
  if (!/^[0-9+\-*/().%\s^]+$/.test(s)) return null;
  if (!/\d/.test(s)) return null;
  try {
    const js = s.replace(/\^/g, "**");
    const val = Function(`"use strict"; return (${js});`)();
    if (typeof val !== "number" || !Number.isFinite(val)) return null;
    return Number.isInteger(val) ? val.toLocaleString() : (+val.toFixed(6)).toLocaleString(undefined, { maximumFractionDigits: 6 });
  } catch { return null; }
}

const UNIT_MAP = {
  km: { group: "len", toBase: (v) => v * 1000, label: "km" },
  m: { group: "len", toBase: (v) => v, label: "m" },
  cm: { group: "len", toBase: (v) => v / 100, label: "cm" },
  mm: { group: "len", toBase: (v) => v / 1000, label: "mm" },
  mi: { group: "len", toBase: (v) => v * 1609.344, label: "mi" },
  ft: { group: "len", toBase: (v) => v * 0.3048, label: "ft" },
  in: { group: "len", toBase: (v) => v * 0.0254, label: "in" },
  yd: { group: "len", toBase: (v) => v * 0.9144, label: "yd" },
  kg: { group: "mass", toBase: (v) => v * 1000, label: "kg" },
  g: { group: "mass", toBase: (v) => v, label: "g" },
  lb: { group: "mass", toBase: (v) => v * 453.59237, label: "lb" },
  lbs: { group: "mass", toBase: (v) => v * 453.59237, label: "lb" },
  oz: { group: "mass", toBase: (v) => v * 28.349523, label: "oz" },
  c: { group: "temp", toBase: (v) => v, fromBase: (v) => v, label: "°C" },
  f: { group: "temp", toBase: (v) => (v - 32) * (5 / 9), fromBase: (v) => v * (9 / 5) + 32, label: "°F" },
  k: { group: "temp", toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15, label: "K" },
  b: { group: "data", toBase: (v) => v, label: "B" },
  kb: { group: "data", toBase: (v) => v * 1024, label: "KB" },
  mb: { group: "data", toBase: (v) => v * 1024 ** 2, label: "MB" },
  gb: { group: "data", toBase: (v) => v * 1024 ** 3, label: "GB" },
  tb: { group: "data", toBase: (v) => v * 1024 ** 4, label: "TB" },
  l: { group: "vol", toBase: (v) => v, label: "L" },
  ml: { group: "vol", toBase: (v) => v / 1000, label: "mL" },
  gal: { group: "vol", toBase: (v) => v * 3.785411784, label: "gal" },
};

function convertUnit(raw) {
  const m = String(raw || "").trim().match(/^(-?\d+(?:\.\d+)?)\s*°?([a-z]+)\s+(?:to|in)\s+°?([a-z]+)$/i);
  if (!m) return null;
  const val = parseFloat(m[1]);
  const a = UNIT_MAP[m[2].toLowerCase()];
  const b = UNIT_MAP[m[3].toLowerCase()];
  if (!a || !b || a.group !== b.group || !Number.isFinite(val)) return null;
  let out;
  if (a.group === "temp") {
    out = b.fromBase(a.toBase(val));
  } else {
    out = a.toBase(val) / b.toBase(1);
  }
  const fmt = (+out.toFixed(4)).toLocaleString(undefined, { maximumFractionDigits: 4 });
  return {
    kind: "calc",
    tag: "Convert",
    title: `${val} ${a.label} = ${fmt} ${b.label}`,
    value: `${fmt} ${b.label}`,
  };
}

export function instantMatch(raw) {
  const s = String(raw || "").trim();
  if (!s) return null;

  // Internal kitsune: shortcuts (let kitsune:search pass through to native search)
  if (/^kitsune:/i.test(s) && !/^kitsune:search(\?|$)/i.test(s)) {
    const cmd = s.slice(8).trim().toLowerCase();
    return { kind: "internal", tag: "Browser", title: `Open Browser ${cmd || "Hub"}`, cmd };
  }

  // !bang queries (includes custom Pro bangs!)
  const bm = s.match(/^!([a-z0-9]{1,12})\s+(.+)$/i);
  const bangs = allBangs();
  if (bm && bangs[bm[1].toLowerCase()]) {
    const b = bangs[bm[1].toLowerCase()];
    return {
      kind: "bang",
      tag: `!${bm[1].toLowerCase()}`,
      title: `Search ${b.name} for “${bm[2]}”`,
      url: b.tpl.replace("{q}", encodeURIComponent(bm[2])),
    };
  }

  // "15% of 280"
  const pm = s.match(/^(\d+(?:\.\d+)?)\s*%\s*of\s*\$?([\d,]+(?:\.\d+)?)$/i);
  if (pm) {
    const num = (parseFloat(pm[1]) / 100) * parseFloat(pm[2].replace(/,/g, ""));
    if (Number.isFinite(num)) {
      const out = (+num.toFixed(4)).toLocaleString(undefined, { maximumFractionDigits: 4 });
      return { kind: "calc", tag: "Calc", title: `${pm[1]}% of ${pm[2]} = ${out}`, value: out };
    }
  }

  // Pro Omnibox Utilities: unit conversion, date/time, color hex -> RGB
  if (isProMember()) {
    const conv = convertUnit(s);
    if (conv) return conv;

    const lower = s.toLowerCase();
    if (lower === "today" || lower === "date") {
      const out = new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
      return { kind: "calc", tag: "Date", title: out, value: out };
    }
    if (lower === "timestamp" || lower === "epoch") {
      const out = String(Math.floor(Date.now() / 1000));
      return { kind: "calc", tag: "Epoch", title: `Unix timestamp: ${out}`, value: out };
    }
    const hm = s.match(/^#([0-9a-f]{6}|[0-9a-f]{3})$/i);
    if (hm) {
      let hex = hm[1];
      if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      const out = `rgb(${r}, ${g}, ${b})`;
      return { kind: "calc", tag: "Color", title: `#${hex.toLowerCase()} → ${out}`, value: out };
    }
  }

  // Explicit "= expr" or arithmetic containing an operator
  if (s.startsWith("=")) {
    const out = safeCalc(s.slice(1));
    if (out != null) return { kind: "calc", tag: "Calc", title: `= ${out}`, value: out };
  } else if (/^\s*\d[\d\s+\-*/().^×÷−]+\d\s*$/.test(s) && /[+\-*/^×÷−]/.test(s)) {
    const out = safeCalc(s);
    if (out != null) return { kind: "calc", tag: "Calc", title: `${s} = ${out}`, value: out };
  }

  return null;
}

export function resolveBangOrInternal(raw, ctx) {
  const m = instantMatch(raw);
  if (!m) return null;
  if (m.kind === "bang") return m.url;
  if (m.kind === "internal") {
    const c = m.cmd;
    if (c === "history" || c === "hist") { ctx.openHistory?.(); return "__handled__"; }
    if (c === "bookmarks" || c === "marks") { ctx.openBookmarks?.(); return "__handled__"; }
    if (c === "workspaces" || c === "ws") { ctx.openWorkspaces?.(); return "__handled__"; }
    if (c === "shortcuts" || c === "keys") { ctx.openShortcuts?.(); return "__handled__"; }
    if (c === "devtools" || c === "inspect") { ctx.toggleDevTools?.(); return "__handled__"; }
    if (c === "daemons" || c === "daemon") { import("./daemons.js").then((d) => d.manager(ctx.T()?.url || "")); return "__handled__"; }
    if (c === "lenses" || c === "lens") { import("./weblens.js").then((w) => w.openLensModal({ T: ctx.T, host: ctx.host, getRoot: ctx.getRoot, onLensChange: (id) => $("#kb-st-lens", ctx.B?.view)?.classList.toggle("lens-on", !!id) })); return "__handled__"; }
    if (c === "board" || c === "clips") { import("./webtools.js").then((w) => w.openBoard({ T: ctx.T, host: ctx.host, go: ctx.go || (() => {}), openInSplit: ctx.openInSplit, getSelText: ctx.getSelText })); return "__handled__"; }
    if (c === "xray" || c === "audit") { import("./webtools.js").then((w) => w.openXRay({ T: ctx.T, host: ctx.host, getRoot: ctx.getRoot })); return "__handled__"; }
    if (c === "vault" || c === "archive") { import("./webtools.js").then((w) => w.openVault({ T: ctx.T, B: ctx.B, host: ctx.host, go: ctx.go, getRoot: ctx.getRoot })); return "__handled__"; }
    if (c === "graph" || c === "map") { import("./webtools.js").then((w) => w.openGraph({ B: ctx.B, host: ctx.host, go: ctx.go })); return "__handled__"; }
    if (c === "pro" || c === "suite") { openHub(ctx, "pro"); return "__handled__"; }
    if (c === "rules" || c === "rule") { openHub(ctx, "rules"); return "__handled__"; }
    if (c === "analytics" || c === "stats") { openHub(ctx, "analytics"); return "__handled__"; }
    if (c === "bangs" || c === "bang") { openHub(ctx, "bangs"); return "__handled__"; }
    if (c === "synth" || c === "digest") { runMultiTabSynthesis(ctx); return "__handled__"; }
    if (c === "focus") { toggleFocusShield(ctx); return "__handled__"; }
    if (c === "notes" || c === "note") { openHub(ctx, "notes"); return "__handled__"; }
    if (c === "queue" || c === "later") { openHub(ctx, "queue"); return "__handled__"; }
    openHub(ctx, isProMember() ? "pro" : "overview");
    return "__handled__";
  }
  return null;
}

// ---------- Smart Domain Rules (Pro) ----------
export function getDomainRules() {
  const list = getJson(PREF_RULES, []);
  return Array.isArray(list) ? list : [];
}

export function saveDomainRules(list) {
  const clean = (Array.isArray(list) ? list : [])
    .filter((r) => r && r.domain)
    .map((r) => ({
      domain: String(r.domain).trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, ""),
      mode: ["", "page", "reader", "live"].includes(r.mode) ? r.mode : "",
      dark: !!r.dark,
      color: GROUP_COLORS[r.color] ? r.color : "",
      zoom: r.zoom ? Math.max(0.6, Math.min(2, +r.zoom)) : 0,
    }))
    .filter((r) => r.domain);
  setJson(PREF_RULES, clean);
  return clean;
}

export function matchDomainRule(url, hostFn) {
  if (!isProMember() || !url) return null;
  const h = (hostFn ? hostFn(url) : "").toLowerCase().replace(/^www\./, "");
  if (!h) return null;
  const rules = getDomainRules();
  return rules.find((r) => h === r.domain || h.endsWith("." + r.domain)) || null;
}

export function applyDomainRuleToTab(t, hostFn, setDarkFn) {
  const rule = matchDomainRule(t?.url, hostFn);
  if (!rule) return null;
  if (rule.mode && t.mode !== rule.mode) t.mode = rule.mode;
  if (rule.color) t.color = rule.color;
  if (rule.zoom) t.zoom = rule.zoom;
  if (rule.dark && setDarkFn) setDarkFn(t.url, true);
  return rule;
}

// ---------- Reading Analytics & 14-Day Heatmap (Pro) ----------
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

function loadStats() {
  const raw = getJson(PREF_STATS, null);
  return raw && typeof raw === "object"
    ? { days: {}, domains: {}, modes: { page: 0, reader: 0, live: 0 }, totalPages: 0, totalWords: 0, ...raw }
    : { days: {}, domains: {}, modes: { page: 0, reader: 0, live: 0 }, totalPages: 0, totalWords: 0 };
}

export function recordPageVisit({ url, hostFn, mode = "page", words = 0 }) {
  if (!url || !/^https?:/i.test(url)) return;
  try {
    const s = loadStats();
    const dk = todayKey();
    const h = hostFn ? hostFn(url) : "";
    const cur = s.days[dk] || { pages: 0, words: 0 };
    cur.pages += 1;
    cur.words += Math.max(0, Math.min(50000, Math.round(words || 0)));
    s.days[dk] = cur;
    s.totalPages = (s.totalPages || 0) + 1;
    s.totalWords = (s.totalWords || 0) + Math.max(0, Math.min(50000, Math.round(words || 0)));
    if (h) s.domains[h] = (s.domains[h] || 0) + 1;
    s.modes[mode] = (s.modes[mode] || 0) + 1;
    // Trim to last 90 days
    const keys = Object.keys(s.days).sort();
    while (keys.length > 90) delete s.days[keys.shift()];
    setJson(PREF_STATS, s);
  } catch {}
}

export function getAnalyticsSummary() {
  const s = loadStats();
  const dk = todayKey();
  const today = s.days[dk] || { pages: 0, words: 0 };
  // Compute streak
  let streak = 0;
  const d = new Date();
  for (let i = 0; i < 90; i++) {
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (s.days[k]?.pages > 0) streak++;
    else if (i > 0) break;
    d.setDate(d.getDate() - 1);
  }
  const heatmap = [];
  const d2 = new Date();
  d2.setDate(d2.getDate() - 13);
  for (let i = 0; i < 14; i++) {
    const k = `${d2.getFullYear()}-${String(d2.getMonth() + 1).padStart(2, "0")}-${String(d2.getDate()).padStart(2, "0")}`;
    heatmap.push({ date: k, label: d2.toLocaleDateString(undefined, { month: "short", day: "numeric" }), pages: s.days[k]?.pages || 0, words: s.days[k]?.words || 0 });
    d2.setDate(d2.getDate() + 1);
  }
  const topDomains = Object.entries(s.domains || {}).sort((a, b) => b[1] - a[1]).slice(0, 12);
  return {
    todayPages: today.pages,
    todayWords: today.words,
    totalPages: s.totalPages || 0,
    totalWords: s.totalWords || 0,
    estMinutes: Math.round((s.totalWords || 0) / 220),
    streak,
    heatmap,
    topDomains,
    modes: s.modes || { page: 0, reader: 0, live: 0 },
  };
}

// ---------- Ambient Soundscape & Focus Timer (Pro) ----------
function ensureAudioCtx() {
  if (!_ambientCtx) _ambientCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (_ambientCtx.state === "suspended") _ambientCtx.resume().catch(() => {});
  return _ambientCtx;
}

function playBell() {
  try {
    const ctx = ensureAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.8);
    gain.gain.setValueAtTime(0.16, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.25);
  } catch {}
}

function createNoiseBuffer(ctx) {
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.04 * white) / 1.04;
    data[i] = last * 2.4;
  }
  return buf;
}

export function toggleBrowserAmbient(trackId, on, volume = 0.5) {
  if (!requirePro("Ambient soundscapes")) return false;
  const spec = AMBIENT_TRACKS.find((t) => t.id === trackId);
  if (!spec) return false;
  if (!on) {
    if (_ambientNodes[trackId]) {
      try { _ambientNodes[trackId].src.stop(); } catch {}
      delete _ambientNodes[trackId];
    }
    syncProChrome();
    return false;
  }
  if (_ambientNodes[trackId]) {
    _ambientNodes[trackId].gain.gain.value = spec.gain * volume;
    return true;
  }
  try {
    const ctx = ensureAudioCtx();
    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx);
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = trackId === "rain" ? "bandpass" : "lowpass";
    filter.frequency.value = spec.freq;
    filter.Q.value = spec.q;
    const gain = ctx.createGain();
    gain.gain.value = spec.gain * volume;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    _ambientNodes[trackId] = { src, gain, spec };
    syncProChrome();
    return true;
  } catch { return false; }
}

export function stopAllBrowserAmbient() {
  Object.keys(_ambientNodes).forEach((id) => {
    try { _ambientNodes[id].src.stop(); } catch {}
    delete _ambientNodes[id];
  });
  syncProChrome();
}

function fmtTimerLeft() {
  if (!_focusTimer.active) return "";
  const sec = Math.max(0, Math.round((_focusTimer.endsAt - Date.now()) / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function startFocusTimer(mins = 25, ctx = _activeCtx) {
  if (!requirePro("Focus Reading Timer")) return;
  stopFocusTimer(false);
  _focusTimer = {
    active: true,
    mins,
    endsAt: Date.now() + mins * 60_000,
    iv: setInterval(() => {
      if (Date.now() >= _focusTimer.endsAt) {
        stopFocusTimer(false);
        playBell();
        toast(`Focus session complete (${mins}m)! Great reading.`, { ms: 6000 });
      }
      syncProChrome(ctx);
    }, 1000),
    mode: "focus",
  };
  syncProChrome(ctx);
  toast(`Focus timer started: ${mins} min (Alt+Shift+F to stop)`, { ms: 2600 });
}

export function stopFocusTimer(notify = true, ctx = _activeCtx) {
  if (_focusTimer.iv) clearInterval(_focusTimer.iv);
  _focusTimer = { active: false, mins: 25, endsAt: 0, iv: null, mode: "focus" };
  syncProChrome(ctx);
  if (notify) toast("Focus timer stopped.", { ms: 1400 });
}

export function toggleFocusShield(ctx = _activeCtx) {
  if (!requirePro("Focus Shield Mode")) return;
  if (_focusTimer.active) {
    stopFocusTimer(true, ctx);
    stopAllBrowserAmbient();
  } else {
    startFocusTimer(25, ctx);
    if (ctx?.T()?.url && ctx.T().mode !== "reader") {
      ctx.setMode?.("reader");
    }
  }
}

// ---------- Save Quote to Member Vault (flows into #premium Poster Maker) ----------
export function saveQuoteToMemberVault(ctx) {
  if (!requirePro("Quote Vault capture")) return;
  const t = ctx.T?.();
  if (!t?.url) return toast("Open a page first.");
  const sel = (ctx.getSelText?.() || "").trim();
  const text = sel ? sel.slice(0, 400) : `${t.custom || t.title || ctx.host(t.url)} — ${t.url}`;
  const m = getMembership();
  const list = Array.isArray(m.savedQuotes) ? [...m.savedQuotes] : [];
  list.unshift({
    text,
    source: t.custom || t.title || ctx.host(t.url),
    url: t.url,
    t: Date.now(),
  });
  saveMembership({ savedQuotes: list.slice(0, 200) });
  toast(sel ? "Quote saved to your Member Vault!" : "Page saved to Member Quote Vault!", {
    ms: 3500,
    action: "Poster Maker",
    onAction: () => { location.hash = "premium"; },
  });
}

// ---------- AI Page Briefings & Multi-Tab Synthesis (Pro / Premium) ----------
export async function runAiBriefing(ctx, modeId = "tldr") {
  if (!requirePro("Pro AI Page Briefings")) return;
  const t = ctx.T?.();
  if (!t?.url) return toast("Open a page first.");
  const mode = AI_MODES.find((m) => m.id === modeId) || AI_MODES[0];
  const d = t.doc;
  const el = d && (d.querySelector("article, main, [role=main]") || d.body);
  const text = (el?.textContent || t.data?.text || "").replace(/\s+/g, " ").trim();
  if (!text) return toast("No readable text found on this page yet.");
  const limit = isPremiumMember() ? 24000 : 14000;
  const ai = await import("./ai.js");
  ai.askPanel({
    title: mode.title,
    prompt: mode.prompt,
    context: `Page title: ${t.title}\nURL: ${t.url}\nTier: ${proTierLabel()}\n\n${text.slice(0, limit)}`,
    system: "You are Kitsune Browser Pro's research assistant. Be accurate, structured, concise, and ground every claim in the provided page content.",
  });
}

export async function runMultiTabSynthesis(ctx, colorFilter = "") {
  if (!requirePro("Multi-Tab Research Synthesis", "premium")) return;
  const tabs = (ctx.B?.tabs || []).filter((t) => t.url && (!colorFilter || t.color === colorFilter));
  if (tabs.length < 2) return toast(colorFilter ? "Need at least 2 tabs in that group." : "Open at least 2 tabs to synthesize across them.");
  const sections = [];
  const perTab = Math.max(1500, Math.floor(28000 / tabs.length));
  for (const t of tabs) {
    const d = t.doc;
    const el = d && (d.querySelector("article, main, [role=main]") || d.body);
    const txt = (el?.textContent || t.data?.text || "").replace(/\s+/g, " ").trim();
    sections.push(`### ${t.custom || t.title || ctx.host(t.url)}\nURL: ${t.url}\n${txt ? txt.slice(0, perTab) : "(Tab not yet loaded in memory — title/URL included for reference)"}`);
  }
  const ai = await import("./ai.js");
  ai.askPanel({
    title: `Synthesis (${tabs.length} tabs)`,
    prompt: "Synthesize these open browser tabs into a cohesive research brief: (1) Executive Summary, (2) Key Points & Where Sources Agree/Disagree, (3) Notable Details with tab citations, and (4) Suggested Next Questions.",
    context: sections.join("\n\n---\n\n"),
    system: "You are Kitsune Browser Premium's multi-tab synthesis engine. Cross-reference all provided tabs accurately and cite tab titles when making claims.",
  });
}

export function exportTabsMarkdown(ctx) {
  if (!requirePro("Research Pack Export")) return;
  const tabs = (ctx.B?.tabs || []).filter((t) => t.url);
  if (!tabs.length) return toast("No open tabs to export.");
  const lines = [
    `# Kitsune Browser Research Pack`,
    `_Exported ${new Date().toLocaleString()} · ${plural(tabs.length, "tab")}_`,
    "",
  ];
  for (const t of tabs) {
    const grp = t.color && GROUP_COLORS[t.color] ? ` [${GROUP_COLORS[t.color].label}]` : "";
    lines.push(`- [${(t.custom || t.title || ctx.host(t.url)).replace(/[[\]]/g, "")}](${t.url})${grp}`);
  }
  downloadBlob(lines.join("\n"), `kitsune-tabs-${todayKey()}.md`, "text/markdown");
  toast(`Exported ${plural(tabs.length, "tab")} to Markdown!`);
}

// ---------- Pro Session Snapshots (uses tier snapshotSlots) ----------
function getSnapshots() {
  const list = getJson(PREF_SNAPS, []);
  return Array.isArray(list) ? list : [];
}

export function saveTabSnapshot(ctx, label = "") {
  if (!requirePro("Session Snapshots")) return;
  const tabs = (ctx.B?.tabs || []).filter((t) => t.url).map((t) => ({
    url: t.url,
    title: t.custom || t.title || ctx.host(t.url),
    pinned: !!t.pinned,
    color: t.color || "",
    mode: t.mode || "page",
  }));
  if (!tabs.length) return toast("Open at least one page first.");
  const max = getTierLimits(getTier()).snapshotSlots || 25;
  const list = getSnapshots();
  list.unshift({
    id: `snap-${Date.now()}`,
    label: label.trim() || `${plural(tabs.length, "tab")} · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
    tabs,
    t: Date.now(),
  });
  setJson(PREF_SNAPS, list.slice(0, max));
  toast(`Saved snapshot (${Math.min(list.length, max)}/${max} slots).`);
}

export function restoreTabSnapshot(ctx, snapId) {
  const snap = getSnapshots().find((s) => s.id === snapId);
  if (!snap) return;
  ctx.B.tabs.filter((t) => t.url).forEach((t) => ctx.rememberClosed?.(t));
  ctx.B.tabs = snap.tabs.map((t) => Object.assign(ctx.newTab(t.url), {
    title: t.title || ctx.host(t.url),
    pinned: !!t.pinned,
    color: t.color || "",
    mode: t.mode || "page",
  }));
  ctx.B.active = 0;
  ctx.persistTabs();
  ctx.drawTabs();
  ctx.showTab();
  toast(`Restored “${snap.label}”.`);
}

export function deleteTabSnapshot(snapId) {
  setJson(PREF_SNAPS, getSnapshots().filter((s) => s.id !== snapId));
}

// ---------- Pro Focus Shield Distraction Blocker ----------
export function getFocusBlocklist() {
  const raw = getJson(PREF_BLOCKLIST, null);
  return Array.isArray(raw) ? raw : [...DEFAULT_FOCUS_BLOCK];
}

export function saveFocusBlocklist(list) {
  const clean = (Array.isArray(list) ? list : [])
    .map((d) => String(d || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, ""))
    .filter(Boolean);
  setJson(PREF_BLOCKLIST, [...new Set(clean)]);
  return getFocusBlocklist();
}

export function pauseFocusTemporarily(mins = 5) {
  _focusPausedUntil = Date.now() + mins * 60_000;
  toast(`Focus Shield paused for ${mins} minutes.`, { ms: 2600 });
}

export function isFocusBlocked(url, hostFn) {
  if (!_focusTimer.active || !isProMember() || Date.now() < _focusPausedUntil) return false;
  const h = (hostFn ? hostFn(url) : "").toLowerCase().replace(/^www\./, "");
  if (!h) return false;
  return getFocusBlocklist().some((d) => h === d || h.endsWith("." + d));
}

// ---------- Pro Notes Vault (per-URL research annotations) ----------
const normNoteKey = (url) => String(url || "").replace(/#.*$/, "").replace(/\/$/, "");

export function getProNotes() {
  const raw = getJson(PREF_NOTES, []);
  return Array.isArray(raw) ? raw : [];
}

export function getNoteForUrl(url) {
  if (!url) return null;
  const k = normNoteKey(url);
  return getProNotes().find((n) => normNoteKey(n.url) === k) || null;
}

export function saveProNote({ url, title, hostName, text, tag = "important" }) {
  const k = normNoteKey(url);
  if (!k) return null;
  const list = getProNotes().filter((n) => normNoteKey(n.url) !== k);
  const clean = String(text || "").trim();
  if (!clean) {
    setJson(PREF_NOTES, list);
    return null;
  }
  const entry = {
    id: `note-${Date.now()}`,
    url,
    title: String(title || hostName || url).slice(0, 120),
    host: String(hostName || ""),
    text: clean.slice(0, 4000),
    tag: NOTE_TAGS.some((t) => t.id === tag) ? tag : "important",
    updated: Date.now(),
  };
  list.unshift(entry);
  setJson(PREF_NOTES, list.slice(0, 400));
  return entry;
}

export function deleteProNote(id) {
  setJson(PREF_NOTES, getProNotes().filter((n) => n.id !== id));
}

export function openPageNoteModal(ctx) {
  if (!requirePro("Pro Page Notes Vault")) return;
  const t = ctx.T?.();
  if (!t?.url) return toast("Open a page first to attach a note.");
  const existing = getNoteForUrl(t.url);
  const m = modal({
    title: `Page Note · ${ctx.host(t.url)}`,
    body: `<form id="kb-note-form" class="form" style="display:grid;gap:10px">
      <div class="muted" style="font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t.custom || t.title || t.url)}</div>
      <select class="field" id="kb-n-tag" aria-label="Note tag">
        ${NOTE_TAGS.map((tg) => `<option value="${tg.id}" ${(existing?.tag || "important") === tg.id ? "selected" : ""}>${tg.label}</option>`).join("")}
      </select>
      <textarea class="field" id="kb-n-text" rows="6" placeholder="Write key takeaways, questions, or quotes for this page…">${esc(existing?.text || "")}</textarea>
      <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">
        ${existing ? `<button type="button" class="btn" id="kb-n-del">Delete</button>` : ""}
        <button type="button" class="btn" id="kb-n-vault">Open Notes Vault</button>
        <button type="submit" class="btn btn-accent">Save Note</button>
      </div>
    </form>`,
  });
  $("#kb-n-text", m.root)?.focus();
  $("#kb-note-form", m.root).onsubmit = (e) => {
    e.preventDefault();
    saveProNote({
      url: t.url,
      title: t.custom || t.title || ctx.host(t.url),
      hostName: ctx.host(t.url),
      text: $("#kb-n-text", m.root).value,
      tag: $("#kb-n-tag", m.root).value,
    });
    toast("Page note saved.", { ms: 1600 });
    m.close();
    if (t.mode === "reader") mountReaderPill(ctx);
  };
  $("#kb-n-del", m.root)?.addEventListener("click", () => {
    if (existing) deleteProNote(existing.id);
    toast("Note deleted.", { ms: 1400 });
    m.close();
    if (t.mode === "reader") mountReaderPill(ctx);
  });
  $("#kb-n-vault", m.root)?.addEventListener("click", () => {
    m.close();
    openHub(ctx, "notes");
  });
}

function exportNotesMarkdown() {
  const notes = getProNotes();
  if (!notes.length) return toast("No saved Pro notes to export.");
  const lines = [
    `# Kitsune Browser Pro Notes`,
    `_Exported ${new Date().toLocaleString()} · ${plural(notes.length, "note")}_`,
    "",
  ];
  for (const n of notes) {
    lines.push(`## [${n.title.replace(/[[\]]/g, "")}](${n.url})`);
    lines.push(`**Tag:** ${n.tag} · **Updated:** ${new Date(n.updated).toLocaleDateString()}`);
    lines.push("", n.text, "");
  }
  downloadBlob(lines.join("\n"), `kitsune-pro-notes-${todayKey()}.md`, "text/markdown");
  toast(`Exported ${plural(notes.length, "note")} to Markdown!`);
}

// ---------- Pro Reading Queue (priority + estimated read time) ----------
export function getProQueue() {
  const raw = getJson(PREF_QUEUE, []);
  return Array.isArray(raw) ? raw : [];
}

export function addToProQueue(ctx, priority = "normal") {
  if (!requirePro("Pro Reading Queue")) return;
  const t = ctx.T?.();
  if (!t?.url) return toast("Open a page first to queue it.");
  const k = normNoteKey(t.url);
  const estMin = _readStats.minLeft > 0 ? Math.max(1, _readStats.minLeft) : Math.max(1, Math.round((_readStats.words || 880) / 220));
  const list = getProQueue().filter((q) => normNoteKey(q.url) !== k);
  list.unshift({
    id: `q-${Date.now()}`,
    url: t.url,
    title: t.custom || t.title || ctx.host(t.url),
    host: ctx.host(t.url),
    priority: ["high", "normal", "someday"].includes(priority) ? priority : "normal",
    estMin,
    added: Date.now(),
  });
  setJson(PREF_QUEUE, list.slice(0, 200));
  toast(`Queued “${t.custom || t.title || ctx.host(t.url)}” (~${estMin} min).`);
}

export function removeFromProQueue(id) {
  setJson(PREF_QUEUE, getProQueue().filter((q) => q.id !== id));
}

export function openNextInQueue(ctx, maxMins = 0) {
  if (!requirePro("Pro Reading Queue")) return;
  const rank = { high: 0, normal: 1, someday: 2 };
  const sorted = [...getProQueue()].sort((a, b) => (rank[a.priority] ?? 1) - (rank[b.priority] ?? 1) || a.added - b.added);
  const pick = maxMins > 0 ? sorted.find((q) => (q.estMin || 5) <= maxMins) : sorted[0];
  if (!pick) return toast(maxMins > 0 ? `No queued articles under ${maxMins} min.` : "Your reading queue is empty.");
  ctx.go?.(pick.url, { newTab: true });
  setTimeout(() => {
    const nt = ctx.T?.();
    if (nt && nt.url === pick.url && nt.mode !== "reader") ctx.setMode?.("reader");
  }, 150);
  toast(`Opening “${pick.title}” (~${pick.estMin || 5} min) in Reader.`);
}

// ---------- Pro Workspace Templates ----------
export function launchWorkspaceTemplate(ctx, tplId) {
  if (!requirePro("Pro Workspace Templates")) return;
  const tpl = PRO_TEMPLATES.find((t) => t.id === tplId);
  if (!tpl) return;
  setGroupName(tpl.color, tpl.name.toUpperCase());
  tpl.tabs.forEach((item) => {
    const nt = Object.assign(ctx.newTab(item.url), {
      title: item.title,
      color: tpl.color,
      mode: item.mode || "page",
    });
    ctx.B.tabs.push(nt);
  });
  ctx.B.active = ctx.B.tabs.length - tpl.tabs.length;
  ctx.persistTabs();
  ctx.drawTabs();
  ctx.showTab();
  toast(`Launched “${tpl.name}” workspace (${tpl.tabs.length} tabs).`);
}

// ---------- AI Compare Two Tabs (Premium) ----------
export async function runCompareTabs(ctx, idxA, idxB) {
  if (!requirePro("AI Tab Comparison", "premium")) return;
  const a = ctx.B?.tabs?.[idxA];
  const b = ctx.B?.tabs?.[idxB];
  if (!a?.url || !b?.url || idxA === idxB) return toast("Pick two different open tabs to compare.");
  const getText = (t) => {
    const el = t.doc && (t.doc.querySelector("article, main, [role=main]") || t.doc.body);
    return (el?.textContent || t.data?.text || "").replace(/\s+/g, " ").trim().slice(0, 12000);
  };
  const ai = await import("./ai.js");
  ai.askPanel({
    title: `Compare: ${ctx.host(a.url)} vs ${ctx.host(b.url)}`,
    prompt: "Compare these two web pages side-by-side: (1) Main Thesis of Each, (2) Key Agreements, (3) Notable Differences or Contradictions, and (4) Which source is more useful for what.",
    context: `## TAB A: ${a.custom || a.title} (${a.url})\n${getText(a) || "(Not loaded yet)"}\n\n---\n\n## TAB B: ${b.custom || b.title} (${b.url})\n${getText(b) || "(Not loaded yet)"}`,
    system: "You are Kitsune Browser Premium's comparative analysis engine. Be balanced, concise, and cite Tab A / Tab B specifically.",
  });
}

// ---------- Portable Pro Config Export / Import ----------
export function exportProConfigJson() {
  if (!requirePro("Pro Config Backup")) return;
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    rules: getDomainRules(),
    customBangs: getCustomBangs(),
    focusBlocklist: getFocusBlocklist(),
    notes: getProNotes(),
    queue: getProQueue(),
    autoSuspendMin: getAutoSuspendMin(),
  };
  downloadBlob(JSON.stringify(payload, null, 2), `kitsune-browser-pro-backup-${todayKey()}.json`, "application/json");
  toast("Exported Browser Pro backup JSON!");
}

export function importProConfigJson(file, onDone) {
  if (!requirePro("Pro Config Restore")) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result || "{}"));
      if (Array.isArray(data.rules)) saveDomainRules(data.rules);
      if (Array.isArray(data.customBangs)) saveCustomBangs(data.customBangs);
      if (Array.isArray(data.focusBlocklist)) saveFocusBlocklist(data.focusBlocklist);
      if (Array.isArray(data.notes)) setJson(PREF_NOTES, data.notes.slice(0, 400));
      if (Array.isArray(data.queue)) setJson(PREF_QUEUE, data.queue.slice(0, 200));
      if (typeof data.autoSuspendMin === "number") setAutoSuspendMin(data.autoSuspendMin);
      toast("Browser Pro backup restored!");
      onDone?.();
    } catch {
      toast("Invalid backup JSON file.");
    }
  };
  reader.onerror = () => toast("Couldn't read backup file.");
  reader.readAsText(file);
}

// ---------- Auto-Suspend Idle Tabs (Pro) ----------
export function getAutoSuspendMin() {
  try { return Math.max(0, parseInt(localStorage.getItem(PREF_AUTOSUSPEND) || "0", 10) || 0); } catch { return 0; }
}

export function setAutoSuspendMin(mins) {
  try { localStorage.setItem(PREF_AUTOSUSPEND, String(Math.max(0, mins))); } catch {}
  ensureAutoSuspendLoop(_activeCtx);
}

function ensureAutoSuspendLoop(ctx) {
  if (_autoSuspendTimer) { clearInterval(_autoSuspendTimer); _autoSuspendTimer = null; }
  const mins = getAutoSuspendMin();
  if (!mins || !isProMember()) return;
  _autoSuspendTimer = setInterval(() => {
    if (!ctx?.B?.view?.isConnected) return;
    const cutoff = Date.now() - mins * 60_000;
    let n = 0;
    ctx.B.tabs.forEach((t, i) => {
      if (i === ctx.B.active || t.pinned) return;
      if (t.data && (t.lastActive || 0) < cutoff) {
        t.data = null; t.doc = null; t.article = null; n++;
      }
    });
    if (n > 0) {
      _suspendedCount += n;
      syncProChrome(ctx);
    }
  }, 60_000);
}

// ---------- Tab Health Tools (Free for everyone!) ----------
export function dedupeTabs(ctx) {
  const { B, drawTabs, showTab, persistTabs } = ctx;
  const seen = new Set();
  const cur = B.tabs[B.active];
  let removed = 0;
  const kept = [];
  for (const t of B.tabs) {
    if (!t.url) { kept.push(t); continue; }
    const norm = t.url.replace(/#.*$/, "").replace(/\/$/, "");
    if (seen.has(norm) && t !== cur) { removed++; continue; }
    seen.add(norm);
    kept.push(t);
  }
  if (!removed) return toast("No duplicate tabs found.");
  B.tabs = kept;
  B.active = Math.max(0, B.tabs.indexOf(cur));
  persistTabs();
  drawTabs();
  showTab();
  toast(`Closed ${plural(removed, "duplicate tab")}.`);
}

export function suspendIdleTabs(ctx) {
  const { B } = ctx;
  let n = 0;
  B.tabs.forEach((t, i) => {
    if (i === B.active || t.pinned) return;
    if (t.data) { t.data = null; t.doc = null; t.article = null; n++; }
  });
  _suspendedCount += n;
  syncProChrome(ctx);
  toast(n ? `Freed memory on ${plural(n, "background tab")}.` : "No background tabs to suspend.");
}

export function autoGroupTabs(ctx) {
  const { B, host, drawTabs, persistTabs } = ctx;
  const palette = Object.keys(GROUP_COLORS);
  const counts = {};
  for (const t of B.tabs) {
    if (!t.url || t.pinned) continue;
    const h = host(t.url);
    if (h) counts[h] = (counts[h] || 0) + 1;
  }
  const multi = Object.entries(counts).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]);
  if (!multi.length) return toast("No sites have 2+ open tabs to group yet.");
  let colorIdx = 0;
  const assigned = new Map();
  for (const [domain] of multi) {
    const col = palette[colorIdx++ % palette.length];
    assigned.set(domain, col);
    setGroupName(col, domain.split(".")[0].toUpperCase());
  }
  let grouped = 0;
  for (const t of B.tabs) {
    if (!t.url || t.pinned) continue;
    const col = assigned.get(host(t.url));
    if (col) { t.color = col; grouped++; }
  }
  persistTabs();
  drawTabs();
  toast(`Auto-grouped ${plural(grouped, "tab")} into ${plural(multi.length, "site group")}!`);
}

export function duplicateTab(ctx, idx = ctx.B.active) {
  const { B, newTab, drawTabs, showTab, persistTabs } = ctx;
  const src = B.tabs[idx]; if (!src) return;
  const dup = Object.assign(newTab(src.url), { title: src.title, color: src.color || "", mode: src.mode || "page", zoom: src.zoom || 1 });
  B.tabs.splice(idx + 1, 0, dup);
  B.active = idx + 1;
  persistTabs(); drawTabs(); showTab();
  toast("Tab duplicated.", { ms: 1400 });
}

export function closeOtherTabs(ctx, idx = ctx.B.active) {
  const { B, drawTabs, showTab, persistTabs, rememberClosed } = ctx;
  const keep = B.tabs[idx]; if (!keep) return;
  const next = B.tabs.filter((t, i) => i === idx || t.pinned);
  const dropped = B.tabs.length - next.length;
  if (!dropped) return toast("No other unpinned tabs to close.");
  B.tabs.forEach((t, i) => { if (i !== idx && !t.pinned && t.url) rememberClosed?.(t); });
  B.tabs = next;
  B.active = Math.max(0, B.tabs.indexOf(keep));
  persistTabs(); drawTabs(); showTab();
  toast(`Closed ${plural(dropped, "other tab")}.`);
}

export function closeRightTabs(ctx, idx = ctx.B.active) {
  const { B, drawTabs, showTab, persistTabs, rememberClosed } = ctx;
  const keep = B.tabs[idx]; if (!keep) return;
  const next = B.tabs.filter((t, i) => i <= idx || t.pinned);
  const dropped = B.tabs.length - next.length;
  if (!dropped) return toast("No tabs to the right.");
  B.tabs.forEach((t, i) => { if (i > idx && !t.pinned && t.url) rememberClosed?.(t); });
  B.tabs = next;
  B.active = Math.max(0, B.tabs.indexOf(keep));
  persistTabs(); drawTabs(); showTab();
  toast(`Closed ${plural(dropped, "tab")} to the right.`);
}

// ---------- Vertical Tab Sidebar ----------
export const isVertical = () => getBool(PREF_VERT, false);
export const isStatusOn = () => getBool(PREF_STATUS, true);

export function toggleVertical(ctx) {
  const on = !isVertical();
  setBool(PREF_VERT, on);
  const kb = $("#kb", ctx.B.view);
  if (kb) kb.classList.toggle("kb-vertical", on);
  const btn = $("#kb-vert-btn", ctx.B.view);
  if (btn) btn.setAttribute("aria-pressed", String(on));
  drawVerticalTabs(ctx);
  syncStatusBar(ctx);
  toast(on ? "Vertical tab sidebar on (Alt+V)" : "Horizontal tabs restored", { ms: 1600 });
}

export function toggleStatusBar(ctx) {
  const on = !isStatusOn();
  setBool(PREF_STATUS, on);
  const bar = $("#kb-status", ctx.B.view);
  if (bar) bar.hidden = !on;
  if (on) syncStatusBar(ctx);
}

export function ensureVerticalWiring(ctx) {
  const kb = $("#kb", ctx.B.view);
  if (!kb) return;
  kb.classList.toggle("kb-vertical", isVertical());
  const vbar = $("#kb-vbar", ctx.B.view);
  if (!vbar || vbar.dataset.wired) return;
  vbar.dataset.wired = "1";

  vbar.addEventListener("input", (e) => {
    if (e.target.id === "kb-vsearch") {
      _filterQ = e.target.value.trim().toLowerCase();
      drawVerticalTabs(ctx);
    }
  });

  vbar.addEventListener("click", (e) => {
    const closeBtn = e.target.closest("[data-vclose]");
    if (closeBtn) {
      e.stopPropagation();
      ctx.closeTab(+closeBtn.dataset.vclose);
      return;
    }
    const tabBtn = e.target.closest("[data-vtab]");
    if (tabBtn) {
      ctx.selectTab(+tabBtn.dataset.vtab);
      return;
    }
    const grpBtn = e.target.closest("[data-vgrp]");
    if (grpBtn) {
      const c = grpBtn.dataset.vgrp;
      if (collapsedGroups.has(c)) collapsedGroups.delete(c); else collapsedGroups.add(c);
      drawVerticalTabs(ctx);
      return;
    }
    const act = e.target.closest("[data-vact]")?.dataset.vact;
    if (act === "new") ctx.newEmptyTab();
    else if (act === "ws") ctx.openWorkspaces();
    else if (act === "dedupe") dedupeTabs(ctx);
    else if (act === "suspend") suspendIdleTabs(ctx);
    else if (act === "hub") openHub(ctx, isProMember() ? "pro" : "overview");
    else if (act === "snap") saveTabSnapshot(ctx);
    else if (act === "collapse") toggleVertical(ctx);
  });

  vbar.addEventListener("contextmenu", (e) => {
    const tabBtn = e.target.closest("[data-vtab]");
    if (!tabBtn) return;
    e.preventDefault();
    ctx.openTabMenu(tabBtn, +tabBtn.dataset.vtab);
  });
}

export function drawVerticalTabs(ctx) {
  const vbar = $("#kb-vbar", ctx.B.view);
  if (!vbar) return;
  ensureVerticalWiring(ctx);

  const { B, host, favicon } = ctx;
  const q = _filterQ;
  const matches = (t) => !q || (t.custom || t.title || "").toLowerCase().includes(q) || (t.url || "").toLowerCase().includes(q);
  const pinned = B.tabs.map((t, i) => ({ t, i })).filter(({ t }) => t.pinned && matches(t));
  const rest = B.tabs.map((t, i) => ({ t, i })).filter(({ t }) => !t.pinned && matches(t));

  const names = groupNames();
  const grouped = new Map();
  const ungrouped = [];
  for (const item of rest) {
    const c = item.t.color || "";
    if (c && GROUP_COLORS[c]) {
      if (!grouped.has(c)) grouped.set(c, []);
      grouped.get(c).push(item);
    } else ungrouped.push(item);
  }

  const renderRow = ({ t, i }) => {
    const title = t.custom || t.title || "New tab";
    const h = t.url ? host(t.url) : "Start page";
    const badge = t.mode && t.mode !== "page" ? `<span class="kb-tab-badge">${t.mode === "reader" ? "R" : "L"}</span>` : "";
    const ico = t.url
      ? `<img src="${esc(favicon(t.url))}" alt="" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('b'),{className:'kb-vtab-fb',textContent:'${esc((h[0] || "·").toUpperCase())}'}))">`
      : `<b class="kb-vtab-fb">+</b>`;
    return `<div class="kb-vtab ${i === B.active ? "on" : ""}" data-vtab="${i}" role="tab" aria-selected="${i === B.active}" title="${esc(title + (t.url ? " — " + h : ""))}">
      ${ico}
      <span class="kb-vtab-meta"><span class="kb-vtab-title">${esc(title)}</span><span class="kb-vtab-host">${esc(h)}</span></span>
      ${badge}
      <button type="button" class="kb-vtab-x" data-vclose="${i}" aria-label="Close tab">×</button>
    </div>`;
  };

  let listHtml = "";
  for (const [color, items] of grouped.entries()) {
    const info = GROUP_COLORS[color];
    const col = collapsedGroups.has(color);
    listHtml += `<button type="button" class="kb-vgroup-hdr" data-vgrp="${color}">
      <span class="kb-vgroup-dot" style="background:${info.hex}"></span>
      <span>${esc(names[color] || info.label)}</span>
      <span class="kb-vgroup-cnt">${col ? "▸" : "▾"} ${items.length}</span>
    </button>`;
    if (!col) listHtml += items.map(renderRow).join("");
  }
  if (ungrouped.length) {
    if (grouped.size) listHtml += `<div class="kb-vgroup-hdr" style="cursor:default"><span>Tabs</span><span class="kb-vgroup-cnt">${ungrouped.length}</span></div>`;
    listHtml += ungrouped.map(renderRow).join("");
  }
  if (!listHtml && !pinned.length) listHtml = `<p class="hint" style="padding:10px;text-align:center">No matching tabs.</p>`;

  const pinsEl = $("#kb-vpins", vbar);
  const listEl = $("#kb-vlist", vbar);
  const cntEl = $("#kb-vcount", vbar);
  if (cntEl) cntEl.textContent = `Tabs (${B.tabs.length})`;
  if (pinsEl) {
    pinsEl.hidden = !pinned.length;
    pinsEl.innerHTML = pinned.map(({ t, i }) => `<button type="button" class="kb-vpin ${i === B.active ? "on" : ""}" data-vtab="${i}" title="${esc(t.custom || t.title || host(t.url || ""))}">
      ${t.url ? `<img src="${esc(favicon(t.url))}" alt="" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('b'),{textContent:'${esc((host(t.url)[0] || "·").toUpperCase())}'}))">` : "+"}
    </button>`).join("");
  }
  if (listEl) listEl.innerHTML = listHtml;
}

// ---------- Slim Persistent Status Bar ----------
export function setHoverUrl(url, ctx) {
  _hoverUrl = url || "";
  const el = $("#kb-st-url", ctx?.B?.view);
  if (!el) return;
  if (_hoverUrl) {
    el.textContent = _hoverUrl;
    el.classList.add("hovering");
  } else {
    el.classList.remove("hovering");
    syncStatusBar(ctx);
  }
}

export function setReadStats(stats, ctx) {
  _readStats = { ..._readStats, ...stats };
  const bar = $("#kb-read-prog > i", ctx?.B?.view);
  if (bar) bar.style.width = `${Math.max(0, Math.min(100, _readStats.pct || 0))}%`;
  const pill = $("#kb-st-read", ctx?.B?.view);
  if (pill) {
    if (_readStats.words > 40) {
      pill.hidden = false;
      pill.textContent = `${Math.round(_readStats.pct)}% · ${_readStats.minLeft} min left`;
      pill.title = `${_readStats.words.toLocaleString()} words`;
    } else pill.hidden = true;
  }
}

export function syncStatusBar(ctx) {
  const bar = $("#kb-status", ctx?.B?.view);
  if (!bar) return;
  bar.hidden = !isStatusOn();
  if (bar.hidden) return;
  const t = ctx.T();
  const h = t?.url ? ctx.host(t.url) : "";
  const urlEl = $("#kb-st-url", bar);
  if (urlEl && !_hoverUrl) {
    const rule = matchDomainRule(t?.url, ctx.host);
    const ruleTxt = rule ? " · Rule" : "";
    urlEl.textContent = t?.url
      ? `${h} · ${t.mode === "reader" ? "Reader" : t.mode === "live" ? "Live sandbox" : "Script-free"}${ruleTxt}`
      : `Ready · ${ctx.B.tabs.length} ${ctx.B.tabs.length === 1 ? "tab" : "tabs"} open`;
  }
  const secEl = $("#kb-st-sec", bar);
  if (secEl) {
    secEl.hidden = !t?.url;
    secEl.textContent = t?.url?.startsWith("https:") ? "🔒 HTTPS" : "HTTP";
    secEl.classList.toggle("sec", !!t?.url?.startsWith("https:"));
  }
  const sh = t?.shield || { scripts: 0, trackers: 0, banners: 0 };
  const blocked = (sh.scripts || 0) + (sh.trackers || 0) + (sh.banners || 0);
  const shEl = $("#kb-st-shield", bar);
  if (shEl) {
    shEl.hidden = !t?.url || blocked === 0;
    shEl.textContent = `🛡 ${blocked}`;
  }
  const zEl = $("#kb-st-zval", bar);
  if (zEl) zEl.textContent = `${Math.round((t?.zoom || 1) * 100)}%`;
  const vtEl = $("#kb-st-vert", bar);
  if (vtEl) vtEl.classList.toggle("on", isVertical());
  const spEl = $("#kb-st-split", bar);
  if (spEl) spEl.classList.toggle("on", !!ctx.B.split.on);
  syncProChrome(ctx);
}

export function attachScrollTracker(scroller, root, ctx) {
  if (!scroller || scroller.dataset.kpTracked) return;
  scroller.dataset.kpTracked = "1";
  const text = (root?.textContent || "").trim();
  const words = text ? text.split(/\s+/).length : 0;
  const totalMin = Math.max(1, Math.round(words / 220));
  const update = () => {
    const max = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
    const pct = Math.min(100, Math.max(0, (scroller.scrollTop / max) * 100));
    const minLeft = Math.max(0, Math.ceil(totalMin * (1 - pct / 100)));
    setReadStats({ words, pct, minLeft }, ctx);
  };
  scroller.addEventListener("scroll", update, { passive: true });
  setTimeout(update, 120);

  // Record analytics visit once per rendered page
  const curTab = ctx.T?.();
  if (curTab?.url && curTab._analyticsKey !== curTab.url + "::" + curTab.mode) {
    curTab._analyticsKey = curTab.url + "::" + curTab.mode;
    recordPageVisit({ url: curTab.url, hostFn: ctx.host, mode: curTab.mode || "page", words });
  }

  // Live link hover preview
  if (root && !root._kbHoverWired) {
    root._kbHoverWired = true;
    root.addEventListener("mouseover", (e) => {
      const a = e.target?.closest?.("a[href]");
      if (a?.href) setHoverUrl(a.href, ctx);
    }, { passive: true });
    root.addEventListener("mouseout", (e) => {
      if (e.target?.closest?.("a[href]")) setHoverUrl("", ctx);
    }, { passive: true });
  }
}

// ---------- Floating Reader Quick-Action Pill ----------
export function mountReaderPill(ctx) {
  removeReaderPill(ctx);
  const t = ctx.T();
  if (!t || t.mode !== "reader" || !ctx.B.view) return;
  const look = ctx.getReaderLook?.() || {};
  const pro = isProMember();
  const themes = [
    ["app", "Match app", "linear-gradient(135deg,#2a2d3e,#646b85)"],
    ["paper", "Paper", "#f8f4ec"],
    ["sepia", "Sepia", "#f1e4c9"],
    ["dusk", "Dusk", "#1f2433"],
    ["night", "Night", "#0e1118"],
  ];
  const pill = document.createElement("div");
  pill.id = "kb-rp";
  pill.className = `kb-rp${pro ? " kb-rp-pro" : ""}`;
  pill.setAttribute("role", "toolbar");
  pill.setAttribute("aria-label", "Reader quick controls");
  pill.innerHTML = `
    ${themes.map(([v, n, bg]) => `<button type="button" class="kb-rp-swatch" data-rptheme="${v}" title="Theme: ${n}" style="background:${bg}" aria-pressed="${(look.theme || "") === v}"></button>`).join("")}
    <span class="kb-rp-sep"></span>
    <button type="button" data-rp="smaller" title="Smaller text">A−</button>
    <button type="button" data-rp="bigger" title="Bigger text">A+</button>
    <button type="button" data-rp="width" title="Cycle reading width">↔</button>
    <button type="button" data-rp="bold" title="Bold-start bionic reading" aria-pressed="${!!look.bold}"><b>B</b></button>
    <span class="kb-rp-sep"></span>
    <button type="button" data-rp="say" title="Read aloud">${icon("speak")}</button>
    <button type="button" data-rp="speed" title="Speed reader">${icon("play")}</button>
    ${pro ? `
      <span class="kb-rp-sep"></span>
      <button type="button" class="kb-rp-probtn" data-rp="ai" title="Pro AI TL;DR Briefing (Alt+A)">✦ TL;DR</button>
      <button type="button" class="kb-rp-probtn" data-rp="note" title="Page Note (Alt+N)">${getNoteForUrl(t.url) ? "● Note" : "+ Note"}</button>
      <button type="button" class="kb-rp-probtn" data-rp="queue" title="Add to Pro Reading Queue">+ Queue</button>
      <button type="button" class="kb-rp-probtn" data-rp="quote" title="Save selection/page to Member Quote Vault">❝</button>
      <button type="button" class="kb-rp-probtn" data-rp="focus" title="Toggle Focus Shield Timer" aria-pressed="${_focusTimer.active}">⏱</button>
    ` : ""}
    <button type="button" data-rp="page" title="Exit Reader mode">Page</button>
  `;
  ctx.B.view.append(pill);
  pill.addEventListener("click", (e) => {
    const th = e.target.closest("[data-rptheme]");
    if (th) {
      ctx.setReaderLook?.({ theme: th.dataset.rptheme });
      $$("[data-rptheme]", pill).forEach((b) => b.setAttribute("aria-pressed", String(b === th)));
      return;
    }
    const act = e.target.closest("[data-rp]")?.dataset.rp;
    if (act === "smaller") ctx.zoomBy?.(-0.1);
    else if (act === "bigger") ctx.zoomBy?.(0.1);
    else if (act === "width") ctx.cycleReaderWidth?.();
    else if (act === "bold") { ctx.toggleBoldStart?.(); e.target.closest("button").setAttribute("aria-pressed", String(!!ctx.getReaderLook?.().bold)); }
    else if (act === "say") ctx.readAloud?.();
    else if (act === "speed") ctx.speedReader?.();
    else if (act === "ai") runAiBriefing(ctx, "tldr");
    else if (act === "note") openPageNoteModal(ctx);
    else if (act === "queue") addToProQueue(ctx, "normal");
    else if (act === "quote") saveQuoteToMemberVault(ctx);
    else if (act === "focus") { toggleFocusShield(ctx); e.target.closest("button").setAttribute("aria-pressed", String(_focusTimer.active)); }
    else if (act === "page") ctx.setMode?.("page");
  });
}

export function removeReaderPill(ctx) {
  ctx?.B?.view?.querySelector("#kb-rp")?.remove();
}

// ---------- Start Page Pro Command Strip ----------
export function buildStartProStrip() {
  if (!isProMember()) {
    return `<div class="kb-pro-strip kb-pro-teaser">
      <div class="kb-pro-strip-l">
        <span class="kb-pro-pill-tag">PRO</span>
        <span>Unlock AI Briefings, Multi-Tab Synthesis, Smart Domain Rules, Focus Shield &amp; Reading Analytics</span>
      </div>
      <button type="button" class="btn btn-accent" data-pro-act="upgrade">Explore Pro</button>
    </div>`;
  }
  const st = getAnalyticsSummary();
  const prem = isPremiumMember();
  return `<div class="kb-pro-strip ${prem ? "premium" : "plus"}">
    <div class="kb-pro-strip-l">
      <span class="kb-pro-pill-tag">${prem ? "PREMIUM" : "PRO"}</span>
      <span class="kb-pro-kpis">
        <b>${st.todayPages}</b> read today · <b>${st.todayWords.toLocaleString()}</b> words · <b>${st.streak}d</b> streak${_focusTimer.active ? ` · ⏱ <b>${fmtTimerLeft()}</b>` : ""}
      </span>
    </div>
    <div class="kb-pro-strip-btns">
      <button type="button" class="kb-pro-chip" data-pro-act="suite">Pro Suite</button>
      <button type="button" class="kb-pro-chip" data-pro-act="notes">Notes (${getProNotes().length})</button>
      <button type="button" class="kb-pro-chip" data-pro-act="queue">Queue (${getProQueue().length})</button>
      <button type="button" class="kb-pro-chip" data-pro-act="focus">${_focusTimer.active ? "Stop Focus" : "Focus Timer"}</button>
      <button type="button" class="kb-pro-chip" data-pro-act="rules">Smart Rules</button>
      <button type="button" class="kb-pro-chip" data-pro-act="analytics">Analytics</button>
      ${prem ? `<button type="button" class="kb-pro-chip" data-pro-act="synth">Synthesize Tabs</button>` : ""}
    </div>
  </div>`;
}

export function wireStartProStrip(body, ctx) {
  body?.querySelectorAll("[data-pro-act]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const a = btn.dataset.proAct;
      if (a === "upgrade") location.hash = "premium";
      else if (a === "suite") openHub(ctx, "pro");
      else if (a === "notes") openHub(ctx, "notes");
      else if (a === "queue") openHub(ctx, "queue");
      else if (a === "focus") { toggleFocusShield(ctx); btn.textContent = _focusTimer.active ? "Stop Focus" : "Focus Timer"; }
      else if (a === "rules") openHub(ctx, "rules");
      else if (a === "analytics") openHub(ctx, "analytics");
      else if (a === "synth") runMultiTabSynthesis(ctx);
    });
  });
}

// ---------- Pro Upgrade Gate HTML ----------
function proLockCard(title, desc, minTier = "plus") {
  const label = minTier === "premium" ? "Premium" : "Plus or Premium";
  return `<div class="kb-pro-lock">
    <div class="kb-pro-lock-ico">✦</div>
    <h3>${esc(title)}</h3>
    <p>${esc(desc)}</p>
    <p class="muted" style="font-size:12px">Included with Kitsune <strong>${label}</strong>. All existing Browser features stay free forever.</p>
    <button type="button" class="btn btn-accent" data-ha="upgrade">View Membership Plans</button>
  </div>`;
}

// ---------- Upgraded 6-Tab Browser Command Center Hub ----------
export async function openHub(ctx, startTab = "overview") {
  let tab = startTab;
  const pro = isProMember();
  const prem = isPremiumMember();
  const m = modal({
    title: pro ? `Browser Command Center · ${proTierLabel()}` : "Browser Command Center",
    wide: true,
    body: `<div class="kb-hub-tabs" role="tablist">
      <button type="button" class="kb-hub-tab" data-ht="overview" aria-selected="${tab === "overview"}">Overview</button>
      <button type="button" class="kb-hub-tab kb-hub-tab-pro" data-ht="pro" aria-selected="${tab === "pro"}">✦ Pro Suite</button>
      <button type="button" class="kb-hub-tab kb-hub-tab-pro" data-ht="notes" aria-selected="${tab === "notes"}">Notes</button>
      <button type="button" class="kb-hub-tab kb-hub-tab-pro" data-ht="queue" aria-selected="${tab === "queue"}">Queue</button>
      <button type="button" class="kb-hub-tab kb-hub-tab-pro" data-ht="rules" aria-selected="${tab === "rules"}">Rules</button>
      <button type="button" class="kb-hub-tab kb-hub-tab-pro" data-ht="analytics" aria-selected="${tab === "analytics"}">Analytics</button>
      <button type="button" class="kb-hub-tab" data-ht="domains" aria-selected="${tab === "domains"}">Top Sites</button>
      <button type="button" class="kb-hub-tab" data-ht="bangs" aria-selected="${tab === "bangs"}">!Bangs</button>
    </div><div id="kb-hub-body"></div>`,
  });

  const paint = async () => {
    const box = $("#kb-hub-body", m.root);
    if (!box) return;
    const [hist, marks, offline] = await Promise.all([
      kvGet("webHistory", []).then((x) => x || []),
      kvGet("webBookmarks", []).then((x) => x || []),
      kvGet("webOffline", []).then((x) => x || []),
    ]);

    if (tab === "overview") {
      const tabs = ctx.B.tabs;
      const seen = new Set(); let dupes = 0;
      for (const t of tabs) { if (!t.url) continue; const k = t.url.replace(/#.*$/, "").replace(/\/$/, ""); if (seen.has(k)) dupes++; else seen.add(k); }
      const loaded = tabs.filter((t) => !!t.data).length;
      const pinned = tabs.filter((t) => !!t.pinned).length;
      const autoMin = getAutoSuspendMin();
      box.innerHTML = `
        <div class="kb-hub-stats">
          <div class="kb-hub-stat"><span>Open Tabs</span><b>${tabs.length}</b></div>
          <div class="kb-hub-stat"><span>Pinned</span><b>${pinned}</b></div>
          <div class="kb-hub-stat"><span>Loaded in RAM</span><b>${loaded}</b></div>
          <div class="kb-hub-stat"><span>Duplicates</span><b>${dupes}</b></div>
          <div class="kb-hub-stat"><span>Bookmarks</span><b>${marks.length}</b></div>
          <div class="kb-hub-stat"><span>Offline Saved</span><b>${offline.length}</b></div>
        </div>
        <div class="kb-hub-actions">
          <button type="button" class="btn btn-accent" data-ha="vert">${isVertical() ? "Switch to Horizontal Tabs" : "Switch to Vertical Tabs"}</button>
          <button type="button" class="btn" data-ha="dedupe">Close Duplicates (${dupes})</button>
          <button type="button" class="btn" data-ha="group">Auto-Group by Site</button>
          <button type="button" class="btn" data-ha="suspend">Suspend Idle Tabs</button>
          <button type="button" class="btn" data-ha="ws">Workspaces</button>
          <button type="button" class="btn" data-ha="hist">History (${hist.length})</button>
          <button type="button" class="btn" data-ha="marks">Bookmarks (${marks.length})</button>
        </div>
        ${pro ? `<div class="kb-hub-section">
          <div class="kb-hub-sec-head"><strong>Auto-Suspend Idle Tabs</strong><span class="muted">Free RAM automatically · ${_suspendedCount} suspended this session</span></div>
          <div class="kb-hub-pills">
            ${[[0, "Off"], [5, "5 min"], [15, "15 min"], [30, "30 min"]].map(([v, l]) => `<button type="button" class="kb-hub-pill ${autoMin === v ? "on" : ""}" data-autosusp="${v}">${l}</button>`).join("")}
          </div>
        </div>` : ""}`;
    } else if (tab === "pro") {
      if (!pro) {
        box.innerHTML = proLockCard(
          "Kitsune Browser Pro Suite",
          "One-click AI page briefings (6 modes), Focus Shield timer with ambient Web Audio soundscapes, Quote Vault capture, Session Snapshots, and Premium Multi-Tab Research Synthesis."
        );
        return;
      }
      const curTab = ctx.T?.();
      const snaps = getSnapshots();
      const maxSnaps = getTierLimits(getTier()).snapshotSlots || 25;
      const openGroups = [...new Set((ctx.B.tabs || []).map((t) => t.color).filter((c) => GROUP_COLORS[c]))];
      box.innerHTML = `
        <div class="kb-hub-section">
          <div class="kb-hub-sec-head"><strong>AI Research Copilot</strong><span class="muted">${curTab?.url ? esc(ctx.host(curTab.url)) : "Open a page to run"}</span></div>
          <div class="kb-ai-grid">
            ${AI_MODES.map((am) => `<button type="button" class="kb-ai-card" data-aimode="${am.id}" ${curTab?.url ? "" : "disabled"}>
              <strong>${esc(am.label)}</strong>
              <small>${esc(am.desc)}</small>
            </button>`).join("")}
          </div>
          <div class="kb-hub-actions" style="margin-top:10px">
            <button type="button" class="btn btn-accent" data-ha="synth" ${prem ? "" : 'title="Premium feature"'}>${prem ? `✦ Synthesize All Open Tabs (${ctx.B.tabs.filter((t) => t.url).length})` : "🔒 Multi-Tab Synthesis (Premium)"}</button>
            ${prem && openGroups.length ? openGroups.map((c) => `<button type="button" class="btn" data-synthgrp="${c}"><span class="kb-vgroup-dot" style="background:${GROUP_COLORS[c].hex};display:inline-block;margin-right:5px"></span>Synthesize ${GROUP_COLORS[c].label}</button>`).join("") : ""}
            <button type="button" class="btn" data-ha="exportmd">Export Tabs (.md)</button>
            <button type="button" class="btn" data-ha="quote" ${curTab?.url ? "" : "disabled"}>❝ Save to Quote Vault</button>
          </div>
        </div>

        <div class="kb-hub-section">
          <div class="kb-hub-sec-head"><strong>Focus Shield &amp; Ambient Soundscape</strong><span class="muted">${_focusTimer.active ? `Running · ${fmtTimerLeft()} left` : "Idle"}</span></div>
          <div class="kb-hub-pills">
            ${[15, 25, 45, 60].map((min) => `<button type="button" class="kb-hub-pill ${_focusTimer.active && _focusTimer.mins === min ? "on" : ""}" data-ftimer="${min}">${min}m</button>`).join("")}
            ${_focusTimer.active ? `<button type="button" class="kb-hub-pill danger" data-ha="stopfocus">Stop</button>` : ""}
          </div>
          <div class="kb-hub-pills" style="margin-top:8px">
            ${AMBIENT_TRACKS.map((tr) => `<button type="button" class="kb-hub-pill ${_ambientNodes[tr.id] ? "on" : ""}" data-amb="${tr.id}">${esc(tr.label)}</button>`).join("")}
            ${Object.keys(_ambientNodes).length ? `<button type="button" class="kb-hub-pill danger" data-ha="stopamb">Silence All</button>` : ""}
          </div>
        </div>

        <div class="kb-hub-section">
          <div class="kb-hub-sec-head"><strong>Session Snapshots</strong><span class="muted">${snaps.length}/${maxSnaps} slots</span></div>
          <form id="kb-snap-form" class="kb-inline-form">
            <input class="field" id="kb-snap-name" placeholder="Snapshot label (optional)" style="flex:1">
            <button type="submit" class="btn btn-accent">Save Current Tabs</button>
          </form>
          <div class="kb-snap-list">
            ${snaps.length ? snaps.slice(0, 8).map((s) => `<div class="kb-hub-domain">
              <div><strong>${esc(s.label)}</strong><div class="muted" style="font-size:11px">${plural(s.tabs.length, "tab")} · ${new Date(s.t).toLocaleDateString()}</div></div>
              <div style="display:flex;gap:6px">
                <button type="button" class="btn" data-snaprest="${esc(s.id)}">Restore</button>
                <button type="button" class="icon-btn" data-snapdel="${esc(s.id)}" aria-label="Delete">${icon("trash")}</button>
              </div>
            </div>`).join("") : `<p class="hint" style="margin:6px 0 0">No snapshots yet. Save your active tab workspace in one click.</p>`}
          </div>
        </div>

        <div class="kb-hub-section">
          <div class="kb-hub-sec-head"><strong>Workspace Templates</strong><span class="muted">Launch curated colored tab groups in one click</span></div>
          <div class="kb-ai-grid">
            ${PRO_TEMPLATES.map((tpl) => `<button type="button" class="kb-ai-card" data-tpl="${tpl.id}">
              <strong><span class="kb-vgroup-dot" style="background:${GROUP_COLORS[tpl.color].hex};display:inline-block;margin-right:6px"></span>${esc(tpl.name)}</strong>
              <small>${esc(tpl.desc)}</small>
            </button>`).join("")}
          </div>
        </div>

        <div class="kb-hub-section">
          <div class="kb-hub-sec-head"><strong>Focus Shield Distraction Blocklist</strong><span class="muted">Active while Focus Timer is running</span></div>
          <form id="kb-fblock-form" class="kb-inline-form">
            <input class="field" id="kb-fblock-in" value="${esc(getFocusBlocklist().join(", "))}" placeholder="reddit.com, x.com, youtube.com" style="flex:1">
            <button type="submit" class="btn">Save List</button>
          </form>
        </div>

        ${prem && ctx.B.tabs.filter((t) => t.url).length >= 2 ? `<div class="kb-hub-section">
          <div class="kb-hub-sec-head"><strong>AI Compare Two Tabs (Premium)</strong><span class="muted">Side-by-side thesis &amp; disagreement check</span></div>
          <form id="kb-cmp-form" class="kb-inline-form">
            <select class="field" id="kb-cmp-a" style="flex:1;min-width:140px">${ctx.B.tabs.map((t, i) => t.url ? `<option value="${i}" ${i === ctx.B.active ? "selected" : ""}>${esc((t.custom || t.title || ctx.host(t.url)).slice(0, 42))}</option>` : "").join("")}</select>
            <select class="field" id="kb-cmp-b" style="flex:1;min-width:140px">${ctx.B.tabs.map((t, i) => t.url ? `<option value="${i}" ${i !== ctx.B.active ? "selected" : ""}>${esc((t.custom || t.title || ctx.host(t.url)).slice(0, 42))}</option>` : "").join("")}</select>
            <button type="submit" class="btn btn-accent">✦ Compare</button>
          </form>
        </div>` : ""}

        <div class="kb-hub-section">
          <div class="kb-hub-sec-head"><strong>Portable Pro Backup</strong><span class="muted">Rules, !Bangs, Notes, Queue &amp; Blocklist</span></div>
          <div class="kb-hub-actions" style="margin-top:0">
            <button type="button" class="btn" data-ha="expbackup">Export Backup JSON</button>
            <button type="button" class="btn" data-ha="impbackup">Import Backup JSON</button>
          </div>
          <input type="file" id="kb-pro-import-file" accept=".json,application/json" hidden>
        </div>`;
    } else if (tab === "notes") {
      if (!pro) {
        box.innerHTML = proLockCard(
          "Pro Page Notes Vault",
          "Attach tagged research annotations to any web page, search across all your notes, and export your entire research notebook to Markdown."
        );
        return;
      }
      const notes = getProNotes();
      const curTab = ctx.T?.();
      box.innerHTML = `
        <div class="kb-hub-actions" style="margin-top:0;margin-bottom:10px">
          <button type="button" class="btn btn-accent" data-ha="editnote" ${curTab?.url ? "" : "disabled"}>+ Note on Current Page</button>
          <button type="button" class="btn" data-ha="expnotes" ${notes.length ? "" : "disabled"}>Export Notes (.md)</button>
        </div>
        ${notes.length ? notes.map((n) => `<div class="kb-hub-domain kb-note-card">
          <div style="flex:1;min-width:0">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <strong>${esc(n.title)}</strong>
              <span class="kb-pro-mini-tag">${esc(n.tag)}</span>
              <small class="muted">${esc(n.host || ctx.host(n.url))}</small>
            </div>
            <p class="kb-note-body">${esc(n.text)}</p>
          </div>
          <div style="display:flex;gap:4px;flex-shrink:0">
            <button type="button" class="btn" data-go-url="${esc(n.url)}">Open</button>
            <button type="button" class="icon-btn" data-notedel="${esc(n.id)}" aria-label="Delete note">${icon("trash")}</button>
          </div>
        </div>`).join("") : `<p class="hint">No page notes yet. Press <kbd>Alt+N</kbd> on any page to jot down tagged research notes.</p>`}`;
    } else if (tab === "queue") {
      if (!pro) {
        box.innerHTML = proLockCard(
          "Pro Reading Queue",
          "Queue articles with priority levels and auto-estimated reading times. Launch the best match for whatever window you have (5 min, 15 min, or next up)."
        );
        return;
      }
      const q = getProQueue();
      const curTab = ctx.T?.();
      const totalMin = q.reduce((s, item) => s + (item.estMin || 5), 0);
      box.innerHTML = `
        <div class="kb-hub-stats" style="margin-bottom:10px">
          <div class="kb-hub-stat"><span>Queued</span><b>${q.length}</b></div>
          <div class="kb-hub-stat"><span>High Priority</span><b>${q.filter((x) => x.priority === "high").length}</b></div>
          <div class="kb-hub-stat"><span>Est. Total</span><b>${totalMin}m</b></div>
        </div>
        <div class="kb-hub-actions" style="margin-top:0;margin-bottom:12px">
          <button type="button" class="btn btn-accent" data-qadd="high" ${curTab?.url ? "" : "disabled"}>+ Queue High</button>
          <button type="button" class="btn" data-qadd="normal" ${curTab?.url ? "" : "disabled"}>+ Queue Normal</button>
          <button type="button" class="btn" data-qnext="5" ${q.length ? "" : "disabled"}>Pick ≤5 min</button>
          <button type="button" class="btn" data-qnext="15" ${q.length ? "" : "disabled"}>Pick ≤15 min</button>
          <button type="button" class="btn" data-qnext="0" ${q.length ? "" : "disabled"}>Open Next</button>
        </div>
        ${q.length ? q.map((item) => `<div class="kb-hub-domain">
          <div style="flex:1;min-width:0">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <strong>${esc(item.title)}</strong>
              <span class="kb-pro-mini-tag kb-prio-${item.priority}">${esc(item.priority)}</span>
              <small class="muted">~${item.estMin || 5} min · ${esc(item.host || ctx.host(item.url))}</small>
            </div>
          </div>
          <div style="display:flex;gap:4px;flex-shrink:0">
            <button type="button" class="btn" data-qopen="${esc(item.id)}">Read</button>
            <button type="button" class="icon-btn" data-qdel="${esc(item.id)}" aria-label="Remove">${icon("trash")}</button>
          </div>
        </div>`).join("") : `<p class="hint">Your Pro reading queue is empty. Click <strong>+ Queue</strong> in Reader mode or above to save pages with reading-time estimates.</p>`}`;
    } else if (tab === "rules") {
      if (!pro) {
        box.innerHTML = proLockCard(
          "Smart Domain Rules",
          "Automatically open favorite sites in Reader or Live mode, enforce dark pages, set custom zoom %, and auto-color tab groups the moment you navigate."
        );
        return;
      }
      const rules = getDomainRules();
      const curHost = ctx.T?.()?.url ? ctx.host(ctx.T().url) : "";
      box.innerHTML = `
        <p class="hint" style="margin-top:0">Rules run automatically whenever you open a matching site or subdomain.</p>
        <form id="kb-rule-form" class="kb-rule-form">
          <input class="field" id="kb-r-dom" placeholder="e.g. wikipedia.org" value="${esc(curHost)}" required>
          <select class="field" id="kb-r-mode">
            <option value="">Any mode</option>
            <option value="reader">Always Reader</option>
            <option value="page">Always Page</option>
            <option value="live">Always Live</option>
          </select>
          <select class="field" id="kb-r-col">
            <option value="">No group color</option>
            ${Object.entries(GROUP_COLORS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}
          </select>
          <input class="field" id="kb-r-zoom" type="number" min="60" max="200" step="10" placeholder="Zoom %" style="width:92px">
          <label class="kb-rule-chk"><input type="checkbox" id="kb-r-dark"> Dark</label>
          <button type="submit" class="btn btn-accent">Add Rule</button>
        </form>
        <div style="margin-top:12px">
          ${rules.length ? rules.map((r, i) => `<div class="kb-hub-domain">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              ${r.color ? `<span class="kb-vgroup-dot" style="background:${GROUP_COLORS[r.color].hex}"></span>` : ""}
              <strong>${esc(r.domain)}</strong>
              ${r.mode ? `<span class="kb-pro-mini-tag">${esc(r.mode)}</span>` : ""}
              ${r.dark ? `<span class="kb-pro-mini-tag">dark</span>` : ""}
              ${r.zoom ? `<span class="kb-pro-mini-tag">${Math.round(r.zoom * 100)}%</span>` : ""}
            </div>
            <button type="button" class="icon-btn" data-ruledel="${i}" aria-label="Delete rule">${icon("trash")}</button>
          </div>`).join("") : `<p class="hint">No Smart Domain Rules yet. Add one above to automate your browsing.</p>`}
        </div>`;
    } else if (tab === "analytics") {
      if (!pro) {
        box.innerHTML = proLockCard(
          "Pro Reading Analytics & Streak Heatmap",
          "Track pages read, total words, estimated reading hours, daily streaks, a 14-day activity heatmap, top domains with bar charts, and export CSV/Markdown reports."
        );
        return;
      }
      const st = getAnalyticsSummary();
      const maxHeat = Math.max(1, ...st.heatmap.map((d) => d.pages));
      const maxDom = Math.max(1, ...st.topDomains.map(([, n]) => n));
      const modeTotal = Math.max(1, (st.modes.page || 0) + (st.modes.reader || 0) + (st.modes.live || 0));
      box.innerHTML = `
        <div class="kb-hub-stats">
          <div class="kb-hub-stat"><span>Today</span><b>${st.todayPages}</b></div>
          <div class="kb-hub-stat"><span>Total Pages</span><b>${st.totalPages}</b></div>
          <div class="kb-hub-stat"><span>Words Read</span><b>${st.totalWords.toLocaleString()}</b></div>
          <div class="kb-hub-stat"><span>Est. Time</span><b>${st.estMinutes}m</b></div>
          <div class="kb-hub-stat"><span>Daily Streak</span><b>${st.streak}d</b></div>
        </div>
        <div class="kb-hub-section">
          <div class="kb-hub-sec-head"><strong>14-Day Reading Activity</strong><span class="muted">Hover a day for details</span></div>
          <div class="kb-heatmap">
            ${st.heatmap.map((day) => {
              const lvl = day.pages === 0 ? 0 : Math.min(4, Math.ceil((day.pages / maxHeat) * 4));
              return `<div class="kb-hm-cell lvl-${lvl}" title="${esc(`${day.label}: ${plural(day.pages, "page")} · ${day.words.toLocaleString()} words`)}">
                <span class="kb-hm-num">${day.pages || ""}</span>
              </div>`;
            }).join("")}
          </div>
        </div>
        <div class="kb-hub-section">
          <div class="kb-hub-sec-head"><strong>Mode Breakdown</strong><span class="muted">Page ${Math.round(((st.modes.page || 0) / modeTotal) * 100)}% · Reader ${Math.round(((st.modes.reader || 0) / modeTotal) * 100)}% · Live ${Math.round(((st.modes.live || 0) / modeTotal) * 100)}%</span></div>
          <div class="kb-mode-bar">
            <span class="m-page" style="width:${((st.modes.page || 0) / modeTotal) * 100}%"></span>
            <span class="m-reader" style="width:${((st.modes.reader || 0) / modeTotal) * 100}%"></span>
            <span class="m-live" style="width:${((st.modes.live || 0) / modeTotal) * 100}%"></span>
          </div>
        </div>
        ${st.topDomains.length ? `<div class="kb-hub-section">
          <div class="kb-hub-sec-head"><strong>Top Domains</strong><span class="muted">Local only</span></div>
          ${st.topDomains.slice(0, 8).map(([d, n]) => `<div class="kb-bar-row">
            <span class="kb-bar-lbl">${esc(d)}</span>
            <div class="kb-bar-track"><i style="width:${Math.max(4, (n / maxDom) * 100)}%"></i></div>
            <span class="kb-bar-val">${n}</span>
          </div>`).join("")}
        </div>` : ""}
        <div class="kb-hub-actions">
          <button type="button" class="btn" data-ha="expcsv">Export Analytics CSV</button>
          <button type="button" class="btn" data-ha="expmd">Export Report (.md)</button>
        </div>`;
    } else if (tab === "domains") {
      const counts = {};
      for (const h of hist) {
        const d = ctx.host(h.url || "");
        if (d) counts[d] = (counts[d] || 0) + 1;
      }
      const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 15);
      const maxN = Math.max(1, ...top.map(([, n]) => n));
      box.innerHTML = top.length
        ? top.map(([d, n]) => `<div class="kb-hub-domain">
            <div style="flex:1;min-width:0">
              <div style="display:flex;justify-content:space-between;gap:8px"><strong>${esc(d)}</strong><span class="muted">${plural(n, "visit")}</span></div>
              <div class="kb-bar-track" style="margin-top:5px"><i style="width:${Math.max(4, (n / maxN) * 100)}%"></i></div>
            </div>
            ${pro ? `<button type="button" class="btn" style="margin-left:10px" data-quickrule="${esc(d)}">+ Rule</button>` : ""}
          </div>`).join("")
        : `<p class="hint">No browsing history yet.</p>`;
    } else {
      const customBangs = getCustomBangs();
      box.innerHTML = `
        <p class="hint" style="margin-top:0">Type any <code>!bang</code>, calculation, ${pro ? "unit conversion, hex color, " : ""}or <code>kitsune:</code> shortcut in the address bar:</p>
        ${pro ? `<div class="kb-hub-section">
          <div class="kb-hub-sec-head"><strong>Custom Pro !Bangs</strong><span class="muted">Use <code>{q}</code> for the query</span></div>
          <form id="kb-bang-form" class="kb-inline-form">
            <input class="field" id="kb-bg-key" placeholder="key (e.g. docs)" style="width:110px" required>
            <input class="field" id="kb-bg-name" placeholder="Name" style="width:130px" required>
            <input class="field" id="kb-bg-tpl" placeholder="https://example.com/search?q={q}" style="flex:1" required>
            <button type="submit" class="btn btn-accent">Add</button>
          </form>
          ${customBangs.length ? `<div style="margin-top:8px">${customBangs.map((b, i) => `<div class="kb-hub-domain">
            <span><kbd>!${esc(b.key)}</kbd> <strong>${esc(b.name)}</strong> <small class="muted">${esc(b.tpl)}</small></span>
            <button type="button" class="icon-btn" data-bangdel="${i}" aria-label="Delete">${icon("trash")}</button>
          </div>`).join("")}</div>` : ""}
        </div>` : ""}
        <div class="kb-keys">${Object.entries(BANGS).map(([k, v]) => `<div class="kb-key-row"><span>${esc(v.name)}</span><kbd>!${k} query</kbd></div>`).join("")}
        <div class="kb-key-row"><span>Instant calculator</span><kbd>= 24 * 17</kbd></div>
        <div class="kb-key-row"><span>Percentage</span><kbd>15% of 280</kbd></div>
        ${pro ? `
          <div class="kb-key-row"><span>Unit conversion (Pro)</span><kbd>12 km to mi</kbd></div>
          <div class="kb-key-row"><span>Temperature (Pro)</span><kbd>72 f to c</kbd></div>
          <div class="kb-key-row"><span>Hex to RGB (Pro)</span><kbd>#ff8fb8</kbd></div>
          <div class="kb-key-row"><span>Date / Unix timestamp (Pro)</span><kbd>today · timestamp</kbd></div>
        ` : ""}
        <div class="kb-key-row"><span>Site-specific search</span><kbd>words @site.com</kbd></div>
        <div class="kb-key-row"><span>Pro Suite / Rules / Analytics</span><kbd>kitsune:pro · :rules · :analytics</kbd></div></div>`;
    }
  };

  m.root.addEventListener("submit", (e) => {
    if (e.target.id === "kb-rule-form") {
      e.preventDefault();
      const dom = $("#kb-r-dom", m.root).value.trim();
      const mode = $("#kb-r-mode", m.root).value;
      const color = $("#kb-r-col", m.root).value;
      const zPct = parseFloat($("#kb-r-zoom", m.root).value || "0");
      const dark = $("#kb-r-dark", m.root).checked;
      const next = saveDomainRules([
        { domain: dom, mode, color, zoom: zPct > 0 ? zPct / 100 : 0, dark },
        ...getDomainRules().filter((r) => r.domain !== dom.toLowerCase().replace(/^www\./, "")),
      ]);
      toast(`Rule saved for ${next[0]?.domain || dom}`);
      paint();
    } else if (e.target.id === "kb-bang-form") {
      e.preventDefault();
      const key = $("#kb-bg-key", m.root).value.trim();
      const name = $("#kb-bg-name", m.root).value.trim();
      const tpl = $("#kb-bg-tpl", m.root).value.trim();
      if (!tpl.includes("{q}")) return toast("Template URL must include {q}.");
      saveCustomBangs([{ key, name, tpl }, ...getCustomBangs().filter((b) => b.key !== key.toLowerCase())]);
      toast(`Added custom bang !${key.toLowerCase()}`);
      paint();
    } else if (e.target.id === "kb-snap-form") {
      e.preventDefault();
      saveTabSnapshot(ctx, $("#kb-snap-name", m.root).value);
      paint();
    } else if (e.target.id === "kb-fblock-form") {
      e.preventDefault();
      const raw = $("#kb-fblock-in", m.root).value;
      saveFocusBlocklist(raw.split(","));
      toast("Focus Shield blocklist updated.");
      paint();
    } else if (e.target.id === "kb-cmp-form") {
      e.preventDefault();
      const ia = +$("#kb-cmp-a", m.root).value;
      const ib = +$("#kb-cmp-b", m.root).value;
      m.close();
      runCompareTabs(ctx, ia, ib);
    }
  });

  m.root.addEventListener("change", (e) => {
    if (e.target.id === "kb-pro-import-file" && e.target.files?.[0]) {
      importProConfigJson(e.target.files[0], () => paint());
      e.target.value = "";
    }
  });

  m.root.addEventListener("click", (e) => {
    const ht = e.target.closest("[data-ht]");
    if (ht) {
      tab = ht.dataset.ht;
      $$("[data-ht]", m.root).forEach((b) => b.setAttribute("aria-selected", String(b === ht)));
      paint();
      return;
    }
    const aim = e.target.closest("[data-aimode]")?.dataset.aimode;
    if (aim) { m.close(); runAiBriefing(ctx, aim); return; }

    const sgrp = e.target.closest("[data-synthgrp]")?.dataset.synthgrp;
    if (sgrp) { m.close(); runMultiTabSynthesis(ctx, sgrp); return; }

    const ft = e.target.closest("[data-ftimer]")?.dataset.ftimer;
    if (ft) { startFocusTimer(+ft, ctx); paint(); return; }

    const amb = e.target.closest("[data-amb]")?.dataset.amb;
    if (amb) { toggleBrowserAmbient(amb, !_ambientNodes[amb]); paint(); return; }

    const asp = e.target.closest("[data-autosusp]")?.dataset.autosusp;
    if (asp != null) { setAutoSuspendMin(+asp); toast(+asp ? `Auto-suspend idle tabs after ${asp} min` : "Auto-suspend off"); paint(); return; }

    const sr = e.target.closest("[data-snaprest]")?.dataset.snaprest;
    if (sr) { restoreTabSnapshot(ctx, sr); m.close(); return; }

    const sd = e.target.closest("[data-snapdel]")?.dataset.snapdel;
    if (sd) { deleteTabSnapshot(sd); paint(); return; }

    const rd = e.target.closest("[data-ruledel]")?.dataset.ruledel;
    if (rd != null) { const l = getDomainRules(); l.splice(+rd, 1); saveDomainRules(l); paint(); return; }

    const bd = e.target.closest("[data-bangdel]")?.dataset.bangdel;
    if (bd != null) { const l = getCustomBangs(); l.splice(+bd, 1); saveCustomBangs(l); paint(); return; }

    const qr = e.target.closest("[data-quickrule]")?.dataset.quickrule;
    if (qr) {
      saveDomainRules([{ domain: qr, mode: "reader", dark: false, color: "blue", zoom: 0 }, ...getDomainRules().filter((r) => r.domain !== qr)]);
      toast(`Created Reader rule for ${qr}`);
      tab = "rules";
      $$("[data-ht]", m.root).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.ht === "rules")));
      paint();
      return;
    }

    const tpl = e.target.closest("[data-tpl]")?.dataset.tpl;
    if (tpl) { m.close(); launchWorkspaceTemplate(ctx, tpl); return; }

    const nd = e.target.closest("[data-notedel]")?.dataset.notedel;
    if (nd) { deleteProNote(nd); paint(); return; }

    const goUrl = e.target.closest("[data-go-url]")?.dataset.goUrl;
    if (goUrl) { m.close(); ctx.go?.(goUrl, { newTab: true }); return; }

    const qa = e.target.closest("[data-qadd]")?.dataset.qadd;
    if (qa) { addToProQueue(ctx, qa); paint(); return; }

    const qn = e.target.closest("[data-qnext]")?.dataset.qnext;
    if (qn != null) { m.close(); openNextInQueue(ctx, +qn); return; }

    const qd = e.target.closest("[data-qdel]")?.dataset.qdel;
    if (qd) { removeFromProQueue(qd); paint(); return; }

    const qo = e.target.closest("[data-qopen]")?.dataset.qopen;
    if (qo) {
      const item = getProQueue().find((x) => x.id === qo);
      if (item) {
        m.close();
        ctx.go?.(item.url, { newTab: true });
        setTimeout(() => { if (ctx.T?.()?.url === item.url) ctx.setMode?.("reader"); }, 150);
      }
      return;
    }

    const ha = e.target.closest("[data-ha]")?.dataset.ha;
    if (!ha) return;
    if (ha === "vert") { toggleVertical(ctx); paint(); }
    else if (ha === "dedupe") { dedupeTabs(ctx); paint(); }
    else if (ha === "group") { autoGroupTabs(ctx); paint(); }
    else if (ha === "suspend") { suspendIdleTabs(ctx); paint(); }
    else if (ha === "ws") { m.close(); ctx.openWorkspaces?.(); }
    else if (ha === "hist") { m.close(); ctx.openHistory?.(); }
    else if (ha === "marks") { m.close(); ctx.openBookmarks?.(); }
    else if (ha === "upgrade") { m.close(); location.hash = "premium"; }
    else if (ha === "synth") { m.close(); runMultiTabSynthesis(ctx); }
    else if (ha === "exportmd") exportTabsMarkdown(ctx);
    else if (ha === "quote") saveQuoteToMemberVault(ctx);
    else if (ha === "editnote") { m.close(); openPageNoteModal(ctx); }
    else if (ha === "expnotes") exportNotesMarkdown();
    else if (ha === "expbackup") exportProConfigJson();
    else if (ha === "impbackup") $("#kb-pro-import-file", m.root)?.click();
    else if (ha === "stopfocus") { stopFocusTimer(true, ctx); paint(); }
    else if (ha === "stopamb") { stopAllBrowserAmbient(); paint(); }
    else if (ha === "expcsv") {
      const st = getAnalyticsSummary();
      const csv = ["Date,Pages,Words", ...st.heatmap.map((d) => `${d.date},${d.pages},${d.words}`)].join("\n");
      downloadBlob(csv, `kitsune-browser-analytics-${todayKey()}.csv`, "text/csv");
      toast("Analytics CSV exported!");
    } else if (ha === "expmd") {
      const st = getAnalyticsSummary();
      const md = [
        `# Kitsune Browser Reading Report (${todayKey()})`,
        "",
        `- **Total pages:** ${st.totalPages}`,
        `- **Total words:** ${st.totalWords.toLocaleString()} (~${st.estMinutes} min)`,
        `- **Daily streak:** ${st.streak} days`,
        "",
        "## Top Domains",
        ...st.topDomains.map(([d, n]) => `- **${d}**: ${n} visits`),
      ].join("\n");
      downloadBlob(md, `kitsune-browser-report-${todayKey()}.md`, "text/markdown");
      toast("Reading report exported!");
    }
  });
  paint();
}
