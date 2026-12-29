// Kitsune Browser, v105: the big compatibility pass.
//  - fixDoc: more lazy-loading conventions, CSS background images, external SVG icon sprites, Cloudflare-protected emails,
//    TeX scripts, right-to-left pages, tables that overflow, "skip to content" traps and fixed headers that cover the text.
//  - rewriteUrl: sends links to versions of a site that work without scripts (old Reddit, desktop Wikipedia, un-AMP'd links).
//  - viewSpecial: RSS, Atom, OPML and sitemaps as readable pages, CSV and TSV as sortable tables, calendars as event lists.
//  - rescueCard: the text a script-built page shipped inside its own data, shown right in the page.
import { esc } from "./util.js";

const LAZY_SRC = ["data-src", "data-original", "data-lazy-src", "data-lazy", "data-echo", "data-image", "data-full-url", "data-hi-res-src", "data-pagespeed-lazy-src", "data-lazyload", "data-img", "data-url-img", "data-lazy-original", "data-orig-src", "data-actualsrc", "data-defer-src", "data-flickity-lazyload", "data-large-file", "data-mediumsrc"];
const LAZY_SET = ["data-srcset", "data-lazy-srcset", "data-original-set", "data-lazy-srcset", "data-sizes-srcset"];
const PLACEHOLDER = /^(data:image\/(gif|svg\+xml|png);base64,[A-Za-z0-9+/=]{0,200}$|data:image\/svg\+xml[^"]{0,300}$|about:blank|)$/i;

// Pages that hide everything until their scripts run an animation or remove a loading screen.
export const COMPAT_CSS = `
[data-aos],[data-sal],[data-scroll],[data-animate],[data-reveal],[data-wow],.wow,.reveal-on-scroll,.scroll-reveal,.sr-hidden,.fade-in,.fadein,.fade-up,.fadeInUp,.fadeIn,.animate-on-scroll,.js-reveal,.js-fade,.lazyload,.lazyloading,.lazy-load,.elementor-invisible,[class*="et_pb_animation"],[class*="aos-init"],.gsap-hidden,.is-hidden-until-ready,.hidden-until-loaded{opacity:1!important;visibility:visible!important;transform:none!important;animation:none!important}
#preloader,.preloader,#loader,.loader-wrapper,.page-loader,.loading-screen,.page-preloader,#page-loader,#loading,.site-loader,.splash-screen,#splash,.page-transition,.transition-overlay,.pace,.pace-active,.nprogress-busy #nprogress{display:none!important}
body.loading,body.is-loading,body.preload,body.preloading,.kb-body{opacity:1!important;visibility:visible!important}
body.loading,body.is-loading,body.preload,body.preloading{overflow:visible!important;height:auto!important}
img.lazy,img.lazyload,img.lazyloaded,img[data-src],img[data-lazy-src]{opacity:1!important}
.kb-body pre{max-width:100%;overflow:auto}
`;

const DOM_LIMIT = 70000;

export async function fixDoc(doc, abs, hasUrl = true) {
  let n = 0;
  // 0. old pages: <a name="x"> anchors become ids so #x links work; and absurdly large pages are trimmed
  doc.querySelectorAll("a[name]:not([id])").forEach((a) => { const nm = a.getAttribute("name"); if (nm && !doc.getElementById(nm)) a.id = nm; });
  { let total = doc.getElementsByTagName("*").length;
    if (total > DOM_LIMIT && doc.body) {
      while (total > DOM_LIMIT && doc.body.lastElementChild) { const last = doc.body.lastElementChild; total -= last.getElementsByTagName("*").length + 1; last.remove(); n++; }
      const note = doc.createElement("p"); note.style.cssText = "padding:12px;text-align:center;opacity:.7"; note.textContent = "This page was very large, so Kitsune stopped here. Open it in your usual browser for the rest."; doc.body.append(note);
    } }
  // 1. lazy-loaded media
  doc.querySelectorAll("img, source, video, audio, iframe").forEach((el) => {
    const cur = (el.getAttribute("src") || "").trim(), tag = el.tagName;
    if (!cur || PLACEHOLDER.test(cur) || /(^|\/)(blank|spacer|pixel|placeholder|transparent|loading|lazy)[^/]*\.(gif|png|svg|jpg)/i.test(cur)) {
      const real = LAZY_SRC.map((a) => el.getAttribute(a)).find((v) => v && !PLACEHOLDER.test(v.trim()));
      if (real && /^[\w:./%?&=#+,~@!$*;()\-\s]+$/.test(real.trim().split(/\s+/)[0])) { el.setAttribute("src", real.trim().split(/\s+/)[0]); n++; }
    }
    if (tag === "IMG" || tag === "SOURCE") {
      const set = LAZY_SET.map((a) => el.getAttribute(a)).find(Boolean);
      if (set && (!el.getAttribute("srcset") || PLACEHOLDER.test(el.getAttribute("srcset").trim().split(/\s+/)[0]))) { el.setAttribute("srcset", set); n++; }
    }
    if (tag === "IMG") { el.removeAttribute("loading"); el.setAttribute("referrerpolicy", "no-referrer"); }
    if (tag === "VIDEO" && !el.getAttribute("poster")) { const p = el.getAttribute("data-poster"); if (p) el.setAttribute("poster", p); }
  });
  // 2. background images kept in data attributes
  doc.querySelectorAll("[data-bg], [data-background], [data-background-image], [data-bgset], [data-lazy-background], [data-bg-src]").forEach((el) => {
    const raw = el.getAttribute("data-bg") || el.getAttribute("data-background") || el.getAttribute("data-background-image") || el.getAttribute("data-lazy-background") || el.getAttribute("data-bg-src") || (el.getAttribute("data-bgset") || "").split(/[\s,]+/)[0];
    if (!raw || /gradient\(/.test(el.getAttribute("style") || "")) return;
    const u = (raw.match(/url\(\s*['"]?([^'")]+)['"]?\s*\)/) || [])[1] || raw.trim(); if (!/^[\w:./%?&=#+,~@!$*;()\-]+$/.test(u)) return;
    el.setAttribute("style", `${el.getAttribute("style") || ""};background-image:url("${abs(u)}");background-size:cover;background-position:center`); n++;
  });
  // 3. Cloudflare "email protection": the address is XOR-encoded in a data attribute
  const decode = (hex) => { try { const k = parseInt(hex.slice(0, 2), 16); let s = ""; for (let i = 2; i < hex.length; i += 2) s += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ k); return decodeURIComponent(escape(s)); } catch { return ""; } };
  doc.querySelectorAll("[data-cfemail]").forEach((el) => { const e = decode(el.getAttribute("data-cfemail") || ""); if (!e || !/@/.test(e)) return; if (el.tagName === "A") el.setAttribute("href", "mailto:" + e); el.textContent = e; n++; });
  doc.querySelectorAll('a[href*="/cdn-cgi/l/email-protection#"]').forEach((a) => { const e = decode((a.getAttribute("href").split("#")[1] || "")); if (e && /@/.test(e)) { a.setAttribute("href", "mailto:" + e); if (/protected/i.test(a.textContent)) a.textContent = e; n++; } });
  // 4. TeX the page would have typeset with a script: show it as readable code
  doc.querySelectorAll('script[type^="math/tex"]').forEach((s) => { const c = doc.createElement("code"); c.className = "kb-tex"; c.textContent = /mode=display/.test(s.getAttribute("type") || "") ? `\\[ ${s.textContent} \\]` : `\\( ${s.textContent} \\)`; s.replaceWith(c); n++; });
  // 5. right-to-left pages keep their direction
  const dir = doc.documentElement.getAttribute("dir") || doc.body?.getAttribute("dir"); if (dir && doc.body && !doc.body.getAttribute("dir")) doc.body.setAttribute("dir", dir);
  // 6. external SVG icon sprites: <use href="/icons.svg#name"> is blocked across origins, so the symbols are inlined
  const uses = [...doc.querySelectorAll("use")].filter((u) => /^[^#]+#.+/.test(u.getAttribute("href") || u.getAttribute("xlink:href") || ""));
  if (uses.length && hasUrl) {
    const files = new Map();
    for (const u of uses) { const h = u.getAttribute("href") || u.getAttribute("xlink:href"), f = h.split("#")[0]; if (!/^data:/.test(f)) files.set(abs(f), 1); }
    const sheets = await Promise.all([...files.keys()].slice(0, 6).map(async (f) => { try { const r = await fetch("/api/browse/css?url=" + encodeURIComponent(f)); return r.ok ? [f, await r.text()] : null; } catch { return null; } }));
    const holder = doc.createElement("div"); holder.setAttribute("hidden", ""); holder.style.display = "none";
    const have = new Set();
    for (const s of sheets.filter(Boolean)) { const sd = new DOMParser().parseFromString(s[1], "image/svg+xml"); sd.querySelectorAll("symbol, linearGradient, radialGradient, clipPath, mask, pattern").forEach((sym) => { const id = sym.getAttribute("id"); if (id && !have.has(id) && !doc.getElementById(id)) { have.add(id); sym.querySelectorAll("script").forEach((x) => x.remove()); sym.querySelectorAll("*").forEach((el) => { for (const a of [...el.attributes]) if (/^on/i.test(a.name)) el.removeAttribute(a.name); }); for (const a of [...sym.attributes]) if (/^on/i.test(a.name)) sym.removeAttribute(a.name); holder.insertAdjacentHTML("beforeend", `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute">${new XMLSerializer().serializeToString(sym)}</svg>`); } }); }
    if (have.size) { doc.body?.prepend(holder); uses.forEach((u) => { const h = u.getAttribute("href") || u.getAttribute("xlink:href"); const id = h.split("#")[1]; if (have.has(id)) { u.setAttribute("href", "#" + id); u.removeAttribute("xlink:href"); } }); n += have.size; }
  }
  return n;
}

export function rewriteUrl(raw) {
  let u; try { u = new URL(raw); } catch { return { url: raw }; }
  const h = u.hostname.replace(/^www\./, ""), p = u.pathname;
  if (/^(www\.|new\.|np\.)?reddit\.com$/.test(u.hostname) && !/^\/(media|gallery|video)/.test(p) && !/^\/r\/[^/]+\/s\//.test(p)) { u.hostname = "old.reddit.com"; return { url: u.href, note: "Opened on old.reddit.com, which works without scripts." }; }
  const mw = h.match(/^([a-z-]+)\.m\.(wikipedia|wikimedia|wiktionary|wikisource|wikibooks)\.org$/); if (mw) { u.hostname = `${mw[1]}.${mw[2]}.org`; return { url: u.href }; }
  const g = u.href.match(/^https:\/\/(?:www\.)?google\.[a-z.]+\/amp\/s\/(.+)$/); if (g) return { url: "https://" + g[1], note: "Opened the page itself instead of its Google AMP copy." };
  if (/\/amp\/?$/.test(p) && !/^\/amp\/?$/.test(p)) { u.pathname = p.replace(/\/amp\/?$/, "/"); return { url: u.href, note: "Opened the normal version of an AMP link." }; }
  if (u.searchParams.has("amp") || u.searchParams.get("outputType") === "amp") { u.searchParams.delete("amp"); u.searchParams.delete("outputType"); return { url: u.href }; }
  const ys = (h === "youtube.com" || h === "m.youtube.com") && p.match(/^\/shorts\/([\w-]{6,})/); if (ys) return { url: `https://www.youtube.com/watch?v=${ys[1]}` };
  if (h === "m.youtube.com") { u.hostname = "www.youtube.com"; return { url: u.href }; }
  if (h === "mobile.twitter.com") { u.hostname = "twitter.com"; return { url: u.href }; }
  return { url: raw };
}

const TEXT = (el, sel) => (el.querySelector(sel)?.textContent || "").trim();
const plain = (h) => { const d = new DOMParser().parseFromString(`<div>${h}</div>`, "text/html"); return (d.body.textContent || "").replace(/\s+/g, " ").trim(); };
const when = (s) => { const d = new Date(s); return isNaN(d) ? "" : d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }); };
const frame = (inner, title, count) => `<div class="kb-view kb-special" style="max-width:48rem;margin:0 auto;padding:16px 18px 40px"><div class="kb-jsonbar" style="display:flex;gap:10px;align-items:center;margin-bottom:14px"><strong>${esc(title)}</strong><span class="muted" style="flex:1">${count}</span><button class="btn btn-sm" type="button" id="kbx-raw">Raw</button></div>${inner}</div>`;

export function viewSpecial(t, r, body, go) {
  const type = (r.ctype || "").toLowerCase(), name = r.url.split(/[?#]/)[0].toLowerCase(), text = r.text || "";
  const raw = () => { const b = body.querySelector("#kbx-raw"); if (b) b.onclick = () => { body.innerHTML = `<div class="kb-view kb-text"><pre>${esc(text.slice(0, 400000))}</pre></div>`; }; };
  const links = () => body.querySelectorAll("a[data-go]").forEach((a) => (a.onclick = (e) => { e.preventDefault(); go(a.dataset.go); }));
  const safeUrl = (u) => (/^https?:\/\//i.test(String(u || "").trim()) ? String(u).trim() : "");
  const set = (html, title) => { t.title = title.slice(0, 120); body.innerHTML = html; raw(); links(); return true; };

  // ---- XML: feeds, OPML, sitemaps ----
  if (r.kind === "xml") {
    const d = new DOMParser().parseFromString(text, "text/xml"); if (d.querySelector("parsererror")) return false;
    const rootTag = d.documentElement.localName.toLowerCase();
    if (rootTag === "rss" || rootTag === "feed" || rootTag === "rdf") {
      const atom = rootTag === "feed", ch = atom ? d.documentElement : d.querySelector("channel") || d.documentElement;
      const ftitle = TEXT(ch, "title") || "Feed", fdesc = plain(TEXT(ch, atom ? "subtitle" : "description")).slice(0, 300);
      const items = [...d.querySelectorAll(atom ? "entry" : "item")].slice(0, 200);
      const card = (it) => {
        const title = TEXT(it, "title") || "Untitled"; let link = safeUrl(atom ? (it.querySelector('link[rel="alternate"], link:not([rel])')?.getAttribute("href") || "") : TEXT(it, "link") || TEXT(it, "guid"));
        const date = when(TEXT(it, "pubDate") || TEXT(it, "published") || TEXT(it, "updated") || TEXT(it, "date")), sum = plain(TEXT(it, "description") || TEXT(it, "summary") || TEXT(it, "encoded") || TEXT(it, "content")).slice(0, 320);
        const enc = it.querySelector("enclosure[url], link[rel=enclosure]"), encUrl = safeUrl(enc?.getAttribute("url") || enc?.getAttribute("href") || ""), encType = enc?.getAttribute("type") || "";
        const by = TEXT(it, "author > name") || TEXT(it, "creator") || TEXT(it, "author");
        return `<article style="padding:12px 0;border-bottom:1px solid var(--border,#8884)"><h3 style="margin:0 0 4px;font-size:1.05em">${link ? `<a href="${esc(link)}" data-go="${esc(link)}">${esc(title)}</a>` : esc(title)}</h3><div class="muted" style="font-size:.85em">${esc([date, by].filter(Boolean).join(" · "))}</div>${sum ? `<p style="margin:6px 0 0">${esc(sum)}${sum.length >= 320 ? "…" : ""}</p>` : ""}${encUrl ? `<p style="margin:6px 0 0"><a href="${esc(encUrl)}" data-go="${esc(encUrl)}">${/audio/.test(encType) ? "Audio" : /video/.test(encType) ? "Video" : "Attachment"}: ${esc(encUrl.split("/").pop().split("?")[0].slice(0, 60))}</a></p>` : ""}</article>`;
      };
      return set(frame(`${fdesc ? `<p class="muted">${esc(fdesc)}</p>` : ""}${items.map(card).join("") || "<p>No entries.</p>"}`, ftitle, `${items.length} entries`), ftitle);
    }
    if (rootTag === "urlset" || rootTag === "sitemapindex") {
      const locs = [...d.querySelectorAll("loc")].map((x) => x.textContent.trim()).slice(0, 3000);
      return set(frame(`<input class="field" id="kbx-q" placeholder="Filter…" style="width:100%;margin-bottom:10px"><div id="kbx-l"></div>`, rootTag === "urlset" ? "Sitemap" : "Sitemap index", `${locs.length} addresses`), "Sitemap") && (() => {
        const draw = () => { const q = body.querySelector("#kbx-q").value.toLowerCase(); body.querySelector("#kbx-l").innerHTML = locs.filter((l) => safeUrl(l) && (!q || l.toLowerCase().includes(q))).slice(0, 400).map((l) => `<div style="padding:4px 0;word-break:break-all"><a href="${esc(safeUrl(l))}" data-go="${esc(safeUrl(l))}">${esc(l.replace(/^https?:\/\/(www\.)?/, ""))}</a></div>`).join(""); links(); };
        body.querySelector("#kbx-q").oninput = draw; draw(); return true;
      })();
    }
    if (rootTag === "opml") {
      const rows = [...d.querySelectorAll("outline")].map((o) => ({ t: o.getAttribute("title") || o.getAttribute("text") || "", x: o.getAttribute("xmlUrl") || "", h: o.getAttribute("htmlUrl") || "" })).filter((o) => o.t);
      return set(frame(rows.map((o) => { const x = safeUrl(o.x), h = safeUrl(o.h); return `<div style="padding:6px 0"><b>${esc(o.t)}</b>${x ? ` · <a href="${esc(x)}" data-go="${esc(x)}">feed</a>` : ""}${h ? ` · <a href="${esc(h)}" data-go="${esc(h)}">site</a>` : ""}</div>`; }).join(""), "Subscriptions (OPML)", `${rows.length} items`), "OPML");
    }
    return false;
  }
  if (r.kind !== "text") return false;

  // ---- CSV / TSV ----
  if (/csv|tab-separated/.test(type) || /\.(csv|tsv)$/.test(name)) {
    const delim = /tsv|tab-separated/.test(type) || /\.tsv$/.test(name) ? "\t" : (text.slice(0, 2000).split(";").length > text.slice(0, 2000).split(",").length ? ";" : ",");
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < text.length && rows.length < 5001; i++) { const ch = text[i]; if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; } else if (ch === '"' && !cell.trim()) { q = true; cell = ""; } else if (ch === delim) { row.push(cell); cell = ""; } else if (ch === "\n") { row.push(cell.replace(/\r$/, "")); rows.push(row); row = []; cell = ""; } else cell += ch; }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    rows.forEach((rw) => rw.forEach((c, i) => { rw[i] = c.trim() === c ? c : c.replace(/^\s+|\s+$/g, ""); }));
    if (rows.length < 2 || rows[0].length < 2) return false;
    const head = rows[0], data = rows.slice(1).filter((x) => x.some((c) => c.trim()));
    set(frame(`<input class="field" id="kbx-q" placeholder="Filter rows…" style="width:100%;margin-bottom:10px"><div style="overflow:auto;max-height:75vh"><table class="kb-csv" style="border-collapse:collapse;width:100%"><thead id="kbx-h"></thead><tbody id="kbx-b"></tbody></table></div>`, name.split("/").pop() || "Table", `${data.length} rows × ${head.length} columns`), name.split("/").pop() || "Table");
    let sortCol = -1, asc = true, q2 = "";
    const draw = () => {
      let v = data.filter((rw) => !q2 || rw.some((c) => c.toLowerCase().includes(q2))); if (sortCol >= 0) v = [...v].sort((a, b) => { const x = a[sortCol] || "", y = b[sortCol] || "", nx = parseFloat(x.replace(/[,$%]/g, "")), ny = parseFloat(y.replace(/[,$%]/g, "")); const c = !isNaN(nx) && !isNaN(ny) ? nx - ny : x.localeCompare(y); return asc ? c : -c; });
      body.querySelector("#kbx-h").innerHTML = `<tr>${head.map((hd, i) => `<th data-c="${i}" style="position:sticky;top:0;background:var(--surface,#222);cursor:pointer;text-align:left;padding:6px 10px;border-bottom:2px solid var(--border,#888)">${esc(hd)}${sortCol === i ? (asc ? " ▲" : " ▼") : ""}</th>`).join("")}</tr>`;
      body.querySelector("#kbx-b").innerHTML = v.slice(0, 1000).map((rw) => `<tr>${head.map((_, i) => `<td style="padding:5px 10px;border-bottom:1px solid var(--border,#8884)">${/^https?:\/\/\S+$/.test(rw[i] || "") ? `<a href="${esc(rw[i])}" data-go="${esc(rw[i])}">${esc(rw[i])}</a>` : esc(rw[i] || "")}</td>`).join("")}</tr>`).join(""); links();
    };
    body.querySelector("#kbx-q").oninput = (e) => { q2 = e.target.value.toLowerCase(); draw(); };
    body.querySelector("#kbx-h").onclick = (e) => { const th = e.target.closest("[data-c]"); if (!th) return; const c = +th.dataset.c; asc = sortCol === c ? !asc : true; sortCol = c; draw(); };
    draw(); return true;
  }
  // ---- calendar files ----
  if (/calendar/.test(type) || /\.ics$/.test(name)) {
    const ev = text.split("BEGIN:VEVENT").slice(1).map((b) => { const g = (k) => ((b.match(new RegExp(`^${k}[^:\\n]*:(.*)$`, "m")) || [])[1] || "").replace(/\\n/g, " ").replace(/\\,/g, ",").trim(); const ds = g("DTSTART"); const d = ds ? new Date(`${ds.slice(0, 4)}-${ds.slice(4, 6)}-${ds.slice(6, 8)}${ds.length > 8 ? `T${ds.slice(9, 11)}:${ds.slice(11, 13)}` : ""}`) : null; return { s: g("SUMMARY"), d, l: g("LOCATION"), x: g("DESCRIPTION").slice(0, 240) }; }).filter((e) => e.s);
    if (!ev.length) return false;
    return set(frame(ev.sort((a, b) => (a.d || 0) - (b.d || 0)).map((e) => `<article style="padding:10px 0;border-bottom:1px solid var(--border,#8884)"><b>${esc(e.s)}</b><div class="muted">${e.d && !isNaN(e.d) ? esc(e.d.toLocaleString(undefined, { dateStyle: "full", timeStyle: /T/.test("") ? undefined : undefined })) : ""}${e.l ? " · " + esc(e.l) : ""}</div>${e.x ? `<p style="margin:4px 0 0">${esc(e.x)}</p>` : ""}</article>`).join(""), "Calendar", `${ev.length} events`), "Calendar");
  }
  // ---- vCard contacts ----
  if (/vcard/i.test(type) || /\.vcf$/.test(name)) {
    const cards = text.split("BEGIN:VCARD").slice(1).map((b) => { const g = (k) => { const m = [...b.matchAll(new RegExp(`^${k}([^:\\n]*):(.*)$`, "gm"))]; return (m[0]?.[2] || "").replace(/\\,/g, ",").replace(/\\n/g, " ").trim() || (m.filter((x) => /^CHARSET=UTF-8/i.test(x[1])).pop()?.[2] || ""); }; return { n: g("FN") || g("N"), t: g("TITLE"), o: g("ORG"), e: g("EMAIL"), p: g("TEL"), u: g("URL"), a: g("ADR") }; }).filter((c) => c.n || c.e);
    if (!cards.length) return false;
    return set(frame(cards.slice(0, 400).map((c) => `<article style="padding:12px 0;border-bottom:1px solid var(--border,#8884)"><b>${esc(c.n || "Unnamed")}</b>${c.t || c.o ? `<div class="muted">${esc([c.t, c.o].filter(Boolean).join(" · "))}</div>` : ""}<div style="margin:4px 0 0">${c.e ? `<div>✉ <a href="mailto:${esc(c.e)}">${esc(c.e)}</a></div>` : ""}${c.p ? `<div>☎ <a href="tel:${esc(c.p.replace(/[^+\d]/g, ""))}">${esc(c.p)}</a></div>` : ""}${c.u ? `<div>🔗 <a href="${esc(/^https?:/.test(c.u) ? c.u : "https://" + c.u)}" data-go="${esc(/^https?:/.test(c.u) ? c.u : "https://" + c.u)}">${esc(c.u)}</a></div>` : ""}${c.a ? `<div class="muted">📍 ${esc(c.a.replace(/;/g, ", ").replace(/(, )+/g, ", "))}</div>` : ""}</div></article>`).join(""), "Contacts", `${cards.length} cards`), "Contacts");
  }
  // ---- subtitle files as a readable transcript ----
  if (/(x-)?subrip|vtt/.test(type) || /\.(srt|vtt)$/.test(name)) {
    const cues = text.replace(/^WEBVTT.*$/m, "").split(/\r?\n\r?\n/).map((b) => { const m = b.match(/(\d{2}:\d{2}:\d{2}[.,]\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}[.,]\d{3})/); if (!m) return null; const txt = b.slice(b.indexOf(m[0]) + m[0].length).replace(/<[^>]+>/g, "").split(/\r?\n/).filter((x) => x.trim() && !/^\d+$/.test(x.trim())); return { a: m[1].replace(",", "."), t: txt.join(" ") }; }).filter(Boolean);
    if (cues.length < 1) return false;
    return set(frame(cues.slice(0, 4000).map((c) => `<div style="display:flex;gap:10px;padding:5px 0;border-bottom:1px solid var(--border,#8882)"><span class="muted" style="font-variant-numeric:tabular-nums;min-width:74px">${esc(c.a)}</span><span style="flex:1">${esc(c.t)}</span></div>`).join(""), "Transcript", `${cues.length} lines · ends at ${cues[cues.length - 1].a}`), "Transcript");
  }
  // ---- GeoJSON as a list of places ----
  if (/geojson/.test(type) || /\.geojson$/.test(name)) {
    let j; try { j = JSON.parse(text); } catch { return false; }
    const feats = (j.features || []).filter((f) => f.geometry?.coordinates).slice(0, 500);
    if (!feats.length) return false;
    return set(frame(feats.map((f) => { const c = f.geometry.coordinates, [lon, lat] = Array.isArray(c[0]) ? (f.geometry.type === "MultiPoint" ? c[0] : c[0][0]) : c; return `<article style="padding:10px 0;border-bottom:1px solid var(--border,#8884)"><b>${esc(f.properties?.name || f.properties?.title || "Place")}</b><div class="muted">${esc(f.geometry.type)}${lat != null && lon != null ? ` · ${(+lat).toFixed(4)}, ${(+lon).toFixed(4)}` : ""}</div>${lat != null && lon != null ? `<a href="https://www.openstreetmap.org/?mlat=${+lat}&mlon=${+lon}#map=13/${+lat}/${+lon}" data-go="https://www.openstreetmap.org/?mlat=${+lat}&mlon=${+lon}#map=13/${+lat}/${+lon}">Open in OpenStreetMap</a>` : ""}</article>`; }).join(""), "GeoJSON", `${feats.length} features`), "GeoJSON");
  }
  return false;
}

// What a script-built page shipped in its own data, as a card inside the page.
export function rescueCard(e, host) {
  const lists = e.lists.filter(([, v]) => v && (!Array.isArray(v) || v.length));
  if (!e.blocks.length && !lists.length) return "";
  return `<details open class="kb-rescue" style="margin:14px auto;max-width:46rem;padding:12px 16px;border:1px solid var(--border,#8886);border-radius:10px;background:var(--surface,#8881)"><summary style="cursor:pointer;font-weight:600">Text found inside this page</summary>${e.title ? `<h3>${esc(e.title)}</h3>` : ""}${e.author || e.date ? `<p class="muted">${esc([e.author, (e.date || "").slice(0, 10)].filter(Boolean).join(" · "))}</p>` : ""}${e.description ? `<p><em>${esc(e.description)}</em></p>` : ""}${lists.map(([k, v]) => Array.isArray(v) ? `<h4>${esc(k)}</h4><ul>${v.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p><b>${esc(k)}:</b> ${esc(v)}</p>`).join("")}${e.blocks.slice(0, 30).map((b) => `<p>${esc(b)}</p>`).join("")}</details>`;
}

// --- Merged from webcompat2.js ---
// Kitsune Browser, v142: the second compatibility pass. v105's fixDoc rescues lazy media, sprites and TeX; this one
// clears what stands between you and the text (consent walls, pop-ups, scroll locks, accordions that never open
// because their script didn't run) and keeps the oldest pages of the web readable (<font>, <center>, bgcolor,
// border tables, marquee, hspace/vspace, old image attributes) without waiting for any script.
// Everything is DOM-only, runs on the parsed copy, and can't reach Kitsune itself.

export const COMPAT_CSS2 = `
#onetrust-consent-sdk,#onetrust-banner-sdk,#onetrust-prompt-sdk,#onetrust-accept-btn-handler,.onetrust-pc-dark-filter,
#CybotCookiebotDialog,#CybotCookiebotDialogBodyUnderlay,.CookieConsent,
#cookiescript_injected,#cookiescript_wrapper,#cookiescript_sr,
#cookie-law-info-bar,#cookie-law-info-again,.cli-bar-message,.cli-modal-backdrop,
.cc-banner,.cc-banner__content,.cc-window,.cc-grower,.cc-revoke,
.cookie-banner,.cookie-banner__container,.cookie-bar,.cookie-notice,.cookie-message,.cookie-consent,.cookie-disclaimer,.cookie-modal,.cookie-popup,.cookie-alert,.cookie-notification,.cookie-check,.cookie-curtain,
.cookiewall,#cookiewall,.cookies-message,.cookies-eu,.cookies-notification,.cookies-bar,
.gdpr-banner,#gdpr-banner,.gdpr-bar,.gdpr-popup,.gdpr-overlay,.gdpr-consent,.gdpr-window,.gdpr-modal,
.iubenda-cs-banner,#iubenda-cs-banner,#iubenda-cs,.iubenda-widget,
.osano.cm-window,.osano-btn-outer,#osano,
#cmp-wrapper,.cmpbox,.cmpboxWelcome,#cmpbox,.cmp-container,.sp_message_container,.sp-cc,.s-cc-banner,#cc--main,
#cookiebanner,#cookieBanner,#cookie_banner,#cookie-notice,.cookie__banner,#cookieNotification,.CookieBanner,.CookieBanner__wrapper,
#consent,#consent-banner,.consent-banner,.consent-bar,.consent-modal,.consent-wall,.consent-popup,.js-cookie-consent,.js-cookie-banner,.site-cookie-notice,#site-cookie-notice,.CookieInformation,
[class*="cookie-consent" i],[class*="cookieConsent" i],[class*="cookie_banner" i],[class*="cookieBar" i],[id*="cookieBar" i],[class*="CookieBanner" i],[class*="cookie-banner" i],[class*="cookiewall" i],
.newsletter-modal,.newsletter-popup,.newsletter-dialog,.newsletter-overlay,.exit-intent,.exit-intent-popup,.exit-popup,.exit-modal,.subscribe-modal,.subscribe-popup,.subscribe-overlay,.paywall-modal,
[class*="newsletter-modal" i],[class*="exit-intent" i],[class*="exit_popup" i],[class*="age-gate" i],[class*="agegate" i],[class*="subscribe-modal" i],
.mfp-bg,.mfp-wrap,.modal-backdrop,.modal-overlay,.overlay-backdrop,#overlay-background,.veil,
marquee{display:none!important}
marquee.kb-keep{display:block!important;white-space:normal;overflow:visible}
body{overflow:auto!important;position:static!important}
html{overflow:auto!important}
summary{cursor:pointer}
details>summary::marker{content:"▸ ";}
details[data-kb-open]>summary::marker{content:"▾ ";}
[nowrap]{white-space:normal!important}
.kb-lt-c{color:var(--kb-ltc)}
tt{font-family:monospace}
[data-kb-tb]{border-collapse:collapse}
[data-kb-tb] td,[data-kb-tb] th{border:1px solid var(--kb-tbc,#9a9a9a)}
.kb-tb0 td,.kb-tb0 th{border:none}
[data-kb-kp] td,[data-kb-kp] th{padding:var(--kb-kp,0)}
`;

// Consent SDKs, paywall shrouds and pop-up makers whose whole job is to appear over the page.
const WALL_SEL = [
  "#onetrust-consent-sdk", "#CybotCookiebotDialog", "#cookiescript_injected", "#cookie-law-info-bar", ".cookiewall", ".cc-window", ".cc-banner",
  "#cmp-wrapper", ".cmpbox", ".sp_message_container", "#iubenda-cs", ".iubenda-cs-banner", ".osano.cm-window", "#osano", "#cookiebanner", ".osano-btn-outer",
  ".mfp-wrap", ".mfp-bg", "#SiteNotification", ".cvt_notification",
].join(",");
const WALL_WORDS = /(cookie|consent|gdpr|privacy[-_ ]?(banner|bar|notice)|cookiewall|newsletter|subscribe|exit[-_ ]?intent|age[-_ ]?gate|agegate|cmp[-_ ]?(wrapper|box|container)|onetrust|cookiebot|cookiescript|osano|webedoctor|newsletter[-_ ]?modal|paywall[-_ ]?modal)/i;
const OVERLAY_WORDS = /(banner|cookie|consent|gdpr|cmp|overlay|backdrop|interstitial|subscribe|newsletter|popup|modal|gate|splash|preloader|veil|wall)/i;

const inlineFixed = (el) => {
  const s = (el.getAttribute("style") || "").replace(/\s+/g, "").toLowerCase();
  if (!/(position:fixed|position:absolute)/.test(s)) return false;
  const cover = (s.match(/(left|right):[^;]*0/) || s.match(/inset:0/)) && ((s.match(/(top|bottom):[^;]*0/) || /inset:0/.test(s)));
  const wide = /(width|height|min-width|min-height):(100%|100vw|100vh)/.test(s) || /inset:0/.test(s);
  return cover && (wide || el.tagName === "DIALOG");
};

export function sweepWalls(doc) {
  let n = 0;
  const kill = (el, why) => { if (el && el.isConnected) { el.remove(); n++; } };
  doc.querySelectorAll(WALL_SEL).forEach((el) => kill(el));
  // name-matched consent and pop-up roots (class, id, aria, test ids), and full-viewport overlays styled inline
  const pageWords = (doc.body.textContent || "").replace(/\s+/g, " ").trim().length || 1;
  doc.querySelectorAll("[class], [id]").forEach((el) => {
    if (!el.isConnected) return;
    const tag = el.tagName;
    if (!/^(DIV|SECTION|ASIDE|DIALOG|HEADER|SPAN|UL|OL|P|A|IMG|SVG|BUTTON)$/.test(tag)) return;
    const name = `${el.id || ""} ${typeof el.className === "string" ? el.className : ""} ${el.getAttribute("aria-label") || ""} ${el.getAttribute("role") || ""} ${el.getAttribute("data-testid") || ""}`;
    const big = inlineFixed(el) || tag === "DIALOG" && el.hasAttribute("open");
    if ((big && OVERLAY_WORDS.test(name) && !/^MAIN$/.test(tag)) || WALL_WORDS.test(name) && /banner|bar|wall|modal|popup|overlay|dialog/i.test(name)) {
      // never take the page's own content: an "overlay" that holds most of the page is a layout, not a wall
      const words = (el.textContent || "").replace(/\s+/g, " ").trim().length;
      if (words / pageWords > .55) return;
      if (big || words < 400) kill(el);
    }
  });
  // a locked page: scripts hid the scrollbar behind their wall
  for (const el of [doc.body, doc.documentElement]) {
    const s = el && el.getAttribute("style");
    if (s && /overflow\s*:\s*hidden/i.test(s)) { el.setAttribute("style", s.replace(/overflow[^;"']*/gi, "").replace(/;\s*$/, "")); n++; }
  }
  doc.querySelectorAll("html[style], body[style]").forEach((el) => {
    const s = el.getAttribute("style");
    if (/position\s*:\s*fixed/i.test(s) && !/top\s*:\s*0/i.test(s)) { el.setAttribute("style", s.replace(/position[^;"']*/i, "position:static")); n++; }
  });
  return n;
}

const FONT_SIZES = { 1: "xx-small", 2: "small", 3: "medium", 4: "large", 5: "x-large", 6: "xx-large", 7: "xxx-large" };

function oneLegacy(doc, el, abs) {
  const tag = el.tagName;
  if (tag === "FONT") {
    const s = [];
    const c = el.getAttribute("color"); if (c) s.push(`color:${c}`);
    const z = el.getAttribute("size"); if (z && FONT_SIZES[z.trim()]) s.push(`font-size:${FONT_SIZES[z.trim()]}`);
    const f = el.getAttribute("face"); if (f) s.push(`font-family:${f.replace(/[<>"]/g, "").split(",")[0]},serif`);
    const sp = doc.createElement("span");
    if (s.length) sp.setAttribute("style", s.join(";"));
    sp.append(...el.childNodes);
    el.replaceWith(sp);
    return 1;
  }
  if (tag === "CENTER") {
    const d = doc.createElement("div");
    d.setAttribute("style", "text-align:center");
    d.append(...el.childNodes);
    el.replaceWith(d);
    return 1;
  }
  if (tag === "MARQUEE") {
    el.removeAttribute("truespeed");
    const d = doc.createElement("div");
    d.setAttribute("class", "kb-keep");
    d.append(...el.childNodes);
    el.replaceWith(d);
    return 1;
  }
  if (tag === "TABLE") {
    const s = [];
    const b = el.getAttribute("border");
    if (b != null) {
      const bw = parseInt(b, 10);
      if (bw > 0) { el.setAttribute("data-kb-tb", ""); el.style.setProperty("--kb-tbc", bw >= 3 ? "#6b6b6b" : "#9a9a9a"); }
      else el.setAttribute("class", `${el.getAttribute("class") || ""} kb-tb0`);
      s.push("border-collapse:collapse");
    }
    if (el.hasAttribute("cellspacing")) { s.push(`border-spacing:${Math.max(0, parseInt(el.getAttribute("cellspacing"), 10) || 0)}px`); el.removeAttribute("cellspacing"); }
    if (el.hasAttribute("cellpadding")) { el.style.setProperty("--kb-kp", `${Math.max(0, parseInt(el.getAttribute("cellpadding"), 10) || 0)}px`); el.setAttribute("data-kb-kp", ""); el.removeAttribute("cellpadding"); }
    const bg = el.getAttribute("background"); if (bg) { s.push(`background-image:url("${abs(bg)}")`); el.removeAttribute("background"); }
    if (s.length) { el.setAttribute("style", `${el.getAttribute("style") || ""};${s.join(";")}`); return 1; }
    return 0;
  }
  if (tag === "IMG") {
    const s = [];
    const b = el.getAttribute("border"); if (b != null) { s.push(`border:${Math.max(0, parseInt(b, 10) || 0)}px solid`); el.removeAttribute("border"); }
    const a = el.getAttribute("align");
    if (a) {
      if (a === "left" || a === "right") s.push(`float:${a}`);
      else s.push(`vertical-align:${{ top: "top", texttop: "text-top", middle: "middle", absmiddle: "middle", baseline: "baseline", bottom: "bottom", absbottom: "abs-bottom" }[a.toLowerCase()] || "baseline"}`);
      el.removeAttribute("align");
    }
    const h = el.getAttribute("vspace"), w = el.getAttribute("hspace");
    if (h != null || w != null) { const hv = Math.max(0, parseInt(h, 10) || 0), wv = Math.max(0, parseInt(w, 10) || 0); s.push(`margin:${hv}px ${wv}px`); el.removeAttribute("vspace"); el.removeAttribute("hspace"); }
    if (s.length) { el.setAttribute("style", `${el.getAttribute("style") || ""};${s.join(";")}`); return 1; }
    return 0;
  }
  if (tag === "HR") {
    const s = [];
    if (el.hasAttribute("size")) { s.push(`height:${Math.max(1, parseInt(el.getAttribute("size"), 10) || 2)}px`); el.removeAttribute("size"); }
    if (el.hasAttribute("color")) { s.push(`background-color:${el.getAttribute("color")}`); s.push(`color:${el.getAttribute("color")}`); el.removeAttribute("color"); }
    if (el.hasAttribute("noshade")) { s.push("border-style:solid;border-width:1px 0 0"); el.removeAttribute("noshade"); }
    if (s.length) { el.setAttribute("style", `${el.getAttribute("style") || ""};${s.join(";")}`); return 1; }
    return 0;
  }
  if (tag === "TD" || tag === "TH") {
    const bg = el.getAttribute("background"), w = el.getAttribute("width"), h = el.getAttribute("height");
    const s = [];
    if (bg) { s.push(`background-image:url("${abs(bg)}")`); el.removeAttribute("background"); }
    if (w && !el.getAttribute("style")) s.push(`width:${/^\d+$/.test(w) ? w + "px" : w}`);
    if (h && !el.getAttribute("style")) s.push(`height:${/^\d+$/.test(h) ? h + "px" : h}`);
    if (s.length) { el.setAttribute("style", `${el.getAttribute("style") || ""};${s.join(";")}`); return 1; }
    return 0;
  }
  if (tag === "BODY") {
    const s = [];
    const bg = el.getAttribute("bgcolor"); if (bg) { s.push(`background-color:${bg}`); el.removeAttribute("bgcolor"); }
    const tx = el.getAttribute("text"); if (tx) { s.push(`color:${tx}`); el.removeAttribute("text"); }
    if (s.length) { el.setAttribute("style", `${el.getAttribute("style") || ""};${s.join(";")}`); return 1; }
    return 0;
  }
  return 0;
}

export function legacyHtml(doc, abs = (u) => u, limit = 4000) {
  const set = doc.querySelectorAll("font, center, marquee, table[border], table[cellspacing], table[cellpadding], table[background], img[border], img[align], img[vspace], img[hspace], hr[size], hr[color], hr[noshade], td[background], td[width], td[height], body[bgcolor], body[text]");
  let n = 0;
  for (const el of set) { if (n >= limit) break; n += oneLegacy(doc, el, abs); }
  return n;
}

// Accordions and tabs that a script was supposed to open: without it they hide their answer forever.
export function openToggles(doc) {
  let n = 0;
  doc.querySelectorAll("details:not([open])").forEach((d) => {
    d.setAttribute("open", "");
    d.setAttribute("data-kb-open", "");
    n++;
  });
  // script-driven tabs: the panels exist but were display:none until their tab script ran
  doc.querySelectorAll('[aria-hidden="true"]').forEach((el) => {
    if (!/^(DIV|SECTION|ARTICLE|UL|OL|TABLE|P|FIGURE)$/.test(el.tagName)) return;
    const s = (el.getAttribute("style") || "").toLowerCase();
    if (!/display\s*:\s*none/.test(s)) return;
    const words = (el.textContent || "").replace(/\s+/g, " ").trim();
    if (words.length < 60 || words.length > 8000) return;
    el.removeAttribute("aria-hidden");
    el.setAttribute("style", s.replace(/display\s*:\s*none\s*;?/i, ""));
    n++;
  });
  return n;
}

// Scroll-reveal decorations left inline: the element stays invisible forever without its animation script.
export function unhideReveals(doc) {
  let n = 0;
  doc.querySelectorAll("[style]").forEach((el) => {
    const cls = typeof el.className === "string" ? el.className : "";
    if (!/(reveal|fade|animate|aos|sal|wow|scroll|motion|appear|visible-on|show-on|js-[a-z]*-show)/i.test(cls)) return;
    const s = el.getAttribute("style") || "";
    if (!/opacity\s*:\s*0|visibility\s*:\s*hidden/.test(s)) return;
    el.setAttribute("style", s.replace(/opacity\s*:\s*0\s*;?|visibility\s*:\s*hidden\s*;?/gi, ""));
    n++;
  });
  return n;
}

// The one call: walls first (they can hold the page hostage), then the oldest markup, then the script-dependent bits.
export function fixDoc2(doc, abs = (u) => u, opts = {}) {
  if (!doc || !doc.body) return 0;
  let n = 0;
  n += sweepWalls(doc);
  n += legacyHtml(doc, abs);
  n += openToggles(doc);
  n += unhideReveals(doc);
  doc.querySelectorAll("style[media]").forEach((s) => { if (/^(print|only print|none|only x|not all)$/i.test((s.getAttribute("media") || "").trim())) { s.remove(); n++; } });
  if (opts.liveHint) void opts.liveHint;
  return n;
}

// --- Merged from webcompat3.js ---
// Kitsune Browser · Compatibility Engine v3 (webcompat3.js)
// Deep, zero-script DOM & URL compatibility pass layered on top of webcompat.js and webcompat2.js:
//  - Hydration & JSON-LD rescue (__NEXT_DATA__, __NUXT__, Remix, Article/Recipe/FAQ/HowTo/Product/Event)
//  - Next.js /_next/image & Cloudflare /cdn-cgi/image URL unwrapping + protocol-relative URLs
//  - <picture>/<source> best-candidate rescue & dead media facade conversion (lite-youtube, Vimeo)
//  - <noscript> image & fallback stylesheet unwrapping
//  - Pure-HTML accordion/FAQ/collapse recovery (native <details>/<summary>)
//  - Scroll-trap, Framer/GSAP opacity:0, blur-veil, and wide-table overflow repairs
//  - Tracking-parameter stripping & redirect wrapper unwrapping

export const COMPAT_CSS3 = `
.kb-tbl-wrap{max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;margin:0.8em 0}
.kb-tbl-wrap>table{margin:0}
.kb-embed-wrap{position:relative;width:100%;aspect-ratio:16/9;margin:1em 0;border-radius:10px;overflow:hidden;background:rgba(127,127,160,.08)}
.kb-embed-wrap>iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
svg.kb-svg-clamped{max-width:32px;max-height:32px;display:inline-block;vertical-align:middle}
.kb-rescue-card{margin:1.25em auto;max-width:46rem;padding:18px 20px;border-radius:14px;border:1px solid rgba(127,127,160,.32);background:rgba(127,127,160,.08);font:15.5px/1.6 system-ui,-apple-system,sans-serif}
.kb-rescue-card h2,.kb-rescue-card h3{margin:0.6em 0 0.35em;line-height:1.25}
.kb-rescue-tag{display:inline-block;font:700 10.5px/1 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:3px 7px;border-radius:999px;background:rgba(99,102,241,.2);color:#6366f1;margin-bottom:8px}
.kb-rescue-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:10px 0}
.kb-rescue-box{padding:10px 12px;border-radius:10px;background:rgba(127,127,160,.08);border:1px solid rgba(127,127,160,.2)}
.kb-yt-facade{display:flex;align-items:center;gap:12px;padding:12px 14px;margin:1em 0;border-radius:12px;border:1px solid rgba(127,127,160,.35);background:rgba(127,127,160,.08);text-decoration:none;color:inherit}
.kb-yt-facade img{width:120px;height:68px;object-fit:cover;border-radius:8px;flex-shrink:0}
/* Unlock common animation/framework hidden states (AOS, GSAP, Framer, Webflow, WOW, reveal) */
main,article,[role="main"],#__next,#root,#app{opacity:1!important;visibility:visible!important}
[style*="opacity:0;"],[style*="opacity: 0;"],[style$="opacity:0"],[style$="opacity: 0"]{opacity:1!important}
[style*="filter:blur"],[style*="filter: blur"]{filter:none!important}
[data-aos],[data-sal],[data-wow],[data-framer-appear-id],.wow,.aos-init:not(.aos-animate),.sal-animate{opacity:1!important;visibility:visible!important;transform:none!important}
[inert]{pointer-events:auto!important;opacity:1!important}
.smart-banner,.app-banner,#smartbanner,.sticky-footer-ad,.floating-cta,[class*="app-install-banner" i]{display:none!important}
[class*="read-more-fade" i],[class*="paywall-fade" i],[class*="truncated-content" i]{max-height:none!important;overflow:visible!important;-webkit-mask-image:none!important;mask-image:none!important}
details.kb-auto-det{border:1px solid rgba(127,127,160,.25);border-radius:10px;padding:8px 12px;margin:6px 0}
details.kb-auto-det>summary{font-weight:600;cursor:pointer}
.kb-tabpanel-hdr{font:700 13px/1.3 system-ui,sans-serif;text-transform:uppercase;letter-spacing:.05em;opacity:.7;margin:1.2em 0 .4em;border-bottom:1px solid rgba(127,127,160,.25);padding-bottom:4px}
pre,code{word-break:normal}
pre{max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}
`;

// ---------- URL Tracking Stripper & Redirect Unwrapper ----------
const TRACK_PARAMS = new Set([
  "fbclid", "gclid", "gclsrc", "dclid", "yclid", "msclkid", "twclid", "ttclid",
  "mc_cid", "mc_eid", "igshid", "igsh", "si", "ref_src", "ref_url", "spm",
  "_hsenc", "_hsmi", "mkt_tok", "vero_id", "oly_anon_id", "oly_enc_id",
  "rb_clickid", "s_kwcid", "wickedid", "ns_mchannel", "ns_source", "ns_campaign",
  "ga_source", "ga_medium", "ga_campaign", "ga_term", "ga_content",
  "tag", "ref_", "pd_rd_r", "pd_rd_w", "pd_rd_wg", "pf_rd_r", "pf_rd_p",
  "qid", "psc", "feature", "pp", "ved", "ei", "opi", "usg", "sa",
]);

export function cleanTrackingUrl(raw) {
  let u;
  try { u = new URL(raw); } catch { return { url: raw, stripped: 0, unwrapped: false }; }
  let stripped = 0;
  let unwrapped = false;

  // Unwrap common redirect interstitials
  const tryUnwrap = (raw) => { if (raw && /^https?:\/\//i.test(raw)) { try { u = new URL(raw); unwrapped = true; } catch {} } };
  const h = u.hostname.replace(/^www\./, "");
  if (h === "google.com" && u.pathname === "/url") {
    tryUnwrap(u.searchParams.get("q") || u.searchParams.get("url"));
  } else if (h === "l.facebook.com" || h === "lm.facebook.com") {
    tryUnwrap(u.searchParams.get("u"));
  } else if (h === "steamcommunity.com" && u.pathname.startsWith("/linkfilter")) {
    tryUnwrap(u.searchParams.get("u") || u.searchParams.get("url"));
  } else if (h === "out.reddit.com") {
    tryUnwrap(u.searchParams.get("url"));
  } else if (h === "r.search.yahoo.com") {
    const rm = u.pathname.match(/\/RU=([^/]+)\//i);
    if (rm && rm[1]) {
      try { tryUnwrap(decodeURIComponent(rm[1])); } catch {}
    }
  } else if (h === "bing.com" && u.pathname.startsWith("/ck/a")) {
    const rawU = u.searchParams.get("u") || "";
    if (rawU.startsWith("a1")) {
      try {
        tryUnwrap(atob(rawU.slice(2).replace(/-/g, "+").replace(/_/g, "/")));
      } catch {}
    }
  } else if (h.endsWith("duckduckgo.com") && (u.pathname === "/l/" || u.pathname === "/l")) {
    tryUnwrap(u.searchParams.get("uddg"));
  } else if ((h === "youtube.com" || h === "m.youtube.com") && u.pathname === "/redirect") {
    tryUnwrap(u.searchParams.get("q"));
  }

  // Strip tracking query params
  const del = [];
  for (const k of u.searchParams.keys()) {
    const kl = k.toLowerCase();
    if (kl.startsWith("utm_") || TRACK_PARAMS.has(kl)) del.push(k);
  }
  for (const k of del) { u.searchParams.delete(k); stripped++; }

  // Mobile subdomain normalization for common reading sites
  const hostNow = u.hostname.replace(/^www\./, "");
  if (/^m\.(medium\.com|imdb\.com|github\.com|gitlab\.com|stackoverflow\.com|bbc\.com|bbc\.co\.uk|nytimes\.com)$/.test(hostNow)) {
    u.hostname = hostNow.slice(2);
    unwrapped = true;
  }

  return { url: u.href, stripped, unwrapped };
}

// ---------- Unwrap Proxied Image URLs (Next.js / Cloudflare) ----------
function unwrapImgUrl(src, abs) {
  if (!src) return src;
  let s = src.trim();
  if (s.startsWith("//")) s = "https:" + s;
  try {
    const u = new URL(s, abs(""));
    // Next.js /_next/image?url=...&w=...
    if (u.pathname === "/_next/image") {
      const inner = u.searchParams.get("url");
      if (inner) return inner.startsWith("http") ? inner : abs(inner);
    }
    // Cloudflare /cdn-cgi/image/.../https://...
    const cf = u.pathname.match(/^\/cdn-cgi\/image\/[^/]+\/(.+)$/i);
    if (cf && cf[1]) {
      let target = cf[1]; try { target = decodeURIComponent(cf[1]); } catch {}
      return /^https?:\/\//i.test(target) ? target : abs(target.startsWith("/") ? target : "/" + target);
    }
    // Substack CDN /image/fetch/.../https%3A%2F%2F...
    if (u.hostname.endsWith("substackcdn.com") && u.pathname.startsWith("/image/fetch/")) {
      const inner = u.pathname.match(/\/(https?(?:%3A%2F%2F|:\/\/).+)$/i)?.[1];
      if (inner) {
        let dec = inner; try { dec = decodeURIComponent(inner); } catch {}
        if (/^https?:\/\//i.test(dec)) return dec;
      }
    }
    // WordPress Jetpack / Photon i0.wp.com/example.com/path
    if (/^i[0-3]\.wp\.com$/i.test(u.hostname)) {
      const rest = u.pathname.replace(/^\/+/, "");
      if (/^[a-z0-9.-]+\.[a-z]{2,}\//i.test(rest)) return `https://${rest}`;
    }
    return u.href;
  } catch {
    return s;
  }
}

// Pick best candidate from srcset string
function bestSrcset(set, abs) {
  if (!set) return "";
  const parts = set.split(",").map((p) => p.trim()).filter(Boolean);
  let best = "", bestScore = -1;
  for (const p of parts) {
    const m = p.match(/^(\S+)(?:\s+(\d+(?:\.\d+)?)(w|x))?/i);
    if (!m) continue;
    const url = unwrapImgUrl(m[1], abs);
    const val = m[2] ? parseFloat(m[2]) : 1;
    const score = m[3]?.toLowerCase() === "x" ? val * 1000 : val;
    if (score >= bestScore && !/^data:image\/(gif|svg)/i.test(url)) {
      bestScore = score;
      best = url;
    }
  }
  return best;
}

// ---------- Structured Data (JSON-LD) Rescue ----------
function flattenLd(data, out = []) {
  if (!data) return out;
  if (Array.isArray(data)) { data.forEach((x) => flattenLd(x, out)); return out; }
  if (typeof data === "object") {
    if (Array.isArray(data["@graph"])) flattenLd(data["@graph"], out);
    else out.push(data);
  }
  return out;
}

function ldType(obj) {
  const t = obj?.["@type"];
  if (!t) return "";
  return Array.isArray(t) ? t.join(" ").toLowerCase() : String(t).toLowerCase();
}

function buildLdCard(doc) {
  const scripts = [...doc.querySelectorAll('script[type="application/ld+json"]')];
  if (!scripts.length) return null;
  const items = [];
  for (const s of scripts) {
    try { flattenLd(JSON.parse(s.textContent || "{}"), items); } catch {}
  }
  if (!items.length) return null;

  const recipe = items.find((x) => /\brecipe\b/.test(ldType(x)));
  if (recipe && (recipe.recipeIngredient?.length || recipe.recipeInstructions?.length)) {
    const ings = (recipe.recipeIngredient || []).map((i) => `<li>${esc(String(i))}</li>`).join("");
    const rawSteps = Array.isArray(recipe.recipeInstructions) ? recipe.recipeInstructions : [recipe.recipeInstructions];
    const flatSteps = [];
    for (const st of rawSteps) {
      if (!st) continue;
      if (Array.isArray(st.itemListElement)) {
        if (st.name) flatSteps.push(`<strong>${esc(st.name)}</strong>`);
        for (const sub of st.itemListElement) if (sub) flatSteps.push(esc(typeof sub === "string" ? sub : sub.text || sub.name || ""));
      } else flatSteps.push(esc(typeof st === "string" ? st : st.text || st.name || ""));
    }
    const steps = flatSteps.filter(Boolean).map((s) => `<li>${s}</li>`).join("");
    const meta = [recipe.prepTime, recipe.cookTime, recipe.recipeYield].filter(Boolean).map(String).join(" · ");
    return {
      kind: "Recipe",
      html: `<div class="kb-rescue-card"><span class="kb-rescue-tag">Structured Recipe</span><h2>${esc(recipe.name || "Recipe")}</h2>${meta ? `<p style="opacity:.75;margin:.2em 0">${esc(meta)}</p>` : ""}${ings ? `<h3>Ingredients</h3><ul>${ings}</ul>` : ""}${steps ? `<h3>Instructions</h3><ol>${steps}</ol>` : ""}</div>`,
    };
  }

  const faq = items.find((x) => /\bfaqpage\b/.test(ldType(x)) && Array.isArray(x.mainEntity));
  if (faq) {
    const qs = faq.mainEntity.slice(0, 30).map((q) => {
      const a = q.acceptedAnswer?.text || q.text || "";
      return `<details class="kb-auto-det"><summary>${esc(q.name || "Question")}</summary><p>${esc(String(a).replace(/<[^>]+>/g, " ").trim())}</p></details>`;
    }).join("");
    if (qs) return { kind: "FAQ", html: `<div class="kb-rescue-card"><span class="kb-rescue-tag">FAQ</span>${qs}</div>` };
  }

  const product = items.find((x) => /\bproduct\b/.test(ldType(x)) && x.name);
  const article = items.find((x) => /(newsarticle|blogposting|techarticle|article)/.test(ldType(x)) && (x.articleBody || x.description));
  const bodyLen = (doc.body?.textContent || "").replace(/\s+/g, " ").trim().length;

  // Only inject Product or Article cards if visible page content is sparse
  if (article && bodyLen < 900) {
    const txt = String(article.articleBody || article.description || "").trim();
    const author = Array.isArray(article.author) ? article.author.map((a) => a.name || a).join(", ") : (article.author?.name || article.author || "");
    const date = article.datePublished ? new Date(article.datePublished).toLocaleDateString() : "";
    return {
      kind: "Article",
      html: `<div class="kb-rescue-card"><span class="kb-rescue-tag">Structured Article</span><h2>${esc(article.headline || article.name || doc.title || "")}</h2><p style="opacity:.75;margin:.2em 0">${esc([author, date].filter(Boolean).join(" · "))}</p><p style="white-space:pre-line">${esc(txt.slice(0, 12000))}</p></div>`,
    };
  }

  if (product && bodyLen < 700) {
    const offer = Array.isArray(product.offers) ? product.offers[0] : product.offers;
    const price = offer?.price != null ? `${offer.priceCurrency || ""} ${offer.price}`.trim() : "";
    const rating = product.aggregateRating?.ratingValue ? `★ ${product.aggregateRating.ratingValue}` : "";
    return {
      kind: "Product",
      html: `<div class="kb-rescue-card"><span class="kb-rescue-tag">Product Info</span><h2>${esc(product.name)}</h2><p style="opacity:.8">${esc([price, rating].filter(Boolean).join(" · "))}</p>${product.description ? `<p>${esc(String(product.description).slice(0, 1200))}</p>` : ""}</div>`,
    };
  }

  return null;
}

// ---------- Framework Hydration Rescue (__NEXT_DATA__ / __NUXT__) ----------
function harvestStrings(obj, out = [], depth = 0) {
  if (depth > 8 || out.length > 80 || obj == null) return out;
  if (typeof obj === "string") {
    const s = obj.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (s.length >= 60 && !/^(https?:\/\/|\/|{|\[|data:)/.test(s) && !/function\s*\(|webpack|__next/i.test(s)) {
      out.push(s);
    }
    return out;
  }
  if (Array.isArray(obj)) {
    for (const x of obj.slice(0, 40)) harvestStrings(x, out, depth + 1);
  } else if (typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) {
      if (/^(buildId|assetPrefix|__N_|script|css|chunks|hash|token|nonce|sentry)/i.test(k)) continue;
      harvestStrings(v, out, depth + 1);
    }
  }
  return out;
}

function rescueNextData(doc) {
  const el = doc.querySelector("script#__NEXT_DATA__");
  if (!el) return null;
  const bodyLen = (doc.body?.textContent || "").replace(/\s+/g, " ").trim().length;
  if (bodyLen > 900) return null;
  try {
    const data = JSON.parse(el.textContent || "{}");
    const strings = [...new Set(harvestStrings(data.props?.pageProps || data))];
    if (strings.length < 2) return null;
    const html = `<div class="kb-rescue-card"><span class="kb-rescue-tag">Next.js Data Rescue</span>${strings.slice(0, 40).map((s) => `<p>${esc(s)}</p>`).join("")}</div>`;
    return { kind: "Next.js", html };
  } catch {
    return null;
  }
}

// ---------- Main DOM Compatibility Pass (v3) ----------
export function fixDoc3(doc, abs) {
  const report = { fixes: 0, media: 0, tables: 0, accordions: 0, noscript: 0, hydration: "" };
  if (!doc?.body) return report;

  // 1. Unwrap <noscript> blocks that hold real images or fallback text
  doc.querySelectorAll("noscript").forEach((ns) => {
    const raw = (ns.textContent || "").trim();
    if (!raw || raw.length > 40000) return;
    if (!/<(img|picture|p|div|article|h[1-6]|a|ul|table|figure)\b/i.test(raw)) return;
    // Skip pure tracking pixels inside noscript
    if (/(1x1|height=["']?1["']?|width=["']?1["']?|facebook\.com\/tr|pixel|analytics)/i.test(raw) && !/<(p|article|h[1-6])\b/i.test(raw)) return;
    try {
      const frag = new DOMParser().parseFromString(raw, "text/html");
      frag.querySelectorAll("script, iframe, object, embed").forEach((x) => x.remove());
      if (!frag.body.childNodes.length) return;
      const wrap = doc.createElement("span");
      wrap.className = "kb-ns-unwrapped";
      wrap.append(...frag.body.childNodes);
      ns.replaceWith(wrap);
      report.noscript++;
      report.fixes++;
    } catch {}
  });

  // 0. Restore deferred async stylesheets (media="print" onload="this.media='all'") that never trigger without scripts
  doc.querySelectorAll('link[rel~="stylesheet"][media="print"][onload]').forEach((lnk) => {
    lnk.setAttribute("media", "all");
    lnk.removeAttribute("onload");
    report.fixes++;
  });
  doc.querySelectorAll('link[rel="preload"][as="style"][href]').forEach((lnk) => {
    lnk.setAttribute("rel", "stylesheet");
    lnk.removeAttribute("as");
    lnk.removeAttribute("onload");
    report.fixes++;
  });

  // 2. Unwrap Next.js / Cloudflare / Substack / Photon images & rescue lazy-load attributes + <picture>/<source>
  const LAZY_ATTRS = ["data-src", "data-original", "data-lazy-src", "data-lazy", "data-hi-res-src", "data-echo", "data-actualsrc"];
  doc.querySelectorAll("img").forEach((im) => {
    let src = im.getAttribute("src") || "";
    const isPlaceholder = !src || /^data:image\/(gif|svg)/i.test(src) || /placeholder|blank|spacer|transparent|1x1/i.test(src);
    if (isPlaceholder) {
      for (const attr of LAZY_ATTRS) {
        const val = im.getAttribute(attr);
        if (val && !/^data:image\/(gif|svg)/i.test(val)) {
          const resolved = abs(val.trim());
          if (resolved) { im.setAttribute("src", resolved); src = resolved; report.media++; report.fixes++; break; }
        }
      }
      if (!im.getAttribute("srcset")) {
        const lss = im.getAttribute("data-srcset") || im.getAttribute("data-original-set");
        if (lss) { im.setAttribute("srcset", lss); report.media++; report.fixes++; }
      }
    }
    const unwrapped = unwrapImgUrl(src, abs);
    if (unwrapped && unwrapped !== src) { im.setAttribute("src", unwrapped); src = unwrapped; report.media++; report.fixes++; }

    const srcset = im.getAttribute("srcset") || "";
    if ((!src || /^data:image\/(gif|svg)/i.test(src) || /placeholder|blank|spacer/i.test(src)) && srcset) {
      const best = bestSrcset(srcset, abs);
      if (best) { im.setAttribute("src", best); report.media++; report.fixes++; }
    }
    const pic = im.closest("picture");
    if (pic && (!im.getAttribute("src") || /^data:image\/(gif|svg)/i.test(im.getAttribute("src")))) {
      const srcEl = pic.querySelector("source[srcset]");
      const best = srcEl && bestSrcset(srcEl.getAttribute("srcset"), abs);
      if (best) { im.setAttribute("src", best); report.media++; report.fixes++; }
    }
    if (im.getAttribute("src")?.startsWith("//")) {
      im.setAttribute("src", "https:" + im.getAttribute("src"));
      report.media++;
      report.fixes++;
    }
    // Promote decoding for smoother rendering
    if (!im.getAttribute("decoding")) im.setAttribute("decoding", "async");
  });

  // 2b. Rescue lazy background images (data-bg, data-background-image)
  doc.querySelectorAll("[data-bg], [data-background-image]").forEach((el) => {
    const raw = (el.getAttribute("data-bg") || el.getAttribute("data-background-image") || "").trim();
    if (!raw || /^(none|url\(\s*\))$/i.test(raw)) return;
    const url = raw.replace(/^url\(["']?|["']?\)$/gi, "");
    const resolved = abs(url);
    if (resolved && /^https?:/i.test(resolved)) {
      const prev = el.getAttribute("style") || "";
      if (!/background-image/i.test(prev)) {
        el.setAttribute("style", `${prev}${prev && !prev.endsWith(";") ? ";" : ""}background-image:url("${resolved}")`);
        report.media++; report.fixes++;
      }
    }
  });

  // 2c. Ensure <video>/<audio> show native controls when scripts are stripped
  doc.querySelectorAll("video, audio").forEach((m) => {
    if (!m.hasAttribute("controls")) { m.setAttribute("controls", ""); report.media++; report.fixes++; }
    if (m.tagName === "VIDEO") {
      const p = m.getAttribute("poster");
      if (p && p.startsWith("//")) m.setAttribute("poster", "https:" + p);
    }
  });

  // 2d. Reveal hidden ARIA tabpanels so JS-only tabs stay readable
  doc.querySelectorAll('[role="tabpanel"][hidden]').forEach((tp) => {
    tp.removeAttribute("hidden");
    const labelledBy = tp.getAttribute("aria-labelledby");
    const tabEl = labelledBy && doc.getElementById(labelledBy);
    const label = (tabEl?.textContent || tp.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim();
    if (label && label.length < 80) {
      const h = doc.createElement("div");
      h.className = "kb-tabpanel-hdr";
      h.textContent = label;
      tp.prepend(h);
    }
    report.accordions++; report.fixes++;
  });

  // 2e. Neutralize dead javascript: pseudo-links & remove inert attributes
  doc.querySelectorAll('a[href^="javascript:" i]').forEach((a) => {
    a.removeAttribute("href");
    a.setAttribute("role", "button");
    report.fixes++;
  });
  doc.querySelectorAll("[inert]").forEach((el) => { el.removeAttribute("inert"); report.fixes++; });

  // 3. Rescue lite-youtube & data-youtube-id / data-vimeo-id video facades
  doc.querySelectorAll("lite-youtube, [data-youtube-id], [data-vimeo-id]").forEach((el) => {
    const yt = el.getAttribute("videoid") || el.getAttribute("data-youtube-id");
    const vm = el.getAttribute("data-vimeo-id");
    if (yt && /^[\w-]{6,20}$/.test(yt)) {
      const a = doc.createElement("a");
      a.className = "kb-yt-facade";
      a.href = `https://www.youtube.com/watch?v=${yt}`;
      a.innerHTML = `<img src="https://i.ytimg.com/vi/${esc(yt)}/hqdefault.jpg" alt="" loading="lazy"><span><strong>Watch on YouTube</strong><br><small style="opacity:.7">${esc(el.getAttribute("title") || el.getAttribute("playlabel") || a.href)}</small></span>`;
      el.replaceWith(a);
      report.media++; report.fixes++;
    } else if (vm && /^\d{4,15}$/.test(vm)) {
      const a = doc.createElement("a");
      a.className = "kb-yt-facade";
      a.href = `https://vimeo.com/${vm}`;
      a.innerHTML = `<span><strong>Watch on Vimeo</strong><br><small style="opacity:.7">${esc(a.href)}</small></span>`;
      el.replaceWith(a);
      report.media++; report.fixes++;
    }
  });

  // 4. Convert dead JS-only accordions & collapse panels into native <details>/<summary>
  doc.querySelectorAll('[aria-expanded="false"][aria-controls]').forEach((btn) => {
    if (btn.closest("nav, header, [role='menu'], [role='menubar']")) return;
    const targetId = btn.getAttribute("aria-controls");
    if (!targetId) return;
    const panel = doc.getElementById(targetId);
    if (!panel || panel.contains(btn) || panel.closest("nav")) return;
    const label = (btn.textContent || "").replace(/\s+/g, " ").trim();
    if (!label || label.length > 180) return;
    const det = doc.createElement("details");
    det.className = "kb-auto-det";
    const sum = doc.createElement("summary");
    sum.textContent = label;
    det.append(sum);
    panel.removeAttribute("hidden");
    if (panel.style) { panel.style.display = "block"; panel.style.height = "auto"; panel.style.visibility = "visible"; }
    det.append(panel.cloneNode(true));
    btn.replaceWith(det);
    panel.remove();
    report.accordions++;
    report.fixes++;
  });

  // 5. Wrap wide data tables so they scroll horizontally instead of breaking layout
  doc.querySelectorAll("table").forEach((tb) => {
    if (tb.closest(".kb-tbl-wrap")) return;
    const rows = tb.querySelectorAll("tr").length;
    const cols = tb.querySelector("tr")?.children?.length || 0;
    if (rows >= 2 && cols >= 4) {
      const wrap = doc.createElement("div");
      wrap.className = "kb-tbl-wrap";
      tb.parentNode?.insertBefore(wrap, tb);
      wrap.append(tb);
      report.tables++;
      report.fixes++;
    }
  });

  // 5b. Rescue lazy iframes (data-src) & wrap responsive video embeds (YouTube, Vimeo, CodePen, etc.)
  doc.querySelectorAll("iframe").forEach((fr) => {
    if (!fr.getAttribute("src")) {
      const ds = fr.getAttribute("data-src") || fr.getAttribute("data-lazy-src");
      if (ds && /^https?:|^\/\//i.test(ds.trim())) {
        fr.setAttribute("src", ds.trim().startsWith("//") ? "https:" + ds.trim() : ds.trim());
        report.media++; report.fixes++;
      }
    }
    if (fr.closest(".kb-embed-wrap")) return;
    const src = fr.getAttribute("src") || "";
    if (!/(youtube\.com|youtube-nocookie\.com|player\.vimeo\.com|codepen\.io|codesandbox\.io|loom\.com)/i.test(src)) return;
    const wrap = doc.createElement("div");
    wrap.className = "kb-embed-wrap";
    fr.parentNode?.insertBefore(wrap, fr);
    wrap.append(fr);
    report.media++;
    report.fixes++;
  });

  // 5c. Clamp giant unstyled inline UI SVGs (missing external CSS often turns icons into 100vw monsters)
  doc.querySelectorAll("svg").forEach((svg) => {
    if (svg.hasAttribute("width") || svg.hasAttribute("height")) return;
    if (svg.closest("figure, .chart, [data-chart], .recharts-wrapper, .mermaid")) return;
    const vb = (svg.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number);
    if (vb.length === 4 && vb[2] > 0 && vb[2] <= 48 && vb[3] > 0 && vb[3] <= 48) {
      svg.classList.add("kb-svg-clamped");
      report.fixes++;
    }
  });

  // 6. Unlock scroll-traps & hidden primary containers
  ["#__next", "#root", "#app", "main", "article"].forEach((sel) => {
    const el = doc.querySelector(sel);
    if (!el) return;
    const st = el.getAttribute("style") || "";
    if (/opacity\s*:\s*0|visibility\s*:\s*hidden|overflow\s*:\s*hidden/i.test(st)) {
      el.setAttribute("style", st.replace(/opacity\s*:\s*0[^;]*;?/gi, "opacity:1;").replace(/visibility\s*:\s*hidden[^;]*;?/gi, "visibility:visible;").replace(/overflow\s*:\s*hidden[^;]*;?/gi, "overflow:visible;"));
      report.fixes++;
    }
  });

  // 7. JSON-LD & Next.js hydration rescue cards (Recipe/FAQ always helpful; Article/Next.js when body is sparse)
  const ld = buildLdCard(doc);
  if (ld) {
    const holder = doc.createElement("div");
    holder.innerHTML = ld.html;
    if (ld.kind === "Recipe" || ld.kind === "FAQ") doc.body.prepend(holder.firstElementChild);
    else doc.body.append(holder.firstElementChild);
    report.hydration = ld.kind;
    report.fixes++;
  } else {
    const nx = rescueNextData(doc);
    if (nx) {
      const holder = doc.createElement("div");
      holder.innerHTML = nx.html;
      doc.body.append(holder.firstElementChild);
      report.hydration = nx.kind;
      report.fixes++;
    }
  }

  return report;
}
