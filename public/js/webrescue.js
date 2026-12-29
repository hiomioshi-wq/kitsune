// Kitsune Browser, v111: rescue. When a page comes back blocked, empty or made only of scripts, Kitsune asks the site
// another way, using public interfaces the site itself publishes:
//   - the oEmbed link a page advertises in its head
//   - the platform underneath: MediaWiki (thousands of wikis), WordPress (about four in ten websites), PeerTube,
//     Lemmy, Gitea / Forgejo, GitLab, Shopify shops, Blogger, Ghost and Substack pages via their feeds
//   - the site's own RSS / Atom feed, when the article you asked for is in it
// And Medium articles, which Medium only serves to apps through its official RSS feeds.
import { esc } from "./util.js";

const get = async (url) => { const r = await fetch("/api/browse?url=" + encodeURIComponent(url)); if (!r.ok) throw new Error(r.status); return r.json(); };
const json = async (url) => { const j = await get(url); if (!j.text || (j.status && j.status >= 400)) throw new Error("bad"); return JSON.parse(j.text); };
const when = (s) => { const d = new Date(s); return isNaN(d) ? "" : d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }); };
const CSS = `<style>body{font:17px/1.7 Georgia,serif;max-width:46rem;margin:0 auto;padding:20px 18px 60px}h1{font-size:1.6em;line-height:1.2}.meta{font:14px system-ui,sans-serif;opacity:.7;margin:.3em 0 1.2em}img,video{max-width:100%;height:auto}pre{overflow:auto;padding:12px;background:#8881;border-radius:6px}.note{font:13px system-ui,sans-serif;opacity:.6;margin-top:36px;border-top:1px solid #8884;padding-top:10px}table{border-collapse:collapse;display:block;overflow:auto}td,th{padding:4px 10px;border:1px solid #8884}.tag{display:inline-block;font:12px system-ui,sans-serif;padding:2px 8px;margin:0 4px 4px 0;border:1px solid #8886;border-radius:99px}</style>`;
const page = (title, body, note, base) => `<!doctype html><html lang="en"><head><meta charset="utf-8">${base ? `<base href="${esc(base)}">` : ""}<title>${esc(title)}</title>${CSS}</head><body>${body}<p class="note">${esc(note)}</p></body></html>`;
const textLen = (html) => { const d = new DOMParser().parseFromString(html, "text/html"); d.querySelectorAll("script,style,noscript,template,svg").forEach((n) => n.remove()); return (d.body?.textContent || "").replace(/\s+/g, " ").trim().length; };
const norm = (u) => { try { const x = new URL(u); return (x.hostname.replace(/^www\./, "") + x.pathname.replace(/\/+$/, "")).toLowerCase(); } catch { return u; } };

// ---------- is this page worth rescuing? ----------
export function needsRescue(r) {
  if (!r || r.adapted || r.file) return false;
  if (r.status && [401, 403, 404, 406, 410, 429, 451, 500, 502, 503].includes(r.status)) return true;
  if (r.kind !== "html" || !r.html) return false;
  const html = r.html;
  if (/cf-browser-verification|challenge-platform|__cf_chl|captcha|access denied|are you a robot|enable javascript and cookies|request blocked|attention required|just a moment\.\.\./i.test(html.slice(0, 60000)) && textLen(html) < 3500) return true;
  const scripts = (html.match(/<script\b/gi) || []).length;
  return scripts >= 3 && textLen(html) < 500;
}

// ---------- strategies ----------
async function viaOembed(u, r) {
  const m = r?.html?.match(/<link[^>]+type=["']application\/json\+oembed["'][^>]*>/i); if (!m) return null;
  const href = m[0].match(/href=["']([^"']+)/i)?.[1]; if (!href) return null;
  const o = await json(new URL(href.replace(/&amp;/g, "&"), u).href);
  const frame = o.html && /<iframe/i.test(o.html) ? o.html.replace(/<script[\s\S]*?<\/script>/gi, "") : "";
  return page(o.title || u.hostname, `<h1>${esc(o.title || "")}</h1><div class="meta">${esc(o.author_name || "")}${o.provider_name ? " · " + esc(o.provider_name) : ""}</div>${o.thumbnail_url ? `<p><img src="${esc(o.thumbnail_url)}" alt=""></p>` : ""}${frame}`, "Shown from the oEmbed details the page publishes.");
}

async function viaMediaWiki(u) {
  let title = u.searchParams.get("title") || (u.pathname.match(/^\/(?:[a-z-]{2,5}\/)?(?:wiki|w|title|index\.php)\/(.+)$/) || [])[1]; if (!title) return null; try { title = decodeURIComponent(title); } catch {} title = title.replace(/_/g, " ");
  for (const path of ["/api.php", "/w/api.php", "/wiki/api.php", "/mediawiki/api.php"]) {
    const base = `${u.origin}${path}?action=parse&format=json&redirects=1&disableeditsection=1&page=${encodeURIComponent(title)}`;
    let meta; try { meta = await json(base + "&prop=sections|displaytitle"); } catch { continue; } if (!meta.parse) continue;
    const secs = ["0", ...(meta.parse.sections || []).filter((x) => x.level === "2" && /^\d+$/.test(x.index)).map((x) => x.index)].slice(0, 40), parts = [];
    for (let i = 0; i < secs.length; i += 6) parts.push(...(await Promise.all(secs.slice(i, i + 6).map((n) => json(base + "&prop=text&section=" + n).then((x) => x.parse?.text?.["*"] || "").catch(() => "")))));
    const html = parts.join("").replace(/<script[\s\S]*?<\/script>/gi, "").replace(/data-src="/g, 'src="'); if (!html) return null;
    const t = (meta.parse.displaytitle || title).replace(/<[^>]+>/g, "");
    return page(t, `<h1>${esc(t)}</h1>${html}`, `Shown from ${u.hostname}'s own MediaWiki API.`, u.origin + "/");
  }
  return null;
}

async function viaWordPress(u) {
  const slug = u.pathname.replace(/\/+$/, "").split("/").pop(); if (!slug || /\./.test(slug)) return null;
  for (const type of ["posts", "pages"]) {
    let list; try { list = await json(`${u.origin}/wp-json/wp/v2/${type}?slug=${encodeURIComponent(slug)}&_embed=author`); } catch { return null; }
    const p = Array.isArray(list) && list[0]; if (!p?.content?.rendered) continue;
    const t = p.title.rendered.replace(/<[^>]+>/g, "");
    const clean = new DOMParser().parseFromString(p.content.rendered, "text/html");
    clean.querySelectorAll("script,iframe,object,embed").forEach((n) => n.remove());
    clean.querySelectorAll("*").forEach((el) => { for (const a of [...el.attributes]) if (/^on/i.test(a.name)) el.removeAttribute(a.name); });
    return page(t, `<h1>${esc(t)}</h1><div class="meta">${esc(p._embedded?.author?.[0]?.name || "")} · ${esc(when(p.date))}</div>${clean.body.innerHTML}`, `Shown from the site's WordPress REST API.`, u.origin + "/");
  }
  return null;
}

async function viaPeerTube(u) {
  const id = u.pathname.match(/^\/(?:w|videos\/watch)\/([\w-]{6,})/)?.[1]; if (!id) return null;
  const v = await json(`${u.origin}/api/v1/videos/${id}`); if (!v.name) return null;
  const embed = `${u.origin}${v.embedPath || "/videos/embed/" + v.uuid}`;
  return page(v.name, `<h1>${esc(v.name)}</h1><div class="meta">${esc(v.channel?.displayName || v.account?.displayName || "")} · ${esc(when(v.publishedAt))} · ${(v.views || 0).toLocaleString()} views</div><iframe src="${esc(embed)}" width="640" height="360" title="${esc(v.name)}" allowfullscreen></iframe><div style="white-space:pre-wrap">${esc(v.description || v.truncatedDescription || "")}</div>`, "Shown from the PeerTube server's API.");
}

async function viaLemmy(u) {
  const id = u.pathname.match(/^\/post\/(\d+)/)?.[1]; if (!id) return null;
  const [p, c] = await Promise.all([json(`${u.origin}/api/v3/post?id=${id}`), json(`${u.origin}/api/v3/comment/list?post_id=${id}&sort=Top&limit=60&max_depth=6`).catch(() => ({ comments: [] }))]);
  const v = p.post_view; if (!v) return null; const md = (s) => esc(s || "").replace(/\n/g, "<br>");
  return page(v.post.name, `<h1>${esc(v.post.name)}</h1><div class="meta">${esc(v.creator.name)} in ${esc(v.community.name)} · ${v.counts.score} points</div>${v.post.url ? `<p><a href="${esc(v.post.url)}">${esc(v.post.url)}</a></p>` : ""}<p>${md(v.post.body)}</p>${(c.comments || []).map((x) => `<div style="margin-left:${Math.min(6, x.comment.path.split(".").length - 2) * 14}px;border-left:2px solid #8884;padding-left:10px;margin-top:10px"><div class="meta">${esc(x.creator.name)} · ${x.counts.score}</div><p>${md(x.comment.content)}</p></div>`).join("")}`, "Shown from the Lemmy server's API.");
}

async function viaForge(u, o) {
  const p = u.pathname.split("/").filter(Boolean); if (p.length !== 2) return null;
  try { // Gitea / Forgejo
    const r = await json(`${u.origin}/api/v1/repos/${p[0]}/${p[1]}`); if (r.full_name) {
      let rd = ""; try { rd = (await get(`${u.origin}/${p[0]}/${p[1]}/raw/branch/${r.default_branch || "main"}/README.md`)).text || ""; } catch {}
      return page(r.full_name, `<h1>${esc(r.full_name)}</h1><div class="meta">${esc(r.description || "")} · ★ ${r.stars_count}</div><hr>${rd && o.markdown ? o.markdown(rd.slice(0, 120000)) : ""}`, `Shown from ${u.hostname}'s Gitea/Forgejo API.`, u.href + "/");
    }
  } catch {}
  try { // GitLab
    const r = await json(`${u.origin}/api/v4/projects/${encodeURIComponent(p.join("/"))}`); if (r.path_with_namespace) {
      let rd = ""; try { rd = (await get(`${u.origin}/${p[0]}/${p[1]}/-/raw/${r.default_branch || "main"}/README.md`)).text || ""; } catch {}
      return page(r.path_with_namespace, `<h1>${esc(r.path_with_namespace)}</h1><div class="meta">${esc(r.description || "")} · ★ ${r.star_count}</div><hr>${rd && o.markdown ? o.markdown(rd.slice(0, 120000)) : ""}`, `Shown from ${u.hostname}'s GitLab API.`, u.href + "/");
    }
  } catch {}
  return null;
}

async function viaShopify(u) {
  const h = u.pathname.match(/\/products\/([^/?#]+)/)?.[1]; if (!h) return null;
  const j = await json(`${u.origin}/products/${h}.json`); const p = j.product; if (!p) return null;
  const price = p.variants?.[0]?.price, cur = "";
  return page(p.title, `<h1>${esc(p.title)}</h1><div class="meta">${esc(p.vendor || "")}${price ? ` · ${esc(price)}${cur}` : ""}${p.product_type ? " · " + esc(p.product_type) : ""}</div>${(p.images || []).slice(0, 6).map((i) => `<p><img src="${esc(i.src)}" alt="${esc(i.alt || "")}" loading="lazy"></p>`).join("")}${p.body_html || ""}${p.variants?.length > 1 ? `<h2>Options</h2><table>${p.variants.slice(0, 50).map((v) => `<tr><td>${esc(v.title)}</td><td>${esc(v.price)}</td><td>${v.available === false ? "sold out" : ""}</td></tr>`).join("")}</table>` : ""}`, "Shown from the shop's public product data (Shopify).");
}

// The article from the site's own feed, if it is in there.
async function viaFeed(u, r) {
  const F = await import("./feedlib.js"), cands = [];
  if (r?.html) { const d = new DOMParser().parseFromString(r.html, "text/html"); d.querySelectorAll('link[rel~="alternate"]').forEach((l) => { if (/rss|atom|json/i.test(l.getAttribute("type") || "") && l.getAttribute("href")) cands.push(new URL(l.getAttribute("href"), u).href); }); }
  for (const p of ["/feed", "/rss", "/feed.xml", "/atom.xml", "/index.xml", "/rss.xml", "/feeds/posts/default"]) cands.push(u.origin + p);
  const want = norm(u.href);
  for (const f of [...new Set(cands)].slice(0, 8)) {
    let feed; try { feed = await F.loadFeed(f); } catch { continue; }
    const it = feed.items.find((i) => norm(i.link) === want); if (!it) continue;
    return page(it.title, `<h1>${esc(it.title)}</h1><div class="meta">${esc([it.author, feed.title, it.date ? new Date(it.date).toLocaleDateString() : ""].filter(Boolean).join(" · "))}</div>${F.clean(it.html || "", u.href)}`, "Shown from the site's own feed, because the page itself couldn't be read.");
  }
  return null;
}

// ---------- Medium, through its official RSS ----------
export async function medium(u) {
  const host = u.hostname.replace(/^www\./, ""); if (host !== "medium.com" && !host.endsWith(".medium.com")) return null;
  const id = u.pathname.match(/-([0-9a-f]{10,12})\/?$/)?.[1] || u.pathname.match(/^\/p\/([0-9a-f]{10,12})/)?.[1];
  const seg = u.pathname.split("/").filter(Boolean);
  const feedUrl = host.endsWith(".medium.com") && host !== "medium.com" ? `https://${host}/feed` : seg[0]?.startsWith("@") ? `https://medium.com/feed/${seg[0]}` : seg[0] && seg[0] !== "p" ? `https://medium.com/feed/${seg[0]}` : null;
  if (!feedUrl) return null;
  const F = await import("./feedlib.js"); let feed; try { feed = await F.loadFeed(feedUrl); } catch { return null; }
  if (!id) return { html: page(feed.title || "Medium", `<h1>${esc(feed.title || "")}</h1>${feed.items.map((i) => `<p><a href="${esc(i.link)}"><b>${esc(i.title)}</b></a><br><span class="meta">${esc(when(i.date))}</span></p>`).join("")}`, "Medium's latest stories from its official RSS feed."), url: u.href };
  const it = feed.items.find((i) => i.link.includes(id) || i.id.includes(id));
  if (!it) return { html: page("Medium", `<h1>This story isn't in the feed</h1><p>Medium doesn't let apps read its pages, and its feed only carries the ten newest stories from <a href="${esc(feedUrl.replace("/feed", ""))}">${esc(feed.title || "this writer")}</a>. Open the story in your own browser to read it.</p>`, "Medium's official RSS feed."), url: u.href };
  return { html: page(it.title, `<h1>${esc(it.title)}</h1><div class="meta">${esc([it.author, feed.title, when(it.date)].filter(Boolean).join(" · "))}</div>${F.clean(it.html || "", u.href)}`, "Shown from Medium's official RSS feed, which carries the full story."), url: u.href };
}

// ---------- Reddit via public .json ----------
async function viaReddit(u) {
  const h = u.hostname.replace(/^(www|old|new|np|m)\./i, "");
  if (h !== "reddit.com") return null;
  const path = u.pathname.replace(/\/+$/, "");
  if (!/\/comments\//.test(path)) return null;
  const data = await json(`https://www.reddit.com${path}.json?raw_json=1&limit=40`);
  const post = data?.[0]?.data?.children?.[0]?.data;
  if (!post?.title) return null;
  const comments = (data?.[1]?.data?.children || []).filter((c) => c.kind === "t1" && c.data?.body).slice(0, 30);
  const renderComment = (c, depth = 0) => {
    const d = c.data;
    if (!d?.body) return "";
    const kids = depth < 2 && d.replies?.data?.children ? d.replies.data.children.filter((x) => x.kind === "t1").slice(0, 4).map((x) => renderComment(x, depth + 1)).join("") : "";
    return `<div style="margin-left:${depth * 16}px;border-left:2px solid #8884;padding-left:12px;margin-top:12px"><div class="meta"><b>${esc(d.author || "[deleted]")}</b> · ▲ ${d.score || 0}</div><p style="white-space:pre-wrap;margin:.3em 0">${esc(d.body)}</p>${kids}</div>`;
  };
  const bodyHtml = post.selftext ? `<p style="white-space:pre-wrap">${esc(post.selftext)}</p>` : "";
  const imgHtml = /\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(post.url || "") ? `<p><img src="${esc(post.url)}" alt="${esc(post.title)}"></p>` : (post.url && !post.is_self ? `<p><a href="${esc(post.url)}">${esc(post.url)}</a></p>` : "");
  return page(post.title, `<h1>${esc(post.title)}</h1><div class="meta">r/${esc(post.subreddit)} · by ${esc(post.author)} · ▲ ${post.score || 0} · ${post.num_comments || 0} comments</div>${imgHtml}${bodyHtml}<hr>${comments.map((c) => renderComment(c, 0)).join("")}`, "Shown from Reddit's public JSON feed.");
}

// ---------- Hacker News via Algolia API ----------
async function viaHackerNews(u) {
  if (!/(^|\.)news\.ycombinator\.com$/i.test(u.hostname)) return null;
  const id = u.searchParams.get("id");
  if (!id || !/^\d+$/.test(id)) return null;
  const d = await json(`https://hn.algolia.com/api/v1/items/${id}`);
  if (!d?.title && !d?.text) return null;
  const renderKids = (kids = [], depth = 0) => kids.slice(0, depth === 0 ? 25 : 5).map((k) => {
    if (!k?.text) return "";
    return `<div style="margin-left:${depth * 16}px;border-left:2px solid #8884;padding-left:12px;margin-top:12px"><div class="meta"><b>${esc(k.author || "anon")}</b></div><div>${k.text.replace(/<script[\s\S]*?<\/script>/gi, "")}</div>${depth < 2 ? renderKids(k.children, depth + 1) : ""}</div>`;
  }).join("");
  return page(d.title || `HN #${id}`, `<h1>${esc(d.title || `Item ${id}`)}</h1><div class="meta">by ${esc(d.author || "")} · ${d.points || 0} points</div>${d.url ? `<p><a href="${esc(d.url)}">${esc(d.url)}</a></p>` : ""}${d.text ? `<div>${d.text.replace(/<script[\s\S]*?<\/script>/gi, "")}</div>` : ""}<hr>${renderKids(d.children, 0)}`, "Shown from Hacker News Algolia API.");
}

// ---------- GitHub Repo + README / Issue / PR ----------
async function viaGitHub(u, o) {
  if (!/(^|\.)github\.com$/i.test(u.hostname)) return null;
  const p = u.pathname.split("/").filter(Boolean);
  if (p.length < 2) return null;
  const [owner, repo, kind, num] = p;
  if ((kind === "issues" || kind === "pull") && /^\d+$/.test(num || "")) {
    const it = await json(`https://api.github.com/repos/${owner}/${repo}/issues/${num}`);
    if (!it?.title) return null;
    const comments = await json(`https://api.github.com/repos/${owner}/${repo}/issues/${num}/comments?per_page=20`).catch(() => []);
    const body = o.markdown ? o.markdown(String(it.body || "").slice(0, 60000)) : `<pre>${esc(it.body || "")}</pre>`;
    const cHtml = (Array.isArray(comments) ? comments : []).map((c) => `<div style="border-left:2px solid #8884;padding-left:12px;margin-top:14px"><div class="meta"><b>${esc(c.user?.login || "")}</b> · ${esc(when(c.created_at))}</div>${o.markdown ? o.markdown(String(c.body || "").slice(0, 20000)) : `<pre>${esc(c.body || "")}</pre>`}</div>`).join("");
    return page(`${it.title} · ${owner}/${repo}`, `<h1>${esc(it.title)}</h1><div class="meta">${esc(owner)}/${esc(repo)} #${num} · ${esc(it.state)} · by ${esc(it.user?.login || "")}</div>${body}<hr>${cHtml}`, "Shown from GitHub's public REST API.");
  }
  if (p.length === 2) {
    const r = await json(`https://api.github.com/repos/${owner}/${repo}`);
    if (!r?.full_name) return null;
    let rd = "";
    try {
      const rm = await json(`https://api.github.com/repos/${owner}/${repo}/readme`);
      if (rm?.content) rd = atob(rm.content.replace(/\s+/g, ""));
    } catch {}
    return page(r.full_name, `<h1>${esc(r.full_name)}</h1><div class="meta">${esc(r.description || "")} · ★ ${(r.stargazers_count || 0).toLocaleString()} · ${esc(r.language || "")}</div><hr>${rd && o.markdown ? o.markdown(rd.slice(0, 120000)) : `<pre>${esc(rd.slice(0, 40000))}</pre>`}`, "Shown from GitHub's public REST API.", u.href + "/");
  }
  return null;
}

// ---------- Stack Overflow / Stack Exchange ----------
async function viaStackExchange(u) {
  const siteMap = { "stackoverflow.com": "stackoverflow", "superuser.com": "superuser", "serverfault.com": "serverfault", "askubuntu.com": "askubuntu" };
  const h = u.hostname.replace(/^www\./i, "");
  const site = siteMap[h];
  if (!site) return null;
  const qid = u.pathname.match(/^\/questions\/(\d+)/)?.[1];
  if (!qid) return null;
  const qd = await json(`https://api.stackexchange.com/2.3/questions/${qid}?site=${site}&filter=withbody`);
  const q = qd?.items?.[0];
  if (!q?.title) return null;
  const ad = await json(`https://api.stackexchange.com/2.3/questions/${qid}/answers?order=desc&sort=votes&site=${site}&filter=withbody&pagesize=10`).catch(() => ({ items: [] }));
  const ansHtml = (ad?.items || []).map((a) => `<div style="margin-top:18px;padding-top:14px;border-top:1px solid #8884"><div class="meta">${a.is_accepted ? "✓ Accepted · " : ""}Score ${a.score || 0} · by ${esc(a.owner?.display_name || "")}</div>${(a.body || "").replace(/<script[\s\S]*?<\/script>/gi, "")}</div>`).join("");
  return page(q.title, `<h1>${q.title}</h1><div class="meta">Score ${q.score || 0} · Tags: ${(q.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>${(q.body || "").replace(/<script[\s\S]*?<\/script>/gi, "")}${ansHtml}`, `Shown from Stack Exchange API (${site}).`);
}

// ---------- arXiv paper rescue ----------
async function viaArxiv(u) {
  if (!/(^|\.)arxiv\.org$/i.test(u.hostname)) return null;
  const id = u.pathname.match(/^\/(?:abs|pdf|html)\/([\w.\-\/]+?)(?:\.pdf)?$/i)?.[1];
  if (!id) return null;
  const r = await get(`https://export.arxiv.org/api/query?id_list=${encodeURIComponent(id)}`);
  const xml = r?.text || r?.html || "";
  const entry = xml.split("<entry>")[1];
  if (!entry) return null;
  const title = (entry.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || id).replace(/\s+/g, " ").trim();
  const summary = (entry.match(/<summary>([\s\S]*?)<\/summary>/i)?.[1] || "").replace(/\s+/g, " ").trim();
  const published = (entry.match(/<published>([\s\S]*?)<\/published>/i)?.[1] || "").slice(0, 10);
  const authors = [...entry.matchAll(/<name>([\s\S]*?)<\/name>/gi)].map((m) => m[1].trim()).join(", ");
  return page(title, `<h1>${esc(title)}</h1><div class="meta">${esc(authors)}${published ? ` · ${esc(published)}` : ""} · arXiv:${esc(id)}</div><p>${esc(summary)}</p><p><a href="https://arxiv.org/pdf/${esc(id)}.pdf"><b>Open PDF →</b></a> · <a href="https://arxiv.org/html/${esc(id)}">HTML version →</a></p>`, "Shown from the arXiv API.");
}

// ---------- Bluesky public ATProto post rescue ----------
async function viaBluesky(u) {
  if (!/(^|\.)bsky\.app$/i.test(u.hostname)) return null;
  const m = u.pathname.match(/^\/profile\/([^/]+)\/post\/([^/?#]+)/);
  if (!m) return null;
  const [, handle, rkey] = m;
  const res = await json(`https://public.api.bsky.app/xrpc/app.bsky.feed.getPostThread?uri=${encodeURIComponent(`at://${handle}/app.bsky.feed.post/${rkey}`)}&depth=6`);
  const post = res?.thread?.post;
  if (!post?.record?.text) return null;
  const imgs = (post.embed?.images || []).map((im) => `<p><img src="${esc(im.fullsize || im.thumb)}" alt="${esc(im.alt || "")}"></p>`).join("");
  const replies = (res.thread?.replies || []).slice(0, 20).map((rp) => rp?.post?.record?.text ? `<div style="border-left:2px solid #8884;padding-left:12px;margin-top:12px"><div class="meta"><b>@${esc(rp.post.author?.handle || "")}</b></div><p style="white-space:pre-wrap;margin:.3em 0">${esc(rp.post.record.text)}</p></div>` : "").join("");
  return page(`@${post.author?.handle || handle} on Bluesky`, `<h1>${esc(post.author?.displayName || handle)}</h1><div class="meta">@${esc(post.author?.handle || handle)} · ${esc(when(post.record.createdAt))} · ${post.likeCount || 0} likes · ${post.repostCount || 0} reposts</div><p style="white-space:pre-wrap;font-size:1.15em">${esc(post.record.text)}</p>${imgs}<hr>${replies}`, "Shown from Bluesky's public ATProto API.");
}

// ---------- Wikipedia REST summary rescue ----------
async function viaWikipediaRest(u) {
  const m = u.hostname.match(/^([a-z-]{2,6})\.wikipedia\.org$/i);
  if (!m) return null;
  const title = u.pathname.match(/^\/wiki\/(.+)$/)?.[1];
  if (!title) return null;
  let decTitle = title; try { decTitle = decodeURIComponent(title); } catch {}
  const sum = await json(`https://${m[1]}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(decTitle)}`);
  if (!sum?.extract) return null;
  return page(sum.title || title, `<h1>${esc(sum.title || title)}</h1>${sum.description ? `<div class="meta">${esc(sum.description)}</div>` : ""}${sum.thumbnail?.source ? `<p><img src="${esc(sum.thumbnail.source)}" alt="${esc(sum.title || "")}"></p>` : ""}<p>${esc(sum.extract)}</p>`, "Shown from Wikipedia's REST API.");
}

// ---------- npm package page rescue ----------
async function viaNpm(u) {
  if (!/(^|\.)npmjs\.com$/i.test(u.hostname)) return null;
  const name = u.pathname.match(/^\/package\/((?:@[^/]+\/)?[^/?#]+)/i)?.[1];
  if (!name) return null;
  let decName = name; try { decName = decodeURIComponent(name); } catch {}
  const d = await json(`https://registry.npmjs.org/${encodeURIComponent(decName).replace("%40", "@")}`);
  if (!d?.name) return null;
  const latest = d["dist-tags"]?.latest || "";
  const v = d.versions?.[latest] || {};
  const repo = typeof d.repository?.url === "string" ? d.repository.url.replace(/^git\+|\.git$/g, "") : "";
  return page(d.name, `<h1>${esc(d.name)} <span class="tag">v${esc(latest)}</span></h1><div class="meta">${esc(d.license || "")}${d.homepage ? ` · <a href="${esc(d.homepage)}">Homepage</a>` : ""}${repo && /^https?:/i.test(repo) ? ` · <a href="${esc(repo)}">Repository</a>` : ""}</div><p>${esc(d.description || "")}</p><pre>npm install ${esc(d.name)}</pre>${v.dependencies ? `<h3>Dependencies (${Object.keys(v.dependencies).length})</h3><p>${Object.keys(v.dependencies).slice(0, 20).map((k) => `<span class="tag">${esc(k)}</span>`).join("")}</p>` : ""}`, "Shown from the npm registry API.");
}

// ---------- PyPI package page rescue ----------
async function viaPyPI(u) {
  if (!/(^|\.)pypi\.org$/i.test(u.hostname)) return null;
  const name = u.pathname.match(/^\/project\/([^/?#]+)/i)?.[1];
  if (!name) return null;
  const d = await json(`https://pypi.org/pypi/${encodeURIComponent(name)}/json`);
  const info = d?.info;
  if (!info?.name) return null;
  return page(info.name, `<h1>${esc(info.name)} <span class="tag">v${esc(info.version || "")}</span></h1><div class="meta">${esc(info.author || "")}${info.license ? ` · ${esc(info.license)}` : ""}${info.home_page ? ` · <a href="${esc(info.home_page)}">Homepage</a>` : ""}</div><p>${esc(info.summary || "")}</p><pre>pip install ${esc(info.name)}</pre>`, "Shown from the PyPI JSON API.");
}

// ---------- crates.io package page rescue ----------
async function viaCrates(u) {
  if (!/(^|\.)crates\.io$/i.test(u.hostname)) return null;
  const name = u.pathname.match(/^\/crates\/([^/?#]+)/i)?.[1];
  if (!name) return null;
  const d = await json(`https://crates.io/api/v1/crates/${encodeURIComponent(name)}`);
  const c = d?.crate;
  if (!c?.name) return null;
  return page(c.name, `<h1>${esc(c.name)} <span class="tag">v${esc(c.max_stable_version || c.max_version || "")}</span></h1><div class="meta">${(c.downloads || 0).toLocaleString()} downloads${c.homepage ? ` · <a href="${esc(c.homepage)}">Homepage</a>` : ""}${c.repository ? ` · <a href="${esc(c.repository)}">Repository</a>` : ""}</div><p>${esc(c.description || "")}</p><pre>cargo add ${esc(c.name)}</pre>`, "Shown from the crates.io API.");
}

// ---------- Mastodon public status rescue ----------
async function viaMastodon(u) {
  const m = u.pathname.match(/^\/@[^/]+\/(\d{6,25})\/?$/);
  if (!m) return null;
  const s = await json(`${u.origin}/api/v1/statuses/${m[1]}`);
  if (!s?.content && !s?.media_attachments?.length) return null;
  const body = String(s.content || "").replace(/<script[\s\S]*?<\/script>/gi, "");
  const media = (s.media_attachments || []).filter((x) => x.type === "image" && x.url).map((x) => `<p><img src="${esc(x.preview_url || x.url)}" alt="${esc(x.description || "")}"></p>`).join("");
  return page(`@${s.account?.acct || ""} on ${u.hostname}`, `<h1>${esc(s.account?.display_name || s.account?.username || "")}</h1><div class="meta">@${esc(s.account?.acct || "")} · ${esc(when(s.created_at))} · ${s.favourites_count || 0} favs · ${s.reblogs_count || 0} boosts</div><div>${body}</div>${media}`, `Shown from ${u.hostname}'s Mastodon API.`);
}

// ---------- Wayback Machine fallback ----------
async function viaWayback(u) {
  if (/web\.archive\.org/i.test(u.hostname)) return null;
  const j = await json(`https://archive.org/wayback/available?url=${encodeURIComponent(u.href)}`);
  const snap = j?.archived_snapshots?.closest;
  if (!snap?.available || !snap.url) return null;
  const snapUrl = snap.url.replace(/^http:/i, "https:");
  const date = snap.timestamp ? `${snap.timestamp.slice(0, 4)}-${snap.timestamp.slice(4, 6)}-${snap.timestamp.slice(6, 8)}` : "";
  return page(`Archived copy — ${u.hostname}`, `<h1>This page has an archived copy</h1><p>The live page couldn't be loaded, but the Internet Archive saved a snapshot${date ? ` on <b>${esc(date)}</b>` : ""}.</p><p><a href="${esc(snapUrl)}"><b>Open archived snapshot →</b></a></p><p class="meta">Original URL: ${esc(u.href)}</p>`, "Located via the Internet Archive Wayback Machine.");
}

export async function rescue(url, r, opts = {}) {
  let u; try { u = new URL(r?.url || url); } catch { return null; }
  const tries = [
    () => viaReddit(u),
    () => viaHackerNews(u),
    () => viaGitHub(u, opts),
    () => viaStackExchange(u),
    () => viaArxiv(u),
    () => viaBluesky(u),
    () => viaNpm(u),
    () => viaPyPI(u),
    () => viaCrates(u),
    () => viaMastodon(u),
    () => viaWikipediaRest(u),
    () => viaOembed(u, r),
    () => viaMediaWiki(u),
    () => viaPeerTube(u),
    () => viaLemmy(u),
    () => viaShopify(u),
    () => viaForge(u, opts),
    () => viaWordPress(u),
    () => viaFeed(u, r),
    () => viaWayback(u),
  ];
  for (const t of tries) { try { const html = await t(); if (html) return { html, url: u.href, status: 200, kind: "html", adapted: true, rescued: true }; } catch {} }
  return null;
}
