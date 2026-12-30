// Kitsune v2 UI Studio & Floating Command Dock
// Zero-dependency enhancer providing:
//  - Appearance & UI Studio slide-over drawer (presets, accents, radius, scale, fonts, density, card style, blur, sidebar side, motion)
//  - Floating Command Dock (Search, Studio, Focus Timer live badge, Soundscapes equalizer, Zen Mode, Scratchpad, Scroll-to-Top, Collapse)
//  - Quick Scratchpad floating note card (auto-saved, word count, timestamp, copy, export .md, inline clear confirm)
//  - Pinned Quick-Jump Ribbon under the topbar (customizable route pins)
//  - Top scroll/reading progress hairline
//  - Live Topbar HUD pill (clock + online/offline dot + focus timer status)
//  - Zen reading mode + keyboard shortcuts (⌘⇧. Studio, ⌘⇧Z Zen, ⌘⇧N Scratchpad, ⌘⇧T Cycle theme)

const PREFS_KEY = "kitsune.v2.uiPrefs.v1";
const NOTE_KEY = "kitsune.v2.scratchpad.v1";
const DOCK_COLLAPSED_KEY = "kitsune.v2.dockCollapsed";

const DEFAULTS = {
  preset: "default",      // default | oled | sepia | dusk | matcha
  accent: "",             // "" (theme default) or hex
  radius: 14,             // 6..24
  scale: 100,             // 88..115
  font: "inter",          // jakarta | inter | serif | atkinson | lexend | mono
  density: "comfortable", // compact | comfortable | spacious
  card: "glass",          // glass | editorial | elevated | flat
  blur: "subtle",         // off | subtle | rich
  side: "left",           // left | right
  motion: "full",         // full | reduce
  progress: true,
  dock: true,
  dockPos: "right",       // right | center
  ribbon: true,
  pins: ["home", "library", "books", "manga", "web", "world", "stats", "notebook", "ai"],
};

const ACCENT_SWATCHES = [
  ["Amber", ""],
  ["Crimson", "#e11d48"],
  ["Sakura", "#ec4899"],
  ["Jade", "#10b981"],
  ["Teal", "#0ea5e9"],
  ["Indigo", "#6366f1"],
  ["Violet", "#8b5cf6"],
  ["Copper", "#c2410c"],
];

const ROUTE_CATALOG = [
  ["home", "Home", "home"],
  ["library", "Library", "shelf"],
  ["books", "Books", "book"],
  ["manga", "Manga", "pages"],
  ["comics", "Comics", "comics"],
  ["web", "Browser", "browser"],
  ["world", "World", "atlas"],
  ["hub", "Tools", "grid"],
  ["discover", "Discover", "compass"],
  ["stats", "Stats", "chart"],
  ["notebook", "Notebook", "highlight"],
  ["ai", "AI Helper", "spark"],
  ["write", "Write", "edit"],
  ["create", "Creator", "edit"],
  ["collectibles", "Vault", "gem"],
  ["feeds", "Feeds", "list"],
  ["wiki", "Wikis", "globe"],
  ["link", "Import", "link"],
  ["settings", "Settings", "gear"],
];

const iconSvg = (name) => `<svg class="i" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function loadPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
    return {
      ...DEFAULTS,
      ...raw,
      pins: Array.isArray(raw.pins) && raw.pins.length ? raw.pins : [...DEFAULTS.pins],
    };
  } catch {
    return { ...DEFAULTS, pins: [...DEFAULTS.pins] };
  }
}

let prefs = loadPrefs();
let studioOpen = false;
let scratchOpen = false;
let confirmClear = false;
let confirmTimer = 0;

function savePrefs() {
  try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch {}
}

function applyPrefs() {
  const r = document.documentElement;
  if (prefs.preset && prefs.preset !== "default") {
    r.dataset.uiPreset = prefs.preset;
    if (prefs.preset === "oled" || prefs.preset === "dusk") r.dataset.theme = "dark";
    else if (prefs.preset === "sepia" || prefs.preset === "matcha") r.dataset.theme = "light";
  } else {
    delete r.dataset.uiPreset;
  }

  if (prefs.accent) {
    r.dataset.uiAccent = "custom";
    r.style.setProperty("--ui-accent-val", prefs.accent);
  } else {
    delete r.dataset.uiAccent;
    r.style.removeProperty("--ui-accent-val");
  }

  r.dataset.uiRadius = "1";
  r.style.setProperty("--ui-radius-val", `${prefs.radius}px`);

  r.dataset.uiScale = "1";
  r.style.setProperty("--ui-scale-val", String((prefs.scale || 100) / 100));

  if (prefs.font && prefs.font !== "inter") r.dataset.uiFont = prefs.font;
  else delete r.dataset.uiFont;

  r.dataset.uiDensity = prefs.density || "comfortable";
  r.dataset.uiCard = prefs.card || "glass";
  r.dataset.uiBlur = prefs.blur || "subtle";
  r.dataset.uiSide = prefs.side || "left";
  r.dataset.uiMotion = prefs.motion || "full";
  r.dataset.uiProgress = prefs.progress ? "on" : "off";
  r.dataset.uiDock = prefs.dock ? "on" : "off";
  r.dataset.uiDockPos = prefs.dockPos || "right";
  r.dataset.uiRibbon = prefs.ribbon ? "on" : "off";
}

const inlineTargets = new Set();

function syncAllControls() {
  if (studioOpen) renderStudioControls();
  for (const el of inlineTargets) {
    if (el.isConnected) renderStudioControls(el);
    else inlineTargets.delete(el);
  }
}

function updatePref(key, value) {
  prefs[key] = value;
  savePrefs();
  applyPrefs();
  if (key === "pins") renderRibbon();
  syncAllControls();
}

function resetPrefs() {
  prefs = { ...DEFAULTS, pins: [...DEFAULTS.pins] };
  savePrefs();
  applyPrefs();
  renderRibbon();
  syncAllControls();
  showQuickToast("UI Studio reset to defaults");
}

async function showQuickToast(msg) {
  try {
    const { toast } = await import("./util.js");
    toast(msg);
  } catch {}
}

function fmtClock() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function fmtMMSS(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

/* ---------- 1. Top Scroll Progress Hairline ---------- */
function mountProgressBar() {
  if (document.getElementById("ui-progress-track")) return;
  const track = document.createElement("div");
  track.id = "ui-progress-track";
  track.className = "ui-progress-track";
  track.innerHTML = `<div class="ui-progress-bar"></div>`;
  document.body.appendChild(track);

  let raf = 0;
  const update = () => {
    raf = 0;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const p = h > 20 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    track.style.setProperty("--ui-scroll-p", p.toFixed(4));
    track.classList.toggle("is-visible", p > 0.01);
    const topBtn = document.getElementById("ui-dock-top");
    if (topBtn) topBtn.classList.toggle("is-shown", window.scrollY > 280);
  };
  window.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  window.addEventListener("resize", () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  window.addEventListener("hashchange", () => setTimeout(update, 180));
  update();
}

/* ---------- 2. Zen Mode ---------- */
function toggleZen(force) {
  const on = typeof force === "boolean" ? force : !document.documentElement.classList.contains("ui-zen-mode");
  document.documentElement.classList.toggle("ui-zen-mode", on);
  document.getElementById("ui-dock-zen")?.classList.toggle("is-active", on);
  showQuickToast(on ? "Zen Mode on — press ⌘⇧Z or Esc to exit" : "Zen Mode off");
}

function mountZenExit() {
  if (document.getElementById("ui-zen-exit")) return;
  const btn = document.createElement("button");
  btn.id = "ui-zen-exit";
  btn.type = "button";
  btn.className = "ui-zen-exit";
  btn.innerHTML = `${iconSvg("x")}<span>Exit Zen Mode</span>`;
  btn.onclick = () => toggleZen(false);
  document.body.appendChild(btn);
}

/* ---------- 3. Topbar Live HUD Pill ---------- */
let hudEl = null;
function mountTopbarHud() {
  const right = document.querySelector(".topbar-right");
  if (!right || document.getElementById("ui-hud-pill")) return;
  hudEl = document.createElement("button");
  hudEl.id = "ui-hud-pill";
  hudEl.type = "button";
  hudEl.className = "ui-hud-pill";
  hudEl.title = "Open UI Studio (⌘⇧.)";
  hudEl.innerHTML = `<span class="ui-hud-dot" id="ui-hud-dot"></span><span class="ui-hud-clock" id="ui-hud-clock">${fmtClock()}</span>`;
  hudEl.onclick = () => toggleStudio(true);
  right.prepend(hudEl);

  const syncOnline = () => {
    const dot = document.getElementById("ui-hud-dot");
    if (dot) dot.classList.toggle("is-offline", !navigator.onLine);
  };
  syncOnline();
  window.addEventListener("online", syncOnline);
  window.addEventListener("offline", syncOnline);

  setInterval(() => {
    if (document.hidden || hudEl?.classList.contains("is-focus")) return;
    const c = document.getElementById("ui-hud-clock");
    if (c) c.textContent = fmtClock();
  }, 15000);
}

/* ---------- 4. Pinned Quick-Jump Ribbon ---------- */
let ribbonEl = null;
function renderRibbon() {
  if (!ribbonEl) {
    const topbar = document.querySelector(".topbar");
    if (!topbar) return;
    ribbonEl = document.createElement("nav");
    ribbonEl.id = "ui-ribbon";
    ribbonEl.className = "ui-ribbon";
    ribbonEl.setAttribute("aria-label", "Pinned quick jump");
    topbar.insertAdjacentElement("afterend", ribbonEl);
  }
  const cur = (location.hash.slice(1).split("?")[0]).split("/")[0] || "home";
  const byId = new Map(ROUTE_CATALOG.map((x) => [x[0], x]));
  const items = prefs.pins.map((id) => byId.get(id)).filter(Boolean);
  ribbonEl.innerHTML = `
    <span class="ui-ribbon-label">Pins</span>
    ${items.map(([id, label, ico]) => `
      <a href="#${id}" class="ui-ribbon-chip${cur === id ? " is-active" : ""}">
        ${iconSvg(ico)}<span>${esc(label)}</span>
      </a>
    `).join("")}
    <button type="button" class="ui-ribbon-edit" id="ui-ribbon-edit">+ Customize</button>
  `;
  ribbonEl.querySelector("#ui-ribbon-edit")?.addEventListener("click", () => {
    toggleStudio(true);
    setTimeout(() => {
      document.getElementById("ui-st-pins-section")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 180);
  });
}

/* ---------- 5. Floating Command Dock ---------- */
function mountDock() {
  if (document.getElementById("ui-dock")) return;
  const dock = document.createElement("div");
  dock.id = "ui-dock";
  dock.className = "ui-dock";
  dock.setAttribute("role", "toolbar");
  dock.setAttribute("aria-label", "Quick command dock");
  dock.innerHTML = `
    <button type="button" class="ui-dock-btn" id="ui-dock-search" data-tip="Search (⌘K)" aria-label="Search everything">${iconSvg("search")}</button>
    <button type="button" class="ui-dock-btn" id="ui-dock-studio" data-tip="UI Studio (⌘⇧.)" aria-label="Open UI Studio">${iconSvg("sliders")}</button>
    <button type="button" class="ui-dock-btn" id="ui-dock-note" data-tip="Scratchpad (⌘⇧N)" aria-label="Toggle quick scratchpad">${iconSvg("edit")}</button>
    <button type="button" class="ui-dock-btn" id="ui-dock-focus" data-tip="Focus timer (25m)" aria-label="Start or pause focus timer">${iconSvg("clock")}<span class="ui-dock-timer-label" id="ui-dock-timer-label" hidden></span></button>
    <button type="button" class="ui-dock-btn" id="ui-dock-sound" data-tip="Soundscapes" aria-label="Reading soundscapes">${iconSvg("headphones")}</button>
    <button type="button" class="ui-dock-btn" id="ui-dock-zen" data-tip="Zen Mode (⌘⇧Z)" aria-label="Toggle Zen reading mode">${iconSvg("expand")}</button>
    <button type="button" class="ui-dock-btn ui-dock-top" id="ui-dock-top" data-tip="Back to top" aria-label="Scroll to top" style="transform:rotate(-90deg)">${iconSvg("next")}</button>
    <span class="ui-dock-sep" aria-hidden="true"></span>
    <button type="button" class="ui-dock-btn ui-dock-toggle" id="ui-dock-toggle" data-tip="Collapse dock" aria-label="Collapse quick dock">${iconSvg("more")}</button>
  `;
  document.body.appendChild(dock);

  try {
    if (localStorage.getItem(DOCK_COLLAPSED_KEY) === "1") dock.classList.add("is-collapsed");
  } catch {}

  dock.querySelector("#ui-dock-search").onclick = async () => {
    try { (await import("./palette.js")).openPalette(); } catch {}
  };
  dock.querySelector("#ui-dock-studio").onclick = () => toggleStudio();
  dock.querySelector("#ui-dock-note").onclick = () => toggleScratchpad();
  dock.querySelector("#ui-dock-zen").onclick = () => toggleZen();
  dock.querySelector("#ui-dock-top").onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
  dock.querySelector("#ui-dock-toggle").onclick = () => {
    const collapsed = dock.classList.toggle("is-collapsed");
    dock.querySelector("#ui-dock-toggle").dataset.tip = collapsed ? "Expand dock" : "Collapse dock";
    try { localStorage.setItem(DOCK_COLLAPSED_KEY, collapsed ? "1" : "0"); } catch {}
  };

  dock.querySelector("#ui-dock-focus").onclick = async (e) => {
    try {
      const F = await import("./focus.js");
      const st = F.getFocusState();
      if (e.shiftKey && st.active) F.stopFocus();
      else if (st.active) F.toggleFocusPause();
      else F.startFocus(25);
    } catch {}
  };

  dock.querySelector("#ui-dock-sound").onclick = async (e) => {
    const btn = e.currentTarget;
    try {
      const [{ SOUNDSCAPES, playSoundscape, currentSoundscape, openMoodMixer }, { menu }] = await Promise.all([
        import("./ambience.js"),
        import("./util.js"),
      ]);
      const cur = currentSoundscape();
      menu(btn, [
        ...SOUNDSCAPES.map(([id, label, glyph]) => ({
          label: `${glyph} ${label}${cur === id ? " ✓" : ""}`,
          run: () => {
            playSoundscape(id);
            syncSoundBtn(id);
            showQuickToast(id ? `Soundscape: ${label}` : "Soundscape off");
          },
        })),
        { label: "🎛 Open 8-track mixer…", run: () => openMoodMixer(true) },
      ]);
    } catch {}
  };

  // Subscribe to Focus Timer ticks
  import("./focus.js").then((F) => {
    const updateFocusUi = (st) => {
      const btn = document.getElementById("ui-dock-focus");
      const lbl = document.getElementById("ui-dock-timer-label");
      const clock = document.getElementById("ui-hud-clock");
      if (btn && lbl) {
        if (st.active) {
          btn.classList.add("is-active");
          lbl.hidden = false;
          lbl.textContent = fmtMMSS(st.leftSec) + (st.paused ? " ⏸" : "");
        } else {
          btn.classList.remove("is-active");
          lbl.hidden = true;
        }
      }
      if (hudEl && clock) {
        if (st.active) {
          hudEl.classList.add("is-focus");
          clock.textContent = `${fmtMMSS(st.leftSec)} ${st.paused ? "paused" : "focus"}`;
        } else {
          hudEl.classList.remove("is-focus");
          clock.textContent = fmtClock();
        }
      }
    };
    F.onFocusTick(updateFocusUi);
    updateFocusUi(F.getFocusState());
  }).catch(() => {});
}

function syncSoundBtn(id) {
  const btn = document.getElementById("ui-dock-sound");
  if (!btn) return;
  if (id) {
    btn.classList.add("is-active");
    btn.innerHTML = `<span class="ui-eq" aria-hidden="true"><i></i><i></i><i></i></span>`;
  } else {
    btn.classList.remove("is-active");
    btn.innerHTML = iconSvg("headphones");
  }
}

/* ---------- 6. Quick Scratchpad ---------- */
let scratchEl = null;
function mountScratchpad() {
  if (scratchEl) return scratchEl;
  scratchEl = document.createElement("aside");
  scratchEl.id = "ui-scratch";
  scratchEl.className = "ui-scratch";
  scratchEl.setAttribute("aria-label", "Quick reading scratchpad");
  scratchEl.innerHTML = `
    <div class="ui-scratch-head">
      <strong>${iconSvg("edit")} Quick Scratchpad</strong>
      <button type="button" class="icon-btn" id="ui-scratch-close" aria-label="Close scratchpad">${iconSvg("x")}</button>
    </div>
    <textarea class="ui-scratch-ta" id="ui-scratch-ta" placeholder="Jot down quotes, theories, chapter notes, or reading ideas… Auto-saved on this device."></textarea>
    <div class="ui-scratch-foot">
      <span id="ui-scratch-count">0 words</span>
      <div class="ui-scratch-actions">
        <button type="button" id="ui-scratch-ts" title="Insert timestamp">+ Time</button>
        <button type="button" id="ui-scratch-copy" title="Copy to clipboard">Copy</button>
        <button type="button" id="ui-scratch-dl" title="Export as Markdown">.md</button>
        <button type="button" id="ui-scratch-clear" title="Clear note">Clear</button>
      </div>
    </div>
  `;
  document.body.appendChild(scratchEl);

  const ta = scratchEl.querySelector("#ui-scratch-ta");
  const countEl = scratchEl.querySelector("#ui-scratch-count");
  const clearBtn = scratchEl.querySelector("#ui-scratch-clear");

  try { ta.value = localStorage.getItem(NOTE_KEY) || ""; } catch {}
  const updateCount = () => {
    const t = ta.value.trim();
    const words = t ? t.split(/\s+/).length : 0;
    countEl.textContent = `${words} word${words === 1 ? "" : "s"} · ${ta.value.length} ch`;
  };
  updateCount();

  ta.addEventListener("input", () => {
    updateCount();
    try { localStorage.setItem(NOTE_KEY, ta.value); } catch {}
  });
  scratchEl.querySelector("#ui-scratch-close").onclick = () => toggleScratchpad(false);
  scratchEl.querySelector("#ui-scratch-ts").onclick = () => {
    const stamp = `[${new Date().toLocaleDateString()} ${fmtClock()}] `;
    const pos = ta.selectionStart ?? ta.value.length;
    ta.value = ta.value.slice(0, pos) + stamp + ta.value.slice(pos);
    ta.focus();
    ta.dispatchEvent(new Event("input"));
  };
  scratchEl.querySelector("#ui-scratch-copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(ta.value);
      showQuickToast("Scratchpad copied!");
    } catch { showQuickToast("Couldn't copy automatically"); }
  };
  scratchEl.querySelector("#ui-scratch-dl").onclick = () => {
    const blob = new Blob([ta.value || ""], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kitsune-scratchpad-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  clearBtn.onclick = () => {
    if (!confirmClear) {
      confirmClear = true;
      clearBtn.textContent = "Sure?";
      clearBtn.classList.add("is-danger");
      clearTimeout(confirmTimer);
      confirmTimer = setTimeout(() => {
        confirmClear = false;
        clearBtn.textContent = "Clear";
        clearBtn.classList.remove("is-danger");
      }, 3000);
      return;
    }
    confirmClear = false;
    clearTimeout(confirmTimer);
    clearBtn.textContent = "Clear";
    clearBtn.classList.remove("is-danger");
    ta.value = "";
    ta.dispatchEvent(new Event("input"));
    showQuickToast("Scratchpad cleared");
  };
  return scratchEl;
}

function toggleScratchpad(force) {
  const el = mountScratchpad();
  scratchOpen = typeof force === "boolean" ? force : !scratchOpen;
  el.classList.toggle("is-open", scratchOpen);
  document.getElementById("ui-dock-note")?.classList.toggle("is-active", scratchOpen);
  if (scratchOpen) setTimeout(() => el.querySelector("#ui-scratch-ta")?.focus(), 40);
}

/* ---------- 7. Slide-Over UI Studio Drawer ---------- */
let studioBackdrop = null;
let studioPanel = null;

function mountStudio() {
  if (studioPanel) return;
  studioBackdrop = document.createElement("div");
  studioBackdrop.className = "ui-studio-backdrop";
  studioBackdrop.onclick = () => toggleStudio(false);

  studioPanel = document.createElement("aside");
  studioPanel.id = "ui-studio-panel";
  studioPanel.className = "ui-studio-panel";
  studioPanel.setAttribute("role", "dialog");
  studioPanel.setAttribute("aria-modal", "true");
  studioPanel.setAttribute("aria-label", "Kitsune UI Studio");
  studioPanel.innerHTML = `
    <div class="ui-studio-head">
      <div>
        <h2>UI Studio</h2>
        <p>Live appearance, layout &amp; dock controls</p>
      </div>
      <button type="button" class="icon-btn" id="ui-studio-close" aria-label="Close UI Studio">${iconSvg("x")}</button>
    </div>
    <div class="ui-studio-body" id="ui-studio-body"></div>
    <div class="ui-studio-foot">
      <button type="button" class="btn" id="ui-studio-copy">Copy CSS</button>
      <button type="button" class="btn" id="ui-studio-reset">Reset</button>
    </div>
  `;
  document.body.append(studioBackdrop, studioPanel);

  studioPanel.querySelector("#ui-studio-close").onclick = () => toggleStudio(false);
  studioPanel.querySelector("#ui-studio-reset").onclick = resetPrefs;
  studioPanel.querySelector("#ui-studio-copy").onclick = async () => {
    const css = `:root {\n  --ui-radius-val: ${prefs.radius}px;\n  --ui-scale-val: ${(prefs.scale / 100).toFixed(2)};\n${prefs.accent ? `  --ui-accent-val: ${prefs.accent};\n` : ""}}`;
    try {
      await navigator.clipboard.writeText(css);
      showQuickToast("Copied UI CSS tokens!");
    } catch { showQuickToast("Copy failed"); }
  };
  renderStudioControls();
}

function renderStudioControls(target) {
  const body = target || studioPanel?.querySelector("#ui-studio-body");
  if (!body) return;

  const chipGroup = (key, options, cols = 3) => `
    <div class="ui-st-grid${cols === 2 ? " ui-st-grid-2" : ""}">
      ${options.map(([val, label]) => `
        <button type="button" class="ui-st-chip${prefs[key] === val ? " is-active" : ""}" data-pref="${key}" data-val="${val}">${esc(label)}</button>
      `).join("")}
    </div>`;

  body.innerHTML = `
    <div class="ui-st-group">
      <div class="ui-st-label"><span>Atmosphere Preset</span><span class="ui-st-val">${esc(prefs.preset)}</span></div>
      ${chipGroup("preset", [
        ["default", "Default"],
        ["oled", "OLED Black"],
        ["sepia", "Warm Sepia"],
        ["dusk", "Dusk Slate"],
        ["matcha", "Matcha Paper"],
      ], 3)}
    </div>

    <div class="ui-st-group">
      <div class="ui-st-label"><span>Accent Color</span><span class="ui-st-val">${prefs.accent || "Amber"}</span></div>
      <div class="ui-st-swatches">
        ${ACCENT_SWATCHES.map(([name, hex]) => `
          <button type="button" class="ui-st-swatch${prefs.accent === hex ? " is-active" : ""}" data-accent="${hex}" title="${name}" aria-label="${name}" style="background:${hex || "linear-gradient(135deg,#f59e0b,#ea580c)"}"></button>
        `).join("")}
        <input type="color" class="ui-st-color-in" id="ui-st-color" value="${prefs.accent || "#f59e0b"}" aria-label="Custom accent color" title="Pick custom accent">
      </div>
    </div>

    <div class="ui-st-group">
      <div class="ui-st-label"><span>Interface Font</span><span class="ui-st-val">${esc(prefs.font)}</span></div>
      ${chipGroup("font", [
        ["inter", "Inter"],
        ["jakarta", "Jakarta"],
        ["serif", "Literata"],
        ["atkinson", "Hyperlegible"],
        ["lexend", "Lexend"],
        ["mono", "Mono"],
      ], 3)}
    </div>

    <div class="ui-st-group">
      <div class="ui-st-label"><span>Corner Radius</span><span class="ui-st-val" id="ui-st-rad-val">${prefs.radius}px</span></div>
      <input type="range" class="ui-st-range" id="ui-st-radius" min="4" max="24" step="1" value="${prefs.radius}">
    </div>

    <div class="ui-st-group">
      <div class="ui-st-label"><span>UI Scale</span><span class="ui-st-val" id="ui-st-scale-val">${prefs.scale}%</span></div>
      <input type="range" class="ui-st-range" id="ui-st-scale" min="88" max="115" step="1" value="${prefs.scale}">
    </div>

    <div class="ui-st-group">
      <div class="ui-st-label"><span>Layout Density</span></div>
      ${chipGroup("density", [["compact", "Compact"], ["comfortable", "Normal"], ["spacious", "Spacious"]], 3)}
    </div>

    <div class="ui-st-group">
      <div class="ui-st-label"><span>Card Surface</span></div>
      ${chipGroup("card", [["glass", "Glass"], ["editorial", "Editorial"], ["elevated", "Elevated"], ["flat", "Flat"]], 2)}
    </div>

    <div class="ui-st-group">
      <div class="ui-st-label"><span>Backdrop Blur</span></div>
      ${chipGroup("blur", [["off", "Off"], ["subtle", "Subtle"], ["rich", "Rich"]], 3)}
    </div>

    <div class="ui-st-group">
      <div class="ui-st-label"><span>Sidebar Side &amp; Dock Position</span></div>
      <div class="ui-st-grid ui-st-grid-2">
        <button type="button" class="ui-st-chip${prefs.side === "left" ? " is-active" : ""}" data-pref="side" data-val="left">Sidebar Left</button>
        <button type="button" class="ui-st-chip${prefs.side === "right" ? " is-active" : ""}" data-pref="side" data-val="right">Sidebar Right</button>
        <button type="button" class="ui-st-chip${prefs.dockPos === "right" ? " is-active" : ""}" data-pref="dockPos" data-val="right">Dock Right</button>
        <button type="button" class="ui-st-chip${prefs.dockPos === "center" ? " is-active" : ""}" data-pref="dockPos" data-val="center">Dock Center</button>
      </div>
    </div>

    <div class="ui-st-group">
      <div class="ui-st-label"><span>Chrome &amp; Toggles</span></div>
      <label class="ui-st-switch-row"><span>Pinned Quick-Jump Ribbon</span><input type="checkbox" data-toggle="ribbon" ${prefs.ribbon ? "checked" : ""}></label>
      <label class="ui-st-switch-row"><span>Floating Command Dock</span><input type="checkbox" data-toggle="dock" ${prefs.dock ? "checked" : ""}></label>
      <label class="ui-st-switch-row"><span>Top Scroll Progress Bar</span><input type="checkbox" data-toggle="progress" ${prefs.progress ? "checked" : ""}></label>
      <label class="ui-st-switch-row"><span>Reduce Motion</span><input type="checkbox" id="ui-st-motion" ${prefs.motion === "reduce" ? "checked" : ""}></label>
    </div>

    <div class="ui-st-group" id="ui-st-pins-section">
      <div class="ui-st-label"><span>Quick-Jump Ribbon Pins</span><span class="ui-st-val">${prefs.pins.length} pinned</span></div>
      <div class="ui-st-pins">
        ${ROUTE_CATALOG.map(([id, label, ico]) => `
          <button type="button" class="ui-st-pin${prefs.pins.includes(id) ? " is-active" : ""}" data-pin="${id}">${iconSvg(ico)}<span>${esc(label)}</span></button>
        `).join("")}
      </div>
    </div>

    <div class="ui-st-group" id="ui-st-comfort-section">
      <div class="ui-st-label"><span>Screen Comfort</span><button type="button" class="ui-st-pin" id="ui-st-comfort-reset" style="padding:2px 8px;font-size:10.5px">Reset</button></div>
      <div style="display:grid;gap:8px">
        <div>
          <div class="ui-st-label" style="margin-bottom:4px"><span>Warm Night Tint</span><span class="ui-st-val" id="ui-st-warmth-val">${window.KitsuneUIExtras?.getComfort?.().warmth ?? 0}%</span></div>
          <input type="range" class="ui-st-range" id="ui-st-warmth" min="0" max="45" step="1" value="${window.KitsuneUIExtras?.getComfort?.().warmth ?? 0}">
        </div>
        <div>
          <div class="ui-st-label" style="margin-bottom:4px"><span>Brightness</span><span class="ui-st-val" id="ui-st-bright-val">${window.KitsuneUIExtras?.getComfort?.().brightness ?? 100}%</span></div>
          <input type="range" class="ui-st-range" id="ui-st-bright" min="60" max="120" step="1" value="${window.KitsuneUIExtras?.getComfort?.().brightness ?? 100}">
        </div>
        <div>
          <div class="ui-st-label" style="margin-bottom:4px"><span>Contrast</span><span class="ui-st-val" id="ui-st-contrast-val">${window.KitsuneUIExtras?.getComfort?.().contrast ?? 100}%</span></div>
          <input type="range" class="ui-st-range" id="ui-st-contrast" min="80" max="135" step="1" value="${window.KitsuneUIExtras?.getComfort?.().contrast ?? 100}">
        </div>
        <label class="ui-st-switch-row"><span>Grayscale E-Paper Mode</span><input type="checkbox" id="ui-st-grayscale" ${window.KitsuneUIExtras?.getComfort?.().grayscale ? "checked" : ""}></label>
      </div>
    </div>

    <div class="ui-st-group">
      <div class="ui-st-label"><span>Studio Shortcuts</span></div>
      <div style="display:grid;gap:6px;font:500 12px var(--f-body);color:var(--ink-2)">
        <div style="display:flex;justify-content:space-between"><span>Open UI Studio</span><kbd>⌘⇧.</kbd></div>
        <div style="display:flex;justify-content:space-between"><span>Focus / Pomodoro Card</span><kbd>⌘⇧P</kbd></div>
        <div style="display:flex;justify-content:space-between"><span>Zen Reading Mode</span><kbd>⌘⇧Z</kbd></div>
        <div style="display:flex;justify-content:space-between"><span>Quick Scratchpad</span><kbd>⌘⇧N</kbd></div>
        <div style="display:flex;justify-content:space-between"><span>Cycle Theme Preset</span><kbd>⌘⇧T</kbd></div>
        <div style="display:flex;justify-content:space-between"><span>Shortcuts HUD</span><kbd>⌘⇧/</kbd></div>
        <div style="display:flex;justify-content:space-between"><span>Quick Context Menu</span><kbd>⇧ + Right-Click</kbd></div>
      </div>
    </div>
  `;

  body.querySelector("#ui-st-warmth")?.addEventListener("input", (e) => {
    const v = Number(e.target.value);
    const lbl = body.querySelector("#ui-st-warmth-val");
    if (lbl) lbl.textContent = `${v}%`;
    window.KitsuneUIExtras?.setComfort?.({ warmth: v });
  });
  body.querySelector("#ui-st-bright")?.addEventListener("input", (e) => {
    const v = Number(e.target.value);
    const lbl = body.querySelector("#ui-st-bright-val");
    if (lbl) lbl.textContent = `${v}%`;
    window.KitsuneUIExtras?.setComfort?.({ brightness: v });
  });
  body.querySelector("#ui-st-contrast")?.addEventListener("input", (e) => {
    const v = Number(e.target.value);
    const lbl = body.querySelector("#ui-st-contrast-val");
    if (lbl) lbl.textContent = `${v}%`;
    window.KitsuneUIExtras?.setComfort?.({ contrast: v });
  });
  body.querySelector("#ui-st-grayscale")?.addEventListener("change", (e) => {
    window.KitsuneUIExtras?.setComfort?.({ grayscale: e.target.checked });
  });
  body.querySelector("#ui-st-comfort-reset")?.addEventListener("click", () => {
    window.KitsuneUIExtras?.resetComfort?.();
    syncAllControls();
  });

  body.querySelectorAll("[data-pref]").forEach((btn) => {
    btn.onclick = () => updatePref(btn.dataset.pref, btn.dataset.val);
  });
  body.querySelectorAll("[data-accent]").forEach((btn) => {
    btn.onclick = () => updatePref("accent", btn.dataset.accent);
  });
  body.querySelector("#ui-st-color")?.addEventListener("input", (e) => {
    prefs.accent = e.target.value;
    savePrefs();
    applyPrefs();
  });
  body.querySelector("#ui-st-radius")?.addEventListener("input", (e) => {
    prefs.radius = Number(e.target.value);
    const v = body.querySelector("#ui-st-rad-val");
    if (v) v.textContent = `${prefs.radius}px`;
    savePrefs();
    applyPrefs();
  });
  body.querySelector("#ui-st-scale")?.addEventListener("input", (e) => {
    prefs.scale = Number(e.target.value);
    const v = body.querySelector("#ui-st-scale-val");
    if (v) v.textContent = `${prefs.scale}%`;
    savePrefs();
    applyPrefs();
  });
  body.querySelectorAll("[data-toggle]").forEach((cb) => {
    cb.onchange = () => updatePref(cb.dataset.toggle, cb.checked);
  });
  body.querySelector("#ui-st-motion")?.addEventListener("change", (e) => {
    updatePref("motion", e.target.checked ? "reduce" : "full");
  });
  body.querySelectorAll("[data-pin]").forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.pin;
      const set = new Set(prefs.pins);
      if (set.has(id)) {
        if (set.size > 1) set.delete(id);
      } else {
        set.add(id);
      }
      updatePref("pins", [...set]);
    };
  });
}

function toggleStudio(force) {
  mountStudio();
  studioOpen = typeof force === "boolean" ? force : !studioOpen;
  studioBackdrop.classList.toggle("is-open", studioOpen);
  studioPanel.classList.toggle("is-open", studioOpen);
  document.getElementById("ui-dock-studio")?.classList.toggle("is-active", studioOpen);
  if (studioOpen) renderStudioControls();
}

function cyclePreset() {
  const order = ["default", "oled", "sepia", "dusk", "matcha"];
  const idx = order.indexOf(prefs.preset);
  const next = order[(idx + 1) % order.length];
  updatePref("preset", next);
  const names = { default: "Default Amber", oled: "OLED Black", sepia: "Warm Sepia", dusk: "Dusk Slate", matcha: "Matcha Paper" };
  showQuickToast(`Atmosphere: ${names[next]}`);
}

/* ---------- 8. Global shortcuts ---------- */
function wireShortcuts() {
  window.addEventListener("keydown", (e) => {
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.shiftKey) {
      const k = e.key.toLowerCase();
      if (k === "." || e.code === "Period") { e.preventDefault(); toggleStudio(); return; }
      if (k === "z") { e.preventDefault(); toggleZen(); return; }
      if (k === "n") { e.preventDefault(); toggleScratchpad(); return; }
      if (k === "t") { e.preventDefault(); cyclePreset(); return; }
    }
    if (e.key === "Escape") {
      if (studioOpen) { e.preventDefault(); toggleStudio(false); return; }
      if (scratchOpen) { e.preventDefault(); toggleScratchpad(false); return; }
      if (document.documentElement.classList.contains("ui-zen-mode")) { e.preventDefault(); toggleZen(false); return; }
    }
  });
}

/* ---------- Boot ---------- */
function init() {
  applyPrefs();
  mountProgressBar();
  mountZenExit();
  mountTopbarHud();
  renderRibbon();
  mountDock();
  wireShortcuts();
  window.addEventListener("hashchange", renderRibbon);

  // Also add UI Studio trigger to topbar tools popover if present
  const pop = document.getElementById("topbar-tools-pop");
  if (pop && !document.getElementById("ttp-ui-studio")) {
    const btn = document.createElement("button");
    btn.id = "ttp-ui-studio";
    btn.type = "button";
    btn.className = "ttp-item";
    btn.setAttribute("role", "menuitem");
    btn.innerHTML = `${iconSvg("sliders")}<span><strong>UI Studio</strong></span>`;
    btn.onclick = () => {
      try { pop.hidePopover?.(); } catch {}
      toggleStudio(true);
    };
    pop.prepend(btn);
  }

  // Expose API globally for other views/commands
  window.KitsuneUIStudio = {
    open: () => toggleStudio(true),
    close: () => toggleStudio(false),
    toggle: () => toggleStudio(),
    toggleZen,
    toggleScratchpad,
    cyclePreset,
    reset: resetPrefs,
    getPrefs: () => ({ ...prefs }),
    mountInline: (el) => {
      if (!el) return;
      inlineTargets.add(el);
      renderStudioControls(el);
    },
  };
}

// Apply prefs immediately so there's minimal flash even before DOMContentLoaded
try { applyPrefs(); } catch {}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
