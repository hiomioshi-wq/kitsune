// __merge_entry_books.js
import { $ as $2, $$ as $$2, esc as esc2, icon as icon2, coverHtml, api as api2, plural as plural2, toast as toast2, ls as ls2, flipName, fmtDuration, modal } from "../util.js";
import { lib as lib2, getItem as getItem2, saveItem as saveItem2, allProgress, progressPct, kvGet, kvSet } from "../store.js";
import { itemCard, itemRow, wireItems, openItem as openItem2, emptyState as emptyState2, skeletonGrid } from "./common.js";
import { setCrumbs as setCrumbs2 } from "../main.js";
import { searchBooks as searchBooks2, getBook } from "../gutendex.js";

// booksplus.js
import { $, $$, esc, icon, api, plural, toast, ls } from "../util.js";
import { lib, getItem, saveItem } from "../store.js";
import { openItem, emptyState } from "./common.js";
import { setCrumbs } from "../main.js";
import { searchBooks } from "../gutendex.js";
var ARXIV_TOPICS = ["Artificial Intelligence", "Physics", "Mathematics", "Astrophysics", "Biology", "History of Science", "Literature", "Folklore", "Computer Science", "Neuroscience", "Linguistics", "Philosophy", "Quantum Computing", "Ecology", "Music Theory", "Art History"];
var NEWS_DECADES = [["", "Any era"], ["1830", "1830s"], ["1850", "1850s"], ["1870", "1870s"], ["1880", "1880s"], ["1890", "1890s"], ["1900", "1900s"], ["1910", "1910s"], ["1920", "1920s"]];
var NEWS_TOPICS = ["Newspaper", "Illustrated", "Almanac", "Literary", "Science", "Botany", "Travel", "Astronomy", "Theater", "Humor", "Architecture", "Folklore", "Sports", "Fashion"];
var QUOTE_TOPICS = ["Japanese", "Celtic", "Norse", "Greek", "Grimm", "Aesop", "Arabian", "Russian", "Chinese", "Indian", "Egyptian", "Native American", "African", "Italian", "Korean", "Arthurian"];
var BINGO_PROMPTS = [
  "Finish a public-domain classic",
  "Read a poem from PoetryDB",
  "Save a quote card (press Q)",
  "Complete a 25-min Reading Session",
  "Read 1 chapter with Rain ambience",
  "Explore a Classic Manga scan",
  "Read a translated work",
  "Try an Open Textbook chapter",
  "Read a short story in one sitting",
  "Browse a Museum IIIF collection",
  "Listen to 15 min of a LibriVox book",
  "Add a custom RSS or JSON source",
  "FREE SPACE: Cozy tea & a book",
  "Read a book published before 1900",
  "Discover a Kitsune Original",
  "Highlight 3 favorite passages",
  "Read an encyclopedia deep-dive",
  "Try a new reader theme or font",
  "Read a historic newspaper scan",
  "Finish a book under 150 pages",
  "Check 'Book Facts' (press W)",
  "Follow a new webcomic in Comics",
  "Read a pre-print on arXiv/OpenAlex",
  "Clear an item from your TBR shelf",
  "Log a mood in Reading Journal"
];
var CURATED_LISTS = [
  { title: "Cozy Autumn & Tea", desc: "Gentle essays, folklore, and fireside classics.", tags: ["Tea", "Folklore", "Essays"], query: "tea" },
  { title: "Midnight & Gothic", desc: "Lantern-lit mysteries, ghost tales, and Victorian dread.", tags: ["Horror", "Mystery", "Gothic"], query: "ghost" },
  { title: "Edo & Meiji Woodblocks", desc: "Hokusai, Hiroshige, and traditional illustrated books.", tags: ["Hokusai", "Ukiyo-e", "Ehon"], query: "Hokusai" },
  { title: "Starlight & Clockwork", desc: "Early astronomy, voyages to the moon, and voyages.", tags: ["Science fiction", "Astronomy", "Voyage"], query: "moon" },
  { title: "World Mythology", desc: "Legends, fairy tales, and epics from every coast.", tags: ["Mythology", "Fairy tales", "Legend"], query: "mythology" },
  { title: "Yokai & Japanese Folklore", desc: "Fox spirits, mountain ghosts, and classical tales of wonder.", tags: ["Japan", "Folklore", "Ghost"], query: "japanese fairy tales" },
  { title: "Detective & Locked Room", desc: "Sharp sleuths, fog-drenched London, and impossible crimes.", tags: ["Mystery", "Detective", "Crime"], query: "detective" },
  { title: "Sailing & Lost Islands", desc: "High seas, shipwrecks, treasure maps, and polar voyages.", tags: ["Adventure", "Sea", "Voyage"], query: "island voyage" },
  { title: "Early Sci-Fi & Automatons", desc: "Time machines, Martian skies, and Victorian futures.", tags: ["Sci-Fi", "Mars", "Automata"], query: "time machine" },
  { title: "Botany, Gardens & Naturalists", desc: "Field notebooks, wild herbs, birds, and quiet walks.", tags: ["Nature", "Botany", "Garden"], query: "botany" },
  { title: "Celtic & Arthurian Lore", desc: "Swords in stones, misty islands, and ancient bards.", tags: ["Arthur", "Celtic", "Legend"], query: "arthur" },
  { title: "Philosophers & Notebooks", desc: "Letters, meditations, aphorisms, and essays on living.", tags: ["Philosophy", "Essays", "Stoic"], query: "meditations" },
  { title: "Rainy-Day Short Stories", desc: "Sharp, unforgettable tales to read in a single sitting.", tags: ["Short stories", "Fiction", "Classic"], query: "short stories" },
  { title: "Maps, Atlases & Exploration", desc: "Charted coastlines, mountain journals, and expeditions.", tags: ["Maps", "Atlas", "Travel"], query: "atlas" },
  { title: "Verse & Lyric Poetry", desc: "Haiku, sonnets, odes, and night-sky stanzas.", tags: ["Poetry", "Verse", "Haiku"], query: "poetry" },
  { title: "Architecture & Craft", desc: "Historic blueprints, woodworking, and visual design.", tags: ["Architecture", "Design", "Craft"], query: "architecture" },
  { title: "Cosmic Horror & Weird Tales", desc: "Strange stars, forbidden tomes, and creeping unease.", tags: ["Horror", "Weird", "Cosmic"], query: "weird tales" },
  { title: "Kitchens & Culinary History", desc: "Old cookbooks, spice routes, and hearthside recipes.", tags: ["Cooking", "Food", "History"], query: "cookery" },
  { title: "Letters, Diaries & Memoirs", desc: "Intimate firsthand voices across centuries.", tags: ["Letters", "Diary", "Memoir"], query: "letters" },
  { title: "Fairy Tales Beyond Grimm", desc: "Rare folk collections from Norway, Russia, and the East.", tags: ["Fairy tales", "Folklore", "Classic"], query: "fairy book" },
];
async function renderArxiv(view, q0, head2) {
  setCrumbs([["Books", "books"], ["Preprints & papers", ""]], view);
  let src = "openalex";
  let sortMode = "relevance";
  let oaOnly = false;
  view.innerHTML = head2("arxiv", "Search 250M+ scholarly works via OpenAlex and open-access preprints from arXiv. Save any paper's abstract & notes directly to your library, or copy formatted citations.", "ax-form", "Topic, title, or author", q0) + `
    <div class="toolbar" style="flex-wrap:wrap;gap:8px">
      <div class="seg" role="group" aria-label="Source">
        <button type="button" data-axsrc="openalex" aria-pressed="true">OpenAlex (Open Access)</button>
        <button type="button" data-axsrc="arxiv" aria-pressed="false">arXiv Preprints</button>
      </div>
      <select class="field" id="ax-sort" style="width:auto" aria-label="Sort papers">
        <option value="relevance">Relevance</option>
        <option value="cited">Most cited</option>
        <option value="newest">Newest first</option>
      </select>
      <label class="chip" style="cursor:pointer"><input type="checkbox" id="ax-oa" style="margin-right:5px">Open Access only</label>
    </div>
    <div class="chips" style="margin-bottom:18px">${ARXIV_TOPICS.map((t) => `<button class="chip" type="button" data-axt="${esc(t)}">${esc(t)}</button>`).join("")}</div>
    <p class="status" id="ax-s"></p><div class="book-cards" id="ax-out"></div>`;
  const out = $("#ax-out", view), st = $("#ax-s", view);
  let items = [];
  const paperId = (p) => ("paper-" + p.title).replace(/[^\w-]+/g, "_").slice(0, 110);
  const paint = () => {
    let shown = oaOnly ? items.filter((p) => p.oa) : [...items];
    if (sortMode === "cited") shown.sort((a, b) => (b.cited || 0) - (a.cited || 0));
    else if (sortMode === "newest") shown.sort((a, b) => String(b.year || "").localeCompare(String(a.year || "")));
    out.innerHTML = shown.map((p) => {
      const idx = items.indexOf(p);
      const saved = !!getItem(paperId(p));
      return `<div class="bcard" style="grid-template-columns:1fr"><div>
      <strong>${esc(p.title)}</strong>
      <span class="au">${esc([p.authors, p.year, p.source].filter(Boolean).join(" \xB7 "))}</span>
      ${p.abstract ? `<p class="sm">${esc(p.abstract.slice(0, 280))}${p.abstract.length > 280 ? "\u2026" : ""}</p>` : ""}
      <div class="meta">${p.oa ? `<span class="pill completed">Open Access</span>` : ""}${p.cited ? `<span class="pill">${p.cited.toLocaleString()} citations</span>` : ""}${saved ? `<span class="pill">In library</span>` : ""}</div>
      <div class="linkgrid" style="margin-top:10px;flex-wrap:wrap">
        ${p.pdf ? `<a class="btn btn-sm btn-accent" href="${esc(p.pdf)}" target="_blank" rel="noopener">Open PDF \u2197</a>` : ""}
        ${p.url ? `<a class="btn btn-sm" href="${esc(p.url)}" target="_blank" rel="noopener">Source \u2197</a>` : ""}
        <button class="btn btn-sm" type="button" data-axcite="${idx}">Copy citation</button>
        <button class="btn btn-sm" type="button" data-axsave="${idx}">${saved ? "Open saved" : `${icon("plus")}Save to library`}</button>
      </div></div></div>`;
    }).join("") || `<p class="muted">No papers match this filter.</p>`;
  };
  const run = async (q) => {
    const query = (q || "japanese woodblock").trim();
    st.className = "status";
    st.textContent = `Searching ${src === "arxiv" ? "arXiv" : "OpenAlex"}\u2026`;
    out.innerHTML = "";
    try {
      if (src === "arxiv") {
        const xml = await api("feed?url=" + encodeURIComponent(`https://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(query)}&start=0&max_results=20`));
        const doc = new DOMParser().parseFromString(xml, "application/xml");
        items = [...doc.querySelectorAll("entry")].map((e) => {
          const id = e.querySelector("id")?.textContent?.trim() || "";
          const pdf = [...e.querySelectorAll("link")].find((l) => l.getAttribute("title") === "pdf")?.getAttribute("href") || id.replace("/abs/", "/pdf/");
          return {
            id,
            title: (e.querySelector("title")?.textContent || "Untitled").replace(/\s+/g, " ").trim(),
            authors: [...e.querySelectorAll("author > name")].map((a) => a.textContent.trim()).slice(0, 3).join(", "),
            year: (e.querySelector("published")?.textContent || "").slice(0, 4),
            source: "arXiv",
            abstract: (e.querySelector("summary")?.textContent || "").replace(/\s+/g, " ").trim(),
            pdf,
            url: id,
            oa: true,
            cited: 0
          };
        });
      } else {
        const r = await fetch(`https://api.openalex.org/works?search=${encodeURIComponent(query)}&per-page=24`, { signal: AbortSignal.timeout(15e3) });
        if (!r.ok) throw new Error(`OpenAlex returned ${r.status}`);
        const d = await r.json();
        items = (d.results || []).map((w) => {
          let abstract = "";
          if (w.abstract_inverted_index) {
            const words = [];
            for (const [word, pos] of Object.entries(w.abstract_inverted_index)) for (const p of pos) words[p] = word;
            abstract = words.filter(Boolean).join(" ");
          }
          return {
            id: w.id,
            title: w.title || "Untitled",
            authors: (w.authorships || []).map((a) => a.author?.display_name).filter(Boolean).slice(0, 3).join(", "),
            year: w.publication_year || "",
            source: w.primary_location?.source?.display_name || "OpenAlex",
            abstract,
            pdf: w.open_access?.oa_url || w.best_oa_location?.pdf_url || "",
            url: w.doi || w.id,
            oa: !!w.open_access?.is_oa,
            cited: w.cited_by_count || 0
          };
        });
      }
      st.textContent = items.length ? `${plural(items.length, "paper")} for \u201C${query}\u201D` : "No papers found. Try another keyword.";
      paint();
    } catch (err) {
      st.className = "status err";
      st.textContent = err.message;
    }
  };
  out.addEventListener("click", async (e) => {
    const cb = e.target.closest("[data-axcite]");
    if (cb) {
      const p = items[Number(cb.dataset.axcite)];
      if (!p) return;
      const cite = `${p.authors || "Unknown"} (${p.year || "n.d."}). ${p.title}. ${p.source}.${p.url ? ` ${p.url}` : ""}`;
      navigator.clipboard?.writeText(cite).then(() => toast("Citation copied."), () => toast("Couldn't copy citation."));
      return;
    }
    const b = e.target.closest("[data-axsave]");
    if (!b) return;
    const p = items[Number(b.dataset.axsave)];
    if (!p) return;
    const id = paperId(p);
    const body = `${p.title}
By ${p.authors || "Unknown"}${p.year ? ` (${p.year})` : ""}
Source: ${p.source}
Link: ${p.url || p.pdf || ""}

ABSTRACT

${p.abstract || "No abstract provided."}`;
    const item = getItem(id) || await saveItem({
      id,
      type: "book",
      title: p.title,
      author: p.authors || p.source,
      lang: "en",
      source: { kind: "text", text: body },
      origin: p.source,
      description: p.abstract.slice(0, 200),
      tags: ["paper", "research"],
      status: "reading",
      rating: 0,
      added: Math.floor(Date.now() / 1e3)
    });
    openItem(item);
  });
  $("#ax-form", view).onsubmit = (e) => {
    e.preventDefault();
    run($("#ax-form input", view).value.trim());
  };
  $("#ax-sort", view).onchange = (e) => { sortMode = e.target.value; paint(); };
  $("#ax-oa", view).onchange = (e) => { oaOnly = e.target.checked; paint(); };
  $$("[data-axt]", view).forEach((c) => c.onclick = () => {
    $("#ax-form input", view).value = c.dataset.axt;
    run(c.dataset.axt);
  });
  $$("[data-axsrc]", view).forEach((b) => b.onclick = () => {
    src = b.dataset.axsrc;
    $$("[data-axsrc]", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    run($("#ax-form input", view).value.trim());
  });
  run(q0 || "japanese woodblock");
}
async function renderNews(view, q0, head2) {
  setCrumbs([["Books", "books"], ["Historic newspapers", ""]], view);
  let f = { q: q0 || "newspaper", era: "", sort: "downloads", page: 1 };
  view.innerHTML = head2("news", "Browse public-domain historic newspapers, illustrated weeklies, and literary journals scanned on Internet Archive. Read them page by page inside Kitsune.", "nw-form", "Newspaper, city, or year", q0) + `
    <div class="toolbar">
      <div class="chips">${NEWS_TOPICS.map((t) => `<button class="chip" type="button" data-nwt="${esc(t)}">${esc(t)}</button>`).join("")}</div>
      <span class="spacer"></span>
      <select class="field" id="nw-sort" style="width:auto" aria-label="Sort newspapers">
        <option value="downloads">Most popular</option>
        <option value="date asc">Oldest first</option>
        <option value="date desc">Newest first</option>
      </select>
      <select class="field" id="nw-era" style="width:auto" aria-label="Decade">${NEWS_DECADES.map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
    </div>
    <p class="status" id="nw-s"></p><div class="grid" id="nw-out"></div><div class="more"><button class="btn" type="button" id="nw-more" hidden>Load more</button></div>`;
  const out = $("#nw-out", view), st = $("#nw-s", view);
  const run = async (more = false) => {
    if (!more) {
      f.page = 1;
      out.innerHTML = "";
    }
    st.className = "status";
    st.textContent = "Searching historic periodicals\u2026";
    try {
      const qStr = [f.q, f.era].filter(Boolean).join(" ");
      const d = await api(`scans?kind=newspapers&page=${f.page}&sort=${encodeURIComponent(f.sort)}${qStr ? "&q=" + encodeURIComponent(qStr) : ""}`);
      const html = (d.results || []).map((s) => `<a class="card" href="#scan/${encodeURIComponent(s.id)}"><div class="cover">${s.cover ? `<img src="${esc(s.cover)}" alt="" loading="lazy">` : ""}</div><span class="card-t">${esc(s.title)}</span><span class="card-m">${esc([s.year, s.pages ? s.pages + "p" : ""].filter(Boolean).join(" \xB7 "))}</span></a>`).join("");
      out.insertAdjacentHTML("beforeend", html);
      st.textContent = d.count ? `${d.count.toLocaleString()} scans` : "No historic scans matched.";
      $("#nw-more", view).hidden = !d.hasNext;
    } catch (err) {
      st.className = "status err";
      st.textContent = err.message;
    }
  };
  $("#nw-form", view).onsubmit = (e) => {
    e.preventDefault();
    f.q = $("#nw-form input", view).value.trim() || "newspaper";
    run();
  };
  $$("[data-nwt]", view).forEach((c) => c.onclick = () => {
    f.q = c.dataset.nwt;
    $("#nw-form input", view).value = f.q;
    run();
  });
  $("#nw-sort", view).onchange = (e) => { f.sort = e.target.value; run(); };
  $("#nw-era", view).onchange = (e) => {
    f.era = e.target.value;
    run();
  };
  $("#nw-more", view).onclick = () => {
    f.page++;
    run(true);
  };
  run();
}
function bingoWinners(doneSet) {
  const lines = [];
  for (let r = 0; r < 5; r++) lines.push([0, 1, 2, 3, 4].map((c) => r * 5 + c));
  for (let c = 0; c < 5; c++) lines.push([0, 1, 2, 3, 4].map((r) => r * 5 + c));
  lines.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
  const wonLines = lines.filter((line) => line.every((i) => doneSet.has(i)));
  const wonCells = new Set(wonLines.flat());
  return { count: wonLines.length, cells: wonCells };
}
async function renderClub(view, head2) {
  setCrumbs([["Books", "books"], ["Reading club & bingo", ""]], view);
  const doneSet = new Set(ls.get("readingBingo", [12]));
  const saveBingo = () => ls.set("readingBingo", [...doneSet]);
  const booksOnly = lib.items.filter((i) => i.type !== "manga");
  const unread = booksOnly.filter((i) => i.status === "unread" || i.status === "plan" || !i.status);
  const finished = booksOnly.filter((i) => i.status === "completed").length;
  let rouletteMode = "unread";
  view.innerHTML = head2("club", "Check off your 5\xD75 Reading Bingo board (with live line detection), spin the filtered TBR Roulette, or jump into curated starter shelves.", null, "", "") + `
    <section class="section" style="margin-top:8px">
      <div class="section-head"><h2 class="h2">5\xD75 Reading Bingo <span class="muted" id="bg-count" style="font-size:14px"></span></h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-sm" type="button" id="bg-reset">Reset board</button></div></div>
      <div id="bg-grid" style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-top:10px">
        ${BINGO_PROMPTS.map((p, i) => `<button type="button" class="panel" data-bg="${i}" style="padding:10px;text-align:left;cursor:pointer;min-height:76px;border-width:2px"><div style="font-size:11px;opacity:.7;margin-bottom:4px">#${i + 1}</div><div style="font-size:12px;line-height:1.3">${esc(p)}</div></button>`).join("")}
      </div>
    </section>
    <section class="section">
      <div class="section-head"><h2 class="h2">TBR Roulette</h2></div>
      <div class="panel" style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap">
        <div id="tbr-pick" style="flex:1;min-width:220px"><strong>Can't decide what to read next?</strong><p class="muted" style="margin:4px 0 0;font-size:13px">${unread.length ? `${plural(unread.length, "unread title")} waiting on your shelf · ${finished} finished overall.` : "Add books from Ebooks or spin for a classic recommendation."}</p></div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <select class="field" id="tbr-mode" style="width:auto" aria-label="Roulette filter">
            <option value="unread">Unread / TBR</option>
            <option value="book">Ebooks only</option>
            <option value="audio">Audiobooks only</option>
            <option value="all">Any book</option>
          </select>
          <button class="btn btn-accent" type="button" id="tbr-spin">${icon("spark")}Spin TBR Roulette</button>
        </div>
      </div>
    </section>
    <section class="section">
      <div class="section-head"><h2 class="h2">Curated Reading Lists</h2></div>
      <div class="sources">${CURATED_LISTS.map((l) => `<a class="source" href="#books/ebooks/${encodeURIComponent(l.query)}"><span class="ico">${icon("book")}</span><strong>${esc(l.title)}</strong><p>${esc(l.desc)}</p><span class="fmts">${l.tags.join(" \xB7 ")}</span></a>`).join("")}</div>
    </section>`;
  const syncBoard = () => {
    const win = bingoWinners(doneSet);
    $("#bg-count", view).textContent = `(${doneSet.size}/25 completed${win.count ? ` \xB7 ${win.count} BINGO line${win.count > 1 ? "s" : ""}!` : ""})`;
    $$("[data-bg]", view).forEach((b) => {
      const i = Number(b.dataset.bg);
      const on = doneSet.has(i);
      const isWin = win.cells.has(i);
      b.style.borderColor = isWin ? "#eab308" : on ? "var(--accent)" : "rgba(127,127,160,.25)";
      b.style.background = isWin ? "color-mix(in srgb,#eab308 22%,transparent)" : on ? "color-mix(in srgb,var(--accent) 14%,transparent)" : "transparent";
      b.firstElementChild.textContent = isWin ? "\u2605 BINGO" : on ? "\u2713 Done" : `#${i + 1}`;
    });
  };
  syncBoard();
  let prevBingos = bingoWinners(doneSet).count;
  $("#bg-grid", view).addEventListener("click", (e) => {
    const b = e.target.closest("[data-bg]");
    if (!b) return;
    const i = Number(b.dataset.bg);
    if (doneSet.has(i)) doneSet.delete(i);
    else doneSet.add(i);
    saveBingo();
    syncBoard();
    const nowBingos = bingoWinners(doneSet).count;
    if (nowBingos > prevBingos) toast(`BINGO! You completed ${nowBingos} line${nowBingos > 1 ? "s" : ""}!`);
    prevBingos = nowBingos;
  });
  $("#bg-reset", view).onclick = () => {
    doneSet.clear();
    doneSet.add(12);
    saveBingo();
    prevBingos = 0;
    syncBoard();
    toast("Bingo board reset.");
  };
  $("#tbr-mode", view).onchange = (e) => { rouletteMode = e.target.value; };
  $("#tbr-spin", view).onclick = () => {
    let pool = booksOnly;
    if (rouletteMode === "unread") pool = unread.length ? unread : booksOnly;
    else if (rouletteMode === "book") pool = booksOnly.filter((i) => i.type === "book");
    else if (rouletteMode === "audio") pool = booksOnly.filter((i) => i.type === "audio");
    if (!pool.length) {
      location.hash = "books/ebooks/adventure";
      return;
    }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    $("#tbr-pick", view).innerHTML = `<strong>${esc(pick.title)}</strong><p class="muted" style="margin:4px 0 0;font-size:13px">${esc(pick.author || pick.origin || "From your library")} \xB7 <a class="link-btn" href="#item/${encodeURIComponent(pick.id)}">Open now</a></p>`;
  };
}
async function renderFolklore(view, q0, head2) {
  setCrumbs([["Books", "books"], ["Folklore & fables", ""]], view);
  let f = { q: q0 || "", sort: "popular", lang: "en", page: 1 };
  view.innerHTML = head2("folklore", "Classic fairy tales, regional folklore, mythologies, and fable collections from Project Gutenberg, ready to read in Kitsune.", "fk-form", "Tradition, hero, or tale", q0) + `
    <div class="toolbar" style="flex-wrap:wrap;gap:8px">
      <div class="chips">${QUOTE_TOPICS.map((t) => `<button class="chip" type="button" data-fkt="${esc(t)}">${esc(t)}</button>`).join("")}</div>
      <span class="spacer"></span>
      <select class="field" id="fk-lang" style="width:auto" aria-label="Language"><option value="en">English</option><option value="fr">French</option><option value="de">German</option><option value="es">Spanish</option><option value="it">Italian</option><option value="ja">Japanese</option><option value="">Any language</option></select>
      <select class="field" id="fk-sort" style="width:auto" aria-label="Sort folklore"><option value="popular">Popular</option><option value="ascending">Oldest first</option><option value="descending">Newest first</option></select>
    </div>
    <p class="status" id="fk-s"></p><div class="book-cards" id="fk-out"></div><div class="more"><button class="btn" type="button" id="fk-more" hidden>Load more</button></div>`;
  const out = $("#fk-out", view), st = $("#fk-s", view), moreBtn = $("#fk-more", view);
  const run = async (more = false) => {
    if (!more) { f.page = 1; out.innerHTML = ""; }
    st.className = "status";
    st.textContent = "Searching folklore & fables\u2026";
    try {
      const p = new URLSearchParams({ topic: "folklore", sort: f.sort, page: String(f.page) });
      if (f.lang) p.set("languages", f.lang);
      if (f.q) p.set("search", f.q);
      const d = await searchBooks(p);
      st.textContent = d.count ? `${d.count.toLocaleString()} folklore & fable titles` : "No folklore matched. Try another tradition.";
      out.insertAdjacentHTML("beforeend", (d.results || []).map((b) => `<a class="bcard" href="#gutenberg/${b.id}">${b.cover ? `<img src="${esc(b.cover)}" alt="" loading="lazy" style="width:82px;height:118px;object-fit:cover;border-radius:6px">` : `<div class="cover" style="width:82px;height:118px"></div>`}<div><strong>${esc(b.title)}</strong><span class="au">${esc((b.authors || []).map((a) => a.name).join(", ") || "Traditional")}</span>${b.summary ? `<p class="sm">${esc(b.summary)}</p>` : ""}<div class="meta"><span class="pill completed">Public domain</span><span class="pill">${b.downloads.toLocaleString()} reads</span></div></div></a>`).join(""));
      moreBtn.hidden = !d.next;
    } catch (err) {
      st.className = "status err";
      st.textContent = err.message;
    }
  };
  $("#fk-form", view).onsubmit = (e) => {
    e.preventDefault();
    f.q = $("#fk-form input", view).value.trim();
    run();
  };
  $("#fk-lang", view).onchange = (e) => { f.lang = e.target.value; run(); };
  $("#fk-sort", view).onchange = (e) => { f.sort = e.target.value; run(); };
  moreBtn.onclick = () => { f.page++; run(true); };
  $$("[data-fkt]", view).forEach((c) => c.onclick = () => {
    f.q = c.dataset.fkt;
    $("#fk-form input", view).value = f.q;
    run();
  });
  run();
}

// __merge_entry_books.js
var LANGS = { en: "English", fr: "French", de: "German", es: "Spanish", it: "Italian", pt: "Portuguese", nl: "Dutch", fi: "Finnish", ja: "Japanese", zh: "Chinese", la: "Latin", el: "Greek", ru: "Russian", sv: "Swedish" };
var ERAS = { "": "Any era", ancient: "Ancient (before 500)", medieval: "500\u20131600", early: "1600\u20131800", c19: "1800s", c20: "1900s" };
var ERA_YEARS = { ancient: [-3e3, 500], medieval: [500, 1600], early: [1600, 1800], c19: [1800, 1900], c20: [1900, 2e3] };
var TOPICS = ["Adventure", "Science fiction", "Fantasy", "Horror", "Detective", "Romance", "Poetry", "Philosophy", "History", "Children", "Japan", "Folklore", "Mythology", "Drama", "Humor", "Travel"];
async function render(view, name, params) {
  if (name === "gutenberg") return params[0] && /^\d+$/.test(params[0]) ? renderGutenberg(view, params[0]) : renderEbooks(view, "");
  if (name === "wikimedia") return renderWikimediaBooks(view, params.slice(1).join("/"), params[0], true);
  if (name === "loc") return params[0] ? renderLoc(view, params[0]) : renderScans(view, "");
  if (name === "scan") return params[0] ? renderScan(view, params[0]) : renderScans(view, "");
  if (name === "audiobook") return params[0] && /^\d+$/.test(params[0]) ? renderAudio(view, params[0]) : renderAudioList(view, "");
  const tab = params[0] || "ebooks";
  if (tab === "scans") return renderScans(view, params[1] || "");
  if (tab === "audio") return renderAudioList(view, params[1] || "");
  if (tab === "mine") return renderMine(view);
  if (tab === "standard") return renderStandard(view, params[1] || "");
  if (tab === "wikisource") return renderWikisource(view, params[1] || "");
  if (tab === "google") return renderGoogle(view, params[1] || "");
  if (tab === "poems") return renderPoems(view, params[1] || "");
  if (tab === "free") return renderFree(view, params[1] || "");
  if (tab === "textbooks") return renderTextbooks(view, params[1] || "");
  if (tab === "openbooks") return renderOpenBooks(view, params[1] || "");
  if (tab === "ncbi") return renderNCBIBooks(view, params[1] || "");
  if (tab === "newspapers") return renderNewspapers(view, params[1] || "");
  if (tab === "wikipedia") return renderWikipediaBooks(view, params[1] || "");
  if (tab === "wikibooks") return renderWikimediaBooks(view, params[1] || "", "wikibooks");
  if (tab === "wikiquote") return renderWikimediaBooks(view, params[1] || "", "wikiquote");
  if (tab === "wikivoyage") return renderWikimediaBooks(view, params[1] || "", "wikivoyage");
  if (tab === "wiktionary") return renderWikimediaBooks(view, params[1] || "", "wiktionary");
  if (tab === "wikiversity") return renderWikimediaBooks(view, params[1] || "", "wikiversity");
  if (tab === "wikinews") return renderWikimediaBooks(view, params[1] || "", "wikinews");
  if (tab === "arxiv") return renderArxiv(view, params[1] || "", head);
  if (tab === "news") return renderNews(view, params[1] || "", head);
  if (tab === "folklore") return renderFolklore(view, params[1] || "", head);
  if (tab === "club") return renderClub(view, head);
  return renderEbooks(view, params[1] || "");
}
var BOOK_SOURCES = [
  ["free", "Originals & free", "star"],
  ["ebooks", "Ebooks", "book"],
  ["audio", "Audiobooks", "headphones"],
  ["scans", "Scanned books", "pages"],
  ["standard", "Standard Ebooks", "star"],
  ["wikisource", "Wikisource", "globe"],
  ["openbooks", "Open Access", "globe"],
  ["ncbi", "NCBI Bookshelf", "book"],
  ["newspapers", "Newspapers & Essays", "list"],
  ["wikipedia", "Wikipedia Reader", "type"],
  ["wikibooks", "Wikibooks", "book"],
  ["wikiquote", "Wikiquote", "type"],
  ["wikivoyage", "Wikivoyage", "globe"],
  ["wiktionary", "Wiktionary", "search"],
  ["wikiversity", "Wikiversity", "book"],
  ["wikinews", "Wikinews Archive", "list"],
  ["arxiv", "Preprints & papers", "spark"],
  ["news", "Historic news", "pages"],
  ["folklore", "Folklore & fables", "star"],
  ["club", "Reading club & bingo", "check"],
  ["google", "Google Books", "search"],
  ["poems", "Poems", "type"],
  ["textbooks", "Open textbooks", "list"],
  ["mine", "Your books", "shelf"]
];
var CORE_BOOK_KEYS = /* @__PURE__ */ new Set(["free", "ebooks", "audio", "scans", "standard", "wikisource", "poems"]);
var head = (tab, lede, searchId, placeholder, q = "") => {
  const core = BOOK_SOURCES.filter(([k]) => CORE_BOOK_KEYS.has(k));
  const more = BOOK_SOURCES.filter(([k]) => !CORE_BOOK_KEYS.has(k));
  const activeMore = more.find(([k]) => k === tab);
  return `
  <header class="lib-head books-head">
    <div class="lib-head-title">
      <h1 class="h1">${BOOK_SOURCES.find(([key]) => key === tab)?.[1] || "Books"}</h1>
      <p class="lede">${lede}</p>
    </div>
    ${searchId ? `<form class="search browse-search" id="${searchId}" role="search">${icon2("search")}<input class="field" type="search" placeholder="${esc2(placeholder)}" value="${esc2(q)}" aria-label="${esc2(placeholder)}"><button class="btn btn-sm btn-accent">Search</button></form>` : ""}
  </header>
  <nav class="lib-tabs books-tabs" aria-label="Book sources">
    <div class="lib-tabs-scroll">
      ${core.map(([key, name, glyph]) => `<a class="lib-tab" href="#books/${key}"${tab === key ? ' aria-current="page"' : ""}>${icon2(glyph)}<span>${name}</span></a>`).join("")}
    </div>
    <details class="lib-tabs-more${activeMore ? " is-active" : ""}">
      <summary class="lib-tab">${activeMore ? esc2(activeMore[1]) : `More (${more.length})`}</summary>
      <div class="lib-tabs-menu books-more-menu">
        ${more.map(([key, name, glyph]) => `<a href="#books/${key}"${tab === key ? ' aria-current="page"' : ""}>${icon2(glyph)}<span>${name}</span></a>`).join("")}
      </div>
    </details>
  </nav>`;
};
function bookCard(b, owned) {
  return `<a class="bcard" href="#gutenberg/${b.id}">${coverHtml(b.cover, b.title, { own: owned })}
    <div><strong>${esc2(b.title)}</strong><span class="au">${esc2(b.authors.map(flipName).join(", ") || "Unknown author")}</span>
      ${b.summary ? `<p class="sm">${esc2(b.summary)}</p>` : ""}
      <div class="meta"><span class="pill">${esc2(b.languages.map((l) => LANGS[l] || l).join(", "))}</span>${b.downloads > 0 ? `<span class="pill">${b.downloads.toLocaleString()} reads</span>` : ""}${b.copyright === false ? `<span class="pill completed">Public domain</span>` : ""}</div></div></a>`;
}
async function renderEbooks(view, q0) {
  setCrumbs2([["Books", "books"], ["Ebooks", ""]], view);
  const f = { q: q0, topic: "", lang: ls2.get("bLang", "en"), era: "", sort: "popular", page: 1 };
  view.innerHTML = head("ebooks", "Over 75,000 public-domain ebooks from Project Gutenberg, with a reader you can tune: themes, fonts, highlights, read-aloud and more.", "b-form", "Title or author", q0) + `
    <div class="toolbar">
      <select class="field" id="b-lang" style="width:auto" aria-label="Language">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${f.lang === k ? "selected" : ""}>${v}</option>`).join("")}</select>
      <select class="field" id="b-era" style="width:auto" aria-label="Author era">${Object.entries(ERAS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
      <select class="field" id="b-sort" style="width:auto" aria-label="Sort"><option value="popular">Most read</option><option value="ascending">Oldest on Gutenberg</option><option value="descending">Newest on Gutenberg</option></select>
      <span class="spacer"></span><button class="btn" type="button" id="b-surprise">${icon2("star")}Surprise me</button>
    </div>
    <div class="chips" id="b-topics" style="margin-bottom:22px"><button class="chip" type="button" data-t="" aria-pressed="true">All topics</button>${TOPICS.map((t) => `<button class="chip" type="button" data-t="${esc2(t.toLowerCase())}">${esc2(t)}</button>`).join("")}</div>
    <p class="status" id="b-status"></p><div id="b-out"></div><div class="more"><button class="btn" type="button" id="b-more" hidden>Load more</button></div>`;
  const out = $2("#b-out", view), status = $2("#b-status", view);
  let seq = 0;
  const run = async (more = false) => {
    const my = ++seq;
    if (!more) {
      f.page = 1;
      out.innerHTML = `<div class="book-cards">${Array.from({ length: 8 }, () => `<div class="skeleton" style="height:150px;border-radius:10px"></div>`).join("")}</div>`;
    }
    status.className = "status";
    status.textContent = "Loading from Project Gutenberg\u2026";
    $2("#b-more", view).hidden = true;
    try {
      const p = new URLSearchParams({ page: f.page, languages: f.lang, sort: f.sort });
      if (f.q) p.set("search", f.q);
      if (f.topic) p.set("topic", f.topic);
      if (f.era) {
        p.set("author_year_start", ERA_YEARS[f.era][0]);
        p.set("author_year_end", ERA_YEARS[f.era][1]);
      }
      const d = await searchBooks2(p);
      if (my !== seq) return;
      const owned = new Set(lib2.items.filter((i) => i.source?.kind === "gutenberg").map((i) => i.source.gid));
      const html = d.results.map((b) => bookCard(b, owned.has(b.id))).join("");
      if (more) $2(".book-cards", out).insertAdjacentHTML("beforeend", html);
      else out.innerHTML = `<div class="book-cards">${html}</div>`;
      status.textContent = d.count ? `${d.count.toLocaleString()} books` : "No books match. Try another language, topic or spelling.";
      $2("#b-more", view).hidden = !d.hasNext;
    } catch (e) {
      if (my === seq) {
        status.className = "status err";
        status.textContent = e.message;
        out.innerHTML = "";
      }
    }
  };
  $2("#b-form", view).onsubmit = (e) => {
    e.preventDefault();
    f.q = $2("#b-form input", view).value.trim();
    run();
  };
  $2("#b-lang", view).onchange = (e) => {
    f.lang = e.target.value;
    ls2.set("bLang", f.lang);
    run();
  };
  $2("#b-era", view).onchange = (e) => {
    f.era = e.target.value;
    run();
  };
  $2("#b-sort", view).onchange = (e) => {
    f.sort = e.target.value;
    run();
  };
  $2("#b-topics", view).onclick = (e) => {
    const c = e.target.closest("[data-t]");
    if (!c) return;
    f.topic = c.dataset.t;
    $$2("#b-topics .chip", view).forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
    run();
  };
  $2("#b-more", view).onclick = () => {
    f.page++;
    run(true);
  };
  $2("#b-surprise", view).onclick = async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.lastChild.textContent = "Picking\u2026";
    try {
      const p = { languages: f.lang, sort: "popular", page: 1 + Math.floor(Math.random() * (f.topic || f.q ? 3 : 20)) };
      if (f.topic) p.topic = f.topic;
      if (f.q) p.search = f.q;
      let d = await searchBooks2(p);
      if (!d.results.length) d = await searchBooks2({ ...p, page: 1 });
      const pick = d.results[Math.floor(Math.random() * d.results.length)];
      if (pick) location.hash = "gutenberg/" + pick.id;
      else toast2("Nothing to pick from with these filters.");
    } catch (err) {
      toast2(err.message);
    }
    btn.disabled = false;
    btn.lastChild.textContent = "Surprise me";
  };
  run();
}
function gutenbergItem(b) {
  return {
    id: "gb-" + b.id,
    type: "book",
    title: b.title,
    author: b.authors.map(flipName).join(", "),
    cover: b.cover,
    description: b.summary,
    source: { kind: "gutenberg", gid: b.id },
    origin: "Project Gutenberg",
    tags: [],
    status: "unread",
    rating: 0,
    subjects: b.subjects,
    added: Math.floor(Date.now() / 1e3)
  };
}
async function renderGutenberg(view, id) {
  setCrumbs2([["Books", "books"], ["\u2026", ""]], view);
  let b;
  try {
    b = await getBook(id);
  } catch (e) {
    view.innerHTML = emptyState2("Couldn't load this book.", e.message, `<a class="btn" href="#books">Back</a>`);
    return;
  }
  setCrumbs2([["Books", "books"], [b.title, ""]], view);
  const existing = getItem2("gb-" + b.id);
  const pct = existing ? progressPct((await allProgress())[existing.id]) : 0;
  view.innerHTML = `<div class="detail">
    <div class="detail-side">${coverHtml(b.cover, b.title, { pct })}
      <div style="display:grid;gap:8px">
        <button class="btn btn-accent btn-lg" type="button" id="g-read">${icon2("book")}${pct ? "Continue reading" : "Read now"}</button>
        ${existing ? `<a class="btn" href="#item/${encodeURIComponent(existing.id)}">In your library</a>` : `<button class="btn" type="button" id="g-save">${icon2("plus")}Save for later</button>`}
        ${b.hasEpub ? `<button class="btn" type="button" id="g-illus">${icon2("book")}Read the illustrated edition</button>` : ""}
        <button class="btn" type="button" id="g-listen">${icon2("headphones")}Find the audiobook</button>
        <a class="btn" href="#find/${encodeURIComponent((b.title.split(/[;:]/)[0] + " " + (b.authors[0] || "").split(",")[0]).trim())}">${icon2("search")}Other editions</a>
        <button class="btn btn-ghost" type="button" id="g-share">${icon2("link")}Copy link</button>
      </div></div>
    <div style="min-width:0">
      <p class="eyebrow">Project Gutenberg #${b.id} \xB7 ${b.copyright === false ? "Public domain in the US" : "Check copyright in your country"}</p>
      <h1>${esc2(b.title)}</h1><p class="alt">${esc2(b.authors.map(flipName).join(", "))}${b.authorYears[0]?.[0] ? ` (${b.authorYears[0][0]}\u2013${b.authorYears[0][1] || ""})` : ""}</p>
      <dl class="facts"><div><dt>Language</dt><dd>${esc2(b.languages.map((l) => LANGS[l] || l).join(", "))}</dd></div><div><dt>Reads</dt><dd>${b.downloads.toLocaleString()}</dd></div><div><dt>Formats</dt><dd>Text${b.hasEpub ? ", EPUB" : ""}</dd></div></dl>
      ${b.summary ? `<div class="section" style="margin-top:20px"><h3 class="h3" style="margin-bottom:8px">About this book</h3><p class="prose">${esc2(b.summary)}</p></div>` : ""}
      ${b.subjects.length ? `<div class="section" style="margin-top:20px"><h3 class="h3" style="margin-bottom:8px">Subjects</h3><div class="tagrow">${b.subjects.map((s) => `<span>${esc2(s)}</span>`).join("")}</div></div>` : ""}
      ${b.shelves.length ? `<div class="tagrow">${b.shelves.map((s) => `<span>${icon2("shelf")} ${esc2(s)}</span>`).join("")}</div>` : ""}
      <div class="panel" id="g-bio" style="margin-top:24px" hidden></div>
      <div class="section" id="g-more-wrap" style="margin-top:28px" hidden><h3 class="h3" style="margin-bottom:12px">More by ${esc2(flipName(b.authors[0] || ""))}</h3><div class="rail" id="g-more"></div></div>
      <div style="margin-top:24px"><a class="btn btn-ghost" href="${esc2(b.source)}" target="_blank" rel="noopener">${icon2("globe")}Open on gutenberg.org \u2197</a></div>
    </div></div>`;
  if (b.authors[0]) {
    import("../lookup.js").then((l) => l.authorBio(b.authors[0], b.authorYears[0])).then((w) => {
      const el = $2("#g-bio", view);
      if (!el) return;
      el.hidden = false;
      el.innerHTML = `<div style="display:grid;grid-template-columns:${w.thumb ? "80px " : ""}minmax(0,1fr);gap:16px;align-items:start">
        ${w.thumb ? `<img src="${esc2(w.thumb)}" alt="${esc2(w.title)}" style="width:80px;border-radius:8px;object-fit:cover;aspect-ratio:3/4">` : ""}
        <div style="min-width:0"><p class="eyebrow" style="margin-bottom:6px">About the author</p><h3 class="h3">${esc2(w.title)}</h3>${w.description ? `<p class="muted" style="margin:2px 0 8px;font-size:13px">${esc2(w.description)}</p>` : ""}
        <p style="margin:0;max-width:68ch">${esc2(w.extract)}</p><a class="link-btn" style="margin-top:8px" href="${esc2(w.url)}" target="_blank" rel="noopener">Wikipedia \u2197</a></div></div>`;
    }).catch(() => {
    });
    if (b.authors[0]) searchBooks2({ search: b.authors[0].split(",")[0], languages: b.languages?.[0] || "en" }).then((d) => {
      const more = d.results.filter((x) => x.id !== b.id && x.authors.includes(b.authors[0])).slice(0, 14);
      if (!more.length || !$2("#g-more", view)) return;
      $2("#g-more-wrap", view).hidden = false;
      $2("#g-more", view).innerHTML = more.map((x) => `<a class="card" href="#gutenberg/${x.id}">${coverHtml(x.cover, x.title)}<span class="card-t">${esc2(x.title)}</span><span class="card-m">${x.downloads.toLocaleString()} reads</span></a>`).join("");
    }).catch(() => {
    });
  }
  $2("#g-share", view).onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      toast2("Link copied.");
    } catch {
      toast2(location.href, { ms: 8e3 });
    }
  };
  $2("#g-illus", view)?.addEventListener("click", async () => {
    const it = await ensure("reading");
    it.source.illustrated = true;
    await saveItem2(it);
    openItem2(it);
  });
  const ensure = async (status) => existing || await saveItem2({ ...gutenbergItem(b), status });
  $2("#g-read", view).onclick = async () => openItem2(await ensure("reading"));
  $2("#g-save", view)?.addEventListener("click", async () => {
    await ensure("plan");
    toast2("Saved to your library.", { action: "View", onAction: () => location.hash = "library/book" });
    renderGutenberg(view, id);
  });
  $2("#g-listen", view).onclick = () => location.hash = "books/audio/" + encodeURIComponent(b.title.split(/[;:]/)[0]);
}
async function renderScans(view, q0) {
  setCrumbs2([["Books", "books"], ["Scanned books", ""]], view);
  const f = { q: q0, page: 1, sort: "downloads", src: ls2.get("scanSrc", "ia"), shelf: ls2.get("scanShelf", "books") };
  const SRC = { ia: "Internet Archive", loc: "Library of Congress", ndl: "National Diet Library \u{1F1EF}\u{1F1F5}", met: "The Met", cma: "Cleveland Museum", aic: "Art Institute of Chicago", vam: "V&A Museum London", ol: "Open Library", wl: "Wellcome Collection", eu: "Europeana" };
  const SHELVES = { books: "Everything", comics: "Comics & cartoons", pulps: "Pulp magazines", magazines: "Magazines", newspapers: "Newspapers", children: "Children's books", folklore: "Fairy tales & myths", genre: "Sci-fi, mystery & horror", japanese: "Japanese books", music: "Sheet music", maps: "Maps & atlases", cookery: "Cookbooks" };
  const OPEN_LICENSES = { pdm: "Public domain", "cc-0": "CC0", "cc-by": "CC BY", "cc-by-nc": "CC BY-NC" };
  view.innerHTML = head("scans", "Original printed pages scanned by libraries, published before 1931. Illustrations, old typefaces and all.", "s-form", "Search scanned books", q0) + `
    <div class="toolbar"><div class="seg" id="s-src" role="group" aria-label="Library">${Object.entries(SRC).map(([k, v]) => `<button type="button" data-src="${k}" aria-pressed="${f.src === k}">${v}</button>`).join("")}</div>
      <span class="spacer"></span><select class="field" id="s-shelf" aria-label="Internet Archive shelf" style="width:auto">${Object.entries(SHELVES).map(([k, v]) => `<option value="${k}" ${f.shelf === k ? "selected" : ""}>${v}</option>`).join("")}</select><div class="seg" id="s-sort"><button type="button" data-s="downloads" aria-pressed="true">Most viewed</button><button type="button" data-s="date">Oldest first</button></div></div>
    <div class="chips" style="margin-bottom:18px">${["Fairy tales", "Japan", "Natural history", "Atlas", "Cookery", "Botany", "Children's books", "Art"].map((t) => `<button class="chip" type="button" data-t="${esc2(t)}">${esc2(t)}</button>`).join("")}</div>
    <p class="status" id="s-status"></p><div id="s-out">${skeletonGrid(18)}</div><div class="more"><button class="btn" type="button" id="s-more" hidden>Load more</button></div>`;
  const out = $2("#s-out", view), status = $2("#s-status", view);
  let seq = 0;
  const museumCache = [];
  const run = async (more = false) => {
    const my = ++seq;
    if (!more) {
      f.page = 1;
      out.innerHTML = skeletonGrid(18);
    }
    $2("#s-sort", view).hidden = $2("#s-shelf", view).hidden = f.src !== "ia";
    status.className = "status";
    status.textContent = f.src === "loc" ? "Searching the Library of Congress\u2026 its catalog can take up to 10 seconds." : `Searching ${SRC[f.src]}\u2026`;
    try {
      let html = "", d;
      if (f.src === "loc") {
        d = await api2(`loc?page=${f.page}${f.q ? "&q=" + encodeURIComponent(f.q) : ""}`);
        html = d.results.map((s) => `<a class="card" href="#loc/${encodeURIComponent(s.id)}">${coverHtml(s.cover, s.title, { badge: s.year ? String(s.year) : "" })}<span class="card-t">${esc2(s.title)}</span><span class="card-m">${esc2((s.creator || "").split(",")[0] || "Library of Congress")}</span></a>`).join("");
      } else if (f.src === "met" || f.src === "cma") {
        d = await api2(`museum?src=${f.src}&page=${f.page}&q=${encodeURIComponent(f.q || (f.src === "met" ? "illustrated book" : "book"))}`);
        museumCache.push(...d.results);
        html = d.results.map((x) => `<button class="card" type="button" data-museum="${esc2(x.id)}">${coverHtml(x.cover, x.title, { badge: x.pages.length > 1 ? x.pages.length + "p" : "" })}<span class="card-t">${esc2(x.title)}</span><span class="card-m">${esc2([x.creator, x.year].filter(Boolean).join(" \xB7 ") || x.culture)}</span></button>`).join("");
      } else if (f.src === "ndl") {
        d = await api2(`ndl?page=${f.page}&q=${encodeURIComponent(f.q || "\u7D75\u672C")}`);
        html = d.results.map((x) => `<button class="card" type="button" data-wl="ndl${esc2(x.id)}" data-manifest="${esc2(x.manifest)}" data-title="${esc2(x.title)}" data-license="Public domain" data-origin="National Diet Library">${coverHtml(x.cover, x.title, { badge: x.classic ? "Classic" : String(x.year || "") })}<span class="card-t">${esc2(x.title)}</span><span class="card-m">${esc2([x.creator, x.pages ? x.pages + "p" : ""].filter(Boolean).join(" \xB7 "))}</span></button>`).join("");
      } else if (f.src === "eu") {
        const { europeana } = await import("../services.js");
        const r = await europeana(f.q || "illustrated book", { start: (f.page - 1) * 24 + 1 });
        d = { count: r.total, hasNext: f.page * 24 < r.total, results: r.results };
        html = r.results.map((x) => `<button class="card" type="button" data-wl="eu${esc2(x.id.replace(/\//g, "_"))}" data-manifest="${esc2(x.manifest)}" data-title="${esc2(x.title)}" data-license="${esc2(/publicdomain/.test(x.rights) ? "Public domain" : "Open licence")}">${coverHtml(x.cover, x.title, { badge: x.year || "" })}<span class="card-t">${esc2(x.title)}</span><span class="card-m">${esc2(x.provider)}</span></button>`).join("");
      } else if (f.src === "wl") {
        const p = new URLSearchParams({ query: f.q || "illustrated", availabilities: "online", pageSize: "60", page: String(f.page), include: "items,production" });
        const r = await fetch("https://api.wellcomecollection.org/catalogue/v2/works?" + p, { signal: AbortSignal.timeout(2e4) });
        if (!r.ok) throw new Error(`Wellcome Collection answered ${r.status}.`);
        const raw = await r.json();
        const results = (raw.results || []).map((w) => {
          const loc = (w.items || []).flatMap((i) => i.locations || []).find((l) => /iiif-presentation/.test(l.locationType?.id || ""));
          const lic = loc?.license?.id;
          return loc && OPEN_LICENSES[lic] ? { id: w.id, title: w.title, manifest: loc.url, license: OPEN_LICENSES[lic], year: (w.production?.[0]?.dates?.[0]?.label || "").replace(/[[\]]/g, ""), type: w.workType?.label, thumb: w.thumbnail?.url?.replace(/\/full\/[^/]+\//, "/full/400,/") } : null;
        }).filter(Boolean);
        d = { count: results.length, hasNext: f.page < (raw.totalPages || 1), results };
        html = results.map((x) => `<button class="card" type="button" data-wl="${esc2(x.id)}" data-manifest="${esc2(x.manifest)}" data-title="${esc2(x.title)}" data-license="${esc2(x.license)}">${coverHtml(x.thumb, x.title, { badge: x.license })}<span class="card-t">${esc2(x.title)}</span><span class="card-m">${esc2([x.year, x.type].filter(Boolean).join(" \xB7 "))}</span></button>`).join("");
      } else if (f.src === "aic") {
        const p = new URLSearchParams({ q: f.q || "ukiyo-e", "query[term][is_public_domain]": "true", fields: "id,title,artist_display,image_id,date_display,artwork_type_title", limit: "24", page: String(f.page) });
        const r = await fetch("https://api.artic.edu/api/v1/artworks/search?" + p, { signal: AbortSignal.timeout(2e4) });
        if (!r.ok) throw new Error(`Art Institute of Chicago answered ${r.status}.`);
        const raw = await r.json();
        const results = (raw.data || []).filter((x) => x.image_id).map((x) => ({
          id: "aic-" + x.id,
          title: x.title || "Untitled",
          creator: (x.artist_display || "").split("\n")[0],
          year: x.date_display || "",
          kind: x.artwork_type_title || "",
          culture: "",
          cover: `https://www.artic.edu/iiif/2/${x.image_id}/full/400,/0/default.jpg`,
          pages: [`https://www.artic.edu/iiif/2/${x.image_id}/full/1686,/0/default.jpg`],
          license: "CC0 Public Domain",
          source: `https://www.artic.edu/artworks/${x.id}`
        }));
        museumCache.push(...results);
        d = { count: raw.pagination?.total || results.length, hasNext: f.page < (raw.pagination?.total_pages || 1), results };
        html = results.map((x) => `<button class="card" type="button" data-museum="${esc2(x.id)}">${coverHtml(x.cover, x.title, { badge: x.year || "CC0" })}<span class="card-t">${esc2(x.title)}</span><span class="card-m">${esc2([x.creator, x.kind].filter(Boolean).join(" \xB7 "))}</span></button>`).join("");
      } else if (f.src === "vam") {
        const p = new URLSearchParams({ q: f.q || "woodblock print", images_exist: "1", page_size: "24", page: String(f.page) });
        const r = await fetch("https://api.vam.ac.uk/v2/objects/search?" + p, { signal: AbortSignal.timeout(2e4) });
        if (!r.ok) throw new Error(`V&A Museum answered ${r.status}.`);
        const raw = await r.json();
        const results = (raw.records || []).filter((x) => x._primaryImageId).map((x) => ({
          id: "vam-" + x.systemNumber,
          title: x._primaryTitle || x.objectType || "Untitled",
          creator: x._primaryMaker?.name || "",
          year: x._primaryDate || "",
          kind: x.objectType || "",
          culture: x._primaryPlace || "",
          cover: `https://framemark.vam.ac.uk/collections/${x._primaryImageId}/full/!400,600/0/default.jpg`,
          pages: [`https://framemark.vam.ac.uk/collections/${x._primaryImageId}/full/!1600,1600/0/default.jpg`],
          license: "V&A Open Access",
          source: `https://collections.vam.ac.uk/item/${x.systemNumber}`
        }));
        museumCache.push(...results);
        d = { count: raw.info?.record_count || results.length, hasNext: f.page < (raw.info?.pages || 1), results };
        html = results.map((x) => `<button class="card" type="button" data-museum="${esc2(x.id)}">${coverHtml(x.cover, x.title, { badge: x.year || "V&A" })}<span class="card-t">${esc2(x.title)}</span><span class="card-m">${esc2([x.creator, x.kind].filter(Boolean).join(" \xB7 "))}</span></button>`).join("");
      } else if (f.src === "ol") {
        const p = new URLSearchParams({ q: f.q || "illustrated", ebook_access: "public", has_fulltext: "true", page: String(f.page), limit: "24", fields: "key,title,author_name,first_publish_year,ia,cover_i" });
        const r = await fetch("https://openlibrary.org/search.json?" + p, { signal: AbortSignal.timeout(2e4) });
        if (!r.ok) throw new Error(`Open Library answered ${r.status}.`);
        const raw = await r.json();
        d = { count: raw.numFound, hasNext: f.page * 24 < raw.numFound, results: raw.docs.filter((x) => x.ia?.length) };
        html = d.results.map((x) => `<button class="card" type="button" data-ol="${esc2(x.ia.slice(0, 8).join(","))}">${coverHtml(x.cover_i ? `https://covers.openlibrary.org/b/id/${x.cover_i}-M.jpg` : null, x.title, { badge: x.first_publish_year ? String(x.first_publish_year) : "" })}<span class="card-t">${esc2(x.title)}</span><span class="card-m">${esc2((x.author_name || [])[0] || "")}</span></button>`).join("");
      } else {
        d = await api2(`scans?kind=${f.shelf}&page=${f.page}&sort=${f.sort}${f.q ? "&q=" + encodeURIComponent(f.q) : ""}`);
        html = d.results.map((s) => `<a class="card" href="#scan/${encodeURIComponent(s.id)}">${coverHtml(s.cover, s.title, { badge: s.year ? String(s.year) : "" })}<span class="card-t">${esc2(s.title)}</span><span class="card-m">${esc2([(s.creator || "").split(",")[0], s.pages ? s.pages + "p" : ""].filter(Boolean).join(" \xB7 "))}</span></a>`).join("");
      }
      if (my !== seq) return;
      if (more) $2(".grid", out).insertAdjacentHTML("beforeend", html);
      else out.innerHTML = html ? `<div class="grid">${html}</div>` : "";
      status.textContent = d.results.length || more ? f.src === "ndl" ? `Public-domain books from ${d.count.toLocaleString()} matches on the National Diet Library` : `${(d.count || d.results.length).toLocaleString()} scanned books on ${SRC[f.src]}${f.src === "ol" ? " marked free to read" : ""}` : "Nothing found. Try another word.";
      $2("#s-more", view).hidden = !d.hasNext;
    } catch (e) {
      if (my === seq) {
        status.className = "status err";
        status.textContent = e.message;
        out.innerHTML = "";
      }
    }
  };
  $2("#s-shelf", view).onchange = (e) => {
    f.shelf = e.target.value;
    ls2.set("scanShelf", f.shelf);
    run();
  };
  $2("#s-src", view).onclick = (e) => {
    const b = e.target.closest("[data-src]");
    if (!b) return;
    f.src = b.dataset.src;
    ls2.set("scanSrc", f.src);
    $$2("#s-src button", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    run();
  };
  out.addEventListener("click", async (e) => {
    const w = e.target.closest("[data-wl]");
    if (w) {
      const id = "wl-" + w.dataset.wl;
      let item = getItem2(id);
      if (!item) {
        w.disabled = true;
        toast2("Opening from the Wellcome Collection\u2026");
        try {
          const { importIIIF } = await import("../importers.js");
          const made = await importIIIF(w.dataset.manifest, { title: w.dataset.title, origin: `${w.dataset.origin || (w.dataset.wl.startsWith("eu") ? "Europeana" : "Wellcome Collection")} (${w.dataset.license})`, ...w.dataset.origin === "National Diet Library" ? { dir: "rtl" } : {} });
          const { deleteItem } = await import("../store.js");
          await deleteItem(made.id);
          item = await saveItem2({ ...made, id, dir: made.dir || (w.dataset.origin === "National Diet Library" ? "rtl" : "ltr") });
        } catch (err) {
          toast2(err.message, { ms: 6e3 });
          w.disabled = false;
          return;
        }
      }
      return openItem2(item);
    }
    const mu = e.target.closest("[data-museum]");
    if (mu) {
      const x = museumCache.find((r) => r.id === mu.dataset.museum);
      if (!x) return;
      const item = getItem2(x.id) || await saveItem2({
        id: x.id,
        type: "manga",
        title: x.title,
        series: x.creator || SRC[f.src],
        author: x.creator,
        cover: x.cover,
        pages: x.pages.length,
        dir: /japan/i.test(x.culture) && x.pages.length > 2 ? "rtl" : "ltr",
        source: { kind: "urls", urls: x.pages },
        origin: `${{ met: "The Metropolitan Museum of Art", cma: "Cleveland Museum of Art", aic: "Art Institute of Chicago", vam: "Victoria & Albert Museum" }[f.src] || SRC[f.src]} (${x.license})`,
        credit: { creator: x.creator, license: x.license, url: x.source },
        description: [x.kind, x.culture, x.year].filter(Boolean).join(" \xB7 "),
        tags: ["museum"],
        status: "unread",
        rating: 0,
        added: Math.floor(Date.now() / 1e3),
        year: x.year
      });
      return openItem2(item);
    }
    const b = e.target.closest("[data-ol]");
    if (!b) return;
    b.disabled = true;
    toast2("Finding a free copy\u2026");
    try {
      const r = await api2("ol/scan?ids=" + encodeURIComponent(b.dataset.ol));
      location.hash = "scan/" + encodeURIComponent(r.id);
    } catch (err) {
      toast2(err.message, { ms: 6e3 });
      b.disabled = false;
    }
  });
  $2("#s-form", view).onsubmit = (e) => {
    e.preventDefault();
    f.q = $2("#s-form input", view).value.trim();
    run();
  };
  $$2("[data-t]", view).forEach((c) => c.onclick = () => {
    f.q = c.dataset.t;
    $2("#s-form input", view).value = f.q;
    run();
  });
  $$2("#s-sort [data-s]", view).forEach((b) => b.onclick = () => {
    f.sort = b.dataset.s;
    $$2("#s-sort [data-s]", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    run();
  });
  $2("#s-more", view).onclick = () => {
    f.page++;
    run(true);
  };
  run();
}
function iaToItem(s) {
  const japanese = /jap|jpn/i.test(s.language || "") || /hokusai|manga|ehon|hiroshige|kuniyoshi|utamaro/i.test(s.title);
  return {
    id: "ia-" + s.id,
    type: "manga",
    title: s.title,
    series: s.creator ? s.creator.split(",")[0] : "Internet Archive",
    author: s.creator,
    cover: s.cover,
    description: s.description,
    pages: s.pages,
    dir: s.rtl || japanese ? "rtl" : "ltr",
    source: { kind: "template", template: s.pageTemplate, ia: s.id },
    origin: "Internet Archive",
    tags: [],
    status: "unread",
    rating: 0,
    added: Math.floor(Date.now() / 1e3),
    year: s.year
  };
}
async function renderScan(view, id) {
  setCrumbs2([["Books", "books"], ["\u2026", ""]], view);
  let s;
  try {
    s = await api2("ia/" + encodeURIComponent(id));
  } catch (e) {
    view.innerHTML = emptyState2("Couldn't open this scan.", e.message, `<a class="btn" href="#books/scans">Back</a>`);
    return;
  }
  setCrumbs2([["Books", "books/scans"], [s.title, ""]], view);
  const existing = getItem2("ia-" + s.id);
  view.innerHTML = `<div class="detail">
    <div class="detail-side">${coverHtml(s.cover, s.title)}
      <div style="display:grid;gap:8px"><button class="btn btn-accent btn-lg" type="button" id="sc-read">${icon2("book")}Read the scan</button>
      <button class="btn" type="button" id="sc-text" title="Uses the library's recognized text (OCR). Old type can have mistakes.">${icon2("type")}Read as text</button>
      ${existing ? `<a class="btn" href="#item/${encodeURIComponent(existing.id)}">In your library</a>` : `<button class="btn" type="button" id="sc-save">${icon2("plus")}Save to library</button>`}</div></div>
    <div style="min-width:0"><p class="eyebrow">Internet Archive scan${s.year ? ` \xB7 ${s.year}` : ""} \xB7 ${s.publicDomain ? "Public domain in the US" : "Check the rights before sharing"}</p>
      <h1>${esc2(s.title)}</h1><p class="alt">${esc2(s.creator)}</p>
      <dl class="facts"><div><dt>Pages</dt><dd>${s.pages}</dd></div>${s.language ? `<div><dt>Language</dt><dd>${esc2(s.language)}</dd></div>` : ""}<div><dt>Reading</dt><dd>${s.rtl ? "Right to left" : "Left to right"}</dd></div></dl>
      ${s.description ? `<div class="section" style="margin-top:20px"><p class="prose">${esc2(s.description)}</p></div>` : ""}
      <div style="margin-top:24px"><a class="btn btn-ghost" href="${esc2(s.source)}" target="_blank" rel="noopener">${icon2("globe")}Open on archive.org \u2197</a></div></div></div>`;
  const ensure = async (status) => existing || await saveItem2({ ...iaToItem(s), status });
  $2("#sc-read", view).onclick = async () => openItem2(await ensure("reading"));
  $2("#sc-text", view).onclick = async (e) => {
    const btn = e.currentTarget, id2 = "iat-" + s.id;
    let item = getItem2(id2);
    if (!item) {
      btn.disabled = true;
      btn.lastChild.textContent = "Loading text\u2026";
      try {
        const text = await api2(`ia/${encodeURIComponent(s.id)}/text`);
        item = await saveItem2({ id: id2, type: "book", title: s.title, author: s.creator, description: s.description, cover: s.cover, source: { kind: "text", text }, origin: "Internet Archive (recognized text)", tags: [], status: "reading", rating: 0, added: Math.floor(Date.now() / 1e3) });
      } catch (err) {
        toast2(err.message, { ms: 6e3 });
        btn.disabled = false;
        btn.lastChild.textContent = "Read as text";
        return;
      }
    }
    openItem2(item);
  };
  $2("#sc-save", view)?.addEventListener("click", async () => {
    await ensure("plan");
    toast2("Saved to your library.");
    renderScan(view, id);
  });
}
async function renderAudioList(view, q0) {
  setCrumbs2([["Books", "books"], ["Audiobooks", ""]], view);
  const f = { q: q0, src: ls2.get("audioSrc", "librivox") };
  view.innerHTML = head("audio", "Public-domain audiobooks read by LibriVox volunteers, plus classic Old Time Radio dramas and spoken-word poetry from the Internet Archive.", "a-form", "Title, series, or author", q0) + `
    <div class="toolbar"><div class="seg" id="a-src" role="group" aria-label="Audio source">
      <button type="button" data-src="librivox" aria-pressed="${f.src === "librivox"}">LibriVox Audiobooks</button>
      <button type="button" data-src="otr" aria-pressed="${f.src === "otr"}">Old Time Radio &amp; Poetry</button>
    </div></div>
    <p class="status" id="a-status"></p><div id="a-out">${skeletonGrid(12)}</div>`;
  const out = $2("#a-out", view), status = $2("#a-status", view);
  const run = async (q) => {
    f.q = q;
    out.innerHTML = skeletonGrid(12);
    status.className = "status";
    status.textContent = f.src === "otr" ? q ? `Searching Old Time Radio & Poetry for \u201C${q}\u201D\u2026` : "Loading classic radio & poetry\u2026" : q ? `Searching LibriVox for \u201C${q}\u201D\u2026` : "Loading favorites\u2026";
    try {
      if (f.src === "otr") {
        const d = await api2("otr" + (q ? "?q=" + encodeURIComponent(q) : ""));
        out.innerHTML = d.results.length ? `<div class="grid">${d.results.map((b) => `<a class="card" href="${esc2(b.url)}" target="_blank" rel="noopener">${coverHtml(b.cover, b.title, { badge: b.year || "Audio" })}<span class="card-t">${esc2(b.title)}</span><span class="card-m">${esc2(b.creator)}</span></a>`).join("")}</div>` : "";
        status.textContent = d.results.length ? `${d.count.toLocaleString()} recordings on Internet Archive` : "Nothing matched.";
      } else {
        const d = await api2("audio" + (q ? "?q=" + encodeURIComponent(q) : ""));
        out.innerHTML = d.results.length ? `<div class="grid">${d.results.map((b) => `<a class="card" href="#audiobook/${b.id}">${coverHtml(b.cover, b.title, { badge: b.language && b.language !== "English" ? b.language : "" })}<span class="card-t">${esc2(b.title)}</span><span class="card-m">${esc2([b.authors[0], b.totalTime].filter(Boolean).join(" \xB7 "))}</span></a>`).join("")}</div>` : "";
        status.textContent = q ? d.results.length ? `${plural2(d.results.length, "audiobook")} for \u201C${q}\u201D` : `Nothing for \u201C${q}\u201D. LibriVox matches titles from the start, or an author's last name.` : "Listener favorites";
      }
    } catch (e) {
      status.className = "status err";
      status.textContent = e.message;
      out.innerHTML = "";
    }
  };
  $2("#a-src", view).onclick = (e) => {
    const b = e.target.closest("[data-src]");
    if (!b) return;
    f.src = b.dataset.src;
    ls2.set("audioSrc", f.src);
    $$2("#a-src button", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    run($2("#a-form input", view).value.trim());
  };
  $2("#a-form", view).onsubmit = (e) => {
    e.preventDefault();
    run($2("#a-form input", view).value.trim());
  };
  run(q0);
}
function audioToItem(b) {
  return {
    id: "lv-" + b.id,
    type: "audio",
    title: b.title,
    author: b.authors.join(", "),
    cover: b.cover,
    description: b.description,
    source: { kind: "librivox", lid: b.id, chapters: b.chapters },
    totalSecs: b.totalSecs,
    origin: "LibriVox",
    tags: [],
    status: "unread",
    rating: 0,
    added: Math.floor(Date.now() / 1e3)
  };
}
async function renderAudio(view, id) {
  setCrumbs2([["Books", "books/audio"], ["\u2026", ""]], view);
  let b;
  try {
    b = await api2("audio/" + Number(id));
  } catch (e) {
    view.innerHTML = emptyState2("Couldn't load this audiobook.", e.message, `<a class="btn" href="#books/audio">Back</a>`);
    return;
  }
  setCrumbs2([["Audiobooks", "books/audio"], [b.title, ""]], view);
  const existing = getItem2("lv-" + b.id);
  const p = existing ? (await allProgress())[existing.id] : null;
  const doneSet = new Set(p?.done || []);
  const gid = Number((b.textSource || "").match(/gutenberg\.org\/(?:ebooks|etext|files)\/(\d+)/)?.[1]) || null;
  view.innerHTML = `<div class="detail">
    <div class="detail-side">${coverHtml(b.cover, b.title)}
      <div style="display:grid;gap:8px"><button class="btn btn-accent btn-lg" type="button" id="au-play">${icon2("play")}${p ? "Resume" : "Play"}</button>
      ${gid ? `<button class="btn" type="button" id="au-along">${icon2("book")}Read along</button>` : ""}
      ${existing ? `<a class="btn" href="#item/${encodeURIComponent(existing.id)}">In your library</a>` : `<button class="btn" type="button" id="au-save">${icon2("plus")}Save to library</button>`}</div></div>
    <div style="min-width:0"><p class="eyebrow">LibriVox audiobook \xB7 ${esc2(b.language || "")}</p><h1>${esc2(b.title)}</h1><p class="alt">${esc2(b.authors.join(", "))}</p>
      <dl class="facts"><div><dt>Length</dt><dd>${esc2(b.totalTime || "\u2014")}</dd></div><div><dt>Sections</dt><dd>${b.chapters.length}</dd></div>${b.genres.length ? `<div><dt>Genre</dt><dd>${esc2(b.genres.join(", "))}</dd></div>` : ""}</dl>
      ${b.description ? `<div class="section" style="margin-top:20px"><p class="prose">${esc2(b.description)}</p></div>` : ""}
      <div class="section" style="margin-top:24px"><h3 class="h3" style="margin-bottom:10px">Chapters</h3>
        <div class="chapters">${b.chapters.map((c, i) => `<button class="chapter ${p?.pos === i ? "current" : ""}" type="button" data-ch="${i}"><span class="n">${doneSet.has(i) ? `<span class="done">${icon2("check")}</span>` : c.n}</span><div style="min-width:0"><strong style="display:block">${esc2(c.title)}</strong><span class="muted" style="font-size:12px">${esc2(c.readers.join(", "))}</span></div><span class="t">${fmtDuration(c.secs)}</span></button>`).join("")}</div></div>
      <div style="margin-top:24px;display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-ghost" href="${esc2(b.source)}" target="_blank" rel="noopener">${icon2("globe")}LibriVox page \u2197</a>${b.textSource ? `<a class="btn btn-ghost" href="${esc2(b.textSource)}" target="_blank" rel="noopener">${icon2("book")}Source text \u2197</a>` : ""}</div></div></div>`;
  const ensure = async (status) => {
    const it = getItem2("lv-" + b.id);
    if (it) {
      it.source.chapters = b.chapters;
      return it;
    }
    return saveItem2({ ...audioToItem(b), status });
  };
  $2("#au-play", view).onclick = async () => openItem2(await ensure("reading"));
  $2("#au-along", view)?.addEventListener("click", async (e) => {
    e.currentTarget.disabled = true;
    try {
      await openItem2(await ensure("reading"));
      const book = getItem2("gb-" + gid) || await saveItem2({ ...gutenbergItem(await getBook(gid)), status: "reading" });
      openItem2(book);
      toast2("Reading along. The audio keeps playing; press K to pause.");
    } catch (err) {
      toast2(err.message);
    }
    e.currentTarget.disabled = false;
  });
  $2("#au-save", view)?.addEventListener("click", async () => {
    await ensure("plan");
    toast2("Saved to your library.");
    renderAudio(view, id);
  });
  $$2("[data-ch]", view).forEach((c) => c.onclick = async () => openItem2(await ensure("reading"), { chapter: Number(c.dataset.ch) }));
}
async function renderGoogle(view, q0) {
  setCrumbs2([["Books", "books"], ["Google Books", ""]], view);
  const { googleBooks, getKeys } = await import("../services.js");
  const hasKey = !!(await getKeys()).google;
  const f = { q: q0, free: ls2.get("gbFree", false), start: 0 };
  view.innerHTML = head("google", "Search Google Books for any book: free public-domain editions to read, previews, and where to buy.", "gg-form", "Title, author or ISBN", q0) + `
    <div class="toolbar"><div class="seg" id="gg-free"><button type="button" data-f="0" aria-pressed="${!f.free}">All books</button><button type="button" data-f="1" aria-pressed="${f.free}">Free to read</button></div>
      <span class="spacer"></span><span class="muted" style="font-size:13px">${hasKey ? "Using your API key" : `Shared free quota \xB7 <a class="link-btn" href="#accounts">add your own key</a>`}</span></div>
    <p class="status" id="gg-status"></p><div class="book-cards" id="gg-out"></div><div class="more"><button class="btn" type="button" id="gg-more" hidden>Load more</button></div>`;
  const out = $2("#gg-out", view), status = $2("#gg-status", view);
  const VIEW = { ALL_PAGES: ["Free to read", "completed"], PARTIAL: ["Preview", "reading"], NO_PAGES: ["", ""], UNKNOWN: ["", ""] };
  const run = async (more = false) => {
    if (!f.q) {
      status.textContent = "Search for any book. Free public-domain editions show a Free to read badge.";
      return;
    }
    if (!more) {
      f.start = 0;
      out.innerHTML = "";
    }
    status.className = "status";
    status.textContent = "Searching Google Books\u2026";
    try {
      const d = await googleBooks(f.q, { free: f.free, start: f.start });
      out.insertAdjacentHTML("beforeend", d.results.map((b) => {
        const [vl, vc] = VIEW[b.view] || ["", ""];
        return `<div class="bcard" style="cursor:default">${coverHtml(b.cover, b.title)}
          <div><strong>${esc2(b.title)}</strong><span class="au">${esc2([b.authors.join(", "), b.year].filter(Boolean).join(" \xB7 "))}</span>
            ${b.description ? `<p class="sm">${esc2(b.description)}</p>` : ""}
            <div class="meta">${vl ? `<span class="pill ${vc}">${vl}</span>` : ""}${b.publicDomain ? `<span class="pill completed">Public domain</span>` : ""}${b.price ? `<span class="pill">${esc2(b.price)}</span>` : ""}</div>
            <div class="linkgrid" style="margin-top:8px">
              ${b.view === "ALL_PAGES" || b.view === "PARTIAL" ? `<a class="btn btn-sm ${b.view === "ALL_PAGES" ? "btn-accent" : ""}" href="${esc2(b.readLink)}" target="_blank" rel="noopener">${b.view === "ALL_PAGES" ? "Read free" : "Preview"} \u2197</a>` : ""}
              ${b.epub ? `<a class="btn btn-sm" href="${esc2(b.epub)}" target="_blank" rel="noopener">EPUB \u2197</a>` : ""}${b.pdf ? `<a class="btn btn-sm" href="${esc2(b.pdf)}" target="_blank" rel="noopener">PDF \u2197</a>` : ""}
              ${b.buy ? `<a class="btn btn-sm" href="${esc2(b.buy)}" target="_blank" rel="noopener">Buy \u2197</a>` : ""}
              <a class="btn btn-sm btn-ghost" href="#find/${encodeURIComponent((b.title.split(":")[0] + " " + (b.authors[0] || "")).trim())}">${icon2("search")}Where to read</a></div></div></div>`;
      }).join(""));
      status.textContent = d.total ? `About ${d.total.toLocaleString()} books on Google Books${f.free ? " that are free to read" : ""}. Downloaded EPUB and PDF files can be added to Kitsune.` : "Nothing found.";
      f.start += d.results.length;
      $2("#gg-more", view).hidden = !d.results.length || f.start >= d.total;
    } catch (e) {
      status.className = "status err";
      status.innerHTML = esc2(e.message) + (e.quota ? ` <a class="link-btn" href="#accounts">Add a key</a>` : "");
    }
  };
  $2("#gg-form", view).onsubmit = (e) => {
    e.preventDefault();
    f.q = $2("#gg-form input", view).value.trim();
    run();
  };
  $2("#gg-free", view).onclick = (e) => {
    const b = e.target.closest("[data-f]");
    if (!b) return;
    f.free = b.dataset.f === "1";
    ls2.set("gbFree", f.free);
    $$2("#gg-free button", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    run();
  };
  $2("#gg-more", view).onclick = () => run(true);
  run();
}
var WS_STARTERS = {
  en: ["Frankenstein", "The Tale of Genji", "The Art of War", "Grimm's Fairy Tales", "Kwaidan", "H\u014Dj\u014Dki"],
  ja: ["\u6E90\u6C0F\u7269\u8A9E", "\u7F85\u751F\u9580", "\u574A\u3063\u3061\u3083\u3093", "\u9280\u6CB3\u9244\u9053\u306E\u591C", "\u65B9\u4E08\u8A18", "\u7AF9\u53D6\u7269\u8A9E"],
  zh: ["\u897F\u904A\u8A18", "\u7D05\u6A13\u5922", "\u8AD6\u8A9E", "\u4E09\u570B\u6F14\u7FA9"],
  fr: ["Les Mis\xE9rables", "Candide", "Les Fables de La Fontaine"],
  de: ["Faust", "Die Verwandlung", "Grimms M\xE4rchen"],
  es: ["Don Quijote de la Mancha", "La vida es sue\xF1o", "Cantar de mio Cid"],
  it: ["Divina Commedia", "I promessi sposi", "Pinocchio"],
  pt: ["Os Lus\xEDadas", "Dom Casmurro"],
  ru: ["\u0412\u043E\u0439\u043D\u0430 \u0438 \u043C\u0438\u0440", "\u041F\u0440\u0435\u0441\u0442\u0443\u043F\u043B\u0435\u043D\u0438\u0435 \u0438 \u043D\u0430\u043A\u0430\u0437\u0430\u043D\u0438\u0435", "\u0415\u0432\u0433\u0435\u043D\u0438\u0439 \u041E\u043D\u0435\u0433\u0438\u043D"],
  pl: ["Pan Tadeusz", "Lalka"],
  nl: ["Max Havelaar", "Camera Obscura"],
  sv: ["G\xF6sta Berlings saga", "Nils Holgerssons underbara resa genom Sverige"],
  da: ["Eventyr, fortalte for B\xF8rn"],
  cs: ["Babi\u010Dka"],
  ar: ["\u0623\u0644\u0641 \u0644\u064A\u0644\u0629 \u0648\u0644\u064A\u0644\u0629"],
  bn: ["\u0997\u09C0\u09A4\u09BE\u099E\u09CD\u099C\u09B2\u09BF"]
};
async function renderWikisource(view, q0) {
  setCrumbs2([["Books", "books"], ["Wikisource", ""]], view);
  const { WS_LANGS, searchWikisource } = await import("../wikisource.js");
  const f = { q: q0, lang: ls2.get("wsLang", (navigator.language || "en").slice(0, 2) in WS_LANGS ? (navigator.language || "en").slice(0, 2) : "en"), offset: 0 };
  view.innerHTML = head("wikisource", "Public-domain texts transcribed by Wikisource volunteers, in many languages, including Japanese and Chinese classics. Japanese reads well with vertical text, under Aa in the reader.", "ws-form", "Title or author", q0) + `
    <div class="toolbar"><select class="field" id="ws-lang" style="width:auto" aria-label="Language">${Object.entries(WS_LANGS).map(([k, v]) => `<option value="${k}" ${k === f.lang ? "selected" : ""}>${v}</option>`).join("")}</select>
      <div class="chips" id="ws-start"></div><span class="spacer"></span><button class="btn" type="button" id="ws-rand">${icon2("star")}Surprise me</button></div>
    <p class="status" id="ws-status"></p><div class="list" id="ws-out"></div><div class="more"><button class="btn" type="button" id="ws-more" hidden>Load more</button></div>`;
  const out = $2("#ws-out", view), status = $2("#ws-status", view);
  const starters = () => {
    const titles = WS_STARTERS[f.lang] || [];
    $2("#ws-start", view).innerHTML = titles.length ? titles.map((t) => `<button class="chip" type="button" data-t="${esc2(t)}">${esc2(t)}</button>`).join("") : `<span class="muted" style="align-self:center;font-size:13px">Search ${esc2(WS_LANGS[f.lang])} Wikisource by title or author.</span>`;
  };
  const run = async (more = false) => {
    if (!f.q) {
      out.innerHTML = "";
      status.textContent = "Search for a title or author, or try one of these.";
      return;
    }
    if (!more) {
      f.offset = 0;
      out.innerHTML = "";
    }
    status.className = "status";
    status.textContent = "Searching Wikisource\u2026";
    try {
      const d = await searchWikisource(f.q, f.lang, f.offset);
      out.insertAdjacentHTML("beforeend", d.results.map((r) => `<button class="row" type="button" data-ws="${esc2(r.title)}" style="grid-template-columns:44px minmax(0,1fr) auto">
        <span style="width:44px;height:58px;border-radius:4px;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent);font:600 20px var(--f-book, Georgia)">${esc2([...r.title][0] || "W")}</span>
        <div class="row-main"><strong>${esc2(r.title)}</strong><span class="sub" style="white-space:normal">${esc2(r.snippet)}\u2026</span></div><span class="btn btn-sm btn-accent">Read</span></button>`).join(""));
      status.textContent = d.total ? `${d.total.toLocaleString()} pages match \u201C${f.q}\u201D (works shown once)` : `Nothing on Wikisource for \u201C${f.q}\u201D in ${WS_LANGS[f.lang]}.`;
      f.offset = d.next;
      $2("#ws-more", view).hidden = d.next == null;
    } catch (e) {
      status.className = "status err";
      status.textContent = e.message;
    }
  };
  $2("#ws-form", view).onsubmit = (e) => {
    e.preventDefault();
    f.q = $2("#ws-form input", view).value.trim();
    run();
  };
  $2("#ws-lang", view).onchange = (e) => {
    f.lang = e.target.value;
    ls2.set("wsLang", f.lang);
    starters();
    run();
  };
  $2("#ws-start", view).onclick = (e) => {
    const c = e.target.closest("[data-t]");
    if (!c) return;
    f.q = c.dataset.t;
    $2("#ws-form input", view).value = f.q;
    run();
  };
  $2("#ws-more", view).onclick = () => run(true);
  $2("#ws-rand", view).onclick = async () => {
    try {
      const r = await fetch(`https://${f.lang}.wikisource.org/w/api.php?action=query&list=random&rnnamespace=0&rnlimit=1&format=json&origin=*`, { signal: AbortSignal.timeout(1e4) });
      const d = await r.json();
      const title = d.query?.random?.[0]?.title;
      if (!title) return toast2("Couldn't pick a random page.");
      const id = `ws-${f.lang}-${title}`.slice(0, 120);
      const item = getItem2(id) || await saveItem2({ id, type: "book", title, author: "", lang: f.lang, source: { kind: "wikisource", lang: f.lang, title }, origin: `Wikisource (${WS_LANGS[f.lang]})`, tags: [], status: "reading", rating: 0, added: Math.floor(Date.now() / 1e3) });
      openItem2(item);
    } catch (e) {
      toast2(e.message);
    }
  };
  out.onclick = async (e) => {
    const b = e.target.closest("[data-ws]");
    if (!b) return;
    const title = b.dataset.ws, id = `ws-${f.lang}-${title}`.slice(0, 120);
    const item = getItem2(id) || await saveItem2({ id, type: "book", title, author: "", lang: f.lang, source: { kind: "wikisource", lang: f.lang, title }, origin: `Wikisource (${WS_LANGS[f.lang]})`, tags: [], status: "reading", rating: 0, added: Math.floor(Date.now() / 1e3) });
    openItem2(item);
  };
  starters();
  run();
}
function locToItem(s) {
  return {
    id: "loc-" + s.id,
    type: "manga",
    title: s.title,
    series: s.creator ? s.creator.split(",")[0] : "Library of Congress",
    author: s.creator,
    description: s.description,
    source: { kind: "urls", urls: s.pages },
    pages: s.pages.length,
    cover: s.pages[0]?.replace("/full/1400,/", "/full/400,/"),
    dir: "ltr",
    year: s.year,
    origin: "Library of Congress",
    tags: [],
    status: "unread",
    rating: 0,
    added: Math.floor(Date.now() / 1e3)
  };
}
async function renderLoc(view, id) {
  setCrumbs2([["Books", "books/scans"], ["\u2026", ""]], view);
  view.innerHTML = `<p class="status">Loading from the Library of Congress\u2026</p>`;
  let s;
  try {
    s = await api2("loc/" + encodeURIComponent(id));
  } catch (e) {
    view.innerHTML = emptyState2("Couldn't open this item.", e.message, `<a class="btn" href="#books/scans">Back</a>`);
    return;
  }
  setCrumbs2([["Books", "books/scans"], [s.title, ""]], view);
  const existing = getItem2("loc-" + s.id);
  view.innerHTML = `<div class="detail">
    <div class="detail-side">${coverHtml(s.pages[0].replace("/full/1400,/", "/full/400,/"), s.title)}
      <div style="display:grid;gap:8px"><button class="btn btn-accent btn-lg" type="button" id="lc-read">${icon2("book")}Read the scan</button>
      ${existing ? `<a class="btn" href="#item/${encodeURIComponent(existing.id)}">In your library</a>` : `<button class="btn" type="button" id="lc-save">${icon2("plus")}Save to library</button>`}</div></div>
    <div style="min-width:0"><p class="eyebrow">Library of Congress${s.year ? ` \xB7 ${s.year}` : ""} \xB7 ${s.publicDomain ? "Public domain in the US" : "Check the rights statement"}</p>
      <h1>${esc2(s.title)}</h1><p class="alt">${esc2(s.creator)}</p>
      <dl class="facts"><div><dt>Pages</dt><dd>${s.pages.length}</dd></div>${s.year ? `<div><dt>Published</dt><dd>${s.year}</dd></div>` : ""}</dl>
      ${s.description ? `<div class="section" style="margin-top:20px"><p class="prose">${esc2(s.description)}</p></div>` : ""}
      ${s.rights ? `<p class="muted" style="font-size:13px;margin-top:16px">${esc2(s.rights)}</p>` : ""}
      <div style="margin-top:24px"><a class="btn btn-ghost" href="${esc2(s.source)}" target="_blank" rel="noopener">${icon2("globe")}Open on loc.gov \u2197</a></div></div></div>`;
  const ensure = async (status) => existing || await saveItem2({ ...locToItem(s), status });
  $2("#lc-read", view).onclick = async () => openItem2(await ensure("reading"));
  $2("#lc-save", view)?.addEventListener("click", async () => {
    await ensure("plan");
    toast2("Saved to your library.");
    renderLoc(view, id);
  });
}
async function renderStandard(view, q0) {
  setCrumbs2([["Books", "books"], ["Standard Ebooks", ""]], view);
  const f = { q: q0, sort: "popular", page: 1 };
  view.innerHTML = head("standard", "Public-domain classics re-edited and typeset with care by Standard Ebooks volunteers. Download the EPUB from their site, then add it here with one click.", "se-form", "Title or author", q0) + `
    <div class="toolbar"><div class="seg" id="se-sort"><button type="button" data-s="popular" aria-pressed="true">Popular</button><button type="button" data-s="new" aria-pressed="false">Newest</button></div>
      <span class="spacer"></span><button class="btn btn-accent" type="button" id="se-import">${icon2("upload")}Add a downloaded EPUB</button></div>
    <div class="panel" style="margin-bottom:20px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span class="ico" style="width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent)">${icon2("download")}</span>
      <p style="margin:0;flex:1 1 300px;font-size:14px"><strong>How it works:</strong> pick a book, choose <em>Get the EPUB</em> to download it from standardebooks.org, then drop the file anywhere on Kitsune. It opens in the book reader with full formatting, contents and illustrations.</p></div>
    <p class="status" id="se-status"></p><div id="se-out">${skeletonGrid(18)}</div><div class="more"><button class="btn" type="button" id="se-more" hidden>Load more</button></div>`;
  const out = $2("#se-out", view), status = $2("#se-status", view);
  const run = async (more = false) => {
    if (!more) {
      f.page = 1;
      out.innerHTML = skeletonGrid(18);
    }
    status.className = "status";
    status.textContent = "Loading from Standard Ebooks\u2026";
    try {
      const d = await api2(`standard?page=${f.page}&sort=${f.sort}${f.q ? "&q=" + encodeURIComponent(f.q) : ""}`);
      const html = d.results.map((b) => `<div class="card"><a href="${esc2(b.url)}" target="_blank" rel="noopener" style="display:contents">${coverHtml(b.cover, b.title)}</a>
        <span class="card-t">${esc2(b.title)}</span><span class="card-m">${esc2(b.authors.join(", "))}</span>
        <div style="display:flex;gap:6px;flex-wrap:wrap"><a class="btn btn-sm btn-accent" href="${esc2(b.url)}#downloads" target="_blank" rel="noopener">${icon2("download")}Get the EPUB</a></div></div>`).join("");
      if (more) $2(".grid", out).insertAdjacentHTML("beforeend", html);
      else out.innerHTML = d.results.length ? `<div class="grid">${html}</div>` : "";
      status.textContent = d.results.length || more ? f.q ? `Results for \u201C${f.q}\u201D` : f.sort === "new" ? "Newest releases" : "Most popular" : `Nothing found${f.q ? ` for \u201C${f.q}\u201D` : ""}.`;
      $2("#se-more", view).hidden = !d.hasNext;
    } catch (e) {
      status.className = "status err";
      status.textContent = e.message;
      out.innerHTML = "";
    }
  };
  $2("#se-form", view).onsubmit = (e) => {
    e.preventDefault();
    f.q = $2("#se-form input", view).value.trim();
    run();
  };
  $2("#se-sort", view).onclick = (e) => {
    const b = e.target.closest("[data-s]");
    if (!b) return;
    f.sort = b.dataset.s;
    $$2("#se-sort button", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    run();
  };
  $2("#se-more", view).onclick = () => {
    f.page++;
    run(true);
  };
  $2("#se-import", view).onclick = async () => (await import("./link.js")).openImport(null, { mode: "files" });
  run();
}
async function renderMine(view) {
  setCrumbs2([["Books", "books"], ["Your books", ""]], view);
  const prog = await allProgress();
  const items = lib2.items.filter((i) => i.type !== "manga");
  const active = items.filter((i) => i.status === "reading").sort((a, b) => (prog[b.id]?.updated || b.lastRead || 0) - (prog[a.id]?.updated || a.lastRead || 0));
  const goalOptions = [5, 10, 25, 50, 100];
  const savedGoal = Number(ls2.get("booksFinishGoal", 25));
  const goal = goalOptions.includes(savedGoal) ? savedGoal : 25;
  const finished = items.filter((i) => i.status === "completed").length;
  const readingCount = active.length;
  const planCount = items.filter((i) => i.status === "plan" || i.status === "unread" || !i.status).length;
  const avgPct = items.length ? Math.round(items.reduce((a, i) => a + progressPct(prog[i.id]), 0) / items.length) : 0;
  const statTile = (label, val) => `<div class="panel" style="padding:12px 14px"><div class="muted" style="font-size:11.5px">${label}</div><strong style="font-size:20px;display:block;margin-top:2px">${val}</strong></div>`;
  const monthLeft = Math.max(1, 12 - new Date().getMonth());
  const paceHint = (target) => {
    if (finished >= target) return " \xB7 Goal reached!";
    const need = ((target - finished) / monthLeft).toFixed(1);
    return ` \xB7 ~${need}/mo to finish`;
  };
  view.innerHTML = head("mine", "Ebooks and audiobooks in your library, plus EPUB, PDF and text files you add.") + `
    <div class="toolbar" style="flex-wrap:wrap;gap:8px">
      <button class="btn btn-accent" type="button" id="m-up">${icon2("upload")}Add EPUB, PDF or TXT</button>
      <a class="btn" href="#premium">${icon2("star")}Shared Books (Premium)</a>
      ${planCount ? `<button class="btn" type="button" id="m-rand">${icon2("spark")}Surprise me</button>` : ""}
      <span class="muted" style="font-size:13px">DRM-free files only. Local files stay on this device; Premium can share site-wide.</span>
    </div>
    ${items.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:14px 0">
      ${statTile("Total books", items.length)}
      ${statTile("Reading now", readingCount)}
      ${statTile("Finished", finished)}
      ${statTile("Want to read", planCount)}
      ${statTile("Avg. progress", `${avgPct}%`)}
    </div>` : ""}
    <section class="panel" aria-labelledby="m-goal-title" style="margin:18px 0;padding:16px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
        <div><h2 class="h2" id="m-goal-title" style="margin:0">Reading goal</h2><p id="m-goal-status" class="muted" role="status" aria-live="polite" style="margin:4px 0 0">${finished} of ${goal} finished books${paceHint(goal)}</p></div>
        <div style="display:flex;align-items:center;gap:8px"><label for="m-goal" class="muted">Target</label><select id="m-goal" class="field" style="width:auto" aria-label="Finished books goal">${goalOptions.map((n) => `<option value="${n}" ${n === goal ? "selected" : ""}>${n} books</option>`).join("")}</select></div>
      </div>
      <progress id="m-goal-progress" max="${goal}" value="${Math.min(goal, finished)}" aria-label="Reading goal progress" style="width:100%;height:10px;margin-top:12px"></progress>
    </section>
    ${active.length ? `<section class="section" aria-labelledby="m-continue-title"><h2 class="h2" id="m-continue-title">Continue reading</h2><div class="rail" id="m-active">${active.slice(0, 8).map((i) => itemCard(i, prog[i.id])).join("")}</div></section>` : ""}
    ${items.length ? `<div class="toolbar" style="margin-top:20px;flex-wrap:wrap;gap:8px"><input class="field" id="m-search" type="search" aria-label="Search your books" placeholder="Search title, author or source" style="max-width:300px"><select class="field" id="m-type" style="width:auto" aria-label="Filter by format"><option value="all">All formats</option><option value="book">Ebooks</option><option value="audio">Audiobooks</option></select><select class="field" id="m-status" style="width:auto" aria-label="Filter books by status"><option value="all">All statuses</option><option value="reading">Reading</option><option value="plan">Want to read</option><option value="unread">Unread</option><option value="completed">Finished</option><option value="dropped">Dropped</option></select><select class="field" id="m-sort" style="width:auto" aria-label="Sort your books"><option value="recent">Recently active</option><option value="title">Title A to Z</option><option value="progress">Most progress</option><option value="rating">Highest rated</option><option value="added">Recently added</option></select><button class="btn btn-sm" type="button" id="m-layout" aria-pressed="${ls2.get("booksMineLayout", "grid") === "list"}">${ls2.get("booksMineLayout", "grid") === "list" ? "List view" : "Grid view"}</button><button class="btn btn-sm" type="button" id="m-export">Export CSV</button><button class="btn btn-sm" type="button" id="m-export-json">Export JSON</button><span class="spacer"></span><span class="muted" id="m-count" aria-live="polite"></span></div><div class="grid" id="m-grid"></div><p class="muted" id="m-empty" hidden>No books match these filters.</p>` : emptyState2("No books yet.", "Open any ebook, scan or audiobook and it lands here, or add your own files.")}`;
  $2("#m-up", view).onclick = async () => (await import("./link.js")).openImport(null, { mode: "files" });
  $2("#m-rand", view)?.addEventListener("click", () => {
    const pool = items.filter((i) => i.status === "plan" || i.status === "unread" || !i.status);
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    openItem2(pick);
  });
  $2("#m-goal", view).onchange = (event) => {
    const target = goalOptions.includes(Number(event.target.value)) ? Number(event.target.value) : 25;
    ls2.set("booksFinishGoal", target);
    $2("#m-goal-status", view).textContent = `${finished} of ${target} finished books${paceHint(target)}`;
    $2("#m-goal-progress", view).value = Math.min(target, finished);
    $2("#m-goal-progress", view).max = target;
  };
  const g = $2("#m-grid", view);
  if (!g) return;
  const activeRail = $2("#m-active", view);
  if (activeRail) wireItems(activeRail);
  const currentRows = () => {
    const q = $2("#m-search", view).value.trim().toLocaleLowerCase(), status = $2("#m-status", view).value, type = $2("#m-type", view).value, sort = $2("#m-sort", view).value;
    const rows = items.filter((i) => (status === "all" || i.status === status) && (type === "all" || i.type === type) && (!q || [i.title, i.author, i.series, i.origin, ...(i.tags || [])].some((v) => String(v || "").toLocaleLowerCase().includes(q))));
    rows.sort((a, b) => sort === "title" ? a.title.localeCompare(b.title)
      : sort === "progress" ? progressPct(prog[b.id]) - progressPct(prog[a.id])
      : sort === "rating" ? (Number(b.rating) || 0) - (Number(a.rating) || 0)
      : sort === "added" ? (b.added || 0) - (a.added || 0)
      : (prog[b.id]?.updated || b.lastRead || b.added || 0) - (prog[a.id]?.updated || a.lastRead || a.added || 0));
    return rows;
  };
  const draw = () => {
    const rows = currentRows();
    const layout = ls2.get("booksMineLayout", "grid");
    g.className = layout === "list" ? "list" : "grid";
    g.innerHTML = rows.map((i) => layout === "list" ? itemRow(i, prog[i.id]) : itemCard(i, prog[i.id])).join("");
    $2("#m-count", view).textContent = `${rows.length} of ${items.length} books`;
    $2("#m-empty", view).hidden = rows.length > 0;
    wireItems(g, () => renderMine(view));
  };
  $2("#m-search", view).oninput = draw;
  $2("#m-type", view).onchange = draw;
  $2("#m-status", view).onchange = draw;
  $2("#m-sort", view).onchange = draw;
  $2("#m-layout", view).onclick = (e) => {
    const mode = ls2.get("booksMineLayout", "grid") === "grid" ? "list" : "grid";
    ls2.set("booksMineLayout", mode);
    e.currentTarget.textContent = mode === "list" ? "List view" : "Grid view";
    e.currentTarget.setAttribute("aria-pressed", String(mode === "list"));
    draw();
  };
  $2("#m-export", view).onclick = () => {
    const quote = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const csv = [["Title", "Author", "Format", "Status", "Rating", "Progress", "Source"], ...currentRows().map((i) => [i.title, i.author, i.type === "audio" ? "Audiobook" : "Ebook", i.status || "unread", i.rating || "", `${progressPct(prog[i.id])}%`, i.origin || i.source?.kind || ""])].map((row) => row.map(quote).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" })), a = document.createElement("a");
    a.href = url;
    a.download = "kitsune-books.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  };
  $2("#m-export-json", view).onclick = () => {
    const data = currentRows().map((i) => ({ id: i.id, title: i.title, author: i.author, format: i.type === "audio" ? "audio" : "book", status: i.status || "unread", rating: i.rating || 0, progressPct: progressPct(prog[i.id]), source: i.origin || i.source?.kind || "" }));
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" })), a = document.createElement("a");
    a.href = url;
    a.download = "kitsune-books.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
    toast2(`Exported ${data.length} books as JSON.`);
  };
  draw();
}
var POETS = ["Emily Dickinson", "William Shakespeare", "Edgar Allan Poe", "Walt Whitman", "John Keats", "William Blake", "Christina Rossetti", "Percy Bysshe Shelley", "Lord Byron", "Elizabeth Barrett Browning", "William Wordsworth", "Henry Wadsworth Longfellow"];
async function openJSON(url) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(15e3) });
    if (!r.ok) throw new Error(String(r.status));
    return await r.json();
  } catch {
    const v = await api2("feed?as=json&url=" + encodeURIComponent(url));
    return typeof v === "string" ? JSON.parse(v) : v;
  }
}
async function openEpmcArticle(p) {
  const xmlText = await api2("feed?url=" + encodeURIComponent(`https://www.ebi.ac.uk/europepmc/webservices/rest/${encodeURIComponent(p.pmcid)}/fullTextXML`));
  const doc = new DOMParser().parseFromString(xmlText, "application/xml");
  if (doc.querySelector("parsererror")) throw new Error("Europe PMC returned unreadable XML.");
  const body = doc.querySelector("body");
  if (!body) throw new Error("This result has no open full-text body in Europe PMC.");
  const blocks = [];
  for (const node of body.querySelectorAll("title,p")) {
    if (node.localName === "title" && node.parentElement?.localName === "sec") {
      const heading = node.textContent.trim();
      if (heading) blocks.push(`CHAPTER: ${heading}`);
    } else if (node.localName === "p" && !node.closest("table-wrap,fig,ref-list,fn-group")) {
      const paragraph = node.textContent.replace(/\s+/g, " ").trim();
      if (paragraph) blocks.push(paragraph);
    }
  }
  const abstract = doc.querySelector("abstract")?.textContent.replace(/\s+/g, " ").trim() || p.abstract || "";
  const full = blocks.join("\n\n");
  if (full.length < 300) throw new Error("Europe PMC did not provide enough full text to open this article in the reader.");
  const title = doc.querySelector("article-title")?.textContent.trim() || p.title;
  const authors = p.authors.join(", ");
  const licenses = [...doc.getElementsByTagName("license")].map((n) => n.getAttribute("xlink:href") || n.getAttribute("href") || n.textContent.trim()).filter(Boolean);
  const license = licenses[0] || "Europe PMC Open Access; see source for licence details";
  const id = "epmc-" + String(p.pmcid).toLowerCase();
  const existing = getItem2(id);
  const item = existing || await saveItem2({ id, type: "book", title, author: authors, lang: "en", source: { kind: "text", text: `${title}

Authors: ${authors}
Journal: ${p.journal} (${p.year})

ABSTRACT

${abstract}

${full}

Full text: ${p.fullTextUrl}` }, origin: "Europe PMC (open-access full text)", description: abstract.slice(0, 240), credit: { creator: authors || "Article authors", license, url: p.fullTextUrl }, tags: ["europepmc", "research", "open-access"], status: "reading", rating: 0, added: Math.floor(Date.now() / 1e3) });
  openItem2(item);
}
async function openArxivArticle(p) {
  const cleanId = String(p.id).replace(/^https?:\/\/arxiv\.org\/abs\//, "").replace(/v\d+$/, "");
  const html = await api2("arxiv/html?id=" + encodeURIComponent(cleanId));
  if (!html || html.length < 500) throw new Error("HTML full text is not available for this arXiv paper yet.");
  const doc = new DOMParser().parseFromString(html, "text/html");
  const root = doc.querySelector("main, article, #content, body");
  if (!root) throw new Error("arXiv returned an unreadable paper page.");
  const blocks = [];
  for (const node of root.querySelectorAll("h1,h2,h3,h4,p")) {
    if (node.closest("nav,header,footer,.ltx_bibliography,.ltx_biblist,.ltx_note")) continue;
    const value = node.textContent.replace(/\s+/g, " ").trim();
    if (value.length > 1) blocks.push(/^H[1-4]$/.test(node.tagName) ? `CHAPTER: ${value}` : value);
  }
  const fullText = blocks.join("\n\n");
  if (fullText.length < 500) throw new Error("This arXiv record has no usable HTML full text. Open the PDF or abstract instead.");
  const id = "arxiv-" + cleanId.replace(/[^\w.-]/g, "_");
  const existing = getItem2(id);
  const item = existing || await saveItem2({ id, type: "book", title: p.title, author: p.authors.join(", "), lang: "en", source: { kind: "text", text: `${p.title}

Authors: ${p.authors.join(", ")}
Published: ${p.published}
arXiv:${p.id}

ABSTRACT

${p.summary}

${fullText}

Source: ${p.html}` }, origin: `arXiv:${p.id} (HTML full text)`, description: p.summary.slice(0, 240), credit: { creator: p.authors.join(", ") || "Paper authors", license: "See arXiv record for version and reuse terms", url: p.html }, tags: ["arxiv", "research", "open-access"], status: "reading", rating: 0, added: Math.floor(Date.now() / 1e3) });
  openItem2(item);
}
async function poetry(path) {
  const d = await openJSON("https://poetrydb.org/" + path).catch(() => []);
  return Array.isArray(d) ? d : [];
}
async function renderPoems(view, q0) {
  setCrumbs2([["Books", "books"], ["Poems", ""]], view);
  view.innerHTML = head("poems", "Thousands of classic public-domain poems from PoetryDB. Read them here, or save one to your library to highlight and read aloud.", "pm-form", "Poem title or poet", q0) + `
    <div class="chips" style="margin-bottom:18px">${POETS.map((t) => `<button class="chip" type="button" data-poet="${esc2(t)}">${esc2(t)}</button>`).join("")}<button class="chip" type="button" id="pm-rand">${icon2("star")}Surprise me</button></div>
    <div class="pm-layout"><div><p class="status" id="pm-s"></p><div class="list" id="pm-out"></div></div><article class="pm-read" id="pm-read" hidden></article></div>`;
  const out = $2("#pm-out", view), st = $2("#pm-s", view);
  let list = [];
  const show = (rows, label) => {
    list = rows;
    st.className = "status";
    st.textContent = rows.length ? `${plural2(rows.length, "poem")}${label ? " \xB7 " + label : ""}` : "No poems found. Try a poet's surname.";
    out.innerHTML = rows.slice(0, 200).map((r, i) => `<button class="row" type="button" data-i="${i}" style="grid-template-columns:minmax(0,1fr) auto;text-align:left"><div class="row-main"><strong>${esc2(r.title)}</strong><span class="sub">${esc2(r.author)}</span></div><span class="muted" style="font-size:12px">${r.linecount ? plural2(Number(r.linecount), "line") : ""}</span></button>`).join("");
  };
  const search = async (q) => {
    st.className = "status";
    st.textContent = "Searching PoetryDB\u2026";
    out.innerHTML = "";
    try {
      const e = encodeURIComponent(q);
      const [a, t] = await Promise.all([poetry(`author/${e}/title,author,linecount`), poetry(`title/${e}/title,author,linecount`)]);
      const seen = /* @__PURE__ */ new Set();
      show([...a, ...t].filter((r) => {
        const k = r.author + "|" + r.title;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      }), q);
    } catch (err) {
      st.className = "status err";
      st.textContent = "PoetryDB didn't answer. " + err.message;
    }
  };
  const open = async (r) => {
    const box = $2("#pm-read", view);
    box.hidden = false;
    box.innerHTML = `<p class="status">Loading\u2026</p>`;
    try {
      const full = r.lines ? r : (await poetry(`author,title/${encodeURIComponent(r.author)};${encodeURIComponent(r.title)}:abs`))[0];
      if (!full) throw new Error("That poem didn't load.");
      box.innerHTML = `<p class="eyebrow">${esc2(full.author)}</p><h2 class="h2">${esc2(full.title)}</h2>
        <div class="pm-text">${full.lines.map((l) => l.trim() ? `<p>${esc2(l)}</p>` : "<br>").join("")}</div>
        <div class="linkgrid" style="margin-top:18px"><button class="btn btn-sm btn-accent" type="button" id="pm-save">${icon2("plus")}Save to library</button><button class="btn btn-sm" type="button" id="pm-speak">${icon2("speak")}Read aloud</button><button class="btn btn-sm" type="button" id="pm-copy">${icon2("edit")}Copy</button><a class="btn btn-sm btn-ghost" href="#books/poems/${encodeURIComponent(full.author)}">More by ${esc2(full.author.split(" ").pop())}</a></div>
        <p class="muted" style="font-size:12px;margin-top:14px">Public domain \xB7 from PoetryDB</p>`;
      box.scrollIntoView({ block: "nearest", behavior: "smooth" });
      $2("#pm-copy", box).onclick = async () => {
        try {
          await navigator.clipboard.writeText(`${full.title}
by ${full.author}

${full.lines.join("\n")}`);
          toast2("Poem copied.");
        } catch {
          toast2("Couldn't copy.");
        }
      };
      $2("#pm-speak", box).onclick = (ev) => {
        if (!window.speechSynthesis) return toast2("Read aloud isn't supported in this browser.");
        const btn = ev.currentTarget;
        if (speechSynthesis.speaking) {
          speechSynthesis.cancel();
          btn.lastChild.textContent = "Read aloud";
          return;
        }
        const u = new SpeechSynthesisUtterance(`${full.title}, by ${full.author}. ${full.lines.join(". ")}`);
        u.onend = u.onerror = () => {
          if (btn.isConnected) btn.lastChild.textContent = "Read aloud";
        };
        btn.lastChild.textContent = "Stop";
        speechSynthesis.speak(u);
      };
      $2("#pm-save", box).onclick = async () => {
        const id = ("poem-" + full.author + "-" + full.title).replace(/[^\w-]+/g, "_").slice(0, 120);
        const item = getItem2(id) || await saveItem2({
          id,
          type: "book",
          title: full.title,
          author: full.author,
          lang: "en",
          source: { kind: "text", text: full.lines.join("\n") },
          origin: "PoetryDB (public domain)",
          credit: { creator: full.author, license: "Public domain" },
          description: `A poem by ${full.author}.`,
          tags: ["poetry"],
          status: "reading",
          rating: 0,
          added: Math.floor(Date.now() / 1e3)
        });
        openItem2(item);
      };
    } catch (err) {
      box.innerHTML = `<p class="status err">${esc2(err.message)}</p>`;
    }
  };
  out.addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (b) open(list[Number(b.dataset.i)]);
  });
  $2("#pm-form", view).onsubmit = (e) => {
    e.preventDefault();
    const q = $2("#pm-form input", view).value.trim();
    if (q) search(q);
  };
  $$2("[data-poet]", view).forEach((c) => c.onclick = () => {
    $2("#pm-form input", view).value = c.dataset.poet;
    search(c.dataset.poet);
  });
  $2("#pm-rand", view).onclick = async () => {
    try {
      const r = await poetry("random/12");
      show(r, "random picks");
      if (r[0]) open(r[0]);
    } catch {
    }
  };
  if (q0) search(q0);
  else $2("#pm-rand", view).click();
}
async function renderTextbooks(view, q0) {
  setCrumbs2([["Books", "books"], ["Open textbooks", ""]], view);
  view.innerHTML = head("textbooks", "Over 2,000 free, openly licensed college textbooks, reviewed by faculty. Read them online or download the PDF or EPUB from the publisher.", "tb-form", "Subject or title, e.g. chemistry", q0) + `
    <div class="chips" style="margin-bottom:18px">${["Biology", "Chemistry", "Physics", "Calculus", "Statistics", "Psychology", "Economics", "History", "Computer science", "Writing", "Art", "Japanese"].map((t) => `<button class="chip" type="button" data-t="${esc2(t)}">${esc2(t)}</button>`).join("")}</div>
    <p class="status" id="tb-s"></p><div class="book-cards" id="tb-out"></div><div class="more"><button class="btn" type="button" id="tb-more" hidden>Load more</button></div>`;
  const f = { q: q0, page: 1 };
  const run = async (more = false) => {
    if (!more) {
      f.page = 1;
      $2("#tb-out", view).innerHTML = "";
    }
    const st = $2("#tb-s", view);
    st.className = "status";
    st.textContent = "Searching the Open Textbook Library\u2026";
    try {
      const p = new URLSearchParams({ page: String(f.page), ...f.q ? { q: f.q } : {} });
      const d = await openJSON("https://open.umn.edu/opentextbooks/textbooks.json?" + p);
      if (!Array.isArray(d?.data)) throw new Error("The Open Textbook Library didn't answer. Try again in a moment.");
      $2("#tb-out", view).insertAdjacentHTML("beforeend", d.data.map((b) => {
        const fm = (b.formats || []).filter((x) => x.url && !x.price?.cents);
        const by = (b.contributors || []).filter((c) => /author/i.test(c.contribution || "author")).map((c) => [c.first_name, c.last_name].filter(Boolean).join(" ")).slice(0, 2).join(", ");
        return `<div class="bcard" style="grid-template-columns:1fr"><div><strong>${esc2(b.title)}</strong><span class="au">${esc2(by || (b.publishers || [])[0]?.name || "")}${b.copyright_year ? " \xB7 " + b.copyright_year : ""}</span>
          <p class="sm">${esc2(String(b.description || "").replace(/<[^>]+>/g, "").slice(0, 220))}</p>
          <div class="meta"><span class="pill completed">${esc2(b.license || "Open licence")}</span>${(b.subjects || []).slice(0, 2).map((x) => `<span class="pill">${esc2(x.name)}</span>`).join("")}</div>
          <div class="linkgrid" style="margin-top:10px">${fm.slice(0, 4).map((x) => `<a class="btn btn-sm${x.type === "Online" ? " btn-accent" : ""}" href="${esc2(x.url)}" target="_blank" rel="noopener">${esc2(x.type === "Online" ? "Read online" : x.type)} \u2197</a>`).join("")}<a class="btn btn-sm btn-ghost" href="${esc2(b.url)}" target="_blank" rel="noopener">Reviews \u2197</a></div></div></div>`;
      }).join(""));
      st.textContent = d.data.length || more ? `${(d.links?.total_count || d.data.length).toLocaleString()} open textbooks${f.q ? ` for \u201C${f.q}\u201D` : ""}` : "No textbooks found. Try a broader subject.";
      $2("#tb-more", view).hidden = !d.links?.next;
    } catch (e) {
      st.className = "status err";
      st.textContent = e.message;
    }
  };
  $2("#tb-form", view).onsubmit = (e) => {
    e.preventDefault();
    f.q = $2("#tb-form input", view).value.trim();
    run();
  };
  $$2("[data-t]", view).forEach((c) => c.onclick = () => {
    f.q = c.dataset.t;
    $2("#tb-form input", view).value = f.q;
    run();
  });
  $2("#tb-more", view).onclick = () => {
    f.page++;
    run(true);
  };
  run();
}
async function renderFree(view, target = "") {
  setCrumbs2([["Books", "books"], ["Originals & free", ""]], view);
  const { ORIGINALS, CLASSICS, SERIES, CREATOR_THEMES, buildCreatorCoverSvg, creatorCoverDataUrl, getCreatorOriginals, publishCreatorOriginal, removeCreatorOriginal, addOriginal, addClassic, addSeriesItem, itemOut, daysUntilOut } = await import("../originals.js");
  const kids = (await import("../profiles.js")).isKids();
  const creatorWorks = (await getCreatorOriginals()).filter((x) => !(kids && x.mature));
  const outDate = (e) => !e?.release ? "" : new Date(e.release).toLocaleDateString(void 0, { month: "short", day: "numeric" });
  const coverOrFallback = (src, title, cls = "") => src ? `<img${cls ? ` class="${cls}"` : ""} src="${esc2(src)}" alt="" loading="lazy">` : `<div class="sched-cover-fallback${cls ? ` ${cls}` : ""}" aria-hidden="true"><span>${esc2((title || "K").replace(/[^A-Za-z0-9 ]/g, "").trim().split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("").toUpperCase() || "K")}</span></div>`;
  const series = SERIES.filter((x) => !(kids && x.mature));
  const seriesLogo = (id) => ({
    "the-vow-auditor": "vow-auditor",
    "the-night-bridge": "night-bridge",
    "madison-nomad": "madison-nomad",
    blackwood: "blackwood-university",
    "the-rain-appeal": "rain-appeal",
    "dead-letter-lease": "dead-letter-lease",
    "last-save-lunch": "last-save-lunch",
    "borrowed-hours": "borrowed-hours",
    "low-water-cinema": "low-water-cinema",
    "hollow-pine-post": "hollow-pine-post",
    "every-door-at-once": "every-door-at-once",
    "lake-library": "lake-library",
    backrooms: "backrooms",
    cinderbell: "cinderbell",
    bureau: "bureau",
    dreadco: "dreadco",
    "lux-velvette": "lux-velvette",
    "moon-repair-club": "moon-repair-club",
    "paper-dragon-post": "paper-dragon-post",
    "saltwind-kitchen": "saltwind-kitchen"
  })[id] || id;
  const mangaLogo = (name) => ({ "Blackwood University": "blackwood-university", "Pell's Bindery": "pells-bindery" })[name] || String(name).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const total = CLASSICS.reduce((a, [, l]) => a + l.length, 0);
  const prog = await allProgress();
  const state = (id) => {
    const it = getItem2(id), pct = prog[id]?.pos > 0 ? progressPct(prog[id]) : 0;
    const p = prog[id];
    const done = it?.status === "completed" || pct >= 100 || !!(p && p.total > 2 && p.pos >= p.total - 2);
    return { have: !!it, done, pct: done ? 100 : pct };
  };
  const pillText = (s) => s.done ? "Finished \u2713" : s.pct > 0 ? `${s.pct}% read` : s.have ? "In your library" : "Read";
  const SHOW = 8;
  const followedIds = new Set((await kvGet("scheduledFollows", []) || []).map(String));
  const seenOut = { ...await kvGet("scheduledSeenOut", {}) || {} };
  const detectCadence = (locked) => {
    if (locked.length < 2) return "";
    const dates = locked.slice(0, 6).map((e) => Date.parse(e.release)).filter(Number.isFinite);
    if (dates.length < 2) return "";
    const gaps = [];
    for (let i = 1; i < dates.length; i++) {
      const d = Math.round((dates[i] - dates[i - 1]) / 864e5);
      if (d > 0) gaps.push(d);
    }
    if (!gaps.length) return "";
    const mid = gaps.sort((a, b) => a - b)[Math.floor(gaps.length / 2)];
    if (mid <= 1) return "Daily";
    if (mid <= 4) return "Twice weekly";
    if (mid <= 8) return "Weekly";
    if (mid <= 16) return "Biweekly";
    if (mid <= 35) return "Monthly";
    return `Every ~${mid}d`;
  };
  const seriesHead = (x) => {
    const items = x.items || [];
    const out = items.filter(itemOut);
    const lockedItems = items.filter((e) => !itemOut(e)).sort((a, b) => Date.parse(a.release || "9999-12-31") - Date.parse(b.release || "9999-12-31"));
    const nextDrop = lockedItems[0] || null;
    const nextDropDays = nextDrop ? daysUntilOut(nextDrop) : 0;
    const cadence = detectCadence(lockedItems);
    const st2 = out.map((e) => state(e.id));
    const read = st2.filter((s) => s.done).length, started = st2.some((s) => s.pct > 0);
    const ni = st2.findIndex((s) => !s.done), next = ni >= 0 ? out[ni] : null;
    const go = !out.length ? { id: null, label: nextDrop ? `Premieres ${outDate(nextDrop)}` : items[0] ? `First entry unlocks ${outDate(items[0])}` : "Coming soon" } : !started ? { id: out[0].id, label: `Start with ${out[0].label}` } : next ? { id: next.id, label: `${st2[ni].pct > 0 ? "Continue" : "Next"}: ${next.title.replace(/^Incarnate: /, "")}` } : { id: out[0].id, label: "Read again from the start" };
    return { read, started, go, out: out.length, locked: lockedItems.length, nextDrop, nextDropDays, cadence, isScheduledOnly: out.length === 0 && lockedItems.length > 0, hasUpcoming: lockedItems.length > 0 };
  };
  const seriesMeta = new Map(series.map((x) => [x.id, seriesHead(x)]));
  const newlyReleased = [];
  let seenChanged = false;
  for (const x of series) {
    if (!followedIds.has(x.id)) continue;
    const sh = seriesMeta.get(x.id);
    if (seenOut[x.id] != null && sh.out > seenOut[x.id]) {
      const latest = (x.items || []).filter(itemOut).at(-1);
      if (latest) newlyReleased.push({ series: x, item: latest, count: sh.out - seenOut[x.id] });
    }
    if (seenOut[x.id] !== sh.out) {
      seenOut[x.id] = sh.out;
      seenChanged = true;
    }
  }
  if (seenChanged) kvSet("scheduledSeenOut", seenOut);
  const downloadIcs = (events, filename = "kitsune-release-schedule.ics") => {
    const stamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    const escIcs = (s) => String(s || "").replace(/[\\,;]/g, "\\$&").replace(/\r?\n/g, "\\n");
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kitsune//Release Schedule//EN", "CALSCALE:GREGORIAN"];
    for (const { series: x, item } of events) {
      if (!item?.release) continue;
      const d = item.release.replace(/-/g, "");
      const nextDay = new Date(Date.parse(item.release + "T00:00:00Z") + 864e5).toISOString().slice(0, 10).replace(/-/g, "");
      lines.push("BEGIN:VEVENT", `UID:${item.id}@kitsune`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${nextDay}`, `SUMMARY:${escIcs(`${x.title} \u2014 ${item.label}: ${item.title}`)}`, `DESCRIPTION:${escIcs(item.blurb || x.blurb || "")}`, "END:VEVENT");
    }
    lines.push("END:VCALENDAR");
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" })), download: filename });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
  };
  const scheduledList = series.map((x) => ({ series: x, meta: seriesMeta.get(x.id), items: x.items || [] })).filter(({ meta }) => meta.hasUpcoming).sort((a, b) => Date.parse(a.meta.nextDrop?.release || "9999-12-31") - Date.parse(b.meta.nextDrop?.release || "9999-12-31"));
  const upcomingPremieres = scheduledList.filter(({ meta }) => meta.isScheduledOnly);
  const releasingSeries = scheduledList.filter(({ meta }) => !meta.isScheduledOnly);
  const thisWeekCount = scheduledList.filter(({ meta }) => meta.nextDropDays <= 7).length;
  const soonest = scheduledList[0];
  const countdownText = (days) => days <= 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;
  const weekTag = (days) => days <= 7 ? ` \xB7 This week` : "";
  const upcomingTimeline = series.flatMap((x) => (x.items || []).filter((e) => !itemOut(e) && e.release).map((e) => ({ series: x, item: e, ts: Date.parse(e.release) }))).sort((a, b) => a.ts - b.ts).slice(0, 18);
  const timelineByDate = [];
  for (const row of upcomingTimeline) {
    const key = row.item.release;
    let group = timelineByDate.find((g) => g.date === key);
    if (!group) {
      group = { date: key, days: daysUntilOut(row.item), rows: [] };
      timelineByDate.push(group);
    }
    group.rows.push(row);
  }
  view.innerHTML = head("free", "Stories and manga made for Kitsune, plus a hand-picked shelf of free classics. All free, all yours to keep.", null, null) + `
    <section class="section orig-hero"><div class="orig-hero-art"><img src="/originals/kitsu-delivers-1/000.svg" alt="Kitsu Delivers cover"></div>
      <div><h2 class="h1 feature-logo-heading"><img class="feature-logo" width="512" height="198" src="/originals/feature-logos/originals.png" alt="Kitsune Originals"></h2>
        <p class="lede" style="margin:0 0 16px">Original short stories and manga written and drawn for this app. They come with Kitsune, work offline, and are free to share under Creative Commons BY 4.0.</p>
        <div class="linkgrid"><button class="btn btn-accent" type="button" data-orig="orig-kitsu-1">${icon2("book")}Read Kitsu Delivers</button><button class="btn btn-on-dark" type="button" id="fr-orig-all">${icon2("plus")}Add all originals</button><button class="btn btn-on-dark" type="button" id="fr-creator-btn">${icon2("edit")}Creator Program</button><a class="btn btn-on-dark" href="#lore">${icon2("list")}Originals wiki</a></div></div></section>
    <section class="section" id="creator-program" style="padding:18px;border:1px solid var(--line);border-radius:14px;background:var(--card)">
      <div class="section-head" style="align-items:flex-start;gap:12px">
        <div>
          <p class="eyebrow" style="margin:0">Kitsune Creator Program</p>
          <h2 class="h2" style="margin:4px 0 4px">Write &amp; Publish Your Own Original</h2>
          <p class="muted" style="margin:0;font-size:13.5px">Publish standalone short stories or new episodes for any Kitsune series straight to your offline library with an auto-generated cover, or export a .txt + .svg submission kit.</p>
        </div>
        <button class="btn btn-accent" type="button" id="cp-toggle">${icon2("plus")}New Original</button>
      </div>
      ${creatorWorks.length ? `<div class="orig-grid" style="margin-top:14px">${creatorWorks.map((c) => `<div class="orig-card" style="position:relative">
        <button type="button" data-cp-open="${esc2(c.id)}" style="display:flex;gap:12px;align-items:flex-start;background:none;border:0;color:inherit;text-align:left;padding:0;width:100%;cursor:pointer">
          <img src="${c.cover}" alt="" loading="lazy">
          <span><span class="eyebrow">${esc2(c.seriesTitle || "Creator Original")} \xB7 ${c.minutes} min</span><strong>${esc2(c.title)}</strong><span class="muted">${esc2(c.blurb)}</span>
          <span class="pill">By ${esc2(c.author)}</span></span>
        </button>
        <button type="button" class="link-btn" data-cp-edit="${esc2(c.id)}" title="Edit creator original" style="position:absolute;top:8px;right:34px;font-size:12px;opacity:.75">Edit</button>
        <button type="button" class="link-btn" data-cp-del="${esc2(c.id)}" title="Remove creator original" style="position:absolute;top:8px;right:10px;font-size:12px;opacity:.7">\u2715</button>
      </div>`).join("")}</div>` : `<p class="muted" style="margin:12px 0 0;font-size:13px">No creator originals published yet. Click <strong>New Original</strong> to write your first story.</p>`}
      <form id="cp-studio" hidden style="margin-top:16px;padding-top:16px;border-top:1px solid var(--line);display:grid;grid-template-columns:minmax(0,1fr) 210px;gap:18px;align-items:start">
        <div style="display:grid;gap:10px">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <label style="display:grid;gap:4px;font-size:12.5px">Title *<input class="in" id="cp-title" type="text" placeholder="e.g. Calypso: Detention" required></label>
            <label style="display:grid;gap:4px;font-size:12.5px">Pen Name<input class="in" id="cp-author" type="text" placeholder="Your name or handle" value="Kitsune Creator"></label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">
            <label style="display:grid;gap:4px;font-size:12.5px">Series (optional)<select class="in" id="cp-series"><option value="">Standalone Original</option>${series.map((x) => `<option value="${esc2(x.id)}">${esc2(x.title)}</option>`).join("")}</select></label>
            <label style="display:grid;gap:4px;font-size:12.5px">Cover Theme<select class="in" id="cp-theme">${Object.entries(CREATOR_THEMES).map(([k, v]) => `<option value="${k}">${esc2(v.label)}</option>`).join("")}</select></label>
            <label style="display:grid;gap:4px;font-size:12.5px">License<select class="in" id="cp-license"><option value="Creative Commons Attribution 4.0 (CC BY 4.0)">CC BY 4.0 (Shareable)</option><option value="\xA9 the author. All rights reserved.">All Rights Reserved</option></select></label>
          </div>
          <label style="display:grid;gap:4px;font-size:12.5px">Blurb<input class="in" id="cp-blurb" type="text" placeholder="One-sentence hook for the Originals shelf"></label>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:12px">
            <span class="muted">Templates:</span>
            <button class="btn btn-ghost" type="button" data-cp-tpl="calypso" style="padding:4px 9px;font-size:12px">Calypso Voice</button>
            <button class="btn btn-ghost" type="button" data-cp-tpl="blackwood" style="padding:4px 9px;font-size:12px">Blackwood Script</button>
            <button class="btn btn-ghost" type="button" data-cp-tpl="bureau" style="padding:4px 9px;font-size:12px">Bureau Memo</button>
            <label class="btn btn-ghost" style="padding:4px 9px;font-size:12px;cursor:pointer">Import .txt<input id="cp-import" type="file" accept=".txt,.md,text/plain" hidden></label>
            <span class="muted" id="cp-stats" style="margin-left:auto">0 words \xB7 1 min read</span>
          </div>
          <label style="display:grid;gap:4px;font-size:12.5px">Story / Script *<textarea class="in" id="cp-text" rows="8" placeholder="Write or paste your story here\u2026" required style="resize:vertical;font-family:inherit;line-height:1.5"></textarea></label>
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between">
            <label style="display:inline-flex;gap:6px;align-items:center;font-size:12.5px"><input type="checkbox" id="cp-mature"> Mature content (hide on Kids profiles)</label>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn btn-on-dark" type="button" id="cp-export">${icon2("download")}Export .txt + .svg</button>
              <button class="btn btn-accent" type="submit" id="cp-publish">${icon2("plus")}Publish &amp; Read</button>
            </div>
          </div>
          <p class="status" id="cp-status" style="margin:0"></p>
        </div>
        <div style="display:grid;gap:8px;justify-items:center">
          <img id="cp-preview" src="${creatorCoverDataUrl({})}" alt="Cover preview" style="width:180px;height:270px;border-radius:10px;border:1px solid var(--line);object-fit:cover;box-shadow:0 8px 24px rgba(0,0,0,.35)">
          <span class="muted" style="font-size:11.5px;text-align:center">Live 600\xD7900 SVG cover</span>
        </div>
      </form>
    </section>
    <section class="section"><div class="orig-grid">${ORIGINALS.map((o) => `<button class="orig-card" type="button" data-orig="${o.id}">
      <img src="${o.cover}" alt="" loading="lazy"><span><span class="eyebrow">${o.type === "manga" ? "Manga" : esc2(o.label || "Short story")} \xB7 ${o.minutes} min</span><strong>${esc2(o.title)}</strong>${o.type === "manga" && o.series ? `<img class="orig-manga-series-logo" src="/originals/series-logos/${mangaLogo(o.series)}.png" alt="${esc2(o.series)} series logo" loading="lazy" onerror="this.hidden=true">` : ""}<span class="muted">${esc2(o.blurb)}</span>
      <span class="pill" data-have="${o.id}">${getItem2(o.id) ? "In your library" : "Read free"}</span></span></button>`).join("")}</div></section>
    ${scheduledList.length ? `<section class="section sched-panel" id="orig-schedule" aria-labelledby="orig-schedule-heading">
      ${newlyReleased.length ? `<div class="sched-new-banner" role="status"><span><strong>New episode${newlyReleased.length === 1 ? "" : "s"} unlocked!</strong> ${newlyReleased.map((n) => `${esc2(n.series.title)} (${esc2(n.item.label)})`).join(" \xB7 ")}</span><button class="btn btn-sm btn-accent" type="button" data-sitem="${esc2(newlyReleased[0].item.id)}">${icon2("book")}Read ${esc2(newlyReleased[0].item.label)}</button></div>` : ""}
      <div class="sched-panel-head">
        <div>
          <p class="eyebrow">Release calendar</p>
          <h2 class="h2" id="orig-schedule-heading">Scheduled series &amp; upcoming drops</h2>
          <p class="muted">${releasingSeries.length} actively releasing \xB7 ${upcomingPremieres.length} premiering soon${soonest?.meta.nextDrop ? ` \xB7 Next drop <strong>${esc2(outDate(soonest.meta.nextDrop))}</strong> (${esc2(countdownText(soonest.meta.nextDropDays))})` : ""}</p>
        </div>
        <div class="sched-panel-actions">
          ${thisWeekCount ? `<button class="btn btn-sm btn-accent" type="button" data-sched-filter="week">This week (${thisWeekCount})</button>` : ""}
          <button class="btn btn-sm" type="button" data-sched-filter="releasing">Releasing (${releasingSeries.length})</button>
          <button class="btn btn-sm" type="button" data-sched-filter="upcoming">Premieres (${upcomingPremieres.length})</button>
          <button class="btn btn-sm" type="button" data-sched-filter="following" id="sched-following-btn">Following (<span id="sched-follow-count">${followedIds.size}</span>)</button>
          <button class="btn btn-sm btn-ghost" type="button" id="sched-export-ics">${icon2("download")}Export .ics</button>
        </div>
      </div>
      <div class="sched-rail" role="list" aria-label="Next scheduled episodes">
        ${scheduledList.map(({ series: x, meta, items }) => {
    const drop = meta.nextDrop;
    const cover = drop?.cover || items[0]?.cover || x.cover || "";
    const following = followedIds.has(x.id);
    return `<article class="sched-card${meta.isScheduledOnly ? " is-premiere" : ""}" role="listitem">
            <div class="sched-card-top">
              ${coverOrFallback(cover, x.title, "sched-card-cover")}
              <div class="sched-card-info">
                <span class="sched-badge ${meta.isScheduledOnly ? "is-premiere" : "is-releasing"}">${icon2("clock")}${meta.isScheduledOnly ? "Premiere" : "Next drop"} \xB7 ${esc2(outDate(drop))}</span>
                <strong class="sched-card-series">${esc2(x.title)}</strong>
                <span class="sched-card-ep">${esc2(drop?.label || "Upcoming")}: ${esc2(drop?.title || "TBA")}</span>
                <span class="sched-card-countdown">${esc2(countdownText(meta.nextDropDays))}${esc2(weekTag(meta.nextDropDays))}${meta.cadence ? ` \xB7 ${esc2(meta.cadence)}` : ""} \xB7 ${meta.out}/${items.length} out</span>
              </div>
            </div>
            <div class="sched-card-foot">
              <progress class="sched-progress" max="${Math.max(1, items.length)}" value="${meta.out}" aria-label="${esc2(x.title)} release progress: ${meta.out} of ${items.length} released"></progress>
              <button class="btn btn-sm ${following ? "btn-accent" : "btn-ghost"}" type="button" data-sched-follow="${esc2(x.id)}" aria-pressed="${following}">${following ? "Following \u2713" : "Follow"}</button>
              <button class="btn btn-sm btn-ghost" type="button" data-jump-series="${esc2(x.id)}">View ${icon2("next")}</button>
            </div>
          </article>`;
  }).join("")}
      </div>
      ${timelineByDate.length ? `<details class="sched-timeline">
        <summary class="sched-timeline-sum"><span>Upcoming release timeline (${upcomingTimeline.length} next drops)</span><span class="muted">Chronological list</span></summary>
        <div class="sched-timeline-list">
          ${timelineByDate.map((g) => `<div class="sched-day">
            <div class="sched-day-head"><strong>${(/* @__PURE__ */ new Date(g.date + "T12:00:00")).toLocaleDateString(void 0, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}</strong><span class="sched-badge is-releasing">${esc2(countdownText(g.days))}</span></div>
            <div class="sched-day-items">${g.rows.map(({ series: x, item }) => `<button class="sched-day-row" type="button" data-jump-series="${esc2(x.id)}"><span class="sched-day-series">${esc2(x.title)}</span><span class="sched-day-ep">${esc2(item.label)}: ${esc2(item.title)}</span>${icon2("next")}</button>`).join("")}</div>
          </div>`).join("")}
        </div>
      </details>
      <details class="sched-timeline sched-cal-wrap">
        <summary class="sched-timeline-sum"><span>Monthly release calendar</span><span class="muted">Interactive date grid</span></summary>
        <div class="sched-cal-body">
          <div class="sched-cal-nav">
            <button type="button" class="btn btn-sm btn-ghost" data-cal-nav="-1" aria-label="Previous month">\u2190</button>
            <strong id="sched-cal-label"></strong>
            <button type="button" class="btn btn-sm btn-ghost" data-cal-nav="1" aria-label="Next month">\u2192</button>
          </div>
          <div class="sched-cal-weekdays"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div>
          <div class="sched-cal-grid" id="sched-cal-grid"></div>
          <div class="sched-cal-detail" id="sched-cal-detail"></div>
        </div>
      </details>` : ""}
    </section>` : ""}
    <section class="section orig-finder" aria-label="Find an original series"><div class="orig-finder-head"><div><p class="eyebrow">Find your next read</p><h2 class="h2">Originals finder</h2><p class="muted">Search every series and narrow the shelf by your reading progress.</p></div><button class="btn btn-accent" id="orig-random" type="button">${icon2("spark")}Pick an unread episode</button></div><div class="orig-finder-controls"><label class="orig-finder-search">${icon2("search")}<input class="in" id="orig-series-query" type="search" placeholder="Search series, episodes, or story details" autocomplete="off"><button type="button" class="link-btn" id="orig-series-clear" aria-label="Clear search" hidden>Clear</button></label><label>Status<select class="in" id="orig-series-status"><option value="all">All series</option><option value="unread">Unread episodes</option><option value="started">In progress</option><option value="finished">Finished</option><option value="releasing">Releasing (scheduled)</option><option value="week">Dropping this week</option><option value="upcoming">Premiering soon</option><option value="following">Followed schedule</option></select></label><label>Sort<select class="in" id="orig-series-sort"><option value="catalog">Catalog order</option><option value="soonest">Next drop soonest</option><option value="az">Title A to Z</option><option value="episodes">Most episodes</option><option value="short">Fewest episodes</option><option value="progress">Progress first</option></select></label><span class="orig-finder-count" id="orig-series-count" aria-live="polite"></span></div></section>
    <div id="orig-series-list">${series.map((x) => {
    const items = x.items || [], sh = seriesHead(x), lead = items.find((i) => /^(Episode 1|Book One)/.test(i.label)) || items[0] || {};
    const bannerCover = lead.cover || x.cover || "";
    const following = followedIds.has(x.id);
    return `<section class="section orig-series${sh.isScheduledOnly ? " is-scheduled-series" : ""}" data-series="${x.id}" id="series-${x.id}" style="content-visibility:auto;contain-intrinsic-size:640px">
      <div class="series-banner" data-tint="${bannerCover}" style="${bannerCover ? `--cover:url('${bannerCover}')` : ""}">
        ${coverOrFallback(bannerCover, x.title, "series-banner-cover")}
        <div class="series-banner-txt"><p class="eyebrow">Original series \xB7 ${items.length} ${items.length === 1 ? "entry" : "entries"}${x.mature ? ` \xB7 <span class="pill mature">Mature</span>` : ""}${sh.hasUpcoming ? ` \xB7 <span class="sched-badge ${sh.isScheduledOnly ? "is-premiere" : "is-releasing"}">${icon2("clock")}${sh.isScheduledOnly ? `Premieres ${esc2(outDate(sh.nextDrop))}` : `Next: ${esc2(outDate(sh.nextDrop))}`}${sh.nextDropDays > 0 ? ` \xB7 ${esc2(countdownText(sh.nextDropDays))}` : ""}${sh.cadence ? ` \xB7 ${esc2(sh.cadence)}` : ""}</span>` : ""}</p><div class="series-brand"><h2 class="h1 series-title">${esc2(x.title)}</h2><img class="series-wordmark" src="/originals/series-logos/${seriesLogo(x.id)}.png" alt="${esc2(x.title)} logo" loading="lazy" onerror="this.hidden=true"></div>
          <p class="series-banner-blurb">${esc2(x.blurb)}</p>${x.note ? `<p class="series-banner-note">${esc2(x.note)}</p>` : ""}
          ${sh.started ? `<div class="series-prog" aria-label="Read ${sh.read} of ${items.length}"><span class="series-prog-bar"><i style="width:${Math.round(sh.read / (items.length || 1) * 100)}%"></i></span><span>Read ${sh.read} of ${items.length}</span></div>` : ""}
          ${sh.hasUpcoming ? `<div class="series-sched-bar"><progress class="sched-progress" max="${Math.max(1, items.length)}" value="${sh.out}" aria-label="${sh.out} of ${items.length} entries released"></progress><span>${sh.out} of ${items.length} released \xB7 ${sh.locked} scheduled${sh.out > sh.read ? ` \xB7 Catch up: ${sh.out - sh.read} unread before ${esc2(outDate(sh.nextDrop))}` : ""}</span></div>` : ""}
          <div class="linkgrid" style="margin-top:14px"><button class="btn btn-accent" type="button" ${sh.go.id ? `data-sitem="${sh.go.id}"` : "disabled"}>${icon2(sh.go.id ? "book" : "clock")}${esc2(sh.go.label)}</button><button class="btn btn-on-dark" type="button" data-series-all="${x.id}" ${sh.locked ? `data-some="${sh.locked}"` : ""} ${sh.out === 0 ? "disabled" : ""}>${icon2("plus")}Add all${sh.locked ? " out now" : ""}</button>${sh.hasUpcoming ? `<button class="btn btn-on-dark" type="button" data-sched-follow="${esc2(x.id)}" aria-pressed="${following}">${following ? "Following \u2713" : "Follow schedule"}</button>` : ""}<a class="btn btn-on-dark" href="#lore/s/${x.id}">${icon2("list")}Wiki</a>${x.spinoff ? `<a class="btn btn-on-dark" href="#books/free/${esc2(x.spinoff.id)}">${esc2(x.spinoff.title)}</a>` : ""}</div></div>
      </div>
      ${items.length > SHOW || sh.started || sh.locked > 0 ? `<div class="series-tools"><div class="seg" role="group" aria-label="Show"><button type="button" data-sf="all" aria-pressed="true">All ${items.length}</button>${sh.out > 0 && sh.locked > 0 ? `<button type="button" data-sf="out" aria-pressed="false">Out now ${sh.out}</button>` : ""}${sh.out > 0 ? `<button type="button" data-sf="unread" aria-pressed="false">Unread ${sh.out - sh.read}</button>` : ""}${sh.locked > 0 ? `<button type="button" data-sf="locked" aria-pressed="false">Scheduled ${sh.locked}</button>` : ""}</div></div>` : ""}
      <div class="orig-grid">${items.map((e, i) => {
      const s = state(e.id), out = itemOut(e);
      if (!out) {
        const d = daysUntilOut(e);
        return `<button class="orig-card is-locked" type="button" data-sched-preview="${esc2(x.id)}:${esc2(e.id)}" data-out="false" data-done="false" ${i >= SHOW ? "hidden" : ""}>${coverOrFallback(e.cover, e.title)}<span><span class="eyebrow">${i + 1} \xB7 ${esc2(e.label)}${e.kind === "script" ? " \xB7 Script" : e.minutes ? ` \xB7 ${e.minutes} min` : " \xB7 Novel"}</span><strong>${esc2(e.title)}</strong><span class="muted">${esc2(e.blurb)}</span><span class="pill sched-lock-pill">${icon2("clock")}Unlocks ${outDate(e)}${d > 1 ? ` \xB7 in ${d} days` : d === 1 ? " \xB7 tomorrow" : ""}</span></span></button>`;
      }
      return `<button class="orig-card${s.done ? " is-done" : ""}" type="button" data-sitem="${e.id}" data-out="true" data-done="${s.done}" ${i >= SHOW ? "hidden" : ""}>${coverOrFallback(e.cover, e.title)}<span><span class="eyebrow">${i + 1} \xB7 ${esc2(e.label)}${e.kind === "script" ? " \xB7 Script" : e.minutes ? ` \xB7 ${e.minutes} min` : " \xB7 Novel"}</span><strong>${esc2(e.title)}</strong><span class="muted">${esc2(e.blurb)}</span>
        <span class="pill${s.done ? " pill-done" : ""}" data-have="${e.id}">${pillText(s)}</span>${s.pct > 0 && !s.done ? `<span class="card-prog"><i style="width:${s.pct}%"></i></span>` : ""}</span></button>`;
    }).join("")}</div>
      ${items.length > SHOW ? `<button class="btn btn-ghost series-more" type="button" data-smore="${x.id}">Show all ${items.length}</button>` : ""}
      <p class="muted" style="font-size:12px;margin-top:10px">${esc2(x.rights)}</p></section>`;
  }).join("")}</div>
    <section class="section"><div class="section-head"><div><h2 class="h2">Free classics</h2><p class="muted" style="margin:4px 0 0;font-size:13.5px">${total} public-domain books from Project Gutenberg. Add one to read it, or add a whole shelf and keep it offline.</p></div>
      <button class="btn btn-accent" type="button" id="fr-all">${icon2("download")}Add all ${total} & keep offline</button></div><p class="status" id="fr-s"></p>
      ${CLASSICS.map(([name, list], gi) => `<details class="section" style="margin-top:14px" data-classics-shelf="${gi}"${gi === 0 ? " open" : ""}><summary class="section-head" style="cursor:pointer;list-style:none"><h3 class="h3" style="margin:0">${esc2(name)} <span class="muted" style="font-size:13px;font-weight:400">(${list.length})</span></h3><button class="link-btn" type="button" data-shelf="${gi}">${icon2("download")}Add shelf & keep offline</button></summary>
        <div class="grid se-row" style="margin-top:12px" data-classics-grid="${gi}"${gi === 0 ? ' data-rendered="1"' : ""}>${gi === 0 ? list.map(([id, t]) => `<button class="card" type="button" data-gb="${id}" data-t="${esc2(t)}">${coverHtml(`https://www.gutenberg.org/cache/epub/${id}/pg${id}.cover.medium.jpg`, t, { own: !!getItem2("gb-" + id) })}<span class="card-t">${esc2(t)}</span><span class="card-m" data-gbm="${id}">${getItem2("gb-" + id)?.source?.cachedText ? "Offline \u2713" : "Free \xB7 public domain"}</span></button>`).join("") : ""}</div></details>`).join("")}
    </section>`;
  $$2("details[data-classics-shelf]", view).forEach((det) => {
    det.addEventListener("toggle", () => {
      if (!det.open) return;
      const gi = +det.dataset.classicsShelf;
      const grid = det.querySelector(`[data-classics-grid="${gi}"]`);
      if (!grid || grid.dataset.rendered) return;
      grid.dataset.rendered = "1";
      const list = CLASSICS[gi]?.[1] || [];
      grid.innerHTML = list.map(([id, t]) => `<button class="card" type="button" data-gb="${id}" data-t="${esc2(t)}">${coverHtml(`https://www.gutenberg.org/cache/epub/${id}/pg${id}.cover.medium.jpg`, t, { own: !!getItem2("gb-" + id) })}<span class="card-t">${esc2(t)}</span><span class="card-m" data-gbm="${id}">${getItem2("gb-" + id)?.source?.cachedText ? "Offline \u2713" : "Free \xB7 public domain"}</span></button>`).join("");
    });
  });
  if (target) requestAnimationFrame(() => view.querySelector("#series-" + CSS.escape(target))?.scrollIntoView({ block: "start", behavior: "smooth" }));
  const applySeriesFinder = () => {
    const query = $2("#orig-series-query", view).value.trim().toLocaleLowerCase();
    const status = $2("#orig-series-status", view).value;
    const sort = $2("#orig-series-sort", view).value;
    const sections = $$2(".orig-series", view);
    const visible = [];
    for (const section of sections) {
      const seriesId = section.dataset.series, meta = seriesMeta.get(seriesId) || { out: 0, read: 0, started: false };
      const matchesText = !query || section.textContent.toLocaleLowerCase().includes(query);
      const matchesStatus = status === "all" || status === "unread" && meta.read < meta.out || status === "started" && meta.started && meta.read < meta.out || status === "finished" && meta.out > 0 && meta.read >= meta.out || status === "releasing" && meta.out > 0 && meta.locked > 0 || status === "week" && meta.hasUpcoming && meta.nextDropDays <= 7 || status === "upcoming" && meta.out === 0 && meta.locked > 0 || status === "following" && followedIds.has(seriesId);
      section.hidden = !(matchesText && matchesStatus);
      if (!section.hidden) visible.push({ section, title: $2(".series-title", section)?.textContent || "", episodes: meta.out, progress: meta.read / Math.max(1, meta.out), nextTs: meta.nextDrop?.release ? Date.parse(meta.nextDrop.release) : 9e15 });
    }
    if (sort === "catalog") visible.sort((a, b) => series.findIndex((x) => x.id === a.section.dataset.series) - series.findIndex((x) => x.id === b.section.dataset.series));
    else if (sort === "soonest") visible.sort((a, b) => a.nextTs - b.nextTs || a.title.localeCompare(b.title));
    else visible.sort((a, b) => sort === "az" ? a.title.localeCompare(b.title) : sort === "episodes" ? b.episodes - a.episodes || a.title.localeCompare(b.title) : sort === "short" ? a.episodes - b.episodes || a.title.localeCompare(b.title) : b.progress - a.progress || a.title.localeCompare(b.title));
    const list = $2("#orig-series-list", view);
    visible.forEach(({ section }) => list.append(section));
    $2("#orig-series-count", view).textContent = `${visible.length} of ${sections.length} series`;
    $2("#orig-series-clear", view).hidden = !query;
  };
  $2("#orig-series-query", view).addEventListener("input", applySeriesFinder);
  $2("#orig-series-status", view).addEventListener("change", applySeriesFinder);
  $2("#orig-series-sort", view).addEventListener("change", applySeriesFinder);
  $2("#orig-series-clear", view).addEventListener("click", () => {
    $2("#orig-series-query", view).value = "";
    applySeriesFinder();
    $2("#orig-series-query", view).focus();
  });
  $2("#orig-random", view).addEventListener("click", () => {
    const candidates = series.flatMap((x) => (x.items || []).filter((item) => itemOut(item) && !state(item.id).done).map((item) => ({ series: x, item })));
    if (!candidates.length) {
      toast2("You\u2019ve finished every available episode.");
      return;
    }
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    const button = view.querySelector(`[data-sitem="${CSS.escape(pick.item.id)}"]`);
    if (button) button.click();
  });
  applySeriesFinder();
  const dropsByDate = /* @__PURE__ */ new Map();
  for (const x of series) {
    for (const item of x.items || []) {
      if (!itemOut(item) && item.release) {
        if (!dropsByDate.has(item.release)) dropsByDate.set(item.release, []);
        dropsByDate.get(item.release).push({ series: x, item });
      }
    }
  }
  const calGrid = $2("#sched-cal-grid", view);
  const calLabel = $2("#sched-cal-label", view);
  const calDetail = $2("#sched-cal-detail", view);
  if (calGrid && calLabel) {
    const startDate = soonest?.meta.nextDrop?.release ? /* @__PURE__ */ new Date(soonest.meta.nextDrop.release + "T12:00:00") : /* @__PURE__ */ new Date();
    let calY = startDate.getFullYear(), calM = startDate.getMonth();
    const renderCal = () => {
      calLabel.textContent = new Date(calY, calM, 1).toLocaleDateString(void 0, { month: "long", year: "numeric" });
      const firstDow = new Date(calY, calM, 1).getDay();
      const daysInMonth = new Date(calY, calM + 1, 0).getDate();
      const cells = [];
      for (let i = 0; i < firstDow; i++) cells.push(`<span class="sched-cal-pad" aria-hidden="true"></span>`);
      for (let d = 1; d <= daysInMonth; d++) {
        const iso = `${calY}-${String(calM + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const hits = dropsByDate.get(iso) || [];
        cells.push(hits.length ? `<button type="button" class="sched-cal-day has-drops" data-cal-day="${iso}"><span>${d}</span><i>${hits.length}</i></button>` : `<span class="sched-cal-day"><span>${d}</span></span>`);
      }
      calGrid.innerHTML = cells.join("");
      if (calDetail) calDetail.innerHTML = `<p class="muted" style="margin:6px 0 0;font-size:12.5px">Select a highlighted date to inspect scheduled episodes.</p>`;
    };
    renderCal();
    view.querySelectorAll("[data-cal-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        calM += Number(btn.dataset.calNav);
        if (calM < 0) {
          calM = 11;
          calY--;
        }
        if (calM > 11) {
          calM = 0;
          calY++;
        }
        renderCal();
      });
    });
    calGrid.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-cal-day]");
      if (!btn || !calDetail) return;
      const iso = btn.dataset.calDay;
      const hits = dropsByDate.get(iso) || [];
      calGrid.querySelectorAll(".is-selected").forEach((el) => el.classList.remove("is-selected"));
      btn.classList.add("is-selected");
      calDetail.innerHTML = `<div class="sched-day"><div class="sched-day-head"><strong>${(/* @__PURE__ */ new Date(iso + "T12:00:00")).toLocaleDateString(void 0, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</strong><span class="sched-badge is-releasing">${hits.length} drop${hits.length === 1 ? "" : "s"}</span></div><div class="sched-day-items">${hits.map(({ series: x, item }) => `<button class="sched-day-row" type="button" data-jump-series="${esc2(x.id)}"><span class="sched-day-series">${esc2(x.title)}</span><span class="sched-day-ep">${esc2(item.label)}: ${esc2(item.title)}</span>${icon2("next")}</button>`).join("")}</div></div>`;
    });
  }
  const st = $2("#fr-s", view);
  const mark = (id) => {
    const m = view.querySelector(`[data-gbm="${id}"]`);
    if (m) m.textContent = "Offline \u2713";
  };
  const bulk = async (list) => {
    let done = 0, failed = 0;
    st.className = "status";
    st.textContent = `Adding ${list.length} books\u2026`;
    for (const [id, t] of list) {
      try {
        await addClassic(id, t, { offline: true });
        mark(id);
      } catch {
        failed++;
      }
      st.textContent = `Saved ${++done} of ${list.length} for offline reading\u2026`;
    }
    st.textContent = `Done: ${plural2(done - failed, "book")} saved offline${failed ? `, ${failed} didn't download (try again later)` : ""}.`;
    toast2("Your free classics are in your library.", { action: "View", onAction: () => location.hash = "library/book" });
  };
  const toggleFollow = (id) => {
    const on = !followedIds.has(id);
    if (on) followedIds.add(id);
    else followedIds.delete(id);
    kvSet("scheduledFollows", [...followedIds]);
    if (on) {
      const sh = seriesMeta.get(id);
      if (sh) {
        seenOut[id] = sh.out;
        kvSet("scheduledSeenOut", seenOut);
      }
    }
    const cnt = $2("#sched-follow-count", view);
    if (cnt) cnt.textContent = String(followedIds.size);
    view.querySelectorAll(`[data-sched-follow="${CSS.escape(id)}"]`).forEach((btn) => {
      btn.setAttribute("aria-pressed", String(on));
      if (btn.closest(".sched-card")) {
        btn.classList.toggle("btn-accent", on);
        btn.classList.toggle("btn-ghost", !on);
        btn.textContent = on ? "Following \u2713" : "Follow";
      } else {
        btn.textContent = on ? "Following \u2713" : "Follow schedule";
      }
    });
    if ($2("#orig-series-status", view)?.value === "following") applySeriesFinder();
    toast2(on ? "Added to your release schedule." : "Removed from your release schedule.");
    return on;
  };
  view.addEventListener("click", async (e) => {
    const followBtn = e.target.closest("[data-sched-follow]");
    if (followBtn) {
      toggleFollow(followBtn.dataset.schedFollow);
      return;
    }
    if (e.target.closest("#sched-export-ics")) {
      const source = followedIds.size ? series.filter((x) => followedIds.has(x.id)) : scheduledList.map((s) => s.series);
      const events = source.flatMap((x) => (x.items || []).filter((it) => !itemOut(it) && it.release).map((item) => ({ series: x, item }))).sort((a, b) => Date.parse(a.item.release) - Date.parse(b.item.release)).slice(0, 40);
      if (!events.length) {
        toast2("No upcoming scheduled episodes to export.");
        return;
      }
      downloadIcs(events);
      toast2(`Exported ${events.length} scheduled release${events.length === 1 ? "" : "s"} to .ics calendar.`);
      return;
    }
    const preview = e.target.closest("[data-sched-preview]");
    if (preview) {
      const [sid, eid] = preview.dataset.schedPreview.split(":");
      const x = series.find((s) => s.id === sid);
      const item = (x?.items || []).find((i) => i.id === eid);
      if (!x || !item) return;
      const sh2 = seriesMeta.get(sid);
      const days = daysUntilOut(item);
      const following = followedIds.has(sid);
      const bodyHtml = `<div class="sched-modal-body">
        ${coverOrFallback(item.cover || x.cover, item.title, "sched-modal-cover")}
        <div class="sched-modal-meta">
          <p class="eyebrow" style="margin:0">${esc2(x.title)} \xB7 ${esc2(item.label)}</p>
          <p style="margin:6px 0 10px;line-height:1.55">${esc2(item.blurb || x.blurb || "Details coming soon.")}</p>
          <div class="sched-modal-pills">
            <span class="sched-badge is-releasing">${icon2("clock")}Unlocks ${esc2(outDate(item))} (${esc2(countdownText(days))})</span>
            ${sh2?.cadence ? `<span class="pill">${esc2(sh2.cadence)}</span>` : ""}
          </div>
        </div>
      </div>`;
      const m = modal({
        title: item.title,
        body: bodyHtml,
        actions: `<button class="btn" type="button" id="sm-ics">${icon2("download")}Add to calendar (.ics)</button><button class="btn btn-accent" type="button" id="sm-follow">${following ? "Following \u2713" : "Follow series"}</button>`
      });
      m.querySelector("#sm-follow")?.addEventListener("click", (ev) => {
        const nowOn = toggleFollow(sid);
        ev.currentTarget.textContent = nowOn ? "Following \u2713" : "Follow series";
      });
      m.querySelector("#sm-ics")?.addEventListener("click", () => {
        downloadIcs([{ series: x, item }], `${item.id}.ics`);
        toast2("Calendar reminder downloaded.");
      });
      return;
    }
    const schedFilter = e.target.closest("[data-sched-filter]");
    if (schedFilter) {
      const sel = $2("#orig-series-status", view);
      if (sel) {
        sel.value = schedFilter.dataset.schedFilter;
        applySeriesFinder();
      }
      $2("#orig-series-list", view)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const jump = e.target.closest("[data-jump-series]");
    if (jump) {
      const id = jump.dataset.jumpSeries;
      let sec = view.querySelector(`#series-${CSS.escape(id)}`);
      if (sec?.hidden) {
        $2("#orig-series-query", view).value = "";
        $2("#orig-series-status", view).value = "all";
        applySeriesFinder();
        sec = view.querySelector(`#series-${CSS.escape(id)}`);
      }
      sec?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const o = e.target.closest("[data-orig]");
    if (o) {
      o.disabled = true;
      try {
        openItem2(await addOriginal(ORIGINALS.find((x) => x.id === o.dataset.orig)));
      } catch (err) {
        toast2(err.message);
      }
      o.disabled = false;
      return;
    }
    const si = e.target.closest("[data-sitem]");
    if (si) {
      si.disabled = true;
      const x = series.find((y) => (y.items || []).some((i) => i.id === si.dataset.sitem));
      try {
        openItem2(await addSeriesItem(x, (x?.items || []).find((i) => i.id === si.dataset.sitem)));
      } catch (err) {
        toast2(err.message);
      }
      si.disabled = false;
      return;
    }
    const sa = e.target.closest("[data-series-all]");
    if (sa) {
      sa.disabled = true;
      const x = series.find((y) => y.id === sa.dataset.seriesAll), items = x?.items || [];
      const outNow = items.filter((i) => itemOut(i));
      for (const it of outNow) {
        try {
          await addSeriesItem(x, it);
          const p = view.querySelector(`[data-have="${it.id}"]`);
          if (p && p.textContent === "Read") p.textContent = "In your library";
        } catch {
        }
      }
      const locked = items.length - outNow.length;
      toast2(locked ? `${outNow.length} entr${outNow.length === 1 ? "y" : "ies"} added. ${locked} more unlock weekly.` : `${x.title} is in your library.`, { action: "View", onAction: () => location.hash = "library/book" });
      return;
    }
    const sf = e.target.closest("[data-sf]"), sm = e.target.closest("[data-smore]");
    if (sf || sm) {
      const sec = e.target.closest(".orig-series");
      if (sf) {
        sec.dataset.sf = sf.dataset.sf;
        $$2("[data-sf]", sec).forEach((b) => b.setAttribute("aria-pressed", String(b === sf)));
      }
      if (sm) sec.dataset.expanded = "1";
      const f = sec.dataset.sf || "all", all = sec.dataset.expanded === "1";
      const match = $$2(".orig-card", sec).filter((c) => {
        const ok = f === "all" || f === "out" && c.dataset.out === "true" || f === "unread" && c.dataset.out === "true" && c.dataset.done !== "true" || f === "locked" && c.dataset.out === "false";
        c.hidden = true;
        return ok;
      });
      match.forEach((c, i) => c.hidden = !all && i >= SHOW);
      const more = $2(".series-more", sec);
      if (more) {
        more.hidden = all || match.length <= SHOW;
        more.textContent = `Show all ${match.length}`;
      }
      if (!match.length) toast2(f === "locked" ? "No scheduled entries left in this series." : "You've read every entry in this series.");
      return;
    }
    const g = e.target.closest("[data-gb]");
    if (g) {
      g.disabled = true;
      try {
        openItem2(await addClassic(Number(g.dataset.gb), g.dataset.t));
      } catch (err) {
        toast2(err.message);
      }
      g.disabled = false;
      return;
    }
    const cpo = e.target.closest("[data-cp-open]");
    if (cpo) {
      const it = getItem2(cpo.dataset.cpOpen);
      if (it) openItem2(it);
      else toast2("That creator original isn't in your library.");
      return;
    }
    const cpe = e.target.closest("[data-cp-edit]");
    if (cpe) {
      const c = creatorWorks.find((x) => x.id === cpe.dataset.cpEdit), it = getItem2(cpe.dataset.cpEdit);
      if (c) {
        cpStudio.hidden = false;
        cpStudio.dataset.editId = c.id;
        cpTitle.value = c.title;
        cpAuthor.value = c.author;
        cpSeries.value = c.seriesId || "";
        cpTheme.value = c.theme || "midnight";
        $2("#cp-license", view).value = c.license;
        $2("#cp-blurb", view).value = c.blurb || "";
        $2("#cp-mature", view).checked = !!c.mature;
        cpText.value = it?.source?.text || "";
        $2("#cp-publish", view).textContent = "Update & Read";
        updatePreview();
        $2("#creator-program", view)?.scrollIntoView({ behavior: "smooth", block: "start" });
        cpTitle.focus();
      }
      return;
    }
    const cpd = e.target.closest("[data-cp-del]");
    if (cpd) {
      await removeCreatorOriginal(cpd.dataset.cpDel);
      toast2("Creator original removed.");
      return renderFree(view, target);
    }
    const sh = e.target.closest("[data-shelf]");
    if (sh) {
      sh.disabled = true;
      await bulk(CLASSICS[Number(sh.dataset.shelf)][1]);
      return;
    }
  });
  const cpStudio = $2("#cp-studio", view);
  const cpTitle = $2("#cp-title", view), cpAuthor = $2("#cp-author", view), cpSeries = $2("#cp-series", view), cpTheme = $2("#cp-theme", view), cpPreview = $2("#cp-preview", view), cpText = $2("#cp-text", view), cpStats = $2("#cp-stats", view);
  const CP_TPLS = {
    calypso: { series: "calypso", theme: "midnight", title: "Calypso: Untitled", text: "Chapter One: Okay So First Of All\n\nOkay so first of all, I did not ask to be this iconic. It just happened.\n\n" },
    blackwood: { series: "blackwood", theme: "crimson", title: "Blackwood: Untitled Episode", text: "TEASER\n\nINT. MORTALITY SERVICES \u2014 MORNING\n\nYUKI sits behind a desk buried under pink carbon-copy forms. KEVIN walks in holding something he shouldn't.\n\nYUKI\nKevin. No.\n\n" },
    bureau: { series: "bureau", theme: "amber", title: "The Bureau: Untitled Delay", text: "PART ONE\n\nOn a grey Tuesday morning in Brask, somebody left an unfiled minute on the Bureau's reception bench.\n\n" }
  };
  const updatePreview = () => {
    const sObj = series.find((x) => x.id === cpSeries?.value);
    if (cpPreview) cpPreview.src = creatorCoverDataUrl({ title: cpTitle?.value || "Untitled Original", author: cpAuthor?.value || "Kitsune Creator", seriesName: sObj?.title || "", theme: cpTheme?.value || "midnight" });
    const w = (cpText?.value || "").trim().split(/\s+/).filter(Boolean).length;
    if (cpStats) cpStats.textContent = `${w} ${w === 1 ? "word" : "words"} \xB7 ${Math.max(1, Math.round(w / 220))} min read`;
  };
  ["input", "change"].forEach((ev) => cpStudio?.addEventListener(ev, updatePreview));
  cpStudio?.addEventListener("click", (ev) => {
    const t = ev.target.closest("[data-cp-tpl]")?.dataset.cpTpl;
    if (!t || !CP_TPLS[t]) return;
    const p = CP_TPLS[t];
    if (!cpTitle.value.trim()) cpTitle.value = p.title;
    cpSeries.value = series.some((x) => x.id === p.series) ? p.series : "";
    cpTheme.value = p.theme;
    if (!cpText.value.trim()) cpText.value = p.text;
    updatePreview();
    cpText.focus();
  });
  $2("#cp-import", view)?.addEventListener("change", async (ev) => {
    const f = ev.target.files?.[0];
    if (!f) return;
    cpText.value = await f.text();
    if (!cpTitle.value.trim()) cpTitle.value = f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
    updatePreview();
    toast2(`Imported ${f.name}`);
  });
  $2("#cp-toggle", view).onclick = () => {
    cpStudio.hidden = !cpStudio.hidden;
    if (!cpStudio.hidden) cpTitle?.focus();
  };
  $2("#fr-creator-btn", view).onclick = () => {
    cpStudio.hidden = false;
    $2("#creator-program", view)?.scrollIntoView({ behavior: "smooth", block: "start" });
    cpTitle?.focus();
  };
  $2("#cp-export", view).onclick = () => {
    const title = (cpTitle?.value || "").trim() || "untitled-original";
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "original";
    const sObj = series.find((x) => x.id === cpSeries?.value);
    const body = `${title.toUpperCase()}

A Kitsune Creator Program Original. Text released under ${$2("#cp-license", view).value}.

${($2("#cp-text", view).value || "").trim()}
`;
    const svg = buildCreatorCoverSvg({ title, author: cpAuthor?.value || "Kitsune Creator", seriesName: sObj?.title || "", theme: cpTheme?.value || "midnight" });
    const dl = (name, content, mime) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([content], { type: mime }));
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    };
    dl(`${slug}.txt`, body, "text/plain;charset=utf-8");
    dl(`${slug}.svg`, svg, "image/svg+xml;charset=utf-8");
    toast2("Exported .txt and .svg cover!");
  };
  cpStudio.onsubmit = async (ev) => {
    ev.preventDefault();
    const status = $2("#cp-status", view);
    const sObj = series.find((x) => x.id === cpSeries?.value);
    try {
      const { item } = await publishCreatorOriginal({
        id: cpStudio.dataset.editId || "",
        title: cpTitle.value,
        author: cpAuthor.value,
        seriesId: sObj?.id || "",
        seriesTitle: sObj?.title || "",
        blurb: $2("#cp-blurb", view).value,
        text: $2("#cp-text", view).value,
        license: $2("#cp-license", view).value,
        theme: cpTheme.value,
        mature: $2("#cp-mature", view).checked
      });
      toast2("Published to Kitsune Originals & your Library!");
      openItem2(item);
    } catch (err) {
      status.className = "status err";
      status.textContent = err.message;
    }
  };
  $2("#fr-all", view).onclick = async (e) => {
    e.currentTarget.disabled = true;
    await bulk(CLASSICS.flatMap(([, l]) => l));
  };
  $2("#fr-orig-all", view).onclick = async () => {
    for (const o of ORIGINALS) {
      try {
        await addOriginal(o);
        const p = view.querySelector(`[data-have="${o.id}"]`);
        if (p) p.textContent = "In your library";
      } catch {
      }
    }
    toast2("All Kitsune Originals are in your library.", { action: "View", onAction: () => location.hash = "library" });
  };
}
var ARXIV_CATS = [
  ["", "All subjects"],
  ["cs.AI", "AI & Machine Learning"],
  ["cs.CL", "Language & NLP"],
  ["physics.pop-ph", "Popular Physics"],
  ["astro-ph", "Astrophysics"],
  ["math.HO", "History of Math"],
  ["q-bio", "Quantitative Biology"],
  ["econ", "Economics"]
];
async function renderOpenBooks(view, q0) {
  setCrumbs2([["Books", "books"], ["Open Access", ""]], view);
  const f = { q: q0, src: ls2.get("oaSrc", "doab"), cat: "", page: 1 };
  const SRCS = { doab: "DOAB Books", arxiv: "arXiv Papers", epmc: "Europe PMC", hal: "HAL Open Archive", plos: "PLOS Open Science", s2: "Semantic Scholar", bookshelf: "NCBI Bookshelf", crossref: "Crossref Books", openalex: "OpenAlex Monographs", openlibrary: "Open Library", archive: "Internet Archive" };
  view.innerHTML = head("openbooks", "Search open access monographs, research papers, library editions, and digitized books from five major catalogs. Open available full text or follow source records to borrow and read.", "oa-form", "Title, author, or topic", q0) + `
    <div class="toolbar">
      <div class="seg" id="oa-src" role="group" aria-label="Open Access source">${Object.entries(SRCS).map(([k, v]) => `<button type="button" data-src="${k}" aria-pressed="${f.src === k}">${v}</button>`).join("")}</div>
      <span class="spacer"></span>
      <select class="field" id="oa-cat" style="width:auto" aria-label="arXiv category" ${f.src !== "arxiv" ? "hidden" : ""}>${ARXIV_CATS.map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
    </div>
    <div class="chips" style="margin-bottom:18px">${["Japan", "Folklore", "Artificial intelligence", "History", "Philosophy", "Climate", "Astronomy", "Literature"].map((t) => `<button class="chip" type="button" data-t="${esc2(t)}">${esc2(t)}</button>`).join("")}</div>
    <p class="status" id="oa-status"></p><div class="book-cards" id="oa-out"></div><div class="more"><button class="btn" type="button" id="oa-more" hidden>Load more</button></div>`;
  const out = $2("#oa-out", view), status = $2("#oa-status", view);
  let seq = 0, cache = [];
  const run = async (more = false) => {
    const my = ++seq;
    if (!more) {
      f.page = 1;
      cache = [];
      out.innerHTML = "";
    }
    $2("#oa-cat", view).hidden = f.src !== "arxiv";
    $2("#oa-more", view).hidden = true;
    status.className = "status";
    status.textContent = `Searching ${SRCS[f.src]}\u2026`;
    try {
      let html = "", hasNext = false, label = "";
      if (f.src === "doab") {
        const d = await api2(`doab?page=${f.page}&q=${encodeURIComponent(f.q || "history")}`);
        if (my !== seq) return;
        hasNext = d.hasNext;
        html = d.results.map((b) => `
          <div class="bcard" style="grid-template-columns:1fr">
            <div><strong>${esc2(b.title)}</strong>
              <span class="au">${esc2([b.authors.join(", "), b.publisher, b.year].filter(Boolean).join(" \xB7 ") || "Open Access")}</span>
              ${b.abstract ? `<p class="sm">${esc2(b.abstract)}</p>` : ""}
              <div class="meta"><span class="pill completed">${esc2(b.license || "Open Access")}</span>${b.language ? `<span class="pill">${esc2(b.language)}</span>` : ""}</div>
              <div class="linkgrid" style="margin-top:10px">
                ${b.downloads.slice(0, 3).map((dl, i) => `<a class="btn btn-sm${i === 0 ? " btn-accent" : ""}" href="${esc2(dl.url)}" target="_blank" rel="noopener">${icon2("download")}${esc2(dl.format)} \u2197</a>`).join("")}
                ${b.handle ? `<a class="btn btn-sm btn-ghost" href="${esc2(b.handle)}" target="_blank" rel="noopener">DOAB page \u2197</a>` : ""}
              </div>
            </div>
          </div>`).join("");
        label = d.results.length || more ? `Showing results from Directory of Open Access Books` : "No open-access books matched. Try a broader keyword.";
      } else if (f.src === "openlibrary") {
        const p = new URLSearchParams({ q: f.q || "folklore", fields: "key,title,author_name,first_publish_year,edition_count,cover_i,has_fulltext,ia,ebook_access", limit: "24", page: String(f.page) });
        const d = await openJSON("https://openlibrary.org/search.json?" + p);
        if (my !== seq) return;
        const results = d.docs || [];
        hasNext = f.page * 24 < (d.numFound || 0);
        html = results.map((b) => {
          const readUrl = b.ia?.[0] ? `https://archive.org/details/${encodeURIComponent(b.ia[0])}` : `https://openlibrary.org${b.key}`;
          return `<div class="bcard">${b.cover_i ? `<img src="https://covers.openlibrary.org/b/id/${Number(b.cover_i)}-M.jpg" alt="" loading="lazy" decoding="async" style="width:100px;max-height:145px;object-fit:cover;border-radius:6px">` : ""}
            <div><strong>${esc2(b.title || "Untitled")}</strong><span class="au">${esc2([(b.author_name || []).slice(0, 3).join(", "), b.first_publish_year, b.edition_count ? `${b.edition_count} editions` : ""].filter(Boolean).join(" \xB7 "))}</span>
              <div class="meta">${b.has_fulltext ? `<span class="pill completed">Full text listed</span>` : ""}${b.ebook_access === "borrowable" ? `<span class="pill">Borrowable</span>` : ""}</div>
              <div class="linkgrid" style="margin-top:8px">${b.ia?.[0] ? `<button class="btn btn-sm btn-accent" type="button" data-ol-read="${esc2(b.ia[0])}">Read free scan in Kitsune</button>` : `<a class="btn btn-sm btn-accent" href="${esc2(readUrl)}" target="_blank" rel="noopener">${b.ebook_access === "borrowable" ? "Borrow or read" : "Open record"} \u2197</a>`}<a class="btn btn-sm btn-ghost" href="https://openlibrary.org${esc2(b.key)}" target="_blank" rel="noopener">Open Library \u2197</a></div>
            </div></div>`;
        }).join("");
        label = d.numFound ? `${Number(d.numFound).toLocaleString()} Open Library records${f.q ? ` for \u201C${f.q}\u201D` : ""}` : "No records matched. Try another title or author.";
      } else if (f.src === "archive") {
        const p = new URLSearchParams({ q: `mediatype:texts AND (${(f.q || "folklore").trim().split(/\s+/).map((word) => `(${word.replace(/[():+\\]/g, " ")}*)`).join(" AND ")})`, fl: "identifier,title,creator,date,description,licenseurl", rows: "24", page: String(f.page), output: "json", "sort[]": "downloads desc" });
        const d = await openJSON("https://archive.org/advancedsearch.php?" + p);
        if (my !== seq) return;
        const results = d.response?.docs || [];
        hasNext = f.page * 24 < (d.response?.numFound || 0);
        html = results.map((b) => {
          const title = Array.isArray(b.title) ? b.title[0] : b.title;
          const creators = Array.isArray(b.creator) ? b.creator.slice(0, 3).join(", ") : b.creator;
          const desc = Array.isArray(b.description) ? b.description[0] : b.description;
          const url = `https://archive.org/details/${encodeURIComponent(b.identifier)}`;
          return `<div class="bcard" style="grid-template-columns:1fr"><div><strong>${esc2(title || b.identifier)}</strong>
            <span class="au">${esc2([creators, b.date].filter(Boolean).join(" \xB7 "))}</span>${desc ? `<p class="sm">${esc2(String(desc).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").slice(0, 240))}</p>` : ""}
            <div class="meta"><span class="pill completed">Digitized text</span>${b.licenseurl ? `<span class="pill">Licence listed</span>` : ""}</div>
            <div class="linkgrid" style="margin-top:8px"><a class="btn btn-sm btn-accent" href="#scan/${encodeURIComponent(b.identifier)}">Read pages in Kitsune</a><button class="btn btn-sm" type="button" data-ia-text="${esc2(b.identifier)}" data-ia-title="${esc2(title || b.identifier)}" data-ia-author="${esc2(creators || "Internet Archive")}">Read OCR text</button><a class="btn btn-sm btn-ghost" href="${esc2(url)}" target="_blank" rel="noopener">View formats \u2197</a></div>
          </div></div>`;
        }).join("");
        label = d.response?.numFound ? `${Number(d.response.numFound).toLocaleString()} Internet Archive text records${f.q ? ` for \u201C${f.q}\u201D` : ""}` : "No records matched. Try a broader search.";
      } else if (f.src === "arxiv") {
        const p = new URLSearchParams({ page: String(f.page), ...f.q ? { q: f.q } : {}, ...f.cat ? { cat: f.cat } : {} });
        const d = await api2("arxiv?" + p);
        if (my !== seq) return;
        hasNext = d.hasNext;
        const baseIdx = cache.length;
        cache.push(...d.results);
        html = d.results.map((r, i) => `
          <div class="bcard" style="grid-template-columns:1fr">
            <div><strong>${esc2(r.title)}</strong>
              <span class="au">${esc2([r.authors.join(", "), r.published].filter(Boolean).join(" \xB7 "))}</span>
              ${r.summary ? `<p class="sm">${esc2(r.summary)}</p>` : ""}
              <div class="meta">${r.categories.map((c) => `<span class="pill">${esc2(c)}</span>`).join("")}<span class="pill completed">arXiv:${esc2(r.id)}</span></div>
              <div class="linkgrid" style="margin-top:10px">
                <a class="btn btn-sm btn-accent" href="${esc2(r.html)}" target="_blank" rel="noopener">${icon2("globe")}Read HTML \u2197</a>
                <a class="btn btn-sm" href="${esc2(r.pdf)}" target="_blank" rel="noopener">${icon2("download")}PDF \u2197</a>
                <button class="btn btn-sm btn-accent" type="button" data-arxiv-save="${baseIdx + i}">${icon2("book")}Read paper in Kitsune</button>
              </div>
            </div>
          </div>`).join("");
        label = d.count ? `${d.count.toLocaleString()} papers on arXiv` : "No papers matched.";
      } else if (f.src === "epmc") {
        const d = await api2(`europepmc?page=${f.page}&q=${encodeURIComponent(f.q || "folklore")}`);
        if (my !== seq) return;
        hasNext = d.hasNext;
        const baseIdx = cache.length;
        cache.push(...d.results.map((r) => ({ ...r, isEpmc: true })));
        html = d.results.map((r, i) => `
          <div class="bcard" style="grid-template-columns:1fr">
            <div><strong>${esc2(r.title)}</strong>
              <span class="au">${esc2([r.authors.join(", "), r.journal, r.year].filter(Boolean).join(" \xB7 "))}</span>
              ${r.abstract ? `<p class="sm">${esc2(r.abstract)}</p>` : ""}
              <div class="meta"><span class="pill completed">Open Access</span>${r.pmcid ? `<span class="pill">${esc2(r.pmcid)}</span>` : ""}</div>
              <div class="linkgrid" style="margin-top:10px">
                ${r.fullTextUrl ? `<a class="btn btn-sm btn-accent" href="${esc2(r.fullTextUrl)}" target="_blank" rel="noopener">${icon2("globe")}Read full text \u2197</a>` : ""}
                ${r.pdfUrl ? `<a class="btn btn-sm" href="${esc2(r.pdfUrl)}" target="_blank" rel="noopener">${icon2("download")}PDF \u2197</a>` : ""}
                <button class="btn btn-sm" type="button" data-arxiv-save="${baseIdx + i}">${icon2("plus")}${r.pmcid ? "Read full text in Kitsune" : "Save abstract"}</button>
              </div>
            </div>
          </div>`).join("");
        label = d.count ? `${d.count.toLocaleString()} open-access articles on Europe PMC` : "No articles matched.";
      } else if (f.src === "hal") {
        const d = await api2(`hal?page=${f.page}&q=${encodeURIComponent(f.q || "folklore")}`);
        if (my !== seq) return;
        hasNext = d.hasNext;
        const baseIdx = cache.length;
        cache.push(...d.results.map((r) => ({ ...r, isHal: true })));
        html = d.results.map((r, i) => `
          <div class="bcard" style="grid-template-columns:1fr">
            <div><strong>${esc2(r.title)}</strong>
              <span class="au">${esc2([r.authors.join(", "), r.year].filter(Boolean).join(" \xB7 "))}</span>
              ${r.abstract ? `<p class="sm">${esc2(r.abstract)}</p>` : ""}
              <div class="meta"><span class="pill completed">HAL Open Archive</span>${r.language ? `<span class="pill">${esc2(r.language)}</span>` : ""}</div>
              <div class="linkgrid" style="margin-top:10px">
                ${r.pdfUrl ? `<a class="btn btn-sm btn-accent" href="${esc2(r.pdfUrl)}" target="_blank" rel="noopener">${icon2("download")}PDF \u2197</a>` : ""}
                ${r.url ? `<a class="btn btn-sm${r.pdfUrl ? "" : " btn-accent"}" href="${esc2(r.url)}" target="_blank" rel="noopener">HAL record \u2197</a>` : ""}
                ${r.abstract ? `<button class="btn btn-sm" type="button" data-arxiv-save="${baseIdx + i}">${icon2("plus")}Save summary</button>` : ""}
              </div>
            </div>
          </div>`).join("");
        label = d.count ? `${d.count.toLocaleString()} open-access documents on HAL` : "No documents matched.";
      } else if (f.src === "bookshelf") {
        const d = await api2(`bookshelf?page=${f.page}&q=${encodeURIComponent(f.q || "genetics")}`);
        if (my !== seq) return;
        hasNext = d.hasNext;
        html = d.results.map((b) => `
          <div class="bcard" style="grid-template-columns:1fr">
            <div><strong>${esc2(b.title)}</strong>
              <span class="au">${esc2([b.authors.join(", "), b.publisher, b.year].filter(Boolean).join(" \xB7 "))}</span>
              <div class="meta"><span class="pill completed">NCBI Bookshelf</span></div>
              <div class="linkgrid" style="margin-top:10px">
                <a class="btn btn-sm btn-accent" href="${esc2(b.url)}" target="_blank" rel="noopener">${icon2("book")}Read online \u2197</a>
              </div>
            </div>
          </div>`).join("");
        label = d.count ? `${d.count.toLocaleString()} free books on NCBI Bookshelf` : "No books matched.";
      } else if (f.src === "crossref") {
        const d = await api2(`crossref?page=${f.page}&q=${encodeURIComponent(f.q || "folklore")}`);
        if (my !== seq) return;
        hasNext = d.hasNext;
        html = d.results.map((b) => `
          <div class="bcard" style="grid-template-columns:1fr">
            <div><strong>${esc2(b.title)}</strong>
              <span class="au">${esc2([b.authors.join(", "), b.publisher, b.year].filter(Boolean).join(" \xB7 "))}</span>
              <div class="meta"><span class="pill">Crossref Book</span>${b.id ? `<span class="pill">${esc2(b.id)}</span>` : ""}</div>
              <div class="linkgrid" style="margin-top:10px">
                ${b.url ? `<a class="btn btn-sm btn-accent" href="${esc2(b.url)}" target="_blank" rel="noopener">${icon2("globe")}Open DOI \u2197</a>` : ""}
              </div>
            </div>
          </div>`).join("");
        label = d.count ? `${d.count.toLocaleString()} books & monographs in Crossref` : "No books matched.";
      } else if (f.src === "plos") {
        const d = await api2(`plos?page=${f.page}&q=${encodeURIComponent(f.q || "folklore")}`);
        if (my !== seq) return;
        hasNext = d.hasNext;
        const baseIdx = cache.length;
        cache.push(...d.results.map((r) => ({ ...r, isPlos: true })));
        html = d.results.map((r, i) => `
          <div class="bcard" style="grid-template-columns:1fr">
            <div><strong>${esc2(r.title)}</strong>
              <span class="au">${esc2([r.authors.join(", "), r.journal, r.year].filter(Boolean).join(" \xB7 "))}</span>
              ${r.abstract ? `<p class="sm">${esc2(r.abstract)}</p>` : ""}
              <div class="meta"><span class="pill completed">CC BY 4.0</span><span class="pill">${esc2(r.journal)}</span></div>
              <div class="linkgrid" style="margin-top:10px">
                ${r.url ? `<a class="btn btn-sm btn-accent" href="${esc2(r.url)}" target="_blank" rel="noopener">${icon2("globe")}Read article \u2197</a>` : ""}
                ${r.pdfUrl ? `<a class="btn btn-sm" href="${esc2(r.pdfUrl)}" target="_blank" rel="noopener">${icon2("download")}PDF \u2197</a>` : ""}
                ${r.abstract ? `<button class="btn btn-sm" type="button" data-arxiv-save="${baseIdx + i}">${icon2("plus")}Save summary</button>` : ""}
              </div>
            </div>
          </div>`).join("");
        label = d.count ? `${d.count.toLocaleString()} open-access articles on PLOS` : "No articles matched.";
      } else if (f.src === "s2") {
        const d = await api2(`semanticscholar?page=${f.page}&q=${encodeURIComponent(f.q || "folklore")}`);
        if (my !== seq) return;
        hasNext = d.hasNext;
        const baseIdx = cache.length;
        cache.push(...d.results.map((r) => ({ ...r, isS2: true })));
        html = d.results.map((r, i) => `
          <div class="bcard" style="grid-template-columns:1fr">
            <div><strong>${esc2(r.title)}</strong>
              <span class="au">${esc2([r.authors.join(", "), r.year].filter(Boolean).join(" \xB7 "))}</span>
              ${r.abstract ? `<p class="sm">${esc2(r.abstract)}</p>` : ""}
              <div class="meta"><span class="pill completed">Open Access PDF</span>${r.citations ? `<span class="pill">${r.citations.toLocaleString()} citations</span>` : ""}</div>
              <div class="linkgrid" style="margin-top:10px">
                ${r.pdfUrl ? `<a class="btn btn-sm btn-accent" href="${esc2(r.pdfUrl)}" target="_blank" rel="noopener">${icon2("download")}PDF \u2197</a>` : ""}
                ${r.url ? `<a class="btn btn-sm" href="${esc2(r.url)}" target="_blank" rel="noopener">Semantic Scholar \u2197</a>` : ""}
                ${r.abstract ? `<button class="btn btn-sm" type="button" data-arxiv-save="${baseIdx + i}">${icon2("plus")}Save summary</button>` : ""}
              </div>
            </div>
          </div>`).join("");
        label = d.count ? `${d.count.toLocaleString()} open-access papers on Semantic Scholar` : "No papers matched.";
      } else {
        const p = new URLSearchParams({ search: f.q || "folklore", filter: "is_oa:true,type:book", "per-page": "24", page: String(f.page) });
        const r = await fetch("https://api.openalex.org/works?" + p, { signal: AbortSignal.timeout(2e4) });
        if (!r.ok) throw new Error(`OpenAlex answered ${r.status}.`);
        const raw = await r.json();
        if (my !== seq) return;
        const results = raw.results || [];
        hasNext = f.page * 24 < (raw.meta?.count || 0);
        html = results.map((w) => {
          const oaUrl = w.open_access?.oa_url || w.primary_location?.landing_page_url || w.doi || "";
          const pdfUrl = w.primary_location?.pdf_url || "";
          const authors = (w.authorships || []).map((a) => a.author?.display_name).filter(Boolean).slice(0, 3).join(", ");
          return `<div class="bcard" style="grid-template-columns:1fr">
            <div><strong>${esc2(w.title || "Untitled")}</strong>
              <span class="au">${esc2([authors, w.publication_year].filter(Boolean).join(" \xB7 "))}</span>
              <div class="meta"><span class="pill completed">Open Access</span>${w.cited_by_count ? `<span class="pill">${w.cited_by_count.toLocaleString()} citations</span>` : ""}</div>
              <div class="linkgrid" style="margin-top:10px">
                ${pdfUrl ? `<a class="btn btn-sm btn-accent" href="${esc2(pdfUrl)}" target="_blank" rel="noopener">${icon2("download")}PDF \u2197</a>` : ""}
                ${oaUrl ? `<a class="btn btn-sm${pdfUrl ? "" : " btn-accent"}" href="${esc2(oaUrl)}" target="_blank" rel="noopener">Open book \u2197</a>` : ""}
              </div>
            </div>
          </div>`;
        }).join("");
        label = raw.meta?.count ? `${raw.meta.count.toLocaleString()} open-access books on OpenAlex` : "No books matched.";
      }
      out.insertAdjacentHTML("beforeend", html);
      status.textContent = label;
      $2("#oa-more", view).hidden = !hasNext;
    } catch (e) {
      if (my === seq) {
        status.className = "status err";
        status.textContent = e.message;
      }
    }
  };
  $2("#oa-form", view).onsubmit = (e) => {
    e.preventDefault();
    f.q = $2("#oa-form input", view).value.trim();
    run();
  };
  $2("#oa-src", view).onclick = (e) => {
    const b = e.target.closest("[data-src]");
    if (!b) return;
    f.src = b.dataset.src;
    ls2.set("oaSrc", f.src);
    $$2("#oa-src button", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    run();
  };
  $2("#oa-cat", view).onchange = (e) => {
    f.cat = e.target.value;
    run();
  };
  $$2("[data-t]", view).forEach((c) => c.onclick = () => {
    f.q = c.dataset.t;
    $2("#oa-form input", view).value = f.q;
    run();
  });
  $2("#oa-more", view).onclick = () => {
    f.page++;
    run(true);
  };
  out.addEventListener("click", async (e) => {
    const iaText = e.target.closest("[data-ia-text]");
    if (iaText) {
      iaText.disabled = true;
      iaText.textContent = "Loading recognized text\u2026";
      try {
        const id2 = iaText.dataset.iaText, text2 = await api2(`ia/${encodeURIComponent(id2)}/text`);
        const item2 = getItem2("iat-" + id2) || await saveItem2({ id: "iat-" + id2, type: "book", title: iaText.dataset.iaTitle, author: iaText.dataset.iaAuthor, lang: "en", source: { kind: "text", text: text2 }, origin: "Internet Archive (recognized text)", tags: ["internet-archive", "ocr"], status: "reading", rating: 0, added: Math.floor(Date.now() / 1e3) });
        openItem2(item2);
      } catch (err) {
        toast2(err.message, { ms: 6e3 });
        iaText.disabled = false;
        iaText.textContent = "Read OCR text";
      }
      return;
    }
    const olRead = e.target.closest("[data-ol-read]");
    if (olRead) {
      olRead.disabled = true;
      try {
        const d = await api2("ol/scan?ids=" + encodeURIComponent(olRead.dataset.olRead));
        location.hash = "scan/" + encodeURIComponent(d.id);
      } catch (err) {
        toast2(err.message, { ms: 6e3 });
        olRead.disabled = false;
      }
      return;
    }
    const b = e.target.closest("[data-arxiv-save]");
    if (!b) return;
    const p = cache[Number(b.dataset.arxivSave)];
    if (!p) return;
    if (p.isEpmc && p.pmcid || !p.isEpmc && !p.isHal && !p.isPlos && !p.isS2) {
      const label = p.isEpmc ? "Read full text in Kitsune" : "Read paper in Kitsune";
      b.disabled = true;
      b.textContent = "Loading full text\u2026";
      try {
        if (p.isEpmc) await openEpmcArticle(p);
        else await openArxivArticle(p);
      } catch (err) {
        toast2(err.message, { ms: 6e3 });
        b.disabled = false;
        b.textContent = label;
      }
      return;
    }
    const id = (p.isEpmc ? "epmc-" : p.isHal ? "hal-" : p.isPlos ? "plos-" : p.isS2 ? "s2-" : "arxiv-") + String(p.id).replace(/[^\w.-]/g, "_");
    const text = p.isEpmc ? `${p.title}

Authors: ${p.authors.join(", ")}
Journal: ${p.journal} (${p.year})
${p.pmcid ? `PMCID: ${p.pmcid}
` : ""}
Abstract

${p.abstract || "No abstract available."}

Full text: ${p.fullTextUrl}
${p.pdfUrl ? `PDF: ${p.pdfUrl}` : ""}` : p.isHal ? `${p.title}

Authors: ${p.authors.join(", ")}
Year: ${p.year}

Abstract

${p.abstract || "No abstract available."}

HAL: ${p.url}
${p.pdfUrl ? `PDF: ${p.pdfUrl}` : ""}` : p.isPlos || p.isS2 ? `${p.title}

Authors: ${p.authors.join(", ")}
${p.journal ? `Journal: ${p.journal}
` : ""}Year: ${p.year}

Abstract

${p.abstract || "No abstract available."}

Link: ${p.url}
${p.pdfUrl ? `PDF: ${p.pdfUrl}` : ""}` : `${p.title}

Authors: ${p.authors.join(", ")}
Published: ${p.published}
arXiv: ${p.id}
Categories: ${p.categories.join(", ")}

Abstract

${p.summary}

Full paper: ${p.html}
PDF: ${p.pdf}`;
    const item = getItem2(id) || await saveItem2({ id, type: "book", title: p.title, author: p.authors.join(", "), lang: "en", source: { kind: "text", text }, origin: p.isEpmc ? "Europe PMC" : p.isHal ? "HAL Open Archive" : p.isPlos ? "PLOS Open Science" : p.isS2 ? "Semantic Scholar" : `arXiv:${p.id}`, tags: [p.isEpmc ? "europepmc" : p.isHal ? "hal" : p.isPlos ? "plos" : p.isS2 ? "semantic-scholar" : "arxiv", "research"], status: "reading", rating: 0, added: Math.floor(Date.now() / 1e3) });
    openItem2(item);
  });
  run();
}
async function renderNCBIBooks(view, q0) {
  setCrumbs2([["Books", "books"], ["NCBI Bookshelf", ""]], view);
  const f = { q: q0, start: 0 };
  view.innerHTML = head("ncbi", "Search life-science, health, and public-health books from the U.S. National Library of Medicine. Open-access full text opens in Kitsune's book reader; metadata-only records link to their source.", "nb-form", "Title, author, or health topic", q0) + `
    <div class="toolbar"><div class="chips">${["genetics", "public health", "clinical guidelines", "neuroscience", "microbiology", "nutrition"].map((t) => `<button class="chip" type="button" data-nb-topic="${esc2(t)}">${esc2(t)}</button>`).join("")}</div><span class="spacer"></span><button class="btn" type="button" id="nb-rand">${icon2("book")}Browse textbooks</button></div>
    <p class="status" id="nb-status"></p><div class="list" id="nb-out"></div><div class="more"><button class="btn" type="button" id="nb-more" hidden>Load more</button></div>`;
  const out = $2("#nb-out", view), status = $2("#nb-status", view);
  let seq = 0;
  const run = async (more = false) => {
    const my = ++seq;
    if (!more) {
      f.start = 0;
      out.innerHTML = "";
    }
    status.className = "status";
    status.textContent = "Searching NCBI Bookshelf\u2026";
    $2("#nb-more", view).hidden = true;
    try {
      const p = new URLSearchParams({ db: "books", term: f.q || "textbooks[RT]", retmode: "json", retmax: "20", retstart: String(f.start), sort: "relevance" });
      const sr = await fetch("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?" + p, { signal: AbortSignal.timeout(18e3) });
      if (!sr.ok) throw new Error(`NCBI search answered ${sr.status}.`);
      const search = await sr.json(), result = search.esearchresult || {}, ids = result.idlist || [];
      if (my !== seq) return;
      if (!ids.length) {
        status.textContent = more ? "No more results." : "No matching Bookshelf titles. Try a broader term.";
        return;
      }
      const sp = new URLSearchParams({ db: "books", id: ids.join(","), retmode: "json" });
      const dr = await fetch("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?" + sp, { signal: AbortSignal.timeout(18e3) });
      if (!dr.ok) throw new Error(`NCBI details answered ${dr.status}.`);
      const summary = await dr.json(), docs = ids.map((id) => summary.result?.[id]).filter(Boolean);
      if (my !== seq) return;
      out.insertAdjacentHTML("beforeend", docs.map((d) => {
        const title = d.Title || d.title || "Untitled Bookshelf entry";
        const rid = d.RID || d.rid || d.Accession || d.accession || "";
        const nbk = String(rid).match(/^NBK\d+$/i)?.[0] || (String(d.url || "").match(/NBK\d+/i)?.[0] || "");
        const rawAuthors = d.Authors || d.authors;
        const authors = Array.isArray(rawAuthors) ? rawAuthors.map((a) => typeof a === "string" ? a : a.name || a.authorname || "").filter(Boolean).join(", ") : "";
        const pubDate = d.PubDate || d.pubdate || "";
        const rType = d.RType || d.rtype || "";
        const bookName = d.Book || d.book || "National Library of Medicine";
        const source = nbk ? `https://www.ncbi.nlm.nih.gov/books/${encodeURIComponent(nbk)}/` : "https://www.ncbi.nlm.nih.gov/books/";
        return `<article class="row" style="grid-template-columns:minmax(0,1fr) auto"><div class="row-main"><strong>${esc2(title)}</strong><span class="sub">${esc2([authors, pubDate, rType].filter(Boolean).join(" \xB7 ") || "NCBI Bookshelf")}</span><span class="sub" style="white-space:normal">${esc2(bookName)}${nbk ? ` \xB7 ${esc2(nbk)}` : ""}</span></div><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:end">${nbk ? `<button class="btn btn-sm btn-accent" type="button" data-nbk="${esc2(nbk)}" data-title="${esc2(title)}" data-author="${esc2(authors)}">Read in Kitsune</button>` : ""}<a class="btn btn-sm btn-ghost" href="${esc2(source)}" target="_blank" rel="noopener">NCBI source \u2197</a></div></article>`;
      }).join(""));
      const count = Number(result.count || 0);
      status.textContent = `${count.toLocaleString()} Bookshelf records${f.q ? ` matching \u201C${f.q}\u201D` : ""}. Full text opens here when the NLM Open Access subset permits retrieval.`;
      f.start += ids.length;
      $2("#nb-more", view).hidden = f.start >= count;
    } catch (e) {
      if (my === seq) {
        status.className = "status err";
        status.textContent = e.message;
      }
    }
  };
  const read = async (button) => {
    button.disabled = true;
    const nbk = button.dataset.nbk, title = button.dataset.title, author = button.dataset.author;
    try {
      const id = "ncbi-" + nbk.toLowerCase(), existing = getItem2(id);
      if (existing) {
        openItem2(existing);
        return;
      }
      const digits = nbk.replace(/\D/g, ""), p = new URLSearchParams({ verb: "GetRecord", identifier: `oai:books.ncbi.nlm.nih.gov:${digits}`, metadataPrefix: "nbk_ftext" });
      const xmlText = await api2("feed?url=" + encodeURIComponent("https://api.ncbi.nlm.nih.gov/lit/oai/books/?" + p));
      const xml = new DOMParser().parseFromString(xmlText, "application/xml");
      const issue = xml.querySelector("parsererror, error");
      if (issue) throw new Error("Full text is unavailable for this record. NLM only provides in-app text for its open-access subset.");
      const nodes = [...xml.getElementsByTagName("*")].filter((n) => ["book-title", "chapter-title", "title", "subtitle", "p"].includes((n.localName || n.tagName).toLowerCase()));
      const blocks = nodes.map((n) => ({ tag: (n.localName || n.tagName).toLowerCase(), text: n.textContent.trim().replace(/\s+/g, " ") })).filter((x) => x.text && x.text.length > 1);
      const text = blocks.map((x) => x.tag === "p" ? x.text : `CHAPTER: ${x.text}`).join("\n\n");
      if (text.length < 300) throw new Error("No readable open text was returned for this record. Try another Bookshelf title.");
      const item = await saveItem2({ id, type: "book", title, author: author || "National Library of Medicine", lang: "en", source: { kind: "text", text }, origin: "NCBI Bookshelf \xB7 NLM Open Access subset", credit: { creator: author || "NCBI Bookshelf contributors", license: "See the NCBI Bookshelf source record", url: `https://www.ncbi.nlm.nih.gov/books/${encodeURIComponent(nbk)}/` }, tags: ["ncbi", "health", "open-access"], status: "reading", rating: 0, added: Math.floor(Date.now() / 1e3) });
      openItem2(item);
    } catch (e) {
      toast2(e.message, { ms: 6e3 });
    } finally {
      button.disabled = false;
    }
  };
  $2("#nb-form", view).onsubmit = (e) => {
    e.preventDefault();
    f.q = $2("#nb-form input", view).value.trim();
    run();
  };
  $$2("[data-nb-topic]", view).forEach((b) => b.onclick = () => {
    f.q = b.dataset.nbTopic;
    $2("#nb-form input", view).value = f.q;
    run();
  });
  $2("#nb-rand", view).onclick = () => {
    f.q = "";
    $2("#nb-form input", view).value = "";
    run();
  };
  $2("#nb-more", view).onclick = () => run(true);
  out.addEventListener("click", (e) => {
    const b = e.target.closest("[data-nbk]");
    if (b) read(b);
  });
  run();
}
var WP_LANGS = { ar: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629", bn: "\u09AC\u09BE\u0982\u09B2\u09BE", ca: "Catal\xE0", cs: "\u010Ce\u0161tina", da: "Dansk", de: "Deutsch", el: "\u0395\u03BB\u03BB\u03B7\u03BD\u03B9\u03BA\u03AC", en: "English", es: "Espa\xF1ol", fa: "\u0641\u0627\u0631\u0633\u06CC", fi: "Suomi", fr: "Fran\xE7ais", he: "\u05E2\u05D1\u05E8\u05D9\u05EA", hi: "\u0939\u093F\u0928\u094D\u0926\u0940", hu: "Magyar", id: "Bahasa Indonesia", it: "Italiano", ja: "\u65E5\u672C\u8A9E", ko: "\uD55C\uAD6D\uC5B4", nl: "Nederlands", pl: "Polski", pt: "Portugu\xEAs", ro: "Rom\xE2n\u0103", ru: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439", sr: "\u0421\u0440\u043F\u0441\u043A\u0438", sv: "Svenska", tr: "T\xFCrk\xE7e", uk: "\u0423\u043A\u0440\u0430\u0457\u043D\u0441\u044C\u043A\u0430", vi: "Ti\u1EBFng Vi\u1EC7t", zh: "\u4E2D\u6587" };
async function renderWikipediaBooks(view, q0) {
  return renderWikimediaBooks(view, q0, "wikipedia");
}
async function renderWikimediaBooks(view, q0, project, openDirect = false) {
  const names = { wikipedia: "Wikipedia Reader", wikibooks: "Wikibooks", wikiquote: "Wikiquote", wikivoyage: "Wikivoyage", wiktionary: "Wiktionary", wikiversity: "Wikiversity", wikinews: "Wikinews Archive" };
  const name = names[project] || "Wikipedia Reader", langKey = project === "wikipedia" ? "wpLang" : `wmLang-${project}`;
  const intro = project === "wikipedia" ? "Search Wikipedia and open full articles inside Kitsune's distraction-free book reader, with themes, highlights, X-Ray, and read-aloud." : project === "wikibooks" ? "Browse free collaborative textbooks, manuals, and learning guides from Wikibooks, then read them in Kitsune's book reader." : project === "wikiquote" ? "Explore quotations, speeches, and source texts from Wikiquote in a clean, searchable reading view." : project === "wikivoyage" ? "Read community-written destination guides from Wikivoyage, with Kitsune's reader themes, highlights, and read-aloud." : project === "wiktionary" ? "Look up words and browse multilingual entries in Wiktionary, with each entry saved as a searchable reading item." : project === "wikiversity" ? "Browse open lessons, course notes, and learning resources from Wikiversity, then read them in Kitsune's book reader." : "Explore archived reports and news features from Wikinews inside Kitsune's distraction-free reader.";
  setCrumbs2([["Books", "books"], [name, ""], ...openDirect ? [[q0, ""]] : []], view);
  const f = { q: q0, lang: ls2.get(langKey, "en") };
  const host = () => `https://${f.lang}.${project}.org`;
  view.innerHTML = head(project, intro, "wp-form", project === "wikibooks" ? "Subject or book title" : project === "wikiquote" ? "Person, work, or topic" : "Topic or page title", q0) + `
    <div class="toolbar">
      <select class="field" id="wp-lang" style="width:auto" aria-label="Language">${Object.entries(WP_LANGS).map(([k, v]) => `<option value="${k}" ${f.lang === k ? "selected" : ""}>${v}</option>`).join("")}</select>
      <div class="chips">${(project === "wikibooks" ? ["Cooking", "Mathematics", "Language learning", "Programming", "Physics", "Gardening"] : project === "wikiquote" ? ["Shakespeare", "Maya Angelou", "Ursula K. Le Guin", "Wisdom", "Courage", "Friendship"] : project === "wikivoyage" ? ["Kyoto", "Tokyo", "New York City", "Paris", "National parks", "Rail travel"] : project === "wiktionary" ? ["serendipity", "tsundoku", "sonder", "ephemeral", "kintsugi", "\u8AAD\u307F"] : project === "wikiversity" ? ["Astronomy", "Biology", "Creative writing", "Statistics", "Japanese", "Climate science"] : project === "wikinews" ? ["Science", "Environment", "Culture", "Technology", "Health", "World"] : ["Kitsune", "Ukiyo-e", "Library of Alexandria", "Voyager program", "Shinto", "Printing press", "Bioluminescence"]).map((t) => `<button class="chip" type="button" data-t="${esc2(t)}">${esc2(t)}</button>`).join("")}</div>
      <span class="spacer"></span>
      <button class="btn" type="button" id="wp-rand">${icon2("star")}Random ${project === "wikibooks" ? "book" : project === "wikiquote" ? "page" : project === "wikivoyage" ? "guide" : project === "wiktionary" ? "word" : project === "wikiversity" ? "lesson" : project === "wikinews" ? "story" : "article"}</button>
    </div>
    <p class="status" id="wp-status"></p><div class="list" id="wp-out"></div>`;
  const out = $2("#wp-out", view), status = $2("#wp-status", view);
  const openArticle = async (title) => {
    const lang = f.lang, base = host();
    const prefix = project === "wikipedia" ? `wp-${lang}` : `wm-${project}-${lang}`;
    const id = `${prefix}-${encodeURIComponent(title).slice(0, 100)}`;
    const legacyId = (project === "wikipedia" ? `wp-${lang}-${title}` : `wm-${project}-${lang}-${title}`).replace(/[^\w-]+/g, "_").slice(0, 120);
    const existing = getItem2(id) || getItem2(legacyId);
    if (existing) return openItem2(existing);
    toast2(`Loading \u201C${title}\u201D from ${name}\u2026`);
    try {
      const p = new URLSearchParams({ action: "query", prop: "extracts|pageimages", explaintext: "1", pithumbsize: "400", titles: title, format: "json", origin: "*" });
      const r = await fetch(`${base}/w/api.php?${p}`, { signal: AbortSignal.timeout(15e3) });
      if (!r.ok) throw new Error(`${name} answered ${r.status}.`);
      const d = await r.json();
      const page = Object.values(d.query?.pages || {})[0];
      if (!page || page.missing != null || !page.extract) throw new Error("Couldn't load text for that article.");
      const text = page.extract.replace(/^===\s*(.+?)\s*===$/gm, "\n$1\n").replace(/^==\s*(.+?)\s*==$/gm, "\n\nCHAPTER: $1\n");
      const item = await saveItem2({
        id,
        type: "book",
        title: page.title || title,
        author: `${name} (${WP_LANGS[lang] || lang})`,
        lang,
        cover: page.thumbnail?.source || null,
        source: { kind: "text", text },
        origin: `${name} (${lang})`,
        credit: { creator: `${name} contributors`, license: "CC BY-SA 4.0", url: `${base}/wiki/${encodeURIComponent(page.title || title)}` },
        tags: [project, "wikimedia"],
        status: "reading",
        rating: 0,
        added: Math.floor(Date.now() / 1e3)
      });
      openItem2(item);
    } catch (err) {
      toast2(err.message, { ms: 5e3 });
    }
  };
  let searchSeq = 0;
  const run = async () => {
    const seq = ++searchSeq;
    if (!f.q) {
      out.innerHTML = "";
      status.textContent = `Search ${name}, or use the random button to discover something new.`;
      return;
    }
    status.className = "status";
    status.textContent = `Searching ${name}\u2026`;
    try {
      const p = new URLSearchParams({ action: "query", list: "search", srsearch: f.q, srlimit: "20", format: "json", origin: "*" });
      const r = await fetch(`${host()}/w/api.php?${p}`, { signal: AbortSignal.timeout(15e3) });
      if (!r.ok) throw new Error(`${name} answered ${r.status}.`);
      const d = await r.json();
      if (seq !== searchSeq) return;
      const list = d.query?.search || [];
      out.innerHTML = list.map((x) => `<button class="row" type="button" data-wp="${esc2(x.title)}" style="grid-template-columns:44px minmax(0,1fr) auto">
        <span style="width:44px;height:58px;border-radius:4px;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent);font:600 20px var(--f-book, Georgia)">W</span>
        <div class="row-main"><strong>${esc2(x.title)}</strong><span class="sub" style="white-space:normal">${esc2(String(x.snippet || "").replace(/<[^>]+>/g, ""))}\u2026</span></div>
        <span class="btn btn-sm btn-accent">Read</span></button>`).join("");
      status.textContent = list.length ? `${list.length} pages for \u201C${f.q}\u201D on ${name}` : "Nothing found.";
    } catch (e) {
      if (seq === searchSeq) {
        status.className = "status err";
        status.textContent = e.message;
      }
    }
  };
  $2("#wp-form", view).onsubmit = (e) => {
    e.preventDefault();
    f.q = $2("#wp-form input", view).value.trim();
    run();
  };
  $2("#wp-lang", view).onchange = (e) => {
    f.lang = e.target.value;
    ls2.set(langKey, f.lang);
    run();
  };
  $$2("[data-t]", view).forEach((c) => c.onclick = () => {
    f.q = c.dataset.t;
    $2("#wp-form input", view).value = f.q;
    run();
  });
  $2("#wp-rand", view).onclick = async () => {
    try {
      const r = await fetch(`${host()}/w/api.php?action=query&list=random&rnnamespace=0&rnlimit=1&format=json&origin=*`, { signal: AbortSignal.timeout(1e4) });
      const d = await r.json();
      const title = d.query?.random?.[0]?.title;
      if (title) openArticle(title);
    } catch (e) {
      toast2(e.message);
    }
  };
  out.addEventListener("click", (e) => {
    const b = e.target.closest("[data-wp]");
    if (b) openArticle(b.dataset.wp);
  });
  if (openDirect && q0) openArticle(q0);
  else run();
}
async function renderNewspapers(view, q0) {
  setCrumbs2([["Books", "books"], ["Newspapers & Essays", ""]], view);
  const f = { q: q0, src: ls2.get("newsSrc", "chronicling"), page: 1 };
  const SRCS = { chronicling: "Historic Newspapers (1756\u20131963)", pdr: "Public Domain Review Essays" };
  view.innerHTML = head("newspapers", "Read digitized historic American newspapers from the Library of Congress (with OCR text right in Kitsune's reader) and curated essays from The Public Domain Review.", "nw-form", "Search newspapers or keywords", q0) + `
    <div class="toolbar">
      <div class="seg" id="nw-src" role="group" aria-label="Source">${Object.entries(SRCS).map(([k, v]) => `<button type="button" data-src="${k}" aria-pressed="${f.src === k}">${v}</button>`).join("")}</div>
    </div>
    <div class="chips" id="nw-chips" style="margin-bottom:18px" ${f.src !== "chronicling" ? "hidden" : ""}>${["Moon", "Eclipse", "Japan", "World's Fair", "Wright Brothers", "Halley's Comet", "Bookshop", "Folklore"].map((t) => `<button class="chip" type="button" data-t="${esc2(t)}">${esc2(t)}</button>`).join("")}</div>
    <p class="status" id="nw-status"></p><div class="book-cards" id="nw-out"></div><div class="more"><button class="btn" type="button" id="nw-more" hidden>Load more</button></div>`;
  const out = $2("#nw-out", view), status = $2("#nw-status", view);
  let seq = 0, cache = [];
  const run = async (more = false) => {
    const my = ++seq;
    if (!more) {
      f.page = 1;
      cache = [];
      out.innerHTML = "";
    }
    $2("#nw-chips", view).hidden = f.src !== "chronicling";
    $2("#nw-more", view).hidden = true;
    status.className = "status";
    status.textContent = f.src === "chronicling" ? "Searching Chronicling America\u2026" : "Loading The Public Domain Review\u2026";
    try {
      if (f.src === "chronicling") {
        const d = await api2(`newspapers?page=${f.page}&q=${encodeURIComponent(f.q || "moon")}`);
        if (my !== seq) return;
        const base = cache.length;
        cache.push(...d.results);
        out.insertAdjacentHTML("beforeend", d.results.map((r, i) => `
          <div class="bcard">${r.thumb ? `<img src="${esc2(r.thumb)}" alt="" loading="lazy" style="width:96px;height:132px;object-fit:cover;border-radius:6px;background:var(--card)">` : ""}
            <div><strong>${esc2(r.title)}</strong>
              <span class="au">${esc2([r.date, r.city, r.state, r.page ? `Page ${r.page}` : ""].filter(Boolean).join(" \xB7 "))}</span>
              ${r.snippet ? `<p class="sm">${esc2(r.snippet)}\u2026</p>` : ""}
              <div class="linkgrid" style="margin-top:10px">
                ${r.ocr ? `<button class="btn btn-sm btn-accent" type="button" data-nw-read="${base + i}">${icon2("book")}Read OCR text</button>` : ""}
                ${r.pdf ? `<a class="btn btn-sm" href="${esc2(r.pdf)}" target="_blank" rel="noopener">${icon2("download")}PDF \u2197</a>` : ""}
                ${r.url ? `<a class="btn btn-sm btn-ghost" href="${esc2(r.url)}" target="_blank" rel="noopener">LOC page \u2197</a>` : ""}
              </div>
            </div>
          </div>`).join(""));
        status.textContent = d.count ? `${d.count.toLocaleString()} historic newspaper pages` : "No pages matched.";
        $2("#nw-more", view).hidden = !d.hasNext;
      } else {
        const xml = await api2("feed?url=" + encodeURIComponent("https://publicdomainreview.org/feed/"));
        if (my !== seq) return;
        const doc = new DOMParser().parseFromString(xml, "application/xml");
        const qLow = f.q.toLowerCase();
        const entries = [...doc.querySelectorAll("item, entry")].map((e) => {
          const title = e.querySelector("title")?.textContent?.trim() || "Untitled";
          const link = e.querySelector("link")?.getAttribute("href") || e.querySelector("link")?.textContent?.trim() || "";
          const date = (e.querySelector("pubDate, published, updated")?.textContent || "").slice(0, 16);
          const raw = e.getElementsByTagNameNS("*", "encoded")[0]?.textContent || e.querySelector("description, summary, content")?.textContent || "";
          const text = new DOMParser().parseFromString(raw, "text/html").body.textContent.replace(/\s+/g, " ").trim();
          return { title, link, date, text };
        }).filter((x) => !qLow || (x.title + " " + x.text).toLowerCase().includes(qLow));
        const base = cache.length;
        cache.push(...entries.map((x) => ({ ...x, isPdr: true })));
        out.innerHTML = entries.map((x, i) => `
          <div class="bcard" style="grid-template-columns:1fr">
            <div><strong>${esc2(x.title)}</strong>
              <span class="au">${esc2([x.date, "The Public Domain Review"].filter(Boolean).join(" \xB7 "))}</span>
              <p class="sm">${esc2(x.text.slice(0, 260))}\u2026</p>
              <div class="linkgrid" style="margin-top:10px">
                ${x.text.length > 120 ? `<button class="btn btn-sm btn-accent" type="button" data-nw-read="${base + i}">${icon2("book")}Read in Kitsune</button>` : ""}
                ${x.link ? `<a class="btn btn-sm" href="${esc2(x.link)}" target="_blank" rel="noopener">Open essay \u2197</a>` : ""}
              </div>
            </div>
          </div>`).join("");
        status.textContent = entries.length ? `${entries.length} essays from The Public Domain Review` : "No essays matched.";
      }
    } catch (e) {
      if (my === seq) {
        status.className = "status err";
        status.textContent = e.message;
      }
    }
  };
  $2("#nw-form", view).onsubmit = (e) => {
    e.preventDefault();
    f.q = $2("#nw-form input", view).value.trim();
    run();
  };
  $2("#nw-src", view).onclick = (e) => {
    const b = e.target.closest("[data-src]");
    if (!b) return;
    f.src = b.dataset.src;
    ls2.set("newsSrc", f.src);
    $$2("#nw-src button", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    run();
  };
  $$2("#nw-chips [data-t]", view).forEach((c) => c.onclick = () => {
    f.q = c.dataset.t;
    $2("#nw-form input", view).value = f.q;
    run();
  });
  $2("#nw-more", view).onclick = () => {
    f.page++;
    run(true);
  };
  out.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-nw-read]");
    if (!b) return;
    const x = cache[Number(b.dataset.nwRead)];
    if (!x) return;
    const id = (x.isPdr ? "pdr-" : "ca-") + String(x.id || x.title).replace(/[^\w.-]/g, "_").slice(0, 100);
    const item = getItem2(id) || await saveItem2({
      id,
      type: "book",
      title: x.isPdr ? x.title : `${x.title} (${x.date})`,
      author: x.isPdr ? "The Public Domain Review" : [x.city, x.state].filter(Boolean).join(", ") || "Library of Congress",
      cover: x.thumb || null,
      lang: "en",
      source: { kind: "text", text: x.isPdr ? `${x.title}

${x.text}

Source: ${x.link}` : `${x.title}
${x.date} \xB7 ${[x.city, x.state].filter(Boolean).join(", ")} \xB7 Page ${x.page}

${x.ocr}

Original scan: ${x.url}` },
      origin: x.isPdr ? "The Public Domain Review" : "Chronicling America (LOC)",
      tags: [x.isPdr ? "essay" : "newspaper"],
      status: "reading",
      rating: 0,
      added: Math.floor(Date.now() / 1e3)
    });
    openItem2(item);
  });
  run();
}
export {
  audioToItem,
  gutenbergItem,
  iaToItem,
  locToItem,
  render
};
