// Kitsune Membership view: Free ($0), Plus ($3/mo), and Premium ($8/mo).
import { esc, modal, toast, fmtBytes } from "../util.js";
import { lib, settings, saveSettings, allProgress, progressPct } from "../store.js";
import { currentProfile } from "../profiles.js";
import { setCrumbs, refreshNav } from "../main.js";
import { openItem } from "./common.js";
import { listSharedBooks, publishSharedBook, addSharedBookToLibrary, removeSharedBook, shareLinkForBook } from "../shared-books.js";
import {
  PLANS,
  EXCLUSIVE_THEMES,
  FLAIR_BADGES,
  TYPOGRAPHY_PRESETS,
  AI_PROMPT_PACK,
  BINGO_PROMPTS,
  getMembership,
  getPlan,
  hasTier,
  saveMembership,
  startCheckout,
  cancelMembership,
  getBillingConfig,
  saveBillingConfig,
  getStripePaymentLink,
  getActiveFlairGlyph,
  listSnapshots,
  createSnapshot,
  deleteSnapshot,
} from "../membership.js";

function formatMoney(n) {
  return n === 0 ? "$0" : `$${n}`;
}

function downloadFile(filename, content, type = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

// ---------- Offline Web Audio ambient noise mixer & bell chime ----------
let ambientCtx = null;
let ambientNodes = {};
const AMBIENT_TRACKS = [
  { id: "rain", label: "Soft Rain", freq: 1100, q: 0.7, gain: 0.14 },
  { id: "fire", label: "Fireplace", freq: 340, q: 1.4, gain: 0.22 },
  { id: "wind", label: "Night Wind", freq: 520, q: 2.1, gain: 0.12 },
  { id: "library", label: "Library Hum", freq: 180, q: 0.9, gain: 0.18 },
];

function ensureAudioCtx() {
  if (!ambientCtx) ambientCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (ambientCtx.state === "suspended") ambientCtx.resume().catch(() => {});
  return ambientCtx;
}

function playBellChime() {
  try {
    const ctx = ensureAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.8);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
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

function toggleAmbient(trackId, on, volume = 0.5) {
  const spec = AMBIENT_TRACKS.find((t) => t.id === trackId);
  if (!spec) return;
  if (!on) {
    if (ambientNodes[trackId]) {
      try { ambientNodes[trackId].src.stop(); } catch {}
      delete ambientNodes[trackId];
    }
    return;
  }
  if (ambientNodes[trackId]) {
    ambientNodes[trackId].gain.gain.value = spec.gain * volume;
    return;
  }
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
  ambientNodes[trackId] = { src, gain, spec };
}

function setAmbientVolume(volume) {
  Object.values(ambientNodes).forEach((n) => {
    n.gain.gain.value = n.spec.gain * volume;
  });
}

function stopAllAmbient() {
  Object.keys(ambientNodes).forEach((id) => toggleAmbient(id, false));
}

// ---------- Insights & Digest ----------
async function computeInsights() {
  const items = lib.items || [];
  let prog = {};
  try { prog = await allProgress(); } catch {}
  const total = items.length;
  const manga = items.filter((i) => i.type === "manga").length;
  const books = items.filter((i) => i.type === "book").length;
  const audio = items.filter((i) => i.type === "audiobook").length;
  const finished = items.filter((i) => i.status === "finished" || (prog[i.id] && progressPct(prog[i.id]) >= 100));
  const inProgress = items.filter((i) => prog[i.id] && progressPct(prog[i.id]) > 0 && progressPct(prog[i.id]) < 100);
  const rated = items.filter((i) => Number(i.rating) > 0);
  const avgRating = rated.length ? (rated.reduce((s, i) => s + Number(i.rating), 0) / rated.length).toFixed(2) : "—";
  const completionPct = total ? Math.round((finished.length / total) * 100) : 0;
  const unreadCount = Math.max(0, total - finished.length);
  const estDays = unreadCount ? Math.max(1, Math.round(unreadCount * 3.5)) : 0;
  const authorCounts = new Map();
  const seriesMap = new Map();
  items.forEach((i) => {
    const a = String(i.author || "").trim();
    if (a) authorCounts.set(a, (authorCounts.get(a) || 0) + 1);
    const s = String(i.series || "").trim();
    if (s) {
      if (!seriesMap.has(s)) seriesMap.set(s, { name: s, total: 0, done: 0 });
      const entry = seriesMap.get(s);
      entry.total += 1;
      if (i.status === "finished" || (prog[i.id] && progressPct(prog[i.id]) >= 100)) entry.done += 1;
    }
  });
  const topAuthors = [...authorCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const seriesList = [...seriesMap.values()].sort((a, b) => b.total - a.total).slice(0, 8);
  return { total, manga, books, audio, finished: finished.length, inProgress: inProgress.length, avgRating, completionPct, unreadCount, estDays, topAuthors, seriesList, prog, finishedItems: finished, readingItems: inProgress, items };
}

async function buildDigestMarkdown() {
  const info = await computeInsights();
  const topReading = info.readingItems
    .sort((a, b) => (info.prog[b.id]?.updated || 0) - (info.prog[a.id]?.updated || 0))
    .slice(0, 6)
    .map((i) => `- **${i.title}** — ${progressPct(info.prog[i.id])}%`);
  const topFinished = info.finishedItems
    .slice(0, 6)
    .map((i) => `- ${i.title}${i.rating ? ` (${i.rating}/5)` : ""}`);
  const dateStr = new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  return [
    `# Kitsune Weekly Reading Digest`,
    `*Generated ${dateStr}*`,
    ``,
    `## Shelf Snapshot`,
    `- **Total titles:** ${info.total}`,
    `- **Manga:** ${info.manga} · **Books:** ${info.books} · **Audiobooks:** ${info.audio}`,
    `- **In progress:** ${info.inProgress} · **Finished:** ${info.finished} (${info.completionPct}%)`,
    `- **Average rating:** ${info.avgRating}`,
    ``,
    `## Currently Reading`,
    ...(topReading.length ? topReading : [`- Nothing in progress yet — open a book or manga to start!`]),
    ``,
    `## Completed Highlights`,
    ...(topFinished.length ? topFinished : [`- Finish a volume to see it celebrated here.`]),
  ].join("\n");
}

function csvCell(v) {
  const s = String(v ?? "").replace(/"/g, '""');
  return /[",\n]/.test(s) ? `"${s}"` : s;
}

async function exportLibraryCsv() {
  const items = lib.items || [];
  let prog = {};
  try { prog = await allProgress(); } catch {}
  const header = ["Title", "Author", "Type", "Series", "Status", "Rating", "Progress%", "Tags", "Origin"];
  const rows = items.map((i) => [
    i.title || "", i.author || "", i.type || "", i.series || "", i.status || "",
    i.rating || "", prog[i.id] ? progressPct(prog[i.id]) : 0,
    Array.isArray(i.tags) ? i.tags.join("; ") : "", i.origin || "",
  ].map(csvCell).join(","));
  downloadFile(`kitsune-library-${new Date().toISOString().slice(0, 10)}.csv`, [header.join(","), ...rows].join("\n"), "text/csv;charset=utf-8");
}

function exportLibraryJson() {
  const payload = {
    exportedAt: new Date().toISOString(),
    membership: getMembership(),
    items: (lib.items || []).map(({ file, blob, ...meta }) => meta),
  };
  downloadFile(`kitsune-library-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload, null, 2), "application/json");
}

// ---------- Canvas Studios ----------
const CARD_STYLES = {
  obsidian: { name: "Obsidian Gold", stops: ["#100e17", "#1f1829", "#2a1e16"], border: "#e8c068", text: "#ffffff", accent: "#f6df9e", sub: "#d9cbb5" },
  sakura: { name: "Sakura Foil", stops: ["#1e1026", "#351936", "#421e2b"], border: "#ff8fb8", text: "#fff4f8", accent: "#ffd0e2", sub: "#e0bfd0" },
  jade: { name: "Imperial Jade", stops: ["#071713", "#0e2922", "#14352b"], border: "#38d9a9", text: "#ebfaf5", accent: "#a8f0da", sub: "#b8d6cb" },
  cyber: { name: "Cyber Neon", stops: ["#060a14", "#0e1930", "#1e1033"], border: "#38bdf8", text: "#f0f7ff", accent: "#ff72b6", sub: "#b7cfe8" },
};

function drawMemberCard(canvas, { profileName, motto, tierName, glyph, total, finished, since, styleId = "obsidian" }) {
  const st = CARD_STYLES[styleId] || CARD_STYLES.obsidian;
  const ctx = canvas.getContext("2d");
  const W = canvas.width = 760;
  const H = canvas.height = 440;
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, st.stops[0]);
  grad.addColorStop(0.55, st.stops[1]);
  grad.addColorStop(1, st.stops[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = st.border + "38";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(W - 90, 90, 190, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(W - 90, 90, 260, 0, Math.PI * 2); ctx.stroke();

  ctx.strokeStyle = st.border;
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, W - 44, H - 44);

  ctx.fillStyle = st.border;
  ctx.font = "700 18px ui-monospace, Menlo, monospace";
  ctx.fillText("KITSUNE 狐", 52, 72);
  ctx.textAlign = "right";
  ctx.fillStyle = st.accent;
  ctx.fillText(`${tierName.toUpperCase()} MEMBER`, W - 52, 72);
  ctx.textAlign = "left";

  ctx.fillStyle = st.text;
  ctx.font = "700 46px system-ui, -apple-system, sans-serif";
  ctx.fillText(`${profileName}${glyph ? ` ${glyph}` : ""}`, 52, 175);

  if (motto) {
    ctx.fillStyle = st.sub;
    ctx.font = "italic 22px Georgia, serif";
    ctx.fillText(`“${motto.slice(0, 52)}”`, 52, 218);
  }

  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.font = "600 13px ui-monospace, Menlo, monospace";
  ctx.fillText("TITLES ON SHELF", 52, 316);
  ctx.fillText("FINISHED", 280, 316);
  ctx.fillText("MEMBER SINCE", 460, 316);

  ctx.fillStyle = st.accent;
  ctx.font = "700 32px system-ui, -apple-system, sans-serif";
  ctx.fillText(String(total), 52, 358);
  ctx.fillText(String(finished), 280, 358);
  ctx.fillStyle = st.text;
  ctx.font = "600 22px ui-monospace, Menlo, monospace";
  ctx.fillText(since || new Date().getFullYear().toString(), 460, 356);
}

const QUOTE_STYLES = {
  obsidian: { name: "Obsidian Gold", bg1: "#111017", bg2: "#1f1b26", ink: "#f7f3ea", accent: "#e8c068" },
  paper: { name: "Paper Classic", bg1: "#f7f2e8", bg2: "#ede4d3", ink: "#241c17", accent: "#8b542f" },
  sakura: { name: "Sakura Dusk", bg1: "#1c1224", bg2: "#2e1a2f", ink: "#fdf2f6", accent: "#ff8fb8" },
  aurora: { name: "Aurora Night", bg1: "#0c1528", bg2: "#14293d", ink: "#ecfbff", accent: "#5de4c7" },
};

function drawQuotePoster(canvas, { quote, source, styleId = "obsidian" }) {
  const st = QUOTE_STYLES[styleId] || QUOTE_STYLES.obsidian;
  const ctx = canvas.getContext("2d");
  const W = canvas.width = 680;
  const H = canvas.height = 420;
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, st.bg1);
  grad.addColorStop(1, st.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = st.accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, W - 40, H - 40);

  ctx.fillStyle = st.accent;
  ctx.font = "700 54px Georgia, serif";
  ctx.fillText("“", 48, 92);

  // Word wrap quote
  ctx.fillStyle = st.ink;
  ctx.font = "italic 24px Georgia, serif";
  const words = String(quote || "Every book is a quiet doorway to another world.").split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > W - 120 && cur) { lines.push(cur); cur = w; }
    else cur = test;
  }
  if (cur) lines.push(cur);
  lines.slice(0, 7).forEach((ln, idx) => ctx.fillText(ln, 60, 148 + idx * 34));

  ctx.fillStyle = st.accent;
  ctx.font = "600 15px ui-monospace, Menlo, monospace";
  ctx.fillText(`— ${String(source || "Kitsune Reader").slice(0, 48)}`, 60, H - 52);
}

function fmtTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const WPM_PASSAGE = "At dusk the little bookshop at the corner of the canal lit its paper lanterns one by one. Inside, wooden shelves climbed toward the cedar beams, smelling faintly of rain, cedar, and ink. A fox curled beside the brass kettle while travelers traced maps of distant harbors across the oak counter. Every story kept between those boards waited quietly for a reader willing to turn the first page and listen.";
const WPM_WORD_COUNT = WPM_PASSAGE.split(/\s+/).length;

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function computeStreak(checkIns = []) {
  const set = new Set(Array.isArray(checkIns) ? checkIns : []);
  let cur = 0;
  const d = new Date();
  if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
  while (set.has(d.toISOString().slice(0, 10))) {
    cur += 1;
    d.setDate(d.getDate() - 1);
  }
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    const key = dt.toISOString().slice(0, 10);
    days.push({ key, label: dt.toLocaleDateString(undefined, { weekday: "narrow" }), done: set.has(key) });
  }
  return { cur, total: set.size, days };
}

function drawWrappedPoster(canvas, { profileName, year, info, glyph }) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width = 720;
  const H = canvas.height = 460;
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, "#120c24");
  grad.addColorStop(0.5, "#2b163e");
  grad.addColorStop(1, "#3b1c26");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Decorative glow circle
  const rad = ctx.createRadialGradient(W - 120, 110, 10, W - 120, 110, 220);
  rad.addColorStop(0, "rgba(255, 143, 184, 0.32)");
  rad.addColorStop(1, "rgba(255, 143, 184, 0)");
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "#f4c977";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(20, 20, W - 40, H - 40);

  ctx.fillStyle = "#f4c977";
  ctx.font = "700 15px ui-monospace, Menlo, monospace";
  ctx.fillText(`KITSUNE WRAPPED · ${year}`, 48, 66);

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 38px system-ui, -apple-system, sans-serif";
  ctx.fillText(`${profileName}${glyph ? ` ${glyph}` : ""}'s Year`, 48, 122);

  const stats = [
    ["TITLES", String(info.total)],
    ["FINISHED", String(info.finished)],
    ["COMPLETION", `${info.completionPct}%`],
    ["AVG RATING", String(info.avgRating)],
  ];
  stats.forEach(([lbl, val], i) => {
    const x = 48 + (i % 2) * 210;
    const y = 210 + Math.floor(i / 2) * 95;
    ctx.fillStyle = "rgba(255,255,255,0.62)";
    ctx.font = "600 12px ui-monospace, Menlo, monospace";
    ctx.fillText(lbl, x, y);
    ctx.fillStyle = "#ffd6e6";
    ctx.font = "700 34px system-ui, -apple-system, sans-serif";
    ctx.fillText(val, x, y + 36);
  });

  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = "500 14px ui-monospace, Menlo, monospace";
  ctx.fillText(`MANGA ${info.manga}  ·  BOOKS ${info.books}  ·  AUDIO ${info.audio}`, 48, H - 56);
  if (info.topAuthors[0]) {
    ctx.fillStyle = "#f4c977";
    ctx.textAlign = "right";
    ctx.fillText(`TOP: ${info.topAuthors[0][0].slice(0, 22)}`, W - 48, H - 56);
    ctx.textAlign = "left";
  }
}

const MOOD_RITUALS = [
  { id: "cozy", label: "Cozy", theme: "paper-espresso", sound: "fire", minutes: 25, tip: "Warm coffeehouse lighting, crackling hearth, and 25 quiet minutes." },
  { id: "focused", label: "Focused", theme: "nordic-slate", sound: "library", minutes: 45, tip: "Clean cool tones, gentle library hum, and a deep 45-minute block." },
  { id: "night", label: "Late-Night", theme: "obsidian-gold", sound: "rain", minutes: 20, tip: "Low-glare obsidian dark theme, soft rain, and a calm wind-down read." },
  { id: "wander", label: "Adventurous", theme: "deep-harbor", sound: "wind", minutes: 30, tip: "Deep sea palette, night wind, and a 30-minute expedition chapter." },
  { id: "nostalgic", label: "Nostalgic", theme: "kyoto-fog", sound: "rain", minutes: 25, tip: "Soft foggy paper light with light rain for classic favorites." },
  { id: "bright", label: "Bright", theme: "bento-mint", sound: "library", minutes: 15, tip: "Fresh mint daylight vibe for a crisp 15-minute morning chapter." },
];

function computeTrophies({ info, m, streak }) {
  const bingoCount = Array.isArray(m.bingoDone) ? m.bingoDone.length : 0;
  const quoteCount = Array.isArray(m.savedQuotes) ? m.savedQuotes.length : 0;
  return [
    { icon: "📖", title: "First Title", desc: "Add at least 1 item to your shelf", unlocked: info.total >= 1 },
    { icon: "📚", title: "Shelf Builder", desc: "Collect 10+ titles", unlocked: info.total >= 10 },
    { icon: "🏛", title: "Grand Archivist", desc: "Collect 25+ titles", unlocked: info.total >= 25 },
    { icon: "🏆", title: "Finisher", desc: "Complete 5+ titles", unlocked: info.finished >= 5 },
    { icon: "🔥", title: "Streak Keeper", desc: "Reach a 7-day check-in streak", unlocked: streak.cur >= 7 },
    { icon: "💬", title: "Quote Curator", desc: "Save 5+ quotes in the Collector", unlocked: quoteCount >= 5 },
    { icon: "🎯", title: "Bingo Champion", desc: "Complete all 9 Bingo squares", unlocked: bingoCount >= 9 },
    { icon: "⚡", title: "Speed Reader", desc: "Score 250+ WPM on the test", unlocked: (Number(m.wpm) || 0) >= 250 },
  ];
}

export async function render(view, routeName = "premium", params = []) {
  const isSharedRoute = routeName === "shared";
  const focusBookId = isSharedRoute && params?.[0] ? String(params[0]) : "";
  setCrumbs(isSharedRoute ? [["Shared Books", "shared"]] : [["Membership", "premium"]]);
  let viewCycle = getMembership().cycle || "monthly";
  let lastDigest = "";
  let ambientVol = 0.5;
  const activeAmbient = new Set();

  // Focus timer state
  let timerSec = 25 * 60;
  let timerPreset = 25;
  let timerId = null;

  // Roulette state
  let rouletteType = "any";
  let roulettePick = null;

  // Quote poster state
  let quoteText = "A room without books is like a body without a soul.";
  let quoteSource = "Cicero";
  let quoteStyle = "obsidian";

  // Wave 3 state
  let wpmStart = 0;
  let activeTag = "";

  // Site-wide shared books state
  let sharedBooks = [];
  let sharedMode = "server";
  let sharedBackend = "disk";
  let sharedPersistent = true;
  let sharedQuery = "";
  let sharedFormat = "";
  let sharedFile = null;
  let sharedBusy = false;

  const refreshSharedBooks = async () => {
    try {
      const res = await listSharedBooks(sharedQuery, sharedFormat);
      sharedBooks = res.books || [];
      sharedMode = res.mode || "server";
      sharedBackend = res.backend || "disk";
      sharedPersistent = res.persistent !== false;
    } catch {
      sharedBooks = [];
    }
  };
  await refreshSharedBooks();

  const stopTimer = () => {
    if (timerId) { clearInterval(timerId); timerId = null; }
  };

  const draw = async () => {
    const m = getMembership();
    const curPlan = getPlan(m.tier);
    const hasPlus = hasTier("plus");
    const hasPremium = hasTier("premium");
    const cfg = getBillingConfig();
    const snaps = listSnapshots();
    const info = await computeInsights();
    const profile = currentProfile();
    const bingoDone = new Set(Array.isArray(m.bingoDone) ? m.bingoDone : []);
    const renewsText = m.renewsAt
      ? `Renews ${new Date(m.renewsAt).toLocaleDateString()}`
      : "No renewal scheduled";
    const scratchVal = m.scratchpad || "";
    const scratchWords = scratchVal.trim() ? scratchVal.trim().split(/\s+/).length : 0;
    const goal = Math.max(1, Number(m.annualGoal) || 24);
    const goalPct = Math.min(100, Math.round((info.finished / goal) * 100));
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
    const expectedDone = Math.round((goal * dayOfYear) / 365);
    const paceDiff = info.finished - expectedDone;
    const savedQuotes = Array.isArray(m.savedQuotes) ? m.savedQuotes : [];
    const streak = computeStreak(m.checkIns);
    const checkedToday = (Array.isArray(m.checkIns) ? m.checkIns : []).includes(todayKey());
    const tagMap = new Map();
    info.items.forEach((it) => {
      if (Array.isArray(it.tags)) it.tags.forEach((tg) => {
        const clean = String(tg || "").trim();
        if (clean) tagMap.set(clean, (tagMap.get(clean) || 0) + 1);
      });
    });
    const topTags = [...tagMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 18);
    const tagMatches = activeTag ? info.items.filter((it) => Array.isArray(it.tags) && it.tags.includes(activeTag)).slice(0, 6) : [];
    const wishlist = Array.isArray(m.wishlist) ? m.wishlist : [];
    const journal = Array.isArray(m.journal) ? m.journal : [];
    const plusThemeCount = EXCLUSIVE_THEMES.filter((t) => t.tier === "plus").length;
    const premiumThemeCount = EXCLUSIVE_THEMES.filter((t) => t.tier === "premium").length;
    const selectableFlairCount = FLAIR_BADGES.filter((b) => b.tier !== "free").length;
    const trophies = computeTrophies({ info, m, streak });
    const unlockedTrophies = trophies.filter((t) => t.unlocked).length;

    view.innerHTML = `
      <div class="pm-page">
        <section class="pm-hero${m.tier === "premium" && m.shimmer ? " is-shimmer" : ""}">
          <div class="pm-hero-copy">
            <span class="pm-tier-pill" data-tier="${esc(m.tier)}">${esc(curPlan.name)} plan</span>
            <h1>Kitsune Membership</h1>
            <p>Everything already in Kitsune stays free forever. Upgrade to <strong>Plus</strong> or <strong>Premium</strong> for ${EXCLUSIVE_THEMES.length} exclusive themes, custom accents, comfort filter, ambient mixer, focus timer, bingo, roulette, mood rituals, TBR wishlist, WPM test, PNG studios, Wrapped card, trophy case, reading journal, streak heatmap, Global Shared Books, Browser Pro, and ${AI_PROMPT_PACK.length} AI prompts.</p>
          </div>
          <div class="pm-hero-status">
            <div style="text-align:right">
              <div style="font:600 13px/1.3 var(--f-body)">${m.tier === "free" ? "Free forever" : `${esc(curPlan.name)} · ${m.cycle === "annual" ? "Annual" : "Monthly"}`}</div>
              <small class="muted mono">${m.tier === "free" ? "Local-first reader" : `${esc(renewsText)} · ${m.mode === "local" ? "Local mode" : "Stripe"}`}</small>
            </div>
            ${m.tier !== "free" ? `<button class="btn" type="button" id="pm-cancel">Manage / Cancel</button>` : ""}
          </div>
        </section>

        <section class="pm-section">
          <div class="pm-cycle-bar">
            <div>
              <h2 style="margin:0;font:700 19px/1.25 var(--f-body)">Choose your plan</h2>
              <p class="muted" style="margin:2px 0 0;font-size:13px">Switch or cancel anytime. Runs in local mode until Stripe links or an endpoint are configured below.</p>
            </div>
            <div class="pm-cycle-toggle" role="group" aria-label="Billing cycle">
              <button type="button" data-cycle="monthly" aria-pressed="${viewCycle === "monthly"}">Monthly</button>
              <button type="button" data-cycle="annual" aria-pressed="${viewCycle === "annual"}">Annual <span class="pm-save-tag">Save 17%</span></button>
            </div>
          </div>

          <div class="pm-grid">
            ${PLANS.map((plan) => {
              const isCurrent = m.tier === plan.id;
              const price = viewCycle === "annual" ? plan.annual : plan.monthly;
              const period = plan.monthly === 0 ? "forever" : viewCycle === "annual" ? "/ year" : "/ month";
              const sub = plan.monthly === 0
                ? "No card required"
                : viewCycle === "annual"
                  ? `$${(plan.annual / 12).toFixed(2)}/mo billed yearly`
                  : `or $${plan.annual}/yr (2 months free)`;
              const hasLink = !!getStripePaymentLink(plan.id, viewCycle) || !!cfg.checkoutEndpoint;
              const btnLabel = isCurrent ? "Active plan" : plan.id === "free" ? "Switch to Free" : `${plan.cta}${hasLink ? " (Stripe)" : ""}`;
              return `
                <article class="pm-card${plan.highlight ? " is-highlight" : ""}${plan.id === "premium" ? " is-premium" : ""}${isCurrent ? " is-current" : ""}">
                  <div class="pm-card-head">
                    <div>
                      <h2>${esc(plan.name)}</h2>
                      <p class="pm-card-tagline">${esc(plan.tagline)}</p>
                    </div>
                    <span class="pm-tier-pill" data-tier="${esc(plan.id)}">${esc(plan.badge)}</span>
                  </div>
                  <div class="pm-price">
                    <strong>${formatMoney(price)}</strong>
                    <span>${period}</span>
                  </div>
                  <p class="pm-price-sub">${esc(sub)}</p>
                  <ul class="pm-features">
                    ${plan.features.map((f) => `<li><span class="pm-check" aria-hidden="true">✓</span><span>${esc(f)}</span></li>`).join("")}
                  </ul>
                  <div class="pm-card-foot">
                    <button class="btn${isCurrent ? "" : plan.id === "free" ? "" : " btn-accent"}" type="button" data-select-plan="${esc(plan.id)}" ${isCurrent ? "disabled" : ""}>${esc(btnLabel)}</button>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        </section>

        <section class="pm-section">
          <div class="pm-section-head">
            <h2>Plus &amp; Premium perks</h2>
            <p>Every tool below runs live on your device and works immediately once unlocked.</p>
          </div>

          <div class="pm-perks-grid">
            <!-- 1. Exclusive Themes -->
            <article class="pm-perk-card pm-span-2${hasPlus ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Exclusive Themes (${EXCLUSIVE_THEMES.length} total)</h3>
                <span class="pm-tier-pill" data-tier="plus">Plus &amp; Premium</span>
              </div>
              <p class="pm-perk-desc">${plusThemeCount} Plus themes and ${premiumThemeCount} collector Premium themes. Changes apply immediately and persist across reloads.</p>
              <div class="pm-themes">
                ${EXCLUSIVE_THEMES.map((t) => {
                  const unlocked = (t.tier === "plus" && hasPlus) || (t.tier === "premium" && hasPremium);
                  const active = m.activeTheme === t.id && unlocked;
                  return `
                    <button class="pm-theme-btn${active ? " is-active" : ""}" type="button" data-theme-id="${esc(t.id)}" ${unlocked ? "" : "disabled"} title="${unlocked ? `Apply ${esc(t.name)}` : `Requires ${t.tier}`}">
                      <span class="pm-swatches">${t.swatches.map((c) => `<i style="background:${c}"></i>`).join("")}</span>
                      <span>${esc(t.name)}</span>
                      <small class="muted mono" style="font-size:10px">${t.tier === "premium" ? "Premium" : "Plus"} · ${t.mode}${active ? " · On" : ""}</small>
                    </button>
                  `;
                }).join("")}
              </div>
              ${m.activeTheme ? `<div class="pm-row"><button class="btn" type="button" id="pm-theme-reset">Reset to default theme</button></div>` : ""}
            </article>

            <!-- 2. Custom Accent & Night Comfort Filter -->
            <article class="pm-perk-card${hasPlus ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Custom Accent &amp; Eye-Comfort Filter</h3>
                <span class="pm-tier-pill" data-tier="plus">Plus &amp; Premium</span>
              </div>
              <p class="pm-perk-desc">Pick any global accent hex color and dial in late-night warmth or dimming across Kitsune.</p>
              <div class="pm-row">
                <label class="pm-check-row" style="flex:1">Accent color
                  <input type="color" id="pm-accent-pick" value="${esc(/^#[0-9a-f]{6}$/i.test(m.customAccent || "") ? m.customAccent : "#f2a03f")}" ${hasPlus ? "" : "disabled"}>
                </label>
                ${m.customAccent ? `<button class="btn" type="button" id="pm-accent-reset" ${hasPlus ? "" : "disabled"}>Reset</button>` : ""}
              </div>
              <label class="pm-check-row" style="justify-content:space-between">
                <span>Night warmth (${m.comfortWarmth || 0}%)</span>
                <input type="range" id="pm-warmth" min="0" max="60" value="${m.comfortWarmth || 0}" ${hasPlus ? "" : "disabled"} style="width:140px">
              </label>
              <label class="pm-check-row" style="justify-content:space-between">
                <span>Screen dim (${m.comfortDim || 0}%)</span>
                <input type="range" id="pm-dim" min="0" max="55" value="${m.comfortDim || 0}" ${hasPlus ? "" : "disabled"} style="width:140px">
              </label>
              ${(m.comfortWarmth || m.comfortDim) ? `<button class="btn" type="button" id="pm-comfort-reset" style="align-self:flex-start" ${hasPlus ? "" : "disabled"}>Clear filter</button>` : ""}
            </article>

            <!-- 3. Profile Flair, Motto & Shimmer -->
            <article class="pm-perk-card${hasPlus ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Profile Flair, Motto &amp; Halo</h3>
                <span class="pm-tier-pill" data-tier="plus">Plus &amp; Premium</span>
              </div>
              <p class="pm-perk-desc">${selectableFlairCount} flair badges for your sidebar profile chip, custom motto, Premium gold halo, and foil shimmer.</p>
              <div class="pm-badges">
                ${FLAIR_BADGES.map((b) => {
                  const unlocked = b.tier === "free" || (b.tier === "plus" && hasPlus) || (b.tier === "premium" && hasPremium);
                  const active = m.flairBadge === b.id;
                  return `
                    <button class="pm-badge-btn${active ? " is-active" : ""}" type="button" data-flair-id="${esc(b.id)}" ${unlocked ? "" : "disabled"}>
                      ${b.glyph ? `<span>${b.glyph}</span>` : ""}<span>${esc(b.label)}</span>
                    </button>
                  `;
                }).join("")}
              </div>
              <div class="pm-row">
                <input class="field" id="pm-motto" value="${esc(m.customTitle || "")}" maxlength="28" placeholder="Personal motto (e.g. Night Owl)" ${hasPlus ? "" : "disabled"} style="flex:1">
                <button class="btn" type="button" id="pm-motto-save" ${hasPlus ? "" : "disabled"}>Save</button>
              </div>
              <label class="pm-check-row">
                <input type="checkbox" id="pm-glow" ${m.glowAvatar ? "checked" : ""} ${hasPremium ? "" : "disabled"}>
                <span>Glowing gold avatar ring <small class="muted">(Premium)</small></span>
              </label>
              <label class="pm-check-row">
                <input type="checkbox" id="pm-shimmer" ${m.shimmer ? "checked" : ""} ${hasPremium ? "" : "disabled"}>
                <span>Animated foil shimmer accent <small class="muted">(Premium)</small></span>
              </label>
            </article>

            <!-- 4. Typography Presets -->
            <article class="pm-perk-card${hasPlus ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Typography Presets</h3>
                <span class="pm-tier-pill" data-tier="plus">Plus &amp; Premium</span>
              </div>
              <p class="pm-perk-desc">Switch Kitsune's global reading typeface and comfort scale in one click.</p>
              <div class="pm-typo-grid">
                ${TYPOGRAPHY_PRESETS.map((p) => {
                  const unlocked = p.tier === "free" || (p.tier === "plus" && hasPlus) || (p.tier === "premium" && hasPremium);
                  const active = (m.typoPreset || "default") === p.id;
                  return `
                    <button class="pm-theme-btn${active ? " is-active" : ""}" type="button" data-typo-id="${esc(p.id)}" ${unlocked ? "" : "disabled"}>
                      <span>${esc(p.name)}</span>
                      <small class="muted" style="font-size:11px;font-weight:400">${esc(p.desc)} (${p.tier})</small>
                    </button>
                  `;
                }).join("")}
              </div>
            </article>

            <!-- 5. Ambient Soundscape Mixer -->
            <article class="pm-perk-card${hasPlus ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Ambient Soundscape Mixer</h3>
                <span class="pm-tier-pill" data-tier="plus">Plus &amp; Premium</span>
              </div>
              <p class="pm-perk-desc">Layer cozy synthesized sounds offline while reading — zero downloads required.</p>
              <div class="pm-badges">
                ${AMBIENT_TRACKS.map((tr) => `
                  <button class="pm-badge-btn${activeAmbient.has(tr.id) ? " is-active" : ""}" type="button" data-ambient="${esc(tr.id)}" ${hasPlus ? "" : "disabled"}>
                    <span>${activeAmbient.has(tr.id) ? "■" : "▶"}</span><span>${esc(tr.label)}</span>
                  </button>
                `).join("")}
              </div>
              <label class="pm-check-row" style="justify-content:space-between">
                <span>Master volume</span>
                <input type="range" id="pm-ambient-vol" min="0" max="1" step="0.05" value="${ambientVol}" ${hasPlus ? "" : "disabled"} style="width:140px">
              </label>
              <button class="btn" type="button" id="pm-ambient-stop" style="align-self:flex-start" ${hasPlus ? "" : "disabled"}>Stop all sounds</button>
            </article>

            <!-- 6. Focus Reading Timer -->
            <article class="pm-perk-card${hasPlus ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Focus Reading Timer</h3>
                <span class="pm-tier-pill" data-tier="plus">Plus &amp; Premium</span>
              </div>
              <p class="pm-perk-desc">Dedicated Pomodoro session timer with an offline bell chime when finished.</p>
              <div class="pm-timer-display" id="pm-timer-readout">${fmtTimer(timerSec)}</div>
              <div class="pm-badges">
                ${[15, 25, 45, 60].map((min) => `<button class="pm-badge-btn${timerPreset === min ? " is-active" : ""}" type="button" data-tpreset="${min}" ${hasPlus ? "" : "disabled"}>${min}m</button>`).join("")}
              </div>
              <div class="pm-row">
                <button class="btn btn-accent" type="button" id="pm-timer-toggle" ${hasPlus ? "" : "disabled"}>${timerId ? "Pause" : "Start"}</button>
                <button class="btn" type="button" id="pm-timer-reset" ${hasPlus ? "" : "disabled"}>Reset</button>
              </div>
            </article>

            <!-- 7. Reading Bingo -->
            <article class="pm-perk-card${hasPlus ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Reading Bingo (${bingoDone.size}/9)</h3>
                <span class="pm-tier-pill" data-tier="plus">Plus &amp; Premium</span>
              </div>
              <p class="pm-perk-desc">Click any square to mark a reading goal complete and track your progress.</p>
              <div class="pm-bingo-grid">
                ${BINGO_PROMPTS.map((label, idx) => `
                  <button class="pm-bingo-cell${bingoDone.has(idx) ? " is-done" : ""}" type="button" data-bingo="${idx}" ${hasPlus ? "" : "disabled"}>
                    <span>${bingoDone.has(idx) ? "✓ " : ""}${esc(label)}</span>
                  </button>
                `).join("")}
              </div>
              <button class="btn" type="button" id="pm-bingo-reset" style="align-self:flex-start" ${hasPlus && bingoDone.size ? "" : "disabled"}>Reset board</button>
            </article>

            <!-- 8. Next-Read Roulette -->
            <article class="pm-perk-card${hasPlus ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Next-Read Roulette</h3>
                <span class="pm-tier-pill" data-tier="plus">Plus &amp; Premium</span>
              </div>
              <p class="pm-perk-desc">Can't decide? Spin a random pick from your own shelf filtered by format.</p>
              <div class="pm-badges">
                ${[["any", "Any"], ["manga", "Manga"], ["book", "Books"], ["audiobook", "Audio"]].map(([k, lbl]) => `
                  <button class="pm-badge-btn${rouletteType === k ? " is-active" : ""}" type="button" data-rtype="${k}" ${hasPlus ? "" : "disabled"}>${lbl}</button>
                `).join("")}
              </div>
              <div class="pm-row">
                <button class="btn btn-accent" type="button" id="pm-roulette-spin" ${hasPlus ? "" : "disabled"}>Spin shelf</button>
              </div>
              <div class="pm-roulette-result">
                ${roulettePick
                  ? `<strong>${esc(roulettePick.title)}</strong><small class="muted">${esc(roulettePick.type || "item")}${roulettePick.author ? ` · ${esc(roulettePick.author)}` : ""}</small><a class="btn" href="#item/${esc(roulettePick.id)}" style="margin-top:6px;align-self:flex-start">Open item</a>`
                  : `<span class="muted" style="font-size:12.5px">${hasPlus ? "Press Spin shelf to pick something to read." : "Upgrade to Plus to spin your shelf."}</span>`}
              </div>
            </article>

            <!-- 9. Reading Pacing & Library Insights -->
            <article class="pm-perk-card${hasPlus ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Pacing &amp; Shelf Insights</h3>
                <span class="pm-tier-pill" data-tier="plus">Plus &amp; Premium</span>
              </div>
              <p class="pm-perk-desc">Live metrics calculated from your library and progress.</p>
              <div class="pm-stats-row">
                <div class="pm-stat"><strong>${hasPlus ? `${info.completionPct}%` : "—"}</strong><small>Completed</small></div>
                <div class="pm-stat"><strong>${hasPlus ? info.avgRating : "—"}</strong><small>Avg rating</small></div>
                <div class="pm-stat"><strong>${hasPlus ? (info.estDays ? `~${info.estDays}d` : "Done!") : "—"}</strong><small>Queue ETA</small></div>
              </div>
              ${hasPlus && info.total ? `
                <div class="pm-bar-wrap">
                  <div class="pm-bar" title="Manga ${info.manga} · Books ${info.books} · Audio ${info.audio}">
                    <i style="width:${(info.manga / info.total) * 100}%;background:var(--accent)"></i>
                    <i style="width:${(info.books / info.total) * 100}%;background:#5de4c7"></i>
                    <i style="width:${(info.audio / info.total) * 100}%;background:#a78bfa"></i>
                  </div>
                  <small class="muted mono">Manga ${info.manga} · Books ${info.books} · Audio ${info.audio}</small>
                </div>
                ${info.topAuthors.length ? `<small class="muted">Top authors: ${info.topAuthors.map(([a, c]) => `${esc(a)} (${c})`).join(", ")}</small>` : ""}
              ` : `<p class="muted" style="margin:0;font-size:12.5px">${hasPlus ? "Add items to your shelf to see live pacing insights." : "Upgrade to Plus to unlock live pacing & insights."}</p>`}
            </article>

            <!-- 10. Collectible Member Card Studio -->
            <article class="pm-perk-card pm-span-2${hasPremium ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Collectible Member Card Studio</h3>
                <span class="pm-tier-pill" data-tier="premium">Premium</span>
              </div>
              <p class="pm-perk-desc">Choose from 4 foil styles and download a crisp PNG member card rendered live with your stats.</p>
              <div class="pm-badges">
                ${Object.entries(CARD_STYLES).map(([id, st]) => `
                  <button class="pm-badge-btn${(m.cardStyle || "obsidian") === id ? " is-active" : ""}" type="button" data-card-style="${id}" ${hasPremium ? "" : "disabled"}>${esc(st.name)}</button>
                `).join("")}
              </div>
              <canvas id="pm-card-canvas" class="pm-card-canvas" width="760" height="440"></canvas>
              <div class="pm-row">
                <button class="btn btn-accent" type="button" id="pm-card-dl" ${hasPremium ? "" : "disabled"}>Download PNG Card</button>
              </div>
            </article>

            <!-- 11. Quote Poster Maker -->
            <article class="pm-perk-card pm-span-2${hasPremium ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Quote Poster Maker</h3>
                <span class="pm-tier-pill" data-tier="premium">Premium</span>
              </div>
              <p class="pm-perk-desc">Turn any book quote into a shareable PNG poster in 4 curated styles.</p>
              <div class="pm-row">
                <input class="field" id="pm-quote-text" value="${esc(quoteText)}" placeholder="Enter a quote..." ${hasPremium ? "" : "disabled"} style="flex:2;min-width:200px">
                <input class="field" id="pm-quote-src" value="${esc(quoteSource)}" placeholder="Author / Title" ${hasPremium ? "" : "disabled"} style="flex:1;min-width:140px">
              </div>
              <div class="pm-badges">
                ${Object.entries(QUOTE_STYLES).map(([id, st]) => `
                  <button class="pm-badge-btn${quoteStyle === id ? " is-active" : ""}" type="button" data-quote-style="${id}" ${hasPremium ? "" : "disabled"}>${esc(st.name)}</button>
                `).join("")}
              </div>
              <canvas id="pm-quote-canvas" class="pm-card-canvas" width="680" height="420"></canvas>
              <div class="pm-row">
                <button class="btn btn-accent" type="button" id="pm-quote-dl" ${hasPremium ? "" : "disabled"}>Download Quote PNG</button>
              </div>
            </article>

            <!-- 12. Series Completion Tracker -->
            <article class="pm-perk-card${hasPremium ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Series Completion Tracker</h3>
                <span class="pm-tier-pill" data-tier="premium">Premium</span>
              </div>
              <p class="pm-perk-desc">Automatic progress bars for every series currently on your shelf.</p>
              <div class="pm-series-list">
                ${hasPremium && info.seriesList.length
                  ? info.seriesList.map((s) => {
                      const pct = Math.round((s.done / s.total) * 100);
                      return `
                        <div class="pm-series-row">
                          <div class="pm-perk-top"><strong>${esc(s.name)}</strong><small class="mono muted">${s.done}/${s.total} (${pct}%)</small></div>
                          <div class="pm-bar"><i style="width:${pct}%;background:var(--accent)"></i></div>
                        </div>`;
                    }).join("")
                  : `<p class="muted" style="margin:0;font-size:12.5px">${hasPremium ? "Assign a series name to your items to track completion here." : "Upgrade to Premium to track series completion."}</p>`}
              </div>
            </article>

            <!-- 13. Auto-Saved Reading Scratchpad -->
            <article class="pm-perk-card${hasPremium ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Reading Scratchpad</h3>
                <span class="pm-tier-pill" data-tier="premium">Premium</span>
              </div>
              <p class="pm-perk-desc">Auto-saved private notebook for reading lists, theories, and chapter thoughts.</p>
              <textarea class="field pm-scratch" id="pm-scratch" rows="6" placeholder="Jot down book thoughts, theories, or your next haul..." ${hasPremium ? "" : "disabled"}>${esc(scratchVal)}</textarea>
              <div class="pm-row" style="justify-content:space-between">
                <small class="muted mono" id="pm-scratch-meta">${scratchWords} words · auto-saved</small>
                <button class="btn" type="button" id="pm-scratch-dl" ${hasPremium ? "" : "disabled"}>Export .txt</button>
              </div>
            </article>

            <!-- 14. Weekly Reading Digest -->
            <article class="pm-perk-card${hasPremium ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Weekly Reading Digest</h3>
                <span class="pm-tier-pill" data-tier="premium">Premium</span>
              </div>
              <p class="pm-perk-desc">Generate a shareable Markdown summary from your current library and progress.</p>
              <div class="pm-row">
                <button class="btn btn-accent" type="button" id="pm-digest-gen" ${hasPremium ? "" : "disabled"}>Generate</button>
                <button class="btn" type="button" id="pm-digest-copy" ${hasPremium && lastDigest ? "" : "disabled"}>Copy</button>
                <button class="btn" type="button" id="pm-digest-dl" ${hasPremium && lastDigest ? "" : "disabled"}>.md</button>
              </div>
              <pre class="pm-digest-box">${esc(lastDigest || (hasPremium ? "Click Generate to summarize your shelf." : "Upgrade to Premium to generate weekly reading digests."))}</pre>
            </article>

            <!-- 15. Library CSV & JSON Exporter -->
            <article class="pm-perk-card${hasPremium ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Library CSV &amp; JSON Export</h3>
                <span class="pm-tier-pill" data-tier="premium">Premium</span>
              </div>
              <p class="pm-perk-desc">Export every title, author, series, status, rating, tag, and reading percentage.</p>
              <div class="pm-row">
                <button class="btn btn-accent" type="button" id="pm-export-csv" ${hasPremium ? "" : "disabled"}>Export CSV (${info.total})</button>
                <button class="btn" type="button" id="pm-export-json" ${hasPremium ? "" : "disabled"}>Export JSON</button>
              </div>
            </article>

            <!-- 16. Local Snapshot Vault -->
            <article class="pm-perk-card pm-span-2${hasPremium ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Local Snapshot Vault (with Restore)</h3>
                <span class="pm-tier-pill" data-tier="premium">Premium</span>
              </div>
              <p class="pm-perk-desc">Save up to 20 named checkpoints of your settings, membership cosmetics, and shelf metadata — restore or download anytime.</p>
              <div class="pm-row">
                <input class="field" id="pm-snap-label" placeholder="Snapshot label (e.g. Before autumn cleanup)" ${hasPremium ? "" : "disabled"} style="flex:1;min-width:180px">
                <button class="btn btn-accent" type="button" id="pm-snap-save" ${hasPremium ? "" : "disabled"}>Save snapshot</button>
              </div>
              <div class="pm-snap-list">
                ${snaps.length
                  ? snaps.map((s) => `
                    <div class="pm-snap-row">
                      <div>
                        <strong>${esc(s.label)}</strong>
                        <small>${new Date(s.createdAt).toLocaleString()} · ${s.itemCount} titles</small>
                      </div>
                      <div class="pm-row">
                        <button class="btn" type="button" data-snap-restore="${esc(s.id)}" ${hasPremium ? "" : "disabled"}>Restore</button>
                        <button class="btn" type="button" data-snap-dl="${esc(s.id)}" ${hasPremium ? "" : "disabled"}>JSON</button>
                        <button class="btn" type="button" data-snap-del="${esc(s.id)}" ${hasPremium ? "" : "disabled"}>Delete</button>
                      </div>
                    </div>`).join("")
                  : `<p class="muted" style="margin:0;font-size:12.5px">No snapshots saved yet.</p>`}
              </div>
            </article>

            <!-- 17. Layout Radius & Width Tuner -->
            <article class="pm-perk-card${hasPlus ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Layout Corner &amp; Width Tuner</h3>
                <span class="pm-tier-pill" data-tier="plus">Plus &amp; Premium</span>
              </div>
              <p class="pm-perk-desc">Dial in sharp editorial edges or soft rounded cards, plus page width across Kitsune.</p>
              <label class="pm-check-row" style="justify-content:space-between">
                <span>Corner radius (${m.radiusPx ?? 8}px)</span>
                <input type="range" id="pm-radius" min="0" max="20" value="${m.radiusPx ?? 8}" ${hasPlus ? "" : "disabled"} style="width:140px">
              </label>
              <label class="pm-check-row" style="justify-content:space-between">
                <span>Content width (${m.maxWidthPx ?? 1320}px)</span>
                <input type="range" id="pm-maxw" min="960" max="1600" step="20" value="${m.maxWidthPx ?? 1320}" ${hasPlus ? "" : "disabled"} style="width:140px">
              </label>
              ${(m.radiusPx !== 8 || m.maxWidthPx !== 1320) ? `<button class="btn" type="button" id="pm-layout-reset" style="align-self:flex-start" ${hasPlus ? "" : "disabled"}>Reset layout</button>` : ""}
            </article>

            <!-- 18. Annual Reading Goal & Pace -->
            <article class="pm-perk-card${hasPlus ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Annual Reading Goal</h3>
                <span class="pm-tier-pill" data-tier="plus">Plus &amp; Premium</span>
              </div>
              <p class="pm-perk-desc">Track your yearly target against finished titles on your shelf.</p>
              <div class="pm-row">
                <label class="pm-check-row" style="flex:1">Target
                  <input class="field" id="pm-goal-num" type="number" min="1" max="500" value="${goal}" ${hasPlus ? "" : "disabled"} style="width:90px">
                </label>
                <button class="btn" type="button" id="pm-goal-save" ${hasPlus ? "" : "disabled"}>Set goal</button>
              </div>
              ${hasPlus ? `
                <div class="pm-bar-wrap">
                  <div class="pm-bar"><i style="width:${goalPct}%;background:var(--accent)"></i></div>
                  <small class="muted mono">${info.finished} / ${goal} finished (${goalPct}%) · ${paceDiff >= 0 ? `${paceDiff} ahead of pace` : `${Math.abs(paceDiff)} behind pace`}</small>
                </div>` : `<small class="muted">Upgrade to Plus to track your yearly goal pace.</small>`}
            </article>

            <!-- 19. Reading Speed (WPM) Test -->
            <article class="pm-perk-card${hasPlus ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Reading Speed (WPM) Test</h3>
                <span class="pm-tier-pill" data-tier="plus">Plus &amp; Premium</span>
              </div>
              <p class="pm-perk-desc">Measure your true reading speed with a cozy ${WPM_WORD_COUNT}-word passage and get book-length ETAs.</p>
              ${wpmStart ? `<blockquote class="pm-wpm-text">${esc(WPM_PASSAGE)}</blockquote>` : `<p class="muted" style="margin:0;font-size:12.5px">${m.wpm ? `Last result: <strong>${m.wpm} WPM</strong> (~${Math.max(1, Math.round((250 * 250) / m.wpm / 60))}h for a 250-page book, ~${Math.max(1, Math.round((500 * 250) / m.wpm / 60))}h for 500p).` : "Press Start to reveal a short passage and time yourself."}</p>`}
              <div class="pm-row">
                ${wpmStart
                  ? `<button class="btn btn-accent" type="button" id="pm-wpm-stop" ${hasPlus ? "" : "disabled"}>Done reading</button>`
                  : `<button class="btn btn-accent" type="button" id="pm-wpm-start" ${hasPlus ? "" : "disabled"}>${m.wpm ? "Retake test" : "Start test"}</button>`}
              </div>
            </article>

            <!-- 20. Quote Collector Vault -->
            <article class="pm-perk-card${hasPlus ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Quote Collector (${savedQuotes.length})</h3>
                <span class="pm-tier-pill" data-tier="plus">Plus &amp; Premium</span>
              </div>
              <p class="pm-perk-desc">Save favorite lines and send any of them straight to the Quote Poster Maker.</p>
              <div class="pm-row">
                <input class="field" id="pm-qc-text" placeholder="Favorite quote..." ${hasPlus ? "" : "disabled"} style="flex:2;min-width:140px">
                <input class="field" id="pm-qc-src" placeholder="Source" ${hasPlus ? "" : "disabled"} style="flex:1;min-width:100px">
                <button class="btn btn-accent" type="button" id="pm-qc-add" ${hasPlus ? "" : "disabled"}>Save</button>
              </div>
              <div class="pm-snap-list">
                ${savedQuotes.length
                  ? savedQuotes.map((q, idx) => `
                    <div class="pm-snap-row">
                      <div style="min-width:0">
                        <strong style="display:block;font-style:italic">“${esc(q.text.slice(0, 72))}${q.text.length > 72 ? "…" : ""}”</strong>
                        <small>${esc(q.source || "Unknown")}</small>
                      </div>
                      <div class="pm-row" style="flex:none">
                        <button class="btn" type="button" data-qc-poster="${idx}" ${hasPlus ? "" : "disabled"}>Poster</button>
                        <button class="btn" type="button" data-qc-del="${idx}" ${hasPlus ? "" : "disabled"}>×</button>
                      </div>
                    </div>`).join("")
                  : `<p class="muted" style="margin:0;font-size:12.5px">No saved quotes yet.</p>`}
              </div>
            </article>

            <!-- 21. 14-Day Reading Check-In Streak Heatmap -->
            <article class="pm-perk-card${hasPremium ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Daily Check-In Streak (${streak.cur}d)</h3>
                <span class="pm-tier-pill" data-tier="premium">Premium</span>
              </div>
              <p class="pm-perk-desc">Log your reading days and visualize your last 14 days at a glance.</p>
              <div class="pm-heatmap">
                ${streak.days.map((d) => `<span class="pm-heat-cell${d.done ? " is-done" : ""}" title="${esc(d.key)}">${esc(d.label)}</span>`).join("")}
              </div>
              <div class="pm-row" style="justify-content:space-between">
                <button class="btn btn-accent" type="button" id="pm-checkin-btn" ${hasPremium ? "" : "disabled"}>${checkedToday ? "Checked in today ✓" : "Check in today"}</button>
                <small class="muted mono">${streak.total} total days</small>
              </div>
            </article>

            <!-- 22. Tag Cloud & Shelf Explorer -->
            <article class="pm-perk-card${hasPremium ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Tag Cloud Explorer</h3>
                <span class="pm-tier-pill" data-tier="premium">Premium</span>
              </div>
              <p class="pm-perk-desc">Click any tag from your library to preview matching titles.</p>
              <div class="pm-badges">
                ${hasPremium && topTags.length
                  ? topTags.map(([tg, cnt]) => `<button class="pm-badge-btn${activeTag === tg ? " is-active" : ""}" type="button" data-tag-pick="${esc(tg)}">${esc(tg)} <small class="muted">(${cnt})</small></button>`).join("")
                  : `<span class="muted" style="font-size:12.5px">${hasPremium ? "Add tags to items in your library to explore them here." : "Upgrade to Premium to unlock Tag Cloud Explorer."}</span>`}
              </div>
              ${tagMatches.length ? `<div class="pm-snap-list">${tagMatches.map((it) => `<a class="pm-snap-row" href="#item/${esc(it.id)}" style="text-decoration:none;color:inherit"><strong>${esc(it.title)}</strong><small>${esc(it.type || "item")}</small></a>`).join("")}</div>` : ""}
            </article>

            <!-- 23. Year-in-Review Wrapped Card Generator -->
            <article class="pm-perk-card pm-span-2${hasPremium ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Year-in-Review Wrapped Card</h3>
                <span class="pm-tier-pill" data-tier="premium">Premium</span>
              </div>
              <p class="pm-perk-desc">Generate a shareable PNG summary card of your ${new Date().getFullYear()} reading stats, top author, and format split.</p>
              <canvas id="pm-wrapped-canvas" class="pm-card-canvas" width="720" height="460"></canvas>
              <div class="pm-row">
                <button class="btn btn-accent" type="button" id="pm-wrapped-dl" ${hasPremium ? "" : "disabled"}>Download Wrapped PNG</button>
                <button class="btn" type="button" id="pm-wrapped-copy" ${hasPremium ? "" : "disabled"}>Copy summary text</button>
              </div>
            </article>

            <!-- 24. Mood Ritual Picker -->
            <article class="pm-perk-card${hasPlus ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Mood Ritual Picker</h3>
                <span class="pm-tier-pill" data-tier="plus">Plus &amp; Premium</span>
              </div>
              <p class="pm-perk-desc">Pick your vibe to instantly pair a matching theme, offline soundscape, and focus timer length.</p>
              <div class="pm-badges">
                ${MOOD_RITUALS.map((r) => `<button class="pm-badge-btn" type="button" data-ritual="${r.id}" ${hasPlus ? "" : "disabled"}>${esc(r.label)}</button>`).join("")}
              </div>
              <p class="muted" style="margin:0;font-size:12px">Clicking a mood activates its theme (when unlocked by your tier), starts its ambient sound, and sets your timer.</p>
            </article>

            <!-- 25. TBR / Wishlist Queue -->
            <article class="pm-perk-card${hasPlus ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>TBR Wishlist (${wishlist.length})</h3>
                <span class="pm-tier-pill" data-tier="plus">Plus &amp; Premium</span>
              </div>
              <p class="pm-perk-desc">Keep a lightweight queue of manga and books you want to pick up next.</p>
              <div class="pm-row">
                <input class="field" id="pm-wl-title" placeholder="Title to read next..." ${hasPlus ? "" : "disabled"} style="flex:2;min-width:140px">
                <select class="field" id="pm-wl-prio" ${hasPlus ? "" : "disabled"} style="width:92px">
                  <option value="High">High</option>
                  <option value="Med" selected>Med</option>
                  <option value="Low">Low</option>
                </select>
                <button class="btn btn-accent" type="button" id="pm-wl-add" ${hasPlus ? "" : "disabled"}>Add</button>
              </div>
              <div class="pm-snap-list">
                ${wishlist.length
                  ? wishlist.map((item, idx) => `
                    <div class="pm-snap-row">
                      <label style="display:flex;align-items:center;gap:8px;min-width:0;cursor:pointer">
                        <input type="checkbox" data-wl-toggle="${idx}" ${item.done ? "checked" : ""} ${hasPlus ? "" : "disabled"}>
                        <span style="${item.done ? "text-decoration:line-through;opacity:.6" : ""}"><strong>${esc(item.title)}</strong> <small class="muted mono">${esc(item.prio || "Med")}</small></span>
                      </label>
                      <button class="btn" type="button" data-wl-del="${idx}" ${hasPlus ? "" : "disabled"}>×</button>
                    </div>`).join("")
                  : `<p class="muted" style="margin:0;font-size:12.5px">Your wishlist is empty.</p>`}
              </div>
            </article>

            <!-- 26. Milestones & Trophy Case -->
            <article class="pm-perk-card pm-span-2${hasPremium ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Trophy Case (${hasPremium ? `${unlockedTrophies}/${trophies.length}` : "Locked"})</h3>
                <span class="pm-tier-pill" data-tier="premium">Premium</span>
              </div>
              <p class="pm-perk-desc">Unlock collector trophies automatically from your shelf, streaks, quotes, bingo board, and reading speed.</p>
              <div class="pm-trophy-grid">
                ${trophies.map((tr) => `
                  <div class="pm-trophy${hasPremium && tr.unlocked ? " is-unlocked" : ""}">
                    <span class="pm-trophy-icon">${tr.icon}</span>
                    <strong>${esc(tr.title)}</strong>
                    <small>${esc(tr.desc)}</small>
                  </div>`).join("")}
              </div>
            </article>

            <!-- 27. Reading Journal Log -->
            <article class="pm-perk-card pm-span-2${hasPremium ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>Reading Journal (${journal.length})</h3>
                <span class="pm-tier-pill" data-tier="premium">Premium</span>
              </div>
              <p class="pm-perk-desc">Capture dated reading notes and reactions, and export your journal anytime as Markdown.</p>
              <div class="pm-row">
                <input class="field" id="pm-jr-title" placeholder="Book / manga title" ${hasPremium ? "" : "disabled"} style="flex:1;min-width:150px">
                <input class="field" id="pm-jr-note" placeholder="Today's thought or reaction..." ${hasPremium ? "" : "disabled"} style="flex:2;min-width:200px">
                <button class="btn btn-accent" type="button" id="pm-jr-add" ${hasPremium ? "" : "disabled"}>Log</button>
                <button class="btn" type="button" id="pm-jr-dl" ${hasPremium && journal.length ? "" : "disabled"}>Export .md</button>
              </div>
              <div class="pm-snap-list">
                ${journal.length
                  ? journal.map((en, idx) => `
                    <div class="pm-snap-row">
                      <div style="min-width:0">
                        <strong>${esc(en.title)}</strong> <small class="muted mono">${esc(en.date)}</small>
                        <small style="display:block;color:var(--ink-2)">${esc(en.note)}</small>
                      </div>
                      <button class="btn" type="button" data-jr-del="${idx}" ${hasPremium ? "" : "disabled"}>×</button>
                    </div>`).join("")
                  : `<p class="muted" style="margin:0;font-size:12.5px">No journal entries yet.</p>`}
              </div>
            </article>

            <!-- 28. AI Reading Prompt Library -->
            <article class="pm-perk-card pm-span-2${hasPremium ? "" : " is-locked"}">
              <div class="pm-perk-top">
                <h3>AI Reading Prompt Library (${AI_PROMPT_PACK.length} templates)</h3>
                <span class="pm-tier-pill" data-tier="premium">Premium</span>
              </div>
              <p class="pm-perk-desc">One-click copyable power prompts for Kitsune AI Helper or any assistant.</p>
              <div class="pm-prompt-grid">
                ${AI_PROMPT_PACK.map((item, idx) => `
                  <div class="pm-prompt-item">
                    <div class="pm-perk-top">
                      <strong>${esc(item.title)}</strong>
                      <span class="muted mono" style="font-size:10.5px">${esc(item.cat)}</span>
                    </div>
                    <p>${esc(item.prompt)}</p>
                    <button class="btn" type="button" data-prompt-copy="${idx}" ${hasPremium ? "" : "disabled"}>Copy prompt</button>
                  </div>`).join("")}
              </div>
            </article>

            <!-- 29. Global Shared Books (Premium Upload & Community Shelf) -->
            <article class="pm-perk-card pm-span-2" id="pm-shared-books">
              <div class="pm-perk-top">
                <h3>Global Shared Books (${sharedBooks.length})</h3>
                <span class="pm-tier-pill" data-tier="premium">${sharedPersistent ? (sharedBackend === "supabase" || sharedBackend === "upstash" ? `Global Cloud · ${esc(sharedBackend)}` : "Global Server · Persistent") : "Preview Storage"}</span>
              </div>
              <p class="pm-perk-desc">
                Upload and share books you own or public-domain titles globally across Kitsune. Anyone on the web can browse, copy direct share links, and add books to their library — <strong>Premium</strong> members can publish new ones.
                ${!sharedPersistent ? `<span class="muted mono"> (Add Supabase or Upstash KV env vars on Vercel for persistent cross-region cloud storage.)</span>` : ""}
              </p>

              <form class="pm-upload-form${hasPremium ? "" : " is-locked"}" id="pm-sb-form">
                <label class="pm-upload-drop${sharedFile ? " has-file" : ""}" id="pm-sb-drop">
                  <input type="file" id="pm-sb-file" accept=".epub,.pdf,.txt,.md,.cbz,.zip" ${hasPremium ? "" : "disabled"}>
                  <strong>${sharedFile ? esc(sharedFile.name) : "Drop a book file or click to choose"}</strong>
                  <small class="muted">${sharedFile ? `${fmtBytes(sharedFile.size)} selected — click to replace` : "EPUB · PDF · TXT · MD · CBZ · ZIP (up to 12 MB) — or paste text below"}</small>
                </label>
                <div class="pm-upload-fields">
                  <input class="field" id="pm-sb-title" placeholder="Book title *" maxlength="140" ${hasPremium ? "" : "disabled"}>
                  <input class="field" id="pm-sb-author" placeholder="Author" maxlength="100" ${hasPremium ? "" : "disabled"}>
                  <input class="field" id="pm-sb-tags" placeholder="Tags (comma-separated, e.g. sci-fi, classic)" ${hasPremium ? "" : "disabled"}>
                </div>
                <textarea class="field" id="pm-sb-desc" rows="2" placeholder="Short description or blurb (optional)" maxlength="1200" ${hasPremium ? "" : "disabled"}></textarea>
                <textarea class="field pm-scratch" id="pm-sb-text" rows="3" placeholder="Or paste TXT / Markdown book content directly if not uploading a file…" ${hasPremium ? "" : "disabled"}></textarea>
                <label class="pm-check-row">
                  <input type="checkbox" id="pm-sb-rights" ${hasPremium ? "" : "disabled"}>
                  <span>I own the rights to this work or it is in the public domain, and I allow Kitsune readers to read it.</span>
                </label>
                <div class="pm-row" style="justify-content:space-between">
                  <small class="muted" id="pm-sb-status">${hasPremium ? "Ready to publish site-wide." : "Upgrade to Premium to publish books site-wide."}</small>
                  <button class="btn btn-accent" type="submit" id="pm-sb-submit" ${hasPremium && !sharedBusy ? "" : "disabled"}>${sharedBusy ? "Publishing…" : "Publish book site-wide"}</button>
                </div>
              </form>

              <div class="pm-row" style="margin-top:6px">
                <input class="field" id="pm-sb-search" value="${esc(sharedQuery)}" placeholder="Search shared books…" style="flex:2;min-width:180px">
                <select class="field" id="pm-sb-fmt" style="width:120px" aria-label="Filter by format">
                  <option value="" ${sharedFormat === "" ? "selected" : ""}>All formats</option>
                  <option value="epub" ${sharedFormat === "epub" ? "selected" : ""}>EPUB</option>
                  <option value="pdf" ${sharedFormat === "pdf" ? "selected" : ""}>PDF</option>
                  <option value="txt" ${sharedFormat === "txt" ? "selected" : ""}>TXT</option>
                  <option value="md" ${sharedFormat === "md" ? "selected" : ""}>MD</option>
                  <option value="cbz" ${sharedFormat === "cbz" ? "selected" : ""}>CBZ</option>
                </select>
                <button class="btn" type="button" id="pm-sb-refresh">Refresh</button>
              </div>

              <div class="pm-shared-list">
                ${sharedBooks.length
                  ? sharedBooks.map((b) => {
                      const canRemove = hasPremium && (!b.sharedById || b.sharedById === profile.id);
                    return `
                        <div class="pm-shared-card${focusBookId && b.id === focusBookId ? " is-focused" : ""}" data-sb-card="${esc(b.id)}">
                          <div class="pm-perk-top">
                            <div style="min-width:0">
                              <strong>${esc(b.title)}</strong>
                              <small class="muted" style="display:block">${esc(b.author || "Unknown author")} · shared by ${esc(b.sharedBy || "Premium Member")}</small>
                            </div>
                            <span class="pm-tier-pill" data-tier="premium">${esc(String(b.format || "book").toUpperCase())}</span>
                          </div>
                          ${b.description ? `<p class="pm-perk-desc">${esc(b.description.slice(0, 180))}${b.description.length > 180 ? "…" : ""}</p>` : ""}
                          <div class="pm-row" style="justify-content:space-between;margin-top:auto">
                            <small class="muted mono">${fmtBytes(b.size || 0)} · ${b.downloads || 0} read${(b.downloads || 0) === 1 ? "" : "s"}</small>
                            <div class="pm-row">
                              <button class="btn" type="button" data-sb-copy="${esc(b.id)}" title="Copy share link">Link</button>
                              <button class="btn btn-accent" type="button" data-sb-get="${esc(b.id)}">Add &amp; Read</button>
                              ${canRemove ? `<button class="btn" type="button" data-sb-del="${esc(b.id)}" title="Remove shared book">×</button>` : ""}
                            </div>
                          </div>
                        </div>`;
                    }).join("")
                  : `<p class="muted" style="margin:0;font-size:13px">${sharedQuery || sharedFormat ? "No shared books match your filter." : "No books have been shared yet. Premium members can publish the first one above!"}</p>`}
              </div>
            </article>
          </div>
        </section>

        <details class="pm-stripe-details">
          <summary>Stripe Checkout &amp; billing hook (developer setup)</summary>
          <p class="muted" style="margin:8px 0 0;font-size:13px">Leave these blank for instant local/demo activation. To enable live Stripe billing, paste your Stripe Payment Links or a POST checkout endpoint that returns <code>{ "url": "https://checkout.stripe.com/..." }</code>.</p>
          <form id="pm-stripe-form">
            <div class="pm-stripe-grid">
              <label>Checkout API endpoint
                <input class="field" name="checkoutEndpoint" value="${esc(cfg.checkoutEndpoint)}" placeholder="/api/billing/checkout">
              </label>
              <label>Plus Monthly Payment Link
                <input class="field" name="plusMonthlyUrl" value="${esc(cfg.plusMonthlyUrl)}" placeholder="https://buy.stripe.com/...">
              </label>
              <label>Plus Annual Payment Link
                <input class="field" name="plusAnnualUrl" value="${esc(cfg.plusAnnualUrl)}" placeholder="https://buy.stripe.com/...">
              </label>
              <label>Premium Monthly Payment Link
                <input class="field" name="premiumMonthlyUrl" value="${esc(cfg.premiumMonthlyUrl)}" placeholder="https://buy.stripe.com/...">
              </label>
              <label>Premium Annual Payment Link
                <input class="field" name="premiumAnnualUrl" value="${esc(cfg.premiumAnnualUrl)}" placeholder="https://buy.stripe.com/...">
              </label>
            </div>
            <div class="pm-row" style="margin-top:12px">
              <button class="btn btn-accent" type="submit">Save Stripe config</button>
              <button class="btn" type="button" id="pm-stripe-clear">Clear</button>
            </div>
          </form>
        </details>
      </div>
    `;

    // Canvases
    const cardCanvas = view.querySelector("#pm-card-canvas");
    if (cardCanvas) {
      drawMemberCard(cardCanvas, {
        profileName: profile.name,
        motto: m.customTitle || "",
        tierName: curPlan.name,
        glyph: getActiveFlairGlyph(m),
        total: info.total,
        finished: info.finished,
        since: m.since ? new Date(m.since).toLocaleDateString(undefined, { month: "short", year: "numeric" }) : "Preview",
        styleId: m.cardStyle || "obsidian",
      });
    }
    const quoteCanvas = view.querySelector("#pm-quote-canvas");
    if (quoteCanvas) {
      drawQuotePoster(quoteCanvas, { quote: quoteText, source: quoteSource, styleId: quoteStyle });
    }
    const wrappedCanvas = view.querySelector("#pm-wrapped-canvas");
    if (wrappedCanvas) {
      drawWrappedPoster(wrappedCanvas, {
        profileName: profile.name,
        year: new Date().getFullYear(),
        info,
        glyph: getActiveFlairGlyph(m),
      });
    }

    // Cycle & plans
    view.querySelectorAll("[data-cycle]").forEach((btn) => { btn.onclick = () => { viewCycle = btn.dataset.cycle; draw(); }; });
    view.querySelectorAll("[data-select-plan]").forEach((btn) => {
      btn.onclick = async () => {
        const target = btn.dataset.selectPlan;
        const plan = getPlan(target);
        if (target === "free") {
          const dlg = modal({
            title: "Switch to Free plan?",
            body: `<p style="margin:0">Your library, progress, and existing Kitsune tools stay untouched. Exclusive Plus/Premium themes and perks will be paused.</p>`,
            actions: `<button class="btn" type="button" data-close>Keep plan</button><button class="btn btn-accent" type="button" id="pm-confirm-cancel">Switch to Free</button>`,
          });
          dlg.root.querySelector("#pm-confirm-cancel").onclick = () => {
            stopAllAmbient(); stopTimer(); activeAmbient.clear();
            cancelMembership(); dlg.close(); refreshNav?.(); toast("Switched to Free plan."); draw();
          };
          return;
        }
        try {
          const res = await startCheckout(target, viewCycle);
          if (res.mode === "stripe-link" || res.mode === "stripe-session") toast(`Opened Stripe Checkout for ${plan.name}.`);
          else { toast(`${plan.name} (${viewCycle}) activated in local mode.`); refreshNav?.(); draw(); }
        } catch (err) { toast(`Could not start checkout: ${err.message}`); }
      };
    });
    view.querySelector("#pm-cancel")?.addEventListener("click", () => {
      const dlg = modal({
        title: "Manage subscription",
        body: `<p style="margin:0">You are currently on <strong>${esc(curPlan.name)}</strong> (${esc(m.cycle)}). Cancel anytime to return to Free — you won't lose any books or notes.</p>`,
        actions: `<button class="btn" type="button" data-close>Close</button><button class="btn" type="button" id="pm-do-cancel">Cancel membership</button>`,
      });
      dlg.root.querySelector("#pm-do-cancel").onclick = () => {
        stopAllAmbient(); stopTimer(); activeAmbient.clear();
        cancelMembership(); dlg.close(); refreshNav?.(); toast("Membership canceled. You're back on Free."); draw();
      };
    });

    // Themes
    view.querySelectorAll("[data-theme-id]").forEach((btn) => {
      btn.onclick = () => { saveMembership({ activeTheme: btn.dataset.themeId }); toast("Exclusive theme applied."); draw(); };
    });
    view.querySelector("#pm-theme-reset")?.addEventListener("click", () => { saveMembership({ activeTheme: "" }); toast("Reset to default theme."); draw(); });

    // Accent & night comfort filter
    view.querySelector("#pm-accent-pick")?.addEventListener("input", (e) => saveMembership({ customAccent: e.target.value }));
    view.querySelector("#pm-accent-reset")?.addEventListener("click", () => { saveMembership({ customAccent: "" }); toast("Accent reset."); draw(); });
    view.querySelector("#pm-warmth")?.addEventListener("input", (e) => saveMembership({ comfortWarmth: Number(e.target.value) }));
    view.querySelector("#pm-dim")?.addEventListener("input", (e) => saveMembership({ comfortDim: Number(e.target.value) }));
    view.querySelector("#pm-comfort-reset")?.addEventListener("click", () => { saveMembership({ comfortWarmth: 0, comfortDim: 0 }); toast("Filter cleared."); draw(); });

    // Flair, motto, halo & shimmer
    view.querySelectorAll("[data-flair-id]").forEach((btn) => { btn.onclick = () => { saveMembership({ flairBadge: btn.dataset.flairId }); refreshNav?.(); draw(); }; });
    view.querySelector("#pm-motto-save")?.addEventListener("click", () => {
      const val = String(view.querySelector("#pm-motto")?.value || "").trim().slice(0, 28);
      saveMembership({ customTitle: val }); refreshNav?.(); toast(val ? "Personal motto saved." : "Motto cleared."); draw();
    });
    view.querySelector("#pm-glow")?.addEventListener("change", (e) => saveMembership({ glowAvatar: !!e.target.checked }));
    view.querySelector("#pm-shimmer")?.addEventListener("change", (e) => { saveMembership({ shimmer: !!e.target.checked }); draw(); });

    // Typography
    view.querySelectorAll("[data-typo-id]").forEach((btn) => { btn.onclick = () => { saveMembership({ typoPreset: btn.dataset.typoId }); toast("Typography preset applied."); draw(); }; });

    // Ambient soundscapes
    view.querySelectorAll("[data-ambient]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.ambient;
        if (activeAmbient.has(id)) { activeAmbient.delete(id); toggleAmbient(id, false); }
        else { activeAmbient.add(id); toggleAmbient(id, true, ambientVol); }
        draw();
      };
    });
    view.querySelector("#pm-ambient-vol")?.addEventListener("input", (e) => { ambientVol = Number(e.target.value); setAmbientVolume(ambientVol); });
    view.querySelector("#pm-ambient-stop")?.addEventListener("click", () => { stopAllAmbient(); activeAmbient.clear(); draw(); });

    // Focus timer
    view.querySelectorAll("[data-tpreset]").forEach((btn) => {
      btn.onclick = () => { stopTimer(); timerPreset = Number(btn.dataset.tpreset); timerSec = timerPreset * 60; draw(); };
    });
    view.querySelector("#pm-timer-toggle")?.addEventListener("click", () => {
      if (timerId) { stopTimer(); draw(); return; }
      timerId = setInterval(() => {
        timerSec = Math.max(0, timerSec - 1);
        const readout = view.querySelector("#pm-timer-readout");
        if (readout) readout.textContent = fmtTimer(timerSec);
        if (timerSec === 0) {
          stopTimer();
          playBellChime();
          toast("Focus reading session complete!");
          draw();
        }
      }, 1000);
      draw();
    });
    view.querySelector("#pm-timer-reset")?.addEventListener("click", () => { stopTimer(); timerSec = timerPreset * 60; draw(); });

    // Bingo
    view.querySelectorAll("[data-bingo]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.bingo);
        const next = new Set(Array.isArray(getMembership().bingoDone) ? getMembership().bingoDone : []);
        if (next.has(idx)) next.delete(idx); else next.add(idx);
        saveMembership({ bingoDone: [...next] });
        if (next.size === 9) { playBellChime(); toast("BINGO! All 9 reading goals complete!"); }
        draw();
      };
    });
    view.querySelector("#pm-bingo-reset")?.addEventListener("click", () => { saveMembership({ bingoDone: [] }); draw(); });

    // Roulette
    view.querySelectorAll("[data-rtype]").forEach((btn) => { btn.onclick = () => { rouletteType = btn.dataset.rtype; draw(); }; });
    view.querySelector("#pm-roulette-spin")?.addEventListener("click", () => {
      const pool = info.items.filter((i) => rouletteType === "any" || i.type === rouletteType);
      if (!pool.length) { toast("No matching titles on your shelf yet."); return; }
      roulettePick = pool[Math.floor(Math.random() * pool.length)];
      draw();
    });

    // Member card studio
    view.querySelectorAll("[data-card-style]").forEach((btn) => { btn.onclick = () => { saveMembership({ cardStyle: btn.dataset.cardStyle }); draw(); }; });
    view.querySelector("#pm-card-dl")?.addEventListener("click", () => {
      if (!cardCanvas) return;
      const a = document.createElement("a");
      a.href = cardCanvas.toDataURL("image/png");
      a.download = `kitsune-member-card-${m.tier}.png`;
      a.click();
      toast("Member card PNG downloaded.");
    });

    // Quote poster maker
    const rerenderQuote = () => { if (quoteCanvas) drawQuotePoster(quoteCanvas, { quote: quoteText, source: quoteSource, styleId: quoteStyle }); };
    view.querySelector("#pm-quote-text")?.addEventListener("input", (e) => { quoteText = e.target.value; rerenderQuote(); });
    view.querySelector("#pm-quote-src")?.addEventListener("input", (e) => { quoteSource = e.target.value; rerenderQuote(); });
    view.querySelectorAll("[data-quote-style]").forEach((btn) => { btn.onclick = () => { quoteStyle = btn.dataset.quoteStyle; draw(); }; });
    view.querySelector("#pm-quote-dl")?.addEventListener("click", () => {
      if (!quoteCanvas) return;
      const a = document.createElement("a");
      a.href = quoteCanvas.toDataURL("image/png");
      a.download = `kitsune-quote-${quoteStyle}.png`;
      a.click();
      toast("Quote poster PNG downloaded.");
    });

    // Scratchpad
    view.querySelector("#pm-scratch")?.addEventListener("input", (e) => {
      const val = e.target.value;
      saveMembership({ scratchpad: val });
      const meta = view.querySelector("#pm-scratch-meta");
      if (meta) meta.textContent = `${val.trim() ? val.trim().split(/\s+/).length : 0} words · auto-saved`;
    });
    view.querySelector("#pm-scratch-dl")?.addEventListener("click", () => {
      downloadFile(`kitsune-scratchpad-${new Date().toISOString().slice(0, 10)}.txt`, getMembership().scratchpad || "");
    });

    // Weekly digest & exports
    view.querySelector("#pm-digest-gen")?.addEventListener("click", async () => { lastDigest = await buildDigestMarkdown(); toast("Reading digest generated."); draw(); });
    view.querySelector("#pm-digest-copy")?.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(lastDigest); toast("Digest copied to clipboard."); }
      catch { toast("Could not copy automatically — select the text below."); }
    });
    view.querySelector("#pm-digest-dl")?.addEventListener("click", () => downloadFile(`kitsune-digest-${new Date().toISOString().slice(0, 10)}.md`, lastDigest, "text/markdown;charset=utf-8"));
    view.querySelector("#pm-export-csv")?.addEventListener("click", async () => { await exportLibraryCsv(); toast("Library CSV exported."); });
    view.querySelector("#pm-export-json")?.addEventListener("click", () => { exportLibraryJson(); toast("Library JSON exported."); });

    // Snapshot vault
    view.querySelector("#pm-snap-save")?.addEventListener("click", () => {
      const label = view.querySelector("#pm-snap-label")?.value || "";
      createSnapshot(label, { exportedAt: new Date().toISOString(), membership: getMembership(), settings, items: (lib.items || []).map(({ file, blob, ...meta }) => meta) });
      toast("Snapshot saved to vault."); draw();
    });
    view.querySelectorAll("[data-snap-restore]").forEach((btn) => {
      btn.onclick = () => {
        const snap = listSnapshots().find((s) => s.id === btn.dataset.snapRestore);
        if (!snap?.payload) return;
        if (snap.payload.settings && typeof snap.payload.settings === "object") { Object.assign(settings, snap.payload.settings); try { saveSettings(); } catch {} }
        if (snap.payload.membership && typeof snap.payload.membership === "object") saveMembership(snap.payload.membership);
        refreshNav?.(); toast(`Restored settings & cosmetics from "${snap.label}".`); draw();
      };
    });
    view.querySelectorAll("[data-snap-dl]").forEach((btn) => {
      btn.onclick = () => {
        const snap = listSnapshots().find((s) => s.id === btn.dataset.snapDl);
        if (snap) downloadFile(`${snap.id}.json`, JSON.stringify(snap.payload, null, 2), "application/json");
      };
    });
    view.querySelectorAll("[data-snap-del]").forEach((btn) => { btn.onclick = () => { deleteSnapshot(btn.dataset.snapDel); toast("Snapshot deleted."); draw(); }; });

    // AI Prompts
    view.querySelectorAll("[data-prompt-copy]").forEach((btn) => {
      btn.onclick = async () => {
        const item = AI_PROMPT_PACK[Number(btn.dataset.promptCopy)];
        if (!item) return;
        try { await navigator.clipboard.writeText(item.prompt); toast(`Copied "${item.title}" prompt.`); }
        catch { toast("Clipboard unavailable — select and copy manually."); }
      };
    });

    // Wave 3: Layout Radius & Width
    view.querySelector("#pm-radius")?.addEventListener("input", (e) => saveMembership({ radiusPx: Number(e.target.value) }));
    view.querySelector("#pm-maxw")?.addEventListener("input", (e) => saveMembership({ maxWidthPx: Number(e.target.value) }));
    view.querySelector("#pm-layout-reset")?.addEventListener("click", () => { saveMembership({ radiusPx: 8, maxWidthPx: 1320 }); toast("Layout reset."); draw(); });

    // Wave 3: Annual Reading Goal
    view.querySelector("#pm-goal-save")?.addEventListener("click", () => {
      const val = Math.max(1, Math.min(500, Number(view.querySelector("#pm-goal-num")?.value) || 24));
      saveMembership({ annualGoal: val }); toast(`Annual goal set to ${val}.`); draw();
    });

    // Wave 3: WPM Speed Test
    view.querySelector("#pm-wpm-start")?.addEventListener("click", () => { wpmStart = Date.now(); draw(); });
    view.querySelector("#pm-wpm-stop")?.addEventListener("click", () => {
      const elapsedSec = Math.max(2, (Date.now() - wpmStart) / 1000);
      const wpm = Math.round((WPM_WORD_COUNT / elapsedSec) * 60);
      wpmStart = 0;
      saveMembership({ wpm });
      playBellChime();
      toast(`Measured reading speed: ${wpm} WPM!`);
      draw();
    });

    // Wave 3: Quote Collector
    view.querySelector("#pm-qc-add")?.addEventListener("click", () => {
      const text = String(view.querySelector("#pm-qc-text")?.value || "").trim();
      const source = String(view.querySelector("#pm-qc-src")?.value || "").trim();
      if (!text) { toast("Enter a quote first."); return; }
      const next = [{ text, source, at: Date.now() }, ...savedQuotes].slice(0, 50);
      saveMembership({ savedQuotes: next }); toast("Quote saved."); draw();
    });
    view.querySelectorAll("[data-qc-poster]").forEach((btn) => {
      btn.onclick = () => {
        const q = savedQuotes[Number(btn.dataset.qcPoster)];
        if (!q) return;
        quoteText = q.text; quoteSource = q.source || "Saved Quote";
        toast("Loaded quote into Poster Maker!"); draw();
      };
    });
    view.querySelectorAll("[data-qc-del]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.qcDel);
        saveMembership({ savedQuotes: savedQuotes.filter((_, i) => i !== idx) });
        draw();
      };
    });

    // Wave 3: Check-In Streak Heatmap
    view.querySelector("#pm-checkin-btn")?.addEventListener("click", () => {
      const key = todayKey();
      const curSet = new Set(Array.isArray(getMembership().checkIns) ? getMembership().checkIns : []);
      if (curSet.has(key)) curSet.delete(key);
      else { curSet.add(key); playBellChime(); toast("Checked in for today!"); }
      saveMembership({ checkIns: [...curSet].sort() });
      draw();
    });

    // Wave 3: Tag Cloud Explorer
    view.querySelectorAll("[data-tag-pick]").forEach((btn) => {
      btn.onclick = () => { activeTag = activeTag === btn.dataset.tagPick ? "" : btn.dataset.tagPick; draw(); };
    });

    // Wave 3: Wrapped PNG Download
    view.querySelector("#pm-wrapped-dl")?.addEventListener("click", () => {
      if (!wrappedCanvas) return;
      const a = document.createElement("a");
      a.href = wrappedCanvas.toDataURL("image/png");
      a.download = `kitsune-wrapped-${new Date().getFullYear()}.png`;
      a.click();
      toast("Wrapped PNG downloaded.");
    });

    // Wave 4: Wrapped summary text copy
    view.querySelector("#pm-wrapped-copy")?.addEventListener("click", async () => {
      const txt = `Kitsune Wrapped ${new Date().getFullYear()}: ${info.total} titles (${info.manga} manga, ${info.books} books, ${info.audio} audio) · ${info.finished} finished (${info.completionPct}%) · Avg rating ${info.avgRating}${info.topAuthors[0] ? ` · Top author: ${info.topAuthors[0][0]}` : ""}`;
      try { await navigator.clipboard.writeText(txt); toast("Wrapped summary copied!"); }
      catch { toast("Clipboard unavailable."); }
    });

    // Wave 4: Mood Ritual Picker
    view.querySelectorAll("[data-ritual]").forEach((btn) => {
      btn.onclick = () => {
        const r = MOOD_RITUALS.find((x) => x.id === btn.dataset.ritual);
        if (!r) return;
        const th = EXCLUSIVE_THEMES.find((t) => t.id === r.theme);
        if (th && (th.tier === "plus" && hasPlus || th.tier === "premium" && hasPremium)) {
          saveMembership({ activeTheme: th.id });
        }
        stopAllAmbient();
        activeAmbient.clear();
        activeAmbient.add(r.sound);
        toggleAmbient(r.sound, true, ambientVol);
        stopTimer();
        timerPreset = r.minutes;
        timerSec = r.minutes * 60;
        toast(`${r.label} ritual: ${r.tip}`);
        draw();
      };
    });

    // Wave 4: TBR Wishlist
    view.querySelector("#pm-wl-add")?.addEventListener("click", () => {
      const title = String(view.querySelector("#pm-wl-title")?.value || "").trim();
      const prio = String(view.querySelector("#pm-wl-prio")?.value || "Med");
      if (!title) { toast("Enter a title first."); return; }
      saveMembership({ wishlist: [{ title, prio, done: false }, ...wishlist].slice(0, 60) });
      toast("Added to wishlist."); draw();
    });
    view.querySelectorAll("[data-wl-toggle]").forEach((el) => {
      el.onchange = () => {
        const idx = Number(el.dataset.wlToggle);
        const next = wishlist.map((it, i) => (i === idx ? { ...it, done: el.checked } : it));
        saveMembership({ wishlist: next }); draw();
      };
    });
    view.querySelectorAll("[data-wl-del]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.wlDel);
        saveMembership({ wishlist: wishlist.filter((_, i) => i !== idx) }); draw();
      };
    });

    // Wave 4: Reading Journal
    view.querySelector("#pm-jr-add")?.addEventListener("click", () => {
      const title = String(view.querySelector("#pm-jr-title")?.value || "").trim();
      const note = String(view.querySelector("#pm-jr-note")?.value || "").trim();
      if (!title || !note) { toast("Add both a title and a note."); return; }
      const next = [{ title, note, date: todayKey() }, ...journal].slice(0, 100);
      saveMembership({ journal: next }); toast("Journal entry logged."); draw();
    });
    view.querySelectorAll("[data-jr-del]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.jrDel);
        saveMembership({ journal: journal.filter((_, i) => i !== idx) }); draw();
      };
    });
    view.querySelector("#pm-jr-dl")?.addEventListener("click", () => {
      const md = [`# Kitsune Reading Journal`, "", ...journal.map((e) => `## ${e.title} (${e.date})\n${e.note}\n`)].join("\n");
      downloadFile(`kitsune-journal-${todayKey()}.md`, md, "text/markdown;charset=utf-8");
    });

    // Site-wide Shared Books (Premium upload, everyone can read)
    const sbFileInput = view.querySelector("#pm-sb-file");
    const sbDrop = view.querySelector("#pm-sb-drop");
    const sbTitleInput = view.querySelector("#pm-sb-title");
    const applyPickedFile = (file) => {
      if (!file) return;
      sharedFile = file;
      if (sbTitleInput && !sbTitleInput.value.trim()) {
        sbTitleInput.value = file.name.replace(/\.[^.]+$/, "").replace(/[_]+/g, " ");
      }
      const strong = sbDrop?.querySelector("strong");
      const small = sbDrop?.querySelector("small");
      if (strong) strong.textContent = file.name;
      if (small) small.textContent = `${fmtBytes(file.size)} selected — click to replace`;
      sbDrop?.classList.add("has-file");
    };
    sbFileInput?.addEventListener("change", (e) => applyPickedFile(e.target.files?.[0]));
    if (sbDrop && hasPremium) {
      ["dragenter", "dragover"].forEach((ev) => sbDrop.addEventListener(ev, (e) => { e.preventDefault(); sbDrop.classList.add("is-over"); }));
      ["dragleave", "drop"].forEach((ev) => sbDrop.addEventListener(ev, () => sbDrop.classList.remove("is-over")));
      sbDrop.addEventListener("drop", (e) => { e.preventDefault(); applyPickedFile(e.dataTransfer?.files?.[0]); });
    }
    view.querySelector("#pm-sb-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const statusEl = view.querySelector("#pm-sb-status");
      if (!hasPremium) { toast("Upgrade to Premium to share books site-wide."); return; }
      if (!view.querySelector("#pm-sb-rights")?.checked) {
        if (statusEl) statusEl.textContent = "Please confirm you have rights to share this book.";
        return;
      }
      const title = String(view.querySelector("#pm-sb-title")?.value || "").trim();
      const author = String(view.querySelector("#pm-sb-author")?.value || "").trim();
      const tags = String(view.querySelector("#pm-sb-tags")?.value || "").trim();
      const description = String(view.querySelector("#pm-sb-desc")?.value || "").trim();
      const text = String(view.querySelector("#pm-sb-text")?.value || "");
      if (!sharedFile && !text.trim()) {
        if (statusEl) statusEl.textContent = "Attach a book file or paste TXT/Markdown text.";
        return;
      }
      sharedBusy = true;
      const btn = view.querySelector("#pm-sb-submit");
      if (btn) { btn.disabled = true; btn.textContent = "Publishing…"; }
      if (statusEl) statusEl.textContent = "Uploading book…";
      try {
        const res = await publishSharedBook({
          title,
          author,
          description,
          tags,
          file: sharedFile,
          text,
          format: sharedFile ? "" : "txt",
          sharedBy: profile.name || "Premium Member",
          sharedById: profile.id || "",
        });
        sharedFile = null;
        sharedBusy = false;
        await refreshSharedBooks();
        toast(`Published "${res.book.title}" ${res.mode === "server" ? "site-wide!" : "in local preview mode."}`);
        draw();
      } catch (err) {
        sharedBusy = false;
        if (btn) { btn.disabled = false; btn.textContent = "Publish book site-wide"; }
        if (statusEl) statusEl.textContent = err.message || "Upload failed.";
        toast(err.message || "Upload failed.");
      }
    });
    view.querySelector("#pm-sb-search")?.addEventListener("input", (e) => { sharedQuery = e.target.value; });
    view.querySelector("#pm-sb-search")?.addEventListener("keydown", async (e) => {
      if (e.key === "Enter") { e.preventDefault(); await refreshSharedBooks(); draw(); }
    });
    view.querySelector("#pm-sb-fmt")?.addEventListener("change", async (e) => {
      sharedFormat = e.target.value;
      await refreshSharedBooks();
      draw();
    });
    view.querySelector("#pm-sb-refresh")?.addEventListener("click", async () => {
      sharedQuery = String(view.querySelector("#pm-sb-search")?.value || "");
      await refreshSharedBooks();
      draw();
    });
    view.querySelectorAll("[data-sb-copy]").forEach((btn) => {
      btn.onclick = async () => {
        const link = shareLinkForBook(btn.dataset.sbCopy);
        try { await navigator.clipboard.writeText(link); toast("Share link copied!"); }
        catch { toast(link); }
      };
    });
    view.querySelectorAll("[data-sb-get]").forEach((btn) => {
      btn.onclick = async () => {
        const book = sharedBooks.find((x) => x.id === btn.dataset.sbGet);
        if (!book) return;
        btn.disabled = true;
        btn.textContent = "Adding…";
        try {
          const item = await addSharedBookToLibrary(book);
          toast(`Added "${book.title}" to your library!`, { action: "Open", onAction: () => openItem(item) });
          await refreshSharedBooks();
          openItem(item);
        } catch (err) {
          btn.disabled = false;
          btn.textContent = "Add & Read";
          toast(err.message || "Could not open shared book.");
        }
      };
    });
    view.querySelectorAll("[data-sb-del]").forEach((btn) => {
      btn.onclick = async () => {
        const book = sharedBooks.find((x) => x.id === btn.dataset.sbDel);
        if (!book) return;
        try {
          await removeSharedBook(book);
          toast(`Removed "${book.title}" from the shared shelf.`);
          await refreshSharedBooks();
          draw();
        } catch (err) {
          toast(err.message || "Could not remove shared book.");
        }
      };
    });

    // Stripe config
    view.querySelector("#pm-stripe-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      saveBillingConfig({
        checkoutEndpoint: String(fd.get("checkoutEndpoint") || "").trim(),
        plusMonthlyUrl: String(fd.get("plusMonthlyUrl") || "").trim(),
        plusAnnualUrl: String(fd.get("plusAnnualUrl") || "").trim(),
        premiumMonthlyUrl: String(fd.get("premiumMonthlyUrl") || "").trim(),
        premiumAnnualUrl: String(fd.get("premiumAnnualUrl") || "").trim(),
      });
      toast("Stripe billing configuration saved."); draw();
    });
    view.querySelector("#pm-stripe-clear")?.addEventListener("click", () => {
      saveBillingConfig({ checkoutEndpoint: "", plusMonthlyUrl: "", plusAnnualUrl: "", premiumMonthlyUrl: "", premiumAnnualUrl: "" });
      toast("Cleared Stripe config — using local mode."); draw();
    });
  };

  await draw();
  if (isSharedRoute) {
    const target = (focusBookId && view.querySelector(`[data-sb-card="${CSS.escape(focusBookId)}"]`)) || view.querySelector("#pm-shared-books");
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  return () => { stopAllAmbient(); stopTimer(); };
}
