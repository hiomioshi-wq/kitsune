var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// homeplans.js
var homeplans_exports = {};
__export(homeplans_exports, {
  homePlans: () => homePlans
});
import { esc as esc3 } from "../util.js";
import { kvGet as kvGet2, allProgress, getItem } from "../store.js";
import { openItem } from "./common.js";
async function homePlans(view) {
  const box = view.querySelector("#home-plans");
  if (!box) return;
  const plans = await kvGet2("readingPlans", {}) || {}, ids = Object.keys(plans);
  if (!ids.length) return;
  const P = await allProgress(), now = Date.now();
  const rows = ids.map((id) => {
    const it = getItem(id);
    if (!it?.pages) return null;
    const left = it.pages - (P[id]?.pos != null ? P[id].pos + 1 : 0);
    if (left <= 0) return null;
    const days = Math.max(1, Math.ceil((plans[id].by - now) / 864e5));
    return { it, left, days, n: Math.ceil(left / days) };
  }).filter(Boolean).sort((a, b) => a.days - b.days).slice(0, 3);
  if (!rows.length || !view.contains(box)) return;
  box.innerHTML = `<section class="section"><div class="section-head"><h2 class="h2">Today's plan</h2><a href="#tools/plan">Edit plans</a></div><div style="display:grid;gap:8px">${rows.map((r) => `<div style="display:flex;gap:10px;align-items:center;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface)"><div style="flex:1;min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc3(r.it.title)}</b><small class="muted">${r.n} page${r.n === 1 ? "" : "s"} today \xB7 ${r.left} left \xB7 ${r.days} day${r.days === 1 ? "" : "s"} to go</small></div><button class="btn btn-sm btn-accent" type="button" data-plan="${esc3(r.it.id)}">Read</button></div>`).join("")}</div></section>`;
  box.onclick = (e) => {
    const b = e.target.closest("[data-plan]");
    if (b) openItem(getItem(b.dataset.plan));
  };
}
var init_homeplans = __esm({
  "homeplans.js"() {
  }
});

// dailyspin.js
import { $, esc, icon, modal, toast, today } from "../util.js";
import { kvGet, settings } from "../store.js";
var KEY = "kitsune.dailySpin.v1";
var PRIZES = [
  { label: "+25 Koban", icon: "\u{1FA99}", koban: 25, sparks: 0, gold: 0, weight: 28 },
  { label: "+40 Koban", icon: "\u{1FA99}", koban: 40, sparks: 0, gold: 0, weight: 22 },
  { label: "+30 Sparks", icon: "\u2728", koban: 0, sparks: 30, gold: 0, weight: 22 },
  { label: "+60 Sparks", icon: "\u26A1", koban: 0, sparks: 60, gold: 0, weight: 12 },
  { label: "+100 Koban", icon: "\u{1F4B0}", koban: 100, sparks: 0, gold: 0, weight: 10 },
  { label: "+1 Gold Koban", icon: "\u{1F31F}", koban: 20, sparks: 20, gold: 1, weight: 6 }
];
function loadSpin() {
  try {
    const d = today();
    const raw = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (raw.day !== d) return { day: d, used: 0, history: raw.history || [] };
    return { day: d, used: raw.used || 0, history: raw.history || [] };
  } catch {
    return { day: today(), used: 0, history: [] };
  }
}
function saveSpin(st) {
  try {
    localStorage.setItem(KEY, JSON.stringify(st));
  } catch {
  }
}
function pickPrize() {
  const total = PRIZES.reduce((s, p) => s + p.weight, 0);
  let r = Math.random() * total;
  for (const p of PRIZES) {
    r -= p.weight;
    if (r <= 0) return p;
  }
  return PRIZES[0];
}
async function openDailySpin() {
  const stats = await kvGet("stats", { days: {} });
  const pagesToday = stats?.days?.[today()]?.pages || 0;
  const goal = Math.max(1, settings.goal || 20);
  const goalMet = pagesToday >= goal;
  const m = modal({
    title: "Daily Foxfire Spin",
    body: `<div class="ds-wrap" id="ds-wrap"></div>`,
    actions: `<button class="btn btn-accent" type="button" data-close>Done</button>`
  });
  const wrap = $("#ds-wrap", m.root);
  let spinning = false;
  let lastPrize = null;
  const draw = () => {
    const st = loadSpin();
    const maxSpins = goalMet ? 2 : 1;
    const left = Math.max(0, maxSpins - st.used);
    wrap.innerHTML = `
      <div class="ds-head">
        <p class="muted" style="margin:0">You get <strong>1 free spin</strong> every day, plus <strong>1 bonus spin</strong> when you hit today's reading goal (${pagesToday}/${goal} pages).</p>
        <span class="pill mono">${left} spin${left === 1 ? "" : "s"} left today</span>
      </div>
      <div class="ds-grid">
        ${PRIZES.map((p) => `<div class="ds-slot${lastPrize === p ? " is-win" : ""}">
          <span class="ds-ico" aria-hidden="true">${p.icon}</span>
          <strong>${esc(p.label)}</strong>
        </div>`).join("")}
      </div>
      <div class="ds-act">
        <button type="button" class="btn btn-accent btn-lg" id="ds-go" ${left <= 0 || spinning ? "disabled" : ""}>
          ${spinning ? "Spinning\u2026" : left > 0 ? `${icon("spark")} Spin Now!` : goalMet ? "All spins used today" : `Read ${goal - pagesToday} more pages for bonus spin`}
        </button>
      </div>
      ${st.history.length ? `<div class="ds-hist"><span class="eyebrow">Recent wins</span><div class="chips">${st.history.slice(0, 5).map((h) => `<span class="chip">${esc(h)}</span>`).join("")}</div></div>` : ""}
    `;
  };
  draw();
  wrap.addEventListener("click", async (e) => {
    if (!e.target.closest("#ds-go") || spinning) return;
    const st = loadSpin();
    const maxSpins = goalMet ? 2 : 1;
    if (st.used >= maxSpins) return;
    spinning = true;
    draw();
    const slots = [...wrap.querySelectorAll(".ds-slot")];
    for (let i = 0; i < 10; i++) {
      if (!m.root.isConnected) { spinning = false; return; }
      slots.forEach((s) => s.classList.remove("is-lit"));
      slots[i % slots.length]?.classList.add("is-lit");
      await new Promise((r) => setTimeout(r, 65 + i * 12));
    }
    const prize = pickPrize();
    lastPrize = prize;
    st.used++;
    st.history = [`${prize.icon} ${prize.label}`, ...st.history].slice(0, 8);
    saveSpin(st);
    if (prize.koban || prize.gold) {
      const { earnCurrency, earnGoldKoban } = await import("../currency.js");
      if (prize.koban) await earnCurrency(prize.koban, "Daily Foxfire Spin", { silent: true });
      if (prize.gold) await earnGoldKoban(prize.gold, "Daily Foxfire Spin", { silent: true });
    }
    if (prize.sparks) {
      try {
        const wsKey = "kitsune.websimEvent.v1";
        const ws = JSON.parse(localStorage.getItem(wsKey) || "{}");
        ws.sparks = (ws.sparks || 0) + prize.sparks;
        localStorage.setItem(wsKey, JSON.stringify(ws));
      } catch {
      }
    }
    spinning = false;
    toast(`Won ${prize.icon} ${prize.label}!`);
    draw();
  });
}

// __merge_entry_home.js
import { $ as $2, esc as esc4, icon as icon3, coverHtml as coverHtml2, api, plural, fmtMinutes, today as today2 } from "../util.js";
import { kvSet, lib, coverSrc as coverSrc2, allProgress as allProgress2, progressPct as progressPct2, kvGet as kvGet3, streak, streakFreezes, settings as settings2, onLibraryChange, getQueue, getItem as getItem2, finishedThisYear, expectedByNow } from "../store.js";
import { itemCard, wireItems, openItem as openItem2, TYPE_LABEL } from "./common.js";
import { setCrumbs } from "../main.js";
import { isKids } from "../profiles.js";

// coverflow.js
import { esc as esc2, icon as icon2, coverHtml } from "../util.js";
import { coverSrc, progressPct } from "../store.js";
function coverflowHtml(items, prog, { label = "Books" } = {}) {
  if (!items.length) return "";
  return `<div class="flow-wrap">
    <div class="flow" tabindex="0" role="listbox" aria-label="${esc2(label)}" data-active="0">
      ${items.map((i, k) => {
    const pct = progressPct(prog[i.id]);
    return `<button class="flow-item" type="button" role="option" data-id="${esc2(i.id)}" data-k="${k}" aria-label="${esc2(i.title)}${pct ? `, ${pct}% read` : ""}">
          ${coverHtml(coverSrc(i), i.title, { pct })}
          <span class="flow-cap"><strong>${esc2(i.title)}</strong><small>${esc2(i.series || i.author || "")}${pct ? ` \xB7 ${pct}%` : ""}</small></span>
        </button>`;
  }).join("")}
    </div>
    <button class="flow-nav flow-prev" type="button" aria-label="Previous">${icon2("back")}</button>
    <button class="flow-nav flow-next" type="button" aria-label="Next">${icon2("next")}</button>
  </div>`;
}
function wireCoverflow(root, onOpen) {
  const flow = root?.querySelector(".flow");
  if (!flow) return;
  const items = [...flow.querySelectorAll(".flow-item")];
  let active = Math.min(1, items.length - 1);
  const narrow = () => flow.clientWidth < 560;
  const place = () => {
    const gap = narrow() ? 92 : 150, side = narrow() ? 56 : 70;
    items.forEach((el, k) => {
      const d = k - active, a = Math.abs(d);
      const x = d === 0 ? 0 : Math.sign(d) * (side + a * gap * 0.62);
      const rot = d === 0 ? 0 : -Math.sign(d) * 52;
      const z = d === 0 ? 90 : -40 - a * 34;
      el.style.transform = `translateX(${x}px) translateZ(${z}px) rotateY(${rot}deg)`;
      el.style.zIndex = String(100 - a);
      el.style.opacity = a > 4 ? "0" : String(1 - a * 0.12);
      el.style.pointerEvents = a > 4 ? "none" : "";
      el.classList.toggle("is-active", d === 0);
      el.setAttribute("aria-selected", String(d === 0));
      el.tabIndex = -1;
    });
    flow.dataset.active = String(active);
    root.querySelector(".flow-prev").disabled = active === 0;
    root.querySelector(".flow-next").disabled = active === items.length - 1;
  };
  const go = (k) => {
    active = Math.max(0, Math.min(items.length - 1, k));
    place();
  };
  flow.addEventListener("click", (e) => {
    const b = e.target.closest(".flow-item");
    if (!b || dragged) return;
    const k = Number(b.dataset.k);
    if (k === active) onOpen(b.dataset.id);
    else go(k);
  });
  root.querySelector(".flow-prev").onclick = () => go(active - 1);
  root.querySelector(".flow-next").onclick = () => go(active + 1);
  flow.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(active - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(active + 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onOpen(items[active].dataset.id);
    } else if (e.key === "Home") {
      e.preventDefault();
      go(0);
    } else if (e.key === "End") {
      e.preventDefault();
      go(items.length - 1);
    }
  });
  let wheelAt = 0;
  flow.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaX) < Math.abs(e.deltaY) || Math.abs(e.deltaX) < 8) return;
    e.preventDefault();
    const now = Date.now();
    if (now - wheelAt < 220) return;
    wheelAt = now;
    go(active + Math.sign(e.deltaX));
  }, { passive: false });
  let startX = null, dragged = false;
  flow.addEventListener("pointerdown", (e) => {
    startX = e.clientX;
    dragged = false;
  });
  flow.addEventListener("pointermove", (e) => {
    if (startX != null && Math.abs(e.clientX - startX) > 12) dragged = true;
  });
  flow.addEventListener("pointerup", (e) => {
    if (startX == null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) go(active - Math.round(dx / (narrow() ? 90 : 140)) || active - Math.sign(dx));
    setTimeout(() => dragged = false, 0);
  });
  flow.addEventListener("pointercancel", () => {
    startX = null;
    dragged = false;
  });
  const onResize = () => {
    if (!flow.isConnected) return removeEventListener("resize", onResize);
    place();
  };
  addEventListener("resize", onResize, { passive: true });
  place();
}

// __merge_entry_home.js
import { isLite, setLite, getLiteTheme, setLiteTheme, getLiteFont, setLiteFont, getLiteDensity, setLiteDensity, LITE_THEMES, LITE_FONTS, LITE_DENSITIES } from "../lite.js";

let liteQuery = "";
let liteFilter = (() => {
  try {
    const v = localStorage.getItem("kitsune.lite.filter");
    return ["all", "prog", "book", "manga", "audio"].includes(v) ? v : "all";
  } catch { return "all"; }
})();
let liteSort = (() => {
  try {
    const v = localStorage.getItem("kitsune.lite.sort");
    return v === "title" || v === "progress" ? v : "recent";
  } catch { return "recent"; }
})();
let liteLimit = 48;

async function renderLiteHome(view) {
  const [prog, st] = await Promise.all([allProgress2(), kvGet3("stats", { days: {} })]);
  const inProgress = lib.items.filter((i) => {
    const p = prog[i.id];
    return p && p.pos > 0 && progressPct2(p) < 100;
  }).sort((a, b) => (prog[b.id].updated || 0) - (prog[a.id].updated || 0));
  const finishedCount = lib.items.filter((i) => progressPct2(prog[i.id]) >= 100 || i.status === "completed").length;
  const hero = inProgress[0];
  const pagesToday = st?.days?.[today2()]?.pages || 0;
  const goal = Math.max(1, settings2.goal || 20);
  const pct = Math.min(100, Math.round((pagesToday / goal) * 100));
  const curTheme = getLiteTheme();
  const curFont = getLiteFont();
  const curDensity = getLiteDensity();

  const FILTERS = [
    ["all", "All"],
    ["prog", "In progress"],
    ["book", "Books"],
    ["manga", "Manga"],
    ["audio", "Audio"],
  ];
  const themeLabel = { system: "System", paper: "Paper", dark: "Dark", oled: "OLED" };
  const fontLabel = { sans: "Sans", serif: "Serif", mono: "Mono" };
  const densityLabel = { cozy: "Cozy", compact: "Compact" };

  const matchItems = () => {
    const q = liteQuery.trim().toLowerCase();
    const list = lib.items.filter((i) => {
      if (liteFilter === "prog") {
        const p = prog[i.id];
        if (!(p && p.pos > 0 && progressPct2(p) < 100)) return false;
      } else if (liteFilter !== "all" && i.type !== liteFilter) {
        return false;
      }
      if (!q) return true;
      return `${i.title || ""} ${i.author || ""} ${i.series || ""} ${i.type || ""}`.toLowerCase().includes(q);
    });
    if (liteSort === "title") {
      return list.sort((a, b) => String(a.title || "").localeCompare(String(b.title || ""), undefined, { numeric: true, sensitivity: "base" }));
    }
    if (liteSort === "progress") {
      return list.sort((a, b) => progressPct2(prog[b.id]) - progressPct2(prog[a.id]));
    }
    return list.sort((a, b) => (prog[b.id]?.updated || b.added || 0) - (prog[a.id]?.updated || a.added || 0));
  };

  view.innerHTML = `<div class="lite-home">
    <div class="lite-head">
      <h1>Kitsune Lite</h1>
      <div class="lite-prefs" aria-label="Lite appearance">
        <div class="lite-pref-group" role="group" aria-label="Theme">
          <span>Theme</span>
          ${LITE_THEMES.map((t) => `<button type="button" class="lite-pref-btn" data-lite-theme="${t}" aria-pressed="${curTheme === t}">${themeLabel[t]}</button>`).join("")}
        </div>
        <div class="lite-pref-group" role="group" aria-label="Font">
          <span>Font</span>
          ${LITE_FONTS.map((f) => `<button type="button" class="lite-pref-btn" data-lite-font="${f}" aria-pressed="${curFont === f}">${fontLabel[f]}</button>`).join("")}
        </div>
        <div class="lite-pref-group" role="group" aria-label="Density">
          <span>View</span>
          ${LITE_DENSITIES.map((d) => `<button type="button" class="lite-pref-btn" data-lite-density="${d}" aria-pressed="${curDensity === d}">${densityLabel[d]}</button>`).join("")}
        </div>
      </div>
    </div>

    <div class="lite-stats">
      <div class="lite-stat"><b>${lib.items.length}</b><span>In library</span></div>
      <div class="lite-stat"><b>${inProgress.length}</b><span>In progress</span></div>
      <div class="lite-stat"><b>${finishedCount}</b><span>Finished</span></div>
      <div class="lite-stat"><b>${pagesToday}/${goal}</b><span>Today's goal (${pct}%)</span><div class="lite-goal-bar"><i style="width:${pct}%"></i></div></div>
    </div>

    ${hero ? heroCard(hero, prog[hero.id]) : ""}

    <div class="lite-actions">
      <a class="btn" href="#library">${icon3("shelf")}Library (${lib.items.length})</a>
      <a class="btn" href="#books">${icon3("book")}Books</a>
      <a class="btn" href="#manga">${icon3("pages")}Manga</a>
      ${lib.items.length >= 2 ? `<button class="btn" type="button" id="lite-surprise">${icon3("spark")}Surprise me</button>` : ""}
      <button class="btn" type="button" data-action="import">${icon3("plus")}Add files</button>
    </div>

    ${lib.items.length ? `<section>
      <div class="lite-toolbar">
        <div class="lite-search-wrap">
          <input class="lite-search" id="lite-q" type="search" value="${esc4(liteQuery)}" placeholder="Filter your library instantly… (Esc clears)" aria-label="Filter library">
          <button type="button" class="lite-search-x" id="lite-q-x" aria-label="Clear search" title="Clear search"${liteQuery ? "" : " hidden"}>×</button>
        </div>
        <div class="lite-pref-group" role="group" aria-label="Sort library">
          <span>Sort</span>
          ${[["recent", "Recent"], ["title", "A–Z"], ["progress", "Progress"]].map(([k, l]) => `<button type="button" class="lite-pref-btn" data-lite-sort="${k}" aria-pressed="${liteSort === k}">${l}</button>`).join("")}
        </div>
        <div class="lite-chips" role="tablist" aria-label="Filter by type">
          ${FILTERS.map(([k, l]) => `<button type="button" class="lite-chip${liteFilter === k ? " is-on" : ""}" data-lite-filter="${k}" aria-pressed="${liteFilter === k}">${l}</button>`).join("")}
        </div>
      </div>
      <div class="lite-sec-head" style="margin-top:14px"><h2 id="lite-grid-title">Your library</h2><a href="#library">Full library</a></div>
      <div class="lite-grid" id="l-grid"></div>
      <div id="lite-more-wrap" style="margin-top:14px;text-align:center" hidden><button class="btn" type="button" id="lite-more-btn">Show more</button></div>
    </section>` : `<div class="lite-empty">
      <p>Your library is empty. Add a file you own or grab a free public-domain book.</p>
      <div class="lite-actions">
        <button class="btn btn-accent" type="button" data-action="import">${icon3("plus")}Add files</button>
        <a class="btn" href="#books">Browse free books</a>
      </div>
    </div>`}

    <div class="lite-foot-note">
      <span>Zero extra bloat: no background feeds, animations, external fonts, or widgets.</span>
      <span><button class="link-btn" type="button" id="lite-copy-link" style="margin-right:12px">Copy link</button><a href="/nojs.html" style="color:inherit;margin-right:12px">No-JS Mode</a><button class="link-btn" type="button" id="lite-exit">Switch to full Kitsune</button></span>
    </div>
  </div>`;

  const paintGrid = () => {
    const grid = $2("#l-grid", view);
    const title = $2("#lite-grid-title", view);
    const moreWrap = $2("#lite-more-wrap", view);
    const moreBtn = $2("#lite-more-btn", view);
    if (!grid) return;
    const items = matchItems();
    if (title) title.textContent = liteQuery.trim() || liteFilter !== "all" ? `Matches (${items.length})` : `Your library (${items.length})`;
    grid.innerHTML = items.length
      ? items.slice(0, liteLimit).map((i) => itemCard(i, prog[i.id])).join("")
      : `<div class="muted" style="grid-column:1/-1;margin:8px 0;display:flex;align-items:center;gap:12px;flex-wrap:wrap"><span>No items match your filter.</span><button type="button" class="btn btn-sm" id="lite-clear-filters">Clear filters</button></div>`;
    $2("#lite-clear-filters", grid)?.addEventListener("click", () => {
      liteQuery = "";
      liteFilter = "all";
      liteLimit = 48;
      try { localStorage.removeItem("kitsune.lite.filter"); } catch {}
      if (qInput) qInput.value = "";
      if (qClear) qClear.hidden = true;
      view.querySelectorAll("[data-lite-filter]").forEach((b) => {
        const on = b.dataset.liteFilter === "all";
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", String(on));
      });
      paintGrid();
      qInput?.focus();
    });
    if (moreWrap && moreBtn) {
      const rem = items.length - liteLimit;
      moreWrap.hidden = rem <= 0;
      if (rem > 0) moreBtn.textContent = `Show more (${rem} remaining)`;
    }
    wireItems(grid, () => renderLiteHome(view));
  };
  paintGrid();

  const qInput = $2("#lite-q", view);
  const qClear = $2("#lite-q-x", view);
  const syncClear = () => { if (qClear) qClear.hidden = !qInput?.value; };
  qInput?.addEventListener("input", (e) => {
    liteQuery = e.target.value;
    liteLimit = 48;
    syncClear();
    paintGrid();
  });
  qClear?.addEventListener("click", () => {
    if (qInput) qInput.value = "";
    liteQuery = "";
    liteLimit = 48;
    syncClear();
    paintGrid();
    qInput?.focus();
  });
  qInput?.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && qInput.value) {
      e.preventDefault();
      e.stopPropagation();
      qInput.value = "";
      liteQuery = "";
      liteLimit = 48;
      syncClear();
      paintGrid();
    }
  });
  $2("#lite-surprise", view)?.addEventListener("click", () => {
    const unread = lib.items.filter((i) => progressPct2(prog[i.id]) < 100);
    const pool = unread.length ? unread : lib.items;
    if (pool.length) openItem2(pool[Math.floor(Math.random() * pool.length)]);
  });
  view.querySelectorAll("[data-lite-density]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = setLiteDensity(btn.dataset.liteDensity);
      view.querySelectorAll("[data-lite-density]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.liteDensity === next)));
    });
  });
  view.querySelectorAll("[data-lite-sort]").forEach((btn) => {
    btn.addEventListener("click", () => {
      liteSort = btn.dataset.liteSort;
      try {
        if (liteSort === "recent") localStorage.removeItem("kitsune.lite.sort");
        else localStorage.setItem("kitsune.lite.sort", liteSort);
      } catch {}
      view.querySelectorAll("[data-lite-sort]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      paintGrid();
    });
  });
  $2("#lite-more-btn", view)?.addEventListener("click", () => {
    liteLimit += 48;
    paintGrid();
  });
  view.querySelectorAll("[data-lite-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      liteFilter = btn.dataset.liteFilter;
      liteLimit = 48;
      try {
        if (liteFilter === "all") localStorage.removeItem("kitsune.lite.filter");
        else localStorage.setItem("kitsune.lite.filter", liteFilter);
      } catch {}
      view.querySelectorAll("[data-lite-filter]").forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", String(on));
      });
      paintGrid();
    });
  });
  view.querySelectorAll("[data-lite-theme]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = setLiteTheme(btn.dataset.liteTheme);
      view.querySelectorAll("[data-lite-theme]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.liteTheme === next)));
    });
  });
  view.querySelectorAll("[data-lite-font]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = setLiteFont(btn.dataset.liteFont);
      view.querySelectorAll("[data-lite-font]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.liteFont === next)));
    });
  });

  $2("#hero-resume", view)?.addEventListener("click", () => openItem2(hero));
  view.querySelectorAll("[data-action=import]").forEach((b) => b.addEventListener("click", async () => (await import("./link.js")).openImport()));
  $2("#lite-copy-link", view)?.addEventListener("click", async () => {
    const u = new URL(location.origin + "/");
    u.searchParams.set("lite", "1");
    const t = getLiteTheme(), f = getLiteFont(), d = getLiteDensity();
    if (t !== "system") u.searchParams.set("theme", t);
    if (f !== "sans") u.searchParams.set("font", f);
    if (d !== "cozy") u.searchParams.set("density", d);
    u.hash = "home";
    const btn = $2("#lite-copy-link", view);
    try {
      await navigator.clipboard.writeText(u.toString());
      if (btn) { const orig = btn.textContent; btn.textContent = "Copied!"; setTimeout(() => { btn.textContent = orig; }, 1600); }
    } catch {
      if (btn) btn.textContent = `${u.search}${u.hash}`;
    }
  });
  $2("#lite-exit", view)?.addEventListener("click", () => setLite(false, true));
}
function shelfSpines(items, prog) {
  return items.map((i) => {
    let h = 7;
    for (const c of String(i.title || "")) h = h * 31 + c.charCodeAt(0) >>> 0;
    const hue = h % 360;
    const pct = progressPct2(prog[i.id]);
    const tall = 150 + (h >>> 3) % 44;
    const done = pct >= 100 || i.status === "completed";
    return `<button class="spine${done ? " is-done" : ""}" type="button" role="listitem" data-id="${esc4(i.id)}" title="${esc4(i.title)}" style="--h:${hue};--t:${tall}px"><span class="spine-t">${esc4(i.title)}</span>${pct && !done ? `<span class="spine-p" style="height:${pct}%"></span>` : ""}</button>`;
  }).join("");
}
async function render(view) {
  setCrumbs([["Home", "home"]]);
  if (isLite()) {
    await renderLiteHome(view);
    return onLibraryChange(() => { if (view.isConnected) renderLiteHome(view); });
  }
  let origIo = null;
  const draw = async () => {
    const [prog, queue, finishedList, expected, st, str, freezes] = await Promise.all([
      allProgress2(),
      getQueue(),
      finishedThisYear(),
      expectedByNow(settings2.yearGoal),
      kvGet3("stats", { days: {}, finished: [] }),
      streak(),
      streakFreezes(),
    ]);
    const inProgress = lib.items.filter((i) => {
      const p = prog[i.id];
      return p && p.pos > 0 && progressPct2(p) < 100;
    }).sort((a, b) => (prog[b.id].updated || 0) - (prog[a.id].updated || 0));
    const hero = inProgress[0];
    const recent = [...lib.items].sort((a, b) => (b.added || 0) - (a.added || 0)).slice(0, 12);
    const stack = [...new Map([...inProgress.slice(1), ...recent].filter((i) => i.id !== hero?.id).map((i) => [i.id, i])).values()].slice(0, 12);
    const kids = isKids();
    const yearDone = finishedList.length;
    const onPace = expected - yearDone < 1 ? "On pace" : `${Math.floor(expected - yearDone)} behind pace`;
    const t = st.days[today2()] || { pages: 0, secs: 0, listen: 0 };
    const week = Object.entries(st.days).filter(([d]) => Date.now() - new Date(d).getTime() < 7 * 864e5).reduce((a, [, v]) => ({ pages: a.pages + v.pages, secs: a.secs + v.secs + (v.listen || 0) }), { pages: 0, secs: 0 });
    const hour = (/* @__PURE__ */ new Date()).getHours();
    const greet = hour < 5 ? "Up late" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const todayPct = Math.min(100, Math.round(t.pages / Math.max(1, settings2.goal) * 100));
    const yearPct = Math.min(100, Math.round(yearDone / Math.max(1, settings2.yearGoal) * 100));
    const ring = (pct, color = "var(--accent)") => {
      const r = 18, c = 2 * Math.PI * r, off = c - c * pct / 100;
      return `<svg class="stat-ring" viewBox="0 0 44 44" aria-hidden="true"><circle class="stat-ring-bg" cx="22" cy="22" r="${r}"/><circle class="stat-ring-fg" cx="22" cy="22" r="${r}" style="stroke:${color};stroke-dasharray:${c.toFixed(1)};stroke-dashoffset:${off.toFixed(1)}"/></svg>`;
    };
    const weekDots = Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(Date.now() - (6 - idx) * 864e5);
      const iso = today2(d);
      const dayStats = st.days[iso];
      const active = dayStats && (dayStats.pages > 0 || dayStats.secs > 0);
      const lbl = d.toLocaleDateString(void 0, { weekday: "narrow" });
      return `<span class="wdot${active ? " on" : ""}${idx === 6 ? " today" : ""}" title="${d.toLocaleDateString()}">${esc4(lbl)}</span>`;
    }).join("");
    const spinLeft = (() => {
      try {
        const raw = JSON.parse(localStorage.getItem("kitsune.dailySpin.v1") || "{}");
        const used = raw.day === today2() ? raw.used || 0 : 0;
        return Math.max(0, (t.pages >= settings2.goal ? 2 : 1) - used);
      } catch {
        return 1;
      }
    })();
    view.innerHTML = `
      <div class="kt5-home-top">
        <header class="home-greet"><p class="eyebrow">${(/* @__PURE__ */ new Date()).toLocaleDateString(void 0, { weekday: "long", month: "long", day: "numeric" })}</p><h1 class="h1">${greet}.</h1></header>
        <nav class="kt5-action-strip" aria-label="Quick actions">
          <button type="button" class="pulse-chip${spinLeft > 0 ? " has-dot" : ""}" id="pulse-spin">${icon3("star")}Daily Spin${spinLeft > 0 ? `<span class="pulse-badge">${spinLeft}</span>` : ""}</button>
          <button type="button" class="pulse-chip" id="pulse-surprise">${icon3("spark")}Surprise me</button>
          <button type="button" class="pulse-chip" id="pulse-theme">${icon3("sliders")}Themes</button>
          <a class="pulse-chip" href="#world">${icon3("atlas")}World</a>
          <a class="pulse-chip" href="#arcade" id="home-arcade-chip">${icon3("star")}Arcade</a>
          <a class="pulse-chip" href="#clubs">${icon3("fire")}Clubs</a>
          <a class="pulse-chip" href="#notebook">${icon3("highlight")}Notes</a>
          <a class="pulse-chip" href="#stats">${icon3("chart")}Stats</a>
          <a class="pulse-chip" href="#hub">${icon3("grid")}Tools</a>
        </nav>
      </div>
      <div class="bento">
      ${hero ? heroCard(hero, prog[hero.id]) : `
        <section class="hero hero-empty hero-spot">
          <div>
            <h2>Find your next story.</h2>
            <p>Explore Kitsune Originals, read free classics, or bring your own books and manga.</p>
            <div class="hero-actions" style="margin-top:18px">
              <a class="btn btn-accent btn-lg" href="#books/free">${icon3("star")}Explore Kitsune Originals</a>
              <button class="btn btn-lg" type="button" data-action="import">${icon3("upload")}Add your own</button>
            </div>
          </div>
          <div class="hero-stack" aria-hidden="true">
            <img src="/originals/kitsu-delivers-1/000.svg" alt="" style="--r:-12deg;--x:-56px">
            <img src="/originals/covers/the-color-thief-of-oz.svg" alt="" style="--r:11deg;--x:56px">
            <img src="/originals/incarnate/spinoff-ember.svg" alt="" style="--r:-1deg;--x:0px">
          </div>
        </section>`}

      <div class="statline bento-stats">
        <div class="stat stat-streak${str > 0 ? " is-lit" : ""}">
          <div class="stat-top"><span class="k">${icon3("fire")}Streak</span><div class="week-dots" aria-label="Last 7 days">${weekDots}</div></div>
          <div class="stat-val-row"><span class="v">${str}</span><span class="s">${str === 1 ? "day" : "days"} in a row${freezes ? ` \xB7 <span class="freeze" title="Streak freezes: each one covers a day you miss. You earn one for every full week of your streak, and can hold two.">\u2744 ${freezes}</span>` : ""}</span></div>
          ${str === 0 ? `<button class="stat-nudge" type="button" id="home-quick-read">Read 1 page to ignite \u2192</button>` : ""}
        </div>
        <div class="stat stat-ring-card">
          <div class="stat-top"><span class="k">${icon3("pages")}Today</span>${ring(todayPct)}</div>
          <div class="stat-val-row"><span class="v">${t.pages}</span><span class="s">of ${settings2.goal} pages (${todayPct}%)</span></div>
          <div class="goal"><i style="width:${todayPct}%"></i></div>
        </div>
        <div class="stat">
          <div class="stat-top"><span class="k">${icon3("clock")}This week</span></div>
          <div class="stat-val-row"><span class="v">${fmtMinutes(week.secs)}</span><span class="s">${plural(week.pages, "page")} read</span></div>
          <div class="goal"><i style="width:${Math.min(100, week.pages ? Math.max(12, Math.round(week.pages / (settings2.goal * 7) * 100)) : 0)}%"></i></div>
        </div>
        <a class="stat stat-ring-card" href="#stats" style="text-decoration:none">
          <div class="stat-top"><span class="k">${icon3("star")}${(/* @__PURE__ */ new Date()).getFullYear()} goal</span>${ring(yearPct, "var(--ok, #4da874)")}</div>
          <div class="stat-val-row"><span class="v">${yearDone} <span style="font-size:15px;color:var(--muted)">/ ${settings2.yearGoal}</span></span><span class="s">${yearDone >= settings2.yearGoal ? "Goal reached!" : onPace}</span></div>
          <div class="goal"><i style="width:${yearPct}%"></i></div>
        </a>
      </div>
      </div>

      <div class="home-quests-strip" id="home-quests-strip" hidden></div>

      ${stack.length >= 3 ? `<section class="section flow-sec"><div class="section-head"><div><h2 class="h2">Your stack</h2></div><a href="#library">Library ${icon3("next")}</a></div>
        <div id="r-flow">${coverflowHtml(stack, prog, { label: "Your stack" })}</div></section>` : ""}

      <div id="home-plans"></div>
      <section class="section recall-sec" id="recall" hidden></section>
      <section class="section" id="home-alerts" hidden></section>
      <section class="section" id="home-upcoming" hidden></section>

      ${queue.length ? `<section class="section"><div class="section-head"><h2 class="h2">Up next</h2><a href="#library/queue">Edit queue ${icon3("next")}</a></div>
        <div class="rail" id="r-queue">${queue.map((id) => itemCard(getItem2(id), prog[id])).join("")}</div></section>` : ""}

      <section class="section shelf-sec"><div class="section-head"><div><h2 class="h2">On your shelf</h2></div><a href="#library/all">Browse all ${icon3("next")}</a></div>
        ${lib.items.length ? `<div class="shelf" id="r-shelf" role="list">${shelfSpines(lib.items.slice(0, 40), prog)}</div>` : `<p class="muted">Your shelf is empty. <button class="link-btn" data-action="import">Add a book</button></p>`}
      </section>

      ${recent.length ? `<section class="section"><div class="section-head"><h2 class="h2">Recently added</h2><a href="#library">See all ${icon3("next")}</a></div>
        <div class="rail" id="r-recent">${recent.map((i) => itemCard(i, prog[i.id])).join("")}</div></section>` : ""}

      <section class="section" id="home-discover-tabs">
        <div class="section-head" style="flex-wrap:wrap;gap:10px">
          <div class="chips" role="tablist" aria-label="Explore catalogs">
            <button type="button" class="chip on" role="tab" aria-selected="true" data-hdisc="orig">Originals</button>
            <button type="button" class="chip" role="tab" aria-selected="false" data-hdisc="classic">Classic manga</button>
            ${kids ? "" : `<button type="button" class="chip" role="tab" aria-selected="false" data-hdisc="trending">Trending</button>`}
            <button type="button" class="chip" role="tab" aria-selected="false" data-hdisc="books">Free books</button>
            <button type="button" class="chip" role="tab" aria-selected="false" data-hdisc="audio">Audiobooks</button>
          </div>
          <a href="#discover">Discover all ${icon3("next")}</a>
        </div>
        <div class="orig-rail" id="r-orig" data-hpanel="orig">${loadingRail()}</div>
        <div class="rail" id="r-classic" data-hpanel="classic" hidden>${loadingRail()}</div>
        ${kids ? "" : `<div class="rail" id="r-trending" data-hpanel="trending" hidden>${loadingRail()}</div>`}
        <div class="rail" id="r-books" data-hpanel="books" hidden>${loadingRail()}</div>
        <div class="rail" id="r-audio" data-hpanel="audio" hidden>${loadingRail()}</div>
      </section>

      <div id="because"></div>

      <details class="section" id="today" hidden>
        <summary class="section-head" style="cursor:pointer;list-style:none"><h2 class="h2">Daily picks</h2><span class="muted" style="font-size:13px">${(/* @__PURE__ */ new Date()).toLocaleDateString(void 0, { weekday: "long", month: "long", day: "numeric" })} \xB7 expand</span></summary>
        <div class="today-grid" id="today-grid" style="margin-top:12px"></div>
      </details>`;
    kvGet3("readingPlans", {}).then((p) => {
      if (Object.keys(p || {}).length) Promise.resolve().then(() => (init_homeplans(), homeplans_exports)).then((m) => m.homePlans(view));
    }).catch(() => {
    });
    view.querySelectorAll("[data-action=import]").forEach((b) => b.addEventListener("click", async () => (await import("./link.js")).openImport()));
    $2("#hero-resume", view)?.addEventListener("click", () => openItem2(hero));
    $2("#home-quick-read", view)?.addEventListener("click", () => {
      if (hero) openItem2(hero);
      else if (lib.items[0]) openItem2(lib.items[0]);
      else location.hash = "books/free";
    });
    $2("#pulse-surprise", view)?.addEventListener("click", async () => {
      if (lib.items.length) return openItem2(lib.items[Math.floor(Math.random() * lib.items.length)]);
      const { ORIGINALS, addOriginal, itemOut } = await import("../originals.js");
      const pool = ORIGINALS.filter((o) => itemOut(o) && (!o.mature || !kids));
      if (pool.length) openItem2(await addOriginal(pool[Math.floor(Math.random() * pool.length)]));
      else location.hash = "books/free";
    });
    $2("#pulse-theme", view)?.addEventListener("click", async () => {
      (await import("../themepicker.js")).openThemePicker();
    });
    $2("#pulse-spin", view)?.addEventListener("click", async () => {
      openDailySpin();
    });
    ["#r-continue", "#r-recent", "#r-queue"].forEach((s) => {
      const el = $2(s, view);
      if (el) wireItems(el, draw);
    });
    $2("#r-shelf", view)?.addEventListener("click", (e) => {
      const b = e.target.closest("[data-id]");
      if (b) openItem2(getItem2(b.dataset.id));
    });
    import("../den.js").then(async (D) => {
      const st2 = await D.denState();
      const rankEl = $2("#home-fox-rank", view);
      if (rankEl && st2.rank?.[0]) rankEl.textContent = `Lv.${st2.level} ${st2.rank[0]}`;
      const qStrip = $2("#home-quests-strip", view);
      if (qStrip && st2.quests?.length) {
        qStrip.hidden = false;
        qStrip.innerHTML = st2.quests.slice(0, 3).map((q) => `<a class="hq-card${q.done ? " is-done" : ""}" href="#world">
          <span class="hq-ico">${q.done ? "\u2713" : "\u2726"}</span>
          <span class="hq-body"><strong>${esc4(q.label)}</strong><span class="hq-bar"><i style="width:${Math.round(q.have / Math.max(1, q.need) * 100)}%"></i></span></span>
          <span class="mono muted" style="font-size:11.5px">${q.done ? "+20 XP" : `${q.have}/${q.need}`}</span>
        </a>`).join("");
      }
    }).catch(() => {
    });
    import("../currency.js").then(async (C) => {
      const st2 = await C.loadCurrency();
      const el = $2("#home-koban", view);
      if (!el) return;
      el.textContent = `${Number(st2.balance || 0).toLocaleString()} Koban`;
    }).catch(() => {
    });
    import("../recall.js").then((R) => {
      const h = $2("#recall", view);
      if (h) R.homeCard(h);
    }).catch(() => {
    });
    if (!kids) {
      Promise.all([kvGet3("alertInbox", []), kvGet3("feedSpaces", [])]).then(async ([inbox, spaces]) => {
        const unread = (inbox || []).filter((a) => !a.read);
        if (!unread.length && !(spaces || []).length) return;
        const [A, F] = await Promise.all([import("../alerts.js"), import("../feedlib.js")]);
        const box = $2("#home-alerts", view);
        if (!box || !view.isConnected) return;
        const [subs, items, read] = await Promise.all([F.getSubs(), F.getItems(), F.getRead()]);
        box.hidden = false;
        box.innerHTML = `<div class="section-head"><div><h2 class="h2">Quiet Alerts &amp; Spaces</h2><p class="lede" style="margin-top:4px">100% on-device \xB7 stays silent unless something matches or changes.</p></div><a href="#feeds/alerts">Open Feeds ${icon3("next")}</a></div>
          <div style="display:grid;gap:8px">
            ${unread.slice(0, 3).map((a) => `<a class="fd-alert-card" href="#feeds/alerts" style="text-decoration:none;color:inherit;border:1px solid var(--line,rgba(127,127,160,.25));border-radius:12px">
              <div class="fd-alert-top"><strong>${esc4(a.title)}</strong><small>${esc4(a.ruleName)}</small></div>
              <span class="fd-evidence">${esc4(a.evidence)}</span>
            </a>`).join("")}
            ${spaces.length ? `<div class="chips">${spaces.map((sp) => `<a class="chip" href="#feeds/sp/${encodeURIComponent(sp.id)}">${esc4(sp.icon || "\u2726")} ${esc4(sp.name)}</a>`).join("")}<button type="button" class="chip" id="home-bf-btn">\u2726 Private Briefing</button></div>` : ""}
          </div>`;
        $2("#home-bf-btn", box)?.addEventListener("click", () => A.openBriefingModal(subs, items, read, null, () => {
          location.hash = "feeds";
        }));
      }).catch(() => {
      });
    }
    wireCoverflow($2("#r-flow", view), (id) => {
      const it = getItem2(id);
      if (it) openItem2(it);
    });
    const loadedPanels = /* @__PURE__ */ new Set();
    const ensurePanel = (key) => {
      if (loadedPanels.has(key)) return;
      loadedPanels.add(key);
      if (key === "orig") originalsRail(view, kids);
      else fillTab(view, key);
    };
    const discEl = $2("#home-discover-tabs", view);
    discEl?.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-hdisc]");
      if (!tab) return;
      const key = tab.dataset.hdisc;
      discEl.querySelectorAll("[data-hdisc]").forEach((b) => {
        const on = b === tab;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", String(on));
      });
      discEl.querySelectorAll("[data-hpanel]").forEach((p) => {
        p.hidden = p.dataset.hpanel !== key;
      });
      ensurePanel(key);
    });
    const origEl = $2("#r-orig", view);
    if (origEl && "IntersectionObserver" in window) {
      origIo?.disconnect();
      origIo = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        origIo?.disconnect();
        origIo = null;
        ensurePanel("orig");
      }, { rootMargin: "350px" });
      origIo.observe(origEl);
    } else {
      ensurePanel("orig");
    }
    const deferBg = (fn) => {
      if ("requestIdleCallback" in window) requestIdleCallback(fn, { timeout: 2500 });
      else setTimeout(fn, 600);
    };
    deferBg(() => {
      if (!view.isConnected) return;
      import("./arcade.js").then(({ unclaimedArcadeCount }) => {
        if (!view.isConnected) return;
        const c = unclaimedArcadeCount();
        const chip = $2("#home-arcade-chip", view);
        if (c > 0 && chip && !chip.querySelector(".pulse-badge")) {
          chip.insertAdjacentHTML("beforeend", `<span class="pulse-badge">${c}</span>`);
        }
      }).catch(() => {});
      todayPicks(view);
      because(view, prog);
    });
  };
  await draw();
  const unsub = onLibraryChange(() => {
  });
  return () => {
    origIo?.disconnect();
    origIo = null;
    unsub();
  };
}
async function originalsRail(view, kids) {
  const { SERIES, ORIGINALS, itemOut, daysUntilOut } = await import("../originals.js");
  const el = $2("#r-orig", view);
  if (!el || !view.isConnected) return;
  const [followedArr, seenOutObj] = await Promise.all([kvGet3("scheduledFollows", []), kvGet3("scheduledSeenOut", {})]);
  const followed = new Set((followedArr || []).map(String));
  const seenOut = seenOutObj || {};
  const fmtDate = (r) => !r ? "" : new Date(r).toLocaleDateString(void 0, { month: "short", day: "numeric" });
  const upcomingPicks = [];
  const newDrops = [];
  const series = SERIES.filter((x) => !(kids && x.mature)).map((x) => {
    const items = x.items || [];
    const out = items.filter(itemOut);
    const locked = items.filter((e) => !itemOut(e)).sort((a, b) => Date.parse(a.release || "9999-12-31") - Date.parse(b.release || "9999-12-31"));
    const next = locked[0];
    if (followed.has(x.id) && seenOut[x.id] != null && out.length > seenOut[x.id]) {
      const latest = out.at(-1);
      if (latest) newDrops.push({ series: x, item: latest });
    }
    if (next) upcomingPicks.push({ series: x, item: next, days: daysUntilOut(next), isFollow: followed.has(x.id), isPremiere: out.length === 0 });
    const isPremiere = out.length === 0 && locked.length > 0;
    const isReleasing = out.length > 0 && locked.length > 0;
    const tag = isPremiere ? "Premiering" : isReleasing ? "Releasing" : "Series";
    const tagCls = isPremiere ? " is-premiere" : isReleasing ? " is-releasing" : "";
    const meta = isPremiere && next ? `Premieres ${fmtDate(next.release)} \xB7 ${items.length} ${items.length === 1 ? "entry" : "entries"}` : isReleasing && next ? `Next ${fmtDate(next.release)} \xB7 ${out.length}/${items.length} out` : `${items.length} ${items.length === 1 ? "entry" : "entries"}${x.mature ? " \xB7 Mature" : ""}`;
    return {
      href: "#books/free/" + x.id,
      cover: (items.find((i) => /^(Episode 1|Book One)/.test(i.label)) || items[0] || {}).cover || x.cover || `/originals/series-logos/${x.id}.png`,
      title: x.title.split(" \xB7 ")[0],
      meta,
      tag,
      tagCls
    };
  });
  const upEl = $2("#home-upcoming", view);
  if (upEl && (newDrops.length || upcomingPicks.length)) {
    upcomingPicks.sort((a, b) => b.isFollow - a.isFollow || Date.parse(a.item.release) - Date.parse(b.item.release));
    const picks = upcomingPicks.slice(0, 4);
    upEl.hidden = false;
    upEl.innerHTML = `<div class="section-head"><div><h2 class="h2">Coming up on Kitsune</h2><p class="lede" style="margin-top:4px">${followed.size ? `Tracking ${followed.size} followed series.` : "Next scheduled episodes and series premieres."}</p></div><a href="#books/free">Release calendar ${icon3("next")}</a></div>
      ${newDrops.length ? `<div class="sched-new-banner" style="margin-bottom:12px"><span><strong>New episode unlocked!</strong> ${newDrops.map((d) => `${esc4(d.series.title)} \xB7 ${esc4(d.item.label)}`).join(" \xB7 ")}</span><a class="btn btn-sm btn-accent" href="#books/free/${esc4(newDrops[0].series.id)}">Read now</a></div>` : ""}
      <div class="home-sched-strip">${picks.map((p) => {
      const dText = p.days <= 0 ? "Today" : p.days === 1 ? "Tomorrow" : `In ${p.days}d`;
      return `<a class="home-sched-chip" href="#books/free/${esc4(p.series.id)}"><span class="sched-badge ${p.isPremiere ? "is-premiere" : "is-releasing"}">${icon3("clock")}${esc4(fmtDate(p.item.release))} \xB7 ${esc4(dText)}</span><strong>${esc4(p.series.title)}</strong><small>${esc4(p.item.label)}: ${esc4(p.item.title)}</small></a>`;
    }).join("")}</div>`;
  }
  const seenSeries = /* @__PURE__ */ new Set();
  const singles = [];
  for (const o of ORIGINALS) {
    if (kids && o.mature || o.type === "manga" && !itemOut(o)) continue;
    if (o.type === "manga" && o.series) {
      if (seenSeries.has(o.series)) continue;
      seenSeries.add(o.series);
    }
    singles.push({
      href: o.type === "manga" ? "#manga/originals" : "#books/free",
      cover: o.cover,
      title: o.type === "manga" && o.series ? o.series : o.title.replace(/ · Ch\. 1:.*$/, ""),
      meta: o.type === "manga" ? "Manga" : `Story \xB7 ${o.minutes} min`,
      tag: o.type === "manga" ? "Manga" : "Story"
    });
  }
  const allOrig = [...series, ...singles];
  const HOME_ORIG_LIMIT = 24;
  const shownOrig = allOrig.slice(0, HOME_ORIG_LIMIT);
  const moreCount = Math.max(0, allOrig.length - shownOrig.length);
  el.innerHTML = shownOrig.map((c) => {
    const coverInner = c.cover
      ? `<img src="${esc4(c.cover)}" alt="" loading="lazy" decoding="async" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="v2-cover-fallback" hidden><span>${esc4(c.title)}</span></span>`
      : `<span class="v2-cover-fallback"><span>${esc4(c.title)}</span></span>`;
    return `<a class="orig-tile" href="${esc4(c.href)}"><span class="orig-tile-img">${coverInner}</span>
    <span class="orig-tile-tag${c.tagCls || ""}">${esc4(c.tag)}</span><strong>${esc4(c.title)}</strong><span class="muted">${esc4(c.meta)}</span></a>`;
  }).join("") + (moreCount > 0 ? `<a class="orig-tile orig-tile-more" href="#books/free"><span class="orig-tile-img orig-tile-more-art"><span class="orig-tile-more-num">+${moreCount.toLocaleString()}</span><span class="orig-tile-more-lbl">Explore all</span></span><strong>All Originals</strong><span class="muted">Browse full catalog →</span></a>` : "");
}
function heroCard(item, p) {
  const pct = progressPct2(p);
  const label = item.type === "manga" ? `Page ${p.pos + 1} of ${p.total}` : item.type === "audio" ? `Chapter ${p.pos + 1} of ${p.total}` : `${pct}% through`;
  const src = coverSrc2(item);
  return `<section class="hero" data-tint="${esc4(src || "")}">
    <div class="hero-bg" style="${src ? `background-image:url('${esc4(src)}')` : ""}"></div>
    ${coverHtml2(src, item.title)}
    <div style="min-width:0">
      <p class="eyebrow">Continue ${item.type === "audio" ? "listening" : "reading"} \xB7 ${esc4(TYPE_LABEL[item.type])}</p>
      <h2>${esc4(item.title)}</h2>
      <p>${esc4(item.series || item.author || item.origin || "")}</p>
      <div class="hero-prog"><div><i style="width:${pct}%"></i></div><span class="tnum">${esc4(label)}</span></div>
      <div class="hero-actions">
        <button class="btn btn-accent btn-lg" type="button" id="hero-resume">${icon3(item.type === "audio" ? "play" : "book")}${item.type === "audio" ? "Resume" : "Resume reading"}</button>
        <a class="btn btn-lg" href="#item/${encodeURIComponent(item.id)}">Details</a>
      </div>
    </div>
  </section>`;
}
async function todayPicks(view) {
  const d = /* @__PURE__ */ new Date(), seed = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate();
  const cards = [];
  const tile = (kind, href, img, title, text, cta) => `<a class="today-card" href="${esc4(href)}">
    <span class="today-img">${img ? `<img src="${esc4(img)}" alt="" loading="lazy" onerror="this.remove()">` : `<span class="today-ico">${icon3("type")}</span>`}</span>
    <span class="today-txt"><span class="eyebrow">${esc4(kind)}</span><strong>${esc4(title)}</strong><span class="muted">${esc4(text)}</span><span class="link-btn">${esc4(cta)} ${icon3("next")}</span></span></a>`;
  const jobs = [
    fetch(`https://en.wikipedia.org/api/rest_v1/feed/featured/${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`, { signal: AbortSignal.timeout(1e4) }).then((r) => (r.ok ? r.json() : null)).then((f) => {
      const t = f?.tfa;
      if (t) cards[0] = tile("Wikipedia's featured article", `#wiki/en-wikipedia-org/${encodeURIComponent(t.titles.canonical)}`, t.thumbnail?.source, t.titles.normalized, (t.extract || "").slice(0, 150) + "\u2026", "Read it here");
    }),
    isKids() ? null : api("scans?kind=manga").then((r) => {
      if (!r?.results?.length) return;
      const s = r.results[seed % r.results.length];
      if (s) cards[1] = tile("Classic manga of the day", `#scan/${encodeURIComponent(s.id)}`, s.cover, s.title, [(s.creator || "").split(",")[0], s.year, s.pages ? s.pages + " pages" : ""].filter(Boolean).join(" \xB7 "), "Open the scan");
    }),
    import("../gutendex.js").then((g) => g.searchBooks({ sort: "popular", page: 1 + seed % 5 })).then((r) => {
      if (!r?.results?.length) return;
      const b = r.results[seed % r.results.length];
      if (b) cards[2] = tile("Free book of the day", `#gutenberg/${b.id}`, b.cover, b.title, (b.summary || (b.authors || []).join(", ")).slice(0, 150), "Start reading");
    }),
    // A poem for the day: picked once, kept until tomorrow.
    (async () => {
      const key = "poemOfDay", stamp = d.toDateString();
      let p = await kvGet3(key, null);
      if (p?.day !== stamp) {
        const raw = await api("feed?as=json&url=" + encodeURIComponent("https://poetrydb.org/random/20"));
        const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
        const list = (Array.isArray(parsed) ? parsed : []).filter((x) => x.lines?.length >= 4).sort((x, y) => x.lines.length - y.lines.length);
        const pick = list.find((x) => x.lines.length <= 60) || list[0];
        if (!pick) return;
        p = { day: stamp, title: pick.title, author: pick.author, lines: pick.lines.filter((l) => l.trim()).slice(0, 2) };
        kvSet(key, p);
      }
      cards[3] = tile("Poem of the day", `#books/poems/${encodeURIComponent(p.author)}`, null, p.title, `${p.author} \xB7 ${p.lines.join(" / ")}`, "Read the poem");
    })()
  ].filter(Boolean);
  await Promise.allSettled(jobs);
  const el = $2("#today-grid", view);
  if (!el) return;
  const html = cards.filter(Boolean).join("");
  if (html) {
    el.innerHTML = html;
    $2("#today", view).hidden = false;
  }
}
async function because(view, prog) {
  const box = $2("#because", view);
  if (!box) return;
  const recent = [...lib.items].sort((a, b) => (prog[b.id]?.updated || b.lastRead || 0) - (prog[a.id]?.updated || a.lastRead || 0));
  const owned = new Set(lib.items.map((i) => i.link?.anilistId).filter(Boolean));
  const manga = isKids() ? null : recent.find((i) => i.link?.anilistId && prog[i.id]);
  const book = recent.find((i) => i.source?.kind === "gutenberg" && prog[i.id]);
  const sections = [];
  if (manga) {
    try {
      const m = await api("manga/" + manga.link.anilistId);
      const recs = (m.recommendations || []).filter((r) => !owned.has(r.id));
      if (recs.length) sections.push(`<section class="section"><div class="section-head"><h2 class="h2">Because you read ${esc4(m.title)}</h2><a href="#manga/${m.id}">Series ${icon3("next")}</a></div>
        <div class="rail">${recs.map((r) => webCard("manga/" + r.id, r.cover, r.title, [r.year, r.score ? r.score + "%" : ""].filter(Boolean).join(" \xB7 "), r.color)).join("")}</div></section>`);
    } catch {
    }
  }
  if (book) {
    try {
      const { getBook, searchBooks } = await import("../gutendex.js");
      const b = await getBook(book.source.gid);
      const subject = (b.shelves[0] || b.subjects[0] || "").split(" -- ")[0].replace(/^(Category: )?/, "").trim();
      if (subject) {
        const d = await searchBooks({ topic: subject.toLowerCase(), languages: b.languages[0] || "en" });
        const recs = d.results.filter((x) => x.id !== b.id && !lib.items.some((i) => i.source?.gid === x.id)).slice(0, 14);
        if (recs.length) sections.push(`<section class="section"><div class="section-head"><h2 class="h2">More like ${esc4(book.title.split(/[;:]/)[0])}</h2><a href="#books">Books ${icon3("next")}</a></div>
          <p class="lede" style="margin:-8px 0 14px">Free books about ${esc4(subject.toLowerCase())}.</p>
          <div class="rail">${recs.map((x) => webCard("gutenberg/" + x.id, x.cover, x.title, (x.authors[0] || "").split(",")[0])).join("")}</div></section>`);
      }
    } catch {
    }
  }
  if ($2("#because", view)) $2("#because", view).innerHTML = sections.join("");
}
var loadingRail = () => Array.from({ length: 7 }, () => `<div class="sk-card"><div class="skeleton"></div><div class="skeleton"></div></div>`).join("");
var railErr = (label, retryFn) => {
  const wrap = document.createElement("div");
  wrap.className = "rail-fallback";
  wrap.innerHTML = `<span class="rail-fallback-msg">${icon3("globe")}<span>${esc4(label)} is taking a breather right now.</span></span><button class="btn btn-sm" type="button">Retry</button>`;
  wrap.querySelector("button").addEventListener("click", () => {
    const parent = wrap.parentElement;
    if (parent) {
      parent.innerHTML = loadingRail();
      retryFn();
    }
  });
  return wrap;
};
var webCard = (href, cover, title, meta, color) => `<a class="card" href="#${href}">${coverHtml2(cover, title, { color })}<span class="card-t">${esc4(title)}</span><span class="card-m">${esc4(meta)}</span></a>`;
function fillTab(view, key) {
  const loadClassic = () => api("scans?kind=manga").then((d) => {
    const el = $2("#r-classic", view);
    if (el) el.innerHTML = d.results.slice(0, 14).map((s) => webCard("scan/" + encodeURIComponent(s.id), s.cover, s.title, [s.year, Number(s.pages) > 0 ? s.pages + "p" : "Classic"].filter(Boolean).join(" \xB7 "))).join("");
  }).catch(() => {
    const el = $2("#r-classic", view);
    if (el) {
      el.innerHTML = "";
      el.append(railErr("Classic manga archive", loadClassic));
    }
  });
  const loadTrending = () => api("manga?sort=trending").then((d) => {
    const el = $2("#r-trending", view);
    if (el) el.innerHTML = d.results.slice(0, 16).map((m) => webCard("manga/" + m.id, m.cover, m.title, [m.year, m.score ? m.score + "%" : ""].filter(Boolean).join(" \xB7 "), m.color)).join("");
  }).catch(() => {
    const el = $2("#r-trending", view);
    if (el) {
      el.innerHTML = "";
      el.append(railErr("AniList trending", loadTrending));
    }
  });
  const loadBooks = () => import("../gutendex.js").then((g) => g.searchBooks({ sort: "popular" })).then((d) => {
    const el = $2("#r-books", view);
    if (el) el.innerHTML = d.results.slice(0, 16).map((b) => webCard("gutenberg/" + b.id, b.cover, b.title, (b.authors[0] || "").split(",")[0])).join("");
  }).catch(() => {
    const el = $2("#r-books", view);
    if (el) {
      el.innerHTML = "";
      el.append(railErr("Free books catalog", loadBooks));
    }
  });
  const loadAudio = () => api("audio").then((d) => {
    const el = $2("#r-audio", view);
    if (!el) return;
    if (!d?.results?.length) {
      el.innerHTML = "";
      el.append(railErr("Audiobooks catalog", loadAudio));
      return;
    }
    el.innerHTML = d.results.map((b) => webCard("audiobook/" + b.id, b.cover, b.title, [b.authors[0], b.totalTime].filter(Boolean).join(" \xB7 "))).join("");
  }).catch(() => {
    const el = $2("#r-audio", view);
    if (el) {
      el.innerHTML = "";
      el.append(railErr("Audiobooks catalog", loadAudio));
    }
  });
  if (key === "classic") loadClassic();
  else if (key === "trending" && !isKids()) loadTrending();
  else if (key === "books") loadBooks();
  else if (key === "audio") loadAudio();
}
export {
  openDailySpin,
  render,
  shelfSpines
};
