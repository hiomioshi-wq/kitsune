// Kitsune OS Quick-Switcher Dock — zero-dependency floating app launcher
// Works inside any standalone Kitsune spinoff with isolated Shadow DOM styling.
// Trigger: click the compact bottom-left fox pill, or press Alt+O anywhere.
(() => {
  if (window.__kitsuneOsDockMounted) return;
  window.__kitsuneOsDockMounted = true;

  const APPS = [
    { name: "Main Kitsune", path: "/", icon: "🦊", tag: "Core", desc: "Full library, manga/book reader, search, world & settings" },
    { name: "Kitsune OS Hub", path: "/hub/", icon: "⛩️", tag: "Launcher", desc: "Unified command dashboard with live cross-app telemetry" },
    { name: "Folio Reader", path: "/reader/", icon: "📖", tag: "Read", desc: "Standalone deep book & manga reader with X-Ray & loupe" },
    { name: "Kitsune Browser", path: "/browser/", icon: "🌐", tag: "Web", desc: "Arc-inspired tabbed workspace, search & 320+ APIs" },
    { name: "Kitsune Chat", path: "/chat/", icon: "💬", tag: "AI", desc: "Local omni-AI workbench with 113+ browser neural models" },
    { name: "Kitsune Observatory", path: "/observatory/", icon: "星", tag: "Explore", desc: "Celestial dome: 12 constellations, meteors & star-harp" },
    { name: "Kitsune Quest", path: "/rpg/", icon: "剣", tag: "Game", desc: "Spirit-realm action JRPG across 8 realms & Eclipse Pagoda" },
    { name: "Madison VN", path: "/madison-vn/", icon: "🎭", tag: "Story", desc: "MADISON: DEAD AIR — 4-act horror VN, 12 endings, 24 clues" },
    { name: "Serpent 3D", path: "/snake3d/", icon: "巳", tag: "Game", desc: "Volumetric 3D shrine snake with 25 skins & 4 biomes" },
    { name: "Kitsune Tarot", path: "/tarot/", icon: "占", tag: "Oracle", desc: "22 shrine Major Arcana, 3D flips, spreads & journal" },
    { name: "Kitsune Arcade", path: "/arcade/", icon: "🎮", tag: "Game", desc: "8 playable canvas, puzzle & literary word cabinets" },
    { name: "Kitsune Garden", path: "/garden/", icon: "庭", tag: "Zen", desc: "Interactive Karesansui rock garden & sand raking" },
    { name: "Kitsune Studio", path: "/studio/", icon: "✍️", tag: "Write", desc: "Distraction-free Markdown writing desk & drafts" },
    { name: "Soundscape", path: "/ambient/", icon: "🌧️", tag: "Audio", desc: "6-layer ambient mixer, Pomodoro orb & breathing" },
    { name: "Kitsune Radio", path: "/radio/", icon: "📻", tag: "Audio", desc: "Live global Lo-Fi, Jazz, Ambient & Tokyo vinyl deck" },
    { name: "Kitsune Canvas", path: "/canvas/", icon: "🖌️", tag: "Create", desc: "Freehand calligraphy ink & bezier mind-map board" },
    { name: "Kitsune Planner", path: "/planner/", icon: "暦", tag: "Plan", desc: "Daily rituals, Kanban board & 28-day habit heatmap" },
    { name: "Kitsune Cinema", path: "/cinema/", icon: "🎬", tag: "Watch", desc: "Public-domain classic film theater via Internet Archive" },
    { name: "Kitsune Economy", path: "/economy/", icon: "🪙", tag: "Sim", desc: "Simulated Koban exchange, sparklines & shrine vault" },
    { name: "Kitsune Hanabi", path: "/hanabi/", icon: "🎆", tag: "Festival", desc: "Interactive fireworks festival sky sandbox" },
    { name: "Kitsune Koto", path: "/koto/", icon: "琴", tag: "Audio", desc: "Traditional koto plucked-string instrument studio" },
    { name: "Kitsune Origami", path: "/origami/", icon: "紙", tag: "Create", desc: "Step-by-step interactive paper folding studio" },
    { name: "Kitsune Teahouse", path: "/teahouse/", icon: "茶", tag: "Zen", desc: "Cozy shrine teahouse & tea brewing ritual" },
    { name: "Classic Kitsune v1", path: "/v1/", icon: "旧", tag: "Legacy", desc: "Preserved original Classic v1 Kitsune shell" },
  ];

  const curPath = location.pathname.replace(/index\.html$/i, "");
  const isCurrent = (p) => (p === "/" ? curPath === "/" || curPath === "" : curPath.startsWith(p));

  const host = document.createElement("div");
  host.id = "kitsune-os-dock-host";
  host.style.cssText = "all:initial;position:fixed;left:0;bottom:0;z-index:2147483000;pointer-events:none;";
  const shadow = host.attachShadow({ mode: "open" });

  shadow.innerHTML = `
    <style>
      :host { all: initial; font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif; }
      * { box-sizing: border-box; }
      .pill {
        position: fixed;
        left: 14px;
        bottom: 14px;
        pointer-events: auto;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        height: 36px;
        padding: 0 12px 0 10px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(14, 16, 26, 0.78);
        color: #f4f3f0;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.01em;
        cursor: pointer;
        backdrop-filter: blur(12px) saturate(140%);
        -webkit-backdrop-filter: blur(12px) saturate(140%);
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.36);
        transition: transform 0.15s ease, background 0.15s ease, border-color 0.15s ease, opacity 0.15s ease;
        opacity: 0.86;
      }
      .pill:hover, .pill:focus-visible {
        opacity: 1;
        transform: translateY(-1px);
        background: rgba(20, 23, 38, 0.94);
        border-color: rgba(245, 166, 35, 0.55);
        outline: none;
      }
      .pill kbd {
        font: 600 10px/1 ui-monospace, SFMono-Regular, Menlo, monospace;
        color: rgba(244, 243, 240, 0.65);
        padding: 3px 5px;
        border-radius: 5px;
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(255, 255, 255, 0.06);
      }
      .backdrop {
        position: fixed;
        inset: 0;
        pointer-events: auto;
        background: rgba(6, 8, 16, 0.62);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
      }
      .backdrop[hidden] { display: none; }
      .panel {
        width: min(680px, 100%);
        max-height: min(82vh, 640px);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        border-radius: 20px;
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: linear-gradient(160deg, rgba(18, 21, 34, 0.98), rgba(11, 13, 22, 0.99));
        color: #f4f3f0;
        box-shadow: 0 30px 90px rgba(0, 0, 0, 0.65);
      }
      .head {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 14px 16px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.09);
      }
      .head input {
        flex: 1;
        min-width: 0;
        border: 0;
        background: transparent;
        color: #f4f3f0;
        font: 500 14.5px/1.3 inherit;
        outline: none;
      }
      .head input::placeholder { color: rgba(244, 243, 240, 0.45); }
      .close {
        width: 30px;
        height: 30px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(255, 255, 255, 0.05);
        color: #f4f3f0;
        cursor: pointer;
        font-size: 14px;
      }
      .close:hover { background: rgba(255, 255, 255, 0.12); }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(195px, 1fr));
        gap: 8px;
        padding: 12px 14px 14px;
        overflow-y: auto;
      }
      .card {
        display: flex;
        flex-direction: column;
        gap: 5px;
        padding: 11px 12px;
        border-radius: 13px;
        text-decoration: none;
        color: inherit;
        border: 1px solid rgba(255, 255, 255, 0.08);
        background: rgba(255, 255, 255, 0.03);
        transition: background 0.12s ease, border-color 0.12s ease, transform 0.12s ease;
      }
      .card:hover, .card.active {
        background: rgba(245, 166, 35, 0.12);
        border-color: rgba(245, 166, 35, 0.45);
        transform: translateY(-1px);
      }
      .card.current {
        border-color: rgba(52, 211, 153, 0.45);
        background: rgba(52, 211, 153, 0.08);
      }
      .card-top {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .ico { font-size: 16px; width: 22px; text-align: center; }
      .title { font-size: 13px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .tag {
        margin-left: auto;
        font-size: 10px;
        font-weight: 700;
        padding: 2px 6px;
        border-radius: 999px;
        color: rgba(244, 243, 240, 0.72);
        background: rgba(255, 255, 255, 0.07);
      }
      .card.current .tag { color: #6ee7b7; background: rgba(52, 211, 153, 0.16); }
      .desc { font-size: 11.5px; line-height: 1.38; color: rgba(244, 243, 240, 0.62); }
      .foot {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 9px 16px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        font-size: 11px;
        color: rgba(244, 243, 240, 0.52);
      }
      .empty { grid-column: 1 / -1; text-align: center; padding: 28px 12px; color: rgba(244, 243, 240, 0.55); font-size: 13px; }
      @media (max-width: 520px) {
        .pill kbd { display: none; }
        .pill { left: 10px; bottom: 10px; height: 34px; padding: 0 10px; }
        .grid { grid-template-columns: 1fr; }
      }
      @media print {
        :host { display: none !important; }
      }
    </style>
    <button class="pill" type="button" id="pill" aria-label="Switch Kitsune OS app (Alt+O)" title="Kitsune OS Switcher (Alt+O)">
      <span aria-hidden="true">🦊</span>
      <span>Apps</span>
      <kbd>⌥O</kbd>
    </button>
    <div class="backdrop" id="backdrop" hidden>
      <div class="panel" role="dialog" aria-modal="true" aria-label="Kitsune OS App Switcher">
        <div class="head">
          <span aria-hidden="true">🦊</span>
          <input id="q" type="search" placeholder="Jump to any of 24 Kitsune apps…" autocomplete="off" spellcheck="false" />
          <button class="close" type="button" id="close" aria-label="Close app switcher">✕</button>
        </div>
        <div class="grid" id="grid"></div>
        <div class="foot">
          <span id="meta">↑↓ Navigate · ↵ Open · Esc Close</span>
          <span>Kitsune OS · Alt+O</span>
        </div>
      </div>
    </div>
  `;

  const pill = shadow.getElementById("pill");
  const backdrop = shadow.getElementById("backdrop");
  const input = shadow.getElementById("q");
  const grid = shadow.getElementById("grid");
  const closeBtn = shadow.getElementById("close");
  const metaEl = shadow.getElementById("meta");

  function readTelemetry() {
    const parts = [];
    try {
      const k = Number(localStorage.getItem("kitsuneArcade.koban") || "0") || 0;
      if (k > 0) parts.push(`🪙 ${k.toLocaleString()} Koban`);
    } catch {}
    try {
      const obs = JSON.parse(localStorage.getItem("kitsuneObservatory.state.v1") || "null");
      const n = obs && obs.discovered ? Object.keys(obs.discovered).length : 0;
      if (n > 0) parts.push(`✦ ${n}/12 Stars`);
    } catch {}
    try {
      const vn = JSON.parse(localStorage.getItem("madison_deadair_meta_v1") || "null");
      const e = vn && Array.isArray(vn.endings) ? vn.endings.length : 0;
      if (e > 0) parts.push(`🎭 ${e}/12 Endings`);
    } catch {}
    return parts.length ? parts.join(" · ") : "↑↓ Navigate · ↵ Open · Esc Close";
  }

  let filtered = APPS;
  let activeIdx = 0;
  let lastFocus = null;

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function render() {
    const q = input.value.trim().toLowerCase();
    filtered = APPS.filter((a) => !q || `${a.name} ${a.tag} ${a.desc} ${a.path}`.toLowerCase().includes(q));
    if (activeIdx >= filtered.length) activeIdx = Math.max(0, filtered.length - 1);
    if (!filtered.length) {
      grid.innerHTML = `<div class="empty">No apps match “${esc(input.value)}”.</div>`;
      return;
    }
    grid.innerHTML = filtered.map((a, i) => {
      const cur = isCurrent(a.path);
      return `
        <a class="card${i === activeIdx ? " active" : ""}${cur ? " current" : ""}" href="${a.path}" data-i="${i}">
          <div class="card-top">
            <span class="ico" aria-hidden="true">${a.icon}</span>
            <span class="title">${esc(a.name)}</span>
            <span class="tag">${cur ? "Here" : esc(a.tag)}</span>
          </div>
          <div class="desc">${esc(a.desc)}</div>
        </a>
      `;
    }).join("");
    grid.querySelector(".card.active")?.scrollIntoView({ block: "nearest" });
  }

  function open() {
    lastFocus = document.activeElement;
    backdrop.hidden = false;
    input.value = "";
    if (metaEl) metaEl.textContent = readTelemetry();
    activeIdx = Math.max(0, APPS.findIndex((a) => isCurrent(a.path)));
    render();
    setTimeout(() => input.focus(), 0);
  }

  function close() {
    backdrop.hidden = true;
    if (lastFocus && typeof lastFocus.focus === "function" && lastFocus !== document.body) {
      try { lastFocus.focus(); } catch {}
    } else {
      try { pill.focus(); } catch {}
    }
    lastFocus = null;
  }

  pill.addEventListener("click", open);
  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", (e) => { if (e.target === backdrop) close(); });
  input.addEventListener("input", () => { activeIdx = 0; render(); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); e.stopPropagation(); activeIdx = Math.min(filtered.length - 1, activeIdx + 1); render(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); activeIdx = Math.max(0, activeIdx - 1); render(); }
    else if (e.key === "Enter" && filtered[activeIdx]) { e.preventDefault(); e.stopPropagation(); location.href = filtered[activeIdx].path; }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
    else if (!e.altKey && !e.ctrlKey && !e.metaKey) { e.stopPropagation(); }
  });

  window.addEventListener("keydown", (e) => {
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === "o") {
      e.preventDefault();
      if (backdrop.hidden) open();
      else close();
    } else if (e.key === "Escape" && !backdrop.hidden) {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  });

  const mount = () => {
    if (!document.getElementById("kitsune-os-dock-host")) document.body.appendChild(host);
  };
  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount, { once: true });
})();
