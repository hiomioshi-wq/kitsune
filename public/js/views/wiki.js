// Wikis: Wikipedia, Wikibooks, Fandom, Miraheze (like Mental Block) and any other MediaWiki wiki.
import { $, $$, esc, icon, toast, confirmBox, plural, menu, modal, debounce, timeAgo } from "../util.js";
import { kvGet, kvSet, saveItem, getItem, lib, allProgress, coverSrc, seriesKey } from "../store.js";
import { openItem, emptyState } from "./common.js";
import { setCrumbs } from "../main.js";
import {
  discover, search, random, randomMany, suggest, wikiStats, recentChanges,
  backlinks, allPages, allCategories, preview, revisions, page, category, featuredFeed,
  PRESET_WIKIS, WIKI_GROUPS, WIKI_PACKS, WEBSIM_WIKI,
} from "../mediawiki.js";
import { isKids } from "../profiles.js";
let _origMod;
const loadOriginals = () => (_origMod ||= import("../originals.js"));

const WIKIPEDIA = {
  id: "en-wikipedia-org", name: "Wikipedia", api: "https://en.wikipedia.org/w/api.php",
  base: "https://en.wikipedia.org/wiki/", main: "Main Page", logo: null, lang: "en",
  license: "Creative Commons Attribution-Share Alike 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
};
const FEED_LANGS = [
  ["en", "English"], ["simple", "Simple"], ["de", "Deutsch"],
  ["fr", "Français"], ["es", "Español"], ["ja", "日本語"],
];

async function getWikis() {
  const l = await kvGet("wikis", null);
  if (!l?.length) return [WIKIPEDIA];
  // Older versions gave wikis on /w/api.php an id ending in "-w"; tidy those up once.
  if (l.some((w) => /-w$/.test(w.id))) {
    const seen = new Set(), fixed = [];
    for (const w of l) { const id = w.id.replace(/-w$/, ""); if (!seen.has(id)) { seen.add(id); fixed.push({ ...w, id }); } }
    await kvSet("wikis", fixed); return fixed;
  }
  return l;
}
const setWikis = (l) => kvSet("wikis", l);
// Multiple imports can discover wikis in parallel. Serialize the read/modify/write
// step so a slower discovery cannot overwrite a wiki added by another task.
let wikiWriteQueue = Promise.resolve();
function updateWikis(mutator) {
  const update = wikiWriteQueue.then(async () => {
    const current = await getWikis();
    const next = mutator(current);
    if (next !== current) await setWikis(next);
    return next;
  });
  wikiWriteQueue = update.catch(() => {});
  return update;
}
const kindOf = (w) => (/fandom\.com/.test(w.api) ? "Fandom" : /miraheze\.org/.test(w.api) ? "Miraheze" : /wiki(pedia|books|voyage|quote|news|versity|source|media)\.org|wiktionary/.test(w.api) ? "Wikimedia" : "MediaWiki");
const enc = (s) => encodeURIComponent(s).replace(/%20/g, "_");
const dec = (s) => { try { return decodeURIComponent(s || "").replace(/_/g, " "); } catch { return String(s || "").replace(/_/g, " "); } };
const wpLink = (lang, t) => `#wiki/${lang}-wikipedia-org/${enc(t)}`;

async function addDiscoveredWiki(w) {
  let added = false;
  const list = await updateWikis((list) => {
    const have = list.find((x) => x.id === w.id);
    if (have) return list;
    if (isKids()) throw new Error("Ask a grown-up to add new wikis.");
    added = true;
    return [...list, w];
  });
  return { wiki: list.find((x) => x.id === w.id), added };
}

// Add a wiki by address (or reuse it if it's already in the list) and return it.
export async function ensureWiki(input) {
  return (await addDiscoveredWiki(await discover(input))).wiki;
}

function parseWikiAddresses(raw) {
  const entries = [];
  const ignored = [];
  const add = (value) => {
    const original = typeof value === "string" ? value.trim() : "";
    if (value && typeof value === "object") value = value.address || value.url || value.input || value.host || value.domain || value.wiki || "";
    let address = String(value || "").trim();
    if (!address || address.startsWith("#")) return;
    // Accept Markdown links, bullets, labels, and pasted paragraphs containing URLs.
    address = address.replace(/^```(?:text|txt|url|urls)?\s*/i, "").replace(/```\s*$/, "")
      .replace(/^(?:[-*+•]|\d+[.)])\s*/, "").trim();
    const markdown = address.match(/^\[[^\]]+\]\((https?:\/\/[^\s)]+)\)$/i);
    if (markdown) address = markdown[1];
    const urls = address.match(/(?:https?:\/\/)?(?:[\w-]+\.)+[a-z]{2,}(?::\d+)?(?:\/[^\s<>\])},;]+)?/gi);
    if (urls?.length) { urls.forEach((url) => entries.push(url.replace(/[.,!?;:)\]}]+$/, ""))); return; }
    address = address.replace(/^(?:wiki|address|url)\s*[:=]\s*/i, "");
    // A host or API path can be wrapped in Markdown punctuation or quotes.
    address = address.replace(/^[<("'`]+|[>"'`]+$/g, "").trim();
    if (/^(?:[\w-]+\.)+[a-z]{2,}(?::\d+)?(?:\/[^\s,;]*)?$/i.test(address) || /^(?:[a-z]{2,3}(?:-[a-z]+)?|simple)$/i.test(address)) entries.push(address);
    else if (original && !/^```(?:text|txt|url|urls)?$/i.test(original)) ignored.push(original);
  };
  if (Array.isArray(raw)) raw.forEach(add);
  else for (const line of String(raw || "").split(/\r\n?|\n|\u2028|\u2029/)) {
    for (const part of line.split(/[,;]+/)) add(part);
  }
  return { addresses: [...new Set(entries)], ignored: [...new Set(ignored)] };
}

async function importWikiAddresses(addresses, onProgress = () => {}) {
  const failed = [];
  let added = 0, alreadyHad = 0, cursor = 0, finished = 0;
  const worker = async () => {
    while (cursor < addresses.length) {
      const address = addresses[cursor++];
      try {
        const result = await addDiscoveredWiki(await discover(address));
        if (result.added) added++; else alreadyHad++;
      }
      catch (error) { failed.push({ address, error: error?.message || "Could not add this wiki." }); }
      onProgress(++finished, addresses.length);
    }
  };
  await Promise.all(Array.from({ length: Math.min(3, addresses.length) }, worker));
  return { added, alreadyHad, failed, total: addresses.length };
}

async function importWikiInput(raw, onProgress) {
  const parsed = parseWikiAddresses(raw);
  const result = await importWikiAddresses(parsed.addresses, onProgress);
  return {
    ...result,
    failed: [...result.failed, ...parsed.ignored.map((address) => ({ address, error: "No wiki address was found on this line." }))],
    total: result.total + parsed.ignored.length,
  };
}

// Articles you've opened recently, newest first.
async function remember(w, title) {
  const h = (await kvGet("wikiHistory", [])).filter((x) => !(x.wid === w.id && x.title === title));
  kvSet("wikiHistory", [{ wid: w.id, wiki: w.name, title, at: Date.now() }, ...h].slice(0, 40));
}

// Bookmarked wiki articles.
async function getBookmarks() { return kvGet("wikiBookmarks", []); }
async function toggleBookmark(w, title) {
  const list = await getBookmarks();
  const idx = list.findIndex((x) => x.wid === w.id && x.title === title);
  if (idx >= 0) {
    list.splice(idx, 1);
    await kvSet("wikiBookmarks", list);
    return false;
  }
  await kvSet("wikiBookmarks", [{ wid: w.id, wiki: w.name, title, at: Date.now() }, ...list].slice(0, 80));
  return true;
}

// In-session reading trail (rabbit-hole breadcrumbs).
const trail = [];
function pushTrail(w, title) {
  const idx = trail.findIndex((x) => x.wid === w.id && x.title === title);
  if (idx >= 0) trail.splice(idx + 1);
  else {
    trail.push({ wid: w.id, wiki: w.name, title });
    if (trail.length > 10) trail.shift();
  }
}

export async function render(view, _name, params) {
  if (params[0] === "kitsune-world") {
    return params[1] ? localSeriesPage(view, dec(params.slice(1).join("/"))) : localWiki(view);
  }
  const wikis = await getWikis();
  if (params[0]) {
    let w = wikis.find((x) => x.id === params[0] || x.id === params[0].replace(/-w$/, ""));
    if (!w && params[0] === WEBSIM_WIKI.id) {
      w = WEBSIM_WIKI;
    }
    // A shared link to a wiki you haven't added yet: find it by its address and add it.
    if (!w && !isKids()) {
      const preset = PRESET_WIKIS.find((p) => p.input.replace(/\./g, "-") === params[0]);
      view.innerHTML = `<div class="empty"><p class="muted">Finding that wiki…</p></div>`;
      w = await ensureWiki(preset?.input || params[0].replace(/-/g, ".")).catch(() => null);
    }
    if (!w) { view.innerHTML = emptyState("That wiki isn't in your list.", "Add it again from Wikis.", `<a class="btn" href="#wiki">Wikis</a>`); return; }
    if (!params[1]) return wikiHome(view, w);
    const title = dec(params.slice(1).join("/"));
    return /^Category:/i.test(title) ? categoryView(view, w, title) : article(view, w, title);
  }
  return hub(view, wikis);
}

// The local story index is generated from the same library that powers the reader.
// That keeps new Originals, imported chapters, books, and future series visible here
// without maintaining a second catalog by hand.
function storyEntries(origMod, creatorWorks = []) {
  const { ORIGINALS, SERIES } = origMod;
  // Build the index from the complete Originals catalogue, then overlay saved
  // library records. Previously only items a reader had already opened were
  // indexed, so most Originals looked missing until added one at a time.
  const entries = new Map();
  for (const item of ORIGINALS) {
    const record = { ...item, type: item.type || "book", description: item.blurb, storyId: item.id };
    entries.set(item.id, record);
  }
  for (const series of SERIES) for (const item of series.items || []) {
    entries.set(item.id, { ...item, type: "book", series: series.title, description: item.blurb || series.blurb, cover: item.cover || series.cover, storyId: item.id, seriesId: series.id });
  }
  for (const item of creatorWorks) if (item?.id && item.title) entries.set(item.id, {
    ...item, type: "book", series: item.seriesTitle || "", description: item.blurb,
    storyId: item.id, creatorOriginal: true,
  });
  for (const item of lib.items) if (item.type === "manga" || item.series || item.tags?.includes("kitsune originals") || /kitsune original/i.test(item.origin || "")) {
    entries.set(item.id, { ...(entries.get(item.id) || {}), ...item, storyId: item.id });
  }
  return [...entries.values()].map((item) => ({
    ...item,
    // Keep a catalog series URL stable when a saved chapter later gains an
    // AniList link. External links enrich the record, they do not rename it.
    storyKey: item.series ? `s-${String(item.series).toLowerCase().trim()}` : seriesKey(item),
    storyTitle: item.series || item.title,
  }));
}

async function openStoryEntry(id, creatorWorks = []) {
  let item = getItem(id);
  if (item) { openItem(item); return; }
  const origMod = await loadOriginals();
  const { SERIES, addOriginal, addSeriesItem } = origMod;
  const entry = storyEntries(origMod, creatorWorks).find((candidate) => candidate.id === id);
  if (entry?.seriesId) {
    const series = SERIES.find((candidate) => candidate.id === entry.seriesId);
    const source = series?.items.find((candidate) => candidate.id === entry.id);
    if (series && source) item = await addSeriesItem(series, source);
  } else if (entry && !entry.creatorOriginal) item = await addOriginal(entry);
  if (!item) throw new Error("This story is listed in the index, but its reader copy could not be found.");
  openItem(item);
}

function storyGroups(origMod, creatorWorks = []) {
  const map = new Map();
  for (const item of storyEntries(origMod, creatorWorks)) {
    if (!map.has(item.storyKey)) map.set(item.storyKey, { key: item.storyKey, title: item.storyTitle, items: [] });
    map.get(item.storyKey).items.push(item);
  }
  return [...map.values()].map((group) => ({
    ...group,
    items: group.items.sort((a, b) => (Number(a.volume ?? 999999) - Number(b.volume ?? 999999)) || String(a.title).localeCompare(String(b.title), undefined, { numeric: true })),
  })).sort((a, b) => a.title.localeCompare(b.title));
}

function storyProgress(item, progress) {
  const p = progress[item.id];
  if (!p || !item.pages) return 0;
  return Math.max(0, Math.min(100, Math.round(((p.pos + 1) / item.pages) * 100)));
}

async function localWiki(view) {
  setCrumbs([["Wikis", "wiki"], ["Kitsune Story Wiki", ""]]);
  const origMod = await loadOriginals();
  const [creatorWorks, progress] = await Promise.all([origMod.getCreatorOriginals(), allProgress()]);
  const groups = storyGroups(origMod, creatorWorks);
  const chapters = groups.reduce((n, g) => n + g.items.length, 0);
  const complete = groups.reduce((n, g) => n + g.items.filter((i) => storyProgress(i, progress) >= 100).length, 0);
  // Cache searchable text once. Rebuilding it for every input event made the
  // filter lag as the catalog grew into thousands of chapter records.
  const searchableGroups = groups.map((group) => ({
    group,
    text: normalizeStorySearch([group.title, ...group.items.flatMap((item) => [item.title, item.description, item.blurb, item.author, item.label])]
      .filter(Boolean).join(" ")),
  }));
  const searchableChapters = groups.flatMap((group) => group.items.map((item) => ({
    group, item,
    text: normalizeStorySearch([group.title, item.title, item.description, item.blurb, item.author, item.label].filter(Boolean).join(" ")),
    // Saved Originals keep their complete prose in the library. Index the full
    // text too, so a distinctive line or scene can find its chapter.
    body: typeof item.source?.text === "string" ? normalizeStorySearch(item.source.text) : typeof item.source?.cachedText === "string" ? normalizeStorySearch(item.source.cachedText) : "",
    lines: typeof item.source?.text === "string" ? item.source.text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean) : [],
  })));
  view.innerHTML = `
    <div class="page-head"><div><p class="eyebrow">Kitsune Originals · Living index</p><h1 class="h1 feature-logo-heading"><img class="feature-logo" width="512" height="198" src="/originals/feature-logos/wiki.png" alt="Kitsune Story Wiki"></h1>
      <p class="lede">Every series, chapter, one-shot, spinoff, and imported story in your library, collected in one browseable canon guide.</p>
      <div class="wk-stats muted">${groups.length} ${groups.length === 1 ? "series" : "series"} · ${chapters} ${chapters === 1 ? "chapter" : "chapters"} · ${complete} finished</div></div>
      <form class="search" id="ks-search" role="search">${icon("search")}<input class="field" type="search" placeholder="Search series or chapters"><button class="btn btn-accent">Search</button></form></div>
    <section class="section" id="ks-match-section" hidden><div class="section-head"><h2 class="h2">Matching chapters</h2><span class="muted" id="ks-match-count"></span></div><div class="list" id="ks-matches"></div></section>
    <section class="section"><div class="section-head"><h2 class="h2">Story index</h2><span class="muted" id="ks-count">${groups.length} series</span></div>
      <div class="wk-picks" id="ks-groups"></div></section>
    ${!groups.length ? `<section class="section"><div class="panel"><p class="muted" style="margin:0">Add a chapter to your library and it will appear here automatically.</p></div></section>` : ""}`;
  const PAGE_SIZE = 48;
  let currentList = groups;
  let visibleCount = PAGE_SIZE;
  const draw = (query = "", reset = true) => {
    const terms = normalizeStorySearch(query).split(/\s+/).filter(Boolean);
    currentList = searchableGroups.filter((entry) => terms.every((term) => entry.text.includes(term))).map((entry) => entry.group);
    if (reset) visibleCount = PAGE_SIZE;
    const matching = terms.length ? searchableChapters.filter((entry) => terms.every((term) => entry.text.includes(term) || entry.body.includes(term))).slice(0, 12) : [];
    $("#ks-match-section", view).hidden = !matching.length;
    $("#ks-match-count", view).textContent = matching.length === 12 ? "Top 12 matches" : `${matching.length} ${matching.length === 1 ? "match" : "matches"}`;
    $("#ks-matches", view).innerHTML = matching.map(({ group, item, lines }) => {
      const line = lines.find((candidate) => terms.some((term) => normalizeStorySearch(candidate).includes(term)));
      const excerpt = line ? line.slice(0, 240) + (line.length > 240 ? "…" : "") : item.description || item.blurb || "";
      return `<div class="row" style="grid-template-columns:minmax(0,1fr) auto;gap:12px"><div class="row-main"><strong>${esc(item.title)}</strong><span class="sub">${esc(group.title)} · ${esc(item.label || "Original")}${line ? " · text match" : ""}</span><span class="sub" style="white-space:normal">${esc(excerpt)}</span></div><button class="btn btn-sm btn-accent" type="button" data-open-story="${esc(item.id)}">Read</button></div>`;
    }).join("");
    const list = currentList.slice(0, visibleCount);
    $("#ks-count", view).textContent = `${currentList.length} ${currentList.length === 1 ? "series" : "series"}`;
    $("#ks-groups", view).innerHTML = list.map((g) => {
      const done = g.items.filter((i) => storyProgress(i, progress) >= 100).length;
      const latest = g.items[g.items.length - 1];
      return `<a class="panel wk-pick" href="#wiki/kitsune-world/${esc(encodeURIComponent(g.key))}">
        ${latest ? `<img src="${esc(coverSrc(latest) || "")}" alt="" style="width:64px;height:84px;object-fit:cover;border-radius:6px;background:var(--bg-2)" onerror="this.style.display='none'">` : ""}
        <strong>${esc(g.title)}</strong><span class="muted">${plural(g.items.length, "chapter")} · ${done}/${g.items.length} finished</span>
        <span class="muted">${esc(g.items.slice(0, 3).map((i) => i.title).join(" · "))}${g.items.length > 3 ? " · …" : ""}</span></a>`;
    }).join("") || `<p class="muted">No stories match “${esc(query)}”.</p>`;
    $("#ks-more", view).hidden = visibleCount >= currentList.length;
  };
  $("#ks-search", view).onsubmit = (e) => { e.preventDefault(); draw($("#ks-search input", view).value); };
  $("#ks-search input", view).oninput = (e) => draw(e.target.value);
  $("#ks-groups", view).insertAdjacentHTML("afterend", `<div class="more"><button class="btn" type="button" id="ks-more" hidden>Load 48 more series</button></div>`);
  $("#ks-more", view).addEventListener("click", () => { visibleCount += PAGE_SIZE; draw($("#ks-search input", view).value, false); });
  view.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-open-story]");
    if (!button) return;
    button.disabled = true;
    try { await openStoryEntry(button.dataset.openStory, creatorWorks); }
    catch (error) { toast(error?.message || "This story could not be opened."); button.disabled = false; }
  });
  draw();
}

function normalizeStorySearch(value) {
  return String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().trim();
}

async function localSeriesPage(view, key) {
  const origMod = await loadOriginals();
  const creatorWorks = await origMod.getCreatorOriginals();
  const group = storyGroups(origMod, creatorWorks).find((g) => g.key === key);
  if (!group) { view.innerHTML = emptyState("Story series not found.", "The library entry may have been removed.", `<a class="btn" href="#wiki/kitsune-world">Back to Story Wiki</a>`); return; }
  const progress = await allProgress();
  const first = group.items[0];
  setCrumbs([["Wikis", "wiki"], ["Kitsune Story Wiki", "wiki/kitsune-world"], [group.title, ""]]);
  const PAGE_SIZE = 60;
  let visibleCount = PAGE_SIZE;
  let chapterQuery = "";
  let visibleItems = group.items;
  const renderChapters = () => visibleItems.slice(0, visibleCount).map((item) => {
      const pct = storyProgress(item, progress);
      return `<div class="row" style="grid-template-columns:64px minmax(0,1fr) auto;gap:12px"><img src="${esc(coverSrc(item) || item.cover || "")}" alt="" loading="lazy" style="width:64px;height:84px;object-fit:cover;border-radius:6px;background:var(--bg-2)" onerror="this.style.display='none'"><div class="row-main"><strong>${esc(item.title)}</strong><span class="sub">${item.volume != null ? `Chapter ${esc(String(item.volume))} · ` : ""}${item.pages ? `${plural(item.pages, "page")} · ` : ""}${pct >= 100 ? "Finished" : pct ? `${pct}% read` : getItem(item.id) ? "Unread" : "Ready to read"}</span><span class="sub" style="white-space:normal">${esc(item.description || item.blurb || "No chapter summary yet.")}</span></div><button class="btn btn-sm btn-accent" type="button" data-open-story="${esc(item.id)}" data-series-id="${esc(item.seriesId || "")}">${pct ? "Continue" : "Read"}</button></div>`;
    }).join("");
  view.innerHTML = `<div class="page-head"><div><p class="eyebrow">Kitsune Story Wiki · Series</p><h1 class="h1">${esc(group.title)}</h1>
    <p class="lede">${esc(first.description || first.blurb || "A Kitsune library series with chapter notes and reading links.")}</p>
    <div class="linkgrid"><a class="btn btn-sm" href="#wiki/kitsune-world">← All stories</a><span class="muted" style="align-self:center">${plural(group.items.length, "chapter")}</span></div></div></div>
    <section class="section"><div class="section-head"><h2 class="h2">Chapters and editions</h2><span class="muted" id="ks-chapter-count">Showing ${Math.min(visibleCount, group.items.length)} of ${group.items.length}</span></div><form class="search" id="ks-chapter-search" role="search" style="margin:0 0 14px">${icon("search")}<input class="field" type="search" placeholder="Search chapters, descriptions, or episode labels"><button class="btn">Find</button></form><div class="list" id="ks-chapters">${renderChapters()}</div><div class="more"><button class="btn" type="button" id="ks-more" ${group.items.length <= visibleCount ? "hidden" : ""}>Load 60 more chapters</button></div></section>`;
  const filterChapters = () => {
    const terms = normalizeStorySearch(chapterQuery).split(/\s+/).filter(Boolean);
    visibleItems = group.items.filter((item) => {
      const text = normalizeStorySearch([item.title, item.label, item.description, item.blurb, item.author].filter(Boolean).join(" "));
      return terms.every((term) => text.includes(term));
    });
    visibleCount = PAGE_SIZE;
    $("#ks-chapters", view).innerHTML = renderChapters() || `<p class="muted">No chapters match “${esc(chapterQuery)}”.</p>`;
    $("#ks-chapter-count", view).textContent = `Showing ${Math.min(visibleCount, visibleItems.length)} of ${visibleItems.length}`;
    $("#ks-more", view).hidden = visibleCount >= visibleItems.length;
  };
  $("#ks-chapter-search", view).addEventListener("submit", (e) => { e.preventDefault(); chapterQuery = $("#ks-chapter-search input", view).value; filterChapters(); });
  $("#ks-chapter-search input", view).addEventListener("input", (e) => { chapterQuery = e.target.value; filterChapters(); });
  $("#ks-more", view)?.addEventListener("click", () => {
    visibleCount += PAGE_SIZE;
    $("#ks-chapters", view).innerHTML = renderChapters();
    $("#ks-chapter-count", view).textContent = `Showing ${Math.min(visibleCount, visibleItems.length)} of ${visibleItems.length}`;
    $("#ks-more", view).hidden = visibleCount >= visibleItems.length;
  });
  view.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-open-story]"); if (!b) return;
    b.disabled = true;
    try { await openStoryEntry(b.dataset.openStory, creatorWorks); }
    catch (error) { toast(error?.message || "This story could not be opened."); b.disabled = false; }
  });
}

async function hub(view, wikis) {
  setCrumbs([["Wikis", "wiki"]]);
  const kids = isKids();
  const [history, bookmarks, savedFeedLang, notesMap] = await Promise.all([
    kvGet("wikiHistory", []),
    getBookmarks(),
    kvGet("wikiFeedLang", "en"),
    kvGet("wikiNotes", {}),
  ]);
  const notes = Object.values(notesMap || {}).filter((n) => n?.text?.trim()).sort((a, b) => (b.updated || 0) - (a.updated || 0)).slice(0, 8);
  const recent = history.filter((x) => wikis.some((w) => w.id === x.wid)).slice(0, 10);
  const offline = lib.items.filter((i) => i.source?.kind === "wiki").slice(0, 12);
  const origMod = await loadOriginals();
  const localGroups = storyGroups(origMod, await origMod.getCreatorOriginals());
  const localChapters = localGroups.reduce((n, g) => n + g.items.length, 0);
  const groups = Object.values(WIKI_GROUPS);
  view.innerHTML = `
    <div class="page-head"><div><p class="eyebrow">Read the wikis</p><h1 class="h1">Wikis</h1>
      <p class="lede">Wikipedia, Fandom, Miraheze and any other wiki built on MediaWiki, in a clean reader. Follow links without leaving Kitsune, switch languages, bookmark pages, and save articles to your library.</p></div>
      <form class="search" id="wk-all" role="search">${icon("search")}<input class="field" type="search" placeholder="Search all your wikis at once"><button class="btn btn-accent">Search</button></form></div>
    <div id="wk-allres"></div>
    <section class="section" style="margin-top:8px"><div class="section-head"><h2 class="h2">Kitsune Story Wiki</h2><span class="muted" style="font-size:13px">${localGroups.length} series · ${localChapters} chapters</span></div>
      <a class="panel wk-pick" href="#wiki/kitsune-world"><strong>Browse every local story</strong><span class="muted">Series pages, chapter order, summaries, covers, reading progress, and one-click reader links for everything in your library.</span><span class="fmts">Open Story Wiki →</span></a></section>
    <section class="section" style="margin-top:12px">
      <div class="wsw-spotlight" id="wsw-hub">
        <div class="wsw-head">
          <div>
            <p class="eyebrow" style="color:#5ee6ff">Live Integration · Fandom MediaWiki</p>
            <h2 class="h2" style="margin:2px 0 4px">Websim Wiki</h2>
            <p class="muted" style="margin:0;font-size:13.5px">Explore creators, remix lore, contests, Websaken, and platform history directly inside Kitsune's clean reader.</p>
          </div>
          <div class="wsw-stats" id="wsw-hub-stats">
            <span class="wsw-stat">🌐 websim.fandom.com</span>
          </div>
        </div>
        <form class="search" id="wsw-hub-search" role="search" style="margin:0">
          ${icon("search")}<input class="field" type="search" placeholder="Search Websim Wiki (e.g. Websaken, @Trey6383, Contest, Models)…">
          <button class="btn btn-accent">Search</button>
        </form>
        <div class="chips">
          <a class="chip" href="#wiki/${esc(WEBSIM_WIKI.id)}">Open Websim Wiki</a>
          <a class="chip" href="#wiki/${esc(WEBSIM_WIKI.id)}/Websim_Wiki">Main Page</a>
          <button class="chip" type="button" id="wsw-hub-rand">${icon("spark")}Random Lore Page</button>
          <a class="chip" href="#websim">✨ WebSim Celebration Hub</a>
          ${wikis.some((w) => w.id === WEBSIM_WIKI.id) ? "" : `<button class="chip" type="button" id="wsw-hub-pin">${icon("plus")}Pin to My Wikis</button>`}
        </div>
        <div id="wsw-hub-out"></div>
      </div>
    </section>
    ${bookmarks.length ? `<section class="section" style="margin-top:8px"><div class="section-head"><h2 class="h2">Bookmarked articles</h2><span class="muted" style="font-size:13px">${plural(bookmarks.length, "article")}</span></div>
      <div class="chips" id="wk-marks">${bookmarks.map((b) => `<span class="chip wk-mark"><a href="#wiki/${esc(b.wid)}/${esc(enc(b.title))}">${icon("star")}${esc(b.title)} <span class="n">${esc(b.wiki)}</span></a><button class="wk-unmark" type="button" data-unmark="${esc(b.wid)}|${esc(b.title)}" aria-label="Remove bookmark">${icon("x")}</button></span>`).join("")}</div></section>` : ""}
    ${notes.length ? `<section class="section" style="margin-top:8px"><div class="section-head"><h2 class="h2">Your wiki notes</h2><span class="muted" style="font-size:13px">${plural(notes.length, "note")}</span></div>
      <div class="wk-picks">${notes.map((n) => `<a class="panel wk-pick" href="#wiki/${esc(n.wid)}/${esc(enc(n.title))}"><strong>${esc(n.title)} <span class="muted" style="font-weight:400">· ${esc(n.wiki)}</span></strong><span class="muted" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(n.text)}</span></a>`).join("")}</div></section>` : ""}
    ${offline.length ? `<section class="section" style="margin-top:8px"><div class="section-head"><h2 class="h2">Saved for offline</h2><span class="muted" style="font-size:13px">${plural(offline.length, "article")}</span></div>
      <div class="chips" id="wk-offline">${offline.map((it) => `<button class="chip" type="button" data-open-item="${esc(it.id)}">${icon("book")}${esc(it.title)} <span class="n">${esc(it.author || "Wiki")}</span></button>`).join("")}</div></section>` : ""}
    ${recent.length ? `<section class="section" style="margin-top:8px"><div class="section-head"><h2 class="h2">Recently read</h2><button class="link-btn" type="button" id="wk-clearh">Clear</button></div>
      <div class="chips">${recent.map((h) => `<a class="chip" href="#wiki/${esc(h.wid)}/${esc(enc(h.title))}">${esc(h.title)} <span class="n">${esc(h.wiki)}</span></a>`).join("")}</div></section>` : ""}
    <section class="section" id="wk-today" hidden>
      <div class="section-head"><h2 class="h2">On Wikipedia today</h2>
        <div class="chips" id="wk-feed-langs">${FEED_LANGS.map(([code, label]) => `<button class="chip" type="button" data-flang="${code}" aria-pressed="${code === savedFeedLang}">${esc(label)}</button>`).join("")}</div></div>
      <div id="wk-today-hero"></div>
      <div class="wk-today" id="wk-today-in"></div>
    </section>
    <section class="section" style="margin-top:8px"><div class="section-head"><h2 class="h2">Your wikis</h2>
      <div style="display:flex;gap:8px;align-items:center">
        <span class="muted" style="font-size:13px">${plural(wikis.length, "wiki")}</span>
        ${kids ? "" : `<button class="btn btn-sm btn-ghost" type="button" id="wk-io">${icon("download")}Export / Import</button>`}
      </div></div>
      <div class="sources">${wikis.map((w, idx) => `<div class="source" style="cursor:default">
        <span class="ico">${w.logo ? `<img src="${esc(w.logo)}" alt="" style="width:26px;height:26px;object-fit:contain" onerror="this.replaceWith(document.createTextNode('W'))">` : icon("globe")}</span>
        <strong>${esc(w.name)}</strong><p>${esc((() => { try { return new URL(w.base).hostname; } catch { return w.base || ""; } })())} · ${kindOf(w)}</p>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto">
          <a class="btn btn-sm btn-accent" href="#wiki/${esc(w.id)}">Open</a>
          <button class="btn btn-sm" type="button" data-wrand="${esc(w.id)}" title="Random article">${icon("star")}Random</button>
          ${idx > 0 && !kids ? `<button class="icon-btn" type="button" data-wpin="${esc(w.id)}" title="Move to top" aria-label="Move ${esc(w.name)} to top">↑</button>` : ""}
          ${w.id !== WIKIPEDIA.id && !kids ? `<button class="icon-btn" type="button" data-rm="${esc(w.id)}" aria-label="Remove ${esc(w.name)}">${icon("trash")}</button>` : ""}
        </div></div>`).join("")}</div></section>
    ${kids ? "" : `<section class="section"><div class="panel"><h3 class="h3">Add any wiki</h3>
      <p class="muted" style="margin:0 0 12px;font-size:13px">Type its address or paste any link to it: <code>onepiece.fandom.com</code>, <code>mentalblock.miraheze.org</code>, <code>de.wikipedia.org</code>, or a language code like <code>ja</code> for that Wikipedia.</p>
      <form style="display:flex;gap:8px;flex-wrap:wrap" id="wk-add"><input class="field" id="wk-addr" placeholder="something.fandom.com" style="flex:1 1 280px"><button class="btn btn-accent">${icon("plus")}Add wiki</button></form><p class="status" id="wk-s"></p></div></section>
    <section class="section"><div class="section-head"><h2 class="h2">Starter packs</h2><span class="muted" style="font-size:13px">Add a bundle in one click</span></div>
      <div class="wk-packs">${WIKI_PACKS.map((pk) => `<button class="panel wk-pack" type="button" data-pack="${esc(pk.id)}"><strong>${esc(pk.name)}</strong><span class="muted">${esc(pk.note)}</span><span class="fmts">+ Add ${pk.wikis.length} wikis</span></button>`).join("")}</div></section>
    <section class="section"><div class="section-head"><h2 class="h2">Wiki directory</h2><span class="muted" id="wk-dir-count" style="font-size:13px">${PRESET_WIKIS.length} to pick from</span></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:14px">
        <div class="chips" id="wk-groups"><button class="chip" type="button" data-g="" aria-pressed="true">All</button>${groups.map((g) => `<button class="chip" type="button" data-g="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join("")}</div>
        <input class="field" id="wk-filter" type="search" placeholder="Filter, e.g. naruto" style="flex:0 1 220px;margin-left:auto"></div>
      <div class="sources" id="wk-dir"></div></section>`}
    <section class="section"><div class="panel"><h3 class="h3">About wiki content</h3><p class="muted" style="margin:0;font-size:13px">Wiki articles are written by volunteers and shared under each wiki's licence (usually Creative Commons BY-SA). Kitsune shows that licence and a link to the original on every article.</p></div></section>`;

  // Directory, filtered by group and text.
  const dir = { g: "", q: "" };
  const drawDir = () => {
    const el = $("#wk-dir", view); if (!el) return;
    const have = new Set(wikis.map((w) => { try { return new URL(w.api).hostname; } catch { return ""; } }).filter(Boolean));
    const q = dir.q.toLowerCase();
    const list = PRESET_WIKIS.filter((p) => (!dir.g || p.group === dir.g) && (!q || (p.input + " " + p.note + " " + p.group + " " + (p.series || []).join(" ")).toLowerCase().includes(q)));
    const cnt = $("#wk-dir-count", view);
    if (cnt) cnt.textContent = `${list.length} of ${PRESET_WIKIS.length}`;
    el.innerHTML = list.map((p) => have.has(p.input)
      ? `<a class="source" href="#wiki/${esc(p.input.replace(/\./g, "-"))}"><span class="ico">${icon("globe")}</span><strong>${esc(p.note)}</strong><p>${esc(p.input)}</p><span class="fmts">In your list · Open</span></a>`
      : `<button class="source" type="button" data-preset="${esc(p.input)}"><span class="ico">${icon("globe")}</span><strong>${esc(p.note)}</strong><p>${esc(p.input)} · ${esc(p.group)}</p><span class="fmts">Add</span></button>`).join("")
      || `<p class="muted">Nothing in the directory matches. You can still add any wiki by its address above.</p>`;
  };
  drawDir();
  $("#wk-filter", view)?.addEventListener("input", (e) => { dir.q = e.target.value.trim(); drawDir(); });
  $("#wk-groups", view)?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-g]"); if (!b) return;
    dir.g = b.dataset.g; $$("#wk-groups [data-g]", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); drawDir();
  });
  $("#wk-clearh", view)?.addEventListener("click", () => { kvSet("wikiHistory", []); render(view, "wiki", []); });

  const add = async (input) => {
    const st = $("#wk-s", view); if (st) { st.className = "status"; st.textContent = "Looking for the wiki…"; }
    try { const w = await ensureWiki(input); toast(`Added ${w.name}.`); location.hash = "wiki/" + w.id; }
    catch (e) { if (st) { st.className = "status err"; st.textContent = e.message; } else toast(e.message); }
  };
  $("#wk-add", view)?.addEventListener("submit", (e) => { e.preventDefault(); add($("#wk-addr", view).value); });
  $("#wk-io", view)?.addEventListener("click", async () => {
    const data = JSON.stringify({ wikis, bookmarks }, null, 2);
    const m = modal({
      title: "Export / Import wikis",
      body: `<p class="muted" style="margin:0 0 10px;font-size:13px">Back up your wiki list and bookmarked articles, or paste a long list of wiki addresses, one per line. Imports accept plain addresses, wiki links, and bullet lists.</p>
        <textarea class="field" id="wk-io-txt" rows="18" spellcheck="false" style="width:100%;font:12.5px/1.45 var(--f-mono)">${esc(data)}</textarea><p class="status" id="wk-io-status" aria-live="polite" style="white-space:pre-wrap;max-height:180px;overflow:auto"></p>`,
      actions: `<button class="btn" type="button" id="wk-io-copy">Copy JSON</button><button class="btn" type="button" id="wk-io-dl">Download .json</button><button class="btn btn-accent" type="button" id="wk-io-imp">Import</button>`,
    });
    $("#wk-io-copy", m.root).onclick = async () => { try { await navigator.clipboard.writeText($("#wk-io-txt", m.root).value); toast("Copied to clipboard."); } catch { toast("Copy failed."); } };
    $("#wk-io-dl", m.root).onclick = () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([$("#wk-io-txt", m.root).value], { type: "application/json" }));
      a.download = "kitsune-wikis.json"; a.click(); URL.revokeObjectURL(a.href);
    };
    $("#wk-io-imp", m.root).onclick = async () => {
      const raw = $("#wk-io-txt", m.root).value.trim();
      if (!raw) return;
      const status = $("#wk-io-status", m.root);
      const button = $("#wk-io-imp", m.root);
      button.disabled = true;
      let added = 0, alreadyHad = 0, failedItems = [], total = 0;
      try {
        let parsed = null;
        try { parsed = JSON.parse(raw); } catch (error) {
          if (/^[{[]/.test(raw)) throw new Error("This looks like JSON but could not be parsed. Check the brackets and quotes, then try again.");
        }
        const asAddressList = Array.isArray(parsed) && parsed.every((item) => typeof item === "string" || (item && typeof item === "object" && (item.address || item.url || item.input || item.host || item.domain || item.wiki)))
          ? parsed
          : Array.isArray(parsed?.wikis) && parsed.wikis.every((item) => typeof item === "string") && !Array.isArray(parsed.bookmarks)
            ? parsed.wikis : null;
        if (asAddressList) {
          const result = await importWikiInput(asAddressList, (done, count) => { status.textContent = `Checking wiki ${done} of ${count}…`; });
          added = result.added; alreadyHad = result.alreadyHad; failedItems = result.failed; total = result.total;
          status.textContent = failedItems.length
            ? `Finished ${total} input entries. Added ${added}, already listed ${alreadyHad}, failed ${failedItems.length}.\n\n${failedItems.map((item) => `${item.address}: ${item.error}`).join("\n")}`
            : `Finished ${total} input entries. Added ${added}; ${alreadyHad} were already in your list.`;
        } else if (parsed && typeof parsed === "object" && (Array.isArray(parsed.wikis) || Array.isArray(parsed.bookmarks))) {
          const wikiRows = parsed.wikis || [];
          const imported = wikiRows.filter((w) => w && typeof w === "object" && w.id && w.api);
          await updateWikis((cur) => {
            const ids = new Set(cur.map((x) => x.id));
            const merged = [...cur];
            for (const w of imported) if (!ids.has(w.id)) { ids.add(w.id); merged.push(w); added++; }
            return merged;
          });
          total += imported.length;
          const addressRows = wikiRows.filter((w) => typeof w === "string" || (w && typeof w === "object" && (w.address || w.url || w.input || w.host || w.domain)));
          if (addressRows.length) {
            const result = await importWikiInput(addressRows, (done, count) => { status.textContent = `Checking wiki ${done} of ${count}…`; });
            added += result.added; alreadyHad += result.alreadyHad; failedItems.push(...result.failed); total += result.total;
          }
        }
        if (Array.isArray(parsed?.bookmarks)) {
          const curB = await getBookmarks();
          const keys = new Set(curB.map((x) => `${x.wid}|${x.title}`));
          const mergedB = [...curB];
          for (const b of parsed.bookmarks) if (b?.wid && b?.title && !keys.has(`${b.wid}|${b.title}`)) { keys.add(`${b.wid}|${b.title}`); mergedB.push(b); added++; }
          await kvSet("wikiBookmarks", mergedB.slice(0, 80));
          total += parsed.bookmarks.length;
        }
        else if (parsed && typeof parsed === "object" && !Array.isArray(parsed) && !asAddressList && !Array.isArray(parsed.wikis) && !Array.isArray(parsed.bookmarks)) {
          throw new Error("JSON backup must contain a wikis or bookmarks array.");
        } else if (parsed !== null && !asAddressList && !(parsed && typeof parsed === "object" && (Array.isArray(parsed.wikis) || Array.isArray(parsed.bookmarks)))) {
          throw new Error("Paste a JSON backup or a list of wiki addresses.");
        } else if (parsed === null) {
          const result = await importWikiInput(raw, (done, count) => {
            status.textContent = `Checking wiki ${done} of ${count}…`;
          });
          added = result.added;
          alreadyHad = result.alreadyHad;
          failedItems = result.failed;
          total = result.total;
          status.textContent = failedItems.length
            ? `Finished ${total} input entries. Added ${added}, already listed ${alreadyHad}, failed ${failedItems.length}.\n\n${failedItems.map((item) => `${item.address}: ${item.error}`).join("\n")}`
            : `Finished ${total} input entries. Added ${added}; ${alreadyHad} were already in your list.`;
        }
      } catch (error) {
        status.textContent = error.message || "Import failed.";
        button.disabled = false;
        return;
      }
      if (failedItems.length) {
        button.disabled = false;
        button.textContent = "Fix and retry lines";
        $("#wk-io-txt", m.root).value = failedItems.map((item) => item.address).join("\n");
        toast(`Added ${added}; ${failedItems.length} import ${failedItems.length === 1 ? "line needs" : "lines need"} attention. Retry targets only failed lines.`);
        return;
      }
      m.close();
      toast(added ? `Imported ${plural(added, "entry")}.` : total ? "Everything was already in your list." : "Nothing new to add.");
      render(view, "wiki", []);
    };
  });
  view.addEventListener("click", async (e) => {
    const pk = e.target.closest("[data-pack]");
    if (pk) {
      const pack = WIKI_PACKS.find((x) => x.id === pk.dataset.pack); if (!pack) return;
      pk.disabled = true; pk.querySelector(".fmts").textContent = "Adding pack…";
      let n = 0;
      await Promise.allSettled(pack.wikis.map(async (addr) => { try { await ensureWiki(addr); n++; } catch {} }));
      toast(`Added ${pack.name} (${plural(n, "wiki")} ready).`);
      render(view, "wiki", []);
      return;
    }
    const p = e.target.closest("[data-preset]"); if (p) { p.disabled = true; p.querySelector(".fmts").textContent = "Adding…"; return add(p.dataset.preset); }
    const wr = e.target.closest("[data-wrand]");
    if (wr) {
      const w = wikis.find((x) => x.id === wr.dataset.wrand);
      if (w) { wr.disabled = true; try { const t = await random(w); if (t) location.hash = `wiki/${w.id}/${enc(t)}`; } catch (err) { toast(err.message); wr.disabled = false; } }
      return;
    }
    const um = e.target.closest("[data-unmark]");
    if (um) {
      const [wid, ...rest] = um.dataset.unmark.split("|");
      const title = rest.join("|");
      const cur = await getBookmarks();
      await kvSet("wikiBookmarks", cur.filter((x) => !(x.wid === wid && x.title === title)));
      render(view, "wiki", []);
      return;
    }
    const oi = e.target.closest("[data-open-item]");
    if (oi) { const it = getItem(oi.dataset.openItem); if (it) openItem(it); return; }
    const wp = e.target.closest("[data-wpin]");
    if (wp) {
      const idx = wikis.findIndex((x) => x.id === wp.dataset.wpin);
      if (idx > 0) { const reordered = [wikis[idx], ...wikis.slice(0, idx), ...wikis.slice(idx + 1)]; await setWikis(reordered); render(view, "wiki", []); }
      return;
    }
    const r = e.target.closest("[data-rm]");
    if (r) { const w = wikis.find((x) => x.id === r.dataset.rm); if (await confirmBox(`Remove ${w.name}?`, "Saved articles stay in your library.", "Remove")) { await setWikis(wikis.filter((x) => x !== w)); render(view, "wiki", []); } }
  });

  // Search every wiki in your list at once. Ignore responses from an older query
  // or a result panel the user has already cleared.
  // Wire Live WebSim Wiki Spotlight on the Wiki Hub.
  {
    const statsEl = $("#wsw-hub-stats", view);
    const outEl = $("#wsw-hub-out", view);
    wikiStats(WEBSIM_WIKI).then((st) => {
      if (!st || !statsEl?.isConnected) return;
      statsEl.innerHTML = `<span class="wsw-stat">📄 ${Number(st.articles || 0).toLocaleString()} articles</span><span class="wsw-stat">✏️ ${Number(st.edits || 0).toLocaleString()} edits</span><span class="wsw-stat">👥 ${Number(st.activeusers || 0).toLocaleString()} active</span>`;
    }).catch(() => {});
    recentChanges(WEBSIM_WIKI, 6).then((rc) => {
      if (!rc?.length || !outEl?.isConnected || outEl.dataset.searched) return;
      const seen = new Set();
      const uniq = rc.filter((c) => !seen.has(c.title) && seen.add(c.title)).slice(0, 4);
      outEl.innerHTML = `<div class="eyebrow" style="margin-bottom:6px">Live Recent Edits on Websim Wiki</div><div class="wsw-results">${uniq.map((c) => `<article class="wsw-art"><strong>${esc(c.title)}</strong><p>${esc(c.comment || `Edited by ${c.user || "contributor"}`)}</p><div class="wsw-art-acts"><a class="btn btn-sm btn-accent" href="#wiki/${esc(WEBSIM_WIKI.id)}/${esc(enc(c.title))}">Read article</a></div></article>`).join("")}</div>`;
    }).catch(() => {});
    $("#wsw-hub-search", view)?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const q = $("#wsw-hub-search input", view).value.trim();
      if (!q) return;
      outEl.dataset.searched = "1";
      outEl.innerHTML = `<p class="muted" style="margin:0">Searching Websim Wiki for “${esc(q)}”…</p>`;
      try {
        const res = await search(WEBSIM_WIKI, q);
        if (!outEl.isConnected) return;
        if (!res.results.length) {
          outEl.innerHTML = `<p class="muted" style="margin:0">No Websim Wiki articles matched “${esc(q)}”.</p>`;
          return;
        }
        outEl.innerHTML = `<div class="eyebrow" style="margin-bottom:6px">${res.total != null ? res.total.toLocaleString() : res.results.length} matches on Websim Wiki</div><div class="wsw-results">${res.results.slice(0, 6).map((r) => `<article class="wsw-art"><strong>${esc(r.title)}</strong><p>${esc(r.snippet || "Websim Wiki article")}</p><div class="wsw-art-acts"><a class="btn btn-sm btn-accent" href="#wiki/${esc(WEBSIM_WIKI.id)}/${esc(enc(r.title))}">Read in Kitsune</a></div></article>`).join("")}</div>`;
      } catch (err) {
        outEl.innerHTML = `<p class="muted" style="margin:0">${esc(err.message || "Could not reach Websim Wiki.")}</p>`;
      }
    });
    $("#wsw-hub-rand", view)?.addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      try {
        const t = await random(WEBSIM_WIKI);
        if (t) location.hash = `wiki/${WEBSIM_WIKI.id}/${enc(t)}`;
      } catch (err) {
        toast(err.message || "Couldn't load a random Websim Wiki page.");
        btn.disabled = false;
      }
    });
    $("#wsw-hub-pin", view)?.addEventListener("click", async (e) => {
      e.currentTarget.disabled = true;
      await addDiscoveredWiki(WEBSIM_WIKI).catch(() => {});
      toast("Pinned Websim Wiki to your wikis!");
      render(view, "wiki", []);
    });
  }

  let allSearchRun = 0;
  $("#wk-all", view).onsubmit = async (e) => {
    e.preventDefault();
    const text = $("#wk-all input", view).value.trim(); if (!text) return;
    const run = ++allSearchRun;
    const out = $("#wk-allres", view);
    out.innerHTML = `<div class="section-head" style="margin-top:16px"><h2 class="h2">Results for “${esc(text)}”</h2><button class="link-btn" type="button" id="wk-all-clear">Clear</button></div>`
      + wikis.map((w) => `<section class="section" style="margin-top:16px" data-w="${esc(w.id)}"><div class="section-head"><h3 class="h3"><a href="#wiki/${esc(w.id)}" style="color:inherit;text-decoration:none">${esc(w.name)}</a></h3><span class="muted" style="font-size:13px">Searching…</span></div><div class="list"></div></section>`).join("");
    $("#wk-all-clear", out).onclick = () => { allSearchRun++; out.innerHTML = ""; $("#wk-all input", view).value = ""; };
    let cursor = 0;
    const worker = async () => {
      while (cursor < wikis.length) {
      const w = wikis[cursor++];
      const sec = out.querySelector(`[data-w="${CSS.escape(w.id)}"]`);
      try {
        const d = await search(w, text);
        if (run !== allSearchRun || !sec?.isConnected) return;
        sec.querySelector(".muted").textContent = d.results.length ? `${d.total != null ? d.total.toLocaleString() : d.results.length} results` : "Nothing found";
        sec.querySelector(".list").innerHTML = d.results.slice(0, 4).map((r) => resultRow(w, r)).join("");
      } catch (err) { if (run === allSearchRun && sec?.isConnected) sec.querySelector(".muted").textContent = err.message; }
      }
    };
    await Promise.all(Array.from({ length: Math.min(4, wikis.length) }, worker));
  };

  // Wikipedia's daily feed: featured article, picture of the day, in the news, on this day, most read.
  const loadFeed = async (lang) => {
    try {
      const f = await featuredFeed(lang);
      const hero = $("#wk-today-hero", view);
      const el = $("#wk-today-in", view);
      if (!el || !hero) return;
      const thumb = (t) => t?.thumbnail?.source ? `<img src="${esc(t.thumbnail.source)}" alt="" loading="lazy" onerror="this.remove()">` : "";
      const strip = (h) => String(h || "").replace(/<[^>]+>/g, "");
      const heroes = [];
      if (f.tfa) {
        heroes.push(`<a class="panel wk-tfa" href="${wpLink(lang, f.tfa.titles.canonical)}">
          ${f.tfa.thumbnail?.source ? `<img src="${esc(f.tfa.thumbnail.source)}" alt="" loading="lazy" onerror="this.remove()">` : ""}
          <div><p class="eyebrow">Today's featured article</p><h3 class="h3">${esc(f.tfa.titles.normalized)}</h3>
          <p class="muted">${esc(f.tfa.extract || f.tfa.description || "")}</p></div></a>`);
      }
      if (f.image?.thumbnail?.source) {
        heroes.push(`<div class="panel wk-potd">
          <img src="${esc(f.image.thumbnail.source)}" alt="" loading="lazy" onerror="this.remove()">
          <div><p class="eyebrow">Picture of the day</p><p class="muted" style="margin:6px 0 0;font-size:13px">${esc(strip(f.image.description?.text || f.image.title || ""))}</p></div></div>`);
      }
      hero.innerHTML = heroes.length ? `<div class="wk-heroes">${heroes.join("")}</div>` : "";
      const cols = [];
      if (f.news?.length) cols.push(`<div class="panel"><h3 class="h3">In the news</h3><ul class="wk-feed">${f.news.slice(0, 4).map((n) => { const l = n.links?.[0]; return `<li>${l ? `<a href="${wpLink(lang, l.titles.canonical)}">${esc(strip(n.story))}</a>` : esc(strip(n.story))}</li>`; }).join("")}</ul></div>`);
      if (f.onthisday?.length) cols.push(`<div class="panel"><h3 class="h3">On this day</h3><ul class="wk-feed">${f.onthisday.slice(0, 5).map((o) => { const l = o.pages?.[0]; return `<li><span class="yr">${esc(o.year)}</span> ${l ? `<a href="${wpLink(lang, l.titles.canonical)}">${esc(o.text)}</a>` : esc(o.text)}</li>`; }).join("")}</ul></div>`);
      if (f.mostread?.articles?.length) cols.push(`<div class="panel"><h3 class="h3">Most read yesterday</h3><ol class="wk-feed wk-top">${f.mostread.articles.filter((a) => !/^(Main_Page|Special:)/.test(a.titles.canonical)).slice(0, 6).map((a) => `<li><a href="${wpLink(lang, a.titles.canonical)}">${thumb(a)}<span><strong>${esc(a.titles.normalized)}</strong><span class="muted">${esc(a.description || "")}</span></span></a></li>`).join("")}</ol></div>`);
      if (cols.length || heroes.length) { el.innerHTML = cols.join(""); $("#wk-today", view).hidden = false; }
    } catch {}
  };
  loadFeed(savedFeedLang);
  $("#wk-feed-langs", view)?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-flang]"); if (!b) return;
    const lang = b.dataset.flang;
    $$("#wk-feed-langs [data-flang]", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    kvSet("wikiFeedLang", lang);
    loadFeed(lang);
  });
}

const resultRow = (w, r) => `<a class="row" href="#wiki/${esc(w.id)}/${esc(enc(r.title))}" style="grid-template-columns:minmax(0,1fr) auto">
  <div class="row-main"><strong>${esc(r.title)}</strong><span class="sub" style="white-space:normal">${esc(r.snippet)}${r.snippet ? "…" : ""}</span></div><span class="muted" style="font-size:12px">${r.words ? plural(r.words, "word") : ""}</span></a>`;

async function wikiHome(view, w) {
  setCrumbs([["Wikis", "wiki"], [w.name, ""]]);
  const st = { q: "", offset: 0, tab: "explore", azPrefix: "", azNext: null };
  const recentHere = (await kvGet("wikiHistory", [])).filter((x) => x.wid === w.id).slice(0, 12);
  view.innerHTML = `
    <div class="page-head"><div><p class="eyebrow">${kindOf(w)} · ${esc((() => { try { return new URL(w.base).hostname; } catch { return w.base || ""; } })())}</p>
      <div style="display:flex;align-items:center;gap:12px">
        ${w.logo ? `<img src="${esc(w.logo)}" alt="" style="width:36px;height:36px;object-fit:contain;border-radius:6px" onerror="this.remove()">` : ""}
        <h1 class="h1" style="margin:0">${esc(w.name)}</h1></div>
      <div class="wk-stats muted" id="wh-stats"></div>
      <div class="linkgrid" style="margin-top:12px"><a class="btn btn-sm" href="#wiki/${esc(w.id)}/${esc(enc(w.main || "Main Page"))}">Main page</a><button class="btn btn-sm" type="button" id="wh-rand">${icon("star")}Random article</button><a class="btn btn-sm btn-ghost" href="${esc(w.base)}" target="_blank" rel="noopener">Open the site ↗</a></div></div>
      <div class="wk-searchbox">
        <form class="search" id="wh-form" role="search">${icon("search")}<input class="field" type="search" placeholder="Search ${esc(w.name)}" autocomplete="off" autofocus><button class="btn btn-accent">Search</button></form>
        <div class="wk-suggest" id="wh-suggest" hidden></div>
      </div></div>
    <p class="status" id="wh-s"></p><div class="list" id="wh-out"></div><div class="more"><button class="btn" type="button" id="wh-more" hidden>Load more</button></div>
    <section class="section" id="wh-tabs-sec">
      <div class="chips" id="wh-tabs" style="margin-bottom:16px">
        <button class="chip" type="button" data-tab="explore" aria-pressed="true">${icon("compass")}Explore</button>
        <button class="chip" type="button" data-tab="changes" aria-pressed="false">${icon("clock")}Recent changes</button>
        <button class="chip" type="button" data-tab="cats" aria-pressed="false">${icon("folder")}Categories</button>
        <button class="chip" type="button" data-tab="az" aria-pressed="false">${icon("list")}Browse A–Z</button>
      </div>
      <div id="wh-panel"></div>
    </section>`;

  // Live wiki statistics.
  wikiStats(w).then((s) => {
    const el = $("#wh-stats", view); if (!el || !s) return;
    const parts = [];
    if (s.articles != null) parts.push(plural(s.articles, "article"));
    if (s.edits != null) parts.push(plural(s.edits, "edit"));
    if (s.activeusers != null) parts.push(plural(s.activeusers, "active editor"));
    el.textContent = parts.join(" · ");
  }).catch(() => {});

  // Search + live type-ahead suggestions.
  const sugEl = $("#wh-suggest", view);
  const inputEl = $("#wh-form input", view);
  let searchRun = 0, searchBusy = false;
  const run = async (more = false) => {
    if (searchBusy || (more && st.offset == null)) return;
    const runId = more ? searchRun : ++searchRun;
    if (!more) { st.offset = 0; $("#wh-out", view).innerHTML = ""; $("#wh-more", view).hidden = true; }
    searchBusy = true;
    $("#wh-form button", view).disabled = true;
    $("#wh-more", view).disabled = true;
    if (sugEl) sugEl.hidden = true;
    const s = $("#wh-s", view); s.className = "status"; s.textContent = "Searching…";
    try {
      const d = await search(w, st.q, more ? st.offset : 0);
      if (runId !== searchRun) return;
      $("#wh-out", view).insertAdjacentHTML("beforeend", d.results.map((r) => resultRow(w, r)).join(""));
      s.textContent = d.results.length || more ? (d.total != null ? `${d.total.toLocaleString()} results` : "") : `Nothing on ${w.name} for “${st.q}”.`;
      st.offset = d.next; $("#wh-more", view).hidden = d.next == null;
    } catch (e) { if (runId === searchRun) { s.className = "status err"; s.textContent = e.message; } }
    finally {
      if (runId === searchRun) {
        searchBusy = false;
        $("#wh-form button", view).disabled = false;
        $("#wh-more", view).disabled = false;
      }
    }
  };
  const fetchSug = debounce(async () => {
    const val = inputEl.value.trim();
    if (val.length < 2) { sugEl.hidden = true; return; }
    try {
      const items = await suggest(w, val, 7);
      if (!items.length || inputEl.value.trim() !== val) { sugEl.hidden = true; return; }
      sugEl.innerHTML = items.map((it) => `<a href="#wiki/${esc(w.id)}/${esc(enc(it.title))}"><strong>${esc(it.title)}</strong>${it.desc ? `<span class="muted">${esc(it.desc)}</span>` : ""}</a>`).join("");
      sugEl.hidden = false;
    } catch { sugEl.hidden = true; }
  }, 220);
  inputEl.addEventListener("input", fetchSug);
  inputEl.addEventListener("keydown", (e) => { if (e.key === "Escape") sugEl.hidden = true; });
  view.addEventListener("click", (e) => { if (!e.target.closest(".wk-searchbox")) sugEl.hidden = true; });

  $("#wh-form", view).onsubmit = (e) => { e.preventDefault(); st.q = inputEl.value.trim(); if (st.q) run(); };
  $("#wh-more", view).onclick = () => run(true);
  $("#wh-rand", view).onclick = async () => { try { const t = await random(w); if (t) location.hash = `wiki/${w.id}/${enc(t)}`; } catch (e) { toast(e.message); } };

  // Explore / Recent changes / Browse A-Z tabs.
  const panel = $("#wh-panel", view);
  const drawExplore = async () => {
    panel.innerHTML = `
      <div class="section-head"><h3 class="h3">Random picks</h3><button class="btn btn-sm" type="button" id="wh-shuffle">${icon("spark")}Shuffle</button></div>
      <div class="wk-picks" id="wh-picks"><p class="muted">Loading picks…</p></div>
      ${recentHere.length ? `<div class="section-head" style="margin-top:24px"><h3 class="h3">Recently read on ${esc(w.name)}</h3></div>
        <div class="chips">${recentHere.map((h) => `<a class="chip" href="#wiki/${esc(w.id)}/${esc(enc(h.title))}">${esc(h.title)}</a>`).join("")}</div>` : ""}`;
    const loadPicks = async () => {
      const el = $("#wh-picks", panel); if (!el) return;
      try {
        const titles = await randomMany(w, 6);
        el.innerHTML = titles.map((t) => `<a class="panel wk-pick" href="#wiki/${esc(w.id)}/${esc(enc(t))}"><strong>${esc(t)}</strong><span class="muted">Read article →</span></a>`).join("") || `<p class="muted">No random articles returned.</p>`;
      } catch (e) { el.innerHTML = `<p class="muted">${esc(e.message)}</p>`; }
    };
    $("#wh-shuffle", panel).onclick = loadPicks;
    loadPicks();
  };

  const drawChanges = async () => {
    panel.innerHTML = `<div class="section-head"><h3 class="h3">Recent edits</h3><button class="btn btn-sm" type="button" id="wh-rc-refresh">Refresh</button></div><div class="list" id="wh-rc-list"><p class="muted">Loading recent changes…</p></div>`;
    const loadRc = async () => {
      const el = $("#wh-rc-list", panel); if (!el) return;
      try {
        const items = await recentChanges(w, 15);
        el.innerHTML = items.map((c) => {
          const sign = c.delta > 0 ? `+${c.delta}` : String(c.delta);
          return `<a class="row" href="#wiki/${esc(w.id)}/${esc(enc(c.title))}" style="grid-template-columns:minmax(0,1fr) auto">
            <div class="row-main"><strong>${esc(c.title)}</strong>
              <span class="sub" style="white-space:normal">${c.type === "new" ? "New page" : "Edited"} by ${esc(c.user || "contributor")}${c.comment ? ` · ${esc(c.comment)}` : ""}</span></div>
            <span class="muted" style="font-size:12px;text-align:right">${timeAgo(c.at)}<br>${esc(sign)} B</span></a>`;
        }).join("") || `<p class="muted">No recent changes available.</p>`;
      } catch (e) { el.innerHTML = `<p class="muted">${esc(e.message)}</p>`; }
    };
    $("#wh-rc-refresh", panel).onclick = loadRc;
    loadRc();
  };

  const drawAZ = () => {
    let azRun = 0, azBusy = false;
    panel.innerHTML = `
      <form style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px" id="wh-az-form">
        <input class="field" id="wh-az-in" value="${esc(st.azPrefix)}" placeholder="Starts with… (e.g. A, Dragon, Chapter)" style="flex:1 1 240px">
        <button class="btn btn-accent">Browse</button>
      </form>
      <div class="wk-cat" id="wh-az-out"></div>
      <div class="more"><button class="btn" type="button" id="wh-az-more" hidden>Load more</button></div>`;
    const loadAz = async (more = false) => {
      if (more && (azBusy || !st.azNext)) return;
      if (!more) azBusy = false;
      const runId = more ? azRun : ++azRun;
      azBusy = true;
      $("#wh-az-more", panel).disabled = true;
      if (!more) { st.azNext = null; $("#wh-az-out", panel).innerHTML = `<p class="muted">Loading…</p>`; }
      try {
        const d = await allPages(w, st.azPrefix, more ? st.azNext : null, 45);
        if (runId !== azRun) return;
        if (!more) $("#wh-az-out", panel).innerHTML = "";
        if (d.pages.length) $("#wh-az-out", panel).insertAdjacentHTML("beforeend", d.pages.map((t) => `<a href="#wiki/${esc(w.id)}/${esc(enc(t))}">${esc(t)}</a>`).join(""));
        else if (!more) $("#wh-az-out", panel).innerHTML = `<p class="muted">No matching pages.</p>`;
        st.azNext = d.next;
        $("#wh-az-more", panel).hidden = !d.next;
      } catch (e) { if (runId === azRun) { if (!more) $("#wh-az-out", panel).innerHTML = ""; $("#wh-az-out", panel).insertAdjacentHTML("beforeend", `<p class="muted">${esc(e.message)}</p>`); } }
      finally { if (runId === azRun) { azBusy = false; $("#wh-az-more", panel).disabled = false; } }
    };
    $("#wh-az-form", panel).onsubmit = (e) => { e.preventDefault(); st.azPrefix = $("#wh-az-in", panel).value.trim(); loadAz(false); };
    $("#wh-az-more", panel).onclick = () => loadAz(true);
    loadAz(false);
  };

  const drawCats = () => {
    let catPrefix = "", catNext = null, catRun = 0, catBusy = false;
    panel.innerHTML = `
      <form style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px" id="wh-cat-form">
        <input class="field" id="wh-cat-in" placeholder="Category starts with… (e.g. Characters, Science)" style="flex:1 1 240px">
        <button class="btn btn-accent">Filter</button>
      </form>
      <div class="wk-cat" id="wh-cat-out"></div>
      <div class="more"><button class="btn" type="button" id="wh-cat-more" hidden>Load more</button></div>`;
    const loadCats = async (more = false) => {
      if (more && (catBusy || !catNext)) return;
      if (!more) catBusy = false;
      const runId = more ? catRun : ++catRun;
      catBusy = true;
      $("#wh-cat-more", panel).disabled = true;
      if (!more) { catNext = null; $("#wh-cat-out", panel).innerHTML = `<p class="muted">Loading…</p>`; }
      try {
        const d = await allCategories(w, catPrefix, more ? catNext : null, 45);
        if (runId !== catRun) return;
        if (!more) $("#wh-cat-out", panel).innerHTML = "";
        if (d.cats.length) $("#wh-cat-out", panel).insertAdjacentHTML("beforeend", d.cats.map((c) => `<a href="#wiki/${esc(w.id)}/${esc(enc("Category:" + c.name))}">${esc(c.name)} <span class="wk-cat-count">(${c.pages})</span></a>`).join(""));
        else if (!more) $("#wh-cat-out", panel).innerHTML = `<p class="muted">No matching categories.</p>`;
        catNext = d.next;
        $("#wh-cat-more", panel).hidden = !d.next;
      } catch (e) { if (runId === catRun) { if (!more) $("#wh-cat-out", panel).innerHTML = ""; $("#wh-cat-out", panel).insertAdjacentHTML("beforeend", `<p class="muted">${esc(e.message)}</p>`); } }
      finally { if (runId === catRun) { catBusy = false; $("#wh-cat-more", panel).disabled = false; } }
    };
    $("#wh-cat-form", panel).onsubmit = (e) => { e.preventDefault(); catPrefix = $("#wh-cat-in", panel).value.trim(); loadCats(false); };
    $("#wh-cat-more", panel).onclick = () => loadCats(true);
    loadCats(false);
  };

  const showTab = (tab) => {
    st.tab = tab;
    $$("#wh-tabs [data-tab]", view).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tab === tab)));
    if (tab === "explore") drawExplore();
    else if (tab === "changes") drawChanges();
    else if (tab === "cats") drawCats();
    else drawAZ();
  };
  $("#wh-tabs", view).addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]"); if (b) showTab(b.dataset.tab);
  });
  showTab("explore");
}

// A category: its pages and subcategories.
async function categoryView(view, w, title) {
  const name = title.replace(/^[^:]+:/, "");
  setCrumbs([["Wikis", "wiki"], [w.name, "wiki/" + w.id], [name, ""]]);
  view.innerHTML = `<div class="page-head"><div><p class="eyebrow">${esc(w.name)} · Category</p><h1 class="h1">${esc(name)}</h1></div>
    <input class="field" id="wc-filter" type="search" placeholder="Filter in this category…" style="flex:0 1 240px"></div>
    <p class="status" id="wc-s">Loading…</p><div class="chips" id="wc-subs" style="margin-bottom:16px"></div><div class="wk-cat" id="wc-out"></div><div class="more"><button class="btn" type="button" id="wc-more" hidden>Load more</button></div>`;
  let next = null, loading = false, run = 0;
  const applyFilter = () => {
    const q = ($("#wc-filter", view)?.value || "").trim().toLowerCase();
    for (const el of $$("#wc-subs a, #wc-out a", view)) el.hidden = !!q && !el.textContent.toLowerCase().includes(q);
  };
  $("#wc-filter", view).addEventListener("input", applyFilter);
  const load = async (reset = false) => {
    if (loading) return;
    loading = true;
    const currentRun = reset ? ++run : run;
    $("#wc-more", view).disabled = true;
    if (reset) { next = null; $("#wc-subs", view).innerHTML = ""; $("#wc-out", view).innerHTML = ""; $("#wc-s", view).className = "status"; $("#wc-s", view).textContent = "Loading…"; }
    try {
      const d = await category(w, title, next);
      if (currentRun !== run) return;
      $("#wc-subs", view).insertAdjacentHTML("beforeend", d.subcats.map((c) => `<a class="chip" href="#wiki/${esc(w.id)}/${esc(enc("Category:" + c))}">${icon("folder")}${esc(c)}</a>`).join(""));
      $("#wc-out", view).insertAdjacentHTML("beforeend", d.pages.map((t) => `<a href="#wiki/${esc(w.id)}/${esc(enc(t))}">${esc(t)}</a>`).join(""));
      const n = $$("#wc-out a", view).length;
      $("#wc-s", view).textContent = n || d.subcats.length ? `${plural(n, "article")}${d.next ? " so far" : ""}` : "This category is empty.";
      next = d.next; $("#wc-more", view).hidden = !next;
      applyFilter();
    } catch (e) { if (currentRun === run) { $("#wc-s", view).className = "status err"; $("#wc-s", view).textContent = e.message; } }
    finally { if (currentRun === run) { loading = false; $("#wc-more", view).disabled = false; } }
  };
  $("#wc-more", view).onclick = load;
  load();
}

let speaking = null;
function stopSpeaking() { if (speaking) { speechSynthesis.cancel(); speaking = null; } }

async function article(view, w, title) {
  stopSpeaking();
  setCrumbs([["Wikis", "wiki"], [w.name, "wiki/" + w.id], [title, ""]]);
  view.innerHTML = `<p class="status">Loading “${esc(title)}” from ${esc(w.name)}…</p>`;
  let a;
  try { a = await page(w, title); } catch (e) {
    // Not an exact title: open the best search match instead.
    try { const d = await search(w, title); if (d.results[0] && d.results[0].title !== title) { location.replace("#wiki/" + w.id + "/" + enc(d.results[0].title)); return; } } catch {}
    view.innerHTML = emptyState("This article didn't load.", e.message, `<a class="btn" href="#wiki/${esc(w.id)}">Back to ${esc(w.name)}</a>`); return;
  }
  setCrumbs([["Wikis", "wiki"], [w.name, "wiki/" + w.id], [a.title, ""]]);
  remember(w, a.resolved);
  pushTrail(w, a.resolved);
  const [bookmarks, prefs, notesMap] = await Promise.all([
    getBookmarks(),
    kvGet("wikiPrefs", { size: 17, sans: false }),
    kvGet("wikiNotes", {}),
  ]);
  const noteKey = `${w.id}|${a.resolved}`;
  const existingNote = notesMap?.[noteKey]?.text || "";
  let starred = bookmarks.some((x) => x.wid === w.id && x.title === a.resolved);
  const saveId = `wk-${w.id}-${a.resolved}`.slice(0, 140);
  const words = a.text.split(/\s+/).length;
  const tocLinks = a.sections.map((s) => `<a href="#" data-anchor="${esc(s.anchor)}">${esc(s.title)}</a>`).join("");

  view.innerHTML = `
    <div class="wiki-layout">
      <article class="wiki-article">
        ${trail.length > 1 ? `<nav class="wk-trail" aria-label="Reading trail">${trail.map((t, i) => i === trail.length - 1 ? `<span class="wk-trail-cur">${esc(t.title)}</span>` : `<a href="#wiki/${esc(t.wid)}/${esc(enc(t.title))}">${esc(t.title)}</a>`).join(`<span class="muted">›</span>`)}</nav>` : ""}
        <p class="eyebrow">${esc(w.name)} · ${Math.max(1, Math.round(words / 230))} min read</p><h1 class="h1" style="margin-bottom:14px">${esc(a.title)}</h1>
        <div class="linkgrid" style="margin-bottom:16px">
          <button class="btn btn-sm btn-accent" type="button" id="wa-save">${icon("plus")}${getItem(saveId) ? "Open in reader" : "Save to library"}</button>
          <button class="btn btn-sm" type="button" id="wa-star" aria-pressed="${starred}">${icon("star")}${starred ? "Bookmarked" : "Bookmark"}</button>
          <button class="btn btn-sm" type="button" id="wa-notes-btn" aria-pressed="${!!existingNote}">${icon("edit")}${existingNote ? "Notes ●" : "Notes"}</button>
          ${"speechSynthesis" in window ? `<button class="btn btn-sm" type="button" id="wa-speak">${icon("play")}Read aloud</button>` : ""}
          ${a.langs.length ? `<button class="btn btn-sm" type="button" id="wa-lang">${icon("globe")}${plural(a.langs.length, "language")}</button>` : ""}
          <button class="btn btn-sm" type="button" id="wa-find-btn">${icon("search")}Find</button>
          <button class="btn btn-sm" type="button" id="wa-rand">${icon("spark")}Random</button>
          <button class="btn btn-sm" type="button" id="wa-quiz">${icon("star")}Quiz me</button>
          <button class="btn btn-sm" type="button" id="wa-card">${icon("share")}Share Card</button>
          <button class="btn btn-sm btn-ghost" type="button" id="wa-share">${icon("link")}Copy link</button>
          <a class="btn btn-sm btn-ghost" href="${esc(a.url)}" target="_blank" rel="noopener">Original ↗</a>
          <button class="icon-btn" type="button" id="wa-more" aria-label="More options">${icon("more")}</button>
        </div>
        <div class="wk-notes panel" id="wa-notes" hidden>
          <div class="section-head" style="margin-bottom:8px"><h3 class="h3" style="margin:0">Your notes</h3><span class="muted" id="wa-notes-st" style="font-size:12px">Saved locally</span></div>
          <textarea class="field" id="wa-notes-in" rows="4" placeholder="Jot down notes, theories, or quotes from ${esc(a.title)}…" style="width:100%">${esc(existingNote)}</textarea>
          <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px">
            <button class="btn btn-sm btn-ghost" type="button" id="wa-notes-clear">Clear</button>
            <button class="btn btn-sm btn-accent" type="button" id="wa-notes-save">Save note</button>
          </div>
        </div>
        <div class="wk-find" id="wa-findbar" hidden>
          <input class="field" id="wa-find-in" type="search" placeholder="Find in article…">
          <span class="muted" id="wa-find-cnt"></span>
          <button class="btn btn-sm" type="button" id="wa-find-prev">Prev</button>
          <button class="btn btn-sm" type="button" id="wa-find-next">Next</button>
          <button class="icon-btn" type="button" id="wa-find-close" aria-label="Close find">${icon("x")}</button>
        </div>
        ${a.sections.length > 2 ? `<details class="wk-toc-inline"><summary>Contents (${a.sections.length})</summary><nav>${tocLinks}</nav></details>` : ""}
        <div class="wiki-body${prefs.sans ? " wk-sans" : ""}" id="wa-body" style="--wk-size:${prefs.size || 17}px">${a.html}</div>
        ${a.categories.length ? `<div class="wk-cats"><span class="muted">Categories</span>${a.categories.slice(0, 24).map((c) => `<a class="chip" href="#wiki/${esc(w.id)}/${esc(enc("Category:" + c))}">${esc(c)}</a>`).join("")}</div>` : ""}
        <details class="wk-backlinks" id="wa-backlinks"><summary>What links here</summary><div class="chips" id="wa-bl-list"><span class="muted">Open to load…</span></div></details>
        <footer class="wiki-credit">From <a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(w.name)}</a>, written by its contributors (<a href="${esc(a.url)}?action=history" target="_blank" rel="noopener">history</a>).
          ${w.license ? `Text available under ${w.licenseUrl ? `<a href="${esc(w.licenseUrl)}" target="_blank" rel="noopener">${esc(w.license)}</a>` : esc(w.license)}.` : ""}</footer>
      </article>
      ${a.sections.length > 2 ? `<nav class="wiki-toc" aria-label="Contents"><h4>Contents</h4>${tocLinks}<a href="#" data-top="1" class="wk-top-btn">↑ Back to top</a></nav>` : ""}
    </div>`;

  const bodyEl = $("#wa-body", view);

  // Personal notes on this article.
  const notesBox = $("#wa-notes", view);
  const notesBtn = $("#wa-notes-btn", view);
  const notesIn = $("#wa-notes-in", view);
  notesBtn.onclick = () => {
    notesBox.hidden = !notesBox.hidden;
    if (!notesBox.hidden) notesIn.focus();
  };
  const saveNote = async (text) => {
    const map = { ...(await kvGet("wikiNotes", {})) };
    const clean = text.trim();
    if (clean) map[noteKey] = { wid: w.id, wiki: w.name, title: a.resolved, text: clean, updated: Date.now() };
    else delete map[noteKey];
    await kvSet("wikiNotes", map);
    notesBtn.setAttribute("aria-pressed", String(!!clean));
    notesBtn.innerHTML = `${icon("edit")}${clean ? "Notes ●" : "Notes"}`;
    $("#wa-notes-st", view).textContent = clean ? "Saved" : "Cleared";
  };
  $("#wa-notes-save", view).onclick = () => saveNote(notesIn.value);
  $("#wa-notes-clear", view).onclick = () => { notesIn.value = ""; saveNote(""); };

  // Selection quick-search pill inside the article body.
  let selPill = null;
  const hideSel = () => { selPill?.remove(); selPill = null; };
  bodyEl.addEventListener("mouseup", () => {
    setTimeout(() => {
      hideSel();
      const sel = window.getSelection();
      const q = sel?.toString().trim();
      if (!q || q.length < 2 || q.length > 64 || !sel.rangeCount) return;
      const range = sel.getRangeAt(0);
      if (!bodyEl.contains(range.commonAncestorContainer)) return;
      const rect = range.getBoundingClientRect();
      selPill = document.createElement("button");
      selPill.type = "button";
      selPill.className = "btn btn-sm btn-accent wk-selpill";
      selPill.innerHTML = `${icon("search")}Search “${esc(q.slice(0, 22))}${q.length > 22 ? "…" : ""}”`;
      document.body.append(selPill);
      selPill.style.top = `${Math.max(12, rect.top - selPill.offsetHeight - 8)}px`;
      selPill.style.left = `${Math.max(12, Math.min(window.innerWidth - selPill.offsetWidth - 12, rect.left))}px`;
      selPill.onmousedown = (ev) => ev.preventDefault();
      selPill.onclick = async () => {
        hideSel();
        const sm = modal({ title: `Search ${w.name} for “${q}”`, wide: true, body: `<p class="muted">Searching…</p>` });
        try {
          const d = await search(w, q);
          $(".modal-body", sm.root).innerHTML = d.results.length
            ? `<div class="list">${d.results.slice(0, 8).map((r) => resultRow(w, r)).join("")}</div>`
            : `<p class="muted">Nothing on ${esc(w.name)} for “${esc(q)}”.</p>`;
          $(".modal-body", sm.root).addEventListener("click", (ev) => { if (ev.target.closest("a")) sm.close(); });
        } catch (err) { $(".modal-body", sm.root).innerHTML = `<p class="status err">${esc(err.message)}</p>`; }
      };
    }, 10);
  });
  document.addEventListener("mousedown", (e) => { if (selPill && e.target !== selPill && !selPill.contains(e.target)) hideSel(); });
  window.addEventListener("hashchange", hideSel, { once: true });
  const applyPrefs = () => {
    bodyEl.style.setProperty("--wk-size", `${prefs.size}px`);
    bodyEl.classList.toggle("wk-sans", !!prefs.sans);
    kvSet("wikiPrefs", prefs);
  };

  // Reading progress bar + scroll position memory.
  const progBar = document.createElement("div");
  progBar.className = "wk-progress";
  document.body.append(progBar);
  const scrollKey = `kitsune.wk.scroll.${w.id}::${a.resolved}`;
  let savedY = 0; try { savedY = Number(sessionStorage.getItem(scrollKey) || 0); } catch {}
  if (savedY > 120) requestAnimationFrame(() => window.scrollTo(0, savedY));
  const onProg = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progBar.style.width = max > 0 ? `${Math.min(100, Math.max(0, (window.scrollY / max) * 100))}%` : "0%";
    try { sessionStorage.setItem(scrollKey, String(Math.round(window.scrollY))); } catch {}
  };
  window.addEventListener("scroll", onProg, { passive: true });
  onProg();
  window.addEventListener("hashchange", () => {
    window.removeEventListener("scroll", onProg);
    progBar.remove();
  }, { once: true });

  // More menu: typography, gallery, revision history, Markdown export, citation, print.
  const imgs = $$("img", bodyEl).filter((im) => !/\.svg$/i.test(im.src) && (im.naturalWidth === 0 || im.naturalWidth > 32));
  $("#wa-more", view).addEventListener("click", (e) => {
    menu(e.currentTarget, [
      { label: `Text size: ${prefs.size}px (Larger +)`, run: () => { prefs.size = Math.min(24, (prefs.size || 17) + 1); applyPrefs(); } },
      { label: `Text size: ${prefs.size}px (Smaller −)`, run: () => { prefs.size = Math.max(13, (prefs.size || 17) - 1); applyPrefs(); } },
      { label: prefs.sans ? "Use serif font" : "Use sans-serif font", run: () => { prefs.sans = !prefs.sans; applyPrefs(); } },
      ...(imgs.length ? [{ label: `Images in article (${imgs.length})`, run: () => {
        const gm = modal({
          title: `Images · ${a.title}`,
          wide: true,
          body: `<div class="wk-gallery">${imgs.map((im, i) => `<button type="button" class="wk-gal-item" data-gi="${i}"><img src="${esc(im.src)}" alt="${esc(im.alt || "")}" loading="lazy"></button>`).join("")}</div>`,
        });
        $(".wk-gallery", gm.root).addEventListener("click", (ev) => {
          const b = ev.target.closest("[data-gi]"); if (!b) return;
          const im = imgs[Number(b.dataset.gi)];
          const cap = im.closest("figure, .thumb")?.querySelector("figcaption, .thumbcaption")?.textContent?.trim() || im.alt || "";
          modal({ title: a.title, wide: true, body: `<div class="wk-lightbox"><img src="${esc(im.src)}" alt="${esc(im.alt || "")}">${cap ? `<p class="muted">${esc(cap)}</p>` : ""}</div>` });
        });
      } }] : []),
      { label: "Revision history", run: async () => {
        const rm = modal({ title: `History · ${a.title}`, wide: true, body: `<p class="muted">Loading recent revisions…</p>` });
        try {
          const revs = await revisions(w, a.resolved, 15);
          $(".modal-body", rm.root).innerHTML = revs.length
            ? `<div class="list">${revs.map((rv) => `<div class="row" style="grid-template-columns:minmax(0,1fr) auto"><div class="row-main"><strong>${esc(rv.user)}</strong><span class="sub" style="white-space:normal">${esc(rv.comment || "No edit summary")}</span></div><span class="muted" style="font-size:12px;text-align:right">${timeAgo(rv.at)}<br>${Number(rv.size).toLocaleString()} B</span></div>`).join("")}</div>`
            : `<p class="muted">No revision history available.</p>`;
        } catch (err) { $(".modal-body", rm.root).innerHTML = `<p class="status err">${esc(err.message)}</p>`; }
      } },
      { label: "Download Markdown (.md)", run: () => {
        const md = htmlToMarkdown(bodyEl, a.title, a.url);
        const dl = document.createElement("a");
        dl.href = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
        dl.download = `${a.resolved.replace(/[^\w\-]+/g, "_")}.md`;
        dl.click(); URL.revokeObjectURL(dl.href);
      } },
      { label: "Copy citation", run: async () => {
        const cit = `“${a.title}.” ${w.name}. Accessed ${new Date().toISOString().slice(0, 10)}. ${a.url}`;
        try { await navigator.clipboard.writeText(cit); toast("Citation copied."); } catch { toast(cit); }
      } },
      { label: "Print / Save PDF", run: () => window.print() },
    ]);
  });

  // Generate a 1080x1080 shareable PNG Knowledge Card for this wiki article.
  $("#wa-card", view)?.addEventListener("click", async () => {
    const W = 1080, H = 1080, P = 82;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d");
    const isWebSim = w.id === WEBSIM_WIKI.id;
    const bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, isWebSim ? "#121036" : "#14182e");
    bg.addColorStop(0.55, isWebSim ? "#1f1244" : "#1c1f3a");
    bg.addColorStop(1, "#0b0d1a");
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    const glow = g.createRadialGradient(W - 180, 180, 20, W - 180, 180, 420);
    glow.addColorStop(0, isWebSim ? "rgba(94,230,255,0.28)" : "rgba(242,160,63,0.24)");
    glow.addColorStop(1, "transparent");
    g.fillStyle = glow;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = isWebSim ? "rgba(94,230,255,0.38)" : "rgba(255,255,255,0.16)";
    g.lineWidth = 3;
    g.strokeRect(36, 36, W - 72, H - 72);
    g.fillStyle = isWebSim ? "#6be8ff" : "#f5b942";
    g.font = '600 26px "IBM Plex Mono", monospace';
    g.fillText(`${w.name.toUpperCase()} · ${Math.max(1, Math.round(words / 230))} MIN READ`, P, P + 40);
    g.fillStyle = "#f7f6ff";
    g.font = '700 66px "Fraunces", Georgia, serif';
    const wrap = (text, maxW, maxLines) => {
      const out = [];
      let cur = "";
      for (const word of String(text || "").split(/\s+/)) {
        const test = cur ? `${cur} ${word}` : word;
        if (g.measureText(test).width > maxW && cur) {
          out.push(cur);
          cur = word;
          if (out.length >= maxLines) break;
        } else cur = test;
      }
      if (cur && out.length < maxLines) out.push(cur);
      return out;
    };
    const titleLines = wrap(a.title, W - P * 2, 3);
    let y = P + 135;
    for (const line of titleLines) { g.fillText(line, P, y); y += 78; }
    y += 24;
    g.fillStyle = "rgba(232,234,255,0.84)";
    g.font = '400 32px "Inter", system-ui, sans-serif';
    const lead = a.text.replace(/\s+/g, " ").trim().slice(0, 420);
    const bodyLines = wrap(lead, W - P * 2, 7);
    for (const line of bodyLines) { g.fillText(line, P, y); y += 48; }
    g.fillStyle = "rgba(255,255,255,0.52)";
    g.font = '500 24px "IBM Plex Mono", monospace';
    g.fillText("READ IN KITSUNE · WIKI KNOWLEDGE CARD", P, H - P);
    const blob = await new Promise((res) => c.toBlob(res, "image/png"));
    if (!blob) return;
    const file = new File([blob], `${a.resolved.replace(/[^\w\-]+/g, "_")}-card.png`, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: a.title, text: `${a.title} — ${w.name}` }); return; } catch {}
    }
    const url = URL.createObjectURL(blob);
    const dl = document.createElement("a");
    dl.href = url; dl.download = file.name; dl.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast("Wiki Knowledge Card saved as PNG!");
  });

  // Interactive 3-question article quiz generated from the live page's sections, links & categories.
  $("#wa-quiz", view)?.addEventListener("click", async () => {
    const pickOther = (real, pool) => {
      const decoys = pool.filter((x) => x && x !== real);
      const out = [real];
      while (out.length < 3 && decoys.length) {
        const idx = Math.floor(Math.random() * decoys.length);
        out.push(decoys.splice(idx, 1)[0]);
      }
      while (out.length < 3) out.push(["Overview", "External Links", "Unlisted Lore"][out.length % 3]);
      return out.sort(() => Math.random() - 0.5);
    };
    const qs = [];
    if (a.sections.length) {
      const sec = a.sections[Math.floor(Math.random() * a.sections.length)].title;
      qs.push({
        q: `Which of these is a real section in “${a.title}”?`,
        ans: sec,
        opts: pickOther(sec, ["Early History & Origins", "Reception & Legacy", "Production Notes", "Gallery & Trivia", "Technical Specs"]),
      });
    }
    if (a.categories.length) {
      const cat = a.categories[0];
      qs.push({
        q: `Which category does ${w.name} file “${a.title}” under?`,
        ans: cat,
        opts: pickOther(cat, ["Stub Articles", "Disambiguation Pages", "Archived Drafts", "Featured Lists"]),
      });
    }
    const readMin = Math.max(1, Math.round(words / 230));
    const bucket = readMin <= 2 ? "1–2 min quick read" : readMin <= 6 ? "3–6 min medium read" : "7+ min deep dive";
    qs.push({
      q: `Roughly how long is “${a.title}” (${words.toLocaleString()} words)?`,
      ans: bucket,
      opts: ["1–2 min quick read", "3–6 min medium read", "7+ min deep dive"],
    });

    const qm = modal({
      title: `Wiki Quiz · ${a.title}`,
      wide: true,
      body: `<div class="wk-quiz-list">${qs.map((item, qi) => `<div class="wk-quiz-q" data-qi="${qi}">
        <strong>${qi + 1}. ${esc(item.q)}</strong>
        <div class="wk-quiz-opts">${item.opts.map((opt) => `<button type="button" class="btn btn-sm" data-qopt="${esc(opt)}">${esc(opt)}</button>`).join("")}</div>
      </div>`).join("")}</div><p class="status" id="wk-quiz-st" style="margin-top:12px">Answer all ${qs.length} questions to earn +25 Koban!</p>`,
    });
    let solved = 0, correct = 0;
    const answered = new Set();
    qm.root.addEventListener("click", async (ev) => {
      const btn = ev.target.closest("[data-qopt]");
      if (!btn) return;
      const box = btn.closest("[data-qi]");
      const qi = Number(box.dataset.qi);
      if (answered.has(qi)) return;
      answered.add(qi);
      solved++;
      const ok = btn.dataset.qopt === qs[qi].ans;
      if (ok) { correct++; btn.classList.add("btn-accent"); }
      else {
        btn.style.borderColor = "var(--bad)";
        box.querySelectorAll("[data-qopt]").forEach((b) => { if (b.dataset.qopt === qs[qi].ans) b.classList.add("btn-accent"); });
      }
      box.querySelectorAll("[data-qopt]").forEach((b) => { b.disabled = true; });
      if (solved === qs.length) {
        const stEl = $("#wk-quiz-st", qm.root);
        if (correct >= 2) {
          const { earnCurrency } = await import("../currency.js");
          await earnCurrency(25, `Wiki Quiz: ${a.title}`, { silent: true }).catch(() => {});
          stEl.className = "status ok";
          stEl.textContent = `Nice! ${correct}/${qs.length} correct · +25 🪙 Koban earned!`;
        } else {
          stEl.textContent = `Scored ${correct}/${qs.length}. Read a bit more and try another article!`;
        }
      }
    });
  });

  // Image lightbox for article images not wrapped in a wiki link.
  view.addEventListener("click", (e) => {
    const l = e.target.closest("[data-wiki]"); if (l) { e.preventDefault(); location.hash = `wiki/${w.id}/${enc(l.dataset.wiki)}`; return; }
    const img = e.target.closest("#wa-body img");
    if (img && !e.target.closest("a[data-wiki]")) {
      e.preventDefault();
      const cap = img.closest("figure, .thumb")?.querySelector("figcaption, .thumbcaption")?.textContent?.trim() || img.alt || "";
      modal({
        title: a.title,
        wide: true,
        body: `<div class="wk-lightbox"><img src="${esc(img.src)}" alt="${esc(img.alt || "")}">${cap ? `<p class="muted">${esc(cap)}</p>` : ""}</div>`,
      });
      return;
    }
    const topBtn = e.target.closest("[data-top]"); if (topBtn) { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    const t = e.target.closest("[data-anchor]");
    if (t) { e.preventDefault(); document.getElementById(t.dataset.anchor)?.scrollIntoView({ block: "start", behavior: "smooth" }); }
    const h = e.target.closest("#wa-body a[href^='#']:not([data-wiki])");
    if (h) { e.preventDefault(); const rawId = h.getAttribute("href").slice(1); let id = rawId; try { id = decodeURIComponent(rawId); } catch {} document.getElementById(id)?.scrollIntoView({ block: "start" }); }
  });

  // Hover link previews for internal [data-wiki] links.
  let hoverCard = null, hoverTimer = null;
  const hideHover = () => { clearTimeout(hoverTimer); hoverCard?.remove(); hoverCard = null; };
  bodyEl.addEventListener("mouseover", (e) => {
    const aEl = e.target.closest("a[data-wiki]");
    if (!aEl || /^Category:/i.test(aEl.dataset.wiki)) return;
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(async () => {
      try {
        const p = await preview(w, aEl.dataset.wiki);
        if (!p || !p.extract) return;
        hideHover();
        hoverCard = document.createElement("div");
        hoverCard.className = "wk-hover";
        hoverCard.innerHTML = `${p.thumb ? `<img src="${esc(p.thumb)}" alt="" onerror="this.remove()">` : ""}
          <div><strong>${esc(p.title)}</strong><p>${esc(p.extract)}</p></div>`;
        document.body.append(hoverCard);
        const r = aEl.getBoundingClientRect();
        const top = Math.min(window.innerHeight - hoverCard.offsetHeight - 12, r.bottom + 8);
        const left = Math.max(12, Math.min(window.innerWidth - hoverCard.offsetWidth - 12, r.left));
        hoverCard.style.top = `${Math.max(12, top)}px`;
        hoverCard.style.left = `${left}px`;
      } catch {}
    }, 300);
  });
  bodyEl.addEventListener("mouseout", (e) => {
    if (e.target.closest("a[data-wiki]")) hideHover();
  });
  window.addEventListener("hashchange", hideHover, { once: true });

  // Keyboard shortcuts on article view: / = find, r = random, b = bookmark.
  const onKey = (e) => {
    if (!view.isConnected) { document.removeEventListener("keydown", onKey); return; }
    if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector(".modal") || (document.getElementById("reader") && !document.getElementById("reader").hidden) || (document.getElementById("book") && !document.getElementById("book").hidden) || e.target?.closest?.("input, textarea, select, [contenteditable]")) return;
    if (e.key === "/") { e.preventDefault(); $("#wa-find-btn", view)?.click(); }
    else if (e.key === "r") { $("#wa-rand", view)?.click(); }
    else if (e.key === "b") { $("#wa-star", view)?.click(); }
  };
  document.addEventListener("keydown", onKey);
  window.addEventListener("hashchange", () => document.removeEventListener("keydown", onKey), { once: true });

  // Bookmark toggle.
  $("#wa-star", view).onclick = async (e) => {
    const btn = e.currentTarget;
    starred = await toggleBookmark(w, a.resolved);
    btn.setAttribute("aria-pressed", String(starred));
    btn.innerHTML = `${icon("star")}${starred ? "Bookmarked" : "Bookmark"}`;
    toast(starred ? "Bookmarked article." : "Removed bookmark.");
  };

  // Lazy-load "What links here" (backlinks).
  let blLoaded = false;
  $("#wa-backlinks", view)?.addEventListener("toggle", async (e) => {
    if (!e.currentTarget.open || blLoaded) return;
    blLoaded = true;
    const list = $("#wa-bl-list", view);
    list.innerHTML = `<span class="muted">Loading…</span>`;
    try {
      const titles = await backlinks(w, a.resolved, 30);
      list.innerHTML = titles.length
        ? titles.map((t) => `<a class="chip" href="#wiki/${esc(w.id)}/${esc(enc(t))}">${esc(t)}</a>`).join("")
        : `<span class="muted">No articles in the main namespace link here.</span>`;
    } catch (err) { list.innerHTML = `<span class="muted">${esc(err.message)}</span>`; }
  });

  // In-article Find bar.
  const findBar = $("#wa-findbar", view);
  const findIn = $("#wa-find-in", view);
  const findCnt = $("#wa-find-cnt", view);
  let hits = [], hitIdx = -1;
  const clearHits = () => {
    for (const m of $$("mark.wk-hit", $("#wa-body", view))) m.replaceWith(document.createTextNode(m.textContent));
    $("#wa-body", view).normalize();
    hits = []; hitIdx = -1; findCnt.textContent = "";
  };
  const jumpHit = (dir) => {
    if (!hits.length) return;
    hits[hitIdx]?.classList.remove("on");
    hitIdx = (hitIdx + dir + hits.length) % hits.length;
    hits[hitIdx].classList.add("on");
    hits[hitIdx].scrollIntoView({ block: "center", behavior: "smooth" });
    findCnt.textContent = `${hitIdx + 1} / ${hits.length}`;
  };
  const runFind = () => {
    clearHits();
    const term = findIn.value.trim();
    if (term.length < 2) return;
    const body = $("#wa-body", view);
    const re = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    const walk = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    for (let n; (n = walk.nextNode());) { if (n.nodeValue.trim() && re.test(n.nodeValue)) { re.lastIndex = 0; nodes.push(n); } }
    for (const n of nodes) {
      const frag = document.createDocumentFragment();
      let last = 0;
      n.nodeValue.replace(re, (m, off) => {
        if (off > last) frag.append(n.nodeValue.slice(last, off));
        const mk = document.createElement("mark"); mk.className = "wk-hit"; mk.textContent = m;
        frag.append(mk); hits.push(mk); last = off + m.length;
      });
      if (last < n.nodeValue.length) frag.append(n.nodeValue.slice(last));
      n.replaceWith(frag);
    }
    if (hits.length) jumpHit(1);
    else findCnt.textContent = "0 matches";
  };
  $("#wa-find-btn", view).onclick = () => { findBar.hidden = !findBar.hidden; if (!findBar.hidden) findIn.focus(); else clearHits(); };
  $("#wa-find-close", view).onclick = () => { findBar.hidden = true; clearHits(); };
  $("#wa-find-next", view).onclick = () => jumpHit(1);
  $("#wa-find-prev", view).onclick = () => jumpHit(-1);
  findIn.addEventListener("input", debounce(runFind, 180));
  findIn.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); jumpHit(e.shiftKey ? -1 : 1); }
    if (e.key === "Escape") { findBar.hidden = true; clearHits(); }
  });

  // Sticky ToC active section highlight.
  if (a.sections.length > 2) {
    const tocAs = $$(".wiki-toc a[data-anchor]", view);
    const headings = a.sections.map((s) => document.getElementById(s.anchor)).filter(Boolean);
    const onScroll = () => {
      let cur = headings[0]?.id;
      for (const h of headings) if (h.getBoundingClientRect().top <= 130) cur = h.id;
      for (const link of tocAs) link.classList.toggle("on", link.dataset.anchor === cur);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", () => window.removeEventListener("scroll", onScroll), { once: true });
    onScroll();
  }

  $("#wa-rand", view).onclick = async () => { try { const t = await random(w); if (t) location.hash = `wiki/${w.id}/${enc(t)}`; } catch (e) { toast(e.message); } };
  $("#wa-share", view).onclick = async () => {
    const link = `${location.origin}${location.pathname}#wiki/${w.id}/${enc(a.resolved)}`;
    try { await navigator.clipboard.writeText(link); toast("Link copied. It opens this article in Kitsune."); } catch { toast(link); }
  };
  // Other languages: add that language's wiki and open the same article there.
  $("#wa-lang", view)?.addEventListener("click", (e) => {
    const langs = [...a.langs].sort((x, y) => x.name.localeCompare(y.name));
    menu(e.currentTarget, langs.slice(0, 80).map((l) => ({ label: `${l.name} · ${l.title}`, run: async () => {
      toast(`Opening ${l.name}…`);
      try { const w2 = await ensureWiki(l.url); location.hash = `wiki/${w2.id}/${enc(l.title)}`; } catch (err) { toast(err.message); }
    } })));
  });
  // Read aloud with the device's own voices, section by section.
  $("#wa-speak", view)?.addEventListener("click", (e) => {
    const btn = e.currentTarget;
    if (speaking) { stopSpeaking(); btn.innerHTML = `${icon("play")}Read aloud`; return; }
    const body = $("#wa-body", view).cloneNode(true);
    body.querySelectorAll("table, figure, .infobox, .portable-infobox, sup, .reflist, .references, style").forEach((n) => n.remove());
    const chunks = body.textContent.replace(/\s+/g, " ").match(/[^.!?。]+[.!?。]+["”’)]?\s*|.+$/g) || [];
    let i = 0; speaking = { btn };
    const voice = speechSynthesis.getVoices().find((v) => v.lang?.startsWith(w.lang || "en"));
    const next = () => {
      if (!speaking || i >= chunks.length) { speaking = null; btn.innerHTML = `${icon("play")}Read aloud`; return; }
      const u = new SpeechSynthesisUtterance(chunks.slice(i, i + 3).join(" ")); i += 3;
      if (voice) u.voice = voice; u.lang = w.lang || "en";
      u.onend = next; u.onerror = () => { speaking = null; btn.innerHTML = `${icon("play")}Read aloud`; };
      speechSynthesis.speak(u);
    };
    btn.innerHTML = `${icon("pause")}Stop reading`; next();
  });
  window.addEventListener("hashchange", stopSpeaking, { once: true });
  $("#wa-save", view).onclick = async () => {
    const item = getItem(saveId) || await saveItem({
      id: saveId, type: "book", title: a.title, author: w.name, lang: w.lang,
      source: { kind: "wiki", api: w.api, wiki: w.name, page: a.resolved, url: a.url, license: w.license, cachedHtml: a.html },
      description: `Article from ${w.name}. ${w.license || ""}`.trim(), origin: `${w.name} (${kindOf(w)})`, tags: ["wikis"], status: "reading", rating: 0, added: Math.floor(Date.now() / 1000),
    });
    openItem(item);
  };
}

import { htmlToMarkdown } from "../feedlib.js";
