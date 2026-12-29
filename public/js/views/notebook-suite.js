// Unified Notebook & Reading Lists page: combines Highlights, Mind Map, Vocabulary,
// Web clips, and Shareable Reading Lists with one shared stats strip and quick-share bar —
// no tabs, no split view. Keeps notebook.js and list.js completely intact.
import { $, icon, toast } from "../util.js";
import { lib, kvGet } from "../store.js";
import { setCrumbs } from "../main.js";
import { shareEntry, shareListDialog } from "./list.js";

async function loadCombinedStats() {
  const all = lib.items || [];
  const [hl, bm, vocab, queueIds] = await Promise.all([
    kvGet("highlights", {}).catch(() => ({})),
    kvGet("bookmarks", {}).catch(() => ({})),
    kvGet("vocab", []).catch(() => []),
    kvGet("queue", []).catch(() => []),
  ]);
  const hlCount = Object.values(hl || {}).reduce((s, a) => s + (Array.isArray(a) ? a.length : 0), 0);
  const bmCount = Object.values(bm || {}).reduce((s, a) => s + (Array.isArray(a) ? a.length : 0), 0);
  const queueItems = Array.isArray(queueIds) ? queueIds.map((id) => all.find((it) => it.id === id)).filter(Boolean) : [];
  return {
    all,
    reading: all.filter((it) => it.status === "reading"),
    done: all.filter((it) => it.status === "done"),
    queueItems,
    hlCount,
    bmCount,
    vocabCount: Array.isArray(vocab) ? vocab.length : 0,
  };
}

export async function render(view, name = "notebook", params = []) {
  const isSharedList = name === "list" && Boolean(params[0]);
  const stats = await loadCombinedStats();

  view.innerHTML = `
    <div class="kt-unified-page">
      <section class="page" style="margin-bottom:20px;padding:18px 20px;border-radius:16px;background:var(--surface);border:1px solid var(--line)">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px">
          <div>
            <h1 class="h1" style="margin:0">Notebook &amp; Lists</h1>
            <p class="muted" style="margin:4px 0 0">Highlights, bookmarks, Mind Map, vocabulary &amp; shareable reading lists in one workspace.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <span class="pill">${stats.hlCount} highlights</span>
            <span class="pill">${stats.bmCount} bookmarks</span>
            <span class="pill">${stats.vocabCount} vocab</span>
            <span class="pill">${stats.queueItems.length} up next</span>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <button type="button" class="btn btn-sm btn-accent" id="nls-share-all">${icon("share")}Share library (${stats.all.length})</button>
          <button type="button" class="btn btn-sm" id="nls-share-reading">${icon("book")}Share reading (${stats.reading.length})</button>
          <button type="button" class="btn btn-sm" id="nls-share-queue">${icon("list")}Share up next (${stats.queueItems.length})</button>
          <button type="button" class="btn btn-sm" id="nls-share-done">${icon("check")}Share finished (${stats.done.length})</button>
          <form id="nls-open-form" style="display:flex;gap:6px;flex:1;min-width:220px;margin-left:auto">
            <input class="field" id="nls-code" type="text" placeholder="Open #list/… link or code" style="flex:1;min-width:140px">
            <button class="btn btn-sm" type="submit">${icon("next")}Open</button>
          </form>
        </div>
      </section>

      ${isSharedList ? `<section id="kt-sec-list" aria-label="Shared Reading List" style="margin-bottom:28px;padding-bottom:24px;border-bottom:1px solid var(--line)"></section>` : ""}
      <section id="kt-sec-notebook" aria-label="Notebook"></section>
    </div>
  `;

  const tryShare = (items, title) => {
    if (!items.length) { toast("No titles in that list yet."); return; }
    shareListDialog(items, title);
  };
  $("#nls-share-all", view)?.addEventListener("click", () => tryShare(stats.all, "My Kitsune library"));
  $("#nls-share-reading", view)?.addEventListener("click", () => tryShare(stats.reading, "Currently reading"));
  $("#nls-share-queue", view)?.addEventListener("click", () => tryShare(stats.queueItems, "Up next"));
  $("#nls-share-done", view)?.addEventListener("click", () => tryShare(stats.done, "Finished reading"));
  $("#nls-open-form", view)?.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = $("#nls-code", view).value.trim();
    if (!raw) return;
    const match = raw.match(/#?list\/([^\s?#]+)/i);
    const code = match ? match[1] : raw.replace(/^#/, "");
    location.hash = "list/" + code;
  });

  const disposers = [];
  if (isSharedList) {
    const listEl = $("#kt-sec-list", view);
    const listMod = await import("./list.js");
    const d2 = await listMod.render(listEl, name, params);
    if (typeof d2 === "function") disposers.push(d2);
  }

  const notebookEl = $("#kt-sec-notebook", view);
  const notebookMod = await import("./notebook.js");
  const d1 = await notebookMod.render(notebookEl, "notebook", name === "notebook" ? params : []);
  if (typeof d1 === "function") disposers.push(d1);

  setCrumbs([["Notebook & Lists", "notebook"]], view);
  return () => { disposers.forEach((fn) => { try { fn(); } catch {} }); };
}

export { shareEntry, shareListDialog };
