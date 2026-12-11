// Kitsune app entry: navigation, routing, global shortcuts.
import { navVisible, navPins } from "./plus/shell.js";
import { $, $$, esc, icon, modal, toast, topModal, applyTints, keepTabIn } from "./util.js";
import { loadSettings, loadLibrary, lib, onLibraryChange, settings, saveSettings } from "./store.js";
import { openPalette } from "./palette.js";
import { updateNowPill } from "./nowpill.js";
import { restorePlayer } from "./readers/audio.js";
import { currentProfile, getProfiles, isKids, switchProfile } from "./profiles.js";

const NAV_ALL = [
  ["home", "Home", "home"],
  ["library", "Library", "shelf"],
  ["manga", "Manga", "pages"],
  ["discover", "Discover", "compass"],
  ["comics", "Comics", "comics"],
  ["web", "Browser", "browser"],
  ["feeds", "Feeds", "list"],
  ["books", "Books", "book"],
  ["sessions", "Reading sessions", "clock"],
  ["wiki", "Wikis", "globe"],
  ["vn", "Visual novels", "book"],
  ["story", "Story games", "spark"],
  ["xmas", "Winterfest", "spark"],
  ["cybermonday", "Cyber Monday", "spark"],
  ["websim", "WebSim Celebration", "spark"],
  ["world", "Kitsune World", "atlas"],
  ["clubs", "Clubs & Club Wars", "fire"],
  ["shrine", "Fox Shrine", "tails"],
  ["lore", "Originals wiki", "list"],
  ["find", "Where to read", "search"],
  ["link", "Link & import", "link"],
  ["create", "Create", "edit"],
  ["ai", "Ask AI", "spark"],
  ["notebook", "Notebook", "highlight"],
  ["stats", "Stats", "chart"],
  ["tools", "Library tools", "sliders"],
  ["den", "Den", "tails"],
  ["treasury", "Treasury", "coin"],
  ["atlas", "Atlas", "atlas"],
  ["store", "App Store", "store"],
  ["plus", "Kitsune Plus", "spark"],
  ["studio", "Theme Studio", "sliders"],
  ["settings", "Settings", "gear"],
];
const NAV_GROUPS = [
  ["Reading", ["home", "library", "books", "sessions", "manga", "discover", "comics", "find"]],
  ["Stories & world", ["world", "clubs", "vn", "story", "lore", "den", "treasury", "atlas", "shrine", "websim", "xmas", "cybermonday"]],
  ["Workspace", ["link", "create", "notebook", "stats", "tools", "ai", "web", "feeds", "wiki", "store"]],
  ["Preferences", ["studio", "plus", "settings"]],
];
const TABBAR_ALL = ["home", "library", "books", "web", "world"];

const ROUTE_MODS = {
  home: "./views/home.js",
  library: "./views/library.js",
  item: "./views/library.js",
  series: "./views/library.js",
  discover: "./views/discover.js",
  comics: "./views/comics.js",
  web: "./views/web.js",
  feeds: "./views/feeds.js",
  manga: "./views/manga.js",
  books: "./views/books.js",
  sessions: "./views/sessions.js",
  gutenberg: "./views/books.js",
  scan: "./views/books.js",
  loc: "./views/books.js",
  audiobook: "./views/books.js",
  link: "./views/link.js",
  stats: "./views/stats.js",
  tools: "./views/tools.js",
  story: "./views/story.js",
  vn: "./views/vn.js",
  shrine: "./views/shrine.js",
  plus: "./views/plus.js",
  world: "./views/world.bundle.js",
  clubs: "./views/clubs.js",
  town: "./views/town.js",
  xmas: "./views/xmas.js",
  den: "./views/den.js",
  treasury: "./views/treasury.js",
  atlas: "./views/atlas.js",
  notebook: "./views/notebook.js",
  list: "./views/list.js",
  studio: "./views/studio.js",
  sources: "./views/sources.js",
  find: "./views/find.js",
  accounts: "./views/accounts.js",
  create: "./views/create.js",
  ai: "./views/ai.js",
  panels: "./views/mangacreator.js",
  "manga-studio": "./views/mangacreator.js",
  write: "./views/write.js",
  wiki: "./views/wiki.js",
  lore: "./views/lore.js",
  search: "./views/search.js",
  own: "./views/own.js",
  settings: "./views/settings.js",
  sanctuary: "./views/sanctuary.js",
  constellations: "./views/constellations.js",
  mythic: "./xmas/mythic.js",
  thanksgiving: "./views/thanksgiving.js",
  cybermonday: "./views/cybermonday.js",
  websim: "./views/websim.js",
  bingo: "./views/bingo.js",
  embed: "./views/embed.js",
  store: "./views/store.js",
};
const routes = Object.fromEntries(Object.entries(ROUTE_MODS).map(([k, p]) => [k, () => import(p)]));
async function checkAppUpdate() {
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    await registration?.update();
  } catch {}
}

const KIDS_HIDDEN = new Set(["discover", "manga", "ai", "feeds"]);
function profileChip() {
  const p = currentProfile(), init = esc([...p.name][0]?.toUpperCase() || "?");
  $("#profile-btn").innerHTML = `<span class="av" style="background:${esc(p.color)}">${init}</span><span>${esc(p.name)}<small>${p.kids ? "Kids profile" : getProfiles().length > 1 ? "Switch profile" : "Add a profile"}</small></span>`;
  const dot = $("#profile-btn-m"); dot.textContent = [...p.name][0]?.toUpperCase() || "?"; dot.style.background = p.color;
}
async function profileMenu(anchor) {
  const { menu } = await import("./util.js");
  const cur = currentProfile();
  menu(anchor, [
    ...getProfiles().filter((p) => p.id !== cur.id).map((p) => ({ label: `Switch to ${p.name}${p.kids ? " (kids)" : ""}`, icon: "next", run: () => leaveProfile(p.id) })),
    ...(cur.kids ? [] : [{ label: "Add a profile", icon: "plus", run: () => { location.hash = "settings/profiles"; } }, { label: "Manage profiles", icon: "gear", run: () => { location.hash = "settings/profiles"; } }]),
  ]);
}
// Leaving a kids profile can ask for the parent PIN.
async function leaveProfile(id) {
  const cur = currentProfile();
  if (!cur.kids || !cur.pin) return switchProfile(id);
  const { modal } = await import("./util.js");
  const m = modal({ title: "Parent PIN", body: `<form class="form" id="pin-f"><p class="muted" style="margin:0">Enter the PIN to leave ${esc(cur.name)}'s profile.</p><input class="field" id="pin-v" inputmode="numeric" maxlength="8" autocomplete="off" autofocus style="font:600 22px var(--f-mono);letter-spacing:.3em;text-align:center"><p class="status" id="pin-s"></p></form>`,
    actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="pin-f">Continue</button>` });
  $("#pin-f", m.root).onsubmit = (e) => { e.preventDefault(); if ($("#pin-v", m.root).value === cur.pin) switchProfile(id); else { $("#pin-s", m.root).className = "status err"; $("#pin-s", m.root).textContent = "That PIN isn't right."; } };
}

function renderNav() {
  const focused = document.activeElement?.closest("#nav a, #tabbar a, #mobile-more");
  const nav = focused?.closest("#nav, #tabbar");
  profileChip();
  const shown = navVisible();
  const available = NAV_ALL.filter(([r]) => shown.has(r) && !(isKids() && KIDS_HIDDEN.has(r)));
  const byRoute = new Map(available.map((entry) => [entry[0], entry]));
  const pins = [...new Set(navPins())].filter((r) => byRoute.has(r));
  const CORE_ROUTES = ["home", "library", "books", "manga", "web", "world", "den"];
  const coreList = CORE_ROUTES.filter((r) => byRoute.has(r) && !pins.includes(r));
  const prefList = ["studio", "plus", "settings"].filter((r) => byRoute.has(r) && !pins.includes(r));
  const used = new Set([...pins, ...coreList, ...prefList]);
  const moreGroups = NAV_GROUPS.map(([label, routes]) =>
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
    coreList.length ? `<div class="nav-group"><div class="nav-label">Library &amp; Read</div>${coreList.map((r) => link(r, "", true)).join("")}</div>` : "",
    moreGroups.length ? `<details class="nav-more" id="nav-more"${moreOpen ? " open" : ""}><summary class="nav-more-sum"><span>Explore &amp; tools</span><span class="nav-more-badge">${moreRoutes.size}</span></summary><div class="nav-more-body">${moreGroups.map(([label, routes]) => `<div class="nav-group"><div class="nav-label">${label}</div>${routes.map((r) => link(r, "", true)).join("")}</div>`).join("")}</div></details>` : "",
    prefList.length ? `<div class="nav-group"><div class="nav-label">Preferences</div>${prefList.map((r) => link(r, "", true)).join("")}</div>` : "",
  ].filter(Boolean).join("");
  $("#nav").innerHTML = sidebarHtml;
  $("#nav-more")?.addEventListener("toggle", (e) => {
    try { sessionStorage.setItem("kitsune.navMore", e.currentTarget.open ? "1" : "0"); } catch {}
  });
  const tabs = TABBAR_ALL.filter((r) => byRoute.has(r));
  const tabbar = $("#tabbar");
  tabbar.style.setProperty("--mobile-tabs", tabs.length + 1);
  tabbar.innerHTML = tabs.map((r) => link(r, r === "world" ? "World" : "")).join("") +
    `<button type="button" id="mobile-more" aria-haspopup="dialog">${icon("list")}<span>More</span></button>`;
  $("#mobile-more").onclick = () => {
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
  if (focused?.id === "mobile-more") $("#mobile-more").focus({ preventScroll: true });
  else if (nav) {
    [...nav.querySelectorAll("[data-route]")].find((a) => a.dataset.route === focused.dataset.route)?.focus({ preventScroll: true });
  }
  const f = lib.features;
  $("#side-note").textContent = f.host === "local" ? "Running on this computer · library folder on" : "Your files stay on this device";
  updateSideMomentum().catch(() => {});
}

async function updateSideMomentum() {
  const el = $("#side-momentum");
  if (!el) return;
  try {
    const [{ kvGet, streak }, { today }] = await Promise.all([import("./store.js"), import("./util.js")]);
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
const SECTION_OF = { own: "link", panels: "create", "manga-studio": "create", write: "create", studio: "settings", sources: "link", accounts: "link", item: "library", series: "library", gutenberg: "books", scan: "books", loc: "books", audiobook: "books" };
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
    tintObserver.observe(view, { childList: true, subtree: true });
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
    if (document.startViewTransition && !window.__kitsuneEmbed?.inFrame && !document.hidden && !(document.documentElement.dataset.motion === "reduce" || matchMedia("(prefers-reduced-motion: reduce)").matches) && seq > 1) {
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
  if (seq === renderSeq && name === "xmas") import("./xmas/fx.js").then((x) => x.decorate(name)).catch(() => {});
  // Celebrate a new tail on the fox, a moment after the page settles.
  if (seq === renderSeq) setTimeout(() => import("./den.js").then((d) => d.checkLevelUp()).catch(() => {}), 1200);
}
export const go = (hash) => { if (location.hash === "#" + hash) route(); else location.hash = hash; };
export const refresh = () => route();

window.addEventListener("hashchange", (event) => {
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
$("#theme-toggle-btn")?.addEventListener("click", () => {
  const dark = document.documentElement.dataset.theme === "dark" ||
    (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
  settings.theme = dark ? "light" : "dark";
  document.getElementById("kt-theme")?.remove();
  try { localStorage.setItem((currentProfile().id === "main" ? "kitsune." : `kitsune.${currentProfile().id}.`) + "themeCss", ""); } catch {}
  saveSettings();
  syncThemeBtn();
});
$("#theme-picker-btn")?.addEventListener("click", async () => {
  (await import("./themepicker.js")).openThemePicker(syncThemeBtn);
});
$("#embed-btn")?.addEventListener("click", () => {
  const cur = (location.hash.slice(1).split("?")[0]) || "home";
  go(cur.startsWith("embed") ? "embed" : "embed/" + cur);
});
$("#add-btn").addEventListener("click", async () => (await import("./views/link.js")).openImport());

document.addEventListener("keydown", (e) => {
  if (e.key !== "Tab" || e.target.closest?.(".pop")) return;
  keepTabIn(e, topModal()?.root || document.querySelector("#vn, #book:not([hidden]), #reader:not([hidden])"));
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
  const g = { 1: "home", 2: "library", 3: "discover", 4: "books", 5: "link", 6: "den", 7: "atlas", 8: "comics", 9: "web" }[e.key];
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
    ["Anywhere", [["⌘K  /", "Search everything"], ["1 – 5", "Home, Library, Discover, Books, Link"], ["6 / 7", "Den, Atlas"], ["?", "This list"], ["K", "Play or pause the audiobook"]]],
    ["Manga reader", [["← →", "Turn the page"], ["Space", "Next page"], ["Home / End", "First / last page"], ["T", "All pages"], ["B", "Bookmark"], ["Z  + −", "Zoom"], ["M", "Magnifier"], ["N", "Night colours"], ["G", "Guided view"], ["O", "Page text"], ["D", "Save page"], ["C", "Clip a panel"], ["A", "Auto-turn"], ["J", "Go to page"], ["K", "Note on this page"], ["L", "Notes and bookmarks"], ["I", "Your pace"], ["R", "Random page you have read"], ["W", "Cycle fit"], ["E", "Rotate page"], ["V", "All volumes"], ["U", "Goal for this sitting"], ["H", "Auto-hide controls"], ["Y", "Save spread"], ["X", "Contact sheet"], ["P", "Pages you lingered on"], ["Q", "Cast notebook"], ["/", "Quick menu"], ["[ ]", "Previous / next volume or chapter"], ["F", "Full screen"], ["S", "Settings"], ["?", "Help"], ["Esc", "Close"]]],
    ["Book reader", [["G", "Go to a percentage"], ["Q", "Quote card from selection"], ["W", "About this book"], ["K", "Quick menu"], ["V", "Chapter map"], ["H", "Highlights sheet"], ["C", "Cast notebook"], ["← →", "Turn the page (page layout)"], ["T", "Contents"], ["X", "X-Ray: people and places"], ["/", "Search in the book"], ["B", "Bookmark"], ["R", "Read aloud (each word lights up as it's read)"], ["S", "Sleep timer"], ["M", "Soundscape on / off"], ["A", "Auto-scroll"], ["[  ]", "Auto-scroll slower / faster"], ["L", "Reading ruler"], ["D", "Define, translate or look up"], ["+ −", "Text size"], ["Esc", "Close"]]],
    ["Flashcards", [["Space", "Show the meaning"], ["1", "Didn't know"], ["2", "Knew it"]]],
  ];
  import("./util.js").then(({ modal }) => modal({ title: "Keyboard shortcuts", wide: true, body: `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:24px">${groups.map(([t, rows]) =>
    `<div><h3 class="eyebrow" style="margin-bottom:10px">${t}</h3><div style="display:grid;gap:8px">${rows.map(([k, d]) => `<div style="display:flex;justify-content:space-between;gap:12px;font-size:14px"><span>${d}</span><span>${k.split("  ").map((x) => `<kbd>${x}</kbd>`).join(" ")}</span></div>`).join("")}</div></div>`).join("")}</div>` }));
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
  P.syncIncognitoUi();
  await loadLibrary();
  renderNav();
  const inFrame = !!embedInfo?.inFrame;
  const deferIdle = (fn) => {
    if (!inFrame) return fn();
    if ("requestIdleCallback" in window) requestIdleCallback(fn, { timeout: 1500 });
    else setTimeout(fn, 250);
  };
  import("./iframe.js").then((m) => m.startIframeBridge()).catch(() => {});
  deferIdle(() => import("./feedbadge.js").then((m) => m.start()).catch(() => {}));
  onLibraryChange(() => { renderNav(); import("./feedbadge.js").then((m) => m.paint()).catch(() => {}); });
  onLibraryChange(() => updateNowPill().catch(() => {}));
  await route();
  restorePlayer();
  deferIdle(() => {
    import("./sync.js").then((s) => s.startAutoSync()).catch(() => {});
    import("./reminders.js").then((r) => r.startReminders()).catch(() => {});
    import("./xmas/fx.js").then((x) => x.startXmas()).catch(() => {});
    import("./plus/shell.js").then((x) => x.startShell()).catch(() => {});
  });
  const paintCurrencyPill = (st) => {
    const pill = $("#currency-pill"), val = $("#currency-pill-val");
    if (!pill || !val || !st) return;
    const koban = Number(st.balance || 0).toLocaleString();
    const gold = Number(st.goldBalance || 0);
    val.textContent = gold > 0 ? `${koban} · ✨${gold.toLocaleString()}` : koban;
    pill.title = `${koban} Koban${gold > 0 ? ` · ${gold.toLocaleString()} Gold Koban` : ""} · Open Treasury`;
    pill.hidden = false;
  };
  document.addEventListener("kitsune:currency", (e) => paintCurrencyPill(e.detail));
  document.addEventListener("kitsune:stat", () => updateSideMomentum().catch(() => {}));
  document.addEventListener("kitsune:done", () => updateSideMomentum().catch(() => {}));
  import("./currency.js").then((c) => c.startCurrency().then(paintCurrencyPill)).catch(() => {});
  import("./clubs-data.js").then((c) => c.startClubs()).catch(() => {});
  const STICKER_ROUTES = new Set(["notebook", "den", "tools"]);
  const stickers = () => {
    const r = (location.hash.slice(1) || "home").split("/")[0];
    if (!STICKER_ROUTES.has(r)) return;
    import("./plus/make.js").then((m) => m.paintStickers()).catch(() => {});
  };
  addEventListener("hashchange", () => {
    const r = (location.hash.slice(1) || "home").split("/")[0];
    if (!STICKER_ROUTES.has(r)) { document.querySelectorAll(".px-stk").forEach((x) => x.remove()); return; }
    setTimeout(stickers, 450); setTimeout(stickers, 1300);
  });
  setTimeout(stickers, 700);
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
  else if (!location.hash.startsWith("#list/")) import("./welcome.js").then((w) => w.maybeWelcome());
  addEventListener("offline", () => toast("You're offline. Your library and saved volumes still work."));
  addEventListener("online", () => toast("Back online."));
  if (navigator.storage?.persist) navigator.storage.persisted().then((p) => { if (!p && lib.items.length > 3) navigator.storage.persist().catch(() => {}); }).catch(() => {});
}
start().catch((e) => { console.error(e); toast("Kitsune couldn't open its storage. " + e.message); });

// background daemons you set up in the browser
import("./daemons.js").then((d) => d.start()).catch(() => {});
