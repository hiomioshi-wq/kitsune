// Wikisource: volunteer-transcribed public-domain texts in many languages.
// The MediaWiki API allows requests straight from the browser (origin=*).

export const WS_LANGS = {
  ar: "العربية", bn: "বাংলা", ca: "Català", cs: "Čeština", da: "Dansk", de: "Deutsch", el: "Ελληνικά", en: "English",
  es: "Español", fa: "فارسی", fi: "Suomi", fr: "Français", he: "עברית", hi: "हिन्दी", hu: "Magyar", id: "Bahasa Indonesia",
  it: "Italiano", ja: "日本語", ko: "한국어", la: "Latina", nl: "Nederlands", pl: "Polski", pt: "Português", ro: "Română",
  ru: "Русский", sr: "Српски", sv: "Svenska", tr: "Türkçe", uk: "Українська", vi: "Tiếng Việt", zh: "中文",
};
const host = (lang) => `https://${WS_LANGS[lang] ? lang : "en"}.wikisource.org`;
const strip = (s) => String(s || "").replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&#039;/g, "'").replace(/\s+/g, " ").trim();

export async function searchWikisource(q, lang = "en", offset = 0) {
  const p = new URLSearchParams({ action: "query", list: "search", srsearch: q, srnamespace: "0", srlimit: "24", sroffset: String(offset), srprop: "snippet|wordcount|timestamp", format: "json", origin: "*" });
  const r = await fetch(`${host(lang)}/w/api.php?${p}`, { signal: AbortSignal.timeout(15_000) });
  if (!r.ok) throw new Error(`Wikisource answered ${r.status}.`);
  const d = await r.json();
  const results = (d.query?.search || [])
    .filter((s) => !/\(disambiguation\)|^Author:|^Portal:/i.test(s.title))
    .map((s) => ({ title: s.title, work: s.title.split("/")[0], snippet: strip(s.snippet), words: s.wordcount, lang }));
  // Collapse chapters of the same work into one entry.
  const seen = new Set();
  return {
    total: d.query?.searchinfo?.totalhits || 0,
    next: d.continue?.sroffset ?? null,
    results: results.filter((r) => !seen.has(r.work) && seen.add(r.work)).map((r) => ({ ...r, title: r.work })),
  };
}

async function parse(lang, page) {
  const p = new URLSearchParams({ action: "parse", page, prop: "text|displaytitle", redirects: "1", format: "json", origin: "*", disableeditsection: "1" });
  const r = await fetch(`${host(lang)}/w/api.php?${p}`, { signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(`Wikisource answered ${r.status} while loading “${page}”.`);
  const d = await r.json();
  if (d.error) throw new Error(d.error.code === "missingtitle" ? "That page isn't on Wikisource." : d.error.info);
  if (!d.parse?.text?.["*"]) throw new Error(`Wikisource returned no readable text for “${page}”.`);
  return { title: strip(d.parse.displaytitle) || page, html: d.parse.text["*"], resolved: d.parse.title };
}

const DROP = "script, style, link, .ws-noexport, #headertemplate, .headertemplate, .wst-header, .ws-header, .mw-editsection, .noprint, .navbox, .mw-references-wrap + .navbox, .licenseContainer, .licenseBanner, .ws-pagenum, .pagenum, .wst-pagenum, table.ambox, .mw-empty-elt, .sisterproject, .hiddenStructure";
function clean(html, lang) {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const root = doc.body.firstElementChild;
  root.querySelectorAll(DROP + ",iframe,object,embed,form,svg,base").forEach((n) => n.remove());
  for (const el of root.querySelectorAll("*")) for (const a of [...el.attributes]) if (/^on|^style$|^class$|^srcdoc$|^formaction$/i.test(a.name)) el.removeAttribute(a.name);
  for (const img of root.querySelectorAll("img")) { const s = img.getAttribute("src") || ""; const u = s.startsWith("//") ? "https:" + s : s; if (!/^https?:\/\//i.test(u)) { img.remove(); continue; } img.setAttribute("src", u); img.removeAttribute("srcset"); img.setAttribute("loading", "lazy"); }
  for (const a of root.querySelectorAll("a")) {
    const href = a.getAttribute("href") || "";
    if (/^https?:/.test(href) && !href.includes("wikisource.org")) { a.target = "_blank"; a.rel = "noopener"; }
    else a.replaceWith(...a.childNodes); // internal wiki links become plain text
  }
  return root.innerHTML;
}

// Loads a work: the main page plus its chapter subpages, in the order they're linked.
export async function loadWork(lang, title, onStatus = () => {}) {
  onStatus("Opening Wikisource…");
  const main = await parse(lang, title);
  const doc = new DOMParser().parseFromString(main.html, "text/html");
  const rootTitle = main.resolved.replace(/_/g, " ");
  const descendants = (html) => {
    const pageDoc = new DOMParser().parseFromString(html, "text/html"), found = [];
    for (const a of pageDoc.querySelectorAll("a[href]")) {
      const href = a.getAttribute("href") || "";
      if (!href.startsWith("/wiki/")) continue;
      try {
        const page = decodeURIComponent(href.slice("/wiki/".length).split(/[?#]/)[0]).replace(/_/g, " ");
        if (page.startsWith(rootTitle + "/") && !/\/(?:File|Category|Help|Author|Portal):/i.test(page) && !found.includes(page)) found.push(page);
      } catch {}
    }
    return found;
  };
  // Follow nested volume and chapter tables of contents, not just the first linked level.
  const MAX_PAGES = 300, queue = descendants(main.html), scheduled = new Set(queue), pages = new Map();
  let cursor = 0, failed = 0, truncated = false;
  const worker = async () => {
    while (cursor < queue.length && cursor < MAX_PAGES) {
      const index = cursor++, page = queue[index];
      onStatus(`Loading section ${index + 1} of ${Math.max(queue.length, index + 1)}…`);
      try {
        const child = await parse(lang, page);
        pages.set(page, { title: child.title.replace(rootTitle + "/", "").replace(/^.*\//, ""), html: clean(child.html, lang) });
        for (const nested of descendants(child.html)) if (!scheduled.has(nested)) {
          scheduled.add(nested);
          if (queue.length < MAX_PAGES) queue.push(nested); else truncated = true;
        }
      } catch { failed++; }
    }
    if (cursor >= MAX_PAGES && queue.length > MAX_PAGES) truncated = true;
  };
  await Promise.all(Array.from({ length: 4 }, () => worker()));
  const mainText = doc.body.textContent.replace(/\s+/g, " ").length;
  const chapters = [];
  // Use the main page as text when it's substantial or has no chapters.
  if (!queue.length || mainText > 3000) chapters.push({ title: main.title, html: clean(main.html, lang) });
  chapters.push(...queue.map((page) => pages.get(page)).filter(Boolean));
  if (!chapters.length) throw new Error("That Wikisource page has no text Kitsune could load.");
  onStatus(`Loaded ${pages.size} sections${failed ? ` · ${failed} unavailable` : ""}${truncated ? " · more sections omitted" : ""}.`);
  return { title: main.title, chapters, failed, truncated, source: `${host(lang)}/wiki/${encodeURIComponent(main.resolved.replace(/ /g, "_"))}` };
}
