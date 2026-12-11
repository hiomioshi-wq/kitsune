import { $, esc, icon, coverHtml, api, plural, fmtMinutes, today } from "../util.js";
import { kvSet, lib, coverSrc, allProgress, progressPct, kvGet, streak, settings, onLibraryChange, getQueue, getItem, finishedThisYear, expectedByNow } from "../store.js";
import { itemCard, wireItems, openItem, TYPE_LABEL } from "./common.js";
import { setCrumbs } from "../main.js";
import { isKids } from "../profiles.js";
import { coverflowHtml, wireCoverflow } from "./coverflow.js";

// One book on the shelf: a spine coloured from its title, height from its length, a progress strip at the foot.
export function shelfSpines(items, prog) {
  return items.map((i) => {
    let h = 7;
    for (const c of String(i.title || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const hue = h % 360;
    const pct = progressPct(prog[i.id]);
    const tall = 150 + ((h >>> 3) % 44);
    const done = pct >= 100 || i.status === "completed";
    return `<button class="spine${done ? " is-done" : ""}" type="button" role="listitem" data-id="${esc(i.id)}" title="${esc(i.title)}" style="--h:${hue};--t:${tall}px"><span class="spine-t">${esc(i.title)}</span>${pct && !done ? `<span class="spine-p" style="height:${pct}%"></span>` : ""}</button>`;
  }).join("");
}

export async function render(view) {
  setCrumbs([["Home", "home"]]);
  const draw = async () => {
    const prog = await allProgress();
    const inProgress = lib.items
      .filter((i) => { const p = prog[i.id]; return p && p.pos > 0 && progressPct(p) < 100; })
      .sort((a, b) => (prog[b.id].updated || 0) - (prog[a.id].updated || 0));
    const hero = inProgress[0];
    const recent = [...lib.items].sort((a, b) => (b.added || 0) - (a.added || 0)).slice(0, 12);
    // The cover flow: books in progress (after the one in the hero), then recent additions, without repeats.
    const stack = [...new Map([...inProgress.slice(1), ...recent].filter((i) => i.id !== hero?.id).map((i) => [i.id, i])).values()].slice(0, 12);
    const queue = await getQueue();
    const kids = isKids();
    const yearDone = (await finishedThisYear()).length;
    const expected = await expectedByNow(settings.yearGoal);
    const onPace = expected - yearDone < 1 ? "On pace" : `${Math.floor(expected - yearDone)} behind pace`;
    const st = await kvGet("stats", { days: {}, finished: [] });
    const t = st.days[today()] || { pages: 0, secs: 0, listen: 0 };
    const week = Object.entries(st.days).filter(([d]) => Date.now() - new Date(d).getTime() < 7 * 86400_000)
      .reduce((a, [, v]) => ({ pages: a.pages + v.pages, secs: a.secs + v.secs + (v.listen || 0) }), { pages: 0, secs: 0 });
    const str = await streak();
    const freezes = await (await import("../store.js")).streakFreezes();
    const hour = new Date().getHours();
    const greet = hour < 5 ? "Up late" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const todayPct = Math.min(100, Math.round((t.pages / Math.max(1, settings.goal)) * 100));
    const yearPct = Math.min(100, Math.round((yearDone / Math.max(1, settings.yearGoal)) * 100));
    const ring = (pct, color = "var(--accent)") => {
      const r = 18, c = 2 * Math.PI * r, off = c - (c * pct) / 100;
      return `<svg class="stat-ring" viewBox="0 0 44 44" aria-hidden="true"><circle class="stat-ring-bg" cx="22" cy="22" r="${r}"/><circle class="stat-ring-fg" cx="22" cy="22" r="${r}" style="stroke:${color};stroke-dasharray:${c.toFixed(1)};stroke-dashoffset:${off.toFixed(1)}"/></svg>`;
    };
    const weekDots = Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(Date.now() - (6 - idx) * 86400_000);
      const iso = d.toISOString().slice(0, 10);
      const dayStats = st.days[iso];
      const active = dayStats && (dayStats.pages > 0 || dayStats.secs > 0);
      const lbl = d.toLocaleDateString(undefined, { weekday: "narrow" });
      return `<span class="wdot${active ? " on" : ""}${idx === 6 ? " today" : ""}" title="${d.toLocaleDateString()}">${esc(lbl)}</span>`;
    }).join("");

    view.innerHTML = `
      <header class="home-greet"><p class="eyebrow">${new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p><h1 class="h1">${greet}.</h1></header>
      <div class="bento">
      ${hero ? heroCard(hero, prog[hero.id]) : `
        <section class="hero hero-empty hero-spot">
          <div>
            <h2>Find your next story.</h2>
            <p>Explore Kitsune Originals, read free classics, or bring your own books and manga.</p>
            <div class="hero-actions" style="margin-top:18px">
              <a class="btn btn-accent btn-lg" href="#books/free">${icon("star")}Explore Kitsune Originals</a>
              <button class="btn btn-lg" type="button" data-action="import">${icon("upload")}Add your own</button>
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
          <div class="stat-top"><span class="k">${icon("fire")}Streak</span><div class="week-dots" aria-label="Last 7 days">${weekDots}</div></div>
          <div class="stat-val-row"><span class="v">${str}</span><span class="s">${str === 1 ? "day" : "days"} in a row${freezes ? ` · <span class="freeze" title="Streak freezes: each one covers a day you miss. You earn one for every full week of your streak, and can hold two.">❄ ${freezes}</span>` : ""}</span></div>
          ${str === 0 ? `<button class="stat-nudge" type="button" id="home-quick-read">Read 1 page to ignite →</button>` : ""}
        </div>
        <div class="stat stat-ring-card">
          <div class="stat-top"><span class="k">${icon("pages")}Today</span>${ring(todayPct)}</div>
          <div class="stat-val-row"><span class="v">${t.pages}</span><span class="s">of ${settings.goal} pages (${todayPct}%)</span></div>
          <div class="goal"><i style="width:${todayPct}%"></i></div>
        </div>
        <div class="stat">
          <div class="stat-top"><span class="k">${icon("clock")}This week</span></div>
          <div class="stat-val-row"><span class="v">${fmtMinutes(week.secs)}</span><span class="s">${plural(week.pages, "page")} read</span></div>
          <div class="goal"><i style="width:${Math.min(100, week.pages ? Math.max(12, Math.round((week.pages / (settings.goal * 7)) * 100)) : 0)}%"></i></div>
        </div>
        <a class="stat stat-ring-card" href="#stats" style="text-decoration:none">
          <div class="stat-top"><span class="k">${icon("star")}${new Date().getFullYear()} goal</span>${ring(yearPct, "var(--ok, #4da874)")}</div>
          <div class="stat-val-row"><span class="v">${yearDone} <span style="font-size:15px;color:var(--muted)">/ ${settings.yearGoal}</span></span><span class="s">${yearDone >= settings.yearGoal ? "Goal reached!" : onPace}</span></div>
          <div class="goal"><i style="width:${yearPct}%"></i></div>
        </a>
      </div>
      </div>

      <section class="kt-spotlight" aria-label="Kitsune flagships">
        <article class="kt-spot-card" style="--spot-accent:#f0884a;--spot-grad:radial-gradient(ellipse 90% 75% at 95% 0%, rgb(240 136 74 / .22), transparent 68%)">
          <div>
            <div class="kt-spot-head">
              <span class="kt-spot-kicker">${icon("highlight")}Smart Readers</span>
              <span class="kt-spot-stat" id="spot-hl-stat">4-color highlights</span>
            </div>
            <h2 class="kt-spot-title" style="margin-top:10px">Read, Highlight &amp; Deep-Dive</h2>
            <p class="kt-spot-desc">Select any passage to highlight in 4 colors, generate Quote Cards, trigger X-Ray &amp; Dictionary, or use Guided Panel View &amp; Page Text OCR in manga.</p>
          </div>
          <div class="kt-spot-pills">
            <a class="kt-spot-pill" href="#notebook">Notebook &amp; Highlights</a>
            <a class="kt-spot-pill" href="#books/free">Book Reader</a>
            ${!kids ? `<a class="kt-spot-pill" href="#manga">Manga Reader</a>` : ""}
          </div>
          <div class="kt-spot-foot">
            <span class="kt-spot-stat">${hero ? `Up next: ${esc(hero.title.slice(0, 26))}${hero.title.length > 26 ? "…" : ""}` : "EPUB · CBZ · PDF · TTS"}</span>
            <button class="btn btn-sm btn-accent" type="button" id="spot-read-btn">${hero ? "Resume" : "Try Reader"} ${icon("next")}</button>
          </div>
        </article>

        <article class="kt-spot-card" style="--spot-accent:#49b6ff;--spot-grad:radial-gradient(ellipse 90% 75% at 95% 0%, rgb(73 182 255 / .22), transparent 68%)">
          <div>
            <div class="kt-spot-head">
              <span class="kt-spot-kicker">${icon("browser")}Kitsune Browser</span>
              <span class="kt-spot-stat">Sealed Shadow</span>
            </div>
            <h2 class="kt-spot-title" style="margin-top:10px">Reading-First Web Browser</h2>
            <p class="kt-spot-desc">Browse distraction-free with 1-click Reader Mode, side-by-side Split View, @site search, Privacy Shield, and instant Save-to-Library.</p>
          </div>
          <div class="kt-spot-pills">
            <a class="kt-spot-pill" href="#web">New Tab &amp; Dial</a>
            <a class="kt-spot-pill" href="#feeds">Feeds &amp; Alerts</a>
            <a class="kt-spot-pill" href="#wiki">Wikis</a>
          </div>
          <div class="kt-spot-foot">
            <span class="kt-spot-stat">Page · Reader · Live</span>
            <a class="btn btn-sm btn-accent" href="#web">Open Browser ${icon("next")}</a>
          </div>
        </article>

        <article class="kt-spot-card" style="--spot-accent:#a970ff;--spot-grad:radial-gradient(ellipse 90% 75% at 95% 0%, rgb(169 112 255 / .24), transparent 68%)">
          <div>
            <div class="kt-spot-head">
              <span class="kt-spot-kicker">${icon("atlas")}Kitsune World</span>
              <span class="kt-spot-stat" id="spot-world-stat">9 Lanterns</span>
            </div>
            <h2 class="kt-spot-title" style="margin-top:10px">Walkable Story Country</h2>
            <p class="kt-spot-desc">Explore Foxhold, Saltwick &amp; 6+ realms, chat with NPCs, adopt pets, fish, race at the Derby, and relight the Nine Lanterns as you read.</p>
          </div>
          <div class="kt-spot-pills">
            <a class="kt-spot-pill" href="#world">Enter World</a>
            <a class="kt-spot-pill" href="#clubs" id="home-clubs-pill">Clubs &amp; Wars</a>
            <a class="kt-spot-pill" href="#den">Your Den</a>
            <a class="kt-spot-pill" href="#treasury">Treasury</a>
          </div>
          <div class="kt-spot-foot">
            <span class="kt-spot-stat">Quests · Pets · Realms</span>
            <a class="btn btn-sm btn-accent" href="#world">Play World ${icon("next")}</a>
          </div>
        </article>
      </section>

      ${(() => { const m = new Date().getMonth(); if (m < 10 && m > 0) return ""; const y = m === 0 ? new Date().getFullYear() - 1 : new Date().getFullYear();
        return `<button class="wr-banner" type="button" id="home-wrapped" data-year="${y}"><span class="wr-banner-glow" aria-hidden="true"></span><span class="wr-banner-k">Kitsune Wrapped</span><strong>Your ${y} in reading is ready</strong><span class="wr-banner-s">Pages, hours, your book of the year and the reader you turned out to be.</span><span class="wr-banner-go">${icon("play")} Play</span></button>`; })()}

      <a class="ws-home-banner" href="#websim">
        <span class="ws-home-badge">✨ Special Event</span>
        <span class="ws-home-copy"><strong>WebSim Celebration</strong><small>Explore WebSim's 2023–2026 history, try the Imagined URL Simulator, and claim +150 Koban &amp; +1 Gold Koban.</small></span>
        <span class="btn btn-sm btn-accent">Join event ${icon("next")}</span>
      </a>

      ${stack.length >= 3 ? `<section class="section flow-sec"><div class="section-head"><div><h2 class="h2">Your stack</h2><p class="lede" style="margin-top:4px">What you're reading and what you added lately. Tap a book to bring it forward.</p></div><a href="#library">Library ${icon("next")}</a></div>
        <div id="r-flow">${coverflowHtml(stack, prog, { label: "Your stack" })}</div></section>` : ""}

      <div class="home-portals">
        <a class="portal portal-world" href="#world"><span class="portal-art" aria-hidden="true">${icon("atlas")}</span><span><strong>Kitsune World</strong><em>Explore towns, meet critters, and relight the Nine Lanterns.</em></span>${icon("next")}</a>
        <a class="portal portal-den" href="#den"><span class="portal-art" id="home-fox" aria-hidden="true"></span><span><small>Your den</small><strong id="home-fox-rank">Your fox</strong><em id="home-fox-sub">Grows a tail as you read</em></span></a>
        <a class="portal portal-treasury" href="#treasury"><span class="portal-art" aria-hidden="true">${icon("coin")}</span><span><small>Treasury</small><strong id="home-koban">Koban &amp; Shop</strong><em id="home-koban-sub">Claim daily Koban &amp; bounties</em></span>${icon("next")}</a>
        <a class="portal portal-atlas" href="#atlas"><span class="portal-art portal-stars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span><small>Atlas</small><strong>Your library as a night sky</strong><em>${lib.items.length} ${lib.items.length === 1 ? "star" : "stars"}</em></span></a>
      </div>

      <nav class="home-feature-shortcuts" aria-label="Explore more of Kitsune">
        <a href="#vn"><img class="feature-glyph" width="128" height="128" src="/originals/feature-icons/film.png" alt=""><span>Visual novels</span></a>
        ${!isKids() ? `<a href="#manga"><img class="feature-glyph" width="128" height="128" src="/originals/feature-icons/manga.png" alt=""><span>Manga</span></a>` : ""}
        <a href="#plus/chat"><img class="feature-glyph" width="128" height="128" src="/originals/feature-icons/chat.png" alt=""><span>Live chatroom</span></a>
        <a href="#clubs"><span class="feature-glyph-badge" aria-hidden="true">${icon("fire")}</span><span>Clubs &amp; Wars</span></a>
        <a href="#sessions"><span class="feature-glyph-badge" aria-hidden="true">${icon("clock")}</span><span>Reading sessions</span></a>
      </nav>
      <div id="home-plans"></div>
      <section class="section recall-sec" id="recall" hidden></section>
      <section class="section" id="home-alerts" hidden></section>
      <section class="section" id="home-upcoming" hidden></section>

      <section class="section"><div class="section-head"><div><h2 class="h2">Kitsune Originals</h2><p class="lede" style="margin-top:4px">Series, stories and manga you can only read here.</p></div><a href="#books/free">All originals ${icon("next")}</a></div>
        <div class="orig-rail" id="r-orig">${loadingRail()}</div></section>


      ${queue.length ? `<section class="section"><div class="section-head"><h2 class="h2">Up next</h2><a href="#library/queue">Edit queue ${icon("next")}</a></div>
        <div class="rail" id="r-queue">${queue.map((id) => itemCard(getItem(id), prog[id])).join("")}</div></section>` : ""}

      <section class="section shelf-sec"><div class="section-head"><div><h2 class="h2">On your shelf</h2><p class="lede" style="margin-top:4px">Every book you own, spine out. Tap one to open it.</p></div><a href="#library/all">Browse all ${icon("next")}</a></div>
        ${lib.items.length ? `<div class="shelf" id="r-shelf" role="list">${shelfSpines(lib.items.slice(0, 40), prog)}</div>` : `<p class="muted">Your shelf is empty. <button class="link-btn" data-action="import">Add a book</button></p>`}
      </section>

      <section class="section"><div class="section-head"><h2 class="h2">Recently added</h2><a href="#library">See all ${icon("next")}</a></div>
        ${recent.length ? `<div class="rail" id="r-recent">${recent.map((i) => itemCard(i, prog[i.id])).join("")}</div>` :
        `<p class="muted">Nothing yet. <button class="link-btn" data-action="import">Add something</button></p>`}</section>

      <section class="section" id="today" hidden><div class="section-head"><h2 class="h2">Today</h2><span class="muted" style="font-size:13px">${new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</span></div>
        <div class="today-grid" id="today-grid"></div></section>

      <div id="because"></div>

      <section class="section"><div class="section-head"><div><h2 class="h2">Classic manga</h2><p class="lede" style="margin-top:4px">Hokusai's sketchbooks and Edo-period picture books, scanned by libraries. Public domain.</p></div><a href="#manga/classic">More ${icon("next")}</a></div>
        <div class="rail" id="r-classic">${loadingRail()}</div></section>

      ${kids ? "" : `<section class="section"><div class="section-head"><h2 class="h2">Trending on AniList</h2><a href="#manga">Manga Hub ${icon("next")}</a></div>
        <div class="rail" id="r-trending">${loadingRail()}</div></section>`}

      <section class="section"><div class="section-head"><h2 class="h2">Free to read tonight</h2><a href="#books">Books ${icon("next")}</a></div>
        <div class="rail" id="r-books">${loadingRail()}</div></section>

      <section class="section"><div class="section-head"><h2 class="h2">Listen</h2><a href="#books/audio">Audiobooks ${icon("next")}</a></div>
        <div class="rail" id="r-audio">${loadingRail()}</div></section>`;
    kvGet("readingPlans", {}).then((p) => { if (Object.keys(p || {}).length) import("./homeplans.js").then((m) => m.homePlans(view)); }).catch(() => {});

    view.querySelectorAll("[data-action=import]").forEach((b) => b.addEventListener("click", async () => (await import("./link.js")).openImport()));
    $("#hero-resume", view)?.addEventListener("click", () => openItem(hero));
    $("#home-quick-read", view)?.addEventListener("click", () => {
      if (hero) openItem(hero);
      else if (lib.items[0]) openItem(lib.items[0]);
      else location.hash = "books/free";
    });
    $("#spot-read-btn", view)?.addEventListener("click", () => {
      if (hero) openItem(hero);
      else if (lib.items[0]) openItem(lib.items[0]);
      else location.hash = "books/free";
    });
    kvGet("highlights", {}).then((hls) => {
      const n = Object.values(hls || {}).reduce((a, arr) => a + (Array.isArray(arr) ? arr.length : 0), 0);
      const el = $("#spot-hl-stat", view);
      if (el && n > 0) el.textContent = `${n} ${n === 1 ? "highlight" : "highlights"}`;
    }).catch(() => {});
    kvGet("world", null).then((w) => {
      const el = $("#spot-world-stat", view);
      if (!el || !w) return;
      const lit = Array.isArray(w.lit) ? w.lit.length : Object.keys(w.lit || {}).length;
      const dust = Number(w.astral?.dust || 0);
      el.textContent = `${lit}/9 Lanterns · ${Number(w.mon || 0).toLocaleString()} Mon${dust ? ` · ${dust} Dust` : ""}`;
    }).catch(() => {});
    ["#r-continue", "#r-recent", "#r-queue"].forEach((s) => { const el = $(s, view); if (el) wireItems(el, draw); });
    $("#r-shelf", view)?.addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (b) openItem(getItem(b.dataset.id)); });
    $("#home-wrapped", view)?.addEventListener("click", async (e) => (await import("../wrapped.js")).openWrapped(Number(e.currentTarget.dataset.year)));
    import("../den.js").then(async (D) => { const st = await D.denState(); const art = $("#home-fox", view); if (!art) return; art.innerHTML = D.foxSvg(st.level, st.fur, { size: 92, wisps: false }); $("#home-fox-rank", view).textContent = st.rank[0]; $("#home-fox-sub", view).textContent = `Level ${st.level} · ${st.quests.filter((q) => q.done).length} of ${st.quests.length} quests today`; }).catch(() => {});
    import("../currency.js").then(async (C) => { const [st, b] = await Promise.all([C.loadCurrency(), C.bountiesStatus()]); const el = $("#home-koban", view), sub = $("#home-koban-sub", view); if (!el || !sub) return; el.textContent = `🪙 ${Number(st.balance || 0).toLocaleString()}${st.goldBalance ? ` · ✨ ${Number(st.goldBalance).toLocaleString()}` : ""}`; const ready = b.filter((x) => x.done && !x.claimed).length; sub.textContent = st.lastDailyClaim !== today() ? "Daily Koban ready to claim" : ready ? `${ready} ${ready === 1 ? "bounty" : "bounties"} ready to claim` : "Unlock themes, coats & boosts"; }).catch(() => {});
    import("../clubs-data.js").then(async (CL) => { const st = await CL.loadClubsState(); const c = CL.getClub(st); const pill = $("#home-clubs-pill", view); if (!pill || !c) return; pill.textContent = st.activeWar ? `${c.emblem} [${c.tag}] · War LIVE` : `${c.emblem} [${c.tag}] Lv.${c.level || 1}`; }).catch(() => {});
    import("../recall.js").then((R) => { const h = $("#recall", view); if (h) R.homeCard(h); }).catch(() => {});
    if (!kids) {
      Promise.all([kvGet("alertInbox", []), kvGet("feedSpaces", [])]).then(async ([inbox, spaces]) => {
        const unread = (inbox || []).filter((a) => !a.read);
        if (!unread.length && !(spaces || []).length) return;
        const [A, F] = await Promise.all([import("../alerts.js"), import("../feedlib.js")]);
        const box = $("#home-alerts", view); if (!box || !view.isConnected) return;
        const [subs, items, read] = await Promise.all([F.getSubs(), F.getItems(), F.getRead()]);
        box.hidden = false;
        box.innerHTML = `<div class="section-head"><div><h2 class="h2">Quiet Alerts &amp; Spaces</h2><p class="lede" style="margin-top:4px">100% on-device · stays silent unless something matches or changes.</p></div><a href="#feeds/alerts">Open Feeds ${icon("next")}</a></div>
          <div style="display:grid;gap:8px">
            ${unread.slice(0, 3).map((a) => `<a class="fd-alert-card" href="#feeds/alerts" style="text-decoration:none;color:inherit;border:1px solid var(--line,rgba(127,127,160,.25));border-radius:12px">
              <div class="fd-alert-top"><strong>${esc(a.title)}</strong><small>${esc(a.ruleName)}</small></div>
              <span class="fd-evidence">${esc(a.evidence)}</span>
            </a>`).join("")}
            ${spaces.length ? `<div class="chips">${spaces.map((sp) => `<a class="chip" href="#feeds/sp/${encodeURIComponent(sp.id)}">${esc(sp.icon || "✦")} ${esc(sp.name)}</a>`).join("")}<button type="button" class="chip" id="home-bf-btn">✦ Private Briefing</button></div>` : ""}
          </div>`;
        $("#home-bf-btn", box)?.addEventListener("click", () => A.openBriefingModal(subs, items, read, null, () => { location.hash = "feeds"; }));
      }).catch(() => {});
    }
    wireCoverflow($("#r-flow", view), (id) => { const it = getItem(id); if (it) openItem(it); });
    fill(view);
    const origEl = $("#r-orig", view);
    if (origEl && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        originalsRail(view, kids);
      }, { rootMargin: "350px" });
      io.observe(origEl);
    } else {
      originalsRail(view, kids);
    }
    todayPicks(view);
    because(view, prog);
  };
  await draw();
  return onLibraryChange(() => {});
}

// Originals rail: every series, then the standalone Oz stories and the Kitsu manga.
async function originalsRail(view, kids) {
  const [{ SERIES, ORIGINALS, itemOut, daysUntilOut }, { kvGet }] = await Promise.all([import("../originals.js"), import("../store.js")]);
  const el = $("#r-orig", view); if (!el) return;
  const followed = new Set(((await kvGet("scheduledFollows", [])) || []).map(String));
  const seenOut = (await kvGet("scheduledSeenOut", {})) || {};
  const fmtDate = (r) => !r ? "" : new Date(r).toLocaleDateString(undefined, { month: "short", day: "numeric" });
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
    const meta = isPremiere && next
      ? `Premieres ${fmtDate(next.release)} · ${items.length} ${items.length === 1 ? "entry" : "entries"}`
      : isReleasing && next
        ? `Next ${fmtDate(next.release)} · ${out.length}/${items.length} out`
        : `${items.length} ${items.length === 1 ? "entry" : "entries"}${x.mature ? " · Mature" : ""}`;
    return {
      href: "#books/free/" + x.id,
      cover: (items.find((i) => /^(Episode 1|Book One)/.test(i.label)) || items[0] || {}).cover || x.cover || `/originals/series-logos/${x.id}.png`,
      title: x.title.split(" · ")[0],
      meta,
      tag,
      tagCls,
    };
  });
  const upEl = $("#home-upcoming", view);
  if (upEl && (newDrops.length || upcomingPicks.length)) {
    upcomingPicks.sort((a, b) => (b.isFollow - a.isFollow) || (Date.parse(a.item.release) - Date.parse(b.item.release)));
    const picks = upcomingPicks.slice(0, 4);
    upEl.hidden = false;
    upEl.innerHTML = `<div class="section-head"><div><h2 class="h2">Coming up on Kitsune</h2><p class="lede" style="margin-top:4px">${followed.size ? `Tracking ${followed.size} followed series.` : "Next scheduled episodes and series premieres."}</p></div><a href="#books/free">Release calendar ${icon("next")}</a></div>
      ${newDrops.length ? `<div class="sched-new-banner" style="margin-bottom:12px"><span><strong>New episode unlocked!</strong> ${newDrops.map((d) => `${esc(d.series.title)} · ${esc(d.item.label)}`).join(" · ")}</span><a class="btn btn-sm btn-accent" href="#books/free/${esc(newDrops[0].series.id)}">Read now</a></div>` : ""}
      <div class="home-sched-strip">${picks.map((p) => {
        const dText = p.days <= 0 ? "Today" : p.days === 1 ? "Tomorrow" : `In ${p.days}d`;
        return `<a class="home-sched-chip" href="#books/free/${esc(p.series.id)}"><span class="sched-badge ${p.isPremiere ? "is-premiere" : "is-releasing"}">${icon("clock")}${esc(fmtDate(p.item.release))} · ${esc(dText)}</span><strong>${esc(p.series.title)}</strong><small>${esc(p.item.label)}: ${esc(p.item.title)}</small></a>`;
      }).join("")}</div>`;
  }
  const seenSeries = new Set();
  const singles = [];
  for (const o of ORIGINALS) {
    if ((kids && o.mature) || (o.type === "manga" && !itemOut(o))) continue;
    if (o.type === "manga" && o.series) {
      if (seenSeries.has(o.series)) continue;
      seenSeries.add(o.series);
    }
    singles.push({
      href: o.type === "manga" ? "#manga/originals" : "#books/free",
      cover: o.cover,
      title: o.type === "manga" && o.series ? o.series : o.title.replace(/ · Ch\. 1:.*$/, ""),
      meta: o.type === "manga" ? "Manga" : `Story · ${o.minutes} min`,
      tag: o.type === "manga" ? "Manga" : "Story",
    });
  }
  el.innerHTML = [...series, ...singles].map((c) => `<a class="orig-tile" href="${esc(c.href)}"><span class="orig-tile-img"><img src="${esc(c.cover)}" alt="" loading="lazy"></span>
    <span class="orig-tile-tag${c.tagCls || ""}">${esc(c.tag)}</span><strong>${esc(c.title)}</strong><span class="muted">${esc(c.meta)}</span></a>`).join("");
}

function heroCard(item, p) {
  const pct = progressPct(p);
  const label = item.type === "manga" ? `Page ${p.pos + 1} of ${p.total}` : item.type === "audio" ? `Chapter ${p.pos + 1} of ${p.total}` : `${pct}% through`;
  const src = coverSrc(item);
  return `<section class="hero" data-tint="${esc(src || "")}">
    <div class="hero-bg" style="${src ? `background-image:url('${esc(src)}')` : ""}"></div>
    ${coverHtml(src, item.title)}
    <div style="min-width:0">
      <p class="eyebrow">Continue ${item.type === "audio" ? "listening" : "reading"} · ${esc(TYPE_LABEL[item.type])}</p>
      <h2>${esc(item.title)}</h2>
      <p>${esc(item.series || item.author || item.origin || "")}</p>
      <div class="hero-prog"><div><i style="width:${pct}%"></i></div><span class="tnum">${esc(label)}</span></div>
      <div class="hero-actions">
        <button class="btn btn-accent btn-lg" type="button" id="hero-resume">${icon(item.type === "audio" ? "play" : "book")}${item.type === "audio" ? "Resume" : "Resume reading"}</button>
        <a class="btn btn-lg" href="#item/${encodeURIComponent(item.id)}">Details</a>
      </div>
    </div>
  </section>`;
}

// Today: Wikipedia's featured article, a classic manga and a free book, chosen by the date.
async function todayPicks(view) {
  const d = new Date(), seed = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate();
  const cards = [];
  const tile = (kind, href, img, title, text, cta) => `<a class="today-card" href="${esc(href)}">
    <span class="today-img">${img ? `<img src="${esc(img)}" alt="" loading="lazy" onerror="this.remove()">` : `<span class="today-ico">${icon("type")}</span>`}</span>
    <span class="today-txt"><span class="eyebrow">${esc(kind)}</span><strong>${esc(title)}</strong><span class="muted">${esc(text)}</span><span class="link-btn">${esc(cta)} ${icon("next")}</span></span></a>`;
  const jobs = [
    fetch(`https://en.wikipedia.org/api/rest_v1/feed/featured/${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`, { signal: AbortSignal.timeout(10_000) })
      .then((r) => r.json()).then((f) => { const t = f.tfa; if (t) cards[0] = tile("Wikipedia's featured article", `#wiki/en-wikipedia-org/${encodeURIComponent(t.titles.canonical)}`, t.thumbnail?.source, t.titles.normalized, (t.extract || "").slice(0, 150) + "…", "Read it here"); }),
    isKids() ? null : api("scans?kind=manga").then((r) => { if (!r?.results?.length) return; const s = r.results[seed % r.results.length]; if (s) cards[1] = tile("Classic manga of the day", `#scan/${encodeURIComponent(s.id)}`, s.cover, s.title, [(s.creator || "").split(",")[0], s.year, s.pages ? s.pages + " pages" : ""].filter(Boolean).join(" · "), "Open the scan"); }),
    import("../gutendex.js").then((g) => g.searchBooks({ sort: "popular", page: 1 + (seed % 5) })).then((r) => { if (!r?.results?.length) return; const b = r.results[seed % r.results.length]; if (b) cards[2] = tile("Free book of the day", `#gutenberg/${b.id}`, b.cover, b.title, (b.summary || (b.authors || []).join(", ")).slice(0, 150), "Start reading"); }),
    // A poem for the day: picked once, kept until tomorrow.
    (async () => {
      const key = "poemOfDay", stamp = d.toDateString();
      let p = await kvGet(key, null);
      if (p?.day !== stamp) {
        const raw = await api("feed?as=json&url=" + encodeURIComponent("https://poetrydb.org/random/20"));
        // Prefer a short poem; otherwise take the shortest of the batch.
        const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
        const list = (Array.isArray(parsed) ? parsed : []).filter((x) => x.lines?.length >= 4).sort((x, y) => x.lines.length - y.lines.length);
        const pick = list.find((x) => x.lines.length <= 60) || list[0];
        if (!pick) return;
        p = { day: stamp, title: pick.title, author: pick.author, lines: pick.lines.filter((l) => l.trim()).slice(0, 2) };
        kvSet(key, p);
      }
      cards[3] = tile("Poem of the day", `#books/poems/${encodeURIComponent(p.author)}`, null, p.title, `${p.author} · ${p.lines.join(" / ")}`, "Read the poem");
    })(),
  ].filter(Boolean);
  await Promise.allSettled(jobs);
  const el = $("#today-grid", view); if (!el) return;
  const html = cards.filter(Boolean).join("");
  if (html) { el.innerHTML = html; $("#today", view).hidden = false; }
}

// "Because you read …": AniList recommendations for your recent linked manga,
// and Gutenberg books that share a subject with your recent book.
async function because(view, prog) {
  const box = $("#because", view); if (!box) return;
  const recent = [...lib.items].sort((a, b) => (prog[b.id]?.updated || b.lastRead || 0) - (prog[a.id]?.updated || a.lastRead || 0));
  const owned = new Set(lib.items.map((i) => i.link?.anilistId).filter(Boolean));
  const manga = isKids() ? null : recent.find((i) => i.link?.anilistId && prog[i.id]);
  const book = recent.find((i) => i.source?.kind === "gutenberg" && prog[i.id]);
  const sections = [];
  if (manga) {
    try {
      const m = await api("manga/" + manga.link.anilistId);
      const recs = (m.recommendations || []).filter((r) => !owned.has(r.id));
      if (recs.length) sections.push(`<section class="section"><div class="section-head"><h2 class="h2">Because you read ${esc(m.title)}</h2><a href="#manga/${m.id}">Series ${icon("next")}</a></div>
        <div class="rail">${recs.map((r) => webCard("manga/" + r.id, r.cover, r.title, [r.year, r.score ? r.score + "%" : ""].filter(Boolean).join(" · "), r.color)).join("")}</div></section>`);
    } catch {}
  }
  if (book) {
    try {
      const { getBook, searchBooks } = await import("../gutendex.js");
      const b = await getBook(book.source.gid);
      const subject = (b.shelves[0] || b.subjects[0] || "").split(" -- ")[0].replace(/^(Category: )?/, "").trim();
      if (subject) {
        const d = await searchBooks({ topic: subject.toLowerCase(), languages: b.languages[0] || "en" });
        const recs = d.results.filter((x) => x.id !== b.id && !lib.items.some((i) => i.source?.gid === x.id)).slice(0, 14);
        if (recs.length) sections.push(`<section class="section"><div class="section-head"><h2 class="h2">More like ${esc(book.title.split(/[;:]/)[0])}</h2><a href="#books">Books ${icon("next")}</a></div>
          <p class="lede" style="margin:-8px 0 14px">Free books about ${esc(subject.toLowerCase())}.</p>
          <div class="rail">${recs.map((x) => webCard("gutenberg/" + x.id, x.cover, x.title, (x.authors[0] || "").split(",")[0])).join("")}</div></section>`);
      }
    } catch {}
  }
  if ($("#because", view)) $("#because", view).innerHTML = sections.join("");
}

const loadingRail = () => Array.from({ length: 7 }, () => `<div class="sk-card"><div class="skeleton"></div><div class="skeleton"></div></div>`).join("");
const railErr = (label, retryFn) => {
  const wrap = document.createElement("div");
  wrap.className = "rail-fallback";
  wrap.innerHTML = `<span class="rail-fallback-msg">${icon("globe")}<span>${esc(label)} is taking a breather right now.</span></span><button class="btn btn-sm" type="button">Retry</button>`;
  wrap.querySelector("button").addEventListener("click", () => {
    const parent = wrap.parentElement;
    if (parent) { parent.innerHTML = loadingRail(); retryFn(); }
  });
  return wrap;
};
const webCard = (href, cover, title, meta, color) => `<a class="card" href="#${href}">${coverHtml(cover, title, { color })}<span class="card-t">${esc(title)}</span><span class="card-m">${esc(meta)}</span></a>`;

function fill(view) {
  const loadClassic = () => api("scans?kind=manga")
    .then((d) => { const el = $("#r-classic", view); if (el) el.innerHTML = d.results.slice(0, 14).map((s) => webCard("scan/" + encodeURIComponent(s.id), s.cover, s.title, [s.year, Number(s.pages) > 0 ? s.pages + "p" : "Classic"].filter(Boolean).join(" · "))).join(""); })
    .catch(() => { const el = $("#r-classic", view); if (el) { el.innerHTML = ""; el.append(railErr("Classic manga archive", loadClassic)); } });
  const loadTrending = () => api("manga?sort=trending")
    .then((d) => { const el = $("#r-trending", view); if (el) el.innerHTML = d.results.slice(0, 16).map((m) => webCard("manga/" + m.id, m.cover, m.title, [m.year, m.score ? m.score + "%" : ""].filter(Boolean).join(" · "), m.color)).join(""); })
    .catch(() => { const el = $("#r-trending", view); if (el) { el.innerHTML = ""; el.append(railErr("AniList trending", loadTrending)); } });
  const loadBooks = () => import("../gutendex.js").then((g) => g.searchBooks({ sort: "popular" }))
    .then((d) => { const el = $("#r-books", view); if (el) el.innerHTML = d.results.slice(0, 16).map((b) => webCard("gutenberg/" + b.id, b.cover, b.title, (b.authors[0] || "").split(",")[0])).join(""); })
    .catch(() => { const el = $("#r-books", view); if (el) { el.innerHTML = ""; el.append(railErr("Free books catalog", loadBooks)); } });
  const loadAudio = () => api("audio")
    .then((d) => {
      const el = $("#r-audio", view);
      if (!el) return;
      if (!d?.results?.length) { el.innerHTML = ""; el.append(railErr("Audiobooks catalog", loadAudio)); return; }
      el.innerHTML = d.results.map((b) => webCard("audiobook/" + b.id, b.cover, b.title, [b.authors[0], b.totalTime].filter(Boolean).join(" · "))).join("");
    })
    .catch(() => { const el = $("#r-audio", view); if (el) { el.innerHTML = ""; el.append(railErr("Audiobooks catalog", loadAudio)); } });
  loadClassic();
  if (!isKids()) loadTrending();
  loadBooks();
  loadAudio();
}
