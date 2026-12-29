// Kitsune Browser · Spatial 3D DOM City & Layer Explorer
// Pure client-side software 3D engine (zero dependencies, high-DPI Canvas 2D).
// Walks ANY live DOM (including sealed Shadow DOM pages inside Kitsune Browser),
// measures real layout geometry + computed styles + z-index + anomalies, and renders
// an interactive 3D extruded city with orbit camera, raycast picking, box-model inspector,
// live search highlighting, breathing layer explode, PNG snapshot & JSON scene export.
import { esc, toast, downloadBlob } from "./util.js";

const MAX_NODES = 650;
const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "META", "LINK", "TITLE", "NOSCRIPT", "HEAD", "BR", "WBR", "PARAM", "SOURCE", "TRACK"]);

const CAT_COLORS = {
  layout:  [62, 76, 108],
  nav:     [110, 118, 245],
  heading: [240, 106, 178],
  media:   [20, 198, 152],
  link:    [56, 196, 250],
  ui:      [246, 168, 52],
  table:   [168, 108, 248],
  text:    [136, 156, 192],
};

function parseRgba(str) {
  const m = String(str || "").match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/i);
  if (!m) return null;
  const a = m[4] === undefined ? 1 : parseFloat(m[4]);
  return { r: Math.round(+m[1]), g: Math.round(+m[2]), b: Math.round(+m[3]), a };
}

function rgbHex(c) {
  if (!c) return "transparent";
  const h = (n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0");
  return `#${h(c.r)}${h(c.g)}${h(c.b)}`;
}

function classifyTag(tag, el) {
  if (/^H[1-6]$/.test(tag)) return "heading";
  if (tag === "HEADER" || tag === "NAV" || tag === "FOOTER") return "nav";
  if (tag === "IMG" || tag === "SVG" || tag === "CANVAS" || tag === "VIDEO" || tag === "PICTURE" || tag === "FIGURE") return "media";
  if (tag === "A") return "link";
  if (tag === "BUTTON" || tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA" || el?.getAttribute?.("role") === "button") return "ui";
  if (tag === "TABLE" || tag === "THEAD" || tag === "TBODY" || tag === "TR" || tag === "TD" || tag === "TH") return "table";
  if (tag === "P" || tag === "SPAN" || tag === "LI" || tag === "BLOCKQUOTE" || tag === "CODE" || tag === "PRE" || tag === "LABEL") return "text";
  return "layout";
}

function spectrumColor(t) {
  // Refined studio ramp: deep royal indigo -> electric cyan -> jade mint -> warm gold -> orchid rose
  const stops = [
    [54, 62, 168],
    [22, 156, 232],
    [28, 200, 158],
    [244, 178, 62],
    [238, 86, 156],
  ];
  const x = Math.max(0, Math.min(1, t)) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(x));
  const f = x - i;
  const a = stops[i], b = stops[i + 1];
  return [
    Math.round(a[0] + (b[0] - a[0]) * f),
    Math.round(a[1] + (b[1] - a[1]) * f),
    Math.round(a[2] + (b[2] - a[2]) * f),
  ];
}

function shadeRgb(rgb, factor) {
  return `rgb(${Math.max(0, Math.min(255, Math.round(rgb[0] * factor)))},${Math.max(0, Math.min(255, Math.round(rgb[1] * factor)))},${Math.max(0, Math.min(255, Math.round(rgb[2] * factor)))})`;
}

function selectorOf(el) {
  const tag = el.tagName.toLowerCase();
  const id = el.id ? `#${el.id}` : "";
  let cls = "";
  if (typeof el.className === "string" && el.className.trim()) {
    cls = "." + el.className.trim().split(/\s+/).slice(0, 2).join(".");
  }
  return `${tag}${id}${cls}`;
}

function directText(el) {
  let s = "";
  for (const n of el.childNodes) {
    if (n.nodeType === 3) s += n.nodeValue;
  }
  s = s.replace(/\s+/g, " ").trim();
  if (!s) s = String(el.textContent || "").replace(/\s+/g, " ").trim();
  return s.slice(0, 180);
}

function extractDOM(sourceRoot, isAppShell) {
  const docRoot = sourceRoot?.shadowRoot || sourceRoot || document.body;
  const baseEl = docRoot.host || (docRoot instanceof Element ? docRoot : document.body);
  const baseRect = baseEl.getBoundingClientRect ? baseEl.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
  const scrollX = isAppShell ? window.scrollX : (baseEl.scrollLeft || 0);
  const scrollY = isAppShell ? window.scrollY : (baseEl.scrollTop || 0);

  const nodes = [];
  const elToIdx = new Map();
  let maxDepth = 0;
  let maxX = 1;
  let maxY = 1;
  let skippedHidden = 0;
  const counts = { all: 0, heading: 0, nav: 0, media: 0, link: 0, ui: 0, table: 0, text: 0, layout: 0, anomalies: 0 };

  const startEl = isAppShell ? document.body : docRoot;

  function walk(el, depth, parentIdx, stackBoost) {
    if (!el || nodes.length >= MAX_NODES) return;
    if (el.nodeType !== 1) return;
    const tag = el.tagName?.toUpperCase?.();
    if (!tag || SKIP_TAGS.has(tag)) return;
    if (el.classList?.contains?.("w3d-overlay") || el.classList?.contains?.("w3d-tooltip")) return;

    let rect;
    try { rect = el.getBoundingClientRect(); } catch { return; }
    if (rect.width < 2 || rect.height < 2) {
      skippedHidden++;
      return;
    }

    let cs;
    try { cs = getComputedStyle(el); } catch { return; }
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) <= 0.02) {
      skippedHidden++;
      return;
    }

    const x = (rect.left - baseRect.left) + scrollX;
    const y = (rect.top - baseRect.top) + scrollY;
    const w = Math.min(rect.width, 4000);
    const h = Math.min(rect.height, 8000);

    // Ignore absurdly far offscreen artifacts
    if (x + w < -200 || y + h < -200) return;

    const bg = parseRgba(cs.backgroundColor);
    const fg = parseRgba(cs.color);
    const bd = parseRgba(cs.borderTopColor);
    const hasBg = bg && bg.a > 0.06;
    const zVal = cs.zIndex && cs.zIndex !== "auto" ? Math.max(-2, Math.min(12, parseInt(cs.zIndex, 10) || 0)) : 0;
    const nextStack = stackBoost + (zVal > 0 ? Math.min(3.5, Math.log2(zVal + 1)) : 0);
    const cat = classifyTag(tag, el);

    const anomalies = [];
    if (depth >= 10) anomalies.push(`Deep nesting (${depth})`);
    if (cs.position === "fixed" || cs.position === "sticky") anomalies.push(`Pinned (${cs.position})`);
    if (el.scrollWidth > el.clientWidth + 6 && (cs.overflowX === "hidden" || cs.overflowX === "clip")) anomalies.push("Clipped X");
    if (tag === "IMG" && !(el.getAttribute("alt") || "").trim()) anomalies.push("Missing alt");
    if (tag === "IMG" && rect.width * rect.height > 260000) anomalies.push("Large image");
    if (w * h > 300000 && !hasBg && depth > 1 && el.children.length === 0) anomalies.push("Huge empty box");

    const margin = [parseFloat(cs.marginTop) || 0, parseFloat(cs.marginRight) || 0, parseFloat(cs.marginBottom) || 0, parseFloat(cs.marginLeft) || 0];
    const padding = [parseFloat(cs.paddingTop) || 0, parseFloat(cs.paddingRight) || 0, parseFloat(cs.paddingBottom) || 0, parseFloat(cs.paddingLeft) || 0];
    const border = [parseFloat(cs.borderTopWidth) || 0, parseFloat(cs.borderRightWidth) || 0, parseFloat(cs.borderBottomWidth) || 0, parseFloat(cs.borderLeftWidth) || 0];

    const linkEl = tag === "A" ? el : el.closest?.("a[href]");
    const href = linkEl?.getAttribute?.("href") || "";
    const src = tag === "IMG" ? (el.currentSrc || el.getAttribute("src") || "") : "";
    const text = directText(el);

    const idx = nodes.length;
    const node = {
      idx,
      el,
      parentIdx,
      tag,
      selector: selectorOf(el),
      cat,
      x, y, w, h,
      area: w * h,
      depth,
      layer: depth + nextStack * 0.45,
      zIndex: cs.zIndex === "auto" ? "auto" : zVal,
      bg: hasBg ? [bg.r, bg.g, bg.b] : null,
      bgHex: hasBg ? rgbHex(bg) : "transparent",
      fgHex: fg ? rgbHex(fg) : "#ffffff",
      bdHex: bd && bd.a > 0.08 ? rgbHex(bd) : "none",
      opacity: +(parseFloat(cs.opacity) || 1).toFixed(2),
      display: cs.display,
      position: cs.position,
      overflow: cs.overflow,
      fontSize: cs.fontSize,
      fontWeight: cs.fontWeight,
      margin, padding, border,
      childrenCount: el.children.length,
      href,
      src,
      text,
      anomalies,
      matchSearch: true,
    };

    nodes.push(node);
    elToIdx.set(el, idx);
    counts.all++;
    counts[cat] = (counts[cat] || 0) + 1;
    if (anomalies.length) counts.anomalies++;
    if (depth > maxDepth) maxDepth = depth;
    if (x + w > maxX) maxX = x + w;
    if (y + h > maxY) maxY = y + h;

    // Limit deep recursion slightly for huge pages
    if (depth < 18) {
      const kids = el.children;
      for (let i = 0; i < kids.length; i++) {
        if (nodes.length >= MAX_NODES) break;
        walk(kids[i], depth + 1, idx, nextStack);
      }
    }
  }

  // Handle shadow roots or plain Element roots cleanly
  if (startEl.children && startEl.children.length) {
    if (isAppShell) {
      walk(document.body, 0, -1, 0);
    } else {
      for (let i = 0; i < startEl.children.length; i++) {
        walk(startEl.children[i], 0, -1, 0);
      }
    }
  }

  // Clamp world extent so tall articles still frame nicely
  const clampedMaxY = Math.min(maxY, 4200);
  const scale = 1 / Math.max(maxX, clampedMaxY, 400);
  const worldScale = 860 * scale;
  const cx = maxX * 0.5;
  const cy = Math.min(maxY * 0.5, 2100);

  const maxLayer = Math.max(1, ...nodes.map((n) => n.layer));
  const maxArea = Math.max(1, ...nodes.map((n) => n.area));

  for (const n of nodes) {
    n.wx0 = (n.x - cx) * worldScale;
    n.wx1 = (n.x + n.w - cx) * worldScale;
    n.wz0 = (n.y - cy) * worldScale;
    n.wz1 = (n.y + n.h - cy) * worldScale;
    n.heatT = Math.min(1, Math.pow(n.area / maxArea, 0.35) * 0.65 + (n.depth / Math.max(1, maxDepth)) * 0.35);
    n.depthT = n.layer / maxLayer;
  }

  return {
    nodes,
    counts,
    maxDepth,
    maxLayer,
    pageW: Math.round(maxX),
    pageH: Math.round(maxY),
    skippedHidden,
    worldScale,
  };
}

function pointInPoly(px, py, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], yi = pts[i][1];
    const xj = pts[j][0], yj = pts[j][1];
    const intersect = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function pulseLiveElement(node, isShadow) {
  if (!node?.el) return;
  try {
    node.el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
    const prevOutline = node.el.style.outline;
    const prevOffset = node.el.style.outlineOffset;
    const prevShadow = node.el.style.boxShadow;
    node.el.style.outline = "3px solid #38bdf8";
    node.el.style.outlineOffset = "3px";
    node.el.style.boxShadow = "0 0 0 6px rgba(56,189,248,0.35), 0 0 28px rgba(56,189,248,0.75)";
    if (!isShadow) node.el.classList.add("w3d-live-pulse");
    setTimeout(() => {
      try {
        node.el.style.outline = prevOutline;
        node.el.style.outlineOffset = prevOffset;
        node.el.style.boxShadow = prevShadow;
        node.el.classList.remove("w3d-live-pulse");
      } catch {}
    }, 2400);
  } catch {}
}

let activeClose = null;

export function open3D(ctx = {}) {
  if (activeClose) {
    activeClose();
    activeClose = null;
  }

  const hasBrowserRoot = () => {
    try {
      const r = ctx.getRoot?.();
      return !!(r && (r.shadowRoot?.children?.length || r.children?.length));
    } catch { return false; }
  };

  let scanMode = hasBrowserRoot() ? "page" : "app";
  const getPageTitle = () => {
    if (scanMode === "app") return "Kitsune App Shell";
    const t = ctx.T?.();
    return t?.title || ctx.host?.(t?.url || "") || "Current Page";
  };
  const getPageSub = () => {
    if (scanMode === "app") return location.hash || "#home";
    return ctx.T?.()?.url || location.href;
  };

  let scene = extractDOM(scanMode === "page" ? ctx.getRoot?.() : document.body, scanMode === "app");

  // UI state
  const state = {
    mode: "spectrum",     // real | spectrum | semantic | heat | glass
    proj: "persp",        // persp | iso
    cat: "all",
    explode: 1.5,
    slabH: 10,
    maxDepth: Math.max(1, scene.maxDepth),
    search: "",
    autoOrbit: false,
    wave: false,
    wavePhase: 0,
    showLabels: true,
    hudHidden: false,
    hoveredIdx: -1,
    selectedIdx: -1,
    cam: { yaw: 0.62, pitch: 0.56, zoom: 1.0, panX: 0, panY: -40 },
    target: { yaw: 0.62, pitch: 0.56, zoom: 1.0, panX: 0, panY: -40 },
    dragging: false,
    panning: false,
    lastX: 0, lastY: 0,
    dragDist: 0,
    mouseX: -999, mouseY: -999,
    fps: 60,
    renderedFaces: [],
    raf: 0,
    closed: false,
  };

  // Build overlay DOM
  const overlay = document.createElement("div");
  overlay.className = "w3d-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-label", "3D DOM City Explorer");
  overlay.innerHTML = `
    <div class="w3d-topbar">
      <div class="w3d-brand">
        <span class="w3d-badge"><span class="w3d-badge-dot"></span>3D DOM City</span>
        <div class="w3d-title-wrap">
          <div class="w3d-title" id="w3d-title">${esc(getPageTitle())}</div>
          <div class="w3d-sub" id="w3d-sub">${esc(getPageSub())}</div>
        </div>
      </div>
      <div class="w3d-actions">
        <input class="w3d-search" id="w3d-search" type="search" placeholder="Highlight tag, #id, .cls, text…" autocomplete="off">
        ${hasBrowserRoot() ? `<button class="w3d-btn" id="w3d-src-btn" type="button" title="Toggle between Webpage & Kitsune App Shell">${scanMode === "page" ? "Target: Page" : "Target: App"}</button>` : ""}
        <button class="w3d-btn" id="w3d-proj" type="button" title="Toggle Perspective / Isometric">Perspective</button>
        <button class="w3d-btn" id="w3d-orbit" type="button" title="Auto-Orbit (Space)">Orbit</button>
        <button class="w3d-btn" id="w3d-wave" type="button" title="Breathing Layer Explode Wave">Wave</button>
        <button class="w3d-btn active" id="w3d-labels" type="button" title="Toggle 3D Hero Labels (L)">Labels</button>
        <button class="w3d-btn" id="w3d-hud" type="button" title="Toggle Cinema Mode HUD (H)">HUD</button>
        <button class="w3d-btn" id="w3d-rescan" type="button" title="Re-scan live DOM">Rescan</button>
        <button class="w3d-btn" id="w3d-png" type="button" title="Export high-res PNG snapshot">PNG</button>
        <button class="w3d-btn" id="w3d-json" type="button" title="Export 3D Scene JSON">JSON</button>
        <button class="w3d-btn close" id="w3d-close" type="button" title="Close (Esc)">✕ Close</button>
      </div>
    </div>

    <div class="w3d-stage" id="w3d-stage">
      <canvas class="w3d-canvas" id="w3d-canvas"></canvas>

      <aside class="w3d-hud-left" id="w3d-hud-left">
        <div class="w3d-sec">
          <div class="w3d-sec-title">Live Telemetry</div>
          <div class="w3d-metrics">
            <div class="w3d-metric accent"><div class="w3d-metric-v" id="w3d-m-nodes">${scene.nodes.length}</div><div class="w3d-metric-k">3D Slabs</div></div>
            <div class="w3d-metric"><div class="w3d-metric-v" id="w3d-m-depth">${scene.maxDepth}</div><div class="w3d-metric-k">Max Depth</div></div>
            <div class="w3d-metric"><div class="w3d-metric-v" id="w3d-m-fps">60</div><div class="w3d-metric-k">FPS</div></div>
            <div class="w3d-metric ${scene.counts.anomalies ? "warn" : ""}"><div class="w3d-metric-v" id="w3d-m-warn">${scene.counts.anomalies}</div><div class="w3d-metric-k">Anomalies</div></div>
          </div>
        </div>

        <div class="w3d-sec">
          <div class="w3d-sec-title">Shading Mode (1–5)</div>
          <div class="w3d-row" id="w3d-modes">
            <button class="w3d-chip active" data-mode="spectrum" type="button">Spectrum</button>
            <button class="w3d-chip" data-mode="real" type="button">Real CSS</button>
            <button class="w3d-chip" data-mode="semantic" type="button">Semantic</button>
            <button class="w3d-chip" data-mode="heat" type="button">Heatmap</button>
            <button class="w3d-chip" data-mode="glass" type="button">Glass X-Ray</button>
          </div>
        </div>

        <div>
          <div class="w3d-sec-title">Camera Presets</div>
          <div class="w3d-row" id="w3d-presets">
            <button class="w3d-chip" data-preset="iso" type="button">Iso</button>
            <button class="w3d-chip" data-preset="top" type="button">Top</button>
            <button class="w3d-chip" data-preset="low" type="button">Skyline</button>
            <button class="w3d-chip" data-preset="side" type="button">Side</button>
            <button class="w3d-chip" data-preset="reset" type="button">Reset</button>
          </div>
        </div>

        <div class="w3d-slider-wrap">
          <div class="w3d-slider-lbl"><span>Explode Z (Q/E)</span><strong id="w3d-v-exp">${state.explode.toFixed(1)}×</strong></div>
          <input class="w3d-slider" id="w3d-s-exp" type="range" min="0" max="4" step="0.1" value="${state.explode}">
        </div>

        <div class="w3d-slider-wrap">
          <div class="w3d-slider-lbl"><span>Slab Height</span><strong id="w3d-v-slab">${state.slabH}px</strong></div>
          <input class="w3d-slider" id="w3d-s-slab" type="range" min="2" max="28" step="1" value="${state.slabH}">
        </div>

        <div class="w3d-slider-wrap">
          <div class="w3d-slider-lbl"><span>MRI Depth Slice</span><strong id="w3d-v-depth">0–${state.maxDepth}</strong></div>
          <input class="w3d-slider" id="w3d-s-depth" type="range" min="0" max="${Math.max(1, scene.maxDepth)}" step="1" value="${Math.max(1, scene.maxDepth)}">
        </div>

        <div>
          <div class="w3d-sec-title">Layer Filter</div>
          <div class="w3d-row" id="w3d-cats"></div>
        </div>
      </aside>

      <aside class="w3d-inspector" id="w3d-inspector" hidden></aside>

      <div class="w3d-bottom">
        <span>Drag: orbit</span>·
        <span>Shift/Right-drag: pan</span>·
        <span>Scroll: zoom</span>·
        <span>Double-click: focus</span>·
        <kbd>Space</kbd> orbit · <kbd>L</kbd> labels · <kbd>H</kbd> hud · <kbd>Q</kbd>/<kbd>E</kbd> explode · <kbd>1</kbd>–<kbd>5</kbd> shade · <kbd>R</kbd> reset
      </div>
    </div>
  `;

  const tooltip = document.createElement("div");
  tooltip.className = "w3d-tooltip";
  tooltip.hidden = true;

  document.body.appendChild(overlay);
  document.body.appendChild(tooltip);

  const canvas = overlay.querySelector("#w3d-canvas");
  const stage = overlay.querySelector("#w3d-stage");
  const inspector = overlay.querySelector("#w3d-inspector");
  const gl = canvas.getContext("2d");

  let width = 1, height = 1, dpr = 1;
  function resize() {
    const r = stage.getBoundingClientRect();
    width = Math.max(1, r.width);
    height = Math.max(1, r.height);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  function renderCatChips() {
    const wrap = overlay.querySelector("#w3d-cats");
    if (!wrap) return;
    const defs = [
      ["all", "All"],
      ["heading", "Headings"],
      ["nav", "Nav"],
      ["media", "Media"],
      ["link", "Links"],
      ["ui", "UI"],
      ["table", "Tables"],
      ["text", "Text"],
      ["layout", "Layout"],
      ["anomalies", "Anomalies"],
    ];
    wrap.innerHTML = defs.map(([id, lbl]) => {
      const n = scene.counts[id] || 0;
      const cls = `w3d-chip${state.cat === id ? " active" : ""}${id === "anomalies" ? " warn" : ""}`;
      return `<button class="${cls}" data-cat="${id}" type="button">${lbl}<span class="w3d-chip-n">${n}</span></button>`;
    }).join("");
    wrap.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.onclick = () => {
        state.cat = btn.dataset.cat;
        renderCatChips();
      };
    });
  }
  renderCatChips();

  function applySearch() {
    const q = state.search.trim().toLowerCase();
    for (const n of scene.nodes) {
      if (!q) { n.matchSearch = true; continue; }
      n.matchSearch =
        n.selector.toLowerCase().includes(q) ||
        n.tag.toLowerCase().includes(q) ||
        n.text.toLowerCase().includes(q) ||
        n.href.toLowerCase().includes(q) ||
        n.cat.includes(q);
    }
  }

  function flyToNode(n) {
    if (!n) return;
    const effExplode = state.wave ? state.explode * (0.55 + 0.45 * Math.sin(state.wavePhase)) : state.explode;
    const wx = (n.wx0 + n.wx1) * 0.5;
    const wz = (n.wz0 + n.wz1) * 0.5;
    const wy = n.layer * (18 * effExplode + 2);
    const p = projectPoint(wx, wy, wz, true);
    if (p) {
      state.target.panX = Math.max(-600, Math.min(600, state.target.panX - (p.sx - width * 0.5) * 0.72));
      state.target.panY = Math.max(-600, Math.min(600, state.target.panY - (p.sy - height * 0.5) * 0.72));
      state.target.zoom = Math.max(1.15, Math.min(4.2, state.target.zoom * 1.25));
    }
  }

  function renderInspector(idx) {
    if (idx < 0 || !scene.nodes[idx]) {
      inspector.hidden = true;
      return;
    }
    const n = scene.nodes[idx];
    const crumbs = [];
    let cur = n;
    while (cur && crumbs.length < 6) {
      crumbs.unshift(cur);
      cur = cur.parentIdx >= 0 ? scene.nodes[cur.parentIdx] : null;
    }
    const warnHtml = n.anomalies.length
      ? `<div class="w3d-warn-list">${n.anomalies.map((w) => `<span class="w3d-warn-pill">⚠ ${esc(w)}</span>`).join("")}</div>`
      : "";
    inspector.hidden = false;
    inspector.innerHTML = `
      <div class="w3d-ins-head">
        <div style="min-width:0">
          <span class="w3d-tag">&lt;${esc(n.tag.toLowerCase())}&gt;</span>
          <div class="w3d-sel">${esc(n.selector)}</div>
        </div>
        <button class="w3d-btn" id="w3d-ins-close" type="button" style="padding:3px 7px">✕</button>
      </div>
      ${warnHtml}
      <div>
        <div class="w3d-sec-title">DOM Ancestor Chain</div>
        <div class="w3d-crumbs">${crumbs.map((c) => `<button class="w3d-crumb" data-jump="${c.idx}" type="button">${esc(c.tag.toLowerCase())}</button>`).join(" › ")}</div>
      </div>
      <div>
        <div class="w3d-sec-title">Live Box Model (px)</div>
        <div class="w3d-bm-margin">
          <span class="w3d-bm-lbl w3d-bm-t">${Math.round(n.margin[0])}</span>
          <span class="w3d-bm-lbl w3d-bm-r">${Math.round(n.margin[1])}</span>
          <span class="w3d-bm-lbl w3d-bm-b">${Math.round(n.margin[2])}</span>
          <span class="w3d-bm-lbl w3d-bm-l">${Math.round(n.margin[3])}</span>
          <div class="w3d-bm-pad">
            <span class="w3d-bm-lbl w3d-bm-t">${Math.round(n.padding[0])}</span>
            <span class="w3d-bm-lbl w3d-bm-r">${Math.round(n.padding[1])}</span>
            <span class="w3d-bm-lbl w3d-bm-b">${Math.round(n.padding[2])}</span>
            <span class="w3d-bm-lbl w3d-bm-l">${Math.round(n.padding[3])}</span>
            <div class="w3d-bm-core">${Math.round(n.w)} × ${Math.round(n.h)}</div>
          </div>
        </div>
      </div>
      <div class="w3d-kv">
        <span>Depth / Layer</span><span>${n.depth} (z:${esc(n.zIndex)})</span>
        <span>Position / Display</span><span>${esc(n.position)} / ${esc(n.display)}</span>
        <span>Overflow / Opacity</span><span>${esc(n.overflow)} / ${n.opacity}</span>
        <span>Background</span><span>${n.bg ? `<span class="w3d-swatch" style="background:${n.bgHex}"></span>` : ""}${esc(n.bgHex)}</span>
        <span>Text Color</span><span><span class="w3d-swatch" style="background:${n.fgHex}"></span>${esc(n.fgHex)}</span>
        <span>Typography</span><span>${esc(n.fontSize)} · ${esc(n.fontWeight)}</span>
        <span>Children</span><span>${n.childrenCount}</span>
      </div>
      ${n.text ? `<div class="w3d-snippet">${esc(n.text)}</div>` : ""}
      ${n.href ? `<div class="w3d-snippet" style="font-family:ui-monospace,monospace;font-size:10px;color:#7dd3fc">${esc(n.href.slice(0, 140))}</div>` : ""}
      <div class="w3d-row" style="gap:6px">
        <button class="w3d-btn primary" id="w3d-pulse-btn" type="button" style="flex:1;justify-content:center">Jump &amp; Pulse</button>
        <button class="w3d-btn" id="w3d-fly-btn" type="button">Focus</button>
        ${n.href && ctx.go && scanMode === "page" ? `<button class="w3d-btn" id="w3d-open-btn" type="button">Open</button>` : ""}
      </div>
    `;
    inspector.querySelector("#w3d-ins-close").onclick = () => {
      state.selectedIdx = -1;
      renderInspector(-1);
    };
    inspector.querySelectorAll("[data-jump]").forEach((b) => {
      b.onclick = () => {
        const j = +b.dataset.jump;
        state.selectedIdx = j;
        renderInspector(j);
        flyToNode(scene.nodes[j]);
      };
    });
    inspector.querySelector("#w3d-fly-btn").onclick = () => flyToNode(n);
    inspector.querySelector("#w3d-pulse-btn").onclick = () => {
      close();
      pulseLiveElement(n, scanMode === "page");
      toast(`Focused <${n.tag.toLowerCase()}>`);
    };
    const openBtn = inspector.querySelector("#w3d-open-btn");
    if (openBtn) {
      openBtn.onclick = () => {
        try {
          const abs = new URL(n.href, ctx.T?.()?.url || location.href).href;
          close();
          ctx.go(abs);
        } catch {
          toast("Could not open link.");
        }
      };
    }
  }

  function rescan(newMode) {
    if (newMode) scanMode = newMode;
    const isApp = scanMode === "app";
    scene = extractDOM(isApp ? document.body : ctx.getRoot?.(), isApp);
    state.maxDepth = Math.max(1, scene.maxDepth);
    state.selectedIdx = -1;
    state.hoveredIdx = -1;
    inspector.hidden = true;
    overlay.querySelector("#w3d-title").textContent = getPageTitle();
    overlay.querySelector("#w3d-sub").textContent = getPageSub();
    overlay.querySelector("#w3d-m-nodes").textContent = scene.nodes.length;
    overlay.querySelector("#w3d-m-depth").textContent = scene.maxDepth;
    overlay.querySelector("#w3d-m-warn").textContent = scene.counts.anomalies;
    const ds = overlay.querySelector("#w3d-s-depth");
    if (ds) { ds.max = Math.max(1, scene.maxDepth); ds.value = Math.max(1, scene.maxDepth); }
    overlay.querySelector("#w3d-v-depth").textContent = `0–${state.maxDepth}`;
    const srcBtn = overlay.querySelector("#w3d-src-btn");
    if (srcBtn) srcBtn.textContent = scanMode === "page" ? "Target: Page" : "Target: App";
    applySearch();
    renderCatChips();
    toast(`Scanned ${scene.nodes.length} live 3D slabs (depth ${scene.maxDepth})`);
  }

  // Projection helper
  function projectPoint(wx, wy, wz, useTarget = false) {
    const c = useTarget ? state.target : state.cam;
    const cosY = Math.cos(c.yaw), sinY = Math.sin(c.yaw);
    const cosP = Math.cos(c.pitch), sinP = Math.sin(c.pitch);

    // Yaw around Y
    const x1 = wx * cosY - wz * sinY;
    const z1 = wx * sinY + wz * cosY;
    // Pitch around X
    const y2 = wy * cosP - z1 * sinP;
    const z2 = wy * sinP + z1 * cosP;

    const cx = width * 0.5 + c.panX;
    const cy = height * 0.55 + c.panY;

    if (state.proj === "iso") {
      const s = c.zoom * Math.min(width, height) / 960;
      return { sx: cx + x1 * s, sy: cy - y2 * s, z: z2 };
    }
    const camDist = 1150;
    const denom = camDist + z2;
    if (denom < 60) return null;
    const fov = (920 * c.zoom * Math.min(width, height)) / 920;
    const persp = fov / denom;
    return { sx: cx + x1 * persp, sy: cy - y2 * persp, z: z2 };
  }

  function colorForNode(n) {
    if (state.mode === "real") return n.bg || CAT_COLORS[n.cat] || [100, 116, 139];
    if (state.mode === "semantic") return CAT_COLORS[n.cat] || [100, 116, 139];
    if (state.mode === "heat") return spectrumColor(n.heatT);
    if (state.mode === "glass") return [56, 189, 248];
    return spectrumColor(n.depthT);
  }

  function visibleByFilter(n) {
    if (n.depth > state.maxDepth) return false;
    if (state.cat === "all") return true;
    if (state.cat === "anomalies") return n.anomalies.length > 0;
    return n.cat === state.cat;
  }

  // Subtle parallax star/dust field
  const stars = Array.from({ length: 78 }, (_, i) => ({
    x: ((i * 197.3) % 1000) / 1000,
    y: ((i * 353.7) % 1000) / 1000,
    r: 0.6 + (i % 4) * 0.42,
    a: 0.14 + (i % 5) * 0.08,
    p: (i % 7) * 0.9,
  }));

  function drawBackdrop(now) {
    // Deep obsidian-indigo base
    const base = gl.createRadialGradient(width * 0.5, height * 0.42, 0, width * 0.5, height * 0.5, Math.max(width, height) * 0.78);
    base.addColorStop(0, "#141c38");
    base.addColorStop(0.45, "#090d1c");
    base.addColorStop(1, "#03050b");
    gl.fillStyle = base;
    gl.fillRect(0, 0, width, height);

    // Subtle shifting aurora blooms
    const t = now * 0.00025;
    const ax1 = width * (0.28 + Math.sin(t) * 0.06);
    const ay1 = height * (0.26 + Math.cos(t * 0.8) * 0.05);
    const g1 = gl.createRadialGradient(ax1, ay1, 0, ax1, ay1, Math.min(width, height) * 0.55);
    g1.addColorStop(0, "rgba(14, 165, 233, 0.14)");
    g1.addColorStop(1, "rgba(14, 165, 233, 0)");
    gl.fillStyle = g1;
    gl.fillRect(0, 0, width, height);

    const ax2 = width * (0.74 + Math.cos(t * 0.7) * 0.06);
    const ay2 = height * (0.38 + Math.sin(t * 1.1) * 0.06);
    const g2 = gl.createRadialGradient(ax2, ay2, 0, ax2, ay2, Math.min(width, height) * 0.52);
    g2.addColorStop(0, "rgba(139, 92, 246, 0.14)");
    g2.addColorStop(1, "rgba(139, 92, 246, 0)");
    gl.fillStyle = g2;
    gl.fillRect(0, 0, width, height);

    // Soft parallax dust particles
    gl.save();
    for (const s of stars) {
      const px = ((s.x * width - state.cam.yaw * 18) % width + width) % width;
      const py = ((s.y * height + state.cam.pitch * 12) % height + height) % height;
      const twinkle = 0.65 + 0.35 * Math.sin(now * 0.0012 + s.p);
      gl.globalAlpha = s.a * twinkle;
      gl.fillStyle = s.r > 1.4 ? "#bae6fd" : "#c7d2fe";
      gl.beginPath();
      gl.arc(px, py, s.r, 0, Math.PI * 2);
      gl.fill();
    }
    gl.restore();
  }

  // Draw crisp dual-resolution 3D architectural grid floor + glowing pedestal
  function drawFloorGrid(effExplode) {
    const half = 520;
    const minor = 52;
    const major = 156;

    // Soft under-city contact pedestal glow
    const center = projectPoint(0, -8, 0);
    if (center) {
      const rad = Math.max(120, Math.min(width, height) * 0.44 * state.cam.zoom);
      const glow = gl.createRadialGradient(center.sx, center.sy, rad * 0.05, center.sx, center.sy, rad);
      glow.addColorStop(0, "rgba(56, 189, 248, 0.16)");
      glow.addColorStop(0.55, "rgba(99, 102, 241, 0.07)");
      glow.addColorStop(1, "rgba(15, 23, 42, 0)");
      gl.fillStyle = glow;
      gl.beginPath();
      gl.ellipse(center.sx, center.sy, rad, rad * Math.max(0.28, Math.sin(state.cam.pitch)), 0, 0, Math.PI * 2);
      gl.fill();
    }

    // Subtle ground slab platform
    const p0 = projectPoint(-450, -6, -450);
    const p1 = projectPoint(450, -6, -450);
    const p2 = projectPoint(450, -6, 450);
    const p3 = projectPoint(-450, -6, 450);
    if (p0 && p1 && p2 && p3) {
      gl.save();
      gl.beginPath();
      gl.moveTo(p0.sx, p0.sy); gl.lineTo(p1.sx, p1.sy);
      gl.lineTo(p2.sx, p2.sy); gl.lineTo(p3.sx, p3.sy);
      gl.closePath();
      gl.fillStyle = "rgba(8, 12, 26, 0.62)";
      gl.fill();
      gl.strokeStyle = "rgba(56, 189, 248, 0.3)";
      gl.lineWidth = 1.25;
      gl.stroke();
      // Glowing corner brackets on the pedestal frame
      const corners = [[-450, -450, 1, 1], [450, -450, -1, 1], [450, 450, -1, -1], [-450, 450, 1, -1]];
      gl.strokeStyle = "rgba(125, 211, 252, 0.72)";
      gl.lineWidth = 2.2;
      for (const [cx, cz, dx, dz] of corners) {
        const cc = projectPoint(cx, -5, cz);
        const ax = projectPoint(cx + dx * 48, -5, cz);
        const az = projectPoint(cx, -5, cz + dz * 48);
        if (cc && ax && az) {
          gl.beginPath();
          gl.moveTo(ax.sx, ax.sy); gl.lineTo(cc.sx, cc.sy); gl.lineTo(az.sx, az.sy);
          gl.stroke();
        }
      }
      gl.restore();
    }

    // Translucent frosted glass strata planes at major depth tiers when exploded
    if (effExplode > 0.35 && scene.maxDepth >= 2) {
      const gap = 18 * effExplode + 1.5;
      const tierStep = Math.max(2, Math.ceil(scene.maxDepth / 4));
      for (let d = tierStep; d <= Math.min(state.maxDepth, scene.maxDepth); d += tierStep) {
        const py = d * gap - 1;
        const s0 = projectPoint(-435, py, -435);
        const s1 = projectPoint(435, py, -435);
        const s2 = projectPoint(435, py, 435);
        const s3 = projectPoint(-435, py, 435);
        if (s0 && s1 && s2 && s3) {
          gl.save();
          gl.beginPath();
          gl.moveTo(s0.sx, s0.sy); gl.lineTo(s1.sx, s1.sy);
          gl.lineTo(s2.sx, s2.sy); gl.lineTo(s3.sx, s3.sy);
          gl.closePath();
          gl.fillStyle = "rgba(56, 189, 248, 0.018)";
          gl.fill();
          gl.strokeStyle = "rgba(125, 211, 252, 0.1)";
          gl.lineWidth = 0.85;
          gl.stroke();
          gl.restore();
        }
      }
    }

    // Minor fine grid
    gl.save();
    gl.strokeStyle = "rgba(99, 102, 241, 0.1)";
    gl.lineWidth = 0.7;
    gl.beginPath();
    for (let v = -half; v <= half; v += minor) {
      if (v % major === 0) continue;
      const a = projectPoint(v, -5.5, -half);
      const b = projectPoint(v, -5.5, half);
      if (a && b) { gl.moveTo(a.sx, a.sy); gl.lineTo(b.sx, b.sy); }
      const c = projectPoint(-half, -5.5, v);
      const d = projectPoint(half, -5.5, v);
      if (c && d) { gl.moveTo(c.sx, c.sy); gl.lineTo(d.sx, d.sy); }
    }
    gl.stroke();

    // Major architectural grid
    gl.strokeStyle = "rgba(56, 189, 248, 0.18)";
    gl.lineWidth = 1.0;
    gl.beginPath();
    for (let v = -half; v <= half; v += major) {
      const a = projectPoint(v, -5, -half);
      const b = projectPoint(v, -5, half);
      if (a && b) { gl.moveTo(a.sx, a.sy); gl.lineTo(b.sx, b.sy); }
      const c = projectPoint(-half, -5, v);
      const d = projectPoint(half, -5, v);
      if (c && d) { gl.moveTo(c.sx, c.sy); gl.lineTo(d.sx, d.sy); }
    }
    gl.stroke();
    gl.restore();

    // Subtle Z-axis elevation ruler on the back-left corner when exploded
    if (effExplode > 0.25 && scene.maxDepth > 0) {
      const rx = -462, rz = -462;
      const gap = 18 * effExplode + 1.5;
      const topY = scene.maxLayer * gap;
      const bot = projectPoint(rx, -4, rz);
      const top = projectPoint(rx, topY + 20, rz);
      if (bot && top) {
        gl.save();
        gl.strokeStyle = "rgba(125, 211, 252, 0.28)";
        gl.lineWidth = 1;
        gl.setLineDash([3, 4]);
        gl.beginPath(); gl.moveTo(bot.sx, bot.sy); gl.lineTo(top.sx, top.sy); gl.stroke();
        gl.setLineDash([]);
        gl.font = "600 9.5px ui-monospace, SFMono-Regular, monospace";
        gl.fillStyle = "rgba(148, 163, 184, 0.72)";
        const step = Math.max(2, Math.ceil(scene.maxDepth / 5));
        for (let d = 0; d <= scene.maxDepth; d += step) {
          const tp = projectPoint(rx, d * gap, rz);
          if (tp) {
            gl.beginPath(); gl.arc(tp.sx, tp.sy, 2, 0, Math.PI * 2); gl.fill();
            gl.fillText(`L${d}`, tp.sx - 20, tp.sy + 3);
          }
        }
        gl.restore();
      }
    }
  }

  // Live 3D XYZ orientation gizmo in the bottom-right corner
  function drawGizmo() {
    const gx = width - 48;
    const gy = height - 48;
    const len = 26;
    const cosY = Math.cos(state.cam.yaw), sinY = Math.sin(state.cam.yaw);
    const cosP = Math.cos(state.cam.pitch), sinP = Math.sin(state.cam.pitch);

    const rot = (x, y, z) => {
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      const y2 = y * cosP - z1 * sinP;
      const z2 = y * sinP + z1 * cosP;
      return { x: gx + x1 * len, y: gy - y2 * len, z: z2 };
    };

    const axes = [
      { ...rot(1, 0, 0), col: "#fb7185", lbl: "X" },
      { ...rot(0, 1, 0), col: "#34d399", lbl: "Z" },
      { ...rot(0, 0, 1), col: "#38bdf8", lbl: "Y" },
    ].sort((a, b) => b.z - a.z);

    gl.save();
    gl.fillStyle = "rgba(8, 12, 24, 0.62)";
    gl.strokeStyle = "rgba(148, 163, 255, 0.2)";
    gl.lineWidth = 1;
    gl.beginPath();
    gl.arc(gx, gy, 34, 0, Math.PI * 2);
    gl.fill();
    gl.stroke();

    for (const a of axes) {
      gl.strokeStyle = a.col;
      gl.lineWidth = 2;
      gl.beginPath();
      gl.moveTo(gx, gy);
      gl.lineTo(a.x, a.y);
      gl.stroke();
      gl.fillStyle = a.col;
      gl.beginPath();
      gl.arc(a.x, a.y, 6, 0, Math.PI * 2);
      gl.fill();
      gl.fillStyle = "#04060d";
      gl.font = "800 8px ui-monospace, monospace";
      gl.textAlign = "center";
      gl.textBaseline = "middle";
      gl.fillText(a.lbl, a.x, a.y + 0.5);
    }
    gl.restore();
  }

  // Crisp pill badge rendered directly on canvas for hero / hovered / selected slabs
  function drawLabelPill(x, y, text, accent, strong) {
    gl.save();
    gl.font = `${strong ? "700" : "600"} ${strong ? 10.5 : 9.5}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    const tw = gl.measureText(text).width;
    const pw = tw + 11;
    const ph = strong ? 19 : 16;
    const bx = x - pw * 0.5;
    const by = y - ph - 6;

    gl.fillStyle = strong ? "rgba(7, 11, 22, 0.92)" : "rgba(7, 11, 22, 0.72)";
    gl.strokeStyle = accent;
    gl.lineWidth = strong ? 1.3 : 0.85;
    gl.beginPath();
    const r = 5;
    gl.roundRect ? gl.roundRect(bx, by, pw, ph, r) : gl.rect(bx, by, pw, ph);
    gl.fill();
    gl.stroke();

    gl.fillStyle = strong ? "#f8fafc" : "#e2e8f0";
    gl.textAlign = "center";
    gl.textBaseline = "middle";
    gl.fillText(text, x, by + ph * 0.5 + 0.5);
    gl.restore();
  }

  const HERO_LABEL_TAGS = new Set(["HEADER", "NAV", "MAIN", "FOOTER", "H1", "H2", "ARTICLE"]);

  function mixRgb(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }

  // Main render loop
  let lastT = performance.now();
  let frameAccum = 0, frameCount = 0;

  function frame(now) {
    if (state.closed) return;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    frameAccum += dt;
    frameCount++;
    if (frameAccum >= 0.45) {
      state.fps = Math.round(frameCount / frameAccum);
      const fp = overlay.querySelector("#w3d-m-fps");
      if (fp) fp.textContent = String(state.fps);
      frameAccum = 0; frameCount = 0;
    }

    if (state.autoOrbit && !state.dragging) {
      state.target.yaw += dt * 0.28;
    }
    if (state.wave) {
      state.wavePhase += dt * 1.8;
    }

    // Smooth camera damping
    const lerp = 1 - Math.pow(0.0008, dt);
    state.cam.yaw += (state.target.yaw - state.cam.yaw) * lerp;
    state.cam.pitch += (state.target.pitch - state.cam.pitch) * lerp;
    state.cam.zoom += (state.target.zoom - state.cam.zoom) * lerp;
    state.cam.panX += (state.target.panX - state.cam.panX) * lerp;
    state.cam.panY += (state.target.panY - state.cam.panY) * lerp;

    gl.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawBackdrop(now);

    const effExplode = state.wave ? state.explode * (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(state.wavePhase))) : state.explode;
    const layerGap = 18 * effExplode + 1.5;
    const hasSearch = state.search.trim().length > 0;
    const isGlass = state.mode === "glass";

    drawFloorGrid(effExplode);

    // Build slab draw list sorted back-to-front
    const slabs = [];
    for (let i = 0; i < scene.nodes.length; i++) {
      const n = scene.nodes[i];
      if (!visibleByFilter(n)) continue;
      const y0 = n.layer * layerGap;
      const hBoost = n.cat === "heading" ? 1.6 : n.cat === "media" ? 1.38 : n.cat === "nav" ? 1.22 : 1.0;
      const y1 = y0 + state.slabH * hBoost;

      const c = projectPoint((n.wx0 + n.wx1) * 0.5, (y0 + y1) * 0.5, (n.wz0 + n.wz1) * 0.5);
      if (!c) continue;
      slabs.push({ n, y0, y1, sortZ: c.z });
    }
    slabs.sort((a, b) => b.sortZ - a.sortZ);

    // Draw top-face architectural micro-details so slabs read like a real scale model
    function drawTopDetail(n, yTop) {
      if (n.w < 26 || n.h < 14) return;
      const padX = (n.wx1 - n.wx0) * 0.12;
      const padZ = (n.wz1 - n.wz0) * 0.16;
      const x0 = n.wx0 + padX, x1 = n.wx1 - padX;
      const z0 = n.wz0 + padZ, z1 = n.wz1 - padZ;
      if (x1 - x0 < 6 || z1 - z0 < 4) return;

      if (n.cat === "media") {
        // Subtle etched viewport crosshair for images/svg/video
        const a = projectPoint(x0, yTop, z0), c = projectPoint(x1, yTop, z1);
        const b = projectPoint(x1, yTop, z0), d = projectPoint(x0, yTop, z1);
        if (a && b && c && d) {
          gl.beginPath();
          gl.moveTo(a.sx, a.sy); gl.lineTo(c.sx, c.sy);
          gl.moveTo(b.sx, b.sy); gl.lineTo(d.sx, d.sy);
          gl.strokeStyle = "rgba(255,255,255,0.22)";
          gl.lineWidth = 0.7;
          gl.stroke();
        }
      } else if (n.cat === "heading") {
        // Crisp luminous accent crest bar along heading slab
        const zm = (z0 + z1) * 0.5;
        const a = projectPoint(x0, yTop, zm), b = projectPoint(x1, yTop, zm);
        if (a && b) {
          gl.beginPath();
          gl.moveTo(a.sx, a.sy); gl.lineTo(b.sx, b.sy);
          gl.strokeStyle = "rgba(255,255,255,0.52)";
          gl.lineWidth = 1.6;
          gl.stroke();
        }
      } else if (n.cat === "text" && n.w > 70 && n.h > 18) {
        // Miniature wireframe text lines on paragraph slabs
        const lines = Math.min(3, Math.max(1, Math.floor(n.h / 18)));
        gl.strokeStyle = "rgba(255,255,255,0.16)";
        gl.lineWidth = 0.85;
        gl.beginPath();
        for (let li = 0; li < lines; li++) {
          const frac = (li + 0.5) / lines;
          const lz = z0 + (z1 - z0) * frac;
          const lx1 = li === lines - 1 ? x0 + (x1 - x0) * 0.65 : x1;
          const a = projectPoint(x0, yTop, lz), b = projectPoint(lx1, yTop, lz);
          if (a && b) { gl.moveTo(a.sx, a.sy); gl.lineTo(b.sx, b.sy); }
        }
        gl.stroke();
      } else if (n.cat === "ui") {
        // Chamfered inner keycap inset for buttons/inputs
        const a = projectPoint(x0, yTop, z0), b = projectPoint(x1, yTop, z0);
        const c = projectPoint(x1, yTop, z1), d = projectPoint(x0, yTop, z1);
        if (a && b && c && d) {
          gl.beginPath();
          gl.moveTo(a.sx, a.sy); gl.lineTo(b.sx, b.sy);
          gl.lineTo(c.sx, c.sy); gl.lineTo(d.sx, d.sy);
          gl.closePath();
          gl.strokeStyle = "rgba(255,255,255,0.34)";
          gl.lineWidth = 0.85;
          gl.stroke();
        }
      }
    }

    // Soft projected ground contact shadow beneath major containers
    if (!isGlass) {
      gl.save();
      gl.fillStyle = "rgba(2, 4, 12, 0.24)";
      for (const s of slabs) {
        const n = s.n;
        if (n.depth > 2 || n.area < 18000) continue;
        const g0 = projectPoint(n.wx0, -4.5, n.wz0);
        const g1 = projectPoint(n.wx1, -4.5, n.wz0);
        const g2 = projectPoint(n.wx1, -4.5, n.wz1);
        const g3 = projectPoint(n.wx0, -4.5, n.wz1);
        if (g0 && g1 && g2 && g3) {
          gl.beginPath();
          gl.moveTo(g0.sx, g0.sy); gl.lineTo(g1.sx, g1.sy);
          gl.lineTo(g2.sx, g2.sy); gl.lineTo(g3.sx, g3.sy);
          gl.closePath();
          gl.fill();
        }
      }
      gl.restore();
    }

    const hitFaces = [];
    const labelsQueue = [];
    const FOG_RGB = [8, 12, 28];
    const BOX_FACES = [
      { idx: [0, 1, 5, 4], light: 0.72, isTop: false }, // front (-z)
      { idx: [2, 3, 7, 6], light: 0.88, isTop: false }, // back (+z)
      { idx: [1, 2, 6, 5], light: 1.02, isTop: false }, // right (+x) warm fill
      { idx: [3, 0, 4, 7], light: 0.60, isTop: false }, // left (-x) cool shadow
      { idx: [4, 5, 6, 7], light: 1.24, isTop: true },  // top drawn last for crisp rim
    ];

    for (const s of slabs) {
      const n = s.n;
      const p0 = projectPoint(n.wx0, s.y0, n.wz0);
      const p1 = projectPoint(n.wx1, s.y0, n.wz0);
      const p2 = projectPoint(n.wx1, s.y0, n.wz1);
      const p3 = projectPoint(n.wx0, s.y0, n.wz1);
      const p4 = projectPoint(n.wx0, s.y1, n.wz0);
      const p5 = projectPoint(n.wx1, s.y1, n.wz0);
      const p6 = projectPoint(n.wx1, s.y1, n.wz1);
      const p7 = projectPoint(n.wx0, s.y1, n.wz1);
      if (!p0 || !p1 || !p2 || !p3 || !p4 || !p5 || !p6 || !p7) continue;

      const v = [p0, p1, p2, p3, p4, p5, p6, p7];
      const rawRgb = colorForNode(n);
      // Atmospheric depth fog for true spatial separation
      const fogT = Math.max(0, Math.min(0.42, (s.sortZ + 120) / 1400));
      const baseRgb = mixRgb(rawRgb, FOG_RGB, isGlass ? 0 : fogT);

      const isSelected = n.idx === state.selectedIdx;
      const isHover = n.idx === state.hoveredIdx;
      const isMatch = hasSearch && n.matchSearch;
      const dimmed = hasSearch && !n.matchSearch && !isSelected && !isHover;
      const alpha = dimmed ? 0.08 : isGlass ? (isSelected || isHover ? 0.5 : 0.16) : (n.depth === 0 ? 0.78 : 0.94);

      // Selected pulsing ground ring & parent guide beam
      if (isSelected) {
        const gp = projectPoint((n.wx0 + n.wx1) * 0.5, -4, (n.wz0 + n.wz1) * 0.5);
        const topC = projectPoint((n.wx0 + n.wx1) * 0.5, s.y1, (n.wz0 + n.wz1) * 0.5);
        if (gp && topC) {
          const pulse = 0.5 + 0.5 * Math.sin(now * 0.005);
          gl.save();
          gl.strokeStyle = `rgba(56, 189, 248, ${0.35 + pulse * 0.4})`;
          gl.lineWidth = 1.6;
          gl.beginPath();
          gl.ellipse(gp.sx, gp.sy, 22 + pulse * 10, (22 + pulse * 10) * Math.max(0.28, Math.sin(state.cam.pitch)), 0, 0, Math.PI * 2);
          gl.stroke();
          // Vertical beacon beam
          const beam = gl.createLinearGradient(topC.sx, topC.sy, topC.sx, topC.sy - 110);
          beam.addColorStop(0, "rgba(56, 189, 248, 0.52)");
          beam.addColorStop(1, "rgba(56, 189, 248, 0)");
          gl.strokeStyle = beam;
          gl.lineWidth = 2.6;
          gl.beginPath();
          gl.moveTo(topC.sx, topC.sy);
          gl.lineTo(topC.sx, topC.sy - 110);
          gl.stroke();
          gl.restore();
        }
      }

      if ((isSelected || isHover) && n.parentIdx >= 0) {
        const pn = scene.nodes[n.parentIdx];
        if (pn) {
          const topP = projectPoint((n.wx0 + n.wx1) * 0.5, s.y0, (n.wz0 + n.wz1) * 0.5);
          const botP = projectPoint((pn.wx0 + pn.wx1) * 0.5, pn.layer * layerGap + state.slabH, (pn.wz0 + pn.wz1) * 0.5);
          if (topP && botP) {
            gl.save();
            gl.strokeStyle = isSelected ? "rgba(56,189,248,0.85)" : "rgba(253,224,71,0.78)";
            gl.lineWidth = 1.5;
            gl.setLineDash([4, 4]);
            gl.beginPath();
            gl.moveTo(topP.sx, topP.sy);
            gl.lineTo(botP.sx, botP.sy);
            gl.stroke();
            gl.restore();
          }
        }
      }

      gl.save();
      gl.globalAlpha = alpha;
      const slabPts = [];
      for (const f of BOX_FACES) {
        const a = v[f.idx[0]], b = v[f.idx[1]], c = v[f.idx[2]], d = v[f.idx[3]];
        const cross = (b.sx - a.sx) * (c.sy - a.sy) - (b.sy - a.sy) * (c.sx - a.sx);
        if (!f.isTop && cross >= 0) continue;

        gl.beginPath();
        gl.moveTo(a.sx, a.sy);
        gl.lineTo(b.sx, b.sy);
        gl.lineTo(c.sx, c.sy);
        gl.lineTo(d.sx, d.sy);
        gl.closePath();

        if (isSelected) {
          const g = gl.createLinearGradient(a.sx, a.sy, c.sx, c.sy);
          g.addColorStop(0, f.isTop ? "#7dd3fc" : shadeRgb([56, 189, 248], f.light));
          g.addColorStop(1, f.isTop ? "#0ea5e9" : shadeRgb([2, 132, 199], f.light * 0.78));
          gl.fillStyle = g;
        } else if (isHover) {
          const g = gl.createLinearGradient(a.sx, a.sy, c.sx, c.sy);
          g.addColorStop(0, f.isTop ? "#fef08a" : shadeRgb([250, 204, 21], f.light));
          g.addColorStop(1, f.isTop ? "#eab308" : shadeRgb([161, 98, 7], f.light * 0.85));
          gl.fillStyle = g;
        } else if (isMatch && f.isTop) {
          gl.fillStyle = "#38bdf8";
        } else if (f.isTop) {
          // Specular diagonal top gradient catching virtual key light
          const g = gl.createLinearGradient(a.sx, a.sy, c.sx, c.sy);
          g.addColorStop(0, shadeRgb(baseRgb, f.light * 1.12));
          g.addColorStop(1, shadeRgb(baseRgb, f.light * 0.86));
          gl.fillStyle = g;
        } else {
          // Wall ambient occlusion gradient (lit top edge -> darker base)
          const g = gl.createLinearGradient(d.sx, d.sy, a.sx, a.sy);
          g.addColorStop(0, shadeRgb(baseRgb, f.light * 1.04));
          g.addColorStop(1, shadeRgb(baseRgb, f.light * 0.56));
          gl.fillStyle = g;
        }
        gl.fill();

        // Crisp bevel / edge line
        if (isGlass || isSelected || isHover || isMatch || f.isTop) {
          if (isSelected || isHover || isMatch) {
            gl.shadowColor = isSelected ? "#38bdf8" : isHover ? "#fde047" : "#38bdf8";
            gl.shadowBlur = isSelected ? 14 : 9;
          }
          gl.strokeStyle = isSelected
            ? "#f0f9ff"
            : isHover
            ? "#fef9c3"
            : isMatch
            ? "#7dd3fc"
            : (n.anomalies.length && state.cat === "anomalies")
            ? "#fb7185"
            : isGlass
            ? "rgba(125,211,252,0.58)"
            : f.isTop
            ? "rgba(255,255,255,0.22)"
            : "rgba(15,23,42,0.45)";
          gl.lineWidth = isSelected || isHover ? 1.8 : isGlass ? 0.9 : 0.7;
          gl.stroke();
          gl.shadowBlur = 0;
        }
        slabPts.push([[a.sx, a.sy], [b.sx, b.sy], [c.sx, c.sy], [d.sx, d.sy]]);
      }
      if (!dimmed && !isGlass && state.cam.zoom > 0.65) {
        drawTopDetail(n, s.y1 + 0.15);
      }
      gl.restore();

      if (!dimmed && slabPts.length) {
        hitFaces.push({ idx: n.idx, polys: slabPts });
      }

      // Queue hero & active labels
      if (state.showLabels && (isSelected || isHover || (HERO_LABEL_TAGS.has(n.tag) && n.area > 12000 && labelsQueue.length < 10))) {
        const topMid = projectPoint((n.wx0 + n.wx1) * 0.5, s.y1, (n.wz0 + n.wz1) * 0.5);
        if (topMid && topMid.sx > 240 && topMid.sx < width - 80 && topMid.sy > 26 && topMid.sy < height - 56) {
          labelsQueue.push({
            x: topMid.sx,
            y: topMid.sy,
            text: isSelected || isHover ? `<${n.tag.toLowerCase()}> ${Math.round(n.w)}×${Math.round(n.h)}` : `<${n.tag.toLowerCase()}>`,
            accent: isSelected ? "rgba(56,189,248,0.9)" : isHover ? "rgba(253,224,71,0.9)" : "rgba(148,163,255,0.42)",
            strong: isSelected || isHover,
          });
        }
      }
    }

    // Draw queued labels on top of all geometry
    for (const lb of labelsQueue) {
      drawLabelPill(lb.x, lb.y, lb.text, lb.accent, lb.strong);
    }

    drawGizmo();

    // Subtle cinema edge vignette
    const vig = gl.createRadialGradient(width * 0.5, height * 0.5, Math.min(width, height) * 0.36, width * 0.5, height * 0.5, Math.max(width, height) * 0.76);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(2,4,10,0.46)");
    gl.fillStyle = vig;
    gl.fillRect(0, 0, width, height);

    state.renderedFaces = hitFaces;

    // Hover raycast
    if (!state.dragging && state.mouseX >= 0 && state.mouseY >= 0) {
      let hit = -1;
      for (let i = hitFaces.length - 1; i >= 0; i--) {
        const hf = hitFaces[i];
        for (const poly of hf.polys) {
          if (pointInPoly(state.mouseX, state.mouseY, poly)) {
            hit = hf.idx;
            break;
          }
        }
        if (hit >= 0) break;
      }
      if (hit !== state.hoveredIdx) {
        state.hoveredIdx = hit;
        if (hit >= 0) {
          const hn = scene.nodes[hit];
          tooltip.hidden = false;
          tooltip.innerHTML = `<code>&lt;${esc(hn.tag.toLowerCase())}&gt;</code> ${esc(hn.selector.slice(hn.tag.length))}<br>${Math.round(hn.w)}×${Math.round(hn.h)} · depth ${hn.depth} · z:${esc(hn.zIndex)}${hn.text ? `<br><span style="opacity:.78">${esc(hn.text.slice(0, 64))}</span>` : ""}`;
        } else {
          tooltip.hidden = true;
        }
      }
    } else if (state.dragging) {
      tooltip.hidden = true;
    }

    state.raf = requestAnimationFrame(frame);
  }
  state.raf = requestAnimationFrame(frame);

  // Camera presets
  function setPreset(id) {
    state.autoOrbit = false;
    overlay.querySelector("#w3d-orbit")?.classList.remove("active");
    if (id === "iso") { Object.assign(state.target, { yaw: 0.62, pitch: 0.56, zoom: 1.0, panX: 0, panY: -40 }); }
    else if (id === "top") { Object.assign(state.target, { yaw: 0, pitch: 1.48, zoom: 0.92, panX: 0, panY: 0 }); }
    else if (id === "low") { Object.assign(state.target, { yaw: 0.45, pitch: 0.16, zoom: 1.25, panX: 0, panY: 110 }); }
    else if (id === "side") { Object.assign(state.target, { yaw: 1.57, pitch: 0.12, zoom: 1.05, panX: 0, panY: 95 }); }
    else { Object.assign(state.target, { yaw: 0.62, pitch: 0.56, zoom: 1.0, panX: 0, panY: -40 }); }
  }

  // Pointer controls
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    state.dragging = true;
    state.panning = e.button === 2 || e.shiftKey;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    state.dragDist = 0;
  });
  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    state.mouseX = e.clientX - r.left;
    state.mouseY = e.clientY - r.top;
    if (!tooltip.hidden) {
      tooltip.style.left = Math.min(window.innerWidth - 260, e.clientX + 14) + "px";
      tooltip.style.top = Math.min(window.innerHeight - 90, e.clientY + 14) + "px";
    }
    if (!state.dragging) return;
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    state.dragDist += Math.hypot(dx, dy);
    if (state.panning) {
      state.target.panX += dx;
      state.target.panY += dy;
    } else {
      state.target.yaw += dx * 0.0068;
      state.target.pitch = Math.max(0.06, Math.min(1.52, state.target.pitch + dy * 0.0068));
    }
  });
  canvas.addEventListener("pointerup", () => {
    if (state.dragging && state.dragDist < 5 && state.hoveredIdx >= 0) {
      state.selectedIdx = state.hoveredIdx;
      renderInspector(state.selectedIdx);
    }
    state.dragging = false;
  });
  canvas.addEventListener("dblclick", () => {
    if (state.hoveredIdx >= 0) {
      state.selectedIdx = state.hoveredIdx;
      renderInspector(state.selectedIdx);
      flyToNode(scene.nodes[state.hoveredIdx]);
    }
  });
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 0.9 : 1.11;
    state.target.zoom = Math.max(0.32, Math.min(5.0, state.target.zoom * factor));
  }, { passive: false });

  // Toolbar bindings
  overlay.querySelector("#w3d-search").oninput = (e) => { state.search = e.target.value; applySearch(); };
  overlay.querySelector("#w3d-proj").onclick = (e) => {
    state.proj = state.proj === "persp" ? "iso" : "persp";
    e.currentTarget.textContent = state.proj === "persp" ? "Perspective" : "Isometric";
    e.currentTarget.classList.toggle("active", state.proj === "iso");
  };
  overlay.querySelector("#w3d-orbit").onclick = (e) => {
    state.autoOrbit = !state.autoOrbit;
    e.currentTarget.classList.toggle("active", state.autoOrbit);
  };
  overlay.querySelector("#w3d-wave").onclick = (e) => {
    state.wave = !state.wave;
    e.currentTarget.classList.toggle("active", state.wave);
  };
  overlay.querySelector("#w3d-labels").onclick = (e) => {
    state.showLabels = !state.showLabels;
    e.currentTarget.classList.toggle("active", state.showLabels);
  };
  overlay.querySelector("#w3d-hud").onclick = (e) => {
    state.hudHidden = !state.hudHidden;
    overlay.classList.toggle("hud-hidden", state.hudHidden);
    e.currentTarget.classList.toggle("active", state.hudHidden);
  };
  overlay.querySelector("#w3d-rescan").onclick = () => rescan();
  const srcBtn = overlay.querySelector("#w3d-src-btn");
  if (srcBtn) srcBtn.onclick = () => rescan(scanMode === "page" ? "app" : "page");

  overlay.querySelector("#w3d-png").onclick = () => {
    try {
      const out = document.createElement("canvas");
      out.width = canvas.width; out.height = canvas.height;
      const ox = out.getContext("2d");
      ox.drawImage(canvas, 0, 0);
      ox.fillStyle = "rgba(226,232,240,0.88)";
      ox.font = `600 ${Math.round(13 * dpr)}px -apple-system, system-ui, sans-serif`;
      ox.fillText(`Kitsune 3D DOM City · ${getPageTitle()} · ${scene.nodes.length} slabs · depth ${scene.maxDepth}`, 22 * dpr, out.height - 20 * dpr);
      const a = document.createElement("a");
      a.download = `kitsune-3d-dom-${Date.now()}.png`;
      a.href = out.toDataURL("image/png");
      a.click();
      toast("Exported 3D DOM City PNG snapshot!");
    } catch {
      toast("PNG export failed.");
    }
  };

  overlay.querySelector("#w3d-json").onclick = () => {
    const payload = {
      title: getPageTitle(),
      url: getPageSub(),
      capturedAt: new Date().toISOString(),
      stats: { nodes: scene.nodes.length, maxDepth: scene.maxDepth, pageW: scene.pageW, pageH: scene.pageH, anomalies: scene.counts.anomalies },
      slabs: scene.nodes.map(({ el, ...rest }) => rest),
    };
    downloadBlob(JSON.stringify(payload, null, 2), `kitsune-3d-dom-${Date.now()}.json`, "application/json");
    toast("Exported 3D Scene JSON!");
  };

  overlay.querySelectorAll("#w3d-modes [data-mode]").forEach((btn) => {
    btn.onclick = () => {
      state.mode = btn.dataset.mode;
      overlay.querySelectorAll("#w3d-modes [data-mode]").forEach((x) => x.classList.toggle("active", x === btn));
    };
  });
  overlay.querySelectorAll("#w3d-presets [data-preset]").forEach((btn) => {
    btn.onclick = () => setPreset(btn.dataset.preset);
  });

  const sExp = overlay.querySelector("#w3d-s-exp");
  sExp.oninput = () => {
    state.explode = parseFloat(sExp.value);
    overlay.querySelector("#w3d-v-exp").textContent = `${state.explode.toFixed(1)}×`;
  };
  const sSlab = overlay.querySelector("#w3d-s-slab");
  sSlab.oninput = () => {
    state.slabH = parseInt(sSlab.value, 10);
    overlay.querySelector("#w3d-v-slab").textContent = `${state.slabH}px`;
  };
  const sDepth = overlay.querySelector("#w3d-s-depth");
  sDepth.oninput = () => {
    state.maxDepth = parseInt(sDepth.value, 10);
    overlay.querySelector("#w3d-v-depth").textContent = `0–${state.maxDepth}`;
  };

  // Keyboard shortcuts
  function onKey(e) {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) {
      if (e.key === "Escape") e.target.blur();
      return;
    }
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === " ") { e.preventDefault(); state.autoOrbit = !state.autoOrbit; overlay.querySelector("#w3d-orbit")?.classList.toggle("active", state.autoOrbit); }
    else if (e.key === "l" || e.key === "L") { state.showLabels = !state.showLabels; overlay.querySelector("#w3d-labels")?.classList.toggle("active", state.showLabels); }
    else if (e.key === "h" || e.key === "H") { state.hudHidden = !state.hudHidden; overlay.classList.toggle("hud-hidden", state.hudHidden); overlay.querySelector("#w3d-hud")?.classList.toggle("active", state.hudHidden); }
    else if (e.key === "r" || e.key === "R") { setPreset("reset"); }
    else if (e.key === "e" || e.key === "E") { state.explode = Math.min(4, +(state.explode + 0.2).toFixed(1)); sExp.value = state.explode; overlay.querySelector("#w3d-v-exp").textContent = `${state.explode.toFixed(1)}×`; }
    else if (e.key === "q" || e.key === "Q") { state.explode = Math.max(0, +(state.explode - 0.2).toFixed(1)); sExp.value = state.explode; overlay.querySelector("#w3d-v-exp").textContent = `${state.explode.toFixed(1)}×`; }
    else if (["1", "2", "3", "4", "5"].includes(e.key)) {
      const m = ["spectrum", "real", "semantic", "heat", "glass"][+e.key - 1];
      state.mode = m;
      overlay.querySelectorAll("#w3d-modes [data-mode]").forEach((x) => x.classList.toggle("active", x.dataset.mode === m));
    }
    else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") state.target.yaw -= 0.14;
    else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") state.target.yaw += 0.14;
    else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") state.target.pitch = Math.min(1.52, state.target.pitch + 0.1);
    else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") state.target.pitch = Math.max(0.06, state.target.pitch - 0.1);
  }
  window.addEventListener("keydown", onKey, true);

  function close() {
    if (state.closed) return;
    state.closed = true;
    cancelAnimationFrame(state.raf);
    ro.disconnect();
    window.removeEventListener("keydown", onKey, true);
    overlay.remove();
    tooltip.remove();
    if (activeClose === close) activeClose = null;
  }
  activeClose = close;
  overlay.querySelector("#w3d-close").onclick = close;
}
