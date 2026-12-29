// Notebook 2.0: highlights, notes, bookmarks, quick-quote composer, interactive
// Mind Map knowledge graph, flashcard recall deck, Scriptarium link, Vocabulary SRS & Web clips.
import { $, $$, esc, icon, coverHtml, toast, timeAgo, plural, modal, uid } from "../util.js";
import { kvGet, kvSet, getItem, coverSrc, lib } from "../store.js";
import { openItem, emptyState } from "./common.js";
import { setCrumbs } from "../main.js";

const COLORS = { yellow: "#e8c34a", gold: "#f6c46a", green: "#6fbf6f", blue: "#6f9fe0", pink: "#e07aa5" };
const VIRTUAL_SOURCES = {
  scriptarium: { id: "scriptarium", title: "Scriptarium Table Read", author: "Kitsune Scriptarium", type: "book", virtual: true },
  commonplace: { id: "commonplace", title: "Commonplace Book", author: "Personal Notes", type: "book", virtual: true },
};
const STOPWORDS = new Set(["the", "and", "for", "that", "this", "with", "from", "have", "were", "been", "they", "their", "what", "when", "where", "which", "while", "about", "there", "would", "could", "should", "into", "your", "just", "like", "more", "some", "than", "then", "them", "only", "over", "also", "very", "after", "before", "because", "through", "between", "under", "still", "never", "always", "every", "other", "said", "asked"]);

function resolveSource(id) {
  return getItem(id) || VIRTUAL_SOURCES[id] || { id, title: id === "scriptarium" ? "Scriptarium Table Read" : "Saved Notes", author: "", type: "book", virtual: true };
}
function entryTs(e) {
  const raw = e.created || e.at || 0;
  return raw > 1e12 ? Math.floor(raw / 1000) : raw;
}
function extractKeywords(text) {
  const words = String(text || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/);
  return [...new Set(words.filter((w) => w.length >= 4 && !STOPWORDS.has(w)))];
}

const nbTabs = (cur, due) => `<div class="tabs" role="tablist">
  <button role="tab" type="button" data-nb="" aria-selected="${cur === ""}">Highlights &amp; bookmarks</button>
  <button role="tab" type="button" data-nb="graph" aria-selected="${cur === "graph"}">Mind Map</button>
  <button role="tab" type="button" data-nb="vocab" aria-selected="${cur === "vocab"}">Vocabulary${due ? ` <span class="pill reading">${due} due</span>` : ""}</button>
  <button role="tab" type="button" data-nb="web" aria-selected="${cur === "web"}">Web clips</button>
</div>`;
const wireNb = (view) => $$("[data-nb]", view).forEach((b) => (b.onclick = () => (location.hash = "notebook" + (b.dataset.nb ? "/" + b.dataset.nb : ""))));

async function collectEntries() {
  const hl = (await kvGet("highlights", {})) || {};
  const bm = (await kvGet("bookmarks", {})) || {};
  const entries = [];
  for (const [id, list] of Object.entries(hl)) {
    const it = resolveSource(id);
    (list || []).forEach((h, idx) => entries.push({ kind: "hl", sourceId: id, idx, it, ...h, ts: entryTs(h) }));
  }
  for (const [id, list] of Object.entries(bm)) {
    const it = getItem(id);
    if (it) (list || []).forEach((b) => entries.push({ kind: "bm", sourceId: id, it, ...b, ts: entryTs(b) }));
  }
  return { entries, hl, bm };
}

export async function render(view, _name, params = []) {
  const { getVocab, dueWords } = await import("../lookup.js");
  const due = dueWords(await getVocab()).length;
  if (params[0] === "vocab") return renderVocab(view, due);
  if (params[0] === "web") return renderWebClips(view, due);
  if (params[0] === "graph") return renderMindMap(view, due);

  setCrumbs([["Notebook", "notebook"]]);
  const { entries, hl } = await collectEntries();
  const items = [...new Map(entries.map((e) => [e.it.id, e.it])).values()];
  const hlOnly = entries.filter((e) => e.kind === "hl");
  const bmOnly = entries.filter((e) => e.kind === "bm");
  const withNotes = hlOnly.filter((e) => (e.note || "").trim().length > 0).length;
  const totalWords = hlOnly.reduce((a, e) => a + String(e.text || "").split(/\s+/).filter(Boolean).length, 0);
  const topSource = (() => {
    const counts = new Map();
    for (const e of hlOnly) counts.set(e.it.title, (counts.get(e.it.title) || 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1])[0] || null;
  })();
  const colorCounts = Object.fromEntries(Object.keys(COLORS).map((c) => [c, hlOnly.filter((e) => (e.color || "yellow") === c).length]));

  const f = { q: "", item: "", kind: "", color: "" };
  let composerColor = "gold";

  const sourceOptions = [
    `<option value="commonplace">Commonplace Book</option>`,
    `<option value="scriptarium">Scriptarium Table Read</option>`,
    ...(lib.items || []).map((i) => `<option value="${esc(i.id)}">${esc(i.title)}</option>`),
  ].join("");

  view.innerHTML = `
    <div class="page-head">
      <div>
        <p class="eyebrow">Yours</p>
        <h1 class="h1">Notebook</h1>
        <p class="lede">${plural(hlOnly.length, "highlight")} and ${plural(bmOnly.length, "bookmark")} across ${plural(items.length, "title")}.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${hlOnly.length ? `<button class="btn" type="button" id="nb-flash">${icon("spark")}Flashcards</button>
        <button class="btn" type="button" id="nb-spark" title="Readwise-style random quote rediscovery">${icon("star")}Resurface</button>
        ${hlOnly.length >= 2 ? `<button class="btn" type="button" id="nb-connect" title="Pair two quotes to spark a new insight">${icon("atlas")}Spark connection</button>` : ""}
        <button class="btn btn-accent" type="button" id="nb-forge" title="Design & download high-DPI shareable quote posters">${icon("pages")}Quote Card</button>` : `<button class="btn" type="button" id="nb-forge" title="Design & download high-DPI shareable quote posters">${icon("pages")}Quote Card</button>`}
        ${entries.length ? `<button class="btn" type="button" id="nb-copy">Copy as text</button>
        <button class="btn btn-accent" type="button" id="nb-export">${icon("download")}Export Markdown</button>
        <button class="btn" type="button" id="nb-obsidian" title="Markdown with YAML frontmatter, wikilinks and callouts for Obsidian">${icon("download")}Obsidian</button>
        <button class="btn" type="button" id="nb-logseq" title="Outliner bullets and properties for Logseq">${icon("download")}Logseq</button>
        <button class="btn" type="button" id="nb-notion" title="Structured CSV ready to import into a Notion database">${icon("download")}Notion CSV</button>
        <button class="btn" type="button" id="nb-json" title="Structured JSON backup of all filtered entries">${icon("download")}JSON</button>
        <button class="btn" type="button" id="nb-html" title="Printable styled HTML reading digest">${icon("download")}HTML Digest</button>
        <button class="btn" type="button" id="nb-import" title="Import highlights from a Kitsune JSON export or Markdown quotes">${icon("upload")}Import</button>
        <button class="btn" type="button" id="nb-readwise" title="Import it at readwise.io/import_bulk">${icon("download")}Readwise CSV</button>` : `<button class="btn" type="button" id="nb-import" title="Import highlights from a Kitsune JSON export or Markdown quotes">${icon("upload")}Import</button>`}
      </div>
    </div>
    ${nbTabs("", due)}

    ${hlOnly.length ? `
      <div class="nb-stats-grid">
        <div class="nb-stat-card"><span class="nb-stat-k">Quotes Saved</span><span class="nb-stat-v">${hlOnly.length}</span><span class="nb-stat-sub">${totalWords.toLocaleString()} words collected</span></div>
        <div class="nb-stat-card"><span class="nb-stat-k">Annotated</span><span class="nb-stat-v">${Math.round((withNotes / hlOnly.length) * 100)}%</span><span class="nb-stat-sub">${withNotes} of ${hlOnly.length} have notes</span></div>
        <div class="nb-stat-card"><span class="nb-stat-k">Top Source</span><span class="nb-stat-v" style="font-size:15px">${esc(topSource ? topSource[0] : "–")}</span><span class="nb-stat-sub">${topSource ? `${topSource[1]} saved quotes` : ""}</span></div>
        <div class="nb-stat-card"><span class="nb-stat-k">Color Balance</span><div class="nb-mood-bar">${Object.entries(COLORS).filter(([c]) => colorCounts[c] > 0).map(([c, hex]) => `<i style="flex:${colorCounts[c]};background:${hex}" title="${c}: ${colorCounts[c]}"></i>`).join("") || `<i style="flex:1;background:var(--line)"></i>`}</div><span class="nb-stat-sub">${Object.entries(colorCounts).filter(([, n]) => n > 0).map(([c, n]) => `${c} ${n}`).join(" · ") || "Default"}</span></div>
      </div>
    ` : ""}

    <form class="nb-composer" id="nb-composer">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <strong style="font-size:13px">Quick quote or reading note</strong>
        <span class="muted" style="font-size:11.5px">Saves directly to IndexedDB &amp; syncs with Mind Map + Flashcards</span>
      </div>
      <textarea class="field" id="nb-c-text" rows="2" placeholder="Paste a favorite line, passage, or thought…" style="font-family:var(--f-serif, Georgia, serif);font-size:14.5px;resize:vertical"></textarea>
      <div class="nb-composer-row">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
          <select class="field" id="nb-c-src" style="width:auto;min-width:160px;max-width:240px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${sourceOptions}</select>
          <input class="field" id="nb-c-note" placeholder="Optional note or reflection…" style="width:220px">
          <div class="nb-swatch-row" aria-label="Highlight color">
            ${Object.entries(COLORS).map(([c, hex]) => `<button type="button" class="nb-swatch" data-cc="${c}" aria-pressed="${c === composerColor}" title="${c}" style="background:${hex}"></button>`).join("")}
          </div>
        </div>
        <button class="btn btn-accent" type="submit">${icon("plus")}Save Quote</button>
      </div>
    </form>

    ${entries.length ? `<div class="toolbar">
      <div class="search" style="flex:1 1 260px;max-width:360px">${icon("search")}<input class="field" id="nb-q" type="search" placeholder="Search highlights and notes"></div>
      <select class="field" id="nb-item" style="width:auto"><option value="">All titles</option>${items.map((i) => `<option value="${esc(i.id)}">${esc(i.title)}</option>`).join("")}</select>
      <select class="field" id="nb-sort" style="width:auto" aria-label="Sort entries"><option value="new">Newest</option><option value="old">Oldest</option><option value="title">Title A–Z</option><option value="long">Longest</option><option value="short">Shortest</option></select>
      <button class="btn btn-sm" type="button" id="nb-copy-quotes" title="Copy filtered quotes as plain lines">Copy quotes</button>
      <div class="seg" id="nb-kind"><button type="button" data-k="" aria-pressed="true">All</button><button type="button" data-k="hl" aria-pressed="false">Highlights</button><button type="button" data-k="bm" aria-pressed="false">Bookmarks</button><button type="button" data-k="note" aria-pressed="false">With notes</button></div>
      <div class="chips" id="nb-color">${Object.entries(COLORS).map(([c, hex]) => `<button class="chip" type="button" data-c="${c}" aria-pressed="false" aria-label="${c} highlights"><span style="width:10px;height:10px;border-radius:50%;background:${hex};display:inline-block"></span></button>`).join("")}</div>
    </div><div class="nb-cloud" id="nb-cloud" aria-label="Recurring highlight themes"></div><div id="nb-out"></div>` : emptyState("Your notebook is empty.", "Use the quick composer above or highlight text in any book.", `<a class="btn" href="#library">Go to Library</a>`)}`;

  wireNb(view);

  // Composer logic
  $$(".nb-swatch", view).forEach((sw) => {
    sw.onclick = () => {
      composerColor = sw.dataset.cc;
      $$(".nb-swatch", view).forEach((x) => x.setAttribute("aria-pressed", String(x === sw)));
    };
  });
  $("#nb-composer", view).onsubmit = async (e) => {
    e.preventDefault();
    const text = $("#nb-c-text", view).value.trim();
    if (!text) return toast("Type or paste a quote first.");
    const srcId = $("#nb-c-src", view).value || "commonplace";
    const note = $("#nb-c-note", view).value.trim();
    const all = (await kvGet("highlights", {})) || {};
    if (!all[srcId]) all[srcId] = [];
    all[srcId].push({ id: uid(), text, note, color: composerColor, created: Math.floor(Date.now() / 1000) });
    kvSet("highlights", all);
    toast("Saved to your Notebook!");
    render(view, "notebook", []);
  };

  if (!entries.length) return;

  const filtered = () => entries.filter((e) => {
    if (f.item && e.it.id !== f.item) return false;
    if (f.kind === "note" ? !(e.kind === "hl" && e.note) : f.kind && e.kind !== f.kind) return false;
    if (f.color && (e.kind !== "hl" || (e.color || "yellow") !== f.color)) return false;
    if (f.q) {
      const s = `${e.text || ""} ${e.note || ""} ${e.label || ""} ${e.it.title}`.toLowerCase();
      if (!s.includes(f.q.toLowerCase())) return false;
    }
    return true;
  }).sort((a, b) => {
    const s = f.sort || "new";
    if (s === "old") return (a.ts || 0) - (b.ts || 0);
    if (s === "title") return String(a.it.title || "").localeCompare(String(b.it.title || ""));
    if (s === "long") return String(b.text || b.label || "").length - String(a.text || a.label || "").length;
    if (s === "short") return String(a.text || a.label || "").length - String(b.text || b.label || "").length;
    return (b.ts || 0) - (a.ts || 0);
  });

  const draw = () => {
    const list = filtered();
    const groups = new Map();
    for (const e of list) {
      if (!groups.has(e.it.id)) groups.set(e.it.id, []);
      groups.get(e.it.id).push(e);
    }
    $("#nb-out", view).innerHTML = list.length ? [...groups.values()].map((g) => `
      <section class="section" style="margin-top:24px">
        <div style="display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:14px;align-items:center;margin-bottom:12px">
          ${g[0].it.virtual ? `<div style="width:44px;height:62px;border-radius:6px;display:grid;place-items:center;background:linear-gradient(135deg,#2a1f1c,#19141f);border:1px solid var(--line);color:#f6c46a;font-weight:800">${esc(g[0].it.title[0])}</div>` : coverHtml(coverSrc(g[0].it), g[0].it.title)}
          <div style="min-width:0"><h3 class="h3">${esc(g[0].it.title)}</h3><span class="muted" style="font-size:13px">${esc(g[0].it.author || g[0].it.series || "")} · ${plural(g.length, "entry", "entries")}</span></div>
          ${g[0].it.virtual ? `<span class="muted" style="font-size:12px">Saved note</span>` : `<button class="btn btn-sm" type="button" data-openitem="${esc(g[0].it.id)}">Open</button>`}
        </div>
        <div class="list">${g.map((e) => `<button class="b-note" type="button" data-jump="${esc(e.it.id)}" data-p="${e.kind === "hl" ? (e.p ?? 0) : (e.pos ?? 0)}" data-t="${e.t ?? ""}" data-kind="${e.kind}" style="background:var(--surface);border:1px solid var(--line)">
          ${e.kind === "hl" ? `<q style="border-color:${COLORS[e.color] || COLORS.yellow}">${esc(e.text)}</q>${e.note ? `<span style="font-family:var(--f-body);color:var(--ink);font-size:14px">${esc(e.note)}</span>` : ""}`
            : `<span style="font-family:var(--f-body);color:var(--ink);font-size:14px;display:flex;gap:8px;align-items:center">${icon(e.it.type === "audio" ? "headphones" : "bookmark")}${esc(e.label || (e.it.type === "manga" ? `Page ${e.pos + 1}` : "Bookmark"))}</span>${e.note ? `<span style="font-family:var(--f-body);color:var(--ink);font-size:14px">${esc(e.note)}</span>` : ""}`}
          <span style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap">${timeAgo(e.ts)}
            <span class="nb-actions-inline">
              ${e.kind === "hl"
                ? `<span role="button" tabindex="0" class="link-btn" data-edit-hl="${esc(e.sourceId)}" data-hl-idx="${e.idx}">Edit</span>
                   <span role="button" tabindex="0" class="link-btn" data-card="${esc(e.it.id)}" data-text="${esc(e.text)}">Quote card</span>`
                : `<span role="button" tabindex="0" class="link-btn" data-bmnote="${esc(e.it.id)}" data-created="${e.created}">${e.note ? "Edit note" : "Add note"}</span>`}
            </span>
          </span></button>`).join("")}</div>
      </section>`).join("") : `<p class="status">Nothing matches.</p>`;
  };

  $("#nb-q", view).oninput = (e) => { f.q = e.target.value.trim(); draw(); };
  $("#nb-item", view).onchange = (e) => { f.item = e.target.value; draw(); };
  $("#nb-sort", view).onchange = (e) => { f.sort = e.target.value; draw(); };
  $("#nb-copy-quotes", view).onclick = async () => {
    const quotes = filtered().filter((e) => e.kind === "hl" && e.text).map((e) => `"${e.text.replace(/\s+/g, " ").trim()}" — ${e.it.title}`);
    if (!quotes.length) return toast("No quotes match the current filters.");
    try { await navigator.clipboard.writeText(quotes.join("\n\n")); toast(`Copied ${plural(quotes.length, "quote")}.`); } catch { toast("Clipboard blocked by browser."); }
  };
  $("#nb-kind", view).onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; f.kind = b.dataset.k; $$("#nb-kind button", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); draw(); };
  $("#nb-color", view).onclick = (e) => { const b = e.target.closest("[data-c]"); if (!b) return; f.color = f.color === b.dataset.c ? "" : b.dataset.c; $$("#nb-color .chip", view).forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.c === f.color))); draw(); };

  $("#nb-out", view).onclick = async (e) => {
    const editBtn = e.target.closest("[data-edit-hl]");
    if (editBtn) {
      e.stopPropagation();
      const srcId = editBtn.dataset.editHl;
      const idx = Number(editBtn.dataset.hlIdx);
      const list = hl[srcId] || [];
      const h = list[idx];
      if (!h) return;
      let pickColor = h.color || "yellow";
      const m = modal({
        title: "Edit Highlight",
        body: `<form class="form" id="eh-f">
          <div><label class="lbl" for="eh-t">Quote</label><textarea class="field" id="eh-t" rows="4" style="font-family:var(--f-serif, Georgia, serif);font-size:14.5px">${esc(h.text || "")}</textarea></div>
          <div><label class="lbl" for="eh-n">Note</label><textarea class="field" id="eh-n" rows="3" style="font-family:var(--f-body);font-size:14px">${esc(h.note || "")}</textarea></div>
          <div class="nb-swatch-row">${Object.entries(COLORS).map(([c, hex]) => `<button type="button" class="nb-swatch" data-ec="${c}" aria-pressed="${c === pickColor}" style="background:${hex}"></button>`).join("")}</div>
        </form>`,
        actions: `<button class="btn btn-ghost" type="button" id="eh-del" style="margin-right:auto;color:var(--bad)">Delete</button><button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="eh-f">Save</button>`,
      });
      $$("[data-ec]", m.root).forEach((sw) => {
        sw.onclick = () => {
          pickColor = sw.dataset.ec;
          $$("[data-ec]", m.root).forEach((x) => x.setAttribute("aria-pressed", String(x === sw)));
        };
      });
      $("#eh-f", m.root).onsubmit = (ev) => {
        ev.preventDefault();
        h.text = $("#eh-t", m.root).value.trim() || h.text;
        h.note = $("#eh-n", m.root).value.trim();
        h.color = pickColor;
        kvSet("highlights", hl);
        m.close();
        toast("Highlight updated.");
        render(view, "notebook", []);
      };
      $("#eh-del", m.root).onclick = () => {
        list.splice(idx, 1);
        if (!list.length) delete hl[srcId];
        kvSet("highlights", hl);
        m.close();
        toast("Highlight deleted.");
        render(view, "notebook", []);
      };
      return;
    }

    const card = e.target.closest("[data-card]");
    if (card) {
      e.stopPropagation();
      const it = resolveSource(card.dataset.card);
      const { openQuoteCard } = await import("../recall.js");
      return openQuoteCard({ text: card.dataset.text, title: it.title, author: it.author || "" });
    }
    const bn = e.target.closest("[data-bmnote]");
    if (bn) {
      e.stopPropagation();
      const { getMarks, setMarks } = await import("../store.js");
      const list = await getMarks("bookmarks", bn.dataset.bmnote);
      const b = list.find((x) => String(x.created) === bn.dataset.created); if (!b) return;
      const m = modal({ title: "Bookmark", body: `<form class="form" id="bm-f"><div><label class="lbl" for="bm-l">Label</label><input class="field" id="bm-l" value="${esc(b.label || "")}" placeholder="${b.pos != null ? `Page ${b.pos + 1}` : ""}"></div>
        <div><label class="lbl" for="bm-n">Note</label><textarea class="field" id="bm-n" rows="4" style="font-family:var(--f-body);font-size:14px" autofocus>${esc(b.note || "")}</textarea></div></form>`,
        actions: `<button class="btn btn-ghost" type="button" id="bm-del" style="margin-right:auto;color:var(--bad)">Delete bookmark</button><button class="btn btn-accent" form="bm-f">Save</button>` });
      $("#bm-f", m.root).onsubmit = async (ev) => { ev.preventDefault(); b.label = $("#bm-l", m.root).value.trim() || b.label; b.note = $("#bm-n", m.root).value.trim(); await setMarks("bookmarks", bn.dataset.bmnote, list); m.close(); render(view, "notebook", []); };
      $("#bm-del", m.root).onclick = async () => { await setMarks("bookmarks", bn.dataset.bmnote, list.filter((x) => x !== b)); m.close(); render(view, "notebook", []); };
      return;
    }
    const o = e.target.closest("[data-openitem]");
    if (o) {
      const it = getItem(o.dataset.openitem);
      if (it) return openItem(it);
    }
    const j = e.target.closest("[data-jump]");
    if (!j) return;
    const it = getItem(j.dataset.jump);
    if (!it) return;
    const p = Number(j.dataset.p);
    openItem(it, it.type === "book" ? { para: p } : it.type === "audio" ? { chapter: p, t: j.dataset.t ? Number(j.dataset.t) : 0 } : { from: p });
  };

  // Flashcard Recall Deck
  $("#nb-flash", view)?.addEventListener("click", () => openFlashcards(filtered().filter((e) => e.kind === "hl")));
  // Quote Card Studio
  $("#nb-forge", view)?.addEventListener("click", async () => {
    const first = filtered().find((e) => e.kind === "hl");
    const { openQuoteCard } = await import("../recall.js");
    openQuoteCard(first ? { text: first.text, title: first.it?.title || "", author: first.it?.author || "" } : {});
  });
  // Keyword Cloud Ribbon
  const cloudBox = $("#nb-cloud", view);
  if (cloudBox && hlOnly.length) {
    const counts = new Map();
    for (const h of hlOnly) {
      for (const w of extractKeywords(`${h.text || ""} ${h.note || ""}`)) {
        counts.set(w, (counts.get(w) || 0) + 1);
      }
    }
    const topWords = [...counts.entries()].filter(([, n]) => n >= 1).sort((a, b) => b[1] - a[1]).slice(0, 14);
    if (topWords.length) {
      cloudBox.innerHTML = `<span class="nb-cloud-lbl">Themes:</span>` + topWords.map(([w, n]) =>
        `<button type="button" class="chip nb-kw" data-kw="${esc(w)}" aria-pressed="false">#${esc(w)} <small>${n}</small></button>`
      ).join("");
      cloudBox.onclick = (e) => {
        const b = e.target.closest("[data-kw]");
        if (!b) return;
        const kw = b.dataset.kw;
        const next = f.q.toLowerCase() === kw ? "" : kw;
        f.q = next;
        const inp = $("#nb-q", view);
        if (inp) inp.value = next;
        $$("[data-kw]", cloudBox).forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.kw === next)));
        draw();
      };
    }
  }

  // Spark Connection (Commonplace Alchemy)
  $("#nb-connect", view)?.addEventListener("click", () => {
    const pool = hlOnly.slice();
    if (pool.length < 2) return toast("Add at least two highlights first.");
    let pair = [];
    const roll = () => {
      const a = pool[Math.floor(Math.random() * pool.length)];
      const others = pool.filter((x) => x !== a && x.it.id !== a.it.id);
      const b = (others.length ? others : pool.filter((x) => x !== a))[Math.floor(Math.random() * (others.length || pool.length - 1))];
      pair = [a, b];
    };
    roll();
    const m = modal({
      title: "Spark Connection · Commonplace Alchemy",
      body: `<div id="nc-body"></div>`,
      actions: `<button class="btn" type="button" id="nc-shuffle">${icon("spark")} New pair</button><button class="btn btn-accent" type="button" id="nc-save">${icon("plus")} Save synthesis</button>`,
    });
    const paint = () => {
      $("#nc-body", m.root).innerHTML = `
        <p class="muted" style="margin:0 0 12px">Find the hidden thread between two passages and record a synthesis note in your Commonplace Book.</p>
        <div class="nc-pair">
          ${pair.map((p, i) => `
            <div class="nc-card">
              <span class="eyebrow">Passage ${i === 0 ? "A" : "B"} · ${esc(p.it.title)}</span>
              <blockquote>“${esc(String(p.text || "").slice(0, 260))}${String(p.text || "").length > 260 ? "…" : ""}”</blockquote>
            </div>
          `).join("")}
        </div>
        <textarea class="field" id="nc-note" rows="3" placeholder="What connects these two ideas? Write a bridge thought…" style="margin-top:12px;width:100%"></textarea>
      `;
    };
    paint();
    $("#nc-shuffle", m.root).onclick = () => { roll(); paint(); };
    $("#nc-save", m.root).onclick = async () => {
      const thought = ($("#nc-note", m.root)?.value || "").trim();
      if (!thought) return toast("Write a synthesis thought first.");
      const all = (await kvGet("highlights", {})) || {};
      if (!all.commonplace) all.commonplace = [];
      all.commonplace.unshift({
        text: thought,
        note: `Bridge: “${pair[0].it.title}” ↔ “${pair[1].it.title}”`,
        color: "blue",
        p: 0,
        created: Math.floor(Date.now() / 1000),
      });
      await kvSet("highlights", all);
      m.close();
      toast("Synthesis saved to Commonplace Book!");
      render(view, "notebook", []);
    };
  });

  // Readwise-style random quote resurface
  $("#nb-spark", view)?.addEventListener("click", () => {
    const pool = filtered().filter((e) => e.kind === "hl");
    if (!pool.length) return toast("Save at least one highlight first.");
    let cur = pool[Math.floor(Math.random() * pool.length)];
    const m = modal({
      title: "Resurfaced highlight",
      body: `<blockquote id="sp-q" style="margin:0;padding:16px 18px;border-left:4px solid var(--accent);background:var(--surface-2, var(--surface));border-radius:10px;font:500 17px/1.6 var(--f-serif, Georgia, serif)"></blockquote>
        <p id="sp-n" class="muted" style="margin:10px 0 0;font-size:13.5px"></p>
        <p id="sp-m" class="muted" style="margin:8px 0 0;font-size:12.5px"></p>`,
      actions: `<button class="btn" type="button" id="sp-copy">Copy</button><button class="btn" type="button" id="sp-open">Open title</button><button class="btn btn-accent" type="button" id="sp-next">Another one</button>`,
    });
    const show = () => {
      $("#sp-q", m.root).textContent = cur.text || "";
      $("#sp-n", m.root).textContent = cur.note ? `Note: ${cur.note}` : "";
      $("#sp-m", m.root).textContent = [cur.it.title, cur.it.author || cur.it.series].filter(Boolean).join(" — ");
    };
    $("#sp-next", m.root).onclick = () => { cur = pool[Math.floor(Math.random() * pool.length)]; show(); };
    $("#sp-copy", m.root).onclick = () => navigator.clipboard?.writeText(`"${cur.text}" — ${cur.it.title}`).then(() => toast("Copied quote."));
    $("#sp-open", m.root).onclick = () => { m.close(); location.hash = `item/${encodeURIComponent(cur.it.id)}`; };
    show();
  });

  const asMarkdown = () => {
    const list = filtered();
    const byItem = new Map();
    for (const e of list) { if (!byItem.has(e.it.id)) byItem.set(e.it.id, []); byItem.get(e.it.id).push(e); }
    return `# Kitsune notebook\n\nExported ${new Date().toLocaleDateString()}\n\n` + [...byItem.values()].map((g) =>
      `## ${g[0].it.title}${g[0].it.author ? ` — ${g[0].it.author}` : ""}\n\n` + g.map((e) => e.kind === "hl"
        ? `> ${e.text.replace(/\n/g, "\n> ")}\n${e.note ? `\n${e.note}\n` : ""}`
        : `- Bookmark: ${e.label || (e.it.type === "manga" ? `page ${e.pos + 1}` : `paragraph ${e.pos + 1}`)}`).join("\n\n")).join("\n\n");
  };
  const downloadFile = (content, filename, mime) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = filename;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 20_000);
  };
  $("#nb-export", view)?.addEventListener("click", () => {
    downloadFile(asMarkdown(), `kitsune-notebook-${new Date().toISOString().slice(0, 10)}.md`, "text/markdown");
  });
  $("#nb-obsidian", view)?.addEventListener("click", () => {
    const list = filtered();
    if (!list.length) return toast("Nothing to export yet.");
    const byItem = new Map();
    for (const e of list) { if (!byItem.has(e.it.id)) byItem.set(e.it.id, []); byItem.get(e.it.id).push(e); }
    const day = new Date().toISOString().slice(0, 10);
    const body = [...byItem.values()].map((g) => {
      const it = g[0].it;
      const title = String(it.title || "Untitled").replace(/[\[\]]/g, "");
      const author = String(it.author || it.series || "").replace(/[\[\]]/g, "");
      const fm = [
        "---",
        `title: "${title.replace(/"/g, '\\"')}"`,
        ...(author ? [`author: "[[${author.replace(/"/g, '\\"')}]]"`] : []),
        `source: kitsune`,
        `type: ${it.type || "book"}`,
        `highlights: ${g.filter((x) => x.kind === "hl").length}`,
        `exported: ${day}`,
        `tags: [reading, kitsune-highlights]`,
        "---",
      ].join("\n");
      const items = g.map((e) => {
        if (e.kind === "hl") {
          const colorTag = e.color ? ` #hl-${e.color}` : "";
          const quote = `> [!quote]${colorTag}\n> ${e.text.replace(/\n/g, "\n> ")}`;
          return e.note ? `${quote}\n\n**Note:** ${e.note}` : quote;
        }
        return `- **Bookmark:** ${e.label || (it.type === "manga" ? `page ${e.pos + 1}` : `paragraph ${e.pos + 1}`)}${e.note ? ` — ${e.note}` : ""}`;
      }).join("\n\n");
      return `${fm}\n\n# [[${title}]]${author ? `\nBy [[${author}]]` : ""}\n\n${items}`;
    }).join("\n\n---\n\n");
    downloadFile(body, `kitsune-obsidian-${day}.md`, "text/markdown");
    toast(`Exported ${byItem.size} title${byItem.size === 1 ? "" : "s"} for Obsidian.`);
  });
  $("#nb-logseq", view)?.addEventListener("click", () => {
    const list = filtered();
    if (!list.length) return toast("Nothing to export yet.");
    const byItem = new Map();
    for (const e of list) { if (!byItem.has(e.it.id)) byItem.set(e.it.id, []); byItem.get(e.it.id).push(e); }
    const day = new Date().toISOString().slice(0, 10);
    const body = [...byItem.values()].map((g) => {
      const it = g[0].it;
      const author = it.author || it.series || "";
      const head = [
        `title:: ${it.title}`,
        ...(author ? [`author:: [[${author}]]`] : []),
        `source:: Kitsune`,
        `exported:: [[${day}]]`,
        `tags:: #reading #kitsune`,
      ].join("\n");
      const bullets = g.map((e) => {
        if (e.kind === "hl") {
          const q = `- > ${e.text.replace(/\n/g, "\n  > ")} #highlight${e.color ? ` #${e.color}` : ""}`;
          return e.note ? `${q}\n  - note:: ${e.note}` : q;
        }
        return `- Bookmark: ${e.label || (it.type === "manga" ? `page ${e.pos + 1}` : `paragraph ${e.pos + 1}`)} #bookmark${e.note ? `\n  - note:: ${e.note}` : ""}`;
      }).join("\n");
      return `${head}\n\n${bullets}`;
    }).join("\n\n---\n\n");
    downloadFile(body, `kitsune-logseq-${day}.md`, "text/markdown");
    toast(`Exported ${byItem.size} title${byItem.size === 1 ? "" : "s"} for Logseq.`);
  });
  $("#nb-json", view)?.addEventListener("click", () => {
    const list = filtered();
    if (!list.length) return toast("Nothing to export yet.");
    const payload = {
      app: "Kitsune",
      version: 1,
      exportedAt: new Date().toISOString(),
      count: list.length,
      entries: list.map((e) => ({
        kind: e.kind,
        title: e.it.title,
        author: e.it.author || e.it.series || "",
        type: e.it.type || "book",
        text: e.text || "",
        note: e.note || "",
        label: e.label || "",
        color: e.color || "",
        pos: e.pos ?? null,
        time: e.t ?? null,
        timestamp: e.ts ? new Date(e.ts * 1000).toISOString() : null,
      })),
    };
    downloadFile(JSON.stringify(payload, null, 2), `kitsune-notebook-${new Date().toISOString().slice(0, 10)}.json`, "application/json");
    toast(`Exported ${list.length} entries as JSON.`);
  });
  $("#nb-html", view)?.addEventListener("click", () => {
    const list = filtered();
    if (!list.length) return toast("Nothing to export yet.");
    const byItem = new Map();
    for (const e of list) { if (!byItem.has(e.it.id)) byItem.set(e.it.id, []); byItem.get(e.it.id).push(e); }
    const escH = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const sections = [...byItem.values()].map((g) => {
      const it = g[0].it;
      const cards = g.map((e) => e.kind === "hl"
        ? `<blockquote><p>${escH(e.text).replace(/\n/g, "<br>")}</p>${e.note ? `<small class="note"><strong>Note:</strong> ${escH(e.note)}</small>` : ""}</blockquote>`
        : `<p class="bm">Bookmark: ${escH(e.label || `pos ${(e.pos || 0) + 1}`)}${e.note ? ` — ${escH(e.note)}` : ""}</p>`
      ).join("\n");
      return `<section><h2>${escH(it.title)}${it.author ? ` <span>— ${escH(it.author)}</span>` : ""}</h2>${cards}</section>`;
    }).join("\n");
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Kitsune Reading Digest</title><style>body{font:16px/1.65 Georgia,serif;max-width:740px;margin:40px auto;padding:0 20px;color:#1e1c1a;background:#faf8f4}h1{font:700 28px/1.2 system-ui,sans-serif;margin:0 0 6px}header p{color:#666;margin:0 0 28px;font:13px system-ui,sans-serif}h2{font:700 19px/1.3 system-ui,sans-serif;margin:30px 0 12px;border-bottom:1px solid #e0dad0;padding-bottom:6px}h2 span{font-weight:400;color:#666}blockquote{margin:12px 0;padding:12px 16px;border-left:4px solid #d48935;background:#fff;border-radius:0 8px 8px 0}blockquote p{margin:0}small.note{display:block;margin-top:8px;font:13.5px/1.45 system-ui,sans-serif;color:#444}p.bm{font:14px system-ui,sans-serif;color:#555;margin:8px 0}@media print{body{background:#fff;margin:0;max-width:none}blockquote{break-inside:avoid}}</style></head><body><header><h1>Kitsune Reading Digest</h1><p>Exported ${new Date().toLocaleDateString()} · ${list.length} entries across ${byItem.size} titles</p></header>${sections}</body></html>`;
    downloadFile(html, `kitsune-digest-${new Date().toISOString().slice(0, 10)}.html`, "text/html");
    toast(`Exported HTML Reading Digest (${byItem.size} title${byItem.size === 1 ? "" : "s"}).`);
  });
  $("#nb-notion", view)?.addEventListener("click", () => {
    const list = filtered();
    if (!list.length) return toast("Nothing to export yet.");
    const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = list.map((e) => [
      e.it.title,
      e.it.author || e.it.series || "",
      e.kind === "hl" ? "Highlight" : "Bookmark",
      e.color || "",
      e.kind === "hl" ? (e.text || "") : (e.label || ""),
      e.note || "",
      e.kind === "hl" ? (e.p ?? "") : (e.pos ?? ""),
      e.ts ? new Date(e.ts * 1000).toISOString().slice(0, 10) : "",
    ]);
    const csv = ["Title,Author,Kind,Color,Quote,Note,Position,Date", ...rows.map((r) => r.map(cell).join(","))].join("\n");
    downloadFile(csv, `kitsune-notion-${new Date().toISOString().slice(0, 10)}.csv`, "text/csv");
    toast(`Exported ${rows.length} entries for Notion.`);
  });
  $("#nb-html", view)?.addEventListener("click", () => {
    const list = filtered();
    if (!list.length) return toast("Nothing to export yet.");
    const byItem = new Map();
    for (const e of list) { if (!byItem.has(e.it.id)) byItem.set(e.it.id, []); byItem.get(e.it.id).push(e); }
    const sections = [...byItem.values()].map((g) => {
      const it = g[0].it;
      const entriesHtml = g.map((e) => e.kind === "hl"
        ? `<blockquote>${esc(e.text)}${e.note ? `<p class="note">${esc(e.note)}</p>` : ""}</blockquote>`
        : `<p class="bm"><strong>Bookmark:</strong> ${esc(e.label || `Position ${(e.pos ?? 0) + 1}`)}${e.note ? ` — ${esc(e.note)}` : ""}</p>`).join("\n");
      return `<section><h2>${esc(it.title)}</h2>${it.author ? `<p class="meta">${esc(it.author)}</p>` : ""}${entriesHtml}</section>`;
    }).join("\n");
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Kitsune Reading Digest</title><style>body{font:16px/1.6 Georgia,serif;max-width:720px;margin:40px auto;padding:0 20px;color:#1d1e24;background:#faf8f4}h1{font-size:28px;margin-bottom:4px}h2{margin-top:32px;border-bottom:1px solid #ddd;padding-bottom:6px}.meta{color:#666;margin-top:0;font-style:italic}blockquote{margin:16px 0;padding:10px 16px;border-left:4px solid #c98a3b;background:#fff;border-radius:0 8px 8px 0}.note{color:#444;font-style:italic;margin:8px 0 0;font-size:14px}.bm{color:#444;font-size:14px}</style></head><body><h1>Kitsune Reading Digest</h1><p class="meta">Exported ${esc(new Date().toLocaleDateString())} · ${list.length} entries</p>${sections}</body></html>`;
    downloadFile(html, `kitsune-digest-${new Date().toISOString().slice(0, 10)}.html`, "text/html");
    toast(`Exported printable HTML digest (${list.length} entries).`);
  });
  $("#nb-readwise", view)?.addEventListener("click", () => {
    const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = filtered().filter((e) => e.kind === "hl").map((e) => [e.text, e.it.title, e.it.author || e.it.series || "", "", e.note || "", "", e.ts ? new Date(e.ts * 1000).toISOString().slice(0, 19).replace("T", " ") : ""]);
    if (!rows.length) return toast("There are no highlights to export yet.");
    const csv = ["Highlight,Title,Author,URL,Note,Location,Date", ...rows.map((r) => r.map(cell).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "kitsune-highlights-readwise.csv";
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30_000);
    toast(`Exported ${rows.length} highlights. Upload the file at readwise.io/import_bulk.`);
  });
  $("#nb-import", view)?.addEventListener("click", () => {
    const inp = document.createElement("input");
    inp.type = "file";
    inp.accept = ".json,.md,.txt,application/json,text/markdown,text/plain";
    inp.onchange = async () => {
      const f = inp.files?.[0];
      if (!f) return;
      try {
        const raw = await f.text();
        let imported = [];
        if (f.name.endsWith(".json") || raw.trim().startsWith("{")) {
          const data = JSON.parse(raw);
          const arr = Array.isArray(data) ? data : (data.entries || []);
          imported = arr.filter((x) => x && (x.text || x.label)).map((x) => ({
            kind: x.kind === "bm" ? "bm" : "hl",
            text: String(x.text || x.label || "").trim(),
            note: String(x.note || "").trim(),
            color: COLORS[x.color] ? x.color : "gold",
            title: String(x.title || "").trim(),
          }));
        } else {
          // Markdown blockquote parser
          const blocks = raw.split(/\n{2,}/);
          for (const b of blocks) {
            const lines = b.split("\n");
            const quotes = lines.filter((l) => l.trim().startsWith(">") && !l.trim().startsWith("> [!quote]")).map((l) => l.replace(/^\s*>\s?/, ""));
            if (quotes.length) imported.push({ kind: "hl", text: quotes.join("\n").trim(), note: "", color: "gold", title: "" });
          }
        }
        if (!imported.length) return toast("No highlights found in that file.");
        const all = (await kvGet("highlights", {})) || {};
        if (!all.commonplace) all.commonplace = [];
        const now = Math.floor(Date.now() / 1000);
        for (const h of imported) {
          all.commonplace.push({
            id: uid(),
            text: h.text,
            note: [h.title ? `[${h.title}]` : "", h.note].filter(Boolean).join(" "),
            color: h.color,
            created: now,
          });
        }
        await kvSet("highlights", all);
        toast(`Imported ${plural(imported.length, "highlight")} into Notebook.`);
        render(view, _name, params);
      } catch (err) {
        toast(`Import failed: ${err.message || "invalid file"}`);
      }
    };
    inp.click();
  });
  $("#nb-copy", view)?.addEventListener("click", async () => { try { await navigator.clipboard.writeText(asMarkdown()); toast("Notebook copied."); } catch { toast("Couldn't copy. Your browser blocked the clipboard."); } });
  draw();
}

// ---------- Flashcard Recall Deck ----------
function openFlashcards(deck) {
  if (!deck.length) return toast("Save at least one highlight to review flashcards.");
  let list = deck.slice();
  let idx = 0;
  let flipped = false;
  const m = modal({
    title: "Quote Recall Deck",
    body: `<div id="nb-fc-body"></div>`,
  });
  const body = $("#nb-fc-body", m.root);
  const drawCard = () => {
    const e = list[idx];
    const col = COLORS[e.color] || COLORS.gold;
    body.innerHTML = `
      <div class="nb-flash-wrap">
        <div class="nb-flash-card" id="nb-fc-card" style="border-color:${col}66">
          <div class="nb-flash-meta" style="color:${col}">${flipped ? esc(e.it.title) : `Card ${idx + 1} / ${list.length} · Tap or Space to reveal source`}</div>
          <p class="nb-flash-q">“${esc(e.text)}”</p>
          ${flipped ? `<div class="nb-flash-note">${e.it.author ? `<strong>${esc(e.it.author)}</strong><br>` : ""}${e.note ? esc(e.note) : "<em>No note added yet.</em>"}</div>` : ""}
        </div>
      </div>
      <div class="nb-flash-nav">
        <button class="btn" type="button" id="nb-fc-prev">← Prev</button>
        <div style="display:flex;gap:6px">
          <button class="btn" type="button" id="nb-fc-shuf">Shuffle</button>
          <button class="btn" type="button" id="nb-fc-copy">Copy</button>
          <button class="btn btn-accent" type="button" id="nb-fc-flip">${flipped ? "Hide source" : "Reveal source"}</button>
        </div>
        <button class="btn" type="button" id="nb-fc-next">Next →</button>
      </div>
    `;
    const flip = () => { flipped = !flipped; drawCard(); };
    $("#nb-fc-card", body).onclick = flip;
    $("#nb-fc-flip", body).onclick = flip;
    $("#nb-fc-prev", body).onclick = () => { idx = (idx - 1 + list.length) % list.length; flipped = false; drawCard(); };
    $("#nb-fc-next", body).onclick = () => { idx = (idx + 1) % list.length; flipped = false; drawCard(); };
    $("#nb-fc-shuf", body).onclick = () => { list = list.sort(() => Math.random() - 0.5); idx = 0; flipped = false; drawCard(); toast("Shuffled deck!"); };
    $("#nb-fc-copy", body).onclick = () => navigator.clipboard?.writeText(`“${e.text}” — ${e.it.title}`).then(() => toast("Copied quote."));
  };
  m.root.addEventListener("keydown", (ev) => {
    if (ev.code === "Space") { ev.preventDefault(); flipped = !flipped; drawCard(); }
    else if (ev.code === "ArrowRight") { idx = (idx + 1) % list.length; flipped = false; drawCard(); }
    else if (ev.code === "ArrowLeft") { idx = (idx - 1 + list.length) % list.length; flipped = false; drawCard(); }
  });
  drawCard();
}

// ---------- Mind Map Knowledge Graph ----------
async function renderMindMap(view, due) {
  setCrumbs([["Notebook", "notebook"], ["Mind Map", ""]]);
  const { entries } = await collectEntries();
  const hlOnly = entries.filter((e) => e.kind === "hl");

  view.innerHTML = `
    <div class="page-head">
      <div><p class="eyebrow">Connections</p><h1 class="h1">Notebook Mind Map</h1>
        <p class="lede">Interactive knowledge graph linking your books and quotes by shared concepts &amp; keywords.</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn" type="button" id="nb-g-reheat">Re-layout</button>
        <a class="btn btn-accent" href="#notebook">Back to Notebook</a>
      </div>
    </div>
    ${nbTabs("graph", due)}
    ${hlOnly.length ? `
      <div class="nb-graph-shell">
        <div class="nb-graph-stage">
          <div class="nb-graph-hud">
            <span class="nb-graph-pill" id="nb-g-stats">Loading graph…</span>
            <span class="nb-graph-pill">Drag nodes · Click to inspect</span>
          </div>
          <canvas class="nb-graph-canvas" id="nb-g-canvas"></canvas>
        </div>
        <aside class="nb-graph-side" id="nb-g-side">
          <strong style="font-size:13px">Click any node</strong>
          <p class="muted" style="font-size:12.5px;margin:0">Gold hubs are your books/sources. Smaller colored orbs are saved quotes linked by shared keywords across your library.</p>
        </aside>
      </div>
    ` : emptyState("Save a few highlights first.", "Once you have highlights (from books, Scriptarium, or the quick composer), Mind Map connects their shared ideas automatically.", `<a class="btn btn-accent" href="#notebook">Add a quote</a>`)}`;

  wireNb(view);
  if (!hlOnly.length) return;

  const canvas = $("#nb-g-canvas", view);
  const ctx = canvas.getContext("2d");
  const side = $("#nb-g-side", view);
  let w = 680, h = 460;
  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    w = Math.max(300, r.width);
    h = 460;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  // Build nodes (source hubs + highlight orbs) & edges (ownership + shared keywords)
  const nodes = [];
  const edges = [];
  const hubMap = new Map();
  const hlNodes = [];

  hlOnly.slice(0, 80).forEach((e, i) => {
    if (!hubMap.has(e.it.id)) {
      const ang = (hubMap.size * 2.1);
      const hub = { id: "hub:" + e.it.id, kind: "hub", label: e.it.title, color: "#f6c46a", r: 16, x: w / 2 + Math.cos(ang) * 110, y: h / 2 + Math.sin(ang) * 90, vx: 0, vy: 0, entries: [] };
      hubMap.set(e.it.id, hub);
      nodes.push(hub);
    }
    const hub = hubMap.get(e.it.id);
    hub.entries.push(e);
    const n = {
      id: "hl:" + i,
      kind: "hl",
      label: e.text.slice(0, 32),
      color: COLORS[e.color] || COLORS.gold,
      r: 8,
      x: hub.x + (Math.random() - 0.5) * 90,
      y: hub.y + (Math.random() - 0.5) * 90,
      vx: 0, vy: 0,
      entry: e,
      kw: extractKeywords(e.text + " " + (e.note || "")),
    };
    hlNodes.push(n);
    nodes.push(n);
    edges.push({ a: hub, b: n, kind: "own", rest: 74 });
  });

  // Connect highlights that share keywords
  let conceptLinks = 0;
  for (let i = 0; i < hlNodes.length; i++) {
    for (let j = i + 1; j < hlNodes.length; j++) {
      const shared = hlNodes[i].kw.filter((k) => hlNodes[j].kw.includes(k));
      if (shared.length >= 1) {
        edges.push({ a: hlNodes[i], b: hlNodes[j], kind: "kw", label: shared[0], rest: 105 });
        conceptLinks++;
      }
    }
  }
  $("#nb-g-stats", view).textContent = `${hubMap.size} sources · ${hlNodes.length} quotes · ${conceptLinks} concept links`;

  let selected = null;
  let dragging = null;
  let running = true;

  function step() {
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      // Gentle center gravity
      a.vx += (w / 2 - a.x) * 0.0022;
      a.vy += (h / 2 - a.y) * 0.0022;
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const d2 = dx * dx + dy * dy + 1;
        const force = 720 / d2;
        const d = Math.sqrt(d2);
        a.vx -= (dx / d) * force; a.vy -= (dy / d) * force;
        b.vx += (dx / d) * force; b.vy += (dy / d) * force;
      }
    }
    for (const ed of edges) {
      const dx = ed.b.x - ed.a.x, dy = ed.b.y - ed.a.y;
      const d = Math.hypot(dx, dy) || 1;
      const k = ed.kind === "own" ? 0.04 : 0.014;
      const f = (d - ed.rest) * k;
      ed.a.vx += (dx / d) * f; ed.a.vy += (dy / d) * f;
      ed.b.vx -= (dx / d) * f; ed.b.vy -= (dy / d) * f;
    }
    for (const n of nodes) {
      if (n === dragging) continue;
      n.vx *= 0.84; n.vy *= 0.84;
      n.x = Math.max(28, Math.min(w - 28, n.x + n.vx));
      n.y = Math.max(46, Math.min(h - 24, n.y + n.vy));
    }
  }

  function render() {
    if (!running || !document.body.contains(canvas)) return;
    step();
    ctx.clearRect(0, 0, w, h);

    for (const ed of edges) {
      ctx.beginPath();
      ctx.moveTo(ed.a.x, ed.a.y);
      ctx.lineTo(ed.b.x, ed.b.y);
      if (ed.kind === "own") {
        ctx.strokeStyle = "rgba(246, 196, 106, 0.24)";
        ctx.lineWidth = 1.2;
      } else {
        ctx.strokeStyle = "rgba(125, 211, 252, 0.42)";
        ctx.lineWidth = 1.5;
      }
      ctx.stroke();
    }

    for (const n of nodes) {
      const isSel = selected === n;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r + (isSel ? 3 : 0), 0, Math.PI * 2);
      ctx.fillStyle = n.color;
      ctx.fill();
      if (isSel || n.kind === "hub") {
        ctx.strokeStyle = "#fff8ed";
        ctx.lineWidth = isSel ? 2.5 : 1.2;
        ctx.stroke();
      }
      if (n.kind === "hub") {
        ctx.font = "700 11px system-ui, sans-serif";
        ctx.fillStyle = "#fff6e6";
        ctx.textAlign = "center";
        ctx.fillText(n.label.length > 22 ? n.label.slice(0, 22) + "…" : n.label, n.x, n.y + n.r + 14);
      }
    }
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);

  function pickNode(px, py) {
    return nodes.find((n) => Math.hypot(n.x - px, n.y - py) <= n.r + 6) || null;
  }
  function updateSide(n) {
    if (!n) return;
    if (n.kind === "hub") {
      side.innerHTML = `<strong style="font-size:14px">${esc(n.label)}</strong><span class="muted" style="font-size:12px">${plural(n.entries.length, "saved quote")}</span>` +
        n.entries.map((e) => `<div class="nb-graph-hit" style="border-left-color:${COLORS[e.color] || COLORS.gold}">“${esc(e.text)}”${e.note ? `<div class="muted" style="margin-top:4px">${esc(e.note)}</div>` : ""}</div>`).join("");
    } else {
      const linked = edges.filter((ed) => ed.kind === "kw" && (ed.a === n || ed.b === n)).map((ed) => ed.a === n ? ed.b : ed.a);
      side.innerHTML = `<strong style="font-size:13px;color:${n.color}">${esc(n.entry.it.title)}</strong>
        <div class="nb-graph-hit" style="border-left-color:${n.color}">“${esc(n.entry.text)}”${n.entry.note ? `<div class="muted" style="margin-top:5px">${esc(n.entry.note)}</div>` : ""}</div>
        <div class="muted" style="font-size:11.5px">Keywords: ${n.kw.slice(0, 6).map((k) => `<code>${esc(k)}</code>`).join(" ") || "none"}</div>
        ${linked.length ? `<strong style="font-size:12px;margin-top:4px">Connected quotes (${linked.length})</strong>` + linked.map((ln) => `<div class="nb-graph-hit" style="border-left-color:${ln.color}"><small class="muted">${esc(ln.entry.it.title)}</small><br>“${esc(ln.entry.text)}”</div>`).join("") : ""}`;
    }
  }

  canvas.addEventListener("pointerdown", (e) => {
    const r = canvas.getBoundingClientRect();
    const n = pickNode(e.clientX - r.left, e.clientY - r.top);
    dragging = n;
    if (n) { selected = n; updateSide(n); }
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const r = canvas.getBoundingClientRect();
    dragging.x = e.clientX - r.left;
    dragging.y = e.clientY - r.top;
    dragging.vx = 0; dragging.vy = 0;
  });
  window.addEventListener("pointerup", () => { dragging = null; });
  $("#nb-g-reheat", view).onclick = () => {
    nodes.forEach((n) => { n.vx += (Math.random() - 0.5) * 14; n.vy += (Math.random() - 0.5) * 14; });
  };
  return () => { running = false; };
}

// ---------- vocabulary ----------
let _stage = null; import("../lookup.js").then((m) => (_stage = m));
const stageOf = (v) => (_stage ? _stage.stage(v) : ["New", "Learning", "Learning", "Familiar", "Known", "Mastered"][v.box || 0]);
const stageTip = (v) => { const r = _stage?.recallNow(v); return r == null ? "Not reviewed yet" : `Chance you remember it now: ${Math.round(r * 100)}%`; };
function statsPanel(s) {
  const max = Math.max(1, ...s.forecast), bar = (n, i) => `<rect x="${i * 22}" y="${52 - (n / max) * 48}" width="16" height="${(n / max) * 48}" rx="3" fill="currentColor" opacity="${i === 0 ? 1 : .55}"><title>${i === 0 ? "Today or overdue" : `In ${i} day${i > 1 ? "s" : ""}`}: ${n}</title></rect>`;
  return `<div class="panel" style="display:flex;gap:28px;flex-wrap:wrap;align-items:flex-end;margin:12px 0"><div><p class="eyebrow" style="margin:0">Due over the next 14 days</p><svg width="308" height="56" viewBox="0 0 308 56" style="color:var(--accent, #f2a03f)" role="img" aria-label="Reviews due each day">${s.forecast.map(bar).join("")}</svg></div>
    <div><p class="eyebrow" style="margin:0">Recall right now</p><strong style="font-size:26px">${s.retention == null ? "–" : Math.round(s.retention * 100) + "%"}</strong><small class="muted"> average chance</small></div>
    <div><p class="eyebrow" style="margin:0">Answered right</p><strong style="font-size:26px">${s.accuracy == null ? "–" : Math.round(s.accuracy * 100) + "%"}</strong><small class="muted"> of ${s.reviews} reviews</small></div></div>`;
}
async function renderVocab(view, due) {
  setCrumbs([["Notebook", "notebook"], ["Vocabulary", ""]]);
  const { getVocab, deleteWord } = await import("../lookup.js");
  const list = (await getVocab()).sort((a, b) => b.created - a.created);
  const { vocabStats } = await import("../lookup.js"), vstats = vocabStats(list);
  let q = "";
  let stageFilter = "";
  let sortBy = "newest";
  view.innerHTML = `
    <div class="page-head"><div><p class="eyebrow">Yours</p><h1 class="h1">Notebook</h1>
      <p class="lede">${plural(list.length, "word")} saved from your reading. Review them with flashcards; words you know come back less often.</p></div>
      ${list.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" type="button" id="vc-csv">${icon("download")}Anki CSV</button>
        <button class="btn" type="button" id="vc-md">${icon("download")}Markdown</button>
        <button class="btn" type="button" id="vc-add">${icon("plus")}Add a word</button><button class="btn btn-accent" type="button" id="vc-review" ${due ? "" : "disabled"}>${icon("play")}${due ? `Review ${due} ${due === 1 ? "word" : "words"}` : "Nothing due"}</button></div>` : ""}</div>
    ${nbTabs("vocab", due)}
    ${list.length ? `<div class="toolbar" style="flex-wrap:wrap;gap:8px"><div class="search" style="flex:1 1 240px;max-width:340px">${icon("search")}<input class="field" id="vc-q" type="search" placeholder="Search your words"></div>
      <select class="field" id="vc-sort" aria-label="Sort words" style="max-width:160px">
        <option value="newest">Sort: Newest</option>
        <option value="alpha">Sort: A–Z</option>
        <option value="stage">Sort: Mastery</option>
      </select>
      <div class="chips" id="vc-stages">
        <button class="chip" type="button" data-vs="" aria-pressed="true">All (${list.length})</button>
        ${["New", "Learning", "Familiar", "Known", "Mastered"].map((x) => `<button class="chip" type="button" data-vs="${x}" aria-pressed="false">${x} (${vstats.stages[x]})</button>`).join("")}
      </div></div>
      ${statsPanel(vstats)}<div class="list" id="vc-list"></div>`
      : emptyState("No words yet.", "In a book, select a word, choose Define, then Save word. It shows up here for review.", `<a class="btn" href="#books">Find a book</a>`)}`;
  wireNb(view);
  if (!list.length) return;
  const draw = () => {
    const rows = list
      .filter((v) => (!stageFilter || stageOf(v) === stageFilter) && (!q || `${v.word} ${v.def} ${v.book}`.toLowerCase().includes(q)))
      .slice()
      .sort((a, b) => {
        if (sortBy === "alpha") return String(a.word).localeCompare(String(b.word));
        if (sortBy === "stage") return (b.box || 0) - (a.box || 0);
        return (b.created || 0) - (a.created || 0);
      });
    $("#vc-list", view).innerHTML = rows.map((v) => `<div class="row" style="grid-template-columns:minmax(0,1fr) auto;cursor:default">
      <div class="row-main"><strong style="font-family:var(--f-book, Georgia);font-size:17px">${esc(v.word)} <span class="muted" style="font-size:12px;font-family:var(--f-body);font-weight:400">${esc(v.pos || "")}</span></strong>
        <span style="font-size:14px;white-space:normal">${esc(v.def || "")}</span>
        ${v.context ? `<span class="sub" style="white-space:normal;font-style:italic">“${esc(v.context.length > 160 ? v.context.slice(0, 160) + "…" : v.context)}”</span>` : ""}
        <span class="sub">${esc(v.book || "")} · ${timeAgo(v.created)}</span></div>
      <div class="row-side"><span class="pill ${(v.box || 0) >= 4 ? "completed" : (v.box || 0) >= 1 ? "reading" : ""}" title="${stageTip(v)}">${stageOf(v)}</span><button class="icon-btn" type="button" data-del="${esc(v.id)}" aria-label="Delete ${esc(v.word)}">${icon("trash")}</button></div></div>`).join("") || `<p class="status">Nothing matches.</p>`;
  };
  $("#vc-q", view).oninput = (e) => { q = e.target.value.trim().toLowerCase(); draw(); };
  $("#vc-sort", view).onchange = (e) => { sortBy = e.target.value; draw(); };
  $$("[data-vs]", view).forEach((b) => {
    b.onclick = () => {
      stageFilter = b.dataset.vs;
      $$("[data-vs]", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      draw();
    };
  });
  $("#vc-md", view).onclick = () => {
    const md = `# Kitsune Vocabulary\n\n` + list.map((v) => `- **${v.word}**${v.pos ? ` (*${v.pos}*)` : ""}: ${v.def || ""}${v.context ? `\n  > “${v.context}”` : ""}${v.book ? ` — *${v.book}*` : ""}`).join("\n");
    const url = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url; a.download = "kitsune-vocabulary.md";
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };
  $("#vc-list", view).onclick = async (e) => { const b = e.target.closest("[data-del]"); if (b) { await deleteWord(b.dataset.del); const idx = list.findIndex((v) => v.id === b.dataset.del); if (idx >= 0) list.splice(idx, 1); draw(); } };
  $("#vc-review", view).onclick = () => review(view);
  $("#vc-add", view).onclick = async () => {
    const { saveWord, define } = await import("../lookup.js");
    const m = modal({ title: "Add a word", body: `<form class="form" id="aw-f"><label class="lbl" for="aw-w">Word</label><input class="field" id="aw-w" required autofocus><label class="lbl" for="aw-d">Meaning (leave empty to look it up)</label><input class="field" id="aw-d"><label class="lbl" for="aw-c">A sentence with it (optional, makes a fill-in-the-blank card)</label><input class="field" id="aw-c"><p class="status" id="aw-s"></p></form>`, actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="aw-f">Save</button>` });
    $("#aw-f", m.root).onsubmit = async (e) => {
      e.preventDefault(); const word = $("#aw-w", m.root).value.trim(); let def = $("#aw-d", m.root).value.trim(), pos = "";
      if (!def) { $("#aw-s", m.root).textContent = "Looking it up…"; try { const d = await define(word); def = d.senses[0].defs[0] || ""; pos = d.senses[0].pos || ""; } catch (err) { $("#aw-s", m.root).textContent = err.message + " Type a meaning instead."; return; } }
      const ok = await saveWord({ word, def, pos, context: $("#aw-c", m.root).value.trim(), book: "Added by hand" });
      m.close(); toast(ok ? "Saved." : "You already have that word."); render(view, "notebook", ["vocab"]);
    };
  };
  $("#vc-csv", view).onclick = () => {
    const cell = (s) => `"${String(s || "").replace(/"/g, '""')}"`;
    const csv = list.map((v) => [v.word, `${v.pos ? v.pos + ": " : ""}${v.def || ""}${v.context ? `<br><i>${v.context}</i>` : ""}`, v.book].map(cell).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url; a.download = "kitsune-vocabulary.csv";
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };
  draw();
}

const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function cloze(v, flipped) {
  const ctx = (v.context || "").trim(), re = ctx && new RegExp(reEsc(v.word), "i");
  if (!flipped && re && re.test(ctx) && localStorage.getItem("kitsune.cloze") !== "0") return `<p style="margin:0;font-family:Literata,Georgia,serif;font-size:20px;line-height:1.5">“${esc(ctx.slice(0, 220)).replace(new RegExp(reEsc(esc(v.word)), "i"), '<span style="border-bottom:2px solid currentColor;padding:0 1.4em">&nbsp;</span>')}”</p><span class="muted" style="font-size:13px">What word fits here?</span>`;
  return `<strong style="font-family:Literata,Georgia,serif;font-size:32px">${esc(v.word)} <button class="icon-btn" type="button" data-say aria-label="Say the word" title="Say it (S)">🔊</button></strong>`;
}
async function review(view) {
  const L = await import("../lookup.js");
  const queue = L.dueWords(await L.getVocab()).sort((a, b) => (a.due || 0) - (b.due || 0)).slice(0, 40);
  const total = queue.length, tally = { 1: 0, 2: 0, 3: 0, 4: 0 }; let done = 0, last = null;
  const m = modal({ title: "Review", body: `<div id="fc"></div>`, onClose: () => render(view, "notebook", ["vocab"]) });
  const show = (flipped = false) => {
    const fc = $("#fc", m.root), v = queue[0];
    if (!v) {
      fc.innerHTML = `<div style="text-align:center;display:grid;gap:12px;padding:20px 0"><p class="eyebrow">Done</p><p class="h2">${done} cards reviewed</p><p class="muted" style="margin:0">Again ${tally[1]} · Hard ${tally[2]} · Good ${tally[3]} · Easy ${tally[4]}</p><p class="muted" style="margin:0">Each word comes back just before you'd forget it.</p><button class="btn btn-accent" type="button" data-close>Close</button></div>`; return;
    }
    const pv = L.previews(v), lbl = (g) => (g === 1 && pv[1] < 3600 ? "<10m" : L.fmtDue(pv[g]));
    fc.innerHTML = `<div style="display:flex;justify-content:space-between;margin:0 0 12px"><span class="muted mono" style="font-size:12px">${done} / ${total}</span><span class="muted mono" style="font-size:12px">${L.stage(v)}${last ? ' · <a href="#" id="fc-undo">undo (Z)</a>' : ""}</span></div>
      <div style="min-height:220px;display:grid;place-items:center;text-align:center;padding:24px;border-radius:12px;background:var(--surface);border:1px solid var(--line)">
        <div style="display:grid;gap:12px">${cloze(v, flipped)}
        ${flipped ? `<span class="muted">${esc(v.pos || "")}</span><p style="margin:0;font-size:16px">${esc(v.def || "")}</p>${v.context ? `<p class="muted" style="margin:0;font-style:italic;font-size:14px">“${esc(v.context.slice(0, 200))}”</p>` : ""}`
          : `<span class="muted" style="font-size:14px">Do you remember what it means?</span>`}</div></div>
      <div style="display:flex;gap:8px;justify-content:center;margin-top:16px;flex-wrap:wrap">
        ${flipped ? [[1, "Again"], [2, "Hard"], [3, "Good"], [4, "Easy"]].map(([g, name]) => `<button class="btn ${g === 3 ? "btn-accent" : ""} btn-lg" type="button" data-g="${g}" style="display:grid;gap:2px;min-width:78px"><span>${name}</span><small style="opacity:.7;font-size:11px">${lbl(g)} · ${g}</small></button>`).join("")
          : `<button class="btn btn-accent btn-lg" type="button" id="fc-flip">Show meaning (space)</button>`}</div>`;
    if (!flipped) $("#fc-flip", m.root).onclick = () => show(true);
    $("#fc-undo", m.root)?.addEventListener("click", (e) => { e.preventDefault(); undo(); });
  };
  const grade = async (g) => {
    const v = queue.shift(); if (!v) return;
    const r = await L.gradeWord(v.id, g); tally[g]++; last = { v, before: r?.before, g };
    if (g === 1) queue.push(v); else done++;
    show(false);
  };
  const undo = async () => {
    if (!last) return; const { v, before, g } = last; last = null;
    await L.undoGrade(v.id, before); tally[g]--; if (g === 1) { const i = queue.lastIndexOf(v); if (i >= 0) queue.splice(i, 1); } else done--;
    queue.unshift(v); show(false);
  };
  const say = (v) => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(v.word); u.lang = document.documentElement.lang || "en"; speechSynthesis.speak(u); } catch {} };
  m.root.addEventListener("click", (e) => { if (e.target.closest("[data-say]")) return say(queue[0]); const b = e.target.closest("[data-g]"); if (b) grade(Number(b.dataset.g)); });
  m.root.addEventListener("keydown", (e) => {
    if (e.key === " " && $("#fc-flip", m.root)) { e.preventDefault(); $("#fc-flip", m.root).click(); }
    else if (/^[1-4]$/.test(e.key) && $("[data-g]", m.root)) grade(Number(e.key));
    else if ((e.key === "z" || e.key === "Z") && last) undo();
    else if ((e.key === "s" || e.key === "S") && queue[0]) say(queue[0]);
    else if (e.key === "c" || e.key === "C") { localStorage.setItem("kitsune.cloze", localStorage.getItem("kitsune.cloze") === "0" ? "1" : "0"); show(!!$("[data-g]", m.root)); }
  });
  show(false);
}

// ---------- web clips ----------
const CLIP_HEX = { yellow: "#e8c34a", green: "#6fbf6f", blue: "#6f9fe0", pink: "#e07aa5" };
async function renderWebClips(view, due) {
  setCrumbs([["Notebook", "notebook"], ["Web clips", ""]]);
  const all = Object.values((await kvGet("webClips", {})) || {}).sort((a, b) => (b.t || 0) - (a.t || 0));
  const n = all.reduce((a, p) => a + p.clips.length, 0);
  view.innerHTML = `<div class="page-head"><div><p class="eyebrow">Yours</p><h1 class="h1">Notebook</h1><p class="lede">${plural(n, "highlight")} from ${plural(all.length, "web page")}. Select text in Kitsune's browser to add more.</p></div>
      ${n ? `<button class="btn" type="button" id="wc-copy">Copy as Markdown</button>` : ""}</div>
    ${nbTabs("web", due)}
    ${all.length ? `<div class="wc-pages">${all.map((p) => `<section class="panel wc-page"><a class="wc-h" href="#web/${encodeURIComponent(p.url)}"><strong>${esc(p.title || p.url)}</strong><small>${esc(new URL(p.url).hostname.replace(/^www\./, ""))}</small></a>
      ${p.clips.map((c) => `<blockquote class="wc-clip" style="--c:${CLIP_HEX[c.color] || CLIP_HEX.yellow}">${esc(c.text)}<small>${timeAgo(Math.floor((c.t || Date.now()) / 1000))}</small></blockquote>`).join("")}</section>`).join("")}</div>`
      : emptyState("No web clips yet.", "Open a page in the Browser, select some text and pick a colour. It shows up here.", `<a class="btn btn-accent" href="#web">Open the browser</a>`)}`;
  wireNb(view);
  $("#wc-copy", view)?.addEventListener("click", () => {
    const md = all.map((p) => `## [${p.title || p.url}](${p.url})\n\n${p.clips.map((c) => `> ${c.text}`).join("\n\n")}`).join("\n\n");
    navigator.clipboard?.writeText(md).then(() => toast("Copied as Markdown."));
  });
}
