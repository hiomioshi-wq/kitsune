// Kitsune v2 interactive shell enhancer.
// Lightweight, zero-dependency: workspace tabs, sidebar collapse, scroll-aware
// topbar, cursor spotlight glow on hero/hub cards, and smart v1 switcher.

(() => {
  const root = document.documentElement;
  root.dataset.kitsuneUi = "v2";

  const COLLAPSE_KEY = "kitsune.v2.sideCollapsed";
  const TABS_KEY = "kitsune.v2.tabs.v1";

  const ROUTE_META = {
    home: ["Home", "home"],
    library: ["Library", "shelf"],
    item: ["Library item", "shelf"],
    series: ["Series", "shelf"],
    books: ["Books", "book"],
    gutenberg: ["Book", "book"],
    scan: ["Scan", "book"],
    loc: ["Book", "book"],
    audiobook: ["Audiobook", "headphones"],
    manga: ["Manga", "pages"],
    web: ["Browser", "browser"],
    world: ["World", "atlas"],
    hub: ["Tools", "grid"],
    discover: ["Discover", "compass"],
    find: ["Discover", "compass"],
    search: ["Search", "search"],
    comics: ["Comics", "comics"],
    notebook: ["Notebook", "highlight"],
    feeds: ["Feeds", "list"],
    wiki: ["Wikis", "globe"],
    lore: ["Lore", "atlas"],
    link: ["Link & import", "link"],
    sources: ["Sources", "link"],
    accounts: ["Accounts", "link"],
    own: ["Own", "link"],
    settings: ["Settings", "gear"],
    stats: ["Stats", "chart"],
    tools: ["Stats", "chart"],
    ai: ["AI Helper", "spark"],
    agent: ["AI Helper", "spark"],
    write: ["Writing Studio", "book"],
    create: ["Manga Creator", "edit"],
    panels: ["Manga Creator", "edit"],
    "manga-studio": ["Manga Creator", "edit"],
    arcade: ["Arcade", "star"],
    collectibles: ["Collectibles", "gem"],
    premium: ["Membership", "star"],
    shared: ["Shared", "share"],
    clubs: ["Clubs", "fire"],
    town: ["Town", "home"],
    vn: ["Visual Novel", "pages"],
    story: ["Story", "book"],
    list: ["List", "list"],
    plus: ["Plus", "star"],
    websim: ["WebSim", "globe"],
  };

  const getV1Href = () => {
    const h = location.hostname;
    const p = location.port ? ":" + location.port : "";
    const proto = location.protocol;
    if (h === "localhost" || h === "127.0.0.1" || h === "[::1]") {
      return "/v1/";
    }
    if (h.startsWith("v1.")) return location.href;
    const parts = h.split(".");
    if (parts.length >= 2) {
      const apex = h.replace(/^www\./, "");
      return `${proto}//v1.${apex}${p}/`;
    }
    return "/v1/";
  };

  function wireV1Links() {
    const href = getV1Href();
    document.querySelectorAll("[data-v1-link]").forEach((a) => {
      a.href = href;
    });
  }

  function applyCollapsed(collapsed) {
    root.classList.toggle("v2-side-collapsed", collapsed);
    const btn = document.getElementById("v2-collapse-btn");
    if (btn) {
      btn.setAttribute("aria-pressed", String(collapsed));
      btn.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
      btn.title = collapsed ? "Expand sidebar (⌘\\)" : "Collapse sidebar (⌘\\)";
    }
    try { localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0"); } catch {}
  }

  function wireCollapse() {
    try {
      if (localStorage.getItem(COLLAPSE_KEY) === "1") applyCollapsed(true);
    } catch {}
    const btn = document.getElementById("v2-collapse-btn");
    if (btn) {
      btn.addEventListener("click", () => {
        applyCollapsed(!root.classList.contains("v2-side-collapsed"));
      });
    }
    window.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "\\") {
        e.preventDefault();
        applyCollapsed(!root.classList.contains("v2-side-collapsed"));
      }
    });
  }

  function wireScrollTopbar() {
    const topbar = document.querySelector(".topbar");
    if (!topbar) return;
    let prog = topbar.querySelector(".v2-scroll-progress");
    if (!prog) {
      prog = document.createElement("div");
      prog.className = "v2-scroll-progress";
      prog.setAttribute("aria-hidden", "true");
      topbar.appendChild(prog);
    }
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY || 0;
      topbar.classList.toggle("is-scrolled", y > 10);
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const pct = max > 40 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;
      prog.style.transform = `scaleX(${(pct / 100).toFixed(4)})`;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  function wireSpotlight() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(hover: none)").matches) return;
    let raf = 0;
    let lastEvent = null;
    const apply = () => {
      raf = 0;
      const e = lastEvent;
      if (!e) return;
      const el = e.target.closest?.(".hero, .v2-hub-card");
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      el.style.setProperty("--mx", x.toFixed(1) + "%");
      el.style.setProperty("--my", y.toFixed(1) + "%");
    };
    document.addEventListener("pointermove", (e) => {
      lastEvent = e;
      if (!raf) raf = requestAnimationFrame(apply);
    }, { passive: true });
  }

  // ---------- Workspace Tabs ----------
  function wireTabs() {
    const listEl = document.getElementById("v2-tabs");
    const newBtn = document.getElementById("v2-tab-new");
    if (!listEl || !newBtn) return;

    const normHash = (raw) => {
      const h = String(raw || "#home").trim();
      if (!h || h === "#") return "#home";
      return h.startsWith("#") ? h : "#" + h;
    };
    const routeKey = (hash) => {
      const clean = normHash(hash).slice(1).split("?")[0];
      return (clean.split("/")[0] || "home").toLowerCase();
    };
    const metaFor = (hash) => {
      const key = routeKey(hash);
      return ROUTE_META[key] || [key.charAt(0).toUpperCase() + key.slice(1), "book"];
    };
    const escHtml = (s) => String(s || "").replace(/[&<>"']/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
    const makeId = () => "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

    let state = { tabs: [], activeId: "" };
    try {
      const saved = JSON.parse(localStorage.getItem(TABS_KEY) || "null");
      if (saved && Array.isArray(saved.tabs) && saved.tabs.length) {
        const tabs = saved.tabs.slice(0, 16).filter((t) => t && t.id && t.hash);
        if (tabs.length) {
          state = {
            tabs,
            activeId: saved.activeId || tabs[0].id,
          };
        }
      }
    } catch {}

    const save = () => {
      try { localStorage.setItem(TABS_KEY, JSON.stringify(state)); } catch {}
    };

    const curHash = normHash(location.hash);
    if (!state.tabs.length) {
      const [title, icon] = metaFor(curHash);
      const id = makeId();
      state.tabs.push({ id, hash: curHash, title, icon });
      state.activeId = id;
    } else {
      const active = state.tabs.find((t) => t.id === state.activeId) || state.tabs[0];
      state.activeId = active.id;
      if (location.hash && active.hash !== curHash) {
        const match = state.tabs.find((t) => t.hash === curHash);
        if (match) state.activeId = match.id;
        else {
          const [title, icon] = metaFor(curHash);
          active.hash = curHash;
          active.title = title;
          active.icon = icon;
        }
      }
    }

    let closedStack = [];
    let dragId = null;

    // Tab count / quick-switcher button
    let switchBtn = document.getElementById("v2-tab-switch");
    if (!switchBtn) {
      switchBtn = document.createElement("button");
      switchBtn.id = "v2-tab-switch";
      switchBtn.className = "v2-tab-switch";
      switchBtn.type = "button";
      switchBtn.title = "All open tabs";
      switchBtn.setAttribute("aria-label", "All open tabs");
      switchBtn.setAttribute("aria-haspopup", "menu");
      newBtn.parentElement?.appendChild(switchBtn);
    }

    const render = () => {
      // Keep pinned tabs grouped to the left
      const pinned = state.tabs.filter((t) => t.pinned);
      const unpinned = state.tabs.filter((t) => !t.pinned);
      state.tabs = [...pinned, ...unpinned];
      listEl.innerHTML = state.tabs.map((t) => {
        const selected = t.id === state.activeId;
        const ic = t.icon || metaFor(t.hash)[1];
        const pinCls = t.pinned ? " is-pinned" : "";
        const closeBtn = t.pinned
          ? ""
          : `<span class="v2-tab-x" role="button" tabindex="-1" aria-label="Close ${escHtml(t.title)}" data-tab-close="${escHtml(t.id)}">
            <svg class="i" aria-hidden="true" focusable="false"><use href="#i-x"/></svg>
          </span>`;
        return `<button class="v2-tab${pinCls}" type="button" role="tab" draggable="true" aria-selected="${selected}" data-tab-id="${escHtml(t.id)}" title="${escHtml(t.title)}${t.pinned ? " (pinned)" : ""}">
          <svg class="i" aria-hidden="true" focusable="false"><use href="#i-${escHtml(ic)}"/></svg>
          <span class="v2-tab-label">${escHtml(t.title)}</span>
          ${closeBtn}
        </button>`;
      }).join("");
      switchBtn.textContent = String(state.tabs.length);
      switchBtn.title = `${state.tabs.length} open tab${state.tabs.length === 1 ? "" : "s"}`;
      const activeEl = listEl.querySelector('[aria-selected="true"]');
      if (activeEl) activeEl.scrollIntoView({ block: "nearest", inline: "nearest" });
      save();
    };

    const activateTab = (id) => {
      const t = state.tabs.find((x) => x.id === id);
      if (!t) return;
      const prev = state.tabs.find((x) => x.id === state.activeId);
      if (prev && prev.id !== t.id) {
        prev.scrollY = window.scrollY || 0;
      }
      state.activeId = t.id;
      const sameHash = normHash(location.hash) === t.hash;
      if (!sameHash) {
        location.hash = t.hash;
      }
      render();
      const targetY = Number(t.scrollY) || 0;
      if (targetY > 0) {
        setTimeout(() => window.scrollTo({ top: targetY, behavior: "auto" }), sameHash ? 0 : 90);
      }
    };

    const openTab = (hash = "#home", activate = true) => {
      const h = normHash(hash);
      const [title, icon] = metaFor(h);
      const id = makeId();
      if (state.tabs.length >= 16) state.tabs.shift();
      state.tabs.push({ id, hash: h, title, icon });
      if (activate) {
        state.activeId = id;
        if (normHash(location.hash) !== h) location.hash = h;
      }
      render();
    };

    const closeTab = (id) => {
      const idx = state.tabs.findIndex((x) => x.id === id);
      if (idx === -1) return;
      if (state.tabs[idx].pinned) return;
      if (state.tabs.length === 1) {
        const [title, icon] = metaFor("#home");
        state.tabs[0].hash = "#home";
        state.tabs[0].title = title;
        state.tabs[0].icon = icon;
        if (normHash(location.hash) !== "#home") location.hash = "#home";
        render();
        return;
      }
      const wasActive = state.tabs[idx].id === state.activeId;
      const [removed] = state.tabs.splice(idx, 1);
      if (removed) {
        closedStack.push({ hash: removed.hash, title: removed.title, icon: removed.icon });
        if (closedStack.length > 10) closedStack.shift();
      }
      if (wasActive) {
        const next = state.tabs[Math.min(idx, state.tabs.length - 1)];
        state.activeId = next.id;
        if (normHash(location.hash) !== next.hash) location.hash = next.hash;
      }
      render();
    };

    const reopenTab = () => {
      const last = closedStack.pop();
      if (!last) return;
      openTab(last.hash, true);
    };

    // Right-click context menu for tabs
    let tabMenuEl = null;
    const closeTabMenu = () => {
      if (tabMenuEl) {
        tabMenuEl.remove();
        tabMenuEl = null;
      }
    };
    document.addEventListener("pointerdown", (e) => {
      if (tabMenuEl && !tabMenuEl.contains(e.target)) closeTabMenu();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeTabMenu();
    });
    window.addEventListener("blur", closeTabMenu);

    const openTabMenu = (tabId, x, y) => {
      closeTabMenu();
      const idx = state.tabs.findIndex((t) => t.id === tabId);
      if (idx === -1) return;
      const tab = state.tabs[idx];
      const hasOthers = state.tabs.some((t) => t.id !== tab.id && !t.pinned);
      const hasRight = state.tabs.slice(idx + 1).some((t) => !t.pinned);
      const menu = document.createElement("div");
      menu.className = "v2-tab-menu";
      menu.setAttribute("role", "menu");
      menu.innerHTML = [
        `<button type="button" role="menuitem" data-tm="pin"><span>${tab.pinned ? "Unpin tab" : "Pin tab"}</span></button>`,
        `<button type="button" role="menuitem" data-tm="dup"><span>Duplicate tab</span><kbd>⌥⇧D</kbd></button>`,
        `<button type="button" role="menuitem" data-tm="reopen"${closedStack.length ? "" : " disabled"}><span>Reopen closed tab</span><kbd>⌥⇧T</kbd></button>`,
        `<div class="v2-tab-sep"></div>`,
        `<button type="button" role="menuitem" data-tm="close"${tab.pinned ? " disabled" : ""}><span>Close tab</span><kbd>⌥W</kbd></button>`,
        `<button type="button" role="menuitem" data-tm="others"${hasOthers ? "" : " disabled"}><span>Close other tabs</span></button>`,
        `<button type="button" role="menuitem" data-tm="right"${hasRight ? "" : " disabled"}><span>Close tabs to the right</span></button>`,
      ].join("");
      document.body.appendChild(menu);
      const mr = menu.getBoundingClientRect();
      menu.style.left = Math.min(window.innerWidth - mr.width - 8, Math.max(8, x)) + "px";
      menu.style.top = Math.min(window.innerHeight - mr.height - 8, Math.max(8, y)) + "px";
      tabMenuEl = menu;
      menu.addEventListener("click", (e) => {
        const b = e.target.closest("[data-tm]");
        if (!b || b.disabled) return;
        const act = b.dataset.tm;
        closeTabMenu();
        if (act === "pin") {
          tab.pinned = !tab.pinned;
          render();
        } else if (act === "dup") openTab(tab.hash, true);
        else if (act === "reopen") reopenTab();
        else if (act === "close") closeTab(tab.id);
        else if (act === "others") {
          const removed = state.tabs.filter((t) => t.id !== tab.id && !t.pinned);
          removed.forEach((r) => {
            closedStack.push({ hash: r.hash, title: r.title, icon: r.icon });
            if (closedStack.length > 10) closedStack.shift();
          });
          state.tabs = state.tabs.filter((t) => t.id === tab.id || t.pinned);
          state.activeId = tab.id;
          if (normHash(location.hash) !== tab.hash) location.hash = tab.hash;
          render();
        } else if (act === "right") {
          const keep = state.tabs.slice(0, idx + 1);
          const right = state.tabs.slice(idx + 1);
          const removed = right.filter((t) => !t.pinned);
          removed.forEach((r) => {
            closedStack.push({ hash: r.hash, title: r.title, icon: r.icon });
            if (closedStack.length > 10) closedStack.shift();
          });
          state.tabs = [...keep, ...right.filter((t) => t.pinned)];
          if (!state.tabs.some((t) => t.id === state.activeId)) {
            state.activeId = tab.id;
            if (normHash(location.hash) !== tab.hash) location.hash = tab.hash;
          }
          render();
        }
      });
    };

    listEl.addEventListener("contextmenu", (e) => {
      const tabEl = e.target.closest("[data-tab-id]");
      if (!tabEl) return;
      e.preventDefault();
      openTabMenu(tabEl.dataset.tabId, e.clientX, e.clientY);
    });

    listEl.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const tabEl = e.target.closest("[data-tab-id]");
      if (!tabEl) return;
      e.preventDefault();
      const idx = state.tabs.findIndex((t) => t.id === tabEl.dataset.tabId);
      if (idx === -1) return;
      const nextIdx = (idx + (e.key === "ArrowRight" ? 1 : -1) + state.tabs.length) % state.tabs.length;
      const next = state.tabs[nextIdx];
      activateTab(next.id);
      listEl.querySelector(`[data-tab-id="${next.id}"]`)?.focus();
    });

    const syncActiveTitle = () => {
      const active = state.tabs.find((t) => t.id === state.activeId);
      if (!active) return;
      const crumbs = document.querySelector("#crumbs strong")?.textContent?.trim();
      const docTitle = document.title.replace(/\s*·\s*Kitsune\s*$/i, "").trim();
      const [fallbackTitle, icon] = metaFor(active.hash);
      const nextTitle = crumbs || (docTitle && docTitle !== "Kitsune" ? docTitle : fallbackTitle);
      if (active.title !== nextTitle || active.icon !== icon) {
        active.title = nextTitle;
        active.icon = icon;
        render();
      }
    };

    listEl.addEventListener("click", (e) => {
      const closeEl = e.target.closest("[data-tab-close]");
      if (closeEl) {
        e.stopPropagation();
        closeTab(closeEl.dataset.tabClose);
        return;
      }
      const tabEl = e.target.closest("[data-tab-id]");
      if (tabEl) activateTab(tabEl.dataset.tabId);
    });

    listEl.addEventListener("dblclick", (e) => {
      const tabEl = e.target.closest("[data-tab-id]");
      if (!tabEl || e.target.closest("[data-tab-close]")) return;
      const t = state.tabs.find((x) => x.id === tabEl.dataset.tabId);
      if (!t) return;
      t.pinned = !t.pinned;
      render();
    });

    listEl.addEventListener("auxclick", (e) => {
      if (e.button !== 1) return;
      const tabEl = e.target.closest("[data-tab-id]");
      if (tabEl) {
        e.preventDefault();
        closeTab(tabEl.dataset.tabId);
      }
    });

    // Drag-to-reorder tabs
    listEl.addEventListener("dragstart", (e) => {
      const tabEl = e.target.closest("[data-tab-id]");
      if (!tabEl) return;
      dragId = tabEl.dataset.tabId;
      tabEl.classList.add("is-dragging");
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", dragId);
      }
    });
    listEl.addEventListener("dragover", (e) => {
      if (!dragId) return;
      const tabEl = e.target.closest("[data-tab-id]");
      if (!tabEl || tabEl.dataset.tabId === dragId) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
      listEl.querySelectorAll(".is-drag-over").forEach((el) => el.classList.remove("is-drag-over"));
      tabEl.classList.add("is-drag-over");
    });
    listEl.addEventListener("dragleave", (e) => {
      const tabEl = e.target.closest("[data-tab-id]");
      if (tabEl && !tabEl.contains(e.relatedTarget)) tabEl.classList.remove("is-drag-over");
    });
    listEl.addEventListener("drop", (e) => {
      if (!dragId) return;
      const tabEl = e.target.closest("[data-tab-id]");
      listEl.querySelectorAll(".is-drag-over, .is-dragging").forEach((el) => el.classList.remove("is-drag-over", "is-dragging"));
      if (!tabEl || tabEl.dataset.tabId === dragId) { dragId = null; return; }
      e.preventDefault();
      const from = state.tabs.findIndex((t) => t.id === dragId);
      const to = state.tabs.findIndex((t) => t.id === tabEl.dataset.tabId);
      dragId = null;
      if (from < 0 || to < 0 || from === to) return;
      const [moved] = state.tabs.splice(from, 1);
      state.tabs.splice(to, 0, moved);
      render();
    });
    listEl.addEventListener("dragend", () => {
      dragId = null;
      listEl.querySelectorAll(".is-drag-over, .is-dragging").forEach((el) => el.classList.remove("is-drag-over", "is-dragging"));
    });

    const WORKSPACE_PRESETS = [
      { id: "reading", label: "Reading", icon: "book", tabs: ["#home", "#library", "#books", "#notebook"] },
      { id: "manga", label: "Manga", icon: "pages", tabs: ["#manga", "#discover", "#library", "#comics"] },
      { id: "creator", label: "Creator", icon: "edit", tabs: ["#write", "#create", "#ai", "#notebook"] },
      { id: "explore", label: "Explore", icon: "atlas", tabs: ["#world", "#discover", "#arcade", "#collectibles"] },
    ];

    const CUSTOM_WS_KEY = "kitsune.v2.workspaces.v1";
    const loadCustomWorkspaces = () => {
      try {
        const raw = JSON.parse(localStorage.getItem(CUSTOM_WS_KEY) || "[]");
        return Array.isArray(raw) ? raw.filter((w) => w && w.id && w.label && Array.isArray(w.tabs) && w.tabs.length) : [];
      } catch { return []; }
    };
    const saveCustomWorkspaces = (list) => {
      try { localStorage.setItem(CUSTOM_WS_KEY, JSON.stringify(list.slice(0, 12))); } catch {}
    };

    const applyPreset = (presetId) => {
      const custom = loadCustomWorkspaces();
      const p = WORKSPACE_PRESETS.find((x) => x.id === presetId) || custom.find((x) => x.id === presetId);
      if (!p) return;
      const pinned = state.tabs.filter((t) => t.pinned);
      const nextTabs = p.tabs.map((h) => {
        const [title, icon] = metaFor(h);
        return { id: makeId(), hash: h, title, icon };
      });
      state.tabs = [...pinned, ...nextTabs];
      state.activeId = nextTabs[0].id;
      if (normHash(location.hash) !== nextTabs[0].hash) location.hash = nextTabs[0].hash;
      render();
    };

    const SHORTCUTS = [
      ["⌘K", "Search everything / command palette"],
      ["⌘\\", "Collapse or expand sidebar"],
      ["⌥T", "Open New Tab Launchpad"],
      ["⌥W", "Close active tab"],
      ["⌥⇧T", "Reopen last closed tab"],
      ["⌥⇧D", "Duplicate active tab"],
      ["⌥1 – ⌥9", "Jump to tab (9 = last tab)"],
      ["⌥[ / ⌥]", "Previous / next tab"],
      ["⌘ / Ctrl + Click", "Open link in new tab"],
      ["Middle-click link", "Open link in background tab"],
      ["Double-click tab", "Pin or unpin tab"],
      ["?", "Show keyboard shortcuts"],
    ];

    let keysEl = null;
    const closeShortcuts = () => {
      if (keysEl) { keysEl.remove(); keysEl = null; }
    };
    const openShortcuts = () => {
      closeLaunchpad();
      closeTabMenu();
      closeShortcuts();
      const wrap = document.createElement("div");
      wrap.className = "v2-lp-bg";
      wrap.id = "v2-shortcuts";
      wrap.innerHTML = `<div class="v2-lp v2-keys-modal" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts">
        <div class="v2-lp-head">
          <div>
            <p class="eyebrow" style="margin:0 0 4px">Kitsune v2</p>
            <h2>Keyboard shortcuts</h2>
          </div>
          <button type="button" class="icon-btn" id="v2-keys-close" aria-label="Close shortcuts"><svg class="i" aria-hidden="true" focusable="false"><use href="#i-x"/></svg></button>
        </div>
        <div class="v2-keys-grid">
          ${SHORTCUTS.map(([k, d]) => `<div class="v2-key-row"><span>${escHtml(d)}</span><kbd>${escHtml(k)}</kbd></div>`).join("")}
        </div>
      </div>`;
      document.body.appendChild(wrap);
      keysEl = wrap;
      wrap.addEventListener("click", (e) => {
        if (e.target === wrap || e.target.closest("#v2-keys-close")) closeShortcuts();
      });
    };

    const LAUNCH_ITEMS = [
      { hash: "#home", title: "Home", icon: "home", tone: "#f59e0b", desc: "Continue reading & daily picks" },
      { hash: "#library", title: "Library", icon: "shelf", tone: "#fb923c", desc: "Your books, manga & series" },
      { hash: "#books", title: "Books", icon: "book", tone: "#38bdf8", desc: "Free classics & Originals" },
      { hash: "#manga", title: "Manga", icon: "pages", tone: "#f472b6", desc: "Series, scans & spotlights" },
      { hash: "#web", title: "Browser", icon: "browser", tone: "#60a5fa", desc: "Built-in reading browser" },
      { hash: "#world", title: "World", icon: "atlas", tone: "#34d399", desc: "Interactive 3D Kitsune world" },
      { hash: "#discover", title: "Discover", icon: "compass", tone: "#a78bfa", desc: "Trending & search everywhere" },
      { hash: "#notebook", title: "Notebook", icon: "highlight", tone: "#facc15", desc: "Highlights, notes & flashcards" },
      { hash: "#comics", title: "Comics", icon: "comics", tone: "#f87171", desc: "Strips & graphic novels" },
      { hash: "#ai", title: "AI Helper", icon: "spark", tone: "#2dd4bf", desc: "Summaries & recommendations" },
      { hash: "#write", title: "Writing Studio", icon: "edit", tone: "#c084fc", desc: "Draft chapters & story bible" },
      { hash: "#create", title: "Manga Creator", icon: "edit", tone: "#fb7185", desc: "Panels & Ink Studio" },
      { hash: "#stats", title: "Stats", icon: "chart", tone: "#4ade80", desc: "Streaks, goals & library tools" },
      { hash: "#collectibles", title: "Collectibles", icon: "gem", tone: "#818cf8", desc: "Daily capsules & showcase" },
      { hash: "#hub", title: "All Tools", icon: "grid", tone: "#94a3b8", desc: "Full Kitsune tools directory" },
      { hash: "#settings", title: "Settings", icon: "gear", tone: "#94a3b8", desc: "Themes, backups & profiles" },
    ];

    let lpEl = null;
    const closeLaunchpad = () => {
      if (lpEl) { lpEl.remove(); lpEl = null; }
    };

    const openLaunchpad = () => {
      closeTabMenu();
      closeLaunchpad();
      const wrap = document.createElement("div");
      wrap.className = "v2-lp-bg";
      wrap.id = "v2-launchpad";
      const renderTiles = (q = "") => {
        const needle = q.trim().toLowerCase();
        const items = needle
          ? LAUNCH_ITEMS.filter((i) => i.title.toLowerCase().includes(needle) || i.desc.toLowerCase().includes(needle) || i.hash.includes(needle))
          : LAUNCH_ITEMS;
        if (!items.length) return `<div class="v2-sw-empty">No matching destinations</div>`;
        return items.map((i) => `<button type="button" class="v2-lp-tile" data-lp-hash="${escHtml(i.hash)}">
          <span class="v2-lp-ico" style="--lp-tone:${i.tone}"><svg class="i" aria-hidden="true" focusable="false"><use href="#i-${i.icon}"/></svg></span>
          <span class="v2-lp-txt"><strong>${escHtml(i.title)}</strong><small>${escHtml(i.desc)}</small></span>
        </button>`).join("");
      };
      const customWs = loadCustomWorkspaces();
      const presetsHtml = `<div class="v2-lp-presets">
        <div class="v2-lp-sec-row">
          <span class="v2-lp-sec">Workspaces</span>
          <button type="button" class="v2-lp-save-ws" id="v2-lp-save-ws">+ Save current tabs</button>
        </div>
        <form class="v2-lp-save-form" id="v2-lp-save-form" hidden>
          <input type="text" id="v2-lp-ws-name" maxlength="28" placeholder="Workspace name (e.g. Weekend Manga)…" aria-label="Workspace name">
          <button type="submit" class="v2-lp-save-go">Save</button>
          <button type="button" class="v2-lp-save-cancel" id="v2-lp-save-cancel">Cancel</button>
        </form>
        <div class="v2-lp-preset-row">
          ${WORKSPACE_PRESETS.map((p) => `<button type="button" class="v2-lp-preset" data-lp-preset="${p.id}">
            <svg class="i" aria-hidden="true" focusable="false"><use href="#i-${p.icon}"/></svg>
            <span>${escHtml(p.label)}</span>
          </button>`).join("")}
        </div>
        ${customWs.length ? `<div class="v2-lp-chips">${customWs.map((w) => `<span class="v2-lp-ws-pill">
          <button type="button" class="v2-lp-chip" data-lp-preset="${escHtml(w.id)}">${escHtml(w.label)} <small>${w.tabs.length}</small></button>
          <button type="button" class="v2-lp-ws-del" data-lp-del-ws="${escHtml(w.id)}" aria-label="Delete ${escHtml(w.label)}" title="Delete workspace">×</button>
        </span>`).join("")}</div>` : ""}
      </div>`;
      const recentHtml = closedStack.length
        ? `<div class="v2-lp-recent"><span class="v2-lp-sec">Recently closed</span><div class="v2-lp-chips">${closedStack.slice(-5).reverse().map((r, idx) => `<button type="button" class="v2-lp-chip" data-lp-reopen="${closedStack.length - 1 - idx}">${escHtml(r.title)}</button>`).join("")}</div></div>`
        : "";
      const densityNow = root.dataset.v2Density === "compact" ? "compact" : "cozy";
      wrap.innerHTML = `<div class="v2-lp" role="dialog" aria-modal="true" aria-label="New tab launchpad">
        <div class="v2-lp-head">
          <div>
            <p class="eyebrow" style="margin:0 0 4px">Kitsune v2</p>
            <h2>Open a new tab</h2>
          </div>
          <div class="v2-lp-controls">
            <button type="button" class="v2-lp-mode" id="v2-lp-keys" title="Keyboard shortcuts (?)">?</button>
            <button type="button" class="v2-lp-mode" id="v2-lp-density" title="Toggle UI density">${densityNow === "compact" ? "Compact" : "Cozy"}</button>
            <button type="button" class="icon-btn" id="v2-lp-close" aria-label="Close launchpad"><svg class="i" aria-hidden="true" focusable="false"><use href="#i-x"/></svg></button>
          </div>
        </div>
        <div class="v2-lp-search">
          <svg class="i" aria-hidden="true" focusable="false"><use href="#i-search"/></svg>
          <input type="search" id="v2-lp-input" placeholder="Jump to any destination…" autocomplete="off" aria-label="Filter destinations">
          <kbd>Esc</kbd>
        </div>
        ${presetsHtml}
        <div class="v2-lp-grid" id="v2-lp-grid">${renderTiles()}</div>
        ${recentHtml}
      </div>`;
      document.body.appendChild(wrap);
      lpEl = wrap;
      const input = wrap.querySelector("#v2-lp-input");
      const grid = wrap.querySelector("#v2-lp-grid");
      input?.focus();
      input?.addEventListener("input", () => {
        if (grid) grid.innerHTML = renderTiles(input.value);
      });
      input?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          const first = grid?.querySelector("[data-lp-hash]");
          if (first) first.click();
        }
      });
      wrap.querySelector("#v2-lp-save-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const clean = (wrap.querySelector("#v2-lp-ws-name")?.value || "").trim().slice(0, 28);
        if (!clean) return;
        const list = loadCustomWorkspaces();
        list.unshift({
          id: "ws_" + Date.now().toString(36),
          label: clean,
          tabs: state.tabs.map((t) => t.hash),
        });
        saveCustomWorkspaces(list);
        openLaunchpad();
      });
      wrap.addEventListener("click", (e) => {
        if (e.target === wrap || e.target.closest("#v2-lp-close")) return closeLaunchpad();
        if (e.target.closest("#v2-lp-keys")) return openShortcuts();
        if (e.target.closest("#v2-lp-save-ws")) {
          const form = wrap.querySelector("#v2-lp-save-form");
          const inp = wrap.querySelector("#v2-lp-ws-name");
          if (form && inp) {
            form.hidden = false;
            inp.value = "";
            inp.focus();
          }
          return;
        }
        if (e.target.closest("#v2-lp-save-cancel")) {
          const form = wrap.querySelector("#v2-lp-save-form");
          if (form) form.hidden = true;
          return;
        }
        const delWs = e.target.closest("[data-lp-del-ws]");
        if (delWs) {
          const list = loadCustomWorkspaces().filter((w) => w.id !== delWs.dataset.lpDelWs);
          saveCustomWorkspaces(list);
          openLaunchpad();
          return;
        }
        const preset = e.target.closest("[data-lp-preset]");
        if (preset) {
          closeLaunchpad();
          applyPreset(preset.dataset.lpPreset);
          return;
        }
        if (e.target.closest("#v2-lp-density")) {
          const next = root.dataset.v2Density === "compact" ? "cozy" : "compact";
          root.dataset.v2Density = next;
          try { localStorage.setItem("kitsune.v2.density", next); } catch {}
          e.target.closest("#v2-lp-density").textContent = next === "compact" ? "Compact" : "Cozy";
          return;
        }
        const reopen = e.target.closest("[data-lp-reopen]");
        if (reopen) {
          const idx = Number(reopen.dataset.lpReopen);
          const item = closedStack.splice(idx, 1)[0];
          closeLaunchpad();
          if (item) openTab(item.hash, true);
          return;
        }
        const tile = e.target.closest("[data-lp-hash]");
        if (tile) {
          const h = tile.dataset.lpHash;
          closeLaunchpad();
          openTab(h, true);
        }
      });
    };

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (keysEl) { e.preventDefault(); closeShortcuts(); return; }
        if (lpEl) { e.preventDefault(); closeLaunchpad(); return; }
      }
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "") || document.activeElement?.isContentEditable;
      if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key === "?") {
        e.preventDefault();
        openShortcuts();
      }
    });

    newBtn.addEventListener("click", () => openLaunchpad());

    switchBtn.addEventListener("click", () => {
      closeTabMenu();
      const rect = switchBtn.getBoundingClientRect();
      const menu = document.createElement("div");
      menu.className = "v2-tab-menu v2-tab-switcher";
      menu.setAttribute("role", "menu");
      const showFilter = state.tabs.length >= 4;
      const listHtml = (q = "") => {
        const needle = q.trim().toLowerCase();
        const filtered = needle
          ? state.tabs.filter((t) => (t.title || "").toLowerCase().includes(needle) || (t.hash || "").toLowerCase().includes(needle))
          : state.tabs;
        if (!filtered.length) return `<div class="v2-sw-empty">No matching tabs</div>`;
        return filtered.map((t) => {
          const ic = t.icon || metaFor(t.hash)[1];
          const active = t.id === state.activeId;
          return `<button type="button" role="menuitem" class="${active ? "is-active" : ""}" data-sw-id="${escHtml(t.id)}">
            <span class="v2-sw-left"><svg class="i" aria-hidden="true" focusable="false"><use href="#i-${escHtml(ic)}"/></svg><span>${escHtml(t.title)}</span></span>
            ${t.pinned ? `<kbd>pin</kbd>` : active ? `<kbd>now</kbd>` : ""}
          </button>`;
        }).join("");
      };
      menu.innerHTML =
        (showFilter ? `<input class="v2-sw-filter" type="search" placeholder="Filter open tabs…" aria-label="Filter open tabs">` : "") +
        `<div class="v2-sw-list">${listHtml()}</div>` +
        `<div class="v2-tab-sep"></div>` +
        `<button type="button" role="menuitem" data-sw-new="1"><span>New tab</span><kbd>⌥T</kbd></button>` +
        `<button type="button" role="menuitem" data-sw-reopen="1"${closedStack.length ? "" : " disabled"}><span>Reopen closed tab</span><kbd>⌥⇧T</kbd></button>`;
      document.body.appendChild(menu);
      const mr = menu.getBoundingClientRect();
      menu.style.left = Math.min(window.innerWidth - mr.width - 8, Math.max(8, rect.right - mr.width)) + "px";
      menu.style.top = Math.min(window.innerHeight - mr.height - 8, rect.bottom + 6) + "px";
      tabMenuEl = menu;
      const filterInput = menu.querySelector(".v2-sw-filter");
      if (filterInput) {
        filterInput.focus();
        filterInput.addEventListener("input", () => {
          const box = menu.querySelector(".v2-sw-list");
          if (box) box.innerHTML = listHtml(filterInput.value);
        });
      }
      menu.addEventListener("click", (e) => {
        const sw = e.target.closest("[data-sw-id]");
        if (sw) { closeTabMenu(); activateTab(sw.dataset.swId); return; }
        if (e.target.closest("[data-sw-new]")) { closeTabMenu(); openTab("#home", true); return; }
        if (e.target.closest("[data-sw-reopen]") && closedStack.length) { closeTabMenu(); reopenTab(); }
      });
    });

    // Ctrl/Cmd+click or middle-click on internal hash links opens in a new tab
    document.addEventListener("click", (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.('a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      openTab(a.getAttribute("href"), true);
    });
    document.addEventListener("auxclick", (e) => {
      if (e.button !== 1) return;
      if (e.target.closest?.("#v2-tabs")) return;
      const a = e.target.closest?.('a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      openTab(a.getAttribute("href"), false);
    });

    window.addEventListener("hashchange", () => {
      const h = normHash(location.hash);
      const active = state.tabs.find((t) => t.id === state.activeId);
      if (active && active.hash !== h) {
        const [title, icon] = metaFor(h);
        active.hash = h;
        active.title = title;
        active.icon = icon;
        render();
      }
    });

    window.addEventListener("keydown", (e) => {
      if (e.altKey && !e.metaKey && !e.ctrlKey && !e.shiftKey && /^[1-9]$/.test(e.key)) {
        const n = Number(e.key);
        const target = n === 9 ? state.tabs.at(-1) : state.tabs[n - 1];
        if (target) {
          e.preventDefault();
          activateTab(target.id);
        }
      } else if (e.altKey && e.shiftKey && !e.metaKey && !e.ctrlKey && e.key.toLowerCase() === "t") {
        e.preventDefault();
        reopenTab();
      } else if (e.altKey && e.shiftKey && !e.metaKey && !e.ctrlKey && e.key.toLowerCase() === "d") {
        e.preventDefault();
        const active = state.tabs.find((t) => t.id === state.activeId);
        if (active) openTab(active.hash, true);
      } else if (e.altKey && !e.metaKey && !e.ctrlKey && e.key.toLowerCase() === "t") {
        e.preventDefault();
        openLaunchpad();
      } else if (e.altKey && !e.metaKey && !e.ctrlKey && e.key.toLowerCase() === "w") {
        e.preventDefault();
        closeTab(state.activeId);
      } else if (e.altKey && !e.metaKey && !e.ctrlKey && (e.key === "]" || e.key === "[")) {
        e.preventDefault();
        const idx = state.tabs.findIndex((t) => t.id === state.activeId);
        if (idx === -1) return;
        const nextIdx = (idx + (e.key === "]" ? 1 : -1) + state.tabs.length) % state.tabs.length;
        activateTab(state.tabs[nextIdx].id);
      }
    });

    // Observe breadcrumb/title updates from SPA router
    const crumbsEl = document.getElementById("crumbs");
    if (crumbsEl && window.MutationObserver) {
      new MutationObserver(() => syncActiveTitle()).observe(crumbsEl, { childList: true, subtree: true, characterData: true });
    }

    render();
    setTimeout(syncActiveTitle, 120);
  }

  function wireBackToTop() {
    if (document.getElementById("v2-totop")) return;
    const btn = document.createElement("button");
    btn.id = "v2-totop";
    btn.className = "v2-totop";
    btn.type = "button";
    btn.setAttribute("aria-label", "Back to top");
    btn.title = "Back to top";
    btn.innerHTML = `<svg class="i" aria-hidden="true" focusable="false"><use href="#i-back"/></svg>`;
    document.body.appendChild(btn);
    let ticking = false;
    const update = () => {
      ticking = false;
      btn.classList.toggle("is-shown", window.scrollY > 520);
    };
    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    btn.addEventListener("click", () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
    update();
  }

  function wireThemeColorSync() {
    const metas = document.querySelectorAll('meta[name="theme-color"]');
    if (!metas.length) return;
    const sync = () => {
      const explicit = root.dataset.theme;
      const lt = root.dataset.liteTheme;
      const dark = explicit === "dark" || (explicit !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      const color = lt === "oled" ? "#000000" : lt === "dark" ? "#0f1117" : lt === "paper" ? "#f5f0e6" : (dark ? "#09090d" : "#f6f4ef");
      metas.forEach((m) => { m.content = color; });
    };
    sync();
    if (window.MutationObserver) {
      new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-lite-theme"] });
    }
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", sync);
  }

  function wireDensity() {
    try {
      const saved = localStorage.getItem("kitsune.v2.density");
      if (saved === "compact" || saved === "cozy") root.dataset.v2Density = saved;
    } catch {}
    const pop = document.getElementById("topbar-tools-pop");
    if (!pop || document.getElementById("v2-density-btn")) return;
    const btn = document.createElement("button");
    btn.className = "ttp-item";
    btn.type = "button";
    btn.id = "v2-density-btn";
    btn.setAttribute("role", "menuitem");
    const syncLabel = () => {
      const isCompact = root.dataset.v2Density === "compact";
      btn.innerHTML = `<svg class="i" aria-hidden="true" focusable="false"><use href="#i-grid"/></svg><span><strong>Density: ${isCompact ? "Compact" : "Cozy"}</strong></span>`;
    };
    syncLabel();
    btn.addEventListener("click", () => {
      const next = root.dataset.v2Density === "compact" ? "cozy" : "compact";
      root.dataset.v2Density = next;
      try { localStorage.setItem("kitsune.v2.density", next); } catch {}
      syncLabel();
    });
    pop.appendChild(btn);
  }

  const init = () => {
    wireV1Links();
    wireCollapse();
    wireScrollTopbar();
    wireSpotlight();
    wireTabs();
    wireBackToTop();
    wireThemeColorSync();
    wireDensity();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
