// Additional Reading section tabs: Preprints & papers (arXiv / OpenAlex), Encyclopedia & essays (Wikipedia),
// Historic newspapers & journals (Internet Archive), and Reading Club & Bingo.
import { $, $$, esc, icon, api, plural, toast, ls } from "../util.js";
import { lib, getItem, saveItem } from "../store.js";
import { openItem, emptyState } from "./common.js";
import { setCrumbs } from "../main.js";
import { searchBooks } from "../gutendex.js";

const ARXIV_TOPICS = ["Artificial Intelligence", "Physics", "Mathematics", "Astrophysics", "Biology", "History of Science", "Literature", "Folklore"];
const WIKI_TOPICS = ["Kitsune", "Ukiyo-e", "Katsushika Hokusai", "Japanese tea ceremony", "History of manga", "Printing press", "Astronomical clock", "Folklore"];
const NEWS_DECADES = [["", "Any era"], ["1850", "1850s"], ["1880", "1880s"], ["1900", "1900s"], ["1920", "1920s"]];
const NEWS_TOPICS = ["Newspaper", "Illustrated", "Almanac", "Literary", "Science", "Botany", "Travel"];
const QUOTE_TOPICS = ["Japanese", "Celtic", "Norse", "Greek", "Grimm", "Aesop", "Arabian", "Russian"];

const BINGO_PROMPTS = [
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
  "Log a mood in Reading Journal",
];

const CURATED_LISTS = [
  { title: "Cozy Autumn & Tea", desc: "Gentle essays, folklore, and fireside classics.", tags: ["Tea", "Folklore", "Essays"], query: "tea" },
  { title: "Midnight & Gothic", desc: "Lantern-lit mysteries, ghost tales, and Victorian dread.", tags: ["Horror", "Mystery", "Gothic"], query: "ghost" },
  { title: "Edo & Meiji Woodblocks", desc: "Hokusai, Hiroshige, and traditional illustrated books.", tags: ["Hokusai", "Ukiyo-e", "Ehon"], query: "Hokusai" },
  { title: "Starlight & Clockwork", desc: "Early astronomy, voyages to the moon, and voyages.", tags: ["Science fiction", "Astronomy", "Voyage"], query: "moon" },
  { title: "World Mythology", desc: "Legends, fairy tales, and epics from every coast.", tags: ["Mythology", "Fairy tales", "Legend"], query: "mythology" },
];

export async function renderArxiv(view, q0, head) {
  setCrumbs([["Books", "books"], ["Preprints & papers", ""]], view);
  let src = "openalex";
  view.innerHTML = head("arxiv", "Search 250M+ scholarly works via OpenAlex and open-access preprints from arXiv. Save any paper's abstract & notes directly to your library.", "ax-form", "Topic, title, or author", q0) + `
    <div class="toolbar">
      <div class="seg" role="group" aria-label="Source">
        <button type="button" data-axsrc="openalex" aria-pressed="true">OpenAlex (Open Access)</button>
        <button type="button" data-axsrc="arxiv" aria-pressed="false">arXiv Preprints</button>
      </div>
    </div>
    <div class="chips" style="margin-bottom:18px">${ARXIV_TOPICS.map((t) => `<button class="chip" type="button" data-axt="${esc(t)}">${esc(t)}</button>`).join("")}</div>
    <p class="status" id="ax-s"></p><div class="book-cards" id="ax-out"></div>`;

  const out = $("#ax-out", view), st = $("#ax-s", view);
  let items = [];
  const paint = () => {
    out.innerHTML = items.map((p, i) => `<div class="bcard" style="grid-template-columns:1fr"><div>
      <strong>${esc(p.title)}</strong>
      <span class="au">${esc([p.authors, p.year, p.source].filter(Boolean).join(" · "))}</span>
      ${p.abstract ? `<p class="sm">${esc(p.abstract.slice(0, 260))}${p.abstract.length > 260 ? "…" : ""}</p>` : ""}
      <div class="meta">${p.oa ? `<span class="pill completed">Open Access</span>` : ""}${p.cited ? `<span class="pill">${p.cited.toLocaleString()} citations</span>` : ""}</div>
      <div class="linkgrid" style="margin-top:10px">
        ${p.pdf ? `<a class="btn btn-sm btn-accent" href="${esc(p.pdf)}" target="_blank" rel="noopener">Open PDF ↗</a>` : ""}
        ${p.url ? `<a class="btn btn-sm" href="${esc(p.url)}" target="_blank" rel="noopener">Source ↗</a>` : ""}
        <button class="btn btn-sm" type="button" data-axsave="${i}">${icon("plus")}Save to library</button>
      </div></div></div>`).join("");
  };

  const run = async (q) => {
    const query = (q || "japanese woodblock").trim();
    st.className = "status"; st.textContent = `Searching ${src === "arxiv" ? "arXiv" : "OpenAlex"}…`; out.innerHTML = "";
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
            cited: 0,
          };
        });
      } else {
        const r = await fetch(`https://api.openalex.org/works?search=${encodeURIComponent(query)}&per-page=20`, { signal: AbortSignal.timeout(15_000) });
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
            cited: w.cited_by_count || 0,
          };
        });
      }
      st.textContent = items.length ? `${plural(items.length, "paper")} for “${query}”` : "No papers found. Try another keyword.";
      paint();
    } catch (err) {
      st.className = "status err"; st.textContent = err.message;
    }
  };

  out.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-axsave]"); if (!b) return;
    const p = items[Number(b.dataset.axsave)]; if (!p) return;
    const id = ("paper-" + p.title).replace(/[^\w-]+/g, "_").slice(0, 110);
    const body = `${p.title}\nBy ${p.authors || "Unknown"}${p.year ? ` (${p.year})` : ""}\nSource: ${p.source}\nLink: ${p.url || p.pdf || ""}\n\nABSTRACT\n\n${p.abstract || "No abstract provided."}`;
    const item = getItem(id) || await saveItem({
      id, type: "book", title: p.title, author: p.authors || p.source, lang: "en",
      source: { kind: "text", text: body }, origin: p.source,
      description: p.abstract.slice(0, 200), tags: ["paper", "research"], status: "reading", rating: 0, added: Math.floor(Date.now() / 1000),
    });
    openItem(item);
  });
  $("#ax-form", view).onsubmit = (e) => { e.preventDefault(); run($("#ax-form input", view).value.trim()); };
  $$("[data-axt]", view).forEach((c) => (c.onclick = () => { $("#ax-form input", view).value = c.dataset.axt; run(c.dataset.axt); }));
  $$("[data-axsrc]", view).forEach((b) => (b.onclick = () => {
    src = b.dataset.axsrc;
    $$("[data-axsrc]", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    run($("#ax-form input", view).value.trim());
  }));
  run(q0 || "japanese woodblock");
}

export async function renderArticles(view, q0, head) {
  setCrumbs([["Books", "books"], ["Encyclopedia & essays", ""]], view);
  view.innerHTML = head("articles", "Read clean, distraction-free Wikipedia articles and save any deep-dive directly into your Kitsune library with highlights and read-aloud.", "wk-form", "Search encyclopedia articles", q0) + `
    <div class="chips" style="margin-bottom:18px">${WIKI_TOPICS.map((t) => `<button class="chip" type="button" data-wkt="${esc(t)}">${esc(t)}</button>`).join("")}</div>
    <div class="pm-layout"><div><p class="status" id="wk-s"></p><div class="list" id="wk-out"></div></div><article class="pm-read" id="wk-read" hidden></article></div>`;

  const out = $("#wk-out", view), st = $("#wk-s", view), box = $("#wk-read", view);
  const openArticle = async (title) => {
    box.hidden = false; box.innerHTML = `<p class="status">Loading article…</p>`;
    try {
      const r = await fetch(`https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&titles=${encodeURIComponent(title)}&format=json&origin=*`, { signal: AbortSignal.timeout(15_000) });
      const d = await r.json();
      const page = Object.values(d.query?.pages || {})[0];
      if (!page || page.missing != null) throw new Error("Article not found.");
      const text = page.extract || "";
      const paras = text.split(/\n{2,}/).filter((p) => p.trim()).slice(0, 24);
      box.innerHTML = `<p class="eyebrow">Wikipedia · CC BY-SA</p><h2 class="h2">${esc(page.title)}</h2>
        <div class="pm-text" style="max-height:520px;overflow:auto">${paras.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
        <div class="linkgrid" style="margin-top:18px"><button class="btn btn-sm btn-accent" type="button" id="wk-save">${icon("plus")}Save full article to library</button>
          <a class="btn btn-sm" href="https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, "_"))}" target="_blank" rel="noopener">Open on Wikipedia ↗</a></div>`;
      $("#wk-save", box).onclick = async () => {
        const id = ("wiki-" + page.title).replace(/[^\w-]+/g, "_").slice(0, 110);
        const item = getItem(id) || await saveItem({
          id, type: "book", title: page.title, author: "Wikipedia contributors", lang: "en",
          source: { kind: "text", text }, origin: "Wikipedia (CC BY-SA)",
          description: paras[0]?.slice(0, 200) || "", tags: ["encyclopedia", "essay"], status: "reading", rating: 0, added: Math.floor(Date.now() / 1000),
        });
        openItem(item);
      };
    } catch (err) { box.innerHTML = `<p class="status err">${esc(err.message)}</p>`; }
  };

  const search = async (q) => {
    const query = (q || "Kitsune").trim();
    st.className = "status"; st.textContent = "Searching Wikipedia…"; out.innerHTML = "";
    try {
      const r = await fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=15&format=json&origin=*`, { signal: AbortSignal.timeout(15_000) });
      const d = await r.json();
      const rows = d.query?.search || [];
      st.textContent = rows.length ? `${plural(rows.length, "article")} for “${query}”` : "No articles found.";
      out.innerHTML = rows.map((x) => `<button class="row" type="button" data-wktitle="${esc(x.title)}" style="grid-template-columns:minmax(0,1fr);text-align:left"><div class="row-main"><strong>${esc(x.title)}</strong><span class="sub">${esc(x.snippet.replace(/<[^>]+>/g, ""))}</span></div></button>`).join("");
      if (rows[0]) openArticle(rows[0].title);
    } catch (err) { st.className = "status err"; st.textContent = err.message; }
  };

  out.addEventListener("click", (e) => { const b = e.target.closest("[data-wktitle]"); if (b) openArticle(b.dataset.wktitle); });
  $("#wk-form", view).onsubmit = (e) => { e.preventDefault(); search($("#wk-form input", view).value.trim()); };
  $$("[data-wkt]", view).forEach((c) => (c.onclick = () => { $("#wk-form input", view).value = c.dataset.wkt; search(c.dataset.wkt); }));
  search(q0 || "Kitsune");
}

export async function renderNews(view, q0, head) {
  setCrumbs([["Books", "books"], ["Historic newspapers", ""]], view);
  let f = { q: q0 || "newspaper", era: "", page: 1 };
  view.innerHTML = head("news", "Browse public-domain historic newspapers, illustrated weeklies, and literary journals scanned on Internet Archive. Read them page by page inside Kitsune.", "nw-form", "Newspaper, city, or year", q0) + `
    <div class="toolbar">
      <div class="chips">${NEWS_TOPICS.map((t) => `<button class="chip" type="button" data-nwt="${esc(t)}">${esc(t)}</button>`).join("")}</div>
      <span class="spacer"></span>
      <select class="field" id="nw-era" style="width:auto" aria-label="Decade">${NEWS_DECADES.map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
    </div>
    <p class="status" id="nw-s"></p><div class="grid" id="nw-out"></div><div class="more"><button class="btn" type="button" id="nw-more" hidden>Load more</button></div>`;

  const out = $("#nw-out", view), st = $("#nw-s", view);
  const run = async (more = false) => {
    if (!more) { f.page = 1; out.innerHTML = ""; }
    st.className = "status"; st.textContent = "Searching historic periodicals…";
    try {
      const qStr = [f.q, f.era].filter(Boolean).join(" ");
      const d = await api(`scans?kind=newspapers&page=${f.page}&sort=downloads${qStr ? "&q=" + encodeURIComponent(qStr) : ""}`);
      const html = (d.results || []).map((s) => `<a class="card" href="#scan/${encodeURIComponent(s.id)}"><div class="cover">${s.cover ? `<img src="${esc(s.cover)}" alt="" loading="lazy">` : ""}</div><span class="card-t">${esc(s.title)}</span><span class="card-m">${esc([s.year, s.pages ? s.pages + "p" : ""].filter(Boolean).join(" · "))}</span></a>`).join("");
      out.insertAdjacentHTML("beforeend", html);
      st.textContent = d.count ? `${d.count.toLocaleString()} scans` : "No historic scans matched.";
      $("#nw-more", view).hidden = !d.hasNext;
    } catch (err) { st.className = "status err"; st.textContent = err.message; }
  };
  $("#nw-form", view).onsubmit = (e) => { e.preventDefault(); f.q = $("#nw-form input", view).value.trim() || "newspaper"; run(); };
  $$("[data-nwt]", view).forEach((c) => (c.onclick = () => { f.q = c.dataset.nwt; $("#nw-form input", view).value = f.q; run(); }));
  $("#nw-era", view).onchange = (e) => { f.era = e.target.value; run(); };
  $("#nw-more", view).onclick = () => { f.page++; run(true); };
  run();
}

export async function renderClub(view, head) {
  setCrumbs([["Books", "books"], ["Reading club & bingo", ""]], view);
  const doneSet = new Set(ls.get("readingBingo", [12]));
  const saveBingo = () => ls.set("readingBingo", [...doneSet]);
  const unread = lib.items.filter((i) => i.status === "unread" || !i.status);

  view.innerHTML = head("club", "Check off your 5×5 Reading Bingo board, spin the TBR Roulette for your next read, or jump into curated starter shelves.", null, "", "") + `
    <section class="section" style="margin-top:8px">
      <div class="section-head"><h2 class="h2">5×5 Reading Bingo <span class="muted" id="bg-count" style="font-size:14px"></span></h2>
        <div style="display:flex;gap:8px"><button class="btn btn-sm" type="button" id="bg-reset">Reset board</button></div></div>
      <div id="bg-grid" style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-top:10px">
        ${BINGO_PROMPTS.map((p, i) => `<button type="button" class="panel" data-bg="${i}" style="padding:10px;text-align:left;cursor:pointer;min-height:76px;border-width:2px;border-color:${doneSet.has(i) ? "var(--accent)" : "rgba(127,127,160,.25)"};background:${doneSet.has(i) ? "color-mix(in srgb,var(--accent) 14%,transparent)" : "transparent"}"><div style="font-size:11px;opacity:.7;margin-bottom:4px">${doneSet.has(i) ? "✓ Done" : `#${i + 1}`}</div><div style="font-size:12px;line-height:1.3">${esc(p)}</div></button>`).join("")}
      </div>
    </section>
    <section class="section">
      <div class="section-head"><h2 class="h2">TBR Roulette</h2></div>
      <div class="panel" style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap">
        <div id="tbr-pick"><strong>Can't decide what to read next?</strong><p class="muted" style="margin:4px 0 0;font-size:13px">${unread.length ? `${plural(unread.length, "unread title")} waiting on your shelf.` : "Add books from Ebooks or spin for a classic recommendation."}</p></div>
        <button class="btn btn-accent" type="button" id="tbr-spin">${icon("spark")}Spin TBR Roulette</button>
      </div>
    </section>
    <section class="section">
      <div class="section-head"><h2 class="h2">Curated Reading Lists</h2></div>
      <div class="sources">${CURATED_LISTS.map((l) => `<a class="source" href="#books/ebooks/${encodeURIComponent(l.query)}"><span class="ico">${icon("book")}</span><strong>${esc(l.title)}</strong><p>${esc(l.desc)}</p><span class="fmts">${l.tags.join(" · ")}</span></a>`).join("")}</div>
    </section>`;

  const updateCount = () => { $("#bg-count", view).textContent = `(${doneSet.size}/25 completed)`; };
  updateCount();
  $("#bg-grid", view).addEventListener("click", (e) => {
    const b = e.target.closest("[data-bg]"); if (!b) return;
    const i = Number(b.dataset.bg);
    if (doneSet.has(i)) doneSet.delete(i); else doneSet.add(i);
    saveBingo();
    const on = doneSet.has(i);
    b.style.borderColor = on ? "var(--accent)" : "rgba(127,127,160,.25)";
    b.style.background = on ? "color-mix(in srgb,var(--accent) 14%,transparent)" : "transparent";
    b.firstElementChild.textContent = on ? "✓ Done" : `#${i + 1}`;
    updateCount();
  });
  $("#bg-reset", view).onclick = () => { doneSet.clear(); doneSet.add(12); saveBingo(); renderClub(view, head); toast("Bingo board reset."); };
  $("#tbr-spin", view).onclick = () => {
    const pool = unread.length ? unread : lib.items;
    if (!pool.length) { location.hash = "books/ebooks/adventure"; return; }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    $("#tbr-pick", view).innerHTML = `<strong>${esc(pick.title)}</strong><p class="muted" style="margin:4px 0 0;font-size:13px">${esc(pick.author || pick.origin || "From your library")} · <a class="link-btn" href="#item/${encodeURIComponent(pick.id)}">Open now</a></p>`;
  };
}

export async function renderFolklore(view, q0, head) {
  setCrumbs([["Books", "books"], ["Folklore & fables", ""]], view);
  view.innerHTML = head("folklore", "Classic fairy tales, regional folklore, mythologies, and fable collections from Project Gutenberg, ready to read in Kitsune.", "fk-form", "Tradition, hero, or tale", q0) + `
    <div class="chips" style="margin-bottom:18px">${QUOTE_TOPICS.map((t) => `<button class="chip" type="button" data-fkt="${esc(t)}">${esc(t)}</button>`).join("")}</div>
    <p class="status" id="fk-s"></p><div class="book-cards" id="fk-out"></div>`;

  const out = $("#fk-out", view), st = $("#fk-s", view);
  const run = async (q) => {
    st.className = "status"; st.textContent = "Searching folklore & fables…"; out.innerHTML = "";
    try {
      const p = new URLSearchParams({ topic: "folklore", sort: "popular" });
      if (q) p.set("search", q);
      const d = await searchBooks(p);
      st.textContent = d.results.length ? `${d.count.toLocaleString()} folklore & fable titles` : "No folklore matched. Try another tradition.";
      out.innerHTML = d.results.map((b) => `<a class="bcard" href="#gutenberg/${b.id}">${b.cover ? `<img src="${esc(b.cover)}" alt="" loading="lazy" style="width:82px;height:118px;object-fit:cover;border-radius:6px">` : `<div class="cover" style="width:82px;height:118px"></div>`}<div><strong>${esc(b.title)}</strong><span class="au">${esc((b.authors || []).map((a) => a.name).join(", ") || "Traditional")}</span>${b.summary ? `<p class="sm">${esc(b.summary)}</p>` : ""}<div class="meta"><span class="pill completed">Public domain</span><span class="pill">${b.downloads.toLocaleString()} reads</span></div></div></a>`).join("");
    } catch (err) { st.className = "status err"; st.textContent = err.message; }
  };
  $("#fk-form", view).onsubmit = (e) => { e.preventDefault(); run($("#fk-form input", view).value.trim()); };
  $$("[data-fkt]", view).forEach((c) => (c.onclick = () => { $("#fk-form input", view).value = c.dataset.fkt; run(c.dataset.fkt); }));
  run(q0 || "");
}
