// Feeds in the background: an unread count on the sidebar's Feeds link, and a quiet refresh of your feeds when the app
// opens (at most every 30 minutes, a handful of feeds at a time) so new articles are waiting when you get there.
import * as F from "./feedlib.js";
import { kvGet, kvSet } from "./store.js";

let busy = false;
export async function unreadCount() {
  const [subs, items, read] = await Promise.all([F.getSubs(), F.getItems(), F.getRead()]);
  let n = 0; for (const s of subs) if (!s.muted) for (const i of items[s.id] || []) if (!read.has(i.id)) n++;
  return n;
}
export async function paint() {
  try {
    const [n, inbox] = await Promise.all([unreadCount(), kvGet("alertInbox", [])]);
    const alUnread = (inbox || []).filter((a) => !a.read).length;
    document.querySelectorAll('[data-route="feeds"]').forEach((a) => {
      let c = a.querySelector(".count");
      if (!n && !alUnread) { c?.remove(); a.removeAttribute("title"); return; }
      if (!c) { c = document.createElement("span"); c.className = "count"; a.append(c); }
      c.textContent = n > 99 ? "99+" : (n ? String(n) : `✦${alUnread}`);
      a.title = alUnread ? `${n} unread articles · ${alUnread} quiet alert${alUnread === 1 ? "" : "s"}` : `${n} unread articles`;
    });
  } catch {}
}
export async function refreshSoon() {
  if (busy) return; busy = true;
  try {
    const prefs = await F.getReaderPrefs();
    const mins = Number(prefs.refreshMinutes ?? 30);
    if (!mins) return;
    const last = (await kvGet("feedsLastRefresh", 0)) || 0; if (Date.now() - last < mins * 60_000) return;
    const subs = (await F.getSubs()).filter((s) => !s.paused); if (!subs.length || (navigator.onLine === false)) return;
    const items = await F.getItems(); let i = 0, changed = false; const work = subs.slice(0, 16);
    const run = async () => { while (i < work.length) { const s = work[i++]; try { const f = await F.loadFeed(s.url); items[s.id] = F.mergeFeedItems(items[s.id], f.items); s.checked = Date.now(); changed = true; } catch {} } };
    await Promise.all([run(), run(), run()]);
    if (changed) {
      await Promise.all([F.setItems(items), F.setSubs(subs)]);
      try { const [A, read] = await Promise.all([import("./alerts.js"), F.getRead()]); await A.evaluateFeedAlerts(subs, items, read); } catch {}
    }
    kvSet("feedsLastRefresh", Date.now());
  } finally { busy = false; paint(); }
}
export function start() {
  setTimeout(() => { paint(); refreshSoon(); }, 4000);
  addEventListener("hashchange", () => setTimeout(paint, 400));
  setInterval(() => { if (!document.hidden) { refreshSoon(); } }, 10 * 60_000);
}
