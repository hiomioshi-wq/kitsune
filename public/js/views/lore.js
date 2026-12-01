// The Originals fan wiki: every Kitsune Original, Blackwood episode, Incarnate book and Backrooms script,
// with character pages, episode guides, songs, places, quotes and timelines.
// Hand-written articles live in lore-curated.js; everything measurable comes from originals/lore-data.json.
import { $, $$, esc, icon, toast } from "../util.js";
import { setCrumbs } from "../main.js";
import { isKids } from "../profiles.js";
import { lib, coverSrc, allProgress } from "../store.js";
import { openItem } from "./common.js";
import { SERIES_LORE, CHARACTERS, CONCEPTS, TIMELINES, WORK_LORE, CROSS_LINKS } from "../lore-curated.js";

const NOISE = new Set(["MAGIC PICTURE", "MISTMOTH", "MISTMOTHS", "REMEMBERERS", "SEAM", "DOCTOR", "TENANT", "BACKROOMS", "FRONTROOMS", "PARTYGOERS", "COAT CHECK", "PRINCIPAL", "FRESHMAN", "STUDENT", "STUDENT 1", "STUDENT 2", "STUDENT 3", "PROFESSOR", "GHOST", "WOMAN", "MAN", "GIRL", "BOY", "CHILD", "WAITER", "WAITRESS", "SALES ASSOCIATE", "YOUNG MAN", "FRIEND", "A STUDENT", "ANOTHER ALUMNUS", "CRUNCH", "POP", "DENNY", "BIRD", "VOICE", "RADIO", "PHONE", "TV", "NURSE", "COP", "GUARD", "TWENTY", "HORSEMAN", "SOUND", "COURIER", "TITLE", "SCREEN"]);
const NEWEST = ["every-door-at-once-ep04", "mn-ep16", "lv-hp-ep01", "every-door-at-once-ep01", "the-rain-appeal-ep01", "the-vow-auditor-ep03", "call-sheet-zero-ep03", "the-vow-auditor-ep01", "call-sheet-zero-ep01", "dead-letter-lease-ep01", "last-save-lunch-ep01", "undertone-ep03", "undertone-ep02", "undertone-ep01", "mn-ep09", "mn-ep08", "mn-ep07", "cal-dry-land", "cal-the-passenger-list", "cal-one-way-fare", "cal-the-print-room", "cal-terms-of-service", "cal-open-tab", "bw-ep44", "bw-ep43", "bw-ep42", "bw-ep41", "bw-ep40", "bw-ep39", "bw-ep38", "inc-soundings", "inc-second-hinge", "inc-errata", "inc-empty-bowl", "br-ep2", "inc-b2", "bw-noncanon-want", "bw-ep22", "bw-ep21", "bw-sasha", "bw-lux-velvette", "bw-ep20", "bw-kevin-slides-4", "bw-kevin-slides-3", "bw-kevin-slides-2", "bw-kevin-slides-1", "bw-ep19"];
const SERIES_ORDER = ["kitsune", "every-door-at-once", "the-rain-appeal", "the-vow-auditor", "call-sheet-zero", "dead-letter-lease", "last-save-lunch", "undertone", "lux-velvette", "blackwood", "madison-nomad", "incarnate", "calypso", "backrooms", "cinderbell", "bureau", "dreadco", "midnight-switchboard", "borrowed-hours", "low-water-cinema", "hollow-pine-post", "lake-library", "the-night-bridge"];
let DATA = null;
const slug = (s) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 60);
const pretty = (s) => s.toLowerCase().replace(/(^|[\s\-(])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\bMeg\b/, "M.E.G.");
const fmt = (n) => Number(n || 0).toLocaleString();

async function load() {
  if (DATA) return DATA;
  const r = await fetch("/originals/lore-data.json"); const d = await r.json();
  const kids = isKids();
  d.series = d.series.filter((s) => !(kids && s.mature)).sort((a, b) => {
    const ia = SERIES_ORDER.indexOf(a.id), ib = SERIES_ORDER.indexOf(b.id);
    return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || a.title.localeCompare(b.title);
  });
  const ok = new Set(d.series.map((s) => s.id));
  d.works = d.works.filter((w) => ok.has(w.series));
  d.musicCues = (d.musicCues || []).filter((cue) => ok.has(cue.series));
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
  d.placeList = d.places.filter((p) => ok.has(p.series));
  const tracks = new Map();
  d.musicCues.forEach((cue) => {
    const identity = cue.title === "Instrumental cue" ? cue.description : `${cue.title}|${cue.artist}`;
    const key = identity.toLowerCase().replace(/\s+/g, " ").trim();
    if (!tracks.has(key)) tracks.set(key, { title: cue.title, artist: cue.artist, cues: [] });
    tracks.get(key).cues.push(cue);
  });
  d.musicTracks = [...tracks.values()].map((track, i) => ({ ...track, slug: `${slug(track.title + " " + (track.artist || "score"))}-${i}` }));
  const trackByCue = new Map();
  for (const track of d.musicTracks) for (const cue of track.cues) { cue.trackSlug = track.slug; trackByCue.set(`${cue.work}:${cue.line}`, track.slug); }
  for (const work of d.works) for (const cue of work.musicCues || []) cue.trackSlug = trackByCue.get(`${work.id}:${cue.line}`) || "";
  DATA = d; return d;
}
const seriesOf = (d, id) => d.series.find((s) => s.id === id);
const seriesLogo = (id) => ({ "the-rain-appeal": "rain-appeal", "the-vow-auditor": "vow-auditor", "the-night-bridge": "night-bridge", blackwood: "blackwood-university" }[id] || id);
const seriesLogoTag = (id, title, cls = "") => `<img class="lw-series-logo ${cls}" src="/originals/series-logos/${seriesLogo(id)}.png" alt="${esc(title)} logo" loading="lazy" onerror="this.hidden=true">`;
const charHref = (c) => `#lore/c/${c.series}/${c.slug}`;
const charName = (c) => c.cur?.title || pretty(c.name);
const workHref = (id) => `#lore/w/${encodeURIComponent(id)}`;
const trackHref = (slug0) => `#lore/track/${slug0}`;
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
  const [kind, a, b] = params.map((x) => { try { return decodeURIComponent(x || ""); } catch { return x || ""; } });
  if (kind === "s") return seriesPage(view, d, a);
  if (kind === "c") return charPage(view, d, a, b);
  if (kind === "w") return workPage(view, d, a);
  if (kind === "p") return conceptPage(view, d, a, b);
  if (kind === "song") return songPage(view, d, a);
  if (kind === "track") return trackPage(view, d, a);
  if (kind === "cat") return categoryPage(view, d, a, b);
  if (kind === "reading") return readingPage(view, d);
  if (kind === "search") return searchPage(view, d, a);
  if (kind === "stats") return statsPage(view, d);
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
      <div class="lw-tools"><a class="btn" href="#lore/random">${icon("star")}Random character</a><a class="btn" href="#lore/random-work">${icon("book")}Random episode/book</a><a class="btn" href="#lore/cat/all/songs">${icon("headphones")}All music</a><a class="btn" href="#lore/crossovers">${icon("link")}Crossovers</a><a class="btn" href="#lore/stats">${icon("chart")}Statistics</a><a class="btn" href="#books/free">${icon("book")}Read the Originals</a></div></header>
    <h2 class="lw-h2">Series</h2><div class="lw-portals">${d.series.map((s) => { const w = d.works.find((x) => x.series === s.id); return `<a class="lw-portal" href="#lore/s/${s.id}"><img src="${esc(w?.cover || "")}" alt="" loading="lazy"><span><strong>${esc(s.title)}</strong><small>${esc(SERIES_LORE[s.id]?.tagline || s.blurb || "")}</small>${seriesLogoTag(s.id, s.title)}<em>${fmt(s.works)} works · ${fmt(s.words)} words${s.mature ? " · mature" : ""}</em></span></a>`; }).join("")}</div>
    ${featured ? `<h2 class="lw-h2">Featured article</h2><div class="lw-featured"><a href="${charHref(featured)}"><strong>${esc(charName(featured))}</strong></a> · <span class="muted">${esc(seriesOf(d, featured.series)?.title || "")}</span>${md(d, (featured.cur.sections[0]?.b || "").split("\n\n")[0])}<a class="btn btn-sm" href="${charHref(featured)}">Read more</a></div>` : ""}
    <h2 class="lw-h2">Newest works</h2><div class="lw-grid">${NEWEST.map((id) => d.work[id]).filter(Boolean).map((w) => `<a class="lw-card" href="${workHref(w.id)}"><img src="${esc(w.cover || "")}" alt="" loading="lazy"><strong>${esc(w.title)}</strong><small>${esc(seriesOf(d, w.series)?.title || "")}</small></a>`).join("")}</div>
    <h2 class="lw-h2">Most-heard voices</h2>${chips(d.charList.filter((c) => c.lines).sort((a, b) => b.lines - a.lines).slice(0, 24).map((c) => charChip(d, c)))}
    <h2 class="lw-h2">Notable places &amp; ideas</h2>${chips(d.concepts.slice(0, 28).map((c) => `<a class="lw-chip" href="#lore/p/${c.series}/${c.slug}">${c.kind === "place" ? "⌂" : "✦"} ${esc(c.title)}</a>`))}
    <h2 class="lw-h2">Browse</h2><div class="lw-cats">${d.series.map((s) => `<div><h4>${esc(s.title)}</h4><a href="#lore/cat/${s.id}/characters">Characters</a> · <a href="#lore/cat/${s.id}/works">Episodes &amp; books</a> · <a href="#lore/cat/${s.id}/places">Places &amp; ideas</a>${d.songList.some((x) => x.series === s.id) || (d.musicCues || []).some((x) => x.series === s.id) ? ` · <a href="#lore/cat/${s.id}/songs">Music</a>` : ""}</div>`).join("")}</div>`;
  shell(view, [], body);
  const hero = $(".lw-hero", view);
  $(".lw-tools", view)?.insertAdjacentHTML("afterbegin", '<a class="btn" href="#lore/reading">' + icon("book") + 'Reading dashboard</a>');
  if (hero && shelfHtml) hero.insertAdjacentHTML("afterend", shelfHtml);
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
  $("#lw-reading-filter", view)?.addEventListener("input", (e) => { const q = e.target.value.toLowerCase(); $$("#lw-reading-list [data-group]", view).forEach((x) => { x.hidden = q && !x.dataset.group.includes(q); }); });
  wireReaderButtons(view);
}

// ---------- series portal ----------
function seriesPage(view, d, sid) {
  const s = seriesOf(d, sid); if (!s) return homePage(view, d);
  const L = SERIES_LORE[sid] || { sections: [] }, works = d.works.filter((w) => w.series === sid).sort((a, b) => a.order - b.order);
  const editions = librarySeriesItems(s);
  const cast = d.charList.filter((c) => c.series === sid), songs = d.songList.filter((x) => x.series === sid), places = d.placeList.filter((p) => p.series === sid), concepts = d.concepts.filter((c) => c.series === sid);
  const tl = TIMELINES[sid];
  const musicTracks = (d.musicTracks || []).filter((track) => track.cues.some((cue) => cue.series === sid));
  const toc = ["Overview", ...L.sections.slice(1).map((x) => x.h), "Episode guide", "Characters", songs.length || musicTracks.length ? "Music" : null, "Places and ideas", tl ? "Timeline" : null].filter(Boolean);
  const body = `<header class="lw-series-head"><div><h1 class="lw-title">${esc(s.title)}</h1><p class="lw-sub">${esc(L.tagline || s.blurb || "")}</p></div>${seriesLogoTag(sid, s.title)}</header>
    ${s.mature ? `<p class="lw-warn">Mature series. ${esc(s.rights || "")}</p>` : `<p class="lw-note">${esc(s.rights || "")}</p>`}
    <nav class="lw-toc"><strong>Contents</strong><ol>${toc.map((t) => `<li><a href="#" data-jump="${slug(t)}">${esc(t)}</a></li>`).join("")}</ol></nav>
    ${L.sections.map((x) => `<h2 class="lw-h2" id="lw-${slug(x.h)}">${esc(x.h)}</h2>${md(d, x.b)}`).join("") || `<h2 class="lw-h2" id="lw-overview">Overview</h2><p>${esc(s.blurb || "")}</p>`}
    ${s.note ? `<p class="lw-note">${esc(s.note)}</p>` : ""}
    <h2 class="lw-h2" id="lw-episode-guide">Episode guide</h2><p class="muted">★ has a wiki guide.</p><table class="lw-table"><thead><tr><th>#</th><th>Title</th><th>Summary</th><th>Length</th></tr></thead><tbody>${works.map((w, i) => `<tr><td>${esc(w.label || String(i + 1))}</td><td><a href="${workHref(w.id)}">${WORK_LORE?.[w.id] ? "★ " : ""}${esc(w.title)}</a></td><td>${esc((w.blurb || "").slice(0, 220))}${(w.blurb || "").length > 220 ? "…" : ""}</td><td>${fmt(w.words)} words</td></tr>`).join("")}</tbody></table>
    <h2 class="lw-h2" id="lw-characters">Characters</h2><p class="muted">★ has a full article. ${fmt(cast.length)} characters in all: <a href="#lore/cat/${sid}/characters">browse and filter the complete character index</a>.</p>${chips(cast.slice(0, 48).map((c) => charChip(d, c)))}
    ${songs.length || musicTracks.length ? `<h2 class="lw-h2" id="lw-music">Music</h2>${songs.length ? `<h3 class="h3">Original songs · ${fmt(songs.length)}</h3>${chips(songs.map((x) => `<a class="lw-chip" href="#lore/song/${x.slug}">♪ ${esc(x.title)}</a>`))}` : ""}${musicTracks.length ? `<h3 class="h3">Soundtrack tracks · ${fmt(musicTracks.length)}</h3><ul>${musicTracks.map((track) => { const uses = track.cues.filter((cue) => cue.series === sid); return `<li><a href="${trackHref(track.slug)}"><strong>♫ ${esc(track.title)}</strong></a>${track.artist ? ` · ${esc(track.artist)}` : ""} <span class="muted">· ${fmt(uses.length)} ${uses.length === 1 ? "cue" : "cues"} across ${fmt(new Set(uses.map((cue) => cue.work)).size)} works</span></li>`; }).join("")}</ul>` : ""}` : ""}
    <h2 class="lw-h2" id="lw-places-and-ideas">Places and ideas</h2><p class="muted">${fmt(concepts.length + places.length)} indexed places and ideas: <a href="#lore/cat/${sid}/places">browse the complete location index</a>.</p>${chips([...concepts.map((c) => `<a class="lw-chip" href="#lore/p/${sid}/${c.slug}">${c.kind === "place" ? "⌂" : "✦"} ${esc(c.title)}</a>`), ...places.slice(0, 30).map((p) => `<a class="lw-chip plain" href="#lore/p/${sid}/${placeSlug(d, sid, p.name)}" title="${fmt(p.scenes || p.mentions)} ${p.scenes ? "scenes" : "mentions"}">⌂ ${esc(p.name)}</a>`)])}
    ${tl ? `<h2 class="lw-h2" id="lw-timeline">Timeline</h2><ol class="lw-timeline">${tl.map(([when, id, text]) => `<li><span>${esc(when)}</span><div><a href="${workHref(id)}">${esc(d.work[id]?.title || id)}</a><p>${esc(text)}</p></div></li>`).join("")}</ol>` : ""}`;
  const side = infobox(s.title, works[0]?.cover, [["Works", fmt(works.length)], ["Words", fmt(s.words)], ["Characters", fmt(cast.length)], ["Original songs", songs.length ? fmt(songs.length) : ""], ["Soundtrack tracks", musicTracks.length ? fmt(musicTracks.length) : ""], ["Rights", esc(s.rights || "")], ["Read", `<a href="#books/free/${sid === "kitsune" ? "" : sid}">Open in Originals &amp; free</a>`]]);
  shell(view, [[s.title, "lore/s/" + sid]], body, side);
  if (editions.length) {
    const block = '<section class="lw-library"><h2 class="lw-h2">Reader editions</h2><p class="muted">These chapters are currently available in your Kitsune library.</p><div class="lw-grid">' + editions.map((item) => '<div class="lw-card"><img src="' + esc(coverSrc(item) || "") + '" alt="" loading="lazy"><strong>' + esc(item.title) + '</strong><small>' + esc(item.description || item.blurb || "") + '</small><button class="btn btn-sm lw-read" type="button" data-open-original="' + esc(item.id) + '">Read</button></div>').join("") + '</div></section>';
    $(".lw-main", view)?.insertAdjacentHTML("afterbegin", block);
  }
  wireReaderButtons(view);
  wireToc(view);
}

// ---------- character ----------
function charPage(view, d, sid, sl) {
  const c = d.chars.get(sid + ":" + sl); if (!c) return searchPage(view, d, sl.replace(/-/g, " "));
  const s = seriesOf(d, sid), cur = c.cur, name = charName(c);
  const apps = (c.works || []).map((x) => ({ ...x, w: d.work[x.id] })).filter((x) => x.w).sort((a, b) => a.w.order - b.w.order);
  const first = apps[0]?.w || (cur?.firstIn && d.work[cur.firstIn]);
  const related = (c.related || []).map((r) => d.chars.get(sid + ":" + r)).filter(Boolean).slice(0, 10);
  const lead = cur ? "" : `<p><strong>${esc(name)}</strong> is a character in <a href="#lore/s/${sid}">${esc(s.title)}</a>${c.lines ? `, with ${fmt(c.lines)} spoken line${c.lines === 1 ? "" : "s"}` : c.mentions ? `, named ${fmt(c.mentions)} times` : ""} across ${fmt(apps.length)} work${apps.length === 1 ? "" : "s"}${first ? `, first appearing in <a href="${workHref(first.id)}">${esc(first.title)}</a>` : ""}.</p>`;
  const sections = cur ? cur.sections : [];
  const toc = [...sections.map((x) => x.h), apps.length ? "In the texts" : null, apps.length ? "Appearances" : null, c.songs?.length ? "Songs" : null, c.quotes?.length ? "Quotes" : null, c.phrases?.length ? "Catchphrases" : null, c.signature?.length ? "Signature words" : null, c.coScenes?.length ? "Scene partners" : null, related.length ? "Often appears with" : null].filter(Boolean);
  const body = `<h1 class="lw-title">${esc(name)}</h1>${cur?.aka?.length ? `<p class="lw-sub">Also known as ${cur.aka.map(esc).join(" · ")}</p>` : ""}
    ${cur ? `<p class="lw-warn">This article contains spoilers for ${esc(s.title)}.</p>` : ""}
    ${toc.length > 2 ? `<nav class="lw-toc"><strong>Contents</strong><ol>${toc.map((t) => `<li><a href="#" data-jump="${slug(t)}">${esc(t)}</a></li>`).join("")}</ol></nav>` : ""}
    ${lead}${sections.map((x) => `<h2 class="lw-h2" id="lw-${slug(x.h)}">${esc(x.h)}</h2>${md(d, x.b)}`).join("")}
    ${charProfile(d, c, apps)}
    ${apps.length ? `<h2 class="lw-h2" id="lw-appearances">Appearances</h2><table class="lw-table"><thead><tr><th>Work</th><th></th><th>${c.lines ? "Lines" : "Mentions"}</th></tr></thead><tbody>${apps.map((x) => `<tr><td><a href="${workHref(x.id)}">${esc(x.w.title)}</a></td><td class="muted">${esc(x.w.label || "")}</td><td><span class="lw-bar"><i style="width:${Math.min(100, ((x.lines || x.mentions) / Math.max(...apps.map((y) => y.lines || y.mentions))) * 100)}%"></i></span>${fmt(x.lines || x.mentions)}</td></tr>`).join("")}</tbody></table>` : ""}
    ${c.songs?.length ? `<h2 class="lw-h2" id="lw-songs">Songs</h2><ul>${c.songs.map((x) => { const sg = d.songList.find((y) => y.title === x.title && y.work === x.work); return `<li>${sg ? `<a href="#lore/song/${sg.slug}">♪ ${esc(x.title)}</a>` : esc(x.title)} · <a href="${workHref(x.work)}" class="muted">${esc(d.work[x.work]?.title || "")}</a></li>`; }).join("")}</ul>` : ""}
    ${c.quotes?.length ? `<h2 class="lw-h2" id="lw-quotes">Quotes</h2>${c.quotes.slice(0, 12).map((q) => `<blockquote class="lw-quote">${esc(q.t)}<cite>${esc(d.work[q.w]?.title || "")}</cite></blockquote>`).join("")}` : ""}
    ${c.phrases?.length ? `<h2 class="lw-h2" id="lw-catchphrases">Catchphrases</h2><p class="muted">Phrases ${esc(name)} says most often, counted across every line.</p>${chips(c.phrases.map(([p, k]) => `<span class="lw-chip plain">“${esc(p)}” <small>×${k}</small></span>`))}` : ""}
    ${c.signature?.length ? `<h2 class="lw-h2" id="lw-signature-words">Signature words</h2><p class="muted">Words ${esc(name)} uses far more than anyone else in the series.</p>${chips(c.signature.map(([x, k]) => `<span class="lw-chip plain">${esc(x)} <small>×${k}</small></span>`))}` : ""}
    ${scenePartners(d, c)}
    ${related.length ? `<h2 class="lw-h2" id="lw-often-appears-with">Often appears with</h2>${chips(related.map((r) => charChip(d, r)))}` : ""}
    ${crossChips(d, sid + ":" + sl)}`;
  const side = infobox(name, first?.cover, [["Series", `<a href="#lore/s/${sid}">${esc(s.title)}</a>`], ["Species", esc(cur?.species || "")], ["Role", esc(cur?.role || "")], ["Affiliation", esc(cur?.affiliation || "")], ["Home", esc(cur?.home || "")], ["First appearance", first ? `<a href="${workHref(first.id)}">${esc(first.title)}</a>` : ""], ["Appearances", fmt(apps.length)], ["Spoken lines", c.lines ? fmt(c.lines) : ""], ["Songs", c.songs?.length ? fmt(c.songs.length) : ""], ["Swears", c.swears ? fmt(c.swears) : ""], ["Most scenes with", c.coScenes?.[0] && d.chars.get(sid + ":" + c.coScenes[0][0]) ? `<a href="${charHref(d.chars.get(sid + ":" + c.coScenes[0][0]))}">${esc(charName(d.chars.get(sid + ":" + c.coScenes[0][0])))}</a> (${c.coScenes[0][1]})` : ""]]);
  shell(view, [[s.title, "lore/s/" + sid], [name, location.hash.slice(1)]], body, side);
  wireToc(view);
}

// ---------- work (episode, book, story) ----------
function workPage(view, d, id) {
  const w = d.work[id]; if (!w) return homePage(view, d);
  const s = seriesOf(d, w.series), siblings = d.works.filter((x) => x.series === w.series).sort((a, b) => a.order - b.order), i = siblings.indexOf(w);
  const edition = libraryMatch(w);
  const wl = WORK_LORE?.[id];
  const cast = (w.cast || []).map((x) => ({ ...x, c: d.chars.get(w.series + ":" + slug(x.name)) })).filter((x) => x.c && !NOISE.has(x.name));
  const body = `<h1 class="lw-title">${esc(w.title)}</h1><p class="lw-sub">${esc(w.label)}${w.label ? " · " : ""}<a href="#lore/s/${w.series}">${esc(s.title)}</a></p>
    <h2 class="lw-h2">Synopsis</h2><p>${esc(w.blurb || "No synopsis yet.")}</p>
    ${(wl?.sections || []).map((x) => `<h2 class="lw-h2">${esc(x.h)}</h2>${md(d, x.b)}`).join("")}
    ${w.trivia?.opening ? `<h2 class="lw-h2">Opening</h2><blockquote class="lw-quote">${esc(w.trivia.opening)}</blockquote>` : ""}
    ${sceneGuide(d, w)}
    ${triviaBox(d, w)}
    ${cast.length ? `<h2 class="lw-h2">${w.cast[0]?.mentions ? "Characters" : "Cast"}</h2><p class="muted">${fmt(cast.length)} indexed names${cast.length > 40 ? ` · <a href="#lore/cat/${w.series}/characters">browse the full character index</a>` : ""}</p><table class="lw-table"><thead><tr><th>Character</th><th>${w.cast[0]?.mentions ? "Mentions" : "Lines"}</th></tr></thead><tbody>${cast.slice(0, 40).map((x) => `<tr><td><a href="${charHref(x.c)}">${x.c.cur ? "★ " : ""}${esc(charName(x.c))}</a></td><td><span class="lw-bar"><i style="width:${Math.min(100, (x.lines / (cast[0].lines || 1)) * 100)}%"></i></span>${fmt(x.lines)}</td></tr>`).join("")}</tbody></table>` : ""}
    ${w.songs?.length ? `<h2 class="lw-h2">Original songs</h2><ol>${w.songs.map((x) => { const sg = d.songList.find((y) => y.title === x.title && y.work === w.id); return `<li><a href="#lore/song/${sg?.slug}">♪ ${esc(x.title)}</a>${x.details ? ` <span class="muted">· ${esc(x.details)}</span>` : ""}${x.singers.length ? ` <span class="muted">· ${x.singers.slice(0, 6).map((n) => { const c = d.chars.get(w.series + ":" + slug(n)); return c ? `<a href="${charHref(c)}">${esc(charName(c))}</a>` : esc(pretty(n)); }).join(", ")}</span>` : ""}</li>`; }).join("")}</ol>` : ""}
    ${w.musicCues?.length ? `<h2 class="lw-h2">Score and soundtrack cues</h2><ol>${w.musicCues.map((x) => `<li><a href="${x.trackSlug ? trackHref(x.trackSlug) : workHref(w.id)}"><strong>♫ ${esc(x.title)}</strong></a>${x.artist ? ` · ${esc(x.artist)}` : ""} <span class="muted">· ${esc(pretty(x.kind))}, source line ${fmt(x.line)}</span>${x.description ? `<br><span class="muted">${esc(x.description)}</span>` : ""}</li>`).join("")}</ol>` : ""}
    ${w.places?.length ? `<h2 class="lw-h2">Locations</h2>${chips(w.places.map((p) => `<a class="lw-chip plain" href="#lore/p/${w.series}/${placeSlug(d, w.series, p.name)}">⌂ ${esc(p.name)} <small>${p.scenes}</small></a>`))}` : ""}
    ${w.chapters?.length ? `<h2 class="lw-h2">Chapters</h2><ol>${w.chapters.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}
    <div class="lw-pager">${i > 0 ? `<a class="btn" href="${workHref(siblings[i - 1].id)}">← ${esc(siblings[i - 1].title)}</a>` : "<span></span>"}${i < siblings.length - 1 ? `<a class="btn" href="${workHref(siblings[i + 1].id)}">${esc(siblings[i + 1].title)} →</a>` : ""}</div>`;
  const sourceNote = w.sourceStatus === "missing" ? "Text source missing" : w.sourceStatus === "empty" ? "Text source is empty" : w.sourceStatus === "no-text-file" && w.kind !== "manga" ? "No text source" : "";
  const parserName = w.processing?.parser === "script" ? "Screenplay extraction" : w.processing?.parser === "prose" ? "Prose extraction" : "";
  const side = infobox(w.title, w.cover, [["Series", `<a href="#lore/s/${w.series}">${esc(s.title)}</a>`], ["Format", esc(w.kind === "script" ? "Screenplay" : w.kind === "manga" ? "Illustrated manga" : "Prose")], ["Placement", esc(w.label || "")], ["Length", w.words != null ? `${fmt(w.words)} words` : ""], ["Source", sourceNote], ["Reading time", w.minutes ? `About ${w.minutes} min` : ""], ["Processed", w.processing ? `${fmt(w.processing.lines)} source lines · ${fmt(w.processing.searchChunks)} search chunks` : ""], ["Extraction", parserName ? `${parserName} (${esc(w.processing.parserBasis)})` : ""], ["Scenes", w.scenes ? fmt(w.scenes) : ""], ["Songs", w.songs?.length ? fmt(w.songs.length) : ""], ["Speaking parts", w.cast?.length && !w.cast[0].mentions ? fmt(w.cast.filter((x) => !x.group).length) : ""], ["Read", `<a href="#books/free/${w.series === "kitsune" ? "" : w.series}">Open in Originals &amp; free</a>`]]);
  shell(view, [[s.title, "lore/s/" + w.series], [w.title, location.hash.slice(1)]], body, side);
  if (edition) {
    $(".lw-main", view)?.querySelector(".lw-sub")?.insertAdjacentHTML("afterend", '<div class="lw-tools">' + readerButton(edition) + '</div>');
  }
  wireReaderButtons(view);
}

// ---------- place / idea ----------
function conceptPage(view, d, sid, sl) {
  const c = d.concepts.find((x) => x.series === sid && x.slug === sl);
  const measured = d.placeList.find((p) => p.series === sid && (p.slug || slug(p.name)) === sl);
  if (!c && !measured) return seriesPage(view, d, sid);
  const s = seriesOf(d, sid), title = c?.title || measured.name, kind = c?.kind || "place";
  const intro = c ? md(d, c.body) : `<p><strong>${esc(title)}</strong> is a location in <a href="#lore/s/${sid}">${esc(s.title)}</a>${measured.scenes ? `, appearing across ${fmt(measured.scenes)} scene${measured.scenes === 1 ? "" : "s"}` : measured.mentions ? `, mentioned ${fmt(measured.mentions)} times` : ""} in ${fmt(measured.works.length)} work${measured.works.length === 1 ? "" : "s"}.</p>`;
  const body = `<h1 class="lw-title">${esc(title)}</h1><p class="lw-sub">${kind === "place" ? "Place" : "Concept"} · <a href="#lore/s/${sid}">${esc(s.title)}</a></p>${intro}
    ${measured ? `<h2 class="lw-h2">Appears in</h2><ul>${measured.works.map((id) => `<li><a href="${workHref(id)}">${esc(d.work[id]?.title || id)}</a></li>`).join("")}</ul>` : ""}
    ${crossChips(d, sid + ":" + sl)}
    <h2 class="lw-h2">More from ${esc(s.title)}</h2>${chips(d.concepts.filter((x) => x.series === sid && x !== c).map((x) => `<a class="lw-chip" href="#lore/p/${sid}/${x.slug}">${x.kind === "place" ? "⌂" : "✦"} ${esc(x.title)}</a>`))}`;
  shell(view, [[s.title, "lore/s/" + sid], [title, location.hash.slice(1)]], body, infobox(title, null, [["Series", `<a href="#lore/s/${sid}">${esc(s.title)}</a>`], ["Type", kind === "place" ? "Place" : "Concept"], ["Scenes set here", measured?.scenes ? fmt(measured.scenes) : ""], ["Mentions", measured?.mentions ? fmt(measured.mentions) : ""]]));
}

// ---------- song ----------
function songPage(view, d, sl) {
  const sg = d.songList.find((x) => x.slug === sl); if (!sg) return categoryPage(view, d, "all", "songs");
  const w = d.work[sg.work], s = seriesOf(d, sg.series);
  const singers = sg.singers.map((n) => d.chars.get(sg.series + ":" + slug(n))).filter(Boolean);
  const siblings = d.songList.filter((x) => x.work === sg.work && x !== sg);
  const seriesSongs = d.songList.filter((x) => x.series === sg.series), si = seriesSongs.indexOf(sg);
  const body = `<h1 class="lw-title">♪ ${esc(sg.title)}</h1><p class="lw-sub">An original song from <a href="${workHref(sg.work)}">${esc(w?.title || "")}</a> · <a href="#lore/s/${sg.series}">${esc(s.title)}</a></p>
    ${sg.scene || sg.act ? `<p class="muted">${sg.act ? `${esc(pretty(sg.act))} · ` : ""}${sg.scene ? `Set in <strong>${esc(pretty(sg.scene))}</strong>` : ""}</p>` : ""}
    ${sg.details ? `<p class="lw-note">${esc(sg.details)}</p>` : ""}${sg.lines ? `<p class="muted">${fmt(sg.lines)} detected lyric / vocal lines.</p>` : ""}
    ${sg.excerpt?.length ? `<h2 class="lw-h2">Opening lines</h2><blockquote class="lw-quote">${sg.excerpt.map(esc).join("<br>")}</blockquote>` : ""}
    <h2 class="lw-h2">Performed by</h2>${singers.length ? chips(singers.map((c) => charChip(d, c))) : `<p class="muted">The ensemble.</p>`}
    ${siblings.length ? `<h2 class="lw-h2">Other songs in this episode</h2>${chips(siblings.map((x) => `<a class="lw-chip" href="#lore/song/${x.slug}">♪ ${esc(x.title)}</a>`))}` : ""}
    <p class="lw-note">Full lyrics are in the script itself. Open the episode to read them in context.</p>
    <div class="lw-pager">${si > 0 ? `<a class="btn" href="#lore/song/${seriesSongs[si - 1].slug}">← ♪ ${esc(seriesSongs[si - 1].title)}</a>` : "<span></span>"}${si < seriesSongs.length - 1 ? `<a class="btn" href="#lore/song/${seriesSongs[si + 1].slug}">♪ ${esc(seriesSongs[si + 1].title)} →</a>` : ""}</div>`;
  shell(view, [[s.title, "lore/s/" + sg.series], ["♪ " + sg.title, location.hash.slice(1)]], body, infobox(sg.title, w?.cover, [["Episode", `<a href="${workHref(sg.work)}">${esc(w?.title || "")}</a>`], ["Placement", sg.act ? esc(pretty(sg.act)) : ""], ["Singers", fmt(singers.length) || "Ensemble"]]));
}

function trackPage(view, d, sl) {
  const track = (d.musicTracks || []).find((x) => x.slug === sl);
  if (!track) return categoryPage(view, d, "all", "songs");
  const workIds = [...new Set(track.cues.map((cue) => cue.work))];
  const seriesIds = [...new Set(track.cues.map((cue) => cue.series))];
  const body = `<h1 class="lw-title">♫ ${esc(track.title)}</h1><p class="lw-sub">Soundtrack track${track.artist ? ` · ${esc(track.artist)}` : ""} · used ${fmt(track.cues.length)} times in ${fmt(workIds.length)} works</p>
    <h2 class="lw-h2">Cue appearances</h2><p class="muted">Each cue stays attached to the episode text where it appears. Reprises and altered arrangements are listed as separate appearances here.</p>
    <ol>${track.cues.map((cue) => `<li><a href="${workHref(cue.work)}"><strong>${esc(d.work[cue.work]?.title || cue.work)}</strong></a> · ${esc(seriesOf(d, cue.series)?.title || cue.series)} <span class="muted">· ${esc(pretty(cue.kind))}, source line ${fmt(cue.line)}</span>${cue.description ? `<br><span class="muted">${esc(cue.description)}</span>` : ""}</li>`).join("")}</ol>
    ${seriesIds.length ? `<h2 class="lw-h2">Series</h2>${chips(seriesIds.map((id) => `<a class="lw-chip" href="#lore/s/${id}">${esc(seriesOf(d, id)?.title || id)}</a>`))}` : ""}
    <p class="lw-note">This page indexes soundtrack references and score directions found in the scripts. Playback availability depends on the linked recording source.</p>`;
  shell(view, [["Music", "lore/cat/all/songs"], [track.title, location.hash.slice(1)]], body, infobox(track.title, null, [["Artist", esc(track.artist)], ["Cue appearances", fmt(track.cues.length)], ["Works", fmt(workIds.length)]]));
}

// ---------- categories and search ----------
function categoryPage(view, d, sid, what) {
  const inS = (x) => sid === "all" || x.series === sid, s = seriesOf(d, sid), title = { characters: "Characters", works: "Episodes and books", places: "Places and ideas", songs: "Music" }[what] || "Articles";
  const tabs = chips([`<a class="lw-chip${sid === "all" ? " active" : ""}" href="#lore/cat/all/${what}">${sid === "all" ? "<strong>All series</strong>" : "All series"}</a>`, ...d.series.map((x) => `<a class="lw-chip" href="#lore/cat/${x.id}/${what}">${sid === x.id ? `<strong>${esc(x.title)}</strong>` : esc(x.title)}</a>`)]);
  let body = `<h1 class="lw-title">${esc(title)}${s ? ` · ${esc(s.title)}` : ""}</h1>${tabs}`;
  if (what === "characters") body += `<input class="field" id="lw-filter" placeholder="Filter characters…"><div class="lw-grid" id="lw-list">${d.charList.filter(inS).map((c) => `<a class="lw-card" href="${charHref(c)}" data-n="${esc(charName(c).toLowerCase())}"><strong>${c.cur ? "★ " : ""}${esc(charName(c))}</strong><small>${esc(c.cur?.role || (c.lines ? fmt(c.lines) + " lines" : fmt(c.mentions) + " mentions"))} · ${fmt((c.works || []).length)} works</small></a>`).join("")}</div>`;
  if (what === "works") body += `<input class="field" id="lw-filter" placeholder="Filter episodes & books…"><div class="lw-grid" id="lw-list">${d.works.filter(inS).sort((a, b) => a.order - b.order).map((w) => `<a class="lw-card" href="${workHref(w.id)}" data-n="${esc((w.title + " " + w.label + " " + w.blurb).toLowerCase())}"><img src="${esc(w.cover || "")}" alt="" loading="lazy"><strong>${WORK_LORE?.[w.id] ? "★ " : ""}${esc(w.title)}</strong><small>${esc(w.label)} · ${fmt(w.words)} words</small></a>`).join("")}</div>`;
  if (what === "places") body += `<input class="field" id="lw-filter" placeholder="Filter places & ideas…"><div id="lw-list">${chips(d.concepts.filter(inS).map((c) => `<a class="lw-chip" href="#lore/p/${c.series}/${c.slug}" data-n="${esc((c.title + " " + c.body).toLowerCase())}">${c.kind === "place" ? "⌂" : "✦"} ${esc(c.title)}</a>`))}<h2 class="lw-h2">Every location</h2><table class="lw-table"><thead><tr><th>Place</th><th>Scenes</th><th>Works</th></tr></thead><tbody>${d.placeList.filter(inS).map((p) => `<tr data-n="${esc(p.name.toLowerCase())}"><td><a href="#lore/p/${p.series}/${p.slug || slug(p.name)}">${esc(p.name)}</a></td><td>${fmt(p.scenes || p.mentions)}</td><td>${p.works.slice(0, 6).map((id) => `<a href="${workHref(id)}">${esc(d.work[id]?.title || "")}</a>`).join(", ")}</td></tr>`).join("")}</tbody></table></div>`;
  if (what === "songs") {
    const cues = (d.musicCues || []).filter(inS);
    body += `<input class="field" id="lw-filter" placeholder="Filter songs, score cues, artists, or episodes…"><table class="lw-table" id="lw-list"><thead><tr><th>Music</th><th>Episode</th><th>Performance / credit</th></tr></thead><tbody>${d.songList.filter(inS).map((x) => `<tr data-n="${esc((x.title + " " + x.singers.join(" ") + " " + (d.work[x.work]?.title || "") + " " + (x.details || "")).toLowerCase())}"><td><a href="#lore/song/${x.slug}">♪ ${esc(x.title)}</a></td><td><a href="${workHref(x.work)}">${esc(d.work[x.work]?.title || "")}</a></td><td>${esc(x.singers.slice(0, 4).map(pretty).join(", ") || "Ensemble")}${x.lines ? ` · ${fmt(x.lines)} vocal lines` : ""}</td></tr>`).join("")}${cues.map((x) => `<tr data-n="${esc((x.title + " " + x.artist + " " + x.description + " " + (d.work[x.work]?.title || "")).toLowerCase())}"><td><a href="${trackHref(x.trackSlug)}">♫ ${esc(x.title)}</a><small class="muted"> · ${esc(pretty(x.kind))}</small></td><td><a href="${workHref(x.work)}">${esc(d.work[x.work]?.title || "")}</a></td><td>${esc(x.artist || "Instrumental / score direction")}${x.line ? ` · line ${fmt(x.line)}` : ""}</td></tr>`).join("")}</tbody></table><p class="muted">${fmt(d.songList.filter(inS).length)} original songs · ${fmt((d.musicTracks || []).filter((track) => track.cues.some(inS)).length)} unique soundtrack tracks · ${fmt(cues.length)} cue appearances.</p>`;
  }
  shell(view, [...(s ? [[s.title, "lore/s/" + sid]] : []), [title, location.hash.slice(1)]], body);
  $("#lw-filter", view)?.addEventListener("input", (e) => { const q = e.target.value.toLowerCase(); $$("#lw-list [data-n]", view).forEach((x) => (x.hidden = !x.dataset.n.includes(q))); });
}
function searchPage(view, d, q) {
  const t = q.toLowerCase(), hit = (s) => (s || "").toLowerCase().includes(t);
  const res = [
    ...d.charList.filter((c) => hit(charName(c)) || (c.cur?.aka || []).some(hit) || (c.cur?.role && hit(c.cur.role)) || (c.cur?.sections || []).some((s) => hit(s.b))).map((c) => ({ href: charHref(c), title: charName(c), sub: "Character · " + seriesOf(d, c.series)?.title })),
    ...d.works.filter((w) => hit(w.title) || hit(w.blurb) || (w.searchChunks || []).some(hit) || (WORK_LORE?.[w.id]?.sections || []).some((s) => hit(s.b))).map((w) => ({ href: workHref(w.id), title: w.title, sub: (w.label || "Work") + " · " + seriesOf(d, w.series)?.title })),
    ...d.songList.filter((x) => hit(x.title) || x.singers.some(hit)).map((x) => ({ href: "#lore/song/" + x.slug, title: "♪ " + x.title, sub: "Song · " + (d.work[x.work]?.title || "") })),
    ...(d.musicTracks || []).filter((track) => hit(track.title) || hit(track.artist) || track.cues.some((cue) => hit(cue.description) || hit(d.work[cue.work]?.title))).map((track) => ({ href: trackHref(track.slug), title: "♫ " + track.title, sub: `Soundtrack track${track.artist ? " · " + track.artist : ""} · ${track.cues.length} cue uses` })),
    ...d.concepts.filter((c) => hit(c.title) || hit(c.body)).map((c) => ({ href: `#lore/p/${c.series}/${c.slug}`, title: c.title, sub: (c.kind === "place" ? "Place" : "Concept") + " · " + seriesOf(d, c.series)?.title })),
    ...d.placeList.filter((p) => hit(p.name) && !d.concepts.some((c) => c.series === p.series && c.slug === slug(p.name))).map((p) => ({ href: `#lore/p/${p.series}/${p.slug || slug(p.name)}`, title: p.name, sub: "Location · " + seriesOf(d, p.series)?.title })),
  ];
  res.push(...originalItems().filter((item) => hit(item.title) || hit(item.description) || hit(item.series)).map((item) => ({ href: "#lore", title: item.title, sub: "Library edition · " + (item.series || "Kitsune Original") })));
  const body = `<h1 class="lw-title">Search: ${esc(q)}</h1><p class="muted">${fmt(res.length)} result${res.length === 1 ? "" : "s"}.</p><div class="lw-results">${res.slice(0, 200).map((r) => `<a href="${r.href}"><strong>${esc(r.title)}</strong><small>${esc(r.sub)}</small></a>`).join("") || `<p>No articles match. Try a character's first name.</p>`}</div>`;
  shell(view, [["Search", location.hash.slice(1)]], body);
  $("#lw-q", view).value = q;
}
function wireToc(view) { view.addEventListener("click", (e) => { const j = e.target.closest("[data-jump]"); if (!j) return; e.preventDefault(); $("#lw-" + j.dataset.jump, view)?.scrollIntoView({ behavior: "smooth", block: "start" }); }); }

// ---------- v102: scene guides, trivia, scene partners, statistics ----------
function sceneGuide(d, w) {
  const list = w.sceneList || []; if (!list.length) return "";
  const acts = []; for (const x of list) { const a = x.a || "Opening"; if (!acts.length || acts[acts.length - 1].a !== a) acts.push({ a, scenes: [] }); acts[acts.length - 1].scenes.push(x); }
  const who = (names) => names.map((n) => d.chars.get(w.series + ":" + slug(n))).filter(Boolean).map((c) => `<a href="${charHref(c)}">${esc(charName(c))}</a>`).join(", ");
  return `<h2 class="lw-h2">Scene by scene</h2><p class="muted">${fmt(list.length)} scenes across ${fmt(acts.length)} parts. Open a part to see where each scene is set, who speaks, and how it opens.</p>
    ${acts.map((g, i) => `<details class="lw-act" ${i === 0 ? "open" : ""}><summary><strong>${esc(pretty(g.a))}</strong> <span class="muted">· ${g.scenes.length} scene${g.scenes.length === 1 ? "" : "s"}</span></summary><ol class="lw-scenes">${g.scenes.map((x) => `<li><span class="lw-scene-h">${esc(pretty(x.h))}</span>${x.f ? `<p>${esc(x.f)}</p>` : ""}<small>${who(x.who) || "No speaking parts"}${x.s?.length ? ` · ♪ ${x.s.map(esc).join(", ")}` : ""}${x.n ? ` · ${x.n} lines` : ""}</small></li>`).join("")}</ol></details>`).join("")}`;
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
function scenePartners(d, c) {
  const list = (c.coScenes || []).map(([sl, k]) => [d.chars.get(c.series + ":" + sl), k]).filter(([o]) => o).slice(0, 10); if (!list.length) return "";
  const max = list[0][1];
  return `<h2 class="lw-h2" id="lw-scene-partners">Scene partners</h2><p class="muted">Who shares the most scenes with ${esc(charName(c))}.</p><table class="lw-table"><tbody>${list.map(([o, k]) => `<tr><td><a href="${charHref(o)}">${o.cur ? "★ " : ""}${esc(charName(o))}</a></td><td><span class="lw-bar"><i style="width:${(k / max) * 100}%"></i></span>${fmt(k)} scenes</td></tr>`).join("")}</tbody></table>`;
}
function charProfile(d, c, apps) {
  if (!apps.length) return "";
  const name = charName(c), metric = c.lines ? "spoken lines" : "mentions";
  const top = [...apps].sort((a, b) => (b.lines || b.mentions || 0) - (a.lines || a.mentions || 0)).slice(0, 3);
  const partners = (c.coScenes || []).map(([sl, k]) => [d.chars.get(c.series + ":" + sl), k]).filter(([o]) => o).slice(0, 4);
  const topText = top.map((x) => `<a href="${workHref(x.id)}">${esc(x.w.title)}</a> (${fmt(x.lines || x.mentions)})`).join(", ");
  const partnerText = partners.length ? ` Shares the most scenes with ${partners.map(([o, k]) => `<a href="${charHref(o)}">${esc(charName(o))}</a> (${k})`).join(", ")}.` : "";
  const songText = c.songs?.length ? ` Performs in ${fmt(c.songs.length)} musical number${c.songs.length === 1 ? "" : "s"}, including ${c.songs.slice(0, 3).map((x) => esc(x.title)).join(", ")}.` : "";
  const blurbs = top.filter((x) => x.w.blurb).map((x) => `<li><a href="${workHref(x.id)}"><strong>${esc(x.w.title)}</strong></a>: ${esc(x.w.blurb)}</li>`).join("");
  return `<h2 class="lw-h2" id="lw-in-the-texts">In the texts</h2><p>Across ${fmt(apps.length)} work${apps.length === 1 ? "" : "s"}, ${esc(name)} records ${fmt(c.lines || c.mentions)} ${metric}, peaking in ${topText}.${partnerText}${songText}</p>${blurbs ? `<ul>${blurbs}</ul>` : ""}`;
}
function statsPage(view, d) {
  const board = (title, rows, unit) => `<div class="lw-board"><h3>${esc(title)}</h3><ol>${rows.map(([href, label, v, sub]) => `<li><a href="${href}">${esc(label)}</a>${sub ? ` <small class="muted">${esc(sub)}</small>` : ""}<span>${fmt(v)} ${esc(unit)}</span></li>`).join("")}</ol></div>`;
  const ch = d.charList.filter((c) => c.lines), textWorks = d.works.filter((w) => w.words > 0);
  const totals = {
    words: d.works.reduce((n, w) => n + (w.words || 0), 0),
    lines: d.charList.reduce((n, c) => n + (c.lines || 0), 0),
    mentions: d.charList.reduce((n, c) => n + (c.mentions || 0), 0),
    scenes: d.works.reduce((n, w) => n + (w.scenes || 0), 0),
    chunks: d.works.reduce((n, w) => n + (w.searchChunks?.length || 0), 0),
    chapters: d.works.reduce((n, w) => n + (w.chapters?.length || 0), 0),
    sourceLines: d.works.reduce((n, w) => n + (w.processing?.lines || 0), 0),
  };
  const processedScripts = d.works.filter((w) => w.processing?.parser === "script").length;
  const processedProse = d.works.filter((w) => w.processing?.parser === "prose").length;
  const sname = (sid) => seriesOf(d, sid)?.title || "";
  const cards = [
    ["Works", d.works.length, "#lore/cat/all/works"], ["Words", totals.words, "#lore/cat/all/works"],
    ["Characters", d.charList.length, "#lore/cat/all/characters"], ["Dialogue lines", totals.lines, "#lore/cat/all/characters"],
    ["Places", d.placeList.length, "#lore/cat/all/places"], ["Scenes", totals.scenes, "#lore/cat/all/works"],
    ["Original songs", d.songList.length, "#lore/cat/all/songs"], ["Soundtrack tracks", (d.musicTracks || []).length, "#lore/cat/all/songs"], ["Cue appearances", (d.musicCues || []).length, "#lore/cat/all/songs"], ["Search chunks", totals.chunks, "#lore/cat/all/works"], ["Source lines scanned", totals.sourceLines, "#lore/cat/all/works"],
  ];
  const seriesRows = d.series.map((s) => {
    const works = d.works.filter((w) => w.series === s.id), characters = d.charList.filter((c) => c.series === s.id);
    return `<tr><td><a href="#lore/s/${s.id}">${esc(s.title)}</a></td><td>${fmt(works.length)}</td><td>${fmt(works.reduce((n, w) => n + (w.words || 0), 0))}</td><td>${fmt(characters.length)}</td><td>${fmt(characters.reduce((n, c) => n + (c.lines || 0), 0))}</td><td>${fmt(works.reduce((n, w) => n + (w.scenes || 0), 0))}</td></tr>`;
  }).join("");
  const missingSources = d.works.filter((w) => ["missing", "empty", "unreadable"].includes(w.sourceStatus));
  const body = `<h1 class="lw-title">Statistics</h1><p class="lw-sub">Coverage and rankings measured from the complete text sources.</p>
    <div class="lw-stat-grid">${cards.map(([label, value, href]) => `<a class="lw-stat" href="${href}"><span>${esc(label)}</span><strong>${fmt(value)}</strong></a>`).join("")}</div>
    <section class="lw-stat-coverage"><h2 class="lw-h2">Index coverage</h2><p>${fmt(textWorks.length)} of ${fmt(d.works.length)} works have readable text sources (${d.works.length ? Math.round(textWorks.length / d.works.length * 100) : 0}%). The parser scanned ${fmt(totals.sourceLines)} source lines across ${fmt(processedScripts)} screenplay-format works and ${fmt(processedProse)} prose works. ${fmt(totals.chunks)} overlapping search chunks cover every text-backed work. The index includes ${fmt(totals.lines)} counted dialogue lines, ${fmt(totals.mentions)} prose character mentions, ${fmt(totals.scenes)} screenplay scenes and ${fmt(totals.chapters)} detected chapters.</p>${missingSources.length ? `<p class="lw-warn">${fmt(missingSources.length)} catalogue source${missingSources.length === 1 ? " is" : "s are"} missing or unreadable: ${missingSources.map((w) => `<a href="${workHref(w.id)}">${esc(w.title)}</a>${w.sourceStatus === "missing" ? " (missing file)" : ` (${esc(w.sourceStatus)})`}`).join(", ")}.</p>` : `<p class="lw-note">Every catalogue text source is readable.</p>`}</section>
    <h2 class="lw-h2">By series</h2><div class="lw-table-wrap"><table class="lw-table"><thead><tr><th>Series</th><th>Works</th><th>Words</th><th>Characters</th><th>Dialogue lines</th><th>Scenes</th></tr></thead><tbody>${seriesRows}</tbody></table></div>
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
