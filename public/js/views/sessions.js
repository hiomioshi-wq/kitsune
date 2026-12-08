import { $, esc, ls, toast } from "../util.js";
import { setCrumbs } from "../main.js";

const PRESETS = [15, 25, 40, 60];
let timer = null;
let tickHandle = null;

function load() {
  const value = ls.get("readingStudio", {});
  return { ...value, sessions: Array.isArray(value.sessions) ? value.sessions : [], target: Number(value.target) || 5 };
}
function save(data) { ls.set("readingStudio", data); }
function durationLabel(seconds) { const m = Math.max(0, Math.round(seconds / 60)); return `${m} min`; }
function todayKey(date = new Date()) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }
function clock(seconds) { return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`; }
function activityBars(sessions) {
  const days = Array.from({ length: 14 }, (_, index) => {
    const date = new Date(); date.setHours(12, 0, 0, 0); date.setDate(date.getDate() - (13 - index));
    const key = todayKey(date);
    const minutes = sessions.filter((s) => todayKey(new Date(s.ended)) === key).reduce((sum, s) => sum + (Number(s.minutes) || 0), 0);
    return { date, minutes };
  });
  const max = Math.max(1, ...days.map((day) => day.minutes));
  return `<section class="sessions-activity" aria-labelledby="sessions-activity-title"><div class="section-head"><div><h2 class="h2" id="sessions-activity-title">Two-week focus rhythm</h2><p class="muted" style="margin:4px 0 0">Completed focus time, by day.</p></div><span class="muted">${days.reduce((sum, day) => sum + day.minutes, 0)} min</span></div><div class="sessions-chart" role="list" aria-label="Focus minutes for the last 14 days">${days.map((day) => `<div class="sessions-day" role="listitem" aria-label="${esc(day.date.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" }))}: ${day.minutes} focus minutes"><div class="sessions-bar-wrap"><i class="sessions-bar" style="height:${day.minutes ? Math.max(5, Math.round(day.minutes / max * 100)) : 2}%"></i></div><strong>${day.minutes || "·"}</strong><small>${esc(day.date.toLocaleDateString(undefined, { weekday: "narrow" }))}</small></div>`).join("")}</div></section>`;
}

function sessionStats(data) {
  const today = data.sessions.filter((s) => todayKey(new Date(s.ended)) === todayKey());
  const weekStart = new Date(); weekStart.setHours(0, 0, 0, 0); weekStart.setDate(weekStart.getDate() - 6);
  const week = data.sessions.filter((s) => new Date(s.ended) >= weekStart);
  const days = new Set(data.sessions.map((s) => todayKey(new Date(s.ended))));
  let streak = 0;
  for (let d = new Date(); ; d.setDate(d.getDate() - 1)) {
    const k = todayKey(d);
    if (days.has(k)) streak++;
    else if (streak === 0 && k === todayKey()) continue;
    else break;
  }
  const totalMinutes = data.sessions.reduce((n, s) => n + s.minutes, 0);
  return { today: today.length, todayMinutes: today.reduce((n, s) => n + s.minutes, 0), weekMinutes: week.reduce((n, s) => n + s.minutes, 0), streak, totalMinutes };
}

function badgesHtml(data, s) {
  const badges = [
    ["First Session", data.sessions.length >= 1],
    ["100 Minutes", s.totalMinutes >= 100],
    ["500 Minutes", s.totalMinutes >= 500],
    ["3-Day Streak", s.streak >= 3],
    ["7-Day Streak", s.streak >= 7],
    ["10+ Sessions", data.sessions.length >= 10],
  ];
  return `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px">${badges.map(([label, on]) => `<span class="pill${on ? " completed" : ""}" style="${on ? "" : "opacity:.45"}">${on ? "★ " : ""}${label}</span>`).join("")}</div>`;
}

function journalHtml(data) {
  const query = String(data.journalQuery || "").trim().toLowerCase();
  const moodFilter = data.moodFilter || "all";
  const rows = data.sessions.map((item, index) => ({ item, index })).filter(({ item }) => {
    const text = `${item.title || ""} ${item.note || ""}`.toLowerCase();
    return (!query || text.includes(query)) && (moodFilter === "all" || (item.mood || "") === moodFilter);
  }).slice(0, 20);
  const moods = [["", "Choose mood"], ["calm", "Calm"], ["curious", "Curious"], ["energized", "Energized"], ["moved", "Moved"], ["sleepy", "Sleepy"], ["other", "Other"]];
  return `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px"><input class="field" id="journal-search" type="search" placeholder="Search titles and notes" value="${esc(data.journalQuery || "")}" style="flex:1;min-width:160px"><select class="field" id="journal-mood-filter" aria-label="Filter by mood" style="width:auto"><option value="all" ${moodFilter === "all" ? "selected" : ""}>All moods</option>${moods.slice(1).map(([id, label]) => `<option value="${id}" ${moodFilter === id ? "selected" : ""}>${label}</option>`).join("")}</select><button class="btn btn-sm" id="journal-export-json" type="button">Export JSON</button><button class="btn btn-sm" id="journal-export-csv" type="button">Export CSV</button></div>
    ${rows.length ? `<div class="list">${rows.map(({ item, index }) => `<article class="panel" style="padding:14px;margin:0 0 10px"><div style="display:flex;gap:12px;align-items:flex-start"><div class="row-main"><strong>${esc(item.title || "Untitled reading")}</strong><small class="muted" style="display:block">${new Date(item.ended).toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })} · ${item.minutes} min${item.completed ? " · timer completed" : ""}</small></div><button class="btn btn-sm" type="button" data-journal-delete="${index}">Delete</button></div><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px"><label class="muted" for="journal-mood-${index}">Mood</label><select class="field" id="journal-mood-${index}" data-journal-mood="${index}" style="width:auto">${moods.map(([id, label]) => `<option value="${id}" ${(item.mood || "") === id ? "selected" : ""}>${label}</option>`).join("")}</select><span class="muted" style="font-size:13px">Add a thought or mark a passage to revisit</span></div><textarea class="field" data-journal-note="${index}" rows="2" maxlength="1000" placeholder="A line about what stood out..." style="margin-top:8px">${esc(item.note || "")}</textarea><div style="display:flex;justify-content:flex-end;margin-top:7px"><button class="btn btn-sm btn-accent" type="button" data-journal-save="${index}">Save note</button></div></article>`).join("")}</div>${data.sessions.length > rows.length ? `<p class="muted" style="text-align:center">Showing ${rows.length} matching sessions. Refine your search to find older entries.</p>` : ""}` : `<p class="muted">${data.sessions.length ? "No sessions match those filters." : "Completed focus blocks will appear here. Every session counts, even a short one."}</p>`}`;
}

function downloadJournal(format, data) {
  const rows = [...data.sessions];
  const stamp = new Date().toISOString().slice(0, 10);
  let content, type, extension;
  if (format === "csv") {
    const quote = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    content = ["title,minutes,ended,mood,note", ...rows.map((item) => [item.title, item.minutes, item.ended, item.mood, item.note].map(quote).join(","))].join("\r\n");
    type = "text/csv;charset=utf-8"; extension = "csv";
  } else {
    content = JSON.stringify({ exportedAt: new Date().toISOString(), sessions: rows }, null, 2);
    type = "application/json"; extension = "json";
  }
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a"); link.href = url; link.download = `kitsune-reading-journal-${stamp}.${extension}`; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function renderPage() {
  const root = $("#view");
  const data = load();
  const s = sessionStats(data);
  const active = data.active || null;
  const remaining = active ? Math.max(0, Math.ceil((active.endsAt - Date.now()) / 1000)) : 0;
  const weekGoal = Math.max(60, (Number(data.weekGoal) || 300));
  const progress = Math.min(100, Math.round((s.weekMinutes / weekGoal) * 100));
  const dayKey = todayKey();
  root.innerHTML = `<div class="page-head"><div><p class="eyebrow">A small space for focused reading</p><h1 class="h1">Reading sessions</h1><p class="muted">Settle into a book, manga, or story and keep a gentle record of the time you gave it.</p></div></div>
    <section class="panel" aria-labelledby="session-intention-title" style="margin-bottom:14px"><div class="section-head"><div><h2 class="h2" id="session-intention-title">Today's reading intention</h2><p class="muted" style="margin:4px 0 0">A one-line plan for the kind of reading you want today.</p></div><span class="muted">${new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}</span></div><div style="display:flex;gap:8px;align-items:flex-start;flex-wrap:wrap"><input class="field" id="session-intention" maxlength="160" aria-label="Today's reading intention" placeholder="Read one chapter, revisit a favorite, or just begin…" value="${esc(data.intentions?.[dayKey] || "")}" style="flex:1;min-width:min(100%,260px)"><button class="btn btn-accent" id="session-intention-save" type="button">Save intention</button><button class="btn" id="session-intention-clear" type="button" ${data.intentions?.[dayKey] ? "" : "disabled"}>Clear</button></div><p class="muted" id="session-intention-status" aria-live="polite" style="min-height:1em;margin:8px 0 0;font-size:12px">${data.intentions?.[dayKey] ? "Saved on this device." : "Saved only on this device."}</p></section>
    ${activityBars(data.sessions)}
    <div class="grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:14px;align-items:start">
      <section class="panel" aria-labelledby="session-timer-title"><div class="section-head"><h2 class="h2" id="session-timer-title">Focus timer</h2><span class="pill">${active ? (active.paused ? "Paused" : "In progress") : "Ready when you are"}</span></div>
      <label class="muted" for="session-title">What are you reading?</label><input class="field" id="session-title" maxlength="90" placeholder="A title, chapter, or reading goal" value="${esc(active?.title || "")}" ${active ? "disabled" : ""}>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:14px 0" aria-label="Choose session length">${PRESETS.map((m) => `<button class="btn btn-sm" type="button" data-duration="${m}" aria-pressed="${Number(active?.minutes || data.duration || 25) === m}" ${active ? "disabled" : ""}>${m} min</button>`).join("")}<label class="muted" style="display:flex;align-items:center;gap:6px">Custom <input class="field" id="session-custom" type="number" min="5" max="180" step="5" value="${Number(data.duration) || 25}" style="width:82px" ${active ? "disabled" : ""}> min</label></div>
      <div id="session-clock" role="timer" aria-live="off" aria-label="${remaining ? `${Math.floor(remaining / 60)} minutes ${remaining % 60} seconds remaining` : "Timer ready"}" style="font:600 clamp(46px,10vw,74px)/1 var(--f-display);letter-spacing:.03em;text-align:center;padding:20px 0;color:var(--accent)">${clock(remaining || (Number(active?.minutes || data.duration || 25) * 60))}</div>
      <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap">${!active ? `<button class="btn btn-accent" id="session-start" type="button">Start reading</button>` : `${active.paused ? `<button class="btn btn-accent" id="session-resume" type="button">Resume</button>` : `<button class="btn" id="session-pause" type="button">Pause</button>`}<button class="btn" id="session-finish" type="button">Finish session</button><button class="btn btn-quiet" id="session-discard" type="button">Discard</button>`}</div>
      ${!active ? `<div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:12px"><span class="muted" style="font-size:12px;align-self:center">Already read offline?</span>${[15, 25, 45].map((m) => `<button class="btn btn-sm" type="button" data-quick-log="${m}">+ ${m} min</button>`).join("")}</div>` : ""}
      <p class="muted" style="text-align:center;font-size:13px;margin:14px 0 0">The timer keeps its place if you move to another page or reload.</p></section>
      <div><section class="panel"><div class="section-head"><h2 class="h2">Your reading rhythm</h2><span class="muted">Last 7 days</span></div><div style="display:flex;gap:24px;flex-wrap:wrap"><div><strong style="font-size:26px">${s.today}</strong><div class="muted">sessions today</div></div><div><strong style="font-size:26px">${s.todayMinutes}</strong><div class="muted">minutes today</div></div><div><strong style="font-size:26px">${s.weekMinutes}</strong><div class="muted">minutes this week</div></div><div><strong style="font-size:26px">${s.streak}</strong><div class="muted">day streak</div></div></div>${badgesHtml(data, s)}<div style="margin-top:18px"><div class="section-head" style="margin-bottom:6px"><strong>Weekly focus goal</strong><span class="mono">${s.weekMinutes} / ${weekGoal} min</span></div><div role="progressbar" aria-label="Weekly focus goal" aria-valuemin="0" aria-valuemax="${weekGoal}" aria-valuenow="${Math.min(s.weekMinutes, weekGoal)}" style="height:9px;border-radius:9px;background:var(--line);overflow:hidden"><div style="height:100%;width:${progress}%;background:var(--accent);border-radius:inherit;transition:width .2s"></div></div><label class="muted" style="display:flex;align-items:center;gap:8px;margin-top:10px;font-size:13px">Weekly target <input class="field" id="session-weekgoal" type="number" min="60" max="3000" step="30" value="${weekGoal}" style="width:105px"> minutes</label></div></section>
      <section class="panel"><div class="section-head"><h2 class="h2">Reading journal</h2><span class="muted">${data.sessions.length} saved</span></div>${journalHtml(data)}${data.sessions.length ? `<button class="btn btn-sm" id="session-clear" type="button" style="margin-top:12px">Clear session history</button>` : ""}</section></div></div>`;

  $("#session-intention-save", root)?.addEventListener("click", () => {
    const latest = load(); latest.intentions ||= {};
    const value = $("#session-intention", root).value.trim();
    if (value) latest.intentions[dayKey] = value; else delete latest.intentions[dayKey];
    for (const key of Object.keys(latest.intentions)) if (key !== dayKey && Date.now() - new Date(`${key}T12:00:00`).getTime() > 30 * 86400_000) delete latest.intentions[key];
    save(latest); $("#session-intention-status", root).textContent = value ? "Intention saved on this device." : "Intention cleared.";
    $("#session-intention-clear", root).disabled = !value; toast(value ? "Today's intention saved." : "Today's intention cleared.");
  });
  $("#session-intention-clear", root)?.addEventListener("click", () => { const latest = load(); if (latest.intentions) delete latest.intentions[dayKey]; save(latest); $("#session-intention", root).value = ""; $("#session-intention-status", root).textContent = "Intention cleared."; $("#session-intention-clear", root).disabled = true; toast("Today's intention cleared."); });
  root.querySelectorAll("[data-duration]").forEach((button) => button.addEventListener("click", () => {
    const minutes = Number(button.dataset.duration); const latest = load(); latest.duration = minutes; save(latest); renderPage();
  }));
  $("#session-custom", root)?.addEventListener("change", (event) => { const latest = load(); latest.duration = Math.max(5, Math.min(180, Number(event.target.value) || 25)); save(latest); event.target.value = latest.duration; renderPage(); });
  $("#session-weekgoal", root)?.addEventListener("change", (event) => { const latest = load(); latest.weekGoal = Math.max(60, Math.min(3000, Number(event.target.value) || 300)); save(latest); renderPage(); });
  $("#session-start", root)?.addEventListener("click", () => {
    const latest = load(); const minutes = Math.max(5, Math.min(180, Number(latest.duration) || 25));
    latest.active = { title: $("#session-title", root).value.trim(), minutes, startedAt: Date.now(), endsAt: Date.now() + minutes * 60_000, paused: false };
    save(latest); beginTicker(); renderPage();
  });
  root.querySelectorAll("[data-quick-log]").forEach((btn) => btn.addEventListener("click", () => {
    const minutes = Number(btn.dataset.quickLog);
    const latest = load();
    const title = $("#session-title", root)?.value.trim() || "Offline reading";
    latest.sessions.unshift({ title, minutes, ended: new Date().toISOString(), completed: true });
    save(latest); renderPage(); toast(`Logged ${minutes} min for “${title}”.`);
  }));
  $("#session-pause", root)?.addEventListener("click", () => { const latest = load(); latest.active.remaining = Math.max(0, latest.active.endsAt - Date.now()); latest.active.paused = true; save(latest); stopTicker(); renderPage(); });
  $("#session-resume", root)?.addEventListener("click", () => { const latest = load(); latest.active.endsAt = Date.now() + latest.active.remaining; latest.active.paused = false; delete latest.active.remaining; save(latest); beginTicker(); renderPage(); });
  $("#session-finish", root)?.addEventListener("click", () => completeSession(false));
  $("#session-discard", root)?.addEventListener("click", () => { const latest = load(); delete latest.active; save(latest); stopTicker(); renderPage(); toast("Session discarded."); });
  $("#session-clear", root)?.addEventListener("click", () => { const latest = load(); latest.sessions = []; save(latest); renderPage(); toast("Session history cleared."); });
  $("#journal-search", root)?.addEventListener("input", (event) => { const input = event.target; const start = input.selectionStart, end = input.selectionEnd; const latest = load(); latest.journalQuery = input.value; save(latest); renderPage(); const replacement = $("#journal-search", root); replacement?.focus(); replacement?.setSelectionRange(start, end); });
  $("#journal-mood-filter", root)?.addEventListener("change", (event) => { const latest = load(); latest.moodFilter = event.target.value; save(latest); renderPage(); });
  $("#journal-export-json", root)?.addEventListener("click", () => downloadJournal("json", load()));
  $("#journal-export-csv", root)?.addEventListener("click", () => downloadJournal("csv", load()));
  root.querySelectorAll("[data-journal-save]").forEach((button) => button.addEventListener("click", () => {
    const index = Number(button.dataset.journalSave); const latest = load(); const item = latest.sessions[index]; if (!item) return;
    item.note = $(`[data-journal-note="${index}"]`, root)?.value || "";
    item.mood = $(`[data-journal-mood="${index}"]`, root)?.value || "";
    save(latest); toast("Journal note saved.");
  }));
  root.querySelectorAll("[data-journal-delete]").forEach((button) => button.addEventListener("click", () => {
    const latest = load(); const [removed] = latest.sessions.splice(Number(button.dataset.journalDelete), 1);
    if (removed) { save(latest); renderPage(); toast("Journal entry removed."); }
  }));
}

function completeSession(timerEnded) {
  const data = load(); if (!data.active) return;
  const active = data.active;
  const elapsed = active.paused ? active.minutes * 60_000 - active.remaining : Date.now() - active.startedAt;
  const minutes = Math.max(1, Math.min(active.minutes, Math.round(elapsed / 60_000)));
  data.sessions.unshift({ title: active.title, minutes, ended: new Date().toISOString(), completed: timerEnded, mood: "", note: "" });
  data.sessions = data.sessions.slice(0, 100); delete data.active; save(data); stopTicker(); renderPage();
  toast(timerEnded ? "Focus block complete. Nicely done." : `${durationLabel(minutes)} saved to your reading rhythm.`);
}
function beginTicker() {
  stopTicker(); tickHandle = setInterval(() => {
    const active = load().active; if (!active || active.paused) { stopTicker(); return; }
    const left = Math.max(0, Math.ceil((active.endsAt - Date.now()) / 1000));
    const clockEl = $("#session-clock"); if (clockEl) { clockEl.textContent = clock(left); clockEl.setAttribute("aria-label", `${Math.floor(left / 60)} minutes ${left % 60} seconds remaining`); }
    if (left === 0) completeSession(true);
  }, 1000);
}
function stopTicker() { if (tickHandle) clearInterval(tickHandle); tickHandle = null; }

export async function render() {
  setCrumbs([["Reading sessions", "sessions"]]);
  renderPage();
  if (load().active && !load().active.paused) beginTicker();
  return () => stopTicker();
}
