import { kvGet, kvSet } from "./store.js";
// Kitsune Browser, v116: a page cache and link prefetching.
//  - Back, forward and revisits show the page you already loaded at once, instead of fetching it again.
//  - If the network fails, the last copy of a page you had open is shown with a note, instead of an error.
//  - Hover (or touch) a link on the same site and its page is quietly fetched ahead, so the click is instant.
// Reload always fetches fresh. Pages with a sign-in cookie, and private browsing, are never cached.
const MAX_ENTRIES = 40, MAX_BYTES = 80 * 1024 * 1024, FRESH_MS = 15 * 60_000;
const store = new Map(); let bytes = 0;
const size = (r) => (r?.html?.length || 0) + (r?.text?.length || 0) + 2000;
const key = (u) => String(u).replace(/#.*$/, "");

function remove(k) {
  const entry = store.get(k);
  if (!entry) return false;
  store.delete(k);
  bytes -= entry.bytes;
  return true;
}

function trim() {
  while (store.size > MAX_ENTRIES || bytes > MAX_BYTES) remove(store.keys().next().value);
}

const cacheable = (r) => r && !(r.status >= 400) && !r.file && !r.private && !r.signedIn &&
  !r.setCookies?.length && (r.html || r.text);

export function get(url, { stale = false } = {}) {
  const k = key(url), entry = store.get(k);
  if (!entry || (!stale && Date.now() - entry.at > FRESH_MS)) return null;
  store.delete(k);
  store.set(k, entry);
  dirty = true;
  return entry;
}
export function put(url, r, { cookied = false, priv = false } = {}) {
  if (priv || cookied || !cacheable(r)) return;
  const k = key(url), entry = { r, at: Date.now(), bytes: size(r) };
  if (entry.bytes > MAX_BYTES) return;
  remove(k);
  store.set(k, entry);
  bytes += entry.bytes;
  trim();
  dirty = true;
}
export const drop = (url) => { if (remove(key(url))) dirty = true; };
export const ago = (e) => { const s = Math.round((Date.now() - e.at) / 1000); return s < 90 ? "just now" : s < 5400 ? Math.round(s / 60) + " min ago" : Math.round(s / 3600) + " h ago"; };

// ---------- prefetch ----------
const SKIP = /(log(out|off)|sign(out|off)|delete|remove|unsubscribe|cart|checkout|buy|download|\.(zip|pdf|exe|dmg|mp4|mp3|iso)(\?|$))/i;
let running = 0, generation = 0; const queued = new Set();
export function prefetch(url, fetcher) {
  const k = key(url);
  let disabled = false;
  try { disabled = localStorage.getItem("kitsune.webNoPrefetch") === "1"; } catch {}
  if (disabled || get(k) || queued.has(k) || running >= 2 || SKIP.test(url)) return;
  queued.add(k); running++;
  const currentGeneration = generation;
  Promise.resolve().then(() => fetcher(url)).then((r) => {
    if (generation === currentGeneration && cacheable(r)) { put(url, r); warm(r); }
  }).catch(() => {}).finally(() => { running--; queued.delete(k); });
}
export function watchLinks(root, base, fetcher, sameSiteOnly = true) {
  if (!root || root.__kbPrefetch) return;
  const baseUrl = new URL(base);
  root.__kbPrefetch = true;
  let timer = null;
  const aim = (e) => {
    const a = e.target.closest?.("a[href]"); if (!a) return; clearTimeout(timer);
    let u; try { u = new URL(a.getAttribute("href"), baseUrl); } catch { return; }
    if (!/^https?:$/.test(u.protocol) || (sameSiteOnly && u.origin !== baseUrl.origin) || u.href === base || (key(u.href) === key(baseUrl.href) && u.hash)) return;
    if (a.target === "_blank" && sameSiteOnly) return;
    timer = setTimeout(() => prefetch(u.href, fetcher), e.type === "touchstart" ? 0 : 160);
  };
  root.addEventListener("mouseover", aim, { passive: true }); root.addEventListener("touchstart", aim, { passive: true });
  root.addEventListener("mouseout", () => clearTimeout(timer), { passive: true });
}
export const stats = () => ({ pages: store.size, mb: +(bytes / 1048576).toFixed(1) });
export function clear() {
  generation++;
  store.clear();
  sheets.clear();
  inflight.clear();
  memos.clear();
  bytes = 0;
  sheetBytes = 0;
  dirty = false;
  kvSet("webPageStore", []);
}

// ---------- stylesheets: fetched once, reused by every page that links them ----------
const sheets = new Map(), inflight = new Map(); let sheetBytes = 0;
export function css(u) {
  const hit = sheets.get(u); if (hit && Date.now() - hit.at < 30 * 60_000) { sheets.delete(u); sheets.set(u, hit); return Promise.resolve(hit.text); }
  if (inflight.has(u)) return inflight.get(u);
  const currentGeneration = generation;
  const p = fetch("/api/browse/css?url=" + encodeURIComponent(u)).then(async (r) => {
    if (!r.ok) return null; const text = await r.text();
    if (currentGeneration !== generation) return text;
    const previous = sheets.get(u);
    if (previous) { sheetBytes -= previous.text.length; sheets.delete(u); }
    if (text.length > 16 * 1048576) return text;
    sheets.set(u, { text, at: Date.now() }); sheetBytes += text.length;
    while ((sheets.size > 120 || sheetBytes > 16 * 1048576) && sheets.size > 1) { const [k, v] = sheets.entries().next().value; sheets.delete(k); sheetBytes -= v.text.length; }
    return text;
  }).catch(() => null).finally(() => { if (inflight.get(u) === p) inflight.delete(u); });
  inflight.set(u, p); return p;
}
// Warm a prefetched page's stylesheets too, so it paints without waiting for them.
export function warm(r) {
  if (!r?.html) return; const base = r.url;
  for (const m of [...r.html.matchAll(/<link[^>]+rel=["']?stylesheet["']?[^>]*>/gi)].slice(0, 10)) {
    const h = m[0].match(/href=["']([^"']+)/i)?.[1]; if (!h) continue; let u; try { u = new URL(h.replace(/&amp;/g, "&"), base).href; } catch { continue; } css(u);
  }
}

// ---------- memo: the processed form of a stylesheet, so revisits skip the heavy rewriting ----------
const memos = new Map();
export const sig = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return s.length + ":" + (h >>> 0).toString(36); };
export function memo(key, fn) {
  if (memos.has(key)) { const v = memos.get(key); memos.delete(key); memos.set(key, v); return v; }
  const v = fn(); memos.set(key, v);
  while (memos.size > 80) memos.delete(memos.keys().next().value);
  return v;
}

// ---------- keep the newest pages on this device, so they open offline after a restart ----------
let dirty = false, restoration;
const SAVE_PAGES = 14, SAVE_BYTES = 14 * 1048576;
export function restore() {
  if (restoration) return restoration;
  const currentGeneration = generation;
  restoration = kvGet("webPageStore", []).then((list) => {
    if (generation !== currentGeneration || !Array.isArray(list)) return;
    const restored = new Map();
    for (const entry of list.slice().reverse()) {
      if (!entry?.u || !cacheable(entry.r)) continue;
      const k = key(entry.u), entryBytes = size(entry.r);
      if (store.has(k) || entryBytes > SAVE_BYTES) continue;
      restored.set(k, { r: entry.r, at: entry.at, bytes: entryBytes });
    }
    const recent = [...store];
    store.clear();
    for (const [k, entry] of restored) { store.set(k, entry); bytes += entry.bytes; }
    for (const [k, entry] of recent) store.set(k, entry);
    trim();
  }).catch(() => {});
  return restoration;
}
export function persist() {
  if (!dirty) return; dirty = false;
  try {
    const out = []; let total = 0;
    for (const [u, e] of [...store.entries()].reverse()) { if (out.length >= SAVE_PAGES) break; if (total + e.bytes > SAVE_BYTES) continue; if (e.r.private || e.r.signedIn) continue; if (e.r.html && e.r.html.length > 3_000_000) continue; out.push({ u, at: e.at, r: { url: e.r.url, status: e.r.status, kind: e.r.kind, html: e.r.html, text: e.r.text, ctype: e.r.ctype, adapted: e.r.adapted } }); total += e.bytes; }
    kvSet("webPageStore", out);
  } catch {}
}
export const markDirty = () => { dirty = true; };
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => { if (document.hidden) persist(); });
  setInterval(persist, 90_000);
}
