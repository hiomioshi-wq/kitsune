// Kitsune Browser — Wave 2 Power Suite (Feeds, Dev Tools, Focus Timer, Daily Wiki, Collections, URL Sanitizer)
import { runRegexTest, computeLineDiff } from "./wave3.js";

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const DEFAULT_FEEDS = [
  { id: "hn", name: "Hacker News", url: "https://news.ycombinator.com/rss", cat: "Tech" },
  { id: "lobsters", name: "Lobsters", url: "https://lobste.rs/rss", cat: "Tech" },
  { id: "ars", name: "Ars Technica", url: "https://feeds.arstechnica.com/arstechnica/index", cat: "Tech" },
  { id: "verge", name: "The Verge", url: "https://www.theverge.com/rss/index.xml", cat: "Tech" },
  { id: "mittr", name: "MIT Tech Review", url: "https://www.technologyreview.com/feed/", cat: "Tech" },
  { id: "devto", name: "DEV Community", url: "https://dev.to/feed", cat: "Programming" },
  { id: "css-tricks", name: "CSS-Tricks", url: "https://css-tricks.com/feed/", cat: "Design" },
  { id: "smashing", name: "Smashing Mag", url: "https://www.smashingmagazine.com/feed/", cat: "Design" },
  { id: "krebs", name: "Krebs on Security", url: "https://krebsonsecurity.com/feed/", cat: "Security" },
  { id: "schneier", name: "Schneier on Security", url: "https://www.schneier.com/feed/atom/", cat: "Security" },
  { id: "nasa", name: "NASA Breaking News", url: "https://www.nasa.gov/rss/dyn/breaking_news.rss", cat: "Space" },
  { id: "space", name: "Space.com", url: "https://www.space.com/feeds/all", cat: "Space" },
  { id: "quanta", name: "Quanta Magazine", url: "https://www.quantamagazine.org/feed/", cat: "Science" },
  { id: "sciencedaily", name: "ScienceDaily", url: "https://www.sciencedaily.com/rss/top/science.xml", cat: "Science" },
  { id: "nature", name: "Nature News", url: "https://www.nature.com/nature.rss", cat: "Science" },
  { id: "arxiv-cs", name: "arXiv CS.AI", url: "https://export.arxiv.org/rss/cs.AI", cat: "Research" },
  { id: "arxiv-lg", name: "arXiv CS.LG", url: "https://export.arxiv.org/rss/cs.LG", cat: "Research" },
  { id: "bbc-world", name: "BBC World", url: "https://feeds.bbci.co.uk/news/world/rss.xml", cat: "News" },
  { id: "npr", name: "NPR News", url: "https://feeds.npr.org/1001/rss.xml", cat: "News" },
  { id: "guardian-world", name: "The Guardian World", url: "https://www.theguardian.com/world/rss", cat: "News" },
  { id: "gutenberg", name: "Project Gutenberg New", url: "https://www.gutenberg.org/cache/epub/feeds/today.rss", cat: "Books" },
  { id: "pdr", name: "Public Domain Review", url: "https://publicdomainreview.org/rss.xml", cat: "Culture" },
  { id: "aeon", name: "Aeon Essays", url: "https://aeon.co/feed.rss", cat: "Culture" },
  { id: "xkcd", name: "xkcd Comics", url: "https://xkcd.com/rss.xml", cat: "Culture" },
  { id: "python-blog", name: "Python Insider", url: "https://blog.python.org/feeds/posts/default?alt=rss", cat: "Programming" },
  { id: "rust-blog", name: "Rust Blog", url: "https://blog.rust-lang.org/feed.xml", cat: "Programming" },
  { id: "go-blog", name: "Go Blog", url: "https://go.dev/blog/feed.atom", cat: "Programming" },
  { id: "moz-hacks", name: "Mozilla Hacks", url: "https://hacks.mozilla.org/feed/", cat: "Programming" },
  { id: "web-dev", name: "web.dev", url: "https://web.dev/feed.xml", cat: "Design" },
  { id: "cf-blog", name: "Cloudflare Blog", url: "https://blog.cloudflare.com/rss/", cat: "Tech" },
  { id: "eff", name: "EFF Deeplinks", url: "https://www.eff.org/rss/updates.xml", cat: "Security" },
  { id: "lob-sec", name: "Lobsters Security", url: "https://lobste.rs/t/security.rss", cat: "Security" },
  { id: "wired-sci", name: "Wired Science", url: "https://www.wired.com/feed/category/science/latest/rss", cat: "Science" },
  { id: "sci-am", name: "Scientific American", url: "https://rss.sciam.com/ScientificAmerican-Global", cat: "Science" },
  { id: "se-new", name: "Standard Ebooks", url: "https://standardebooks.org/feeds/rss/new-releases", cat: "Books" },
  { id: "rps", name: "Rock Paper Shotgun", url: "https://www.rockpapershotgun.com/feed", cat: "Culture" },
];

const TRACKING_PARAMS = new Set([
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id",
  "fbclid", "gclid", "gclsrc", "dclid", "msclkid", "mc_cid", "mc_eid", "igshid",
  "mkt_tok", "vero_id", "oly_anon_id", "oly_enc_id", "rb_clickid", "s_kwcid",
]);

export function sanitizeUrl(rawUrl) {
  if (!/^https?:\/\//i.test(rawUrl)) return { url: rawUrl, stripped: 0 };
  try {
    const u = new URL(rawUrl);
    let stripped = 0;
    for (const k of [...u.searchParams.keys()]) {
      if (TRACKING_PARAMS.has(k.toLowerCase()) || k.toLowerCase().startsWith("utm_")) {
        u.searchParams.delete(k);
        stripped++;
      }
    }
    return { url: u.toString(), stripped };
  } catch {
    return { url: rawUrl, stripped: 0 };
  }
}

// ---------- RSS / Atom XML Parser ----------
export function parseFeedXml(xmlText, feedName = "") {
  const doc = new DOMParser().parseFromString(xmlText, "text/xml");
  if (doc.querySelector("parsererror")) throw new Error("Invalid RSS/Atom XML");
  const items = [];
  const rssItems = [...doc.querySelectorAll("item")];
  if (rssItems.length) {
    for (const el of rssItems.slice(0, 35)) {
      const title = el.querySelector("title")?.textContent?.trim() || "Untitled";
      const link = el.querySelector("link")?.textContent?.trim() || el.querySelector("guid")?.textContent?.trim() || "";
      const pubDate = el.querySelector("pubDate")?.textContent?.trim() || el.querySelector("dc\\:date, date")?.textContent?.trim() || "";
      const descRaw = el.querySelector("description, content\\:encoded")?.textContent || "";
      const desc = descRaw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 220);
      if (link) items.push({ title, link, pubDate, desc, feed: feedName });
    }
    return items;
  }
  // Atom fallback
  for (const el of [...doc.querySelectorAll("entry")].slice(0, 35)) {
    const title = el.querySelector("title")?.textContent?.trim() || "Untitled";
    const linkEl = el.querySelector("link[href]");
    const link = linkEl?.getAttribute("href") || el.querySelector("id")?.textContent?.trim() || "";
    const pubDate = el.querySelector("updated, published")?.textContent?.trim() || "";
    const descRaw = el.querySelector("summary, content")?.textContent || "";
    const desc = descRaw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 220);
    if (link) items.push({ title, link, pubDate, desc, feed: feedName });
  }
  return items;
}

// ---------- Simple Safe Markdown Renderer (for Dev Tools) ----------
export function renderSimpleMarkdown(md) {
  let html = esc(md || "");
  html = html.replace(/```([\s\S]*?)```/g, (_, code) => `<pre class="md-pre">${code.trim()}</pre>`);
  html = html.replace(/`([^`\n]+)`/g, "<code>$1</code>");
  html = html.replace(/^### (.+)$/gm, "<h3>$1</h3>");
  html = html.replace(/^## (.+)$/gm, "<h2>$1</h2>");
  html = html.replace(/^# (.+)$/gm, "<h1>$1</h1>");
  html = html.replace(/^&gt; (.+)$/gm, "<blockquote>$1</blockquote>");
  html = html.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, `<a href="$2" target="_blank" rel="noopener">$1</a>`);
  html = html.replace(/^- (.+)$/gm, "<li>$1</li>");
  html = html.replace(/(<li>.*<\/li>\n?)+/g, (m) => `<ul>${m}</ul>`);
  html = html.replace(/\n{2,}/g, "</p><p>");
  return `<div class="md-preview"><p>${html}</p></div>`;
}

// ---------- Color / Contrast Helpers ----------
function hexToRgb(hex) {
  const clean = String(hex || "").replace("#", "").trim();
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function relLum({ r, g, b }) {
  const f = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
export function contrastRatio(hexA, hexB) {
  const a = hexToRgb(hexA), b = hexToRgb(hexB);
  if (!a || !b) return null;
  const l1 = relLum(a), l2 = relLum(b);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return { ratio: ratio.toFixed(2), rgbA: `rgb(${a.r}, ${a.g}, ${a.b})`, rgbB: `rgb(${b.r}, ${b.g}, ${b.b})`, aa: ratio >= 4.5, aaa: ratio >= 7 };
}

// ---------- Dev Workbench UI Renderer ----------
export function mountToolsView(container, toast) {
  let activeTool = "json";
  const tools = [
    { id: "json", label: "JSON Studio" },
    { id: "md", label: "Markdown" },
    { id: "encode", label: "Base64 / URL" },
    { id: "text", label: "Word Counter" },
    { id: "time", label: "Timestamps" },
    { id: "uuid", label: "UUID Gen" },
    { id: "color", label: "Contrast" },
    { id: "regex", label: "Regex" },
    { id: "diff", label: "Text Diff" },
    { id: "url", label: "URL Parser" },
  ];

  const paint = () => {
    container.innerHTML = `
      <div class="pv-inner">
        <div class="pv-head">
          <div>
            <span class="rm-meta">Offline Browser Workbench</span>
            <h1>Dev &amp; Quick Tools</h1>
          </div>
        </div>
        <div class="sr-tabs" id="tools-tabs" style="margin-bottom:16px">
          ${tools.map((t) => `<button class="sr-tab ${activeTool === t.id ? "active" : ""}" data-tool="${t.id}" type="button">${t.label}</button>`).join("")}
        </div>
        <div id="tool-stage" class="tool-stage"></div>
      </div>`;
    container.querySelectorAll("[data-tool]").forEach((b) => {
      b.onclick = () => { activeTool = b.dataset.tool; paint(); };
    });
    const stage = container.querySelector("#tool-stage");

    if (activeTool === "json") {
      stage.innerHTML = `
        <div class="tool-card">
          <div class="tool-bar">
            <button class="pill-btn primary" id="tj-fmt" type="button">Format (2 spaces)</button>
            <button class="pill-btn" id="tj-min" type="button">Minify</button>
            <button class="pill-btn" id="tj-sort" type="button">Sort Keys</button>
            <button class="pill-btn" id="tj-copy" type="button">Copy</button>
            <button class="pill-btn" id="tj-clear" type="button">Clear</button>
            <span id="tj-status" class="tool-status"></span>
          </div>
          <textarea id="tj-in" class="tool-area" placeholder='Paste JSON here… e.g. {"kitsune":true,"tabs":[1,2,3]}'></textarea>
        </div>`;
      const ta = stage.querySelector("#tj-in");
      const st = stage.querySelector("#tj-status");
      const sortObj = (v) => Array.isArray(v) ? v.map(sortObj) : (v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortObj(v[k])])) : v);
      const run = (fn) => {
        try {
          const parsed = JSON.parse(ta.value);
          ta.value = fn(parsed);
          st.textContent = `Valid JSON · ${ta.value.length} chars`;
          st.className = "tool-status ok";
        } catch (e) {
          st.textContent = `Error: ${e.message}`;
          st.className = "tool-status err";
        }
      };
      stage.querySelector("#tj-fmt").onclick = () => run((p) => JSON.stringify(p, null, 2));
      stage.querySelector("#tj-min").onclick = () => run((p) => JSON.stringify(p));
      stage.querySelector("#tj-sort").onclick = () => run((p) => JSON.stringify(sortObj(p), null, 2));
      stage.querySelector("#tj-copy").onclick = () => navigator.clipboard?.writeText(ta.value).then(() => toast("Copied JSON"), () => toast("Couldn't copy."));
      stage.querySelector("#tj-clear").onclick = () => { ta.value = ""; st.textContent = ""; st.className = "tool-status"; ta.focus(); };
    } else if (activeTool === "md") {
      stage.innerHTML = `
        <div class="tool-split">
          <div class="tool-card">
            <div class="tool-bar"><strong>Markdown Input</strong><button class="pill-btn" id="tmd-copy" type="button">Copy HTML</button></div>
            <textarea id="tmd-in" class="tool-area" placeholder="# Hello Kitsune&#10;&#10;Write **Markdown** here…"># Kitsune Notes\n\nWrite **bold**, *italic*, \`inline code\`, and [links](https://example.com).\n\n> Distraction-free preview.\n\n- Spaces\n- Split View\n- 320+ Open APIs</textarea>
          </div>
          <div class="tool-card">
            <div class="tool-bar"><strong>Live Preview</strong></div>
            <div id="tmd-out" class="tool-preview"></div>
          </div>
        </div>`;
      const ta = stage.querySelector("#tmd-in");
      const out = stage.querySelector("#tmd-out");
      const sync = () => { out.innerHTML = renderSimpleMarkdown(ta.value); };
      sync();
      ta.oninput = sync;
      stage.querySelector("#tmd-copy").onclick = () => navigator.clipboard?.writeText(out.innerHTML).then(() => toast("Copied HTML"), () => toast("Couldn't copy."));
    } else if (activeTool === "encode") {
      stage.innerHTML = `
        <div class="tool-card">
          <div class="tool-bar">
            <button class="pill-btn primary" id="te-b64e" type="button">Base64 Encode</button>
            <button class="pill-btn" id="te-b64d" type="button">Base64 Decode</button>
            <button class="pill-btn" id="te-urle" type="button">URL Encode</button>
            <button class="pill-btn" id="te-urld" type="button">URL Decode</button>
            <button class="pill-btn" id="te-swap" type="button">⇄ Swap</button>
            <button class="pill-btn" id="te-copy" type="button">Copy Output</button>
          </div>
          <div class="tool-split">
            <textarea id="te-in" class="tool-area" placeholder="Input text…"></textarea>
            <textarea id="te-out" class="tool-area" placeholder="Output appears here…" readonly></textarea>
          </div>
        </div>`;
      const inp = stage.querySelector("#te-in"), out = stage.querySelector("#te-out");
      const safe = (fn) => { try { out.value = fn(inp.value); } catch (e) { out.value = `Error: ${e.message}`; } };
      stage.querySelector("#te-b64e").onclick = () => safe((s) => { const bytes = new TextEncoder().encode(s); let bin = ""; for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]); return btoa(bin); });
      stage.querySelector("#te-b64d").onclick = () => safe((s) => { const bin = atob(s.trim()); const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); return new TextDecoder("utf-8", { fatal: true }).decode(bytes); });
      stage.querySelector("#te-urle").onclick = () => safe((s) => encodeURIComponent(s));
      stage.querySelector("#te-urld").onclick = () => safe((s) => decodeURIComponent(s));
      stage.querySelector("#te-swap").onclick = () => { const tmp = inp.value; inp.value = out.value; out.value = tmp; };
      stage.querySelector("#te-copy").onclick = () => { navigator.clipboard?.writeText(out.value).then(() => toast("Copied output"), () => toast("Couldn't copy.")); };
    } else if (activeTool === "text") {
      stage.innerHTML = `
        <div class="tool-card">
          <div class="tool-stats" id="tw-stats"></div>
          <textarea id="tw-in" class="tool-area" placeholder="Paste or type text to count words, characters, sentences, and reading time…"></textarea>
        </div>`;
      const ta = stage.querySelector("#tw-in"), st = stage.querySelector("#tw-stats");
      const update = () => {
        const s = ta.value;
        const words = s.trim() ? s.trim().split(/\s+/).length : 0;
        const chars = s.length;
        const noSpace = s.replace(/\s/g, "").length;
        const lines = s ? s.split(/\n/).length : 0;
        const sentences = s.trim() ? s.split(/[.!?]+/).filter((x) => x.trim()).length : 0;
        const readMin = Math.max(0, Math.ceil(words / 230));
        st.innerHTML = `
          <div class="stat-pill"><strong>${words}</strong><span>Words</span></div>
          <div class="stat-pill"><strong>${chars}</strong><span>Chars</span></div>
          <div class="stat-pill"><strong>${noSpace}</strong><span>No Spaces</span></div>
          <div class="stat-pill"><strong>${lines}</strong><span>Lines</span></div>
          <div class="stat-pill"><strong>${sentences}</strong><span>Sentences</span></div>
          <div class="stat-pill"><strong>~${readMin}m</strong><span>Read Time</span></div>`;
      };
      update(); ta.oninput = update;
    } else if (activeTool === "time") {
      const nowSec = Math.floor(Date.now() / 1000);
      stage.innerHTML = `
        <div class="tool-card">
          <div class="tool-bar">
            <input id="tt-in" class="api-search" type="text" value="${nowSec}" placeholder="Unix timestamp (sec or ms) or ISO date">
            <button class="pill-btn primary" id="tt-now" type="button">Now</button>
          </div>
          <div id="tt-out" class="tool-kv"></div>
        </div>`;
      const inp = stage.querySelector("#tt-in"), out = stage.querySelector("#tt-out");
      const update = () => {
        const raw = inp.value.trim();
        let d;
        if (/^-?\d+$/.test(raw)) {
          const n = Number(raw);
          d = new Date(Math.abs(n) < 1e12 ? n * 1000 : n);
        } else d = new Date(raw);
        if (Number.isNaN(d.getTime())) { out.innerHTML = `<div class="tool-status err">Invalid timestamp or date.</div>`; return; }
        out.innerHTML = `
          <div class="kv-row"><span>Unix (seconds)</span><div style="display:flex;align-items:center;gap:6px"><code>${Math.floor(d.getTime() / 1000)}</code><button class="api-btn" data-tt-copy="${Math.floor(d.getTime() / 1000)}" type="button">Copy</button></div></div>
          <div class="kv-row"><span>Unix (ms)</span><div style="display:flex;align-items:center;gap:6px"><code>${d.getTime()}</code><button class="api-btn" data-tt-copy="${d.getTime()}" type="button">Copy</button></div></div>
          <div class="kv-row"><span>ISO 8601 (UTC)</span><div style="display:flex;align-items:center;gap:6px"><code>${d.toISOString()}</code><button class="api-btn" data-tt-copy="${d.toISOString()}" type="button">Copy</button></div></div>
          <div class="kv-row"><span>Local</span><div style="display:flex;align-items:center;gap:6px"><code>${esc(d.toString())}</code><button class="api-btn" data-tt-copy="${esc(d.toString())}" type="button">Copy</button></div></div>`;
        out.querySelectorAll("[data-tt-copy]").forEach((b) => b.onclick = () => navigator.clipboard?.writeText(b.dataset.ttCopy).then(() => toast("Copied timestamp"), () => toast("Couldn't copy.")));
      };
      update(); inp.oninput = update;
      stage.querySelector("#tt-now").onclick = () => { inp.value = String(Math.floor(Date.now() / 1000)); update(); };
    } else if (activeTool === "uuid") {
      stage.innerHTML = `
        <div class="tool-card">
          <div class="tool-bar">
            <button class="pill-btn primary" id="tu-1" type="button">Generate 1</button>
            <button class="pill-btn" id="tu-5" type="button">Generate 5</button>
            <button class="pill-btn" id="tu-20" type="button">Generate 20</button>
            <button class="pill-btn" id="tu-copy" type="button">Copy All</button>
          </div>
          <textarea id="tu-out" class="tool-area" readonly></textarea>
        </div>`;
      const out = stage.querySelector("#tu-out");
      const gen = (n) => {
        const list = Array.from({ length: n }, () => (crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => { const r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 0x3 | 0x8)).toString(16); })));
        out.value = list.join("\n");
      };
      gen(5);
      stage.querySelector("#tu-1").onclick = () => gen(1);
      stage.querySelector("#tu-5").onclick = () => gen(5);
      stage.querySelector("#tu-20").onclick = () => gen(20);
      stage.querySelector("#tu-copy").onclick = () => navigator.clipboard?.writeText(out.value).then(() => toast("Copied UUIDs"), () => toast("Couldn't copy."));
    } else if (activeTool === "color") {
      stage.innerHTML = `
        <div class="tool-card">
          <div class="tool-bar">
            <label class="color-pick">Foreground <input id="tc-a" type="color" value="#eef0f6"><input id="tc-at" class="hex-in" value="#eef0f6"></label>
            <label class="color-pick">Background <input id="tc-b" type="color" value="#11131d"><input id="tc-bt" class="hex-in" value="#11131d"></label>
            <button class="pill-btn" id="tc-swap" type="button">⇄ Swap</button>
          </div>
          <div id="tc-preview" class="color-preview">The quick brown kitsune jumps over the lazy moon.</div>
          <div id="tc-res" class="tool-kv"></div>
        </div>`;
      const a = stage.querySelector("#tc-a"), b = stage.querySelector("#tc-b");
      const at = stage.querySelector("#tc-at"), bt = stage.querySelector("#tc-bt");
      const prev = stage.querySelector("#tc-preview"), res = stage.querySelector("#tc-res");
      const update = () => {
        const cr = contrastRatio(at.value, bt.value);
        if (!cr) return;
        prev.style.color = at.value;
        prev.style.background = bt.value;
        res.innerHTML = `
          <div class="kv-row"><span>Contrast Ratio</span><code>${cr.ratio}:1</code></div>
          <div class="kv-row"><span>WCAG AA (Normal)</span><code class="${cr.aa ? "ok-txt" : "err-txt"}">${cr.aa ? "PASS ✓" : "FAIL"}</code></div>
          <div class="kv-row"><span>WCAG AAA (Normal)</span><code class="${cr.aaa ? "ok-txt" : "err-txt"}">${cr.aaa ? "PASS ✓" : "FAIL"}</code></div>
          <div class="kv-row"><span>RGB Values</span><code>${cr.rgbA} / ${cr.rgbB}</code></div>`;
      };
      a.oninput = () => { at.value = a.value; update(); };
      b.oninput = () => { bt.value = b.value; update(); };
      at.oninput = () => { if (/^#[0-9a-f]{6}$/i.test(at.value)) a.value = at.value; update(); };
      bt.oninput = () => { if (/^#[0-9a-f]{6}$/i.test(bt.value)) b.value = bt.value; update(); };
      stage.querySelector("#tc-swap").onclick = () => { const t = at.value; at.value = bt.value; bt.value = t; a.value = at.value; b.value = bt.value; update(); };
      update();
    } else if (activeTool === "regex") {
      stage.innerHTML = `
        <div class="tool-card">
          <div class="tool-bar">
            <input id="tr-pat" class="api-search" type="text" value="\\b\\w{5,}\\b" placeholder="Regex pattern…">
            <input id="tr-flags" class="hex-in" type="text" value="gi" placeholder="flags">
            <span id="tr-stat" class="tool-status"></span>
          </div>
          <textarea id="tr-in" class="tool-area" style="min-height:140px" placeholder="Sample text to test…">Kitsune Browser pairs Arc-style Spaces with Split View, Reader Mode, and 320+ Open APIs.</textarea>
          <div id="tr-out" class="tool-preview" style="min-height:120px;white-space:pre-wrap;font-family:var(--font-mono);font-size:12.5px"></div>
        </div>`;
      const pat = stage.querySelector("#tr-pat"), fl = stage.querySelector("#tr-flags");
      const inp = stage.querySelector("#tr-in"), out = stage.querySelector("#tr-out"), st = stage.querySelector("#tr-stat");
      const update = () => {
        try {
          const r = runRegexTest(pat.value, fl.value, inp.value);
          out.innerHTML = r.html;
          st.textContent = `${r.count} match${r.count === 1 ? "" : "es"}`;
          st.className = "tool-status ok";
        } catch (e) {
          st.textContent = e.message;
          st.className = "tool-status err";
        }
      };
      pat.oninput = fl.oninput = inp.oninput = update;
      update();
    } else if (activeTool === "diff") {
      stage.innerHTML = `
        <div class="tool-card">
          <div class="tool-split">
            <textarea id="td-a" class="tool-area" style="min-height:160px" placeholder="Original text…">Kitsune v1\nSpaces\nReader Mode</textarea>
            <textarea id="td-b" class="tool-area" style="min-height:160px" placeholder="Modified text…">Kitsune v3\nSpaces\nSplit View\nReader Mode</textarea>
          </div>
          <div id="td-stat" class="tool-status"></div>
          <div id="td-out" class="diff-out"></div>
        </div>`;
      const a = stage.querySelector("#td-a"), b = stage.querySelector("#td-b");
      const out = stage.querySelector("#td-out"), st = stage.querySelector("#td-stat");
      const update = () => {
        const d = computeLineDiff(a.value, b.value);
        st.textContent = `+${d.added} added · −${d.removed} removed`;
        out.innerHTML = d.rows.map((r) => `<div class="diff-line ${r.kind}"><span class="diff-num">${r.num}</span><code>${r.kind === "add" ? "+" : r.kind === "del" ? "−" : " "} ${esc(r.text)}</code></div>`).join("");
      };
      a.oninput = b.oninput = update;
      update();
    } else if (activeTool === "url") {
      stage.innerHTML = `
        <div class="tool-card">
          <div class="tool-bar">
            <input id="turl-in" class="api-search" type="text" style="max-width:none;flex:1" value="https://example.com/articles/kitsune?q=browser&amp;page=2&amp;utm_source=demo#reader" placeholder="Paste any URL to parse &amp; clean…">
            <button class="pill-btn primary" id="turl-clean" type="button">Strip Trackers</button>
            <button class="pill-btn" id="turl-copy" type="button">Copy URL</button>
          </div>
          <div id="turl-out" class="tool-kv"></div>
        </div>`;
      const inp = stage.querySelector("#turl-in");
      const out = stage.querySelector("#turl-out");
      const update = () => {
        try {
          const u = new URL(inp.value.trim());
          const params = [...u.searchParams.entries()];
          out.innerHTML = `
            <div class="kv-row"><span>Origin</span><code>${esc(u.origin)}</code></div>
            <div class="kv-row"><span>Pathname</span><code>${esc(u.pathname)}</code></div>
            ${u.hash ? `<div class="kv-row"><span>Hash</span><code>${esc(u.hash)}</code></div>` : ""}
            ${params.length ? params.map(([k, v]) => `<div class="kv-row"><span>?${esc(k)}</span><code>${esc(v)}</code></div>`).join("") : `<div class="tool-status">No query parameters.</div>`}`;
        } catch {
          out.innerHTML = `<div class="tool-status err">Enter a valid absolute URL (including https://).</div>`;
        }
      };
      inp.oninput = update;
      stage.querySelector("#turl-clean").onclick = () => {
        const res = sanitizeUrl(inp.value.trim());
        inp.value = res.url;
        update();
        toast(res.stripped ? `Stripped ${res.stripped} tracker${res.stripped === 1 ? "" : "s"}` : "Already clean");
      };
      stage.querySelector("#turl-copy").onclick = () => navigator.clipboard?.writeText(inp.value.trim()).then(() => toast("Copied URL"), () => toast("Couldn't copy."));
      update();
    }
  };
  paint();
}

// ---------- Subtle Web Audio Chime for Pomodoro ----------
export function playSoftChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(792, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.72);
  } catch {}
}
