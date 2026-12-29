// Kitsune Tools directory — lean, zero bloat.
import { esc, icon } from "../util.js";
import { setCrumbs } from "../main.js";

const TOOLS = [
  { id: "ui-studio", title: "UI Studio & Dock", icon: "sliders", href: "#hub", action: "studio", desc: "Live atmosphere presets, accent colors, fonts, corner radius, density, card surfaces, sidebar side, pinned ribbon, and floating dock." },
  { id: "discover", title: "Discover & Feeds", icon: "compass", href: "#discover", desc: "Browse AniList, search everywhere, find where to read, and follow RSS feeds & alerts in one hub." },
  { id: "stats", title: "Stats & Library Tools", icon: "chart", href: "#stats", desc: "Streaks, 14-day chart, pick for me, series gaps, duplicates, tags, and smart shelves." },
  { id: "link", title: "Import & Connections", icon: "link", href: "#link", desc: "Files, OPDS servers, custom sources, accounts, Kindle, and Libby in one place." },
  { id: "notebook", title: "Notebook & Reading Lists", icon: "highlight", href: "#notebook", desc: "Highlights, bookmarks, mind map, vocabulary, web clips, and shareable reading lists." },
  { id: "play", title: "Arcade, VN & WebSim", icon: "star", href: "#arcade", desc: "Arcade mini-games & cards, playable visual novels, and WebSim in one hub." },
  { id: "ai", title: "AI Helper", icon: "spark", href: "#ai", desc: "Clean chat for recommendations, summaries, and reading help." },
  { id: "write", title: "Writing Studio", icon: "book", href: "#write", desc: "Chapters, corkboard, story bible, and writing sprints." },
  { id: "create", title: "Manga Creator", icon: "edit", href: "#create", desc: "Multi-page manga creator, panel layout, and Ink Studio." },
  { id: "world", title: "Kitsune World", icon: "atlas", href: "#world", desc: "Explore the interactive 3D world and lore." },
  { id: "collectibles", title: "Collectibles Vault", icon: "gem", href: "#collectibles", desc: "Open daily capsules, collect 30 illustrated curios across 5 sets, craft missing items, and pin a showcase." },
  { id: "premium", title: "Membership", icon: "star", href: "#premium", desc: "Free, Plus ($3/mo), and Premium ($8/mo) plans with new themes, flair, digests, and vault." },
  { id: "ads", title: "Optional Ads (Koban)", icon: "spark", href: "#settings/ads", desc: "Opt in to private house ads, earn +15 Koban per spot, or spend Koban to run your own ad." },
  { id: "settings", title: "Settings", icon: "gear", href: "#settings", desc: "Themes, reading preferences, browser, profiles, and backups." },
];

const SPINOFFS = [
  { title: "Kitsune OS Hub", icon: "grid", href: "/hub/", desc: "Unified command launcher and live telemetry across all 17 standalone spinoffs." },
  { title: "Folio Reader", icon: "book", href: "/reader/", desc: "Focused standalone book & manga reader with Typography Studio, X-Ray, and loupe." },
  { title: "Kitsune Browser", icon: "browser", href: "/browser/", desc: "Arc-inspired tabbed workspace with Spaces, Split View, Reader Mode, and 320+ APIs." },
  { title: "Kitsune Chat", icon: "spark", href: "/chat/", desc: "Local omni-AI workbench with 113+ browser-native neural models, router, and multimodal gen." },
  { title: "Kitsune Quest (RPG)", icon: "atlas", href: "/rpg/", desc: "Standalone spirit-realm action JRPG with 5 realms, elemental skills, gear forging, and boss." },
  { title: "Serpent 3D", icon: "pages", href: "/snake3d/", desc: "Volumetric 3D lantern snake in a glowing shrine cube with orbit camera and combos." },
  { title: "Kitsune Tarot", icon: "moon", href: "/tarot/", desc: "22 shrine-inspired Major Arcana with procedural filigree art, 3D flips, spreads, and journal." },
  { title: "Kitsune Arcade", icon: "star", href: "/arcade/", desc: "8 playable canvas, puzzle, and literary word games with Web Audio synth SFX." },
  { title: "Kitsune Garden", icon: "sun", href: "/garden/", desc: "Interactive Karesansui rock garden with live sand raking, lanterns, seasons, and chimes." },
  { title: "Kitsune Observatory", icon: "star", href: "/observatory/", desc: "Interactive celestial dome: trace 12 constellations, catch shooting stars, wish comets, real moon phase, and star-harp." },
  { title: "Madison VN", icon: "book", href: "/madison-vn/", desc: "MADISON: DEAD AIR — 4-act psychological horror visual novel with 12 endings, 24 clues & procedural audio." },
  { title: "Kitsune Studio", icon: "edit", href: "/studio/", desc: "Distraction-free Markdown writing desk with live preview, ambience, and local drafts." },
  { title: "Soundscape", icon: "headphones", href: "/ambient/", desc: "6-layer procedural ambient audio mixer, Pomodoro focus timer, and breathing guide." },
  { title: "Kitsune Radio", icon: "play", href: "/radio/", desc: "Live global Lo-Fi, Jazz, Ambient, Classical, and Tokyo internet radio on a vinyl deck." },
  { title: "Kitsune Canvas", icon: "highlight", href: "/canvas/", desc: "Freehand calligraphy ink sketch & mind-map board with bezier connectors and PNG export." },
  { title: "Kitsune Planner", icon: "clock", href: "/planner/", desc: "Daily rituals, drag-and-drop Kanban board, and 28-day habit heatmap." },
  { title: "Kitsune Cinema", icon: "comics", href: "/cinema/", desc: "Public-domain classic film theater powered by Internet Archive with VLC export & watchlist." },
  { title: "Kitsune Economy", icon: "coin", href: "/economy/", desc: "Simulated Koban market exchange, persisted price sparklines, and passive shrine vault." },
  { title: "Classic Kitsune v1", icon: "back", href: "/v1/", desc: "Open the preserved Classic v1 Kitsune interface." },
];

export async function render(view) {
  setCrumbs([["Tools", "hub"]]);
  view.innerHTML = `
    <div class="page">
      <div class="page-head">
        <div>
          <h1 class="h1">Tools</h1>
          <p class="muted" style="margin:4px 0 0">Core Kitsune utilities, studios, and reading stats.</p>
        </div>
        <a class="btn btn-sm btn-accent" href="/hub/">${icon("grid")}Open Kitsune OS Hub</a>
      </div>
      <div class="v2-hub-grid">
        ${TOOLS.map((t) => `
          <a href="${t.href}" class="v2-hub-card"${t.action ? ` data-action="${t.action}"` : ""}>
            <div class="v2-hub-head">
              <span class="v2-hub-ico">${icon(t.icon)}</span>
              <strong>${esc(t.title)}</strong>
            </div>
            <p>${esc(t.desc)}</p>
          </a>
        `).join("")}
      </div>
      <div class="page-head" style="margin-top:32px">
        <div>
          <h2 class="h2" style="margin:0">Standalone Spinoffs (Kitsune OS)</h2>
          <p class="muted" style="margin:4px 0 0">All 17 standalone apps plus Classic v1 — launch any app directly or open <a href="/hub/">/hub/</a>.</p>
        </div>
      </div>
      <div class="v2-hub-grid">
        ${SPINOFFS.map((s) => `
          <a href="${s.href}" class="v2-hub-card">
            <div class="v2-hub-head">
              <span class="v2-hub-ico">${icon(s.icon)}</span>
              <strong>${esc(s.title)}</strong>
            </div>
            <p>${esc(s.desc)}</p>
          </a>
        `).join("")}
      </div>
    </div>
  `;
  view.querySelector('[data-action="studio"]')?.addEventListener("click", (e) => {
    e.preventDefault();
    window.KitsuneUIStudio?.open();
  });
  return null;
}
