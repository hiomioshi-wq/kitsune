// Iframe & Embed mode support:
// - Minimal / chromeless UI helpers
// - Safe postMessage bridge between host page and Kitsune
// - ResizeObserver height reporting for auto-resizing embeds

import { $, esc, icon, modal } from "./util.js";
import { settings, saveSettings, isEphemeralStorage, lib, kvGet, kvSet } from "./store.js";

export function getEmbedConfig() {
  return window.__kitsuneEmbed || {
    inFrame: (() => { try { return window.self !== window.top; } catch { return true; } })(),
    isEmbed: false,
    chrome: "full",
    locked: false,
    hide: [],
    theme: null,
    accent: null,
  };
}

export function postToParent(type, payload = {}) {
  try {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ source: "kitsune", type, ...payload }, "*");
    }
  } catch {}
}

export function setEmbedChrome(mode) {
  const valid = ["none", "minimal", "full"].includes(mode) ? mode : "minimal";
  const root = document.documentElement;
  root.classList.remove("embed-chrome-none", "embed-chrome-minimal", "embed-chrome-full");
  root.classList.add("is-embed", "embed-chrome-" + valid);
  if (window.__kitsuneEmbed) window.__kitsuneEmbed.chrome = valid;
}

export function notifyRoute(name, params = []) {
  postToParent("kitsune:route", {
    route: name,
    params,
    hash: location.hash || "#home",
    title: document.title,
  });
}

let bridgeStarted = false;
export function startIframeBridge() {
  if (bridgeStarted) return;
  bridgeStarted = true;

  const cfg = getEmbedConfig();

  // In minimal embed mode, add a compact "Open in new tab" button and a quick menu button in topbar.
  if (cfg.isEmbed && !cfg.locked) {
    const topbarIn = $(".topbar-in");
    if (topbarIn && !$("#embed-popout")) {
      const menuBtn = document.createElement("button");
      menuBtn.type = "button";
      menuBtn.className = "icon-btn embed-menu-btn";
      menuBtn.id = "embed-menu-btn";
      menuBtn.title = "Open navigation menu";
      menuBtn.setAttribute("aria-label", "Open navigation menu");
      menuBtn.innerHTML = icon("list");
      menuBtn.onclick = () => $("#mobile-more")?.click();
      topbarIn.prepend(menuBtn);

      const popout = document.createElement("a");
      popout.id = "embed-popout";
      popout.className = "icon-btn embed-popout";
      popout.target = "_blank";
      popout.rel = "noopener noreferrer";
      popout.title = "Open full Kitsune in new tab";
      popout.setAttribute("aria-label", "Open full Kitsune in new tab");
      popout.innerHTML = `<svg class="i" aria-hidden="true" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>`;
      const updatePopout = () => {
        try {
          const u = new URL(location.href);
          ["embed", "iframe", "chrome", "locked", "nav", "hide", "view"].forEach((k) => u.searchParams.delete(k));
          popout.href = u.toString();
        } catch {
          popout.href = "https://kitsune-taupe-eight.vercel.app/" + (location.hash || "");
        }
      };
      updatePopout();
      window.addEventListener("hashchange", updatePopout);
      topbarIn.append(popout);
    }
  }

  // Forward toast and completion events to host page.
  document.addEventListener("kitsune:toast", (e) => {
    postToParent("kitsune:toast", { message: e.detail });
  });
  document.addEventListener("kitsune:finished", (e) => {
    postToParent("kitsune:finished", e.detail || {});
  });

  // Notify host when manga or book reader opens/closes.
  const emitReaderState = () => {
    const r = $("#reader"), b = $("#book");
    const active = r && !r.hidden ? "manga" : b && !b.hidden ? "book" : "none";
    postToParent("kitsune:reader", { active });
  };
  for (const id of ["#reader", "#book"]) {
    const el = $(id);
    if (el && typeof MutationObserver !== "undefined") {
      new MutationObserver(emitReaderState).observe(el, { attributes: true, attributeFilter: ["hidden"] });
    }
  }

  // Report height changes for auto-resizing iframes (throttled for smooth host performance).
  if (cfg.inFrame && typeof ResizeObserver !== "undefined") {
    let lastH = 0, raf = 0, timer = 0, lastSent = 0;
    const send = () => {
      raf = 0;
      const h = Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight || 0);
      if (Math.abs(h - lastH) >= 4) {
        lastH = h;
        lastSent = performance.now();
        postToParent("kitsune:resize", { height: h });
      }
    };
    const schedule = () => {
      if (raf || timer) return;
      const wait = Math.max(0, 150 - (performance.now() - lastSent));
      if (wait > 0) timer = setTimeout(() => { timer = 0; raf = requestAnimationFrame(send); }, wait);
      else raf = requestAnimationFrame(send);
    };
    const ro = new ResizeObserver(schedule);
    const view = $("#view");
    if (view) ro.observe(view);
    if (document.body) ro.observe(document.body);
  }

  // Inbound postMessage commands from host page.
  window.addEventListener("message", async (e) => {
    const msg = e.data;
    if (!msg || typeof msg !== "object" || msg.target !== "kitsune") return;
    switch (msg.type) {
      case "kitsune:ping":
        postToParent("kitsune:pong", {
          route: (location.hash.slice(1).split("?")[0]).split("/")[0] || "home",
          hash: location.hash || "#home",
          title: document.title,
          chrome: getEmbedConfig().chrome,
          inFrame: cfg.inFrame,
          ephemeral: isEphemeralStorage(),
        });
        break;
      case "kitsune:navigate": {
        const target = String(msg.hash || msg.route || "").replace(/^#/, "");
        if (target) location.hash = target;
        break;
      }
      case "kitsune:theme":
        if (msg.theme && ["system", "light", "dark"].includes(msg.theme)) {
          settings.theme = msg.theme;
          if (msg.theme === "system") delete document.documentElement.dataset.theme;
          else document.documentElement.dataset.theme = msg.theme;
        }
        if (msg.accent) settings.accent = String(msg.accent);
        saveSettings();
        break;
      case "kitsune:chrome":
        if (msg.chrome) setEmbedChrome(String(msg.chrome));
        break;
      case "kitsune:search":
        if (msg.query) location.hash = "search/" + encodeURIComponent(String(msg.query));
        else {
          const { openPalette } = await import("./palette.js");
          openPalette();
        }
        break;
      case "kitsune:back":
        try { history.back(); } catch {}
        break;
      case "kitsune:forward":
        try { history.forward(); } catch {}
        break;
      case "kitsune:closeReader": {
        const r = $("#reader"), b = $("#book");
        if ((r && !r.hidden) || (b && !b.hidden)) {
          document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        }
        break;
      }
      case "kitsune:getProgress": {
        const stats = await kvGet("stats", { days: {}, finished: [] });
        postToParent("kitsune:progress", {
          itemsCount: lib.items.length,
          finishedCount: (stats?.finished || []).length,
          daysCount: Object.keys(stats?.days || {}).length,
          ephemeral: isEphemeralStorage(),
        });
        break;
      }
    }
  });

  postToParent("kitsune:ready", {
    route: (location.hash.slice(1).split("?")[0]).split("/")[0] || "home",
    hash: location.hash || "#home",
    title: document.title,
    chrome: cfg.chrome,
    inFrame: cfg.inFrame,
    isEmbed: cfg.isEmbed,
    ephemeral: isEphemeralStorage(),
  });

  maybeOfferIframeApology(cfg);
}

async function maybeOfferIframeApology(cfg) {
  const isIframeParam = new URLSearchParams(location.search).get("iframe") === "1";
  if (!cfg.inFrame && !isIframeParam) return;
  try {
    if (await kvGet("iframeApologySeen", false)) return;
  } catch {}

  const m = modal({
    title: "A quick apology to iframe users",
    body: `<p style="margin:0 0 10px">We’re sorry for the rough edges and storage quirks you may have run into while using Kitsune inside an iframe.</p>
      <p style="margin:0;color:var(--muted)">As a thank-you for your patience, please accept <strong>100 Koban</strong> on the house.</p>`,
    actions: `<button class="btn" type="button" data-close>Dismiss</button>
      <button class="btn primary" type="button" id="iframe-apology-claim">Claim 100 Koban</button>`,
    onClose: () => {
      kvSet("iframeApologySeen", true).catch(() => {});
    },
  });

  const claimBtn = $("#iframe-apology-claim", m.root);
  if (claimBtn) {
    claimBtn.onclick = async () => {
      claimBtn.disabled = true;
      try {
        await kvSet("iframeApologySeen", true);
        const { earnCurrency } = await import("./currency.js");
        await earnCurrency(100, "Iframe user apology gift");
      } finally {
        m.close();
      }
    };
  }
}

// Helper to build an embed URL for any route.
export function buildEmbedUrl({ route = "home", chrome = "minimal", theme = "", locked = false } = {}) {
  let u;
  try {
    u = new URL(location.href);
    if (u.origin === "null" || !/^https?:$/.test(u.protocol)) throw 0;
    u.search = "";
    u.hash = "";
  } catch {
    u = new URL("https://kitsune-taupe-eight.vercel.app/");
  }
  u.searchParams.set("embed", "1");
  if (chrome && chrome !== "minimal") u.searchParams.set("chrome", chrome);
  if (theme) u.searchParams.set("theme", theme);
  if (locked) u.searchParams.set("locked", "1");
  const clean = String(route || "home").replace(/^#/, "");
  u.hash = "#" + clean;
  return u.toString();
}

export function buildIframeHtml({ url, width = "100%", height = "640", title = "Kitsune", allowFullscreen = true, autoResize = false, id = "kitsune-embed" } = {}) {
  const attrs = [
    autoResize ? `id="${esc(id)}"` : "",
    `src="${esc(url)}"`,
    `title="${esc(title)}"`,
    `width="${esc(width)}"`,
    `height="${esc(height)}"`,
    `style="border:0;border-radius:12px;overflow:hidden;display:block;max-width:100%"`,
    `loading="lazy"`,
    allowFullscreen ? `allow="fullscreen; autoplay; clipboard-write"` : "",
    allowFullscreen ? `allowfullscreen` : "",
  ].filter(Boolean).join(" ");
  const frame = `<iframe ${attrs}></iframe>`;
  if (!autoResize) return frame;
  const origin = (() => { try { return new URL(url).origin; } catch { return ""; } })();
  return `${frame}\n<script>\nwindow.addEventListener("message", function (e) {\n  ${origin ? `if (e.origin !== ${JSON.stringify(origin)}) return;\n  ` : ""}if (e.data && e.data.source === "kitsune" && e.data.type === "kitsune:resize" && e.data.height) {\n    var f = document.getElementById(${JSON.stringify(id)});\n    if (f) f.style.height = e.data.height + "px";\n  }\n});\n</script>`;
}
