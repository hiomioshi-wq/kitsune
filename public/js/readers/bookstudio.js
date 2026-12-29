// Book Reader Studio: live pace HUD, bionic reading, dialogue highlighter,
// glossary/character pinning, reading mask, inline margin reactions,
// smart paper textures, typography lab, and visual chapter pulse.
import { $, $$, esc, toast, modal, fmtMinutes } from "../util.js";
import { startFocus, toggleFocusPause, stopFocus, getFocusState, onFocusTick } from "../focus.js";

const STORE_KEY = "kitsune.bookStudio.v1";
const RX_STORE_KEY = "kitsune.bookReactions.v1";
const PIN_COLORS = ["#f59e0b", "#38bdf8", "#a78bfa", "#34d399", "#fb7185", "#facc15"];
const REACTIONS = [
  ["insight", "✦", "Insight"],
  ["love", "❤️", "Favorite"],
  ["twist", "⚡", "Plot twist"],
  ["quote", "💡", "Great line"],
  ["question", "❓", "Question"],
  ["funny", "😂", "Funny"],
];
const TEXTURES = [
  ["none", "Default", "App theme"],
  ["parchment", "Parchment", "Warm paper grain"],
  ["oled", "OLED Black", "Pure midnight"],
  ["forest", "Soft Forest", "Calm deep sage"],
  ["twilight", "Twilight", "Velvet slate"],
  ["amber", "Amber Eye", "Low blue light"],
];
const STOP_NAMES = new Set([
  "The", "And", "But", "For", "Nor", "Yet", "Not", "She", "His", "Her", "They", "This", "That",
  "What", "When", "Where", "Which", "While", "With", "From", "Into", "Upon", "Then", "There",
  "Here", "Once", "After", "Before", "Under", "Over", "About", "Could", "Would", "Should",
  "Have", "Had", "Was", "Were", "Will", "Chapter", "Part", "Book", "Section", "Monday",
  "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday", "January", "February",
  "March", "April", "June", "July", "August", "September", "October", "November", "December",
]);

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : { ...fallback };
  } catch {
    return { ...fallback };
  }
}
function writeJson(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

const DEFAULT_PREFS = {
  bionic: false,
  bionicStrength: "med", // light | med | strong
  bionicMuted: true,
  dialogue: false,
  hud: false,
  hudCollapsed: false,
  mask: "off", // off | dim | warm
  maskSize: 92, // px
  texture: "none", // none | parchment | oled | forest | twilight | amber
  letterSpacing: 0, // px * 10 (e.g. 0..12)
  paraGap: 100, // % multiplier
  pins: {}, // { bookId: [{ term, color }] }
};

let S = {
  ctx: null,
  bookId: null,
  prefs: readJson(STORE_KEY, DEFAULT_PREFS),
  rxMap: readJson(RX_STORE_KEY, {}),
  drawer: null,
  hudEl: null,
  maskEl: null,
  tab: "enhance",
  sessionStart: Date.now(),
  sessionActiveMs: 0,
  lastTick: Date.now(),
  lastPos: 0,
  startWords: 0,
  timer: 0,
  maskY: Math.round(window.innerHeight * 0.42),
  maskHandler: null,
  visHandler: null,
  keyHandler: null,
};

const savePrefs = () => writeJson(STORE_KEY, S.prefs);
const saveRx = () => writeJson(RX_STORE_KEY, S.rxMap);
const bookPins = () => (S.bookId ? (S.prefs.pins?.[S.bookId] || []) : []);
const bookRx = () => (S.bookId ? (S.rxMap?.[S.bookId] || []) : []);

function hasAnyActive() {
  const p = S.prefs;
  return !!(
    p.bionic ||
    p.dialogue ||
    p.hud ||
    p.mask !== "off" ||
    p.texture !== "none" ||
    p.letterSpacing > 0 ||
    p.paraGap !== 100 ||
    bookPins().length > 0
  );
}

function updateTriggerDot() {
  const btn = $("#b-studio");
  if (btn) btn.classList.toggle("has-active", hasAnyActive());
}

// ---------- Reversible text enhancers (Bionic, Dialogue, Pinned Glossary) ----------
function restoreOriginalText() {
  const art = $("#b-text");
  if (!art) return;
  const wrapped = art.querySelectorAll("[data-rs-orig]");
  wrapped.forEach((el) => {
    const parent = el.parentNode;
    if (!parent) return;
    parent.replaceChild(document.createTextNode(el.dataset.rsOrig), el);
    parent.normalize();
  });
}

function applyTextEnhancers() {
  const art = $("#b-text");
  if (!art) return;
  restoreOriginalText();
  const { bionic, bionicStrength, bionicMuted, dialogue } = S.prefs;
  const pins = bookPins();
  if (!bionic && !dialogue && !pins.length) return;

  const pinRegex = pins.length
    ? new RegExp(
        `\\b(${pins
          .map((p) => p.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
          .sort((a, b) => b.length - a.length)
          .join("|")})\\b`,
        "gi"
      )
    : null;
  const pinColorMap = new Map(pins.map((p) => [p.term.toLowerCase(), p.color]));

  const fixRatio = bionicStrength === "light" ? 0.34 : bionicStrength === "strong" ? 0.58 : 0.45;
  const blocks = art.querySelectorAll("p, li, blockquote");

  const transformWord = (word) => {
    if (!bionic || word.length < 2 || !/[a-zA-Z\u00C0-\u024F]/.test(word)) return esc(word);
    const n = Math.max(1, Math.min(word.length - 1, Math.ceil(word.length * fixRatio)));
    const head = esc(word.slice(0, n));
    const tail = esc(word.slice(n));
    return `<b class="rs-bio">${head}</b>${bionicMuted ? `<span class="rs-bio-rest">${tail}</span>` : tail}`;
  };

  const formatSegment = (text) => {
    if (!bionic) return esc(text);
    return text.replace(/([\p{L}\p{N}’'-]+)|([^\p{L}\p{N}’'-]+)/gu, (_, w, sp) =>
      w ? transformWord(w) : esc(sp)
    );
  };

  const processText = (raw) => {
    // 1. Handle dialogue spans first if enabled
    if (dialogue) {
      const dlgRe = /(“[^”]{2,420}”|"[^"\n]{2,420}")/g;
      let out = "";
      let last = 0;
      for (const m of raw.matchAll(dlgRe)) {
        out += processPinsAndBionic(raw.slice(last, m.index));
        out += `<span class="rs-dlg">${processPinsAndBionic(m[0])}</span>`;
        last = m.index + m[0].length;
      }
      out += processPinsAndBionic(raw.slice(last));
      return out;
    }
    return processPinsAndBionic(raw);
  };

  const processPinsAndBionic = (chunk) => {
    if (!pinRegex) return formatSegment(chunk);
    let out = "";
    let last = 0;
    pinRegex.lastIndex = 0;
    for (const m of chunk.matchAll(pinRegex)) {
      out += formatSegment(chunk.slice(last, m.index));
      const col = pinColorMap.get(m[0].toLowerCase()) || "#f59e0b";
      out += `<mark class="rs-pin" style="background:${col}33;box-shadow:inset 0 -2px 0 ${col}">${formatSegment(m[0])}</mark>`;
      last = m.index + m[0].length;
    }
    out += formatSegment(chunk.slice(last));
    return out;
  };

  // Walk text nodes safely so existing highlights, links, and footnote buttons stay untouched
  blocks.forEach((block) => {
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (p.closest("button, a, mark, script, style, .rs-rx-badge, [data-rs-orig]")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) nodes.push(cur);
    nodes.forEach((tn) => {
      const val = tn.nodeValue;
      const html = processText(val);
      if (html === esc(val)) return;
      const wrap = document.createElement("span");
      wrap.dataset.rsOrig = val;
      wrap.innerHTML = html;
      tn.parentNode.replaceChild(wrap, tn);
    });
  });

  art.classList.toggle("rs-bio-muted", !!(bionic && bionicMuted));
}

// ---------- Surface Textures & Typography Lab ----------
function applySurfaceAndType() {
  const root = $("#book");
  const art = $("#b-text");
  if (!root) return;
  for (const [id] of TEXTURES) {
    if (id !== "none") root.classList.remove(`rs-tex-${id}`);
  }
  if (S.prefs.texture && S.prefs.texture !== "none") {
    root.classList.add(`rs-tex-${S.prefs.texture}`);
  }
  if (art) {
    art.style.letterSpacing = S.prefs.letterSpacing ? `${(S.prefs.letterSpacing / 100).toFixed(2)}em` : "";
    art.style.setProperty("--rs-para-gap", S.prefs.paraGap !== 100 ? `${(S.prefs.paraGap / 100).toFixed(2)}em` : "");
    art.querySelectorAll("p").forEach((p) => {
      p.style.marginBottom = S.prefs.paraGap !== 100 ? `${(S.prefs.paraGap / 100).toFixed(2)}em` : "";
    });
  }
}

// ---------- Reading Mask / Focus Spotlight ----------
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
  const drawMask = () => {
    if (!S.maskEl) return;
    const h = Number(S.prefs.maskSize) || 92;
    const topH = Math.max(0, Math.min(window.innerHeight - h, S.maskY - h / 2));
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
      if ($("#book")?.hidden) return;
      S.maskY = e.clientY;
      drawMask();
    };
    window.addEventListener("pointermove", S.maskHandler, { passive: true });
  }
  drawMask();
}

// ---------- Live Telemetry / Pace HUD ----------
function currentChapterInfo() {
  const ctx = S.ctx;
  if (!ctx) return { label: "", pct: 0, leftWords: 0 };
  const toc = [...(ctx.toc() || [])].filter((x) => Number.isFinite(x.p)).sort((a, b) => a.p - b.p);
  const pos = ctx.pos();
  const cum = ctx.cum() || [];
  const total = ctx.total() || 1;
  const blocks = ctx.blocks() || [];
  let ch = toc[0] || { p: 0, label: "" };
  let nextP = blocks.length;
  for (let i = 0; i < toc.length; i++) {
    if (toc[i].p <= pos) {
      ch = toc[i];
      nextP = toc[i + 1]?.p ?? blocks.length;
    }
  }
  const startW = cum[ch.p] || 0;
  const endW = nextP < cum.length ? (cum[nextP] || total) : total;
  const curW = cum[pos] || 0;
  const span = Math.max(1, endW - startW);
  const pct = Math.max(0, Math.min(100, Math.round(((curW - startW) / span) * 100)));
  return { label: ch.label || "", pct, leftWords: Math.max(0, endW - curW) };
}

function formatClockEta(minsLeft) {
  if (!Number.isFinite(minsLeft) || minsLeft <= 0) return "Done";
  const d = new Date(Date.now() + minsLeft * 60_000);
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function formatElapsed(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  if (h > 0) return `${h}h ${m % 60}m`;
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

function syncHud() {
  if (!S.prefs.hud || $("#book")?.hidden) {
    S.hudEl?.remove();
    S.hudEl = null;
    clearInterval(S.timer);
    S.timer = 0;
    return;
  }
  if (!S.hudEl) {
    const hud = document.createElement("div");
    hud.className = "rs-hud";
    hud.setAttribute("role", "status");
    hud.title = "Click to expand/collapse · Live reading telemetry";
    hud.onclick = (e) => {
      if (e.target.closest(".rs-hud-x")) {
        S.prefs.hud = false;
        savePrefs();
        syncHud();
        updateTriggerDot();
        renderDrawerBody();
        return;
      }
      S.prefs.hudCollapsed = !S.prefs.hudCollapsed;
      savePrefs();
      hud.classList.toggle("collapsed", S.prefs.hudCollapsed);
    };
    document.body.append(hud);
    S.hudEl = hud;
  }
  S.hudEl.classList.toggle("collapsed", !!S.prefs.hudCollapsed);

  const renderTick = () => {
    if (!S.hudEl || !S.ctx || $("#book")?.hidden) return;
    const now = Date.now();
    if (!document.hidden) S.sessionActiveMs += Math.min(5000, now - S.lastTick);
    S.lastTick = now;

    const cum = S.ctx.cum() || [];
    const total = S.ctx.total() || 1;
    const pos = S.ctx.pos();
    const curW = cum[pos] || 0;
    const readThisSession = Math.max(0, curW - S.startWords);
    const activeMins = Math.max(0.25, S.sessionActiveMs / 60_000);
    const baseWpm = S.ctx.wpm?.() || 235;
    const liveWpm = readThisSession > 45 ? Math.round(Math.max(90, Math.min(900, readThisSession / activeMins))) : baseWpm;
    const remWords = Math.max(0, total - curW);
    const minsLeft = remWords / Math.max(100, liveWpm);
    const ch = currentChapterInfo();

    S.hudEl.innerHTML = `
      <span class="rs-hud-dot" aria-hidden="true"></span>
      <strong>${formatElapsed(S.sessionActiveMs)}</strong>
      <span class="rs-hud-detail" style="display:inline-flex;align-items:center;gap:10px">
        <span class="rs-hud-sep"></span>
        <span><strong>${liveWpm}</strong> <span class="rs-hud-muted">WPM</span></span>
        <span class="rs-hud-sep"></span>
        <span class="rs-hud-bar" title="Chapter progress ${ch.pct}%"><i style="width:${ch.pct}%"></i></span>
        <span class="rs-hud-muted">Ch ${ch.pct}%</span>
        <span class="rs-hud-sep"></span>
        <span class="rs-hud-muted">ETA <strong>${formatClockEta(minsLeft)}</strong></span>
      </span>
      <button type="button" class="rs-hud-x" aria-label="Hide Pace HUD">×</button>
    `;
  };
  renderTick();
  if (!S.timer) S.timer = setInterval(renderTick, 1000);
}

// ---------- Inline Margin Reactions ----------
function renderReactionBadges() {
  const art = $("#b-text");
  if (!art || !S.ctx) return;
  art.querySelectorAll(".rs-rx-badge").forEach((b) => b.remove());
  art.querySelectorAll("[data-rs-has-rx]").forEach((p) => delete p.dataset.rsHasRx);

  const list = bookRx();
  const blocks = S.ctx.blocks() || [];
  const grouped = new Map();
  list.forEach((rx) => {
    const arr = grouped.get(rx.p) || [];
    arr.push(rx);
    grouped.set(rx.p, arr);
  });

  grouped.forEach((items, pIdx) => {
    const b = blocks[pIdx];
    if (!b) return;
    b.dataset.rsHasRx = "1";
    const badge = document.createElement("button");
    badge.type = "button";
    badge.className = "rs-rx-badge";
    const emojis = [...new Set(items.map((x) => x.emoji))].slice(0, 2).join("");
    badge.textContent = items.length > 1 ? `${emojis} ${items.length}` : emojis;
    badge.title = items.map((x) => x.note || x.label).join(" · ");
    badge.onclick = (e) => {
      e.stopPropagation();
      openReactionsNotebook(pIdx);
    };
    b.prepend(badge);
  });
}

export function addReaction(kind = "insight", noteOverride = null) {
  if (!S.ctx || !S.bookId) return;
  const meta = REACTIONS.find((r) => r[0] === kind) || REACTIONS[0];
  const p = S.ctx.pos();
  const blocks = S.ctx.blocks() || [];
  const snip = (blocks[p]?.textContent || "").trim().slice(0, 140);
  const note = noteOverride !== null ? noteOverride : prompt(`${meta[1]} ${meta[2]} note (optional):`, "") ?? null;
  if (note === null) return;
  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    p,
    kind: meta[0],
    emoji: meta[1],
    label: meta[2],
    note: note.trim(),
    snip,
    at: new Date().toISOString(),
  };
  S.rxMap[S.bookId] = [...bookRx(), entry];
  saveRx();
  renderReactionBadges();
  renderDrawerBody();
  toast(`${meta[1]} Saved margin reaction.`);
}

export function openReactionsNotebook(focusP = null) {
  if (!S.ctx || !S.bookId) return;
  const it = S.ctx.item();
  let filter = "all";
  const m = modal({
    title: `Margin Reactions · ${it?.title || ""}`,
    wide: true,
    body: `<div class="chips" id="rx-filt" style="margin-bottom:10px">
      <button class="chip" type="button" data-f="all" aria-pressed="true">All</button>
      ${REACTIONS.map(([k, em, lbl]) => `<button class="chip" type="button" data-f="${k}" aria-pressed="false">${em} ${lbl}</button>`).join("")}
    </div>
    <div id="rx-list" style="display:grid;gap:8px;max-height:55vh;overflow:auto"></div>`,
    actions: `<button class="btn" type="button" id="rx-md">Export Markdown</button><button class="btn" type="button" id="rx-json">Export JSON</button><button class="btn btn-accent" type="button" data-close>Close</button>`,
  });
  const draw = () => {
    const all = bookRx().slice().sort((a, b) => a.p - b.p);
    const shown = all.filter((x) => (filter === "all" || x.kind === filter) && (focusP === null || x.p === focusP));
    const listEl = $("#rx-list", m.root);
    if (!shown.length) {
      listEl.innerHTML = `<p class="muted" style="margin:12px 0">No reactions yet. Open Book Studio or tap a quick reaction button while reading to annotate paragraphs.</p>`;
      return;
    }
    listEl.innerHTML = shown
      .map(
        (rx) => `<div style="display:grid;gap:4px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:rgba(127,127,160,.08)">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <strong style="font-size:13px">${rx.emoji} ${esc(rx.label)} <span class="muted" style="font-weight:400">· Paragraph ${rx.p + 1}</span></strong>
            <div style="display:flex;gap:6px">
              <button class="btn btn-sm" type="button" data-jump="${rx.p}">Jump</button>
              <button class="btn btn-sm btn-ghost" type="button" data-del="${rx.id}">Delete</button>
            </div>
          </div>
          ${rx.note ? `<div style="font-size:13.5px">${esc(rx.note)}</div>` : ""}
          ${rx.snip ? `<div class="muted" style="font-size:12px;font-style:italic">“${esc(rx.snip)}…”</div>` : ""}
        </div>`
      )
      .join("");
  };
  $("#rx-filt", m.root).onclick = (e) => {
    const b = e.target.closest("[data-f]");
    if (!b) return;
    filter = b.dataset.f;
    focusP = null;
    $$("#rx-filt .chip", m.root).forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
    draw();
  };
  $("#rx-list", m.root).onclick = (e) => {
    const j = e.target.closest("[data-jump]");
    if (j) { m.close(); S.ctx.goTo(+j.dataset.jump); return; }
    const d = e.target.closest("[data-del]");
    if (d) {
      S.rxMap[S.bookId] = bookRx().filter((x) => x.id !== d.dataset.del);
      saveRx();
      renderReactionBadges();
      draw();
    }
  };
  $("#rx-md", m.root).onclick = () => {
    const rows = bookRx().slice().sort((a, b) => a.p - b.p);
    const md = `# Margin Reactions — ${it?.title || "Book"}\n\n` + rows.map((r) => `## ${r.emoji} ${r.label} (¶${r.p + 1})\n${r.note ? r.note + "\n" : ""}${r.snip ? `> ${r.snip}…\n` : ""}`).join("\n");
    const url = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${String(it?.title || "book").replace(/[^\w\s-]/g, "").trim().slice(0, 40)}-reactions.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast("Exported reactions as Markdown.");
  };
  $("#rx-json", m.root).onclick = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(bookRx(), null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${String(it?.title || "book").replace(/[^\w\s-]/g, "").trim().slice(0, 40)}-reactions.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast("Exported reactions as JSON.");
  };
  draw();
}

// ---------- Visual Chapter Pulse Modal ----------
export function openChapterPulse() {
  if (!S.ctx) return;
  const toc = [...(S.ctx.toc() || [])].filter((x) => Number.isFinite(x.p)).sort((a, b) => a.p - b.p);
  if (!toc.length) return toast("No chapters detected in this book.");
  const cum = S.ctx.cum() || [];
  const total = S.ctx.total() || 1;
  const blocks = S.ctx.blocks() || [];
  const pos = S.ctx.pos();
  const hls = S.ctx.hls() || [];
  const rxs = bookRx();
  const wpm = S.ctx.wpm?.() || 235;

  const chs = toc.map((t, i) => {
    const end = toc[i + 1]?.p ?? blocks.length;
    const words = Math.max(0, (end < cum.length ? cum[end] : total) - (cum[t.p] || 0));
    return {
      ...t,
      end,
      words,
      here: pos >= t.p && pos < end,
      done: pos >= end,
      hlCount: hls.filter((h) => h.p >= t.p && h.p < end).length,
      rxCount: rxs.filter((r) => r.p >= t.p && r.p < end).length,
    };
  });
  const maxW = Math.max(...chs.map((c) => c.words), 1);
  const longest = chs.reduce((a, b) => (b.words > a.words ? b : a), chs[0]);

  const m = modal({
    title: "Chapter Pulse & Pacing Map",
    wide: true,
    body: `<div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:12px;font-size:12.5px" class="muted">
      <span><strong style="color:var(--ink)">${chs.length}</strong> chapters</span>
      <span>Total <strong style="color:var(--ink)">${fmtMinutes((total / wpm) * 60)}</strong></span>
      <span>Longest: <strong style="color:var(--ink)">${esc(longest.label || "Chapter")}</strong> (${longest.words.toLocaleString()} words)</span>
      <span><strong style="color:var(--ink)">${rxs.length}</strong> reactions</span>
    </div>
    <div style="display:flex;align-items:flex-end;gap:4px;height:120px;padding:12px 10px 8px;border:1px solid var(--line);border-radius:14px;background:rgba(127,127,160,.06);overflow-x:auto">
      ${chs
        .map((c) => {
          const hPct = Math.max(12, Math.round((c.words / maxW) * 100));
          const col = c.here ? "var(--accent,#e0702f)" : c.done ? "color-mix(in srgb,var(--accent,#e0702f) 42%,transparent)" : "rgba(127,127,160,.36)";
          return `<button type="button" data-p="${c.p}" title="${esc(c.label)} · ${c.words.toLocaleString()} words · ${c.hlCount} highlights · ${c.rxCount} reactions" style="all:unset;cursor:pointer;flex:1;min-width:12px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:3px">
            ${c.rxCount ? `<span style="width:6px;height:6px;border-radius:99px;background:#fbbf24"></span>` : ""}
            <span style="display:block;width:100%;height:${hPct}%;border-radius:6px 6px 3px 3px;background:${col};transition:transform .12s ease"></span>
          </button>`;
        })
        .join("")}
    </div>
    <div style="display:grid;gap:3px;margin-top:12px;max-height:36vh;overflow:auto">
      ${chs
        .map(
          (c) => `<button type="button" data-p="${c.p}" style="all:unset;box-sizing:border-box;cursor:pointer;display:flex;justify-content:space-between;gap:10px;padding:7px 10px;border-radius:9px;${c.here ? "background:rgba(224,112,47,.16);font-weight:700" : ""}">
            <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${c.done ? "✓ " : c.here ? "▸ " : ""}${esc(c.label || "Chapter")}</span>
            <small class="muted" style="white-space:nowrap">${c.rxCount ? `${c.rxCount} rx · ` : ""}${c.hlCount ? `${c.hlCount} hl · ` : ""}${fmtMinutes((c.words / wpm) * 60)}</small>
          </button>`
        )
        .join("")}
    </div>`,
  });
  m.root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-p]");
    if (b) { m.close(); S.ctx.goTo(+b.dataset.p); }
  });
}

// ---------- Auto-detect suggested character/name pins ----------
function suggestNames() {
  if (!S.ctx) return [];
  const blocks = S.ctx.blocks() || [];
  const text = blocks.slice(0, 600).map((b) => b.textContent).join(" ");
  const counts = {};
  for (const m of text.matchAll(/[a-z,;:]\s+([A-Z][a-z]{2,})/g)) {
    const name = m[1];
    if (STOP_NAMES.has(name)) continue;
    counts[name] = (counts[name] || 0) + 1;
  }
  const pinned = new Set(bookPins().map((p) => p.term.toLowerCase()));
  return Object.entries(counts)
    .filter(([k, n]) => n >= 3 && !pinned.has(k.toLowerCase()))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([k]) => k);
}

function addPin(term) {
  const clean = String(term || "").trim();
  if (!clean || !S.bookId) return;
  const list = bookPins();
  if (list.some((p) => p.term.toLowerCase() === clean.toLowerCase())) return;
  const color = PIN_COLORS[list.length % PIN_COLORS.length];
  S.prefs.pins[S.bookId] = [...list, { term: clean, color }];
  savePrefs();
  applyTextEnhancers();
  updateTriggerDot();
  renderDrawerBody();
  toast(`Pinned “${clean}” across this book.`);
}

function removePin(term) {
  if (!S.bookId) return;
  S.prefs.pins[S.bookId] = bookPins().filter((p) => p.term !== term);
  savePrefs();
  applyTextEnhancers();
  updateTriggerDot();
  renderDrawerBody();
}

// ---------- Studio Floating Drawer ----------
function renderDrawerBody() {
  if (!S.drawer) return;
  const body = $("#rs-bk-body", S.drawer);
  if (!body) return;
  const p = S.prefs;
  $$(".rs-tab", S.drawer).forEach((t) => t.setAttribute("aria-selected", String(t.dataset.tab === S.tab)));

  if (S.tab === "enhance") {
    body.innerHTML = `
      <div class="rs-sec">
        <div class="rs-sec-label">Reading Aids</div>
        <div class="rs-grid-2">
          <button type="button" class="rs-tile" data-act="bionic" aria-pressed="${p.bionic}"><b>Bionic Focus</b><small>Bold fixation anchors</small></button>
          <button type="button" class="rs-tile" data-act="dialogue" aria-pressed="${p.dialogue}"><b>Dialogue Pop</b><small>Tint spoken quotes</small></button>
          <button type="button" class="rs-tile" data-act="hud" aria-pressed="${p.hud}"><b>Pace HUD</b><small>Live WPM &amp; clock ETA</small></button>
          <button type="button" class="rs-tile" data-act="pulse"><b>Chapter Pulse</b><small>Visual pacing bars</small></button>
        </div>
      </div>
      ${
        p.bionic
          ? `<div class="rs-sec">
              <div class="rs-sec-label">Bionic Strength</div>
              <div class="rs-chip-row">
                ${[["light", "Light"], ["med", "Medium"], ["strong", "Strong"]]
                  .map(([v, l]) => `<button type="button" class="rs-chip" data-bio="${v}" aria-pressed="${p.bionicStrength === v}">${l}</button>`)
                  .join("")}
                <button type="button" class="rs-chip" data-act="bionicMuted" aria-pressed="${p.bionicMuted}">Soft tail</button>
              </div>
            </div>`
          : ""
      }
      <div class="rs-sec">
        <div class="rs-sec-label"><span>Focus Spotlight Mask</span><span>${p.mask === "off" ? "Off" : p.maskSize + "px"}</span></div>
        <div class="rs-chip-row" style="margin-bottom:8px">
          ${[["off", "Off"], ["dim", "Dark Mask"], ["warm", "Warm Strip"]]
            .map(([v, l]) => `<button type="button" class="rs-chip" data-mask="${v}" aria-pressed="${p.mask === v}">${l}</button>`)
            .join("")}
        </div>
        ${p.mask !== "off" ? `<div class="rs-slider-row"><label>Band height <strong>${p.maskSize}px</strong></label><input type="range" id="rs-mask-h" min="48" max="220" step="8" value="${p.maskSize}"></div>` : ""}
      </div>
    `;
  } else if (S.tab === "look") {
    body.innerHTML = `
      <div class="rs-sec">
        <div class="rs-sec-label">Paper &amp; Atmosphere</div>
        <div class="rs-grid-2">
          ${TEXTURES.map(([id, title, sub]) => `<button type="button" class="rs-tile" data-tex="${id}" aria-pressed="${p.texture === id}"><b>${title}</b><small>${sub}</small></button>`).join("")}
        </div>
      </div>
      <div class="rs-sec">
        <div class="rs-sec-label">Fine Typography</div>
        <div class="rs-slider-row">
          <label>Letter spacing <strong>${p.letterSpacing ? "+" + (p.letterSpacing / 100).toFixed(2) + "em" : "Normal"}</strong></label>
          <input type="range" id="rs-ls" min="0" max="12" step="1" value="${p.letterSpacing}">
        </div>
        <div class="rs-slider-row">
          <label>Paragraph gap <strong>${p.paraGap}%</strong></label>
          <input type="range" id="rs-pg" min="60" max="220" step="10" value="${p.paraGap}">
        </div>
        <button type="button" class="rs-btn rs-btn-sm" data-act="resetLook" style="width:100%">Reset studio typography</button>
      </div>
    `;
  } else if (S.tab === "notes") {
    const pins = bookPins();
    const suggested = suggestNames();
    const rxs = bookRx();
    body.innerHTML = `
      <div class="rs-sec">
        <div class="rs-sec-label"><span>Quick Margin Reaction</span><span>${rxs.length} saved</span></div>
        <div class="rs-grid-3" style="margin-bottom:8px">
          ${REACTIONS.map(([k, em, lbl]) => `<button type="button" class="rs-tile" data-rx="${k}" style="align-items:center;text-align:center;padding:8px 6px"><span style="font-size:17px">${em}</span><small>${lbl}</small></button>`).join("")}
        </div>
        <button type="button" class="rs-btn rs-btn-sm" data-act="rxBook" style="width:100%">Open Reactions Notebook &amp; Export</button>
      </div>
      <div class="rs-sec">
        <div class="rs-sec-label">Pin Character / Term Highlight</div>
        <div class="rs-input-row" style="margin-bottom:8px">
          <input class="rs-input" id="rs-pin-in" placeholder="Character name or term…" aria-label="Pin word or character">
          <button type="button" class="rs-btn rs-btn-accent rs-btn-sm" id="rs-pin-go">Pin</button>
        </div>
        ${
          pins.length
            ? `<div class="rs-chip-row" style="margin-bottom:8px">${pins
                .map((x) => `<span class="rs-pin-pill"><i style="background:${x.color}"></i>${esc(x.term)}<button type="button" data-unpin="${esc(x.term)}" aria-label="Remove ${esc(x.term)}">×</button></span>`)
                .join("")}</div>`
            : ""
        }
        ${
          suggested.length
            ? `<div class="rs-sec-label" style="margin-top:6px">Detected names</div>
               <div class="rs-chip-row">${suggested.map((n) => `<button type="button" class="rs-chip" data-pin="${esc(n)}">+ ${esc(n)}</button>`).join("")}</div>`
            : ""
        }
      </div>
    `;
  } else if (S.tab === "lab") {
    const sp = getSprintState();
    const mm = String(Math.floor(sp.leftSec / 60)).padStart(2, "0");
    const ss = String(sp.leftSec % 60).padStart(2, "0");
    const circ = 2 * Math.PI * 28;
    const off = circ * (1 - sp.leftSec / Math.max(1, sp.totalSec));
    body.innerHTML = `
      <div class="rs-sec">
        <div class="rs-sec-label">Focus Sprint Timer</div>
        <div class="rs-ring-wrap">
          <div class="rs-ring">
            <svg viewBox="0 0 68 68"><circle class="bg" cx="34" cy="34" r="28"></circle><circle class="fg" id="rs-sp-fg" cx="34" cy="34" r="28" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"></circle></svg>
            <span class="rs-ring-time" id="rs-sp-tm">${mm}:${ss}</span>
          </div>
          <div style="display:grid;gap:6px;flex:1">
            <div class="rs-chip-row">
              ${[15, 25, 45].map((m) => `<button type="button" class="rs-chip" data-spm="${m}">${m}m</button>`).join("")}
            </div>
            <div style="display:flex;gap:6px">
              <button type="button" class="rs-btn rs-btn-accent rs-btn-sm" id="rs-sp-go" style="flex:1">${sp.running ? "Pause" : "Start"}</button>
              <button type="button" class="rs-btn rs-btn-sm" id="rs-sp-rst">Reset</button>
            </div>
          </div>
        </div>
      </div>
      <div class="rs-sec">
        <div class="rs-sec-label">Power Tools</div>
        <div class="rs-grid-2">
          <button type="button" class="rs-tile" data-lab="xray"><b>Reading X-Ray</b><small>Rhythm &amp; dialogue stats</small></button>
          <button type="button" class="rs-tile" data-lab="psearch"><b>Regex Search</b><small>Whole word &amp; context</small></button>
          <button type="button" class="rs-tile" data-lab="deck"><b>Study Deck</b><small>3D flashcards + Anki</small></button>
          <button type="button" class="rs-tile" data-lab="pad"><b>Scratchpad</b><small>Side-by-side notes</small></button>
          <button type="button" class="rs-tile" data-lab="cruise"><b>Cruise Scroll</b><small>Smooth auto-scroller</small></button>
          <button type="button" class="rs-tile" data-lab="back"><b>Jump Back</b><small>Previous reading spot</small></button>
          <button type="button" class="rs-tile" data-lab="mixer" style="grid-column:1/-1"><b>Mood Mixer Studio</b><small>8-track live ambient soundscapes &amp; visualizer</small></button>
        </div>
      </div>
      <div class="rs-sec">
        <div class="rs-sec-label">Zen Atmosphere Canvas</div>
        <div class="rs-chip-row">
          ${[["off", "Off"], ["motes", "Dust Motes"], ["fireflies", "Fireflies"], ["snow", "Soft Snow"]]
            .map(([v, l]) => `<button type="button" class="rs-chip" data-zen="${v}">${l}</button>`)
            .join("")}
        </div>
      </div>
    `;
  }

  // Bind interactive controls
  body.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.lab === "xray") { toggleDrawer(false); openReadingXray(S.ctx); return; }
    if (b.dataset.lab === "psearch") { toggleDrawer(false); openPowerSearch(S.ctx); return; }
    if (b.dataset.lab === "deck") { toggleDrawer(false); openFlashcardDeck(S.ctx, bookRx()); return; }
    if (b.dataset.lab === "pad") { toggleDrawer(false); toggleScratchpad(S.ctx); return; }
    if (b.dataset.lab === "cruise") { toggleDrawer(false); toggleCruise(); return; }
    if (b.dataset.lab === "back") { toggleDrawer(false); jumpBack(S.ctx); return; }
    if (b.dataset.lab === "mixer") { toggleDrawer(false); import("../ambient-mixer.js").then((m) => m.openMoodMixer(true)).catch((err) => toast(err.message)); return; }
    if (b.dataset.zen) { setZenMode(b.dataset.zen !== "off", b.dataset.zen); toast(b.dataset.zen === "off" ? "Zen mode off." : `Zen mode: ${b.dataset.zen}.`); return; }
    if (b.dataset.spm) { startSprint(+b.dataset.spm, updateSprintUI); updateSprintUI(getSprintState()); return; }
    if (b.id === "rs-sp-go") { toggleSprintPause(updateSprintUI); updateSprintUI(getSprintState()); return; }
    if (b.id === "rs-sp-rst") { stopSprint(); updateSprintUI(getSprintState()); return; }
    if (b.dataset.act === "bionic") { S.prefs.bionic = !S.prefs.bionic; savePrefs(); applyTextEnhancers(); }
    else if (b.dataset.act === "bionicMuted") { S.prefs.bionicMuted = !S.prefs.bionicMuted; savePrefs(); applyTextEnhancers(); }
    else if (b.dataset.bio) { S.prefs.bionicStrength = b.dataset.bio; savePrefs(); applyTextEnhancers(); }
    else if (b.dataset.act === "dialogue") { S.prefs.dialogue = !S.prefs.dialogue; savePrefs(); applyTextEnhancers(); }
    else if (b.dataset.act === "hud") { S.prefs.hud = !S.prefs.hud; savePrefs(); syncHud(); }
    else if (b.dataset.act === "pulse") { toggleDrawer(false); openChapterPulse(); return; }
    else if (b.dataset.mask) { S.prefs.mask = b.dataset.mask; savePrefs(); syncMask(); }
    else if (b.dataset.tex) { S.prefs.texture = b.dataset.tex; savePrefs(); applySurfaceAndType(); }
    else if (b.dataset.act === "resetLook") { S.prefs.texture = "none"; S.prefs.letterSpacing = 0; S.prefs.paraGap = 100; savePrefs(); applySurfaceAndType(); }
    else if (b.dataset.rx) { toggleDrawer(false); addReaction(b.dataset.rx); return; }
    else if (b.dataset.act === "rxBook") { toggleDrawer(false); openReactionsNotebook(); return; }
    else if (b.dataset.pin) { addPin(b.dataset.pin); return; }
    else if (b.dataset.unpin) { removePin(b.dataset.unpin); return; }
    else if (b.id === "rs-pin-go") { addPin($("#rs-pin-in", body)?.value); return; }
    updateTriggerDot();
    renderDrawerBody();
  };

  $("#rs-mask-h", body)?.addEventListener("input", (e) => {
    S.prefs.maskSize = +e.target.value;
    savePrefs();
    syncMask();
    renderDrawerBody();
  });
  $("#rs-ls", body)?.addEventListener("input", (e) => {
    S.prefs.letterSpacing = +e.target.value;
    savePrefs();
    applySurfaceAndType();
    updateTriggerDot();
  });
  $("#rs-pg", body)?.addEventListener("input", (e) => {
    S.prefs.paraGap = +e.target.value;
    savePrefs();
    applySurfaceAndType();
    updateTriggerDot();
  });
  $("#rs-pin-in", body)?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); addPin(e.target.value); }
  });
}

function updateSprintUI(sp) {
  if (!S.drawer) return;
  const tm = $("#rs-sp-tm", S.drawer);
  const fg = $("#rs-sp-fg", S.drawer);
  const go = $("#rs-sp-go", S.drawer);
  if (tm) tm.textContent = `${String(Math.floor(sp.leftSec / 60)).padStart(2, "0")}:${String(sp.leftSec % 60).padStart(2, "0")}`;
  if (fg) {
    const circ = 2 * Math.PI * 28;
    fg.style.strokeDashoffset = (circ * (1 - sp.leftSec / Math.max(1, sp.totalSec))).toFixed(1);
  }
  if (go) go.textContent = sp.running ? "Pause" : "Start";
}

export function toggleDrawer(force) {
  const open = force !== undefined ? force : !S.drawer;
  if (!open) {
    S.drawer?.remove();
    S.drawer = null;
    return;
  }
  if (S.drawer) return;
  const d = document.createElement("div");
  d.className = "rs-drawer";
  d.setAttribute("role", "dialog");
  d.setAttribute("aria-label", "Book Reader Studio");
  d.innerHTML = `
    <div class="rs-drawer-head">
      <span class="rs-drawer-title">Reader Studio <span class="rs-badge">3.0</span></span>
      <button type="button" class="rs-btn rs-btn-sm" id="rs-bk-x" aria-label="Close Studio">Done</button>
    </div>
    <div class="rs-tabs" role="tablist">
      <button type="button" class="rs-tab" role="tab" data-tab="enhance" aria-selected="true">Enhance</button>
      <button type="button" class="rs-tab" role="tab" data-tab="look" aria-selected="false">Surfaces</button>
      <button type="button" class="rs-tab" role="tab" data-tab="notes" aria-selected="false">Pin &amp; React</button>
      <button type="button" class="rs-tab" role="tab" data-tab="lab" aria-selected="false">Lab 3.0</button>
    </div>
    <div id="rs-bk-body"></div>
  `;
  document.body.append(d);
  S.drawer = d;
  $("#rs-bk-x", d).onclick = () => toggleDrawer(false);
  d.querySelector(".rs-tabs").onclick = (e) => {
    const t = e.target.closest("[data-tab]");
    if (!t) return;
    S.tab = t.dataset.tab;
    renderDrawerBody();
  };
  renderDrawerBody();
}

export function toggleBionic() {
  S.prefs.bionic = !S.prefs.bionic;
  savePrefs();
  applyTextEnhancers();
  updateTriggerDot();
  renderDrawerBody();
  toast(S.prefs.bionic ? "Bionic Focus on." : "Bionic Focus off.");
}

export function toggleHud() {
  S.prefs.hud = !S.prefs.hud;
  savePrefs();
  syncHud();
  updateTriggerDot();
  renderDrawerBody();
  toast(S.prefs.hud ? "Pace HUD on." : "Pace HUD hidden.");
}

export function detach() {
  detachAll();
  toggleDrawer(false);
  S.hudEl?.remove();
  S.hudEl = null;
  S.maskEl?.remove();
  S.maskEl = null;
  clearInterval(S.timer);
  S.timer = 0;
  if (S.maskHandler) {
    window.removeEventListener("pointermove", S.maskHandler);
    S.maskHandler = null;
  }
  S.ctx = null;
  S.bookId = null;
}

export function attach(ctx) {
  detach();
  S.ctx = ctx;
  S.bookId = ctx.item()?.id || null;
  S.sessionStart = Date.now();
  S.sessionActiveMs = 0;
  S.lastTick = Date.now();
  S.startWords = (ctx.cum() || [])[ctx.pos()] || 0;

  // Apply persisted enhancements cleanly after book layout completes
  setTimeout(() => {
    if (!S.ctx || $("#book")?.hidden) return;
    applySurfaceAndType();
    applyTextEnhancers();
    renderReactionBadges();
    syncMask();
    syncHud();
    updateTriggerDot();
  }, 180);

  return {
    toggleDrawer,
    toggleBionic,
    toggleHud,
    openChapterPulse,
    openReactionsNotebook,
    addReaction,
    reapply: () => {
      applySurfaceAndType();
      applyTextEnhancers();
      renderReactionBadges();
    },
    detach,
  };
}

// --- Merged from bookstudio3.js ---
// Book Studio 3.0+: Reading X-Ray analytics with chapter pacing & export, Focus Sprint Pomodoro
// with streak/history & presets, Zen Mode ambient canvas (motes/fireflies/snow/rain/stars),
// smooth Auto-Scroll Cruise bar with presets & Space pause, 3D Flip Flashcard Deck with
// Leitner mastery & keyboard controls, Regex Power Search with live debounce & recent queries,
// Dual-Pane Markdown Scratchpad with quick formatting & quote insertion, and Breadcrumb Jump History.

const PAD_KEY = "kitsune.bookScratchpad.v1";
const HIST_KEY = "kitsune.bookJumpHistory.v1";
const SEARCH_HIST_KEY = "kitsune.bookSearchHistory.v1";
const FC_MASTERY_KEY = "kitsune.bookFlashcardMastery.v1";
const SPRINT_LOG_KEY = "kitsune.bookSprintLog.v1";

function loadMap(key) {
  try { return JSON.parse(localStorage.getItem(key) || "{}"); } catch { return {}; }
}
function saveMap(key, v) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch {}
}
function loadArr(key) {
  try { const x = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(x) ? x : []; } catch { return []; }
}
function saveArr(key, v) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch {}
}

// ---------- Shared gentle completion chime (Web Audio) ----------
export function playChime() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const t = ac.currentTime + i * 0.13;
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
      osc.connect(g).connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.75);
    });
  } catch {}
}

// ---------- 1. Reading X-Ray Analytics Dashboard ----------
export function openReadingXray(ctx) {
  const blocks = ctx.blocks() || [];
  if (!blocks.length) return toast("This book's text hasn't loaded yet.");
  const it = ctx.item();
  const texts = blocks.map((b) => (b.textContent || "").trim()).filter(Boolean);
  const full = texts.join("\n");
  const words = full.match(/[\p{L}\p{N}’'-]+/gu) || [];
  if (!words.length) return toast("No readable text found.");

  // Dialogue vs Narration ratio
  const dlgMatches = full.match(/[“"][^”"\n]{2,}[”"]/g) || [];
  const dlgWords = dlgMatches.join(" ").split(/\s+/).filter(Boolean).length;
  const dlgPct = Math.min(100, Math.round((dlgWords / Math.max(1, words.length)) * 100));

  // Type-token ratio & average word length (sample up to 25k words for speed)
  const sample = words.slice(0, 25000);
  const uniq = new Set(sample.map((w) => w.toLowerCase())).size;
  const ttr = Math.round((uniq / Math.max(1, sample.length)) * 100);
  const avgLen = (sample.reduce((a, w) => a + w.length, 0) / Math.max(1, sample.length)).toFixed(1);
  const pages = Math.max(1, Math.round(words.length / 250));

  // Chapter lengths summary
  const toc = [...(ctx.toc() || [])].filter((x) => Number.isFinite(x.p)).sort((a, b) => a.p - b.p);
  const cum = ctx.cum?.() || [];
  const totalCum = ctx.total?.() || words.length;
  const chLens = toc.map((t, k) => {
    const end = toc[k + 1]?.p ?? blocks.length;
    const w = Math.max(0, (toc[k + 1] ? cum[end] || totalCum : totalCum) - (cum[t.p] || 0));
    return { label: t.label || `Chapter ${k + 1}`, words: w, p: t.p };
  }).filter((c) => c.words > 0);
  const longestCh = chLens.reduce((a, b) => (!a || b.words > a.words ? b : a), null);
  const shortestCh = chLens.reduce((a, b) => (!a || b.words < a.words ? b : a), null);

  // Sentence rhythm sparkline (32 buckets across the book)
  const buckets = 32;
  const step = Math.max(1, Math.floor(blocks.length / buckets));
  const rhythm = [];
  for (let i = 0; i < buckets; i++) {
    const start = i * step;
    const end = i === buckets - 1 ? blocks.length : Math.min(blocks.length, start + step);
    const slice = blocks.slice(start, end).map((b) => b.textContent || "").join(" ");
    const sents = slice.split(/[.!?…]+/).filter((s) => s.trim().length > 3);
    const wCount = (slice.match(/[\p{L}]+/gu) || []).length;
    const avgSent = sents.length ? wCount / sents.length : 0;
    rhythm.push({ start, avgSent: Math.round(avgSent), pct: Math.round((start / Math.max(1, blocks.length)) * 100) });
  }
  const maxSent = Math.max(...rhythm.map((r) => r.avgSent), 1);
  const minSent = Math.min(...rhythm.map((r) => r.avgSent));
  const avgAllSent = Math.round(rhythm.reduce((a, r) => a + r.avgSent, 0) / Math.max(1, rhythm.length));

  const curPct = Math.round(((ctx.cum()?.[ctx.pos()] || 0) / Math.max(1, ctx.total())) * 100);
  const m = modal({
    title: `Reading X-Ray · ${it?.title || "Book"}`,
    wide: true,
    body: `
      <div class="rs-xray-grid">
        <div class="rs-stat-card"><small>Total words</small><b>${words.length.toLocaleString()}</b></div>
        <div class="rs-stat-card"><small>Est. pages</small><b>${pages.toLocaleString()}</b></div>
        <div class="rs-stat-card"><small>Paragraphs</small><b>${texts.length.toLocaleString()}</b></div>
        <div class="rs-stat-card"><small>Vocab richness</small><b>${ttr}%</b></div>
        <div class="rs-stat-card"><small>Avg word length</small><b>${avgLen} ch</b></div>
        <div class="rs-stat-card"><small>Dialogue share</small><b>${dlgPct}%</b></div>
        <div class="rs-stat-card"><small>Progress</small><b>${curPct}%</b></div>
      </div>
      ${longestCh ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-bottom:14px">
        <button type="button" data-p="${longestCh.p}" style="all:unset;cursor:pointer;padding:10px;border-radius:10px;border:1px solid rgba(127,127,160,.25)">
          <div class="muted" style="font-size:11px">Longest chapter</div>
          <strong style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(longestCh.label)}</strong>
          <small class="muted">${longestCh.words.toLocaleString()} words</small>
        </button>
        <button type="button" data-p="${shortestCh.p}" style="all:unset;cursor:pointer;padding:10px;border-radius:10px;border:1px solid rgba(127,127,160,.25)">
          <div class="muted" style="font-size:11px">Shortest chapter</div>
          <strong style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(shortestCh.label)}</strong>
          <small class="muted">${shortestCh.words.toLocaleString()} words</small>
        </button>
      </div>` : ""}
      <div style="margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px">
          <strong>Dialogue vs. Narration</strong>
          <span class="muted">${dlgPct}% dialogue · ${100 - dlgPct}% narration</span>
        </div>
        <div style="height:10px;border-radius:999px;overflow:hidden;display:flex;background:rgba(127,127,160,.2)">
          <div style="width:${dlgPct}%;background:var(--accent,#e0702f)"></div>
          <div style="flex:1;background:#38bdf8"></div>
        </div>
      </div>
      <div>
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px;flex-wrap:wrap;gap:4px">
          <strong>Sentence Rhythm Heatmap (click any bar to jump)</strong>
          <span class="muted">min ${minSent} · avg ${avgAllSent} · max ${maxSent} w/sent</span>
        </div>
        <div class="rs-spark" id="rs-xr-spark">
          ${rhythm.map((r) => `<button type="button" data-p="${r.start}" title="${r.pct}% into book · ~${r.avgSent} words/sentence"><i style="height:${Math.max(12, Math.round((r.avgSent / maxSent) * 100))}%;${r.pct <= curPct ? "opacity:1" : "opacity:.48"}"></i></button>`).join("")}
        </div>
      </div>
    `,
    actions: `<button class="btn" type="button" id="rs-xr-exp">Export report (.md)</button><button class="btn btn-accent" type="button" data-close>Close</button>`,
  });
  m.root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-p]");
    if (b) { m.close(); recordJump(ctx); ctx.goTo(+b.dataset.p); }
  });
  $("#rs-xr-exp", m.root).onclick = () => {
    const md = `# Reading X-Ray: ${it?.title || "Book"}\n${it?.author ? `by ${it.author}\n` : ""}\n- Words: ${words.length.toLocaleString()} (~${pages} pages)\n- Paragraphs: ${texts.length.toLocaleString()}\n- Vocabulary richness (TTR): ${ttr}%\n- Avg word length: ${avgLen} chars\n- Dialogue share: ${dlgPct}%\n- Avg sentence length: ${avgAllSent} words (min ${minSent}, max ${maxSent})\n- Progress: ${curPct}%\n${longestCh ? `- Longest chapter: ${longestCh.label} (${longestCh.words.toLocaleString()} w)\n- Shortest chapter: ${shortestCh.label} (${shortestCh.words.toLocaleString()} w)\n` : ""}`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([md], { type: "text/markdown;charset=utf-8" }));
    a.download = `${String(it?.title || "book").replace(/[^\w\s-]/g, "").slice(0, 36)}-xray.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    toast("Exported X-Ray report.");
  };
}

// ---------- 2. Regex Power Search ----------
export function openPowerSearch(ctx) {
  const blocks = ctx.blocks() || [];
  if (!blocks.length) return toast("Book text not ready yet.");
  const toc = [...(ctx.toc() || [])].filter((x) => Number.isFinite(x.p)).sort((a, b) => a.p - b.p);
  const chapterAt = (p) => {
    let lbl = "";
    for (const c of toc) if (c.p <= p) lbl = c.label || "";
    return lbl;
  };
  const chOpts = toc.map((t, k) => ({
    label: t.label || `Chapter ${k + 1}`,
    start: t.p,
    end: toc[k + 1]?.p ?? blocks.length,
  }));
  const recent = loadArr(SEARCH_HIST_KEY);
  let lastHits = [];

  const m = modal({
    title: "Power Search (Regex & Whole Word)",
    wide: true,
    body: `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <input class="field" id="rs-ps-q" type="text" placeholder="Search phrase or regex (e.g. lantern|shadow)…" style="flex:1;min-width:180px">
        <select class="field" id="rs-ps-ch" style="width:auto;max-width:190px" aria-label="Limit to chapter">
          <option value="">All chapters</option>
          ${chOpts.map((c, i) => `<option value="${i}">${esc(c.label.slice(0, 34))}</option>`).join("")}
        </select>
        <button class="btn btn-accent" type="button" id="rs-ps-go">Find</button>
      </div>
      <div class="chips" style="margin-bottom:6px">
        <label class="chip" style="cursor:pointer"><input type="checkbox" id="rs-ps-re" style="margin-right:5px">Regex</label>
        <label class="chip" style="cursor:pointer"><input type="checkbox" id="rs-ps-ww" style="margin-right:5px">Whole word</label>
        <label class="chip" style="cursor:pointer"><input type="checkbox" id="rs-ps-cs" style="margin-right:5px">Case sensitive</label>
        <span class="muted" id="rs-ps-cnt" style="align-self:center;font-size:12px;margin-left:auto"></span>
      </div>
      ${recent.length ? `<div class="chips" id="rs-ps-rec" style="margin-bottom:8px"><small class="muted" style="align-self:center">Recent:</small>${recent.slice(0, 6).map((r) => `<button type="button" class="chip" data-rq="${esc(r)}">${esc(r)}</button>`).join("")}</div>` : ""}
      <div class="rs-match-list" id="rs-ps-res"><p class="muted" style="margin:10px 0">Type a query — results update live.</p></div>
    `,
    actions: `<button class="btn" type="button" id="rs-ps-exp">Export matches (.csv)</button><button class="btn" type="button" data-close>Close</button>`,
  });

  const rememberQuery = (q) => {
    const clean = q.trim();
    if (clean.length < 2) return;
    const next = [clean, ...loadArr(SEARCH_HIST_KEY).filter((x) => x !== clean)].slice(0, 8);
    saveArr(SEARCH_HIST_KEY, next);
  };

  const run = (save = false) => {
    const q = $("#rs-ps-q", m.root).value;
    const res = $("#rs-ps-res", m.root);
    const cnt = $("#rs-ps-cnt", m.root);
    if (!q.trim()) {
      res.innerHTML = `<p class="muted">Enter a search term.</p>`;
      cnt.textContent = "";
      lastHits = [];
      return;
    }
    if (save) rememberQuery(q);
    const isRe = $("#rs-ps-re", m.root).checked;
    const ww = $("#rs-ps-ww", m.root).checked;
    const cs = $("#rs-ps-cs", m.root).checked;
    const chVal = $("#rs-ps-ch", m.root).value;
    const range = chVal !== "" && chOpts[Number(chVal)] ? chOpts[Number(chVal)] : { start: 0, end: blocks.length };
    let re;
    try {
      const body = isRe ? q : q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      re = new RegExp(ww ? `\\b(?:${body})\\b` : body, cs ? "g" : "gi");
    } catch (e) {
      res.innerHTML = `<p class="muted">Invalid regex: ${esc(e.message)}</p>`;
      cnt.textContent = "";
      lastHits = [];
      return;
    }
    const hits = [];
    for (let i = range.start; i < range.end && hits.length < 200; i++) {
      const txt = (blocks[i].textContent || "").trim();
      if (!txt) continue;
      re.lastIndex = 0;
      const match = re.exec(txt);
      if (!match) continue;
      const start = Math.max(0, match.index - 45);
      const end = Math.min(txt.length, match.index + match[0].length + 65);
      const pre = esc(txt.slice(start, match.index));
      const mid = esc(match[0]);
      const post = esc(txt.slice(match.index + match[0].length, end));
      hits.push({
        i,
        ch: chapterAt(i),
        raw: txt.slice(start, end),
        snippet: `${start > 0 ? "…" : ""}${pre}<mark>${mid}</mark>${post}${end < txt.length ? "…" : ""}`,
      });
    }
    lastHits = hits;
    const chCount = new Set(hits.map((h) => h.ch).filter(Boolean)).size;
    cnt.textContent = `${hits.length}${hits.length >= 200 ? "+" : ""} match${hits.length === 1 ? "" : "es"}${chCount ? ` in ${chCount} ch` : ""}`;
    res.innerHTML = hits.length
      ? hits.map((h) => `<button type="button" class="rs-match-item" data-p="${h.i}"><small class="muted">${esc(h.ch || "Body")} · ¶${h.i + 1}</small><span>${h.snippet}</span></button>`).join("")
      : `<p class="muted">No matches found.</p>`;
  };

  let deb = 0;
  $("#rs-ps-q", m.root).addEventListener("input", () => {
    clearTimeout(deb);
    deb = setTimeout(() => run(false), 180);
  });
  ["rs-ps-re", "rs-ps-ww", "rs-ps-cs", "rs-ps-ch"].forEach((id) => $("#" + id, m.root).addEventListener("change", () => run(false)));
  $("#rs-ps-go", m.root).onclick = () => run(true);
  $("#rs-ps-q", m.root).addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); run(true); } });
  $("#rs-ps-rec", m.root)?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-rq]");
    if (!b) return;
    $("#rs-ps-q", m.root).value = b.dataset.rq;
    run(true);
  });
  $("#rs-ps-res", m.root).onclick = (e) => {
    const b = e.target.closest("[data-p]");
    if (b) { m.close(); recordJump(ctx); ctx.goTo(+b.dataset.p); }
  };
  $("#rs-ps-exp", m.root).onclick = () => {
    if (!lastHits.length) return toast("Run a search with matches first.");
    const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [["Paragraph", "Chapter", "Excerpt"], ...lastHits.map((h) => [h.i + 1, h.ch || "", h.raw])].map((r) => r.map(q).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `${String(ctx.item()?.title || "book").replace(/[^\w\s-]/g, "").slice(0, 36)}-search.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    toast(`Exported ${lastHits.length} matches.`);
  };
  setTimeout(() => $("#rs-ps-q", m.root)?.focus(), 40);
}

// ---------- 3. 3D Flip Flashcard Study Deck (with Leitner mastery & shortcuts) ----------
export function openFlashcardDeck(ctx, reactions = []) {
  const bookId = ctx?.item()?.id || "default";
  const allMastery = loadMap(FC_MASTERY_KEY);
  const mastery = allMastery[bookId] || {};
  const saveMastery = () => {
    const cur = loadMap(FC_MASTERY_KEY);
    cur[bookId] = mastery;
    saveMap(FC_MASTERY_KEY, cur);
  };

  const baseCards = [
    ...(ctx.hls?.() || []).map((h, i) => ({
      id: `hl-${h.p || 0}-${i}`,
      front: h.text || "",
      back: h.note || `Highlight at paragraph ${(h.p || 0) + 1}`,
      tag: "Highlight",
      source: "hl",
      p: h.p || 0,
    })),
    ...(reactions || []).map((r, i) => ({
      id: `rx-${r.p || 0}-${i}`,
      front: r.snip || `${r.emoji} ${r.label}`,
      back: r.note || `${r.emoji} ${r.label} reaction`,
      tag: `${r.emoji} ${r.label}`,
      source: "rx",
      p: r.p || 0,
    })),
  ];
  if (!baseCards.length) return toast("Add a highlight or margin reaction first to build a study deck.");

  let filter = "all"; // all | review | mastered
  let cards = [...baseCards];
  let idx = 0;
  let flipped = false;

  const m = modal({
    title: `Study Deck (${baseCards.length} cards)`,
    wide: true,
    body: `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <div class="chips" id="rs-fc-flt">
          <button type="button" class="chip" data-ff="all" aria-pressed="true">All (${baseCards.length})</button>
          <button type="button" class="chip" data-ff="review" aria-pressed="false">Needs review</button>
          <button type="button" class="chip" data-ff="mastered" aria-pressed="false">Mastered</button>
        </div>
        <span class="muted" style="font-size:12px" id="rs-fc-score"></span>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:12px" class="muted">
        <span id="rs-fc-pos"></span>
        <span>Space flip · ←/→ move · 1 again · 2 mastered</span>
      </div>
      <div class="rs-deck-stage">
        <div class="rs-flashcard" id="rs-fc-card" tabindex="0" role="button" aria-label="Flip flashcard">
          <div class="rs-face front"><span class="rs-face-k" id="rs-fc-tag"></span><div id="rs-fc-front" style="font-size:15px;line-height:1.5"></div><small class="muted">Click card or press Space to flip</small></div>
          <div class="rs-face back"><span class="rs-face-k">Note / Context</span><div id="rs-fc-back" style="font-size:15px;line-height:1.5"></div></div>
        </div>
      </div>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
        <button class="btn" type="button" id="rs-fc-prev">← Prev</button>
        <button class="btn" type="button" id="rs-fc-again">Review again (1)</button>
        <button class="btn btn-accent" type="button" id="rs-fc-got">Mastered ✓ (2)</button>
        <button class="btn" type="button" id="rs-fc-jump">Jump to spot</button>
        <button class="btn" type="button" id="rs-fc-shuf">Shuffle</button>
      </div>
    `,
    actions: `<button class="btn" type="button" id="rs-fc-json">Export JSON</button><button class="btn" type="button" id="rs-fc-tsv">Export Anki TSV</button><button class="btn" type="button" data-close>Close</button>`,
  });

  const applyFilter = () => {
    cards = baseCards.filter((c) => {
      const box = mastery[c.id] || 0;
      if (filter === "mastered") return box >= 2;
      if (filter === "review") return box < 2;
      return true;
    });
    if (!cards.length) cards = [...baseCards];
    idx = Math.min(idx, cards.length - 1);
    draw();
  };

  const draw = () => {
    const masteredCnt = baseCards.filter((c) => (mastery[c.id] || 0) >= 2).length;
    $("#rs-fc-score", m.root).textContent = `Mastered: ${masteredCnt}/${baseCards.length}`;
    const c = cards[idx];
    flipped = false;
    $("#rs-fc-card", m.root).classList.remove("flipped");
    $("#rs-fc-pos", m.root).textContent = `Card ${idx + 1} of ${cards.length}`;
    $("#rs-fc-tag", m.root).textContent = `${c.tag}${(mastery[c.id] || 0) >= 2 ? " · ✓ Mastered" : ""}`;
    $("#rs-fc-front", m.root).textContent = `“${c.front.slice(0, 280)}${c.front.length > 280 ? "…" : ""}”`;
    $("#rs-fc-back", m.root).textContent = c.back;
  };
  const flip = () => { flipped = !flipped; $("#rs-fc-card", m.root).classList.toggle("flipped", flipped); };
  const markAgain = () => { mastery[cards[idx].id] = 0; saveMastery(); idx = (idx + 1) % cards.length; applyFilter(); };
  const markGot = () => { mastery[cards[idx].id] = Math.min(5, (mastery[cards[idx].id] || 0) + 2); saveMastery(); idx = (idx + 1) % cards.length; applyFilter(); };

  $("#rs-fc-card", m.root).onclick = flip;
  $("#rs-fc-prev", m.root).onclick = () => { idx = (idx - 1 + cards.length) % cards.length; draw(); };
  $("#rs-fc-again", m.root).onclick = markAgain;
  $("#rs-fc-got", m.root).onclick = markGot;
  $("#rs-fc-jump", m.root).onclick = () => { const p = cards[idx]?.p; m.close(); if (Number.isFinite(p)) { recordJump(ctx); ctx.goTo(p); } };
  $("#rs-fc-shuf", m.root).onclick = () => { cards = [...cards].sort(() => Math.random() - 0.5); idx = 0; draw(); toast("Deck shuffled."); };
  $("#rs-fc-flt", m.root).onclick = (e) => {
    const b = e.target.closest("[data-ff]");
    if (!b) return;
    filter = b.dataset.ff;
    idx = 0;
    [...b.parentNode.children].forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    applyFilter();
  };
  $("#rs-fc-tsv", m.root).onclick = () => {
    const tsv = baseCards.map((c) => `${c.front.replace(/\s+/g, " ")}\t${c.back.replace(/\s+/g, " ")}\t${c.tag}`).join("\n");
    const url = URL.createObjectURL(new Blob([tsv], { type: "text/tab-separated-values" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${String(ctx.item()?.title || "book").replace(/[^\w\s-]/g, "").slice(0, 36)}-anki.tsv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast("Exported Anki-ready TSV.");
  };
  $("#rs-fc-json", m.root).onclick = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(baseCards.map((c) => ({ ...c, mastery: mastery[c.id] || 0 })), null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${String(ctx.item()?.title || "book").replace(/[^\w\s-]/g, "").slice(0, 36)}-deck.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast("Exported deck JSON.");
  };
  const onKey = (e) => {
    if (!m.root.isConnected) return document.removeEventListener("keydown", onKey);
    if (e.code === "Space") { e.preventDefault(); flip(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); idx = (idx - 1 + cards.length) % cards.length; draw(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); idx = (idx + 1) % cards.length; draw(); }
    else if (e.key === "1") markAgain();
    else if (e.key === "2") markGot();
  };
  document.addEventListener("keydown", onKey);
  draw();
}

// ---------- 4. Zen Mode + Ambient Atmosphere Canvas ----------
let zenState = { on: false, kind: "motes", canvas: null, raf: 0 };

export function setZenMode(on, kind = "motes") {
  zenState.on = on;
  zenState.kind = kind;
  const root = $("#book");
  root?.classList.toggle("rs-zen-mode", !!on);
  cancelAnimationFrame(zenState.raf);
  zenState.canvas?.remove();
  zenState.canvas = null;
  if (!on || kind === "none" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const c = document.createElement("canvas");
  c.className = "rs-zen-canvas";
  document.body.append(c);
  zenState.canvas = c;
  const g = c.getContext("2d");
  const resize = () => { c.width = window.innerWidth; c.height = window.innerHeight; };
  resize();
  window.addEventListener("resize", resize);

  const count = kind === "rain" ? 75 : kind === "snow" ? 60 : kind === "stars" ? 65 : kind === "fireflies" ? 30 : 44;
  const pts = Array.from({ length: count }, () => ({
    x: Math.random() * c.width,
    y: Math.random() * c.height,
    r: kind === "snow" ? 1.2 + Math.random() * 2.4 : kind === "fireflies" ? 1.6 + Math.random() * 2.6 : kind === "stars" ? 0.8 + Math.random() * 1.6 : 0.8 + Math.random() * 1.8,
    vx: kind === "rain" ? -1.1 : (Math.random() - 0.5) * (kind === "snow" ? 0.5 : kind === "stars" ? 0.04 : 0.35),
    vy: kind === "rain" ? 8 + Math.random() * 5 : kind === "snow" ? 0.4 + Math.random() * 0.9 : kind === "stars" ? 0.02 : (Math.random() - 0.5) * 0.35,
    ph: Math.random() * Math.PI * 2,
  }));

  const tick = (t) => {
    if (!zenState.on || $("#book")?.hidden) { setZenMode(false); window.removeEventListener("resize", resize); return; }
    g.clearRect(0, 0, c.width, c.height);
    for (const p of pts) {
      p.x += p.vx + (kind === "snow" ? Math.sin(t / 1200 + p.ph) * 0.25 : 0);
      p.y += p.vy;
      if (p.x < -10) p.x = c.width + 10;
      if (p.x > c.width + 10) p.x = -10;
      if (p.y < -10) p.y = c.height + 10;
      if (p.y > c.height + 10) p.y = -10;
      const pulse = 0.45 + 0.45 * Math.sin(t / (kind === "fireflies" ? 680 : kind === "stars" ? 1100 : 1800) + p.ph);
      if (kind === "rain") {
        g.strokeStyle = `rgba(180, 210, 255, ${(pulse * 0.28).toFixed(2)})`;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x - 2.4, p.y + 16);
        g.stroke();
        continue;
      }
      g.fillStyle = kind === "fireflies"
        ? `rgba(255, 224, 115, ${pulse.toFixed(2)})`
        : kind === "snow"
        ? `rgba(235, 245, 255, ${(pulse * 0.65).toFixed(2)})`
        : kind === "stars"
        ? `rgba(255, 250, 230, ${(pulse * 0.55).toFixed(2)})`
        : `rgba(255, 232, 195, ${(pulse * 0.32).toFixed(2)})`;
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      g.fill();
    }
    zenState.raf = requestAnimationFrame(tick);
  };
  zenState.raf = requestAnimationFrame(tick);
}

// ---------- 5. Smooth Auto-Scroll Cruise Mini-Bar ----------
let cruise = { on: false, paused: false, speed: 1, raf: 0, el: null, last: 0, keyFn: null };

export function toggleCruise(force) {
  const start = force !== undefined ? force : !cruise.on;
  if (!start) {
    cruise.on = false;
    cancelAnimationFrame(cruise.raf);
    if (cruise.keyFn) { document.removeEventListener("keydown", cruise.keyFn); cruise.keyFn = null; }
    cruise.el?.remove();
    cruise.el = null;
    return;
  }
  if (cruise.on) return;
  cruise.on = true;
  cruise.paused = false;
  cruise.last = performance.now();
  const bar = document.createElement("div");
  bar.className = "rs-cruise";
  bar.innerHTML = `
    <button type="button" class="rs-btn rs-btn-sm" id="rs-cr-pp">Pause</button>
    <button type="button" class="rs-btn rs-btn-sm" id="rs-cr-dn">−</button>
    <span id="rs-cr-sp">${cruise.speed.toFixed(1)}×</span>
    <button type="button" class="rs-btn rs-btn-sm" id="rs-cr-up">+</button>
    ${[0.5, 1, 1.5, 2].map((s) => `<button type="button" class="rs-btn rs-btn-sm" data-cr-p="${s}" title="Set speed ${s}×">${s}×</button>`).join("")}
    <button type="button" class="rs-btn rs-btn-sm" id="rs-cr-x">×</button>
  `;
  document.body.append(bar);
  cruise.el = bar;
  const setPaused = (p) => { cruise.paused = p; $("#rs-cr-pp", bar).textContent = p ? "Resume" : "Pause"; };
  const setSpeed = (s) => { cruise.speed = Math.max(0.3, Math.min(3.5, +s.toFixed(1))); $("#rs-cr-sp", bar).textContent = `${cruise.speed.toFixed(1)}×`; };
  $("#rs-cr-pp", bar).onclick = () => setPaused(!cruise.paused);
  $("#rs-cr-dn", bar).onclick = () => setSpeed(cruise.speed - 0.2);
  $("#rs-cr-up", bar).onclick = () => setSpeed(cruise.speed + 0.2);
  bar.querySelectorAll("[data-cr-p]").forEach((b) => (b.onclick = () => setSpeed(Number(b.dataset.crP))));
  $("#rs-cr-x", bar).onclick = () => toggleCruise(false);
  cruise.keyFn = (e) => {
    if (e.target.closest("input, textarea, select")) return;
    if (e.code === "Space" && cruise.on) { e.preventDefault(); setPaused(!cruise.paused); }
  };
  document.addEventListener("keydown", cruise.keyFn);

  const step = (now) => {
    if (!cruise.on || $("#book")?.hidden) { toggleCruise(false); return; }
    const dt = Math.min(64, now - cruise.last);
    cruise.last = now;
    if (!cruise.paused) {
      const sc = $("#b-scroll");
      if (sc) sc.scrollTop += (dt / 1000) * 48 * cruise.speed;
    }
    cruise.raf = requestAnimationFrame(step);
  };
  cruise.raf = requestAnimationFrame(step);
}

// ---------- 6. Dual-Pane Persistent Scratchpad ----------
let padEl = null;

export function toggleScratchpad(ctx, force) {
  const open = force !== undefined ? force : !padEl;
  if (!open) { padEl?.remove(); padEl = null; return; }
  if (padEl || !ctx) return;
  const it = ctx.item();
  const bookId = it?.id || "default";
  const all = loadMap(PAD_KEY);

  const p = document.createElement("aside");
  p.className = "rs-pad";
  p.setAttribute("aria-label", "Reading Scratchpad");
  p.innerHTML = `
    <div class="rs-pad-head">
      <span>Scratchpad · ${esc((it?.title || "Notes").slice(0, 22))}</span>
      <button type="button" class="rs-btn rs-btn-sm" id="rs-pad-x">×</button>
    </div>
    <div style="display:flex;gap:4px;padding:6px 10px;border-bottom:1px solid rgba(127,127,160,.2);flex-wrap:wrap">
      <button type="button" class="rs-btn rs-btn-sm" data-md="## " title="Heading">H2</button>
      <button type="button" class="rs-btn rs-btn-sm" data-md="**bold**" title="Bold"><b>B</b></button>
      <button type="button" class="rs-btn rs-btn-sm" data-md="> " title="Quote">“”</button>
      <button type="button" class="rs-btn rs-btn-sm" data-md="- " title="Bullet">•</button>
      <button type="button" class="rs-btn rs-btn-sm" id="rs-pad-spot" title="Insert current spot">% Spot</button>
    </div>
    <textarea id="rs-pad-ta" placeholder="Capture thoughts, theories, quotes, character trees… (auto-saves as you type)"></textarea>
    <div class="rs-pad-foot">
      <span id="rs-pad-wc">0 words</span>
      <div style="display:flex;gap:4px">
        <button type="button" class="rs-btn rs-btn-sm" id="rs-pad-cp">Copy</button>
        <button type="button" class="rs-btn rs-btn-sm" id="rs-pad-exp">Export .md</button>
      </div>
    </div>
  `;
  document.body.append(p);
  padEl = p;
  const ta = $("#rs-pad-ta", p);
  const wc = $("#rs-pad-wc", p);
  ta.value = all[bookId] || "";
  const persist = () => {
    const cur = loadMap(PAD_KEY);
    cur[bookId] = ta.value;
    saveMap(PAD_KEY, cur);
    const n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
    wc.textContent = `${n} word${n === 1 ? "" : "s"} · ${ta.value.length} ch`;
  };
  persist();
  ta.oninput = persist;
  p.querySelectorAll("[data-md]").forEach((btn) => {
    btn.onclick = () => {
      const ins = btn.dataset.md;
      const start = ta.selectionStart ?? ta.value.length;
      const end = ta.selectionEnd ?? start;
      ta.setRangeText(ins, start, end, "end");
      ta.focus();
      persist();
    };
  });
  $("#rs-pad-spot", p).onclick = () => {
    const pct = ctx.total?.() ? Math.round(((ctx.cum?.()[ctx.pos()] || 0) / ctx.total()) * 100) : 0;
    const sel = window.getSelection()?.toString().trim();
    const stamp = sel ? `\n> ${sel.slice(0, 260)}\n_(${pct}%)_\n` : `\n### Note @ ${pct}%\n`;
    ta.setRangeText(stamp, ta.selectionStart ?? ta.value.length, ta.selectionEnd ?? ta.value.length, "end");
    ta.focus();
    persist();
  };
  $("#rs-pad-cp", p).onclick = () => navigator.clipboard?.writeText(ta.value).then(() => toast("Copied notes."), () => toast("Couldn't copy."));
  $("#rs-pad-x", p).onclick = () => toggleScratchpad(ctx, false);
  $("#rs-pad-exp", p).onclick = () => {
    const url = URL.createObjectURL(new Blob([`# ${it?.title || "Notes"}\n\n${ta.value}\n`], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${String(it?.title || "notes").replace(/[^\w\s-]/g, "").slice(0, 36)}-notes.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast("Exported scratchpad.");
  };
}

// ---------- 7. Focus Sprint Timer (unified with global focus.js) ----------
let unsubSprint = null;
export function getSprintState() {
  const st = getFocusState();
  return {
    totalSec: st.totalSec || 25 * 60,
    leftSec: st.active ? st.leftSec : (st.totalSec || 25 * 60),
    running: st.running,
    paused: st.paused,
    completedCount: st.completedCount,
    totalMinutes: st.totalMinutes,
  };
}
export function startSprint(mins = 25, onTick) {
  unsubSprint?.();
  if (onTick) unsubSprint = onFocusTick(() => onTick(getSprintState()));
  startFocus(mins);
}
export function toggleSprintPause(onTick) {
  unsubSprint?.();
  if (onTick) unsubSprint = onFocusTick(() => onTick(getSprintState()));
  toggleFocusPause();
}
export function stopSprint() {
  stopFocus();
  unsubSprint?.();
  unsubSprint = null;
}

// ---------- 8. Jump History Breadcrumbs ----------
export function recordJump(ctx) {
  const id = ctx?.item()?.id;
  if (!id) return;
  const all = loadMap(HIST_KEY);
  const list = Array.isArray(all[id]) ? all[id] : [];
  const p = ctx.pos();
  if (list[0] === p) return;
  all[id] = [p, ...list.filter((x) => x !== p)].slice(0, 20);
  saveMap(HIST_KEY, all);
}
export function jumpBack(ctx) {
  const id = ctx?.item()?.id;
  if (!id) return toast("No jump history yet.");
  const all = loadMap(HIST_KEY);
  const list = Array.isArray(all[id]) ? all[id] : [];
  if (!list.length) return toast("No previous spot saved.");
  const prev = list.shift();
  all[id] = list;
  saveMap(HIST_KEY, all);
  ctx.goTo(prev);
  toast(`Jumped back to paragraph ${prev + 1}.`);
}
export function openJumpHistory(ctx) {
  const id = ctx?.item()?.id;
  const all = loadMap(HIST_KEY);
  const list = id && Array.isArray(all[id]) ? all[id] : [];
  if (!list.length) return toast("No jump breadcrumbs saved yet.");
  const blocks = ctx.blocks?.() || [];
  const cum = ctx.cum?.() || [];
  const total = ctx.total?.() || 1;
  const m = modal({
    title: `Jump History (${list.length})`,
    body: `<div id="jh-l" style="display:grid;gap:4px;max-height:55vh;overflow:auto">${list.map((p) => {
      const pct = Math.round(((cum[p] || 0) / Math.max(1, total)) * 100);
      const snip = (blocks[p]?.textContent || "").trim().slice(0, 95);
      return `<button type="button" data-p="${p}" style="all:unset;cursor:pointer;display:grid;gap:2px;padding:8px 10px;border-radius:8px;border:1px solid rgba(127,127,160,.22)"><strong style="font-size:12.5px">¶${p + 1} · ${pct}%</strong><small class="muted">${esc(snip)}${snip.length >= 95 ? "…" : ""}</small></button>`;
    }).join("")}</div>`,
    actions: `<button class="btn" type="button" id="jh-clr">Clear history</button><button class="btn btn-accent" type="button" data-close>Close</button>`,
  });
  $("#jh-l", m.root).onclick = (e) => {
    const b = e.target.closest("[data-p]");
    if (b) { m.close(); ctx.goTo(+b.dataset.p); }
  };
  $("#jh-clr", m.root).onclick = () => {
    const cur = loadMap(HIST_KEY);
    delete cur[id];
    saveMap(HIST_KEY, cur);
    m.close();
    toast("Cleared jump history.");
  };
}

export function detachAll() {
  setZenMode(false);
  toggleCruise(false);
  toggleScratchpad(null, false);
  unsubSprint?.();
  unsubSprint = null;
}
