// Kitsune app entry: navigation, routing, global shortcuts.
import { navVisible, navPins } from "./plus/shell.js";
import { $, $$, esc, icon, modal, menu, toast, topModal, applyTints, keepTabIn, today, getHealth } from "./util.js";
import { loadSettings, loadLibrary, lib, onLibraryChange, settings, saveSettings, isEphemeralStorage, kvGet, streak } from "./store.js";
import { updateNowPill } from "./nowpill.js";
import { currentProfile, getProfiles, isKids, switchProfile, formatProfileAvatar, moodLabel, touchProfile } from "./profiles.js";
import { getMembership, getActiveFlairGlyph, applyMembershipCosmetics, hydrateMembership } from "./membership.js";
import { isLite, toggleLite, setLiteTheme } from "./lite.js";

const openPalette = (...args) => import("./palette.js").then((m) => m.openPalette(...args));

const LITE = isLite();
const LITE_ROUTES = ["home", "library", "books", "manga", "link", "settings"];
const LITE_TABBAR = ["home", "library", "books", "manga", "settings"];

// Sidebar stays lean: core reading destinations + one Tools & Suites hub (#hub).
// Every individual tool and seasonal route stays registered in ROUTE_MODS and reachable via #hub or ⌘K.
const NAV_ALL = [
  ["home", "Home", "home"],
  ["library", "Library", "shelf"],
  ["books", "Books", "book"],
  ["manga", "Manga & comics", "pages"],
  ["web", "Browser", "browser"],
  ["world", "World", "atlas"],
  ["hub", "Tools", "grid"],
  ["discover", "Discover & feeds", "compass"],
  ["notebook", "Notebook & lists", "highlight"],
  ["wiki", "Wikis", "globe"],
  ["link", "Link & import", "link"],
  ["settings", "Settings", "gear"],
];
const NAV_GROUPS = [
  ["More", ["discover", "notebook", "wiki", "link"]],
];
const TABBAR_ALL = ["home", "library", "books", "web", "hub"];

const ROUTE_MODS = {
  home: "./views/home.js",
  hub: "./views/tools-suite.js",
  library: "./views/library.js",
  item: "./views/library.js",
  series: "./views/library.js",
  discover: "./views/discover-suite.js",
  comics: "./views/comics-suite.js",
  web: "./views/web.js",
  feeds: "./views/discover-suite.js",
  manga: "./views/comics-suite.js",
  books: "./views/books.js",
  gutenberg: "./views/books.js",
  scan: "./views/books.js",
  loc: "./views/books.js",
  audiobook: "./views/books.js",
  link: "./views/link.js",
  stats: "./views/tools-suite.js",
  tools: "./views/tools-suite.js",
  profile: "./views/profile.js",
  story: "./views/social-suite.js",
  vn: "./views/play-suite.js",
  plus: "./views/tools-suite.js",
  premium: "./views/rewards-suite.js",
  shared: "./views/rewards-suite.js",
  world: "./views/world.js",
  clubs: "./views/social-suite.js",
  town: "./views/social-suite.js",
  notebook: "./views/notebook-suite.js",
  list: "./views/notebook-suite.js",
  sources: "./views/link.js",
  find: "./views/discover-suite.js",
  accounts: "./views/link.js",
  create: "./views/studio-suite.js",
  ai: "./views/ai.js",
  agent: "./views/ai.js",
  panels: "./views/studio-suite.js",
  "manga-studio": "./views/studio-suite.js",
  write: "./views/studio-suite.js",
  wiki: "./views/wiki-suite.js",
  lore: "./views/wiki-suite.js",
  search: "./views/discover-suite.js",
  own: "./views/link.js",
  settings: "./views/settings.js",
  websim: "./views/play-suite.js",
  arcade: "./views/play-suite.js",
  collectibles: "./views/rewards-suite.js",
};
const routes = Object.fromEntries(Object.entries(ROUTE_MODS).map(([k, p]) => [k, () => import(p)]));
async function checkAppUpdate() {
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    await registration?.update();
  } catch {}
}

const KIDS_HIDDEN = new Set(["discover", "manga", "ai", "agent", "feeds"]);
function profileChip() {
  const p = currentProfile();
  const m = LITE ? { tier: "free" } : getMembership();
  const glyph = LITE ? "" : getActiveFlairGlyph(m);
  const badge = !LITE && m.tier !== "free" ? `<span class="pm-chip-badge" data-tier="${esc(m.tier)}">${esc(m.tier)}</span>` : "";
  const mood = LITE ? "" : moodLabel(p.mood);
  const sub = !LITE && m.tier !== "free" && m.customTitle ? m.customTitle : (mood || (p.kids ? "Kids profile" : getProfiles().length > 1 ? "Switch profile" : "Add a profile"));
  $("#profile-btn").innerHTML = `${formatProfileAvatar(p, { size: 28 })}<span>${esc(p.name)}${glyph ? ` ${glyph}` : ""}${badge}<small>${esc(sub)}</small></span>`;
  const dot = $("#profile-btn-m");
  dot.innerHTML = formatProfileAvatar(p, { size: 28 });
  dot.style.background = "transparent";
  dot.style.padding = "0";
}
async function profileMenu(anchor) {
  const UI = await import("./profile-ui.js");
  const cur = currentProfile();
  const others = getProfiles().filter((p) => p.id !== cur.id);
  menu(anchor, [
    { label: "View my profile", icon: "book", run: () => { location.hash = "profile"; } },
    ...others.map((p) => ({
      label: `Switch to ${p.name}${p.kids ? " (kids)" : ""}${p.pin && p.lockOnEnter ? " 🔒" : ""}`,
      icon: "next",
      run: () => UI.requestSwitchProfile(p.id),
    })),
    { label: "Who's reading?…", icon: "grid", run: () => UI.openProfileSwitcher({ onChange: () => profileChip() }) },
    { label: "Edit my profile", icon: "edit", run: () => UI.openProfileEditor(cur, { onSave: () => profileChip() }) },
    { label: "Take the tour & setup", icon: "star", run: async () => (await import("./onboarding.js")).openOnboarding({ onComplete: () => profileChip() }) },
    { label: "Membership & plans", icon: "star", run: () => { location.hash = "premium"; } },
    ...(cur.kids ? [] : [
      { label: "Add a profile", icon: "plus", run: () => UI.openProfileEditor(null, { onSave: () => profileChip() }) },
      { label: "Manage profiles", icon: "gear", run: () => { location.hash = "settings/profiles"; } },
    ]),
  ]);
}
// Respect both kids leave PIN and target profile enter PIN.
async function leaveProfile(id) {
  const UI = await import("./profile-ui.js");
  return UI.requestSwitchProfile(id);
}
window.addEventListener("kitsune:profile-updated", () => profileChip());
try { touchProfile(); } catch {}
const runLaunchPrompts = () => {
  if (LITE) return;
  import("./profile-ui.js").then((UI) => {
    if (!UI.maybeAskProfileOnLaunch()) {
      import("./onboarding.js").then((OB) => {
        if (OB.shouldAutoOpenOnboarding() && !topModal() && !document.querySelector(".ob-overlay")) {
          OB.openOnboarding({ onComplete: () => profileChip() });
        }
      }).catch(() => {});
    }
  }).catch(() => {});
};
const afterTosAccepted = (fn) => {
  const gate = window.KitsuneTosGate;
  if (gate && !gate.isAccepted()) {
    window.addEventListener("kitsune:tos-accepted", fn, { once: true });
  } else {
    fn();
  }
};
setTimeout(() => {
  if (LITE) return;
  afterTosAccepted(runLaunchPrompts);
}, 600);

function renderNav() {
  const focused = document.activeElement?.closest("#nav a, #tabbar a, #mobile-more");
  const nav = focused?.closest("#nav, #tabbar");
  profileChip();
  const shown = LITE ? new Set(LITE_ROUTES) : navVisible();
  const available = NAV_ALL.filter(([r]) => shown.has(r) && !(isKids() && KIDS_HIDDEN.has(r)));
  const byRoute = new Map(available.map((entry) => [entry[0], entry]));
  const pins = LITE ? [] : [...new Set(navPins())].filter((r) => byRoute.has(r));
  const CORE_ROUTES = LITE ? ["home", "library", "books", "manga", "link"] : ["home", "hub", "library", "books", "manga", "web", "world"];
  const coreList = CORE_ROUTES.filter((r) => byRoute.has(r) && !pins.includes(r));
  const prefList = ["settings"].filter((r) => byRoute.has(r) && !pins.includes(r));
  const used = new Set([...pins, ...coreList, ...prefList]);
  const moreGroups = LITE ? [] : NAV_GROUPS.map(([label, routes]) =>
    [label, routes.filter((r) => byRoute.has(r) && !used.has(r))]).filter(([, routes]) => routes.length);
  const moreRoutes = new Set(moreGroups.flatMap(([, routes]) => routes));
  const curRoute = (location.hash.slice(1).split("?")[0]).split("/")[0] || "home";
  const curSec = Object.hasOwn(SECTION_OF, curRoute) ? SECTION_OF[curRoute] : curRoute;
  let moreOpen = moreRoutes.has(curSec);
  try { if (sessionStorage.getItem("kitsune.navMore") === "1") moreOpen = true; } catch {}

  const link = (r, label, count = false) => {
    const [, name, ic] = byRoute.get(r);
    return `<a href="#${r}" data-route="${r}">${icon(ic)}<span>${label || name}</span>${count && r === "library" && lib.items.length ? `<span class="count">${lib.items.length}</span>` : ""}</a>`;
  };
  const groupLinks = (count) => {
    const base = [["Pinned", pins], ...NAV_GROUPS.map(([label, routes]) =>
      [label, routes.filter((r) => byRoute.has(r) && !pins.includes(r))])];
    return base.filter(([, routes]) => routes.length).map(([label, routes]) =>
      `<div class="nav-group"><div class="nav-label">${label}</div>${routes.map((r) => link(r, "", count)).join("")}</div>`).join("");
  };
  const sidebarHtml = [
    pins.length ? `<div class="nav-group"><div class="nav-label">Pinned</div>${pins.map((r) => link(r, "", true)).join("")}</div>` : "",
    coreList.length ? `<div class="nav-group">${coreList.map((r) => link(r, "", true)).join("")}</div>` : "",
    moreGroups.length ? `<details class="nav-more" id="nav-more"${moreOpen ? " open" : ""}><summary class="nav-more-sum"><span>More</span><span class="nav-more-badge">${moreRoutes.size}</span></summary><div class="nav-more-body">${moreGroups.map(([, routes]) => `<div class="nav-group">${routes.map((r) => link(r, "", true)).join("")}</div>`).join("")}</div></details>` : "",
    prefList.length ? `<div class="nav-group">${prefList.map((r) => link(r, "", true)).join("")}</div>` : "",
  ].filter(Boolean).join("");
  $("#nav").innerHTML = sidebarHtml;
  $("#nav-more")?.addEventListener("toggle", (e) => {
    try { sessionStorage.setItem("kitsune.navMore", e.currentTarget.open ? "1" : "0"); } catch {}
  });
  const tabs = (LITE ? LITE_TABBAR : TABBAR_ALL).filter((r) => byRoute.has(r));
  const tabbar = $("#tabbar");
  tabbar.style.setProperty("--mobile-tabs", tabs.length + (LITE ? 0 : 1));
  tabbar.innerHTML = tabs.map((r) => link(r, r === "world" ? "World" : "")).join("") +
    (LITE ? "" : `<button type="button" id="mobile-more" aria-haspopup="dialog">${icon("list")}<span>More</span></button>`);
  const mobileMore = $("#mobile-more");
  if (mobileMore) mobileMore.onclick = () => {
    const sheet = modal({ title: "Explore Kitsune", body: `<nav class="nav nav-sheet" aria-label="All destinations">${groupLinks(false)}</nav>` });
    markNav();
    sheet.root.addEventListener("click", (event) => {
      const destination = event.target.closest("a[data-route]");
      if (!destination || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      sheet.close();
      location.hash = destination.hash;
    });
  };
  markNav();
  if (focused?.id === "mobile-more") $("#mobile-more")?.focus({ preventScroll: true });
  else if (nav) {
    [...nav.querySelectorAll("[data-route]")].find((a) => a.dataset.route === focused.dataset.route)?.focus({ preventScroll: true });
  }
  const f = lib.features;
  $("#side-note").textContent = LITE
    ? "Lite mode · bloat-free"
    : f.host === "local" ? "Running on this computer · library folder on" : "Your files stay on this device";
  if (!LITE) updateSideMomentum().catch(() => {});
}

async function updateSideMomentum() {
  const el = $("#side-momentum");
  if (!el) return;
  try {
    const [st, str] = await Promise.all([kvGet("stats", { days: {} }), streak()]);
    const pages = st?.days?.[today()]?.pages || 0;
    const goal = Math.max(1, settings.goal || 20);
    const pct = Math.min(100, Math.round((pages / goal) * 100));
    const done = pages >= goal;
    el.innerHTML = `<div class="sm-row"><span class="sm-streak${str > 0 ? " is-lit" : ""}">${icon("fire")}<strong>${str}d</strong></span><span class="sm-pages mono">${pages}/${goal}p</span></div><div class="sm-bar"><i style="width:${pct}%"></i></div>`;
    el.classList.toggle("is-done", done);
    el.hidden = false;
    if (done) {
      const k = "kitsune.goalToast." + today();
      if (!localStorage.getItem(k)) {
        try { localStorage.setItem(k, "1"); } catch {}
        toast("Daily reading goal reached! Your fox is beaming.");
      }
    }
  } catch {}
}

export const refreshNav = () => renderNav();
const SECTION_OF = {
  ai: "hub", agent: "hub", stats: "hub", tools: "hub", plus: "hub", create: "hub", panels: "hub", "manga-studio": "hub", write: "hub", collectibles: "hub", premium: "hub", shared: "hub",
  // Merged suites
  comics: "manga",
  feeds: "discover",
  list: "notebook",
  lore: "wiki",
  // World, games & play suite highlight "World"
  arcade: "world", clubs: "world", town: "world", vn: "world", story: "world", websim: "world",
  // Existing sub-routes
  own: "link", sources: "link", accounts: "link", item: "library", series: "library", gutenberg: "books", scan: "books", loc: "books", audiobook: "books", find: "discover", search: "discover",
};
function markNav() {
  const r = (location.hash.slice(1).split("?")[0]).split("/")[0] || "home";
  const sec = Object.hasOwn(SECTION_OF, r) ? SECTION_OF[r] : r;
  $$("[data-route]").forEach((a) => (a.dataset.route === sec ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
}

let cleanup = null, renderSeq = 0;
export function setCrumbs(parts, view) {
  if (view && !view.isConnected) return;
  $("#crumbs").innerHTML = parts.map((p, i) => (i < parts.length - 1 ? `<a href="#${p[1]}">${esc(p[0])}</a>${icon("next")}` : `<strong>${esc(p[0])}</strong>`)).join("");
  document.title = parts.length ? `${parts.at(-1)[0]} · Kitsune` : "Kitsune";
}

async function route(event) {
  const seq = ++renderSeq;
  const previousFocus = document.activeElement;
  const moveFocus = () => {
    if (seq !== renderSeq || topModal() || document.querySelector("#vn, #reader:not([hidden]), #book:not([hidden])")) return;
    const current = document.activeElement;
    if (event?.type === "hashchange" && (current === previousFocus || current === document.body)) view.focus({ preventScroll: true });
    else if (!previousFocus?.isConnected && current === document.body) view.focus({ preventScroll: true });
  };
  const safeDec = (s) => { try { return decodeURIComponent(s); } catch { return s; } };
  const rawHash = location.hash.slice(1).split("?")[0];
  const [name, ...params] = (rawHash || "home").split("/").map(safeDec);
  const knownRoute = Object.hasOwn(routes, name);
  const loader = knownRoute ? routes[name] : routes.home;
  markNav();
  try { cleanup?.(); } catch {}
  cleanup = null;
  let view = $("#view");
  const resetView = () => {
    // Give each render its own DOM so late results can only update a detached view.
    const next = view.cloneNode(false);
    view.replaceWith(next);
    view = next;
    tintObserver.disconnect();
    if (!LITE) tintObserver.observe(view, { childList: true, subtree: true });
  };
  if (isKids() && (KIDS_HIDDEN.has(name) || (name === "library" && params[0] === "tracking") || (name === "settings" && params[0] === "profiles"))) {
    resetView();
    view.innerHTML = `<div class="empty"><svg class="empty-fox"><use href="#fox"/></svg><p><strong>Not in this profile.</strong> ${esc(currentProfile().name)}'s profile has books, classic manga and their own shelf.</p><a class="btn" href="#books">Find a book</a></div>`;
    setCrumbs([["Profile restriction", name]]);
    moveFocus();
    return;
  }
  try {
    let mod;
    try {
      mod = await loader();
    } catch (loadErr) {
      if (/module script|dynamically imported module|error loading|failed to fetch/i.test(loadErr?.message || "")) {
        if (window.__kitsuneEmbed?.inFrame) {
          try {
            const regs = await navigator.serviceWorker?.getRegistrations();
            if (regs?.length) await Promise.allSettled(regs.map((r) => r.unregister()));
          } catch {}
        } else {
          await checkAppUpdate();
        }
        const mp = knownRoute ? ROUTE_MODS[name] : ROUTE_MODS.home;
        try {
          mod = await import(mp + "?v=" + Date.now());
        } catch {
          await new Promise((r) => setTimeout(r, 400));
          mod = await import(mp + "?v=" + Date.now());
        }
      } else {
        throw loadErr;
      }
    }
    try { sessionStorage.removeItem("kitsune_mod_retry"); } catch {}
    if (seq !== renderSeq) return;
    const draw = async () => {
      if (seq !== renderSeq) return;
      resetView();
      window.scrollTo(0, 0);
      const dispose = await mod.render(view, knownRoute ? name : "home", params);
      if (seq === renderSeq) cleanup = dispose || null;
      else dispose?.();
    };
    // Cross-fade between pages where the browser supports it. Pages that wait on the network
    // still render in full, but the animation never holds the screen for more than a moment.
    if (!LITE && document.startViewTransition && !window.__kitsuneEmbed?.inFrame && !document.hidden && !(document.documentElement.dataset.motion === "reduce" || matchMedia("(prefers-reduced-motion: reduce)").matches) && seq > 1) {
      let rendering = null;
      const vt = document.startViewTransition(() => { rendering = draw(); return Promise.race([rendering, new Promise((r) => setTimeout(r, 250))]); });
      vt.finished.catch(() => {}); vt.ready.catch(() => {});
      await vt.updateCallbackDone.catch(() => {});
      if (rendering) await rendering; else await draw();
    } else {
      await draw();
    }
  } catch (e) {
    if (seq !== renderSeq) return;
    console.error(e);
    if (/module script|dynamically imported module|error loading|failed to fetch/i.test(e?.message || "") && !isEphemeralStorage()) {
      await checkAppUpdate();
      if (seq !== renderSeq) return;
      try {
        if (!sessionStorage.getItem("kitsune_mod_retry")) {
          sessionStorage.setItem("kitsune_mod_retry", "1");
          location.reload();
          return;
        }
      } catch {}
    }
    resetView();
    view.innerHTML = `<div class="empty"><svg class="empty-fox"><use href="#fox"/></svg><p><strong>This page didn't load.</strong> ${esc(e.message)}</p><div style="display:flex;gap:8px;justify-content:center"><button class="btn" type="button" id="mod-reload">Reload</button><a class="btn" href="#home">Go home</a></div></div>`;
    $("#mod-reload", view)?.addEventListener("click", async () => {
      try { sessionStorage.removeItem("kitsune_mod_retry"); } catch {}
      await checkAppUpdate();
      location.reload();
    });
  }
  moveFocus();
  if (seq === renderSeq) updateNowPill().catch(() => {});
  if (seq === renderSeq) import("./iframe.js").then((m) => m.notifyRoute(knownRoute ? name : "home", params)).catch(() => {});
  // Celebrate a new tail on the fox, a moment after the page settles.
  if (seq === renderSeq && !LITE) setTimeout(() => import("./den.js").then((d) => d.checkLevelUp()).catch(() => {}), 1200);
}
export const go = (hash) => { if (location.hash === "#" + hash) route(); else location.hash = hash; };
export const refresh = () => route();

window.addEventListener("hashchange", (event) => {
  // Close any open modal/dialog overlays when navigating to a new route (never remove persistent #reader / #book hosts).
  document.querySelectorAll('.modal:not([hidden]), [role="dialog"][aria-modal="true"]:not([hidden]):not(#reader):not(#book), dialog[open]').forEach((el) => {
    const closeBtn = el.querySelector("[data-close], .modal-close, .close-btn");
    if (closeBtn instanceof HTMLElement) closeBtn.click();
    else if (el instanceof HTMLDialogElement) el.close();
    else el.remove();
  });
  const hash = location.hash;
  route(event).then(() => { if (shareReady && hash === location.hash && shareHash.test(hash)) pickUpShared(hash); });
});
// Pages tint themselves from their covers; this also catches sections that render after the first paint.
let tintRaf = 0;
const tintObserver = new MutationObserver((muts) => {
  if (!muts.some((m) => m.addedNodes.length)) return;
  if (tintRaf) return;
  tintRaf = requestAnimationFrame(() => { tintRaf = 0; applyTints($("#view")); });
});
$("#open-palette").addEventListener("click", () => openPalette());
$("#open-palette-top")?.addEventListener("click", () => openPalette());
$("#profile-btn").addEventListener("click", (e) => profileMenu(e.currentTarget));
$("#profile-btn-m").addEventListener("click", (e) => profileMenu(e.currentTarget));
$("#open-palette-m").addEventListener("click", () => openPalette());
const syncThemeBtn = () => {
  const btn = $("#theme-toggle-btn");
  if (!btn) return;
  const dark = document.documentElement.dataset.theme === "dark" ||
    (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
  btn.innerHTML = icon(dark ? "sun" : "moon");
  btn.title = dark ? "Switch to light theme" : "Switch to dark theme";
  btn.setAttribute("aria-label", btn.title);
};
syncThemeBtn();
$("#a11y-btn")?.addEventListener("click", async () => {
  (await import("./a11y.js")).openA11yPanel();
});
$("#theme-toggle-btn")?.addEventListener("click", () => {
  const dark = document.documentElement.dataset.theme === "dark" ||
    (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
  if (LITE) {
    const next = setLiteTheme(dark ? "paper" : "oled");
    $$("[data-lite-theme]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.liteTheme === next)));
    $$("#s-lite-theme button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === next)));
    syncThemeBtn();
    return;
  }
  settings.theme = dark ? "light" : "dark";
  document.getElementById("kt-theme")?.remove();
  try { localStorage.setItem((currentProfile().id === "main" ? "kitsune." : `kitsune.${currentProfile().id}.`) + "themeCss", ""); } catch {}
  saveSettings();
  syncThemeBtn();
});
if (LITE) window.addEventListener("kitsune:lite-theme", syncThemeBtn);
$("#theme-picker-btn")?.addEventListener("click", async () => {
  (await import("./themepicker.js")).openThemePicker(syncThemeBtn);
});
const litePill = $("#lite-pill");
const liteModeBtn = $("#lite-mode-btn");
const liteModeLabel = $("#lite-mode-label");
if (LITE) {
  if (litePill) litePill.hidden = false;
  if (liteModeLabel) liteModeLabel.textContent = "Exit Lite mode";
} else {
  if (liteModeLabel) liteModeLabel.textContent = "Lite mode";
}
litePill?.addEventListener("click", () => toggleLite(true));
liteModeBtn?.addEventListener("click", () => toggleLite(true));
$("#focus-quick-btn")?.addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  const F = await import("./focus.js");
  if (F.focusRunning()) {
    F.stopFocus();
    btn.classList.remove("is-running");
  } else {
    F.startFocus(25);
    btn.classList.add("is-running");
  }
});
$("#ambience-btn")?.addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  const { SOUNDSCAPES, playSoundscape, currentSoundscape } = await import("./ambience.js");
  const cur = currentSoundscape();
  menu(btn, [
    ...SOUNDSCAPES.map(([id, label, glyph]) => ({
      label: `${glyph} ${label}${cur === id ? " ✓" : ""}`,
      run: () => {
        playSoundscape(id);
        btn.classList.toggle("is-running", !!id);
        toast(id ? `Soundscape: ${label}` : "Soundscape off");
      },
    })),
    {
      label: "🎛 Open 8-track mixer…",
      run: async () => (await import("./ambience.js")).openMoodMixer(true),
    },
  ]);
});
$("#add-btn").addEventListener("click", async () => (await import("./views/link.js")).openImport());

document.addEventListener("keydown", (e) => {
  if (e.key !== "Tab" || e.target.closest?.(".pop")) return;
  keepTabIn(e, document.querySelector("#kitsune-tos-gate") || topModal()?.root || document.querySelector("#vn, #book:not([hidden]), #reader:not([hidden])"));
}, true);

$("#skip-link")?.addEventListener("click", () => $("#view").focus());
document.addEventListener("keydown", (e) => {
  if (e.defaultPrevented || e.isComposing) return;
  const typing = !!e.target.closest?.("input, textarea, select, [contenteditable]");
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPalette(); return; }
  if (e.key === "Escape") { const m = topModal(); if (m) { e.preventDefault(); m.close(); } return; }
  if (typing || settings.a11y.shortcuts === false || e.metaKey || e.ctrlKey || e.altKey || !$("#reader").hidden || !$("#book").hidden || topModal()) return;
  if (e.key === "/") { e.preventDefault(); openPalette(); }
  if (e.key === "?") { e.preventDefault(); showShortcuts(); }
  const g = { 1: "home", 2: "library", 3: "discover", 4: "books", 5: "link", 6: "profile", 7: "world", 8: "comics", 9: "web" }[e.key];
  if (g && !e.metaKey && !e.ctrlKey && !e.altKey) go(g);
});

// Files or a link shared from another app (phone Share menu), parked by the service worker.
const shareHash = /^#shared(?:\/(\d+-[a-f0-9-]+))?$/i;
let shareReady = false;
const pendingShares = new Set();
async function pickUpShared(hash) {
  const match = shareHash.exec(hash);
  if (!match || pendingShares.has(hash)) return;
  pendingShares.add(hash);
  try {
    const batch = match[1];
    const cache = await caches.open("kitsune-share");
    const keys = (await cache.keys()).filter((key) => {
      const path = new URL(key.url).pathname;
      return batch ? path.startsWith(`/shared/${batch}/`) : /^\/shared\/(?:\d+|link)$/.test(path);
    });
    const files = [];
    let link = null;
    for (const key of keys) {
      const response = await cache.match(key);
      if (!response) continue;
      if (key.url.endsWith("/link")) link = await response.text();
      else {
        const encoded = response.headers.get("X-Name") || "shared";
        let name = encoded;
        try { name = decodeURIComponent(encoded); } catch {}
        files.push(new File([await response.blob()], name, { type: response.headers.get("Content-Type") || "" }));
      }
    }
    const { openImport } = await import("./views/link.js");
    if (location.hash !== hash) return;
    if (files.length) openImport(files);
    else if (link) openImport(null, /archive\.org/.test(link) ? { mode: "archive", prefill: link } : /manifest|iiif/i.test(link) ? { mode: "iiif", prefill: link } : { mode: "links", prefill: link });
    else toast("There are no files or links left in this share.");
    try { history.replaceState(null, "", "#home"); } catch { location.hash = "#home"; }
    await Promise.allSettled(keys.map((key) => cache.delete(key)));
  } catch {
    toast("The shared item couldn't be read. Reload to retry, or try adding it from Link & import.");
  } finally {
    pendingShares.delete(hash);
  }
}

export function showShortcuts() {
  const groups = [
    ["Anywhere", [["⌘K  /", "Search everything"], ["Alt+Shift+A", "Quick Accessibility panel"], ["Alt+Shift+R", "Read selection or page aloud"], ["Alt+Shift+L", "Toggle reading ruler"], ["Alt+Shift+C", "Toggle higher contrast"], ["Alt+Shift+F", "Toggle focus mode"], ["Alt+Shift+D", "Toggle dwell click"], ["Alt+Shift+Z", "Toggle text loupe"], ["Alt+Shift+H", "Jump to heading"], ["Alt+Shift+J", "Quick jump menu"], ["Alt+Shift+G", "Toggle crosshair guides"], ["1 – 5", "Home, Library, Discover, Books, Link"], ["6 / 7", "Profile, World"], ["?", "This list"], ["K", "Play or pause the audiobook"]]],
    ["Manga reader", [["← →", "Turn the page"], ["Space", "Next page"], ["Home / End", "First / last page"], ["T", "All pages"], ["B", "Bookmark"], ["Z  + −", "Zoom"], ["M", "Magnifier"], ["N", "Night colours"], ["G", "Guided view"], ["O", "Page text"], ["D", "Save page"], ["C", "Clip a panel"], ["A", "Auto-turn"], ["J", "Go to page"], ["K", "Note on this page"], ["L", "Notes and bookmarks"], ["I", "Your pace"], ["R", "Random page you have read"], ["W", "Cycle fit"], ["E", "Rotate page"], ["V", "All volumes"], ["U", "Goal for this sitting"], ["H", "Auto-hide controls"], ["Y", "Save spread"], ["X", "Contact sheet"], ["P", "Pages you lingered on"], ["Q", "Cast notebook"], ["/", "Quick menu"], ["[ ]", "Previous / next volume or chapter"], ["F", "Full screen"], ["S", "Settings"], ["?", "Help"], ["Esc", "Close"]]],
    ["Book reader", [["G", "Go to a percentage"], ["Q", "Quote card from selection"], ["W", "About this book"], ["K", "Quick menu"], ["V", "Chapter map"], ["H", "Highlights sheet"], ["C", "Cast notebook"], ["← →", "Turn the page (page layout)"], ["T", "Contents"], ["X", "X-Ray: people and places"], ["/", "Search in the book"], ["B", "Bookmark"], ["R", "Read aloud (each word lights up as it's read)"], ["S", "Sleep timer"], ["M", "Soundscape on / off"], ["A", "Auto-scroll"], ["[  ]", "Auto-scroll slower / faster"], ["L", "Reading ruler"], ["D", "Define, translate or look up"], ["+ −", "Text size"], ["Esc", "Close"]]],
    ["Flashcards", [["Space", "Show the meaning"], ["1", "Didn't know"], ["2", "Knew it"]]],
  ];
  modal({ title: "Keyboard shortcuts", wide: true, body: `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:24px">${groups.map(([t, rows]) =>
    `<div><h3 class="eyebrow" style="margin-bottom:10px">${t}</h3><div style="display:grid;gap:8px">${rows.map(([k, d]) => `<div style="display:flex;justify-content:space-between;gap:12px;font-size:14px"><span>${d}</span><span>${k.split("  ").map((x) => `<kbd>${x}</kbd>`).join(" ")}</span></div>`).join("")}</div></div>`).join("")}</div>` });
}

// Files dropped anywhere on the page go to the importer.
let dragDepth = 0;
document.addEventListener("dragenter", (e) => { if (e.dataTransfer?.types?.includes("Files")) { dragDepth++; document.body.classList.add("dragging"); } });
document.addEventListener("dragleave", () => { if (--dragDepth <= 0) { dragDepth = 0; document.body.classList.remove("dragging"); } });
document.addEventListener("dragover", (e) => { if (e.dataTransfer?.types?.includes("Files")) e.preventDefault(); });
document.addEventListener("drop", async (e) => {
  dragDepth = 0; document.body.classList.remove("dragging");
  if (e.target.closest(".drop") || !e.dataTransfer?.files?.length) return;
  e.preventDefault();
  (await import("./views/link.js")).openImport([...e.dataTransfer.files]);
});

async function start() {
  try {
    if ("serviceWorker" in navigator && location.protocol === "https:") {
      if (window.__kitsuneEmbed?.inFrame) {
        navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister().catch(() => {}))).catch(() => {});
      } else {
        navigator.serviceWorker.register("/sw.js").then((r) => r.update().catch(() => {})).catch(() => {});
      }
    }
  } catch {}
  getHealth().catch(() => {});
  const P = await import("./privacy.js");
  P.startLock();
  await loadSettings();
  const embedInfo = window.__kitsuneEmbed;
  if (embedInfo?.theme && ["system", "light", "dark"].includes(embedInfo.theme)) {
    settings.theme = embedInfo.theme;
  }
  if (embedInfo?.accent) {
    settings.accent = embedInfo.accent;
  }
  P.startPrivacy();
  P.syncIncognitoUi();
  import("./a11y.js").then((m) => m.initA11y()).catch(() => {});
  await loadLibrary();
  renderNav();
  const inFrame = !!embedInfo?.inFrame;
  const deferIdle = (fn) => {
    if (!inFrame) return fn();
    if ("requestIdleCallback" in window) requestIdleCallback(fn, { timeout: 1500 });
    else setTimeout(fn, 250);
  };
  import("./iframe.js").then((m) => m.startIframeBridge()).catch(() => {});
  if (!LITE) deferIdle(() => import("./feedbadge.js").then((m) => m.start()).catch(() => {}));
  onLibraryChange(() => { renderNav(); if (!LITE) import("./feedbadge.js").then((m) => m.paint()).catch(() => {}); });
  onLibraryChange(() => updateNowPill().catch(() => {}));
  await route();
  import("./readers/audio.js").then((m) => m.restorePlayer()).catch(() => {});
  if (!LITE) {
    deferIdle(() => {
      import("./sync.js").then((s) => s.startAutoSync()).catch(() => {});
      import("./reminders.js").then((r) => r.startReminders()).catch(() => {});
      import("./plus/shell.js").then((x) => x.startShell()).catch(() => {});
      import("./ads.js").then((a) => a.startAds()).catch(() => {});
    });
  }
  const toolsPop = $("#topbar-tools-pop"), toolsBtn = $("#topbar-tools-btn");
  if (toolsPop && toolsBtn) {
    const placeToolsPop = () => {
      if (CSS.supports("position-anchor", "--kt5-tools")) return;
      const r = toolsBtn.getBoundingClientRect();
      toolsPop.style.top = `${Math.round(r.bottom + 8)}px`;
      toolsPop.style.right = `${Math.max(12, Math.round(innerWidth - r.right))}px`;
      toolsPop.style.left = "auto";
    };
    toolsPop.addEventListener("beforetoggle", (e) => { if (e.newState === "open") placeToolsPop(); });
    toolsPop.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) { try { toolsPop.hidePopover?.(); } catch {} }
    });
  }
  if (!LITE) {
    document.addEventListener("kitsune:stat", () => updateSideMomentum().catch(() => {}));
    document.addEventListener("kitsune:done", () => updateSideMomentum().catch(() => {}));
    const STICKER_ROUTES = new Set(["notebook", "den", "tools"]);
    const stickers = () => {
      const r = (location.hash.slice(1) || "home").split("/")[0];
      if (!STICKER_ROUTES.has(r)) return;
      import("./plus/core.js").then((m) => m.paintStickers()).catch(() => {});
    };
    addEventListener("hashchange", () => {
      const r = (location.hash.slice(1) || "home").split("/")[0];
      if (!STICKER_ROUTES.has(r)) { document.querySelectorAll(".px-stk").forEach((x) => x.remove()); return; }
      setTimeout(stickers, 450); setTimeout(stickers, 1300);
    });
    setTimeout(stickers, 700);
  }
  // Files opened with the installed app (desktop "Open with Kitsune").
  if ("launchQueue" in window) window.launchQueue.setConsumer(async (params) => {
    if (!params.files?.length) return;
    const results = await Promise.allSettled(params.files.map((handle) => handle.getFile()));
    const files = results.filter((result) => result.status === "fulfilled").map((result) => result.value);
    if (results.length !== files.length) toast("Some files couldn't be opened.");
    if (files.length) (await import("./views/link.js")).openImport(files);
  });
  shareReady = true;
  if (shareHash.test(location.hash)) pickUpShared(location.hash);
  else if (!LITE && !location.hash.startsWith("#list/")) {
    afterTosAccepted(async () => {
      if (topModal() || document.querySelector(".ob-overlay, .ob-spot-root")) return;
      try {
        const OB = await import("./onboarding.js");
        if (OB.shouldAutoOpenOnboarding()) return;
      } catch {}
      if (!topModal() && !document.querySelector(".ob-overlay, .ob-spot-root")) {
        import("./welcome.js").then((w) => w.maybeWelcome());
      }
    });
  }
  addEventListener("offline", () => toast("You're offline. Your library and saved volumes still work."));
  addEventListener("online", () => toast("Back online."));
  if (navigator.storage?.persist) navigator.storage.persisted().then((p) => { if (!p && lib.items.length > 3) navigator.storage.persist().catch(() => {}); }).catch(() => {});
}
start().catch((e) => { console.error(e); toast("Kitsune couldn't open its storage. " + e.message); });

// Restore True E-Ink display mode if enabled
try {
  if (localStorage.getItem("kitsune.einkMode.v1") === "1") {
    document.documentElement.classList.add("kt-eink");
  }
} catch {}
// Restore Reading Comfort & Accessibility prefs if enabled
try {
  if (localStorage.getItem("kitsune.comfortPrefs.v1")) {
    import("./reader-profiles.js").then((m) => m.applyComfortPrefs()).catch(() => {});
  }
} catch {}
// Restore Kitsune Membership cosmetics (exclusive themes, tier badge, glowing ring)
if (!LITE) {
  try {
    applyMembershipCosmetics();
    hydrateMembership().catch(() => {});
  } catch {}
}
