// Combined site adapters (webadapters + webadapters2..6)
import { esc } from "./util.js";

const __WA1 = (() => {
// Kitsune Browser, v107: site adapters. Some sites turn away every app (Stack Overflow, npm, the Internet Archive's
// item pages are scripts only). Where a site publishes an open API, Kitsune reads that instead and builds a clean page.

const api = async (url) => { const r = await fetch("/api/browse?url=" + encodeURIComponent(url)); if (!r.ok) throw new Error(r.status); const j = await r.json(); if (!j.text) throw new Error("empty"); return JSON.parse(j.text); };
const when = (s) => { const d = new Date(typeof s === "number" ? s * 1000 : s); return isNaN(d) ? "" : d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }); };
const CSS = `<style>body{font:17px/1.65 Georgia,serif;max-width:46rem;margin:0 auto;padding:20px 18px 60px}h1{font-size:1.5em;line-height:1.25}.meta{font:14px system-ui,sans-serif;opacity:.7;margin:.3em 0 1em}.tag{display:inline-block;font:12px system-ui,sans-serif;padding:2px 8px;margin:0 4px 4px 0;border:1px solid #8886;border-radius:99px}.card{padding:12px 0;border-bottom:1px solid #8884}.ans{margin-top:26px;padding-top:12px;border-top:2px solid #8886}.ok{color:#2e8b57;font:600 13px system-ui,sans-serif}pre{overflow:auto;padding:10px;background:#8881;border-radius:6px}code{font-size:.92em}img{max-width:100%}.note{font:13px system-ui,sans-serif;opacity:.6;margin-top:36px}table{border-collapse:collapse}td,th{padding:4px 10px;border-bottom:1px solid #8884;text-align:left}</style>`;
const doc = (title, body, note) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title>${CSS}</head><body>${body}<p class="note">${esc(note)}</p></body></html>`;
const SE_HOSTS = { "stackoverflow.com": "stackoverflow", "superuser.com": "superuser", "serverfault.com": "serverfault", "askubuntu.com": "askubuntu", "mathoverflow.net": "mathoverflow.net" };
const seSite = (h) => SE_HOSTS[h] || (/^([a-z0-9-]+)\.stackexchange\.com$/.exec(h) || [])[1] || null;
const NOTE_SE = "Shown from the Stack Exchange open API, because the site doesn’t allow apps to read its pages. Comments and votes beyond the score aren’t included.";

const adapters = [
  // ---- Stack Exchange network ----
  async (u) => {
    const site = seSite(u.hostname.replace(/^www\./, "")); if (!site) return null;
    const q = u.pathname.match(/^\/(?:questions|q)\/(\d+)/), a = u.pathname.match(/^\/a\/(\d+)/);
    if (q || a) {
      let id = q?.[1];
      if (!id && a) { const x = await api(`https://api.stackexchange.com/2.3/answers/${a[1]}?site=${site}`); id = x.items?.[0]?.question_id; }
      if (!id) return null;
      const [qq, aa] = await Promise.all([api(`https://api.stackexchange.com/2.3/questions/${id}?site=${site}&filter=withbody`), api(`https://api.stackexchange.com/2.3/questions/${id}/answers?site=${site}&order=desc&sort=votes&filter=withbody&pagesize=30`)]);
      const it = qq.items?.[0]; if (!it) return null;
      const ans = (aa.items || []).sort((x, y) => (y.is_accepted - x.is_accepted) || (y.score - x.score));
      const body = `<h1>${it.title}</h1><div class="meta">Asked ${esc(when(it.creation_date))} by ${it.owner?.display_name || "someone"} · score ${it.score} · ${it.view_count?.toLocaleString?.() || ""} views</div><div>${(it.tags || []).map((t) => `<a class="tag" href="https://${u.hostname}/questions/tagged/${encodeURIComponent(t)}">${esc(t)}</a>`).join("")}</div>${it.body}<h2>${ans.length} answer${ans.length === 1 ? "" : "s"}</h2>${ans.map((x) => `<div class="ans">${x.is_accepted ? '<div class="ok">✓ Accepted answer</div>' : ""}<div class="meta">Score ${x.score} · ${x.owner?.display_name || "someone"} · ${esc(when(x.creation_date))}</div>${x.body}</div>`).join("")}`;
      return { html: doc(it.title.replace(/<[^>]+>/g, ""), body, NOTE_SE), url: `https://${u.hostname}/questions/${id}` };
    }
    if (/^\/questions\/?$/.test(u.pathname) || /^\/questions\/tagged\//.test(u.pathname) || u.pathname === "/") {
      const tag = (u.pathname.match(/^\/questions\/tagged\/([^/]+)/) || [])[1];
      const decTag = (() => { try { return decodeURIComponent(tag || ""); } catch { return tag || ""; } })();
      const x = await api(`https://api.stackexchange.com/2.3/questions?order=desc&sort=${tag ? "activity" : "hot"}&site=${site}&pagesize=30${tag ? `&tagged=${encodeURIComponent(decTag)}` : ""}`);
      const body = `<h1>${tag ? `Questions tagged ${esc(decTag)}` : "Hot questions"} on ${esc(u.hostname)}</h1>${(x.items || []).map((i) => `<div class="card"><a href="https://${u.hostname}/questions/${i.question_id}"><b>${i.title}</b></a><div class="meta">${i.score} votes · ${i.answer_count} answers · ${(i.tags || []).map(esc).join(", ")}</div></div>`).join("")}`;
      return { html: doc("Questions on " + u.hostname, body, NOTE_SE), url: u.href };
    }
    return null;
  },
  // ---- YouTube: a card with the open oEmbed details ----
  async (u) => {
    const h = u.hostname.replace(/^(www|m)\./, ""); let id = null;
    if (h === "youtu.be") id = u.pathname.slice(1); else if (h === "youtube.com") id = u.pathname === "/watch" ? u.searchParams.get("v") : (u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{6,})/) || [])[1];
    if (!id || !/^[\w-]{6,}$/.test(id)) return null;
    const o = await api(`https://www.youtube.com/oembed?url=${encodeURIComponent("https://www.youtube.com/watch?v=" + id)}&format=json`);
    const body = `<h1>${esc(o.title)}</h1><div class="meta">${o.author_url ? `<a href="${esc(o.author_url)}">${esc(o.author_name)}</a>` : esc(o.author_name || "")}</div><p><a href="https://www.youtube.com/watch?v=${esc(id)}"><img src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" alt="Video thumbnail"></a></p><iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}" title="${esc(o.title)}" width="560" height="315"></iframe>`;
    return { html: doc(o.title, body, "YouTube’s pages need their scripts, so this is the video’s open details with a player."), url: `https://www.youtube.com/watch?v=${id}` };
  },
  // ---- Internet Archive item pages ----
  async (u) => {
    if (u.hostname.replace(/^www\./, "") !== "archive.org") return null; const m = u.pathname.match(/^\/details\/([^/?#]+)/); if (!m || /^(texts|audio|movies|software|image|web|etree)$/.test(m[1])) return null;
    const id = m[1], j = await api(`https://archive.org/metadata/${encodeURIComponent(id)}`), md = j.metadata || {}; if (!md.title) return null;
    const files = (j.files || []).filter((f) => f.source === "original" || /\.(pdf|epub|mobi|djvu|txt|mp3|m4b|ogg|mp4|cbz|zip)$/i.test(f.name)).filter((f) => !/_(thumb|meta|files|reviews)\./.test(f.name)).slice(0, 80);
    const mb = (n) => (n ? (+n / 1e6).toFixed(1) + " MB" : "");
    const body = `<h1>${esc(md.title)}</h1><div class="meta">${esc([].concat(md.creator || []).join(", "))}${md.date ? " · " + esc(String(md.date).slice(0, 10)) : ""}${md.mediatype ? " · " + esc(md.mediatype) : ""}</div><p><img src="https://archive.org/services/img/${encodeURIComponent(id)}" alt="" style="max-height:260px"></p>${md.description ? `<div>${[].concat(md.description).join("<br>")}</div>` : ""}${md.subject ? `<p>${[].concat(md.subject).slice(0, 15).map((s) => `<span class="tag">${esc(s)}</span>`).join("")}</p>` : ""}<h2>Files</h2><table>${files.map((f) => `<tr><td><a href="https://archive.org/download/${encodeURIComponent(id)}/${f.name.split("/").map(encodeURIComponent).join("/")}">${esc(f.name)}</a></td><td>${esc(f.format || "")}</td><td>${mb(f.size)}</td></tr>`).join("")}</table>`;
    return { html: doc(md.title, body, "Shown from the Internet Archive’s open metadata. Open a PDF or EPUB link to add it to your library."), url: u.href };
  },
  // ---- npm ----
  async (u, o) => {
    if (u.hostname.replace(/^www\./, "") !== "npmjs.com") return null; const m = u.pathname.match(/^\/package\/((?:@[^/]+\/)?[^/]+)/); if (!m) return null;
    const j = await api(`https://registry.npmjs.org/${m[1].replace("/", "%2F")}`), v = j["dist-tags"]?.latest, ver = j.versions?.[v] || {};
    const repo = (typeof j.repository === "string" ? j.repository : j.repository?.url || "").replace(/^git\+/, "").replace(/\.git$/, "");
    const body = `<h1>${esc(j.name)} <small>${esc(v || "")}</small></h1><div class="meta">${esc(j.description || "")}<br>${esc(typeof j.license === "string" ? j.license : j.license?.type || "")} · updated ${esc(when(j.time?.modified))}${j.homepage ? ` · <a href="${esc(j.homepage)}">homepage</a>` : ""}${/^https?:/.test(repo) ? ` · <a href="${esc(repo)}">repository</a>` : ""}</div><p><code>npm install ${esc(j.name)}</code></p>${ver.dependencies ? `<p><b>Dependencies:</b> ${Object.keys(ver.dependencies).slice(0, 30).map((d) => `<a class="tag" href="https://www.npmjs.com/package/${esc(d)}">${esc(d)}</a>`).join("")}</p>` : ""}<hr>${j.readme ? o.markdown(j.readme.slice(0, 120000)) : "<p>No README.</p>"}`;
    return { html: doc(j.name, body, "Shown from the npm registry, which doesn’t allow apps to read npmjs.com pages."), url: u.href };
  },
  // ---- PyPI ----
  async (u, o) => {
    if (u.hostname.replace(/^www\./, "") !== "pypi.org") return null; const m = u.pathname.match(/^\/project\/([^/]+)/); if (!m) return null;
    const j = await api(`https://pypi.org/pypi/${encodeURIComponent(m[1])}/json`), i = j.info || {};
    const md = /markdown/i.test(i.description_content_type || "") ? o.markdown((i.description || "").slice(0, 120000)) : `<pre style="white-space:pre-wrap">${esc((i.description || i.summary || "").slice(0, 60000))}</pre>`;
    const body = `<h1>${esc(i.name)} <small>${esc(i.version)}</small></h1><div class="meta">${esc(i.summary || "")}<br>${esc(i.license || "")}${i.author ? " · " + esc(i.author) : ""}${i.home_page ? ` · <a href="${esc(i.home_page)}">homepage</a>` : ""}</div><p><code>pip install ${esc(i.name)}</code></p>${(i.requires_python ? `<p>Python ${esc(i.requires_python)}</p>` : "")}<hr>${md}`;
    return { html: doc(i.name, body, "Shown from PyPI’s open JSON API."), url: u.href };
  },

  // ---- Hacker News ----
  async (u) => {
    if (u.hostname !== "news.ycombinator.com" || u.pathname !== "/item") return null; const id = u.searchParams.get("id"); if (!/^\d+$/.test(id || "")) return null;
    const j = await api(`https://hn.algolia.com/api/v1/items/${id}`);
    const tree = (c, d = 0) => `<div style="margin-left:${Math.min(d, 8) * 14}px;border-left:2px solid #8884;padding:2px 0 2px 10px;margin-top:10px"><div class="meta">${esc(c.author || "[deleted]")} · ${esc(when(c.created_at))}</div>${c.text || "<i>[deleted]</i>"}${(c.children || []).map((k) => tree(k, d + 1)).join("")}</div>`;
    const body = `<h1>${j.url ? `<a href="${esc(j.url)}">${esc(j.title || "")}</a>` : esc(j.title || "")}</h1><div class="meta">${j.points ?? ""} points · ${esc(j.author || "")} · ${esc(when(j.created_at))}${j.url ? " · " + esc(new URL(j.url).hostname) : ""}</div>${j.text || ""}<h2>Comments</h2>${(j.children || []).map((k) => tree(k)).join("") || "<p>No comments.</p>"}`;
    return { html: doc(j.title || "Hacker News", body, "Shown from the Hacker News search API (Algolia)."), url: u.href };
  },
  // ---- GitHub issues, pull requests and repo pages ----
  async (u, o) => {
    if (u.hostname.replace(/^www\./, "") !== "github.com") return null; const p = u.pathname.split("/").filter(Boolean); if (p.length < 2) return null;
    const [ow, rp, kind, num] = p;
    if ((kind === "issues" || kind === "pull") && /^\d+$/.test(num || "")) {
      const [i, cs] = await Promise.all([api(`https://api.github.com/repos/${ow}/${rp}/issues/${num}`), api(`https://api.github.com/repos/${ow}/${rp}/issues/${num}/comments?per_page=50`)]);
      const md = (s) => o.markdown((s || "").slice(0, 60000));
      const body = `<h1>${esc(i.title)} <small>#${i.number}</small></h1><div class="meta">${esc(i.state)}${i.pull_request ? " pull request" : " issue"} · ${esc(i.user?.login || "")} · ${esc(when(i.created_at))} · ${i.comments} comments</div><p>${(i.labels || []).map((l) => `<span class="tag">${esc(l.name)}</span>`).join("")}</p>${md(i.body)}${cs.map((c) => `<div class="ans"><div class="meta">${esc(c.user?.login || "")} · ${esc(when(c.created_at))}</div>${md(c.body)}</div>`).join("")}`;
      return { html: doc(`${i.title} · ${ow}/${rp}#${i.number}`, body, "Shown from the GitHub API."), url: u.href };
    }
    if (p.length === 2) {
      const r = await api(`https://api.github.com/repos/${ow}/${rp}`); let rd = "";
      try { const x = await api(`https://api.github.com/repos/${ow}/${rp}/readme`); rd = x.content ? new TextDecoder().decode(Uint8Array.from(atob(x.content.replace(/\s/g, "")), (c) => c.charCodeAt(0))) : ""; } catch {}
      const body = `<h1>${esc(r.full_name)}</h1><div class="meta">${esc(r.description || "")}<br>★ ${r.stargazers_count?.toLocaleString?.()} · ${r.forks_count?.toLocaleString?.()} forks · ${esc(r.language || "")} · ${esc(r.license?.spdx_id || "")}${r.homepage ? ` · <a href="${esc(r.homepage)}">homepage</a>` : ""}</div><p><a href="https://github.com/${esc(ow)}/${esc(rp)}/issues">Issues</a> (${r.open_issues_count}) · <code>git clone ${esc(r.clone_url)}</code></p><hr>${rd ? o.markdown(rd.slice(0, 120000)) : "<p>No README.</p>"}`;
      return { html: doc(r.full_name, body, "Shown from the GitHub API."), url: u.href };
    }
    return null;
  },
  // ---- Bluesky posts and profiles ----
  async (u) => {
    if (u.hostname.replace(/^www\./, "") !== "bsky.app") return null;
    const pm = u.pathname.match(/^\/profile\/([^/]+)\/post\/([\w]+)/), fm = u.pathname.match(/^\/profile\/([^/]+)\/?$/);
    if (pm) {
      const did = pm[1].startsWith("did:") ? pm[1] : (await api(`https://public.api.bsky.app/xrpc/com.atproto.identity.resolveHandle?handle=${encodeURIComponent(pm[1])}`)).did;
      const t = await api(`https://public.api.bsky.app/xrpc/app.bsky.feed.getPostThread?uri=${encodeURIComponent(`at://${did}/app.bsky.feed.post/${pm[2]}`)}&depth=6`);
      const one = (n, d = 0) => { const p = n.post; if (!p) return ""; const imgs = (p.embed?.images || []).map((i) => `<img src="${esc(i.fullsize || i.thumb)}" alt="${esc(i.alt || "")}">`).join("");
        return `<div style="margin-left:${Math.min(d, 6) * 14}px;border-left:2px solid #8884;padding:2px 0 2px 10px;margin-top:12px"><div class="meta"><b>${esc(p.author.displayName || p.author.handle)}</b> @${esc(p.author.handle)} · ${esc(when(p.record?.createdAt))} · ♥ ${p.likeCount || 0} · ↻ ${p.repostCount || 0}</div><p style="white-space:pre-wrap">${esc(p.record?.text || "")}</p>${imgs}${(n.replies || []).map((r) => one(r, d + 1)).join("")}</div>`; };
      return { html: doc("Bluesky post", one(t.thread), "Shown from Bluesky’s public API."), url: u.href };
    }
    if (fm) {
      const [p, f] = await Promise.all([api(`https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${encodeURIComponent(fm[1])}`), api(`https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?actor=${encodeURIComponent(fm[1])}&limit=30&filter=posts_no_replies`)]);
      const body = `<h1>${esc(p.displayName || p.handle)}</h1><div class="meta">@${esc(p.handle)} · ${p.followersCount?.toLocaleString?.()} followers · ${p.postsCount?.toLocaleString?.()} posts</div><p style="white-space:pre-wrap">${esc(p.description || "")}</p>${(f.feed || []).map((x) => `<div class="card"><div class="meta">${esc(when(x.post.record?.createdAt))} · <a href="https://bsky.app/profile/${esc(x.post.author.handle)}/post/${esc(x.post.uri.split("/").pop())}">open</a></div><p style="white-space:pre-wrap">${esc(x.post.record?.text || "")}</p></div>`).join("")}`;
      return { html: doc(p.displayName || p.handle, body, "Shown from Bluesky’s public API."), url: u.href };
    }
    return null;
  },
  // ---- Wikidata items ----
  async (u) => {
    if (u.hostname !== "www.wikidata.org" && u.hostname !== "wikidata.org") return null; const m = u.pathname.match(/^\/wiki\/(Q\d+)/); if (!m) return null;
    const j = await api(`https://www.wikidata.org/wiki/Special:EntityData/${m[1]}.json`), e = j.entities?.[m[1]]; if (!e) return null;
    const pick = (o) => (o?.en || o?.["en-gb"] || o?.["en-ca"] || o?.mul || Object.values(o || {})[0])?.value || ""; const cl = e.claims || {}, ids = Object.keys(cl).slice(0, 60);
    const names = true ? (await api(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${[m[1], ...ids].join("|")}&props=labels&languages=en|en-gb|mul&format=json&origin=*`)).entities || {} : {};
    const lab = pick(names[m[1]]?.labels) || pick(e.labels) || m[1]; const val = (s) => { const v = s.mainsnak?.datavalue?.value; if (v == null) return ""; if (typeof v === "string") return /^https?:/.test(v) ? `<a href="${esc(v)}">${esc(v)}</a>` : esc(v); if (v.id) return `<a href="https://www.wikidata.org/wiki/${esc(v.id)}">${esc(v.id)}</a>`; if (v.time) return esc(v.time.replace(/^\+/, "").slice(0, 10)); if (v.amount) return esc(v.amount.replace(/^\+/, "")); if (v.text) return esc(v.text); return ""; };
    const body = `<h1>${esc(lab)} <small>${m[1]}</small></h1><div class="meta">${esc(pick(e.descriptions))}</div>${e.sitelinks?.enwiki ? `<p><a href="https://en.wikipedia.org/wiki/${encodeURIComponent(e.sitelinks.enwiki.title.replace(/ /g, "_"))}">Wikipedia article: ${esc(e.sitelinks.enwiki.title)}</a></p>` : ""}<table>${ids.map((p) => `<tr><th><a href="https://www.wikidata.org/wiki/Property:${p}">${esc(pick(names[p]?.labels) || p)}</a></th><td>${cl[p].slice(0, 8).map(val).filter(Boolean).join(", ")}</td></tr>`).join("")}</table>`;
    return { html: doc(lab, body, "Shown from Wikidata’s open data."), url: u.href };
  },
  // ---- Open Library works ----
  async (u) => {
    if (u.hostname.replace(/^www\./, "") !== "openlibrary.org") return null; const m = u.pathname.match(/^\/works\/(OL\d+W)/); if (!m) return null;
    const w = await api(`https://openlibrary.org/works/${m[1]}.json`), d = typeof w.description === "string" ? w.description : w.description?.value || "";
    const au = (await Promise.all((w.authors || []).slice(0, 5).map((a) => api(`https://openlibrary.org${a.author.key}.json`).then((x) => x.name).catch(() => "")))).filter(Boolean);
    const body = `<h1>${esc(w.title)}</h1><div class="meta">${esc(au.join(", "))}${w.first_publish_date ? " · first published " + esc(w.first_publish_date) : ""}</div>${w.covers?.[0] ? `<p><img src="https://covers.openlibrary.org/b/id/${w.covers[0]}-M.jpg" alt=""></p>` : ""}<p style="white-space:pre-wrap">${esc(d)}</p>${w.subjects ? `<p>${w.subjects.slice(0, 20).map((s) => `<span class="tag">${esc(s)}</span>`).join("")}</p>` : ""}`;
    return { html: doc(w.title, body, "Shown from Open Library’s open data."), url: u.href };
  },
  // ---- RubyGems ----
  async (u, o) => {
    if (u.hostname.replace(/^www\./, "") !== "rubygems.org") return null; const m = u.pathname.match(/^\/gems\/([^/]+)/); if (!m) return null;
    const g = await api(`https://rubygems.org/api/v1/gems/${encodeURIComponent(m[1])}.json`);
    const deps = (g.dependencies?.runtime || []).map((d) => `<a class="tag" href="https://rubygems.org/gems/${esc(d.name)}">${esc(d.name)}</a>`).join("");
    const body = `<h1>${esc(g.name)} <small>${esc(g.version)}</small></h1><div class="meta">${esc(g.info || "")}<br>${esc((g.licenses || []).join(", "))} · ${(g.downloads || 0).toLocaleString()} downloads${g.homepage_uri ? ` · <a href="${esc(g.homepage_uri)}">homepage</a>` : ""}${g.source_code_uri ? ` · <a href="${esc(g.source_code_uri)}">source</a>` : ""}</div><p><code>gem install ${esc(g.name)}</code></p>${deps ? `<p><b>Dependencies:</b> ${deps}</p>` : ""}<p>${esc(g.authors || "")}</p>`;
    return { html: doc(g.name, body, "Shown from the RubyGems API."), url: u.href };
  },
  // ---- Docker Hub ----
  async (u, o) => {
    if (u.hostname !== "hub.docker.com") return null; const m = u.pathname.match(/^\/(?:_|r)\/([^/]+)(?:\/([^/]+))?/); if (!m) return null;
    const repo = u.pathname.startsWith("/_/") ? `library/${m[1]}` : `${m[1]}/${m[2] || ""}`; if (repo.endsWith("/")) return null;
    const r = await api(`https://hub.docker.com/v2/repositories/${repo}`);
    const body = `<h1>${esc(repo.replace(/^library\//, ""))}</h1><div class="meta">${esc(r.description || "")}<br>${(r.pull_count || 0).toLocaleString()} pulls · ${(r.star_count || 0).toLocaleString()} stars · updated ${esc(when(r.last_updated))}</div><p><code>docker pull ${esc(repo.replace(/^library\//, ""))}</code></p><hr>${r.full_description ? o.markdown(r.full_description.slice(0, 120000)) : ""}`;
    return { html: doc(repo, body, "Shown from the Docker Hub API."), url: u.href };
  },
  // ---- dev.to articles ----
  async (u, o) => {
    if (u.hostname !== "dev.to") return null; const m = u.pathname.match(/^\/([\w.-]+)\/([\w-]+)\/?$/); if (!m || /^(t|tags|search|top|latest|listings|podcasts|videos|api|settings)$/.test(m[1])) return null;
    const a = await api(`https://dev.to/api/articles/${m[1]}/${m[2]}`); if (!a.title) return null;
    const body = `<h1>${esc(a.title)}</h1><div class="meta">${esc(a.user?.name || "")} · ${esc(when(a.published_at))} · ${a.public_reactions_count} reactions · ${a.reading_time_minutes} min</div>${a.cover_image ? `<p><img src="${esc(a.cover_image)}" alt=""></p>` : ""}${(a.tag_list || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}${a.body_html || o.markdown(a.body_markdown || "")}`;
    return { html: doc(a.title, body, "Shown from the DEV API."), url: u.href };
  },
  // ---- Mastodon (any server) status pages ----
  async (u) => {
    const m = u.pathname.match(/^\/@([\w.-]+)(?:@[\w.-]+)?\/(\d{6,})$/); if (!m) return null;
    const s = await api(`https://${u.hostname}/api/v1/statuses/${m[2]}`), c = await api(`https://${u.hostname}/api/v1/statuses/${m[2]}/context`).catch(() => ({ descendants: [] }));
    if (!s.account) return null;
    const one = (x, d) => `<div style="margin-left:${d * 14}px;border-left:2px solid #8884;padding:2px 0 2px 10px;margin-top:12px"><div class="meta"><b>${esc(x.account.display_name || x.account.username)}</b> @${esc(x.account.acct)} · ${esc(when(x.created_at))} · ♥ ${x.favourites_count} · ↻ ${x.reblogs_count}</div>${x.spoiler_text ? `<p><i>${esc(x.spoiler_text)}</i></p>` : ""}${x.content}${(x.media_attachments || []).filter((a) => a.type === "image").map((a) => `<img src="${esc(a.url)}" alt="${esc(a.description || "")}">`).join("")}</div>`;
    return { html: doc(`Post by ${s.account.display_name || s.account.username}`, one(s, 0) + (c.descendants || []).slice(0, 60).map((x) => one(x, 1)).join(""), "Shown from the Mastodon server’s public API."), url: u.href };
  },
  // ---- X / Twitter posts and profiles (through the open fxtwitter API) ----
  async (u) => {
    const h = u.hostname.replace(/^(www|mobile)\./, ""); if (!/^(twitter\.com|x\.com|nitter\.net|fxtwitter\.com|vxtwitter\.com)$/.test(h)) return null;
    const sm = u.pathname.match(/^\/(\w+)\/status\/(\d+)/), pm = u.pathname.match(/^\/(\w{1,15})\/?$/);
    if (sm) {
      const j = (await api(`https://api.fxtwitter.com/${sm[1]}/status/${sm[2]}`)).tweet; if (!j) return null;
      const media = (j.media?.all || []).map((m) => m.type === "photo" ? `<img src="${esc(m.url)}" alt="">` : `<p><a href="${esc(m.url)}">▶ video</a></p>`).join("");
      const q = j.quote ? `<blockquote><b>${esc(j.quote.author?.name || "")}</b> @${esc(j.quote.author?.screen_name || "")}<br>${esc(j.quote.text || "")}</blockquote>` : "";
      const body = `<div class="meta"><b>${esc(j.author.name)}</b> @${esc(j.author.screen_name)} · ${esc(j.created_at || "")}</div><p style="white-space:pre-wrap;font-size:1.15em">${esc(j.text || "")}</p>${media}${q}<div class="meta">♥ ${(j.likes || 0).toLocaleString()} · ↻ ${(j.retweets || 0).toLocaleString()} · 💬 ${(j.replies || 0).toLocaleString()}${j.views ? " · " + j.views.toLocaleString() + " views" : ""}</div>`;
      return { html: doc(`${j.author.name} on X`, body, "Shown from the open fxtwitter API, because X doesn’t allow apps to read its pages."), url: u.href };
    }
    if (pm && !/^(home|explore|search|i|settings|login|notifications|messages|compose|hashtag)$/i.test(pm[1])) {
      const j = (await api(`https://api.fxtwitter.com/${pm[1]}`)).user; if (!j) return null;
      const body = `<h1>${esc(j.name)}</h1><div class="meta">@${esc(j.screen_name)} · ${(j.followers || 0).toLocaleString()} followers · ${(j.tweets || 0).toLocaleString()} posts${j.location ? " · " + esc(j.location) : ""}</div>${j.avatar_url ? `<p><img src="${esc(j.avatar_url)}" alt="" style="width:96px;border-radius:50%"></p>` : ""}<p style="white-space:pre-wrap">${esc(j.description || "")}</p>`;
      return { html: doc(j.name, body, "Shown from the open fxtwitter API. Posts themselves open when you follow a status link."), url: u.href };
    }
    return null;
  },
  // ---- Homebrew formulae ----
  async (u) => {
    if (u.hostname !== "formulae.brew.sh") return null; const m = u.pathname.match(/^\/(formula|cask)\/([^/]+)/); if (!m) return null;
    const f = await api(`https://formulae.brew.sh/api/${m[1]}/${encodeURIComponent(m[2])}.json`), name = f.name || f.token;
    const body = `<h1>${esc(Array.isArray(name) ? name[0] : name)} <small>${esc(f.versions?.stable || f.version || "")}</small></h1><div class="meta">${esc(f.desc || "")}${f.homepage ? ` · <a href="${esc(f.homepage)}">homepage</a>` : ""}${f.license ? " · " + esc(f.license) : ""}</div><p><code>brew install ${m[1] === "cask" ? "--cask " : ""}${esc(m[2])}</code></p>${f.dependencies?.length ? `<p><b>Dependencies:</b> ${f.dependencies.map((d) => `<a class="tag" href="https://formulae.brew.sh/formula/${esc(d)}">${esc(d)}</a>`).join("")}</p>` : ""}${f.caveats ? `<pre>${esc(f.caveats)}</pre>` : ""}`;
    return { html: doc(String(name), body, "Shown from the Homebrew formulae API."), url: u.href };
  },
  // ---- GitLab and Codeberg repositories ----
  async (u, o) => {
    const h = u.hostname.replace(/^www\./, ""); if (h !== "gitlab.com" && h !== "codeberg.org") return null;
    const p = u.pathname.split("/").filter(Boolean).filter((x) => x !== "-"); if (p.length < 2 || (p[2] && !/^(tree|blob)$/.test(p[2]))) return null;
    let name, desc, stats, readme = "", home = "";
    if (h === "gitlab.com") {
      const id = encodeURIComponent(p.slice(0, 2).join("/")), r = await api(`https://gitlab.com/api/v4/projects/${id}`); name = r.path_with_namespace; desc = r.description; stats = `★ ${r.star_count} · ${r.forks_count} forks`; home = r.web_url;
      try { const br = r.default_branch || "main"; const rd = await (await fetch("/api/browse?url=" + encodeURIComponent(`https://gitlab.com/${p[0]}/${p[1]}/-/raw/${br}/README.md`))).json(); readme = rd.text || ""; } catch {}
    } else {
      const r = await api(`https://codeberg.org/api/v1/repos/${p[0]}/${p[1]}`); name = r.full_name; desc = r.description; stats = `★ ${r.stars_count} · ${r.forks_count} forks`; home = r.html_url;
      try { const rd = await (await fetch("/api/browse?url=" + encodeURIComponent(`https://codeberg.org/${p[0]}/${p[1]}/raw/branch/${r.default_branch || "main"}/README.md`))).json(); readme = rd.text || ""; } catch {}
    }
    const body = `<h1>${esc(name)}</h1><div class="meta">${esc(desc || "")}<br>${esc(stats)}</div><hr>${readme ? o.markdown(readme.slice(0, 120000)) : "<p>No README found.</p>"}`;
    return { html: doc(name, body, `Shown from ${h}’s API.`), url: u.href };
  },
  // ---- Hugging Face models and datasets ----
  async (u, o) => {
    if (u.hostname.replace(/^www\./, "") !== "huggingface.co") return null; const p = u.pathname.split("/").filter(Boolean);
    let kind = "models", rest = p; if (p[0] === "datasets" || p[0] === "spaces") { kind = p[0]; rest = p.slice(1); } else if (p[0] === "docs" || p[0] === "blog" || p[0] === "papers" || p.length < 1) return null;
    const repo = rest.slice(0, 2).join("/"); if (rest.length < 1 || (rest.length > 2 && !/^(tree|blob)$/.test(rest[2]))) return null;
    const j = await api(`https://huggingface.co/api/${kind}/${repo}`); if (!j.id) return null;
    let md = ""; try { const r = await (await fetch("/api/browse?url=" + encodeURIComponent(`https://huggingface.co/${kind === "models" ? "" : kind + "/"}${repo}/raw/main/README.md`))).json(); md = (r.text || "").replace(/^---[\s\S]*?\n---\n/, ""); } catch {}
    const body = `<h1>${esc(j.id)}</h1><div class="meta">${j.pipeline_tag ? esc(j.pipeline_tag) + " · " : ""}${(j.downloads || 0).toLocaleString()} downloads · ♥ ${j.likes || 0}${j.library_name ? " · " + esc(j.library_name) : ""}</div><p>${(j.tags || []).slice(0, 25).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</p><hr>${md ? o.markdown(md.slice(0, 120000)) : "<p>No model card.</p>"}`;
    return { html: doc(j.id, body, "Shown from the Hugging Face Hub API."), url: u.href };
  },
  // ---- oEmbed sites: Vimeo, SoundCloud, Spotify, TikTok ----
  async (u) => {
    const h = u.hostname.replace(/^(www|m|open|player)\./, ""); const map = { "vimeo.com": "https://vimeo.com/api/oembed.json?url=", "soundcloud.com": "https://soundcloud.com/oembed?format=json&url=", "spotify.com": "https://open.spotify.com/oembed?url=", "tiktok.com": "https://www.tiktok.com/oembed?url=" };
    const ep = map[h]; if (!ep || u.pathname.length < 3) return null;
    const o = await api(ep + encodeURIComponent(u.href)); if (!o.html && !o.title) return null;
    const frame = o.html && /<iframe/i.test(o.html) ? o.html.replace(/<script[\s\S]*?<\/script>/gi, "") : "";
    const body = `<h1>${esc(o.title || "")}</h1><div class="meta">${o.author_url ? `<a href="${esc(o.author_url)}">${esc(o.author_name || "")}</a>` : esc(o.author_name || "")} · ${esc(o.provider_name || h)}</div>${o.thumbnail_url ? `<p><img src="${esc(o.thumbnail_url)}" alt=""></p>` : ""}${frame || (o.description ? `<p>${esc(o.description)}</p>` : "")}`;
    return { html: doc(o.title || h, body, `Shown from ${o.provider_name || h}’s open oEmbed details with a player.`), url: u.href };
  },
  // ---- NuGet ----
  async (u) => {
    if (u.hostname.replace(/^www\./, "") !== "nuget.org") return null; const m = u.pathname.match(/^\/packages\/([^/]+)/); if (!m) return null;
    const j = await api(`https://azuresearch-usnc.nuget.org/query?q=packageid:${encodeURIComponent(m[1])}&take=1&prerelease=false`), p = j.data?.[0]; if (!p) return null;
    const body = `<h1>${esc(p.id)} <small>${esc(p.version)}</small></h1><div class="meta">${esc(p.summary || p.description || "")}<br>${(p.totalDownloads || 0).toLocaleString()} downloads · ${esc((p.authors || []).join(", "))}${p.projectUrl ? ` · <a href="${esc(p.projectUrl)}">project</a>` : ""}</div><p><code>dotnet add package ${esc(p.id)}</code></p><p>${(p.tags || []).slice(0, 20).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</p><p>${esc(p.description || "")}</p>`;
    return { html: doc(p.id, body, "Shown from the NuGet search API."), url: u.href };
  },
  // ---- Hex.pm (Elixir / Erlang) ----
  async (u) => {
    if (u.hostname !== "hex.pm") return null; const m = u.pathname.match(/^\/packages\/([^/]+)/); if (!m) return null;
    const p = await api(`https://hex.pm/api/packages/${encodeURIComponent(m[1])}`), md = p.meta || {};
    const body = `<h1>${esc(p.name)} <small>${esc(p.latest_stable_version || p.latest_version || "")}</small></h1><div class="meta">${esc(md.description || "")}<br>${(p.downloads?.all || 0).toLocaleString()} downloads · ${esc((md.licenses || []).join(", "))}</div><p><code>{:${esc(p.name)}, "~> ${esc(p.latest_stable_version || "")}"}</code></p><p>${Object.entries(md.links || {}).map(([k, v]) => `<a class="tag" href="${esc(v)}">${esc(k)}</a>`).join("")}</p>`;
    return { html: doc(p.name, body, "Shown from the Hex API."), url: u.href };
  },
  // ---- Maven Central ----
  async (u) => {
    if (u.hostname !== "search.maven.org" && u.hostname !== "mvnrepository.com") return null; const m = u.pathname.match(/^\/artifact\/([^/]+)\/([^/]+)/); if (!m) return null;
    const j = await api(`https://search.maven.org/solrsearch/select?q=g:${encodeURIComponent(m[1])}+AND+a:${encodeURIComponent(m[2])}&core=gav&rows=25&wt=json`), ds = j.response?.docs || []; if (!ds.length) return null;
    const body = `<h1>${esc(m[1])}:${esc(m[2])}</h1><div class="meta">${j.response.numFound} versions on Maven Central</div><pre>&lt;dependency&gt;\n  &lt;groupId&gt;${esc(m[1])}&lt;/groupId&gt;\n  &lt;artifactId&gt;${esc(m[2])}&lt;/artifactId&gt;\n  &lt;version&gt;${esc(ds[0].v)}&lt;/version&gt;\n&lt;/dependency&gt;</pre><table>${ds.map((d) => `<tr><td>${esc(d.v)}</td><td>${esc(when(d.timestamp))}</td></tr>`).join("")}</table>`;
    return { html: doc(`${m[1]}:${m[2]}`, body, "Shown from Maven Central’s search API."), url: u.href };
  },
  // ---- Project Gutenberg book pages (the site itself is often unreachable) ----
  async (u) => {
    if (u.hostname.replace(/^www\./, "") !== "gutenberg.org") return null; const m = u.pathname.match(/^\/(?:ebooks|cache\/epub)\/(\d+)/); if (!m) return null;
    const b = await api(`https://gutendex.com/books/${m[1]}`); if (!b.title) return null;
    const f = b.formats || {}, links = [["EPUB", f["application/epub+zip"]], ["Plain text", f["text/plain; charset=utf-8"] || f["text/plain"]], ["HTML", f["text/html"]], ["Kindle", f["application/x-mobipocket-ebook"]]].filter((x) => x[1]);
    const body = `<h1>${esc(b.title)}</h1><div class="meta">${esc((b.authors || []).map((a) => a.name).join("; "))} · ${(b.download_count || 0).toLocaleString()} downloads · ${esc((b.languages || []).join(", "))}</div>${f["image/jpeg"] ? `<p><img src="${esc(f["image/jpeg"])}" alt="" style="max-height:260px"></p>` : ""}<p>${links.map(([k, v]) => `<a class="tag" href="${esc(v)}">${k}</a>`).join("")}</p><p>${(b.subjects || []).slice(0, 12).map((s) => `<span class="tag">${esc(s)}</span>`).join("")}</p>`;
    return { html: doc(b.title, body, "Shown from the Gutendex catalogue, because gutenberg.org often turns apps away. The download links open as cards you can add to your library."), url: u.href };
  },
  // ---- Lemmy posts ----
  async (u) => {
    if (!/^(lemmy\.world|lemmy\.ml|programming\.dev|lemm\.ee|sh\.itjust\.works|feddit\.org|beehaw\.org|lemmy\.ca|sopuli\.xyz)$/.test(u.hostname)) return null; const m = u.pathname.match(/^\/post\/(\d+)/); if (!m) return null;
    const [p, c] = await Promise.all([api(`https://${u.hostname}/api/v3/post?id=${m[1]}`), api(`https://${u.hostname}/api/v3/comment/list?post_id=${m[1]}&sort=Top&limit=60&max_depth=6`).catch(() => ({ comments: [] }))]);
    const v = p.post_view, md = (s) => esc(s || "").replace(/\n/g, "<br>");
    const body = `<h1>${esc(v.post.name)}</h1><div class="meta">${esc(v.creator.name)} in ${esc(v.community.name)} · ${esc(when(v.post.published))} · ${v.counts.score} points · ${v.counts.comments} comments</div>${v.post.url ? `<p><a href="${esc(v.post.url)}">${esc(v.post.url)}</a></p>` : ""}${v.post.thumbnail_url ? `<p><img src="${esc(v.post.thumbnail_url)}" alt=""></p>` : ""}<p>${md(v.post.body)}</p><h2>Comments</h2>${(c.comments || []).map((x) => { const d = Math.max(0, (x.comment.path.split(".").length - 2)); return `<div style="margin-left:${Math.min(d, 6) * 14}px;border-left:2px solid #8884;padding:2px 0 2px 10px;margin-top:10px"><div class="meta">${esc(x.creator.name)} · ${x.counts.score}</div><p>${md(x.comment.content)}</p></div>`; }).join("")}`;
    return { html: doc(v.post.name, body, "Shown from the Lemmy server’s public API."), url: u.href };
  },
  // ---- xkcd ----
  async (u) => {
    if (u.hostname.replace(/^www\./, "") !== "xkcd.com") return null; const m = u.pathname.match(/^\/(\d+)\/?$/) || (u.pathname === "/" ? [null, ""] : null); if (!m) return null;
    const j = await api(`https://xkcd.com/${m[1] ? m[1] + "/" : ""}info.0.json`);
    const body = `<h1>${esc(j.safe_title)} <small>#${j.num}</small></h1><p><img src="${esc(j.img)}" alt="${esc(j.alt)}" title="${esc(j.alt)}"></p><p class="meta">${esc(j.alt)}</p><p><a href="https://xkcd.com/${j.num - 1}/">← Previous</a>${j.num < 99999 ? ` · <a href="https://xkcd.com/${j.num + 1}/">Next →</a>` : ""} · <a href="https://www.explainxkcd.com/wiki/index.php/${j.num}">Explain</a></p>`;
    return { html: doc(j.safe_title, body, "Shown from xkcd’s open JSON."), url: `https://xkcd.com/${j.num}/` };
  },
  // ---- Hacker News front page ----
  async (u) => {
    if (u.hostname !== "news.ycombinator.com" || !/^\/(news|front|newest|ask|show|best)?\/?$/.test(u.pathname)) return null;
    const tag = { ask: "ask_hn", show: "show_hn" }[u.pathname.replace(/\//g, "")] || "front_page";
    const j = await api(`https://hn.algolia.com/api/v1/search${u.pathname.startsWith("/newest") ? "_by_date" : ""}?tags=${tag}&hitsPerPage=40`);
    const body = `<h1>Hacker News</h1>${(j.hits || []).map((h, i) => `<div class="card"><a href="${esc(h.url || "https://news.ycombinator.com/item?id=" + h.objectID)}"><b>${i + 1}. ${esc(h.title || "")}</b></a><div class="meta">${h.points} points · ${esc(h.author)} · <a href="https://news.ycombinator.com/item?id=${esc(h.objectID)}">${h.num_comments} comments</a></div></div>`).join("")}`;
    return { html: doc("Hacker News", body, "Shown from the Hacker News search API (Algolia)."), url: u.href };
  },
  // ---- PubMed articles ----
  async (u) => {
    if (u.hostname !== "pubmed.ncbi.nlm.nih.gov") return null; const m = u.pathname.match(/^\/(\d+)/); if (!m) return null;
    const r = await fetch("/api/browse?url=" + encodeURIComponent(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=${m[1]}&retmode=xml`)); if (!r.ok) return null; const t = (await r.json()).text || "";
    const x = new DOMParser().parseFromString(t.replace(/<!DOCTYPE[^>]*>/i, ""), "text/xml"), q = (s) => x.querySelector(s)?.textContent?.trim() || "";
    const title = q("ArticleTitle"); if (!title) return null;
    const abs = [...x.querySelectorAll("AbstractText")].map((a) => `${a.getAttribute("Label") ? `<b>${esc(a.getAttribute("Label"))}.</b> ` : ""}${esc(a.textContent)}`).join("</p><p>");
    const au = [...x.querySelectorAll("Author")].slice(0, 30).map((a) => `${a.querySelector("ForeName")?.textContent || ""} ${a.querySelector("LastName")?.textContent || a.querySelector("CollectiveName")?.textContent || ""}`.trim()).join(", ");
    const doi = x.querySelector('ArticleId[IdType="doi"]')?.textContent;
    const body = `<h1>${esc(title)}</h1><div class="meta">${esc(au)}<br>${esc(q("Journal > Title"))} · ${esc(q("PubDate > Year"))} · PMID ${m[1]}${doi ? ` · <a href="https://doi.org/${esc(doi)}">doi:${esc(doi)}</a>` : ""}</div><h2>Abstract</h2><p>${abs || "No abstract."}</p><p>${[...x.querySelectorAll("Keyword")].slice(0, 15).map((k) => `<span class="tag">${esc(k.textContent)}</span>`).join("")}</p>`;
    return { html: doc(title, body, "Shown from NCBI’s open E-utilities."), url: u.href };
  },
  // ---- Steam store pages ----
  async (u) => {
    if (u.hostname !== "store.steampowered.com") return null; const m = u.pathname.match(/^\/app\/(\d+)/); if (!m) return null;
    const j = (await api(`https://store.steampowered.com/api/appdetails?appids=${m[1]}&l=english`))[m[1]]; if (!j?.success) return null; const d = j.data;
    const body = `<h1>${esc(d.name)}</h1><div class="meta">${esc((d.developers || []).join(", "))} · ${esc(d.release_date?.date || "")} · ${esc(d.price_overview?.final_formatted || (d.is_free ? "Free" : ""))}${d.metacritic ? " · Metacritic " + d.metacritic.score : ""}</div><p><img src="${esc(d.header_image)}" alt=""></p><p>${(d.genres || []).map((g) => `<span class="tag">${esc(g.description)}</span>`).join("")}</p><p>${esc(d.short_description || "")}</p>${d.about_the_game || ""}${(d.screenshots || []).slice(0, 6).map((s) => `<p><img src="${esc(s.path_thumbnail)}" alt=""></p>`).join("")}`;
    return { html: doc(d.name, body, "Shown from the Steam store’s open details."), url: u.href };
  },
  // ---- App Store apps ----
  async (u) => {
    if (u.hostname !== "apps.apple.com") return null; const m = u.pathname.match(/\/id(\d+)/); if (!m) return null;
    const j = (await api(`https://itunes.apple.com/lookup?id=${m[1]}`)).results?.[0]; if (!j) return null;
    const body = `<h1>${esc(j.trackName)}</h1><div class="meta">${esc(j.artistName)} · ${esc(j.formattedPrice || "")} · ${esc(j.primaryGenreName || "")} · ★ ${j.averageUserRating ? j.averageUserRating.toFixed(1) : "–"} (${(j.userRatingCount || 0).toLocaleString()})</div><p><img src="${esc(j.artworkUrl512 || j.artworkUrl100)}" alt="" style="width:120px;border-radius:24px"></p><p style="white-space:pre-wrap">${esc(j.description || "")}</p>${(j.screenshotUrls || []).slice(0, 5).map((s) => `<img src="${esc(s)}" alt="" style="max-height:340px;margin-right:6px">`).join("")}<h2>What’s new</h2><p style="white-space:pre-wrap">${esc(j.releaseNotes || "")}</p>`;
    return { html: doc(j.trackName, body, "Shown from Apple’s open iTunes lookup."), url: u.href };
  },
  // ---- Kitsu anime and manga ----
  async (u) => {
    if (u.hostname.replace(/^www\./, "") !== "kitsu.app" && u.hostname.replace(/^www\./, "") !== "kitsu.io") return null; const m = u.pathname.match(/^\/(anime|manga)\/([^/]+)/); if (!m) return null;
    const j = await api(`https://kitsu.io/api/edge/${m[1]}?filter[slug]=${encodeURIComponent(m[2])}&include=categories`), a = j.data?.[0]?.attributes; if (!a) return null;
    const cats = (j.included || []).map((c) => c.attributes?.title).filter(Boolean);
    const body = `<h1>${esc(a.canonicalTitle)}</h1><div class="meta">${esc(a.titles?.ja_jp || "")}<br>${esc(a.subtype || m[1])} · ${esc(a.status || "")} · ${esc((a.startDate || "").slice(0, 4))}${a.averageRating ? " · " + esc(a.averageRating) + "% rating" : ""}${a.chapterCount ? " · " + a.chapterCount + " chapters" : ""}${a.episodeCount ? " · " + a.episodeCount + " episodes" : ""}</div>${a.posterImage?.medium ? `<p><img src="${esc(a.posterImage.medium)}" alt="" style="max-height:300px"></p>` : ""}<p>${cats.map((c) => `<span class="tag">${esc(c)}</span>`).join("")}</p><p style="white-space:pre-wrap">${esc(a.synopsis || "")}</p>`;
    return { html: doc(a.canonicalTitle, body, "Shown from Kitsu’s open API."), url: u.href };
  },
  // ---- TVMaze shows ----
  async (u) => {
    if (u.hostname.replace(/^www\./, "") !== "tvmaze.com") return null; const m = u.pathname.match(/^\/shows\/(\d+)/); if (!m) return null;
    const s = await api(`https://api.tvmaze.com/shows/${m[1]}?embed=episodes`), eps = s._embedded?.episodes || [];
    const body = `<h1>${esc(s.name)}</h1><div class="meta">${esc(s.status || "")} · ${esc((s.premiered || "").slice(0, 4))} · ${esc((s.genres || []).join(", "))}${s.rating?.average ? " · ★ " + s.rating.average : ""}</div>${s.image?.medium ? `<p><img src="${esc(s.image.medium.replace(/^http:/, "https:"))}" alt=""></p>` : ""}${s.summary || ""}<h2>Episodes</h2><table>${eps.slice(0, 200).map((e) => `<tr><td>${e.season}×${e.number}</td><td>${esc(e.name)}</td><td>${esc(e.airdate || "")}</td></tr>`).join("")}</table>`;
    return { html: doc(s.name, body, "Shown from TVMaze’s open API."), url: u.href };
  },
  // ---- GitHub user profiles ----
  async (u) => {
    if (u.hostname.replace(/^www\./, "") !== "github.com") return null; const m = u.pathname.match(/^\/([\w-]+)\/?$/); if (!m || /^(topics|explore|search|trending|marketplace|login|signup|settings|about|features|pricing|sponsors|orgs|collections|events|issues|pulls|notifications)$/i.test(m[1])) return null;
    const [p, r] = await Promise.all([api(`https://api.github.com/users/${m[1]}`), api(`https://api.github.com/users/${m[1]}/repos?sort=updated&per_page=30`).catch(() => [])]);
    const body = `<h1>${esc(p.name || p.login)}</h1><div class="meta">@${esc(p.login)} · ${(p.followers || 0).toLocaleString()} followers · ${p.public_repos} repos${p.location ? " · " + esc(p.location) : ""}${p.blog ? ` · <a href="${esc(/^https?:/.test(p.blog) ? p.blog : "https://" + p.blog)}">${esc(p.blog)}</a>` : ""}</div><p><img src="${esc(p.avatar_url)}" alt="" style="width:96px;border-radius:50%"></p><p>${esc(p.bio || "")}</p><h2>Repositories</h2>${r.map((x) => `<div class="card"><a href="${esc(x.html_url)}"><b>${esc(x.name)}</b></a> ★ ${x.stargazers_count}<div class="meta">${esc(x.description || "")} ${esc(x.language || "")}</div></div>`).join("")}`;
    return { html: doc(p.name || p.login, body, "Shown from the GitHub API."), url: u.href };
  },
  // ---- npm search ----
  async (u) => {
    if (u.hostname.replace(/^www\./, "") !== "npmjs.com" || u.pathname !== "/search") return null; const q = u.searchParams.get("q"); if (!q) return null;
    const j = await api(`https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(q)}&size=30`);
    const body = `<h1>npm packages for “${esc(q)}”</h1>${(j.objects || []).map((o) => `<div class="card"><a href="https://www.npmjs.com/package/${esc(o.package.name)}"><b>${esc(o.package.name)}</b></a> <small>${esc(o.package.version)}</small><div class="meta">${esc(o.package.description || "")}</div></div>`).join("")}`;
    return { html: doc("npm: " + q, body, "Shown from the npm registry’s search API."), url: u.href };
  },
  // ---- Lobsters stories ----
  async (u) => {
    if (u.hostname !== "lobste.rs") return null; const m = u.pathname.match(/^\/s\/(\w+)/); if (!m) return null;
    const s = await api(`https://lobste.rs/s/${m[1]}.json`); if (!s.title) return null;
    const body = `<h1>${s.url ? `<a href="${esc(s.url)}">${esc(s.title)}</a>` : esc(s.title)}</h1><div class="meta">${s.score} points · ${esc(s.submitter_user?.username || s.submitter_user || "")} · ${esc(when(s.created_at))}</div><p>${(s.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</p>${s.description || ""}<h2>${(s.comments || []).length} comments</h2>${(s.comments || []).map((c) => `<div style="margin-left:${Math.min(c.depth || 0, 6) * 14}px;border-left:2px solid #8884;padding:2px 0 2px 10px;margin-top:10px"><div class="meta">${esc(c.commenting_user?.username || c.commenting_user || "")} · ${c.score}</div>${c.comment || ""}</div>`).join("")}`;
    return { html: doc(s.title, body, "Shown from Lobsters’ open JSON."), url: u.href };
  },
  // ---- Museum objects: the Met, Art Institute of Chicago ----
  async (u) => {
    const h = u.hostname.replace(/^www\./, "");
    if (h === "metmuseum.org") { const m = u.pathname.match(/\/art\/collection\/search\/(\d+)/); if (!m) return null; const o = await api(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${m[1]}`); if (!o.title) return null;
      return { html: doc(o.title, `<h1>${esc(o.title)}</h1><div class="meta">${esc(o.artistDisplayName || "Unknown")} · ${esc(o.objectDate || "")} · ${esc(o.department || "")}</div>${o.primaryImage ? `<p><img src="${esc(o.primaryImage)}" alt=""></p>` : ""}<p>${esc(o.medium || "")}<br>${esc(o.dimensions || "")}<br>${esc(o.creditLine || "")}</p>`, "Shown from the Met’s open access API."), url: u.href }; }
    if (h === "artic.edu") { const m = u.pathname.match(/\/artworks\/(\d+)/); if (!m) return null; const o = (await api(`https://api.artic.edu/api/v1/artworks/${m[1]}`)).data; if (!o?.title) return null;
      return { html: doc(o.title, `<h1>${esc(o.title)}</h1><div class="meta">${esc(o.artist_display || "")} · ${esc(o.date_display || "")}</div>${o.image_id ? `<p><img src="https://www.artic.edu/iiif/2/${esc(o.image_id)}/full/843,/0/default.jpg" alt="${esc(o.thumbnail?.alt_text || "")}"></p>` : ""}<p>${esc(o.medium_display || "")}</p>${o.description || ""}`, "Shown from the Art Institute of Chicago’s open API."), url: u.href }; }
    return null;
  },
];


return { adapters };
})();

const __WA2 = (() => {
// Kitsune Browser, v110: more site adapters, all through the sites' own public APIs and export links.
// GitHub gists and files, Discourse forums (thousands of community sites), Google Docs, Sheets and Slides shared
// publicly, Mastodon profiles on any server, Telegram public channels, YouTube playlists, Flickr photos,
// and the Fandom and Wikimedia wikis through their MediaWiki API.

const get = async (url) => { const r = await fetch("/api/browse?url=" + encodeURIComponent(url)); if (!r.ok) throw new Error(r.status); return r.json(); };
const api = async (url) => { const j = await get(url); if (!j.text || (j.status && j.status >= 400)) throw new Error("bad"); return JSON.parse(j.text); };
const when = (s) => { const d = new Date(typeof s === "number" ? s * 1000 : s); return isNaN(d) ? "" : d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }); };
const CSS = `<style>body{font:17px/1.65 Georgia,serif;max-width:48rem;margin:0 auto;padding:20px 18px 60px}h1{font-size:1.5em;line-height:1.25}.meta{font:14px system-ui,sans-serif;opacity:.7;margin:.3em 0 1em}.tag{display:inline-block;font:12px system-ui,sans-serif;padding:2px 8px;margin:0 4px 4px 0;border:1px solid #8886;border-radius:99px}.post{padding:14px 0;border-bottom:1px solid #8884}.av{width:28px;height:28px;border-radius:50%;vertical-align:middle;margin-right:6px}pre{overflow:auto;padding:12px;background:#8881;border-radius:6px;font:13px/1.5 ui-monospace,Menlo,monospace}code{font-size:.92em}img{max-width:100%;height:auto}.note{font:13px system-ui,sans-serif;opacity:.6;margin-top:36px}table{border-collapse:collapse;font:14px system-ui,sans-serif;display:block;overflow:auto}td,th{padding:4px 10px;border:1px solid #8884;text-align:left;vertical-align:top}.code{counter-reset:ln}.code span{display:block;white-space:pre}.code span::before{counter-increment:ln;content:counter(ln);display:inline-block;width:3.2em;opacity:.4;text-align:right;margin-right:1em;user-select:none}</style>`;
const doc = (title, body, note) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title>${CSS}</head><body>${body}<p class="note">${esc(note)}</p></body></html>`;
const codeBlock = (text) => `<pre class="code">${text.split("\n").slice(0, 5000).map((l) => `<span>${esc(l)}</span>`).join("")}</pre>`;
const csvRows = (text) => { const rows = []; let row = [], cell = "", q = false; for (let i = 0; i < text.length; i++) { const c = text[i]; if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; } else if (c === '"') q = true; else if (c === ",") { row.push(cell); cell = ""; } else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; } else if (c !== "\r") cell += c; } if (cell || row.length) { row.push(cell); rows.push(row); } return rows; };

const adapters = [
  // ---- Medium, through its official RSS feeds ----
  (u) => import("./webrescue.js").then((m) => m.medium(u)),
  // ---- GitHub gists ----
  async (u, o) => {
    if (u.hostname !== "gist.github.com") return null; const m = u.pathname.match(/^\/(?:[\w-]+\/)?([0-9a-f]{8,})/); if (!m) return null;
    const g = await api(`https://api.github.com/gists/${m[1]}`);
    const files = Object.values(g.files || {});
    const body = `<h1>${esc(g.description || files[0]?.filename || "Gist")}</h1><div class="meta">${esc(g.owner?.login || "anonymous")} · ${esc(when(g.created_at))} · ${files.length} file${files.length === 1 ? "" : "s"}</div>${files.map((f) => `<h2>${esc(f.filename)}</h2>${/markdown/i.test(f.language || "") && o.markdown ? o.markdown(f.content || "") : codeBlock(f.content || "")}`).join("")}`;
    return { html: doc(g.description || "Gist", body, "Shown from the GitHub API."), url: u.href };
  },
  // ---- GitHub files: rendered Markdown, or code with line numbers ----
  async (u, o) => {
    if (u.hostname.replace(/^www\./, "") !== "github.com") return null; const m = u.pathname.match(/^\/([\w.-]+)\/([\w.-]+)\/blob\/(.+)$/); if (!m) return null;
    const raw = `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3]}`, j = await get(raw), text = j.text ?? "";
    if (j.status >= 400 || (!j.text && !j.html)) return null;
    const name = m[3].split("/").pop(), isMd = /\.(md|markdown)$/i.test(name);
    const body = `<div class="meta"><a href="https://github.com/${esc(m[1])}/${esc(m[2])}">${esc(m[1])}/${esc(m[2])}</a> · ${esc(m[3])} · <a href="${esc(raw)}">raw</a></div>${isMd && o.markdown ? o.markdown(text.slice(0, 200000)) : codeBlock(text || j.html || "")}`;
    return { html: doc(name, body, "Shown from GitHub's raw file."), url: u.href };
  },
  // ---- Discourse forums (any site): /t/slug/123 ----
  async (u) => {
    const m = u.pathname.match(/^\/t\/(?:[^/]+\/)?(\d+)(?:\/\d+)?\/?$/); if (!m) return null;
    const t = await api(`${u.origin}/t/${m[1]}.json`); if (!t.post_stream?.posts) return null;
    const av = (p) => { if (!p.avatar_template) return ""; try { return `<img class="av" src="${esc(new URL(p.avatar_template.replace("{size}", "48"), u.origin).href)}" alt="" referrerpolicy="no-referrer">`; } catch { return ""; } };
    const fix = (h) => h.replace(/(src|href)="\/(?!\/)/g, `$1="${u.origin}/`);
    const body = `<h1>${esc(t.title)}</h1><div class="meta">${t.posts_count} posts · ${t.views?.toLocaleString?.() || ""} views · ${esc(when(t.created_at))}</div><div>${(t.tags || []).map((x) => `<span class="tag">${esc(typeof x === "string" ? x : x.name)}</span>`).join("")}</div>${t.post_stream.posts.map((p) => `<div class="post"><div class="meta">${av(p)}<b>${esc(p.name || p.username)}</b> @${esc(p.username)} · ${esc(when(p.created_at))}${p.reply_count ? ` · ${p.reply_count} replies` : ""}</div>${fix(p.cooked || "")}</div>`).join("")}${t.posts_count > t.post_stream.posts.length ? `<p class="meta">Showing the first ${t.post_stream.posts.length} of ${t.posts_count} posts. <a href="${esc(u.origin)}/t/${m[1]}/${t.post_stream.posts.length + 1}">Read on</a></p>` : ""}`;
    return { html: doc(t.title, body, "Shown from the forum's own JSON (Discourse)."), url: u.href };
  },
  // ---- Google Docs, Sheets and Slides shared publicly ----
  async (u) => {
    if (u.hostname !== "docs.google.com") return null; const m = u.pathname.match(/^\/(document|spreadsheets|presentation)\/d\/([\w-]{20,})/); if (!m) return null;
    const [, kind, id] = m;
    if (kind === "document") {
      const j = await get(`https://docs.google.com/document/d/${id}/export?format=html`); if (!j.html || j.status >= 400 || /accounts\.google\.com|ServiceLogin/.test(j.url || "")) return null;
      return { html: j.html, url: u.href };
    }
    if (kind === "spreadsheets") {
      const gid = u.hash.match(/gid=(\d+)/)?.[1] || u.searchParams.get("gid") || "0";
      const j = await get(`https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${gid}`); const text = j.text || ""; if (!text || j.status >= 400 || /^\s*</.test(text)) return null;
      const rows = csvRows(text).slice(0, 2000);
      const body = `<h1>Spreadsheet</h1><div class="meta">${rows.length} rows · sheet ${esc(gid)}</div><table>${rows.map((r, i) => `<tr>${r.map((c) => (i === 0 ? `<th>${esc(c)}</th>` : `<td>${esc(c)}</td>`)).join("")}</tr>`).join("")}</table>`;
      return { html: doc("Google Sheet", body, "Shown from the sheet's public CSV export. Only sheets shared with anyone who has the link can be read."), url: u.href };
    }
    const pdf = `https://docs.google.com/presentation/d/${id}/export/pdf`;
    return { html: doc("Google Slides", `<h1>Google Slides presentation</h1><p>Slides need Google's own scripts to play. Open the PDF version to read them here, or add it to your library.</p><p><a href="${esc(pdf)}">Open the slides as a PDF</a></p>`, "Only presentations shared with anyone who has the link can be opened."), url: u.href };
  },
  // ---- Mastodon profiles (any server): /@user ----
  async (u) => {
    const m = u.pathname.match(/^\/@([\w.]+)\/?$/); if (!m || /(^|\.)(medium\.com|youtube\.com|tiktok\.com|threads\.net)$/.test(u.hostname)) return null;
    const a = await api(`${u.origin}/api/v1/accounts/lookup?acct=${encodeURIComponent(m[1])}`); if (!a.id) return null;
    const st = await api(`${u.origin}/api/v1/accounts/${a.id}/statuses?limit=30&exclude_replies=true`).catch(() => []);
    const body = `<h1>${esc(a.display_name || a.username)}</h1><div class="meta">@${esc(a.acct)}@${esc(u.hostname)} · ${(a.followers_count || 0).toLocaleString()} followers · ${(a.statuses_count || 0).toLocaleString()} posts</div>${a.avatar ? `<p><img src="${esc(a.avatar)}" alt="" style="width:96px;border-radius:12px"></p>` : ""}<div>${a.note || ""}</div>${st.map((s) => { const x = s.reblog || s; return `<div class="post"><div class="meta">${s.reblog ? `↻ ${esc(x.account.acct)} · ` : ""}${esc(when(x.created_at))} · ♥ ${x.favourites_count} · <a href="${esc(x.url || "")}">open</a></div>${x.spoiler_text ? `<p><i>${esc(x.spoiler_text)}</i></p>` : ""}${x.content || ""}${(x.media_attachments || []).filter((y) => y.type === "image").map((y) => `<img src="${esc(y.preview_url || y.url)}" alt="${esc(y.description || "")}">`).join("")}</div>`; }).join("")}`;
    return { html: doc(a.display_name || a.username, body, "Shown from the Mastodon server's public API."), url: u.href };
  },
  // ---- Telegram public channels: t.me/name shows Telegram's own web preview ----
  async (u) => {
    if (u.hostname !== "t.me" && u.hostname !== "telegram.me") return null; const m = u.pathname.match(/^\/(?:s\/)?([A-Za-z]\w{3,})\/?(\d+)?$/); if (!m || /^(joinchat|addstickers|share|proxy|socks|iv)$/i.test(m[1])) return null;
    const j = await get(`https://t.me/s/${m[1]}${m[2] ? "/" + m[2] : ""}`); if (!j.html || !/tgme_widget_message/.test(j.html)) return null;
    const d = new DOMParser().parseFromString(j.html, "text/html");
    d.querySelectorAll("script,iframe,object,embed").forEach((n) => n.remove());
    d.querySelectorAll("*").forEach((el) => { for (const a of [...el.attributes]) if (/^on/i.test(a.name)) el.removeAttribute(a.name); });
    return { html: d.documentElement.outerHTML, url: j.url || u.href };
  },
  // ---- YouTube playlists ----
  async (u) => {
    if (!/(^|\.)youtube\.com$/.test(u.hostname) || u.pathname !== "/playlist") return null; const list = u.searchParams.get("list"); if (!list) return null;
    const o = await api(`https://www.youtube.com/oembed?url=${encodeURIComponent("https://www.youtube.com/playlist?list=" + list)}&format=json`);
    const body = `<h1>${esc(o.title)}</h1><div class="meta">${esc(o.author_name || "")} · playlist</div><iframe src="https://www.youtube-nocookie.com/embed/videoseries?list=${esc(list)}" title="${esc(o.title)}" width="560" height="315"></iframe>`;
    return { html: doc(o.title, body, "YouTube's pages need their scripts, so this is the playlist's open details with a player."), url: u.href };
  },
  // ---- Flickr photos ----
  async (u) => {
    if (!/(^|\.)flickr\.com$/.test(u.hostname) || !/^\/photos\/[^/]+\/\d+/.test(u.pathname)) return null;
    const o = await api(`https://www.flickr.com/services/oembed?url=${encodeURIComponent(u.href)}&format=json&maxwidth=1600`); if (!o.url && !o.thumbnail_url) return null;
    const body = `<h1>${esc(o.title || "Photo")}</h1><div class="meta">${o.author_url ? `<a href="${esc(o.author_url)}">${esc(o.author_name)}</a>` : esc(o.author_name || "")}${o.license ? " · " + esc(o.license) : ""}</div><p><img src="${esc(o.url || o.thumbnail_url)}" alt="${esc(o.title || "")}"></p>`;
    return { html: doc(o.title || "Flickr photo", body, "Shown from Flickr's open oEmbed details."), url: u.href };
  },
  // ---- Fandom wikis, through each wiki's own MediaWiki API ----
  async (u) => {
    const sub = u.hostname.match(/^([\w-]+)\.fandom\.com$/)?.[1]; if (!sub) return null; const m = u.pathname.match(/^(\/[a-z-]{2,5})?\/wiki\/(.+)$/); if (!m) return null;
    const lang = m[1] || "", title = (() => { try { return decodeURIComponent(m[2]); } catch { return m[2]; } })();
    // Long articles are fetched a section at a time, so no single reply is too big.
    const base = `https://${sub}.fandom.com${lang}/api.php?action=parse&page=${encodeURIComponent(title)}&format=json&redirects=1&disableeditsection=1`;
    const meta = await api(base + "&prop=sections|displaytitle"); if (!meta.parse) return null;
    const secs = ["0", ...(meta.parse.sections || []).filter((x) => x.level === "2" && /^\d+$/.test(x.index)).map((x) => x.index)].slice(0, 40);
    const parts = [];
    for (let i = 0; i < secs.length; i += 6) parts.push(...(await Promise.all(secs.slice(i, i + 6).map((n) => api(base + "&prop=text&section=" + n).then((x) => x.parse?.text?.["*"] || "").catch(() => "")))));
    const html = parts.join(""); if (!html) return null;
    const j = meta;
    const cleaned = html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/(href)="\/wiki\//g, `$1="https://${sub}.fandom.com${lang}/wiki/`).replace(/data-src="/g, 'src="');
    return { html: doc((j.parse.displaytitle || title).replace(/<[^>]+>/g, ""), `<h1>${j.parse.displaytitle || esc(title)}</h1>${cleaned}`, `Shown from ${sub}.fandom.com's own MediaWiki API. Text is CC BY-SA.`), url: u.href };
  },
];

return { adapters };
})();

const __WA3 = (() => {
// Kitsune Browser, v115: adapters for AniList, IMDb, Substack, Tumblr, YouTube channels, Apple Podcasts and Google News.
// AniList's API only takes POST requests, so those go through the browser's request relay.

const get = async (url) => { const r = await fetch("/api/browse?url=" + encodeURIComponent(url)); if (!r.ok) throw new Error(r.status); return r.json(); };
const json = async (url) => { const j = await get(url); if (!j.text || (j.status && j.status >= 400)) throw new Error("bad"); return JSON.parse(j.text); };
const when = (s) => { const d = new Date(typeof s === "number" ? s : s); return isNaN(d) ? "" : d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }); };
const CSS = `<style>body{font:17px/1.65 Georgia,serif;max-width:48rem;margin:0 auto;padding:20px 18px 60px}h1{font-size:1.5em;line-height:1.25}.meta{font:14px system-ui,sans-serif;opacity:.7;margin:.3em 0 1em}.tag{display:inline-block;font:12px system-ui,sans-serif;padding:2px 8px;margin:0 4px 4px 0;border:1px solid #8886;border-radius:99px}.card{padding:12px 0;border-bottom:1px solid #8884;display:flex;gap:12px}.card img{width:96px;height:auto;align-self:flex-start;border-radius:6px}img{max-width:100%;height:auto}.note{font:13px system-ui,sans-serif;opacity:.6;margin-top:36px}table{border-collapse:collapse;font:14px system-ui,sans-serif}td,th{padding:4px 10px;border-bottom:1px solid #8884;text-align:left}</style>`;
const doc = (title, body, note) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title>${CSS}</head><body>${body}<p class="note">${esc(note)}</p></body></html>`;

async function gql(url, query, variables) {
  const h = btoa(JSON.stringify({ "content-type": "application/json", accept: "application/json" }));
  const r = await fetch("/api/browse/raw?url=" + encodeURIComponent(url), { method: "POST", headers: { "content-type": "application/json", "x-kb-req-headers": h }, body: JSON.stringify({ query, variables }) });
  if (!r.ok) throw new Error(r.status); const j = await r.json(); return j.data ?? JSON.parse(j.text || "{}").data;
}

const adapters = [
  // ---- AniList anime and manga ----
  async (u) => {
    if (u.hostname !== "anilist.co") return null; const m = u.pathname.match(/^\/(anime|manga)\/(\d+)/); if (!m) return null;
    const d = await gql("https://graphql.anilist.co", `query($id:Int,$t:MediaType){Media(id:$id,type:$t){title{romaji english native}description(asHtml:true)format status season seasonYear startDate{year month day}episodes chapters volumes duration averageScore popularity genres tags{name rank isMediaSpoiler}coverImage{extraLarge large color}bannerImage studios(isMain:true){nodes{name}}staff(perPage:6,sort:RELEVANCE){edges{role node{name{full}}}}characters(perPage:10,sort:ROLE){edges{role node{name{full} image{medium}}}}relations{edges{relationType node{id type title{romaji} coverImage{medium}}}}recommendations(perPage:6,sort:RATING_DESC){nodes{mediaRecommendation{id type title{romaji}}}}externalLinks{site url}trailer{id site}}}`, { id: +m[2], t: m[1].toUpperCase() });
    const x = d?.Media; if (!x) return null; const t = x.title.english || x.title.romaji;
    const body = `<h1>${esc(t)}</h1><div class="meta">${esc(x.title.romaji)}${x.title.native ? " · " + esc(x.title.native) : ""}<br>${esc(x.format || "")} · ${esc(x.status || "")} · ${x.seasonYear || x.startDate?.year || ""}${x.episodes ? " · " + x.episodes + " episodes" : ""}${x.chapters ? " · " + x.chapters + " chapters" : ""}${x.volumes ? " · " + x.volumes + " volumes" : ""}${x.averageScore ? " · " + x.averageScore + "% score" : ""}</div>${x.coverImage?.extraLarge ? `<p><img src="${esc(x.coverImage.extraLarge)}" alt="" style="max-height:340px"></p>` : ""}<p>${(x.genres || []).map((g) => `<span class="tag">${esc(g)}</span>`).join("")}</p>${x.description || ""}
      ${x.studios?.nodes?.length ? `<p><b>Studio:</b> ${x.studios.nodes.map((s) => esc(s.name)).join(", ")}</p>` : ""}${x.staff?.edges?.length ? `<p><b>Staff:</b> ${x.staff.edges.map((e) => `${esc(e.node.name.full)} (${esc(e.role)})`).join(", ")}</p>` : ""}
      ${x.characters?.edges?.length ? `<h2>Characters</h2>${x.characters.edges.map((e) => `<div class="card">${e.node.image?.medium ? `<img src="${esc(e.node.image.medium)}" alt="" style="width:56px">` : ""}<div><b>${esc(e.node.name.full)}</b><br><span class="meta">${esc(e.role)}</span></div></div>`).join("")}` : ""}
      ${x.relations?.edges?.length ? `<h2>Related</h2>${x.relations.edges.map((e) => `<p><a href="https://anilist.co/${e.node.type.toLowerCase()}/${e.node.id}">${esc(e.node.title.romaji)}</a> <span class="meta">${esc(e.relationType.replace(/_/g, " ").toLowerCase())}</span></p>`).join("")}` : ""}
      ${x.recommendations?.nodes?.length ? `<h2>If you liked this</h2>${x.recommendations.nodes.filter((n) => n.mediaRecommendation).map((n) => `<p><a href="https://anilist.co/${n.mediaRecommendation.type.toLowerCase()}/${n.mediaRecommendation.id}">${esc(n.mediaRecommendation.title.romaji)}</a></p>`).join("")}` : ""}
      ${x.trailer?.site === "youtube" ? `<p><a href="https://www.youtube.com/watch?v=${esc(x.trailer.id)}">Trailer</a></p>` : ""}${x.externalLinks?.length ? `<p>${x.externalLinks.slice(0, 12).map((l) => `<a class="tag" href="${esc(l.url)}">${esc(l.site)}</a>`).join("")}</p>` : ""}`;
    return { html: doc(t, body, "Shown from AniList's open GraphQL API."), url: u.href };
  },
  // ---- IMDb titles and people (through IMDb's suggestion data) ----
  async (u) => {
    if (u.hostname.replace(/^(www|m)\./, "") !== "imdb.com") return null; const m = u.pathname.match(/^\/(title|name)\/((?:tt|nm)\d+)/); if (!m) return null;
    const j = await json(`https://v2.sg.media-imdb.com/suggestion/${m[2][0]}/${m[2]}.json`), x = (j.d || []).find((e) => e.id === m[2]); if (!x) return null;
    const body = `<h1>${esc(x.l)}</h1><div class="meta">${esc(x.q || x.qid || "")}${x.y ? " · " + x.y : ""}${x.rank ? " · IMDb rank " + x.rank.toLocaleString() : ""}${x.s ? "<br>" + esc(x.s) : ""}</div>${x.i?.imageUrl ? `<p><img src="${esc(x.i.imageUrl)}" alt="" style="max-height:420px"></p>` : ""}${(x.v || []).slice(0, 4).map((v) => `<p><b>${esc(v.l)}</b> ${v.s ? esc(v.s) : ""}</p>`).join("")}<p><a href="https://www.imdb.com/${m[1]}/${m[2]}/fullcredits">Full credits</a> · <a href="https://www.imdb.com/${m[1]}/${m[2]}/reviews">Reviews</a></p>`;
    return { html: doc(x.l, body, "IMDb doesn't let apps read its pages, so this is the brief public listing data: title, year, rank and top cast. Open the page in your own browser for everything else."), url: u.href };
  },
  // ---- Substack posts ----
  async (u) => {
    const m = u.pathname.match(/^\/p\/([\w-]+)\/?$/); if (!m || !/(^|\.)substack\.com$/.test(u.hostname)) return null;
    const p = await json(`${u.origin}/api/v1/posts/${m[1]}`); if (!p.body_html) return null;
    const body = `<h1>${esc(p.title)}</h1>${p.subtitle ? `<p class="meta" style="font-size:16px">${esc(p.subtitle)}</p>` : ""}<div class="meta">${esc((p.publishedBylines || []).map((b) => b.name).join(", "))} · ${esc(when(p.post_date))}${p.reading_time_minutes ? ` · ${p.reading_time_minutes} min` : ""}${p.audience && p.audience !== "everyone" ? " · paid post (only the free part is shown)" : ""}</div>${p.cover_image ? `<p><img src="${esc(p.cover_image)}" alt=""></p>` : ""}${p.body_html}`;
    return { html: doc(p.title, body, "Shown from Substack's public post data."), url: u.href };
  },
  // ---- Tumblr blogs, through their RSS ----
  async (u) => {
    const sub = u.hostname.match(/^([\w-]+)\.tumblr\.com$/)?.[1]; if (!sub || sub === "www" || sub === "api") return null;
    const F = await import("./feedlib.js"), f = await F.loadFeed(`https://${sub}.tumblr.com/rss`);
    const body = `<h1>${esc(f.title || sub)}</h1>${f.items.slice(0, 30).map((i) => `<div style="padding:14px 0;border-bottom:1px solid #8884"><div class="meta">${esc(i.title)} · <a href="${esc(i.link)}">${esc(when(i.date))}</a></div>${F.clean(i.html, i.link)}</div>`).join("")}`;
    return { html: doc(f.title || sub, body, "Shown from the blog's public RSS feed."), url: u.href };
  },
  // ---- YouTube channels: recent videos from the channel's own feed ----
  async (u) => {
    if (!/(^|\.)youtube\.com$/.test(u.hostname) || !/^\/(@[\w.-]+|channel\/UC[\w-]+|c\/[\w.-]+|user\/[\w.-]+)\/?(videos)?$/.test(u.pathname)) return null;
    let id = u.pathname.match(/\/channel\/(UC[\w-]+)/)?.[1];
    if (!id) { const j = await get(u.origin + u.pathname); id = (j.html || "").match(/"(?:channelId|externalId|browseId)":"(UC[\w-]{20,})"/)?.[1] || (j.html || "").match(/channel_id=(UC[\w-]{20,})/)?.[1]; }
    if (!id) return null;
    const F = await import("./feedlib.js"), f = await F.loadFeed(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`);
    const body = `<h1>${esc(f.title)}</h1><div class="meta">Latest videos · <a href="https://www.youtube.com/channel/${esc(id)}">channel</a></div>${f.items.map((i) => { const vid = (i.link.match(/v=([\w-]{6,})/) || [])[1]; return `<div class="card">${vid ? `<img src="https://i.ytimg.com/vi/${esc(vid)}/mqdefault.jpg" alt="" style="width:160px">` : ""}<div><a href="${esc(i.link)}"><b>${esc(i.title)}</b></a><div class="meta">${esc(when(i.date))}</div></div></div>`; }).join("")}`;
    return { html: doc(f.title, body, "Shown from the channel's public video feed."), url: u.href };
  },
  // ---- Apple Podcasts shows ----
  async (u) => {
    if (u.hostname !== "podcasts.apple.com") return null; const id = u.pathname.match(/\/id(\d+)/)?.[1]; if (!id) return null;
    const r = (await json(`https://itunes.apple.com/lookup?id=${id}&entity=podcast`)).results?.[0]; if (!r?.feedUrl) return null;
    const F = await import("./feedlib.js"), f = await F.loadFeed(r.feedUrl);
    const body = `<h1>${esc(r.collectionName)}</h1><div class="meta">${esc(r.artistName)} · ${esc((r.genres || []).join(", "))}</div>${r.artworkUrl600 ? `<p><img src="${esc(r.artworkUrl600)}" alt="" style="width:160px;border-radius:12px"></p>` : ""}<p><a href="#feeds/add/${encodeURIComponent(r.feedUrl)}">Follow in Feeds</a> · <a href="${esc(r.feedUrl)}">feed address</a></p>${f.items.slice(0, 40).map((i) => `<div style="padding:12px 0;border-bottom:1px solid #8884"><b>${esc(i.title)}</b><div class="meta">${esc(when(i.date))}</div>${i.media?.url ? `<audio controls preload="none" src="${esc(i.media.url)}" style="width:100%"></audio>` : ""}<div>${F.clean((i.html || "").slice(0, 1200), i.link || "")}</div></div>`).join("")}`;
    return { html: doc(r.collectionName, body, "Shown from the show's own public feed, found through Apple's lookup."), url: u.href };
  },
  // ---- Google News headlines ----
  async (u) => {
    if (u.hostname !== "news.google.com" || !/^\/(home|topics\/.*|foryou|$)/.test(u.pathname)) return null;
    const F = await import("./feedlib.js"), lang = u.searchParams.get("hl") || "en-US", gl = u.searchParams.get("gl") || lang.split("-")[1] || "US", ceid = u.searchParams.get("ceid") || `${gl}:${lang.split("-")[0]}`;
    const topic = u.pathname.match(/^\/topics\/([\w-]+)/)?.[1], f = await F.loadFeed(`https://news.google.com/rss${topic ? "/topics/" + topic : ""}?hl=${lang}&gl=${gl}&ceid=${ceid}`);
    const body = `<h1>${esc(f.title || "Google News")}</h1>${f.items.slice(0, 50).map((i) => `<div style="padding:10px 0;border-bottom:1px solid #8884"><a href="${esc(i.link)}"><b>${esc(i.title.replace(/ - [^-]+$/, ""))}</b></a><div class="meta">${esc(i.title.match(/ - ([^-]+)$/)?.[1] || "")} · ${esc(when(i.date))}</div></div>`).join("")}`;
    return { html: doc(f.title || "Google News", body, "Headlines from Google News' public feed. Links go through Google's redirect."), url: u.href };
  },
];

return { adapters };
})();

const __WA4 = (() => {
// Kitsune Browser, v140: the biggest set of site adapters yet. Each one reads the site's own open, public API
// (the same data the site's app uses, with no sign-in) and lays it out as a clean page, for sites whose pages are
// built entirely in JavaScript or don't let apps read them.
// Manga and anime: MangaUpdates, Bangumi, Shikimori, pixiv (artworks, novels, artists).
// Social and writing: Lemmy, Misskey, Telegraph. Video and music: PeerTube, Dailymotion, Deezer, Mixcloud, Apple Music.
// Research: bioRxiv and medRxiv, ORCID, Zenodo. Code: crates.io, Bitbucket. Games and hobbies: Lichess, Chess.com,
// Scratch, Discogs. Reference: Sefaria, OpenStreetMap, Pinterest pins.

const get = async (url) => { const r = await fetch("/api/browse?url=" + encodeURIComponent(url)); if (!r.ok) throw new Error(r.status); return r.json(); };
const json = async (url) => { const j = await get(url); if (!j.text || (j.status && j.status >= 400)) throw new Error("bad"); return JSON.parse(j.text); };
const text = async (url) => { const j = await get(url); if (j.status && j.status >= 400) throw new Error("bad"); return j.text || j.html || ""; };
const xml = async (url) => new DOMParser().parseFromString(await text(url), "application/xml");
async function post(url, body) {
  const h = btoa(JSON.stringify({ "content-type": "application/json", accept: "application/json" }));
  const r = await fetch("/api/browse/raw?url=" + encodeURIComponent(url), { method: "POST", headers: { "content-type": "application/json", "x-kb-req-headers": h }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(r.status); const j = await r.json(); return j && typeof j.text === "string" && "ctype" in j && "url" in j ? JSON.parse(j.text) : j; // the relay hands back the body itself, or (for some replies) wrapped
}
const when = (s) => { if (s == null || s === "") return ""; const d = new Date(typeof s === "number" && s < 1e12 ? s * 1000 : s); return isNaN(d) ? String(s) : d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }); };
const num = (n) => (n == null ? "" : Number(n).toLocaleString());
const dur = (s) => { s = Math.round(+s || 0); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0"); };
const para = (s) => esc(s || "").split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");
const tags = (list) => (list || []).filter(Boolean).map((t) => `<span class="tag">${esc(t)}</span>`).join("");
const proxImg = (src, ref) => location.origin + "/api/browse/img?url=" + encodeURIComponent(src) + (ref ? "&ref=" + encodeURIComponent(ref) : "");
const CSS = `<style>body{font:17px/1.65 Georgia,serif;max-width:48rem;margin:0 auto;padding:20px 18px 60px}h1{font-size:1.5em;line-height:1.25}.meta{font:14px system-ui,sans-serif;opacity:.7;margin:.3em 0 1em}.tag{display:inline-block;font:12px system-ui,sans-serif;padding:2px 8px;margin:0 4px 4px 0;border:1px solid #8886;border-radius:99px}.card{padding:12px 0;border-bottom:1px solid #8884;display:flex;gap:12px}.card img{width:80px;height:auto;align-self:flex-start;border-radius:6px}.cmt{margin:10px 0 10px 0;padding-left:12px;border-left:2px solid #8885}img{max-width:100%;height:auto}.note{font:13px system-ui,sans-serif;opacity:.6;margin-top:36px}table{border-collapse:collapse;font:14px system-ui,sans-serif}td,th{padding:4px 10px;border-bottom:1px solid #8884;text-align:left;vertical-align:top}pre{overflow:auto;padding:10px;background:#8881;border-radius:6px;white-space:pre-wrap}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.grid a{font:13px system-ui,sans-serif;text-decoration:none}.he{direction:rtl;font-size:1.15em}</style>`;
const doc = (title, body, note) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title>${CSS}</head><body>${body}<p class="note">${esc(note)}</p></body></html>`;
const out = (u, title, body, note) => ({ html: doc(title, body, note), url: u.href });
const host = (u) => u.hostname.replace(/^(www|m|mobile)\./, "");

const LEMMY = /^(lemmy\.(world|ml|ca|zip|today|blahaj\.zone|dbzer0\.com|sdf\.org|one|eco\.br|nz)|sh\.itjust\.works|programming\.dev|feddit\.(de|org|nl|uk|it|dk)|lemm\.ee|beehaw\.org|sopuli\.xyz|discuss\.tchncs\.de|lemmy\.[a-z0-9.-]+|slrpnk\.net|aussie\.zone|midwest\.social|startrek\.website|infosec\.pub|reddthat\.com|hexbear\.net|lemmygrad\.ml|ttrpg\.network|jlai\.lu|szmer\.info)$/;
const PEERTUBE = /^(framatube\.org|tilvids\.com|peertube\.[a-z0-9.-]+|[a-z0-9-]*tube\.[a-z0-9.-]+|video\.[a-z0-9.-]+|videos\.[a-z0-9.-]+|diode\.zone|kolektiva\.media|spectra\.video|makertube\.net|fedi\.video|tube\.tchncs\.de)$/;
const MISSKEY = /^(misskey\.(io|design|art|cloud|social|backspace\.fm|gg)|[a-z0-9-]+\.misskey\.[a-z.]+|sharkey\.[a-z0-9.-]+|calckey\.[a-z0-9.-]+|firefish\.[a-z0-9.-]+|misskey\.[a-z0-9.-]+)$/;

const adapters = [
  // ---- MangaUpdates series (www.mangaupdates.com/series/<base-36 id>/<slug>) ----
  async (u) => {
    if (host(u) !== "mangaupdates.com") return null; const m = u.pathname.match(/^\/series\/([a-z0-9]+)/i); if (!m) return null;
    const id = /^\d{9,}$/.test(m[1]) ? m[1] : parseInt(m[1], 36); const x = await json(`https://api.mangaupdates.com/v1/series/${id}`); if (!x?.title) return null;
    const body = `<h1>${esc(x.title)}</h1><div class="meta">${esc(x.type || "")} · ${esc(x.year || "")}${x.status ? " · " + esc(x.status.replace(/\n/g, " ")) : ""}${x.bayesian_rating ? ` · rated ${x.bayesian_rating} by ${num(x.rating_votes)} readers` : ""}${x.completed ? " · complete" : ""}${x.licensed ? " · licensed in English" : ""}</div>
      ${x.image?.url?.original ? `<p><img src="${esc(x.image.url.original)}" alt="" style="max-height:360px"></p>` : ""}<p>${tags((x.genres || []).map((g) => g.genre))}</p>${x.description ? `<div>${x.description}</div>` : ""}
      ${x.associated?.length ? `<p><b>Also known as:</b> ${x.associated.slice(0, 10).map((a) => esc(a.title)).join(" · ")}</p>` : ""}
      ${x.authors?.length ? `<p><b>Story and art:</b> ${x.authors.map((a) => `${esc(a.name)} <span class="meta">(${esc(a.type)})</span>`).join(", ")}</p>` : ""}
      ${x.publishers?.length ? `<p><b>Publishers:</b> ${x.publishers.map((p) => `${esc(p.publisher_name)} <span class="meta">(${esc(p.type)})</span>`).join(", ")}</p>` : ""}
      ${x.publications?.length ? `<p><b>Serialised in:</b> ${x.publications.map((p) => esc(p.publication_name)).join(", ")}</p>` : ""}
      ${x.latest_chapter ? `<p><b>Latest chapter:</b> ${esc(x.latest_chapter)}</p>` : ""}
      ${x.categories?.length ? `<h2>Tags</h2><p>${tags(x.categories.sort((a, b) => b.votes - a.votes).slice(0, 30).map((c) => c.category))}</p>` : ""}
      ${x.recommendations?.length ? `<h2>Readers also like</h2>${x.recommendations.slice(0, 10).map((r) => `<p><a href="https://www.mangaupdates.com/series/${Number(r.series_id).toString(36)}">${esc(r.series_name)}</a></p>`).join("")}` : ""}
      ${x.anime?.start ? `<p><b>Anime:</b> ${esc(x.anime.start)} ${esc(x.anime.end || "")}</p>` : ""}`;
    return out(u, x.title, body, "Shown from MangaUpdates' open API.");
  },
  // ---- Bangumi subjects (bgm.tv / bangumi.tv / chii.in) ----
  async (u) => {
    if (!/^(bgm\.tv|bangumi\.tv|chii\.in)$/.test(host(u))) return null; const m = u.pathname.match(/^\/subject\/(\d+)\/?$/); if (!m) return null;
    const x = await json(`https://api.bgm.tv/v0/subjects/${m[1]}`); if (!x?.name) return null;
    const chars = await json(`https://api.bgm.tv/v0/subjects/${m[1]}/characters`).catch(() => []);
    const t = x.name_cn || x.name, TYPE = { 1: "Book", 2: "Anime", 3: "Music", 4: "Game", 6: "Live action" };
    const body = `<h1>${esc(t)}</h1><div class="meta">${x.name_cn ? esc(x.name) + " · " : ""}${TYPE[x.type] || ""} · ${esc(x.platform || "")} · ${esc(x.date || "")}${x.rating?.score ? ` · ${x.rating.score}/10 from ${num(x.rating.total)} ratings${x.rating.rank ? ", rank " + x.rating.rank : ""}` : ""}${x.eps ? " · " + x.eps + " episodes" : ""}${x.volumes ? " · " + x.volumes + " volumes" : ""}</div>
      ${x.images?.large ? `<p><img src="${esc(x.images.large)}" alt="" style="max-height:380px"></p>` : ""}<p>${tags((x.tags || []).slice(0, 16).map((g) => g.name))}</p>${para(x.summary)}
      ${x.infobox?.length ? `<table>${x.infobox.slice(0, 24).map((r) => `<tr><th>${esc(r.key)}</th><td>${esc(Array.isArray(r.value) ? r.value.map((v) => v.v || v).join(", ") : r.value)}</td></tr>`).join("")}</table>` : ""}
      ${Array.isArray(chars) && chars.length ? `<h2>Characters</h2>${chars.slice(0, 14).map((c) => `<div class="card">${c.images?.grid ? `<img src="${esc(c.images.grid)}" alt="" style="width:48px">` : ""}<div><b>${esc(c.name)}</b><br><span class="meta">${esc(c.relation || "")}${c.actors?.length ? " · " + c.actors.map((a) => esc(a.name)).join(", ") : ""}</span></div></div>`).join("")}` : ""}`;
    return out(u, t, body, "Shown from Bangumi's open API.");
  },
  // ---- Shikimori anime, manga and light novels ----
  async (u) => {
    if (!/^shikimori\.(one|me|org|io)$/.test(host(u))) return null; const m = u.pathname.match(/^\/(animes|mangas|ranobe)\/[a-z]*(\d+)/); if (!m) return null;
    const base = `https://shikimori.one/api/${m[1]}/${m[2]}`, x = await json(base); if (!x?.name) return null;
    const t = x.english?.[0] || x.name, img = x.image?.original ? "https://shikimori.one" + x.image.original : "";
    const body = `<h1>${esc(t)}</h1><div class="meta">${esc([x.russian, x.japanese?.[0]].filter(Boolean).join(" · "))}<br>${esc(x.kind || "")} · ${esc(x.status || "")} · ${esc(x.aired_on || "")}${x.episodes ? " · " + x.episodes + " episodes" : ""}${x.volumes ? " · " + x.volumes + " volumes" : ""}${x.chapters ? " · " + x.chapters + " chapters" : ""}${x.score && x.score !== "0.0" ? " · " + x.score + "/10" : ""}</div>
      ${img ? `<p><img src="${esc(img)}" alt="" style="max-height:360px"></p>` : ""}<p>${tags((x.genres || []).map((g) => g.name))}</p>${x.description_html || para(x.description)}
      ${x.studios?.length ? `<p><b>Studio:</b> ${x.studios.map((s) => esc(s.name)).join(", ")}</p>` : ""}${x.publishers?.length ? `<p><b>Publisher:</b> ${x.publishers.map((s) => esc(s.name)).join(", ")}</p>` : ""}
      ${x.videos?.length ? `<h2>Videos</h2>${x.videos.slice(0, 6).map((v) => `<p><a href="${esc(v.url)}">${esc(v.name || v.kind)}</a></p>`).join("")}` : ""}`;
    return out(u, t, body, "Shown from Shikimori's open API.");
  },
  // ---- pixiv artworks: every page of the work, through the image relay (pixiv's pictures need a pixiv referrer) ----
  async (u) => {
    if (host(u) !== "pixiv.net") return null; const m = u.pathname.match(/^(?:\/[a-z]{2})?\/artworks\/(\d+)/); if (!m) return null;
    const j = await json(`https://www.pixiv.net/ajax/illust/${m[1]}`), x = j?.body; if (!x || j.error) return null;
    if (x.xRestrict) return out(u, x.title || "pixiv", `<h1>${esc(x.title)}</h1><p>This work is marked for adults only, so it can only be viewed on pixiv itself, signed in.</p>`, "pixiv");
    const pages = x.pageCount > 1 ? ((await json(`https://www.pixiv.net/ajax/illust/${m[1]}/pages`).catch(() => null))?.body || []).map((p) => p.urls.regular || p.urls.original) : [x.urls?.regular || x.urls?.original];
    const body = `<h1>${esc(x.title)}</h1><div class="meta"><a href="https://www.pixiv.net/users/${esc(x.userId)}">${esc(x.userName)}</a> · ${esc(when(x.createDate))} · ${num(x.viewCount)} views · ${num(x.likeCount)} likes · ${num(x.bookmarkCount)} bookmarks${x.pageCount > 1 ? " · " + x.pageCount + " pages" : ""}</div>
      <p>${tags((x.tags?.tags || []).map((t) => t.translation?.en ? `${t.tag} (${t.translation.en})` : t.tag))}</p>${x.description ? `<div>${x.description}</div>` : ""}
      ${pages.filter(Boolean).map((s, k) => `<p><img src="${esc(proxImg(s, "https://www.pixiv.net/"))}" alt="Page ${k + 1}" loading="lazy"></p>`).join("")}`;
    return out(u, x.title, body, "Shown from pixiv's public work data. Pictures are relayed because pixiv only shows them to its own pages.");
  },
  // ---- pixiv novels: the whole text, chapter breaks and all ----
  async (u) => {
    if (host(u) !== "pixiv.net") return null; const id = u.pathname === "/novel/show.php" ? u.searchParams.get("id") : (u.pathname.match(/^(?:\/[a-z]{2})?\/novel\/(\d+)/) || [])[1]; if (!id || !/^\d+$/.test(id)) return null;
    const j = await json(`https://www.pixiv.net/ajax/novel/${id}`), x = j?.body; if (!x || j.error) return null;
    if (x.xRestrict) return out(u, x.title || "pixiv", `<h1>${esc(x.title)}</h1><p>This story is marked for adults only, so it can only be read on pixiv itself, signed in.</p>`, "pixiv");
    const html = esc(x.content || "").replace(/\[newpage\]/g, "<hr>").replace(/\[chapter:([^\]]*)\]/g, "<h2>$1</h2>").replace(/\[\[rb:([^>]+?) &gt; ([^\]]+?)\]\]/g, "<ruby>$1<rt>$2</rt></ruby>").replace(/\[\[jumpuri:([^>]+?) &gt; (https?:[^\]]+?)\]\]/g, '<a href="$2">$1</a>').replace(/\[pixivimage:[^\]]+\]/g, "").replace(/\[jump:(\d+)\]/g, "").split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");
    const body = `<h1>${esc(x.title)}</h1><div class="meta"><a href="https://www.pixiv.net/users/${esc(x.userId)}">${esc(x.userName)}</a> · ${esc(when(x.createDate))} · ${num(x.characterCount || (x.content || "").length)} characters${x.seriesNavData ? ` · <a href="https://www.pixiv.net/novel/series/${esc(x.seriesNavData.seriesId)}">${esc(x.seriesNavData.title)}</a> #${x.seriesNavData.order}` : ""}</div>
      <p>${tags((x.tags?.tags || []).map((t) => t.tag))}</p>${x.description ? `<blockquote>${x.description}</blockquote>` : ""}<hr>${html}
      ${x.seriesNavData ? `<hr><p>${x.seriesNavData.prev ? `<a href="https://www.pixiv.net/novel/show.php?id=${esc(x.seriesNavData.prev.id)}">‹ ${esc(x.seriesNavData.prev.title)}</a>` : ""}${x.seriesNavData.next ? ` · <a href="https://www.pixiv.net/novel/show.php?id=${esc(x.seriesNavData.next.id)}">${esc(x.seriesNavData.next.title)} ›</a>` : ""}</p>` : ""}`;
    return out(u, x.title, body, "Shown from pixiv's public story data.");
  },
  // ---- pixiv artists ----
  async (u) => {
    if (host(u) !== "pixiv.net") return null; const m = u.pathname.match(/^(?:\/[a-z]{2})?\/users\/(\d+)\/?(artworks|illustrations|manga|novels)?\/?$/); if (!m) return null;
    const [p, top] = await Promise.all([json(`https://www.pixiv.net/ajax/user/${m[1]}?full=1`), json(`https://www.pixiv.net/ajax/user/${m[1]}/profile/top`).catch(() => null)]); const x = p?.body; if (!x) return null;
    const works = Object.values({ ...(top?.body?.illusts || {}), ...(top?.body?.manga || {}) }).filter((w) => !w.xRestrict).sort((a, b) => b.id - a.id).slice(0, 24);
    const novels = Object.values(top?.body?.novels || {}).filter((w) => !w.xRestrict).slice(0, 12);
    const body = `<h1>${esc(x.name)}</h1><div class="meta">${esc(x.region?.name || "")}${x.webpage ? ` · <a href="${esc(x.webpage)}">${esc(x.webpage)}</a>` : ""}</div>${x.imageBig ? `<p><img src="${esc(proxImg(x.imageBig, "https://www.pixiv.net/"))}" alt="" style="width:120px;border-radius:50%"></p>` : ""}${para(x.comment)}
      ${works.length ? `<h2>Recent works</h2><div class="grid">${works.map((w) => `<a href="https://www.pixiv.net/artworks/${esc(w.id)}"><img src="${esc(proxImg(w.url, "https://www.pixiv.net/"))}" alt="" loading="lazy" style="aspect-ratio:1;object-fit:cover;width:100%;border-radius:6px"><br>${esc(w.title)}</a>`).join("")}</div>` : ""}
      ${novels.length ? `<h2>Novels</h2>${novels.map((w) => `<p><a href="https://www.pixiv.net/novel/show.php?id=${esc(w.id)}">${esc(w.title)}</a> <span class="meta">${num(w.textCount)} characters</span></p>`).join("")}` : ""}`;
    return out(u, x.name, body, "Shown from pixiv's public profile data. Works for adults aren't shown.");
  },
  // ---- Telegraph articles (telegra.ph) ----
  async (u) => {
    if (!/^(telegra\.ph|graph\.org)$/.test(u.hostname)) return null; const path = u.pathname.slice(1); if (!path || path.includes("/")) return null;
    const j = await json(`https://api.telegra.ph/getPage/${encodeURIComponent(path)}?return_content=true`); if (!j.ok) return null; const x = j.result;
    const node = (n) => { if (typeof n === "string") return esc(n); const t = n.tag; if (!/^(a|aside|b|blockquote|br|code|em|figcaption|figure|h3|h4|hr|i|iframe|img|li|ol|p|pre|s|strong|u|ul|video)$/.test(t)) return (n.children || []).map(node).join(""); const a = n.attrs || {}; let src = a.src || ""; if (src.startsWith("/")) src = "https://telegra.ph" + src; const at = t === "a" ? ` href="${esc(a.href || "")}"` : t === "img" || t === "video" ? ` src="${esc(src)}"${t === "video" ? " controls" : ""}` : t === "iframe" ? ` src="${esc(src)}" width="560" height="315"` : ""; return /^(br|hr|img)$/.test(t) ? `<${t}${at}>` : `<${t}${at}>${(n.children || []).map(node).join("")}</${t}>`; };
    const body = `<h1>${esc(x.title)}</h1><div class="meta">${x.author_url ? `<a href="${esc(x.author_url)}">${esc(x.author_name || "")}</a>` : esc(x.author_name || "")}${x.views ? " · " + num(x.views) + " views" : ""}</div>${(x.content || []).map(node).join("")}`;
    return out(u, x.title, body, "Shown from Telegraph's open API.");
  },
  // ---- Lemmy posts and communities (the federated link aggregator) ----
  async (u) => {
    if (!LEMMY.test(u.hostname)) return null; const m = u.pathname.match(/^\/post\/(\d+)/), c = u.pathname.match(/^\/c\/([\w.@-]+)\/?$/); if (!m && !c) return null;
    const api = `https://${u.hostname}/api/v3`;
    const md = (s) => para(s).replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>').replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
    if (c) {
      const [ci, posts] = await Promise.all([json(`${api}/community?name=${encodeURIComponent(c[1])}`), json(`${api}/post/list?community_name=${encodeURIComponent(c[1])}&sort=Hot&limit=30`)]); const k = ci.community_view.community;
      const body = `<h1>${esc(k.title)}</h1><div class="meta">!${esc(k.name)} · ${num(ci.community_view.counts?.subscribers)} subscribers</div>${md(k.description)}<h2>Hot</h2>${(posts.posts || []).map((p) => `<div class="card"><div><b><a href="https://${u.hostname}/post/${p.post.id}">${esc(p.post.name)}</a></b><br><span class="meta">${num(p.counts.score)} points · ${num(p.counts.comments)} comments · ${esc(p.creator.name)} · ${esc(when(p.post.published))}</span></div></div>`).join("")}`;
      return out(u, k.title, body, "Shown from this Lemmy server's open API.");
    }
    const [pv, cl] = await Promise.all([json(`${api}/post?id=${m[1]}`), json(`${api}/comment/list?post_id=${m[1]}&sort=Top&limit=150&max_depth=6&type_=All`).catch(() => ({ comments: [] }))]);
    const p = pv.post_view, kids = {}; for (const x of cl.comments || []) { const path = x.comment.path.split("."); const parent = path.length > 2 ? path.at(-2) : "0"; (kids[parent] ||= []).push(x); }
    const tree = (id, d) => (kids[id] || []).map((x) => `<div class="cmt"><div class="meta">${esc(x.creator.name)} · ${num(x.counts.score)} points · ${esc(when(x.comment.published))}</div>${md(x.comment.content)}${d < 6 ? tree(String(x.comment.id), d + 1) : ""}</div>`).join("");
    const isImg = /\.(jpe?g|png|gif|webp|avif)(\?|$)/i.test(p.post.url || "");
    const body = `<h1>${esc(p.post.name)}</h1><div class="meta">!${esc(p.community.name)} · ${esc(p.creator.name)} · ${esc(when(p.post.published))} · ${num(p.counts.score)} points · ${num(p.counts.comments)} comments</div>${p.post.url ? isImg ? `<p><img src="${esc(p.post.url)}" alt=""></p>` : `<p><a href="${esc(p.post.url)}">${esc(p.post.url)}</a></p>` : ""}${md(p.post.body)}<h2>Comments</h2>${tree("0", 0) || "<p>No comments yet.</p>"}`;
    return out(u, p.post.name, body, "Shown from this Lemmy server's open API.");
  },
  // ---- Misskey and its forks (notes) ----
  async (u) => {
    if (!MISSKEY.test(u.hostname)) return null; const m = u.pathname.match(/^\/notes\/([a-z0-9]+)/i); if (!m) return null;
    const x = await post(`https://${u.hostname}/api/notes/show`, { noteId: m[1] }); if (!x?.id) return null;
    const replies = await post(`https://${u.hostname}/api/notes/children`, { noteId: m[1], limit: 40 }).catch(() => []);
    const one = (n) => `<div class="meta">${esc(n.user?.name || n.user?.username || "")} @${esc(n.user?.username || "")} · ${esc(when(n.createdAt))}</div>${n.cw ? `<p><b>Content warning:</b> ${esc(n.cw)}</p>` : ""}${para(n.text)}${(n.files || []).map((f) => /^image\//.test(f.type) && !f.isSensitive ? `<p><img src="${esc(f.url)}" alt="${esc(f.comment || "")}"></p>` : `<p><a href="${esc(f.url)}">${esc(f.name)}</a></p>`).join("")}${n.renote ? `<blockquote>${one(n.renote)}</blockquote>` : ""}`;
    const body = `<h1>Note by ${esc(x.user?.name || x.user?.username)}</h1>${one(x)}<p class="meta">${num(x.renoteCount)} renotes · ${num(x.repliesCount)} replies · ${num(Object.values(x.reactions || {}).reduce((a, b) => a + b, 0))} reactions</p>${Array.isArray(replies) && replies.length ? `<h2>Replies</h2>${replies.map((r) => `<div class="cmt">${one(r)}</div>`).join("")}` : ""}`;
    return out(u, `Note by ${x.user?.username}`, body, "Shown from this Misskey server's open API.");
  },
  // ---- PeerTube videos (the federated video platform) ----
  async (u) => {
    if (!PEERTUBE.test(u.hostname)) return null; const m = u.pathname.match(/^\/(?:w|videos\/watch)\/([\w-]{8,})/); if (!m) return null;
    const x = await json(`https://${u.hostname}/api/v1/videos/${m[1]}`); if (!x?.uuid) return null;
    const body = `<h1>${esc(x.name)}</h1><div class="meta">${esc(x.channel?.displayName || "")} · ${esc(when(x.publishedAt))} · ${dur(x.duration)} · ${num(x.views)} views · ${num(x.likes)} likes</div><iframe src="https://${esc(u.hostname)}/videos/embed/${esc(x.uuid)}" title="${esc(x.name)}" width="560" height="315" allowfullscreen></iframe><p>${tags(x.tags)}</p>${para(x.description)}`;
    return out(u, x.name, body, "Shown from this PeerTube server's open API.");
  },
  // ---- Dailymotion videos ----
  async (u) => {
    const id = host(u) === "dailymotion.com" ? (u.pathname.match(/^\/video\/([a-z0-9]+)/i) || [])[1] : u.hostname === "dai.ly" ? u.pathname.slice(1) : null; if (!id) return null;
    const x = await json(`https://api.dailymotion.com/video/${id}?fields=title,description,thumbnail_720_url,owner.screenname,created_time,duration,views_total,tags,channel.name`); if (!x?.title) return null;
    const body = `<h1>${esc(x.title)}</h1><div class="meta">${esc(x["owner.screenname"] || "")} · ${esc(when(x.created_time))} · ${dur(x.duration)} · ${num(x.views_total)} views</div><iframe src="https://geo.dailymotion.com/player.html?video=${esc(id)}" title="${esc(x.title)}" width="560" height="315" allowfullscreen></iframe><p>${tags(x.tags)}</p>${para(x.description)}`;
    return out(u, x.title, body, "Shown from Dailymotion's open API.");
  },
  // ---- Deezer tracks, albums, artists and playlists, with 30-second previews ----
  async (u) => {
    if (host(u) !== "deezer.com") return null; const m = u.pathname.match(/^(?:\/[a-z]{2})?\/(track|album|artist|playlist)\/(\d+)/); if (!m) return null;
    const x = await json(`https://api.deezer.com/${m[1]}/${m[2]}`); if (!x || x.error) return null;
    const row = (t, k) => `<div class="card"><div style="flex:1"><b>${k != null ? k + ". " : ""}${esc(t.title)}</b> <span class="meta">${esc(t.artist?.name || "")} · ${dur(t.duration)}</span>${t.preview ? `<br><audio controls preload="none" src="${esc(t.preview)}"></audio>` : ""}</div></div>`;
    let body;
    if (m[1] === "track") body = `<h1>${esc(x.title)}</h1><div class="meta">${esc(x.artist?.name)} · ${esc(x.album?.title)} · ${esc(x.release_date)} · ${dur(x.duration)}${x.bpm ? " · " + x.bpm + " bpm" : ""}</div>${x.album?.cover_xl ? `<p><img src="${esc(x.album.cover_xl)}" alt="" style="max-height:320px"></p>` : ""}${x.preview ? `<p><audio controls src="${esc(x.preview)}"></audio></p>` : ""}${x.contributors?.length ? `<p><b>With:</b> ${x.contributors.map((c) => esc(c.name)).join(", ")}</p>` : ""}`;
    else if (m[1] === "artist") { const top = await json(`https://api.deezer.com/artist/${m[2]}/top?limit=15`).catch(() => ({ data: [] })), al = await json(`https://api.deezer.com/artist/${m[2]}/albums?limit=40`).catch(() => ({ data: [] })); body = `<h1>${esc(x.name)}</h1><div class="meta">${num(x.nb_fan)} fans · ${num(x.nb_album)} albums</div>${x.picture_xl ? `<p><img src="${esc(x.picture_xl)}" alt="" style="max-height:300px"></p>` : ""}<h2>Top tracks</h2>${top.data.map((t, k) => row(t, k + 1)).join("")}<h2>Albums</h2><div class="grid">${al.data.map((a) => `<a href="https://www.deezer.com/album/${a.id}"><img src="${esc(a.cover_medium)}" alt="" loading="lazy"><br>${esc(a.title)} <span class="meta">${esc((a.release_date || "").slice(0, 4))}</span></a>`).join("")}</div>`; }
    else body = `<h1>${esc(x.title)}</h1><div class="meta">${esc(x.artist?.name || x.creator?.name || "")}${x.release_date ? " · " + esc(x.release_date) : ""} · ${num(x.nb_tracks)} tracks · ${dur(x.duration)}${x.label ? " · " + esc(x.label) : ""}</div>${x.cover_xl || x.picture_xl ? `<p><img src="${esc(x.cover_xl || x.picture_xl)}" alt="" style="max-height:320px"></p>` : ""}${x.description ? para(x.description) : ""}${(x.tracks?.data || []).map((t, k) => row(t, k + 1)).join("")}`;
    return out(u, x.title || x.name, body, "Shown from Deezer's open API. Previews are 30 seconds; open Deezer for full tracks.");
  },
  // ---- Mixcloud shows and profiles ----
  async (u) => {
    if (host(u) !== "mixcloud.com") return null; const parts = u.pathname.split("/").filter(Boolean); if (!parts.length || parts.length > 2 || /^(discover|upload|dashboard|settings|select|live)$/.test(parts[0])) return null;
    const x = await json(`https://api.mixcloud.com/${parts.map(encodeURIComponent).join("/")}/`); if (!x?.key) return null;
    if (parts.length === 2) { const body = `<h1>${esc(x.name)}</h1><div class="meta">${esc(x.user?.name || "")} · ${esc(when(x.created_time))} · ${dur(x.audio_length)} · ${num(x.play_count)} plays</div>${x.pictures?.extra_large ? `<p><img src="${esc(x.pictures.extra_large)}" alt="" style="max-height:300px"></p>` : ""}<iframe src="https://player-widget.mixcloud.com/widget/iframe/?hide_cover=1&feed=${encodeURIComponent(x.key)}" title="${esc(x.name)}" width="100%" height="120"></iframe><p>${tags((x.tags || []).map((t) => t.name))}</p>${para(x.description)}${x.sections?.length ? `<h2>Tracklist</h2><ol>${x.sections.map((s) => `<li>${esc(s.track?.name || "")} <span class="meta">${esc(s.track?.artist?.name || "")}</span></li>`).join("")}</ol>` : ""}`; return out(u, x.name, body, "Shown from Mixcloud's open API."); }
    const cl = await json(`https://api.mixcloud.com/${encodeURIComponent(parts[0])}/cloudcasts/?limit=30`).catch(() => ({ data: [] }));
    const body = `<h1>${esc(x.name)}</h1><div class="meta">${esc([x.city, x.country].filter(Boolean).join(", "))} · ${num(x.follower_count)} followers · ${num(x.cloudcast_count)} shows</div>${x.pictures?.large ? `<p><img src="${esc(x.pictures.large)}" alt="" style="width:120px;border-radius:50%"></p>` : ""}${para(x.biog)}<h2>Shows</h2>${cl.data.map((c) => `<p><a href="${esc(c.url)}">${esc(c.name)}</a> <span class="meta">${esc(when(c.created_time))} · ${dur(c.audio_length)}</span></p>`).join("")}`;
    return out(u, x.name, body, "Shown from Mixcloud's open API.");
  },
  // ---- Apple Music albums, songs and artists ----
  async (u) => {
    if (u.hostname !== "music.apple.com") return null; const m = u.pathname.match(/^\/([a-z]{2})\/(album|song|artist)\/[^/]*\/?(\d+)/); if (!m) return null;
    const id = m[2] === "album" && u.searchParams.get("i") ? u.searchParams.get("i") : m[3];
    const j = await json(`https://itunes.apple.com/lookup?id=${id}&country=${m[1]}&entity=${m[2] === "artist" ? "album&limit=40" : "song&limit=200"}`), list = j.results || []; const x = list[0]; if (!x) return null;
    const t = x.collectionName && m[2] !== "artist" && !u.searchParams.get("i") ? x.collectionName : x.trackName || x.artistName || x.collectionName, art = (x.artworkUrl100 || "").replace("100x100", "600x600");
    const songs = list.filter((r) => r.wrapperType === "track"), albums = list.filter((r) => r.wrapperType === "collection");
    const body = `<h1>${esc(t)}</h1><div class="meta">${esc(x.artistName || "")}${x.primaryGenreName ? " · " + esc(x.primaryGenreName) : ""}${x.releaseDate ? " · " + esc(when(x.releaseDate)) : ""}${x.trackCount ? " · " + x.trackCount + " tracks" : ""}${x.copyright ? "<br>" + esc(x.copyright) : ""}</div>${art ? `<p><img src="${esc(art)}" alt="" style="max-height:320px"></p>` : ""}
      ${songs.map((s) => `<div class="card"><div style="flex:1"><b>${s.trackNumber ? s.trackNumber + ". " : ""}${esc(s.trackName)}</b> <span class="meta">${dur((s.trackTimeMillis || 0) / 1000)}</span>${s.previewUrl ? `<br><audio controls preload="none" src="${esc(s.previewUrl)}"></audio>` : ""}</div></div>`).join("")}
      ${albums.length ? `<h2>Albums</h2><div class="grid">${albums.map((a) => `<a href="${esc(a.collectionViewUrl)}"><img src="${esc((a.artworkUrl100 || "").replace("100x100", "300x300"))}" alt="" loading="lazy"><br>${esc(a.collectionName)} <span class="meta">${esc((a.releaseDate || "").slice(0, 4))}</span></a>`).join("")}</div>` : ""}`;
    return out(u, t, body, "Shown from Apple's open iTunes lookup data. Previews are short; open Apple Music for full songs.");
  },
  // ---- bioRxiv and medRxiv preprints ----
  async (u) => {
    const srv = { "biorxiv.org": "biorxiv", "medrxiv.org": "medrxiv" }[host(u)]; if (!srv) return null; const m = u.pathname.match(/^\/content\/(10\.\d+\/[\d.]+?)(v\d+)?(\.full|\.abstract|\.full\.pdf)?\/?$/); if (!m) return null;
    const j = await json(`https://api.biorxiv.org/details/${srv}/${m[1]}`), all = j.collection || []; const x = all.at(-1); if (!x) return null;
    const pub = await json(`https://api.biorxiv.org/pubs/${srv}/${m[1]}`).catch(() => null), pj = pub?.collection?.[0];
    const body = `<h1>${esc(x.title)}</h1><div class="meta">${esc(x.authors)}<br>${esc(x.author_corresponding_institution || "")} · ${esc(x.category)} · ${esc(x.date)} · version ${esc(x.version)} · ${esc(x.license || "")}</div>${pj?.published_doi ? `<p><b>Since published</b> in ${esc(pj.published_journal)}: <a href="https://doi.org/${esc(pj.published_doi)}">${esc(pj.published_doi)}</a></p>` : ""}<h2>Abstract</h2>${para(x.abstract)}<p><a href="https://www.${srv}.org/content/${esc(x.doi)}v${esc(x.version)}.full.pdf">Full text (PDF)</a> · <a href="https://doi.org/${esc(x.doi)}">doi:${esc(x.doi)}</a></p>${all.length > 1 ? `<p class="meta">Versions: ${all.map((v) => `v${esc(v.version)} (${esc(v.date)})`).join(", ")}</p>` : ""}<p class="meta">A preprint: it hasn't been peer reviewed yet.</p>`;
    return out(u, x.title, body, `Shown from the ${srv} open API.`);
  },
  // ---- ORCID researcher records ----
  async (u) => {
    if (host(u) !== "orcid.org") return null; const m = u.pathname.match(/^\/(\d{4}-\d{4}-\d{4}-\d{3}[\dX])\/?$/); if (!m) return null;
    const d = await xml(`https://pub.orcid.org/v3.0/${m[1]}/record`), q = (sel, el = d) => [...el.getElementsByTagNameNS("*", sel)], t1 = (sel, el = d) => q(sel, el)[0]?.textContent?.trim() || "";
    const name = [t1("given-names"), t1("family-name")].filter(Boolean).join(" ") || t1("credit-name"); if (!name) return null;
    const aff = (kind) => q(kind + "-summary").map((e) => `${t1("role-title", e) ? t1("role-title", e) + ", " : ""}${t1("name", q("organization", e)[0] || e)} ${t1("year", q("start-date", e)[0] || e) ? "(" + t1("year", q("start-date", e)[0]) + (t1("year", q("end-date", e)[0] || d.createElement("x")) ? "–" + t1("year", q("end-date", e)[0]) : "–") + ")" : ""}`);
    const works = q("work-summary").slice(0, 60).map((w) => { const doi = q("external-id", w).find((e) => t1("external-id-type", e) === "doi"); return `<p>${doi ? `<a href="https://doi.org/${esc(t1("external-id-value", doi))}">${esc(t1("title", w))}</a>` : esc(t1("title", w))} <span class="meta">${esc(t1("journal-title", w))} ${esc(t1("year", w))}</span></p>`; });
    const body = `<h1>${esc(name)}</h1><div class="meta">ORCID ${esc(m[1])}${q("keyword").length ? " · " + q("keyword").map((k) => esc(t1("content", k))).join(", ") : ""}</div>${para(t1("biography"))}${q("researcher-url").length ? `<p>${q("researcher-url").map((r) => `<a class="tag" href="${esc(t1("url", r))}">${esc(t1("url-name", r) || t1("url", r))}</a>`).join("")}</p>` : ""}${aff("employment").length ? `<h2>Employment</h2>${aff("employment").map((a) => `<p>${esc(a)}</p>`).join("")}` : ""}${aff("education").length ? `<h2>Education</h2>${aff("education").map((a) => `<p>${esc(a)}</p>`).join("")}` : ""}${works.length ? `<h2>Works (${q("group").length || works.length})</h2>${[...new Set(works)].join("")}` : ""}`;
    return out(u, name, body, "Shown from ORCID's open public API.");
  },
  // ---- Zenodo records (datasets, software, papers) ----
  async (u) => {
    if (host(u) !== "zenodo.org") return null; const m = u.pathname.match(/^\/(?:records|record)\/(\d+)\/?$/); if (!m) return null;
    const x = await json(`https://zenodo.org/api/records/${m[1]}`), md = x?.metadata; if (!md) return null;
    const body = `<h1>${esc(md.title)}</h1><div class="meta">${(md.creators || []).map((c) => esc(c.name)).join("; ")}<br>${esc(md.resource_type?.title || "")} · ${esc(md.publication_date)} · ${esc(md.license?.id || "")}${md.version ? " · version " + esc(md.version) : ""} · <a href="https://doi.org/${esc(x.doi)}">doi:${esc(x.doi)}</a> · ${num(x.stats?.unique_downloads)} downloads</div><p>${tags(md.keywords)}</p><div>${md.description || ""}</div>${x.files?.length ? `<h2>Files</h2><table>${x.files.map((f) => `<tr><td><a href="${esc(f.links?.self || "")}">${esc(f.key)}</a></td><td>${(f.size / 1048576).toFixed(f.size > 1048576 ? 1 : 3)} MB</td></tr>`).join("")}</table>` : ""}`;
    return out(u, md.title, body, "Shown from Zenodo's open API.");
  },
  // ---- crates.io (Rust packages): details and the README ----
  async (u) => {
    if (u.hostname !== "crates.io") return null; const m = u.pathname.match(/^\/crates\/([\w-]+)(?:\/([\w.+-]+))?\/?$/); if (!m) return null;
    const j = await json(`https://crates.io/api/v1/crates/${m[1]}?include=keywords,categories,downloads`), c = j.crate; if (!c) return null; const v = m[2] || c.default_version || c.max_stable_version || c.newest_version;
    const readme = await text(`https://crates.io/api/v1/crates/${m[1]}/${v}/readme`).catch(() => "");
    const body = `<h1>${esc(c.name)} <small>${esc(v)}</small></h1><div class="meta">${esc(c.description || "")}<br>${num(c.downloads)} downloads · ${num(c.recent_downloads)} recently · updated ${esc(when(c.updated_at))}${c.repository ? ` · <a href="${esc(c.repository)}">repository</a>` : ""}${c.documentation ? ` · <a href="${esc(c.documentation)}">docs</a>` : ` · <a href="https://docs.rs/${esc(c.name)}">docs.rs</a>`}</div><p><code>cargo add ${esc(c.name)}</code></p><p>${tags((j.keywords || []).map((k) => k.keyword))}</p><hr>${/<\w/.test(readme) ? readme : "<p>No README.</p>"}`;
    return out(u, c.name, body, "Shown from crates.io's open API.");
  },
  // ---- Bitbucket repositories ----
  async (u) => {
    if (u.hostname !== "bitbucket.org") return null; const m = u.pathname.match(/^\/([\w.-]+)\/([\w.-]+)\/?(src\/?)?$/); if (!m || /^(product|account|dashboard|blog)$/.test(m[1])) return null;
    const r = await json(`https://api.bitbucket.org/2.0/repositories/${m[1]}/${m[2]}`); if (!r?.full_name) return null; const br = r.mainbranch?.name || "main";
    const [src, readme] = await Promise.all([json(`https://api.bitbucket.org/2.0/repositories/${m[1]}/${m[2]}/src/${br}/?pagelen=100`).catch(() => ({ values: [] })), text(`https://api.bitbucket.org/2.0/repositories/${m[1]}/${m[2]}/src/${br}/README.md`).catch(() => "")]);
    const body = `<h1>${esc(r.full_name)}</h1><div class="meta">${esc(r.description || "")}<br>${esc(r.language || "")} · branch ${esc(br)} · updated ${esc(when(r.updated_on))}</div><table>${(src.values || []).map((f) => `<tr><td>${f.type === "commit_directory" ? "📁" : "📄"} <a href="https://bitbucket.org/${esc(m[1])}/${esc(m[2])}/src/${esc(br)}/${esc(f.path)}">${esc(f.path)}</a></td><td>${f.size ? num(f.size) + " B" : ""}</td></tr>`).join("")}</table>${readme && !/^\s*[{<]/.test(readme) ? `<h2>README</h2><pre>${esc(readme.slice(0, 80000))}</pre>` : ""}`;
    return out(u, r.full_name, body, "Shown from Bitbucket's open API.");
  },
  // ---- Lichess players and games ----
  async (u) => {
    if (u.hostname !== "lichess.org") return null; const pm = u.pathname.match(/^\/@\/([\w-]+)\/?$/), gm = u.pathname.match(/^\/([a-zA-Z0-9]{8})(?:[a-zA-Z0-9]{4})?\/?(white|black)?$/);
    if (pm) {
      const x = await json(`https://lichess.org/api/user/${pm[1]}`); if (!x?.username) return null;
      const body = `<h1>${x.title ? `<span class="tag">${esc(x.title)}</span> ` : ""}${esc(x.username)}</h1><div class="meta">${esc(x.profile?.location || x.profile?.flag || "")} · joined ${esc(when(x.createdAt))} · last seen ${esc(when(x.seenAt))} · ${num(x.count?.all)} games${x.patron ? " · patron" : ""}</div>${para(x.profile?.bio)}<table><tr><th>Speed</th><th>Rating</th><th>Games</th></tr>${Object.entries(x.perfs || {}).filter(([, p]) => p.games).map(([k, p]) => `<tr><td>${esc(k)}</td><td>${p.rating}${p.prov ? "?" : ""}</td><td>${num(p.games)}</td></tr>`).join("")}</table><p><a href="https://lichess.org/@/${esc(x.username)}/all">All games</a></p>`;
      return out(u, x.username, body, "Shown from Lichess's open API.");
    }
    if (!gm || /^(training|analysis|editor|learn|practice|study|broadcast|tv|games|player|team|forum|blog|streamer|video|coach|swiss|tournament|simul|variant|inbox|account|paste|insights|racer|streak|storm)$/i.test(gm[1])) return null;
    const pgn = await text(`https://lichess.org/game/export/${gm[1]}?clocks=false&evals=false&literate=true`); if (!/\[Event /.test(pgn)) return null;
    const h = Object.fromEntries([...pgn.matchAll(/\[(\w+) "([^"]*)"\]/g)].map((x) => [x[1], x[2]])), moves = pgn.replace(/\[[^\]]*\]\s*/g, "").trim();
    const t = `${h.White} vs ${h.Black}`;
    const body = `<h1>${esc(t)}</h1><div class="meta">${esc(h.Event || "")} · ${esc(h.Date || "")} · ${esc(h.TimeControl || "")} · result ${esc(h.Result || "")}${h.Opening ? " · " + esc(h.Opening) : ""}<br>White ${esc(h.WhiteElo || "")} · Black ${esc(h.BlackElo || "")}${h.Termination ? " · " + esc(h.Termination) : ""}</div><iframe src="https://lichess.org/embed/game/${esc(gm[1])}?theme=auto&bg=auto" title="${esc(t)}" width="600" height="397"></iframe><h2>Moves</h2><pre>${esc(moves)}</pre>`;
    return out(u, t, body, "Shown from Lichess's open game export.");
  },
  // ---- Chess.com players ----
  async (u) => {
    if (host(u) !== "chess.com") return null; const m = u.pathname.match(/^\/(?:[a-z]{2}\/)?member\/([\w-]+)\/?$/i); if (!m) return null;
    const [x, s] = await Promise.all([json(`https://api.chess.com/pub/player/${m[1].toLowerCase()}`), json(`https://api.chess.com/pub/player/${m[1].toLowerCase()}/stats`).catch(() => ({}))]); if (!x?.username) return null;
    const body = `<h1>${x.title ? `<span class="tag">${esc(x.title)}</span> ` : ""}${esc(x.name || x.username)}</h1><div class="meta">@${esc(x.username)} · ${num(x.followers)} followers · joined ${esc(when(x.joined))} · last online ${esc(when(x.last_online))}${x.location ? " · " + esc(x.location) : ""}</div>${x.avatar ? `<p><img src="${esc(x.avatar)}" alt="" style="width:110px;border-radius:12px"></p>` : ""}<table><tr><th>Category</th><th>Rating</th><th>Best</th><th>Won / lost / drawn</th></tr>${Object.entries(s).filter(([k, v]) => /^chess/.test(k) && v.last).map(([k, v]) => `<tr><td>${esc(k.replace("chess_", "").replace("chess", "daily 960"))}</td><td>${v.last.rating}</td><td>${v.best?.rating || ""}</td><td>${v.record ? `${v.record.win} / ${v.record.loss} / ${v.record.draw}` : ""}</td></tr>`).join("")}</table>${s.tactics?.highest ? `<p><b>Puzzles:</b> best ${s.tactics.highest.rating}</p>` : ""}${s.puzzle_rush?.best ? `<p><b>Puzzle Rush:</b> best ${s.puzzle_rush.best.score}</p>` : ""}`;
    return out(u, x.username, body, "Shown from Chess.com's open published-data API.");
  },
  // ---- Scratch projects and users ----
  async (u) => {
    if (u.hostname !== "scratch.mit.edu") return null; const pm = u.pathname.match(/^\/projects\/(\d+)/), um = u.pathname.match(/^\/users\/([\w-]+)\/?$/);
    if (pm) {
      const x = await json(`https://api.scratch.mit.edu/projects/${pm[1]}`); if (!x?.title) return null;
      const body = `<h1>${esc(x.title)}</h1><div class="meta">by <a href="https://scratch.mit.edu/users/${esc(x.author?.username)}">${esc(x.author?.username)}</a> · shared ${esc(when(x.history?.shared))} · ${num(x.stats?.views)} views · ${num(x.stats?.loves)} loves · ${num(x.stats?.favorites)} favourites · ${num(x.stats?.remixes)} remixes</div><iframe src="https://scratch.mit.edu/projects/${esc(pm[1])}/embed" title="${esc(x.title)}" width="485" height="402" allowfullscreen></iframe>${x.instructions ? `<h2>Instructions</h2>${para(x.instructions)}` : ""}${x.description ? `<h2>Notes and credits</h2>${para(x.description)}` : ""}`;
      return out(u, x.title, body, "Shown from Scratch's open API.");
    }
    if (!um) return null; const [x, pr] = await Promise.all([json(`https://api.scratch.mit.edu/users/${um[1]}`), json(`https://api.scratch.mit.edu/users/${um[1]}/projects?limit=40`).catch(() => [])]); if (!x?.username) return null;
    const body = `<h1>${esc(x.username)}</h1><div class="meta">${esc(x.profile?.country || "")} · joined ${esc(when(x.history?.joined))}${x.scratchteam ? " · Scratch Team" : ""}</div>${x.profile?.images?.["90x90"] ? `<p><img src="${esc(x.profile.images["90x90"])}" alt="" style="border-radius:8px"></p>` : ""}${x.profile?.bio ? `<h2>About me</h2>${para(x.profile.bio)}` : ""}${x.profile?.status ? `<h2>What I'm working on</h2>${para(x.profile.status)}` : ""}<h2>Projects</h2><div class="grid">${pr.map((p) => `<a href="https://scratch.mit.edu/projects/${p.id}"><img src="${esc(p.image)}" alt="" loading="lazy"><br>${esc(p.title)}</a>`).join("")}</div>`;
    return out(u, x.username, body, "Shown from Scratch's open API.");
  },
  // ---- Discogs releases, masters, artists and labels ----
  async (u) => {
    if (host(u) !== "discogs.com") return null; const m = u.pathname.match(/^\/(?:[a-z]{2}\/)?(release|master|artist|label)\/(\d+)/); if (!m) return null;
    const x = await json(`https://api.discogs.com/${m[1]}s/${m[2]}`); if (!x?.id) return null;
    const img = x.images?.[0]?.uri || "", t = x.title || x.name;
    let body = `<h1>${esc(t)}</h1>`;
    if (m[1] === "artist" || m[1] === "label") body += `${img ? `<p><img src="${esc(img)}" alt="" style="max-height:300px"></p>` : ""}${para((x.profile || "").replace(/\[[a-z]=?([^\]]*)\]/gi, "$1"))}${x.members?.length ? `<p><b>Members:</b> ${x.members.map((a) => esc(a.name)).join(", ")}</p>` : ""}${x.urls?.length ? `<p>${x.urls.slice(0, 10).map((l) => `<a class="tag" href="${esc(l)}">${esc(l.replace(/^https?:\/\/(www\.)?/, "").split("/")[0])}</a>`).join("")}</p>` : ""}${x.sublabels?.length ? `<p><b>Sub-labels:</b> ${x.sublabels.map((s) => esc(s.name)).join(", ")}</p>` : ""}`;
    else body += `<div class="meta">${(x.artists || []).map((a) => esc(a.name)).join(", ")} · ${esc(x.year || x.released || "")} · ${esc(x.country || "")}${x.labels?.length ? " · " + x.labels.map((l) => `${esc(l.name)} ${esc(l.catno)}`).join(", ") : ""}${x.formats?.length ? " · " + x.formats.map((f) => esc([f.name, ...(f.descriptions || [])].join(", "))).join("; ") : ""}${x.community ? ` · ${num(x.community.have)} have, ${num(x.community.want)} want` : ""}</div>${img ? `<p><img src="${esc(img)}" alt="" style="max-height:340px"></p>` : ""}<p>${tags([...(x.genres || []), ...(x.styles || [])])}</p><h2>Tracklist</h2><table>${(x.tracklist || []).map((t) => `<tr><td>${esc(t.position)}</td><td>${esc(t.title)}${t.artists ? ` <span class="meta">${t.artists.map((a) => esc(a.name)).join(", ")}</span>` : ""}</td><td>${esc(t.duration)}</td></tr>`).join("")}</table>${x.extraartists?.length ? `<h2>Credits</h2>${x.extraartists.slice(0, 30).map((a) => `<p>${esc(a.role)}: ${esc(a.name)}</p>`).join("")}` : ""}${x.notes ? `<h2>Notes</h2>${para(x.notes)}` : ""}${x.videos?.length ? `<h2>Videos</h2>${x.videos.slice(0, 8).map((v) => `<p><a href="${esc(v.uri)}">${esc(v.title)}</a></p>`).join("")}` : ""}`;
    return out(u, t, body, "Shown from Discogs' open API.");
  },
  // ---- Sefaria (Jewish texts): the passage in Hebrew and English, side by side ----
  async (u) => {
    if (host(u) !== "sefaria.org" && u.hostname !== "sefaria.org.il") return null; const ref = (() => { try { return decodeURIComponent(u.pathname.slice(1)); } catch { return u.pathname.slice(1); } })(); if (!/^[A-Z][\w,' ()-]*\.\d/.test(ref) || ref.includes("/")) return null;
    const j = await json(`https://www.sefaria.org/api/v3/texts/${encodeURIComponent(ref)}?version=english&version=source&return_format=text_only`), vs = j.versions || []; if (!vs.length) return null;
    const he = vs.find((v) => v.language === "he" || v.actualLanguage === "he"), en = vs.find((v) => v.language === "en" || v.actualLanguage === "en");
    const flat = (t) => (Array.isArray(t) ? t.flat(3) : [t]).filter((s) => s != null);
    const H = flat(he?.text || []), E = flat(en?.text || []), n = Math.max(H.length, E.length);
    const body = `<h1>${esc(j.ref || ref)}</h1><div class="meta">${esc(j.heRef || "")}${en?.versionTitle ? " · " + esc(en.versionTitle) : ""}</div><table>${Array.from({ length: n }, (_, k) => `<tr><td style="width:2em" class="meta">${k + 1}</td><td>${esc(E[k] || "")}</td><td class="he" lang="he">${esc(H[k] || "")}</td></tr>`).join("")}</table>${j.prev || j.next ? `<p>${j.prev ? `<a href="https://www.sefaria.org/${esc(j.prev.replace(/ /g, "_"))}">‹ ${esc(j.prev)}</a>` : ""}${j.next ? ` · <a href="https://www.sefaria.org/${esc(j.next.replace(/ /g, "_"))}">${esc(j.next)} ›</a>` : ""}</p>` : ""}`;
    return out(u, j.ref || ref, body, "Shown from Sefaria's open API.");
  },
  // ---- OpenStreetMap nodes, ways and relations: the tags, and a map ----
  async (u) => {
    if (host(u) !== "openstreetmap.org") return null; const m = u.pathname.match(/^\/(node|way|relation)\/(\d+)\/?$/); if (!m) return null;
    const j = await json(`https://api.openstreetmap.org/api/0.6/${m[1]}/${m[2]}${m[1] === "node" ? "" : "/full"}.json`), els = j.elements || [], x = els.find((e) => e.type === m[1] && String(e.id) === m[2]); if (!x) return null;
    const pts = els.filter((e) => e.type === "node" && e.lat != null); const lat = pts.map((p) => p.lat), lon = pts.map((p) => p.lon);
    const bb = pts.length ? [Math.min(...lon), Math.min(...lat), Math.max(...lon), Math.max(...lat)] : null, pad = bb ? Math.max(0.002, (bb[2] - bb[0]) * 0.15, (bb[3] - bb[1]) * 0.15) : 0;
    const t = x.tags?.name || x.tags?.["name:en"] || `${m[1]} ${m[2]}`;
    const body = `<h1>${esc(t)}</h1><div class="meta">${esc(m[1])} ${esc(m[2])} · version ${x.version} · edited ${esc(when(x.timestamp))} by ${esc(x.user || "")}${x.lat != null ? ` · ${x.lat.toFixed(5)}, ${x.lon.toFixed(5)}` : ""}</div>${bb ? `<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=${bb[0] - pad},${bb[1] - pad},${bb[2] + pad},${bb[3] + pad}&layer=mapnik${x.lat != null ? `&marker=${x.lat},${x.lon}` : ""}" title="Map" width="100%" height="380"></iframe>` : ""}<table>${Object.entries(x.tags || {}).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${/^https?:/.test(v) ? `<a href="${esc(v)}">${esc(v)}</a>` : k === "wikipedia" ? `<a href="https://${esc(v.split(":")[0])}.wikipedia.org/wiki/${esc(v.split(":").slice(1).join(":"))}">${esc(v)}</a>` : esc(v)}</td></tr>`).join("")}</table>${x.members?.length ? `<h2>Members (${x.members.length})</h2><p class="meta">${x.members.slice(0, 40).map((mm) => `<a href="https://www.openstreetmap.org/${mm.type}/${mm.ref}">${mm.type} ${mm.ref}</a>${mm.role ? " (" + esc(mm.role) + ")" : ""}`).join(", ")}</p>` : ""}`;
    return out(u, t, body, "Shown from OpenStreetMap's open API. Map data © OpenStreetMap contributors.");
  },
  // ---- Pinterest pins ----
  async (u) => {
    if (!/^([a-z]{2}\.)?pinterest\.(com|co\.uk|ca|fr|de|es|it|jp|com\.au|com\.mx|ie|nz|at|ch|pt|se|dk|ru|cl|ph|kr|in)$/.test(host(u))) return null; const m = u.pathname.match(/^\/pin\/(?:[\w-]*--)?(\d+)/); if (!m) return null;
    const j = await json(`https://widgets.pinterest.com/v3/pidgets/pins/info/?pin_ids=${m[1]}`), x = j?.data?.[0]; if (!x) return null;
    const img = x.images?.["564x"]?.url || x.images?.["237x"]?.url, t = x.title || x.grid_title || x.description?.slice(0, 80) || "Pin";
    const body = `<h1>${esc(t)}</h1><div class="meta">${esc(x.pinner?.full_name || "")}${x.board?.name ? ` · board <a href="https://www.pinterest.com${esc(x.board.url)}">${esc(x.board.name)}</a>` : ""}${x.repin_count ? " · " + num(x.repin_count) + " saves" : ""}</div>${img ? `<p><img src="${esc(img)}" alt="${esc(x.description || "")}"></p>` : ""}${para(x.description)}${x.link ? `<p>From: <a href="${esc(x.link)}">${esc(x.domain || x.link)}</a></p>` : ""}`;
    return out(u, t, body, "Shown from Pinterest's public pin widget data.");
  },
];

// shared with the next adapter pack


return { adapters, json, text, post, when, num, dur, para, tags, out, host };
})();

const __WA5 = (() => {
const { json, post, when, num, dur, para, tags, out, host } = __WA4;
// Kitsune Browser, v141: Mastodon posts with their replies, Open Library authors and ISBN lookups, Modrinth mods.

const adapters = [
  // ---- Mastodon (and compatible) posts, any server: /@user/<id>, with the conversation ----
  async (u) => {
    const m = u.pathname.match(/^\/@[\w.]+(?:@[\w.-]+)?\/(\d{6,})\/?$/); if (!m || /(^|\.)(medium\.com|youtube\.com|tiktok\.com|threads\.net)$/.test(u.hostname)) return null;
    const s = await json(`${u.origin}/api/v1/statuses/${m[1]}`); if (!s?.id || !s.account) return null;
    const ctx = await json(`${u.origin}/api/v1/statuses/${m[1]}/context`).catch(() => ({ ancestors: [], descendants: [] }));
    const one = (x) => `<div class="meta"><b>${esc(x.account.display_name || x.account.username)}</b> @${esc(x.account.acct)} · ${esc(when(x.created_at))} · ♥ ${num(x.favourites_count)} · ↻ ${num(x.reblogs_count)}</div>${x.spoiler_text ? `<p><i>${esc(x.spoiler_text)}</i></p>` : ""}${x.content || ""}${(x.media_attachments || []).filter((y) => y.type === "image" && !x.sensitive).map((y) => `<p><img src="${esc(y.url)}" alt="${esc(y.description || "")}"></p>`).join("")}${x.card?.url ? `<p><a href="${esc(x.card.url)}">${esc(x.card.title || x.card.url)}</a></p>` : ""}`;
    const body = `${(ctx.ancestors || []).map((a) => `<div class="cmt" style="opacity:.8">${one(a)}</div>`).join("")}<h1 style="font-size:1.1em">Post by ${esc(s.account.display_name || s.account.username)}</h1>${one(s)}${ctx.descendants?.length ? `<h2>Replies (${ctx.descendants.length})</h2>${ctx.descendants.map((d) => `<div class="cmt">${one(d)}</div>`).join("")}` : ""}`;
    return out(u, `Post by @${s.account.acct}`, body, "Shown from this server's open Mastodon API.");
  },
  // ---- Open Library authors and ISBN / edition pages ----
  async (u) => {
    if (host(u) !== "openlibrary.org") return null; const a = u.pathname.match(/^\/authors\/(OL\d+A)/), b = u.pathname.match(/^\/(?:isbn\/([\dX-]{10,17})|books\/(OL\d+M))/i); if (!a && !b) return null;
    if (a) {
      const x = await json(`https://openlibrary.org/authors/${a[1]}.json`), w = await json(`https://openlibrary.org/authors/${a[1]}/works.json?limit=60`).catch(() => ({ entries: [] }));
      const bio = typeof x.bio === "string" ? x.bio : x.bio?.value || "";
      const body = `<h1>${esc(x.name)}</h1><div class="meta">${esc([x.birth_date, x.death_date].filter(Boolean).join(" – "))}</div>${x.photos?.[0] > 0 ? `<p><img src="https://covers.openlibrary.org/b/id/${x.photos[0]}-L.jpg" alt="" style="max-height:280px"></p>` : ""}${para(bio)}<h2>Works</h2>${(w.entries || []).map((e) => `<p><a href="https://openlibrary.org${esc(e.key)}">${esc(e.title)}</a></p>`).join("")}`;
      return out(u, x.name, body, "Shown from Open Library's open API.");
    }
    const x = await json(b[1] ? `https://openlibrary.org/isbn/${b[1].replace(/-/g, "")}.json` : `https://openlibrary.org/books/${b[2]}.json`); if (!x?.title) return null;
    const body = `<h1>${esc(x.title)}</h1><div class="meta">${esc((x.publishers || []).join(", "))} · ${esc(x.publish_date || "")}${x.number_of_pages ? " · " + x.number_of_pages + " pages" : ""}${x.isbn_13 ? " · ISBN " + esc(x.isbn_13[0]) : ""}</div>${x.covers?.[0] > 0 ? `<p><img src="https://covers.openlibrary.org/b/id/${x.covers[0]}-L.jpg" alt="" style="max-height:360px"></p>` : ""}<p>${tags(x.subjects)}</p>${x.works?.[0] ? `<p><a href="https://openlibrary.org${esc(x.works[0].key)}">About this book (all editions)</a></p>` : ""}${x.ocaid ? `<p><a href="https://archive.org/details/${esc(x.ocaid)}">Borrow or read on the Internet Archive</a></p>` : ""}`;
    return out(u, x.title, body, "Shown from Open Library's open API.");
  },
  // ---- Modrinth mods, modpacks, resource packs and shaders ----
  async (u) => {
    if (host(u) !== "modrinth.com") return null; const m = u.pathname.match(/^\/(mod|modpack|resourcepack|shader|plugin|datapack|project)\/([\w-]+)\/?$/); if (!m) return null;
    const x = await json(`https://api.modrinth.com/v2/project/${m[2]}`); if (!x?.title) return null;
    const v = await json(`https://api.modrinth.com/v2/project/${m[2]}/version`).catch(() => []);
    const body = `<h1>${esc(x.title)}</h1><div class="meta">${esc(x.description)}<br>${num(x.downloads)} downloads · ${num(x.followers)} followers · updated ${esc(when(x.updated))} · ${esc(x.license?.id || "")}</div>${x.icon_url ? `<p><img src="${esc(x.icon_url)}" alt="" style="width:96px;border-radius:12px"></p>` : ""}<p>${tags([...(x.categories || []), ...(x.loaders || [])])}</p><p><b>Minecraft:</b> ${esc((x.game_versions || []).slice(-8).join(", "))}</p>${(x.gallery || []).slice(0, 4).map((g) => `<p><img src="${esc(g.url)}" alt="${esc(g.title || "")}" loading="lazy"></p>`).join("")}${para(x.body?.slice(0, 20000))}${v.length ? `<h2>Latest versions</h2><table>${v.slice(0, 10).map((r) => `<tr><td>${esc(r.name)}</td><td>${esc((r.game_versions || []).slice(-3).join(", "))}</td><td>${(r.files || [])[0] ? `<a href="${esc(r.files[0].url)}">download</a>` : ""}</td></tr>`).join("")}</table>` : ""}`;
    return out(u, x.title, body, "Shown from Modrinth's open API.");
  },
  // ---- iNaturalist observations and species ----
  async (u) => {
    if (host(u) !== "inaturalist.org") return null; const o = u.pathname.match(/^\/observations\/(\d+)/), t = u.pathname.match(/^\/taxa\/(\d+)/); if (!o && !t) return null;
    if (o) {
      const x = (await json(`https://api.inaturalist.org/v1/observations/${o[1]}`)).results?.[0]; if (!x) return null; const name = x.taxon?.preferred_common_name || x.taxon?.name || x.species_guess || "Observation";
      const body = `<h1>${esc(name)}</h1><div class="meta">${x.taxon?.name ? `<i>${esc(x.taxon.name)}</i> · ` : ""}seen by ${esc(x.user?.login || "")} · ${esc(when(x.observed_on))} · ${esc(x.place_guess || "")} · ${esc((x.quality_grade || "").replace("_", " "))}</div>${(x.photos || []).map((p) => `<p><img src="${esc((p.url || "").replace("square", "large"))}" alt="${esc(name)}" loading="lazy"></p>`).join("")}${para(x.description)}${x.identifications?.length ? `<h2>Identifications</h2>${x.identifications.slice(0, 12).map((i) => `<p><b>${esc(i.taxon?.preferred_common_name || i.taxon?.name || "")}</b> <span class="meta">${esc(i.user?.login || "")} · ${esc(when(i.created_at))}</span></p>`).join("")}` : ""}`;
      return out(u, name, body, "Shown from iNaturalist's open API.");
    }
    const x = (await json(`https://api.inaturalist.org/v1/taxa/${t[1]}`)).results?.[0]; if (!x) return null; const name = x.preferred_common_name || x.name;
    const body = `<h1>${esc(name)}</h1><div class="meta"><i>${esc(x.name)}</i> · ${esc(x.rank || "")} · ${num(x.observations_count)} observations${x.conservation_status?.status_name ? " · " + esc(x.conservation_status.status_name) : ""}</div>${x.default_photo?.medium_url ? `<p><img src="${esc(x.default_photo.medium_url.replace("medium", "large"))}" alt="${esc(name)}"></p>` : ""}<div>${x.wikipedia_summary || ""}</div><p class="meta">${(x.ancestors || []).map((a) => `<a href="https://www.inaturalist.org/taxa/${a.id}">${esc(a.preferred_common_name || a.name)}</a>`).join(" › ")}</p>${x.children?.length ? `<h2>Includes</h2><div class="grid">${x.children.slice(0, 24).map((c) => `<a href="https://www.inaturalist.org/taxa/${c.id}">${c.default_photo?.square_url ? `<img src="${esc(c.default_photo.square_url.replace("square", "small"))}" alt="" loading="lazy"><br>` : ""}${esc(c.preferred_common_name || c.name)}</a>`).join("")}</div>` : ""}`;
    return out(u, name, body, "Shown from iNaturalist's open API.");
  },
  // ---- GBIF species ----
  async (u) => {
    if (host(u) !== "gbif.org") return null; const m = u.pathname.match(/^(?:\/[a-z]{2})?\/species\/(\d+)/); if (!m) return null;
    const x = await json(`https://api.gbif.org/v1/species/${m[1]}`); if (!x?.key) return null;
    const [v, c] = await Promise.all([json(`https://api.gbif.org/v1/species/${m[1]}/vernacularNames?limit=60`).catch(() => ({ results: [] })), json(`https://api.gbif.org/v1/occurrence/count?taxonKey=${m[1]}`).catch(() => null)]);
    const en = v.results?.find((n) => n.language === "eng")?.vernacularName, t = en || x.canonicalName || x.scientificName;
    const body = `<h1>${esc(t)}</h1><div class="meta"><i>${esc(x.scientificName)}</i> · ${esc((x.rank || "").toLowerCase())} · ${esc((x.taxonomicStatus || "").toLowerCase())}${c != null ? ` · ${num(c)} recorded sightings` : ""}</div><table>${["kingdom", "phylum", "class", "order", "family", "genus", "species"].filter((k) => x[k]).map((k) => `<tr><th>${k}</th><td>${esc(x[k])}</td></tr>`).join("")}</table>`;
    return out(u, t, body, "Shown from GBIF's open API.");
  },
  // ---- Roblox experiences ----
  async (u) => {
    if (host(u) !== "roblox.com") return null; const m = u.pathname.match(/^(?:\/[a-z]{2})?\/games\/(\d+)/); if (!m) return null;
    const { universeId: id } = await json(`https://apis.roblox.com/universes/v1/places/${m[1]}/universe`); if (!id) return null;
    const x = (await json(`https://games.roblox.com/v1/games?universeIds=${id}`)).data?.[0]; if (!x) return null;
    const th = await json(`https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=${id}&countPerUniverse=4&size=768x432&format=Png`).catch(() => null);
    const body = `<h1>${esc(x.name)}</h1><div class="meta">by ${esc(x.creator?.name || "")} · ${esc(x.genre || "")} · ${num(x.playing)} playing now · ${num(x.visits)} visits · ${num(x.favoritedCount)} favourites · updated ${esc(when(x.updated))}</div>${(th?.data?.[0]?.thumbnails || []).map((p) => p.imageUrl ? `<p><img src="${esc(p.imageUrl)}" alt="" loading="lazy"></p>` : "").join("")}${para(x.description)}`;
    return out(u, x.name, body, "Shown from Roblox's public game data. Open Roblox itself to play.");
  },
  // ---- Speedrun.com games, with the top of the first leaderboard ----
  async (u) => {
    if (host(u) !== "speedrun.com") return null; const m = u.pathname.match(/^\/(?:games\/)?([\w-]+)\/?$/); if (!m || /^(games|news|series|users|about|settings|support|api|login|signup|notifications|guides)$/.test(m[1])) return null;
    const g = (await json(`https://www.speedrun.com/api/v1/games/${m[1]}?embed=categories,platforms`)).data; if (!g?.id) return null;
    const cats = (g.categories?.data || []).filter((c) => c.type === "per-game"), cat = cats[0];
    const lb = cat ? (await json(`https://www.speedrun.com/api/v1/leaderboards/${g.id}/category/${cat.id}?top=10&embed=players`).catch(() => null))?.data : null;
    const who = (r) => (r.run.players || []).map((p) => { if (p.rel === "guest") return p.name; return lb.players?.data?.find((d) => d.id === p.id)?.names?.international || "?"; }).join(", ");
    const time = (s) => { const h = Math.floor(s / 3600), mn = Math.floor((s % 3600) / 60), x = (s % 60).toFixed(s % 1 ? 3 : 0); return `${h ? h + "h " : ""}${mn}m ${x}s`; };
    const body = `<h1>${esc(g.names?.international)}</h1><div class="meta">${esc(g.released || "")} · ${esc((g.platforms?.data || []).map((p) => p.name).join(", "))}</div>${g.assets?.["cover-large"]?.uri ? `<p><img src="${esc(g.assets["cover-large"].uri)}" alt="" style="max-height:260px"></p>` : ""}<p>${tags(cats.map((c) => c.name))}</p>${lb?.runs?.length ? `<h2>World records: ${esc(cat.name)}</h2><table><tr><th>#</th><th>Runner</th><th>Time</th><th>Date</th><th></th></tr>${lb.runs.map((r) => `<tr><td>${r.place}</td><td>${esc(who(r))}</td><td>${time(r.run.times.primary_t)}</td><td>${esc(r.run.date || "")}</td><td>${r.run.videos?.links?.[0]?.uri ? `<a href="${esc(r.run.videos.links[0].uri)}">video</a>` : ""}</td></tr>`).join("")}</table>` : ""}`;
    return out(u, g.names?.international, body, "Shown from Speedrun.com's open API.");
  },
  // ---- Open Food Facts products ----
  async (u) => {
    if (!/(^|\.)openfoodfacts\.org$/.test(u.hostname)) return null; const m = u.pathname.match(/^\/(?:product|produit)\/(\d{6,14})/); if (!m) return null;
    const j = await json(`https://world.openfoodfacts.org/api/v2/product/${m[1]}.json`), x = j.product; if (!x) return null; const t = x.product_name || m[1], n = x.nutriments || {};
    const rows = [["Energy", n["energy-kcal_100g"], "kcal"], ["Fat", n.fat_100g, "g"], ["Saturated fat", n["saturated-fat_100g"], "g"], ["Carbohydrates", n.carbohydrates_100g, "g"], ["Sugars", n.sugars_100g, "g"], ["Fibre", n.fiber_100g, "g"], ["Protein", n.proteins_100g, "g"], ["Salt", n.salt_100g, "g"]].filter((r) => r[1] != null);
    const body = `<h1>${esc(t)}</h1><div class="meta">${esc(x.brands || "")} · ${esc(x.quantity || "")} · barcode ${esc(m[1])}${x.nutriscore_grade ? " · Nutri-Score " + esc(x.nutriscore_grade.toUpperCase()) : ""}${x.nova_group ? " · NOVA " + esc(x.nova_group) : ""}</div>${x.image_url ? `<p><img src="${esc(x.image_url)}" alt="" style="max-height:320px"></p>` : ""}${rows.length ? `<h2>Per 100 g</h2><table>${rows.map((r) => `<tr><th>${r[0]}</th><td>${esc(r[1])} ${r[2]}</td></tr>`).join("")}</table>` : ""}${x.ingredients_text ? `<h2>Ingredients</h2>${para(x.ingredients_text)}` : ""}${x.allergens_tags?.length ? `<p><b>Allergens listed:</b> ${x.allergens_tags.map((a) => esc(a.replace(/^\w+:/, ""))).join(", ")}</p>` : ""}`;
    return out(u, t, body, "Shown from Open Food Facts, a volunteer database. Always check the real label for allergens.");
  },
  // ---- OpenAlex works and authors ----
  async (u) => {
    if (host(u) !== "openalex.org") return null; const m = u.pathname.match(/^\/(?:works\/|authors\/)?([WA]\d+)\/?$/i); if (!m) return null; const id = m[1].toUpperCase();
    if (id[0] === "A") {
      const x = await json(`https://api.openalex.org/authors/${id}`), w = await json(`https://api.openalex.org/works?filter=author.id:${id}&sort=cited_by_count:desc&per-page=25`).catch(() => ({ results: [] }));
      const body = `<h1>${esc(x.display_name)}</h1><div class="meta">${num(x.works_count)} works · ${num(x.cited_by_count)} citations · h-index ${esc(x.summary_stats?.h_index ?? "")}</div><h2>Most cited</h2>${w.results.map((r) => `<p><a href="https://openalex.org/${esc(r.id.split("/").pop())}">${esc(r.display_name)}</a> <span class="meta">${esc(r.publication_year)} · ${num(r.cited_by_count)} citations</span></p>`).join("")}`;
      return out(u, x.display_name, body, "Shown from OpenAlex's open API.");
    }
    const x = await json(`https://api.openalex.org/works/${id}`); if (!x?.display_name) return null; const idx = x.abstract_inverted_index, words = [];
    if (idx) for (const [w, ps] of Object.entries(idx)) for (const p of ps) words[p] = w;
    const body = `<h1>${esc(x.display_name)}</h1><div class="meta">${(x.authorships || []).slice(0, 12).map((a) => esc(a.author?.display_name)).join(", ")}<br>${esc(x.primary_location?.source?.display_name || "")} · ${esc(x.publication_year)} · ${num(x.cited_by_count)} citations${x.open_access?.is_oa ? " · open access" : ""}</div>${words.length ? `<h2>Abstract</h2><p>${esc(words.filter(Boolean).join(" "))}</p>` : ""}<p>${x.open_access?.oa_url ? `<a href="${esc(x.open_access.oa_url)}">Read the full text</a> · ` : ""}${x.doi ? `<a href="${esc(x.doi)}">${esc(x.doi.replace("https://doi.org/", "doi:"))}</a>` : ""}</p><p>${tags((x.topics || []).slice(0, 6).map((c) => c.display_name))}</p>`;
    return out(u, x.display_name, body, "Shown from OpenAlex's open API.");
  },
  // ---- Europe PMC articles ----
  async (u) => {
    if (host(u) !== "europepmc.org") return null; const m = u.pathname.match(/^\/(?:article|abstract)\/([A-Z]+)\/([\w.]+)/i); if (!m) return null;
    const x = (await json(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:${encodeURIComponent(m[2])}%20AND%20SRC:${encodeURIComponent(m[1].toUpperCase())}&resultType=core&format=json`)).resultList?.result?.[0]; if (!x) return null;
    const body = `<h1>${esc(x.title)}</h1><div class="meta">${esc(x.authorString || "")}<br>${esc(x.journalInfo?.journal?.title || x.bookOrReportDetails?.publisher || "")} · ${esc(x.firstPublicationDate || x.pubYear || "")} · cited ${num(x.citedByCount)} times${x.isOpenAccess === "Y" ? " · open access" : ""}</div><h2>Abstract</h2><div>${x.abstractText || "<p>No abstract.</p>"}</div><p>${tags(x.keywordList?.keyword)}</p><p>${x.pmcid ? `<a href="https://europepmc.org/article/PMC/${esc(x.pmcid)}">Full text</a> · ` : ""}${x.doi ? `<a href="https://doi.org/${esc(x.doi)}">doi:${esc(x.doi)}</a>` : ""}</p>`;
    return out(u, x.title, body, "Shown from Europe PMC's open API.");
  },
  // ---- Audius artists and tracks ----
  async (u) => {
    if (host(u) !== "audius.co" || u.pathname.split("/").filter(Boolean).length < 1 || /^\/(trending|explore|feed|search|signin|signup|settings)/.test(u.pathname)) return null;
    const API = "https://api.audius.co/v1", APP = "app_name=kitsune", x = (await json(`${API}/resolve?url=${encodeURIComponent(u.origin + u.pathname)}&${APP}`)).data; if (!x?.id) return null;
    const row = (t) => `<div class="card"><div style="flex:1"><b>${esc(t.title)}</b> <span class="meta">${esc(t.user?.name || "")} · ${dur(t.duration)} · ${num(t.play_count)} plays</span><br><audio controls preload="none" src="${API}/tracks/${esc(t.id)}/stream?${APP}"></audio></div></div>`;
    if (x.handle) {
      const tr = await json(`${API}/users/${x.id}/tracks?limit=25&${APP}`).catch(() => ({ data: [] }));
      const body = `<h1>${esc(x.name)}</h1><div class="meta">@${esc(x.handle)} · ${num(x.follower_count)} followers · ${num(x.track_count)} tracks${x.location ? " · " + esc(x.location) : ""}</div>${x.profile_picture?.["480x480"] ? `<p><img src="${esc(x.profile_picture["480x480"])}" alt="" style="width:130px;border-radius:50%"></p>` : ""}${para(x.bio)}<h2>Tracks</h2>${(tr.data || []).map(row).join("")}`;
      return out(u, x.name, body, "Shown from Audius's open API.");
    }
    if (!x.title) return null;
    const body = `<h1>${esc(x.title)}</h1><div class="meta">${esc(x.user?.name || "")} · ${esc(x.genre || "")} · ${dur(x.duration)} · ${num(x.play_count)} plays</div>${x.artwork?.["480x480"] ? `<p><img src="${esc(x.artwork["480x480"])}" alt="" style="max-height:320px"></p>` : ""}<p><audio controls src="${API}/tracks/${esc(x.id)}/stream?${APP}"></audio></p>${para(x.description)}`;
    return out(u, x.title, body, "Shown from Audius's open API.");
  },
  // ---- Sketchfab 3D models ----
  async (u) => {
    if (host(u) !== "sketchfab.com") return null; const m = u.pathname.match(/^\/(?:3d-models\/[^/]*-|models\/)([0-9a-f]{32})/i); if (!m) return null;
    const x = await json(`https://api.sketchfab.com/v3/models/${m[1]}`); if (!x?.uid) return null;
    const body = `<h1>${esc(x.name)}</h1><div class="meta">by ${esc(x.user?.displayName || "")} · ${num(x.viewCount)} views · ${num(x.likeCount)} likes · ${num(x.faceCount)} faces${x.license?.label ? " · " + esc(x.license.label) : ""}</div><iframe src="https://sketchfab.com/models/${esc(x.uid)}/embed" title="${esc(x.name)}" width="100%" height="460" allow="autoplay; fullscreen; xr-spatial-tracking" allowfullscreen></iframe><p>${tags((x.tags || []).map((t) => t.name))}</p>${para(x.description)}`;
    return out(u, x.name, body, "Shown from Sketchfab's open API.");
  },
  // ---- Observable notebooks: the writing and the code, cell by cell ----
  async (u) => {
    if (host(u) !== "observablehq.com") return null; const m = u.pathname.match(/^\/(@[\w-]+\/[\w-]+)\/?$/); if (!m) return null;
    const x = await json(`https://api.observablehq.com/document/${m[1]}`); if (!x?.nodes) return null; const t = x.title || m[1];
    const body = `<h1>${esc(t)}</h1><div class="meta">${esc(x.owner?.name || x.owner?.login || "")} · updated ${esc(when(x.update_time))}${x.license ? " · " + esc(x.license) : ""}</div>${x.nodes.map((n) => { const v = n.value || ""; const md = v.match(/^\s*md`([\s\S]*)`\s*$/); return md ? para(md[1].replace(/^#+\s*/gm, "")) : n.mode === "md" ? para(v.replace(/^#+\s*/gm, "")) : `<pre>${esc(v)}</pre>`; }).join("")}`;
    return out(u, t, body, "Shown from Observable's public notebook data. Charts run only on Observable itself; this shows the text and code.");
  },
  // ---- Odysee videos ----
  async (u) => {
    if (host(u) !== "odysee.com") return null; const p = (() => { try { return decodeURIComponent(u.pathname); } catch { return u.pathname; } })().split("/").filter(Boolean); if (!p.length || p[0] === "$" || p.length > 2) return null;
    const uri = "lbry://" + p.map((s) => s.replace(":", "#")).join("/"), j = await post("https://api.na-backend.odysee.com/api/v1/proxy?m=resolve", { jsonrpc: "2.0", method: "resolve", params: { urls: [uri] } }), x = j.result?.[uri]; if (!x?.claim_id) return null; const v = x.value || {}, t = v.title || x.name;
    if (x.value_type === "channel") { const l = await post("https://api.na-backend.odysee.com/api/v1/proxy?m=claim_search", { jsonrpc: "2.0", method: "claim_search", params: { channel_ids: [x.claim_id], page_size: 24, order_by: ["release_time"], claim_type: ["stream"], no_totals: true } }).catch(() => null); const items = l?.result?.items || []; const body = `<h1>${esc(t)}</h1><div class="meta">${esc(x.name)}</div>${v.thumbnail?.url ? `<p><img src="${esc(v.thumbnail.url)}" alt="" style="width:120px;border-radius:50%"></p>` : ""}${para(v.description)}<h2>Latest</h2><div class="grid">${items.map((c) => `<a href="https://odysee.com/${esc(x.name)}:${esc(x.claim_id)}/${esc(c.name)}:${esc(c.claim_id)}">${c.value?.thumbnail?.url ? `<img src="${esc(c.value.thumbnail.url)}" alt="" loading="lazy"><br>` : ""}${esc(c.value?.title || c.name)}</a>`).join("")}</div>`; return out(u, t, body, "Shown from Odysee's open API."); }
    const body = `<h1>${esc(t)}</h1><div class="meta">${esc(x.signing_channel?.value?.title || x.signing_channel?.name || "")} · ${esc(when(v.release_time ? +v.release_time : ""))}${v.video?.duration ? " · " + dur(v.video.duration) : ""}</div><iframe src="https://odysee.com/$/embed/${esc(encodeURIComponent(x.name))}/${esc(x.claim_id)}" title="${esc(t)}" width="560" height="315" allowfullscreen></iframe><p>${tags(v.tags)}</p>${para(v.description)}`;
    return out(u, t, body, "Shown from Odysee's open API.");
  },
];

return { adapters };
})();

const __WA6 = (() => {
const { json, text, when, num, tags, out, host } = __WA4;
// Kitsune Browser, v143: Hacker News threads and profiles via the Algolia API, BoardGameGeek games and users via XMLAPI2,
// TVMaze shows with season-by-season episode guides.

const adapters = [
  // ---- Hacker News item threads and user profiles ----
  async (u) => {
    if (host(u) !== "news.ycombinator.com") return null; const it = u.pathname === "/item" ? u.searchParams.get("id") : "", us = u.pathname === "/user" ? u.searchParams.get("id") : "";
    if (!/^\d+$/.test(it || "") && !(us && /^[\w.-]+$/.test(us))) return null;
    if (it) {
      const x = await json(`https://hn.algolia.com/api/v1/items/${it}`); if (!x || x.id == null) return null;
      const cnt = (c) => (c.children || []).reduce((n, k) => n + 1 + cnt(k), 0), c = cnt(x), dom = (s) => (s || "").match(/^https?:\/\/([^\/?#]+)/)?.[1] || "", t = x.title || `Hacker News item ${it}`;
      const tree = (k, d = 0) => `<div style="margin-left:${Math.min(d, 8) * 14}px;border-left:2px solid #8884;padding:2px 0 2px 10px;margin-top:10px"><div class="meta"><a href="https://news.ycombinator.com/user?id=${esc(k.author || "")}">${esc(k.author || "[deleted]")}</a> · ${esc(when(k.created_at))}</div>${k.text || "<i>[deleted]</i>"}${(k.children || []).map((y) => tree(y, d + 1)).join("")}</div>`;
      const body = `<h1>${x.url ? `<a href="${esc(x.url)}">${esc(x.title || "")}</a>` : esc(t)}</h1><div class="meta">${x.points != null ? num(x.points) + " points · " : ""}by <a href="https://news.ycombinator.com/user?id=${esc(x.author || "")}">${esc(x.author || "[deleted]")}</a> · ${esc(when(x.created_at))}${x.url ? " · " + esc(dom(x.url)) : ""}${c ? " · " + num(c) + " comments" : ""}</div>${x.text || ""}<h2>Discussion</h2>${(x.children || []).map((k) => tree(k)).join("") || "<p>No comments yet.</p>"}`;
      return out(u, t, body, "Shown from Hacker News' search API (Algolia).");
    }
    const x = await json(`https://hn.algolia.com/api/v1/users/${encodeURIComponent(us)}`); if (!x || x.username == null) return null;
    const body = `<h1>${esc(x.username || us)}</h1><div class="meta">${x.karma != null ? num(x.karma) + " karma · " : ""}joined ${esc(when(x.created_at))}</div>${x.about || ""}<p><a href="https://news.ycombinator.com/submitted?id=${esc(us)}">Submissions</a> · <a href="https://news.ycombinator.com/threads?id=${esc(us)}">Comments</a></p>`;
    return out(u, x.username || us, body, "Shown from Hacker News' search API (Algolia).");
  },
  // ---- BoardGameGeek things (board games, expansions, accessories, video games, RPG items) and users ----
  async (u) => {
    if (host(u) !== "boardgamegeek.com") return null; const t = u.pathname.match(/^\/(?:boardgame(?:expansion|accessory)?|videogame|rpgitem|rpgissue|rpgseries)\/(\d+)(?:\/[^\/]+)?\/?$/), f = u.pathname.match(/^\/user\/([\w.-]+)\/?$/);
    if (!t && !f) return null;
    if (t) {
      const d = new DOMParser().parseFromString(await text(`https://boardgamegeek.com/xmlapi2/thing?id=${t[1]}&stats=1`), "text/xml"), it = d.querySelector("item"); if (!it) return null;
      const v = (s) => it.querySelector(s)?.getAttribute("value") || "", name = it.querySelector("name[type=primary]")?.getAttribute("value") || v("name") || "BoardGameGeek " + t[1], img = it.querySelector("image")?.textContent || "";
      const meta = [it.getAttribute("type"), v("yearpublished") !== "0" ? v("yearpublished") : "", v("minplayers") ? `${v("minplayers")}${v("maxplayers") !== v("minplayers") ? "–" + v("maxplayers") : ""} players` : "", v("playingtime") ? `${v("playingtime")} min` : "", v("age") ? `age ${v("age")}+` : ""].filter(Boolean).map(esc).join(" · ");
      const stats = [v("average") ? `★ ${(+(v("average"))).toFixed(2)} average` : "", v("usersrated") ? `${num(v("usersrated"))} ratings` : "", v("bayesaverage") ? `geek rating ${(+(v("bayesaverage"))).toFixed(2)}` : "", v("owned") ? `${num(v("owned"))} own it` : ""].filter(Boolean).join(" · ");
      const rk = [...it.querySelectorAll("rank")].map((k) => [k.getAttribute("friendlyname") || k.getAttribute("name"), k.getAttribute("value")]).filter((p) => p[1] && p[1] !== "Not Ranked"), dsg = [...it.querySelectorAll("link[type=boardgamedesigner]")].map((l) => esc(l.getAttribute("value"))).join(", ");
      const body = `<h1>${esc(name)}</h1><div class="meta">${meta}</div>${img ? `<p><img src="${esc(img)}" alt="" style="max-height:340px"></p>` : ""}${stats ? `<div class="meta">${esc(stats)}</div>` : ""}${rk.length ? `<div class="meta">${rk.slice(0, 4).map((p) => `${esc(p[0])} #${esc(p[1])}`).join(" · ")}</div>` : ""}<p>${tags([...it.querySelectorAll("link[type=boardgamecategory]")].map((l) => l.getAttribute("value")))}</p>${dsg ? `<p class="meta">Designed by ${dsg}</p>` : ""}<p>${tags([...it.querySelectorAll("link[type=boardgamemechanic]")].map((l) => l.getAttribute("value")))}</p><div>${esc(it.querySelector("description")?.textContent || "")}</div>`;
      return out(u, name, body, "Shown from BoardGameGeek's open XMLAPI2.");
    }
    const d = new DOMParser().parseFromString(await text(`https://boardgamegeek.com/xmlapi2/user?name=${encodeURIComponent(f[1])}&top=1`), "text/xml"), usr = d.querySelector("user"); if (!usr || !usr.getAttribute("id")) return null;
    const w = (s) => usr.querySelector(s)?.getAttribute("value") || "", nm = usr.getAttribute("name") || f[1], top = [...usr.querySelectorAll("top item")].map((k) => `<a href="https://boardgamegeek.com/boardgame/${esc(k.getAttribute("id"))}">${esc(k.getAttribute("name"))}</a>`);
    const body = `<h1>${esc(nm)}</h1><div class="meta">BoardGameGeek member since ${esc(w("yearregistered"))}${w("lastlogin") ? " · last seen " + esc(w("lastlogin")) : ""}${w("country") ? " · " + esc(w("country")) : ""}</div>${w("avatarlink") ? `<p><img src="${esc(w("avatarlink"))}" alt="" style="width:120px;border-radius:12px"></p>` : ""}${w("about") ? `<div>${w("about")}</div>` : ""}${top.length ? `<h2>Top games</h2><div class="grid">${top.map((s) => `<div>${s}</div>`).join("")}</div>` : ""}`;
    return out(u, nm, body, "Shown from BoardGameGeek's open XMLAPI2.");
  },
  // ---- TVMaze shows, with a season-by-season episode guide ----
  async (u) => {
    if (host(u) !== "tvmaze.com") return null; const m = u.pathname.match(/^\/shows\/(\d+)(?:\/episodes)?\/?$/); if (!m) return null;
    const [x, eps] = await Promise.all([json(`https://api.tvmaze.com/shows/${m[1]}`), json(`https://api.tvmaze.com/shows/${m[1]}/episodes`).catch(() => [])]);
    if (!x?.name) return null;
    const by = {}; for (const e of eps) (by[e.season] ||= []).push(e);
    const sn = Object.keys(by).sort((a, b) => a - b);
    const meta = [x.type, (x.genres || []).join(", "), x.premiered ? `premiered ${when(x.premiered)}` : "", x.status, x.rating?.average ? `★ ${x.rating.average}` : "", x.averageRuntime ? `${x.averageRuntime} min` : "", x.network?.name ? `on ${x.network.name}` : x.webChannel?.name ? `on ${x.webChannel.name}` : "", eps.length ? `${num(eps.length)} episodes` : ""].filter(Boolean).map(esc).join(" · ");
    const body = `<h1>${esc(x.name)}</h1><div class="meta">${meta}</div>${x.image?.original ? `<p><img src="${esc(x.image.original.replace(/^http:/, "https:"))}" alt="" style="max-height:340px"></p>` : ""}${x.summary || ""}${x.officialSite ? `<p><a href="${esc(x.officialSite)}">Official site</a></p>` : ""}${sn.length ? sn.map((s) => `<h2>${s === "0" ? "Specials" : "Season " + esc(s)}</h2><table>${by[s].map((e) => `<tr><td>${e.number ?? "?"}</td><td>${esc(e.name)}</td><td>${esc(e.airdate || "")}</td><td>${e.runtime ? esc(e.runtime) + " min" : ""}</td></tr>`).join("")}</table>`).join("") : "<p>No episodes listed.</p>"}`;
    return out(u, x.name, body, "Shown from TVMaze's open API.");
  },
];

return { adapters };
})();

const ALL_ADAPTERS = [...__WA1.adapters, ...__WA2.adapters, ...__WA3.adapters, ...__WA4.adapters, ...__WA5.adapters, ...__WA6.adapters];

export async function tryAdapter(raw, opts = {}) {
  let u; try { u = new URL(raw); } catch { return null; }
  for (const a of ALL_ADAPTERS) {
    try { const r = await a(u, opts); if (r?.html) return { ...r, status: 200, kind: "html", adapted: true }; } catch {}
  }
  return null;
}
