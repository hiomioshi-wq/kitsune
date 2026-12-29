// Kitsune Preventative Copyright & Takedown Blocklist Guard.
// Lightweight, zero-overhead when blocklist is empty; never breaks normal reading.
// Loads /removed-stations.json so any station, stream URL, or domain removed
// after a DMCA / owner email to denjiharumI@gmail.com stays blocked immediately.

(() => {
  const state = {
    loaded: false,
    domains: new Set(),
    urls: new Set(),
    names: new Set(),
    contact: "denjiharumI@gmail.com",
    count: 0,
  };

  const norm = (s) => String(s || "").trim().toLowerCase();
  const hostOf = (raw) => {
    try { return new URL(raw, location.origin).hostname.toLowerCase().replace(/^www\./, ""); }
    catch { return ""; }
  };

  function isBlocked(target = "") {
    if (!state.count) return false;
    const raw = norm(target);
    if (!raw) return false;
    if (state.urls.has(raw) || state.names.has(raw)) return true;
    const h = hostOf(raw);
    if (h) {
      for (const d of state.domains) {
        if (h === d || h.endsWith("." + d)) return true;
      }
    }
    return false;
  }

  function assertAllowed(target = "") {
    if (isBlocked(target)) {
      const err = new Error(`Removed upon owner/DMCA request. Contact ${state.contact} for questions.`);
      err.code = "DMCA_REMOVED";
      throw err;
    }
    return true;
  }

  function sanitizeNode(root) {
    if (!state.count || !root || !root.querySelectorAll) return;
    const msg = `Removed upon owner/DMCA request (${state.contact})`;
    root.querySelectorAll('a[href], audio[src], video[src], iframe[src]').forEach((el) => {
      if (el.dataset.dmcaBlocked === "1") return;
      const val = el.getAttribute("href") || el.getAttribute("src") || "";
      if (!val || val.startsWith("#") || val.startsWith("/")) return;
      if (!isBlocked(val)) return;
      el.dataset.dmcaBlocked = "1";
      el.setAttribute("aria-disabled", "true");
      el.title = msg;
      if (el.tagName === "A") {
        el.removeAttribute("href");
        el.style.opacity = "0.5";
        el.style.pointerEvents = "none";
        el.style.textDecoration = "line-through";
      } else {
        el.removeAttribute("src");
        try { el.pause?.(); } catch {}
      }
    });
  }

  // Only start DOM observation when at least one entry is in the blocklist
  let observer = null;
  function syncObserver() {
    if (state.count > 0 && !observer && window.MutationObserver && document.body) {
      sanitizeNode(document.body);
      observer = new MutationObserver((mutations) => {
        for (const m of mutations) {
          for (const node of m.addedNodes) {
            if (node.nodeType === 1) sanitizeNode(node);
          }
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    } else if (state.count === 0 && observer) {
      observer.disconnect();
      observer = null;
    }
  }

  // Prevent window.open from launching explicitly blocked stations/domains
  const origOpen = window.open;
  if (typeof origOpen === "function") {
    window.open = function patchedOpen(url, ...rest) {
      if (url && isBlocked(String(url))) {
        console.warn(`[Kitsune] Blocked removed station/URL: ${url}`);
        return null;
      }
      return origOpen.call(this, url, ...rest);
    };
  }

  // Zero-overhead fetch gate: only rejects when blocklist has matching entries
  const origFetch = window.fetch;
  if (typeof origFetch === "function") {
    window.fetch = function patchedFetch(input, init) {
      if (state.count > 0) {
        const urlStr = typeof input === "string" ? input : (input?.url || "");
        if (urlStr && !urlStr.startsWith("/removed-stations.json") && !urlStr.startsWith("/api/removed-stations") && isBlocked(urlStr)) {
          return Promise.resolve(new Response(
            JSON.stringify({ error: "Removed upon owner/DMCA request", contact: state.contact }),
            { status: 451, statusText: "Unavailable For Legal Reasons", headers: { "Content-Type": "application/json" } }
          ));
        }
      }
      return origFetch.call(this, input, init);
    };
  }

  // Cross-tab instant sync via BroadcastChannel
  const channel = typeof BroadcastChannel === "function" ? new BroadcastChannel("kitsune-dmca") : null;

  function applyData(data, broadcast = false) {
    const nextDomains = new Set((data.domains || []).map((d) => norm(d).replace(/^www\./, "")).filter(Boolean));
    const nextUrls = new Set((data.urls || []).map(norm).filter(Boolean));
    const nextNames = new Set((data.stationNames || []).map(norm).filter(Boolean));
    const nextCount = nextDomains.size + nextUrls.size + nextNames.size;
    const changed =
      nextCount !== state.count ||
      data.updated !== state.updated ||
      [...nextDomains].some((d) => !state.domains.has(d)) ||
      [...nextUrls].some((u) => !state.urls.has(u)) ||
      [...nextNames].some((n) => !state.names.has(n));
    state.domains = nextDomains;
    state.urls = nextUrls;
    state.names = nextNames;
    state.count = nextCount;
    state.updated = data.updated || "";
    if (data.contact) state.contact = String(data.contact);
    state.loaded = true;
    syncObserver();
    if (changed && state.count > 0 && document.body) {
      sanitizeNode(document.body);
    }
    if (changed && broadcast && channel) {
      try { channel.postMessage({ type: "update", data }); } catch {}
    }
    if (changed) {
      try { window.dispatchEvent(new CustomEvent("kitsune:blocklist-updated", { detail: state })); } catch {}
    }
  }

  if (channel) {
    channel.addEventListener("message", (e) => {
      if (e.data?.type === "update" && e.data.data) {
        applyData(e.data.data, false);
      }
    });
  }

  let apiBlocklistMissing = false;
  async function loadBlocklist() {
    const urls = apiBlocklistMissing ? ["/removed-stations.json"] : ["/api/removed-stations", "/removed-stations.json"];
    for (const url of urls) {
      try {
        const res = await fetch(url, { cache: "no-store" });
        if (res.status === 404 && url === "/api/removed-stations") { apiBlocklistMissing = true; continue; }
        if (!res.ok) continue;
        const data = await res.json();
        if (data && typeof data === "object") {
          applyData(data, true);
          return state;
        }
      } catch {}
    }
    return state;
  }

  // Automatic capture-phase click guard (instant O(1) bypass when blocklist is empty)
  document.addEventListener("click", (e) => {
    if (!state.count) return;
    const a = e.target.closest?.("a[href]");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (!href || href.startsWith("#") || href.startsWith("/")) return;
    if (isBlocked(href)) {
      e.preventDefault();
      e.stopPropagation();
      console.warn(`[Kitsune] Blocked removed station link: ${href}`);
    }
  }, true);

  // Automatic capture-phase media play guard (zero overhead when blocklist is empty)
  document.addEventListener("play", (e) => {
    if (!state.count) return;
    const el = e.target;
    if (!el || (el.tagName !== "AUDIO" && el.tagName !== "VIDEO")) return;
    const src = el.currentSrc || el.getAttribute?.("src") || "";
    if (src && isBlocked(src)) {
      try { el.pause(); } catch {}
      el.removeAttribute?.("src");
      el.title = `Removed upon owner/DMCA request (${state.contact})`;
      console.warn(`[Kitsune] Stopped removed media stream: ${src}`);
    }
  }, true);

  // Ensure machine-readable DMCA contact meta tag exists on every page
  try {
    if (!document.querySelector('meta[name="dmca-contact"]') && document.head) {
      const m = document.createElement("meta");
      m.name = "dmca-contact";
      m.content = state.contact;
      document.head.appendChild(m);
    }
  } catch {}

  // Auto-sync globally: refresh on tab focus and every 60s while visible
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) loadBlocklist();
  });
  setInterval(() => {
    if (!document.hidden) loadBlocklist();
  }, 60_000);

  function filterItems(list, getKey = (x) => x?.url || x?.streamUrl || x?.title || x?.name || "") {
    if (!state.count || !Array.isArray(list)) return list;
    return list.filter((item) => !isBlocked(getKey(item)));
  }

  window.KitsuneCopyrightGuard = {
    state,
    load: loadBlocklist,
    isBlocked,
    assertAllowed,
    sanitizeNode,
    filterItems,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadBlocklist, { once: true });
  } else {
    loadBlocklist();
  }
})();
