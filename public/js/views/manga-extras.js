// Manga Extras: Stats & Goals, Wishlist & Pull List, Diary & Reviews, Tier List Builder, Roulette & Session Logger.
import { $, $$, esc, icon, coverHtml, api, plural, toast, modal, confirmBox, today, timeAgo, uid } from "../util.js";
import { lib, allProgress, progressPct, kvGet, kvSet } from "../store.js";
import { setCrumbs } from "../main.js";

const ORIGIN = { JP: "Manga", KR: "Manhwa", CN: "Manhua", TW: "Manhua" };
const STATUS_META = {
  CURRENT: ["Reading", "#4f8ef7"],
  COMPLETED: ["Completed", "#2fbf71"],
  PAUSED: ["On hold", "#f5a524"],
  PLANNING: ["Plan to read", "#a78bfa"],
  DROPPED: ["Dropped", "#ef5350"],
};
const REVIEW_MOODS = [
  "Peak", "Emotional", "Cozy", "Mind-Bending", "Great Art", "Slow Burn",
  "Funny", "Dark", "Action-Packed", "Re-read Worthy", "Heartwarming", "Nostalgic",
  "Eerie", "Stylized", "Masterpiece Pacing", "Found Family", "Epic Scale", "Bite-Sized",
  "Philosophical", "Wholesome", "Unhinged", "Hidden Gem",
];
const TIERS = [
  ["S", "#ff6b6b", "Masterpiece"],
  ["A", "#ffa94d", "Amazing"],
  ["B", "#ffd43b", "Great"],
  ["C", "#69db7c", "Good"],
  ["D", "#74c0fc", "Okay / Meh"],
];

function downloadText(filename, text, mime = "application/json") {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copyText(text, label = "Copied to clipboard.") {
  try {
    await navigator.clipboard.writeText(text);
    toast(label);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    toast(label);
  }
}

// ---------- Quick Reading Session Logger ----------
export async function openQuickSessionLog(after = () => {}) {
  const [localProg, sessions] = await Promise.all([kvGet("mangaProgress", {}), kvGet("mangaSessionLog", [])]);
  const titles = [...new Set([
    ...Object.values(localProg || {}).map((p) => p.title).filter(Boolean),
    ...lib.items.filter((i) => i.type === "manga").map((i) => i.series || i.title).filter(Boolean),
  ])].slice(0, 40);

  const m = modal({
    title: "Log manga reading session",
    body: `<form id="msl-form" style="display:grid;gap:12px">
      <div><label class="lbl" for="msl-title">Series title</label>
        <input class="field" id="msl-title" list="msl-list" placeholder="e.g. Vagabond, Dungeon Meshi…" style="width:100%" required>
        <datalist id="msl-list">${titles.map((t) => `<option value="${esc(t)}">`).join("")}</datalist>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">
        <div><label class="lbl" for="msl-ch">Chapters</label><input class="field" id="msl-ch" type="number" min="0" value="3" style="width:100%"></div>
        <div><label class="lbl" for="msl-pg">Pages</label><input class="field" id="msl-pg" type="number" min="0" value="60" style="width:100%"></div>
        <div><label class="lbl" for="msl-date">Date</label><input class="field" id="msl-date" type="date" value="${today()}" style="width:100%"></div>
      </div>
      <div class="chips">
        ${[[1, 20, "1 ch"], [3, 60, "3 ch"], [5, 100, "5 ch"], [10, 200, "1 vol (10 ch)"]].map(([c, p, l]) =>
          `<button class="chip" type="button" data-spreset="${c}:${p}">${l}</button>`).join("")}
      </div>
      <div><label class="lbl">Vibe</label>
        <div class="chips" id="msl-moods">${["Locked in", "Cozy", "Hyped", "Emotional", "Late night", "Quick read"].map((x, i) =>
          `<button class="chip" type="button" data-smood="${esc(x)}" aria-pressed="${i === 0}">${esc(x)}</button>`).join("")}</div>
      </div>
      <div><label class="lbl" for="msl-note">Note (optional)</label><textarea class="field" id="msl-note" rows="2" placeholder="Favorite moment, cliffhanger, panel…" style="width:100%"></textarea></div>
    </form>`,
    actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" type="button" id="msl-save">${icon("check")}Save session</button>`,
  });
  let mood = "Locked in";
  $$("[data-spreset]", m.root).forEach((b) => (b.onclick = () => {
    const [c, p] = b.dataset.spreset.split(":");
    $("#msl-ch", m.root).value = c;
    $("#msl-pg", m.root).value = p;
  }));
  $$("[data-smood]", m.root).forEach((b) => (b.onclick = () => {
    mood = b.dataset.smood;
    $$("[data-smood]", m.root).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  }));
  const save = async () => {
    const title = $("#msl-title", m.root).value.trim();
    if (!title) { toast("Enter a series title."); return; }
    const chapters = Math.max(0, Number($("#msl-ch", m.root).value) || 0);
    const pages = Math.max(0, Number($("#msl-pg", m.root).value) || 0);
    const date = $("#msl-date", m.root).value || today();
    const note = $("#msl-note", m.root).value.trim();
    const next = [{ id: uid("ms-"), title, chapters, pages, date, mood, note, ts: Date.now() }, ...sessions];
    await kvSet("mangaSessionLog", next);
    m.close();
    toast(`Logged ${plural(chapters, "chapter")} of ${title}.`);
    after();
  };
  $("#msl-save", m.root).onclick = save;
  $("#msl-form", m.root).onsubmit = (e) => { e.preventDefault(); save(); };
}

// ---------- Random Manga Roulette ----------
export function openMangaRoulette(owned = new Set(), wish = new Set()) {
  let origin = "", status = "", minScore = 75;
  const m = modal({
    title: "Manga Roulette",
    wide: true,
    body: `<div style="display:grid;gap:14px">
      <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:end">
        <div><label class="lbl">Origin</label><div class="chips" id="mr-orig">
          ${[["", "Any"], ["JP", "Manga"], ["KR", "Manhwa"], ["CN", "Manhua"], ["ORIG", "Originals"]].map(([k, l]) =>
            `<button class="chip" type="button" data-mo="${k}" aria-pressed="${k === origin}">${l}</button>`).join("")}
        </div></div>
        <div><label class="lbl">Status</label><div class="chips" id="mr-stat">
          ${[["", "Any"], ["FINISHED", "Completed"], ["RELEASING", "Ongoing"]].map(([k, l]) =>
            `<button class="chip" type="button" data-ms="${k}" aria-pressed="${k === status}">${l}</button>`).join("")}
        </div></div>
        <div><label class="lbl" for="mr-score">Min score</label>
          <select class="field" id="mr-score"><option value="0">Any</option><option value="70">70%+</option><option value="75" selected>75%+</option><option value="80">80%+</option><option value="85">85%+</option></select>
        </div>
      </div>
      <div id="mr-stage" class="panel" style="min-height:190px;display:grid;place-items:center;text-align:center">
        <div><p class="muted" style="margin:0 0 8px">Hit <strong>Spin</strong> to roll a random series matching your filters.</p></div>
      </div>
    </div>`,
    actions: `<button class="btn" type="button" data-close>Close</button><button class="btn btn-accent" type="button" id="mr-spin">${icon("spark")}Spin</button>`,
  });

  $$("[data-mo]", m.root).forEach((b) => (b.onclick = () => {
    origin = b.dataset.mo;
    $$("[data-mo]", m.root).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  }));
  $$("[data-ms]", m.root).forEach((b) => (b.onclick = () => {
    status = b.dataset.ms;
    $$("[data-ms]", m.root).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  }));

  const spin = async () => {
    minScore = Number($("#mr-score", m.root).value) || 0;
    const stage = $("#mr-stage", m.root);
    stage.innerHTML = `<p class="status">Rolling…</p>`;
    try {
      if (origin === "ORIG") {
        const { ORIGINALS, itemOut } = await import("../originals.js");
        const pool = ORIGINALS.filter((o) => o.type === "manga" && itemOut(o));
        if (!pool.length) { stage.innerHTML = `<p class="muted">No Kitsune Originals found.</p>`; return; }
        const pick = pool[Math.floor(Math.random() * pool.length)];
        stage.innerHTML = `<div class="mg-roulette-card">
          <div>${coverHtml(pick.cover, pick.title)}</div>
          <div style="text-align:left;min-width:0">
            <p class="eyebrow" style="margin:0 0 4px">Kitsune Original · ${pick.pages || "?"} pages</p>
            <h3 class="h3" style="margin:0 0 6px">${esc(pick.title)}</h3>
            <p class="muted" style="margin:0 0 12px;font-size:13.5px">${esc(pick.blurb || pick.series || "Illustrated original ready to read right now.")}</p>
            <a class="btn btn-accent btn-sm" href="#manga/originals" data-close>${icon("book")}Open Originals</a>
          </div>
        </div>`;
        return;
      }
      const p = new URLSearchParams({ sort: Math.random() > 0.5 ? "score" : "popular", perPage: 25, page: String(1 + Math.floor(Math.random() * 5)) });
      if (origin) p.set("country", origin);
      if (status) p.set("status", status);
      const d = await api("manga?" + p);
      let pool = (d.results || []).filter((x) => !minScore || (x.score || 0) >= minScore);
      if (!pool.length) pool = d.results || [];
      if (!pool.length) { stage.innerHTML = `<p class="muted">No matches. Try loosening filters.</p>`; return; }
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const inWish = wish.has(pick.id);
      stage.innerHTML = `<div class="mg-roulette-card">
        <div>${coverHtml(pick.cover, pick.title, { color: pick.color, own: owned.has(pick.id) })}</div>
        <div style="text-align:left;min-width:0">
          <p class="eyebrow" style="margin:0 0 4px">${esc([ORIGIN[pick.country] || pick.format, pick.year, pick.score ? pick.score + "%" : ""].filter(Boolean).join(" · "))}</p>
          <h3 class="h3" style="margin:0 0 6px"><a href="#manga/${pick.id}" data-close style="text-decoration:none">${esc(pick.title)}</a></h3>
          <div class="tagrow" style="margin-bottom:8px">${(pick.genres || []).slice(0, 4).map((g) => `<span class="pill">${esc(g)}</span>`).join("")}</div>
          <p class="muted" style="margin:0 0 12px;font-size:13.5px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(pick.description || "Open the series page for full synopsis, characters, and recommendations.")}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <a class="btn btn-accent btn-sm" href="#manga/${pick.id}" data-close>${icon("book")}Open series</a>
            <button class="btn btn-sm" type="button" id="mr-wish">${icon("star")}${inWish ? "In wishlist" : "Save to wishlist"}</button>
            <button class="btn btn-sm btn-ghost" type="button" id="mr-again">Re-roll</button>
          </div>
        </div>
      </div>`;
      $("#mr-again", stage).onclick = spin;
      $("#mr-wish", stage).onclick = async () => {
        const list = await kvGet("wishlist", []);
        if (list.some((w) => w.id === pick.id)) { toast("Already on your wishlist."); return; }
        list.unshift({ id: pick.id, title: pick.title, cover: pick.cover, color: pick.color, score: pick.score, country: pick.country, priority: "normal", added: Date.now() });
        await kvSet("wishlist", list);
        wish.add(pick.id);
        $("#mr-wish", stage).innerHTML = `${icon("star")}In wishlist`;
        toast(`Saved “${pick.title}” to your wishlist.`);
      };
    } catch (e) {
      stage.innerHTML = `<p class="status err">${esc(e.message)}</p>`;
    }
  };
  $("#mr-spin", m.root).onclick = spin;
}

// ---------- 1. Stats & Goals Dashboard (#manga/stats) ----------
export async function renderStats(view, headHtml, wireTabs) {
  setCrumbs([["Manga", "manga"], ["Stats & Goals", ""]]);
  const [prog, localProg, wish, lists, reviews, sessions, goals, tracking, scrapbook] = await Promise.all([
    allProgress(),
    kvGet("mangaProgress", {}),
    kvGet("wishlist", []),
    kvGet("mangaLists", []),
    kvGet("mangaReviews", []),
    kvGet("mangaSessionLog", []),
    kvGet("mangaGoals", { yearlyChapters: 365, dailyChapters: 1, pagesPerHour: 60 }),
    kvGet("tracking", null),
    kvGet("panelScrapbook", []),
  ]);

  const mangaItems = lib.items.filter((i) => i.type === "manga");
  const localEntries = Object.values(localProg || {});
  const merged = [...localEntries, ...(tracking?.entries || []).filter((e) => !localProg?.[e.media?.id]).map((e) => ({
    id: e.media?.id, title: e.media?.title, status: e.status, chapters: e.progress || 0,
    score: e.score || 0, country: e.media?.country, genres: e.media?.genres || [], updated: 0,
  }))];

  const totalChaptersTracked = merged.reduce((s, e) => s + (Number(e.chapters) || 0), 0)
    + (sessions || []).reduce((s, x) => s + (Number(x.chapters) || 0), 0);
  const shelfPages = mangaItems.reduce((s, i) => s + (prog[i.id]?.pos != null ? prog[i.id].pos + 1 : 0), 0);
  const sessionPages = (sessions || []).reduce((s, x) => s + (Number(x.pages) || 0), 0);
  const totalPages = shelfPages + sessionPages;
  const estHours = Math.round(((totalPages || totalChaptersTracked * 20) / Math.max(15, Number(goals.pagesPerHour) || 60)) * 10) / 10;

  const scored = merged.filter((e) => Number(e.score) > 0);
  const avgScore = scored.length ? (scored.reduce((s, e) => s + Number(e.score), 0) / scored.length).toFixed(1) : "—";
  const completedCount = merged.filter((e) => e.status === "COMPLETED").length
    + mangaItems.filter((i) => i.status === "completed" || progressPct(prog[i.id]) >= 100).length;
  const compRate = (merged.length + mangaItems.length)
    ? Math.round((completedCount / Math.max(1, merged.length + mangaItems.length)) * 100)
    : 0;

  // Score distribution (1..10)
  const scoreBins = Array(10).fill(0);
  for (const e of scored) {
    const raw = Number(e.score);
    const n = raw > 10 ? Math.round(raw / 10) : Math.round(raw);
    const idx = Math.max(1, Math.min(10, n)) - 1;
    scoreBins[idx]++;
  }
  const maxBin = Math.max(1, ...scoreBins);

  // Status counts
  const statusCounts = { CURRENT: 0, COMPLETED: 0, PAUSED: 0, PLANNING: 0, DROPPED: 0 };
  for (const e of merged) statusCounts[e.status || "CURRENT"] = (statusCounts[e.status || "CURRENT"] || 0) + 1;
  const statusTotal = Math.max(1, Object.values(statusCounts).reduce((a, b) => a + b, 0));

  // Origin counts
  const originCounts = { Manga: 0, Manhwa: 0, Manhua: 0, Other: 0 };
  for (const e of merged) {
    const k = ORIGIN[e.country] || "Other";
    originCounts[k] = (originCounts[k] || 0) + 1;
  }
  for (const w of wish || []) {
    const k = ORIGIN[w.country] || "Other";
    originCounts[k] = (originCounts[k] || 0) + 1;
  }
  const maxOrigin = Math.max(1, ...Object.values(originCounts));

  // Genre counts from local shelf / merged / wishlist
  const genreCounts = {};
  for (const e of [...merged, ...(wish || [])]) {
    for (const g of e.genres || []) genreCounts[g] = (genreCounts[g] || 0) + 1;
  }
  const topGenres = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const maxGenre = Math.max(1, ...topGenres.map((x) => x[1]));

  // 12-week heatmap (84 days)
  const dayMap = {};
  const addDay = (ts, amt = 1) => {
    if (!ts) return;
    const d = new Date(ts);
    const key = today(d);
    dayMap[key] = (dayMap[key] || 0) + amt;
  };
  for (const p of Object.values(prog || {})) if (p?.updated) addDay(p.updated, 1);
  for (const p of localEntries) if (p?.updated) addDay(p.updated, 1);
  for (const s of sessions || []) {
    if (s.date) dayMap[s.date] = (dayMap[s.date] || 0) + Math.max(1, Number(s.chapters) || 1);
  }
  const heatDays = [];
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  for (let i = 83; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const k = today(d);
    heatDays.push({ date: k, count: dayMap[k] || 0 });
  }
  const activeDays = heatDays.filter((x) => x.count > 0).length;
  const maxHeat = Math.max(1, ...heatDays.map((x) => x.count));

  // Yearly goal progress
  const yearGoal = Math.max(1, Number(goals.yearlyChapters) || 365);
  const goalPct = Math.min(100, Math.round((totalChaptersTracked / yearGoal) * 100));
  const dailyPace = Math.max(1, Number(goals.dailyChapters) || 1);
  const remaining = Math.max(0, yearGoal - totalChaptersTracked);
  const daysToGoal = Math.ceil(remaining / dailyPace);

  view.innerHTML = headHtml("stats", `<div style="display:flex;gap:8px;flex-wrap:wrap">
    <button class="btn btn-accent" type="button" id="st-log">${icon("plus")}Log session</button>
    <button class="btn" type="button" id="st-export">${icon("download")}Backup JSON</button>
    <label class="btn" style="cursor:pointer">${icon("upload")}Restore<input type="file" id="st-import" accept="application/json" hidden></label>
  </div>`) + `
    <div class="mg-kpi-grid">
      <div class="panel mg-kpi"><span class="mg-kpi-val">${mangaItems.length}</span><span class="muted">Volumes on shelf</span></div>
      <div class="panel mg-kpi"><span class="mg-kpi-val">${totalChaptersTracked.toLocaleString()}</span><span class="muted">Chapters logged</span></div>
      <div class="panel mg-kpi"><span class="mg-kpi-val">${totalPages.toLocaleString()}</span><span class="muted">Pages read</span></div>
      <div class="panel mg-kpi"><span class="mg-kpi-val">${estHours}h</span><span class="muted">Est. reading time</span></div>
      <div class="panel mg-kpi"><span class="mg-kpi-val">${avgScore}</span><span class="muted">Average score</span></div>
      <div class="panel mg-kpi"><span class="mg-kpi-val">${compRate}%</span><span class="muted">Completion rate</span></div>
      <div class="panel mg-kpi"><span class="mg-kpi-val">${(wish || []).length}</span><span class="muted">Wishlist items</span></div>
      <div class="panel mg-kpi"><span class="mg-kpi-val">${(reviews || []).length}</span><span class="muted">Diary reviews</span></div>
    </div>

    <div class="mg-two-col">
      <section class="panel">
        <div class="section-head" style="margin-bottom:10px">
          <div><h2 class="h2" style="margin:0">Yearly Chapter Goal</h2><p class="muted" style="margin:3px 0 0;font-size:13px">${goalPct}% complete · ${remaining > 0 ? `${daysToGoal} days left at ${dailyPace} ch/day` : "Goal achieved! 🎉"}</p></div>
          <button class="btn btn-sm" type="button" id="st-edit-goal">${icon("edit")}Edit goal</button>
        </div>
        <div class="mg-progress-track"><div class="mg-progress-fill" style="width:${goalPct}%"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-top:8px" class="muted">
          <span><strong>${totalChaptersTracked.toLocaleString()}</strong> / ${yearGoal.toLocaleString()} chapters</span>
          <span>${goals.pagesPerHour || 60} pages/hr pace · ${scrapbook.length} clipped panels · ${lists.length} lists</span>
        </div>
      </section>

      <section class="panel">
        <div class="section-head" style="margin-bottom:10px">
          <div><h2 class="h2" style="margin:0">12-Week Activity</h2><p class="muted" style="margin:3px 0 0;font-size:13px">${plural(activeDays, "active day")} in the last 84 days.</p></div>
        </div>
        <div class="mg-heatmap">${heatDays.map((d) => {
          const lvl = d.count === 0 ? 0 : d.count >= maxHeat * 0.75 ? 4 : d.count >= maxHeat * 0.5 ? 3 : d.count >= maxHeat * 0.25 ? 2 : 1;
          return `<span class="mg-heat-cell lvl-${lvl}" title="${d.date}: ${d.count} activity"></span>`;
        }).join("")}</div>
      </section>
    </div>

    <div class="mg-two-col">
      <section class="panel">
        <h2 class="h2" style="margin:0 0 12px">Status Breakdown</h2>
        <div class="mg-stacked-bar">${Object.entries(STATUS_META).map(([k, [label, col]]) => {
          const cnt = statusCounts[k] || 0;
          if (!cnt) return "";
          return `<div style="width:${(cnt / statusTotal) * 100}%;background:${col}" title="${label}: ${cnt}"></div>`;
        }).join("")}</div>
        <div class="mg-legend">${Object.entries(STATUS_META).map(([k, [label, col]]) =>
          `<div class="mg-legend-item"><span class="mg-dot" style="background:${col}"></span><span>${label}</span><strong>${statusCounts[k] || 0}</strong></div>`).join("")}</div>
      </section>

      <section class="panel">
        <h2 class="h2" style="margin:0 0 12px">Score Distribution</h2>
        <div class="mg-bar-chart">${scoreBins.map((cnt, i) => `
          <div class="mg-bar-col" title="Score ${i + 1}: ${cnt} series">
            <span class="mg-bar-count">${cnt || ""}</span>
            <div class="mg-bar-fill" style="height:${Math.max(4, Math.round((cnt / maxBin) * 100))}%"></div>
            <span class="mg-bar-lbl">${i + 1}</span>
          </div>`).join("")}</div>
      </section>
    </div>

    <div class="mg-two-col">
      <section class="panel">
        <h2 class="h2" style="margin:0 0 12px">Origin Breakdown</h2>
        <div style="display:grid;gap:10px">${Object.entries(originCounts).map(([k, cnt]) => `
          <div class="mg-hbar-row"><span>${k}</span><div class="mg-hbar-track"><div class="mg-hbar-fill" style="width:${Math.round((cnt / maxOrigin) * 100)}%"></div></div><strong>${cnt}</strong></div>`).join("")}</div>
      </section>

      <section class="panel">
        <h2 class="h2" style="margin:0 0 12px">Genre Affinity</h2>
        ${topGenres.length ? `<div style="display:grid;gap:10px">${topGenres.map(([g, cnt]) => `
          <a href="#manga/genre/${encodeURIComponent(g)}" class="mg-hbar-row" style="text-decoration:none;color:inherit"><span>${esc(g)}</span><div class="mg-hbar-track"><div class="mg-hbar-fill" style="width:${Math.round((cnt / maxGenre) * 100)}%"></div></div><strong>${cnt}</strong></a>`).join("")}</div>`
        : `<p class="muted" style="margin:0">Track series or add items to your wishlist to see your favorite genres.</p>`}
      </section>
    </div>

    <section class="panel" style="margin-top:16px">
      <div class="section-head" style="margin-bottom:10px">
        <h2 class="h2" style="margin:0">Recent Reading Sessions</h2>
        <button class="btn btn-sm btn-accent" type="button" id="st-log2">${icon("plus")}Log session</button>
      </div>
      ${(sessions || []).length ? `<div class="list">${sessions.slice(0, 15).map((s) => `
        <div class="row" style="grid-template-columns:1fr auto">
          <div class="row-main">
            <strong>${esc(s.title)}</strong>
            <span class="sub">${esc([s.date, plural(s.chapters, "ch"), s.pages ? `${s.pages}p` : "", s.mood].filter(Boolean).join(" · "))}</span>
            ${s.note ? `<span class="sub" style="font-style:italic">“${esc(s.note)}”</span>` : ""}
          </div>
          <button class="btn btn-sm btn-ghost" type="button" data-del-sess="${esc(s.id)}" aria-label="Delete session" style="color:var(--bad)">${icon("trash")}</button>
        </div>`).join("")}</div>`
      : `<p class="muted" style="margin:0">No reading sessions logged yet. Log your first session to light up your heatmap!</p>`}
    </section>`;

  wireTabs(view);
  $("#st-log", view).onclick = () => openQuickSessionLog(() => renderStats(view, headHtml, wireTabs));
  $("#st-log2", view).onclick = () => openQuickSessionLog(() => renderStats(view, headHtml, wireTabs));

  $("#st-edit-goal", view).onclick = () => {
    const gm = modal({
      title: "Edit reading goals & pace",
      body: `<div style="display:grid;gap:12px">
        <div><label class="lbl" for="g-year">Yearly chapter goal</label><input class="field" id="g-year" type="number" min="1" value="${yearGoal}" style="width:100%"></div>
        <div><label class="lbl" for="g-day">Daily chapter target</label><input class="field" id="g-day" type="number" min="1" value="${dailyPace}" style="width:100%"></div>
        <div><label class="lbl" for="g-pph">Reading speed (pages / hour)</label><input class="field" id="g-pph" type="number" min="10" value="${goals.pagesPerHour || 60}" style="width:100%"></div>
      </div>`,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" type="button" id="g-save">Save goals</button>`,
    });
    $("#g-save", gm.root).onclick = async () => {
      await kvSet("mangaGoals", {
        yearlyChapters: Math.max(1, Number($("#g-year", gm.root).value) || 365),
        dailyChapters: Math.max(1, Number($("#g-day", gm.root).value) || 1),
        pagesPerHour: Math.max(10, Number($("#g-pph", gm.root).value) || 60),
      });
      gm.close();
      toast("Reading goals updated.");
      renderStats(view, headHtml, wireTabs);
    };
  };

  $$("[data-del-sess]", view).forEach((b) => (b.onclick = async () => {
    const next = (sessions || []).filter((s) => s.id !== b.dataset.delSess);
    await kvSet("mangaSessionLog", next);
    toast("Session removed.");
    renderStats(view, headHtml, wireTabs);
  }));

  $("#st-export", view).onclick = async () => {
    const [mangaProgress, mangaLists, wishlist, mangaReviews, mangaTierLists, mangaSessionLog, mangaGoals, mangaQuotes, mangaChallenges] = await Promise.all([
      kvGet("mangaProgress", {}), kvGet("mangaLists", []), kvGet("wishlist", []),
      kvGet("mangaReviews", []), kvGet("mangaTierLists", []), kvGet("mangaSessionLog", []), kvGet("mangaGoals", {}),
      kvGet("mangaQuotes", []), kvGet("mangaChallenges", []),
    ]);
    const payload = { version: 2, exportedAt: new Date().toISOString(), mangaProgress, mangaLists, wishlist, mangaReviews, mangaTierLists, mangaSessionLog, mangaGoals, mangaQuotes, mangaChallenges };
    downloadText(`kitsune-manga-backup-${today()}.json`, JSON.stringify(payload, null, 2));
    toast("Full manga backup downloaded.");
  };

  $("#st-import", view).onchange = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (data.mangaProgress) {
        const cur = await kvGet("mangaProgress", {});
        await kvSet("mangaProgress", { ...cur, ...data.mangaProgress });
      }
      if (Array.isArray(data.mangaLists)) await kvSet("mangaLists", data.mangaLists);
      if (Array.isArray(data.wishlist)) await kvSet("wishlist", data.wishlist);
      if (Array.isArray(data.mangaReviews)) await kvSet("mangaReviews", data.mangaReviews);
      if (Array.isArray(data.mangaTierLists)) await kvSet("mangaTierLists", data.mangaTierLists);
      if (Array.isArray(data.mangaSessionLog)) await kvSet("mangaSessionLog", data.mangaSessionLog);
      if (data.mangaGoals) await kvSet("mangaGoals", data.mangaGoals);
      if (Array.isArray(data.mangaQuotes)) await kvSet("mangaQuotes", data.mangaQuotes);
      if (Array.isArray(data.mangaChallenges)) await kvSet("mangaChallenges", data.mangaChallenges);
      toast("Full manga backup restored!");
      renderStats(view, headHtml, wireTabs);
    } catch (err) {
      toast("Invalid backup file: " + err.message);
    }
  };
}

// ---------- 2. Wishlist & Pull List (#manga/wishlist) ----------
export async function renderWishlist(view, headHtml, wireTabs) {
  setCrumbs([["Manga", "manga"], ["Wishlist", ""]]);
  let list = await kvGet("wishlist", []);
  const localProg = await kvGet("mangaProgress", {});
  let filterPrio = "all", filterOrig = "all", sortBy = "newest", q = "";

  const prioRank = { high: 3, normal: 2, low: 1 };
  const budgetTotal = () => list.reduce((s, w) => s + ((Number(w.price) || 0) * Math.max(0, (Number(w.wantedVols) || 1))), 0);

  const renderRows = () => {
    const needle = q.trim().toLowerCase();
    const rows = list
      .map((w, idx) => ({ w, idx }))
      .filter(({ w }) => {
        if (filterPrio !== "all" && (w.priority || "normal") !== filterPrio) return false;
        if (filterOrig !== "all" && (w.country || "") !== filterOrig) return false;
        if (needle && !String(w.title || "").toLowerCase().includes(needle) && !String(w.note || "").toLowerCase().includes(needle)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "priority") return (prioRank[b.w.priority || "normal"] || 2) - (prioRank[a.w.priority || "normal"] || 2);
        if (sortBy === "score") return (b.w.score || 0) - (a.w.score || 0);
        if (sortBy === "title") return String(a.w.title).localeCompare(String(b.w.title));
        if (sortBy === "price") return (Number(b.w.price) || 0) * (Number(b.w.wantedVols) || 1) - (Number(a.w.price) || 0) * (Number(a.w.wantedVols) || 1);
        return (b.w.added || 0) - (a.w.added || 0);
      });

    if (!rows.length) {
      return `<p class="muted" style="padding:18px 0">${list.length ? "No wishlist items match those filters." : "Your wishlist is empty. Add a series below or star any manga from its detail page."}</p>`;
    }

    return `<div class="list">${rows.map(({ w, idx }) => {
      const pr = w.priority || "normal";
      const est = (Number(w.price) || 0) * Math.max(1, Number(w.wantedVols) || 1);
      const tracked = Boolean(localProg[w.id]);
      const linkHref = typeof w.id === "number" || /^\d+$/.test(String(w.id)) ? `#manga/${w.id}` : "";
      return `<div class="row mg-wish-row">
        <div>${linkHref ? `<a href="${linkHref}">${coverHtml(w.cover, w.title, { color: w.color })}</a>` : coverHtml(w.cover, w.title, { color: w.color })}</div>
        <div class="row-main">
          <strong>${linkHref ? `<a href="${linkHref}" style="text-decoration:none">${esc(w.title)}</a>` : esc(w.title)}</strong>
          <span class="sub">${esc([ORIGIN[w.country] || "", w.score ? w.score + "%" : "", w.wantedVols ? `${w.wantedVols} vol${w.wantedVols === 1 ? "" : "s"}` : "", est > 0 ? `$${est.toFixed(2)} est.` : ""].filter(Boolean).join(" · "))}</span>
          ${w.note ? `<span class="sub" style="font-style:italic">${esc(w.note)}</span>` : ""}
        </div>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end">
          <select class="field" data-w-prio="${idx}" aria-label="Priority" style="padding:4px 8px;font-size:12px">
            <option value="high" ${pr === "high" ? "selected" : ""}>High</option>
            <option value="normal" ${pr === "normal" ? "selected" : ""}>Normal</option>
            <option value="low" ${pr === "low" ? "selected" : ""}>Low</option>
          </select>
          <button class="btn btn-sm" type="button" data-w-edit="${idx}" title="Edit price, volumes & note">${icon("edit")}</button>
          <button class="btn btn-sm" type="button" data-w-track="${idx}" ${tracked ? "disabled" : ""}>${tracked ? "Tracked" : "Track"}</button>
          <button class="btn btn-sm btn-ghost" type="button" data-w-rm="${idx}" style="color:var(--bad)" aria-label="Remove">${icon("trash")}</button>
        </div>
      </div>`;
    }).join("")}</div>`;
  };

  view.innerHTML = headHtml("wishlist", `<div style="display:flex;gap:8px;flex-wrap:wrap">
    <button class="btn btn-accent" type="button" id="wl-add">${icon("plus")}Add series</button>
    <button class="btn" type="button" id="wl-md">${icon("list")}Copy Markdown</button>
    <button class="btn" type="button" id="wl-json">${icon("download")}Export JSON</button>
  </div>`) + `
    <div class="mg-kpi-grid" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr));margin-bottom:18px">
      <div class="panel mg-kpi"><span class="mg-kpi-val" id="wl-cnt">${list.length}</span><span class="muted">Saved series</span></div>
      <div class="panel mg-kpi"><span class="mg-kpi-val" id="wl-high">${list.filter((w) => w.priority === "high").length}</span><span class="muted">High priority</span></div>
      <div class="panel mg-kpi"><span class="mg-kpi-val" id="wl-vols">${list.reduce((s, w) => s + (Number(w.wantedVols) || 1), 0)}</span><span class="muted">Wanted volumes</span></div>
      <div class="panel mg-kpi"><span class="mg-kpi-val" id="wl-bud">$${budgetTotal().toFixed(2)}</span><span class="muted">Est. budget</span></div>
    </div>

    <div class="panel" style="margin-bottom:16px">
      <form id="wl-search-api" style="display:flex;gap:8px;flex-wrap:wrap">
        <div class="search" style="flex:1;min-width:220px;margin:0">${icon("search")}<input class="field" id="wl-api-q" type="search" placeholder="Search AniList to add manga to your wishlist…"></div>
        <button class="btn btn-accent" type="submit">Find &amp; add</button>
      </form>
      <div id="wl-api-res" style="margin-top:10px"></div>
    </div>

    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:14px">
      <div class="chips" id="wl-prio-chips">
        ${[["all", "All"], ["high", "High"], ["normal", "Normal"], ["low", "Low"]].map(([k, l]) => `<button class="chip" type="button" data-wp="${k}" aria-pressed="${k === filterPrio}">${l}</button>`).join("")}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <input class="field" id="wl-q" type="search" placeholder="Filter wishlist…" style="max-width:190px">
        <select class="field" id="wl-orig" aria-label="Origin">
          <option value="all">Any origin</option><option value="JP">Manga (JP)</option><option value="KR">Manhwa (KR)</option><option value="CN">Manhua (CN)</option>
        </select>
        <select class="field" id="wl-sort" aria-label="Sort">
          <option value="newest">Newest</option><option value="priority">Priority</option><option value="score">Score</option><option value="title">Title</option><option value="price">Est. cost</option>
        </select>
      </div>
    </div>
    <div class="chips" style="margin-bottom:12px">
      <button class="chip" type="button" id="wl-bulk-track">Track all High priority</button>
      <button class="chip" type="button" id="wl-bulk-clear-low">Clear Low priority</button>
    </div>
    <div id="wl-list">${renderRows()}</div>`;

  wireTabs(view);
  $("#wl-bulk-track", view).onclick = async () => {
    let n = 0;
    for (const w of list) {
      if (w.priority !== "high" || localProg[w.id]) continue;
      localProg[w.id] = { id: w.id, title: w.title, cover: w.cover, color: w.color, country: w.country, status: "PLANNING", chapters: 0, score: 0, updated: Date.now() };
      n++;
    }
    await kvSet("mangaProgress", localProg);
    toast(n ? `Tracked ${plural(n, "high-priority series")}.` : "No untracked high-priority items.");
    refresh();
  };
  $("#wl-bulk-clear-low", view).onclick = async () => {
    const lowCount = list.filter((w) => w.priority === "low").length;
    if (!lowCount) { toast("No low-priority items to clear."); return; }
    if (!(await confirmBox(`Clear ${plural(lowCount, "low-priority item")}?`, "They will be removed from your wishlist."))) return;
    list = list.filter((w) => w.priority !== "low");
    await kvSet("wishlist", list);
    refresh();
    toast(`Cleared ${plural(lowCount, "item")}.`);
  };
  const refresh = () => {
    $("#wl-list", view).innerHTML = renderRows();
    $("#wl-cnt", view).textContent = list.length;
    $("#wl-high", view).textContent = list.filter((w) => w.priority === "high").length;
    $("#wl-vols", view).textContent = list.reduce((s, w) => s + (Number(w.wantedVols) || 1), 0);
    $("#wl-bud", view).textContent = "$" + budgetTotal().toFixed(2);
  };

  $("#wl-q", view).oninput = (e) => { q = e.target.value || ""; refresh(); };
  $("#wl-orig", view).onchange = (e) => { filterOrig = e.target.value; refresh(); };
  $("#wl-sort", view).onchange = (e) => { sortBy = e.target.value; refresh(); };
  $$("[data-wp]", view).forEach((b) => (b.onclick = () => {
    filterPrio = b.dataset.wp;
    $$("[data-wp]", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    refresh();
  }));

  const editModal = (existing, idx = -1) => {
    const w = existing || { title: "", country: "JP", priority: "normal", wantedVols: 1, price: "", note: "" };
    const m = modal({
      title: idx >= 0 ? `Edit “${w.title}”` : "Add custom wishlist entry",
      body: `<div style="display:grid;gap:12px">
        <div><label class="lbl">Title</label><input class="field" id="we-t" value="${esc(w.title)}" style="width:100%" placeholder="Series title"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">
          <div><label class="lbl">Origin</label><select class="field" id="we-o" style="width:100%">
            <option value="JP" ${w.country === "JP" ? "selected" : ""}>Manga (JP)</option>
            <option value="KR" ${w.country === "KR" ? "selected" : ""}>Manhwa (KR)</option>
            <option value="CN" ${w.country === "CN" ? "selected" : ""}>Manhua (CN)</option>
          </select></div>
          <div><label class="lbl">Wanted vols</label><input class="field" id="we-v" type="number" min="1" value="${w.wantedVols || 1}" style="width:100%"></div>
          <div><label class="lbl">Price / vol ($)</label><input class="field" id="we-p" type="number" min="0" step="0.01" value="${w.price || ""}" placeholder="12.99" style="width:100%"></div>
        </div>
        <div><label class="lbl">Priority</label><select class="field" id="we-pr" style="width:100%">
          <option value="high" ${w.priority === "high" ? "selected" : ""}>High</option>
          <option value="normal" ${(w.priority || "normal") === "normal" ? "selected" : ""}>Normal</option>
          <option value="low" ${w.priority === "low" ? "selected" : ""}>Low</option>
        </select></div>
        <div><label class="lbl">Note</label><textarea class="field" id="we-n" rows="2" style="width:100%" placeholder="Edition, box set, bookstore, gift idea…">${esc(w.note || "")}</textarea></div>
      </div>`,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" type="button" id="we-ok">Save</button>`,
    });
    $("#we-ok", m.root).onclick = async () => {
      const title = $("#we-t", m.root).value.trim();
      if (!title) { toast("Enter a title."); return; }
      const entry = {
        ...w,
        id: w.id || uid("wl-"),
        title,
        country: $("#we-o", m.root).value,
        wantedVols: Math.max(1, Number($("#we-v", m.root).value) || 1),
        price: Number($("#we-p", m.root).value) || 0,
        priority: $("#we-pr", m.root).value,
        note: $("#we-n", m.root).value.trim(),
        added: w.added || Date.now(),
      };
      if (idx >= 0) list[idx] = entry; else list.unshift(entry);
      await kvSet("wishlist", list);
      m.close();
      toast(idx >= 0 ? "Wishlist updated." : `Added “${title}”.`);
      refresh();
    };
  };

  $("#wl-add", view).onclick = () => editModal(null, -1);
  $("#wl-md", view).onclick = () => {
    const md = ["# Manga Wishlist", "", ...list.map((w) => `- [ ] **${w.title}** (${w.priority || "normal"}${w.wantedVols ? `, ${w.wantedVols} vols` : ""}${w.price ? `, $${(w.price * (w.wantedVols || 1)).toFixed(2)}` : ""})${w.note ? ` — ${w.note}` : ""}`)].join("\n");
    copyText(md, "Wishlist copied as Markdown!");
  };
  $("#wl-json", view).onclick = () => { downloadText(`kitsune-manga-wishlist-${today()}.json`, JSON.stringify(list, null, 2)); toast("Wishlist exported."); };

  $("#wl-list", view).addEventListener("change", async (e) => {
    const sel = e.target.closest("[data-w-prio]");
    if (!sel) return;
    list[+sel.dataset.wPrio].priority = sel.value;
    await kvSet("wishlist", list);
    refresh();
  });
  $("#wl-list", view).addEventListener("click", async (e) => {
    const ed = e.target.closest("[data-w-edit]");
    if (ed) { const idx = +ed.dataset.wEdit; editModal(list[idx], idx); return; }
    const rm = e.target.closest("[data-w-rm]");
    if (rm) { list.splice(+rm.dataset.wRm, 1); await kvSet("wishlist", list); refresh(); toast("Removed from wishlist."); return; }
    const tr = e.target.closest("[data-w-track]");
    if (tr) {
      const w = list[+tr.dataset.wTrack];
      localProg[w.id] = { id: w.id, title: w.title, cover: w.cover, color: w.color, country: w.country, status: "PLANNING", chapters: 0, score: 0, updated: Date.now() };
      await kvSet("mangaProgress", localProg);
      toast(`Moved “${w.title}” to your tracker.`);
      refresh();
    }
  });

  $("#wl-search-api", view).onsubmit = async (e) => {
    e.preventDefault();
    const query = $("#wl-api-q", view).value.trim();
    const box = $("#wl-api-res", view);
    if (!query) return;
    box.innerHTML = `<p class="status">Searching…</p>`;
    try {
      const d = await api("manga?perPage=8&q=" + encodeURIComponent(query));
      if (!d.results?.length) { box.innerHTML = `<p class="muted">No results.</p>`; return; }
      box.innerHTML = `<div class="list">${d.results.map((r, i) => {
        const has = list.some((w) => w.id === r.id);
        return `<div class="row" style="grid-template-columns:42px 1fr auto">
          ${coverHtml(r.cover, r.title, { color: r.color })}
          <div class="row-main"><strong>${esc(r.title)}</strong><span class="sub">${esc([ORIGIN[r.country] || "", r.year, r.score ? r.score + "%" : ""].filter(Boolean).join(" · "))}</span></div>
          <button class="btn btn-sm ${has ? "" : "btn-accent"}" type="button" data-api-add="${i}" ${has ? "disabled" : ""}>${has ? "Saved" : "+ Add"}</button>
        </div>`;
      }).join("")}</div>`;
      $$("[data-api-add]", box).forEach((btn) => (btn.onclick = async () => {
        const r = d.results[+btn.dataset.apiAdd];
        list.unshift({ id: r.id, title: r.title, cover: r.cover, color: r.color, country: r.country, score: r.score, genres: r.genres || [], priority: "normal", wantedVols: 1, price: 0, added: Date.now() });
        await kvSet("wishlist", list);
        btn.disabled = true; btn.classList.remove("btn-accent"); btn.textContent = "Saved";
        toast(`Added “${r.title}” to wishlist.`);
        refresh();
      }));
    } catch (err) {
      box.innerHTML = `<p class="status err">${esc(err.message)}</p>`;
    }
  };
}

// ---------- 3. Reading Diary & Reviews (#manga/diary) ----------
export async function renderDiary(view, headHtml, wireTabs) {
  setCrumbs([["Manga", "manga"], ["Diary & Reviews", ""]]);
  let reviews = await kvGet("mangaReviews", []);
  let filterMood = "all", minRating = 0, q = "", sortBy = "newest";

  const renderCards = () => {
    const needle = q.trim().toLowerCase();
    const list = reviews
      .map((r, idx) => ({ r, idx }))
      .filter(({ r }) => {
        if (filterMood !== "all" && !(r.moods || []).includes(filterMood)) return false;
        if (minRating && (Number(r.rating) || 0) < minRating) return false;
        if (needle && !`${r.title} ${r.body} ${r.pros || ""} ${r.cons || ""}`.toLowerCase().includes(needle)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "rating") return (b.r.rating || 0) - (a.r.rating || 0);
        if (sortBy === "title") return String(a.r.title).localeCompare(String(b.r.title));
        return (b.r.updated || b.r.ts || 0) - (a.r.updated || a.r.ts || 0);
      });

    if (!list.length) {
      return `<div class="panel"><p class="muted" style="margin:0">${reviews.length ? "No reviews match those filters." : "Start your manga diary! Write down reactions, favorite arcs, art notes, and ratings."}</p></div>`;
    }

    return `<div style="display:grid;gap:14px">${list.map(({ r, idx }) => `
      <article class="panel mg-review-card">
        <div class="section-head" style="margin-bottom:8px;align-items:flex-start">
          <div>
            <h3 class="h3" style="margin:0">${r.anilistId ? `<a href="#manga/${esc(r.anilistId)}" style="text-decoration:none">${esc(r.title)}</a>` : esc(r.title)}</h3>
            <p class="muted" style="margin:3px 0 0;font-size:12.5px">${esc([r.date || today(), r.chapter ? `Ch. ${r.chapter}` : "", r.ts ? timeAgo(Math.floor(r.ts / 1000)) : ""].filter(Boolean).join(" · "))}</p>
          </div>
          <div style="display:flex;gap:6px;align-items:center">
            <span class="pill completed" style="font-weight:700">★ ${r.rating}/10</span>
            <button class="btn btn-sm btn-ghost" type="button" data-rev-edit="${idx}" aria-label="Edit">${icon("edit")}</button>
            <button class="btn btn-sm btn-ghost" type="button" data-rev-del="${idx}" aria-label="Delete" style="color:var(--bad)">${icon("trash")}</button>
          </div>
        </div>
        ${(r.moods || []).length ? `<div class="tagrow" style="margin-bottom:8px">${r.moods.map((x) => `<span class="pill">${esc(x)}</span>`).join("")}</div>` : ""}
        <div class="${r.spoiler ? "mg-spoiler" : ""}" ${r.spoiler ? `title="Click to reveal spoiler" data-reveal` : ""}>
          ${r.spoiler ? `<span class="mg-spoiler-badge">Spoiler — click to reveal</span>` : ""}
          ${r.body ? `<p style="margin:0 0 8px;white-space:pre-wrap;line-height:1.55">${esc(r.body)}</p>` : ""}
          ${(r.pros || r.cons) ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;font-size:13px">
            ${r.pros ? `<div class="mg-procon pro"><strong>Loved:</strong> ${esc(r.pros)}</div>` : ""}
            ${r.cons ? `<div class="mg-procon con"><strong>Wish was better:</strong> ${esc(r.cons)}</div>` : ""}
          </div>` : ""}
        </div>
      </article>`).join("")}</div>`;
  };

  const openEditor = (existing = null, idx = -1) => {
    const r = existing || { title: "", rating: 8, chapter: "", moods: [], pros: "", cons: "", body: "", spoiler: false, date: today() };
    let selMoods = new Set(r.moods || []);
    const m = modal({
      title: idx >= 0 ? `Edit review: ${r.title}` : "Write manga review / diary entry",
      wide: true,
      body: `<div style="display:grid;gap:12px">
        <div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:10px">
          <div><label class="lbl">Series title</label><input class="field" id="rv-t" value="${esc(r.title)}" style="width:100%" placeholder="e.g. Berserk"></div>
          <div><label class="lbl">Rating (1–10)</label><input class="field" id="rv-r" type="number" min="1" max="10" value="${r.rating || 8}" style="width:100%"></div>
          <div><label class="lbl">Chapter / Vol</label><input class="field" id="rv-c" value="${esc(r.chapter || "")}" style="width:100%" placeholder="e.g. 42"></div>
        </div>
        <div><label class="lbl">Mood tags</label><div class="chips">${REVIEW_MOODS.map((x) =>
          `<button class="chip" type="button" data-rmood="${esc(x)}" aria-pressed="${selMoods.has(x)}">${esc(x)}</button>`).join("")}</div></div>
        <div><label class="lbl">Your thoughts</label><textarea class="field" id="rv-b" rows="4" style="width:100%" placeholder="What stood out about the story, characters, paneling, or pacing?">${esc(r.body || "")}</textarea></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div><label class="lbl">Loved (pros)</label><input class="field" id="rv-p" value="${esc(r.pros || "")}" style="width:100%"></div>
          <div><label class="lbl">Wish was better (cons)</label><input class="field" id="rv-co" value="${esc(r.cons || "")}" style="width:100%"></div>
        </div>
        <label style="display:flex;gap:8px;align-items:center;font-size:13.5px"><input type="checkbox" id="rv-sp" ${r.spoiler ? "checked" : ""}> Contains spoilers (blur until clicked)</label>
      </div>`,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" type="button" id="rv-ok">${icon("check")}Save entry</button>`,
    });
    $$("[data-rmood]", m.root).forEach((b) => (b.onclick = () => {
      const k = b.dataset.rmood;
      if (selMoods.has(k)) selMoods.delete(k); else selMoods.add(k);
      b.setAttribute("aria-pressed", String(selMoods.has(k)));
    }));
    $("#rv-ok", m.root).onclick = async () => {
      const title = $("#rv-t", m.root).value.trim();
      if (!title) { toast("Enter a series title."); return; }
      const entry = {
        ...r,
        id: r.id || uid("rv-"),
        title,
        rating: Math.max(1, Math.min(10, Number($("#rv-r", m.root).value) || 8)),
        chapter: $("#rv-c", m.root).value.trim(),
        moods: [...selMoods],
        body: $("#rv-b", m.root).value.trim(),
        pros: $("#rv-p", m.root).value.trim(),
        cons: $("#rv-co", m.root).value.trim(),
        spoiler: $("#rv-sp", m.root).checked,
        date: r.date || today(),
        ts: r.ts || Date.now(),
        updated: Date.now(),
      };
      if (idx >= 0) reviews[idx] = entry; else reviews.unshift(entry);
      await kvSet("mangaReviews", reviews);
      m.close();
      toast(idx >= 0 ? "Review updated." : "Review saved to diary.");
      renderDiary(view, headHtml, wireTabs);
    };
  };

  const avgRev = reviews.length ? (reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviews.length).toFixed(1) : "—";
  const spoilerCnt = reviews.filter((r) => r.spoiler).length;
  const moodFreq = {};
  for (const r of reviews) for (const m of r.moods || []) moodFreq[m] = (moodFreq[m] || 0) + 1;
  const topMood = Object.entries(moodFreq).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";

  view.innerHTML = headHtml("diary", `<div style="display:flex;gap:8px;flex-wrap:wrap">
    <button class="btn btn-accent" type="button" id="dr-new">${icon("plus")}New entry</button>
    <button class="btn" type="button" id="dr-md">${icon("download")}Export Markdown</button>
    <button class="btn" type="button" id="dr-csv">${icon("download")}Export CSV</button>
  </div>`) + `
    <div class="mg-kpi-grid" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));margin-bottom:14px">
      <div class="panel mg-kpi"><span class="mg-kpi-val">${reviews.length}</span><span class="muted">Total reviews</span></div>
      <div class="panel mg-kpi"><span class="mg-kpi-val">${avgRev}</span><span class="muted">Avg rating</span></div>
      <div class="panel mg-kpi"><span class="mg-kpi-val">${spoilerCnt}</span><span class="muted">Spoiler-tagged</span></div>
      <div class="panel mg-kpi"><span class="mg-kpi-val" style="font-size:20px">${esc(topMood)}</span><span class="muted">Top mood tag</span></div>
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:14px">
      <div class="chips" id="dr-moods">
        <button class="chip" type="button" data-dm="all" aria-pressed="true">All</button>
        ${REVIEW_MOODS.map((x) => `<button class="chip" type="button" data-dm="${esc(x)}" aria-pressed="false">${esc(x)}</button>`).join("")}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <input class="field" id="dr-q" type="search" placeholder="Search diary…" style="max-width:180px">
        <select class="field" id="dr-min" aria-label="Minimum rating">
          <option value="0">Any rating</option><option value="9">9+ ★</option><option value="8">8+ ★</option><option value="7">7+ ★</option><option value="5">5+ ★</option>
        </select>
        <select class="field" id="dr-sort" aria-label="Sort">
          <option value="newest">Newest</option><option value="rating">Highest rated</option><option value="title">Title</option>
        </select>
      </div>
    </div>
    <div id="dr-list">${renderCards()}</div>`;

  wireTabs(view);
  const refresh = () => { $("#dr-list", view).innerHTML = renderCards(); };
  $("#dr-new", view).onclick = () => openEditor();
  $("#dr-md", view).onclick = () => {
    const md = reviews.map((r) => `## ${r.title} — ${r.rating}/10 (${r.date})\n${(r.moods || []).length ? `*Tags:* ${r.moods.join(", ")}\n` : ""}${r.body ? `\n${r.body}\n` : ""}${r.pros ? `\n- **Loved:** ${r.pros}` : ""}${r.cons ? `\n- **Cons:** ${r.cons}` : ""}`).join("\n\n---\n\n");
    downloadText(`kitsune-manga-diary-${today()}.md`, md || "# Manga Diary\n\nNo entries yet.", "text/markdown");
    toast("Diary exported as Markdown.");
  };
  $("#dr-csv", view).onclick = () => {
    const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = ["Title,Rating,Chapter,Date,Moods,Pros,Cons,Body", ...reviews.map((r) =>
      [r.title, r.rating, r.chapter || "", r.date || "", (r.moods || []).join("; "), r.pros || "", r.cons || "", r.body || ""].map(cell).join(",")
    )].join("\n");
    downloadText(`kitsune-manga-diary-${today()}.csv`, csv, "text/csv");
    toast("Diary exported as CSV.");
  };
  $("#dr-q", view).oninput = (e) => { q = e.target.value || ""; refresh(); };
  $("#dr-min", view).onchange = (e) => { minRating = Number(e.target.value) || 0; refresh(); };
  $("#dr-sort", view).onchange = (e) => { sortBy = e.target.value; refresh(); };
  $$("[data-dm]", view).forEach((b) => (b.onclick = () => {
    filterMood = b.dataset.dm;
    $$("[data-dm]", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    refresh();
  }));
  $("#dr-list", view).addEventListener("click", async (e) => {
    const sp = e.target.closest("[data-reveal]");
    if (sp) { sp.classList.remove("mg-spoiler"); sp.removeAttribute("data-reveal"); const bd = $(".mg-spoiler-badge", sp); if (bd) bd.remove(); return; }
    const ed = e.target.closest("[data-rev-edit]");
    if (ed) { const idx = +ed.dataset.revEdit; openEditor(reviews[idx], idx); return; }
    const dl = e.target.closest("[data-rev-del]");
    if (dl) {
      if (!(await confirmBox("Delete review?", "This removes the entry from your manga diary."))) return;
      reviews.splice(+dl.dataset.revDel, 1);
      await kvSet("mangaReviews", reviews);
      refresh();
      toast("Review deleted.");
    }
  });
}

// ---------- 4. Interactive Tier List Builder (#manga/tiers) ----------
export async function renderTiers(view, headHtml, wireTabs) {
  setCrumbs([["Manga", "manga"], ["Tier List", ""]]);
  let boards = await kvGet("mangaTierLists", []);
  if (!boards.length) {
    boards = [{ id: uid("tl-"), name: "My All-Time Manga Tier List", items: [] }];
    await kvSet("mangaTierLists", boards);
  }
  let curIdx = 0;
  const board = () => boards[curIdx] || boards[0];

  const renderBoard = () => {
    const b = board();
    const renderItems = (tier) => {
      const list = (b.items || []).filter((it) => (it.tier || "U") === tier);
      if (!list.length) return `<span class="muted" style="font-size:12.5px;padding:6px">Drop or move series here</span>`;
      return list.map((it) => `
        <div class="mg-tier-item" draggable="true" data-tid="${esc(it.id)}">
          ${it.cover ? `<img src="${esc(it.cover)}" alt="" loading="lazy">` : `<span class="mg-tier-ph">${esc((it.title || "?").slice(0, 2).toUpperCase())}</span>`}
          <span class="mg-tier-name">${esc(it.title)}</span>
          <div class="mg-tier-btns">
            ${["S", "A", "B", "C", "D", "U"].map((t) => `<button type="button" data-mv="${esc(it.id)}:${t}" class="${(it.tier || "U") === t ? "on" : ""}" title="Move to ${t === "U" ? "Unranked" : t}">${t === "U" ? "·" : t}</button>`).join("")}
            <button type="button" data-trm="${esc(it.id)}" title="Remove" style="color:var(--bad)">×</button>
          </div>
        </div>`).join("");
    };

    return `
      <div class="mg-tier-board">
        ${TIERS.map(([key, color, desc]) => `
          <div class="mg-tier-row" data-drop="${key}">
            <div class="mg-tier-label" style="background:${color}"><strong>${key}</strong><span>${desc}</span></div>
            <div class="mg-tier-slot">${renderItems(key)}</div>
          </div>`).join("")}
        <div class="mg-tier-row unranked" data-drop="U">
          <div class="mg-tier-label"><strong>?</strong><span>Unranked</span></div>
          <div class="mg-tier-slot">${renderItems("U")}</div>
        </div>
      </div>`;
  };

  view.innerHTML = headHtml("tiers", `<div style="display:flex;gap:8px;flex-wrap:wrap">
    <button class="btn btn-accent" type="button" id="tl-add">${icon("plus")}Add title</button>
    <button class="btn" type="button" id="tl-import-lib">${icon("shelf")}Import my library</button>
    <button class="btn" type="button" id="tl-export">${icon("list")}Copy Markdown</button>
  </div>`) + `
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:14px">
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <select class="field" id="tl-sel">${boards.map((b, i) => `<option value="${i}" ${i === curIdx ? "selected" : ""}>${esc(b.name)}</option>`).join("")}</select>
        <button class="btn btn-sm" type="button" id="tl-new">+ New list</button>
        <button class="btn btn-sm btn-ghost" type="button" id="tl-ren">${icon("edit")}</button>
        <button class="btn btn-sm btn-ghost" type="button" id="tl-del" style="color:var(--bad)">${icon("trash")}</button>
      </div>
      <span class="muted" style="font-size:13px">Drag cards between rows or click S/A/B/C/D buttons.</span>
    </div>
    <div id="tl-wrap">${renderBoard()}</div>`;

  wireTabs(view);
  let dragId = null;
  const persistAndRedraw = async () => {
    await kvSet("mangaTierLists", boards);
    $("#tl-wrap", view).innerHTML = renderBoard();
  };

  $("#tl-sel", view).onchange = (e) => { curIdx = +e.target.value; $("#tl-wrap", view).innerHTML = renderBoard(); };
  $("#tl-new", view).onclick = async () => {
    const name = prompt("Name your new tier list:")?.trim();
    if (!name) return;
    boards.push({ id: uid("tl-"), name, items: [] });
    curIdx = boards.length - 1;
    await kvSet("mangaTierLists", boards);
    renderTiers(view, headHtml, wireTabs);
  };
  $("#tl-ren", view).onclick = async () => {
    const next = prompt("Rename tier list:", board().name)?.trim();
    if (!next) return;
    board().name = next;
    await kvSet("mangaTierLists", boards);
    renderTiers(view, headHtml, wireTabs);
  };
  $("#tl-del", view).onclick = async () => {
    if (boards.length <= 1) { toast("Keep at least one tier list."); return; }
    boards.splice(curIdx, 1);
    curIdx = 0;
    await kvSet("mangaTierLists", boards);
    renderTiers(view, headHtml, wireTabs);
  };

  $("#tl-import-lib", view).onclick = async () => {
    const localProg = await kvGet("mangaProgress", {});
    const existing = new Set((board().items || []).map((x) => x.title.toLowerCase()));
    let added = 0;
    for (const p of Object.values(localProg || {})) {
      if (!p.title || existing.has(p.title.toLowerCase())) continue;
      board().items.push({ id: uid("ti-"), title: p.title, cover: p.cover || "", tier: "U" });
      existing.add(p.title.toLowerCase());
      added++;
    }
    for (const i of lib.items.filter((x) => x.type === "manga")) {
      const t = i.series || i.title;
      if (!t || existing.has(t.toLowerCase())) continue;
      board().items.push({ id: uid("ti-"), title: t, cover: i.cover || "", tier: "U" });
      existing.add(t.toLowerCase());
      added++;
    }
    await persistAndRedraw();
    toast(added ? `Imported ${plural(added, "title")}.` : "Everything from your library is already on this board.");
  };

  $("#tl-add", view).onclick = () => {
    const m = modal({
      title: "Add series to tier list",
      body: `<div style="display:grid;gap:12px">
        <div style="display:flex;gap:8px"><input class="field" id="ta-t" placeholder="Type title & press Add…" style="flex:1">
          <select class="field" id="ta-tier"><option value="S">S</option><option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option><option value="U" selected>Unranked</option></select>
          <button class="btn btn-accent" type="button" id="ta-ok">Add</button>
        </div>
        <button class="btn btn-sm" type="button" id="ta-api">${icon("search")}Search AniList for cover art</button>
        <div id="ta-res"></div>
      </div>`,
    });
    $("#ta-ok", m.root).onclick = async () => {
      const t = $("#ta-t", m.root).value.trim(); if (!t) return;
      board().items.push({ id: uid("ti-"), title: t, cover: "", tier: $("#ta-tier", m.root).value });
      await persistAndRedraw();
      m.close();
      toast(`Added “${t}”.`);
    };
    $("#ta-api", m.root).onclick = async () => {
      const q = $("#ta-t", m.root).value.trim(); if (!q) return;
      const box = $("#ta-res", m.root);
      box.innerHTML = `<p class="status">Searching…</p>`;
      try {
        const d = await api("manga?perPage=6&q=" + encodeURIComponent(q));
        box.innerHTML = `<div class="list">${(d.results || []).map((r, i) => `<button type="button" class="row" data-tpick="${i}" style="grid-template-columns:40px 1fr auto">${coverHtml(r.cover, r.title, { color: r.color })}<div class="row-main"><strong>${esc(r.title)}</strong></div><span class="btn btn-sm">Add</span></button>`).join("")}</div>`;
        $$("[data-tpick]", box).forEach((b) => (b.onclick = async () => {
          const r = d.results[+b.dataset.tpick];
          board().items.push({ id: uid("ti-"), title: r.title, cover: r.cover || "", tier: $("#ta-tier", m.root).value });
          await persistAndRedraw();
          m.close();
          toast(`Added “${r.title}”.`);
        }));
      } catch (e) { box.innerHTML = `<p class="status err">${esc(e.message)}</p>`; }
    };
  };

  const countsByTier = () => {
    const c = { S: 0, A: 0, B: 0, C: 0, D: 0, U: 0 };
    for (const x of board().items || []) c[x.tier || "U"] = (c[x.tier || "U"] || 0) + 1;
    return c;
  };
  const tierStatsHtml = () => {
    const c = countsByTier();
    return [...TIERS.map(([k, col]) => `<span class="pill" style="border-color:${col}"><strong>${k}</strong>: ${c[k]}</span>`), `<span class="pill">Unranked: ${c.U}</span>`].join("");
  };

  $("#tl-export", view).onclick = () => {
    const lines = [`# ${board().name}`, ""];
    for (const [k] of TIERS) {
      const items = (board().items || []).filter((x) => x.tier === k).map((x) => x.title);
      lines.push(`**${k}-Tier:** ${items.length ? items.join(", ") : "—"}`);
    }
    copyText(lines.join("\n"), "Tier list copied as Markdown!");
  };
  const statsBar = document.createElement("div");
  statsBar.className = "chips";
  statsBar.style.marginBottom = "10px";
  statsBar.innerHTML = `${tierStatsHtml()}<button class="btn btn-sm btn-ghost" type="button" id="tl-json-dl">${icon("download")}JSON</button><button class="btn btn-sm btn-ghost" type="button" id="tl-clear-all" style="color:var(--bad)">Reset board</button>`;
  $("#tl-wrap", view).before(statsBar);
  $("#tl-json-dl", view).onclick = () => { downloadText(`kitsune-tierlist-${today()}.json`, JSON.stringify(board(), null, 2)); toast("Tier list JSON downloaded."); };
  $("#tl-clear-all", view).onclick = async () => {
    if (!(await confirmBox("Reset all rankings?", "Moves every series on this board back to Unranked.", "Reset", false))) return;
    for (const it of board().items || []) it.tier = "U";
    await persistAndRedraw();
    statsBar.querySelectorAll(".pill").forEach((el) => el.remove());
    statsBar.insertAdjacentHTML("afterbegin", tierStatsHtml());
    toast("All items moved to Unranked.");
  };

  const wrap = $("#tl-wrap", view);
  wrap.addEventListener("click", async (e) => {
    const mv = e.target.closest("[data-mv]");
    if (mv) {
      const [id, tier] = mv.dataset.mv.split(":");
      const it = (board().items || []).find((x) => x.id === id);
      if (it) { it.tier = tier; await persistAndRedraw(); }
      return;
    }
    const rm = e.target.closest("[data-trm]");
    if (rm) {
      board().items = (board().items || []).filter((x) => x.id !== rm.dataset.trm);
      await persistAndRedraw();
    }
  });
  wrap.addEventListener("dragstart", (e) => {
    const el = e.target.closest("[data-tid]");
    if (!el) return;
    dragId = el.dataset.tid;
    e.dataTransfer.setData("text/plain", dragId);
  });
  wrap.addEventListener("dragover", (e) => {
    const row = e.target.closest("[data-drop]");
    if (row) { e.preventDefault(); row.classList.add("drag-over"); }
  });
  wrap.addEventListener("dragleave", (e) => {
    const row = e.target.closest("[data-drop]");
    if (row) row.classList.remove("drag-over");
  });
  wrap.addEventListener("drop", async (e) => {
    const row = e.target.closest("[data-drop]");
    if (!row) return;
    e.preventDefault();
    row.classList.remove("drag-over");
    const id = dragId || e.dataTransfer.getData("text/plain");
    const it = (board().items || []).find((x) => x.id === id);
    if (it) { it.tier = row.dataset.drop; await persistAndRedraw(); }
    dragId = null;
  });
}

// ---------- 5. Reading Challenges & Achievement Tracks (#manga/challenges) ----------
const BADGE_TRACKS = [
  ["collector", "Volume Collector", "Own or add manga volumes on your shelf", [1, 5, 15, 50], "vols"],
  ["sprinter", "Chapter Sprinter", "Log chapters across your tracker & sessions", [10, 50, 200, 500], "ch"],
  ["sessions", "Session Regular", "Record manga reading sessions in your log", [1, 5, 20, 50], "logs"],
  ["series", "Series Explorer", "Track distinct manga series in your progress", [3, 10, 25, 60], "series"],
  ["critic", "Critic & Diarist", "Write manga reviews in your diary", [1, 5, 15, 30], "reviews"],
  ["curator", "Tier Architect", "Rank series on your Tier Lists", [3, 10, 25, 50], "ranked"],
  ["lists", "List Maker", "Build custom Tier List boards", [1, 3, 6, 12], "boards"],
  ["explorer", "Wishlist Curator", "Save series to your pull list", [3, 10, 25, 50], "saved"],
  ["quotist", "Quote Archivist", "Save favorite manga quotes & lines", [1, 5, 15, 30], "quotes"],
  ["clipper", "Panel Clipper", "Clip favorite panels in the reader", [1, 5, 15, 30], "panels"],
];
const TIER_NAMES = ["Locked", "Bronze", "Silver", "Gold", "Platinum"];
const TIER_COLORS = ["#64748b", "#cd7f32", "#cbd5e1", "#f5c542", "#67e8f9"];

export async function renderChallenges(view, headHtml, wireTabs) {
  setCrumbs([["Manga", "manga"], ["Challenges", ""]]);
  const [localProg, wish, reviews, sessions, tierLists, quotes, scrapbook, customChallenges] = await Promise.all([
    kvGet("mangaProgress", {}),
    kvGet("wishlist", []),
    kvGet("mangaReviews", []),
    kvGet("mangaSessionLog", []),
    kvGet("mangaTierLists", []),
    kvGet("mangaQuotes", []),
    kvGet("panelScrapbook", []),
    kvGet("mangaChallenges", []),
  ]);
  const mangaItems = lib.items.filter((i) => i.type === "manga");
  const totalChapters = Object.values(localProg || {}).reduce((s, p) => s + (Number(p.chapters) || 0), 0)
    + (sessions || []).reduce((s, x) => s + (Number(x.chapters) || 0), 0);
  const rankedCount = (tierLists || []).reduce((s, b) => s + (b.items || []).filter((x) => x.tier && x.tier !== "U").length, 0);
  const distinctSeries = new Set([
    ...Object.values(localProg || {}).map((p) => (p.title || "").trim().toLowerCase()).filter(Boolean),
    ...(sessions || []).map((s) => (s.title || "").trim().toLowerCase()).filter(Boolean),
    ...mangaItems.map((i) => (i.series || i.title || "").trim().toLowerCase()).filter(Boolean),
  ]).size;

  const metrics = {
    collector: mangaItems.length,
    sprinter: totalChapters,
    sessions: (sessions || []).length,
    series: distinctSeries,
    critic: (reviews || []).length,
    curator: rankedCount,
    lists: (tierLists || []).length,
    explorer: (wish || []).length,
    quotist: (quotes || []).length,
    clipper: (scrapbook || []).length,
  };

  let earnedTiers = 0;
  const maxTiers = BADGE_TRACKS.length * 4;
  const trackCards = BADGE_TRACKS.map(([id, title, desc, steps, unit]) => {
    const val = metrics[id] || 0;
    const lvl = steps.filter((t) => val >= t).length;
    earnedTiers += lvl;
    const nextTarget = steps[lvl] || steps[steps.length - 1];
    const pct = Math.min(100, Math.round((val / nextTarget) * 100));
    return `<div class="panel mg-badge-card" style="border-top:3px solid ${TIER_COLORS[lvl]}">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <strong style="font-size:15px">${esc(title)}</strong>
        <span class="pill" style="background:${TIER_COLORS[lvl]};color:${lvl === 0 ? "#fff" : "#151518"};font-weight:700">${TIER_NAMES[lvl]}</span>
      </div>
      <p class="muted" style="margin:0 0 10px;font-size:12.5px">${esc(desc)}</p>
      <div class="mg-progress-track" style="height:8px;margin-bottom:6px"><div class="mg-progress-fill" style="width:${pct}%"></div></div>
      <div style="display:flex;justify-content:space-between;font-size:12px" class="muted">
        <span><strong>${val.toLocaleString()}</strong> / ${nextTarget.toLocaleString()} ${unit}</span>
        <span>${steps.map((t, i) => `<span style="color:${val >= t ? TIER_COLORS[i + 1] : "inherit"};font-weight:${val >= t ? 700 : 400}">${t}</span>`).join(" · ")}</span>
      </div>
    </div>`;
  }).join("");

  let custom = Array.isArray(customChallenges) ? customChallenges : [];
  const renderCustom = () => {
    if (!custom.length) return `<p class="muted" style="margin:0">No custom challenges yet. Create a personal goal like “Finish 12 one-shots” or “Read 5 classic manga”.</p>`;
    return `<div style="display:grid;gap:10px">${custom.map((c, idx) => {
      const pct = Math.min(100, Math.round(((c.current || 0) / Math.max(1, c.target || 1)) * 100));
      const done = (c.current || 0) >= (c.target || 1);
      return `<div class="panel" style="display:grid;gap:8px;border-color:${done ? "var(--accent)" : "var(--line)"}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div>
            <strong>${esc(c.title)}</strong>
            <span class="muted" style="font-size:12.5px;margin-left:8px">${esc([c.current + " / " + c.target + " " + (c.unit || "items"), c.deadline ? "Due " + c.deadline : ""].filter(Boolean).join(" · "))}</span>
          </div>
          <div style="display:flex;gap:5px;align-items:center">
            ${done ? `<span class="pill completed">✓ Done!</span>` : ""}
            <button class="btn btn-sm" type="button" data-ch-dec="${idx}">−1</button>
            <button class="btn btn-sm btn-accent" type="button" data-ch-inc="${idx}">+1</button>
            <button class="btn btn-sm btn-ghost" type="button" data-ch-del="${idx}" style="color:var(--bad)" aria-label="Delete">${icon("trash")}</button>
          </div>
        </div>
        <div class="mg-progress-track" style="height:8px"><div class="mg-progress-fill" style="width:${pct}%"></div></div>
      </div>`;
    }).join("")}</div>`;
  };

  view.innerHTML = headHtml("challenges", `<button class="btn btn-accent" type="button" id="ch-new-btn">${icon("plus")}New custom challenge</button>`) + `
    <div class="panel" style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:18px">
      <div>
        <h2 class="h2" style="margin:0">Overall Badge Progress</h2>
        <p class="muted" style="margin:3px 0 0;font-size:13.5px"><strong>${earnedTiers}/${maxTiers}</strong> tier badges unlocked across ${BADGE_TRACKS.length} mastery tracks.</p>
      </div>
      <div class="mg-progress-track" style="width:min(280px,100%);height:12px"><div class="mg-progress-fill" style="width:${Math.round((earnedTiers / maxTiers) * 100)}%"></div></div>
    </div>

    <section class="section">
      <h2 class="h2" style="margin:0 0 12px">Mastery Tracks</h2>
      <div class="mg-badge-grid">${trackCards}</div>
    </section>

    <section class="section" style="margin-top:26px">
      <div class="section-head"><h2 class="h2" style="margin:0">Personal Reading Challenges</h2></div>
      <div id="ch-custom-wrap">${renderCustom()}</div>
    </section>`;

  wireTabs(view);
  const redraw = async () => {
    await kvSet("mangaChallenges", custom);
    $("#ch-custom-wrap", view).innerHTML = renderCustom();
  };
  $("#ch-custom-wrap", view).addEventListener("click", async (e) => {
    const inc = e.target.closest("[data-ch-inc]");
    if (inc) { const c = custom[+inc.dataset.chInc]; c.current = (c.current || 0) + 1; await redraw(); return; }
    const dec = e.target.closest("[data-ch-dec]");
    if (dec) { const c = custom[+dec.dataset.chDec]; c.current = Math.max(0, (c.current || 0) - 1); await redraw(); return; }
    const dl = e.target.closest("[data-ch-del]");
    if (dl) { custom.splice(+dl.dataset.chDel, 1); await redraw(); toast("Challenge removed."); }
  });
  $("#ch-new-btn", view).onclick = () => {
    const m = modal({
      title: "Create personal reading challenge",
      body: `<div style="display:grid;gap:12px">
        <div><label class="lbl">Challenge title</label><input class="field" id="nc-t" placeholder="e.g. Finish 10 classic one-shots" style="width:100%"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">
          <div><label class="lbl">Target</label><input class="field" id="nc-n" type="number" min="1" value="10" style="width:100%"></div>
          <div><label class="lbl">Unit</label><input class="field" id="nc-u" value="series" placeholder="vols / ch / series" style="width:100%"></div>
          <div><label class="lbl">Deadline</label><input class="field" id="nc-d" type="date" style="width:100%"></div>
        </div>
      </div>`,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" type="button" id="nc-ok">Create</button>`,
    });
    $("#nc-ok", m.root).onclick = async () => {
      const title = $("#nc-t", m.root).value.trim();
      if (!title) { toast("Enter a challenge title."); return; }
      custom.unshift({ id: uid("chl-"), title, target: Math.max(1, Number($("#nc-n", m.root).value) || 10), current: 0, unit: $("#nc-u", m.root).value.trim() || "items", deadline: $("#nc-d", m.root).value });
      await redraw();
      m.close();
      toast("Challenge created!");
    };
  };
}

// ---------- 6. Manga Versus Tournament (#manga/versus) ----------
export async function renderVersus(view, headHtml, wireTabs) {
  setCrumbs([["Manga", "manga"], ["Versus", ""]]);
  let poolKey = "topRated", bracketSize = 8;
  let round = [], nextRound = [], roundNum = 1, history = [], matchIdx = 0;

  view.innerHTML = headHtml("versus") + `
    <div class="panel" style="margin-bottom:18px;display:flex;gap:14px;flex-wrap:wrap;align-items:end;justify-content:space-between">
      <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end">
        <div><label class="lbl" for="vs-pool">Contenders pool</label>
          <select class="field" id="vs-pool">
            <option value="topRated">Top Rated Manga</option>
            <option value="popular">Most Popular Manga</option>
            <option value="manhwa">Top Manhwa (Korea)</option>
            <option value="tracked">My Tracked Series</option>
            <option value="shelf">My Shelf &amp; Wishlist</option>
          </select>
        </div>
        <div><label class="lbl" for="vs-size">Bracket size</label>
          <select class="field" id="vs-size"><option value="8" selected>8-series Quarterfinals</option><option value="16">16-series Round of 16</option></select>
        </div>
      </div>
      <button class="btn btn-accent" type="button" id="vs-start">${icon("spark")}Start Tournament</button>
    </div>
    <div id="vs-stage"></div>
    <div id="vs-hist" style="margin-top:20px"></div>`;
  wireTabs(view);

  const stage = $("#vs-stage", view), histBox = $("#vs-hist", view);

  const roundLabel = (len) => len === 2 ? "Final" : len === 4 ? "Semifinals" : len === 8 ? "Quarterfinals" : `Round of ${len}`;

  const showChampion = (champ) => {
    stage.innerHTML = `<div class="panel" style="text-align:center;padding:28px 18px">
      <p class="eyebrow" style="margin:0 0 6px">🏆 Tournament Champion</p>
      <div style="width:130px;margin:0 auto 14px">${coverHtml(champ.cover, champ.title, { color: champ.color })}</div>
      <h2 class="h1" style="margin:0 0 8px">${esc(champ.title)}</h2>
      <p class="muted" style="margin:0 0 16px">${esc([ORIGIN[champ.country] || "", champ.score ? champ.score + "%" : "", champ.year || ""].filter(Boolean).join(" · "))}</p>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
        ${champ.id && /^\d+$/.test(String(champ.id)) ? `<a class="btn btn-accent" href="#manga/${champ.id}">${icon("book")}Open series</a>` : ""}
        <button class="btn" type="button" id="vs-stier">${icon("grid")}Save to S-Tier</button>
        <button class="btn" type="button" id="vs-copy">${icon("list")}Copy Bracket Markdown</button>
        <button class="btn btn-ghost" type="button" id="vs-again">Play again</button>
      </div>
    </div>`;
    $("#vs-again", stage).onclick = start;
    $("#vs-copy", stage).onclick = () => {
      const md = [`# Manga Versus Champion: ${champ.title}`, "", ...history.map((h) => `- **${h.round}:** ${h.winner} defeated ${h.loser}`)].join("\n");
      copyText(md, "Tournament results copied!");
    };
    $("#vs-stier", stage).onclick = async () => {
      const boards = await kvGet("mangaTierLists", []);
      if (!boards.length) boards.push({ id: uid("tl-"), name: "My All-Time Manga Tier List", items: [] });
      const b = boards[0];
      if (!b.items.some((x) => x.title.toLowerCase() === champ.title.toLowerCase())) {
        b.items.push({ id: uid("ti-"), title: champ.title, cover: champ.cover || "", tier: "S" });
      } else {
        b.items.find((x) => x.title.toLowerCase() === champ.title.toLowerCase()).tier = "S";
      }
      await kvSet("mangaTierLists", boards);
      toast(`Crowned “${champ.title}” in S-Tier!`);
    };
  };

  const renderMatch = () => {
    if (round.length === 1) { showChampion(round[0]); return; }
    const a = round[matchIdx * 2], b = round[matchIdx * 2 + 1];
    const totalMatches = Math.floor(round.length / 2);
    stage.innerHTML = `
      <div style="text-align:center;margin-bottom:14px">
        <span class="pill completed">${roundLabel(round.length)} · Match ${matchIdx + 1} of ${totalMatches}</span>
        <p class="muted" style="margin:6px 0 0;font-size:13.5px">Click the series you prefer to advance it.</p>
      </div>
      <div class="mg-vs-grid">
        ${[a, b].map((x, idx) => `<button type="button" class="panel mg-vs-card" data-win="${idx}">
          ${coverHtml(x.cover, x.title, { color: x.color })}
          <strong style="font-size:17px">${esc(x.title)}</strong>
          <span class="muted" style="font-size:12.5px">${esc([ORIGIN[x.country] || "", x.year || "", x.score ? x.score + "%" : ""].filter(Boolean).join(" · "))}</span>
          ${(x.genres || []).length ? `<div class="tagrow" style="justify-content:center">${x.genres.slice(0, 3).map((g) => `<span class="pill">${esc(g)}</span>`).join("")}</div>` : ""}
        </button>`).join("")}
      </div>
      <div style="text-align:center;margin-top:14px">
        <button class="btn btn-sm btn-ghost" type="button" id="vs-coin">${icon("spark")}Coin-flip tiebreaker</button>
      </div>`;
    const advance = (winIdx) => {
      const winner = winIdx === 0 ? a : b;
      const loser = winIdx === 0 ? b : a;
      history.unshift({ round: roundLabel(round.length), winner: winner.title, loser: loser.title });
      nextRound.push(winner);
      matchIdx++;
      if (matchIdx * 2 >= round.length) {
        round = nextRound;
        nextRound = [];
        matchIdx = 0;
        roundNum++;
      }
      histBox.innerHTML = history.length ? `<div class="panel"><h3 class="h3" style="margin:0 0 8px">Match History</h3><div style="display:grid;gap:4px;font-size:13px">${history.slice(0, 12).map((h) => `<div><span class="muted">${esc(h.round)}:</span> <strong>${esc(h.winner)}</strong> beat ${esc(h.loser)}</div>`).join("")}</div></div>` : "";
      renderMatch();
    };
    $("#vs-coin", stage).onclick = () => advance(Math.random() < 0.5 ? 0 : 1);
    $$("[data-win]", stage).forEach((btn) => (btn.onclick = () => advance(+btn.dataset.win)));
  };

  const start = async () => {
    poolKey = $("#vs-pool", view).value;
    bracketSize = Number($("#vs-size", view).value) || 8;
    stage.innerHTML = `<p class="status">Gathering contenders…</p>`;
    histBox.innerHTML = "";
    history = []; nextRound = []; matchIdx = 0; roundNum = 1;
    try {
      let pool = [];
      if (poolKey === "tracked") {
        const lp = await kvGet("mangaProgress", {});
        pool = Object.values(lp || {}).map((p) => ({ id: p.id, title: p.title, cover: p.cover, color: p.color, country: p.country, score: p.score }));
      } else if (poolKey === "shelf") {
        const wl = await kvGet("wishlist", []);
        pool = [...lib.items.filter((i) => i.type === "manga").map((i) => ({ id: i.id, title: i.series || i.title, cover: i.cover })), ...wl];
        const seen = new Set();
        pool = pool.filter((x) => { const k = String(x.title).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
      } else {
        const p = new URLSearchParams({ perPage: 30, page: String(1 + Math.floor(Math.random() * 2)), sort: poolKey === "popular" ? "popular" : "score" });
        if (poolKey === "manhwa") p.set("country", "KR");
        const d = await api("manga?" + p);
        pool = d.results || [];
      }
      if (pool.length < 4) {
        stage.innerHTML = `<div class="panel"><p class="muted" style="margin:0">Need at least 4 series in that pool! Try “Top Rated Manga” or add more titles to your tracker/wishlist.</p></div>`;
        return;
      }
      const size = pool.length >= 16 && bracketSize === 16 ? 16 : pool.length >= 8 ? 8 : 4;
      round = pool.sort(() => Math.random() - 0.5).slice(0, size);
      renderMatch();
    } catch (e) {
      stage.innerHTML = `<p class="status err">${esc(e.message)}</p>`;
    }
  };

  $("#vs-start", view).onclick = start;
  stage.innerHTML = `<div class="panel" style="text-align:center;padding:24px"><p class="muted" style="margin:0 0 12px">Pick a contender pool above and hit <strong>Start Tournament</strong> to crown your #1 manga in a head-to-head bracket.</p></div>`;
}

// ---------- 7. Manga Quotes & Panel Notes Vault (#manga/quotes) ----------
const QUOTE_CATS = ["Iconic", "Deep", "Hype", "Heartbreaking", "Funny", "Cozy"];
export async function renderQuotes(view, headHtml, wireTabs) {
  setCrumbs([["Manga", "manga"], ["Quotes Vault", ""]]);
  let quotes = await kvGet("mangaQuotes", []);
  let cat = "all", q = "";

  const renderBody = () => {
    const needle = q.trim().toLowerCase();
    const list = quotes.map((it, idx) => ({ it, idx })).filter(({ it }) => {
      if (cat !== "all" && it.category !== cat) return false;
      if (needle && !`${it.text} ${it.series} ${it.character || ""} ${it.note || ""}`.toLowerCase().includes(needle)) return false;
      return true;
    });
    const feat = quotes.length ? quotes[Math.floor(Date.now() / 86400_000) % quotes.length] : null;
    return `
      ${feat ? `<div class="panel" style="margin-bottom:18px;border-left:4px solid var(--accent);padding:18px 20px">
        <p class="eyebrow" style="margin:0 0 6px">Quote of the Day · ${esc(feat.category || "Iconic")}</p>
        <blockquote style="margin:0 0 8px;font-size:clamp(16px,2.2vw,20px);font-style:italic;line-height:1.5">“${esc(feat.text)}”</blockquote>
        <p class="muted" style="margin:0;font-size:13px">— <strong>${esc(feat.character || "Unknown")}</strong>, ${esc(feat.series)}${feat.chapter ? ` (Ch. ${esc(feat.chapter)})` : ""}</p>
      </div>` : ""}
      ${list.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px">${list.map(({ it, idx }) => `
        <article class="panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <span class="pill">${esc(it.category || "Iconic")}</span>
              <div style="display:flex;gap:4px">
                <button class="btn btn-sm btn-ghost" type="button" data-qcopy="${idx}" title="Copy quote">Copy</button>
                <button class="btn btn-sm btn-ghost" type="button" data-qedit="${idx}" aria-label="Edit">${icon("edit")}</button>
                <button class="btn btn-sm btn-ghost" type="button" data-qdel="${idx}" style="color:var(--bad)" aria-label="Delete">${icon("trash")}</button>
              </div>
            </div>
            <blockquote style="margin:0 0 8px;font-style:italic;line-height:1.5;font-size:14.5px">“${esc(it.text)}”</blockquote>
            ${it.note ? `<p class="muted" style="margin:0;font-size:12.5px">${esc(it.note)}</p>` : ""}
          </div>
          <p class="muted" style="margin:0;font-size:12.5px;border-top:1px solid var(--line);padding-top:8px">— <strong>${esc(it.character || "Unknown")}</strong> · ${esc(it.series)}${it.chapter ? ` (Ch. ${esc(it.chapter)})` : ""}</p>
        </article>`).join("")}</div>`
      : `<div class="panel"><p class="muted" style="margin:0">${quotes.length ? "No quotes match that filter." : "Save your favorite manga lines, speeches, and panel captions here."}</p></div>`}`;
  };

  const openEditor = (existing = null, idx = -1) => {
    const it = existing || { text: "", series: "", character: "", chapter: "", category: "Iconic", note: "" };
    const m = modal({
      title: idx >= 0 ? "Edit quote" : "Save manga quote",
      body: `<div style="display:grid;gap:12px">
        <div><label class="lbl">Quote text</label><textarea class="field" id="qt-tx" rows="3" style="width:100%" placeholder="Paste or type the line…">${esc(it.text)}</textarea></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div><label class="lbl">Series</label><input class="field" id="qt-sr" value="${esc(it.series)}" style="width:100%" placeholder="e.g. Vagabond"></div>
          <div><label class="lbl">Character</label><input class="field" id="qt-ch" value="${esc(it.character || "")}" style="width:100%" placeholder="e.g. Musashi"></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div><label class="lbl">Chapter / Vol</label><input class="field" id="qt-cp" value="${esc(it.chapter || "")}" style="width:100%" placeholder="e.g. 242"></div>
          <div><label class="lbl">Category</label><select class="field" id="qt-ct" style="width:100%">${QUOTE_CATS.map((c) => `<option value="${c}" ${it.category === c ? "selected" : ""}>${c}</option>`).join("")}</select></div>
        </div>
        <div><label class="lbl">Personal note (optional)</label><input class="field" id="qt-nt" value="${esc(it.note || "")}" style="width:100%" placeholder="Why this line hit hard…"></div>
      </div>`,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" type="button" id="qt-ok">Save quote</button>`,
    });
    $("#qt-ok", m.root).onclick = async () => {
      const text = $("#qt-tx", m.root).value.trim();
      const series = $("#qt-sr", m.root).value.trim();
      if (!text || !series) { toast("Enter both a quote and series title."); return; }
      const entry = {
        id: it.id || uid("qt-"),
        text, series,
        character: $("#qt-ch", m.root).value.trim(),
        chapter: $("#qt-cp", m.root).value.trim(),
        category: $("#qt-ct", m.root).value,
        note: $("#qt-nt", m.root).value.trim(),
        ts: it.ts || Date.now(),
      };
      if (idx >= 0) quotes[idx] = entry; else quotes.unshift(entry);
      await kvSet("mangaQuotes", quotes);
      m.close();
      toast("Quote saved!");
      $("#qt-wrap", view).innerHTML = renderBody();
    };
  };

  view.innerHTML = headHtml("quotes", `<div style="display:flex;gap:8px;flex-wrap:wrap">
    <button class="btn" type="button" id="qt-rand">${icon("spark")}Random quote</button>
    <button class="btn btn-accent" type="button" id="qt-new">${icon("plus")}Add quote</button>
    <button class="btn" type="button" id="qt-md">${icon("download")}Export Markdown</button>
  </div>`) + `
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:14px">
      <div class="chips" id="qt-cats">
        <button class="chip" type="button" data-qc="all" aria-pressed="true">All (${quotes.length})</button>
        ${QUOTE_CATS.map((c) => `<button class="chip" type="button" data-qc="${c}" aria-pressed="false">${c} (${quotes.filter((x) => x.category === c).length})</button>`).join("")}
      </div>
      <input class="field" id="qt-q" type="search" placeholder="Search quotes, series, character…" style="max-width:240px">
    </div>
    <div id="qt-wrap">${renderBody()}</div>`;

  wireTabs(view);
  $("#qt-rand", view).onclick = () => {
    if (!quotes.length) { toast("Save a quote first!"); return; }
    const pick = quotes[Math.floor(Math.random() * quotes.length)];
    modal({
      title: `${pick.category || "Iconic"} Quote`,
      body: `<blockquote style="margin:0 0 12px;font-size:18px;font-style:italic;line-height:1.55">“${esc(pick.text)}”</blockquote><p class="muted" style="margin:0">— <strong>${esc(pick.character || "Unknown")}</strong>, ${esc(pick.series)}${pick.chapter ? ` (Ch. ${esc(pick.chapter)})` : ""}</p>`,
      actions: `<button class="btn" type="button" data-close>Close</button><button class="btn btn-accent" type="button" id="qr-cp">Copy quote</button>`,
    });
    $("#qr-cp")?.addEventListener("click", () => copyText(`"${pick.text}" — ${pick.character || "Unknown"}, ${pick.series}`, "Quote copied!"));
  };
  $("#qt-new", view).onclick = () => openEditor();
  $("#qt-md", view).onclick = () => {
    const md = quotes.map((it) => `> "${it.text}"\n> — **${it.character || "Unknown"}**, *${it.series}*${it.chapter ? ` (Ch. ${it.chapter})` : ""}`).join("\n\n");
    downloadText(`kitsune-manga-quotes-${today()}.md`, md || "# Manga Quotes\n", "text/markdown");
    toast("Quotes exported as Markdown!");
  };
  $("#qt-q", view).oninput = (e) => { q = e.target.value || ""; $("#qt-wrap", view).innerHTML = renderBody(); };
  $$("[data-qc]", view).forEach((b) => (b.onclick = () => {
    cat = b.dataset.qc;
    $$("[data-qc]", view).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $("#qt-wrap", view).innerHTML = renderBody();
  }));
  $("#qt-wrap", view).addEventListener("click", async (e) => {
    const cp = e.target.closest("[data-qcopy]");
    if (cp) { const it = quotes[+cp.dataset.qcopy]; copyText(`"${it.text}" — ${it.character || "Unknown"}, ${it.series}`, "Quote copied!"); return; }
    const ed = e.target.closest("[data-qedit]");
    if (ed) { const idx = +ed.dataset.qedit; openEditor(quotes[idx], idx); return; }
    const dl = e.target.closest("[data-qdel]");
    if (dl) { quotes.splice(+dl.dataset.qdel, 1); await kvSet("mangaQuotes", quotes); $("#qt-wrap", view).innerHTML = renderBody(); toast("Quote deleted."); }
  });
}
