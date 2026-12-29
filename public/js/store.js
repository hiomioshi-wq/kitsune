// Everything Kitsune keeps lives in IndexedDB on this device:
//   items: every manga volume, book and audiobook on your shelf (with any files you added)
//   kv:    progress, bookmarks, highlights, stats, settings, tracking, copies, sources

import { api, getHealth, today, naturalCompare, getPdfjs, ls } from "./util.js";
import { dbName } from "./profiles.js";

const DB_NAME = dbName();
let dbp;
let useMemDb = false;
const memDb = { items: new Map(), kv: new Map() };
function isStorageBlockedError(err) {
  return !err || err.name === "SecurityError" || err.name === "InvalidStateError" || /access is denied|security|indexeddb/i.test(err.message || "");
}
function db() {
  if (useMemDb) return Promise.reject(new Error("MEM_DB"));
  if (dbp) return dbp;
  const opening = new Promise((res, rej) => {
    if (typeof indexedDB === "undefined") { useMemDb = true; return rej(new Error("MEM_DB")); }
    let r;
    try { r = indexedDB.open(DB_NAME, 1); }
    catch (err) { useMemDb = true; return rej(err); }
    let blocked = false;
    r.onupgradeneeded = () => {
      r.result.createObjectStore("items", { keyPath: "id" });
      r.result.createObjectStore("kv", { keyPath: "k" });
    };
    r.onsuccess = () => {
      const connection = r.result;
      if (blocked) {
        connection.close();
        return;
      }
      const release = () => { if (dbp === opening) dbp = undefined; };
      connection.onversionchange = () => { connection.close(); release(); };
      connection.onclose = release;
      res(connection);
    };
    r.onerror = () => {
      if (isStorageBlockedError(r.error)) useMemDb = true;
      rej(r.error);
    };
    r.onblocked = () => {
      blocked = true;
      rej(new Error("Close other Kitsune tabs and try again."));
    };
    setTimeout(() => {
      if (dbp === opening && r.readyState !== "done") {
        blocked = true;
        useMemDb = true;
        rej(new Error("MEM_DB"));
      }
    }, 1200);
  });
  dbp = opening;
  opening.catch(() => { if (dbp === opening) dbp = undefined; });
  return opening;
}
async function tx(store, mode, fn) {
  let d;
  try { d = await db(); }
  catch (err) {
    if (useMemDb || isStorageBlockedError(err)) {
      useMemDb = true;
      return null;
    }
    throw err;
  }
  return new Promise((res, rej) => {
    const t = d.transaction(store, mode);
    let req;
    try {
      req = fn(Array.isArray(store) ? t : t.objectStore(store));
    } catch (error) {
      t.abort();
      rej(error);
      return;
    }
    t.oncomplete = () => res(req?.result);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error || new Error("Storage is full. Free some space in Settings."));
  });
}
export const idb = {
  all: async (s) => useMemDb ? [...memDb[s].values()] : ((await tx(s, "readonly", (o) => o.getAll())) ?? [...memDb[s].values()]),
  get: async (s, k) => useMemDb ? memDb[s].get(k) : (await tx(s, "readonly", (o) => o.get(k))),
  put: async (s, v) => {
    if (useMemDb) { memDb[s].set(v[s === "items" ? "id" : "k"], v); return v; }
    const res = await tx(s, "readwrite", (o) => o.put(v));
    if (useMemDb) memDb[s].set(v[s === "items" ? "id" : "k"], v);
    return res;
  },
  del: async (s, k) => {
    if (useMemDb) { memDb[s].delete(k); return; }
    await tx(s, "readwrite", (o) => o.delete(k));
    if (useMemDb) memDb[s].delete(k);
  },
  clear: async (s) => {
    if (useMemDb) { memDb[s].clear(); return; }
    await tx(s, "readwrite", (o) => o.clear());
    if (useMemDb) memDb[s].clear();
  },
};
export const isEphemeralStorage = () => useMemDb;

// ---------- key/value with in-memory mirror ----------
const kvCache = new Map(), missingKv = Symbol("missing kv record");
export async function kvGet(k, d) {
  if (!kvCache.has(k)) {
    try {
      const record = await idb.get("kv", k);
      if (!kvCache.has(k)) kvCache.set(k, record ? record.v : missingKv);
    } catch {}
  }
  const value = kvCache.has(k) ? kvCache.get(k) : missingKv;
  return value === missingKv ? d : value;
}
const pendingKv = new Map();
function writeKv(k) {
  pendingKv.delete(k);
  idb.put("kv", { k, v: kvCache.get(k) }).catch(() => {});
}
export function kvSet(k, v) {
  kvCache.set(k, v);
  if (!pendingKv.has(k)) pendingKv.set(k, setTimeout(() => writeKv(k), 250));
}
export function kvFlush() {
  for (const [k, timer] of pendingKv) {
    clearTimeout(timer);
    writeKv(k);
  }
}
if (typeof addEventListener === "function") addEventListener("pagehide", kvFlush);

// ---------- settings ----------
export const DEFAULT_SETTINGS = {
  theme: "system", accent: "amber",
  manga: { mode: "single", dir: "rtl", fit: "height", offset: false, gap: false, gapSize: 16, oled: false, contrast: 100, saturate: 100, cropPct: 0, haptics: true, preload: 4, brightness: 100, warmth: 0, autoNext: true, hq: true },
  book: { theme: "paper", font: "literata", size: 19, lineHeight: 1.7, paraGap: 0.9, letterSpacing: 0, width: 36, align: "left", layout: "scroll", rate: 1, rsvpWpm: 350 },
  audio: { rate: 1, smartRewind: true, boost: 1, normalize: false, skipSilence: false, sleepFade: true, rates: {} },
  a11y: {
    motion: "system", font: "default", scale: "100",
    underline: false, focus: false, contrast: false, targets: false, shortcuts: true,
    worldAnnouncements: false, worldStepControls: false, untimedFishing: false,
    instantDialogue: false, explicitDialogueControls: false,
    colorFilter: "none", screenTint: "none", dimmer: "0",
    lineHeight: "default", letterSpacing: "default", wordSpacing: "default", paraSpacing: "default",
    toastDuration: "normal",
    readingRuler: false, readingRulerSubtle: false, bionicReading: false,
    noItalics: false, bigCursor: false, noTransparency: false,
    alwaysScrollbars: false, borderControls: false, simpleUi: false,
    pauseMedia: false, soundCaptions: false, ttsHelper: false,
    focusMode: false, readingBar: false, focusTrail: false,
    dwellClick: false, dwellMs: "1200", showLabels: false,
    loupe: false, visualFlash: false,
    contrastTheme: "none", measure: "default",
    highlightLinks: false, highlightHeadings: false,
    paraHighlight: false, highlightInputs: false,
    noSmoothScroll: false, crosshair: false,
    boldText: false, hideImages: false, oneHanded: "none",
    pageButtons: false, announceRoutes: false, muteAudio: false,
    quickBar: false, rulerColor: "accent", rulerHeight: "normal",
    showLandmarks: false, focusNumbers: false,
    readingMask: false, clickRipple: false, bigKbd: false,
  },
  world: { aiDialogue: true, aiCommands: true, aiProvider: "auto", mindControl: true, blackwoodPowers: true, walkSpeed: 1, overworldSpeed: 1, houndAggro: 1, weatherEffects: true, worldWeather: true, showMinimap: true, nightDarkness: "auto", lanternRadius: 1, worldZoom: 1, showPet: true, realmRewards: 1, realmRespawn: true, realmDamageNumbers: true, realmStaminaRegen: 1, autoHeal: false, worldEffects: "full", showRealmPet: true, realmDamageTaken: 1 },
  limits: { aiPerMin: 20, aiCooldown: 2, quarryPerDay: 4, arcadeCap: 250 },
  privacy: {
    blurOnHide: false,
    blurIdle: 0,
    discreetTitle: false,
    discreetTitleText: "Kitsune",
    discreetFavicon: false,
    idleLock: 0,
    clearOnLock: false,
    startIncognito: false,
    strictReferrer: false,
    stripCopyLinks: false,
    autoHttps: false,
    blockPrint: false,
    blurCovers: false,
    hideStats: false,
    warnExternal: false,
    privacyCurtain: false,
    historyRetention: 0,
  },
  goal: 20,
  yearGoal: 12,
};
// Titles finished this calendar year, for the reading challenge.
export async function finishedThisYear() {
  const st = await kvGet("stats", { days: {}, finished: [] });
  const y = new Date().getFullYear();
  return st.finished.filter((f) => new Date(f.at * 1000).getFullYear() === y);
}
export let settings = structuredClone(DEFAULT_SETTINGS);
export async function loadSettings() {
  const saved = await kvGet("settings", {});
  const s = saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  const settingsGroup = (key) => {
    const group = s[key];
    return group && typeof group === "object" && !Array.isArray(group) ? group : {};
  };
  settings = {
    ...structuredClone(DEFAULT_SETTINGS),
    ...s,
    manga: { ...DEFAULT_SETTINGS.manga, ...settingsGroup("manga") },
    book: { ...DEFAULT_SETTINGS.book, ...settingsGroup("book") },
    audio: { ...DEFAULT_SETTINGS.audio, ...settingsGroup("audio") },
    a11y: { ...DEFAULT_SETTINGS.a11y, ...settingsGroup("a11y") },
    world: { ...DEFAULT_SETTINGS.world, ...settingsGroup("world") },
    limits: { ...DEFAULT_SETTINGS.limits, ...settingsGroup("limits") },
    privacy: { ...DEFAULT_SETTINGS.privacy, ...settingsGroup("privacy") },
  };
  applyTheme();
  return settings;
}
export function saveSettings() { kvSet("settings", settings); applyTheme(); }
export const ACCENTS = {
  amber: ["#b8571b", "#f3a64c", "Fox amber"],
  vermilion: ["#c23b22", "#ff7a59", "Torii red"],
  sakura: ["#c2456f", "#f48fb1", "Sakura"],
  matcha: ["#4f7a28", "#a5d16b", "Matcha"],
  ai: ["#3e55c2", "#8fa2ff", "Ai indigo"],
  fuji: ["#7a4cc2", "#bb9bff", "Wisteria"],
  teal: ["#0f7d6e", "#3ecfb5", "Deep teal"],
  persimmon: ["#d1552c", "#ff8a50", "Persimmon"],
  koban: ["#9e7400", "#f4c44e", "Koban gold"],
  jade: ["#147a5e", "#4fe0b5", "Jade"],
  sky: ["#1a6ba3", "#6cb4ee", "Sky blue"],
  cyan: ["#0a7ea4", "#4fd8e8", "Ramune cyan"],
  plum: ["#87326e", "#e685c8", "Plum"],
  rose: ["#b82d4a", "#ff7a98", "Camellia rose"],
  coral: ["#c24938", "#ff8f7a", "Coral"],
  forest: ["#2f6e3a", "#78cc86", "Cedar green"],
  moss: ["#566b1e", "#b5d664", "Temple moss"],
  slate: ["#455a75", "#9db4d4", "Wet slate"],
};
// Accessibility: motion, a readable interface font, text size, link underlines and strong focus rings.
export function applyA11y() {
  const root = document.documentElement, a = settings.a11y || DEFAULT_SETTINGS.a11y;
  if (a.motion === "reduce") root.dataset.motion = "reduce"; else delete root.dataset.motion;
  if (a.font && a.font !== "default") root.dataset.uifont = a.font; else delete root.dataset.uifont;
  if (a.font === "dyslexic") loadDyslexicFont();
  root.style.fontSize = a.scale && a.scale !== "100" ? a.scale + "%" : "";
  root.classList.toggle("a11y-underline", !!a.underline);
  root.classList.toggle("a11y-focus", !!a.focus);
  root.classList.toggle("a11y-contrast", !!a.contrast);
  root.classList.toggle("a11y-targets", !!a.targets);
  import("./a11y.js").then((m) => m.applyA11yExtras(a)).catch(() => {});
}
let dysLoaded = false;
export function loadDyslexicFont() {
  if (dysLoaded) return;
  dysLoaded = true;
  for (const w of ["400", "700"]) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = `https://cdn.jsdelivr.net/npm/@fontsource/opendyslexic@5.1.0/${w}.css`; document.head.append(l); }
}

export function applyTheme() {
  const root = document.documentElement;
  applyA11y();
  if (root.dataset.lite === "1") {
    const lt = root.dataset.liteTheme;
    if (lt === "paper") root.setAttribute("data-theme", "light");
    else if (lt === "dark" || lt === "oled") root.setAttribute("data-theme", "dark");
    else if (settings.theme === "system") root.removeAttribute("data-theme");
    else if (settings.theme === "light" || settings.theme === "dark") root.setAttribute("data-theme", settings.theme);
    return;
  }
  if (settings.wallpaper || settings.wallpaperRotation || document.documentElement.style.getPropertyValue("--user-wallpaper")) {
    import("./wallpapers.js").then((W) => { W.applyWallpaper(settings); W.configureWallpaperRotation(settings, (next) => { saveSettings(); W.applyWallpaper(next); }); }).catch(() => {});
  }
  if (settings.wallpaper || (settings.uiSound && settings.uiSound !== "off") || settings.sfxOn || document.getElementById("kt-decor")) import("./cursors.js").then((D) => { D.applyDecor(settings); D.applySounds(settings); }).catch(() => {});
  const needCursor = (settings.cursor && settings.cursor !== "default") || (settings.cursorAuto && settings.cursorAuto !== "off") || document.getElementById("kt-cursor");
  // Custom and preset themes from the Theme studio ("preset:washi", "custom:<id>")
  if (/^(preset|custom):/.test(settings.theme)) {
    import("./themes.js").then((T) => { T.applyCustomTheme(settings.theme); if (needCursor) T.applyCursorFrom(settings, ls.get("customCursorUrl", "")); });
    ls.set("theme", [settings.theme, settings.accent]);
    return;
  }
  document.getElementById("kt-theme")?.remove();
  ls.set("themeCss", "");
  if (needCursor) import("./themes.js").then((T) => { T.applyCursorFrom(settings, ls.get("customCursorUrl", "")); });
  const night = nightNow();
  if (night != null) root.setAttribute("data-theme", night ? "dark" : "light");
  else if (settings.theme === "system") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", settings.theme);
  if (settings.accent === "custom" && /^#[0-9a-f]{6}$/i.test(settings.customAccent || "")) {
    root.style.setProperty("--accent-l", settings.customAccent);
    root.style.setProperty("--accent-d", `color-mix(in srgb, ${settings.customAccent} 70%, white)`);
  } else {
    const [light, dark] = ACCENTS[settings.accent] || ACCENTS.amber;
    root.style.setProperty("--accent-l", light);
    root.style.setProperty("--accent-d", dark);
  }
  ls.set("theme", [settings.theme, settings.accent]);
}

// ---------- library ----------
export const lib = { items: [], features: {}, folder: "" };
const listeners = new Set();
export const onLibraryChange = (fn) => (listeners.add(fn), () => listeners.delete(fn));
const emit = () => listeners.forEach((fn) => fn());

const SAMPLE = {
  id: "sample", type: "manga", title: "Vol 01 – How to Read", series: "Kitsune Sample", author: "Kitsune",
  source: { kind: "urls", urls: ["/sample/000.svg", "/sample/001.svg", "/sample/002.svg", "/sample/003.svg"] },
  pages: 4, origin: "Built-in sample", tags: [], status: "unread", rating: 0, link: null, added: 1,
};

export async function loadLibrary() {
  const storedItems = await idb.all("items");
  let items = Array.isArray(storedItems)
    ? storedItems.filter((item) => item && typeof item === "object" && !Array.isArray(item) && typeof item.id === "string" && item.id)
    : [];
  if (!ls.get("seeded", false)) {
    if (!items.some((i) => i.id === "sample")) { await idb.put("items", SAMPLE); items.push(SAMPLE); }
    ls.set("seeded", true);
  }
  // Every library starts with the first Kitsune Original manga chapter (once).
  // Inlined to avoid downloading & parsing the 2.8 MB originals catalog during boot.
  if (!ls.get("seededOriginals", false)) {
    if (!items.some((i) => i.id === "orig-kitsu-1")) {
      const it = {
        id: "orig-kitsu-1",
        type: "manga",
        title: "Kitsu Delivers · Ch. 1: The Letter With No Name",
        series: "Kitsu Delivers",
        volume: 1,
        author: "Kitsune Originals",
        cover: "/originals/kitsu-delivers-1/000.svg",
        description: "A young fox courier finds a letter with no name and follows its glow all the way to the sea. A short illustrated manga.",
        pages: 9,
        dir: "ltr",
        source: { kind: "urls", urls: Array.from({ length: 9 }, (_, i) => `/originals/kitsu-delivers-1/${String(i).padStart(3, "0")}.svg`) },
        origin: "Kitsune Original",
        credit: { creator: "Kitsune Originals", license: "Creative Commons Attribution 4.0 (CC BY 4.0)" },
        tags: ["kitsune originals"],
        status: "unread",
        rating: 0,
        added: 2,
      };
      await idb.put("items", it); items.push(it);
    }
    ls.set("seededOriginals", true);
  }
  const health = await getHealth();
  lib.features = health.features || {};
  if (lib.features.libraryFolder) {
    try {
      const d = await api("library");
      lib.folder = typeof d.folder === "string" ? d.folder : "";
      items = mergeServer(items, d.results);
    } catch {}
  }
  lib.items = items;
  emit();
  return items;
}

function mergeServer(items, serverVols) {
  const byId = new Map(items.map((i) => [i.id, i]));
  const live = new Set();
  const volumes = Array.isArray(serverVols)
    ? serverVols.filter((volume) => volume && typeof volume === "object" &&
      (typeof volume.id === "string" || typeof volume.id === "number") &&
      typeof volume.title === "string" && typeof volume.path === "string")
    : [];
  for (const v of volumes) {
    const id = "srv-" + v.id;
    live.add(id);
    const prev = byId.get(id);
    const item = {
      tags: [], status: "unread", rating: 0, link: null, ...(prev || {}),
      id, type: "manga", title: prev?.title || v.title, series: prev?.series || v.series,
      source: { kind: "server", id: v.id, path: v.path }, pages: v.pages, origin: "Library folder", added: prev?.added || v.added,
    };
    byId.set(id, item);
    if (!prev) idb.put("items", item).catch(() => {});
  }
  // Folder volumes that disappeared stay hidden but keep their notes.
  return [...byId.values()].filter((i) => i.source?.kind !== "server" || live.has(i.id));
}

export async function rescanFolder() {
  const result = await api("library/rescan", { method: "POST" });
  const d = result && typeof result === "object" ? result : {};
  lib.folder = typeof d.folder === "string" ? d.folder : "";
  const volumes = Array.isArray(d.results) ? d.results : [];
  lib.items = mergeServer(lib.items, volumes);
  emit();
  return volumes.length;
}

export const getItem = (id) => lib.items.find((i) => i.id === id);
export async function saveItem(item) {
  item.updated = Math.floor(Date.now() / 1000);
  await idb.put("items", item);
  const i = lib.items.findIndex((x) => x.id === item.id);
  if (i >= 0) lib.items[i] = item; else lib.items.push(item);
  emit();
  return item;
}
export async function saveItems(list) {
  const updated = Math.floor(Date.now() / 1000);
  await tx("items", "readwrite", (store) => {
    for (const item of list) store.put({ ...item, updated });
  });
  await loadLibrary();
}
// Removed titles wait in "Recently deleted" for 30 days (with their files and reading position) before they're gone.
const TRASH_DAYS = 30;
function recentTrash(record) {
  const cutoff = Date.now() - TRASH_DAYS * 86400_000;
  return (Array.isArray(record?.v) ? record.v : []).filter((entry) => entry?.item?.id && entry.at > cutoff);
}

export function getTrash() {
  return tx("kv", "readwrite", (store) => {
    const result = {};
    const request = store.get("trash");
    request.onsuccess = () => {
      result.result = recentTrash(request.result);
      if (request.result && result.result.length !== request.result.v?.length) {
        store.put({ k: "trash", v: result.result });
      }
    };
    return result;
  });
}

export async function restoreItem(id) {
  const restored = await tx(["items", "kv"], "readwrite", (transaction) => {
    const items = transaction.objectStore("items"), kv = transaction.objectStore("kv");
    const result = {};
    const request = kv.get("trash");
    request.onsuccess = () => {
      const list = recentTrash(request.result);
      const entry = list.find((x) => x.item.id === id);
      if (!entry) return;
      const existing = items.get(id);
      existing.onsuccess = () => {
        if (existing.result) return;
        items.put(entry.item);
        kv.put({ k: "trash", v: list.filter((x) => x.item.id !== id) });
        result.result = entry;
      };
    };
    return result;
  });
  if (!restored) return false;
  if (restored.progress) {
    const progress = readProgressMap(await allProgress());
    if (!Object.hasOwn(progress, id)) kvSet("progress", { ...progress, [id]: restored.progress });
    kvFlush();
  }
  lib.items = [...lib.items.filter((item) => item.id !== id), restored.item];
  emit();
  return true;
}

export function purgeTrash(id) {
  return tx("kv", "readwrite", (store) => {
    if (!id) return store.delete("trash");
    const request = store.get("trash");
    request.onsuccess = () => {
      store.put({ k: "trash", v: recentTrash(request.result).filter((entry) => entry.item.id !== id) });
    };
  });
}

export async function deleteItem(id) {
  const progress = readProgressMap(await allProgress());
  await tx(["items", "kv"], "readwrite", (transaction) => {
    const items = transaction.objectStore("items"), kv = transaction.objectStore("kv");
    const itemRequest = items.get(id);
    itemRequest.onsuccess = () => {
      const item = itemRequest.result;
      if (!item) return;
      items.delete(id);
      // Folder volumes come back on the next scan and skip the bin.
      if (item.source?.kind === "server") return;
      const request = kv.get("trash");
      request.onsuccess = () => {
        const list = recentTrash(request.result).filter((entry) => entry.item.id !== id);
        list.unshift({ item, progress: progress[id] || null, at: Date.now() });
        kv.put({ k: "trash", v: list });
      };
    };
  });
  lib.items = lib.items.filter((item) => item.id !== id);
  const latest = readProgressMap(await allProgress());
  if (Object.hasOwn(latest, id)) {
    const updated = { ...latest };
    delete updated[id];
    kvSet("progress", updated);
    kvFlush();
  }
  revokeItemUrls(id);
  emit();
}

export const seriesKey = (item) => (item.link?.anilistId ? "al-" + item.link.anilistId : "s-" + String(item.series || item.title).toLowerCase().trim());
export function seriesGroups(items = lib.items.filter((i) => i.type === "manga")) {
  const map = new Map();
  for (const it of items) {
    const k = seriesKey(it);
    if (!map.has(k)) map.set(k, { key: k, title: it.link?.title || it.series || it.title, link: it.link, items: [] });
    map.get(k).items.push(it);
  }
  for (const g of map.values()) g.items.sort((a, b) => naturalCompare(a.title, b.title));
  return [...map.values()];
}

// ---------- page sources ----------
const urlCache = new Map(); // "id:i" -> object URL
function revokeItemUrls(id) {
  for (const [k, u] of urlCache) if (k.startsWith(id + ":")) { URL.revokeObjectURL(u); urlCache.delete(k); }
}
function cacheUrl(key, blob) {
  if (!urlCache.has(key)) {
    urlCache.set(key, URL.createObjectURL(blob));
    if (urlCache.size > 400) { const [k, u] = urlCache.entries().next().value; URL.revokeObjectURL(u); urlCache.delete(k); }
  }
  return urlCache.get(key);
}

const pdfDocs = new Map();
async function pdfPage(item, i) {
  const key = item.id + ":" + i;
  if (urlCache.has(key)) return urlCache.get(key);
  const pdfjs = await getPdfjs();
  let doc = pdfDocs.get(item.id);
  if (!doc) {
    doc = await pdfjs.getDocument({ data: new Uint8Array(await item.source.blob.arrayBuffer()) }).promise;
    pdfDocs.set(item.id, doc);
    if (pdfDocs.size > 2) { const [k, d] = pdfDocs.entries().next().value; d.destroy?.(); pdfDocs.delete(k); }
  }
  const page = await doc.getPage(i + 1);
  const vp1 = page.getViewport({ scale: 1 });
  const scale = Math.min(3, 1800 / vp1.height);
  const vp = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(vp.width); canvas.height = Math.round(vp.height);
  await page.render({ canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
  const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.9));
  return cacheUrl(key, blob);
}

async function fetchedPage(item, url, i) {
  const s = item.source;
  const headers = s.auth ? { [lib.features.proxy && s.proxy ? "X-Kitsune-Auth" : "Authorization"]: s.auth } : {};
  const target = s.proxy && lib.features.proxy ? "/api/proxy?url=" + encodeURIComponent(url) : url;
  const key = item.id + ":" + i + ":" + target;
  if (urlCache.has(key)) return urlCache.get(key);
  const r = await fetch(target, { headers });
  if (!r.ok) throw new Error(`Page ${i + 1} didn't load (${r.status}).`);
  return cacheUrl(key, await r.blob());
}

export async function pageSrc(item, i) {
  const s = item.source;
  if (item.offline?.[i]) return cacheUrl(item.id + ":o" + i, item.offline[i]);
  switch (s.kind) {
    case "blobs": return cacheUrl(item.id + ":" + i, s.blobs[i]);
    case "urls": return s.urls[i];
    case "server": return `/api/library/${s.id}/pages/${i}`;
    case "pdf": return pdfPage(item, i);
    case "template": {
      let u = s.template.replace("{n}", i).replace("{pageNumber}", i + (s.base ?? 0)).replace("{maxWidth}", 1600);
      if (s.ia && !settings.manga.hq) u = u.replace("_w1400", "_w800");
      return s.auth || s.proxy ? fetchedPage(item, u, i) : u;
    }
    default: throw new Error("This item has no pages.");
  }
}
export function coverSrc(item) {
  if (item.coverBlob) return cacheUrl(item.id + ":cover" + (item.coverV || ""), item.coverBlob);
  const s = item.source || {};
  const cp = item.coverPage;
  if (cp != null) {
    if (item.offline?.[cp]) return cacheUrl(item.id + ":o" + cp, item.offline[cp]);
    if (s.kind === "blobs" && s.blobs[cp]) return cacheUrl(item.id + ":" + cp, s.blobs[cp]);
    if (s.kind === "urls" && s.urls[cp]) return s.urls[cp];
    if (s.kind === "server") return `/api/library/${s.id}/pages/${cp}`;
    if (s.kind === "template" && !s.auth && !s.proxy) return s.template.replace("{n}", cp).replace("{pageNumber}", cp + (s.base ?? 0)).replace("{maxWidth}", 400).replace("_w1400", "_w400");
  }
  if (item.cover) return item.cover;
  if (item.offline?.[0]) return cacheUrl(item.id + ":o0", item.offline[0]);
  if (s.kind === "blobs") return cacheUrl(item.id + ":0", s.blobs[0]);
  if (s.kind === "urls") return s.urls[0];
  if (s.kind === "server") return `/api/library/${s.id}/pages/0`;
  if (s.kind === "template" && !s.auth && !s.proxy) return s.template.replace("{n}", 0).replace("{pageNumber}", s.base ?? 0).replace("{maxWidth}", 400).replace("_w1400", "_w400");
  return item.link?.cover || null;
}

// ---------- offline copies ----------
// Which items can be saved for offline reading, and how each page is fetched.
export function canDownload(item) {
  const s = item.source || {};
  if (item.type !== "manga" || item.offline?.length) return false;
  return s.kind === "template" || (s.kind === "urls" && !!s.urls?.[0] && !s.urls[0].startsWith("/sample/")) || s.kind === "server";
}
function downloadUrl(item, i) {
  const s = item.source;
  if (s.kind === "template" && s.ia) return { url: `/api/ia/${encodeURIComponent(s.ia)}/page/${i}?w=${settings.manga.hq ? 1400 : 800}` };
  if (s.kind === "template") {
    const u = s.template.replace("{n}", i).replace("{pageNumber}", i + (s.base ?? 0)).replace("{maxWidth}", 1600);
    if (s.proxy && lib.features.proxy) return { url: "/api/proxy?url=" + encodeURIComponent(u), headers: s.auth ? { "X-Kitsune-Auth": s.auth } : {} };
    return { url: u, headers: s.auth ? { Authorization: s.auth } : {} };
  }
  if (s.kind === "urls") return { url: s.urls[i] };
  if (s.kind === "server") return { url: `/api/library/${s.id}/pages/${i}` };
  throw new Error("This item can't be saved for offline reading.");
}
export async function downloadItem(item, onProgress = () => {}, signal) {
  if (!Number.isInteger(item.pages) || item.pages < 1) throw new Error("This item has no pages to save.");
  const blobs = [];
  let bytes = 0;
  for (let i = 0; i < item.pages; i++) {
    if (signal?.aborted) throw new Error("Download stopped.");
    const { url, headers } = downloadUrl(item, i);
    if (!url) throw new Error(`Page ${i + 1} has no download URL.`);
    let r, tries = 0;
    while (true) {
      try { r = await fetch(url, { headers, signal }); if (r.ok || r.status === 404 || ++tries > 2) break; }
      catch (e) { if (signal?.aborted || ++tries > 2) throw new Error(`Page ${i + 1} couldn't be downloaded. ${url.startsWith("/") ? "Check your connection." : "The site hosting it doesn't allow downloads (CORS)."}`); }
      await new Promise((res) => setTimeout(res, 800 * tries));
    }
    if (!r.ok) throw new Error(`Page ${i + 1} couldn't be downloaded (${r.status}).`);
    const b = await r.blob();
    bytes += b.size;
    blobs.push(b);
    onProgress((i + 1) / item.pages, bytes);
  }
  if (signal?.aborted) throw new Error("Download stopped.");
  const current = getItem(item.id);
  if (!current) throw new Error("This item was removed from your library.");
  await saveItem({ ...current, offline: blobs, offlineBytes: bytes });
  return bytes;
}
export async function removeDownload(item) {
  const current = getItem(item.id);
  if (!current) return;
  const updated = { ...current };
  delete updated.offline;
  delete updated.offlineBytes;
  await saveItem(updated);
  for (const [k, u] of urlCache) if (k.startsWith(item.id + ":o")) { URL.revokeObjectURL(u); urlCache.delete(k); }
}

// ---------- Up Next queue ----------
export async function getQueue() { return (await kvGet("queue", [])).filter((id) => getItem(id)); }
export async function setQueue(ids) { kvSet("queue", [...new Set(ids)]); emit(); }
export async function toggleQueue(id) {
  const q = await getQueue();
  const has = q.includes(id);
  await setQueue(has ? q.filter((x) => x !== id) : [...q, id]);
  return !has;
}

// Makes a small JPEG cover from a page (used for PDFs and private sources).
export async function makeCoverBlob(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const scale = Math.min(1, 480 / img.naturalWidth);
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * scale); c.height = Math.round(img.naturalHeight * scale);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
}

// ---------- progress, bookmarks, highlights ----------
function cleanProgressMapWithFlag(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { clean: {}, changed: raw !== undefined && raw !== null };
  const clean = {};
  let changed = false;
  for (const [id, value] of Object.entries(raw)) {
    if (!id || !value || typeof value !== "object" || Array.isArray(value)) { changed = true; continue; }
    const { total, pos } = value;
    if (!Number.isSafeInteger(total) || total < 1 || total > 10_000_000 || !Number.isSafeInteger(pos)) { changed = true; continue; }
    const clampedPos = Math.max(0, Math.min(total - 1, pos));
    if (clampedPos !== pos) changed = true;
    const entry = { ...value, pos: clampedPos };
    if (!Number.isFinite(entry.updated) || entry.updated < 0) {
      if ("updated" in entry) { delete entry.updated; changed = true; }
    }
    if (Array.isArray(value.done)) {
      const deduped = [...new Set(value.done.filter((n) => Number.isSafeInteger(n) && n >= 0 && n < total))];
      if (deduped.length !== value.done.length) changed = true;
      entry.done = deduped;
    } else if (value.done !== undefined) {
      delete entry.done;
      changed = true;
    }
    clean[id] = entry;
  }
  return { clean, changed };
}
function cleanProgressMap(raw) {
  return cleanProgressMapWithFlag(raw).clean;
}
export async function getProgress(id) { return (await allProgress())[id] || null; }
export async function allProgress() {
  const raw = await kvGet("progress", {});
  const { clean, changed } = cleanProgressMapWithFlag(raw);
  if (changed) kvSet("progress", clean);
  return clean;
}
function readProgressMap(progress) {
  const latest = kvCache.get("progress");
  return cleanProgressMap(latest && latest !== missingKv ? latest : progress);
}
export async function setProgress(id, data, { finishedChapter = null } = {}) {
  if (settings.incognito) return; // incognito: nothing is recorded
  const progress = readProgressMap(await allProgress());
  const previous = progress[id];
  progress[id] = { ...previous, ...data, updated: Math.floor(Date.now() / 1000) };
  if (finishedChapter !== null) progress[id].done = [...new Set([...(previous?.done || []), finishedChapter])];
  kvSet("progress", progress);
  const item = getItem(id);
  if (item) {
    const done = data.total && (item.type === "audio"
      ? finishedChapter === data.total - 1
      : data.pos >= data.total - 1);
    let want = item.status || "unread";
    if (done) want = "completed";
    else if (want === "unread" || want === "plan") want = "reading";
    if (done) markFinished(id).catch(() => {});
    if (item.status !== want) { item.status = want; item.lastRead = Math.floor(Date.now() / 1000); saveItem(item).catch(() => {}); }
    else if (!item.lastRead || Date.now() / 1000 - item.lastRead > 60) { item.lastRead = Math.floor(Date.now() / 1000); idb.put("items", item).catch(() => {}); }
  }
}
export const progressPct = (p) => (p && p.total ? Math.min(100, Math.round(((p.pos + 1) / p.total) * 100)) : 0);

export async function getMarks(kind, id) { return ((await kvGet(kind, {}))[id] || []).slice(); }
export async function setMarks(kind, id, list) { const all = await kvGet(kind, {}); all[id] = list; kvSet(kind, all); }

// ---------- reading stats ----------
export async function logStat({ pages = 0, secs = 0, words = 0, listen = 0, itemId } = {}) {
  if (settings.incognito) return;
  const st = await kvGet("stats", { days: {}, finished: [] });
  // Time spent in each title, for "time spent" and the finish estimate on its page.
  if (itemId && (secs || listen)) { st.itemSecs ||= {}; st.itemSecs[itemId] = (st.itemSecs[itemId] || 0) + secs + listen; }
  const d = (st.days[today()] ||= { pages: 0, secs: 0, words: 0, listen: 0, items: [] });
  d.pages += pages; d.secs += secs; d.words += words; d.listen += listen;
  if (itemId && !d.items.includes(itemId)) d.items.push(itemId);
  // Activity by hour of day, in rough "seconds of reading" (a page counts as 30 s).
  const h = new Date().getHours();
  st.hours ||= Array(24).fill(0);
  st.hours[h] += secs + listen + pages * 30;
  kvSet("stats", st);
  document.dispatchEvent(new CustomEvent("kitsune:stat", { detail: { pages, secs, listen } }));
  if ((pages || secs) && new Date().getHours() < 4) kvSet("lateNight", true);
}
export async function markFinished(id) {
  if (settings.incognito) return;
  const st = await kvGet("stats", { days: {}, finished: [] });
  if (!st.finished.some((f) => f.id === id)) { st.finished.push({ id, at: Math.floor(Date.now() / 1000) }); kvSet("stats", st); document.dispatchEvent(new Event("kitsune:finished")); }
}
// Streak freezes: every full week of a streak earns one (you can hold two). A freeze is used up by itself
// to cover a day you missed, so one busy day doesn't wipe out a long streak.
export async function streak() {
  const st = await kvGet("stats", { days: {} });
  const fz = { have: 0, used: [], start: "", weeks: 0, ...(st.freeze || {}) };
  const before = JSON.stringify(fz);
  const usedSet = new Set(fz.used);
  const read = (k) => { const x = st.days?.[k]; return !!x && !!(x.pages || x.secs > 60 || x.listen > 60); };
  const active = (k) => read(k) || usedSet.has(k);
  const d = new Date();
  if (!active(today(d))) d.setDate(d.getDate() - 1);
  let n = 0, first = true;
  const saved = [];
  for (;;) {
    if (active(today(d))) { if (read(today(d))) n++; first = false; d.setDate(d.getDate() - 1); continue; }
    // A missed day: freezes cover it if the streak carries on just before the gap.
    if ((n > 0 || first) && fz.have > 0) {
      const probe = new Date(d), gap = [];
      while (gap.length < fz.have && !active(today(probe))) { gap.push(today(probe)); probe.setDate(probe.getDate() - 1); }
      if (gap.length && read(today(probe))) { fz.used.push(...gap); fz.have -= gap.length; saved.push(...gap); d.setTime(probe.getTime()); first = false; continue; }
    }
    break;
  }
  // Earn: one freeze per full week of this streak, up to two held at once.
  if (n) {
    const s = new Date(d); s.setDate(s.getDate() + 1);
    const start = today(s), weeks = Math.floor(n / 7);
    const prev = fz.start && fz.start >= start ? fz.weeks : 0; // the same streak (or one it grew into) keeps what it earned
    if (weeks > prev) fz.have = Math.min(2, fz.have + (weeks - prev));
    fz.start = start; fz.weeks = Math.max(prev, weeks);
  }
  fz.used = fz.used.filter((k) => Date.now() - new Date(k).getTime() < 400 * 86400_000);
  if (JSON.stringify(fz) !== before) { st.freeze = fz; await kvSet("stats", { ...st }); }
  if (saved.length) import("./util.js").then((u) => u.toast(`A streak freeze covered ${saved.length === 1 ? "a day you missed" : `${saved.length} days you missed`}. Your ${n}-day streak is safe.`, { ms: 6000 }));
  return n;
}
export async function streakFreezes() { return (await kvGet("stats", { days: {} })).freeze?.have || 0; }

// Mark titles read or unread by hand (for volumes you read elsewhere). This sets the position only: it doesn't
// add reading time or count towards stats, streaks or the Den.
export async function markRead(items, read = true) {
  const p = { ...(await kvGet("progress", {})) };
  const now = Math.floor(Date.now() / 1000);
  for (const it of items) {
    if (read) { const total = it.pages || p[it.id]?.total || 1; p[it.id] = { ...(p[it.id] || {}), pos: total - 1, total, updated: now }; it.status = "completed"; }
    else { Reflect.deleteProperty(p, it.id); it.status = "unread"; }
    await idb.put("items", it);
  }
  kvSet("progress", p);
  await loadLibrary();
}
// Seconds spent in one title, and a finish estimate from the pace so far.
export async function titleTime(id) {
  const st = await kvGet("stats", { days: {} });
  const secs = st.itemSecs?.[id] || 0;
  const pct = progressPct(await getProgress(id));
  const left = pct >= 3 && pct < 100 && secs > 120 ? (secs * (100 - pct)) / pct : null;
  // Recent pace in this title: average seconds per day over the days you opened it in the last two weeks.
  const recent = Object.entries(st.days || {}).filter(([d, v]) => (v.items || []).includes(id) && Date.now() - new Date(d).getTime() < 14 * 86400_000).length;
  const perDay = recent ? Math.max(300, secs / Math.max(recent, Object.values(st.days || {}).filter((v) => (v.items || []).includes(id)).length)) : null;
  const doneBy = left && perDay ? new Date(Date.now() + Math.ceil(left / perDay) * 86400_000) : null;
  return { secs, left, doneBy, pct };
}

// Tracks active reading time while a reader is open.
export function sessionTimer(itemId, kind = "secs") {
  let last = Date.now(), lastInput = Date.now(), stopped = false;
  const bump = () => (lastInput = Date.now());
  ["pointerdown", "keydown", "wheel", "touchstart", "scroll"].forEach((e) => addEventListener(e, bump, { passive: true, capture: true }));
  const tick = () => {
    const now = Date.now();
    if (!document.hidden && (kind === "listen" || now - lastInput < 180_000)) logStat({ [kind]: Math.round((now - last) / 1000), itemId });
    last = now;
  };
  const iv = setInterval(tick, 15_000);
  return { bump, stop() { if (stopped) return; stopped = true; tick(); clearInterval(iv); ["pointerdown", "keydown", "wheel", "touchstart", "scroll"].forEach((e) => removeEventListener(e, bump, { capture: true })); } };
}

// How many titles you'd expect to have finished by today for this year's goal. The goal is spread over the part of
// the year since you started reading in Kitsune, so someone who joins in November isn't told they're behind.
export async function expectedByNow(goal) {
  const now = new Date(), y = now.getFullYear();
  const jan1 = new Date(y, 0, 1), end = new Date(y + 1, 0, 1);
  const days = Object.keys((await kvGet("stats", { days: {} })).days || {}).filter((d) => d.startsWith(String(y))).sort();
  const first = days[0] ? new Date(days[0] + "T00:00:00") : now;
  const start = first > jan1 ? first : jan1;
  return Math.max(0, (goal * (now - start)) / Math.max(1, end - start));
}

// ---------- dark at night: a schedule for the light and dark themes ----------
// null when there's no schedule; otherwise whether it's night right now.
export function nightNow(d = new Date()) {
  const s = settings.nightSchedule; if (!s?.on) return null;
  const mins = (t) => { const [h, m] = String(t || "0:0").split(":").map(Number); return (h || 0) * 60 + (m || 0); };
  const now = d.getHours() * 60 + d.getMinutes(), from = mins(s.from || "20:00"), to = mins(s.to || "07:00");
  return from <= to ? now >= from && now < to : now >= from || now < to;
}
if (typeof document !== "undefined") { let lastNight = null; setInterval(() => { const n = nightNow(); if (n !== lastNight) { lastNight = n; if (n != null && !/^(preset|custom):/.test(settings.theme || "")) applyTheme(); } }, 60_000); }
