// __merge_entry_tools.js
import { $ as $4, esc as esc4, toast as toast4, coverHtml as coverHtml2 } from "../util.js";
import { coverSrc as coverSrc2, lib as lib4, kvGet as kvGet4, kvSet as kvSet3, allProgress as allProgress3, progressPct as progressPct3, saveItem as saveItem3, getQueue as getQueue2, setQueue as setQueue2, getItem as getItem4 } from "../store.js";
import { openItem as openItem2 } from "./common.js";

// tools2.js
import { $ as $3, esc as esc3, toast as toast3 } from "../util.js";
import { lib as lib3, kvGet as kvGet3, kvSet as kvSet2, allProgress as allProgress2, progressPct as progressPct2, getItem as getItem3, seriesGroups } from "../store.js";

// tools.js
import { $ as $2, esc as esc2, toast as toast2, coverHtml } from "../util.js";
import { coverSrc, lib as lib2, kvGet as kvGet2, kvSet, allProgress, progressPct, saveItem as saveItem2, getQueue, setQueue, getItem as getItem2 } from "../store.js";
import { openItem } from "./common.js";

// tools3.js
import { $, esc, toast } from "../util.js";
import { lib, kvGet, getItem, saveItem, seriesKey } from "../store.js";
import { castEditor } from "../cast.js";
var TOOLS3 = [
  ["cast", "Cast notebook", "Your own who's-who for each series."],
  ["timeline", "Reading timeline", "Everything you've finished, month by month."],
  ["foryou", "For you", "Recommendations based on what you rated highly."],
  ["tagman", "Tag manager", "Rename, merge or remove tags everywhere."]
];
var panels3 = {
  async cast(b) {
    const seen = /* @__PURE__ */ new Map();
    for (const i of items()) {
      const k = seriesKey(i);
      if (!seen.has(k)) seen.set(k, i.series || i.title);
    }
    if (!seen.size) {
      b.innerHTML = none("Add something to your shelf first.");
      return;
    }
    const notes = await kvGet("castNotes", {}) || {};
    b.innerHTML = `<select class="field" id="cn-s" style="width:100%" aria-label="Series">${[...seen].map(([k, t]) => `<option value="${esc(k)}">${esc(t)}${notes[k] ? ` (${Object.keys(notes[k]).length})` : ""}</option>`).join("")}</select><div id="cn-b" style="margin-top:12px"></div>`;
    const go = () => castEditor($("#cn-b", b), $("#cn-s", b).value);
    $("#cn-s", b).onchange = go;
    await go();
  },
  async timeline(b) {
    const st = await kvGet("stats", { finished: [] }) || {}, l = (st.finished || []).filter((f) => f.at).sort((x, y) => y.at - x.at);
    if (!l.length) {
      b.innerHTML = none("Finish something and it starts your timeline.");
      return;
    }
    const by = /* @__PURE__ */ new Map();
    for (const f of l) {
      const d = new Date(f.at * 1e3), k = d.toLocaleDateString(void 0, { month: "long", year: "numeric" });
      (by.get(k) || by.set(k, []).get(k)).push({ ...f, d });
    }
    b.innerHTML = `<p><b>${l.length}</b> finished</p>` + [...by].map(([m, x]) => `<h3 class="h3" style="margin-top:16px">${esc(m)} <small class="muted">${x.length}</small></h3>${x.map((f) => {
      const it = getItem(f.id), when = f.d.toLocaleDateString(void 0, { month: "short", day: "numeric" });
      return it ? row(it, `${when}${it.rating ? " \xB7 " + "\u2605".repeat(it.rating) : ""}`) : `<p class="muted">${when} \xB7 A title no longer on your shelf</p>`;
    }).join("")}`).join("");
  },
  async foryou(b) {
    const seeds = lib.items.filter((i) => i.link?.anilistId).sort((x, y) => (y.rating || 0) - (x.rating || 0)), ids = [...new Set(seeds.map((i) => +i.link.anilistId))].slice(0, 12);
    if (!ids.length) {
      b.innerHTML = none("Link a series on your shelf to AniList and rate it. Recommendations will come from those.");
      return;
    }
    b.innerHTML = `<p class="muted">Asking AniList\u2026</p>`;
    try {
      const h = btoa(JSON.stringify({ "content-type": "application/json", accept: "application/json" })), r = await fetch("/api/browse/raw?url=" + encodeURIComponent("https://graphql.anilist.co"), { method: "POST", headers: { "content-type": "application/json", "x-kb-req-headers": h }, body: JSON.stringify({ query: `query($ids:[Int]){Page(perPage:12){media(id_in:$ids){id title{english romaji} recommendations(perPage:12,sort:RATING_DESC){nodes{rating mediaRecommendation{id type isAdult title{english romaji} coverImage{large} averageScore genres}}}}}}`, variables: { ids } }) });
      if (!r.ok) throw 0;
      const j = await r.json(), list = (j.data ?? JSON.parse(j.text || "{}").data)?.Page?.media || [], have = new Set(ids), wt = Object.fromEntries(seeds.map((i) => [+i.link.anilistId, 1 + (i.rating || 0)])), score = /* @__PURE__ */ new Map(), name = (x) => x.title?.english || x.title?.romaji || "";
      for (const s of list) for (const n of s.recommendations?.nodes || []) {
        const x = n.mediaRecommendation;
        if (!x || x.isAdult || x.type !== "MANGA" || have.has(x.id)) continue;
        const c = score.get(x.id) || { x, pts: 0, why: /* @__PURE__ */ new Set() };
        c.pts += (wt[s.id] || 1) * Math.max(1, Math.log2(2 + Math.max(0, n.rating || 0)));
        c.why.add(name(s));
        score.set(x.id, c);
      }
      const top = [...score.values()].sort((p, q) => q.pts - p.pts).slice(0, 24);
      b.innerHTML = top.map(({ x, why }) => `<div class="tl-row"><a class="tl-cover" href="#manga/${x.id}" aria-label="${esc(name(x))}"><img src="${esc(x.coverImage?.large || "")}" alt="" loading="lazy" referrerpolicy="no-referrer"></a><div class="tl-main"><a href="#manga/${x.id}" style="font-weight:600;color:inherit;text-decoration:none">${esc(name(x))}</a><small class="muted">${x.averageScore ? x.averageScore + "% \xB7 " : ""}${esc((x.genres || []).slice(0, 3).join(", "))}</small><small class="muted">Because you have ${esc([...why].slice(0, 2).join(" and "))}</small></div></div>`).join("") || none("AniList had no new suggestions for these series.");
    } catch {
      b.innerHTML = none("AniList didn't answer. Try again in a minute.");
    }
  },
  tagman(b) {
    const draw = () => {
      const m = {};
      for (const i of items()) for (const t of i.tags || []) m[t] = (m[t] || 0) + 1;
      const l = Object.entries(m).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]));
      b.innerHTML = l.map(([t, n]) => `<div class="tl-row"><div class="tl-main"><b>${esc(t)}</b><small class="muted">${n} title${n === 1 ? "" : "s"}</small></div><button class="btn btn-sm" type="button" data-ren="${esc(t)}">Rename or merge</button><button class="btn btn-sm" type="button" data-rem="${esc(t)}">Remove</button></div>`).join("") || none("No tags yet. Add some with Bulk tags.");
    };
    const change = async (from, to) => {
      let n = 0;
      for (const i of items()) {
        if (!(i.tags || []).includes(from)) continue;
        i.tags = [...new Set(i.tags.map((t) => t === from ? to : t).filter(Boolean))];
        await saveItem(i);
        n++;
      }
      return n;
    };
    b.onclick = async (e) => {
      const r = e.target.closest("[data-ren]"), d = e.target.closest("[data-rem]");
      if (r) {
        const to = prompt(`Rename \u201C${r.dataset.ren}\u201D to? (Use an existing tag to merge them.)`, r.dataset.ren)?.trim().toLowerCase();
        if (!to || to === r.dataset.ren) return;
        const n = await change(r.dataset.ren, to);
        toast(`Updated ${n} title${n === 1 ? "" : "s"}.`);
        draw();
      } else if (d) {
        if (!confirm(`Remove the tag \u201C${d.dataset.rem}\u201D from every title? The titles stay.`)) return;
        const n = await change(d.dataset.rem, "");
        toast(`Removed from ${n} title${n === 1 ? "" : "s"}.`);
        draw();
      }
    };
    draw();
  }
};

// tools.js
var TOOLS1 = [
  ["pick", "Pick for me", "Can't decide? Say what you're in the mood for."],
  ["almost", "Almost done", "Things you're close to finishing."],
  ["quiet", "Gone quiet", "Started, then left alone for a month or more."],
  ["next", "Up next", "Put your queue in order."],
  ["plan", "Reading plan", "Finish something by a date."],
  ["gaps", "Series gaps", "Volumes missing from your series."],
  ["dupes", "Duplicates", "The same title on your shelf twice."],
  ["tidy", "Tidy up", "Missing covers, authors, tags and ratings."],
  ["tags", "Bulk tags", "Tag many titles at once."],
  ["notes", "All my notes", "Every note, highlight and review, searchable."],
  ["resurface", "Resurface", "A highlight you may have forgotten."],
  ["top", "Top shelf", "Your best-rated titles."],
  ["backlog", "Backlog maths", "How long your unread pile would take."],
  ["report", "Library report", "What your shelf is made of."],
  ["export", "Export", "Your catalogue as CSV, Markdown or JSON."]
];
var items = () => lib2.items.filter((i) => i.type === "manga" || i.type === "book" || i.type === "audio");
var isDone = (it, p) => it.status === "completed" || progressPct(p) >= 100;
var row = (it, extra = "", btn = "") => `<div class="tl-row" data-id="${esc2(it.id)}"><button type="button" class="tl-cover" data-open="${esc2(it.id)}" aria-label="Open ${esc2(it.title)}">${coverHtml(coverSrc(it), it.title)}</button><div class="tl-main"><button type="button" class="tl-title" data-open="${esc2(it.id)}">${esc2(it.title)}</button><small class="muted">${extra || esc2(it.series || it.author || it.type)}</small></div>${btn}</div>`;
var none = (s) => `<p class="muted">${s}</p>`;
var dl = (name, text, type) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4e3);
  toast2(`Saved ${name}.`);
};

// tools2.js
import { gone, ungone } from "../syncgone.js";
var day = (d = /* @__PURE__ */ new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
var nice = (s) => (/* @__PURE__ */ new Date(s + "T12:00")).toLocaleDateString(void 0, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
var options = (sel = "") => `<option value="">No title</option>${items().map((i) => `<option value="${esc3(i.id)}" ${i.id === sel ? "selected" : ""}>${esc3(i.title)}</option>`).join("")}`;
var TOOLS2 = [
  ["bingo", "Reading bingo", "A card of reading dares for the year."],
  ["journal", "Reading journal", "A few lines about what you read today."],
  ["loans", "Lending log", "Who has your books, and since when."],
  ["smart", "Smart shelves", "Shelves that fill themselves from your rules."],
  ["radar", "Release radar", "What's next for the series you follow."],
  ["series", "Series progress", "How far through each series you are."]
];
var TOOLS = [...TOOLS1, ...TOOLS2, ...TOOLS3];
var SQUARES = ["A manga with a fox in it", "Finish in one sitting", "A book older than you", "Read after midnight", "A story set by the sea", "A translated work", "A one-volume story", "First volume of something new", "A title a friend recommended", "A Kitsune Original", "A ghost story", "Something over 300 pages", "FREE SPACE", "A story about food", "A webtoon", "An audiobook", "A debut", "A title with a colour in it", "Reread a favourite", "A genre you never read", "A story with a letter in it", "A book from a library", "Finish a whole series", "A story under 20 minutes", "A title you gave up on once"];
var LINES = [...Array(5).keys()].flatMap((i) => [[0, 1, 2, 3, 4].map((k) => i * 5 + k), [0, 1, 2, 3, 4].map((k) => k * 5 + i)]).concat([[0, 6, 12, 18, 24], [4, 8, 12, 16, 20]]);
var panels2 = {
  async bingo(b) {
    const key = "bingo" + (/* @__PURE__ */ new Date()).getFullYear(), card = await kvGet3(key, {}) || {};
    card[12] ||= { free: true };
    const draw = () => {
      const won = LINES.filter((l) => l.every((k) => card[k])), lit = new Set(won.flat()), n = Object.keys(card).length;
      b.innerHTML = `<p><b>${n - 1} of 24</b> squares \xB7 <b>${won.length}</b> bingo${won.length === 1 ? "" : "s"}${n === 25 ? " \xB7 Full card!" : ""}</p><div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;max-width:680px">${SQUARES.map((s, k) => {
        const c = card[k], t = c?.id ? getItem3(c.id)?.title : c?.text;
        return `<button type="button" data-s="${k}" aria-pressed="${!!c}" style="aspect-ratio:1;padding:4px;overflow:hidden;font:600 clamp(9px,1.6vw,13px)/1.2 system-ui;border-radius:8px;cursor:pointer;color:${c ? "#1b1d33" : "inherit"};border:1px solid var(--line);background:${lit.has(k) ? "#ffcf6b" : c ? "#f0c9a0" : "var(--surface)"}">${esc3(s)}${t ? `<br><small style="font-weight:400">${esc3(t.slice(0, 26))}</small>` : ""}</button>`;
      }).join("")}</div><div id="bg-e" style="margin-top:12px"></div>`;
    };
    b.onclick = (e) => {
      const s = e.target.closest("[data-s]");
      if (s) {
        const k = +s.dataset.s;
        if (k === 12) return;
        const c = card[k];
        $3("#bg-e", b).innerHTML = `<form id="bg-f" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b style="flex:1 1 100%">${esc3(SQUARES[k])}</b><select class="field" id="bg-i" style="flex:1 1 180px" aria-label="From your library">${options(c?.id)}</select><input class="field" id="bg-t" style="flex:1 1 160px" placeholder="Or type a title" value="${esc3(c?.text || "")}" aria-label="Title"><button class="btn btn-accent">Mark done</button>${c ? `<button class="btn" type="button" id="bg-x">Clear</button>` : ""}</form>`;
        $3("#bg-f", b).onsubmit = (ev) => {
          ev.preventDefault();
          const was = LINES.filter((l) => l.every((q) => card[q])).length;
          const id = $3("#bg-i", b).value, text = $3("#bg-t", b).value.trim().slice(0, 80);
          card[k] = id ? { id, at: Date.now() } : { text, at: Date.now() };
          kvSet2(key, card);
          draw();
          if (LINES.filter((l) => l.every((q) => card[q])).length > was) toast3("Bingo!");
        };
        const x = $3("#bg-x", b);
        if (x) x.onclick = () => {
          gone("bingo", key + ":" + k);
          delete card[k];
          kvSet2(key, card);
          draw();
        };
      }
    };
    draw();
  },
  async journal(b) {
    const list = await kvGet3("journal", []) || [];
    b.innerHTML = `<form id="j-f" style="display:grid;gap:8px"><div style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" type="date" id="j-d" value="${day()}" aria-label="Date"><select class="field" id="j-i" style="flex:1 1 200px" aria-label="Title">${options()}</select></div><textarea class="field" id="j-t" style="min-height:90px" placeholder="What stayed with you today?" aria-label="Journal entry"></textarea><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-accent">Save entry</button><button class="btn" type="button" id="j-x">Save journal as Markdown</button><input class="field" id="j-q" placeholder="Search" style="flex:1 1 140px" aria-label="Search journal"></div></form><div id="j-l" style="margin-top:12px"></div>`;
    const draw = () => {
      const q = $3("#j-q", b).value.toLowerCase();
      $3("#j-l", b).innerHTML = list.map((x, k) => ({ x, k })).filter(({ x }) => !q || (x.text + " " + (getItem3(x.id)?.title || "")).toLowerCase().includes(q)).sort((p, r) => r.x.date.localeCompare(p.x.date) || r.x.at - p.x.at).map(({ x, k }) => `<div style="padding:10px 0;border-bottom:1px solid var(--line)"><small class="muted">${esc3(nice(x.date))}${x.id ? " \xB7 " + esc3(getItem3(x.id)?.title || "Removed title") : ""}</small> <button type="button" class="tl-link" data-del="${k}" style="font-size:12px;margin-left:6px" aria-label="Delete this entry">delete</button><div style="white-space:pre-wrap">${esc3(x.text)}</div></div>`).join("") || none("No entries yet.");
    };
    $3("#j-f", b).onsubmit = (e) => {
      e.preventDefault();
      const text = $3("#j-t", b).value.trim().slice(0, 8e3);
      if (!text) return;
      list.push({ date: $3("#j-d", b).value || day(), id: $3("#j-i", b).value, text, at: Date.now() });
      kvSet2("journal", list);
      $3("#j-t", b).value = "";
      draw();
      toast3("Saved.");
    };
    $3("#j-q", b).oninput = draw;
    $3("#j-x", b).onclick = () => dl("kitsune-journal.md", "# My reading journal\n\n" + [...list].sort((p, r) => r.date.localeCompare(p.date)).map((x) => `## ${x.date}${x.id ? " \xB7 " + (getItem3(x.id)?.title || "") : ""}

${x.text}`).join("\n\n") + "\n", "text/markdown");
    $3("#j-l", b).onclick = (e) => {
      const d = e.target.closest("[data-del]");
      if (d && confirm("Delete this journal entry?")) {
        gone("journal", String(list[+d.dataset.del].at));
        list.splice(+d.dataset.del, 1);
        kvSet2("journal", list);
        draw();
      }
    };
    draw();
  },
  async loans(b) {
    const list = await kvGet3("loans", []) || [];
    b.innerHTML = `<form id="ln-f" style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" id="ln-t" list="ln-titles" required placeholder="Book" style="flex:2 1 180px" aria-label="Book"><datalist id="ln-titles">${items().map((i) => `<option value="${esc3(i.title)}">`).join("")}</datalist><input class="field" id="ln-p" required placeholder="Lent to" style="flex:1 1 120px" aria-label="Lent to"><label class="muted" style="display:flex;gap:6px;align-items:center;font-size:13px">Back by <input class="field" type="date" id="ln-d" aria-label="Back by"></label><button class="btn btn-accent">Add</button></form><div id="ln-l" style="margin-top:12px"></div>`;
    const draw = () => {
      const now = day(), out = list.filter((x) => !x.back), done = list.filter((x) => x.back), line = (x) => {
        const k = list.indexOf(x), late = !x.back && x.due && x.due < now;
        return `<div class="tl-row"><div class="tl-main"><b>${esc3(x.title)}</b><small class="muted">${esc3(x.who)} \xB7 since ${esc3(nice(x.on))}${x.due ? ` \xB7 ${late ? '<b style="color:#c8283a">overdue</b>, was' : "back by"} ${esc3(nice(x.due))}` : ""}${x.back ? ` \xB7 returned ${esc3(nice(x.back))}` : ""}</small></div>${x.back ? `<button class="btn btn-sm" type="button" data-rm="${k}">Remove</button>` : `<button class="btn btn-sm" type="button" data-bk="${k}">Got it back</button>`}</div>`;
      };
      $3("#ln-l", b).innerHTML = (out.map(line).join("") || none("Nothing's out on loan.")) + (done.length ? `<details style="margin-top:10px"><summary>Returned (${done.length})</summary>${done.map(line).join("")}</details>` : "");
    };
    $3("#ln-f", b).onsubmit = (e) => {
      e.preventDefault();
      const rec = { title: $3("#ln-t", b).value.trim().slice(0, 120), who: $3("#ln-p", b).value.trim().slice(0, 60), on: day(), due: $3("#ln-d", b).value, back: "", at: Date.now() };
      ungone("loans", `${rec.title}|${rec.who}|${rec.on}`);
      list.unshift(rec);
      kvSet2("loans", list);
      e.target.reset();
      draw();
    };
    $3("#ln-l", b).onclick = (e) => {
      const k = e.target.closest("[data-bk]"), r = e.target.closest("[data-rm]");
      if (k) {
        list[+k.dataset.bk].back = day();
        list[+k.dataset.bk].at = Date.now();
      } else if (r) {
        const x = list[+r.dataset.rm];
        gone("loans", `${x.title}|${x.who}|${x.on}`);
        list.splice(+r.dataset.rm, 1);
      } else return;
      kvSet2("loans", list);
      draw();
    };
    draw();
  },
  async smart(b) {
    const P = await allProgress2(), list = await kvGet3("smartShelves", []) || [], tagsAll = [...new Set(items().flatMap((i) => i.tags || []))].sort();
    const match = (r) => items().filter((i) => (!r.kind || i.type === r.kind) && (!r.state || (r.state === "done" ? isDone(i, P[i.id]) : r.state === "reading" ? progressPct2(P[i.id]) > 0 && !isDone(i, P[i.id]) : !P[i.id] && !isDone(i, P[i.id]))) && (!r.stars || (i.rating || 0) >= r.stars) && (!r.tag || (i.tags || []).includes(r.tag)) && (!r.max || i.pages && i.pages <= r.max) && (!r.text || `${i.title} ${i.series || ""} ${i.author || ""}`.toLowerCase().includes(r.text.toLowerCase())));
    b.innerHTML = `<form id="ss-f" style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" id="ss-n" required placeholder="Shelf name" style="flex:1 1 140px" aria-label="Shelf name"><select class="field" id="ss-k" aria-label="Kind"><option value="">Any kind</option><option value="manga">Comics</option><option value="book">Books</option><option value="audio">Audio</option></select><select class="field" id="ss-s" aria-label="Status"><option value="">Any status</option><option value="new">Not started</option><option value="reading">In progress</option><option value="done">Finished</option></select><select class="field" id="ss-r" aria-label="Rating"><option value="0">Any rating</option>${[3, 4, 5].map((n) => `<option value="${n}">${n}\u2605 or more</option>`).join("")}</select><select class="field" id="ss-t" aria-label="Tag"><option value="">Any tag</option>${tagsAll.map((t) => `<option>${esc3(t)}</option>`).join("")}</select><input class="field" type="number" min="1" id="ss-m" placeholder="Max pages" style="width:110px" aria-label="Max pages"><input class="field" id="ss-x" placeholder="Title contains" style="flex:1 1 120px" aria-label="Title contains"><button class="btn btn-accent">Add shelf</button></form><div id="ss-l" style="margin-top:12px"></div>`;
    const draw = () => {
      $3("#ss-l", b).innerHTML = list.map((s, k) => {
        const l = match(s);
        return `<details ${k === list.length - 1 ? "open" : ""} style="padding:6px 0"><summary><b>${esc3(s.name)}</b> <span class="muted">(${l.length})</span> <button type="button" class="tl-link" data-del="${k}" style="font-size:12px;margin-left:6px">delete shelf</button></summary>${l.slice(0, 80).map((i) => row(i)).join("") || none("Nothing matches yet.")}</details>`;
      }).join("") || none("Make a shelf, like \u201Cshort and unread\u201D or \u201C5-star comics\u201D. It keeps itself up to date.");
    };
    $3("#ss-f", b).onsubmit = (e) => {
      e.preventDefault();
      const nm = $3("#ss-n", b).value.trim().slice(0, 50);
      if (list.some((s) => s.name === nm)) return toast3("You already have a shelf with that name.");
      ungone("smart", nm);
      list.push({ at: Date.now(), name: nm, kind: $3("#ss-k", b).value, state: $3("#ss-s", b).value, stars: +$3("#ss-r", b).value, tag: $3("#ss-t", b).value, max: +$3("#ss-m", b).value || 0, text: $3("#ss-x", b).value.trim() });
      kvSet2("smartShelves", list);
      e.target.reset();
      draw();
    };
    $3("#ss-l", b).onclick = (e) => {
      const d = e.target.closest("[data-del]");
      if (d) {
        e.preventDefault();
        gone("smart", list[+d.dataset.del].name);
        list.splice(+d.dataset.del, 1);
        kvSet2("smartShelves", list);
        draw();
      }
    };
    draw();
  },
  async radar(b) {
    const [{ SERIES, itemOut, daysUntilOut }, { isKids }] = await Promise.all([import("../originals.js"), import("../profiles.js")]);
    const kids = isKids();
    const sched = SERIES.filter((x) => !(kids && x.mature)).map((x) => {
      const items3 = x.items || [];
      const out = items3.filter(itemOut);
      const locked = items3.filter((e) => !itemOut(e)).sort((a, b2) => Date.parse(a.release || "9999-12-31") - Date.parse(b2.release || "9999-12-31"));
      return { series: x, items: items3, out: out.length, next: locked[0] || null };
    }).filter((x) => x.next).sort((a, b2) => Date.parse(a.next.release || "9999-12-31") - Date.parse(b2.next.release || "9999-12-31"));
    const origHtml = sched.length ? `<div class="sched-radar-head"><strong>Kitsune Originals schedule</strong><a class="link-btn" href="#books/free">Open release calendar \u2192</a></div>${sched.map(({ series: x, items: items3, out, next }) => {
      const days = daysUntilOut(next), dText = days <= 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`;
      const when = new Date(next.release).toLocaleDateString(void 0, { month: "short", day: "numeric" });
      const cover = next.cover || items3[0]?.cover || x.cover || "";
      return `<div class="tl-row">${cover ? `<a class="tl-cover" href="#books/free/${esc3(x.id)}" aria-label="${esc3(x.title)}"><img src="${esc3(cover)}" alt="" loading="lazy"></a>` : ""}<div class="tl-main"><a href="#books/free/${esc3(x.id)}" style="font-weight:600;color:inherit;text-decoration:none">${esc3(x.title)}</a><small class="muted">${out === 0 ? "Premiere" : "Next drop"} \xB7 ${esc3(next.label)}: ${esc3(next.title)} \xB7 unlocks ${esc3(when)} (${esc3(dText)}) \xB7 ${out}/${items3.length} out</small></div><a class="btn btn-sm" href="#books/free/${esc3(x.id)}">View</a></div>`;
    }).join("")}` : "";
    const wl = await kvGet3("wishlist", []) || [], ids = [...new Set([...lib3.items.map((i) => i.link?.anilistId), ...wl.map((w) => w.id)].filter(Boolean).map(Number))].slice(0, 50);
    if (!ids.length) {
      b.innerHTML = origHtml + none("Link a series to AniList, or add one to your wishlist, to also track external manga releases here.");
      return;
    }
    b.innerHTML = origHtml + `<p class="muted" style="margin-top:14px">Checking AniList\u2026</p>`;
    try {
      const h = btoa(JSON.stringify({ "content-type": "application/json", accept: "application/json" })), r = await fetch("/api/browse/raw?url=" + encodeURIComponent("https://graphql.anilist.co"), { method: "POST", headers: { "content-type": "application/json", "x-kb-req-headers": h }, body: JSON.stringify({ query: `query($ids:[Int]){Page(perPage:50){media(id_in:$ids){id status title{english romaji} coverImage{medium} chapters volumes nextAiringEpisode{episode airingAt} relations{edges{relationType node{id type status title{english romaji} nextAiringEpisode{episode airingAt}}}}}}}`, variables: { ids } }) });
      if (!r.ok) throw 0;
      const j = await r.json(), list = (j.data ?? JSON.parse(j.text || "{}").data)?.Page?.media || [];
      const name = (x) => x.title?.english || x.title?.romaji || "", st = (s) => ({ RELEASING: "Ongoing", FINISHED: "Finished", NOT_YET_RELEASED: "Coming soon", HIATUS: "On hiatus", CANCELLED: "Cancelled" })[s] || "", air = (e) => `episode ${e.episode} on ${new Date(e.airingAt * 1e3).toLocaleDateString(void 0, { month: "short", day: "numeric" })}`, rank = { RELEASING: 0, NOT_YET_RELEASED: 1, HIATUS: 2, FINISHED: 3, CANCELLED: 4 };
      b.innerHTML = origHtml + ([...list].sort((x, y) => (rank[x.status] ?? 5) - (rank[y.status] ?? 5)).map((x) => {
        const up = (x.relations?.edges || []).filter((e) => e.node.status === "NOT_YET_RELEASED" || e.node.status === "RELEASING");
        return `<div class="tl-row"><a class="tl-cover" href="#manga/${x.id}" aria-label="${esc3(name(x))}"><img src="${esc3(x.coverImage?.medium || "")}" alt="" loading="lazy" referrerpolicy="no-referrer"></a><div class="tl-main"><a href="#manga/${x.id}" style="font-weight:600;color:inherit;text-decoration:none">${esc3(name(x))}</a><small class="muted">${esc3([st(x.status), x.chapters ? x.chapters + " chapters" : "", x.volumes ? x.volumes + " volumes" : "", x.nextAiringEpisode ? air(x.nextAiringEpisode) : ""].filter(Boolean).join(" \xB7 "))}</small>${up.map((e) => `<small><b>${esc3(e.relationType.replace(/_/g, " ").toLowerCase())}:</b> ${esc3(name(e.node))} (${esc3(st(e.node.status).toLowerCase())}${e.node.nextAiringEpisode ? ", " + air(e.node.nextAiringEpisode) : ""})</small>`).join("")}</div></div>`;
      }).join("") || none("AniList had nothing for these series."));
    } catch {
      b.innerHTML = origHtml + none("AniList didn't answer. Try again in a minute.");
    }
  },
  async series(b) {
    const P = await allProgress2(), g = seriesGroups().map((x) => {
      const items3 = x.items || [], total = items3.reduce((a, i) => a + (i.pages || 0), 0), read = items3.reduce((a, i) => a + (isDone(i, P[i.id]) ? i.pages || 0 : Math.min(i.pages || 0, P[i.id]?.pos != null ? P[i.id].pos + 1 : 0)), 0);
      return { x, items: items3, total, read, pct: total ? Math.round(read / total * 100) : 0, done: items3.filter((i) => isDone(i, P[i.id])).length };
    }).sort((p, q) => q.pct - p.pct);
    b.innerHTML = g.map((s) => {
      const nx = s.items.find((i) => !isDone(i, P[i.id]));
      return `<div class="tl-row"><div class="tl-main"><b>${esc3(s.x.title)}</b><small class="muted">${s.done} of ${s.items.length} finished \xB7 ${s.read} of ${s.total} pages</small><span style="display:block;height:6px;border-radius:99px;background:var(--line);margin-top:5px;overflow:hidden"><span style="display:block;height:100%;width:${s.pct}%;background:var(--accent,#e0702f)"></span></span></div>${nx ? `<button class="btn btn-sm" type="button" data-open="${esc3(nx.id)}">Continue</button>` : "<small>Done \u2713</small>"}</div>`;
    }).join("") || none("No comic series on your shelf yet.");
  }
};

// __merge_entry_tools.js
var TOOLS12 = [
  ["pick", "Pick for me", "Can't decide? Say what you're in the mood for."],
  ["almost", "Almost done", "Things you're close to finishing."],
  ["quiet", "Gone quiet", "Started, then left alone for a month or more."],
  ["next", "Up next", "Put your queue in order."],
  ["plan", "Reading plan", "Finish something by a date."],
  ["gaps", "Series gaps", "Volumes missing from your series."],
  ["dupes", "Duplicates", "The same title on your shelf twice."],
  ["tidy", "Tidy up", "Missing covers, authors, tags and ratings."],
  ["tags", "Bulk tags", "Tag many titles at once."],
  ["notes", "All my notes", "Every note, highlight and review, searchable."],
  ["resurface", "Resurface", "A highlight you may have forgotten."],
  ["top", "Top shelf", "Your best-rated titles."],
  ["backlog", "Backlog maths", "How long your unread pile would take."],
  ["report", "Library report", "What your shelf is made of."],
  ["export", "Export", "Your catalogue as CSV, Markdown or JSON."]
];
var TOOLS4 = [...TOOLS12, ...TOOLS2, ...TOOLS3];
var items2 = () => lib4.items.filter((i) => i.type === "manga" || i.type === "book" || i.type === "audio");
var norm = (s) => String(s || "").toLowerCase().replace(/\(.*?\)|\[.*?\]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
var isDone2 = (it, p) => it.status === "completed" || progressPct3(p) >= 100;
var secsLeft = (it, p, perPage) => {
  const n = it.pages || 0;
  if (it.type === "manga") return Math.max(0, n - (p?.pos != null ? p.pos + 1 : 0)) * perPage;
  const words = it.words || (it.source?.text ? it.source.text.split(/\s+/).length : 0);
  return words ? words * (1 - progressPct3(p) / 100) / 3.8 : 0;
};
var fmtT = (s) => s < 3600 ? `${Math.max(1, Math.round(s / 60))} min` : s < 172800 ? `${(s / 3600).toFixed(1)} hours` : `${Math.round(s / 86400)} days`;
var row2 = (it, extra = "", btn = "") => `<div class="tl-row" data-id="${esc4(it.id)}"><button type="button" class="tl-cover" data-open="${esc4(it.id)}" aria-label="Open ${esc4(it.title)}">${coverHtml2(coverSrc2(it), it.title)}</button><div class="tl-main"><button type="button" class="tl-title" data-open="${esc4(it.id)}">${esc4(it.title)}</button><small class="muted">${extra || esc4(it.series || it.author || it.type)}</small></div>${btn}</div>`;
var none2 = (s) => `<p class="muted">${s}</p>`;
var dl2 = (name, text, type) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4e3);
  toast4(`Saved ${name}.`);
};
var panels = {
  async pick(b) {
    const P = await allProgress3(), moods = { keep: "Keep going", short: "Something short", unread: "Something new", loved: "Highly rated", any: "Surprise me" };
    b.innerHTML = `<div class="chips" id="tl-m">${Object.entries(moods).map(([k, v]) => `<button class="chip" type="button" data-m="${k}">${v}</button>`).join("")}</div><div id="tl-r" style="margin-top:14px"></div>`;
    $4("#tl-m", b).onclick = (e) => {
      const c = e.target.closest("[data-m]");
      if (!c) return;
      const m = c.dataset.m, all = items2();
      const pool = { keep: all.filter((i) => progressPct3(P[i.id]) > 0 && !isDone2(i, P[i.id])), short: all.filter((i) => !isDone2(i, P[i.id]) && (i.type === "manga" && i.pages <= 40 || i.type === "book" && secsLeft(i, P[i.id], 18) && secsLeft(i, P[i.id], 18) < 2400)), unread: all.filter((i) => !P[i.id] && !isDone2(i, P[i.id])), loved: all.filter((i) => (i.rating || 0) >= 4), any: all }[m];
      const it = pool[Math.floor(Math.random() * pool.length)];
      [...c.parentNode.children].forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
      $4("#tl-r", b).innerHTML = it ? row2(it, "", `<button class="btn btn-accent btn-sm" type="button" data-open="${esc4(it.id)}">Read</button>`) : none2("Nothing on your shelf fits that yet.");
    };
  },
  async almost(b) {
    const P = await allProgress3(), l = items2().filter((i) => {
      const n = progressPct3(P[i.id]);
      return n >= 50 && n < 100 && i.status !== "completed";
    }).sort((x, y) => progressPct3(P[y.id]) - progressPct3(P[x.id]));
    b.innerHTML = l.map((i) => row2(i, `${progressPct3(P[i.id])}% read`)).join("") || none2("Nothing past the halfway mark yet.");
  },
  async quiet(b) {
    const P = await allProgress3(), now = Date.now() / 1e3, l = items2().filter((i) => {
      const p = P[i.id];
      return p?.updated && !isDone2(i, p) && now - p.updated > 30 * 86400;
    }).sort((x, y) => P[x.id].updated - P[y.id].updated);
    b.innerHTML = l.map((i) => row2(i, `${progressPct3(P[i.id])}% read \xB7 last opened ${Math.round((now - P[i.id].updated) / 86400)} days ago`, `<button class="btn btn-sm" type="button" data-drop="${esc4(i.id)}">Set aside</button>`)).join("") || none2("Nothing has gone quiet.");
    b.onclick = async (e) => {
      const d = e.target.closest("[data-drop]");
      if (!d) return;
      const it = getItem4(d.dataset.drop);
      it.status = "dropped";
      await saveItem3(it);
      d.closest(".tl-row").remove();
      toast4("Set aside. Your place is still saved.");
    };
  },
  async next(b) {
    const draw = async () => {
      const q = (await getQueue2()).map(getItem4).filter(Boolean);
      b.innerHTML = q.map((it, k) => row2(it, `#${k + 1}`, `<span style="display:flex;gap:4px"><button class="btn btn-sm" type="button" data-mv="${k},-1" aria-label="Move up" ${k ? "" : "disabled"}>\u2191</button><button class="btn btn-sm" type="button" data-mv="${k},1" aria-label="Move down" ${k < q.length - 1 ? "" : "disabled"}>\u2193</button><button class="btn btn-sm" type="button" data-rm="${k}" aria-label="Remove from queue">\u2715</button></span>`)).join("") || none2("Your queue is empty. Add titles from their details page.");
    };
    b.onclick = async (e) => {
      const m = e.target.closest("[data-mv]"), r = e.target.closest("[data-rm]");
      if (!m && !r) return;
      const q = await getQueue2();
      if (r) q.splice(+r.dataset.rm, 1);
      else {
        const [k, d] = m.dataset.mv.split(",").map(Number);
        [q[k], q[k + d]] = [q[k + d], q[k]];
      }
      await setQueue2(q);
      draw();
    };
    await draw();
  },
  async plan(b) {
    const P = await allProgress3(), l = items2().filter((i) => !isDone2(i, P[i.id]) && i.pages), d = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10), pl = await kvGet4("readingPlans", {}) || {};
    if (!l.length) {
      b.innerHTML = none2("Plans work on titles with pages, like manga and comics. Add one first.");
      return;
    }
    const draw = () => {
      const now = Date.now();
      $4("#pl-list", b).innerHTML = Object.entries(pl).map(([id, x]) => {
        const it = getItem4(id);
        if (!it) return "";
        const left = it.pages - (P[id]?.pos != null ? P[id].pos + 1 : 0), days = Math.max(1, Math.ceil((x.by - now) / 864e5));
        return row2(it, left <= 0 ? "Finished!" : `${left} pages left \xB7 <b>${Math.ceil(left / days)} a day</b> for ${days} day${days > 1 ? "s" : ""}`, `<button class="btn btn-sm" type="button" data-unplan="${esc4(id)}">Remove</button>`);
      }).join("");
    };
    b.innerHTML = `<form id="pl-f" style="display:flex;gap:8px;flex-wrap:wrap"><select class="field" id="pl-i" style="flex:1 1 220px" aria-label="Title">${l.map((i) => `<option value="${esc4(i.id)}">${esc4(i.title)}</option>`).join("")}</select><input class="field" type="date" id="pl-d" value="${d}" aria-label="Finish by"><button class="btn btn-accent">Make a plan</button></form><div id="pl-list" style="margin-top:12px"></div>`;
    draw();
    $4("#pl-f", b).onsubmit = (e) => {
      e.preventDefault();
      const by = +/* @__PURE__ */ new Date($4("#pl-d", b).value + "T23:59");
      if (!(by > Date.now())) return toast4("Pick a date in the future.");
      pl[$4("#pl-i", b).value] = { by, at: Date.now() };
      kvSet3("readingPlans", pl);
      draw();
    };
    b.onclick = (e) => {
      const x = e.target.closest("[data-unplan]");
      if (x) {
        import("../syncgone.js").then((g) => g.gone("plans", x.dataset.unplan));
        delete pl[x.dataset.unplan];
        kvSet3("readingPlans", pl);
        draw();
      }
    };
  },
  gaps(b) {
    const by = /* @__PURE__ */ new Map();
    for (const i of items2().filter((x) => x.type === "manga" && x.series)) {
      const v = +i.volume || +(String(i.title).match(/(?:vol(?:ume)?\.?|ch(?:apter)?\.?|#)\s*(\d+)/i) || [])[1];
      if (v) (by.get(i.series) || by.set(i.series, /* @__PURE__ */ new Set()).get(i.series)).add(v);
    }
    const out = [...by].map(([s, set]) => {
      const a = [...set].sort((x, y) => x - y), miss = [];
      for (let n = a[0]; n < a.at(-1) && miss.length < 60; n++) if (!set.has(n)) miss.push(n);
      return { s, a, miss };
    }).filter((x) => x.miss.length);
    b.innerHTML = out.map((x) => `<p><b>${esc4(x.s)}</b><br><small class="muted">You have ${x.a.length}, up to #${x.a.at(-1)}. Missing: ${x.miss.join(", ")}</small></p>`).join("") || none2("No gaps in any numbered series.");
  },
  dupes(b) {
    const m = /* @__PURE__ */ new Map();
    for (const i of items2()) {
      const k = i.type + ":" + norm(i.title);
      if (k.length > 6) (m.get(k) || m.set(k, []).get(k)).push(i);
    }
    const g = [...m.values()].filter((x) => x.length > 1);
    b.innerHTML = g.map((x) => `<h3 class="h3">${esc4(x[0].title)}</h3>${x.map((i) => row2(i, `${esc4(i.origin || i.source?.kind || i.type)}${i.pages ? " \xB7 " + i.pages + " pages" : ""}`)).join("")}`).join("") || none2("No duplicates found.");
  },
  async tidy(b) {
    const P = await allProgress3(), all = items2(), s = [["No author", all.filter((i) => !i.author && !i.series)], ["No tags", all.filter((i) => !i.tags?.length)], ["No description", all.filter((i) => !i.description)], ["Finished but not rated", all.filter((i) => isDone2(i, P[i.id]) && !i.rating)]];
    b.innerHTML = s.map(([t, l]) => `<details><summary><b>${t}</b> <span class="muted">(${l.length})</span></summary>${l.slice(0, 60).map((i) => row2(i)).join("") || none2("All good.")}</details>`).join("");
  },
  tags(b) {
    const all = items2();
    b.innerHTML = `<form id="bt-f" style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" id="bt-q" placeholder="Filter titles" style="flex:1 1 160px" aria-label="Filter titles"><input class="field" id="bt-t" placeholder="Tag to add" style="flex:1 1 140px" aria-label="Tag to add"><button class="btn btn-accent">Add to ticked</button></form><p><button class="btn btn-sm" type="button" id="bt-all">Tick all shown</button></p><div id="bt-l" style="display:grid;gap:4px"></div>`;
    const ticked = /* @__PURE__ */ new Set(), draw = () => {
      const q = norm($4("#bt-q", b).value);
      $4("#bt-l", b).innerHTML = all.filter((i) => !q || norm(i.title + " " + (i.series || "")).includes(q)).slice(0, 200).map((i) => `<label class="check"><input type="checkbox" data-t="${esc4(i.id)}" ${ticked.has(i.id) ? "checked" : ""}> ${esc4(i.title)} <small class="muted">${esc4((i.tags || []).join(", "))}</small></label>`).join("");
    };
    draw();
    $4("#bt-q", b).oninput = draw;
    $4("#bt-l", b).onchange = (e) => {
      const c = e.target.dataset.t;
      if (c) e.target.checked ? ticked.add(c) : ticked.delete(c);
    };
    $4("#bt-all", b).onclick = () => {
      b.querySelectorAll("[data-t]").forEach((c) => {
        c.checked = true;
        ticked.add(c.dataset.t);
      });
    };
    $4("#bt-f", b).onsubmit = async (e) => {
      e.preventDefault();
      const t = $4("#bt-t", b).value.trim().toLowerCase();
      if (!t || !ticked.size) return toast4("Tick some titles and type a tag.");
      for (const id of ticked) {
        const it = getItem4(id);
        if (it && !(it.tags || []).includes(t)) {
          it.tags = [...it.tags || [], t];
          await saveItem3(it);
        }
      }
      toast4(`Tagged ${ticked.size} title${ticked.size > 1 ? "s" : ""} \u201C${t}\u201D.`);
      ticked.clear();
      $4("#bt-t", b).value = "";
      draw();
    };
  },
  async notes(b) {
    const [pn, hl] = await Promise.all([kvGet4("pageNotes", {}), kvGet4("highlights", {})]), rows = [];
    for (const [id, n] of Object.entries(pn || {})) for (const [p, x] of Object.entries(n)) rows.push({ id, kind: "Note", where: `page ${+p + 1}`, text: x.text, at: (x.at || 0) / 1e3, p: +p });
    for (const [id, l] of Object.entries(hl || {})) for (const h of l || []) rows.push({ id, kind: "Highlight", where: "", text: h.text + (h.note ? ` \u2014 ${h.note}` : ""), at: h.created || 0, p: h.p });
    for (const i of items2()) if (i.review) rows.push({ id: i.id, kind: "Review", where: i.rating ? "\u2605".repeat(i.rating) : "", text: i.review, at: i.lastRead || 0 });
    rows.sort((x, y) => y.at - x.at);
    b.innerHTML = `<div style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" id="an-q" placeholder="Search ${rows.length} notes" style="flex:1 1 200px" aria-label="Search notes"><button class="btn" type="button" id="an-x">Save as Markdown</button></div><div id="an-l" style="margin-top:10px"></div>`;
    const draw = () => {
      const q = $4("#an-q", b).value.toLowerCase();
      $4("#an-l", b).innerHTML = rows.filter((r) => !q || (r.text + " " + (getItem4(r.id)?.title || "")).toLowerCase().includes(q)).slice(0, 200).map((r) => `<p><small class="muted">${r.kind}${r.where ? " \xB7 " + esc4(r.where) : ""} \xB7 <button type="button" class="tl-link" data-open="${esc4(r.id)}">${esc4(getItem4(r.id)?.title || "Removed title")}</button></small><br>${esc4(r.text)}</p>`).join("") || none2("No notes yet. Highlight in a book, or press K in the manga reader.");
    };
    $4("#an-q", b).oninput = draw;
    draw();
    $4("#an-x", b).onclick = () => {
      const by = {};
      for (const r of rows) (by[getItem4(r.id)?.title || "Removed title"] ||= []).push(r);
      dl2("kitsune-notes.md", Object.entries(by).map(([t, l]) => `# ${t}

` + l.map((r) => `- **${r.kind}${r.where ? " (" + r.where + ")" : ""}:** ${r.text.replace(/\n+/g, " ")}`).join("\n")).join("\n\n") + "\n", "text/markdown");
    };
  },
  async resurface(b) {
    const hl = await kvGet4("highlights", {}) || {}, l = Object.entries(hl).flatMap(([id, x]) => (x || []).map((h) => ({ id, h })));
    if (!l.length) {
      b.innerHTML = none2("Highlight a line in a book and it can come back to you here.");
      return;
    }
    const show = () => {
      const x = l[Math.floor(Math.random() * l.length)];
      $4("#rs", b).innerHTML = `<blockquote style="font:400 22px/1.45 var(--f-display);margin:0 0 8px">${esc4(x.h.text)}</blockquote>${x.h.note ? `<p>${esc4(x.h.note)}</p>` : ""}<small class="muted">${esc4(getItem4(x.id)?.title || "")}</small>`;
    };
    b.innerHTML = `<div id="rs"></div><p><button class="btn" type="button" id="rs-n">Another</button></p>`;
    $4("#rs-n", b).onclick = show;
    show();
  },
  top(b) {
    const l = items2().filter((i) => i.rating).sort((x, y) => y.rating - x.rating || String(x.title).localeCompare(y.title));
    b.innerHTML = l.map((i) => row2(i, `${"\u2605".repeat(i.rating)}${i.review ? " \xB7 " + esc4(i.review.slice(0, 90)) : ""}`)).join("") || none2("Rate something and it lands here.");
  },
  async backlog(b) {
    const P = await allProgress3(), l = items2().filter((i) => !isDone2(i, P[i.id]) && i.status !== "dropped");
    b.innerHTML = `<label class="lbl">Minutes you read on a typical day</label><input class="field" type="number" id="bl-m" min="5" max="600" value="30" style="width:110px"><div id="bl-r" style="margin-top:12px"></div>`;
    const draw = () => {
      const min = Math.max(5, +$4("#bl-m", b).value || 30), secs = l.reduce((a, i) => a + secsLeft(i, P[i.id], 18), 0), days = Math.ceil(secs / 60 / min), unk = l.filter((i) => !secsLeft(i, P[i.id], 18)).length, d = new Date(Date.now() + days * 864e5);
      $4("#bl-r", b).innerHTML = `<p style="font:400 26px/1.2 var(--f-display);margin:0">${fmtT(secs)} of reading</p><p>${l.length} unfinished title${l.length === 1 ? "" : "s"}. At ${min} minutes a day you'd clear it in <b>${days} day${days === 1 ? "" : "s"}</b>, around ${d.toLocaleDateString(void 0, { month: "long", day: "numeric", year: "numeric" })}.</p>${unk ? `<small class="muted">${unk} title${unk === 1 ? " has" : "s have"} no known length and aren't counted.</small>` : ""}`;
    };
    $4("#bl-m", b).oninput = draw;
    draw();
  },
  async report(b) {
    const P = await allProgress3(), all = items2(), c = (f) => {
      const m = {};
      for (const i of all) for (const k of [].concat(f(i) || [])) if (k) m[k] = (m[k] || 0) + 1;
      return Object.entries(m).sort((x, y) => y[1] - x[1]).slice(0, 8);
    }, bars = (t, r) => r.length ? `<h3 class="h3" style="margin-top:14px">${t}</h3>${r.map(([k, n]) => `<div style="display:grid;grid-template-columns:minmax(90px,170px) 1fr 34px;gap:8px;align-items:center;font-size:13px"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc4(k)}</span><span style="height:8px;border-radius:99px;background:var(--accent,#e0702f);width:${Math.max(3, n / r[0][1] * 100)}%"></span><span class="muted">${n}</span></div>`).join("")}` : "";
    const done = all.filter((i) => isDone2(i, P[i.id])).length, pages = all.reduce((a, i) => a + (i.pages || 0), 0);
    b.innerHTML = `<p><b>${all.length}</b> titles \xB7 <b>${done}</b> finished \xB7 <b>${pages.toLocaleString()}</b> comic pages</p>${bars("By kind", c((i) => i.type))}${bars("By status", c((i) => i.status || "unread"))}${bars("Most-shelved authors", c((i) => i.author))}${bars("Top tags", c((i) => i.tags))}${bars("Ratings", c((i) => i.rating ? "\u2605".repeat(i.rating) : ""))}`;
  },
  async export(b) {
    const P = await allProgress3(), data = () => items2().map((i) => ({ title: i.title, kind: i.type, series: i.series || "", author: i.author || "", status: i.status || "unread", progress: progressPct3(P[i.id]), rating: i.rating || "", tags: (i.tags || []).join("; "), review: i.review || "" }));
    const csvCell = (v) => {
      let s = String(v ?? "");
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    b.innerHTML = `<p class="muted">The list of what you have and how far you've got. It doesn't include the books themselves.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" type="button" data-x="csv">CSV (spreadsheets)</button><button class="btn" type="button" data-x="md">Markdown</button><button class="btn" type="button" data-x="json">JSON</button></div>`;
    b.onclick = (e) => {
      const x = e.target.closest("[data-x]")?.dataset.x;
      if (!x) return;
      const d = data();
      if (x === "json") dl2("kitsune-library.json", JSON.stringify(d, null, 2), "application/json");
      if (x === "csv") dl2("kitsune-library.csv", [Object.keys(d[0] || { title: 1 }).join(","), ...d.map((r) => Object.values(r).map(csvCell).join(","))].join("\n"), "text/csv");
      if (x === "md") dl2("kitsune-library.md", "# My Kitsune library\n\n" + d.map((r) => `- **${r.title}**${r.author ? " by " + r.author : ""} (${r.status}, ${r.progress}%)${r.rating ? " " + "\u2605".repeat(r.rating) : ""}`).join("\n") + "\n", "text/markdown");
    };
  }
};
async function render(view, _name, params = []) {
  const cur = TOOLS4.some((t) => t[0] === params[0]) ? params[0] : "";
  view.innerHTML = `<style>.tl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}.tl-tile{display:block;padding:14px;border:1px solid var(--line);border-radius:12px;color:inherit;text-decoration:none;background:var(--surface)}.tl-tile:hover{border-color:var(--muted)}.tl-tile b{display:block;margin-bottom:2px}.tl-row{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}.tl-cover{all:unset;cursor:pointer;width:42px;height:60px;flex:none;overflow:hidden;border-radius:5px;background:var(--line)}.tl-cover img,.tl-cover svg{width:100%;height:100%;object-fit:cover}.tl-main{flex:1;min-width:0;display:grid}.tl-title,.tl-link{all:unset;cursor:pointer;font-weight:600}.tl-link{font-weight:500;text-decoration:underline}.tl-title:focus-visible,.tl-link:focus-visible,.tl-cover:focus-visible{outline:2px solid var(--accent,#e0702f)}</style>
    <div class="page-head"><div><h1 class="h1">${cur ? esc4(TOOLS4.find((t) => t[0] === cur)[1]) : "Library tools"}</h1><p class="muted" style="margin:6px 0 0">${cur ? esc4(TOOLS4.find((t) => t[0] === cur)[2]) : "Every way to look across your whole shelf."}</p></div>${cur ? `<a class="btn" href="#tools">All tools</a>` : ""}</div><div id="tl-body" style="margin-top:16px"></div>`;
  const b = $4("#tl-body", view);
  if (!cur) {
    b.innerHTML = `<div class="tl-grid">${TOOLS4.map(([k, t, d]) => `<a class="tl-tile" href="#tools/${k}"><b>${esc4(t)}</b><small class="muted">${esc4(d)}</small></a>`).join("")}</div>`;
    return;
  }
  const inner = document.createElement("div");
  b.append(inner);
  b.addEventListener("click", (e) => {
    const o = e.target.closest("[data-open]");
    if (o) openItem2(getItem4(o.dataset.open));
  });
  await { ...panels, ...panels2, ...panels3 }[cur](inner);
}
export {
  dl2 as dl,
  isDone2 as isDone,
  items2 as items,
  none2 as none,
  render,
  row2 as row
};
