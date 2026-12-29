// Feeds: follow sites, blogs, webcomics, podcasts' show notes and news in one place. RSS, Atom and JSON Feed, folders,
// unread and starred, OPML import and export, full-article loading, keyword rules, reader typography, reading aloud.
// Everything is kept on this device.
import { $, $$, esc, icon, toast, modal, plural, menu, uid } from "../util.js";
import { saveItem, kvGet, kvSet } from "../store.js";
import { setCrumbs } from "../main.js";
import * as F from "../feedlib.js";
import * as Alerts from "../alerts.js";

const S = {
  subs: [], items: {}, read: new Set(), stars: {}, notes: {}, mediaPos: {},
  rules: { mute: [], highlight: [] },
  prefs: { font: "serif", size: 17, width: "medium", density: "comfortable", sort: "newest", theme: "auto", hideEmptyFeeds: false, refreshMinutes: 30, markOnOpen: true },
  spaces: [], alerts: [], inbox: [], missions: [], alertsPriv: { paused: false, respectIncognito: true },
  view: "all", q: "", sideQ: "", tag: "", lenFilter: "", timeFilter: "", starterCat: "All", open: null,
  busy: false, errors: {}, collapsed: new Set(), full: {},
  unreadOnly: false, starredOnly: false, showPrefs: false, showNote: false, showFind: false, findQ: "", findIdx: 0, focus: false, speaking: false, speechPaused: false, speechRate: 1, mutedFiltered: 0,
  savedSearches: [], mediaQueue: [], scrollPos: {},
};
let root = null, keyHandler = null;

const ago = (t) => {
  if (!t) return "";
  const s = (Date.now() - t) / 1000;
  if (s < 90) return "now";
  if (s < 3600) return Math.round(s / 60) + "m";
  if (s < 86400) return Math.round(s / 3600) + "h";
  if (s < 86400 * 30) return Math.round(s / 86400) + "d";
  return new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" });
};
const dateGroup = (t) => {
  if (!t) return "Earlier";
  const now = new Date(), startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (t >= startToday) return "Today";
  if (t >= startToday - 864e5) return "Yesterday";
  if (t >= startToday - 6 * 864e5) return "This week";
  return "Earlier";
};
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
const subOf = (id) => S.subs.find((s) => s.id === id);
const wordsOf = (html) => F.snippet(html || "", 1e6).split(/\s+/).filter(Boolean).length;
const minsOf = (html) => { const w = wordsOf(html); return w ? Math.max(1, Math.round(w / 200)) : 0; };
const matchWords = (i, words) => {
  if (!words?.length) return false;
  const hay = (i.title + " " + F.snippet(i.html, 300) + " " + (i.tags || []).join(" ")).toLowerCase();
  return words.some((w) => w && hay.includes(w.toLowerCase()));
};

function all() { return S.subs.flatMap((s) => (S.items[s.id] || []).map((i) => ({ ...i, feed: s.id }))); }
function allWithStarred() { return all().concat(Object.values(S.stars)); }

function list(keepRead = false) {
  let l;
  const v = S.view;
  if (v === "starred") l = Object.values(S.stars);
  else if (v === "notes") { const ids = new Set(Object.keys(S.notes).filter((k) => S.notes[k]?.trim())); l = allWithStarred().filter((i) => ids.has(i.id)); }
  else if (v === "history") l = all().filter((i) => S.read.has(i.id));
  else if (v === "media") l = all().filter((i) => i.media?.url);
  else if (v === "alerts") l = [];
  else if (v.startsWith("sp:")) {
    const sp = S.spaces.find((x) => x.id === v.slice(3));
    l = Alerts.filterItemsForSpace(sp, all(), S.subs, S.read, minsOf);
  }
  else if (v.startsWith("f:")) l = (S.items[v.slice(2)] || []).map((i) => ({ ...i, feed: v.slice(2) }));
  else if (v.startsWith("d:")) { const ids = S.subs.filter((s) => s.folder === v.slice(2)).map((s) => s.id); l = all().filter((i) => ids.includes(i.feed)); }
  else l = all();

  if (v === "unread") l = l.filter((i) => !S.read.has(i.id));
  if (v === "today") l = l.filter((i) => Date.now() - i.date < 864e5);

  if (v !== "starred" && v !== "history" && S.rules.mute?.length) {
    const before = l.length;
    l = l.filter((i) => !matchWords(i, S.rules.mute));
    if (!keepRead) S.mutedFiltered = before - l.length;
  } else if (!keepRead) {
    S.mutedFiltered = 0;
  }

  if (S.tag) { const tg = S.tag.toLowerCase(); l = l.filter((i) => (i.tags || []).some((t) => t.toLowerCase() === tg)); }
  if (S.lenFilter) {
    l = l.filter((i) => {
      const m = minsOf(i.html);
      if (S.lenFilter === "quick") return m <= 3;
      if (S.lenFilter === "medium") return m >= 4 && m <= 8;
      if (S.lenFilter === "long") return m >= 9;
      return true;
    });
  }
  if (S.timeFilter) {
    const ms = S.timeFilter === "24h" ? 864e5 : S.timeFilter === "7d" ? 7 * 864e5 : 30 * 864e5;
    l = l.filter((i) => i.date && Date.now() - i.date <= ms);
  }
  if (S.q) {
    const q = S.q.toLowerCase();
    l = l.filter((i) => (i.title + " " + F.snippet(i.html, 400) + " " + (i.tags || []).join(" ") + " " + (subOf(i.feed)?.title || i.feedTitle || "")).toLowerCase().includes(q));
  }
  if (S.unreadOnly && !keepRead && v !== "unread" && v !== "history") l = l.filter((i) => !S.read.has(i.id));
  if (S.starredOnly && v !== "starred") l = l.filter((i) => S.stars[i.id]);

  const sort = S.prefs.sort || "newest";
  l = [...l].sort((a, b) => {
    if (sort === "oldest") return a.date - b.date;
    if (sort === "shortest") return (minsOf(a.html) - minsOf(b.html)) || (b.date - a.date);
    if (sort === "longest") return (minsOf(b.html) - minsOf(a.html)) || (b.date - a.date);
    if (sort === "unread") return (S.read.has(a.id) ? 1 : 0) - (S.read.has(b.id) ? 1 : 0) || (b.date - a.date);
    return b.date - a.date;
  });
  return l.slice(0, 400);
}

const unreadOf = (ids) => ids.reduce((n, id) => n + (S.items[id] || []).filter((i) => !S.read.has(i.id)).length, 0);
const stopSpeech = () => { if (typeof speechSynthesis !== "undefined" && speechSynthesis.speaking) speechSynthesis.cancel(); S.speaking = false; S.speechPaused = false; };
function markReadWithUndo(items, msgLabel = "") {
  const changed = items.filter((i) => !S.read.has(i.id)).map((i) => i.id);
  if (!changed.length) return toast("Nothing unread to mark.");
  changed.forEach((id) => S.read.add(id));
  F.setRead(S.read);
  draw();
  toast(msgLabel || `Marked ${plural(changed.length, "article")} read.`, {
    action: "Undo",
    onAction: () => { changed.forEach((id) => S.read.delete(id)); F.setRead(S.read); draw(); },
  });
}

export async function render(view, _n, params = []) {
  setCrumbs([["Feeds", "feeds"]]);
  root = view;
  [S.subs, S.items, S.read, S.stars, S.notes, S.mediaPos, S.unreadOnly, S.savedSearches, S.rules, S.prefs, S.spaces, S.alerts, S.inbox, S.missions, S.alertsPriv] = await Promise.all([
    F.getSubs(), F.getItems(), F.getRead(), F.getStars(), F.getNotes(), F.getMediaPos(), kvGet("feedUnreadOnly", false), kvGet("feedSavedSearches", []), F.getRules(), F.getReaderPrefs(),
    Alerts.getSpaces(), Alerts.getAlerts(), Alerts.getInbox(), Alerts.getMissions(), Alerts.getAlertsPrivacy(),
  ]);
  if (params[0] === "alerts") S.view = "alerts";
  else if (params[0] === "sp" && params[1]) S.view = "sp:" + params[1];
  else if (params[0] === "add" && params[1]) S.pendingAdd = params[1];
  draw();
  if (S.pendingAdd) { const u = S.pendingAdd; S.pendingAdd = null; addFeed(u); }
  const stale = S.subs.filter((s) => !s.paused && (!s.checked || Date.now() - s.checked > 15 * 60_000));
  if (stale.length) refresh(stale);
  bindKeys();
}

function sortedSubs(subs) {
  const byUnread = S.prefs.sidebarSort === "unread";
  return [...subs].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (byUnread ? unreadOf([b.id]) - unreadOf([a.id]) : 0) || a.title.localeCompare(b.title));
}

function draw() {
  const unmutedIds = S.subs.filter((s) => !s.muted).map((s) => s.id);
  const total = unreadOf(unmutedIds);
  const todayCount = all().filter((i) => Date.now() - i.date < 864e5).length;
  const mediaCount = all().filter((i) => i.media?.url).length;
  const alertUnread = S.inbox.filter((a) => !a.read).length;
  const folders = [...new Set(S.subs.map((s) => s.folder).filter(Boolean))].sort();
  const row = (v, label, n, extra = "") => `<button type="button" class="fd-nav ${S.view === v ? "on" : ""}" data-v="${esc(v)}" ${extra}><span>${esc(label)}</span>${n ? `<b>${n}</b>` : ""}</button>`;
  const sq = S.sideQ.trim().toLowerCase();
  const feedVisible = (s) => (!S.prefs.hideEmptyFeeds || unreadOf([s.id]) > 0 || S.view === "f:" + s.id) && (!sq || (s.title + " " + (s.folder || "")).toLowerCase().includes(sq));
  const feedRow = (s) => {
    if (!feedVisible(s)) return "";
    const un = unreadOf([s.id]);
    const err = S.errors[s.id];
    const ch = esc((s.title || "?").trim()[0]?.toUpperCase() || "?");
    const ico = s.icon ? `<img class="fd-ico" src="${esc(s.icon)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML='<span class=\\'fd-ico-ch\\'>${ch}</span>'">` : `<span class="fd-ico-ch">${ch}</span>`;
    return `<button type="button" class="fd-nav fd-sub ${S.view === "f:" + s.id ? "on" : ""} ${s.muted ? "fd-muted" : ""}" data-v="f:${s.id}" data-sub="${s.id}" title="${esc(err ? "Error: " + err : s.title)}">
      <span class="fd-sub-lbl">${ico}${s.pinned ? "📌 " : ""}${err ? "⚠ " : ""}${s.muted ? "🔇 " : ""}${s.paused ? "⏸ " : ""}${esc(s.title)}</span>
      ${un ? `<b class="fd-mk" data-mark="${s.id}" title="Mark all as read">${un} ✓</b>` : ""}
    </button>`;
  };
  const spaceRow = (sp) => {
    const items = Alerts.filterItemsForSpace(sp, all(), S.subs, S.read, minsOf);
    const un = items.filter((i) => !S.read.has(i.id)).length;
    return `<div class="fd-sp-row"><button type="button" class="fd-nav ${S.view === "sp:" + sp.id ? "on" : ""}" data-v="sp:${esc(sp.id)}" title="${esc(sp.description || sp.name)}"><span>${esc(sp.icon || "✦")} ${esc(sp.name)}</span>${un ? `<b>${un}</b>` : ""}</button><button type="button" class="fd-sp-edit" data-spedit="${esc(sp.id)}" aria-label="Edit ${esc(sp.name)}" title="Edit Space">✎</button></div>`;
  };
  root.innerHTML = `<div class="fd ${S.open ? "fd-reading" : ""} ${S.focus && S.open ? "fd-focus" : ""}">
    <aside class="fd-side" aria-label="Feeds">
      <div class="fd-actions"><button class="btn btn-accent btn-sm" type="button" data-a="add">${icon("plus")}Add feed</button><button class="icon-btn" type="button" data-a="briefing" title="Private Briefing">✦</button><button class="icon-btn ${S.prefs.hideEmptyFeeds ? "on" : ""}" type="button" data-a="hideEmpty" aria-pressed="${!!S.prefs.hideEmptyFeeds}" title="${S.prefs.hideEmptyFeeds ? "Showing unread feeds only" : "Hide feeds with 0 unread"}">◉</button><button class="icon-btn" type="button" data-a="refresh" aria-label="Refresh all" title="Refresh all (R)">↻</button><button class="icon-btn" type="button" data-a="more" aria-label="More">⋯</button></div>
      ${row("all", "All articles", total)}
      ${row("unread", "Unread", total)}
      ${row("today", "Today", todayCount)}
      ${row("alerts", S.alertsPriv?.paused ? "Quiet Alerts (Paused)" : "Quiet Alerts", alertUnread)}
      ${row("media", "Media & Podcasts", mediaCount)}
      ${row("starred", "Starred", Object.keys(S.stars).length)}
      ${row("notes", "With notes", Object.values(S.notes).filter((n) => n?.trim()).length)}
      ${row("history", "Recently read", 0)}
      <div class="fd-sec-hd"><span>Spaces</span><button type="button" class="fd-sec-add" data-a="newSpace" title="New Custom Space">+</button></div>
      ${S.spaces.length ? S.spaces.map(spaceRow).join("") : `<button type="button" class="fd-nav fd-muted" data-a="newSpace"><span>+ Create a Space…</span></button>`}
      ${S.subs.length >= 6 ? `<input class="field fd-sideq" id="fd-sideq" type="search" placeholder="Filter feeds…" value="${esc(S.sideQ)}" aria-label="Filter feeds">` : ""}
      ${folders.map((f) => {
        const fIds = S.subs.filter((s) => s.folder === f).map((s) => s.id);
        const fUn = unreadOf(fIds);
        return `<div class="fd-folder">
          <div class="fd-fh-wrap ${S.view === "d:" + f ? "on" : ""}" data-folder="${esc(f)}">
            <button type="button" class="fd-fh-tog" data-fold="${esc(f)}" aria-label="${S.collapsed.has(f) ? "Expand" : "Collapse"} ${esc(f)}">${S.collapsed.has(f) ? "▸" : "▾"}</button>
            <button type="button" class="fd-fh" data-v="d:${esc(f)}"><span>${esc(f)}</span>${fUn ? `<b class="fd-mk" data-markfolder="${esc(f)}" title="Mark folder as read">${fUn} ✓</b>` : ""}</button>
          </div>
          ${S.collapsed.has(f) ? "" : sortedSubs(S.subs.filter((s) => s.folder === f)).map(feedRow).join("")}
        </div>`;
      }).join("")}
      ${sortedSubs(S.subs.filter((s) => !s.folder)).map(feedRow).join("")}
      ${Object.keys(S.errors).length ? `<button type="button" class="fd-nav fd-muted" data-a="stats" style="margin-top:auto;color:#ff8a8a"><span>⚠ ${plural(Object.keys(S.errors).length, "feed error")}</span></button>` : ""}
    </aside>
    <section class="fd-list" aria-label="Articles">${S.subs.length || S.view === "alerts" ? `<form class="fd-search" id="fd-sf"><div class="fd-search-row"><input class="field" id="fd-q" type="search" placeholder="Search articles ( / )" value="${esc(S.q)}" aria-label="Search articles">${S.q || S.tag ? `<button class="icon-btn" type="button" data-a="clearFilter" title="Clear search & tag">✕</button>` : ""}</div></form><div class="chips fd-tools" id="fd-tools"></div><div id="fd-items"></div>` : welcome()}</section>
    <article class="fd-read" id="fd-read" aria-label="Article"></article></div>`;
  if (location.hash.startsWith("#feeds")) document.title = total ? `(${total}) Feeds · Kitsune` : "Feeds · Kitsune";
  fillList(); fillReader(); wire();
}

function starterCats() { return ["All", ...new Set(F.STARTERS.map(([, , c]) => c))]; }
function renderStarterGrid(cat, filterMissing = false) {
  const list = F.STARTERS.filter(([, u, c]) => (cat === "All" || c === cat) && (!filterMissing || !S.subs.some((s) => s.url === u)));
  if (!list.length) return `<p class="muted">You already follow everything in ${esc(cat)}.</p>`;
  return list.map(([n, u, f]) => {
    const has = S.subs.some((s) => s.url === u);
    return `<button class="chip" type="button" data-start="${esc(u)}" data-folder="${esc(f)}" ${has ? "disabled" : ""}>${has ? "✓ " : "+ "}${esc(n)}</button>`;
  }).join("");
}

function welcome() {
  const cats = starterCats();
  return `<div class="fd-welcome">
    <h2>Follow what you like</h2>
    <p class="muted">Add a site's address and Kitsune finds its feed (RSS, Atom, or JSON Feed). New articles show up here, with no account and no algorithm. Your list stays on this device.</p>
    <div class="chips" style="margin:12px 0">${cats.map((c) => `<button class="chip ${S.starterCat === c ? "on" : ""}" type="button" data-scat="${esc(c)}">${esc(c)}</button>`).join("")}</div>
    <div class="fd-starters" id="fd-wstarters">${renderStarterGrid(S.starterCat)}</div>
    <p style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-accent" type="button" data-a="add">Add by address</button> <button class="btn" type="button" data-a="import">Import OPML</button>${S.starterCat !== "All" ? ` <button class="btn" type="button" data-a="welcomePack">Subscribe to ${esc(S.starterCat)} pack</button>` : ""}</p>
  </div>`;
}

function fillAlertsCenter(box, tools) {
  const unread = S.inbox.filter((a) => !a.read).length;
  if (tools) {
    tools.innerHTML = `<button class="btn btn-accent btn-sm" type="button" data-a="newAlert">${icon("plus")}New alert</button>`
      + `<button class="btn btn-sm" type="button" data-a="agent" title="Plan and run multi-step local workflows">✦ Agent</button>`
      + `<button class="btn btn-sm" type="button" data-a="shelfAlert" title="Watch your library's manga series in feeds">📚 Shelf radar</button>`
      + `<button class="btn btn-sm" type="button" data-a="runAlerts">↻ Check now</button>`
      + `<button class="chip ${S.alertsPriv?.paused ? "on" : ""}" type="button" data-a="togglePauseAlerts">${S.alertsPriv?.paused ? "▶ Resume alerts" : "⏸ Pause alerts"}</button>`
      + `<button class="chip ${S.alertsPriv?.quietHours ? "on" : ""}" type="button" data-a="alertsPriv">🔒 Privacy &amp; Quiet Hours</button>`
      + (unread ? `<button class="chip" type="button" data-a="markInboxRead">✓ Mark all read</button>` : "")
      + (S.inbox.length ? `<button class="chip" type="button" data-a="exportInboxMd">Export MD</button><button class="chip" type="button" data-a="clearInbox">Clear history</button>` : "")
      + `<button class="chip" type="button" data-a="exportAlerts">Export</button>`
      + `<button class="chip" type="button" data-a="importAlerts">Import</button>`
      + `<button class="chip" type="button" data-a="scoutLog">Scout log</button>`;
  }
  const privPill = `<div class="fd-privacy-pill"><span>🔒 100% On-Device · Deterministic Evidence · Zero Cloud Profiling${S.alertsPriv?.paused ? " · <strong>Paused</strong>" : ""}</span></div>`;
  const q = S.q.trim().toLowerCase();
  const matchQ = (txt) => !q || String(txt || "").toLowerCase().includes(q);
  const inboxList = S.inbox.filter((a) => matchQ(`${a.title} ${a.evidence} ${a.summary} ${a.ruleName}`));
  const inboxHtml = inboxList.length
    ? inboxList.map((a) => `<div class="fd-alert-card ${a.read ? "read" : ""}">
        <div class="fd-alert-top"><strong>${esc(a.title)}</strong><small>${ago(a.at)}</small></div>
        <div class="fd-evidence">${esc(a.evidence)}</div>
        ${a.summary ? `<p class="fd-alert-sum">${esc(a.summary)}</p>` : ""}
        <div class="fd-alert-acts">
          ${a.itemId || a.url ? `<button type="button" class="btn btn-sm" data-al-open="${esc(a.id)}">Open</button>` : ""}
          ${!a.read ? `<button type="button" class="btn btn-sm" data-al-read="${esc(a.id)}">Mark read</button>` : ""}
          <span class="muted" style="font-size:12px;margin-left:auto">${esc(a.ruleName)}</span>
        </div>
      </div>`).join("")
    : `<p class="muted" style="padding:12px">No alerts triggered yet. Quiet alerts stay silent until a condition matches or changes.</p>`;

  const noisy = Alerts.detectNoisyRules(S.inbox);
  const health = Alerts.detectStaleFeeds(S.subs, S.items, S.errors);
  const rulesHtml = S.alerts.length
    ? S.alerts.map((r) => `<div class="fd-rule-row">
        <label class="us-sw"><input type="checkbox" data-ar-on="${esc(r.id)}" ${r.enabled ? "checked" : ""}><i></i></label>
        <div class="fd-rule-main">
          <strong>${esc(r.name)}${r.snoozeUntil && Date.now() < r.snoozeUntil ? ` <span class="muted" style="font-weight:400">(snoozed)</span>` : ""}${noisy[r.id] ? ` <span style="color:#ffb64d;font-size:12px;font-weight:500">⚠ Noisy (${noisy[r.id]} in 24h)</span>` : ""}</strong>
          <small>${esc(Alerts.ALERT_KINDS[r.kind]?.name || r.kind)}${r.lastRun ? ` · ${ago(r.lastRun)} ago` : ""}${r.lastLog ? ` · ${esc(r.lastLog)}` : ""}</small>
        </div>
        <div class="fd-rule-acts">
          <button type="button" class="btn btn-sm" data-ar-run="${esc(r.id)}">Run</button>
          <button type="button" class="btn btn-sm" data-ar-snooze="${esc(r.id)}">${r.snoozeUntil && Date.now() < r.snoozeUntil ? "Unsnooze" : "Snooze 24h"}</button>
          <button type="button" class="btn btn-sm" data-ar-edit="${esc(r.id)}">Edit</button>
          <button type="button" class="icon-btn" data-ar-del="${esc(r.id)}" aria-label="Delete alert">${icon("trash")}</button>
        </div>
      </div>`).join("")
    : `<div style="padding:12px;display:grid;gap:8px">
        <p class="muted" style="margin:0">No custom alert rules yet. Start with one of these 100% local watchers:</p>
        <div class="chips"><button type="button" class="chip" data-a="newAlert">+ Topic / Keyword Alert</button><button type="button" class="chip" data-a="shelfAlert">📚 Shelf Release Radar</button><button type="button" class="chip" data-a="agent">✦ Run Local Agent</button></div>
      </div>`;

  const healthHtml = (health.failing.length || health.dormant.length)
    ? `<div class="fd-group" style="margin-top:8px">Autonomous Feed Health</div><div style="padding:10px 12px;font-size:12.5px;display:grid;gap:6px">
        ${health.failing.map((f) => `<div style="display:flex;align-items:center;gap:8px;justify-content:space-between"><span>⚠ <strong>${esc(f.title)}</strong>: ${esc(f.error)}</span><span style="display:flex;gap:4px;flex:none"><button type="button" class="btn btn-sm" data-fh-retry="${esc(f.id)}">Retry</button><button type="button" class="btn btn-sm" data-fh-mute="${esc(f.id)}">Mute</button></span></div>`).join("")}
        ${health.dormant.map((f) => `<div style="display:flex;align-items:center;gap:8px;justify-content:space-between"><span class="muted">💤 <strong>${esc(f.title)}</strong>: no posts in 45+ days</span><button type="button" class="btn btn-sm" data-fh-mute="${esc(f.id)}">Mute</button></div>`).join("")}
      </div>`
    : "";

  const missionsHtml = S.missions.length
    ? `<div class="fd-group" style="margin-top:8px">Autonomous Missions (${S.missions.length})</div>` + S.missions.map((ms) => `<div class="fd-rule-row">
        <label class="us-sw"><input type="checkbox" data-ms-on="${esc(ms.id)}" ${ms.enabled ? "checked" : ""}><i></i></label>
        <div class="fd-rule-main"><strong>${esc(ms.goal)}</strong><small>${ms.lastRun ? `${ago(ms.lastRun)} ago` : "Not run yet"}${ms.lastLog ? ` · ${esc(ms.lastLog)}` : ""}</small></div>
        <div class="fd-rule-acts"><select class="fd-sel" data-ms-every="${esc(ms.id)}" aria-label="Interval" style="max-width:74px">${[[60, "1h"], [360, "6h"], [720, "12h"], [1440, "24h"]].map(([m, lbl]) => `<option value="${m}" ${(ms.everyMins || 360) === m ? "selected" : ""}>${lbl}</option>`).join("")}</select><button type="button" class="btn btn-sm" data-ms-run="${esc(ms.id)}">Run</button><button type="button" class="icon-btn" data-ms-del="${esc(ms.id)}" aria-label="Delete mission">${icon("trash")}</button></div>
      </div>`).join("")
    : "";

  box.innerHTML = `${privPill}<div class="fd-group">Triggered Alerts (${unread} unread)</div>${inboxHtml}<div class="fd-group" style="margin-top:8px">Custom Alert Rules (${S.alerts.length})</div>${rulesHtml}${missionsHtml}${healthHtml}`;
}

function fillList() {
  const box = $("#fd-items", root); if (!box) return;
  const tools = $("#fd-tools", root);
  if (S.view === "alerts") return fillAlertsCenter(box, tools);
  const l = list(), raw = list(true), un = raw.filter((i) => !S.read.has(i.id)).length;
  const compact = S.prefs.density === "compact";
  const allTags = [...new Set(raw.flatMap((i) => i.tags || []))].slice(0, 30);

  if (tools) {
    const sp = S.view.startsWith("sp:") ? S.spaces.find((x) => x.id === S.view.slice(3)) : null;
    const spAlert = sp ? S.alerts.find((a) => a.spaceId === sp.id) : null;
    const curFeed = S.view.startsWith("f:") ? subOf(S.view.slice(2)) : null;
    const qClean = S.q.trim();
    const canSaveQ = qClean && !S.savedSearches.some((x) => x.toLowerCase() === qClean.toLowerCase());
    const unMins = raw.filter((i) => !S.read.has(i.id)).reduce((acc, i) => acc + minsOf(i.html), 0);
    tools.innerHTML = (sp ? `<div class="fd-space-hd"><span><strong>${esc(sp.icon || "✦")} ${esc(sp.name)}</strong>${sp.description ? ` · <span class="muted">${esc(sp.description)}</span>` : ""}</span><span style="display:flex;gap:6px">${!spAlert && sp.include?.length ? `<button type="button" class="btn btn-sm" data-spalert="${esc(sp.id)}">+ Quiet Alert</button>` : ""}<button type="button" class="btn btn-sm" data-spedit="${esc(sp.id)}">Edit Space</button></span></div>` : "")
      + (curFeed ? `<div class="fd-space-hd"><span><strong>${esc(curFeed.title)}</strong>${(curFeed.note || curFeed.description) ? ` · <span class="muted">${esc((curFeed.note || curFeed.description).slice(0, 90))}</span>` : ""}</span><span style="display:flex;gap:6px">${curFeed.site ? `<button type="button" class="btn btn-sm" data-a="visitFeed">Site</button>` : ""}<button type="button" class="btn btn-sm" data-a="refreshFeed">↻</button><button type="button" class="btn btn-sm" data-a="editFeed">Edit</button></span></div>` : "")
      + `<button class="chip ${S.unreadOnly ? "on" : ""}" type="button" data-a="unreadOnly" aria-pressed="${!!S.unreadOnly}">${S.unreadOnly ? "●" : "○"} Unread</button>`
      + (S.view !== "starred" ? `<button class="chip ${S.starredOnly ? "on" : ""}" type="button" data-a="starredOnly" aria-pressed="${!!S.starredOnly}" title="Show only starred articles in this view">★</button>` : "")
      + `<span class="chip" style="cursor:default">${un} of ${raw.length}${unMins ? ` (~${unMins} min)` : ""}</span>`
      + (un > 0 ? `<button class="chip" type="button" data-a="markViewRead" title="Mark visible unread articles as read">✓ Mark read</button>` : "")
      + (un > 1 ? `<button class="chip" type="button" data-a="randomUnread" title="Open a random unread article (X)">🎲</button>` : "")
      + `<select class="fd-sel" data-a="sort" aria-label="Sort articles">${[["newest", "Newest"], ["oldest", "Oldest"], ["unread", "Unread first"], ["shortest", "Shortest"], ["longest", "Longest"]].map(([k, lbl]) => `<option value="${k}" ${S.prefs.sort === k ? "selected" : ""}>${lbl}</option>`).join("")}</select>`
      + `<select class="fd-sel" data-a="pickLen" aria-label="Filter by reading length">${[["", "Any length"], ["quick", "Quick (≤3m)"], ["medium", "Medium (4–8m)"], ["long", "Long (9m+)"]].map(([k, lbl]) => `<option value="${k}" ${S.lenFilter === k ? "selected" : ""}>${lbl}</option>`).join("")}</select>`
      + `<select class="fd-sel" data-a="pickTime" aria-label="Filter by timeframe">${[["", "Any time"], ["24h", "Last 24h"], ["7d", "Last 7d"], ["30d", "Last 30d"]].map(([k, lbl]) => `<option value="${k}" ${S.timeFilter === k ? "selected" : ""}>${lbl}</option>`).join("")}</select>`
      + `<button class="chip ${compact ? "on" : ""}" type="button" data-a="density" title="Toggle compact or card density">${compact ? "Compact" : "Cards"}</button>`
      + (S.tag ? `<button class="chip on" type="button" data-tag="">#${esc(S.tag)} ✕</button>` : (allTags.length ? `<select class="fd-sel" data-a="pickTag" aria-label="Filter by tag"><option value="">Tag…</option>${allTags.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join("")}</select>` : ""))
      + (canSaveQ ? `<button class="chip" type="button" data-a="saveSearch" title="Pin this search">★ Save “${esc(qClean)}”</button>` : "")
      + S.savedSearches.map((sq, idx) => `<span class="chip ${S.q === sq ? "on" : ""}"><button type="button" class="fd-x" data-sq="${esc(sq)}">${esc(sq)}</button><button type="button" class="fd-x" data-sqdel="${idx}" aria-label="Remove saved search">×</button></span>`).join("")
      + (S.mutedFiltered ? `<span class="chip" style="cursor:default;opacity:.75" title="Hidden by mute rules">${S.mutedFiltered} muted</span>` : "");
  }

  if (!l.length) {
    const hasFilter = S.q || S.tag || S.lenFilter || S.timeFilter || S.unreadOnly || S.starredOnly;
    box.innerHTML = `<div class="muted" style="padding:16px"><p style="margin:0 0 8px">${S.view === "unread" ? "You’re all caught up." : S.view === "starred" ? "Star an article to keep it here." : S.view === "notes" ? "Add a note to an article to keep it here." : S.view === "media" ? "No audio or video episodes in your feeds yet." : S.view === "history" ? "Articles you read will appear here." : hasFilter ? "Nothing matches those filters." : "Nothing here yet."}</p>${hasFilter ? `<button type="button" class="btn btn-sm" data-a="clearFilter">Clear filters</button>` : ""}</div>`;
    return;
  }

  const spCur = S.view.startsWith("sp:") ? S.spaces.find((x) => x.id === S.view.slice(3)) : null;
  const qStr = S.q.trim();
  const hlTitle = (str) => {
    const s = String(str || "");
    if (!qStr) return esc(s);
    const re = new RegExp(qStr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    let out = "", last = 0, m;
    while ((m = re.exec(s))) { out += esc(s.slice(last, m.index)) + `<mark class="fd-find-hit">${esc(m[0])}</mark>`; last = m.index + m[0].length; }
    return out + esc(s.slice(last));
  };
  const groupDates = S.prefs.sort === "newest" || S.prefs.sort === "oldest";
  let lastGrp = "";
  box.innerHTML = l.map((i) => {
    const grp = groupDates ? dateGroup(i.date) : "";
    const grpHtml = grp && grp !== lastGrp ? ((lastGrp = grp), `<div class="fd-group">${esc(grp)}</div>`) : "";
    const m = minsOf(i.html);
    const hl = matchWords(i, S.rules.highlight);
    const spWhy = spCur?.include?.length ? Alerts.matchToken(`${i.title || ""} ${F.snippet(i.html || "", 400)} ${(i.tags || []).join(" ")}`, spCur.include) : "";
    const mediaTag = i.media?.url ? (/^video/.test(i.media.type) ? " · 🎬" : " · 🎧") : "";
    const noteTag = S.notes[i.id]?.trim() ? " · 📝" : "";
    return `${grpHtml}<button type="button" class="fd-item ${compact ? "compact" : ""} ${S.read.has(i.id) ? "read" : ""} ${S.open === i.id ? "on" : ""} ${hl ? "hl" : ""}" data-id="${esc(i.id)}">
      ${!compact && i.thumb ? `<img src="${esc(i.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}
      <span class="fd-t">
        <strong>${hl ? "✦ " : ""}${hlTitle(i.title)}</strong>
        <small>${esc(subOf(i.feed)?.title || i.feedTitle || "")} · ${ago(i.date)}${m ? ` · ${m} min` : ""}${mediaTag}${noteTag}${S.stars[i.id] ? " · ★" : ""}${spWhy ? ` · <span class="fd-evidence" style="padding:0 6px;font-size:11px">matched "${esc(spWhy)}"</span>` : ""}</small>
        ${compact ? "" : `<em>${esc(F.snippet(i.html))}</em>`}
      </span>
    </button>`;
  }).join("");
}

function readerBodyStyle() {
  const f = S.prefs.font === "sans" ? "system-ui, -apple-system, sans-serif" : S.prefs.font === "mono" ? "ui-monospace, SFMono-Regular, monospace" : "Georgia, 'Times New Roman', serif";
  const w = S.prefs.width === "narrow" ? "34rem" : S.prefs.width === "wide" ? "54rem" : "42rem";
  const sz = Number(S.prefs.size) || 17;
  const lh = Number(S.prefs.lineHeight) || 1.7;
  return `font-family:${f};font-size:${sz}px;line-height:${lh};max-width:${w};`;
}

function fillReader() {
  const el = $("#fd-read", root); if (!el) return;
  el.setAttribute("data-rtheme", S.prefs.theme || "auto");
  const i = allWithStarred().find((x) => x.id === S.open);
  if (!i) {
    el.innerHTML = `<div class="fd-empty muted">${S.subs.length ? `<p>Pick an article. <code>J</code> and <code>K</code> move, <code>N</code> next unread, <code>M</code> marks read, <code>S</code> stars.</p><p><button class="btn btn-sm" type="button" data-a="shortcuts">Keyboard shortcuts (?)</button></p>` : ""}</div>`;
    return;
  }
  const l = list(), idx = l.findIndex((x) => x.id === i.id);
  const body = S.full[i.id] || F.clean(i.html || "", i.link || "");
  const w = wordsOf(body || i.html), m = w ? Math.max(1, Math.round(w / 200)) : 0;
  const isVideo = i.media?.url && (/^video/.test(i.media.type) || /\.(mp4|webm)(\?|$)/i.test(i.media.url));
  const tagsHtml = (i.tags || []).length ? `<div class="fd-tags">${i.tags.map((t) => `<button type="button" class="chip fd-tag" data-tag="${esc(t)}">#${esc(t)}</button>`).join("")}</div>` : "";
  const prefsBar = S.showPrefs ? `<div class="fd-rprefs">
    <span class="fd-rp-grp"><span>Font</span>${[["serif", "Serif"], ["sans", "Sans"], ["mono", "Mono"]].map(([k, lbl]) => `<button type="button" class="chip ${S.prefs.font === k ? "on" : ""}" data-pf="font:${k}">${lbl}</button>`).join("")}</span>
    <span class="fd-rp-grp"><span>Size</span>${[15, 17, 19, 21].map((sz) => `<button type="button" class="chip ${Number(S.prefs.size) === sz ? "on" : ""}" data-pf="size:${sz}">${sz}</button>`).join("")}</span>
    <span class="fd-rp-grp"><span>Width</span>${[["narrow", "Narrow"], ["medium", "Medium"], ["wide", "Wide"]].map(([k, lbl]) => `<button type="button" class="chip ${S.prefs.width === k ? "on" : ""}" data-pf="width:${k}">${lbl}</button>`).join("")}</span>
    <span class="fd-rp-grp"><span>Spacing</span>${[[1.45, "Tight"], [1.7, "Normal"], [2.0, "Relaxed"]].map(([lh, lbl]) => `<button type="button" class="chip ${Number(S.prefs.lineHeight || 1.7) === lh ? "on" : ""}" data-pf="lineHeight:${lh}">${lbl}</button>`).join("")}</span>
    <span class="fd-rp-grp"><span>Theme</span>${[["auto", "Auto"], ["sepia", "Sepia"], ["paper", "Paper"], ["night", "Night"]].map(([k, lbl]) => `<button type="button" class="chip ${(S.prefs.theme || "auto") === k ? "on" : ""}" data-pf="theme:${k}">${lbl}</button>`).join("")}</span>
    <span class="fd-rp-grp"><span>Voice</span>${[0.75, 1, 1.25, 1.5].map((r) => `<button type="button" class="chip ${S.speechRate === r ? "on" : ""}" data-pf="rate:${r}">${r}×</button>`).join("")}</span>
    <span class="fd-rp-grp"><button type="button" class="chip ${S.prefs.hideImages ? "on" : ""}" data-pf="hideImages:${!S.prefs.hideImages}">Text-only</button></span>
  </div>` : "";

  el.innerHTML = `<div class="fd-progress"><div class="fd-progress-bar" id="fd-pbar"></div></div>
    <div class="fd-rbar">
      <button class="icon-btn fd-back" type="button" data-a="close" aria-label="Back to the list">${icon("back")}</button>
      <span class="fd-rbtns">
        <button class="btn btn-sm" type="button" data-a="prev" ${idx <= 0 ? "disabled" : ""} title="Previous (K)">↑</button>
        <button class="btn btn-sm" type="button" data-a="next" ${idx < 0 || idx >= l.length - 1 ? "disabled" : ""} title="Next (J)">↓</button>
        <button class="btn btn-sm" type="button" data-a="markNext" title="Mark read &amp; next unread (Shift+J)">✓ Next</button>
        <button class="btn btn-sm" type="button" data-a="open">Open in Browser</button>
        ${i.link && /^https?:/.test(i.link) ? `<a class="btn btn-sm" href="${esc(i.link)}" target="_blank" rel="noopener noreferrer" title="Open original in new tab">↗</a>` : ""}
        <button class="btn btn-sm" type="button" data-a="full" title="Fetch full article (F)">Full article</button>
        <button class="btn btn-sm" type="button" data-a="lib" title="Save to library (L)">Save to library</button>
        <button class="btn btn-sm" type="button" data-a="star" title="Star (S)">${S.stars[i.id] ? "★ Starred" : "☆ Star"}</button>
        <button class="btn btn-sm" type="button" data-a="unread" title="Mark unread (M)">Mark unread</button>
        <button class="btn btn-sm" type="button" data-a="above" title="Mark above read (A)">Mark above read</button>
        <button class="btn btn-sm" type="button" data-a="copy">Copy link</button>
        <button class="btn btn-sm" type="button" data-a="copymd" title="Copy article as Markdown">Copy MD</button>
        <button class="btn btn-sm" type="button" data-a="dlmd" title="Download article as .md file">Save .md</button>
        <button class="btn btn-sm ${S.showNote || S.notes[i.id]?.trim() ? "on" : ""}" type="button" data-a="note" title="Add or edit personal note">${S.notes[i.id]?.trim() ? "📝 Note" : "Note"}</button>
        <button class="btn btn-sm" type="button" data-a="say" title="Read aloud (V)">${S.speaking ? "⏹ Stop" : "Read aloud"}</button>
        ${S.speaking ? `<button class="btn btn-sm" type="button" data-a="sayPause">${S.speechPaused ? "▶ Resume" : "⏸ Pause"}</button>` : ""}
        <button class="btn btn-sm" type="button" data-a="mkalert" title="Create a quiet alert for this topic">+ Alert</button>
        <button class="btn btn-sm ${S.showFind ? "on" : ""}" type="button" data-a="find" title="Find in article (G)">Find</button>
        <button class="btn btn-sm" type="button" data-a="print" title="Print article">Print</button>
        <button class="btn btn-sm ${S.showPrefs ? "on" : ""}" type="button" data-a="prefs" title="Typography, theme & voice settings">Aa</button>
        <button class="btn btn-sm ${S.focus ? "on" : ""}" type="button" data-a="focus" title="Focus mode (Z)">⛶</button>
      </span>
    </div>
    ${prefsBar}
    ${S.showFind ? `<div class="fd-findbar"><input class="field" id="fd-find-in" type="search" placeholder="Find in article…" value="${esc(S.findQ)}"><span class="muted" id="fd-find-cnt"></span><button type="button" class="btn btn-sm" data-a="findPrev">↑</button><button type="button" class="btn btn-sm" data-a="findNext">↓</button><button type="button" class="icon-btn" data-a="findClose" aria-label="Close find">✕</button></div>` : ""}
    ${S.showNote || S.notes[i.id]?.trim() ? `<div class="fd-note-box"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><label class="lbl" for="fd-note-ta" style="margin:0">Personal note</label><button type="button" class="btn btn-sm" data-a="quoteSel" title="Append selected article text as a quote">+ Quote selection</button></div><textarea class="field" id="fd-note-ta" rows="2" placeholder="Jot down a thought, quote, or reminder…">${esc(S.notes[i.id] || "")}</textarea></div>` : ""}
    <h1 class="fd-h">${esc(i.title)}</h1>
    <p class="muted fd-by">${esc([i.author, subOf(i.feed)?.title || i.feedTitle, i.date ? new Date(i.date).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "", m ? `${m} min read` : "", w ? `${w.toLocaleString()} words` : ""].filter(Boolean).join(" · "))}</p>
    ${tagsHtml}
    ${i.media?.url && /^https?:/.test(i.media.url) ? `<div class="fd-media-wrap">
      ${isVideo ? `<video class="fd-media" id="fd-av" controls preload="none" src="${esc(i.media.url)}"></video>` : `<audio class="fd-media" id="fd-av" controls preload="none" src="${esc(i.media.url)}"></audio>`}
      <div class="fd-mbar">
        <button type="button" class="btn btn-sm" data-skip="-15">↺ 15s</button>
        <button type="button" class="btn btn-sm" data-skip="30">30s ↻</button>
        ${[1, 1.25, 1.5, 2].map((r) => `<button type="button" class="btn btn-sm" data-rate="${r}">${r}×</button>`).join("")}
        <button type="button" class="btn btn-sm ${S.mediaQueue.includes(i.id) ? "on" : ""}" data-a="queue">${S.mediaQueue.includes(i.id) ? "✓ Queued" : "+ Queue"}</button>
        ${S.mediaQueue.length ? `<button type="button" class="btn btn-sm" data-a="showQueue">Queue (${S.mediaQueue.length})</button>` : ""}
        ${i.media.duration ? `<span class="muted" style="font-size:12px;margin-left:auto">${esc(String(i.media.duration))}</span>` : ""}
      </div>
    </div>` : ""}
    <div id="fd-toc-slot"></div>
    <div class="fd-body ${S.prefs.hideImages ? "no-img" : ""}" style="${readerBodyStyle()}">${body || `<p class="muted">This feed only sent a headline. Try “Full article”.</p>`}</div>
    ${(() => {
      const more = (S.items[i.feed] || []).filter((x) => x.id !== i.id).slice(0, 3);
      const nextArt = idx >= 0 && idx < l.length - 1 ? l[idx + 1] : null;
      if (!more.length && !nextArt) return "";
      return `<footer class="fd-rfoot">
        ${nextArt ? `<div style="margin-bottom:12px"><button type="button" class="btn" data-a="next">Next: ${esc(nextArt.title.slice(0, 60))}${nextArt.title.length > 60 ? "…" : ""} →</button></div>` : ""}
        ${more.length ? `<div class="muted" style="font-size:12px;text-transform:uppercase;letter-spacing:.07em;margin-bottom:6px">More from ${esc(subOf(i.feed)?.title || i.feedTitle || "this feed")}</div><div class="fd-errlist">${more.map((x) => `<button type="button" class="fd-errrow" style="text-align:left;cursor:pointer;border:0;color:inherit;font:inherit" data-openart="${esc(x.id)}"><span>${S.read.has(x.id) ? "" : "● "}${esc(x.title)}</span><small class="muted">${ago(x.date)}</small></button>`).join("")}</div>` : ""}
      </footer>`;
    })()}
    <button type="button" class="btn btn-sm fd-topbtn" id="fd-topbtn" hidden title="Back to top">↑ Top</button>`;

  const headings = $$(".fd-body h2, .fd-body h3", el).filter((h) => h.textContent.trim());
  if (headings.length >= 3) {
    headings.forEach((h, n) => { h.id = h.id || `fd-h-${n}`; });
    $("#fd-toc-slot", el).innerHTML = `<details class="fd-toc"><summary>On this page (${headings.length})</summary><div class="fd-toc-list">${headings.map((h) => `<button type="button" class="fd-toc-btn ${h.tagName === "H3" ? "sub" : ""}" data-jump="${esc(h.id)}">${esc(h.textContent.trim())}</button>`).join("")}</div></details>`;
  }
  const av = $("#fd-av", el);
  if (av) {
    const saved = Number(S.mediaPos[i.id] || 0);
    if (saved > 5) av.addEventListener("loadedmetadata", () => { if (saved < av.duration - 5) av.currentTime = saved; }, { once: true });
    let lastSaved = 0;
    av.addEventListener("timeupdate", () => {
      if (Math.abs(av.currentTime - lastSaved) < 5) return;
      lastSaved = av.currentTime;
      S.mediaPos[i.id] = Math.floor(av.currentTime);
      F.setMediaPos(S.mediaPos);
    });
    av.addEventListener("ended", async () => {
      delete S.mediaPos[i.id]; F.setMediaPos(S.mediaPos);
      S.mediaQueue = S.mediaQueue.filter((id) => id !== i.id);
      if (S.mediaQueue.length) {
        const nextId = S.mediaQueue.shift();
        await openArticle(nextId);
        $("#fd-av", root)?.play?.().catch(() => {});
      }
    });
  }
  const noteTa = $("#fd-note-ta", el);
  if (noteTa) {
    let tmr;
    noteTa.oninput = () => {
      clearTimeout(tmr);
      tmr = setTimeout(() => {
        const val = noteTa.value;
        if (val.trim()) S.notes[i.id] = val; else delete S.notes[i.id];
        F.setNotes(S.notes);
      }, 250);
    };
  }
  const findIn = $("#fd-find-in", el);
  if (findIn) {
    const bodyEl = $(".fd-body", el), rawHtml = bodyEl?.innerHTML || "";
    const runFind = () => {
      if (!bodyEl) return;
      bodyEl.innerHTML = rawHtml;
      const q = S.findQ.trim();
      if (!q) { $("#fd-find-cnt", el).textContent = ""; return; }
      const escRe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(escRe, "gi");
      const walk = document.createTreeWalker(bodyEl, NodeFilter.SHOW_TEXT);
      const nodes = [];
      let n; while ((n = walk.nextNode())) if (n.nodeValue && re.test(n.nodeValue)) { re.lastIndex = 0; nodes.push(n); }
      nodes.forEach((tn) => {
        const frag = document.createDocumentFragment();
        let last = 0, m; re.lastIndex = 0;
        while ((m = re.exec(tn.nodeValue))) {
          if (m.index > last) frag.append(tn.nodeValue.slice(last, m.index));
          const mk = document.createElement("mark"); mk.className = "fd-find-hit"; mk.textContent = m[0];
          frag.append(mk); last = m.index + m[0].length;
        }
        if (last < tn.nodeValue.length) frag.append(tn.nodeValue.slice(last));
        tn.replaceWith(frag);
      });
      const hits = $$(".fd-find-hit", bodyEl);
      if (!hits.length) { $("#fd-find-cnt", el).textContent = "0 / 0"; return; }
      S.findIdx = ((S.findIdx % hits.length) + hits.length) % hits.length;
      hits[S.findIdx].classList.add("cur");
      hits[S.findIdx].scrollIntoView({ block: "center" });
      $("#fd-find-cnt", el).textContent = `${S.findIdx + 1} / ${hits.length}`;
    };
    findIn.oninput = () => { S.findQ = findIn.value; S.findIdx = 0; runFind(); };
    findIn.onkeydown = (ev) => {
      if (ev.key === "Enter") { ev.preventDefault(); S.findIdx += ev.shiftKey ? -1 : 1; runFind(); }
      else if (ev.key === "Escape") { S.showFind = false; S.findQ = ""; fillReader(); }
    };
    if (S.findQ) runFind();
  }
  const topBtn = $("#fd-topbtn", el);
  if (topBtn) topBtn.onclick = () => el.scrollTo({ top: 0, behavior: "smooth" });
  el.onscroll = () => {
    const max = el.scrollHeight - el.clientHeight;
    const bar = $("#fd-pbar", el);
    if (bar) bar.style.width = max > 0 ? Math.min(100, Math.round((el.scrollTop / max) * 100)) + "%" : "0%";
    if (topBtn) topBtn.hidden = el.scrollTop < 300;
    S.scrollPos[i.id] = el.scrollTop;
    if (S.prefs.markOnScroll && max > 80 && el.scrollTop >= max - 40 && !S.read.has(i.id)) {
      S.read.add(i.id); F.setRead(S.read);
      $(`[data-id="${CSS.escape(i.id)}"]`, root)?.classList.add("read");
      refreshCounts();
    }
  };
  el.scrollTop = S.scrollPos[i.id] || 0;
}

async function openArticle(id) {
  stopSpeech();
  S.open = id;
  if (S.prefs.markOnOpen !== false && !S.read.has(id)) { S.read.add(id); F.setRead(S.read); }
  $("#fd-items", root)?.querySelectorAll(".on").forEach((n) => n.classList.remove("on"));
  const b = $(`[data-id="${CSS.escape(id)}"]`, root); b?.classList.add("on", "read");
  $(".fd", root)?.classList.add("fd-reading");
  fillReader(); refreshCounts();
  const art = allWithStarred().find((x) => x.id === id);
  if (art?.link && subOf(art.feed)?.autoFull && !S.full[id]) {
    try {
      S.full[id] = await F.fullArticle(art.link);
      if (S.open === id && root?.isConnected) fillReader();
    } catch {}
  }
}

function refreshCounts() {
  const keep = $("#fd-q", root)?.value;
  const sc = $(".fd-list", root)?.scrollTop;
  draw();
  const q = $("#fd-q", root); if (q && keep) q.value = keep;
  const l = $(".fd-list", root); if (l && sc) l.scrollTop = sc;
}

function wire() {
  root.onclick = async (e) => {
    const t = e.target;
    const scat = t.closest("[data-scat]");
    if (scat) {
      S.starterCat = scat.dataset.scat;
      const box = $("#fd-wstarters", root);
      if (box) box.innerHTML = renderStarterGrid(S.starterCat);
      root.querySelectorAll("[data-scat]").forEach((b) => b.classList.toggle("on", b.dataset.scat === S.starterCat));
      return;
    }
    const fold = t.closest("[data-fold]");
    if (fold) { const f = fold.dataset.fold; S.collapsed.has(f) ? S.collapsed.delete(f) : S.collapsed.add(f); return draw(); }
    const start = t.closest("[data-start]");
    if (start) { start.disabled = true; await addFeed(start.dataset.start, start.dataset.folder); return; }
    const mk = t.closest("[data-mark]");
    if (mk) {
      e.stopPropagation();
      const id = mk.dataset.mark;
      return markReadWithUndo(S.items[id] || [], `Marked unread in ${subOf(id)?.title || "this feed"} as read.`);
    }
    const mkf = t.closest("[data-markfolder]");
    if (mkf) {
      e.stopPropagation();
      const f = mkf.dataset.markfolder;
      return markReadWithUndo(S.subs.filter((s) => s.folder === f).flatMap((s) => S.items[s.id] || []), `Marked folder “${f}” read.`);
    }
    const jump = t.closest("[data-jump]");
    if (jump) { document.getElementById(jump.dataset.jump)?.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    const nav = t.closest("[data-v]");
    if (nav) { stopSpeech(); S.view = nav.dataset.v; S.open = null; return draw(); }
    const tagBtn = t.closest("[data-tag]");
    if (tagBtn) { S.tag = tagBtn.dataset.tag; return draw(); }
    const it = t.closest(".fd-item");
    if (it) return openArticle(it.dataset.id);

    const pf = t.closest("[data-pf]");
    if (pf) {
      const [k, val] = pf.dataset.pf.split(":");
      if (k === "rate") { S.speechRate = Number(val); }
      else { S.prefs[k] = k === "hideImages" ? val === "true" : (k === "size" || k === "lineHeight") ? Number(val) : val; F.setReaderPrefs(S.prefs); }
      return fillReader();
    }
    const skip = t.closest("[data-skip]");
    if (skip) { const av = $("#fd-av", root); if (av) av.currentTime = Math.max(0, av.currentTime + Number(skip.dataset.skip)); return; }
    const rate = t.closest("[data-rate]");
    if (rate) { const av = $("#fd-av", root); if (av) { av.playbackRate = Number(rate.dataset.rate); toast(`Playback ${rate.dataset.rate}×`); } return; }

    const bodyImg = t.closest(".fd-body img");
    if (bodyImg) {
      return modal({ title: bodyImg.alt || "Image", wide: true, body: `<div class="fd-lightbox"><img src="${esc(bodyImg.src)}" alt="${esc(bodyImg.alt || "")}">${bodyImg.alt ? `<p class="muted" style="margin-top:8px">${esc(bodyImg.alt)}</p>` : ""}</div>` });
    }

    const spAlertBtn = t.closest("[data-spalert]");
    if (spAlertBtn) {
      const sp = S.spaces.find((x) => x.id === spAlertBtn.dataset.spalert);
      if (sp) {
        sp.alertOnMatch = true;
        await Alerts.setSpaces(S.spaces);
        await Alerts.setAlerts([...S.alerts, { id: uid("ar-"), spaceId: sp.id, kind: "feed-topic", name: `${sp.icon || "✦"} ${sp.name}`, include: sp.include || [], exclude: sp.exclude || [], folder: (sp.folders || [])[0] || "", feedIds: [], enabled: true, seenIds: [] }]);
        S.alerts = await Alerts.getAlerts();
        toast(`Quiet Alert enabled for "${sp.name}".`);
        draw();
      }
      return;
    }
    const spEdit = t.closest("[data-spedit]");
    if (spEdit) {
      e.stopPropagation();
      const sp = S.spaces.find((x) => x.id === spEdit.dataset.spedit);
      return Alerts.openSpaceDialog({
        space: sp, subs: S.subs,
        onSaved: async (next, deleted) => {
          [S.spaces, S.alerts] = await Promise.all([Alerts.getSpaces(), Alerts.getAlerts()]);
          if (deleted && S.view === "sp:" + sp.id) S.view = "all";
          else if (next) S.view = "sp:" + next.id;
          draw();
        },
      });
    }
    const alOpen = t.closest("[data-al-open]");
    if (alOpen) {
      const entry = S.inbox.find((x) => x.id === alOpen.dataset.alOpen);
      if (!entry) return;
      entry.read = true;
      await Alerts.setInbox(S.inbox);
      if (entry.itemId && all().some((x) => x.id === entry.itemId)) { S.view = entry.feedId ? "f:" + entry.feedId : "all"; draw(); return openArticle(entry.itemId); }
      if (entry.url) return (location.hash = "web/" + encodeURIComponent(entry.url));
      return draw();
    }
    const alRead = t.closest("[data-al-read]");
    if (alRead) {
      const entry = S.inbox.find((x) => x.id === alRead.dataset.alRead);
      if (entry) { entry.read = true; await Alerts.setInbox(S.inbox); draw(); }
      return;
    }
    const fhRetry = t.closest("[data-fh-retry]");
    if (fhRetry) {
      const s = subOf(fhRetry.dataset.fhRetry);
      if (s) await refresh([s], true);
      return;
    }
    const fhMute = t.closest("[data-fh-mute]");
    if (fhMute) {
      const s = subOf(fhMute.dataset.fhMute);
      if (s) { s.muted = true; await F.setSubs(S.subs); toast(`Muted ${s.title}.`); draw(); }
      return;
    }
    const msRun = t.closest("[data-ms-run]");
    if (msRun) {
      toast("Running mission…", { ms: 1500 });
      await Alerts.runDueMissions(msRun.dataset.msRun);
      [S.missions, S.spaces, S.alerts, S.inbox, S.read] = await Promise.all([Alerts.getMissions(), Alerts.getSpaces(), Alerts.getAlerts(), Alerts.getInbox(), F.getRead()]);
      return draw();
    }
    const msDel = t.closest("[data-ms-del]");
    if (msDel) {
      S.missions = S.missions.filter((x) => x.id !== msDel.dataset.msDel);
      await Alerts.setMissions(S.missions);
      return draw();
    }
    const arRun = t.closest("[data-ar-run]");
    if (arRun) {
      const r = S.alerts.find((x) => x.id === arRun.dataset.arRun);
      if (!r) return;
      toast(`Checking "${r.name}"…`, { ms: 1500 });
      if (r.kind === "page-watch") {
        try {
          const hit = await Alerts.evaluatePageWatch(r);
          await Alerts.setAlerts(S.alerts);
          if (!hit) toast("Quiet · no change.");
        } catch (err) { toast(err.message); }
      } else {
        const fired = await Alerts.evaluateFeedAlerts(S.subs, S.items, S.read);
        if (!fired.length) toast("Quiet · no new matches.");
      }
      [S.alerts, S.inbox] = await Promise.all([Alerts.getAlerts(), Alerts.getInbox()]);
      return draw();
    }
    const arSnooze = t.closest("[data-ar-snooze]");
    if (arSnooze) {
      const r = S.alerts.find((x) => x.id === arSnooze.dataset.arSnooze);
      if (r) {
        r.snoozeUntil = (r.snoozeUntil && Date.now() < r.snoozeUntil) ? 0 : Date.now() + 86400_000;
        await Alerts.setAlerts(S.alerts);
        toast(r.snoozeUntil ? `Snoozed "${r.name}" for 24 hours.` : `Unsnoozed "${r.name}".`);
        draw();
      }
      return;
    }
    const arEdit = t.closest("[data-ar-edit]");
    if (arEdit) {
      const r = S.alerts.find((x) => x.id === arEdit.dataset.arEdit);
      return Alerts.openAlertDialog({ prefill: r || {}, onSaved: async () => { S.alerts = await Alerts.getAlerts(); draw(); } });
    }
    const arDel = t.closest("[data-ar-del]");
    if (arDel) {
      S.alerts = S.alerts.filter((x) => x.id !== arDel.dataset.arDel);
      await Alerts.setAlerts(S.alerts);
      return draw();
    }
    const a = t.closest("[data-a]")?.dataset.a; if (!a) return;
    if (a === "add") return addDialog();
    if (a === "briefing") return Alerts.openBriefingModal(S.subs, S.items, S.read, minsOf, (v) => { S.view = v; S.open = null; draw(); });
    if (a === "agent") return Alerts.openAgentModal({ onDone: async () => { [S.missions, S.spaces, S.alerts, S.inbox, S.read] = await Promise.all([Alerts.getMissions(), Alerts.getSpaces(), Alerts.getAlerts(), Alerts.getInbox(), F.getRead()]); draw(); } });
    if (a === "newSpace") return Alerts.openSpaceDialog({ subs: S.subs, onSaved: async (next) => { [S.spaces, S.alerts] = await Promise.all([Alerts.getSpaces(), Alerts.getAlerts()]); if (next) S.view = "sp:" + next.id; draw(); } });
    if (a === "newAlert") return Alerts.openAlertDialog({ onSaved: async () => { S.alerts = await Alerts.getAlerts(); draw(); } });
    if (a === "shelfAlert") return Alerts.createSeriesShelfAlert(async () => { S.alerts = await Alerts.getAlerts(); draw(); });
    if (a === "exportAlerts") return Alerts.exportAlertsBundle();
    if (a === "importAlerts") return Alerts.importAlertsBundle(async () => { [S.alerts, S.spaces, S.missions] = await Promise.all([Alerts.getAlerts(), Alerts.getSpaces(), Alerts.getMissions()]); draw(); });
    if (a === "scoutLog") {
      const logs = await Alerts.getScoutLog();
      const sm = modal({
        title: "Autonomous Scout Activity (Local Only)",
        body: logs.length
          ? `<div style="display:grid;gap:6px">${logs.map((l) => `<div style="display:flex;justify-content:space-between;gap:8px;font-size:13px;border-bottom:1px solid rgba(127,127,160,.15);padding-bottom:4px"><span>${esc(l.msg)}</span><small class="muted">${ago(l.at)}</small></div>`).join("")}</div>`
          : `<p class="muted">No autonomous checks logged yet.</p>`,
        actions: `${logs.length ? `<button class="btn" type="button" id="sc-clear" style="margin-right:auto">Clear log</button>` : ""}<button class="btn btn-accent" type="button" data-close>Done</button>`,
      });
      $("#sc-clear", sm.root)?.addEventListener("click", async () => { await kvSet("scoutLog", []); sm.close(); toast("Scout log cleared."); });
      return;
    }
    if (a === "runAlerts") {
      toast("Checking custom alerts…", { ms: 1500 });
      const fired = await Alerts.runAllChecks(S.subs, S.items, S.read, true);
      [S.alerts, S.inbox] = await Promise.all([Alerts.getAlerts(), Alerts.getInbox()]);
      if (!fired.length) toast("All quiet — no new matches.");
      return draw();
    }
    if (a === "togglePauseAlerts") {
      S.alertsPriv = { ...S.alertsPriv, paused: !S.alertsPriv?.paused };
      await Alerts.setAlertsPrivacy(S.alertsPriv);
      toast(S.alertsPriv.paused ? "Quiet alerts paused." : "Quiet alerts resumed.");
      return draw();
    }
    if (a === "alertsPriv") return Alerts.openAlertsPrivacyDialog((next) => { S.alertsPriv = next; draw(); });
    if (a === "markInboxRead") {
      S.inbox = S.inbox.map((x) => ({ ...x, read: true }));
      await Alerts.setInbox(S.inbox);
      return draw();
    }
    if (a === "clearInbox") {
      S.inbox = [];
      await Alerts.setInbox([]);
      return draw();
    }
    if (a === "exportInboxMd") {
      const md = `# Kitsune Quiet Alerts (${new Date().toLocaleDateString()})\n\n` + S.inbox.map((x) => `- **${x.title}** (${x.ruleName}) — _${x.evidence}_${x.url ? ` · ${x.url}` : ""}`).join("\n");
      try { await navigator.clipboard.writeText(md); toast("Alert inbox copied as Markdown."); } catch { toast("Couldn't copy alert inbox."); }
      return;
    }
    const oa = t.closest("[data-openart]");
    if (oa) return openArticle(oa.dataset.openart);
    const sqBtn = t.closest("[data-sq]");
    if (sqBtn) { S.q = sqBtn.dataset.sq === S.q ? "" : sqBtn.dataset.sq; return draw(); }
    const sqDel = t.closest("[data-sqdel]");
    if (sqDel) { S.savedSearches.splice(Number(sqDel.dataset.sqdel), 1); kvSet("feedSavedSearches", S.savedSearches); return fillList(); }
    if (a === "saveSearch") {
      const q = S.q.trim();
      if (q && !S.savedSearches.some((x) => x.toLowerCase() === q.toLowerCase())) {
        S.savedSearches.push(q);
        await kvSet("feedSavedSearches", S.savedSearches);
        fillList();
      }
      return;
    }
    if (a === "visitFeed") { const cf = subOf(S.view.slice(2)); if (cf) location.hash = "web/" + encodeURIComponent(cf.site || new URL(cf.url).origin); return; }
    if (a === "refreshFeed") { const cf = subOf(S.view.slice(2)); if (cf) return refresh([cf], true); return; }
    if (a === "editFeed") { const cf = subOf(S.view.slice(2)); if (cf) return editFeedDialog(cf.id); return; }
    if (a === "hideEmpty") { S.prefs.hideEmptyFeeds = !S.prefs.hideEmptyFeeds; F.setReaderPrefs(S.prefs); return draw(); }
    if (a === "import") return importOpml();
    if (a === "welcomePack") {
      const pack = F.STARTERS.filter(([, u, c]) => c === S.starterCat && !S.subs.some((s) => s.url === u));
      for (const [, u, f] of pack) await addFeed(u, f);
      return;
    }
    if (a === "refresh") return refresh(S.subs.filter((s) => !s.paused), true);
    if (a === "more") return moreMenu(t.closest("[data-a]"));
    if (a === "close") { stopSpeech(); S.open = null; return draw(); }
    if (a === "clearFilter") { S.q = ""; S.tag = ""; S.lenFilter = ""; S.timeFilter = ""; S.starredOnly = false; if (S.unreadOnly) { S.unreadOnly = false; kvSet("feedUnreadOnly", false); } return draw(); }
    if (a === "unreadOnly") { S.unreadOnly = !S.unreadOnly; kvSet("feedUnreadOnly", S.unreadOnly); return draw(); }
    if (a === "starredOnly") { S.starredOnly = !S.starredOnly; return draw(); }
    if (a === "density") { S.prefs.density = S.prefs.density === "compact" ? "comfortable" : "compact"; F.setReaderPrefs(S.prefs); return fillList(); }
    if (a === "markViewRead") return markReadWithUndo(list());
    if (a === "randomUnread") {
      const pool = list().filter((i) => !S.read.has(i.id));
      if (!pool.length) return toast("No unread articles in this view.");
      const pick = pool[Math.floor(Math.random() * pool.length)];
      await openArticle(pick.id);
      $(`[data-id="${CSS.escape(pick.id)}"]`, root)?.scrollIntoView({ block: "nearest" });
      return;
    }
    if (a === "stats") return statsDialog();
    if (a === "shortcuts") return shortcutsDialog();

    const art = allWithStarred().find((x) => x.id === S.open);
    if (!art) return;
    if (a === "prev" || a === "next") {
      const l = list(), idx = l.findIndex((x) => x.id === S.open);
      const n = l[idx + (a === "next" ? 1 : -1)];
      if (n) { openArticle(n.id); $(`[data-id="${CSS.escape(n.id)}"]`, root)?.scrollIntoView({ block: "nearest" }); }
      return;
    }
    if (a === "markNext") {
      S.read.add(art.id); F.setRead(S.read);
      const l = list(), idx = l.findIndex((x) => x.id === art.id);
      let hit = null;
      for (let step = 1; step <= l.length; step++) {
        const cand = l[(Math.max(0, idx) + step) % l.length];
        if (cand && cand.id !== art.id && !S.read.has(cand.id)) { hit = cand; break; }
      }
      if (hit) { openArticle(hit.id); $(`[data-id="${CSS.escape(hit.id)}"]`, root)?.scrollIntoView({ block: "nearest" }); }
      else { S.open = null; draw(); toast("You’re all caught up."); }
      return;
    }
    if (a === "prefs") { S.showPrefs = !S.showPrefs; return fillReader(); }
    if (a === "print") { window.print(); return; }
    if (a === "find") { S.showFind = !S.showFind; fillReader(); if (S.showFind) $("#fd-find-in", root)?.focus(); return; }
    if (a === "findClose") { S.showFind = false; S.findQ = ""; return fillReader(); }
    if (a === "findPrev" || a === "findNext") { S.findIdx += (a === "findNext" ? 1 : -1); return fillReader(); }
    if (a === "focus") { S.focus = !S.focus; $(".fd", root)?.classList.toggle("fd-focus", S.focus); return fillReader(); }
    if (a === "queue") {
      if (S.mediaQueue.includes(art.id)) S.mediaQueue = S.mediaQueue.filter((id) => id !== art.id);
      else S.mediaQueue.push(art.id);
      toast(S.mediaQueue.includes(art.id) ? "Added to media queue." : "Removed from queue.");
      return fillReader();
    }
    if (a === "showQueue") {
      const qItems = S.mediaQueue.map((id) => allWithStarred().find((x) => x.id === id)).filter(Boolean);
      const m = modal({
        title: `Media Queue (${qItems.length})`,
        body: qItems.length
          ? `<div class="fd-errlist">${qItems.map((it, idx) => `<div class="fd-errrow"><span><strong>${idx + 1}.</strong> ${esc(it.title)}</span><span style="display:flex;gap:6px"><button type="button" class="btn btn-sm" data-qplay="${esc(it.id)}">Play</button><button type="button" class="btn btn-sm" data-qrm="${esc(it.id)}">×</button></span></div>`).join("")}</div>`
          : `<p class="muted">Queue is empty.</p>`,
      });
      m.root.onclick = async (ev) => {
        const qp = ev.target.closest("[data-qplay]");
        if (qp) { m.close(); await openArticle(qp.dataset.qplay); $("#fd-av", root)?.play?.().catch(() => {}); return; }
        const qr = ev.target.closest("[data-qrm]");
        if (qr) { S.mediaQueue = S.mediaQueue.filter((id) => id !== qr.dataset.qrm); m.close(); fillReader(); }
      };
      return;
    }
    if (a === "open") return (location.hash = "web/" + encodeURIComponent(art.link));
    if (a === "copy") {
      if (!art.link) return toast("No link available.");
      try { await navigator.clipboard.writeText(art.link); toast("Link copied."); } catch { toast(art.link); }
      return;
    }
    if (a === "copymd") {
      const md = F.htmlToMarkdown(S.full[art.id] || F.clean(art.html || "", art.link || ""), art.title, art.link);
      try { await navigator.clipboard.writeText(md); toast("Article copied as Markdown."); } catch { toast("Couldn't copy Markdown."); }
      return;
    }
    if (a === "dlmd") {
      const note = S.notes[art.id]?.trim();
      const md = (note ? `> **Note:** ${note}\n\n` : "") + F.htmlToMarkdown(S.full[art.id] || F.clean(art.html || "", art.link || ""), art.title, art.link);
      const slug = (art.title || "article").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "article";
      const dl = document.createElement("a"); dl.href = URL.createObjectURL(new Blob([md], { type: "text/markdown;charset=utf-8" })); dl.download = `${slug}.md`; dl.click(); setTimeout(() => URL.revokeObjectURL(dl.href), 3000);
      return;
    }
    if (a === "note") { S.showNote = !S.showNote; fillReader(); if (S.showNote) $("#fd-note-ta", root)?.focus(); return; }
    if (a === "quoteSel") {
      const sel = window.getSelection()?.toString()?.trim();
      if (!sel) return toast("Select some text in the article first.");
      const quote = sel.split(/\r?\n/).map((l) => `> ${l}`).join("\n");
      const cur = (S.notes[art.id] || "").trim();
      S.notes[art.id] = cur ? `${cur}\n\n${quote}` : quote;
      F.setNotes(S.notes);
      S.showNote = true;
      fillReader();
      return;
    }
    if (a === "lib") {
      const html = S.full[art.id] || F.clean(art.html || "", art.link || "");
      if (!html.trim()) return toast("This feed only sent a headline. Use “Full article” first.");
      const item = await saveItem({
        id: uid("v-"), type: "book", title: art.title, author: art.author || subOf(art.feed)?.title || host(art.link),
        source: { kind: "wiki", cachedHtml: html, url: art.link, wiki: subOf(art.feed)?.title || host(art.link), license: "" },
        origin: `Saved from ${subOf(art.feed)?.title || host(art.link)}`, tags: ["saved pages", "feeds"], status: "unread", rating: 0, link: null, added: Math.floor(Date.now() / 1000),
      });
      return toast(`Saved “${item.title}” to your library.`, { action: "Read", onAction: async () => (await import("./common.js")).openItem(item) });
    }
    if (a === "above") { const l = list(); const i = l.findIndex((x) => x.id === S.open); l.slice(0, i).forEach((x) => S.read.add(x.id)); F.setRead(S.read); toast("Marked everything above as read."); return draw(); }
    if (a === "star") { S.stars[art.id] ? delete S.stars[art.id] : (S.stars[art.id] = { ...art, feedTitle: subOf(art.feed)?.title || art.feedTitle }); F.setStars(S.stars); toast(S.stars[art.id] ? "Starred." : "Star removed."); return refreshKeep(); }
    if (a === "unread") { S.read.delete(art.id); F.setRead(S.read); return refreshKeep(); }
    if (a === "full") { try { toast("Loading the full article…", { ms: 1500 }); S.full[art.id] = await F.fullArticle(art.link); fillReader(); } catch (err) { toast(err.message); } return; }
    if (a === "mkalert") {
      return Alerts.openAlertDialog({
        prefill: {
          kind: "feed-topic",
          name: (art.tags?.[0] ? `${art.tags[0]} updates` : `${subOf(art.feed)?.title || "Topic"} alert`),
          include: art.tags?.length ? art.tags.slice(0, 3) : [art.title.split(/\s+/).slice(0, 3).join(" ")],
          feedIds: art.feed ? [art.feed] : [],
        },
        onSaved: async () => { S.alerts = await Alerts.getAlerts(); draw(); },
      });
    }
    if (a === "sayPause") {
      if (!S.speaking) return;
      if (S.speechPaused) { speechSynthesis.resume(); S.speechPaused = false; }
      else { speechSynthesis.pause(); S.speechPaused = true; }
      return fillReader();
    }
    if (a === "say") {
      if (S.speaking || speechSynthesis.speaking) { stopSpeech(); return fillReader(); }
      const u = new SpeechSynthesisUtterance(art.title + ". " + ($(".fd-body", root)?.innerText || "").slice(0, 12000));
      u.lang = document.documentElement.lang || "en";
      u.rate = S.speechRate || 1;
      S.speaking = true;
      u.onend = u.onerror = () => { S.speaking = false; if (root?.isConnected) fillReader(); };
      speechSynthesis.speak(u);
      fillReader();
    }
  };
  root.onchange = async (e) => {
    const msOn = e.target.closest("[data-ms-on]");
    if (msOn) {
      const ms = S.missions.find((x) => x.id === msOn.dataset.msOn);
      if (ms) { ms.enabled = msOn.checked; await Alerts.setMissions(S.missions); }
      return;
    }
    const msEvery = e.target.closest("[data-ms-every]");
    if (msEvery) {
      const ms = S.missions.find((x) => x.id === msEvery.dataset.msEvery);
      if (ms) { ms.everyMins = Number(msEvery.value) || 360; await Alerts.setMissions(S.missions); toast(`Mission schedule: every ${Math.round(ms.everyMins / 60)}h.`); }
      return;
    }
    const arOn = e.target.closest("[data-ar-on]");
    if (arOn) {
      const r = S.alerts.find((x) => x.id === arOn.dataset.arOn);
      if (r) { r.enabled = arOn.checked; await Alerts.setAlerts(S.alerts); }
      return;
    }
    const sel = e.target.closest("[data-a]");
    if (!sel) return;
    if (sel.dataset.a === "sort") { S.prefs.sort = sel.value; F.setReaderPrefs(S.prefs); fillList(); }
    if (sel.dataset.a === "pickLen") { S.lenFilter = sel.value; fillList(); }
    if (sel.dataset.a === "pickTime") { S.timeFilter = sel.value; fillList(); }
    if (sel.dataset.a === "pickTag") { S.tag = sel.value; draw(); }
  };
  root.onsubmit = (e) => e.preventDefault();
  const q = $("#fd-q", root); if (q) q.oninput = () => { S.q = q.value; fillList(); };
  const sqEl = $("#fd-sideq", root);
  if (sqEl) sqEl.oninput = () => {
    const pos = sqEl.selectionStart;
    S.sideQ = sqEl.value;
    draw();
    const next = $("#fd-sideq", root);
    if (next) { next.focus(); next.setSelectionRange(pos, pos); }
  };
  root.oncontextmenu = (e) => {
    const s = e.target.closest("[data-sub]"); if (s) { e.preventDefault(); return subMenu(s, s.dataset.sub); }
    const f = e.target.closest("[data-folder]"); if (f) { e.preventDefault(); return folderMenu(f, f.dataset.folder); }
    const it = e.target.closest(".fd-item[data-id]"); if (it) { e.preventDefault(); return itemMenu(it, it.dataset.id); }
  };
  let press;
  root.addEventListener("pointerdown", (e) => {
    const s = e.target.closest("[data-sub]");
    if (s) press = setTimeout(() => subMenu(s, s.dataset.sub), 550);
  });
  root.addEventListener("pointerup", () => clearTimeout(press));
  root.addEventListener("pointerleave", () => clearTimeout(press));
  root.ondragover = (e) => { if ([...(e.dataTransfer?.types || [])].includes("Files")) e.preventDefault(); };
  root.ondrop = async (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (!file || !/\.(opml|xml)$/i.test(file.name)) return;
    e.preventDefault();
    try { openOpmlPreview(await file.text()); } catch (err) { toast(err.message); }
  };
}
const refreshKeep = () => { fillReader(); fillList(); refreshCounts(); };

function itemMenu(anchor, id) {
  const art = allWithStarred().find((x) => x.id === id); if (!art) return;
  const isRead = S.read.has(id);
  menu(anchor, [
    { label: isRead ? "Mark unread" : "Mark read", icon: "check", run: () => { isRead ? S.read.delete(id) : S.read.add(id); F.setRead(S.read); refreshKeep(); } },
    { label: S.stars[id] ? "Remove star" : "Star article", icon: "star", run: () => { S.stars[id] ? delete S.stars[id] : (S.stars[id] = { ...art, feedTitle: subOf(art.feed)?.title || art.feedTitle }); F.setStars(S.stars); refreshKeep(); } },
    ...(art.link ? [
      { label: "Open in Browser", icon: "globe", run: () => (location.hash = "web/" + encodeURIComponent(art.link)) },
      { label: "Copy link", icon: "link", run: async () => { try { await navigator.clipboard.writeText(art.link); toast("Link copied."); } catch { toast(art.link); } } },
      { label: "Copy Markdown link", icon: "link", run: async () => { const md = `[${art.title}](${art.link})`; try { await navigator.clipboard.writeText(md); toast("Markdown link copied."); } catch { toast(md); } } },
    ] : []),
    { label: "Mark above read", icon: "check", run: () => { const l = list(); const idx = l.findIndex((x) => x.id === id); if (idx > 0) markReadWithUndo(l.slice(0, idx), "Marked everything above as read."); } },
    { label: "Mark below read", icon: "check", run: () => { const l = list(); const idx = l.findIndex((x) => x.id === id); if (idx >= 0 && idx < l.length - 1) markReadWithUndo(l.slice(idx + 1), "Marked everything below as read."); } },
    ...(art.feed && subOf(art.feed) ? [{ label: `Mark all from ${subOf(art.feed).title} read`, icon: "check", run: () => markReadWithUndo(S.items[art.feed] || [], `Marked ${subOf(art.feed).title} as read.`) }] : []),
  ]);
}

function subMenu(anchor, id) {
  const s = subOf(id); if (!s) return;
  menu(anchor, [
    { label: "Open the site", icon: "globe", run: () => { let target = s.site || s.url; if (!s.site) { try { target = new URL(s.url).origin; } catch {} } location.hash = "web/" + encodeURIComponent(target); } },
    { label: "Copy feed URL", icon: "link", run: async () => { try { await navigator.clipboard.writeText(s.url); toast("Feed URL copied."); } catch { toast(s.url); } } },
    { label: "Refresh feed", icon: "refresh", run: () => refresh([s], true) },
    { label: "Mark all read", icon: "check", run: () => markReadWithUndo(S.items[id] || [], `Marked ${s.title} as read.`) },
    { label: s.pinned ? "Unpin feed" : "Pin to top", icon: "star", run: async () => { s.pinned = !s.pinned; await F.setSubs(S.subs); draw(); } },
    { label: s.muted ? "Unmute unread badge" : "Mute unread badge", icon: "filter", run: async () => { s.muted = !s.muted; await F.setSubs(S.subs); draw(); } },
    { label: "Edit & info…", icon: "edit", run: () => editFeedDialog(id) },
    { label: "Unsubscribe", icon: "trash", run: async () => { S.subs = S.subs.filter((x) => x.id !== id); delete S.items[id]; await Promise.all([F.setSubs(S.subs), F.setItems(S.items)]); if (S.view === "f:" + id) S.view = "all"; draw(); toast(`Unsubscribed from ${s.title}.`); } },
  ]);
}

function folderMenu(anchor, folder) {
  menu(anchor, [
    { label: "Add feed here…", icon: "plus", run: () => addDialog(folder) },
    { label: "Refresh folder", icon: "refresh", run: () => refresh(S.subs.filter((s) => s.folder === folder), true) },
    { label: "Mark folder read", icon: "check", run: () => markReadWithUndo(S.subs.filter((s) => s.folder === folder).flatMap((s) => S.items[s.id] || []), `Marked folder “${folder}” read.`) },
    { label: "Export folder OPML", icon: "download", run: () => {
      const fSubs = S.subs.filter((s) => s.folder === folder);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([F.toOpml(fSubs)], { type: "text/x-opml" }));
      a.download = `kitsune-${folder.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "folder"}.opml`;
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    } },
    { label: "Rename folder…", icon: "edit", run: () => {
      const m = modal({
        title: "Rename folder",
        body: `<form class="form" id="fd-rf"><label class="lbl" for="fd-fn">Folder name</label><input class="field" id="fd-fn" required value="${esc(folder)}"></form>`,
        actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="fd-rf">Save</button>`,
      });
      $("#fd-rf", m.root).onsubmit = async (e) => {
        e.preventDefault();
        const next = $("#fd-fn", m.root).value.trim();
        S.subs.forEach((s) => { if (s.folder === folder) s.folder = next; });
        if (S.view === "d:" + folder) S.view = next ? "d:" + next : "all";
        await F.setSubs(S.subs); m.close(); draw();
      };
    } },
  ]);
}

function editFeedDialog(id) {
  const s = subOf(id); if (!s) return;
  const list = S.items[id] || [], count = list.length, un = unreadOf([id]), err = S.errors[id];
  const dates = list.map((x) => x.date).filter(Boolean).sort((a, b) => a - b);
  let freq = "";
  if (dates.length >= 2) {
    const days = Math.max(1, (dates.at(-1) - dates[0]) / 864e5);
    const perWeek = (dates.length / days) * 7;
    freq = perWeek >= 7 ? `~${Math.round(perWeek / 7)}/day` : perWeek >= 1 ? `~${Math.round(perWeek)}/week` : `~${Math.max(1, Math.round(perWeek * 4))}/month`;
  }
  const m = modal({
    title: "Feed settings & info",
    body: `<form class="form" id="fd-ef">
      <label class="lbl" for="fd-et">Title</label><input class="field" id="fd-et" required value="${esc(s.title)}">
      <label class="lbl" for="fd-efo">Folder</label><input class="field" id="fd-efo" value="${esc(s.folder || "")}" placeholder="None" list="fd-fl"><datalist id="fd-fl">${[...new Set(S.subs.map((x) => x.folder).filter(Boolean))].map((f) => `<option value="${esc(f)}">`).join("")}</datalist>
      <label class="lbl" for="fd-enote">Private note (optional)</label><input class="field" id="fd-enote" value="${esc(s.note || "")}" placeholder="Why I follow this feed…">
      <label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="fd-epin" ${s.pinned ? "checked" : ""}> Pin to top of list</label>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="fd-emute" ${s.muted ? "checked" : ""}> Mute unread badge</label>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="fd-efull" ${s.autoFull ? "checked" : ""}> Always fetch full article on open</label>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="fd-epause" ${s.paused ? "checked" : ""}> Pause automatic refreshes</label>
      <div class="fd-finfo muted">
        ${s.description ? `<p style="margin:6px 0">${esc(s.description)}</p>` : ""}
        <p style="margin:4px 0;word-break:break-all"><strong>Feed:</strong> ${esc(s.url)}</p>
        <p style="margin:4px 0"><strong>Cached:</strong> ${count} articles (${un} unread)${freq ? ` · <strong>Pace:</strong> ${freq}` : ""} · <strong>Checked:</strong> ${s.checked ? ago(s.checked) + " ago" : "never"}</p>
        ${err ? `<p style="margin:4px 0;color:#ff8a8a"><strong>Last error:</strong> ${esc(err)} <button type="button" class="btn btn-sm" id="fd-eretry">Retry now</button></p>` : ""}
      </div>
    </form>`,
    actions: `<button class="btn" type="button" id="fd-ealert" style="margin-right:auto">+ Quiet Alert</button><button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="fd-ef">Save</button>`,
  });
  $("#fd-ealert", m.root)?.addEventListener("click", () => {
    m.close();
    Alerts.openAlertDialog({ prefill: { kind: "feed-topic", name: `${s.title} alert`, feedIds: [s.id] }, onSaved: async () => { S.alerts = await Alerts.getAlerts(); draw(); } });
  });
  $("#fd-eretry", m.root)?.addEventListener("click", async () => { m.close(); await refresh([s], true); });
  $("#fd-ef", m.root).onsubmit = async (e) => {
    e.preventDefault();
    s.title = $("#fd-et", m.root).value.trim() || s.title;
    s.folder = $("#fd-efo", m.root).value.trim();
    s.note = $("#fd-enote", m.root).value.trim();
    s.pinned = $("#fd-epin", m.root).checked;
    s.muted = $("#fd-emute", m.root).checked;
    s.autoFull = $("#fd-efull", m.root).checked;
    s.paused = $("#fd-epause", m.root).checked;
    await F.setSubs(S.subs);
    m.close(); draw();
  };
}

function dedupeItems() {
  const seen = new Set(), dupes = [];
  for (const i of all().sort((a, b) => b.date - a.date)) {
    const key = (i.link ? i.link.replace(/[?#].*$/, "").replace(/\/$/, "") : "") || i.title.trim().toLowerCase();
    if (!key) continue;
    if (seen.has(key)) dupes.push(i);
    else seen.add(key);
  }
  markReadWithUndo(dupes, dupes.length ? `Marked ${plural(dupes.length, "duplicate")} read.` : "No duplicate stories found.");
}

function moreMenu(anchor) {
  const folders = [...new Set(S.subs.map((s) => s.folder).filter(Boolean))];
  const allCollapsed = folders.length && folders.every((f) => S.collapsed.has(f));
  menu(anchor, [
    { label: "Mark everything read", icon: "check", run: () => markReadWithUndo(all(), "Marked all articles read.") },
    { label: "Mark older than 7 days read", icon: "check", run: () => markReadWithUndo(all().filter((i) => i.date && Date.now() - i.date > 7 * 864e5), "Marked articles older than 7 days read.") },
    { label: "Mark duplicate stories read", icon: "check", run: dedupeItems },
    ...(folders.length ? [{ label: allCollapsed ? "Expand all folders" : "Collapse all folders", icon: "folder", run: () => { allCollapsed ? S.collapsed.clear() : folders.forEach((f) => S.collapsed.add(f)); draw(); } }] : []),
    { label: "Private Briefing…", icon: "spark", run: () => Alerts.openBriefingModal(S.subs, S.items, S.read, minsOf, (v) => { S.view = v; S.open = null; draw(); }) },
    { label: "Kitsune Local Agent…", icon: "spark", run: () => Alerts.openAgentModal({ onDone: async () => { [S.spaces, S.alerts, S.inbox, S.read] = await Promise.all([Alerts.getSpaces(), Alerts.getAlerts(), Alerts.getInbox(), F.getRead()]); draw(); } }) },
    { label: "Quiet Custom Alerts…", icon: "clock", run: () => { S.view = "alerts"; S.open = null; draw(); } },
    { label: "New Custom Space…", icon: "plus", run: () => Alerts.openSpaceDialog({ subs: S.subs, onSaved: async (next) => { [S.spaces, S.alerts] = await Promise.all([Alerts.getSpaces(), Alerts.getAlerts()]); if (next) S.view = "sp:" + next.id; draw(); } }) },
    { label: "Keyword filters…", icon: "filter", run: rulesDialog },
    { label: "Manage feeds…", icon: "list", run: manageFeedsDialog },
    { label: "Feed health & stats…", icon: "info", run: statsDialog },
    { label: "Settings & backup…", icon: "settings", run: settingsDialog },
    { label: "Starter feeds…", icon: "plus", run: () => { S.subs.length ? starterDialog() : toast("They’re shown on the empty page."); } },
    { label: "Import OPML…", icon: "upload", run: importOpml },
    { label: "Paste OPML…", icon: "upload", run: pasteOpmlDialog },
    { label: "Export OPML", icon: "download", run: () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([F.toOpml(S.subs)], { type: "text/x-opml" })); a.download = "kitsune-feeds.opml"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); } },
    { label: "Keyboard shortcuts (?)", icon: "help", run: shortcutsDialog },
  ]);
}

function pasteOpmlDialog() {
  const m = modal({
    title: "Paste OPML XML",
    body: `<form class="form" id="fd-popml"><label class="lbl" for="fd-ptxt">OPML contents</label><textarea class="field" id="fd-ptxt" rows="8" required placeholder="<opml version=&quot;2.0&quot;>...</opml>"></textarea></form>`,
    actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="fd-popml">Preview &amp; import</button>`,
  });
  $("#fd-popml", m.root).onsubmit = (e) => {
    e.preventDefault();
    try { const txt = $("#fd-ptxt", m.root).value; m.close(); openOpmlPreview(txt); }
    catch (err) { toast(err.message); }
  };
}

function starterDialog() {
  let cat = "All";
  const m = modal({
    title: "Starter feeds", wide: true,
    body: `<div class="chips" id="fd-mcats" style="margin-bottom:12px">${starterCats().map((c) => `<button class="chip ${c === cat ? "on" : ""}" type="button" data-mcat="${esc(c)}">${esc(c)}</button>`).join("")}</div>
      <div class="fd-starters" id="fd-mgrid">${renderStarterGrid(cat, true)}</div>
      <p style="margin-top:12px"><button class="btn btn-sm" type="button" id="fd-maddall">Add all in category</button></p>`,
  });
  m.root.onclick = async (e) => {
    const mc = e.target.closest("[data-mcat]");
    if (mc) {
      cat = mc.dataset.mcat;
      $$("[data-mcat]", m.root).forEach((b) => b.classList.toggle("on", b.dataset.mcat === cat));
      $("#fd-mgrid", m.root).innerHTML = renderStarterGrid(cat, true);
      return;
    }
    if (e.target.id === "fd-maddall") {
      const btns = $$("[data-start]:not(:disabled)", m.root);
      if (!btns.length) return toast("Nothing left to add here.");
      e.target.disabled = true;
      for (const b of btns) { b.disabled = true; await addFeed(b.dataset.start, b.dataset.folder); b.textContent = "✓ added"; }
      e.target.disabled = false;
      return;
    }
    const b = e.target.closest("[data-start]");
    if (b) { b.disabled = true; await addFeed(b.dataset.start, b.dataset.folder); b.textContent = "✓ added"; }
  };
}

function rulesDialog() {
  const renderChips = (kind) => (S.rules[kind] || []).map((w, idx) => `<span class="chip">${esc(w)} <button type="button" class="fd-x" data-rk="${kind}" data-ri="${idx}" aria-label="Remove ${esc(w)}">×</button></span>`).join("") || `<span class="muted">None</span>`;
  const m = modal({
    title: "Keyword filters",
    body: `<p class="muted" style="margin-top:0">Filter your feeds locally by title, summary, or tags.</p>
      <form class="form" id="fd-rulemute"><label class="lbl" for="fd-mkw">Mute keyword (hides matching articles)</label><div style="display:flex;gap:6px"><input class="field" id="fd-mkw" placeholder="e.g. spoilers, crypto"><button class="btn">Mute</button></div></form>
      <div class="chips" id="fd-mlist" style="margin:8px 0 14px">${renderChips("mute")}</div>
      <form class="form" id="fd-rulehl"><label class="lbl" for="fd-hkw">Highlight keyword (marks matching articles with ✦)</label><div style="display:flex;gap:6px"><input class="field" id="fd-hkw" placeholder="e.g. release, tutorial"><button class="btn">Highlight</button></div></form>
      <div class="chips" id="fd-hlist" style="margin-top:8px">${renderChips("highlight")}</div>`,
  });
  const sync = async () => {
    await F.setRules(S.rules);
    $("#fd-mlist", m.root).innerHTML = renderChips("mute");
    $("#fd-hlist", m.root).innerHTML = renderChips("highlight");
    draw();
  };
  $("#fd-rulemute", m.root).onsubmit = async (e) => { e.preventDefault(); const v = $("#fd-mkw", m.root).value.trim(); if (!v) return; S.rules.mute = [...new Set([...(S.rules.mute || []), v])]; $("#fd-mkw", m.root).value = ""; await sync(); };
  $("#fd-rulehl", m.root).onsubmit = async (e) => { e.preventDefault(); const v = $("#fd-hkw", m.root).value.trim(); if (!v) return; S.rules.highlight = [...new Set([...(S.rules.highlight || []), v])]; $("#fd-hkw", m.root).value = ""; await sync(); };
  m.root.onclick = async (e) => {
    const rm = e.target.closest("[data-rk]");
    if (!rm) return;
    S.rules[rm.dataset.rk].splice(Number(rm.dataset.ri), 1);
    await sync();
  };
}

function statsDialog() {
  const items = all(), unItems = items.filter((i) => !S.read.has(i.id)), un = unItems.length;
  const unMins = unItems.reduce((a, i) => a + minsOf(i.html), 0);
  const mediaCnt = items.filter((i) => i.media?.url).length;
  const noteCnt = Object.values(S.notes).filter((n) => n?.trim()).length;
  const errs = S.subs.filter((s) => S.errors[s.id]);
  const top = [...S.subs].sort((a, b) => (S.items[b.id] || []).length - (S.items[a.id] || []).length).slice(0, 6);
  const folders = [...new Set(S.subs.map((s) => s.folder || "No folder"))].sort();
  const m = modal({
    title: "Feed health & stats", wide: true,
    body: `<div class="fd-stats">
        <div class="fd-stat"><strong>${S.subs.length}</strong><span>Feeds</span></div>
        <div class="fd-stat"><strong>${items.length}</strong><span>Cached articles</span></div>
        <div class="fd-stat"><strong>${un}</strong><span>Unread</span></div>
        <div class="fd-stat"><strong>${unMins >= 60 ? `${Math.round(unMins / 60)}h` : `${unMins}m`}</strong><span>Unread time</span></div>
        <div class="fd-stat"><strong>${Object.keys(S.stars).length}</strong><span>Starred</span></div>
        <div class="fd-stat"><strong>${noteCnt}</strong><span>With notes</span></div>
        <div class="fd-stat"><strong>${mediaCnt}</strong><span>Media</span></div>
      </div>
      ${errs.length ? `<h3 class="h3" style="margin:14px 0 6px">Feeds with errors (${errs.length})</h3><div class="fd-errlist">${errs.map((s) => `<div class="fd-errrow"><span><strong>${esc(s.title)}</strong><br><small class="muted">${esc(S.errors[s.id])}</small></span><button type="button" class="btn btn-sm" data-retry="${s.id}">Retry</button></div>`).join("")}</div>` : `<p class="muted" style="margin-top:12px">All ${S.subs.length} feeds are healthy.</p>`}
      ${folders.length ? `<h3 class="h3" style="margin:14px 0 6px">By folder</h3><div class="fd-errlist">${folders.map((f) => { const fs = S.subs.filter((s) => (s.folder || "No folder") === f); const fIds = fs.map((s) => s.id); const fTot = fIds.reduce((a, id) => a + (S.items[id] || []).length, 0); return `<div class="fd-errrow"><span>${esc(f)} <small class="muted">(${fs.length} feeds)</small></span><span class="muted">${fTot} articles · ${unreadOf(fIds)} unread</span></div>`; }).join("")}</div>` : ""}
      ${top.length ? `<h3 class="h3" style="margin:14px 0 6px">Most active feeds</h3><div class="fd-errlist">${top.map((s) => `<div class="fd-errrow"><span>${esc(s.title)}</span><span class="muted">${(S.items[s.id] || []).length} articles · ${unreadOf([s.id])} unread</span></div>`).join("")}</div>` : ""}`,
  });
  m.root.onclick = async (e) => {
    const r = e.target.closest("[data-retry]");
    if (!r) return;
    const s = subOf(r.dataset.retry);
    if (s) { m.close(); await refresh([s], true); }
  };
}

function shortcutsDialog() {
  const rows = [
    ["J / K or ] / [", "Next / previous article"],
    ["Shift + J", "Mark read & next unread"],
    ["N / P", "Next / previous unread article"],
    ["Space / Shift+Space", "Scroll article down / up"],
    ["M", "Toggle read / unread"],
    ["S", "Star / unstar article"],
    ["F", "Load full article"],
    ["V", "Read aloud / stop"],
    ["Z", "Toggle Focus mode"],
    ["W", "Cycle reader width"],
    ["Shift + T", "Cycle reader theme"],
    ["+ / -", "Increase / decrease font size"],
    ["G", "Find in article"],
    ["L", "Save to library"],
    ["C", "Copy article link"],
    ["Y", "Copy article as Markdown"],
    ["D", "Download article as .md"],
    ["O / Enter", "Open in Kitsune Browser"],
    ["Shift + O", "Open original in new tab"],
    ["X", "Open random unread article"],
    ["A", "Mark articles above as read"],
    ["E", "Mark current view as read"],
    ["Shift + A", "Mark all articles as read"],
    ["R / Shift + R", "Refresh all / current feed or folder"],
    ["I", "Feed settings & info"],
    ["B / Q", "Private Briefing / Quiet Alerts"],
    ["H / U / T", "All / Unread / Today view"],
    ["Shift + S / M / N", "Starred / Media / Notes view"],
    ["Shift + U", "Jump to next feed with unread"],
    ["Shift + B", "Kitsune Local Agent"],
    ["/", "Focus search"],
    ["Esc", "Close reader / blur search"],
  ];
  modal({
    title: "Keyboard shortcuts",
    body: `<div class="fd-keys">${rows.map(([k, d]) => `<div class="fd-keyrow"><kbd>${esc(k)}</kbd><span>${esc(d)}</span></div>`).join("")}</div>`,
  });
}

function addDialog(defaultFolder = "") {
  const m = modal({
    title: "Add a feed",
    body: `<form class="form" id="fd-af"><label class="lbl" for="fd-u">Feed or website address</label><input class="field" id="fd-u" required autofocus placeholder="example.com, reddit.com/r/books, github.com/owner/repo"><label class="lbl" for="fd-fo">Folder (optional)</label><input class="field" id="fd-fo" value="${esc(defaultFolder)}" placeholder="News, Comics, …" list="fd-fl"><datalist id="fd-fl">${[...new Set(S.subs.map((s) => s.folder).filter(Boolean))].map((f) => `<option value="${esc(f)}">`).join("")}</datalist><p class="hint">Give any site’s address (including Reddit subreddits, GitHub repos, YouTube channels, or Mastodon profiles). Kitsune finds its RSS, Atom, or JSON Feed.</p><p class="status" id="fd-as" aria-live="polite"></p></form>`,
    actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="fd-af">Add</button>`,
  });
  $("#fd-af", m.root).onsubmit = async (e) => {
    e.preventDefault();
    $("#fd-as", m.root).textContent = "Looking for a feed…";
    const ok = await addFeed($("#fd-u", m.root).value, $("#fd-fo", m.root).value.trim(), (t) => ($("#fd-as", m.root).textContent = t));
    if (ok) m.close();
  };
}
async function addFeed(input, folder = "", say) {
  try {
    const r = await F.subscribe(input, folder);
    S.subs = await F.getSubs(); S.items = await F.getItems(); S.view = "f:" + r.sub.id;
    if (r.existed) toast(`You already follow ${r.sub.title}.`); else toast(`Following ${r.sub.title}.`);
    draw(); return true;
  } catch (e) { say ? say(e.message) : toast(e.message); return false; }
}
function settingsDialog() {
  const m = modal({
    title: "Feeds settings & backup",
    body: `<div class="form">
      <label class="lbl" for="fd-refint">Background refresh interval</label>
      <select class="field" id="fd-refint">
        ${[[15, "Every 15 minutes"], [30, "Every 30 minutes (default)"], [60, "Every hour"], [0, "Manual only"]].map(([v, lbl]) => `<option value="${v}" ${Number(S.prefs.refreshMinutes ?? 30) === v ? "selected" : ""}>${lbl}</option>`).join("")}
      </select>
      <label class="lbl" for="fd-sidesort" style="margin-top:8px">Sidebar feed order</label>
      <select class="field" id="fd-sidesort">
        ${[["alpha", "Alphabetical (pinned first)"], ["unread", "Most unread first"]].map(([v, lbl]) => `<option value="${v}" ${(S.prefs.sidebarSort || "alpha") === v ? "selected" : ""}>${lbl}</option>`).join("")}
      </select>
      <label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="fd-markopen" ${S.prefs.markOnOpen !== false ? "checked" : ""}> Mark article read when opened</label>
      <label style="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox" id="fd-markscroll" ${S.prefs.markOnScroll ? "checked" : ""}> Mark article read when scrolled to bottom</label>
      <hr style="border:0;border-top:1px solid rgba(127,127,160,.25);margin:14px 0">
      <p class="muted" style="margin:0 0 10px">Export or restore all your feed subscriptions, starred articles, personal notes, keyword filters, and reader preferences as a JSON file.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn" id="fd-bkexp">Export JSON backup</button>
        <button type="button" class="btn" id="fd-bkimp">Restore JSON backup…</button>
        <button type="button" class="btn" id="fd-mdexp">Export Starred &amp; Notes (.md)</button>
        <button type="button" class="btn" id="fd-htmlexp">Export Starred (.html)</button>
      </div>
      <hr style="border:0;border-top:1px solid rgba(127,127,160,.25);margin:14px 0">
      <p class="muted" style="margin:0 0 10px">Maintenance: ${Object.keys(S.full).length} full articles in memory · ${S.read.size} read IDs tracked.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn" id="fd-clrfull">Clear full-article cache</button>
        <button type="button" class="btn" id="fd-clrmpos">Clear media positions</button>
        <button type="button" class="btn" id="fd-pruneold">Prune old read (&gt;30d)</button>
        <button type="button" class="btn" id="fd-rstprefs">Reset reader preferences</button>
      </div>
    </div>`,
  });
  $("#fd-clrfull", m.root).onclick = () => { S.full = {}; toast("Cleared full-article cache."); if (S.open) fillReader(); };
  $("#fd-clrmpos", m.root).onclick = async () => { S.mediaPos = {}; await F.setMediaPos({}); toast("Cleared saved media positions."); };
  $("#fd-pruneold", m.root).onclick = async () => {
    const cutoff = Date.now() - 30 * 864e5;
    let pruned = 0;
    for (const s of S.subs) {
      const before = (S.items[s.id] || []).length;
      S.items[s.id] = (S.items[s.id] || []).filter((it) => !S.read.has(it.id) || S.stars[it.id] || S.notes[it.id]?.trim() || !it.date || it.date >= cutoff);
      pruned += before - S.items[s.id].length;
    }
    if (!pruned) return toast("No old read articles to prune.");
    await F.setItems(S.items);
    draw(); toast(`Pruned ${plural(pruned, "old read article")}.`);
  };
  $("#fd-rstprefs", m.root).onclick = async () => {
    await F.setReaderPrefs({});
    S.prefs = await F.getReaderPrefs();
    m.close(); draw(); toast("Reader preferences reset to defaults.");
  };
  $("#fd-markopen", m.root).onchange = async (e) => { S.prefs.markOnOpen = e.target.checked; await F.setReaderPrefs(S.prefs); };
  $("#fd-markscroll", m.root).onchange = async (e) => { S.prefs.markOnScroll = e.target.checked; await F.setReaderPrefs(S.prefs); };
  $("#fd-refint", m.root).onchange = async (e) => {
    S.prefs.refreshMinutes = Number(e.target.value);
    await F.setReaderPrefs(S.prefs);
    toast("Refresh interval updated.");
  };
  $("#fd-sidesort", m.root).onchange = async (e) => {
    S.prefs.sidebarSort = e.target.value;
    await F.setReaderPrefs(S.prefs);
    draw();
  };
  $("#fd-bkexp", m.root).onclick = () => {
    const payload = { version: 1, exportedAt: Date.now(), subs: S.subs, stars: S.stars, notes: S.notes, rules: S.rules, prefs: S.prefs };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    a.download = `kitsune-feeds-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  };
  $("#fd-mdexp", m.root).onclick = () => {
    const byId = new Map(allWithStarred().map((x) => [x.id, x]));
    const ids = [...new Set([...Object.keys(S.stars), ...Object.keys(S.notes).filter((k) => S.notes[k]?.trim())])];
    if (!ids.length) return toast("No starred articles or notes to export yet.");
    const sections = ids.map((id) => {
      const it = byId.get(id), note = S.notes[id]?.trim();
      if (!it) return note ? `## Note (${id})\n\n${note}\n` : "";
      const meta = [subOf(it.feed)?.title || it.feedTitle, it.date ? new Date(it.date).toLocaleDateString() : ""].filter(Boolean).join(" · ");
      return `## [${it.title}](${it.link || ""})\n${meta ? `*${meta}*\n` : ""}${S.stars[id] ? "★ Starred\n" : ""}${note ? `\n> ${note.replace(/\n/g, "\n> ")}\n` : ""}`;
    }).filter(Boolean);
    const md = `# Kitsune Feeds — Starred & Notes\n\n${sections.join("\n---\n\n")}`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([md], { type: "text/markdown;charset=utf-8" }));
    a.download = `kitsune-reading-notes-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  };
  $("#fd-htmlexp", m.root).onclick = () => {
    const items = Object.values(S.stars);
    if (!items.length) return toast("No starred articles to export yet.");
    const rows = items.map((it) => `    <DT><A HREF="${esc(it.link || "")}" ADD_DATE="${Math.floor((it.date || Date.now()) / 1000)}">${esc(it.title)}</A>`).join("\n");
    const html = `<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">\n<TITLE>Kitsune Starred Articles</TITLE>\n<H1>Kitsune Starred Articles</H1>\n<DL><p>\n${rows}\n</DL><p>`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    a.download = `kitsune-starred-${new Date().toISOString().slice(0, 10)}.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  };
  $("#fd-bkimp", m.root).onclick = () => {
    const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".json,application/json";
    inp.onchange = async () => {
      try {
        const data = JSON.parse(await inp.files[0].text());
        if (!Array.isArray(data.subs)) throw new Error("Invalid Kitsune Feeds backup file.");
        const have = new Set(S.subs.map((s) => s.url));
        let added = 0;
        for (const s of data.subs) if (s?.url && !have.has(s.url)) { S.subs.push(s); added++; }
        if (data.stars) S.stars = { ...S.stars, ...data.stars };
        if (data.notes) S.notes = { ...S.notes, ...data.notes };
        if (data.rules) {
          S.rules.mute = [...new Set([...(S.rules.mute || []), ...(data.rules.mute || [])])];
          S.rules.highlight = [...new Set([...(S.rules.highlight || []), ...(data.rules.highlight || [])])];
        }
        if (data.prefs) S.prefs = { ...S.prefs, ...data.prefs };
        await Promise.all([F.setSubs(S.subs), F.setStars(S.stars), F.setNotes(S.notes), F.setRules(S.rules), F.setReaderPrefs(S.prefs)]);
        m.close(); draw();
        toast(`Restored backup (+${plural(added, "feed")}).`);
        if (added) refresh(S.subs.filter((s) => !S.items[s.id]));
      } catch (err) { toast(err.message); }
    };
    inp.click();
  };
}

function manageFeedsDialog() {
  if (!S.subs.length) return toast("No feeds to manage yet.");
  let filter = "";
  const m = modal({
    title: `Manage feeds (${S.subs.length})`, wide: true,
    body: `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
        <input class="field" id="fd-mfq" type="search" placeholder="Filter feeds…" style="flex:1;min-width:180px">
        <button type="button" class="btn btn-sm" id="fd-mfall">Select all</button>
        <button type="button" class="btn btn-sm" id="fd-mfnone">None</button>
      </div>
      <div class="fd-errlist" id="fd-mflist" style="max-height:280px;overflow:auto"></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px">
        <button type="button" class="btn btn-sm" data-mfa="folder">Move to folder…</button>
        <button type="button" class="btn btn-sm" data-mfa="mute">Toggle mute</button>
        <button type="button" class="btn btn-sm" data-mfa="pause">Toggle pause</button>
        <button type="button" class="btn btn-sm" data-mfa="refresh">Refresh selected</button>
        <button type="button" class="btn btn-sm" data-mfa="del" style="color:#ff8a8a">Unsubscribe</button>
      </div>`,
  });
  const selected = new Set();
  const renderRows = () => {
    const q = filter.toLowerCase();
    const list = sortedSubs(S.subs).filter((s) => !q || (s.title + " " + (s.folder || "")).toLowerCase().includes(q));
    $("#fd-mflist", m.root).innerHTML = list.map((s) => `<label class="fd-errrow" style="cursor:pointer">
      <span style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-mfid="${esc(s.id)}" ${selected.has(s.id) ? "checked" : ""}><span><strong>${esc(s.title)}</strong>${s.muted ? " 🔇" : ""}${s.pinned ? " 📌" : ""}<br><small class="muted">${esc(s.folder || "No folder")} · ${unreadOf([s.id])} unread</small></span></span>
      <span class="muted" style="font-size:12px">${(S.items[s.id] || []).length} items</span>
    </label>`).join("") || `<p class="muted">No feeds match.</p>`;
  };
  renderRows();
  $("#fd-mfq", m.root).oninput = (e) => { filter = e.target.value; renderRows(); };
  $("#fd-mfall", m.root).onclick = () => { $$("[data-mfid]", m.root).forEach((c) => { c.checked = true; selected.add(c.dataset.mfid); }); };
  $("#fd-mfnone", m.root).onclick = () => { selected.clear(); $$("[data-mfid]", m.root).forEach((c) => (c.checked = false)); };
  m.root.onchange = (e) => { const c = e.target.closest("[data-mfid]"); if (c) { c.checked ? selected.add(c.dataset.mfid) : selected.delete(c.dataset.mfid); } };
  m.root.onclick = async (e) => {
    const act = e.target.closest("[data-mfa]")?.dataset.mfa;
    if (!act) return;
    if (!selected.size) return toast("Select at least one feed.");
    const picked = S.subs.filter((s) => selected.has(s.id));
    if (act === "folder") {
      const f = prompt("Folder name (leave empty for none)", picked[0]?.folder || "");
      if (f == null) return;
      picked.forEach((s) => (s.folder = f.trim()));
      await F.setSubs(S.subs); draw(); renderRows(); toast(`Moved ${plural(picked.length, "feed")}.`);
    } else if (act === "mute") {
      picked.forEach((s) => (s.muted = !s.muted));
      await F.setSubs(S.subs); draw(); renderRows();
    } else if (act === "pause") {
      picked.forEach((s) => (s.paused = !s.paused));
      await F.setSubs(S.subs); draw(); renderRows();
    } else if (act === "refresh") {
      m.close(); await refresh(picked, true);
    } else if (act === "del") {
      S.subs = S.subs.filter((s) => !selected.has(s.id));
      selected.forEach((id) => delete S.items[id]);
      if (S.view.startsWith("f:") && selected.has(S.view.slice(2))) S.view = "all";
      await Promise.all([F.setSubs(S.subs), F.setItems(S.items)]);
      selected.clear(); draw(); renderRows(); toast(`Unsubscribed from ${plural(picked.length, "feed")}.`);
    }
  };
}

function openOpmlPreview(text) {
  const parsed = F.parseOpml(text), have = new Set(S.subs.map((s) => s.url));
  const fresh = parsed.filter((f) => f.url && !have.has(f.url));
  if (!fresh.length) return toast(`All ${parsed.length} feeds in that OPML file are already in your list.`);
  const folders = [...new Set(fresh.map((f) => f.folder).filter(Boolean))];
  const m = modal({
    title: "Import OPML",
    body: `<p style="margin-top:0">Found <strong>${plural(parsed.length, "feed")}</strong> (${plural(fresh.length, "new feed")} across ${plural(folders.length, "folder")}).</p>
      <div class="fd-errlist" style="max-height:220px;overflow:auto">${fresh.slice(0, 40).map((f) => `<div class="fd-errrow"><span>${esc(f.title || host(f.url))}</span><span class="muted">${esc(f.folder || "No folder")}</span></div>`).join("")}${fresh.length > 40 ? `<p class="muted">…and ${fresh.length - 40} more</p>` : ""}</div>`,
    actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" type="button" id="fd-opmlgo">Import ${fresh.length} feeds</button>`,
  });
  $("#fd-opmlgo", m.root).onclick = async () => {
    for (const f of fresh) S.subs.push({ id: "f" + F.hash(f.url), url: f.url, title: f.title || host(f.url), site: f.site, folder: f.folder || "", added: Date.now() });
    await F.setSubs(S.subs); m.close(); draw();
    toast(`Added ${plural(fresh.length, "feed")}. Loading their articles…`);
    refresh(S.subs.filter((s) => !S.items[s.id]));
  };
}

function importOpml() {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".opml,.xml,text/xml";
  inp.onchange = async () => {
    try { openOpmlPreview(await inp.files[0].text()); } catch (e) { toast(e.message); }
  };
  inp.click();
}

async function refresh(subs, loud = false) {
  if (S.busy || !subs.length) return; S.busy = true;
  const btn = $('[data-a="refresh"]', root); btn?.classList.add("spin");
  let i = 0, done = 0, fresh = 0;
  const work = async () => {
    while (i < subs.length) {
      const s = subs[i++];
      try {
        const f = await F.loadFeed(s.url); delete S.errors[s.id];
        const known = new Set((S.items[s.id] || []).map((x) => x.id)); fresh += f.items.filter((x) => !known.has(x.id) && !S.read.has(x.id)).length;
        S.items[s.id] = F.mergeFeedItems(S.items[s.id], f.items); s.checked = Date.now();
        if (!s.site && f.site) s.site = f.site;
        if (!s.title && f.title) s.title = f.title;
        if (!s.icon && f.icon) s.icon = f.icon;
        if (!s.description && f.description) s.description = f.description;
      } catch (e) { S.errors[s.id] = e.message; s.checked = Date.now(); }
      done++;
      if (btn) btn.title = `Refreshing ${done}/${subs.length}…`;
    }
  };
  await Promise.all([work(), work(), work(), work()]);
  await Promise.all([F.setItems(S.items), F.setSubs(S.subs)]);
  await Alerts.evaluateFeedAlerts(S.subs, S.items, S.read);
  [S.alerts, S.inbox] = await Promise.all([Alerts.getAlerts(), Alerts.getInbox()]);
  S.busy = false;
  if (root?.isConnected) { const keepOpen = S.open; draw(); S.open = keepOpen; if (loud) toast(fresh ? `${plural(fresh, "new article")}.` : "Nothing new."); }
}

function bindKeys() {
  if (keyHandler) removeEventListener("keydown", keyHandler);
  keyHandler = (e) => {
    if (!root?.isConnected || !location.hash.startsWith("#feeds") || e.metaKey || e.ctrlKey || e.altKey || document.querySelector(".modal")) return;
    if (e.target.matches?.("input, textarea, select")) { if (e.key === "Escape") e.target.blur(); return; }
    const l = list(), idx = l.findIndex((x) => x.id === S.open), k = e.key;
    if (k === "j" || k === "k" || k === "]" || k === "[") { e.preventDefault(); const step = (k === "j" || k === "]") ? 1 : -1; const n = l[Math.max(0, Math.min(l.length - 1, idx + step))]; if (n) { openArticle(n.id); $(`[data-id="${CSS.escape(n.id)}"]`, root)?.scrollIntoView({ block: "nearest" }); } }
    else if (k === "J" && S.open) { e.preventDefault(); $('[data-a="markNext"]', root)?.click(); }
    else if (k === "n" || k === "p") {
      e.preventDefault();
      const dir = k === "n" ? 1 : -1, start = idx < 0 ? (dir > 0 ? -1 : l.length) : idx;
      let hit = null;
      for (let step = 1; step <= l.length; step++) {
        const cand = l[(start + dir * step + l.length) % l.length];
        if (cand && !S.read.has(cand.id)) { hit = cand; break; }
      }
      if (hit) { openArticle(hit.id); $(`[data-id="${CSS.escape(hit.id)}"]`, root)?.scrollIntoView({ block: "nearest" }); }
      else toast("No unread articles in this view.");
    }
    else if (k === " " && S.open) { e.preventDefault(); const rd = $("#fd-read", root); if (rd) rd.scrollBy({ top: (e.shiftKey ? -1 : 1) * Math.round(rd.clientHeight * 0.8), behavior: "smooth" }); }
    else if (k === "m" && S.open) { S.read.has(S.open) ? S.read.delete(S.open) : S.read.add(S.open); F.setRead(S.read); refreshKeep(); }
    else if (k === "s" && S.open) $('[data-a="star"]', root)?.click();
    else if (k === "f" && S.open) $('[data-a="full"]', root)?.click();
    else if (k === "v" && S.open) $('[data-a="say"]', root)?.click();
    else if (k === "z" && S.open) $('[data-a="focus"]', root)?.click();
    else if (k === "w" && S.open) { const ord = ["narrow", "medium", "wide"]; S.prefs.width = ord[(ord.indexOf(S.prefs.width || "medium") + 1) % ord.length]; F.setReaderPrefs(S.prefs); fillReader(); toast(`Width: ${S.prefs.width}`); }
    else if ((k === "+" || k === "=" || k === "-") && S.open) { const sz = [15, 17, 19, 21]; const cur = sz.indexOf(Number(S.prefs.size) || 17); const next = sz[Math.max(0, Math.min(sz.length - 1, (cur < 0 ? 1 : cur) + (k === "-" ? -1 : 1)))]; S.prefs.size = next; F.setReaderPrefs(S.prefs); fillReader(); toast(`Font size: ${next}px`); }
    else if (k === "g" && S.open) { e.preventDefault(); $('[data-a="find"]', root)?.click(); }
    else if ((k === "o" || k === "Enter") && S.open) $('[data-a="open"]', root)?.click();
    else if (k === "O" && S.open) { const art = allWithStarred().find((x) => x.id === S.open); if (art?.link && /^https?:/.test(art.link)) window.open(art.link, "_blank", "noopener,noreferrer"); }
    else if (k === "x") $('[data-a="randomUnread"]', root)?.click();
    else if (k === "r") refresh(S.subs.filter((s) => !s.paused), true);
    else if (k === "R") {
      if (S.view.startsWith("f:")) { const s = subOf(S.view.slice(2)); if (s) refresh([s], true); }
      else if (S.view.startsWith("d:")) refresh(S.subs.filter((s) => s.folder === S.view.slice(2)), true);
      else refresh(S.subs.filter((s) => !s.paused), true);
    }
    else if (k === "i") {
      const fid = S.view.startsWith("f:") ? S.view.slice(2) : allWithStarred().find((x) => x.id === S.open)?.feed;
      if (fid && subOf(fid)) editFeedDialog(fid);
    }
    else if (k === "b") $('[data-a="briefing"]', root)?.click();
    else if (k === "q") { stopSpeech(); S.view = "alerts"; S.open = null; draw(); }
    else if (k === "h") { stopSpeech(); S.view = "all"; S.open = null; draw(); }
    else if (k === "u") { stopSpeech(); S.view = "unread"; S.open = null; draw(); }
    else if (k === "t") { stopSpeech(); S.view = "today"; S.open = null; draw(); }
    else if (k === "S") { stopSpeech(); S.view = "starred"; S.open = null; draw(); }
    else if (k === "M") { stopSpeech(); S.view = "media"; S.open = null; draw(); }
    else if (k === "N") { stopSpeech(); S.view = "notes"; S.open = null; draw(); }
    else if (k === "T" && S.open) { const th = ["auto", "sepia", "paper", "night"]; S.prefs.theme = th[(th.indexOf(S.prefs.theme || "auto") + 1) % th.length]; F.setReaderPrefs(S.prefs); fillReader(); toast(`Theme: ${S.prefs.theme}`); }
    else if (k === "U") {
      const withUn = sortedSubs(S.subs).filter((s) => !s.muted && unreadOf([s.id]) > 0);
      if (!withUn.length) return toast("No feeds with unread articles.");
      const curIdx = S.view.startsWith("f:") ? withUn.findIndex((s) => s.id === S.view.slice(2)) : -1;
      const next = withUn[(curIdx + 1) % withUn.length];
      stopSpeech(); S.view = "f:" + next.id; S.open = null; draw();
    }
    else if (k === "B") Alerts.openAgentModal({ onDone: async () => { [S.missions, S.spaces, S.alerts, S.inbox, S.read] = await Promise.all([Alerts.getMissions(), Alerts.getSpaces(), Alerts.getAlerts(), Alerts.getInbox(), F.getRead()]); draw(); } });
    else if (k === "l" && S.open) $('[data-a="lib"]', root)?.click();
    else if (k === "c" && S.open) $('[data-a="copy"]', root)?.click();
    else if (k === "y" && S.open) $('[data-a="copymd"]', root)?.click();
    else if (k === "d" && S.open) $('[data-a="dlmd"]', root)?.click();
    else if (k === "a" && S.open) $('[data-a="above"]', root)?.click();
    else if (k === "e") markReadWithUndo(list());
    else if (k === "A") markReadWithUndo(all(), "Marked all articles read.");
    else if (k === "/") { e.preventDefault(); $("#fd-q", root)?.focus(); }
    else if (k === "?") { e.preventDefault(); shortcutsDialog(); }
    else if (k === "Escape" && S.focus) { S.focus = false; $(".fd", root)?.classList.remove("fd-focus"); fillReader(); }
    else if (k === "Escape" && S.open) { stopSpeech(); S.open = null; draw(); }
    else if (k === "Escape" && (S.q || S.tag)) { S.q = ""; S.tag = ""; draw(); }
  };
  addEventListener("keydown", keyHandler);
  addEventListener("hashchange", () => { if (!location.hash.startsWith("#feeds") && /Feeds · Kitsune$/.test(document.title)) document.title = "Kitsune"; }, { once: true });
}
