// Unified Kitsune Tools, Stats & Plus hub — genuinely merged into ONE integrated page.
// Combines live reading stats (streak, daily goal, weekly time, 14-day chart, format breakdown),
// core Tools, all Kitsune Plus extras, and all 17 Kitsune OS standalone spinoffs with one
// unified live search & category filter. Zero tabs, zero split view, zero removed functionality.
import { $, $$, esc, icon, fmtMinutes, today, plural } from "../util.js";
import { lib, kvGet, allProgress, streak, progressPct, settings } from "../store.js";
import { setCrumbs } from "../main.js";
import { GROUPS } from "./plus.js";

const CORE_TOOLS = [
  { id: "ui-studio", cat: "Core", title: "UI Studio & Dock", icon: "sliders", href: "#hub", action: "studio", desc: "Live atmosphere presets, accent colors, fonts, corner radius, density, card surfaces, sidebar side, pinned ribbon, and floating dock." },
  { id: "discover", cat: "Core", title: "Discover & Search", icon: "compass", href: "#discover", desc: "Browse AniList, search everywhere, and find where to read in one hub." },
  { id: "pick", cat: "Library Tools", title: "Pick for Me", icon: "spark", href: "#tools/pick", desc: "Let Kitsune pick your next read based on your library and mood." },
  { id: "gaps", cat: "Library Tools", title: "Library Tools Suite", icon: "chart", href: "#tools", desc: "Series gaps, duplicates, bulk tags, smart shelves, and library maintenance." },
  { id: "link", cat: "Core", title: "Import & Connections", icon: "link", href: "#link", desc: "Files, OPDS servers, custom sources, accounts, Kindle, and Libby in one place." },
  { id: "notebook", cat: "Core", title: "Notebook", icon: "highlight", href: "#notebook", desc: "Highlights, bookmarks, flashcards, notes, and quote cards." },
  { id: "ai", cat: "Core", title: "AI Helper", icon: "spark", href: "#ai", desc: "Clean chat for recommendations, summaries, and reading help." },
  { id: "write", cat: "Core", title: "Writing Studio", icon: "book", href: "#write", desc: "Chapters, corkboard, story bible, and writing sprints." },
  { id: "create", cat: "Core", title: "Manga Creator", icon: "edit", href: "#create", desc: "Multi-page manga creator, panel layout, and Ink Studio." },
  { id: "world", cat: "Core", title: "Kitsune World", icon: "atlas", href: "#world", desc: "Explore the interactive 3D world and lore." },
  { id: "collectibles", cat: "Core", title: "Collectibles Vault", icon: "gem", href: "#collectibles", desc: "Open daily capsules, collect 30 illustrated curios across 5 sets, craft missing items, and pin a showcase." },
  { id: "premium", cat: "Core", title: "Membership", icon: "star", href: "#premium", desc: "Free, Plus ($3/mo), and Premium ($8/mo) plans with new themes, flair, digests, and vault." },
  { id: "ads", cat: "Core", title: "Optional Ads (Koban)", icon: "spark", href: "#settings/ads", desc: "Opt in to private house ads, earn +15 Koban per spot, or spend Koban to run your own ad." },
  { id: "settings", cat: "Core", title: "Settings", icon: "gear", href: "#settings", desc: "Themes, reading preferences, browser, profiles, and backups." },
];

const SPINOFFS = [
  { id: "os-hub", cat: "OS Apps", title: "Kitsune OS Hub", icon: "grid", href: "/hub/", desc: "Unified command launcher and live telemetry across all 17 standalone spinoffs." },
  { id: "os-observatory", cat: "OS Apps", title: "Kitsune Observatory", icon: "star", href: "/observatory/", desc: "Interactive celestial dome: trace 12 constellations, catch meteors, real moon phase & star-harp." },
  { id: "os-madison-vn", cat: "OS Apps", title: "Madison VN", icon: "book", href: "/madison-vn/", desc: "MADISON: DEAD AIR — 4-act psychological horror visual novel with 12 endings, 24 clues & procedural audio." },
  { id: "os-reader", cat: "OS Apps", title: "Folio Reader", icon: "book", href: "/reader/", desc: "Focused standalone book & manga reader with Typography Studio, X-Ray, and loupe." },
  { id: "os-browser", cat: "OS Apps", title: "Kitsune Browser", icon: "browser", href: "/browser/", desc: "Arc-inspired tabbed workspace with Spaces, Split View, Reader Mode, and 320+ APIs." },
  { id: "os-chat", cat: "OS Apps", title: "Kitsune Chat", icon: "spark", href: "/chat/", desc: "Local omni-AI workbench with 113+ browser-native neural models, router, and multimodal gen." },
  { id: "os-rpg", cat: "OS Apps", title: "Kitsune Quest (RPG)", icon: "atlas", href: "/rpg/", desc: "Standalone spirit-realm action JRPG with 5 realms, elemental skills, gear forging, and boss." },
  { id: "os-snake", cat: "OS Apps", title: "Serpent 3D", icon: "pages", href: "/snake3d/", desc: "Volumetric 3D lantern snake in a glowing shrine cube with orbit camera and combos." },
  { id: "os-tarot", cat: "OS Apps", title: "Kitsune Tarot", icon: "moon", href: "/tarot/", desc: "22 shrine-inspired Major Arcana with procedural filigree art, 3D flips, spreads, and journal." },
  { id: "os-arcade", cat: "OS Apps", title: "Kitsune Arcade", icon: "star", href: "/arcade/", desc: "8 playable canvas, puzzle, and literary word games with Web Audio synth SFX." },
  { id: "os-garden", cat: "OS Apps", title: "Kitsune Garden", icon: "sun", href: "/garden/", desc: "Interactive Karesansui rock garden with live sand raking, lanterns, seasons, and chimes." },
  { id: "os-studio", cat: "OS Apps", title: "Kitsune Studio", icon: "edit", href: "/studio/", desc: "Distraction-free Markdown writing desk with live preview, ambience, and local drafts." },
  { id: "os-ambient", cat: "OS Apps", title: "Soundscape", icon: "headphones", href: "/ambient/", desc: "6-layer procedural ambient audio mixer, Pomodoro focus timer, and breathing guide." },
  { id: "os-radio", cat: "OS Apps", title: "Kitsune Radio", icon: "play", href: "/radio/", desc: "Live global Lo-Fi, Jazz, Ambient, Classical, and Tokyo internet radio on a vinyl deck." },
  { id: "os-canvas", cat: "OS Apps", title: "Kitsune Canvas", icon: "highlight", href: "/canvas/", desc: "Freehand calligraphy ink sketch & mind-map board with bezier connectors and PNG export." },
  { id: "os-planner", cat: "OS Apps", title: "Kitsune Planner", icon: "clock", href: "/planner/", desc: "Daily rituals, drag-and-drop Kanban board, and 28-day habit heatmap." },
  { id: "os-cinema", cat: "OS Apps", title: "Kitsune Cinema", icon: "comics", href: "/cinema/", desc: "Public-domain classic film theater powered by Internet Archive with VLC export & watchlist." },
  { id: "os-economy", cat: "OS Apps", title: "Kitsune Economy", icon: "coin", href: "/economy/", desc: "Simulated Koban market exchange, persisted price sparklines, and passive shrine vault." },
  { id: "os-v1", cat: "OS Apps", title: "Classic Kitsune v1", icon: "back", href: "/v1/", desc: "Open the preserved Classic v1 Kitsune interface." },
];

const PLUS_ICON = {
  Workspace: "gear",
  Listen: "headphones",
  Read: "book",
  Together: "share",
  Make: "edit",
  World: "atlas",
};

function buildAllEntries() {
  const plusEntries = GROUPS.flatMap(([groupName, tools]) =>
    tools.map((t) => ({
      id: "plus-" + t.id,
      cat: groupName,
      title: t.name,
      icon: PLUS_ICON[groupName] || "spark",
      href: "#plus/" + t.id,
      desc: t.text,
      badge: "Plus",
    }))
  );
  return [...CORE_TOOLS, ...plusEntries, ...SPINOFFS];
}

export async function render(view, name = "hub", params = []) {
  // Opening a specific Kitsune Plus sub-tool renders it directly with a back link to the unified hub
  if (name === "plus" && params[0]) {
    const plusMod = await import("./plus.js");
    return plusMod.render(view, name, params);
  }
  // Opening a specific Library Tool (e.g. #tools/pick) renders tools.js directly with a back link
  if (name === "tools") {
    view.innerHTML = `<div class="page">
      <div class="page-head" style="margin-bottom:16px">
        <div>
          <a class="btn btn-sm" href="#hub" style="margin-bottom:8px">${icon("back")}Back to Tools &amp; Stats</a>
          <h1 class="h1">Library Tools</h1>
        </div>
      </div>
      <div data-tools-detail></div>
    </div>`;
    const body = $("[data-tools-detail]", view);
    const toolsMod = await import("./tools.js");
    setCrumbs([["Tools & Stats", "hub"], ["Library Tools", "tools"]], view);
    return toolsMod.render(body, "tools", params);
  }

  setCrumbs([["Tools & Stats", "hub"]], view);

  const [st, str, prog] = await Promise.all([
    kvGet("stats", { days: {} }),
    streak(),
    allProgress(),
  ]);
  const days = st?.days || {};
  const tKey = today();
  const todayStats = days[tKey] || { pages: 0, secs: 0 };

  let totalPages = 0, totalSecs = 0, weekPages = 0, weekSecs = 0;
  const last14 = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = today(d);
    const row = days[k] || { pages: 0, secs: 0 };
    last14.push({
      k,
      label: d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2),
      pages: row.pages || 0,
      secs: row.secs || 0,
    });
    if (i < 7) {
      weekPages += row.pages || 0;
      weekSecs += row.secs || 0;
    }
  }
  for (const row of Object.values(days)) {
    totalPages += row?.pages || 0;
    totalSecs += row?.secs || 0;
  }

  const maxP = Math.max(1, ...last14.map((d) => d.pages));
  const items = lib.items || [];
  const finished = items.filter((it) => prog[it.id] && progressPct(prog[it.id]) >= 100);
  const inProgress = items.filter((it) => prog[it.id] && progressPct(prog[it.id]) > 0 && progressPct(prog[it.id]) < 100);
  const byType = items.reduce((acc, it) => {
    acc[it.type || "other"] = (acc[it.type || "other"] || 0) + 1;
    return acc;
  }, {});
  const goal = Math.max(1, settings.goal || 20);
  const pctToday = Math.min(100, Math.round(((todayStats.pages || 0) / goal) * 100));

  const ALL_ENTRIES = buildAllEntries();
  const CATS = ["All", "Core", "Library Tools", "Workspace", "Listen", "Read", "Together", "Make", "World", "OS Apps"];
  let activeCat = name === "plus" ? "Workspace" : "All";
  let query = "";

  view.innerHTML = `
    <div class="page">
      <div class="page-head">
        <div>
          <h1 class="h1">Tools, Stats &amp; Plus</h1>
          <p class="muted" style="margin:4px 0 0">Live reading stats, core utilities, Kitsune Plus extras, and all 17 standalone apps in one unified launcher.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <a class="btn btn-sm" href="#tools/pick">${icon("spark")}Pick for me</a>
          <a class="btn btn-sm" href="#notebook">${icon("highlight")}Notebook</a>
          <a class="btn btn-sm btn-accent" href="/hub/">${icon("grid")}Kitsune OS Hub</a>
        </div>
      </div>

      <div class="statline" style="margin-top:16px">
        <div class="stat">
          <div class="stat-top"><span class="k">${icon("fire")}Streak</span></div>
          <div class="stat-val-row"><span class="v">${str}</span><span class="s">${str === 1 ? "day" : "days"}</span></div>
        </div>
        <div class="stat">
          <div class="stat-top"><span class="k">${icon("pages")}Today</span></div>
          <div class="stat-val-row"><span class="v">${todayStats.pages || 0}</span><span class="s">of ${goal} pages (${pctToday}%)</span></div>
          <div class="goal"><i style="width:${pctToday}%"></i></div>
        </div>
        <div class="stat">
          <div class="stat-top"><span class="k">${icon("clock")}This week</span></div>
          <div class="stat-val-row"><span class="v">${fmtMinutes(weekSecs)}</span><span class="s">${plural(weekPages, "page")}</span></div>
        </div>
        <div class="stat">
          <div class="stat-top"><span class="k">${icon("star")}Library</span></div>
          <div class="stat-val-row"><span class="v">${items.length}</span><span class="s">${finished.length} done · ${inProgress.length} reading</span></div>
        </div>
      </div>

      <section class="section" style="margin-top:20px">
        <div class="section-head"><h2 class="h2">Last 14 days</h2><span class="muted">${plural(totalPages, "page")} · ${fmtMinutes(totalSecs)} all time</span></div>
        <div style="display:grid;grid-template-columns:repeat(14,1fr);gap:6px;align-items:end;height:124px;padding:14px;border-radius:14px;background:var(--surface);border:1px solid var(--line)">
          ${last14.map((d) => {
            const h = d.pages ? Math.max(8, Math.round((d.pages / maxP) * 100)) : 2;
            const isToday = d.k === tKey;
            return `<div title="${esc(d.k)}: ${d.pages} pages" style="display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end">
              <div style="width:100%;max-width:28px;height:${h}%;border-radius:6px 6px 2px 2px;background:${isToday ? "var(--accent)" : d.pages ? "var(--accent-soft, color-mix(in srgb, var(--accent) 55%, transparent))" : "var(--line)"}"></div>
              <span style="font-size:10px;color:${isToday ? "var(--fg)" : "var(--muted)"};font-weight:${isToday ? "700" : "400"}">${esc(d.label)}</span>
            </div>`;
          }).join("")}
        </div>
        <div class="chips" style="margin-top:12px">
          ${Object.entries(byType).sort((a, b) => b[1] - a[1]).map(([type, count]) =>
            `<span class="chip">${esc(type)}: <strong>${count}</strong></span>`
          ).join("") || `<span class="muted">No items in your library yet.</span>`}
        </div>
      </section>

      <section class="section" style="margin-top:24px">
        <div class="section-head" style="gap:12px;flex-wrap:wrap">
          <h2 class="h2" style="margin:0">Everything (${ALL_ENTRIES.length})</h2>
          <input type="search" class="field" id="ts-search" placeholder="Filter tools, Plus extras, and apps…" aria-label="Filter tools and apps" style="max-width:300px;width:100%">
        </div>
        <div class="chips" id="ts-cats" style="margin:12px 0 16px">
          ${CATS.map((c) => `<button type="button" class="chip${c === activeCat ? " on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}
        </div>
        <div class="v2-hub-grid" id="ts-grid"></div>
      </section>
    </div>
  `;

  const grid = $("#ts-grid", view);
  const searchInput = $("#ts-search", view);

  const paintGrid = () => {
    const q = query.trim().toLowerCase();
    const list = ALL_ENTRIES.filter((entry) => {
      if (activeCat !== "All" && entry.cat !== activeCat) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.desc.toLowerCase().includes(q) ||
        entry.cat.toLowerCase().includes(q)
      );
    });
    if (!list.length) {
      grid.innerHTML = `<p class="muted" style="grid-column:1/-1">No tools match "${esc(query)}".</p>`;
      return;
    }
    grid.innerHTML = list.map((t) => `
      <a href="${t.href}" class="v2-hub-card"${t.action ? ` data-action="${t.action}"` : ""}>
        <div class="v2-hub-head">
          <span class="v2-hub-ico">${icon(t.icon)}</span>
          <strong>${esc(t.title)}</strong>
          <span class="muted" style="margin-left:auto;font-size:11px">${esc(t.badge || t.cat)}</span>
        </div>
        <p>${esc(t.desc)}</p>
      </a>
    `).join("");
    grid.querySelector('[data-action="studio"]')?.addEventListener("click", (e) => {
      e.preventDefault();
      window.KitsuneUIStudio?.open();
    });
  };

  paintGrid();

  searchInput.addEventListener("input", () => {
    query = searchInput.value;
    paintGrid();
  });

  $$("[data-cat]", view).forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCat = btn.dataset.cat;
      $$("[data-cat]", view).forEach((b) => b.classList.toggle("on", b.dataset.cat === activeCat));
      paintGrid();
    });
  });

  return null;
}

export async function renderTool(_id, view) {
  return render(view, "stats", []);
}

export { GROUPS };
