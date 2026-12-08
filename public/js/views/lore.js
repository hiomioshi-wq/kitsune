// The Originals fan wiki: every Kitsune Original, Blackwood episode, Incarnate book and Backrooms script,
// with character pages, episode guides, songs, places, quotes and timelines.
// Hand-written articles live in lore-curated.js; everything measurable comes from originals/lore-data.json.
import { $, $$, esc, icon, toast } from "../util.js";
import { setCrumbs } from "../main.js";
import { isKids, lsPrefix } from "../profiles.js";
import { lib, coverSrc, allProgress } from "../store.js";
import { openItem } from "./common.js";
import { SERIES_LORE, CHARACTERS, CONCEPTS, TIMELINES, WORK_LORE, CROSS_LINKS } from "../lore-curated.js";

const NOISE = new Set(["MAGIC PICTURE", "MISTMOTH", "MISTMOTHS", "REMEMBERERS", "SEAM", "DOCTOR", "TENANT", "BACKROOMS", "FRONTROOMS", "PARTYGOERS", "COAT CHECK", "PRINCIPAL", "FRESHMAN", "STUDENT", "STUDENT 1", "STUDENT 2", "STUDENT 3", "PROFESSOR", "GHOST", "WOMAN", "MAN", "GIRL", "BOY", "CHILD", "WAITER", "WAITRESS", "SALES ASSOCIATE", "YOUNG MAN", "FRIEND", "A STUDENT", "ANOTHER ALUMNUS", "CRUNCH", "POP", "DENNY", "BIRD", "VOICE", "RADIO", "PHONE", "TV", "NURSE", "COP", "GUARD", "TWENTY", "HORSEMAN", "SOUND", "COURIER", "TITLE", "SCREEN"]);
const NEWEST = ["lv-hp-ep64", "lv-hp-ep63", "lv-hp-ep62", "lv-hp-ep61", "lv-hp-ep60", "lv-hp-ep59", "lv-hp-ep58", "lv-hp-ep57", "lv-hp-ep56", "lv-hp-ep55", "lv-hp-ep54", "lv-hp-ep53", "lv-hp-ep52", "lv-hp-ep51", "lv-hp-ep50", "lv-hp-ep49", "lv-hp-ep48", "lv-hp-ep47", "lv-hp-ep46", "lv-hp-ep45", "lv-hp-ep44", "lv-hp-ep43", "lv-hp-ep42", "lv-hp-ep41", "lv-hp-ep40", "lv-hp-ep39", "lv-hp-ep38", "lv-hp-ep37", "lv-hp-ep36", "lv-hp-ep35", "lv-hp-ep34", "lv-hp-ep33", "lv-hp-ep32", "lv-hp-ep31", "lv-hp-ep30", "lv-hp-ep29", "lv-hp-ep28", "lv-hp-ep27", "lv-hp-ep26", "lv-hp-ep25", "lv-hp-ep24", "lv-hp-ep23", "lv-hp-ep22", "lv-hp-ep21", "lv-hp-ep20", "lv-hp-ep19", "lv-hp-ep18", "lv-hp-ep17", "lv-hp-ep16", "calypso-after-the-storm-ep08", "calypso-after-the-storm-ep07", "calypso-after-the-storm-ep06", "incarnate-afterlight-ep13", "incarnate-afterlight-ep12", "incarnate-afterlight-ep11", "undertone-ep06", "undertone-ep05", "undertone-ep04", "mn-ep21", "mn-ep20", "mn-ep19", "backrooms-after-hours-ep70", "backrooms-after-hours-ep69", "backrooms-after-hours-ep68", "backrooms-after-hours-ep67", "backrooms-after-hours-ep66", "backrooms-after-hours-ep65", "backrooms-after-hours-ep64", "backrooms-after-hours-ep63", "backrooms-after-hours-ep62", "incarnate-afterlight-ep08", "incarnate-afterlight-ep09", "incarnate-afterlight-ep10", "backrooms-after-hours-ep59", "backrooms-after-hours-ep60", "backrooms-after-hours-ep61", "backrooms-after-hours-ep56", "backrooms-after-hours-ep57", "backrooms-after-hours-ep58", "backrooms-after-hours-ep47", "backrooms-after-hours-ep48", "backrooms-after-hours-ep49", "incarnate-afterlight-ep05", "incarnate-afterlight-ep06", "incarnate-afterlight-ep07", "backrooms-after-hours-ep35", "backrooms-after-hours-ep36", "backrooms-after-hours-ep37", "incarnate-afterlight-ep02", "incarnate-afterlight-ep03", "incarnate-afterlight-ep04", "backrooms-after-hours-ep32", "backrooms-after-hours-ep33", "backrooms-after-hours-ep34", "kitsune-convergence-ep12", "kitsune-convergence-ep13", "kitsune-convergence-ep14", "kitsune-convergence-ep09", "kitsune-convergence-ep10", "kitsune-convergence-ep11", "kitsune-convergence-ep06", "kitsune-convergence-ep07", "kitsune-convergence-ep08", "kitsune-convergence-ep03", "kitsune-convergence-ep02", "calypso-after-the-storm-ep05", "backrooms-after-hours-ep04", "incarnate-afterlight-ep01", "bw-ep71", "bw-ep52", "every-door-at-once-ep04", "mn-ep16", "lv-hp-ep01", "every-door-at-once-ep01", "the-rain-appeal-ep01", "the-vow-auditor-ep03", "call-sheet-zero-ep03", "the-vow-auditor-ep01", "call-sheet-zero-ep01", "dead-letter-lease-ep01", "last-save-lunch-ep01", "undertone-ep03", "undertone-ep02", "undertone-ep01", "mn-ep09", "mn-ep08", "mn-ep07", "cal-dry-land", "cal-the-passenger-list", "cal-one-way-fare", "cal-the-print-room", "cal-terms-of-service", "cal-open-tab", "bw-ep44", "bw-ep43", "bw-ep42", "bw-ep41", "bw-ep40", "bw-ep39", "bw-ep38", "inc-soundings", "inc-second-hinge", "inc-errata", "inc-empty-bowl", "br-ep2", "inc-b2", "bw-noncanon-want", "bw-ep22", "bw-ep21", "bw-sasha", "bw-lux-velvette", "bw-ep20", "bw-kevin-slides-4", "bw-kevin-slides-3", "bw-kevin-slides-2", "bw-kevin-slides-1", "bw-ep19"];
const SERIES_ORDER = ["kitsune", "every-door-at-once", "the-rain-appeal", "the-vow-auditor", "call-sheet-zero", "dead-letter-lease", "last-save-lunch", "undertone", "lux-velvette", "blackwood", "madison-nomad", "incarnate", "calypso", "backrooms", "cinderbell", "bureau", "dreadco", "midnight-switchboard", "borrowed-hours", "low-water-cinema", "hollow-pine-post", "lake-library", "the-night-bridge"];
let DATA = null, dataForKids = null;
const slug = (s) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 60);
const pretty = (s) => s.toLowerCase().replace(/(^|[\s\-(])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\bMeg\b/, "M.E.G.");
const fmt = (n) => Number(n || 0).toLocaleString();

async function load() {
  const kids = isKids();
  if (DATA && dataForKids === kids) return DATA;
  const r = await fetch("/originals/lore-data.json");
  if (!r.ok) throw new Error("Wiki index unavailable");
  const d = await r.json();
  d.series = d.series.filter((s) => !(kids && s.mature)).sort((a, b) => {
    const ia = SERIES_ORDER.indexOf(a.id), ib = SERIES_ORDER.indexOf(b.id);
    return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || a.title.localeCompare(b.title);
  });
  const ok = new Set(d.series.map((s) => s.id));
  d.works = d.works.filter((w) => ok.has(w.series));
  d.musicCues = (d.musicCues || []).filter((cue) => ok.has(cue.series));
  // Coverage cards follow the visible catalogue, including in child profiles.
  // The JSON summary is global, so recompute its work counts after filtering.
  d.processing = {
    ...(d.processing || {}),
    readableWorks: d.works.filter((w) => w.sourceStatus === "ok").length,
    expectedTextWorks: d.works.filter((w) => !!w.file).length,
    missingWorks: d.works.filter((w) => ["missing", "empty", "unreadable"].includes(w.sourceStatus)).length,
    partialWorks: d.works.filter((w) => w.processing?.indexQuality === "partial").length,
    processedLines: d.works.reduce((n, w) => n + (w.processing?.lines || 0), 0),
    parserLines: d.works.reduce((n, w) => n + (w.processing?.parserLines || 0), 0),
    recoveredLineBreaks: d.works.reduce((n, w) => n + Math.max(0, (w.processing?.parserLines || 0) - (w.processing?.lines || 0)), 0),
    worksWithRecoveredLineBreaks: d.works.filter((w) => (w.processing?.parserLines || 0) > (w.processing?.lines || 0)).length,
  };
  d.work = Object.fromEntries(d.works.map((w) => [w.id, w]));
  // characters: measured ones plus every hand-written one
  const chars = new Map();
  for (const c of d.characters) { if (!ok.has(c.series) || NOISE.has(c.name) || /^(STUDENT|PROFESSOR|GHOST|M\.E\.G\.) /.test(c.name)) continue; chars.set(c.series + ":" + c.slug, { ...c, key: c.series + ":" + c.slug }); }
  for (const [key, cur] of Object.entries(CHARACTERS)) {
    const [sid, sl] = key.split(":"); if (!ok.has(sid)) continue;
    const base = chars.get(key) || { series: sid, slug: sl, name: cur.title.toUpperCase(), lines: 0, works: [], quotes: [], songs: [], related: [], appearances: 0 };
    chars.set(key, { ...base, key, cur });
  }
  for (const w of d.works) {
    const curatedNames = new Set(Object.entries(CHARACTERS).filter(([key]) => key.startsWith(w.series + ":")).flatMap(([, c]) => [c.title, ...(c.aka || [])].map((n) => n.toLowerCase())));
    for (const x of w.cast || []) if ((x.mentions || curatedNames.has(x.name.toLowerCase())) && !NOISE.has(x.name)) {
      const sl = slug(x.name), key = w.series + ":" + sl;
      if (!chars.has(key)) chars.set(key, { series: w.series, slug: sl, name: x.name, lines: 0, mentions: x.lines || 1, works: [{ id: w.id, mentions: x.lines || 1 }], quotes: [], songs: [], related: [], appearances: 1 });
    }
  }
  d.chars = chars;
  d.charList = [...chars.values()].sort((a, b) => !!b.cur - !!a.cur || (b.lines + (b.mentions || 0)) - (a.lines + (a.mentions || 0)));
  d.concepts = CONCEPTS.filter((c) => ok.has(c.id.split(":")[0])).map((c) => ({ ...c, series: c.id.split(":")[0], slug: c.id.split(":")[1] }));
  d.songList = d.songs.filter((s) => ok.has(s.series)).map((s, i) => ({ ...s, n: i, slug: slug(s.title) + "-" + i }));
  d.songByOccurrence = new Map(d.songList.filter((song) => song.occurrence).map((song) => [`${song.work}:${song.occurrence}`, song]));
  d.placeList = d.places.filter((p) => ok.has(p.series));
  const tracks = new Map();
  const normalizeCredit = (value) => value.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
  const artistsByTitle = new Map();
  for (const cue of d.musicCues) {
    if (!cue.artist) continue;
    const title = normalizeCredit(cue.title);
    if (!artistsByTitle.has(title)) artistsByTitle.set(title, new Map());
    artistsByTitle.get(title).set(normalizeCredit(cue.artist), cue.artist);
  }
  d.musicCues.forEach((cue) => {
    const credits = artistsByTitle.get(normalizeCredit(cue.title));
    const artist = cue.artist || (credits?.size === 1 ? credits.values().next().value : "");
    const identity = cue.title === "Instrumental cue" ? ["score", cue.kind, cue.description] : ["track", cue.title, artist];
    const key = JSON.stringify(identity.map(normalizeCredit));
    if (!tracks.has(key)) tracks.set(key, { title: cue.title, artist, cues: [] });
    tracks.get(key).cues.push(cue);
  });
  d.musicTracks = [...tracks.values()].map((track, i) => ({ ...track, slug: `${slug(track.title + " " + (track.artist || "score"))}-${i}` }));
  const trackByCue = new Map();
  for (const track of d.musicTracks) for (const cue of track.cues) { cue.trackSlug = track.slug; trackByCue.set(cueKey(cue.work, cue), track.slug); }
  for (const work of d.works) for (const cue of work.musicCues || []) cue.trackSlug = trackByCue.get(cueKey(work.id, cue)) || "";
  DATA = d;
  dataForKids = kids;
  return d;
}
const seriesOf = (d, id) => d.series.find((s) => s.id === id);
const seriesLogo = (id) => ({ "the-rain-appeal": "rain-appeal", "the-vow-auditor": "vow-auditor", "the-night-bridge": "night-bridge", blackwood: "blackwood-university" }[id] || id);
const seriesLogoTag = (id, title, cls = "") => `<img class="lw-series-logo ${cls}" src="/originals/series-logos/${seriesLogo(id)}.png" alt="${esc(title)} logo" loading="lazy" onerror="this.hidden=true">`;
const charHref = (c) => `#lore/c/${c.series}/${c.slug}`;
function characterScenesHref(character, { partner = "", work = "", text = "", page = 0 } = {}) {
  const base = charHref(character) + "/scenes";
  if (!partner && !work && !text && !page) return base;
  return `${base}/${encodeURIComponent(partner)}/${encodeURIComponent(work)}/${encodeURIComponent(text)}/${page + 1}`;
}
function characterDialogueHref(character, { work = "", text = "", page = 0, whole = false, scene = "" } = {}) {
  const parts = [work, text, page ? String(page + 1) : "", whole ? "whole" : "", scene];
  while (parts.length && !parts.at(-1)) parts.pop();
  return charHref(character) + "/dialogue" + (parts.length ? "/" + parts.map(encodeURIComponent).join("/") : "");
}
const charName = (c) => c.cur?.title || pretty(c.name);
const workHref = (id) => `#lore/w/${encodeURIComponent(id)}`;
const trackHref = (slug0) => `#lore/track/${slug0}`;
const sceneSearchHref = (query, series) => `#lore/search/${encodeURIComponent(query)}/${encodeURIComponent(series)}/scene/1`;
const cueKey = (id, cue) => `${id}:${cue.line}:${cue.column || 0}`;
const songForWork = (d, work, song) => d.songByOccurrence.get(`${work}:${song.occurrence}`) ||
  d.songList.find((entry) => entry.work === work && entry.title === song.title);
const sourceLines = ({ line, endLine }) => !line ? "" : endLine > line ? `Lines ${fmt(line)} to ${fmt(endLine)}` : `Line ${fmt(line)}`;
const scenePositionKey = ({ line, column }) => `${line}-${column || 1}`;
function sourceHref(id, line, column = 1, query = "", { open = false, scope = "", whole = false, scene = "" } = {}) {
  const base = `#lore/source/${encodeURIComponent(id)}/${line}/${column}`;
  if (scene) return `${base}/${encodeURIComponent(query)}/${open ? "matches" : "read"}/${scope || "all"}/${whole ? "whole" : "partial"}/${scene}`;
  if (!query) return base;
  const path = base + "/" + encodeURIComponent(query);
  if (!open && !scope && !whole) return path;
  return path + (open ? "/matches" : "/read") + (scope || whole ? "/" + (scope || "all") : "") + (whole ? "/whole" : "");
}
function sourceDialogueHref(base, state) {
  if (!state) return base;
  const parts = [state.speaker, state.text, state.page];
  return base + "/dialogue/" + parts.map((value) => encodeURIComponent(String(value))).join("/");
}
const canViewSource = (work) => work?.sourceStatus === "ok" &&
  Array.isArray(work.searchOffsets) && typeof work.searchLineLengths === "string" &&
  (!work.release || Date.parse(work.release) <= Date.now()) &&
  /^\/originals\/[\w./-]+\.txt$/i.test(work.file || "") && !work.file.split("/").includes("..");
const releaseLabel = (work) => {
  if (!work?.release) return "Released";
  const date = new Date(`${work.release}T00:00:00Z`);
  if (Number.isNaN(date.valueOf())) return `Date unclear: ${work.release}`;
  return date.valueOf() > Date.now() ? `Scheduled · ${date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}` : "Released";
};
const indexLabel = (work) => ({
  ok: work.processing?.indexQuality === "partial" ? "Partial extraction" : work.processing?.indexQuality === "thin" ? "Short source" : "Indexed",
  pending: "Awaiting scheduled release",
  missing: "Source missing",
  empty: "Empty source",
  unreadable: "Unreadable source",
  "no-text-file": work.kind === "manga" ? "Image only" : "No text file",
})[work.sourceStatus] || "Not indexed";
const placeSlug = (d, sid, name) => d.placeList.find((p) => p.series === sid && p.name === name)?.slug || slug(name);

const originalItem = (item) => item && (item.tags?.includes("kitsune originals") || /Kitsune Original/i.test(item.origin || "") || /^orig-/.test(item.id));
const originalItems = () => lib.items.filter(originalItem);
const tidy = (s) => String(s || "").toLowerCase().replace(/[·:,.!?'"“”‘’]/g, " ").replace(/\s+/g, " ").trim();
function libraryMatch(w) {
  const target = tidy(w.title);
  return originalItems().find((item) => { const title = tidy(item.title); return title === target || title.includes(target) || target.includes(title); });
}
function librarySeriesItems(s) {
  const target = tidy(s.title);
  return originalItems().filter((item) => { const name = tidy(item.series || item.title); return name === target || name.includes(target) || target.includes(name); });
}
function readerButton(item) {
  return item ? '<button class="btn btn-sm btn-accent lw-read" type="button" data-open-original="' + esc(item.id) + '">' + icon("book") + 'Read in Kitsune</button>' : "";
}
function wireReaderButtons(view) {
  view.addEventListener("click", (e) => { const b = e.target.closest("[data-open-original]"); if (!b) return; e.preventDefault(); const item = lib.items.find((x) => x.id === b.dataset.openOriginal); if (item) openItem(item); });
}

// ---------- tiny markup: paragraphs, lists, **bold**, *italic*, [[series:slug|text]] ----------
function md(d, text) {
  const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
    .replace(/\[\[([a-z0-9-]+):([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (m, sid, sl, label) => {
      const key = sid + ":" + sl, c = d.chars.get(key), k = d.concepts.find((x) => x.id === key);
      const href = c ? charHref(c) : k ? `#lore/p/${sid}/${sl}` : null, text = label || (c ? charName(c) : k ? k.title : sl);
      return href ? `<a href="${href}" class="lw-link">${esc(text)}</a>` : `<span class="lw-red" title="No article yet">${esc(text)}</span>`;
    });
  return text.split(/\n{2,}/).map((block) => {
    const lines = block.split("\n");
    if (lines.every((l) => /^- /.test(l))) return `<ul>${lines.map((l) => `<li>${inline(l.slice(2))}</li>`).join("")}</ul>`;
    return `<p>${lines.map(inline).join("<br>")}</p>`;
  }).join("");
}
const infobox = (title, img, rows) => `<aside class="lw-info"><h3>${esc(title)}</h3>${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : ""}<dl>${rows.filter((r) => r && r[1] != null && r[1] !== "").map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join("")}</dl></aside>`;
const chips = (list) => `<div class="lw-chips">${list.join("")}</div>`;
const charChip = (d, c) => `<a class="lw-chip" href="${charHref(c)}">${c.cur ? "★ " : ""}${esc(charName(c))}</a>`;

function shell(view, crumbs, body, side = "") {
  setCrumbs([["Originals wiki", "lore"], ...crumbs]);
  view.innerHTML = `<div class="page lw">
    <form class="lw-search" id="lw-sf"><a class="lw-logo" href="#lore" style="color:inherit;text-decoration:none">${icon("book")} <strong>Originals wiki</strong></a><input class="field" id="lw-q" type="search" placeholder="Search characters, episodes, songs, places…" aria-label="Search the wiki"><button class="btn">${icon("search")}</button></form>
    <div class="lw-body"><article class="lw-main">${body}</article>${side ? `<div class="lw-side">${side}</div>` : ""}</div></div>`;
  $("#lw-sf", view).onsubmit = (e) => { e.preventDefault(); const q = $("#lw-q", view).value.trim(); if (q) location.hash = "lore/search/" + encodeURIComponent(q); };
}

export async function render(view, _name, params = []) {
  view.innerHTML = `<div class="page"><p class="status">Opening the wiki…</p></div>`;
  let d; try { d = await load(); } catch { view.innerHTML = `<div class="page"><p class="status">The wiki couldn't load.</p></div>`; return; }
  if (!view.isConnected) return;
  const [kind, a, b, c, query] = params;
  if (kind === "s") return seriesPage(view, d, a);
  if (kind === "c") return charPage(view, d, a, b, c === "scenes" ? {
    partner: query, work: params[5], text: params[6], page: Math.max(0, (parseInt(params[7], 10) || 1) - 1),
  } : null, c === "dialogue" ? { work: query, text: params[5], page: params[6], whole: params[7] === "whole", scene: params[8] } : null);
  if (kind === "w") return workPage(view, d, a);
  if (kind === "source") return sourcePage(view, d, a, b, c, query, params[5] === "matches", params[6], params[7] === "whole", params[8],
    params[9] === "dialogue" ? { speaker: params[10], text: params[11], page: params[12] } : null);
  if (kind === "bookmarks") return bookmarksPage(view, d, a);
  if (kind === "p") return conceptPage(view, d, a, b);
  if (kind === "song") return songPage(view, d, a);
  if (kind === "track") return trackPage(view, d, a);
  if (kind === "cat") return categoryPage(view, d, a, b);
  if (kind === "reading") return readingPage(view, d);
  if (kind === "queue") return queuePage(view, d);
  if (kind === "search") return searchPage(view, d, a, b, c, query, params[5], params[6] === "whole", params[7]);
  if (kind === "stats") return statsPage(view, d);
  if (kind === "coverage") return coveragePage(view, d);
  if (kind === "chapters") return chapterDirectory(view, d, params.slice(1));
  if (kind === "scenes") return sceneDirectory(view, d, params.slice(1));
  if (kind === "crossovers") return crossoversPage(view, d);
  if (kind === "random") { const pool = d.charList.filter((c) => c.cur); const c = pool[Math.floor(Math.random() * pool.length)]; location.replace("#" + charHref(c).slice(1)); return; }
  if (kind === "random-work") { const pool = d.works.filter((w) => WORK_LORE?.[w.id]); const w = (pool.length ? pool : d.works)[Math.floor(Math.random() * (pool.length || d.works.length))]; location.replace("#" + workHref(w.id).slice(1)); return; }
  return homePage(view, d);
}

// ---------- home ----------
function homePage(view, d) {
  const totalWords = d.series.reduce((n, s) => n + (s.words || 0), 0);
  const curated = d.charList.filter((c) => c.cur);
  const guideCount = d.works.filter((w) => WORK_LORE?.[w.id]).length;
  const featured = curated[(new Date().getDate() * 7) % curated.length];
  const shelf = originalItems().slice().sort((a, b) => (b.added || 0) - (a.added || 0)).slice(0, 12);
  const shelfHtml = shelf.length ? '<section class="lw-library"><h2 class="lw-h2">Your Originals shelf</h2><p class="muted">The wiki stays connected to the reader. Continue a chapter or open any built-in story directly from its canon archive.</p><div class="lw-grid">' + shelf.map((item) => '<div class="lw-card"><img src="' + esc(coverSrc(item) || "") + '" alt="" loading="lazy"><strong>' + esc(item.title) + '</strong><small>' + esc(item.series || "Kitsune Original") + '</small><button class="btn btn-sm lw-read" type="button" data-open-original="' + esc(item.id) + '">Read</button></div>').join("") + '</div></section>' : "";
  const body = `<header class="lw-hero"><h1 class="feature-logo-heading"><img class="feature-logo" width="512" height="198" src="/originals/feature-logos/wiki.png" alt="The Originals wiki"></h1><p class="lede">An in-depth fan wiki for every Kitsune Original: ${fmt(d.works.length)} works (${fmt(totalWords)} words), ${fmt(d.charList.length)} characters (${fmt(curated.length)} curated articles, ${fmt(guideCount)} episode &amp; story guides), ${fmt(d.songList.length)} original songs, ${fmt((d.musicCues || []).length)} score cues and ${fmt(d.placeList.length + d.concepts.length)} places and ideas, measured from the texts themselves.</p>
      <div class="lw-tools"><a class="btn" href="#lore/random">${icon("star")}Random character</a><a class="btn" href="#lore/random-work">${icon("book")}Random episode/book</a><a class="btn" href="#lore/queue">My reading queue</a><a class="btn" href="#lore/scenes">Scene directory</a><a class="btn" href="#lore/chapters">Prose section directory</a><a class="btn" href="#lore/cat/all/songs">${icon("headphones")}All music</a><a class="btn" href="#lore/crossovers">${icon("link")}Crossovers</a><a class="btn" href="#lore/coverage">Index coverage</a><a class="btn" href="#lore/stats">${icon("chart")}Statistics</a><a class="btn" href="#books/free">${icon("book")}Read the Originals</a></div></header>
    <h2 class="lw-h2">Series</h2><div class="lw-portals">${d.series.map((s) => { const w = d.works.find((x) => x.series === s.id); return `<a class="lw-portal" href="#lore/s/${s.id}"><img src="${esc(w?.cover || "")}" alt="" loading="lazy"><span><strong>${esc(s.title)}</strong><small>${esc(SERIES_LORE[s.id]?.tagline || s.blurb || "")}</small>${seriesLogoTag(s.id, s.title)}<em>${fmt(s.works)} works · ${fmt(s.words)} words${s.mature ? " · mature" : ""}</em></span></a>`; }).join("")}</div>
    ${featured ? `<h2 class="lw-h2">Featured article</h2><div class="lw-featured"><a href="${charHref(featured)}"><strong>${esc(charName(featured))}</strong></a> · <span class="muted">${esc(seriesOf(d, featured.series)?.title || "")}</span>${md(d, (featured.cur.sections[0]?.b || "").split("\n\n")[0])}<a class="btn btn-sm" href="${charHref(featured)}">Read more</a></div>` : ""}
    <h2 class="lw-h2">Newest works</h2><div class="lw-grid">${NEWEST.map((id) => d.work[id]).filter(Boolean).map((w) => `<a class="lw-card" href="${workHref(w.id)}"><img src="${esc(w.cover || "")}" alt="" loading="lazy"><strong>${esc(w.title)}</strong><small>${esc(seriesOf(d, w.series)?.title || "")}</small></a>`).join("")}</div>
    <h2 class="lw-h2">Most-heard voices</h2>${chips(d.charList.filter((c) => c.lines).sort((a, b) => b.lines - a.lines).slice(0, 24).map((c) => charChip(d, c)))}
    <h2 class="lw-h2">Notable places &amp; ideas</h2>${chips(d.concepts.slice(0, 28).map((c) => `<a class="lw-chip" href="#lore/p/${c.series}/${c.slug}">${c.kind === "place" ? "⌂" : "✦"} ${esc(c.title)}</a>`))}
    <h2 class="lw-h2">Browse</h2><div class="lw-cats">${d.series.map((s) => `<div><h4>${esc(s.title)}</h4><a href="#lore/cat/${s.id}/characters">Characters</a> · <a href="#lore/cat/${s.id}/works">Episodes &amp; books</a> · <a href="#lore/cat/${s.id}/places">Places &amp; ideas</a>${d.songList.some((x) => x.series === s.id) || (d.musicCues || []).some((x) => x.series === s.id) ? ` · <a href="#lore/cat/${s.id}/songs">Music</a>` : ""}</div>`).join("")}</div>`;
  shell(view, [], body);
  const hero = $(".lw-hero", view);
  $(".lw-tools", view)?.insertAdjacentHTML("afterbegin", '<a class="btn" href="#lore/reading">' + icon("book") + 'Reading dashboard</a>');
  $(".lw-tools", view)?.insertAdjacentHTML("afterbegin", '<a class="btn" href="#lore/bookmarks">Saved passages</a>');
  if (hero && shelfHtml) hero.insertAdjacentHTML("afterend", shelfHtml);
  const recent = visibleSourceProgress(d).slice(0, 3);
  if (hero && recent.length) hero.insertAdjacentHTML("afterend", sourceProgressSection(d, recent));
  wireReaderButtons(view);
}

async function readingPage(view, d) {
  const items = originalItems().slice().sort((a, b) => (a.series || "").localeCompare(b.series || "") || (Number(a.volume ?? 999999) - Number(b.volume ?? 999999)) || String(a.title).localeCompare(String(b.title), undefined, { numeric: true }));
  const progress = await allProgress();
  const pct = (item) => {
    const p = progress[item.id];
    return p && item.pages ? Math.max(0, Math.min(100, Math.round(((Number(p.pos || 0) + 1) / item.pages) * 100))) : 0;
  };
  const groups = new Map();
  for (const item of items) { const key = item.series || "Standalone Originals"; if (!groups.has(key)) groups.set(key, []); groups.get(key).push(item); }
  const rows = [...groups.entries()].map(([name, list]) => '<section class="lw-read-group" data-group="' + esc((name + " " + list.map((x) => x.title).join(" ")).toLowerCase()) + '"><div class="section-head"><h2 class="lw-h2">' + esc(name) + '</h2><span class="muted">' + list.length + ' chapter' + (list.length === 1 ? "" : "s") + '</span></div><div class="lw-read-list">' + list.map((item) => {
    const p = pct(item), state = p >= 100 ? "Finished" : p ? p + "% read" : "Unread";
    return '<div class="lw-read-row"><img src="' + esc(coverSrc(item) || "") + '" alt="" loading="lazy"><div><strong>' + esc(item.title) + '</strong><small>' + esc(state) + ' · ' + esc(String(item.pages || 0)) + ' pages</small><div class="lw-progress"><i style="width:' + p + '%"></i></div></div><button class="btn btn-sm ' + (p ? "btn-accent" : "") + ' lw-read" type="button" data-open-original="' + esc(item.id) + '">' + (p ? "Continue" : "Read") + '</button></div>';
  }).join("") + '</div></section>').join("");
  const body = '<h1 class="lw-title">Originals reading dashboard</h1><p class="lw-sub">Your chapter-by-chapter route through the Kitsune canon.</p><div class="lw-tools"><a class="btn" href="#lore">← Wiki home</a><input class="field" id="lw-reading-filter" type="search" placeholder="Filter series or chapters" style="min-width:240px"></div><div id="lw-reading-list">' + (rows || '<p class="muted">No Originals are on your shelf yet.</p>') + '</div>';
  shell(view, [["Reading dashboard", "lore/reading"]], body);
  $("#lw-reading-list", view).insertAdjacentHTML("beforebegin", '<div id="lw-source-history"></div>');
  const history = $("#lw-source-history", view);
  function drawHistory(focusIndex = null) {
    const entries = visibleSourceProgress(d);
    history.innerHTML = sourceProgressSection(d, entries, true);
    const buttons = $$("[data-forget-source]", history);
    for (const [index, button] of buttons.entries()) button.onclick = () => {
      const work = entries[index].work;
      if (writeSourceProgress(readSourceProgress().filter((entry) => entry.work !== work))) drawHistory(index);
      else toast("Could not remove the reading position on this device.");
    };
    if (focusIndex !== null) (buttons[Math.min(focusIndex, buttons.length - 1)] || $("#lw-reading-filter", view)).focus();
  }
  drawHistory();
  $("#lw-reading-filter", view)?.addEventListener("input", (e) => { const q = e.target.value.toLowerCase(); $$("#lw-reading-list [data-group]", view).forEach((x) => { x.hidden = q && !x.dataset.group.includes(q); }); });
  wireReaderButtons(view);
}

function queuePage(view, d) {
  const ids = readReadingQueue(), works = ids.map((id) => d.work[id]).filter(Boolean);
  const totalMinutes = works.reduce((sum, work) => sum + (Number(work.minutes) || 0), 0);
  const seriesOptions = [...new Set(works.map((work) => work.series).filter(Boolean))].map((sid) => `<option value="${esc(sid)}">${esc(seriesOf(d, sid)?.title || sid)}</option>`).join("");
  const body = `<h1 class="lw-title">My reading queue</h1><p class="lw-sub">A private, ordered list of Originals and episodes saved on this device.</p>
    <div class="lw-tools"><a class="btn" href="#lore">← Wiki home</a><a class="btn" href="#lore/reading">Reading dashboard</a>${works.length ? `<a class="btn btn-accent" href="${workHref(works[0].id)}">Read next</a><span class="lw-queue-summary">${fmt(works.length)} works · about ${fmt(totalMinutes)} minutes</span><button class="btn" type="button" id="lw-queue-export">Export queue</button><label class="btn" for="lw-queue-import">Import queue</label><input id="lw-queue-import" type="file" accept="application/json,.json" hidden><button class="btn" type="button" id="lw-queue-clear">Clear queue</button>` : '<label class="btn" for="lw-queue-import">Import queue</label><input id="lw-queue-import" type="file" accept="application/json,.json" hidden>'}</div>
    ${works.length ? `<div class="lw-queue-filters"><label>Find <input class="field" id="lw-queue-search" type="search" placeholder="Title or series"></label><label>Series <select class="field" id="lw-queue-series"><option value="">All series</option>${seriesOptions}</select></label><button class="btn" type="button" id="lw-queue-reset">Reset filters</button></div><ol class="lw-queue">${works.map((w, i) => `<li class="lw-queue-row" data-queue-text="${esc((w.title + " " + (seriesOf(d, w.series)?.title || "")).toLowerCase())}" data-queue-series="${esc(w.series || "")}"><span class="lw-queue-position">${i + 1}</span><div><a href="${workHref(w.id)}"><strong>${esc(w.title)}</strong></a><small>${esc(seriesOf(d, w.series)?.title || "")}${w.minutes ? ` · ${fmt(w.minutes)} min` : ""}</small></div><div class="lw-tools"><button class="btn btn-sm" type="button" data-queue-move="${i - 1}" ${i === 0 ? "disabled" : ""} aria-label="Move ${esc(w.title)} up">↑</button><button class="btn btn-sm" type="button" data-queue-move="${i + 1}" ${i === works.length - 1 ? "disabled" : ""} aria-label="Move ${esc(w.title)} down">↓</button><button class="btn btn-sm" type="button" data-queue-remove="${esc(w.id)}">Remove</button></div></li>`).join("")}</ol><p id="lw-queue-empty-filter" class="lw-note" hidden>No queue entries match those filters.</p>` : `<p class="lw-note">Your queue is empty. Open an episode or book in the wiki and choose “Add to queue.”</p>`}`;
  shell(view, [["My reading queue", "lore/queue"]], body);
  const applyFilters = () => {
    const query = $("#lw-queue-search", view)?.value.trim().toLowerCase() || "", sid = $("#lw-queue-series", view)?.value || "";
    let visible = 0;
    view.querySelectorAll(".lw-queue-row").forEach((row) => { row.hidden = !row.dataset.queueText.includes(query) || (!!sid && row.dataset.queueSeries !== sid); if (!row.hidden) visible++; });
    const empty = $("#lw-queue-empty-filter", view); if (empty) empty.hidden = visible > 0;
  };
  $("#lw-queue-search", view)?.addEventListener("input", applyFilters);
  $("#lw-queue-series", view)?.addEventListener("change", applyFilters);
  $("#lw-queue-reset", view)?.addEventListener("click", () => { $("#lw-queue-search", view).value = ""; $("#lw-queue-series", view).value = ""; applyFilters(); });
  view.querySelectorAll("[data-queue-remove]").forEach((button) => button.onclick = () => {
    const next = readReadingQueue().filter((id) => id !== button.dataset.queueRemove);
    if (writeReadingQueue(next)) queuePage(view, d); else toast("Could not update your queue on this device.");
  });
  view.querySelectorAll("[data-queue-move]").forEach((button) => button.onclick = () => {
    const row = button.closest("li"), id = row?.querySelector("[data-queue-remove]")?.dataset.queueRemove;
    const list = readReadingQueue(), at = list.indexOf(id), to = Number(button.dataset.queueMove);
    if (at < 0 || to < 0 || to >= list.length) return;
    [list[at], list[to]] = [list[to], list[at]];
    if (writeReadingQueue(list)) queuePage(view, d); else toast("Could not reorder your queue.");
  });
  $("#lw-queue-clear", view)?.addEventListener("click", () => {
    if (writeReadingQueue([])) queuePage(view, d); else toast("Could not clear your queue.");
  });
  $("#lw-queue-export", view)?.addEventListener("click", () => {
    try {
      const payload = { format: "kitsune-originals-reading-queue", version: 1, exportedAt: new Date().toISOString(), works: readReadingQueue() };
      const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
      const link = document.createElement("a"); link.href = url; link.download = "kitsune-reading-queue.json"; link.click(); URL.revokeObjectURL(url);
    } catch { toast("Could not export your queue."); }
  });
  $("#lw-queue-import", view)?.addEventListener("change", async (event) => {
    const file = event.target.files?.[0]; if (!file) return;
    try {
      const payload = JSON.parse(await file.text()), imported = Array.isArray(payload) ? payload : payload?.works;
      if (!Array.isArray(imported)) throw new Error("invalid queue");
      const known = new Set(d.works.map((work) => work.id));
      const incoming = imported.filter((id) => typeof id === "string" && known.has(id));
      const merged = [...readReadingQueue(), ...incoming];
      if (!writeReadingQueue(merged)) throw new Error("storage full");
      toast(`Imported ${fmt(new Set(incoming).size)} works; existing queue order kept.`);
      queuePage(view, d);
    } catch { toast("That file is not a valid Kitsune reading queue."); }
  });
}

function wireQueueToggle(view, work) {
  const button = $("#lw-queue-toggle", view);
  if (!button) return;
  const update = () => {
    const queued = readReadingQueue().includes(work.id);
    button.textContent = queued ? "Remove from queue" : "Add to queue";
    button.setAttribute("aria-pressed", String(queued));
  };
  update();
  button.onclick = () => {
    const ids = readReadingQueue(), queued = ids.includes(work.id);
    const next = queued ? ids.filter((id) => id !== work.id) : [...ids, work.id];
    if (!writeReadingQueue(next)) return toast("Could not save your queue on this device.");
    update();
    toast(queued ? "Removed from your queue." : "Added to your queue.", { action: "View queue", onAction: () => { location.hash = "lore/queue"; } });
  };
}

// ---------- series portal ----------
function seriesPage(view, d, sid) {
  const s = seriesOf(d, sid); if (!s) return homePage(view, d);
  const L = SERIES_LORE[sid] || { sections: [] }, works = d.works.filter((w) => w.series === sid).sort((a, b) => a.order - b.order);
  const editions = librarySeriesItems(s);
  const cast = d.charList.filter((c) => c.series === sid), songs = d.songList.filter((x) => x.series === sid), places = d.placeList.filter((p) => p.series === sid), concepts = d.concepts.filter((c) => c.series === sid);
  const tl = TIMELINES[sid];
  const musicTracks = (d.musicTracks || []).filter((track) => track.cues.some((cue) => cue.series === sid));
  const sourceGaps = works.filter((w) => ["missing", "empty", "unreadable"].includes(w.sourceStatus));
  const indexedWorks = works.filter((w) => w.sourceStatus === "ok" && w.processing?.indexQuality === "indexed");
  const scheduledWorks = works.filter((w) => w.release && Date.parse(`${w.release}T00:00:00Z`) > Date.now());
  const availableWorks = works.filter((w) => !w.release || Date.parse(`${w.release}T00:00:00Z`) <= Date.now());
  const imageOnlyWorks = works.filter((w) => w.kind === "manga" && w.sourceStatus === "no-text-file");
  const hasScenes = works.some((w) => w.sceneList?.length && (!w.release || Date.parse(w.release) <= Date.now()));
  const toc = ["Overview", ...L.sections.slice(1).map((x) => x.h), "Episode guide", "Characters", songs.length || musicTracks.length ? "Music" : null, "Places and ideas", tl ? "Timeline" : null].filter(Boolean);
  const body = `<header class="lw-series-head"><div><h1 class="lw-title">${esc(s.title)}</h1><p class="lw-sub">${esc(L.tagline || s.blurb || "")}</p></div>${seriesLogoTag(sid, s.title)}</header>
    ${s.mature ? `<p class="lw-warn">Mature series. ${esc(s.rights || "")}</p>` : `<p class="lw-note">${esc(s.rights || "")}</p>`}
    <nav class="lw-toc"><strong>Contents</strong><ol>${toc.map((t) => `<li><a href="#" data-jump="${slug(t)}">${esc(t)}</a></li>`).join("")}</ol></nav>
    ${L.sections.map((x) => `<h2 class="lw-h2" id="lw-${slug(x.h)}">${esc(x.h)}</h2>${md(d, x.b)}`).join("") || `<h2 class="lw-h2" id="lw-overview">Overview</h2><p>${esc(s.blurb || "")}</p>`}
    ${s.note ? `<p class="lw-note">${esc(s.note)}</p>` : ""}
    <h2 class="lw-h2" id="lw-episode-guide">Episode guide</h2>${hasScenes ? `<p><a class="btn btn-sm" href="#lore/scenes/${encodeURIComponent(sid)}">Browse series scenes</a></p>` : ""}<p class="muted">★ has a wiki guide. Release and index columns help identify scheduled entries and source gaps.</p><div class="lw-table-wrap"><table class="lw-table"><thead><tr><th>#</th><th>Title</th><th>Summary</th><th>Length</th><th>Release</th><th>Index</th></tr></thead><tbody>${works.map((w, i) => `<tr><td>${esc(w.label || String(i + 1))}</td><td><a href="${workHref(w.id)}">${WORK_LORE?.[w.id] ? "★ " : ""}${esc(w.title)}</a></td><td>${esc((w.blurb || "").slice(0, 220))}${(w.blurb || "").length > 220 ? "…" : ""}</td><td>${fmt(w.words)} words</td><td>${esc(releaseLabel(w))}</td><td>${esc(indexLabel(w))}</td></tr>`).join("")}</tbody></table></div>
    <h2 class="lw-h2" id="lw-characters">Characters</h2><p class="muted">★ has a full article. ${fmt(cast.length)} characters in all: <a href="#lore/cat/${sid}/characters">browse and filter the complete character index</a>.</p>${chips(cast.slice(0, 48).map((c) => charChip(d, c)))}
    ${songs.length || musicTracks.length ? `<h2 class="lw-h2" id="lw-music">Music</h2>${songs.length ? `<h3 class="h3">Original songs · ${fmt(songs.length)}</h3>${chips(songs.map((x) => `<a class="lw-chip" href="#lore/song/${x.slug}">♪ ${esc(x.title)}</a>`))}` : ""}${musicTracks.length ? `<h3 class="h3">Soundtrack tracks · ${fmt(musicTracks.length)}</h3><ul>${musicTracks.map((track) => { const uses = track.cues.filter((cue) => cue.series === sid); return `<li><a href="${trackHref(track.slug)}"><strong>♫ ${esc(track.title)}</strong></a>${track.artist ? ` · ${esc(track.artist)}` : ""} <span class="muted">· ${fmt(uses.length)} ${uses.length === 1 ? "cue" : "cues"} across ${fmt(new Set(uses.map((cue) => cue.work)).size)} works</span></li>`; }).join("")}</ul>` : ""}` : ""}
    <h2 class="lw-h2" id="lw-places-and-ideas">Places and ideas</h2><p class="muted">${fmt(concepts.length + places.length)} indexed places and ideas: <a href="#lore/cat/${sid}/places">browse the complete location index</a>.</p>${chips([...concepts.map((c) => `<a class="lw-chip" href="#lore/p/${sid}/${c.slug}">${c.kind === "place" ? "⌂" : "✦"} ${esc(c.title)}</a>`), ...places.slice(0, 30).map((p) => `<a class="lw-chip plain" href="#lore/p/${sid}/${placeSlug(d, sid, p.name)}" title="${fmt(p.scenes || p.mentions)} ${p.scenes ? "scenes" : "mentions"}">⌂ ${esc(p.name)}</a>`)])}
    ${tl ? `<h2 class="lw-h2" id="lw-timeline">Timeline</h2><ol class="lw-timeline">${tl.map(([when, id, text]) => `<li><span>${esc(when)}</span><div><a href="${workHref(id)}">${esc(d.work[id]?.title || id)}</a><p>${esc(text)}</p></div></li>`).join("")}</ol>` : ""}`;
  const pendingText = works.filter((w) => w.sourceStatus === "pending").length;
  const side = infobox(s.title, works[0]?.cover, [["Works", fmt(works.length)], ["Words", fmt(s.words)], ["Indexed text", `${fmt(indexedWorks.length)} of ${fmt(works.filter((w) => w.sourceStatus === "ok").length)} readable sources`], ["Source gaps", sourceGaps.length ? fmt(sourceGaps.length) : "None"], ["Awaiting release", pendingText ? fmt(pendingText) : "None"], ["Scheduled", scheduledWorks.length ? fmt(scheduledWorks.length) : "None"], ["Image-only", imageOnlyWorks.length ? fmt(imageOnlyWorks.length) : "None"], ["Characters", fmt(cast.length)], ["Original songs", songs.length ? fmt(songs.length) : ""], ["Soundtrack tracks", musicTracks.length ? fmt(musicTracks.length) : ""], ["Rights", esc(s.rights || "")], ["Read", `<a href="#books/free/${sid === "kitsune" ? "" : sid}">Open in Originals &amp; free</a>`]]);
  shell(view, [[s.title, "lore/s/" + sid]], body, side);
  const seriesHead = $(".lw-series-head", view);
  seriesHead?.insertAdjacentHTML("afterend", `<div class="lw-series-queue"><div><strong>Start a reading run</strong><small>${fmt(availableWorks.length)} released · ${fmt(scheduledWorks.length)} scheduled · preserves story order</small></div><div class="lw-tools"><button class="btn btn-sm btn-accent" type="button" data-series-queue-add="available">Queue released works</button>${scheduledWorks.length ? `<button class="btn btn-sm" type="button" data-series-queue-add="all">Queue scheduled too</button><a class="btn btn-sm" href="#books/free/${sid === "kitsune" ? "" : encodeURIComponent(sid)}">Release calendar</a>` : ""}<button class="btn btn-sm" type="button" data-series-queue-remove>Remove series from queue</button></div></div>`);
  const queueStatus = document.createElement("p"); queueStatus.className = "lw-note"; queueStatus.setAttribute("role", "status"); seriesHead?.after(queueStatus);
  view.querySelectorAll("[data-series-queue-add]").forEach((button) => button.onclick = () => {
    const batch = button.dataset.seriesQueueAdd === "all" ? works : availableWorks;
    const before = readReadingQueue(), merged = [...before, ...batch.map((work) => work.id)];
    if (!writeReadingQueue(merged)) return toast("Could not update your reading queue.");
    const after = readReadingQueue(), added = batch.filter((work) => !before.includes(work.id) && after.includes(work.id)).length;
    queueStatus.textContent = `${fmt(added)} new ${added === 1 ? "work" : "works"} added in story order. ${fmt(batch.length - added)} were already queued or beyond the queue limit.`;
    toast(`${fmt(added)} ${added === 1 ? "work" : "works"} added to your queue.`, { action: "View queue", onAction: () => { location.hash = "lore/queue"; } });
  });
  view.querySelector("[data-series-queue-remove]")?.addEventListener("click", () => {
    const ids = new Set(works.map((work) => work.id)), before = readReadingQueue(), next = before.filter((id) => !ids.has(id));
    if (!writeReadingQueue(next)) return toast("Could not update your reading queue.");
    queueStatus.textContent = `${fmt(before.length - next.length)} works from ${s.title} removed.`;
  });
  if (editions.length) {
    const block = '<section class="lw-library"><h2 class="lw-h2">Reader editions</h2><p class="muted">These chapters are currently available in your Kitsune library.</p><div class="lw-grid">' + editions.map((item) => '<div class="lw-card"><img src="' + esc(coverSrc(item) || "") + '" alt="" loading="lazy"><strong>' + esc(item.title) + '</strong><small>' + esc(item.description || item.blurb || "") + '</small><button class="btn btn-sm lw-read" type="button" data-open-original="' + esc(item.id) + '">Read</button></div>').join("") + '</div></section>';
    $(".lw-main", view)?.insertAdjacentHTML("afterbegin", block);
  }
  wireReaderButtons(view);
  wireToc(view);
}

// ---------- character ----------
function charPage(view, d, sid, sl, sceneState = null, dialogueState = null) {
  const c = d.chars.get(sid + ":" + sl); if (!c) return searchPage(view, d, sl.replace(/-/g, " "));
  const s = seriesOf(d, sid), cur = c.cur, name = charName(c);
  const apps = (c.works || []).map((x) => ({ ...x, w: d.work[x.id] })).filter((x) => x.w).sort((a, b) => a.w.order - b.w.order);
  const speakingScenes = characterSpeakingScenes(c, apps);
  const dialogueCount = speakingScenes.reduce((count, { scene, speaker }) =>
    count + (scene.dialogue || []).filter(([name]) => name === speaker).length, 0);
  const partners = speakingScenePartners(d, c, speakingScenes);
  const first = apps[0]?.w || (cur?.firstIn && d.work[cur.firstIn]);
  const related = (c.related || []).map((r) => d.chars.get(sid + ":" + r)).filter(Boolean).slice(0, 10);
  const lead = cur ? "" : `<p><strong>${esc(name)}</strong> is a character in <a href="#lore/s/${sid}">${esc(s.title)}</a>${c.lines ? `, with ${fmt(c.lines)} spoken line${c.lines === 1 ? "" : "s"}` : c.mentions ? `, named ${fmt(c.mentions)} times` : ""} across ${fmt(apps.length)} work${apps.length === 1 ? "" : "s"}${first ? `, first appearing in <a href="${workHref(first.id)}">${esc(first.title)}</a>` : ""}.</p>`;
  const sections = cur ? cur.sections : [];
  const toc = [...sections.map((x) => x.h), apps.length ? "In the texts" : null, apps.length ? "Appearances" : null, speakingScenes.length ? "Speaking scenes" : null, dialogueCount ? "Dialogue index" : null, c.songs?.length ? "Songs" : null, c.quotes?.length ? "Quotes" : null, c.phrases?.length ? "Catchphrases" : null, c.signature?.length ? "Signature words" : null, partners.length ? "Scene partners" : null, related.length ? "Often appears with" : null].filter(Boolean);
  const body = `<h1 class="lw-title">${esc(name)}</h1>${cur?.aka?.length ? `<p class="lw-sub">Also known as ${cur.aka.map(esc).join(" · ")}</p>` : ""}
    ${cur ? `<p class="lw-warn">This article contains spoilers for ${esc(s.title)}.</p>` : ""}
    ${toc.length > 2 ? `<nav class="lw-toc"><strong>Contents</strong><ol>${toc.map((t) => `<li><a href="#" data-jump="${slug(t)}">${esc(t)}</a></li>`).join("")}</ol></nav>` : ""}
    ${lead}${sections.map((x) => `<h2 class="lw-h2" id="lw-${slug(x.h)}">${esc(x.h)}</h2>${md(d, x.b)}`).join("")}
    ${charProfile(d, c, apps)}
    ${apps.length ? `<h2 class="lw-h2" id="lw-appearances">Appearances</h2><table class="lw-table"><thead><tr><th>Work</th><th></th><th>${c.lines ? "Lines" : "Mentions"}</th></tr></thead><tbody>${apps.map((x) => `<tr><td><a href="${workHref(x.id)}">${esc(x.w.title)}</a></td><td class="muted">${esc(x.w.label || "")}</td><td><span class="lw-bar"><i style="width:${Math.min(100, ((x.lines || x.mentions) / Math.max(...apps.map((y) => y.lines || y.mentions))) * 100)}%"></i></span>${fmt(x.lines || x.mentions)}</td></tr>`).join("")}</tbody></table>` : ""}
    ${speakingScenes.length ? speakingSceneDirectory(speakingScenes, partners) : ""}
    ${dialogueCount ? characterDialogueSection(dialogueCount) : ""}
    ${c.songs?.length ? `<h2 class="lw-h2" id="lw-songs">Songs</h2><ul>${c.songs.map((x) => { const sg = songForWork(d, x.work, x); return `<li>${sg ? `<a href="#lore/song/${sg.slug}">♪ ${esc(x.title)}</a>` : esc(x.title)} · <a href="${workHref(x.work)}" class="muted">${esc(d.work[x.work]?.title || "")}</a></li>`; }).join("")}</ul>` : ""}
    ${c.quotes?.length ? `<h2 class="lw-h2" id="lw-quotes">Quotes</h2>${c.quotes.slice(0, 12).map((q) => `<blockquote class="lw-quote">${esc(q.t)}<cite>${esc(d.work[q.w]?.title || "")}</cite></blockquote>`).join("")}` : ""}
    ${c.phrases?.length ? `<h2 class="lw-h2" id="lw-catchphrases">Catchphrases</h2><p class="muted">Phrases ${esc(name)} says most often, counted across every line.</p>${chips(c.phrases.map(([p, k]) => `<span class="lw-chip plain">“${esc(p)}” <small>×${k}</small></span>`))}` : ""}
    ${c.signature?.length ? `<h2 class="lw-h2" id="lw-signature-words">Signature words</h2><p class="muted">Words ${esc(name)} uses far more than anyone else in the series.</p>${chips(c.signature.map(([x, k]) => `<span class="lw-chip plain">${esc(x)} <small>×${k}</small></span>`))}` : ""}
    ${speakingScenes.length ? `<p><a href="#lore/scenes/${encodeURIComponent(sid)}//${encodeURIComponent(sid + ":" + speakingScenes[0].speaker)}">Compare speaking scenes in the directory</a></p>` :
      c.lines ? `<p><a href="${sceneSearchHref(c.name, sid)}">Search scenes for ${esc(name)}</a></p>` : ""}
    ${scenePartners(c, partners)}
    ${related.length ? `<h2 class="lw-h2" id="lw-often-appears-with">Often appears with</h2>${chips(related.map((r) => charChip(d, r)))}` : ""}
    ${crossChips(d, sid + ":" + sl)}`;
  const side = infobox(name, first?.cover, [["Series", `<a href="#lore/s/${sid}">${esc(s.title)}</a>`], ["Species", esc(cur?.species || "")], ["Role", esc(cur?.role || "")], ["Affiliation", esc(cur?.affiliation || "")], ["Home", esc(cur?.home || "")], ["First appearance", first ? `<a href="${workHref(first.id)}">${esc(first.title)}</a>` : ""], ["Appearances", fmt(apps.length)], ["Spoken lines", c.lines ? fmt(c.lines) : ""], ["Songs", c.songs?.length ? fmt(c.songs.length) : ""], ["Swears", c.swears ? fmt(c.swears) : ""], ["Most released scenes with", partners.length ? `${partners[0].article ? `<a href="${charHref(partners[0].article)}">${esc(partners[0].label)}</a>` : esc(partners[0].label)} (${fmt(partners[0].count)})` : ""]]);
  shell(view, [[s.title, "lore/s/" + sid], [name, location.hash.slice(1)]], body, side);
  wireSpeakingSceneDirectory(view, c, speakingScenes, partners, sceneState);
  if (dialogueCount) wireCharacterDialogue(view, c, speakingScenes, dialogueState);
  wireToc(view);
}

function characterDialogueSection(count) {
  return `<section id="lw-dialogue-index" aria-labelledby="lw-character-dialogue-title">
    <h2 class="lw-h2" id="lw-character-dialogue-title">Dialogue index</h2>
    <details class="lw-act" id="lw-character-dialogue">
      <summary>Browse dialogue <small class="muted">· ${fmt(count)} excerpts</small></summary>
      <div class="lw-source-outline">
        <div class="lw-search-filters">
          <label>Work <select class="field" id="lw-character-dialogue-work"><option value="">All works</option></select></label>
          <label>Scene <select class="field" id="lw-character-dialogue-scene" disabled><option value="">All scenes</option></select></label>
          <label>Find in excerpts <input class="field" type="search" id="lw-character-dialogue-query" maxlength="160"></label>
        </div>
        <div class="lw-tools">
          <label><input type="checkbox" id="lw-character-dialogue-whole"> Whole words</label>
          <button class="btn btn-sm" type="button" id="lw-copy-dialogue">Copy dialogue view link</button>
        </div>
        <label id="lw-dialogue-link" hidden>Copy this link <input class="field" type="text" readonly></label>
        <p class="muted" role="status"></p>
        <div class="lw-results"></div>
        <nav class="lw-pager" aria-label="Character dialogue pages" hidden>
          <button class="btn btn-sm" type="button" data-dialogue-prev>Previous page</button>
          <button class="btn btn-sm" type="button" data-dialogue-next>Next page</button>
        </nav>
      </div>
    </details>
  </section>`;
}

function wireCharacterDialogue(view, character, scenes, state) {
  const directory = $("#lw-character-dialogue", view);
  const works = $("#lw-character-dialogue-work", directory), query = $("#lw-character-dialogue-query", directory);
  const sceneFilter = $("#lw-character-dialogue-scene", directory);
  const results = $(".lw-results", directory), status = $("[role=status]", directory), pager = $(".lw-pager", directory);
  const previous = $("[data-dialogue-prev]", directory), next = $("[data-dialogue-next]", directory);
  const whole = $("#lw-character-dialogue-whole", directory);
  const pageSize = 24;
  let entries, scenesByWork, page = Math.max(0, (parseInt(state?.page, 10) || 1) - 1);
  let updateUrl = !!state;
  const viewHref = () => characterDialogueHref(character, {
    work: works.value, text: compactText(query.value), page, whole: whole.checked, scene: sceneFilter.value,
  });
  function setSceneOptions(selected = "") {
    const available = scenesByWork.get(works.value);
    sceneFilter.replaceChildren(new Option("All scenes", ""));
    if (available) for (const [number, { scene, count }] of available) {
      sceneFilter.add(new Option(`Scene ${fmt(number)} · ${pretty(scene.h)} (${fmt(count)})`, String(number)));
    }
    sceneFilter.disabled = !available?.size;
    sceneFilter.value = available?.has(Number(selected)) ? selected : "";
  }
  function draw() {
    const phrase = compactText(query.value);
    const pattern = phrase ? queryPattern(phrase, whole.checked) : null;
    const found = [];
    for (const entry of entries) {
      if (works.value && entry.work.id !== works.value) continue;
      if (sceneFilter.value && entry.number !== Number(sceneFilter.value)) continue;
      if (pattern) pattern.lastIndex = 0;
      const match = pattern?.exec(entry.excerpt);
      if (pattern && !match) continue;
      found.push({ entry, match });
    }
    page = Math.min(page, Math.max(0, Math.ceil(found.length / pageSize) - 1));
    const start = page * pageSize, end = Math.min(start + pageSize, found.length);
    status.textContent = found.length ? `${fmt(start + 1)} to ${fmt(end)} of ${fmt(found.length)} excerpts` : "No dialogue excerpts match these filters.";
    results.innerHTML = found.slice(start, end).map(({ entry, match }) => {
      const { work, scene, number, line, column, excerpt } = entry;
      const hasSource = line && canViewSource(work);
      const href = hasSource ? sourceHref(work.id, line, column, "", { scene: scene.line ? scenePositionKey(scene) : "" }) : workHref(work.id);
      return `<a href="${href}"><strong>${esc(work.title)}</strong><small>${esc(pretty(scene.h))} · Scene ${fmt(number)}${hasSource ? ` · ${sourceLines(entry)}` : ""}</small>
        <span>${match ? markedExcerpt(passageExcerpt(excerpt, match.index, match[0].length)) : esc(excerpt)}</span></a>`;
    }).join("");
    pager.hidden = found.length <= pageSize;
    previous.disabled = page === 0;
    next.disabled = end === found.length;
    if (updateUrl && location.hash !== viewHref()) history.replaceState(history.state, "", viewHref());
  }
  function initialize() {
    if (!directory.open || entries) return;
    const counts = new Map();
    scenesByWork = new Map();
    entries = scenes.flatMap(({ work, scene, number, speaker }) => (scene.dialogue || [])
      .filter(([name]) => name === speaker).map(([, line, column, excerpt]) => {
        if (!counts.has(work.id)) counts.set(work.id, { work, count: 0 });
        counts.get(work.id).count++;
        if (!scenesByWork.has(work.id)) scenesByWork.set(work.id, new Map());
        const options = scenesByWork.get(work.id);
        if (!options.has(number)) options.set(number, { scene, count: 0 });
        options.get(number).count++;
        return { work, scene, number, line, column, excerpt };
      }).sort(compareSourcePositions));
    for (const { work, count } of counts.values()) works.add(new Option(`${work.title} (${fmt(count)})`, work.id));
    if (counts.has(state?.work)) works.value = state.work;
    setSceneOptions(state?.scene);
    query.value = (state?.text || "").slice(0, 160);
    whole.checked = !!state?.whole;
    draw();
  }
  directory.ontoggle = initialize;
  const resetPage = () => { if (entries) { updateUrl = true; page = 0; draw(); } };
  works.onchange = () => { setSceneOptions(); resetPage(); };
  sceneFilter.onchange = query.oninput = whole.onchange = resetPage;
  previous.onclick = () => { updateUrl = true; page--; draw(); status.scrollIntoView({ block: "nearest" }); };
  next.onclick = () => { updateUrl = true; page++; draw(); status.scrollIntoView({ block: "nearest" }); };
  wireCopyWikiLink(view, $("#lw-copy-dialogue", directory), $("#lw-dialogue-link", directory), viewHref, "Dialogue view link copied");
  if (state) {
    directory.open = true;
    initialize();
    requestAnimationFrame(() => {
      if (!directory.isConnected) return;
      query.focus({ preventScroll: true });
      $("#lw-dialogue-index", view).scrollIntoView({ block: "start" });
    });
  }
}

function characterSpeakingScenes(character, appearances) {
  const name = character.name.toUpperCase();
  const entries = [];
  for (const { w: work } of appearances) {
    if (work.release && Date.parse(work.release) > Date.now()) continue;
    for (const [index, scene] of (work.sceneList || []).entries()) {
      const speaker = (scene.who || []).find((candidate) => candidate.toUpperCase() === name);
      if (!speaker) continue;
      const speech = scene.speech && Object.hasOwn(scene.speech, speaker) ? scene.speech[speaker] : null;
      entries.push({ work, scene, number: index + 1, speech, speaker });
    }
  }
  return entries;
}

function speakingScenePartners(d, character, entries) {
  const characters = new Map(d.charList.filter((candidate) => candidate.series === character.series)
    .map((candidate) => [candidate.name.toUpperCase(), candidate]));
  const partners = new Map();
  for (const { scene, speaker } of entries) {
    for (const name of new Set(scene.who || [])) {
      if (name.toUpperCase() === speaker.toUpperCase()) continue;
      const partner = partners.get(name);
      if (partner) partner.count++;
      else {
        const article = characters.get(name.toUpperCase());
        partners.set(name, { name, label: article ? charName(article) : pretty(name), article, count: 1 });
      }
    }
  }
  return [...partners.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

function speakingSceneDirectory(entries, partners) {
  const works = new Map();
  for (const { work } of entries) {
    if (!works.has(work.id)) works.set(work.id, { title: work.title, count: 0 });
    works.get(work.id).count++;
  }
  return `<section id="lw-speaking-scenes" aria-labelledby="lw-speaking-title">
    <h2 class="lw-h2" id="lw-speaking-title">Speaking scenes</h2>
    <div class="lw-search-filters">
      <label>Work <select class="field" id="lw-speaking-work"><option value="">All works</option>
        ${[...works].map(([id, { title, count }]) => `<option value="${esc(id)}">${esc(title)} (${fmt(count)})</option>`).join("")}
      </select></label>
      ${partners.length ? `<label>Also speaking <select class="field" id="lw-speaking-partner"><option value="">Anyone</option>
        ${partners.map(({ name, label, count }) => `<option value="${esc(name)}">${esc(label)} (${fmt(count)})</option>`).join("")}
      </select></label>` : ""}
      <label>Filter scenes <input class="field" type="search" id="lw-speaking-filter" maxlength="160" placeholder="Location or act"></label>
    </div>
    <p class="muted" id="lw-speaking-status" role="status"></p>
    <div class="lw-tools">
      <button class="btn btn-sm" id="lw-speaking-copy" type="button">Copy scene view link</button>
      <a id="lw-speaking-reverse" hidden></a>
    </div>
    <label id="lw-speaking-link" hidden>Copy this link <input class="field" type="text" readonly></label>
    <div class="lw-results" id="lw-speaking-results"></div>
    <nav class="lw-pager" id="lw-speaking-pages" aria-label="Speaking scene pages">
      <button class="btn btn-sm" type="button" id="lw-speaking-prev">Previous page</button>
      <button class="btn btn-sm" type="button" id="lw-speaking-next">Next page</button>
    </nav></section>`;
}

function wireSpeakingSceneDirectory(view, character, entries, partners, state) {
  const directory = $("#lw-speaking-scenes", view);
  if (!directory) return;
  const workFilter = $("#lw-speaking-work", directory), textFilter = $("#lw-speaking-filter", directory);
  const partnerFilter = $("#lw-speaking-partner", directory);
  const byName = new Map(partners.map((partner) => [partner.name, partner]));
  const previous = $("#lw-speaking-prev", directory), next = $("#lw-speaking-next", directory);
  const status = $("#lw-speaking-status", directory);
  const indexed = entries.map((entry) => ({ entry, text: articleSearchText([entry.scene.h, entry.scene.a, entry.work.title].join(" ")) }));
  const pageSize = 20;
  const reverse = $("#lw-speaking-reverse", directory);
  const sceneViewHref = () => characterScenesHref(character, {
    partner: partnerFilter?.value, work: workFilter.value, text: textFilter.value, page,
  });
  let page = state?.page || 0;
  let linkState = !!state;
  if (state) {
    if ([...workFilter.options].some((option) => option.value === state.work)) workFilter.value = state.work;
    if (partnerFilter && byName.has(state.partner)) partnerFilter.value = state.partner;
    textFilter.value = (state.text || "").slice(0, 160);
  }
  function draw() {
    const words = articleSearchText(textFilter.value).split(" ").filter(Boolean);
    const partner = partnerFilter?.value;
    const paired = byName.get(partner);
    const filtered = indexed.filter(({ entry, text }) => (!workFilter.value || entry.work.id === workFilter.value) &&
      (!partner || entry.scene.who?.includes(partner)) &&
      words.every((word) => text.includes(word)));
    page = Math.min(page, Math.max(0, Math.ceil(filtered.length / pageSize) - 1));
    const start = page * pageSize, end = Math.min(start + pageSize, filtered.length);
    reverse.hidden = !paired?.article;
    if (paired?.article) {
      const otherName = entries.find(({ scene }) => scene.who?.includes(partner))?.speaker || character.name;
      reverse.href = characterScenesHref(paired.article, { partner: otherName, work: workFilter.value, text: textFilter.value, page });
      reverse.textContent = `View from ${paired.label}’s article`;
    }
    const workCount = new Set(filtered.map(({ entry }) => entry.work.id)).size;
    status.textContent = filtered.length ? `${fmt(start + 1)} to ${fmt(end)} of ${fmt(filtered.length)} ${partner ? "shared" : "speaking"} scenes across ${fmt(workCount)} ${workCount === 1 ? "work" : "works"}` : "No speaking scenes match these filters.";
    $("#lw-speaking-results", directory).innerHTML = filtered.slice(start, end).map(({ entry }) => {
      const { work, scene, number, speech, speaker } = entry;
      const position = speech || scene;
      const source = canViewSource(work) && position.line;
      const href = source ? sourceHref(work.id, position.line, position.column) : workHref(work.id);
      const details = [work.title, `Scene ${fmt(number)}`, scene.a && pretty(scene.a), speech?.count ? `${fmt(speech.count)} detected ${speech.count === 1 ? "line" : "lines"}` : ""];
      const partnerSpeech = partner && scene.speech && Object.hasOwn(scene.speech, partner) ? scene.speech[partner] : null;
      const main = `<a href="${href}"><strong>${esc(pretty(scene.h))}</strong><small>${details.filter(Boolean).map(esc).join(" · ")}</small>
        ${source ? `<small>${speech ? "First detected dialogue" : "Scene start"} · ${sourceLines(position)}${position.column > 1 ? `, column ${fmt(position.column)}` : ""}</small>` : ""}</a>`;
      const otherLink = partnerSpeech && canViewSource(work)
        ? `<a href="${sourceHref(work.id, partnerSpeech.line, partnerSpeech.column, "", { scene: scene.line ? scenePositionKey(scene) : "" })}">${esc(paired.label)}’s first dialogue · ${sourceLines(partnerSpeech)}</a>` : "";
      const dialogueLink = scene.dialogue?.some(([name]) => name === speaker)
        ? `<a href="${characterDialogueHref(character, { work: work.id, scene: String(number) })}">Browse ${esc(charName(character))}’s dialogue in this scene</a>` : "";
      return otherLink || dialogueLink ? `<article class="lw-shared-scene">${main}${otherLink}${dialogueLink}</article>` : main;
    }).join("");
    previous.disabled = page === 0;
    next.disabled = end === filtered.length;
    $("#lw-speaking-pages", directory).hidden = filtered.length <= pageSize;
    if (linkState) {
      const href = sceneViewHref();
      if (location.hash !== href) history.replaceState(history.state, "", href);
    }
  }
  $("#lw-speaking-copy", directory).onclick = async () => {
    const link = new URL(sceneViewHref(), location.href).href;
    try {
      await navigator.clipboard.writeText(link);
      toast("Scene view link copied");
    } catch {
      if (!directory.isConnected) return;
      const fallback = $("#lw-speaking-link", directory);
      const input = $("input", fallback);
      input.value = link;
      fallback.hidden = false;
      input.select();
    }
  };
  workFilter.onchange = textFilter.oninput = () => { linkState = true; page = 0; draw(); };
  if (partnerFilter) partnerFilter.onchange = workFilter.onchange;
  previous.onclick = () => { linkState = true; page--; draw(); status.scrollIntoView({ block: "nearest" }); };
  next.onclick = () => { linkState = true; page++; draw(); status.scrollIntoView({ block: "nearest" }); };
  draw();
  if (state) requestAnimationFrame(() => {
    if (!directory.isConnected) return;
    (partnerFilter || workFilter).focus({ preventScroll: true });
    directory.scrollIntoView({ block: "start" });
  });
}

function sourceLink(work, position) {
  const label = sourceLines(position);
  if (!label) return "";
  return canViewSource(work)
    ? `<a href="${sourceHref(work.id, position.line, position.sourceColumn ?? position.column)}">${esc(label)}</a>`
    : esc(label);
}

const bookmarkKey = () => lsPrefix() + "lore-source-bookmarks";
const bookmarkViewKey = () => lsPrefix() + "lore-bookmark-view";
const bookmarkMarkerKey = () => lsPrefix() + "lore-bookmark-markers";
const sameBookmark = (a, b) => a.work === b.work && a.line === b.line && a.column === b.column;
const BOOKMARK_NOTE_LIMIT = 1200;

const readingQueueKey = () => lsPrefix() + "lore-reading-queue";
function readReadingQueue() {
  try {
    const ids = JSON.parse(localStorage.getItem(readingQueueKey()) || "[]");
    return Array.isArray(ids) ? [...new Set(ids.filter((id) => typeof id === "string"))].slice(0, 250) : [];
  } catch { return []; }
}
function writeReadingQueue(ids) {
  try { localStorage.setItem(readingQueueKey(), JSON.stringify([...new Set(ids)].slice(0, 250))); return true; }
  catch { return false; }
}

const sourceProgressKey = () => lsPrefix() + "lore-source-progress";
const SOURCE_HISTORY_LIMIT = 50;

function readSourceProgress() {
  try {
    const entries = JSON.parse(localStorage.getItem(sourceProgressKey()) || "[]");
    return Array.isArray(entries) ? entries.filter((entry) => entry && typeof entry.work === "string" &&
      Number.isSafeInteger(entry.line) && entry.line > 0 && Number.isSafeInteger(entry.column) && entry.column > 0) : [];
  } catch {
    return [];
  }
}

function writeSourceProgress(entries) {
  try {
    localStorage.setItem(sourceProgressKey(), JSON.stringify(entries.slice(0, SOURCE_HISTORY_LIMIT)));
    return true;
  } catch {
    return false;
  }
}

function rememberSourceProgress(work, line, column) {
  const entries = readSourceProgress();
  if (entries[0] && sameBookmark(entries[0], { work, line, column })) return;
  writeSourceProgress([{ work, line, column }, ...entries.filter((entry) => entry.work !== work)]);
}

function visibleSourceProgress(d) {
  return readSourceProgress().filter((entry) => Object.hasOwn(d.work, entry.work) && canViewSource(d.work[entry.work]));
}

function sourceProgressSection(d, entries, removable = false) {
  if (!entries.length) return "";
  const rows = entries.map((entry) => {
    const work = d.work[entry.work];
    const position = sourceLines(entry) + (entry.column > 1 ? `, column ${fmt(entry.column)}` : "");
    return `<article class="lw-bookmark">
      <div class="lw-results"><a href="${sourceHref(work.id, entry.line, entry.column)}"><strong>${esc(work.title)}</strong><small>${position}</small></a></div>
      ${removable ? `<button class="btn btn-sm" type="button" data-forget-source aria-label="Forget reading position for ${esc(work.title)}">Forget position</button>` : ""}
    </article>`;
  }).join("");
  return `<section class="lw-source-history"><h2 class="lw-h2">Continue reading sources</h2><div class="lw-bookmark-list">${rows}</div>
    ${removable ? "" : '<a href="#lore/reading">All reading positions</a>'}</section>`;
}

function normalizeBookmarkTags(values) {
  if (!Array.isArray(values)) return [];
  const tags = values.filter((value) => typeof value === "string")
    .map((value) => compactText(value).slice(0, 40).trim().toLowerCase()).filter(Boolean);
  return [...new Set(tags)].slice(0, 8);
}

const REMOVED_BOOKMARK_LIMIT = 30;

function validBookmark(entry) {
  return entry && typeof entry.work === "string" && typeof entry.query === "string" && typeof entry.excerpt === "string" &&
    Number.isSafeInteger(entry.line) && entry.line > 0 && Number.isSafeInteger(entry.column) && entry.column > 0;
}

function normalizeBookmark(entry) {
  return { ...entry, tags: normalizeBookmarkTags(entry.tags), note: typeof entry.note === "string" ? entry.note.slice(0, BOOKMARK_NOTE_LIMIT) : "" };
}

function readBookmarkStore() {
  try {
    const stored = JSON.parse(localStorage.getItem(bookmarkKey()) || "[]");
    const saved = Array.isArray(stored) ? stored : stored?.saved;
    const removed = (Array.isArray(stored?.removed) ? stored.removed : [])
      .filter((record) => record && Number.isSafeInteger(record.id) && validBookmark(record.entry))
      .slice(0, REMOVED_BOOKMARK_LIMIT);
    return { saved: Array.isArray(saved) ? saved.filter(validBookmark).map(normalizeBookmark) : [], removed };
  } catch {
    return { saved: [], removed: [] };
  }
}

const readBookmarks = () => readBookmarkStore().saved;

function bookmarkDialogueState(state) {
  if (!state || !Number.isSafeInteger(state.page) || state.page < 1) return null;
  if (typeof state.speaker !== "string" || typeof state.text !== "string") return null;
  return { speaker: state.speaker.slice(0, 200), text: state.text.slice(0, 160), page: state.page };
}

function bookmarkHref(entry) {
  const scene = typeof entry.scene === "string" && /^\d+-\d+$/.test(entry.scene) ? entry.scene : "";
  const scope = typeof entry.scope === "string" && /^(?:opening|\d+-\d+)$/.test(entry.scope) ? entry.scope : "";
  const base = sourceHref(entry.work, entry.line, entry.column, entry.query, {
    whole: entry.whole === true, open: entry.openMatches === true, scope, scene,
  });
  return sourceDialogueHref(base, scene ? bookmarkDialogueState(entry.dialogue) : null);
}

function writeBookmarkStore(store) {
  try {
    localStorage.setItem(bookmarkKey(), JSON.stringify(store));
    return true;
  } catch {
    toast("Could not update saved passages on this device.");
    return false;
  }
}

function writeBookmarks(saved) {
  const { removed } = readBookmarkStore();
  return writeBookmarkStore({ saved, removed });
}

function restoreBookmark(id, onRestore) {
  const { saved, removed } = readBookmarkStore();
  const record = removed.find((entry) => entry.id === id);
  if (!record) {
    toast("This removal is no longer in the recovery list.");
    return;
  }
  const { entry, before, after, index } = record;
  const alreadySaved = saved.some((item) => sameBookmark(item, entry));
  if (!alreadySaved) {
    const next = before ? saved.findIndex((item) => sameBookmark(item, before)) : -1;
    const previous = after ? saved.findIndex((item) => sameBookmark(item, after)) : -1;
    const originalIndex = Number.isSafeInteger(index) ? Math.max(0, index) : 0;
    const position = next >= 0 ? next : previous >= 0 ? previous + 1 : Math.min(originalIndex, saved.length);
    saved.splice(position, 0, normalizeBookmark(entry));
  }
  if (!writeBookmarkStore({ saved, removed: removed.filter((item) => item.id !== id) })) return;
  onRestore?.(entry);
  toast(alreadySaved ? "Passage already saved." : "Passage restored");
}

function removeBookmark(target, onRemove, onRestore) {
  const storageKey = bookmarkKey();
  const { saved, removed } = readBookmarkStore();
  const index = saved.findIndex((entry) => sameBookmark(entry, target));
  if (index < 0) return false;
  const id = Math.max(Date.now(), (removed[0]?.id || 0) + 1);
  const position = (entry) => entry ? { work: entry.work, line: entry.line, column: entry.column } : null;
  const record = { id, entry: saved[index], index, before: position(saved[index + 1]), after: position(saved[index - 1]) };
  const recovery = [record, ...removed.filter(({ entry }) => !sameBookmark(entry, target))].slice(0, REMOVED_BOOKMARK_LIMIT);
  if (!writeBookmarkStore({ saved: saved.filter((entry) => !sameBookmark(entry, target)), removed: recovery })) return false;
  onRemove?.();
  toast("Passage removed", {
    action: "Undo",
    ms: 10000,
    onAction: () => {
      if (bookmarkKey() !== storageKey) return;
      restoreBookmark(id, onRestore);
    },
  });
  return true;
}

function bookmarksPage(view, d, requestedWork = "") {
  const scoped = Object.hasOwn(d.work, requestedWork) && canViewSource(d.work[requestedWork]);
  shell(view, [["Saved passages", "lore/bookmarks"]], `
    <h1 class="lw-title">Saved passages</h1>
    ${scoped ? `<p><a href="${workHref(requestedWork)}">${esc(d.work[requestedWork].title)}</a> · <a href="#lore/bookmarks">Open your usual saved view</a></p>` : ""}
    <div class="lw-search-filters">
      <label>Filter saved passages <input class="field" id="lw-bookmark-filter" type="search"></label>
      <label>Tag <select class="field" id="lw-bookmark-tag"><option value="">All tags</option></select></label>
      <label>Work <select class="field" id="lw-bookmark-work"><option value="">All works</option></select></label>
      <label>Sort by <select class="field" id="lw-bookmark-sort">
        <option value="recent">Recently saved</option><option value="oldest">Oldest saved</option><option value="work">Work and source position</option>
      </select></label>
    </div>
    <label class="lw-search-word-option"><input type="checkbox" id="lw-bookmark-pinned"> Pinned only</label>
    <button class="btn btn-sm" id="lw-bookmark-reset" type="button">Reset view</button>
    <p id="lw-bookmark-status" class="muted" role="status"></p>
    <div id="lw-bookmark-list" class="lw-bookmark-list"></div>
    <nav class="lw-pager" id="lw-bookmark-pages" aria-label="Saved passage pages" hidden>
      <button class="btn btn-sm" type="button" id="lw-bookmark-prev">Previous page</button>
      <button class="btn btn-sm" type="button" id="lw-bookmark-next">Next page</button>
    </nav>
    <details class="lw-act" id="lw-recently-removed" hidden>
      <summary id="lw-removed-summary">Recently removed</summary>
      <div class="lw-source-outline lw-bookmark-list" id="lw-removed-list"></div>
    </details>`);
  const list = $("#lw-bookmark-list", view);
  const filter = $("#lw-bookmark-filter", view);
  const tagFilter = $("#lw-bookmark-tag", view);
  const workFilter = $("#lw-bookmark-work", view), sort = $("#lw-bookmark-sort", view);
  const pinned = $("#lw-bookmark-pinned", view), status = $("#lw-bookmark-status", view);
  const pager = $("#lw-bookmark-pages", view), prev = $("#lw-bookmark-prev", view), next = $("#lw-bookmark-next", view);
  const recovery = $("#lw-recently-removed", view), removedList = $("#lw-removed-list", view);
  const pageSize = 24;
  let savedView;
  try {
    savedView = scoped ? { work: requestedWork } : JSON.parse(localStorage.getItem(bookmarkViewKey()) || "{}");
  } catch {
    savedView = {};
  }
  filter.value = typeof savedView?.query === "string" ? savedView.query.slice(0, 240) : "";
  filter.maxLength = 240;
  sort.value = ["recent", "oldest", "work"].includes(savedView?.sort) ? savedView.sort : "recent";
  pinned.checked = savedView?.pinned === true;
  let page = Number.isSafeInteger(savedView?.page) ? Math.max(0, savedView.page) : 0;
  let restoredFilters = savedView;
  function drawRecovery(records, saved) {
    const available = records.filter(({ entry }) => (!workFilter.value || entry.work === workFilter.value) && Object.hasOwn(d.work, entry.work) &&
      canViewSource(d.work[entry.work]) && !saved.some((item) => sameBookmark(item, entry)));
    recovery.hidden = !available.length;
    $("#lw-removed-summary", view).textContent = `Recently removed (${fmt(available.length)})`;
    removedList.innerHTML = available.map(({ id, entry }) => {
      const title = d.work[entry.work].title;
      return `<article class="lw-bookmark"><div><strong>${esc(title)}</strong>
        <div class="muted">${sourceLines(entry)}</div>${entry.excerpt ? `<p>${esc(entry.excerpt)}</p>` : ""}</div>
        <button class="btn btn-sm" type="button" data-restore-bookmark="${id}" aria-label="Restore passage from ${esc(title)}, ${sourceLines(entry)}">Restore</button></article>`;
    }).join("");
    for (const button of $$("[data-restore-bookmark]", removedList)) button.onclick = () => {
      restoreBookmark(Number(button.dataset.restoreBookmark), (entry) => draw(null, null, entry));
    };
  }
  function draw(focusIndex = null, edited = null, pinTarget = null) {
    const query = compactText(filter.value).toLowerCase();
    const { saved, removed } = readBookmarkStore();
    const available = saved.filter((entry) => Object.hasOwn(d.work, entry.work) && canViewSource(d.work[entry.work]));
    const selectedTag = restoredFilters?.tag ?? tagFilter.value;
    const selectedWork = restoredFilters?.work ?? workFilter.value;
    restoredFilters = null;
    const counts = new Map(), workCounts = new Map();
    for (const { tags, work } of available) {
      for (const tag of tags) counts.set(tag, (counts.get(tag) || 0) + 1);
      workCounts.set(work, (workCounts.get(work) || 0) + 1);
    }
    if (scoped && !workCounts.has(requestedWork)) workCounts.set(requestedWork, 0);
    tagFilter.replaceChildren(new Option("All tags", ""));
    for (const [tag, count] of [...counts].sort(([a], [b]) => a.localeCompare(b))) {
      tagFilter.add(new Option(`${tag} (${fmt(count)})`, tag));
    }
    tagFilter.value = counts.has(selectedTag) ? selectedTag : "";
    workFilter.replaceChildren(new Option("All works", ""));
    for (const [work, count] of [...workCounts].sort(([a], [b]) => d.work[a].title.localeCompare(d.work[b].title))) {
      workFilter.add(new Option(`${d.work[work].title} (${fmt(count)})`, work));
    }
    workFilter.value = workCounts.has(selectedWork) ? selectedWork : "";
    drawRecovery(removed, saved);
    const filtered = available.filter((entry) => {
      if (tagFilter.value && !entry.tags.includes(tagFilter.value)) return false;
      if (workFilter.value && entry.work !== workFilter.value) return false;
      if (pinned.checked && entry.pinned !== true) return false;
      const dialogue = bookmarkDialogueState(entry.dialogue);
      return [d.work[entry.work].title, entry.query, entry.excerpt, entry.note, ...entry.tags, dialogue?.speaker || "", dialogue?.text || ""]
        .some((value) => value.toLowerCase().includes(query));
    });
    if (sort.value === "oldest") filtered.reverse();
    if (sort.value === "work") filtered.sort((a, b) => d.work[a.work].title.localeCompare(d.work[b.work].title) ||
      a.work.localeCompare(b.work) || compareSourcePositions(a, b));
    filtered.sort((a, b) => Number(b.pinned === true) - Number(a.pinned === true));
    const newPosition = pinTarget ? filtered.findIndex((entry) => sameBookmark(entry, pinTarget)) : -1;
    if (newPosition >= 0) page = Math.floor(newPosition / pageSize);
    page = Math.min(page, Math.max(0, Math.ceil(filtered.length / pageSize) - 1));
    if (!scoped) try {
      localStorage.setItem(bookmarkViewKey(), JSON.stringify({
        query: filter.value, tag: tagFilter.value, work: workFilter.value, sort: sort.value, pinned: pinned.checked, page,
      }));
    } catch {
      // Keep the current view usable when browser storage is unavailable.
    }
    const start = page * pageSize;
    const entries = filtered.slice(start, start + pageSize);
    status.textContent = entries.length ? `${fmt(start + 1)} to ${fmt(start + entries.length)} of ${fmt(filtered.length)} saved ${filtered.length === 1 ? "passage" : "passages"}` :
      available.length ? "No saved passages match this filter." : "Save a passage from the source viewer to find it here.";
    pager.hidden = filtered.length <= pageSize;
    prev.disabled = page === 0;
    next.disabled = start + entries.length >= filtered.length;
    list.innerHTML = entries.map((entry, index) => {
      const work = d.work[entry.work];
      const dialogue = entry.scene ? bookmarkDialogueState(entry.dialogue) : null;
      const href = bookmarkHref(entry);
      const context = dialogue ? [dialogue.speaker ? pretty(dialogue.speaker) : "All speakers", dialogue.text, `Dialogue page ${fmt(dialogue.page)}`].filter(Boolean).join(" · ") : "";
      const position = sourceLines(entry) + (entry.column > 1 ? `, column ${fmt(entry.column)}` : "");
      const isPinned = entry.pinned === true;
      return `<article class="lw-bookmark"${isPinned ? ' data-pinned="true"' : ""}>
        <div class="lw-results"><a href="${href}"><strong>${esc(work.title)}</strong><small>${position}</small>${context ? `<small>${esc(context)}</small>` : ""}${entry.excerpt ? `<span>${esc(entry.excerpt)}</span>` : ""}</a></div>
        <div class="lw-bookmark-actions">
          <button class="btn btn-sm" type="button" data-pin-bookmark="${index}" aria-pressed="${isPinned}" aria-label="Pin bookmark for ${esc(work.title)}, ${position}">Pin</button>
          <button class="btn btn-sm" type="button" data-remove-bookmark="${index}" aria-label="Remove bookmark for ${esc(work.title)}, ${position}">Remove</button>
        </div>
        <details class="lw-bookmark-note">
          <summary>${entry.note || entry.tags.length ? "Edit note and tags" : "Add note or tags"}</summary>
          <form data-bookmark-note="${index}">
            <label for="lw-bookmark-note-${index}">Private note <span class="muted">· up to ${fmt(BOOKMARK_NOTE_LIMIT)} characters</span></label>
            <textarea class="field" id="lw-bookmark-note-${index}" maxlength="${BOOKMARK_NOTE_LIMIT}" rows="3">${esc(entry.note)}</textarea>
            <label>Tags, separated by commas <input class="field" type="text" name="tags" maxlength="400" value="${esc(entry.tags.join(", "))}"></label>
            <div class="lw-tools"><button class="btn btn-sm" type="submit">Save note and tags</button><span role="status" class="muted"></span></div>
          </form>
        </details>
        <p class="lw-bookmark-preview muted"${entry.note ? "" : " hidden"}>${esc(entry.note)}</p>
        ${entry.tags.length ? `<div class="lw-bookmark-tags">${entry.tags.map((tag) => `<button class="btn btn-sm" type="button" data-bookmark-tag="${esc(tag)}">${esc(tag)}</button>`).join("")}</div>` : ""}
      </article>`;
    }).join("");
    const buttons = $$("[data-remove-bookmark]", list);
    for (const button of $$("[data-pin-bookmark]", list)) button.onclick = () => {
      const target = entries[Number(button.dataset.pinBookmark)];
      const current = readBookmarks();
      const saved = current.find((entry) => sameBookmark(entry, target));
      if (!saved) { draw(); return; }
      if (writeBookmarks(current.map((entry) => sameBookmark(entry, target) ? { ...entry, pinned: saved.pinned !== true } : entry))) draw(null, null, target);
    };
    for (const button of $$("[data-bookmark-tag]", list)) button.onclick = () => {
      tagFilter.value = button.dataset.bookmarkTag;
      page = 0;
      draw();
      tagFilter.focus();
    };
    for (const button of buttons) button.onclick = () => {
      const index = Number(button.dataset.removeBookmark);
      removeBookmark(entries[index], () => draw(index), (restored) => {
        if (view.isConnected) draw(null, null, restored);
      });
    };
    for (const form of $$("[data-bookmark-note]", list)) form.onsubmit = (event) => {
      event.preventDefault();
      const target = entries[Number(form.dataset.bookmarkNote)];
      const note = $("textarea", form).value.trim().slice(0, BOOKMARK_NOTE_LIMIT);
      const tags = normalizeBookmarkTags($('[name="tags"]', form).value.split(","));
      const current = readBookmarks();
      const status = $("[role=status]", form);
      if (!current.some((entry) => sameBookmark(entry, target))) {
        status.textContent = "This passage is no longer saved.";
        return;
      }
      if (writeBookmarks(current.map((entry) => sameBookmark(entry, target) ? { ...entry, note, tags } : entry))) draw(null, target);
    };
    if (edited) {
      const index = entries.findIndex((entry) => sameBookmark(entry, edited));
      const form = index >= 0 ? $(`[data-bookmark-note="${index}"]`, list) : null;
      if (form) {
        form.closest("details").open = true;
        $("[role=status]", form).textContent = "Note and tags saved.";
        $('button[type="submit"]', form).focus();
      } else {
        tagFilter.focus();
        toast("Note and tags saved.");
      }
    }
    if (focusIndex !== null) (buttons[Math.min(focusIndex, buttons.length - 1)] || filter).focus();
    if (pinTarget) {
      const index = entries.findIndex((entry) => sameBookmark(entry, pinTarget));
      ($(`[data-pin-bookmark="${index}"]`, list) || pinned).focus();
    }
  }
  const reset = () => { page = 0; draw(); };
  filter.oninput = tagFilter.onchange = workFilter.onchange = sort.onchange = pinned.onchange = reset;
  prev.onclick = () => { page--; draw(); status.scrollIntoView({ block: "nearest" }); };
  next.onclick = () => { page++; draw(); status.scrollIntoView({ block: "nearest" }); };
  $("#lw-bookmark-reset", view).onclick = () => {
    filter.value = tagFilter.value = workFilter.value = "";
    sort.value = "recent";
    pinned.checked = false;
    reset();
  };
  draw();
}

function updateSourceBookmarkNavigation(view, position, saved, markerMode) {
  const nav = $("#lw-source-bookmark-nav", view);
  const bookmarks = saved.filter((entry) => entry.work === position.work).sort(compareSourcePositions);
  const byLine = new Map();
  for (const entry of bookmarks) {
    if (!byLine.has(entry.line)) byLine.set(entry.line, []);
    byLine.get(entry.line).push(entry);
  }
  for (const marker of $$("[data-source-bookmark-line]", view)) {
    const { sourceBookmarkLine, sourceBookmarkFrom, sourceBookmarkTo } = marker.dataset;
    const entries = (markerMode === "hidden" ? [] : byLine.get(Number(sourceBookmarkLine)) || [])
      .filter((entry) => entry.column >= Number(sourceBookmarkFrom) && entry.column <= Number(sourceBookmarkTo));
    marker.hidden = !entries.length;
    marker.innerHTML = entries.map((entry) => {
      const label = [entry.pinned === true ? "Pinned passage" : "Saved passage",
        entry.column > 1 ? `Column ${fmt(entry.column)}` : "", ...entry.tags].filter(Boolean).join(" · ");
      const note = markerMode === "notes" ? compactText(entry.note) : "";
      const preview = note.length > 140 ? note.slice(0, 139) + "…" : note;
      return `<div class="lw-source-bookmark-item">
        <a class="lw-source-bookmark-marker" href="${bookmarkHref(entry)}"${sameBookmark(entry, position) ? ' aria-current="location"' : ""}>${esc(label)}</a>
        ${preview ? `<small class="lw-source-bookmark-note muted">${esc(preview)}</small>` : ""}
      </div>`;
    }).join("");
  }
  nav.hidden = !bookmarks.length;
  $("#lw-bookmark-marker-control", view).hidden = !bookmarks.length;
  if (!bookmarks.length) { nav.replaceChildren(); return; }
  const current = bookmarks.findIndex((entry) => sameBookmark(entry, position));
  const later = bookmarks.findIndex((entry) => compareSourcePositions(entry, position) > 0);
  const previous = bookmarks[current >= 0 ? current - 1 : (later < 0 ? bookmarks.length : later) - 1];
  const next = bookmarks[later];
  const jump = (entry, label) => entry ? `<a class="btn btn-sm" href="${bookmarkHref(entry)}">${label}</a>` : "";
  nav.innerHTML = `
    <span class="muted">${current >= 0 ? `Saved passage ${fmt(current + 1)} of ${fmt(bookmarks.length)}` :
      `${fmt(bookmarks.length)} saved ${bookmarks.length === 1 ? "passage" : "passages"} in this work`}</span>
    ${jump(previous, "Previous saved passage")}
    ${jump(next, "Next saved passage")}
    <label>Jump to <select class="field" id="lw-source-bookmark-jump">
      <option value="">Saved passage</option>
      ${bookmarks.map((entry, index) => {
        const where = sourceLines(entry) + (entry.column > 1 ? `, column ${fmt(entry.column)}` : "");
        const preview = compactText(entry.excerpt).slice(0, 70);
        return `<option value="${index}"${index === current ? " selected" : ""}>${where}${preview ? " · " + esc(preview) : ""}</option>`;
      }).join("")}
    </select></label>`;
  const select = $("#lw-source-bookmark-jump", nav);
  select.onchange = () => {
    const bookmark = select.value === "" ? null : bookmarks[Number(select.value)];
    if (bookmark) location.hash = bookmarkHref(bookmark).slice(1);
  };
}

function wireSavePassage(view, entry, getDialogueState, lineBookmarks) {
  const button = $("#lw-save-passage", view);
  const updateView = $("#lw-update-saved-view", view);
  const pinButton = $("#lw-pin-source-passage", view);
  const status = $("#lw-save-status", view);
  const noteEditor = $("#lw-source-note-editor", view);
  const noteInput = $("#lw-source-note", noteEditor);
  const tagsInput = $("#lw-source-tags", noteEditor);
  const noteSummary = $("summary", noteEditor);
  const markerSelect = $("#lw-bookmark-marker-mode", view);
  const lineButtons = $$("[data-save-source-line]", view);
  try {
    const mode = localStorage.getItem(bookmarkMarkerKey());
    if (["markers", "notes", "hidden"].includes(mode)) markerSelect.value = mode;
  } catch {
    // Default to showing markers when browser storage is unavailable.
  }
  markerSelect.onchange = () => {
    try { localStorage.setItem(bookmarkMarkerKey(), markerSelect.value); } catch {}
    updateSourceBookmarkNavigation(view, entry, readBookmarks(), markerSelect.value);
  };
  const savedAtPosition = () => readBookmarks().find((item) => sameBookmark(item, entry));
  const capture = (target = entry) => ({ ...target, dialogue: getDialogueState?.() });
  const update = (message) => {
    const bookmarks = readBookmarks();
    const saved = bookmarks.find((item) => sameBookmark(item, entry));
    button.setAttribute("aria-pressed", String(!!saved));
    updateView.hidden = !saved;
    pinButton.setAttribute("aria-pressed", String(saved?.pinned === true));
    noteSummary.textContent = saved?.note || saved?.tags.length ? "Edit private note and tags" : "Add private note or tags";
    status.textContent = message || (saved ? "Passage saved" : "");
    const savedPositions = new Set(bookmarks.filter((item) => item.work === entry.work).map(scenePositionKey));
    for (const lineButton of lineButtons) {
      const target = lineBookmarks.get(Number(lineButton.dataset.saveSourceLine));
      lineButton.setAttribute("aria-pressed", String(savedPositions.has(scenePositionKey(target))));
    }
    updateSourceBookmarkNavigation(view, entry, bookmarks, markerSelect.value);
  };
  function toggleBookmark(target, control) {
    const existing = readBookmarks();
    const saved = existing.some((item) => sameBookmark(item, target));
    if (saved) {
      removeBookmark(target, () => update("Passage removed"), () => {
        if (!view.isConnected) return;
        update("Passage restored");
        control.focus();
      });
    } else if (writeBookmarks([capture(target), ...existing])) update("Passage saved");
  }
  button.onclick = () => toggleBookmark(entry, button);
  pinButton.onclick = () => {
    const existing = readBookmarks();
    const index = existing.findIndex((item) => sameBookmark(item, entry));
    const pinned = existing[index]?.pinned !== true;
    if (index < 0) existing.unshift({ ...capture(), pinned });
    else existing[index] = { ...existing[index], pinned };
    if (writeBookmarks(existing)) update(pinned ? "Passage pinned." : "Passage unpinned.");
  };
  for (const lineButton of lineButtons) lineButton.onclick = () =>
    toggleBookmark(lineBookmarks.get(Number(lineButton.dataset.saveSourceLine)), lineButton);
  updateView.onclick = () => {
    const existing = readBookmarks();
    const index = existing.findIndex((item) => sameBookmark(item, entry));
    if (index < 0) {
      button.focus();
      update("This passage is no longer saved.");
      return;
    }
    const saved = existing[index];
    existing[index] = { ...saved, ...capture() };
    if (writeBookmarks(existing)) update("Saved view updated. Your note is still attached.");
  };
  $("form", noteEditor).onsubmit = (event) => {
    event.preventDefault();
    const note = noteInput.value.trim().slice(0, BOOKMARK_NOTE_LIMIT);
    const tags = normalizeBookmarkTags(tagsInput.value.split(","));
    const entries = readBookmarks();
    const index = entries.findIndex((item) => sameBookmark(item, entry));
    if (index < 0 && !note && !tags.length) {
      update("Enter a note or tag to save this passage.");
      noteInput.focus();
      return;
    }
    if (index < 0) entries.unshift({ ...capture(), note, tags });
    else entries[index] = { ...entries[index], note, tags };
    if (!writeBookmarks(entries)) return;
    noteInput.value = note;
    tagsInput.value = tags.join(", ");
    update("Note and tags saved.");
  };
  const saved = savedAtPosition();
  noteInput.value = saved?.note || "";
  tagsInput.value = saved?.tags.join(", ") || "";
  update();
}

function wireCopyWikiLink(view, button, fallback, getHref, message) {
  button.onclick = async () => {
    const link = new URL(getHref(), location.href).href;
    try {
      await navigator.clipboard.writeText(link);
      toast(message);
    } catch {
      if (!view.isConnected) return;
      $("input", fallback).value = link;
      fallback.hidden = false;
      $("input", fallback).select();
    }
  };
}

function searchSource(lines, query, whole) {
  const starts = [];
  let length = 0;
  const parts = [];
  for (const [index, line] of lines.entries()) {
    if (!line) continue;
    starts.push({ offset: length, line: index + 1 });
    parts.push(line);
    length += line.length + 1;
  }
  const pattern = queryPattern(query, whole);
  const text = parts.join(" ");
  const matches = [];
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    while (starts[cursor + 1]?.offset <= match.index) cursor++;
    matches.push({ offset: match.index, length: match[0].length, line: starts[cursor].line, column: match.index - starts[cursor].offset + 1 });
  }
  return { text, matches, offsets: new Map(starts.map(({ line, offset }) => [line, offset])) };
}

function passageExcerpt(text, offset, length) {
  const end = offset + length;
  const from = Math.max(0, offset - 75), to = Math.min(text.length, end + 100);
  return {
    before: (from ? "…" : "") + text.slice(from, offset),
    match: text.slice(offset, end),
    after: text.slice(end, to) + (to < text.length ? "…" : ""),
  };
}

function markedExcerpt({ before, match, after }) {
  return `${esc(before)}<mark>${esc(match)}</mark>${esc(after)}`;
}

const SOURCE_MATCH_PAGE_SIZE = 24;

function wireSourceMatches(view, text, matches, selection, matchHref) {
  const container = $("#lw-source-matches", view);
  if (!container) return;
  const pageSize = SOURCE_MATCH_PAGE_SIZE;
  let page = Math.floor(Math.max(0, selection) / pageSize);
  const list = $(".lw-results", container);
  const status = $("[role=status]", container);
  const previous = $("[data-match-page=previous]", container);
  const next = $("[data-match-page=next]", container);
  const draw = () => {
    const start = page * pageSize, end = Math.min(matches.length, start + pageSize);
    status.textContent = `${fmt(start + 1)} to ${fmt(end)} of ${fmt(matches.length)} matches`;
    list.innerHTML = matches.slice(start, end).map((match, index) => {
      const number = start + index;
      const excerpt = passageExcerpt(text, match.offset, match.length);
      return `<a href="${matchHref(match)}"${number === selection ? ' aria-current="location"' : ""}>
        <small>Match ${fmt(number + 1)} · Line ${fmt(match.line)}${match.column > 1 ? `, column ${fmt(match.column)}` : ""}${match.sectionTitle ? ` · ${esc(match.sectionTitle)}` : ""}</small>
        <span>${markedExcerpt(excerpt)}</span></a>`;
    }).join("");
    if (previous) previous.disabled = start === 0;
    if (next) next.disabled = end === matches.length;
  };
  container.ontoggle = () => { if (container.open && !list.children.length) draw(); };
  if (container.open) draw();
  if (previous) previous.onclick = () => { page--; draw(); };
  if (next) next.onclick = () => { page++; draw(); };
}

function proseSectionHeading(work) {
  const plural = { log: "Log entries", report: "Reports", day: "Days", episode: "Episodes", chapter: "Chapters" };
  const kinds = [...new Set(work.sectionKinds || [])].filter((kind) => plural[kind]);
  if (kinds.length > 1) return kinds.map((kind) => plural[kind]).join(" and ");
  return plural[kinds[0] || work.sectionType] || "Text sections";
}

function sourceOutlineEntries(work, lineCount) {
  const sectionLabel = ({ log: "Log entry", report: "Report", day: "Day", episode: "Episode", chapter: "Chapter", section: "Section" })[work.sectionType] || "Chapter";
  return [
    ...(work.chapters || []).map((title, index) => ({ title, line: work.chapterLines?.[index], column: work.chapterColumns?.[index], type: work.sectionKinds?.[index] ? ({ log: "Log entry", report: "Report", day: "Day", episode: "Episode", chapter: "Chapter" })[work.sectionKinds[index]] || "Section" : sectionLabel })),
    ...(work.sceneList || []).map((scene) => ({ title: scene.h, line: scene.line, column: scene.column, type: "Scene" })),
    ...(work.songs || []).map((song) => ({ title: song.title, line: song.line, column: song.column, type: "Song" })),
    ...(work.musicCues || []).map((cue) => ({
      title: cue.title === "Instrumental cue" ? `Score ${cue.kind}` : cue.title,
      line: cue.line,
      column: cue.sourceColumn ?? cue.column,
      type: "Score cue",
    })),
  ].filter((entry) => Number.isInteger(entry.line) && entry.line > 0 && entry.line <= lineCount)
    .sort(compareSourcePositions);
}

function compareSourcePositions(a, b) {
  return a.line - b.line || (a.column || 1) - (b.column || 1);
}

function sourceMatchSections(sections, matches) {
  if (!sections.length) return [];
  const buckets = [];
  if (compareSourcePositions(sections[0], { line: 1, column: 1 }) > 0) {
    buckets.push({ title: "Before the first section", line: 1, column: 1, key: "opening", matches: [] });
  }
  for (const section of sections) {
    const last = buckets[buckets.length - 1];
    if (!last || compareSourcePositions(last, section) !== 0) {
      buckets.push({ ...section, key: `${section.line}-${section.column || 1}`, matches: [] });
    }
  }
  let index = 0;
  for (const match of matches) {
    while (buckets[index + 1] && compareSourcePositions(buckets[index + 1], match) <= 0) index++;
    match.sectionTitle = buckets[index].title;
    buckets[index].matches.push(match);
  }
  return buckets;
}

function sourceOutline(entries, sections, line, column, href) {
  if (!entries.length) return "";

  const firstLater = sections.findIndex((entry) => compareSourcePositions(entry, { line, column }) > 0);
  const current = sections[firstLater < 0 ? sections.length - 1 : firstLater - 1];
  const previous = current ? sections[sections.indexOf(current) - 1] : null;
  const next = sections[firstLater];
  const active = entries.find((entry) => entry.line === line && (entry.column || 1) === column) || current;
  const outlineRows = entries.map((entry) => {
    const position = entry.column > 1 ? `${sourceLines(entry)}, column ${fmt(entry.column)}` : sourceLines(entry);
    return `<li data-outline-row><a href="${href(entry)}"${entry === active ? ' aria-current="location"' : ""}>
      <small>${entry.type} · ${position}</small><span>${esc(entry.title)}</span></a></li>`;
  }).join("");
  return `<nav aria-label="Source sections" class="lw-source-sections">
    ${current ? `<p class="muted">Current ${current.type.toLowerCase()} · <a href="${href(current)}">${esc(current.title)}</a></p>` : ""}
    ${previous || next ? `<div class="lw-tools">
      ${previous ? `<a class="btn btn-sm" href="${href(previous)}">Previous ${previous.type.toLowerCase()}</a>` : ""}
      ${next ? `<a class="btn btn-sm" href="${href(next)}">Next ${next.type.toLowerCase()}</a>` : ""}
    </div>` : ""}
    <details class="lw-act">
      <summary>Source outline <small class="muted">· ${fmt(entries.length)} entries</small></summary>
      <div class="lw-source-outline">
        <label for="lw-outline-filter">Filter the outline</label>
        <input class="field" id="lw-outline-filter" type="search">
        <p id="lw-outline-empty" role="status" hidden>No matching outline entries.</p>
        <ol>${outlineRows}</ol>
      </div>
    </details>
  </nav>`;
}

function sceneReaderGuide(d, work, scene, { previous, next, link, query, whole }) {
  const neighbors = (entry, label) => entry
    ? `<a class="btn btn-sm" href="${sourceHref(work.id, entry.line, entry.column, query, { whole, scene: scenePositionKey(entry) })}">${label}</a>`
    : "";
  const roles = (scene.who || []).map((name) => ({
    name,
    character: d.chars.get(work.series + ":" + slug(name)),
    speech: scene.speech && Object.hasOwn(scene.speech, name) ? scene.speech[name] : null,
  })).sort((a, b) => {
    if (!a.speech || !b.speech) return Number(!!b.speech) - Number(!!a.speech) || a.name.localeCompare(b.name);
    return compareSourcePositions(a.speech, b.speech) || a.name.localeCompare(b.name);
  });
  const rows = roles.map(({ name, character, speech }) => {
    const label = esc(character ? charName(character) : pretty(name));
    const position = speech?.line ? sourceLines(speech) + (speech.column > 1 ? `, column ${fmt(speech.column)}` : "") : "";
    return `<tr><td>${character ? `<a href="${charHref(character)}">${label}</a>` : label}</td>
      <td>${speech?.count ? fmt(speech.count) : ""}</td>
      <td>${position ? `<a href="${link(speech.line, speech.column)}" aria-label="First detected dialogue for ${label}, ${position}">${position}</a>` : "Unavailable"}</td></tr>`;
  }).join("");
  return `
    <nav class="lw-tools" aria-label="Scene navigation">
      ${neighbors(previous, "Previous scene")}
      <a class="btn btn-sm" href="${link(scene.line, scene.column)}">Scene start</a>
      ${neighbors(next, "Next scene")}
    </nav>
    ${roles.length ? `<details class="lw-act"><summary>Scene cast <small class="muted">· ${fmt(roles.length)}</small></summary>
      <div class="lw-table-wrap"><table class="lw-table"><thead><tr><th>Speaker</th><th>Detected lines</th><th>First dialogue</th></tr></thead><tbody>${rows}</tbody></table></div>
    </details>` : ""}
    ${scene.dialogue?.length ? `<details class="lw-act" id="lw-scene-dialogue"><summary>Browse dialogue <small class="muted">· ${fmt(scene.dialogue.length)} entries</small></summary>
      <div class="lw-source-outline">
        <div class="lw-search-filters">
          <label>Speaker <select class="field" id="lw-dialogue-speaker"><option value="">All speakers</option>
            ${roles.map(({ name, character }) => `<option value="${esc(name)}">${esc(character ? charName(character) : pretty(name))}</option>`).join("")}</select></label>
          <label>Filter excerpts <input class="field" type="search" id="lw-dialogue-filter" maxlength="160"></label>
        </div>
        <p class="muted" role="status"></p>
        <nav class="lw-tools" aria-label="Dialogue navigation">
          <a class="btn btn-sm" data-dialogue-earlier hidden>Previous line</a>
          <a class="btn btn-sm" data-dialogue-later hidden>Next line</a>
          <button class="btn btn-sm" type="button" data-dialogue-show-source>Jump to source line</button>
          <a data-dialogue-character hidden>Open character dialogue index</a>
        </nav>
        <div class="lw-results"></div>
        <nav class="lw-pager" aria-label="Dialogue pages" hidden>
          <button class="btn btn-sm" type="button" data-dialogue-prev>Previous page</button>
          <button class="btn btn-sm" type="button" data-dialogue-next>Next page</button>
        </nav>
      </div>
    </details>` : ""}`;
}

function wireSceneDialogue(view, d, work, scene, number, link, position, state) {
  const guide = $("#lw-scene-dialogue", view);
  if (!guide) return;
  const speaker = $("#lw-dialogue-speaker", guide), filter = $("#lw-dialogue-filter", guide);
  const list = $(".lw-results", guide), status = $("[role=status]", guide);
  const pager = $(".lw-pager", guide), previous = $("[data-dialogue-prev]", guide), next = $("[data-dialogue-next]", guide);
  const earlier = $("[data-dialogue-earlier]", guide), later = $("[data-dialogue-later]", guide);
  const characterLink = $("[data-dialogue-character]", guide);
  const sourceLine = $(".lw-source-current", view);
  const back = $("#lw-back-to-dialogue", view);
  const showSource = $("[data-dialogue-show-source]", guide);
  const pageSize = 24;
  if ([...speaker.options].some((option) => option.value === state?.speaker)) speaker.value = state.speaker;
  filter.value = (state?.text || "").slice(0, 160);
  let indexed, page = Math.max(0, (parseInt(state?.page, 10) || 1) - 1);
  const dialogueState = (targetPage) => ({ speaker: speaker.value, text: filter.value.trim(), page: targetPage + 1 });
  const entryHref = (entry, targetPage) => sourceDialogueHref(link(entry.line, entry.column), dialogueState(targetPage));
  function focusPosition(element) {
    element.scrollIntoView({ block: "center" });
    element.focus({ preventScroll: true });
  }
  if (back) back.onclick = () => {
    guide.open = true;
    if (!indexed) draw();
    focusPosition($('[aria-current="location"]', list) || $("summary", guide));
  };
  showSource.onclick = () => { if (sourceLine) focusPosition(sourceLine); };
  function draw() {
    indexed ??= scene.dialogue.map(([name, line, column, excerpt]) => {
      const character = d.chars.get(work.series + ":" + slug(name));
      return { name, line, column, excerpt, label: character ? charName(character) : pretty(name), text: articleSearchText(excerpt) };
    }).sort(compareSourcePositions);
    const words = articleSearchText(filter.value).split(" ").filter(Boolean);
    const matches = indexed.filter((entry) => (!speaker.value || speaker.value === entry.name) &&
      words.every((word) => entry.text.includes(word)));
    page = Math.min(page, Math.max(0, Math.ceil(matches.length / pageSize) - 1));
    const start = page * pageSize, end = Math.min(start + pageSize, matches.length);
    const selected = matches.findIndex((entry) => compareSourcePositions(entry, position) === 0);
    const firstLater = matches.findIndex((entry) => compareSourcePositions(entry, position) > 0);
    const lower = selected >= 0 ? selected - 1 : (firstLater < 0 ? matches.length : firstLater) - 1;
    const higher = selected >= 0 ? selected + 1 : firstLater;
    for (const [control, index] of [[earlier, lower], [later, higher]]) {
      control.hidden = !matches[index];
      if (matches[index]) control.href = entryHref(matches[index], Math.floor(index / pageSize));
    }
    const name = speaker.value || matches[selected]?.name;
    const character = name && d.chars.get(work.series + ":" + slug(name));
    characterLink.hidden = !character || !number;
    if (character && number) characterLink.href = characterDialogueHref(character, { work: work.id, scene: String(number) });
    status.textContent = matches.length ? `${fmt(start + 1)} to ${fmt(end)} of ${fmt(matches.length)} dialogue entries${selected >= 0 ? ` · Current entry ${fmt(selected + 1)}` : ""}` : "No excerpts match these filters.";
    list.innerHTML = matches.slice(start, end).map((entry, index) => `<a href="${entryHref(entry, page)}"${start + index === selected ? ' aria-current="location"' : ""}>
      <strong>${esc(entry.label)}</strong><small>${sourceLines(entry)}${entry.column > 1 ? `, column ${fmt(entry.column)}` : ""}</small>
      <span>${esc(entry.excerpt)}</span></a>`).join("");
    pager.hidden = matches.length <= pageSize;
    previous.disabled = start === 0;
    next.disabled = end === matches.length;
  }
  guide.ontoggle = () => { if (guide.open && !indexed) draw(); };
  if (state) {
    guide.open = true;
    draw();
  }
  speaker.onchange = filter.oninput = () => { page = 0; draw(); };
  previous.onclick = () => { page--; draw(); status.scrollIntoView({ block: "nearest" }); };
  next.onclick = () => { page++; draw(); status.scrollIntoView({ block: "nearest" }); };
  return () => guide.open ? dialogueState(page) : null;
}

async function sourcePage(view, d, id, requestedLine, requestedColumn, rawQuery = "", showMatches = false, requestedScope = "", whole = false, sceneKey = "", dialogueState = null) {
  const work = Object.hasOwn(d.work, id) ? d.work[id] : null;
  if (!work) return homePage(view, d);
  if (!canViewSource(work)) return workPage(view, d, id);
  const crumbs = [[work.title, workHref(id).slice(1)], ["Source", location.hash.slice(1)]];
  shell(view, crumbs, `<h1 class="lw-title">${esc(work.title)}</h1><p role="status">Loading source…</p>`);
  let lines;
  try {
    const response = await fetch(work.file);
    if (!response.ok) throw new Error("Source unavailable");
    const text = await response.text();
    lines = text.replace(/^\uFEFF/, "").split(/\r\n?|\n/);
  } catch {
    if (view.isConnected) shell(view, crumbs, `<h1 class="lw-title">${esc(work.title)}</h1><p role="status">The text source could not be loaded.</p><a class="btn" href="${workHref(id)}">Back to wiki article</a>`);
    return;
  }
  if (!view.isConnected) return;
  const query = compactText(rawQuery).slice(0, 240);
  const normalized = query || sceneKey ? lines.map((line) => compactText(line.replace(/^\s*#+\s*/, ""))) : null;
  const { text: searchableText, matches: sourceMatches, offsets } = query ? searchSource(normalized, query, whole) : { matches: [], offsets: new Map() };
  const outline = sourceOutlineEntries(work, lines.length);
  const sections = outline.filter((entry) => entry.type === "Chapter" || entry.type === "Scene");
  const scenes = sections.filter((entry) => entry.type === "Scene");
  const sceneIndex = scenes.findIndex((entry) => scenePositionKey(entry) === sceneKey);
  const range = scenes[sceneIndex];
  const end = range ? scenes.find((entry) => compareSourcePositions(entry, range) > 0) : null;
  const previousScene = scenes[sceneIndex - 1];
  const sceneDetails = range && work.sceneList?.find((scene) => scenePositionKey(scene) === sceneKey);
  const firstLine = range?.line || 1;
  const lastLine = end ? end.line - ((end.column || 1) === 1 ? 1 : 0) : lines.length;
  const lowColumn = (line) => range && line === firstLine ? (range.column || 1) : 1;
  const highColumn = (line) => end && line === end.line ? end.column - 1 : (normalized?.[line - 1] ?? lines[line - 1]).length + 1;
  const endOffset = end && offsets.has(end.line) ? offsets.get(end.line) + (end.column || 1) - 1 : Infinity;
  const allMatches = range ? sourceMatches.filter((match) => compareSourcePositions(match, range) >= 0 &&
    match.offset + match.length <= endOffset) : sourceMatches;
  const buckets = query && !range ? sourceMatchSections(sections, allMatches) : [];
  const scope = buckets.find((section) => section.key === requestedScope);
  const matches = scope?.matches || allMatches;
  const sourceNav = (line, column, { phrase = query, key = scope?.key, open = showMatches, onlyWords = whole } = {}) =>
    sourceHref(id, line, column, phrase, { open, scope: key, whole: onlyWords, scene: range ? sceneKey : "" });
  let line = Math.min(lastLine, Math.max(firstLine, parseInt(requestedLine, 10) || 1));
  let column = Math.max(lowColumn(line), Math.min(highColumn(line), parseInt(requestedColumn, 10) || 1));
  const selection = requestedLine === "0" && matches.length ? 0 :
    matches.findIndex((match) => match.line === line && match.column === column);
  const active = matches[selection];
  if (active) ({ line, column } = active);
  else if (requestedLine === "0" && scope) ({ line, column = 1 } = scope);
  if (requestedLine !== "0" || active) rememberSourceProgress(work.id, line, column);
  const firstLater = matches.findIndex((match) => match.line > line || (match.line === line && match.column > column));
  const prev = active ? matches[selection - 1] : matches[firstLater < 0 ? matches.length - 1 : firstLater - 1];
  const next = active ? matches[selection + 1] : matches[firstLater];
  const matchHref = (match) => sourceNav(match.line, match.column);
  const from = Math.max(firstLine, line - 8), to = Math.min(lastLine, line + 15);
  const lineBookmarks = new Map();
  const bookmarkView = { work: id, query, whole, scope: scope?.key, openMatches: showMatches, scene: range ? sceneKey : "" };
  const rows = lines.slice(from - 1, to).map((raw, index) => {
    const number = from + index;
    const selected = number === line;
    // Keep raw source columns intact when opening a direct line/column link.
    // Compressing a long line here shifts the displayed excerpt away from its
    // indexed source position.
    const text = normalized?.[number - 1] ?? raw;
    const floor = Math.min(text.length, lowColumn(number) - 1);
    const ceiling = Math.min(text.length, highColumn(number) - (end && number === end.line ? 0 : 1));
    const start = selected ? Math.max(floor, Math.min(ceiling - 500, column - 201)) : floor;
    const stop = Math.min(ceiling, start + 1600);
    const targetColumn = selected ? column : floor + 1;
    const targetOffset = Math.min(ceiling, targetColumn - 1);
    const previewStart = Math.max(floor, targetOffset - 75), previewEnd = Math.min(ceiling, targetOffset + 100);
    if (text.slice(floor, ceiling).trim()) {
      lineBookmarks.set(number, { ...bookmarkView, line: number, column: targetColumn,
        excerpt: (previewStart > floor ? "…" : "") + compactText(text.slice(previewStart, previewEnd)) + (previewEnd < ceiling ? "…" : "") });
    }
    let excerpt = esc(text.slice(start, stop)) || " ";
    const rowOffset = offsets.get(number);
    if (active && rowOffset !== undefined) {
      const a = Math.max(start, active.offset - rowOffset);
      const b = Math.min(stop, active.offset + active.length - rowOffset);
      if (a < b) excerpt = esc(text.slice(start, a)) + "<mark>" + esc(text.slice(a, b)) + "</mark>" + esc(text.slice(b, stop));
    }
    const content = `${start > floor ? "…" : ""}${excerpt}${stop < ceiling ? "…" : ""}`;
    const earlier = selected && start > floor ? `<a class="lw-source-more" href="${sourceNav(line, Math.max(floor + 1, start - 1000))}">Earlier in this line</a>` : "";
    const later = stop < ceiling ? `<a class="lw-source-more" href="${sourceNav(number, Math.min(highColumn(number), stop + 201))}">Continue this line</a>` : "";
    const positionLabel = `Line ${fmt(number)}${targetColumn > 1 ? `, column ${fmt(targetColumn)}` : ""}`;
    return `<li class="${selected ? "lw-source-current" : ""}"${selected ? ' aria-current="location" tabindex="-1"' : ""}><span class="lw-source-gutter">${fmt(number)}
      ${lineBookmarks.has(number) ? `<button class="icon-btn lw-source-pin-line" type="button" data-save-source-line="${number}" aria-pressed="false"
        aria-label="Bookmark ${positionLabel}" title="Bookmark ${positionLabel}">${icon("bookmark")}</button>` : ""}</span>
      <div>${content}${earlier}${later}<div class="lw-source-bookmark-markers" data-source-bookmark-line="${number}"
        data-source-bookmark-from="${lowColumn(number)}" data-source-bookmark-to="${highColumn(number)}" hidden></div></div></li>`;
  }).join("");
  shell(view, crumbs, `<h1 class="lw-title">${esc(work.title)}</h1><p class="lw-sub">Source lines ${fmt(from)} to ${fmt(to)} of ${fmt(lines.length)}</p>
    ${range ? `<p class="lw-note"><strong>${esc(pretty(range.title))}</strong> · Scene view
      <a href="${sourceHref(id, line, column, query, { whole })}">Read in full script</a></p>` : ""}
    ${sceneDetails ? sceneReaderGuide(d, work, sceneDetails, { previous: previousScene, next: end, link: sourceNav, query, whole }) : ""}
    <div class="lw-tools"><a class="btn" href="${workHref(id)}">Wiki article</a><form id="lw-line-form"><label for="lw-line">Go to line</label>
    <input class="field" id="lw-line" type="number" min="${firstLine}" max="${lastLine}" value="${line}" required><button class="btn">Go</button></form></div>
    <div class="lw-tools"><button class="btn btn-sm" id="lw-save-passage" type="button" aria-pressed="false">Save passage</button>
    <button class="btn btn-sm" id="lw-update-saved-view" type="button" hidden>Update saved view</button>
    <button class="btn btn-sm" id="lw-pin-source-passage" type="button" aria-pressed="false">Pin passage</button>
    <button class="btn btn-sm" id="lw-copy-passage" type="button">Copy passage link</button>
    <a href="#lore/bookmarks/${encodeURIComponent(id)}">Saved passages in this work</a><span class="muted" id="lw-save-status" role="status"></span></div>
    <nav id="lw-source-bookmark-nav" class="lw-tools" aria-label="Saved passages in this work" hidden></nav>
    <div class="lw-tools" id="lw-bookmark-marker-control" hidden>
      <label>Saved markers <select class="field" id="lw-bookmark-marker-mode">
        <option value="markers">Show markers</option>
        <option value="notes">Show markers and notes</option>
        <option value="hidden">Hide markers</option>
      </select></label>
    </div>
    <details class="lw-act lw-bookmark-note" id="lw-source-note-editor">
      <summary>Add private note or tags</summary>
      <form class="lw-source-outline">
        <label for="lw-source-note">Note for this passage <span class="muted">· up to ${fmt(BOOKMARK_NOTE_LIMIT)} characters</span></label>
        <textarea class="field" id="lw-source-note" maxlength="${BOOKMARK_NOTE_LIMIT}" rows="3"></textarea>
        <label for="lw-source-tags">Tags, separated by commas</label>
        <input class="field" id="lw-source-tags" type="text" maxlength="400">
        <div class="lw-tools"><button class="btn btn-sm" type="submit">Save note and tags</button></div>
      </form>
    </details>
    <label id="lw-passage-link" hidden>Copy this link <input class="field" type="text" readonly></label>
    <form class="lw-source-search" id="lw-source-search">
      <label for="lw-source-query">Find in this ${range ? "scene" : "work"}</label>
      <input class="field" id="lw-source-query" type="search" maxlength="240" value="${esc(query)}">
      <label><input id="lw-source-whole" type="checkbox"${whole ? " checked" : ""}> Whole words</label>
      <button class="btn">Find</button>
    </form>
    ${buckets.length > 1 ? `<div class="lw-source-search"><label for="lw-match-scope">Look in</label>
      <select class="field" id="lw-match-scope">
        <option value="">Entire work (${fmt(allMatches.length)})</option>
        ${buckets.map((section) => `<option value="${section.key}"${scope === section ? " selected" : ""}>${esc(section.title)} (${fmt(section.matches.length)}) · ${sourceLines(section)}${section.column > 1 ? `, column ${fmt(section.column)}` : ""}</option>`).join("")}
      </select></div>` : ""}
    ${query ? `<nav class="lw-tools" aria-label="Matches in this work">
      <span role="status">${active ? `Match ${fmt(selection + 1)} of ${fmt(matches.length)}` : matches.length ? `${fmt(matches.length)} matches` : scope ? "No matches in this section" : "No matches"}</span>
      ${prev ? `<a class="btn btn-sm" href="${matchHref(prev)}">Previous match</a>` : ""}
      ${next ? `<a class="btn btn-sm" href="${matchHref(next)}">Next match</a>` : ""}
      <a href="${sourceNav(line, column, { phrase: "" })}">Clear search</a>
    </nav>` : ""}
    ${matches.length > 2 ? `<form class="lw-source-search" id="lw-match-form">
      <label for="lw-match-number">Go to match</label>
      <input class="field" id="lw-match-number" type="number" min="1" max="${matches.length}" value="${selection + 1 || ""}" required>
      <button class="btn">Go</button>
    </form>` : ""}
    ${matches.length ? `<details class="lw-act" id="lw-source-matches"${showMatches ? " open" : ""}>
      <summary>Browse all matches <small class="muted">· ${fmt(matches.length)}</small></summary>
      <div class="lw-source-outline">
        <p role="status" class="muted"></p>
        <div class="lw-results"></div>
        ${matches.length > SOURCE_MATCH_PAGE_SIZE ? `<nav class="lw-pager" aria-label="Match list pages">
          <button class="btn btn-sm" type="button" data-match-page="previous">Previous page</button>
          <button class="btn btn-sm" type="button" data-match-page="next">Next page</button>
        </nav>` : ""}
      </div>
    </details>` : ""}
    ${sourceOutline(outline, sections, line, column, (entry) => range
      ? sourceHref(id, entry.line, entry.column, query, { whole, scene: entry.type === "Scene" ? scenePositionKey(entry) : "" })
      : sourceNav(entry.line, entry.column))}
    ${sceneDetails?.dialogue?.length ? `<div class="lw-tools"><button class="btn btn-sm" type="button" id="lw-back-to-dialogue">Back to dialogue list</button></div>` : ""}
    <ol class="lw-source" aria-label="Source excerpt">${rows}</ol>
    <nav class="lw-pager" aria-label="Source pages">
    ${from > firstLine ? `<a class="btn" href="${sourceNav(Math.max(firstLine, line - 24), 1)}">Earlier lines</a>` : "<span></span>"}
    ${to < lastLine ? `<a class="btn" href="${sourceNav(Math.min(lastLine, line + 24), 1)}">Later lines</a>` : ""}
    </nav>`);
  const bookmarkText = active ? searchableText : compactText(lines[line - 1]);
  const bookmarkOffset = active ? active.offset : Math.min(bookmarkText.length, column - 1);
  const bookmarkExcerpt = passageExcerpt(bookmarkText, bookmarkOffset, active?.length || 0);
  const bookmark = { ...bookmarkView, line, column, excerpt: bookmarkExcerpt.before + bookmarkExcerpt.match + bookmarkExcerpt.after };
  if (lineBookmarks.has(line)) lineBookmarks.set(line, bookmark);
  $("#lw-line-form", view).onsubmit = (event) => {
    event.preventDefault();
    location.hash = sourceNav($("#lw-line", view).valueAsNumber, 1).slice(1);
  };
  $("#lw-source-search", view).onsubmit = (event) => {
    event.preventDefault();
    const value = compactText($("#lw-source-query", view).value).slice(0, 240);
    location.hash = sourceNav(value ? 0 : line, 1, { phrase: value, onlyWords: $("#lw-source-whole", view).checked }).slice(1);
  };
  const scopeControl = $("#lw-match-scope", view);
  if (scopeControl) scopeControl.onchange = () => {
    const target = buckets.find((section) => section.key === scopeControl.value);
    const first = target?.matches[0] || target;
    location.hash = sourceNav(first?.line ?? line, first?.column ?? column, { key: scopeControl.value, open: true }).slice(1);
  };
  const matchForm = $("#lw-match-form", view);
  if (matchForm) matchForm.onsubmit = (event) => {
    event.preventDefault();
    const match = matches[$("#lw-match-number", view).valueAsNumber - 1];
    if (match) location.hash = matchHref(match).slice(1);
  };
  wireSourceMatches(view, searchableText, matches, selection, matchHref);
  let getDialogueState;
  if (sceneDetails?.dialogue?.length) {
    const number = work.sceneList.indexOf(sceneDetails) + 1;
    getDialogueState = wireSceneDialogue(view, d, work, sceneDetails, number, sourceNav, { line, column }, dialogueState);
  }
  wireSavePassage(view, bookmark, getDialogueState, lineBookmarks);
  wireCopyWikiLink(view, $("#lw-copy-passage", view), $("#lw-passage-link", view),
    () => sourceDialogueHref(sourceNav(line, column), getDialogueState?.()), "Passage link copied");
  const outlineFilter = $("#lw-outline-filter", view);
  if (outlineFilter) {
    const entries = $$("[data-outline-row]", view).map((row) => ({ row, text: compactText(row.textContent).toLowerCase() }));
    outlineFilter.oninput = () => {
      const filter = compactText(outlineFilter.value).toLowerCase();
      let visible = 0;
      for (const { row, text } of entries) {
        row.hidden = !text.includes(filter);
        if (!row.hidden) visible++;
      }
      $("#lw-outline-empty", view).hidden = visible > 0;
    };
  }
}

// ---------- work (episode, book, story) ----------
function workPage(view, d, id) {
  const w = d.work[id]; if (!w) return homePage(view, d);
  const s = seriesOf(d, w.series), siblings = d.works.filter((x) => x.series === w.series).sort((a, b) => a.order - b.order), i = siblings.indexOf(w);
  const edition = libraryMatch(w);
  const wl = WORK_LORE?.[id];
  const cast = (w.cast || []).map((x) => ({ ...x, c: d.chars.get(w.series + ":" + slug(x.name)) })).filter((x) => x.c && !NOISE.has(x.name));
  const sceneCounts = new Map();
  for (const scene of w.sceneList || []) {
    for (const name of new Set(scene.who || [])) sceneCounts.set(name, (sceneCounts.get(name) || 0) + 1);
  }
  const body = `<h1 class="lw-title">${esc(w.title)}</h1><p class="lw-sub">${esc(w.label)}${w.label ? " · " : ""}<a href="#lore/s/${w.series}">${esc(s.title)}</a> · ${esc(releaseLabel(w))} · ${esc(indexLabel(w))}</p>
    ${w.idCollision ? `<p class="lw-warn">This source shares catalogue ID ${esc(w.catalogueId)} with another work. The wiki gives this source its own article route.</p>` : ""}
    <h2 class="lw-h2">Synopsis</h2><p>${esc(w.blurb || "No synopsis yet.")}</p>
    ${(wl?.sections || []).map((x) => `<h2 class="lw-h2">${esc(x.h)}</h2>${md(d, x.b)}`).join("")}
    ${w.trivia?.opening ? `<h2 class="lw-h2">Opening</h2><blockquote class="lw-quote">${esc(w.trivia.opening)}</blockquote>` : ""}
    ${sceneGuide(d, w, sceneCounts)}
    ${triviaBox(d, w)}
    ${cast.length ? `<h2 class="lw-h2">${w.cast[0]?.mentions ? "Characters" : "Cast"}</h2><p class="muted">${fmt(cast.length)} indexed names${cast.length > 40 ? ` · <a href="#lore/cat/${w.series}/characters">browse the full character index</a>` : ""}</p><table class="lw-table"><thead><tr><th>Character</th><th>${w.cast[0]?.mentions ? "Mentions" : "Lines"}</th>${sceneCounts.size ? "<th>Speaking scenes</th>" : ""}</tr></thead><tbody>${cast.slice(0, 40).map((x) => {
      const count = sceneCounts.get(x.name);
      return `<tr><td><a href="${charHref(x.c)}">${x.c.cur ? "★ " : ""}${esc(charName(x.c))}</a></td><td><span class="lw-bar"><i style="width:${Math.min(100, (x.lines / (cast[0].lines || 1)) * 100)}%"></i></span>${fmt(x.lines)}</td>${sceneCounts.size ? `<td>${count ? `<button class="btn btn-sm" type="button" data-scene-speaker="${esc(x.name)}" aria-label="Show ${fmt(count)} speaking scenes for ${esc(charName(x.c))}">${fmt(count)}</button>` : "0"}</td>` : ""}</tr>`;
    }).join("")}</tbody></table>` : ""}
    ${workMusic(d, w)}
    ${w.places?.length ? `<h2 class="lw-h2">Locations</h2>${chips(w.places.map((p) => `<a class="lw-chip plain" href="#lore/p/${w.series}/${placeSlug(d, w.series, p.name)}">⌂ ${esc(p.name)} <small>${p.scenes}</small></a>`))}` : ""}
    ${w.chapters?.length ? `<h2 class="lw-h2">${esc(proseSectionHeading(w))}</h2><ol>${w.chapters.map((title, index) => {
      const link = sourceLink(w, { line: w.chapterLines?.[index], column: w.chapterColumns?.[index] });
      return `<li>${esc(title)}${link ? ` <small class="muted">· ${link}</small>` : ""}</li>`;
    }).join("")}</ol>` : ""}
    <div class="lw-pager">${i > 0 ? `<a class="btn" href="${workHref(siblings[i - 1].id)}">← ${esc(siblings[i - 1].title)}</a>` : "<span></span>"}${i < siblings.length - 1 ? `<a class="btn" href="${workHref(siblings[i + 1].id)}">${esc(siblings[i + 1].title)} →</a>` : ""}</div>`;
  const sourceNote = w.sourceStatus === "pending" ? "Text file expected at scheduled release" : w.sourceStatus === "missing" ? "Text source missing" : w.sourceStatus === "empty" ? "Text source is empty" : w.sourceStatus === "no-text-file" && w.kind !== "manga" ? "No text source" : "";
  const parserName = w.processing?.parser === "script" ? "Screenplay extraction" : w.processing?.parser === "prose" ? "Prose extraction" : "";
  const quality = w.processing?.indexQuality;
  const extraction = w.processing ? [
    w.processing.castEntries ? `${fmt(w.processing.castEntries)} cast entries` : "",
    w.processing.chapters ? `${fmt(w.processing.chapters)} chapters` : "",
    w.processing.placeMentions ? `${fmt(w.processing.placeMentions)} place mentions` : "",
    w.processing.dialogueEntries ? `${fmt(w.processing.dialogueEntries)} dialogue entries` : "",
    w.processing.dialogueCharacters ? `${fmt(w.processing.dialogueCharacters)} extracted dialogue characters` : "",
  ].filter(Boolean).join(" · ") : "";
  const side = infobox(w.title, w.cover, [["Series", `<a href="#lore/s/${w.series}">${esc(s.title)}</a>`], ["Format", esc(w.kind === "script" ? "Screenplay" : w.kind === "manga" ? "Illustrated manga" : "Prose")], ["Placement", esc(w.label || "")], ["Length", w.words != null ? `${fmt(w.words)} words` : ""], ["Source", sourceNote], ["Reading time", w.minutes ? `About ${w.minutes} min` : ""], ["Processed", w.processing ? `${fmt(w.processing.lines)} source lines · ${fmt(w.processing.parserLines || w.processing.lines)} parser lines · ${fmt(w.processing.searchCharacters)} searchable characters · ${fmt(w.processing.searchChunks)} search chunks` : ""], ["Extracted", extraction], ["Index status", quality ? esc(quality === "indexed" ? "Full text indexed" : quality === "partial" ? "Searchable, extraction partial" : quality === "thin" ? "Short source, review recommended" : quality === "missing" ? "Source file missing" : quality === "empty" ? "Source file is empty" : quality === "unreadable" ? "Source cannot be read" : "Unavailable") : ""], ["Processing note", w.processing?.parseError ? esc(w.processing.parseError) : ""], ["Extraction", parserName ? `${parserName} (${esc(w.processing.parserBasis)})` : ""], ["Scenes", w.scenes ? fmt(w.scenes) : ""], ["Songs", w.songs?.length ? fmt(w.songs.length) : ""], ["Speaking parts", w.cast?.length && !w.cast[0].mentions ? fmt(w.cast.filter((x) => !x.group).length) : ""], ["Read", `<a href="#books/free/${w.series === "kitsune" ? "" : w.series}">Open in Originals &amp; free</a>`]]);
  shell(view, [[s.title, "lore/s/" + w.series], [w.title, location.hash.slice(1)]], body, side);
  $(".lw-main", view)?.querySelector(".lw-sub")?.insertAdjacentHTML("afterend", '<div class="lw-tools"><button class="btn btn-sm" type="button" id="lw-queue-toggle" aria-pressed="false">Add to queue</button><a class="btn btn-sm" href="#lore/queue">View queue</a></div>');
  wireQueueToggle(view, w);
  if (edition || canViewSource(w)) {
    const progress = canViewSource(w) ? readSourceProgress().find((entry) => entry.work === w.id) : null;
    const resume = progress && (progress.line > 1 || progress.column > 1)
      ? `<a class="btn btn-sm" href="${sourceHref(w.id, progress.line, progress.column)}">Continue source</a>` : "";
    const source = canViewSource(w) ? `<a class="btn btn-sm" href="${sourceHref(w.id, 1)}">Browse source</a>${resume}` : "";
    $(".lw-main", view)?.querySelector(".lw-sub")?.insertAdjacentHTML("afterend", `<div class="lw-tools">${readerButton(edition)}${source}</div>`);
  }
  wireReaderButtons(view);
  wireSceneGuide(view);
}

// ---------- place / idea ----------
function conceptPage(view, d, sid, sl) {
  const c = d.concepts.find((x) => x.series === sid && x.slug === sl);
  const measured = d.placeList.find((p) => p.series === sid && (p.slug || slug(p.name)) === sl);
  if (!c && !measured) return seriesPage(view, d, sid);
  const s = seriesOf(d, sid), title = c?.title || measured.name, kind = c?.kind || "place";
  const intro = c ? md(d, c.body) : `<p><strong>${esc(title)}</strong> is a location in <a href="#lore/s/${sid}">${esc(s.title)}</a>${measured.scenes ? `, appearing across ${fmt(measured.scenes)} scene${measured.scenes === 1 ? "" : "s"}` : measured.mentions ? `, mentioned ${fmt(measured.mentions)} times` : ""} in ${fmt(measured.works.length)} work${measured.works.length === 1 ? "" : "s"}.</p>`;
  const body = `<h1 class="lw-title">${esc(title)}</h1><p class="lw-sub">${kind === "place" ? "Place" : "Concept"} · <a href="#lore/s/${sid}">${esc(s.title)}</a></p>${intro}
    ${measured?.scenes ? `<p><a href="${sceneSearchHref(measured.name, sid)}">Search scenes at this location</a></p>` : ""}
    ${measured ? `<h2 class="lw-h2">Appears in</h2><ul>${measured.works.map((id) => `<li><a href="${workHref(id)}">${esc(d.work[id]?.title || id)}</a></li>`).join("")}</ul>` : ""}
    ${crossChips(d, sid + ":" + sl)}
    <h2 class="lw-h2">More from ${esc(s.title)}</h2>${chips(d.concepts.filter((x) => x.series === sid && x !== c).map((x) => `<a class="lw-chip" href="#lore/p/${sid}/${x.slug}">${x.kind === "place" ? "⌂" : "✦"} ${esc(x.title)}</a>`))}`;
  shell(view, [[s.title, "lore/s/" + sid], [title, location.hash.slice(1)]], body, infobox(title, null, [["Series", `<a href="#lore/s/${sid}">${esc(s.title)}</a>`], ["Type", kind === "place" ? "Place" : "Concept"], ["Scenes set here", measured?.scenes ? fmt(measured.scenes) : ""], ["Mentions", measured?.mentions ? fmt(measured.mentions) : ""]]));
}

// ---------- song ----------
function workMusic(d, w) {
  const entries = [
    ...(w.songs || []).map((song) => ({ ...song, song: true })),
    ...(w.musicCues || []),
  ].sort((a, b) => (a.line || 0) - (b.line || 0) || (a.column || 0) - (b.column || 0));
  if (!entries.length) return "";
  const rows = entries.map((entry) => {
    const song = entry.song ? songForWork(d, w.id, entry) : null;
    const href = song ? `#lore/song/${song.slug}` : entry.trackSlug ? trackHref(entry.trackSlug) : "";
    const title = `${entry.song ? "♪" : "♫"} ${esc(entry.title)}`;
    const credit = entry.song ? entry.singers.map(pretty).join(", ") : entry.artist || pretty(entry.kind);
    const context = [sourceLink(w, entry), esc(entry.scene || ""), esc(credit)].filter(Boolean);
    const detail = entry.song ? entry.details : entry.description;
    return `<li>${href ? `<a href="${href}"><strong>${title}</strong></a>` : `<strong>${title}</strong>`}
      ${context.length ? `<br><span class="muted">${context.join(" · ")}</span>` : ""}
      ${detail ? `<br>${esc(detail)}` : ""}</li>`;
  });
  return `<h2 class="lw-h2">Music in this work</h2><ol>${rows.join("")}</ol>`;
}

function songPage(view, d, sl) {
  const sg = d.songList.find((x) => x.slug === sl); if (!sg) return categoryPage(view, d, "all", "songs");
  const w = d.work[sg.work], s = seriesOf(d, sg.series);
  const singers = sg.singers.map((name) => ({ name, article: d.chars.get(sg.series + ":" + slug(name)) }));
  const siblings = d.songList.filter((x) => x.work === sg.work && x !== sg);
  const seriesSongs = d.songList.filter((x) => x.series === sg.series), si = seriesSongs.indexOf(sg);
  const body = `<h1 class="lw-title">♪ ${esc(sg.title)}</h1><p class="lw-sub">${sg.evidence === "inferred" ? "Untitled vocal passage in" : "An original song from"} <a href="${workHref(sg.work)}">${esc(w?.title || "")}</a> · <a href="#lore/s/${sg.series}">${esc(s.title)}</a></p>
    ${sg.scene || sg.act ? `<p class="muted">${sg.act ? `${esc(pretty(sg.act))} · ` : ""}${sg.scene ? `Set in <strong>${esc(pretty(sg.scene))}</strong>` : ""}</p>` : ""}
    ${sg.details ? `<p class="lw-note">${esc(sg.details)}</p>` : ""}${sg.lines ? `<p class="muted">${fmt(sg.lines)} detected vocal lines.</p>` : ""}
    ${sg.excerpt?.length ? `<h2 class="lw-h2">Opening lines</h2><blockquote class="lw-quote">${sg.excerpt.map(esc).join("<br>")}</blockquote>` : ""}
    ${singers.length ? `<h2 class="lw-h2">Performed by</h2>${chips(singers.map(({ name, article }) => article ? charChip(d, article) : `<span class="lw-chip plain">${esc(pretty(name))}</span>`))}` : ""}
    ${siblings.length ? `<h2 class="lw-h2">Other songs in this episode</h2>${chips(siblings.map((x) => `<a class="lw-chip" href="#lore/song/${x.slug}">♪ ${esc(x.title)}</a>`))}` : ""}
    <p class="lw-note">Full lyrics are in the script itself. Open the episode to read them in context.</p>
    <div class="lw-pager">${si > 0 ? `<a class="btn" href="#lore/song/${seriesSongs[si - 1].slug}">← ♪ ${esc(seriesSongs[si - 1].title)}</a>` : "<span></span>"}${si < seriesSongs.length - 1 ? `<a class="btn" href="#lore/song/${seriesSongs[si + 1].slug}">♪ ${esc(seriesSongs[si + 1].title)} →</a>` : ""}</div>`;
  shell(view, [[s.title, "lore/s/" + sg.series], ["♪ " + sg.title, location.hash.slice(1)]], body, infobox(sg.title, w?.cover, [["Episode", `<a href="${workHref(sg.work)}">${esc(w?.title || "")}</a>`], ["Placement", sg.act ? esc(pretty(sg.act)) : ""], ["Source", sourceLink(w, sg)], ["Performers", singers.length ? fmt(singers.length) : ""]]));
}

function trackPage(view, d, sl) {
  const track = (d.musicTracks || []).find((x) => x.slug === sl);
  if (!track) return categoryPage(view, d, "all", "songs");
  const workIds = [...new Set(track.cues.map((cue) => cue.work))];
  const seriesIds = [...new Set(track.cues.map((cue) => cue.series))];
  const body = `<h1 class="lw-title">♫ ${esc(track.title)}</h1><p class="lw-sub">Soundtrack track${track.artist ? ` · ${esc(track.artist)}` : ""} · used ${fmt(track.cues.length)} times in ${fmt(workIds.length)} works</p>
    <h2 class="lw-h2">Cue appearances</h2><p class="muted">Each cue stays attached to the episode text where it appears. Reprises and altered arrangements are listed as separate appearances here.</p>
    <ol>${track.cues.map((cue) => `<li><a href="${workHref(cue.work)}"><strong>${esc(d.work[cue.work]?.title || cue.work)}</strong></a> · ${esc(seriesOf(d, cue.series)?.title || cue.series)} <span class="muted">· ${[esc(pretty(cue.kind)), sourceLink(d.work[cue.work], cue), esc(cue.scene || "")].filter(Boolean).join(" · ")}</span>${cue.description ? `<br><span class="muted">${esc(cue.description)}</span>` : ""}</li>`).join("")}</ol>
    ${seriesIds.length ? `<h2 class="lw-h2">Series</h2>${chips(seriesIds.map((id) => `<a class="lw-chip" href="#lore/s/${id}">${esc(seriesOf(d, id)?.title || id)}</a>`))}` : ""}
    <p class="lw-note">This page indexes soundtrack references and score directions found in the scripts. Playback availability depends on the linked recording source.</p>`;
  shell(view, [["Music", "lore/cat/all/songs"], [track.title, location.hash.slice(1)]], body, infobox(track.title, null, [["Artist", esc(track.artist)], ["Cue appearances", fmt(track.cues.length)], ["Works", fmt(workIds.length)]]));
}

// ---------- categories and search ----------
function categoryPage(view, d, sid, what) {
  const inS = (x) => sid === "all" || x.series === sid, s = seriesOf(d, sid), title = { characters: "Characters", works: "Episodes and books", places: "Places and ideas", songs: "Music" }[what] || "Articles";
  const favorites = what === "songs" ? readMusicFavorites() : new Set();
  const tabs = chips([`<a class="lw-chip${sid === "all" ? " active" : ""}" href="#lore/cat/all/${what}">${sid === "all" ? "<strong>All series</strong>" : "All series"}</a>`, ...d.series.map((x) => `<a class="lw-chip" href="#lore/cat/${x.id}/${what}">${sid === x.id ? `<strong>${esc(x.title)}</strong>` : esc(x.title)}</a>`)]);
  let body = `<h1 class="lw-title">${esc(title)}${s ? ` · ${esc(s.title)}` : ""}</h1>${tabs}`;
  if (what === "characters") body += `<input class="field" id="lw-filter" placeholder="Filter characters…"><div class="lw-grid" id="lw-list">${d.charList.filter(inS).map((c) => `<a class="lw-card" href="${charHref(c)}" data-n="${esc(charName(c).toLowerCase())}"><strong>${c.cur ? "★ " : ""}${esc(charName(c))}</strong><small>${esc(c.cur?.role || (c.lines ? fmt(c.lines) + " lines" : fmt(c.mentions) + " mentions"))} · ${fmt((c.works || []).length)} works</small></a>`).join("")}</div>`;
  if (what === "works") body += `<input class="field" id="lw-filter" placeholder="Filter episodes & books…"><div class="lw-grid" id="lw-list">${d.works.filter(inS).sort((a, b) => a.order - b.order).map((w) => `<a class="lw-card" href="${workHref(w.id)}" data-n="${esc((w.title + " " + w.label + " " + w.blurb).toLowerCase())}"><img src="${esc(w.cover || "")}" alt="" loading="lazy"><strong>${WORK_LORE?.[w.id] ? "★ " : ""}${esc(w.title)}</strong><small>${esc(w.label)} · ${fmt(w.words)} words</small></a>`).join("")}</div>`;
  if (what === "places") body += `<input class="field" id="lw-filter" placeholder="Filter places & ideas…"><div id="lw-list">${chips(d.concepts.filter(inS).map((c) => `<a class="lw-chip" href="#lore/p/${c.series}/${c.slug}" data-n="${esc((c.title + " " + c.body).toLowerCase())}">${c.kind === "place" ? "⌂" : "✦"} ${esc(c.title)}</a>`))}<h2 class="lw-h2">Every location</h2><table class="lw-table"><thead><tr><th>Place</th><th>Scenes</th><th>Works</th></tr></thead><tbody>${d.placeList.filter(inS).map((p) => `<tr data-n="${esc(p.name.toLowerCase())}"><td><a href="#lore/p/${p.series}/${p.slug || slug(p.name)}">${esc(p.name)}</a></td><td>${fmt(p.scenes || p.mentions)}</td><td>${p.works.slice(0, 6).map((id) => `<a href="${workHref(id)}">${esc(d.work[id]?.title || "")}</a>`).join(", ")}</td></tr>`).join("")}</tbody></table></div>`;
  if (what === "songs") {
    const cues = (d.musicCues || []).filter(inS);
    const songs = d.songList.filter(inS).map((x) => {
      const work = d.work[x.work], series = seriesOf(d, x.series)?.title || x.series;
      const search = [x.title, ...x.singers, work?.title, work?.label, series, x.details, x.scene, x.act].filter(Boolean).join(" ").toLowerCase();
      const favorite = `song:${x.slug}`;
      return `<tr data-kind="song" data-favorite="${esc(favorite)}" data-title="${esc(x.title.toLowerCase())}" data-episode="${esc((work?.title || "").toLowerCase())}" data-performer="${esc(x.singers.join(" ").toLowerCase())}" data-n="${esc(search)}"><td><a href="#lore/song/${x.slug}">♪ ${esc(x.title)}</a> ${musicFavoriteButton(favorite, favorites)}</td><td><a href="${workHref(x.work)}">${esc(work?.title || "")}</a></td><td>${esc(x.singers.slice(0, 4).map(pretty).join(", ") || "Performer unlisted")}${x.lines ? ` · ${fmt(x.lines)} vocal lines` : ""} · ${sourceLink(work, x)}</td></tr>`;
    }).join("");
    const score = cues.map((x) => {
      const work = d.work[x.work], series = seriesOf(d, x.series)?.title || x.series;
      const search = [x.title, x.artist, x.description, x.kind, x.scene, work?.title, work?.label, series].filter(Boolean).join(" ").toLowerCase();
      const favorite = `cue:${x.work}:${x.line}:${x.column || 1}`;
      return `<tr data-kind="score" data-favorite="${esc(favorite)}" data-title="${esc(x.title.toLowerCase())}" data-episode="${esc((work?.title || "").toLowerCase())}" data-performer="${esc((x.artist || "").toLowerCase())}" data-n="${esc(search)}"><td><a href="${trackHref(x.trackSlug)}">♫ ${esc(x.title)}</a> ${musicFavoriteButton(favorite, favorites)}<small class="muted"> · ${esc(pretty(x.kind))}</small></td><td><a href="${workHref(x.work)}">${esc(work?.title || "")}</a></td><td>${esc(x.artist || "Instrumental / score direction")}${x.line ? ` · ${sourceLink(work, x)}` : ""}</td></tr>`;
    }).join("");
    const uniqueTracks = (d.musicTracks || []).filter((track) => track.cues.some(inS)).map((track) => {
      const appearances = track.cues.filter(inS), first = appearances[0], work = d.work[first?.work];
      const works = [...new Set(appearances.map((cue) => cue.work))];
      const search = [track.title, track.artist, ...appearances.flatMap((cue) => [cue.scene, cue.description, seriesOf(d, cue.series)?.title, d.work[cue.work]?.title])].filter(Boolean).join(" ").toLowerCase();
      const favorite = `track:${track.slug}`;
      return `<tr data-kind="track" data-favorite="${esc(favorite)}" data-title="${esc(track.title.toLowerCase())}" data-episode="${esc(works.map((id) => d.work[id]?.title || id).join(" ").toLowerCase())}" data-performer="${esc((track.artist || "").toLowerCase())}" data-n="${esc(search)}"><td><a href="${trackHref(track.slug)}">♫ ${esc(track.title)}</a> ${musicFavoriteButton(favorite, favorites)}<small class="muted"> · unique track</small></td><td>${fmt(appearances.length)} appearance${appearances.length === 1 ? "" : "s"} across ${fmt(works.length)} work${works.length === 1 ? "" : "s"}</td><td>${esc(track.artist || "Instrumental / score")}${first && work ? ` · ${sourceLink(work, first)}` : ""}</td></tr>`;
    }).join("");
    body += `<div class="lw-tools"><input class="field" id="lw-filter" placeholder="Filter title, performer, series, scene, or episode…"><select class="field" id="lw-music-kind" aria-label="Filter music type"><option value="">All music</option><option value="song">Original songs</option><option value="score">Soundtrack cue appearances</option><option value="track">Unique soundtrack tracks</option><option value="favorite">Saved favorites</option></select><select class="field" id="lw-music-sort" aria-label="Sort music"><option value="title">Sort by title</option><option value="episode">Sort by episode</option><option value="performer">Sort by performer</option></select><button class="btn" id="lw-music-export" type="button">Export visible music CSV</button></div><p id="lw-music-count" class="muted" aria-live="polite"></p><table class="lw-table" id="lw-list"><thead><tr><th>Music</th><th>Episode / appearances</th><th>Performance / credit · source</th></tr></thead><tbody>${songs}${score}${uniqueTracks}</tbody></table><p class="muted">${fmt(d.songList.filter(inS).length)} original songs · ${fmt((d.musicTracks || []).filter((track) => track.cues.some(inS)).length)} unique soundtrack tracks · ${fmt(cues.length)} cue appearances.</p>`;
  }
  shell(view, [...(s ? [[s.title, "lore/s/" + sid]] : []), [title, location.hash.slice(1)]], body);
  const filterMusic = () => {
    const q = $("#lw-filter", view)?.value.toLowerCase() || "", kind = $("#lw-music-kind", view)?.value || "";
    let shown = 0;
    $$("#lw-list [data-n]", view).forEach((row) => {
      row.hidden = !!q && !row.dataset.n.includes(q) || !!kind && (kind === "favorite" ? !favorites.has(row.dataset.favorite) : row.dataset.kind !== kind);
      if (!row.hidden) shown++;
    });
    const status = $("#lw-music-count", view);
    if (status) status.textContent = `${fmt(shown)} music entries shown`;
  };
  $("#lw-music-sort", view)?.addEventListener("change", (event) => {
    const key = event.target.value, tbody = $("#lw-list tbody", view);
    if (!tbody) return;
    [...tbody.rows].sort((a, b) => a.dataset[key].localeCompare(b.dataset[key]) || a.dataset.title.localeCompare(b.dataset.title)).forEach((row) => tbody.append(row));
  });
  view.addEventListener("click", (event) => {
    const button = event.target.closest("[data-music-favorite]");
    if (!button) return;
    const key = button.dataset.musicFavorite, saved = favorites.has(key);
    saved ? favorites.delete(key) : favorites.add(key);
    writeMusicFavorites(favorites);
    const nowSaved = favorites.has(key);
    button.setAttribute("aria-pressed", String(nowSaved));
    button.setAttribute("aria-label", `${nowSaved ? "Remove from" : "Add to"} saved music`);
    button.textContent = nowSaved ? "★" : "☆";
    filterMusic();
  });
  $("#lw-music-export", view)?.addEventListener("click", () => {
    const quote = (value) => {
      const text = String(value ?? ""), safe = /^[\s\u0000-\u001f]*[=+@-]/.test(text) ? `'${text}` : text;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const rows = [["Type", "Music", "Episode", "Performance / credit", "Wiki entry", "Source"]];
    $$("#lw-list tbody tr", view).filter((row) => !row.hidden).forEach((row) => {
      const cells = [...row.cells];
      const entry = $("a", cells[0])?.href || "";
      const source = $("a[href*='lore/source']", cells[2])?.href || "";
      rows.push([row.dataset.kind === "song" ? "Original song" : row.dataset.kind === "track" ? "Unique soundtrack track" : "Soundtrack cue", cells[0].textContent.trim(), cells[1].textContent.trim(), cells[2].textContent.trim(), entry, source]);
    });
    const blobUrl = URL.createObjectURL(new Blob(["\uFEFF", rows.map((row) => row.map(quote).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = blobUrl; link.download = `kitsune-music-${sid}.csv`; link.click();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  });
  if (what === "songs") filterMusic();
  $("#lw-filter", view)?.addEventListener("input", filterMusic);
  $("#lw-music-kind", view)?.addEventListener("change", filterMusic);
}
const searchTypes = { all: "All results", work: "Works", section: "Prose sections", scene: "Scenes", dialogue: "Dialogue", passage: "Passages", character: "Characters", music: "Music", place: "Places and ideas" };
const musicFavoritesKey = () => lsPrefix() + "lore-music-favorites";
function readMusicFavorites() {
  try {
    const value = JSON.parse(localStorage.getItem(musicFavoritesKey()) || "[]");
    return new Set(Array.isArray(value) ? value.filter((entry) => typeof entry === "string") : []);
  } catch { return new Set(); }
}
function writeMusicFavorites(favorites) {
  try { localStorage.setItem(musicFavoritesKey(), JSON.stringify([...favorites])); } catch {}
}
function musicFavoriteButton(key, favorites) {
  const saved = favorites.has(key);
  return `<button class="lw-music-favorite" type="button" data-music-favorite="${esc(key)}" aria-pressed="${saved}" aria-label="${saved ? "Remove from" : "Add to"} saved music">${saved ? "★" : "☆"}</button>`;
}
const compactText = (value) => value.trim().replace(/\s+/g, " ");
const stripAccents = (value) => value.normalize("NFD").replace(/\p{M}+/gu, "");
const dash = "[-‐‑‒–—−]";
const accentVariants = new Map();
for (const [from, to] of [[0x00c0, 0x024f], [0x1e00, 0x1eff]]) {
  for (let code = from; code <= to; code++) {
    const letter = String.fromCharCode(code).toLowerCase();
    const base = stripAccents(letter);
    if (base === letter || !/^[a-z]$/.test(base)) continue;
    if (!accentVariants.has(base)) accentVariants.set(base, new Set([base]));
    accentVariants.get(base).add(letter);
  }
}

function queryPattern(value, whole = false) {
  const query = stripAccents(value).replace(/\s*[-‐‑‒–—−]\s*/g, "-");
  const parts = [...query].map((character, index, characters) => {
    if (character === "'" || character === "’" || character === "‘") return "['’‘]";
    if (character === '"' || character === "“" || character === "”") return '["“”]';
    if (character === "-" && /[\p{L}\p{N}]-[\p{L}\p{N}]/u.test(characters.slice(Math.max(0, index - 1), index + 2).join(""))) return `(?:\\s+|\\s*${dash}\\s*)`;
    if (character === "-") return dash;
    if (character === " ") return `(?:\\s+|\\s*${dash}\\s*)`;
    const variants = accentVariants.get(character.toLowerCase());
    if (variants) return `[${[...variants].join("")}]\\p{M}*`;
    return character.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  });
  const literal = parts.join("") || value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const wordCharacter = "[\\p{L}\\p{N}\\p{M}_]";
  const left = whole && /^[\p{L}\p{N}_]/u.test(query) ? `(?<!${wordCharacter})` : "";
  const right = whole && /[\p{L}\p{N}_]$/u.test(query) ? `(?!${wordCharacter})` : "";
  return new RegExp(left + literal + right, "giu");
}

function articleSearchText(value) {
  return stripAccents(String(value || "")).toLowerCase()
    .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[-‐‑‒–—−]/g, " ").replace(/\s+/g, " ").trim();
}

function passagePosition(work, offset) {
  if (Array.isArray(work.searchLineMap)) {
    let low = 0, high = work.searchLineMap.length - 1, found = null;
    while (low <= high) {
      const mid = (low + high) >> 1, entry = work.searchLineMap[mid];
      if (entry[0] <= offset) { found = entry; low = mid + 1; }
      else high = mid - 1;
    }
    if (found) return { line: found[1], column: Math.min(found[2] + 1, offset - found[0] + 1) };
  }
  let start = 0, line = 0;
  for (const encodedLength of work.searchLineLengths.split(".")) {
    line++;
    const length = parseInt(encodedLength, 36);
    if (!length) continue;
    if (offset < start + length) return { line, column: offset - start + 1 };
    start += length + 1;
  }
  return { line: 1, column: 1 };
}

function findPassages(work, pattern) {
  let text = "";
  for (const [index, chunk] of (work.searchChunks || []).entries()) {
    const start = work.searchOffsets[index];
    if (!Number.isInteger(start) || start > text.length) break;
    text += chunk.slice(text.length - start);
  }
  const previews = [];
  let count = 0;
  for (const match of text.matchAll(pattern)) {
    count++;
    if (previews.length < 4) {
      previews.push({
        ...passagePosition(work, match.index),
        ...passageExcerpt(text, match.index, match[0].length),
      });
    }
  }
  return { count, previews };
}

function searchPage(view, d, rawQuery = "", requestedSeries = "all", requestedType = "all", requestedPage = "1", requestedSort = "relevance", whole = false, requestedSpeaker = "") {
  const query = compactText(rawQuery).slice(0, 240);
  const q = articleSearchText(query);
  const terms = q.match(/[\p{L}\p{N}]+/gu) || [];
  const keywordSearch = terms.length > 1 && /[\p{L}\p{N}]/u.test(q);
  const termPatterns = terms.map((term) => new RegExp(`(?:^|[^\\p{L}\\p{N}])${term}(?=$|[^\\p{L}\\p{N}])`, "u"));
  const results = [];
  const hit = (value) => articleSearchText(value).includes(q);
  const pattern = query && queryPattern(query, whole);
  const add = (type, title, href, sub, fields, series = []) => {
    const label = articleSearchText(title);
    const titleKeywords = keywordSearch && termPatterns.every((term) => term.test(label));
    const score = q && label === q ? 100 : q && label.startsWith(q) ? 75 : q && label.includes(q) ? 55 : titleKeywords ? 45 :
      q && fields.some(hit) ? 35 : keywordSearch && termPatterns.every((term) => [label, ...fields].some((field) => term.test(articleSearchText(field)))) ? 25 : 0;
    if (score) results.push({ type, title, href, sub, score, series });
  };
  if (query) {
    for (const work of d.works) {
      const subtitle = [work.label || "Work", seriesOf(d, work.series)?.title].filter(Boolean).join(" · ");
      add("work", work.title, workHref(work.id), subtitle, [work.blurb, ...(WORK_LORE?.[work.id]?.sections || []).map((section) => section.b)], [work.series]);
      const available = !work.release || Date.parse(work.release) <= Date.now();
      if (available) {
        const hasSource = canViewSource(work);
        for (const [index, title] of (work.chapters || []).entries()) {
          const line = work.chapterLines?.[index];
          const column = work.chapterColumns?.[index];
          const sectionKind = work.sectionKinds?.[index] || "chapter";
          const sectionLabel = ({ log: "Log entry", report: "Report", day: "Day", episode: "Episode", chapter: "Chapter", section: "Section" })[sectionKind] || "Section";
          add("section", title, hasSource && line ? sourceHref(work.id, line, column) : workHref(work.id),
            [sectionLabel, work.title, subtitle, hasSource && line ? sourceLines({ line }) + (column > 1 ? `, column ${fmt(column)}` : "") : ""].filter(Boolean).join(" · "),
            [], [work.series]);
        }
        for (const [index, scene] of (work.sceneList || []).entries()) {
          const position = scene.line ? sourceLines(scene) + (scene.column > 1 ? `, column ${fmt(scene.column)}` : "") : "";
          const sceneKey = scene.line ? scenePositionKey(scene) : "";
          const href = hasSource && scene.line ? sourceHref(work.id, scene.line, scene.column, "", { scene: sceneKey }) : workHref(work.id);
          const who = (scene.who || []).flatMap((name) => {
            const character = d.chars.get(work.series + ":" + slug(name));
            return character ? [name, charName(character), ...(character.cur?.aka || [])] : [name];
          });
          add("scene", pretty(scene.h), href,
            [`Scene ${fmt(index + 1)}`, work.title, scene.a && pretty(scene.a), position].filter(Boolean).join(" · "),
            [work.title, scene.a, scene.f, ...who, ...(scene.s || [])], [work.series]);
          for (const [name, line, column, excerpt] of scene.dialogue || []) {
            pattern.lastIndex = 0;
            const match = pattern.exec(excerpt);
            if (!match) continue;
            const character = d.chars.get(work.series + ":" + slug(name));
            const title = character ? charName(character) : pretty(name);
            const anchor = hasSource && line ? sourceHref(work.id, line, column, "", { scene: sceneKey }) : href;
            const sub = [work.title, `Scene ${fmt(index + 1)}`, hasSource && line ? sourceLines({ line }) : ""].filter(Boolean).join(" · ");
            results.push({ type: "dialogue", title, href: anchor, sub, series: [work.series], score: 30, speaker: work.series + ":" + name,
              excerpt: passageExcerpt(excerpt, match.index, match[0].length) });
          }
        }
      }
      if (canViewSource(work)) {
        pattern.lastIndex = 0;
        const { count, previews } = findPassages(work, pattern);
        if (count) {
          const href = sourceHref(work.id, 0, 1, query, { open: true, whole });
          results.push({ type: "passage", title: work.title, href, sub: subtitle, score: 20, series: [work.series], work: work.id, count, previews });
        }
      } else if (!Array.isArray(work.searchOffsets) && q && (work.searchChunks || []).some(hit)) {
        if (!results.some((entry) => entry.type === "work" && entry.href === workHref(work.id))) {
          results.push({ type: "work", title: work.title, href: workHref(work.id), sub: subtitle, score: 20, series: [work.series] });
        }
      }
    }
    for (const c of d.charList) add("character", charName(c), charHref(c), "Character · " + seriesOf(d, c.series)?.title, [
      ...(c.cur?.aka || []), c.cur?.role, ...(c.cur?.sections || []).map((section) => section.b),
    ], [c.series]);
    for (const song of d.songList) add("music", song.title, "#lore/song/" + song.slug, "Song · " + (d.work[song.work]?.title || ""), [
      ...song.singers, song.scene, song.details, ...(song.excerpt || []),
    ], [song.series]);
    for (const track of d.musicTracks) add("music", track.title, trackHref(track.slug), track.artist || "Score", [
      track.artist, ...track.cues.flatMap((cue) => [cue.description, cue.scene, d.work[cue.work]?.title]),
    ], [...new Set(track.cues.map((cue) => cue.series))]);
    const conceptIds = new Set(d.concepts.map((c) => c.id));
    for (const c of d.concepts) add("place", c.title, `#lore/p/${c.series}/${c.slug}`, c.kind === "place" ? "Place" : "Concept", [c.body], [c.series]);
    for (const p of d.placeList) {
      const key = p.slug || slug(p.name);
      if (!conceptIds.has(p.series + ":" + key)) add("place", p.name, `#lore/p/${p.series}/${key}`, "Location · " + seriesOf(d, p.series)?.title, [], [p.series]);
    }
    for (const item of originalItems()) add("work", item.title, "#lore/reading", "Library edition", [item.description, item.series]);
  }
  results.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  const seriesTotals = new Map();
  for (const result of results) for (const id of result.series) seriesTotals.set(id, (seriesTotals.get(id) || 0) + 1);
  const body = `<h1 class="lw-title">${query ? `Search: ${esc(query)}` : "Search the wiki"}</h1>
    <div class="lw-search-filters">
      <label>Series <select class="field" id="lw-search-series"><option value="all">All series</option>
        ${d.series.map((series) => `<option value="${esc(series.id)}">${esc(series.title)} (${fmt(seriesTotals.get(series.id))})</option>`).join("")}</select></label>
      <label>Show <select class="field" id="lw-search-type"></select></label>
      <label id="lw-search-speaker-label" hidden>Speaker <select class="field" id="lw-search-speaker"></select></label>
      <label>Sort by <select class="field" id="lw-search-sort">
        <option value="relevance">Relevance</option>
        <option value="matches">Most passage matches</option>
        <option value="title">Title</option>
      </select></label>
    </div>
    <label class="lw-search-word-option"><input type="checkbox" id="lw-search-whole"${whole ? " checked" : ""}> Whole words in passages and dialogue</label>
    <p class="muted" id="lw-search-count" aria-live="polite"></p>
    <div class="lw-results" id="lw-search-results"></div>
    <div class="lw-pager" id="lw-search-pages">
      <button class="btn" id="lw-search-prev" type="button">Previous page</button>
      <button class="btn" id="lw-search-next" type="button">Next page</button>
    </div>`;
  shell(view, [["Search", location.hash.slice(1)]], body);
  $("#lw-q", view).value = query;
  const series = $("#lw-search-series", view);
  const sort = $("#lw-search-sort", view);
  sort.value = ["matches", "title"].includes(requestedSort) ? requestedSort : "relevance";
  const type = $("#lw-search-type", view), prev = $("#lw-search-prev", view), next = $("#lw-search-next", view);
  const speaker = $("#lw-search-speaker", view);
  series.value = d.series.some((entry) => entry.id === requestedSeries) ? requestedSeries : "all";
  let selectedType = Object.hasOwn(searchTypes, requestedType) ? requestedType : "all";
  let selectedSpeaker = requestedSpeaker.slice(0, 200);
  let page = Math.max(0, (parseInt(requestedPage, 10) || 1) - 1);
  const pageSize = 30;
  const searchHref = (phrase, number, onlyWords) => {
    const base = "#lore/search/" + encodeURIComponent(phrase);
    if (series.value === "all" && selectedType === "all" && number === 1 && sort.value === "relevance" && !onlyWords) return base;
    const prefix = `${base}/${encodeURIComponent(series.value)}/${selectedType}/${number}`;
    if (selectedType === "dialogue" && selectedSpeaker) return `${prefix}/${sort.value}/${onlyWords ? "whole" : "partial"}/${encodeURIComponent(selectedSpeaker)}`;
    if (onlyWords) return prefix + "/" + sort.value + "/whole";
    return sort.value === "relevance" ? prefix : prefix + "/" + sort.value;
  };
  function draw() {
    const inSeries = series.value === "all" ? results : results.filter((result) => result.series.includes(series.value));
    const totals = new Map();
    for (const result of inSeries) totals.set(result.type, (totals.get(result.type) || 0) + 1);
    type.innerHTML = Object.entries(searchTypes).map(([value, label]) =>
      `<option value="${value}">${label} (${fmt(value === "all" ? inSeries.length : totals.get(value))})</option>`).join("");
    type.value = selectedType;
    $("#lw-search-speaker-label", view).hidden = selectedType !== "dialogue";
    if (selectedType === "dialogue") {
      const names = new Map();
      for (const result of inSeries) if (result.speaker) {
        const entry = names.get(result.speaker);
        if (entry) entry.count++;
        else names.set(result.speaker, { label: result.title, count: 1 });
      }
      if (selectedSpeaker && !names.has(selectedSpeaker)) {
        const name = selectedSpeaker.slice(selectedSpeaker.indexOf(":") + 1);
        names.set(selectedSpeaker, { label: pretty(name), count: 0 });
      }
      speaker.innerHTML = '<option value="">Any speaker</option>' + [...names].sort((a, b) => a[1].label.localeCompare(b[1].label))
        .map(([key, { label, count }]) => `<option value="${esc(key)}">${esc(label)} · ${esc(seriesOf(d, key.split(":")[0])?.title || key.split(":")[0])} (${fmt(count)})</option>`).join("");
      speaker.value = selectedSpeaker;
    }
    const filtered = selectedType === "all" ? [...inSeries] : inSeries.filter((result) => result.type === selectedType &&
      (selectedType !== "dialogue" || !selectedSpeaker || result.speaker === selectedSpeaker));
    if (sort.value === "matches") filtered.sort((a, b) => (b.count || 0) - (a.count || 0));
    else if (sort.value === "title") filtered.sort((a, b) => a.title.localeCompare(b.title));
    page = Math.min(page, Math.max(0, Math.ceil(filtered.length / pageSize) - 1));
    const start = page * pageSize, end = Math.min(start + pageSize, filtered.length);
    $("#lw-search-count", view).textContent = filtered.length ? `${fmt(start + 1)} to ${fmt(end)} of ${fmt(filtered.length)} ${selectedType === "passage" ? "works with passage matches" : "results"}` : query ? "No matches found." : "Enter a title, name, or phrase.";
    $("#lw-search-results", view).innerHTML = filtered.slice(start, end).map((result) => {
      const heading = `<a href="${result.href}"><strong>${esc(result.title)}</strong><small>${esc(result.sub)}</small>
        ${result.excerpt ? `<span>${markedExcerpt(result.excerpt)}</span>` : ""}
        ${result.previews ? `<span>Browse all ${fmt(result.count)} ${result.count === 1 ? "match" : "matches"}</span>` : ""}</a>`;
      if (!result.previews) return heading;
      return `<article class="lw-passage-group">${heading}<ul>${result.previews.map((passage) =>
        `<li><a href="${sourceHref(result.work, passage.line, passage.column, query, { whole })}"><small>${sourceLines(passage)}${passage.column > 1 ? `, column ${fmt(passage.column)}` : ""}</small><span>${markedExcerpt(passage)}</span></a></li>`).join("")}</ul></article>`;
    }).join("");
    prev.disabled = page === 0;
    next.disabled = end >= filtered.length;
    $("#lw-search-pages", view).hidden = filtered.length <= pageSize;
    if (query) {
      const href = searchHref(query, page + 1, whole);
      if (location.hash !== href) window.history.replaceState(window.history.state, "", href);
    }
  }
  type.onchange = () => { selectedType = type.value; page = 0; draw(); };
  series.onchange = () => { selectedSpeaker = ""; page = 0; draw(); };
  speaker.onchange = () => { selectedSpeaker = speaker.value; page = 0; draw(); };
  sort.onchange = () => { page = 0; draw(); };
  const wholeControl = $("#lw-search-whole", view);
  wholeControl.onchange = () => { if (query) location.hash = searchHref(query, 1, wholeControl.checked).slice(1); };
  $("#lw-sf", view).onsubmit = (event) => {
    event.preventDefault();
    const value = compactText($("#lw-q", view).value).slice(0, 240);
    if (!value) return;
    location.hash = searchHref(value, 1, wholeControl.checked).slice(1);
  };
  prev.onclick = () => { page--; draw(); $("#lw-search-count", view).scrollIntoView({ block: "nearest" }); };
  next.onclick = () => { page++; draw(); $("#lw-search-count", view).scrollIntoView({ block: "nearest" }); };
  draw();
}
function wireToc(view) { view.addEventListener("click", (e) => { const j = e.target.closest("[data-jump]"); if (!j) return; e.preventDefault(); $("#lw-" + j.dataset.jump, view)?.scrollIntoView({ behavior: "smooth", block: "start" }); }); }

// ---------- v102: scene guides, trivia, scene partners, statistics ----------
function sceneGuide(d, w, sceneCounts) {
  const scenes = w.sceneList || [];
  if (!scenes.length) return "";
  const acts = [];
  for (const [index, scene] of scenes.entries()) {
    const title = scene.a || "Opening";
    if (acts.at(-1)?.title !== title) acts.push({ title, start: index + 1, scenes: [] });
    acts.at(-1).scenes.push(scene);
  }
  const castLinks = (names) => names.map((name) => {
    const character = d.chars.get(w.series + ":" + slug(name));
    return character ? `<a href="${charHref(character)}">${esc(charName(character))}</a>` : esc(pretty(name));
  }).join(", ");
  const speakers = [...sceneCounts].map(([name, count]) => ({
    name, count, label: d.chars.has(w.series + ":" + slug(name)) ? charName(d.chars.get(w.series + ":" + slug(name))) : pretty(name),
  })).sort((a, b) => a.label.localeCompare(b.label));
  return `<section id="lw-scene-guide">
    <h2 class="lw-h2">Scene by scene</h2>
    <div class="lw-source-search"><label for="lw-scene-filter">Find a scene in this work</label>
      <input class="field" id="lw-scene-filter" type="search" placeholder="Location, character, song, or act">
    </div>
    ${speakers.length ? `<div class="lw-source-search"><label for="lw-scene-speaker">Speaker</label>
      <select class="field" id="lw-scene-speaker"><option value="">Any speaker</option>${speakers.map(({ name, count, label }) =>
        `<option value="${esc(name)}">${esc(label)} (${fmt(count)})</option>`).join("")}</select></div>` : ""}
    <p id="lw-scene-count" class="muted" role="status">${fmt(scenes.length)} scenes across ${fmt(acts.length)} parts</p>
    <nav class="lw-tools" id="lw-scene-navigation" aria-label="Matching scenes" hidden>
      <button class="btn btn-sm" id="lw-prev-scene" type="button">Previous scene</button>
      <button class="btn btn-sm" id="lw-next-scene" type="button">Next scene</button>
    </nav>
    ${acts.map((act, index) => `<details class="lw-act" ${index === 0 ? "open" : ""}>
      <summary><strong>${esc(pretty(act.title))}</strong> <span class="muted">· ${fmt(act.scenes.length)} ${act.scenes.length === 1 ? "scene" : "scenes"}</span></summary>
      <ol class="lw-scenes" start="${act.start}">${act.scenes.map((scene, sceneIndex) => {
        const names = scene.who || [];
        const text = [scene.h, scene.f, act.title, ...names, ...(scene.s || [])].join(" ");
        const number = act.start + sceneIndex;
        const title = esc(pretty(scene.h));
        const href = scene.line && canViewSource(w) ? sourceHref(w.id, scene.line, scene.column, "", { scene: scenePositionKey(scene) }) : "";
        return `<li value="${number}" tabindex="-1" data-scene-text="${esc(text)}" data-scene-cast="${esc(JSON.stringify(names))}"><span class="lw-scene-h">${href ? `<a href="${href}">${title}</a>` : title}</span>
          ${scene.f ? `<p>${esc(scene.f)}</p>` : ""}
          <small>${castLinks(names) || "No indexed speaking parts"}${scene.s?.length ? ` · ♪ ${scene.s.map(esc).join(", ")}` : ""}${scene.n ? ` · ${fmt(scene.n)} lines` : ""}${scene.line ? ` · ${sourceLink(w, scene)}` : ""}</small></li>`;
      }).join("")}</ol>
    </details>`).join("")}
  </section>`;
}

function wireSceneGuide(view) {
  const guide = $("#lw-scene-guide", view);
  if (!guide) return;
  const status = $("#lw-scene-count", guide);
  const idleStatus = status.textContent;
  const filter = $("#lw-scene-filter", guide);
  const speaker = $("#lw-scene-speaker", guide);
  const nav = $("#lw-scene-navigation", guide);
  const prev = $("#lw-prev-scene", nav);
  const next = $("#lw-next-scene", nav);
  const acts = $$("details", guide).map((act) => ({
    act,
    open: act.open,
    rows: $$("[data-scene-text]", act).map((row) => ({
      row, text: articleSearchText(row.dataset.sceneText + " " + row.textContent), speakers: JSON.parse(row.dataset.sceneCast),
    })),
  }));
  let wasFiltering = false;
  let visible = [], selected = -1;
  function draw() {
    const query = articleSearchText(filter.value);
    const words = query.split(" ").filter(Boolean);
    const name = speaker?.value;
    const filtering = !!(query || name);
    visible = [];
    selected = -1;
    for (const group of acts) {
      if (!wasFiltering) group.open = group.act.open;
      let count = 0;
      for (const { row, text, speakers } of group.rows) {
        row.removeAttribute("aria-current");
        row.hidden = !!(name && !speakers.includes(name)) || !words.every((word) => text.includes(word));
        if (!row.hidden) {
          visible.push(row);
          count++;
        }
      }
      group.act.hidden = filtering && !count;
      group.act.open = filtering ? count > 0 : group.open;
    }
    status.textContent = filtering ? (visible.length ? `${fmt(visible.length)} matching ${visible.length === 1 ? "scene" : "scenes"}` : "No matching scenes.") : idleStatus;
    nav.hidden = !filtering || !visible.length;
    prev.disabled = true;
    next.disabled = !visible.length;
    wasFiltering = filtering;
  }
  function jump(index, focusRow = false) {
    const row = visible[index];
    if (!row) return;
    visible[selected]?.removeAttribute("aria-current");
    selected = index;
    row.closest("details").open = true;
    row.setAttribute("aria-current", "location");
    prev.disabled = index === 0;
    next.disabled = index === visible.length - 1;
    status.textContent = `Scene ${fmt(row.value)} · ${fmt(index + 1)} of ${fmt(visible.length)} matches`;
    if (focusRow) row.focus({ preventScroll: true });
    row.scrollIntoView({ block: "center" });
  }
  filter.oninput = draw;
  if (speaker) speaker.onchange = draw;
  prev.onclick = () => jump(selected - 1);
  next.onclick = () => jump(selected + 1);
  for (const button of $$("[data-scene-speaker]", view)) {
    button.onclick = () => {
      if (!speaker) return;
      filter.value = "";
      speaker.value = button.dataset.sceneSpeaker;
      draw();
      jump(0, true);
    };
  }
}
function triviaBox(d, w) {
  const t = w.trivia || {}, items = [];
  const top = (w.cast || []).find((x) => !x.group && !x.mentions && d.chars.get(w.series + ":" + slug(x.name)));
  if (top) { const c = d.chars.get(w.series + ":" + slug(top.name)); items.push(`<a href="${charHref(c)}">${esc(charName(c))}</a> has the most lines (${fmt(top.lines)}).`); }
  if (w.scenes) items.push(`${fmt(w.scenes)} scenes${w.songs?.length ? ` and ${fmt(w.songs.length)} song${w.songs.length === 1 ? "" : "s"}` : ""}.`);
  if (t.swears) items.push(`The word “fuck” and its relatives appear ${fmt(t.swears)} times.`);
  if (t.dialogue) items.push(`${fmt(t.dialogue)} quoted lines of dialogue.`);
  if (w.words) items.push(`${fmt(w.words)} words, about ${w.minutes} minutes to read.`);
  if (t.longest?.t && t.longest.t.length > 120) { const c = d.chars.get(w.series + ":" + slug(t.longest.n)); items.push(`The longest single speech belongs to ${c ? `<a href="${charHref(c)}">${esc(charName(c))}</a>` : esc(pretty(t.longest.n))}: <em>“${esc(t.longest.t.slice(0, 260))}${t.longest.t.length > 260 ? "…" : ""}”</em>`); }
  return items.length ? `<h2 class="lw-h2">Trivia</h2><ul class="lw-trivia">${items.map((x) => `<li>${x}</li>`).join("")}</ul>` : "";
}
function scenePartners(character, partners) {
  if (!partners.length) return "";
  return `<h2 class="lw-h2" id="lw-scene-partners">Scene partners</h2><table class="lw-table">
    <thead><tr><th>Character</th><th>Shared speaking scenes</th></tr></thead><tbody>${partners.slice(0, 10).map(({ name, label, article, count }) => `<tr>
      <td>${article ? `<a href="${charHref(article)}">${esc(label)}</a>` : esc(label)}</td>
      <td><a class="btn btn-sm" href="${characterScenesHref(character, { partner: name })}" aria-label="Show ${fmt(count)} shared scenes with ${esc(label)}">${fmt(count)}</a></td></tr>`).join("")}</tbody></table>`;
}
function charProfile(d, c, apps) {
  if (!apps.length) return "";
  const name = charName(c), metric = c.lines ? "spoken lines" : "mentions";
  const seriesPeers = d.charList.filter((x) => x.series === c.series && (c.lines ? x.lines : x.mentions)).sort((a, b) => (b.lines || b.mentions || 0) - (a.lines || a.mentions || 0));
  const rank = seriesPeers.indexOf(c) + 1;
  const debut = apps[0], latest = apps[apps.length - 1];
  const top = [...apps].sort((a, b) => (b.lines || b.mentions || 0) - (a.lines || a.mentions || 0)).slice(0, 5);
  const partners = (c.coScenes || []).map(([sl, k]) => [d.chars.get(c.series + ":" + sl), k]).filter(([o]) => o).slice(0, 5);
  const rankText = rank > 0 ? ` (ranked <strong>#${rank}</strong> of ${fmt(seriesPeers.length)} measured voices in ${esc(seriesOf(d, c.series)?.title || c.series)})` : "";
  const spanText = debut && latest && debut !== latest ? ` Their arc spans from <a href="${workHref(debut.id)}">${esc(debut.w.title)}</a> through <a href="${workHref(latest.id)}">${esc(latest.w.title)}</a>.` : debut ? ` They appear in <a href="${workHref(debut.id)}">${esc(debut.w.title)}</a>.` : "";
  const partnerText = partners.length ? ` Shares the most scenes with ${partners.map(([o, k]) => `<a href="${charHref(o)}">${esc(charName(o))}</a> (${k})`).join(", ")}.` : "";
  const sigText = c.signature?.length ? ` Distinctive vocabulary includes ${c.signature.slice(0, 5).map(([w, k]) => `<em>${esc(w)}</em> (${k}×)`).join(", ")}.` : "";
  const phraseText = c.phrases?.length ? ` Frequent turns of phrase: ${c.phrases.slice(0, 4).map(([p, k]) => `“${esc(p)}” (${k}×)`).join(", ")}.` : "";
  const swearText = c.swears ? ` Uses strong language (${fmt(c.swears)} counted instances).` : "";
  const songText = c.songs?.length ? ` Performs in ${fmt(c.songs.length)} musical number${c.songs.length === 1 ? "" : "s"} (${c.songs.slice(0, 4).map((x) => { const sg = songForWork(d, x.work, x); return sg ? `<a href="#lore/song/${sg.slug}">♪ ${esc(x.title)}</a>` : esc(x.title); }).join(", ")}).` : "";
  const voicePara = (sigText || phraseText || swearText || songText) ? `<p><strong>Voice &amp; style:</strong>${sigText}${phraseText}${swearText}${songText}</p>` : "";
  const spotlight = top.map((x) => {
    const wlBody = WORK_LORE?.[x.id]?.sections?.[0]?.b;
    const summary = wlBody ? md(d, wlBody) : x.w.blurb ? `<p>${esc(x.w.blurb)}</p>` : "";
    return `<li><a href="${workHref(x.id)}"><strong>${esc(x.w.title)}</strong></a> <span class="muted">(${fmt(x.lines || x.mentions)} ${c.lines ? "lines" : "mentions"})</span>${summary}</li>`;
  }).join("");
  return `<h2 class="lw-h2" id="lw-in-the-texts">In the texts</h2><p>Across ${fmt(apps.length)} work${apps.length === 1 ? "" : "s"}, ${esc(name)} records <strong>${fmt(c.lines || c.mentions)}</strong> ${metric}${rankText}.${spanText}${partnerText}</p>${voicePara}${spotlight ? `<h3 class="lw-h3">Spotlight works</h3><ul>${spotlight}</ul>` : ""}`;
}
function sceneDirectory(view, d, [sid = "", workId = "", speakerName = "", query = "", pageNumber = "1"] = []) {
  const series = seriesOf(d, sid);
  const now = Date.now();
  const releasedWorks = d.works.filter((work) => work.sceneList?.length && (!work.release || Date.parse(work.release) <= now));
  const availableSeries = new Set(releasedWorks.map((work) => work.series));
  const works = releasedWorks.filter((work) => !series || work.series === sid);
  const speakers = new Map();
  const entries = works.flatMap((work) => work.sceneList.map((scene, index) => {
    const names = (scene.who || []).map((name) => {
      const key = work.series + ":" + name;
      const character = d.chars.get(work.series + ":" + slug(name));
      const label = character ? charName(character) : pretty(name);
      speakers.set(key, series ? label : `${label} · ${seriesOf(d, work.series)?.title || work.series}`);
      return { key, label, name };
    });
    return { work, scene, number: index + 1, names,
      text: articleSearchText([scene.h, scene.a, scene.f, ...(scene.s || [])].join(" ")) };
  }));
  const title = series ? `${series.title} scenes` : "Scene directory";
  shell(view, [...(series ? [[series.title, "lore/s/" + series.id]] : []), ["Scene directory", "lore/scenes"]], `
    <h1 class="lw-title">${esc(title)}</h1>
    <div class="lw-search-filters">
      <label>Series <select id="lw-directory-series" class="field"><option value="">All series</option>
        ${d.series.filter((item) => item === series || availableSeries.has(item.id))
          .map((item) => `<option value="${esc(item.id)}">${esc(item.title)}</option>`).join("")}</select></label>
      <label>Work <select id="lw-directory-work" class="field"><option value="">All works</option>
        ${works.map((work) => `<option value="${esc(work.id)}">${esc(work.title)}</option>`).join("")}</select></label>
      <label>Speaker <select id="lw-directory-speaker" class="field"><option value="">Any speaker</option>
        ${[...speakers].sort((a, b) => a[1].localeCompare(b[1])).map(([key, label]) => `<option value="${esc(key)}">${esc(label)}</option>`).join("")}</select></label>
      <label>Scene text <input id="lw-directory-query" class="field" type="search" maxlength="160" placeholder="Location, act, or song"></label>
    </div>
    <p id="lw-directory-status" class="muted" role="status"></p>
    <div id="lw-directory-results" class="lw-results"></div>
    <nav id="lw-directory-pages" class="lw-pager" aria-label="Scene directory pages">
      <button id="lw-directory-prev" class="btn btn-sm" type="button">Previous page</button>
      <button id="lw-directory-next" class="btn btn-sm" type="button">Next page</button>
    </nav>`);
  const seriesFilter = $("#lw-directory-series", view), workFilter = $("#lw-directory-work", view);
  const speaker = $("#lw-directory-speaker", view), textFilter = $("#lw-directory-query", view);
  const status = $("#lw-directory-status", view), results = $("#lw-directory-results", view);
  const prev = $("#lw-directory-prev", view), next = $("#lw-directory-next", view);
  seriesFilter.value = series?.id || "";
  workFilter.value = works.some((work) => work.id === workId) ? workId : "";
  speaker.value = speakers.has(speakerName) ? speakerName : "";
  textFilter.value = query.slice(0, 160);
  const pageSize = 25;
  let page = Math.max(0, (parseInt(pageNumber, 10) || 1) - 1);
  function draw() {
    const words = articleSearchText(textFilter.value).split(" ").filter(Boolean);
    const filtered = entries.filter(({ work, names, text }) =>
      (!workFilter.value || work.id === workFilter.value) &&
      (!speaker.value || names.some(({ key }) => key === speaker.value)) && words.every((word) => text.includes(word)));
    page = Math.min(page, Math.max(0, Math.ceil(filtered.length / pageSize) - 1));
    const start = page * pageSize, end = Math.min(start + pageSize, filtered.length);
    status.textContent = filtered.length ? `${fmt(start + 1)} to ${fmt(end)} of ${fmt(filtered.length)} scenes` : "No released scenes match these filters.";
    results.innerHTML = filtered.slice(start, end).map(({ work, scene, number, names }) => {
      const name = names.find(({ key }) => key === speaker.value)?.name;
      const speech = name && scene.speech && Object.hasOwn(scene.speech, name) ? scene.speech[name] : null;
      const position = speech || scene;
      const href = canViewSource(work) && position.line ? sourceHref(work.id, position.line, position.column, "", { scene: scene.line ? scenePositionKey(scene) : "" }) : workHref(work.id);
      return `<a href="${href}"><strong>${esc(pretty(scene.h))}</strong>
        <small>${[work.title, `Scene ${fmt(number)}`, scene.a && pretty(scene.a), sourceLines(position)].filter(Boolean).map(esc).join(" · ")}</small>
        ${speech?.line && canViewSource(work) ? `<small>${esc(names.find(({ key }) => key === speaker.value).label)}’s first detected dialogue</small>` : ""}
        ${names.length ? `<span>${esc(names.map(({ label }) => label).join(", "))}</span>` : ""}</a>`;
    }).join("");
    prev.disabled = page === 0;
    next.disabled = end === filtered.length;
    $("#lw-directory-pages", view).hidden = filtered.length <= pageSize;
    const parts = [seriesFilter.value, workFilter.value, speaker.value, textFilter.value.trim(), page ? String(page + 1) : ""];
    while (parts.length && !parts.at(-1)) parts.pop();
    const href = "#lore/scenes" + (parts.length ? "/" + parts.map(encodeURIComponent).join("/") : "");
    if (location.hash !== href) history.replaceState(history.state, "", href);
  }
  seriesFilter.onchange = () => {
    const path = [seriesFilter.value, "", "", textFilter.value.trim()];
    location.hash = "lore/scenes/" + path.map(encodeURIComponent).join("/");
  };
  workFilter.onchange = speaker.onchange = textFilter.oninput = () => { page = 0; draw(); };
  prev.onclick = () => { page--; draw(); status.scrollIntoView({ block: "nearest" }); };
  next.onclick = () => { page++; draw(); status.scrollIntoView({ block: "nearest" }); };
  draw();
}

function chapterDirectory(view, d, routeState = []) {
  const seriesOrder = new Map(d.series.map((series, index) => [series.id, index]));
  const entries = d.works.flatMap((work) => {
    if (work.release && Date.parse(work.release) > Date.now()) return [];
    return (work.chapters || []).map((title, index) => ({
      work, title, line: work.chapterLines?.[index], column: work.chapterColumns?.[index],
      type: ({ log: "Log entry", report: "Report", day: "Day", episode: "Episode", chapter: "Chapter" })[work.sectionKinds?.[index]] || "Section",
      seriesTitle: seriesOf(d, work.series)?.title || work.series,
      seriesOrder: seriesOrder.get(work.series) ?? Number.MAX_SAFE_INTEGER,
      episodeOrder: work.order ?? Number.MAX_SAFE_INTEGER,
      chapterOrder: index,
      search: articleSearchText([title, work.title, work.label, work.sectionKinds?.[index], seriesOf(d, work.series)?.title].join(" ")),
    }));
  });
  const workEntries = d.works.filter((work) => work.sourceStatus === "ok" && (!work.release || Date.parse(work.release) <= Date.now())).map((work) => ({
    work, seriesTitle: seriesOf(d, work.series)?.title || work.series,
    seriesOrder: seriesOrder.get(work.series) ?? Number.MAX_SAFE_INTEGER,
    search: articleSearchText([work.title, work.label, seriesOf(d, work.series)?.title].join(" ")),
    anchored: (work.chapterLines || []).length,
  }));
  const worksWithChapters = workEntries.filter(({ work }) => work.chapters?.length).length;
  const markerReviewWorks = workEntries.filter(({ work }) => work.processing?.placeholderLines?.length).length;
  const seriesCoverage = d.series.map((series) => {
    const works = workEntries.filter((entry) => entry.work.series === series.id);
    const headingWorks = works.filter((entry) => entry.work.chapters?.length);
    const headings = works.reduce((total, entry) => total + (entry.work.chapters?.length || 0), 0);
    const anchors = works.reduce((total, entry) => total + entry.anchored, 0);
    return { series, works, headingWorks, headings, anchors };
  }).filter((entry) => entry.works.length);
  const seriesOptions = d.series.map((series) => `<option value="${esc(series.id)}">${esc(series.title)}</option>`).join("");
  const body = `<h1 class="lw-title">Prose section directory</h1><p class="lw-sub">Browse ${fmt(entries.length)} detected prose sections across the Originals catalog. Future scheduled entries stay hidden until release.</p>
    <div class="lw-tools"><input class="field" id="lw-chapter-q" type="search" placeholder="Search section, work, or series"><select class="field" id="lw-chapter-series"><option value="">All series</option>${seriesOptions}</select><label>Sort <select class="field" id="lw-chapter-sort"><option value="catalog">Catalog order</option><option value="series">Series A–Z</option><option value="episode">Episode order</option><option value="chapter">Section order</option><option value="title">Title A–Z</option><option value="source">Source line</option></select></label><button class="btn" id="lw-copy-chapter-view" type="button">Copy view link</button><button class="btn" id="lw-export-chapters" type="button">Export sections CSV</button><a class="btn" href="#lore">← Wiki home</a></div>
    <p class="muted" id="lw-chapter-count" role="status"></p><div class="lw-table-wrap"><table class="lw-table"><thead><tr><th aria-sort="none"><button class="link-btn" type="button" data-entry-sort="title">Section</button></th><th aria-sort="none"><button class="link-btn" type="button" data-entry-sort="episode">Episode or book</button></th><th aria-sort="none"><button class="link-btn" type="button" data-entry-sort="series">Series</button></th><th aria-sort="none"><button class="link-btn" type="button" data-entry-sort="source">Source line</button></th></tr></thead><tbody id="lw-chapter-rows"></tbody></table></div>
    <p class="lw-note" id="lw-chapter-empty" hidden>No sections match these filters.</p><div class="lw-pager"><button class="btn" id="lw-chapter-more" type="button" hidden>Load more sections</button></div>
    <section class="section"><h2 class="lw-h2">Coverage by series</h2><p class="muted">Counts compare detected headings across released, readable text sources. A low count may be correct for standalone stories.</p><div class="lw-table-wrap"><table class="lw-table"><thead><tr><th>Series</th><th>Readable works</th><th>With headings</th><th>Sections</th><th>Anchors</th><th></th></tr></thead><tbody>${seriesCoverage.map(({ series, works, headingWorks, headings, anchors }) => `<tr><td><a href="#lore/s/${series.id}">${esc(series.title)}</a></td><td>${fmt(works.length)}</td><td>${fmt(headingWorks.length)} (${works.length ? Math.round(headingWorks.length / works.length * 100) : 0}%)</td><td>${fmt(headings)}</td><td>${fmt(anchors)} of ${fmt(headings)}</td><td><button class="btn btn-sm" type="button" data-chapter-series="${esc(series.id)}">Filter</button></td></tr>`).join("")}</tbody></table></div></section>
    <section class="section"><h2 class="lw-h2">Prose section coverage by work</h2><p class="muted">${fmt(worksWithChapters)} of ${fmt(workEntries.length)} readable, released text sources have at least one detected prose section. ${fmt(workEntries.length - worksWithChapters)} have none detected.</p><label class="lbl" for="lw-work-chapter-status">Coverage filter</label><select class="field" id="lw-work-chapter-status"><option value="all">All works</option><option value="has">Has prose sections</option><option value="none">No detected sections</option><option value="anchors">Missing source anchors</option><option value="markers">Possible placeholder markers</option></select><p class="muted" id="lw-work-count" role="status"></p><button class="btn" id="lw-copy-marker-review" type="button">Copy marker review link · ${fmt(markerReviewWorks)}</button><button class="btn" id="lw-export-work-coverage" type="button">Export work coverage CSV</button><div class="lw-table-wrap"><table class="lw-table"><thead><tr><th aria-sort="ascending"><button class="link-btn" type="button" data-work-sort="title">Work</button></th><th aria-sort="none"><button class="link-btn" type="button" data-work-sort="series">Series</button></th><th>Format</th><th aria-sort="none"><button class="link-btn" type="button" data-work-sort="words">Length</button></th><th aria-sort="none"><button class="link-btn" type="button" data-work-sort="chapters">Sections</button></th><th aria-sort="none"><button class="link-btn" type="button" data-work-sort="anchors">Source anchors</button></th><th>Review markers</th></tr></thead><tbody id="lw-work-rows"></tbody></table></div><p class="lw-note" id="lw-work-empty" hidden>No works match these filters.</p><div class="lw-pager"><button class="btn" id="lw-work-more" type="button" hidden>Load more works</button></div></section>`;
  shell(view, [["Prose section directory", "lore/chapters"]], body);
  const pageSize = 60; let visible = pageSize, visibleWorks = pageSize, filtered = entries, filteredWorks = workEntries;
  const [savedQuery = "", savedSeries = "", savedEntrySort = "catalog", savedCoverage = "all", savedWorkSort = "title", savedWorkDir = "1", savedEntryDir = "1"] = routeState;
  const entrySorts = new Set(["catalog", "series", "episode", "chapter", "title", "source"]);
  const workSorts = new Set(["title", "series", "words", "chapters", "anchors"]);
  const coverageFilters = new Set(["all", "has", "none", "anchors", "markers"]);
  $("#lw-chapter-q", view).value = savedQuery;
  $("#lw-chapter-series", view).value = d.series.some((series) => series.id === savedSeries) ? savedSeries : "";
  $("#lw-chapter-sort", view).value = entrySorts.has(savedEntrySort) ? savedEntrySort : "catalog";
  $("#lw-work-chapter-status", view).value = coverageFilters.has(savedCoverage) ? savedCoverage : "all";
  let workSort = workSorts.has(savedWorkSort) ? savedWorkSort : "title";
  let workSortDirection = savedWorkDir === "-1" ? -1 : 1;
  let entrySort = entrySorts.has(savedEntrySort) ? savedEntrySort : "catalog";
  let entrySortDirection = savedEntryDir === "-1" ? -1 : 1;
  const syncSortHeaders = () => {
    $$('[data-entry-sort]', view).forEach((item) => item.closest("th").setAttribute("aria-sort", item.dataset.entrySort === entrySort ? (entrySortDirection === 1 ? "ascending" : "descending") : "none"));
    $$('[data-work-sort]', view).forEach((item) => item.closest("th").setAttribute("aria-sort", item.dataset.workSort === workSort ? (workSortDirection === 1 ? "ascending" : "descending") : "none"));
  };
  syncSortHeaders();
  const downloadCsv = (rows, filename) => {
    const quote = (value) => {
      const text = String(value ?? "");
      const safe = /^[\s\u0000-\u001f]*[=+@-]/.test(text) ? `'${text}` : text;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const csv = rows.map((row) => row.map(quote).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = filename; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const draw = (reset = true) => {
    const rawQuery = $("#lw-chapter-q", view).value;
    const query = articleSearchText(rawQuery), series = $("#lw-chapter-series", view).value;
    if (reset) visible = pageSize;
    const episodeCompare = (a, b) => a.episodeOrder - b.episodeOrder || a.seriesTitle.localeCompare(b.seriesTitle);
    const seriesCompare = (a, b) => a.seriesTitle.localeCompare(b.seriesTitle) || episodeCompare(a, b);
    const titleCompare = (a, b) => a.title.localeCompare(b.title) || a.work.title.localeCompare(b.work.title);
    const compare = entrySort === "series" ? seriesCompare : entrySort === "episode" ? episodeCompare : entrySort === "chapter" ? (a, b) => a.chapterOrder - b.chapterOrder || episodeCompare(a, b) : entrySort === "source" ? (a, b) => (a.line ?? Number.MAX_SAFE_INTEGER) - (b.line ?? Number.MAX_SAFE_INTEGER) || (a.column ?? 1) - (b.column ?? 1) || episodeCompare(a, b) : entrySort === "title" ? titleCompare : (a, b) => a.seriesOrder - b.seriesOrder || episodeCompare(a, b) || a.chapterOrder - b.chapterOrder;
    filtered = entries.filter((entry) => (!series || entry.work.series === series) && (!query || entry.search.includes(query))).sort((a, b) => compare(a, b) * entrySortDirection);
    const shown = filtered.slice(0, visible);
    $("#lw-chapter-rows", view).innerHTML = shown.map((entry) => {
      const href = canViewSource(entry.work) && entry.line ? sourceHref(entry.work.id, entry.line, entry.column) : workHref(entry.work.id);
      return `<tr><td><small class="muted">${esc(entry.type)} · </small><a href="${href}">${esc(entry.title)}</a></td><td><a href="${workHref(entry.work.id)}">${esc(entry.work.label ? `${entry.work.label}: ${entry.work.title}` : entry.work.title)}</a></td><td><a href="#lore/s/${entry.work.series}">${esc(entry.seriesTitle)}</a></td><td>${canViewSource(entry.work) && entry.line ? `Line ${fmt(entry.line)}${entry.column > 1 ? `, col ${fmt(entry.column)}` : ""}` : "Entry page"}</td></tr>`;
    }).join("");
    $("#lw-chapter-count", view).textContent = filtered.length ? `Showing ${fmt(shown.length)} of ${fmt(filtered.length)} sections` : "0 sections";
    $("#lw-chapter-empty", view).hidden = filtered.length > 0;
    $("#lw-chapter-more", view).hidden = visible >= filtered.length;
    const coverage = $("#lw-work-chapter-status", view).value;
    filteredWorks = workEntries.filter((entry) => {
      const count = entry.work.chapters?.length || 0;
      const hasAnchors = entry.anchored >= count;
      return (!series || entry.work.series === series) && (!query || entry.search.includes(query)) &&
        (coverage === "all" || (coverage === "has" && count > 0) || (coverage === "none" && count === 0) || (coverage === "anchors" && count > 0 && !hasAnchors) || (coverage === "markers" && !!entry.work.processing?.placeholderLines?.length));
    }).sort((a, b) => {
      let order = 0;
      if (workSort === "title") order = a.work.title.localeCompare(b.work.title);
      else if (workSort === "series") order = a.seriesTitle.localeCompare(b.seriesTitle) || (a.work.order ?? 0) - (b.work.order ?? 0);
      else if (workSort === "words") order = (a.work.words || 0) - (b.work.words || 0);
      else if (workSort === "chapters") order = (a.work.chapters?.length || 0) - (b.work.chapters?.length || 0);
      else if (workSort === "anchors") {
        const aCount = a.work.chapters?.length || 0, bCount = b.work.chapters?.length || 0;
        order = (aCount ? a.anchored / aCount : 1) - (bCount ? b.anchored / bCount : 1);
      }
      return order * workSortDirection || a.work.title.localeCompare(b.work.title);
    });
    const shownWorks = filteredWorks.slice(0, visibleWorks);
    $("#lw-work-rows", view).innerHTML = shownWorks.map(({ work, seriesTitle, anchored }) => `<tr><td><a href="${workHref(work.id)}">${esc(work.label ? `${work.label}: ${work.title}` : work.title)}</a></td><td><a href="#lore/s/${work.series}">${esc(seriesTitle)}</a></td><td>${esc(work.processing?.parser === "script" ? "Screenplay" : "Prose")}</td><td>${fmt(work.words || 0)} words</td><td>${fmt(work.chapters?.length || 0)}</td><td>${fmt(anchored)} of ${fmt(work.chapters?.length || 0)}</td><td>${(work.processing?.placeholderLines || []).map((marker) => `<a href="${canViewSource(work) ? sourceHref(work.id, marker.line, marker.column || 1) : workHref(work.id)}">Line ${fmt(marker.line)}, col ${fmt(marker.column || 1)}</a>`).join("<br>") || "None"}</td></tr>`).join("");
    $("#lw-work-count", view).textContent = filteredWorks.length ? `Showing ${fmt(shownWorks.length)} of ${fmt(filteredWorks.length)} works` : "0 works";
    $("#lw-work-empty", view).hidden = filteredWorks.length > 0;
    $("#lw-work-more", view).hidden = visibleWorks >= filteredWorks.length;
    const state = [rawQuery, series, entrySort, coverage, workSort, workSortDirection, entrySortDirection];
    const isDefault = !query && !series && entrySort === "catalog" && coverage === "all" && workSort === "title" && workSortDirection === 1 && entrySortDirection === 1;
    const nextHash = isDefault ? "#lore/chapters" : "#lore/chapters/" + state.map((value) => encodeURIComponent(String(value))).join("/");
    if (location.hash !== nextHash) window.history.replaceState(window.history.state, "", nextHash);
  };
  $("#lw-chapter-q", view).addEventListener("input", () => { visibleWorks = pageSize; draw(); });
  $("#lw-chapter-series", view).addEventListener("change", () => { visibleWorks = pageSize; draw(); });
  $("#lw-chapter-sort", view).addEventListener("change", (event) => { entrySort = event.target.value; entrySortDirection = 1; visible = pageSize; visibleWorks = pageSize; syncSortHeaders(); draw(); });
  view.addEventListener("click", (event) => {
    const button = event.target.closest("[data-entry-sort]");
    if (!button) return;
    if (entrySort === button.dataset.entrySort) entrySortDirection *= -1;
    else { entrySort = button.dataset.entrySort; entrySortDirection = 1; }
    $("#lw-chapter-sort", view).value = entrySort;
    visible = pageSize;
    syncSortHeaders();
    draw(false);
  });
  $("#lw-work-chapter-status", view).addEventListener("change", () => { visibleWorks = pageSize; draw(); });
  $("#lw-copy-marker-review", view).addEventListener("click", async () => {
    $("#lw-work-chapter-status", view).value = "markers";
    visibleWorks = pageSize;
    draw();
    const link = window.location.href;
    try { await navigator.clipboard.writeText(link); toast(`${fmt(filteredWorks.length)} marker review works in copied view.`); }
    catch { toast(link, { ms: 9000 }); }
  });
  $("#lw-copy-chapter-view", view).addEventListener("click", async () => {
    const link = window.location.href;
    try { await navigator.clipboard.writeText(link); toast("Prose section directory view link copied."); }
    catch { toast(link, { ms: 9000 }); }
  });
  $("#lw-export-chapters", view).addEventListener("click", () => downloadCsv([
    ["Work ID", "Section number", "Section type", "Section title", "Series", "Work", "Label", "Release date", "Source status", "Source line", "Source column", "Wiki source link"],
    ...filtered.map((entry) => [entry.work.id, entry.chapterOrder + 1, entry.type, entry.title, entry.seriesTitle, entry.work.title, entry.work.label, entry.work.release || "", entry.work.sourceStatus, entry.line || "", entry.column || 1, entry.line && canViewSource(entry.work) ? sourceHref(entry.work.id, entry.line, entry.column) : workHref(entry.work.id)]),
  ], "kitsune-prose-sections.csv"));
  $("#lw-export-work-coverage", view).addEventListener("click", () => downloadCsv([
    ["Work ID", "Work", "Series", "Release date", "Source file", "Source status", "Format", "Words", "Detected sections", "Source anchors", "Index status", "Review markers"],
    ...filteredWorks.map(({ work, seriesTitle, anchored }) => [work.id, work.title, seriesTitle, work.release || "", work.file || "", work.sourceStatus, work.processing?.parser || "", work.words || 0, work.chapters?.length || 0, anchored, indexLabel(work), (work.processing?.placeholderLines || []).map((marker) => `Line ${marker.line}, column ${marker.column || 1}: ${marker.text}`).join(" | ")]),
  ], "kitsune-section-coverage.csv"));
  view.addEventListener("click", (event) => {
    const button = event.target.closest("[data-work-sort]");
    if (!button) return;
    if (workSort === button.dataset.workSort) workSortDirection *= -1;
    else { workSort = button.dataset.workSort; workSortDirection = workSort === "anchors" ? 1 : -1; }
    visibleWorks = pageSize;
    syncSortHeaders();
    draw(false);
  });
  view.addEventListener("click", (event) => {
    const button = event.target.closest("[data-chapter-series]");
    if (!button) return;
    $("#lw-chapter-series", view).value = button.dataset.chapterSeries;
    visible = pageSize; visibleWorks = pageSize; draw();
    $("#lw-chapter-count", view).scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#lw-chapter-more", view).addEventListener("click", () => { visible += pageSize; draw(false); });
  $("#lw-work-more", view).addEventListener("click", () => { visibleWorks += pageSize; draw(false); });
  draw();
}

function coveragePage(view, d) {
  const future = (work) => work.release && Date.parse(`${work.release}T00:00:00Z`) > Date.now();
  const groups = [
    { id: "missing", title: "Source gaps", note: "Released catalog entries whose text source is missing, empty, or unreadable.", items: d.works.filter((w) => ["missing", "empty", "unreadable"].includes(w.sourceStatus)) },
    { id: "artwork", title: "Missing cover or page art", note: "Catalog artwork paths that do not resolve to files in the public assets folder. Manga entries include their listed page assets.", items: d.works.filter((w) => w.processing?.artworkMissing?.length) },
    { id: "pending", title: "Text awaiting scheduled release", note: "Future-dated entries whose text file is not published in the catalog yet.", items: d.works.filter((w) => w.sourceStatus === "pending") },
    { id: "thin", title: "Short sources to review", note: "Readable sources under 40 words or 120 indexed characters. These may be intentional, but are worth a quick check.", items: d.works.filter((w) => w.processing?.indexQuality === "thin") },
    { id: "partial", title: "Partial parser extraction", note: "These sources remain searchable, but one or more structural extraction steps reported an issue. Review the source and extracted structure before launch.", items: d.works.filter((w) => w.processing?.indexQuality === "partial") },
    { id: "placeholder", title: "Possible placeholder text", note: "The source contains a standalone TODO/TBD marker, lorem ipsum, or an explicit placeholder phrase. Review each match in context before launch.", items: d.works.filter((w) => w.processing?.placeholderLines?.length) },
    { id: "longline", title: "Very long physical source lines", note: "These sources contain a line longer than 10,000 characters. The parser may recover internal scene, cue, or section boundaries; compare physical lines with parser lines and extracted structure.", items: d.works.filter((w) => (w.processing?.longestLine || 0) > 10_000) },
    { id: "recovered", title: "Recovered flattened line breaks", note: "Readable sources where the parser restored internal line boundaries before extracting scenes, cues, or prose sections. These are also useful examples when improving format recovery.", items: d.works.filter((w) => w.sourceStatus === "ok" && (w.processing?.recoveredLineBreaks || 0) > 0).sort((a, b) => (b.processing.recoveredLineBreaks || 0) - (a.processing.recoveredLineBreaks || 0)) },
    { id: "scheduled", title: "Scheduled releases", note: "Future-dated entries. A scheduled item can also have a source gap, so check both columns.", items: d.works.filter(future).sort((a, b) => a.release.localeCompare(b.release)) },
    { id: "image", title: "Image-only editions", note: "Manga and illustrated entries without a text file. These are image-based editions, not failed text imports.", items: d.works.filter((w) => w.kind === "manga" && w.sourceStatus === "no-text-file") },
    { id: "chapters", title: "Long prose without detected headings", note: "Readable prose entries of at least 2,000 words with no detected chapter markers. This is a review cue, since standalone stories may intentionally have no chapters.", items: d.works.filter((w) => w.processing?.parser === "prose" && w.words >= 2000 && !(w.chapters?.length)) },
    { id: "scenes", title: "Screenplays without scene headings", note: "Readable screenplay-format entries of at least 1,000 words with no extracted scenes. Dialogue-only scripts may be intentional; review these if the source should have scene structure.", items: d.works.filter((w) => w.sourceStatus === "ok" && w.processing?.parser === "script" && w.words >= 1000 && !(w.scenes > 0)) },
  ];
  const ready = d.works.filter((w) => w.sourceStatus === "ok" && !future(w) && w.processing?.indexQuality !== "thin").length;
  const statusTags = (w) => [
    ["missing", ["missing", "empty", "unreadable"].includes(w.sourceStatus)], ["pending", w.sourceStatus === "pending"],
    ["thin", w.processing?.indexQuality === "thin"], ["partial", w.processing?.indexQuality === "partial"], ["placeholder", !!w.processing?.placeholderLines?.length], ["longline", (w.processing?.longestLine || 0) > 10_000], ["recovered", (w.processing?.recoveredLineBreaks || 0) > 0], ["scheduled", !!future(w)],
    ["image", w.kind === "manga" && w.sourceStatus === "no-text-file"], ["artwork", !!w.processing?.artworkMissing?.length],
    ["chapters", w.processing?.parser === "prose" && w.words >= 2000 && !(w.chapters?.length)],
    ["scenes", w.sourceStatus === "ok" && w.processing?.parser === "script" && w.words >= 1000 && !(w.scenes > 0)],
  ].filter(([, yes]) => yes).map(([tag]) => tag).join(" ");
  const structureLabel = (w, id) => id === "artwork" ? `${w.processing.artworkMissing.length} missing asset${w.processing.artworkMissing.length === 1 ? "" : "s"}: ${w.processing.artworkMissing.join(", ")}` : id === "longline" ? `${fmt(w.processing?.longestLine || 0)} characters · line ${fmt(w.processing?.longestLineNumber || 1)} · ${fmt(w.processing?.parserLines || 0)} parser lines · ${fmt(w.scenes || 0)} scenes · ${fmt(w.processing?.dialogueEntries || 0)} dialogue entries${w.processing?.longestLineAnchor ? ` · ${w.processing.longestLineAnchor.type}: ${w.processing.longestLineAnchor.label} at column ${fmt(w.processing.longestLineAnchor.column)}` : ""}` : id === "recovered" ? `${fmt(w.processing?.recoveredLineBreaks || 0)} recovered breaks · ${fmt(w.processing?.lines || 0)} physical lines → ${fmt(w.processing?.parserLines || 0)} parser lines · ${fmt(w.scenes || 0)} scenes · ${fmt(w.chapters?.length || 0)} prose sections` : w.processing?.placeholderLines?.length ? `${w.processing.placeholderLines.length} possible marker${w.processing.placeholderLines.length === 1 ? "" : "s"} · line ${w.processing.placeholderLines.map((entry) => entry.line).join(", ")}` : w.processing?.parser === "script" ? `${fmt(w.scenes || 0)} scenes · ${fmt(w.cast?.length || 0)} cast entries` : w.processing?.parser === "prose" ? `${fmt(w.chapters?.length || 0)} chapters · ${fmt(w.cast?.length || 0)} names` : indexLabel(w);
  const section = ({ id, title, note, items }) => `<section class="lw-stat-coverage" data-coverage-section="${id}"><h2 class="lw-h2" id="coverage-${id}">${esc(title)} · <span data-section-count>${fmt(items.length)}</span></h2><p>${esc(note)}</p>${items.length ? `<div class="lw-table-wrap"><table class="lw-table"><thead><tr><th>Series</th><th>Entry</th><th>Release</th><th>Words</th><th>Extracted structure</th><th>Source</th></tr></thead><tbody>${items.map((w) => `<tr data-series="${esc(w.series)}" data-status="${statusTags(w)}" data-search="${esc(`${seriesOf(d, w.series)?.title || w.series} ${w.label || ""} ${w.title} ${(w.processing?.placeholderLines || []).map((entry) => entry.text).join(" ")} ${(w.processing?.artworkMissing || []).join(" ")}`.toLowerCase())}"><td><a href="#lore/s/${w.series}">${esc(seriesOf(d, w.series)?.title || w.series)}</a></td><td><a href="${workHref(w.id)}">${esc(w.label ? `${w.label}: ${w.title}` : w.title)}</a></td><td>${esc(releaseLabel(w))}</td><td>${fmt(w.words || 0)}</td><td>${id === "placeholder" ? w.processing.placeholderLines.map((entry) => `<a href="${canViewSource(w) ? sourceHref(w.id, entry.line, entry.column || 1) : workHref(w.id)}">Line ${fmt(entry.line)}, column ${fmt(entry.column || 1)}: ${esc(entry.text)}</a>`).join("<br>") : id === "longline" ? `<a href="${canViewSource(w) ? sourceHref(w.id, w.processing.longestLineAnchor?.line || w.processing.longestLineNumber || 1, w.processing.longestLineAnchor?.column || 1) : workHref(w.id)}">${esc(structureLabel(w, id))}</a>` : id === "recovered" ? `<a href="${canViewSource(w) ? sourceHref(w.id, w.chapterLines?.[0] || w.sceneList?.[0]?.line || 1, w.chapterColumns?.[0] || w.sceneList?.[0]?.column || 1) : workHref(w.id)}">${esc(structureLabel(w, id))}</a>` : esc(structureLabel(w, id))}</td><td>${esc(indexLabel(w))}</td></tr>`).join("")}</tbody></table></div>` : `<p class="lw-note">Nothing to review in this group.</p>`}</section>`;
  const seriesOptions = d.series.map((s) => `<option value="${esc(s.id)}">${esc(s.title)}</option>`).join("");
  const thinSources = groups.find((group) => group.id === "thin").items.length;
  const partialSources = groups.find((group) => group.id === "partial").items.length;
  const sourceGapsCount = groups.find((group) => group.id === "missing").items.length;
  const reviewQueue = [
    { id: "missing", title: "Repair text sources", count: sourceGapsCount, detail: "Missing, empty, or unreadable" },
    { id: "artwork", title: "Repair artwork paths", count: groups.find((group) => group.id === "artwork").items.length, detail: "Missing cover or manga page files" },
    { id: "placeholder", title: "Review placeholder flags", count: groups.find((group) => group.id === "placeholder").items.length, detail: "Possible unfinished copy" },
    { id: "partial", title: "Inspect parser warnings", count: partialSources, detail: "Structure extraction needs a look" },
    { id: "recovered", title: "Review recovered formatting", count: groups.find((group) => group.id === "recovered").items.length, detail: "Flattened sources successfully expanded for extraction" },
    { id: "thin", title: "Check short sources", count: thinSources, detail: "May be intentional, verify before launch" },
  ];
  const coverageViewKey = "kitsune-lore-coverage-views-v1";
  const readCoverageViews = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(coverageViewKey) || "[]");
      return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item.id === "string" && typeof item.name === "string" && item.name.trim()).slice(0, 30) : [];
    } catch { return []; }
  };
  const body = `<h1 class="lw-title">Index coverage</h1><p class="lw-sub">A launch review of the text catalog and linked artwork, with direct links to entries that need attention.</p><div class="lw-stat-grid"><div class="lw-stat"><span>Catalog entries</span><strong>${fmt(d.works.length)}</strong></div><div class="lw-stat"><span>Readable and indexed</span><strong>${fmt(ready)}</strong></div><div class="lw-stat"><span>Short source files</span><strong>${fmt(thinSources)}</strong></div><div class="lw-stat"><span>Partial extraction</span><strong>${fmt(partialSources)}</strong></div><div class="lw-stat"><span>Source gaps</span><strong>${fmt(sourceGapsCount)}</strong></div><div class="lw-stat"><span>Missing artwork entries</span><strong>${fmt(groups.find((group) => group.id === "artwork").items.length)}</strong></div></div><section class="lw-stat-coverage"><h2 class="lw-h2">Launch review queue</h2><p>Start with source and artwork gaps, then review content and parser flags. Counts reflect distinct entries.</p><div class="lw-tools">${reviewQueue.map((item) => `<button class="btn" type="button" data-review-group="${item.id}" ${item.count ? "" : "disabled"}><strong>${fmt(item.count)}</strong> ${esc(item.title)} <small class="muted">${esc(item.detail)}</small></button>`).join("")}</div></section><div class="lw-tools"><input class="field" id="lw-coverage-q" type="search" placeholder="Filter titles, series, or review text" aria-label="Filter coverage by title, series, or review text"><select class="field" id="lw-coverage-series" aria-label="Filter coverage by series"><option value="">All series</option>${seriesOptions}</select><select class="field" id="lw-coverage-status" aria-label="Filter coverage by review group"><option value="">All review groups</option><option value="missing">Source gaps</option><option value="artwork">Missing cover or page art</option><option value="pending">Text awaiting release</option><option value="thin">Short sources</option><option value="partial">Partial parser extraction</option><option value="placeholder">Possible placeholder text</option><option value="longline">Very long source lines</option><option value="recovered">Recovered flattened line breaks</option><option value="scheduled">Scheduled releases</option><option value="image">Image-only editions</option><option value="chapters">Chapter heading review</option><option value="scenes">Scene extraction review</option></select><input class="field" id="lw-coverage-view-name" type="text" maxlength="60" placeholder="Saved view name" aria-label="Name for saved coverage view"><select class="field" id="lw-coverage-view-list" aria-label="Saved coverage views"><option value="">Saved views</option></select><button class="btn" id="lw-coverage-save-view" type="button">Save current view</button><button class="btn" id="lw-coverage-load-view" type="button" disabled>Load</button><button class="btn" id="lw-coverage-delete-view" type="button" disabled>Delete</button><button class="btn" id="lw-export-audit" type="button">Export filtered audit CSV</button><button class="btn" id="lw-copy-handoff" type="button">Copy review handoff</button><a class="btn" href="#lore/stats">Full wiki statistics</a><a class="btn" href="#lore">← Wiki home</a></div>${groups.map(section).join("")}`;
  shell(view, [["Index coverage", "lore/coverage"]], body);
  const filter = () => {
    const q = $("#lw-coverage-q", view).value.trim().toLowerCase(), series = $("#lw-coverage-series", view).value, status = $("#lw-coverage-status", view).value;
    $$("[data-coverage-section]", view).forEach((section) => {
      let shown = 0; const rows = $$('tbody tr[data-series]', section);
      rows.forEach((row) => {
        const visible = (!series || row.dataset.series === series) && (!status || row.dataset.status.split(" ").includes(status)) && (!q || row.dataset.search.includes(q));
        row.hidden = !visible; if (visible) shown++;
      });
      const count = $("[data-section-count]", section); if (count) count.textContent = String(shown);
      section.hidden = rows.length > 0 && shown === 0;
    });
  };
  $("#lw-coverage-q", view).addEventListener("input", filter);
  $("#lw-coverage-series", view).addEventListener("change", filter);
  $("#lw-coverage-status", view).addEventListener("change", filter);
  const savedViews = readCoverageViews();
  const savedViewSelect = $("#lw-coverage-view-list", view);
  const drawSavedViews = (selected = "") => {
    savedViewSelect.innerHTML = `<option value="">Saved views</option>${savedViews.map((item) => `<option value="${esc(item.id)}">${esc(item.name)}</option>`).join("")}`;
    if (savedViews.some((item) => item.id === selected)) savedViewSelect.value = selected;
    $("#lw-coverage-load-view", view).disabled = !savedViewSelect.value;
    $("#lw-coverage-delete-view", view).disabled = !savedViewSelect.value;
  };
  drawSavedViews();
  savedViewSelect.addEventListener("change", () => {
    $("#lw-coverage-load-view", view).disabled = !savedViewSelect.value;
    $("#lw-coverage-delete-view", view).disabled = !savedViewSelect.value;
  });
  $("#lw-coverage-save-view", view).addEventListener("click", () => {
    const name = $("#lw-coverage-view-name", view).value.trim();
    if (!name) { $("#lw-coverage-view-name", view).focus(); return toast("Enter a name for this saved view."); }
    const state = { query: $("#lw-coverage-q", view).value, series: $("#lw-coverage-series", view).value, status: $("#lw-coverage-status", view).value };
    const existing = savedViews.find((item) => item.name.toLowerCase() === name.toLowerCase());
    const id = existing?.id || `view-${Date.now().toString(36)}`;
    const entry = { id, name, ...state };
    if (existing) Object.assign(existing, entry);
    else savedViews.push(entry);
    if (savedViews.length > 30) savedViews.shift();
    try { localStorage.setItem(coverageViewKey, JSON.stringify(savedViews)); drawSavedViews(id); toast(`Saved coverage view: ${name}`); }
    catch { toast("Could not save a coverage view on this device."); }
  });
  $("#lw-coverage-load-view", view).addEventListener("click", () => {
    const saved = savedViews.find((item) => item.id === savedViewSelect.value);
    if (!saved) return;
    $("#lw-coverage-q", view).value = saved.query || "";
    $("#lw-coverage-series", view).value = saved.series || "";
    $("#lw-coverage-status", view).value = saved.status || "";
    filter();
  });
  $("#lw-coverage-delete-view", view).addEventListener("click", () => {
    const index = savedViews.findIndex((item) => item.id === savedViewSelect.value);
    if (index < 0) return;
    const [removed] = savedViews.splice(index, 1);
    try { localStorage.setItem(coverageViewKey, JSON.stringify(savedViews)); drawSavedViews(); toast(`Deleted coverage view: ${removed.name}`); }
    catch { toast("Could not update saved coverage views on this device."); }
  });
  view.addEventListener("click", (event) => {
    const button = event.target.closest("[data-review-group]");
    if (!button) return;
    const group = button.dataset.reviewGroup;
    $("#lw-coverage-status", view).value = group;
    filter();
    $(`#coverage-${group}`, view)?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#lw-export-audit", view).addEventListener("click", () => {
    const quote = (value) => {
      const text = String(value ?? "");
      const safe = /^[\s\u0000-\u001f]*[=+@-]/.test(text) ? `'${text}` : text;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const rows = [["Work ID", "Series", "Work", "Review groups", "Release", "Source status", "Words", "Index status", "Missing artwork paths", "Placeholder evidence", "Placeholder source links"]];
    const seen = new Set();
    $$('[data-coverage-section] tbody tr[data-series]', view).forEach((row) => {
      if (row.hidden) return;
      const link = $("td:nth-child(2) a", row), work = d.works.find((entry) => workHref(entry.id) === link?.getAttribute("href"));
      if (!work) return;
      const current = rows.find((entry) => entry[0] === work.id);
      const groups = row.closest("[data-coverage-section]")?.dataset.coverageSection || "";
      const evidence = (work.processing?.placeholderLines || []).map((entry) => `Line ${entry.line}: ${entry.text}`).join(" | ");
      const sourceLinks = (work.processing?.placeholderLines || []).map((entry) => canViewSource(work) ? sourceHref(work.id, entry.line, entry.column || 1) : workHref(work.id)).join(" | ");
      if (current) { current[3] = [...new Set(`${current[3]} ${groups}`.trim().split(/\s+/))].join(" "); return; }
      if (seen.has(work.id)) return;
      seen.add(work.id);
      rows.push([work.id, seriesOf(d, work.series)?.title || work.series, work.title, groups, work.release || "", work.sourceStatus, work.words || 0, indexLabel(work), (work.processing?.artworkMissing || []).join(" | "), evidence, sourceLinks]);
    });
    const csv = rows.map((row) => row.map(quote).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "kitsune-index-coverage.csv"; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  $("#lw-copy-handoff", view).addEventListener("click", async () => {
    const selected = new Map();
    $$('[data-coverage-section] tbody tr[data-series]', view).forEach((row) => {
      if (row.hidden) return;
      const link = $("td:nth-child(2) a", row), work = d.works.find((entry) => workHref(entry.id) === link?.getAttribute("href"));
      if (!work) return;
      const groupsForWork = selected.get(work.id) || { work, groups: new Set() };
      groupsForWork.groups.add(row.closest("[data-coverage-section]")?.dataset.coverageSection || "review");
      selected.set(work.id, groupsForWork);
    });
    const lines = [`# Originals Wiki review handoff`, ``, `${selected.size} distinct entries from the current filtered view.`, ``];
    for (const { work, groups: groupsForWork } of selected.values()) {
      const details = [work.file ? `source: ${work.file}` : "image edition", ...(work.processing?.artworkMissing || []).map((asset) => `missing asset: ${asset}`), ...(work.processing?.placeholderLines || []).map((item) => `possible marker at line ${item.line}: ${item.text}`)].join("; ");
      lines.push(`- [ ] [${work.title}](${window.location.origin}${workHref(work.id)}) (${[...groupsForWork].join(", ")})${details ? ` · ${details}` : ""}`);
    }
    const handoff = lines.join("\n");
    try { await navigator.clipboard.writeText(handoff); toast(`Copied ${selected.size} review entries.`); }
    catch { toast("Could not access the clipboard. Use Export filtered audit CSV for a handoff file."); }
  });
}

function statsPage(view, d) {
  const board = (title, rows, unit) => `<div class="lw-board"><h3>${esc(title)}</h3><ol>${rows.map(([href, label, v, sub]) => `<li><a href="${href}">${esc(label)}</a>${sub ? ` <small class="muted">${esc(sub)}</small>` : ""}<span>${fmt(v)} ${esc(unit)}</span></li>`).join("")}</ol></div>`;
  const ch = d.charList.filter((c) => c.lines), textWorks = d.works.filter((w) => w.sourceStatus === "ok");
  const expectedTextWorks = d.processing?.expectedTextWorks || d.works.filter((w) => w.file).length;
  const totals = {
    words: d.works.reduce((n, w) => n + (w.words || 0), 0),
    lines: d.charList.reduce((n, c) => n + (c.lines || 0), 0),
    mentions: d.charList.reduce((n, c) => n + (c.mentions || 0), 0),
    scenes: d.works.reduce((n, w) => n + (w.scenes || 0), 0),
    chunks: d.works.reduce((n, w) => n + (w.searchChunks?.length || 0), 0),
    searchCharacters: d.works.reduce((n, w) => n + (w.processing?.searchCharacters || 0), 0),
    chapters: d.works.reduce((n, w) => n + (w.chapters?.length || 0), 0),
    sourceLines: d.works.reduce((n, w) => n + (w.processing?.lines || 0), 0),
    parserLines: d.works.reduce((n, w) => n + (w.processing?.parserLines || w.processing?.lines || 0), 0),
    vocalLines: d.songList.reduce((n, song) => n + (song.lines || 0), 0),
    dialogueCharacters: d.works.reduce((n, work) => n + (work.processing?.dialogueCharacters || 0), 0),
  };
  const processedScripts = d.works.filter((w) => w.processing?.parser === "script").length;
  const processedProse = d.works.filter((w) => w.processing?.parser === "prose").length;
  const sname = (sid) => seriesOf(d, sid)?.title || "";
  const cards = [
    ["Works", d.works.length, "#lore/cat/all/works"], ["Words", totals.words, "#lore/cat/all/works"],
    ["Characters", d.charList.length, "#lore/cat/all/characters"], ["Dialogue lines", totals.lines, "#lore/cat/all/characters"],
    ["Places", d.placeList.length, "#lore/cat/all/places"], ["Scenes", totals.scenes, "#lore/cat/all/works"], ["Prose sections", totals.chapters, "#lore/chapters"],
    ["Original songs", d.songList.length, "#lore/cat/all/songs"], ["Soundtrack tracks", (d.musicTracks || []).length, "#lore/cat/all/songs"], ["Cue appearances", (d.musicCues || []).length, "#lore/cat/all/songs"], ["Search chunks", totals.chunks, "#lore/cat/all/works"], ["Searchable characters", totals.searchCharacters, "#lore/cat/all/works"], ["Source lines scanned", totals.sourceLines, "#lore/cat/all/works"], ["Parser lines handled", totals.parserLines, "#lore/cat/all/works"], ["Recovered line breaks", d.processing?.recoveredLineBreaks || 0, "#lore/cat/all/works"],
  ];
  cards.push(["Detected vocal lines", totals.vocalLines, "#lore/cat/all/songs"]);
  cards.push(["Extracted dialogue characters", totals.dialogueCharacters, "#lore/cat/all/works"]);
  const seriesRows = d.series.map((s) => {
    const works = d.works.filter((w) => w.series === s.id), characters = d.charList.filter((c) => c.series === s.id);
    return `<tr><td><a href="#lore/s/${s.id}">${esc(s.title)}</a></td><td>${fmt(works.length)}</td><td>${fmt(works.reduce((n, w) => n + (w.words || 0), 0))}</td><td>${fmt(characters.length)}</td><td>${fmt(characters.reduce((n, c) => n + (c.lines || 0), 0))}</td><td>${fmt(works.reduce((n, w) => n + (w.scenes || 0), 0))}</td><td>${fmt(works.reduce((n, w) => n + (w.chapters?.length || 0), 0))}</td></tr>`;
  }).join("");
  const missingSources = d.works.filter((w) => ["missing", "empty", "unreadable"].includes(w.sourceStatus));
  const body = `<h1 class="lw-title">Statistics</h1><p class="lw-sub">Coverage and rankings measured from the complete text sources.</p>
    <div class="lw-stat-grid">${cards.map(([label, value, href]) => `<a class="lw-stat" href="${href}"><span>${esc(label)}</span><strong>${fmt(value)}</strong></a>`).join("")}</div>
    <section class="lw-stat-coverage"><h2 class="lw-h2">Index coverage</h2><p>${fmt(textWorks.length)} of ${fmt(expectedTextWorks)} catalogue entries with text files have readable sources (${expectedTextWorks ? Math.round(textWorks.length / expectedTextWorks * 100) : 0}%). The parser scanned ${fmt(totals.sourceLines)} source lines and handled ${fmt(totals.parserLines)} parser lines across ${fmt(processedScripts)} screenplay-format works and ${fmt(processedProse)} prose works. It recovered ${fmt(d.processing?.recoveredLineBreaks || 0)} line breaks across ${fmt(d.processing?.worksWithRecoveredLineBreaks || 0)} flattened or tightly formatted works. Flattened screenplay drafts are split at scene and dialogue cues before extraction. ${fmt(totals.chunks)} overlapping search chunks cover ${fmt(totals.searchCharacters)} searchable characters across every text-backed work. The index includes ${fmt(totals.lines)} counted dialogue lines and ${fmt(totals.dialogueCharacters)} extracted dialogue characters, ${fmt(totals.mentions)} prose character mentions, ${fmt(totals.scenes)} screenplay scenes and ${fmt(totals.chapters)} detected prose sections. ${fmt(d.processing?.partialWorks || 0)} work${d.processing?.partialWorks === 1 ? " has" : "s have"} a parser extraction issue; its full text remains indexed for search.</p>${missingSources.length ? `<p class="lw-warn">${fmt(missingSources.length)} catalogue source${missingSources.length === 1 ? " is" : "s are"} missing or unreadable: ${missingSources.map((w) => `<a href="${workHref(w.id)}">${esc(w.title)}</a>${w.sourceStatus === "missing" ? " (missing file)" : ` (${esc(w.sourceStatus)})`}`).join(", ")}.</p>` : `<p class="lw-note">Every released catalogue text source is readable.</p>`}${d.processing?.pendingWorks ? `<p class="lw-note">${fmt(d.processing.pendingWorks)} future-dated text source${d.processing.pendingWorks === 1 ? " is" : "s are"} awaiting scheduled release and are tracked separately from source gaps.</p>` : ""}</section>
    <h2 class="lw-h2">By series</h2><div class="lw-table-wrap"><table class="lw-table"><thead><tr><th>Series</th><th>Works</th><th>Words</th><th>Characters</th><th>Dialogue lines</th><th>Scenes</th><th>Prose sections</th></tr></thead><tbody>${seriesRows}</tbody></table></div>
    <div class="lw-boards">
    ${board("Most lines", ch.slice().sort((a, b) => b.lines - a.lines).slice(0, 15).map((c) => [charHref(c), charName(c), c.lines, sname(c.series)]), "lines")}
    ${board("Most appearances", d.charList.slice().sort((a, b) => (b.works || []).length - (a.works || []).length).slice(0, 15).map((c) => [charHref(c), charName(c), (c.works || []).length, sname(c.series)]), "works")}
    ${board("Most songs sung", d.charList.filter((c) => c.songs?.length).sort((a, b) => b.songs.length - a.songs.length).slice(0, 15).map((c) => [charHref(c), charName(c), c.songs.length, sname(c.series)]), "songs")}
    ${board("Most profane", ch.filter((c) => c.swears).sort((a, b) => b.swears - a.swears).slice(0, 15).map((c) => [charHref(c), charName(c), c.swears, sname(c.series)]), "")}
    ${board("Longest works", d.works.slice().sort((a, b) => b.words - a.words).slice(0, 15).map((w) => [workHref(w.id), w.title, w.words, sname(w.series)]), "words")}
    ${board("Most scenes", d.works.filter((w) => w.scenes).sort((a, b) => b.scenes - a.scenes).slice(0, 15).map((w) => [workHref(w.id), w.title, w.scenes, sname(w.series)]), "scenes")}
    ${board("Busiest locations", d.placeList.filter((p) => p.scenes).sort((a, b) => b.scenes - a.scenes).slice(0, 15).map((p) => ["#lore/p/" + p.series + "/" + (p.slug || slug(p.name)), p.name, p.scenes, sname(p.series)]), "scenes")}
    ${board("Most single-work locations", d.placeList.filter((p) => p.works?.length === 1).sort((a, b) => (b.scenes || b.mentions || 0) - (a.scenes || a.mentions || 0)).slice(0, 15).map((p) => ["#lore/p/" + p.series + "/" + (p.slug || slug(p.name)), p.name, p.scenes || p.mentions || 1, sname(p.series)]), "mentions")}
    ${board("Most mentioned in prose", d.charList.filter((c) => c.mentions).sort((a, b) => b.mentions - a.mentions).slice(0, 15).map((c) => [charHref(c), charName(c), c.mentions, sname(c.series)]), "mentions")}
    ${board("Most quoted", d.charList.filter((c) => c.quotes?.length).sort((a, b) => b.quotes.length - a.quotes.length).slice(0, 15).map((c) => [charHref(c), charName(c), c.quotes.length, sname(c.series)]), "quotes")}
    ${board("Most dialogue", d.works.filter((w) => w.trivia?.dialogue).sort((a, b) => b.trivia.dialogue - a.trivia.dialogue).slice(0, 15).map((w) => [workHref(w.id), w.title, w.trivia.dialogue, sname(w.series)]), "quotes")}
    ${board("Series by length", d.series.map((x) => ["#lore/s/" + x.id, x.title, x.words, fmt(x.works) + " works"]), "words")}
    </div>`;
  shell(view, [["Statistics", "lore/stats"]], body);
}
function resolveRef(d, key) {
  const [sid, sl] = key.split(":");
  const c = d.chars.get(key), k = d.concepts.find((x) => x.id === key);
  if (c) return { href: charHref(c), label: charName(c), sub: seriesOf(d, sid)?.title || "" };
  if (k) return { href: `#lore/p/${sid}/${sl}`, label: (k.kind === "place" ? "⌂ " : "✦ ") + k.title, sub: seriesOf(d, sid)?.title || "" };
  return null;
}
function crossChips(d, key) {
  const groups = (CROSS_LINKS || []).filter((g) => g.refs.includes(key));
  if (!groups.length) return "";
  const links = groups.flatMap((g) => g.refs.filter((r) => r !== key)).map((r) => resolveRef(d, r)).filter(Boolean);
  if (!links.length) return "";
  return `<h2 class="lw-h2">Across series</h2>${chips(links.map((x) => `<a class="lw-chip" href="${x.href}">${esc(x.label)} <small>${esc(x.sub)}</small></a>`))}`;
}
function crossoversPage(view, d) {
  const cards = (CROSS_LINKS || []).map((g) => {
    const items = g.refs.map((r) => resolveRef(d, r)).filter(Boolean);
    if (items.length < 2) return "";
    return `<div class="lw-featured"><h3>${esc(g.title)}</h3><p>${esc(g.note)}</p>${chips(items.map((x) => `<a class="lw-chip" href="${x.href}">${esc(x.label)} <small>${esc(x.sub)}</small></a>`))}</div>`;
  }).filter(Boolean).join("");
  const body = `<h1 class="lw-title">Crossovers &amp; echoes</h1><p class="lw-sub">Characters, places, and concepts that echo or cross between Originals series.</p>${cards}`;
  shell(view, [["Crossovers", "lore/crossovers"]], body);
}
