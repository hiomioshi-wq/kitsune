// Feeds: subscriptions to RSS, Atom and JSON Feed, kept on this device. This file holds the parts the Feeds page and the
// browser share: finding a site's feed, reading any feed format, cleaning article HTML, OPML import and export, and storage.
import { kvGet, kvSet } from "./store.js";
import { api } from "./util.js";

const abs = (u, b) => { try { const x = new URL(u, b); return /^https?:$/i.test(x.protocol) ? x.href : ""; } catch { return ""; } };
export const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); };
const txt = (s) => (s || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
export const snippet = (html, n = 170) => { const t = txt(html); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + "…" : t; };

// ---------- storage ----------
export const getSubs = async () => (await kvGet("feedSubs", [])) || [];
export const setSubs = (l) => kvSet("feedSubs", l);
export const getItems = async () => (await kvGet("feedItems", {})) || {};
export const setItems = (m) => kvSet("feedItems", m);
export const getRead = async () => new Set((await kvGet("feedRead", [])) || []);
export const setRead = (set) => kvSet("feedRead", [...set].slice(-6000));
export const getStars = async () => (await kvGet("feedStars", {})) || {};
export const setStars = (m) => kvSet("feedStars", m);
export const getRules = async () => (await kvGet("feedRules", { mute: [], highlight: [] })) || { mute: [], highlight: [] };
export const setRules = (r) => kvSet("feedRules", r);
export const getNotes = async () => (await kvGet("feedNotes", {})) || {};
export const setNotes = (n) => kvSet("feedNotes", n);
export const getMediaPos = async () => (await kvGet("feedMediaPos", {})) || {};
export const setMediaPos = (m) => kvSet("feedMediaPos", m);
export const getReaderPrefs = async () => ({ font: "serif", size: 17, width: "medium", lineHeight: 1.7, density: "comfortable", sort: "newest", sidebarSort: "alpha", theme: "auto", hideEmptyFeeds: false, hideImages: false, refreshMinutes: 30, markOnOpen: true, markOnScroll: false, ...((await kvGet("feedReaderPrefs", {})) || {}) });
export const setReaderPrefs = (p) => kvSet("feedReaderPrefs", p);

// ---------- reading a feed ----------
function parseJsonFeed(j, url) {
  const feedId = "f" + hash(url), who = (x) => [].concat(x?.authors || x?.author || []).map((a) => a?.name || a || "").filter(Boolean).join(", "), av = (i) => (i.attachments || []).find((a) => /^(audio|video)/.test(a.mime_type || ""));
  return {
    title: j.title || "", site: j.home_page_url || "", author: who(j),
    description: j.description || "", icon: abs(j.icon || j.favicon || "", url),
    items: (j.items || []).slice(0, 80).map((i) => {
      const a = av(i);
      return {
        id: feedId + ":" + hash(String(i.id || i.url || i.external_url || i.title)),
        title: i.title || snippet(i.content_html || i.content_text || "", 70),
        link: i.url || i.external_url || "",
        date: Date.parse(i.date_published || i.date_modified || "") || 0,
        author: who(i) || who(j),
        tags: [...new Set((i.tags || []).map((t) => String(t).trim()).filter(Boolean))].slice(0, 6),
        html: (i.content_html || `<p>${(i.content_text || "").replace(/\n/g, "<br>")}</p>`).slice(0, 60000),
        thumb: i.image || i.banner_image || "",
        media: a ? { url: a.url, type: a.mime_type, ...(a.duration_in_seconds ? { duration: a.duration_in_seconds } : {}) } : undefined,
      };
    }),
  };
}
function parseXml(text, url) {
  const doc = new DOMParser().parseFromString(text, "application/xml");
  if (doc.querySelector("parsererror") && !doc.querySelector("item, entry")) throw new Error("That isn't a feed Kitsune can read.");
  const feedId = "f" + hash(url), q = (n, s) => n.getElementsByTagName(s)[0];
  const isAtom = !!doc.querySelector("feed");
  const chan = isAtom ? doc.querySelector("feed") : doc.querySelector("channel");
  const own = (s) => [...chan.children].find((c) => c.tagName === s);
  const siteLink = isAtom ? [...chan.children].find((c) => c.tagName === "link" && (!c.getAttribute("rel") || c.getAttribute("rel") === "alternate"))?.getAttribute("href") : own("link")?.textContent;
  const pod = { author: txt(own("itunes:author")?.textContent) || "", cat: [...chan.children].filter((c) => c.tagName === "itunes:category").map((c) => c.getAttribute("text") || "").filter(Boolean).join(", "), art: own("itunes:image")?.getAttribute("href") || "" };
  const chanDesc = txt(own("description")?.textContent || own("subtitle")?.textContent || "");
  const chanIcon = abs(own("icon")?.textContent || own("logo")?.textContent || own("image")?.getElementsByTagName("url")[0]?.textContent || pod.art || "", url);
  const items = [...doc.querySelectorAll("item, entry")].slice(0, 80).map((n) => {
    const link = isAtom ? ([...n.getElementsByTagName("link")].find((l) => !l.getAttribute("rel") || l.getAttribute("rel") === "alternate")?.getAttribute("href") || "") : (q(n, "link")?.textContent || "").trim();
    const raw = (q(n, "content:encoded") || q(n, "content") || q(n, "description") || q(n, "summary"))?.textContent || "";
    const guid = (q(n, "guid") || q(n, "id"))?.textContent || link || q(n, "title")?.textContent || "";
    const date = Date.parse((q(n, "pubDate") || q(n, "published") || q(n, "updated") || q(n, "dc:date"))?.textContent || "") || 0;
    const media = q(n, "media:thumbnail")?.getAttribute("url") || [...n.getElementsByTagName("media:content")].find((m) => /image/.test(m.getAttribute("medium") || m.getAttribute("type") || ""))?.getAttribute("url") || [...n.getElementsByTagName("enclosure")].find((e) => /^image/.test(e.getAttribute("type") || ""))?.getAttribute("url") || "";
    const enc = [...n.getElementsByTagName("enclosure")].find((e) => /^(audio|video)/.test(e.getAttribute("type") || "") || /\.(mp3|m4a|ogg|opus|mp4|webm)(\?|$)/i.test(e.getAttribute("url") || "")) || [...n.getElementsByTagName("media:content")].find((m) => /^(audio|video)/.test(m.getAttribute("type") || m.getAttribute("medium") || "") || /\.(mp3|m4a|ogg|opus|mp4|webm)(\?|$)/i.test(m.getAttribute("url") || ""));
    const firstImg = (raw.match(/<img[^>]+src=["']([^"']+)/i) || [])[1] || "";
    const tags = [...new Set([...n.getElementsByTagName("category")].map((c) => txt(c.getAttribute("term") || c.textContent)).filter(Boolean))].slice(0, 6);
    const dur = txt(q(n, "itunes:duration")?.textContent || "");
    return { id: feedId + ":" + hash(guid.trim()), title: txt(q(n, "title")?.textContent) || snippet(raw, 70), link: abs(link, url), date, author: txt(q(n, "dc:creator")?.textContent || q(n, "author")?.textContent || q(n, "name")?.textContent || "") || pod.author, tags, html: raw.slice(0, 60000), thumb: abs(media || q(n, "itunes:image")?.getAttribute("href") || firstImg || pod.art, link || url), media: enc ? { url: enc.getAttribute("url"), type: enc.getAttribute("type") || "", ...(dur ? { duration: dur } : {}) } : undefined };
  });
  return { title: txt(own("title")?.textContent), site: abs(siteLink || "", url), author: pod.author, category: pod.cat, description: chanDesc, icon: chanIcon, items };
}
export function parseFeed(text, url) {
  const t = text.trim();
  if (t.startsWith("{")) { let j; try { j = JSON.parse(t); } catch { throw new Error("That isn't a feed Kitsune can read."); } if (!Array.isArray(j.items) && !/^https:\/\/jsonfeed\.org\//.test(j.version || "")) throw new Error("That isn't a feed Kitsune can read."); return parseJsonFeed(j, url); }
  return parseXml(t, url);
}

async function fetchText(url) {
  try { return await api("feed?url=" + encodeURIComponent(url)); }
  catch (e) {
    const r = await fetch("/api/browse?url=" + encodeURIComponent(url)); if (!r.ok) throw e; const j = await r.json();
    if (j.kind === "json" && j.text) return j.text; if (j.kind === "xml" && j.text) return j.text;
    throw e;
  }
}
export async function loadFeed(url) { return parseFeed(await fetchText(url), url); }
export function mergeFeedItems(existing = [], fresh = [], max = 120) {
  const map = new Map();
  for (const it of existing) if (it?.id) map.set(it.id, it);
  for (const it of fresh) if (it?.id) map.set(it.id, it);
  return [...map.values()].sort((a, b) => (b.date || 0) - (a.date || 0)).slice(0, max);
}

// Find a feed from a site's address: smart platform shortcuts, links in the page's head, then the usual places.
export async function discover(input) {
  let url = input.trim(); if (!/^https?:\/\//i.test(url)) url = "https://" + url;
  try { return { url, ...(await loadFeed(url)) }; } catch {}
  const found = [];
  try {
    const u = new URL(url), host = u.hostname.replace(/^www\./, ""), segs = u.pathname.split("/").filter(Boolean);
    if ((host === "reddit.com" || host === "old.reddit.com") && segs[0] === "r" && segs[1]) found.push(`https://www.reddit.com/r/${segs[1]}/.rss`);
    else if (host === "github.com" && segs.length === 2) found.push(`https://github.com/${segs[0]}/${segs[1]}/releases.atom`, `https://github.com/${segs[0]}/${segs[1]}/commits.atom`);
    else if (host === "youtube.com" && segs[0] === "channel" && segs[1]) found.push(`https://www.youtube.com/feeds/videos.xml?channel_id=${segs[1]}`);
    else if (/^@[^/]+$/.test(segs[0] || "") && segs.length === 1) found.push(`${u.origin}/${segs[0]}.rss`);
  } catch {}
  try {
    const r = await (await fetch("/api/browse?url=" + encodeURIComponent(url))).json();
    if (r.html) {
      const doc = new DOMParser().parseFromString(r.html, "text/html");
      doc.querySelectorAll('link[rel~="alternate"]').forEach((l) => { if (/rss|atom|feed\+json|json/i.test(l.getAttribute("type") || "") && l.getAttribute("href")) found.push(abs(l.getAttribute("href"), r.url || url)); });
      doc.querySelectorAll("a[href]").forEach((a) => { const h = a.getAttribute("href"); if (/(\/|\.)(rss|atom|feed)(\.xml|\.json)?\/?$|\/feed\/?$|\/rss\/?$/i.test(h)) found.push(abs(h, r.url || url)); });
    }
  } catch {}
  const o = new URL(url);
  for (const p of ["/feed", "/feed/", "/rss", "/rss.xml", "/atom.xml", "/feed.xml", "/index.xml", "/feed.json"]) found.push(o.origin + p);
  for (const f of [...new Set(found.filter(Boolean))].slice(0, 12)) { try { return { url: f, ...(await loadFeed(f)) }; } catch {} }
  throw new Error("Couldn't find a feed there. Try the feed's own address.");
}

export function htmlToMarkdown(html, title = "", url = "") {
  const root = (typeof Node !== "undefined" && html instanceof Node)
    ? html
    : new DOMParser().parseFromString(`<div>${html || ""}</div>`, "text/html").body.firstElementChild;
  if (!root) return "";
  const walk = (n) => {
    if (n.nodeType === 3) return n.textContent;
    if (n.nodeType !== 1) return "";
    const tag = n.tagName.toLowerCase(), inner = [...n.childNodes].map(walk).join("");
    if (tag === "script" || tag === "style" || tag === "noscript" || tag === "svg") return "";
    if (tag === "h1") return `\n# ${inner.trim()}\n\n`;
    if (tag === "h2") return `\n## ${inner.trim()}\n\n`;
    if (tag === "h3" || tag === "h4" || tag === "h5" || tag === "h6") return `\n${"#".repeat(+tag[1])} ${inner.trim()}\n\n`;
    if (tag === "p" || tag === "div" || tag === "figcaption") return `${inner.trim()}\n\n`;
    if (tag === "hr") return "\n---\n\n";
    if (tag === "br") return "\n";
    if (tag === "table") {
      const rows = [...n.rows].map((r) => [...r.cells].map((c) => c.textContent.replace(/\s+/g, " ").trim().replace(/\|/g, "\\|")));
      return rows.length ? "\n" + [rows[0], rows[0].map(() => "---"), ...rows.slice(1)].map((r) => `| ${r.join(" | ")} |`).join("\n") + "\n\n" : "";
    }
    if (tag === "strong" || tag === "b") return `**${inner}**`;
    if (tag === "em" || tag === "i") return `*${inner}*`;
    if (tag === "code" && n.parentElement?.tagName.toLowerCase() !== "pre") return `\`${inner}\``;
    if (tag === "pre") return `\n\`\`\`\n${n.textContent.trim()}\n\`\`\`\n\n`;
    if (tag === "blockquote") return inner.trim().split("\n").map((l) => `> ${l}`).join("\n") + "\n\n";
    if (tag === "li") return `- ${inner.trim()}\n`;
    if (tag === "ul" || tag === "ol") return `${inner}\n`;
    if (tag === "a") { const href = n.getAttribute("href"); return href ? `[${inner}](${href})` : inner; }
    if (tag === "img") { const src = n.getAttribute("src"); return src ? `![${n.getAttribute("alt") || ""}](${src})` : ""; }
    return inner;
  };
  const head = (title ? `# ${title}\n\n` : "") + (url ? `Source: <${url}>\n\n` : "");
  return (head + walk(root)).replace(/\n{3,}/g, "\n\n").trim();
}

// ---------- subscribing ----------
export async function subscribe(input, folder = "") {
  const subs = await getSubs(), f = await discover(input);
  const norm = (u) => String(u || "").replace(/\/+$/, "");
  const dup = subs.find((s) => norm(s.url) === norm(f.url));
  if (dup) return { sub: dup, items: f.items, existed: true };
  const sub = { id: "f" + hash(f.url), url: f.url, title: f.title || new URL(f.url).hostname.replace(/^www\./, ""), site: f.site, folder, added: Date.now(), ...(f.author && { author: f.author }), ...(f.category && { category: f.category }), ...(f.description && { description: f.description }), ...(f.icon && { icon: f.icon }) };
  subs.push(sub); await setSubs(subs);
  const items = await getItems(); items[sub.id] = f.items; await setItems(items);
  return { sub, items: f.items, existed: false };
}

// ---------- article HTML, cleaned ----------
export function clean(html, base) {
  const d = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html"), root = d.body.firstElementChild;
  root.querySelectorAll("script,style,iframe,object,embed,form,link,meta,noscript,svg,canvas,audio,video,button,input,select,textarea").forEach((n) => n.remove());
  root.querySelectorAll("*").forEach((n) => { for (const a of [...n.attributes]) { if (/^on/i.test(a.name) || (a.name === "style") || /^javascript:/i.test(a.value.trim())) n.removeAttribute(a.name); } });
  root.querySelectorAll("a[href]").forEach((a) => { const h = abs(a.getAttribute("href"), base); h ? (a.setAttribute("href", h), a.setAttribute("target", "_blank"), a.setAttribute("rel", "noopener noreferrer")) : a.removeAttribute("href"); });
  root.querySelectorAll("img").forEach((i) => { const s = abs(i.getAttribute("src") || i.getAttribute("data-src") || "", base); if (!s) return i.remove(); i.setAttribute("src", s); i.setAttribute("loading", "lazy"); i.setAttribute("referrerpolicy", "no-referrer"); i.removeAttribute("srcset"); i.removeAttribute("width"); i.removeAttribute("height"); });
  return root.innerHTML;
}
// The full article from the site itself, for feeds that only send a teaser.
export async function fullArticle(url) {
  const r = await (await fetch("/api/browse?url=" + encodeURIComponent(url))).json();
  if (!r.html) throw new Error("That page couldn't be read.");
  const d = new DOMParser().parseFromString(r.html, "text/html");
  d.querySelectorAll("script,style,nav,header,footer,aside,form,[role=navigation],[class*=comment],[class*=share],[class*=related],[class*=newsletter],[class*=cookie],[id*=comment],[aria-hidden=true]").forEach((n) => n.remove());
  const cands = [...d.querySelectorAll("article, main, [role=main], [itemprop=articleBody], .post-content, .entry-content, .article-body, #content")];
  const best = cands.map((n) => [n, (n.textContent || "").length]).sort((a, b) => b[1] - a[1])[0]?.[0] || d.body;
  if ((best.textContent || "").trim().length < 400) throw new Error("There wasn't an article to pull out of that page.");
  return clean(best.innerHTML, r.url || url);
}

// ---------- OPML ----------
export function parseOpml(text) {
  const doc = new DOMParser().parseFromString(text, "application/xml"), out = [];
  const walk = (n, folder) => { for (const o of n.children) { if (o.tagName !== "outline") continue; const x = o.getAttribute("xmlUrl") || o.getAttribute("xmlurl"); if (x) out.push({ url: x, title: o.getAttribute("title") || o.getAttribute("text") || "", site: o.getAttribute("htmlUrl") || "", folder }); else walk(o, o.getAttribute("text") || o.getAttribute("title") || folder); } };
  const body = doc.querySelector("body"); if (!body) throw new Error("That file isn't an OPML list.");
  walk(body, ""); return out;
}
export function toOpml(subs) {
  const e = (s) => String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const line = (s) => `<outline type="rss" text="${e(s.title)}" title="${e(s.title)}" xmlUrl="${e(s.url)}" htmlUrl="${e(s.site)}"/>`;
  const folders = [...new Set(subs.map((s) => s.folder).filter(Boolean))];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<opml version="2.0"><head><title>Kitsune feeds</title></head><body>\n${folders.map((f) => `<outline text="${e(f)}" title="${e(f)}">\n${subs.filter((s) => s.folder === f).map(line).join("\n")}\n</outline>`).join("\n")}\n${subs.filter((s) => !s.folder).map(line).join("\n")}\n</body></opml>`;
}

export const STARTERS = [
  ["Standard Ebooks", "https://standardebooks.org/feeds/rss/new-releases", "Books"],
  ["Project Gutenberg", "https://www.gutenberg.org/cache/epub/feeds/today.rss", "Books"],
  ["Literary Hub", "https://lithub.com/feed/", "Books"],
  ["Hacker News", "https://hnrss.org/frontpage", "Tech"],
  ["Ars Technica", "https://feeds.arstechnica.com/arstechnica/index", "Tech"],
  ["Lobsters", "https://lobste.rs/rss", "Tech"],
  ["CSS-Tricks", "https://css-tricks.com/feed/", "Tech"],
  ["xkcd", "https://xkcd.com/atom.xml", "Comics"],
  ["Pepper&Carrot", "https://www.peppercarrot.com/en/rss/feed.xml", "Comics"],
  ["SMBC Comics", "https://www.smbc-comics.com/comic/rss", "Comics"],
  ["NASA Breaking News", "https://www.nasa.gov/rss/dyn/breaking_news.rss", "Science"],
  ["Smithsonian Magazine", "https://www.smithsonianmag.com/rss/latest_articles/", "Science"],
  ["Quanta Magazine", "https://api.quantamagazine.org/feed/", "Science"],
  ["APOD (NASA Astronomy)", "https://apod.nasa.gov/apod.rss", "Science"],
  ["The Marginalian", "https://www.themarginalian.org/feed/", "Reading"],
  ["Public Domain Review", "https://publicdomainreview.org/rss.xml", "Reading"],
  ["Aeon", "https://aeon.co/feed.rss", "Reading"],
  ["Wikipedia: featured article", "https://en.wikipedia.org/w/api.php?action=featuredfeed&feed=featured&feedformat=atom", "Reading"],
  ["BBC World", "http://feeds.bbci.co.uk/news/world/rss.xml", "News"],
  ["NPR News", "https://feeds.npr.org/1001/rss.xml", "News"],
  ["Reuters World", "https://www.reutersagency.com/feed/?best-topics=world&post_type=best", "News"],
  ["Anime News Network", "https://www.animenewsnetwork.com/all/rss.xml", "Anime & manga"],
  ["Crunchyroll News", "https://cr-news-api-service.prd.crunchyrollsvc.com/v1/en-US/rss", "Anime & manga"],
  ["99% Invisible (podcast)", "https://feeds.simplecast.com/BqbsxVfO", "Podcasts"],
  ["Planet Money (podcast)", "https://feeds.npr.org/510289/podcast.xml", "Podcasts"],
  ["Radiolab (podcast)", "https://feeds.simplecast.com/EmVW7vgp", "Podcasts"],
  ["LibriVox new releases", "https://librivox.org/rss/latest_releases", "Audiobooks"],
  ["Colossal", "https://www.thisiscolossal.com/feed/", "Design & Art"],
  ["It's Nice That", "https://www.itsnicethat.com/rss", "Design & Art"],
  ["Rock Paper Shotgun", "https://www.rockpapershotgun.com/feed", "Games"],
];
