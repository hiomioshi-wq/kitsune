// Kitsune v2 UI Extras (Wave 2)
// Zero-dependency enhancer providing:
//  - Topbar Back / Forward route history pills
//  - Floating Focus / Pomodoro mini-card with circular SVG progress ring (⌘⇧P)
//  - Searchable Keyboard Shortcuts HUD (⌘⇧/)
//  - Screen Comfort overlay (warmth, brightness, contrast, grayscale e-paper mode)
//  - Non-intrusive Shift+Right-Click Quick Context Menu

const COMFORT_KEY = "kitsune.v2.screenComfort.v1";
const COMFORT_DEFAULTS = { warmth: 0, brightness: 100, contrast: 100, grayscale: false };

const iconSvg = (name) => `<svg class="i" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;

function loadComfort() {
  try {
    return { ...COMFORT_DEFAULTS, ...JSON.parse(localStorage.getItem(COMFORT_KEY) || "{}") };
  } catch {
    return { ...COMFORT_DEFAULTS };
  }
}

let comfort = loadComfort();
let warmthEl = null;

function applyComfort() {
  const r = document.documentElement;
  if (!warmthEl && document.body) {
    warmthEl = document.createElement("div");
    warmthEl.id = "ui-warmth-overlay";
    warmthEl.className = "ui-warmth-overlay";
    warmthEl.setAttribute("aria-hidden", "true");
    document.body.appendChild(warmthEl);
  }
  r.style.setProperty("--ui-warmth-alpha", (Math.max(0, Math.min(45, comfort.warmth)) / 100).toFixed(3));
  const needsFilter = comfort.brightness !== 100 || comfort.contrast !== 100 || comfort.grayscale;
  if (needsFilter) {
    r.dataset.uiFilter = "on";
    r.style.setProperty("--ui-brightness", (comfort.brightness / 100).toFixed(2));
    r.style.setProperty("--ui-contrast", (comfort.contrast / 100).toFixed(2));
    r.style.setProperty("--ui-grayscale", comfort.grayscale ? "1" : "0");
  } else {
    delete r.dataset.uiFilter;
    r.style.removeProperty("--ui-brightness");
    r.style.removeProperty("--ui-contrast");
    r.style.removeProperty("--ui-grayscale");
  }
}

function setComfort(patch) {
  comfort = { ...comfort, ...patch };
  try { localStorage.setItem(COMFORT_KEY, JSON.stringify(comfort)); } catch {}
  applyComfort();
}

function resetComfort() {
  comfort = { ...COMFORT_DEFAULTS };
  try { localStorage.setItem(COMFORT_KEY, JSON.stringify(comfort)); } catch {}
  applyComfort();
}

async function showToast(msg) {
  try { (await import("./util.js")).toast(msg); } catch {}
}

function fmtMMSS(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

/* ---------- 1. Topbar Back / Forward History Pills ---------- */
function mountHistoryPills() {
  const crumbs = document.getElementById("crumbs");
  if (!crumbs || document.getElementById("ui-nav-hist")) return;
  const wrap = document.createElement("div");
  wrap.id = "ui-nav-hist";
  wrap.className = "ui-nav-hist";
  wrap.setAttribute("aria-label", "Page history navigation");
  wrap.innerHTML = `
    <button type="button" id="ui-hist-back" title="Go back" aria-label="Go back">${iconSvg("back")}</button>
    <button type="button" id="ui-hist-fwd" title="Go forward" aria-label="Go forward">${iconSvg("next")}</button>
  `;
  crumbs.insertAdjacentElement("beforebegin", wrap);
  wrap.querySelector("#ui-hist-back").onclick = () => history.back();
  wrap.querySelector("#ui-hist-fwd").onclick = () => history.forward();
}

/* ---------- 2. Floating Focus / Pomodoro Mini-Card ---------- */
let focusCard = null;
let focusCardOpen = false;
let focusSelectedMins = 25;
const RING_R = 56;
const RING_C = 2 * Math.PI * RING_R;

function mountFocusCard() {
  if (focusCard) return focusCard;
  focusCard = document.createElement("aside");
  focusCard.id = "ui-focus-card";
  focusCard.className = "ui-focus-card";
  focusCard.setAttribute("aria-label", "Focus session timer");
  focusCard.innerHTML = `
    <div class="ui-focus-head">
      <strong>${iconSvg("clock")} Focus Studio</strong>
      <button type="button" class="icon-btn" id="ui-fc-close" aria-label="Close focus studio">${iconSvg("x")}</button>
    </div>
    <div class="ui-focus-ring-wrap">
      <svg class="ui-focus-ring" viewBox="0 0 132 132" aria-hidden="true">
        <circle class="ui-focus-ring-bg" cx="66" cy="66" r="${RING_R}"/>
        <circle class="ui-focus-ring-fg" id="ui-fc-ring" cx="66" cy="66" r="${RING_R}" stroke-dasharray="${RING_C.toFixed(2)}" stroke-dashoffset="0"/>
      </svg>
      <div class="ui-focus-time">
        <b id="ui-fc-time">25:00</b>
        <small id="ui-fc-status">Ready</small>
      </div>
    </div>
    <div class="ui-focus-presets">
      <button type="button" data-mins="5">5m</button>
      <button type="button" data-mins="15">15m</button>
      <button type="button" data-mins="25" class="is-active">25m</button>
      <button type="button" data-mins="50">50m</button>
    </div>
    <div class="ui-focus-controls">
      <button type="button" class="btn btn-accent" id="ui-fc-primary">Start</button>
      <button type="button" class="btn" id="ui-fc-stop" hidden>Stop</button>
    </div>
    <div class="ui-focus-meta">
      <span id="ui-fc-sessions">0 sessions</span>
      <span id="ui-fc-total">0 min total</span>
    </div>
  `;
  document.body.appendChild(focusCard);

  focusCard.querySelector("#ui-fc-close").onclick = () => toggleFocusCard(false);
  focusCard.querySelectorAll("[data-mins]").forEach((btn) => {
    btn.onclick = () => {
      focusSelectedMins = Number(btn.dataset.mins);
      focusCard.querySelectorAll("[data-mins]").forEach((b) => b.classList.toggle("is-active", b === btn));
      import("./focus.js").then((F) => {
        if (!F.getFocusState().active) {
          focusCard.querySelector("#ui-fc-time").textContent = fmtMMSS(focusSelectedMins * 60);
        } else {
          F.startFocus(focusSelectedMins);
        }
      }).catch(() => {});
    };
  });

  focusCard.querySelector("#ui-fc-primary").onclick = async () => {
    const F = await import("./focus.js");
    const st = F.getFocusState();
    if (!st.active) F.startFocus(focusSelectedMins);
    else F.toggleFocusPause();
  };
  focusCard.querySelector("#ui-fc-stop").onclick = async () => {
    (await import("./focus.js")).stopFocus();
  };

  import("./focus.js").then((F) => {
    const render = (st) => {
      const timeEl = focusCard.querySelector("#ui-fc-time");
      const statusEl = focusCard.querySelector("#ui-fc-status");
      const ringEl = focusCard.querySelector("#ui-fc-ring");
      const primary = focusCard.querySelector("#ui-fc-primary");
      const stopBtn = focusCard.querySelector("#ui-fc-stop");
      const sessions = focusCard.querySelector("#ui-fc-sessions");
      const total = focusCard.querySelector("#ui-fc-total");

      sessions.textContent = `${st.completedCount} session${st.completedCount === 1 ? "" : "s"}`;
      total.textContent = `${st.totalMinutes} min total`;

      if (st.active) {
        timeEl.textContent = fmtMMSS(st.leftSec);
        statusEl.textContent = st.paused ? "Paused" : "Focusing";
        const pct = st.totalSec ? 1 - st.leftSec / st.totalSec : 0;
        ringEl.style.strokeDashoffset = String((RING_C * (1 - pct)).toFixed(2));
        primary.textContent = st.paused ? "Resume" : "Pause";
        stopBtn.hidden = false;
      } else {
        timeEl.textContent = fmtMMSS(focusSelectedMins * 60);
        statusEl.textContent = "Ready";
        ringEl.style.strokeDashoffset = "0";
        primary.textContent = "Start";
        stopBtn.hidden = true;
      }
    };
    F.onFocusTick(render);
    render(F.getFocusState());
  }).catch(() => {});

  return focusCard;
}

function toggleFocusCard(force) {
  mountFocusCard();
  focusCardOpen = typeof force === "boolean" ? force : !focusCardOpen;
  focusCard.classList.toggle("is-open", focusCardOpen);
}

/* ---------- 3. Searchable Keyboard Shortcuts HUD ---------- */
const KBD_GROUPS = [
  ["UI Studio & Shell", [
    ["Open UI Studio", "⌘⇧."],
    ["Focus / Pomodoro Card", "⌘⇧P"],
    ["Quick Scratchpad", "⌘⇧N"],
    ["Zen Reading Mode", "⌘⇧Z"],
    ["Cycle Atmosphere Preset", "⌘⇧T"],
    ["Collapse Sidebar", "⌘\\"],
    ["Quick Context Menu", "⇧ + Right-Click"],
    ["Searchable Shortcuts HUD", "⌘⇧/"],
  ]],
  ["Navigation", [
    ["Search Everything", "⌘K  /"],
    ["Home / Library / Discover", "1 / 2 / 3"],
    ["Books / Link & Import", "4 / 5"],
    ["Den / Atlas / Comics / Browser", "6 / 7 / 8 / 9"],
    ["Shortcuts List", "?"],
    ["Close Modal / Overlay", "Esc"],
  ]],
  ["Manga Reader", [
    ["Turn Page", "← → / Space"],
    ["All Pages Grid", "T"],
    ["Bookmark / Note / List", "B / K / L"],
    ["Zoom / Magnifier", "Z  + − / M"],
    ["Night Colours / Guided View", "N / G"],
    ["Auto-turn / Fullscreen", "A / F"],
  ]],
  ["Book Reader", [
    ["Go to % / Contents / X-Ray", "G / T / X"],
    ["Search Inside Book", "/"],
    ["Read Aloud / Soundscape", "R / M"],
    ["Reading Ruler / Auto-scroll", "L / A"],
    ["Define / Quote Card", "D / Q"],
  ]],
];

let kbdBackdrop = null;
let kbdOpen = false;

function renderKbdList(filter = "") {
  const body = kbdBackdrop?.querySelector("#ui-kbd-body");
  if (!body) return;
  const q = filter.trim().toLowerCase();
  const html = KBD_GROUPS.map(([title, rows]) => {
    const matched = q ? rows.filter(([d, k]) => d.toLowerCase().includes(q) || k.toLowerCase().includes(q) || title.toLowerCase().includes(q)) : rows;
    if (!matched.length) return "";
    return `<div class="ui-kbd-group"><h3>${title}</h3>${matched.map(([d, k]) => `<div class="ui-kbd-row"><span>${d}</span><kbd>${k}</kbd></div>`).join("")}</div>`;
  }).join("");
  body.innerHTML = html || `<p class="muted" style="grid-column:1/-1;text-align:center;padding:24px 0">No shortcuts match "${filter.replace(/[<>&"]/g, "")}".</p>`;
}

function mountKbdHud() {
  if (kbdBackdrop) return;
  kbdBackdrop = document.createElement("div");
  kbdBackdrop.className = "ui-kbd-backdrop";
  kbdBackdrop.innerHTML = `
    <div class="ui-kbd-dialog" role="dialog" aria-modal="true" aria-label="Searchable keyboard shortcuts">
      <div class="ui-kbd-head">
        ${iconSvg("search")}
        <input type="text" class="ui-kbd-search" id="ui-kbd-search" placeholder="Filter keyboard shortcuts…">
        <button type="button" class="icon-btn" id="ui-kbd-close" aria-label="Close shortcuts">${iconSvg("x")}</button>
      </div>
      <div class="ui-kbd-body" id="ui-kbd-body"></div>
    </div>
  `;
  document.body.appendChild(kbdBackdrop);
  kbdBackdrop.onclick = (e) => { if (e.target === kbdBackdrop) toggleKbdHud(false); };
  kbdBackdrop.querySelector("#ui-kbd-close").onclick = () => toggleKbdHud(false);
  kbdBackdrop.querySelector("#ui-kbd-search").oninput = (e) => renderKbdList(e.target.value);
  renderKbdList();
}

function toggleKbdHud(force) {
  mountKbdHud();
  kbdOpen = typeof force === "boolean" ? force : !kbdOpen;
  kbdBackdrop.classList.toggle("is-open", kbdOpen);
  if (kbdOpen) {
    const inp = kbdBackdrop.querySelector("#ui-kbd-search");
    inp.value = "";
    renderKbdList("");
    setTimeout(() => inp.focus(), 40);
  }
}

/* ---------- 4. Shift+Right-Click Quick Context Menu ---------- */
let ctxMenu = null;
function mountContextMenu() {
  if (ctxMenu) return ctxMenu;
  ctxMenu = document.createElement("div");
  ctxMenu.className = "ui-ctx-menu";
  ctxMenu.setAttribute("role", "menu");
  const items = [
    ["Back", "←", () => history.back()],
    ["Forward", "→", () => history.forward()],
    ["Copy page link", "", async () => {
      try { await navigator.clipboard.writeText(location.href); showToast("Page link copied!"); } catch {}
    }],
    null,
    ["Search everything", "⌘K", async () => (await import("./palette.js")).openPalette()],
    ["UI Studio", "⌘⇧.", () => window.KitsuneUIStudio?.open()],
    ["Focus Studio", "⌘⇧P", () => toggleFocusCard()],
    ["Quick Scratchpad", "⌘⇧N", () => window.KitsuneUIStudio?.toggleScratchpad()],
    ["Keyboard Shortcuts", "⌘⇧/", () => toggleKbdHud(true)],
    null,
    ["Cycle Atmosphere", "⌘⇧T", () => window.KitsuneUIStudio?.cyclePreset()],
    ["Zen Mode", "⌘⇧Z", () => window.KitsuneUIStudio?.toggleZen()],
    ["Scroll to top", "", () => window.scrollTo({ top: 0, behavior: "smooth" })],
  ];
  ctxMenu.innerHTML = items.map((it, idx) =>
    it ? `<button type="button" data-idx="${idx}" role="menuitem"><span>${it[0]}</span>${it[1] ? `<kbd>${it[1]}</kbd>` : ""}</button>` : `<div class="ui-ctx-sep"></div>`
  ).join("");
  document.body.appendChild(ctxMenu);
  ctxMenu.onclick = (e) => {
    const btn = e.target.closest("[data-idx]");
    if (!btn) return;
    ctxMenu.classList.remove("is-open");
    items[Number(btn.dataset.idx)]?.[2]?.();
  };

  window.addEventListener("contextmenu", (e) => {
    if (!e.shiftKey) return;
    e.preventDefault();
    const x = Math.min(e.clientX, window.innerWidth - 224);
    const y = Math.min(e.clientY, window.innerHeight - 360);
    ctxMenu.style.left = `${Math.max(8, x)}px`;
    ctxMenu.style.top = `${Math.max(8, y)}px`;
    ctxMenu.classList.add("is-open");
  });
  window.addEventListener("click", () => ctxMenu.classList.remove("is-open"));
  window.addEventListener("scroll", () => ctxMenu.classList.remove("is-open"), { passive: true });
  return ctxMenu;
}

/* ---------- 5. Inject Focus Studio + Shortcuts button into Dock ---------- */
function enhanceDock() {
  const dock = document.getElementById("ui-dock");
  if (!dock || document.getElementById("ui-dock-kbd")) return;
  const sep = dock.querySelector(".ui-dock-sep");
  if (sep) {
    const btn = document.createElement("button");
    btn.id = "ui-dock-kbd";
    btn.type = "button";
    btn.className = "ui-dock-btn";
    btn.dataset.tip = "Shortcuts (⌘⇧/)";
    btn.setAttribute("aria-label", "Keyboard shortcuts");
    btn.innerHTML = `<span style="font:700 13px/1 var(--f-mono)">?</span>`;
    btn.onclick = () => toggleKbdHud();
    sep.insertAdjacentElement("beforebegin", btn);
  }
  // Right-click on the Focus dock button opens the full Focus Studio ring card
  document.getElementById("ui-dock-focus")?.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    toggleFocusCard();
  });
}

/* ---------- 6. Shortcuts ---------- */
function wireExtrasShortcuts() {
  window.addEventListener("keydown", (e) => {
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.shiftKey) {
      const k = e.key.toLowerCase();
      if (k === "p") { e.preventDefault(); toggleFocusCard(); return; }
      if (k === "/" || k === "?" || e.code === "Slash") { e.preventDefault(); toggleKbdHud(); return; }
    }
    if (e.key === "Escape") {
      if (ctxMenu?.classList.contains("is-open")) { ctxMenu.classList.remove("is-open"); return; }
      if (kbdOpen) { e.preventDefault(); toggleKbdHud(false); return; }
      if (focusCardOpen) { e.preventDefault(); toggleFocusCard(false); return; }
    }
  });
}

function init() {
  applyComfort();
  mountHistoryPills();
  mountContextMenu();
  enhanceDock();
  wireExtrasShortcuts();

  window.KitsuneUIExtras = {
    toggleFocusCard,
    toggleKbdHud,
    getComfort: () => ({ ...comfort }),
    setComfort,
    resetComfort,
  };
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
