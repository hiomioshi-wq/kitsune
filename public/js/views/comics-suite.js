// Unified Manga & Comics page: combines Manga (Charts, Tracking, Originals, Spotlights,
// Woodblock) and Comics (Webcomic feeds & reader) with one shared search/filter bar
// and live webcomic feed quick-strip — no tabs, no split view.
// Keeps manga.js and comics.js and all of their functions completely intact.
import { $, esc, icon } from "../util.js";
import { setCrumbs } from "../main.js";
import { FEEDS, loadFeed, openFeed } from "./comics.js";
import { renderDetail } from "./manga.js";

export async function render(view, name = "manga", params = []) {
  const isComicsRoute = name === "comics";

  view.innerHTML = `
    <div class="kt-unified-page">
      <section class="page" style="margin-bottom:20px;padding:18px 20px;border-radius:16px;background:var(--surface);border:1px solid var(--line)">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px">
          <div>
            <h1 class="h1" style="margin:0">Manga &amp; Comics</h1>
            <p class="muted" style="margin:4px 0 0">Browse manga, Originals &amp; ${FEEDS.length} live webcomic feeds together.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <span class="pill">${FEEDS.length} webcomic feeds</span>
            <a class="btn btn-sm" href="#manga/originals">${icon("star")}Originals</a>
            <button type="button" class="btn btn-sm" id="mc-jump-comics">${icon("comics")}Jump to Comics</button>
          </div>
        </div>
        <form id="mc-search-form" style="display:flex;gap:8px;flex-wrap:wrap">
          <input class="field" id="mc-search-q" type="search" placeholder="Search manga or filter webcomic feeds (e.g. xkcd, SMBC, Romance)…" style="flex:1;min-width:220px">
          <button class="btn btn-accent" type="submit">${icon("compass")}Search manga</button>
        </form>
        <div id="mc-feed-hits" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px"></div>
      </section>

      <section id="kt-sec-manga" aria-label="Manga"></section>
      <section id="kt-sec-comics" aria-label="Comics" style="margin-top:36px;padding-top:28px;border-top:1px solid var(--line)"></section>
    </div>
  `;

  const mangaEl = $("#kt-sec-manga", view);
  const comicsEl = $("#kt-sec-comics", view);
  const hitsEl = $("#mc-feed-hits", view);
  const inputEl = $("#mc-search-q", view);

  const renderFeedHits = (q = "") => {
    const low = q.trim().toLowerCase();
    const matches = low ? FEEDS.filter((f) => `${f.name} ${f.by} ${f.blurb}`.toLowerCase().includes(low)).slice(0, 8) : [];
    hitsEl.innerHTML = matches.map((f, i) => `<button type="button" class="btn btn-sm" data-mc-feed="${esc(f.id)}">${icon("comics")}${esc(f.name)}</button>`).join("");
    hitsEl.querySelectorAll("[data-mc-feed]").forEach((btn) => {
      const feed = FEEDS.find((x) => x.id === btn.dataset.mcFeed);
      if (feed) btn.onclick = () => openFeed(feed);
    });
  };
  inputEl?.addEventListener("input", (e) => renderFeedHits(e.target.value));
  $("#mc-search-form", view)?.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = inputEl.value.trim();
    if (!q) return;
    location.hash = "manga/browse/" + encodeURIComponent(q);
  });
  $("#mc-jump-comics", view)?.addEventListener("click", () => {
    comicsEl?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  const [mangaMod, comicsMod] = await Promise.all([
    import("./manga.js"),
    import("./comics.js"),
  ]);

  const disposers = [];
  const d1 = await mangaMod.render(mangaEl, "manga", isComicsRoute ? [] : params);
  if (typeof d1 === "function") disposers.push(d1);

  const d2 = await comicsMod.render(comicsEl, "comics", isComicsRoute ? params : []);
  if (typeof d2 === "function") disposers.push(d2);

  setCrumbs([["Manga & Comics", "manga"]], view);

  if (isComicsRoute) {
    requestAnimationFrame(() => comicsEl?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  return () => { disposers.forEach((fn) => { try { fn(); } catch {} }); };
}

export { FEEDS, loadFeed, openFeed, renderDetail };
