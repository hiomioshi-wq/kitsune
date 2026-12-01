import assert from "node:assert/strict";
import {
  matchToken,
  extractNumber,
  inQuietHours,
  filterItemsForSpace,
  buildLocalBriefing,
  parseNaturalAlert,
  parseNaturalSpace,
  discoverLocalTrends,
  detectNoisyRules,
  detectStaleFeeds,
  planAgentGoal,
  diffSnippet,
} from "../public/js/alerts-core.js";

// 1. matchToken: keywords & /regex/
assert.equal(matchToken("New Chapter 120 released!", ["release", "chapter"]), "release");
assert.equal(matchToken("Volume 14 out now", ["/vol(?:ume)?\\s*\\d+/i"]), "Volume 14");
assert.equal(matchToken("Nothing here", ["spoiler", "/\\d{4}/"]), "");

// 2. extractNumber
assert.equal(extractNumber("Price: $19.99"), 19.99);
assert.equal(extractNumber("1,250 yen"), 1250);
assert.ok(Number.isNaN(extractNumber("no numbers")));

// 3. inQuietHours (overnight & same-day)
const t23 = new Date("2026-11-30T23:30:00");
const t10 = new Date("2026-11-30T10:00:00");
assert.equal(inQuietHours({ quietHours: true, quietStart: "22:00", quietEnd: "08:00" }, t23), true);
assert.equal(inQuietHours({ quietHours: true, quietStart: "22:00", quietEnd: "08:00" }, t10), false);
assert.equal(inQuietHours({ quietHours: false, quietStart: "22:00", quietEnd: "08:00" }, t23), false);

// 4. filterItemsForSpace & buildLocalBriefing
const subs = [
  { id: "f1", title: "Manga News", folder: "Manga", muted: false },
  { id: "f2", title: "Muted Blog", folder: "Tech", muted: true },
];
const now = Date.now();
const itemsMap = {
  f1: [
    { id: "a1", title: "Chapter 50 Release", html: "<p>Out now</p>", tags: ["release"], date: now - 1000 },
    { id: "a2", title: "Spoiler recap", html: "<p>Spoilers inside</p>", tags: [], date: now - 2000 },
  ],
  f2: [{ id: "a3", title: "Release from muted", html: "<p>Should be hidden</p>", tags: [], date: now - 500 }],
};
const allItems = subs.flatMap((s) => (itemsMap[s.id] || []).map((i) => ({ ...i, feed: s.id })));
const space = { id: "sp1", name: "Releases", include: ["release"], exclude: ["spoiler"], unreadOnly: true };
const filtered = filterItemsForSpace(space, allItems, subs, new Set());
assert.deepEqual(filtered.map((x) => x.id), ["a1"]);

const briefing = buildLocalBriefing(subs, itemsMap, new Set(["a2"]), [space], [{ id: "in1", read: false }], null, now);
assert.equal(briefing.unreadAlerts.length, 1);
assert.equal(briefing.spaceSummaries[0].unread, 1);
assert.equal(briefing.totalUnread, 2); // a1 + a3 in itemsMap

// 5. parseNaturalAlert
const p1 = parseNaturalAlert("watch https://shop.example.com/item when price drops below $19.99");
assert.equal(p1.kind, "page-watch");
assert.equal(p1.url, "https://shop.example.com/item");
assert.equal(p1.condition, "below");
assert.equal(p1.value, "19.99");

const p2 = parseNaturalAlert("alert me when chapter or release appears");
assert.equal(p2.kind, "feed-topic");
assert.deepEqual(p2.include, ["chapter", "release"]);

const p3 = parseNaturalAlert("notify when unread reaches 25");
assert.equal(p3.kind, "digest-threshold");
assert.equal(p3.minUnread, 25);

// 6. parseNaturalSpace
const s1 = parseNaturalSpace("quick unread podcasts under 10 min about rust or ai");
assert.equal(s1.mediaOnly, true);
assert.equal(s1.unreadOnly, true);
assert.equal(s1.maxMins, 10);
assert.deepEqual(s1.include, ["rust", "ai"]);

// 7. discoverLocalTrends
const trends = discoverLocalTrends(
  [
    { id: "f1", title: "Blog A", muted: false },
    { id: "f2", title: "Blog B", muted: false },
  ],
  {
    f1: [{ id: "t1", title: "Rustacean Station Episode 10", tags: ["rust"], date: now - 1000 }],
    f2: [{ id: "t2", title: "Rustacean Weekly & Witch Hat Atelier Vol 13", tags: ["rust"], date: now - 1000 }],
  },
  new Set(),
  [{ type: "manga", title: "Witch Hat Atelier" }],
  now
);
assert.ok(trends.emerging.some((e) => e.topic === "rust" && e.feedCount === 2));
assert.equal(trends.shelfHits.length, 1);
assert.equal(trends.shelfHits[0].shelfTitle, "Witch Hat Atelier");

// 8. detectNoisyRules & detectStaleFeeds
const noisyInbox = Array.from({ length: 9 }, (_, i) => ({ id: "n" + i, ruleId: "r1", at: now - 1000 }));
assert.equal(detectNoisyRules(noisyInbox, 8, now).r1, 9);
const health = detectStaleFeeds(
  [
    { id: "s1", title: "Broken Feed", muted: false },
    { id: "s2", title: "Old Blog", muted: false },
  ],
  { s2: [{ id: "old1", date: now - 60 * 86400_000 }] },
  { s1: "HTTP 500" },
  now
);
assert.equal(health.failing.length, 1);
assert.equal(health.dormant.length, 1);

// 9. planAgentGoal
const plan1 = planAgentGoal("Create a Space and quiet alert for rust, ai", { subs, itemsMap });
assert.ok(plan1.some((s) => s.op === "create_space"));
assert.ok(plan1.some((s) => s.op === "create_alert"));
assert.ok(plan1.some((s) => s.op === "eval_feeds"));

const plan2 = planAgentGoal("Snooze noisy alerts and tidy old articles", { subs, itemsMap, inbox: noisyInbox });
assert.ok(plan2.some((s) => s.op === "snooze_noisy"));
assert.ok(plan2.some((s) => s.op === "mark_old_read"));

const plan3 = planAgentGoal("watch https://example.com/book below 15", { subs, itemsMap });
assert.ok(plan3.some((s) => s.op === "create_alert" && s.args.kind === "page-watch" && s.args.value === "15"));
assert.ok(plan3.some((s) => s.op === "run_page_watches"));

const plan4 = planAgentGoal("Watch my manga shelf for new releases", { subs, itemsMap, libItems: [{ type: "manga", series: "Dandadan" }] });
assert.ok(plan4.some((s) => s.op === "create_alert" && s.args.include.includes("Dandadan")));

// 10. diffSnippet
const d = diffSnippet("Header Nav Home About Price: $25 Footer", "Header Nav Home About Price: $19 Footer", 40);
assert.ok(d.includes("$19"));

console.log("All alerts-core tests passed.");
