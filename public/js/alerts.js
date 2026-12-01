// Quiet Custom Alerts & Spaces: Muse-inspired feeds, conditional watchers, and local briefings — 100% on-device.
// No cloud profiling, no telemetry, and no hallucinated notifications: every alert carries exact matched evidence.
import { $, $$, esc, icon, toast, modal, uid, api, clamp, plural, today } from "./util.js";
import { kvGet, kvSet, lib } from "./store.js";
import { isIncognito } from "./privacy.js";
import * as F from "./feedlib.js";
import {
  DEFAULT_PRIVACY, SPACE_PRESETS, ALERT_PRESETS, matchToken, extractNumber, hashStr, diffSnippet,
  inQuietHours, itemHaystack, filterItemsForSpace, buildLocalBriefing,
  parseNaturalAlert, parseNaturalSpace, discoverLocalTrends,
  detectNoisyRules, detectStaleFeeds, planAgentGoal,
} from "./alerts-core.js";

export { DEFAULT_PRIVACY, SPACE_PRESETS, matchToken, filterItemsForSpace, buildLocalBriefing, parseNaturalAlert, parseNaturalSpace, discoverLocalTrends, detectNoisyRules, detectStaleFeeds, planAgentGoal };

const K_ALERTS = "customAlerts";
const K_INBOX = "alertInbox";
const K_SPACES = "feedSpaces";
const K_PRIV = "alertsPrivacy";
const K_SCOUT = "scoutLog";
const K_MISSIONS = "autoMissions";

export const getMissions = async () => (await kvGet(K_MISSIONS, [])) || [];
export const setMissions = (l) => kvSet(K_MISSIONS, l);
export const getScoutLog = async () => (await kvGet(K_SCOUT, [])) || [];
export async function logScout(msg) {
  const priv = await getAlertsPrivacy();
  if (priv.respectIncognito && isIncognito()) return;
  const cur = await getScoutLog();
  await kvSet(K_SCOUT, [{ at: Date.now(), msg: String(msg) }, ...cur].slice(0, 40));
}

export const getAlerts = async () => (await kvGet(K_ALERTS, [])) || [];
export const setAlerts = (l) => kvSet(K_ALERTS, l);
export const getInbox = async () => (await kvGet(K_INBOX, [])) || [];
export const setInbox = (l) => kvSet(K_INBOX, l.slice(0, 150));
export const getSpaces = async () => (await kvGet(K_SPACES, [])) || [];
export const setSpaces = (l) => kvSet(K_SPACES, l);
export const getAlertsPrivacy = async () => ({ ...DEFAULT_PRIVACY, ...((await kvGet(K_PRIV, {})) || {}) });
export const setAlertsPrivacy = (p) => kvSet(K_PRIV, { ...DEFAULT_PRIVACY, ...p });

export const ALERT_KINDS = {
  "feed-topic": { name: "Topic / Keyword Alert", hint: "Stay silent until a feed posts something matching your keywords or /regex/." },
  "page-watch": { name: "Page / Price Watcher", hint: "Watch a web page (or CSS selector) and alert only when it changes or crosses a threshold." },
  "digest-threshold": { name: "Quiet Unread Threshold", hint: "Alert only when unread articles in a folder or across feeds pass a limit." },
};

// ---------- alert evaluation ----------
function canRecord(priv) {
  if (priv.paused) return false;
  if (priv.respectIncognito && isIncognito()) return false;
  return true;
}

function pushNotification(entry, priv) {
  if (inQuietHours(priv)) return;
  if (priv.notifyToast) {
    toast(`${entry.ruleName}: ${entry.title}`, {
      ms: 7000,
      action: entry.url ? "View" : undefined,
      onAction: entry.url ? () => {
        if (entry.itemId) location.hash = "feeds";
        else location.hash = "web/" + encodeURIComponent(entry.url);
      } : undefined,
    });
  }
  if (priv.notifyOs && "Notification" in window && Notification.permission === "granted" && document.hidden) {
    try {
      const n = new Notification(entry.ruleName, { body: `${entry.title} — ${entry.evidence}`, icon: "/icon.svg", tag: entry.ruleId || "kitsune-alert" });
      n.onclick = () => { try { window.focus(); } catch {} location.hash = "feeds/alerts"; n.close(); };
    } catch {}
  }
}

/** Evaluate all feed-based and digest-based custom alerts locally. */
export async function evaluateFeedAlerts(subs, itemsMap, readSet) {
  const priv = await getAlertsPrivacy();
  if (!canRecord(priv)) return [];
  const rules = await getAlerts();
  if (!rules.length) return [];

  const inbox = await getInbox();
  const subMap = new Map(subs.map((s) => [s.id, s]));
  const allItems = subs.flatMap((s) => (itemsMap[s.id] || []).map((i) => ({ ...i, feed: s.id })));
  const created = [];
  const now = Date.now();
  let rulesChanged = false;

  for (const r of rules) {
    if (!r.enabled || (r.snoozeUntil && now < r.snoozeUntil)) continue;
    if (r.kind === "feed-topic") {
      const seen = new Set(r.seenIds || []);
      const folderIds = r.folder ? new Set(subs.filter((s) => s.folder === r.folder).map((s) => s.id)) : null;
      const feedIds = r.feedIds?.length ? new Set(r.feedIds) : null;
      const matches = [];
      for (const it of allItems) {
        if (subMap.get(it.feed)?.muted) continue;
        if (feedIds && !feedIds.has(it.feed)) continue;
        if (folderIds && !folderIds.has(it.feed)) continue;
        if (seen.has(it.id)) continue;
        const hay = itemHaystack(it);
        if (r.exclude?.length && matchToken(hay, r.exclude)) continue;
        const tok = r.include?.length ? matchToken(hay, r.include) : (r.feedIds?.length || r.folder ? (subMap.get(it.feed)?.title || "new post") : "");
        if (!tok) continue;
        matches.push({ item: it, tok });
      }
      // First run seeds seenIds if quietSeed is set, or records latest matches
      if (matches.length) {
        for (const { item, tok } of matches.slice(0, 8)) {
          const feedTitle = subMap.get(item.feed)?.title || "Feed";
          created.push({
            id: uid("al-"),
            ruleId: r.id,
            ruleName: r.name,
            kind: r.kind,
            title: item.title,
            summary: F.snippet(item.html, 140),
            url: item.link || "",
            feedId: item.feed,
            itemId: item.id,
            evidence: r.include?.length ? `Matched "${tok}" in ${feedTitle}` : `New post in ${feedTitle}`,
            at: now,
            read: false,
          });
        }
        matches.forEach(({ item }) => seen.add(item.id));
        r.seenIds = [...seen].slice(-250);
        r.lastTriggered = now;
        r.lastLog = `${matches.length} new match${matches.length === 1 ? "" : "es"}`;
        rulesChanged = true;
      } else {
        r.lastLog = r.lastLog || "Quiet · no new matches";
      }
      r.lastRun = now;
      rulesChanged = true;
    } else if (r.kind === "digest-threshold") {
      const targetSubs = r.folder ? subs.filter((s) => s.folder === r.folder && !s.muted) : subs.filter((s) => !s.muted);
      const un = targetSubs.reduce((n, s) => n + (itemsMap[s.id] || []).filter((i) => !readSet.has(i.id)).length, 0);
      const min = clamp(Number(r.minUnread) || 10, 1, 9999);
      const cooldownOk = !r.lastTriggered || (now - r.lastTriggered) >= (r.cooldownMins || 120) * 60_000;
      if (un >= min && r.lastValue !== String(un) && cooldownOk) {
        created.push({
          id: uid("al-"),
          ruleId: r.id,
          ruleName: r.name,
          kind: r.kind,
          title: `${un} unread articles waiting`,
          summary: r.folder ? `Folder "${r.folder}" reached ${un} unread items.` : `Across ${plural(targetSubs.length, "feed")}.`,
          url: "",
          evidence: `Unread count ${un} ≥ threshold ${min}`,
          at: now,
          read: false,
        });
        r.lastTriggered = now;
        r.lastValue = String(un);
        r.lastLog = `Alerted at ${un} unread`;
      } else {
        r.lastLog = `Quiet · ${un} unread (threshold ${min})`;
      }
      r.lastRun = now;
      rulesChanged = true;
    }
  }

  if (created.length) {
    await setInbox([...created, ...inbox]);
    await logScout(`Feed alerts: ${created.length} new match${created.length === 1 ? "" : "es"}`);
    if (created.length === 1) pushNotification(created[0], priv);
    else if (priv.notifyToast && !inQuietHours(priv)) toast(`${created.length} new quiet alerts`, { ms: 6000, action: "View", onAction: () => { location.hash = "feeds/alerts"; } });
  }
  if (rulesChanged) await setAlerts(rules);
  return created;
}

/** Evaluate a single page-watch alert rule via stateless /api/browse. */
export async function evaluatePageWatch(r) {
  const priv = await getAlertsPrivacy();
  if (!canRecord(priv)) return null;
  const res = await api("browse?url=" + encodeURIComponent(r.url));
  let text = res.text || "";
  if (res.html) {
    const doc = new DOMParser().parseFromString(res.html, "text/html");
    doc.querySelectorAll("script,style,noscript").forEach((n) => n.remove());
    text = ((r.selector && doc.querySelector(r.selector)) || doc.body)?.textContent.replace(/\s+/g, " ").trim() || "";
  }
  const h = hashStr(text);
  const now = Date.now();
  let triggered = null;
  const cond = r.condition || "changed";

  if (cond === "changed") {
    if (r.lastHash && r.lastHash !== h) {
      triggered = {
        title: `${r.name} updated`,
        summary: diffSnippet(r.lastText || "", text, 160),
        evidence: r.selector ? `Selector "${r.selector}" changed` : "Page text changed",
      };
    }
  } else if (cond === "contains") {
    const tok = matchToken(text, [r.value]);
    if (tok && r.lastHash !== h) {
      triggered = {
        title: `${r.name} matched "${tok}"`,
        summary: text.slice(0, 140),
        evidence: `Found "${tok}"${r.selector ? ` in ${r.selector}` : ""}`,
      };
    }
  } else if (cond === "below" || cond === "above") {
    const num = extractNumber(text);
    const target = Number(r.value);
    if (Number.isFinite(num) && Number.isFinite(target)) {
      const hit = cond === "below" ? num <= target : num >= target;
      if (hit && r.lastValue !== String(num)) {
        triggered = {
          title: `${r.name}: ${num} (${cond === "below" ? "≤" : "≥"} ${target})`,
          summary: text.slice(0, 120),
          evidence: `Extracted ${num}${r.lastValue ? ` (was ${r.lastValue})` : ""}`,
        };
      }
      r.lastValue = String(num);
    }
  }

  r.lastHash = h;
  r.lastText = text.slice(0, 2000);
  r.lastRun = now;
  r.lastLog = triggered ? `Triggered · ${triggered.evidence}` : `Quiet · checked (${text.length} chars)`;

  if (triggered) {
    r.lastTriggered = now;
    const entry = {
      id: uid("al-"),
      ruleId: r.id,
      ruleName: r.name,
      kind: r.kind,
      title: triggered.title,
      summary: triggered.summary,
      url: r.url,
      evidence: triggered.evidence,
      at: now,
      read: false,
    };
    const inbox = await getInbox();
    await setInbox([entry, ...inbox]);
    pushNotification(entry, priv);
    return entry;
  }
  return null;
}

export async function runDuePageWatches(force = false) {
  const priv = await getAlertsPrivacy();
  if (!canRecord(priv)) return [];
  const rules = await getAlerts();
  const now = Date.now();
  const fired = [];
  let changed = false;
  for (const r of rules) {
    if (!r.enabled || r.kind !== "page-watch" || (r.snoozeUntil && now < r.snoozeUntil)) continue;
    const everyMs = Math.max(5, Number(r.every) || 30) * 60_000;
    if (!force && r.lastRun && now - r.lastRun < everyMs) continue;
    try {
      const res = await evaluatePageWatch(r);
      if (res) fired.push(res);
    } catch (e) {
      r.lastRun = now;
      r.lastLog = "Error: " + e.message;
    }
    changed = true;
  }
  if (changed) await setAlerts(rules);
  return fired;
}

export async function runAllChecks(subs, itemsMap, readSet, includePages = true) {
  const a = await evaluateFeedAlerts(subs, itemsMap, readSet);
  const b = includePages ? await runDuePageWatches(true) : [];
  await logScout(`Manual check: ${a.length + b.length} alert${a.length + b.length === 1 ? "" : "s"}`);
  return [...a, ...b];
}

/** Autonomous daily briefing: runs once per day after briefingHour if enabled, respecting Quiet Hours & Incognito. */
export async function checkScheduledBriefing() {
  const priv = await getAlertsPrivacy();
  if (!priv.autoBriefing || !canRecord(priv) || inQuietHours(priv)) return false;
  const hour = clamp(Number(priv.briefingHour ?? 8), 0, 23);
  if (new Date().getHours() < hour) return false;
  const dayKey = today();
  if ((await kvGet("lastAutoBriefing", "")) === dayKey) return false;
  await kvSet("lastAutoBriefing", dayKey);

  const [subs, items, read, spaces] = await Promise.all([F.getSubs(), F.getItems(), F.getRead(), getSpaces()]);
  if (priv.autoTriage) {
    const noisyIds = Object.keys(detectNoisyRules(await getInbox()));
    if (noisyIds.length) {
      const until = Date.now() + 86400_000;
      const setIds = new Set(noisyIds);
      await setAlerts((await getAlerts()).map((r) => (setIds.has(r.id) ? { ...r, snoozeUntil: until } : r)));
      await logScout(`Auto-triage: snoozed ${setIds.size} noisy rule(s) for 24h`);
    }
  }
  await evaluateFeedAlerts(subs, items, read);
  await runDuePageWatches(false);
  const b = buildLocalBriefing(subs, items, read, spaces, await getInbox());
  await logScout(`Daily briefing ready: ${b.unreadAlerts.length} alerts, ${b.freshToday.length} fresh`);
  toast(`Daily Private Briefing ready (${b.unreadAlerts.length} alerts · ${b.freshToday.length} fresh today)`, {
    ms: 9000,
    action: "Open",
    onAction: () => openBriefingModal(subs, items, read, null, () => { location.hash = "feeds"; }),
  });
  return true;
}

/** Execute a list of planned agent steps and return { summaries, undoStack, shouldOpenBriefing }. */
export async function executeAgentSteps(steps, ctx = {}) {
  const subs = ctx.subs || (await F.getSubs());
  const itemsMap = ctx.itemsMap || (await F.getItems());
  const readSet = ctx.readSet || (await F.getRead());
  const inbox = ctx.inbox || (await getInbox());
  const undoStack = [];
  const summaries = [];
  let shouldOpenBriefing = false;

  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    ctx.onStep?.(i, "Running…");
    let msg = "Done";
    if (s.op === "create_space") {
      const list = await getSpaces();
      const sp = { id: uid("sp-"), description: "", exclude: [], folders: [], feedIds: [], alertOnMatch: false, ...s.args };
      await setSpaces([...list, sp]);
      undoStack.push(async () => setSpaces((await getSpaces()).filter((x) => x.id !== sp.id)));
      msg = `Created Space "${sp.name}"`;
    } else if (s.op === "create_alert") {
      const list = await getAlerts();
      const al = { id: uid("ar-"), enabled: true, exclude: [], folder: "", feedIds: [], every: 30, ...s.args };
      await setAlerts([...list, al]);
      undoStack.push(async () => setAlerts((await getAlerts()).filter((x) => x.id !== al.id)));
      msg = `Created alert "${al.name}"`;
    } else if (s.op === "snooze_noisy") {
      const list = await getAlerts();
      const setIds = new Set((s.args?.ruleIds?.length ? s.args.ruleIds : Object.keys(detectNoisyRules(inbox))) || []);
      const prev = new Map(list.map((r) => [r.id, r.snoozeUntil || 0]));
      const until = Date.now() + 86400_000;
      await setAlerts(list.map((r) => (setIds.has(r.id) ? { ...r, snoozeUntil: until } : r)));
      undoStack.push(async () => setAlerts((await getAlerts()).map((r) => (setIds.has(r.id) ? { ...r, snoozeUntil: prev.get(r.id) || 0 } : r))));
      msg = `Snoozed ${setIds.size} rule(s) for 24h`;
    } else if (s.op === "mark_old_read") {
      const cutoff = Date.now() - (s.args?.days || 7) * 86400_000;
      const allItems = subs.flatMap((sub) => itemsMap[sub.id] || []);
      const old = allItems.filter((it) => !readSet.has(it.id) && it.date && it.date < cutoff);
      old.forEach((it) => readSet.add(it.id));
      await F.setRead(readSet);
      undoStack.push(async () => { old.forEach((it) => readSet.delete(it.id)); await F.setRead(readSet); });
      msg = `Marked ${plural(old.length, "old article")} read`;
    } else if (s.op === "eval_feeds") {
      const fired = await evaluateFeedAlerts(subs, itemsMap, readSet);
      msg = fired.length ? `${fired.length} new alert(s)` : "All quiet";
    } else if (s.op === "run_page_watches") {
      const fired = await runDuePageWatches(true);
      msg = fired.length ? `${fired.length} page alert(s)` : "Checked · no changes";
    } else if (s.op === "open_briefing") {
      shouldOpenBriefing = true;
      msg = "Briefing ready";
    }
    summaries.push(msg);
    ctx.onStep?.(i, "✓ " + msg);
  }
  return { summaries, undoStack, shouldOpenBriefing };
}

/** Run any due autonomous recurring missions quietly in the background. */
export async function runDueMissions(forceId = "") {
  const priv = await getAlertsPrivacy();
  if (!forceId && (!canRecord(priv) || inQuietHours(priv))) return 0;
  const missions = await getMissions();
  if (!missions.length) return 0;
  const now = Date.now();
  let ran = 0, changed = false;
  const [subs, itemsMap, readSet, inbox] = await Promise.all([F.getSubs(), F.getItems(), F.getRead(), getInbox()]);

  for (const ms of missions) {
    if (forceId ? ms.id !== forceId : !ms.enabled) continue;
    const everyMs = Math.max(30, Number(ms.everyMins) || 360) * 60_000;
    if (!forceId && ms.lastRun && now - ms.lastRun < everyMs) continue;
    const steps = planAgentGoal(ms.goal, { subs, itemsMap, inbox, libItems: lib.items })
      .filter((s) => s.op !== "open_briefing");
    if (steps.length) {
      const res = await executeAgentSteps(steps, { subs, itemsMap, readSet, inbox });
      ms.lastLog = res.summaries.join(" · ").slice(0, 140) || "Done";
      await logScout(`Mission "${ms.goal.slice(0, 40)}": ${ms.lastLog}`);
    } else {
      ms.lastLog = "No steps";
    }
    ms.lastRun = now;
    ran++; changed = true;
  }
  if (changed) await setMissions(missions);
  return ran;
}

// ---------- modals: Create Alert, Create Space, Briefing ----------
export async function openAlertDialog({ prefill = {}, onSaved = () => {} } = {}) {
  const subs = await F.getSubs();
  const folders = [...new Set(subs.map((s) => s.folder).filter(Boolean))].sort();
  const existing = prefill.id ? (await getAlerts()).find((x) => x.id === prefill.id) : null;
  const r = existing || {
    kind: prefill.kind || "feed-topic",
    name: prefill.name || "",
    include: prefill.include || [],
    exclude: prefill.exclude || [],
    folder: prefill.folder || "",
    feedIds: prefill.feedIds || [],
    url: prefill.url || "",
    selector: prefill.selector || "",
    condition: prefill.condition || "changed",
    value: prefill.value || "",
    minUnread: prefill.minUnread || 15,
    every: prefill.every || 30,
    enabled: true,
  };

  const m = modal({
    title: existing ? "Edit quiet alert" : "New quiet alert",
    wide: true,
    body: `<p class="muted" style="margin-top:0">Runs 100% on this device. Stays silent unless your condition matches or changes.</p>
      ${!existing ? `<div style="display:flex;gap:6px;margin-bottom:8px"><input class="field" id="al-nl" placeholder="Describe what to watch (e.g. alert me when chapter or release appears, or https://… below 20)" style="flex:1"><button class="btn btn-sm" type="button" id="al-nl-go">Fill</button></div><div class="chips" id="al-presets" style="margin-bottom:10px">${ALERT_PRESETS.map((p, idx) => `<button type="button" class="chip" data-alpreset="${idx}">${esc(p.label)}</button>`).join("")}</div>` : ""}
      <form class="form" id="al-form">
        <label class="lbl">Alert type</label>
        <select class="field" id="al-kind">
          ${Object.entries(ALERT_KINDS).map(([k, v]) => `<option value="${k}" ${r.kind === k ? "selected" : ""}>${esc(v.name)}</option>`).join("")}
        </select>
        <p class="hint" id="al-hint" style="margin:2px 0 6px">${esc(ALERT_KINDS[r.kind]?.hint || "")}</p>
        <input class="field" id="al-name" placeholder="Alert name (e.g. Manga chapter drops)" value="${esc(r.name)}" required>

        <div id="al-sec-feed">
          <label class="lbl">Match keywords or /regex/ (comma-separated)</label>
          <input class="field" id="al-inc" placeholder="e.g. chapter, release, /vol\\.?\\s*\\d+/i" value="${esc((r.include || []).join(", "))}">
          <label class="lbl">Exclude keywords (optional)</label>
          <input class="field" id="al-exc" placeholder="e.g. spoiler, merch" value="${esc((r.exclude || []).join(", "))}">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px">
            <div><label class="lbl">Folder (optional)</label><select class="field" id="al-folder"><option value="">All folders</option>${folders.map((f) => `<option value="${esc(f)}" ${r.folder === f ? "selected" : ""}>${esc(f)}</option>`).join("")}</select></div>
            <div><label class="lbl">Specific feed (optional)</label><select class="field" id="al-feed"><option value="">All feeds</option>${subs.map((s) => `<option value="${esc(s.id)}" ${(r.feedIds || [])[0] === s.id ? "selected" : ""}>${esc(s.title)}</option>`).join("")}</select></div>
          </div>
        </div>

        <div id="al-sec-page" hidden>
          <label class="lbl">Page URL</label>
          <input class="field" id="al-url" type="url" placeholder="https://example.com/product" value="${esc(r.url)}">
          <label class="lbl">CSS selector (optional, e.g. .price or #status)</label>
          <input class="field" id="al-sel" placeholder=".price" value="${esc(r.selector)}">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px">
            <div><label class="lbl">Alert when</label><select class="field" id="al-cond">
              <option value="changed" ${r.condition === "changed" ? "selected" : ""}>Text changes</option>
              <option value="contains" ${r.condition === "contains" ? "selected" : ""}>Text contains keyword</option>
              <option value="below" ${r.condition === "below" ? "selected" : ""}>Number drops ≤</option>
              <option value="above" ${r.condition === "above" ? "selected" : ""}>Number rises ≥</option>
            </select></div>
            <div><label class="lbl">Target value / keyword</label><input class="field" id="al-val" placeholder="e.g. 20 or In Stock" value="${esc(r.value)}"></div>
          </div>
          <label class="lbl" style="margin-top:6px">Check every <input class="field" id="al-every" type="number" min="5" value="${esc(r.every || 30)}" style="width:84px;display:inline-block"> minutes</label>
        </div>

        <div id="al-sec-digest" hidden>
          <label class="lbl">Alert when unread count reaches <input class="field" id="al-min" type="number" min="1" value="${esc(r.minUnread || 15)}" style="width:90px;display:inline-block"> articles</label>
        </div>
        <p class="muted" id="al-test-out" style="margin:6px 0 0;font-size:12.5px"></p>
      </form>`,
    actions: `<button class="btn" type="button" id="al-test" style="margin-right:auto">Test rule</button><button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="al-form">${existing ? "Save" : "Create alert"}</button>`,
  });

  const syncKind = () => {
    const k = $("#al-kind", m.root).value;
    $("#al-hint", m.root).textContent = ALERT_KINDS[k]?.hint || "";
    $("#al-sec-feed", m.root).hidden = k !== "feed-topic";
    $("#al-sec-page", m.root).hidden = k !== "page-watch";
    $("#al-sec-digest", m.root).hidden = k !== "digest-threshold";
  };
  $("#al-kind", m.root).onchange = syncKind;
  syncKind();
  $("#al-nl-go", m.root)?.addEventListener("click", () => {
    const parsed = parseNaturalAlert($("#al-nl", m.root).value);
    if (!parsed) return;
    $("#al-kind", m.root).value = parsed.kind;
    syncKind();
    if (parsed.name) $("#al-name", m.root).value = parsed.name;
    if (parsed.include) $("#al-inc", m.root).value = parsed.include.join(", ");
    if (parsed.url) $("#al-url", m.root).value = parsed.url;
    if (parsed.condition) $("#al-cond", m.root).value = parsed.condition;
    if (parsed.value !== undefined) $("#al-val", m.root).value = parsed.value;
    if (parsed.minUnread) $("#al-min", m.root).value = parsed.minUnread;
  });
  $("#al-nl", m.root)?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("#al-nl-go", m.root)?.click(); } });
  $("#al-presets", m.root)?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-alpreset]"); if (!b) return;
    const p = ALERT_PRESETS[Number(b.dataset.alpreset)]; if (!p) return;
    $("#al-kind", m.root).value = p.kind;
    syncKind();
    $("#al-name", m.root).value = p.name;
    if (p.include) $("#al-inc", m.root).value = p.include.join(", ");
    if (p.exclude) $("#al-exc", m.root).value = p.exclude.join(", ");
    if (p.condition) $("#al-cond", m.root).value = p.condition;
    if (p.value !== undefined) $("#al-val", m.root).value = p.value;
    if (p.minUnread) $("#al-min", m.root).value = p.minUnread;
  });

  const splitCsv = (v) => v.split(",").map((x) => x.trim()).filter(Boolean);
  $("#al-test", m.root)?.addEventListener("click", async () => {
    const out = $("#al-test-out", m.root), k = $("#al-kind", m.root).value;
    if (k === "page-watch") {
      const u = $("#al-url", m.root).value.trim();
      if (!u) { out.textContent = "Enter a page URL first."; return; }
      const sel = $("#al-sel", m.root).value.trim(), cond = $("#al-cond", m.root).value, val = $("#al-val", m.root).value.trim();
      out.textContent = "Testing page…";
      try {
        const res = await api("browse?url=" + encodeURIComponent(u));
        let text = res.text || "", hasFeed = false;
        if (res.html) {
          const doc = new DOMParser().parseFromString(res.html, "text/html");
          hasFeed = !!doc.querySelector('link[rel~="alternate"][type*="rss" i], link[rel~="alternate"][type*="atom" i], link[rel~="alternate"][type*="feed+json" i]');
          doc.querySelectorAll("script,style,noscript").forEach((n) => n.remove());
          text = ((sel && doc.querySelector(sel)) || doc.body)?.textContent.replace(/\s+/g, " ").trim() || "";
        }
        const feedTip = hasFeed ? " (Tip: this site also publishes an RSS/Atom feed!)" : "";
        if (cond === "below" || cond === "above") {
          const num = extractNumber(text), target = Number(val);
          const hit = Number.isFinite(num) && Number.isFinite(target) && (cond === "below" ? num <= target : num >= target);
          out.textContent = (Number.isFinite(num) ? `Live check: extracted ${num} — ${hit ? "would trigger right now." : "would stay quiet."}` : `Live check: ${text.length} chars, no number found.`) + feedTip;
        } else if (cond === "contains") {
          const tok = matchToken(text, [val]);
          out.textContent = (tok ? `Live check: matched "${tok}" — would trigger.` : `Live check: ${text.length} chars, "${val}" not found.`) + feedTip;
        } else {
          out.textContent = `Live check: ${text.length} chars${sel ? ` in ${sel}` : ""}. Alerts when text changes.` + feedTip;
        }
      } catch (err) { out.textContent = "Test failed: " + err.message; }
      return;
    }
    const [itemsMap, readSet] = await Promise.all([F.getItems(), F.getRead()]);
    if (k === "digest-threshold") {
      const un = subs.filter((s) => !s.muted).reduce((n, s) => n + (itemsMap[s.id] || []).filter((i) => !readSet.has(i.id)).length, 0);
      const min = Math.max(1, Number($("#al-min", m.root).value) || 15);
      out.textContent = `Current unread: ${un} (threshold ${min}) — ${un >= min ? "would trigger right now." : "would stay quiet."}`;
      return;
    }
    const inc = splitCsv($("#al-inc", m.root).value), exc = splitCsv($("#al-exc", m.root).value);
    const folder = $("#al-folder", m.root).value, feedId = $("#al-feed", m.root).value;
    const allItems = subs.flatMap((s) => (itemsMap[s.id] || []).map((i) => ({ ...i, feed: s.id })));
    const hits = allItems.filter((it) => {
      if (feedId && it.feed !== feedId) return false;
      if (folder && subs.find((s) => s.id === it.feed)?.folder !== folder) return false;
      const hay = itemHaystack(it);
      if (exc.length && matchToken(hay, exc)) return false;
      return inc.length ? !!matchToken(hay, inc) : !!(feedId || folder);
    });
    out.textContent = hits.length ? `Would match ${plural(hits.length, "cached article")} (e.g. "${hits[0].title.slice(0, 60)}").` : "Would match 0 cached articles right now (stays quiet until a match arrives).";
  });
  $("#al-form", m.root).onsubmit = async (e) => {
    e.preventDefault();
    const k = $("#al-kind", m.root).value;
    if (k === "page-watch" && !$("#al-url", m.root).value.trim()) return toast("Enter a page URL to watch.");
    const next = {
      ...r,
      id: existing ? existing.id : uid("ar-"),
      kind: k,
      name: $("#al-name", m.root).value.trim(),
      include: splitCsv($("#al-inc", m.root).value),
      exclude: splitCsv($("#al-exc", m.root).value),
      folder: $("#al-folder", m.root).value,
      feedIds: $("#al-feed", m.root).value ? [$("#al-feed", m.root).value] : [],
      url: $("#al-url", m.root).value.trim(),
      selector: $("#al-sel", m.root).value.trim(),
      condition: $("#al-cond", m.root).value,
      value: $("#al-val", m.root).value.trim(),
      every: Math.max(5, Number($("#al-every", m.root).value) || 30),
      minUnread: Math.max(1, Number($("#al-min", m.root).value) || 15),
      enabled: true,
    };
    const list = await getAlerts();
    const updated = existing ? list.map((x) => (x.id === existing.id ? next : x)) : [...list, next];
    await setAlerts(updated);
    m.close();
    toast(existing ? "Alert updated." : "Quiet alert created.");
    onSaved(next);
  };
}

export async function openSpaceDialog({ space = null, subs = [], onSaved = () => {} } = {}) {
  const folders = [...new Set(subs.map((s) => s.folder).filter(Boolean))].sort();
  const sp = space || { name: "", icon: "✦", description: "", include: [], exclude: [], folders: [], feedIds: [], mediaOnly: false, unreadOnly: false, minMins: 0, maxMins: 0, alertOnMatch: false };
  const m = modal({
    title: space ? "Edit Space" : "New Custom Space",
    wide: true,
    body: `<p class="muted" style="margin-top:0">Muse-style personal hub for your feeds. Filtered locally on your device.</p>
      ${!space ? `<div style="display:flex;gap:6px;margin-bottom:8px"><input class="field" id="sp-nl" placeholder="Describe your Space (e.g. quick unread podcasts under 10 min about rust or ai)" style="flex:1"><button class="btn btn-sm" type="button" id="sp-nl-go">Fill</button></div><div class="chips" id="sp-presets" style="margin-bottom:10px">${SPACE_PRESETS.map((p, idx) => `<button type="button" class="chip" data-preset="${idx}">${esc(p.icon)} ${esc(p.name)}</button>`).join("")}</div>` : ""}
      <form class="form" id="sp-form">
        <div style="display:grid;grid-template-columns:72px 1fr;gap:8px">
          <input class="field" id="sp-ico" value="${esc(sp.icon || "✦")}" maxlength="4" aria-label="Icon" style="text-align:center">
          <input class="field" id="sp-name" placeholder="Space name (e.g. Release Radar)" value="${esc(sp.name)}" required>
        </div>
        <input class="field" id="sp-desc" placeholder="Short description (optional)" value="${esc(sp.description || "")}">
        <label class="lbl">Include keywords or /regex/ (comma-separated, leave blank for all)</label>
        <input class="field" id="sp-inc" placeholder="e.g. chapter, release, essay" value="${esc((sp.include || []).join(", "))}">
        <label class="lbl">Exclude keywords (optional)</label>
        <input class="field" id="sp-exc" placeholder="e.g. spoilers, recap" value="${esc((sp.exclude || []).join(", "))}">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <div><label class="lbl">Min minutes</label><input class="field" id="sp-minm" type="number" min="0" value="${esc(sp.minMins || 0)}"></div>
          <div><label class="lbl">Max minutes (0 = any)</label><input class="field" id="sp-maxm" type="number" min="0" value="${esc(sp.maxMins || 0)}"></div>
        </div>
        ${folders.length ? `<label class="lbl">Limit to folder (optional)</label><select class="field" id="sp-folder"><option value="">All folders</option>${folders.map((f) => `<option value="${esc(f)}" ${(sp.folders || [])[0] === f ? "selected" : ""}>${esc(f)}</option>`).join("")}</select>` : `<input type="hidden" id="sp-folder" value="">`}
        <label class="chk"><input type="checkbox" id="sp-media" ${sp.mediaOnly ? "checked" : ""}> Audio & video episodes only</label>
        <label class="chk"><input type="checkbox" id="sp-unread" ${sp.unreadOnly ? "checked" : ""}> Unread articles only</label>
        <label class="chk"><input type="checkbox" id="sp-alert" ${sp.alertOnMatch ? "checked" : ""}> Also create a Quiet Alert when new items match this Space</label>
        <p class="muted" id="sp-preview" style="margin:4px 0 0;font-size:12.5px"></p>
      </form>`,
    actions: `${space ? `<button class="btn" type="button" id="sp-del" style="margin-right:auto;color:#ff8a8a">Delete</button>` : ""}<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="sp-form">${space ? "Save" : "Create Space"}</button>`,
  });

  const splitCsv = (v) => v.split(",").map((x) => x.trim()).filter(Boolean);
  let cachedItems = null, cachedRead = null;
  const updatePreview = async () => {
    const pv = $("#sp-preview", m.root); if (!pv) return;
    if (!cachedItems) [cachedItems, cachedRead] = await Promise.all([F.getItems(), F.getRead()]);
    const allItems = subs.flatMap((s) => (cachedItems[s.id] || []).map((i) => ({ ...i, feed: s.id })));
    const draft = {
      include: splitCsv($("#sp-inc", m.root).value),
      exclude: splitCsv($("#sp-exc", m.root).value),
      folders: $("#sp-folder", m.root).value ? [$("#sp-folder", m.root).value] : [],
      minMins: Math.max(0, Number($("#sp-minm", m.root).value) || 0),
      maxMins: Math.max(0, Number($("#sp-maxm", m.root).value) || 0),
      mediaOnly: $("#sp-media", m.root).checked,
      unreadOnly: $("#sp-unread", m.root).checked,
    };
    const minsFn = (html) => { const w = F.snippet(html || "", 1e6).split(/\s+/).filter(Boolean).length; return w ? Math.max(1, Math.round(w / 200)) : 0; };
    const matched = filterItemsForSpace(draft, allItems, subs, cachedRead, minsFn);
    const un = matched.filter((i) => !cachedRead.has(i.id)).length;
    pv.textContent = `Preview: ${plural(matched.length, "matching article")} (${un} unread)`;
  };
  $("#sp-form", m.root).addEventListener("input", updatePreview);
  $("#sp-form", m.root).addEventListener("change", updatePreview);
  $("#sp-nl", m.root)?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("#sp-nl-go", m.root)?.click(); } });

  $("#sp-nl-go", m.root)?.addEventListener("click", () => {
    const p = parseNaturalSpace($("#sp-nl", m.root).value);
    if (!p) return;
    $("#sp-ico", m.root).value = p.icon;
    $("#sp-name", m.root).value = p.name;
    $("#sp-inc", m.root).value = p.include.join(", ");
    $("#sp-minm", m.root).value = p.minMins;
    $("#sp-maxm", m.root).value = p.maxMins;
    $("#sp-media", m.root).checked = p.mediaOnly;
    $("#sp-unread", m.root).checked = p.unreadOnly;
    updatePreview();
  });

  $("#sp-presets", m.root)?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-preset]"); if (!b) return;
    const p = SPACE_PRESETS[Number(b.dataset.preset)]; if (!p) return;
    $("#sp-ico", m.root).value = p.icon;
    $("#sp-name", m.root).value = p.name;
    $("#sp-desc", m.root).value = p.description;
    $("#sp-inc", m.root).value = p.include.join(", ");
    $("#sp-exc", m.root).value = p.exclude.join(", ");
    $("#sp-minm", m.root).value = p.minMins;
    $("#sp-maxm", m.root).value = p.maxMins;
    $("#sp-media", m.root).checked = p.mediaOnly;
    $("#sp-unread", m.root).checked = p.unreadOnly;
    updatePreview();
  });
  updatePreview();

  $("#sp-del", m.root)?.addEventListener("click", async () => {
    const list = await getSpaces();
    await setSpaces(list.filter((x) => x.id !== space.id));
    m.close();
    toast("Space removed.");
    onSaved(null, true);
  });

  $("#sp-form", m.root).onsubmit = async (e) => {
    e.preventDefault();
    const next = {
      ...sp,
      id: space ? space.id : uid("sp-"),
      icon: $("#sp-ico", m.root).value.trim() || "✦",
      name: $("#sp-name", m.root).value.trim(),
      description: $("#sp-desc", m.root).value.trim(),
      include: splitCsv($("#sp-inc", m.root).value),
      exclude: splitCsv($("#sp-exc", m.root).value),
      folders: $("#sp-folder", m.root).value ? [$("#sp-folder", m.root).value] : [],
      minMins: Math.max(0, Number($("#sp-minm", m.root).value) || 0),
      maxMins: Math.max(0, Number($("#sp-maxm", m.root).value) || 0),
      mediaOnly: $("#sp-media", m.root).checked,
      unreadOnly: $("#sp-unread", m.root).checked,
      alertOnMatch: $("#sp-alert", m.root).checked,
    };
    const list = await getSpaces();
    await setSpaces(space ? list.map((x) => (x.id === space.id ? next : x)) : [...list, next]);

    if (next.alertOnMatch && next.include.length) {
      const rules = await getAlerts();
      const linked = rules.find((x) => x.spaceId === next.id);
      const alertObj = {
        id: linked ? linked.id : uid("ar-"),
        spaceId: next.id,
        kind: "feed-topic",
        name: `${next.icon} ${next.name}`,
        include: next.include,
        exclude: next.exclude,
        folder: next.folders[0] || "",
        feedIds: [],
        enabled: true,
        seenIds: linked?.seenIds || [],
      };
      await setAlerts(linked ? rules.map((x) => (x.id === linked.id ? alertObj : x)) : [...rules, alertObj]);
    }

    m.close();
    toast(space ? "Space updated." : `Created Space "${next.name}".`);
    onSaved(next, false);
  };
}

export async function openBriefingModal(subs, itemsMap, readSet, minsOfFn, onJump) {
  const [spaces, inbox] = await Promise.all([getSpaces(), getInbox()]);
  const b = buildLocalBriefing(subs, itemsMap, readSet, spaces, inbox, minsOfFn);
  const trends = discoverLocalTrends(subs, itemsMap, readSet, lib.items);
  const subTitle = (id) => subs.find((s) => s.id === id)?.title || "Feed";

  const m = modal({
    title: "Your Private Briefing",
    wide: true,
    body: `<div class="fd-briefing">
      <div class="fd-privacy-pill"><span>🔒 100% Local Briefing · ${b.totalUnread} unread across ${plural(subs.length, "feed")} · Zero cloud tracking</span></div>
      ${b.unreadAlerts.length ? `<div class="fd-bf-sec"><h4>Quiet Alerts (${b.unreadAlerts.length})</h4>
        ${b.unreadAlerts.slice(0, 5).map((a) => `<div class="fd-bf-row"><strong>${esc(a.title)}</strong><span class="fd-evidence">${esc(a.evidence)}</span></div>`).join("")}</div>` : `<p class="muted">No unread quiet alerts right now.</p>`}
      ${b.spaceSummaries.length ? `<div class="fd-bf-sec"><h4>Your Spaces</h4>
        ${b.spaceSummaries.map((s) => `<div class="fd-bf-space"><div style="display:flex;justify-content:space-between;align-items:center"><strong>${esc(s.space.icon)} ${esc(s.space.name)}</strong><button type="button" class="btn btn-sm" data-jump="sp:${esc(s.space.id)}">${s.unread} unread · Open</button></div>
          ${s.top.length ? `<ul>${s.top.map((it) => `<li>${esc(it.title)} <span class="muted">(${esc(subTitle(it.feed))})</span></li>`).join("")}</ul>` : `<p class="muted" style="margin:4px 0 0">Nothing matching right now.</p>`}</div>`).join("")}</div>` : ""}
      ${trends.emerging.length || trends.shelfHits.length ? `<div class="fd-bf-sec"><h4>Autonomous Radar (Detected Locally)</h4>
        ${trends.shelfHits.map((h) => `<div class="fd-bf-row"><strong>📚 ${esc(h.shelfTitle)} mentioned</strong><span class="muted" style="font-size:12.5px">${esc(h.itemTitle)} (${esc(h.feedTitle)})</span></div>`).join("")}
        ${trends.emerging.length ? `<div class="chips" style="margin-top:4px">${trends.emerging.map((t) => `<button type="button" class="chip" data-radar-topic="${esc(t.topic)}" title="${esc(t.sample)}">✦ ${esc(t.topic)} (${t.feedCount} feeds) + Alert</button><button type="button" class="chip" data-radar-space="${esc(t.topic)}" title="Create a Space for ${esc(t.topic)}">+ Space</button>`).join("")}</div>` : ""}
      </div>` : ""}
      ${b.freshToday.length ? `<div class="fd-bf-sec"><h4>Fresh in the last 24h</h4>
        <ul>${b.freshToday.map((it) => `<li><strong>${esc(it.title)}</strong> <span class="muted">· ${esc(subTitle(it.feed))}</span></li>`).join("")}</ul></div>` : ""}
      <div id="bf-ai-box" style="margin-top:12px"></div>
    </div>`,
    actions: `<button class="btn" type="button" id="bf-copy">Copy Markdown</button><button class="btn" type="button" id="bf-ai-btn">✦ Optional AI Summary</button><button class="btn btn-accent" type="button" data-close>Done</button>`,
  });

  $("#bf-copy", m.root)?.addEventListener("click", async () => {
    const md = [
      `# Kitsune Private Briefing (${new Date().toLocaleDateString()})`,
      b.unreadAlerts.length ? `\n## Quiet Alerts (${b.unreadAlerts.length})\n` + b.unreadAlerts.map((a) => `- **${a.title}** — _${a.evidence}_`).join("\n") : "",
      b.spaceSummaries.length ? `\n## Spaces\n` + b.spaceSummaries.map((s) => `### ${s.space.icon} ${s.space.name} (${s.unread} unread)\n` + s.top.map((it) => `- ${it.title} (${subTitle(it.feed)})`).join("\n")).join("\n") : "",
      b.freshToday.length ? `\n## Fresh in the last 24h\n` + b.freshToday.map((it) => `- ${it.title} (${subTitle(it.feed)})`).join("\n") : "",
    ].filter(Boolean).join("\n");
    try { await navigator.clipboard.writeText(md); toast("Briefing copied as Markdown."); } catch { toast("Couldn't copy briefing."); }
  });

  m.root.addEventListener("click", (e) => {
    const j = e.target.closest("[data-jump]");
    if (j) { m.close(); onJump?.(j.dataset.jump); return; }
    const rt = e.target.closest("[data-radar-topic]");
    if (rt) {
      const topic = rt.dataset.radarTopic;
      m.close();
      openAlertDialog({ prefill: { kind: "feed-topic", name: `Topic: ${topic}`, include: [topic] } });
      return;
    }
    const rs = e.target.closest("[data-radar-space]");
    if (rs) {
      const topic = rs.dataset.radarSpace;
      m.close();
      openSpaceDialog({ space: { name: topic[0].toUpperCase() + topic.slice(1), icon: "✦", description: `Auto-detected across feeds`, include: [topic], exclude: [], folders: [], feedIds: [], mediaOnly: false, unreadOnly: false, minMins: 0, maxMins: 0, alertOnMatch: false }, subs, onSaved: (next) => { if (next) onJump?.("sp:" + next.id); } });
    }
  });

  $("#bf-ai-btn", m.root).onclick = async (ev) => {
    const btn = ev.currentTarget;
    const AI = await import("./ai.js");
    const c = AI.cfg();
    if (!c.provider) return toast("Pick an AI engine in Ask AI first (WebGPU or Built-in browser AI stay 100% on-device).");
    const where = AI.ENGINES[c.provider]?.where === "device" ? "On-device (Private)" : `Cloud (${AI.engineName(c.provider)})`;
    btn.disabled = true;
    const box = $("#bf-ai-box", m.root);
    box.innerHTML = `<div class="panel"><small class="muted">AI Summary · ${esc(where)}</small><p id="bf-ai-out" style="margin:6px 0 0;white-space:pre-wrap"></p></div>`;
    const out = $("#bf-ai-out", m.root);
    const lines = [
      ...b.unreadAlerts.slice(0, 6).map((a) => `ALERT [${a.ruleName}]: ${a.title} (${a.evidence})`),
      ...b.freshToday.map((it) => `ARTICLE [${subTitle(it.feed)}]: ${it.title}`),
    ];
    if (!lines.length) { out.textContent = "Nothing new to summarize."; btn.disabled = false; return; }
    try {
      await AI.chat([
        { role: "system", content: "Summarize these feed updates and alerts into 3-5 concise bullet points. Only state facts present in the list." },
        { role: "user", content: lines.join("\n") },
      ], { onToken: (t) => { out.textContent += t; } });
    } catch (err) {
      out.textContent = "Couldn't summarize: " + err.message;
    } finally {
      btn.disabled = false;
    }
  };
}

// ---------- local export / import & shelf radar ----------
export async function exportAlertsBundle() {
  const [alerts, spaces, missions] = await Promise.all([getAlerts(), getSpaces(), getMissions()]);
  const cleanAlerts = alerts.map(({ seenIds, lastRun, lastTriggered, lastHash, lastValue, lastLog, ...rest }) => rest);
  const cleanMissions = missions.map(({ lastRun, lastLog, ...rest }) => rest);
  const payload = { kitsuneAlerts: 1, exportedAt: new Date().toISOString(), alerts: cleanAlerts, spaces, missions: cleanMissions };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
  a.download = "kitsune-alerts-spaces.json";
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast(`Exported ${plural(cleanAlerts.length, "alert")}, ${plural(spaces.length, "space")}, and ${plural(cleanMissions.length, "mission")}.`);
}

export function importAlertsBundle(onDone = () => {}) {
  const inp = document.createElement("input");
  inp.type = "file"; inp.accept = ".json,application/json";
  inp.onchange = async () => {
    try {
      const j = JSON.parse(await inp.files[0].text());
      if (!j || !j.kitsuneAlerts) throw new Error("Not a Kitsune alerts & spaces file.");
      const [curA, curS, curM] = await Promise.all([getAlerts(), getSpaces(), getMissions()]);
      const haveA = new Set(curA.map((x) => x.id)), haveS = new Set(curS.map((x) => x.id)), haveM = new Set(curM.map((x) => x.id));
      const addA = (j.alerts || []).filter((x) => x.kind && !haveA.has(x.id));
      const addS = (j.spaces || []).filter((x) => x.name && !haveS.has(x.id));
      const addM = (j.missions || []).filter((x) => x.goal && !haveM.has(x.id));
      await Promise.all([setAlerts([...curA, ...addA]), setSpaces([...curS, ...addS]), setMissions([...curM, ...addM])]);
      toast(`Imported ${plural(addA.length, "alert")}, ${plural(addS.length, "space")}, and ${plural(addM.length, "mission")}.`);
      onDone();
    } catch (e) { toast(e.message || "Couldn't read that file."); }
  };
  inp.click();
}

export async function createSeriesShelfAlert(onSaved = () => {}) {
  const titles = [...new Set(
    (lib.items || [])
      .filter((it) => it.type === "manga")
      .map((it) => (it.link?.title || it.series || "").trim())
      .filter((t) => t.length >= 3)
  )].slice(0, 25);
  if (!titles.length) return toast("Add or link manga series to your library first.");
  await openAlertDialog({
    prefill: {
      kind: "feed-topic",
      name: "My Shelf Release Radar",
      include: titles,
    },
    onSaved,
  });
}

export async function openAlertsPrivacyDialog(onSaved = () => {}) {
  const p = await getAlertsPrivacy();
  const m = modal({
    title: "Alerts & Privacy Settings",
    body: `<p class="muted" style="margin-top:0">All alert rules, Spaces, and matching run locally in your browser. Nothing is sent to external profiling servers.</p>
      <form class="form" id="ap-form">
        <label class="chk"><input type="checkbox" id="ap-paused" ${p.paused ? "checked" : ""}> Pause all quiet alerts</label>
        <label class="chk"><input type="checkbox" id="ap-incog" ${p.respectIncognito ? "checked" : ""}> Respect Incognito mode (don't log alerts while Incognito is on)</label>
        <label class="chk"><input type="checkbox" id="ap-toast" ${p.notifyToast ? "checked" : ""}> Show in-app toast when an alert fires</label>
        <label class="chk"><input type="checkbox" id="ap-os" ${p.notifyOs ? "checked" : ""}> Send browser notification when tab is hidden</label>
        <label class="chk"><input type="checkbox" id="ap-qh" ${p.quietHours ? "checked" : ""}> Enable Quiet Hours (log to inbox silently without popups)</label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <div><label class="lbl">Quiet from</label><input class="field" type="time" id="ap-qs" value="${esc(p.quietStart || "22:00")}"></div>
          <div><label class="lbl">Until</label><input class="field" type="time" id="ap-qe" value="${esc(p.quietEnd || "08:00")}"></div>
        </div>
        <label class="chk"><input type="checkbox" id="ap-ab" ${p.autoBriefing ? "checked" : ""}> Autonomous daily briefing (runs quietly once a day while Kitsune is open)</label>
        <label class="lbl">Briefing hour <input class="field" type="number" id="ap-abh" min="0" max="23" value="${esc(p.briefingHour ?? 8)}" style="width:84px;display:inline-block">:00</label>
        <label class="chk"><input type="checkbox" id="ap-tr" ${p.autoTriage ? "checked" : ""}> Autonomous background triage (auto-snooze noisy rules for 24h &amp; log to Scout)</label>
      </form>`,
    actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="ap-form">Save</button>`,
  });
  $("#ap-form", m.root).onsubmit = async (e) => {
    e.preventDefault();
    const next = {
      paused: $("#ap-paused", m.root).checked,
      respectIncognito: $("#ap-incog", m.root).checked,
      notifyToast: $("#ap-toast", m.root).checked,
      notifyOs: $("#ap-os", m.root).checked,
      quietHours: $("#ap-qh", m.root).checked,
      quietStart: $("#ap-qs", m.root).value || "22:00",
      quietEnd: $("#ap-qe", m.root).value || "08:00",
      autoBriefing: $("#ap-ab", m.root).checked,
      briefingHour: clamp(Number($("#ap-abh", m.root).value) || 8, 0, 23),
      autoTriage: $("#ap-tr", m.root).checked,
    };
    if (next.notifyOs && "Notification" in window && Notification.permission === "default") {
      try { await Notification.requestPermission(); } catch {}
    }
    await setAlertsPrivacy(next);
    m.close();
    toast("Alert privacy settings saved.");
    onSaved(next);
  };
}

export async function openAgentModal({ onDone = () => {} } = {}) {
  const [subs, itemsMap, readSet, inbox] = await Promise.all([F.getSubs(), F.getItems(), F.getRead(), getInbox()]);
  const missions = [
    "Prepare my morning briefing and check feeds",
    "Watch my manga shelf for new releases",
    "Snooze noisy alerts and tidy old articles",
    "Create a Space and quiet alert for rust, ai",
  ];
  const m = modal({
    title: "Kitsune Local Agent",
    wide: true,
    body: `<p class="muted" style="margin-top:0">Plan and run multi-step feed, Space, and alert workflows 100% on-device. Every step is previewed before it runs.</p>
      <div class="chips" id="ag-chips" style="margin-bottom:10px">${missions.map((q) => `<button type="button" class="chip" data-agm="${esc(q)}">${esc(q)}</button>`).join("")}</div>
      <div style="display:flex;gap:6px"><input class="field" id="ag-goal" placeholder="Describe a goal (e.g. Create a Space and quiet alert for webgpu)" style="flex:1"><button class="btn" type="button" id="ag-plan-btn">Plan</button><button class="btn" type="button" id="ag-ai-plan" title="Use on-device AI to break down complex goals">✦ AI Plan</button></div>
      <div id="ag-plan" style="margin-top:12px;display:grid;gap:6px"></div>`,
    actions: `<button class="btn" type="button" id="ag-undo" hidden style="margin-right:auto">Undo run</button><button class="btn" type="button" id="ag-sched" disabled title="Run this goal automatically on a schedule">📌 Schedule</button><button class="btn" type="button" data-close>Close</button><button class="btn btn-accent" type="button" id="ag-run" disabled>Run plan</button>`,
  });

  let currentSteps = [];
  const renderPlan = () => {
    const box = $("#ag-plan", m.root);
    currentSteps = planAgentGoal($("#ag-goal", m.root).value, { subs, itemsMap, inbox, libItems: lib.items });
    $("#ag-run", m.root).disabled = !currentSteps.length;
    $("#ag-sched", m.root).disabled = !currentSteps.length;
    box.innerHTML = currentSteps.length
      ? currentSteps.map((s, idx) => `<div class="fd-bf-row" data-ag-step="${idx}"><span><strong>${idx + 1}.</strong> ${esc(s.label)}</span><small class="muted" data-ag-st="${idx}">Ready</small></div>`).join("")
      : `<p class="muted">Type a goal or pick a mission above to generate a local action plan.</p>`;
  };

  $("#ag-chips", m.root).onclick = (e) => {
    const b = e.target.closest("[data-agm]"); if (!b) return;
    $("#ag-goal", m.root).value = b.dataset.agm;
    renderPlan();
  };
  $("#ag-plan-btn", m.root).onclick = renderPlan;
  $("#ag-goal", m.root).addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); renderPlan(); } });

  $("#ag-ai-plan", m.root).onclick = async () => {
    const goal = $("#ag-goal", m.root).value.trim();
    if (!goal) return toast("Describe a goal first.");
    const AI = await import("./ai.js"), c = AI.cfg();
    if (!c.provider || AI.ENGINES[c.provider]?.where !== "device") {
      return toast("Select an on-device AI engine (WebGPU or Built-in browser AI) in Ask AI for private AI planning.");
    }
    const box = $("#ag-plan", m.root);
    box.innerHTML = `<p class="muted">Planning on-device…</p>`;
    try {
      const reply = await AI.chat([
        { role: "system", content: "Return ONLY a JSON array of steps. Allowed ops: create_space (args: {name, include:[]}), create_alert (args: {kind:'feed-topic', name, include:[]}), snooze_noisy (args:{}), mark_old_read (args:{days:7}), eval_feeds (args:{}), open_briefing (args:{})." },
        { role: "user", content: goal },
      ]);
      const match = reply.match(/\[[\s\S]*\]/);
      const parsed = match ? JSON.parse(match[0]) : [];
      if (!Array.isArray(parsed) || !parsed.length) return renderPlan();
      currentSteps = parsed.filter((s) => s && s.op).map((s) => ({ op: s.op, label: s.label || s.op, args: s.args || {} }));
      $("#ag-run", m.root).disabled = !currentSteps.length;
      $("#ag-sched", m.root).disabled = !currentSteps.length;
      box.innerHTML = currentSteps.map((s, idx) => `<div class="fd-bf-row" data-ag-step="${idx}"><span><strong>${idx + 1}.</strong> ${esc(s.label)}</span><small class="muted" data-ag-st="${idx}">Ready (AI)</small></div>`).join("");
    } catch { renderPlan(); }
  };

  $("#ag-sched", m.root).onclick = async () => {
    const goal = $("#ag-goal", m.root).value.trim();
    if (!goal) return;
    const list = await getMissions();
    await setMissions([...list, { id: uid("ms-"), goal, everyMins: 360, enabled: true, lastRun: 0, lastLog: "Scheduled (every 6h)" }]);
    toast("Scheduled as an Autonomous Mission (every 6h).");
    await logScout(`Scheduled mission: "${goal.slice(0, 50)}"`);
    await onDone();
  };

  let undoStack = [];
  const runUndo = async () => {
    for (const fn of [...undoStack].reverse()) await fn();
    undoStack = [];
    $("#ag-undo", m.root).hidden = true;
    await logScout("Agent run undone.");
    toast("Agent changes undone.");
    await onDone();
  };
  $("#ag-undo", m.root).onclick = runUndo;

  $("#ag-run", m.root).onclick = async () => {
    const runBtn = $("#ag-run", m.root);
    runBtn.disabled = true;
    const res = await executeAgentSteps(currentSteps, {
      subs, itemsMap, readSet, inbox,
      onStep: (i, status) => { const stEl = $(`[data-ag-st="${i}"]`, m.root); if (stEl) stEl.textContent = status; },
    });
    undoStack = res.undoStack;
    if (undoStack.length) $("#ag-undo", m.root).hidden = false;
    await logScout(`Agent ran ${currentSteps.length} step(s): "${$("#ag-goal", m.root).value.slice(0, 60)}"`);
    toast("Agent finished.", undoStack.length ? { action: "Undo", ms: 7000, onAction: runUndo } : undefined);
    await onDone();
    if (res.shouldOpenBriefing) {
      m.close();
      openBriefingModal(subs, itemsMap, await F.getRead(), null, () => { location.hash = "feeds"; });
    }
  };
}

