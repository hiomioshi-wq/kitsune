// Kitsune Native Search Engine v2 — privacy-first, multi-source meta-search core.
// Shared by server.js and Vercel api/router.js via lib/core.js.
// Zero external dependencies; aggregates independent web, knowledge, dictionary,
// discussion, image, academic, book, news, and code/package sources with
// operator parsing, time-range filtering, typo suggestions, canonical URL
// deduplication, spam demotion, field-weighted relevance ranking, and per-source
// latency telemetry.

const UA = "Kitsune/2.0 (Browser Native Search; +https://kitsune.app)";
const BROWSER_UA = "Mozilla/5.0 (compatible; Kitsune/2.0; +https://kitsune.app)";

const TRACKING_PARAMS = /^(utm_[a-z0-9_]+|fbclid|gclid|dclid|msclkid|yclid|mc_[a-z]+|ref|ref_src|igshid|si|_hs[a-z]+|hsCtaTracking|mkt_tok|spm|from)$/i;

const AUTHORITY_HOSTS = new Map([
  ["developer.mozilla.org", 1.32],
  ["en.wikipedia.org", 1.26],
  ["wikipedia.org", 1.26],
  ["docs.python.org", 1.26],
  ["nodejs.org", 1.22],
  ["arxiv.org", 1.22],
  ["w3.org", 1.22],
  ["ietf.org", 1.2],
  ["rfc-editor.org", 1.2],
  ["standardebooks.org", 1.2],
  ["nasa.gov", 1.2],
  ["github.com", 1.18],
  ["stackoverflow.com", 1.18],
  ["npmjs.com", 1.16],
  ["pypi.org", 1.16],
  ["crates.io", 1.16],
  ["docs.rs", 1.2],
  ["en.wikisource.org", 1.15],
  ["wikisource.org", 1.15],
  ["gutenberg.org", 1.15],
  ["openlibrary.org", 1.15],
  ["archive.org", 1.15],
  ["loc.gov", 1.15],
  ["en.wiktionary.org", 1.12],
  ["britannica.com", 1.1],
  ["reddit.com", 1.06],
  ["news.ycombinator.com", 1.08],
]);

// Light demotion for known low-signal SEO/scraper farms
const DEMOTE_HOSTS = /(^|\.)(pinterest\.|quora\.com|w3schools\.com|geeksforgeeks\.org|tutorialspoint\.com|javatpoint\.com|chegg\.com|coursehero\.com|studocu\.com)/i;

const STOPWORDS = new Set([
  "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for", "of",
  "with", "by", "from", "as", "is", "was", "are", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "could", "should",
  "may", "might", "must", "can", "it", "its", "this", "that", "these", "those",
  "i", "you", "he", "she", "we", "they", "what", "which", "who", "when", "where",
  "why", "how", "about", "into", "over", "after", "under", "again", "out", "up",
  "down", "not", "no", "so", "if", "then", "than", "too", "very", "just", "all",
]);

const TIME_MAP_SECONDS = {
  day: 86400,
  week: 86400 * 7,
  month: 86400 * 30,
  year: 86400 * 365,
};

const DDG_DF = { day: "d", week: "w", month: "m", year: "y" };
const REDDIT_T = { day: "day", week: "week", month: "month", year: "year" };

// ---------- small in-memory cache & circuit breaker ----------

const cache = new Map();
const providerCooldown = new Map(); // source -> timestamp until which it is skipped
function isCoolingDown(source) {
  const until = providerCooldown.get(source) || 0;
  if (until > Date.now()) return true;
  if (until) providerCooldown.delete(source);
  return false;
}
function tripCooldown(source, ms = 10 * 60_000) {
  providerCooldown.set(source, Date.now() + ms);
}
function cacheGet(key) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (hit.exp < Date.now()) { cache.delete(key); return null; }
  return hit.val;
}
function cacheSet(key, val, ttlMs) {
  cache.set(key, { exp: Date.now() + ttlMs, val });
  if (cache.size > 300) {
    const oldest = [...cache.keys()].slice(0, 80);
    for (const k of oldest) cache.delete(k);
  }
}

// ---------- text & URL helpers ----------

const decodeEntities = (s) => String(s || "")
  .replace(/&(lt|gt|amp|quot|#39|#039|apos|nbsp|mdash|ndash|hellip|rsquo|lsquo|rdquo|ldquo|middot|bull|laquo|raquo|times|copy|reg);/gi, (m, e) => ({
    lt: "<", gt: ">", amp: "&", quot: '"', "#39": "'", "#039": "'", apos: "'",
    nbsp: " ", mdash: "—", ndash: "–", hellip: "…", rsquo: "’", lsquo: "‘",
    rdquo: "”", ldquo: "“", middot: "·", bull: "•", laquo: "«", raquo: "»",
    times: "×", copy: "©", reg: "®",
  }[e.toLowerCase()] ?? m))
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => {
    const cp = parseInt(h, 16);
    return Number.isFinite(cp) && cp > 0 && cp < 0x110000 ? String.fromCodePoint(cp) : "";
  })
  .replace(/&#(\d+);/g, (_, n) => {
    const cp = Number(n);
    return Number.isFinite(cp) && cp > 0 && cp < 0x110000 ? String.fromCodePoint(cp) : "";
  });

const stripHtml = (s) => decodeEntities(String(s || "")
  .replace(/<script[\s\S]*?<\/script>/gi, " ")
  .replace(/<style[\s\S]*?<\/style>/gi, " ")
  .replace(/<br\s*\/?>/gi, " ")
  .replace(/<[^>]+>/g, " "))
  .replace(/\s+/g, " ")
  .trim();

const truncate = (s, n = 280) => {
  const t = String(s || "").trim();
  if (t.length <= n) return t;
  return t.slice(0, n).replace(/\s+\S*$/, "") + "…";
};

function cleanUrl(raw) {
  if (!raw) return "";
  let s = decodeEntities(String(raw)).trim();
  if (s.startsWith("//")) s = "https:" + s;
  try {
    const u = new URL(s);
    if (u.hostname.endsWith("duckduckgo.com") && (u.pathname === "/l/" || u.pathname === "/l")) {
      const target = u.searchParams.get("uddg");
      if (target) return cleanUrl(target);
    }
    if (!/^https?:$/i.test(u.protocol)) return "";
    for (const k of [...u.searchParams.keys()]) {
      if (TRACKING_PARAMS.test(k)) u.searchParams.delete(k);
    }
    return u.toString();
  } catch {
    return "";
  }
}

function canonicalKey(url) {
  try {
    const u = new URL(url);
    let host = u.hostname.toLowerCase().replace(/^(?:www|m|amp|mobile)\./, "");
    if (host === "old.reddit.com" || host === "np.reddit.com") host = "reddit.com";
    const path = u.pathname.replace(/\/+$/, "") || "/";
    const params = new URLSearchParams();
    for (const [k, v] of [...u.searchParams.entries()].sort()) {
      if (!TRACKING_PARAMS.test(k)) params.set(k, v);
    }
    const qs = params.toString();
    return `${host}${path}${qs ? "?" + qs : ""}`;
  } catch {
    return String(url || "").toLowerCase().replace(/#.*$/, "");
  }
}

function displayHost(url) {
  try { return new URL(url).hostname.replace(/^www\./i, ""); } catch { return ""; }
}

function breadcrumbOf(url) {
  try {
    const u = new URL(url);
    const parts = u.pathname.split("/").filter(Boolean).slice(0, 3).map((p) => {
      try { return decodeURIComponent(p); } catch { return p; }
    });
    return parts.map((p) => p.replace(/[-_]+/g, " ").slice(0, 28));
  } catch {
    return [];
  }
}

async function fetchWithTimeout(url, { timeout = 4200, as = "text", headers = {}, method = "GET", body = null } = {}) {
  const res = await fetch(url, {
    method,
    body,
    headers: { "User-Agent": UA, Accept: as === "json" ? "application/json,*/*" : "text/html,application/xhtml+xml,*/*", ...headers },
    signal: AbortSignal.timeout(timeout),
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return as === "json" ? res.json() : res.text();
}

// ---------- query parser with real search operators ----------

export function parseQuery(raw) {
  const input = String(raw || "").trim().slice(0, 400);
  const phrases = [];
  const excludes = [];
  const sites = [];
  const intitles = [];
  const inurls = [];
  const filetypes = [];
  let afterYear = null;
  let beforeYear = null;
  let rest = input;

  rest = rest.replace(/"([^"]{1,120})"/g, (_, p) => {
    const clean = p.trim();
    if (clean) phrases.push(clean);
    return " ";
  });

  const tokens = rest.split(/\s+/).filter(Boolean);
  const terms = [];
  for (const tok of tokens) {
    const sm = tok.match(/^site:([^\s]+)$/i);
    if (sm) { sites.push(sm[1].toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "")); continue; }
    const im = tok.match(/^intitle:(.+)$/i);
    if (im) { intitles.push(im[1].toLowerCase()); terms.push(im[1]); continue; }
    const um = tok.match(/^inurl:(.+)$/i);
    if (um) { inurls.push(um[1].toLowerCase()); continue; }
    const fm = tok.match(/^(?:filetype|ext):([a-z0-9]{1,8})$/i);
    if (fm) { filetypes.push(fm[1].toLowerCase()); continue; }
    const af = tok.match(/^after:(\d{4})$/i);
    if (af) { afterYear = Number(af[1]); continue; }
    const bf = tok.match(/^before:(\d{4})$/i);
    if (bf) { beforeYear = Number(bf[1]); continue; }
    if (tok.startsWith("-") && tok.length > 1) { excludes.push(tok.slice(1).toLowerCase()); continue; }
    terms.push(tok);
  }

  const cleanText = [...phrases.map((p) => `"${p}"`), ...terms].join(" ").trim();
  const plainTerms = [...new Set(
    (terms.join(" ") + " " + phrases.join(" "))
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((w) => w.length >= 2 && !STOPWORDS.has(w))
  )];

  const low = input.toLowerCase();
  const defineMatch = low.match(/^(?:define|definition of|meaning of|what does)\s+([a-z][a-z\-']{1,36})(?:\s+mean)?$/i);
  const defineWord = defineMatch ? defineMatch[1].toLowerCase() : (/^[a-z][a-z\-']{2,26}$/i.test(input) && !sites.length ? input.toLowerCase() : null);

  const isQuestion = /^(?:who|what|when|where|why|how|is|are|can|does|do|should|will|difference between)\b/i.test(low) || input.endsWith("?");
  const isCodeIntent = /\b(javascript|typescript|python|rust|golang|java|c\+\+|css|html|sql|react|node\.?js|api|regex|git|docker|linux|bash|error|exception|stack|npm|pip|async|function|algorithm|github|mdn|package|library)\b/.test(low);
  const explicitDefine = Boolean(defineMatch);
  const safeDefineWord = explicitDefine ? defineWord : (isCodeIntent ? null : defineWord);
  const isAcademicIntent = /\b(paper|study|journal|theorem|arxiv|doi|research|meta-analysis|citation|pubmed|quantum|neural|hypothesis|survey|clinical|trial)\b/.test(low);
  const isNewsIntent = /\b(news|latest|today|2025|2026|release|update|announced|launch|breaking)\b/.test(low);
  const isDiscussIntent = /\b(reddit|best|vs|versus|recommend|review|thoughts|opinion|worth it|alternative|forum|discussion)\b/.test(low);

  return {
    raw: input,
    cleanText: cleanText || input,
    terms,
    plainTerms,
    phrases,
    excludes,
    sites,
    intitles,
    inurls,
    filetypes,
    afterYear,
    beforeYear,
    isQuestion,
    defineWord: safeDefineWord,
    intent: isCodeIntent ? "code" : isAcademicIntent ? "papers" : isNewsIntent ? "news" : isDiscussIntent ? "discussions" : "web",
  };
}

// ---------- individual search providers ----------

function parseDdgHtml(html) {
  const out = [];
  if (!html || /anomaly-modal|bots use duckduckgo|captcha/i.test(html.slice(0, 6000))) return out;
  const blocks = html.split(/class="[^"]*\bresult__body\b[^"]*"/i).slice(1);
  for (const b of blocks) {
    const linkMatch = b.match(/<a[^>]+class="[^"]*\bresult__a\b[^"]*"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i)
      || b.match(/<a[^>]+href="([^"]+)"[^>]+class="[^"]*\bresult__a\b[^"]*"[^>]*>([\s\S]*?)<\/a>/i);
    if (!linkMatch) continue;
    const url = cleanUrl(linkMatch[1]);
    const title = stripHtml(linkMatch[2]);
    if (!url || !title) continue;
    const snipMatch = b.match(/class="[^"]*\bresult__snippet\b[^"]*"[^>]*>([\s\S]*?)<\/(?:a|div|span)>/i);
    const snippet = truncate(stripHtml(snipMatch?.[1] || ""), 290);
    out.push({ title, url, snippet, source: "ddg", kind: "web" });
    if (out.length >= 20) break;
  }
  return out;
}

function parseDdgLite(html) {
  const out = [];
  if (!html || /anomaly-modal|captcha/i.test(html.slice(0, 6000))) return out;
  const links = [...html.matchAll(/<a[^>]+href="([^"]+)"[^>]+class=['"]result-link['"][^>]*>([\s\S]*?)<\/a>/gi)];
  const snips = [...html.matchAll(/<td[^>]+class=['"]result-snippet['"][^>]*>([\s\S]*?)<\/td>/gi)];
  for (let i = 0; i < links.length && out.length < 20; i++) {
    const url = cleanUrl(links[i][1]);
    const title = stripHtml(links[i][2]);
    if (!url || !title) continue;
    const snippet = truncate(stripHtml(snips[i]?.[1] || ""), 290);
    out.push({ title, url, snippet, source: "ddg", kind: "web" });
  }
  return out;
}

async function searchBingRss(q, page = 1, { time = "any", safe = true, suffix = "" } = {}) {
  const queryStr = [q.raw, suffix].filter(Boolean).join(" ").trim();
  const p = new URLSearchParams({ q: queryStr, format: "rss" });
  if (page > 1) p.set("first", String((page - 1) * 10 + 1));
  if (time === "day") p.set("filters", 'ex1:"ez1"');
  else if (time === "week") p.set("filters", 'ex1:"ez2"');
  else if (time === "month") p.set("filters", 'ex1:"ez3"');
  if (!safe) p.set("adlt", "off");
  const xml = await fetchWithTimeout(`https://www.bing.com/search?${p}`, {
    timeout: 3200,
    headers: { "User-Agent": BROWSER_UA, "Accept-Language": "en-US,en;q=0.9" },
  });
  const items = xml.split(/<item>/i).slice(1);
  const out = [];
  for (const it of items) {
    const title = stripHtml(it.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || "");
    const rawLink = decodeEntities(it.match(/<link>([\s\S]*?)<\/link>/i)?.[1] || "").trim();
    const url = cleanUrl(rawLink);
    if (!title || !url) continue;
    const desc = truncate(stripHtml(it.match(/<description>([\s\S]*?)<\/description>/i)?.[1] || ""), 300);
    const pubDate = (it.match(/<pubDate>([\s\S]*?)<\/pubDate>/i)?.[1] || "").trim();
    const ts = pubDate ? Date.parse(pubDate) : NaN;
    out.push({
      title,
      url,
      snippet: desc,
      date: Number.isFinite(ts) ? new Date(ts).toISOString() : "",
      source: "bing",
      kind: suffix ? "news" : "web",
    });
    if (out.length >= 16) break;
  }
  return out;
}

async function searchWiby(q, page = 1) {
  const url = `https://wiby.me/json/?q=${encodeURIComponent(q.cleanText)}${page > 1 ? `&p=${page}` : ""}`;
  const list = await fetchWithTimeout(url, { as: "json", timeout: 2800 });
  if (!Array.isArray(list)) return [];
  return list.slice(0, 10).map((it) => ({
    title: decodeEntities(it.Title || "").trim(),
    url: cleanUrl(it.URL || ""),
    snippet: truncate(decodeEntities(it.Snippet || ""), 260),
    source: "wiby",
    kind: "web",
  })).filter((x) => x.title && x.url);
}

async function searchArchiveOrg(q, page = 1) {
  const rows = 8;
  const p = new URLSearchParams({
    q: q.cleanText,
    output: "json",
    rows: String(rows),
    page: String(page),
  });
  p.append("fl[]", "identifier");
  p.append("fl[]", "title");
  p.append("fl[]", "description");
  p.append("fl[]", "creator");
  p.append("fl[]", "year");
  p.append("fl[]", "mediatype");
  p.append("fl[]", "downloads");
  const d = await fetchWithTimeout(`https://archive.org/advancedsearch.php?${p}`, { as: "json", timeout: 3400 });
  const docs = d?.response?.docs || [];
  return docs.map((doc) => {
    const id = doc.identifier;
    if (!id) return null;
    const rawDesc = Array.isArray(doc.description) ? doc.description.join(" ") : String(doc.description || "");
    const creator = Array.isArray(doc.creator) ? doc.creator.slice(0, 2).join(", ") : String(doc.creator || "");
    return {
      title: String(doc.title || id).trim(),
      url: `https://archive.org/details/${encodeURIComponent(id)}`,
      snippet: truncate(stripHtml(rawDesc) || [creator, doc.mediatype, doc.year].filter(Boolean).join(" · "), 260),
      date: doc.year ? `${doc.year}-01-01` : "",
      thumb: `https://archive.org/services/img/${encodeURIComponent(id)}`,
      source: "archive",
      kind: doc.mediatype === "texts" ? "book" : "web",
      meta: { year: doc.year || null, points: Number(doc.downloads) || 0, authors: creator ? [creator] : [] },
    };
  }).filter(Boolean);
}

async function searchPubMed(q, page = 1) {
  const retstart = (page - 1) * 8;
  const sr = await fetchWithTimeout(
    `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(q.cleanText)}&retstart=${retstart}&retmax=8&sort=relevance&retmode=json`,
    { as: "json", timeout: 3200 }
  );
  const ids = sr?.esearchresult?.idlist || [];
  if (!ids.length) return [];
  const sum = await fetchWithTimeout(
    `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(",")}&retmode=json`,
    { as: "json", timeout: 3200 }
  );
  const res = sum?.result || {};
  return ids.map((id) => {
    const p = res[id];
    if (!p?.title) return null;
    const authors = (p.authors || []).slice(0, 3).map((a) => a.name).filter(Boolean);
    const pubDate = String(p.pubdate || "");
    const yearMatch = pubDate.match(/\d{4}/);
    return {
      title: stripHtml(p.title),
      url: `https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(id)}/`,
      snippet: truncate([p.fulljournalname || p.source, pubDate, authors.join(", ")].filter(Boolean).join(" · "), 260),
      date: yearMatch ? `${yearMatch[0]}-01-01` : "",
      source: "pubmed",
      kind: "paper",
      meta: { authors, year: yearMatch ? Number(yearMatch[0]) : null, venue: p.source || "PubMed" },
    };
  }).filter(Boolean);
}

async function searchCrossRef(q, page = 1) {
  const offset = (page - 1) * 6;
  const d = await fetchWithTimeout(
    `https://api.crossref.org/works?query=${encodeURIComponent(q.cleanText)}&rows=6&offset=${offset}&select=title,DOI,author,published-print,published-online,is-referenced-by-count,container-title,abstract`,
    { as: "json", timeout: 2200 }
  );
  const items = d?.message?.items || [];
  return items.map((w) => {
    const title = stripHtml(w.title?.[0] || "");
    const doi = w.DOI || "";
    if (!title || !doi) return null;
    const year = w["published-print"]?.["date-parts"]?.[0]?.[0] || w["published-online"]?.["date-parts"]?.[0]?.[0] || null;
    const authors = (w.author || []).slice(0, 3).map((a) => [a.given, a.family].filter(Boolean).join(" ")).filter(Boolean);
    const abs = stripHtml(w.abstract || "");
    const venue = w["container-title"]?.[0] || "";
    return {
      title,
      url: `https://doi.org/${doi}`,
      snippet: truncate(abs || [venue, year, authors.join(", ")].filter(Boolean).join(" · "), 260),
      date: year ? `${year}-01-01` : "",
      source: "crossref",
      kind: "paper",
      meta: { authors, year, citations: w["is-referenced-by-count"] || 0, venue },
    };
  }).filter(Boolean);
}

async function searchDuckDuckGo(q, page = 1, { time = "any", safe = true } = {}) {
  if (isCoolingDown("ddg")) throw new Error("DuckDuckGo paused (challenge cooldown)");
  const s = (page - 1) * 20;
  const p = new URLSearchParams({ q: q.raw });
  if (s) p.set("s", String(s));
  if (DDG_DF[time]) p.set("df", DDG_DF[time]);
  if (!safe) p.set("kp", "-1");
  let lastErr = null;
  let blocked = false;
  try {
    const html = await fetchWithTimeout(`https://html.duckduckgo.com/html/?${p}`, {
      timeout: 2200,
      headers: { "User-Agent": BROWSER_UA, "Accept-Language": "en-US,en;q=0.9" },
    });
    if (/anomaly-modal|bots use duckduckgo|captcha/i.test(html.slice(0, 6000))) blocked = true;
    else {
      const parsed = parseDdgHtml(html);
      if (parsed.length) return parsed;
    }
  } catch (e) { lastErr = e; }
  if (blocked) { tripCooldown("ddg"); throw new Error("DuckDuckGo challenge/captcha"); }
  try {
    const html = await fetchWithTimeout(`https://lite.duckduckgo.com/lite/?${p}`, {
      timeout: 2000,
      headers: { "User-Agent": BROWSER_UA, "Accept-Language": "en-US,en;q=0.9" },
    });
    if (/anomaly-modal|captcha/i.test(html.slice(0, 6000))) blocked = true;
    else return parseDdgLite(html);
  } catch (e) { lastErr = e; }
  if (blocked) { tripCooldown("ddg"); throw new Error("DuckDuckGo challenge/captcha"); }
  if (lastErr) throw lastErr;
  return [];
}

async function searchMojeek(q, page = 1, { safe = true } = {}) {
  const p = new URLSearchParams({ q: q.raw });
  if (page > 1) p.set("s", String((page - 1) * 10 + 1));
  if (safe) p.set("safe", "1");
  const html = await fetchWithTimeout(`https://www.mojeek.com/search?${p}`, {
    timeout: 2400,
    headers: { "User-Agent": BROWSER_UA, "Accept-Language": "en-US,en;q=0.9" },
  });
  if (/captcha|blocked/i.test(html.slice(0, 4000))) throw new Error("Mojeek challenge/blocked");
  const out = [];
  const blocks = html.split(/<li[^>]*>\s*<a[^>]+class="[^"]*\btitle\b[^"]*"/i).slice(1);
  for (const b of blocks) {
    const m = b.match(/href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
    if (!m) continue;
    const url = cleanUrl(m[1]);
    const title = stripHtml(m[2]);
    if (!url || !title) continue;
    const s = b.match(/<p[^>]+class="[^"]*\bs\b[^"]*"[^>]*>([\s\S]*?)<\/p>/i);
    const snippet = truncate(stripHtml(s?.[1] || ""), 280);
    out.push({ title, url, snippet, source: "mojeek", kind: "web" });
    if (out.length >= 14) break;
  }
  return out;
}

async function searchMarginalia(q, page = 1) {
  const url = `https://search.marginalia.nu/search?query=${encodeURIComponent(q.cleanText)}${page > 1 ? `&page=${page}` : ""}`;
  const html = await fetchWithTimeout(url, { timeout: 4200, headers: { "User-Agent": BROWSER_UA } });
  const out = [];
  const sections = html.split(/<section\b[^>]*class="[^"]*search-result[^"]*"[^>]*>/i).slice(1);
  for (const sec of sections) {
    const m = sec.match(/<a[^>]+href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
    if (!m) continue;
    const u = cleanUrl(m[1]);
    const title = stripHtml(m[2]);
    if (!u || !title || /marginalia\.nu/i.test(u)) continue;
    const p = sec.match(/<p[^>]*class="[^"]*description[^"]*"[^>]*>([\s\S]*?)<\/p>/i) || sec.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
    const snippet = truncate(stripHtml(p?.[1] || ""), 280);
    out.push({ title, url: u, snippet, source: "marginalia", kind: "web" });
    if (out.length >= 14) break;
  }
  return out;
}

async function searchWikipedia(q, page = 1, limit = 10) {
  const offset = (page - 1) * limit;
  const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q.cleanText)}&srnamespace=0&srlimit=${limit}&sroffset=${offset}&srinfo=suggestion&format=json`;
  const d = await fetchWithTimeout(url, { as: "json", timeout: 3800 });
  const list = d?.query?.search || [];
  const suggestion = d?.query?.searchinfo?.suggestion || "";
  return {
    suggestion: suggestion && suggestion.toLowerCase() !== q.cleanText.toLowerCase() ? stripHtml(suggestion) : "",
    items: list.map((x) => ({
      title: x.title,
      url: `https://en.wikipedia.org/wiki/${encodeURIComponent(x.title.replace(/ /g, "_"))}`,
      snippet: truncate(stripHtml(x.snippet || ""), 280),
      date: x.timestamp || "",
      source: "wiki",
      kind: "wiki",
    })),
  };
}

async function fetchKnowledgeCard(q) {
  const text = q.cleanText.replace(/["']/g, "").trim();
  if (!text || text.length < 2 || text.split(/\s+/).length > 6 || q.sites.length) return null;
  try {
    const sr = await fetchWithTimeout(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(text)}&srlimit=1&format=json`,
      { as: "json", timeout: 3000 }
    );
    const best = sr?.query?.search?.[0]?.title;
    if (best) {
      const sum = await fetchWithTimeout(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(best.replace(/ /g, "_"))}`,
        { as: "json", timeout: 3000 }
      );
      if (sum?.extract && sum.type !== "disambiguation") {
        return {
          source: "Wikipedia",
          title: sum.title || best,
          description: sum.description || "",
          extract: truncate(sum.extract, 460),
          url: sum.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(best.replace(/ /g, "_"))}`,
          thumb: sum.thumbnail?.source || "",
        };
      }
    }
  } catch {}
  // Fallback: DuckDuckGo Instant Answer API (great for software, orgs, concepts)
  try {
    const ia = await fetchWithTimeout(
      `https://api.duckduckgo.com/?q=${encodeURIComponent(text)}&format=json&no_html=1&skip_disambig=1`,
      { as: "json", timeout: 2800 }
    );
    if (ia?.AbstractText && ia?.AbstractURL) {
      const thumb = ia.Image ? (ia.Image.startsWith("http") ? ia.Image : `https://duckduckgo.com${ia.Image}`) : "";
      return {
        source: ia.AbstractSource || "Instant Answer",
        title: ia.Heading || text,
        description: ia.Entity || "",
        extract: truncate(ia.AbstractText, 460),
        url: ia.AbstractURL,
        thumb,
      };
    }
  } catch {}
  return null;
}

async function fetchDictionaryCard(word) {
  if (!word) return null;
  try {
    const d = await fetchWithTimeout(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`, { as: "json", timeout: 2800 });
    const entry = Array.isArray(d) ? d[0] : null;
    if (entry?.meanings?.length) {
      const phonetic = entry.phonetic || entry.phonetics?.find((p) => p.text)?.text || "";
      const audio = entry.phonetics?.find((p) => p.audio)?.audio || "";
      const meanings = entry.meanings.slice(0, 3).map((m) => ({
        pos: m.partOfSpeech || "",
        defs: (m.definitions || []).slice(0, 2).map((df) => ({
          text: df.definition || "",
          example: df.example || "",
        })).filter((df) => df.text),
      })).filter((m) => m.defs.length);
      if (meanings.length) return { word: entry.word || word, phonetic, audio, meanings, url: `https://en.wiktionary.org/wiki/${encodeURIComponent(word)}` };
    }
  } catch {}
  // Fallback: Wiktionary REST API
  try {
    const w = await fetchWithTimeout(`https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(word)}`, { as: "json", timeout: 2800 });
    const en = Array.isArray(w?.en) ? w.en : [];
    const meanings = en.slice(0, 3).map((m) => ({
      pos: String(m.partOfSpeech || "").toLowerCase(),
      defs: (m.definitions || []).slice(0, 2).map((df) => ({
        text: truncate(stripHtml(df.definition || ""), 220),
        example: df.examples?.[0] ? truncate(stripHtml(df.examples[0]), 160) : "",
      })).filter((df) => df.text),
    })).filter((m) => m.defs.length);
    if (meanings.length) return { word, phonetic: "", audio: "", meanings, url: `https://en.wiktionary.org/wiki/${encodeURIComponent(word)}` };
  } catch {}
  return null;
}

async function searchHackerNews(q, page = 1, hits = 12, { time = "any", recent = false } = {}) {
  const p = new URLSearchParams({
    query: q.cleanText,
    tags: "story",
    hitsPerPage: String(hits),
    page: String(Math.max(0, page - 1)),
  });
  if (TIME_MAP_SECONDS[time]) {
    const minTs = Math.floor(Date.now() / 1000) - TIME_MAP_SECONDS[time];
    p.set("numericFilters", `created_at_i>${minTs}`);
  }
  const ep = recent ? "search_by_date" : "search";
  const d = await fetchWithTimeout(`https://hn.algolia.com/api/v1/${ep}?${p}`, { as: "json", timeout: 2800 });
  return (d?.hits || []).map((h) => ({
    title: h.title || h.story_title || "Untitled",
    url: cleanUrl(h.url || `https://news.ycombinator.com/item?id=${h.objectID}`),
    snippet: truncate(
      stripHtml(h.story_text || "") || `${h.points || 0} points · ${h.num_comments || 0} comments by ${h.author || "unknown"} on Hacker News.`,
      250
    ),
    date: h.created_at || "",
    source: "hn",
    kind: "news",
    meta: {
      points: h.points || 0,
      comments: h.num_comments || 0,
      author: h.author || "",
      discussUrl: `https://news.ycombinator.com/item?id=${h.objectID}`,
    },
  })).filter((x) => x.url);
}

async function searchReddit(q, page = 1, { time = "any", safe = true } = {}) {
  const p = new URLSearchParams({
    q: q.cleanText,
    limit: "14",
    sort: time !== "any" ? "top" : "relevance",
    t: REDDIT_T[time] || "all",
    include_over_18: safe ? "off" : "on",
    raw_json: "1",
  });
  if (page > 1) p.set("count", String((page - 1) * 14));
  const d = await fetchWithTimeout(`https://www.reddit.com/search.json?${p}`, {
    as: "json",
    timeout: 4000,
    headers: { "User-Agent": UA },
  });
  return (d?.data?.children || []).map((c) => {
    const r = c.data;
    if (!r?.title || !r?.permalink) return null;
    const url = cleanUrl(`https://www.reddit.com${r.permalink}`);
    return {
      title: decodeEntities(r.title),
      url,
      snippet: truncate(stripHtml(r.selftext || "") || `Posted in r/${r.subreddit} · ${r.score || 0} upvotes · ${r.num_comments || 0} comments.`, 260),
      date: r.created_utc ? new Date(r.created_utc * 1000).toISOString() : "",
      source: "reddit",
      kind: "discussion",
      meta: {
        subreddit: r.subreddit ? `r/${r.subreddit}` : "",
        points: r.score || 0,
        comments: r.num_comments || 0,
        author: r.author || "",
      },
    };
  }).filter(Boolean);
}

async function searchDevTo(q, page = 1) {
  const tag = q.plainTerms[0] || q.cleanText.split(/\s+/)[0] || "";
  const url = `https://dev.to/api/articles?per_page=10&page=${page}&tag=${encodeURIComponent(tag)}`;
  const list = await fetchWithTimeout(url, { as: "json", timeout: 3600 });
  if (!Array.isArray(list)) return [];
  return list.map((a) => ({
    title: a.title || "Untitled",
    url: cleanUrl(a.url),
    snippet: truncate(stripHtml(a.description || ""), 250),
    date: a.published_at || "",
    thumb: a.cover_image || a.social_image || "",
    source: "devto",
    kind: "news",
    meta: {
      author: a.user?.name || "",
      points: a.positive_reactions_count || 0,
      comments: a.comments_count || 0,
      readMin: a.reading_time_minutes || 0,
      tags: (a.tag_list || []).slice(0, 3),
    },
  })).filter((x) => x.url);
}

async function searchSpaceflight(q) {
  const url = `https://api.spaceflightnewsapi.net/v4/articles/?limit=8&search=${encodeURIComponent(q.cleanText)}`;
  const d = await fetchWithTimeout(url, { as: "json", timeout: 3600 });
  return (d?.results || []).map((a) => ({
    title: a.title || "Untitled",
    url: cleanUrl(a.url),
    snippet: truncate(stripHtml(a.summary || ""), 250),
    date: a.published_at || "",
    thumb: a.image_url || "",
    source: "spaceflight",
    kind: "news",
    meta: { outlet: a.news_site || "" },
  })).filter((x) => x.url);
}

async function searchGitHub(q, page = 1) {
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(q.cleanText)}&per_page=12&page=${page}`;
  const d = await fetchWithTimeout(url, {
    as: "json",
    timeout: 4000,
    headers: { Accept: "application/vnd.github+json" },
  });
  return (d?.items || []).map((r) => ({
    title: r.full_name,
    url: cleanUrl(r.html_url),
    snippet: truncate(r.description || "GitHub repository", 260),
    date: r.pushed_at || r.updated_at || "",
    source: "github",
    kind: "code",
    meta: {
      stars: r.stargazers_count || 0,
      forks: r.forks_count || 0,
      language: r.language || "",
      license: r.license?.spdx_id || "",
      topics: (r.topics || []).slice(0, 4),
    },
  })).filter((x) => x.url);
}

async function searchNpm(q) {
  const url = `https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(q.cleanText)}&size=6`;
  const d = await fetchWithTimeout(url, { as: "json", timeout: 3600 });
  return (d?.objects || []).map((o) => {
    const pkg = o.package || {};
    if (!pkg.name) return null;
    return {
      title: `${pkg.name} (${pkg.version || "latest"})`,
      url: cleanUrl(pkg.links?.npm || `https://www.npmjs.com/package/${pkg.name}`),
      snippet: truncate(pkg.description || "npm package", 240),
      date: pkg.date || "",
      source: "npm",
      kind: "package",
      meta: {
        language: "JavaScript",
        version: pkg.version || "",
        install: `npm install ${pkg.name}`,
        topics: (pkg.keywords || []).slice(0, 3),
      },
    };
  }).filter(Boolean);
}

async function searchMdn(q) {
  const url = `https://developer.mozilla.org/api/v1/search?q=${encodeURIComponent(q.cleanText)}&locale=en-US&size=8`;
  const d = await fetchWithTimeout(url, { as: "json", timeout: 3600 });
  return (d?.documents || []).map((doc) => {
    if (!doc?.mdn_url || !doc?.title) return null;
    return {
      title: `${doc.title} — MDN`,
      url: cleanUrl(`https://developer.mozilla.org${doc.mdn_url}`),
      snippet: truncate(stripHtml(doc.summary || ""), 260),
      source: "mdn",
      kind: "code",
      meta: { language: "Web", venue: "MDN Web Docs" },
    };
  }).filter(Boolean);
}

async function searchCrates(q) {
  const url = `https://crates.io/api/v1/crates?q=${encodeURIComponent(q.cleanText)}&per_page=6`;
  const d = await fetchWithTimeout(url, { as: "json", timeout: 3600, headers: { "User-Agent": UA } });
  return (d?.crates || []).map((c) => {
    if (!c?.name) return null;
    return {
      title: `${c.name} (${c.max_stable_version || c.max_version || "latest"})`,
      url: cleanUrl(`https://crates.io/crates/${encodeURIComponent(c.name)}`),
      snippet: truncate(c.description || "Rust crate on crates.io", 240),
      date: c.updated_at || "",
      source: "crates",
      kind: "package",
      meta: {
        language: "Rust",
        version: c.max_stable_version || c.max_version || "",
        install: `cargo add ${c.name}`,
        stars: c.downloads || 0,
      },
    };
  }).filter(Boolean);
}

async function searchPyPI(q) {
  const pkgName = q.cleanText.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-|-$/g, "");
  if (!pkgName || pkgName.length < 2) return [];
  try {
    const d = await fetchWithTimeout(`https://pypi.org/pypi/${encodeURIComponent(pkgName)}/json`, { as: "json", timeout: 3000 });
    const info = d?.info;
    if (!info?.name) return [];
    return [{
      title: `${info.name} (${info.version || "latest"})`,
      url: cleanUrl(info.package_url || `https://pypi.org/project/${encodeURIComponent(info.name)}/`),
      snippet: truncate(info.summary || "Python package on PyPI", 240),
      source: "pypi",
      kind: "package",
      meta: {
        language: "Python",
        version: info.version || "",
        install: `pip install ${info.name}`,
      },
    }];
  } catch {
    return [];
  }
}

async function searchGutendex(q) {
  const url = `https://gutendex.com/books/?search=${encodeURIComponent(q.cleanText)}`;
  const d = await fetchWithTimeout(url, { as: "json", timeout: 3800 });
  return (d?.results || []).slice(0, 6).map((b) => {
    const authors = (b.authors || []).map((a) => a.name).filter(Boolean);
    const fm = b.formats || {};
    const cover = Object.entries(fm).find(([k]) => k.startsWith("image/"))?.[1] || "";
    return {
      title: b.title || "Untitled ebook",
      url: `https://www.gutenberg.org/ebooks/${b.id}`,
      snippet: [authors.slice(0, 2).join(", "), b.download_count ? `${b.download_count.toLocaleString()} downloads` : "", "Public domain ebook"].filter(Boolean).join(" · "),
      thumb: cover,
      source: "gutenberg",
      kind: "book",
      meta: { authors: authors.slice(0, 3), openAccess: true, venue: "Project Gutenberg" },
    };
  });
}

async function searchStackOverflow(q, page = 1) {
  const url = `https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&q=${encodeURIComponent(q.cleanText)}&site=stackoverflow&pagesize=12&page=${page}`;
  const d = await fetchWithTimeout(url, { as: "json", timeout: 4000 });
  return (d?.items || []).map((it) => ({
    title: decodeEntities(it.title || "Untitled"),
    url: cleanUrl(it.link),
    snippet: `Score ${it.score || 0} · ${it.answer_count || 0} answer${it.answer_count === 1 ? "" : "s"}${it.is_answered ? " (answered)" : ""} · Tags: ${(it.tags || []).slice(0, 5).join(", ")}`,
    date: it.last_activity_date ? new Date(it.last_activity_date * 1000).toISOString() : "",
    source: "stackoverflow",
    kind: "code",
    meta: {
      points: it.score || 0,
      answers: it.answer_count || 0,
      answered: !!it.is_answered,
      tags: (it.tags || []).slice(0, 4),
    },
  })).filter((x) => x.url);
}

async function searchOpenAlex(q, page = 1) {
  const url = `https://api.openalex.org/works?search=${encodeURIComponent(q.cleanText)}&per-page=10&page=${page}`;
  const d = await fetchWithTimeout(url, { as: "json", timeout: 4200 });
  return (d?.results || []).map((w) => {
    const authors = (w.authorships || []).slice(0, 3).map((a) => a.author?.display_name).filter(Boolean);
    const oaUrl = w.open_access?.oa_url || w.primary_location?.landing_page_url || (w.doi ? `https://doi.org/${w.doi.replace(/^https?:\/\/doi\.org\//i, "")}` : "");
    return {
      title: stripHtml(w.title || w.display_name || "Untitled paper"),
      url: cleanUrl(oaUrl),
      snippet: truncate(
        [
          authors.length ? authors.join(", ") : "",
          w.publication_year || "",
          w.cited_by_count ? `${w.cited_by_count.toLocaleString()} citations` : "",
          w.primary_location?.source?.display_name || "",
        ].filter(Boolean).join(" · "),
        260
      ),
      date: w.publication_date || (w.publication_year ? `${w.publication_year}-01-01` : ""),
      source: "openalex",
      kind: "paper",
      meta: {
        authors,
        year: w.publication_year || null,
        citations: w.cited_by_count || 0,
        openAccess: !!w.open_access?.is_oa,
        venue: w.primary_location?.source?.display_name || "",
      },
    };
  }).filter((x) => x.url);
}

async function searchArxiv(q, page = 1) {
  const start = (page - 1) * 8;
  const url = `https://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(q.cleanText)}&start=${start}&max_results=8&sortBy=relevance&sortOrder=descending`;
  const xml = await fetchWithTimeout(url, { as: "text", timeout: 2800 });
  const entries = xml.split("<entry>").slice(1);
  return entries.map((e) => {
    const title = stripHtml(e.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || "");
    const id = (e.match(/<id>([\s\S]*?)<\/id>/i)?.[1] || "").trim();
    const summary = truncate(stripHtml(e.match(/<summary>([\s\S]*?)<\/summary>/i)?.[1] || ""), 260);
    const published = (e.match(/<published>([\s\S]*?)<\/published>/i)?.[1] || "").trim();
    const authors = [...e.matchAll(/<name>([\s\S]*?)<\/name>/gi)].slice(0, 3).map((m) => stripHtml(m[1]));
    return {
      title,
      url: cleanUrl(id.replace(/^http:/i, "https:")),
      snippet: summary,
      date: published,
      source: "arxiv",
      kind: "paper",
      meta: { authors, year: published ? Number(published.slice(0, 4)) : null, openAccess: true, venue: "arXiv" },
    };
  }).filter((x) => x.title && x.url);
}

async function searchOpenLibrary(q, page = 1) {
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(q.cleanText)}&page=${page}&limit=8&fields=key,title,author_name,first_publish_year,cover_i,edition_count`;
  const d = await fetchWithTimeout(url, { as: "json", timeout: 2600 });
  return (d?.docs || []).map((b) => ({
    title: b.title || "Untitled book",
    url: `https://openlibrary.org${b.key}`,
    snippet: [b.author_name?.slice(0, 3).join(", "), b.first_publish_year, b.edition_count ? `${b.edition_count} editions` : ""].filter(Boolean).join(" · "),
    date: b.first_publish_year ? `${b.first_publish_year}-01-01` : "",
    thumb: b.cover_i ? `https://covers.openlibrary.org/b/id/${Number(b.cover_i)}-M.jpg` : "",
    source: "openlibrary",
    kind: "book",
    meta: { authors: (b.author_name || []).slice(0, 3), year: b.first_publish_year || null },
  }));
}

async function searchWikimediaImages(q, page = 1) {
  const offset = (page - 1) * 18;
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(q.cleanText + " filetype:bitmap")}&gsrlimit=18&gsroffset=${offset}&prop=imageinfo&iiprop=url|mime|size|extmetadata&iiurlwidth=480&format=json`;
  const d = await fetchWithTimeout(url, { as: "json", timeout: 4200 });
  const pages = Object.values(d?.query?.pages || {});
  return pages.map((p) => {
    const info = p.imageinfo?.[0];
    if (!info || !/^image\//.test(info.mime || "")) return null;
    const title = String(p.title || "").replace(/^File:/i, "").replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ");
    return {
      title,
      url: info.descriptionurl || info.url,
      imageUrl: info.url,
      thumb: info.thumburl || info.url,
      snippet: truncate(stripHtml(info.extmetadata?.ImageDescription?.value || ""), 160),
      source: "commons",
      kind: "image",
      meta: {
        width: info.width || 0,
        height: info.height || 0,
        license: stripHtml(info.extmetadata?.LicenseShortName?.value || "Wikimedia"),
      },
    };
  }).filter(Boolean);
}

async function searchOpenverseImages(q, page = 1, { safe = true } = {}) {
  const p = new URLSearchParams({ q: q.cleanText, page: String(page), page_size: "14" });
  if (!safe) p.set("mature", "true");
  const d = await fetchWithTimeout(`https://api.openverse.org/v1/images/?${p}`, { as: "json", timeout: 4200 });
  return (d?.results || []).map((r) => ({
    title: r.title || "Untitled image",
    url: cleanUrl(r.foreign_landing_url || r.url),
    imageUrl: r.url,
    thumb: r.thumbnail || r.url,
    snippet: [r.creator, r.source, r.license ? r.license.toUpperCase() : ""].filter(Boolean).join(" · "),
    source: "openverse",
    kind: "image",
    meta: {
      width: r.width || 0,
      height: r.height || 0,
      license: r.license ? `CC ${r.license.toUpperCase()}` : "Open license",
    },
  })).filter((x) => x.url && x.thumb);
}

async function searchWikisource(q, page = 1) {
  const offset = (page - 1) * 10;
  const url = `https://en.wikisource.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q.cleanText)}&srnamespace=0&srlimit=10&sroffset=${offset}&format=json`;
  const d = await fetchWithTimeout(url, { as: "json", timeout: 3800 });
  return (d?.query?.search || []).map((x) => ({
    title: x.title,
    url: `https://en.wikisource.org/wiki/${encodeURIComponent(x.title.replace(/ /g, "_"))}`,
    snippet: truncate(stripHtml(x.snippet || ""), 260),
    source: "wikisource",
    kind: "wiki",
  }));
}

// ---------- deduplication, operator filtering & ranking ----------

function matchesOperators(item, q, time = "any") {
  const hay = `${item.title} ${item.snippet} ${item.url}`.toLowerCase();
  const h = displayHost(item.url).toLowerCase();
  const pathL = (item.url || "").toLowerCase();

  if (q.sites.length && !q.sites.some((s) => h === s || h.endsWith("." + s))) return false;
  if (q.excludes.some((ex) => {
    const escaped = ex.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}([^\\p{L}\\p{N}]|$)`, "iu").test(hay);
  })) return false;
  if (q.intitles.some((it) => !item.title.toLowerCase().includes(it))) return false;
  if (q.inurls?.length && q.inurls.some((iu) => !pathL.includes(iu))) return false;
  if (q.filetypes?.length && !q.filetypes.some((ft) => pathL.includes("." + ft) || pathL.endsWith("/" + ft))) return false;

  if (q.afterYear || q.beforeYear) {
    const yearMatch = (item.date || "").match(/^(\d{4})/);
    const y = yearMatch ? Number(yearMatch[1]) : (item.meta?.year || null);
    if (y) {
      if (q.afterYear && y < q.afterYear) return false;
      if (q.beforeYear && y > q.beforeYear) return false;
    }
  }

  if (TIME_MAP_SECONDS[time] && item.date) {
    const ts = Date.parse(item.date);
    if (Number.isFinite(ts) && (Date.now() - ts) / 1000 > TIME_MAP_SECONDS[time] * 1.15) return false;
  }
  return true;
}

function hasWord(hay, term) {
  if (!hay || !term) return false;
  if (term.length <= 3) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}([^\\p{L}\\p{N}]|$)`, "iu").test(hay);
  }
  return hay.includes(term);
}

function scoreItem(item, q, rankIndex = 0) {
  const titleL = (item.title || "").toLowerCase();
  const snipL = (item.snippet || "").toLowerCase();
  const hostL = displayHost(item.url).toLowerCase();
  const pathL = (item.url || "").toLowerCase();

  let score = 0;
  let matchedTerms = 0;
  let titleHits = 0;

  for (const term of q.plainTerms) {
    // Longer query terms carry slightly higher specificity (IDF-lite)
    const w = 1 + Math.min(0.65, Math.max(0, (term.length - 4) * 0.08));
    let hit = false;
    if (hasWord(titleL, term)) { score += 7.4 * w; hit = true; titleHits++; }
    if (hasWord(hostL, term)) { score += 4.2 * w; hit = true; }
    if (pathL.includes(term)) { score += 1.4 * w; hit = true; }
    if (hasWord(snipL, term)) { score += 2.8 * w; hit = true; }
    if (hit) matchedTerms++;
  }

  // Full query coverage bonus
  if (q.plainTerms.length > 1 && matchedTerms === q.plainTerms.length) {
    score += 7.5;
  }
  if (q.plainTerms.length > 1 && titleHits === q.plainTerms.length) {
    score += 4.0;
  }

  const fullQ = q.cleanText.replace(/["']/g, "").toLowerCase();
  if (fullQ.length >= 3) {
    if (titleL === fullQ) score += 18;
    else if (titleL.startsWith(fullQ)) score += 11;
    else if (titleL.includes(fullQ)) score += 8;
    if (snipL.includes(fullQ)) score += 4;
  }

  for (const p of q.phrases) {
    const pl = p.toLowerCase();
    if (titleL.includes(pl)) score += 11;
    else if (snipL.includes(pl)) score += 6;
    else score -= 5;
  }

  // Disambiguation pages should rank slightly below primary articles
  if (/\(disambiguation\)/i.test(item.title || "")) score -= 6;

  // Question / how-to queries favor authoritative explainers
  if (q.isQuestion && /(wikipedia|britannica|mozilla|stackoverflow|docs\.|ietf\.org|nasa\.gov|nih\.gov)/.test(hostL)) {
    score += 3.2;
  }

  // Reciprocal Rank Fusion (RRF) style upstream boost
  score += 12.0 / (rankIndex + 4);

  // Multi-source corroboration bonus
  const srcCount = item.sources?.length || 1;
  if (srcCount > 1) score += (srcCount - 1) * 7.0;

  // Rich snippet quality bonus
  if ((item.snippet || "").length >= 90) score += 1.6;

  // Domain authority multiplier & low-signal demotion
  const auth = AUTHORITY_HOSTS.get(hostL) || 1.0;
  score *= auth;
  if (DEMOTE_HOSTS.test(hostL)) score *= 0.68;

  if (item.date) {
    const ts = Date.parse(item.date);
    if (Number.isFinite(ts)) {
      const daysOld = Math.max(0, (Date.now() - ts) / 864e5);
      if (daysOld < 7) score += 2.6;
      else if (daysOld < 30) score += 1.6;
      else if (daysOld < 365) score += 0.7;
    }
  }

  if (item.meta?.stars) score += Math.min(4.2, Math.log10(item.meta.stars + 1));
  if (item.meta?.citations) score += Math.min(4.2, Math.log10(item.meta.citations + 1));
  if (item.meta?.points) score += Math.min(3.2, Math.log10(item.meta.points + 1));
  if (item.meta?.answered) score += 1.8;

  return score;
}

function buildDirectAnswer(q, results, answer) {
  if (answer?.extract) return null; // Knowledge card already covers it cleanly
  if (!results?.length || (!q.isQuestion && q.plainTerms.length < 2)) return null;
  const top = results.find((r) => (r.snippet || "").length >= 85 && !/\(disambiguation\)/i.test(r.title || ""));
  if (!top) return null;
  return {
    title: top.title,
    url: top.url,
    host: top.host,
    snippet: top.snippet,
    source: SOURCE_LABELS[top.sources?.[0]] || top.host,
  };
}

function mergeAndRank(rawLists, q, { sort = "relevance", time = "any", maxPerHost = 3, limit = 30, tab = "web" } = {}) {
  const byKey = new Map();

  for (const { source, items } of rawLists) {
    if (!Array.isArray(items)) continue;
    items.forEach((item, idx) => {
      if (!item || !item.url || !item.title) return;
      if (!matchesOperators(item, q, time)) return;
      const key = canonicalKey(item.url);
      const existing = byKey.get(key);
      if (existing) {
        if (!existing.sources.includes(source)) existing.sources.push(source);
        if ((item.snippet || "").length > (existing.snippet || "").length) existing.snippet = item.snippet;
        if (!existing.thumb && item.thumb) existing.thumb = item.thumb;
        if (!existing.date && item.date) existing.date = item.date;
        if (!existing.meta && item.meta) existing.meta = item.meta;
        existing._bestRank = Math.min(existing._bestRank, idx);
      } else {
        byKey.set(key, {
          ...item,
          host: displayHost(item.url),
          breadcrumb: breadcrumbOf(item.url),
          sources: [source],
          _bestRank: idx,
        });
      }
    });
  }

  const all = [...byKey.values()].map((item) => {
    let score = scoreItem(item, q, item._bestRank);
    if (tab === "papers" && item.kind === "paper") score += 7.5;
    if (tab === "news" && item.date) {
      const daysOld = Math.max(0, (Date.now() - Date.parse(item.date)) / 864e5);
      if (daysOld < 2) score += 8.0;
      else if (daysOld < 7) score += 5.0;
      else if (daysOld < 30) score += 2.5;
      else if (daysOld > 365) score -= 4.0;
    }
    const { _bestRank, ...clean } = item;
    return { ...clean, score: Math.round(score * 100) / 100 };
  });

  if (sort === "date") {
    all.sort((a, b) => (Date.parse(b.date || "") || 0) - (Date.parse(a.date || "") || 0) || b.score - a.score);
  } else {
    all.sort((a, b) => b.score - a.score);
  }

  if (maxPerHost > 0 && q.sites.length === 0) {
    const kept = [];
    const deferred = [];
    const hostCounts = new Map();
    for (const item of all) {
      const c = hostCounts.get(item.host) || 0;
      if (c < maxPerHost) {
        kept.push(item);
        hostCounts.set(item.host, c + 1);
      } else {
        deferred.push(item);
      }
    }
    return [...kept, ...deferred].slice(0, limit);
  }

  return all.slice(0, limit);
}

function buildRelatedQueries(q, results) {
  const counts = new Map();
  const qSet = new Set(q.plainTerms);
  for (const r of results.slice(0, 16)) {
    const words = `${r.title} ${r.snippet}`
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((w) => w.length >= 4 && !STOPWORDS.has(w) && !qSet.has(w) && !/^\d+$/.test(w));
    const seen = new Set();
    for (const w of words) {
      if (seen.has(w)) continue;
      seen.add(w);
      counts.set(w, (counts.get(w) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .filter(([, c]) => c >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([w]) => `${q.cleanText.replace(/["']/g, "")} ${w}`);
}

// ---------- public API ----------

const VALID_TABS = new Set(["web", "images", "papers", "news", "discussions", "code", "wiki"]);
const VALID_TIMES = new Set(["any", "day", "week", "month", "year"]);

export const SOURCE_LABELS = {
  bing: "Bing Web",
  ddg: "DuckDuckGo",
  mojeek: "Mojeek",
  wiby: "Wiby",
  marginalia: "Marginalia",
  archive: "Internet Archive",
  wiki: "Wikipedia",
  wikisource: "Wikisource",
  hn: "Hacker News",
  reddit: "Reddit",
  devto: "DEV",
  spaceflight: "Spaceflight News",
  github: "GitHub",
  npm: "npm",
  pypi: "PyPI",
  crates: "crates.io",
  mdn: "MDN",
  gutenberg: "Gutenberg",
  stackoverflow: "Stack Overflow",
  openalex: "OpenAlex",
  arxiv: "arXiv",
  pubmed: "PubMed",
  crossref: "CrossRef",
  openlibrary: "Open Library",
  commons: "Wikimedia Commons",
  openverse: "Openverse",
};

export async function nativeSearch(params = {}) {
  const t0 = Date.now();
  const rawQ = String(params.q || "").trim();
  const tab = VALID_TABS.has(params.tab) ? params.tab : "web";
  const page = Math.max(1, Math.min(10, Number(params.page) || 1));
  const sort = params.sort === "date" ? "date" : "relevance";
  const time = VALID_TIMES.has(params.time) ? params.time : "any";
  const safe = params.safe !== "0" && params.safe !== "false";
  const disabled = new Set(String(params.excludeSources || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean));
  const excludedHosts = new Set(String(params.excludeHosts || "").split(",").map((s) => s.trim().toLowerCase().replace(/^www\./, "")).filter(Boolean));

  if (!rawQ) {
    return {
      query: "", tab, page, sort, time, safe, tookMs: 0, total: 0,
      didYouMean: "", answer: null, dictionary: null,
      results: [], sources: [], related: [], operators: {},
    };
  }

  const cacheKey = `v3:${tab}:${page}:${sort}:${time}:${safe ? 1 : 0}:${[...disabled].sort().join(",")}:${[...excludedHosts].sort().join(",")}:${rawQ.toLowerCase()}`;
  const cached = cacheGet(cacheKey);
  if (cached) return { ...cached, cached: true, tookMs: Date.now() - t0 };

  const q = parseQuery(rawQ);
  const jobs = [];
  const addJob = (source, fn) => {
    if (disabled.has(source)) return;
    const s0 = Date.now();
    jobs.push({
      source,
      promise: fn().then(
        (val) => ({ val, ms: Date.now() - s0 }),
        (err) => { throw Object.assign(err || new Error("fail"), { ms: Date.now() - s0 }); }
      ),
    });
  };

  let knowledgePromise = null;
  let dictPromise = null;

  if (tab === "web") {
    addJob("bing", () => searchBingRss(q, page, { time, safe }));
    addJob("ddg", () => searchDuckDuckGo(q, page, { time, safe }));
    addJob("wiby", () => searchWiby(q, page));
    addJob("wiki", () => searchWikipedia(q, page, 8));
    addJob("archive", () => searchArchiveOrg(q, page));
    addJob("hn", () => searchHackerNews(q, page, 6, { time }));
    if (q.intent === "code") { addJob("github", () => searchGitHub(q, page)); addJob("stackoverflow", () => searchStackOverflow(q, page)); addJob("mdn", () => searchMdn(q)); }
    if (q.intent === "papers") { addJob("openalex", () => searchOpenAlex(q, page)); addJob("pubmed", () => searchPubMed(q, page)); }
    if (q.intent === "discussions") addJob("reddit", () => searchReddit(q, page, { time, safe }));
    if (page === 1 && !disabled.has("wiki")) knowledgePromise = fetchKnowledgeCard(q);
    if (page === 1 && q.defineWord) dictPromise = fetchDictionaryCard(q.defineWord);
  } else if (tab === "images") {
    addJob("commons", () => searchWikimediaImages(q, page));
    addJob("openverse", () => searchOpenverseImages(q, page, { safe }));
  } else if (tab === "papers") {
    addJob("pubmed", () => searchPubMed(q, page));
    addJob("openalex", () => searchOpenAlex(q, page));
    addJob("arxiv", () => searchArxiv(q, page));
    addJob("crossref", () => searchCrossRef(q, page));
    addJob("openlibrary", () => searchOpenLibrary(q, page));
    if (page === 1) addJob("gutenberg", () => searchGutendex(q));
  } else if (tab === "news") {
    addJob("bing", () => searchBingRss(q, page, { time: time === "any" ? "week" : time, safe, suffix: "news" }));
    addJob("hn", () => searchHackerNews(q, page, 15, { time, recent: true }));
    addJob("devto", () => searchDevTo(q, page));
    addJob("spaceflight", () => searchSpaceflight(q));
  } else if (tab === "discussions") {
    addJob("bing", () => searchBingRss({ ...q, raw: `${q.raw} (site:reddit.com OR site:news.ycombinator.com OR site:stackoverflow.com)` }, page, { time, safe }));
    addJob("reddit", () => searchReddit(q, page, { time, safe }));
    addJob("hn", () => searchHackerNews(q, page, 14, { time }));
    addJob("stackoverflow", () => searchStackOverflow(q, page));
  } else if (tab === "code") {
    addJob("bing", () => searchBingRss({ ...q, raw: `${q.raw} documentation OR github` }, page, { time, safe }));
    addJob("mdn", () => searchMdn(q));
    addJob("github", () => searchGitHub(q, page));
    addJob("stackoverflow", () => searchStackOverflow(q, page));
    addJob("npm", () => searchNpm(q));
    addJob("pypi", () => searchPyPI(q));
    addJob("crates", () => searchCrates(q));
  } else if (tab === "wiki") {
    addJob("wiki", () => searchWikipedia(q, page, 12));
    addJob("wikisource", () => searchWikisource(q, page));
    addJob("archive", () => searchArchiveOrg(q, page));
    if (page === 1) knowledgePromise = fetchKnowledgeCard(q);
  }

  const [settled, answer, dictionary] = await Promise.all([
    Promise.allSettled(jobs.map((j) => j.promise)),
    knowledgePromise ? knowledgePromise.catch(() => null) : Promise.resolve(null),
    dictPromise ? dictPromise.catch(() => null) : Promise.resolve(null),
  ]);

  const rawLists = [];
  const sources = [];
  let didYouMean = "";

  settled.forEach((res, i) => {
    const src = jobs[i].source;
    if (res.status === "fulfilled") {
      const { val, ms } = res.value;
      const items = Array.isArray(val) ? val : (Array.isArray(val?.items) ? val.items : []);
      if (val?.suggestion && !didYouMean) didYouMean = val.suggestion;
      rawLists.push({ source: src, items });
      sources.push({ id: src, name: SOURCE_LABELS[src] || src, count: items.length, ms, ok: true });
    } else {
      sources.push({ id: src, name: SOURCE_LABELS[src] || src, count: 0, ms: res.reason?.ms || 0, ok: false });
    }
  });

  const maxPerHost = tab === "images" || tab === "wiki" || tab === "code" || tab === "discussions" ? 0 : 3;
  const limit = tab === "images" ? 36 : 30;
  let results = mergeAndRank(rawLists, q, { sort, time, maxPerHost, limit: excludedHosts.size ? limit + 25 : limit, tab });
  if (excludedHosts.size) {
    results = results.filter((r) => !excludedHosts.has((r.host || "").toLowerCase().replace(/^www\./, ""))).slice(0, limit);
  }
  const related = tab === "images" ? [] : buildRelatedQueries(q, results);
  const directAnswer = tab === "web" && page === 1 ? buildDirectAnswer(q, results, answer) : null;

  const payload = {
    query: rawQ,
    tab,
    page,
    sort,
    time,
    safe,
    intent: q.intent,
    tookMs: Date.now() - t0,
    total: results.length,
    didYouMean,
    answer,
    directAnswer,
    dictionary,
    results,
    sources,
    related,
    operators: {
      sites: q.sites,
      excludes: q.excludes,
      phrases: q.phrases,
      intitles: q.intitles,
      inurls: q.inurls,
      filetypes: q.filetypes,
      afterYear: q.afterYear,
      beforeYear: q.beforeYear,
    },
  };

  if (sources.some((s) => s.ok && s.count > 0)) {
    cacheSet(cacheKey, payload, 5 * 60_000);
  }
  return payload;
}

export async function nativeSuggest(params = {}) {
  const q = String(params.q || "").trim().slice(0, 140);
  if (q.length < 2) return { query: q, suggestions: [] };

  const cacheKey = `suggest:${q.toLowerCase()}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  const [ddgRes, wikiRes] = await Promise.allSettled([
    fetchWithTimeout(`https://duckduckgo.com/ac/?q=${encodeURIComponent(q)}&type=list`, { as: "json", timeout: 2200 }),
    fetchWithTimeout(`https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(q)}&limit=6&format=json`, { as: "json", timeout: 2200 }),
  ]);

  const seen = new Set();
  const suggestions = [];
  const push = (text, source) => {
    const t = String(text || "").trim();
    if (!t) return;
    const k = t.toLowerCase();
    if (seen.has(k) || k === q.toLowerCase()) return;
    seen.add(k);
    suggestions.push({ text: t, source });
  };

  if (ddgRes.status === "fulfilled" && Array.isArray(ddgRes.value?.[1])) {
    ddgRes.value[1].slice(0, 6).forEach((s) => push(s, "web"));
  }
  if (wikiRes.status === "fulfilled" && Array.isArray(wikiRes.value?.[1])) {
    wikiRes.value[1].slice(0, 4).forEach((s) => push(s, "wiki"));
  }

  const out = { query: q, suggestions: suggestions.slice(0, 8) };
  if (suggestions.length) cacheSet(cacheKey, out, 10 * 60_000);
  return out;
}
