// Book reader comfort: a searchable quick menu (K) with recent actions & fuzzy matching,
// a filterable chapter map (V), a searchable/sortable Highlights Sheet (H) with multi-format exports,
// and color-coded bookmark/highlight/chapter ticks with remaining-time preview on the position slider.
import { $, esc, toast, modal, fmtMinutes } from "../util.js";

const RECENT_KEY = "kitsune.bookQuickRecent.v1";
const HL_COLORS = { yellow: "#e8c34a", green: "#6fbf6f", blue: "#6f9fe0", pink: "#e07aa5" };
const HL_NAMES = { yellow: "Amber", green: "Sage", blue: "Sky", pink: "Rose" };

const chapters = (c) => {
  const toc = (c.toc() || []).filter((x) => Number.isFinite(x.p)).sort((a, b) => a.p - b.p);
  const cum = c.cum();
  const total = c.total();
  return toc.map((t, k) => {
    const end = toc[k + 1]?.p ?? c.blocks().length;
    const words = Math.max(0, (toc[k + 1] ? cum[end] || total : total) - (cum[t.p] || 0));
    return { ...t, end, words, idx: k };
  });
};

const labelAt = (c, p) =>
  [...(c.toc() || [])]
    .filter((x) => Number.isFinite(x.p) && x.p <= p)
    .sort((a, b) => b.p - a.p)[0]?.label || "";

function getRecent() {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); } catch { return []; }
}
function saveRecent(label) {
  try {
    const prev = getRecent().filter((x) => x !== label);
    localStorage.setItem(RECENT_KEY, JSON.stringify([label, ...prev].slice(0, 6)));
  } catch {}
}

function scoreAction(action, q) {
  if (!q) return 1;
  const hay = `${action[0]} ${action[1] || ""}`.toLowerCase();
  const terms = q.split(/\s+/).filter(Boolean);
  let score = 0;
  for (const t of terms) {
    const idx = hay.indexOf(t);
    if (idx < 0) return 0;
    score += idx === 0 ? 10 : hay[idx - 1] === " " ? 6 : 3;
  }
  return score;
}

export function quickMenu(c) {
  const list = c.actions();
  const recent = getRecent();
  const m = modal({
    title: "Quick menu",
    body: `
      <input class="field" type="text" id="bq-q" placeholder="Search actions or shortcuts…" aria-label="Search book actions" style="width:100%">
      <div id="bq-l" role="listbox" aria-label="Book actions" style="display:grid;gap:2px;margin-top:8px;max-height:54vh;overflow:auto"></div>
      <div class="muted" style="display:flex;justify-content:space-between;font-size:11.5px;margin-top:8px;padding-top:6px;border-top:1px solid var(--line,rgba(127,127,160,.2))">
        <span>↑↓ Navigate · ↵ Run · Esc Close</span>
        <span id="bq-cnt">${list.length} actions</span>
      </div>`,
  });
  const q = $("#bq-q", m.root);
  const l = $("#bq-l", m.root);
  const cnt = $("#bq-cnt", m.root);
  let at = 0;
  let shown = [];

  const draw = () => {
    const s = q.value.toLowerCase().trim();
    if (!s) {
      const recItems = recent.map((name) => list.find((a) => a[0] === name)).filter(Boolean);
      const rest = list.filter((a) => !recent.includes(a[0]));
      shown = [...recItems, ...rest];
    } else {
      shown = list
        .map((a) => ({ a, sc: scoreAction(a, s) }))
        .filter((x) => x.sc > 0)
        .sort((a, b) => b.sc - a.sc)
        .map((x) => x.a);
    }
    at = Math.min(at, Math.max(0, shown.length - 1));
    cnt.textContent = `${shown.length} action${shown.length === 1 ? "" : "s"}`;
    const showRecentHdr = !s && recent.some((n) => list.some((a) => a[0] === n));
    let rendered = "";
    if (showRecentHdr) {
      const recCount = recent.filter((n) => list.some((a) => a[0] === n)).length;
      rendered += `<div class="muted" style="font-size:10.5px;text-transform:uppercase;letter-spacing:.1em;padding:4px 10px 2px">Recent</div>`;
      rendered += shown.slice(0, recCount).map((x, k) => rowHtml(x, k, at)).join("");
      rendered += `<div class="muted" style="font-size:10.5px;text-transform:uppercase;letter-spacing:.1em;padding:8px 10px 2px">All actions</div>`;
      rendered += shown.slice(recCount).map((x, k) => rowHtml(x, k + recCount, at)).join("");
    } else {
      rendered = shown.map((x, k) => rowHtml(x, k, at)).join("");
    }
    l.innerHTML = rendered || `<p class="muted" style="padding:10px">Nothing matches “${esc(s)}”.</p>`;
    l.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  };

  const rowHtml = (x, k, sel) =>
    `<button type="button" role="option" aria-selected="${k === sel}" data-i="${k}" style="all:unset;box-sizing:border-box;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;${k === sel ? "background:rgba(127,127,160,.24)" : ""}"><span>${esc(x[0])}</span>${x[1] ? `<kbd style="font:11.5px var(--f-mono,monospace);opacity:.78;padding:1px 6px;border-radius:5px;border:1px solid rgba(127,127,160,.3)">${esc(x[1])}</kbd>` : ""}</button>`;

  const run = (x) => {
    if (!x) return;
    saveRecent(x[0]);
    m.close();
    x[2]();
  };
  q.oninput = () => { at = 0; draw(); };
  q.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); at = Math.min(shown.length - 1, at + 1); draw(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); at = Math.max(0, at - 1); draw(); }
    else if (e.key === "Enter") { e.preventDefault(); run(shown[at]); }
  });
  l.onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) run(shown[+b.dataset.i]); };
  draw();
  setTimeout(() => q.focus(), 30);
}

export function chapterMap(c) {
  const ch = chapters(c);
  if (!ch.length) return toast("This book has no chapters Kitsune could find.");
  const pos = c.pos();
  const max = Math.max(...ch.map((x) => x.words), 1);
  const hl = c.hls() || [];
  const bm = c.marks() || [];
  const wpm = c.wpm();
  const doneCount = ch.filter((x) => pos >= x.end).length;
  const remWords = Math.max(0, c.total() - (c.cum()[pos] || 0));
  let filter = "all";
  let sortMode = "order";

  const m = modal({
    title: `Chapter Map (${ch.length})`,
    wide: true,
    body: `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
        <div class="muted" style="font-size:12.5px">
          <strong>${doneCount}/${ch.length}</strong> finished · ${c.total().toLocaleString()} words · ${fmtMinutes((remWords / wpm) * 60)} left · ${hl.length} highlight${hl.length === 1 ? "" : "s"}
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <div class="chips" id="cm-filters">
            <button type="button" class="chip" data-cf="all" aria-pressed="true">All</button>
            <button type="button" class="chip" data-cf="rem" aria-pressed="false">Remaining</button>
            <button type="button" class="chip" data-cf="done" aria-pressed="false">Done</button>
            ${hl.length ? `<button type="button" class="chip" data-cf="hl" aria-pressed="false">Highlighted</button>` : ""}
          </div>
          <select class="field" id="cm-sort" aria-label="Sort chapters" style="width:auto;padding:4px 8px;font-size:12px">
            <option value="order">Book order</option>
            <option value="short">Shortest first</option>
            <option value="long">Longest first</option>
          </select>
        </div>
      </div>
      <div id="cm-list" style="display:grid;gap:4px;max-height:58vh;overflow:auto"></div>`,
  });

  const paint = () => {
    const rows = ch.filter((x) => {
      const done = pos >= x.end;
      const nHl = hl.filter((h) => h.p >= x.p && h.p < x.end).length;
      if (filter === "rem") return !done;
      if (filter === "done") return done;
      if (filter === "hl") return nHl > 0;
      return true;
    });
    if (sortMode === "short") rows.sort((a, b) => a.words - b.words);
    else if (sortMode === "long") rows.sort((a, b) => b.words - a.words);
    else rows.sort((a, b) => a.idx - b.idx);
    $("#cm-list", m.root).innerHTML = rows.length
      ? rows.map((x) => {
          const here = pos >= x.p && pos < x.end;
          const done = pos >= x.end;
          const inside = here
            ? Math.min(100, Math.round((((c.cum()[pos] || 0) - (c.cum()[x.p] || 0)) / Math.max(1, x.words)) * 100))
            : done ? 100 : 0;
          const nHl = hl.filter((h) => h.p >= x.p && h.p < x.end).length;
          const nBm = bm.filter((b) => b.pos >= x.p && b.pos < x.end).length;
          const meta = [
            nBm ? `${nBm} bookmark${nBm > 1 ? "s" : ""}` : "",
            nHl ? `${nHl} hl` : "",
            x.words ? `${x.words.toLocaleString()} w` : "",
            x.words ? fmtMinutes((x.words / wpm) * 60) : "",
          ].filter(Boolean).join(" · ");
          return `<button type="button" data-p="${x.p}" ${here ? 'aria-current="true"' : ""} style="all:unset;box-sizing:border-box;cursor:pointer;display:grid;gap:4px;padding:8px 10px;border-radius:8px;border:1px solid ${here ? "var(--accent,#e0702f)" : "transparent"};${here ? "background:rgba(127,127,160,.2)" : ""}">
            <span style="display:flex;justify-content:space-between;gap:10px;align-items:baseline">
              <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;${done ? "opacity:.62" : ""}${here ? "font-weight:700" : ""}">${done ? "✓ " : here ? "▸ " : ""}${esc(x.label || `Chapter ${x.idx + 1}`)}</span>
              <small class="muted" style="white-space:nowrap">${esc(meta)}${here ? ` · ${inside}%` : ""}</small>
            </span>
            <span style="display:block;height:5px;border-radius:99px;background:rgba(127,127,160,.2);width:${Math.max(5, (x.words / max) * 100)}%;overflow:hidden">
              <span style="display:block;height:100%;width:${inside}%;background:var(--accent,#e0702f)"></span>
            </span>
          </button>`;
        }).join("")
      : `<p class="muted" style="padding:10px">No chapters match this filter.</p>`;
  };

  $("#cm-filters", m.root).onclick = (e) => {
    const b = e.target.closest("[data-cf]");
    if (!b) return;
    filter = b.dataset.cf;
    [...b.parentNode.children].forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    paint();
  };
  $("#cm-sort", m.root).onchange = (e) => {
    sortMode = e.target.value;
    paint();
  };
  $("#cm-list", m.root).addEventListener("click", (e) => {
    const b = e.target.closest("[data-p]");
    if (b) { m.close(); c.goTo(+b.dataset.p); }
  });
  paint();
  m.root.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "center" });
}

export function highlightsSheet(c) {
  const it = c.item();
  const all = [...(c.hls() || [])];
  if (!all.length) return toast("Select some text and highlight it first.");
  let colorFilter = "all";
  let sortMode = "order"; // order | newest | color
  let query = "";

  const pctAt = (p) => (c.total() ? Math.round(((c.cum()[p] || 0) / c.total()) * 100) : 0);

  const m = modal({
    title: `Highlights Sheet (${all.length})`,
    wide: true,
    body: `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <input class="field" type="search" id="hs-q" placeholder="Filter highlights or notes…" style="flex:1;min-width:170px">
        <select class="field" id="hs-sort" style="width:auto" aria-label="Sort highlights">
          <option value="order">Book order</option>
          <option value="newest">Newest first</option>
          <option value="color">By color</option>
        </select>
      </div>
      <div class="chips" id="hs-colors" style="margin-bottom:8px">
        <button type="button" class="chip" data-hc="all" aria-pressed="true">All (${all.length})</button>
        ${Object.entries(HL_COLORS).map(([k, hex]) => {
          const n = all.filter((h) => (h.color || "yellow") === k).length;
          return n ? `<button type="button" class="chip" data-hc="${k}" aria-pressed="false" style="display:inline-flex;align-items:center;gap:5px"><i style="width:9px;height:9px;border-radius:99px;background:${hex}"></i>${HL_NAMES[k]} (${n})</button>` : "";
        }).join("")}
      </div>
      <div class="hs-spectrum" aria-hidden="true">${Object.entries(HL_COLORS).map(([k, hex]) => {
        const n = all.filter((h) => (h.color || "yellow") === k).length;
        return n ? `<i style="flex:${n};background:${hex}" title="${HL_NAMES[k]}: ${n}"></i>` : "";
      }).join("")}</div>
      <div id="hs-body" style="max-height:52vh;overflow:auto"></div>`,
    actions: `<button class="btn" type="button" id="hs-csv">CSV</button><button class="btn" type="button" id="hs-json">JSON</button><button class="btn" type="button" id="hs-c">Copy</button><button class="btn btn-accent" type="button" id="hs-s">Save .md</button>`,
  });

  const getFiltered = () => {
    const q = query.toLowerCase().trim();
    const list = all.filter((h) => {
      if (colorFilter !== "all" && (h.color || "yellow") !== colorFilter) return false;
      if (!q) return true;
      return `${h.text || ""} ${h.note || ""} ${labelAt(c, h.p)}`.toLowerCase().includes(q);
    });
    if (sortMode === "newest") list.sort((a, b) => (b.created || 0) - (a.created || 0));
    else if (sortMode === "color") list.sort((a, b) => String(a.color || "yellow").localeCompare(String(b.color || "yellow")) || a.p - b.p);
    else list.sort((a, b) => a.p - b.p);
    return list;
  };

  const md = () => {
    const list = getFiltered();
    const groups = [];
    for (const h of list) {
      const t = labelAt(c, h.p) || "Highlights";
      if (groups.at(-1)?.t !== t) groups.push({ t, l: [] });
      groups.at(-1).l.push(h);
    }
    return `# ${it.title}${it.author ? `\n\n${it.author}` : ""}\n\n` + groups.map((g) => `## ${g.t}\n\n` + g.l.map((h) => `> ${h.text.replace(/\n+/g, " ")}${h.note ? `\n\n${h.note}` : ""}\n\n_${pctAt(h.p)}% · ${HL_NAMES[h.color || "yellow"] || "Amber"}_`).join("\n\n")).join("\n\n") + "\n";
  };

  const paint = () => {
    const list = getFiltered();
    const box = $("#hs-body", m.root);
    if (!list.length) {
      box.innerHTML = `<p class="muted" style="padding:12px 0">No highlights match your filter.</p>`;
      return;
    }
    const groups = [];
    for (const h of list) {
      const t = sortMode === "order" ? (labelAt(c, h.p) || "Highlights") : sortMode === "color" ? (HL_NAMES[h.color || "yellow"] || "Amber") : "Newest";
      if (groups.at(-1)?.t !== t) groups.push({ t, l: [] });
      groups.at(-1).l.push(h);
    }
    box.innerHTML = groups.map((g) => `<h3 class="h3" style="margin:12px 0 6px">${esc(g.t)}</h3>${g.l.map((h) => {
      const hex = HL_COLORS[h.color || "yellow"] || HL_COLORS.yellow;
      const idx = all.indexOf(h);
      return `<div class="hs-row" style="border-left:3px solid ${hex}">
        <button type="button" class="hs-jump" data-p="${h.p}">
          <span style="font-style:italic">${esc(h.text)}</span>
          ${h.note ? `<br><small style="opacity:.9;display:inline-block;margin-top:3px">${esc(h.note)}</small>` : ""}
          <br><small class="muted">${pctAt(h.p)}%${h.created ? ` · ${new Date(h.created * 1000).toLocaleDateString()}` : ""}</small>
        </button>
        <button type="button" class="btn btn-sm hs-card-btn" data-card="${idx}" title="Create shareable Quote Card">Card</button>
      </div>`;
    }).join("")}`).join("");
  };

  const download = (content, mime, ext) => {
    const a = document.createElement("a");
    const u = URL.createObjectURL(new Blob([content], { type: mime }));
    a.href = u;
    a.download = `${String(it.title || "book").replace(/[^\w\s-]/g, "").trim().slice(0, 50)}-highlights.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
    toast(`Saved ${ext.toUpperCase()}.`);
  };

  $("#hs-q", m.root).oninput = (e) => { query = e.target.value; paint(); };
  $("#hs-sort", m.root).onchange = (e) => { sortMode = e.target.value; paint(); };
  $("#hs-colors", m.root).onclick = (e) => {
    const b = e.target.closest("[data-hc]");
    if (!b) return;
    colorFilter = b.dataset.hc;
    [...b.parentNode.children].forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    paint();
  };
  $("#hs-body", m.root).addEventListener("click", (e) => {
    const cardBtn = e.target.closest("[data-card]");
    if (cardBtn) {
      const h = all[+cardBtn.dataset.card];
      if (h) import("../recall.js").then((r) => r.openQuoteCard({ text: h.text, note: h.note, title: it.title, author: it.author })).catch(() => {});
      return;
    }
    const b = e.target.closest("[data-p]");
    if (b) { m.close(); c.goTo(+b.dataset.p); }
  });
  $("#hs-c", m.root).onclick = () => navigator.clipboard.writeText(md()).then(() => toast("Copied Markdown."), () => toast("Couldn't copy here. Save it instead."));
  $("#hs-s", m.root).onclick = () => download(md(), "text/markdown;charset=utf-8", "md");
  $("#hs-json", m.root).onclick = () => download(JSON.stringify({ title: it.title, author: it.author || "", highlights: getFiltered() }, null, 2), "application/json;charset=utf-8", "json");
  $("#hs-csv", m.root).onclick = () => {
    const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [["Chapter", "Percent", "Color", "Text", "Note", "Date"], ...getFiltered().map((h) => [labelAt(c, h.p), `${pctAt(h.p)}%`, HL_NAMES[h.color || "yellow"] || "Amber", h.text, h.note || "", h.created ? new Date(h.created * 1000).toISOString().slice(0, 10) : ""])].map((r) => r.map(q).join(",")).join("\r\n");
    download("\uFEFF" + csv, "text/csv;charset=utf-8", "csv");
  };
  paint();
}

export function attach(c) {
  const s = $("#b-scrub");
  if (!s || s.parentElement.dataset.bkWrap) return { ticks() {} };
  const wrap = document.createElement("div");
  wrap.dataset.bkWrap = "1";
  wrap.style.cssText = "position:relative;flex:1;min-width:60px;display:flex;align-items:center";
  s.before(wrap);
  wrap.append(s);
  s.style.width = "100%";

  const marks = document.createElement("div");
  marks.setAttribute("aria-hidden", "true");
  marks.style.cssText = "position:absolute;left:8px;right:8px;top:0;height:6px;pointer-events:none";
  wrap.append(marks);

  const tip = document.createElement("div");
  tip.hidden = true;
  tip.style.cssText = "position:absolute;bottom:30px;width:min(300px,82vw);transform:translateX(-50%);background:#1c1d33;color:#fff;border:1px solid #3a3e66;border-radius:9px;padding:8px 10px;pointer-events:none;z-index:9;font:12px/1.35 system-ui;text-align:left;box-shadow:0 10px 26px rgba(0,0,0,.35)";
  wrap.append(tip);

  let sig = "";
  const frac = (p) => (c.cum()[p] || 0) / Math.max(1, c.total());
  const ticks = () => {
    const bm = c.marks() || [];
    const hl = c.hls() || [];
    const toc = (c.toc() || []).filter((x) => Number.isFinite(x.p));
    const k = `${bm.map((x) => x.pos)}|${hl.map((x) => `${x.p}:${x.color || "y"}`)}|${toc.length}|${c.total()}`;
    if (k === sig) return;
    sig = k;
    const chTicks = toc.slice(0, 60).map((t) => `<i style="position:absolute;left:${(frac(t.p) * 100).toFixed(2)}%;width:1px;height:6px;background:rgba(255,255,255,.32)"></i>`).join("");
    const bmTicks = bm.map((x) => `<i style="position:absolute;left:${(frac(x.pos) * 100).toFixed(2)}%;width:3px;height:6px;border-radius:2px;margin-left:-1px;background:#e0702f"></i>`).join("");
    const hlTicks = hl.map((x) => `<i style="position:absolute;left:${(frac(x.p) * 100).toFixed(2)}%;width:3px;height:5px;border-radius:2px;margin-left:-1px;background:${HL_COLORS[x.color || "yellow"] || "#d9a441"}"></i>`).join("");
    marks.innerHTML = chTicks + bmTicks + hlTicks;
  };
  const blockAt = (f) => {
    const cum = c.cum();
    const target = f * c.total();
    let lo = 0;
    let hi = cum.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (cum[mid] <= target) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  };
  s.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" && !e.buttons) return;
    const r = s.getBoundingClientRect();
    const f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const p = blockAt(f);
    const ch = labelAt(c, p);
    const remWords = Math.max(0, c.total() - (c.cum()[p] || 0));
    const remTime = fmtMinutes((remWords / c.wpm()) * 60);
    const snip = (c.blocks()[p]?.textContent || "").trim().slice(0, 95);
    tip.hidden = false;
    tip.style.left = Math.max(Math.min(150, wrap.clientWidth / 2), Math.min(wrap.clientWidth - Math.min(150, wrap.clientWidth / 2), e.clientX - r.left)) + "px";
    tip.innerHTML = `<b>${Math.round(f * 100)}%${ch ? " · " + esc(ch) : ""}</b><span style="opacity:.68"> · ${esc(remTime)} left</span>${c.spoilerSafe(p) ? "" : `<br><span style="opacity:.82">${esc(snip)}…</span>`}`;
  });
  s.addEventListener("pointerleave", () => (tip.hidden = true));
  s.addEventListener("pointerup", () => setTimeout(() => (tip.hidden = true), 500));
  s.addEventListener("pointercancel", () => (tip.hidden = true));
  ticks();
  return { ticks };
}

export async function ambienceSheet() {
  const [at, amb] = await Promise.all([
    import("../atmosphere.js"),
    import("../ambience.js"),
  ]);
  const modes = at.ATMOSPHERE_MODES || [];
  let curMode = at.getAtmosphere();
  let curInt = at.getAtmosphereIntensity();
  let curSound = amb.currentSoundscape();

  const m = modal({
    title: "Mood & Ambience Studio",
    wide: true,
    body: `<div class="am-studio">
      <div class="am-group">
        <div class="am-head"><span class="eyebrow">Visual atmosphere</span><button type="button" class="btn btn-sm" id="am-auto">Match time of day</button></div>
        <div class="chips" id="am-modes">
          ${modes.map((x) => `<button type="button" class="chip" data-am="${esc(x.id)}" aria-pressed="${curMode === x.id}">${x.emoji} ${esc(x.label)}</button>`).join("")}
        </div>
      </div>
      <div class="am-group">
        <span class="eyebrow">Intensity</span>
        <div class="chips" id="am-int">
          ${["soft", "normal", "lush"].map((lvl) => `<button type="button" class="chip" data-ai="${lvl}" aria-pressed="${curInt === lvl}">${lvl[0].toUpperCase() + lvl.slice(1)}</button>`).join("")}
        </div>
      </div>
      <div class="am-group">
        <span class="eyebrow">Live soundscape (offline Web Audio)</span>
        <div class="chips" id="am-sounds">
          ${amb.SOUNDSCAPES.map(([id, label, emo]) => `<button type="button" class="chip" data-as="${esc(id)}" aria-pressed="${curSound === id}">${emo} ${esc(label)}</button>`).join("")}
        </div>
      </div>
    </div>`,
    actions: `<button class="btn" type="button" id="am-burst">Confetti burst</button><button class="btn btn-accent" type="button" data-close>Done</button>`,
  });

  const sync = () => {
    m.root.querySelectorAll("[data-am]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.am === curMode)));
    m.root.querySelectorAll("[data-ai]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ai === curInt)));
    m.root.querySelectorAll("[data-as]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.as === curSound)));
  };

  $("#am-modes", m.root).onclick = (e) => {
    const b = e.target.closest("[data-am]");
    if (!b) return;
    curMode = at.setAtmosphere(b.dataset.am, { userTriggered: true });
    sync();
  };
  $("#am-int", m.root).onclick = (e) => {
    const b = e.target.closest("[data-ai]");
    if (!b) return;
    curInt = at.setAtmosphereIntensity(b.dataset.ai);
    sync();
  };
  $("#am-sounds", m.root).onclick = (e) => {
    const b = e.target.closest("[data-as]");
    if (!b) return;
    curSound = b.dataset.as;
    if (!curSound) amb.stopSoundscape();
    else amb.playSoundscape(curSound);
    sync();
  };
  $("#am-auto", m.root).onclick = () => {
    curMode = at.setAtmosphere(at.suggestAtmosphereForNow(), { userTriggered: true });
    sync();
    toast(`Atmosphere matched to now: ${curMode}.`);
  };
  $("#am-burst", m.root).onclick = () => at.burstConfetti();
}
