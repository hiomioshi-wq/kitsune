// Unified Discover & Feeds page: combines Discovery (Browse, Search everywhere,
// Where to read, Curated shelves, Classic manga, Free & official) with Feeds & Alerts
// under one shared command bar and live stats strip — no tabs, no split view.
// Keeps discover.js, find.js, search.js, and feeds.js completely intact.
import { $, esc, icon, toast } from "../util.js";
import { setCrumbs } from "../main.js";
import * as F from "../feedlib.js";

async function loadFeedMetrics() {
  try {
    const [subs, items, read] = await Promise.all([F.getSubs(), F.getItems(), F.getRead()]);
    const unread = (items || []).filter((it) => !read?.has?.(it.id)).length;
    return { subs: (subs || []).length, unread, total: (items || []).length };
  } catch {
    return { subs: 0, unread: 0, total: 0 };
  }
}

export async function render(view, name = "discover", params = []) {
  const isFeedsRoute = name === "feeds";
  const metrics = await loadFeedMetrics();

  view.innerHTML = `
    <div class="kt-unified-page">
      <section class="page" style="margin-bottom:20px;padding:18px 20px;border-radius:16px;background:var(--surface);border:1px solid var(--line)">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px">
          <div>
            <h1 class="h1" style="margin:0">Discover &amp; Feeds</h1>
            <p class="muted" style="margin:4px 0 0">Search manga, books &amp; where to read — or subscribe to any RSS/Atom feed from the same bar.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <span class="pill">${metrics.subs} feeds</span>
            <span class="pill${metrics.unread ? " reading" : ""}">${metrics.unread} unread</span>
            <button type="button" class="btn btn-sm" id="df-jump-feeds">${icon("list")}Jump to Feeds &amp; Alerts</button>
          </div>
        </div>
        <form id="df-unified-form" style="display:flex;gap:8px;flex-wrap:wrap">
          <input class="field" id="df-unified-q" type="search" placeholder="Search titles &amp; sources, or paste an RSS/Atom feed URL (https://…)…" style="flex:1;min-width:240px">
          <button class="btn btn-accent" type="submit">${icon("compass")}Go</button>
        </form>
      </section>

      <section id="kt-sec-discover" aria-label="Discover"></section>
      <section id="kt-sec-feeds" aria-label="Feeds & Alerts" style="margin-top:36px;padding-top:28px;border-top:1px solid var(--line)"></section>
    </div>
  `;

  const discoverEl = $("#kt-sec-discover", view);
  const feedsEl = $("#kt-sec-feeds", view);

  $("#df-jump-feeds", view)?.addEventListener("click", () => {
    feedsEl?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  $("#df-unified-form", view)?.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("#df-unified-q", view).value.trim();
    if (!q) return;
    if (/^https?:\/\//i.test(q) || /^feed:/i.test(q)) {
      location.hash = "feeds/add/" + encodeURIComponent(q);
      toast("Adding feed to Feeds & Alerts…");
    } else {
      location.hash = "discover/search/" + encodeURIComponent(q);
    }
  });

  const [discoverMod, feedsMod] = await Promise.all([
    import("./discover.js"),
    import("./feeds.js"),
  ]);

  const disposers = [];
  const d1 = await discoverMod.render(discoverEl, isFeedsRoute ? "discover" : name, isFeedsRoute ? [] : params);
  if (typeof d1 === "function") disposers.push(d1);

  const d2 = await feedsMod.render(feedsEl, "feeds", isFeedsRoute ? params : []);
  if (typeof d2 === "function") disposers.push(d2);

  setCrumbs([["Discover & Feeds", "discover"]], view);

  if (isFeedsRoute) {
    requestAnimationFrame(() => feedsEl?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  return () => { disposers.forEach((fn) => { try { fn(); } catch {} }); };
}
