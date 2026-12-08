// Kitsune App Store & Extension Runtime:
// Manages catalog merging, community submissions, reviews, installs, theme previews, and sandboxed Mini-App execution.
import { $, esc, icon, modal, toast, uid } from "./util.js";
import { kvGet, kvSet, lib, applyTheme } from "./store.js";
import { parseMeta } from "./userscripts.js";
import { STORE_CATALOG } from "./store-catalog.js";

const INSTALLED_KEY = "extensions.installed";
const LOCAL_SUB_KEY = "extensions.local";
const LOCAL_REV_KEY = "extensions.localReviews";
const LOCAL_INST_KEY = "extensions.localInstalls";

export async function getInstalledMap() {
  const m = await kvGet(INSTALLED_KEY, {});
  return m && typeof m === "object" ? m : {};
}

async function setInstalledMap(m) {
  await kvSet(INSTALLED_KEY, m);
}

export async function fetchStoreCatalog() {
  let server = { extensions: [], stats: {} };
  try {
    const r = await fetch("/api/extensions", { cache: "no-store" });
    if (r.ok) server = await r.json();
  } catch {}

  const localSubs = (await kvGet(LOCAL_SUB_KEY, [])) || [];
  const localRevs = (await kvGet(LOCAL_REV_KEY, {})) || {};
  const localInst = (await kvGet(LOCAL_INST_KEY, {})) || {};
  const installedMap = await getInstalledMap();

  const byId = new Map();
  for (const item of STORE_CATALOG) byId.set(item.id, { ...item, sourceOrigin: "curated" });
  for (const item of localSubs) if (item?.id) byId.set(item.id, { ...item, community: true, sourceOrigin: "local" });
  for (const item of (server.extensions || [])) if (item?.id) byId.set(item.id, { ...item, community: true, sourceOrigin: "server" });

  const items = [];
  for (const ext of byId.values()) {
    const srvStat = server.stats?.[ext.id] || {};
    const locRevs = localRevs[ext.id] || [];
    const seenRevIds = new Set();
    const allReviews = [...locRevs, ...(srvStat.reviews || []), ...(ext.baseReviews || [])].filter((rv) => {
      if (!rv?.id || seenRevIds.has(rv.id)) return false;
      seenRevIds.add(rv.id);
      return true;
    });
    allReviews.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    const installs = (ext.baseInstalls || 0) + (srvStat.installs || 0) + (localInst[ext.id] || 0);
    let avgRating = ext.baseRating || 0;
    if (allReviews.length) {
      const sum = allReviews.reduce((s, r) => s + (Number(r.rating) || 5), 0);
      avgRating = Number((sum / allReviews.length).toFixed(1));
    } else if (!avgRating) {
      avgRating = 5.0;
    }

    items.push({
      ...ext,
      installs,
      reviews: allReviews,
      reviewCount: allReviews.length,
      rating: avgRating,
      installed: !!installedMap[ext.id],
      installedRecord: installedMap[ext.id] || null,
    });
  }
  return items;
}

export async function installExtension(ext) {
  const installed = await getInstalledMap();
  const now = Date.now();

  if (ext.kind === "userscript" || ext.kind === "userstyle") {
    const kind = ext.kind === "userstyle" ? "style" : "script";
    const meta = parseMeta(ext.code);
    if (!meta.name) meta.name = ext.name;
    if (!meta.version) meta.version = ext.version || "1.0.0";
    if (!meta.description) meta.description = ext.tagline || "";
    if (!meta.author) meta.author = ext.author || "";
    if (!meta.match.length && !meta.include.length) meta.match = ["*://*/*"];

    const list = (await kvGet("userscripts", [])) || [];
    const usId = installed[ext.id]?.targetId || `us-store-${ext.id}`;
    const rec = {
      id: usId,
      kind,
      code: ext.code,
      meta,
      enabled: true,
      source: `kitsune-store://${ext.id}`,
      requires: {},
      installed: now,
      updated: now,
    };
    const exists = list.some((x) => x.id === usId);
    await kvSet("userscripts", exists ? list.map((x) => (x.id === usId ? rec : x)) : [...list, rec]);
    installed[ext.id] = { id: ext.id, kind: ext.kind, targetId: usId, version: ext.version, installedAt: now };
  } else if (ext.kind === "source") {
    let cfg = ext.sourceConfig;
    if (!cfg && ext.code) {
      try { cfg = JSON.parse(ext.code); } catch {}
    }
    if (!cfg || !cfg.type || !(cfg.url || cfg.searchUrl || cfg.template)) {
      throw new Error("Invalid source configuration.");
    }
    const list = (await kvGet("customSources", [])) || [];
    const srcId = installed[ext.id]?.targetId || `src-store-${ext.id}`;
    const rec = { ...cfg, id: srcId, name: cfg.name || ext.name, note: cfg.note || ext.tagline };
    const exists = list.some((x) => x.id === srcId);
    await kvSet("customSources", exists ? list.map((x) => (x.id === srcId ? rec : x)) : [...list, rec]);
    installed[ext.id] = { id: ext.id, kind: ext.kind, targetId: srcId, version: ext.version, installedAt: now };
  } else if (ext.kind === "theme") {
    await applyThemeExtension(ext);
    installed[ext.id] = { id: ext.id, kind: ext.kind, version: ext.version, installedAt: now, active: true };
  } else {
    // Mini-App ("app")
    installed[ext.id] = { id: ext.id, kind: "app", version: ext.version, installedAt: now, name: ext.name };
  }

  await setInstalledMap(installed);

  // Record install on server & locally
  const localInst = (await kvGet(LOCAL_INST_KEY, {})) || {};
  localInst[ext.id] = (localInst[ext.id] || 0) + 1;
  await kvSet(LOCAL_INST_KEY, localInst);
  fetch(`/api/extensions/${encodeURIComponent(ext.id)}/install`, { method: "POST" }).catch(() => {});

  return installed[ext.id];
}

export async function uninstallExtension(ext) {
  const installed = await getInstalledMap();
  const rec = installed[ext.id];
  if (!rec) return;

  if (ext.kind === "userscript" || ext.kind === "userstyle") {
    const list = (await kvGet("userscripts", [])) || [];
    await kvSet("userscripts", list.filter((x) => x.id !== rec.targetId));
  } else if (ext.kind === "source") {
    const list = (await kvGet("customSources", [])) || [];
    await kvSet("customSources", list.filter((x) => x.id !== rec.targetId));
  } else if (ext.kind === "theme") {
    await kvSet("themeCss", null);
    await kvSet("themeMode", null);
    document.getElementById("kt-theme")?.remove();
    applyTheme();
  }

  delete installed[ext.id];
  await setInstalledMap(installed);
}

export async function applyThemeExtension(ext) {
  const mode = ext.themeConfig?.mode === "light" ? "light" : "dark";
  await kvSet("themeCss", ext.code);
  await kvSet("themeMode", mode);
  injectThemeStyle(ext.code, mode);
}

export function injectThemeStyle(css, mode = "dark") {
  document.documentElement.dataset.theme = mode;
  let el = document.getElementById("kt-theme");
  if (!el) {
    el = document.createElement("style");
    el.id = "kt-theme";
    document.head.appendChild(el);
  }
  el.textContent = css;
}

export async function submitExtensionToStore(payload) {
  let saved = null;
  try {
    const r = await fetch("/api/extensions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (r.ok) {
      const data = await r.json();
      saved = data.extension;
    } else {
      const err = await r.json().catch(() => ({}));
      if (r.status >= 400 && r.status < 500 && err.error) throw new Error(err.error);
    }
  } catch (e) {
    if (e.message && !/fetch|network/i.test(e.message)) throw e;
  }

  if (!saved) {
    const now = Date.now();
    saved = {
      ...payload,
      id: payload.id || `ext-${uid("")}`,
      community: true,
      createdAt: now,
      updatedAt: now,
    };
    const localSubs = (await kvGet(LOCAL_SUB_KEY, [])) || [];
    await kvSet(LOCAL_SUB_KEY, [saved, ...localSubs.filter((x) => x.id !== saved.id)]);
  }
  return saved;
}

export async function submitReviewToStore(extId, { author, rating, comment }) {
  let review = null;
  try {
    const r = await fetch(`/api/extensions/${encodeURIComponent(extId)}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author, rating, comment }),
    });
    if (r.ok) {
      const data = await r.json();
      review = data.review;
    } else {
      const err = await r.json().catch(() => ({}));
      if (r.status >= 400 && r.status < 500 && err.error) throw new Error(err.error);
    }
  } catch (e) {
    if (e.message && !/fetch|network/i.test(e.message)) throw e;
  }

  if (!review) {
    review = {
      id: uid("rev-"),
      author: author || "Reader",
      rating: Math.max(1, Math.min(5, Math.round(Number(rating) || 5))),
      comment,
      createdAt: Date.now(),
    };
    const all = (await kvGet(LOCAL_REV_KEY, {})) || {};
    all[extId] = [review, ...(all[extId] || [])];
    await kvSet(LOCAL_REV_KEY, all);
  }
  return review;
}

export async function deleteExtensionFromStore(extId) {
  try {
    await fetch(`/api/extensions/${encodeURIComponent(extId)}`, { method: "DELETE" });
  } catch {}
  const localSubs = (await kvGet(LOCAL_SUB_KEY, [])) || [];
  await kvSet(LOCAL_SUB_KEY, localSubs.filter((x) => x.id !== extId));
  const installed = await getInstalledMap();
  if (installed[extId]) {
    delete installed[extId];
    await setInstalledMap(installed);
  }
}

export async function getInstalledMiniApps() {
  const catalog = await fetchStoreCatalog();
  return catalog.filter((x) => x.installed && x.kind === "app");
}

// ---------- Sandboxed Mini-App Runner ----------
function buildAppSrcdoc(code) {
  const cs = getComputedStyle(document.documentElement);
  const vars = [
    ["--kt-bg", cs.getPropertyValue("--bg").trim() || "#11132a"],
    ["--kt-surface", cs.getPropertyValue("--surface").trim() || "#1a1d39"],
    ["--kt-surface-2", cs.getPropertyValue("--surface-2").trim() || "#20244a"],
    ["--kt-ink", cs.getPropertyValue("--ink").trim() || "#ecebf6"],
    ["--kt-muted", cs.getPropertyValue("--muted").trim() || "#9a9dbd"],
    ["--kt-line", cs.getPropertyValue("--line").trim() || "#2b2f55"],
    ["--kt-accent", cs.getPropertyValue("--accent").trim() || "#f2a03f"],
    ["--kt-accent-ink", cs.getPropertyValue("--accent-ink").trim() || "#15172c"],
  ]
    .map(([k, v]) => `${k}:${v};`)
    .join("");
  const themeInject = `<style>:root{${vars}}</style>`;
  if (/<head[^>]*>/i.test(code)) return code.replace(/<head[^>]*>/i, (m) => m + themeInject);
  return `${themeInject}${code}`;
}

export function launchMiniApp(ext) {
  const srcdoc = buildAppSrcdoc(ext.code || "<p>Empty mini-app.</p>");
  let onMsg = null;
  const m = modal({
    title: `${ext.name} · v${ext.version || "1.0.0"}`,
    wide: true,
    body: `<div class="ext-runner-wrap">
      <div class="ext-runner-bar">
        <span class="muted">${icon(ext.icon || "grid")} Sandboxed Mini-App by ${esc(ext.author || "Community")}</span>
        <span class="ext-badge">SDK Connected</span>
      </div>
      <iframe class="ext-runner-frame" sandbox="allow-scripts allow-downloads allow-forms" referrerpolicy="no-referrer" title="${esc(ext.name)}"></iframe>
    </div>`,
    actions: `<button class="btn" type="button" id="ext-pin-app">${icon("expand")}Pin Widget</button><button class="btn" type="button" id="ext-reload-app">Reload</button><button class="btn btn-accent" type="button" data-close>Close</button>`,
    onClose: () => {
      if (onMsg) window.removeEventListener("message", onMsg);
    },
  });

  const frame = $(".ext-runner-frame", m.root);
  frame.srcdoc = srcdoc;
  $("#ext-reload-app", m.root).onclick = () => {
    frame.srcdoc = srcdoc;
  };
  $("#ext-pin-app", m.root).onclick = () => {
    m.close();
    pinMiniAppWidget(ext);
  };

  onMsg = (e) => {
    if (e.source !== frame.contentWindow || !e.data || typeof e.data !== "object") return;
    if (e.data.type === "kitsune:toast" && e.data.text) {
      toast(String(e.data.text).slice(0, 160));
    } else if (e.data.type === "kitsune:getContext") {
      frame.contentWindow?.postMessage(
        {
          type: "kitsune:context",
          libraryCount: lib.items?.length || 0,
          theme: document.documentElement.dataset.theme || "dark",
        },
        "*"
      );
    } else if (e.data.type === "kitsune:navigate" && typeof e.data.hash === "string") {
      m.close();
      location.hash = e.data.hash.replace(/^#/, "");
    }
  };
  window.addEventListener("message", onMsg);
}

let activeWidget = null;
export function pinMiniAppWidget(ext) {
  activeWidget?.remove();
  const el = document.createElement("aside");
  el.className = "ext-float-widget";
  el.setAttribute("aria-label", ext.name);
  el.innerHTML = `<div class="ext-fw-head">
      <span class="ext-fw-title">${icon(ext.icon || "grid")}<strong>${esc(ext.name)}</strong></span>
      <span class="ext-fw-btns">
        <button type="button" id="fw-min" aria-label="Minimize">—</button>
        <button type="button" id="fw-full" aria-label="Expand">${icon("expand")}</button>
        <button type="button" id="fw-close" aria-label="Close">×</button>
      </span>
    </div>
    <iframe class="ext-fw-frame" sandbox="allow-scripts allow-downloads allow-forms" referrerpolicy="no-referrer" title="${esc(ext.name)}"></iframe>`;
  document.body.appendChild(el);
  const frame = $(".ext-fw-frame", el);
  frame.srcdoc = buildAppSrcdoc(ext.code || "");

  const onMsg = (e) => {
    if (e.source !== frame.contentWindow || !e.data || typeof e.data !== "object") return;
    if (e.data.type === "kitsune:toast" && e.data.text) toast(String(e.data.text).slice(0, 160));
    else if (e.data.type === "kitsune:getContext") {
      frame.contentWindow?.postMessage({ type: "kitsune:context", libraryCount: lib.items?.length || 0, theme: document.documentElement.dataset.theme || "dark" }, "*");
    }
  };
  window.addEventListener("message", onMsg);

  const cleanup = () => {
    window.removeEventListener("message", onMsg);
    el.remove();
    if (activeWidget === el) activeWidget = null;
  };
  el.remove = ((orig) => () => { window.removeEventListener("message", onMsg); orig(); })(el.remove.bind(el));
  activeWidget = el;

  $("#fw-close", el).onclick = cleanup;
  $("#fw-min", el).onclick = () => el.classList.toggle("min");
  $("#fw-full", el).onclick = () => { cleanup(); launchMiniApp(ext); };

  const head = $(".ext-fw-head", el);
  let drag = null;
  head.onpointerdown = (e) => {
    if (e.target.closest("button")) return;
    head.setPointerCapture(e.pointerId);
    const r = el.getBoundingClientRect();
    drag = [e.clientX - r.left, e.clientY - r.top];
  };
  head.onpointermove = (e) => {
    if (!drag) return;
    el.style.left = `${Math.max(8, Math.min(innerWidth - el.offsetWidth - 8, e.clientX - drag[0]))}px`;
    el.style.top = `${Math.max(8, Math.min(innerHeight - el.offsetHeight - 8, e.clientY - drag[1]))}px`;
    el.style.right = "auto";
    el.style.bottom = "auto";
  };
  head.onpointerup = () => { drag = null; };
}
