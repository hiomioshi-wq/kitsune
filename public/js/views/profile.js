// Dedicated Reader Profile page (#profile)
// Rich showcase with hero banner, inline mood/quote updater, stats KPIs,
// daily/yearly goal progress, 14-day reading activity, earned milestones,
// currently reading & recently finished shelves, and household profiles strip.

import { $, $$, esc, icon, fmtMinutes, today, toast } from "../util.js";
import { lib, kvGet, allProgress, streak, settings } from "../store.js";
import { setCrumbs } from "../main.js";
import { itemCard, openItem } from "./common.js";
import {
  PROFILE_MOODS,
  bannerStyle,
  formatProfileAvatar,
  formatRelativeTime,
  moodLabel,
  getProfiles,
  getProfileStats,
  currentId,
  currentProfile,
  updateProfile,
} from "../profiles.js";
import {
  openProfileEditor,
  openProfileSwitcher,
  requestSwitchProfile,
  downloadProfileCard,
  downloadProfileCardImage,
} from "../profile-ui.js";
import { getSetupChecklist, isChecklistHidden, hideChecklist, openOnboarding } from "../onboarding.js";

function computeMilestones({ items, finished, pages, str, bookmarks, totalSecs }) {
  return [
    { id: "first-shelf", icon: "📚", name: "First Shelf", desc: "Add your first title", ok: items >= 1, prog: `${Math.min(items, 1)}/1` },
    { id: "collector-10", icon: "🗂️", name: "Curator", desc: "Keep 10 titles on shelf", ok: items >= 10, prog: `${Math.min(items, 10)}/10` },
    { id: "collector-50", icon: "🏛️", name: "Archivist", desc: "Keep 50 titles on shelf", ok: items >= 50, prog: `${Math.min(items, 50)}/50` },
    { id: "pages-100", icon: "📄", name: "Page Turner", desc: "Read 100 pages", ok: pages >= 100, prog: `${Math.min(pages, 100)}/100` },
    { id: "pages-1000", icon: "🔥", name: "Bookworm", desc: "Read 1,000 pages", ok: pages >= 1000, prog: `${Math.min(pages, 1000)}/1,000` },
    { id: "pages-5000", icon: "🌌", name: "Lorekeeper", desc: "Read 5,000 pages", ok: pages >= 5000, prog: `${Math.min(pages, 5000)}/5,000` },
    { id: "streak-3", icon: "⚡", name: "Spark", desc: "Reach a 3-day streak", ok: str >= 3, prog: `${Math.min(str, 3)}/3d` },
    { id: "streak-7", icon: "🌙", name: "Weekly Ritual", desc: "Reach a 7-day streak", ok: str >= 7, prog: `${Math.min(str, 7)}/7d` },
    { id: "streak-30", icon: "👑", name: "Devoted Reader", desc: "Reach a 30-day streak", ok: str >= 30, prog: `${Math.min(str, 30)}/30d` },
    { id: "fin-1", icon: "🎉", name: "First Finish", desc: "Complete 1 title", ok: finished >= 1, prog: `${Math.min(finished, 1)}/1` },
    { id: "fin-10", icon: "🏆", name: "Completionist", desc: "Complete 10 titles", ok: finished >= 10, prog: `${Math.min(finished, 10)}/10` },
    { id: "bm-5", icon: "🔖", name: "Marginalia", desc: "Save 5 bookmarks", ok: bookmarks >= 5, prog: `${Math.min(bookmarks, 5)}/5` },
    { id: "hrs-10", icon: "🎧", name: "Deep Focus", desc: "Spend 10 hours reading", ok: totalSecs >= 36000, prog: `${Math.min(Math.floor(totalSecs / 3600), 10)}/10h` },
  ];
}

function countBookmarks(raw) {
  if (Array.isArray(raw)) return raw.length;
  if (raw && typeof raw === "object") {
    return Object.values(raw).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);
  }
  return 0;
}

export async function render(view) {
  setCrumbs([["Profile", "profile"]], view);
  const p = currentProfile();
  const profs = getProfiles();
  const curId = currentId();

  const [st, str, prog, bmRaw] = await Promise.all([
    kvGet("stats", { days: {} }),
    streak(),
    allProgress(),
    kvGet("bookmarks", []),
  ]);

  const days = st?.days || {};
  const tKey = today();
  const todayPages = Number(days[tKey]?.pages || 0);
  let totalPages = 0;
  let totalSecs = 0;
  for (const row of Object.values(days)) {
    totalPages += Number(row?.pages || 0);
    totalSecs += Number(row?.secs || 0);
  }

  const last14 = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = today(d);
    const row = days[k] || { pages: 0, secs: 0 };
    last14.push({
      k,
      label: d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2),
      pages: Number(row.pages || 0),
    });
  }
  const maxP = Math.max(1, ...last14.map((d) => d.pages));

  // Weekday reading rhythm + best single day
  const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const byWeekday = [0, 0, 0, 0, 0, 0, 0];
  let bestDay = null;
  for (const [k, row] of Object.entries(days)) {
    const pg = Number(row?.pages || 0);
    if (pg <= 0) continue;
    const dt = new Date(`${k}T12:00:00`);
    if (!Number.isNaN(dt.getTime())) byWeekday[dt.getDay()] += pg;
    if (!bestDay || pg > bestDay.pages) bestDay = { k, pages: pg };
  }
  const maxW = Math.max(1, ...byWeekday);
  const busiestIdx = byWeekday.some((v) => v > 0) ? byWeekday.indexOf(Math.max(...byWeekday)) : -1;

  const items = lib.items || [];
  const fmtCounts = { manga: 0, book: 0, audio: 0, other: 0 };
  for (const it of items) {
    if (it.type === "manga" || it.type === "comic") fmtCounts.manga++;
    else if (it.type === "book" || it.type === "epub") fmtCounts.book++;
    else if (it.type === "audio" || it.type === "audiobook") fmtCounts.audio++;
    else fmtCounts.other++;
  }
  const totalFmt = Math.max(1, items.length);
  const progMap = prog instanceof Map ? prog : new Map(Object.entries(prog || {}));
  const readingList = [];
  const finishedList = [];
  for (const item of items) {
    const entry = progMap.get(item.id);
    if (!entry) continue;
    const pct = Number(entry.pct ?? (entry.total ? entry.page / entry.total : 0));
    if (entry.done || pct >= 0.98) finishedList.push({ item, entry, ts: Number(entry.at || entry.updatedAt || 0) });
    else if (pct > 0 || Number(entry.page || 0) > 0) readingList.push({ item, entry, ts: Number(entry.at || entry.updatedAt || 0) });
  }
  readingList.sort((a, b) => b.ts - a.ts);
  finishedList.sort((a, b) => b.ts - a.ts);

  const bookmarks = countBookmarks(bmRaw);
  const goalPages = p.goalPages || Number(settings.goal || 20);
  const yearGoal = p.yearGoal || Number(settings.yearGoal || 12);
  const dailyPct = Math.min(100, Math.round((todayPages / Math.max(1, goalPages)) * 100));
  const yearPct = Math.min(100, Math.round((finishedList.length / Math.max(1, yearGoal)) * 100));

  const milestones = computeMilestones({
    items: items.length,
    finished: finishedList.length,
    pages: totalPages,
    str: Number(str || 0),
    bookmarks,
    totalSecs,
  });
  const unlockedCount = milestones.filter((m) => m.ok).length;
  const mood = moodLabel(p.mood);
  const checklist = getSetupChecklist(p, { itemCount: items.length });
  const clDone = checklist.filter((c) => c.done).length;
  const showChecklist = !isChecklistHidden() && clDone < checklist.length;
  const since = p.createdAt ? new Date(p.createdAt).toLocaleDateString(undefined, { month: "short", year: "numeric" }) : "";
  const others = profs.filter((x) => x.id !== curId);

  view.innerHTML = `<div class="page pf-page">
    <section class="pf-hero">
      <div class="pf-hero-banner" style="${esc(bannerStyle(p))}">
        <div class="pf-hero-actions">
          <button class="btn btn-sm" type="button" id="pf-pg-edit">${icon("edit")}Edit profile</button>
          <button class="btn btn-sm" type="button" id="pf-pg-tour">${icon("star")}Take tour</button>
          <button class="btn btn-sm" type="button" id="pf-pg-share">${icon("download")}Share PNG</button>
          <button class="btn btn-sm" type="button" id="pf-pg-switch">${icon("grid")}Who's reading?</button>
          <button class="btn btn-sm" type="button" id="pf-pg-export">${icon("upload")}Export JSON</button>
          <a class="btn btn-sm" href="#settings/profiles">${icon("gear")}Manage</a>
        </div>
      </div>
      <div class="pf-hero-body">
        ${formatProfileAvatar(p, { size: 84, className: "pf-hero-av" })}
        <div class="pf-hero-info">
          <div class="pf-hero-name-row">
            <h1 class="h1" style="margin:0">${esc(p.name)}</h1>
            ${p.pronouns ? `<span class="pf-pronouns">${esc(p.pronouns)}</span>` : ""}
            ${p.kids ? `<span class="pill">Kids profile</span>` : ""}
            ${p.pin && p.lockOnEnter ? `<span class="pill">🔒 Locked</span>` : ""}
          </div>
          <div class="pf-card-sub" style="font-size:13px">
            ${p.handle ? `<span class="pf-handle">@${esc(p.handle)}</span>` : ""}
            ${since ? `<span>${p.handle ? "· " : ""}Reading since ${esc(since)}</span>` : ""}
            ${mood ? `<span class="pf-mood-pill">${esc(mood)}</span>` : ""}
          </div>
          ${p.bio ? `<p class="pf-hero-bio">${esc(p.bio)}</p>` : `<p class="pf-hero-bio muted">Add a bio, avatar, and reading goals in Edit profile.</p>`}
          ${p.quickNote ? `<p class="pf-card-quote" style="font-size:13px">“${esc(p.quickNote)}”</p>` : ""}
          ${p.genres?.length ? `<div class="pf-genres" style="margin-top:4px">${p.genres.map((g) => `<span class="pf-genre-chip">${esc(g)}</span>`).join("")}</div>` : ""}
        </div>
      </div>
    </section>

    <section class="pf-kpi-grid" aria-label="Reading summary">
      <div class="pf-kpi"><span>Titles</span><strong>${items.length}</strong></div>
      <div class="pf-kpi"><span>Reading</span><strong>${readingList.length}</strong></div>
      <div class="pf-kpi"><span>Finished</span><strong>${finishedList.length}</strong></div>
      <div class="pf-kpi"><span>Streak</span><strong>${Number(str || 0)}d</strong></div>
      <div class="pf-kpi"><span>Pages read</span><strong>${totalPages.toLocaleString()}</strong></div>
      <div class="pf-kpi"><span>Time read</span><strong>${fmtMinutes(Math.round(totalSecs / 60))}</strong></div>
      <div class="pf-kpi"><span>Bookmarks</span><strong>${bookmarks}</strong></div>
    </section>

    <div class="pf-two-col">
      <section class="panel pf-sec">
        <div class="pf-sec-head"><h3 class="h3">Reading goals</h3><button class="btn btn-sm btn-ghost" type="button" id="pf-edit-goals">Edit goals</button></div>
        <div class="pf-goal-row">
          <div class="pf-goal-head"><span>Daily goal</span><strong>${todayPages} / ${goalPages} pages (${dailyPct}%)</strong></div>
          <div class="meter"><i style="width:${dailyPct}%"></i></div>
        </div>
        <div class="pf-goal-row">
          <div class="pf-goal-head"><span>Yearly challenge</span><strong>${finishedList.length} / ${yearGoal} finished (${yearPct}%)</strong></div>
          <div class="meter"><i style="width:${yearPct}%"></i></div>
        </div>
        <div class="pf-quick-status">
          <label class="lbl" for="pf-qs-mood">Quick status update</label>
          <div class="chips" id="pf-qs-chips">
            <button class="chip" type="button" data-qmood="" aria-pressed="${!p.mood}">Clear</button>
            ${PROFILE_MOODS.map((md) => `<button class="chip" type="button" data-qmood="${md.id}" aria-pressed="${p.mood === md.id}">${md.emoji} ${esc(md.label)}</button>`).join("")}
          </div>
          <form class="pf-qs-form" id="pf-qs-form">
            <input class="field" id="pf-qs-quote" value="${esc(p.quickNote || "")}" maxlength="120" placeholder="Update pinned shelf quote or motto…">
            <button class="btn btn-sm btn-accent" type="submit">Update</button>
          </form>
        </div>
      </section>

      <section class="panel pf-sec">
        <div class="pf-sec-head"><h3 class="h3">Last 14 days</h3><a class="btn btn-sm btn-ghost" href="#stats">Full stats</a></div>
        <div class="pf-spark" role="img" aria-label="Reading activity over the last 14 days">
          ${last14.map((d) => `<div class="pf-spark-col" title="${esc(d.k)}: ${d.pages} pages">
            <i style="height:${d.pages > 0 ? Math.max(8, Math.round((d.pages / maxP) * 100)) : 3}%${d.pages > 0 ? "" : ";opacity:.25"}"></i>
            <span>${esc(d.label)}</span>
          </div>`).join("")}
        </div>
      </section>
    </div>

    ${showChecklist ? `<section class="panel pf-sec ob-checklist-panel">
      <div class="pf-sec-head">
        <div>
          <h3 class="h3">Finish setting up your profile</h3>
          <span class="muted" style="font-size:12.5px">${clDone} of ${checklist.length} completed</span>
        </div>
        <button class="btn btn-sm btn-ghost" type="button" id="pf-cl-hide">Dismiss</button>
      </div>
      <div class="meter"><i style="width:${Math.round((clDone / checklist.length) * 100)}%"></i></div>
      <div class="ob-checklist">
        ${checklist.map((c, idx) => `<div class="ob-cl-row${c.done ? " is-done" : ""}">
          <span class="ob-cl-mark">${c.done ? "✓" : ""}</span>
          <span class="ob-cl-label">${esc(c.label)}</span>
          ${c.done ? "" : `<button class="btn btn-sm" type="button" data-cl="${idx}">${esc(c.cta)}</button>`}
        </div>`).join("")}
      </div>
    </section>` : ""}

    <section class="panel pf-sec">
      <div class="pf-sec-head">
        <h3 class="h3">Reading insights</h3>
        ${bestDay ? `<span class="muted" style="font-size:12.5px">Best day: <strong>${esc(bestDay.k)}</strong> (${bestDay.pages.toLocaleString()}p)</span>` : `<span class="muted" style="font-size:12.5px">Log a few pages to unlock insights</span>`}
      </div>
      <div class="pf-two-col">
        <div class="pf-insight-box">
          <div class="pf-insight-head"><span>Reading rhythm by weekday</span>${busiestIdx >= 0 ? `<strong>Peak: ${WEEKDAYS[busiestIdx]}</strong>` : ""}</div>
          <div class="pf-weekday-bars">
            ${WEEKDAYS.map((wd, i) => `<div class="pf-wd-col" title="${wd}: ${byWeekday[i].toLocaleString()} pages">
              <i style="height:${byWeekday[i] > 0 ? Math.max(10, Math.round((byWeekday[i] / maxW) * 100)) : 4}%${byWeekday[i] > 0 ? "" : ";opacity:.22"};background:${i === busiestIdx ? esc(p.color) : "var(--accent)"}"></i>
              <span>${wd}</span>
            </div>`).join("")}
          </div>
        </div>
        <div class="pf-insight-box">
          <div class="pf-insight-head"><span>Shelf format mix</span><strong>${items.length} total</strong></div>
          <div class="pf-fmt-bar" role="img" aria-label="Shelf format breakdown">
            ${fmtCounts.manga ? `<i style="width:${(fmtCounts.manga / totalFmt * 100).toFixed(1)}%;background:#c9661a" title="Manga &amp; Comics: ${fmtCounts.manga}"></i>` : ""}
            ${fmtCounts.book ? `<i style="width:${(fmtCounts.book / totalFmt * 100).toFixed(1)}%;background:#3e55c2" title="Books: ${fmtCounts.book}"></i>` : ""}
            ${fmtCounts.audio ? `<i style="width:${(fmtCounts.audio / totalFmt * 100).toFixed(1)}%;background:#0f8b8d" title="Audio: ${fmtCounts.audio}"></i>` : ""}
            ${fmtCounts.other ? `<i style="width:${(fmtCounts.other / totalFmt * 100).toFixed(1)}%;background:#7a4cc2" title="Other: ${fmtCounts.other}"></i>` : ""}
          </div>
          <div class="pf-fmt-legend">
            <span><em style="background:#c9661a"></em>Manga/Comics <b>${fmtCounts.manga}</b></span>
            <span><em style="background:#3e55c2"></em>Books <b>${fmtCounts.book}</b></span>
            <span><em style="background:#0f8b8d"></em>Audio <b>${fmtCounts.audio}</b></span>
            ${fmtCounts.other ? `<span><em style="background:#7a4cc2"></em>Other <b>${fmtCounts.other}</b></span>` : ""}
          </div>
        </div>
      </div>
    </section>

    <section class="panel pf-sec">
      <div class="pf-sec-head">
        <h3 class="h3">Reading milestones</h3>
        <span class="muted" style="font-size:13px">${unlockedCount} of ${milestones.length} unlocked</span>
      </div>
      <div class="pf-badge-grid">
        ${milestones.map((b) => `<div class="pf-milestone${b.ok ? " is-unlocked" : ""}">
          <span class="pf-ms-icon" aria-hidden="true">${b.icon}</span>
          <div class="pf-ms-body">
            <strong>${esc(b.name)}</strong>
            <small>${esc(b.desc)}</small>
          </div>
          <span class="pf-ms-prog">${b.ok ? "✓" : esc(b.prog)}</span>
        </div>`).join("")}
      </div>
    </section>

    ${!items.length ? `<section class="panel pf-sec pf-welcome">
      <h3 class="h3">Start ${esc(p.name)}'s shelf</h3>
      <p class="muted" style="margin:0;font-size:13.5px">This profile has its own private library, progress, bookmarks, and settings. Pick a starting point:</p>
      <div class="pf-panel-actions">
        <a class="btn btn-sm btn-accent" href="#books">${icon("book")}Browse books</a>
        ${p.kids ? "" : `<a class="btn btn-sm" href="#manga">${icon("pages")}Browse manga</a>`}
        <a class="btn btn-sm" href="#library">${icon("shelf")}Open library</a>
        <button class="btn btn-sm" type="button" id="pf-pg-welcome-edit">${icon("edit")}Customize profile</button>
        <button class="btn btn-sm" type="button" id="pf-pg-welcome-tour">${icon("star")}Launch guided tour</button>
      </div>
    </section>` : ""}

    ${readingList.length ? `<section class="panel pf-sec">
      <div class="pf-sec-head"><h3 class="h3">Currently reading</h3><a class="btn btn-sm btn-ghost" href="#library">Open library</a></div>
      <div class="grid pf-shelf-grid">${readingList.slice(0, 6).map(({ item, entry }) => itemCard(item, entry)).join("")}</div>
    </section>` : ""}

    ${finishedList.length ? `<section class="panel pf-sec">
      <div class="pf-sec-head"><h3 class="h3">Recently finished</h3><span class="muted" style="font-size:13px">${finishedList.length} total</span></div>
      <div class="grid pf-shelf-grid">${finishedList.slice(0, 6).map(({ item, entry }) => itemCard(item, entry)).join("")}</div>
    </section>` : ""}

    ${others.length ? `<section class="panel pf-sec">
      <div class="pf-sec-head"><h3 class="h3">Household reading comparison</h3><button class="btn btn-sm" type="button" id="pf-pg-hub2">Who's reading?</button></div>
      <div class="pf-board" id="pf-pg-board"><p class="muted" style="margin:0;font-size:13px">Loading household stats…</p></div>
      <div class="pf-others-strip">
        ${others.map((o) => `<button class="pf-other-pill" type="button" data-pswitch="${esc(o.id)}">
          ${formatProfileAvatar(o, { size: 36 })}
          <span><strong>${esc(o.name)}${o.pin && o.lockOnEnter ? " 🔒" : ""}</strong><small>${esc(moodLabel(o.mood) || (o.lastActiveAt ? `Seen ${formatRelativeTime(o.lastActiveAt)}` : (o.kids ? "Kids profile" : "Switch")))}</small></span>
        </button>`).join("")}
      </div>
    </section>` : ""}
  </div>`;

  const reload = () => render(view);
  $("#pf-pg-edit", view).onclick = () => openProfileEditor(p, { onSave: reload });
  $("#pf-edit-goals", view)?.addEventListener("click", () => openProfileEditor(p, { startTab: "reading", onSave: reload }));
  $("#pf-pg-tour", view).onclick = async () => (await import("../onboarding.js")).openOnboarding({ onComplete: reload });
  $("#pf-pg-welcome-tour", view)?.addEventListener("click", async () => (await import("../onboarding.js")).openOnboarding({ onComplete: reload }));
  $("#pf-pg-welcome-edit", view)?.addEventListener("click", () => openProfileEditor(p, { onSave: reload }));
  $("#pf-pg-share", view).onclick = () => downloadProfileCardImage(p);
  $("#pf-pg-switch", view).onclick = () => openProfileSwitcher({ onChange: reload });
  $("#pf-pg-hub2", view)?.addEventListener("click", () => openProfileSwitcher({ onChange: reload }));
  $("#pf-pg-export", view).onclick = () => downloadProfileCard(p.id);
  $("#pf-cl-hide", view)?.addEventListener("click", () => { hideChecklist(); reload(); });
  $$("[data-cl]", view).forEach((btn) => {
    btn.onclick = async () => {
      const item = checklist[Number(btn.dataset.cl)];
      if (!item) return;
      if (item.action === "edit") openProfileEditor(p, { onSave: reload });
      else if (item.action === "png") { await downloadProfileCardImage(p); reload(); }
      else if (item.hash) location.hash = item.hash;
      else if (typeof item.step === "number") openOnboarding({ startStep: item.step, onComplete: reload });
    };
  });

  // Hydrate household reading comparison leaderboard
  if (others.length) {
    const board = $("#pf-pg-board", view);
    Promise.all(profs.map(async (entry) => ({ profile: entry, st: await getProfileStats(entry.id) }))).then((rows) => {
      if (!board?.isConnected) return;
      rows.sort((a, b) => (b.st.pages - a.st.pages) || (b.st.finished - a.st.finished) || (b.st.streak - a.st.streak));
      const maxPages = Math.max(1, ...rows.map((r) => r.st.pages));
      board.innerHTML = rows.map((r, idx) => {
        const pct = r.st.pages > 0 ? Math.max(4, Math.round((r.st.pages / maxPages) * 100)) : 2;
        const isMe = r.profile.id === curId;
        return `<div class="pf-board-row${isMe ? " is-me" : ""}">
          <span class="pf-board-rank">${idx + 1}</span>
          ${formatProfileAvatar(r.profile, { size: 30 })}
          <div class="pf-board-main">
            <div class="pf-board-head">
              <strong>${esc(r.profile.name)}${isMe ? ` <span class="pf-board-you">You</span>` : ""}</strong>
              <span><b>${r.st.pages.toLocaleString()}</b>p · <b>${r.st.finished}</b> done · <b>${r.st.streak}d</b> streak</span>
            </div>
            <div class="meter"><i style="width:${pct}%;background:${esc(r.profile.color)}"></i></div>
          </div>
        </div>`;
      }).join("");
    }).catch(() => {});
  }

  // Quick mood & motto updates
  $("#pf-qs-chips", view).onclick = (e) => {
    const b = e.target.closest("[data-qmood]");
    if (!b) return;
    updateProfile(p.id, { mood: b.dataset.qmood });
    window.dispatchEvent(new CustomEvent("kitsune:profile-updated", { detail: { id: p.id } }));
    toast(b.dataset.qmood ? `Mood set to ${moodLabel(b.dataset.qmood)}.` : "Mood cleared.");
    reload();
  };
  $("#pf-qs-form", view).onsubmit = (e) => {
    e.preventDefault();
    const quote = $("#pf-qs-quote", view).value.trim();
    updateProfile(p.id, { quickNote: quote });
    window.dispatchEvent(new CustomEvent("kitsune:profile-updated", { detail: { id: p.id } }));
    toast(quote ? "Pinned quote updated." : "Pinned quote cleared.");
    reload();
  };

  // Switch to another profile
  $$("[data-pswitch]", view).forEach((btn) => {
    btn.onclick = () => requestSwitchProfile(btn.dataset.pswitch);
  });

  // Open shelf items
  $$(".pf-shelf-grid [data-id]", view).forEach((card) => {
    card.addEventListener("click", (e) => {
      const id = card.dataset.id;
      const item = items.find((x) => x.id === id);
      if (item && !e.target.closest("a, button")) openItem(item);
    });
  });

  return null;
}
