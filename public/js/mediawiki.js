// Any MediaWiki wiki: Wikipedia and its sister projects, Fandom, Miraheze, or a wiki you name.
// Requests go straight from the browser (origin=*); if a wiki blocks that, Kitsune's server fetches the JSON.
import { api } from "./util.js";

async function getJSON(url) {
  let data;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!r.ok) throw new Error(String(r.status));
    data = await r.json();
  } catch {
    const v = await api("feed?as=json&url=" + encodeURIComponent(url));
    try { data = typeof v === "string" ? JSON.parse(v) : v; }
    catch { throw new Error("The wiki returned an unreadable response."); }
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("The wiki returned an unreadable response.");
  if (data.error) {
    const error = new Error(data.error.info || "The wiki rejected this request.");
    error.code = data.error.code;
    throw error;
  }
  return data;
}
const q = (w, params) => `${w.api}?${new URLSearchParams({ format: "json", origin: "*", formatversion: "2", ...params })}`;

// Work out a wiki's API address from a name or any link to it.
export function apiFromInput(input) {
  let s = String(input || "").trim();
  if (!s) throw new Error("Type a wiki's address, like onepiece.fandom.com or mentalblock.miraheze.org.");
  if (/^(?:[a-z]{2,3}(-[a-z]+)?|simple)$/i.test(s)) return `https://${s.toLowerCase()}.wikipedia.org/w/api.php`; // a language code → that Wikipedia
  if (!/^https?:\/\//i.test(s)) s = "https://" + s;
  const u = new URL(s);
  if (/\/api\.php$/.test(u.pathname)) return u.origin + u.pathname;
  if (u.hostname.endsWith(".fandom.com")) {
    const lang = u.pathname.match(/^\/([a-z]{2,3}(-[a-z]+)?)\/(wiki|$)/i)?.[1];
    return `${u.origin}${lang ? "/" + lang : ""}/api.php`;
  }
  if (/\.(wikipedia|wikibooks|wikivoyage|wikiquote|wiktionary|wikinews|wikiversity|wikisource|miraheze|wikimedia)\.org$/.test(u.hostname) || u.hostname.endsWith(".wikiquote.org")) return `${u.origin}/w/api.php`;
  return `${u.origin}/w/api.php`; // the usual place; we try /api.php next if this fails
}

export async function discover(input) {
  const tries = [apiFromInput(input)];
  if (tries[0].endsWith("/w/api.php")) tries.push(tries[0].replace("/w/api.php", "/api.php"));
  for (const apiUrl of tries) {
    try {
      const d = await getJSON(`${apiUrl}?${new URLSearchParams({ action: "query", meta: "siteinfo", siprop: "general|rightsinfo", format: "json", origin: "*", formatversion: "2" })}`);
      const g = d.query?.general;
      if (!g) continue;
      return {
        id: new URL(apiUrl).hostname.replace(/\./g, "-") + (new URL(apiUrl).pathname.match(/^\/([a-z]{2,3}(?:-[a-z]+)?)\/api\.php/)?.[1] ? "-" + RegExp.$1 : ""),
        name: g.sitename, api: apiUrl, base: g.server.replace(/^\/\//, "https://") + g.articlepath.replace("$1", ""),
        main: g.mainpage, logo: (g.logo || "").replace(/^\/\//, "https://") || null, lang: g.lang,
        license: d.query.rightsinfo?.text || "", licenseUrl: d.query.rightsinfo?.url || "",
      };
    } catch {}
  }
  throw new Error("Couldn't find a MediaWiki wiki at that address. Try the wiki's main page link.");
}

export async function search(w, text, offset = 0) {
  const d = await getJSON(q(w, { action: "query", list: "search", srsearch: text, srlimit: "20", sroffset: String(offset), srprop: "snippet|wordcount|timestamp" }));
  const strip = (s) => String(s || "").replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&#0?39;/g, "'");
  return { total: d.query?.searchinfo?.totalhits ?? null, next: d.continue?.sroffset ?? null, results: (d.query?.search || []).map((r) => ({ title: r.title, snippet: strip(r.snippet), words: r.wordcount })) };
}

export async function random(w) {
  const d = await getJSON(q(w, { action: "query", list: "random", rnnamespace: "0", rnlimit: "1" }));
  return d.query?.random?.[0]?.title;
}

export async function randomMany(w, limit = 6) {
  const d = await getJSON(q(w, { action: "query", list: "random", rnnamespace: "0", rnlimit: String(limit) }));
  return (d.query?.random || []).map((r) => r.title);
}

export async function suggest(w, text, limit = 8) {
  if (!text?.trim()) return [];
  const d = await getJSON(q(w, { action: "opensearch", search: text.trim(), limit: String(limit), namespace: "0", redirects: "resolve" }));
  const titles = Array.isArray(d?.[1]) ? d[1] : [];
  const descs = Array.isArray(d?.[2]) ? d[2] : [];
  return titles.map((title, i) => ({ title, desc: descs[i] || "" }));
}

export async function wikiStats(w) {
  const d = await getJSON(q(w, { action: "query", meta: "siteinfo", siprop: "statistics" }));
  return d.query?.statistics || null;
}

export async function recentChanges(w, limit = 12) {
  const d = await getJSON(q(w, {
    action: "query", list: "recentchanges", rcnamespace: "0", rctype: "edit|new",
    rcprop: "title|timestamp|user|comment|sizes", rclimit: String(limit),
  }));
  return (d.query?.recentchanges || []).map((c) => ({
    title: c.title,
    type: c.type,
    user: c.user || "",
    comment: c.comment || "",
    delta: (c.newlen ?? 0) - (c.oldlen ?? 0),
    at: c.timestamp ? Math.floor(Date.parse(c.timestamp) / 1000) : 0,
  }));
}

export async function backlinks(w, title, limit = 30) {
  const d = await getJSON(q(w, { action: "query", list: "backlinks", bltitle: title, blnamespace: "0", bllimit: String(limit) }));
  return (d.query?.backlinks || []).map((b) => b.title);
}

export async function allPages(w, prefix = "", cont = null, limit = 40) {
  const d = await getJSON(q(w, {
    action: "query", list: "allpages", apnamespace: "0", aplimit: String(limit),
    apfilterredir: "nonredirects",
    ...(prefix ? { apprefix: prefix } : {}),
    ...(cont ? { apcontinue: cont } : {}),
  }));
  return {
    pages: (d.query?.allpages || []).map((p) => p.title),
    next: d.continue?.apcontinue || null,
  };
}

export async function allCategories(w, prefix = "", cont = null, limit = 45) {
  const d = await getJSON(q(w, {
    action: "query", list: "allcategories", acprop: "size", acmin: "2", aclimit: String(limit),
    ...(prefix ? { acprefix: prefix } : {}),
    ...(cont ? { accontinue: cont } : {}),
  }));
  return {
    cats: (d.query?.allcategories || []).map((c) => ({ name: c.category, pages: c.pages ?? 0 })),
    next: d.continue?.accontinue || null,
  };
}

const previewCache = new Map();
export async function preview(w, title) {
  const key = `${w.id}::${title}`;
  if (previewCache.has(key)) return previewCache.get(key);
  const d = await getJSON(q(w, {
    action: "query", titles: title, prop: "extracts|pageimages",
    exintro: "1", explaintext: "1", exsentences: "3",
    piprop: "thumbnail", pithumbsize: "240", redirects: "1",
  }));
  const p = (d.query?.pages || [])[0];
  if (!p || p.missing) return null;
  const res = {
    title: p.title,
    extract: (p.extract || "").trim(),
    thumb: p.thumbnail?.source || null,
  };
  if (previewCache.size > 200) previewCache.clear();
  previewCache.set(key, res);
  return res;
}

export async function revisions(w, title, limit = 15) {
  const d = await getJSON(q(w, {
    action: "query", titles: title, prop: "revisions",
    rvprop: "ids|timestamp|user|comment|size", rvlimit: String(limit), redirects: "1",
  }));
  const p = (d.query?.pages || [])[0];
  return (p?.revisions || []).map((r) => ({
    revid: r.revid,
    user: r.user || "contributor",
    comment: r.comment || "",
    size: r.size ?? 0,
    at: r.timestamp ? Math.floor(Date.parse(r.timestamp) / 1000) : 0,
  }));
}

const DROP = "script, style, link, meta, .mw-editsection, .noprint, .navbox, .vertical-navbox, .sistersitebox, .mbox-small, .ambox, .metadata, .reference-cadre, .mw-empty-elt, .portal-bar, .toc, #toc, .hatnote ~ .hatnote, .article-tabs, .wds-tabs, .reviews, .mw-references-wrap .mw-cite-backlink, .catlinks, .printfooter, .shortdescription, .mw-jump-link, .gallerytext .gallerybox ~ br, figure[typeof~='mw:File/Thumb'] figcaption:empty";

// One article, cleaned up for reading. Links to other articles stay inside Kitsune.
export async function page(w, title) {
  let d;
  try { d = await getJSON(q(w, { action: "parse", page: title, prop: "text|displaytitle|sections|langlinks|categories", redirects: "1", disableeditsection: "1", disabletoc: "1" })); }
  catch (error) {
    if (error.code === "missingtitle") throw new Error(`“${title}” isn't on ${w.name}.`);
    throw error;
  }
  if (!d.parse || typeof d.parse.text !== "string") throw new Error("The wiki did not return readable page content.");
  const doc = new DOMParser().parseFromString(`<div>${d.parse.text}</div>`, "text/html");
  const root = doc.body.firstElementChild;
  root.querySelectorAll(DROP).forEach((n) => n.remove());
  const host = new URL(w.base).origin;
  // Keep only the wiki classes our own styles know, so a wiki's class names can't clash with the app's.
  const KEEP = new Set(["infobox", "portable-infobox", "reference", "references", "reflist", "thumb", "thumbcaption"]);
  for (const el of root.querySelectorAll("*")) {
    for (const a of [...el.attributes]) if (/^on|^style$/i.test(a.name) || (a.name === "id" && document.getElementById(a.value))) el.removeAttribute(a.name);
    if (el.hasAttribute("class")) { const keep = [...el.classList].filter((c) => KEEP.has(c)); keep.length ? el.setAttribute("class", keep.join(" ")) : el.removeAttribute("class"); }
  }
  for (const img of root.querySelectorAll("img")) {
    const src = img.getAttribute("data-src") || img.getAttribute("src") || "";
    if (!src || src.startsWith("data:")) { img.remove(); continue; }
    const resolved = src.startsWith("//") ? "https:" + src : src.startsWith("/") ? host + src : src;
    if (!/^https?:\/\//i.test(resolved)) { img.remove(); continue; }
    img.setAttribute("src", resolved);
    img.removeAttribute("srcset"); img.removeAttribute("data-src"); img.setAttribute("loading", "lazy");
  }
  const articlePath = new URL(w.base).pathname;
  for (const a of root.querySelectorAll("a[href]")) {
    const href = a.getAttribute("href");
    if (href.startsWith("#")) continue;
    let target = null;
    try {
      const u = new URL(href, host);
      if (!["http:", "https:", "mailto:"].includes(u.protocol)) { a.removeAttribute("href"); continue; }
      if (u.origin === host && u.pathname.startsWith(articlePath) && !u.search) {
        const rawName = u.pathname.slice(articlePath.length);
        const name = (() => { try { return decodeURIComponent(rawName); } catch { return rawName; } })().replace(/_/g, " ");
        // Skip namespaced pages like "File:…" or "Category:…" (no space before the colon).
        // Categories are kept: Kitsune lists their pages.
        if (name && (!/^[^ :]+:\S/.test(name) || /^Category:/i.test(name))) target = name;
      }
    } catch {}
    if (target) { a.setAttribute("data-wiki", target); a.setAttribute("href", "#"); }
    else { a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener"); if (href.startsWith("/")) a.setAttribute("href", host + href); }
  }
  return {
    title: d.parse.displaytitle ? d.parse.displaytitle.replace(/<[^>]+>/g, "") : d.parse.title, resolved: d.parse.title,
    html: root.innerHTML, sections: (d.parse.sections || []).filter((s) => s.toclevel <= 2).map((s) => ({ title: s.line.replace(/<[^>]+>/g, ""), anchor: s.anchor })),
    url: w.base + encodeURIComponent(d.parse.title.replace(/ /g, "_")),
    langs: (d.parse.langlinks || []).filter((l) => l.url).map((l) => ({ lang: l.lang, name: l.autonym || l.langname || l.lang, title: l.title, url: l.url })),
    categories: (d.parse.categories || []).filter((c) => !c.hidden).map((c) => c.category.replace(/_/g, " ")),
    text: root.textContent,
  };
}

// Pages in a category, and the category's own subcategories.
export async function category(w, name, cont = null) {
  const d = await getJSON(q(w, { action: "query", list: "categorymembers", cmtitle: /^Category:/i.test(name) ? name : "Category:" + name, cmlimit: "60", cmtype: "page|subcat", cmprop: "title|type", ...(cont ? { cmcontinue: cont } : {}) }));
  const m = d.query?.categorymembers || [];
  return { pages: m.filter((x) => x.type !== "subcat").map((x) => x.title), subcats: m.filter((x) => x.type === "subcat").map((x) => x.title.replace(/^[^:]+:/, "")), next: d.continue?.cmcontinue || null };
}

// Find a series' Fandom wiki from its title: "Jujutsu Kaisen" → jujutsu-kaisen.fandom.com or jujutsukaisen.fandom.com.
export async function fandomFor(title) {
  const known = PRESET_WIKIS.find((p) => p.series && p.series.some((t) => t.toLowerCase() === String(title).toLowerCase()));
  if (known) return discover(known.input);
  const base = String(title).toLowerCase().replace(/\(.*?\)|vol(ume)?\.? ?\d+.*$|[:–—-].*$/g, "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").trim();
  const words = base.replace(/[^a-z0-9 ]+/g, "").split(/\s+/).filter(Boolean);
  if (!words.length) throw new Error("No title to look up.");
  const slugs = [...new Set([words.join("-"), words.join(""), words.filter((x) => !/^(the|a|an|no|of)$/.test(x)).join(""), words[0]])];
  for (const slug of slugs) { try { return await discover(slug + ".fandom.com"); } catch {} }
  throw new Error(`No Fandom wiki found for “${title}”. Add one by address in Wikis.`);
}

// Wikipedia's daily feed: featured article, in the news, on this day, most read.
export async function featuredFeed(lang = "en", d = new Date()) {
  const r = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/feed/featured/${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`, { signal: AbortSignal.timeout(12_000) });
  if (!r.ok) throw new Error("Wikipedia's daily feed didn't load.");
  return r.json();
}

// Built-in directory. Fandom and Miraheze host thousands more; add any by address.
export const WEBSIM_WIKI = {
  id: "websim-fandom-com",
  name: "Websim Wiki",
  api: "https://websim.fandom.com/api.php",
  base: "https://websim.fandom.com/wiki/",
  main: "Websim Wiki",
  logo: "https://images.wikia.com/websim/images/b/bc/Wiki.png",
  lang: "en",
  license: "Creative Commons Attribution-Share Alike 3.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
};
const G = { wm: "Wikimedia", ws: "WebSim & Web", ma: "Manga & anime", mw: "Manhwa & webtoons", ga: "Games", tv: "Movies, TV & books", lit: "Literature & folklore", sci: "Science, tech & knowledge", mh: "Miraheze", ind: "Independent" };
export const WIKI_GROUPS = G;
const P = (group, input, note, series) => ({ group, input, note, ...(series ? { series } : {}) });
export const PRESET_WIKIS = [
  P(G.ws, "websim.fandom.com", "Websim Wiki: creators, projects, lore, contests & history", ["WebSim", "Websim", "Websaken", "KitsuneOS"]),
  P(G.wm, "en.wikipedia.org", "The free encyclopedia"),
  P(G.wm, "simple.wikipedia.org", "Wikipedia in simpler English"),
  P(G.wm, "ja.wikipedia.org", "日本語版ウィキペディア"),
  P(G.wm, "ko.wikipedia.org", "한국어 위키백과"),
  P(G.wm, "fr.wikipedia.org", "Wikipédia en français"),
  P(G.wm, "es.wikipedia.org", "Wikipedia en español"),
  P(G.wm, "de.wikipedia.org", "Deutschsprachige Wikipedia"),
  P(G.wm, "zh.wikipedia.org", "中文維基百科"),
  P(G.wm, "it.wikipedia.org", "Wikipedia in italiano"),
  P(G.wm, "pt.wikipedia.org", "Wikipédia em português"),
  P(G.wm, "en.wiktionary.org", "Dictionary for every language"),
  P(G.wm, "en.wikibooks.org", "Free textbooks and manuals"),
  P(G.wm, "en.wikisource.org", "Free source texts"),
  P(G.wm, "en.wikiquote.org", "Quotations"),
  P(G.wm, "en.wikivoyage.org", "Free travel guides"),
  P(G.wm, "en.wikiversity.org", "Free learning resources"),
  P(G.wm, "en.wikinews.org", "Free news"),
  P(G.wm, "species.wikimedia.org", "Directory of species"),
  P(G.wm, "commons.wikimedia.org", "Free media repository"),
  P(G.wm, "www.wikidata.org", "Free structured knowledge base"),
  P(G.ma, "onepiece.fandom.com", "One Piece", ["One Piece"]),
  P(G.ma, "naruto.fandom.com", "Narutopedia", ["Naruto", "Boruto"]),
  P(G.ma, "dragonball.fandom.com", "Dragon Ball", ["Dragon Ball", "Dragon Ball Z", "Dragon Ball Super"]),
  P(G.ma, "bleach.fandom.com", "Bleach", ["Bleach"]),
  P(G.ma, "jujutsu-kaisen.fandom.com", "Jujutsu Kaisen", ["Jujutsu Kaisen"]),
  P(G.ma, "chainsaw-man.fandom.com", "Chainsaw Man", ["Chainsaw Man"]),
  P(G.ma, "kimetsu-no-yaiba.fandom.com", "Demon Slayer", ["Demon Slayer", "Kimetsu no Yaiba", "Demon Slayer: Kimetsu no Yaiba"]),
  P(G.ma, "attackontitan.fandom.com", "Attack on Titan", ["Attack on Titan", "Shingeki no Kyojin"]),
  P(G.ma, "myheroacademia.fandom.com", "My Hero Academia", ["My Hero Academia", "Boku no Hero Academia"]),
  P(G.ma, "hunterxhunter.fandom.com", "Hunterpedia", ["Hunter x Hunter"]),
  P(G.ma, "fma.fandom.com", "Fullmetal Alchemist", ["Fullmetal Alchemist"]),
  P(G.ma, "deathnote.fandom.com", "Death Note", ["Death Note"]),
  P(G.ma, "berserk.fandom.com", "Berserk", ["Berserk"]),
  P(G.ma, "jojo.fandom.com", "JoJo's Bizarre Adventure", ["JoJo's Bizarre Adventure"]),
  P(G.ma, "spy-x-family.fandom.com", "Spy x Family", ["Spy x Family", "Spy×Family"]),
  P(G.ma, "onepunchman.fandom.com", "One-Punch Man", ["One-Punch Man", "One Punch Man"]),
  P(G.ma, "sailormoon.fandom.com", "Sailor Moon", ["Sailor Moon", "Pretty Guardian Sailor Moon"]),
  P(G.ma, "tokyoghoul.fandom.com", "Tokyo Ghoul", ["Tokyo Ghoul"]),
  P(G.ma, "haikyuu.fandom.com", "Haikyu!!", ["Haikyu!!", "Haikyuu!!"]),
  P(G.ma, "blackclover.fandom.com", "Black Clover", ["Black Clover"]),
  P(G.ma, "dandadan.fandom.com", "Dandadan", ["Dandadan", "Dan Da Dan"]),
  P(G.ma, "bluelock.fandom.com", "Blue Lock", ["Blue Lock"]),
  P(G.ma, "frieren.fandom.com", "Frieren", ["Frieren", "Frieren: Beyond Journey's End", "Sousou no Frieren"]),
  P(G.ma, "mushokutensei.fandom.com", "Mushoku Tensei", ["Mushoku Tensei"]),
  P(G.ma, "rezero.fandom.com", "Re:Zero", ["Re:Zero"]),
  P(G.ma, "sololeveling.fandom.com", "Solo Leveling", ["Solo Leveling"]),
  P(G.ma, "vinlandsaga.fandom.com", "Vinland Saga", ["Vinland Saga"]),
  P(G.ma, "fairytail.fandom.com", "Fairy Tail", ["Fairy Tail"]),
  P(G.ma, "gintama.fandom.com", "Gintama", ["Gintama"]),
  P(G.ma, "doraemon.fandom.com", "Doraemon", ["Doraemon"]),
  P(G.ma, "yugioh.fandom.com", "Yu-Gi-Oh!", ["Yu-Gi-Oh!"]),
  P(G.ma, "mob-psycho-100.fandom.com", "Mob Psycho 100", ["Mob Psycho 100"]),
  P(G.ma, "dr-stone.fandom.com", "Dr. Stone", ["Dr. Stone"]),
  P(G.ma, "kaguya-sama.fandom.com", "Kaguya-sama: Love Is War", ["Kaguya-sama", "Kaguya-sama: Love Is War"]),
  P(G.ma, "evangelion.fandom.com", "Neon Genesis Evangelion", ["Neon Genesis Evangelion", "Evangelion"]),
  P(G.ma, "cowboybebop.fandom.com", "Cowboy Bebop", ["Cowboy Bebop"]),
  P(G.ma, "steins-gate.fandom.com", "Steins;Gate", ["Steins;Gate"]),
  P(G.ma, "madeinabyss.fandom.com", "Made in Abyss", ["Made in Abyss"]),
  P(G.ma, "dungeon-meshi.fandom.com", "Delicious in Dungeon", ["Delicious in Dungeon", "Dungeon Meshi"]),
  P(G.ma, "vagabond.fandom.com", "Vagabond", ["Vagabond"]),
  P(G.ma, "monster.fandom.com", "Monster (Naoki Urasawa)", ["Monster"]),
  P(G.ma, "20th-century-boys.fandom.com", "20th Century Boys", ["20th Century Boys"]),
  P(G.ma, "akira.fandom.com", "Akira", ["Akira"]),
  P(G.ma, "ghostintheshell.fandom.com", "Ghost in the Shell", ["Ghost in the Shell"]),
  P(G.ma, "kingdom.fandom.com", "Kingdom", ["Kingdom"]),
  P(G.ma, "slamdunk.fandom.com", "Slam Dunk", ["Slam Dunk"]),
  P(G.ma, "hajimenoippo.fandom.com", "Hajime no Ippo", ["Hajime no Ippo"]),
  P(G.ma, "kurokonobasuke.fandom.com", "Kuroko's Basketball", ["Kuroko's Basketball", "Kuroko no Basket"]),
  P(G.ma, "sakamoto-days.fandom.com", "Sakamoto Days", ["Sakamoto Days"]),
  P(G.ma, "kaiju-no-8.fandom.com", "Kaiju No. 8", ["Kaiju No. 8"]),
  P(G.ma, "kagurabachi.fandom.com", "Kagurabachi", ["Kagurabachi"]),
  P(G.ma, "gachiakuta.fandom.com", "Gachiakuta", ["Gachiakuta"]),
  P(G.ma, "undead-unluck.fandom.com", "Undead Unluck", ["Undead Unluck"]),
  P(G.ma, "hells-paradise.fandom.com", "Hell's Paradise: Jigokuraku", ["Hell's Paradise", "Jigokuraku"]),
  P(G.ma, "fire-force.fandom.com", "Fire Force", ["Fire Force", "Enen no Shouboutai"]),
  P(G.ma, "souleater.fandom.com", "Soul Eater", ["Soul Eater"]),
  P(G.ma, "noragami.fandom.com", "Noragami", ["Noragami"]),
  P(G.ma, "bungostraydogs.fandom.com", "Bungo Stray Dogs", ["Bungo Stray Dogs"]),
  P(G.ma, "tokyorevengers.fandom.com", "Tokyo Revengers", ["Tokyo Revengers"]),
  P(G.ma, "windbreaker.fandom.com", "Wind Breaker", ["Wind Breaker"]),
  P(G.ma, "apothecary-diaries.fandom.com", "The Apothecary Diaries", ["The Apothecary Diaries", "Kusuriya no Hitorigoto"]),
  P(G.ma, "bocchi-the-rock.fandom.com", "Bocchi the Rock!", ["Bocchi the Rock!"]),
  P(G.ma, "nana.fandom.com", "Nana", ["Nana"]),
  P(G.ma, "fruitsbasket.fandom.com", "Fruits Basket", ["Fruits Basket"]),
  P(G.ma, "ouran.fandom.com", "Ouran High School Host Club", ["Ouran High School Host Club"]),
  P(G.ma, "cardcaptor-sakura.fandom.com", "Cardcaptor Sakura", ["Cardcaptor Sakura"]),
  P(G.ma, "madoka.fandom.com", "Puella Magi Madoka Magica", ["Madoka Magica", "Puella Magi Madoka Magica"]),
  P(G.ma, "ghibli.fandom.com", "Studio Ghibli", ["Studio Ghibli", "Nausicaa", "Spirited Away"]),
  P(G.ma, "detectiveconanworld.com", "Detective Conan World", ["Detective Conan", "Case Closed"]),
  P(G.ma, "yu-yu-hakusho.fandom.com", "Yu Yu Hakusho", ["Yu Yu Hakusho"]),
  P(G.ma, "inuyasha.fandom.com", "Inuyasha", ["Inuyasha"]),
  P(G.ma, "rurounikenshin.fandom.com", "Rurouni Kenshin", ["Rurouni Kenshin"]),
  P(G.ma, "trigun.fandom.com", "Trigun", ["Trigun"]),
  P(G.ma, "hellsing.fandom.com", "Hellsing", ["Hellsing"]),
  P(G.ma, "claymore.fandom.com", "Claymore", ["Claymore"]),
  P(G.ma, "dorohedoro.fandom.com", "Dorohedoro", ["Dorohedoro"]),
  P(G.ma, "goldenkamuy.fandom.com", "Golden Kamuy", ["Golden Kamuy"]),
  P(G.ma, "land-of-the-lustrous.fandom.com", "Land of the Lustrous", ["Land of the Lustrous", "Houseki no Kuni"]),
  P(G.ma, "witch-hat-atelier.fandom.com", "Witch Hat Atelier", ["Witch Hat Atelier", "Tongari Boushi no Atelier"]),
  P(G.ma, "mushishi.fandom.com", "Mushishi", ["Mushishi"]),
  P(G.ma, "monogatari.fandom.com", "Monogatari Series", ["Bakemonogatari", "Monogatari"]),
  P(G.ma, "overlordmaruyama.fandom.com", "Overlord", ["Overlord"]),
  P(G.ma, "tensura.fandom.com", "That Time I Got Reincarnated as a Slime", ["Tensura", "That Time I Got Reincarnated as a Slime"]),
  P(G.ma, "konosuba.fandom.com", "KonoSuba", ["KonoSuba"]),
  P(G.ma, "gundam.fandom.com", "Gundam Wiki", ["Gundam", "Mobile Suit Gundam"]),
  P(G.ma, "codegeass.fandom.com", "Code Geass", ["Code Geass"]),
  P(G.ma, "gurrenlagann.fandom.com", "Gurren Lagann", ["Gurren Lagann"]),
  P(G.ma, "flcl.fandom.com", "FLCL", ["FLCL"]),
  P(G.ma, "k-on.fandom.com", "K-ON!", ["K-ON!"]),
  P(G.ma, "yurucamp.fandom.com", "Laid-Back Camp", ["Yuru Camp", "Laid-Back Camp"]),
  P(G.ma, "horimiya.fandom.com", "Horimiya", ["Horimiya"]),
  P(G.ma, "bluebox.fandom.com", "Blue Box", ["Blue Box", "Ao no Hako"]),
  P(G.ma, "komisan.fandom.com", "Komi Can't Communicate", ["Komi Can't Communicate"]),
  P(G.ma, "oyasumi-punpun.fandom.com", "Goodnight Punpun", ["Goodnight Punpun", "Oyasumi Punpun"]),
  P(G.ma, "junji-ito.fandom.com", "Junji Ito", ["Uzumaki", "Tomie", "Junji Ito"]),
  P(G.ma, "parasyte.fandom.com", "Parasyte", ["Parasyte", "Kiseijuu"]),
  P(G.ma, "promised-neverland.fandom.com", "The Promised Neverland", ["The Promised Neverland"]),
  P(G.ma, "assassinationclassroom.fandom.com", "Assassination Classroom", ["Assassination Classroom"]),
  P(G.ma, "kuroshitsuji.fandom.com", "Black Butler", ["Black Butler", "Kuroshitsuji"]),
  P(G.ma, "pandorahearts.fandom.com", "Pandora Hearts", ["Pandora Hearts"]),
  P(G.ma, "vanitas.fandom.com", "The Case Study of Vanitas", ["The Case Study of Vanitas"]),
  P(G.ma, "mha-vigilantes.fandom.com", "My Hero Academia: Vigilantes", ["Vigilantes"]),
  P(G.ma, "dgrayman.fandom.com", "D.Gray-man", ["D.Gray-man"]),
  P(G.ma, "blueexorcist.fandom.com", "Blue Exorcist", ["Blue Exorcist", "Ao no Exorcist"]),
  P(G.ma, "magi.fandom.com", "Magi: The Labyrinth of Magic", ["Magi"]),
  P(G.ma, "nanatsu-no-taizai.fandom.com", "The Seven Deadly Sins", ["The Seven Deadly Sins"]),
  P(G.ma, "onepiece-live-action.fandom.com", "One Piece Live Action"),
  P(G.ma, "yotsubato.fandom.com", "Yotsuba&!", ["Yotsuba&!", "Yotsubato"]),
  P(G.ma, "ranma.fandom.com", "Ranma ½", ["Ranma 1/2", "Ranma ½"]),
  P(G.ma, "uruseiyatsura.fandom.com", "Urusei Yatsura", ["Urusei Yatsura"]),
  P(G.ma, "maisonikkoku.fandom.com", "Maison Ikkoku", ["Maison Ikkoku"]),
  P(G.ma, "kinnikuman.fandom.com", "Kinnikuman", ["Kinnikuman"]),
  P(G.ma, "saintseiya.fandom.com", "Saint Seiya", ["Saint Seiya"]),
  P(G.ma, "fistofthenorthstar.fandom.com", "Fist of the North Star", ["Fist of the North Star", "Hokuto no Ken"]),
  P(G.ma, "cityhunter.fandom.com", "City Hunter", ["City Hunter"]),
  P(G.ma, "lupin.fandom.com", "Lupin III", ["Lupin III", "Lupin the Third"]),
  P(G.ma, "blackjack.fandom.com", "Black Jack (Osamu Tezuka)", ["Black Jack"]),
  P(G.ma, "astroboy.fandom.com", "Astro Boy", ["Astro Boy"]),
  P(G.ma, "dororo.fandom.com", "Dororo", ["Dororo"]),
  P(G.ma, "devilman.fandom.com", "Devilman", ["Devilman"]),
  P(G.ma, "gantz.fandom.com", "Gantz", ["Gantz"]),
  P(G.ma, "blame.fandom.com", "BLAME! & Tsutomu Nihei", ["BLAME!"]),
  P(G.ma, "pluto.fandom.com", "Pluto (Naoki Urasawa)", ["Pluto"]),
  P(G.ma, "beck.fandom.com", "BECK: Mongolian Chop Squad", ["BECK"]),
  P(G.ma, "marchcomesinlikealion.fandom.com", "March Comes in Like a Lion", ["March Comes in Like a Lion", "3-gatsu no Lion"]),
  P(G.ma, "chihayafuru.fandom.com", "Chihayafuru", ["Chihayafuru"]),
  P(G.ma, "skip-and-loafer.fandom.com", "Skip and Loafer", ["Skip and Loafer"]),
  P(G.ma, "boku-no-kokoro.fandom.com", "The Dangers in My Heart", ["The Dangers in My Heart"]),
  P(G.mw, "towerofgod.fandom.com", "Tower of God", ["Tower of God"]),
  P(G.mw, "omniscient-readers-viewpoint.fandom.com", "Omniscient Reader's Viewpoint", ["Omniscient Reader", "Omniscient Reader's Viewpoint"]),
  P(G.mw, "the-beginning-after-the-end.fandom.com", "The Beginning After The End", ["The Beginning After The End", "TBATE"]),
  P(G.mw, "lookism.fandom.com", "Lookism", ["Lookism"]),
  P(G.mw, "godofhighschool.fandom.com", "The God of High School", ["The God of High School"]),
  P(G.mw, "noblesse.fandom.com", "Noblesse", ["Noblesse"]),
  P(G.mw, "unordinary.fandom.com", "unOrdinary", ["unOrdinary"]),
  P(G.mw, "lore-olympus.fandom.com", "Lore Olympus", ["Lore Olympus"]),
  P(G.mw, "sweet-home-webtoon.fandom.com", "Sweet Home", ["Sweet Home"]),
  P(G.mw, "bastard-webtoon.fandom.com", "Bastard", ["Bastard"]),
  P(G.mw, "eleceed.fandom.com", "Eleceed", ["Eleceed"]),
  P(G.mw, "wind-breaker-webtoon.fandom.com", "Wind Breaker (Manhwa)", ["Wind Breaker Manhwa"]),
  P(G.mw, "nano-machine.fandom.com", "Nano Machine", ["Nano Machine"]),
  P(G.mw, "sss-class-suicide-hunter.fandom.com", "SSS-Class Revival Hunter", ["SSS-Class Suicide Hunter"]),
  P(G.mw, "the-greatest-estate-developer.fandom.com", "The Greatest Estate Developer", ["The Greatest Estate Developer"]),
  P(G.mw, "return-of-the-mount-hua-sect.fandom.com", "Return of the Blossoming Blade", ["Return of the Mount Hua Sect"]),
  P(G.mw, "villainess-turns-the-hourglass.fandom.com", "The Villainess Turns the Hourglass"),
  P(G.mw, "who-made-me-a-princess.fandom.com", "Who Made Me a Princess", ["Who Made Me a Princess"]),
  P(G.mw, "true-beauty.fandom.com", "True Beauty", ["True Beauty"]),
  P(G.mw, "weakhero.fandom.com", "Weak Hero", ["Weak Hero"]),
  P(G.mw, "the-boxer-webtoon.fandom.com", "The Boxer", ["The Boxer"]),
  P(G.mw, "jungle-juice.fandom.com", "Jungle Juice", ["Jungle Juice"]),
  P(G.mw, "school-bus-graveyard.fandom.com", "School Bus Graveyard", ["School Bus Graveyard"]),
  P(G.ga, "pokemon.fandom.com", "Pokémon", ["Pokémon", "Pokemon", "Pokémon Adventures"]),
  P(G.ga, "bulbapedia.bulbagarden.net", "Bulbapedia, the community Pokémon encyclopedia"),
  P(G.ga, "zelda.fandom.com", "The Legend of Zelda", ["The Legend of Zelda"]),
  P(G.ga, "minecraft.wiki", "The official Minecraft Wiki"),
  P(G.ga, "terraria.wiki.gg", "The official Terraria Wiki"),
  P(G.ga, "stardewvalleywiki.com", "Stardew Valley Wiki"),
  P(G.ga, "hollowknight.wiki", "Hollow Knight Wiki"),
  P(G.ga, "genshin-impact.fandom.com", "Genshin Impact"),
  P(G.ga, "honkai-star-rail.fandom.com", "Honkai: Star Rail"),
  P(G.ga, "zenless-zone-zero.fandom.com", "Zenless Zone Zero"),
  P(G.ga, "eldenring.fandom.com", "Elden Ring"),
  P(G.ga, "darksouls.fandom.com", "Dark Souls"),
  P(G.ga, "bloodborne.fandom.com", "Bloodborne"),
  P(G.ga, "sekiroshadowsdietwice.wiki.fextralife.com", "Sekiro Wiki"),
  P(G.ga, "finalfantasy.fandom.com", "Final Fantasy"),
  P(G.ga, "persona.fandom.com", "Megami Tensei / Persona", ["Persona"]),
  P(G.ga, "fireemblem.fandom.com", "Fire Emblem"),
  P(G.ga, "undertale.fandom.com", "Undertale"),
  P(G.ga, "deltarune.fandom.com", "Deltarune"),
  P(G.ga, "elderscrolls.fandom.com", "The Elder Scrolls"),
  P(G.ga, "witcher.fandom.com", "The Witcher", ["The Witcher"]),
  P(G.ga, "fallout.fandom.com", "Fallout"),
  P(G.ga, "baldur.fandom.com", "Baldur's Gate"),
  P(G.ga, "cyberpunk.fandom.com", "Cyberpunk 2077 & Edgerunners"),
  P(G.ga, "monsterhunter.fandom.com", "Monster Hunter"),
  P(G.ga, "kingdomhearts.fandom.com", "Kingdom Hearts"),
  P(G.ga, "xenoblade.fandom.com", "Xenoblade Chronicles"),
  P(G.ga, "metroid.fandom.com", "Metroid"),
  P(G.ga, "kirby.fandom.com", "Kirby"),
  P(G.ga, "mariowiki.com", "Super Mario Wiki"),
  P(G.ga, "animalcrossing.fandom.com", "Animal Crossing"),
  P(G.ga, "splatoonwiki.org", "Inkipedia: Splatoon Wiki"),
  P(G.ga, "bindingofisaacrebirth.wiki.gg", "The Binding of Isaac Wiki"),
  P(G.ga, "hades.fandom.com", "Hades"),
  P(G.ga, "celeste.ink", "Celeste Wiki"),
  P(G.ga, "rimworldwiki.com", "RimWorld Wiki"),
  P(G.ga, "wiki.factorio.com", "Official Factorio Wiki"),
  P(G.ga, "dwarffortresswiki.org", "Dwarf Fortress Wiki"),
  P(G.ga, "oldschool.runescape.wiki", "Old School RuneScape Wiki"),
  P(G.ga, "wiki.guildwars2.com", "Guild Wars 2 Wiki"),
  P(G.ga, "subnautica.fandom.com", "Subnautica"),
  P(G.ga, "portalwiki.net", "Portal Wiki"),
  P(G.ga, "combineoverwiki.net", "Half-Life & Portal Combine OverWiki"),
  P(G.ga, "doomwiki.org", "The Doom Wiki"),
  P(G.ga, "mass-effect.fandom.com", "Mass Effect"),
  P(G.ga, "dragonage.fandom.com", "Dragon Age"),
  P(G.ga, "nier.fandom.com", "NieR & Drakengard"),
  P(G.ga, "chronotrigger.fandom.com", "Chrono Trigger"),
  P(G.ga, "earthbound.fandom.com", "EarthBound / Mother"),
  P(G.ga, "fnaf.fandom.com", "Five Nights at Freddy's"),
  P(G.ga, "omori.fandom.com", "OMORI"),
  P(G.tv, "harrypotter.fandom.com", "Harry Potter", ["Harry Potter"]),
  P(G.tv, "lotr.fandom.com", "The Lord of the Rings", ["The Lord of the Rings", "The Hobbit"]),
  P(G.tv, "tolkiengateway.net", "Tolkien Gateway: scholarly Middle-earth wiki"),
  P(G.tv, "starwars.fandom.com", "Wookieepedia: Star Wars", ["Star Wars"]),
  P(G.tv, "memory-alpha.fandom.com", "Memory Alpha: Star Trek"),
  P(G.tv, "tardis.wiki", "Tardis Wiki: Doctor Who"),
  P(G.tv, "avatar.fandom.com", "Avatar: The Last Airbender"),
  P(G.tv, "dune.fandom.com", "Dune"),
  P(G.tv, "iceandfire.fandom.com", "A Wiki of Ice and Fire"),
  P(G.tv, "marvel.fandom.com", "Marvel Database: comics and films"),
  P(G.tv, "dc.fandom.com", "DC Database: comics and films"),
  P(G.tv, "coppermind.net", "The Coppermind: Brandon Sanderson's Cosmere"),
  P(G.tv, "wot.fandom.com", "The Wheel of Time"),
  P(G.tv, "discworld.fandom.com", "Discworld (Terry Pratchett)"),
  P(G.tv, "riordan.fandom.com", "Percy Jackson & Riordanverse"),
  P(G.tv, "hunger-games.fandom.com", "The Hunger Games"),
  P(G.tv, "strangerthings.fandom.com", "Stranger Things"),
  P(G.tv, "gravityfalls.fandom.com", "Gravity Falls"),
  P(G.tv, "theowlhouse.fandom.com", "The Owl House"),
  P(G.tv, "amphibia.fandom.com", "Amphibia"),
  P(G.tv, "steven-universe.fandom.com", "Steven Universe"),
  P(G.tv, "adventuretime.fandom.com", "Adventure Time"),
  P(G.tv, "arcane.fandom.com", "Arcane"),
  P(G.tv, "expanse.fandom.com", "The Expanse"),
  P(G.tv, "battlestarwiki.org", "Battlestar Galactica Wiki"),
  P(G.tv, "stargate.fandom.com", "Stargate"),
  P(G.tv, "alienanthology.fandom.com", "Alien & Predator"),
  P(G.tv, "godzilla.fandom.com", "Wikizilla / Godzilla"),
  P(G.tv, "transformers.fandom.com", "Transformers"),
  P(G.tv, "tmnt.fandom.com", "Teenage Mutant Ninja Turtles"),
  P(G.lit, "mythology.fandom.com", "World Mythology Wiki"),
  P(G.lit, "greekmythology.fandom.com", "Greek Mythology"),
  P(G.lit, "norsemythology.fandom.com", "Norse Mythology"),
  P(G.lit, "lovecraft.fandom.com", "H.P. Lovecraft & Cthulhu Mythos"),
  P(G.lit, "sherlockholm.fandom.com", "Sherlock Holmes Wiki"),
  P(G.lit, "stephenking.fandom.com", "Stephen King Wiki"),
  P(G.lit, "narnia.fandom.com", "The Chronicles of Narnia"),
  P(G.lit, "earthsea.fandom.com", "Earthsea (Ursula K. Le Guin)"),
  P(G.lit, "foundation.fandom.com", "Isaac Asimov's Foundation"),
  P(G.lit, "scp-wiki.wikidot.com", "SCP Foundation reference"),
  P(G.sci, "wiki.archlinux.org", "ArchWiki: Linux how-tos"),
  P(G.sci, "wiki.gentoo.org", "Gentoo Wiki"),
  P(G.sci, "nixos.wiki", "NixOS Community Wiki"),
  P(G.sci, "wiki.debian.org", "Debian Wiki"),
  P(G.sci, "wiki.ubuntu.com", "Ubuntu Wiki"),
  P(G.sci, "wiki.postgresql.org", "PostgreSQL Wiki"),
  P(G.sci, "wiki.python.org", "Python Wiki"),
  P(G.sci, "wiki.haskell.org", "Haskell Wiki"),
  P(G.sci, "wiki.blender.org", "Blender Wiki"),
  P(G.sci, "wiki.openstreetmap.org", "OpenStreetMap Wiki"),
  P(G.sci, "proofwiki.org", "ProofWiki: mathematical proofs"),
  P(G.sci, "oeis.org/wiki", "OEIS Wiki: integer sequences"),
  P(G.sci, "wiki.c2.com", "Portland Pattern Repository / C2 Wiki"),
  P(G.sci, "esolangs.org", "Esolangs: esoteric programming languages"),
  P(G.sci, "www.mediawiki.org", "MediaWiki, the software behind wikis"),
  P(G.mh, "mentalblock.miraheze.org", "Mental Block"),
  P(G.mh, "meta.miraheze.org", "Miraheze's hub: find more Miraheze wikis"),
  P(G.mh, "allthetropes.miraheze.org", "All The Tropes: storytelling tropes"),
  P(G.mh, "bluearchive.miraheze.org", "Blue Archive"),
  P(G.mh, "lgbta.miraheze.org", "LGBTQIA+ Wiki"),
  P(G.mh, "pizza-tower.miraheze.org", "Pizza Tower"),
  P(G.mh, "libraryofruina.miraheze.org", "Library of Ruina"),
  P(G.mh, "limbuscompany.miraheze.org", "Limbus Company"),
  P(G.mh, "non-aliencreatures.miraheze.org", "Cryptids & Folklore"),
  P(G.mh, "aesthetic.miraheze.org", "Aesthetics Wiki mirror"),
  P(G.ind, "community.fandom.com", "Fandom's hub: find any Fandom wiki"),
  P(G.ind, "en.touhouwiki.net", "Touhou Wiki"),
  P(G.ind, "uesp.net", "Unofficial Elder Scrolls Pages"),
  P(G.ind, "yugipedia.com", "Yugipedia: Yu-Gi-Oh! encyclopedia"),
  P(G.ind, "dragonsdogma.fandom.com", "Dragon's Dogma"),
  P(G.ind, "wiki.teamfortress.com", "Official Team Fortress 2 Wiki"),
  P(G.ind, "wiki.kerbalspaceprogram.com", "Kerbal Space Program Wiki"),
  P(G.ind, "www.ssbwiki.com", "SmashWiki: Super Smash Bros."),
  P(G.ind, "temtem.wiki.gg", "Temtem Wiki"),
  P(G.ind, "wikirby.com", "WiKirby: independent Kirby wiki"),
  P(G.ind, "nookipedia.com", "Nookipedia: Animal Crossing encyclopedia"),
  P(G.ind, "zeldawiki.wiki", "Zelda Wiki (NIWA)"),
  P(G.ind, "metroidwiki.org", "Metroid Wiki (NIWA)"),
];

export const WIKI_PACKS = [
  { id: "websim", name: "WebSim & Creative Web", note: "Websim Wiki, Wikipedia, All The Tropes, MediaWiki",
    wikis: ["websim.fandom.com", "allthetropes.miraheze.org", "www.mediawiki.org"] },
  { id: "shonen", name: "Shonen Jump Classics", note: "One Piece, Naruto, Dragon Ball, Bleach, Jujutsu Kaisen",
    wikis: ["onepiece.fandom.com", "naruto.fandom.com", "dragonball.fandom.com", "bleach.fandom.com", "jujutsu-kaisen.fandom.com"] },
  { id: "newgen", name: "New-Gen Action Manga", note: "Chainsaw Man, Dandadan, Sakamoto Days, Kaiju No. 8, Kagurabachi",
    wikis: ["chainsaw-man.fandom.com", "dandadan.fandom.com", "sakamoto-days.fandom.com", "kaiju-no-8.fandom.com", "kagurabachi.fandom.com"] },
  { id: "seinen", name: "Seinen & Masterpieces", note: "Berserk, Vagabond, Vinland Saga, Monster, Golden Kamuy",
    wikis: ["berserk.fandom.com", "vagabond.fandom.com", "vinlandsaga.fandom.com", "monster.fandom.com", "goldenkamuy.fandom.com"] },
  { id: "manhwa", name: "Manhwa & Webtoons", note: "Solo Leveling, Tower of God, Omniscient Reader, Eleceed, Sweet Home",
    wikis: ["sololeveling.fandom.com", "towerofgod.fandom.com", "omniscient-readers-viewpoint.fandom.com", "eleceed.fandom.com", "sweet-home-webtoon.fandom.com"] },
  { id: "ghibli_cozy", name: "Ghibli, Cozy & Fantasy", note: "Studio Ghibli, Frieren, Delicious in Dungeon, Witch Hat Atelier, Mushishi",
    wikis: ["ghibli.fandom.com", "frieren.fandom.com", "dungeon-meshi.fandom.com", "witch-hat-atelier.fandom.com", "mushishi.fandom.com"] },
  { id: "dark_manga", name: "Dark & Horror Manga", note: "Junji Ito, Tokyo Ghoul, Made in Abyss, Dorohedoro, Parasyte",
    wikis: ["junji-ito.fandom.com", "tokyoghoul.fandom.com", "madeinabyss.fandom.com", "dorohedoro.fandom.com", "parasyte.fandom.com"] },
  { id: "sports_manga", name: "Sports Manga", note: "Haikyu!!, Blue Lock, Slam Dunk, Hajime no Ippo, Kuroko's Basketball",
    wikis: ["haikyuu.fandom.com", "bluelock.fandom.com", "slamdunk.fandom.com", "hajimenoippo.fandom.com", "kurokonobasuke.fandom.com"] },
  { id: "cozy", name: "Indie & Cozy Games", note: "Minecraft, Terraria, Stardew Valley, Hollow Knight, Celeste",
    wikis: ["minecraft.wiki", "terraria.wiki.gg", "stardewvalleywiki.com", "hollowknight.wiki", "celeste.ink"] },
  { id: "souls_jrpg", name: "Soulsborne & JRPGs", note: "Elden Ring, Dark Souls, Bloodborne, Final Fantasy, Persona",
    wikis: ["eldenring.fandom.com", "darksouls.fandom.com", "bloodborne.fandom.com", "finalfantasy.fandom.com", "persona.fandom.com"] },
  { id: "nintendo", name: "Nintendo & NIWA", note: "Bulbapedia, Zelda Wiki, Super Mario Wiki, Nookipedia, WiKirby",
    wikis: ["bulbapedia.bulbagarden.net", "zeldawiki.wiki", "mariowiki.com", "nookipedia.com", "wikirby.com"] },
  { id: "wikimedia", name: "Wikimedia Essentials", note: "Simple Wikipedia, Wiktionary, Wikiquote, Wikivoyage, Wikidata",
    wikis: ["simple.wikipedia.org", "en.wiktionary.org", "en.wikiquote.org", "en.wikivoyage.org", "www.wikidata.org"] },
  { id: "scifi", name: "Sci-Fi & Fantasy Worlds", note: "Star Wars, Star Trek, Tolkien Gateway, Dune, The Cosmere",
    wikis: ["starwars.fandom.com", "memory-alpha.fandom.com", "tolkiengateway.net", "dune.fandom.com", "coppermind.net"] },
  { id: "lit_myth", name: "Literature & Folklore", note: "World Mythology, Greek & Norse Myth, Lovecraft, Earthsea",
    wikis: ["mythology.fandom.com", "greekmythology.fandom.com", "norsemythology.fandom.com", "lovecraft.fandom.com", "earthsea.fandom.com"] },
  { id: "dev_linux", name: "Linux, Code & Open Tech", note: "ArchWiki, NixOS, Python, Blender, Esolangs, ProofWiki",
    wikis: ["wiki.archlinux.org", "nixos.wiki", "wiki.python.org", "wiki.blender.org", "esolangs.org", "proofwiki.org"] },
  { id: "retro_manga", name: "Classic & 80s Manga", note: "Astro Boy, Black Jack, Fist of the North Star, Saint Seiya, Lupin III, Ranma ½",
    wikis: ["astroboy.fandom.com", "blackjack.fandom.com", "fistofthenorthstar.fandom.com", "saintseiya.fandom.com", "lupin.fandom.com", "ranma.fandom.com"] },
  { id: "slice_of_life", name: "Heartfelt & Slice of Life", note: "Yotsuba&!, March Comes in Like a Lion, Chihayafuru, Skip and Loafer, Bocchi the Rock!",
    wikis: ["yotsubato.fandom.com", "marchcomesinlikealion.fandom.com", "chihayafuru.fandom.com", "skip-and-loafer.fandom.com", "bocchi-the-rock.fandom.com"] },
  { id: "scifi_manga", name: "Sci-Fi, Mecha & Cyberpunk", note: "Akira, Ghost in the Shell, BLAME!, Evangelion, Gundam, Cyberpunk 2077",
    wikis: ["akira.fandom.com", "ghostintheshell.fandom.com", "blame.fandom.com", "evangelion.fandom.com", "gundam.fandom.com", "cyberpunk.fandom.com"] },
];
