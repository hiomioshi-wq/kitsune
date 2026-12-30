// Kitsune Daemons v2 · Automation Control Center
// 15 built-in daemon kinds, quiet hours, persistent activity log, 1-click templates,
// edit/duplicate/export/import, and an expanded sealed-sandbox JavaScript API.
import { $, $$, esc, icon, toast, modal, uid, api, clamp, today, fmtMinutes, plural } from "./util.js";
import { kvGet, kvSet, lib } from "./store.js";
import { getSubs, getItems, getRead } from "./feedlib.js";

const LOG_KEY = "daemonLog";
const CFG_KEY = "daemonConfig";

export const KINDS = {
  watch: { name: "Watch a page", hint: "Tells you when a page's text changes (optionally just one part of it, by CSS selector)." },
  keyword: { name: "Keyword / Price alert", hint: "Watches a page for a keyword to appear/disappear, or a price matching a target threshold (e.g. < 20)." },
  uptime: { name: "Site uptime monitor", hint: "Checks if a URL responds cleanly, measures latency (ms), and alerts on downtime or recovery." },
  json: { name: "JSON API watcher", hint: "Polls a JSON URL, reads a dot-path field (e.g. tag_name or data.price), and alerts when it changes." },
  feed: { name: "Feed alerts", hint: "Tells you when an RSS or Atom feed has a new post." },
  script: { name: "Script daemon", hint: "Runs your JS in a sealed sandbox. API: await kb.fetch(url), await kb.json(url), kb.notify(text), await kb.get(k), kb.set(k,v), kb.log(text), kb.hash(str), kb.now()." },
  pace: { name: "Reading pace nudge", hint: "Nudges you once a day if a chosen hour arrives with no reading session logged today." },
  goal: { name: "Daily reading goal", hint: "Tracks your daily pages or minutes target and cheers you on when you hit it." },
  countdown: { name: "Release countdown", hint: "Counts down to a target date (e.g. next volume release) and alerts at 30d, 7d, 3d, 1d, and day-of." },
  series: { name: "Series next-volume finder", hint: "Scans AniList-linked manga series on your shelf for the next missing volume." },
  digest: { name: "Feed digester", hint: "Counts unread items across your feed subscriptions and speaks up past a threshold." },
  weekly: { name: "Weekly reading report", hint: "Once a week, summarizes pages, reading time, and titles finished over the last 7 days." },
  hydrate: { name: "Break / eye-rest timer", hint: "Gentle ergonomic break reminder while Kitsune is actively open (e.g. every 20 or 30 min)." },
  bookmark: { name: "Stale bookmark audit", hint: "Checks your saved bookmarks and reports links older than a chosen number of days." },
  cache: { name: "Browser health guard", hint: "Monitors browser history and Research Board size so everything stays snappy." },
};

const TEMPLATES = [
  { name: "xkcd New Comic", kind: "json", url: "https://xkcd.com/info.0.json", path: "num", every: 120, desc: "Checks xkcd's official JSON API for a new comic number." },
  { name: "GitHub Release Watch", kind: "json", url: "https://api.github.com/repos/vercel/next.js/releases/latest", path: "tag_name", every: 180, desc: "Tracks the latest release tag on any GitHub repo." },
  { name: "HN Top Story Alert", kind: "script", every: 60, desc: "Polls Hacker News Firebase API for the #1 front-page story.", code: `const ids = await kb.json("https://hacker-news.firebaseio.com/v0/topstories.json");\nconst top = await kb.json("https://hacker-news.firebaseio.com/v0/item/" + ids[0] + ".json");\nif (top && await kb.get("last") !== top.id) {\n  kb.set("last", top.id);\n  kb.notify("HN #1: " + top.title);\n  kb.log("Top: " + top.title);\n}` },
  { name: "20-20-20 Eye Rest", kind: "hydrate", every: 20, message: "Look 20 feet away for 20 seconds — rest your eyes!", desc: "Ergonomic eye-rest nudge every 20 active minutes." },
  { name: "Daily 20-Min Goal", kind: "goal", every: 60, goalType: "minutes", goalTarget: 20, desc: "Celebrates when you hit 20 minutes of reading/listening today." },
  { name: "Evening Streak Guard", kind: "pace", every: 60, hour: 20, desc: "Gentle nudge after 8 PM if you haven't read yet today." },
  { name: "Feed Overflow Digest", kind: "digest", every: 120, minUnread: 15, desc: "Alerts when 15+ unread posts pile up across feeds." },
  { name: "Series Gap Finder", kind: "series", every: 720, maxGaps: 5, desc: "Scans AniList-linked manga for missing next volumes." },
  { name: "Weekly Reading Recap", kind: "weekly", every: 360, day: 1, desc: "Every Monday: pages, minutes, and finished titles." },
  { name: "Site Uptime Check", kind: "uptime", url: "https://example.com", every: 30, desc: "Pings a site and alerts if it goes down or comes back up." },
];

export const all = async () => (await kvGet("daemons", [])) || [];
const save = (list) => kvSet("daemons", list);
async function update(id, patch) {
  const l = await all();
  await save(l.map((d) => (d.id === id ? { ...d, ...patch } : d)));
}

const getCfg = async () => ({ paused: false, quietOn: false, quietStart: 23, quietEnd: 7, desktop: true, ...((await kvGet(CFG_KEY, {})) || {}) });
const saveCfg = (c) => kvSet(CFG_KEY, c);

const getLog = async () => ((await kvGet(LOG_KEY, [])) || []);
async function pushLog(entry) {
  const log = await getLog();
  log.unshift({ t: Date.now(), ...entry });
  await kvSet(LOG_KEY, log.slice(0, 80));
}

import { inQuietHours as alertsQuietHours } from "./alerts.js";
const inQuietHours = (cfg) => alertsQuietHours({
  quietHours: !!cfg?.quietOn,
  quietStart: `${String(clamp(Number.isFinite(+cfg?.quietStart) ? +cfg.quietStart : 23, 0, 23)).padStart(2, "0")}:00`,
  quietEnd: `${String(clamp(Number.isFinite(+cfg?.quietEnd) ? +cfg.quietEnd : 7, 0, 23)).padStart(2, "0")}:00`,
});

import { hashStr as _fnv } from "./util.js";
const hash = (s) => _fnv(s).toString(36);

function getDotPath(obj, path) {
  if (!path) return obj;
  return String(path).split(".").reduce((cur, key) => (cur == null ? undefined : cur[key]), obj);
}

export function seriesGaps(items, max = 5) {
  const own = new Map();
  for (const it of items || []) {
    if (it?.type !== "manga" || !it.link?.anilistId) continue;
    const n = Number(it.volume) > 0 ? Number(it.volume) : Number((String(it.title).match(/(?:vol(?:ume)?\.?|#|v)\s*0*(\d{1,3})\b/i) || String(it.title).match(/\b0*(\d{1,3})\s*$/) || [])[1] || 0);
    if (!(n >= 1 && n <= 999)) continue;
    const k = "al" + it.link.anilistId;
    if (!own.has(k)) own.set(k, { title: it.link.title || it.series || it.title, nums: new Set() });
    own.get(k).nums.add(n);
  }
  const gaps = [];
  for (const g of own.values()) {
    const have = [...g.nums].sort((a, b) => a - b);
    let next = have[0];
    while (g.nums.has(next)) next++;
    gaps.push({ title: g.title, next, have });
  }
  return gaps.sort((a, b) => a.next - b.next).slice(0, max);
}

async function notify(d, text, cfgOverride = null) {
  const cfg = cfgOverride || (await getCfg());
  if (inQuietHours(cfg) && !d.quietBypass) return;
  toast(`${d.name}: ${text}`, {
    ms: 8000,
    action: d.url ? "Open" : undefined,
    onAction: d.url ? () => (location.hash = "web/" + encodeURIComponent(d.url)) : undefined,
  });
  if (cfg.desktop !== false && "Notification" in window && Notification.permission === "granted" && document.hidden) {
    try { new Notification(d.name, { body: text, icon: "/icon-192.png" }); } catch {}
  }
}

function fmtAgo(ts) {
  if (!ts) return "never";
  const s = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
}

function fmtNext(d) {
  if (!d.enabled) return "paused";
  const due = (d.lastRun || 0) + Math.max(5, d.every || 30) * 60_000;
  const left = due - Date.now();
  if (left <= 0) return "due now";
  const m = Math.ceil(left / 60_000);
  return m < 60 ? `in ${m}m` : `in ${Math.round(m / 60)}h`;
}

async function runOne(d) {
  if (!d) return;
  const t0 = performance.now();
  let status = "ok";
  let msg = "Done";
  let alerted = false;
  const cfg = await getCfg();

  const fire = async (text, urlOverride) => {
    alerted = true;
    status = "alert";
    await notify(urlOverride ? { ...d, url: urlOverride } : d, text, cfg);
  };

  try {
    if (d.kind === "watch") {
      const r = await api("browse?url=" + encodeURIComponent(d.url));
      let text = r.text || "";
      if (r.html) {
        const doc = new DOMParser().parseFromString(r.html, "text/html");
        doc.querySelectorAll("script,style,noscript").forEach((n) => n.remove());
        text = ((d.selector && doc.querySelector(d.selector)) || doc.body)?.textContent.replace(/\s+/g, " ").trim() || "";
      }
      const h = hash(text);
      if (d.state && d.state !== h) await fire("the page changed.");
      msg = alerted ? "Page changed!" : `Checked · ${text.length.toLocaleString()} chars`;
      await update(d.id, { state: h });
    } else if (d.kind === "keyword") {
      const r = await api("browse?url=" + encodeURIComponent(d.url));
      let text = r.text || "";
      if (r.html) {
        const doc = new DOMParser().parseFromString(r.html, "text/html");
        doc.querySelectorAll("script,style,noscript").forEach((n) => n.remove());
        text = ((d.selector && doc.querySelector(d.selector)) || doc.body)?.textContent.replace(/\s+/g, " ").trim() || "";
      }
      const kw = (d.keyword || "").trim();
      const mode = d.kwMode || "contains";
      let hit = false;
      if (mode === "price-lt" || mode === "price-gt") {
        const num = parseFloat(kw.replace(/[^0-9.]/g, ""));
        const prices = [...text.matchAll(/\$\s*([\d,]+(?:\.\d{1,2})?)/g)].map((m) => parseFloat(m[1].replace(/,/g, ""))).filter((x) => Number.isFinite(x) && x > 0);
        if (prices.length && Number.isFinite(num)) {
          const match = mode === "price-lt" ? prices.find((p) => p <= num) : prices.find((p) => p >= num);
          if (match != null) { hit = true; msg = `Price $${match} matched (${mode === "price-lt" ? "≤" : "≥"} $${num})`; }
          else msg = `No price match (saw ${prices.slice(0, 3).map((p) => "$" + p).join(", ")})`;
        } else msg = "No prices found on page";
      } else {
        const has = kw && text.toLowerCase().includes(kw.toLowerCase());
        hit = mode === "missing" ? !has : has;
        msg = hit ? `Matched “${kw}” (${mode})` : `No match for “${kw}”`;
      }
      const sig = `${hit}`;
      if (hit && d.state !== sig) await fire(msg);
      await update(d.id, { state: sig });
    } else if (d.kind === "uptime") {
      const p0 = performance.now();
      let up = false, code = 0;
      try {
        const r = await api("browse?url=" + encodeURIComponent(d.url));
        code = r.status || 200;
        up = code < 400;
      } catch { up = false; }
      const lat = Math.round(performance.now() - p0);
      if (d.state === "up" && !up) await fire(`DOWN (${code || "unreachable"})`);
      else if (d.state === "down" && up) await fire(`RECOVERED (${code} · ${lat} ms)`);
      msg = up ? `UP · ${code} · ${lat} ms` : `DOWN · ${code || "unreachable"}`;
      if (!up) status = "error";
      await update(d.id, { state: up ? "up" : "down" });
    } else if (d.kind === "json") {
      const raw = await fetch("/api/browse/raw?url=" + encodeURIComponent(d.url)).then((r) => r.text());
      const data = JSON.parse(raw);
      const val = getDotPath(data, d.path);
      const s = typeof val === "object" ? JSON.stringify(val) : String(val ?? "");
      if (d.state != null && d.state !== "" && d.state !== s) await fire(`${d.path || "value"} changed: ${s.slice(0, 120)}`);
      msg = `${d.path || "root"} = ${s.slice(0, 100)}`;
      await update(d.id, { state: s });
    } else if (d.kind === "feed") {
      const xml = await api("feed?url=" + encodeURIComponent(d.url));
      const doc = new DOMParser().parseFromString(xml, "application/xml");
      const first = doc.querySelector("item, entry");
      const title = first?.querySelector("title")?.textContent.trim() || "";
      const link = first?.querySelector("link")?.getAttribute("href") || first?.querySelector("link")?.textContent || "";
      if (d.state && title && d.state !== title) await fire(`new post: ${title}`, link || d.url);
      msg = title ? `Latest: ${title}` : "No posts";
      await update(d.id, { state: title });
    } else if (d.kind === "pace") {
      const hour = clamp(Number.isFinite(+d.hour) ? +d.hour : 20, 0, 23);
      const day = ((await kvGet("stats", { days: {} })).days || {})[today()] || {};
      const read = !!(day.pages || day.secs > 60 || day.listen > 60);
      const due = new Date().getHours() >= hour;
      if (due && d.state !== today()) {
        if (!read) await fire("no reading session yet today — a few pages keeps the streak alive.");
        await update(d.id, { state: today() });
        msg = read ? "Read today" : "Nudged";
      } else msg = read ? "Read today" : d.state === today() ? "Done for today" : `Waiting until ${hour}:00`;
    } else if (d.kind === "goal") {
      const day = ((await kvGet("stats", { days: {} })).days || {})[today()] || {};
      const isMin = d.goalType !== "pages";
      const target = Math.max(1, +d.goalTarget || (isMin ? 20 : 15));
      const cur = isMin ? Math.round(((day.secs || 0) + (day.listen || 0)) / 60) : (day.pages || 0);
      const hit = cur >= target;
      const sig = `${today()}:${hit}`;
      if (hit && d.state !== sig) await fire(`Goal hit! ${cur}/${target} ${isMin ? "min" : "pages"} today 🎉`);
      msg = `${cur}/${target} ${isMin ? "min" : "pages"} today${hit ? " ✓" : ""}`;
      await update(d.id, { state: hit ? sig : today() });
    } else if (d.kind === "countdown") {
      const target = new Date((d.targetDate || "") + "T00:00:00");
      if (isNaN(target)) throw new Error("Invalid target date");
      const nowD = new Date(); nowD.setHours(0, 0, 0, 0);
      const days = Math.round((target - nowD) / 86400_000);
      const sig = `${today()}:${days}`;
      if ([30, 7, 3, 1, 0].includes(days) && d.state !== sig) {
        await fire(days === 0 ? "It's today! 🎉" : `${plural(days, "day")} left!`);
      }
      msg = days > 0 ? `${plural(days, "day")} left (${d.targetDate})` : days === 0 ? "Today!" : `${Math.abs(days)}d ago`;
      await update(d.id, { state: sig });
    } else if (d.kind === "series") {
      const gaps = seriesGaps(lib.items, clamp(+d.maxGaps || 5, 1, 20));
      if (gaps.length) await fire("next to get: " + gaps.map((g) => `${g.title} vol ${g.next}`).join("; "));
      msg = gaps.length ? ("Next: " + gaps.map((g) => `${g.title} vol ${g.next}`).join("; ")).slice(0, 200) : "No gaps found";
    } else if (d.kind === "digest") {
      const [subs, items, read] = await Promise.all([getSubs(), getItems(), getRead()]);
      const rows = subs.map((s) => ({ title: s.title, n: (items[s.id] || []).filter((i) => !read.has(i.id)).length })).filter((r) => r.n).sort((a, b) => b.n - a.n);
      const total = rows.reduce((t, r) => t + r.n, 0);
      if (total >= clamp(+d.minUnread || 10, 1, 999) && d.state !== String(total)) {
        await fire(`${total} unread across ${plural(rows.length, "feed")} — biggest: ${rows[0].title} (${rows[0].n})`);
      }
      await update(d.id, { state: String(total) });
      msg = total ? `${total} unread in ${plural(rows.length, "feed")}` : "All caught up";
    } else if (d.kind === "weekly") {
      const wd = clamp(Number.isFinite(+d.day) ? +d.day : 1, 0, 6);
      const a = new Date(); a.setDate(a.getDate() - ((a.getDay() - wd + 7) % 7));
      const key = today(a);
      if (d.state !== key) {
        const st = await kvGet("stats", { days: {}, finished: [] });
        const cutoff = Date.now() - 7 * 86400_000;
        const week = Object.entries(st.days || {}).filter(([k]) => new Date(k + "T12:00").getTime() >= cutoff);
        const pages = week.reduce((t, [, v]) => t + (v.pages || 0), 0);
        const secs = week.reduce((t, [, v]) => t + (v.secs || 0) + (v.listen || 0), 0);
        const active = week.filter(([, v]) => v.pages || v.secs > 60 || v.listen > 60).length;
        const done = (st.finished || []).filter((f) => f.at * 1000 >= cutoff).length;
        await fire(`last 7 days: ${plural(pages, "page")}, ${fmtMinutes(secs)} read, ${plural(active, "active day")}${done ? `, ${plural(done, "title")} finished` : ""}.`);
        await update(d.id, { state: key });
        msg = `${pages} pages · ${fmtMinutes(secs)} · ${done} finished`;
      } else msg = "Reported for this week";
    } else if (d.kind === "hydrate") {
      const text = d.message || "Time to blink, stretch, and take a sip of water.";
      await fire(text);
      msg = "Break reminder sent";
    } else if (d.kind === "bookmark") {
      const days = Math.max(7, +d.staleDays || 90);
      const cutoff = Date.now() - days * 86400_000;
      const marks = (await kvGet("webBookmarks", [])) || [];
      const stale = marks.filter((m) => (m.t || 0) < cutoff);
      const sig = `${today()}:${stale.length}`;
      if (stale.length && d.state !== sig) await fire(`${plural(stale.length, "bookmark")} older than ${days} days.`);
      await update(d.id, { state: sig });
      msg = `${stale.length} stale of ${marks.length} bookmarks`;
    } else if (d.kind === "cache") {
      const [hist, board] = await Promise.all([kvGet("webHistory", []), kvGet("webResearchBoard", [])]);
      const hCount = (hist || []).length, bCount = (board || []).length;
      msg = `${hCount} history · ${bCount} clips`;
      if (hCount >= 350 && d.state !== today()) {
        await fire(`History is nearly full (${hCount}/400). Consider pruning old entries.`);
        await update(d.id, { state: today() });
      }
    } else if (d.kind === "script") {
      msg = await runScript(d, (m) => { msg = String(m).slice(0, 260); }, () => { alerted = true; status = "alert"; });
    }
  } catch (e) {
    status = "error";
    msg = "Error: " + (e?.message || e);
  }

  const ms = Math.round(performance.now() - t0);
  const fresh = (await all()).find((x) => x.id === d.id);
  if (fresh) {
    await update(d.id, {
      lastRun: Date.now(),
      lastLog: String(msg).slice(0, 260),
      lastStatus: status,
      lastMs: ms,
      runs: (fresh.runs || 0) + 1,
      alerts: (fresh.alerts || 0) + (alerted ? 1 : 0),
      errors: (fresh.errors || 0) + (status === "error" ? 1 : 0),
    });
  }
  await pushLog({ id: d.id, name: d.name, kind: d.kind, status, ms, msg: String(msg).slice(0, 180) });
}

// Sealed-sandbox script daemon runner with expanded kb.* API
function runScript(d, onLog, onAlert) {
  return new Promise((done) => {
    const f = document.createElement("iframe");
    f.setAttribute("sandbox", "allow-scripts");
    f.hidden = true;
    const boot = `<script>(()=>{let n=0;const w=new Map();addEventListener("message",e=>{const m=e.data;if(m&&m.__dr&&w.has(m.id)){const p=w.get(m.id);w.delete(m.id);m.err?p[1](new Error(m.err)):p[0](m.v)}});
const call=(op,a)=>new Promise((ok,no)=>{const id=++n;w.set(id,[ok,no]);parent.postMessage({__dq:1,id,op,a},"*")});
const hash=(s)=>{s=String(s);let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)};
const kb={fetch:u=>call("fetch",u),json:async u=>JSON.parse(await call("fetch",u)),notify:t=>call("notify",String(t)),get:k=>call("get",k),set:(k,v)=>call("set",[k,v]),log:t=>call("log",String(t)),hash,now:()=>new Date().toISOString()};
(async()=>{try{${String(d.code || "").replace(/<\//g, "<\\/")}\n;await call("done")}catch(e){await call("log","Error: "+e.message);call("done")}})()})()<\/script>`;
    let vals = d.values || {};
    let last = "Script finished";
    let closed = false;
    let guard = 0;
    const end = async () => {
      if (closed) return;
      closed = true;
      clearTimeout(guard);
      removeEventListener("message", on);
      f.remove();
      await update(d.id, { values: vals });
      done(last);
    };
    const on = async (e) => {
      if (e.source !== f.contentWindow || !e.data?.__dq) return;
      const { id, op, a } = e.data;
      const reply = (v, err) => f.contentWindow?.postMessage({ __dr: 1, id, v, err }, "*");
      try {
        if (op === "fetch") { const r = await fetch("/api/browse/raw?url=" + encodeURIComponent(a)); reply(await r.text()); }
        else if (op === "notify") { onAlert?.(); await notify(d, a); last = a; reply(true); }
        else if (op === "get") reply(vals[a]);
        else if (op === "set") { vals = { ...vals, [a[0]]: a[1] }; reply(true); }
        else if (op === "log") { last = String(a); onLog?.(a); reply(true); }
        else if (op === "done") { reply(true); end(); }
      } catch (err) { reply(null, err.message); }
    };
    addEventListener("message", on);
    guard = setTimeout(end, 60_000);
    f.srcdoc = boot;
    document.body.append(f);
  });
}

let timer = 0;
let running = false;
export function start() {
  clearInterval(timer);
  const tick = async () => {
    if (document.hidden || running) return;
    const cfg = await getCfg();
    if (cfg.paused) return;
    running = true;
    try {
      const now = Date.now();
      for (const d of await all()) {
        if (d.enabled && now - (d.lastRun || 0) >= Math.max(5, d.every || 30) * 60_000) await runOne(d);
      }
      try {
        const [alerts, missions, priv] = await Promise.all([
          kvGet("customAlerts", null),
          kvGet("autoMissions", null),
          kvGet("alertsPrivacy", null),
        ]);
        const hasWatches = Array.isArray(alerts) && alerts.some((a) => a.enabled && a.kind === "page-watch");
        const hasMissions = Array.isArray(missions) && missions.some((m) => m.enabled);
        const hasBriefing = !!priv?.autoBriefing;
        if (hasWatches || hasMissions || hasBriefing) {
          const A = await import("./alerts.js");
          if (hasWatches) await A.runDuePageWatches(false);
          if (hasBriefing) await A.checkScheduledBriefing();
          if (hasMissions) await A.runDueMissions();
        }
      } catch {}
    } finally { running = false; }
  };
  setTimeout(tick, 15_000);
  timer = setInterval(tick, 60_000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });
}

function openEditor(k, prefillUrl, existing, onDone) {
  const d0 = existing || {};
  const needUrl = ["watch", "keyword", "uptime", "json", "feed"].includes(k);
  const f = modal({
    title: existing ? `Edit: ${existing.name}` : KINDS[k].name,
    wide: k === "script",
    body: `<form class="form" id="dn">
      <p class="hint" style="margin:0">${esc(KINDS[k].hint)}</p>
      <input class="field" id="dn-name" placeholder="Name" required value="${esc(d0.name || (k === "script" ? "My daemon" : KINDS[k].name))}">
      ${needUrl ? `<input class="field" id="dn-url" type="url" placeholder="${k === "feed" ? "Feed URL" : k === "json" ? "JSON API URL" : "Page URL"}" required value="${esc(d0.url || prefillUrl || "")}">` : ""}
      ${(k === "watch" || k === "keyword") ? `<input class="field" id="dn-sel" placeholder="CSS selector (optional)" value="${esc(d0.selector || "")}">` : ""}
      ${k === "keyword" ? `<div style="display:flex;gap:8px"><select class="field" id="dn-kwm" style="width:auto"><option value="contains"${d0.kwMode === "contains" ? " selected" : ""}>Contains text</option><option value="missing"${d0.kwMode === "missing" ? " selected" : ""}>Text disappears</option><option value="price-lt"${d0.kwMode === "price-lt" ? " selected" : ""}>Price ≤</option><option value="price-gt"${d0.kwMode === "price-gt" ? " selected" : ""}>Price ≥</option></select><input class="field" id="dn-kw" placeholder="Keyword or target price" required value="${esc(d0.keyword || "")}"></div>` : ""}
      ${k === "json" ? `<input class="field" id="dn-path" placeholder="Dot path (e.g. tag_name or data.price)" value="${esc(d0.path || "")}">` : ""}
      ${k === "pace" ? `<label class="lbl">Nudge after <input class="field" id="dn-hour" type="number" min="0" max="23" value="${d0.hour ?? 20}" style="width:90px;display:inline-block">:00</label>` : ""}
      ${k === "goal" ? `<div style="display:flex;gap:8px;align-items:center"><input class="field" id="dn-gt" type="number" min="1" value="${d0.goalTarget ?? 20}" style="width:100px"><select class="field" id="dn-gy" style="width:auto"><option value="minutes"${d0.goalType !== "pages" ? " selected" : ""}>minutes / day</option><option value="pages"${d0.goalType === "pages" ? " selected" : ""}>pages / day</option></select></div>` : ""}
      ${k === "countdown" ? `<label class="lbl">Target date <input class="field" id="dn-date" type="date" required value="${esc(d0.targetDate || today())}"></label>` : ""}
      ${k === "series" ? `<label class="lbl">Report up to <input class="field" id="dn-max" type="number" min="1" max="20" value="${d0.maxGaps ?? 5}" style="width:90px;display:inline-block"> series</label>` : ""}
      ${k === "digest" ? `<label class="lbl">Alert from <input class="field" id="dn-min" type="number" min="1" value="${d0.minUnread ?? 10}" style="width:90px;display:inline-block"> unread items</label>` : ""}
      ${k === "weekly" ? `<label class="lbl">Report each <select class="field" id="dn-day">${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((n, i) => `<option value="${i}"${i === (d0.day ?? 1) ? " selected" : ""}>${n}</option>`).join("")}</select></label>` : ""}
      ${k === "hydrate" ? `<input class="field" id="dn-msg" placeholder="Reminder message" value="${esc(d0.message || "Time to blink, stretch, and take a sip of water.")}">` : ""}
      ${k === "bookmark" ? `<label class="lbl">Flag bookmarks older than <input class="field" id="dn-stale" type="number" min="7" value="${d0.staleDays ?? 90}" style="width:90px;display:inline-block"> days</label>` : ""}
      ${k === "script" ? `<textarea class="field" id="dn-code" rows="10" style="font:12.5px var(--f-mono)">${esc(d0.code || `const c = await kb.json("https://xkcd.com/info.0.json");\nif (await kb.get("last") !== c.num) { kb.set("last", c.num); kb.notify("New xkcd: " + c.safe_title); }`)}</textarea>` : ""}
      <label class="lbl">Every <input class="field" id="dn-every" type="number" min="5" value="${d0.every ?? 30}" style="width:90px;display:inline-block"> minutes</label>
      <label class="check"><input type="checkbox" id="dn-qb" ${d0.quietBypass ? "checked" : ""}> Notify even during Quiet Hours</label>
    </form>`,
    actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="dn">${existing ? "Save" : "Add"}</button>`,
  });
  $("#dn", f.root).onsubmit = async (ev) => {
    ev.preventDefault();
    const patch = {
      name: $("#dn-name", f.root).value.trim(),
      url: $("#dn-url", f.root)?.value.trim() || "",
      selector: $("#dn-sel", f.root)?.value.trim() || "",
      keyword: $("#dn-kw", f.root)?.value.trim() || "",
      kwMode: $("#dn-kwm", f.root)?.value || "contains",
      path: $("#dn-path", f.root)?.value.trim() || "",
      code: $("#dn-code", f.root)?.value || "",
      hour: k === "pace" ? clamp($("#dn-hour", f.root).value === "" ? 20 : +$("#dn-hour", f.root).value, 0, 23) : undefined,
      goalTarget: k === "goal" ? Math.max(1, +$("#dn-gt", f.root).value || 20) : undefined,
      goalType: k === "goal" ? $("#dn-gy", f.root).value : undefined,
      targetDate: k === "countdown" ? $("#dn-date", f.root).value : undefined,
      maxGaps: k === "series" ? clamp(+$("#dn-max", f.root).value || 5, 1, 20) : undefined,
      minUnread: k === "digest" ? clamp(+$("#dn-min", f.root).value || 10, 1, 999) : undefined,
      day: k === "weekly" ? clamp(+$("#dn-day", f.root).value ?? 1, 0, 6) : undefined,
      message: k === "hydrate" ? $("#dn-msg", f.root).value.trim() : undefined,
      staleDays: k === "bookmark" ? Math.max(7, +$("#dn-stale", f.root).value || 90) : undefined,
      every: Math.max(5, +$("#dn-every", f.root).value || 30),
      quietBypass: !!$("#dn-qb", f.root).checked,
    };
    if (existing) {
      await update(existing.id, patch);
      f.close();
      toast(`Updated “${patch.name}”.`);
    } else {
      const d = { id: uid("dm-"), kind: k, enabled: true, runs: 0, alerts: 0, errors: 0, ...patch };
      await save([...(await all()), d]);
      f.close();
      await runOne(d);
      if ("Notification" in window && Notification.permission === "default") Notification.requestPermission().catch(() => {});
    }
    onDone?.();
  };
}

export async function manager(prefillUrl = "") {
  let tab = "active";
  let q = "";
  let showAdd = false;

  const m = modal({
    title: "Daemons · Automation Center",
    wide: true,
    body: `<div class="dm-tabs" role="tablist">
      <button type="button" class="dm-tab" data-dmt="active" aria-selected="true">Active Daemons</button>
      <button type="button" class="dm-tab" data-dmt="templates" aria-selected="false">Templates (${TEMPLATES.length})</button>
      <button type="button" class="dm-tab" data-dmt="log" aria-selected="false">Activity Log</button>
      <button type="button" class="dm-tab" data-dmt="settings" aria-selected="false">Settings &amp; Quiet Hours</button>
      <button type="button" class="btn btn-sm" id="dm-alerts" style="margin-left:auto">Quiet Alerts…</button>
    </div><div id="dm"></div>`,
  });

  $("#dm-alerts", m.root)?.addEventListener("click", () => { m.close(); location.hash = "feeds/alerts"; });

  const draw = async () => {
    const out = $("#dm", m.root);
    if (!out) return;
    const [list, cfg, log] = await Promise.all([all(), getCfg(), getLog()]);

    if (tab === "active") {
      const enabledN = list.filter((d) => d.enabled).length;
      const totalRuns = list.reduce((a, d) => a + (d.runs || 0), 0);
      const totalAlerts = list.reduce((a, d) => a + (d.alerts || 0), 0);
      const totalErrs = list.reduce((a, d) => a + (d.errors || 0), 0);
      const rows = list.filter((d) => !q || `${d.name} ${d.kind} ${d.url || ""} ${d.lastLog || ""}`.toLowerCase().includes(q));

      out.innerHTML = `
        <div class="dm-stats">
          <div class="dm-stat"><span>Active</span><b>${enabledN} / ${list.length}</b></div>
          <div class="dm-stat"><span>Total Runs</span><b>${totalRuns}</b></div>
          <div class="dm-stat"><span>Alerts</span><b>${totalAlerts}</b></div>
          <div class="dm-stat"><span>Errors</span><b>${totalErrs}</b></div>
        </div>
        ${cfg.paused ? `<p class="hint" style="color:#e3b341;margin:0 0 8px">⏸ All daemons are globally paused (Settings tab).</p>` : ""}
        <div class="dm-bar">
          <input class="field" id="dm-q" type="search" placeholder="Filter daemons…" value="${esc(q)}">
          <button class="btn btn-sm btn-accent" type="button" id="dm-toggle-add">${showAdd ? "Hide types" : "+ New daemon"}</button>
          <button class="btn btn-sm" type="button" id="dm-runall">Run all enabled</button>
          <button class="btn btn-sm" type="button" id="dm-export">Export</button>
          <button class="btn btn-sm" type="button" id="dm-import">Import</button>
        </div>
        ${showAdd ? `<div class="dm-add-grid">${Object.entries(KINDS).map(([k, v]) => `<button class="btn btn-sm" type="button" data-add="${k}" style="justify-content:flex-start">${icon("plus")}${esc(v.name)}</button>`).join("")}</div>` : ""}
        ${rows.length ? `<div class="us-list">${rows.map((d) => `
          <div class="us-row">
            <label class="us-sw"><input type="checkbox" data-on="${d.id}" ${d.enabled ? "checked" : ""}><i></i></label>
            <span class="us-main">
              <strong><span class="dm-dot ${esc(d.lastStatus || "")}"></span>${esc(d.name)}</strong>
              <small>${esc(KINDS[d.kind]?.name || d.kind)} · every ${d.every}m · next: ${fmtNext(d)}${d.lastRun ? ` · ${fmtAgo(d.lastRun)}` : ""}</small>
              <div class="dm-meta">
                ${d.lastLog ? `<span class="dm-pill ${d.lastStatus === "alert" ? "alert" : d.lastStatus === "error" ? "error" : ""}">${esc(d.lastLog.slice(0, 72))}</span>` : ""}
                <span class="dm-pill">${d.runs || 0} runs</span>
                ${d.alerts ? `<span class="dm-pill alert">${d.alerts} alerts</span>` : ""}
                ${d.lastMs ? `<span class="dm-pill">${d.lastMs} ms</span>` : ""}
              </div>
            </span>
            <span class="us-acts">
              <button class="btn btn-sm" type="button" data-run="${d.id}">Run</button>
              <button class="btn btn-sm" type="button" data-edit="${d.id}">Edit</button>
              <button class="btn btn-sm" type="button" data-dup="${d.id}" title="Duplicate">⧉</button>
              <button class="btn btn-sm" type="button" data-del="${d.id}">${icon("trash")}</button>
            </span>
          </div>`).join("")}</div>` : `<div class="us-empty"><strong>${list.length ? "No matching daemons." : "No daemons yet — pick Templates or click + New daemon."}</strong></div>`}
      `;
      $("#dm-q", out).oninput = (e) => {
        q = e.target.value.trim().toLowerCase();
        const pos = e.target.selectionStart;
        draw().then(() => {
          const inp = $("#dm-q", m.root);
          if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch {} }
        });
      };
      $("#dm-toggle-add", out).onclick = () => { showAdd = !showAdd; draw(); };
      $("#dm-runall", out).onclick = async (e) => {
        const b = e.currentTarget; b.disabled = true; b.textContent = "Running…";
        for (const d of list.filter((x) => x.enabled)) await runOne(d);
        draw();
      };
      $("#dm-export", out).onclick = () => {
        const clean = list.map(({ state, values, lastRun, lastLog, lastStatus, lastMs, runs, alerts, errors, ...rest }) => rest);
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([JSON.stringify({ kitsuneDaemons: 2, daemons: clean }, null, 2)], { type: "application/json" }));
        a.download = "kitsune-daemons.json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      };
      $("#dm-import", out).onclick = () => {
        const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".json,application/json";
        inp.onchange = async () => {
          const file = inp.files?.[0];
          if (!file) return;
          try {
            const parsed = JSON.parse(await file.text());
            const items = Array.isArray(parsed) ? parsed : (parsed.daemons || []);
            const cur = await all();
            const have = new Set(cur.map((x) => x.id));
            const added = items.filter((x) => x?.kind && KINDS[x.kind] && !have.has(x.id)).map((x) => ({ ...x, id: x.id || uid("dm-") }));
            await save([...cur, ...added]);
            toast(`Imported ${plural(added.length, "daemon")}.`);
            draw();
          } catch { toast("Couldn't read that JSON file."); }
        };
        inp.click();
      };
    } else if (tab === "templates") {
      out.innerHTML = `<p class="hint" style="margin-top:0">1-click presets you can customize anytime after adding.</p>
        <div class="dm-tpl-grid">${TEMPLATES.map((t, i) => `
          <div class="dm-tpl">
            <strong>${esc(t.name)}</strong>
            <small>${esc(t.desc)}</small>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px">
              <span class="muted" style="font-size:11px">${esc(KINDS[t.kind]?.name)} · ${t.every}m</span>
              <button class="btn btn-sm btn-accent" type="button" data-tpl="${i}">Add</button>
            </div>
          </div>`).join("")}</div>`;
    } else if (tab === "log") {
      out.innerHTML = `<div class="dm-bar"><span class="muted" style="font-size:12.5px">Last ${log.length} daemon runs</span><button class="btn btn-sm" type="button" id="dm-clrlog" style="margin-left:auto">Clear log</button></div>
        ${log.length ? `<div class="dm-log-list">${log.map((l) => `
          <div class="dm-log-row ${esc(l.status || "")}">
            <span class="muted">${new Date(l.t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
            <span class="dm-log-name">${esc(l.name)}</span>
            <span class="dm-log-msg" title="${esc(l.msg)}">${esc(l.msg)}</span>
            <span class="muted" style="text-align:right">${l.ms} ms</span>
          </div>`).join("")}</div>` : `<p class="hint">No runs logged yet.</p>`}`;
      $("#dm-clrlog", out).onclick = async () => { await kvSet(LOG_KEY, []); draw(); };
    } else {
      out.innerHTML = `<form class="form" id="dm-cfg">
        <label class="check"><input type="checkbox" id="dc-paused" ${cfg.paused ? "checked" : ""}> Globally pause all background daemons</label>
        <label class="check"><input type="checkbox" id="dc-desk" ${cfg.desktop !== false ? "checked" : ""}> Show desktop notifications when tab is hidden</label>
        <label class="check"><input type="checkbox" id="dc-qon" ${cfg.quietOn ? "checked" : ""}> Enable Quiet Hours (suppress notifications)</label>
        <div style="display:flex;gap:10px;align-items:center">
          <label class="lbl">From <input class="field" id="dc-qs" type="number" min="0" max="23" value="${cfg.quietStart ?? 23}" style="width:80px;display:inline-block">:00</label>
          <label class="lbl">To <input class="field" id="dc-qe" type="number" min="0" max="23" value="${cfg.quietEnd ?? 7}" style="width:80px;display:inline-block">:00</label>
        </div>
        <div style="display:flex;gap:8px;margin-top:8px">
          <button type="submit" class="btn btn-accent">Save settings</button>
          <button type="button" class="btn" id="dc-pause-all">Disable all daemons</button>
          <button type="button" class="btn" id="dc-resume-all">Enable all daemons</button>
        </div>
      </form>`;
      $("#dm-cfg", out).onsubmit = async (e) => {
        e.preventDefault();
        await saveCfg({
          paused: !!$("#dc-paused", out).checked,
          desktop: !!$("#dc-desk", out).checked,
          quietOn: !!$("#dc-qon", out).checked,
          quietStart: clamp($("#dc-qs", out).value === "" ? 23 : +$("#dc-qs", out).value, 0, 23),
          quietEnd: clamp($("#dc-qe", out).value === "" ? 7 : +$("#dc-qe", out).value, 0, 23),
        });
        toast("Daemon settings saved.");
      };
      $("#dc-pause-all", out).onclick = async () => { await save((await all()).map((d) => ({ ...d, enabled: false }))); toast("All daemons disabled."); };
      $("#dc-resume-all", out).onclick = async () => { await save((await all()).map((d) => ({ ...d, enabled: true }))); toast("All daemons enabled."); };
    }
  };

  m.root.addEventListener("click", async (e) => {
    const dt = e.target.closest("[data-dmt]");
    if (dt) {
      tab = dt.dataset.dmt;
      $$("[data-dmt]", m.root).forEach((b) => b.setAttribute("aria-selected", String(b === dt)));
      return draw();
    }
    const b = e.target.closest("button");
    if (!b) return;
    const list = await all();
    if (b.dataset.run) { b.textContent = "…"; await runOne(list.find((d) => d.id === b.dataset.run)); return draw(); }
    if (b.dataset.del) { await save(list.filter((d) => d.id !== b.dataset.del)); return draw(); }
    if (b.dataset.edit) {
      const existing = list.find((d) => d.id === b.dataset.edit);
      if (existing) openEditor(existing.kind, prefillUrl, existing, draw);
      return;
    }
    if (b.dataset.dup) {
      const src = list.find((d) => d.id === b.dataset.dup);
      if (src) {
        const copy = { ...src, id: uid("dm-"), name: src.name + " (copy)", state: undefined, lastRun: 0, lastLog: "", runs: 0, alerts: 0, errors: 0 };
        await save([...list, copy]);
        toast("Daemon duplicated.");
        draw();
      }
      return;
    }
    if (b.dataset.add) return openEditor(b.dataset.add, prefillUrl, null, draw);
    if (b.dataset.tpl != null) {
      const tpl = TEMPLATES[+b.dataset.tpl];
      if (tpl) {
        const { desc, ...rest } = tpl;
        const d = { id: uid("dm-"), enabled: true, runs: 0, alerts: 0, errors: 0, ...rest };
        await save([...list, d]);
        tab = "active";
        $$("[data-dmt]", m.root).forEach((x) => x.setAttribute("aria-selected", String(x.dataset.dmt === "active")));
        await runOne(d);
        toast(`Added “${d.name}”.`);
        draw();
      }
    }
  });

  m.root.addEventListener("change", async (e) => {
    const t = e.target.closest("[data-on]");
    if (t) await update(t.dataset.on, { enabled: t.checked });
  });

  draw();
}
