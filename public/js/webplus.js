// Combined Kitsune Browser extensions (webplus + webplus2..27)
// Consolidates 27 separate files and 27 dynamic imports into 1 module.
import { $, $$, esc, icon, toast, modal, plural, uid, fmtDuration, fmtMinutes, today, downloadBlob as _dlBlob, slugify as _slugify } from "./util.js";
import { kvGet, kvSet } from "./store.js";
import * as F from "./feedlib.js";
import { htmlToMarkdown as toMarkdown } from "./feedlib.js";


// --- webplus.js (WP) ---
export const WP = (() => {
// Kitsune Browser, v98: a batch of extra tools. Each is a menu / command-palette item (type > in the address bar).
// Page stats, tables to CSV, contacts finder, citations, word highlighter, tab tidying, scratchpad, focus timer,
// quote copying, eyedropper, share, bookmark import/export, batch-open links, random page.

const words = (s) => (s.match(/[\p{L}\p{N}’']+/gu) || []);
const syll = (w) => { w = w.toLowerCase().replace(/[^a-z]/g, ""); if (!w) return 0; if (w.length <= 3) return 1; const m = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "").match(/[aeiouy]{1,2}/g); return Math.max(1, m ? m.length : 1); };
const STOP = new Set("the a an and or but of to in on at for with as by is are was were be been it its this that these those from not no so if then than which who whom what when where why how i you he she we they them his her our your their my me us do does did have has had will would can could should may might also just more most very into out up about over after before".split(" "));
const copy = (text, msg) => navigator.clipboard?.writeText(text).then(() => toast(msg || "Copied."), () => toast("Couldn’t copy."));
const download = (name, text, type = "text/plain") => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
const csvCell = (s) => { s = String(s ?? "").replace(/\s+/g, " ").trim(); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const slug = (s) => (s || "page").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "page";

function items(c) {
  const { T, root, host, B, go, showTab, newTab, persistTabs } = c;
  const needPage = () => { const r = root(); if (!r || !T().url) { toast("Open a page first."); return null; } return r; };
  const pageText = (r) => (r.innerText ?? r.textContent ?? "").replace(/\s+\n/g, "\n").trim();

  // ---- page stats ----
  const stats = () => {
    const r = needPage(); if (!r) return;
    const text = pageText(r), w = words(text), n = w.length;
    if (!n) return toast("No readable text on this page.");
    const sentences = Math.max(1, (text.match(/[.!?]+(\s|$)/g) || []).length), sy = w.reduce((a, x) => a + syll(x), 0);
    const flesch = Math.round(206.835 - 1.015 * (n / sentences) - 84.6 * (sy / n));
    const level = flesch >= 90 ? "Very easy" : flesch >= 70 ? "Easy" : flesch >= 60 ? "Plain English" : flesch >= 50 ? "Fairly hard" : flesch >= 30 ? "Hard" : "Very hard";
    const freq = new Map(); w.forEach((x) => { const k = x.toLowerCase(); if (k.length > 3 && !STOP.has(k) && !/^\d+$/.test(k)) freq.set(k, (freq.get(k) || 0) + 1); });
    const top = [...freq].sort((a, b) => b[1] - a[1]).slice(0, 16), max = top[0]?.[1] || 1;
    const q = (s) => r.querySelectorAll(s).length;
    modal({ title: "Page statistics", wide: true, body: `<div class="kb-stats">
      <div class="kb-statrow"><b>${n.toLocaleString()}</b> words · <b>${Math.max(1, Math.round(n / 238))} min</b> to read · <b>${plural(sentences, "sentence")}</b></div>
      <div class="kb-statrow">Readability <b>${flesch}</b> (${level}) · about <b>${(n / sentences).toFixed(1)}</b> words per sentence · <b>${Math.round(w.reduce((a, x) => a + x.length, 0) / n * 10) / 10}</b> letters per word</div>
      <div class="kb-statrow">${plural(q("h1,h2,h3,h4,h5,h6"), "heading")} · ${plural(q("p"), "paragraph")} · ${plural(q("a[href]"), "link")} · ${plural(q("img"), "picture")} · ${plural(q("table"), "table")} · ${plural(q("li"), "list item")}</div>
      <h3 class="h3" style="margin:12px 0 6px">Most used words</h3>
      <div>${top.map(([k, v]) => `<div class="kb-bar"><span>${esc(k)}</span><i style="width:${Math.round((v / max) * 100)}%"></i><em>${v}</em></div>`).join("")}</div></div>
      <style>.kb-statrow{margin:4px 0}.kb-bar{display:grid;grid-template-columns:110px 1fr 36px;gap:8px;align-items:center;margin:3px 0}.kb-bar i{display:block;height:8px;border-radius:4px;background:var(--accent,#c0392b)}.kb-bar em{font-style:normal;text-align:right;opacity:.7}</style>`,
      actions: `<button class="btn btn-accent" type="button" data-close>Done</button>` });
  };

  // ---- tables to CSV ----
  const tables = () => {
    const r = needPage(); if (!r) return;
    const list = [...r.querySelectorAll("table")].filter((t) => t.rows.length > 1);
    if (!list.length) return toast("No tables on this page.");
    const csvOf = (t) => [...t.rows].map((row) => [...row.cells].map((x) => csvCell(x.textContent)).join(",")).join("\n");
    const m = modal({ title: `Tables on this page (${list.length})`, wide: true, body: `<div class="kb-list">${list.map((t, i) => `<div class="kb-li" style="display:flex;gap:8px;align-items:center"><span style="flex:1"><b>Table ${i + 1}</b> · ${plural(t.rows.length, "row")} × ${plural(t.rows[0]?.cells.length || 0, "column")}<br><small class="muted">${esc(t.rows[0]?.textContent.replace(/\s+/g, " ").trim().slice(0, 90) || "")}</small></span><button class="btn" data-cp="${i}">Copy CSV</button><button class="btn" data-dl="${i}">Download</button></div>`).join("")}</div>`, actions: `<button class="btn btn-accent" type="button" data-close>Done</button>` });
    m.root.addEventListener("click", (e) => { const a = e.target.closest("[data-cp]"), b = e.target.closest("[data-dl]"); if (a) copy(csvOf(list[+a.dataset.cp]), "Table copied as CSV."); if (b) download(`${slug(T().title)}-table-${+b.dataset.dl + 1}.csv`, csvOf(list[+b.dataset.dl]), "text/csv"); });
  };

  // ---- contacts and numbers ----
  const contacts = () => {
    const r = needPage(); if (!r) return;
    const t = pageText(r) + " " + [...r.querySelectorAll("a[href^='mailto:'],a[href^='tel:']")].map((a) => a.getAttribute("href")).join(" ");
    const uniq = (a) => [...new Set(a)];
    const emails = uniq(t.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) || []), phones = uniq((t.match(/(?:\+\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?|\d{2,4}[\s.-])\d{3,4}[\s.-]?\d{3,4}/g) || []).map((x) => x.trim())).filter((x) => x.replace(/\D/g, "").length >= 8);
    const money = uniq(t.match(/[$€£¥]\s?\d[\d,]*(?:\.\d{1,2})?/g) || []).slice(0, 40), dates = uniq(t.match(/\b(?:\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{2,4}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? \d{1,2}(?:, \d{4})?)\b/g) || []).slice(0, 40);
    const sec = (name, a) => a.length ? `<h3 class="h3" style="margin:12px 0 4px">${name} (${a.length}) <button class="btn" data-all="${esc(a.join("\n"))}" style="margin-left:6px">Copy all</button></h3><div>${a.map((x) => `<code style="display:inline-block;margin:2px 4px 2px 0">${esc(x)}</code>`).join("")}</div>` : "";
    const body = sec("Email addresses", emails) + sec("Phone numbers", phones) + sec("Prices", money) + sec("Dates", dates);
    const m = modal({ title: "Found on this page", wide: true, body: body || `<p class="muted">No emails, phone numbers, prices or dates found.</p>`, actions: `<button class="btn btn-accent" type="button" data-close>Done</button>` });
    m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-all]"); if (b) copy(b.dataset.all, "Copied."); });
  };

  // ---- citation ----
  const meta = (n) => { const d = T().data?.html ? new DOMParser().parseFromString(T().data.html, "text/html") : (T().doc || null); const q = d?.querySelector?.(`meta[name="${n}"],meta[property="${n}"]`); return q?.getAttribute("content") || ""; };
  const cite = () => {
    const t = T(); if (!t.url) return toast("Open a page first.");
    const title = t.title || host(t.url), site = meta("og:site_name") || host(t.url), author = meta("author") || meta("article:author") || "", pub = meta("article:published_time") || meta("date") || "";
    const dt = pub && !isNaN(Date.parse(pub)) ? new Date(pub) : null, now = new Date();
    const mon = (d) => d.toLocaleString("en", { month: "long" }), mon3 = (d) => d.toLocaleString("en", { month: "short" });
    const last = author.includes(",") ? author.split(",")[0] : author.split(" ").slice(-1)[0], first = author.includes(",") ? author.split(",")[1].trim() : author.split(" ").slice(0, -1).join(" ");
    const apa = `${author ? `${last}, ${first.split(" ").map((x) => x[0] + ".").join(" ")} ` : ""}(${dt ? `${dt.getFullYear()}, ${mon(dt)} ${dt.getDate()}` : "n.d."}). ${title}. ${site}. ${t.url}`;
    const mla = `${author ? `${last}, ${first}. ` : ""}“${title}.” ${site}, ${dt ? `${dt.getDate()} ${mon3(dt)} ${dt.getFullYear()}, ` : ""}${t.url}. Accessed ${now.getDate()} ${mon3(now)} ${now.getFullYear()}.`;
    const chi = `${author ? `${last}, ${first}. ` : ""}“${title}.” ${site}. ${dt ? `${mon(dt)} ${dt.getDate()}, ${dt.getFullYear()}. ` : ""}${t.url}.`;
    const bib = `@online{${slug(last || site)}${dt ? dt.getFullYear() : "nd"},\n  title = {${title}},\n  ${author ? `author = {${author}},\n  ` : ""}url = {${t.url}},\n  urldate = {${now.toISOString().slice(0, 10)}}\n}`;
    const rows = [["APA 7", apa], ["MLA 9", mla], ["Chicago", chi], ["BibTeX", bib]];
    const m = modal({ title: "Cite this page", wide: true, body: rows.map(([k, v]) => `<div class="kb-li" style="display:block"><b>${k}</b><pre style="white-space:pre-wrap;margin:4px 0;font:inherit">${esc(v)}</pre><button class="btn" data-c="${esc(v)}">Copy</button></div>`).join(""), actions: `<button class="btn btn-accent" type="button" data-close>Done</button>` });
    m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (b) copy(b.dataset.c, "Citation copied."); });
  };

  // ---- word highlighter ----
  const HL_COLORS = ["#ffe066", "#8ce99a", "#74c0fc", "#ffa8a8", "#d0bfff"];
  const clearHl = () => { const r = root(); r?.querySelectorAll("mark.kb-hl").forEach((m) => m.replaceWith(document.createTextNode(m.textContent))); r?.normalize?.(); };
  const highlighter = () => {
    const r = needPage(); if (!r) return;
    const m = modal({ title: "Highlight words", body: `<p class="muted">Type words separated by commas. Each gets its own colour.</p><input class="field" id="hl-q" placeholder="e.g. climate, 2024, budget" autofocus>`, actions: `<button class="btn" type="button" id="hl-x">Clear</button><button class="btn btn-accent" type="button" id="hl-go">Highlight</button>` });
    $("#hl-x", m.root).onclick = () => { clearHl(); m.close(); toast("Highlights cleared."); };
    $("#hl-go", m.root).onclick = () => {
      const terms = $("#hl-q", m.root).value.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 5); m.close(); if (!terms.length) return;
      clearHl(); let total = 0;
      terms.forEach((term, i) => {
        const re = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), walker = document.createTreeWalker(r, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.parentElement?.closest("script,style,mark.kb-hl,textarea") ? NodeFilter.FILTER_REJECT : re.test(n.nodeValue) ? (re.lastIndex = 0, NodeFilter.FILTER_ACCEPT) : NodeFilter.FILTER_REJECT });
        const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.slice(0, 600).forEach((n) => { const frag = document.createDocumentFragment(); let last = 0; n.nodeValue.replace(re, (hit, off) => { frag.append(n.nodeValue.slice(last, off)); const mk = document.createElement("mark"); mk.className = "kb-hl"; mk.style.cssText = `background:${HL_COLORS[i]};color:#111;border-radius:2px`; mk.textContent = hit; frag.append(mk); last = off + hit.length; total++; return hit; }); frag.append(n.nodeValue.slice(last)); n.replaceWith(frag); });
      });
      toast(total ? `Highlighted ${plural(total, "match", "matches")}.` : "No matches found.");
      r.querySelector("mark.kb-hl")?.scrollIntoView({ block: "center", behavior: "smooth" });
    };
    $("#hl-q", m.root).addEventListener("keydown", (e) => { if (e.key === "Enter") $("#hl-go", m.root).click(); });
  };

  // ---- tab tidying ----
  const closeDupes = () => {
    const seen = new Set(); let n = 0;
    for (let i = 0; i < B.tabs.length; i++) { const t = B.tabs[i], k = t.url ? t.url.replace(/#.*$/, "") : null; if (!k || t.pinned) continue; if (seen.has(k) && B.tabs.length > 1) { B.tabs.splice(i, 1); if (B.active >= i) B.active = Math.max(0, B.active - 1); i--; n++; } else seen.add(k); }
    if (!B.tabs.length) B.tabs.push(newTab(null));
    persistTabs(); showTab(); toast(n ? `Closed ${plural(n, "duplicate tab")}.` : "No duplicate tabs.");
  };
  const closeOthers = () => { const keep = B.tabs[B.active]; B.tabs = B.tabs.filter((t) => t === keep || t.pinned); B.active = B.tabs.indexOf(keep); persistTabs(); showTab(); toast("Closed the other tabs."); };
  const closeRight = () => { const cur = B.tabs[B.active]; B.tabs = B.tabs.filter((t, i) => i <= B.active || t.pinned); B.active = B.tabs.indexOf(cur); persistTabs(); showTab(); toast("Closed the tabs to the right."); };
  const sortTabs = () => { const cur = B.tabs[B.active]; const pin = B.tabs.filter((t) => t.pinned), rest = B.tabs.filter((t) => !t.pinned).sort((a, b) => host(a.url || "~").localeCompare(host(b.url || "~"))); B.tabs = [...pin, ...rest]; B.active = B.tabs.indexOf(cur); persistTabs(); showTab(); toast("Tabs grouped by site."); };
  const copyAllTabs = () => { const l = B.tabs.filter((t) => t.url); if (!l.length) return toast("No open pages."); copy(l.map((t) => `${t.title || host(t.url)}\n${t.url}`).join("\n\n"), `Copied ${plural(l.length, "tab")}.`); };

  // ---- batch open links ----
  const openLinks = async () => {
    let clip = ""; try { clip = await Promise.race([navigator.clipboard.readText(), new Promise((r) => setTimeout(() => r(""), 600))]); } catch {}
    const m = modal({ title: "Open several links", body: `<p class="muted">One address per line. Each opens in its own tab.</p><textarea class="field" id="ol-t" rows="8" placeholder="https://…">${esc((clip.match(/https?:\/\/[^\s<>"']+/g) || []).join("\n"))}</textarea>`, actions: `<button class="btn btn-accent" type="button" id="ol-go">Open all</button>` });
    $("#ol-go", m.root).onclick = async () => { const urls = [...new Set($("#ol-t", m.root).value.match(/https?:\/\/[^\s<>"']+/g) || [])].slice(0, 20); m.close(); if (!urls.length) return toast("No links found."); urls.slice(1).forEach((u) => B.tabs.push({ ...newTab(u) })); await go(urls[0], { newTab: true }); toast(`Opened ${plural(urls.length, "link")}.`); };
  };

  // ---- scratchpad ----
  const scratchpad = async () => {
    const cur = (await kvGet("webScratch", "")) || "";
    const m = modal({ title: "Scratchpad", wide: true, body: `<textarea class="field" id="sp-t" rows="14" placeholder="Jot anything: it saves as you type and stays with the browser." style="width:100%;font-family:ui-monospace,monospace">${esc(cur)}</textarea><p class="muted" id="sp-c" style="margin-top:6px"></p>`,
      actions: `<button class="btn" type="button" id="sp-add">Paste page link</button><button class="btn" type="button" id="sp-dl">Download</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
    const ta = $("#sp-t", m.root), count = () => { $("#sp-c", m.root).textContent = `${plural(words(ta.value).length, "word")} · saved`; }; count();
    let tm; ta.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { kvSet("webScratch", ta.value); count(); }, 400); };
    $("#sp-add", m.root).onclick = () => { const t = T(); if (!t.url) return; ta.value += `${ta.value && !ta.value.endsWith("\n") ? "\n" : ""}${t.title || host(t.url)} — ${t.url}\n`; ta.oninput(); };
    $("#sp-dl", m.root).onclick = () => download("scratchpad.txt", ta.value);
  };

  // ---- focus timer ----
  const timer = () => {
    if (window.__kbTimer) { clearInterval(window.__kbTimer.id); window.__kbTimer.el?.remove(); window.__kbTimer = null; return toast("Timer stopped."); }
    const m = modal({ title: "Focus timer", body: `<p class="muted">Read in a block, then take a break. A small countdown shows in the corner.</p><div style="display:flex;gap:8px;flex-wrap:wrap">${[10, 25, 45, 60].map((x) => `<button class="btn" data-min="${x}">${x} min</button>`).join("")}</div>` });
    m.root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-min]"); if (!b) return; m.close();
      const end = Date.now() + +b.dataset.min * 60000, el = document.createElement("div");
      el.style.cssText = "position:fixed;right:14px;bottom:14px;z-index:9999;background:var(--surface,#222);color:var(--text,#fff);border:1px solid var(--border,#555);border-radius:999px;padding:6px 14px;font:600 14px ui-monospace,monospace;box-shadow:0 4px 14px #0005;cursor:pointer";
      el.title = "Click to stop"; document.body.append(el);
      const tick = () => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); el.textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; if (!s) { clearInterval(window.__kbTimer?.id); el.remove(); window.__kbTimer = null; toast("Time’s up. Take a break.", { ms: 8000 }); try { new Notification("Kitsune", { body: "Time’s up. Take a break.", icon: "/icon-192.png" }); } catch {} } };
      window.__kbTimer = { id: setInterval(tick, 1000), el }; el.onclick = timer; tick(); try { Notification?.requestPermission?.(); } catch {}
      toast(`Timer set for ${b.dataset.min} minutes.`);
    });
  };

  // ---- quotes, copy text, eyedropper, share ----
  const quote = () => {
    const sel = (root()?.getRootNode?.().getSelection?.() || getSelection())?.toString().trim() || getSelection()?.toString().trim();
    if (!sel) return toast("Select some text first.");
    const t = T(); copy(`“${sel.replace(/\s+/g, " ")}”\n— ${t.title || host(t.url)}, ${t.url}`, "Quote copied with its source.");
  };
  const copyText = () => { const r = needPage(); if (r) copy(pageText(r), "Page text copied."); };
  const eyedrop = async () => { if (!window.EyeDropper) return toast("Your browser doesn’t have an eyedropper."); try { const { sRGBHex } = await new EyeDropper().open(); copy(sRGBHex, `Copied ${sRGBHex}`); } catch {} };
  const share = async () => { const t = T(); if (!t.url) return toast("Open a page first."); if (navigator.share) { try { await navigator.share({ title: t.title, url: t.url }); } catch {} } else copy(t.url, "Link copied (sharing isn’t available here)."); };

  // ---- bookmarks import / export ----
  const exportMarks = async () => {
    const m = (await kvGet("webBookmarks", [])) || []; if (!m.length) return toast("No bookmarks yet.");
    download("kitsune-bookmarks.html", `<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">\n<TITLE>Bookmarks</TITLE>\n<H1>Bookmarks</H1>\n<DL><p>\n${m.map((b) => `    <DT><A HREF="${esc(b.url)}" ADD_DATE="${Math.round((b.t || Date.now()) / 1000)}">${esc(b.title || b.url)}</A>`).join("\n")}\n</DL><p>\n`, "text/html");
    toast(`Exported ${plural(m.length, "bookmark")}.`);
  };
  const importMarks = () => {
    const i = document.createElement("input"); i.type = "file"; i.accept = ".html,.htm"; i.onchange = async () => {
      const f = i.files[0]; if (!f) return; const doc = new DOMParser().parseFromString(await f.text(), "text/html");
      const found = [...doc.querySelectorAll("a[href^='http']")].map((a) => ({ url: a.href, title: a.textContent.trim() || a.href, t: (+a.getAttribute("add_date") || 0) * 1000 || Date.now() }));
      const cur = (await kvGet("webBookmarks", [])) || [], have = new Set(cur.map((b) => b.url)), add = found.filter((b) => !have.has(b.url));
      await kvSet("webBookmarks", [...cur, ...add]); toast(`Imported ${plural(add.length, "new bookmark")}.`);
    }; i.click();
  };

  // ---- random page from history or bookmarks ----
  const surprise = async () => {
    const pool = [...((await kvGet("webBookmarks", [])) || []), ...((await kvGet("webHistory", [])) || [])].filter((x) => x.url && x.url !== T().url);
    if (!pool.length) return toast("Nothing saved yet to pick from.");
    const p = pool[Math.floor(Math.random() * pool.length)]; toast(`Taking you to ${p.title || host(p.url)}.`); go(p.url);
  };

  // ---- reading list ----
  const saveReadingList = async () => {
    const t = T(); if (!t.url) return toast("Open a page first.");
    const cur = (await kvGet("webReadingList", [])) || [];
    if (cur.some((x) => x.url === t.url)) return toast("That page is already on your reading list.");
    await kvSet("webReadingList", [{ url: t.url, title: t.title || host(t.url), saved: Date.now() }, ...cur].slice(0, 300));
    toast("Saved to your Kitsune reading list.");
  };

  const readingList = async () => {
    const cur = (await kvGet("webReadingList", [])) || [];
    if (!cur.length) return toast("Your reading list is empty.");
    const m = modal({ title: `Reading list (${cur.length})`, wide: true, body: `<div class="kb-list">${cur.map((x, i) => `<div class="kb-li" style="display:flex;gap:8px;align-items:center"><span style="flex:1;min-width:0"><b>${esc(x.title || x.url)}</b><br><small class="muted">${esc(x.url)}</small></span><button class="btn" data-open="${i}">Open</button><button class="btn" data-remove="${i}">Remove</button></div>`).join("")}</div>`, actions: `<button class="btn" type="button" id="rl-export">Export</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
    m.root.addEventListener("click", async (e) => {
      const open = e.target.closest("[data-open]"), remove = e.target.closest("[data-remove]");
      if (open) { const item = cur[+open.dataset.open]; if (item) { m.close(); await go(item.url); } }
      if (remove) { cur.splice(+remove.dataset.remove, 1); await kvSet("webReadingList", cur); m.close(); toast("Removed from reading list."); }
    });
    $("#rl-export", m.root).onclick = () => download("kitsune-reading-list.json", JSON.stringify(cur, null, 2), "application/json");
  };

  const markdownExport = () => {
    const r = needPage(); if (!r) return;
    const t = T(), title = t.title || host(t.url), text = pageText(r);
    const md = `# ${title}\n\nSource: ${t.url || ""}\n\n${text}`;
    download(`${slug(title)}.md`, md, "text/markdown"); toast("Markdown export downloaded.");
  };

  const backupTabs = () => {
    const tabs = B.tabs.filter((t) => t.url).map((t) => ({ title: t.title || "", url: t.url, pinned: !!t.pinned }));
    if (!tabs.length) return toast("There are no open pages to back up.");
    download(`kitsune-tabs-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ version: 1, active: B.active, tabs }, null, 2), "application/json");
    toast(`Backed up ${plural(tabs.length, "tab")}.`);
  };

  const importReadingList = () => {
    const input = document.createElement("input"); input.type = "file"; input.accept = ".json,application/json";
    input.onchange = async () => {
      const file = input.files?.[0]; if (!file) return;
      try {
        const incoming = JSON.parse(await file.text());
        if (!Array.isArray(incoming)) throw new Error("format");
        const cur = (await kvGet("webReadingList", [])) || [], have = new Set(cur.map((x) => x.url));
        const add = incoming.filter((x) => x?.url && /^https?:/i.test(x.url) && !have.has(x.url)).slice(0, 300 - cur.length).map((x) => ({ url: x.url, title: x.title || x.url, saved: x.saved || Date.now() }));
        await kvSet("webReadingList", [...cur, ...add]); toast(`Imported ${plural(add.length, "reading-list page")}.`);
      } catch { toast("That reading-list file is not valid JSON."); }
    }; input.click();
  };

  const restoreTabs = () => {
    const input = document.createElement("input"); input.type = "file"; input.accept = ".json,application/json";
    input.onchange = async () => {
      const file = input.files?.[0]; if (!file) return;
      try {
        const data = JSON.parse(await file.text()), incoming = Array.isArray(data) ? data : data.tabs;
        if (!Array.isArray(incoming)) throw new Error("format");
        const valid = incoming.filter((x) => x?.url && /^https?:/i.test(x.url)).slice(0, 30);
        if (!valid.length) return toast("No restorable tabs found.");
        valid.slice(1).forEach((x) => B.tabs.push({ ...newTab(x.url), title: x.title || x.url, pinned: !!x.pinned }));
        await go(valid[0].url, { newTab: true }); persistTabs(); toast(`Restored ${plural(valid.length, "tab")}.`);
      } catch { toast("That tab backup is not valid JSON."); }
    }; input.click();
  };

  const frequency = () => {
    const r = needPage(); if (!r) return;
    const freq = new Map(); words(pageText(r).toLowerCase()).forEach((w) => { if (w.length > 3 && !STOP.has(w)) freq.set(w, (freq.get(w) || 0) + 1); });
    const top = [...freq].sort((a, b) => b[1] - a[1]).slice(0, 30), max = top[0]?.[1] || 1;
    modal({ title: "Page word frequency", wide: true, body: top.length ? top.map(([w, n]) => `<div class="kb-bar"><span>${esc(w)}</span><i style="width:${Math.round(n / max * 100)}%"></i><em>${n}</em></div>`).join("") : `<p class="muted">No repeated words found.</p>`, actions: `<button class="btn btn-accent" type="button" data-close>Done</button>`, });
  };

  const openReadingList = async () => {
    const list = (await kvGet("webReadingList", [])) || [];
    if (!list.length) return toast("Your reading list is empty.");
    const m = modal({ title: "Open reading-list pages", body: `<p class="muted">Choose how many saved pages to open in new tabs.</p><div style="display:flex;gap:8px;flex-wrap:wrap">${[3, 5, 10, 20].map((n) => `<button class="btn" data-open-count="${Math.min(n, list.length)}">${Math.min(n, list.length)} pages</button>`).join("")}</div>` });
    m.root.addEventListener("click", async (e) => { const b = e.target.closest("[data-open-count]"); if (!b) return; const n = +b.dataset.openCount; const chosen = list.slice(0, n); chosen.slice(1).forEach((x) => B.tabs.push({ ...newTab(x.url), title: x.title || x.url })); m.close(); await go(chosen[0].url, { newTab: true }); persistTabs(); toast(`Opened ${plural(n, "reading-list page")}.`); });
  };

  const clearSnapshot = async () => { await kvSet("webLastSnapshot", null); toast("Saved page comparison cleared."); };

  const exportFrequency = () => {
    const r = needPage(); if (!r) return;
    const freq = new Map(); words(pageText(r).toLowerCase()).forEach((w) => { if (w.length > 3 && !STOP.has(w)) freq.set(w, (freq.get(w) || 0) + 1); });
    const csv = ["word,count", ...[...freq].sort((a, b) => b[1] - a[1]).map(([w, n]) => `${csvCell(w)},${n}`)].join("\n");
    download(`${slug(T().title || "page")}-word-frequency.csv`, csv, "text/csv"); toast("Word-frequency CSV downloaded.");
  };

  const exportLinks = () => {
    const r = needPage(); if (!r) return;
    const links = [...r.querySelectorAll("a[href]")].map((a) => ({ text: a.textContent.replace(/\s+/g, " ").trim(), url: a.href })).filter((x) => /^https?:/i.test(x.url));
    const unique = [...new Map(links.map((x) => [x.url, x])).values()];
    if (!unique.length) return toast("No web links found on this page.");
    download(`${slug(T().title || "page")}-links.csv`, ["label,url", ...unique.map((x) => `${csvCell(x.text)},${csvCell(x.url)}`)].join("\n"), "text/csv"); toast(`Exported ${plural(unique.length, "link")}.`);
  };

  const exportImages = () => {
    const r = needPage(); if (!r) return;
    const images = [...r.querySelectorAll("img[src]")].map((img) => ({ alt: img.alt || "", url: img.currentSrc || img.src })).filter((x) => x.url);
    const unique = [...new Map(images.map((x) => [x.url, x])).values()];
    if (!unique.length) return toast("No images found on this page.");
    download(`${slug(T().title || "page")}-images.json`, JSON.stringify({ page: T().url, images: unique }, null, 2), "application/json"); toast(`Exported ${plural(unique.length, "image")}.`);
  };

  const copyPageCard = () => { const t = T(); if (!t.url) return toast("Open a page first."); copy(`${t.title || host(t.url)}\n${t.url}`, "Title and link copied."); };

  const saveClip = async () => {
    const selection = (root()?.getRootNode?.().getSelection?.() || getSelection())?.toString().replace(/\s+/g, " ").trim() || getSelection()?.toString().replace(/\s+/g, " ").trim();
    const t = T(); if (!selection) return toast("Select some text first.");
    const clips = (await kvGet("webClips", [])) || [];
    await kvSet("webClips", [{ text: selection.slice(0, 5000), title: t.title || host(t.url), url: t.url, saved: Date.now() }, ...clips].slice(0, 200));
    toast("Clip saved with its source.");
  };

  const clips = async () => {
    const list = (await kvGet("webClips", [])) || [];
    if (!list.length) return toast("No saved clips yet.");
    const m = modal({ title: `Saved clips (${list.length})`, wide: true, body: `<div class="kb-list">${list.map((x, i) => `<article class="kb-li" style="display:block"><b>${esc(x.title || "Untitled page")}</b><p style="margin:6px 0">“${esc(x.text)}”</p><small class="muted">${esc(x.url || "")}</small><br><button class="btn" data-clip-copy="${i}">Copy</button> <button class="btn" data-clip-remove="${i}">Remove</button></article>`).join("")}</div>`, actions: `<button class="btn" type="button" id="clips-export">Export</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
    m.root.addEventListener("click", async (e) => { const cp = e.target.closest("[data-clip-copy]"), rm = e.target.closest("[data-clip-remove]"); if (cp) { const x = list[+cp.dataset.clipCopy]; copy(`“${x.text}”\n— ${x.title}, ${x.url}`, "Clip copied."); } if (rm) { list.splice(+rm.dataset.clipRemove, 1); await kvSet("webClips", list); m.close(); toast("Clip removed."); } });
    $("#clips-export", m.root).onclick = () => download("kitsune-clips.json", JSON.stringify(list, null, 2), "application/json");
  };

  const printPage = () => { const r = needPage(); if (!r) return; const t = T(), body = pageText(r); const w = window.open("", "_blank", "noopener,noreferrer"); if (!w) return toast("Allow pop-ups to print this page."); w.document.write(`<!doctype html><meta charset="utf-8"><title>${esc(t.title || "Kitsune page")}</title><style>body{max-width:760px;margin:36px auto;padding:0 22px;font:18px/1.65 Georgia,serif}h1{font:700 30px/1.2 system-ui}small{color:#666}pre{white-space:pre-wrap;font:inherit}</style><h1>${esc(t.title || "Kitsune page")}</h1><small>${esc(t.url || "")}</small><hr><pre>${esc(body)}</pre>`); w.document.close(); w.focus(); setTimeout(() => w.print(), 250); };

  const searchSaved = async () => {
    const clipsList = (await kvGet("webClips", [])) || [], readList = (await kvGet("webReadingList", [])) || [];
    const all = [...clipsList.map((x) => ({ ...x, kind: "Clip", hay: `${x.title} ${x.text} ${x.url}` })), ...readList.map((x) => ({ ...x, kind: "Reading list", hay: `${x.title} ${x.url}` }))];
    if (!all.length) return toast("There are no saved clips or reading-list pages.");
    const m = modal({ title: "Search saved research", wide: true, body: `<input class="field" id="saved-q" placeholder="Search titles, URLs, and clip text" autofocus><div id="saved-results" class="kb-list" style="margin-top:10px"></div>`, actions: `<button class="btn btn-accent" type="button" data-close>Done</button>` });
    const draw = () => { const q = $("#saved-q", m.root).value.trim().toLowerCase(), rows = all.filter((x) => !q || x.hay.toLowerCase().includes(q)).slice(0, 80); $("#saved-results", m.root).innerHTML = rows.length ? rows.map((x) => `<div class="kb-li"><b>${esc(x.kind)}</b> · ${esc(x.title || x.url)}<br><small>${esc(x.text?.slice(0, 180) || x.url || "")}</small></div>`).join("") : `<p class="muted">No matches.</p>`; };
    $("#saved-q", m.root).addEventListener("input", draw); draw();
  };

  const clearClips = async () => { const list = (await kvGet("webClips", [])) || []; if (!list.length) return toast("No saved clips to clear."); if (!confirm(`Delete all ${list.length} saved clips?`)) return; await kvSet("webClips", []); toast("Saved clips cleared."); };
  const clearReadingList = async () => { const list = (await kvGet("webReadingList", [])) || []; if (!list.length) return toast("Your reading list is already empty."); if (!confirm(`Delete all ${list.length} reading-list pages?`)) return; await kvSet("webReadingList", []); toast("Reading list cleared."); };

  const markdownQuote = () => {
    const selection = (root()?.getRootNode?.().getSelection?.() || getSelection())?.toString().replace(/\s+/g, " ").trim() || getSelection()?.toString().replace(/\s+/g, " ").trim();
    const t = T(); if (!selection) return toast("Select some text first.");
    copy(`> ${selection.replace(/\n+/g, "\n> ")}\n>\n> — [${t.title || host(t.url)}](${t.url})`, "Markdown quote copied.");
  };

  const metadataExport = () => {
    const t = T(); if (!t.url) return toast("Open a page first.");
    const meta = {}; ["description", "author", "keywords", "article:published_time", "og:image", "og:site_name"].forEach((name) => { const el = document.querySelector(`meta[name="${name}"],meta[property="${name}"]`); if (el?.content) meta[name] = el.content; });
    download(`${slug(t.title || "page")}-metadata.json`, JSON.stringify({ title: t.title || "", url: t.url, ...meta }, null, 2), "application/json"); toast("Page metadata exported.");
  };

  const readingCard = () => {
    const r = needPage(); if (!r) return;
    const t = T(), n = words(pageText(r)).length, mins = Math.max(1, Math.ceil(n / 238));
    modal({ title: "Reading card", body: `<div class="kb-statrow"><b>${n.toLocaleString()}</b> words</div><div class="kb-statrow"><b>${mins}</b> minute read at a steady pace</div><div class="kb-statrow"><b>${plural(r.querySelectorAll("h1,h2,h3,h4,h5,h6").length, "heading")}</b> · <b>${plural(r.querySelectorAll("a[href]").length, "link")}</b> · <b>${plural(r.querySelectorAll("img").length, "image")}</b></div><p class="muted" style="margin-top:12px">${esc(t.title || t.url || "Current page")}</p>`, actions: `<button class="btn btn-accent" type="button" data-close>Done</button>` });
  };

  // ---- page snapshot ----
  const snapshot = () => {
    const r = needPage(); if (!r) return;
    const t = T(), title = t.title || host(t.url), text = pageText(r);
    const html = `<!doctype html><meta charset="utf-8"><title>${esc(title)}</title><style>body{max-width:760px;margin:40px auto;padding:0 20px;font:18px/1.65 system-ui;color:#222}h1{line-height:1.2}small{color:#666}pre{white-space:pre-wrap;font:inherit}</style><h1>${esc(title)}</h1><small>${esc(t.url || "")}</small><hr><pre>${esc(text)}</pre>`;
    download(`${slug(title)}-snapshot.html`, html, "text/html"); toast("Page snapshot downloaded.");
  };

  // ---- page diff ----
  const pageDiff = async () => {
    const r = needPage(); if (!r) return;
    const t = T(), current = pageText(r), prior = await kvGet("webLastSnapshot", null);
    await kvSet("webLastSnapshot", { url: t.url, title: t.title, text: current, at: Date.now() });
    if (!prior || prior.url !== t.url) return toast("Saved this page as a baseline. Run the tool again after it changes.");
    const a = new Set(words(prior.text).map((x) => x.toLowerCase())), b = new Set(words(current).map((x) => x.toLowerCase()));
    const added = [...b].filter((x) => !a.has(x)).sort(), removed = [...a].filter((x) => !b.has(x)).sort();
    modal({ title: "What changed", wide: true, body: `<p class="muted">Compared with the last saved snapshot of this page.</p><div class="kb-li"><b>${added.length}</b> new unique words<br><small>${esc(added.slice(0, 120).join(", ") || "None")}</small></div><div class="kb-li"><b>${removed.length}</b> removed unique words<br><small>${esc(removed.slice(0, 120).join(", ") || "None")}</small></div>`, actions: `<button class="btn btn-accent" type="button" data-close>Done</button>` });
  };

  // ---- headings to markdown outline ----
  const outlineCopy = () => {
    const r = needPage(); if (!r) return; const hs = [...r.querySelectorAll("h1,h2,h3,h4")];
    if (!hs.length) return toast("No headings on this page.");
    copy(hs.map((h) => `${"  ".repeat(+h.tagName[1] - 1)}- ${h.textContent.replace(/\s+/g, " ").trim()}`).join("\n"), "Outline copied as a list.");
  };

  return [
    { label: "Page statistics (words, reading time, readability)", icon: "list", run: stats },
    { label: "Tables on this page → CSV", icon: "grid", run: tables },
    { label: "Find emails, phone numbers, prices, dates", icon: "search", run: contacts },
    { label: "Cite this page (APA, MLA, Chicago, BibTeX)", icon: "bookmark", run: cite },
    { label: "Highlight words on this page…", icon: "highlight", run: highlighter },
    { label: "Copy selection as a quote with source", icon: "link", run: quote },
    { label: "Copy page text", icon: "edit", run: copyText },
    { label: "Copy headings as an outline", icon: "toc", run: outlineCopy },
    { label: "Close duplicate tabs", icon: "x", run: closeDupes },
    { label: "Close other tabs", icon: "x", run: closeOthers },
    { label: "Close tabs to the right", icon: "x", run: closeRight },
    { label: "Group tabs by site", icon: "grid", run: sortTabs },
    { label: "Copy all tab links", icon: "link", run: copyAllTabs },
    { label: "Open several links at once…", icon: "plus", run: openLinks },
    { label: "Scratchpad (notes that stay)", icon: "edit", run: scratchpad },
    { label: window.__kbTimer ? "Stop focus timer" : "Focus timer…", icon: "clock", run: timer },
    { label: "Eyedropper (copy a colour)", icon: "highlight", run: eyedrop },
    { label: "Share this page", icon: "globe", run: share },
    { label: "Export bookmarks (HTML)", icon: "download", run: exportMarks },
    { label: "Import bookmarks (HTML)…", icon: "download", run: importMarks },
    { label: "Surprise me: random saved page", icon: "play", run: surprise },
    { label: "Save this page to reading list", icon: "bookmark", run: saveReadingList },
    { label: "Open reading list", icon: "bookmark", run: readingList },
    { label: "Export this page as Markdown", icon: "download", run: markdownExport },
    { label: "Back up open tabs as JSON", icon: "download", run: backupTabs },
    { label: "Import a reading-list backup", icon: "download", run: importReadingList },
    { label: "Restore tabs from JSON backup", icon: "download", run: restoreTabs },
    { label: "Show page word frequency", icon: "list", run: frequency },
    { label: "Open several reading-list pages", icon: "plus", run: openReadingList },
    { label: "Clear saved page comparison", icon: "x", run: clearSnapshot },
    { label: "Export word frequency as CSV", icon: "download", run: exportFrequency },
    { label: "Export page links as CSV", icon: "link", run: exportLinks },
    { label: "Export page image manifest", icon: "download", run: exportImages },
    { label: "Copy page title and link", icon: "link", run: copyPageCard },
    { label: "Save selected text as a clip", icon: "bookmark", run: saveClip },
    { label: "Open saved clips", icon: "bookmark", run: clips },
    { label: "Print a clean reading copy", icon: "download", run: printPage },
    { label: "Search saved clips and reading list", icon: "search", run: searchSaved },
    { label: "Clear all saved clips", icon: "x", run: clearClips },
    { label: "Clear reading list", icon: "x", run: clearReadingList },
    { label: "Copy selection as Markdown quote", icon: "edit", run: markdownQuote },
    { label: "Export page metadata as JSON", icon: "download", run: metadataExport },
    { label: "Show reading-time card", icon: "clock", run: readingCard },
    { label: "Download a clean page snapshot", icon: "download", run: snapshot },
    { label: "Compare this page with last snapshot", icon: "list", run: pageDiff },
  ];
}

return { items };
})();

// --- webplus2.js (WP2) ---
export const WP2 = (() => {
// Kitsune Browser, v99: comfort and utility tools. Page colour filters, blue-light filter, reading ruler,
// easy-reading spacing, text-only mode, mark my place, auto-refresh, a text toolbox, unit converter,
// snippets, bookmark tidy-up, shortcut cheat sheet.

const copy = (t, m) => navigator.clipboard?.writeText(t).then(() => toast(m || "Copied."), () => toast("Couldn’t copy."));
const sel = () => (getSelection()?.toString() || "").trim();
const FILTERS = [
  ["None", ""], ["Grayscale", "grayscale(1)"], ["Sepia", "sepia(.85)"], ["High contrast", "contrast(1.45)"],
  ["Invert", "invert(1) hue-rotate(180deg)"], ["Soft (lower contrast)", "contrast(.85) brightness(1.05)"],
];

function items(c) {
  const { T, root, scroller, host, B, go } = c;
  const needPage = () => { const r = root(); if (!r || !T().url) { toast("Open a page first."); return null; } return r; };
  const styleIn = (r, id, css) => { r.querySelectorAll(`#${id}`).forEach((x) => x.remove()); if (css) { const s = document.createElement("style"); s.id = id; s.textContent = css; r.prepend(s); } };

  // ---- colour filter ----
  const filterDialog = () => {
    const el = scroller(); if (!el) return toast("Open a page first.");
    const cur = el.dataset.kbFilter || "";
    const m = modal({ title: "Page colour filter", body: `<div class="kb-list">${FILTERS.map(([n, f]) => `<button type="button" class="kb-li ${f === cur ? "on" : ""}" data-f="${esc(f)}">${n}</button>`).join("")}</div>` });
    m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-f]"); if (!b) return; const f = b.dataset.f; el.style.filter = f; el.dataset.kbFilter = f; m.close(); toast(f ? "Filter applied to this tab." : "Filter removed."); });
  };

  // ---- warm night light ----
  const warm = () => {
    let o = $("#kb-warm");
    const m = modal({ title: "Night light", body: `<p class="muted">Warms the screen to cut blue light.</p><input type="range" id="nl" min="0" max="60" value="${o ? o.dataset.v : 25}" style="width:100%"><p class="muted" id="nl-v"></p>`, actions: `<button class="btn" type="button" id="nl-off">Turn off</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
    const apply = (v) => { v = +v; $("#nl-v", m.root).textContent = v ? `${v}% warm` : "Off"; if (!v) return $("#kb-warm")?.remove(); o = $("#kb-warm") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "kb-warm" })); o.dataset.v = v; o.style.cssText = `position:fixed;inset:0;z-index:99999;pointer-events:none;background:rgba(255,140,30,${v / 220});mix-blend-mode:multiply`; try { localStorage.setItem("kitsune.nightLight", v); } catch {} };
    $("#nl", m.root).oninput = (e) => apply(e.target.value); $("#nl-off", m.root).onclick = () => { apply(0); try { localStorage.removeItem("kitsune.nightLight"); } catch {} m.close(); }; apply($("#nl", m.root).value);
  };

  // ---- reading ruler ----
  const ruler = () => {
    if (window.__kbRuler) { window.__kbRuler(); window.__kbRuler = null; return toast("Reading ruler off."); }
    const top = document.createElement("div"), bot = document.createElement("div");
    const base = "position:fixed;left:0;right:0;z-index:99998;pointer-events:none;background:rgba(0,0,0,.45)"; top.style.cssText = base + ";top:0"; bot.style.cssText = base + ";bottom:0";
    document.body.append(top, bot);
    const mv = (e) => { const y = (e.touches?.[0] || e).clientY; top.style.height = Math.max(0, y - 22) + "px"; bot.style.height = Math.max(0, innerHeight - y - 22) + "px"; };
    addEventListener("mousemove", mv); addEventListener("touchmove", mv, { passive: true }); mv({ clientY: innerHeight / 2 });
    window.__kbRuler = () => { removeEventListener("mousemove", mv); removeEventListener("touchmove", mv); top.remove(); bot.remove(); };
    toast("Reading ruler on. Your pointer picks the line. Choose it again to stop.");
  };

  // ---- easy reading / text only / link emphasis ----
  const easy = () => { const r = needPage(); if (!r) return; const on = !r.querySelector("#kb-easy"); styleIn(r, "kb-easy", on ? `.kb-body, .kb-reader, .kb-body *{letter-spacing:.04em!important;word-spacing:.16em!important;line-height:1.85!important;text-align:left!important;max-width:none}.kb-body p,.kb-reader p{max-width:62ch!important;margin-bottom:1.4em!important}` : ""); toast(on ? "Easy-reading spacing on." : "Easy-reading spacing off."); };
  const textOnly = () => { const r = needPage(); if (!r) return; const on = !r.querySelector("#kb-textonly"); styleIn(r, "kb-textonly", on ? `img,picture,video,iframe,svg:not([class*=icon]),canvas,figure img,[style*="background-image"]{display:none!important}` : ""); toast(on ? "Pictures and video hidden." : "Pictures and video shown."); };
  const links = () => { const r = needPage(); if (!r) return; const on = !r.querySelector("#kb-linkem"); styleIn(r, "kb-linkem", on ? `a[href]{text-decoration:underline!important;text-underline-offset:3px;background:rgba(255,224,102,.35)!important;color:inherit}` : ""); toast(on ? "Links emphasised." : "Links back to normal."); };

  // ---- mark my place ----
  const placeKey = () => { try { const u = new URL(T().url); u.hash = ""; return u.href; } catch { return T().url; } };
  const markPlace = async () => {
    const el = scroller(); if (!el || !T().url) return toast("Open a page first.");
    const all = (await kvGet("webPlaces", {})) || {}, p = Math.round((el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)) * 100);
    all[placeKey()] = { p, t: Date.now(), title: T().title }; await kvSet("webPlaces", all); toast(`Marked your place at ${p}%.`);
  };
  const goPlace = async () => {
    const all = (await kvGet("webPlaces", {})) || {}, h = all[placeKey()]; if (!h) return toast("No marked place on this page.");
    const el = scroller(); el?.scrollTo({ top: (h.p / 100) * (el.scrollHeight - el.clientHeight), behavior: "smooth" }); toast(`Back to ${h.p}%.`);
  };
  const allPlaces = async () => {
    const all = (await kvGet("webPlaces", {})) || {}, list = Object.entries(all).sort((a, b) => b[1].t - a[1].t);
    const m = modal({ title: "Marked places", body: list.length ? `<div class="kb-list">${list.map(([u, h]) => `<button type="button" class="kb-li" data-u="${esc(u)}"><b>${esc(h.title || u)}</b><br><small class="muted">${h.p}% · ${esc(u.slice(0, 70))}</small></button>`).join("")}</div>` : `<p class="muted">Nothing marked yet. Use “Mark my place”.</p>` });
    m.root.addEventListener("click", async (e) => { const b = e.target.closest("[data-u]"); if (!b) return; m.close(); await go(b.dataset.u); setTimeout(goPlace, 900); });
  };

  // ---- auto refresh ----
  const refresh = () => {
    if (window.__kbRefresh) { clearInterval(window.__kbRefresh); window.__kbRefresh = null; return toast("Auto-refresh off."); }
    const m = modal({ title: "Auto-refresh this page", body: `<div style="display:flex;gap:8px;flex-wrap:wrap">${[[15, "15 s"], [60, "1 min"], [300, "5 min"], [900, "15 min"]].map(([s, l]) => `<button class="btn" data-s="${s}">${l}</button>`).join("")}</div>` });
    m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-s]"); if (!b) return; m.close(); const url = T().url; window.__kbRefresh = setInterval(() => { if (!B.view?.isConnected || T().url !== url) { clearInterval(window.__kbRefresh); window.__kbRefresh = null; return; } go(url, { push: false }); }, +b.dataset.s * 1000); toast("Refreshing automatically. Choose it again to stop."); });
  };

  // ---- text toolbox ----
  const toolbox = async () => {
    let seed = sel(); if (!seed) { try { seed = await Promise.race([navigator.clipboard.readText(), new Promise((r) => setTimeout(() => r(""), 600))]); } catch {} }
    const ops = {
      "UPPER": (s) => s.toUpperCase(), "lower": (s) => s.toLowerCase(), "Title Case": (s) => s.toLowerCase().replace(/\b\p{L}/gu, (x) => x.toUpperCase()), "Sentence case": (s) => s.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_, a, b) => a + b.toUpperCase()),
      "Sort lines": (s) => s.split("\n").sort((a, b) => a.localeCompare(b)).join("\n"), "Unique lines": (s) => [...new Set(s.split("\n"))].join("\n"), "Reverse lines": (s) => s.split("\n").reverse().join("\n"),
      "Number lines": (s) => s.split("\n").map((l, i) => `${i + 1}. ${l}`).join("\n"), "Trim & squash spaces": (s) => s.split("\n").map((l) => l.replace(/\s+/g, " ").trim()).join("\n"), "Remove blank lines": (s) => s.split("\n").filter((l) => l.trim()).join("\n"),
      "Join to one line": (s) => s.replace(/\s*\n\s*/g, " ").trim(), "Quote as Markdown": (s) => s.split("\n").map((l) => "> " + l).join("\n"), "Slug": (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      "JSON prettify": (s) => { try { return JSON.stringify(JSON.parse(s), null, 2); } catch { toast("That isn’t valid JSON."); return s; } }, "JSON minify": (s) => { try { return JSON.stringify(JSON.parse(s)); } catch { toast("That isn’t valid JSON."); return s; } },
      "Base64 encode": (s) => { const bytes = new TextEncoder().encode(s); let bin = ""; for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]); return btoa(bin); }, "Base64 decode": (s) => { try { const bin = atob(s.trim()); const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); return new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch { toast("Not valid Base64."); return s; } },
      "URL encode": (s) => encodeURIComponent(s), "URL decode": (s) => { try { return decodeURIComponent(s); } catch { return s; } },
      "Reverse text": (s) => [...s].reverse().join(""), "Rot13": (s) => s.replace(/[a-z]/gi, (ch) => String.fromCharCode((ch <= "Z" ? 90 : 122) >= (ch = ch.charCodeAt(0) + 13) ? ch : ch - 26)),
    };
    const m = modal({ title: "Text toolbox", wide: true, body: `<textarea class="field" id="tb-t" rows="8" style="width:100%;font-family:ui-monospace,monospace" placeholder="Paste or type text. Selected page text is filled in for you.">${esc(seed)}</textarea><p class="muted" id="tb-c" style="margin:6px 0"></p><div style="display:flex;flex-wrap:wrap;gap:6px">${Object.keys(ops).map((k) => `<button class="btn" data-op="${esc(k)}">${esc(k)}</button>`).join("")}<button class="btn" data-op="~hash">SHA-256</button></div>`, actions: `<button class="btn" type="button" id="tb-cp">Copy result</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
    const ta = $("#tb-t", m.root), count = () => { const v = ta.value; $("#tb-c", m.root).textContent = `${plural((v.match(/\S+/g) || []).length, "word")} · ${plural(v.length, "character")} · ${plural(v ? v.split("\n").length : 0, "line")}`; }; count(); ta.oninput = count;
    m.root.addEventListener("click", async (e) => { const b = e.target.closest("[data-op]"); if (!b) return; if (b.dataset.op === "~hash") { const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ta.value)); ta.value = [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, "0")).join(""); } else ta.value = ops[b.dataset.op](ta.value); count(); });
    $("#tb-cp", m.root).onclick = () => copy(ta.value, "Result copied.");
  };

  // ---- unit converter ----
  const U = { km: ["len", 1000], m: ["len", 1], cm: ["len", .01], mm: ["len", .001], mi: ["len", 1609.344], yd: ["len", .9144], ft: ["len", .3048], in: ["len", .0254], kg: ["mass", 1], g: ["mass", .001], lb: ["mass", .45359237], oz: ["mass", .028349523], l: ["vol", 1], ml: ["vol", .001], gal: ["vol", 3.785411784], cup: ["vol", .2365882365], floz: ["vol", .0295735], "km/h": ["spd", 1], mph: ["spd", 1.609344], "m/s": ["spd", 3.6], kn: ["spd", 1.852], B: ["data", 1], KB: ["data", 1e3], MB: ["data", 1e6], GB: ["data", 1e9], TB: ["data", 1e12] };
  const convert = () => {
    const s = sel(), mm = s.match(/(-?[\d.,]+)\s*(°?[CFK]|[a-zA-Z/]+)/);
    const m = modal({ title: "Unit converter", body: `<div style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" id="uc-v" type="number" step="any" style="width:130px" value="${mm ? parseFloat(mm[1].replace(/,/g, "")) : 1}"><select class="field" id="uc-u">${[...Object.keys(U), "°C", "°F", "K"].map((k) => `<option ${mm && mm[2] === k ? "selected" : ""}>${k}</option>`).join("")}</select></div><div id="uc-o" style="margin-top:12px"></div>`, actions: `<button class="btn btn-accent" type="button" data-close>Done</button>` });
    const draw = () => {
      const v = parseFloat($("#uc-v", m.root).value), u = $("#uc-u", m.root).value; let rows = [];
      if (["°C", "°F", "K"].includes(u)) { const c0 = u === "°C" ? v : u === "°F" ? (v - 32) * 5 / 9 : v - 273.15; rows = [["°C", c0], ["°F", c0 * 9 / 5 + 32], ["K", c0 + 273.15]]; }
      else { const [kind, f] = U[u]; rows = Object.entries(U).filter(([k, x]) => x[0] === kind && k !== u).map(([k, x]) => [k, v * f / x[1]]); }
      $("#uc-o", m.root).innerHTML = isNaN(v) ? "" : rows.map(([k, x]) => `<div class="kb-li" style="display:flex;justify-content:space-between"><span>${esc(String(+x.toPrecision(7)))} ${esc(k)}</span><button class="btn" data-c="${esc(String(+x.toPrecision(7)))}">Copy</button></div>`).join("");
    };
    m.root.addEventListener("input", draw); m.root.addEventListener("change", draw); m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (b) copy(b.dataset.c); }); draw();
  };

  // ---- snippets ----
  const snippets = async () => {
    let list = (await kvGet("webSnippets", [])) || [];
    const m = modal({ title: "Snippets", wide: true, body: `<p class="muted">Text you paste a lot: addresses, signatures, replies. Click one to copy it.</p><div id="sn-l"></div><div style="display:flex;gap:6px;margin-top:10px"><input class="field" id="sn-n" placeholder="Name" style="width:30%"><input class="field" id="sn-b" placeholder="Text to keep" style="flex:1"><button class="btn btn-accent" id="sn-a">Add</button></div>`, actions: `<button class="btn" type="button" data-close>Done</button>` });
    const draw = () => { $("#sn-l", m.root).innerHTML = list.length ? list.map((x, i) => `<div class="kb-li" style="display:flex;gap:8px;align-items:center"><button class="btn" data-use="${i}" style="flex:1;text-align:left"><b>${esc(x.n)}</b> <small class="muted">${esc(x.b.slice(0, 60))}</small></button><button class="icon-btn" data-del="${i}" aria-label="Delete">${icon("x")}</button></div>`).join("") : `<p class="muted">No snippets yet.</p>`; };
    m.root.addEventListener("click", async (e) => { const u = e.target.closest("[data-use]"), d = e.target.closest("[data-del]"); if (u) copy(list[+u.dataset.use].b, "Snippet copied."); if (d) { list.splice(+d.dataset.del, 1); await kvSet("webSnippets", list); draw(); } });
    $("#sn-a", m.root).onclick = async () => { const n = $("#sn-n", m.root).value.trim(), b = $("#sn-b", m.root).value; if (!n || !b) return; list.push({ n, b }); await kvSet("webSnippets", list); $("#sn-n", m.root).value = $("#sn-b", m.root).value = ""; draw(); };
    $("#sn-b", m.root).value = sel().slice(0, 500); draw();
  };

  // ---- bookmark tidy ----
  const tidyMarks = async () => {
    const m = (await kvGet("webBookmarks", [])) || [], seen = new Set(), keep = [];
    for (const b of m) { const k = (b.url || "").replace(/#.*$/, "").replace(/\/$/, "").replace(/^https?:\/\/(www\.)?/, ""); if (!k || seen.has(k)) continue; seen.add(k); keep.push(b); }
    const gone = m.length - keep.length; if (!gone) return toast("No duplicate bookmarks.");
    await kvSet("webBookmarks", keep); toast(`Removed ${plural(gone, "duplicate bookmark")}.`);
  };

  // ---- shortcut cheat sheet ----
  const keys = () => modal({ title: "Keyboard shortcuts", wide: true, body: `<table class="kb-keys" style="width:100%;border-collapse:collapse">${[
    ["⌘/Ctrl L", "Focus the address bar"], ["⌘/Ctrl T", "New tab"], ["⌘/Ctrl ⇧ T", "Reopen closed tab"], ["⌘/Ctrl F", "Find on page"], ["⌘/Ctrl ⇧ F", "Search this site"], ["⌘/Ctrl ⇧ P", "Run a command"], ["⌘/Ctrl ⇧ A", "All tabs"],
    ["Alt 1–9", "Jump to tab"], ["Alt ← / →", "Back / forward"], ["F", "Link hints (⇧F opens in new tab)"], ["S", "Read later"], ["O", "Page outline"], ["J / K", "Scroll down / up"], ["G G", "Top of page"], ["⇧ G", "Bottom of page"], ["Esc", "Stop reading aloud"], ["/", "Find on page"], ["[ and ]", "Previous / next heading"], ["?", "This list"],
  ].map(([k, v]) => `<tr><td style="padding:5px 12px 5px 0;white-space:nowrap"><kbd>${esc(k)}</kbd></td><td>${esc(v)}</td></tr>`).join("")}</table>`, actions: `<button class="btn btn-accent" type="button" data-close>Done</button>` });

  try { const v = +localStorage.getItem("kitsune.nightLight"); if (v && !$("#kb-warm")) { const o = document.body.appendChild(Object.assign(document.createElement("div"), { id: "kb-warm" })); o.dataset.v = v; o.style.cssText = `position:fixed;inset:0;z-index:99999;pointer-events:none;background:rgba(255,140,30,${v / 220});mix-blend-mode:multiply`; } } catch {}

  return [
    { label: "Page colour filter (grayscale, sepia, contrast…)", icon: "sliders", run: filterDialog },
    { label: "Night light (blue-light filter)", icon: "moon", run: warm },
    { label: window.__kbRuler ? "Reading ruler: off" : "Reading ruler", icon: "type", run: ruler },
    { label: "Easy-reading spacing (on/off)", icon: "type", run: easy },
    { label: "Text only: hide pictures and video (on/off)", icon: "expand", run: textOnly },
    { label: "Emphasise links (on/off)", icon: "link", run: links },
    { label: "Mark my place on this page", icon: "bookmark", run: markPlace },
    { label: "Go to my marked place", icon: "back", run: goPlace },
    { label: "All marked places…", icon: "list", run: allPlaces },
    { label: window.__kbRefresh ? "Stop auto-refresh" : "Auto-refresh this page…", icon: "clock", run: refresh },
    { label: "Text toolbox (case, sort, JSON, Base64, hash…)", icon: "edit", run: toolbox },
    { label: "Unit converter", icon: "sliders", run: convert },
    { label: "Snippets (text you paste often)…", icon: "edit", run: snippets },
    { label: "Remove duplicate bookmarks", icon: "x", run: tidyMarks },
    { label: "Keyboard shortcuts", icon: "list", run: keys },
  ];
}

return { items };
})();

// --- webplus3.js (WP3) ---
export const WP3 = (() => {
// Kitsune Browser, v100: tab switcher, search across tabs, bookmark tags, quick summary without AI,
// accessibility check, date and time tools, password generator, contrast checker, stopwatch, history by day.

const copy = (t, m) => navigator.clipboard?.writeText(t).then(() => toast(m || "Copied."), () => toast("Couldn’t copy."));
const STOP = new Set("the a an and or but of to in on at for with as by is are was were be been it its this that these those from not no so if then than which who what when where how i you he she we they them his her our your their my me us do does did have has had will would can could should may might also just more most very into out up about over after before".split(" "));
const textOf = (t) => ((t.doc || t.data?.doc)?.body?.textContent || "").replace(/\s+/g, " ").trim();

function items(c) {
  const { T, root, host, B, go, showTab } = c;
  const needPage = () => { const r = root(); if (!r || !T().url) { toast("Open a page first."); return null; } return r; };

  // ---- tab switcher ----
  const switcher = () => {
    const m = modal({ title: "Switch tab", body: `<input class="field" id="sw-q" placeholder="Type a title or site…" autofocus><div class="kb-list" id="sw-l" style="margin-top:10px"></div>` });
    let sel = 0;
    const rank = () => { const q = $("#sw-q", m.root).value.toLowerCase().split(/\s+/).filter(Boolean); return B.tabs.map((t, i) => ({ t, i })).filter(({ t }) => t.url).filter(({ t }) => q.every((w) => (t.title + " " + t.url).toLowerCase().includes(w))); };
    const draw = () => { const r = rank(); sel = Math.min(sel, Math.max(0, r.length - 1)); $("#sw-l", m.root).innerHTML = r.length ? r.map(({ t, i }, k) => `<button type="button" class="kb-li ${k === sel ? "on" : ""}" data-i="${i}"><b>${esc(t.title || host(t.url))}</b>${i === B.active ? " · current" : ""}<br><small class="muted">${esc(host(t.url))}</small></button>`).join("") : `<p class="muted">No open pages match.</p>`; };
    const pick = (i) => { m.close(); B.active = i; showTab(); };
    $("#sw-q", m.root).oninput = () => { sel = 0; draw(); };
    $("#sw-q", m.root).addEventListener("keydown", (e) => { const r = rank(); if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(sel + 1, r.length - 1); draw(); } if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(sel - 1, 0); draw(); } if (e.key === "Enter" && r[sel]) pick(r[sel].i); });
    m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) pick(+b.dataset.i); });
    draw(); setTimeout(() => $("#sw-q", m.root)?.focus(), 30);
  };

  // ---- search all open tabs ----
  const searchTabs = () => {
    const m = modal({ title: "Search all open tabs", wide: true, body: `<input class="field" id="st-q" placeholder="Find a word in any open page…" autofocus><div class="kb-list" id="st-l" style="margin-top:10px"></div>` });
    const run = () => {
      const q = $("#st-q", m.root).value.trim().toLowerCase(); if (q.length < 2) return ($("#st-l", m.root).innerHTML = "");
      const hits = B.tabs.map((t, i) => { const tx = textOf(t), at = tx.toLowerCase().indexOf(q); if (at < 0) return null; const n = tx.toLowerCase().split(q).length - 1; return { t, i, n, snip: tx.slice(Math.max(0, at - 50), at + 90) }; }).filter(Boolean);
      $("#st-l", m.root).innerHTML = hits.length ? hits.map(({ t, i, n, snip }) => `<button type="button" class="kb-li" data-i="${i}"><b>${esc(t.title || host(t.url))}</b> · ${plural(n, "match", "matches")}<br><small class="muted">…${esc(snip)}…</small></button>`).join("") : `<p class="muted">Not found in any open page.</p>`;
    };
    $("#st-q", m.root).oninput = run;
    m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) { m.close(); B.active = +b.dataset.i; showTab(); } });
  };

  // ---- tags ----
  const tagsAll = async () => (await kvGet("webTags", {})) || {};
  const tagKey = () => (T().url || "").replace(/#.*$/, "");
  const tagPage = async () => {
    const t = T(); if (!t.url) return toast("Open a page first.");
    const all = await tagsAll(), cur = all[tagKey()]?.tags || [];
    const m = modal({ title: "Tag this page", body: `<p class="muted">Separate tags with commas.</p><input class="field" id="tg-q" value="${esc(cur.join(", "))}" placeholder="e.g. recipes, to-read, work" autofocus>`, actions: `<button class="btn btn-accent" type="button" id="tg-ok">Save tags</button>` });
    $("#tg-ok", m.root).onclick = async () => { const tags = [...new Set($("#tg-q", m.root).value.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean))].slice(0, 12); if (tags.length) all[tagKey()] = { tags, title: t.title, t: Date.now() }; else delete all[tagKey()]; await kvSet("webTags", all); m.close(); toast(tags.length ? `Tagged: ${tags.join(", ")}` : "Tags removed."); };
    $("#tg-q", m.root).addEventListener("keydown", (e) => { if (e.key === "Enter") $("#tg-ok", m.root).click(); });
  };
  const browseTags = async () => {
    const all = await tagsAll(), counts = {}; Object.values(all).forEach((v) => v.tags.forEach((g) => (counts[g] = (counts[g] || 0) + 1)));
    const names = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    if (!names.length) return toast("Nothing tagged yet. Use “Tag this page”.");
    const m = modal({ title: "Tagged pages", wide: true, body: `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">${names.map((n) => `<button class="btn" data-tag="${esc(n)}">${esc(n)} <small>${counts[n]}</small></button>`).join("")}</div><div class="kb-list" id="tg-l"></div>` });
    const show = (tag) => { $("#tg-l", m.root).innerHTML = Object.entries(all).filter(([, v]) => v.tags.includes(tag)).sort((a, b) => b[1].t - a[1].t).map(([u, v]) => `<button type="button" class="kb-li" data-u="${esc(u)}"><b>${esc(v.title || u)}</b><br><small class="muted">${esc(v.tags.join(", "))} · ${esc(host(u))}</small></button>`).join(""); };
    show(names[0]);
    m.root.addEventListener("click", (e) => { const t = e.target.closest("[data-tag]"), u = e.target.closest("[data-u]"); if (t) show(t.dataset.tag); if (u) { m.close(); go(u.dataset.u); } });
  };

  // ---- quick summary (no AI) ----
  const summary = () => {
    const r = needPage(); if (!r) return;
    const text = (r.innerText || r.textContent || "").replace(/\s+/g, " ");
    const sents = (text.match(/[^.!?]+[.!?]+/g) || []).map((s) => s.trim()).filter((s) => s.length > 40 && s.length < 320);
    if (sents.length < 4) return toast("Not enough text to summarise.");
    const freq = new Map(); (text.toLowerCase().match(/[a-z’']{4,}/g) || []).forEach((w) => { if (!STOP.has(w)) freq.set(w, (freq.get(w) || 0) + 1); });
    const score = sents.map((s, i) => { const ws = s.toLowerCase().match(/[a-z’']{4,}/g) || []; return { s, i, v: ws.reduce((a, w) => a + (freq.get(w) || 0), 0) / Math.sqrt(ws.length + 1) + (i < 3 ? 2 : 0) }; });
    const top = score.sort((a, b) => b.v - a.v).slice(0, 5).sort((a, b) => a.i - b.i);
    const body = top.map((x) => `- ${x.s}`).join("\n");
    const m = modal({ title: "Quick summary (no AI, on your device)", wide: true, body: `<ul style="padding-left:18px">${top.map((x) => `<li style="margin:8px 0">${esc(x.s)}</li>`).join("")}</ul>`, actions: `<button class="btn" type="button" id="qs-c">Copy</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
    $("#qs-c", m.root).onclick = () => copy(body, "Summary copied.");
  };

  // ---- accessibility check ----
  const a11y = () => {
    const r = needPage(); if (!r) return;
    const issues = [], q = (s) => [...r.querySelectorAll(s)];
    const noAlt = q("img:not([alt])").length, emptyBtn = q("button, a[href]").filter((x) => !x.textContent.trim() && !x.getAttribute("aria-label") && !x.querySelector("img[alt]:not([alt=''])")).length;
    const vague = q("a[href]").filter((x) => /^(click here|here|read more|more|link)$/i.test(x.textContent.trim())).length;
    const hs = q("h1,h2,h3,h4,h5,h6").map((h) => +h.tagName[1]); let skips = 0; hs.forEach((h, i) => { if (i && h - hs[i - 1] > 1) skips++; });
    const h1 = hs.filter((x) => x === 1).length, noLabel = q("input:not([type=hidden]):not([type=submit]):not([type=button]), textarea, select").filter((x) => !x.getAttribute("aria-label") && !x.id && !x.closest("label")).length;
    const tiny = q("[style*='font-size']").filter((x) => parseFloat(x.style.fontSize) > 0 && parseFloat(x.style.fontSize) < 11).length;
    const rows = [["Pictures with no alt text", noAlt], ["Buttons or links with no name", emptyBtn], ["Vague link text (“click here”)", vague], ["Skipped heading levels", skips], ["Headings of level 1 (should be 1)", h1 === 1 ? 0 : Math.max(1, h1) , h1], ["Form fields with no label", noLabel], ["Text smaller than 11px", tiny]];
    const bad = rows.filter((x) => x[1]).length;
    modal({ title: "Accessibility check", body: `<p><b>${bad ? plural(bad, "kind of issue") + " found" : "No obvious issues found"}</b>. This is a quick check, not a full audit.</p><div class="kb-list">${rows.map(([n, v, raw]) => `<div class="kb-li" style="display:flex;justify-content:space-between"><span>${n}</span><b style="color:${v ? "#c0392b" : "#2e8b57"}">${n.startsWith("Headings of level 1") ? raw : v}</b></div>`).join("")}</div>`, actions: `<button class="btn btn-accent" type="button" data-close>Done</button>` });
  };

  // ---- date and time tools ----
  const dates = () => {
    const now = new Date(), iso = (d) => d.toISOString().slice(0, 10);
    const m = modal({ title: "Date and time tools", wide: true, body: `
      <h3 class="h3">Unix time</h3><div style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" id="dt-e" placeholder="seconds or ms since 1970" value="${Math.floor(now / 1000)}" style="width:210px"><span id="dt-eo" class="muted" style="align-self:center"></span></div>
      <h3 class="h3" style="margin-top:14px">Days between two dates</h3><div style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" type="date" id="dt-a" value="${iso(now)}"><input class="field" type="date" id="dt-b" value="${iso(new Date(+now + 30 * 864e5))}"><span id="dt-bo" class="muted" style="align-self:center"></span></div>
      <h3 class="h3" style="margin-top:14px">Add days to a date</h3><div style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" type="date" id="dt-c" value="${iso(now)}"><input class="field" type="number" id="dt-n" value="90" style="width:90px"><span id="dt-co" class="muted" style="align-self:center"></span></div>
      <h3 class="h3" style="margin-top:14px">Time in other places</h3><div id="dt-z"></div>`, actions: `<button class="btn btn-accent" type="button" data-close>Done</button>` });
    const f = (d, tz) => d.toLocaleString(undefined, { timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit", month: "short", day: "numeric" });
    const draw = () => {
      const e = parseFloat($("#dt-e", m.root).value), d = new Date(e > 1e11 ? e : e * 1000); $("#dt-eo", m.root).textContent = isNaN(d) ? "" : `${d.toISOString()} · ${d.toLocaleString()}`;
      const a = new Date($("#dt-a", m.root).value), b = new Date($("#dt-b", m.root).value); $("#dt-bo", m.root).textContent = isNaN(a) || isNaN(b) ? "" : `${plural(Math.round((b - a) / 864e5), "day")} (${(Math.abs(b - a) / 864e5 / 7).toFixed(1)} weeks)`;
      const c = new Date($("#dt-c", m.root).value); c.setDate(c.getDate() + +$("#dt-n", m.root).value); $("#dt-co", m.root).textContent = isNaN(c) ? "" : c.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    };
    $("#dt-z", m.root).innerHTML = ["UTC", "America/Los_Angeles", "America/New_York", "Europe/London", "Europe/Paris", "Asia/Kolkata", "Asia/Tokyo", "Australia/Sydney"].map((z) => `<div class="kb-li" style="display:flex;justify-content:space-between"><span>${z.replace("_", " ")}</span><b>${f(now, z)}</b></div>`).join("");
    m.root.addEventListener("input", draw); draw();
  };

  // ---- password generator ----
  const password = () => {
    const W = "amber anchor apple arrow aspen badge baker basil beach birch blaze bloom brave brook cabin candle cedar chalk cider cliff cloud clover coral crane creek crown daisy delta dune eagle ember fable falcon fern field flint forest frost garnet glade grove harbor hazel heron holly honey iris ivory jasper juniper kettle lantern lemon lilac linen lotus maple marble meadow mint moss nectar oak olive onyx otter pearl pepper pine plum quartz quill raven reef river robin sage salt sand shore silver sky slate spruce stone sunny thistle thorn tide tulip velvet violet willow winter wren yarrow zephyr".split(" ");
    const rnd = (n) => { const a = new Uint32Array(1); let x; do { crypto.getRandomValues(a); x = a[0]; } while (x >= 4294967296 - (4294967296 % n)); return x % n; };
    const gen = (kind, len) => { if (kind === "words") return Array.from({ length: len }, () => W[rnd(W.length)]).join("-") + "-" + rnd(100); const set = kind === "pin" ? "0123456789" : "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%^&*-_"; return Array.from({ length: len }, () => set[rnd(set.length)]).join(""); };
    const m = modal({ title: "Password generator", body: `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><select class="field" id="pw-k"><option value="words">Passphrase (words)</option><option value="chars">Random characters</option><option value="pin">PIN</option></select><input class="field" type="number" id="pw-n" value="4" min="3" max="64" style="width:80px"></div><div id="pw-o"></div><p class="muted" style="margin-top:8px">Made on your device with the browser’s secure random generator. Nothing is sent or saved.</p>`, actions: `<button class="btn" type="button" id="pw-g">New set</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
    const draw = () => { const k = $("#pw-k", m.root).value, n = +$("#pw-n", m.root).value || 4; $("#pw-o", m.root).innerHTML = Array.from({ length: 5 }, () => gen(k, n)).map((p) => `<div class="kb-li" style="display:flex;justify-content:space-between;gap:8px"><code style="word-break:break-all">${esc(p)}</code><button class="btn" data-c="${esc(p)}">Copy</button></div>`).join(""); };
    $("#pw-k", m.root).onchange = () => { $("#pw-n", m.root).value = { words: 4, chars: 16, pin: 6 }[$("#pw-k", m.root).value]; draw(); };
    $("#pw-n", m.root).oninput = draw; $("#pw-g", m.root).onclick = draw; m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (b) copy(b.dataset.c, "Copied. Paste it, then it’s gone from here."); }); draw();
  };

  // ---- contrast checker ----
  const contrast = () => {
    const lum = (h) => { const n = parseInt(h.replace("#", ""), 16), v = [n >> 16, (n >> 8) & 255, n & 255].map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    const m = modal({ title: "Colour contrast checker", body: `<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><label>Text <input type="color" id="cc-a" value="#333333"></label><label>Background <input type="color" id="cc-b" value="#ffffff"></label></div><div id="cc-s" style="margin:12px 0;padding:16px;border-radius:8px;font-size:18px">The quick brown fox jumps over the lazy dog.</div><div id="cc-o"></div>`, actions: `<button class="btn btn-accent" type="button" data-close>Done</button>` });
    const draw = () => { const a = $("#cc-a", m.root).value, b = $("#cc-b", m.root).value, l1 = lum(a), l2 = lum(b), r = (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05); $("#cc-s", m.root).style.cssText += `;color:${a};background:${b}`; const ok = (x) => (r >= x ? "Pass" : "Fail"); $("#cc-o", m.root).innerHTML = `<p><b style="font-size:22px">${r.toFixed(2)} : 1</b></p><p>Normal text (4.5): <b>${ok(4.5)}</b> · Large text (3): <b>${ok(3)}</b> · Extra strict (7): <b>${ok(7)}</b></p>`; };
    m.root.addEventListener("input", draw); draw();
  };

  // ---- stopwatch ----
  const stopwatch = () => {
    let t0 = 0, acc = 0, id = 0, laps = [];
    const m = modal({ title: "Stopwatch", body: `<div id="sw-t" style="font:600 40px ui-monospace,monospace;text-align:center;margin:10px 0">00:00.0</div><div id="sw-l" class="muted" style="text-align:center;min-height:40px"></div>`, actions: `<button class="btn" type="button" id="sw-lap">Lap</button><button class="btn" type="button" id="sw-r">Reset</button><button class="btn btn-accent" type="button" id="sw-s">Start</button>`, onClose: () => clearInterval(id) });
    const el = () => acc + (t0 ? Date.now() - t0 : 0), fmt = (ms) => { const s = ms / 1000; return `${String(Math.floor(s / 60)).padStart(2, "0")}:${(s % 60).toFixed(1).padStart(4, "0")}`; };
    const tick = () => { $("#sw-t", m.root).textContent = fmt(el()); };
    $("#sw-s", m.root).onclick = () => { if (t0) { acc += Date.now() - t0; t0 = 0; clearInterval(id); $("#sw-s", m.root).textContent = "Start"; } else { t0 = Date.now(); id = setInterval(tick, 100); $("#sw-s", m.root).textContent = "Stop"; } };
    $("#sw-lap", m.root).onclick = () => { laps.push(fmt(el())); $("#sw-l", m.root).innerHTML = laps.slice(-5).map((x, i) => `Lap ${laps.length - Math.min(5, laps.length) + i + 1}: ${x}`).join("<br>"); };
    $("#sw-r", m.root).onclick = () => { clearInterval(id); t0 = 0; acc = 0; laps = []; $("#sw-s", m.root).textContent = "Start"; $("#sw-l", m.root).textContent = ""; tick(); };
  };

  // ---- history by day / top sites ----
  const insights = async () => {
    const h = ((await kvGet("webHistory", [])) || []).filter((x) => x.t);
    if (!h.length) return toast("No history yet.");
    const day = (t) => new Date(t).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
    const byDay = new Map(); h.forEach((x) => { const k = day(x.t); (byDay.get(k) || byDay.set(k, []).get(k)).push(x); });
    const weekAgo = Date.now() - 7 * 864e5, sites = new Map(); h.filter((x) => x.t > weekAgo).forEach((x) => sites.set(host(x.url), (sites.get(host(x.url)) || 0) + 1));
    const top = [...sites].sort((a, b) => b[1] - a[1]).slice(0, 8), max = top[0]?.[1] || 1;
    const m = modal({ title: "Browsing insights", wide: true, body: `<h3 class="h3">Top sites this week</h3>${top.map(([s, n]) => `<div style="display:grid;grid-template-columns:150px 1fr 30px;gap:8px;align-items:center;margin:3px 0"><span>${esc(s)}</span><i style="display:block;height:8px;border-radius:4px;background:var(--accent,#c0392b);width:${Math.round((n / max) * 100)}%"></i><em style="font-style:normal">${n}</em></div>`).join("") || `<p class="muted">Nothing this week.</p>`}<h3 class="h3" style="margin-top:14px">By day</h3><input class="field" id="in-q" placeholder="Filter history…" style="margin-bottom:8px"><div id="in-l" style="max-height:44vh;overflow:auto"></div>`, actions: `<button class="btn btn-accent" type="button" data-close>Done</button>` });
    const draw = () => { const q = $("#in-q", m.root).value.toLowerCase(); $("#in-l", m.root).innerHTML = [...byDay].map(([d, xs]) => { const ys = xs.filter((x) => !q || (x.title + x.url).toLowerCase().includes(q)).slice(0, 40); return ys.length ? `<h4 style="margin:10px 0 4px">${d} <small class="muted">${plural(xs.length, "page")}</small></h4>${ys.map((x) => `<button type="button" class="kb-li" data-u="${esc(x.url)}">${esc(x.title || x.url)} <small class="muted">${esc(host(x.url))}</small></button>`).join("")}` : ""; }).join("") || `<p class="muted">No matches.</p>`; };
    $("#in-q", m.root).oninput = draw; m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-u]"); if (b) { m.close(); go(b.dataset.u); } }); draw();
  };

  return [
    { label: "Switch tab… (type to find)", icon: "grid", run: switcher },
    { label: "Search all open tabs…", icon: "search", run: searchTabs },
    { label: "Tag this page…", icon: "bookmark", run: tagPage },
    { label: "Browse tagged pages", icon: "list", run: browseTags },
    { label: "Quick summary (no AI)", icon: "spark", run: summary },
    { label: "Accessibility check", icon: "sliders", run: a11y },
    { label: "Date and time tools (Unix time, days between, time zones)", icon: "clock", run: dates },
    { label: "Password generator", icon: "plus", run: password },
    { label: "Colour contrast checker", icon: "highlight", run: contrast },
    { label: "Stopwatch", icon: "clock", run: stopwatch },
    { label: "Browsing insights (top sites, history by day)", icon: "list", run: insights },
  ];
}

return { items };
})();

// --- webplus4.js (WP4) ---
export const WP4 = (() => {
// Kitsune Browser, v101: compatibility. Rescue the text of pages that are empty without JavaScript (Next.js data,
// JSON-LD, Open Graph), a "try another way" dialog, layout repair, styles on/off, canonical/AMP links, and a
// page compatibility report.

const copy = (t, m) => navigator.clipboard?.writeText(t).then(() => toast(m || "Copied."), () => toast("Couldn’t copy."));
const stripTags = (h) => { const d = new DOMParser().parseFromString(String(h), "text/html"); d.querySelectorAll("script,style").forEach((n) => n.remove()); return (d.body.textContent || "").replace(/\s+/g, " ").trim(); };

// Collect readable things from the data a page ships for its own scripts.
function embeddedContent(html, url = "") {
  const out = { title: "", description: "", image: "", author: "", date: "", blocks: [], lists: [], kind: "" };
  const doc = new DOMParser().parseFromString(html || "", "text/html");
  const meta = (n) => doc.querySelector(`meta[property="${n}"],meta[name="${n}"]`)?.getAttribute("content") || "";
  out.title = meta("og:title") || meta("twitter:title") || doc.title || ""; out.description = meta("og:description") || meta("description") || meta("twitter:description") || "";
  out.image = meta("og:image") || meta("twitter:image") || ""; out.author = meta("author") || meta("article:author") || ""; out.date = meta("article:published_time") || "";
  const walk = (v, depth = 0, key = "") => {
    if (depth > 12 || v == null) return;
    if (typeof v === "string") {
      const s = /<\w+[^>]*>/.test(v) ? stripTags(v) : v.trim();
      if (s.length > 90 && /\s/.test(s) && !/^https?:\/\//.test(s) && !/^[\w+/=-]{80,}$/.test(s) && !/[{};]\s*\w+:\s*[\w"']/.test(s.slice(0, 200))) out.blocks.push(s);
      return;
    }
    if (Array.isArray(v)) { v.slice(0, 400).forEach((x) => walk(x, depth + 1, key)); return; }
    if (typeof v === "object") {
      if (/^(Article|NewsArticle|BlogPosting|Recipe|Product|Book|Event|Movie|WebPage|VideoObject)$/.test([].concat(v["@type"] || "").join("|")) || v["@type"]) {
        const t = [].concat(v["@type"] || "")[0]; if (t && !out.kind) out.kind = t;
        if (v.headline || v.name) out.lists.push(["Title", String(v.headline || v.name)]);
        if (v.author) out.author = out.author || [].concat(v.author).map((a) => a?.name || a).join(", ");
        if (v.datePublished) out.date = out.date || v.datePublished;
        if (Array.isArray(v.recipeIngredient)) out.lists.push(["Ingredients", v.recipeIngredient.map(String)]);
        if (Array.isArray(v.recipeInstructions)) out.lists.push(["Method", v.recipeInstructions.map((s) => (typeof s === "string" ? s : s.text || s.name || "")).filter(Boolean)]);
        if (v.offers) { const o = [].concat(v.offers)[0] || {}; if (o.price) out.lists.push(["Price", `${o.priceCurrency || ""} ${o.price}`.trim()]); }
        if (v.aggregateRating) out.lists.push(["Rating", `${v.aggregateRating.ratingValue} (${v.aggregateRating.reviewCount || v.aggregateRating.ratingCount || "?"} reviews)`]);
        if (Array.isArray(v.itemListElement)) out.lists.push(["Items", v.itemListElement.map((x) => x?.name || x?.item?.name || x?.url || "").filter(Boolean).slice(0, 60)]);
      }
      for (const k of Object.keys(v)) { if (/^(@context|image|thumbnail|url|id|slug|css|style|className|class|src|href|path|__N_SSG|buildId|assetPrefix)$/.test(k)) continue; walk(v[k], depth + 1, k); }
    }
  };
  const tryJson = (s) => { try { return JSON.parse(s); } catch { return null; } };
  doc.querySelectorAll('script[type="application/ld+json"]').forEach((s) => walk(tryJson(s.textContent)));
  const nx = doc.querySelector("script#__NEXT_DATA__"); if (nx) { walk(tryJson(nx.textContent)); }
  doc.querySelectorAll('script[type="application/json"]').forEach((s) => { if (s.id !== "__NEXT_DATA__") walk(tryJson(s.textContent)); });
  const nuxt = html.match(/window\.__NUXT__\s*=\s*(\{[\s\S]*?\})\s*;?\s*<\/script>/); if (nuxt) walk(tryJson(nuxt[1]));
  const init = html.match(/window\.__(?:INITIAL_STATE|PRELOADED_STATE|APOLLO_STATE)__\s*=\s*(\{[\s\S]*?\})\s*;?\s*<\/script>/); if (init) walk(tryJson(init[1]));
  out.blocks = [...new Set(out.blocks)].filter((b) => b.length < 6000).slice(0, 60);
  return out;
}

function items(c) {
  const { T, root, host, go, setMode, paint, B } = c;
  const needPage = () => { if (!T().url) { toast("Open a page first."); return false; } return true; };

  const rescue = () => {
    const t = T(); if (!needPage()) return; const html = t.data?.html; if (!html) return toast("Nothing loaded to read.");
    const e = embeddedContent(html, t.url);
    if (!e.blocks.length && !e.lists.length && !e.description) return toast("This page has no readable data inside it. Try Live mode.");
    const lists = e.lists.filter(([, v]) => v && (!Array.isArray(v) || v.length));
    const md = [`# ${e.title || host(t.url)}`, e.author && `By ${e.author}`, e.date && e.date.slice(0, 10), e.description, ...lists.map(([k, v]) => (Array.isArray(v) ? `\n## ${k}\n${v.map((x) => `- ${x}`).join("\n")}` : `${k}: ${v}`)), ...e.blocks.map((b) => `\n${b}`)].filter(Boolean).join("\n");
    const m = modal({ title: "Text found inside this page", wide: true, body: `<p class="muted">The page builds itself with JavaScript, so this is what it shipped inside its own data.</p>${e.image ? `<img src="${esc(e.image)}" alt="" style="max-width:100%;max-height:200px;border-radius:8px;margin-bottom:8px">` : ""}<h3 class="h3">${esc(e.title || host(t.url))}</h3>${e.author || e.date ? `<p class="muted">${esc([e.author, e.date.slice(0, 10)].filter(Boolean).join(" · "))}</p>` : ""}${e.description ? `<p><em>${esc(e.description)}</em></p>` : ""}${lists.map(([k, v]) => Array.isArray(v) ? `<h4>${esc(k)}</h4><ul style="padding-left:18px">${v.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p><b>${esc(k)}:</b> ${esc(v)}</p>`).join("")}${e.blocks.map((b) => `<p>${esc(b)}</p>`).join("")}`, actions: `<button class="btn" type="button" id="rs-l">Run it live</button><button class="btn" type="button" id="rs-c">Copy as Markdown</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
    $("#rs-c", m.root).onclick = () => copy(md, "Copied.");
    $("#rs-l", m.root).onclick = () => { m.close(); setMode("live"); };
  };

  const another = () => {
    const t = T(); if (!needPage()) return;
    const enc = encodeURIComponent(t.url), opts = [
      ["Run it live (its JavaScript, in a sealed sandbox)", () => setMode("live")],
      ["Reader view", () => setMode("reader")],
      ["Text found inside the page", rescue],
      ["Latest saved copy (Wayback Machine)", () => go("https://web.archive.org/web/2/" + t.url)],
      ["archive.today copy", () => go("https://archive.ph/newest/" + t.url)],
      ["Try with www. toggled", () => { try { const u = new URL(t.url); u.hostname = u.hostname.startsWith("www.") ? u.hostname.slice(4) : "www." + u.hostname; go(u.href); } catch {} }],
      ["Try http instead of https", () => go(t.url.replace(/^https:/, "http:"))],
      ["Try https instead of http", () => go(t.url.replace(/^http:/, "https:"))],
      ["Drop the query string and # part", () => { try { const u = new URL(t.url); u.search = ""; u.hash = ""; go(u.href); } catch {} }],
      ["Go up one folder", () => { try { const u = new URL(t.url); u.pathname = u.pathname.replace(/\/[^/]*\/?$/, "/"); u.search = ""; go(u.href); } catch {} }],
    ];
    const m = modal({ title: "Page not working? Try another way", body: `<div class="kb-list">${opts.map(([l], i) => `<button type="button" class="kb-li" data-o="${i}">${esc(l)}</button>`).join("")}</div>` });
    m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-o]"); if (b) { m.close(); opts[+b.dataset.o][1](); } });
  };

  const style = (id, css) => { const r = root(); if (!r) return false; const old = r.querySelector(`#${id}`); if (old) { old.remove(); return false; } const s = document.createElement("style"); s.id = id; s.textContent = css; r.prepend(s); return true; };
  const fixLayout = () => {
    if (!needPage()) return;
    const on = style("kb-fixlayout", `*{max-width:100%!important;box-sizing:border-box!important;min-width:0!important}img,video,canvas,svg{height:auto!important}table{display:block!important;overflow-x:auto!important}pre,code{white-space:pre-wrap!important;word-break:break-word}.kb-body,.kb-html{overflow-x:hidden!important}*{position:static!important}[style*="width:"]{width:auto!important}`);
    toast(on ? "Layout repaired: everything now fits the screen." : "Layout repair off.");
  };
  const plain = () => {
    if (!needPage()) return; const r = root(); const host_ = r?.getRootNode?.(); const styles = host_ && host_.querySelectorAll ? [...host_.querySelectorAll("style:not(#kb-fixlayout):not(#kb-easy):not(#kb-textonly):not(#kb-linkem)")] : [];
    if (!styles.length) return toast("This page has no styles to turn off.");
    const off = styles[0].media !== "not all"; styles.forEach((s) => { s.media = off ? "not all" : ""; }); toast(off ? "Site styles off: plain HTML." : "Site styles back on.");
  };

  const canonical = () => {
    const t = T(); if (!needPage()) return; const d = t.data?.html ? new DOMParser().parseFromString(t.data.html, "text/html") : null;
    const can = d?.querySelector?.('link[rel="canonical"]')?.getAttribute("href"), amp = d?.querySelector?.('link[rel="amphtml"]')?.getAttribute("href"), alt = d?.querySelector?.('link[rel="alternate"][hreflang]');
    const abs = (u) => { try { return new URL(u, t.url).href; } catch { return ""; } };
    const rows = [can && ["Canonical address", abs(can)], amp && ["AMP version", abs(amp)], ...[...(d?.querySelectorAll?.('link[rel="alternate"][hreflang]') || [])].slice(0, 12).map((l) => [`Language: ${l.getAttribute("hreflang")}`, abs(l.getAttribute("href"))])].filter(Boolean);
    if (!rows.length) return toast("This page doesn’t list other addresses.");
    const m = modal({ title: "Other addresses for this page", wide: true, body: `<div class="kb-list">${rows.map(([k, u]) => `<button type="button" class="kb-li" data-u="${esc(u)}"><b>${esc(k)}</b><br><small class="muted">${esc(u)}</small></button>`).join("")}</div>` });
    m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-u]"); if (b) { m.close(); go(b.dataset.u); } });
  };

  const report = () => {
    const t = T(); if (!needPage()) return; const html = t.data?.html || "", n = (re) => (html.match(re) || []).length;
    const text = (root()?.innerText || "").replace(/\s+/g, " ").trim();
    const rows = [
      ["Scripts the page wanted to run", n(/<script\b/gi)], ["Frames", n(/<iframe\b/gi)], ["Forms", n(/<form\b/gi)], ["Videos", n(/<video\b/gi)], ["Canvas drawings", n(/<canvas\b/gi)], ["Web components", n(/<[a-z]+-[a-z-]+[\s>]/gi)],
      ["Single-page app", /id="__next"|id="root"|id="app"|ng-app|data-reactroot|__NUXT__/i.test(html) ? "Yes" : "No"], ["Embedded data (Next.js, JSON-LD)", /__NEXT_DATA__|ld\+json/i.test(html) ? "Yes" : "No"],
      ["Text visible now", `${plural(text.split(" ").filter(Boolean).length, "word")}`], ["Mode", t.mode],
    ];
    const spa = rows[6][1] === "Yes" && text.length < 400;
    modal({ title: "Page compatibility report", body: `<div class="kb-list">${rows.map(([k, v]) => `<div class="kb-li" style="display:flex;justify-content:space-between"><span>${k}</span><b>${esc(String(v))}</b></div>`).join("")}</div><p style="margin-top:10px">${spa ? "<b>This looks like an app that draws itself.</b> Try “Run it live” or “Text found inside the page”." : "Looks fine in this mode."}</p>`, actions: `<button class="btn" type="button" id="cr-a">Try another way…</button><button class="btn btn-accent" type="button" data-close>Done</button>` }).root.querySelector("#cr-a").onclick = () => { document.querySelector(".modal [data-close]")?.click(); another(); };
  };

  return [
    { label: "Page not working? Try another way…", icon: "globe", run: another },
    { label: "Show text found inside this page (JS-only pages)", icon: "list", run: rescue },
    { label: "Repair layout (fit to screen)", icon: "sliders", run: fixLayout },
    { label: "Site styles on/off (plain HTML)", icon: "type", run: plain },
    { label: "Other addresses: canonical, AMP, languages", icon: "link", run: canonical },
    { label: "Page compatibility report", icon: "list", run: report },
  ];
}

return { embeddedContent, items };
})();

// --- webplus5.js (WP5) ---
export const WP5 = (() => {
// Kitsune Browser, v102: start page shortcuts you control, backup and restore, clear recent history, tab moves.

const hueOf = (s) => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
const customDial = async () => { const d = await kvGet("webDial", null); return Array.isArray(d) && d.length ? d : null; };
const KEYS = ["webBookmarks", "webHistory", "webTags", "webSnippets", "webScratch", "webPlaces", "webClips", "webEngines", "webDial"];
const LS = ["kitsune.webEngine", "kitsune.siteZoom", "kitsune.siteStyles", "kitsune.shieldOff", "kitsune.cookieSites", "kitsune.webDarkSites", "kitsune.webLive", "kitsune.readerLook"];

function items(c) {
  const { T, host, B, go, showTab, newTab, persistTabs, defaults, refreshStart } = c;

  const pinHere = async () => {
    const t = T(); if (!t.url) return toast("Open a page first.");
    const cur = (await customDial()) || defaults.map((x) => [...x]);
    if (cur.some(([, u]) => u === t.url)) return toast("It’s already on your start page.");
    cur.push([(t.title || host(t.url)).slice(0, 28), t.url, hueOf(host(t.url))]); await kvSet("webDial", cur); toast("Added to your start page.");
  };

  const editDial = async () => {
    let list = (await customDial()) || defaults.map((x) => [...x]);
    const m = modal({ title: "Start page shortcuts", wide: true, body: `<div id="ed-l"></div><div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap"><input class="field" id="ed-n" placeholder="Name" style="width:28%"><input class="field" id="ed-u" placeholder="https://…" style="flex:1"><button class="btn btn-accent" id="ed-a">Add</button></div>`, actions: `<button class="btn" type="button" id="ed-r">Reset to default</button><button class="btn btn-accent" type="button" data-close>Done</button>`, onClose: () => refreshStart?.() });
    const save = () => kvSet("webDial", list);
    const draw = () => { $("#ed-l", m.root).innerHTML = list.length ? list.map(([n, u], i) => `<div class="kb-li" style="display:flex;gap:6px;align-items:center"><span style="flex:1;overflow:hidden;text-overflow:ellipsis"><b>${esc(n)}</b> <small class="muted">${esc(host(u))}</small></span><button class="btn" data-up="${i}" ${i ? "" : "disabled"}>↑</button><button class="btn" data-dn="${i}" ${i < list.length - 1 ? "" : "disabled"}>↓</button><button class="btn" data-rm="${i}">Remove</button></div>`).join("") : `<p class="muted">No shortcuts. Add one below.</p>`; };
    m.root.addEventListener("click", async (e) => { const g = (k) => e.target.closest(`[data-${k}]`); const u = g("up"), d = g("dn"), r = g("rm"); if (u) { const i = +u.dataset.up; [list[i - 1], list[i]] = [list[i], list[i - 1]]; } else if (d) { const i = +d.dataset.dn; [list[i + 1], list[i]] = [list[i], list[i + 1]]; } else if (r) list.splice(+r.dataset.rm, 1); else return; await save(); draw(); });
    $("#ed-a", m.root).onclick = async () => { let u = $("#ed-u", m.root).value.trim(), n = $("#ed-n", m.root).value.trim(); if (!u) return; if (!/^https?:\/\//i.test(u)) u = "https://" + u; try { new URL(u); } catch { return toast("That isn’t a web address."); } list.push([n || host(u), u, hueOf(host(u))]); $("#ed-u", m.root).value = $("#ed-n", m.root).value = ""; await save(); draw(); };
    $("#ed-r", m.root).onclick = async () => { await kvSet("webDial", null); list = defaults.map((x) => [...x]); draw(); toast("Back to the default shortcuts."); };
    draw();
  };

  const backup = async () => {
    const data = { kitsuneBrowserBackup: 1, saved: new Date().toISOString(), kv: {}, ls: {} };
    for (const k of KEYS) { const v = await kvGet(k, null); if (v != null && !(Array.isArray(v) && !v.length)) data.kv[k] = v; }
    for (const k of LS) { try { const v = localStorage.getItem(k); if (v != null) data.ls[k] = v; } catch {} }
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" })); a.download = `kitsune-browser-backup-${data.saved.slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast(`Backed up ${plural(Object.keys(data.kv).length, "kind of data", "kinds of data")}. Cookies are not included.`);
  };
  const restore = () => {
    const i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json";
    i.onchange = async () => {
      const f = i.files[0]; if (!f) return; let d; try { d = JSON.parse(await f.text()); } catch { return toast("That file isn’t a Kitsune backup."); }
      if (!d?.kitsuneBrowserBackup) return toast("That file isn’t a Kitsune backup.");
      const m = modal({ title: "Restore browser data?", body: `<p>This replaces your current ${plural(Object.keys(d.kv || {}).length, "kind of data", "kinds of data")} (bookmarks, history, tags and so on) with the backup from ${esc((d.saved || "").slice(0, 10))}.</p>`, actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" type="button" id="rs-go">Restore</button>` });
      $("#rs-go", m.root).onclick = async () => { for (const [k, v] of Object.entries(d.kv || {})) if (KEYS.includes(k)) await kvSet(k, v); for (const [k, v] of Object.entries(d.ls || {})) if (LS.includes(k)) { try { localStorage.setItem(k, v); } catch {} } m.close(); toast("Restored."); };
    };
    i.click();
  };

  const clearRecent = () => {
    const m = modal({ title: "Clear recent history", body: `<div class="kb-list">${[["Last hour", 3600e3], ["Last 24 hours", 864e5], ["Last 7 days", 7 * 864e5], ["Everything", Infinity]].map(([l, ms]) => `<button type="button" class="kb-li" data-ms="${ms}">${l}</button>`).join("")}</div><p class="muted">Bookmarks are not touched.</p>` });
    m.root.addEventListener("click", async (e) => { const b = e.target.closest("[data-ms]"); if (!b) return; const ms = +b.dataset.ms, h = (await kvGet("webHistory", [])) || [], keep = ms === Infinity ? [] : h.filter((x) => !x.t || x.t < Date.now() - ms); await kvSet("webHistory", keep); m.close(); toast(`Cleared ${plural(h.length - keep.length, "page")} from history.`); });
  };

  const dupTab = () => { const t = T(); if (!t.url) return toast("Open a page first."); const n = newTab(t.url); B.tabs.splice(B.active + 1, 0, n); B.active++; persistTabs(); showTab(); };
  const move = (d) => () => { const i = B.active, j = i + d; if (j < 0 || j >= B.tabs.length || B.tabs[i].pinned !== B.tabs[j].pinned) return toast("Can’t move it that way."); [B.tabs[i], B.tabs[j]] = [B.tabs[j], B.tabs[i]]; B.active = j; persistTabs(); showTab(); };
  const reloadAll = async () => { const cur = B.active; let n = 0; for (let i = 0; i < B.tabs.length; i++) if (B.tabs[i].url) { B.active = i; await go(B.tabs[i].url, { push: false }); n++; } B.active = cur; showTab(); toast(`Reloaded ${plural(n, "tab")}.`); };

  return [
    { label: "Pin this page to the start page", icon: "bookmark", run: pinHere },
    { label: "Edit start page shortcuts…", icon: "edit", run: editDial },
    { label: "Back up browser data (bookmarks, history, tags, notes)", icon: "download", run: backup },
    { label: "Restore browser data from a backup…", icon: "download", run: restore },
    { label: "Clear recent history…", icon: "x", run: clearRecent },
    { label: "Duplicate this tab", icon: "plus", run: dupTab },
    { label: "Move tab left", icon: "back", run: move(-1) },
    { label: "Move tab right", icon: "back", run: move(1) },
    { label: "Reload all tabs", icon: "play", run: reloadAll },
  ];
}

return { hueOf, customDial, items };
})();

// --- webplus6.js (WP6) ---
export const WP6 = (() => {
// Kitsune Browser, v103: every match with context, search the selection elsewhere, paste and go,
// bookmark all open tabs, and keys for moving between headings.

const ENG = [
  ["Web (default engine)", null], ["DuckDuckGo", "https://duckduckgo.com/html/?q={q}"], ["Wikipedia", "https://en.wikipedia.org/w/index.php?search={q}"], ["Wiktionary", "https://en.wiktionary.org/w/index.php?search={q}"],
  ["Internet Archive", "https://archive.org/search?query={q}"], ["Standard Ebooks", "https://standardebooks.org/ebooks?query={q}"], ["Project Gutenberg", "https://www.gutenberg.org/ebooks/search/?query={q}"],
  ["Wikisource", "https://en.wikisource.org/w/index.php?search={q}"], ["OpenStreetMap", "https://www.openstreetmap.org/search?query={q}"], ["Hacker News (Algolia)", "https://hn.algolia.com/?q={q}"], ["Open Library", "https://openlibrary.org/search?q={q}"],
];

function items(c) {
  const { T, root, scroller, host, B, go, find, keys } = c;
  const needPage = () => { const r = root(); if (!r || !T().url) { toast("Open a page first."); return null; } return r; };
  const selText = () => (getSelection()?.toString() || "").trim().replace(/\s+/g, " ");

  // ---- every match, with context ----
  const matches = () => {
    const r = needPage(); if (!r) return;
    const m = modal({ title: "List every match", wide: true, body: `<input class="field" id="mt-q" placeholder="A word or phrase…" value="${esc(selText().slice(0, 80))}" autofocus><p class="muted" id="mt-n" style="margin:6px 0"></p><div class="kb-list" id="mt-l" style="max-height:50vh;overflow:auto"></div>` });
    const draw = () => {
      const q = $("#mt-q", m.root).value.trim(); if (q.length < 2) { $("#mt-n", m.root).textContent = ""; return ($("#mt-l", m.root).innerHTML = ""); }
      const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), hits = [], blocks = [...r.querySelectorAll("p, li, h1, h2, h3, h4, td, dd, blockquote, figcaption, pre")].filter((b) => !b.querySelector("p, li"));
      for (const b of blocks) { const tx = (b.textContent || "").replace(/\s+/g, " "); re.lastIndex = 0; const x = re.exec(tx); if (x) { const n = tx.match(re).length; hits.push({ b, n, snip: tx.slice(Math.max(0, x.index - 60), x.index + q.length + 80), at: x.index - Math.max(0, x.index - 60) }); } if (hits.length >= 300) break; }
      const total = hits.reduce((a, h) => a + h.n, 0); $("#mt-n", m.root).textContent = hits.length ? `${plural(total, "match", "matches")} in ${plural(hits.length, "place")}` : "No matches.";
      $("#mt-l", m.root).innerHTML = hits.map((h, i) => `<button type="button" class="kb-li" data-i="${i}">…${esc(h.snip.slice(0, h.at))}<mark>${esc(h.snip.slice(h.at, h.at + q.length))}</mark>${esc(h.snip.slice(h.at + q.length))}…</button>`).join("");
      m._hits = hits;
    };
    $("#mt-q", m.root).oninput = draw; m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (!b) return; const h = m._hits[+b.dataset.i]; m.close(); h.b.scrollIntoView({ block: "center", behavior: "smooth" }); const o = h.b.style.outline; h.b.style.outline = "3px solid #ffd43b"; setTimeout(() => (h.b.style.outline = o), 1800); }); draw();
  };

  // ---- search the selection somewhere else ----
  const searchSel = () => {
    const q = selText() || (T().title || "");
    const m = modal({ title: "Search for…", body: `<input class="field" id="ss-q" value="${esc(q.slice(0, 200))}"><div class="kb-list" style="margin-top:10px">${ENG.map(([n], i) => `<button type="button" class="kb-li" data-e="${i}">${esc(n)}</button>`).join("")}</div>` });
    m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-e]"); if (!b) return; const text = $("#ss-q", m.root).value.trim(); if (!text) return; const t = ENG[+b.dataset.e][1]; m.close(); go(t ? t.replace("{q}", encodeURIComponent(text)) : text); });
  };

  // ---- paste and go ----
  const pasteGo = async () => {
    let t = ""; try { t = (await Promise.race([navigator.clipboard.readText(), new Promise((r) => setTimeout(() => r(""), 700))])).trim(); } catch {}
    if (!t) return toast("Nothing on the clipboard (or it isn’t allowed here). Paste into the address bar instead.");
    toast(/^https?:\/\//i.test(t) ? "Opening the copied link." : "Searching for the copied text."); go(t.slice(0, 500));
  };

  // ---- bookmark all open tabs ----
  const markAll = async () => {
    const tabs = B.tabs.filter((t) => t.url); if (!tabs.length) return toast("No open pages.");
    const cur = (await kvGet("webBookmarks", [])) || [], have = new Set(cur.map((b) => b.url)), add = tabs.filter((t) => !have.has(t.url)).map((t) => ({ url: t.url, title: t.title || host(t.url), t: Date.now() }));
    await kvSet("webBookmarks", [...add, ...cur]); toast(add.length ? `Bookmarked ${plural(add.length, "tab")}.` : "They’re all bookmarked already.");
  };

  // ---- extra keys: [ and ] jump headings, / opens find, ? shows shortcuts ----
  if (!window.__kbKeys6) {
    window.__kbKeys6 = true;
    addEventListener("keydown", (e) => {
      if (!B.view?.isConnected || !location.hash.startsWith("#web") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.matches?.("input, textarea, select, [contenteditable]") || document.querySelector(".modal, #kb-lb, #kb-hints")) return;
      if (e.key === "/") { e.preventDefault(); find(); }
      else if (e.key === "?") { e.preventDefault(); keys(); }
      else if (e.key === "]" || e.key === "[") {
        const r = root(), sc = scroller(); if (!r || !sc) return;
        const hs = [...r.querySelectorAll("h1,h2,h3")].filter((h) => h.offsetParent !== null), top = sc.getBoundingClientRect().top;
        const pos = hs.map((h) => h.getBoundingClientRect().top - top);
        const next = e.key === "]" ? hs[pos.findIndex((p) => p > 24)] : hs[pos.map((p, i) => (p < -8 ? i : -1)).filter((i) => i >= 0).pop()];
        if (next) { e.preventDefault(); next.scrollIntoView({ block: "start", behavior: "smooth" }); }
      }
    });
  }

  return [
    { label: "List every match of a word (with context)", icon: "search", run: matches },
    { label: "Search the selection somewhere else…", icon: "search", run: searchSel },
    { label: "Paste and go (open or search the clipboard)", icon: "link", run: pasteGo },
    { label: "Bookmark all open tabs", icon: "bookmark", run: markAll },
  ];
}

return { items };
})();

// --- webplus7.js (WP7) ---
export const WP7 = (() => {
// Kitsune Browser, v104: save the page as a file, files linked on a page, find feeds, browse a site's sitemap and robots.txt, email a link.

const download = (name, text, type = "text/plain") => _dlBlob(text, name, type + ";charset=utf-8");
const slug = (s) => _slugify(s, "page", 50);

function items(c) {
  const { T, root, host, go } = c;
  const needPage = () => { const r = root(); if (!r || !T().url) { toast("Open a page first."); return null; } return r; };
  const get = async (url) => { const r = await fetch("/api/browse?url=" + encodeURIComponent(url)); if (!r.ok) throw new Error(r.status); return r.json(); };

  const saveAs = () => {
    const r = needPage(); if (!r) return; const t = T(), name = slug(t.title || host(t.url));
    const m = modal({ title: "Save this page as a file", body: `<div class="kb-list"><button type="button" class="kb-li" data-k="md"><b>Markdown (.md)</b><br><small class="muted">Headings, links, lists and tables kept. Opens in any notes app.</small></button><button type="button" class="kb-li" data-k="txt"><b>Plain text (.txt)</b></button><button type="button" class="kb-li" data-k="html"><b>Simple web page (.html)</b><br><small class="muted">The text and structure, with no scripts and no site styles.</small></button></div>` });
    m.root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]"); if (!b) return; m.close();
      const head = `${t.title || host(t.url)}\n${t.url}\nSaved ${new Date().toLocaleDateString()}\n\n`;
      if (b.dataset.k === "md") download(name + ".md", `# ${t.title || host(t.url)}\n\n<${t.url}>\n\n` + toMarkdown(r), "text/markdown");
      else if (b.dataset.k === "txt") download(name + ".txt", head + (r.innerText || r.textContent || "").replace(/\n{3,}/g, "\n\n"), "text/plain");
      else { const clone = r.cloneNode(true); clone.querySelectorAll("script,style,iframe,form,nav,svg,button").forEach((n) => n.remove()); clone.querySelectorAll("*").forEach((n) => [...n.attributes].forEach((a) => { if (!/^(href|src|alt|colspan|rowspan)$/.test(a.name)) n.removeAttribute(a.name); })); download(name + ".html", `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(t.title || "")}</title><style>body{font:18px/1.7 Georgia,serif;max-width:42rem;margin:2rem auto;padding:0 1rem}img{max-width:100%}pre{overflow:auto}</style><p><a href="${esc(t.url)}">${esc(t.url)}</a></p>${clone.innerHTML}`, "text/html"); }
      toast("Saved.");
    });
  };

  const email = () => { const t = T(); if (!t.url) return toast("Open a page first."); location.href = `mailto:?subject=${encodeURIComponent(t.title || host(t.url))}&body=${encodeURIComponent(`${t.title || ""}\n${t.url}`)}`; };

  const files = () => {
    const r = needPage(); if (!r) return; const base = T().url;
    const re = /\.(pdf|epub|mobi|azw3?|cbz|cbr|zip|rar|7z|mp3|m4a|m4b|ogg|flac|wav|mp4|webm|mkv|docx?|xlsx?|pptx?|csv|txt|rtf|djvu)(\?|#|$)/i;
    const seen = new Map(); r.querySelectorAll("a[href]").forEach((a) => { let u; try { u = new URL(a.getAttribute("href"), base).href; } catch { return; } if (!/^https?:/.test(u) || !re.test(new URL(u).pathname + "?") || seen.has(u)) return; const tail = u.split("/").pop().split("?")[0]; seen.set(u, (a.textContent || "").replace(/\s+/g, " ").trim() || (() => { try { return decodeURIComponent(tail); } catch { return tail; } })()); });
    if (!seen.size) return toast("No linked files (PDF, ebooks, audio, documents) on this page.");
    const rows = [...seen]; const m = modal({ title: `Files linked here (${rows.length})`, wide: true, body: `<p class="muted">Ebooks and comics open as a card where you can add them to your library.</p><div class="kb-list" style="max-height:55vh;overflow:auto">${rows.map(([u, n], i) => `<div class="kb-li" style="display:flex;gap:8px;align-items:center"><span style="flex:1;overflow:hidden;text-overflow:ellipsis"><b>${esc(n.slice(0, 70))}</b><br><small class="muted">${esc(u.split("?")[0].split(".").pop().toUpperCase())} · ${esc(host(u))}</small></span><button class="btn" data-o="${i}">Open</button></div>`).join("")}</div>`, actions: `<button class="btn" type="button" id="fl-c">Copy all links</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
    m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-o]"); if (b) { m.close(); go(rows[+b.dataset.o][0]); } }); $("#fl-c", m.root).onclick = () => navigator.clipboard?.writeText(rows.map(([u]) => u).join("\n")).then(() => toast("Links copied."), () => toast("Couldn't copy."));
  };

  const feeds = async () => {
    const t = T(); if (!t.url) return toast("Open a page first."); const d = t.data?.html ? new DOMParser().parseFromString(t.data.html, "text/html") : null, found = new Map();
    d?.querySelectorAll?.('link[rel~="alternate"][type*="rss"], link[rel~="alternate"][type*="atom"], link[rel~="alternate"][type*="feed+json"]').forEach((l) => { try { found.set(new URL(l.getAttribute("href"), t.url).href, l.getAttribute("title") || "Feed"); } catch {} });
    const o = new URL(t.url).origin, m = modal({ title: "Feeds for this site", wide: true, body: `<p class="muted" id="fd-s">Looking…</p><div class="kb-list" id="fd-l"></div>` });
    const draw = () => { $("#fd-l", m.root).innerHTML = [...found].map(([u, n]) => `<button type="button" class="kb-li" data-u="${esc(u)}"><b>${esc(n)}</b><br><small class="muted">${esc(u)}</small></button>`).join(""); };
    draw(); m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-u]"); if (b) { m.close(); go(b.dataset.u); } });
    for (const p of ["/feed", "/feed/", "/rss", "/rss.xml", "/atom.xml", "/feed.xml", "/index.xml", "/feeds/posts/default"]) {
      if ([...found.keys()].some((u) => u.endsWith(p))) continue;
      try { const r = await get(o + p); if (r.kind === "xml" && /<(rss|feed|rdf)[\s>]/i.test((r.text || "").slice(0, 2000))) { found.set(o + p, "Feed found at " + p); draw(); } } catch {}
      if (!document.body.contains(m.root)) return;
    }
    $("#fd-s", m.root).textContent = found.size ? "Choose one to open it. In the menu, “Follow in Comics” turns a feed into a series." : "No feeds found.";
  };

  const sitemap = async () => {
    const t = T(); if (!t.url) return toast("Open a page first.");
    let o; try { o = new URL(t.url).origin; } catch { return toast("This page doesn't have a valid URL."); }
    const m = modal({ title: `Sitemap of ${host(t.url)}`, wide: true, body: `<p class="muted" id="sm-s">Reading robots.txt and the sitemap…</p><input class="field" id="sm-q" placeholder="Filter…" style="margin-bottom:8px"><div class="kb-list" id="sm-l" style="max-height:50vh;overflow:auto"></div>` });
    let urls = [];
    const draw = () => { const q = $("#sm-q", m.root).value.toLowerCase(); $("#sm-l", m.root).innerHTML = urls.filter((u) => !q || u.toLowerCase().includes(q)).slice(0, 300).map((u) => `<button type="button" class="kb-li" data-u="${esc(u)}">${esc(u.replace(/^https?:\/\/(www\.)?/, ""))}</button>`).join(""); };
    m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-u]"); if (b) { m.close(); go(b.dataset.u); } }); $("#sm-q", m.root).oninput = draw;
    try {
      let maps = []; try { const rb = await get(o + "/robots.txt"); maps = [...(rb.text || "").matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((x) => x[1]); } catch {}
      if (!maps.length) maps = [o + "/sitemap.xml", o + "/sitemap_index.xml"];
      const queue = maps.slice(0, 4);
      while (queue.length && urls.length < 2000) {
        const u = queue.shift(); let r; try { r = await get(u); } catch { continue; } const x = r.text || r.html || ""; if (!/<(urlset|sitemapindex)/i.test(x)) continue;
        const locs = [...x.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((y) => y[1].replace(/&amp;/g, "&"));
        if (/<sitemapindex/i.test(x)) queue.push(...locs.slice(0, 4 - 0)); else urls.push(...locs);
        draw();
      }
      $("#sm-s", m.root).textContent = urls.length ? `${plural(urls.length, "page")} listed${urls.length >= 2000 ? " (showing the first part)" : ""}.` : "This site doesn’t publish a sitemap Kitsune can read.";
    } catch { $("#sm-s", m.root).textContent = "Couldn’t read the sitemap."; }
  };

  const robots = () => { const t = T(); if (!t.url) return toast("Open a page first."); let o; try { o = new URL(t.url).origin; } catch { return toast("This page doesn't have a valid URL."); } go(o + "/robots.txt"); };

  return [
    { label: "Save this page as a file (Markdown, text, HTML)", icon: "download", run: saveAs },
    { label: "Files linked on this page (PDF, ebooks, audio…)", icon: "folder", run: files },
    { label: "Find feeds for this site", icon: "link", run: feeds },
    { label: "Browse this site’s sitemap", icon: "list", run: sitemap },
    { label: "Open this site’s robots.txt", icon: "type", run: robots },
    { label: "Email this link", icon: "link", run: email },
  ];
}

return { items };
})();

// --- webplus8.js (WP8) ---
export const WP8 = (() => {
// Kitsune Browser, v109: feeds from the browser. Follow the site you're on, or see what it publishes.


function items({ T, go }) {
  return [
    { label: "Follow this site in Feeds", icon: "plus", run: async () => {
      const t = T(); if (!t.url) return toast("Open a page first.");
      toast("Looking for this site's feed…", { ms: 1500 });
      try { const r = await F.subscribe(t.url); toast(r.existed ? `You already follow ${r.sub.title}.` : `Following ${r.sub.title}.`, { action: "Open Feeds", onAction: () => (location.hash = "feeds") }); }
      catch (e) { toast(e.message); }
    } },
    { label: "Open my Feeds", icon: "list", run: () => (location.hash = "feeds") },
  ];
}

return { items };
})();

// --- webplus9.js (WP9) ---
export const WP9 = (() => {
// Kitsune Browser, v114: vertical tabs, swipe to go back and forward, pull down to reload, footnote pop-ups,
// a "minutes left" reading estimate, and tab previews on hover.

const on = (k) => localStorage.getItem(k) === "1";
const flip = (k) => { const v = !on(k); try { v ? localStorage.setItem(k, "1") : localStorage.removeItem(k); } catch {} return v; };

const STYLE = `
.kb.kb-vt { grid-template-columns: 220px minmax(0, 1fr); grid-template-rows: auto 3px minmax(0, 1fr); }
.kb.kb-vt > .kb-tabs { grid-column: 1; grid-row: 1 / 4; flex-direction: column; overflow-x: hidden; overflow-y: auto; padding: 8px; gap: 3px; border-right: 1px solid var(--line); }
.kb.kb-vt > :not(.kb-tabs) { grid-column: 2; }
.kb.kb-vt .kb-tab { flex: none; min-width: 0; border-radius: 10px; }
.kb.kb-vt .kb-newtab { align-self: flex-start; }
@media (max-width: 760px) { .kb.kb-vt { grid-template-columns: 1fr; grid-template-rows: auto auto 3px minmax(0, 1fr); } .kb.kb-vt > .kb-tabs { grid-row: auto; flex-direction: row; overflow-x: auto; border-right: 0; } .kb.kb-vt > :not(.kb-tabs) { grid-column: 1; } }
.kb-swipe { position: absolute; top: 50%; z-index: 30; width: 44px; height: 44px; margin-top: -22px; border-radius: 50%; display: grid; place-items: center; background: var(--accent, #f2a03f); color: #111; font: 700 20px system-ui; pointer-events: none; opacity: 0; transition: opacity .1s; }
.kb-pull { position: absolute; left: 50%; top: 8px; z-index: 30; margin-left: -18px; width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--surface, #222); border: 1px solid var(--line); font: 18px system-ui; pointer-events: none; opacity: 0; }
.kb-left { position: absolute; right: 14px; top: 10px; z-index: 19; font: 600 11px system-ui, sans-serif; padding: 3px 8px; border-radius: 99px; background: color-mix(in srgb, var(--surface, #222) 85%, transparent); border: 1px solid var(--line); opacity: .85; pointer-events: none; }
.kb-tabpeek { position: fixed; z-index: 60; width: 280px; padding: 10px 12px; border-radius: 12px; background: var(--surface, #1c1d33); border: 1px solid var(--line); box-shadow: 0 10px 30px rgba(0,0,0,.35); font-size: 13px; pointer-events: none; }
.kb-tabpeek b { display: block; margin-bottom: 2px; } .kb-tabpeek small { opacity: .65; word-break: break-all; } .kb-tabpeek p { margin: 6px 0 0; opacity: .8; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
`;
const FN_STYLE = `.kbfn-pop{position:absolute;z-index:50;max-width:min(420px,90%);padding:10px 12px;border-radius:10px;background:#fff;color:#222;border:1px solid #8886;box-shadow:0 8px 24px rgba(0,0,0,.25);font:14px/1.5 system-ui,sans-serif}.kbfn-pop a{color:#2a6fd6}:host(.kb-dark) .kbfn-pop{background:#1f2030;color:#e8e8f0}`;

let wired = false;
function init({ B, go }) {
  if (!document.getElementById("kb9-style")) { const s = document.createElement("style"); s.id = "kb9-style"; s.textContent = STYLE; document.head.append(s); }
  const kb = $("#kb", B.view); kb?.classList.toggle("kb-vt", on("kitsune.webVTabs"));
  const body = $("#kb-body", B.view); if (!body || body.dataset.kb9) return; body.dataset.kb9 = "1";

  // ---- swipe back / forward and pull to reload (touch only) ----
  const arrow = document.createElement("div"); arrow.className = "kb-swipe"; body.append(arrow);
  const pull = document.createElement("div"); pull.className = "kb-pull"; pull.textContent = "↻"; body.append(pull);
  let sx = 0, sy = 0, mode = null, scroller = null;
  body.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1 || on("kitsune.webNoGestures")) return; const t = e.touches[0], r = body.getBoundingClientRect();
    sx = t.clientX; sy = t.clientY; mode = null; scroller = e.target.closest?.(".kb-view, [style*=overflow]") || body.querySelector(".kb-view") || null;
    if (sx - r.left < 28) mode = "back"; else if (r.right - sx < 28) mode = "fwd"; else if ((scroller?.scrollTop ?? 0) <= 0) mode = "pull";
  }, { passive: true });
  body.addEventListener("touchmove", (e) => {
    if (!mode) return; const t = e.touches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (mode === "pull") { if (dy < 0 || Math.abs(dx) > dy) { mode = null; pull.style.opacity = 0; return; } pull.style.opacity = Math.min(1, dy / 90); pull.style.transform = `translateY(${Math.min(70, dy / 2)}px) rotate(${dy * 2}deg)`; return; }
    const d = mode === "back" ? dx : -dx; if (Math.abs(dy) > 60) { mode = null; arrow.style.opacity = 0; return; }
    arrow.textContent = mode === "back" ? "←" : "→"; arrow.style[mode === "back" ? "left" : "right"] = Math.min(40, d / 3) - 10 + "px"; arrow.style[mode === "back" ? "right" : "left"] = "auto"; arrow.style.opacity = Math.min(1, d / 100);
  }, { passive: true });
  body.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (mode === "back" && dx > 100) $('[data-b="back"]', B.view)?.click();
    if (mode === "fwd" && -dx > 100) $('[data-b="fwd"]', B.view)?.click();
    if (mode === "pull" && dy > 110 && Math.abs(dx) < dy / 2) $('[data-b="reload"]', B.view)?.click();
    arrow.style.opacity = 0; pull.style.opacity = 0; pull.style.transform = ""; mode = null;
  }, { passive: true });

  // ---- tab previews on hover ----
  if (!wired) {
    wired = true; let peek = null, tm = null;
    document.addEventListener("mouseover", (e) => {
      const tab = e.target.closest?.(".kb-tab"); if (!tab || on("kitsune.webNoTabPeek")) return;
      clearTimeout(tm); tm = setTimeout(() => {
        const i = [...tab.parentElement.querySelectorAll(".kb-tab")].indexOf(tab), t = B.tabs[i]; if (!t?.url || i === B.active) return;
        peek?.remove(); peek = document.createElement("div"); peek.className = "kb-tabpeek";
        const desc = t.data?.html?.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']{0,300})/i)?.[1] || "";
        peek.innerHTML = `<b>${esc(t.title || "")}</b><small>${esc(t.url)}</small>${desc ? `<p>${esc(desc)}</p>` : ""}`;
        const r = tab.getBoundingClientRect(); document.body.append(peek);
        const vt = tab.closest(".kb-vt"); Object.assign(peek.style, vt ? { left: r.right + 8 + "px", top: r.top + "px" } : { left: Math.min(innerWidth - 290, r.left) + "px", top: r.bottom + 6 + "px" });
      }, 450);
    });
    document.addEventListener("mouseout", (e) => { if (e.target.closest?.(".kb-tab")) { clearTimeout(tm); peek?.remove(); peek = null; } });
  }
}

// ---- after each page: footnotes and minutes left ----
function afterRender({ root, scroller, B }) {
  try { footnotes(root); } catch {}
  try { minutesLeft(scroller, B); } catch {}
}
function footnotes(root) {
  if (!root?.querySelectorAll || on("kitsune.webNoFootnotes") || root.__kbFn) return; root.__kbFn = true;
  if (!root.querySelector("#kbfn-style")) { const s = document.createElement("style"); s.id = "kbfn-style"; s.textContent = FN_STYLE; (root.querySelector(".kb-html") || root).append(s); }
  const isRef = (a) => { const h = a.getAttribute("href"); if (!h || h.length < 2 || h[0] !== "#") return false; const txt = (a.textContent || "").trim(); return /^\[?\d{1,3}[a-z]?\]?$|^[*†‡§]$|^\[?[a-z]\]?$/i.test(txt) || !!a.closest("sup") || /footnote|fnref|cite_ref|noteref/i.test(a.id + " " + a.className + " " + (a.getAttribute("role") || "")); };
  let pop = null, tm = null; const close = () => { pop?.remove(); pop = null; };
  const show = (a) => {
    close(); const rawId = a.getAttribute("href").slice(1); const id = (() => { try { return decodeURIComponent(rawId); } catch { return rawId; } })(); let target; try { target = root.getElementById ? root.getElementById(id) : root.querySelector("#" + CSS.escape(id)); } catch { return; } if (!target) return;
    const box = target.closest("li, p, div, aside, dd") || target, clone = box.cloneNode(true);
    clone.querySelectorAll('a[href^="#cite_ref"], a[href^="#fnref"], .mw-cite-backlink, [role="doc-backlink"], .footnote-back, .reversefootnote').forEach((n) => n.remove());
    const text = (clone.innerHTML || "").trim(); if (!text) return;
    pop = document.createElement("div"); pop.className = "kbfn-pop"; pop.innerHTML = text;
    const host = a.closest(".kb-html") || root.firstElementChild || root; host.append(pop);
    const ar = a.getBoundingClientRect(), hr = host.getBoundingClientRect();
    pop.style.left = Math.max(8, Math.min(hr.width - pop.offsetWidth - 8, ar.left - hr.left - 20)) + "px"; pop.style.top = ar.bottom - hr.top + 6 + "px";
  };
  root.addEventListener("mouseover", (e) => { const a = e.target.closest?.("a[href^='#']"); if (!a || !isRef(a)) return; clearTimeout(tm); tm = setTimeout(() => show(a), 250); }, { passive: true });
  root.addEventListener("mouseout", (e) => { if (e.target.closest?.("a[href^='#']")) { clearTimeout(tm); setTimeout(() => { if (pop && !pop.matches(":hover")) close(); }, 250); } }, { passive: true });
  root.addEventListener("click", (e) => { const a = e.target.closest?.("a[href^='#']"); if (a && isRef(a) && matchMedia("(hover: none)").matches) { e.preventDefault(); pop ? close() : show(a); } else if (pop && !e.target.closest(".kbfn-pop")) close(); });
}
function minutesLeft(scroller, B) {
  $(".kb-left", B.view)?.remove(); if (!scroller || on("kitsune.webNoMinutesLeft")) return;
  const src = scroller.shadowRoot?.querySelector(".kb-body, .kb-html") || scroller.shadowRoot || scroller, words = (src.textContent || "").split(/\s+/).length; if (words < 600) return;
  const el = document.createElement("div"); el.className = "kb-left"; $("#kb-body", B.view)?.append(el);
  const paint = () => { const max = scroller.scrollHeight - scroller.clientHeight, p = max > 0 ? scroller.scrollTop / max : 0, left = Math.ceil((words * (1 - p)) / 230); el.textContent = p > 0.98 ? "Done ✓" : `${left} min left`; el.style.display = p < 0.02 ? "none" : ""; };
  scroller.addEventListener("scroll", paint, { passive: true }); paint();
}

function items({ B }) {
  return [
    { label: on("kitsune.webVTabs") ? "Vertical tabs: on (turn off)" : "Vertical tabs", icon: "list", run: () => { const v = flip("kitsune.webVTabs"); $("#kb", B.view)?.classList.toggle("kb-vt", v); toast(v ? "Tabs are down the side now." : "Tabs are back on top."); } },
    { label: on("kitsune.webNoGestures") ? "Swipe gestures: off (turn on)" : "Swipe gestures: on (turn off)", icon: "back", run: () => { const off = flip("kitsune.webNoGestures"); toast(off ? "Swipe gestures off." : "Swipe from an edge to go back or forward, and pull down at the top to reload."); } },
    { label: on("kitsune.webNoFootnotes") ? "Footnote pop-ups: off (turn on)" : "Footnote pop-ups: on (turn off)", icon: "info", run: () => { const off = flip("kitsune.webNoFootnotes"); toast(off ? "Footnote pop-ups off." : "Hover or tap a footnote number to read it in place. Reload to apply."); } },
    { label: on("kitsune.webNoMinutesLeft") ? "Minutes-left estimate: off (turn on)" : "Minutes-left estimate: on (turn off)", icon: "clock", run: () => { const off = flip("kitsune.webNoMinutesLeft"); toast(off ? "Minutes-left estimate off." : "Shown on long pages. Reload to apply."); } },
    { label: on("kitsune.webNoTabPeek") ? "Tab previews on hover: off (turn on)" : "Tab previews on hover: on (turn off)", icon: "pages", run: () => { const off = flip("kitsune.webNoTabPeek"); toast(off ? "Tab previews off." : "Hover a tab to see what's in it."); } },
  ];
}

return { init, afterRender, items };
})();

// --- webplus10.js (WP10) ---
export const WP10 = (() => {
// Kitsune Browser, v119: links that point at a sentence (the #:~:text= links other browsers make), renaming tabs,
// the full back/forward history of a tab, and copying all your tabs as a Markdown list.

const enc = (s) => encodeURIComponent(s).replace(/-/g, "%2D");
function fragmentFor(text) {
  const t = text.replace(/\s+/g, " ").trim(); if (!t) return "";
  if (t.length <= 300) return "text=" + enc(t);
  const w = t.split(" "); return "text=" + enc(w.slice(0, 6).join(" ")) + "," + enc(w.slice(-6).join(" "));
}
async function copyFragment(text, t) {
  const f = fragmentFor(text); if (!f) return toast("Select some text first.");
  const base = t.url.replace(/#.*$/, ""), link = `${base}#:~:${f}`;
  try { await navigator.clipboard.writeText(link); toast("Copied a link that jumps to that text."); } catch { prompt("Copy this link", link); }
}

// ---------- honouring #:~:text= links ----------
const FRAG = /#:~:(.+)$/;
function parseFragments(url) {
  const m = String(url).match(FRAG); if (!m) return [];
  return m[1].split("&").filter((p) => p.startsWith("text=")).map((p) => {
    const parts = p.slice(5).split(",").map((x) => { try { return decodeURIComponent(x); } catch { return x; } });
    let prefix = "", suffix = "";
    if (parts.length && parts[0].endsWith("-")) prefix = parts.shift().slice(0, -1);
    if (parts.length && parts[parts.length - 1].startsWith("-")) suffix = parts.pop().slice(1);
    return { prefix, start: parts[0] || "", end: parts[1] || "", suffix };
  }).filter((f) => f.start);
}
function textIndex(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement?.closest("script, style, noscript, template") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  let norm = "", map = [], lastSpace = true, n;
  while ((n = walker.nextNode())) {
    const s = n.nodeValue;
    for (let i = 0; i < s.length; i++) {
      const c = s[i], space = /\s/.test(c);
      if (space) { if (!lastSpace) { norm += " "; map.push([n, i]); lastSpace = true; } }
      else { norm += c.toLowerCase(); map.push([n, i]); lastSpace = false; }
    }
  }
  return { norm, map };
}
const norm1 = (s) => s.replace(/\s+/g, " ").trim().toLowerCase();
function applyFragment(root, t) {
  const frags = parseFragments(t.url); if (!frags.length || !root?.querySelector) return;
  if (!root.querySelector("#kbfrag-style")) { const st = document.createElement("style"); st.id = "kbfrag-style"; st.textContent = "::highlight(kb-frag){background:#ffd54a;color:#000}"; (root.querySelector(".kb-html") || root).append(st); }
  const { norm, map } = textIndex(root), ranges = [];
  for (const f of frags) {
    const start = norm1(f.start), end = f.end ? norm1(f.end) : "";
    let from = 0, hit = -1;
    while (true) {
      const i = norm.indexOf(start, from); if (i < 0) break;
      const okPrefix = !f.prefix || norm.slice(Math.max(0, i - f.prefix.length - 2), i).includes(norm1(f.prefix));
      if (okPrefix) { hit = i; break; } from = i + 1;
    }
    if (hit < 0) continue;
    let stop = hit + start.length;
    if (end) { const j = norm.indexOf(end, stop); if (j < 0) continue; stop = j + end.length; }
    const a = map[hit], b = map[Math.min(stop - 1, map.length - 1)]; if (!a || !b) continue;
    try { const r = document.createRange(); r.setStart(a[0], a[1]); r.setEnd(b[0], Math.min(b[1] + 1, b[0].nodeValue.length)); if (!r.collapsed) ranges.push(r); } catch {}
  }
  if (!ranges.length) return toast("That link points at some text, but it isn't on this page any more.");
  try { CSS.highlights.set("kb-frag", new Highlight(...ranges)); } catch {}
  const el = ranges[0].startContainer.parentElement; setTimeout(() => el?.scrollIntoView({ block: "center", behavior: "smooth" }), 80);
  addEventListener("click", () => { try { CSS.highlights.delete("kb-frag"); } catch {} }, { once: true });
}

// ---------- menu ----------
function items({ T, B, go, selText, drawTabs, persistTabs }) {
  return [
    { label: "Copy link to the selected text", icon: "link", run: () => { const g = selText(); if (!g) return toast("Select some text on the page first."); copyFragment(g.s, T()); } },
    { label: "Rename tab…", icon: "edit", run: () => { const t = T(), n = prompt("Name for this tab (leave empty for the page's own title)", t.custom || t.title || ""); if (n == null) return; t.custom = n.trim(); drawTabs(); persistTabs(); } },
    { label: "History of this tab…", icon: "clock", run: () => {
      const t = T(); if (!t.hist?.length) return toast("This tab has no history yet.");
      const m = modal({ title: "History of this tab", body: `<div id="th-l">${t.hist.map((u, i) => `<button type="button" class="btn" data-i="${i}" style="display:block;width:100%;text-align:left;margin-bottom:4px;${i === t.idx ? "outline:2px solid var(--accent,#f2a03f)" : ""}"><b>${i === t.idx ? "▶ " : ""}${esc(new URL(u).hostname.replace(/^www\./, ""))}</b> <small class="muted" style="word-break:break-all">${esc(u.replace(/^https?:\/\/[^/]+/, "").slice(0, 120) || "/")}</small></button>`).join("")}</div>` });
      m.root.onclick = (e) => { const b = e.target.closest("[data-i]"); if (!b) return; const i = +b.dataset.i; t.idx = i; m.close(); go(t.hist[i], { push: false }); };
    } },
    { label: "Copy all tabs as a Markdown list", icon: "list", run: () => { const open = B.tabs.filter((t) => t.url); if (!open.length) return toast("No open tabs to copy."); const md = open.map((t) => `- [${(t.custom || t.title || t.url).replace(/[\[\]]/g, "")}](${t.url})`).join("\n"); navigator.clipboard?.writeText(md).then(() => toast(`Copied ${open.length} tab${open.length === 1 ? "" : "s"} as Markdown.`), () => toast("Couldn't copy.")); } },
  ];
}

return { fragmentFor, copyFragment, parseFragments, applyFragment, items };
})();

// --- webplus11.js (WP11) ---
export const WP11 = (() => {
// Kitsune Browser, v120:
//  - "Search everything I've read": a private full-text index of the pages you've opened, kept on this device
//  - earlier sets of tabs: the browser quietly keeps a few snapshots of your open tabs, so a closed set can come back
//  - open every link in the clipboard (or in the selected text) at once
//  - bookmarks as Markdown, and bookmarks in from a CSV (Pocket, Raindrop, Chrome exports)
//  - an offline / back-online notice, "reuse a tab that already has the page", and the most-used words on a page

const on = (k) => localStorage.getItem(k) === "1";
const flip = (k) => { const v = !on(k); try { v ? localStorage.setItem(k, "1") : localStorage.removeItem(k); } catch {} return v; };
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
const download = (name, text, type = "text/plain") => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); };

// ================= full-text index of pages you've read =================
const INDEX_MAX = 400, TEXT_MAX = 6000;
let index = null, dirty = false, saveT = null;
async function loadIndex() { if (!index) index = (await kvGet("webTextIndex", [])) || []; return index; }
function persistIndex() { if (!dirty) return; dirty = false; kvSet("webTextIndex", index); }
async function indexPage(t, { priv = false } = {}) {
  if (priv || !t?.url || !/^https?:/.test(t.url) || on("kitsune.webNoIndex")) return;
  const doc = t.doc; const body = doc?.body; if (!body) return;
  const clone = body.cloneNode(true); clone.querySelectorAll("script,style,noscript,nav,footer,header,aside,form,svg,[aria-hidden=true]").forEach((n) => n.remove());
  const text = (clone.textContent || "").replace(/\s+/g, " ").trim(); if (text.length < 200) return;
  await loadIndex(); const u = t.url.replace(/#.*$/, "");
  const entry = { u, title: (t.title || hostOf(u)).slice(0, 140), h: hostOf(u), t: Date.now(), x: text.slice(0, TEXT_MAX), n: text.length };
  const at = index.findIndex((e) => e.u === u); if (at >= 0) index.splice(at, 1);
  index.unshift(entry); if (index.length > INDEX_MAX) index.length = INDEX_MAX;
  dirty = true; clearTimeout(saveT); saveT = setTimeout(persistIndex, 20_000);
}
addEventListener("visibilitychange", () => { if (document.hidden) persistIndex(); });
function searchIndex(q) {
  const terms = q.toLowerCase().split(/\s+/).filter((w) => w.length > 1); if (!terms.length) return [];
  const out = [];
  for (const e of index) {
    const lt = e.title.toLowerCase(), lx = e.x.toLowerCase(); let score = 0, ok = true;
    for (const w of terms) { const inT = lt.includes(w), c = lx.split(w).length - 1; if (!inT && !c && !e.h.includes(w)) { ok = false; break; } score += (inT ? 6 : 0) + Math.min(c, 8) + (e.h.includes(w) ? 2 : 0); }
    if (!ok) continue;
    const at = lx.indexOf(terms.find((w) => lx.includes(w)) || terms[0]); const a = Math.max(0, at - 60);
    out.push({ e, score: score + (Date.now() - e.t < 7 * 864e5 ? 1 : 0), snip: at < 0 ? e.x.slice(0, 160) : (a ? "…" : "") + e.x.slice(a, a + 200) + "…" });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 40);
}
async function searchEverything(go) {
  await loadIndex();
  const m = modal({ title: "Search everything I've read", wide: true, body: `<input class="field" id="se-q" type="search" placeholder="A word or phrase from any page you've opened" autocomplete="off" style="width:100%"><p class="hint" id="se-s">${index.length} pages remembered on this device. Pages from sites you're signed in to, and private browsing, are never remembered.</p><div id="se-r" style="max-height:60vh;overflow:auto"></div><p><button class="btn btn-sm" type="button" id="se-clear">Forget all of it</button></p>` });
  const q = $("#se-q", m.root); setTimeout(() => q.focus(), 40);
  const hl = (s, terms) => esc(s).replace(new RegExp("(" + terms.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi"), "<mark>$1</mark>");
  let tm; q.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { const v = q.value.trim(), r = searchIndex(v), terms = v.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
    $("#se-s", m.root).textContent = v ? `${r.length} page${r.length === 1 ? "" : "s"} match` : `${index.length} pages remembered on this device.`;
    $("#se-r", m.root).innerHTML = r.map(({ e, snip }) => `<button type="button" data-u="${esc(e.u)}" class="btn" style="display:block;width:100%;text-align:left;margin-bottom:6px;white-space:normal"><b>${hl(e.title, terms)}</b> <small class="muted">${esc(e.h)} · ${new Date(e.t).toLocaleDateString()}</small><div style="font-size:13px;opacity:.8">${hl(snip, terms)}</div></button>`).join(""); }, 160); };
  m.root.onclick = (e) => { const b = e.target.closest("[data-u]"); if (b) { m.close(); go(b.dataset.u, { newTab: true }); } };
  $("#se-clear", m.root).onclick = async () => { index = []; dirty = true; persistIndex(); q.oninput(); toast("Forgot every remembered page."); };
}

// ================= earlier sets of tabs =================
let snapTimer = null, lastSnapKey = "";
async function snapshot(B) {
  const urls = B.tabs.filter((t) => t.url).map((t) => ({ u: t.url, t: t.custom || t.title || "", p: !!t.pinned })); if (!urls.length) return;
  const key = urls.map((x) => x.u).join("|"); if (key === lastSnapKey) return; lastSnapKey = key;
  const all = (await kvGet("webTabSnaps", [])) || [];
  if (all[0] && all[0].k === key) return;
  all.unshift({ k: key, at: Date.now(), tabs: urls.slice(0, 60) }); all.length = Math.min(all.length, 10);
  kvSet("webTabSnaps", all);
}
function startSnaps(B) { if (snapTimer) return; snapTimer = setInterval(() => { if (!document.hidden && B.view?.isConnected) snapshot(B); }, 120_000); setTimeout(() => snapshot(B), 15_000); }
async function earlierTabs(go) {
  const all = (await kvGet("webTabSnaps", [])) || []; if (!all.length) return toast("Nothing saved yet. Kitsune snapshots your tabs every couple of minutes while you browse.");
  const m = modal({ title: "Earlier sets of tabs", wide: true, body: `<p class="hint" style="margin-top:0">Kitsune quietly keeps your last ${all.length} sets of open tabs. Open one to bring them back as new tabs.</p>${all.map((s, i) => `<div style="padding:10px 0;border-bottom:1px solid rgba(127,127,160,.25)"><b>${new Date(s.at).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" })}</b> <span class="muted">· ${s.tabs.length} tab${s.tabs.length === 1 ? "" : "s"}</span><div class="muted" style="font-size:13px;margin:3px 0 6px">${s.tabs.slice(0, 6).map((t) => esc((t.t || hostOf(t.u)).slice(0, 36))).join(" · ")}${s.tabs.length > 6 ? " …" : ""}</div><button class="btn btn-sm" type="button" data-s="${i}">Open these tabs</button></div>`).join("")}` });
  m.root.onclick = async (e) => { const b = e.target.closest("[data-s]"); if (!b) return; const s = all[+b.dataset.s]; m.close(); for (const t of s.tabs) await go(t.u, { newTab: true }); toast(`Opened ${s.tabs.length} tabs.`); };
}

// ================= open many links at once =================
const URL_RE = /https?:\/\/[^\s<>"')\]]+/gi;
function openMany(urls, go, title) {
  const uniq = [...new Set(urls.map((u) => u.replace(/[.,;:!?]+$/, "")))].slice(0, 60); if (!uniq.length) return toast("No links found.");
  const m = modal({ title: `${title} (${uniq.length})`, wide: true, body: `<div style="margin-bottom:8px"><button class="btn btn-sm" type="button" id="om-all">All</button> <button class="btn btn-sm" type="button" id="om-none">None</button></div><div style="max-height:50vh;overflow:auto">${uniq.map((u, i) => `<label class="check" style="display:flex;gap:8px;word-break:break-all"><input type="checkbox" data-i="${i}" ${i < 12 ? "checked" : ""}> <span>${esc(u)}</span></label>`).join("")}</div><p class="hint">Opening many pages at once can be slow, so the first twelve are ticked.</p>`, actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" type="button" id="om-go">Open ticked links</button>` });
  $("#om-all", m.root).onclick = () => m.root.querySelectorAll("[data-i]").forEach((c) => (c.checked = true)); $("#om-none", m.root).onclick = () => m.root.querySelectorAll("[data-i]").forEach((c) => (c.checked = false));
  $("#om-go", m.root).onclick = async () => { const pick = [...m.root.querySelectorAll("[data-i]:checked")].map((c) => uniq[+c.dataset.i]); m.close(); for (const u of pick) await go(u, { newTab: true }); toast(`Opened ${pick.length} pages.`); };
}
async function clipboardLinks(go) {
  let text = ""; try { text = await Promise.race([navigator.clipboard.readText(), new Promise((_, r) => setTimeout(() => r(), 900))]); } catch { return toast("Couldn't read the clipboard. Allow clipboard access, or paste into the address bar."); }
  openMany(text.match(URL_RE) || [], go, "Links in your clipboard");
}

// ================= bookmarks in and out =================
async function bookmarksAsMarkdown() {
  const list = (await kvGet("webBookmarks", [])) || []; if (!list.length) return toast("You have no bookmarks yet.");
  const tags = (await kvGet("webTags", {})) || {}; const byHost = new Map();
  for (const b of list) { const h = hostOf(b.url) || "other"; (byHost.get(h) || byHost.set(h, []).get(h)).push(b); }
  let md = `# Bookmarks\n\n${list.length} pages, exported ${new Date().toLocaleDateString()}\n\n`;
  for (const [h, bs] of [...byHost.entries()].sort((a, b) => b[1].length - a[1].length)) { md += `## ${h}\n\n`; for (const b of bs) { const t = tags[b.url]; md += `- [${(b.title || b.url).replace(/[\[\]]/g, "")}](${b.url})${t?.length ? " " + t.map((x) => "#" + String(x).replace(/\s+/g, "-")).join(" ") : ""}\n`; } md += "\n"; }
  download("kitsune-bookmarks.md", md, "text/markdown"); toast(`Saved ${list.length} bookmarks as Markdown.`);
}
function csvRows(text) { const rows = []; let row = [], cell = "", q = false; for (let i = 0; i < text.length; i++) { const c = text[i]; if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; } else if (c === '"') q = true; else if (c === ",") { row.push(cell); cell = ""; } else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; } else if (c !== "\r") cell += c; } if (cell || row.length) { row.push(cell); rows.push(row); } return rows; }
function importCsv() {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".csv,text/csv";
  inp.onchange = async () => {
    try {
      const rows = csvRows(await inp.files[0].text()).filter((r) => r.some((c) => c.trim())); if (rows.length < 2) return toast("That file has no rows.");
      const head = rows[0].map((h) => h.trim().toLowerCase()), ui = head.findIndex((h) => /^(url|link|href|address)$/.test(h)), ti = head.findIndex((h) => /^(title|name)$/.test(h));
      if (ui < 0) return toast("Couldn't find a url column. The first row should name the columns, like url,title.");
      const list = (await kvGet("webBookmarks", [])) || [], have = new Set(list.map((b) => b.url)); let n = 0;
      for (const r of rows.slice(1)) { const u = (r[ui] || "").trim(); if (!/^https?:\/\//i.test(u) || have.has(u)) continue; list.unshift({ url: u, title: (ti >= 0 && r[ti]?.trim()) || hostOf(u), t: Date.now() }); have.add(u); n++; }
      await kvSet("webBookmarks", list); toast(n ? `Added ${n} bookmarks.` : "Nothing new to add: they're all bookmarked already.");
    } catch (e) { toast(e.message); }
  };
  inp.click();
}

// ================= words on this page =================
const STOP = new Set("the of and to a in is that it for as with was on be by this are at from or an have not but they his her you all were we their which has had one can will its more about if there would what when so out up who said been also than into them some only other new these two may then like over such no my your our after how any those most just do does did could should while where between because very".split(" "));
function topWords(t) {
  const text = (t.doc?.body?.textContent || "").toLowerCase(); if (text.length < 100) return toast("Open a page with some text first.");
  const counts = new Map(); for (const w of text.match(/[\p{L}][\p{L}'’-]{2,}/gu) || []) { if (STOP.has(w) || /^\d/.test(w)) continue; counts.set(w, (counts.get(w) || 0) + 1); }
  const top = [...counts.entries()].filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1]).slice(0, 40); if (!top.length) return toast("No repeated words to show.");
  const max = top[0][1], total = [...counts.values()].reduce((a, b) => a + b, 0);
  modal({ title: "Most-used words on this page", body: `<p class="hint" style="margin-top:0">${total.toLocaleString()} words counted (common words left out).</p>${top.map(([w, c]) => `<div style="display:flex;gap:8px;align-items:center;margin:3px 0"><span style="width:9em;overflow:hidden;text-overflow:ellipsis">${esc(w)}</span><span style="flex:1;height:12px;background:rgba(127,127,160,.2);border-radius:6px;overflow:hidden"><i style="display:block;height:100%;width:${(c / max) * 100}%;background:var(--accent,#f2a03f)"></i></span><b style="width:3em;text-align:right">${c}</b></div>`).join("")}` });
}

// ================= offline notice =================
let netWired = false;
function wireNet(go, T) {
  if (netWired) return; netWired = true;
  addEventListener("offline", () => { if (location.hash.startsWith("#web")) toast("You're offline. Pages you've already opened still work.", { ms: 5000 }); });
  addEventListener("online", () => { if (!location.hash.startsWith("#web")) return; const t = T(); toast("Back online.", { ms: 5000, ...(t?.url ? { action: "Reload this page", onAction: () => go(t.url, { push: false, fresh: true }) } : {}) }); });
}

function items({ T, B, go }) {
  startSnaps(B); wireNet(go, T);
  return [
    { label: "Search everything I've read…", icon: "search", run: () => searchEverything(go) },
    { label: on("kitsune.webNoIndex") ? "Remember the pages I read: off (turn on)" : "Remember the pages I read: on (turn off)", icon: "sliders", run: () => { const off = flip("kitsune.webNoIndex"); toast(off ? "Pages won't be remembered from now on." : "Pages you read are remembered on this device, so you can search them later."); } },
    { label: "Earlier sets of tabs…", icon: "clock", run: () => earlierTabs(go) },
    { label: "Open every link in the clipboard…", icon: "link", run: () => clipboardLinks(go) },
    { label: "Open the links in the selected text…", icon: "link", run: () => { const s = getSelection(); const sel = [...(document.querySelectorAll("*"))].find((e) => e.shadowRoot && e.shadowRoot.querySelector(".kb-html"))?.shadowRoot?.getSelection?.()?.toString() || s?.toString() || ""; openMany(sel.match(URL_RE) || [], go, "Links in the selection"); } },
    { label: "Export bookmarks as Markdown", icon: "download", run: bookmarksAsMarkdown },
    { label: "Import bookmarks from a CSV (Pocket, Raindrop, Chrome)…", icon: "upload", run: importCsv },
    { label: on("kitsune.webReuseTab") ? "Reuse a tab that already has the page: on (turn off)" : "Reuse a tab that already has the page: off (turn on)", icon: "pages", run: () => { const v = flip("kitsune.webReuseTab"); toast(v ? "Opening a page that's already open jumps to that tab." : "Pages always open where you ask."); } },
    { label: "Most-used words on this page", icon: "chart", run: () => topWords(T()) },
  ];
}

return { indexPage, items };
})();

// --- webplus12.js (WP12) ---
export const WP12 = (() => {
// Kitsune Browser, v121:
//  - your search words stay highlighted on the pages you open from a search
//  - a tab overview: every open tab as a card, with switching and closing
//  - a back-to-top button on long pages
//  - copy a rich link (title as a clickable link, for documents and chats)
//  - read just the selected text in a clean, printable view

const on = (k) => localStorage.getItem(k) === "1";
const flip = (k) => { const v = !on(k); try { v ? localStorage.setItem(k, "1") : localStorage.removeItem(k); } catch {} return v; };
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
const STOP = new Set("the and for with that this from what how why who are was were you your his her its our not but can will a an of to in on at by is it be as or".split(" "));

// ---------- search words on result pages ----------
const QP = ["q", "query", "p", "wd", "text", "search", "keyword", "k"];
function queryOf(url) {
  try { const u = new URL(url); for (const k of QP) { const v = u.searchParams.get(k); if (v && v.trim().length > 1) return v.trim(); } } catch {} return "";
}
function afterRender({ root, t, hostEl, B }) {
  try { searchWords(root, t); } catch {}
  try { backToTop(hostEl, B); } catch {}
}
function searchWords(root, t) {
  if (!t?.url || on("kitsune.webNoTerms")) return;
  const q = queryOf(t.url);
  if (q) { t._sq = { q, host: hostOf(t.url), at: Date.now() }; return; }
  const s = t._sq; if (!s || Date.now() - s.at > 20 * 60_000) return;
  const terms = [...new Set(s.q.toLowerCase().replace(/["'“”]/g, "").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w) && !w.includes(":")))].slice(0, 8);
  if (!terms.length || !root?.querySelector) return;
  if (!root.querySelector("#kbterms-style")) { const st = document.createElement("style"); st.id = "kbterms-style"; st.textContent = "::highlight(kb-terms){background:rgba(255,213,74,.55);color:inherit}"; (root.querySelector(".kb-html") || root).append(st); }
  const re = new RegExp("(" + terms.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi");
  const ranges = [], walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement?.closest("script,style,noscript,head") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  let n; while ((n = walker.nextNode()) && ranges.length < 600) { re.lastIndex = 0; let m; while ((m = re.exec(n.nodeValue)) && ranges.length < 600) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); ranges.push(r); } }
  if (!ranges.length) return;
  try { CSS.highlights.set("kb-terms", new Highlight(...ranges)); } catch { return; }
  toast(`Your search words are highlighted (${ranges.length}).`, { ms: 4000, action: "Clear", onAction: () => { try { CSS.highlights.delete("kb-terms"); } catch {} } });
}

// ---------- back to top ----------
function backToTop(sc, B) {
  if (!sc || on("kitsune.webNoTopBtn")) return; $("#kb-top", B.view)?.remove();
  const b = document.createElement("button"); b.id = "kb-top"; b.type = "button"; b.setAttribute("aria-label", "Back to the top"); b.textContent = "↑";
  b.style.cssText = "position:absolute;left:14px;bottom:14px;z-index:20;width:40px;height:40px;border-radius:50%;border:1px solid var(--line,#3a3e66);background:var(--surface,#1c1d33);color:inherit;font:700 18px system-ui;cursor:pointer;opacity:0;pointer-events:none;transition:opacity .2s;box-shadow:0 6px 18px rgba(0,0,0,.3)";
  b.onclick = () => sc.scrollTo({ top: 0, behavior: "smooth" });
  ($("#kb-body", B.view) || B.view).append(b);
  const paint = () => { const show = sc.scrollTop > sc.clientHeight * 2; b.style.opacity = show ? ".9" : "0"; b.style.pointerEvents = show ? "auto" : "none"; };
  sc.addEventListener("scroll", paint, { passive: true }); paint();
}

// ---------- tab overview ----------
function overview({ B, showTab }) {
  const draw = () => B.tabs.map((t, i) => {
    const desc = t.data?.html?.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']{0,180})/i)?.[1] || "";
    return `<div class="tov-card ${i === B.active ? "on" : ""}" data-i="${i}" role="button" tabindex="0" style="position:relative;border:1px solid ${i === B.active ? "var(--accent,#f2a03f)" : "rgba(127,127,160,.35)"};border-radius:12px;padding:10px 12px;cursor:pointer;min-height:110px;display:flex;flex-direction:column;gap:4px;background:rgba(127,127,160,.06)">
      <div style="display:flex;gap:8px;align-items:center">${t.url ? `<img src="${esc((() => { try { return new URL("/favicon.ico", t.url).href; } catch { return ""; } })())}" alt="" width="16" height="16" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}<b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t.custom || t.title || "New tab")}</b>${t.pinned ? "📌" : ""}<button type="button" data-x="${i}" aria-label="Close tab" style="border:0;background:none;color:inherit;font-size:16px;cursor:pointer">×</button></div>
      <small class="muted" style="word-break:break-all">${esc(t.url ? hostOf(t.url) : "Start page")}</small>
      <small style="opacity:.75;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(desc)}</small></div>`;
  }).join("");
  const m = modal({ title: `All tabs (${B.tabs.length})`, wide: true, body: `<input class="field" id="tov-q" type="search" placeholder="Filter tabs" style="width:100%;margin-bottom:10px"><div id="tov-g" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px">${draw()}</div>` });
  const g = $("#tov-g", m.root);
  $("#tov-q", m.root).oninput = (e) => { const q = e.target.value.toLowerCase(); g.querySelectorAll(".tov-card").forEach((c) => { const t = B.tabs[+c.dataset.i]; c.style.display = !q || `${t.title} ${t.custom || ""} ${t.url || ""}`.toLowerCase().includes(q) ? "" : "none"; }); };
  m.root.onclick = (e) => {
    const x = e.target.closest("[data-x]"); if (x) { e.stopPropagation(); $(`#kb-tabs [data-close="${x.dataset.x}"]`, B.view)?.click(); setTimeout(() => { if (B.tabs.length) { g.innerHTML = draw(); m.root.querySelector(".modal-head h2, h2") && (m.root.querySelector("h2").textContent = `All tabs (${B.tabs.length})`); } else m.close(); }, 60); return; }
    const c = e.target.closest(".tov-card"); if (c) { B.active = +c.dataset.i; m.close(); showTab(); }
  };
}

// ---------- rich link, selection reader ----------
async function richLink(t) {
  if (!t.url) return toast("Open a page first.");
  const title = t.custom || t.title || t.url, html = `<a href="${esc(t.url)}">${esc(title)}</a>`, text = `${title} ${t.url}`;
  try { await navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([text], { type: "text/plain" }) })]); toast("Copied a rich link: paste it into a document or chat and the title becomes the link."); }
  catch { try { await navigator.clipboard.writeText(text); toast("Copied the title and link."); } catch { toast("Couldn't copy."); } }
}
function selectionReader(getSel, t) {
  const sel = getSel(); if (!sel?.rangeCount || sel.isCollapsed) return toast("Select the part of the page you want to read first.");
  const box = document.createElement("div"); for (let i = 0; i < sel.rangeCount; i++) box.append(sel.getRangeAt(i).cloneContents());
  box.querySelectorAll("script,style,iframe,form,button,input,nav").forEach((n) => n.remove());
  box.querySelectorAll("*").forEach((el) => { for (const a of [...el.attributes]) if (/^on/i.test(a.name)) el.removeAttribute(a.name); });
  const m = modal({ title: "Just this part", wide: true, body: `<p class="muted" style="margin-top:0">${esc(t.title || "")} · ${esc(hostOf(t.url))}</p><article id="sr-a" style="font:18px/1.7 Georgia,serif;max-width:40rem;margin:0 auto">${box.innerHTML}</article><p style="margin-top:14px"><button class="btn" type="button" id="sr-p">Print or save as PDF</button> <button class="btn" type="button" id="sr-c">Copy text</button></p>` });
  m.root.querySelectorAll("#sr-a img").forEach((i) => { i.style.maxWidth = "100%"; i.style.height = "auto"; });
  $("#sr-c", m.root).onclick = () => navigator.clipboard?.writeText($("#sr-a", m.root).innerText).then(() => toast("Copied."), () => toast("Couldn't copy."));
  $("#sr-p", m.root).onclick = () => { const w = open("", "_blank"); if (!w) return toast("Allow pop-ups to print."); w.document.write(`<!doctype html><meta charset="utf-8"><title>${esc(t.title || "")}</title><style>body{font:12pt/1.6 Georgia,serif;max-width:40rem;margin:2cm auto}img{max-width:100%}</style><h1>${esc(t.title || "")}</h1><p><small>${esc(t.url)}</small></p>${$("#sr-a", m.root).innerHTML}`); w.document.close(); w.focus(); setTimeout(() => w.print(), 300); };
}

function items({ T, B, showTab, getSel }) {
  return [
    { label: "Tab overview (all tabs as cards)…", icon: "grid", run: () => overview({ B, showTab }) },
    { label: "Copy as a rich link (title links to the page)", icon: "link", run: () => richLink(T()) },
    { label: "Read just the selected part…", icon: "book", run: () => selectionReader(getSel, T()) },
    { label: on("kitsune.webNoTerms") ? "Highlight my search words on results: off (turn on)" : "Highlight my search words on results: on (turn off)", icon: "search", run: () => { const off = flip("kitsune.webNoTerms"); toast(off ? "Search words won't be highlighted." : "Pages you open from a search show your search words highlighted."); } },
    { label: on("kitsune.webNoTopBtn") ? "Back-to-top button: off (turn on)" : "Back-to-top button: on (turn off)", icon: "back", run: () => { const off = flip("kitsune.webNoTopBtn"); toast(off ? "Back-to-top button off." : "Long pages get a back-to-top button."); } },
  ];
}

return { afterRender, items };
})();

// --- webplus13.js (WP13) ---
export const WP13 = (() => {
// Kitsune Browser, v122:
//  - spoiler and word filter: paragraphs, list items and cards that mention words you choose are blurred until you tap
//  - full screen browsing
//  - a picture gallery of everything on the page, with sizes and saving
//  - tables copied as Markdown
//  - a break reminder while you browse

const words = () => { try { return JSON.parse(localStorage.getItem("kitsune.webFilterWords") || "[]"); } catch { return []; } };
const setWords = (l) => { try { localStorage.setItem("kitsune.webFilterWords", JSON.stringify(l)); } catch {} };

// ---------- spoiler / word filter ----------
function filterPage(root) {
  const list = words(); if (!list.length || !root?.querySelector) return 0;
  if (!root.querySelector("#kbfilter-style")) { const st = document.createElement("style"); st.id = "kbfilter-style"; st.textContent = `.kb-filtered{filter:blur(7px);cursor:pointer;transition:filter .2s;position:relative}.kb-filtered::after{content:"Hidden: mentions a word you filter · tap to show";position:absolute;inset:auto 0 0 0;font:600 11px system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.6);padding:2px 6px;filter:none}.kb-filtered.kb-shown{filter:none}.kb-filtered.kb-shown::after{display:none}`; (root.querySelector(".kb-html") || root).append(st); }
  const re = new RegExp("\\b(" + list.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")\\b", "i");
  const blocks = new Set(), walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement?.closest("script,style,.kb-filtered,head,title") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  let n; while ((n = walker.nextNode())) { if (re.test(n.nodeValue)) { const b = n.parentElement?.closest("p, li, blockquote, figcaption, h1, h2, h3, h4, td, article, [class*=card], [class*=comment], [class*=post]"); if (b && !b.closest("body > *:only-child > *:only-child")) blocks.add(b); } }
  for (const b of blocks) { b.classList.add("kb-filtered"); b.addEventListener("click", (e) => { if (!b.classList.contains("kb-shown")) { e.preventDefault(); e.stopPropagation(); b.classList.add("kb-shown"); } }, { capture: true }); }
  return blocks.size;
}
function filterDialog(reapply) {
  const m = modal({ title: "Spoiler and word filter", body: `<p class="muted" style="margin-top:0">Paragraphs, list items and cards that mention any of these words are blurred until you tap them. Handy for spoilers. One word or phrase per line.</p><textarea class="field" id="wf-t" style="width:100%;min-height:150px" placeholder="final episode\nwho dies\nchapter 140">${esc(words().join("\n"))}</textarea>`, actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" type="button" id="wf-ok">Save</button>` });
  $("#wf-ok", m.root).onclick = () => { const l = [...new Set($("#wf-t", m.root).value.split("\n").map((x) => x.trim()).filter(Boolean))].slice(0, 200); setWords(l); m.close(); const n = reapply(); toast(l.length ? `Filtering ${l.length} word${l.length === 1 ? "" : "s"}.${n ? ` ${n} part${n === 1 ? "" : "s"} of this page hidden.` : ""}` : "Word filter off."); };
}

// ---------- full screen ----------
function fullScreen(B) {
  const el = $("#kb", B.view); if (!el) return;
  if (document.fullscreenElement) return document.exitFullscreen?.();
  (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el)?.then?.(() => toast("Full screen. Press Esc to leave.", { ms: 2500 })).catch(() => toast("This device won't go full screen here."));
}

// ---------- picture gallery ----------
function gallery(root, t) {
  const imgs = [...new Map([...(root?.querySelectorAll("img") || [])].map((i) => [i.currentSrc || i.src, i]).filter(([s]) => s && !s.startsWith("data:")))].map(([src, i]) => ({ src, alt: i.alt || "", w: i.naturalWidth, h: i.naturalHeight })).filter((x) => !x.w || x.w >= 60 || x.h >= 60);
  if (!imgs.length) return toast("There are no pictures on this page.");
  const m = modal({ title: `Pictures on this page (${imgs.length})`, wide: true, body: `<div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap"><button class="btn btn-sm" type="button" data-sz="0">All</button><button class="btn btn-sm" type="button" data-sz="400">Large only</button></div><div id="pg-g" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${imgs.map((x, i) => `<figure data-w="${x.w}" style="margin:0;border:1px solid rgba(127,127,160,.3);border-radius:8px;overflow:hidden;background:rgba(127,127,160,.08)"><a href="${esc(x.src)}" target="_blank" rel="noopener"><img src="${esc(x.src)}" alt="${esc(x.alt)}" loading="lazy" referrerpolicy="no-referrer" style="width:100%;height:130px;object-fit:cover;display:block"></a><figcaption style="font-size:11px;padding:4px 6px;display:flex;justify-content:space-between;gap:6px"><span>${x.w ? `${x.w}×${x.h}` : ""}</span><button type="button" data-save="${i}" style="border:0;background:none;color:inherit;cursor:pointer;font-size:11px;text-decoration:underline">save</button></figcaption></figure>`).join("")}</div>` });
  m.root.onclick = async (e) => {
    const sz = e.target.closest("[data-sz]"); if (sz) { const min = +sz.dataset.sz; m.root.querySelectorAll("#pg-g figure").forEach((f) => (f.style.display = !min || +f.dataset.w >= min ? "" : "none")); return; }
    const s = e.target.closest("[data-save]"); if (!s) return; const x = imgs[+s.dataset.save];
    try { let r = await fetch(x.src).catch(() => null); if (!r?.ok) r = await fetch("/api/browse/img?url=" + encodeURIComponent(x.src)); if (!r.ok) throw 0; const b = await r.blob(); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = (x.src.split("/").pop().split("?")[0] || "picture") .slice(0, 80); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); }
    catch { open(x.src, "_blank", "noopener"); }
  };
  void t;
}

// ---------- tables as Markdown ----------
function tablesMarkdown(root) {
  const tables = [...(root?.querySelectorAll("table") || [])].filter((tb) => tb.rows.length > 1); if (!tables.length) return toast("There are no tables on this page.");
  const cell = (c) => (c.textContent || "").replace(/\s+/g, " ").replace(/\|/g, "\\|").trim();
  const md = tables.slice(0, 20).map((tb, k) => { const rows = [...tb.rows].map((r) => [...r.cells].map(cell)); const n = Math.max(...rows.map((r) => r.length)); const pad = (r) => [...r, ...Array(n - r.length).fill("")]; const cap = tb.caption?.textContent?.trim(); return `${cap ? `**${cap}**\n\n` : tables.length > 1 ? `**Table ${k + 1}**\n\n` : ""}| ${pad(rows[0]).join(" | ")} |\n| ${Array(n).fill("---").join(" | ")} |\n${rows.slice(1).map((r) => `| ${pad(r).join(" | ")} |`).join("\n")}`; }).join("\n\n");
  navigator.clipboard?.writeText(md).then(() => toast(`Copied ${Math.min(tables.length, 20)} table${tables.length === 1 ? "" : "s"} as Markdown.`)).catch(() => toast("Couldn't copy."));
}

// ---------- break reminder ----------
let breakT = null;
function breakReminder() {
  if (breakT) { clearInterval(breakT); breakT = null; try { localStorage.removeItem("kitsune.webBreak"); } catch {} return toast("Break reminder off."); }
  const min = +prompt("Remind me to take a break every how many minutes?", "30"); if (!min || min < 5) return;
  try { localStorage.setItem("kitsune.webBreak", String(min)); } catch {}
  let used = 0; breakT = setInterval(() => { if (document.hidden || !location.hash.startsWith("#web")) return; used++; if (used >= min) { used = 0; toast(`You've been browsing for ${min} minutes. Look at something far away for a moment, and stretch.`, { ms: 12000 }); } }, 60_000);
  toast(`I'll remind you every ${min} minutes of browsing.`);
}

function items({ T, B, root, refilter }) {
  const n = words().length;
  return [
    { label: n ? `Spoiler and word filter (${n} word${n === 1 ? "" : "s"})…` : "Spoiler and word filter…", icon: "sliders", run: () => filterDialog(refilter) },
    { label: "Full screen (Esc to leave)", icon: "expand", run: () => fullScreen(B) },
    { label: "Picture gallery…", icon: "grid", run: () => gallery(root(), T()) },
    { label: "Copy tables as Markdown", icon: "edit", run: () => tablesMarkdown(root()) },
    { label: breakT ? "Break reminder: on (turn off)" : "Break reminder…", icon: "clock", run: breakReminder },
  ];
}

return { filterPage, items };
})();

// --- webplus14.js (WP14) ---
export const WP14 = (() => {
// Kitsune Browser, v123:
//  - "About this site": who runs it (Wikidata and Wikipedia), when the domain was registered (RDAP), and what it's built on
//  - convert this page: prices into your currency, °F/°C, and imperial or metric measures, written in beside the originals

const get = async (url) => { const r = await fetch("/api/browse?url=" + encodeURIComponent(url)); if (!r.ok) throw new Error(r.status); const j = await r.json(); if (!j.text || (j.status && j.status >= 400)) throw new Error("bad"); return JSON.parse(j.text); };
const hostOf = (u) => { try { return new URL(u).hostname; } catch { return ""; } };
const regOf = (h) => { const p = h.split("."); return p.length > 2 && /^(co|com|org|net|ac|gov|edu)$/.test(p[p.length - 2]) ? p.slice(-3).join(".") : p.slice(-2).join("."); };
const when = (s) => { const d = new Date(s); return isNaN(d) ? "" : d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }); };

// ---------- about this site ----------
async function wikidataFor(h) {
  const reg = regOf(h), tries = [`https://www.${reg}/`, `https://${reg}/`, `https://${h}/`, `http://www.${reg}/`, `https://www.${reg}`, `https://${reg}`];
  for (const u of [...new Set(tries)]) {
    try { const j = await get(`https://www.wikidata.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent("haswbstatement:P856=" + u)}&format=json&srlimit=1`); const q = j.query?.search?.[0]?.title; if (q) return q; } catch {}
  }
  return null;
}
async function about(t) {
  if (!t.url) return toast("Open a page first.");
  const h = hostOf(t.url), reg = regOf(h);
  const m = modal({ title: `About ${reg}`, wide: true, body: `<div id="ab-b"><p class="status">Looking it up…</p></div>` });
  const out = { sections: [] };
  const [qid, rdap] = await Promise.all([wikidataFor(h).catch(() => null), get(`https://rdap.org/domain/${reg}`).catch(() => null)]);
  let ent = null, labels = {};
  if (qid) {
    try {
      const j = await get(`https://www.wikidata.org/wiki/Special:EntityData/${qid}.json`); ent = j.entities?.[qid];
      const ids = ["P31", "P17", "P127", "P749", "P112", "P159"].flatMap((p) => (ent?.claims?.[p] || []).slice(0, 3).map((c) => c.mainsnak?.datavalue?.value?.id)).filter(Boolean);
      if (ids.length) { const L = await get(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${ids.join("|")}&props=labels&languages=en|mul&format=json`); for (const [k, v] of Object.entries(L.entities || {})) labels[k] = v.labels?.en?.value || v.labels?.mul?.value || k; }
    } catch {}
  }
  const pick = (o) => (o?.en || o?.mul || Object.values(o || {})[0])?.value || "";
  const claimIds = (p) => (ent?.claims?.[p] || []).map((c) => c.mainsnak?.datavalue?.value?.id).filter(Boolean).map((id) => labels[id] || id);
  const claimTime = (p) => { const v = ent?.claims?.[p]?.[0]?.mainsnak?.datavalue?.value?.time; return v ? v.replace(/^\+/, "").slice(0, 4) : ""; };
  let wiki = null; const wtitle = ent?.sitelinks?.enwiki?.title;
  if (wtitle) { try { const r = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wtitle.replace(/ /g, "_"))}`); if (r.ok) wiki = await r.json(); } catch {} }
  const ev = (k) => rdap?.events?.find((e) => e.eventAction === k)?.eventDate;
  const registrar = rdap?.entities?.find((e) => (e.roles || []).includes("registrar"))?.vcardArray?.[1]?.find((x) => x[0] === "fn")?.[3];
  const age = ev("registration") ? Math.floor((Date.now() - Date.parse(ev("registration"))) / (365.25 * 864e5)) : null;
  const rows = [
    ent && ["What it is", claimIds("P31").join(", ")], ent && ["Owned by", [...claimIds("P127"), ...claimIds("P749")].join(", ")], ent && ["Founded by", claimIds("P112").join(", ")],
    ent && ["Country", claimIds("P17").join(", ")], ent && ["Headquarters", claimIds("P159").join(", ")], ent && ["Started", claimTime("P571")],
    ev("registration") && ["Domain registered", `${when(ev("registration"))}${age != null ? ` (${age} year${age === 1 ? "" : "s"} ago)` : ""}`], ev("expiration") && ["Domain renews by", when(ev("expiration"))], registrar && ["Registrar", registrar],
    ["Connection", t.url.startsWith("https:") ? "Encrypted (https)" : "Not encrypted (http)"],
  ].filter((r) => r && r[1]);
  const young = age != null && age < 1;
  $("#ab-b", m.root).innerHTML = `${wiki?.thumbnail?.source ? `<img src="${esc(wiki.thumbnail.source)}" alt="" style="float:right;max-width:120px;margin:0 0 8px 12px;border-radius:8px">` : ""}
    <h3 style="margin:0">${esc(pick(ent?.labels) || reg)}</h3><p class="muted" style="margin:2px 0 10px">${esc(pick(ent?.descriptions) || "")}</p>
    ${wiki?.extract ? `<p>${esc(wiki.extract)}</p><p><a href="${esc(wiki.content_urls?.desktop?.page || "")}" target="_blank" rel="noopener">Read more on Wikipedia</a></p>` : !ent ? `<p class="muted">Wikipedia and Wikidata don't have an entry for this site, which is normal for small sites, shops and personal pages.</p>` : ""}
    ${young ? `<p style="padding:8px 10px;border-radius:8px;background:rgba(229,83,75,.15)">This domain was registered less than a year ago. Most new sites are fine, but scam and copycat sites are usually new, so be careful with payments and passwords.</p>` : ""}
    <table style="width:100%;font-size:14px;border-collapse:collapse;clear:both">${rows.map(([k, v]) => `<tr><td style="padding:5px 8px 5px 0;opacity:.7;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:5px 0">${esc(v)}</td></tr>`).join("")}</table>
    <p class="hint">From Wikidata, Wikipedia and the public domain registry (RDAP). ${qid ? `<a href="https://www.wikidata.org/wiki/${esc(qid)}" target="_blank" rel="noopener">${esc(qid)}</a>` : ""}</p>`;
}

// ---------- convert this page ----------
const CUR = { "$": "USD", "US$": "USD", "€": "EUR", "£": "GBP", "¥": "JPY", "₩": "KRW", "₹": "INR", "C$": "CAD", "A$": "AUD", "CHF": "CHF", "R$": "BRL", "kr": "SEK" };
async function convertPage(root) {
  if (!root?.querySelector) return;
  const target = (localStorage.getItem("kitsune.convertTo") || (Intl.NumberFormat().resolvedOptions().locale.includes("US") ? "USD" : "EUR")).toUpperCase();
  const metric = localStorage.getItem("kitsune.convertMetric") !== "0";
  let rates = {};
  try { const r = await fetch(`https://api.frankfurter.dev/v1/latest?base=${target}`); if (r.ok) rates = (await r.json()).rates || {}; } catch {}
  const fmt = (n, c) => { try { return new Intl.NumberFormat(undefined, { style: "currency", currency: c, maximumFractionDigits: n < 100 ? 2 : 0 }).format(n); } catch { return n.toFixed(2) + " " + c; } };
  const num = (s) => parseFloat(s.replace(/,(?=\d{3}\b)/g, "").replace(/\s/g, ""));
  const RULES = [
    [/(US\$|C\$|A\$|R\$|[$€£¥₩₹])\s?(\d[\d,]*(?:\.\d+)?)/g, (m, sym, v) => { const c = CUR[sym]; if (!c || c === target || !rates[c]) return null; return fmt(num(v) / rates[c], target); }],
    [/(\d[\d,]*(?:\.\d+)?)\s?(USD|EUR|GBP|JPY|CAD|AUD|CHF|INR|KRW|BRL|SEK)\b/g, (m, v, c) => { if (c === target || !rates[c]) return null; return fmt(num(v) / rates[c], target); }],
    [/(-?\d+(?:\.\d+)?)\s?°\s?([FC])\b/g, (m, v, u) => { const n = +v; if (u === "F" && metric) return `${Math.round(((n - 32) * 5) / 9)}°C`; if (u === "C" && !metric) return `${Math.round((n * 9) / 5 + 32)}°F`; return null; }],
    [/(\d[\d,]*(?:\.\d+)?)\s?(miles?|mi|feet|foot|ft|inch(?:es)?|in\b|pounds?|lbs?|ounces?|oz|gallons?|gal|mph)\b/gi, (m, v, u) => { if (!metric) return null; const n = num(v), k = u.toLowerCase(); const map = [[/^mi/, 1.609344, "km"], [/^(feet|foot|ft)/, 0.3048, "m"], [/^(inch|in)/, 2.54, "cm"], [/^(pound|lb)/, 0.45359237, "kg"], [/^(ounce|oz)/, 28.349523, "g"], [/^gal/, 3.785411784, "L"], [/^mph/, 1.609344, "km/h"]].find(([re]) => re.test(k)); if (!map) return null; const x = n * map[1]; return `${x >= 100 ? Math.round(x).toLocaleString() : +x.toFixed(1)} ${map[2]}`; }],
    [/(\d[\d,]*(?:\.\d+)?)\s?(km|kilometres?|kilometers?|kg|kilograms?|cm|centimetres?|centimeters?|litres?|liters?)\b/gi, (m, v, u) => { if (metric) return null; const n = num(v), k = u.toLowerCase(); const map = [[/^(km|kilomet)/, 0.621371, "mi"], [/^(kg|kilogram)/, 2.20462, "lb"], [/^(cm|centimet)/, 0.393701, "in"], [/^(litre|liter)/, 0.264172, "gal"]].find(([re]) => re.test(k)); if (!map) return null; const x = n * map[1]; return `${x >= 100 ? Math.round(x).toLocaleString() : +x.toFixed(1)} ${map[2]}`; }],
  ];
  root.querySelectorAll(".kb-conv").forEach((n) => n.remove());
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement?.closest("script,style,textarea,input,code,pre,.kb-conv") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  const jobs = []; let n;
  while ((n = walker.nextNode())) { const s = n.nodeValue; if (!/\d/.test(s)) continue; const found = []; for (const [re, fn] of RULES) { re.lastIndex = 0; let m; while ((m = re.exec(s))) { const out = fn(...m); if (out) found.push({ end: m.index + m[0].length, out }); } } if (found.length) jobs.push([n, found.sort((a, b) => b.end - a.end)]); }
  let count = 0;
  for (const [node, found] of jobs.slice(0, 800)) for (const f of found) {
    try { const after = node.splitText(f.end); const tag = document.createElement("span"); tag.className = "kb-conv"; tag.textContent = ` (≈ ${f.out})`; tag.style.cssText = "font-size:.85em;opacity:.75;background:rgba(127,200,127,.18);border-radius:4px;padding:0 3px"; after.parentNode.insertBefore(tag, after); count++; } catch {}
  }
  toast(count ? `Converted ${count} value${count === 1 ? "" : "s"} on this page (≈ in ${target}${metric ? ", metric" : ", imperial"}).` : "Found nothing to convert on this page.", count ? { action: "Undo", onAction: () => root.querySelectorAll(".kb-conv").forEach((x) => x.remove()) } : {});
}
function convertSettings() {
  const cur = (localStorage.getItem("kitsune.convertTo") || "").toUpperCase(), metric = localStorage.getItem("kitsune.convertMetric") !== "0";
  const m = modal({ title: "Conversion settings", body: `<label class="lbl">Show prices in</label><select class="field" id="cv-c">${["", "USD", "EUR", "GBP", "JPY", "CAD", "AUD", "CHF", "INR", "KRW", "BRL", "SEK", "CNY", "MXN", "SGD", "NZD"].map((c) => `<option value="${c}" ${c === cur ? "selected" : ""}>${c || "Automatic"}</option>`).join("")}</select><label class="lbl" style="margin-top:10px">Measurements</label><select class="field" id="cv-m"><option value="1" ${metric ? "selected" : ""}>Metric (km, kg, °C)</option><option value="0" ${!metric ? "selected" : ""}>Imperial (miles, lb, °F)</option></select>`, actions: `<button class="btn btn-accent" type="button" data-close>Done</button>` });
  $("#cv-c", m.root).onchange = (e) => { try { e.target.value ? localStorage.setItem("kitsune.convertTo", e.target.value) : localStorage.removeItem("kitsune.convertTo"); } catch {} };
  $("#cv-m", m.root).onchange = (e) => { try { localStorage.setItem("kitsune.convertMetric", e.target.value); } catch {} };
}

function items({ T, root }) {
  return [
    { label: "About this site (who runs it, how old it is)…", icon: "info", run: () => about(T()) },
    { label: "Convert prices and measures on this page", icon: "sliders", run: () => convertPage(root()) },
    { label: "Conversion settings (currency, metric or imperial)…", icon: "sliders", run: convertSettings },
  ];
}

return { items };
})();

// --- webplus15.js (WP15) ---
export const WP15 = (() => {
// Kitsune Browser, v124:
//  - how old a page is: articles show when they were published (and updated), so old news doesn't pass as new
//  - find related pages, and check a claim with fact-checkers
//  - touch-friendly links and buttons, and reduced motion (no animations or transitions)
//  - battery saver: when the battery is low, background loading and heavy extras pause by themselves

const on = (k) => localStorage.getItem(k) === "1";
const flip = (k) => { const v = !on(k); try { v ? localStorage.setItem(k, "1") : localStorage.removeItem(k); } catch {} return v; };

// ---------- publication date ----------
function pageDates(html) {
  if (!html) return {};
  const d = new DOMParser().parseFromString(html.slice(0, 400000), "text/html"), meta = (sel) => d.querySelector(sel)?.getAttribute("content") || "";
  let pub = meta('meta[property="article:published_time"]') || meta('meta[name="date"]') || meta('meta[itemprop="datePublished"]') || meta('meta[name="pubdate"]') || meta('meta[name="publish-date"]') || meta('meta[name="DC.date.issued"]') || meta('meta[name="citation_publication_date"]');
  let upd = meta('meta[property="article:modified_time"]') || meta('meta[property="og:updated_time"]') || meta('meta[itemprop="dateModified"]');
  if (!pub || !upd) for (const s of d.querySelectorAll('script[type="application/ld+json"]')) {
    try { const walk = (o) => { if (!o || typeof o !== "object") return; if (Array.isArray(o)) return o.forEach(walk); if (o.datePublished && !pub) pub = o.datePublished; if (o.dateModified && !upd) upd = o.dateModified; if (o["@graph"]) walk(o["@graph"]); }; walk(JSON.parse(s.textContent)); } catch {}
  }
  if (!pub) pub = d.querySelector("article time[datetime], time[pubdate], time[itemprop=datePublished]")?.getAttribute("datetime") || "";
  const ok = (s) => { const t = Date.parse(s); return isNaN(t) || t > Date.now() + 864e5 || t < Date.parse("1990-01-01") ? null : t; };
  return { pub: ok(pub), upd: ok(upd) };
}
const ago = (t) => { const days = (Date.now() - t) / 864e5; if (days < 1) return "today"; if (days < 2) return "yesterday"; if (days < 45) return `${Math.round(days)} days ago`; if (days < 600) return `${Math.round(days / 30.4)} months ago`; const y = days / 365.25; return `${y < 10 ? y.toFixed(1).replace(/\.0$/, "") : Math.round(y)} years ago`; };
function afterRender({ t, B }) {
  $("#kb-age", B.view)?.remove(); if (!t?.data?.html || on("kitsune.webNoAge")) return;
  const { pub, upd } = pageDates(t.data.html); if (!pub) return;
  const old = Date.now() - pub > 2 * 365.25 * 864e5;
  const el = document.createElement("button"); el.id = "kb-age"; el.type = "button"; el.title = "When this page was published. Click to hide.";
  el.textContent = `Published ${new Date(pub).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })} · ${ago(pub)}${upd && upd - pub > 7 * 864e5 ? ` · updated ${ago(upd)}` : ""}`;
  el.style.cssText = `position:absolute;left:50%;transform:translateX(-50%);top:10px;z-index:19;font:600 11.5px system-ui,sans-serif;padding:4px 10px;border-radius:99px;border:1px solid ${old ? "rgba(229,83,75,.6)" : "var(--line,#3a3e66)"};background:${old ? "rgba(229,83,75,.16)" : "color-mix(in srgb, var(--surface,#222) 88%, transparent)"};color:inherit;cursor:pointer;max-width:calc(100% - 140px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis`;
  el.onclick = () => el.remove();
  ($("#kb-body", B.view) || B.view).append(el);
  setTimeout(() => { if (el.isConnected && !old) el.style.opacity = ".55"; }, 8000);
}

// ---------- related pages, fact checks ----------
const STOP = new Set("the a an of and to in on for with by at from is are was were be this that it as or how why what who your you our we their his her its about into over".split(" "));
function keywords(t) { const title = (t.title || "").replace(/\s[-|·–—:]\s.*$/, ""); return title.split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w.toLowerCase())).slice(0, 8).join(" "); }

// ---------- comfort ----------
const COMFORT_CSS = { touch: `a, button, [role=button], input, select, summary { min-height: 40px; } a { padding-block: 4px; } nav a, li > a { display: inline-block; }`, motion: `*, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; } video[autoplay] { display: none !important; }` };
function applyComfort(root) {
  if (!root?.querySelector) return; root.querySelector("#kbcomfort-style")?.remove();
  const css = (on("kitsune.webTouch") ? COMFORT_CSS.touch : "") + (on("kitsune.webNoMotion") || matchMedia("(prefers-reduced-motion: reduce)").matches ? COMFORT_CSS.motion : ""); if (!css) return;
  const st = document.createElement("style"); st.id = "kbcomfort-style"; st.textContent = css; (root.querySelector(".kb-html") || root).append(st);
}

// ---------- battery saver ----------
let battWired = false;
async function batterySaver() {
  if (battWired || !navigator.getBattery || on("kitsune.webNoBatterySaver")) return; battWired = true;
  try {
    const b = await navigator.getBattery(); let saving = false;
    const check = () => {
      const low = !b.charging && b.level <= 0.2;
      if (low && !saving) { saving = true; try { if (localStorage.getItem("kitsune.webNoPrefetch") !== "1") { localStorage.setItem("kitsune.webNoPrefetch", "1"); localStorage.setItem("kitsune.batterySet", "1"); } } catch {} toast("Battery is low, so Kitsune stopped loading links ahead. It turns back on when you charge.", { ms: 6000 }); }
      if (!low && saving) { saving = false; try { if (localStorage.getItem("kitsune.batterySet") === "1") { localStorage.removeItem("kitsune.webNoPrefetch"); localStorage.removeItem("kitsune.batterySet"); } } catch {} }
    };
    b.addEventListener("levelchange", check); b.addEventListener("chargingchange", check); check();
  } catch {}
}

function items({ T, go, root }) {
  batterySaver();
  return [
    { label: "Find pages related to this one", icon: "search", run: () => { const k = keywords(T()); if (!k) return toast("This page has no title to search with."); go(k, { newTab: true }); } },
    { label: "Check this with fact-checkers", icon: "search", run: () => { const k = keywords(T()); if (!k) return toast("Open a page first."); go(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(k + " site:snopes.com OR site:politifact.com OR site:fullfact.org OR site:apnews.com/ap-fact-check OR site:reuters.com/fact-check")}`, { newTab: true }); } },
    { label: on("kitsune.webNoAge") ? "Show when pages were published: off (turn on)" : "Show when pages were published: on (turn off)", icon: "clock", run: () => { const off = flip("kitsune.webNoAge"); toast(off ? "Publication dates hidden." : "Articles show when they were published."); } },
    { label: on("kitsune.webTouch") ? "Touch-friendly links and buttons: on (turn off)" : "Touch-friendly links and buttons", icon: "sliders", run: () => { const v = flip("kitsune.webTouch"); applyComfort(root()); toast(v ? "Links and buttons are bigger and easier to tap." : "Links and buttons back to normal."); } },
    { label: on("kitsune.webNoMotion") ? "Reduce motion: on (turn off)" : "Reduce motion (stop animations)", icon: "sliders", run: () => { const v = flip("kitsune.webNoMotion"); applyComfort(root()); toast(v ? "Animations and transitions are off, and autoplaying videos are hidden." : "Motion back to normal."); } },
    { label: on("kitsune.webNoBatterySaver") ? "Battery saver: off (turn on)" : "Battery saver: on (turn off)", icon: "sliders", run: () => { const off = flip("kitsune.webNoBatterySaver"); toast(off ? "Battery saver off." : "When the battery gets low, Kitsune stops loading links ahead until you charge."); } },
  ];
}

return { pageDates, afterRender, applyComfort, batterySaver, items };
})();

// --- webplus16.js (WP16) ---
export const WP16 = (() => {
// Kitsune Browser, v125: things a page says about itself, made useful.
//  - Recipes: "Just the recipe": ingredients with tick-boxes and a servings scaler, steps with built-in timers, print, save
//  - Events: add to your calendar (.ics file, or Google Calendar)
//  - Products: a clean summary with price, availability and rating
// Found from the structured data (schema.org JSON-LD) that most recipe, event and shop pages publish for search engines.

// ---------- reading schema.org data ----------
function things(html) {
  if (!html) return [];
  const out = [], seen = new Set();
  const visit = (o) => { if (!o || typeof o !== "object" || seen.has(o)) return; seen.add(o); if (Array.isArray(o)) return o.forEach(visit); if (o["@type"]) out.push(o); if (o["@graph"]) visit(o["@graph"]); if (o.mainEntity) visit(o.mainEntity); if (o.itemListElement && Array.isArray(o.itemListElement)) o.itemListElement.forEach((x) => visit(x.item || x)); };
  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) { try { visit(JSON.parse(m[1].trim().replace(/^<!--|-->$/g, ""))); } catch {} }
  return out;
}
const typeIs = (o, re) => [].concat(o["@type"] || []).some((t) => re.test(String(t)));
const find = (html) => { const all = things(html); return { recipe: all.find((o) => typeIs(o, /^Recipe$/)), event: all.find((o) => typeIs(o, /Event$/)), product: all.find((o) => typeIs(o, /^(Product|ProductGroup)$/)) }; };
const txt = (s) => String(s || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const img = (i) => (typeof i === "string" ? i : Array.isArray(i) ? img(i[0]) : i?.url || i?.contentUrl || "");
const dur = (s) => { const m = String(s || "").match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/); if (!m) return ""; const d = +(m[1] || 0), h = +(m[2] || 0), mi = +(m[3] || 0); const t = d * 1440 + h * 60 + mi; if (!t) return ""; return t >= 60 ? `${Math.floor(t / 60)} h${t % 60 ? ` ${t % 60} min` : ""}` : `${t} min`; };

// ---------- recipe ----------
const FR = { "½": 0.5, "⅓": 1 / 3, "⅔": 2 / 3, "¼": 0.25, "¾": 0.75, "⅕": 0.2, "⅛": 0.125 };
function scaleLine(line, k) {
  if (k === 1) return esc(line);
  return esc(line).replace(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d*\.?\d+(?:\s*[½⅓⅔¼¾⅕⅛])?|[½⅓⅔¼¾⅕⅛])(\s*(?:-|to)\s*(\d+\/\d+|\d*\.?\d+))?/, (m, a, rng, b) => {
    const v = (s) => { s = s.trim(); let n = 0; for (const ch of Object.keys(FR)) if (s.includes(ch)) { n += FR[ch]; s = s.replace(ch, ""); } s = s.trim(); if (/^\d+\s+\d+\/\d+$/.test(s)) { const [w, f] = s.split(/\s+/); const [p, q] = f.split("/"); return n + +w + p / q; } if (/^\d+\/\d+$/.test(s)) { const [p, q] = s.split("/"); return n + p / q; } return n + (+s || 0); };
    const f = (x) => { x = Math.round(x * 100) / 100; const w = Math.floor(x), r = x - w; const fr = [[0.25, "¼"], [1 / 3, "⅓"], [0.5, "½"], [2 / 3, "⅔"], [0.75, "¾"]].find(([q]) => Math.abs(q - r) < 0.04); return fr ? `${w || ""}${fr[1]}` : String(+x.toFixed(2)); };
    return `<b>${f(v(a) * k)}${b ? "–" + f(v(b) * k) : ""}</b>`;
  });
}
function steps(ins) {
  const out = [];
  const walk = (x) => { if (!x) return; if (typeof x === "string") return txt(x).split(/\n|(?<=\.)\s{2,}/).filter(Boolean).forEach((s) => out.push({ t: s })); if (Array.isArray(x)) return x.forEach(walk); if (typeIs(x, /HowToSection/)) { out.push({ h: x.name }); return walk(x.itemListElement); } if (x.text || x.name) out.push({ t: txt(x.text || x.name) }); };
  walk(ins); return out;
}
let timers = 0;
function recipeCard(r, t) {
  const base = parseInt([].concat(r.recipeYield || [])[0]) || 0, ing = [].concat(r.recipeIngredient || r.ingredients || []).map(txt).filter(Boolean), st = steps(r.recipeInstructions);
  const rating = r.aggregateRating ? `★ ${(+r.aggregateRating.ratingValue).toFixed(1)} (${r.aggregateRating.ratingCount || r.aggregateRating.reviewCount || "?"})` : "";
  const m = modal({ title: "Just the recipe", wide: true, body: `<div id="rc">
    ${img(r.image) ? `<img src="${esc(img(r.image))}" alt="" referrerpolicy="no-referrer" style="width:100%;max-height:260px;object-fit:cover;border-radius:12px">` : ""}
    <h2 style="margin:10px 0 2px">${esc(txt(r.name))}</h2><p class="muted" style="margin:0 0 8px">${[txt(r.author?.name || [].concat(r.author || [])[0]?.name || ""), rating, dur(r.totalTime) && "Total " + dur(r.totalTime), dur(r.prepTime) && "Prep " + dur(r.prepTime), dur(r.cookTime) && "Cook " + dur(r.cookTime)].filter(Boolean).map(esc).join(" · ")}</p>
    ${r.description ? `<p>${esc(txt(r.description))}</p>` : ""}
    <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:8px 0"><b>Servings</b>${base ? `<button class="btn btn-sm" type="button" data-k="-">−</button><span id="rc-s">${base}</span><button class="btn btn-sm" type="button" data-k="+">+</button>` : ""}${[0.5, 1, 2, 3].map((k) => `<button class="btn btn-sm" type="button" data-x="${k}">×${k === 0.5 ? "½" : k}</button>`).join("")}</div>
    <h3>Ingredients</h3><div id="rc-i"></div>
    <h3>Method</h3><ol id="rc-m" style="padding-left:1.2em">${st.map((s, i) => s.h ? `</ol><h4>${esc(s.h)}</h4><ol style="padding-left:1.2em">` : `<li style="margin:0 0 10px"><label class="check" style="align-items:flex-start"><input type="checkbox"> <span>${esc(s.t)}${(s.t.match(/(\d+)\s*(?:-\s*\d+\s*)?(minutes?|mins?|hours?|hrs?)/i) || []).length ? ` <button class="btn btn-sm" type="button" data-timer="${i}">⏱ Timer</button>` : ""}</span></label></li>`).join("")}</ol>
    <p style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn" type="button" id="rc-print">Print</button><button class="btn" type="button" id="rc-save">Save to my library</button><button class="btn" type="button" id="rc-copy">Copy as text</button></p></div>` });
  let k = 1;
  const drawIng = () => { $("#rc-i", m.root).innerHTML = ing.map((l) => `<label class="check" style="align-items:flex-start;margin:4px 0"><input type="checkbox"> <span>${scaleLine(l, k)}</span></label>`).join(""); if ($("#rc-s", m.root)) $("#rc-s", m.root).textContent = Math.round(base * k * 10) / 10; };
  drawIng();
  m.root.addEventListener("click", (e) => {
    const x = e.target.closest("[data-x]"); if (x) { k = +x.dataset.x; drawIng(); }
    const kk = e.target.closest("[data-k]"); if (kk && base) { const s = Math.max(1, Math.round(base * k) + (kk.dataset.k === "+" ? 1 : -1)); k = s / base; drawIng(); }
    const tb = e.target.closest("[data-timer]"); if (tb) { e.preventDefault(); const s = st[+tb.dataset.timer].t, mm = s.match(/(\d+)\s*(?:-\s*\d+\s*)?(minutes?|mins?|hours?|hrs?)/i); const mins = +mm[1] * (/^h/i.test(mm[2]) ? 60 : 1); const id = ++timers, end = Date.now() + mins * 60000; tb.disabled = true; const tick = setInterval(() => { const left = Math.max(0, end - Date.now()); tb.textContent = `⏱ ${Math.floor(left / 60000)}:${String(Math.floor((left % 60000) / 1000)).padStart(2, "0")}`; if (!left) { clearInterval(tick); tb.textContent = "⏱ Done"; toast(`Timer ${id} is done: “${s.slice(0, 60)}…”`, { ms: 15000 }); try { navigator.vibrate?.([300, 150, 300]); } catch {} } }, 1000); }
  });
  const plain = () => `${txt(r.name)}\n\nIngredients\n${[...$("#rc-i", m.root).querySelectorAll("span")].map((s) => "- " + s.textContent).join("\n")}\n\nMethod\n${st.filter((s) => s.t).map((s, i) => `${i + 1}. ${s.t}`).join("\n")}\n\nFrom ${t.url}`;
  $("#rc-copy", m.root).onclick = () => navigator.clipboard?.writeText(plain()).then(() => toast("Recipe copied."), () => toast("Couldn't copy."));
  $("#rc-print", m.root).onclick = () => { const w = open("", "_blank"); if (!w) return toast("Allow pop-ups to print."); w.document.write(`<!doctype html><meta charset="utf-8"><title>${esc(txt(r.name))}</title><style>body{font:12pt/1.5 Georgia,serif;max-width:40rem;margin:1.5cm auto}button,input{display:none}img{max-width:100%;max-height:8cm;object-fit:cover}</style>${$("#rc", m.root).innerHTML}<p><small>${esc(t.url)}</small></p>`); w.document.close(); setTimeout(() => w.print(), 300); };
  $("#rc-save", m.root).onclick = async () => { const { saveItem } = await import("./store.js"); const html = `<p><em>${esc(txt(r.description || ""))}</em></p><h2>Ingredients</h2><ul>${ing.map((l) => `<li>${esc(l)}</li>`).join("")}</ul><h2>Method</h2><ol>${st.filter((s) => s.t).map((s) => `<li>${esc(s.t)}</li>`).join("")}</ol>`; const item = await saveItem({ id: uid("v-"), type: "book", title: txt(r.name), author: txt(r.author?.name || "") || new URL(t.url).hostname, source: { kind: "wiki", cachedHtml: html, url: t.url, wiki: new URL(t.url).hostname, license: "" }, origin: "Saved recipe", tags: ["saved pages", "recipes"], status: "unread", rating: 0, link: null, added: Math.floor(Date.now() / 1000) }); toast(`Saved “${item.title}” to your library.`); };
}

// ---------- event ----------
function icsDate(s) { const d = new Date(s); if (isNaN(d)) return ""; return /T/.test(String(s)) ? d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "") : String(s).slice(0, 10).replace(/-/g, ""); }
function eventCard(ev, t) {
  const name = txt(ev.name), start = ev.startDate, end = ev.endDate || ev.startDate, loc = [].concat(ev.location || [])[0], place = txt(loc?.name || ""), addr = loc?.address ? (typeof loc.address === "string" ? loc.address : [loc.address.streetAddress, loc.address.addressLocality, loc.address.addressRegion, loc.address.postalCode, loc.address.addressCountry?.name || loc.address.addressCountry].filter(Boolean).join(", ")) : "";
  const online = /Online/i.test(ev.eventAttendanceMode || "") || loc?.["@type"] === "VirtualLocation";
  const when = (s) => { const d = new Date(s); return isNaN(d) ? "" : d.toLocaleString(undefined, /T/.test(String(s)) ? { dateStyle: "full", timeStyle: "short" } : { dateStyle: "full" }); };
  const m = modal({ title: "Event", body: `${img(ev.image) ? `<img src="${esc(img(ev.image))}" alt="" referrerpolicy="no-referrer" style="width:100%;max-height:200px;object-fit:cover;border-radius:10px">` : ""}<h3 style="margin:10px 0 4px">${esc(name)}</h3><p style="margin:0">${esc(when(start))}${end && end !== start ? ` – ${esc(when(end))}` : ""}</p><p class="muted">${online ? "Online" : esc([place, addr].filter(Boolean).join(" · "))}</p>${ev.description ? `<p style="font-size:14px">${esc(txt(ev.description).slice(0, 600))}</p>` : ""}`, actions: `<button class="btn" type="button" id="ev-g">Google Calendar</button><button class="btn btn-accent" type="button" id="ev-ics">Add to calendar (.ics)</button>` });
  $("#ev-ics", m.root).onclick = () => { const e2 = (s) => String(s || "").replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n"); const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kitsune//Browser//EN", "BEGIN:VEVENT", `UID:${Date.now()}@kitsune`, `DTSTAMP:${icsDate(new Date().toISOString())}`, `DTSTART${/T/.test(String(start)) ? "" : ";VALUE=DATE"}:${icsDate(start)}`, `DTEND${/T/.test(String(end)) ? "" : ";VALUE=DATE"}:${icsDate(end)}`, `SUMMARY:${e2(name)}`, `LOCATION:${e2(online ? "Online" : [place, addr].filter(Boolean).join(", "))}`, `DESCRIPTION:${e2(txt(ev.description).slice(0, 900) + "\n" + t.url)}`, `URL:${t.url}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = name.replace(/[^\w-]+/g, "-").slice(0, 60) + ".ics"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); toast("Calendar file saved. Open it to add the event."); };
  $("#ev-g", m.root).onclick = () => open(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(name)}&dates=${icsDate(start)}/${icsDate(end)}&location=${encodeURIComponent(online ? "Online" : [place, addr].filter(Boolean).join(", "))}&details=${encodeURIComponent(t.url)}`, "_blank", "noopener");
}

// ---------- product ----------
function productCard(p, t) {
  const offers = [].concat(p.offers || [])[0] || {}, o = offers.offers ? [].concat(offers.offers)[0] : offers;
  const price = o.price ?? o.lowPrice, cur = o.priceCurrency, avail = String(o.availability || "").split("/").pop().replace(/([a-z])([A-Z])/g, "$1 $2");
  const fmt = () => { try { return new Intl.NumberFormat(undefined, { style: "currency", currency: cur }).format(+price); } catch { return `${price} ${cur || ""}`; } };
  modal({ title: "Product", body: `${img(p.image) ? `<img src="${esc(img(p.image))}" alt="" referrerpolicy="no-referrer" style="max-width:100%;max-height:240px;display:block;margin:0 auto;border-radius:10px">` : ""}<h3 style="margin:10px 0 4px">${esc(txt(p.name))}</h3><p class="muted" style="margin:0">${esc(txt(p.brand?.name || p.brand || ""))}${p.sku ? " · SKU " + esc(p.sku) : ""}</p>
    ${price != null ? `<p style="font-size:22px;font-weight:700;margin:10px 0 2px">${esc(fmt())}${o.highPrice ? ` – ${esc(o.highPrice)}` : ""}</p>` : ""}${avail ? `<p style="margin:0">${esc(avail)}</p>` : ""}
    ${p.aggregateRating ? `<p>★ ${(+p.aggregateRating.ratingValue).toFixed(1)} from ${esc(p.aggregateRating.reviewCount || p.aggregateRating.ratingCount || "?")} reviews</p>` : ""}${p.description ? `<p style="font-size:14px">${esc(txt(p.description).slice(0, 500))}</p>` : ""}
    <p class="hint">From the information this shop publishes for search engines. Prices can change; check the page before buying.</p><p><a href="https://html.duckduckgo.com/html/?q=${encodeURIComponent(txt(p.name))}" target="_blank" rel="noopener">Compare elsewhere</a></p>` });
  void t;
}

// ---------- the chip on the page ----------
function afterRender({ t, B }) {
  $("#kb-schema", B.view)?.remove(); if (!t?.data?.html || localStorage.getItem("kitsune.webNoSchemaChip") === "1") return;
  const f = find(t.data.html), kind = f.recipe ? "recipe" : f.event ? "event" : f.product ? "product" : ""; if (!kind) return;
  const el = document.createElement("button"); el.id = "kb-schema"; el.type = "button";
  el.textContent = kind === "recipe" ? "🍳 Just the recipe" : kind === "event" ? "📅 Add to calendar" : "🏷 Product summary";
  el.style.cssText = "position:absolute;right:14px;top:44px;z-index:19;font:600 12px system-ui,sans-serif;padding:6px 12px;border-radius:99px;border:1px solid var(--line,#3a3e66);background:var(--surface,#1c1d33);color:inherit;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)";
  el.onclick = () => (kind === "recipe" ? recipeCard(f.recipe, t) : kind === "event" ? eventCard(f.event, t) : productCard(f.product, t));
  ($("#kb-body", B.view) || B.view).append(el);
}

function items({ T }) {
  const t = T(), f = t?.data?.html ? find(t.data.html) : {};
  return [
    ...(f.recipe ? [{ label: "Just the recipe (scale, tick off, timers)…", icon: "book", run: () => recipeCard(f.recipe, T()) }] : []),
    ...(f.event ? [{ label: "Add this event to my calendar…", icon: "clock", run: () => eventCard(f.event, T()) }] : []),
    ...(f.product ? [{ label: "Product summary (price, availability, rating)…", icon: "info", run: () => productCard(f.product, T()) }] : []),
    { label: localStorage.getItem("kitsune.webNoSchemaChip") === "1" ? "Recipe, event and product buttons: off (turn on)" : "Recipe, event and product buttons: on (turn off)", icon: "sliders", run: () => { const off = localStorage.getItem("kitsune.webNoSchemaChip") !== "1"; try { off ? localStorage.setItem("kitsune.webNoSchemaChip", "1") : localStorage.removeItem("kitsune.webNoSchemaChip"); } catch {} toast(off ? "Those buttons won't appear on pages." : "Recipe, event and shop pages get a handy button."); } },
  ];
}

return { things, find, afterRender, items };
})();

// --- webplus17.js (WP17) ---
export const WP17 = (() => {
const { things } = WP16;
// Kitsune Browser, v126: more pages that describe themselves, made useful.
//  - FAQs as a tidy list of questions you can open one by one
//  - How-to guides as a checklist of steps, with supplies and tools
//  - Job postings: pay, place, type of work, closing date, at a glance
//  - Places (shops, restaurants, offices): open now or not, today's hours, address with a map link, phone
//  - Books: find a free or library copy (Project Gutenberg, Open Library, Internet Archive), or add it to Kitsune

const typeIs = (o, re) => [].concat(o["@type"] || []).some((t) => re.test(String(t)));
const txt = (s) => String(s || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
function find(html) {
  const all = things(html);
  return {
    faq: all.find((o) => typeIs(o, /^FAQPage$/)), howto: all.find((o) => typeIs(o, /^HowTo$/)), job: all.find((o) => typeIs(o, /^JobPosting$/)),
    place: all.find((o) => typeIs(o, /(LocalBusiness|Restaurant|Store|CafeOrCoffeeShop|Bakery|BarOrPub|Museum|Library|Hotel|Dentist|Physician|AutoRepair|HairSalon|Pharmacy|GasStation|Bank)$/) && (o.address || o.openingHoursSpecification || o.openingHours)),
    book: all.find((o) => typeIs(o, /^Book$/)),
  };
}

function faqCard(f) {
  const qs = [].concat(f.mainEntity || []).filter((q) => q?.name);
  if (!qs.length) return toast("No questions found.");
  const m = modal({ title: `Questions on this page (${qs.length})`, wide: true, body: `<input class="field" id="fq-q" type="search" placeholder="Filter questions" style="width:100%;margin-bottom:10px">${qs.map((q, i) => `<details data-i="${i}" style="border-bottom:1px solid rgba(127,127,160,.25);padding:8px 0"><summary style="cursor:pointer;font-weight:600">${esc(txt(q.name))}</summary><div style="margin-top:6px;font-size:15px">${esc(txt([].concat(q.acceptedAnswer || q.suggestedAnswer || [])[0]?.text || "")).slice(0, 4000)}</div></details>`).join("")}` });
  $("#fq-q", m.root).oninput = (e) => { const v = e.target.value.toLowerCase(); m.root.querySelectorAll("details").forEach((d) => (d.style.display = !v || d.textContent.toLowerCase().includes(v) ? "" : "none")); };
}
function howtoCard(h) {
  const steps = []; const walk = (x) => { if (!x) return; if (typeof x === "string") return steps.push({ t: txt(x) }); if (Array.isArray(x)) return x.forEach(walk); if (typeIs(x, /HowToSection/)) { steps.push({ h: txt(x.name) }); return walk(x.itemListElement); } steps.push({ t: txt(x.text || x.name), img: typeof x.image === "string" ? x.image : x.image?.url }); };
  walk(h.step);
  const list = (k) => [].concat(h[k] || []).map((x) => txt(typeof x === "string" ? x : x.name)).filter(Boolean);
  modal({ title: "Step by step", wide: true, body: `<h3 style="margin:0 0 4px">${esc(txt(h.name))}</h3>${h.totalTime ? `<p class="muted" style="margin:0">Takes ${esc(String(h.totalTime).replace(/^PT?/, "").toLowerCase())}</p>` : ""}${list("supply").length ? `<h4>You'll need</h4><ul>${list("supply").map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}${list("tool").length ? `<h4>Tools</h4><ul>${list("tool").map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}<ol style="padding-left:1.2em">${steps.map((s) => (s.h ? `</ol><h4>${esc(s.h)}</h4><ol style="padding-left:1.2em">` : `<li style="margin:0 0 10px"><label class="check" style="align-items:flex-start"><input type="checkbox"> <span>${esc(s.t)}</span></label>${s.img ? `<img src="${esc(s.img)}" alt="" referrerpolicy="no-referrer" style="max-width:100%;max-height:200px;border-radius:8px;margin-top:4px">` : ""}</li>`)).join("")}</ol>` });
}
function jobCard(j) {
  const sal = j.baseSalary?.value, unit = (sal?.unitText || "").toLowerCase(), cur = j.baseSalary?.currency || "";
  const money = sal ? (sal.minValue != null ? `${sal.minValue}–${sal.maxValue ?? ""}` : sal.value ?? "") : "";
  const loc = [].concat(j.jobLocation || []).map((l) => { const a = l.address || {}; return [a.addressLocality, a.addressRegion, a.addressCountry?.name || a.addressCountry].filter(Boolean).join(", "); }).filter(Boolean).join(" · ");
  const remote = /TELECOMMUTE/i.test(j.jobLocationType || "") || /remote/i.test(String(j.applicantLocationRequirements?.name || ""));
  const rows = [["Company", txt(j.hiringOrganization?.name)], ["Pay", money ? `${money} ${cur}${unit ? " per " + unit : ""}` : "Not stated"], ["Where", [remote && "Remote", loc].filter(Boolean).join(" · ")], ["Type", [].concat(j.employmentType || []).join(", ").replace(/_/g, " ").toLowerCase()], ["Posted", j.datePosted ? new Date(j.datePosted).toLocaleDateString() : ""], ["Closes", j.validThrough ? new Date(j.validThrough).toLocaleDateString() + (Date.parse(j.validThrough) < Date.now() ? " (already closed)" : "") : ""]].filter((r) => r[1]);
  modal({ title: "Job at a glance", wide: true, body: `<h3 style="margin:0 0 8px">${esc(txt(j.title))}</h3><table style="width:100%;font-size:14px">${rows.map(([k, v]) => `<tr><td style="opacity:.7;padding:4px 10px 4px 0;white-space:nowrap">${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</table>${j.description ? `<details style="margin-top:10px"><summary style="cursor:pointer">Full description</summary><div style="font-size:14px;margin-top:6px">${esc(txt(j.description)).slice(0, 8000)}</div></details>` : ""}` });
}
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
function hoursOf(p) {
  const out = Array.from({ length: 7 }, () => []);
  for (const s of [].concat(p.openingHoursSpecification || [])) { for (const d of [].concat(s.dayOfWeek || [])) { const i = DAYS.findIndex((x) => String(d).endsWith(x)); if (i >= 0 && s.opens) out[i].push([s.opens.slice(0, 5), (s.closes || "23:59").slice(0, 5)]); } }
  for (const s of [].concat(p.openingHours || [])) { const m = String(s).match(/^([A-Za-z,-]+)\s+(\d{1,2}:\d{2})-(\d{1,2}:\d{2})$/); if (!m) continue; const ab = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]; for (const part of m[1].split(",")) { const [a, b] = part.split("-"); const ia = ab.indexOf(a.slice(0, 2)), ib = b ? ab.indexOf(b.slice(0, 2)) : ia; if (ia < 0) continue; for (let k = ia; ; k = (k + 1) % 7) { out[k].push([m[2].padStart(5, "0"), m[3].padStart(5, "0")]); if (k === ib) break; } } }
  return out;
}
function placeCard(p) {
  const a = p.address || {}, addr = typeof a === "string" ? a : [a.streetAddress, a.addressLocality, a.postalCode, a.addressCountry?.name || a.addressCountry].filter(Boolean).join(", ");
  const hrs = hoursOf(p), now = new Date(), today = hrs[now.getDay()], hm = now.toTimeString().slice(0, 5);
  const openNow = today.some(([o, c]) => (c > o ? hm >= o && hm < c : hm >= o || hm < c)), known = hrs.some((d) => d.length);
  const geo = p.geo?.latitude ? `${p.geo.latitude},${p.geo.longitude}` : addr;
  modal({ title: txt(p.name) || "Place", body: `${known ? `<p style="font-size:18px;font-weight:700;margin:0 0 4px;color:${openNow ? "#3fa66a" : "#e5534b"}">${openNow ? "Open now" : "Closed now"}</p><p class="muted" style="margin:0 0 10px">Today: ${today.length ? today.map(([o, c]) => `${o}–${c}`).join(", ") : "closed"}</p>` : ""}${addr ? `<p>${esc(addr)}<br><a href="https://www.openstreetmap.org/search?query=${encodeURIComponent(geo)}" target="_blank" rel="noopener">Show on a map</a></p>` : ""}${p.telephone ? `<p><a href="tel:${esc(String(p.telephone).replace(/\s/g, ""))}">${esc(p.telephone)}</a></p>` : ""}${p.priceRange ? `<p>Price range: ${esc(p.priceRange)}</p>` : ""}${p.aggregateRating ? `<p>★ ${(+p.aggregateRating.ratingValue).toFixed(1)} (${esc(p.aggregateRating.reviewCount || p.aggregateRating.ratingCount || "?")})</p>` : ""}${known ? `<table style="font-size:14px">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<tr style="${d === now.getDay() ? "font-weight:700" : ""}"><td style="padding:2px 12px 2px 0">${DAYS[d]}</td><td>${hrs[d].length ? hrs[d].map(([o, c]) => `${o}–${c}`).join(", ") : "Closed"}</td></tr>`).join("")}</table>` : ""}<p class="hint">Hours as the place publishes them. Holidays may differ.</p>` });
}
function bookCard(b, go) {
  const title = txt(b.name), author = txt([].concat(b.author || [])[0]?.name || b.author || ""), isbn = txt([].concat(b.isbn || b.workExample?.isbn || [])[0] || "");
  const q = encodeURIComponent(`${title} ${author}`.trim());
  const m = modal({ title: "This book", body: `<h3 style="margin:0">${esc(title)}</h3><p class="muted">${esc(author)}${isbn ? " · ISBN " + esc(isbn) : ""}</p><p>Find a free or borrowable copy:</p><div style="display:grid;gap:6px"><button class="btn" data-u="https://www.gutenberg.org/ebooks/search/?query=${q}">Project Gutenberg (free, public domain)</button><button class="btn" data-u="https://openlibrary.org/search?q=${q}">Open Library (borrow)</button><button class="btn" data-u="https://archive.org/search?query=${q}">Internet Archive</button><button class="btn" data-u="https://standardebooks.org/ebooks?query=${q}">Standard Ebooks</button><button class="btn btn-accent" data-k="1">Search Kitsune's Books</button></div>` });
  m.root.onclick = (e) => { const u = e.target.closest("[data-u]"); if (u) { m.close(); go(u.dataset.u, { newTab: true }); } if (e.target.closest("[data-k]")) { m.close(); location.hash = "search/" + encodeURIComponent(title); } };
}

function afterRender({ t, B, go }) {
  $("#kb-schema2", B.view)?.remove(); if (!t?.data?.html || localStorage.getItem("kitsune.webNoSchemaChip") === "1") return;
  const f = find(t.data.html), kind = f.place ? "place" : f.job ? "job" : f.howto ? "howto" : f.faq ? "faq" : f.book ? "book" : ""; if (!kind) return;
  const el = document.createElement("button"); el.id = "kb-schema2"; el.type = "button";
  el.textContent = { place: "🕒 Hours and address", job: "💼 Job at a glance", howto: "✅ Step by step", faq: "❓ Questions on this page", book: "📚 Find a free copy" }[kind];
  el.style.cssText = `position:absolute;right:14px;top:${$("#kb-schema", B.view) ? 84 : 44}px;z-index:19;font:600 12px system-ui,sans-serif;padding:6px 12px;border-radius:99px;border:1px solid var(--line,#3a3e66);background:var(--surface,#1c1d33);color:inherit;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)`;
  el.onclick = () => ({ place: () => placeCard(f.place), job: () => jobCard(f.job), howto: () => howtoCard(f.howto), faq: () => faqCard(f.faq), book: () => bookCard(f.book, go) })[kind]();
  ($("#kb-body", B.view) || B.view).append(el);
}
function items({ T, go }) {
  const t = T(), f = t?.data?.html ? find(t.data.html) : {};
  return [
    ...(f.faq ? [{ label: "Questions on this page (FAQ)…", icon: "list", run: () => faqCard(f.faq) }] : []),
    ...(f.howto ? [{ label: "Step-by-step checklist…", icon: "list", run: () => howtoCard(f.howto) }] : []),
    ...(f.job ? [{ label: "Job at a glance…", icon: "info", run: () => jobCard(f.job) }] : []),
    ...(f.place ? [{ label: "Opening hours and address…", icon: "clock", run: () => placeCard(f.place) }] : []),
    ...(f.book ? [{ label: "Find a free or library copy of this book…", icon: "book", run: () => bookCard(f.book, go) }] : []),
  ];
}

return { find, afterRender, items };
})();

// --- webplus18.js (WP18) ---
export const WP18 = (() => {
// Kitsune Browser, v127:
//  - Share to…: Bluesky, Mastodon (remembers your server), Threads, Reddit, Hacker News, LinkedIn, WhatsApp, Telegram, email
//  - Scan a QR code with the camera and open what it points to
//  - Read the text in a picture on this page (memes, screenshots, scanned pages, comic panels), on this device

// ---------- share to ----------
const SHARE = [
  ["Bluesky", (u, t) => `https://bsky.app/intent/compose?text=${encodeURIComponent(`${t} ${u}`)}`],
  ["Mastodon", null],
  ["Threads", (u, t) => `https://www.threads.net/intent/post?text=${encodeURIComponent(`${t} ${u}`)}`],
  ["Reddit", (u, t) => `https://www.reddit.com/submit?url=${encodeURIComponent(u)}&title=${encodeURIComponent(t)}`],
  ["Hacker News", (u, t) => `https://news.ycombinator.com/submitlink?u=${encodeURIComponent(u)}&t=${encodeURIComponent(t)}`],
  ["LinkedIn", (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(u)}`],
  ["WhatsApp", (u, t) => `https://wa.me/?text=${encodeURIComponent(`${t} ${u}`)}`],
  ["Telegram", (u, t) => `https://t.me/share/url?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}`],
  ["Email", (u, t) => `mailto:?subject=${encodeURIComponent(t)}&body=${encodeURIComponent(u)}`],
];
function shareTo(t) {
  if (!t.url) return toast("Open a page first.");
  const title = (t.custom || t.title || "").slice(0, 200);
  const m = modal({ title: "Share to…", body: `<p class="muted" style="margin-top:0;word-break:break-all">${esc(title)}<br><small>${esc(t.url)}</small></p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px">${SHARE.map(([n]) => `<button class="btn" type="button" data-s="${esc(n)}">${esc(n)}</button>`).join("")}</div><p class="hint">Each opens that service's own share page with the link filled in. Kitsune doesn't post anything for you.</p>` });
  m.root.onclick = (e) => {
    const b = e.target.closest("[data-s]"); if (!b) return; const name = b.dataset.s;
    if (name === "Mastodon") {
      let inst = localStorage.getItem("kitsune.mastodon") || ""; inst = prompt("Your Mastodon server (for example mastodon.social)", inst) || ""; inst = inst.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, ""); if (!inst) return;
      try { localStorage.setItem("kitsune.mastodon", inst); } catch {}
      open(`https://${inst}/share?text=${encodeURIComponent(`${title} ${t.url}`)}`, "_blank", "noopener"); return;
    }
    const f = SHARE.find(([n]) => n === name)?.[1]; if (f) open(f(t.url, title), "_blank", "noopener");
  };
}

// ---------- QR scanner ----------
async function scanQr(go) {
  if (!("BarcodeDetector" in window)) return toast("This browser can't scan codes. Chrome on Android and desktop Chrome or Edge can.");
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }); } catch { return toast("Kitsune needs the camera to scan. Allow camera access and try again."); }
  const det = new BarcodeDetector({ formats: ["qr_code", "ean_13", "ean_8", "upc_a", "code_128"] });
  const m = modal({ title: "Scan a code", body: `<video id="qr-v" playsinline muted style="width:100%;max-height:60vh;border-radius:12px;background:#000"></video><p class="status" id="qr-s">Point the camera at a QR code or barcode.</p>`, onClose: () => stream.getTracks().forEach((x) => x.stop()) });
  const v = $("#qr-v", m.root); v.srcObject = stream; await v.play().catch(() => {});
  let done = false;
  const loop = async () => {
    if (done || !m.root.isConnected) { stream.getTracks().forEach((x) => x.stop()); return; }
    try { const codes = await det.detect(v); const c = codes[0]; if (c) { done = true; stream.getTracks().forEach((x) => x.stop()); const val = c.rawValue;
      if (/^https?:\/\//i.test(val)) { m.close(); go(val, { newTab: true }); toast("Opened the link from the code."); }
      else if (/^\d{8,14}$/.test(val)) { m.close(); go(`https://openlibrary.org/search?q=${val}`, { newTab: true }); toast("Looked up that barcode (as a book ISBN)."); }
      else { $("#qr-s", m.root).innerHTML = `The code says: <b>${esc(val)}</b> <button class="btn btn-sm" type="button" id="qr-c">Copy</button>`; $("#qr-c", m.root).onclick = () => navigator.clipboard?.writeText(val).then(() => toast("Copied."), () => toast("Couldn't copy.")); }
      return; } } catch {}
    requestAnimationFrame(() => setTimeout(loop, 120));
  };
  loop();
}

// ---------- text in a picture ----------
const TESS = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
const loadTess = () => (window.Tesseract ? Promise.resolve(window.Tesseract) : new Promise((res, rej) => { const s = document.createElement("script"); s.src = TESS; s.onload = () => res(window.Tesseract); s.onerror = () => rej(new Error("The text engine couldn't be downloaded.")); document.head.append(s); }));
async function imageBlob(src) {
  try { const r = await fetch(src, { mode: "cors" }); if (r.ok) { const b = await r.blob(); if (/^image\//.test(b.type)) return b; } } catch {}
  const r = await fetch("/api/browse/img?url=" + encodeURIComponent(src)); if (r.ok) return r.blob();
  throw new Error("That picture's site won't let it be read.");
}
function pictureText(root) {
  const imgs = [...new Map([...(root?.querySelectorAll("img") || [])].map((i) => [i.currentSrc || i.src, i]).filter(([s, i]) => s && !s.startsWith("data:") && (i.naturalWidth || 200) >= 120))].map(([src, i]) => ({ src, alt: i.alt || "" })).slice(0, 80);
  if (!imgs.length) return toast("There are no pictures on this page to read.");
  const m = modal({ title: "Read the text in a picture", wide: true, body: `<div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap"><label>Language <select class="field" id="pt2-l">${[["eng", "English"], ["jpn", "Japanese"], ["kor", "Korean"], ["chi_sim", "Chinese (simplified)"], ["chi_tra", "Chinese (traditional)"], ["fra", "French"], ["spa", "Spanish"], ["deu", "German"], ["rus", "Russian"]].map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select></label><span class="hint">Pick a picture. The reading happens on this device.</span></div><div id="pt2-g" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px">${imgs.map((x, i) => `<button type="button" data-i="${i}" style="padding:0;border:1px solid rgba(127,127,160,.3);border-radius:8px;overflow:hidden;background:none;cursor:pointer"><img src="${esc(x.src)}" alt="${esc(x.alt)}" loading="lazy" referrerpolicy="no-referrer" style="width:100%;height:100px;object-fit:cover;display:block"></button>`).join("")}</div><p class="status" id="pt2-s"></p><textarea class="field" id="pt2-o" style="width:100%;min-height:140px;display:none"></textarea><p id="pt2-a" style="display:none"><button class="btn btn-sm" type="button" id="pt2-c">Copy</button> <button class="btn btn-sm" type="button" id="pt2-t">Translate</button></p>` });
  m.root.onclick = async (e) => {
    const b = e.target.closest("[data-i]"); if (b) {
      const x = imgs[+b.dataset.i], s = $("#pt2-s", m.root), o = $("#pt2-o", m.root); s.textContent = "Getting the picture…";
      try {
        const blob = await imageBlob(x.src); s.textContent = "Starting the text engine (first time downloads it)…";
        const T = await loadTess(), lang = $("#pt2-l", m.root).value;
        const w = await T.createWorker(lang, 1, { logger: (p) => { if (p.status === "recognizing text") s.textContent = `Reading… ${Math.round(p.progress * 100)}%`; } });
        const url = URL.createObjectURL(blob), im = new Image(); im.src = url; await im.decode(); const sc = Math.min(2.5, Math.max(1, 1600 / Math.max(im.naturalWidth || 800, im.naturalHeight || 800))), cv = document.createElement("canvas"); cv.width = Math.round((im.naturalWidth || 800) * sc); cv.height = Math.round((im.naturalHeight || 800) * sc); const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
        try { const px = g.getImageData(0, 0, cv.width, cv.height), dd = px.data, hist = new Uint32Array(256); for (let k = 0; k < dd.length; k += 4) { const y = (dd[k] * 0.299 + dd[k + 1] * 0.587 + dd[k + 2] * 0.114) | 0; dd[k] = dd[k + 1] = dd[k + 2] = y; hist[y]++; } let lo = 0, hi = 255, acc = 0, N = dd.length / 4; for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc > N * 0.02) { lo = v; break; } } acc = 0; for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc > N * 0.02) { hi = v; break; } } if (hi - lo > 40) for (let k = 0; k < dd.length; k += 4) { const y = Math.max(0, Math.min(255, ((dd[k] - lo) * 255) / (hi - lo))) | 0; dd[k] = dd[k + 1] = dd[k + 2] = y; } g.putImageData(px, 0, 0); } catch {}
        await w.setParameters({ tessedit_pageseg_mode: "11" });
        const { data } = await w.recognize(cv); await w.terminate();
        const text = (data.text || "").trim(); o.style.display = ""; $("#pt2-a", m.root).style.display = ""; o.value = text || "(No text found in that picture.)"; s.textContent = text ? `Read ${text.split(/\s+/).length} words (about ${Math.round(data.confidence || 0)}% sure).` : "";
      } catch (err) { s.textContent = err.message; }
      return;
    }
    if (e.target.id === "pt2-c") navigator.clipboard?.writeText($("#pt2-o", m.root).value).then(() => toast("Copied."), () => toast("Couldn't copy."));
    if (e.target.id === "pt2-t") { const { translate } = await import("./lookup.js"); const from = { eng: "en", jpn: "ja", kor: "ko", chi_sim: "zh-CN", chi_tra: "zh-TW", fra: "fr", spa: "es", deu: "de", rus: "ru" }[$("#pt2-l", m.root).value]; const to = (navigator.language || "en").slice(0, 2) === from.slice(0, 2) ? (from === "en" ? "es" : "en") : (navigator.language || "en").slice(0, 2); try { const r = await translate($("#pt2-o", m.root).value.slice(0, 480), from, to); $("#pt2-o", m.root).value += `\n\n— ${to}:\n${r.text}`; } catch (err) { toast(err.message); } }
  };
}

function items({ T, go, root }) {
  return [
    { label: "Share to… (Bluesky, Mastodon, Reddit, WhatsApp…)", icon: "share", run: () => shareTo(T()) },
    { label: "Scan a QR code or barcode…", icon: "zoom", run: () => scanQr(go) },
    { label: "Read the text in a picture on this page…", icon: "type", run: () => pictureText(root()) },
  ];
}

return { items };
})();

// --- webplus19.js (WP19) ---
export const WP19 = (() => {
// Kitsune Browser, v128:
//  - voice: search or open a page by speaking, and simple spoken commands (back, forward, reload, next page, scroll)
//  - paragraph focus: the paragraph you're reading stays bright and the rest fades back
//  - bilingual reading: a translation under each paragraph, keeping the original
//  - find with a pattern (regular expression) across the page, with match count and next / previous

// ---------- voice ----------
function voice({ go, B, scroller }) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return toast("This browser can't listen. Chrome, Edge and Safari can.");
  const rec = new SR(); rec.lang = navigator.language || "en-US"; rec.interimResults = true; rec.maxAlternatives = 1;
  const m = modal({ title: "Listening…", body: `<p style="font-size:22px;min-height:2.2em;margin:0" id="vo-t">Say a search, a website, or a command.</p><p class="hint">Commands: “go back”, “go forward”, “reload”, “next page”, “previous page”, “scroll down”, “scroll up”, “top”, “bottom”, “new tab”. Anything else is searched or opened.</p>`, onClose: () => { try { rec.abort(); } catch {} } });
  const show = (s) => { const el = $("#vo-t", m.root); if (el) el.textContent = s; };
  rec.onresult = (e) => {
    const r = e.results[e.results.length - 1], said = r[0].transcript.trim(); show(said);
    if (!r.isFinal) return;
    const s = said.toLowerCase().replace(/[.!?]$/, ""), click = (sel) => $(sel, B.view)?.click(), sc = scroller();
    const cmd = [
      [/^(go )?back$/, () => click('[data-b="back"]')], [/^(go )?forward$/, () => click('[data-b="fwd"]')], [/^(reload|refresh)( the page)?$/, () => click('[data-b="reload"]')],
      [/^next( page)?$/, () => click('[data-pg="next"]')], [/^previous( page)?$/, () => click('[data-pg="prev"]')],
      [/^scroll down$/, () => sc?.scrollBy({ top: sc.clientHeight * 0.85, behavior: "smooth" })], [/^scroll up$/, () => sc?.scrollBy({ top: -sc.clientHeight * 0.85, behavior: "smooth" })],
      [/^(go to the )?top$/, () => sc?.scrollTo({ top: 0, behavior: "smooth" })], [/^(go to the )?bottom$/, () => sc?.scrollTo({ top: sc.scrollHeight, behavior: "smooth" })], [/^new tab$/, () => click('[data-b="newtab"]')],
    ].find(([re]) => re.test(s));
    setTimeout(() => { m.close(); if (cmd) { cmd[1](); toast(`“${said}”`); } else { const site = s.replace(/^(open|go to|search( for)?)\s+/, ""); const asUrl = /^[\w-]+(\s?dot\s?|\.)[a-z]{2,}$/.test(site) ? site.replace(/\s?dot\s?/g, ".") : null; go(asUrl || site); } }, 350);
  };
  rec.onerror = (e) => { show(e.error === "not-allowed" ? "Kitsune needs the microphone. Allow it and try again." : "Didn't catch that. Try again."); };
  rec.onend = () => {};
  try { rec.start(); } catch {}
}

// ---------- paragraph focus ----------
const FP_CSS = `.kb-fp-on p, .kb-fp-on li, .kb-fp-on h2, .kb-fp-on h3, .kb-fp-on blockquote, .kb-fp-on figure, .kb-fp-on pre { opacity: .3; transition: opacity .25s; } .kb-fp-on .kb-fp-cur, .kb-fp-on .kb-fp-cur * { opacity: 1 !important; }`;
const fpOn = () => localStorage.getItem("kitsune.webParaFocus") === "1";
function paragraphFocus(root, sc) {
  const html = root?.querySelector(".kb-html"); if (!html) return;
  html.classList.toggle("kb-fp-on", fpOn()); if (!fpOn() || root.__kbFp) return; root.__kbFp = true;
  if (!root.querySelector("#kbfp-style")) { const st = document.createElement("style"); st.id = "kbfp-style"; st.textContent = FP_CSS; html.append(st); }
  let cur = null; const set = (el) => { if (el === cur) return; cur?.classList.remove("kb-fp-cur"); cur = el; el?.classList.add("kb-fp-cur"); };
  const blockAt = (x, y) => { const el = root.elementFromPoint ? root.elementFromPoint(x, y) : document.elementFromPoint(x, y); return el?.closest?.("p, li, h2, h3, blockquote, figure, pre"); };
  root.addEventListener("mousemove", (e) => { if (fpOn()) set(e.target.closest?.("p, li, h2, h3, blockquote, figure, pre")); }, { passive: true });
  sc?.addEventListener("scroll", () => { if (!fpOn() || matchMedia("(hover: hover)").matches) return; const r = sc.getBoundingClientRect(); set(blockAt(r.left + r.width / 2, r.top + r.height * 0.4)); }, { passive: true });
}

// ---------- bilingual ----------
async function bilingual(root, t) {
  const html = root?.querySelector(".kb-html"); if (!html) return toast("Open a page first.");
  if (root.querySelector(".kb-bi")) { root.querySelectorAll(".kb-bi").forEach((n) => n.remove()); return toast("Translations removed."); }
  const from = (html.getAttribute("lang") || t.doc?.documentElement?.lang || "en").slice(0, 2).toLowerCase(), to0 = (navigator.language || "en").slice(0, 2).toLowerCase();
  const to = from === to0 ? (from === "en" ? "es" : "en") : to0;
  const blocks = [...root.querySelectorAll("p, li, h1, h2, h3, blockquote")].filter((b) => { const s = (b.textContent || "").trim(); return s.length > 25 && s.length < 480 && !b.closest("nav, header, footer, aside, .kb-bi") && b.offsetParent; });
  const sc = root.host?.closest?.(".kb-page") || root.host; const top = sc?.scrollTop || 0;
  blocks.sort((a, b) => Math.abs(a.getBoundingClientRect().top - 150) - Math.abs(b.getBoundingClientRect().top - 150) || 0); void top;
  const pick = blocks.slice(0, 40); if (!pick.length) return toast("No paragraphs to translate here.");
  const { translate } = await import("./lookup.js"); let done = 0, stop = false;
  toast(`Translating ${pick.length} paragraphs into ${to.toUpperCase()}…`, { ms: 2500 });
  const work = async () => { while (pick.length && !stop) { const b = pick.shift(); try { const r = await translate((b.textContent || "").trim(), from, to); const d = document.createElement("div"); d.className = "kb-bi"; d.lang = to; d.textContent = r.text; d.style.cssText = "margin:4px 0 12px;padding:4px 10px;border-left:3px solid #6f9fe0;color:#355;background:rgba(111,159,224,.10);font-size:.95em;border-radius:0 6px 6px 0"; b.after(d); done++; } catch (e) { stop = true; toast(e.message); } } };
  await Promise.all([work(), work()]);
  if (done) toast(`Added ${done} translations under the paragraphs near you. Run it again to remove them.`);
}

// ---------- find with a pattern ----------
function regexFind(root) {
  if (!root?.querySelector) return toast("Open a page first.");
  const m = modal({ title: "Find with a pattern", body: `<div style="display:flex;gap:6px"><input class="field" id="rf-p" placeholder="Pattern, e.g. \\d{4}|colou?r" spellcheck="false" style="flex:1;font-family:ui-monospace,Menlo,monospace"><input class="field" id="rf-f" value="gi" style="width:60px;font-family:ui-monospace,Menlo,monospace"></div><p class="status" id="rf-s"></p><div style="display:flex;gap:6px"><button class="btn btn-sm" type="button" id="rf-prev">↑ Previous</button><button class="btn btn-sm" type="button" id="rf-next">↓ Next</button><button class="btn btn-sm" type="button" id="rf-copy">Copy all matches</button></div>`, onClose: () => { try { CSS.highlights.delete("kb-find"); CSS.highlights.delete("kb-find-cur"); } catch {} } });
  let ranges = [], i = -1;
  const run = () => {
    const p = $("#rf-p", m.root).value, f = $("#rf-f", m.root).value.replace(/[^gimsuy]/g, ""), s = $("#rf-s", m.root); ranges = []; i = -1;
    try { CSS.highlights.delete("kb-find"); CSS.highlights.delete("kb-find-cur"); } catch {}
    if (!p) { s.textContent = ""; return; }
    let re; try { re = new RegExp(p, f.includes("g") ? f : f + "g"); } catch (e) { s.textContent = e.message; return; }
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement?.closest("script,style,noscript") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    let n; while ((n = w.nextNode()) && ranges.length < 2000) { re.lastIndex = 0; let mm; while ((mm = re.exec(n.nodeValue)) && ranges.length < 2000) { if (!mm[0].length) { re.lastIndex++; continue; } const r = document.createRange(); r.setStart(n, mm.index); r.setEnd(n, mm.index + mm[0].length); ranges.push(r); } }
    s.textContent = ranges.length ? `${ranges.length}${ranges.length >= 2000 ? "+" : ""} match${ranges.length === 1 ? "" : "es"}` : "No matches.";
    if (ranges.length) { try { CSS.highlights.set("kb-find", new Highlight(...ranges)); } catch {} move(1); }
  };
  const move = (d) => { if (!ranges.length) return; i = (i + d + ranges.length) % ranges.length; try { CSS.highlights.set("kb-find-cur", new Highlight(ranges[i])); } catch {} ranges[i].startContainer.parentElement?.scrollIntoView({ block: "center", behavior: "smooth" }); $("#rf-s", m.root).textContent = `${i + 1} of ${ranges.length}`; };
  let tm; $("#rf-p", m.root).oninput = $("#rf-f", m.root).oninput = () => { clearTimeout(tm); tm = setTimeout(run, 250); };
  $("#rf-next", m.root).onclick = () => move(1); $("#rf-prev", m.root).onclick = () => move(-1);
  $("#rf-copy", m.root).onclick = () => navigator.clipboard?.writeText(ranges.map((r) => r.toString()).join("\n")).then(() => toast(`Copied ${ranges.length} matches.`), () => toast("Couldn't copy."));
  setTimeout(() => $("#rf-p", m.root).focus(), 40);
}

function items({ T, B, go, root, scroller }) {
  return [
    { label: "Search or open by voice…", icon: "search", run: () => voice({ go, B, scroller }) },
    { label: fpOn() ? "Paragraph focus: on (turn off)" : "Paragraph focus (dim the rest)", icon: "type", run: () => { try { fpOn() ? localStorage.removeItem("kitsune.webParaFocus") : localStorage.setItem("kitsune.webParaFocus", "1"); } catch {} paragraphFocus(root(), scroller()); toast(fpOn() ? "The paragraph you're reading stays bright; the rest fades back." : "Paragraph focus off."); } },
    { label: "Bilingual reading (translation under each paragraph)", icon: "globe", run: () => bilingual(root(), T()) },
    { label: "Find with a pattern (regular expression)…", icon: "search", run: () => regexFind(root()) },
  ];
}

return { paragraphFocus, items };
})();

// --- webplus20.js (WP20) ---
export const WP20 = (() => {
// Kitsune Browser, v129:
//  - sticky notes on pages: little coloured notes you place on a page, drag, edit and delete; they come back when you return
//  - compare two tabs: the differences between the text of this page and another open tab, paragraph by paragraph

const key = (u) => String(u || "").replace(/#.*$/, "");
const COLORS = { yellow: "#fff3a6", pink: "#ffd1e3", green: "#d4f5c9", blue: "#d3e6ff" };
let all = null;
const load = async () => (all ||= (await kvGet("webStickies", {})) || {});
const save = () => kvSet("webStickies", all);

const STYLE = `.kb-sticky{position:absolute;z-index:30;width:220px;min-height:90px;border-radius:6px;box-shadow:0 6px 18px rgba(0,0,0,.25);font:14px/1.4 system-ui,sans-serif;color:#222;display:flex;flex-direction:column}
.kb-sticky header{display:flex;gap:4px;align-items:center;padding:4px 6px;cursor:grab;user-select:none;border-bottom:1px solid rgba(0,0,0,.08);font-size:11px;opacity:.75}.kb-sticky header span{flex:1}
.kb-sticky header button{border:0;background:none;cursor:pointer;font-size:13px;padding:0 3px;color:#333}.kb-sticky .c{width:12px;height:12px;border-radius:50%;border:1px solid rgba(0,0,0,.25);padding:0}
.kb-sticky div[contenteditable]{padding:8px 10px;outline:none;flex:1;white-space:pre-wrap;word-break:break-word}.kb-sticky.min div[contenteditable]{display:none}.kb-sticky.min{min-height:0;width:140px}`;

function noteEl(n, onChange, onDelete) {
  const el = document.createElement("aside"); el.className = "kb-sticky"; el.dataset.id = n.id;
  el.style.cssText = `left:${n.x}%;top:${n.y}px;background:${COLORS[n.c] || COLORS.yellow}`;
  el.innerHTML = `<header><span>${new Date(n.t).toLocaleDateString()}</span>${Object.entries(COLORS).map(([k, v]) => `<button class="c" data-c="${k}" style="background:${v}" aria-label="${k}"></button>`).join("")}<button data-min aria-label="Fold">–</button><button data-del aria-label="Delete note">×</button></header><div contenteditable="true" spellcheck="true">${esc(n.text || "")}</div>`;
  if (n.min) el.classList.add("min");
  const ed = el.querySelector("[contenteditable]"); let tm; ed.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { n.text = ed.innerText.slice(0, 4000); onChange(); }, 400); };
  el.querySelector("header").onclick = (e) => { const c = e.target.closest("[data-c]"); if (c) { n.c = c.dataset.c; el.style.background = COLORS[n.c]; onChange(); } if (e.target.closest("[data-min]")) { n.min = !n.min; el.classList.toggle("min", n.min); onChange(); } if (e.target.closest("[data-del]")) { if (!n.text || confirm("Delete this note?")) { el.remove(); onDelete(); } } };
  // drag
  el.querySelector("header").addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return; e.preventDefault(); const host = el.offsetParent || el.parentElement, W = host.clientWidth, sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop;
    const mv = (ev) => { el.style.left = Math.max(0, Math.min(W - 60, ox + ev.clientX - sx)) + "px"; el.style.top = Math.max(0, oy + ev.clientY - sy) + "px"; };
    const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); n.x = +((el.offsetLeft / W) * 100).toFixed(2); n.y = el.offsetTop; el.style.left = n.x + "%"; onChange(); };
    addEventListener("pointermove", mv); addEventListener("pointerup", up);
  });
  return el;
}
async function renderStickies(root, t) {
  if (!root?.querySelector || !t?.url) return; await load();
  const list = all[key(t.url)] || []; const html = root.querySelector(".kb-html"); if (!html) return;
  root.querySelectorAll(".kb-sticky").forEach((x) => x.remove()); if (!list.length) return;
  if (!root.querySelector("#kbsticky-style")) { const st = document.createElement("style"); st.id = "kbsticky-style"; st.textContent = STYLE; html.append(st); }
  if (getComputedStyle(html).position === "static") html.style.position = "relative";
  for (const n of list) html.append(noteEl(n, save, () => { all[key(t.url)] = (all[key(t.url)] || []).filter((x) => x.id !== n.id); if (!all[key(t.url)].length) delete all[key(t.url)]; save(); }));
}
async function addSticky(root, t, sc) {
  if (!t?.url || !root?.querySelector(".kb-html")) return toast("Open a page first.");
  await load(); const html = root.querySelector(".kb-html");
  const y = Math.round((sc?.scrollTop || 0) + (sc?.clientHeight || 600) * 0.25 - (html.offsetTop || 0));
  const n = { id: Date.now().toString(36), x: 55, y: Math.max(10, y), text: "", c: "yellow", t: Date.now() };
  (all[key(t.url)] ||= []).push(n); save(); await renderStickies(root, t);
  root.querySelector(`.kb-sticky[data-id="${n.id}"] [contenteditable]`)?.focus();
  toast("Sticky note added. Drag it by its top bar; it'll be here when you come back.", { ms: 3500 });
}
async function allStickies(go) {
  await load(); const pages = Object.entries(all).filter(([, l]) => l.length); if (!pages.length) return toast("You have no sticky notes yet.");
  const m = modal({ title: "All my sticky notes", wide: true, body: pages.map(([u, l]) => `<div style="padding:8px 0;border-bottom:1px solid rgba(127,127,160,.25)"><a href="#" data-u="${esc(u)}"><b>${esc(u.replace(/^https?:\/\//, "").slice(0, 80))}</b></a>${l.map((n) => `<p style="margin:6px 0 0;padding:6px 8px;border-radius:6px;background:${COLORS[n.c] || COLORS.yellow};color:#222;white-space:pre-wrap">${esc(n.text || "(empty)")}</p>`).join("")}</div>`).join("") + `<p><button class="btn btn-sm" type="button" id="st-md">Copy all as Markdown</button></p>` });
  m.root.onclick = (e) => { const a = e.target.closest("[data-u]"); if (a) { e.preventDefault(); m.close(); go(a.dataset.u, { newTab: true }); } };
  $("#st-md", m.root).onclick = () => navigator.clipboard?.writeText(pages.map(([u, l]) => `## ${u}\n\n${l.map((n) => `> ${(n.text || "").replace(/\n/g, "\n> ")}`).join("\n\n")}`).join("\n\n")).then(() => toast("Copied."), () => toast("Couldn't copy."));
}

// ---------- compare two tabs ----------
const paras = (t) => { const d = t.data?.html ? new DOMParser().parseFromString(t.data.html, "text/html") : null; if (!d) return []; d.querySelectorAll("script,style,nav,header,footer,aside,noscript").forEach((n) => n.remove()); return [...d.querySelectorAll("h1,h2,h3,h4,p,li,td,pre,blockquote")].map((n) => (n.textContent || "").replace(/\s+/g, " ").trim()).filter((s) => s.length > 2).slice(0, 1500); };
function lcsDiff(A, B) {
  if (A.length * B.length > 2.5e6) return null;
  const n = A.length, m = B.length, L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < n && j < m) { if (A[i] === B[j]) { out.push([" ", A[i]]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) out.push(["-", A[i++]]); else out.push(["+", B[j++]]); }
  while (i < n) out.push(["-", A[i++]]); while (j < m) out.push(["+", B[j++]]); return out;
}
function compareTabs(T, B) {
  const a = T(); if (!a.data?.html) return toast("Open a page first.");
  const others = B.tabs.filter((x) => x !== a && x.data?.html); if (!others.length) return toast("Open another page in a second tab to compare with.");
  const m = modal({ title: "Compare with another tab", wide: true, body: `<label class="lbl">Compare this page with</label><select class="field" id="cmp-t">${others.map((x, i) => `<option value="${i}">${esc((x.custom || x.title || x.url).slice(0, 80))}</option>`).join("")}</select><label class="check" style="margin:8px 0"><input type="checkbox" id="cmp-same"> Show unchanged paragraphs too</label><p class="status" id="cmp-s"></p><div id="cmp-o" style="max-height:60vh;overflow:auto;font-size:14px"></div>` });
  const run = () => {
    const b = others[+$("#cmp-t", m.root).value], d = lcsDiff(paras(a), paras(b)), same = $("#cmp-same", m.root).checked;
    if (!d) return ($("#cmp-s", m.root).textContent = "Those pages are too long to compare here.");
    const add = d.filter((x) => x[0] === "+").length, del = d.filter((x) => x[0] === "-").length;
    $("#cmp-s", m.root).textContent = add || del ? `${del} paragraph${del === 1 ? "" : "s"} only on this page, ${add} only on the other.` : "The text of the two pages is the same.";
    $("#cmp-o", m.root).innerHTML = d.filter((x) => same || x[0] !== " ").map(([k, s]) => `<p style="margin:4px 0;padding:4px 8px;border-radius:6px;background:${k === "+" ? "rgba(63,166,106,.18)" : k === "-" ? "rgba(229,83,75,.18)" : "transparent"}"><b>${k === "+" ? "Other" : k === "-" ? "This" : "Both"}</b> · ${esc(s)}</p>`).join("");
  };
  $("#cmp-t", m.root).onchange = run; $("#cmp-same", m.root).onchange = run; run();
}

function items({ T, B, go, root, scroller }) {
  return [
    { label: "Add a sticky note to this page", icon: "edit", run: () => addSticky(root(), T(), scroller()) },
    { label: "All my sticky notes…", icon: "list", run: () => allStickies(go) },
    { label: "Compare this page with another tab…", icon: "pages", run: () => compareTabs(T, B) },
  ];
}

return { renderStickies, items };
})();

// --- webplus21.js (WP21) ---
export const WP21 = (() => {
// Kitsune Browser, v130:
//  - "Continue reading" on the start page: long pages you left part-way, with how far you got
//  - a magnifier for pictures: hover a picture to see it up close, at its full resolution

async function continueReading(container, go) {
  if (!container || container.querySelector("#kb-cont")) return;
  const [scroll, hist] = await Promise.all([kvGet("webScroll", {}), kvGet("webHistory", [])]);
  const titles = new Map((hist || []).map((h) => [h.url.split("#")[0], h.title]));
  const seen = new Set(), rows = Object.entries(scroll || {}).map(([k, v]) => ({ mode: k.slice(0, 1), url: k.slice(2), ...v }))
    .filter((x) => x.p > 0.08 && x.p < 0.92 && x.y > 900 && Date.now() - x.t < 30 * 864e5 && /^https?:/.test(x.url))
    .sort((a, b) => b.t - a.t).filter((x) => !seen.has(x.url) && seen.add(x.url)).slice(0, 6);
  if (!rows.length) return;
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
  const sec = document.createElement("section"); sec.id = "kb-cont"; sec.style.cssText = "margin:0 0 22px";
  sec.innerHTML = `<h3 style="margin:0 0 10px;font-size:15px">Continue reading</h3><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px">${rows.map((x) => `<button type="button" data-u="${esc(x.url)}" style="text-align:left;border:1px solid var(--line,#3a3e66);border-radius:12px;padding:10px 12px;background:var(--surface,transparent);color:inherit;cursor:pointer;font:inherit"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px">${esc(titles.get(x.url) || host(x.url))}</b><small style="opacity:.65">${esc(host(x.url))} · ${Math.round(x.p * 100)}% read${x.mode === "r" ? " · reader" : ""}</small><span style="display:block;height:4px;border-radius:2px;background:rgba(127,127,160,.25);margin-top:8px;overflow:hidden"><i style="display:block;height:100%;width:${Math.round(x.p * 100)}%;background:var(--accent,#f2a03f)"></i></span></button>`).join("")}</div>`;
  sec.onclick = (e) => { const b = e.target.closest("[data-u]"); if (b) go(b.dataset.u); };
  const start = container.querySelector(".kb-start") || container; const first = start.querySelector("form, .kb-dial, section");
  first?.nextSibling ? start.insertBefore(sec, first.nextSibling) : start.prepend(sec);
}

// ---------- picture magnifier ----------
const magOn = () => localStorage.getItem("kitsune.webMagnifier") === "1";
function magnifier(root) {
  if (!root?.addEventListener || root.__kbMag) return; root.__kbMag = true;
  let lens = null, cur = null;
  const hide = () => { if (lens) lens.style.display = "none"; cur = null; };
  root.addEventListener("mousemove", (e) => {
    if (!magOn()) return hide();
    const img = e.target.closest?.("img"); if (!img || !img.naturalWidth || img.naturalWidth < img.clientWidth * 1.15 && img.clientWidth > 300) return hide();
    if (!lens) { lens = document.createElement("div"); lens.style.cssText = "position:fixed;z-index:99;width:200px;height:200px;border-radius:50%;border:3px solid #fff;box-shadow:0 8px 30px rgba(0,0,0,.45);pointer-events:none;background-repeat:no-repeat;background-color:#fff"; (root.querySelector(".kb-html") || root).append(lens); }
    const r = img.getBoundingClientRect(), z = Math.max(2, img.naturalWidth / r.width * 1.1), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    if (cur !== img) { lens.style.backgroundImage = `url("${(img.currentSrc || img.src).replace(/"/g, "%22")}")`; cur = img; }
    lens.style.backgroundSize = `${r.width * z}px ${r.height * z}px`; lens.style.backgroundPosition = `${-(fx * r.width * z - 100)}px ${-(fy * r.height * z - 100)}px`;
    lens.style.left = e.clientX - 100 + "px"; lens.style.top = e.clientY - 100 + "px"; lens.style.display = "block";
  }, { passive: true });
  root.addEventListener("mouseleave", hide, { passive: true });
  root.addEventListener("scroll", hide, { passive: true, capture: true });
}

function items({ root }) {
  return [{ label: magOn() ? "Picture magnifier: on (turn off)" : "Picture magnifier (hover to zoom)", icon: "zoom", run: () => { try { magOn() ? localStorage.removeItem("kitsune.webMagnifier") : localStorage.setItem("kitsune.webMagnifier", "1"); } catch {} magnifier(root()); toast(magOn() ? "Hover a picture to see it up close." : "Picture magnifier off."); } }];
}

return { continueReading, magnifier, items };
})();

// --- webplus22.js (WP22) ---
export const WP22 = (() => {
// Kitsune Browser, v131:
//  - flashcards from highlights: tap a word in any web highlight to make it a fill-in-the-blank flashcard
//    (it joins your Notebook vocabulary and its spaced-repetition reviews)
//  - highlights as an Anki deck (CSV with the word blanked out of its sentence)
//  - a highlight of yours on the start page, to bring back something you once marked

const clipsOf = async (url) => { const all = (await kvGet("webClips", {})) || {}; if (url) { const k = Object.keys(all).find((x) => url.startsWith(x) || x.startsWith(url.replace(/#.*$/, ""))); return k ? [all[k]] : []; } return Object.values(all); };

async function cardsFromHighlights(t, everywhere) {
  const pages = (await clipsOf(everywhere ? "" : t.url)).filter((p) => p.clips?.length);
  if (!pages.length) return toast(everywhere ? "You haven't highlighted anything in the browser yet." : "You haven't highlighted anything on this page. Select text and pick a colour to highlight it.");
  const { saveWord, define } = await import("./lookup.js");
  const m = modal({ title: "Make flashcards from highlights", wide: true, body: `<p class="muted" style="margin-top:0">Tap a word in a highlight. It becomes a fill-in-the-blank card with that sentence, looked up in the dictionary, and joins your Notebook reviews.</p><div id="fc-l" style="max-height:60vh;overflow:auto">${pages.map((p) => `<h4 style="margin:12px 0 4px">${esc(p.title || p.url)}</h4>${p.clips.map((c) => `<p style="margin:0 0 8px;padding:6px 8px;border-radius:6px;background:rgba(255,224,102,.15);line-height:1.9" data-ctx="${esc(c.text)}" data-src="${esc(p.title || "")}">${c.text.split(/(\s+)/).map((w) => /\p{L}{3,}/u.test(w) ? `<button type="button" class="fc-w" style="border:0;background:none;color:inherit;font:inherit;padding:0 1px;cursor:pointer;border-bottom:1px dotted currentColor">${esc(w)}</button>` : esc(w)).join("")}</p>`).join("")}`).join("")}</div><p class="status" id="fc-s"></p>` });
  m.root.onclick = async (e) => {
    const b = e.target.closest(".fc-w"); if (!b) return;
    const word = b.textContent.replace(/^[^\p{L}]+|[^\p{L}'-]+$/gu, ""), p = b.closest("[data-ctx]"), s = $("#fc-s", m.root);
    s.textContent = `Looking up “${word}”…`;
    let def = "", pos = ""; try { const d = await define(word); def = d.senses[0]?.defs[0] || ""; pos = d.senses[0]?.pos || ""; } catch {}
    const ok = await saveWord({ word, def: def || "(add a meaning in your Notebook)", pos, context: p.dataset.ctx, book: p.dataset.src || "Web highlight" });
    b.style.background = ok ? "rgba(63,166,106,.35)" : "rgba(127,127,160,.3)"; b.style.borderRadius = "4px";
    s.textContent = ok ? `Added “${word}” to your flashcards${def ? `: ${def.slice(0, 80)}` : ""}.` : `“${word}” is already in your flashcards.`;
  };
}

async function ankiCsv() {
  const pages = (await clipsOf("")).filter((p) => p.clips?.length); if (!pages.length) return toast("You haven't highlighted anything in the browser yet.");
  const cell = (s) => `"${String(s).replace(/"/g, '""')}"`, rows = [];
  for (const p of pages) for (const c of p.clips) { const words = c.text.match(/\p{L}{6,}/gu) || []; const w = words.sort((a, b) => b.length - a.length)[0]; const front = w ? c.text.replace(w, "{{c1::" + w + "}}") : c.text; rows.push([front, `${p.title || ""} — ${p.url}`].map(cell).join(",")); }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" })); a.download = "kitsune-highlights-anki.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  toast(`Saved ${rows.length} cards. In Anki, import as “Cloze”, with fields separated by commas.`, { ms: 6000 });
}

async function startHighlight(container, go) {
  if (!container || container.querySelector("#kb-hlq")) return;
  const pages = (await clipsOf("")).filter((p) => p.clips?.length); if (!pages.length) return;
  const all = pages.flatMap((p) => p.clips.filter((c) => c.text.length > 30 && c.text.length < 400).map((c) => ({ ...c, p }))); if (!all.length) return;
  const day = Math.floor(Date.now() / 864e5), pick = all[day % all.length];
  const sec = document.createElement("section"); sec.id = "kb-hlq"; sec.style.cssText = "margin:0 0 22px";
  sec.innerHTML = `<h3 style="margin:0 0 8px;font-size:15px">From your highlights</h3><blockquote style="margin:0;padding:12px 16px;border-left:4px solid var(--accent,#f2a03f);border-radius:0 10px 10px 0;background:rgba(127,127,160,.08);font:17px/1.55 Georgia,serif">“${esc(pick.text)}”<footer style="font:12px system-ui,sans-serif;opacity:.7;margin-top:6px"><a href="#" data-u="${esc(pick.p.url)}" style="color:inherit">${esc(pick.p.title || pick.p.url)}</a>${pick.t ? ` · ${new Date(pick.t).toLocaleDateString()}` : ""}</footer></blockquote>`;
  sec.onclick = (e) => { const a = e.target.closest("[data-u]"); if (a) { e.preventDefault(); go(a.dataset.u); } };
  const start = container.querySelector(".kb-start") || container, cont = start.querySelector("#kb-cont");
  const f = start.querySelector("form"); if (cont) cont.after(sec); else if (f) f.after(sec); else start.prepend(sec);
}

function items({ T }) {
  return [
    { label: "Make flashcards from this page's highlights…", icon: "highlight", run: () => cardsFromHighlights(T(), false) },
    { label: "Make flashcards from all my web highlights…", icon: "highlight", run: () => cardsFromHighlights(T(), true) },
    { label: "Export my highlights as an Anki deck (CSV)", icon: "download", run: ankiCsv },
  ];
}

return { startHighlight, items };
})();

// --- webplus23.js (WP23) ---
export const WP23 = (() => {
// Kitsune Browser, v132: comics on web pages.
//  - Read as comic: the big pictures on a page (a webcomic, a webtoon chapter, an artist's page) open in Kitsune's
//    manga reader, with its page turning, spreads, long-strip mode, zoom and bookmarks
//  - Save to my library as a comic: the pictures are downloaded and kept on this device, so they read offline
//  - Save the pictures as a CBZ comic file
// Only for pictures you're allowed to keep (your own, free or openly licensed comics).

function comicPages(root) {
  if (!root?.querySelectorAll) return [];
  const imgs = [...root.querySelectorAll("img")].map((img) => ({ img, src: img.currentSrc || img.src || img.getAttribute("data-src") || "" })).filter((x) => x.src && !x.src.startsWith("data:") && !/(logo|avatar|icon|sprite|banner|ad[sx]?[-_/]|button|badge|emoji)/i.test(x.src));
  const dir = (u) => u.replace(/[?#].*$/, "").replace(/[^/]*$/, "");
  const big = (x) => { const w = x.img.naturalWidth || +x.img.getAttribute("width") || 0, h = x.img.naturalHeight || +x.img.getAttribute("height") || 0; return w >= 300 && h >= 300 ? { w, h } : null; };
  // pictures that have loaded and are big, plus not-yet-loaded ones from the same folder as those (lazy-loaded pages)
  const confirmed = imgs.filter(big), dirs = new Map(); confirmed.forEach((x) => dirs.set(dir(x.src), (dirs.get(dir(x.src)) || 0) + 1));
  const mainDir = [...dirs.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const seen = new Set(), out = [];
  for (const x of imgs) {
    if (seen.has(x.src)) continue; const sz = big(x);
    if (sz || (mainDir && dirs.get(mainDir) >= 2 && dir(x.src) === mainDir && !x.img.naturalWidth)) { seen.add(x.src); out.push({ src: x.src, w: sz?.w || 0, h: sz?.h || 0 }); }
  }
  return out;
}
const isStrip = (pages) => pages.filter((p) => p.h > p.w * 1.6).length > pages.length / 2;
const titleOf = (t) => (t.custom || t.title || "Web comic").replace(/\s[-|·–—]\s[^-|·–—]*$/, "").slice(0, 120);
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };

async function readAsComic(root, t) {
  const pages = comicPages(root); if (pages.length < 2) return toast("This page doesn't have enough big pictures to read as a comic.");
  const item = { id: "webcomic-" + (t.url || "").replace(/[^\w]+/g, "-").slice(-80), type: "manga", title: titleOf(t), series: hostOf(t.url), pages: pages.length, dir: isStrip(pages) ? "scroll" : "ltr", source: { kind: "urls", urls: pages.map((p) => p.src) }, origin: "Read from " + hostOf(t.url), tags: [], added: Math.floor(Date.now() / 1000) };
  (await import("./views/common.js")).openItem(item);
}
async function fetchBlob(src) {
  try { const r = await fetch(src, { mode: "cors" }); if (r.ok) { const b = await r.blob(); if (/^image\//.test(b.type)) return b; } } catch {}
  const r = await fetch("/api/browse/img?url=" + encodeURIComponent(src)); if (!r.ok) throw new Error("blocked"); return r.blob();
}
async function download(root, t, onEach) {
  const pages = comicPages(root); if (pages.length < 1) throw new Error("There are no big pictures on this page.");
  const blobs = []; let fail = 0;
  for (let i = 0; i < pages.length; i++) { onEach(i, pages.length); try { blobs.push(await fetchBlob(pages[i].src)); } catch { fail++; } }
  return { blobs, fail, strip: isStrip(pages) };
}
function saveDialog(root, t, asCbz) {
  const n = comicPages(root).length; if (n < 1) return toast("There are no big pictures on this page.");
  const m = modal({ title: asCbz ? "Save as a CBZ comic file" : "Save to my library as a comic", body: `<p style="margin-top:0">${n} picture${n === 1 ? "" : "s"} from <b>${esc(hostOf(t.url))}</b>.</p><label class="lbl">Title</label><input class="field" id="wc-t" value="${esc(titleOf(t))}"><p class="hint">Only keep comics you're allowed to: your own, free to share, or openly licensed.</p><p class="status" id="wc-s"></p>`, actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" type="button" id="wc-go">${asCbz ? "Save file" : "Save"}</button>` });
  $("#wc-go", m.root).onclick = async () => {
    const s = $("#wc-s", m.root), title = $("#wc-t", m.root).value.trim() || titleOf(t); $("#wc-go", m.root).disabled = true;
    try {
      const { blobs, fail, strip } = await download(root, t, (i, all) => (s.textContent = `Downloading picture ${i + 1} of ${all}…`));
      if (!blobs.length) throw new Error("None of the pictures could be downloaded: that site doesn't allow it.");
      if (asCbz) {
        s.textContent = "Packing the file…"; const { getJSZip } = await import("./util.js"); const JSZip = await getJSZip(), zip = new JSZip();
        blobs.forEach((b, i) => zip.file(`${String(i + 1).padStart(3, "0")}.${(b.type.split("/")[1] || "jpg").replace("jpeg", "jpg").replace(/\+.*$/, "")}`, b));
        zip.file("ComicInfo.xml", `<?xml version="1.0"?><ComicInfo><Title>${esc(title)}</Title><Web>${esc(t.url)}</Web><PageCount>${blobs.length}</PageCount></ComicInfo>`);
        const out = await zip.generateAsync({ type: "blob" }), a = document.createElement("a"); a.href = URL.createObjectURL(out); a.download = title.replace(/[^\w.-]+/g, "_").slice(0, 80) + ".cbz"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        m.close(); toast(`Saved ${blobs.length} pages as a CBZ file${fail ? ` (${fail} couldn't be downloaded)` : ""}.`);
      } else {
        const { saveItem } = await import("./store.js");
        const item = await saveItem({ id: uid("v-"), type: "manga", title, series: hostOf(t.url), pages: blobs.length, dir: strip ? "scroll" : null, source: { kind: "blobs", blobs }, origin: "Saved from " + hostOf(t.url), link: null, tags: ["web comics"], status: "unread", rating: 0, added: Math.floor(Date.now() / 1000) });
        m.close(); toast(`Saved “${item.title}” (${blobs.length} pages) to your library${fail ? `. ${fail} pictures couldn't be downloaded` : ""}.`, { action: "Read", onAction: async () => (await import("./views/common.js")).openItem(item) });
      }
    } catch (e) { s.textContent = e.message; $("#wc-go", m.root).disabled = false; }
  };
}

function afterRender({ root, t, B }) {
  $("#kb-comic", B.view)?.remove(); if (localStorage.getItem("kitsune.webNoComicChip") === "1") return;
  const pages = comicPages(root); if (pages.length < 3 || pages.filter((p) => !p.w || p.h > p.w * 1.15).length < 3) return;
  const el = document.createElement("button"); el.id = "kb-comic"; el.type = "button"; el.textContent = `📖 Read as comic (${pages.length})`;
  el.style.cssText = `position:absolute;right:14px;top:${$("#kb-schema", B.view) || $("#kb-schema2", B.view) ? 124 : 44}px;z-index:19;font:600 12px system-ui,sans-serif;padding:6px 12px;border-radius:99px;border:1px solid var(--line,#3a3e66);background:var(--surface,#1c1d33);color:inherit;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)`;
  el.onclick = () => readAsComic(root, t);
  ($("#kb-body", B.view) || B.view).append(el);
}

function items({ T, root }) {
  return [
    { label: "Read this page's pictures as a comic", icon: "comics", run: () => readAsComic(root(), T()) },
    { label: "Save this page's pictures to my library as a comic…", icon: "plus", run: () => saveDialog(root(), T(), false) },
    { label: "Save this page's pictures as a CBZ file…", icon: "download", run: () => saveDialog(root(), T(), true) },
  ];
}

return { comicPages, afterRender, items };
})();

// --- webplus24.js (WP24) ---
export const WP24 = (() => {
// Kitsune Browser, v133: ebooks on web pages.
//  - a page that offers an ebook (Standard Ebooks, Project Gutenberg, Internet Archive, authors' sites, publishers'
//    free books) gets an "Add this ebook" button that downloads it straight into your library
//  - "Add the ebooks linked on this page": pick several from an author or catalogue page and add them in one go

const EXT = /\.(epub|pdf|cbz|cbr|txt)(?:[?#]|$)/i;
function ebookLinks(root, base) {
  const out = [], seen = new Set();
  for (const a of root?.querySelectorAll?.("a[href]") || []) {
    let u; try { u = new URL(a.getAttribute("href"), base).href; } catch { continue; }
    if (!EXT.test(u) && !/\/ebooks\/\d+\.epub|\/epub\/\d+|\/download\/epub/i.test(u)) continue;
    if (/kepub|_advanced|\.azw3|\.mobi|\.images/i.test(u) || seen.has(u)) continue; seen.add(u);
    const label = (a.textContent || a.getAttribute("title") || "").replace(/\s+/g, " ").trim();
    out.push({ u, label, kind: (u.match(EXT)?.[1] || "epub").toLowerCase(), size: (a.closest("tr, li, p")?.textContent.match(/(\d+(?:\.\d+)?)\s*(MB|KB)/i) || [])[0] || "" });
  }
  // best first: EPUB, then PDF, then the rest
  return out.sort((x, y) => ["epub", "pdf", "cbz", "txt", "cbr"].indexOf(x.kind) - ["epub", "pdf", "cbz", "txt", "cbr"].indexOf(y.kind));
}
async function addOne(u, name, retried = false) {
  const r = await fetch("/api/browse/file?url=" + encodeURIComponent(u));
  if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(e.error || "That file didn't download."); }
  let blob = await r.blob();
  if (/html/.test(blob.type) && !retried) { const d = new DOMParser().parseFromString(await blob.text(), "text/html"); const meta = d.querySelector('meta[http-equiv="refresh" i]')?.getAttribute("content")?.match(/url=(.+)$/i)?.[1]; const file = name.split("?")[0]; const link = [...d.querySelectorAll("a[href]")].map((x) => x.getAttribute("href")).find((h) => h.split("?")[0].endsWith(file) && h !== u); if (meta || link) return addOne(new URL((meta || link).replace(/^['"]|['"]$/g, ""), u).href, name, true); throw new Error("That link led to a web page, not a file."); }
  const { importFiles } = await import("./importers.js");
  const { items, errors } = await importFiles([new File([blob], name, { type: blob.type })], {});
  if (!items.length) throw new Error(errors.join(" ") || "Kitsune couldn't read that file.");
  return items[0];
}
const nameOf = (u) => { const raw = u.split(/[?#]/)[0].split("/").pop() || "book.epub"; let base = raw; try { base = decodeURIComponent(raw); } catch {} return base + (/\.(epub|pdf|cbz|cbr|txt)$/i.test(u.split(/[?#]/)[0]) ? "" : ".epub"); };

async function addBest(root, t) {
  const l = ebookLinks(root, t.url); if (!l.length) return toast("This page doesn't link to an ebook file.");
  toast("Downloading the ebook…", { ms: 2000 });
  try { const it = await addOne(l[0].u, nameOf(l[0].u)); toast(`Added “${it.title}” to your library.`, { action: "Read", onAction: async () => (await import("./views/common.js")).openItem(it) }); } catch (e) { toast(e.message); }
}
function addMany(root, t) {
  const l = ebookLinks(root, t.url); if (!l.length) return toast("This page doesn't link to any ebook files.");
  const m = modal({ title: `Ebooks linked on this page (${l.length})`, wide: true, body: `<p class="hint" style="margin-top:0">Add only books that are free to share or that you own.</p><div style="max-height:55vh;overflow:auto">${l.map((x, i) => `<label class="check" style="display:flex;gap:8px;align-items:flex-start;word-break:break-all"><input type="checkbox" data-i="${i}" ${i < 5 ? "checked" : ""}> <span><b>${esc(x.label || nameOf(x.u))}</b> <small class="muted">${x.kind.toUpperCase()}${x.size ? " · " + esc(x.size) : ""} · ${esc(nameOf(x.u))}</small></span></label>`).join("")}</div><p class="status" id="eb-s"></p>`, actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" type="button" id="eb-go">Add ticked books</button>` });
  $("#eb-go", m.root).onclick = async () => {
    const pick = [...m.root.querySelectorAll("[data-i]:checked")].map((c) => l[+c.dataset.i]), s = $("#eb-s", m.root); if (!pick.length) return;
    $("#eb-go", m.root).disabled = true; let ok = 0; const errs = [];
    for (const [i, x] of pick.entries()) { s.textContent = `Adding ${i + 1} of ${pick.length}: ${x.label || nameOf(x.u)}…`; try { await addOne(x.u, nameOf(x.u)); ok++; } catch (e) { errs.push(`${nameOf(x.u)}: ${e.message}`); } }
    m.close(); toast(`Added ${ok} book${ok === 1 ? "" : "s"} to your library.${errs.length ? ` ${errs.length} didn't work.` : ""}`, { action: "Library", onAction: () => (location.hash = "library") });
  };
}

function afterRender({ root, t, B }) {
  $("#kb-ebook", B.view)?.remove(); if (localStorage.getItem("kitsune.webNoEbookChip") === "1" || !t?.url) return;
  const l = ebookLinks(root, t.url); if (!l.length || l.length > 12) return; // a long list is a catalogue, not a book page
  const el = document.createElement("button"); el.id = "kb-ebook"; el.type = "button"; el.textContent = `📚 Add this ebook (${l[0].kind.toUpperCase()})`;
  const below = ["#kb-schema", "#kb-schema2", "#kb-comic"].filter((s) => $(s, B.view)).length;
  el.style.cssText = `position:absolute;right:14px;top:${44 + below * 40}px;z-index:19;font:600 12px system-ui,sans-serif;padding:6px 12px;border-radius:99px;border:1px solid var(--line,#3a3e66);background:var(--surface,#1c1d33);color:inherit;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)`;
  el.onclick = () => addBest(root, t);
  ($("#kb-body", B.view) || B.view).append(el);
}

function items({ T, root }) {
  return [
    { label: "Add this page's ebook to my library", icon: "plus", run: () => addBest(root(), T()) },
    { label: "Add the ebooks linked on this page…", icon: "book", run: () => addMany(root(), T()) },
  ];
}

return { afterRender, items };
})();

// --- webplus25.js (WP25) ---
export const WP25 = (() => {
// Kitsune Browser, v134: manga and anime pages meet the rest of Kitsune.
// On a page about a manga, manhwa, webtoon or anime (a news story, a review, a publisher's page, a wiki), find the series
// on AniList, then open it in Kitsune's own series page or put it on your wishlist.

async function gql(query, variables) {
  const h = btoa(JSON.stringify({ "content-type": "application/json", accept: "application/json" }));
  const r = await fetch("/api/browse/raw?url=" + encodeURIComponent("https://graphql.anilist.co"), { method: "POST", headers: { "content-type": "application/json", "x-kb-req-headers": h }, body: JSON.stringify({ query, variables }) });
  if (!r.ok) throw new Error("AniList didn't answer."); const j = await r.json(); return j.data ?? JSON.parse(j.text || "{}").data;
}
const Q = `query($s:String){Page(perPage:8){media(search:$s,sort:SEARCH_MATCH,isAdult:false){id type format status title{romaji english} coverImage{large color} startDate{year} averageScore volumes chapters episodes siteUrl}}}`;
function guess(t) {
  const d = t.doc, og = d?.querySelector?.('meta[property="og:title"]')?.getAttribute("content") || "", h1 = d?.querySelector?.("h1")?.textContent || "";
  let s = (og || h1 || t.title || "").replace(/\s[-|·–—:]\s.*$/, "").replace(/\b(manga|manhwa|manhua|webtoon|anime|volume|vol\.?|chapter|ch\.?|episode|ep\.?|review|trailer|season|official|read|online|free)\b.*$/i, "").replace(/["“”]/g, "").trim();
  return s.slice(0, 80);
}
const looksLikeManga = (t) => {
  if (/anilist\.co|kitsu\.(io|app)|myanimelist\.net/.test(t.url || "")) return false;
  const RE = /\b(manga|manhwa|manhua|webtoon|light novel|anime)\b/gi, d = t.doc;
  const head = `${t.title || ""} ${d?.querySelector?.('meta[name="keywords"]')?.getAttribute("content") || ""} ${d?.querySelector?.('meta[name="description"], meta[property="og:description"]')?.getAttribute("content") || ""}`;
  if ((head.match(RE) || []).length) return true;
  const body = (d?.body?.textContent || "").slice(0, 6000); return (body.match(RE) || []).length >= 4;
};

async function finder(t, go) {
  const m = modal({ title: "Find on AniList", wide: true, body: `<form id="al-f" style="display:flex;gap:8px"><input class="field" id="al-q" value="${esc(guess(t))}" style="flex:1" placeholder="Series title"><button class="btn btn-accent">Search</button></form><p class="status" id="al-s"></p><div id="al-r" style="display:grid;gap:8px"></div>` });
  const run = async () => {
    const q = $("#al-q", m.root).value.trim(); if (!q) return; $("#al-s", m.root).textContent = "Searching AniList…";
    try {
      const d = await gql(Q, { s: q }), list = d?.Page?.media || [], wl = (await kvGet("wishlist", [])) || [];
      $("#al-s", m.root).textContent = list.length ? "" : "No series found. Try a shorter or different title.";
      $("#al-r", m.root).innerHTML = list.map((x) => `<div style="display:flex;gap:10px;align-items:center;border:1px solid rgba(127,127,160,.3);border-radius:10px;padding:8px"><img src="${esc(x.coverImage?.large || "")}" alt="" referrerpolicy="no-referrer" style="width:54px;height:76px;object-fit:cover;border-radius:6px;background:${esc(x.coverImage?.color || "#888")}"><div style="flex:1;min-width:0"><b>${esc(x.title.english || x.title.romaji)}</b>${x.title.english && x.title.romaji !== x.title.english ? `<br><small class="muted">${esc(x.title.romaji)}</small>` : ""}<br><small class="muted">${esc([x.type, x.format, x.startDate?.year, x.averageScore ? x.averageScore + "%" : "", x.chapters ? x.chapters + " ch" : x.volumes ? x.volumes + " vol" : x.episodes ? x.episodes + " eps" : ""].filter(Boolean).join(" · ").replace(/_/g, " ").toLowerCase())}</small></div><div style="display:grid;gap:4px">${x.type === "MANGA" ? `<button class="btn btn-sm btn-accent" type="button" data-open="${x.id}">Open in Kitsune</button><button class="btn btn-sm" type="button" data-wish="${x.id}">${wl.some((w) => w.id === x.id) ? "On wishlist ✓" : "Add to wishlist"}</button>` : `<button class="btn btn-sm" type="button" data-al="${esc(x.siteUrl)}">Open on AniList</button>`}</div></div>`).join("");
      m.root.__list = list;
    } catch (e) { $("#al-s", m.root).textContent = e.message; }
  };
  $("#al-f", m.root).onsubmit = (e) => { e.preventDefault(); run(); };
  m.root.addEventListener("click", async (e) => {
    const o = e.target.closest("[data-open]"); if (o) { m.close(); location.hash = "manga/" + o.dataset.open; return; }
    const a = e.target.closest("[data-al]"); if (a) { m.close(); go(a.dataset.al, { newTab: true }); return; }
    const w = e.target.closest("[data-wish]"); if (w) {
      const x = (m.root.__list || []).find((y) => String(y.id) === w.dataset.wish); if (!x) return;
      const list = (await kvGet("wishlist", [])) || []; const i = list.findIndex((y) => y.id === x.id);
      if (i >= 0) { list.splice(i, 1); w.textContent = "Add to wishlist"; toast("Removed from your wishlist."); }
      else { list.unshift({ id: x.id, title: x.title.english || x.title.romaji, cover: x.coverImage?.large, color: x.coverImage?.color, volumes: x.volumes, status: x.status, links: [], added: Math.floor(Date.now() / 1000) }); w.textContent = "On wishlist ✓"; toast(`Added ${x.title.english || x.title.romaji} to your wishlist.`); }
      kvSet("wishlist", list);
    }
  });
  run();
}

function afterRender({ t, B, go }) {
  $("#kb-anilist", B.view)?.remove(); if (localStorage.getItem("kitsune.webNoAniChip") === "1" || !t?.url || !looksLikeManga(t)) return;
  const el = document.createElement("button"); el.id = "kb-anilist"; el.type = "button"; el.textContent = "🦊 Find this series";
  const below = ["#kb-schema", "#kb-schema2", "#kb-comic", "#kb-ebook"].filter((s) => $(s, B.view)).length;
  el.style.cssText = `position:absolute;right:14px;top:${44 + below * 40}px;z-index:19;font:600 12px system-ui,sans-serif;padding:6px 12px;border-radius:99px;border:1px solid var(--line,#3a3e66);background:var(--surface,#1c1d33);color:inherit;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)`;
  el.onclick = () => finder(t, go);
  ($("#kb-body", B.view) || B.view).append(el);
}

function items({ T, go }) {
  return [
    { label: "Find this manga or anime on AniList…", icon: "search", run: () => finder(T(), go) },
    { label: localStorage.getItem("kitsune.webNoAniChip") === "1" ? "“Find this series” button: off (turn on)" : "“Find this series” button: on (turn off)", icon: "sliders", run: () => { const off = localStorage.getItem("kitsune.webNoAniChip") !== "1"; try { off ? localStorage.setItem("kitsune.webNoAniChip", "1") : localStorage.removeItem("kitsune.webNoAniChip"); } catch {} toast(off ? "That button won't appear on manga pages." : "Manga and anime pages get a “Find this series” button."); } },
  ];
}

return { looksLikeManga, afterRender, items };
})();

// --- webplus26.js (WP26) ---
export const WP26 = (() => {
// Kitsune Browser, v145: six more page tools.
//  - a reading-time map, section by section, and a reading goal per site that counts the minutes you really spend
//  - every number on a page highlighted at once; the page's quotes and abbreviations collected; footnotes renumbered in order

const page = (root, t) => (root && root.querySelectorAll ? root : t?.doc);
const wordCount = (s) => ((s || "").match(/\S+/g) || []).length;

function readingMap(root, t) {
  const doc = page(root, t); if (!doc?.querySelectorAll) return toast("Open a page in Page or Reader mode first.");
  const blocks = [...doc.querySelectorAll("h1,h2,h3,h4,h5,h6,p,li,td,dd,blockquote,pre,figcaption")].filter((b) => !b.querySelector("p,li,td,dd,blockquote,figcaption"));
  const secs = [{ lvl: 0, title: "Before the first heading", words: 0, el: null }];
  for (const b of blocks) {
    if (/^H[1-6]$/.test(b.tagName)) secs.push({ lvl: +b.tagName[1], title: (b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80) || "(untitled)", words: 0, el: b });
    else secs.at(-1).words += wordCount(b.textContent);
  }
  if (secs.length < 2) return toast("This page has no headings to break down.");
  const WPM = 238; let at = 0;
  const rows = secs.map((s) => { const min = s.words ? Math.max(1, Math.round(s.words / WPM)) : 0; const r = { ...s, min, at: Math.round(at / WPM) }; at += s.words; return r; });
  const shown = rows.slice(0, 250);
  const m = modal({ title: "Reading time by section", wide: true, body: `<p class="hint" style="margin-top:0">${plural(at, "word")} · about ${fmtMinutes(Math.round(at / WPM) * 60)} in all · click a section to jump to it.</p><div class="kb-list">${shown.map((r, i) => `<button type="button" class="kb-li" data-i="${i}" style="margin-left:${Math.max(0, r.lvl - 1) * 18}px${r.el ? "" : ";opacity:.7"}"><span style="flex:1;min-width:0"><strong>${esc(r.title)}</strong><small>${r.min ? `${plural(r.min, "minute")}${r.at ? ` · after ${fmtDuration(r.at * 60)}` : ""}` : "no text"}</small></span></button>`).join("")}</div>${rows.length > shown.length ? `<p class="hint">${rows.length - shown.length} more sections not shown.</p>` : ""}`, actions: `<button class="btn" type="button" id="rm-c">Copy</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
  m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (!b) return; const el = shown[+b.dataset.i]?.el; if (!el?.scrollIntoView) return; el.scrollIntoView({ behavior: "smooth", block: "start" }); const o = el.style.outline; el.style.outline = "3px solid #ffd43b"; setTimeout(() => (el.style.outline = o), 1800); });
  $("#rm-c", m.root).onclick = () => navigator.clipboard?.writeText(rows.map((r) => `${"  ".repeat(Math.max(0, r.lvl - 1))}${r.title} — ${r.min ? plural(r.min, "minute") : "no text"}`).join("\n")).then(() => toast("Reading plan copied."), () => toast("Couldn't copy."));
}

function numberSpots(root, t) {
  const doc = page(root, t); if (!doc?.querySelectorAll) return toast("Open a page in Page or Reader mode first.");
  if (!window.Highlight || !CSS?.highlights) return toast("This browser can't highlight inside pages.");
  try { CSS.highlights.delete("kb-nums"); } catch {}
  const RE = /\d[\d,.]*\d|\d/g; const ranges = []; let n = 0, big = 0;
  const walk = document.createTreeWalker(doc, NodeFilter.SHOW_TEXT, { acceptNode: (x) => (x.parentElement?.closest("script,style,noscript,svg,textarea,select,code,pre,samp,kbd") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  let x; while ((x = walk.nextNode())) { const s = x.nodeValue; let mm; RE.lastIndex = 0; while ((mm = RE.exec(s))) { if (ranges.length >= 3000) break; const r = document.createRange(); r.setStart(x, mm.index); r.setEnd(x, mm.index + mm[0].length); ranges.push(r); n++; const v = parseFloat(mm[0].replace(/,/g, "")); if (v > big && v < 1e12) big = v; } }
  if (!n) return toast("No numbers found on this page.");
  if (!doc.querySelector("#kbnums-style")) { const st = document.createElement("style"); st.id = "kbnums-style"; st.textContent = "::highlight(kb-nums){background:rgba(255,213,74,.6)}"; (doc.querySelector(".kb-html") || doc.body || doc).append(st); }
  try { CSS.highlights.set("kb-nums", new Highlight(...ranges)); } catch { return toast("Couldn't highlight numbers here."); }
  toast(`Highlighted ${plural(n, "number")}.${big ? ` The biggest is ${big.toLocaleString()}.` : ""}`, { action: "Clear", onAction: () => { try { CSS.highlights.delete("kb-nums"); } catch {} } });
}

const FN_UNDO = new WeakMap();
function renumberFootnotes(root, t) {
  const doc = page(root, t); if (!doc?.querySelectorAll) return toast("Open a page in Page or Reader mode first.");
  const marks = [...doc.querySelectorAll('a[href^="#"]')].filter((a) => { const h = a.getAttribute("href") || "", id = a.id || "", cl = a.className || "", txt = (a.textContent || "").trim(); if (a.closest("nav, header") || !/note|fn|ref|cite|\d/i.test(h.slice(1)) || /#cite_ref|#fnref/i.test(h) || /backlink/i.test(cl + " " + id) || a.getAttribute("role") === "doc-backlink") return false; if (txt.length > 6) return false; return /^\[?\d{1,3}[a-z]?\]?$|^\[?[ivxl]{1,6}\]?$|^[*†‡§¶]+$/i.test(txt) || /fn|ref|note/i.test(id + " " + cl); });
  if (!marks.length) return toast("No footnote markers found on this page.");
  const order = new Map(); let k = 0, changed = 0;
  for (const a of marks) { const h = a.getAttribute("href"); if (!order.has(h)) order.set(h, ++k); const label = `[${order.get(h)}]`; if (!FN_UNDO.has(a)) FN_UNDO.set(a, a.textContent); if (a.textContent !== label && [...a.childNodes].every((c) => c.nodeType === 3)) { a.textContent = label; changed++; } }
  if (!changed) return toast("Footnote markers are already numbered in order.");
  toast(`Renumbered ${plural(order.size, "footnote")} (${marks.length} marker${marks.length === 1 ? "" : "s"}).`, { action: "Undo", onAction: () => { for (const a of marks) if (FN_UNDO.has(a)) { a.textContent = FN_UNDO.get(a); FN_UNDO.delete(a); } } });
}

function glossary(root, t) {
  const doc = page(root, t); if (!doc?.querySelectorAll) return toast("Open a page in Page or Reader mode first.");
  const seen = new Map();
  for (const el of doc.querySelectorAll("abbr[title], acronym[title], dfn[title]")) { const term = (el.textContent || "").replace(/\s+/g, " ").trim(), def = (el.getAttribute("title") || "").replace(/\s+/g, " ").trim(); if (!term || !def || term.length > 40 || seen.has(term.toLowerCase())) continue; seen.set(term.toLowerCase(), { term, def }); }
  const list = [...seen.values()].slice(0, 300);
  if (!list.length) return toast("No abbreviations or definitions on this page.");
  const m = modal({ title: `Abbreviations on this page (${list.length})`, wide: true, body: `<div class="kb-list">${list.map((x) => `<div class="kb-li" style="align-items:baseline"><b style="min-width:4.5em">${esc(x.term)}</b><span class="muted">${esc(x.def)}</span></div>`).join("")}</div>`, actions: `<button class="btn" type="button" id="gl-c">Copy as Markdown</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
  $("#gl-c", m.root).onclick = () => navigator.clipboard?.writeText(list.map((x) => `**${x.term}** — ${x.def}`).join("\n")).then(() => toast("Glossary copied."), () => toast("Couldn't copy."));
}

function quotes(root, t, go) {
  const doc = page(root, t); if (!doc?.querySelectorAll) return toast("Open a page in Page or Reader mode first.");
  const list = [...doc.querySelectorAll("blockquote, q")].map((q) => ({ text: (q.textContent || "").replace(/\s+/g, " ").trim(), cite: q.getAttribute("cite") || q.closest("figure")?.querySelector("figcaption")?.textContent?.replace(/\s+/g, " ").trim() || "", el: q })).filter((x) => x.text.length > 25 && !x.el.closest("nav, header, footer, aside") && !x.el.parentElement?.closest("blockquote")).slice(0, 100);
  if (!list.length) return toast("No quotes on this page.");
  const m = modal({ title: `Quotes on this page (${list.length})`, wide: true, body: list.map((x, i) => `<blockquote style="margin:0 0 10px;padding:8px 12px;border-left:3px solid var(--accent,#f2a03f);background:rgba(127,127,160,.08);border-radius:0 8px 8px 0">“${esc(x.text.slice(0, 400))}${x.text.length > 400 ? "…" : ""}”${x.cite ? `<footer class="muted" style="font-size:12px;margin-top:4px">${/^https?:/.test(x.cite) ? `<button type="button" class="btn btn-sm" data-c="${esc(x.cite)}">Source: ${esc(x.cite.replace(/^https?:\/\//, "").slice(0, 60))}</button>` : esc(x.cite)}</footer>` : ""}<button class="btn btn-sm" type="button" data-q="${i}" style="margin-top:6px">Show on page</button></blockquote>`).join(""), actions: `<button class="btn" type="button" id="qt-c">Copy as Markdown</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
  m.root.addEventListener("click", (e) => { const c = e.target.closest("[data-c]"); if (c) { m.close(); go?.(c.dataset.c, { newTab: true }); return; } const b = e.target.closest("[data-q]"); if (b) { const el = list[+b.dataset.q]?.el; m.close(); el?.scrollIntoView?.({ behavior: "smooth", block: "center" }); } });
  $("#qt-c", m.root).onclick = () => navigator.clipboard?.writeText(list.map((x) => `> ${x.text}${x.cite ? `\n> — ${x.cite}` : ""}`).join("\n\n")).then(() => toast("Quotes copied."), () => toast("Couldn't copy."));
}

async function readingGoal(T) {
  const t = T?.(); let h = ""; try { h = new URL(t?.url).hostname.replace(/^www\./, ""); } catch {}
  if (!h) return toast("Open a page first.");
  const db = (await kvGet("webReadGoal", null)) || { sites: {} }; db.sites ||= {}; const site = db.sites[h] ||= { goal: 15, days: {} }; site.days ||= {};
  const day = today(); site.days[day] ||= 0;
  let secs = 0, told = site.days[day] >= (site.goal || 0) * 60, run = false, id = null;
  const m = modal({ title: "Reading goal", body: `<p class="hint" style="margin-top:0">A stopwatch that counts the minutes you spend reading on <b>${esc(h)}</b>, remembered for this site, day by day. It only counts while Kitsune is open and visible.</p><div id="rg-t" style="font:600 40px ui-monospace,monospace;text-align:center;margin:8px 0">0:00</div><p class="hint" style="text-align:center" id="rg-s"></p><label style="display:flex;gap:8px;align-items:center;justify-content:center;margin:6px 0">Daily goal <input class="field" id="rg-g" type="number" min="0" max="960" value="${site.goal || 15}" style="width:70px"> minutes</label>`, actions: `<button class="btn" type="button" id="rg-p">Start</button><button class="btn btn-accent" type="button" data-close>Done</button>`, onClose: () => { clearInterval(id); const g = +$("#rg-g", m.root)?.value; if (g >= 0) site.goal = g; kvSet("webReadGoal", db); } });
  const stat = () => { const done = site.days[day], goal = (site.goal || 0) * 60; $("#rg-s", m.root).innerHTML = `Today on ${esc(h)}: <b>${fmtMinutes(done)}</b>${goal ? ` of ${fmtMinutes(goal)}${done >= goal ? " · goal reached ✓" : ""}` : ""}`; };
  $("#rg-p", m.root).onclick = () => { run = !run; $("#rg-p", m.root).textContent = run ? "Pause" : "Start"; if (run) $("#rg-t", m.root).textContent = fmtDuration(secs); };
  $("#rg-g", m.root).onchange = () => { const g = +$("#rg-g", m.root).value; if (g >= 0) site.goal = g; kvSet("webReadGoal", db); stat(); };
  id = setInterval(() => { if (document.hidden || !run) return; secs++; site.days[day]++; if (!told && site.goal > 0 && site.days[day] >= site.goal * 60) { told = true; toast(`Reading goal reached on ${h}: ${fmtMinutes(site.goal * 60)} today. Well read!`); } $("#rg-t", m.root).textContent = fmtDuration(secs); stat(); if (site.days[day] % 15 === 0) kvSet("webReadGoal", db); }, 1000);
  stat();
}

function items({ T, root, go }) {
  return [
    { label: "Reading time by section…", icon: "clock", run: () => readingMap(root?.(), T?.()) },
    { label: "Reading goal for this site…", icon: "chart", run: () => readingGoal(T) },
    { label: "Highlight every number on this page", icon: "highlight", run: () => numberSpots(root?.(), T?.()) },
    { label: "Quotes on this page…", icon: "spark", run: () => quotes(root?.(), T?.(), go) },
    { label: "Abbreviations and definitions on this page…", icon: "book", run: () => glossary(root?.(), T?.()) },
    { label: "Renumber this page's footnotes", icon: "list", run: () => renumberFootnotes(root?.(), T?.()) },
  ];
}

return { items };
})();

// --- webplus27.js (WP27) ---
export const WP27 = (() => {
// Kitsune Browser, v146: five more page tools.
//  - every time a page mentions ("9:30 ET", "14:00 GMT+2", "8 a.m.", "noon") shown as your own local time, jump-to included
//  - one pull-quote per heading (the first sentence under it); a read-only list of every form field with its label;
//    the years and dates on a page laid out as a timeline with their sentences; and nested lists flattened to one indented text file

const page = (root, t) => (root && root.querySelectorAll ? root : t?.doc);
const copy = (text, msg) => navigator.clipboard?.writeText(text).then(() => toast(msg || "Copied."), () => toast("Couldn't copy."));
const download = (name, text, type = "text/plain") => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
const jump = (el) => { if (!el?.scrollIntoView) return; el.scrollIntoView({ behavior: "smooth", block: "center" }); const o = el.style.outline; el.style.outline = "3px solid #ffd43b"; setTimeout(() => (el.style.outline = o), 1800); };
const eachText = (doc, fn, cap = 5000) => { if (!doc || !document.createTreeWalker) return; const w = document.createTreeWalker(doc, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement?.closest("script,style,noscript,svg,textarea,select,code,pre,samp,kbd") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) }); let x, i = 0; while ((x = w.nextNode()) && i++ < cap) fn(x); };

// ---------- local time everywhere ----------
const TZ_ABBR = "UTC|GMT|EST|EDT|CST|CDT|MST|MDT|PST|PDT|AKST|AKDT|HST|BST|CET|CEST|WET|WEST|EET|EEST|MSK|IST|JST|KST|SGT|HKT|AEST|AEDT|ACST|AWST|NZST|NZDT|BRT|ART|CAT|SAST|WAT|EAT|ET|CT|MT|PT";
const ZONES = { UTC: "UTC", GMT: "UTC", EST: "America/New_York", EDT: "America/New_York", ET: "America/New_York", CST: "America/Chicago", CDT: "America/Chicago", CT: "America/Chicago", MST: "America/Denver", MDT: "America/Denver", MT: "America/Denver", PST: "America/Los_Angeles", PDT: "America/Los_Angeles", PT: "America/Los_Angeles", AKST: "America/Anchorage", AKDT: "America/Anchorage", HST: "Pacific/Honolulu", BST: "Europe/London", CET: "Europe/Paris", CEST: "Europe/Paris", WET: "Europe/Lisbon", WEST: "Europe/Lisbon", EET: "Europe/Helsinki", EEST: "Europe/Helsinki", MSK: "Europe/Moscow", IST: "Asia/Kolkata", JST: "Asia/Tokyo", KST: "Asia/Seoul", SGT: "Asia/Singapore", HKT: "Asia/Hong_Kong", AEST: "Australia/Sydney", AEDT: "Australia/Sydney", ACST: "Australia/Adelaide", AWST: "Australia/Perth", NZST: "Pacific/Auckland", NZDT: "Pacific/Auckland", BRT: "America/Sao_Paulo", ART: "America/Argentina/Buenos_Aires", CAT: "Africa/Harare", SAST: "Africa/Johannesburg", WAT: "Africa/Lagos", EAT: "Africa/Nairobi" };
const PICK_ZONES = [["UTC", "UTC (the page means UTC)"], ["America/New_York", "New York (ET)"], ["America/Chicago", "Chicago (CT)"], ["America/Denver", "Denver (MT)"], ["America/Los_Angeles", "Los Angeles (PT)"], ["Europe/London", "London"], ["Europe/Paris", "Paris"], ["Europe/Moscow", "Moscow"], ["Asia/Kolkata", "India"], ["Asia/Tokyo", "Tokyo"], ["Asia/Seoul", "Seoul"], ["Asia/Singapore", "Singapore"], ["Asia/Hong_Kong", "Hong Kong"], ["Australia/Sydney", "Sydney"], ["Pacific/Auckland", "Auckland"], ["America/Sao_Paulo", "São Paulo"], ["Africa/Johannesburg", "Johannesburg"]];
const TIME_RE = new RegExp("\\b(\\d{1,2})(?:([.:])(\\d{2}))?\\s*([ap]\\.?\\s?m\\.?)?\\s*(?:\\(\\s*)?((?:UTC|GMT)\\s?[+-]\\s?\\d{1,2}(?::?\\d{2})?|" + TZ_ABBR + ")?\\)?(?![a-z])", "gi");
const NOON_RE = new RegExp("\\b(noon|midnight)\\b\\s*(?:\\(\\s*)?(" + TZ_ABBR + ")?\\)?(?![a-z])", "gi");
const partsCache = new Map();
const zoneParts = (ms, tz) => { if (!partsCache.has(tz)) partsCache.set(tz, new Intl.DateTimeFormat("en", { timeZone: tz, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })); const o = {}; for (const p of partsCache.get(tz).formatToParts(new Date(ms))) o[p.type] = p.value; return o; };
const wallToUtc = (tz, y, mo, d, h, mi) => { const asUTC = Date.UTC(y, mo - 1, d, h, mi); const off = (ms) => { const p = zoneParts(ms, tz); return Date.UTC(+p.year, +p.month - 1, +p.day, +(p.hour % 24), +p.minute, +p.second) - ms; }; let ms = asUTC - off(asUTC); for (let k = 0; k < 2; k++) { const o = off(ms); if (asUTC - o === ms) break; ms = asUTC - o; } return ms; };

function localTimes(root, t) {
  const doc = page(root, t); if (!doc?.querySelectorAll) return toast("Open a page in Page or Reader mode first.");
  const hits = [];
  eachText(doc, (n) => { const s = n.nodeValue || ""; let m; TIME_RE.lastIndex = 0; NOON_RE.lastIndex = 0;
    while ((m = TIME_RE.exec(s)) && hits.length < 150) { if (!(m[3] || m[4] || m[5])) continue; if (m[2] === "." && !m[4] && !m[5]) continue; let h = +m[1], mi = +(m[3] || 0), zone = m[5] || ""; if (m[4]) { if (h > 12) continue; h = /^p/i.test(m[4]) ? (h === 12 ? 12 : h + 12) : h === 12 ? 0 : h; } else if (h > 23) continue; if (mi > 59) continue; const raw = m[0].endsWith("(") ? m[0].slice(0, -1).trim() : m[0]; hits.push({ raw, h, mi, zone, ctx: s.slice(Math.max(0, m.index - 30), m.index + m[0].length + 30).replace(/\s+/g, " ").trim(), el: n.parentElement }); }
    while ((m = NOON_RE.exec(s)) && hits.length < 150) hits.push({ raw: m[0], h: /^mid/i.test(m[1]) ? 0 : 12, mi: 0, zone: m[2] || "", ctx: s.slice(Math.max(0, m.index - 30), m.index + m[0].length + 30).replace(/\s+/g, " ").trim(), el: n.parentElement });
  });
  if (!hits.length) return toast("No clock times on this page.");
  const srcZone = (z) => { const s = z.toUpperCase().replace(/\s+/g, ""); const om = s.match(/^(?:UTC|GMT)([+-])(\d{1,2})(\d{2})?$/); if (om) return { off: (om[1] === "-" ? -1 : 1) * (+om[2] * 60 + (om[3] ? +om[3] : 0)), name: s }; return { tz: ZONES[s] || "UTC", name: s }; };
  const msOf = (hit, assume) => { try { if (!hit.zone) { const now = zoneParts(Date.now(), assume); return wallToUtc(assume, +now.year, +now.month, +now.day, hit.h, hit.mi); } const z = srcZone(hit.zone); if (z.off != null) { const b = new Date(Date.now() - z.off * 60000); return Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate(), hit.h, hit.mi) - z.off * 60000; } const now = zoneParts(Date.now(), z.tz); return wallToUtc(z.tz, +now.year, +now.month, +now.day, hit.h, hit.mi); } catch { return null; } };
  const fmt = (ms) => new Date(ms).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" });
  const row = (x, i, assume) => { const ms = msOf(x, assume); return `<div class="kb-li" style="align-items:baseline;gap:10px"><b style="white-space:nowrap">${esc(x.raw)}</b><span style="flex:1;min-width:0">${ms == null ? `<span class="muted">couldn't convert this one</span>` : `${x.zone ? "→" : "≈"} <b>${esc(fmt(ms))}</b> <span class="muted">your time</span>`} <small class="muted" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.ctx)}</small></span><button class="btn" type="button" data-i="${i}">Show</button></div>`; };
  const draw = (assume) => ($("#lt-l", m.root).innerHTML = hits.map((x, i) => row(x, i, assume)).join(""));
  const m = modal({ title: `Times on this page (${hits.length})`, wide: true, body: `<p class="hint" style="margin-top:0">${plural(hits.length, "time mention")} turned into your own time zone. Times with a zone tag (ET, BST, GMT+2…) are exact, reading abbreviations the common way; ≈ marks bare times, which are read as whatever zone you pick:</p><label class="lbl">Bare times mean</label><select class="field" id="lt-z">${PICK_ZONES.map(([v, n2]) => `<option value="${esc(v)}" ${v === "UTC" ? "selected" : ""}>${esc(n2)}</option>`).join("")}</select><div class="kb-list" id="lt-l" style="margin-top:10px"></div>`, actions: `<button class="btn" type="button" id="lt-c">Copy</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
  draw("UTC");
  $("#lt-z", m.root).onchange = () => draw($("#lt-z", m.root).value);
  m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) jump(hits[+b.dataset.i]?.el); });
  $("#lt-c", m.root).onclick = () => { const assume = $("#lt-z", m.root).value; copy(hits.map((x) => { const ms = msOf(x, assume); return `${x.raw} → ${ms == null ? "?" : fmt(ms)} (your time)`; }).join("\n"), "Times copied."); };
}

// ---------- pull-quote harvester ----------
function pullQuotes(root, t) {
  const doc = page(root, t); if (!doc?.querySelectorAll) return toast("Open a page in Page or Reader mode first.");
  const heads = [...doc.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter((h) => !h.closest("nav,aside,footer") && (h.textContent || "").trim()).slice(0, 150);
  if (!heads.length) return toast("This page has no headings to summarise.");
  const sent = (txt) => { const s = txt.replace(/\s+/g, " ").trim(); const m = s.match(/^([\s\S]*?[.!?])(?:[\s"”’'\)\]]|$)/); return (m ? m[1] : s.slice(0, 180) + (s.length > 180 ? "…" : "")).slice(0, 400); };
  const cards = [];
  for (const h of heads) { let el = h.nextElementSibling; while (el && !/^H[1-6]$/.test(el.tagName) && !el.querySelector("h1,h2,h3,h4,h5,h6")) { if (/^(P|LI|DD|TD|BLOCKQUOTE|FIGCAPTION)$/.test(el.tagName)) { const s = sent(el.textContent || ""); if (s.replace(/\W/g, "").length > 12) { cards.push({ title: (h.textContent || "").replace(/\s+/g, " ").trim().slice(0, 90), quote: s, el: h }); break; } } el = el.nextElementSibling; } }
  if (!cards.length) return toast("No readable text under this page's headings.");
  const m = modal({ title: `Pull-quote summary (${cards.length})`, wide: true, body: `<p class="hint" style="margin-top:0">The first sentence under each heading, as a summary card of the whole page. Click one to see its section in place.</p><div class="kb-list">${cards.map((c, i) => `<button type="button" class="kb-li" data-i="${i}" style="text-align:left;align-items:baseline"><span style="flex:1;min-width:0"><strong>${esc(c.title)}</strong><br><span class="muted">“${esc(c.quote)}”</span></span></button>`).join("")}</div>`, actions: `<button class="btn" type="button" id="pq-c">Copy as Markdown</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
  m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) jump(cards[+b.dataset.i]?.el); });
  $("#pq-c", m.root).onclick = () => copy(cards.map((c) => `## ${c.title}\n${c.quote}`).join("\n\n"), "Summary copied.");
}

// ---------- form field audit ----------
function formAudit(root, t) {
  const doc = page(root, t); if (!doc?.querySelectorAll) return toast("Open a page in Page or Reader mode first.");
  const fields = [...doc.querySelectorAll("input,select,textarea")].filter((f) => (f.getAttribute("type") || "").toLowerCase() !== "hidden").slice(0, 400);
  if (!fields.length) return toast("No form fields on this page.");
  const labelOf = (f) => { const id = (f.getAttribute("id") || "").replace(/["\\]/g, ""); const lab = (id && doc.querySelector(`label[for="${id}"]`)) || f.closest("label"); if (lab) return (lab.textContent || "").replace(/\s+/g, " ").trim().slice(0, 70); return (f.getAttribute("aria-label") || f.getAttribute("title") || f.getAttribute("placeholder") || "").replace(/\s+/g, " ").trim().slice(0, 70); };
  const rows = fields.map((f, i) => ({ i, kind: f.tagName === "INPUT" ? (f.getAttribute("type") || "text").toLowerCase() : f.tagName.toLowerCase(), lab: labelOf(f), name: f.getAttribute("name") || "", req: f.hasAttribute("required"), el: f }));
  const unlabeled = rows.filter((r) => !r.lab).length;
  const m = modal({ title: `Form fields on this page (${rows.length})`, wide: true, body: `<p class="hint" style="margin-top:0">Read-only: nothing you have typed is read, changed or sent anywhere. Click a row to see the field in place.${unlabeled ? " " + (unlabeled === 1 ? "One field has no label." : plural(unlabeled, "field") + " have no label.") : ""}</p><div class="kb-list">${rows.map((r) => `<button type="button" class="kb-li" data-i="${r.i}" style="align-items:baseline;gap:8px"><code style="padding:1px 6px;border-radius:6px;background:rgba(127,127,160,.15)">${esc(r.kind)}</code><span style="flex:1;min-width:0">${r.lab ? esc(r.lab) : `<span class="muted">(no label)</span>`}${r.name ? ` <small class="muted">name: ${esc(r.name)}</small>` : ""}${r.req ? ` <small style="color:#c0392b">required</small>` : ""}</span></button>`).join("")}</div>`, actions: `<button class="btn" type="button" id="fa-c">Copy list</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
  m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) jump(rows[+b.dataset.i]?.el); });
  $("#fa-c", m.root).onclick = () => copy(rows.map((r) => `${r.kind}\t${r.lab || "(no label)"}${r.name ? `\tname=${r.name}` : ""}${r.req ? "\trequired" : ""}`).join("\n"), "Field list copied.");
}

// ---------- timeline extractor ----------
const MON = {}; "jan feb mar apr may jun jul aug sep oct nov dec".split(" ").forEach((mm, i) => (MON[mm] = i + 1));
const DATE_RE = /\b(\d{4})-(\d{2})-(\d{2})\b|\b([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b|\b(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})\b|\b([A-Za-z]{3,9})\.?,?\s+(\d{4})\b|\b(1[4-9]\d{2}|20\d{2})\b/g;
function timeline(root, t) {
  const doc = page(root, t); if (!doc?.querySelectorAll) return toast("Open a page in Page or Reader mode first.");
  const mo = (w) => MON[(w || "").slice(0, 3).toLowerCase()] || 0;
  const sent = (txt, at, len, raw) => { const s = Math.max(txt.lastIndexOf(".", Math.max(0, at - 1)), txt.lastIndexOf("!", Math.max(0, at - 1)), txt.lastIndexOf("?", Math.max(0, at - 1))) + 1; let e = at + len; const mm = /[.!?](?:[\s"”’'\)\]]|$)/.exec(txt.slice(e)); if (mm) e += mm.index + 1; return txt.slice(s, Math.min(txt.length, e)).replace(/\s+/g, " ").trim().slice(0, 240) || raw; };
  const hits = [], seen = new Set();
  eachText(doc, (n) => { const s = n.nodeValue || ""; if (!/\d{3,4}/.test(s)) return; let m; DATE_RE.lastIndex = 0;
    while ((m = DATE_RE.exec(s)) && hits.length < 250) { const raw = m[0]; let y = 0, mo2 = 0, d = 0; if (m[1]) { y = +m[1]; mo2 = +m[2]; d = +m[3]; if (mo2 < 1 || mo2 > 12 || d < 1 || d > 31) { DATE_RE.lastIndex = m.index + 1; continue; } } else if (m[4]) { if (!(mo2 = mo(m[4])) || !(y = +m[6]) || (d = +m[5]) > 31) { DATE_RE.lastIndex = m.index + 1; continue; } } else if (m[7]) { if (!(mo2 = mo(m[8])) || !(y = +m[9]) || (d = +m[7]) > 31) { DATE_RE.lastIndex = m.index + 1; continue; } } else if (m[10]) { if (!(mo2 = mo(m[10]))) { DATE_RE.lastIndex = m.index + 1; continue; } y = +m[11]; } else y = +m[12]; if (y < 1400 || y > 2099) { DATE_RE.lastIndex = m.index + 1; continue; }
      const block = n.parentElement?.closest("p,li,dd,td,th,blockquote,figcaption,caption,h1,h2,h3,h4,h5,h6"); let sentence = raw, srctxt = s, at = m.index;
      if (block) { const bt = (block.textContent || "").replace(/\s+/g, " ").trim(); const bi = bt.indexOf(raw.replace(/\s+/g, " ").trim()); if (bi >= 0) { sentence = sent(bt, bi, raw.length, raw); srctxt = bt; at = bi; } }
      if (sentence === raw) sentence = sent(srctxt, at, raw.length, raw);
      const key = `${y}|${mo2}|${d}|${sentence.slice(0, 60).toLowerCase()}`; if (seen.has(key)) continue; seen.add(key);
      hits.push({ y, mo: mo2, d, sentence, el: n.parentElement });
    }
  });
  if (!hits.length) return toast("No years or dates found on this page.");
  hits.sort((a, b) => a.y - b.y || a.mo - b.mo || a.d - b.d);
  let lastY = null, body = "";
  hits.forEach((h, i) => { if (h.y !== lastY) { lastY = h.y; body += `<div style="padding:6px 8px 2px;font-weight:700;border-bottom:1px solid rgba(127,127,160,.25)">${h.y}</div>`; } const when = h.mo ? new Date(h.y, h.mo - 1, h.d || 1).toLocaleDateString(undefined, { month: "short", ...(h.d ? { day: "numeric" } : {}) }) : ""; body += `<button type="button" class="kb-li" data-i="${i}" style="align-items:baseline;gap:10px"><b style="white-space:nowrap;min-width:4.5em">${esc(when || String(h.y))}</b><span class="muted" style="flex:1;min-width:0">${esc(h.sentence)}</span></button>`; });
  const m = modal({ title: `Timeline from this page (${plural(hits.length, "year or date")})`, wide: true, body: `<p class="hint" style="margin-top:0">Every year and date the page mentions, earliest first, with the sentence it appears in. Click one to see it in place.</p><div class="kb-list">${body}</div>`, actions: `<button class="btn" type="button" id="tl-c">Copy</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
  m.root.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) jump(hits[+b.dataset.i]?.el); });
  $("#tl-c", m.root).onclick = () => copy(hits.map((h) => `${h.y}${h.mo ? `-${String(h.mo).padStart(2, "0")}${h.d ? "-" + String(h.d).padStart(2, "0") : ""}` : ""} ${h.sentence}`).join("\n"), "Timeline copied.");
}

// ---------- list flattener ----------
function flatLists(root, t) {
  const doc = page(root, t); if (!doc?.querySelectorAll) return toast("Open a page in Page or Reader mode first.");
  const tops = [...doc.querySelectorAll("ul,ol,menu")].filter((u) => !u.closest("li,nav,footer")).slice(0, 30);
  if (!tops.length) return toast("No lists on this page.");
  const own = (li) => [...li.childNodes].filter((n) => !(n.nodeType === 1 && /^(UL|OL|MENU)$/.test(n.tagName))).map((n) => n.textContent || "").join("").replace(/\s+/g, " ").trim();
  const walk = (u, d, out) => { let n = 0; for (const li of u.children) { if (li.tagName !== "LI") continue; const txt = own(li); if (txt) { out.push(`${"  ".repeat(Math.min(d, 8))}- ${txt.slice(0, 260)}`); n++; if (out.length > 800) break; } for (const k of li.children) if (/^(UL|OL|MENU)$/.test(k.tagName)) n += walk(k, d + 1, out); } return n; };
  const blocks = []; let total = 0;
  for (const u of tops) { const out = []; const n = walk(u, 0, out); if (n) { total += n; blocks.push({ n, text: out.join("\n"), el: u }); if (blocks.length >= 10) break; } }
  if (!total) return toast("This page's lists are all empty.");
  const text = blocks.map((b, i) => `List ${i + 1} — ${plural(b.n, "item")}\n${b.text}`).join("\n\n");
  const m = modal({ title: `Lists flattened (${plural(total, "item")} in ${plural(blocks.length, "list")})`, wide: true, body: `<p class="hint" style="margin-top:0">Every list on the page as one indented text file — two spaces per level of nesting, whatever its depth.</p><pre style="max-height:60vh;overflow:auto;white-space:pre-wrap;font-size:13px">${esc(text)}</pre>`, actions: `<button class="btn" type="button" id="fl-c">Copy</button><button class="btn" type="button" id="fl-d">Download .txt</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
  $("#fl-c", m.root).onclick = () => copy(text, "Lists copied as text.");
  $("#fl-d", m.root).onclick = () => download("lists.txt", text);
}

function items({ T, root }) {
  return [
    { label: "Show the times on this page in my time zone…", icon: "clock", run: () => localTimes(root?.(), T?.()) },
    { label: "Pull-quote summary of every section…", icon: "spark", run: () => pullQuotes(root?.(), T?.()) },
    { label: "List every form field on this page (read-only)…", icon: "info", run: () => formAudit(root?.(), T?.()) },
    { label: "Dates on this page as a timeline…", icon: "chart", run: () => timeline(root?.(), T?.()) },
    { label: "Flatten this page's lists into indented text…", icon: "list", run: () => flatLists(root?.(), T?.()) },
  ];
}

return { items };
})();

