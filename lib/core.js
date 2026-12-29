// Kitsune API core. Shared by the local server (server.js) and the Vercel function (api/router.js).
// Every route returns { status, type, body, cache } so each host can send it its own way.

import { AsyncLocalStorage } from "node:async_hooks";
import { nativeSearch, nativeSuggest } from "./search-engine.js";
const UA = "Kitsune/2.0 (manga and public-domain reader)";
// Per-request details every outbound fetch can use (your browser's language preference).
const REQ = new AsyncLocalStorage();
const reqLang = () => { const l = REQ.getStore()?.lang || ""; return /^[\w\-,;=.* ]{1,200}$/.test(l) ? l : "en;q=0.9, *;q=0.5"; };
// Request headers a page may send through Kitsune (what a browser would send for it); everything else is dropped.
const PASS_REQ = /^(accept|authorization|content-type|if-none-match|if-modified-since|cache-control|pragma|range|x-(?!forwarded|real-ip|kb-|host)[\w-]{1,60})$/i;
function safeHeaders(h) {
  const out = {}; if (!h || typeof h !== "object") return out;
  for (const [k, v] of Object.entries(h).slice(0, 40)) { const val = String(v); if (PASS_REQ.test(k) && val.length < 4000 && !/[\r\n]/.test(val)) out[k.toLowerCase()] = val; }
  return out;
}
// US public domain: works published before 1931 (as of 2026).
export const PD_CUTOFF_YEAR = new Date().getFullYear() - 96;

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

// ---------- outbound fetch with a small in-memory cache ----------

const memo = new Map();
const inFlightFetch = new Map();
export async function cachedFetch(url, { body, headers, ttl = 3600_000, as = "json", timeout = 25_000, jsonErrors = false } = {}) {
  const key = as + url + (body || "");
  const hit = memo.get(key);
  if (hit) {
    if (hit.exp > Date.now()) {
      memo.delete(key);
      memo.set(key, hit);
      return hit.val;
    }
    memo.delete(key);
  }
  const existing = inFlightFetch.get(key);
  if (existing && !jsonErrors) return existing;
  const p = (async () => {
    let res;
    try {
      res = await fetch(url, {
        method: body ? "POST" : "GET", body,
        headers: { "User-Agent": UA, ...(headers || {}) },
        signal: AbortSignal.timeout(timeout),
        redirect: "follow",
      });
    } catch {
      throw new HttpError(502, `Couldn't reach ${new URL(url).hostname}. Try again in a moment.`);
    }
    if (!res.ok && jsonErrors && /json/.test(res.headers.get("content-type") || "")) {
      try { return await res.json(); } catch { throw new HttpError(502, `${new URL(url).hostname} returned invalid JSON.`); }
    }
    if (res.status === 404) throw new HttpError(404, "Not found at the source.");
    if (!res.ok) throw new HttpError(502, `${new URL(url).hostname} answered ${res.status}. Try again shortly.`);
    let val;
    if (as === "json") {
      try { val = await res.json(); } catch { throw new HttpError(502, `${new URL(url).hostname} returned invalid JSON.`); }
    } else {
      val = as === "text" ? await res.text() : Buffer.from(await res.arrayBuffer());
    }
    memo.set(key, { exp: Date.now() + ttl, val });
    if (memo.size > 300) {
      const it = memo.keys();
      for (let i = 0; i < 80; i++) {
        const k = it.next().value;
        if (k === undefined) break;
        memo.delete(k);
      }
    }
    return val;
  })().finally(() => {
    if (!jsonErrors) inFlightFetch.delete(key);
  });
  if (!jsonErrors) inFlightFetch.set(key, p);
  return p;
}

const decodeEntities = (s) => s
  .replace(/&(lt|gt|amp|quot|#39|#039|apos|nbsp|mdash|ndash|hellip|rsquo|lsquo|rdquo|ldquo);/g, (_, e) =>
    ({ lt: "<", gt: ">", amp: "&", quot: '"', "#39": "'", "#039": "'", apos: "'", nbsp: " ", mdash: "—", ndash: "–", hellip: "…", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“" }[e]))
  .replace(/&#(\d+);/g, (m, n) => { const cp = Number(n); return cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : m; });
const stripHtml = (s) => decodeEntities(String(s || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n\n").replace(/<[^>]+>/g, "")).replace(/\n{3,}/g, "\n\n").trim();
const first = (v) => (Array.isArray(v) ? v[0] : v);
const yearOf = (d) => { const m = String(first(d) || "").match(/\d{4}/); return m ? Number(m[0]) : null; };

// ---------- Project Gutenberg (via Gutendex) ----------

function bookSummary(b) {
  const fm = b.formats || {};
  return {
    id: b.id, title: b.title || "Untitled",
    authors: (b.authors || []).map((a) => a.name),
    authorYears: (b.authors || []).map((a) => [a.birth_year, a.death_year]),
    summary: ((b.summaries || [])[0] || "").replace(/\s*\(This is an automatically generated summary\.\)\s*$/i, ""),
    subjects: (b.subjects || []).slice(0, 8),
    shelves: (b.bookshelves || []).map((s) => s.replace(/^Category: /, "")).slice(0, 6),
    languages: b.languages || [],
    downloads: b.download_count || 0,
    cover: Object.entries(fm).find(([k]) => k.startsWith("image/"))?.[1] || null,
    hasEpub: !!fm["application/epub+zip"],
    copyright: b.copyright,
    source: `https://www.gutenberg.org/ebooks/${b.id}`,
  };
}

async function booksSearch(q) {
  const p = new URLSearchParams();
  p.set("languages", q.languages || "en");
  for (const k of ["search", "topic", "page", "author_year_start", "author_year_end"]) if (q[k]) p.set(k, q[k]);
  p.set("sort", q.sort || "popular");
  try {
    const raw = await cachedFetch(`https://gutendex.com/books/?${p}`, { ttl: 6 * 3600_000, timeout: 8_000 });
    return { count: raw.count || 0, hasNext: !!raw.next, results: (raw.results || []).map(bookSummary) };
  } catch {
    return gutenbergOpdsSearch(q); // Gutendex is slow or down: use gutenberg.org's own search
  }
}

// gutenberg.org OPDS search. Supports "a." author, "s." subject and "l." language prefixes.
const ISO = { en: "english", fr: "french", de: "german", es: "spanish", it: "italian", pt: "portuguese", nl: "dutch", fi: "finnish", ja: "japanese", zh: "chinese", la: "latin", el: "greek", ru: "russian", sv: "swedish" };
async function gutenbergOpdsSearch(q) {
  const terms = [];
  if (q.search) terms.push(q.search);
  if (q.topic) terms.push("s." + q.topic);
  if (q.languages && ISO[q.languages]) terms.push("l." + ISO[q.languages]);
  const page = Math.max(1, Number(q.page) || 1);
  const sortOrder = q.sort === "descending" ? "release_date" : q.sort === "ascending" ? "title" : "downloads";
  const url = terms.length
    ? `https://www.gutenberg.org/ebooks/search.opds/?query=${encodeURIComponent(terms.join(" "))}&sort_order=${sortOrder}&start_index=${(page - 1) * 25 + 1}`
    : `https://www.gutenberg.org/ebooks/search.opds/?sort_order=downloads&start_index=${(page - 1) * 25 + 1}`;
  const xml = await cachedFetch(url, { as: "text", ttl: 6 * 3600_000, timeout: 20_000 });
  const results = [];
  for (const entry of xml.split("<entry>").slice(1)) {
    const id = Number(entry.match(/<id>https?:\/\/www\.gutenberg\.org\/ebooks\/(\d+)\.opds<\/id>/)?.[1]);
    if (!id) continue;
    const title = decodeEntities(entry.match(/<title>([^<]*)<\/title>/)?.[1] || "Untitled");
    const author = decodeEntities(entry.match(/<content type="text">([^<]*)<\/content>/)?.[1] || "");
    const downloads = Number(entry.match(/(\d+) downloads/)?.[1]) || 0;
    results.push({
      id, title, authors: author ? [author.split(/,\s*\d/)[0]] : [], authorYears: [], summary: "", subjects: [], shelves: [],
      languages: q.languages ? [q.languages] : [], downloads, cover: `https://www.gutenberg.org/cache/epub/${id}/pg${id}.cover.medium.jpg`,
      hasEpub: true, copyright: false, source: `https://www.gutenberg.org/ebooks/${id}`,
    });
  }
  return { count: results.length, hasNext: /rel="next"/.test(xml), results, via: "gutenberg.org" };
}

// One book when Gutendex is down: read its OPDS entry on gutenberg.org.
async function gutenbergOpdsBook(id) {
  const xml = await cachedFetch(`https://www.gutenberg.org/ebooks/${id}.opds`, { as: "text", ttl: 24 * 3600_000, timeout: 20_000 });
  const entry = xml.split("<entry>")[1] || xml;
  const pick = (re) => decodeEntities(entry.match(re)?.[1] || "");
  const subjects = [...entry.matchAll(/<category[^>]*term="([^"]+)"/g)].map((m) => decodeEntities(m[1])).slice(0, 8);
  const author = pick(/<author>\s*<name>([^<]+)<\/name>/);
  return {
    id, title: pick(/<title>([^<]+)<\/title>/) || "Untitled", authors: author ? [author] : [], authorYears: [],
    summary: pick(/<summary[^>]*>([^<]+)<\/summary>/), subjects, shelves: [], languages: [pick(/<dcterms:language[^>]*>([^<]+)</) || "en"],
    downloads: Number(entry.match(/(\d+) downloads/)?.[1]) || 0, cover: `https://www.gutenberg.org/cache/epub/${id}/pg${id}.cover.medium.jpg`,
    hasEpub: true, copyright: false, source: `https://www.gutenberg.org/ebooks/${id}`,
  };
}

async function bookText(id) {
  id = Number(id);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, "Book id must be a number.");
  let raw;
  for (const u of [`https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`, `https://www.gutenberg.org/ebooks/${id}.txt.utf-8`]) {
    try { raw = await cachedFetch(u, { as: "text", ttl: 600_000, timeout: 25_000 }); break; } catch (e) { if (u.includes("ebooks/")) throw e; }
  }
  raw = raw.replace(/\r\n/g, "\n");
  const start = raw.match(/\*\*\*\s*START OF (THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*\n/i);
  if (start) raw = raw.slice(start.index + start[0].length);
  const end = raw.match(/\*\*\*\s*END OF (THE|THIS) PROJECT GUTENBERG EBOOK/i);
  if (end) raw = raw.slice(0, end.index);
  return raw.trim();
}

// ---------- Internet Archive scans (pre-1931, freely viewable) ----------

const LENDING = new Set(["inlibrary", "printdisabled", "lendinglibrary", "internetarchivebooks", "browserlending"]);
const isLending = (cols) => (Array.isArray(cols) ? cols : [cols]).some((c) => LENDING.has(String(c || "")));

const SCAN_KINDS = {
  manga: '(title:(manga OR ehon OR hokusai OR hiroshige OR kuniyoshi OR utamaro OR kyosai OR kibyoshi) OR subject:("Japanese picture books" OR ehon OR "Woodblock prints, Japanese" OR "Ukiyoe" OR "Ukiyo-e" OR "Color prints, Japanese" OR "Illustrated books, Japanese" OR "Comic books, strips, etc. -- Japan"))',
  books: "",
  // Themed Internet Archive shelves (still limited to the public-domain years).
  comics: '(collection:comics OR subject:("Comic books, strips, etc." OR "Comic strips" OR cartoons OR caricatures))',
  pulps: '(collection:pulpmagazinearchive OR subject:("Pulp literature" OR "Dime novels"))',
  magazines: "(collection:(magazine_rack OR periodicals) OR subject:(periodicals))",
  newspapers: "collection:newspapers",
  children: '(subject:("Picture books for children" OR "Children\'s literature" OR "Children\'s stories" OR "Nursery rhymes"))',
  music: '(collection:sheetmusic OR subject:("Sheet music" OR "Popular music" OR songs))',
  maps: "(subject:(maps OR atlases))",
  japanese: "(language:(jpn OR Japanese))",
  folklore: '(subject:("Fairy tales" OR folklore OR mythology OR legends))',
  genre: '(subject:("Science fiction" OR "Detective and mystery stories" OR "Horror tales" OR "Ghost stories" OR "Adventure stories"))',
  cookery: '(subject:(cookery OR cooking OR recipes))',
  ukiyoe: '(title:(ukiyo-e OR ukiyoe OR woodblock OR hokusai OR hiroshige OR kuniyoshi OR utamaro OR sharaku OR yoshitoshi) OR subject:("Ukiyoe" OR "Ukiyo-e" OR "Color prints, Japanese" OR "Woodblock prints, Japanese"))',
  cartoons: '(subject:(caricatures OR "Political cartoons" OR "Editorial cartoons" OR "Wit and humor, Pictorial") OR title:(punch OR puck OR judge))',
  illustrated: '(subject:("Illustrated books" OR "Illustration of books") OR creator:(rackham OR dulac OR dore OR beardsley OR pyle OR nielsen))',
  zines: '(collection:(fanzines OR zines OR amateurpress) OR subject:(fanzines OR zines OR "Amateur journalism"))',
  european: '(subject:("Bandes dessinees" OR "Bilderbogen" OR "Comic books, strips, etc. -- France" OR "Comic books, strips, etc. -- Germany") OR creator:(busch OR topffer OR grandville OR dore))',
  stripbooks: '(subject:("Comic strips" OR "Newspaper comics") OR title:("Little Nemo" OR "Krazy Kat" OR "Katzenjammer" OR "Mutt and Jeff" OR "Yellow Kid" OR "Buster Brown" OR "Bringing Up Father"))',
  kibyoshi: '(title:(kibyoshi OR kusazoshi OR sharebon OR gokan OR yomihon OR "Hokusai manga" OR toba-e) OR subject:(kusazoshi OR kibyoshi OR "Color prints, Japanese"))',
  artbooks: '(subject:("Drawing -- Technique" OR "Commercial art" OR "Design -- Patterns" OR "Anatomy, Artistic" OR "Sketchbooks" OR "Graphic arts"))',
  scificomics: '(collection:(comics OR pulpmagazinearchive) AND (title:(sci-fi OR "science fiction" OR mars OR space OR galaxy OR planet OR weird OR uncanny OR amazing OR astounding OR rocket OR atomic)))',
  horrorcomics: '(collection:(comics OR pulpmagazinearchive) AND (title:(horror OR ghost OR terror OR mystery OR vampire OR crypt OR suspense OR uncanny OR phantom OR "penny dreadful" OR eerie)))',
  romancecomics: '(collection:comics AND (title:(romance OR love OR heart OR sweet OR bride OR diary OR secret OR passion OR teen)))',
  adventurecomics: '(collection:comics AND (title:(adventure OR jungle OR pirate OR western OR frontier OR hero OR captain OR marvel OR detective OR wonder OR action)))',
  silent: '(subject:("Wood-engraving" OR "Woodcuts" OR "Wordless" OR "Stories without words") OR creator:(masereel OR "lynd ward" OR nuckel OR "otmar"))',
  fables: '(subject:(fables OR aesop OR "fairy tales" OR "folk literature") AND (subject:illustrations OR title:illustrated))',
  gothic: '(subject:("Gothic fiction" OR "Ghost stories" OR occult OR "Horror tales") AND (subject:illustrations OR creator:(dore OR rackham OR beardsley OR gorey)))',
  naturalhistory: '(subject:("Botanical illustration" OR "Natural history -- Pictorial works" OR ornithology OR "Color plates") OR creator:(haeckel OR audubon OR redoute OR gould))',
  architecture: '(subject:("Architecture -- Designs and plans" OR "Decoration and ornament" OR "Pattern books" OR "Interior decoration"))',
  posters: '(subject:(posters OR playbills OR "Art nouveau" OR lithographs OR chromolithographs) OR creator:(mucha OR toulouse-lautrec OR cheret OR beall))',
  fashion: '(subject:("Costume -- History" OR "Fashion -- Pictorial works" OR "Dressmaking" OR "Godey\'s lady\'s book"))',
  astronomy: '(subject:("Stars -- Atlases" OR "Astronomical charts" OR "Cosmology" OR "Celestial sphere") OR title:("uranometria" OR "harmonia macrocosmica" OR "star atlas"))',
  woodblock: '(subject:("Color prints" OR "Wood-engraving" OR "Woodcuts, Japanese" OR "Nishiki-e" OR "Surimono" OR "Ehon"))',
  comicstrips_eu: '(title:(simplicissimus OR "fliegende blatter" OR "le rire" OR "l\'assiette au beurre" OR "punch" OR "judend") OR subject:("Caricatures and cartoons -- Europe"))',
  manga_modern_pd: '(language:(jpn OR Japanese) AND (title:(manga OR ponchi OR shonen OR shojo OR ehon OR comic OR warai) OR subject:(caricatures OR humor OR "Picture books")))',
  folklore_jp: '(title:("Japanese fairy" OR "Hearn" OR "Lafcadio" OR "Kwaidan" OR "Momotaro" OR "Urashima" OR "Kaguya" OR "Tales of old Japan") OR subject:("Tales -- Japan" OR "Folklore -- Japan"))',
  mythology_world: '(subject:("Mythology, Norse" OR "Mythology, Greek" OR "Mythology, Egyptian" OR "Mythology, Celtic" OR "Legends -- China" OR "Arabian nights") AND subject:illustrations)',
  emblems: '(subject:("Emblem books" OR heraldry OR "Devices (Heraldry)" OR "Alchemical" OR tarot))',
  caricature_fr: '(creator:(daumier OR gavarni OR cham OR grandville OR robida) OR subject:("French wit and humor, Pictorial"))',
  theater_jp: '(title:(kabuki OR noh OR bunraku OR yakusha OR "actor prints") OR subject:("Kabuki" OR "Actors -- Japan"))',
  maps_jp: '(language:(jpn OR Japanese) AND subject:(maps OR "Cities and towns -- Japan" OR Edo OR Kyoto))',
  miniatures: '(subject:("Illumination of books and manuscripts" OR "Persian miniatures" OR "Mughal" OR "Medieval art"))',
  broadsides: '(subject:(broadsides OR chapbooks OR "Penny dreadfuls" OR "Dime novels") AND imagecount:[4 TO 600])',
  travel_jp: '(title:(Tokaido OR "Japan -- Description" OR "Kiso" OR "Fuji" OR "Kyoto") AND subject:(Japan OR illustrations OR "Woodblock"))',
  fairy_uk: '(creator:(rackham OR dulac OR "walter crane" OR greenaway OR "kay nielsen" OR "beatrix potter") AND subject:illustrations)',
  botany_jp: '(title:(kacho OR "Japanese flower" OR "flora japonica" OR "birds and flowers") OR subject:("Flowers in art" AND Japan))',
  costume_jp: '(title:(kimono OR hinagata OR "Japanese design" OR textile OR stencil) OR subject:("Textile design -- Japan" OR "Kimonos"))',
  monochrome_woodcut: '(creator:(durer OR holbein OR blake OR piranesi OR "gustave dore") AND subject:("Engraving" OR "Woodcuts" OR illustrations))',
  almanacs: '(subject:(almanacs OR astrology OR zodiac OR calendars) AND subject:illustrations)',
  satire_uk: '(creator:(hogarth OR gillray OR rowlandson OR cruikshank OR tenniel) AND subject:(caricatures OR satire OR illustrations))',
  sci_fi_pulps_early: '(collection:pulpmagazinearchive AND title:("Amazing Stories" OR "Wonder Stories" OR "Weird Tales" OR "Astounding" OR "Argosy"))',
  ukiyoe_landscape: '(title:("Thirty-six views" OR "Fifty-three stations" OR "Mount Fuji" OR "Tokaido" OR hiroshige OR hokusai) AND subject:(prints OR ukiyo-e OR Japan))',
  surimono: '(title:(surimono OR egoyomi) OR subject:(surimono OR "Woodblock prints, Japanese"))',
  pulp_mystery: '(collection:pulpmagazinearchive AND title:("Black Mask" OR "Detective Story" OR "Shadow" OR "Clues" OR "Dime Detective"))',
  pulp_horror: '(collection:pulpmagazinearchive AND title:("Ghost Stories" OR "Strange Tales" OR "Horror Stories" OR "Terror Tales" OR "Thrilling Mystery"))',
  comics_silver_pd: '(collection:comics AND date:[1950-01-01 TO 1965-12-31])',
  childrens_jp: '(language:(jpn OR Japanese) AND (title:(kodomo OR akaitori OR otogi OR "picture book") OR subject:("Children\'s stories")))',
  calligraphy_art: '(subject:(calligraphy OR "Ink painting" OR "Sumi-e" OR "Brush drawing") OR title:(sumi-e OR "brushwork"))',
  architecture_jp: '(subject:("Architecture -- Japan" OR "Gardens, Japanese" OR "Tea houses" OR "Shrines -- Japan"))',
  yokai_art: '(title:(yokai OR obake OR "hyakki yagyo" OR ghost OR demon OR "Japanese ghost") OR subject:(ghosts AND Japan))',
  samurai_prints: '(title:(musha-e OR samurai OR chushingura OR kuniyoshi OR "warrior prints") OR subject:(samurai AND illustrations))',
  kabuki_playbooks: '(title:(joruri OR yakusha-e OR kabuki OR shibai) OR subject:("Kabuki" AND illustrations))',
  botanical_eu: '(creator:(redoute OR curtis OR besler OR sowerby) AND subject:("Botanical illustration" OR botany))',
  entomology: '(creator:(merian OR fabre OR westwood) OR subject:(butterflies AND "Pictorial works"))',
  aviation_pulps: '(collection:pulpmagazinearchive AND title:(air OR flying OR wings OR aviation OR aces OR sky))',
  romance_pulps: '(collection:pulpmagazinearchive AND title:(love OR romance OR heart OR sweet OR bride OR passion))',
  bestiaries: '(subject:(bestiaries OR "Animals, Mythical" OR "Natural history -- Pre-Linnean"))',
  western_pulps: '(collection:pulpmagazinearchive AND title:(western OR ranch OR cowboy OR frontier OR texas OR range))',
  sports_pulps: '(collection:pulpmagazinearchive AND title:(sport OR fight OR baseball OR boxing OR racing OR arena))',
  heraldry_books: '(subject:(heraldry OR "Coats of arms" OR seals OR mon OR crests))',
  origami_crafts: '(title:(origami OR "paper folding" OR kirigami OR silhouette) OR subject:("Paper work"))',
  ceramic_arts: '(subject:("Pottery, Japanese" OR ceramics OR porcelain) AND subject:illustrations)',
  lacquerware: '(subject:(lacquer OR netsuke OR tsuba OR "Sword guards" OR "Metal-work -- Japan"))',
  shadow_theater: '(subject:(silhouettes OR "Shadow pantomimes" OR "Magic lantern" OR puppets))',
  travel_posters: '(subject:("Travel posters" OR "Railroads -- Posters" OR tourism) AND subject:illustrations)',
  tea_ceremony: '(title:(chanoyu OR "tea ceremony" OR chawan OR "book of tea") OR subject:("Japanese tea ceremony"))',
  ikebana_art: '(title:(ikebana OR "flower arrangement" OR moribana) OR subject:("Flower arrangement, Japanese"))',
  masks_theater: '(subject:(masks OR "Noh masks" OR "Masks -- Japan") AND subject:illustrations)',
  scrolls_emaki: '(title:(emaki OR emakimono OR "choju-giga" OR scroll OR handscroll) OR subject:("Scrolls, Japanese"))',
  woodcut_german: '(creator:(cranach OR durer OR busch OR klinger OR holbein) AND subject:(woodcuts OR illustrations))',
  fairy_nordic: '(creator:(kittelsen OR "john bauer" OR "kay nielsen" OR asbjornsen) OR subject:("Fairy tales -- Norway" OR "Fairy tales -- Sweden"))',
  japanese_poetry: '(title:("hyakunin isshu" OR haiku OR waka OR senryu OR "one hundred poets") AND subject:Japan)',
  steampunk_proto: '(creator:(robida OR verne OR grandville OR "albert robida") AND subject:illustrations)',
  ukiyoe_bijin: '(title:(bijin-ga OR utamaro OR harunobu OR kiyonaga) OR subject:("Bijin" OR "Women in art -- Japan"))',
  sumo_prints: '(title:(sumo OR "sumo-e" OR wrestler) AND subject:(Japan OR prints OR illustrations))',
  maps_celestial: '(subject:("Early maps" OR "Nautical charts" OR "Globes" OR "Celestial maps") AND subject:illustrations)',
  book_plates: '(subject:("Bookplates" OR "Printers\' marks" OR "Book ornamentation" OR ex-libris))',
  alchemy_books: '(subject:(alchemy OR "Emblem books" OR hermeticism) AND subject:illustrations)',
  fables_la_fontaine: '(creator:("la fontaine" OR grimm OR andersen OR perrault) AND subject:illustrations)',
  comic_almanacs: '(title:("comic almanack" OR "comic almanac" OR "punch\'s almanack") OR subject:("Almanacs, English" AND humor))',
  vintage_recipes: '(subject:(cookery OR confectionery OR baking) AND subject:illustrations)',
};

async function scansSearch(q) {
  const kind = SCAN_KINDS[q.kind] !== undefined ? q.kind : "books";
  const parts = [];
  if (q.q) parts.push(`(${String(q.q).replace(/[()"]/g, " ").trim()})`);
  // "många" (Swedish for "many") folds to "manga" in the search index, so leave Swedish out of manga results.
  if (SCAN_KINDS[kind]) parts.push(SCAN_KINDS[kind], ...(kind === "manga" ? ["-language:(swe OR Swedish OR sv)"] : []));
  if (!parts.length) parts.push("collection:(americana OR library_of_congress OR smithsonian OR wellcomelibrary)");
  parts.push("mediatype:texts", `date:[1000-01-01 TO ${PD_CUTOFF_YEAR - 1}-12-31]`, "imagecount:[4 TO 2000]",
    "-collection:(inlibrary OR printdisabled OR lendinglibrary OR internetarchivebooks)");
  const p = new URLSearchParams({ q: parts.join(" AND "), rows: "24", page: String(Number(q.page) || 1), output: "json" });
  for (const f of ["identifier", "title", "creator", "date", "imagecount", "subject", "language", "collection"]) p.append("fl[]", f);
  p.append("sort[]", q.sort === "date" ? "date asc" : "downloads desc");
  const raw = await cachedFetch(`https://archive.org/advancedsearch.php?${p}`, { ttl: 6 * 3600_000 });
  const docs = (raw.response?.docs || []).filter((d) => !isLending(d.collection));
  return {
    count: raw.response?.numFound || 0,
    hasNext: (Number(q.page) || 1) * 24 < (raw.response?.numFound || 0),
    results: docs.map((d) => ({
      id: d.identifier, title: decodeEntities(first(d.title) || d.identifier), creator: first(d.creator) || "",
      year: yearOf(d.date), pages: Number(d.imagecount) || 0, language: first(d.language) || "",
      subjects: (Array.isArray(d.subject) ? d.subject : [d.subject]).filter(Boolean).slice(0, 5),
      cover: `https://archive.org/services/img/${encodeURIComponent(d.identifier)}`,
      source: `https://archive.org/details/${encodeURIComponent(d.identifier)}`,
    })),
  };
}

// ---------- Museum open-access books and prints (The Met, Cleveland Museum of Art) ----------
// Only public-domain / CC0 objects. Each result carries its page images, ready to read as a volume.
async function museumSearch(q) {
  const src = q.src === "cma" ? "cma" : "met";
  const text = String(q.q || "illustrated book").slice(0, 120);
  const page = Math.max(1, Number(q.page) || 1), per = 18;
  if (src === "cma") {
    const p = new URLSearchParams({ q: text, has_image: "1", cc0: "1", limit: String(per), skip: String((page - 1) * per), fields: "id,title,creation_date,creators,images,alternate_images,share_license_status,url,type,culture" });
    const raw = await cachedFetch(`https://openaccess-api.clevelandart.org/api/artworks/?${p}`, { ttl: 12 * 3600_000 });
    const total = raw.info?.total || 0;
    return { count: total, hasNext: page * per < total, results: (raw.data || []).filter((d) => d.images?.web?.url).map((d) => ({
      id: "cma-" + d.id, title: d.title || "Untitled", creator: (d.creators?.[0]?.description || "").replace(/\s*\(.*$/, ""), year: d.creation_date || "",
      kind: d.type || "", culture: (d.culture || [])[0] || "", license: "CC0 (public domain)", source: d.url,
      cover: d.images.web.url, pages: [d.images.web.url, ...(d.alternate_images || []).map((a) => a.web?.url).filter(Boolean)].slice(0, 300),
    })) };
  }
  const ids = (await cachedFetch(`https://collectionapi.metmuseum.org/public/collection/v1.1/search?${new URLSearchParams({ q: text, hasImages: "true", isPublicDomain: "true" })}`, { ttl: 12 * 3600_000 })).objectIDs || [];
  const slice = ids.slice((page - 1) * per, page * per);
  const objs = await Promise.all(slice.map((id) => cachedFetch(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`, { ttl: 24 * 3600_000, timeout: 12_000 }).catch(() => null)));
  return { count: ids.length, hasNext: page * per < ids.length, results: objs.filter((o) => o?.isPublicDomain && o.primaryImage).map((o) => ({
    id: "met-" + o.objectID, title: o.title || "Untitled", creator: o.artistDisplayName || "", year: o.objectDate || "", kind: o.objectName || o.classification || "",
    culture: o.culture || "", license: "Public domain (Open Access)", source: o.objectURL,
    // "web-large" copies are about 1/25 the size of the originals and plenty for reading.
    cover: o.primaryImageSmall || o.primaryImage, pages: [o.primaryImage, ...(o.additionalImages || [])].filter(Boolean).slice(0, 300).map((u) => u.replace("/original/", "/web-large/")),
  })) };
}

// ---------- National Diet Library (Japan): digitized books via NDL Next ----------
// Keeps classical books and anything published before the public-domain year; opens through IIIF.
async function ndlSearch(q) {
  const text = String(q.q || "絵本").slice(0, 120);
  const page = Math.max(1, Number(q.page) || 1), per = 60;
  const raw = await cachedFetch(`https://lab.ndl.go.jp/dl/api/book/search?${new URLSearchParams({ keyword: text, size: String(per), from: String((page - 1) * per) })}`, { ttl: 12 * 3600_000, timeout: 20_000 });
  const results = (raw.list || []).filter((b) => b.isClassic || (b.publishyear && b.publishyear < PD_CUTOFF_YEAR)).map((b) => ({
    id: String(b.id), title: b.title + (b.volume ? " " + b.volume : ""), creator: String(b.responsibility || "").split("||")[0], year: b.publishyear || "",
    pages: b.page || 0, classic: !!b.isClassic,
    cover: `https://dl.ndl.go.jp/api/iiif/${b.id}/R0000001/full/300,/0/default.jpg`,
    manifest: `https://dl.ndl.go.jp/api/iiif/${b.id}/manifest.json`, source: `https://dl.ndl.go.jp/pid/${b.id}`,
  }));
  return { count: raw.hit || 0, hasNext: page * per < (raw.hit || 0), results };
}

// ---------- Wikimedia Commons: public-domain ukiyo-e, Hokusai Manga & ehon ----------
async function commonsSearch(q) {
  const term = String(q.q || "Hokusai Manga").slice(0, 120);
  const p = new URLSearchParams({
    action: "query", format: "json", generator: "search", gsrnamespace: "6",
    gsrsearch: `${term} filetype:bitmap`, gsrlimit: "24",
    prop: "imageinfo", iiprop: "url|mime|extmetadata", iiurlwidth: "1200",
  });
  const raw = await cachedFetch(`https://commons.wikimedia.org/w/api.php?${p}`, { ttl: 12 * 3600_000, timeout: 15_000 });
  const pages = Object.values(raw.query?.pages || {});
  const results = pages.map((pg) => {
    const ii = pg.imageinfo?.[0];
    if (!ii || !/^image\/(jpeg|png|webp|gif)/.test(ii.mime || "")) return null;
    const meta = ii.extmetadata || {};
    return {
      id: pg.pageid,
      title: pg.title.replace(/^File:/, "").replace(/\.[^.]+$/, "").replace(/_/g, " "),
      image: ii.thumburl || ii.url,
      full: ii.url,
      creator: stripHtml(meta.Artist?.value || "").slice(0, 80),
      license: stripHtml(meta.LicenseShortName?.value || "Public domain"),
      source: ii.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(pg.title)}`,
    };
  }).filter(Boolean);
  return { query: term, results };
}

// ---------- Open Library public-domain scans ----------
async function olPublicSearch(q) {
  const term = String(q.q || "hokusai").slice(0, 120);
  const p = new URLSearchParams({ q: term, has_fulltext: "true", limit: "24" });
  const raw = await cachedFetch(`https://openlibrary.org/search.json?${p}`, { ttl: 12 * 3600_000, timeout: 15_000 });
  const results = (raw.docs || []).filter((d) => d.ebook_access === "public" && d.ia?.length).map((d) => ({
    id: d.ia[0],
    title: d.title || "Untitled",
    creator: (d.author_name || []).slice(0, 2).join(", "),
    year: d.first_publish_year || "",
    cover: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : `https://archive.org/services/img/${d.ia[0]}`,
  }));
  return { query: term, results };
}

// ---------- Cleveland Museum of Art Open Access (CC0 ukiyo-e & Japanese prints) ----------
async function clevelandSearch(q) {
  const term = String(q.q || "ukiyo-e").slice(0, 120);
  const p = new URLSearchParams({ q: term, cc0: "1", has_image: "1", limit: "24" });
  const raw = await cachedFetch(`https://openaccess-api.clevelandart.org/api/artworks/?${p}`, { ttl: 12 * 3600_000, timeout: 15_000 });
  const results = (raw.data || []).map((a) => ({
    id: a.id,
    title: a.title || "Untitled",
    image: a.images?.web?.url || a.images?.print?.url,
    creator: (a.creators || []).map((c) => c.description).filter(Boolean).join(", "),
    year: a.creation_date || "",
    source: a.url || `https://www.clevelandart.org/art/${a.accession_number || a.id}`,
  })).filter((x) => x.image);
  return { query: term, results };
}

// ---------- MangaDex Public API (metadata, chapters & MangaDex@Home pages) ----------
const mdPickTitle = (t = {}) => t.en || t["ja-ro"] || t.ja || Object.values(t)[0] || "Untitled";
async function mangadexSearch(q) {
  const page = Math.max(1, Number(q.page) || 1), limit = 24, offset = (page - 1) * limit;
  const p = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  p.append("includes[]", "cover_art");
  p.append("includes[]", "author");
  p.append("contentRating[]", "safe");
  p.append("contentRating[]", "suggestive");
  if (q.q) { p.set("title", String(q.q).slice(0, 120)); p.set("order[relevance]", "desc"); }
  else if (q.sort === "latest") p.set("order[latestUploadedChapter]", "desc");
  else if (q.sort === "rating") p.set("order[rating]", "desc");
  else if (q.sort === "newest") p.set("order[year]", "desc");
  else p.set("order[followedCount]", "desc");
  if (q.lang) p.append("originalLanguage[]", String(q.lang).slice(0, 5));
  if (q.status) p.append("status[]", String(q.status));
  if (q.demographic) p.append("publicationDemographic[]", String(q.demographic));
  if (q.tag && /^[\w-]+$/.test(String(q.tag))) p.append("includedTags[]", String(q.tag));
  const raw = await cachedFetch(`https://api.mangadex.org/manga?${p}`, { ttl: 600_000, timeout: 15_000 });
  const results = (raw.data || []).map((m) => {
    const a = m.attributes || {};
    const cov = (m.relationships || []).find((r) => r.type === "cover_art")?.attributes?.fileName;
    const author = (m.relationships || []).find((r) => r.type === "author")?.attributes?.name || "";
    return {
      id: m.id,
      title: mdPickTitle(a.title),
      description: stripHtml(a.description?.en || Object.values(a.description || {})[0] || ""),
      status: a.status,
      year: a.year,
      lang: a.originalLanguage,
      author,
      tags: (a.tags || []).slice(0, 6).map((t) => t.attributes?.name?.en).filter(Boolean),
      cover: cov ? `https://uploads.mangadex.org/covers/${m.id}/${cov}.256.jpg` : null,
      source: `https://mangadex.org/title/${m.id}`,
    };
  });
  return { total: raw.total || 0, hasNext: offset + results.length < (raw.total || 0), results };
}
async function mangadexDetail(id, lang = "en") {
  if (!/^[\w-]+$/.test(id)) throw new HttpError(400, "Invalid MangaDex ID.");
  const lg = String(lang || "en").slice(0, 8);
  const langParam = lg === "all" ? "" : `translatedLanguage[]=${encodeURIComponent(lg)}&`;
  const [mRaw, fRaw] = await Promise.all([
    cachedFetch(`https://api.mangadex.org/manga/${id}?includes[]=cover_art&includes[]=author&includes[]=artist`, { ttl: 1800_000, timeout: 15_000 }),
    cachedFetch(`https://api.mangadex.org/manga/${id}/feed?${langParam}contentRating[]=safe&contentRating[]=suggestive&order[volume]=asc&order[chapter]=asc&limit=100&includes[]=scanlation_group`, { ttl: 600_000, timeout: 15_000 }),
  ]);
  const m = mRaw.data, a = m?.attributes || {};
  if (!m) throw new HttpError(404, "MangaDex series not found.");
  const cov = (m.relationships || []).find((r) => r.type === "cover_art")?.attributes?.fileName;
  const staff = (m.relationships || []).filter((r) => r.type === "author" || r.type === "artist").map((r) => ({ name: r.attributes?.name, role: r.type })).filter((x) => x.name);
  const chapters = (fRaw.data || []).map((c) => {
    const ca = c.attributes || {};
    const group = (c.relationships || []).find((r) => r.type === "scanlation_group")?.attributes?.name || "";
    return {
      id: c.id,
      volume: ca.volume || "",
      chapter: ca.chapter || "",
      title: ca.title || "",
      lang: ca.translatedLanguage || "",
      pages: ca.pages || 0,
      externalUrl: ca.externalUrl || null,
      group,
      published: ca.publishAt,
    };
  });
  const rawLinks = a.links || {};
  const officialLinks = [
    rawLinks.engtl && { site: "Official English", url: rawLinks.engtl },
    rawLinks.raw && { site: "Official Publisher (Raw)", url: rawLinks.raw },
    rawLinks.bw && { site: "BOOK☆WALKER", url: /^https?:/.test(rawLinks.bw) ? rawLinks.bw : `https://bookwalker.jp/${rawLinks.bw}` },
    rawLinks.amz && { site: "Amazon", url: rawLinks.amz },
    rawLinks.ebj && { site: "eBookJapan", url: rawLinks.ebj },
    rawLinks.cdj && { site: "CDJapan", url: rawLinks.cdj },
    rawLinks.mal && { site: "MyAnimeList", url: `https://myanimelist.net/manga/${rawLinks.mal}` },
  ].filter(Boolean);
  return {
    id: m.id,
    title: mdPickTitle(a.title),
    description: stripHtml(a.description?.en || Object.values(a.description || {})[0] || ""),
    status: a.status,
    year: a.year,
    lang: a.originalLanguage,
    anilistId: rawLinks.al ? Number(rawLinks.al) : null,
    officialLinks,
    staff,
    tags: (a.tags || []).map((t) => t.attributes?.name?.en).filter(Boolean),
    cover: cov ? `https://uploads.mangadex.org/covers/${m.id}/${cov}.512.jpg` : null,
    source: `https://mangadex.org/title/${m.id}`,
    chapters,
  };
}
async function mangadexPages(chapterId) {
  if (!/^[\w-]+$/.test(chapterId)) throw new HttpError(400, "Invalid MangaDex chapter ID.");
  const raw = await cachedFetch(`https://api.mangadex.org/at-home/server/${chapterId}`, { ttl: 300_000, timeout: 15_000 });
  const base = raw.baseUrl, hash = raw.chapter?.hash, files = raw.chapter?.dataSaver?.length ? raw.chapter.data : raw.chapter?.data;
  const list = raw.chapter?.data || [];
  if (!base || !hash || !list.length) throw new HttpError(404, "No readable pages found for this chapter (it may be external).");
  return { pages: list.map((f) => `${base}/data/${hash}/${f}`) };
}

// ---------- Jikan / MyAnimeList manga, manhwa, manhua & light novels (free, no key) ----------
async function jikanSearch(q) {
  const page = Math.max(1, Number(q.page) || 1);
  const p = new URLSearchParams({ page: String(page), limit: "24", sfw: "true" });
  if (q.q) p.set("q", String(q.q).slice(0, 120));
  if (q.type && ["manga", "novel", "lightnovel", "oneshot", "doujin", "manhwa", "manhua"].includes(q.type)) p.set("type", q.type);
  if (q.status && ["publishing", "complete", "hiatus", "discontinued", "upcoming"].includes(q.status)) p.set("status", q.status);
  if (q.sort === "score") { p.set("order_by", "score"); p.set("sort", "desc"); }
  else if (q.sort === "newest") { p.set("order_by", "start_date"); p.set("sort", "desc"); }
  else if (q.sort === "rank") { p.set("order_by", "rank"); p.set("sort", "asc"); }
  else if (!q.q) { p.set("order_by", "popularity"); p.set("sort", "asc"); }
  const raw = await cachedFetch(`https://api.jikan.moe/v4/manga?${p}`, { ttl: 600_000, timeout: 15_000 });
  const results = (raw.data || []).map((m) => ({
    id: m.mal_id,
    title: m.title_english || m.title || "Untitled",
    native: m.title_japanese || "",
    type: m.type || "Manga",
    status: m.status || "",
    year: m.published?.prop?.from?.year || null,
    chapters: m.chapters || null,
    volumes: m.volumes || null,
    score: m.score ? Math.round(m.score * 10) : null,
    members: m.members || 0,
    authors: (m.authors || []).map((a) => a.name).filter(Boolean).slice(0, 3),
    genres: (m.genres || []).map((g) => g.name).filter(Boolean).slice(0, 4),
    synopsis: stripHtml(m.synopsis || "").slice(0, 320),
    cover: m.images?.jpg?.large_image_url || m.images?.jpg?.image_url || null,
    source: m.url || `https://myanimelist.net/manga/${m.mal_id}`,
  }));
  return {
    total: raw.pagination?.items?.total || results.length,
    hasNext: !!raw.pagination?.has_next_page,
    results,
  };
}

// ---------- Kitsu manga catalog (free, no key) ----------
async function kitsuSearch(q) {
  const page = Math.max(1, Number(q.page) || 1), limit = 20, offset = (page - 1) * limit;
  const p = new URLSearchParams({ "page[limit]": String(limit), "page[offset]": String(offset) });
  if (q.q) p.set("filter[text]", String(q.q).slice(0, 120));
  else if (q.sort === "rating") p.set("sort", "-averageRating");
  else if (q.sort === "newest") p.set("sort", "-startDate");
  else p.set("sort", "popularityRank");
  if (q.subtype && ["manga", "novel", "manhua", "oneshot", "doujin", "manhwa", "oel"].includes(q.subtype)) p.set("filter[subtype]", q.subtype);
  if (q.status && ["current", "finished", "tba", "unreleased", "upcoming"].includes(q.status)) p.set("filter[status]", q.status);
  const raw = await cachedFetch(`https://kitsu.io/api/edge/manga?${p}`, { ttl: 600_000, timeout: 15_000, headers: { Accept: "application/vnd.api+json" } });
  const results = (raw.data || []).map((m) => {
    const a = m.attributes || {};
    return {
      id: m.id,
      slug: a.slug || m.id,
      title: a.titles?.en || a.titles?.en_jp || a.canonicalTitle || "Untitled",
      type: (a.subtype || a.mangaType || "manga").toUpperCase(),
      status: a.status || "",
      year: (a.startDate || "").slice(0, 4) || null,
      chapters: a.chapterCount || null,
      volumes: a.volumeCount || null,
      score: a.averageRating ? Math.round(Number(a.averageRating)) : null,
      synopsis: stripHtml(a.synopsis || "").slice(0, 320),
      cover: a.posterImage?.medium || a.posterImage?.small || a.posterImage?.large || null,
      source: `https://kitsu.io/manga/${a.slug || m.id}`,
    };
  });
  return {
    total: raw.meta?.count || results.length,
    hasNext: !!raw.links?.next,
    results,
  };
}

// ---------- MangaUpdates (Baka-Updates) live series catalog (free, no key) ----------
async function mangaupdatesSearch(q) {
  const page = Math.max(1, Number(q.page) || 1), perpage = 24;
  const body = { page, perpage };
  if (q.q) body.search = String(q.q).slice(0, 120);
  if (q.type && ["Manga", "Manhwa", "Manhua", "Novel", "Doujinshi", "OEL", "Webtoon"].includes(q.type)) body.type = [q.type];
  if (q.sort === "rating") { body.orderby = "rating"; }
  else if (q.sort === "year") { body.orderby = "year"; }
  else if (!q.q) { body.orderby = "rating"; }
  const raw = await cachedFetch("https://api.mangaupdates.com/v1/series/search", {
    ttl: 600_000, timeout: 15_000,
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });
  const total = Number(raw.total_hits || 0);
  const results = (raw.results || []).map(({ record: m }) => ({
    id: m.series_id,
    title: decodeEntities(m.title || "Untitled"),
    type: m.type || "Manga",
    year: m.year || null,
    score: m.bayesian_rating ? Math.round(Number(m.bayesian_rating) * 10) : null,
    genres: (m.genres || []).map((g) => g.genre).filter(Boolean).slice(0, 4),
    synopsis: stripHtml(m.description || "").slice(0, 320),
    cover: m.image?.url?.original || m.image?.url?.thumb || null,
    source: m.url || `https://www.mangaupdates.com/series.html?id=${m.series_id}`,
  }));
  return { total, hasNext: page * perpage < total, results };
}

// ---------- MangaDex tag directory (for direct genre/theme filtering) ----------
async function mangadexTags() {
  const raw = await cachedFetch("https://api.mangadex.org/manga/tag", { ttl: 24 * 3600_000, timeout: 15_000 });
  const results = (raw.data || []).map((t) => ({
    id: t.id,
    name: t.attributes?.name?.en || "",
    group: t.attributes?.group || "theme",
  })).filter((t) => t.name).sort((a, b) => a.name.localeCompare(b.name));
  return { results };
}

// ---------- MangaDex latest uploaded chapters (stream directly in Kitsune) ----------
async function mangadexLatest(q) {
  const lang = String(q.lang || "en").slice(0, 8);
  const p = new URLSearchParams({
    limit: "24",
    "order[publishAt]": "desc",
    "contentRating[]": "safe",
    "includes[]": "manga",
  });
  if (lang !== "all") p.append("translatedLanguage[]", lang);
  const raw = await cachedFetch(`https://api.mangadex.org/chapter?${p}`, { ttl: 300_000, timeout: 15_000 });
  const results = (raw.data || []).map((c) => {
    const ca = c.attributes || {};
    const m = (c.relationships || []).find((r) => r.type === "manga");
    const mTitle = mdPickTitle(m?.attributes?.title || {});
    return {
      id: c.id,
      mangaId: m?.id || "",
      mangaTitle: mTitle,
      chapter: ca.chapter || "",
      volume: ca.volume || "",
      title: ca.title || "",
      pages: ca.pages || 0,
      lang: ca.translatedLanguage || lang,
      externalUrl: ca.externalUrl || null,
      published: ca.publishAt,
    };
  }).filter((x) => x.mangaId && !x.externalUrl && x.pages > 0);
  return { results };
}

// ---------- AniList live manga catalog proxy (free, no key) ----------
async function anilistMangaCatalog(q) {
  const page = Math.max(1, Number(q.page) || 1);
  const sortMap = { popular: "POPULARITY_DESC", score: "SCORE_DESC", newest: "START_DATE_DESC", trending: "TRENDING_DESC" };
  const sort = sortMap[q.sort] || "POPULARITY_DESC";
  const formatMap = { manga: "MANGA", manhwa: "MANGA", manhua: "MANGA", lightnovel: "NOVEL", oneshot: "ONE_SHOT" };
  const countryMap = { manhwa: "KR", manhua: "CN" };
  const vars = { page, perPage: 24, sort: [sort] };
  if (q.q) vars.search = String(q.q).slice(0, 120);
  if (q.type && formatMap[q.type]) vars.format = formatMap[q.type];
  if (q.type && countryMap[q.type]) vars.countryOfOrigin = countryMap[q.type];
  const gql = `query($page:Int,$perPage:Int,$search:String,$format:MediaFormat,$countryOfOrigin:CountryCode,$sort:[MediaSort]){
    Page(page:$page,perPage:$perPage){
      pageInfo{total hasNextPage}
      media(type:MANGA,search:$search,format:$format,countryOfOrigin:$countryOfOrigin,sort:$sort,isAdult:false){
        id title{english romaji native} format status startDate{year} chapters volumes averageScore
        coverImage{large medium} description(asHtml:false) siteUrl countryOfOrigin
      }
    }
  }`;
  const d = await anilist(gql, vars, 600_000);
  const list = d?.Page?.media || [];
  const results = list.map((m) => ({
    id: m.id,
    title: m.title?.english || m.title?.romaji || m.title?.native || "Untitled",
    type: m.countryOfOrigin === "KR" ? "MANHWA" : m.countryOfOrigin === "CN" ? "MANHUA" : (m.format || "MANGA"),
    status: m.status || "",
    year: m.startDate?.year || null,
    chapters: m.chapters || null,
    volumes: m.volumes || null,
    score: m.averageScore || null,
    synopsis: stripHtml(m.description || "").slice(0, 320),
    cover: m.coverImage?.large || m.coverImage?.medium || null,
    source: m.siteUrl || `https://anilist.co/manga/${m.id}`,
  }));
  return {
    total: d?.Page?.pageInfo?.total || results.length,
    hasNext: !!d?.Page?.pageInfo?.hasNextPage,
    results,
  };
}

// ---------- Art Institute of Chicago public-domain prints proxy ----------
async function articSearch(q) {
  const term = String(q.q || "ukiyo-e").slice(0, 120);
  const page = Math.max(1, Number(q.page) || 1);
  const p = new URLSearchParams({
    q: term,
    "query[term][is_public_domain]": "true",
    fields: "id,title,artist_display,image_id,date_display",
    limit: "24",
    page: String(page),
  });
  const raw = await cachedFetch(`https://api.artic.edu/api/v1/artworks/search?${p}`, { ttl: 6 * 3600_000, timeout: 15_000 });
  const results = (raw.data || []).filter((x) => x.image_id).map((x) => ({
    id: x.id,
    title: x.title || "Untitled",
    creator: (x.artist_display || "").split("\n")[0] || "Art Institute of Chicago",
    year: x.date_display || "CC0",
    cover: `https://www.artic.edu/iiif/2/${x.image_id}/full/400,/0/default.jpg`,
    image: `https://www.artic.edu/iiif/2/${x.image_id}/full/1686,/0/default.jpg`,
    license: "CC0 Public Domain",
    source: `https://www.artic.edu/artworks/${x.id}`,
  }));
  return { total: raw.pagination?.total || results.length, hasNext: page < (raw.pagination?.total_pages || 1), results };
}

// ---------- V&A Museum London prints & illustrations proxy ----------
async function vamSearch(q) {
  const term = String(q.q || "woodblock print").slice(0, 120);
  const page = Math.max(1, Number(q.page) || 1);
  const p = new URLSearchParams({ q: term, images_exist: "1", page_size: "24", page: String(page) });
  const raw = await cachedFetch(`https://api.vam.ac.uk/v2/objects/search?${p}`, { ttl: 6 * 3600_000, timeout: 15_000 });
  const results = (raw.records || []).filter((x) => x._primaryImageId).map((x) => ({
    id: x.systemNumber,
    title: x._primaryTitle || x.objectType || "Untitled",
    creator: x._primaryMaker?.name || "V&A Museum",
    year: x._primaryDate || "V&A",
    cover: `https://framemark.vam.ac.uk/collections/${x._primaryImageId}/full/!400,600/0/default.jpg`,
    image: `https://framemark.vam.ac.uk/collections/${x._primaryImageId}/full/!1600,1600/0/default.jpg`,
    license: "V&A Open Access",
    source: `https://collections.vam.ac.uk/item/${x.systemNumber}`,
  }));
  return { total: raw.info?.record_count || results.length, hasNext: page < (raw.info?.pages || 1), results };
}

// ---------- Wellcome Collection (IIIF illustrated books & prints, free, no key) ----------
async function wellcomeSearch(q) {
  const term = String(q.q || "japanese woodblock").slice(0, 120);
  const page = Math.max(1, Number(q.page) || 1);
  const p = new URLSearchParams({ query: term, availabilities: "online", include: "items", pageSize: "24", page: String(page) });
  const raw = await cachedFetch(`https://api.wellcomecollection.org/catalogue/v2/works?${p}`, { ttl: 6 * 3600_000, timeout: 15_000 });
  const results = (raw.results || []).map((w) => {
    const manifest = (w.items || []).flatMap((it) => it.locations || []).find((loc) => /iiif.*manifest/i.test(loc.url || "") || loc.locationType?.id === "iiif-presentation")?.url || "";
    return {
      id: w.id,
      title: w.title || "Untitled",
      creator: (w.contributors || []).map((c) => c.agent?.label).filter(Boolean).slice(0, 2).join(", "),
      year: w.production?.[0]?.dates?.[0]?.label || "",
      cover: w.thumbnail?.url || null,
      manifest,
      license: w.thumbnail?.license?.label || "Wellcome Open Access",
      source: `https://wellcomecollection.org/works/${w.id}`,
    };
  });
  return { total: raw.totalResults || results.length, hasNext: page < (raw.totalPages || 1), results };
}

// ---------- Japan Search (ehon, kibyoshi, ukiyo-e & manga heritage aggregator) ----------
async function jpSearch(q) {
  const term = String(q.q || "浮世絵").slice(0, 120);
  const from = Math.max(0, ((Math.max(1, Number(q.page) || 1)) - 1) * 24);
  const p = new URLSearchParams({ keyword: term, size: "24", from: String(from) });
  const raw = await cachedFetch(`https://jpsearch.go.jp/api/item/search/jps-cross?${p}`, { ttl: 6 * 3600_000, timeout: 15_000 });
  const list = raw.list || [];
  const results = list.map((x) => {
    const c = x.common || {};
    return {
      id: x.id,
      title: c.title || "Untitled",
      creator: (c.contributor || []).slice(0, 2).join(", "),
      year: c.temporal ? String(c.temporal) : "",
      cover: c.thumbnailUrl || null,
      source: c.linkUrl || `https://jpsearch.go.jp/item/${encodeURIComponent(x.id)}`,
      provider: c.provider || "Japan Search",
      license: c.rights || "Public / Institutional",
    };
  });
  return { total: raw.hit || results.length, hasNext: from + results.length < (raw.hit || 0), results };
}

// ---------- Openverse (CC0 / CC-BY artwork, comics & illustrations) ----------
async function openverseSearch(q) {
  const term = String(q.q || "japanese woodblock print").slice(0, 120);
  const page = Math.max(1, Number(q.page) || 1);
  const p = new URLSearchParams({ q: term, page: String(page), page_size: "24", mature: "false" });
  const raw = await cachedFetch(`https://api.openverse.org/v1/images/?${p}`, { ttl: 3600_000, timeout: 15_000 });
  const results = (raw.results || []).map((x) => ({
    id: x.id,
    title: x.title || "Untitled",
    creator: x.creator || "Openverse creator",
    year: "",
    cover: x.thumbnail || x.url || null,
    image: x.url || x.thumbnail || null,
    license: `${(x.license || "cc").toUpperCase()} ${x.license_version || ""}`.trim(),
    source: x.foreign_landing_url || x.url || "",
  }));
  return { total: raw.result_count || results.length, hasNext: page < (raw.page_count || 1), results };
}

// ---------- Gallica (BnF) SRU search (French public-domain BD & illustrated books via IIIF) ----------
async function gallicaSearch(q) {
  const term = String(q.q || "bande dessinee").replace(/["()]/g, " ").trim().slice(0, 100);
  const page = Math.max(1, Number(q.page) || 1), max = 24, start = (page - 1) * max + 1;
  const sruQuery = `(gallica all "${term}") and (dc.type all "image" or dc.type all "monographie")`;
  const url = `https://gallica.bnf.fr/SRU?operation=searchRetrieve&version=1.2&maximumRecords=${max}&startRecord=${start}&query=${encodeURIComponent(sruQuery)}`;
  const xml = await cachedFetch(url, { as: "text", ttl: 6 * 3600_000, timeout: 18_000 });
  const total = Number(xml.match(/<srw:numberOfRecords>(\d+)<\/srw:numberOfRecords>/)?.[1] || 0);
  const results = [];
  for (const rec of xml.split("<srw:record>").slice(1)) {
    const ark = rec.match(/gallica\.bnf\.fr\/ark:\/12148\/([\w]+)/)?.[1];
    if (!ark) continue;
    const title = decodeEntities(stripHtml(rec.match(/<dc:title>([\s\S]*?)<\/dc:title>/)?.[1] || "Untitled")).slice(0, 180);
    const creator = decodeEntities(stripHtml(rec.match(/<dc:creator>([\s\S]*?)<\/dc:creator>/)?.[1] || "")).slice(0, 100);
    const year = yearOf(rec.match(/<dc:date>([\s\S]*?)<\/dc:date>/)?.[1] || "") || "";
    results.push({
      id: ark,
      title,
      creator,
      year: year ? String(year) : "",
      cover: `https://gallica.bnf.fr/ark:/12148/${ark}.thumbnail`,
      manifest: `https://gallica.bnf.fr/iiif/ark:/12148/${ark}/manifest.json`,
      source: `https://gallica.bnf.fr/ark:/12148/${ark}`,
      license: "Public Domain (BnF Gallica)",
    });
  }
  return { total, hasNext: start + results.length <= total, results };
}

async function iaItem(id) {
  if (!/^[\w.\-]+$/.test(id)) throw new HttpError(400, "That doesn't look like an Internet Archive item id.");
  const raw = await cachedFetch(`https://archive.org/metadata/${id}`, { ttl: 24 * 3600_000 });
  const m = raw.metadata;
  if (!m) throw new HttpError(404, "No Internet Archive item with that id.");
  if (isLending(m.collection)) throw new HttpError(403, "That item is borrow-only on Internet Archive, so it can't be read here. Open it on archive.org instead.");
  const year = yearOf(m.date);
  const pages = Number(m.imagecount) || 0;
  if (!pages) throw new HttpError(422, "That item has no page images Kitsune can show (it may be audio, video or a single file).");
  return {
    id, title: decodeEntities(first(m.title) || id), creator: first(m.creator) || "", year,
    publicDomain: !!year && year < PD_CUTOFF_YEAR,
    pages, rtl: m["page-progression"] === "rl" || m.page_progression === "rl",
    description: stripHtml(first(m.description)).slice(0, 1200),
    language: first(m.language) || "",
    cover: `https://archive.org/services/img/${id}`,
    pageTemplate: `https://archive.org/download/${id}/page/n{n}_w1400.jpg`,
    source: `https://archive.org/details/${id}`,
  };
}

// Binary fetch without the shared cache (page images and EPUBs are too big to keep in memory).
async function fetchBinary(url, { timeout = 25_000, max = 4_400_000 } = {}) {
  let res;
  try { res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(timeout), redirect: "follow" }); }
  catch { throw new HttpError(502, `Couldn't reach ${new URL(url).hostname}.`); }
  if (!res.ok) throw new HttpError(res.status === 404 ? 404 : 502, `${new URL(url).hostname} answered ${res.status}.`);
  const len = Number(res.headers.get("content-length") || 0);
  if (len > max) throw new HttpError(413, "That file is too large to pass through Kitsune's server.");
  const body = Buffer.from(await res.arrayBuffer());
  if (body.length > max) throw new HttpError(413, "That file is too large to pass through Kitsune's server.");
  return { body, type: res.headers.get("content-type") || "application/octet-stream" };
}

// One page image of a freely readable Internet Archive item (used to save scans for offline reading).
async function iaPage(id, n, w) {
  const item = await iaItem(id); // validates the id and refuses borrow-only items
  n = Number(n);
  if (!Number.isInteger(n) || n < 0 || n >= item.pages) throw new HttpError(404, "No such page.");
  const width = [400, 800, 1200, 1400].includes(Number(w)) ? Number(w) : 1200;
  const { body } = await fetchBinary(`https://archive.org/download/${id}/page/n${n}_w${width}.jpg`, { timeout: 40_000 });
  return { status: 200, type: "image/jpeg", body, cache: "public, max-age=86400, s-maxage=2592000, immutable" };
}

// The recognized (OCR) text of a freely readable Internet Archive scan.
async function iaText(id) {
  await iaItem(id); // validates the id and refuses borrow-only items
  try {
    const { body } = await fetchBinary(`https://archive.org/download/${id}/${id}_djvu.txt`, { timeout: 40_000 });
    const text = body.toString("utf8").replace(/\r\n/g, "\n");
    if (text.replace(/\s/g, "").length < 200) throw new HttpError(404, "short");
    return { status: 200, type: "text/plain; charset=utf-8", body: text, cache: "public, max-age=86400, s-maxage=604800" };
  } catch (e) {
    if (e.status === 413) throw e;
    throw new HttpError(404, "This scan has no recognized text to read. Read the page images instead.");
  }
}

// Gutenberg's illustrated EPUB edition.
async function bookEpub(id) {
  id = Number(id);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, "Book id must be a number.");
  let last;
  for (const u of [`https://www.gutenberg.org/cache/epub/${id}/pg${id}-images-3.epub`, `https://www.gutenberg.org/ebooks/${id}.epub3.images`, `https://www.gutenberg.org/ebooks/${id}.epub.images`]) {
    try { const { body } = await fetchBinary(u, { timeout: 40_000 }); return { status: 200, type: "application/epub+zip", body, cache: "public, max-age=86400, s-maxage=604800" }; }
    catch (e) { last = e; if (e.status === 413) throw e; }
  }
  throw last;
}

// ---------- LibriVox audiobooks ----------

const FEATURED_AUDIO = ["Pride and Prejudice", "Alice's Adventures in Wonderland", "Frankenstein", "Dracula", "The Adventures of Sherlock Holmes",
  "Kwaidan", "The Time Machine", "Treasure Island", "The Art of War", "Little Women", "The Odyssey", "Japanese Fairy Tales"];

function audioNorm(b) {
  const ia = (b.url_iarchive || "").match(/details\/([^/?#]+)/)?.[1];
  return {
    id: Number(b.id), title: decodeEntities(b.title || "Untitled"),
    authors: (b.authors || []).map((a) => `${(a.first_name || "").trim()} ${(a.last_name || "").trim()}`.trim()).filter(Boolean),
    description: stripHtml(b.description).slice(0, 1500),
    language: b.language, totalTime: b.totaltime, totalSecs: Number(b.totaltimesecs) || 0,
    sections: Number(b.num_sections) || (b.sections || []).length,
    cover: ia ? `https://archive.org/services/img/${ia}` : null,
    genres: (b.genres || []).map((g) => g.name).slice(0, 4),
    source: b.url_librivox, textSource: b.url_text_source,
    chapters: (b.sections || []).map((s) => ({
      n: Number(s.section_number), title: decodeEntities(s.title || `Section ${s.section_number}`),
      url: (s.listen_url || "").replace(/^http:/, "https:").replace("//www.archive.org", "//archive.org"),
      secs: Number(s.playtime) || 0,
      readers: (s.readers || []).map((r) => r.display_name),
    })).filter((c) => c.url),
  };
}

async function librivox(params) {
  const p = new URLSearchParams({ format: "json", ...params });
  const raw = await cachedFetch(`https://librivox.org/api/feed/audiobooks?${p}`, { ttl: 24 * 3600_000 }).catch((e) => {
    if (e.status === 404) return { books: [] };
    throw e;
  });
  return Array.isArray(raw.books) ? raw.books : [];
}

async function audioSearch(q) {
  let books;
  if (!q.q) {
    const lists = await Promise.all(FEATURED_AUDIO.map((t) => librivox({ title: "^" + t, limit: "1" }).catch(() => [])));
    books = lists.flat();
  } else {
    const [byTitle, byAuthor] = await Promise.all([
      librivox({ title: "^" + q.q, limit: "24" }).catch(() => []),
      librivox({ author: q.q.split(/\s+/).pop(), limit: "24" }).catch(() => []),
    ]);
    const seen = new Set();
    books = [...byTitle, ...byAuthor].filter((b) => !seen.has(b.id) && seen.add(b.id));
  }
  return { results: books.map((b) => { const n = audioNorm(b); delete n.chapters; return n; }) };
}

async function audioDetail(id) {
  const [b] = await librivox({ id: String(Number(id)), extended: "1" });
  if (!b) throw new HttpError(404, "No LibriVox audiobook with that id.");
  return audioNorm(b);
}

// ---------- AniList ----------

const FIELDS = `
  id siteUrl format status chapters volumes averageScore popularity favourites isLicensed genres countryOfOrigin synonyms
  title { romaji english native }
  coverImage { large extraLarge color }
  bannerImage
  description(asHtml: false)
  startDate { year }
  endDate { year }
  staff(perPage: 6, sort: RELEVANCE) { edges { role node { id name { full } } } }
  externalLinks { site url type }`;

async function anilist(query, variables, ttl = 1800_000) {
  const raw = await cachedFetch("https://graphql.anilist.co", {
    body: JSON.stringify({ query, variables }),
    headers: { "Content-Type": "application/json", Accept: "application/json" }, ttl, jsonErrors: true,
  });
  if (raw.errors?.length) {
    const msg = raw.errors[0].message || "AniList error";
    throw new HttpError(/not found/i.test(msg) ? 404 : 502, /not found/i.test(msg) ? "AniList has no user or title by that name." : msg);
  }
  return raw.data;
}

function mangaNorm(m) {
  const t = m.title || {};
  return {
    id: m.id, title: t.english || t.romaji || t.native, altTitle: t.english ? t.romaji : t.native, native: t.native,
    synonyms: (m.synonyms || []).slice(0, 6),
    cover: m.coverImage?.extraLarge || m.coverImage?.large, color: m.coverImage?.color, banner: m.bannerImage,
    description: stripHtml(m.description), format: m.format, status: m.status, chapters: m.chapters, volumes: m.volumes,
    score: m.averageScore, popularity: m.popularity, favourites: m.favourites, licensed: m.isLicensed,
    genres: m.genres || [], year: m.startDate?.year, endYear: m.endDate?.year, country: m.countryOfOrigin,
    staff: (m.staff?.edges || []).map((e) => ({ id: e.node.id, name: e.node.name.full, role: e.role })),
    links: (m.externalLinks || []).filter((l) => l.url),
    source: m.siteUrl,
  };
}

const SORTS = { trending: "TRENDING_DESC", popular: "POPULARITY_DESC", score: "SCORE_DESC", favourites: "FAVOURITES_DESC", new: "START_DATE_DESC", match: "SEARCH_MATCH" };
async function mangaBrowse(q) {
  const perPage = Math.min(50, Math.max(1, Number(q.perPage) || 24));
  const vars = { p: Number(q.page) || 1, pp: perPage, sort: [SORTS[q.sort] || (q.q ? "SEARCH_MATCH" : "TRENDING_DESC")] };
  const args = ["type:MANGA", "isAdult:false", "page:$p", "sort:$sort"];
  const defs = ["$p:Int", "$pp:Int", "$sort:[MediaSort]"];
  if (q.q) { vars.q = q.q; defs.push("$q:String"); args.push("search:$q"); }
  if (q.genre) { vars.genre = q.genre; defs.push("$genre:String"); args.push("genre:$genre"); }
  if (q.tag) { vars.tag = q.tag; defs.push("$tag:String"); args.push("tag:$tag"); }
  if (q.country) { vars.country = q.country; defs.push("$country:CountryCode"); args.push("countryOfOrigin:$country"); }
  if (q.status) { vars.status = q.status; defs.push("$status:MediaStatus"); args.push("status:$status"); }
  if (q.format) { vars.format = q.format; defs.push("$format:MediaFormat"); args.push("format:$format"); }
  if (q.decade) {
    const dec = Number(q.decade);
    if (dec === 1970) { vars.sdLt = 19800000; defs.push("$sdLt:FuzzyDateInt"); args.push("startDate_lesser:$sdLt"); }
    else if (dec >= 1980 && dec <= 2020) {
      vars.sdGt = dec * 10000; vars.sdLt = (dec + 10) * 10000;
      defs.push("$sdGt:FuzzyDateInt", "$sdLt:FuzzyDateInt");
      args.push("startDate_greater:$sdGt", "startDate_lesser:$sdLt");
    }
  }
  const query = `query(${defs.join(",")}){Page(page:$p,perPage:$pp){pageInfo{hasNextPage}
    media(${args.filter((a) => a !== "page:$p").join(",")}){${FIELDS}}}}`;
  const d = await anilist(query, vars);
  return { hasNext: d.Page.pageInfo.hasNextPage, results: d.Page.media.map(mangaNorm) };
}
const mangaDetail = async (id) => {
  const d = await anilist(`query($id:Int){Media(id:$id,type:MANGA){${FIELDS}
    tags { name rank isMediaSpoiler }
    rankings { rank type context allTime year }
    characters(perPage:12,sort:[ROLE,FAVOURITES_DESC]){edges{role node{id name{full native} image{large medium}}}}
    relations{edges{relationType node{id type format status startDate{year} title{romaji english native} coverImage{large color}}}}
    recommendations(perPage:10,sort:RATING_DESC){nodes{mediaRecommendation{${FIELDS}}}}}}`, { id: Number(id) });
  const m = mangaNorm(d.Media);
  m.tags = (d.Media.tags || []).filter((t) => !t.isMediaSpoiler && t.rank >= 40).slice(0, 14).map((t) => ({ name: t.name, rank: t.rank }));
  m.rankings = (d.Media.rankings || []).filter((r) => r.rank <= 100).slice(0, 4).map((r) => ({ rank: r.rank, type: r.type, context: r.context, allTime: r.allTime, year: r.year }));
  m.characters = (d.Media.characters?.edges || []).map((e) => ({ id: e.node.id, name: e.node.name?.full, native: e.node.name?.native, role: e.role, image: e.node.image?.large || e.node.image?.medium }));
  m.relations = (d.Media.relations?.edges || []).map((e) => ({
    relation: e.relationType, id: e.node.id, type: e.node.type, format: e.node.format, status: e.node.status,
    year: e.node.startDate?.year, title: e.node.title?.english || e.node.title?.romaji || e.node.title?.native,
    cover: e.node.coverImage?.large, color: e.node.coverImage?.color,
  }));
  m.recommendations = (d.Media.recommendations?.nodes || []).map((n) => n.mediaRecommendation).filter(Boolean).map(mangaNorm);
  return m;
};
async function mangaSpotlight() {
  const q = `query{
    trending:Page(page:1,perPage:14){media(type:MANGA,isAdult:false,sort:[TRENDING_DESC]){${FIELDS}}}
    topRated:Page(page:1,perPage:14){media(type:MANGA,isAdult:false,sort:[SCORE_DESC]){${FIELDS}}}
    completed:Page(page:1,perPage:14){media(type:MANGA,isAdult:false,status:FINISHED,sort:[SCORE_DESC]){${FIELDS}}}
    hiddenGems:Page(page:1,perPage:14){media(type:MANGA,isAdult:false,averageScore_greater:77,popularity_lesser:25000,sort:[SCORE_DESC]){${FIELDS}}}
    oneshots:Page(page:1,perPage:14){media(type:MANGA,isAdult:false,format:ONE_SHOT,sort:[SCORE_DESC]){${FIELDS}}}
    manhwa:Page(page:1,perPage:14){media(type:MANGA,isAdult:false,countryOfOrigin:KR,sort:[TRENDING_DESC]){${FIELDS}}}
    manhua:Page(page:1,perPage:14){media(type:MANGA,isAdult:false,countryOfOrigin:CN,sort:[TRENDING_DESC]){${FIELDS}}}
  }`;
  const d = await anilist(q, {}, 3600_000);
  const out = {};
  for (const [k, v] of Object.entries(d)) out[k] = (v?.media || []).map(mangaNorm);
  return out;
}
async function mangaStaffSearch(q) {
  const vars = { p: Number(q.page) || 1 };
  const hasQ = !!q.q;
  const query = hasQ
    ? `query($p:Int,$q:String){Page(page:$p,perPage:24){pageInfo{hasNextPage}staff(search:$q,sort:[SEARCH_MATCH]){id name{full native} image{large medium} primaryOccupations yearsActive siteUrl}}}`
    : `query($p:Int){Page(page:$p,perPage:24){pageInfo{hasNextPage}staff(sort:[FAVOURITES_DESC]){id name{full native} image{large medium} primaryOccupations yearsActive siteUrl}}}`;
  if (hasQ) vars.q = q.q;
  const d = await anilist(query, vars, 3600_000);
  return {
    hasNext: d.Page.pageInfo.hasNextPage,
    results: (d.Page.staff || []).map((s) => ({
      id: s.id, name: s.name?.full, native: s.name?.native, image: s.image?.large || s.image?.medium,
      occupations: s.primaryOccupations || [], yearsActive: s.yearsActive || [], source: s.siteUrl,
    })),
  };
}
async function mangaStaffDetail(id) {
  const d = await anilist(`query($id:Int){Staff(id:$id){id name{full native} image{large medium} description(asHtml:false) primaryOccupations yearsActive homeTown siteUrl
    staffMedia(page:1,perPage:30,type:MANGA,sort:[POPULARITY_DESC]){edges{staffRole node{${FIELDS}}}}}}`, { id: Number(id) }, 3600_000);
  const s = d.Staff;
  return {
    id: s.id, name: s.name?.full, native: s.name?.native, image: s.image?.large || s.image?.medium,
    description: stripHtml(s.description), occupations: s.primaryOccupations || [], yearsActive: s.yearsActive || [],
    homeTown: s.homeTown, source: s.siteUrl,
    works: (s.staffMedia?.edges || []).filter((e) => e.node).map((e) => ({ ...mangaNorm(e.node), staffRole: e.staffRole })),
  };
}
async function mangaCharacterSearch(q) {
  const vars = { p: Number(q.page) || 1 };
  const hasQ = !!q.q;
  const query = hasQ
    ? `query($p:Int,$q:String){Page(page:$p,perPage:24){pageInfo{hasNextPage}characters(search:$q,sort:[SEARCH_MATCH]){id name{full native} image{large medium} favourites siteUrl}}}`
    : `query($p:Int){Page(page:$p,perPage:24){pageInfo{hasNextPage}characters(sort:[FAVOURITES_DESC]){id name{full native} image{large medium} favourites siteUrl}}}`;
  if (hasQ) vars.q = q.q;
  const d = await anilist(query, vars, 3600_000);
  return {
    hasNext: d.Page.pageInfo.hasNextPage,
    results: (d.Page.characters || []).map((c) => ({
      id: c.id, name: c.name?.full, native: c.name?.native, image: c.image?.large || c.image?.medium, favourites: c.favourites, source: c.siteUrl,
    })),
  };
}
async function mangaCharacterDetail(id) {
  const d = await anilist(`query($id:Int){Character(id:$id){id name{full native alternative} image{large medium} description(asHtml:false) favourites siteUrl
    media(page:1,perPage:24,type:MANGA,sort:[POPULARITY_DESC]){edges{characterRole node{${FIELDS}}}}}}`, { id: Number(id) }, 3600_000);
  const c = d.Character;
  return {
    id: c.id, name: c.name?.full, native: c.name?.native, alt: (c.name?.alternative || []).filter(Boolean),
    image: c.image?.large || c.image?.medium, description: stripHtml(c.description), favourites: c.favourites, source: c.siteUrl,
    appearances: (c.media?.edges || []).filter((e) => e.node).map((e) => ({ ...mangaNorm(e.node), role: e.characterRole })),
  };
}

async function anilistUser(name) {
  if (!/^[\w-]{2,30}$/.test(name)) throw new HttpError(400, "AniList usernames are 2–30 letters, numbers, - or _.");
  const d = await anilist(`query($u:String){MediaListCollection(userName:$u,type:MANGA){user{name avatar{medium} siteUrl}
    lists{name status entries{status progress progressVolumes score(format:POINT_10) updatedAt media{${FIELDS}}}}}}`, { u: name }, 300_000);
  const c = d.MediaListCollection;
  return {
    user: { name: c.user.name, avatar: c.user.avatar?.medium, url: c.user.siteUrl },
    entries: c.lists.flatMap((l) => l.entries.map((e) => ({
      status: e.status, progress: e.progress, progressVolumes: e.progressVolumes, score: e.score, updatedAt: e.updatedAt, media: mangaNorm(e.media),
    }))),
  };
}

// ---------- Additional public reading-list account readers ----------

function parseRssItems(xml, max = 60) {
  const items = [];
  const blocks = String(xml || "").split(/<(?:item|entry)(?:\s|>)/i).slice(1);
  const tag = (b, name) => {
    const m = b.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, "i"));
    if (!m) return "";
    const raw = m[1].replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1");
    return decodeEntities(raw).trim();
  };
  for (const b of blocks) {
    if (items.length >= max) break;
    const title = stripHtml(tag(b, "title"));
    if (!title) continue;
    const author = stripHtml(tag(b, "author_name") || tag(b, "dc:creator") || tag(b, "author") || "");
    const coverMatch = b.match(/<book_large_image_url>(?:<!\[CDATA\[)?([^<\]]+)/i)
      || b.match(/<book_image_url>(?:<!\[CDATA\[)?([^<\]]+)/i)
      || b.match(/<media:(?:content|thumbnail)[^>]+url=["']([^"']+)["']/i)
      || b.match(/<enclosure[^>]+type=["']image\/[^"']+["'][^>]+url=["']([^"']+)["']/i)
      || b.match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i);
    const linkMatch = b.match(/<link[^>]+href=["']([^"']+)["']/i);
    const link = linkMatch ? decodeEntities(linkMatch[1]) : tag(b, "link");
    const rating = Number(tag(b, "user_rating")) || 0;
    const cover = coverMatch ? decodeEntities(coverMatch[1]).replace(/^http:/, "https:") : null;
    items.push({ title, author, cover, rating, url: /^https?:\/\//.test(link) ? link : "" });
  }
  return items;
}

async function kitsuUser(name) {
  const u = String(name || "").trim();
  if (!/^[\w.-]{2,40}$/.test(u)) throw new HttpError(400, "Enter a valid Kitsu username.");
  const uData = await cachedFetch(`https://kitsu.io/api/edge/users?filter[name]=${encodeURIComponent(u)}&page[limit]=1`, {
    ttl: 300_000, timeout: 15_000, headers: { Accept: "application/vnd.api+json" },
  });
  const user = (uData.data || [])[0];
  if (!user) throw new HttpError(404, "No public Kitsu account found for that username.");
  const d = await cachedFetch(
    `https://kitsu.io/api/edge/library-entries?filter[userId]=${encodeURIComponent(user.id)}&filter[kind]=manga&include=manga&page[limit]=100&sort=-progressed_at`,
    { ttl: 300_000, timeout: 20_000, headers: { Accept: "application/vnd.api+json" } }
  );
  const mediaById = new Map((d.included || []).filter((x) => x.type === "manga").map((x) => [x.id, x.attributes || {}]));
  const STATUS = { current: "Reading", planned: "Want to read", completed: "Read", on_hold: "Paused", dropped: "Dropped" };
  const shelves = {};
  for (const e of d.data || []) {
    const mId = e.relationships?.manga?.data?.id;
    const m = mediaById.get(mId);
    if (!m) continue;
    const label = STATUS[e.attributes?.status] || "Other";
    const cover = m.posterImage?.medium || m.posterImage?.small || m.posterImage?.original || null;
    (shelves[label] ||= []).push({
      title: m.canonicalTitle || m.titles?.en || m.titles?.en_jp || "Untitled",
      author: "",
      cover,
      progress: e.attributes?.progress || 0,
      rating: e.attributes?.ratingTwenty ? Math.round((e.attributes.ratingTwenty / 2) * 10) / 10 : 0,
      url: m.slug ? `https://kitsu.app/manga/${m.slug}` : "",
    });
  }
  return {
    source: "Kitsu",
    user: user.attributes?.name || u,
    avatar: user.attributes?.avatar?.medium || user.attributes?.avatar?.small || null,
    url: `https://kitsu.app/users/${encodeURIComponent(user.attributes?.slug || u)}`,
    shelves,
  };
}

async function malUser(name) {
  const u = String(name || "").trim();
  if (!/^[\w-]{2,20}$/.test(u)) throw new HttpError(400, "Enter a valid MyAnimeList username.");
  const STATUS = { 1: "Reading", 2: "Read", 3: "Paused", 4: "Dropped", 6: "Want to read" };
  const shelves = {};
  try {
    const rows = await cachedFetch(`https://myanimelist.net/mangalist/${encodeURIComponent(u)}/load.json?status=7&offset=0`, {
      ttl: 300_000, timeout: 15_000,
    });
    if (!Array.isArray(rows)) throw new HttpError(404, "That MyAnimeList account is private or not found.");
    for (const r of rows.slice(0, 200)) {
      const label = STATUS[r.status] || "Other";
      const cover = r.manga_image_path ? String(r.manga_image_path).replace(/^http:/, "https:") : null;
      (shelves[label] ||= []).push({
        title: r.manga_title || "Untitled",
        author: "",
        cover,
        progress: Number(r.num_read_chapters) || Number(r.num_read_volumes) || 0,
        rating: Number(r.score) || 0,
        url: r.manga_url ? `https://myanimelist.net${r.manga_url}` : "",
      });
    }
    return { source: "MyAnimeList", user: u, url: `https://myanimelist.net/mangalist/${encodeURIComponent(u)}`, shelves };
  } catch (err) {
    if (err instanceof HttpError && err.status === 404) throw err;
    // Fallback to Jikan v4 if MAL's load.json isn't reachable
    const d = await cachedFetch(`https://api.jikan.moe/v4/users/${encodeURIComponent(u)}/mangalist?limit=100`, { ttl: 300_000, timeout: 15_000 }).catch(() => null);
    if (!d?.data) throw err instanceof HttpError ? err : new HttpError(502, "Couldn't read that MyAnimeList list right now.");
    for (const r of d.data) {
      const label = STATUS[r.status] || r.status || "Other";
      (shelves[label] ||= []).push({
        title: r.manga?.title || "Untitled",
        author: "",
        cover: r.manga?.images?.jpg?.image_url || null,
        progress: Number(r.chapters_read) || Number(r.volumes_read) || 0,
        rating: Number(r.score) || 0,
        url: r.manga?.url || "",
      });
    }
    return { source: "MyAnimeList", user: u, url: `https://myanimelist.net/mangalist/${encodeURIComponent(u)}`, shelves };
  }
}

async function mangadexList(idOrUrl) {
  const m = String(idOrUrl || "").trim().match(/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
  if (!m) throw new HttpError(400, "Paste a public MangaDex list link or UUID.");
  const id = m[1];
  const d = await cachedFetch(`https://api.mangadex.org/list/${id}`, { ttl: 300_000, timeout: 15_000 });
  const list = d.data;
  if (!list) throw new HttpError(404, "MangaDex list not found (make sure it is public).");
  const mangaIds = (list.relationships || []).filter((r) => r.type === "manga").map((r) => r.id).slice(0, 60);
  const items = [];
  if (mangaIds.length) {
    const qs = mangaIds.map((x) => `ids[]=${encodeURIComponent(x)}`).join("&");
    const md = await cachedFetch(`https://api.mangadex.org/manga?${qs}&includes[]=cover_art&limit=100`, { ttl: 300_000, timeout: 20_000 });
    for (const mg of md.data || []) {
      const titles = mg.attributes?.title || {};
      const title = titles.en || titles["ja-ro"] || Object.values(titles)[0] || "Untitled";
      const covRel = (mg.relationships || []).find((r) => r.type === "cover_art");
      const file = covRel?.attributes?.fileName;
      items.push({
        title,
        author: "",
        cover: file ? `https://uploads.mangadex.org/covers/${mg.id}/${file}.256.jpg` : null,
        rating: 0,
        url: `https://mangadex.org/title/${mg.id}`,
      });
    }
  }
  const name = list.attributes?.name || "MDList";
  return { source: "MangaDex", user: name, url: `https://mangadex.org/list/${id}`, shelves: { [name]: items } };
}

async function shikimoriUser(name) {
  const u = String(name || "").trim();
  if (!/^[\w.-]{2,40}$/.test(u)) throw new HttpError(400, "Enter a valid Shikimori username.");
  const rows = await cachedFetch(`https://shikimori.one/api/users/${encodeURIComponent(u)}/manga_rates?limit=100`, {
    ttl: 300_000, timeout: 15_000,
  });
  if (!Array.isArray(rows)) throw new HttpError(404, "No public Shikimori list found for that username.");
  const STATUS = { watching: "Reading", reading: "Reading", planned: "Want to read", completed: "Read", on_hold: "Paused", dropped: "Dropped", rewatching: "Rereading", rereading: "Rereading" };
  const shelves = {};
  for (const r of rows) {
    const m = r.manga;
    if (!m) continue;
    const label = STATUS[r.status] || "Other";
    const img = m.image?.preview || m.image?.original || "";
    (shelves[label] ||= []).push({
      title: m.name || m.russian || "Untitled",
      author: "",
      cover: img ? (img.startsWith("http") ? img : `https://shikimori.one${img}`) : null,
      progress: Number(r.chapters) || Number(r.volumes) || 0,
      rating: Number(r.score) || 0,
      url: m.url ? `https://shikimori.one${m.url}` : "",
    });
  }
  return { source: "Shikimori", user: u, url: `https://shikimori.one/${encodeURIComponent(u)}/list/manga`, shelves };
}

async function bangumiUser(name) {
  const u = String(name || "").trim();
  if (!/^[\w.-]{1,40}$/.test(u)) throw new HttpError(400, "Enter a valid Bangumi (bgm.tv) username.");
  const d = await cachedFetch(`https://api.bgm.tv/v0/users/${encodeURIComponent(u)}/collections?subject_type=1&limit=50`, {
    ttl: 300_000, timeout: 15_000,
  });
  const TYPE = { 1: "Want to read", 2: "Read", 3: "Reading", 4: "Paused", 5: "Dropped" };
  const shelves = {};
  for (const c of d.data || []) {
    const s = c.subject || {};
    const label = TYPE[c.type] || "Other";
    (shelves[label] ||= []).push({
      title: s.name_cn || s.name || "Untitled",
      author: "",
      cover: s.images?.medium || s.images?.common || s.images?.small || null,
      progress: Number(c.ep_status) || Number(c.vol_status) || 0,
      rating: Number(c.rate) || 0,
      url: s.id ? `https://bgm.tv/subject/${s.id}` : "",
    });
  }
  return { source: "Bangumi", user: u, url: `https://bgm.tv/user/${encodeURIComponent(u)}`, shelves };
}

async function goodreadsUser(idOrUrl) {
  const m = String(idOrUrl || "").trim().match(/(?:user\/show\/|^)(\d{1,12})(?:[-/]|$)/i);
  if (!m) throw new HttpError(400, "Paste your Goodreads profile URL (or numeric user ID).");
  const uid = m[1];
  const shelfDefs = [["currently-reading", "Reading"], ["to-read", "Want to read"], ["read", "Read"]];
  const shelves = {};
  let anyOk = false;
  for (const [slug, label] of shelfDefs) {
    const url = `https://www.goodreads.com/review/list_rss/${uid}?shelf=${slug}`;
    try {
      const xml = await cachedFetch(url, { as: "text", ttl: 300_000, timeout: 15_000 });
      if (/<item[\s>]/i.test(xml) || /<rss[\s>]/i.test(xml)) {
        anyOk = true;
        const items = parseRssItems(xml, 60);
        if (items.length) shelves[label] = items;
      }
    } catch {}
  }
  if (!anyOk) throw new HttpError(404, "Couldn't read that Goodreads profile. Make sure it's public.");
  return { source: "Goodreads", user: uid, url: `https://www.goodreads.com/user/show/${uid}`, shelves };
}

async function bookwyrmUser(handleOrUrl) {
  const raw = String(handleOrUrl || "").trim();
  let host = "", user = "";
  const urlMatch = raw.match(/^https?:\/\/([^/]+)\/user\/([\w.-]+)/i);
  const atMatch = raw.match(/^@?([\w.-]+)@([\w.-]+\.[a-z]{2,})$/i);
  if (urlMatch) { host = urlMatch[1]; user = urlMatch[2]; }
  else if (atMatch) { user = atMatch[1]; host = atMatch[2]; }
  else throw new HttpError(400, "Enter user@instance (like alice@bookwyrm.social) or a BookWyrm profile URL.");
  if (isPrivateHost(host)) throw new HttpError(400, "Only public BookWyrm instances can be read.");
  const shelfDefs = [["reading", "Reading"], ["to-read", "Want to read"], ["read", "Read"]];
  const shelves = {};
  let anyOk = false;
  for (const [slug, label] of shelfDefs) {
    const feedUrl = `https://${host}/user/${encodeURIComponent(user)}/books/${slug}/rss`;
    try {
      const res = await guardedFetch(feedUrl, { accept: "application/rss+xml, application/xml, text/xml", maxBytes: 1_500_000, timeout: 12_000 });
      if (res.status < 400) {
        const xml = res.buf.toString("utf8");
        if (/<(?:rss|feed)[\s>]/i.test(xml)) {
          anyOk = true;
          const items = parseRssItems(xml, 60);
          if (items.length) shelves[label] = items;
        }
      }
    } catch {}
  }
  if (!anyOk) throw new HttpError(404, `Couldn't read public shelves for ${user}@${host}.`);
  return { source: "BookWyrm", user: `${user}@${host}`, url: `https://${host}/user/${encodeURIComponent(user)}`, shelves };
}

async function librarythingUser(name) {
  const u = String(name || "").trim();
  if (!/^[\w.-]{2,40}$/.test(u)) throw new HttpError(400, "Enter a valid LibraryThing username.");
  const xml = await cachedFetch(`https://www.librarything.com/rss/recent/${encodeURIComponent(u)}`, {
    as: "text", ttl: 300_000, timeout: 15_000,
  });
  const items = parseRssItems(xml, 60);
  if (!items.length && !/<(?:rss|feed)[\s>]/i.test(xml)) throw new HttpError(404, "No public LibraryThing feed found for that username.");
  return { source: "LibraryThing", user: u, url: `https://www.librarything.com/profile/${encodeURIComponent(u)}`, shelves: items.length ? { "Recent books": items } : {} };
}

async function archiveUser(name) {
  const u = String(name || "").trim().replace(/^@/, "");
  if (!/^[\w.-]{2,60}$/.test(u)) throw new HttpError(400, "Enter a valid Internet Archive screenname.");
  const p = new URLSearchParams({ q: `collection:fav-${u}`, rows: "60", output: "json" });
  p.append("fl[]", "identifier"); p.append("fl[]", "title"); p.append("fl[]", "creator"); p.append("fl[]", "mediatype");
  const d = await cachedFetch(`https://archive.org/advancedsearch.php?${p}`, { ttl: 300_000, timeout: 15_000 });
  const docs = d.response?.docs || [];
  const shelves = {};
  for (const doc of docs) {
    const type = doc.mediatype === "audio" ? "Audio favorites" : doc.mediatype === "texts" ? "Books & texts" : "Favorites";
    (shelves[type] ||= []).push({
      title: String(first(doc.title) || doc.identifier || "Untitled"),
      author: String(first(doc.creator) || ""),
      cover: doc.identifier ? `https://archive.org/services/img/${encodeURIComponent(doc.identifier)}` : null,
      rating: 0,
      url: doc.identifier ? `https://archive.org/details/${encodeURIComponent(doc.identifier)}` : "",
    });
  }
  return { source: "Internet Archive", user: u, url: `https://archive.org/details/@${encodeURIComponent(u)}`, shelves };
}

async function mangaupdatesList(idOrUrl) {
  const raw = String(idOrUrl || "").trim();
  const m = raw.match(/(?:lists\/public\/|^)(\d{1,12})(?:[/?#]|$)/i);
  if (!m) throw new HttpError(400, "Paste a public MangaUpdates list link or numeric list ID.");
  const id = m[1];
  const d = await cachedFetch(`https://api.mangaupdates.com/v1/lists/public/${encodeURIComponent(id)}/series`, {
    ttl: 300_000, timeout: 15_000,
    body: JSON.stringify({ page: 1, perpage: 60 }),
    headers: { "Content-Type": "application/json" },
  });
  const items = (d.results || []).map((r) => {
    const rec = r.record || r;
    const s = rec.series || rec;
    return {
      title: s.title || "Untitled",
      author: "",
      cover: s.image?.url?.thumb || s.image?.url?.original || null,
      progress: Number(rec.status?.chapter) || Number(rec.status?.volume) || 0,
      rating: Number(rec.rating) || 0,
      url: s.url || (s.id ? `https://www.mangaupdates.com/series.html?id=${s.id}` : ""),
    };
  });
  return { source: "MangaUpdates", user: `List #${id}`, url: `https://www.mangaupdates.com/lists/public/${id}`, shelves: items.length ? { "Public list": items } : {} };
}

async function literalUser(handle) {
  const h = String(handle || "").trim().replace(/^@/, "");
  if (!/^[\w.-]{2,40}$/.test(h)) throw new HttpError(400, "Enter a valid Literal.club handle.");
  const q = `query($handle:String!){profile(handle:$handle){name handle image readingStates{status book{title slug cover authors{name}}}}}`;
  const d = await cachedFetch("https://literal.club/graphql/", {
    ttl: 300_000, timeout: 15_000,
    body: JSON.stringify({ query: q, variables: { handle: h } }),
    headers: { "Content-Type": "application/json" },
  });
  const prof = d.data?.profile;
  if (!prof) throw new HttpError(404, "No public Literal.club profile found for that handle.");
  const STATUS = { IS_READING: "Reading", WANTS_TO_READ: "Want to read", FINISHED: "Read", DROPPED: "Dropped" };
  const shelves = {};
  for (const rs of prof.readingStates || []) {
    const b = rs.book;
    if (!b) continue;
    const label = STATUS[rs.status] || "Other";
    (shelves[label] ||= []).push({
      title: b.title || "Untitled",
      author: (b.authors || []).map((a) => a.name).join(", "),
      cover: b.cover || null,
      rating: 0,
      url: b.slug ? `https://literal.club/book/${b.slug}` : "",
    });
  }
  return { source: "Literal.club", user: prof.name || h, avatar: prof.image || null, url: `https://literal.club/${encodeURIComponent(h)}`, shelves };
}

async function inventaireUser(name) {
  const u = String(name || "").trim().replace(/^@/, "");
  if (!/^[\w.-]{2,40}$/.test(u)) throw new HttpError(400, "Enter a valid Inventaire.io username.");
  const ud = await cachedFetch(`https://inventaire.io/api/users?action=by-usernames&usernames=${encodeURIComponent(u)}`, {
    ttl: 300_000, timeout: 15_000,
  });
  const userObj = ud.users?.[u] || Object.values(ud.users || {})[0];
  if (!userObj?._id) throw new HttpError(404, "No public Inventaire.io user found for that username.");
  const id = userObj._id;
  const itemsData = await cachedFetch(`https://inventaire.io/api/items?action=by-users&users=${encodeURIComponent(id)}&limit=60`, {
    ttl: 300_000, timeout: 15_000,
  });
  const items = (itemsData.items || []).map((it) => ({
    title: it.snapshot?.["entity:title"] || it.entity || "Untitled",
    author: it.snapshot?.["entity:authors"] || "",
    cover: it.snapshot?.["entity:image"] ? (String(it.snapshot["entity:image"]).startsWith("http") ? it.snapshot["entity:image"] : `https://inventaire.io${it.snapshot["entity:image"]}`) : null,
    rating: 0,
    url: it.entity ? `https://inventaire.io/entity/${encodeURIComponent(it.entity)}` : "",
  }));
  return { source: "Inventaire.io", user: userObj.username || u, url: `https://inventaire.io/users/${encodeURIComponent(userObj.username || u)}`, shelves: items.length ? { Inventory: items } : {} };
}

async function librivoxAuthor(name) {
  const q = String(name || "").trim().slice(0, 80);
  if (q.length < 2) throw new HttpError(400, "Enter an author name (like Austen or Shelley).");
  const d = await cachedFetch(`https://librivox.org/api/feed/audiobooks/?author=${encodeURIComponent("^" + q)}&format=json&limit=40`, {
    ttl: 600_000, timeout: 15_000,
  });
  const items = (d.books || []).map((b) => ({
    title: b.title || "Untitled",
    author: (b.authors || []).map((a) => `${a.first_name || ""} ${a.last_name || ""}`.trim()).filter(Boolean).join(", "),
    cover: null,
    rating: 0,
    url: b.url_librivox || "",
  }));
  return { source: "LibriVox", user: q, url: `https://librivox.org/search?q=${encodeURIComponent(q)}&search_form=advanced`, shelves: items.length ? { Audiobooks: items } : {} };
}

async function ao3User(name) {
  const u = String(name || "").trim().replace(/^@/, "");
  if (!/^[\w.-]{2,40}$/.test(u)) throw new HttpError(400, "Enter a valid AO3 username.");
  const xml = await cachedFetch(`https://archiveofourown.org/users/${encodeURIComponent(u)}/works.atom`, {
    as: "text", ttl: 300_000, timeout: 15_000,
  });
  const items = parseRssItems(xml, 40);
  return { source: "AO3", user: u, url: `https://archiveofourown.org/users/${encodeURIComponent(u)}`, shelves: items.length ? { Works: items } : {} };
}

async function animePlanetUser(name) {
  const u = String(name || "").trim().replace(/^@/, "");
  if (!/^[\w.-]{2,40}$/.test(u)) throw new HttpError(400, "Enter a valid Anime-Planet username.");
  const html = await cachedFetch(`https://www.anime-planet.com/users/${encodeURIComponent(u)}/manga`, {
    as: "text", ttl: 300_000, timeout: 15_000,
  });
  const items = [];
  for (const m of html.matchAll(/<a[^>]+href="(\/manga\/[^"]+)"[^>]*>[\s\S]*?<h3[^>]*class="cardName"[^>]*>([^<]+)<\/h3>/gi)) {
    if (items.length >= 60) break;
    items.push({ title: decodeEntities(m[2]).trim(), author: "", cover: null, rating: 0, url: `https://www.anime-planet.com${m[1]}` });
  }
  return { source: "Anime-Planet", user: u, url: `https://www.anime-planet.com/users/${encodeURIComponent(u)}/manga`, shelves: items.length ? { "Manga list": items } : {} };
}

async function standardEbooksFeed(topic) {
  const slug = String(topic || "new-releases").trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
  const allowed = ["new-releases", "all"];
  const feedPath = allowed.includes(slug) ? slug : `subjects/${slug}`;
  const xml = await cachedFetch(`https://standardebooks.org/feeds/atom/${feedPath}`, {
    as: "text", ttl: 1800_000, timeout: 15_000,
  });
  const items = parseRssItems(xml, 40);
  return { source: "Standard Ebooks", user: slug || "new-releases", url: `https://standardebooks.org/ebooks`, shelves: items.length ? { [slug || "New releases"]: items } : {} };
}

async function arxivAuthor(name) {
  const q = String(name || "").trim().slice(0, 80);
  if (q.length < 2) throw new HttpError(400, "Enter an author name (like Yann LeCun).");
  const xml = await cachedFetch(`https://export.arxiv.org/api/query?search_query=au:${encodeURIComponent(`"${q}"`)}&sortBy=submittedDate&sortOrder=descending&max_results=30`, {
    as: "text", ttl: 600_000, timeout: 15_000,
  });
  const items = parseRssItems(xml, 30);
  return { source: "arXiv", user: q, url: `https://arxiv.org/search/?query=${encodeURIComponent(q)}&searchtype=author`, shelves: items.length ? { Papers: items } : {} };
}

async function orcidUser(idOrUrl) {
  const m = String(idOrUrl || "").trim().match(/(\d{4}-\d{4}-\d{4}-\d{3}[\dX])/i);
  if (!m) throw new HttpError(400, "Enter a valid ORCID iD (like 0000-0002-1825-0097).");
  const id = m[1].toUpperCase();
  const d = await cachedFetch(`https://pub.orcid.org/v3.0/${id}/works`, {
    ttl: 600_000, timeout: 15_000, headers: { Accept: "application/json" },
  });
  const items = (d.group || []).slice(0, 50).map((g) => {
    const ws = (g["work-summary"] || [])[0] || {};
    const title = ws.title?.title?.value || "Untitled";
    const year = ws["publication-date"]?.year?.value || "";
    const url = ws.url?.value || "";
    return { title, author: year ? String(year) : "", cover: null, rating: 0, url };
  });
  return { source: "ORCID", user: id, url: `https://orcid.org/${id}`, shelves: items.length ? { Works: items } : {} };
}

async function openalexAuthor(name) {
  const q = String(name || "").trim().slice(0, 80);
  if (q.length < 2) throw new HttpError(400, "Enter an author name.");
  const d = await cachedFetch(`https://api.openalex.org/works?filter=raw_author_name.search:${encodeURIComponent(q)}&sort=publication_year:desc&per-page=30`, {
    ttl: 600_000, timeout: 15_000,
  });
  const items = (d.results || []).map((w) => ({
    title: w.title || "Untitled",
    author: w.publication_year ? String(w.publication_year) : "",
    cover: null,
    rating: 0,
    url: w.doi || w.id || "",
  }));
  return { source: "OpenAlex", user: q, url: `https://openalex.org/works?filter=raw_author_name.search:${encodeURIComponent(q)}`, shelves: items.length ? { Works: items } : {} };
}

async function semanticScholarAuthor(idOrUrl) {
  const m = String(idOrUrl || "").trim().match(/(\d{4,15})/);
  if (!m) throw new HttpError(400, "Paste a Semantic Scholar author URL or numeric ID.");
  const id = m[1];
  const d = await cachedFetch(`https://api.semanticscholar.org/graph/v1/author/${id}/papers?fields=title,year,url&limit=40`, {
    ttl: 600_000, timeout: 15_000,
  });
  const items = (d.data || []).map((p) => ({
    title: p.title || "Untitled",
    author: p.year ? String(p.year) : "",
    cover: null,
    rating: 0,
    url: p.url || (p.paperId ? `https://www.semanticscholar.org/paper/${p.paperId}` : ""),
  }));
  return { source: "Semantic Scholar", user: id, url: `https://www.semanticscholar.org/author/${id}`, shelves: items.length ? { Papers: items } : {} };
}

async function substackUser(pubOrUrl) {
  const raw = String(pubOrUrl || "").trim().replace(/^@/, "");
  const m = raw.match(/(?:https?:\/\/)?([\w-]+)(?:\.substack\.com)?/i);
  if (!m || !/^[\w-]{2,60}$/.test(m[1])) throw new HttpError(400, "Enter a Substack name (like astralcodexten) or URL.");
  const pub = m[1].toLowerCase();
  const xml = await cachedFetch(`https://${pub}.substack.com/feed`, { as: "text", ttl: 300_000, timeout: 15_000 });
  const items = parseRssItems(xml, 40);
  return { source: "Substack", user: pub, url: `https://${pub}.substack.com`, shelves: items.length ? { Issues: items } : {} };
}

async function mediumUser(handle) {
  const u = String(handle || "").trim().replace(/^https?:\/\/(?:www\.)?medium\.com\//i, "").replace(/^@/, "");
  if (!/^[\w.-]{2,50}$/.test(u)) throw new HttpError(400, "Enter a Medium username (like @ev).");
  const xml = await cachedFetch(`https://medium.com/feed/@${encodeURIComponent(u)}`, { as: "text", ttl: 300_000, timeout: 15_000 });
  const items = parseRssItems(xml, 40);
  return { source: "Medium", user: `@${u}`, url: `https://medium.com/@${encodeURIComponent(u)}`, shelves: items.length ? { Stories: items } : {} };
}

async function devtoUser(handle) {
  const u = String(handle || "").trim().replace(/^@/, "");
  if (!/^[\w.-]{2,40}$/.test(u)) throw new HttpError(400, "Enter a valid DEV Community username.");
  const rows = await cachedFetch(`https://dev.to/api/articles?username=${encodeURIComponent(u)}&per_page=30`, {
    ttl: 300_000, timeout: 15_000,
  });
  const items = (Array.isArray(rows) ? rows : []).map((a) => ({
    title: a.title || "Untitled",
    author: a.user?.name || u,
    cover: a.cover_image || a.social_image || null,
    rating: 0,
    url: a.url || "",
  }));
  return { source: "DEV Community", user: u, url: `https://dev.to/${encodeURIComponent(u)}`, shelves: items.length ? { Articles: items } : {} };
}

async function blueskyUser(handle) {
  const h = String(handle || "").trim().replace(/^@/, "");
  if (!/^[\w.-]+\.[a-z]{2,}$/i.test(h)) throw new HttpError(400, "Enter a Bluesky handle (like jay.bsky.team).");
  const d = await cachedFetch(`https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?actor=${encodeURIComponent(h)}&limit=35`, {
    ttl: 300_000, timeout: 15_000,
  });
  const items = (d.feed || []).map((f) => {
    const rec = f.post?.record || {};
    const txt = String(rec.text || "").replace(/\s+/g, " ").trim();
    const title = txt.slice(0, 90) + (txt.length > 90 ? "…" : "");
    const embed = f.post?.embed;
    const cover = embed?.images?.[0]?.thumb || embed?.external?.thumb || null;
    const rkey = String(f.post?.uri || "").split("/").pop();
    return title ? { title, author: f.post?.author?.displayName || h, cover, rating: 0, url: rkey ? `https://bsky.app/profile/${encodeURIComponent(h)}/post/${rkey}` : "" } : null;
  }).filter(Boolean);
  return { source: "Bluesky", user: h, url: `https://bsky.app/profile/${encodeURIComponent(h)}`, shelves: items.length ? { Posts: items } : {} };
}

async function mastodonUser(handleOrUrl) {
  const raw = String(handleOrUrl || "").trim();
  let host = "", user = "";
  const urlMatch = raw.match(/^https?:\/\/([^/]+)\/@([\w.-]+)/i);
  const atMatch = raw.match(/^@?([\w.-]+)@([\w.-]+\.[a-z]{2,})$/i);
  if (urlMatch) { host = urlMatch[1]; user = urlMatch[2]; }
  else if (atMatch) { user = atMatch[1]; host = atMatch[2]; }
  else throw new HttpError(400, "Enter user@instance (like Gargron@mastodon.social) or a Mastodon profile URL.");
  if (isPrivateHost(host)) throw new HttpError(400, "Only public Mastodon instances can be read.");
  const res = await guardedFetch(`https://${host}/@${encodeURIComponent(user)}.rss`, {
    accept: "application/rss+xml, application/xml, text/xml", maxBytes: 1_500_000, timeout: 12_000,
  });
  if (res.status >= 400) throw new HttpError(404, `Couldn't read Mastodon feed for @${user}@${host}.`);
  const items = parseRssItems(res.buf.toString("utf8"), 35);
  return { source: "Mastodon", user: `@${user}@${host}`, url: `https://${host}/@${encodeURIComponent(user)}`, shelves: items.length ? { Posts: items } : {} };
}

async function hnUser(name) {
  const u = String(name || "").trim();
  if (!/^[\w-]{2,20}$/.test(u)) throw new HttpError(400, "Enter a valid Hacker News username.");
  const prof = await cachedFetch(`https://hacker-news.firebaseio.com/v0/user/${encodeURIComponent(u)}.json`, {
    ttl: 300_000, timeout: 15_000,
  });
  if (!prof?.id) throw new HttpError(404, "No Hacker News user found with that name.");
  const ids = (prof.submitted || []).slice(0, 20);
  const items = (await Promise.all(ids.map(async (id) => {
    try {
      const it = await cachedFetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, { ttl: 600_000, timeout: 8_000 });
      if (!it || it.deleted || it.dead || !it.title) return null;
      return { title: it.title, author: u, cover: null, rating: 0, url: it.url || `https://news.ycombinator.com/item?id=${id}` };
    } catch { return null; }
  }))).filter(Boolean);
  return { source: "Hacker News", user: u, url: `https://news.ycombinator.com/user?id=${encodeURIComponent(u)}`, shelves: items.length ? { Submitted: items } : {} };
}

async function pinboardUser(name) {
  const u = String(name || "").trim();
  if (!/^[\w-]{2,40}$/.test(u)) throw new HttpError(400, "Enter a valid Pinboard username.");
  const xml = await cachedFetch(`https://feeds.pinboard.in/rss/u:${encodeURIComponent(u)}/`, {
    as: "text", ttl: 300_000, timeout: 15_000,
  });
  const items = parseRssItems(xml, 50);
  return { source: "Pinboard", user: u, url: `https://pinboard.in/u:${encodeURIComponent(u)}`, shelves: items.length ? { Bookmarks: items } : {} };
}

async function raindropCollection(idOrUrl) {
  const m = String(idOrUrl || "").trim().match(/(\d{5,15})/);
  if (!m) throw new HttpError(400, "Paste a public Raindrop.io collection link or numeric ID.");
  const id = m[1];
  const xml = await cachedFetch(`https://raindrop.io/collection/${id}/feed`, {
    as: "text", ttl: 300_000, timeout: 15_000,
  });
  const items = parseRssItems(xml, 50);
  return { source: "Raindrop.io", user: `Collection ${id}`, url: `https://raindrop.io/collection/${id}`, shelves: items.length ? { Bookmarks: items } : {} };
}

async function redditFeed(target) {
  const raw = String(target || "").trim();
  const isUser = /^u\//i.test(raw) || /\/user\//i.test(raw);
  const name = raw.replace(/^.*\/(?:r|user)\//i, "").replace(/^[ru]\//i, "").replace(/\/.*$/, "");
  if (!/^[\w-]{2,30}$/.test(name)) throw new HttpError(400, "Enter a subreddit (like r/books or r/manga) or user (u/name).");
  const url = isUser ? `https://www.reddit.com/user/${encodeURIComponent(name)}/submitted/.rss` : `https://www.reddit.com/r/${encodeURIComponent(name)}/.rss`;
  const xml = await cachedFetch(url, { as: "text", ttl: 300_000, timeout: 15_000 });
  const items = parseRssItems(xml, 40);
  const label = isUser ? `u/${name}` : `r/${name}`;
  return { source: "Reddit", user: label, url: isUser ? `https://www.reddit.com/user/${name}` : `https://www.reddit.com/r/${name}`, shelves: items.length ? { [label]: items } : {} };
}

async function genericRssAccount(urlStr) {
  let u;
  try { u = new URL(String(urlStr || "").trim()); } catch { throw new HttpError(400, "Paste a full RSS or Atom feed URL starting with https://"); }
  if (!/^https?:$/.test(u.protocol) || isPrivateHost(u.hostname)) throw new HttpError(400, "Only public http(s) feed URLs can be read.");
  const res = await guardedFetch(u.href, { accept: "application/rss+xml, application/atom+xml, application/xml, text/xml", maxBytes: 1_500_000, timeout: 15_000 });
  if (res.status >= 400) throw new HttpError(502, `${u.hostname} answered ${res.status}.`);
  const items = parseRssItems(res.buf.toString("utf8"), 60);
  return { source: "RSS / Atom", user: u.hostname, url: u.href, shelves: items.length ? { Feed: items } : {} };
}

// ---------- Wave 2: Even more public reading, research, audio & creator integrations ----------

async function anilistAnimeUser(name) {
  const u = String(name || "").trim();
  if (!/^[\w-]{2,30}$/.test(u)) throw new HttpError(400, "AniList usernames are 2–30 letters, numbers, - or _.");
  const d = await anilist(`query($u:String){MediaListCollection(userName:$u,type:ANIME){user{name avatar{medium} siteUrl}
    lists{name status entries{status progress score(format:POINT_10) media{title{romaji english} coverImage{medium} siteUrl}}}}}`, { u }, 300_000);
  const c = d.MediaListCollection;
  const LABEL = { CURRENT: "Watching", PLANNING: "Plan to watch", COMPLETED: "Watched", PAUSED: "Paused", DROPPED: "Dropped", REPEATING: "Rewatching" };
  const shelves = {};
  for (const l of c.lists || []) {
    for (const e of l.entries || []) {
      const m = e.media || {};
      const label = LABEL[e.status] || "Other";
      (shelves[label] ||= []).push({
        title: m.title?.english || m.title?.romaji || "Untitled",
        author: "",
        cover: m.coverImage?.medium || null,
        progress: e.progress || 0,
        rating: e.score || 0,
        url: m.siteUrl || "",
      });
    }
  }
  return { source: "AniList Anime", user: c.user?.name || u, avatar: c.user?.avatar?.medium || null, url: c.user?.siteUrl || "", shelves };
}

async function anilistFavoritesUser(name) {
  const u = String(name || "").trim();
  if (!/^[\w-]{2,30}$/.test(u)) throw new HttpError(400, "AniList usernames are 2–30 letters, numbers, - or _.");
  const d = await anilist(`query($u:String){User(name:$u){name avatar{medium} siteUrl
    favourites{
      manga(perPage:25){nodes{title{romaji english} coverImage{medium} siteUrl}}
      anime(perPage:25){nodes{title{romaji english} coverImage{medium} siteUrl}}
      characters(perPage:25){nodes{name{full} image{medium} siteUrl}}
      staff(perPage:25){nodes{name{full} image{medium} siteUrl}}
    }}}`, { u }, 300_000);
  const usr = d.User;
  if (!usr) throw new HttpError(404, "AniList user not found.");
  const fav = usr.favourites || {};
  const shelves = {};
  const mapMedia = (arr) => (arr || []).map((m) => ({ title: m.title?.english || m.title?.romaji || "Untitled", author: "", cover: m.coverImage?.medium || null, url: m.siteUrl || "" }));
  const mapPeople = (arr) => (arr || []).map((p) => ({ title: p.name?.full || "Unknown", author: "", cover: p.image?.medium || null, url: p.siteUrl || "" }));
  if (fav.manga?.nodes?.length) shelves["Favorite Manga"] = mapMedia(fav.manga.nodes);
  if (fav.anime?.nodes?.length) shelves["Favorite Anime"] = mapMedia(fav.anime.nodes);
  if (fav.characters?.nodes?.length) shelves["Favorite Characters"] = mapPeople(fav.characters.nodes);
  if (fav.staff?.nodes?.length) shelves["Favorite Creators"] = mapPeople(fav.staff.nodes);
  return { source: "AniList Favorites", user: usr.name || u, avatar: usr.avatar?.medium || null, url: usr.siteUrl || "", shelves };
}

async function anilistStaffWorks(name) {
  const q = String(name || "").trim();
  if (q.length < 2) throw new HttpError(400, "Enter a creator or mangaka name.");
  const d = await anilist(`query($q:String){Staff(search:$q){name{full native} image{medium} siteUrl
    staffMedia(perPage:30,type:MANGA,sort:[POPULARITY_DESC]){nodes{title{romaji english} coverImage{medium} siteUrl averageScore}}}}`, { q }, 900_000);
  const st = d.Staff;
  if (!st) throw new HttpError(404, "No creator found on AniList for that name.");
  const items = (st.staffMedia?.nodes || []).map((m) => ({
    title: m.title?.english || m.title?.romaji || "Untitled",
    author: st.name?.full || q,
    cover: m.coverImage?.medium || null,
    rating: m.averageScore ? Math.round((m.averageScore / 10) * 10) / 10 : 0,
    url: m.siteUrl || "",
  }));
  return { source: "AniList Creator", user: st.name?.full || q, avatar: st.image?.medium || null, url: st.siteUrl || "", shelves: items.length ? { Works: items } : {} };
}

async function kitsuAnimeUser(name) {
  const u = String(name || "").trim();
  if (!/^[\w.-]{2,40}$/.test(u)) throw new HttpError(400, "Enter a valid Kitsu username.");
  const uData = await cachedFetch(`https://kitsu.io/api/edge/users?filter[name]=${encodeURIComponent(u)}&page[limit]=1`, {
    ttl: 300_000, timeout: 15_000, headers: { Accept: "application/vnd.api+json" },
  });
  const user = (uData.data || [])[0];
  if (!user) throw new HttpError(404, "No public Kitsu account found for that username.");
  const d = await cachedFetch(
    `https://kitsu.io/api/edge/library-entries?filter[userId]=${encodeURIComponent(user.id)}&filter[kind]=anime&include=anime&page[limit]=100&sort=-progressed_at`,
    { ttl: 300_000, timeout: 20_000, headers: { Accept: "application/vnd.api+json" } }
  );
  const mediaById = new Map((d.included || []).filter((x) => x.type === "anime").map((x) => [x.id, x.attributes || {}]));
  const STATUS = { current: "Watching", planned: "Plan to watch", completed: "Watched", on_hold: "Paused", dropped: "Dropped" };
  const shelves = {};
  for (const e of d.data || []) {
    const m = mediaById.get(e.relationships?.anime?.data?.id);
    if (!m) continue;
    const label = STATUS[e.attributes?.status] || "Other";
    (shelves[label] ||= []).push({
      title: m.canonicalTitle || m.titles?.en || m.titles?.en_jp || "Untitled",
      author: "",
      cover: m.posterImage?.medium || m.posterImage?.small || null,
      progress: e.attributes?.progress || 0,
      rating: e.attributes?.ratingTwenty ? Math.round((e.attributes.ratingTwenty / 2) * 10) / 10 : 0,
      url: m.slug ? `https://kitsu.app/anime/${m.slug}` : "",
    });
  }
  return { source: "Kitsu Anime", user: user.attributes?.name || u, url: `https://kitsu.app/users/${encodeURIComponent(user.attributes?.slug || u)}`, shelves };
}

async function malAnimeUser(name) {
  const u = String(name || "").trim();
  if (!/^[\w-]{2,32}$/.test(u)) throw new HttpError(400, "Enter a valid MyAnimeList username.");
  const d = await cachedFetch(`https://myanimelist.net/animelist/${encodeURIComponent(u)}/load.json?status=7&offset=0`, {
    ttl: 300_000, timeout: 15_000,
  });
  const rows = Array.isArray(d) ? d : [];
  const STATUS = { 1: "Watching", 2: "Watched", 3: "Paused", 4: "Dropped", 6: "Plan to watch" };
  const shelves = {};
  for (const e of rows.slice(0, 150)) {
    const label = STATUS[e.status] || "Other";
    (shelves[label] ||= []).push({
      title: e.anime_title || "Untitled",
      author: "",
      cover: e.anime_image_path || null,
      progress: e.num_watched_episodes || 0,
      rating: e.score || 0,
      url: e.anime_url ? `https://myanimelist.net${e.anime_url}` : "",
    });
  }
  return { source: "MyAnimeList Anime", user: u, url: `https://myanimelist.net/animelist/${encodeURIComponent(u)}`, shelves };
}

async function mangadexAuthorWorks(name) {
  const q = String(name || "").trim();
  if (q.length < 2) throw new HttpError(400, "Enter a manga author or artist name.");
  const aRaw = await cachedFetch(`https://api.mangadex.org/author?name=${encodeURIComponent(q)}&limit=1`, { ttl: 900_000, timeout: 15_000 });
  const a = (aRaw.data || [])[0];
  if (!a) throw new HttpError(404, "No MangaDex author found with that name.");
  const authorName = a.attributes?.name || q;
  const mRaw = await cachedFetch(
    `https://api.mangadex.org/manga?authors[]=${encodeURIComponent(a.id)}&limit=40&includes[]=cover_art&order[followedCount]=desc`,
    { ttl: 600_000, timeout: 15_000 }
  );
  const items = (mRaw.data || []).map((m) => {
    const cov = (m.relationships || []).find((r) => r.type === "cover_art")?.attributes?.fileName;
    return {
      title: mdPickTitle(m.attributes?.title),
      author: authorName,
      cover: cov ? `https://uploads.mangadex.org/covers/${m.id}/${cov}.256.jpg` : null,
      url: `https://mangadex.org/title/${m.id}`,
    };
  });
  return { source: "MangaDex Author", user: authorName, url: `https://mangadex.org/author/${a.id}`, shelves: items.length ? { Works: items } : {} };
}

async function xkcdRecent() {
  const xml = await cachedFetch("https://xkcd.com/rss.xml", { as: "text", ttl: 1800_000, timeout: 15_000 });
  const items = parseRssItems(xml, 30);
  return { source: "xkcd", user: "Latest comics", url: "https://xkcd.com/", shelves: items.length ? { "Recent strips": items } : {} };
}

async function pepperCarrotRss(lang = "en") {
  const lg = /^[a-z]{2}(?:-[a-z]{2})?$/i.test(String(lang || "").trim()) ? String(lang).trim().toLowerCase() : "en";
  const xml = await cachedFetch(`https://www.peppercarrot.com/feed/${encodeURIComponent(lg)}/rss.xml`, { as: "text", ttl: 1800_000, timeout: 15_000 });
  const items = parseRssItems(xml, 40);
  return { source: "Pepper&Carrot", user: lg.toUpperCase(), url: `https://www.peppercarrot.com/${lg}/`, shelves: items.length ? { Episodes: items } : {} };
}

async function gutenbergAuthorBooks(name) {
  const q = String(name || "").trim();
  if (q.length < 2) throw new HttpError(400, "Enter an author name.");
  const d = await cachedFetch(`https://gutendex.com/books?search=${encodeURIComponent(q)}`, { ttl: 1800_000, timeout: 15_000 });
  const items = (d.results || []).slice(0, 32).map((b) => ({
    title: b.title || "Untitled",
    author: (b.authors || []).map((a) => a.name).join(", "),
    cover: b.formats?.["image/jpeg"] || null,
    url: `https://www.gutenberg.org/ebooks/${b.id}`,
  }));
  return { source: "Project Gutenberg", user: q, url: `https://www.gutenberg.org/ebooks/search/?query=${encodeURIComponent(q)}`, shelves: items.length ? { Books: items } : {} };
}

async function openLibraryAuthorBooks(name) {
  const q = String(name || "").trim();
  if (q.length < 2) throw new HttpError(400, "Enter an author name.");
  const d = await cachedFetch(`https://openlibrary.org/search.json?author=${encodeURIComponent(q)}&limit=32&fields=key,title,author_name,cover_i,first_publish_year`, {
    ttl: 1800_000, timeout: 15_000,
  });
  const items = (d.docs || []).map((b) => ({
    title: b.title || "Untitled",
    author: (b.author_name || []).join(", "),
    cover: b.cover_i ? `https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg` : null,
    url: b.key ? `https://openlibrary.org${b.key}` : "",
  }));
  return { source: "Open Library Author", user: q, url: `https://openlibrary.org/search?author=${encodeURIComponent(q)}`, shelves: items.length ? { Works: items } : {} };
}

async function poetryAuthorWorks(name) {
  const q = String(name || "").trim();
  if (q.length < 2) throw new HttpError(400, "Enter a poet name (e.g. Dickinson, Poe, Basho).");
  const d = await cachedFetch(`https://poetrydb.org/author/${encodeURIComponent(q)}/title,author`, { ttl: 3600_000, timeout: 15_000 });
  const rows = Array.isArray(d) ? d : [];
  const items = rows.slice(0, 50).map((p) => ({
    title: p.title || "Untitled",
    author: p.author || q,
    cover: null,
    url: `https://poetrydb.org/author,title/${encodeURIComponent(p.author || q)};${encodeURIComponent(p.title || "")}`,
  }));
  return { source: "PoetryDB", user: q, url: `https://poetrydb.org/author/${encodeURIComponent(q)}`, shelves: items.length ? { Poems: items } : {} };
}

async function wikisourceAuthorWorks(name) {
  const q = String(name || "").trim();
  if (q.length < 2) throw new HttpError(400, "Enter an author or title.");
  const d = await cachedFetch(`https://en.wikisource.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=30&format=json`, {
    ttl: 1800_000, timeout: 15_000,
  });
  const items = (d.query?.search || []).map((r) => ({
    title: r.title || "Untitled",
    author: q,
    cover: null,
    url: `https://en.wikisource.org/wiki/${encodeURIComponent(String(r.title || "").replace(/ /g, "_"))}`,
  }));
  return { source: "Wikisource", user: q, url: `https://en.wikisource.org/w/index.php?search=${encodeURIComponent(q)}`, shelves: items.length ? { Texts: items } : {} };
}

async function wikipediaUserContribs(name) {
  const u = String(name || "").trim().replace(/^User:/i, "");
  if (!u || u.length > 80) throw new HttpError(400, "Enter a Wikipedia username.");
  const d = await cachedFetch(`https://en.wikipedia.org/w/api.php?action=query&list=usercontribs&ucuser=${encodeURIComponent(u)}&ucnamespace=0&uclimit=40&format=json`, {
    ttl: 600_000, timeout: 15_000,
  });
  const seen = new Set();
  const items = [];
  for (const r of d.query?.usercontribs || []) {
    if (!r.title || seen.has(r.title)) continue;
    seen.add(r.title);
    items.push({ title: r.title, author: u, cover: null, url: `https://en.wikipedia.org/wiki/${encodeURIComponent(r.title.replace(/ /g, "_"))}` });
  }
  return { source: "Wikipedia Edits", user: u, url: `https://en.wikipedia.org/wiki/Special:Contributions/${encodeURIComponent(u)}`, shelves: items.length ? { Articles: items } : {} };
}

async function archiveCreatorWorks(name) {
  const q = String(name || "").trim();
  if (q.length < 2) throw new HttpError(400, "Enter a creator or author name.");
  const d = await cachedFetch(`https://archive.org/advancedsearch.php?q=creator:(${encodeURIComponent(q)})&fl[]=identifier,title,creator,mediatype&rows=36&output=json`, {
    ttl: 1800_000, timeout: 15_000,
  });
  const items = (d.response?.docs || []).map((x) => ({
    title: Array.isArray(x.title) ? x.title[0] : (x.title || x.identifier),
    author: Array.isArray(x.creator) ? x.creator[0] : (x.creator || q),
    cover: x.identifier ? `https://archive.org/services/img/${encodeURIComponent(x.identifier)}` : null,
    url: x.identifier ? `https://archive.org/details/${encodeURIComponent(x.identifier)}` : "",
  }));
  return { source: "Internet Archive Creator", user: q, url: `https://archive.org/search?query=creator:${encodeURIComponent(q)}`, shelves: items.length ? { Items: items } : {} };
}

async function locCreatorWorks(name) {
  const q = String(name || "").trim();
  if (q.length < 2) throw new HttpError(400, "Enter an author, artist, or topic.");
  const d = await cachedFetch(`https://www.loc.gov/books/?q=${encodeURIComponent(q)}&fo=json&c=24`, { ttl: 1800_000, timeout: 20_000 });
  const items = (d.results || []).map((r) => ({
    title: r.title || "Untitled",
    author: [].concat(r.contributor || r.creator || [])[0] || q,
    cover: (r.image_url || [])[0] || null,
    url: r.url || r.id || "",
  }));
  return { source: "Library of Congress", user: q, url: `https://www.loc.gov/books/?q=${encodeURIComponent(q)}`, shelves: items.length ? { Digitized: items } : {} };
}

async function clevelandArtistWorks(name) {
  const q = String(name || "").trim();
  if (q.length < 2) throw new HttpError(400, "Enter an artist name or theme (e.g. Hokusai, Hiroshige).");
  const d = await cachedFetch(`https://openaccess-api.clevelandart.org/api/artworks/?has_image=1&cc0=1&limit=30&q=${encodeURIComponent(q)}`, {
    ttl: 1800_000, timeout: 15_000,
  });
  const items = (d.data || []).map((a) => ({
    title: a.title || "Untitled",
    author: (a.creators || []).map((c) => c.description).filter(Boolean)[0] || q,
    cover: a.images?.web?.url || null,
    url: a.url || "",
  }));
  return { source: "Cleveland Museum (CC0)", user: q, url: `https://www.clevelandart.org/art/collection/search?search=${encodeURIComponent(q)}`, shelves: items.length ? { Artworks: items } : {} };
}

async function applePodcastFeed(query) {
  const q = String(query || "").trim();
  if (q.length < 2) throw new HttpError(400, "Enter a podcast show name.");
  const d = await cachedFetch(`https://itunes.apple.com/search?media=podcast&entity=podcast&limit=1&term=${encodeURIComponent(q)}`, {
    ttl: 1800_000, timeout: 15_000,
  });
  const show = (d.results || [])[0];
  if (!show || !show.feedUrl) throw new HttpError(404, "No public podcast RSS feed found for that show.");
  const xml = await cachedFetch(show.feedUrl, { as: "text", ttl: 900_000, timeout: 15_000 });
  const items = parseRssItems(xml, 35).map((ep) => ({
    ...ep,
    author: ep.author || show.artistName || show.collectionName || q,
    cover: ep.cover || show.artworkUrl600 || show.artworkUrl100 || null,
  }));
  return { source: "Apple Podcasts", user: show.collectionName || q, url: show.collectionViewUrl || show.feedUrl, shelves: items.length ? { Episodes: items } : {} };
}

async function itunesAudiobooks(query) {
  const q = String(query || "").trim();
  if (q.length < 2) throw new HttpError(400, "Enter an author or audiobook title.");
  const d = await cachedFetch(`https://itunes.apple.com/search?media=audiobook&limit=25&term=${encodeURIComponent(q)}`, {
    ttl: 1800_000, timeout: 15_000,
  });
  const items = (d.results || []).map((a) => ({
    title: a.collectionName || "Untitled",
    author: a.artistName || q,
    cover: (a.artworkUrl100 || "").replace("100x100bb", "400x400bb") || null,
    url: a.collectionViewUrl || "",
  }));
  return { source: "Apple Books Audio", user: q, url: `https://books.apple.com/us/search?term=${encodeURIComponent(q)}`, shelves: items.length ? { Audiobooks: items } : {} };
}

async function nprBooksFeed() {
  const xml = await cachedFetch("https://feeds.npr.org/1032/rss.xml", { as: "text", ttl: 1800_000, timeout: 15_000 });
  const items = parseRssItems(xml, 30);
  return { source: "NPR Books", user: "Latest book coverage", url: "https://www.npr.org/sections/books/", shelves: items.length ? { "Book news & reviews": items } : {} };
}

async function bbcArtsFeed() {
  const xml = await cachedFetch("https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml", { as: "text", ttl: 1800_000, timeout: 15_000 });
  const items = parseRssItems(xml, 30);
  return { source: "BBC Arts", user: "Culture & arts", url: "https://www.bbc.com/news/entertainment_and_arts", shelves: items.length ? { Stories: items } : {} };
}

async function pubmedAuthorWorks(name) {
  const q = String(name || "").trim();
  if (q.length < 2) throw new HttpError(400, "Enter a researcher name.");
  const s = await cachedFetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(q + "[Author]")}&retmax=25&retmode=json&sort=date`, {
    ttl: 1800_000, timeout: 15_000,
  });
  const ids = s.esearchresult?.idlist || [];
  if (!ids.length) return { source: "PubMed", user: q, url: `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(q + "[Author]")}`, shelves: {} };
  const sum = await cachedFetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(",")}&retmode=json`, {
    ttl: 1800_000, timeout: 15_000,
  });
  const items = ids.map((id) => sum.result?.[id]).filter(Boolean).map((p) => ({
    title: stripHtml(p.title || "Untitled"),
    author: (p.authors || []).slice(0, 3).map((a) => a.name).join(", "),
    cover: null,
    url: `https://pubmed.ncbi.nlm.nih.gov/${p.uid}/`,
  }));
  return { source: "PubMed", user: q, url: `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(q + "[Author]")}`, shelves: items.length ? { Papers: items } : {} };
}

async function europePmcAuthorWorks(name) {
  const q = String(name || "").trim();
  if (q.length < 2) throw new HttpError(400, "Enter a researcher name.");
  const d = await cachedFetch(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=AUTH:%22${encodeURIComponent(q)}%22&format=json&pageSize=25`, {
    ttl: 1800_000, timeout: 15_000,
  });
  const items = (d.resultList?.result || []).map((r) => ({
    title: r.title || "Untitled",
    author: r.authorString || q,
    cover: null,
    url: r.doi ? `https://doi.org/${encodeURIComponent(r.doi)}` : (r.pmid ? `https://europepmc.org/article/MED/${r.pmid}` : ""),
  }));
  return { source: "Europe PMC", user: q, url: `https://europepmc.org/search?query=AUTH:%22${encodeURIComponent(q)}%22`, shelves: items.length ? { Papers: items } : {} };
}

async function crossrefAuthorWorks(name) {
  const q = String(name || "").trim();
  if (q.length < 2) throw new HttpError(400, "Enter an author name.");
  const d = await cachedFetch(`https://api.crossref.org/works?query.author=${encodeURIComponent(q)}&rows=25&select=DOI,title,author,URL`, {
    ttl: 1800_000, timeout: 15_000,
  });
  const items = (d.message?.items || []).map((w) => ({
    title: (w.title || [])[0] || "Untitled",
    author: (w.author || []).slice(0, 3).map((a) => [a.given, a.family].filter(Boolean).join(" ")).join(", "),
    cover: null,
    url: w.URL || (w.DOI ? `https://doi.org/${encodeURIComponent(w.DOI)}` : ""),
  }));
  return { source: "Crossref", user: q, url: `https://search.crossref.org/?q=${encodeURIComponent(q)}`, shelves: items.length ? { Publications: items } : {} };
}

async function zenodoCreatorWorks(name) {
  const q = String(name || "").trim();
  if (q.length < 2) throw new HttpError(400, "Enter a researcher or creator name.");
  const d = await cachedFetch(`https://zenodo.org/api/records?q=${encodeURIComponent(q)}&size=24`, { ttl: 1800_000, timeout: 15_000 });
  const items = (d.hits?.hits || []).map((h) => ({
    title: h.metadata?.title || "Untitled",
    author: (h.metadata?.creators || []).slice(0, 3).map((c) => c.name).join(", "),
    cover: null,
    url: h.links?.html || h.links?.self_html || "",
  }));
  return { source: "Zenodo", user: q, url: `https://zenodo.org/search?q=${encodeURIComponent(q)}`, shelves: items.length ? { Records: items } : {} };
}

async function dblpAuthorWorks(name) {
  const q = String(name || "").trim();
  if (q.length < 2) throw new HttpError(400, "Enter a computer scientist or author name.");
  const d = await cachedFetch(`https://dblp.org/search/publ/api?q=${encodeURIComponent(q)}&format=json&h=25`, { ttl: 1800_000, timeout: 15_000 });
  const hits = d.result?.hits?.hit || [];
  const items = hits.map((h) => {
    const info = h.info || {};
    const auths = [].concat(info.authors?.author || []).map((a) => typeof a === "string" ? a : a.text).filter(Boolean).slice(0, 3).join(", ");
    return { title: stripHtml(info.title || "Untitled"), author: auths || q, cover: null, url: info.ee || info.url || "" };
  });
  return { source: "DBLP", user: q, url: `https://dblp.org/search?q=${encodeURIComponent(q)}`, shelves: items.length ? { Papers: items } : {} };
}

async function halAuthorWorks(name) {
  const q = String(name || "").trim();
  if (q.length < 2) throw new HttpError(400, "Enter a researcher name.");
  const d = await cachedFetch(`https://api.archives-ouvertes.fr/search/?q=authFullName_t:%22${encodeURIComponent(q)}%22&wt=json&rows=25&fl=title_s,authFullName_s,uri_s`, {
    ttl: 1800_000, timeout: 15_000,
  });
  const items = (d.response?.docs || []).map((x) => ({
    title: (x.title_s || [])[0] || "Untitled",
    author: (x.authFullName_s || []).slice(0, 3).join(", "),
    cover: null,
    url: x.uri_s || "",
  }));
  return { source: "HAL Open Archive", user: q, url: `https://hal.science/search/index?q=${encodeURIComponent(q)}`, shelves: items.length ? { Publications: items } : {} };
}

async function nasaMediaSearch(query) {
  const q = String(query || "").trim();
  if (q.length < 2) throw new HttpError(400, "Enter a space or mission topic.");
  const d = await cachedFetch(`https://images-api.nasa.gov/search?q=${encodeURIComponent(q)}&page_size=24`, { ttl: 1800_000, timeout: 15_000 });
  const items = (d.collection?.items || []).map((it) => {
    const meta = (it.data || [])[0] || {};
    const thumb = (it.links || []).find((l) => l.render === "image")?.href || null;
    return {
      title: meta.title || "Untitled",
      author: meta.center || meta.photographer || "NASA",
      cover: thumb,
      url: meta.nasa_id ? `https://images.nasa.gov/details/${encodeURIComponent(meta.nasa_id)}` : "",
    };
  });
  return { source: "NASA Library", user: q, url: `https://images.nasa.gov/search?q=${encodeURIComponent(q)}`, shelves: items.length ? { Media: items } : {} };
}

async function githubUserRepos(name) {
  const u = String(name || "").trim().replace(/^@/, "");
  if (!/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(u)) throw new HttpError(400, "Enter a valid GitHub username.");
  const d = await cachedFetch(`https://api.github.com/users/${encodeURIComponent(u)}/repos?sort=updated&per_page=30`, {
    ttl: 600_000, timeout: 15_000, headers: { Accept: "application/vnd.github+json", "User-Agent": "KitsuneReader/2" },
  });
  const rows = Array.isArray(d) ? d : [];
  const items = rows.map((r) => ({
    title: r.name,
    author: r.language || r.owner?.login || u,
    cover: r.owner?.avatar_url || null,
    rating: r.stargazers_count || 0,
    url: r.html_url || "",
  }));
  return { source: "GitHub Repos", user: u, url: `https://github.com/${encodeURIComponent(u)}`, shelves: items.length ? { Repositories: items } : {} };
}

async function githubUserStars(name) {
  const u = String(name || "").trim().replace(/^@/, "");
  if (!/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(u)) throw new HttpError(400, "Enter a valid GitHub username.");
  const d = await cachedFetch(`https://api.github.com/users/${encodeURIComponent(u)}/starred?per_page=30`, {
    ttl: 600_000, timeout: 15_000, headers: { Accept: "application/vnd.github+json", "User-Agent": "KitsuneReader/2" },
  });
  const rows = Array.isArray(d) ? d : [];
  const items = rows.map((r) => ({
    title: r.full_name || r.name,
    author: r.language || "",
    cover: r.owner?.avatar_url || null,
    url: r.html_url || "",
  }));
  return { source: "GitHub Stars", user: u, url: `https://github.com/${encodeURIComponent(u)}?tab=stars`, shelves: items.length ? { Starred: items } : {} };
}

async function githubUserGists(name) {
  const u = String(name || "").trim().replace(/^@/, "");
  if (!/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(u)) throw new HttpError(400, "Enter a valid GitHub username.");
  const d = await cachedFetch(`https://api.github.com/users/${encodeURIComponent(u)}/gists?per_page=30`, {
    ttl: 600_000, timeout: 15_000, headers: { Accept: "application/vnd.github+json", "User-Agent": "KitsuneReader/2" },
  });
  const rows = Array.isArray(d) ? d : [];
  const items = rows.map((g) => ({
    title: g.description || Object.keys(g.files || {})[0] || "Untitled gist",
    author: u,
    cover: g.owner?.avatar_url || null,
    url: g.html_url || "",
  }));
  return { source: "GitHub Gists", user: u, url: `https://gist.github.com/${encodeURIComponent(u)}`, shelves: items.length ? { Gists: items } : {} };
}

async function gitlabUserProjects(name) {
  const u = String(name || "").trim().replace(/^@/, "");
  if (!/^[\w.-]{2,40}$/.test(u)) throw new HttpError(400, "Enter a valid GitLab username.");
  const d = await cachedFetch(`https://gitlab.com/api/v4/users/${encodeURIComponent(u)}/projects?per_page=30&order_by=last_activity_at`, {
    ttl: 600_000, timeout: 15_000,
  });
  const rows = Array.isArray(d) ? d : [];
  const items = rows.map((p) => ({
    title: p.name_with_namespace || p.name,
    author: u,
    cover: p.avatar_url || null,
    url: p.web_url || "",
  }));
  return { source: "GitLab", user: u, url: `https://gitlab.com/${encodeURIComponent(u)}`, shelves: items.length ? { Projects: items } : {} };
}

async function lobstersUserStories(name) {
  const u = String(name || "").trim();
  if (!/^[\w-]{2,40}$/.test(u)) throw new HttpError(400, "Enter a valid Lobste.rs username.");
  const d = await cachedFetch(`https://lobste.rs/u/${encodeURIComponent(u)}.json`, { ttl: 600_000, timeout: 15_000 });
  const xml = await cachedFetch(`https://lobste.rs/u/${encodeURIComponent(u)}.rss`, { as: "text", ttl: 600_000, timeout: 15_000 }).catch(() => "");
  const items = parseRssItems(xml, 30);
  return { source: "Lobste.rs", user: d?.username || u, avatar: d?.avatar_url ? `https://lobste.rs${d.avatar_url}` : null, url: `https://lobste.rs/u/${encodeURIComponent(u)}`, shelves: items.length ? { Submissions: items } : {} };
}

async function tumblrBlogFeed(blog) {
  const b = String(blog || "").trim().replace(/^https?:\/\//i, "").replace(/\.tumblr\.com.*$/i, "").replace(/[^a-z0-9-]/gi, "");
  if (!b || b.length > 50) throw new HttpError(400, "Enter a Tumblr blog name (like staff or example.tumblr.com).");
  const xml = await cachedFetch(`https://${b}.tumblr.com/rss`, { as: "text", ttl: 600_000, timeout: 15_000 });
  const items = parseRssItems(xml, 35);
  return { source: "Tumblr", user: b, url: `https://${b}.tumblr.com/`, shelves: items.length ? { Posts: items } : {} };
}

async function wordpressSiteFeed(site) {
  const host = String(site || "").trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(host) || isPrivateHost(host)) throw new HttpError(400, "Enter a valid WordPress domain (like blog.example.com).");
  const xml = await cachedFetch(`https://${host}/feed/`, { as: "text", ttl: 600_000, timeout: 15_000 });
  const items = parseRssItems(xml, 35);
  return { source: "WordPress", user: host, url: `https://${host}/`, shelves: items.length ? { Posts: items } : {} };
}

async function hashnodeBlogFeed(site) {
  const host = String(site || "").trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
  const full = host.includes(".") ? host : `${host}.hashnode.dev`;
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(full) || isPrivateHost(full)) throw new HttpError(400, "Enter a Hashnode handle or custom domain.");
  const xml = await cachedFetch(`https://${full}/rss.xml`, { as: "text", ttl: 600_000, timeout: 15_000 });
  const items = parseRssItems(xml, 35);
  return { source: "Hashnode", user: full, url: `https://${full}/`, shelves: items.length ? { Articles: items } : {} };
}

async function youtubeChannelFeed(idOrUrl) {
  const raw = String(idOrUrl || "").trim();
  const m = raw.match(/(UC[\w-]{20,28})/);
  if (!m) throw new HttpError(400, "Enter a YouTube channel ID (starts with UC...).");
  const cid = m[1];
  const xml = await cachedFetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(cid)}`, { as: "text", ttl: 600_000, timeout: 15_000 });
  const items = parseRssItems(xml, 30);
  return { source: "YouTube", user: cid, url: `https://www.youtube.com/channel/${cid}`, shelves: items.length ? { Videos: items } : {} };
}

async function stackOverflowUser(idOrUrl) {
  const m = String(idOrUrl || "").trim().match(/(\d{1,12})/);
  if (!m) throw new HttpError(400, "Paste a Stack Overflow profile URL or numeric user ID.");
  const id = m[1];
  const d = await cachedFetch(`https://api.stackexchange.com/2.3/users/${id}/questions?order=desc&sort=votes&site=stackoverflow&pagesize=25`, {
    ttl: 900_000, timeout: 15_000,
  });
  const items = (d.items || []).map((q) => ({
    title: decodeEntities(q.title || "Untitled"),
    author: q.owner?.display_name || `User ${id}`,
    cover: q.owner?.profile_image || null,
    rating: q.score || 0,
    url: q.link || "",
  }));
  return { source: "Stack Overflow", user: items[0]?.author || `User ${id}`, url: `https://stackoverflow.com/users/${id}`, shelves: items.length ? { "Top Questions": items } : {} };
}

async function npmAuthorPackages(name) {
  const u = String(name || "").trim().replace(/^~/, "");
  if (!/^[\w.-]{2,40}$/.test(u)) throw new HttpError(400, "Enter a valid npm username.");
  const d = await cachedFetch(`https://registry.npmjs.org/-/v1/search?text=maintainer:${encodeURIComponent(u)}&size=25`, { ttl: 900_000, timeout: 15_000 });
  const items = (d.objects || []).map((o) => {
    const p = o.package || {};
    return { title: p.name || "Untitled", author: p.version ? `v${p.version}` : u, cover: null, url: p.links?.npm || `https://www.npmjs.com/package/${encodeURIComponent(p.name || "")}` };
  });
  return { source: "npm", user: u, url: `https://www.npmjs.com/~${encodeURIComponent(u)}`, shelves: items.length ? { Packages: items } : {} };
}

async function huggingfaceUserModels(name) {
  const u = String(name || "").trim().replace(/^@/, "");
  if (!/^[\w.-]{2,60}$/.test(u)) throw new HttpError(400, "Enter a Hugging Face username or org.");
  const d = await cachedFetch(`https://huggingface.co/api/models?author=${encodeURIComponent(u)}&limit=25&sort=downloads&direction=-1`, {
    ttl: 900_000, timeout: 15_000,
  });
  const rows = Array.isArray(d) ? d : [];
  const items = rows.map((m) => ({
    title: m.id || m.modelId || "Untitled",
    author: m.pipeline_tag || u,
    cover: null,
    url: `https://huggingface.co/${m.id || m.modelId}`,
  }));
  return { source: "Hugging Face", user: u, url: `https://huggingface.co/${encodeURIComponent(u)}`, shelves: items.length ? { Models: items } : {} };
}

async function webtoonSeriesFeed(idOrUrl) {
  const m = String(idOrUrl || "").trim().match(/(?:title_no=|^)(\d{2,12})(?:&|$)/i);
  if (!m) throw new HttpError(400, "Paste a WEBTOON series URL (with title_no=...) or numeric ID.");
  const id = m[1];
  const xml = await cachedFetch(`https://www.webtoons.com/en/rss?title_no=${id}`, { as: "text", ttl: 300_000, timeout: 15_000 });
  const items = parseRssItems(xml, 50);
  return { source: "WEBTOON", user: `Series #${id}`, url: `https://www.webtoons.com/episodeList?titleNo=${id}`, shelves: items.length ? { Episodes: items } : {} };
}

async function tapasSeriesFeed(idOrUrl) {
  const m = String(idOrUrl || "").trim().match(/(?:series\/|^)(\d{2,12})(?:[/?#]|$)/i);
  if (!m) throw new HttpError(400, "Paste a Tapas series URL or numeric series ID.");
  const id = m[1];
  const xml = await cachedFetch(`https://tapas.io/rss/series/${id}`, { as: "text", ttl: 300_000, timeout: 15_000 });
  const items = parseRssItems(xml, 50);
  return { source: "Tapas", user: `Series #${id}`, url: `https://tapas.io/series/${id}`, shelves: items.length ? { Episodes: items } : {} };
}

async function mangadexGroup(idOrUrl) {
  const m = String(idOrUrl || "").trim().match(/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
  if (!m) throw new HttpError(400, "Paste a public MangaDex group link or UUID.");
  const id = m[1];
  const d = await cachedFetch(`https://api.mangadex.org/manga?group=${encodeURIComponent(id)}&includes[]=cover_art&limit=50`, { ttl: 300_000, timeout: 15_000 });
  const items = (d.data || []).map((mg) => {
    const titles = mg.attributes?.title || {};
    const title = titles.en || titles["ja-ro"] || Object.values(titles)[0] || "Untitled";
    const covRel = (mg.relationships || []).find((r) => r.type === "cover_art");
    const file = covRel?.attributes?.fileName;
    return { title, author: "", cover: file ? `https://uploads.mangadex.org/covers/${mg.id}/${file}.256.jpg` : null, rating: 0, url: `https://mangadex.org/title/${mg.id}` };
  });
  return { source: "MangaDex Group", user: id.slice(0, 8), url: `https://mangadex.org/group/${id}`, shelves: items.length ? { Releases: items } : {} };
}

async function anilistFavorites(name) {
  const u = String(name || "").trim();
  if (!/^[\w-]{2,30}$/.test(u)) throw new HttpError(400, "AniList usernames are 2–30 letters, numbers, - or _.");
  const d = await anilist(`query($u:String){User(name:$u){name siteUrl favourites{manga(perPage:50){nodes{id title{romaji english} coverImage{medium} siteUrl}}}}}`, { u }, 300_000);
  const nodes = d.User?.favourites?.manga?.nodes || [];
  const items = nodes.map((m) => ({
    title: m.title?.english || m.title?.romaji || "Untitled",
    author: "",
    cover: m.coverImage?.medium || null,
    rating: 0,
    url: m.siteUrl || "",
  }));
  return { source: "AniList Favorites", user: d.User?.name || u, url: d.User?.siteUrl || "", shelves: items.length ? { Favorites: items } : {} };
}

async function gutenbergAuthor(name) {
  const q = String(name || "").trim().slice(0, 80);
  if (q.length < 2) throw new HttpError(400, "Enter an author or shelf keyword (like Dickens).");
  const d = await cachedFetch(`https://gutendex.com/books/?search=${encodeURIComponent(q)}`, { ttl: 600_000, timeout: 15_000 });
  const items = (d.results || []).slice(0, 40).map((b) => ({
    title: b.title || "Untitled",
    author: (b.authors || []).map((a) => a.name).join(", "),
    cover: b.formats?.["image/jpeg"] || null,
    rating: 0,
    url: `https://www.gutenberg.org/ebooks/${b.id}`,
  }));
  return { source: "Project Gutenberg", user: q, url: `https://www.gutenberg.org/ebooks/search/?query=${encodeURIComponent(q)}`, shelves: items.length ? { Books: items } : {} };
}

async function royalRoadFeed(idOrUrl) {
  const m = String(idOrUrl || "").trim().match(/(?:fiction\/(?:syndication\/)?|^)(\d{2,10})(?:[/?#]|$)/i);
  if (!m) throw new HttpError(400, "Paste a Royal Road fiction URL or numeric fiction ID.");
  const id = m[1];
  const xml = await cachedFetch(`https://www.royalroad.com/fiction/syndication/${id}`, { as: "text", ttl: 300_000, timeout: 15_000 });
  const items = parseRssItems(xml, 50);
  return { source: "Royal Road", user: `Fiction #${id}`, url: `https://www.royalroad.com/fiction/${id}`, shelves: items.length ? { Chapters: items } : {} };
}

async function scribbleHubFeed(idOrUrl) {
  const m = String(idOrUrl || "").trim().match(/(?:series\/|sid=|^)(\d{2,10})(?:[/?#&]|$)/i);
  if (!m) throw new HttpError(400, "Paste a Scribble Hub series URL or numeric ID.");
  const id = m[1];
  const xml = await cachedFetch(`https://www.scribblehub.com/rssfeed.php?type=series&sid=${id}`, { as: "text", ttl: 300_000, timeout: 15_000 });
  const items = parseRssItems(xml, 50);
  return { source: "Scribble Hub", user: `Series #${id}`, url: `https://www.scribblehub.com/series/${id}/`, shelves: items.length ? { Chapters: items } : {} };
}

async function ao3Bookmarks(name) {
  const u = String(name || "").trim().replace(/^@/, "");
  if (!/^[\w.-]{2,40}$/.test(u)) throw new HttpError(400, "Enter a valid AO3 username.");
  const xml = await cachedFetch(`https://archiveofourown.org/users/${encodeURIComponent(u)}/bookmarks.atom`, { as: "text", ttl: 300_000, timeout: 15_000 });
  const items = parseRssItems(xml, 40);
  return { source: "AO3 Bookmarks", user: u, url: `https://archiveofourown.org/users/${encodeURIComponent(u)}/bookmarks`, shelves: items.length ? { Bookmarks: items } : {} };
}

async function applePodcasts(term) {
  const q = String(term || "").trim().slice(0, 80);
  if (q.length < 2) throw new HttpError(400, "Enter a podcast or audiobook show name.");
  const d = await cachedFetch(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=podcast&limit=25`, { ttl: 600_000, timeout: 15_000 });
  const items = (d.results || []).map((p) => ({
    title: p.collectionName || p.trackName || "Untitled",
    author: p.artistName || "",
    cover: p.artworkUrl100 || p.artworkUrl600 || null,
    rating: 0,
    url: p.collectionViewUrl || p.feedUrl || "",
  }));
  return { source: "Apple Podcasts", user: q, url: `https://podcasts.apple.com/search?term=${encodeURIComponent(q)}`, shelves: items.length ? { Shows: items } : {} };
}

async function pubmedAuthor(name) {
  const q = String(name || "").trim().slice(0, 80);
  if (q.length < 2) throw new HttpError(400, "Enter a PubMed author name (like Fauci A).");
  const s = await cachedFetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(q + "[Author]")}&retmax=25&retmode=json`, { ttl: 600_000, timeout: 15_000 });
  const ids = s.esearchresult?.idlist || [];
  if (!ids.length) return { source: "PubMed", user: q, url: `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(q)}`, shelves: {} };
  const sum = await cachedFetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(",")}&retmode=json`, { ttl: 600_000, timeout: 15_000 });
  const items = ids.map((id) => {
    const r = sum.result?.[id];
    if (!r) return null;
    return { title: r.title || `PMID ${id}`, author: r.pubdate || "", cover: null, rating: 0, url: `https://pubmed.ncbi.nlm.nih.gov/${id}/` };
  }).filter(Boolean);
  return { source: "PubMed", user: q, url: `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(q)}`, shelves: items.length ? { Papers: items } : {} };
}

async function europePmcAuthor(name) {
  const q = String(name || "").trim().slice(0, 80);
  if (q.length < 2) throw new HttpError(400, "Enter an author name.");
  const d = await cachedFetch(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=AUTH:${encodeURIComponent(`"${q}"`)}&format=json&pageSize=30`, { ttl: 600_000, timeout: 15_000 });
  const items = (d.resultList?.result || []).map((r) => ({
    title: r.title || "Untitled",
    author: r.pubYear ? String(r.pubYear) : "",
    cover: null,
    rating: 0,
    url: r.doi ? `https://doi.org/${r.doi}` : "",
  }));
  return { source: "Europe PMC", user: q, url: `https://europepmc.org/search?query=AUTH:${encodeURIComponent(q)}`, shelves: items.length ? { Papers: items } : {} };
}

async function crossrefAuthor(name) {
  const q = String(name || "").trim().slice(0, 80);
  if (q.length < 2) throw new HttpError(400, "Enter an author name.");
  const d = await cachedFetch(`https://api.crossref.org/works?query.author=${encodeURIComponent(q)}&rows=30`, { ttl: 600_000, timeout: 15_000 });
  const items = (d.message?.items || []).map((w) => ({
    title: first(w.title) || "Untitled",
    author: w.published?.["date-parts"]?.[0]?.[0] ? String(w.published["date-parts"][0][0]) : "",
    cover: null,
    rating: 0,
    url: w.URL || (w.DOI ? `https://doi.org/${w.DOI}` : ""),
  }));
  return { source: "Crossref", user: q, url: `https://search.crossref.org/?q=${encodeURIComponent(q)}`, shelves: items.length ? { Works: items } : {} };
}

async function zenodoRecords(query) {
  const q = String(query || "").trim().slice(0, 80);
  if (q.length < 2) throw new HttpError(400, "Enter an author, community, or topic.");
  const d = await cachedFetch(`https://zenodo.org/api/records?q=${encodeURIComponent(q)}&size=30`, { ttl: 600_000, timeout: 15_000 });
  const items = (d.hits?.hits || []).map((h) => ({
    title: h.metadata?.title || "Untitled",
    author: (h.metadata?.creators || []).slice(0, 2).map((c) => c.name).join(", "),
    cover: null,
    rating: 0,
    url: h.links?.self_html || h.links?.html || "",
  }));
  return { source: "Zenodo", user: q, url: `https://zenodo.org/search?q=${encodeURIComponent(q)}`, shelves: items.length ? { Records: items } : {} };
}

async function githubStarred(name) {
  const u = String(name || "").trim().replace(/^@/, "");
  if (!/^[\w-]{1,39}$/.test(u)) throw new HttpError(400, "Enter a valid GitHub username.");
  const rows = await cachedFetch(`https://api.github.com/users/${encodeURIComponent(u)}/starred?per_page=40`, { ttl: 300_000, timeout: 15_000 });
  const items = (Array.isArray(rows) ? rows : []).map((r) => ({
    title: r.full_name || r.name || "Untitled",
    author: r.language || "",
    cover: r.owner?.avatar_url || null,
    rating: 0,
    url: r.html_url || "",
  }));
  return { source: "GitHub Stars", user: u, url: `https://github.com/${encodeURIComponent(u)}?tab=stars`, shelves: items.length ? { Starred: items } : {} };
}

async function lobstersUser(name) {
  const u = String(name || "").trim().replace(/^~/, "");
  if (!/^[\w-]{2,30}$/.test(u)) throw new HttpError(400, "Enter a valid Lobsters username.");
  const xml = await cachedFetch(`https://lobste.rs/~${encodeURIComponent(u)}.rss`, { as: "text", ttl: 300_000, timeout: 15_000 });
  const items = parseRssItems(xml, 40);
  return { source: "Lobsters", user: `~${u}`, url: `https://lobste.rs/~${encodeURIComponent(u)}`, shelves: items.length ? { Stories: items } : {} };
}

async function hashnodeBlog(blog) {
  const raw = String(blog || "").trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
  const slug = raw.replace(/\.hashnode\.dev$/i, "");
  if (!/^[\w.-]{2,60}$/.test(slug)) throw new HttpError(400, "Enter a Hashnode blog name (like engineering).");
  const host = slug.includes(".") ? slug : `${slug}.hashnode.dev`;
  if (isPrivateHost(host)) throw new HttpError(400, "Only public Hashnode blogs can be read.");
  const res = await guardedFetch(`https://${host}/rss.xml`, { accept: "application/rss+xml, application/xml, text/xml", maxBytes: 1_500_000, timeout: 12_000 });
  if (res.status >= 400) throw new HttpError(404, `Couldn't read Hashnode RSS for ${host}.`);
  const items = parseRssItems(res.buf.toString("utf8"), 40);
  return { source: "Hashnode", user: host, url: `https://${host}`, shelves: items.length ? { Posts: items } : {} };
}

async function ghostBlog(hostOrUrl) {
  const raw = String(hostOrUrl || "").trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
  if (!/^[\w.-]+\.[a-z]{2,}$/i.test(raw)) throw new HttpError(400, "Enter a public Ghost blog domain (like example.com).");
  if (isPrivateHost(raw)) throw new HttpError(400, "Only public Ghost blogs can be read.");
  const res = await guardedFetch(`https://${raw}/rss/`, { accept: "application/rss+xml, application/xml, text/xml", maxBytes: 1_500_000, timeout: 12_000 });
  if (res.status >= 400) throw new HttpError(404, `Couldn't read Ghost RSS for ${raw}.`);
  const items = parseRssItems(res.buf.toString("utf8"), 40);
  return { source: "Ghost Blog", user: raw, url: `https://${raw}`, shelves: items.length ? { Posts: items } : {} };
}

async function youtubeChannel(idOrUrl) {
  const m = String(idOrUrl || "").trim().match(/(?:channel\/|channel_id=|^)(UC[\w-]{20,26})(?:[/?#&]|$)/i);
  if (!m) throw new HttpError(400, "Paste a YouTube channel ID (starts with UC...) or /channel/UC... URL.");
  const id = m[1];
  const xml = await cachedFetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(id)}`, { as: "text", ttl: 300_000, timeout: 15_000 });
  const items = parseRssItems(xml, 30);
  return { source: "YouTube", user: id, url: `https://www.youtube.com/channel/${id}`, shelves: items.length ? { Videos: items } : {} };
}

// Standard Ebooks: carefully typeset public-domain ebooks. We read their public
// search page only; downloads stay on their site, as their robots.txt asks.
async function standardEbooks(q) {
  const p = new URLSearchParams({ "per-page": "24", page: String(Math.max(1, Number(q.page) || 1)) });
  if (q.q) p.set("query", String(q.q).slice(0, 100)); else p.set("sort", q.sort === "new" ? "newest" : "popularity");
  const html = await cachedFetch(`https://standardebooks.org/ebooks?${p}`, { as: "text", ttl: 12 * 3600_000 });
  const results = [];
  for (const block of html.split(/<li[^>]*typeof="schema:Book"/).slice(1)) {
    const path = block.match(/about="(\/ebooks\/[^"]+)"/)?.[1];
    const title = block.match(/property="schema:url"><span property="schema:name">([^<]+)/)?.[1];
    if (!path || !title) continue;
    const authors = [...block.matchAll(/property="schema:author"[\s\S]*?<span property="schema:name">([^<]+)/g)].map((m) => decodeEntities(m[1]));
    const cover = block.match(/<img[^>]+src="(\/images\/covers\/[^"]+)"/)?.[1];
    results.push({ id: path.replace(/^\/ebooks\//, ""), title: decodeEntities(title), authors, cover: cover ? "https://standardebooks.org" + cover : null, url: "https://standardebooks.org" + path });
  }
  const hasNext = /rel="next"/.test(html);
  return { results, hasNext };
}

// ---------- Library of Congress (scanned books, before 1931) ----------
async function locSearch(q) {
  const p = new URLSearchParams({ fo: "json", c: "24", sp: String(Math.max(1, Number(q.page) || 1)),
    fa: "online-format:image|access-restricted:false", dates: `1500/${PD_CUTOFF_YEAR - 1}`, at: "results,pagination" });
  if (q.q) p.set("q", String(q.q).slice(0, 120));
  const d = await cachedFetch(`https://www.loc.gov/books/?${p}`, { ttl: 12 * 3600_000, timeout: 25_000 });
  const results = (d.results || []).filter((r) => r.id && !r.access_restricted).map((r) => {
    const id = String(r.id).match(/\/item\/([^/]+)/)?.[1];
    const img = (r.image_url || [])[0] || null;
    return id && {
      id, title: decodeEntities(String(r.title || "Untitled").replace(/[,.;:\s]+$/, "")), creator: (r.contributor || [])[0] || "",
      year: yearOf(r.date), cover: img ? img.replace(/\/full\/[^/]+\//, "/full/400,/").replace(/#.*$/, "") : null,
      source: `https://www.loc.gov/item/${id}/`, subjects: (r.subject || []).slice(0, 4),
    };
  }).filter(Boolean);
  return { results, hasNext: !!d.pagination?.next, count: d.pagination?.of || results.length };
}

async function locItem(id) {
  if (!/^[\w.-]+$/.test(id)) throw new HttpError(400, "That isn't a Library of Congress item id.");
  const d = await cachedFetch(`https://www.loc.gov/item/${id}/?fo=json&at=item,resources`, { ttl: 24 * 3600_000, timeout: 30_000 });
  const res = (d.resources || []).find((r) => r.files?.length) || {};
  // Each page lists several sizes; build a IIIF URL at reading size from any of them.
  const pages = (res.files || []).map((variants) => {
    const v = variants.find((x) => /image-services\/iiif/.test(x.url || "")) || variants.find((x) => /jpe?g/.test(x.mimetype || ""));
    return v?.url ? v.url.replace(/\/full\/[^/]+\/0\/default\.jpg.*/, "/full/1400,/0/default.jpg") : null;
  }).filter(Boolean);
  if (!pages.length) throw new HttpError(422, "This Library of Congress item has no page images Kitsune can show.");
  const it = d.item || {};
  const year = yearOf(it.date);
  return {
    id, title: decodeEntities(String(it.title || "Untitled").replace(/[,.;:\s]+$/, "")), creator: (it.contributors || it.contributor_names || [])[0] || "",
    year, publicDomain: !!year && year < PD_CUTOFF_YEAR, pages, description: stripHtml(first(it.summary) || first(it.description) || "").slice(0, 1200),
    source: `https://www.loc.gov/item/${id}/`, rights: stripHtml(first(it.rights_advisory) || first(it.rights) || "").slice(0, 300),
  };
}

// Open Library "public scan" works point at several Internet Archive copies;
// return the first one that is freely readable (not borrow-only).
async function openLibraryScan(idsParam) {
  const ids = String(idsParam || "").split(",").map((s) => s.trim()).filter((s) => /^[\w.-]+$/.test(s)).slice(0, 8);
  for (const id of ids) {
    try { const it = await iaItem(id); return { id: it.id }; } catch {}
  }
  throw new HttpError(404, "None of this book's scans are free to read online. Open it on Open Library to borrow it instead.");
}

// RSS/Atom feeds for custom sources. Many feeds don't allow browser requests, so
// this fetches them, but only feeds: public http(s) hosts, XML replies, 1.5 MB max.
function isPrivateHost(host) {
  host = host.toLowerCase().replace(/^\[|\]$/g, "");
  if (/^(localhost|.*\.local|.*\.internal|.*\.localhost|metadata\.google\.internal)$/.test(host)) return true;
  if (host.startsWith("::ffff:")) return isPrivateHost(host.slice(7));
  if (/^(127\.|10\.|0\.|169\.254\.|192\.168\.|22[4-9]\.|2[3-5]\d\.)/.test(host)) return true;
  const m172 = host.match(/^172\.(\d+)\./); if (m172 && +m172[1] >= 16 && +m172[1] <= 31) return true;
  const m100 = host.match(/^100\.(\d+)\./); if (m100 && +m100[1] >= 64 && +m100[1] <= 127) return true;
  const m198 = host.match(/^198\.(\d+)\./); if (m198 && (+m198[1] === 18 || +m198[1] === 19)) return true;
  if (/^(::1?|fc|fd|fe[89ab])/.test(host) || /^\d+$/.test(host)) return true;
  return false;
}
async function feed(urlStr, as = "xml") {
  let u;
  try { u = new URL(String(urlStr || "")); } catch { throw new HttpError(400, "Give the full link, starting with https://"); }
  if (!/^https?:$/.test(u.protocol) || isPrivateHost(u.hostname) || (u.port && !["80", "443", ""].includes(u.port))) throw new HttpError(400, "Only public http(s) links can be loaded.");
  if (as === "json") {
    // Search APIs for custom sources that don't allow browser requests. JSON replies only, 2 MB max.
    const r = await guardedFetch(u.href, { accept: "application/json", maxBytes: 2_000_000, timeout: 15_000 });
    if (r.status >= 400) throw new HttpError(502, `${u.hostname} answered ${r.status}.`);
    const body = r.buf.toString("utf8").slice(0, 2_000_000);
    try { JSON.parse(body); } catch { throw new HttpError(415, "That link didn't return JSON."); }
    return { status: 200, type: "application/json; charset=utf-8", body, cache: "public, max-age=300, s-maxage=600" };
  }
  const res = await guardedFetch(u.href, { accept: "application/rss+xml, application/atom+xml, application/xml, text/xml", maxBytes: 1_500_000, timeout: 15_000 });
  if (res.status >= 400) throw new HttpError(502, `${u.hostname} answered ${res.status}.`);
  const text = res.buf.toString("utf8").slice(0, 1_500_000);
  const type = res.type || "";
  if (!/xml|rss|atom/i.test(type) && !/^\s*(<\?xml|<rss|<feed)/i.test(text)) throw new HttpError(415, "That link isn't an RSS or Atom feed.");
  return { status: 200, type: "application/xml; charset=utf-8", body: text, cache: "public, max-age=600, s-maxage=900" };
}

// ---------- the in-app browser ----------
// Pages are fetched here and rendered by Kitsune itself, without their scripts. Every hop of a redirect, and every
// address a name resolves to, is checked, so a page can't steer the server into a private network.
const BROWSER_UA = "Mozilla/5.0 (compatible; KitsuneReader/2.0; +reading app)";
const CHROME_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
const MOBILE_UA = "Mozilla/5.0 (compatible; KitsuneReader/2.0; Mobile; +reading app)";
// Cookies you allowed for a site only ever go to that site (or its own subdomains).
const MULTI_PSL = /^(co|com|org|net|edu|gov|ac)\.[a-z]{2}$|^(github\.io|gitlab\.io|vercel\.app|netlify\.app|herokuapp\.com|appspot\.com|pages\.dev)$/i;
const regDomain = (h) => { const p = h.toLowerCase().split("."); return p.length >= 3 && MULTI_PSL.test(p.slice(-2).join(".")) ? p.slice(-3).join(".") : p.slice(-2).join("."); };
const sameSite = (a, b) => regDomain(a) === regDomain(b);
async function safeUrl(raw) {
  let u;
  try { u = new URL(String(raw || "")); } catch { throw new HttpError(400, "That isn't a web address."); }
  if (!/^https?:$/.test(u.protocol)) throw new HttpError(400, "Only http and https pages can be opened.");
  if (u.port && !["80", "443"].includes(u.port)) throw new HttpError(400, "Kitsune only opens pages on the standard web ports.");
  if (u.username || u.password) throw new HttpError(400, "Links with passwords in them can't be opened.");
  if (isPrivateHost(u.hostname)) throw new HttpError(400, "That address is on a private network.");
  try {
    const { lookup } = await import("node:dns/promises");
    const addrs = await lookup(u.hostname.replace(/^\[|\]$/g, ""), { all: true });
    if (!addrs.length || addrs.some((a) => isPrivateHost(a.address) || /^(::ffff:)?(127|10|0|169\.254|192\.168)\./.test(a.address) || /^::ffff:172\.(1[6-9]|2\d|3[01])\./.test(a.address))) throw new HttpError(400, "That address is on a private network.");
  } catch (e) { if (e instanceof HttpError) throw e; throw new HttpError(502, `Couldn't find ${u.hostname}.`); }
  return u;
}
async function guardedFetch(raw, { accept = "*/*", maxBytes = 3_000_000, timeout = 15_000, method = "GET", body = null, contentType = "", cookie = "", ua = "", referer = "", headers: extra = null, truncate = false } = {}) {
  let u = await safeUrl(raw), res;
  const firstHost = u.hostname, setCookies = [], more = safeHeaders(extra); let altUa = false;
  for (let hop = 0; hop < 6; hop++) {
    const first = hop === 0, m = first ? method : method === "HEAD" ? "HEAD" : "GET"; // after a redirect, a plain GET, like browsers do
    const sendBody = first && body != null && !/^(GET|HEAD)$/.test(m);
    const headers = { "User-Agent": altUa || ua === "chrome" ? CHROME_UA : ua === "mobile" ? MOBILE_UA : BROWSER_UA, Accept: accept, "Accept-Language": reqLang(), ...(sendBody && contentType ? { "Content-Type": contentType } : {}), ...(cookie && sameSite(u.hostname, firstHost) ? { Cookie: cookie } : {}), ...(referer && /^https?:/.test(referer) ? { Referer: referer } : {}), ...(first ? more : {}) };
    for (const k of Object.keys(headers)) { const l = k.toLowerCase(); if (l !== k) { if (!(l in headers)) headers[l] = headers[k]; delete headers[k]; } } // one value per header; the page's own wins
    if (!sendBody) delete headers["content-type"];
    for (let tries = 0; ; tries++) {
      try { res = await fetch(u, { method: m, body: sendBody ? body : undefined, redirect: "manual", headers, signal: AbortSignal.timeout(timeout) }); }
      catch { if (m === "GET" && tries < 1) { await new Promise((r) => setTimeout(r, 400)); continue; } throw new HttpError(502, `Couldn't reach ${u.hostname}.`); }
      // some sites turn away anything that calls itself an app: once, try again as an ordinary browser
      if (m === "GET" && [403, 406].includes(res.status) && !altUa && !res.headers.get("cf-mitigated") && !more["user-agent"] && !more["User-Agent"]) { altUa = true; headers["user-agent"] = CHROME_UA; try { await res.body?.cancel(); } catch {} continue; }
      if (m === "GET" && res.status === 429 && tries < 1 && Number(res.headers.get("retry-after") || 99) <= 3) { try { await res.body?.cancel(); } catch {} await new Promise((r) => setTimeout(r, Number(res.headers.get("retry-after")) * 1000 + 200)); continue; }
      if (m === "GET" && [502, 503, 504].includes(res.status) && tries < 1 && !res.headers.get("cf-mitigated")) { try { await res.body?.cancel(); } catch {} await new Promise((r) => setTimeout(r, 700)); continue; }
      break;
    }
    for (const c of res.headers.getSetCookie?.() || []) setCookies.push({ host: u.hostname, raw: c.slice(0, 4096) });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      let nextHref;
      try { nextHref = new URL(res.headers.get("location"), u).href; } catch { throw new HttpError(502, "Invalid redirect URL."); }
      u = await safeUrl(nextHref);
      continue;
    }
    break;
  }
  if (res.status >= 300 && res.status < 400 && res.status !== 304) throw new HttpError(502, "Too many redirects.");
  const len = Number(res.headers.get("content-length") || 0);
  if (len > maxBytes && !truncate) throw new HttpError(413, `That's too big to open here (${Math.round(len / 1e6)} MB).`);
  const reader = res.body?.getReader(); const chunks = []; let got = 0, truncated = false;
  if (reader) for (;;) { const { done, value } = await reader.read(); if (done) break; got += value.length; if (got > maxBytes) { reader.cancel().catch(() => {}); if (truncate) { truncated = true; break; } throw new HttpError(413, "That's too big to open here."); } chunks.push(value); }
  return { url: u.href, status: res.status, type: res.headers.get("content-type") || "", buf: Buffer.concat(chunks), headers: res.headers, setCookies, truncated };
}
const FILE_TYPES = /(epub|pdf|zip|cbz|cbr|x-cbr|comicbook|octet-stream|image\/|audio\/|video\/)/i;
// the web's real label spellings (WHATWG aliases plus the ones old pages use), so TextDecoder never sees a name it can't read
const CS_ALIAS = { gb2312: "gbk", gb_2312: "gbk", "gb2312-80": "gbk", "gbk-0": "gbk", cp936: "gbk", ms936: "gbk", "ks_c_5601-1987": "euc-kr", ksc5601: "euc-kr", ksx1001: "euc-kr", cp949: "euc-kr", "windows-949": "euc-kr", "x-euc-kr": "euc-kr", "euc_kr": "euc-kr", "big5-hkscs": "big5", "cn-big5": "big5", "ms-big5": "big5", cp950: "big5", "x-x-big5": "big5", "x-big5": "big5", "sjis": "shift_jis", "x-sjis": "shift_jis", "shift-jis": "shift_jis", "csshiftjis": "shift_jis", "ms_kanji": "shift_jis", "windows-31j": "shift_jis", cp932: "shift_jis", "eucjp": "euc-jp", "x-euc-jp": "euc-jp", "euc_jp": "euc-jp", "iso-2022-jp": "iso-2022-jp", "windows-1250": "windows-1250", "windows-1252": "windows-1252", "cp1252": "windows-1252", "latin1": "windows-1252", l1: "windows-1252", "iso8859-1": "windows-1252", "iso-8859-1": "windows-1252", "iso88592": "iso-8859-2", "iso-8859-15": "iso-8859-15", "koi8": "koi8-r", "windows-1251": "windows-1251", "cp1251": "windows-1251", "x-cp1251": "windows-1251", "windows-874": "windows-874", "tis-620": "windows-874", "macintosh": "macintosh", "x-mac-roman": "macintosh", "us-ascii": "windows-1252", "ascii": "windows-1252", "utf8": "utf-8" };
const csLabel = (raw) => { const k = String(raw || "").trim().toLowerCase().replace(/["']/g, "").replace(/\s+/g, ""); return CS_ALIAS[k] || CS_ALIAS[k.replace(/-/g, "")] || k; };
function decodeHtml(buf, type) {
  if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) return new TextDecoder("utf-8").decode(buf);
  if (buf[0] === 0xff && buf[1] === 0xfe) return new TextDecoder("utf-16le").decode(buf);
  if (buf[0] === 0xfe && buf[1] === 0xff) return new TextDecoder("utf-16be").decode(buf);
  let cs = (type.match(/charset=["']?([\w:.-]+)/i) || [])[1];
  // a page's own <meta charset> can sit deep in a heavy <head>; the old 4 KB window missed them
  if (!cs) { const head = buf.subarray(0, 65536).toString("latin1"); cs = (head.match(/<meta[^>]+charset=["']?([\w:.-]+)/i) || head.match(/<\?xml[^>]+encoding=["']([\w:.-]+)/i) || [])[1]; }
  if (cs) cs = csLabel(cs);
  // a server that says UTF-8 for text that isn't: trust the page's own declaration (or Windows-1252, the web's old default)
  if (!cs || /^utf-?8$/i.test(cs)) { try { return new TextDecoder("utf-8", { fatal: true }).decode(buf); } catch { const head = buf.subarray(0, 65536).toString("latin1"); const own = (head.match(/<meta[^>]+charset=["']?([\w:.-]+)/i) || [])[1]; cs = own && !/^utf-?8$/i.test(own) ? csLabel(own) : "windows-1252"; } }
  for (const c of [cs, "windows-1252", "iso-8859-1"]) { if (!c) continue; try { return new TextDecoder(c.toLowerCase()).decode(buf); } catch {} }
  return new TextDecoder("utf-8").decode(buf);
}
async function browsePage(raw, cookie = "", ua = "") {
  const slow = /(^|\.)archive\.org$/.test((() => { try { return new URL(raw).hostname; } catch { return ""; } })());
  const r = await guardedFetch(raw, { accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.5", timeout: slow ? 35_000 : 15_000, cookie, ua, maxBytes: 4_000_000, truncate: true });
  const ctype = r.type.split(";")[0].trim().toLowerCase();
  const sc = { ctype, ...(r.setCookies.length ? { setCookies: r.setCookies } : {}), ...(r.headers.get("refresh") ? { refresh: r.headers.get("refresh").slice(0, 500) } : {}) };
  const name = decodeURIComponent(new URL(r.url).pathname.split("/").pop() || "");
  const head = r.buf.subarray(0, 600).toString("latin1").trimStart().toLowerCase(), looksHtml = /^(<!doctype html|<html|<head|<body|<!--)/.test(head);
  if (looksHtml && /octet-stream|^$|binary/.test(r.type.split(";")[0].trim() || "")) r.type = "text/html";
  if (FILE_TYPES.test(r.type) || /\.(epub|pdf|cbz|cbr|zip|mobi|azw3?)$/i.test(name)) return { ...sc, url: r.url, status: r.status, file: { type: r.type.split(";")[0], size: r.buf.length, name: name || new URL(r.url).hostname } };
  if (/json/.test(r.type)) return { ...sc, url: r.url, status: r.status, text: r.buf.toString("utf8").slice(0, 400_000), kind: "json" };
  if (/^text\/(?!html|xml|plain|markdown)|^application\/(x-)?(javascript|ecmascript|yaml|toml|sql|x-sh|x-ndjson|ics)/.test(ctype)) return { ...sc, url: r.url, status: r.status, text: decodeHtml(r.buf, r.type).slice(0, 2_000_000), kind: "text" };
  if (/text\/plain|text\/markdown/.test(r.type)) return { ...sc, url: r.url, status: r.status, text: decodeHtml(r.buf, r.type), kind: "text" };
  if (/xml|rss|atom/.test(r.type) && !/html/.test(r.type)) return { ...sc, url: r.url, status: r.status, text: decodeHtml(r.buf, r.type), kind: "xml" };
  let html = decodeHtml(r.buf, r.type), final = r;
  // a thin page that says it is a robot check or needs a script: ask once more as an ordinary browser, keep whichever is fuller
  if (ua !== "chrome" && html.length < 6000 && /(are you a (robot|human)|captcha|access denied|bot detect|unusual traffic|checking your browser|enable javascript|request blocked|pardon our interruption)/i.test(html)) {
    try { const r2 = await guardedFetch(raw, { accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.5", timeout: 15_000, cookie, ua: "chrome", maxBytes: 4_000_000, truncate: true }); const h2 = decodeHtml(r2.buf, r2.type); if (h2.length > html.length * 2 && !/text\/(plain|css)/.test(r2.type)) { html = h2; final = r2; } } catch {}
  }
  return { ...sc, url: final.url, status: final.status, html, kind: "html", ...(final.truncated ? { truncated: true } : {}) };
}
async function browseImg(raw, ref = "") {
  const r = await guardedFetch(raw, { accept: "image/avif,image/webp,image/*,*/*;q=0.5", maxBytes: 4_000_000, referer: ref });
  if (!/^image\//i.test(r.type)) throw new HttpError(415, "That isn't a picture.");
  return { status: 200, type: r.type, body: r.buf, cache: "public, max-age=86400", headers: { "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox" } };
}
async function browseCss(raw) {
  const r = await guardedFetch(raw, { accept: "text/css,*/*;q=0.1", maxBytes: 900_000 });
  return { status: 200, type: "text/css; charset=utf-8", body: decodeHtml(r.buf, r.type), cache: "public, max-age=3600, s-maxage=86400" };
}
// Live mode: the page with its scripts, served sandboxed. The Content-Security-Policy sandbox header seals it even if
// this address were opened on its own, so it can never reach Kitsune's origin, storage or cookies.
const TRACKER_HOSTS = /(^|\.)(google-analytics\.com|googletagmanager\.com|doubleclick\.net|googlesyndication\.com|googleadservices\.com|facebook\.net|hotjar\.com|clarity\.ms|segment\.(com|io)|mixpanel\.com|amplitude\.com|fullstory\.com|nr-data\.net|newrelic\.com|scorecardresearch\.com|quantserve\.com|chartbeat\.(com|net)|parsely\.com|taboola\.com|outbrain\.com|criteo\.(com|net)|adnxs\.com|amazon-adsystem\.com|pubmatic\.com|rubiconproject\.com|moatads\.com|ads-twitter\.com|licdn\.com|bat\.bing\.com|mxpnl\.com|cloudflareinsights\.com|plausible\.io|matomo\.cloud)$/i;
const INLINE_TRACKING = /googletagmanager|google-analytics\.com|gtag\(|fbq\(|connect\.facebook\.net|hotjar|_paq\.push|clarity\.ms|mixpanel|amplitude\.getInstance|_hsq|plausible\(/;
// The helper is written straight into the page (a sealed page may not fetch anything from Kitsune's own address).
let SHIM_TEXT = null;
async function shimText() {
  if (SHIM_TEXT != null) return SHIM_TEXT;
  try { const { readFile } = await import("node:fs/promises"); SHIM_TEXT = (await readFile(new URL("../public/js/live-shim.js", import.meta.url), "utf8")).replace(/<\//g, "<\\/"); }
  catch { SHIM_TEXT = ""; }
  return SHIM_TEXT;
}
async function browseLive(raw, origin = "", cookie = "", user = { scripts: [], styles: [] }, opts = {}) {
  const post = opts.method === "POST";
  const r = await guardedFetch(raw, { accept: "text/html,application/xhtml+xml", cookie, ua: opts.ua, method: post ? "POST" : "GET", body: post ? opts.body : null, contentType: opts.ctype || "" });
  if (!/html/i.test(r.type) && !/^\s*</.test(r.buf.subarray(0, 200).toString())) throw new HttpError(415, "Only web pages can run live.");
  let html = decodeHtml(r.buf, r.type), blocked = 0;
  html = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (m, attrs, body) => {
    const src = attrs.match(/\bsrc\s*=\s*["']?([^"'\s>]+)/i)?.[1];
    if (src) { try { if (TRACKER_HOSTS.test(new URL(src, r.url).hostname)) { blocked++; return ""; } } catch {} return m; }
    if (INLINE_TRACKING.test(body)) { blocked++; return ""; }
    return m;
  });
  html = html.replace(/<meta[^>]+http-equiv=["']?(content-security-policy|refresh)["']?[^>]*>/gi, "").replace(/<base\b[^>]*>/gi, "");
  html = html.replace(/<link\b[^>]*>/gi, (t) => t.replace(/\sintegrity\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i, "")).replace(/<style[^>]*id=["']?anti-?clickjack["']?[^>]*>[\s\S]*?<\/style>/gi, "");
  const page = new URL(r.url), sameSite = (u) => { try { const x = new URL(u, r.url); return x.protocol === "https:" && (x.hostname === page.hostname || regDomain(x.hostname) === regDomain(page.hostname)); } catch { return false; } };
  let relayed = 0;
  if (origin && page.protocol === "https:") {
    const rewrite = async (tag, attr) => {
      const re = new RegExp(`(\\b${attr}\\s*=\\s*)(["']?)([^"'\\s>]+)\\2`, "i"), m = tag.match(re);
      if (!m || !sameSite(m[3])) return tag;
      relayed++;
      return tag.replace(re, `$1"${(await relayUrl(origin, new URL(m[3].replace(/&amp;/g, "&"), r.url).href)).replace(/"/g, "&quot;")}"`);
    };
    const swaps = [];
    html.replace(/<script\b[^>]*\btype\s*=\s*["']?module["']?[^>]*>/gi, (t) => { swaps.push([t, "src"]); return t; });
    html.replace(/<link\b[^>]*\brel\s*=\s*["']?(modulepreload|stylesheet|preload)["']?[^>]*>/gi, (t, rel) => { if (rel.toLowerCase() !== "preload" || /\bas\s*=\s*["']?(font|script|style)/i.test(t)) swaps.push([t, "href"]); return t; });
    for (const [t, a] of swaps) { const n = await rewrite(t, a); if (n !== t) html = html.split(t).join(n); }
    // inline <style> blocks: fonts through the relay
    const styles = []; html.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (m, c) => { if (/@font-face|url\(/i.test(c)) styles.push([m, c]); return m; });
    for (const [m, c] of styles) html = html.split(m).join(m.replace(c, await relayCss(c, r.url, origin)));
    const more = [];
    html.replace(/<(img|script|source|video|audio|link|iframe)\b[^>]*>/gi, (t, tag) => {
      const attr = /^link$/i.test(tag) ? "href" : "src", m = t.match(new RegExp(`\\b${attr}\\s*=\\s*["']?([^"'\\s>]+)`, "i"));
      if (!m || /^iframe$/i.test(tag) && !/^http:/i.test(m[1])) return t;
      let abs; try { abs = new URL(m[1].replace(/&amp;/g, "&"), r.url).href; } catch { return t; }
      if (/^http:/.test(abs) && !/^iframe$/i.test(tag) || (/\bcrossorigin\b/i.test(t) && sameSite(abs))) more.push([t, m[1], abs]);
      return t;
    });
    html = await (async () => {
      const frames = []; html.replace(/<iframe\b[^>]*\bsrc\s*=\s*["']?([^"'\s>]+)[^>]*>/gi, (t, src) => { frames.push([t, src]); return t; });
      for (const [t, src] of frames.slice(0, 8)) { let abs; try { abs = new URL(src.replace(/&amp;/g, "&"), r.url).href; } catch { continue; } if (!/^https?:/.test(abs) || !sameSite(abs)) continue; html = html.split(t).join(t.split(src).join(`${origin}/api/browse/live?url=${encodeURIComponent(abs)}`)); }
      return html;
    })();
    for (const [t, raw, abs] of more) { const n = t.split(raw).join(await relayUrl(origin, abs)); if (n !== t) { html = html.split(t).join(n); relayed++; } }
  }
  const importMap = origin && page.protocol === "https:" ? `<script type="importmap">${JSON.stringify({ imports: { [page.origin + "/"]: (await relayUrl(origin, page.origin + "/")) } })}</script>` : "";
  const esc2 = (x) => x.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  // the helper gets Kitsune's full address: browsers look ahead for <base>, so a relative one would point at the site
  const code = await shimText();
  const relayPrefix = origin && page.protocol === "https:" ? (await relayUrl(origin, page.origin + "/")).replace(/\/$/, "") : "";
  const store = opts.storage ? `data-storage="${Buffer.from(String(opts.storage)).toString("base64")}"` : "";
  const ck = `${store} data-trk="${esc2(TRACKER_HOSTS.source)}" data-relay="${esc2(relayPrefix)}" data-relayed="${relayed}" data-cookie="${esc2(cookie.split("; ").filter(Boolean).join("; "))}" data-setcookies="${r.setCookies.length ? Buffer.from(JSON.stringify(r.setCookies)).toString("base64") : ""}"`;
  const helper = code ? `<script ${ck} data-real="${esc2(r.url)}" data-blocked="${blocked}">${code}</script>` : `<script src="${esc2(origin)}/js/live-shim.js" data-real="${esc2(r.url)}" data-blocked="${blocked}"></script>`;
  const inject = `${helper}<base href="${esc2(r.url)}"><meta name="referrer" content="no-referrer">${importMap}`;
  // your userscripts and styles, after the helper (which provides their GM_* functions)
  const safe = (x) => String(x).replace(/<\//g, "<\\/");
  const userCode = (user.styles || []).map((c) => `<style data-kb-userstyle>${String(c).replace(/<\/style/gi, "<\\/style")}</style>`).join("") + (user.scripts || []).map((c) => `<script data-kb-userscript>${safe(c)}</script>`).join("");
  html = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (h) => h + inject + userCode) : inject + userCode + html;
  return { status: 200, type: "text/html; charset=utf-8", body: html, cache: "no-store",
    headers: { "Content-Security-Policy": "sandbox allow-scripts allow-modals allow-pointer-lock", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff" } };
}

// ---------- the asset relay for live pages ----------
// A sealed page can't load a site's ES modules or web fonts from the site itself (both need CORS), so it loads them
// from here. Addresses are signed per site and per day, so the relay only works for pages Kitsune itself served.
import { randomBytes } from "node:crypto";
const RELAY_SECRET = process.env.KB_SECRET || randomBytes(32).toString("hex");
if (!process.env.KB_SECRET && process.env.VERCEL) {
  console.warn("[kitsune] KB_SECRET is not set; ephemeral relay secret may fail across serverless instances.");
}
async function relaySig(host, day = Math.floor(Date.now() / 86_400_000)) {
  const { createHmac } = await import("node:crypto");
  return createHmac("sha256", RELAY_SECRET).update(host.toLowerCase() + ":" + day).digest("hex").slice(0, 20);
}
async function relayUrl(origin, abs) {
  const u = new URL(abs), seg = (u.protocol === "http:" ? "_http_" : "") + u.hostname;
  return `${origin}/api/browse/x/${await relaySig(seg)}/${seg}${u.pathname}${u.search}`;
}
const RELAY_TYPES = /javascript|ecmascript|css|json|wasm|font|woff|ttf|otf|opentype|image\/|svg|text\/plain|octet-stream/i;
async function browseRelay(parts, q, origin) {
  const [, , sig, host, ...path] = parts;
  const day = Math.floor(Date.now() / 86_400_000);
  if (!host || !(sig === (await relaySig(host, day)) || sig === (await relaySig(host, day - 1)))) throw new HttpError(403, "That relay link has expired.");
  const qs = new URLSearchParams(q).toString();
  const plain = host.startsWith("_http_"), realHost = plain ? host.slice(6) : host;
  const target = `${plain ? "http" : "https"}://${realHost}/${path.map(encodeURIComponent).join("/")}${qs ? "?" + qs : ""}`;
  const r = await guardedFetch(target, { maxBytes: 4_000_000, timeout: 20_000 });
  const type = r.type || "application/octet-stream";
  if (/text\/html/i.test(type) || !RELAY_TYPES.test(type)) throw new HttpError(415, "The relay only carries scripts, styles, fonts and images.");
  let body = r.buf;
  // stylesheets: fonts and nested stylesheets come through the relay too
  if (/css/i.test(type)) body = Buffer.from(await relayCss(decodeHtml(r.buf, type), r.url, origin));
  return { status: r.status >= 400 ? r.status : 200, type, body, cache: "public, max-age=3600, s-maxage=86400",
    headers: { "Access-Control-Allow-Origin": "*", "Cross-Origin-Resource-Policy": "cross-origin", "X-Content-Type-Options": "nosniff", ...(/svg/i.test(type) ? { "Content-Security-Policy": "sandbox; default-src 'none'" } : {}) } };
}
async function relayCss(css, base, origin) {
  const jobs = [];
  css.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)|@import\s+["']([^"']+)["']/gi, (m, q, u1, u2) => { jobs.push(u1 || u2); return m; });
  const map = new Map();
  for (const u of new Set(jobs)) { if (/^(data|blob|#)/i.test(u)) continue; try { const abs = new URL(u, base).href; if (/^https:/.test(abs)) map.set(u, await relayUrl(origin, abs)); } catch {} }
  return css.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi, (m, q, u) => (map.has(u) ? `url("${map.get(u)}")` : m)).replace(/@import\s+["']([^"']+)["']/gi, (m, u) => (map.has(u) ? `@import "${map.get(u)}"` : m));
}

// Live mode's data requests: whatever the page asked for, exactly as the site sent it (reads only).
const PASS_RES = /^(content-language|content-disposition|etag|last-modified|link|location|cache-control|expires|retry-after|www-authenticate|content-range|accept-ranges|x-(?!frame|xss|content-type-options|powered|kb-)[\w-]{1,60})$/i;
async function browseRaw(raw, { method = "GET", body = null, contentType = "", cookie = "", ua = "", headers = null, referer = "" } = {}) {
  if (body && body.length > 1_800_000) throw new HttpError(413, "That request is too big for live mode."); // the page's own requests stay small
  const r = await guardedFetch(raw, { maxBytes: 4_000_000, timeout: 20_000, method, body, contentType, cookie, ua, headers, referer });
  const keep = {}; let size = 0;
  for (const [k, v] of r.headers) { if (!PASS_RES.test(k)) continue; const val = String(v).slice(0, 2000); if ((size += k.length + val.length) > 6000) break; keep[k] = val; }
  return { status: r.status >= 200 && r.status < 600 ? r.status : 502, type: r.type || "application/octet-stream", body: method === "HEAD" ? Buffer.alloc(0) : r.buf, cache: cookie || headers ? "private, no-store" : "private, max-age=60",
    headers: { ...(r.setCookies.length ? { "X-KB-Set-Cookie": Buffer.from(JSON.stringify(r.setCookies)).toString("base64") } : {}), "X-KB-Headers": Buffer.from(JSON.stringify(keep)).toString("base64") } };
}
async function browseFile(raw) {
  const r = await guardedFetch(raw, { maxBytes: 4_200_000, timeout: 25_000 });
  const rawName = new URL(r.url).pathname.split("/").pop() || "file";
  let name = rawName;
  try { name = decodeURIComponent(rawName); } catch {}
  return { status: 200, type: r.type || "application/octet-stream", body: r.buf, cache: "private, max-age=600", headers: { "Content-Disposition": `inline; filename="${name.replace(/[^\w.-]/g, "_")}"`, "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "sandbox; default-src 'none'" } };
}

// Previews for embeds and links: the provider's own oEmbed answer when it has one, else the page's
// oEmbed link or its Open Graph tags. Everything goes through the same guarded fetch as the browser.
const OEMBED = [
  [/^(www\.|m\.)?(youtube\.com|youtu\.be)$/, (u) => `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(u)}`],
  [/^(www\.|player\.)?vimeo\.com$/, (u) => `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(u)}`],
  [/^(www\.|m\.)?soundcloud\.com$/, (u) => `https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(u)}`],
  [/^open\.spotify\.com$/, (u) => `https://open.spotify.com/oembed?url=${encodeURIComponent(u)}`],
  [/^(www\.|mobile\.)?(twitter\.com|x\.com)$/, (u) => `https://publish.twitter.com/oembed?omit_script=1&dnt=true&url=${encodeURIComponent(u)}`],
  [/^bsky\.app$/, (u) => `https://embed.bsky.app/oembed?url=${encodeURIComponent(u)}`],
  [/^(www\.)?tiktok\.com$/, (u) => `https://www.tiktok.com/oembed?url=${encodeURIComponent(u)}`],
  [/^(www\.)?flickr\.com$|^flic\.kr$/, (u) => `https://www.flickr.com/services/oembed/?format=json&url=${encodeURIComponent(u)}`],
  [/^(www\.)?reddit\.com$/, (u) => `https://www.reddit.com/oembed?url=${encodeURIComponent(u)}`],
];
const metaAttr = (html, keys) => {
  for (const k of keys) {
    const m = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${k}["'][^>]*content=["']([^"']+)["']`, "i")) || html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${k}["']`, "i"));
    if (m) return decodeEntities(m[1]).trim();
  }
  return "";
};
const plainText = (html) => decodeEntities(String(html || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n").replace(/<[^>]+>/g, "")).replace(/\n{3,}/g, "\n\n").trim();
// Titles where an accented letter was saved as its code ("Invasiu00f3n") get the letter back.
const unmangle = (t) => t.replace(/(?<=[A-Za-z])u00([c-f][0-9a-f])/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
function fromOembed(o, url) {
  const text = o.type === "rich" || /twitter|bluesky|mastodon|reddit/i.test(o.provider_name || "") ? plainText(o.html).replace(/\s*pic\.twitter\.com\/\S+/g, "").replace(/^Post by @\S+.*$/s, "").slice(0, 600) : "";
  const iframe = String(o.html || "").match(/<iframe[^>]+src=["']([^"']+)["']/i)?.[1] || "";
  const bsky = String(o.html || "").match(/data-bluesky-uri=["']at:\/\/([^/]+)\/app\.bsky\.feed\.post\/([^"']+)["']/i);
  return { url, via: "oembed", type: o.type || "link", provider: o.provider_name || "", title: unmangle(decodeEntities(o.title || "")), author: unmangle(decodeEntities(o.author_name || "")), authorUrl: o.author_url || "",
    thumb: o.thumbnail_url || (o.type === "photo" ? o.url : "") || "", width: Number(o.width) || 0, height: Number(o.height) || 0, text,
    embed: iframe ? decodeEntities(iframe) : bsky ? `https://embed.bsky.app/embed/${bsky[1]}/app.bsky.feed.post/${bsky[2]}` : "" };
}
async function browsePreview(raw) {
  const u = await safeUrl(raw), h = u.hostname.toLowerCase();
  const key = "pv:" + u.href, hit = memo.get(key);
  if (hit && hit.exp > Date.now()) return hit.val;
  let val = null;
  const known = OEMBED.find(([re]) => re.test(h));
  const tryOembed = async (endpoint) => { const r = await guardedFetch(endpoint, { accept: "application/json", maxBytes: 400_000, timeout: 10_000 }); if (r.status >= 400) return null; return fromOembed(JSON.parse(r.buf.toString("utf8")), u.href); };
  if (known) { try { val = await tryOembed(known[1](u.href)); } catch {} }
  // Wikipedia articles: the official summary, with the lead picture
  const wp = !val && h.match(/^([a-z-]+)\.(?:m\.)?wikipedia\.org$/) && u.pathname.match(/^\/wiki\/([^:]+)$/);
  if (wp) {
    try {
      const r = await guardedFetch(`https://${h.split(".")[0]}.wikipedia.org/api/rest_v1/page/summary/${wp[1]}`, { accept: "application/json", maxBytes: 200_000 });
      const d = JSON.parse(r.buf.toString("utf8"));
      if (d.title) val = { url: u.href, via: "wikipedia", type: "link", provider: "Wikipedia", title: d.title, author: d.description || "", text: (d.extract || "").slice(0, 400), thumb: d.thumbnail?.source || "", embed: "", width: 0, height: 0 };
    } catch {}
  }
  // Mastodon and other fediverse servers answer at /api/oembed on their own host
  if (!val && /^\/@[\w.]+\/\d+/.test(u.pathname)) { try { val = await tryOembed(`https://${u.host}/api/oembed?url=${encodeURIComponent(u.href)}`); } catch {} }
  if (!val) {
    const r = await guardedFetch(u.href, { accept: "text/html", maxBytes: 1_200_000, timeout: 12_000 });
    const html = decodeHtml(r.buf, r.type).slice(0, 600_000);
    const disc = html.match(/<link[^>]+type=["']application\/json\+oembed["'][^>]*>/i)?.[0]?.match(/href=["']([^"']+)["']/i)?.[1];
    if (disc) { try { val = await tryOembed(new URL(decodeEntities(disc), r.url).href); } catch {} }
    if (!val) {
      const img = metaAttr(html, ["og:image", "og:image:url", "twitter:image", "twitter:image:src"]);
      const video = metaAttr(html, ["og:video:secure_url", "og:video:url", "og:video", "twitter:player"]);
      const safeAbs = (x) => { if (!x) return ""; try { return new URL(x, r.url).href; } catch { return ""; } };
      val = { url: r.url, via: "meta", type: video ? "video" : "link", provider: metaAttr(html, ["og:site_name", "application-name"]) || new URL(r.url).hostname.replace(/^www\./, ""),
        title: metaAttr(html, ["og:title", "twitter:title"]) || decodeEntities((html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] || "").trim()),
        author: metaAttr(html, ["author", "article:author", "twitter:creator"]), text: metaAttr(html, ["og:description", "twitter:description", "description"]).slice(0, 400),
        thumb: safeAbs(img), embed: /^https:/.test(video) && !/\.(mp4|webm|m3u8)(\?|$)/i.test(video) ? video : "", media: /\.(mp4|webm)(\?|$)/i.test(video) ? safeAbs(video) : "", width: 0, height: 0 };
    }
  }
  memo.set(key, { exp: Date.now() + 6 * 3600_000, val });
  return val;
}

// ---------- open comics ----------
// xkcd (CC BY-NC 2.5): its JSON API doesn't allow browser requests, so Kitsune passes it along.
async function xkcdComic(n) {
  const url = n === "latest" ? "https://xkcd.com/info.0.json" : `https://xkcd.com/${Number(n)}/info.0.json`;
  if (n !== "latest" && !(Number(n) > 0)) throw new HttpError(400, "Give a comic number.");
  if (Number(n) === 404) return { num: 404, title: "404", safe_title: "Not Found", alt: "There is no comic 404. That's the joke.", img: "", year: "2008", month: "4", day: "1" };
  const d = await cachedFetch(url, { ttl: n === "latest" ? 20 * 60_000 : 7 * 86400_000 });
  return { num: d.num, title: decodeEntities(d.safe_title || d.title || ""), alt: decodeEntities(d.alt || ""), img: d.img, date: `${d.year}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`, link: `https://xkcd.com/${d.num}/`, transcript: d.transcript || "" };
}
// Every comic's number, title and date, from xkcd's own archive page, for browsing and search.
async function xkcdArchive() {
  const html = await cachedFetch("https://xkcd.com/archive/", { as: "text", ttl: 6 * 3600_000 });
  const out = [];
  for (const m of html.matchAll(/<a href="\/(\d+)\/" title="(\d{4}-\d{1,2}-\d{1,2})">([^<]*)<\/a>/g)) out.push({ num: Number(m[1]), date: m[2], title: decodeEntities(m[3]) });
  return { count: out.length, comics: out };
}
// Pepper&Carrot by David Revoy (CC BY 4.0): every episode, in every language it's been translated into.
const PC = "https://www.peppercarrot.com/0_sources/";
async function pepperEpisodes() {
  const [eps, langs] = await Promise.all([cachedFetch(PC + "episodes.json", { ttl: 12 * 3600_000 }), cachedFetch(PC + "langs.json", { ttl: 24 * 3600_000 })]);
  return {
    langs: Object.entries(langs).map(([k, v]) => ({ code: k, name: v.name, local: v.local_name || v.name })).sort((a, b) => a.name.localeCompare(b.name)),
    episodes: eps.map((e, i) => {
      const n = String(i + 1).padStart(2, "0");
      return { n: i + 1, slug: e.name, title: e.name.replace(/^ep\d+_/, "").replace(/-/g, " "), pages: e.total_pages, langs: e.translated_languages || [],
        cover: `${PC}${e.name}/low-res/gfx-only/gfx_Pepper-and-Carrot_by-David-Revoy_E${n}.jpg` };
    }),
  };
}
// One episode's pages in a language. A few episodes end with a near-empty credits image, which is left out.
async function pepperEpisode(num, lang) {
  const { episodes } = await pepperEpisodes();
  const e = episodes.find((x) => x.n === Number(num));
  if (!e) throw new HttpError(404, "No such episode.");
  const lg = e.langs.includes(lang) ? lang : "en";
  const n = String(e.n).padStart(2, "0");
  const url = (p, res = "low-res") => `${PC}${e.slug}/${res}/${lg}_Pepper-and-Carrot_by-David-Revoy_E${n}P${String(p).padStart(2, "0")}.jpg`;
  const key = "pc:" + e.n + ":" + lg, hit = memo.get(key);
  if (hit && hit.exp > Date.now()) return hit.val;
  const checks = await Promise.all(Array.from({ length: e.pages }, (_, i) => i + 1).map(async (p) => {
    try { const r = await fetch(url(p), { method: "HEAD", headers: { "User-Agent": UA }, signal: AbortSignal.timeout(8000) }); const len = Number(r.headers.get("content-length") || 99999); return r.ok && len > 4000 ? p : null; }
    catch { return p; }
  }));
  const pages = checks.filter(Boolean);
  const val = { n: e.n, title: e.title, lang: lg, header: url(0), pages: pages.map((p) => url(p)), hires: pages.map((p) => url(p, "hi-res")), link: `https://www.peppercarrot.com/${lg}/webcomic/${e.slug}.html`,
    credit: "Pepper&Carrot by David Revoy, www.peppercarrot.com. Licensed CC BY 4.0." };
  memo.set(key, { exp: Date.now() + 24 * 3600_000, val });
  return val;
}

// ---------- DOAB (Directory of Open Access Books) & arXiv ----------
async function doabSearch(q) {
  const term = String(q.q || "").trim() || "history";
  const page = Math.max(1, Number(q.page) || 1);
  const limit = 24;
  const offset = (page - 1) * limit;
  const url = `https://directory.doabooks.org/rest/search?query=${encodeURIComponent(term)}&expand=metadata,bitstreams&limit=${limit}&offset=${offset}`;
  const raw = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 20_000 });
  const list = Array.isArray(raw) ? raw : [];
  const meta = (item, key) => (item.metadata || []).filter((m) => m.key === key).map((m) => m.value).filter(Boolean);
  const results = list.map((b) => {
    const title = meta(b, "dc.title")[0] || b.name || "Untitled";
    const authors = [...meta(b, "dc.contributor.author"), ...meta(b, "dc.contributor.editor")].slice(0, 4);
    const year = (meta(b, "dc.date.issued")[0] || "").slice(0, 4);
    const publisher = meta(b, "publisher.name")[0] || meta(b, "dc.publisher")[0] || "";
    const language = meta(b, "dc.language")[0] || "";
    const license = meta(b, "dc.rights")[0] || meta(b, "oapen.relation.isbn")[0] ? meta(b, "dc.rights")[0] || "Open Access" : "Open Access";
    const abstract = stripHtml(meta(b, "dc.description.abstract")[0] || "");
    const handle = b.handle ? `https://directory.doabooks.org/handle/${b.handle}` : "";
    const downloads = (b.bitstreams || []).filter((bs) => bs.retrieveLink).map((bs) => ({
      name: bs.name || bs.format || "Download",
      format: /epub/i.test(bs.mimeType || bs.name || "") ? "EPUB" : /pdf/i.test(bs.mimeType || bs.name || "") ? "PDF" : "File",
      url: bs.retrieveLink.startsWith("http") ? bs.retrieveLink : `https://directory.doabooks.org${bs.retrieveLink}`,
    }));
    const extLinks = meta(b, "dc.identifier.uri").filter((u) => /^https?:\/\//.test(u)).slice(0, 2);
    return { id: b.id || b.uuid || b.handle || title, title, authors, year, publisher, language, license, abstract: abstract.slice(0, 320), handle: handle || extLinks[0] || "", downloads };
  });
  return { count: results.length, hasNext: results.length === limit, results };
}

async function oapenSearch(q) {
  const term = String(q.q || "").trim() || "history";
  const page = Math.max(1, Number(q.page) || 1);
  const limit = 24;
  const offset = (page - 1) * limit;
  const raw = await cachedFetch(`https://library.oapen.org/rest/search?query=${encodeURIComponent(term)}&expand=metadata,bitstreams&limit=${limit}&offset=${offset}`, { ttl: 6 * 3600_000, timeout: 20_000 });
  const list = Array.isArray(raw) ? raw : raw?.records || raw?.items || raw?._embedded?.searchResult || [];
  const meta = (item, key) => (item.metadata || []).filter((m) => m.key === key).map((m) => m.value).filter(Boolean);
  const results = list.map((b) => {
    const title = meta(b, "dc.title")[0] || b.name || "Untitled";
    const authors = [...meta(b, "dc.contributor.author"), ...meta(b, "dc.contributor.editor")].slice(0, 4);
    const year = (meta(b, "dc.date.issued")[0] || "").slice(0, 4);
    const publisher = meta(b, "dc.publisher")[0] || meta(b, "publisher.name")[0] || "";
    const language = meta(b, "dc.language")[0] || "";
    const license = meta(b, "dc.rights")[0] || "Open Access";
    const abstract = stripHtml(meta(b, "dc.description.abstract")[0] || "");
    const handleValue = b.handle || b.uuid || b.id || "";
    const handle = /^https?:\/\//.test(handleValue) ? handleValue : handleValue ? `https://library.oapen.org/handle/${handleValue}` : "";
    const downloads = (b.bitstreams || []).filter((bs) => bs.retrieveLink).map((bs) => ({
      format: /epub/i.test(bs.mimeType || bs.name || "") ? "EPUB" : /pdf/i.test(bs.mimeType || bs.name || "") ? "PDF" : "File",
      url: /^https?:\/\//.test(bs.retrieveLink) ? bs.retrieveLink : `https://library.oapen.org${bs.retrieveLink}`,
    }));
    return { title, authors, year, publisher, language, license, abstract: abstract.slice(0, 320), handle, downloads };
  });
  return { count: results.length, hasNext: results.length === limit, results };
}

async function arxivSearch(q) {
  const term = String(q.q || "").trim();
  const cat = String(q.cat || "").trim();
  const page = Math.max(1, Number(q.page) || 1);
  const maxResults = 24;
  const start = (page - 1) * maxResults;
  const queryParts = [];
  if (term) queryParts.push(`all:${term}`);
  if (cat) queryParts.push(`cat:${cat}`);
  if (!queryParts.length) queryParts.push("cat:cs.CL");
  const searchQuery = queryParts.join(" AND ");
  const url = `https://export.arxiv.org/api/query?search_query=${encodeURIComponent(searchQuery)}&start=${start}&max_results=${maxResults}&sortBy=${term ? "relevance" : "submittedDate"}&sortOrder=descending`;
  const xml = await cachedFetch(url, { as: "text", ttl: 3600_000, timeout: 20_000 });
  const total = Number(xml.match(/<opensearch:totalResults[^>]*>(\d+)<\/opensearch:totalResults>/)?.[1] || 0);
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
  const results = entries.map((e) => {
    const tag = (name) => decodeEntities((e.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)<\\/${name}>`))?.[1] || "").replace(/\s+/g, " ").trim());
    const rawId = tag("id");
    const arxivId = rawId.replace(/^https?:\/\/arxiv\.org\/abs\//, "").replace(/v\d+$/, "");
    const authors = [...e.matchAll(/<author>\s*<name>([^<]+)<\/name>/g)].map((m) => decodeEntities(m[1].trim())).slice(0, 5);
    const categories = [...e.matchAll(/<category[^>]+term="([^"]+)"/g)].map((m) => m[1]).slice(0, 4);
    const published = tag("published").slice(0, 10);
    return {
      id: arxivId,
      title: tag("title"),
      authors,
      published,
      summary: tag("summary").slice(0, 420),
      categories,
      abs: `https://arxiv.org/abs/${arxivId}`,
      pdf: `https://arxiv.org/pdf/${arxivId}`,
      html: `https://arxiv.org/html/${arxivId}`,
    };
  });
  return { count: total || results.length, hasNext: start + results.length < total, results };
}

async function arxivHtml(id) {
  const key = String(id || "").trim();
  if (!/^(?:\d{4}\.\d{4,5}|[a-z-]+(?:\.[A-Z]{2})?\/\d{7})(?:v\d+)?$/i.test(key)) throw new HttpError(400, "Give a valid arXiv paper identifier.");
  let lastStatus = 404;
  for (const host of ["https://arxiv.org/html/", "https://ar5iv.labs.arxiv.org/html/"]) {
    try {
      const r = await guardedFetch(host + encodeURIComponent(key), { accept: "text/html", maxBytes: 1_500_000, timeout: 20_000 });
      if (r.status >= 400) { lastStatus = r.status; continue; }
      const body = r.buf.toString("utf8");
      if (!/html/i.test(r.type || "") || !/<(?:!doctype\s+html|html|body)\b/i.test(body)) { lastStatus = 415; continue; }
      return { status: 200, type: "text/html; charset=utf-8", body, cache: "public, max-age=86400, s-maxage=86400", headers: { "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox" } };
    } catch { /* Try the alternate HTML renderer. */ }
  }
  throw new HttpError(lastStatus === 404 ? 404 : 502, "HTML full text is unavailable for this arXiv paper.");
}

async function newspapersSearch(q) {
  const term = String(q.q || "").trim() || "moon";
  const page = Math.max(1, Number(q.page) || 1);
  const url = `https://chroniclingamerica.loc.gov/search/pages/results/?andtext=${encodeURIComponent(term)}&format=json&page=${page}&rows=20`;
  const d = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 20_000 });
  const items = Array.isArray(d?.items) ? d.items : [];
  const results = items.map((x) => {
    const id = String(x.id || "").replace(/^\/|\/$/g, "");
    const base = id ? `https://chroniclingamerica.loc.gov/${id}` : (x.url || "").replace(/\.json$/, "");
    const rawDate = String(x.date || "");
    const date = rawDate.length === 8 ? `${rawDate.slice(0, 4)}-${rawDate.slice(4, 6)}-${rawDate.slice(6, 8)}` : rawDate;
    return {
      id: id || base,
      title: x.title_normal || x.title || "Historic Newspaper",
      date,
      state: (x.state || [])[0] || "",
      city: (x.city || [])[0] || "",
      page: x.sequence || 1,
      ocr: stripHtml(x.ocr_eng || "").slice(0, 4000),
      snippet: stripHtml(x.ocr_eng || "").slice(0, 260),
      pdf: base ? `${base}.pdf` : "",
      url: base ? `${base}/` : "",
      thumb: base ? `${base}/thumbnail.jpg` : "",
    };
  });
  return { count: Number(d?.totalItems || results.length), hasNext: (d?.endIndex || 0) < (d?.totalItems || 0), results };
}

async function europePmcSearch(q) {
  const term = String(q.q || "").trim() || "folklore";
  const page = Math.max(1, Number(q.page) || 1);
  const url = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(`${term} AND OPEN_ACCESS:y`)}&format=json&resultType=core&pageSize=24&page=${page}`;
  const d = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 20_000 });
  const list = d?.resultList?.result || [];
  const results = list.map((r) => {
    const pmcid = r.pmcid || "";
    const fullTextUrl = pmcid ? `https://europepmc.org/article/PMC/${pmcid}` : (r.doi ? `https://doi.org/${r.doi}` : "");
    const pdfUrl = pmcid ? `https://europepmc.org/backend/ptpmcrender.fcgi?accid=${pmcid}&blobtype=pdf` : "";
    return {
      id: r.id || pmcid || r.title,
      pmcid,
      title: decodeEntities(r.title || "Untitled"),
      authors: r.authorString ? r.authorString.split(",").map((s) => s.trim()).slice(0, 4) : [],
      journal: r.journalTitle || "",
      year: r.pubYear || "",
      abstract: stripHtml(r.abstractText || "").slice(0, 380),
      fullTextUrl,
      pdfUrl,
    };
  });
  const total = Number(d?.hitCount || results.length);
  return { count: total, hasNext: page * 24 < total, results };
}

async function halSearch(q) {
  const term = String(q.q || "").trim() || "folklore";
  const page = Math.max(1, Number(q.page) || 1);
  const rows = 24;
  const start = (page - 1) * rows;
  const url = `https://api.archives-ouvertes.fr/search/?q=${encodeURIComponent(term)}&fq=submitType_s:file&fl=docid,title_s,authFullName_s,producedDateY_i,abstract_s,fileMain_s,uri_s,language_s&rows=${rows}&start=${start}&wt=json`;
  const d = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 20_000 });
  const docs = d?.response?.docs || [];
  const total = Number(d?.response?.numFound || docs.length);
  const results = docs.map((x) => ({
    id: String(x.docid || x.uri_s || ""),
    title: Array.isArray(x.title_s) ? x.title_s[0] : (x.title_s || "Untitled"),
    authors: Array.isArray(x.authFullName_s) ? x.authFullName_s.slice(0, 4) : [],
    year: x.producedDateY_i || "",
    language: Array.isArray(x.language_s) ? x.language_s[0] : (x.language_s || ""),
    abstract: stripHtml(Array.isArray(x.abstract_s) ? x.abstract_s[0] : (x.abstract_s || "")).slice(0, 380),
    pdfUrl: x.fileMain_s || "",
    url: x.uri_s || "",
  }));
  return { count: total, hasNext: start + results.length < total, results };
}

async function bookshelfSearch(q) {
  const term = String(q.q || "").trim() || "genetics";
  const page = Math.max(1, Number(q.page) || 1);
  const retmax = 24;
  const retstart = (page - 1) * retmax;
  const sUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=books&term=${encodeURIComponent(term)}&retmode=json&retmax=${retmax}&retstart=${retstart}`;
  const s = await cachedFetch(sUrl, { ttl: 6 * 3600_000, timeout: 20_000 });
  const ids = s?.esearchresult?.idlist || [];
  const total = Number(s?.esearchresult?.count || ids.length);
  if (!ids.length) return { count: 0, hasNext: false, results: [] };
  const sumUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=books&id=${ids.join(",")}&retmode=json`;
  const sum = await cachedFetch(sumUrl, { ttl: 6 * 3600_000, timeout: 20_000 });
  const res = sum?.result || {};
  const results = ids.map((id) => {
    const b = res[id];
    if (!b) return null;
    const acc = b.rid || b.book || id;
    return {
      id: acc,
      title: decodeEntities(b.title || "Untitled"),
      authors: (b.authors || []).map((a) => a.name).filter(Boolean).slice(0, 4),
      publisher: b.publisher || "NCBI Bookshelf",
      year: (b.pubdate || "").slice(0, 4),
      url: `https://www.ncbi.nlm.nih.gov/books/${encodeURIComponent(acc)}/`,
    };
  }).filter(Boolean);
  return { count: total, hasNext: retstart + results.length < total, results };
}

async function crossrefBooksSearch(q) {
  const term = String(q.q || "").trim() || "folklore";
  const page = Math.max(1, Number(q.page) || 1);
  const rows = 24;
  const offset = (page - 1) * rows;
  const url = `https://api.crossref.org/works?query=${encodeURIComponent(term)}&filter=type:book,type:monograph,type:edited-book&rows=${rows}&offset=${offset}`;
  const d = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 20_000 });
  const items = d?.message?.items || [];
  const total = Number(d?.message?.["total-results"] || items.length);
  const results = items.map((w) => ({
    id: w.DOI || w.URL || "",
    title: decodeEntities((w.title || [])[0] || "Untitled"),
    authors: (w.author || []).map((a) => [a.given, a.family].filter(Boolean).join(" ")).filter(Boolean).slice(0, 4),
    publisher: w.publisher || "",
    year: String(w.published?.["date-parts"]?.[0]?.[0] || ""),
    url: w.URL || (w.DOI ? `https://doi.org/${w.DOI}` : ""),
  }));
  return { count: total, hasNext: offset + results.length < total, results };
}

async function plosSearch(q) {
  const term = String(q.q || "").trim() || "folklore";
  const page = Math.max(1, Number(q.page) || 1);
  const rows = 24;
  const start = (page - 1) * rows;
  const url = `https://api.plos.org/search?q=everything:${encodeURIComponent(term)}&fq=doc_type:full&fl=id,title_display,author_display,publication_date,abstract,journal&rows=${rows}&start=${start}&wt=json`;
  const d = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 20_000 });
  const resp = d?.response || {};
  const docs = resp.docs || [];
  const total = Number(resp.numFound || docs.length);
  const results = docs.map((x) => {
    const doi = x.id || "";
    const abs = Array.isArray(x.abstract) ? x.abstract.join(" ") : (x.abstract || "");
    return {
      id: doi,
      title: decodeEntities(x.title_display || "Untitled"),
      authors: Array.isArray(x.author_display) ? x.author_display.slice(0, 4) : [],
      journal: x.journal || "PLOS",
      year: String(x.publication_date || "").slice(0, 4),
      abstract: stripHtml(abs).slice(0, 380),
      url: doi ? `https://journals.plos.org/plosone/article?id=${encodeURIComponent(doi)}` : "",
      pdfUrl: doi ? `https://journals.plos.org/plosone/article/file?id=${encodeURIComponent(doi)}&type=printable` : "",
    };
  });
  return { count: total, hasNext: start + results.length < total, results };
}

async function semanticScholarSearch(q) {
  const term = String(q.q || "").trim() || "folklore";
  const page = Math.max(1, Number(q.page) || 1);
  const limit = 24;
  const offset = (page - 1) * limit;
  const url = `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(term)}&openAccessPdf&fields=title,authors,year,abstract,openAccessPdf,url,citationCount&limit=${limit}&offset=${offset}`;
  const d = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 20_000 });
  const list = d?.data || [];
  const total = Number(d?.total || list.length);
  const results = list.map((p) => ({
    id: p.paperId || p.title,
    title: p.title || "Untitled",
    authors: (p.authors || []).map((a) => a.name).filter(Boolean).slice(0, 4),
    year: p.year ? String(p.year) : "",
    citations: p.citationCount || 0,
    abstract: stripHtml(p.abstract || "").slice(0, 380),
    pdfUrl: p.openAccessPdf?.url || "",
    url: p.url || "",
  }));
  return { count: total, hasNext: offset + results.length < total, results };
}

async function otrSearch(q) {
  const term = String(q.q || "").trim();
  const page = Math.max(1, Number(q.page) || 1);
  const rows = 24;
  const base = "collection:(oldtimeradio OR audio_bookspoetry) AND mediatype:audio";
  const query = term ? `${base} AND (${term})` : base;
  const url = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(query)}&fl[]=identifier,title,creator,date,description,downloads&sort[]=downloads+desc&rows=${rows}&page=${page}&output=json`;
  const d = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 20_000 });
  const docs = d?.response?.docs || [];
  const total = Number(d?.response?.numFound || docs.length);
  const results = docs.map((x) => ({
    id: x.identifier,
    title: Array.isArray(x.title) ? x.title[0] : (x.title || x.identifier),
    creator: Array.isArray(x.creator) ? x.creator[0] : (x.creator || "Internet Archive"),
    year: String(x.date || "").slice(0, 4),
    cover: `https://archive.org/services/img/${encodeURIComponent(x.identifier)}`,
    url: `https://archive.org/details/${encodeURIComponent(x.identifier)}`,
  }));
  return { count: total, hasNext: page * rows < total, results };
}

// ---------- Direct Built-In Sources Expansion (12 new CORS-free server endpoints) ----------
async function openalexSearch(q) {
  const term = String(q.q || "literature").trim();
  const page = Math.max(1, Number(q.page) || 1);
  const url = `https://api.openalex.org/works?search=${encodeURIComponent(term)}&per-page=24&page=${page}`;
  const d = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 15_000 });
  const list = d?.results || [];
  const total = Number(d?.meta?.count || list.length);
  return {
    count: total, hasNext: page * 24 < total,
    results: list.map((w) => ({
      id: w.id, title: w.title || "Untitled",
      authors: (w.authorships || []).map((a) => a.author?.display_name).filter(Boolean).slice(0, 4),
      year: w.publication_year ? String(w.publication_year) : "",
      citations: w.cited_by_count || 0,
      pdfUrl: w.open_access?.oa_url || "",
      url: w.doi || w.id || "",
    })),
  };
}

async function pubmedSearch(q) {
  const term = String(q.q || "memory").trim();
  const page = Math.max(1, Number(q.page) || 1);
  const retstart = (page - 1) * 20;
  const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(term)}&retmode=json&retmax=20&retstart=${retstart}`;
  const s = await cachedFetch(searchUrl, { ttl: 6 * 3600_000, timeout: 15_000 });
  const ids = s?.esearchresult?.idlist || [];
  const total = Number(s?.esearchresult?.count || ids.length);
  if (!ids.length) return { count: 0, hasNext: false, results: [] };
  const sumUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(",")}&retmode=json`;
  const d = await cachedFetch(sumUrl, { ttl: 6 * 3600_000, timeout: 15_000 });
  const res = d?.result || {};
  return {
    count: total, hasNext: retstart + ids.length < total,
    results: ids.map((id) => {
      const r = res[id] || {};
      return {
        id, title: stripHtml(r.title || "Untitled"),
        authors: (r.authors || []).map((a) => a.name).filter(Boolean).slice(0, 4),
        year: String(r.pubdate || "").slice(0, 4),
        journal: r.fulljournalname || r.source || "",
        url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
      };
    }),
  };
}

async function zenodoSearch(q) {
  const term = String(q.q || "history").trim();
  const page = Math.max(1, Number(q.page) || 1);
  const url = `https://zenodo.org/api/records?q=${encodeURIComponent(term)}&size=24&page=${page}`;
  const d = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 15_000 });
  const hits = d?.hits?.hits || [];
  const total = Number(d?.hits?.total || hits.length);
  return {
    count: total, hasNext: page * 24 < total,
    results: hits.map((h) => ({
      id: String(h.id), title: h.metadata?.title || "Untitled",
      authors: (h.metadata?.creators || []).map((c) => c.name).filter(Boolean).slice(0, 4),
      year: String(h.metadata?.publication_date || "").slice(0, 4),
      kind: h.metadata?.resource_type?.type || "",
      url: h.links?.html || `https://zenodo.org/records/${h.id}`,
    })),
  };
}

async function openlibrarySearch(q) {
  const term = String(q.q || "folklore").trim();
  const page = Math.max(1, Number(q.page) || 1);
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(term)}&page=${page}&limit=24`;
  const d = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 15_000 });
  const docs = d?.docs || [];
  const total = Number(d?.numFound || docs.length);
  return {
    count: total, hasNext: page * 24 < total,
    results: docs.map((x) => ({
      id: x.key, title: x.title || "Untitled",
      authors: (x.author_name || []).slice(0, 4),
      year: x.first_publish_year ? String(x.first_publish_year) : "",
      cover: x.cover_i ? `https://covers.openlibrary.org/b/id/${x.cover_i}-M.jpg` : null,
      url: x.key ? `https://openlibrary.org${x.key}` : "",
    })),
  };
}

async function poetrySearch(q) {
  const term = String(q.q || "Moon").trim();
  const url = `https://poetrydb.org/title/${encodeURIComponent(term)}`;
  const d = await cachedFetch(url, { ttl: 12 * 3600_000, timeout: 15_000 });
  const list = Array.isArray(d) ? d.slice(0, 24) : [];
  return {
    count: list.length, hasNext: false,
    results: list.map((p, i) => ({
      id: `${p.author || "poem"}-${i}`, title: p.title || "Untitled",
      author: p.author || "", linecount: p.linecount || "",
      preview: (p.lines || []).slice(0, 4).join(" / "),
    })),
  };
}

async function nasaSearch(q) {
  const term = String(q.q || "nebula").trim();
  const page = Math.max(1, Number(q.page) || 1);
  const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(term)}&media_type=image&page=${page}`;
  const d = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 15_000 });
  const items = (d?.collection?.items || []).slice(0, 24);
  const total = Number(d?.collection?.metadata?.total_hits || items.length);
  return {
    count: total, hasNext: page * 24 < total,
    results: items.map((it) => {
      const m = it.data?.[0] || {};
      const img = it.links?.[0]?.href || null;
      return {
        id: m.nasa_id || m.title, title: m.title || "Untitled",
        center: m.center || "", year: String(m.date_created || "").slice(0, 4),
        cover: img, image: img,
        url: m.nasa_id ? `https://images.nasa.gov/details/${encodeURIComponent(m.nasa_id)}` : "",
      };
    }),
  };
}

async function smithsonianSearch(q) {
  const term = String(q.q || "botanical").trim();
  const key = process.env.SMITHSONIAN_API_KEY || "DEMO_KEY";
  const url = `https://api.si.edu/openaccess/api/v1.0/search?api_key=${encodeURIComponent(key)}&q=${encodeURIComponent(term)}&rows=24`;
  const d = await cachedFetch(url, { ttl: 12 * 3600_000, timeout: 15_000 });
  const rows = d?.response?.rows || [];
  const total = Number(d?.response?.rowCount || rows.length);
  return {
    count: total, hasNext: rows.length >= 24,
    results: rows.map((r) => ({
      id: r.id, title: r.title || "Untitled",
      provider: r.content?.descriptiveNonRepeating?.data_source || "Smithsonian",
      url: r.content?.descriptiveNonRepeating?.record_link || "",
    })),
  };
}

async function biorxivSearch(q) {
  const term = String(q.q || "neuroscience").trim();
  const page = Math.max(1, Number(q.page) || 1);
  const query = `(${term}) AND (SRC:PPR)`;
  const url = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(query)}&format=json&pageSize=24&page=${page}`;
  const d = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 15_000 });
  const list = d?.resultList?.result || [];
  const total = Number(d?.hitCount || list.length);
  return {
    count: total, hasNext: page * 24 < total,
    results: list.map((p) => ({
      id: p.id || p.doi || p.title, title: p.title || "Untitled",
      author: p.authorString || "", year: String(p.pubYear || ""),
      url: p.doi ? `https://doi.org/${p.doi}` : `https://europepmc.org/article/PPR/${p.id}`,
    })),
  };
}

async function rfcSearch(q) {
  const term = String(q.q || "http").trim();
  const url = `https://datatracker.ietf.org/api/v1/doc/document/?type=rfc&title__icontains=${encodeURIComponent(term)}&limit=24&format=json`;
  const d = await cachedFetch(url, { ttl: 12 * 3600_000, timeout: 15_000 });
  const list = d?.objects || [];
  const total = Number(d?.meta?.total_count || list.length);
  return {
    count: total, hasNext: !!d?.meta?.next,
    results: list.map((r) => ({
      id: r.name, title: r.title || r.name,
      year: String(r.time || "").slice(0, 4),
      url: `https://www.rfc-editor.org/rfc/${r.name}.html`,
    })),
  };
}

async function poetryRandom(q) {
  const count = Math.max(1, Math.min(20, Number(q.count) || 8));
  const d = await cachedFetch(`https://poetrydb.org/random/${count}`, { ttl: 1800_000, timeout: 15_000 });
  const list = Array.isArray(d) ? d : [];
  return {
    count: list.length,
    results: list.map((p, i) => ({
      id: `poem-${i}`, title: p.title || "Untitled", author: p.author || "",
      linecount: p.linecount || String((p.lines || []).length),
      text: (p.lines || []).join("\n"),
      readable: true,
    })),
  };
}

// ---------- Direct In-App Source Connectors (keyless public APIs) ----------

async function europeanaSearch(q) {
  const term = String(q.q || "japanese woodblock print").trim();
  const page = Math.max(1, Number(q.page) || 1);
  const rows = 24;
  const start = (page - 1) * rows + 1;
  const wskey = process.env.EUROPEANA_API_KEY || "api2demo";
  const url = `https://api.europeana.eu/record/v2/search.json?wskey=${encodeURIComponent(wskey)}&query=${encodeURIComponent(term)}&reusability=open&media=true&profile=minimal&rows=${rows}&start=${start}`;
  const d = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 18_000 });
  const items = d?.items || [];
  const total = Number(d?.totalResults || items.length);
  return {
    count: total, hasNext: start + rows <= total,
    results: items.map((x) => ({
      id: x.id,
      title: (x.title || [])[0] || "Untitled",
      author: (x.dcCreator || [])[0] || "",
      year: (x.year || [])[0] || "",
      cover: (x.edmPreview || [])[0] || null,
      image: (x.edmPreview || [])[0] || null,
      provider: (x.dataProvider || [])[0] || "Europeana",
      url: x.guid || "",
    })),
  };
}

async function wikisourceSearch(q) {
  const term = String(q.q || "Japanese fairy tales").trim();
  const page = Math.max(1, Number(q.page) || 1);
  const offset = (page - 1) * 24;
  const url = `https://en.wikisource.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(term)}&srnamespace=0&srlimit=24&sroffset=${offset}&format=json`;
  const d = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 15_000 });
  const list = d?.query?.search || [];
  const total = Number(d?.query?.searchinfo?.totalhits || list.length);
  return {
    count: total, hasNext: offset + list.length < total,
    results: list.map((x) => ({
      id: x.title,
      title: x.title,
      snippet: stripHtml(x.snippet || "").slice(0, 220),
      url: `https://en.wikisource.org/wiki/${encodeURIComponent(String(x.title).replace(/ /g, "_"))}`,
    })),
  };
}

async function wikisourceText(title) {
  const clean = String(title || "").trim().slice(0, 200);
  if (!clean) throw new HttpError(400, "Missing Wikisource title.");
  const url = `https://en.wikisource.org/w/api.php?action=query&prop=extracts&explaintext=1&titles=${encodeURIComponent(clean)}&format=json`;
  const d = await cachedFetch(url, { ttl: 24 * 3600_000, timeout: 15_000 });
  const pages = d?.query?.pages || {};
  const first = Object.values(pages)[0];
  if (!first || first.missing !== undefined) throw new HttpError(404, "Wikisource page not found.");
  return { title: first.title || clean, text: String(first.extract || "").slice(0, 400_000) };
}

async function doajSearch(q) {
  const term = String(q.q || "manga folklore").trim();
  const page = Math.max(1, Number(q.page) || 1);
  const url = `https://doaj.org/api/search/articles/${encodeURIComponent(term)}?page=${page}&pageSize=24`;
  const d = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 18_000 });
  const list = d?.results || [];
  const total = Number(d?.total || list.length);
  return {
    count: total, hasNext: page * 24 < total,
    results: list.map((r) => {
      const b = r.bibjson || {};
      return {
        id: r.id || b.title,
        title: b.title || "Untitled",
        author: (b.author || []).map((a) => a.name).filter(Boolean).slice(0, 3).join(", "),
        year: String(b.year || ""),
        journal: b.journal?.title || "DOAJ",
        url: b.link?.[0]?.url || "",
      };
    }),
  };
}

async function openlibrarySubject(q) {
  const subj = String(q.subject || q.q || "manga").trim().toLowerCase().replace(/[^a-z0-9_]+/g, "_");
  const page = Math.max(1, Number(q.page) || 1);
  const offset = (page - 1) * 24;
  const url = `https://openlibrary.org/subjects/${encodeURIComponent(subj)}.json?limit=24&offset=${offset}`;
  const d = await cachedFetch(url, { ttl: 12 * 3600_000, timeout: 18_000 });
  const works = d?.works || [];
  const total = Number(d?.work_count || works.length);
  return {
    subject: subj,
    name: d?.name || subj,
    count: total, hasNext: offset + works.length < total,
    results: works.map((w) => ({
      id: w.key || w.title,
      title: w.title || "Untitled",
      author: (w.authors || []).map((a) => a.name).filter(Boolean).slice(0, 2).join(", "),
      year: w.first_publish_year || "",
      cover: w.cover_id ? `https://covers.openlibrary.org/b/id/${w.cover_id}-M.jpg` : null,
      ia: (w.ia || [])[0] || null,
      url: w.key ? `https://openlibrary.org${w.key}` : "",
    })),
  };
}

async function mangadexRandom() {
  const url = "https://api.mangadex.org/manga/random?includes[]=cover_art&contentRating[]=safe&contentRating[]=suggestive";
  const d = await cachedFetch(url, { ttl: 0, timeout: 15_000 });
  const m = d?.data;
  if (!m) throw new HttpError(502, "MangaDex did not return a random series.");
  const coverRel = (m.relationships || []).find((r) => r.type === "cover_art");
  const fileName = coverRel?.attributes?.fileName;
  return {
    id: m.id,
    title: m.attributes?.title?.en || Object.values(m.attributes?.title || {})[0] || "Untitled",
    year: m.attributes?.year || "",
    status: m.attributes?.status || "",
    lang: m.attributes?.originalLanguage || "",
    cover: fileName ? `https://uploads.mangadex.org/covers/${m.id}/${fileName}.512.jpg` : null,
    url: `https://mangadex.org/title/${m.id}`,
  };
}

async function gutenbergTopic(q) {
  const topic = String(q.topic || q.q || "folklore").trim();
  const page = Math.max(1, Number(q.page) || 1);
  const url = `https://gutendex.com/books/?topic=${encodeURIComponent(topic)}&page=${page}`;
  const d = await cachedFetch(url, { ttl: 12 * 3600_000, timeout: 18_000 });
  const list = d?.results || [];
  return {
    count: Number(d?.count || list.length),
    hasNext: !!d?.next,
    results: list.map(bookSummary),
  };
}

async function wikipediaSearch(q) {
  const term = String(q.q || "Manga").trim();
  const page = Math.max(1, Number(q.page) || 1);
  const offset = (page - 1) * 24;
  const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(term)}&srnamespace=0&srlimit=24&sroffset=${offset}&format=json`;
  const d = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 15_000 });
  const list = d?.query?.search || [];
  const total = Number(d?.query?.searchinfo?.totalhits || list.length);
  return {
    count: total, hasNext: offset + list.length < total,
    results: list.map((x) => ({
      id: x.title,
      title: x.title,
      snippet: stripHtml(x.snippet || "").slice(0, 220),
      url: `https://en.wikipedia.org/wiki/${encodeURIComponent(String(x.title).replace(/ /g, "_"))}`,
    })),
  };
}

async function wikipediaArticle(title) {
  const clean = String(title || "").trim().slice(0, 200);
  if (!clean) throw new HttpError(400, "Missing Wikipedia title.");
  const url = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts|pageimages&explaintext=1&pithumbsize=640&titles=${encodeURIComponent(clean)}&format=json`;
  const d = await cachedFetch(url, { ttl: 24 * 3600_000, timeout: 15_000 });
  const pages = d?.query?.pages || {};
  const first = Object.values(pages)[0];
  if (!first || first.missing !== undefined) throw new HttpError(404, "Wikipedia article not found.");
  return {
    title: first.title || clean,
    cover: first.thumbnail?.source || null,
    text: String(first.extract || "").slice(0, 400_000),
  };
}

async function metObjectDetail(id) {
  const num = Number(id);
  if (!Number.isInteger(num) || num <= 0) throw new HttpError(400, "Invalid Met object id.");
  const d = await cachedFetch(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${num}`, { ttl: 24 * 3600_000, timeout: 15_000 });
  return {
    id: d.objectID,
    title: d.title || "Untitled",
    author: d.artistDisplayName || "",
    year: d.objectDate || "",
    cover: d.primaryImageSmall || d.primaryImage || null,
    image: d.primaryImage || d.primaryImageSmall || null,
    images: [d.primaryImage, ...(d.additionalImages || [])].filter(Boolean),
    url: d.objectURL || "",
  };
}

async function chroniclingSearch(q) {
  const term = String(q.q || "comics").trim();
  const page = Math.max(1, Number(q.page) || 1);
  const url = `https://chroniclingamerica.loc.gov/search/pages/results/?andtext=${encodeURIComponent(term)}&format=json&page=${page}`;
  const d = await cachedFetch(url, { ttl: 12 * 3600_000, timeout: 18_000 });
  const items = d?.items || [];
  const total = Number(d?.totalItems || items.length);
  return {
    count: total, hasNext: page * 20 < total,
    results: items.map((x) => {
      const base = x.id ? `https://chroniclingamerica.loc.gov${x.id}` : "";
      return {
        id: x.id || x.title,
        title: `${x.title || "Newspaper"} (${x.date || ""})`.trim(),
        city: (x.city || [])[0] || "",
        state: (x.state || [])[0] || "",
        ocr: String(x.ocr_eng || "").slice(0, 6000),
        snippet: String(x.ocr_eng || "").slice(0, 220),
        cover: base ? `${base}thumbnail.jpg` : null,
        url: x.url || base,
      };
    }),
  };
}

async function gutenbergLang(q) {
  const lang = String(q.lang || "fr").toLowerCase().replace(/[^a-z]/g, "").slice(0, 4) || "fr";
  const page = Math.max(1, Number(q.page) || 1);
  const search = String(q.q || "").trim();
  const url = `https://gutendex.com/books/?languages=${encodeURIComponent(lang)}&page=${page}${search ? "&search=" + encodeURIComponent(search) : ""}`;
  const d = await cachedFetch(url, { ttl: 12 * 3600_000, timeout: 18_000 });
  const list = d?.results || [];
  return {
    count: Number(d?.count || list.length),
    hasNext: !!d?.next,
    lang,
    results: list.map(bookSummary),
  };
}

async function standardOpdsSearch() {
  const res = await feed("https://standardebooks.org/feeds/opds/new-releases", "xml");
  const xml = String(res?.body || "");
  const entries = [];
  const rx = /<entry>([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = rx.exec(xml)) && entries.length < 24) {
    const block = m[1];
    const tag = (t) => (block.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)<\\/${t}>`)) || [])[1]?.replace(/<[^>]+>/g, "").trim() || "";
    const title = decodeEntities(tag("title"));
    const author = decodeEntities((block.match(/<author>[\s\S]*?<name>([^<]+)<\/name>/) || [])[1] || "");
    const summary = decodeEntities(tag("summary")).slice(0, 220);
    const thumb = (block.match(/rel="http:\/\/opds-spec\.org\/image\/thumbnail"[^>]*href="([^"]+)"/) || [])[1] || null;
    const alt = (block.match(/type="application\/epub\+zip"[^>]*href="([^"]+)"/) || [])[1]
      || (block.match(/rel="alternate"[^>]*href="([^"]+)"/) || [])[1] || "";
    const abs = (u) => (u && u.startsWith("/") ? `https://standardebooks.org${u}` : u);
    if (title) entries.push({ title, author, summary, cover: abs(thumb), url: abs(alt) });
  }
  return { count: entries.length, results: entries };
}

async function openlibraryTrending(q) {
  const span = ["daily", "weekly", "monthly"].includes(q.span) ? q.span : "daily";
  const d = await cachedFetch(`https://openlibrary.org/trending/${span}.json?limit=24`, { ttl: 3 * 3600_000, timeout: 15_000 });
  const works = d?.works || [];
  return {
    count: works.length,
    results: works.map((w) => ({
      id: w.key || w.title,
      title: w.title || "Untitled",
      author: (w.author_name || [])[0] || "",
      year: w.first_publish_year || "",
      cover: w.cover_i ? `https://covers.openlibrary.org/b/id/${w.cover_i}-M.jpg` : null,
      ia: (w.ia || [])[0] || null,
      url: w.key ? `https://openlibrary.org${w.key}` : "",
    })),
  };
}

async function arxivLive(q) {
  const cat = String(q.cat || "cs.AI").replace(/[^a-zA-Z0-9._-]/g, "") || "cs.AI";
  const search = String(q.q || "").trim();
  const query = search ? `all:${encodeURIComponent(search)}` : `cat:${encodeURIComponent(cat)}`;
  const url = `https://export.arxiv.org/api/query?search_query=${query}&sortBy=submittedDate&sortOrder=descending&max_results=20`;
  const r = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (!r.ok) throw new HttpError(502, "arXiv did not respond.");
  const xml = await r.text();
  const entries = [];
  const rx = /<entry>([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = rx.exec(xml))) {
    const b = m[1];
    const grab = (t) => (b.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)<\\/${t}>`)) || [])[1]?.replace(/\s+/g, " ").trim() || "";
    const idUrl = grab("id");
    const arxId = idUrl.split("/abs/")[1] || "";
    const authors = [...b.matchAll(/<name>([^<]+)<\/name>/g)].map((a) => a[1].trim()).slice(0, 4);
    entries.push({
      id: arxId || idUrl,
      title: decodeEntities(grab("title")),
      authors,
      year: grab("published").slice(0, 10),
      abstract: decodeEntities(grab("summary")),
      url: idUrl,
      htmlUrl: arxId ? `https://arxiv.org/html/${arxId}` : "",
    });
  }
  return { count: entries.length, results: entries };
}

async function inaturalistPlates(q) {
  const term = String(q.q || "fox").trim();
  const url = `https://api.inaturalist.org/v1/observations?q=${encodeURIComponent(term)}&photos=true&quality_grade=research&per_page=24&order_by=votes`;
  const d = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 15_000 });
  const list = (d?.results || []).filter((o) => o.photos?.length);
  return {
    count: list.length,
    results: list.map((o) => {
      const p = o.photos[0];
      const medium = String(p.url || "").replace("square.", "medium.");
      const large = String(p.url || "").replace("square.", "large.");
      return {
        id: String(o.id),
        title: o.taxon?.preferred_common_name || o.taxon?.name || o.species_guess || "Observation",
        author: o.user?.name || o.user?.login || "iNaturalist",
        year: String(o.observed_on || "").slice(0, 4),
        cover: medium,
        image: large,
        license: p.license_code || "CC",
        url: o.uri || `https://www.inaturalist.org/observations/${o.id}`,
      };
    }),
  };
}

async function hnFrontPage(q) {
  const term = String(q.q || "").trim();
  const url = term
    ? `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(term)}&tags=story&hitsPerPage=24`
    : `https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=24`;
  const d = await cachedFetch(url, { ttl: 15 * 60_000, timeout: 12_000 });
  const hits = d?.hits || [];
  return {
    count: hits.length,
    results: hits.map((h) => ({
      id: h.objectID,
      title: h.title || "Untitled",
      author: h.author || "",
      points: h.points || 0,
      comments: h.num_comments || 0,
      url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
      hnUrl: `https://news.ycombinator.com/item?id=${h.objectID}`,
    })),
  };
}

async function gutenbergPopular(q) {
  const page = Math.max(1, Number(q.page) || 1);
  const d = await cachedFetch(`https://gutendex.com/books/?sort=popular&page=${page}`, { ttl: 12 * 3600_000, timeout: 18_000 });
  const list = d?.results || [];
  return { count: Number(d?.count || list.length), hasNext: !!d?.next, results: list.map(bookSummary) };
}

async function devtoArticles(q) {
  const tag = String(q.q || q.tag || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  const url = tag
    ? `https://dev.to/api/articles?tag=${encodeURIComponent(tag)}&per_page=24`
    : `https://dev.to/api/articles?top=7&per_page=24`;
  const d = await cachedFetch(url, { ttl: 30 * 60_000, timeout: 12_000 });
  const list = Array.isArray(d) ? d : [];
  return {
    count: list.length,
    results: list.map((a) => ({
      id: String(a.id),
      title: a.title || "Untitled",
      author: a.user?.name || a.user?.username || "DEV",
      year: String(a.published_at || "").slice(0, 10),
      cover: a.cover_image || a.social_image || null,
      description: a.description || "",
      url: a.url || "",
      minutes: a.reading_time_minutes || 3,
    })),
  };
}

async function spaceflightNews(q) {
  const term = String(q.q || "").trim();
  const url = `https://api.spaceflightnewsapi.net/v4/articles/?limit=24${term ? "&search=" + encodeURIComponent(term) : ""}`;
  const d = await cachedFetch(url, { ttl: 30 * 60_000, timeout: 12_000 });
  const list = d?.results || [];
  return {
    count: Number(d?.count || list.length),
    results: list.map((a) => ({
      id: String(a.id),
      title: a.title || "Untitled",
      author: a.news_site || "Spaceflight News",
      year: String(a.published_at || "").slice(0, 10),
      cover: a.image_url || null,
      summary: a.summary || "",
      url: a.url || "",
    })),
  };
}

async function wikipediaOnThisDay() {
  const now = new Date();
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(now.getUTCDate()).padStart(2, "0");
  const d = await cachedFetch(`https://en.wikipedia.org/api/rest_v1/feed/onthisday/selected/${mm}/${dd}`, { ttl: 6 * 3600_000, timeout: 12_000 });
  const list = (d?.selected || []).slice(0, 24);
  return {
    date: `${mm}-${dd}`,
    count: list.length,
    results: list.map((ev) => {
      const p = ev.pages?.[0] || {};
      return {
        year: ev.year || "",
        title: `${ev.year}: ${p.titles?.normalized || "Historical event"}`,
        text: ev.text || "",
        cover: p.thumbnail?.source || null,
        articleTitle: p.title || "",
        url: p.content_urls?.desktop?.page || "",
      };
    }),
  };
}

async function wiktionaryLookup(q) {
  const word = String(q.q || q.word || "").trim().slice(0, 80);
  if (!word) throw new HttpError(400, "Missing word.");
  const url = `https://en.wiktionary.org/w/api.php?action=query&prop=extracts&explaintext=1&titles=${encodeURIComponent(word)}&format=json`;
  const d = await cachedFetch(url, { ttl: 24 * 3600_000, timeout: 12_000 });
  const pages = d?.query?.pages || {};
  const first = Object.values(pages)[0];
  if (!first || first.missing !== undefined) throw new HttpError(404, "Entry not found in Wiktionary.");
  return {
    title: first.title || word,
    text: String(first.extract || "").slice(0, 40_000),
    url: `https://en.wiktionary.org/wiki/${encodeURIComponent(String(first.title || word).replace(/ /g, "_"))}`,
  };
}

async function nasaApodBatch() {
  const key = process.env.NASA_API_KEY || "DEMO_KEY";
  const d = await cachedFetch(`https://api.nasa.gov/planetary/apod?api_key=${encodeURIComponent(key)}&count=12`, { ttl: 6 * 3600_000, timeout: 15_000 });
  const list = (Array.isArray(d) ? d : []).filter((x) => x.media_type === "image");
  return {
    count: list.length,
    results: list.map((x) => ({
      title: x.title || "APOD",
      date: x.date || "",
      author: x.copyright || "NASA / Public Domain",
      cover: x.url || null,
      image: x.hdurl || x.url || null,
      text: x.explanation || "",
      url: x.hdurl || x.url || "https://apod.nasa.gov",
    })),
  };
}

async function wikivoyageSearch(q) {
  const term = String(q.q || "Kyoto").trim();
  const url = `https://en.wikivoyage.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(term)}&srnamespace=0&srlimit=24&format=json`;
  const d = await cachedFetch(url, { ttl: 6 * 3600_000, timeout: 15_000 });
  const list = d?.query?.search || [];
  return {
    count: list.length,
    results: list.map((x) => ({
      id: x.title,
      title: x.title,
      snippet: stripHtml(x.snippet || "").slice(0, 220),
      url: `https://en.wikivoyage.org/wiki/${encodeURIComponent(String(x.title).replace(/ /g, "_"))}`,
    })),
  };
}

async function wikivoyageGuide(title) {
  const clean = String(title || "").trim().slice(0, 200);
  if (!clean) throw new HttpError(400, "Missing Wikivoyage title.");
  const url = `https://en.wikivoyage.org/w/api.php?action=query&prop=extracts|pageimages&explaintext=1&pithumbsize=640&titles=${encodeURIComponent(clean)}&format=json`;
  const d = await cachedFetch(url, { ttl: 24 * 3600_000, timeout: 15_000 });
  const pages = d?.query?.pages || {};
  const first = Object.values(pages)[0];
  if (!first || first.missing !== undefined) throw new HttpError(404, "Guide not found.");
  return {
    title: first.title || clean,
    cover: first.thumbnail?.source || null,
    text: String(first.extract || "").slice(0, 400_000),
  };
}

async function lobstersHot() {
  const d = await cachedFetch("https://lobste.rs/hottest.json", { ttl: 15 * 60_000, timeout: 12_000 });
  const list = Array.isArray(d) ? d.slice(0, 24) : [];
  return {
    count: list.length,
    results: list.map((s) => ({
      id: s.short_id,
      title: s.title || "Untitled",
      author: s.submitter_user?.username || "",
      points: s.score || 0,
      comments: s.comment_count || 0,
      tags: (s.tags || []).slice(0, 3).join(", "),
      url: s.url || s.comments_url,
      commentsUrl: s.comments_url,
    })),
  };
}

// MyAnimeList ids -> AniList series (for importing a MAL list export).
async function malToAnilist(idsParam) {
  const ids = [...new Set(String(idsParam || "").split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, 50);
  if (!ids.length) throw new HttpError(400, "Give up to 50 MyAnimeList ids, separated by commas.");
  const d = await anilist(`query($ids:[Int]){Page(perPage:50){media(idMal_in:$ids,type:MANGA){idMal ${FIELDS}}}}`, { ids }, 24 * 3600_000);
  return { results: d.Page.media.map((m) => ({ idMal: m.idMal, media: mangaNorm(m) })) };
}

// ---------- router ----------

const json = (body, cache = "no-store", status = 200) => ({ status, type: "application/json; charset=utf-8", body: JSON.stringify(body), cache });
const pub = (h) => `public, max-age=${Math.min(h * 3600, 3600)}, s-maxage=${h * 3600}, stale-while-revalidate=86400`;

// Series search on MyAnimeList (via Jikan), Kitsu and MangaUpdates, for linking a series on its page.
async function trackerSearch(kind, query) {
  const term = String(query || "").trim().slice(0, 120);
  if (!term) throw new HttpError(400, "Add a title to search for.");
  if (kind === "mal") {
    try {
      const d = await cachedFetch(`https://api.jikan.moe/v4/manga?limit=8&q=${encodeURIComponent(term)}`, { timeout: 5_000 });
      return { results: (d.data || []).map((m) => ({ id: m.mal_id, title: m.title_english || m.title, url: m.url, cover: m.images?.jpg?.image_url, score: m.score ? `${m.score} / 10` : "", vols: m.volumes || null, year: m.published?.prop?.from?.year || "" })) };
    } catch {
      // Jikan is often unreachable from cloud servers. AniList stores each title's MyAnimeList ID, so search there instead.
      const d = await anilist(`query ($q: String) { Page(perPage: 10) { media(search: $q, type: MANGA) { idMal title { romaji english } coverImage { medium } volumes startDate { year } } } }`, { q: term });
      return { results: d.Page.media.filter((m) => m.idMal).slice(0, 8).map((m) => ({ id: m.idMal, title: m.title.english || m.title.romaji, url: `https://myanimelist.net/manga/${m.idMal}`, cover: m.coverImage?.medium, score: "", vols: m.volumes || null, year: m.startDate?.year || "" })) };
    }
  }
  if (kind === "kitsu") {
    const d = await cachedFetch(`https://kitsu.io/api/edge/manga?page[limit]=8&filter[text]=${encodeURIComponent(term)}`, { timeout: 12_000, headers: { Accept: "application/vnd.api+json" } });
    return { results: (d.data || []).map((m) => ({ id: m.id, title: m.attributes.canonicalTitle, url: `https://kitsu.app/manga/${m.attributes.slug}`, cover: m.attributes.posterImage?.small, score: m.attributes.averageRating ? `${m.attributes.averageRating}%` : "", vols: m.attributes.volumeCount || null, year: (m.attributes.startDate || "").slice(0, 4) })) };
  }
  if (kind === "mu") {
    const d = await cachedFetch("https://api.mangaupdates.com/v1/series/search", { timeout: 12_000, body: JSON.stringify({ search: term, perpage: 8 }), headers: { "Content-Type": "application/json" } });
    return { results: (d.results || []).slice(0, 8).map(({ record: m }) => ({ id: m.series_id, title: m.title, url: m.url, cover: m.image?.url?.thumb || m.image?.url?.original, score: m.bayesian_rating ? `${m.bayesian_rating} / 10` : "", vols: null, year: m.year || "" })) };
  }
  throw new HttpError(404, "Unknown tracker.");
}

export function handleApi(method, parts, q, ctx = {}) { return REQ.run({ lang: ctx.lang || "" }, () => handleApiInner(method, parts, q, ctx)); }
async function handleApiInner(method, parts, q, { features = {}, body = null, contentType = "", origin = "", cookie = "", ua = "", kbMethod = "", kbHeaders = "", kbReferer = "" } = {}) {
  const kb = { method: String(kbMethod).toUpperCase(), headers: (() => { if (!kbHeaders) return null; try { return JSON.parse(Buffer.from(kbHeaders, "base64").toString("utf8")); } catch { return null; } })(), referer: /^https?:\/\//.test(kbReferer) ? kbReferer : "" };
  const is = (...p) => p.length === parts.length && p.every((x, i) => x === "*" || x === parts[i]);
  if (method === "GET" && parts[0] === "browse" && parts[1] === "x" && parts.length >= 4) return browseRelay(parts, q, origin);
  if (method === "POST" && is("browse", "raw")) return browseRaw(q.url, { method: /^(PUT|PATCH|DELETE)$/.test(kb.method) ? kb.method : "POST", body, contentType, cookie, ua, headers: kb.headers, referer: kb.referer });
  if (method === "POST" && is("browse", "live")) {
    const f = new URLSearchParams(body ? body.toString("utf8") : "");
    let user = { scripts: [], styles: [] };
    try { user = { scripts: JSON.parse(f.get("scripts") || "[]").slice(0, 40).map(String), styles: JSON.parse(f.get("styles") || "[]").slice(0, 40).map(String) }; } catch {}
    const method = f.get("method") === "POST" ? "POST" : "GET", pbody = method === "POST" ? Buffer.from(f.get("body") || "", "base64") : null;
    if (pbody && pbody.length > 1_048_576) throw new HttpError(413, "That form is too big to send.");
    return browseLive(f.get("url") || q.url, origin, (f.get("cookie") || "").slice(0, 8000), user, { ua: f.get("ua") || "", storage: (f.get("storage") || "").slice(0, 1_048_576), method, body: pbody, ctype: (f.get("ctype") || "").slice(0, 300) });
  }
  if (method !== "GET") throw new HttpError(405, "Only GET is supported here.");

  if (is("health")) return json({ ok: true, name: "Kitsune", version: 2, pdCutoff: PD_CUTOFF_YEAR, features });
  if (is("search")) return json(await nativeSearch(q), pub(0.08));
  if (is("search", "suggest")) return json(await nativeSuggest(q), pub(0.16));
  if (is("extensions")) return json({ extensions: [], stats: {} }, "no-store");
  if (is("oembed")) {
    if (q.format && q.format.toLowerCase() !== "json") throw new HttpError(501, "Only JSON oEmbed is supported.");
    const base = /^https?:\/\//i.test(origin) ? origin : "https://kitsune.app";
    let target;
    try { target = q.url ? new URL(q.url, base) : new URL("/", base); } catch { throw new HttpError(400, "Invalid url parameter."); }
    if (!/^https?:$/i.test(target.protocol)) throw new HttpError(400, "Only http(s) URLs are supported.");
    target.searchParams.set("embed", "1");
    if (!target.searchParams.has("chrome")) target.searchParams.set("chrome", "minimal");
    const width = Math.max(240, Math.min(1920, Number(q.maxwidth) || 800));
    const height = Math.max(200, Math.min(1200, Number(q.maxheight) || 640));
    const escAttr = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const html = `<iframe src="${escAttr(target.toString())}" title="Kitsune" width="${width}" height="${height}" style="border:0;border-radius:12px;overflow:hidden;display:block;max-width:100%" loading="lazy" allow="fullscreen; autoplay; clipboard-write" allowfullscreen></iframe>`;
    return json({ version: "1.0", type: "rich", provider_name: "Kitsune", provider_url: base, title: "Kitsune", width, height, thumbnail_url: `${base}/og-image.png`, thumbnail_width: 1200, thumbnail_height: 630, html }, pub(1));
  }
  if (is("books")) return json(await booksSearch(q), pub(6));
  if (is("books", "*")) {
    const id = Number(parts[1]);
    try { return json(bookSummary(await cachedFetch(`https://gutendex.com/books/${id}`, { timeout: 12_000 })), pub(24)); }
    catch { return json(await gutenbergOpdsBook(id), pub(6)); }
  }
  if (is("books", "*", "text")) return { status: 200, type: "text/plain; charset=utf-8", body: await bookText(parts[1]), cache: pub(168) };
  if (is("scans")) return json(await scansSearch(q), pub(6));
  if (is("ia", "*")) return json(await iaItem(parts[1]), pub(24));
  if (is("ia", "*", "page", "*")) return iaPage(parts[1], parts[3], q.w);
  if (is("ia", "*", "text")) return iaText(parts[1]);
  if (is("books", "*", "epub")) return bookEpub(parts[1]);
  if (is("arxiv", "html")) return arxivHtml(q.id);
  if (is("audio")) return json(await audioSearch(q), pub(24));
  if (is("audio", "*")) return json(await audioDetail(parts[1]), pub(24));
  if (is("manga")) return json(await mangaBrowse(q), pub(1));
  if (is("manga-spotlight")) return json(await mangaSpotlight(), pub(1));
  if (is("manga-staff")) return json(await mangaStaffSearch(q), pub(6));
  if (is("manga-staff", "*")) return json(await mangaStaffDetail(parts[1]), pub(6));
  if (is("manga-character")) return json(await mangaCharacterSearch(q), pub(6));
  if (is("manga-character", "*")) return json(await mangaCharacterDetail(parts[1]), pub(6));
  if (is("manga", "*")) return json(await mangaDetail(parts[1]), pub(6));
  if (is("anilist", "user", "*")) return json(await anilistUser(parts[2]));
  if (is("anilist", "mal")) return json(await malToAnilist(q.ids), pub(24));
  if (is("kitsu", "user", "*")) return json(await kitsuUser(parts[2]), pub(0.08));
  if (is("mal", "user", "*")) return json(await malUser(parts[2]), pub(0.08));
  if (is("mangadex", "list", "*")) return json(await mangadexList(parts[2]), pub(0.08));
  if (is("shikimori", "user", "*")) return json(await shikimoriUser(parts[2]), pub(0.08));
  if (is("bangumi", "user", "*")) return json(await bangumiUser(parts[2]), pub(0.08));
  if (is("goodreads", "user", "*")) return json(await goodreadsUser(parts[2]), pub(0.08));
  if (is("bookwyrm", "user")) return json(await bookwyrmUser(q.handle), pub(0.08));
  if (is("librarything", "user", "*")) return json(await librarythingUser(parts[2]), pub(0.08));
  if (is("archive", "user", "*")) return json(await archiveUser(parts[2]), pub(0.08));
  if (is("mangaupdates", "list", "*")) return json(await mangaupdatesList(parts[2]), pub(0.08));
  if (is("literal", "user", "*")) return json(await literalUser(parts[2]), pub(0.08));
  if (is("inventaire", "user", "*")) return json(await inventaireUser(parts[2]), pub(0.08));
  if (is("librivox", "author", "*")) return json(await librivoxAuthor(parts[2]), pub(0.25));
  if (is("ao3", "user", "*")) return json(await ao3User(parts[2]), pub(0.08));
  if (is("animeplanet", "user", "*")) return json(await animePlanetUser(parts[2]), pub(0.08));
  if (is("standard", "feed")) return json(await standardEbooksFeed(q.topic), pub(0.5));
  if (is("arxiv", "author", "*")) return json(await arxivAuthor(parts[2]), pub(0.25));
  if (is("orcid", "user", "*")) return json(await orcidUser(parts[2]), pub(0.25));
  if (is("openalex", "author", "*")) return json(await openalexAuthor(parts[2]), pub(0.25));
  if (is("semanticscholar", "author", "*")) return json(await semanticScholarAuthor(parts[2]), pub(0.25));
  if (is("substack", "user", "*")) return json(await substackUser(parts[2]), pub(0.08));
  if (is("medium", "user", "*")) return json(await mediumUser(parts[2]), pub(0.08));
  if (is("devto", "user", "*")) return json(await devtoUser(parts[2]), pub(0.08));
  if (is("bluesky", "user", "*")) return json(await blueskyUser(parts[2]), pub(0.08));
  if (is("mastodon", "user")) return json(await mastodonUser(q.handle), pub(0.08));
  if (is("hn", "user", "*")) return json(await hnUser(parts[2]), pub(0.08));
  if (is("pinboard", "user", "*")) return json(await pinboardUser(parts[2]), pub(0.08));
  if (is("raindrop", "collection", "*")) return json(await raindropCollection(parts[2]), pub(0.08));
  if (is("reddit", "feed")) return json(await redditFeed(q.target), pub(0.08));
  if (is("rss", "feed")) return json(await genericRssAccount(q.url), pub(0.08));
  if (is("anilist", "anime", "*")) return json(await anilistAnimeUser(parts[2]), pub(0.08));
  if (is("anilist", "favorites", "*")) return json(await anilistFavoritesUser(parts[2]), pub(0.08));
  if (is("anilist", "staff", "*")) return json(await anilistStaffWorks(parts[2]), pub(0.25));
  if (is("kitsu", "anime", "*")) return json(await kitsuAnimeUser(parts[2]), pub(0.08));
  if (is("mal", "anime", "*")) return json(await malAnimeUser(parts[2]), pub(0.08));
  if (is("mangadex", "author", "*")) return json(await mangadexAuthorWorks(parts[2]), pub(0.25));
  if (is("xkcd", "recent")) return json(await xkcdRecent(), pub(0.5));
  if (is("peppercarrot", "feed")) return json(await pepperCarrotRss(q.lang), pub(0.5));
  if (is("gutenberg", "author", "*")) return json(await gutenbergAuthorBooks(parts[2]), pub(0.5));
  if (is("openlibrary", "author", "*")) return json(await openLibraryAuthorBooks(parts[2]), pub(0.5));
  if (is("poetry", "author", "*")) return json(await poetryAuthorWorks(parts[2]), pub(1));
  if (is("wikisource", "author", "*")) return json(await wikisourceAuthorWorks(parts[2]), pub(0.5));
  if (is("wikipedia", "user", "*")) return json(await wikipediaUserContribs(parts[2]), pub(0.25));
  if (is("archive", "creator", "*")) return json(await archiveCreatorWorks(parts[2]), pub(0.5));
  if (is("loc", "creator", "*")) return json(await locCreatorWorks(parts[2]), pub(0.5));
  if (is("cleveland", "artist", "*")) return json(await clevelandArtistWorks(parts[2]), pub(0.5));
  if (is("apple", "podcast")) return json(await applePodcastFeed(q.q), pub(0.25));
  if (is("apple", "audiobooks")) return json(await itunesAudiobooks(q.q), pub(0.5));
  if (is("npr", "books")) return json(await nprBooksFeed(), pub(0.5));
  if (is("bbc", "arts")) return json(await bbcArtsFeed(), pub(0.5));
  if (is("pubmed", "author", "*")) return json(await pubmedAuthorWorks(parts[2]), pub(0.5));
  if (is("europepmc", "author", "*")) return json(await europePmcAuthorWorks(parts[2]), pub(0.5));
  if (is("crossref", "author", "*")) return json(await crossrefAuthorWorks(parts[2]), pub(0.5));
  if (is("zenodo", "creator", "*")) return json(await zenodoCreatorWorks(parts[2]), pub(0.5));
  if (is("dblp", "author", "*")) return json(await dblpAuthorWorks(parts[2]), pub(0.5));
  if (is("hal", "author", "*")) return json(await halAuthorWorks(parts[2]), pub(0.5));
  if (is("nasa", "media")) return json(await nasaMediaSearch(q.q), pub(0.5));
  if (is("github", "repos", "*")) return json(await githubUserRepos(parts[2]), pub(0.25));
  if (is("github", "stars", "*")) return json(await githubUserStars(parts[2]), pub(0.25));
  if (is("github", "gists", "*")) return json(await githubUserGists(parts[2]), pub(0.25));
  if (is("gitlab", "user", "*")) return json(await gitlabUserProjects(parts[2]), pub(0.25));
  if (is("lobsters", "user", "*")) return json(await lobstersUserStories(parts[2]), pub(0.25));
  if (is("tumblr", "blog", "*")) return json(await tumblrBlogFeed(parts[2]), pub(0.25));
  if (is("wordpress", "site")) return json(await wordpressSiteFeed(q.site), pub(0.25));
  if (is("hashnode", "blog")) return json(await hashnodeBlogFeed(q.site), pub(0.25));
  if (is("youtube", "channel", "*")) return json(await youtubeChannelFeed(parts[2]), pub(0.25));
  if (is("stackoverflow", "user", "*")) return json(await stackOverflowUser(parts[2]), pub(0.25));
  if (is("npm", "author", "*")) return json(await npmAuthorPackages(parts[2]), pub(0.25));
  if (is("huggingface", "user", "*")) return json(await huggingfaceUserModels(parts[2]), pub(0.25));
  if (is("webtoon", "series", "*")) return json(await webtoonSeriesFeed(parts[2]), pub(0.08));
  if (is("tapas", "series", "*")) return json(await tapasSeriesFeed(parts[2]), pub(0.08));
  if (is("mangadex", "group", "*")) return json(await mangadexGroup(parts[2]), pub(0.08));
  if (is("royalroad", "fiction", "*")) return json(await royalRoadFeed(parts[2]), pub(0.08));
  if (is("scribblehub", "series", "*")) return json(await scribbleHubFeed(parts[2]), pub(0.08));
  if (is("ao3", "bookmarks", "*")) return json(await ao3Bookmarks(parts[2]), pub(0.08));
  if (is("podcasts", "search")) return json(await applePodcasts(q.q), pub(0.25));
  if (is("zenodo", "records")) return json(await zenodoRecords(q.q), pub(0.25));
  if (is("github", "starred", "*")) return json(await githubStarred(parts[2]), pub(0.08));
  if (is("hashnode", "blog", "*")) return json(await hashnodeBlog(parts[2]), pub(0.08));
  if (is("ghost", "blog")) return json(await ghostBlog(q.host), pub(0.08));
  if (is("standard")) return json(await standardEbooks(q), pub(12));
  if (is("feed")) return feed(q.url, q.as === "json" ? "json" : "xml");
  if (is("loc")) return json(await locSearch(q), pub(12));
  if (is("loc", "*")) return json(await locItem(parts[1]), pub(24));
  if (is("museum")) return json(await museumSearch(q), pub(12));
  if (is("ndl")) return json(await ndlSearch(q), pub(12));
  if (is("commons")) return json(await commonsSearch(q), pub(12));
  if (is("cleveland")) return json(await clevelandSearch(q), pub(12));
  if (is("ol-public")) return json(await olPublicSearch(q), pub(12));
  if (is("mangadex")) return json(await mangadexSearch(q), pub(0.5));
  if (is("mangadex-latest")) return json(await mangadexLatest(q), pub(0.1));
  if (is("mangadex-random")) return json(await mangadexRandom(), "no-store");
  if (is("mangadex-tags")) return json(await mangadexTags(), pub(24));
  if (is("anilist-manga")) return json(await anilistMangaCatalog(q), pub(1));
  if (is("artic")) return json(await articSearch(q), pub(6));
  if (is("vam")) return json(await vamSearch(q), pub(6));
  if (is("mangadex", "chapter", "*")) return json(await mangadexPages(parts[2]), pub(0.25));
  if (is("mangadex", "*")) return json(await mangadexDetail(parts[1], q.lang), pub(0.5));
  if (is("jikan")) return json(await jikanSearch(q), pub(1));
  if (is("kitsu")) return json(await kitsuSearch(q), pub(1));
  if (is("mangaupdates")) return json(await mangaupdatesSearch(q), pub(1));
  if (is("wellcome")) return json(await wellcomeSearch(q), pub(6));
  if (is("jpsearch")) return json(await jpSearch(q), pub(6));
  if (is("openverse")) return json(await openverseSearch(q), pub(1));
  if (is("gallica")) return json(await gallicaSearch(q), pub(6));
  if (is("ol", "scan")) return json(await openLibraryScan(q.ids), pub(24));
  if (is("trackers", "*")) return json(await trackerSearch(parts[1], q.q), pub(24));
  if (is("browse")) { const page = await browsePage(q.url, cookie, ua); return json(page, cookie || page.setCookies ? "private, no-store" : "private, max-age=120"); }
  if (is("browse", "css")) return browseCss(q.url);
  if (is("browse", "img")) return browseImg(q.url, q.ref || "");
  if (is("browse", "preview")) return json(await browsePreview(q.url), "private, max-age=3600");
  if (is("browse", "file")) return browseFile(q.url);
  if (is("browse", "raw")) return browseRaw(q.url, { method: kb.method === "HEAD" ? "HEAD" : "GET", cookie, ua, headers: kb.headers, referer: kb.referer });
  if (is("browse", "live")) return browseLive(q.url, origin);
  if (is("comics", "xkcd", "archive")) return json(await xkcdArchive(), pub(6));
  if (is("comics", "xkcd", "*")) return json(await xkcdComic(parts[2]), pub(parts[2] === "latest" ? 0.3 : 168));
  if (is("comics", "peppercarrot")) return json(await pepperEpisodes(), pub(12));
  if (is("comics", "peppercarrot", "*")) return json(await pepperEpisode(parts[2], String(q.lang || "en").slice(0, 5)), pub(24));
  if (is("doab")) return json(await doabSearch(q), pub(6));
  if (is("oapen")) return json(await oapenSearch(q), pub(6));
  if (is("arxiv")) return json(await arxivSearch(q), pub(1));
  if (is("newspapers")) return json(await newspapersSearch(q), pub(6));
  if (is("europepmc")) return json(await europePmcSearch(q), pub(6));
  if (is("hal")) return json(await halSearch(q), pub(6));
  if (is("bookshelf")) return json(await bookshelfSearch(q), pub(6));
  if (is("crossref")) return json(await crossrefBooksSearch(q), pub(6));
  if (is("plos")) return json(await plosSearch(q), pub(6));
  if (is("semanticscholar")) return json(await semanticScholarSearch(q), pub(6));
  if (is("otr")) return json(await otrSearch(q), pub(6));
  if (is("openalex")) return json(await openalexSearch(q), pub(6));
  if (is("pubmed")) return json(await pubmedSearch(q), pub(6));
  if (is("zenodo")) return json(await zenodoSearch(q), pub(6));
  if (is("openlibrary")) return json(await openlibrarySearch(q), pub(6));
  if (is("poetry")) return json(await poetrySearch(q), pub(12));
  if (is("nasa")) return json(await nasaSearch(q), pub(6));
  if (is("smithsonian")) return json(await smithsonianSearch(q), pub(12));
  if (is("biorxiv")) return json(await biorxivSearch(q), pub(6));
  if (is("rfc")) return json(await rfcSearch(q), pub(12));
  if (is("europeana")) return json(await europeanaSearch(q), pub(6));
  if (is("wikisource")) return json(await wikisourceSearch(q), pub(6));
  if (is("wikisource-text")) return json(await wikisourceText(q.title), pub(24));
  if (is("doaj")) return json(await doajSearch(q), pub(6));
  if (is("ol-subject")) return json(await openlibrarySubject(q), pub(12));
  if (is("gutenberg-topic")) return json(await gutenbergTopic(q), pub(12));
  if (is("wikipedia")) return json(await wikipediaSearch(q), pub(6));
  if (is("wikipedia-article")) return json(await wikipediaArticle(q.title), pub(24));
  if (is("met-object", "*")) return json(await metObjectDetail(parts[1]), pub(24));
  if (is("chronicling")) return json(await chroniclingSearch(q), pub(12));
  if (is("gutenberg-lang")) return json(await gutenbergLang(q), pub(12));
  if (is("standard-opds")) return json(await standardOpdsSearch(), pub(6));
  if (is("ol-trending")) return json(await openlibraryTrending(q), pub(3));
  if (is("arxiv-live")) return json(await arxivLive(q), pub(3));
  if (is("inaturalist")) return json(await inaturalistPlates(q), pub(6));
  if (is("hn-front")) return json(await hnFrontPage(q), pub(0.25));
  if (is("gutenberg-popular")) return json(await gutenbergPopular(q), pub(12));
  if (is("devto")) return json(await devtoArticles(q), pub(0.5));
  if (is("spaceflight")) return json(await spaceflightNews(q), pub(0.5));
  if (is("onthisday")) return json(await wikipediaOnThisDay(), pub(6));
  if (is("wiktionary")) return json(await wiktionaryLookup(q), pub(24));
  if (is("nasa-apod")) return json(await nasaApodBatch(), pub(6));
  if (is("wikivoyage")) return json(await wikivoyageSearch(q), pub(6));
  if (is("wikivoyage-guide")) return json(await wikivoyageGuide(q.title), pub(24));
  if (is("lobsters")) return json(await lobstersHot(), pub(0.25));
  if (is("gutenberg-rss")) return feed("https://www.gutenberg.org/cache/epub/feeds/today.rss", q.as === "json" ? "json" : "xml");
  if (is("poetry-random")) return json(await poetryRandom(q), pub(0.5));
  if (is("standard-latest")) return feed("https://standardebooks.org/feeds/atom", q.as === "json" ? "json" : "xml");
  throw new HttpError(404, "No such endpoint. See /api/health and the README for the list.");
}

export function errorResult(e) {
  return json({ error: e.message || "Something went wrong." }, "no-store", e.status || 500);
}
