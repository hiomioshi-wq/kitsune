// Manga Hub: Spotlight, Browse & Filter, Charts & Rankings, Tracker & Bingo, Kitsu Originals, Classic Public Domain, Your Shelf, Official & Free, and rich Series Detail.
import { $, $$, esc, icon, coverHtml, api, plural, toast, ls, modal } from "../util.js";
import { lib, coverSrc, allProgress, progressPct, seriesGroups, kvGet, kvSet, saveItem } from "../store.js";
import { itemCard, wireItems, openItem, getCopies, editCopy, copiesHtml, emptyState, skeletonGrid } from "./common.js";
import { ORIGINALS, SERIES, CLASSICS, addOriginal, addClassic, addSeriesItem, itemOut, itemOutWhen, daysUntilOut } from "../originals.js";
import { setCrumbs } from "../main.js";
import { isKids } from "../profiles.js";

const STATUS = { RELEASING: "Ongoing", FINISHED: "Finished", HIATUS: "On hiatus", CANCELLED: "Cancelled", NOT_YET_RELEASED: "Upcoming" };
const ORIGIN = { JP: "Manga", KR: "Manhwa", CN: "Manhua", TW: "Manhua" };
const FORMAT_LABEL = { MANGA: "Manga", ONE_SHOT: "One-shot", NOVEL: "Light novel" };
const GENRES = ["Action", "Adventure", "Comedy", "Drama", "Fantasy", "Horror", "Mystery", "Psychological", "Romance", "Sci-Fi", "Slice of Life", "Sports", "Supernatural", "Thriller", "Mecha", "Music", "Mahou Shoujo"];
const THEMES = ["Iyashikei", "Time Loop", "Cyberpunk", "Found Family", "Historical", "Martial Arts", "Survival", "School", "Workplace", "Revenge", "Post-Apocalyptic", "Magic", "Crime", "Samurai", "Mythology", "Culinary"];
const DECADES = [["", "Any era"], ["2020", "2020s"], ["2010", "2010s"], ["2000", "2000s"], ["1990", "1990s"], ["1980", "1980s"], ["1970", "Classic (pre-1980)"]];

const TABS = [
  ["spotlight", "Spotlight", "spark"],
  ["sources", "Read Now", "book"],
  ["browse", "Browse", "compass"],
  ["charts", "Charts", "chart"],
  ["creators", "Creators", "edit"],
  ["releases", "New & Upcoming", "fire"],
  ["lists", "Lists & Guides", "list"],
  ["tracker", "Tracker & Bingo", "check"],
  ["originals", "Kitsune Originals", "star"],
  ["classic", "Classic & Public Domain", "pages"],
  ["shelf", "Your shelf", "shelf"],
  ["free", "Official & free", "globe"],
];

const ownedIds = () => new Set(lib.items.map((i) => i.link?.anilistId).filter(Boolean));
const wishIds = async () => new Set((await kvGet("wishlist", [])).map((w) => w.id));

function mangaCard(m, owned, wish = new Set()) {
  const badge = ORIGIN[m.country] || FORMAT_LABEL[m.format] || m.format || "";
  return `<a class="card" href="#manga/${m.id}">${coverHtml(m.cover, m.title, { color: m.color, badge, own: owned.has(m.id) })}
    <span class="card-t">${esc(m.title)}</span>
    <span class="card-m">${esc([m.year, STATUS[m.status], m.score ? m.score + "%" : "", wish.has(m.id) ? "★ Wishlist" : ""].filter(Boolean).join(" · "))}</span></a>`;
}

function headHtml(cur, rightHtml = "") {
  return `
    <header class="lib-head">
      <div class="lib-head-title"><h1 class="h1">Manga</h1>
        <p class="lede">Charts, tracking, Kitsune Originals, and Edo-period woodblock classics.</p></div>
      ${rightHtml}
    </header>
    <div class="tabs manga-tabs" role="tablist">${TABS.map(([k, l, ic]) =>
      `<button role="tab" type="button" data-mtab="${k}" aria-selected="${cur === k}">${icon(ic)}${l}</button>`).join("")}</div>`;
}

function wireTabs(view) {
  $$("[data-mtab]", view).forEach((b) => (b.onclick = () => (location.hash = b.dataset.mtab === "spotlight" ? "manga" : "manga/" + b.dataset.mtab)));
}

export async function render(view, name, params) {
  const first = params[0] || "";
  if (name === "manga" && /^\d+$/.test(first)) return renderDetail(view, first);
  const tab = first || "spotlight";
  if (isKids() && ["spotlight", "sources", "md", "browse", "charts", "creators", "creator", "character", "releases", "lists", "tracker"].includes(tab)) return renderOriginals(view);
  if (tab === "sources") return renderSources(view, params[1] || "");
  if (tab === "md" && params[1]) return renderMangadexDetail(view, params[1]);
  if (tab === "browse") return renderBrowse(view, { q: params[1] || "" });
  if (tab === "tag") return renderBrowse(view, { tag: decodeURIComponent(params[1] || "") });
  if (tab === "genre") return renderBrowse(view, { genre: decodeURIComponent(params[1] || "") });
  if (tab === "charts") return renderCharts(view, params[1] || "topRated");
  if (tab === "creators") return renderCreators(view, params[1] || "");
  if (tab === "creator" && /^\d+$/.test(params[1] || "")) return renderCreatorDetail(view, params[1]);
  if (tab === "character" && /^\d+$/.test(params[1] || "")) return renderCharacterDetail(view, params[1]);
  if (tab === "releases") return renderReleases(view);
  if (tab === "lists") return renderLists(view);
  if (tab === "tracker") return renderTracker(view);
  if (tab === "originals") return renderOriginals(view);
  if (tab === "classic") return renderClassic(view, params[1] || "");
  if (tab === "shelf") return renderShelf(view);
  if (tab === "free") return renderFree(view);
  return renderSpotlight(view);
}

// ---------- Mood & Pace Picker ----------
const MOODS = [
  ["cozy", "Cozy & healing", { tag: "Iyashikei" }],
  ["action", "Action & hype", { genre: "Action" }],
  ["psych", "Dark & psychological", { genre: "Psychological" }],
  ["romance", "Romantic & heartfelt", { genre: "Romance" }],
  ["fantasy", "Epic adventure", { genre: "Fantasy" }],
  ["mystery", "Mystery & clever", { genre: "Mystery" }],
];
function openMoodPicker(owned) {
  let mood = "cozy", len = "short", origin = "";
  const m = modal({
    title: "What should I read next?",
    body: `<div style="display:grid;gap:14px">
      <div><label class="lbl">Mood</label><div class="chips" id="mp-m">${MOODS.map(([k, l]) => `<button type="button" class="chip" data-m="${k}" aria-pressed="${k === mood}">${l}</button>`).join("")}</div></div>
      <div><label class="lbl">Length</label><div class="chips" id="mp-l">${[["oneshot", "One sitting (One-shot)"], ["short", "Finished series"], ["any", "Anything"]].map(([k, l]) => `<button type="button" class="chip" data-l="${k}" aria-pressed="${k === len}">${l}</button>`).join("")}</div></div>
      <div><label class="lbl">Origin</label><div class="chips" id="mp-o">${[["", "Any"], ["JP", "Manga (Japan)"], ["KR", "Manhwa (Korea)"], ["CN", "Manhua (China)"]].map(([k, l]) => `<button type="button" class="chip" data-o="${k}" aria-pressed="${k === origin}">${l}</button>`).join("")}</div></div>
      <div id="mp-res"></div>
    </div>`,
    actions: `<button class="btn" type="button" data-close>Close</button><button class="btn btn-accent" type="button" id="mp-go">${icon("spark")}Find 3 picks</button>`,
  });
  const sel = (id, attr, cb) => $(id, m.root).addEventListener("click", (e) => {
    const b = e.target.closest(`[${attr}]`); if (!b) return;
    cb(b.getAttribute(attr));
    $$(`[${attr}]`, $(id, m.root)).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  });
  sel("#mp-m", "data-m", (v) => (mood = v));
  sel("#mp-l", "data-l", (v) => (len = v));
  sel("#mp-o", "data-o", (v) => (origin = v));
  $("#mp-go", m.root).onclick = async () => {
    const out = $("#mp-res", m.root);
    out.innerHTML = `<p class="status">Finding matches…</p>`;
    const mo = MOODS.find((x) => x[0] === mood)?.[2] || {};
    const p = new URLSearchParams({ sort: "score", perPage: 15, page: 1 + Math.floor(Math.random() * 2), ...mo });
    if (len === "oneshot") p.set("format", "ONE_SHOT");
    else if (len === "short") p.set("status", "FINISHED");
    if (origin) p.set("country", origin);
    try {
      const d = await api("manga?" + p);
      const list = (d.results || []).sort(() => Math.random() - 0.5).slice(0, 3);
      out.innerHTML = list.length ? `<div class="list">${list.map((x) => `<a class="row" href="#manga/${x.id}" style="grid-template-columns:46px minmax(0,1fr) auto;text-decoration:none" data-close-pick>
        ${coverHtml(x.cover, x.title, { color: x.color, own: owned.has(x.id) })}
        <div class="row-main"><strong>${esc(x.title)}</strong><span class="sub">${esc([ORIGIN[x.country] || x.format, x.year, x.score ? x.score + "%" : ""].filter(Boolean).join(" · "))}</span></div>
        <span class="btn btn-sm btn-accent">Open</span></a>`).join("")}</div>` : `<p class="muted">No exact matches—try "Anything" for length or origin.</p>`;
      $$("[data-close-pick]", out).forEach((a) => (a.onclick = () => m.close()));
    } catch (e) { out.innerHTML = `<p class="status err">${esc(e.message)}</p>`; }
  };
}

// ---------- Manga Trivia Mini-Game ----------
async function openMangaQuiz() {
  let streak = 0, best = await kvGet("mangaQuizBest", 0), pool = [];
  const m = modal({
    title: "Guess the Manga",
    body: `<div id="qz-body"><p class="status">Loading trivia…</p></div>`,
    actions: `<button class="btn" type="button" data-close>Close</button><button class="btn btn-accent" type="button" id="qz-next" hidden>Next question</button>`,
  });
  const body = $("#qz-body", m.root), nextBtn = $("#qz-next", m.root);
  const maskTitle = (desc, title) => {
    let out = String(desc || "").slice(0, 320);
    for (const w of String(title || "").split(/\s+/).filter((x) => x.length > 3)) {
      out = out.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "████");
    }
    return out + (desc?.length > 320 ? "…" : "");
  };
  const round = async () => {
    nextBtn.hidden = true;
    if (pool.length < 4) {
      const d = await api(`manga?sort=popular&perPage=30&page=${1 + Math.floor(Math.random() * 4)}`);
      pool = (d.results || []).filter((x) => x.description && x.title);
    }
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const choices = shuffled.slice(0, 4), ans = choices[0];
    const opts = [...choices].sort(() => Math.random() - 0.5);
    body.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-size:13px">
        <span>Streak: <strong>${streak}</strong></span>
        <span class="muted">Best: <strong>${best}</strong></span>
      </div>
      <div class="panel" style="margin-bottom:14px">
        <div class="tagrow" style="margin-bottom:8px">${(ans.genres || []).slice(0, 4).map((g) => `<span>${esc(g)}</span>`).join("")}${ans.year ? `<span>${ans.year}</span>` : ""}</div>
        <p class="prose" style="margin:0;font-size:14px">${esc(maskTitle(ans.description, ans.title))}</p>
      </div>
      <div id="qz-opts" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        ${opts.map((o) => `<button type="button" class="row" data-ans="${o.id}" style="grid-template-columns:40px 1fr;padding:8px">${coverHtml(o.cover, o.title, { color: o.color })}<strong style="font-size:13px;text-align:left">${esc(o.title)}</strong></button>`).join("")}
      </div>
      <p id="qz-msg" class="status" style="margin:10px 0 0"></p>`;
    let answered = false;
    $("#qz-opts", body).onclick = async (e) => {
      const b = e.target.closest("[data-ans]"); if (!b || answered) return;
      answered = true;
      const ok = +b.dataset.ans === ans.id;
      if (ok) { streak++; if (streak > best) { best = streak; await kvSet("mangaQuizBest", best); } }
      else streak = 0;
      $$("[data-ans]", body).forEach((x) => {
        if (+x.dataset.ans === ans.id) x.style.borderColor = "var(--good, #38b87c)";
        else if (x === b) x.style.borderColor = "var(--bad, #e05252)";
      });
      $("#qz-msg", body).innerHTML = ok
        ? `✓ Correct! <a href="#manga/${ans.id}" data-qz-go>Open ${esc(ans.title)}</a>`
        : `✗ It was <strong>${esc(ans.title)}</strong>. <a href="#manga/${ans.id}" data-qz-go>Open series</a>`;
      $("[data-qz-go]", body)?.addEventListener("click", () => m.close());
      nextBtn.hidden = false;
    };
  };
  nextBtn.onclick = round;
  try { await round(); } catch (err) { body.innerHTML = `<p class="status err">${esc(err.message)}</p>`; }
}

// ---------- 1. Spotlight & For You ----------
async function renderSpotlight(view) {
  setCrumbs([["Manga", "manga"]]);
  const owned = ownedIds();
  const [wish, prog, scrapbook, localProg] = await Promise.all([wishIds(), allProgress(), kvGet("panelScrapbook", []), kvGet("mangaProgress", {})]);
  const mangaItems = lib.items.filter((i) => i.type === "manga");
  const totalPages = mangaItems.reduce((s, i) => s + (prog[i.id]?.pos != null ? prog[i.id].pos + 1 : 0), 0);
  const inProg = mangaItems
    .filter((i) => prog[i.id] && progressPct(prog[i.id]) < 100)
    .sort((a, b) => (prog[b.id]?.updated || 0) - (prog[a.id]?.updated || 0))
    .slice(0, 10);

  const origPicks = [];
  const seenOrigSeries = new Set();
  for (const o of ORIGINALS) {
    if (o.type !== "manga" || !itemOut(o) || (o.mature && isKids())) continue;
    if (o.series && seenOrigSeries.has(o.series)) continue;
    if (o.series) seenOrigSeries.add(o.series);
    origPicks.push(o);
    if (origPicks.length >= 12) break;
  }

  view.innerHTML = headHtml("spotlight", `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="btn" type="button" id="mg-pick">${icon("spark")}Pick for me</button><button class="btn" type="button" id="mg-quiz">${icon("star")}Trivia</button><form class="search" id="mg-qform" role="search">${icon("search")}<input class="field" id="mg-q" type="search" placeholder="Search manga, manhwa, manhua" aria-label="Search manga"><button class="btn btn-accent">Search</button></form></div>`) + `
    <div id="mg-hero" class="panel" style="margin-bottom:20px;padding:0;overflow:hidden"><div class="skeleton" style="height:220px"></div></div>
    ${(mangaItems.length || Object.keys(localProg || {}).length || scrapbook.length) ? `<div class="panel" style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:24px;padding:12px 16px">
      <div style="display:flex;gap:16px;flex-wrap:wrap;font-size:13.5px">
        <span><strong>${mangaItems.length}</strong> <span class="muted">volumes</span></span>
        <span><strong>${totalPages.toLocaleString()}</strong> <span class="muted">pages read</span></span>
        <span><strong>${Object.keys(localProg || {}).length}</strong> <span class="muted">tracked</span></span>
        <span><strong>${scrapbook.length}</strong> <span class="muted">clipped panels</span></span>
      </div>
      <div style="display:flex;gap:8px"><a class="btn btn-sm" href="#manga/tracker">Tracker &amp; Bingo</a><a class="btn btn-sm btn-accent" href="#manga/sources">Read Now</a></div>
    </div>` : ""}
    ${inProg.length ? `<section class="section"><div class="section-head"><div><h2 class="h2">Continue reading</h2><p class="muted" style="margin:4px 0 0;font-size:13.5px">Pick up where you left off on your shelf.</p></div><a class="link-btn" href="#manga/shelf">All your manga ${icon("next")}</a></div><div class="rail" id="mg-cont">${inProg.map((i) => itemCard(i, prog[i.id])).join("")}</div></section>` : ""}
    <div id="mg-because"></div>
    ${origPicks.length ? `<section class="section"><div class="section-head"><div><h2 class="h2">Kitsune Originals Manga</h2><p class="muted" style="margin:4px 0 0;font-size:13.5px">Illustrated originals made for Kitsune (CC BY 4.0) — open straight in the reader.</p></div><a class="link-btn" href="#manga/originals">All originals ${icon("next")}</a></div><div class="rail" id="mg-orig-rail">${origPicks.map((o) => `<button type="button" class="card" data-spot-orig="${esc(o.id)}" style="text-align:left;background:none;border:0;padding:0;cursor:pointer">${coverHtml(o.cover, o.title)}<div class="card-t">${esc(o.title)}</div><div class="card-s">${esc(o.series || "One-shot")} · ${o.pages}p</div></button>`).join("")}</div></section>` : ""}
    <div id="mg-rails">${["Trending now", "All-time top rated", "Completed masterpieces", "Hidden gems", "One-shots & short stories", "Trending manhwa (Korea)", "Trending manhua (China)"].map((t) =>
      `<section class="section"><div class="section-head"><h2 class="h2">${t}</h2></div><div class="rail">${skeletonGrid(7).replace(/^<div class="grid">|<\/div>$/g, "")}</div></section>`).join("")}</div>`;

  wireTabs(view);
  if ($("#mg-cont", view)) wireItems($("#mg-cont", view), () => renderSpotlight(view));
  $$("[data-spot-orig]", view).forEach((b) => (b.onclick = async () => {
    const o = origPicks.find((x) => x.id === b.dataset.spotOrig);
    if (!o) return;
    const item = await addOriginal(o);
    openItem(item);
  }));
  $("#mg-qform", view).onsubmit = (e) => {
    e.preventDefault();
    const q = $("#mg-q", view).value.trim();
    if (q) location.hash = "manga/browse/" + encodeURIComponent(q);
  };
  $("#mg-pick", view).onclick = () => openMoodPicker(owned);
  $("#mg-quiz", view).onclick = () => openMangaQuiz();

  // Personalized "Because you read …"
  const recentLinked = lib.items.filter((i) => i.type === "manga" && i.link?.anilistId && prog[i.id]).sort((a, b) => (prog[b.id]?.updated || 0) - (prog[a.id]?.updated || 0))[0];
  if (recentLinked) {
    api("manga/" + recentLinked.link.anilistId).then((m) => {
      const box = $("#mg-because", view);
      if (!box || !m?.recommendations?.length) return;
      box.innerHTML = `<section class="section"><div class="section-head"><div><h2 class="h2">Because you read ${esc(m.title)}</h2></div><a class="link-btn" href="#manga/${m.id}">View series ${icon("next")}</a></div>
        <div class="rail">${m.recommendations.map((r) => mangaCard(r, owned, wish)).join("")}</div></section>`;
    }).catch(() => {});
  }

  try {
    const data = await api("manga-spotlight");
    const heroList = (data.trending || []).filter((m) => m.description);
    const feat = heroList[Math.floor(Date.now() / 3600_000) % Math.max(1, heroList.length)] || data.trending?.[0];
    if (feat && $("#mg-hero", view)) {
      $("#mg-hero", view).innerHTML = `
        <div style="position:relative;display:grid;grid-template-columns:130px minmax(0,1fr);gap:22px;padding:22px;align-items:center;background:linear-gradient(120deg, color-mix(in srgb, ${esc(feat.color || "#e06d3b")} 18%, var(--surface)), var(--surface))">
          <a href="#manga/${feat.id}" style="display:block">${coverHtml(feat.cover, feat.title, { color: feat.color, own: owned.has(feat.id) })}</a>
          <div style="min-width:0">
            <p class="eyebrow" style="margin:0 0 4px">Featured Spotlight · ${esc([ORIGIN[feat.country] || feat.format, STATUS[feat.status], feat.score ? feat.score + "% score" : ""].filter(Boolean).join(" · "))}</p>
            <h2 class="h2" style="margin:0 0 6px;font-size:clamp(22px,3vw,30px)"><a href="#manga/${feat.id}" style="text-decoration:none">${esc(feat.title)}</a></h2>
            <div class="tagrow" style="margin-bottom:10px">${(feat.genres || []).slice(0, 5).map((g) => `<a class="pill" href="#manga/genre/${encodeURIComponent(g)}" style="text-decoration:none">${esc(g)}</a>`).join("")}</div>
            <p class="muted" style="margin:0 0 14px;max-width:66ch;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(feat.description || "")}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <a class="btn btn-accent" href="#manga/${feat.id}">${icon("book")}Open series</a>
              <a class="btn" href="#find/${encodeURIComponent(feat.title)}">${icon("search")}Where to read</a>
              <a class="btn btn-ghost" href="#manga/charts">View all charts ${icon("next")}</a>
            </div>
          </div>
        </div>`;
    }

    const rails = [
      ["Trending now", data.trending, "#manga/browse", "Browse all"],
      ["All-time top rated", data.topRated, "#manga/charts/topRated", "Full chart"],
      ["Completed masterpieces", data.completed, "#manga/charts/completed", "Full chart"],
      ["Hidden gems", data.hiddenGems, "#manga/browse", "Explore"],
      ["One-shots & short stories", data.oneshots, "#manga/charts/oneshots", "Full chart"],
      ["Trending manhwa (Korea)", data.manhwa, "#manga/charts/manhwa", "Full chart"],
      ["Trending manhua (China)", data.manhua, "#manga/browse", "Explore"],
    ];
    $("#mg-rails", view).innerHTML = rails.map(([title, list, href, linkLabel]) => {
      if (!list?.length) return "";
      return `<section class="section"><div class="section-head"><h2 class="h2">${esc(title)}</h2><a class="link-btn" href="${href}">${esc(linkLabel)} ${icon("next")}</a></div>
        <div class="rail">${list.map((m) => mangaCard(m, owned, wish)).join("")}</div></section>`;
    }).join("");
  } catch (e) {
    $("#mg-rails", view).innerHTML = `<p class="status err">${esc(e.message)}</p>`;
  }
}

// ---------- 1b. Read Now (Multi-Source Reader Hub) ----------
async function recordStream(entry) {
  const list = (await kvGet("mangaStreamHistory", [])).filter((x) => x.id !== entry.id);
  list.unshift({ ...entry, at: Date.now() });
  await kvSet("mangaStreamHistory", list.slice(0, 12));
}

async function renderSources(view, q0 = "") {
  setCrumbs([["Manga", "manga"], ["Read Now", ""]]);
  let q = decodeURIComponent(q0 || ""), lang = "", page = 1;
  const recentStreams = await kvGet("mangaStreamHistory", []);
  view.innerHTML = headHtml("sources", `<form class="search" id="rs-form" role="search">${icon("search")}<input class="field" id="rs-q" type="search" placeholder="Search MangaDex…" value="${esc(q)}" aria-label="Search MangaDex"><button class="btn btn-accent">Search</button></form>`) + `
    ${recentStreams.length ? `<section class="section" id="rs-hist-sec" style="margin-bottom:22px"><div class="section-head"><h2 class="h2">Recently streamed</h2><button class="btn btn-sm btn-ghost" type="button" id="rs-clear-hist">Clear</button></div><div class="rail">${recentStreams.map((x) => `<a class="card" href="${esc(x.href)}">${coverHtml(x.cover, x.title, { badge: x.origin || "" })}<span class="card-t">${esc(x.title)}</span><span class="card-m">${esc(x.sub || "")}</span></a>`).join("")}</div></section>` : ""}
    <div class="panel panel-accent" style="margin-bottom:24px">
      <h3 class="h3" style="margin:0 0 8px">Open any link in the Manga Reader</h3>
      <form id="rs-open" style="display:flex;gap:8px;flex-wrap:wrap">
        <input class="field" id="rs-url" type="url" placeholder="Paste a MangaDex chapter, archive.org, NDL, IIIF/WebPub manifest, RSS comic feed, or web gallery URL…" style="flex:1;min-width:240px">
        <button class="btn btn-accent" type="submit">${icon("book")}Open in Reader</button>
      </form>
      <p class="status" id="rs-open-st" style="margin:6px 0 0"></p>
    </div>

    <section class="section">
      <div class="section-head">
        <div><h2 class="h2">MangaDex</h2><p class="muted" style="margin:4px 0 0;font-size:13.5px">Browse series and stream hosted chapters directly in Kitsune's Manga Reader, or follow official publisher links.</p>
          <p class="muted" style="margin:3px 0 0;font-size:12px"><strong>License:</strong> Rights belong to respective creators &amp; publishers · Official chapters link to MANGA Plus / Comikey / publishers.</p></div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <button class="btn" type="button" id="rs-md-rand">${icon("star")}Surprise me</button>
          <select class="field" id="rs-lang" style="width:auto" aria-label="Original language">
            <option value="">All languages</option><option value="ja">Japanese (Manga)</option><option value="ko">Korean (Manhwa)</option><option value="zh">Chinese (Manhua)</option>
          </select>
        </div>
      </div>
      <p class="status" id="rs-md-st"></p>
      <div id="rs-md-out">${skeletonGrid(12)}</div>
      <div class="more"><button class="btn" type="button" id="rs-md-more" hidden>Load more</button></div>
    </section>

    <section class="section">
      <div class="section-head"><div><h2 class="h2">Public-domain, museum &amp; open-access archives</h2><p class="muted" style="margin:4px 0 0;font-size:13.5px">Every source below opens directly in Kitsune's readers.</p></div>
        <form class="search" id="rs-arch-form" role="search">${icon("search")}<input class="field" id="rs-arch-q" type="search" placeholder="Filter this archive…" aria-label="Filter archive"><button class="btn">Filter</button></form>
      </div>
      <div class="chips" id="rs-arch-chips" style="margin-bottom:10px">
        ${[["cleveland", "Cleveland Museum (CC0 Ukiyo-e)"], ["artic", "Art Institute of Chicago (CC0)"], ["vam", "V&A Museum London (Prints)"], ["commons", "Wikimedia Commons (Hokusai)"], ["pepper", "Pepper&Carrot (CC BY 4.0)"], ["xkcd", "xkcd (Latest Strips)"], ["webcomics", "Webcomic Feeds"], ["openlibrary", "Open Library (Public Scans)"], ["loc", "Library of Congress (Prints)"], ["comics", "Golden Age Comics (1930s–50s)"], ["pulps", "Pulp Sci-Fi Magazines"], ["magazines", "Historic Magazines"], ["newspapers", "Historic Newspapers"], ["children", "Children's Picture Books"], ["folklore", "Folklore & Fairy Tales"], ["genre", "Sci-Fi, Mystery & Ghost Stories"], ["music", "Sheet Music & Songbooks"], ["maps", "Historical Maps & Atlases"], ["cookery", "Historic Cookbooks"], ["books", "Public-Domain Book Scans"], ["manga", "Internet Archive Ehon"], ["japanese", "IA Japanese Books (pre-1931)"], ["ndl", "National Diet Library (絵本)"], ["met", "The Met Museum (Ehon)"]].map(([k, l], i) =>
          `<button class="chip" type="button" data-arch="${k}" aria-pressed="${i === 0}">${l}</button>`).join("")}
      </div>
      <p class="muted" id="rs-arch-license" style="margin:0 0 14px;font-size:12.5px"></p>
      <div id="rs-arch-out" class="grid">${skeletonGrid(6).replace(/^<div class="grid">|<\/div>$/g, "")}</div>
      <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-accent" type="button" id="rs-arch-read" hidden>${icon("book")}Read plates in Manga Reader</button>
        <a class="btn" href="#manga/originals">${icon("star")}Kitsu Delivers (Originals · CC BY 4.0)</a>
        <a class="btn" href="#comics">${icon("comics")}Webcomics, xkcd &amp; Pepper&amp;Carrot</a>
        <a class="btn" href="#link">${icon("server")}OPDS / Komga / Kavita &amp; Local Files</a>
      </div>
      <details class="panel" style="margin-top:18px">
        <summary style="cursor:pointer;font-weight:600;font-size:14px">Source licenses &amp; attribution</summary>
        <div style="display:grid;gap:6px;margin-top:10px;font-size:13px" id="rs-lic-list"></div>
      </details>
    </section>`;

  const externalReaders = [
    ["MANGA Plus by SHUEISHA", "https://mangaplus.shueisha.co.jp/", "Official Shueisha reader for selected current manga chapters and series. Chapter access varies by title and region.", "Publisher"],
    ["VIZ Shonen Jump", "https://www.viz.com/shonen-jump", "Read selected free chapters or explore the Shonen Jump digital catalog. Subscription and region restrictions may apply.", "Publisher"],
    ["K MANGA", "https://kmanga.kodansha.com/", "Kodansha's official manga service with selected free chapters and paid access options. Availability varies by region.", "Publisher"],
    ["WEBTOON", "https://www.webtoons.com/", "Read creator and publisher webcomics, manga, and manhwa in a vertical-scroll format.", "Creator platform"],
    ["GlobalComix", "https://globalcomix.com/browse", "Browse comics, manga, graphic novels, and webcomics from publishers and independent creators, including free titles.", "Free and paid"],
    ["Comic Book Plus", "https://comicbookplus.com/", "Read a large archive of Golden Age comics, comic strips, pulp fiction, and other historical material online.", "Public-domain archive"],
    ["Digital Comic Museum", "https://digitalcomicmuseum.com/", "Volunteer-curated scans of Golden Age comics researched for public-domain status.", "Public-domain archive"],
    ["Comic Strip Library", "https://comicstriplibrary.org/", "Browse classic newspaper comic strips, including searchable runs and historical collections.", "Classic strips"],
    ["Comics Plus", "https://comicsplusapp.com/", "Digital graphic novels, manga, comics, and picture books through participating public, school, and academic libraries.", "Library access"],
    ["Hoopla Comics", "https://www.hoopladigital.com/comic", "Borrow comics and graphic novels with a participating library card. Titles depend on your library.", "Library access"],
    ["Libby", "https://libbyapp.com/", "Borrow digital books, magazines, and available comics through a participating library and library card.", "Library access"],
    ["Manga UP!", "https://global.manga-up.com/", "Square Enix's official reader with free chapters and licensed manga availability by region.", "Official publisher"],
    ["BookWalker", "https://bookwalker.com/", "Digital manga and light novels from official publishers, with free previews and regional catalogs.", "Official storefront"],
    ["Azuki", "https://www.azuki.co/", "Licensed digital manga with free previews, simulpub chapters, and subscription access.", "Licensed service"],
    ["INKR Comics", "https://inkr.com/", "Licensed manga, manhwa, and comics from publishers and creators with free and paid chapters.", "Licensed service"],
    ["Tapas Comics", "https://tapas.io/", "Creator comics, webcomics, and novels with free episodes and unlockable chapters.", "Creator platform"],
    ["Tappytoon", "https://www.tappytoon.com/", "Official manhwa and webcomic catalog with free-time unlocks and licensed chapters.", "Licensed service"],
    ["Lezhin Comics", "https://www.lezhinus.com/", "Licensed webcomics and manhwa from official creators and publishers.", "Licensed service"],
    ["Manta", "https://manta.net/", "Subscription manhwa and webcomic catalog with official translations.", "Licensed service"],
    ["MangaPlaza", "https://mangaplaza.com/", "Official digital manga catalog with previews and licensed English releases.", "Licensed service"],
    ["Manga Planet", "https://mangaplanet.com/", "Licensed manga and novels from Japanese publishers, including subscription titles.", "Licensed service"],
    ["Crunchyroll Manga", "https://www.crunchyroll.com/comics/manga", "Official manga catalog connected to Crunchyroll's regional publishing access.", "Official publisher"],
  ];
  const sourceStats = {
    official: externalReaders.filter((x) => /publisher|licensed/i.test(x[3])).length,
    creator: externalReaders.filter((x) => /creator/i.test(x[3])).length,
    library: externalReaders.filter((x) => /library/i.test(x[3])).length,
    archive: externalReaders.filter((x) => /archive|public-domain/i.test(x[3])).length,
  };
  const quickClassics = CLASSICS.flatMap(([, books]) => books).filter((b, i, a) => a.findIndex((x) => x[0] === b[0]) === i).slice(0, 16);
  view.insertAdjacentHTML("beforeend", `<section class="section" aria-labelledby="rs-inapp-heading"><div class="section-head"><div><h2 class="h2" id="rs-inapp-heading">Read inside Kitsune now</h2><p class="muted" style="margin:4px 0 0;font-size:13.5px">Public-domain classics are fetched from Project Gutenberg and open in the built-in book reader. Add one to your shelf with a single click.</p></div><span class="fmts">${quickClassics.length} ready-to-read titles</span></div><div class="sources">${quickClassics.map(([id, title]) => `<article class="source" style="display:flex;align-items:center;gap:10px;justify-content:space-between"><div><strong>${esc(title)}</strong><p style="margin:4px 0 0">Project Gutenberg · free public-domain text</p></div><button class="btn btn-sm btn-accent" type="button" data-read-classic="${id}">${icon("book")}Read</button></article>`).join("")}</div></section>`);
  $$('[data-read-classic]', view).forEach((b) => (b.onclick = async () => { b.disabled = true; try { const item = await addClassic(Number(b.dataset.readClassic), b.parentElement?.querySelector("strong")?.textContent || "Classic"); openItem(item); } catch (e) { toast(e.message || "Could not open this classic."); } finally { b.disabled = false; } }));
  view.insertAdjacentHTML("beforeend", `<section class="section" aria-labelledby="rs-network-heading"><div class="section-head"><div><h2 class="h2" id="rs-network-heading">Reading network</h2><p class="muted" style="margin:4px 0 0;font-size:13.5px">A live map of the reading ecosystem behind Kitsune's source browser.</p></div><a class="btn btn-accent" href="#manga/sources">Open source browser</a></div><div class="sources"><article class="source"><strong>${externalReaders.length} linked services</strong><p>Publishers, creator platforms, libraries, and archival readers in one searchable hub.</p><span class="fmts">Updated with this build</span></article><article class="source"><strong>${sourceStats.official} official / licensed</strong><p>Publisher and licensed services for current manga, manhwa, and comics.</p><span class="fmts">Regional access may vary</span></article><article class="source"><strong>${sourceStats.library} library services</strong><p>Borrowing options through public, school, and academic library systems.</p><span class="fmts">Library card may be required</span></article><article class="source"><strong>In-app reader bridge</strong><p>Use “Open any link in the Manga Reader” to import compatible image ranges, manifests, feeds, and archive links.</p><span class="fmts">Manga Reader supported</span></article></div></section>`);
  view.insertAdjacentHTML("beforeend", `<section class="section" id="rs-external-sources"><div class="section-head" style="flex-wrap:wrap;gap:12px"><div><h2 class="h2">Publishers, creators &amp; library readers</h2><p class="muted" style="margin:4px 0 0;font-size:13.5px">More places to read through official publisher, creator, public-domain, and library services. Catalogs and access vary by title and region.</p></div><div class="search" style="max-width:280px;margin:0">${icon("search")}<input class="field" id="rs-source-q" type="search" placeholder="Find a source…" aria-label="Find a reading source"></div></div><div class="chips" id="rs-source-filters" style="margin-bottom:8px"><button class="chip" type="button" data-source-filter="all" aria-pressed="true">All</button><button class="chip" type="button" data-source-filter="official" aria-pressed="false">Official publishers</button><button class="chip" type="button" data-source-filter="creator" aria-pressed="false">Creator platforms</button><button class="chip" type="button" data-source-filter="library" aria-pressed="false">Libraries</button><button class="chip" type="button" data-source-filter="archive" aria-pressed="false">Archives</button></div><p class="muted" id="rs-source-count" style="font-size:12.5px;margin:0 0 10px">${externalReaders.length} sources</p><div class="sources">${externalReaders.map(([name, url, note, tag]) => { const bucket = /library/i.test(tag) ? "library" : /archive|public-domain/i.test(tag) ? "archive" : /creator/i.test(tag) ? "creator" : /publisher|licensed|official/i.test(tag) ? "official" : "all"; return `<a class="source" data-source-bucket="${bucket}" data-source-card="${esc(`${name} ${note} ${tag}`)}" href="${esc(url)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><span class="fmts">${esc(tag)} ↗</span><strong>${esc(name)}</strong><p>${esc(note)}</p></a>`; }).join("")}</div></section>`);
  let sourceFilter = "all";
  const refreshSourceCards = () => {
    const q = ($("#rs-source-q", view)?.value || "").trim().toLowerCase(); let shown = 0;
    $$('[data-source-card]', view).forEach((card) => { const match = (sourceFilter === "all" || card.dataset.sourceBucket === sourceFilter) && (!q || card.dataset.sourceCard.toLowerCase().includes(q)); card.hidden = !match; if (match) shown++; });
    const count = $("#rs-source-count", view); if (count) count.textContent = `${shown} source${shown === 1 ? "" : "s"}`;
  };
  $("#rs-source-q", view)?.addEventListener("input", (e) => {
    refreshSourceCards();
  });
  $$('[data-source-filter]', view).forEach((b) => (b.onclick = () => { sourceFilter = b.dataset.sourceFilter || "all"; $$('[data-source-filter]', view).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); refreshSourceCards(); }));

  wireTabs(view);
  $("#rs-clear-hist", view)?.addEventListener("click", async () => { await kvSet("mangaStreamHistory", []); $("#rs-hist-sec", view)?.remove(); });
  $("#rs-open", view).onsubmit = async (e) => {
    e.preventDefault();
    const url = $("#rs-url", view).value.trim(), st = $("#rs-open-st", view);
    if (!url) return;
    st.className = "status"; st.textContent = "Loading into Manga Reader…";
    try {
      const { importLibraryLink } = await import("../importers.js");
      const item = await importLibraryLink(url);
      st.textContent = "";
      const { openItem } = await import("./common.js");
      openItem(item);
    } catch (err) { st.className = "status err"; st.textContent = err.message; }
  };

  const mdOut = $("#rs-md-out", view), mdSt = $("#rs-md-st", view), mdMore = $("#rs-md-more", view);
  const loadMd = async (append = false) => {
    if (!append) { page = 1; mdOut.innerHTML = skeletonGrid(12); }
    mdSt.className = "status"; mdSt.textContent = q ? `Searching MangaDex for “${q}”…` : "Loading popular MangaDex series…";
    mdMore.hidden = true;
    try {
      const p = new URLSearchParams({ page });
      if (q) p.set("q", q);
      if (lang) p.set("lang", lang);
      const d = await api("mangadex?" + p);
      const html = d.results.map((m) => `<div class="card"><a href="#manga/md/${esc(m.id)}" style="text-decoration:none;display:contents">
        ${coverHtml(m.cover, m.title, { badge: (m.lang || "").toUpperCase() })}
        <span class="card-t">${esc(m.title)}</span></a>
        <span class="card-m" style="justify-content:space-between"><span>${esc([m.year, m.status, m.author].filter(Boolean).join(" · "))}</span><a href="${esc(m.source)}" target="_blank" rel="noopener">MangaDex ↗</a></span>
      </div>`).join("");
      if (append) $(".grid", mdOut).insertAdjacentHTML("beforeend", html); else mdOut.innerHTML = `<div class="grid">${html}</div>`;
      mdSt.textContent = d.results.length ? `${(d.total || d.results.length).toLocaleString()} series on MangaDex` : "Nothing found on MangaDex.";
      mdMore.hidden = !d.hasNext;
    } catch (err) { mdSt.className = "status err"; mdSt.textContent = err.message; mdOut.innerHTML = ""; }
  };
  $("#rs-form", view).onsubmit = (e) => { e.preventDefault(); q = $("#rs-q", view).value.trim(); loadMd(); };
  $("#rs-lang", view).onchange = (e) => { lang = e.target.value; loadMd(); };
  $("#rs-md-rand", view).onclick = async () => {
    try {
      const d = await api(`mangadex?page=${1 + Math.floor(Math.random() * 6)}${lang ? "&lang=" + lang : ""}`);
      const pick = (d.results || [])[Math.floor(Math.random() * (d.results?.length || 1))];
      if (pick) location.hash = "manga/md/" + encodeURIComponent(pick.id);
    } catch (err) { toast(err.message); }
  };
  mdMore.onclick = () => { page++; loadMd(true); };
  loadMd();

  const ARCH_LICENSE = {
    cleveland: ["Cleveland Museum of Art", "CC0 1.0 Universal (Public Domain Dedication) — free for any use.", "https://www.clevelandart.org/open-access-overview"],
    artic: ["Art Institute of Chicago", "CC0 Public Domain Designation — high-resolution prints, ukiyo-e, and illustrated books.", "https://www.artic.edu/open-access/public-domain-images"],
    vam: ["Victoria & Albert Museum London", "V&A Open Access — prints, woodblocks, book illustrations, and posters.", "https://www.vam.ac.uk/info/va-terms-of-use"],
    commons: ["Wikimedia Commons", "Public Domain & Creative Commons (per-plate license shown on each card).", "https://commons.wikimedia.org"],
    pepper: ["Pepper&Carrot", "Creative Commons Attribution 4.0 (CC BY 4.0) · David Revoy.", "https://www.peppercarrot.com"],
    xkcd: ["xkcd", "Creative Commons Attribution-NonCommercial 2.5 (CC BY-NC 2.5) · Randall Munroe.", "https://xkcd.com/license.html"],
    webcomics: ["Creator Webcomic Feeds", "© Respective artists — streamed directly from each creator's official RSS/Atom feed.", ""],
    openlibrary: ["Open Library Public Scans", "Public Domain (ebook_access: public) — digitized books with no known copyright.", "https://openlibrary.org"],
    loc: ["Library of Congress", "No known restrictions on publication (Library of Congress Prints & Photographs).", "https://www.loc.gov/pictures/"],
    comics: ["Internet Archive Comics", "Historical scans; rights and access can vary by item. Check its individual record.", "https://archive.org/details/comics"],
    pulps: ["Internet Archive Pulp Magazines", "Historical scans; rights and access can vary by item. Check its individual record.", "https://archive.org/details/pulpmagazinearchive"],
    magazines: ["Historic Magazines", "Internet Archive scans. Check each item's rights and access details.", "https://archive.org/details/magazine_rack"],
    newspapers: ["Historic Newspapers", "Digitized newspaper scans. Check each item's rights and access details.", "https://archive.org/details/newspapers"],
    children: ["Children's Picture Books", "Early illustrated books. Check each item's rights and access details.", "https://archive.org/details/childrensbookcollection"],
    folklore: ["Folklore & Fairy Tales", "Digitized folklore and mythology books. Check each item's rights and access details.", "https://archive.org/details/fairytales"],
    genre: ["Sci-Fi, Mystery & Ghost Stories", "Historic genre fiction scans. Check each item's rights and access details.", "https://archive.org/details/sciencefiction"],
    music: ["Sheet Music & Songbooks", "Digitized scores and songbooks. Check each item's rights and access details.", "https://archive.org/details/sheetmusic"],
    maps: ["Historical Maps & Atlases", "Digitized maps and atlases. Check each item's rights and access details.", "https://archive.org/details/maps"],
    cookery: ["Historic Cookbooks", "Digitized cooking books and recipes. Check each item's rights and access details.", "https://archive.org/details/cbk"],
    books: ["Public-Domain Book Scans", "Searchable scanned books. Check each item's rights and access details.", "https://archive.org/details/texts"],
    manga: ["Internet Archive Ehon", "Historic illustrated books. Rights and access can vary by item; check its individual record.", "https://archive.org"],
    japanese: ["IA Japanese Books", "Historic Japanese-language scans. Rights and access can vary by item; check its individual record.", "https://archive.org"],
    ndl: ["National Diet Library (NDL)", "Public Domain / Openly digitized by Japan's National Diet Library (IIIF).", "https://dl.ndl.go.jp"],
    met: ["The Met Museum", "CC0 1.0 Universal (The Met Open Access).", "https://www.metmuseum.org/about-the-met/policies-and-documents/open-access"],
  };
  $("#rs-lic-list", view).innerHTML = [
    ["MangaDex", "Rights belong to respective creators & publishers (external publisher links open official sites).", "https://mangadex.org"],
    ["Kitsu Delivers (Kitsune Originals)", "Creative Commons Attribution 4.0 (CC BY 4.0) · Kitsune Originals.", "https://creativecommons.org/licenses/by/4.0/"],
    ["Local Files & OPDS Servers", "Your own DRM-free CBZ/PDF/EPUB files and self-hosted Komga/Kavita/Calibre-Web servers.", ""],
    ...Object.values(ARCH_LICENSE),
  ].map(([name, lic, u]) => `<div><strong>${esc(name)}:</strong> <span class="muted">${esc(lic)}</span>${u ? ` <a href="${esc(u)}" target="_blank" rel="noopener">Source ↗</a>` : ""}</div>`).join("");

  let archPlates = [], archPageCredits = [], archTitle = "", archKind = "cleveland", archQ = "", archCreators = [];
  const loadArch = async (kind = archKind) => {
    archKind = kind;
    const lic = ARCH_LICENSE[kind];
    $("#rs-arch-license", view).innerHTML = lic ? `<strong>License (${esc(lic[0])}):</strong> ${esc(lic[1])}${lic[2] ? ` <a href="${esc(lic[2])}" target="_blank" rel="noopener">Details ↗</a>` : ""}` : "";
    const out = $("#rs-arch-out", view), readBtn = $("#rs-arch-read", view);
    out.innerHTML = skeletonGrid(6).replace(/^<div class="grid">|<\/div>$/g, "");
    readBtn.hidden = true; archPlates = []; archPageCredits = []; archCreators = [];
    try {
      if (kind === "artic") {
        const term = archQ || "ukiyo-e";
        const p = new URLSearchParams({ q: term, "query[term][is_public_domain]": "true", fields: "id,title,artist_display,image_id,date_display", limit: "24" });
        const r = await fetch("https://api.artic.edu/api/v1/artworks/search?" + p, { signal: AbortSignal.timeout(15_000) });
        const raw = await r.json();
        const list = (raw.data || []).filter((x) => x.image_id);
        archPlates = list.map((x) => `https://www.artic.edu/iiif/2/${x.image_id}/full/1686,/0/default.jpg`);
        archPageCredits = list.map((x) => ({ title: x.title, creator: (x.artist_display || "").split("\n")[0], license: "CC0 Public Domain", source: `https://www.artic.edu/artworks/${x.id}` }));
        archTitle = `Art Institute of Chicago: ${term}`;
        archCreators = [...new Set(list.map((x) => (x.artist_display || "").split("\n")[0]).filter(Boolean))];
        out.innerHTML = list.map((x, i) => `<button class="card" type="button" data-plate-i="${i}">${coverHtml(`https://www.artic.edu/iiif/2/${x.image_id}/full/400,/0/default.jpg`, x.title, { badge: x.date_display || "CC0" })}<span class="card-t">${esc(x.title)}</span><span class="card-m">${esc((x.artist_display || "").split("\n")[0] || "Art Institute of Chicago")}</span></button>`).join("") || `<p class="muted">No plates matched.</p>`;
        readBtn.hidden = !archPlates.length;
      } else if (kind === "vam") {
        const term = archQ || "woodblock print";
        const p = new URLSearchParams({ q: term, images_exist: "1", page_size: "24" });
        const r = await fetch("https://api.vam.ac.uk/v2/objects/search?" + p, { signal: AbortSignal.timeout(15_000) });
        const raw = await r.json();
        const list = (raw.records || []).filter((x) => x._primaryImageId);
        archPlates = list.map((x) => `https://framemark.vam.ac.uk/collections/${x._primaryImageId}/full/!1600,1600/0/default.jpg`);
        archPageCredits = list.map((x) => ({ title: x._primaryTitle || x.objectType, creator: x._primaryMaker?.name || "", license: "V&A Open Access", source: `https://collections.vam.ac.uk/item/${x.systemNumber}` }));
        archTitle = `V&A Museum London: ${term}`;
        archCreators = [...new Set(list.map((x) => x._primaryMaker?.name).filter(Boolean))];
        out.innerHTML = list.map((x, i) => `<button class="card" type="button" data-plate-i="${i}">${coverHtml(`https://framemark.vam.ac.uk/collections/${x._primaryImageId}/full/!400,600/0/default.jpg`, x._primaryTitle || x.objectType, { badge: x._primaryDate || "V&A" })}<span class="card-t">${esc(x._primaryTitle || x.objectType || "Untitled")}</span><span class="card-m">${esc(x._primaryMaker?.name || "V&A Museum")}</span></button>`).join("") || `<p class="muted">No plates matched.</p>`;
        readBtn.hidden = !archPlates.length;
      } else if (kind === "cleveland" || kind === "commons") {
        const term = archQ || (kind === "cleveland" ? "ukiyo-e" : "Hokusai Manga");
        const d = await api((kind === "cleveland" ? "cleveland?q=" : "commons?q=") + encodeURIComponent(term));
        const list = d.results || [];
        archPlates = list.map((x) => x.image);
        archPageCredits = list.map((x) => ({
          title: x.title,
          creator: x.creator || "",
          license: kind === "cleveland" ? "CC0 1.0 Universal (Cleveland Museum)" : (x.license || "Public Domain / CC"),
          url: x.source || "",
          note: x.year ? `Created: ${x.year}` : "",
        }));
        archCreators = [...new Set(list.map((x) => x.creator).filter(Boolean))].slice(0, 6);
        archTitle = (kind === "cleveland" ? "Cleveland Museum · " : "Wikimedia Commons · ") + term;
        out.innerHTML = list.slice(0, 12).map((x, idx) => `<div class="card"><a href="#" data-aplate="${idx}" style="text-decoration:none;display:contents">${coverHtml(x.image, x.title, { badge: x.year || x.license || "CC0" })}<span class="card-t">${esc(x.title)}</span></a><span class="card-m" style="justify-content:space-between"><span>${esc(x.creator || "")}</span>${x.source ? `<a href="${esc(x.source)}" target="_blank" rel="noopener">Source ↗</a>` : ""}</span></div>`).join("");
        readBtn.hidden = !archPlates.length;
      } else if (kind === "xkcd") {
        const d = await api("comics/xkcd/archive");
        const list = (d.comics || []).filter((c) => !archQ || c.title.toLowerCase().includes(archQ.toLowerCase())).slice(0, 12);
        const strips = await Promise.all(list.map((c) => api("comics/xkcd/" + c.num).catch(() => null)));
        const valid = strips.filter((s) => s?.img);
        archPlates = valid.map((s) => s.img);
        archPageCredits = valid.map((s) => ({
          title: `xkcd #${s.num}: ${s.title}`,
          creator: "Randall Munroe",
          license: "CC BY-NC 2.5",
          url: `https://xkcd.com/${s.num}/`,
          note: s.alt || "",
        }));
        archTitle = "xkcd · Latest Strips";
        out.innerHTML = valid.map((s, idx) => `<div class="card"><a href="#" data-aplate="${idx}" style="text-decoration:none;display:contents">${coverHtml(s.img, s.title, { badge: `#${s.num}` })}<span class="card-t">${esc(s.title)}</span></a><span class="card-m" style="justify-content:space-between"><span>xkcd #${s.num}</span><a href="https://xkcd.com/${s.num}/" target="_blank" rel="noopener">Official ↗</a></span></div>`).join("");
        readBtn.hidden = !archPlates.length;
      } else if (kind === "pepper") {
        const d = await api("comics/peppercarrot");
        const eps = (d.episodes || []).filter((ep) => !archQ || ep.title.toLowerCase().includes(archQ.toLowerCase()));
        let pcLang = ls.get("pcLang", "en");
        if (d.langs?.length) {
          $("#rs-arch-license", view).insertAdjacentHTML("beforeend", ` <select class="field" id="rs-pc-lang" style="width:auto;display:inline-block;margin-left:8px;padding:3px 8px;font-size:12px" aria-label="Pepper&Carrot language">${d.langs.map((l) => `<option value="${esc(l.code)}" ${l.code === pcLang ? "selected" : ""}>${esc(l.name)}</option>`).join("")}</select>`);
          $("#rs-pc-lang", view).onchange = (e) => { pcLang = e.target.value; ls.set("pcLang", pcLang); };
        }
        out.innerHTML = eps.slice(0, 18).map((ep) => `<div class="card"><a href="#" data-pepper="${ep.n}" style="text-decoration:none;display:contents">${coverHtml(ep.cover, ep.title, { badge: `Ep. ${ep.n}` })}<span class="card-t">${esc(ep.title)}</span></a><span class="card-m" style="justify-content:space-between"><span>${ep.pages}p · CC BY 4.0</span><a href="https://www.peppercarrot.com/${encodeURIComponent(pcLang)}/webcomic/${encodeURIComponent(ep.slug)}.html" target="_blank" rel="noopener">Official ↗</a></span></div>`).join("");
        const openEp = async (num) => {
          toast(`Loading Pepper&Carrot Ep. ${num} (${pcLang})…`);
          const ep = await api(`comics/peppercarrot/${num}?lang=${encodeURIComponent(pcLang)}`);
          recordStream({ id: "pc-" + num, title: `Pepper&Carrot · Ep. ${num}`, cover: eps.find((e) => e.n === num)?.cover || "", href: "#manga/sources", origin: "Pepper&Carrot", sub: `${ep.title} (${pcLang})` });
          const { openManga } = await import("../readers/manga.js");
          openManga({
            id: `pc-${num}-${ep.lang}`, type: "manga", title: `Pepper&Carrot · Ep. ${num}: ${ep.title}`, series: "Pepper&Carrot",
            pages: ep.hires.length, dir: "ltr", origin: "Pepper&Carrot", source: { kind: "urls", urls: ep.hires },
            pageCredits: ep.hires.map((_, i) => ({ title: `Pepper&Carrot · Ep. ${num}: ${ep.title} (p. ${i + 1})`, creator: "David Revoy", license: "Creative Commons Attribution 4.0 (CC BY 4.0)", url: ep.link || "https://www.peppercarrot.com", note: ep.credit })),
            credit: { creator: "David Revoy", license: "Creative Commons Attribution 4.0 (CC BY 4.0)", url: ep.link || "https://www.peppercarrot.com", note: ep.credit },
          }, {
            onNext: num < (d.episodes?.length || 0) ? () => openEp(num + 1) : null,
            onPrev: num > 1 ? () => openEp(num - 1) : null,
            nextLabel: num < (d.episodes?.length || 0) ? `Ep. ${num + 1}` : "",
          });
        };
        $$("[data-pepper]", out).forEach((a) => (a.onclick = (e) => { e.preventDefault(); openEp(+a.dataset.pepper); }));
      } else if (kind === "webcomics") {
        const FEEDS = [
          ["Extra Ordinary", "Li Chen", "https://www.exocomics.com/feed/"],
          ["Sarah's Scribbles", "Sarah Andersen", "https://sarahcandersen.com/rss"],
          ["The Oatmeal", "Matthew Inman", "https://theoatmeal.com/feed/rss"],
          ["Poorly Drawn Lines", "Reza Farazmand", "https://poorlydrawnlines.com/feed/"],
          ["Buttersafe", "Raynato & Alex", "https://www.buttersafe.com/feed/"],
          ["Webcomic Name", "Alex Norris", "https://webcomicname.com/rss"],
          ["Loading Artist", "Gregor Czaykowski", "https://loadingartist.com/index.xml"],
          ["SMBC", "Zach Weinersmith", "https://www.smbc-comics.com/comic/rss"],
        ].filter(([name]) => !archQ || name.toLowerCase().includes(archQ.toLowerCase()));
        out.innerHTML = FEEDS.map(([name, by, url], idx) => `<div class="card"><a href="#" data-wfeed="${idx}" style="text-decoration:none;display:contents">${coverHtml("", name, { badge: "RSS Feed" })}<span class="card-t">${esc(name)}</span></a><span class="card-m" style="justify-content:space-between"><span>${esc(by)}</span><a href="${esc(new URL(url).origin)}" target="_blank" rel="noopener">Official ↗</a></span></div>`).join("") || `<p class="muted">No matching webcomic feeds.</p>`;
        $$("[data-wfeed]", out).forEach((a) => (a.onclick = async (e) => {
          e.preventDefault();
          const [name, by, url] = FEEDS[+a.dataset.wfeed];
          toast(`Loading ${name} strips…`);
          try {
            const feed = await api("feed?as=json&url=" + encodeURIComponent(url));
            const strips = (feed.items || []).map((it) => ({ ...it, img: it.image || it.enclosure })).filter((it) => it.img && /^https?:/.test(it.img));
            if (!strips.length) return toast(`No strip images found in ${name}'s feed.`);
            const { openManga } = await import("../readers/manga.js");
            openManga({
              id: "wf-" + name.toLowerCase().replace(/\W+/g, "-"),
              type: "manga",
              title: name,
              pages: strips.length,
              dir: "ltr",
              origin: "Creator RSS feed",
              source: { kind: "urls", urls: strips.map((s) => s.img) },
              pageCredits: strips.map((s) => ({ title: s.title || name, creator: by, license: `© ${by}`, url: s.link || feed.link || new URL(url).origin, note: s.date || "" })),
              credit: { creator: by, license: `© ${by} (official creator feed)`, url: feed.link || new URL(url).origin, note: "Streamed directly from the artist's official RSS/Atom feed. Support the creator on their site." },
            });
          } catch (err) { toast(err.message); }
        }));
      } else if (kind === "openlibrary") {
        const d = await api("ol-public?q=" + encodeURIComponent(archQ || "hokusai"));
        out.innerHTML = (d.results || []).slice(0, 12).map((s) => `<div class="card"><a href="#scan/${encodeURIComponent(s.id)}" style="text-decoration:none;display:contents">${coverHtml(s.cover, s.title, { badge: s.year ? String(s.year) : "Open Library" })}<span class="card-t">${esc(s.title)}</span></a><span class="card-m" style="justify-content:space-between"><span>${esc(s.creator || "Open Library")}</span><a href="https://archive.org/details/${encodeURIComponent(s.id)}" target="_blank" rel="noopener">Source ↗</a></span></div>`).join("") || `<p class="muted">No public scans found.</p>`;
      } else if (kind === "loc") {
        const d = await api("loc?q=" + encodeURIComponent(archQ || "japanese woodblock print"));
        out.innerHTML = (d.results || []).slice(0, 12).map((x) => `<div class="card"><a href="#loc/${encodeURIComponent(x.id)}" style="text-decoration:none;display:contents">${coverHtml(x.cover, x.title, { badge: x.year ? String(x.year) : "LoC" })}<span class="card-t">${esc(x.title)}</span></a><span class="card-m" style="justify-content:space-between"><span>${esc(x.creator || "Library of Congress")}</span><a href="https://www.loc.gov/item/${encodeURIComponent(x.id)}/" target="_blank" rel="noopener">Source ↗</a></span></div>`).join("");
      } else if (kind === "ndl" || kind === "met") {
        const term = archQ || (kind === "met" ? "ehon" : "絵本");
        const d = await api(kind === "met" ? "museum?src=met&q=" + encodeURIComponent(term) : "ndl?q=" + encodeURIComponent(term));
        out.innerHTML = (d.results || []).slice(0, 12).map((x) => `<div class="card"><a href="#books/scans/${encodeURIComponent(term)}" data-asrc="${kind}" style="text-decoration:none;display:contents">${coverHtml(x.cover, x.title, { badge: kind === "met" ? "The Met" : "NDL" })}<span class="card-t">${esc(x.title)}</span></a><span class="card-m" style="justify-content:space-between"><span>${esc([x.creator, x.year].filter(Boolean).join(" · "))}</span>${x.source ? `<a href="${esc(x.source)}" target="_blank" rel="noopener">Source ↗</a>` : ""}</span></div>`).join("");
        $$("a[data-asrc]", out).forEach((a) => (a.onclick = () => ls.set("scanSrc", a.dataset.asrc)));
      } else {
        const d = await api(`scans?kind=${kind}&sort=downloads${archQ ? "&q=" + encodeURIComponent(archQ) : ""}`);
        out.innerHTML = (d.results || []).slice(0, 12).map((s) => `<div class="card"><a href="#scan/${encodeURIComponent(s.id)}" style="text-decoration:none;display:contents">${coverHtml(s.cover, s.title, { badge: s.year ? String(s.year) : "" })}<span class="card-t">${esc(s.title)}</span></a><span class="card-m" style="justify-content:space-between"><span>${esc([(s.creator || "").split(",")[0], s.pages ? s.pages + "p" : ""].filter(Boolean).join(" · "))}</span><a href="https://archive.org/details/${encodeURIComponent(s.id)}" target="_blank" rel="noopener">Source ↗</a></span></div>`).join("");
      }
    } catch { out.innerHTML = `<p class="muted">Source unavailable right now.</p>`; }
  };
  const openArch = async (from = 0) => {
    if (!archPlates.length) return;
    const { openManga } = await import("../readers/manga.js");
    const lic = ARCH_LICENSE[archKind];
    openManga({
      id: "arch-" + archTitle.toLowerCase().replace(/\W+/g, "-"),
      type: "manga",
      title: archTitle,
      pages: archPlates.length,
      dir: archKind === "xkcd" ? "ltr" : "rtl",
      origin: lic?.[0] || "Public Archive",
      source: { kind: "urls", urls: archPlates },
      pageCredits: archPageCredits,
      credit: {
        creator: archKind === "xkcd" ? "Randall Munroe" : archCreators.join(", "),
        license: lic?.[1]?.split(" — ")[0] || "Public Domain",
        url: lic?.[2] || "",
        note: lic?.[1] || "",
      },
    }, { from });
  };
  $("#rs-arch-read", view).onclick = () => openArch(0);
  $("#rs-arch-out", view).onclick = (e) => { const a = e.target.closest("[data-aplate]"); if (a) { e.preventDefault(); openArch(+a.dataset.aplate); } };
  $("#rs-arch-chips", view).onclick = (e) => {
    const b = e.target.closest("[data-arch]"); if (!b) return;
    $$("#rs-arch-chips .chip", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    loadArch(b.dataset.arch);
  };
  $("#rs-arch-form", view).onsubmit = (e) => {
    e.preventDefault();
    archQ = $("#rs-arch-q", view).value.trim();
    loadArch(archKind);
  };
  loadArch("cleveland");
}

async function renderMangadexDetail(view, id, lang = ls.get("mdLang", "en")) {
  setCrumbs([["Manga", "manga"], ["Read Now", "manga/sources"], ["…", ""]]);
  view.innerHTML = `<div class="detail"><div class="detail-side"><div class="cover skeleton"></div></div><div><div class="skeleton" style="height:40px;width:60%"></div><div class="skeleton" style="height:200px;margin-top:20px"></div></div></div>`;
  let m;
  try { m = await api(`mangadex/${encodeURIComponent(id)}?lang=${encodeURIComponent(lang)}`); }
  catch (e) { view.innerHTML = emptyState("Couldn't load MangaDex series.", e.message, `<a class="btn" href="#manga/sources">Back to Read Now</a>`); return; }

  setCrumbs([["Manga", "manga"], ["Read Now", "manga/sources"], [m.title, ""]]);
  const staff = m.staff.map((s) => `${s.name} (${s.role})`).join(" · ");
  const chs = m.chapters || [];
  const prog = await allProgress();
  const resumeIdx = chs.findIndex((c) => !c.externalUrl && prog["md-" + c.id] && progressPct(prog["md-" + c.id]) < 100);
  const firstIdx = resumeIdx >= 0 ? resumeIdx : chs.findIndex((c) => !c.externalUrl);
  view.innerHTML = `<div class="detail">
    <div class="detail-side">
      ${coverHtml(m.cover, m.title)}
      <div style="display:grid;gap:8px">
        ${firstIdx >= 0 ? `<button class="btn btn-accent btn-lg" type="button" id="md-first">${icon("book")}${resumeIdx >= 0 ? "Continue Ch. " + (chs[resumeIdx].chapter || resumeIdx + 1) : "Read first chapter"}</button>` : ""}
        ${m.anilistId ? `<a class="btn" href="#manga/${m.anilistId}">${icon("star")}AniList Series Page</a>` : `<a class="btn" href="#manga/browse/${encodeURIComponent(m.title)}">${icon("compass")}Search on AniList</a>`}
        <a class="btn" href="#find/${encodeURIComponent(m.title)}">${icon("search")}Where to read</a>
        <a class="btn btn-ghost" href="${esc(m.source)}" target="_blank" rel="noopener">View on MangaDex ↗</a>
      </div>
    </div>
    <div style="min-width:0">
      <p class="eyebrow">MangaDex · ${esc([m.lang?.toUpperCase(), m.status, m.year].filter(Boolean).join(" · "))}</p>
      <h1>${esc(m.title)}</h1>
      ${staff ? `<p class="muted" style="font-size:14px">${esc(staff)}</p>` : ""}
      ${m.tags?.length ? `<div class="tagrow" style="margin:10px 0">${m.tags.slice(0, 10).map((t) => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
      ${m.description ? `<p class="prose" style="margin:14px 0 24px">${esc(m.description.slice(0, 700))}${m.description.length > 700 ? "…" : ""}</p>` : ""}
      ${m.officialLinks?.length ? `<div class="section" style="margin-bottom:22px"><h3 class="h3" style="margin-bottom:8px">Official &amp; publisher links</h3><div class="linkgrid">${m.officialLinks.map((l) => `<a class="btn btn-sm" href="${esc(l.url)}" target="_blank" rel="noopener">${icon("globe")}${esc(l.site)} ↗</a>`).join("")}</div></div>` : ""}
      <div class="section-head" style="margin-bottom:10px">
        <h3 class="h3" style="margin:0">Chapters (${chs.length})</h3>
        <select class="field" id="md-lang" style="width:auto" aria-label="Chapter language">
          ${[["en", "English"], ["es", "Español"], ["fr", "Français"], ["pt-br", "Português (BR)"], ["ja", "日本語"], ["ko", "한국어"], ["all", "All languages"]].map(([k, l]) =>
            `<option value="${k}" ${lang === k ? "selected" : ""}>${l}</option>`).join("")}
        </select>
      </div>
      <div class="list" id="md-chs">${chs.map((c, idx) => {
        const label = [c.volume ? `Vol. ${c.volume}` : "", c.chapter ? `Ch. ${c.chapter}` : "Oneshot", c.title].filter(Boolean).join(" · ");
        const p = prog["md-" + c.id];
        const pct = progressPct(p);
        const badge = p ? (pct >= 100 ? `<span class="pill completed">✓ Read</span>` : `<span class="pill">p. ${p.pos + 1}/${p.total}</span>`) : "";
        return c.externalUrl
          ? `<a class="row" href="${esc(c.externalUrl)}" target="_blank" rel="noopener" style="grid-template-columns:1fr auto;text-decoration:none"><div class="row-main"><strong>${esc(label)}</strong><span class="sub">${esc(c.group || "Official publisher")}</span></div><span class="btn btn-sm">Official ↗</span></a>`
          : `<button type="button" class="row" data-mdch="${idx}" style="grid-template-columns:1fr auto"><div class="row-main"><strong>${esc(label)}</strong><span class="sub">${esc([c.lang ? c.lang.toUpperCase() : "", c.pages ? c.pages + " pages" : "", c.group].filter(Boolean).join(" · "))}</span></div><div style="display:flex;gap:6px;align-items:center">${badge}<span class="btn btn-sm btn-accent">${p && pct < 100 ? "Resume" : "Read"}</span></div></button>`;
      }).join("") || `<p class="muted">No chapters listed in this language.</p>`}</div>
    </div>
  </div>`;

  const openCh = async (idx) => {
    const c = chs[idx]; if (!c || c.externalUrl) return;
    toast("Loading chapter pages…");
    try {
      const d = await api("mangadex/chapter/" + encodeURIComponent(c.id));
      recordStream({ id: "md-" + m.id, title: m.title, cover: m.cover, href: "#manga/md/" + encodeURIComponent(m.id), origin: "MangaDex", sub: c.chapter ? `Ch. ${c.chapter}` : "Oneshot" });
      const { openManga } = await import("../readers/manga.js");
      const nextIdx = chs.findIndex((x, k) => k > idx && !x.externalUrl);
      let prevIdx = -1;
      for (let k = idx - 1; k >= 0; k--) if (!chs[k].externalUrl) { prevIdx = k; break; }
      openManga({
        id: "md-" + c.id,
        type: "manga",
        title: `${m.title}${c.chapter ? ` · Ch. ${c.chapter}` : ""}`,
        series: m.title,
        pages: d.pages.length,
        dir: m.lang === "ko" || m.lang === "zh" ? "scroll" : "rtl",
        origin: "MangaDex",
        source: { kind: "urls", urls: d.pages },
        credit: {
          creator: m.staff.map((s) => s.name).join(", "),
          license: "© Respective creators & publishers · MangaDex",
          url: `https://mangadex.org/chapter/${c.id}`,
          note: [c.lang ? `Language: ${c.lang.toUpperCase()}` : "", c.group ? `Group: ${c.group}` : ""].filter(Boolean).join(" · "),
        },
      }, {
        onNext: nextIdx >= 0 ? () => openCh(nextIdx) : null,
        onPrev: prevIdx >= 0 ? () => openCh(prevIdx) : null,
        nextLabel: nextIdx >= 0 ? `Ch. ${chs[nextIdx].chapter || nextIdx + 1}` : "",
      });
    } catch (err) { toast(err.message); }
  };
  $("#md-lang", view).onchange = (e) => { ls.set("mdLang", e.target.value); renderMangadexDetail(view, id, e.target.value); };
  $("#md-first", view)?.addEventListener("click", () => {
    if (firstIdx >= 0) openCh(firstIdx);
  });
  $("#md-chs", view).onclick = (e) => {
    const b = e.target.closest("[data-mdch]");
    if (b) openCh(+b.dataset.mdch);
  };
}

// ---------- 2. Browse & Filter ----------
async function renderBrowse(view, init = {}) {
  setCrumbs([["Manga", "manga"], ["Browse", ""]]);
  const f = {
    q: init.q || "",
    sort: init.q ? "match" : ls.get("mgSort", "trending"),
    genre: init.genre || "",
    tag: init.tag || "",
    country: "",
    status: "",
    format: "",
    decade: "",
    page: 1,
  };
  view.innerHTML = headHtml("browse", `<form class="search" id="mg-bform" role="search">${icon("search")}<input class="field" id="mg-bq" type="search" placeholder="Search title or keyword" value="${esc(f.q)}" aria-label="Search manga"><button class="btn btn-accent">Search</button></form>`) + `
    <div class="toolbar">
      <div class="seg" role="group" aria-label="Sort">${[["trending", "Trending"], ["popular", "Popular"], ["score", "Top rated"], ["favourites", "Most favourited"], ["new", "Newest"]].map(([k, l]) => `<button type="button" data-sort="${k}" aria-pressed="${f.sort === k}">${l}</button>`).join("")}</div>
      <select class="field" id="mg-country" style="width:auto" aria-label="Origin"><option value="">All origins</option><option value="JP">Manga (Japan)</option><option value="KR">Manhwa (Korea)</option><option value="CN">Manhua (China)</option><option value="TW">Manhua (Taiwan)</option></select>
      <select class="field" id="mg-format" style="width:auto" aria-label="Format"><option value="">All formats</option><option value="MANGA">Manga</option><option value="ONE_SHOT">One-shot</option><option value="NOVEL">Light novel</option></select>
      <select class="field" id="mg-status" style="width:auto" aria-label="Status"><option value="">Any status</option>${Object.entries(STATUS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
      <select class="field" id="mg-decade" style="width:auto" aria-label="Era">${DECADES.map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
      <span class="spacer"></span>
      <button class="btn btn-ghost" type="button" id="mg-reset" hidden>Clear filters</button>
      <button class="btn" type="button" id="mg-surprise">${icon("star")}Surprise me</button>
    </div>
    <div class="chips chips-scroll" id="mg-genres" style="margin-bottom:8px">
      <button class="chip" type="button" data-g="" aria-pressed="${!f.genre}">All genres</button>
      ${GENRES.map((g) => `<button class="chip" type="button" data-g="${esc(g)}" aria-pressed="${f.genre === g}">${esc(g)}</button>`).join("")}
    </div>
    <div class="chips chips-scroll" id="mg-themes" style="margin-bottom:20px">
      <button class="chip" type="button" data-tag="" aria-pressed="${!f.tag}">All themes</button>
      ${THEMES.map((t) => `<button class="chip" type="button" data-tag="${esc(t)}" aria-pressed="${f.tag === t}">${esc(t)}</button>`).join("")}
      ${f.tag && !THEMES.includes(f.tag) ? `<button class="chip" type="button" data-tag="${esc(f.tag)}" aria-pressed="true">${esc(f.tag)}</button>` : ""}
    </div>
    <p class="status" id="mg-status-line" role="status"></p>
    <div id="mg-out">${skeletonGrid(18)}</div>
    <div class="more"><button class="btn" type="button" id="mg-more" hidden>Load more</button></div>`;

  wireTabs(view);
  const out = $("#mg-out", view), status = $("#mg-status-line", view);
  let seq = 0;
  const run = async (more = false) => {
    const my = ++seq;
    $("#mg-reset", view).hidden = !(f.q || f.genre || f.tag || f.country || f.status || f.format || f.decade);
    if (!more) { f.page = 1; out.innerHTML = skeletonGrid(18); }
    status.className = "status";
    status.textContent = f.q ? `Searching for “${f.q}”…` : f.tag ? `Loading ${f.tag} series…` : "Loading…";
    $("#mg-more", view).hidden = true;
    try {
      const p = new URLSearchParams({ page: f.page, sort: f.sort });
      for (const k of ["q", "genre", "tag", "country", "status", "format", "decade"]) if (f[k]) p.set(k, f[k]);
      const [d, wish] = await Promise.all([api("manga?" + p), wishIds()]);
      if (my !== seq) return;
      const owned = ownedIds();
      const html = d.results.map((m) => mangaCard(m, owned, wish)).join("");
      if (more) $(".grid", out).insertAdjacentHTML("beforeend", html); else out.innerHTML = `<div class="grid">${html}</div>`;
      status.textContent = d.results.length || more ? (f.q ? `Results for “${f.q}”` : "") : "Nothing found. Try fewer filters.";
      $("#mg-more", view).hidden = !d.hasNext;
    } catch (e) { if (my === seq) { status.className = "status err"; status.textContent = e.message; out.innerHTML = ""; } }
  };

  $("#mg-bform", view).onsubmit = (e) => {
    e.preventDefault();
    f.q = $("#mg-bq", view).value.trim();
    f.sort = f.q ? "match" : "trending";
    $$("[data-sort]", view).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.sort === f.sort)));
    run();
  };
  $$("[data-sort]", view).forEach((b) => (b.onclick = () => {
    f.sort = b.dataset.sort; ls.set("mgSort", f.sort);
    $$("[data-sort]", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    run();
  }));
  $("#mg-country", view).onchange = (e) => { f.country = e.target.value; run(); };
  $("#mg-format", view).onchange = (e) => { f.format = e.target.value; run(); };
  $("#mg-status", view).onchange = (e) => { f.status = e.target.value; run(); };
  $("#mg-decade", view).onchange = (e) => { f.decade = e.target.value; run(); };
  $("#mg-genres", view).onclick = (e) => {
    const c = e.target.closest("[data-g]"); if (!c) return;
    f.genre = c.dataset.g;
    $$("#mg-genres .chip", view).forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
    run();
  };
  $("#mg-themes", view).onclick = (e) => {
    const c = e.target.closest("[data-tag]"); if (!c) return;
    f.tag = c.dataset.tag;
    $$("#mg-themes .chip", view).forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
    run();
  };
  $("#mg-more", view).onclick = () => { f.page++; run(true); };
  $("#mg-reset", view).onclick = () => {
    f.q = ""; f.genre = ""; f.tag = ""; f.country = ""; f.status = ""; f.format = ""; f.decade = ""; f.sort = "trending";
    $("#mg-bq", view).value = ""; $("#mg-country", view).value = ""; $("#mg-format", view).value = ""; $("#mg-status", view).value = ""; $("#mg-decade", view).value = "";
    $$("#mg-genres .chip", view).forEach((x) => x.setAttribute("aria-pressed", String(!x.dataset.g)));
    $$("#mg-themes .chip", view).forEach((x) => x.setAttribute("aria-pressed", String(!x.dataset.tag)));
    $$("[data-sort]", view).forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.sort === "trending")));
    run();
  };
  $("#mg-surprise", view).onclick = async () => {
    try {
      const p = new URLSearchParams({ page: 1 + Math.floor(Math.random() * 5), sort: f.sort === "match" ? "score" : f.sort });
      for (const k of ["genre", "tag", "country", "status", "format", "decade"]) if (f[k]) p.set(k, f[k]);
      const d = await api("manga?" + p);
      const list = d.results?.length ? d.results : (await api("manga?sort=score")).results;
      const pick = list[Math.floor(Math.random() * list.length)];
      if (pick) location.hash = "manga/" + pick.id;
    } catch (e) { toast(e.message); }
  };
  run();
}

// ---------- 3. Charts & Rankings ----------
const CHART_BOARDS = [
  ["topRated", "Top rated of all time", { sort: "score" }],
  ["popular", "Most popular", { sort: "popular" }],
  ["favourites", "Most favourited", { sort: "favourites" }],
  ["completed", "Top completed series", { sort: "score", status: "FINISHED" }],
  ["manhwa", "Top manhwa (Korea)", { sort: "score", country: "KR" }],
  ["oneshots", "Top one-shots", { sort: "score", format: "ONE_SHOT" }],
];

async function renderCharts(view, boardKey = "topRated") {
  setCrumbs([["Manga", "manga"], ["Charts", ""]]);
  const board = CHART_BOARDS.find((b) => b[0] === boardKey) || CHART_BOARDS[0];
  let page = 1;
  view.innerHTML = headHtml("charts") + `
    <div class="chips" id="ch-boards" style="margin-bottom:20px">${CHART_BOARDS.map(([k, l]) => `<button class="chip" type="button" data-board="${k}" aria-pressed="${k === board[0]}">${esc(l)}</button>`).join("")}</div>
    <p class="status" id="ch-status"></p>
    <div id="ch-list" class="list"></div>
    <div class="more"><button class="btn" type="button" id="ch-more" hidden>Load next 24</button></div>`;
  wireTabs(view);

  const list = $("#ch-list", view), status = $("#ch-status", view), moreBtn = $("#ch-more", view);
  const owned = ownedIds(), wish = await wishIds();

  const load = async (append = false) => {
    status.className = "status";
    status.textContent = "Loading rankings…";
    moreBtn.hidden = true;
    try {
      const p = new URLSearchParams({ page, perPage: 24, ...board[2] });
      const d = await api("manga?" + p);
      const offset = (page - 1) * 24;
      const html = d.results.map((m, idx) => {
        const rank = offset + idx + 1;
        const medal = rank === 1 ? "background:#f5c542;color:#221" : rank === 2 ? "background:#cbd5e1;color:#111" : rank === 3 ? "background:#d98b4e;color:#fff" : "background:var(--surface-2,rgba(127,127,140,.14))";
        return `<a class="row" href="#manga/${m.id}" style="grid-template-columns:42px 52px minmax(0,1fr) auto;text-decoration:none">
          <span style="display:grid;place-items:center;width:36px;height:36px;border-radius:10px;font:700 14px var(--f-mono);${medal}">#${rank}</span>
          ${coverHtml(m.cover, m.title, { color: m.color, own: owned.has(m.id) })}
          <div class="row-main">
            <strong>${esc(m.title)}</strong>
            <span class="sub">${esc([ORIGIN[m.country] || m.format, m.year, STATUS[m.status], m.volumes ? m.volumes + " vols" : "", m.chapters ? m.chapters + " ch" : ""].filter(Boolean).join(" · "))}</span>
            <span class="sub">${(m.genres || []).slice(0, 4).map(esc).join(" · ")}</span>
          </div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end">
            ${m.score ? `<span class="pill completed">${m.score}%</span>` : ""}
            ${owned.has(m.id) ? `<span class="pill">On shelf</span>` : wish.has(m.id) ? `<span class="pill">★ Wishlist</span>` : ""}
          </div>
        </a>`;
      }).join("");
      if (append) list.insertAdjacentHTML("beforeend", html); else list.innerHTML = html;
      status.textContent = `${board[1]} · showing top ${offset + d.results.length}`;
      moreBtn.hidden = !d.hasNext;
    } catch (e) { status.className = "status err"; status.textContent = e.message; }
  };

  $("#ch-boards", view).onclick = (e) => {
    const b = e.target.closest("[data-board]"); if (!b) return;
    location.hash = "manga/charts/" + b.dataset.board;
  };
  moreBtn.onclick = () => { page++; load(true); };
  load();
}

// ---------- 3a. Creators / Mangaka & Characters ----------
async function renderCreators(view, q0 = "") {
  setCrumbs([["Manga", "manga"], ["Creators", ""]]);
  let q = q0, page = 1, kind = "staff";
  view.innerHTML = headHtml("creators", `<form class="search" id="cr-form" role="search">${icon("search")}<input class="field" id="cr-q" type="search" placeholder="Search mangaka, authors, characters…" value="${esc(q)}" aria-label="Search creators or characters"><button class="btn btn-accent">Search</button></form>`) + `
    <div class="toolbar"><div class="seg" id="cr-mode" role="group" aria-label="Search mode"><button type="button" data-cmode="staff" aria-pressed="true">Creators &amp; Mangaka</button><button type="button" data-cmode="character" aria-pressed="false">Characters</button></div><span class="spacer"></span><button class="btn" type="button" id="cr-rand">${icon("star")}Surprise me</button></div>
    <p class="status" id="cr-status"></p>
    <div id="cr-out">${skeletonGrid(18)}</div>
    <div class="more"><button class="btn" type="button" id="cr-more" hidden>Load more</button></div>`;
  wireTabs(view);
  const out = $("#cr-out", view), status = $("#cr-status", view), moreBtn = $("#cr-more", view);
  const load = async (append = false) => {
    if (!append) { page = 1; out.innerHTML = skeletonGrid(18); }
    status.className = "status";
    status.textContent = q ? `Searching for “${q}”…` : kind === "staff" ? "Loading popular creators…" : "Loading popular characters…";
    moreBtn.hidden = true;
    try {
      const p = new URLSearchParams({ page });
      if (q) p.set("q", q);
      const d = await api((kind === "staff" ? "manga-staff?" : "manga-character?") + p);
      const html = d.results.map((s) => kind === "staff"
        ? `<a class="card" href="#manga/creator/${s.id}">${coverHtml(s.image, s.name)}<span class="card-t">${esc(s.name)}</span><span class="card-m">${esc([s.native, (s.occupations || []).slice(0, 2).join(", ")].filter(Boolean).join(" · "))}</span></a>`
        : `<a class="card" href="#manga/character/${s.id}">${coverHtml(s.image, s.name)}<span class="card-t">${esc(s.name)}</span><span class="card-m">${esc([s.native, s.favourites ? `♥ ${s.favourites.toLocaleString()}` : ""].filter(Boolean).join(" · "))}</span></a>`).join("");
      if (append) $(".grid", out).insertAdjacentHTML("beforeend", html); else out.innerHTML = `<div class="grid">${html}</div>`;
      status.textContent = d.results.length ? (q ? `Matches for “${q}”` : kind === "staff" ? "Most favourited creators" : "Most favourited characters") : "Nothing found.";
      moreBtn.hidden = !d.hasNext;
    } catch (e) { status.className = "status err"; status.textContent = e.message; out.innerHTML = ""; }
  };
  $("#cr-mode", view).onclick = (e) => {
    const b = e.target.closest("[data-cmode]"); if (!b) return;
    kind = b.dataset.cmode;
    $$("[data-cmode]", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    load();
  };
  $("#cr-form", view).onsubmit = (e) => { e.preventDefault(); q = $("#cr-q", view).value.trim(); load(); };
  $("#cr-rand", view).onclick = async () => {
    try {
      const d = await api(`${kind === "staff" ? "manga-staff" : "manga-character"}?page=${1 + Math.floor(Math.random() * 5)}`);
      const pick = (d.results || [])[Math.floor(Math.random() * (d.results?.length || 1))];
      if (pick) location.hash = `manga/${kind === "staff" ? "creator" : "character"}/${pick.id}`;
    } catch (e) { toast(e.message); }
  };
  moreBtn.onclick = () => { page++; load(true); };
  load();
}

async function renderCreatorDetail(view, id) {
  setCrumbs([["Manga", "manga"], ["Creators", "manga/creators"], ["…", ""]]);
  view.innerHTML = `<div class="detail"><div class="detail-side"><div class="cover skeleton"></div></div><div><div class="skeleton" style="height:40px;width:60%"></div><div class="skeleton" style="height:200px;margin-top:20px"></div></div></div>`;
  let s;
  try { s = await api("manga-staff/" + encodeURIComponent(id)); }
  catch (e) { view.innerHTML = emptyState("Couldn't load creator.", e.message, `<a class="btn" href="#manga/creators">Back to Creators</a>`); return; }

  setCrumbs([["Manga", "manga"], ["Creators", "manga/creators"], [s.name, ""]]);
  const owned = ownedIds(), wish = await wishIds();
  const years = s.yearsActive?.length ? (s.yearsActive[1] ? `${s.yearsActive[0]}–${s.yearsActive[1]}` : `${s.yearsActive[0]}–present`) : "";
  view.innerHTML = `<div class="detail">
    <div class="detail-side">
      ${coverHtml(s.image, s.name)}
      <div style="display:grid;gap:8px">
        <a class="btn" href="#manga/creators">${icon("back")}All creators</a>
        ${s.source ? `<a class="btn btn-ghost" href="${esc(s.source)}" target="_blank" rel="noopener">View on AniList ↗</a>` : ""}
      </div>
    </div>
    <div style="min-width:0">
      <p class="eyebrow">${esc((s.occupations || ["Creator"]).join(" · "))}</p>
      <h1>${esc(s.name)}</h1>
      ${s.native ? `<p class="alt">${esc(s.native)}</p>` : ""}
      <dl class="facts">
        ${years ? `<div><dt>Active</dt><dd>${esc(years)}</dd></div>` : ""}
        ${s.homeTown ? `<div><dt>From</dt><dd>${esc(s.homeTown)}</dd></div>` : ""}
        <div><dt>Manga works</dt><dd>${s.works?.length || 0}</dd></div>
      </dl>
      ${s.description ? `<div class="section" style="margin-top:18px"><h3 class="h3" style="margin-bottom:8px">Biography</h3><p class="prose">${esc(s.description)}</p></div>` : ""}
      <div class="section" style="margin-top:26px">
        <h3 class="h3" style="margin-bottom:12px">Bibliography</h3>
        <div class="grid">${(s.works || []).map((w) => `<a class="card" href="#manga/${w.id}">
          ${coverHtml(w.cover, w.title, { color: w.color, badge: ORIGIN[w.country] || w.format || "", own: owned.has(w.id) })}
          <span class="card-t">${esc(w.title)}</span>
          <span class="card-m">${esc([w.staffRole, w.year, w.score ? w.score + "%" : "", wish.has(w.id) ? "★" : ""].filter(Boolean).join(" · "))}</span>
        </a>`).join("") || `<p class="muted">No manga works listed.</p>`}</div>
      </div>
    </div>
  </div>`;
}

async function renderCharacterDetail(view, id) {
  setCrumbs([["Manga", "manga"], ["Character", ""]]);
  view.innerHTML = `<div class="detail"><div class="detail-side"><div class="cover skeleton"></div></div><div><div class="skeleton" style="height:40px;width:60%"></div><div class="skeleton" style="height:200px;margin-top:20px"></div></div></div>`;
  let c;
  try { c = await api("manga-character/" + encodeURIComponent(id)); }
  catch (e) { view.innerHTML = emptyState("Couldn't load character.", e.message, `<a class="btn" href="#manga">Back to Manga</a>`); return; }

  setCrumbs([["Manga", "manga"], [c.name, ""]]);
  const owned = ownedIds(), wish = await wishIds();
  view.innerHTML = `<div class="detail">
    <div class="detail-side">
      ${coverHtml(c.image, c.name)}
      <div style="display:grid;gap:8px">
        <a class="btn" href="#manga/creators">${icon("back")}Creators &amp; Characters</a>
        <a class="btn" href="#manga">${icon("spark")}Manga Hub</a>
        ${c.source ? `<a class="btn btn-ghost" href="${esc(c.source)}" target="_blank" rel="noopener">View on AniList ↗</a>` : ""}
      </div>
    </div>
    <div style="min-width:0">
      <p class="eyebrow">Character</p>
      <h1>${esc(c.name)}</h1>
      ${c.native || c.alt?.length ? `<p class="alt">${esc([c.native, ...(c.alt || []).slice(0, 3)].filter(Boolean).join(" · "))}</p>` : ""}
      ${c.favourites ? `<dl class="facts"><div><dt>Favourites</dt><dd>${c.favourites.toLocaleString()}</dd></div></dl>` : ""}
      ${c.description ? `<div class="section" style="margin-top:18px"><h3 class="h3" style="margin-bottom:8px">About</h3><p class="prose">${esc(c.description)}</p></div>` : ""}
      <div class="section" style="margin-top:26px">
        <h3 class="h3" style="margin-bottom:12px">Manga appearances</h3>
        <div class="grid">${(c.appearances || []).map((a) => `<a class="card" href="#manga/${a.id}">
          ${coverHtml(a.cover, a.title, { color: a.color, badge: a.role === "MAIN" ? "Main" : "", own: owned.has(a.id) })}
          <span class="card-t">${esc(a.title)}</span>
          <span class="card-m">${esc([a.role?.toLowerCase(), a.year, a.score ? a.score + "%" : "", wish.has(a.id) ? "★" : ""].filter(Boolean).join(" · "))}</span>
        </a>`).join("") || `<p class="muted">No manga appearances listed.</p>`}</div>
      </div>
    </div>
  </div>`;
}

// ---------- 3b. New & Upcoming Releases ----------
async function renderReleases(view) {
  setCrumbs([["Manga", "manga"], ["New & Upcoming", ""]]);
  const owned = ownedIds(), wish = await wishIds();
  view.innerHTML = headHtml("releases") + `
    <div id="rel-rails">
      ${["Hot ongoing serializations", "Newly started (2020s)", "Upcoming releases"].map((t) =>
        `<section class="section"><div class="section-head"><h2 class="h2">${t}</h2></div><div class="rail">${skeletonGrid(7).replace(/^<div class="grid">|<\/div>$/g, "")}</div></section>`).join("")}
    </div>`;
  wireTabs(view);
  try {
    const [ongoing, newest, upcoming] = await Promise.all([
      api("manga?status=RELEASING&sort=trending&perPage=16"),
      api("manga?decade=2020&sort=new&perPage=16"),
      api("manga?status=NOT_YET_RELEASED&sort=popular&perPage=16"),
    ]);
    const secs = [
      ["Hot ongoing serializations", "Currently publishing series trending right now.", ongoing.results],
      ["Newly started (2020s)", "Recent debuts and new serializations.", newest.results],
      ["Upcoming releases", "Announced manga and light novels coming soon.", upcoming.results],
    ];
    $("#rel-rails", view).innerHTML = secs.map(([t, sub, list]) => `
      <section class="section">
        <div class="section-head"><div><h2 class="h2">${esc(t)}</h2><p class="muted" style="margin:4px 0 0;font-size:13.5px">${esc(sub)}</p></div></div>
        <div class="rail">${(list || []).map((m) => mangaCard(m, owned, wish)).join("") || `<p class="muted">Nothing here right now.</p>`}</div>
      </section>`).join("");
  } catch (e) {
    $("#rel-rails", view).innerHTML = `<p class="status err">${esc(e.message)}</p>`;
  }
}

// ---------- 3c. Lists & Curated Reading Guides ----------
const GUIDES = [
  { title: "Gateway manga", blurb: "Accessible, universally loved series to start with.", q: "sort=popular&perPage=12", href: "#manga/charts/popular" },
  { title: "Cozy slice of life & iyashikei", blurb: "Gentle, restorative stories with low stakes and warm art.", q: "tag=Iyashikei&sort=score&perPage=12", href: "#manga/tag/Iyashikei" },
  { title: "Mind-bending psychological thrillers", blurb: "Cats-and-mouse games, unreliable memories and suspense.", q: "genre=Psychological&sort=score&perPage=12", href: "#manga/genre/Psychological" },
  { title: "Epic fantasy worlds", blurb: "Deep worldbuilding, magic systems and long journeys.", q: "genre=Fantasy&sort=score&perPage=12", href: "#manga/genre/Fantasy" },
  { title: "Historical & samurai", blurb: "Period dramas, swordplay and meticulous historical research.", q: "tag=Historical&sort=score&perPage=12", href: "#manga/tag/Historical" },
  { title: "Sci-fi & cyberpunk", blurb: "Near-future cities, AI and spacefaring epics.", q: "tag=Cyberpunk&sort=score&perPage=12", href: "#manga/tag/Cyberpunk" },
  { title: "Sports & teamwork", blurb: "High-stakes matches, training arcs and rivalries.", q: "genre=Sports&sort=score&perPage=12", href: "#manga/genre/Sports" },
  { title: "90s golden classics", blurb: "Iconic 1990s serializations that shaped modern manga.", q: "decade=1990&sort=score&perPage=12", href: "#manga/charts/topRated" },
  { title: "Short & complete one-shots", blurb: "Self-contained stories you can finish in one sitting.", q: "format=ONE_SHOT&sort=score&perPage=12", href: "#manga/charts/oneshots" },
];

async function renderLists(view) {
  setCrumbs([["Manga", "manga"], ["Lists & Guides", ""]]);
  const [lists, owned, wish] = await Promise.all([kvGet("mangaLists", []), Promise.resolve(ownedIds()), wishIds()]);
  view.innerHTML = headHtml("lists", `<button class="btn btn-accent" type="button" id="ml-new">${icon("plus")}New custom list</button>`) + `
    <section class="section">
      <div class="section-head"><div><h2 class="h2">Your custom manga lists</h2><p class="muted" style="margin:4px 0 0;font-size:13.5px">Organize series into personal lists from any series page.</p></div></div>
      ${lists.length ? `<div id="ml-custom" style="display:grid;gap:16px">${lists.map((l, idx) => `
        <div class="panel">
          <div class="section-head" style="margin-bottom:10px">
            <div><h3 class="h3" style="margin:0">${esc(l.name)}</h3><span class="muted" style="font-size:12.5px">${plural(l.items.length, "series")}</span></div>
            <div style="display:flex;gap:6px"><button class="btn btn-sm btn-ghost" type="button" data-ren-list="${idx}">${icon("edit")}Rename</button><button class="btn btn-sm btn-ghost" type="button" data-del-list="${idx}" style="color:var(--bad)">${icon("trash")}Delete</button></div>
          </div>
          ${l.items.length ? `<div class="rail">${l.items.map((m) => `<div style="position:relative">${mangaCard(m, owned, wish)}<button type="button" class="btn btn-sm" data-rm-item="${idx}:${m.id}" aria-label="Remove from list" style="position:absolute;top:6px;right:6px;z-index:3;padding:2px 6px">×</button></div>`).join("")}</div>` : `<p class="muted" style="margin:0">Empty list. Open any series and click “Add to list”.</p>`}
        </div>`).join("")}</div>` : `<div class="panel panel-accent"><p class="muted" style="margin:0 0 12px">You haven't created any custom manga lists yet. Make one for your weekend reads, gift ideas or all-time favourites.</p><button class="btn btn-accent" type="button" id="ml-new2">${icon("plus")}Create your first list</button></div>`}
    </section>

    <section class="section" style="margin-top:32px">
      <div class="section-head"><div><h2 class="h2">Curated reading guides</h2><p class="muted" style="margin:4px 0 0;font-size:13.5px">Themed pathways drawn live from AniList.</p></div></div>
      ${GUIDES.map((g, i) => `<div class="section" style="margin-top:22px" data-guide="${i}">
        <div class="section-head"><div><h3 class="h3" style="margin:0">${esc(g.title)}</h3><p class="muted" style="margin:2px 0 0;font-size:13px">${esc(g.blurb)}</p></div><a class="link-btn" href="${g.href}">Browse more ${icon("next")}</a></div>
        <div class="rail gd-row">${skeletonGrid(6).replace(/^<div class="grid">|<\/div>$/g, "")}</div>
      </div>`).join("")}
    </section>`;

  wireTabs(view);
  const createList = () => {
    const m = modal({
      title: "New custom manga list",
      body: `<input class="field" id="nl-name" placeholder="e.g. Weekend Reads, Cozy Favorites…" style="width:100%" autofocus>`,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" type="button" id="nl-ok">Create</button>`,
    });
    const ok = async () => {
      const name = $("#nl-name", m.root).value.trim();
      if (!name) return;
      lists.unshift({ id: "ml-" + Date.now(), name, items: [] });
      await kvSet("mangaLists", lists);
      m.close();
      toast(`Created “${name}”.`);
      renderLists(view);
    };
    $("#nl-ok", m.root).onclick = ok;
    $("#nl-name", m.root).addEventListener("keydown", (e) => { if (e.key === "Enter") ok(); });
  };
  $("#ml-new", view).onclick = createList;
  $("#ml-new2", view)?.addEventListener("click", createList);

  view.addEventListener("click", async (e) => {
    const dl = e.target.closest("[data-del-list]");
    if (dl) { lists.splice(+dl.dataset.delList, 1); await kvSet("mangaLists", lists); renderLists(view); return; }
    const rl = e.target.closest("[data-ren-list]");
    if (rl) {
      const l = lists[+rl.dataset.renList];
      const next = prompt("Rename list:", l.name)?.trim();
      if (next && next !== l.name) { l.name = next; await kvSet("mangaLists", lists); renderLists(view); }
      return;
    }
    const rm = e.target.closest("[data-rm-item]");
    if (rm) {
      e.preventDefault();
      const [li, mid] = rm.dataset.rmItem.split(":");
      lists[+li].items = lists[+li].items.filter((x) => x.id !== +mid);
      await kvSet("mangaLists", lists);
      renderLists(view);
    }
  });

  const io = new IntersectionObserver((es) => es.forEach(async (e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const g = GUIDES[+e.target.dataset.guide], row = $(".gd-row", e.target);
    try {
      const d = await api("manga?" + g.q);
      row.innerHTML = d.results.map((m) => mangaCard(m, owned, wish)).join("") || `<p class="muted">Nothing found.</p>`;
    } catch { row.innerHTML = `<p class="status err">Couldn't load this guide right now.</p>`; }
  }), { rootMargin: "300px" });
  $$("[data-guide]", view).forEach((s) => io.observe(s));
}

// ---------- 4. Reading Tracker & Bingo ----------
const MANGA_BINGO = [
  ["kitsu", "Read a Kitsu Delivers chapter", (ctx) => ctx.kitsuRead > 0],
  ["classic", "Explore a pre-1931 classic manga", (ctx) => ctx.classicCount > 0],
  ["oneshot", "Finish a volume or one-shot", (ctx) => ctx.finishedManga > 0],
  ["series3", "Collect 3+ volumes of one series", (ctx) => ctx.maxSeries >= 3],
  ["manhwa", "Track or own a Korean manhwa", (ctx) => ctx.hasManhwa],
  ["wish3", "Save 3 series to your wishlist", (ctx) => ctx.wishCount >= 3],
  ["note", "Leave a page note in the reader", (ctx) => ctx.noteCount > 0],
  ["clip", "Clip a panel or bookmark a page", (ctx) => ctx.bmCount > 0],
  ["import", "Import a CBZ, PDF or folder", (ctx) => ctx.ownedManga > 0],
  ["linked", "Link a volume to AniList", (ctx) => ctx.linkedCount > 0],
  ["sync", "Import your AniList or MAL list", (ctx) => ctx.trackedCount > 0],
  ["pages100", "Read 100+ manga pages", (ctx) => ctx.totalPages >= 100],
];

async function renderTracker(view) {
  setCrumbs([["Manga", "manga"], ["Tracker & Bingo", ""]]);
  const [prog, tracking, wish, pageNotes, bms, manualBingo, scrapbook, localProg] = await Promise.all([
    allProgress(),
    kvGet("tracking", null),
    kvGet("wishlist", []),
    kvGet("pageNotes", {}),
    kvGet("bookmarks", {}),
    kvGet("mangaBingoManual", {}),
    kvGet("panelScrapbook", []),
    kvGet("mangaProgress", {}),
  ]);

  const mangaItems = lib.items.filter((i) => i.type === "manga");
  const groups = seriesGroups(mangaItems);
  const localEntries = Object.values(localProg || {}).map((p) => ({
    status: p.status || "CURRENT",
    progress: p.chapters || 0,
    score: p.score || 0,
    media: { id: p.id, title: p.title, cover: p.cover, color: p.color, chapters: p.totalChapters, country: p.country },
    local: true,
  }));
  const trackedEntries = [...localEntries, ...(tracking?.entries || []).filter((e) => !localProg?.[e.media?.id])];
  const totalPagesRead = mangaItems.reduce((s, i) => s + (prog[i.id]?.pos != null ? prog[i.id].pos + 1 : 0), 0);
  const finishedManga = mangaItems.filter((i) => i.status === "completed" || progressPct(prog[i.id]) >= 100).length;

  const ctx = {
    kitsuRead: mangaItems.filter((i) => i.id?.startsWith("orig-kitsu") && prog[i.id]?.pos > 0).length,
    classicCount: lib.items.filter((i) => i.origin === "Internet Archive" || i.id?.startsWith("ia-")).length,
    finishedManga,
    maxSeries: Math.max(0, ...groups.map((g) => g.items.length)),
    hasManhwa: trackedEntries.some((e) => e.media?.country === "KR") || wish.some((w) => w.country === "KR"),
    wishCount: wish.length,
    noteCount: Object.values(pageNotes || {}).reduce((s, o) => s + Object.keys(o || {}).length, 0),
    bmCount: Object.values(bms || {}).reduce((s, a) => s + (a?.length || 0), 0) + scrapbook.length,
    ownedManga: mangaItems.length,
    linkedCount: mangaItems.filter((i) => i.link?.anilistId).length,
    trackedCount: trackedEntries.length,
    totalPages: totalPagesRead,
  };

  let filterStatus = ls.get("mgTrackFilter", "ALL");

  const scored = trackedEntries.filter((e) => e.score > 0);
  const avgScore = scored.length ? (scored.reduce((s, e) => s + e.score, 0) / scored.length).toFixed(1) : "—";
  const completedCount = trackedEntries.filter((e) => e.status === "COMPLETED").length;
  const genreCounts = {};
  const originCounts = {};
  for (const e of trackedEntries) {
    const o = ORIGIN[e.media?.country] || e.media?.format || "Manga";
    originCounts[o] = (originCounts[o] || 0) + 1;
    for (const g of e.media?.genres || []) genreCounts[g] = (genreCounts[g] || 0) + 1;
  }
  const topGenres = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const topOrigins = Object.entries(originCounts).sort((a, b) => b[1] - a[1]);

  view.innerHTML = headHtml("tracker", `<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" type="button" id="mg-card-btn">${icon("download")}Share Manga Card</button><button class="btn" type="button" id="mg-export-btn">${icon("list")}Export Log &amp; Credits</button><a class="btn" href="#library/tracking">${icon("link")}Sync AniList / MAL</a></div>`) + `
    <div class="stats" style="margin-bottom:24px">
      <div class="stat"><b>${mangaItems.length}</b><span>Volumes on shelf</span></div>
      <div class="stat"><b>${groups.length}</b><span>Series</span></div>
      <div class="stat"><b>${totalPagesRead.toLocaleString()}</b><span>Pages read</span></div>
      <div class="stat"><b>${trackedEntries.length}</b><span>Tracked entries</span></div>
      <div class="stat"><b>${avgScore}</b><span>Avg score</span></div>
      <div class="stat"><b>${wish.length}</b><span>On wishlist</span></div>
    </div>

    ${trackedEntries.length ? `<section class="section">
      <div class="panel" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:18px">
        <div>
          <h3 class="h3" style="margin:0 0 8px">Top genres</h3>
          <div style="display:flex;gap:6px;flex-wrap:wrap">${topGenres.map(([g, c]) => `<a class="pill" href="#manga/genre/${encodeURIComponent(g)}" style="text-decoration:none">${esc(g)} (${c})</a>`).join("") || `<span class="muted">No genre data yet</span>`}</div>
        </div>
        <div>
          <h3 class="h3" style="margin:0 0 8px">Origins &amp; completion</h3>
          <div style="display:flex;gap:6px;flex-wrap:wrap">${topOrigins.map(([o, c]) => `<span class="pill">${esc(o)}: ${c}</span>`).join("")}<span class="pill completed">${completedCount} completed</span></div>
        </div>
      </div>
    </section>` : ""}

    <section class="section">
      <div class="section-head"><div><h2 class="h2">Manga Discovery Bingo</h2><p class="muted" style="margin:4px 0 0;font-size:13.5px">Milestones unlock automatically as you read, or tap any square to check it off.</p></div></div>
      <div id="mg-bingo" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px">
        ${MANGA_BINGO.map(([id, label, fn]) => {
          const auto = fn(ctx), done = auto || !!manualBingo[id];
          return `<button type="button" class="panel" data-bingo="${id}" style="text-align:left;cursor:pointer;padding:14px;border-color:${done ? "var(--accent)" : "var(--line)"};background:${done ? "var(--accent-soft)" : "var(--surface)"}">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <span class="pill ${done ? "completed" : ""}">${done ? "✓ Unlocked" : "Goal"}</span>
              ${auto ? `<span class="muted" style="font-size:11px">Auto</span>` : ""}
            </div>
            <strong style="font-size:14px;display:block">${esc(label)}</strong>
          </button>`;
        }).join("")}
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <div><h2 class="h2">Reading status board</h2><p class="muted" style="margin:4px 0 0;font-size:13.5px">${trackedEntries.length ? `Showing ${trackedEntries.length} synced entries from ${esc(tracking.user?.name || "your list")}.` : "Sync your public AniList or MyAnimeList export to track chapters here, or browse your local shelf."}</p></div>
        <a class="link-btn" href="#library/tracking">Manage sync ${icon("next")}</a>
      </div>
      ${trackedEntries.length ? `
        <div class="chips" id="mg-tr-chips" style="margin-bottom:14px">
          ${[["ALL", "All"], ["CURRENT", "Reading"], ["COMPLETED", "Completed"], ["PLANNING", "Planning"], ["PAUSED", "Paused"], ["DROPPED", "Dropped"]].map(([k, l]) =>
            `<button class="chip" type="button" data-ts="${k}" aria-pressed="${filterStatus === k}">${l}</button>`).join("")}
        </div>
        <div class="list" id="mg-tr-list"></div>
      ` : `<div class="panel panel-accent"><p class="muted" style="margin:0 0 12px">No external tracking list synced yet. Bring in your AniList username or MyAnimeList XML export to see all your reading progress alongside your local shelf.</p><a class="btn btn-accent" href="#library/tracking">${icon("link")}Import AniList or MAL list</a></div>`}
    </section>

    <section class="section">
      <div class="section-head"><div><h2 class="h2">Panel Scrapbook</h2><p class="muted" style="margin:4px 0 0;font-size:13.5px">Favourite panels you clipped in the Manga Reader (press <strong>C</strong> while reading).</p></div>
        ${scrapbook.length ? `<input class="field" id="mg-scrap-q" type="search" placeholder="Filter clips…" aria-label="Filter scrapbook" style="width:190px">` : ""}
      </div>
      ${scrapbook.length ? `<div id="mg-scrap" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px">${scrapbook.map((s, i) => `
        <div class="panel" data-sc="${esc([s.title, s.creator, s.license].filter(Boolean).join(" ").toLowerCase())}" style="padding:10px;display:grid;gap:8px">
          <img src="${s.img}" alt="${esc(s.title)} p.${s.page}" style="width:100%;aspect-ratio:4/3;object-fit:contain;background:#111;border-radius:6px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
            <div style="min-width:0"><strong style="font-size:13px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(s.title)}</strong>
              <span class="muted" style="font-size:11.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc([`Page ${s.page}`, s.creator, s.license].filter(Boolean).join(" · "))}</span>
              ${s.sourceUrl ? `<a href="${esc(s.sourceUrl)}" target="_blank" rel="noopener" style="font-size:11px">Source ↗</a>` : ""}</div>
            <div style="display:flex;gap:4px">
              <a class="btn btn-sm" href="${s.img}" download="panel-p${s.page}.webp" aria-label="Download panel">${icon("download")}</a>
              <button class="btn btn-sm btn-ghost" type="button" data-del-scrap="${i}" aria-label="Delete panel">${icon("trash")}</button>
            </div>
          </div>
        </div>`).join("")}</div>` : `<p class="muted">No clipped panels yet. Open any manga in the reader and press <strong>C</strong> to clip a panel and save it here.</p>`}
    </section>`;

  wireTabs(view);
  $("#mg-card-btn", view).onclick = () => {
    const c = document.createElement("canvas");
    c.width = 900; c.height = 480;
    const g = c.getContext("2d");
    const gr = g.createLinearGradient(0, 0, 900, 480);
    gr.addColorStop(0, "#17182b"); gr.addColorStop(1, "#2a1f36");
    g.fillStyle = gr; g.fillRect(0, 0, 900, 480);
    g.fillStyle = "rgba(224,109,59,.18)";
    g.beginPath(); g.arc(800, 90, 180, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#e06d3b"; g.font = "600 15px system-ui"; g.fillText("KITSUNE 狐 · MANGA PROFILE", 48, 56);
    g.fillStyle = "#ffffff"; g.font = "700 34px system-ui"; g.fillText("My Manga Journey", 48, 102);
    const stats = [
      [String(mangaItems.length), "Volumes"],
      [String(groups.length), "Series"],
      [totalPagesRead.toLocaleString(), "Pages read"],
      [String(trackedEntries.length), "Tracked"],
      [String(avgScore), "Avg score"],
    ];
    stats.forEach(([val, lbl], i) => {
      const x = 48 + i * 164;
      g.fillStyle = "rgba(255,255,255,.07)";
      g.beginPath(); g.roundRect(x, 140, 148, 96, 12); g.fill();
      g.fillStyle = "#ffd36b"; g.font = "700 28px system-ui"; g.fillText(val, x + 16, 188);
      g.fillStyle = "rgba(255,255,255,.72)"; g.font = "500 13px system-ui"; g.fillText(lbl, x + 16, 214);
    });
    const bingoDone = MANGA_BINGO.filter(([id, , fn]) => fn(ctx) || !!manualBingo[id]).length;
    g.fillStyle = "rgba(255,255,255,.85)"; g.font = "600 16px system-ui";
    g.fillText(`Bingo Milestones: ${bingoDone} / ${MANGA_BINGO.length}   ·   Panel Scrapbook: ${scrapbook.length} clips`, 48, 290);
    g.fillStyle = "rgba(255,255,255,.65)"; g.font = "500 15px system-ui";
    g.fillText(`Top Genres: ${topGenres.map(([n]) => n).join(" · ") || "Explore more series in Kitsune"}`, 48, 330);
    g.fillStyle = "rgba(255,255,255,.45)"; g.font = "500 13px system-ui";
    g.fillText(new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }), 48, 434);
    const url = c.toDataURL("image/png");
    modal({
      title: "Your Manga Profile Card",
      body: `<img src="${url}" alt="Kitsune Manga Profile Card" style="width:100%;border-radius:10px;display:block">`,
      actions: `<button class="btn" type="button" data-close>Close</button><a class="btn btn-accent" href="${url}" download="kitsune-manga-card.png">${icon("download")}Download PNG</a>`,
    });
  };
  $("#mg-export-btn", view).onclick = async () => {
    const customLists = await kvGet("mangaLists", []);
    const lines = [
      `# Kitsune Manga Reading & Attribution Log`,
      `Exported: ${new Date().toISOString().slice(0, 10)}`,
      ``,
      `## Summary`,
      `- Volumes on shelf: ${mangaItems.length}`,
      `- Series: ${groups.length}`,
      `- Pages read: ${totalPagesRead}`,
      `- Tracked entries: ${trackedEntries.length}`,
      ``,
      `## Tracked Series`,
      ...(trackedEntries.length ? trackedEntries.map((e) => `- **${e.media.title}** — ${e.status} (Ch. ${e.progress || 0}${e.media.chapters ? "/" + e.media.chapters : ""}${e.score ? `, ★${e.score}/10` : ""})`) : ["- None yet"]),
      ``,
      `## Custom Lists`,
      ...(customLists.length ? customLists.flatMap((l) => [`### ${l.name}`, ...l.items.map((x) => `- ${x.title}`)]) : ["- None yet"]),
      ``,
      `## Panel Scrapbook Attributions`,
      ...(scrapbook.length ? scrapbook.map((s) => `- **${s.title}** (p. ${s.page})${s.creator ? ` by ${s.creator}` : ""}${s.license ? ` — ${s.license}` : ""}${s.sourceUrl ? ` (${s.sourceUrl})` : ""}`) : ["- None yet"]),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "kitsune-manga-log.md";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast("Exported kitsune-manga-log.md");
  };
  $("#mg-scrap-q", view)?.addEventListener("input", (e) => {
    const q = e.target.value.toLowerCase().trim();
    $$("#mg-scrap [data-sc]", view).forEach((el) => { el.hidden = !!q && !el.dataset.sc.includes(q); });
  });
  $("#mg-scrap", view)?.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-del-scrap]"); if (!b) return;
    scrapbook.splice(+b.dataset.delScrap, 1);
    await kvSet("panelScrapbook", scrapbook);
    renderTracker(view);
  });
  $("#mg-bingo", view).onclick = (e) => {
    const b = e.target.closest("[data-bingo]"); if (!b) return;
    const id = b.dataset.bingo;
    manualBingo[id] = !manualBingo[id];
    kvSet("mangaBingoManual", manualBingo);
    renderTracker(view);
  };

  if (trackedEntries.length) {
    const owned = ownedIds();
    const drawList = () => {
      const shown = trackedEntries.filter((e) => filterStatus === "ALL" || e.status === filterStatus);
      $("#mg-tr-list", view).innerHTML = shown.slice(0, 60).map((e) => {
        const m = e.media;
        const pct = m.chapters ? Math.min(100, Math.round((e.progress / m.chapters) * 100)) : 0;
        return `<div class="row" style="grid-template-columns:46px minmax(0,1fr) auto;cursor:default">
          <a href="#manga/${m.id}" style="display:block">${coverHtml(m.cover, m.title, { color: m.color, own: owned.has(m.id) })}</a>
          <div class="row-main">
            <strong><a href="#manga/${m.id}" style="text-decoration:none">${esc(m.title)}</a></strong>
            <span class="sub">${esc([e.status.toLowerCase(), `Ch. ${e.progress}${m.chapters ? " / " + m.chapters : ""}`, e.score ? `★ ${e.score}/10` : "", e.local ? "Local" : ""].filter(Boolean).join(" · "))}</span>
            ${m.chapters ? `<div style="height:4px;border-radius:4px;background:var(--line);margin-top:6px;max-width:220px;overflow:hidden"><div style="height:100%;width:${pct}%;background:var(--accent)"></div></div>` : ""}
          </div>
          <div style="display:flex;gap:6px;align-items:center">
            <button class="btn btn-sm" type="button" data-bump="${m.id}" title="Log +1 chapter">+1 Ch.</button>
            <a class="btn btn-sm" href="#manga/${m.id}">Series</a>
          </div>
        </div>`;
      }).join("") || `<p class="muted">Nothing in this status.</p>`;
    };
    $("#mg-tr-list", view).onclick = async (e) => {
      const b = e.target.closest("[data-bump]"); if (!b) return;
      const mid = +b.dataset.bump;
      const entry = trackedEntries.find((x) => x.media.id === mid);
      if (!entry) return;
      const nextCh = (entry.progress || 0) + 1;
      localProg[mid] = {
        ...(localProg[mid] || {}),
        id: mid,
        title: entry.media.title,
        cover: entry.media.cover,
        color: entry.media.color,
        totalChapters: entry.media.chapters,
        country: entry.media.country,
        status: entry.status || "CURRENT",
        chapters: nextCh,
        score: entry.score || 0,
        updated: Date.now(),
      };
      await kvSet("mangaProgress", localProg);
      toast(`${entry.media.title} · Ch. ${nextCh}`);
      renderTracker(view);
    };
    $("#mg-tr-chips", view).onclick = (e) => {
      const c = e.target.closest("[data-ts]"); if (!c) return;
      filterStatus = c.dataset.ts; ls.set("mgTrackFilter", filterStatus);
      $$("#mg-tr-chips .chip", view).forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
      drawList();
    };
    drawList();
  }
}

// ---------- 5. Kitsune Originals Manga ----------
async function renderOriginals(view) {
  setCrumbs([["Manga", "manga"], ["Kitsune Originals", ""]]);
  const originalManga = ORIGINALS.filter((o) => o.type === "manga" && (!o.mature || !isKids()));
  const bwSeries = SERIES.find((s) => s.id === "blackwood");
  const bwManga = bwSeries?.items.find((e) => e.id === "bw-oneshot");
  const pageZero = ORIGINALS.find((o) => o.id === "orig-page-zero");
  const nextReleases = [...new Set(originalManga.filter((o) => !itemOut(o)).map((o) => o.release))]
    .sort().slice(0, 6).map((date) => ({
      date,
      entries: originalManga.filter((o) => o.release === date).sort((a, b) => a.title.localeCompare(b.title)),
    }));
  const scheduleHtml = nextReleases.length ? `
    <section class="section sched-panel" aria-labelledby="manga-release-heading">
      <div class="sched-panel-head"><div><p class="eyebrow">Release calendar</p><h2 class="h2" id="manga-release-heading">Weekly chapter schedule</h2>
        <p class="muted">New chapters unlock every Monday. Chapter ones and one shots are available now.</p></div>
        <div class="sched-panel-actions"><button class="btn btn-sm btn-ghost" type="button" id="mg-sched-ics">${icon("download")}Export .ics</button></div></div>
      <div class="manga-sched-grid">${nextReleases.map(({ date, entries }) => {
        const d = daysUntilOut(entries[0]);
        const dText = d <= 0 ? "Today" : d === 1 ? "Tomorrow" : `In ${d}d`;
        return `<article class="manga-sched-card">
          <span class="sched-badge is-releasing">${icon("clock")}${new Date(date + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} · ${esc(dText)}</span>
          <p>${entries.map((o) => esc(o.title)).join("<br>")}</p>
          <span class="fmts">${entries.length} chapter${entries.length === 1 ? "" : "s"}</span>
        </article>`;
      }).join("")}</div>
    </section>` : "";

  const progMap = await allProgress();
  const libById = new Map((lib.items || []).map((x) => [x.id, x]));
  const seriesNames = [...new Set(originalManga.map((o) => o.series).filter(Boolean))];
  const hasUpcoming = originalManga.some((o) => !itemOut(o));
  const hasOneShots = originalManga.some((o) => !o.series);
  let activeSeries = "";
  let activeAvail = "all";
  let activeSort = "release";
  let query = "";
  let queueIds = await kvGet("originalsReadingQueue", []);
  queueIds = Array.isArray(queueIds) ? queueIds.filter((id) => originalManga.some((o) => o.id === id)) : [];

  const origProgress = (o) => {
    const it = libById.get(o.id);
    const p = progMap[o.id];
    const pct = p ? progressPct(p) : 0;
    const done = it?.status === "done" || pct >= 99;
    return { it, p, pct, done, started: !!(p && p.pos > 0) };
  };

  const continueList = [];
  const seenContinue = new Set();
  for (const o of originalManga) {
    if (!itemOut(o)) continue;
    const st = origProgress(o);
    if (st.started && !st.done) {
      seenContinue.add(o.id);
      continueList.push({ o, label: `Page ${(st.p.pos || 0) + 1}/${o.pages} · ${Math.round(st.pct)}%`, btn: "Continue" });
    }
  }
  for (const s of seriesNames) {
    const chaps = originalManga.filter((o) => o.series === s && itemOut(o)).sort((a, b) => (a.volume || 0) - (b.volume || 0));
    const lastDone = [...chaps].reverse().find((o) => origProgress(o).done);
    if (!lastDone) continue;
    const nextChap = chaps.find((o) => (o.volume || 0) > (lastDone.volume || 0) && !origProgress(o).done && !seenContinue.has(o.id));
    if (nextChap) {
      seenContinue.add(nextChap.id);
      continueList.push({ o: nextChap, label: `Up next in ${s}`, btn: "Read next" });
    }
  }
  const continueHtml = continueList.length ? `
    <section class="section" aria-labelledby="orig-continue-heading">
      <div class="section-head"><h2 class="h2" id="orig-continue-heading">Continue reading</h2></div>
      <div class="sources">${continueList.slice(0, 4).map(({ o, label, btn }) => `
        <article class="source" style="display:grid;grid-template-columns:52px minmax(0,1fr);gap:10px;align-items:center">
          ${coverHtml(o.cover, o.title)}
          <div style="min-width:0">
            <strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(o.title)}</strong>
            <span class="fmts" style="display:block;margin:2px 0 6px">${esc(label)}</span>
            <button class="btn btn-sm btn-accent" type="button" data-read-orig="${esc(o.id)}">${icon("book")}${btn}</button>
          </div>
        </article>`).join("")}</div>
    </section>` : "";

  const seriesProgress = seriesNames.map((name) => {
    const chapters = originalManga.filter((o) => o.series === name && itemOut(o)).sort((a, b) => (a.volume || 0) - (b.volume || 0));
    const read = chapters.filter((o) => origProgress(o).done).length;
    const next = chapters.find((o) => !origProgress(o).done);
    const upcoming = originalManga.find((o) => o.series === name && !itemOut(o));
    const remaining = chapters.filter((o) => !origProgress(o).done).length;
    const queueable = chapters.filter((o) => !origProgress(o).done && !queueIds.includes(o.id)).length;
    return { name, chapters, read, next, upcoming, remaining, queueable, pct: chapters.length ? Math.round((read / chapters.length) * 100) : 0 };
  });
  const seriesProgressHtml = seriesProgress.length ? `<section class="section" aria-labelledby="orig-series-progress-heading"><div class="section-head"><div><h2 class="h2" id="orig-series-progress-heading">Series progress</h2><p class="muted" style="margin:4px 0 0;font-size:13px">Your completed chapters, with the next available chapter one tap away.</p></div></div><div class="sources">${seriesProgress.map(({ name, chapters, read, next, upcoming, remaining, queueable, pct }) => `<article class="source"><strong>${esc(name)}</strong><p class="muted" style="margin:5px 0 8px;font-size:13px">${read} of ${chapters.length} released chapter${chapters.length === 1 ? "" : "s"} complete</p><div class="progressbar" role="progressbar" aria-label="${esc(name)} reading progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>${next ? `<button class="btn btn-sm btn-accent" type="button" data-series-next="${esc(next.id)}" style="margin-top:10px">${read ? "Continue" : "Start series"}: ${esc(next.title)}</button>` : upcoming ? `<span class="fmts" style="display:block;margin-top:10px">Next chapter unlocks ${itemOutWhen(upcoming).toLocaleDateString(undefined, { month: "long", day: "numeric" })}</span>` : `<span class="fmts" style="display:block;margin-top:10px">Caught up on released chapters</span>`}<button class="btn btn-sm" type="button" data-series-queue="${esc(name)}" style="margin-top:8px" ${queueable ? "" : "disabled"}>${queueable ? `Queue remaining (${queueable})` : remaining ? "All remaining chapters queued" : "No unread chapters"}</button></article>`).join("")}</div></section>` : "";

  const getFiltered = () => {
    const q = query.trim().toLowerCase();
    const result = originalManga.filter((o) => {
      if (activeSeries && o.series !== activeSeries) return false;
      if (activeAvail === "out" && !itemOut(o)) return false;
      if (activeAvail === "soon" && itemOut(o)) return false;
      if (activeAvail === "oneshot" && o.series) return false;
      if (activeAvail === "queued" && !queueIds.includes(o.id)) return false;
      if (q && !`${o.title} ${o.series || ""} ${o.blurb || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
    if (activeSort === "title") result.sort((a, b) => a.title.localeCompare(b.title));
    else if (activeSort === "short") result.sort((a, b) => (a.minutes || 0) - (b.minutes || 0) || a.title.localeCompare(b.title));
    else if (activeSort === "unread") result.sort((a, b) => Number(origProgress(a).done) - Number(origProgress(b).done) || Number(origProgress(a).started) - Number(origProgress(b).started) || (a.volume || 0) - (b.volume || 0));
    return result;
  };

  const renderQueue = () => {
    const queued = queueIds.map((id) => originalManga.find((o) => o.id === id)).filter(Boolean);
    if (!queued.length) return `<section class="section" id="mg-orig-queue"><div class="panel" style="padding:14px 16px"><strong>Reading queue</strong><p class="muted" style="margin:4px 0 0;font-size:13px">Keep chapters here for later. Add any chapter with the queue button.</p></div></section>`;
    return `<section class="section" id="mg-orig-queue" aria-labelledby="orig-queue-heading"><div class="section-head"><div><h2 class="h2" id="orig-queue-heading">Reading queue <span class="muted">${queued.length}</span></h2><p class="muted" style="margin:4px 0 0;font-size:13px">Saved on this device. Use the arrows to set what comes next.</p></div>${queued[0] && itemOut(queued[0]) ? `<button class="btn btn-sm btn-accent" type="button" data-queue-read="${esc(queued[0].id)}">${icon("book")}Read next</button>` : ""}</div><div class="sources">${queued.map((o, i) => `<article class="source" style="display:flex;align-items:center;gap:10px"><div style="flex:1;min-width:0"><strong>${esc(o.title)}</strong><span class="fmts" style="display:block">${esc(o.series || "One-shot")} · ${itemOut(o) ? `${o.minutes || 1} min` : `Unlocks ${itemOutWhen(o).toLocaleDateString()}`}</span></div><button class="btn btn-sm btn-ghost" type="button" data-queue-move="${i},-1" aria-label="Move ${esc(o.title)} up" ${i === 0 ? "disabled" : ""}>↑</button><button class="btn btn-sm btn-ghost" type="button" data-queue-move="${i},1" aria-label="Move ${esc(o.title)} down" ${i === queued.length - 1 ? "disabled" : ""}>↓</button><button class="btn btn-sm btn-ghost" type="button" data-queue-remove="${esc(o.id)}" aria-label="Remove ${esc(o.title)} from queue">Remove</button></article>`).join("")}</div></section>`;
  };

  const renderOrigRows = (list) => {
    if (!list.length) return `<div class="empty" style="padding:28px 16px"><p class="muted" style="margin:0 0 10px">No original manga match that filter.</p><button class="btn btn-sm" type="button" id="mg-orig-reset">Reset filters</button></div>`;
    return list.map((o) => {
      const out = itemOut(o);
      const { p, pct, done, started } = origProgress(o);
      const statusBadge = done
        ? `<span class="badge" style="margin-left:6px;background:var(--accent-soft,rgba(255,107,74,.14));color:var(--accent)">✓ Read</span>`
        : started
          ? `<span class="badge" style="margin-left:6px">Page ${(p.pos || 0) + 1}/${o.pages} · ${Math.round(pct)}%</span>`
          : "";
      const btnLabel = !out ? "Coming soon" : done ? `${icon("book")}Read again` : started ? `${icon("book")}Continue` : `${icon("book")}Read now`;
      const queued = queueIds.includes(o.id);
      return `
    <div class="row" style="grid-template-columns:64px minmax(0,1fr) auto;cursor:default">
      ${coverHtml(o.cover, o.title)}
      <div class="row-main">
        <strong>${esc(o.title)}${statusBadge}</strong>
        <span class="sub">${o.series ? `${esc(o.series)} · ` : ""}${o.pages} pages · ${o.minutes} min read · ${o.volume ? `Chapter ${o.volume}` : "One-shot"} · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0 ↗</a></span>
        <span class="sub" style="white-space:normal">${esc(o.blurb)}</span>
        ${out ? "" : `<span class="sub manga-release">🔒 Chapter ${o.volume} unlocks ${itemOutWhen(o).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</span>`}
      </div>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end"><button class="btn btn-sm" type="button" data-queue-toggle="${esc(o.id)}" aria-pressed="${queued}">${queued ? "Queued ✓" : "+ Queue"}</button><button class="btn btn-accent" type="button" data-read-orig="${esc(o.id)}" ${out ? "" : "disabled"}>${btnLabel}</button></div>
    </div>`;
    }).join("");
  };

  view.innerHTML = headHtml("originals") + continueHtml + seriesProgressHtml + scheduleHtml + renderQueue() + `
    <section class="section">
      <div class="section-head" style="flex-wrap:wrap;gap:12px">
        <div><h2 class="h2">Original manga</h2><p class="muted" style="margin:4px 0 0;font-size:13.5px">Original illustrated manga made for Kitsune (CC BY 4.0). Opens directly in the Manga Reader.</p></div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <div class="search" style="max-width:260px;margin:0">${icon("search")}<input class="field" id="mg-orig-q" type="search" placeholder="Filter originals…"></div>
          <label class="muted" for="mg-orig-sort" style="font-size:12px">Sort</label><select class="field" id="mg-orig-sort" style="width:auto;min-width:140px"><option value="release">Chapter order</option><option value="unread">Unread first</option><option value="title">Title A to Z</option><option value="short">Quick reads</option></select>
          <button class="btn btn-sm" type="button" id="mg-orig-random">${icon("spark")}Surprise me</button>
        </div>
      </div>
      <div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:10px">
        <div class="chips" id="mg-orig-avail">
          <button class="chip" type="button" data-orig-avail="all" aria-pressed="true">All (${originalManga.length})</button>
          ${hasUpcoming ? `<button class="chip" type="button" data-orig-avail="out" aria-pressed="false">Available now (${originalManga.filter((o) => itemOut(o)).length})</button><button class="chip" type="button" data-orig-avail="soon" aria-pressed="false">Coming soon (${originalManga.filter((o) => !itemOut(o)).length})</button>` : ""}
          ${hasOneShots ? `<button class="chip" type="button" data-orig-avail="oneshot" aria-pressed="false">One-shots (${originalManga.filter((o) => !o.series).length})</button>` : ""}
          <button class="chip" type="button" data-orig-avail="queued" aria-pressed="false">In queue (${queueIds.length})</button>
        </div>
        <span class="muted" id="mg-orig-count" style="font-size:12.5px">Showing ${originalManga.length} of ${originalManga.length}</span>
      </div>
      ${seriesNames.length > 1 ? `<div class="chips chips-scroll" id="mg-orig-series" style="margin-bottom:14px">
        <button class="chip" type="button" data-orig-series="" aria-pressed="true">All series (${seriesNames.length})</button>
        ${seriesNames.map((s) => `<button class="chip" type="button" data-orig-series="${esc(s)}" aria-pressed="false">${esc(s)} (${originalManga.filter((o) => o.series === s).length})</button>`).join("")}
      </div>` : ""}
      <div class="list" id="mg-orig-list">${renderOrigRows(originalManga)}</div>
    </section>

    <section class="section">
      <div class="section-head"><h2 class="h2">More manga &amp; manga-adjacent originals</h2></div>
      <div class="sources">
        ${bwManga && !isKids() ? `<div class="source"><span class="ico">${icon("comics")}</span><strong>${esc(bwManga.title)}</strong><p>${esc(bwManga.blurb)}</p><span class="fmts" style="display:block;margin-top:4px">${esc(bwSeries.rights)}</span><button class="btn btn-sm btn-accent" type="button" id="mg-bw-read" style="margin-top:8px">Read manga script</button></div>` : ""}
        ${pageZero ? `<div class="source"><span class="ico">${icon("edit")}</span><strong>${esc(pageZero.title)}</strong><p>${esc(pageZero.blurb)}</p><span class="fmts" style="display:block;margin-top:4px">Kitsune Originals · CC BY 4.0</span><button class="btn btn-sm btn-accent" type="button" id="mg-pz-read" style="margin-top:8px">Read story</button></div>` : ""}
        <a class="source" href="#panels" style="text-decoration:none"><span class="ico">${icon("spark")}</span><strong>Panel &amp; Comic Studio ↗</strong><p>Build your own multi-panel comic or manga pages right inside Kitsune.</p></a>
        <a class="source" href="#link" style="text-decoration:none"><span class="ico">${icon("upload")}</span><strong>Import CBZ / PDF / Folders ↗</strong><p>Add your own DRM-free manga volumes, self-hosted image ranges, or Komga/Kavita OPDS feeds.</p></a>
      </div>
    </section>`;

  wireTabs(view);
  const refreshOrigList = () => {
    const filtered = getFiltered();
    const listEl = $("#mg-orig-list", view);
    const countEl = $("#mg-orig-count", view);
    if (listEl) listEl.innerHTML = renderOrigRows(filtered);
    const queueEl = $("#mg-orig-queue", view);
    if (queueEl) queueEl.outerHTML = renderQueue();
    const queueChip = $('[data-orig-avail="queued"]', view);
    if (queueChip) queueChip.textContent = `In queue (${queueIds.length})`;
    if (countEl) countEl.textContent = `Showing ${filtered.length} of ${originalManga.length}`;
    $$("[data-read-orig]", view).forEach((b) => (b.onclick = async () => {
      const o = originalManga.find((x) => x.id === b.dataset.readOrig);
      if (!o) return;
      const item = await addOriginal(o);
      openItem(item);
    }));
    $$('[data-queue-toggle]', view).forEach((b) => (b.onclick = async () => {
      const id = b.dataset.queueToggle;
      queueIds = queueIds.includes(id) ? queueIds.filter((x) => x !== id) : [...queueIds, id];
      await kvSet("originalsReadingQueue", queueIds);
      refreshOrigList();
    }));
    $$('[data-queue-read]', view).forEach((b) => (b.onclick = async () => {
      const o = originalManga.find((x) => x.id === b.dataset.queueRead);
      if (o && itemOut(o)) openItem(await addOriginal(o));
    }));
    $$('[data-queue-remove]', view).forEach((b) => (b.onclick = async () => {
      queueIds = queueIds.filter((x) => x !== b.dataset.queueRemove);
      await kvSet("originalsReadingQueue", queueIds);
      refreshOrigList();
    }));
    $$('[data-queue-move]', view).forEach((b) => (b.onclick = async () => {
      const [at, delta] = b.dataset.queueMove.split(",").map(Number);
      const to = at + delta;
      if (to < 0 || to >= queueIds.length) return;
      [queueIds[at], queueIds[to]] = [queueIds[to], queueIds[at]];
      await kvSet("originalsReadingQueue", queueIds);
      refreshOrigList();
    }));
    const resetButton = $("#mg-orig-reset", view);
    if (resetButton) resetButton.onclick = () => {
      activeSeries = "";
      activeAvail = "all";
      activeSort = "release";
      query = "";
      const qEl = $("#mg-orig-q", view);
      if (qEl) qEl.value = "";
      const sortEl = $("#mg-orig-sort", view);
      if (sortEl) sortEl.value = activeSort;
      $$("[data-orig-series]", view).forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.origSeries === "")));
      $$("[data-orig-avail]", view).forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.origAvail === "all")));
      refreshOrigList();
    };
  };
  refreshOrigList();
  $("#mg-sched-ics", view)?.addEventListener("click", () => {
    const upcoming = originalManga.filter((o) => !itemOut(o) && o.release).slice(0, 40);
    if (!upcoming.length) return toast("No upcoming chapters to export.");
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    const escIcs = (s) => String(s || "").replace(/[\\,;]/g, "\\$&").replace(/\r?\n/g, "\\n");
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kitsune//Manga Schedule//EN", "CALSCALE:GREGORIAN"];
    for (const o of upcoming) {
      const d = o.release.replace(/-/g, "");
      const nextDay = new Date(Date.parse(o.release + "T00:00:00Z") + 864e5).toISOString().slice(0, 10).replace(/-/g, "");
      lines.push("BEGIN:VEVENT", `UID:${o.id}@kitsune`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${nextDay}`, `SUMMARY:${escIcs(o.title)}`, `DESCRIPTION:${escIcs(o.blurb || "")}`, "END:VEVENT");
    }
    lines.push("END:VCALENDAR");
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" })), download: "kitsune-manga-schedule.ics" });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast(`Exported ${upcoming.length} upcoming chapters to .ics calendar.`);
  });
  $$('[data-series-next]', view).forEach((b) => (b.onclick = async () => {
    const o = originalManga.find((x) => x.id === b.dataset.seriesNext);
    if (o && itemOut(o)) openItem(await addOriginal(o));
  }));
  $$('[data-series-queue]', view).forEach((b) => (b.onclick = async () => {
    const candidates = originalManga.filter((o) => o.series === b.dataset.seriesQueue && itemOut(o) && !origProgress(o).done && !queueIds.includes(o.id));
    if (!candidates.length) return;
    queueIds = [...queueIds, ...candidates.map((o) => o.id)];
    await kvSet("originalsReadingQueue", queueIds);
    b.textContent = "All remaining chapters queued";
    b.disabled = true;
    refreshOrigList();
  }));
  $("#mg-orig-q", view)?.addEventListener("input", (e) => {
    query = e.target.value || "";
    refreshOrigList();
  });
  $("#mg-orig-sort", view)?.addEventListener("change", (e) => {
    activeSort = e.target.value || "release";
    refreshOrigList();
  });
  $$("[data-orig-avail]", view).forEach((b) => (b.onclick = () => {
    activeAvail = b.dataset.origAvail || "all";
    $$("[data-orig-avail]", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    refreshOrigList();
  }));
  $$("[data-orig-series]", view).forEach((b) => (b.onclick = () => {
    activeSeries = b.dataset.origSeries || "";
    $$("[data-orig-series]", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    refreshOrigList();
  }));
  $("#mg-orig-random", view)?.addEventListener("click", async () => {
    const pool = getFiltered().filter((o) => itemOut(o));
    const unread = pool.filter((o) => !origProgress(o).done && !origProgress(o).started);
    const pickFrom = unread.length ? unread : pool;
    if (!pickFrom.length) return toast("No available original manga in the current filter.");
    const pick = pickFrom[Math.floor(Math.random() * pickFrom.length)];
    const item = await addOriginal(pick);
    openItem(item);
  });
  $("#mg-bw-read", view)?.addEventListener("click", async () => {
    const item = await addSeriesItem(bwSeries, bwManga);
    openItem(item);
  });
  $("#mg-pz-read", view)?.addEventListener("click", async () => {
    const item = await addOriginal(pageZero);
    openItem(item);
  });
}

// ---------- 6. Classic & Public Domain ----------
async function renderClassic(view, q0) {
  setCrumbs([["Manga", "manga"], ["Classic & Public Domain", ""]]);
  const f = { q: q0, page: 1, sort: "downloads" };
  const cutoff = (await api("health").catch(() => ({ pdCutoff: 1931 }))).pdCutoff;
  view.innerHTML = headHtml("classic", `<form class="search" id="mc-form" role="search">${icon("search")}<input class="field" id="mc-q" type="search" placeholder="Hokusai, Hiroshige, ehon, kibyōshi…" value="${esc(q0)}"><button class="btn btn-accent">Search</button></form>`) + `
    <p class="muted" style="margin:-10px 0 16px;font-size:14px">Public domain · published before ${cutoff}. From Hokusai's sketchbooks (1814) to Edo- and Meiji-era picture books.</p>
    <div class="toolbar">
      <div class="chips">${["Hokusai manga", "Hiroshige", "Kuniyoshi", "Ehon", "Kyōsai", "Utamaro", "Fairy tales"].map((t) => `<button class="chip" type="button" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>
      <span class="spacer"></span>
      <button class="btn" type="button" id="mc-surprise">${icon("star")}Surprise me</button>
      <div class="seg"><button type="button" data-s="downloads" aria-pressed="true">Most viewed</button><button type="button" data-s="date">Oldest first</button></div>
    </div>
    <p class="status" id="mc-status"></p>
    <div id="mc-out">${skeletonGrid(12)}</div>
    <div class="more"><button class="btn" type="button" id="mc-more" hidden>Load more</button></div>
    <section class="section" style="margin-top:34px"><div class="section-head"><div><h2 class="h2">Museum &amp; National Library picture books</h2><p class="muted" style="margin:4px 0 0;font-size:13.5px">Live from The Met's open-access collection (<strong>CC0 1.0</strong>) and Japan's National Diet Library (絵本 · <strong>Public Domain IIIF</strong>).</p></div></div>
      <div class="grid" id="mc-museum">${skeletonGrid(6).replace(/^<div class="grid">|<\/div>$/g, "")}</div></section>
    <section class="section" style="margin-top:34px">
      <div class="section-head">
        <div><h2 class="h2">Wikimedia Commons · Ukiyo-e &amp; Ehon</h2><p class="muted" style="margin:4px 0 0;font-size:13.5px">Public-domain woodblock prints and sketchbook plates you can read page by page in Kitsune's Manga Reader.</p></div>
        <button class="btn btn-accent" type="button" id="mc-cm-read" hidden>${icon("book")}Read plates in Manga Reader</button>
      </div>
      <div class="chips" id="mc-cm-chips" style="margin-bottom:14px">${["Hokusai Manga", "Hiroshige", "Kuniyoshi", "Ehon", "Yokai"].map((t, i) => `<button class="chip" type="button" data-cm="${esc(t)}" aria-pressed="${i === 0}">${esc(t)}</button>`).join("")}</div>
      <div class="grid" id="mc-commons">${skeletonGrid(6).replace(/^<div class="grid">|<\/div>$/g, "")}</div>
    </section>
    <section class="section" style="margin-top:34px" aria-labelledby="mc-sources-heading">
      <div class="section-head"><div><h2 class="h2" id="mc-sources-heading">More places to read</h2><p class="muted" style="margin:4px 0 0;font-size:13.5px">Open, public-domain, and library-friendly sources for comics, manga, illustrated books, and archival scans.</p></div></div>
      <div class="sources">
        <a class="source" href="https://archive.org/details/comics" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>Internet Archive Comics</strong><p>Public-domain comics, manga scans, and lending-library collections.</p><span class="fmts">Archive scans · search and borrow</span></a>
        <a class="source" href="https://openlibrary.org/subjects/comics" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>Open Library Comics</strong><p>Library records, borrowable editions, graphic novels, and serialized comics.</p><span class="fmts">Library catalog · borrow</span></a>
        <a class="source" href="https://www.gutenberg.org/ebooks/bookshelf/630" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>Project Gutenberg Illustrated</strong><p>Free illustrated books, fairy tales, and older visual storytelling.</p><span class="fmts">Public domain · EPUB / HTML</span></a>
        <a class="source" href="https://en.wikisource.org/wiki/Category:Comics" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>Wikisource Comics</strong><p>Transcribed and scanned public-domain comic works with readable text.</p><span class="fmts">Free text · public domain</span></a>
        <a class="source" href="https://digitalcomicmuseum.com/" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>Digital Comic Museum</strong><p>Golden-age public-domain comics organized by publisher and character.</p><span class="fmts">Free scans · account may be required</span></a>
        <a class="source" href="https://comicbookplus.com/" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>Comic Book Plus</strong><p>Free legal golden-age comics, pulp strips, and classic illustrated serials.</p><span class="fmts">Free scans · web reader</span></a>
        <a class="source" href="https://manga109.org/" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>Manga109</strong><p>Research-friendly Japanese manga dataset with searchable metadata.</p><span class="fmts">Academic dataset · Japanese manga</span></a>
        <a class="source" href="https://www.ndl.go.jp/en/" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>National Diet Library</strong><p>Japanese digitized books, picture books, illustrated works, and historical collections.</p><span class="fmts">National library · IIIF sources</span></a>
        <a class="source" href="https://www.metmuseum.org/art/collection" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>The Met Open Access</strong><p>Open-access prints, illustrated books, and visual storytelling from the museum collection.</p><span class="fmts">CC0 works · high-resolution art</span></a>
        <a class="source" href="https://commons.wikimedia.org/wiki/Category:Comics" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>Wikimedia Commons Comics</strong><p>Open-license comic pages, woodblock prints, and illustrated public-domain material.</p><span class="fmts">Public domain / Creative Commons</span></a>
        <a class="source" href="https://www.europeana.eu/en/collections/topic/14-comics" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>Europeana Comics</strong><p>European libraries and museums with comics, posters, illustrations, and graphic storytelling.</p><span class="fmts">Cultural heritage · rights vary</span></a>
        <a class="source" href="https://dp.la/primary-source-sets/comics" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>Digital Public Library of America</strong><p>Primary-source sets and digitized illustrated collections from U.S. libraries and archives.</p><span class="fmts">Library aggregator · rights vary</span></a>
        <a class="source" href="https://www.bl.uk/catalogues-and-collections" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>British Library Collections</strong><p>Digitized books, illustrated manuscripts, chapbooks, and visual culture from the national library.</p><span class="fmts">Library collection · rights vary</span></a>
        <a class="source" href="https://digitalcollections.nypl.org/" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>NYPL Digital Collections</strong><p>Free-to-browse illustrated books, prints, posters, and historical visual archives.</p><span class="fmts">Library scans · rights vary</span></a>
        <a class="source" href="https://gallica.bnf.fr/" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>Gallica</strong><p>France's national digital library with bandes dessinées, illustrated books, and prints.</p><span class="fmts">National library · French collections</span></a>
        <a class="source" href="https://www.hathitrust.org/" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>HathiTrust Digital Library</strong><p>Full-text library scans and public-domain illustrated books from research institutions.</p><span class="fmts">Library search · public access varies</span></a>
        <a class="source" href="https://books.google.com/books?as_rights=6" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>Google Books Public Domain</strong><p>Searchable full-view books, illustrated volumes, and historical serials.</p><span class="fmts">Full view · public domain filter</span></a>
        <a class="source" href="https://www.si.edu/openaccess" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>Smithsonian Open Access</strong><p>Open images and illustrated artifacts from museums, archives, and cultural collections.</p><span class="fmts">CC0 assets · open metadata</span></a>
        <a class="source" href="https://www.loc.gov/pictures/" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>Library of Congress Prints</strong><p>Historic cartoons, comic art, posters, photographs, and illustrated ephemera.</p><span class="fmts">U.S. library · rights marked per item</span></a>
        <a class="source" href="https://archive.org/details/graphicnovels" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><strong>Internet Archive Graphic Novels</strong><p>Another focused Archive shelf for graphic novels, sequential art, and lending collections.</p><span class="fmts">Archive scans · search and borrow</span></a>
      </div>
    </section>`;

  wireTabs(view);
  const out = $("#mc-out", view), status = $("#mc-status", view);
  const run = async (more = false) => {
    if (!more) { f.page = 1; out.innerHTML = skeletonGrid(12); }
    status.className = "status"; status.textContent = "Searching library scans…";
    try {
      const d = await api(`scans?kind=manga&page=${f.page}&sort=${f.sort}${f.q ? "&q=" + encodeURIComponent(f.q) : ""}`);
      const html = d.results.map((s) => `<div class="card"><a href="#scan/${encodeURIComponent(s.id)}" style="text-decoration:none;display:contents">${coverHtml(s.cover, s.title, { badge: s.year ? String(s.year) : "" })}<span class="card-t">${esc(s.title)}</span></a><span class="card-m" style="justify-content:space-between"><span>${esc([(s.creator || "").split(",")[0], s.pages ? s.pages + "p" : ""].filter(Boolean).join(" · "))}</span><a href="https://archive.org/details/${encodeURIComponent(s.id)}" target="_blank" rel="noopener">Source ↗</a></span></div>`).join("");
      if (more) $(".grid", out).insertAdjacentHTML("beforeend", html); else out.innerHTML = `<div class="grid">${html}</div>`;
      status.textContent = d.count ? `${d.count.toLocaleString()} scans` : "No scans found.";
      $("#mc-more", view).hidden = !d.hasNext;
    } catch (e) { status.className = "status err"; status.textContent = e.message; out.innerHTML = ""; }
  };

  $("#mc-form", view).onsubmit = (e) => { e.preventDefault(); f.q = $("#mc-q", view).value.trim(); run(); };
  $$("[data-t]", view).forEach((c) => (c.onclick = () => { f.q = c.dataset.t; $("#mc-q", view).value = f.q; run(); }));
  $$("[data-s]", view).forEach((b) => (b.onclick = () => { f.sort = b.dataset.s; $$("[data-s]", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); run(); }));
  $("#mc-more", view).onclick = () => { f.page++; run(true); };
  $("#mc-surprise", view).onclick = async () => {
    try {
      const d = await api(`scans?kind=manga&page=${1 + Math.floor(Math.random() * 8)}${f.q ? "&q=" + encodeURIComponent(f.q) : ""}`);
      const list = d.results.length ? d.results : (await api("scans?kind=manga")).results;
      const pick = list[Math.floor(Math.random() * list.length)];
      if (pick) location.hash = "scan/" + encodeURIComponent(pick.id);
    } catch (e) { toast(e.message); }
  };

  Promise.allSettled([api("museum?src=met&q=ehon"), api("ndl?q=" + encodeURIComponent("絵本"))]).then(([met, ndl]) => {
    const box = $("#mc-museum", view); if (!box) return;
    const cards = [
      ...(met.status === "fulfilled" ? met.value.results.slice(0, 6).map((x) => ({ ...x, src: "met", q: "ehon" })) : []),
      ...(ndl.status === "fulfilled" ? ndl.value.results.slice(0, 6).map((x) => ({ ...x, src: "ndl", q: "絵本" })) : []),
    ];
    box.innerHTML = cards.map((x) => `<div class="card"><a href="#books/scans/${encodeURIComponent(x.q)}" data-src="${x.src}" style="text-decoration:none;display:contents">${coverHtml(x.cover, x.title, { badge: x.src === "met" ? "The Met" : "NDL" })}<span class="card-t">${esc(x.title)}</span></a><span class="card-m" style="justify-content:space-between"><span>${esc([x.creator, x.year].filter(Boolean).join(" · "))}</span>${x.source ? `<a href="${esc(x.source)}" target="_blank" rel="noopener">Source ↗</a>` : ""}</span></div>`).join("") || `<p class="muted">Museum sources unavailable right now.</p>`;
    $$("a[data-src]", box).forEach((a) => (a.onclick = () => ls.set("scanSrc", a.dataset.src)));
  });

  let cmResults = [], cmTopic = "Hokusai Manga";
  const loadCommons = async (topic) => {
    cmTopic = topic;
    const box = $("#mc-commons", view), btn = $("#mc-cm-read", view);
    if (!box) return;
    box.innerHTML = skeletonGrid(6).replace(/^<div class="grid">|<\/div>$/g, "");
    btn.hidden = true;
    try {
      const d = await api("commons?q=" + encodeURIComponent(topic));
      cmResults = d.results || [];
      box.innerHTML = cmResults.slice(0, 12).map((x, idx) => `<div class="card"><a href="#" data-cm-open="${idx}" style="text-decoration:none;display:contents">${coverHtml(x.image, x.title, { badge: x.license })}<span class="card-t">${esc(x.title)}</span></a><span class="card-m" style="justify-content:space-between"><span>${esc(x.creator || "Wikimedia Commons")}</span>${x.source ? `<a href="${esc(x.source)}" target="_blank" rel="noopener">Source ↗</a>` : ""}</span></div>`).join("") || `<p class="muted">No plates found.</p>`;
      btn.hidden = !cmResults.length;
    } catch { box.innerHTML = `<p class="muted">Wikimedia Commons unavailable right now.</p>`; }
  };
  const openCommons = async (startAt = 0) => {
    if (!cmResults.length) return;
    const { openManga } = await import("../readers/manga.js");
    openManga({
      id: "commons-" + cmTopic.toLowerCase().replace(/\W+/g, "-"),
      type: "manga",
      title: `Wikimedia Commons · ${cmTopic}`,
      pages: cmResults.length,
      dir: "rtl",
      origin: "Wikimedia Commons",
      source: { kind: "urls", urls: cmResults.map((x) => x.image) },
      pageCredits: cmResults.map((x) => ({ title: x.title, creator: x.creator || "", license: x.license || "Public Domain / CC", url: x.source || "" })),
      credit: {
        creator: [...new Set(cmResults.map((x) => x.creator).filter(Boolean))].slice(0, 5).join(", "),
        license: "Public Domain & Creative Commons (Wikimedia Commons)",
        url: "https://commons.wikimedia.org",
        note: "Public-domain and openly licensed plates from Wikimedia Commons.",
      },
    }, { from: startAt });
  };
  $("#mc-cm-read", view).onclick = () => openCommons(0);
  $("#mc-cm-chips", view).onclick = (e) => {
    const b = e.target.closest("[data-cm]"); if (!b) return;
    $$("#mc-cm-chips .chip", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    loadCommons(b.dataset.cm);
  };
  $("#mc-commons", view).onclick = (e) => {
    const a = e.target.closest("[data-cm-open]"); if (!a) return;
    e.preventDefault();
    openCommons(+a.dataset.cmOpen);
  };
  loadCommons("Hokusai Manga");
  run();
}

// ---------- 7. Your Manga Shelf ----------
async function renderShelf(view) {
  setCrumbs([["Manga", "manga"], ["Your shelf", ""]]);
  const mangaItems = lib.items.filter((i) => i.type === "manga");
  const groups = seriesGroups(mangaItems);
  const prog = await allProgress();

  const recent = [...mangaItems].sort((a, b) => (prog[b.id]?.updated || b.added || 0) - (prog[a.id]?.updated || a.added || 0)).slice(0, 12);
  let shelfQ = "", shelfFilter = "all";
  const groupStats = (g) => {
    const done = g.items.filter((i) => progressPct(prog[i.id]) >= 100 || i.status === "completed" || i.status === "done").length;
    const started = g.items.some((i) => (prog[i.id]?.pos || 0) > 0);
    return { done, started, allDone: done === g.items.length && g.items.length > 0 };
  };
  const renderGroups = () => {
    const q = shelfQ.trim().toLowerCase();
    const list = groups.filter((g) => {
      const st = groupStats(g);
      if (shelfFilter === "reading" && (st.allDone || (!st.started && !st.done))) return false;
      if (shelfFilter === "done" && !st.allDone) return false;
      if (shelfFilter === "linked" && !g.link?.anilistId) return false;
      if (q && !g.title.toLowerCase().includes(q)) return false;
      return true;
    });
    if (!list.length) return `<p class="muted" style="grid-column:1/-1;padding:12px 0">No series match that filter.</p>`;
    return list.map((g) => {
      const { done } = groupStats(g);
      return `<div class="card"><a href="#series/${encodeURIComponent(g.key)}" style="text-decoration:none;display:contents">
        ${coverHtml(g.cover, g.title, { color: g.link?.color, badge: `${g.items.length} vol${g.items.length === 1 ? "" : "s"}`, own: !!g.link?.anilistId })}
        <span class="card-t">${esc(g.title)}</span></a>
        <span class="card-m" style="justify-content:space-between"><span>${esc([`${done}/${g.items.length} read`, g.link ? "Linked" : "Unlinked"].join(" · "))}</span>${g.link?.anilistId ? `<a href="#manga/${g.link.anilistId}">Info</a>` : ""}</span>
      </div>`;
    }).join("");
  };

  view.innerHTML = headHtml("shelf", `<button class="btn btn-accent" type="button" id="ms-add">${icon("upload")}Add manga files</button>`) + `
    ${groups.length ? `
      <p class="muted" style="margin:-10px 0 18px;font-size:14px">${plural(groups.length, "series")} · ${plural(mangaItems.length, "volume")} on your device or linked.</p>
      <section class="section">
        <div class="section-head"><h2 class="h2">Recent &amp; saved volumes</h2></div>
        <div class="rail" id="ms-recent">${recent.map((i) => itemCard(i, prog[i.id])).join("")}</div>
      </section>
      <section class="section">
        <div class="section-head" style="flex-wrap:wrap;gap:10px">
          <h2 class="h2">By series</h2>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <div class="search" style="max-width:220px;margin:0">${icon("search")}<input class="field" id="ms-q" type="search" placeholder="Filter your series…"></div>
            <div class="chips" id="ms-filter">
              <button class="chip" type="button" data-sf="all" aria-pressed="true">All</button>
              <button class="chip" type="button" data-sf="reading" aria-pressed="false">Reading</button>
              <button class="chip" type="button" data-sf="done" aria-pressed="false">Completed</button>
              <button class="chip" type="button" data-sf="linked" aria-pressed="false">Linked</button>
            </div>
          </div>
        </div>
        <div class="grid" id="ms-groups">${renderGroups()}</div>
      </section>
    ` : emptyState("No manga on your shelf yet.", "Add CBZ, ZIP, PDF or EPUB volumes, link an OPDS server, or read Kitsune Originals.", `<a class="btn btn-accent" href="#manga/originals">Browse Kitsune Originals</a><a class="btn" href="#link">Import files</a>`)}`;

  wireTabs(view);
  if ($("#ms-recent", view)) wireItems($("#ms-recent", view), () => renderShelf(view));
  $("#ms-q", view)?.addEventListener("input", (e) => {
    shelfQ = e.target.value || "";
    const gEl = $("#ms-groups", view);
    if (gEl) gEl.innerHTML = renderGroups();
  });
  $$("[data-sf]", view).forEach((b) => (b.onclick = () => {
    shelfFilter = b.dataset.sf || "all";
    $$("[data-sf]", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    const gEl = $("#ms-groups", view);
    if (gEl) gEl.innerHTML = renderGroups();
  }));
  $("#ms-add", view).onclick = async () => (await import("./link.js")).openImport(null, { mode: "files" });
}

// ---------- 8. Official & Free ----------
const FREE = [
  ["Free from the publishers", [
    ["MANGA Plus by SHUEISHA", "https://mangaplus.shueisha.co.jp", "Shueisha's own app and site. First and latest chapters of many Jump series free, worldwide."],
    ["Shonen Jump (VIZ)", "https://www.viz.com/shonenjump", "The newest chapters of weekly Jump series free; a small subscription unlocks the back catalogue."],
    ["K MANGA", "https://kmanga.kodansha.com", "Kodansha's app. Free chapters every day, more with points."],
    ["Comikey", "https://comikey.com", "Licensed manga with free first chapters, from several Japanese publishers."],
    ["INKR", "https://comics.inkr.com", "Licensed manga, manhwa and comics with many free chapters."],
  ]],
  ["Webcomics and manhwa", [
    ["WEBTOON", "https://www.webtoons.com", "Free official webcomics, updated weekly, from Korea and around the world."],
    ["Tapas", "https://tapas.io", "Webcomics and novels; lots of free episodes, plus wait-to-unlock."],
    ["Pocket Comics", "https://www.pocketcomics.com", "Comico's international app with free episodes of licensed series."],
  ]],
  ["Borrow free with a library card", [
    ["Libby", "https://libbyapp.com", "Borrow manga ebooks from your public library."],
    ["Hoopla", "https://www.hoopladigital.com", "Instant borrows of manga and comics through participating libraries."],
  ]],
  ["Public-domain comics & Kitsune", [
    ["Kitsune Comics", "#comics", "Webcomics from their creators' own feeds, the whole of xkcd, and Pepper&Carrot in 70+ languages."],
    ["Digital Comic Museum", "https://digitalcomicmuseum.com", "Golden Age comics (1930s–50s) in the public domain, free to download."],
    ["Comic Book Plus", "https://comicbookplus.com", "A large library of public-domain comics and magazines."],
  ]],
];

function renderFree(view) {
  setCrumbs([["Manga", "manga"], ["Official & free", ""]]);
  view.innerHTML = headHtml("free") +
    FREE.map(([group, sites]) => `<section class="section" style="margin-top:24px"><h2 class="h2" style="margin-bottom:14px">${esc(group)}</h2>
      <div class="sources">${sites.map(([name, url, desc]) => `<a class="source" href="${esc(url)}" ${url.startsWith("#") ? "" : `target="_blank" rel="noopener"`} style="text-decoration:none">
        <span class="ico">${icon("globe")}</span><strong>${esc(name)}${url.startsWith("#") ? "" : " ↗"}</strong><p>${esc(desc)}</p><span class="fmts">${url.startsWith("#") ? "Right here in Kitsune" : esc(new URL(url).hostname.replace(/^www\./, ""))}</span></a>`).join("")}</div></section>`).join("");
  wireTabs(view);
}

// ---------- 9. Heavily Upgraded Series Detail (#manga/:id) ----------
const REL_LABEL = { SEQUEL: "Sequel", PREQUEL: "Prequel", ADAPTATION: "Adaptation", SIDE_STORY: "Side story", SPIN_OFF: "Spin-off", ALTERNATIVE: "Alternative", CHARACTER: "Same character", PARENT: "Parent story", SUMMARY: "Summary" };

export async function renderDetail(view, id) {
  setCrumbs([["Manga", "manga"], ["…", ""]]);
  view.innerHTML = `<div class="detail"><div class="detail-side"><div class="cover skeleton"></div></div><div><div class="skeleton" style="height:40px;width:60%"></div><div class="skeleton" style="height:200px;margin-top:20px"></div></div></div>`;
  let m;
  try { m = await api("manga/" + encodeURIComponent(id)); }
  catch (e) { view.innerHTML = emptyState("Couldn't load this series.", e.message, `<a class="btn" href="#manga">Back to Manga</a>`); return; }

  setCrumbs([["Manga", "manga"], [m.title, ""]]);
  const key = "al-" + m.id;
  const mine = lib.items.filter((i) => i.link?.anilistId === m.id);
  const prog = await allProgress();
  const copies = await getCopies(key);
  const tracking = (await kvGet("tracking", null))?.entries?.find((e) => e.media.id === m.id);
  const allLocalProg = await kvGet("mangaProgress", {});
  const myProg = allLocalProg[m.id] || null;
  const onWish = (await kvGet("wishlist", [])).some((w) => w.id === m.id);
  const staff = m.staff.map((s) => s.id
    ? `<a href="#manga/creator/${s.id}" style="text-decoration:underline;text-underline-offset:2px">${esc(s.name)}</a>${s.role ? ` (${esc(s.role)})` : ""}`
    : `${esc(s.name)}${s.role ? ` (${esc(s.role)})` : ""}`).join(" · ");
  const official = m.links.filter((l) => !/twitter|^x$|instagram|facebook|youtube|tiktok|bluesky|threads/i.test(l.site));
  const unlinked = lib.items.filter((i) => i.type === "manga" && !i.link);
  const owned = ownedIds(), wish = await wishIds();
  const bg = m.banner || m.cover;

  view.innerHTML = `<div class="detail">
    ${bg ? `<div class="detail-bg" style="background-image:url('${esc(bg)}')"></div>` : ""}
    <div class="detail-side">
      ${coverHtml(m.cover, m.title, { color: m.color })}
      <div style="display:grid;gap:8px">
        ${mine.length ? `<button class="btn btn-accent btn-lg" type="button" id="m-read">${icon("book")}Read your copy</button>` : `<button class="btn btn-accent btn-lg" type="button" id="m-add">${icon("upload")}Add volumes I own</button>`}
        ${mine.length ? `<button class="btn" type="button" id="m-add">${icon("plus")}Add more volumes</button>` : ""}
        <a class="btn" href="#find/${encodeURIComponent(m.title)}">${icon("search")}Where to read</a>
        <a class="btn" href="#manga/sources/${encodeURIComponent(m.title)}">${icon("book")}Read on MangaDex</a>
        <button class="btn" type="button" id="m-copy">${icon("check")}Record a copy I own</button>
        <button class="btn" type="button" id="m-wish">${icon("star")}${onWish ? "On your wishlist ✓" : "Add to wishlist"}</button>
        <button class="btn" type="button" id="m-list">${icon("list")}Add to custom list</button>
        <button class="btn" type="button" id="m-compare">${icon("sliders")}Compare with…</button>
        <a class="btn btn-ghost" href="${esc(m.source)}" target="_blank" rel="noopener">View on AniList ↗</a>
      </div>
    </div>
    <div style="min-width:0">
      <p class="eyebrow">${esc([ORIGIN[m.country] || FORMAT_LABEL[m.format] || m.format, STATUS[m.status], m.licensed ? "Licensed" : ""].filter(Boolean).join(" · "))}</p>
      <h1>${esc(m.title)}</h1>
      ${m.altTitle || m.native || m.synonyms?.length ? `<p class="alt">${esc([...new Set([m.altTitle, m.native, ...(m.synonyms || [])].filter((x) => x && x !== m.title))].slice(0, 4).join(" · "))}</p>` : ""}
      ${m.rankings?.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">${m.rankings.map((r) => `<span class="pill completed">#${r.rank} ${esc(r.context)}${r.year ? " (" + r.year + ")" : ""}</span>`).join("")}</div>` : ""}
      <div class="tagrow">${m.genres.map((g) => `<a href="#manga/genre/${encodeURIComponent(g)}" style="text-decoration:none"><span>${esc(g)}</span></a>`).join("")}</div>
      <dl class="facts">
        ${m.year ? `<div><dt>Published</dt><dd>${m.year}${m.endYear && m.endYear !== m.year ? "–" + m.endYear : m.status === "RELEASING" ? "–present" : ""}</dd></div>` : ""}
        <div><dt>Volumes</dt><dd>${m.volumes || "—"}</dd></div>
        <div><dt>Chapters</dt><dd>${m.chapters || "—"}</dd></div>
        ${m.score ? `<div><dt>Score</dt><dd>${m.score} / 100</dd></div>` : ""}
        ${m.popularity ? `<div><dt>Readers</dt><dd>${m.popularity.toLocaleString()}</dd></div>` : ""}
        ${m.favourites ? `<div><dt>Favourites</dt><dd>${m.favourites.toLocaleString()}</dd></div>` : ""}
        ${tracking ? `<div><dt>Your AniList</dt><dd>Ch. ${tracking.progress}${tracking.score ? ` · ★${tracking.score}` : ""}</dd></div>` : ""}
      </dl>
      ${staff ? `<p class="muted" style="font-size:14px">${staff}</p>` : ""}
      ${m.tags?.length ? `<div class="chips" style="margin:12px 0">${m.tags.map((t) => `<a class="chip" href="#manga/tag/${encodeURIComponent(t.name)}" style="text-decoration:none;font-size:12px;padding:4px 10px">${esc(t.name)} · ${t.rank}%</a>`).join("")}</div>` : ""}
      ${m.description ? `<div class="section" style="margin-top:20px"><h3 class="h3" style="margin-bottom:8px">Synopsis</h3><p class="prose">${esc(m.description)}</p></div>` : ""}

      <div class="panel ${mine.length ? "" : "panel-accent"}" style="margin-top:24px">
        <h3 class="h3">${mine.length ? `On your shelf · ${plural(mine.length, "volume")}` : "Own this series?"}</h3>
        ${m.volumes ? `<div class="vol-strip" aria-label="Volumes" style="margin-bottom:12px">${Array.from({ length: Math.min(m.volumes, 120) }, (_, i) => {
          const n = i + 1;
          const has = mine.some((it) => new RegExp(`(^|\\D)0*${n}(\\D|$)`).test(it.title));
          return has
            ? `<span class="own" title="Vol. ${n} (on your shelf)">${n}</span>`
            : `<a href="#find/${encodeURIComponent(m.title + " vol " + n)}" title="Find Vol. ${n}" style="text-decoration:none;color:inherit"><span>${n}</span></a>`;
        }).join("")}</div>` : ""}
        ${mine.length ? `<div class="rail" id="m-mine">${mine.map((i) => itemCard(i, prog[i.id])).join("")}</div>`
          : `<p class="muted" style="margin:0 0 12px">Add CBZ, PDF or EPUB files of volumes you own, link images on your own server, or record where you keep them.</p>`}
        ${unlinked.length ? `<details style="margin-top:12px"><summary style="cursor:pointer;font-size:14px;font-weight:500">Link volumes already in your library (${unlinked.length})</summary>
          <div class="list" style="margin-top:10px">${unlinked.slice(0, 20).map((i) => `<button class="row" type="button" data-link="${esc(i.id)}" style="grid-template-columns:44px minmax(0,1fr) auto">${coverHtml(coverSrc(i), i.title)}<div class="row-main"><strong>${esc(i.title)}</strong><span class="sub">${esc(i.series || "")}</span></div><span class="btn btn-sm">Link</span></button>`).join("")}</div></details>` : ""}
      </div>

      <div class="panel" style="margin-top:14px">
        <div class="section-head" style="margin-bottom:10px"><h3 class="h3" style="margin:0">Your reading progress</h3>${myProg ? `<button class="btn btn-sm btn-ghost" type="button" id="mp-clear">Clear</button>` : ""}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
          <select class="field" id="mp-status" style="width:auto" aria-label="Reading status">
            ${[["", "Not tracking"], ["CURRENT", "Reading"], ["COMPLETED", "Completed"], ["PLANNING", "Plan to read"], ["PAUSED", "Paused"], ["DROPPED", "Dropped"]].map(([k, l]) =>
              `<option value="${k}" ${(myProg?.status || "") === k ? "selected" : ""}>${l}</option>`).join("")}
          </select>
          <div style="display:inline-flex;align-items:center;gap:4px">
            <span class="muted" style="font-size:13px">Ch.</span>
            <button class="btn btn-sm" type="button" id="mp-cminus" aria-label="Decrease chapter">−</button>
            <input class="field" id="mp-ch" type="number" min="0" value="${myProg?.chapters ?? (tracking?.progress || 0)}" style="width:72px;text-align:center" aria-label="Chapters read">
            <button class="btn btn-sm" type="button" id="mp-cplus" aria-label="Increase chapter">+</button>
            ${m.chapters ? `<span class="muted" style="font-size:13px">/ ${m.chapters}</span>` : ""}
          </div>
          <div style="display:inline-flex;align-items:center;gap:4px">
            <span class="muted" style="font-size:13px">Vol.</span>
            <input class="field" id="mp-vol" type="number" min="0" value="${myProg?.volumes ?? (tracking?.progressVolumes || 0)}" style="width:64px;text-align:center" aria-label="Volumes read">
          </div>
          <select class="field" id="mp-score" style="width:auto" aria-label="Score">
            <option value="0">No score</option>
            ${[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => `<option value="${n}" ${(myProg?.score || 0) === n ? "selected" : ""}>★ ${n}/10</option>`).join("")}
          </select>
        </div>
      </div>

      <div class="panel" style="margin-top:14px"><div class="section-head" style="margin-bottom:10px"><h3 class="h3" style="margin:0">Copies you own elsewhere</h3></div><div id="m-copies">${copiesHtml(copies)}</div></div>

      ${m.characters?.length ? `<div class="section" style="margin-top:28px"><h3 class="h3" style="margin-bottom:12px">Characters</h3>
        <div class="rail">${m.characters.map((c) => `<a class="card" href="#manga/character/${c.id}">${coverHtml(c.image, c.name, { badge: c.role === "MAIN" ? "Main" : "" })}<span class="card-t">${esc(c.name)}</span><span class="card-m">${esc(c.native || c.role.toLowerCase())}</span></a>`).join("")}</div></div>` : ""}

      ${m.relations?.length ? `<div class="section" style="margin-top:28px"><h3 class="h3" style="margin-bottom:12px">Related series &amp; adaptations</h3>
        <div class="rail">${m.relations.map((r) => r.type === "MANGA"
          ? `<a class="card" href="#manga/${r.id}">${coverHtml(r.cover, r.title, { color: r.color, badge: REL_LABEL[r.relation] || r.relation })}<span class="card-t">${esc(r.title)}</span><span class="card-m">${esc([r.format, r.year].filter(Boolean).join(" · "))}</span></a>`
          : `<a class="card" href="https://anilist.co/anime/${r.id}" target="_blank" rel="noopener">${coverHtml(r.cover, r.title, { color: r.color, badge: REL_LABEL[r.relation] || r.relation })}<span class="card-t">${esc(r.title)}</span><span class="card-m">${esc([r.format || "Anime", r.year].filter(Boolean).join(" · "))}</span></a>`).join("")}</div></div>` : ""}

      ${official.length ? `<div class="section" style="margin-top:28px"><h3 class="h3" style="margin-bottom:10px">Buy or read officially</h3><div class="linkgrid">${official.map((l) => `<a class="btn" href="${esc(l.url)}" target="_blank" rel="noopener">${icon("globe")}${esc(l.site)} ↗</a>`).join("")}</div></div>` : ""}
      ${m.recommendations?.length ? `<div class="section" style="margin-top:32px"><h3 class="h3" style="margin-bottom:12px">If you like this</h3><div class="rail">${m.recommendations.map((r) => mangaCard(r, owned, wish)).join("")}</div></div>` : ""}
    </div></div>`;

  const imp = async () => (await import("./link.js")).openImport(null, { link: { anilistId: m.id, title: m.title, cover: m.cover, color: m.color }, series: m.title });
  $("#m-add", view).onclick = imp;
  $("#m-read", view)?.addEventListener("click", async () => {
    const next = mine.find((i) => progressPct(prog[i.id]) < 100) || mine[0];
    openItem(next);
  });
  $("#m-copy", view).onclick = () => editCopy(key, null, () => renderDetail(view, id));
  $("#m-wish", view).onclick = async () => {
    const list = await kvGet("wishlist", []);
    const i = list.findIndex((w) => w.id === m.id);
    if (i >= 0) { list.splice(i, 1); toast("Removed from your wishlist."); }
    else { list.unshift({ id: m.id, title: m.title, cover: m.cover, color: m.color, volumes: m.volumes, status: m.status, country: m.country, links: official, added: Math.floor(Date.now() / 1000) }); toast(`Added ${m.title} to your wishlist.`, { action: "View", onAction: () => (location.hash = "library/wishlist") }); }
    kvSet("wishlist", list);
    renderDetail(view, id);
  };
  $("#m-compare", view).onclick = () => {
    const cm = modal({
      title: `Compare “${m.title}”`,
      body: `<form id="cmp-f" style="display:flex;gap:8px;margin-bottom:14px"><input class="field" id="cmp-q" placeholder="Search another manga to compare…" style="flex:1" autofocus><button class="btn btn-accent">Search</button></form><div id="cmp-out"><p class="muted">Pick any series to compare scores, length, genres and popularity side-by-side.</p></div>`,
    });
    const out = $("#cmp-out", cm.root);
    const showDiff = (b) => {
      const shared = (m.genres || []).filter((g) => (b.genres || []).includes(g));
      const row = (label, va, vb) => `<tr><td style="padding:7px 8px;color:var(--muted);font-size:12.5px">${label}</td><td style="padding:7px 8px;font-weight:600">${esc(String(va ?? "—"))}</td><td style="padding:7px 8px;font-weight:600">${esc(String(vb ?? "—"))}</td></tr>`;
      out.innerHTML = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px">
          <div style="display:flex;gap:10px;align-items:center">${coverHtml(m.cover, m.title, { color: m.color })}<strong>${esc(m.title)}</strong></div>
          <div style="display:flex;gap:10px;align-items:center">${coverHtml(b.cover, b.title, { color: b.color })}<a href="#manga/${b.id}" data-cmp-go><strong>${esc(b.title)}</strong></a></div>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:13.5px">
          ${row("Origin", ORIGIN[m.country] || m.format, ORIGIN[b.country] || b.format)}
          ${row("Status", STATUS[m.status] || m.status, STATUS[b.status] || b.status)}
          ${row("Year", m.year || "—", b.year || "—")}
          ${row("Volumes", m.volumes || "—", b.volumes || "—")}
          ${row("Chapters", m.chapters || "—", b.chapters || "—")}
          ${row("Score", m.score ? m.score + "%" : "—", b.score ? b.score + "%" : "—")}
          ${row("Readers", m.popularity?.toLocaleString() || "—", b.popularity?.toLocaleString() || "—")}
          ${row("Favourites", m.favourites?.toLocaleString() || "—", b.favourites?.toLocaleString() || "—")}
        </table>
        <p class="muted" style="margin:12px 0 0;font-size:13px"><strong>Shared genres:</strong> ${shared.length ? shared.map(esc).join(", ") : "None"}</p>`;
      $("[data-cmp-go]", out)?.addEventListener("click", () => cm.close());
    };
    $("#cmp-f", cm.root).onsubmit = async (e) => {
      e.preventDefault();
      const q = $("#cmp-q", cm.root).value.trim(); if (!q) return;
      out.innerHTML = `<p class="status">Searching…</p>`;
      try {
        const d = await api("manga?perPage=6&q=" + encodeURIComponent(q));
        if (!d.results?.length) { out.innerHTML = `<p class="muted">Nothing found.</p>`; return; }
        out.innerHTML = `<div class="list">${d.results.map((r, i) => `<button type="button" class="row" data-pick="${i}" style="grid-template-columns:42px 1fr auto">${coverHtml(r.cover, r.title, { color: r.color })}<div class="row-main"><strong>${esc(r.title)}</strong><span class="sub">${esc([r.year, r.score ? r.score + "%" : ""].filter(Boolean).join(" · "))}</span></div><span class="btn btn-sm">Compare</span></button>`).join("")}</div>`;
        $$("[data-pick]", out).forEach((btn) => (btn.onclick = () => showDiff(d.results[+btn.dataset.pick])));
      } catch (err) { out.innerHTML = `<p class="status err">${esc(err.message)}</p>`; }
    };
  };
  $("#m-list", view).onclick = async () => {
    const lists = await kvGet("mangaLists", []);
    const slim = { id: m.id, title: m.title, cover: m.cover, color: m.color, year: m.year, status: m.status, score: m.score, country: m.country, format: m.format };
    const mod = modal({
      title: `Add “${m.title}” to a list`,
      body: `<div id="al-rows" style="display:grid;gap:8px;margin-bottom:12px">${lists.map((l, idx) => {
        const has = l.items.some((x) => x.id === m.id);
        return `<button type="button" class="row" data-tgl="${idx}" style="grid-template-columns:1fr auto;padding:10px 12px"><strong>${esc(l.name)}</strong><span class="pill ${has ? "completed" : ""}">${has ? "✓ Added" : "Add"}</span></button>`;
      }).join("") || `<p class="muted" style="margin:0">No custom lists yet.</p>`}</div>
      <div style="display:flex;gap:8px"><input class="field" id="al-new" placeholder="Create new list…" style="flex:1"><button class="btn btn-accent" type="button" id="al-create">Create &amp; add</button></div>`,
    });
    $("#al-rows", mod.root).onclick = async (e) => {
      const b = e.target.closest("[data-tgl]"); if (!b) return;
      const l = lists[+b.dataset.tgl];
      const idx = l.items.findIndex((x) => x.id === m.id);
      if (idx >= 0) { l.items.splice(idx, 1); toast(`Removed from “${l.name}”.`); }
      else { l.items.unshift(slim); toast(`Added to “${l.name}”.`); }
      await kvSet("mangaLists", lists);
      mod.close();
    };
    $("#al-create", mod.root).onclick = async () => {
      const name = $("#al-new", mod.root).value.trim(); if (!name) return;
      lists.unshift({ id: "ml-" + Date.now(), name, items: [slim] });
      await kvSet("mangaLists", lists);
      mod.close();
      toast(`Created “${name}” and added ${m.title}.`);
    };
  };
  const saveProg = async () => {
    const st = $("#mp-status", view).value || "CURRENT";
    const ch = Math.max(0, Number($("#mp-ch", view).value) || 0);
    const vol = Math.max(0, Number($("#mp-vol", view).value) || 0);
    const sc = Number($("#mp-score", view).value) || 0;
    allLocalProg[m.id] = { id: m.id, title: m.title, cover: m.cover, color: m.color, totalChapters: m.chapters, country: m.country, status: st, chapters: ch, volumes: vol, score: sc, updated: Date.now() };
    await kvSet("mangaProgress", allLocalProg);
    toast("Progress saved.");
  };
  $("#mp-status", view).onchange = async () => {
    if (!$("#mp-status", view).value) { delete allLocalProg[m.id]; await kvSet("mangaProgress", allLocalProg); renderDetail(view, id); }
    else saveProg();
  };
  $("#mp-ch", view).onchange = saveProg;
  $("#mp-vol", view).onchange = saveProg;
  $("#mp-score", view).onchange = saveProg;
  $("#mp-cminus", view).onclick = () => { const el = $("#mp-ch", view); el.value = Math.max(0, (Number(el.value) || 0) - 1); saveProg(); };
  $("#mp-cplus", view).onclick = () => { const el = $("#mp-ch", view); el.value = (Number(el.value) || 0) + 1; saveProg(); };
  $("#mp-clear", view)?.addEventListener("click", async () => { delete allLocalProg[m.id]; await kvSet("mangaProgress", allLocalProg); toast("Progress cleared."); renderDetail(view, id); });
  $("#m-copies", view).onclick = (e) => { const b = e.target.closest("[data-copy]"); if (b) editCopy(key, copies.find((c) => c.id === b.dataset.copy), () => renderDetail(view, id)); };
  const mineRail = $("#m-mine", view); if (mineRail) wireItems(mineRail, () => renderDetail(view, id));
  $$("[data-link]", view).forEach((b) => (b.onclick = async () => {
    const it = lib.items.find((i) => i.id === b.dataset.link);
    it.link = { anilistId: m.id, title: m.title, cover: m.cover, color: m.color };
    if (!it.series || it.series === it.title) it.series = m.title;
    await saveItem(it);
    toast(`Linked “${it.title}”.`); renderDetail(view, id);
  }));
}
