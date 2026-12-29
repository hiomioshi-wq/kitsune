// Resurfacing & Quote Card Studio: your old highlights return gently over time,
// with inline reflections, filters, keyboard shortcuts, and high-DPI PNG share cards.
import { $, esc, icon, modal, toast, today } from "./util.js";
import { kvGet, kvSet, getItem, coverSrc } from "./store.js";

const keyOf = (h) => `${h.it.id}:${h.p}:${(h.text || "").slice(0, 40)}`;
const HL_COLORS = { yellow: "#e8c34a", green: "#6fbf6f", blue: "#6f9fe0", pink: "#e07aa5" };
const HL_NAMES = { yellow: "Amber", green: "Sage", blue: "Sky", pink: "Rose" };

const CARD_THEMES = [
  { id: "ink", name: "Midnight Ink", bg1: "#12152b", bg2: "#1f2447", fg: "#f4f2ec", sub: "#b8bcd9", accent: "#e8a85e", rule: "rgba(232,168,94,0.35)" },
  { id: "parchment", name: "Warm Parchment", bg1: "#f7f1e3", bg2: "#eadfc8", fg: "#2a231c", sub: "#6f5d4b", accent: "#b85a2e", rule: "rgba(184,90,46,0.28)" },
  { id: "sakura", name: "Sakura Dusk", bg1: "#2e1f33", bg2: "#4d2c43", fg: "#fdf0f4", sub: "#e3becd", accent: "#ff9ebb", rule: "rgba(255,158,187,0.34)" },
  { id: "lantern", name: "Forest Lantern", bg1: "#11241f", bg2: "#1f3e34", fg: "#eef6f0", sub: "#a7c8b8", accent: "#f2c166", rule: "rgba(242,193,102,0.34)" },
  { id: "frost", name: "Winter Frost", bg1: "#e6eef8", bg2: "#cfddf0", fg: "#18253a", sub: "#4d6485", accent: "#396cb0", rule: "rgba(57,108,176,0.28)" },
];

export async function allHighlights() {
  const hl = await kvGet("highlights", {}), out = [];
  for (const [id, list] of Object.entries(hl)) {
    const it = getItem(id);
    if (it) for (const h of list) if (h.text?.trim()) out.push({ it, ...h });
  }
  return out;
}

const memo = async () => ({ ...((await kvGet("recall", {})) || {}) });
let chain = Promise.resolve();
function mark(h, patch) {
  chain = chain.then(async () => {
    const m = await memo();
    m[keyOf(h)] = { ...(m[keyOf(h)] || {}), ...patch };
    await kvSet("recall", { ...m });
  }).catch(() => {});
  return chain;
}

function rank(list, m) {
  const now = Date.now();
  return list.map((h) => {
    const r = m[keyOf(h)] || {}, seen = r.seen || 0, gap = (now - seen) / 86400_000;
    return { h, score: (r.less ? (gap > 30 ? 1 : 0) : 1) * (seen ? Math.min(gap, 365) : 400) + Math.random() };
  }).sort((a, b) => b.score - a.score).map((x) => x.h);
}

async function saveNoteOnHighlight(h, nextNote) {
  const hl = (await kvGet("highlights", {})) || {};
  const list = Array.isArray(hl[h.it.id]) ? [...hl[h.it.id]] : [];
  const idx = list.findIndex((x) => x.p === h.p && (x.text || "") === (h.text || ""));
  if (idx < 0) return false;
  list[idx] = { ...list[idx], note: nextNote };
  hl[h.it.id] = list;
  await kvSet("highlights", hl);
  h.note = nextNote;
  return true;
}

async function bumpEchoToday() {
  const m = await memo();
  const day = today();
  const cur = m.__echo?.day === day ? (m.__echo.count || 0) : 0;
  m.__echo = { day, count: cur + 1 };
  await kvSet("recall", m);
  return m.__echo.count;
}

export async function todaysHighlight(skip = 0) {
  const list = await allHighlights();
  if (!list.length) return null;
  const m = await memo(), day = today(), pinned = m.__today;
  if (!skip && pinned?.day === day) {
    const h = list.find((x) => keyOf(x) === pinned.k);
    if (h) return { h, total: list.length, echoes: m.__echo?.day === day ? (m.__echo.count || 0) : 0 };
  }
  const h = rank(list.filter((x) => keyOf(x) !== pinned?.k || list.length === 1), m)[0];
  await mark(h, { seen: Date.now() });
  chain = chain.then(async () => {
    const m2 = await memo();
    m2.__today = { day, k: keyOf(h) };
    await kvSet("recall", m2);
  }).catch(() => {});
  await chain;
  return { h, total: list.length, echoes: m.__echo?.day === day ? (m.__echo.count || 0) : 0 };
}

const quoteHtml = (h) => `<blockquote class="rc-quote c-${esc(h.color || "yellow")}">${esc(h.text.length > 420 ? h.text.slice(0, 420) + "…" : h.text)}</blockquote>
  ${h.note ? `<p class="rc-note">${icon("edit")}${esc(h.note)}</p>` : ""}
  <p class="rc-src"><strong>${esc(h.it.title)}</strong>${h.it.author ? ` · ${esc(h.it.author)}` : ""}${h.created ? ` · highlighted ${new Date(h.created * 1000).toLocaleDateString(undefined, { month: "short", year: "numeric" })}` : ""}</p>`;

const openAt = async (h) => (await import("./views/common.js")).openItem(h.it, h.it.type === "book" ? { para: h.p } : { from: h.p });

function wrapLines(ctx, text, maxW) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawQuoteCard(canvas, { text, note, title, author }, theme) {
  const W = 1080, H = 1080;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, theme.bg1);
  grad.addColorStop(1, theme.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative border & corner glow
  const glow = ctx.createRadialGradient(W * 0.85, H * 0.14, 20, W * 0.85, H * 0.14, 420);
  glow.addColorStop(0, theme.rule);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = theme.rule;
  ctx.lineWidth = 2;
  ctx.strokeRect(52, 52, W - 104, H - 104);

  // Opening quote mark
  ctx.fillStyle = theme.accent;
  ctx.font = '700 120px Georgia, "Times New Roman", serif';
  ctx.textBaseline = "top";
  ctx.fillText("“", 96, 86);

  // Body text (auto-scales for long quotes)
  const clean = String(text || "").replace(/\s+/g, " ").trim().slice(0, 520);
  let fontSize = clean.length > 320 ? 34 : clean.length > 200 ? 40 : clean.length > 120 ? 46 : 54;
  ctx.fillStyle = theme.fg;
  ctx.font = `italic 400 ${fontSize}px Georgia, "Literata", serif`;
  let lines = wrapLines(ctx, clean, W - 208);
  while (lines.length > 9 && fontSize > 26) {
    fontSize -= 2;
    ctx.font = `italic 400 ${fontSize}px Georgia, "Literata", serif`;
    lines = wrapLines(ctx, clean, W - 208);
  }
  const lineH = fontSize * 1.48;
  let y = Math.max(210, (H - 180 - lines.length * lineH) * 0.44 + 70);
  for (const ln of lines.slice(0, 10)) {
    ctx.fillText(ln, 104, y);
    y += lineH;
  }

  // Personal note if present
  if (note?.trim()) {
    ctx.fillStyle = theme.sub;
    ctx.font = '500 24px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
    const noteLines = wrapLines(ctx, `Note: ${note.trim().slice(0, 160)}`, W - 208).slice(0, 2);
    y += 26;
    for (const nl of noteLines) {
      ctx.fillText(nl, 104, y);
      y += 34;
    }
  }

  // Divider + source footer
  ctx.strokeStyle = theme.rule;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(104, H - 178);
  ctx.lineTo(W - 104, H - 178);
  ctx.stroke();

  ctx.fillStyle = theme.fg;
  ctx.font = '700 30px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
  ctx.fillText(String(title || "Untitled").slice(0, 44), 104, H - 150);

  ctx.fillStyle = theme.sub;
  ctx.font = '400 24px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
  if (author) ctx.fillText(String(author).slice(0, 46), 104, H - 110);

  ctx.fillStyle = theme.accent;
  ctx.font = '600 20px "IBM Plex Mono", monospace';
  ctx.textAlign = "right";
  ctx.fillText("KITSUNE NOTEBOOK", W - 104, H - 122);
  ctx.textAlign = "left";
}

/** Shared Quote Card Studio — delegates to the single unified studio in readers/bookplus.js. */
export async function openQuoteCard({ text = "", note = "", title = "Untitled", author = "", pct } = {}) {
  const { quoteCard } = await import("./readers/bookplus.js");
  return quoteCard({ title, author }, { quote: text || " ", chapter: note || "", pct });
}

/** The Home card. */
export async function homeCard(host) {
  const draw = async (skip) => {
    const r = await todaysHighlight(skip);
    if (!r) { host.hidden = true; return; }
    host.hidden = false;
    host.innerHTML = `<div class="section-head"><div><h2 class="h2">From your notebook</h2><p class="lede" style="margin-top:4px">A highlight of yours, back for another look. One of ${r.total}${r.echoes ? ` · ${r.echoes} echoed today` : ""}.</p></div><a href="#notebook">Notebook ${icon("next")}</a></div>
      <div class="rc-card">${coverSrc(r.h.it) ? `<img class="rc-cover" src="${esc(coverSrc(r.h.it))}" alt="" loading="lazy" onerror="this.remove()">` : ""}<div class="rc-body">${quoteHtml(r.h)}
        <div class="rc-actions">
          <button class="btn btn-sm" type="button" data-rc="open">${icon("book")}Open in the book</button>
          <button class="btn btn-sm" type="button" data-rc="card">${icon("spark")}Quote card</button>
          <button class="btn btn-sm" type="button" data-rc="next">Another</button>
          <button class="btn btn-sm btn-accent" type="button" data-rc="review">Review a few</button>
        </div></div></div>`;
    host.onclick = (e) => {
      const b = e.target.closest("[data-rc]"); if (!b) return;
      if (b.dataset.rc === "open") openAt(r.h);
      if (b.dataset.rc === "card") openQuoteCard({ text: r.h.text, note: r.h.note, title: r.h.it.title, author: r.h.it.author });
      if (b.dataset.rc === "next") draw(1);
      if (b.dataset.rc === "review") openReview();
    };
  };
  await draw(0);
}

/** A short review: highlights with filters, inline reflection editing, Quote Card Studio & keyboard shortcuts. */
export async function openReview(n = 5) {
  const all = await allHighlights();
  if (!all.length) return toast("Highlight something in a book first. Select text while reading.");
  const initialMemo = await memo();
  let filter = "all";
  let editingNote = false;

  const buildQueue = () => {
    const filtered = all.filter((h) => {
      if (filter === "noted") return !!(h.note && h.note.trim());
      if (HL_COLORS[filter]) return (h.color || "yellow") === filter;
      return true;
    });
    return rank(filtered, initialMemo).slice(0, n);
  };

  let queue = buildQueue();
  let i = 0, kept = 0;
  const m = modal({
    title: "Review your highlights",
    wide: true,
    body: `<div class="chips rc-filter-row" id="rc-filters">
      <button type="button" class="chip" data-rf="all" aria-pressed="true">All (${all.length})</button>
      <button type="button" class="chip" data-rf="noted" aria-pressed="false">With notes</button>
      ${Object.entries(HL_COLORS).map(([k, hex]) => {
        const cnt = all.filter((h) => (h.color || "yellow") === k).length;
        return cnt ? `<button type="button" class="chip" data-rf="${k}" aria-pressed="false" style="display:inline-flex;align-items:center;gap:5px"><i style="width:8px;height:8px;border-radius:99px;background:${hex}"></i>${HL_NAMES[k]} (${cnt})</button>` : "";
      }).join("")}
    </div>
    <div class="rc-review" id="rc-r" aria-live="polite"></div>
    <p class="muted rc-kbd-hint">Keys: <b>K</b> keep · <b>L</b> less often · <b>R</b> reflect · <b>C</b> quote card</p>`,
  });
  const host = $("#rc-r", m.root);

  const draw = () => {
    if (!queue.length) {
      host.innerHTML = `<div class="rc-done"><p class="muted">No highlights match this filter yet.</p></div>`;
      return;
    }
    if (i >= queue.length) {
      bumpEchoToday().catch(() => {});
      host.innerHTML = `<div class="rc-done"><p class="eyebrow">Done</p><h3 class="h2">${queue.length} ${queue.length === 1 ? "highlight" : "highlights"} revisited</h3><p class="muted">${kept ? `${kept} will keep coming back.` : ""} Highlights you see less often still return every month or so.</p><button class="btn btn-accent" type="button" data-rv="close">Done</button></div>`;
      return;
    }
    const h = queue[i];
    mark(h, { seen: Date.now() });
    host.innerHTML = `<div class="rc-step">
      <div class="rc-step-top"><span class="rc-count">${i + 1} of ${queue.length}</span><span class="rc-progress-dots">${queue.map((_, idx) => `<i class="${idx < i ? "is-done" : idx === i ? "is-cur" : ""}"></i>`).join("")}</span></div>
      ${quoteHtml(h)}
      ${editingNote ? `<form class="rc-reflect-form" id="rc-reflect-f">
        <input class="field" id="rc-reflect-in" type="text" maxlength="220" placeholder="Add a reflection on this line…" value="${esc(h.note || "")}">
        <button class="btn btn-sm btn-accent" type="submit">Save note</button>
        <button class="btn btn-sm" type="button" data-rv="cancel-note">Cancel</button>
      </form>` : ""}
      <div class="rc-actions">
        <button class="btn btn-sm" type="button" data-rv="open">${icon("book")}Open</button>
        <button class="btn btn-sm" type="button" data-rv="reflect">${icon("edit")}${h.note ? "Edit note" : "Reflect"}</button>
        <button class="btn btn-sm" type="button" data-rv="card">${icon("spark")}Card</button>
        <span style="flex:1"></span>
        <button class="btn btn-sm" type="button" data-rv="less">Less often</button>
        <button class="btn btn-sm btn-accent" type="button" data-rv="keep">Keep it coming</button>
      </div>
    </div>`;
    if (editingNote) {
      const form = $("#rc-reflect-f", host);
      const inp = $("#rc-reflect-in", host);
      inp?.focus();
      form?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const ok = await saveNoteOnHighlight(h, inp.value.trim());
        editingNote = false;
        if (ok) toast("Reflection saved.");
        draw();
      });
    }
  };

  $("#rc-filters", m.root).onclick = (e) => {
    const b = e.target.closest("[data-rf]");
    if (!b) return;
    filter = b.dataset.rf;
    editingNote = false;
    m.root.querySelectorAll("[data-rf]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    queue = buildQueue();
    i = 0;
    draw();
  };

  host.onclick = (e) => {
    const b = e.target.closest("[data-rv]"); if (!b) return;
    const h = queue[i];
    if (b.dataset.rv === "close") return m.close();
    if (b.dataset.rv === "open") { m.close(); return openAt(h); }
    if (b.dataset.rv === "reflect") { editingNote = !editingNote; return draw(); }
    if (b.dataset.rv === "cancel-note") { editingNote = false; return draw(); }
    if (b.dataset.rv === "card") return openQuoteCard({ text: h.text, note: h.note, title: h.it.title, author: h.it.author });
    if (b.dataset.rv === "less") { editingNote = false; mark(h, { less: true }); i++; draw(); }
    if (b.dataset.rv === "keep") { editingNote = false; kept++; mark(h, { less: false }); i++; draw(); }
  };

  const onKey = (e) => {
    if (!m.root.isConnected) return document.removeEventListener("keydown", onKey);
    if (e.target.closest("input,textarea,select")) return;
    const h = queue[i];
    if (!h) return;
    const k = e.key.toLowerCase();
    if (k === "k") { editingNote = false; kept++; mark(h, { less: false }); i++; draw(); }
    else if (k === "l") { editingNote = false; mark(h, { less: true }); i++; draw(); }
    else if (k === "r") { editingNote = true; draw(); }
    else if (k === "c") openQuoteCard({ text: h.text, note: h.note, title: h.it.title, author: h.it.author });
  };
  document.addEventListener("keydown", onKey);
  draw();
}
