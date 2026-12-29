// Unified Browser Tools (merged from webboard, webgraph, webvault, webxray)
import { kvGet, kvSet } from "./store.js";
import { $, $$, esc, modal, plural, toast, uid, downloadBlob } from "./util.js";

// --- Merged from webboard.js ---
// Kitsune Browser · Research Board & Clip Studio
// Local-only visual pinboard to clip pages, capture quotes, annotate, filter by tag,
// open clips in Split View or as a tab set, and export a formatted Markdown research brief.

const KEY = "webResearchBoard";

const TAGS = [
  { id: "research", label: "Research", color: "#539bf5" },
  { id: "read-later", label: "Read Later", color: "#e3b341" },
  { id: "idea", label: "Idea", color: "#b083f0" },
  { id: "quote", label: "Quote", color: "#f47067" },
  { id: "code", label: "Code", color: "#3fb950" },
];
const TAG_MAP = Object.fromEntries(TAGS.map((t) => [t.id, t]));

const loadBoard = async () => ((await kvGet(KEY, [])) || []);
const saveBoard = async (list) => kvSet(KEY, list.slice(0, 500));

const downloadFile = (name, text, type = "text/plain") => downloadBlob(text, name, type);

function toMarkdown(list, title = "Kitsune Research Brief") {
  const lines = [`# ${title}`, `_Exported ${new Date().toLocaleString()} · ${plural(list.length, "clip")}_`, ""];
  for (const c of list) {
    const tag = TAG_MAP[c.tag]?.label || c.tag || "Note";
    lines.push(`## [${c.title || c.url}](${c.url})`);
    lines.push(`**Tag:** ${tag} · **Site:** ${c.host || ""}`);
    if (c.quote) lines.push("", `> ${c.quote.replace(/\n+/g, " ")}`);
    if (c.note) lines.push("", c.note);
    lines.push("");
  }
  return lines.join("\n");
}

export async function quickClip(ctx, customTag = "research") {
  const t = ctx.T();
  if (!t?.url) return toast("Open a page first to clip it.");
  const sel = (ctx.getSelText?.() || "").trim();
  const list = await loadBoard();
  const clip = {
    id: uid("clip-"),
    url: t.url,
    host: ctx.host(t.url),
    title: t.custom || t.title || ctx.host(t.url),
    quote: sel.slice(0, 600),
    note: "",
    tag: sel ? "quote" : customTag,
    pinned: false,
    t: Date.now(),
  };
  list.unshift(clip);
  await saveBoard(list);
  toast(sel ? "Quote clipped to Research Board!" : "Page clipped to Research Board!", {
    ms: 3500,
    action: "Open Board",
    onAction: () => openBoard(ctx),
  });
  return clip;
}

export async function openBoard(ctx) {
  let list = await loadBoard();
  let activeTag = "all";
  let q = "";
  const t = ctx.T();

  const m = modal({
    title: "Research Board & Clip Studio",
    wide: true,
    body: `
      <div class="kb-board-top">
        <input class="field kb-board-search" id="kb-b-q" type="search" placeholder="Search clips, quotes, notes, or sites…">
        <select class="field" id="kb-b-tag" style="width:auto">
          ${TAGS.map((tg) => `<option value="${tg.id}">${tg.label}</option>`).join("")}
        </select>
        <button type="button" class="btn btn-accent" id="kb-b-add" ${t?.url ? "" : "disabled"}>+ Clip Current Page</button>
      </div>
      <div class="kb-board-tags" id="kb-b-filters">
        <button type="button" class="kb-btag" data-ft="all" aria-pressed="true">All</button>
        ${TAGS.map((tg) => `<button type="button" class="kb-btag" data-ft="${tg.id}" aria-pressed="false">${tg.label}</button>`).join("")}
      </div>
      <div class="kb-board-stats" id="kb-b-stats"></div>
      <div class="kb-board-grid" id="kb-b-grid"></div>
      <div class="kb-board-foot">
        <button type="button" class="btn" id="kb-b-md">Copy Markdown Brief</button>
        <button type="button" class="btn" id="kb-b-dlmd">Download .md</button>
        <button type="button" class="btn" id="kb-b-dljson">Export JSON</button>
        <button type="button" class="btn" id="kb-b-openall">Open Filtered as Tabs</button>
      </div>
    `,
    actions: `<button type="button" class="btn btn-accent" data-close>Done</button>`,
  });

  const filtered = () => {
    const sorted = [...list].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.t - a.t);
    return sorted.filter((c) => {
      if (activeTag !== "all" && c.tag !== activeTag) return false;
      if (!q) return true;
      const hay = `${c.title} ${c.host} ${c.url} ${c.quote || ""} ${c.note || ""} ${c.tag}`.toLowerCase();
      return hay.includes(q);
    });
  };

  const paint = () => {
    const items = filtered();
    const domains = new Set(list.map((c) => c.host).filter(Boolean)).size;
    const quotes = list.filter((c) => !!c.quote).length;
    const words = list.reduce((acc, c) => acc + ((c.quote || "") + " " + (c.note || "")).trim().split(/\s+/).filter(Boolean).length, 0);
    $("#kb-b-stats", m.root).innerHTML = `
      <span><b>${list.length}</b> ${list.length === 1 ? "clip" : "clips"}</span>
      <span><b>${domains}</b> ${domains === 1 ? "site" : "sites"}</span>
      <span><b>${quotes}</b> ${quotes === 1 ? "quote" : "quotes"}</span>
      <span><b>${words.toLocaleString()}</b> saved words</span>
      <span style="margin-left:auto">Showing <b>${items.length}</b></span>
    `;
    const grid = $("#kb-b-grid", m.root);
    if (!items.length) {
      grid.innerHTML = `<p class="hint" style="grid-column:1/-1;text-align:center;padding:24px 10px">No clips yet. Click <b>+ Clip Current Page</b> (or select text first to capture a quote).</p>`;
      return;
    }
    grid.innerHTML = items.map((c) => {
      const tg = TAG_MAP[c.tag] || TAGS[0];
      return `<div class="kb-bcard ${c.pinned ? "pinned" : ""}" style="--tc:${tg.color}" data-cid="${esc(c.id)}">
        <div class="kb-bcard-head">
          <button type="button" class="kb-bcard-title" data-bopen="${esc(c.url)}" title="Open in current tab">${esc(c.title || c.host)}</button>
          <span class="kb-bcard-badge">${esc(tg.label)}</span>
        </div>
        <div class="kb-bcard-meta"><span>${esc(c.host || "")}</span><span>·</span><span>${new Date(c.t).toLocaleDateString()}</span></div>
        ${c.quote ? `<blockquote class="kb-bcard-quote">“${esc(c.quote)}”</blockquote>` : ""}
        <textarea class="kb-bcard-note" data-bnote="${esc(c.id)}" placeholder="Add a quick note…">${esc(c.note || "")}</textarea>
        <div class="kb-bcard-acts">
          <button type="button" data-bpin="${esc(c.id)}" title="Pin clip">${c.pinned ? "★ Pinned" : "☆ Pin"}</button>
          <button type="button" data-bsplit="${esc(c.url)}" title="Open in Split View">Split</button>
          <button type="button" data-bdel="${esc(c.id)}" style="margin-left:auto" title="Remove clip">Delete</button>
        </div>
      </div>`;
    }).join("");
  };

  $("#kb-b-q", m.root).oninput = (e) => { q = e.target.value.trim().toLowerCase(); paint(); };

  $("#kb-b-add", m.root).onclick = async () => {
    const tag = $("#kb-b-tag", m.root).value || "research";
    await quickClip(ctx, tag);
    list = await loadBoard();
    paint();
  };

  $("#kb-b-filters", m.root).addEventListener("click", (e) => {
    const b = e.target.closest("[data-ft]");
    if (!b) return;
    activeTag = b.dataset.ft;
    $$("[data-ft]", m.root).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    paint();
  });

  $("#kb-b-grid", m.root).addEventListener("click", async (e) => {
    const open = e.target.closest("[data-bopen]");
    if (open) { m.close(); ctx.go(open.dataset.bopen); return; }
    const sp = e.target.closest("[data-bsplit]");
    if (sp) { m.close(); ctx.openInSplit?.(sp.dataset.bsplit); return; }
    const pin = e.target.closest("[data-bpin]");
    if (pin) {
      const it = list.find((x) => x.id === pin.dataset.bpin);
      if (it) { it.pinned = !it.pinned; await saveBoard(list); paint(); }
      return;
    }
    const del = e.target.closest("[data-bdel]");
    if (del) {
      list = list.filter((x) => x.id !== del.dataset.bdel);
      await saveBoard(list);
      paint();
    }
  });

  $("#kb-b-grid", m.root).addEventListener("input", (e) => {
    const ta = e.target.closest("[data-bnote]");
    if (!ta) return;
    const it = list.find((x) => x.id === ta.dataset.bnote);
    if (it) it.note = ta.value;
  });

  $("#kb-b-grid", m.root).addEventListener("change", async (e) => {
    const ta = e.target.closest("[data-bnote]");
    if (!ta) return;
    const it = list.find((x) => x.id === ta.dataset.bnote);
    if (it) { it.note = ta.value; await saveBoard(list); }
  });

  $("#kb-b-md", m.root).onclick = () => {
    const items = filtered();
    if (!items.length) return toast("Nothing to export.");
    navigator.clipboard?.writeText(toMarkdown(items)).then(() => toast("Markdown brief copied!"), () => toast("Couldn't copy."));
  };
  $("#kb-b-dlmd", m.root).onclick = () => {
    const items = filtered();
    if (!items.length) return toast("Nothing to download.");
    downloadFile("kitsune-research-brief.md", toMarkdown(items), "text/markdown");
  };
  $("#kb-b-dljson", m.root).onclick = () => {
    const items = filtered();
    if (!items.length) return toast("Nothing to export.");
    downloadFile("kitsune-research-board.json", JSON.stringify(items, null, 2), "application/json");
  };
  $("#kb-b-openall", m.root).onclick = async () => {
    const items = filtered().slice(0, 12);
    if (!items.length) return toast("No clips to open.");
    m.close();
    for (const c of items) {
      await ctx.go(c.url, { newTab: true });
    }
    toast(`Opened ${plural(items.length, "clip")} in new tabs.`);
  };

  paint();
}

// --- Merged from webgraph.js ---
// Kitsune Browser · Live Knowledge Graph & Link Web
// Real force-directed physics graph (Hooke springs + Coulomb repulsion + damping)
// built from your open tabs, history trails, bookmarks, Research Board clips, and Offline Vault.

const COLORS = {
  tab: "#539bf5",
  mark: "#e3b341",
  hist: "#8b949e",
  board: "#b083f0",
  vault: "#3fb950",
};

const STOP = new Set("a an the and or but for with from into about this that your page home new".split(" "));
const keywords = (s) => new Set((String(s || "").toLowerCase().match(/[a-z0-9]{4,}/g) || []).filter((w) => !STOP.has(w)));

async function buildGraph(ctx, filter = "all") {
  const [hist, marks, board, vault] = await Promise.all([
    kvGet("webHistory", []).then((x) => x || []),
    kvGet("webBookmarks", []).then((x) => x || []),
    kvGet("webResearchBoard", []).then((x) => x || []),
    kvGet("webVaultDocs", []).then((x) => x || []),
  ]);

  const byHost = new Map();
  const add = (url, title, kind) => {
    if (!url || !/^https?:/i.test(url)) return;
    if (filter !== "all" && filter !== kind) return;
    const h = ctx.host(url);
    if (!h) return;
    if (!byHost.has(h)) {
      byHost.set(h, { id: h, label: h, kind, count: 0, urls: [], kw: new Set(), x: 0, y: 0, vx: 0, vy: 0, deg: 0 });
    }
    const n = byHost.get(h);
    n.count++;
    if (n.urls.length < 5 && !n.urls.some((u) => u.url === url)) n.urls.push({ url, title: title || h });
    if (kind === "tab" || kind === "vault" || kind === "board") n.kind = kind;
    for (const w of keywords(title)) if (n.kw.size < 20) n.kw.add(w);
  };

  (ctx.B?.tabs || []).forEach((t) => add(t.url, t.custom || t.title, "tab"));
  marks.slice(0, 60).forEach((m) => add(m.url, m.title, "mark"));
  board.slice(0, 60).forEach((c) => add(c.url, c.title, "board"));
  vault.slice(0, 60).forEach((v) => add(v.url, v.title, "vault"));
  hist.slice(0, 80).forEach((h) => add(h.url, h.title, "hist"));

  const nodes = [...byHost.values()].sort((a, b) => b.count - a.count).slice(0, 65);
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const edges = [];
  const edgeSet = new Set();

  const link = (a, b, kind) => {
    if (!a || !b || a === b || !nodeMap.has(a) || !nodeMap.has(b)) return;
    const key = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (edgeSet.has(key)) return;
    edgeSet.add(key);
    edges.push({ a: nodeMap.get(a), b: nodeMap.get(b), kind });
    nodeMap.get(a).deg++;
    nodeMap.get(b).deg++;
  };

  // Browsing trail edges from consecutive history items
  for (let i = 0; i < hist.length - 1 && i < 60; i++) {
    link(ctx.host(hist[i].url), ctx.host(hist[i + 1].url), "trail");
  }

  // Topic/keyword edges between domains
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      let shared = 0;
      for (const w of nodes[i].kw) if (nodes[j].kw.has(w)) { shared++; if (shared >= 2) break; }
      if (shared >= 2) link(nodes[i].id, nodes[j].id, "topic");
    }
  }

  // Seed initial circle layout
  nodes.forEach((n, i) => {
    const ang = (i / Math.max(1, nodes.length)) * Math.PI * 2;
    const rad = 110 + (i % 4) * 38;
    n.x = Math.cos(ang) * rad;
    n.y = Math.sin(ang) * rad;
  });

  return { nodes, edges };
}

export async function openGraph(ctx) {
  let filter = "all";
  let paused = false;
  let search = "";
  let raf = 0;
  let camX = 0, camY = 0, zoom = 1;
  let dragNode = null, panning = false, lastX = 0, lastY = 0;
  let hovered = null, selected = null;
  let graph = await buildGraph(ctx, filter);

  const m = modal({
    title: "Knowledge Graph & Link Web",
    wide: true,
    body: `
      <div class="wg-top">
        ${[["all", "All"], ["tab", "Open Tabs"], ["mark", "Bookmarks"], ["board", "Board"], ["vault", "Vault"], ["hist", "History"]]
          .map(([k, n]) => `<button type="button" class="wg-filter" data-wgf="${k}" aria-pressed="${k === "all"}">${n}</button>`).join("")}
        <input class="field" id="wg-q" type="search" placeholder="Highlight site…" style="width:140px;margin-left:auto">
        <button type="button" class="btn btn-sm" id="wg-pause">Pause</button>
        <button type="button" class="btn btn-sm" id="wg-png">Save PNG</button>
      </div>
      <div class="wg-stage" id="wg-stage">
        <canvas id="wg-cv"></canvas>
        <div class="wg-hud" id="wg-hud"></div>
        <div class="wg-info" id="wg-info" hidden></div>
      </div>
    `,
    actions: `<button type="button" class="btn btn-accent" data-close>Done</button>`,
  });

  const stage = $("#wg-stage", m.root);
  const cv = $("#wg-cv", m.root);
  const c2 = cv.getContext("2d");
  const hud = $("#wg-hud", m.root);
  const info = $("#wg-info", m.root);

  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = stage.getBoundingClientRect();
    cv.width = Math.max(300, Math.round(r.width * dpr));
    cv.height = Math.max(300, Math.round(r.height * dpr));
    c2.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const updateHud = () => {
    const hub = [...graph.nodes].sort((a, b) => b.deg - a.deg)[0];
    hud.innerHTML = `
      <span class="wg-chip"><b>${graph.nodes.length}</b> sites</span>
      <span class="wg-chip"><b>${graph.edges.length}</b> links</span>
      ${hub && hub.deg > 0 ? `<span class="wg-chip">Hub: <b>${esc(hub.label)}</b> (${hub.deg})</span>` : ""}
      <span class="wg-chip">Drag nodes · Scroll zoom</span>
    `;
  };
  updateHud();

  const toWorld = (sx, sy) => {
    const r = stage.getBoundingClientRect();
    return { x: (sx - r.width / 2 - camX) / zoom, y: (sy - r.height / 2 - camY) / zoom };
  };

  const pickNode = (wx, wy) => {
    for (let i = graph.nodes.length - 1; i >= 0; i--) {
      const n = graph.nodes[i];
      const rad = 7 + Math.min(18, n.count * 2.2 + n.deg * 1.1);
      if (Math.hypot(n.x - wx, n.y - wy) <= rad + 5) return n;
    }
    return null;
  };

  const showInfo = (n) => {
    if (!n) { info.hidden = true; return; }
    info.hidden = false;
    const first = n.urls[0];
    info.innerHTML = `
      <strong style="color:${COLORS[n.kind] || "#fff"}">${esc(n.label)}</strong>
      <div>${n.count} saved visits/entries · ${n.deg} connections</div>
      ${first ? `<div style="margin-top:4px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(first.title)}</div><button type="button" class="btn btn-sm btn-accent" id="wg-open-node">Open Site</button>` : ""}
    `;
    $("#wg-open-node", info)?.addEventListener("click", () => { m.close(); ctx.go(first.url); });
  };

  const tick = () => {
    if (!cv.isConnected) { cancelAnimationFrame(raf); return; }
    const { nodes, edges } = graph;
    const r = stage.getBoundingClientRect();

    if (!paused) {
      // Repulsion (Coulomb)
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          let dx = b.x - a.x, dy = b.y - a.y;
          let d2 = dx * dx + dy * dy + 16;
          if (d2 > 220000) continue;
          const f = 3200 / d2;
          const d = Math.sqrt(d2);
          const fx = (dx / d) * f, fy = (dy / d) * f;
          a.vx -= fx; a.vy -= fy;
          b.vx += fx; b.vy += fy;
        }
      }
      // Springs (Hooke)
      for (const e of edges) {
        const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y;
        const d = Math.hypot(dx, dy) || 1;
        const target = e.kind === "trail" ? 95 : 135;
        const f = (d - target) * 0.018;
        const fx = (dx / d) * f, fy = (dy / d) * f;
        e.a.vx += fx; e.a.vy += fy;
        e.b.vx -= fx; e.b.vy -= fy;
      }
      // Center gravity + integrate
      for (const n of nodes) {
        if (n === dragNode) continue;
        n.vx += -n.x * 0.004;
        n.vy += -n.y * 0.004;
        n.vx *= 0.84;
        n.vy *= 0.84;
        n.x += n.vx;
        n.y += n.vy;
      }
    }

    // Draw
    c2.clearRect(0, 0, r.width, r.height);
    c2.save();
    c2.translate(r.width / 2 + camX, r.height / 2 + camY);
    c2.scale(zoom, zoom);

    // Edges
    for (const e of edges) {
      const active = hovered && (e.a === hovered || e.b === hovered);
      c2.strokeStyle = active
        ? "rgba(255,215,130,0.85)"
        : e.kind === "topic" ? "rgba(176,131,240,0.28)" : "rgba(255,255,255,0.16)";
      c2.lineWidth = active ? 2 : 1;
      c2.beginPath();
      c2.moveTo(e.a.x, e.a.y);
      c2.lineTo(e.b.x, e.b.y);
      c2.stroke();
    }

    // Nodes
    for (const n of nodes) {
      const rad = 7 + Math.min(18, n.count * 2.2 + n.deg * 1.1);
      const match = search && n.label.toLowerCase().includes(search);
      const dim = (search && !match) || (hovered && hovered !== n && !edges.some((e) => (e.a === hovered && e.b === n) || (e.b === hovered && e.a === n)));
      c2.globalAlpha = dim ? 0.25 : 1;
      c2.fillStyle = COLORS[n.kind] || "#539bf5";
      c2.beginPath();
      c2.arc(n.x, n.y, rad, 0, Math.PI * 2);
      c2.fill();
      if (n === hovered || n === selected || match) {
        c2.strokeStyle = "#fff";
        c2.lineWidth = 2.5;
        c2.stroke();
      }
      c2.font = `${n === hovered || match ? "700" : "500"} 11px -apple-system, system-ui, sans-serif`;
      c2.textAlign = "center";
      c2.fillStyle = "#f2f4fa";
      c2.fillText(n.label, n.x, n.y + rad + 13);
    }
    c2.globalAlpha = 1;
    c2.restore();
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  // Pointer interactions
  cv.addEventListener("pointerdown", (e) => {
    const r = stage.getBoundingClientRect();
    const w = toWorld(e.clientX - r.left, e.clientY - r.top);
    const hit = pickNode(w.x, w.y);
    lastX = e.clientX; lastY = e.clientY;
    if (hit) { dragNode = hit; selected = hit; showInfo(hit); }
    else { panning = true; selected = null; showInfo(null); }
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect();
    const w = toWorld(e.clientX - r.left, e.clientY - r.top);
    if (dragNode) { dragNode.x = w.x; dragNode.y = w.y; dragNode.vx = 0; dragNode.vy = 0; }
    else if (panning) { camX += e.clientX - lastX; camY += e.clientY - lastY; lastX = e.clientX; lastY = e.clientY; }
    else hovered = pickNode(w.x, w.y);
  });
  cv.addEventListener("pointerup", () => { dragNode = null; panning = false; });
  cv.addEventListener("wheel", (e) => {
    e.preventDefault();
    zoom = Math.max(0.4, Math.min(2.6, zoom * (e.deltaY > 0 ? 0.92 : 1.09)));
  }, { passive: false });

  m.root.addEventListener("click", async (e) => {
    const fb = e.target.closest("[data-wgf]");
    if (fb) {
      filter = fb.dataset.wgf;
      $$("[data-wgf]", m.root).forEach((b) => b.setAttribute("aria-pressed", String(b === fb)));
      graph = await buildGraph(ctx, filter);
      hovered = null; selected = null; showInfo(null); updateHud();
    }
  });
  $("#wg-q", m.root).oninput = (e) => { search = e.target.value.trim().toLowerCase(); };
  $("#wg-pause", m.root).onclick = (e) => { paused = !paused; e.currentTarget.textContent = paused ? "Resume" : "Pause"; };
  $("#wg-png", m.root).onclick = () => {
    const a = document.createElement("a");
    a.download = "kitsune-knowledge-graph.png";
    a.href = cv.toDataURL("image/png");
    a.click();
    toast("Graph PNG saved!");
  };
}

// --- Merged from webvault.js ---
// Kitsune Browser · Offline Vault & Inverted-Index Full-Text Search Engine
// Real client-side search engine: tokenizes & indexes archived pages locally (zero cloud),
// performs ranked BM25-lite scoring with highlighted snippets, renders offline copies,
// batch-archives all open tabs, and exports standalone single-file HTML pages.

const DOCS_KEY = "webVaultDocs";
const IDX_KEY = "webVaultIndex";

const VAULT_STOP = new Set("a an the and or but if then else when at by for with about against between into through during before after above below to from up down in out on off over under again further once here there where why how all any both each few more most other some such no nor not only own same so than too very can will just don should now is are was were be been being have has had do does did this that these those it its of as".split(" "));

function tokenize(text) {
  return (String(text || "").toLowerCase().match(/[a-z0-9]{2,}/g) || [])
    .filter((w) => !VAULT_STOP.has(w))
    .slice(0, 4000);
}

const vaultDownloadFile = (name, content, type = "text/plain") => downloadBlob(content, name, type);

const loadDocs = async () => ((await kvGet(DOCS_KEY, [])) || []);
const loadIdx = async () => ((await kvGet(IDX_KEY, {})) || {});

function rebuildIndex(docs) {
  const idx = {};
  for (const d of docs) {
    const tf = new Map();
    const tTokens = tokenize(d.title + " " + d.host);
    const bTokens = tokenize(d.text);
    for (const w of tTokens) tf.set(w, (tf.get(w) || 0) + 4); // title/domain boost
    for (const w of bTokens) tf.set(w, (tf.get(w) || 0) + 1);
    for (const [term, score] of tf.entries()) {
      if (!idx[term]) idx[term] = [];
      idx[term].push([d.id, score]);
    }
  }
  return idx;
}

function searchVault(docs, idx, query) {
  const terms = tokenize(query);
  if (!terms.length) return docs.map((d) => ({ doc: d, score: 0 }));
  const N = Math.max(1, docs.length);
  const scores = new Map();
  const byId = new Map(docs.map((d) => [d.id, d]));

  for (const term of terms) {
    const postings = idx[term] || [];
    const idf = Math.log(1 + (N - postings.length + 0.5) / (postings.length + 0.5));
    for (const [id, tf] of postings) {
      const d = byId.get(id);
      if (!d) continue;
      const lenNorm = 1 + (d.words || 100) / 800;
      const bm = (idf * (tf * 2.2)) / (tf + 1.2 * lenNorm);
      scores.set(id, (scores.get(id) || 0) + bm);
    }
  }

  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id, score]) => ({ doc: byId.get(id), score }))
    .filter((x) => x.doc);
}

function makeSnippet(text, query) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  const terms = tokenize(query);
  if (!terms.length) return esc(clean.slice(0, 190)) + (clean.length > 190 ? "…" : "");
  const lower = clean.toLowerCase();
  let bestAt = -1;
  for (const t of terms) {
    const pos = lower.indexOf(t);
    if (pos >= 0 && (bestAt < 0 || pos < bestAt)) bestAt = pos;
  }
  const start = Math.max(0, bestAt - 60);
  let slice = esc(clean.slice(start, start + 220));
  for (const t of [...new Set(terms)].slice(0, 8)) {
    const re = new RegExp(`(${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig");
    slice = slice.replace(re, "<mark>$1</mark>");
  }
  return (start > 0 ? "…" : "") + slice + (start + 220 < clean.length ? "…" : "");
}

function extractFromTab(t, root, hostFn) {
  const target = root?.shadowRoot || root;
  const text = (target?.textContent || "").replace(/\s+/g, " ").trim();
  let html = "";
  if (target?.innerHTML) {
    const tmp = new DOMParser().parseFromString(target.innerHTML, "text/html");
    tmp.querySelectorAll("script, iframe, object, embed, style").forEach((n) => n.remove());
    html = (tmp.body?.innerHTML || "").slice(0, 180_000);
  }
  const words = text ? text.split(/\s+/).length : 0;
  return {
    id: uid("vlt-"),
    url: t.url,
    host: hostFn(t.url),
    title: t.custom || t.title || hostFn(t.url),
    text: text.slice(0, 80_000),
    html,
    words,
    saved: Date.now(),
  };
}

export async function archiveCurrent(ctx, { silent = false } = {}) {
  const t = ctx.T();
  const root = ctx.getRoot?.();
  if (!t?.url || !root) { if (!silent) toast("Open a page first to archive it."); return null; }
  const docs = await loadDocs();
  const entry = extractFromTab(t, root, ctx.host);
  const filtered = docs.filter((d) => d.url !== t.url);
  filtered.unshift(entry);
  const trimmed = filtered.slice(0, 120);
  const idx = rebuildIndex(trimmed);
  await Promise.all([kvSet(DOCS_KEY, trimmed), kvSet(IDX_KEY, idx)]);
  if (!silent) toast(`Archived “${entry.title}” (${entry.words.toLocaleString()} words indexed)!`);
  return entry;
}

function standaloneHtml(doc) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(doc.title)}</title><style>body{font:17px/1.7 Georgia,serif;max-width:46rem;margin:0 auto;padding:24px 18px 60px;color:#1b1b1d;background:#faf8f4}h1{line-height:1.2}img{max-width:100%;height:auto}.meta{font:13px system-ui,sans-serif;color:#666;border-bottom:1px solid #ddd;padding-bottom:12px;margin-bottom:20px}</style></head><body><h1>${esc(doc.title)}</h1><p class="meta">Archived from <a href="${esc(doc.url)}">${esc(doc.host)}</a> · ${new Date(doc.saved).toLocaleString()} · ${doc.words.toLocaleString()} words</p>${doc.html || `<p>${esc(doc.text)}</p>`}</body></html>`;
}

function openOfflineDoc(doc, ctx) {
  const m = modal({
    title: doc.title || doc.host,
    wide: true,
    body: `<p class="muted" style="margin-top:0;font-size:12.5px">Offline copy · ${esc(doc.host)} · saved ${new Date(doc.saved).toLocaleString()} · ${doc.words.toLocaleString()} words</p>
      <div class="wv-reader-body">${doc.html || `<p>${esc(doc.text)}</p>`}</div>`,
    actions: `<button type="button" class="btn" id="wv-open-live">Open Live URL</button><button type="button" class="btn" id="wv-dl-html">Download .html</button><button type="button" class="btn btn-accent" data-close>Close</button>`,
  });
  $("#wv-open-live", m.root).onclick = () => { m.close(); ctx.go(doc.url); };
  $("#wv-dl-html", m.root).onclick = () => vaultDownloadFile(`${(doc.host || "page").replace(/\W+/g, "-")}.html`, standaloneHtml(doc), "text/html");
}

export async function openVault(ctx) {
  let docs = await loadDocs();
  let idx = await loadIdx();
  let q = "";
  let sortBy = "rank";

  const m = modal({
    title: "Offline Vault & Search Engine",
    wide: true,
    body: `
      <div class="wv-top">
        <input class="field" id="wv-q" type="search" placeholder="Search full text across all archived pages…" autofocus>
        <select class="field" id="wv-sort" style="width:auto">
          <option value="rank">Best match / Newest</option>
          <option value="words">Longest</option>
          <option value="oldest">Oldest</option>
        </select>
        <button type="button" class="btn btn-accent" id="wv-save">+ Archive Page</button>
      </div>
      <div class="wv-stats" id="wv-stats"></div>
      <div class="wv-list" id="wv-list"></div>
      <div class="wv-foot">
        <button type="button" class="btn" id="wv-arch-all">Archive All Open Tabs</button>
        <button type="button" class="btn" id="wv-reindex">Rebuild Index</button>
        <button type="button" class="btn" id="wv-export">Export Vault JSON</button>
      </div>
    `,
    actions: `<button type="button" class="btn btn-accent" data-close>Done</button>`,
  });

  const paint = () => {
    const totalWords = docs.reduce((a, d) => a + (d.words || 0), 0);
    const terms = Object.keys(idx).length;
    const kb = Math.round(JSON.stringify(docs).length / 1024);
    $("#wv-stats", m.root).innerHTML = `
      <div class="wv-stat"><span>Archived</span><b>${docs.length}</b></div>
      <div class="wv-stat"><span>Indexed Words</span><b>${totalWords.toLocaleString()}</b></div>
      <div class="wv-stat"><span>Vocabulary</span><b>${terms.toLocaleString()}</b></div>
      <div class="wv-stat"><span>Local Size</span><b>${kb > 1024 ? (kb / 1024).toFixed(1) + " MB" : kb + " KB"}</b></div>
    `;

    let results = q ? searchVault(docs, idx, q) : docs.map((d) => ({ doc: d, score: 0 }));
    if (sortBy === "words") results = [...results].sort((a, b) => (b.doc.words || 0) - (a.doc.words || 0));
    else if (sortBy === "oldest") results = [...results].sort((a, b) => (a.doc.saved || 0) - (b.doc.saved || 0));

    const list = $("#wv-list", m.root);
    if (!results.length) {
      list.innerHTML = `<p class="hint" style="text-align:center;padding:24px 10px">${docs.length ? `No pages matched “${esc(q)}”.` : "Your offline Vault is empty. Click <b>+ Archive Page</b> to index this page for instant offline full-text search."}</p>`;
      return;
    }
    list.innerHTML = results.map(({ doc, score }) => `
      <div class="wv-card" data-vid="${esc(doc.id)}">
        <div class="wv-card-head">
          <button type="button" class="wv-card-title" data-vopen="${esc(doc.id)}">${esc(doc.title || doc.host)}</button>
          ${score > 0 ? `<span class="wv-score">${score.toFixed(1)}</span>` : ""}
        </div>
        <div class="wv-meta">${esc(doc.host)} · ${(doc.words || 0).toLocaleString()} words · saved ${new Date(doc.saved).toLocaleDateString()}</div>
        <p class="wv-snip">${makeSnippet(doc.text, q)}</p>
        <div class="wv-acts">
          <button type="button" class="btn btn-sm" data-vopen="${esc(doc.id)}">Read Offline</button>
          <button type="button" class="btn btn-sm" data-vhtml="${esc(doc.id)}">Save .html</button>
          <button type="button" class="btn btn-sm" data-vdel="${esc(doc.id)}" style="margin-left:auto">Delete</button>
        </div>
      </div>`).join("");
  };

  $("#wv-q", m.root).oninput = (e) => { q = e.target.value.trim(); paint(); };
  $("#wv-sort", m.root).onchange = (e) => { sortBy = e.target.value; paint(); };

  $("#wv-save", m.root).onclick = async () => {
    const added = await archiveCurrent(ctx);
    if (added) { docs = await loadDocs(); idx = await loadIdx(); paint(); }
  };

  $("#wv-arch-all", m.root).onclick = async () => {
    const open = (ctx.B?.tabs || []).filter((t) => t.url && t.data?.html);
    if (!open.length) return toast("No loaded pages to archive.");
    const next = [...docs];
    let n = 0;
    for (const t of open) {
      const parsed = new DOMParser().parseFromString(t.data.html, "text/html");
      parsed.querySelectorAll("script,style,noscript,iframe").forEach((el) => el.remove());
      const text = (parsed.body?.textContent || "").replace(/\s+/g, " ").trim();
      const entry = {
        id: uid("vlt-"),
        url: t.url,
        host: ctx.host(t.url),
        title: t.custom || t.title || ctx.host(t.url),
        text: text.slice(0, 80_000),
        html: (parsed.body?.innerHTML || "").slice(0, 180_000),
        words: text ? text.split(/\s+/).length : 0,
        saved: Date.now(),
      };
      const i = next.findIndex((x) => x.url === t.url);
      if (i >= 0) next.splice(i, 1);
      next.unshift(entry);
      n++;
    }
    docs = next.slice(0, 120);
    idx = rebuildIndex(docs);
    await Promise.all([kvSet(DOCS_KEY, docs), kvSet(IDX_KEY, idx)]);
    toast(`Archived & indexed ${plural(n, "open tab")}!`);
    paint();
  };

  $("#wv-reindex", m.root).onclick = async () => {
    idx = rebuildIndex(docs);
    await kvSet(IDX_KEY, idx);
    toast(`Rebuilt index (${Object.keys(idx).length.toLocaleString()} terms).`);
    paint();
  };

  $("#wv-export", m.root).onclick = () => {
    if (!docs.length) return toast("Vault is empty.");
    vaultDownloadFile("kitsune-vault.json", JSON.stringify({ kitsuneVault: 1, docs }, null, 2), "application/json");
  };

  $("#wv-list", m.root).addEventListener("click", async (e) => {
    const op = e.target.closest("[data-vopen]");
    if (op) { const d = docs.find((x) => x.id === op.dataset.vopen); if (d) openOfflineDoc(d, ctx); return; }
    const dl = e.target.closest("[data-vhtml]");
    if (dl) { const d = docs.find((x) => x.id === dl.dataset.vhtml); if (d) vaultDownloadFile(`${(d.host || "page").replace(/\W+/g, "-")}.html`, standaloneHtml(d), "text/html"); return; }
    const del = e.target.closest("[data-vdel]");
    if (del) {
      docs = docs.filter((x) => x.id !== del.dataset.vdel);
      idx = rebuildIndex(docs);
      await Promise.all([kvSet(DOCS_KEY, docs), kvSet(IDX_KEY, idx)]);
      paint();
    }
  });

  paint();
}

// --- Merged from webxray.js ---
// Kitsune Browser · Visual X-Ray & Live Page Diff Studio
// Pure client-side page intelligence: SEO/Architecture Scorecard, Readability (Flesch),
// live CSS Color Palette Extractor, Typography Specimen, Asset/Domain Map, and Snapshot Diff.

const SNAP_KEY = "webPageSnapshots";

function rgbToHex(rgb) {
  const m = String(rgb || "").match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (!m) return null;
  if (m[4] !== undefined && parseFloat(m[4]) < 0.15) return null;
  const h = (n) => Number(n).toString(16).padStart(2, "0");
  return `#${h(m[1])}${h(m[2])}${h(m[3])}`.toLowerCase();
}

function countSyllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (w.length <= 3) return 1;
  const trimmed = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const m = trimmed.match(/[aeiouy]{1,2}/g);
  return m ? m.length : 1;
}

function analyzeReadability(text) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  const words = clean.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w));
  const sentences = Math.max(1, (clean.match(/[.!?]+(\s|$)/g) || []).length);
  const sample = words.slice(0, 600);
  const syl = sample.reduce((a, w) => a + countSyllables(w), 0);
  const avgWps = +(words.length / sentences).toFixed(1);
  const avgSpw = sample.length ? syl / sample.length : 1.4;
  const flesch = Math.round(Math.max(0, Math.min(100, 206.835 - 1.015 * avgWps - 84.6 * avgSpw)));
  const label = flesch >= 80 ? "Very Easy" : flesch >= 65 ? "Standard" : flesch >= 50 ? "Fairly Difficult" : flesch >= 30 ? "College Level" : "Dense / Academic";
  return { words: words.length, sentences, avgWps, flesch, label, mins: Math.max(1, Math.round(words.length / 220)) };
}

function extractPalette(root) {
  const target = root?.shadowRoot || root;
  if (!target?.querySelectorAll) return [];
  const counts = new Map();
  const els = [...target.querySelectorAll("*")].slice(0, 450);
  for (const el of els) {
    let cs;
    try { cs = getComputedStyle(el); } catch { continue; }
    for (const [prop, role] of [["backgroundColor", "bg"], ["color", "text"], ["borderTopColor", "border"]]) {
      const hex = rgbToHex(cs[prop]);
      if (!hex) continue;
      const cur = counts.get(hex) || { hex, count: 0, roles: new Set() };
      cur.count++;
      cur.roles.add(role);
      counts.set(hex, cur);
    }
  }
  return [...counts.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 18)
    .map((x) => ({ hex: x.hex, count: x.count, role: [...x.roles].slice(0, 2).join(" / ") }));
}

function extractFonts(root) {
  const target = root?.shadowRoot || root;
  if (!target?.querySelectorAll) return [];
  const map = new Map();
  for (const el of [...target.querySelectorAll("h1,h2,h3,h4,p,a,li,button,code,pre")].slice(0, 250)) {
    let cs;
    try { cs = getComputedStyle(el); } catch { continue; }
    const fam = (cs.fontFamily || "").split(",")[0].replace(/["']/g, "").trim();
    if (!fam) continue;
    const key = fam.toLowerCase();
    const cur = map.get(key) || { name: fam, full: cs.fontFamily, sizes: new Set(), count: 0 };
    cur.count++;
    cur.sizes.add(cs.fontSize);
    map.set(key, cur);
  }
  return [...map.values()].sort((a, b) => b.count - a.count).slice(0, 8);
}

function scorePage(t, root) {
  const target = root?.shadowRoot || root;
  const doc = t?.doc;
  const checks = [];
  const add = (ok, label, detail, pts) => checks.push({ status: ok === true ? "pass" : ok === "warn" ? "warn" : "fail", label, detail, pts });

  const title = (t?.title || doc?.title || "").trim();
  add(title.length >= 10 && title.length <= 70 ? true : title.length > 0 ? "warn" : false, "Title length", title ? `${title.length} chars` : "Missing", 15);

  const desc = doc?.querySelector?.('meta[name="description"]')?.getAttribute("content")?.trim() || "";
  add(desc.length >= 50 ? true : desc.length > 0 ? "warn" : false, "Meta description", desc ? `${desc.length} chars` : "Missing", 15);

  const h1s = target?.querySelectorAll?.("h1")?.length || 0;
  add(h1s === 1 ? true : h1s > 1 ? "warn" : false, "Single <h1>", `${h1s} found`, 10);

  const lang = doc?.documentElement?.getAttribute?.("lang") || "";
  add(!!lang, "Language attribute", lang || "Not declared", 10);

  const imgs = [...(target?.querySelectorAll?.("img") || [])];
  const withAlt = imgs.filter((im) => (im.getAttribute("alt") || "").trim().length > 0).length;
  add(!imgs.length || withAlt === imgs.length ? true : withAlt > 0 ? "warn" : false, "Image alt text", imgs.length ? `${withAlt}/${imgs.length} images` : "No images", 15);

  const https = !!t?.url?.startsWith("https:");
  add(https, "HTTPS security", https ? "Encrypted" : "HTTP / local", 15);

  const els = target?.querySelectorAll?.("*")?.length || 0;
  add(els < 2500 ? true : els < 5000 ? "warn" : false, "DOM weight", `${els.toLocaleString()} nodes`, 10);

  const links = target?.querySelectorAll?.("a[href]")?.length || 0;
  add(links > 0 ? true : "warn", "Link structure", `${links} links`, 10);

  const score = checks.reduce((s, c) => s + (c.status === "pass" ? c.pts : c.status === "warn" ? Math.round(c.pts * 0.55) : 0), 0);
  return { score, checks };
}

function lineDiff(oldText, newText) {
  const a = String(oldText || "").split(/\n+/).map((s) => s.trim()).filter(Boolean).slice(0, 400);
  const b = String(newText || "").split(/\n+/).map((s) => s.trim()).filter(Boolean).slice(0, 400);
  const setA = new Set(a);
  const setB = new Set(b);
  const out = [];
  for (const line of b) { if (!setA.has(line)) out.push({ kind: "add", text: "+ " + line }); }
  for (const line of a) { if (!setB.has(line)) out.push({ kind: "del", text: "- " + line }); }
  return out;
}

export async function openXRay(ctx) {
  const t = ctx.T();
  const root = ctx.getRoot?.();
  if (!t?.url || !root) return toast("Open a web page first to run X-Ray.");

  let tab = "score";
  const m = modal({
    title: `Visual X-Ray · ${ctx.host(t.url)}`,
    wide: true,
    body: `<div class="xr-tabs" role="tablist">
      <button type="button" class="xr-tab" data-xrt="score" aria-selected="true">Scorecard</button>
      <button type="button" class="xr-tab" data-xrt="palette" aria-selected="false">Color Palette</button>
      <button type="button" class="xr-tab" data-xrt="type" aria-selected="false">Typography</button>
      <button type="button" class="xr-tab" data-xrt="assets" aria-selected="false">Assets &amp; Links</button>
      <button type="button" class="xr-tab" data-xrt="diff" aria-selected="false">Snapshot Diff</button>
    </div><div id="xr-body"></div>`,
    actions: `<button type="button" class="btn btn-accent" data-close>Done</button>`,
  });

  const paint = async () => {
    const out = $("#xr-body", m.root);
    const target = root.shadowRoot || root;
    const text = (target.textContent || "").trim();

    if (tab === "score") {
      const { score, checks } = scorePage(t, root);
      const read = analyzeReadability(text);
      const color = score >= 80 ? "#3fb950" : score >= 55 ? "#e3b341" : "#e5534b";
      out.innerHTML = `
        <div class="xr-hero">
          <div class="xr-ring" style="--pct:${score};--rc:${color}"><span>${score}</span></div>
          <div>
            <strong style="font-size:16px">Page Quality &amp; SEO Score</strong>
            <p class="muted" style="margin:3px 0 0;font-size:13px">${read.words.toLocaleString()} words · ~${read.mins} min read · Flesch <b>${read.flesch}</b> (${read.label}) · ${read.avgWps} words/sentence</p>
          </div>
        </div>
        <div class="xr-checks">${checks.map((c) => `
          <div class="xr-check ${c.status}">
            <span>${c.status === "pass" ? "✓" : c.status === "warn" ? "!" : "✕"}</span>
            <strong style="flex:1">${esc(c.label)}</strong>
            <span class="muted">${esc(c.detail)}</span>
          </div>`).join("")}
        </div>`;
    } else if (tab === "palette") {
      const pal = extractPalette(root);
      out.innerHTML = pal.length
        ? `<div class="xr-swatches">${pal.map((p) => `
            <button type="button" class="xr-swatch" data-hex="${p.hex}" title="Click to copy ${p.hex}">
              <span class="xr-swatch-color" style="background:${p.hex}"></span>
              <span class="xr-swatch-meta">${p.hex}<small>${esc(p.role)} · ${p.count}×</small></span>
            </button>`).join("")}</div>
          <button type="button" class="btn btn-accent" id="xr-copy-css">Copy Palette as CSS :root Variables</button>`
        : `<p class="hint">No computed colors found.</p>`;
      $("#xr-copy-css", out)?.addEventListener("click", () => {
        const css = `:root {\n${pal.map((p, i) => `  --page-color-${i + 1}: ${p.hex};`).join("\n")}\n}`;
        navigator.clipboard?.writeText(css).then(() => toast("CSS palette copied!"));
      });
    } else if (tab === "type") {
      const fonts = extractFonts(root);
      out.innerHTML = fonts.length
        ? fonts.map((f) => `<div class="xr-font-card">
            <div style="display:flex;justify-content:space-between;font-size:12px" class="muted"><strong>${esc(f.name)}</strong><span>${f.count} elements · ${[...f.sizes].slice(0, 4).join(", ")}</span></div>
            <div class="xr-font-sample" style="font-family:${esc(f.full)}">The quick brown fox jumps over the lazy dog.</div>
          </div>`).join("")
        : `<p class="hint">No font specimens detected.</p>`;
    } else if (tab === "assets") {
      const imgs = [...(target.querySelectorAll?.("img") || [])].filter((im) => im.src).slice(0, 30);
      const links = [...(target.querySelectorAll?.("a[href]") || [])];
      const domains = {};
      for (const a of links) {
        if (!/^https?:/.test(a.href)) continue;
        const h = ctx.host(a.href);
        if (h) domains[h] = (domains[h] || 0) + 1;
      }
      const topDom = Object.entries(domains).sort((a, b) => b[1] - a[1]).slice(0, 12);
      out.innerHTML = `
        <h4 style="margin:0 0 8px">Images (${imgs.length})</h4>
        <div class="xr-img-grid">${imgs.length ? imgs.map((im) => `<div class="xr-img-tile"><img src="${esc(im.src)}" alt="" referrerpolicy="no-referrer" loading="lazy"><span>${im.naturalWidth || "?"}×${im.naturalHeight || "?"}</span></div>`).join("") : `<p class="hint">No images on this page.</p>`}</div>
        <h4 style="margin:14px 0 8px">Top Link Domains (${plural(topDom.length, "site")})</h4>
        <div>${topDom.map(([d, n]) => `<div class="kb-hub-domain"><strong>${esc(d)}</strong><span class="muted">${plural(n, "link")}</span></div>`).join("") || `<p class="hint">No outbound links.</p>`}</div>`;
    } else if (tab === "diff") {
      const snaps = (await kvGet(SNAP_KEY, {})) || {};
      const key = t.url.replace(/#.*$/, "");
      const prev = snaps[key];
      const nowText = [...(target.querySelectorAll?.("h1,h2,h3,p,li") || [])].map((el) => (el.textContent || "").replace(/\s+/g, " ").trim()).filter((s) => s.length > 20).join("\n");
      const diff = prev ? lineDiff(prev.text, nowText) : [];
      out.innerHTML = `
        <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap">
          <button type="button" class="btn btn-accent" id="xr-snap">Save Snapshot Now</button>
          ${prev ? `<span class="muted" style="font-size:12px">Last snapshot: ${new Date(prev.t).toLocaleString()}</span><button type="button" class="btn btn-sm" id="xr-snap-del" style="margin-left:auto">Delete Snapshot</button>` : `<span class="muted" style="font-size:12px">No snapshot yet for this URL.</span>`}
        </div>
        ${prev ? (diff.length ? `<div class="xr-diff-box">${diff.slice(0, 120).map((d) => `<div class="xr-diff-line ${d.kind}">${esc(d.text)}</div>`).join("")}</div>` : `<p class="hint">✓ No text changes since your last snapshot!</p>`) : `<p class="hint">Save a snapshot now, then reopen X-Ray later to see a live line-by-line diff of everything added or removed.</p>`}`;
      $("#xr-snap", out).onclick = async () => {
        const next = { ...snaps, [key]: { t: Date.now(), text: nowText.slice(0, 120000) } };
        await kvSet(SNAP_KEY, next);
        toast("Snapshot saved locally!");
        paint();
      };
      $("#xr-snap-del", out)?.addEventListener("click", async () => {
        const next = { ...snaps };
        delete next[key];
        await kvSet(SNAP_KEY, next);
        toast("Snapshot removed.");
        paint();
      });
    }
  };

  m.root.addEventListener("click", (e) => {
    const tb = e.target.closest("[data-xrt]");
    if (tb) {
      tab = tb.dataset.xrt;
      $$("[data-xrt]", m.root).forEach((b) => b.setAttribute("aria-selected", String(b === tb)));
      paint();
      return;
    }
    const sw = e.target.closest("[data-hex]");
    if (sw) {
      navigator.clipboard?.writeText(sw.dataset.hex).then(() => toast(`Copied ${sw.dataset.hex}`));
    }
  });

  paint();
}
