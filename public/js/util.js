// Small shared helpers.

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const naturalCompare = (a, b) => String(a ?? "").localeCompare(String(b ?? ""), undefined, { numeric: true, sensitivity: "base" });
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
export const uid = (p = "") => p + (crypto.randomUUID ? crypto.randomUUID().slice(0, 13) : Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
// Canonical FNV-1a 32-bit hash & seeded PRNG (shared across World, VN, Xmas, Alerts).
export function hashStr(s) {
  const str = String(s ?? "");
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}
export function rngFor(seed) {
  let h = hashStr(seed);
  return () => {
    h = (Math.imul(h ^ (h >>> 13), 1274126177) + 7) >>> 0;
    return h / 4294967296;
  };
}
export const slugify = (s, fallback = "item", max = 60) =>
  String(s || fallback).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, max) || fallback;
export async function copyText(text, okMsg = "Copied.", errMsg = "Couldn't copy here.") {
  try {
    await navigator.clipboard.writeText(String(text ?? ""));
    if (okMsg) toast(okMsg);
    return true;
  } catch {
    if (errMsg) toast(errMsg);
    return false;
  }
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const IMG_RE = /\.(jpe?g|png|webp|gif|avif|svg|bmp)$/i;
export const icon = (name, cls = "") => `<svg class="i ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

// Per-profile key prefix (see profiles.js; kept inline to avoid an import cycle).
const LS_PREFIX = (() => { try { const id = JSON.parse(localStorage.getItem("kitsune.profile") || '"main"'); return id === "main" ? "kitsune." : `kitsune.${id}.`; } catch { return "kitsune."; } })();
export const ls = {
  get(k, d) { try { const v = localStorage.getItem(LS_PREFIX + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(LS_PREFIX + k, JSON.stringify(v)); } catch {} },
};

export async function api(path, opts = {}) {
  let res;
  try { res = await fetch("/api/" + path, opts); }
  catch { throw new Error("Kitsune's server isn't reachable. Check your connection."); }
  const type = res.headers.get("content-type") || "";
  const data = type.includes("json") ? await res.json().catch(() => null) : await res.text();
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status}).`);
  return data;
}

let health;
export const getHealth = () => (health ??= api("health").catch(() => { health = undefined; return { features: {} }; }));

// ---------- formatting ----------
export const plural = (n, one, many = one + "s") => `${Number(n).toLocaleString()} ${n === 1 ? one : many}`;
export const flipName = (n) => { const [last, first] = String(n).split(", "); return first ? `${first.replace(/\s*\(.*\)/, "")} ${last}` : n; };
export function fmtDuration(secs) {
  secs = Math.round(secs || 0);
  const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60), s = secs % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
}
export function fmtMinutes(secs) {
  const m = Math.round((secs || 0) / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
}
export function timeAgo(sec) {
  if (!sec) return "";
  const d = Date.now() / 1000 - sec;
  if (d < 60) return "just now";
  if (d < 3600) return `${Math.floor(d / 60)} min ago`;
  if (d < 86400) return `${Math.floor(d / 3600)} h ago`;
  if (d < 86400 * 7) return `${Math.floor(d / 86400)} d ago`;
  return new Date(sec * 1000).toLocaleDateString(undefined, { month: "short", day: "numeric", year: d > 86400 * 300 ? "numeric" : undefined });
}
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export function fmtBytes(b) {
  if (!b) return "0 B";
  const u = ["B", "KB", "MB", "GB"]; let i = 0;
  while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
  return `${b.toFixed(b < 10 && i ? 1 : 0)} ${u[i]}`;
}

// ---------- toast ----------
let toastTimer, toastAnnouncement;
export function toast(msg, { action, onAction, ms = 3600 } = {}) {
  document.dispatchEvent(new CustomEvent("kitsune:toast", { detail: msg }));
  const t = $("#toast"), status = $("#toast-status");
  if (status) {
    status.textContent = "";
    clearTimeout(toastAnnouncement);
    toastAnnouncement = setTimeout(() => { status.textContent = action ? msg + " Action available: " + action + "." : msg; }, 50);
  }
  let effMs = ms;
  try {
    const mode = JSON.parse(localStorage.getItem(LS_PREFIX + "settings") || "{}")?.a11y?.toastDuration;
    if (mode === "sticky") effMs = 0;
    else if (mode === "long") effMs = Math.max(ms * 2.5, 9000);
  } catch {}
  t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button" data-toast-act>${esc(action)}</button>` : ""}${effMs === 0 ? `<button type="button" data-toast-dismiss aria-label="Dismiss notification">Dismiss</button>` : ""}`;
  t.hidden = false;
  if (action) $("[data-toast-act]", t).onclick = () => { t.hidden = true; onAction?.(); };
  if (effMs === 0) $("[data-toast-dismiss]", t).onclick = () => { t.hidden = true; };
  clearTimeout(toastTimer);
  if (effMs > 0) {
    const dismiss = () => {
      if (t.matches(":hover, :focus-within")) { toastTimer = setTimeout(dismiss, 1000); return; }
      t.hidden = true;
    };
    toastTimer = setTimeout(dismiss, effMs);
  }
}

// ---------- modal ----------
let modalStack = [], modalId = 0;
const focusable = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex], [contenteditable="true"]';
const visible = (element) => !element.closest("[hidden], [inert]") &&
  element.getClientRects().length > 0 && getComputedStyle(element).visibility === "visible";

export function keepTabIn(event, root) {
  if (event.key !== "Tab" || !root) return;
  const controls = [...root.querySelectorAll(focusable)].filter((node) =>
    node.tabIndex >= 0 && !node.matches(":disabled") && visible(node));
  const first = controls[0], last = controls.at(-1), active = document.activeElement;
  if (controls.length && controls.includes(active) && (event.shiftKey ? active !== first : active !== last)) return;
  event.preventDefault();
  (event.shiftKey ? last || root : first || root).focus();
}
export function modal({ title, body, wide = false, onClose, actions = "" }) {
  const root = document.createElement("div");
  root.className = "modal";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.tabIndex = -1;
  const titleId = "kt-modal-title-" + ++modalId;
  root.setAttribute("aria-labelledby", titleId);
  root.innerHTML = `<div class="modal-scrim" data-close></div>
    <div class="modal-card ${wide ? "wide" : ""}">
      <header class="modal-head"><h2 class="h3" id="${titleId}">${esc(title)}</h2><button class="icon-btn" type="button" data-close aria-label="Close">${icon("x")}</button></header>
      <div class="modal-body">${body}</div>
      ${actions ? `<footer class="modal-foot">${actions}</footer>` : ""}
    </div>`;
  const prev = document.activeElement;
  document.body.append(root);
  const close = () => {
    if (!root.isConnected) return;
    const wasTop = topModal() === api;
    root.remove();
    modalStack = modalStack.filter((entry) => entry !== api);
    document.dispatchEvent(new Event("kitsune:close"));
    onClose?.();
    if (!wasTop || document.activeElement !== document.body) return;
    const next = topModal()?.root;
    if (prev?.isConnected && (!next || next.contains(prev)) && visible(prev)) prev.focus();
    else (next || $("#view"))?.focus({ preventScroll: true });
  };
  const api = { root, close };
  root.addEventListener("click", (event) => {
    if (topModal() === api && event.target.closest("[data-close]")) close();
  });
  modalStack.push(api);
  document.dispatchEvent(new Event("kitsune:open"));
  requestAnimationFrame(() => {
    if (topModal() !== api || root.contains(document.activeElement)) return;
    const initial = [...root.querySelectorAll("[autofocus], .modal-body :is(input, select, textarea, button)")].find(
      (control) => !control.matches(":disabled") && visible(control)
    );
    (initial || root.querySelector("button[data-close]")).focus();
  });
  return api;
}
export const topModal = () => modalStack.at(-1);

// Confirmation built into the page (browser confirm() is avoided).
export function confirmBox(title, text, okLabel = "Delete", danger = true) {
  return new Promise((resolve) => {
    let done = false;
    const m = modal({
      title, body: `<p class="muted">${esc(text)}</p>`,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn ${danger ? "btn-danger" : "btn-accent"}" type="button" data-ok>${esc(okLabel)}</button>`,
      onClose: () => { if (!done) resolve(false); },
    });
    $("[data-ok]", m.root).onclick = () => { done = true; m.close(); resolve(true); };
  });
}

// Simple popover menu anchored to a button.
let closeMenu;
export function menu(anchor, items) {
  closeMenu?.();
  if (!items.some((item) => item !== "-")) return;
  const pop = document.createElement("div");
  pop.className = "pop";
  pop.setAttribute("role", "menu");
  pop.setAttribute("aria-label", anchor.getAttribute("aria-label") || anchor.title || anchor.textContent.trim() || "Options");
  anchor.setAttribute("aria-haspopup", "menu");
  anchor.setAttribute("aria-expanded", "true");
  pop.innerHTML = items.map((it, i) => (it === "-" ? `<hr role="separator">` : `<button type="button" role="menuitem" tabindex="-1" data-i="${i}" class="${it.danger ? "danger" : ""}">${it.icon ? icon(it.icon) : ""}<span>${esc(it.label)}</span></button>`)).join("");
  document.body.append(pop);
  const r = anchor.getBoundingClientRect();
  const w = pop.offsetWidth, h = pop.offsetHeight;
  pop.style.left = clamp(r.right - w, 8, innerWidth - w - 8) + "px";
  pop.style.top = (r.bottom + h + 8 > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + "px";
  const buttons = $$("button", pop);
  const off = (event) => { if (!pop.contains(event.target)) close(); };
  const close = (restore = false) => {
    closeMenu = null;
    document.removeEventListener("pointerdown", off, true);
    anchor.setAttribute("aria-expanded", "false");
    pop.remove();
    if (restore) anchor.focus({ preventScroll: true });
  };
  closeMenu = close;
  document.addEventListener("pointerdown", off, true);
  pop.addEventListener("click", (event) => {
    const button = event.target.closest("[data-i]");
    if (!button) return;
    close(true);
    items[Number(button.dataset.i)].run();
  });
  pop.addEventListener("keydown", (event) => {
    if (event.key === "Escape" || event.key === "Tab") {
      if (event.key === "Escape") event.preventDefault();
      close(true);
      return;
    }
    const index = buttons.indexOf(document.activeElement);
    const next = { ArrowDown: (index + 1) % buttons.length, ArrowUp: (index - 1 + buttons.length) % buttons.length, Home: 0, End: buttons.length - 1 }[event.key];
    if (typeof next === "number") { event.preventDefault(); buttons[next].focus(); }
  });
  buttons[0].focus();
}

// Lazy-load a classic script once.
const scripts = {};
export function loadScript(src) {
  return (scripts[src] ??= new Promise((res, rej) => {
    if ([...document.scripts].some((x) => x.src === src)) return res();
    const s = document.createElement("script");
    s.src = src; s.onload = res; s.onerror = () => { delete scripts[src]; rej(new Error("A helper library failed to load. Check your connection.")); };
    document.head.append(s);
  }));
}
// Shared file download helper (accepts a Blob or raw string/data).
export function downloadBlob(data, name, type = "application/octet-stream") {
  const blob = data instanceof Blob ? data : new Blob([data], { type });
  const a = document.createElement("a");
  const url = URL.createObjectURL(blob);
  a.href = url; a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 20_000);
}
// Shared sleep timer menu for Audiobook & Book Read-Aloud players.
export function openSleepMenu(anchor, { minutes = [10, 15, 30, 45, 60], active = false, onMinutes, onChapter, onSnooze, onOff, chapterLabel = "At the end of this chapter", itemIcon } = {}) {
  if (!anchor) return;
  const rows = [
    ...(active && onSnooze ? [{ label: "+5 minutes (snooze)", ...(itemIcon && { icon: "sleep" }), run: onSnooze }] : []),
    ...minutes.map((m) => ({ label: `Stop in ${m} minutes`, ...(itemIcon && { icon: "sleep" }), run: () => onMinutes(m) })),
    ...(onChapter ? [{ label: chapterLabel, ...(itemIcon && { icon: "toc" }), run: onChapter }] : []),
    ...(active && onOff ? ["-", { label: "Turn off sleep timer", ...(itemIcon && { icon: "x" }), run: onOff }] : []),
  ];
  menu(anchor, rows);
}
export const JSZIP = "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";
export const PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
export const PDFJS_WORKER = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
export async function getJSZip() { await loadScript(JSZIP); return window.JSZip; }
export async function getPdfjs() {
  await loadScript(PDFJS);
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
  return window.pdfjsLib;
}

// Cover image or a typographic placeholder.
export function coverHtml(src, title, { color = "", badge = "", own = false, pct = 0, alt = "" } = {}) {
  return `<div class="cover" style="${color ? `--cc:${esc(color)}` : ""}">
    ${src ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.remove()">` : ""}
    <div class="cover-blank"><span>${esc(title)}</span></div>
    ${badge ? `<span class="badge">${esc(badge)}</span>` : ""}
    ${own ? `<span class="badge badge-own">${icon("check")}Owned</span>` : ""}
    ${pct ? `<span class="bar"><i style="width:${pct}%"></i></span>` : ""}
  </div>`;
}

export function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

// Content notes an author put at the top of a text ("Trigger warning: ..." or "Content warning: ...").
export function contentNotes(text) {
  const m = /^[ \t]*(?:trigger|content) warnings?:[ \t]*(.+)$/im.exec(String(text || "").slice(0, 2500));
  return m ? m[1].trim() : "";
}

// The main colour of a cover, used to tint the page around it (book pages, the home hero, series banners).
// Weighted toward saturated mid-tones so a dark border or white title doesn't win. Cached per image.
// Resolves to null when the image can't be read (for example a cover served without CORS).
const tintCache = new Map();
let tintCtx = null;
function getTintCtx() {
  if (!tintCtx) {
    const c = document.createElement("canvas");
    c.width = 24; c.height = 36;
    tintCtx = c.getContext("2d", { willReadFrequently: true });
  }
  return tintCtx;
}
export function coverTint(src) {
  if (!src) return Promise.resolve(null);
  if (tintCache.has(src)) return tintCache.get(src);
  if (tintCache.size > 200) tintCache.delete(tintCache.keys().next().value);
  const p = new Promise((resolve) => {
    const img = new Image();
    if (/^https?:/i.test(src) && !src.startsWith(location.origin)) img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      try {
        const x = getTintCtx();
        x.clearRect(0, 0, 24, 36);
        x.drawImage(img, 0, 0, 24, 36);
        const d = x.getImageData(0, 0, 24, 36).data;
        let r = 0, g = 0, b = 0, w = 0;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 128) continue;
          const R = d[i], G = d[i + 1], B = d[i + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B);
          const sat = mx ? (mx - mn) / mx : 0, lum = (mx + mn) / 510;
          const wt = 0.12 + sat * sat * 3 * Math.max(0, 1 - Math.abs(lum - 0.5) * 1.5);
          r += R * wt; g += G * wt; b += B * wt; w += wt;
        }
        if (!w) return resolve(null);
        // Keep the cover's hue but make it usable as a wash: enough colour, mid lightness.
        const R = r / w / 255, G = g / w / 255, Bl = b / w / 255;
        const mx = Math.max(R, G, Bl), mn = Math.min(R, G, Bl), dl = mx - mn;
        const L = (mx + mn) / 2, S = dl ? dl / (1 - Math.abs(2 * L - 1)) : 0;
        if (S < 0.06) return resolve(null); // a grey cover: let the page keep its accent
        let H = !dl ? 0 : mx === R ? ((G - Bl) / dl) % 6 : mx === G ? (Bl - R) / dl + 2 : (R - G) / dl + 4;
        H = Math.round(H * 60 + 360) % 360;
        const sat = Math.round(Math.min(78, Math.max(42, S * 100))), lit = Math.round(Math.min(58, Math.max(44, L * 100)));
        resolve(`hsl(${H} ${sat}% ${lit}%)`);
      } catch { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
  tintCache.set(src, p);
  return p;
}
// Give every [data-tint] element under root a --tint from its cover. Safe to call repeatedly.
export function applyTints(root) {
  root?.querySelectorAll?.("[data-tint]:not([data-tinted])").forEach((el) => {
    el.setAttribute("data-tinted", "");
    coverTint(el.dataset.tint).then((t) => { if (t) el.style.setProperty("--tint", t); });
  });
}
