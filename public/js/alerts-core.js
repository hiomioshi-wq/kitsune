// Pure, deterministic matching, filtering, natural-language rule parsing, and briefing logic for Quiet Alerts & Spaces.
// Zero DOM or network dependencies — runs 100% locally and can be unit-tested in Node.

export const DEFAULT_PRIVACY = {
  paused: false,
  respectIncognito: true,
  notifyToast: true,
  notifyOs: false,
  quietHours: false,
  quietStart: "22:00",
  quietEnd: "08:00",
  autoBriefing: false,
  briefingHour: 8,
  autoTriage: false,
};

export const SPACE_PRESETS = [
  { name: "Release Radar", icon: "✦", description: "New chapters, volumes, releases, and announcements.", include: ["release", "chapter", "volume", "announced", "launch", "update"], exclude: [], mediaOnly: false, unreadOnly: true, minMins: 0, maxMins: 0 },
  { name: "Quick Reads", icon: "⚡", description: "Short articles under 5 minutes.", include: [], exclude: [], mediaOnly: false, unreadOnly: true, minMins: 0, maxMins: 5 },
  { name: "Deep Dives", icon: "◈", description: "Longform essays and 8+ minute reads.", include: [], exclude: [], mediaOnly: false, unreadOnly: false, minMins: 8, maxMins: 0 },
  { name: "Podcasts & Media", icon: "🎧", description: "Audio and video episodes across your feeds.", include: [], exclude: [], mediaOnly: true, unreadOnly: false, minMins: 0, maxMins: 0 },
];

export const ALERT_PRESETS = [
  { label: "✦ Release / Chapter", kind: "feed-topic", name: "Release & Chapter Radar", include: ["release", "chapter", "volume", "/vol\\.?\\s*\\d+/i"], exclude: ["spoiler"] },
  { label: "🏷 Price Drop", kind: "page-watch", name: "Price Drop Watcher", condition: "below", value: "20" },
  { label: "🔔 Restock", kind: "page-watch", name: "Restock Watcher", condition: "contains", value: "In Stock" },
  { label: "📚 Unread Cap", kind: "digest-threshold", name: "Unread Stack Alert", minUnread: 20 },
];

const stripHtml = (s) => String(s || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

/** Match plain keywords or /regex/flags against text; returns the matched token or "". */
export function matchToken(text, patterns) {
  if (!patterns?.length || !text) return "";
  const hay = String(text);
  const low = hay.toLowerCase();
  for (const raw of patterns) {
    const p = String(raw || "").trim();
    if (!p) continue;
    if (p.startsWith("/") && p.lastIndexOf("/") > 0) {
      const last = p.lastIndexOf("/");
      const body = p.slice(1, last);
      const flags = p.slice(last + 1).replace(/[^gimsuy]/g, "");
      try {
        const m = hay.match(new RegExp(body, flags || "i"));
        if (m) return m[0];
      } catch {}
    } else if (low.includes(p.toLowerCase())) {
      return p;
    }
  }
  return "";
}

export function extractNumber(text) {
  const m = String(text || "").replace(/,/g, "").match(/-?\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : NaN;
}

export function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

/** Return a short snippet centered around the first difference between prev and next text. */
export function diffSnippet(prev, next, maxLen = 160) {
  const a = String(prev || ""), b = String(next || "");
  if (!a) return b.slice(0, maxLen);
  let i = 0;
  const min = Math.min(a.length, b.length);
  while (i < min && a[i] === b[i]) i++;
  if (i === a.length && i === b.length) return b.slice(0, maxLen);
  const start = Math.max(0, i - 30);
  const prefix = start > 0 ? "…" : "";
  return prefix + b.slice(start, start + maxLen);
}

export function inQuietHours(priv, nowDate = new Date()) {
  if (!priv?.quietHours || !priv.quietStart || !priv.quietEnd) return false;
  const toMins = (s) => { const [h, m] = String(s).split(":").map(Number); return (h || 0) * 60 + (m || 0); };
  const cur = nowDate.getHours() * 60 + nowDate.getMinutes();
  const a = toMins(priv.quietStart), b = toMins(priv.quietEnd);
  return a <= b ? (cur >= a && cur < b) : (cur >= a || cur < b);
}

export function itemHaystack(item) {
  return `${item.title || ""} ${stripHtml(item.html).slice(0, 400)} ${(item.tags || []).join(" ")}`;
}

export function filterItemsForSpace(space, allItems, subs, readSet, minsOfFn) {
  if (!space) return [];
  const folderSubs = space.folders?.length
    ? new Set(subs.filter((s) => space.folders.includes(s.folder)).map((s) => s.id))
    : null;
  const feedSet = space.feedIds?.length ? new Set(space.feedIds) : null;
  const mutedSet = new Set(subs.filter((s) => s.muted).map((s) => s.id));

  return allItems.filter((item) => {
    if (mutedSet.has(item.feed)) return false;
    if (feedSet && !feedSet.has(item.feed)) return false;
    if (folderSubs && !folderSubs.has(item.feed)) return false;
    if (space.unreadOnly && readSet.has(item.id)) return false;
    if (space.mediaOnly && !item.media?.url) return false;
    if ((space.minMins > 0 || space.maxMins > 0) && minsOfFn) {
      const m = minsOfFn(item.html);
      if (space.minMins > 0 && m < space.minMins) return false;
      if (space.maxMins > 0 && m > space.maxMins) return false;
    }
    const hay = itemHaystack(item);
    if (space.exclude?.length && matchToken(hay, space.exclude)) return false;
    if (space.include?.length && !matchToken(hay, space.include)) return false;
    return true;
  });
}

export function buildLocalBriefing(subs, itemsMap, readSet, spaces, inbox, minsOfFn, now = Date.now()) {
  const allItems = subs.flatMap((s) => (itemsMap[s.id] || []).map((i) => ({ ...i, feed: s.id })));
  const unreadAlerts = (inbox || []).filter((a) => !a.read);
  const spaceSummaries = (spaces || []).map((sp) => {
    const matches = filterItemsForSpace(sp, allItems, subs, readSet, minsOfFn);
    const unread = matches.filter((i) => !readSet.has(i.id));
    return { space: sp, total: matches.length, unread: unread.length, top: (unread.length ? unread : matches).slice(0, 3) };
  });
  const freshToday = allItems
    .filter((i) => !readSet.has(i.id) && now - (i.date || 0) < 864e5)
    .sort((a, b) => (b.date || 0) - (a.date || 0))
    .slice(0, 5);
  return { unreadAlerts, spaceSummaries, freshToday, totalUnread: allItems.filter((i) => !readSet.has(i.id)).length };
}

/** Deterministic natural-language parser for Muse-style alert descriptions (100% offline). */
export function parseNaturalAlert(text) {
  const raw = String(text || "").trim();
  if (!raw) return null;
  const urlMatch = raw.match(/https?:\/\/\S+/i);
  const belowMatch = raw.match(/(?:below|under|less than|<=|≤)\s*\$?\s*(-?\d+(?:\.\d+)?)/i);
  const aboveMatch = raw.match(/(?:above|over|more than|>=|≥|reaches|hits)\s*\$?\s*(-?\d+(?:\.\d+)?)/i);
  const unreadMatch = raw.match(/unread.*?(\d+)/i) || raw.match(/(\d+)\s+unread/i);

  if (urlMatch) {
    const url = urlMatch[0].replace(/[.,;)]+$/, "");
    let condition = "changed", value = "";
    if (belowMatch) { condition = "below"; value = belowMatch[1]; }
    else if (aboveMatch) { condition = "above"; value = aboveMatch[1]; }
    else {
      const kw = raw.match(/(?:contains?|mentions?|says?|has)\s+["']?([^"']+?)["']?$/i);
      if (kw) { condition = "contains"; value = kw[1].trim(); }
    }
    return { kind: "page-watch", name: raw.slice(0, 48), url, condition, value };
  }

  if (unreadMatch) {
    return { kind: "digest-threshold", name: `Unread ≥ ${unreadMatch[1]}`, minUnread: Math.max(1, Number(unreadMatch[1])) };
  }

  const cleaned = raw
    .replace(/^(?:alert|notify|ping|tell)\s+me\s+(?:when|if|about)\s+/i, "")
    .replace(/\b(?:appears?|is\s+posted|is\s+published|shows?\s+up)\b/gi, "")
    .trim();
  const parts = cleaned.split(/\s*(?:,|\/|\bor\b)\s*/i).map((s) => s.trim()).filter(Boolean);
  return {
    kind: "feed-topic",
    name: raw.slice(0, 48),
    include: parts.length ? parts : [cleaned || raw],
  };
}

/** Deterministic natural-language parser for Muse-style Custom Spaces (100% offline). */
export function parseNaturalSpace(text) {
  const raw = String(text || "").trim();
  if (!raw) return null;
  const low = raw.toLowerCase();
  const mediaOnly = /\b(podcasts?|audio|video|episodes?)\b/i.test(raw);
  const unreadOnly = /\bunread\b/i.test(raw);
  const underM = raw.match(/(?:under|max|<=|less than)\s*(\d+)\s*(?:min|minute|m)\b/i);
  const overM = raw.match(/(?:over|min|>=|more than|at least)\s*(\d+)\s*(?:min|minute|m)\b/i);

  let topicPart = raw
    .replace(/\b(?:unread\s+only|only\s+unread|unread|podcasts?|audio|video|episodes?|quick|short)\b/gi, "")
    .replace(/(?:under|max|<=|less than|over|min|>=|more than|at least)\s*\d+\s*(?:min|minute|m)\b/gi, "")
    .replace(/\b(?:reads?|articles?|about|for|on|with|space)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  const include = topicPart ? topicPart.split(/\s*(?:,|\/|\bor\b|\band\b)\s*/i).map((s) => s.trim()).filter((s) => s.length >= 2) : [];

  return {
    name: raw.slice(0, 36),
    icon: mediaOnly ? "🎧" : underM ? "⚡" : overM ? "◈" : "✦",
    include,
    mediaOnly,
    unreadOnly,
    maxMins: underM ? Number(underM[1]) : (/\bquick\b/i.test(low) && !overM ? 5 : 0),
    minMins: overM ? Number(overM[1]) : 0,
  };
}

const STOP_WORDS = new Set(["the", "and", "for", "with", "that", "this", "from", "your", "into", "about", "what", "when", "where", "will", "have", "has", "are", "was", "were", "been", "not", "but", "you", "our", "out", "new", "how", "why", "who", "all", "can", "more", "over", "than", "just", "now", "here", "one", "two"]);

/**
 * Autonomously scan local unread feed items to find:
 * 1) Emerging topics appearing across multiple distinct feeds recently.
 * 2) Mentions of manga/book titles from the user's own local library.
 * 100% deterministic and on-device.
 */
export function discoverLocalTrends(subs, itemsMap, readSet, libItems = [], now = Date.now()) {
  const cutoff = now - 72 * 3600_000;
  const muted = new Set(subs.filter((s) => s.muted).map((s) => s.id));
  const topicFeeds = new Map();
  const shelfHits = [];
  const shelfTitles = [...new Set(
    (libItems || [])
      .map((it) => (it.link?.title || it.series || it.title || "").trim())
      .filter((t) => t.length >= 4)
  )].slice(0, 40);

  for (const s of subs) {
    if (muted.has(s.id)) continue;
    for (const it of itemsMap[s.id] || []) {
      if (readSet.has(it.id)) continue;
      if (it.date && it.date < cutoff) continue;

      // Check tags and title words for cross-feed trends
      const tokens = new Set([
        ...(it.tags || []).map((t) => String(t).trim().toLowerCase()).filter((t) => t.length >= 3),
        ...String(it.title || "").toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter((w) => w.length >= 4 && !STOP_WORDS.has(w)),
      ]);
      for (const tok of tokens) {
        if (!topicFeeds.has(tok)) topicFeeds.set(tok, { feeds: new Set(), count: 0, sample: it.title });
        const entry = topicFeeds.get(tok);
        entry.feeds.add(s.id);
        entry.count++;
      }

      // Check local library title mentions
      const lowTitle = String(it.title || "").toLowerCase();
      for (const st of shelfTitles) {
        if (lowTitle.includes(st.toLowerCase())) {
          shelfHits.push({ shelfTitle: st, itemTitle: it.title, feedTitle: s.title, itemId: it.id, feedId: s.id });
          break;
        }
      }
    }
  }

  const emerging = [...topicFeeds.entries()]
    .filter(([, v]) => v.feeds.size >= 2 && v.count >= 2)
    .sort((a, b) => (b[1].feeds.size - a[1].feeds.size) || (b[1].count - a[1].count))
    .slice(0, 5)
    .map(([topic, v]) => ({ topic, feedCount: v.feeds.size, itemCount: v.count, sample: v.sample }));

  return { emerging, shelfHits: shelfHits.slice(0, 5) };
}

/** Detect alert rules that fired >= threshold times in the last 24h so the user can tune or snooze them. */
export function detectNoisyRules(inbox = [], threshold = 8, now = Date.now()) {
  const cutoff = now - 86400_000;
  const counts = new Map();
  for (const a of inbox) {
    if (!a.ruleId || (a.at || 0) < cutoff) continue;
    counts.set(a.ruleId, (counts.get(a.ruleId) || 0) + 1);
  }
  const noisy = {};
  for (const [id, n] of counts) if (n >= threshold) noisy[id] = n;
  return noisy;
}

/** Detect feeds with errors or no posts in 45+ days. */
export function detectStaleFeeds(subs = [], itemsMap = {}, errors = {}, now = Date.now()) {
  const staleCutoff = now - 45 * 86400_000;
  const failing = [];
  const dormant = [];
  for (const s of subs) {
    if (s.muted) continue;
    if (errors[s.id]) { failing.push({ id: s.id, title: s.title, error: errors[s.id] }); continue; }
    const list = itemsMap[s.id] || [];
    if (!list.length) continue;
    const newest = Math.max(...list.map((i) => i.date || 0));
    if (newest > 0 && newest < staleCutoff) dormant.push({ id: s.id, title: s.title, lastDate: newest });
  }
  return { failing: failing.slice(0, 5), dormant: dormant.slice(0, 5) };
}

/**
 * Deterministic multi-step planner for the on-device Kitsune Agent.
 * Turns a user goal into explicit, inspectable local tool steps without cloud calls.
 */
export function planAgentGoal(goalText, ctx = {}) {
  const raw = String(goalText || "").trim();
  const low = raw.toLowerCase();
  const steps = [];
  if (!raw) return steps;

  const { subs = [], itemsMap = {}, inbox = [], libItems = [] } = ctx;

  // 1. Page / price watcher goal
  if (/https?:\/\/\S+/i.test(raw)) {
    const parsed = parseNaturalAlert(raw);
    if (parsed) {
      steps.push({ op: "create_alert", label: `Create page watcher for ${parsed.url}`, args: parsed });
      steps.push({ op: "run_page_watches", label: "Run live initial page check", args: {} });
    }
  }

  // 2. Manga / library shelf radar goal
  if (/\b(shelf|library|manga|series|release)\b/i.test(low) && !/https?:\/\//i.test(raw)) {
    const titles = [...new Set(
      (libItems || []).filter((i) => i.type === "manga").map((i) => (i.link?.title || i.series || "").trim()).filter((t) => t.length >= 3)
    )].slice(0, 25);
    if (titles.length) {
      steps.push({ op: "create_alert", label: `Create Shelf Release Radar (${titles.length} series)`, args: { kind: "feed-topic", name: "My Shelf Release Radar", include: titles } });
    }
  }

  // 3. Space + Alert creation for a topic
  if (/\b(space|hub|topic|watch|track|follow|alert)\b/i.test(low) && !/https?:\/\//i.test(raw) && !/\b(noisy|snooze|clean|old|triage)\b/i.test(low)) {
    const sp = parseNaturalSpace(raw.replace(/\b(set up|create|make|build|with|and|quiet|alert|space)\b/gi, " "));
    if (sp && sp.include?.length) {
      if (/\bspace\b/i.test(low)) steps.push({ op: "create_space", label: `Create Space "${sp.name}" (${sp.include.join(", ")})`, args: sp });
      if (/\b(alert|watch|notify|ping)\b/i.test(low)) steps.push({ op: "create_alert", label: `Create Quiet Alert for ${sp.include.join(", ")}`, args: { kind: "feed-topic", name: sp.name, include: sp.include } });
    }
  }

  // 4. Cleanup / triage / snooze noisy rules / mark old read
  if (/\b(noisy|snooze|clean|triage|tidy|prune)\b/i.test(low)) {
    const noisyIds = Object.keys(detectNoisyRules(inbox));
    if (noisyIds.length) steps.push({ op: "snooze_noisy", label: `Snooze ${noisyIds.length} noisy alert rule(s) for 24h`, args: { ruleIds: noisyIds } });
    if (/\b(old|stale|7\s*days?|week|tidy|clean)\b/i.test(low)) steps.push({ op: "mark_old_read", label: "Mark unread articles older than 7 days as read", args: { days: 7 } });
  }

  // 5. Evaluate feeds / briefing
  if (/\b(check|scan|eval|briefing|summary|digest|morning|update)\b/i.test(low) || steps.length) {
    if (subs.length && Object.keys(itemsMap).length) steps.push({ op: "eval_feeds", label: "Evaluate all quiet feed alerts", args: {} });
    if (/\b(briefing|summary|digest|morning)\b/i.test(low)) steps.push({ op: "open_briefing", label: "Open Private Briefing", args: {} });
  }

  return steps;
}

