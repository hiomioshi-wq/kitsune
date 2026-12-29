var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// creator-suite.js
var creator_suite_exports = {};
__export(creator_suite_exports, {
  openCreatorPowerSuite: () => openCreatorPowerSuite
});
import { $, $$, esc, toast, modal, uid, getJSZip } from "../util.js";
function loadChars() {
  try {
    return JSON.parse(localStorage.getItem(CHAR_KEY) || "[]");
  } catch {
    return [];
  }
}
function saveChars(list) {
  try {
    localStorage.setItem(CHAR_KEY, JSON.stringify(list));
  } catch {
  }
}
function parseScriptToBubbles(raw) {
  const lines = String(raw || "").split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const out = [];
  const count = Math.max(1, lines.length);
  lines.forEach((line, idx) => {
    const y = Math.round(240 + idx / Math.max(1, count - 1) * 1240);
    const x = idx % 2 === 0 ? 410 : 790;
    const m = line.match(/^([A-Za-z0-9_ ]{1,16}):\s*(.+)$/);
    let kind2 = "speech", text = line, size = 34, color = "#111111", fill = "#ffffff", rot = 0;
    if (m) {
      const tag = m[1].trim().toUpperCase();
      text = m[2].trim();
      if (tag === "SFX") {
        kind2 = "sfx";
        size = 56;
        color = "#d93829";
        rot = -6;
      } else if (tag === "NAR" || tag === "NARRATION" || tag === "CAP") {
        kind2 = "caption";
        size = 30;
        fill = "#fff9e4";
      } else if (tag === "THINK" || tag === "THOUGHT") {
        kind2 = "thought";
        size = 32;
      } else if (tag === "SHOUT" || /!{2,}$/.test(text)) {
        kind2 = "shout";
        size = 38;
      } else if (/!$/.test(text) && text.length < 28) {
        kind2 = "shout";
        size = 36;
      }
    } else if (/!{2,}/.test(line)) {
      kind2 = "shout";
      size = 38;
    }
    out.push({
      id: uid("bb-"),
      kind: kind2,
      x: count === 1 ? 600 : x,
      y: count === 1 ? 520 : y,
      w: kind2 === "sfx" ? 680 : kind2 === "caption" ? 560 : 380,
      size,
      text,
      color,
      fill,
      rot,
      tailX: (count === 1 ? 600 : x) + (idx % 2 === 0 ? 40 : -40),
      tailY: (count === 1 ? 520 : y) + 125
    });
  });
  return out;
}
function comicInfoXml({ title, creator, description, pageCount, dir }) {
  const x = (s) => esc(String(s || ""));
  return `<?xml version="1.0" encoding="utf-8"?>
<ComicInfo xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <Title>${x(title)}</Title>
  <Writer>${x(creator)}</Writer>
  <Penciller>${x(creator)}</Penciller>
  <Summary>${x(description)}</Summary>
  <PageCount>${pageCount}</PageCount>
  <Manga>${dir === "rtl" ? "YesAndRightToLeft" : "No"}</Manga>
  <Web>Created with Kitsune Creator PowerSuite</Web>
</ComicInfo>`;
}
function openCreatorPowerSuite(api) {
  let tab = "script";
  const proj = api?.getProject?.();
  const m = modal({
    title: "Creator PowerSuite",
    wide: true,
    body: `
      <div class="chips" id="cps-tabs" style="margin-bottom:12px">
        <button type="button" class="chip" data-t="script" aria-pressed="true">Script \u2192 Bubbles</button>
        <button type="button" class="chip" data-t="story" aria-pressed="false">Storyboards</button>
        <button type="button" class="chip" data-t="chars" aria-pressed="false">Character Bible</button>
        <button type="button" class="chip" data-t="audit" aria-pressed="false">Audit &amp; Style</button>
        <button type="button" class="chip" data-t="cbz" aria-pressed="false">Export CBZ</button>
      </div>
      <div id="cps-body"></div>
    `
  });
  const body = $("#cps-body", m.root);
  const renderTab = () => {
    $$("#cps-tabs .chip", m.root).forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.t === tab)));
    if (tab === "script") {
      body.innerHTML = `
        <p class="muted" style="margin:0 0 8px;font-size:13px">Paste dialogue lines to auto-generate positioned speech, narration, thought, shout, and SFX bubbles on the current page.</p>
        <textarea class="field" id="cps-scr" rows="7" style="width:100%;font-family:var(--f-mono,monospace);font-size:12.5px" placeholder="NAR: Midnight rain hit the rooftop.&#10;KAI: You brought the lantern, right?&#10;THINK: I hope we're not too late...&#10;SFX: CLANG!&#10;REN: WATCH OUT!!"></textarea>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
          <button type="button" class="btn btn-accent" id="cps-scr-go">Generate Bubbles on Page</button>
          <button type="button" class="btn" id="cps-scr-demo">Load Sample Script</button>
        </div>
      `;
      $("#cps-scr-demo", body).onclick = () => {
        $("#cps-scr", body).value = `NAR: Neo-Kyoto, 02:14 AM.
KAI: Did you hear that on the roof?
REN: Stay low\u2014someone's watching.
THINK: We only have one shot at this.
SFX: WHOOOSH!
KAI: MOVE NOW!!`;
      };
      $("#cps-scr-go", body).onclick = () => {
        if (!api?.applyBubbles) return toast("Open this inside Manga Creator to insert bubbles.");
        const bubbles = parseScriptToBubbles($("#cps-scr", body).value);
        if (!bubbles.length) return toast("Enter at least one line of script.");
        api.snapshot?.();
        api.applyBubbles(bubbles);
        m.close();
        toast(`Generated ${bubbles.length} styled bubble${bubbles.length === 1 ? "" : "s"}!`);
      };
    } else if (tab === "story") {
      body.innerHTML = `
        <p class="muted" style="margin:0 0 10px;font-size:13px">Generate a ready-to-draw multi-page storyboard arc with curated panel layouts and director notes.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">
          ${Object.entries(STORY_ARCS).map(([id, arc]) => `
            <div style="padding:12px;border:1px solid var(--line);border-radius:14px;background:rgba(127,127,160,.07);display:grid;gap:6px">
              <strong>${esc(arc.name)}</strong>
              <small class="muted">${esc(arc.sub)}</small>
              <ul style="margin:4px 0;padding-left:16px;font-size:12px;opacity:.85">
                ${arc.pages.map((p, i) => `<li><b>P${i + 1}:</b> ${esc(p.note)}</li>`).join("")}
              </ul>
              <button type="button" class="btn btn-sm btn-accent" data-arc="${id}" style="justify-self:start">Append Arc to Project</button>
            </div>
          `).join("")}
        </div>
      `;
      body.onclick = (e) => {
        const b = e.target.closest("[data-arc]");
        if (!b) return;
        if (!api?.appendStoryArc) return toast("Open inside Manga Creator to append pages.");
        const arc = STORY_ARCS[b.dataset.arc];
        api.snapshot?.();
        api.appendStoryArc(arc.pages);
        m.close();
        toast(`Added ${arc.pages.length}-page \u201C${arc.name}\u201D storyboard!`);
      };
    } else if (tab === "chars") {
      const chars = loadChars();
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <input class="field" id="cps-ch-n" placeholder="Character name" style="flex:1;min-width:130px">
          <input class="field" id="cps-ch-r" placeholder="Role (e.g. Protagonist)" style="flex:1;min-width:130px">
          <input type="color" id="cps-ch-c" value="#e0702f" aria-label="Signature color" style="width:42px;height:38px;border-radius:8px;border:1px solid var(--line);background:transparent;padding:2px">
          <button type="button" class="btn btn-accent" id="cps-ch-add">Add</button>
        </div>
        <div style="display:grid;gap:6px;max-height:24vh;overflow:auto;margin-bottom:14px">
          ${chars.length ? chars.map((c) => `
            <div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:rgba(127,127,160,.06)">
              <span style="width:14px;height:14px;border-radius:99px;background:${esc(c.color)};flex:none"></span>
              <div style="flex:1;min-width:0"><strong>${esc(c.name)}</strong> <small class="muted">${esc(c.role || "")}</small></div>
              <button type="button" class="btn btn-sm btn-ghost" data-cdel="${esc(c.id)}">Remove</button>
            </div>
          `).join("") : `<p class="muted" style="margin:6px 0">No characters saved yet. Build your cast here\u2014persists across all projects!</p>`}
        </div>
        <div style="margin-top:8px">
          <strong style="font-size:12.5px">Curated Color Palettes (click swatch to copy hex)</strong>
          <div style="display:grid;gap:7px;margin-top:7px">
            ${PALETTES.map(([name, cols]) => `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border:1px solid var(--line);border-radius:10px">
                <span style="font-size:12.5px;font-weight:600">${esc(name)}</span>
                <div style="display:flex;gap:5px">${cols.map((hx) => `<button type="button" data-hex="${hx}" title="Copy ${hx}" style="all:unset;cursor:pointer;width:24px;height:24px;border-radius:6px;background:${hx};border:1px solid rgba(255,255,255,.22)"></button>`).join("")}</div>
              </div>
            `).join("")}
          </div>
        </div>
        <div style="margin-top:12px;display:flex;justify-content:flex-end">
          <button type="button" class="btn btn-sm" id="cps-ch-md">Export Bible (.md)</button>
        </div>
      `;
      $("#cps-ch-add", body).onclick = () => {
        const name = $("#cps-ch-n", body).value.trim();
        if (!name) return;
        const next = [...loadChars(), { id: uid("ch-"), name, role: $("#cps-ch-r", body).value.trim(), color: $("#cps-ch-c", body).value }];
        saveChars(next);
        renderTab();
      };
      body.onclick = (e) => {
        const del = e.target.closest("[data-cdel]");
        if (del) {
          saveChars(loadChars().filter((x) => x.id !== del.dataset.cdel));
          renderTab();
          return;
        }
        const hx = e.target.closest("[data-hex]");
        if (hx) {
          navigator.clipboard?.writeText(hx.dataset.hex).catch(() => {
          });
          toast(`Copied ${hx.dataset.hex}`);
        }
      };
      $("#cps-ch-md", body).onclick = () => {
        const md = `# Character Bible

` + loadChars().map((c) => `- **${c.name}**${c.role ? ` \u2014 ${c.role}` : ""} (\`${c.color}\`)`).join("\n") + "\n";
        const url = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = "character-bible.md";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        toast("Exported Character Bible.");
      };
    } else if (tab === "audit") {
      const pages = proj?.pages || [];
      const totalPanels = pages.reduce((a, p) => a + (p.panels?.length || 0), 0);
      const filledPanels = pages.reduce((a, p) => a + (p.panels?.filter((pn) => pn.art).length || 0), 0);
      const allBubbles = pages.flatMap((p) => p.bubbles || []);
      const sfxCount = allBubbles.filter((b) => b.kind === "sfx").length;
      const longBubbles = allBubbles.filter((b) => (b.text || "").split(/\s+/).length > 20).length;
      const pct = totalPanels ? Math.round(filledPanels / totalPanels * 100) : 0;
      body.innerHTML = `
        <div class="rs-xray-grid">
          <div class="rs-stat-card"><small>Pages</small><b>${pages.length}</b></div>
          <div class="rs-stat-card"><small>Art filled</small><b>${filledPanels}/${totalPanels} (${pct}%)</b></div>
          <div class="rs-stat-card"><small>Bubbles</small><b>${allBubbles.length}</b></div>
          <div class="rs-stat-card"><small>SFX</small><b>${sfxCount}</b></div>
          <div class="rs-stat-card"><small>Long (&gt;20w)</small><b style="color:${longBubbles ? "#f59e0b" : "#4ade80"}">${longBubbles}</b></div>
        </div>
        <strong style="font-size:12.5px">One-Click Page Lettering Style Presets</strong>
        <p class="muted" style="margin:4px 0 8px;font-size:12px">Restyle every speech/caption bubble on the current page instantly.</p>
        <div class="chips" id="cps-styles">
          <button type="button" class="chip" data-st="shonen">Sh\u014Dnen Bold</button>
          <button type="button" class="chip" data-st="serif">Editorial Serif</button>
          <button type="button" class="chip" data-st="noir">Noir High-Contrast</button>
          <button type="button" class="chip" data-st="cream">Retro Cream</button>
        </div>
      `;
      $("#cps-styles", body).onclick = (e) => {
        const b = e.target.closest("[data-st]");
        if (!b || !api?.applyBubbleStyle) return toast("Open inside Manga Creator to restyle bubbles.");
        api.snapshot?.();
        api.applyBubbleStyle(b.dataset.st);
        toast(`Applied ${b.textContent} lettering style!`);
      };
    } else if (tab === "cbz") {
      const title = proj?.title || "Untitled Manga";
      const pageCount = proj?.pages?.length || 0;
      body.innerHTML = `
        <p class="muted" style="margin:0 0 10px;font-size:13px">Package all <strong>${pageCount}</strong> page${pageCount === 1 ? "" : "s"} into a standard <code>.cbz</code> archive with embedded <code>ComicInfo.xml</code> metadata (works in Kitsune, Komga, Kavita, and comic readers).</p>
        <div class="form">
          <div><label class="lbl">Creator / Writer</label><input class="field" id="cps-cbz-c" value="${esc(localStorage.getItem("kitsuneCreator") || "Creator")}"></div>
          <div><label class="lbl">Summary</label><textarea class="field" id="cps-cbz-s" rows="2" placeholder="Short description written into ComicInfo.xml\u2026"></textarea></div>
          <p class="status" id="cps-cbz-st"></p>
          <button type="button" class="btn btn-accent" id="cps-cbz-go">Build &amp; Download .cbz</button>
        </div>
      `;
      $("#cps-cbz-go", body).onclick = async () => {
        if (!api?.renderPageBlob || !pageCount) return toast("No pages to export.");
        const st = $("#cps-cbz-st", body);
        st.textContent = "Loading ZIP engine\u2026";
        try {
          const JSZip = await getJSZip();
          const zip = new JSZip();
          const creator = $("#cps-cbz-c", body).value.trim() || "Creator";
          const description = $("#cps-cbz-s", body).value.trim();
          zip.file("ComicInfo.xml", comicInfoXml({ title, creator, description, pageCount, dir: proj?.dir || "rtl" }));
          for (let i = 0; i < pageCount; i++) {
            st.textContent = `Rendering page ${i + 1}/${pageCount}\u2026`;
            const blob = await api.renderPageBlob(i);
            zip.file(`page-${String(i + 1).padStart(3, "0")}.png`, blob);
          }
          st.textContent = "Compressing archive\u2026";
          const out = await zip.generateAsync({ type: "blob" });
          const a = document.createElement("a");
          a.href = URL.createObjectURL(out);
          a.download = `${title.replace(/[^\w\s-]/g, "").trim().slice(0, 48) || "manga"}.cbz`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 5e3);
          st.textContent = `Done! Downloaded ${a.download} (${(out.size / 1024 / 1024).toFixed(2)} MB).`;
          toast("Exported CBZ with ComicInfo.xml!");
        } catch (err) {
          st.textContent = err.message || "Export failed.";
        }
      };
    }
  };
  $("#cps-tabs", m.root).onclick = (e) => {
    const b = e.target.closest("[data-t]");
    if (!b) return;
    tab = b.dataset.t;
    renderTab();
  };
  renderTab();
}
var CHAR_KEY, STORY_ARCS, PALETTES;
var init_creator_suite = __esm({
  "creator-suite.js"() {
    CHAR_KEY = "kitsune.creatorChars.v1";
    STORY_ARCS = {
      shonen: {
        name: "Sh\u014Dnen Battle",
        sub: "4 pages \xB7 High-energy clash",
        pages: [
          { tpl: "manga5", note: "Establish arena + rival entrance. End on dramatic close-up stare." },
          { tpl: "action6", note: "First exchange of blows. Radial speedlines on impact panel!" },
          { tpl: "botHero", note: "Protagonist knocked back, then big hero bottom panel rallying resolve." },
          { tpl: "splash", note: "Signature technique full splash! Giant SFX across the center." }
        ]
      },
      slice: {
        name: "Slice of Life",
        sub: "4 pages \xB7 Cozy & character-driven",
        pages: [
          { tpl: "rows3", note: "Morning sky, steaming mug, footsteps heading to school or caf\xE9." },
          { tpl: "grid4", note: "Playful banter between two friends with expressive reaction panels." },
          { tpl: "topHero", note: "Unexpected small kindness or funny mishap in the hero top frame." },
          { tpl: "rows2", note: "Warm golden-hour ending reflection and quiet closing line." }
        ]
      },
      noir: {
        name: "Mystery Noir",
        sub: "4 pages \xB7 Moody investigation",
        pages: [
          { tpl: "cinematic", note: "Rain-soaked street widescreens. Low-key narration captions." },
          { tpl: "focus3", note: "Large clue panel framed by sharp suspect reaction cuts." },
          { tpl: "rows2", note: "Tense confrontation in shadow. Sparse dialogue, heavy silence." },
          { tpl: "splash", note: "Twist reveal splash page with dramatic contrast." }
        ]
      },
      yonkoma: {
        name: "Comedy 4-Koma",
        sub: "2 pages \xB7 Classic setup & punchline",
        pages: [
          { tpl: "yonkoma", note: "Ki (Setup) \u2192 Sh\u014D (Develop) \u2192 Ten (Twist) \u2192 Ketsu (Punchline)!" },
          { tpl: "yonkoma", note: "Encore gag echoing the first joke with escalated energy." }
        ]
      }
    };
    PALETTES = [
      ["Sunset Sh\u014Dnen", ["#ff5e3a", "#ffbd4a", "#1e1b2e", "#f7f0df"]],
      ["Cyberpunk Neon", ["#ff2a85", "#00e5ff", "#120c26", "#f5f7ff"]],
      ["Matcha Ink", ["#5a7d5e", "#d7e3c3", "#232a24", "#f8f4e8"]],
      ["Midnight Noir", ["#d93829", "#e8e8ee", "#101116", "#4b5563"]],
      ["Sakura Breeze", ["#f48fb1", "#fce4ec", "#2d1e2f", "#ffd54f"]]
    ];
  }
});

// create.js
var create_exports = {};
__export(create_exports, {
  LICENSES: () => LICENSES,
  licenseLine: () => licenseLine,
  packComic: () => packComic,
  packText: () => packText,
  render: () => render2,
  shareWork: () => shareWork
});
import { $ as $3, $$ as $$3, esc as esc3, icon as icon2, toast as toast3, modal as modal3, coverHtml, getJSZip as getJSZip2, plural, uid as uid3, timeAgo } from "../util.js";
import { lib, saveItem as saveItem2, coverSrc, pageSrc } from "../store.js";
import { openItem, emptyState } from "./common.js";
import { setCrumbs as setCrumbs2 } from "../main.js";
async function render2(view) {
  setCrumbs2([["Create", "create"]]);
  const works = lib.items.filter((i) => i.work).sort((a, b) => (b.added || 0) - (a.added || 0));
  const W2 = await import("./write.js"), I = await import("../ink.js");
  const [projects, drawings, log, mangaProDraft, panelDraft] = await Promise.all([
    W2.allProjects(),
    I.listDocs(),
    W2.writeLog(),
    (await import("../store.js")).kvGet("mangaProDraft", null),
    (await import("../store.js")).kvGet("panelDraft", null)
  ]);
  const activeMangaDraft = mangaProDraft?.pages?.length ? mangaProDraft : panelDraft;
  const week = Object.entries(log).filter(([d]) => Date.now() - new Date(d).getTime() < 7 * 864e5).reduce((a, [, n]) => a + n, 0);
  const words = (p) => p.chapters.reduce((a, c) => a + (c.words || 0), 0);
  const pages = activeMangaDraft?.pages?.length || 0;
  view.innerHTML = `
    <section class="cs-hero">
      <div class="cs-hero-txt"><p class="eyebrow">Creator studio</p><h1 class="h1">Make something only you could make.</h1>
        <p class="lede">Write a novel, ink a manga page, lay out a comic, then publish it to your shelf or share it as an EPUB or CBZ with your name and licence inside. Drafts save on this device as you work.</p></div>
      <div class="cs-stats">
        <div><strong>${week.toLocaleString()}</strong><span>words this week</span></div>
        <div><strong>${W2.writingStreak(log)}</strong><span>day writing streak</span></div>
        <div><strong>${drawings.length}</strong><span>${drawings.length === 1 ? "drawing" : "drawings"}</span></div>
        <div><strong>${works.length}</strong><span>published</span></div>
      </div>
    </section>
    <div class="cs-tools">
      <button class="cs-tool cs-write" type="button" data-cs="write"><span class="cs-art" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="cs-tt"><small>Writing studio</small><strong>Write a story</strong><em>Chapters, outline corkboard, story bible, goals, sprints and snapshots.</em></span></button>
      <button class="cs-tool cs-draw" type="button" data-cs="draw"><span class="cs-art" aria-hidden="true"><svg viewBox="0 0 120 80"><path d="M8 62 C 30 10, 52 12, 60 40 S 96 70, 112 18" /><circle cx="112" cy="18" r="5"/></svg></span><span class="cs-tt"><small>Ink studio</small><strong>Draw</strong><em>Pressure brushes, layers, screentones, speed lines and symmetry.</em></span></button>
      <a class="cs-tool cs-panels" href="#panels"><span class="cs-art" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></span><span class="cs-tt"><small>Manga Creator Pro</small><strong>Create a manga</strong><em>12+ layouts, custom panel splitting, screentones, SFX, script notes & Ink Studio.</em></span></a>
      <button class="cs-tool cs-pub" type="button" data-cs="powersuite"><span class="cs-art" aria-hidden="true">${icon2("spark")}</span><span class="cs-tt"><small>PowerSuite</small><strong>Story &amp; Character Lab</strong><em>Character bible, color palettes, storyboard arcs, script-to-bubbles &amp; CBZ tools.</em></span></button>
      <button class="cs-tool cs-pub" type="button" id="cr-new"><span class="cs-art" aria-hidden="true">${icon2("upload")}</span><span class="cs-tt"><small>Publish</small><strong>Add finished work</strong><em>Pages you drew elsewhere, a PDF, an EPUB or a text file.</em></span></button>
    </div>
    ${projects.length || drawings.length || pages ? `<section class="section"><div class="section-head"><h2 class="h2">Drafts</h2><span class="muted" style="font-size:13px">Saved on this device</span></div>
      <div class="cs-drafts">
        ${projects.map((p) => `<a class="cs-draft cs-d-write" href="#write/${encodeURIComponent(p.id)}" style="--h:${p.hue ?? 20}"><span class="cs-dart"><b>${esc3(p.title.slice(0, 1).toUpperCase())}</b></span><span class="cs-dt"><strong>${esc3(p.title)}</strong><small>${words(p).toLocaleString()} words \xB7 ${plural(p.chapters.length, "chapter")}</small>${p.target ? `<span class="wr-bar"><i style="width:${Math.min(100, Math.round(words(p) / p.target * 100))}%"></i></span>` : ""}</span></a>`).join("")}
        ${drawings.map((d) => `<div class="cs-draft cs-d-draw"><button type="button" class="cs-dopen" data-ink="${esc3(d.id)}" aria-label="Open ${esc3(d.title)}">${d.thumb ? `<img src="${d.thumb}" alt="">` : ""}</button><span class="cs-dt"><strong>${esc3(d.title)}</strong><small>${d.w}\xD7${d.h} \xB7 ${new Date(d.updated).toLocaleDateString(void 0, { month: "short", day: "numeric" })}</small></span><button class="icon-btn cs-ddel" type="button" data-inkdel="${esc3(d.id)}" aria-label="Delete ${esc3(d.title)}" title="Delete drawing">${icon2("trash")}</button></div>`).join("")}
        ${pages ? `<a class="cs-draft cs-d-panel" href="#panels"><span class="cs-dart">${icon2("grid")}</span><span class="cs-dt"><strong>${esc3(activeMangaDraft.title || "Manga in progress")}</strong><small>${plural(pages, "page")} in Manga Creator Pro</small></span></a>` : ""}
      </div></section>` : ""}
    <section class="section"><div class="section-head"><h2 class="h2">Published</h2>${works.length ? `<span class="muted" style="font-size:13px">${plural(works.length, "work")}</span>` : ""}</div>
    ${works.length ? `<div class="list">${works.map((w) => `<div class="row" style="grid-template-columns:52px minmax(0,1fr) auto;cursor:default">
        ${coverHtml(coverSrc(w), w.title)}
        <div class="row-main"><strong>${esc3(w.title)}</strong><span class="sub">${esc3([`by ${w.work.creator}`, w.type === "manga" ? plural(w.pages, "page") : "Writing", LICENSES[w.work.license]?.[0], timeAgo(w.added)].filter(Boolean).join(" \xB7 "))}</span></div>
        <div class="row-side" style="flex-wrap:wrap;justify-content:flex-end"><button class="btn btn-sm" type="button" data-read="${esc3(w.id)}">Read</button><button class="btn btn-sm" type="button" data-edit="${esc3(w.id)}">Edit</button><button class="btn btn-sm btn-accent" type="button" data-share="${esc3(w.id)}">${icon2("upload")}Share</button></div></div>`).join("")}</div>` : `<p class="muted">Nothing yet. Publish from the Writing or Panel studio, or add finished work above.</p>`}</section>
    <section class="section"><div class="panel"><h3 class="h3">How sharing works</h3>
      <p class="muted" style="margin:0">Share makes one file (CBZ for comics, EPUB for writing) with your name, description and licence written inside. Send it however you like: on phones it opens the share sheet; elsewhere it downloads. When someone opens it in Kitsune, your credit and licence show on its page. Only publish work you made or have the right to share.</p></div></section>`;
  view.onclick = async (e) => {
    const cs = e.target.closest("[data-cs]");
    if (cs?.dataset.cs === "write") return W2.newProject();
    if (cs?.dataset.cs === "draw") return newDrawing(view);
    if (cs?.dataset.cs === "powersuite") return Promise.resolve().then(() => (init_creator_suite(), creator_suite_exports)).then((m) => m.openCreatorPowerSuite({}));
    const ink = e.target.closest("[data-ink]");
    if (ink) return I.openInk({ id: ink.dataset.ink, onDone: () => render2(view) });
    const del = e.target.closest("[data-inkdel]");
    if (del) {
      const { confirmBox } = await import("../util.js");
      if (await confirmBox("Delete this drawing?", "Its layers are removed from this device. Pages you already used it in keep their copy.", "Delete")) {
        await I.deleteDoc(del.dataset.inkdel);
        render2(view);
      }
      return;
    }
    if (e.target.closest("#cr-new, [data-new]")) return editWork(view, null);
    const r = e.target.closest("[data-read]");
    if (r) return openItem(lib.items.find((i) => i.id === r.dataset.read));
    const ed = e.target.closest("[data-edit]");
    if (ed) return editWork(view, lib.items.find((i) => i.id === ed.dataset.edit));
    const sh = e.target.closest("[data-share]");
    if (sh) {
      const { openShareHub: openShareHub2 } = await import("../sharehub.js");
      return openShareHub2(lib.items.find((i) => i.id === sh.dataset.share));
    }
  };
}
function newDrawing(view) {
  const m = modal3({
    title: "New drawing",
    body: `<form class="form" id="nd">
      <div><label class="lbl" for="nd-t">Title</label><input class="field" id="nd-t" placeholder="Untitled drawing" autofocus></div>
      <div class="cs-sizes" role="radiogroup" aria-label="Canvas size">${SIZES.map(([k, n, w, h], i) => `<label class="cs-size"><input type="radio" name="nd-s" value="${k}" ${i === 0 ? "checked" : ""}><span class="cs-sz" style="aspect-ratio:${w}/${h}"></span><strong>${n}</strong><small>${w}\xD7${h}</small></label>`).join("")}</div></form>`,
    actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="nd">Start drawing</button>`
  });
  $3("#nd", m.root).onsubmit = async (e) => {
    e.preventDefault();
    const s = SIZES.find((x) => x[0] === new FormData(e.target).get("nd-s")) || SIZES[0];
    m.close();
    (await import("../ink.js")).openInk({ w: s[2], h: s[3], title: $3("#nd-t", m.root).value.trim() || "Untitled drawing", onDone: () => render2(view) });
  };
}
function editWork(view, item) {
  const w = item?.work || { creator: localStorage.getItem("kitsune.creatorName") || "", license: "arr" };
  const m = modal3({
    title: item ? `Edit \u201C${item.title}\u201D` : "New work",
    wide: true,
    body: `<form class="form" id="cw">
    ${item ? "" : `<div class="seg" id="cw-kind"><button type="button" data-k="comic" aria-pressed="true">${icon2("pages")}Comic or manga</button><button type="button" data-k="writing" aria-pressed="false">${icon2("book")}Writing</button></div>`}
    <div class="row2"><div><label class="lbl" for="cw-title">Title</label><input class="field" id="cw-title" required value="${esc3(item?.title || "")}" autofocus></div>
      <div><label class="lbl" for="cw-creator">Your name or pen name</label><input class="field" id="cw-creator" required value="${esc3(w.creator)}"></div></div>
    <div><label class="lbl" for="cw-desc">Description</label><textarea class="field" id="cw-desc" rows="2" style="font-family:var(--f-body);font-size:14px">${esc3(item?.description || "")}</textarea></div>
    <div><label class="lbl" for="cw-lic">Licence</label><select class="field" id="cw-lic">${Object.entries(LICENSES).map(([k, [n]]) => `<option value="${k}" ${w.license === k ? "selected" : ""}>${n}</option>`).join("")}</select><p class="hint" id="cw-lic-h"></p></div>
    ${item ? "" : `<div id="cw-comic"><label class="drop">${icon2("upload")}<input type="file" id="cw-files" multiple accept="image/*,.cbz,.zip,.pdf"><strong>Add your pages</strong><span>Images in reading order, or a CBZ or PDF</span></label><p class="hint" id="cw-n"></p>
        <label class="lbl" for="cw-dir" style="margin-top:10px">Reading direction</label><select class="field" id="cw-dir" style="max-width:260px"><option value="ltr">Left to right</option><option value="rtl">Right to left (manga)</option><option value="scroll">Long strip (webtoon)</option></select></div>
      <div id="cw-writing" hidden><label class="drop">${icon2("upload")}<input type="file" id="cw-doc" accept=".epub,.txt,.md"><strong>Add an EPUB or text file</strong><span>Or write below</span></label>
        <label class="lbl" for="cw-text" style="margin-top:12px">Or write it here</label><textarea class="field" id="cw-text" rows="10" style="font-family:var(--f-book, Georgia);font-size:15px" placeholder="# Chapter one&#10;&#10;Start your story\u2026 Lines starting with # become chapter titles."></textarea></div>`}
    <p class="status" id="cw-s"></p></form>`,
    actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="cw">${item ? "Save" : "Publish to my shelf"}</button>`
  });
  const root = m.root;
  let kind2 = "comic";
  const licHelp = () => $3("#cw-lic-h", root).textContent = LICENSES[$3("#cw-lic", root).value][1];
  $3("#cw-lic", root).onchange = licHelp;
  licHelp();
  $3("#cw-kind", root)?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-k]");
    if (!b) return;
    kind2 = b.dataset.k;
    $$3("#cw-kind button", root).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $3("#cw-comic", root).hidden = kind2 !== "comic";
    $3("#cw-writing", root).hidden = kind2 !== "writing";
  });
  $3("#cw-files", root)?.addEventListener("change", (e) => $3("#cw-n", root).textContent = `${plural(e.target.files.length, "file")} ready.`);
  $3("#cw", root).onsubmit = async (e) => {
    e.preventDefault();
    const st = $3("#cw-s", root);
    const work = { creator: $3("#cw-creator", root).value.trim(), license: $3("#cw-lic", root).value, created: item?.work?.created || Math.floor(Date.now() / 1e3) };
    const title = $3("#cw-title", root).value.trim(), description = $3("#cw-desc", root).value.trim();
    try {
      localStorage.setItem("kitsune.creatorName", work.creator);
    } catch {
    }
    try {
      if (item) {
        Object.assign(item, { title, description, work });
        await saveItem2(item);
        m.close();
        toast3("Saved.");
        return render2(view);
      }
      const { importFiles } = await import("../importers.js");
      let made;
      if (kind2 === "comic") {
        const files = [...$3("#cw-files", root).files || []];
        if (!files.length) throw new Error("Add your pages first.");
        st.textContent = "Adding pages\u2026";
        const { items, errors } = await importFiles(files, { title, series: title });
        if (!items.length) throw new Error(errors.join(" ") || "Those files couldn't be read.");
        made = items[0];
        if (items.length > 1) toast3(`Only the first file was used. Add each volume as its own work.`);
        const d = $3("#cw-dir", root).value;
        made.dir = d === "ltr" ? "ltr" : d;
      } else {
        const doc = $3("#cw-doc", root).files[0], text = $3("#cw-text", root).value.trim();
        if (doc) {
          const { items } = await importFiles([doc], { title });
          made = items[0];
          if (!made) throw new Error("That file couldn't be read.");
        } else if (text) made = await saveItem2({ id: uid3("v-"), type: "book", title, author: work.creator, source: { kind: "text", text }, origin: "Your writing", tags: [], status: "unread", rating: 0, added: Math.floor(Date.now() / 1e3) });
        else throw new Error("Add a file or write something first.");
      }
      Object.assign(made, { title, description, author: work.creator, series: made.type === "manga" ? title : made.series, work, origin: "Your work", tags: [.../* @__PURE__ */ new Set([...made.tags || [], "my works"])] });
      await saveItem2(made);
      m.close();
      toast3(`Published \u201C${title}\u201D to your shelf.`, { action: "Share", onAction: () => shareWork(made) });
      render2(view);
    } catch (err) {
      st.className = "status err";
      st.textContent = err.message;
    }
  };
}
async function packComic(item) {
  const JSZip = await getJSZip2();
  const zip = new JSZip();
  const w = item.work;
  zip.file("ComicInfo.xml", `<?xml version="1.0" encoding="utf-8"?>
<ComicInfo xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <Title>${xmlEsc(item.title)}</Title><Series>${xmlEsc(item.series || item.title)}</Series><Writer>${xmlEsc(w.creator)}</Writer><Penciller>${xmlEsc(w.creator)}</Penciller>
  <Summary>${xmlEsc(item.description || "")}</Summary><Notes>License: ${xmlEsc(licenseLine(w))}. Shared with Kitsune.</Notes>
  <Year>${new Date(w.created * 1e3).getFullYear()}</Year><PageCount>${item.pages}</PageCount>${item.dir === "rtl" ? "<Manga>YesAndRightToLeft</Manga>" : ""}
</ComicInfo>`);
  for (let i = 0; i < item.pages; i++) {
    const src = await pageSrc(item, i);
    const blob = await (await fetch(src)).blob();
    const ext = (blob.type.split("/")[1] || "jpg").replace("jpeg", "jpg").replace("svg+xml", "svg");
    zip.file(`${String(i + 1).padStart(4, "0")}.${ext}`, blob);
  }
  return new File([await zip.generateAsync({ type: "blob", mimeType: "application/vnd.comicbook+zip" })], `${safeName(item.title)}.cbz`, { type: "application/vnd.comicbook+zip" });
}
async function packText(item) {
  const JSZip = await getJSZip2();
  const zip = new JSZip();
  const w = item.work, idv = "urn:uuid:" + (crypto.randomUUID?.() || uid3());
  const parts = item.source.text.split(/^#\s+/m).filter((s) => s.trim());
  const chapters = (item.source.text.trim().startsWith("#") ? parts : [item.source.text]).map((p, i) => {
    const [first, ...rest] = p.split("\n");
    const hasTitle = item.source.text.trim().startsWith("#");
    const title = hasTitle ? first.trim() : `Part ${i + 1}`;
    const body = (hasTitle ? rest.join("\n") : p).split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean).map((x) => `<p>${xmlEsc(x).replace(/\n/g, "<br/>")}</p>`).join("\n");
    return { title, body };
  });
  zip.file("mimetype", "application/epub+zip", { compression: "STORE" });
  zip.file("META-INF/container.xml", `<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`);
  const page = (t, b) => `<?xml version="1.0" encoding="utf-8"?><!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>${xmlEsc(t)}</title></head><body>${b}</body></html>`;
  zip.file("OEBPS/title.xhtml", page(item.title, `<h1>${xmlEsc(item.title)}</h1><p>by ${xmlEsc(w.creator)}</p>${item.description ? `<p>${xmlEsc(item.description)}</p>` : ""}<p><small>${xmlEsc(licenseLine(w))}</small></p>`));
  chapters.forEach((c, i) => zip.file(`OEBPS/ch${i + 1}.xhtml`, page(c.title, `<h2>${xmlEsc(c.title)}</h2>
${c.body}`)));
  zip.file("OEBPS/nav.xhtml", page("Contents", `<nav epub:type="toc"><ol>${chapters.map((c, i) => `<li><a href="ch${i + 1}.xhtml">${xmlEsc(c.title)}</a></li>`).join("")}</ol></nav>`));
  zip.file("OEBPS/content.opf", `<?xml version="1.0" encoding="utf-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="id">${idv}</dc:identifier><dc:title>${xmlEsc(item.title)}</dc:title><dc:creator>${xmlEsc(w.creator)}</dc:creator><dc:language>en</dc:language>
    <dc:description>${xmlEsc(item.description || "")}</dc:description><dc:rights>${xmlEsc(licenseLine(w))}</dc:rights><meta property="dcterms:modified">${(/* @__PURE__ */ new Date()).toISOString().replace(/\.\d+Z$/, "Z")}</meta></metadata>
    <manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="title" href="title.xhtml" media-type="application/xhtml+xml"/>${chapters.map((_, i) => `<item id="c${i + 1}" href="ch${i + 1}.xhtml" media-type="application/xhtml+xml"/>`).join("")}</manifest>
    <spine><itemref idref="title"/>${chapters.map((_, i) => `<itemref idref="c${i + 1}"/>`).join("")}</spine></package>`);
  return new File([await zip.generateAsync({ type: "blob", mimeType: "application/epub+zip" })], `${safeName(item.title)}.epub`, { type: "application/epub+zip" });
}
async function shareWork(item) {
  if (!item) return;
  toast3("Packaging your work\u2026");
  let file;
  try {
    const s = item.source || {};
    if (item.type === "manga") file = await packComic(item);
    else if (s.kind === "text") file = await packText(item);
    else if (s.blob) file = new File([s.blob], `${safeName(item.title)}.${s.kind === "epub" ? "epub" : "pdf"}`, { type: s.blob.type });
    else throw new Error("This work can't be packaged.");
  } catch (e) {
    return toast3(e.message || "Packaging failed.");
  }
  const credit = `\u201C${item.title}\u201D by ${item.work.creator}. ${licenseLine(item.work)}.`;
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: item.title, text: credit });
      return;
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
  toast3(`Saved ${file.name}. Send it to anyone; Kitsune shows your credit when they open it.`, { ms: 7e3 });
}
var LICENSES, licenseLine, SIZES, xmlEsc, safeName;
var init_create = __esm({
  "create.js"() {
    LICENSES = {
      arr: ["All rights reserved", "Readers can read and keep their copy, but not share or reuse it without asking you.", null],
      "cc-by": ["CC BY 4.0", "Anyone can share and adapt it, as long as they credit you.", "https://creativecommons.org/licenses/by/4.0/"],
      "cc-by-sa": ["CC BY-SA 4.0", "Share and adapt with credit; adaptations must use the same licence.", "https://creativecommons.org/licenses/by-sa/4.0/"],
      "cc-by-nc": ["CC BY-NC 4.0", "Share and adapt with credit, but not for money.", "https://creativecommons.org/licenses/by-nc/4.0/"],
      "cc-by-nd": ["CC BY-ND 4.0", "Share with credit, unchanged.", "https://creativecommons.org/licenses/by-nd/4.0/"],
      cc0: ["CC0 (public domain)", "You give up your rights; anyone can do anything with it.", "https://creativecommons.org/publicdomain/zero/1.0/"]
    };
    licenseLine = (w) => `${LICENSES[w.license]?.[0] || w.license}${LICENSES[w.license]?.[2] ? ` (${LICENSES[w.license][2]})` : ""}`;
    SIZES = [["page", "Manga page", 1200, 1800], ["a4", "Comic page (US)", 1325, 2050], ["square", "Square post", 1600, 1600], ["wide", "Wide panel", 1920, 1080], ["strip", "Webtoon panel", 800, 1280], ["cover", "Book cover", 1600, 2560]];
    xmlEsc = (s) => String(s ?? "").replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c]);
    safeName = (s) => String(s).replace(/[^\w\s.-]/g, "").trim().slice(0, 60) || "work";
  }
});

// __merge_entry_create.js
init_creator_suite();

// mangacreator.js
import { $ as $2, $$ as $$2, esc as esc2, icon, toast as toast2, modal as modal2, uid as uid2, clamp } from "../util.js";
import { kvGet, kvSet, saveItem } from "../store.js";
import { setCrumbs } from "../main.js";
import { openShareHub } from "../sharehub.js";
var PAGE_W = 1200;
var PAGE_H = 1800;
var TEMPLATES = {
  splash: { name: "Full Splash", panels: [[0, 0, 1, 1]] },
  rows2: { name: "2-Tier", panels: [[0, 0, 1, 0.48], [0, 0.48, 1, 0.52]] },
  rows3: { name: "3-Tier", panels: [[0, 0, 1, 0.33], [0, 0.33, 1, 0.34], [0, 0.67, 1, 0.33]] },
  yonkoma: { name: "4-Koma", panels: [[0.14, 0, 0.72, 0.25], [0.14, 0.25, 0.72, 0.25], [0.14, 0.5, 0.72, 0.25], [0.14, 0.75, 0.72, 0.25]] },
  grid4: { name: "4-Grid", panels: [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]] },
  manga5: { name: "Manga 5", panels: [[0.42, 0, 0.58, 0.3], [0, 0, 0.42, 0.3], [0, 0.3, 1, 0.34], [0.55, 0.64, 0.45, 0.36], [0, 0.64, 0.55, 0.36]] },
  action6: { name: "Action 6", panels: [[0.35, 0, 0.65, 0.28], [0, 0, 0.35, 0.28], [0, 0.28, 0.52, 0.38], [0.52, 0.28, 0.48, 0.38], [0.4, 0.66, 0.6, 0.34], [0, 0.66, 0.4, 0.34]] },
  topHero: { name: "Hero Top", panels: [[0, 0, 1, 0.56], [0.5, 0.56, 0.5, 0.44], [0, 0.56, 0.5, 0.44]] },
  botHero: { name: "Hero Bottom", panels: [[0.5, 0, 0.5, 0.42], [0, 0, 0.5, 0.42], [0, 0.42, 1, 0.58]] },
  focus3: { name: "Focus + Reaction", panels: [[0, 0, 0.68, 0.64], [0.68, 0, 0.32, 0.32], [0.68, 0.32, 0.32, 0.32], [0, 0.64, 1, 0.36]] },
  sixGrid: { name: "6-Grid", panels: [0, 1, 2].flatMap((r) => [[0.5, r / 3, 0.5, 1 / 3], [0, r / 3, 0.5, 1 / 3]]) },
  cinematic: { name: "Widescreen 3", panels: [[0, 0.05, 1, 0.28], [0, 0.36, 1, 0.28], [0, 0.67, 1, 0.28]] }
};
var PAPERS = {
  white: { name: "Manga White", bg: "#ffffff", ink: "#111111" },
  cream: { name: "Warm Cream", bg: "#f7f0df", ink: "#1d1812" },
  news: { name: "Newsprint", bg: "#ebe6dc", ink: "#202020" },
  noir: { name: "Midnight Noir", bg: "#101116", ink: "#f2f2f6" }
};
var EFFECTS = [
  ["none", "None"],
  ["halftone", "Halftone Dots"],
  ["speed", "Radial Speedlines"],
  ["motion", "Horizontal Motion"],
  ["hatch", "Crosshatch"],
  ["vignette", "Dramatic Vignette"]
];
var FILTERS = [
  ["none", "Original Color"],
  ["grayscale(1) contrast(1.35)", "Manga B&W Ink"],
  ["grayscale(1) contrast(2.2)", "High-Contrast Ink"],
  ["sepia(0.85) contrast(1.1)", "Vintage Sepia"],
  ["invert(1)", "Negative Flashback"]
];
var BUBBLE_TYPES = {
  speech: "Speech",
  shout: "Shout!",
  thought: "Thought",
  whisper: "Whisper",
  caption: "Narration",
  sfx: "SFX"
};
var SFX_PRESETS = ["BAM!", "WHOOSH!", "CRACK!", "CLANG!", "\u30B4\u30B4\u30B4", "\u30C9\u30C9\u30C9", "SPARKLE \u2726", "THUMP..."];
var STICKERS = ["\u{1F4A2}", "\u{1F4A7}", "\u2728", "\u2757", "\u2753", "\u{1F4AB}", "\u{1F338}", "\u26A1"];
var DIALOGUE_PRESETS = ["NANI?!", "Wait\u2014!", "Let's go!", "To be continued..."];
var FONTS = {
  manga: ['"Zen Kaku Gothic New", system-ui, sans-serif', "Manga Sans"],
  impact: ['"Dela Gothic One", Impact, sans-serif', "Impact Display"],
  serif: ['Georgia, "Times New Roman", serif', "Editorial Serif"],
  hand: ['"Comic Sans MS", "Chalkboard SE", cursive', "Handwritten"]
};
function makePanel(rect) {
  return {
    id: uid2("pn-"),
    rect: [...rect],
    // [x, y, w, h]
    art: null,
    // Blob or dataUrl
    panX: 0,
    panY: 0,
    zoom: 1,
    effect: "none"
  };
}
function blankPage(tpl = "manga5") {
  const T = TEMPLATES[tpl] || TEMPLATES.manga5;
  return {
    id: uid2("pg-"),
    gutter: 22,
    margin: 46,
    border: 5,
    paper: "white",
    panels: T.panels.map(makePanel),
    bubbles: []
  };
}
var state = {
  project: null,
  pageIdx: 0,
  selPanel: 0,
  selBubble: null,
  // bubble id
  drag: null,
  // { mode: 'bubble'|'tail'|'pan', id, ox, oy, sx, sy }
  bitmaps: /* @__PURE__ */ new Map(),
  undo: [],
  redo: [],
  showOrder: true,
  scriptOpen: false,
  leftTab: "layout",
  // layout | panel
  stageZoom: 1
};
function templateSvg(panels) {
  const rects = panels.map(
    ([x, y, w, h]) => `<rect x="${(x * 24 + 0.8).toFixed(1)}" y="${(y * 34 + 0.8).toFixed(1)}" width="${Math.max(1, w * 24 - 1.6).toFixed(1)}" height="${Math.max(1, h * 34 - 1.6).toFixed(1)}" rx="1.2"/>`
  ).join("");
  return `<svg class="mc-tpl-svg" viewBox="0 0 24 34" aria-hidden="true">${rects}</svg>`;
}
async function generateQuickScene(kind2) {
  const c = document.createElement("canvas");
  c.width = 900;
  c.height = 900;
  const g = c.getContext("2d");
  if (kind2 === "sunset") {
    const gr = g.createLinearGradient(0, 0, 0, 900);
    gr.addColorStop(0, "#1d1136");
    gr.addColorStop(0.55, "#c84b31");
    gr.addColorStop(1, "#ffbe55");
    g.fillStyle = gr;
    g.fillRect(0, 0, 900, 900);
    g.fillStyle = "rgba(255,244,190,0.85)";
    g.beginPath();
    g.arc(450, 520, 120, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#161224";
    for (let x = 0; x < 900; x += 75) {
      const bh = 140 + x * 37 % 190;
      g.fillRect(x, 900 - bh, 68, bh);
    }
  } else if (kind2 === "rain") {
    const gr = g.createLinearGradient(0, 0, 0, 900);
    gr.addColorStop(0, "#0b101d");
    gr.addColorStop(1, "#1e2f4d");
    g.fillStyle = gr;
    g.fillRect(0, 0, 900, 900);
    g.strokeStyle = "rgba(180,220,255,0.45)";
    g.lineWidth = 2;
    for (let i = 0; i < 160; i++) {
      const x = i * 73 % 900, y = i * 137 % 900;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - 14, y + 48);
      g.stroke();
    }
  } else if (kind2 === "sakura") {
    const gr = g.createLinearGradient(0, 0, 0, 900);
    gr.addColorStop(0, "#ffe4ef");
    gr.addColorStop(1, "#ffc2dc");
    g.fillStyle = gr;
    g.fillRect(0, 0, 900, 900);
    g.fillStyle = "rgba(255,105,160,0.65)";
    for (let i = 0; i < 55; i++) {
      const x = i * 97 % 900, y = i * 151 % 900;
      g.beginPath();
      g.ellipse(x, y, 14, 7, i % 6 * 0.5, 0, Math.PI * 2);
      g.fill();
    }
  } else if (kind2 === "night") {
    const gr = g.createLinearGradient(0, 0, 0, 900);
    gr.addColorStop(0, "#050714");
    gr.addColorStop(1, "#162044");
    g.fillStyle = gr;
    g.fillRect(0, 0, 900, 900);
    g.fillStyle = "#fff8dc";
    g.beginPath();
    g.arc(670, 190, 66, 0, Math.PI * 2);
    g.fill();
    for (let i = 0; i < 90; i++) {
      const x = i * 113 % 900, y = i * 71 % 620;
      g.fillRect(x, y, i % 4 === 0 ? 4 : 2, i % 4 === 0 ? 4 : 2);
    }
  } else if (kind2 === "inferno") {
    const gr = g.createRadialGradient(450, 620, 40, 450, 500, 640);
    gr.addColorStop(0, "#fff07c");
    gr.addColorStop(0.4, "#ff5e1a");
    gr.addColorStop(1, "#2a0808");
    g.fillStyle = gr;
    g.fillRect(0, 0, 900, 900);
  } else {
    g.fillStyle = "#080c1a";
    g.fillRect(0, 0, 900, 900);
    g.strokeStyle = "rgba(56,189,248,0.45)";
    g.lineWidth = 2;
    for (let y = 450; y <= 900; y += 36) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(900, y);
      g.stroke();
    }
    for (let x = -400; x <= 1300; x += 90) {
      g.beginPath();
      g.moveTo(450, 450);
      g.lineTo(x, 900);
      g.stroke();
    }
  }
  return await new Promise((res) => c.toBlob(res, "image/png"));
}
var saveTimer = null;
function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    if (state.project) kvSet("mangaProDraft", state.project);
  }, 350);
}
function snapshot() {
  if (!state.project) return;
  const clone = {
    ...state.project,
    pages: state.project.pages.map((pg) => ({
      ...pg,
      panels: pg.panels.map((p) => ({ ...p, rect: [...p.rect] })),
      bubbles: pg.bubbles.map((b) => ({ ...b }))
    }))
  };
  state.undo.push(clone);
  if (state.undo.length > 30) state.undo.shift();
  state.redo.length = 0;
}
function applyUndo(dir) {
  const src = dir < 0 ? state.undo : state.redo;
  const dst = dir < 0 ? state.redo : state.undo;
  if (!src.length) return false;
  dst.push(state.project);
  state.project = src.pop();
  state.pageIdx = clamp(state.pageIdx, 0, state.project.pages.length - 1);
  state.selBubble = null;
  persist();
  return true;
}
async function loadDraft() {
  const saved = await kvGet("mangaProDraft", null);
  if (saved?.pages?.length) return saved;
  const legacy = await kvGet("panelDraft", null);
  if (legacy?.pages?.length) {
    return {
      id: legacy.id || uid2("mp-"),
      title: legacy.title || "",
      dir: "rtl",
      script: "",
      pages: legacy.pages.map((p) => {
        const T = TEMPLATES[p.layout] || TEMPLATES.manga5;
        return {
          id: p.id || uid2("pg-"),
          gutter: p.gutter ?? 22,
          margin: p.margin ?? 46,
          border: p.border ?? 5,
          paper: p.paper || "white",
          panels: T.panels.map((r, i) => ({
            ...makePanel(r),
            art: p.art?.[i] || null
          })),
          bubbles: (p.bubbles || []).map((b) => ({
            ...b,
            tailX: b.tailX ?? b.x + 20,
            tailY: b.tailY ?? b.y + 95
          }))
        };
      })
    };
  }
  return {
    id: uid2("mp-"),
    title: "",
    dir: "rtl",
    script: "",
    pages: [blankPage("manga5")]
  };
}
async function getBitmap(art) {
  if (!art) return null;
  if (state.bitmaps.has(art)) return state.bitmaps.get(art);
  let bmp;
  if (art instanceof Blob) {
    bmp = await createImageBitmap(art);
  } else if (typeof art === "string") {
    const img = new Image();
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = rej;
      img.src = art;
    });
    bmp = img;
  }
  if (bmp) state.bitmaps.set(art, bmp);
  return bmp;
}
function panelPixelRect(pg, pn) {
  const m = pg.margin;
  const g = pg.gutter / 2;
  const iw = PAGE_W - 2 * m;
  const ih = PAGE_H - 2 * m;
  const [x, y, w, h] = pn.rect;
  return {
    x: m + x * iw + (x > 1e-3 ? g : 0),
    y: m + y * ih + (y > 1e-3 ? g : 0),
    w: w * iw - (x > 1e-3 ? g : 0) - (x + w < 0.999 ? g : 0),
    h: h * ih - (y > 1e-3 ? g : 0) - (y + h < 0.999 ? g : 0)
  };
}
function drawPanelEffect(g, r, effect, ink) {
  if (!effect || effect === "none") return;
  g.save();
  if (effect === "halftone") {
    g.fillStyle = "rgba(17,17,17,0.16)";
    const step = 18;
    for (let y = r.y + 8; y < r.y + r.h; y += step) {
      const rad = 1.5 + (y - r.y) / r.h * 3.2;
      for (let x = r.x + 8; x < r.x + r.w; x += step) {
        g.beginPath();
        g.arc(x, y, rad, 0, Math.PI * 2);
        g.fill();
      }
    }
  } else if (effect === "speed") {
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    const maxR = Math.hypot(r.w, r.h) * 0.7;
    const minR = Math.min(r.w, r.h) * 0.24;
    g.strokeStyle = ink;
    g.globalAlpha = 0.45;
    for (let i = 0; i < 68; i++) {
      const a = i / 68 * Math.PI * 2;
      const inner = minR + i * 19 % 45;
      g.lineWidth = i % 3 === 0 ? 4 : 2;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      g.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
      g.stroke();
    }
  } else if (effect === "motion") {
    g.strokeStyle = ink;
    g.globalAlpha = 0.28;
    for (let y = r.y + 12; y < r.y + r.h; y += 16) {
      g.lineWidth = y % 32 === 0 ? 3 : 1.5;
      g.beginPath();
      g.moveTo(r.x, y);
      g.lineTo(r.x + r.w, y);
      g.stroke();
    }
  } else if (effect === "hatch") {
    g.strokeStyle = ink;
    g.globalAlpha = 0.14;
    g.lineWidth = 1.5;
    for (let d = -r.h; d < r.w + r.h; d += 18) {
      g.beginPath();
      g.moveTo(r.x + d, r.y);
      g.lineTo(r.x + d - r.h * 0.6, r.y + r.h);
      g.stroke();
    }
  } else if (effect === "vignette") {
    const grad = g.createRadialGradient(
      r.x + r.w / 2,
      r.y + r.h / 2,
      Math.min(r.w, r.h) * 0.2,
      r.x + r.w / 2,
      r.y + r.h / 2,
      Math.hypot(r.w, r.h) * 0.55
    );
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(0,0,0,0.45)");
    g.fillStyle = grad;
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  g.restore();
}
function wrapLines(g, text, maxW) {
  const out = [];
  for (const para of String(text || "").split("\n")) {
    let line = "";
    for (const word of para.split(/\s+/)) {
      const t = line ? line + " " + word : word;
      if (g.measureText(t).width > maxW && line) {
        out.push(line);
        line = word;
      } else line = t;
    }
    out.push(line);
  }
  return out;
}
function drawBubble(g, b, ink, paperBg) {
  const fs = b.size || 34;
  if (b.kind === "sfx") {
    g.save();
    g.translate(b.x, b.y);
    g.rotate((b.rot ?? -8) * Math.PI / 180);
    g.font = `900 ${Math.round(fs * 1.9)}px "Dela Gothic One", Impact, system-ui, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";
    g.lineWidth = Math.max(8, fs * 0.36);
    g.strokeStyle = paperBg;
    g.strokeText(b.text, 0, 0);
    g.fillStyle = b.color || "#e03e2d";
    g.fillText(b.text, 0, 0);
    g.restore();
    const w = Math.max(120, g.measureText(b.text).width + 30);
    b._box = { x: b.x - w / 2, y: b.y - fs * 1.1, w, h: fs * 2.2 };
    return;
  }
  const fontSpec = (FONTS[b.font] || FONTS.manga)[0];
  g.font = `700 ${fs}px ${fontSpec}`;
  const lines = wrapLines(g, b.text, Math.max(80, (b.w || 280) - fs * 1.3));
  const lh = fs * 1.24;
  const th = lines.length * lh;
  const bw = b.w || 280;
  const bh = Math.max(th + fs * 1.4, fs * 2.4);
  const x = b.x - bw / 2;
  const y = b.y - bh / 2;
  const tx = b.tailX ?? b.x + 20;
  const ty = b.tailY ?? b.y + bh / 2 + 44;
  g.save();
  g.globalAlpha = b.alpha ?? 1;
  if (b.shadow) {
    g.shadowColor = "rgba(0,0,0,0.38)";
    g.shadowBlur = 14;
    g.shadowOffsetX = 6;
    g.shadowOffsetY = 8;
  }
  g.lineWidth = 4.5;
  g.strokeStyle = "#111111";
  g.fillStyle = b.fill || "#ffffff";
  if (b.kind === "caption") {
    g.fillStyle = b.fill || "#fff9e4";
    g.fillRect(x, y, bw, bh);
    g.strokeRect(x, y, bw, bh);
  } else if (b.kind === "shout") {
    const spikes = 16;
    g.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const ang = i / (spikes * 2) * Math.PI * 2;
      const rx = i % 2 === 0 ? bw * 0.58 : bw * 0.44;
      const ry = i % 2 === 0 ? bh * 0.62 : bh * 0.45;
      const px = b.x + Math.cos(ang) * rx;
      const py = b.y + Math.sin(ang) * ry;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
    g.stroke();
  } else if (b.kind === "thought") {
    g.beginPath();
    g.ellipse(b.x, b.y, bw / 2, bh / 2, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    for (const t of [0.58, 0.78, 0.94]) {
      const dx = b.x + (tx - b.x) * t;
      const dy = b.y + (ty - b.y) * t;
      const r = (1 - t) * 26 + 5;
      g.beginPath();
      g.arc(dx, dy, r, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
  } else {
    if (b.kind === "whisper") g.setLineDash([10, 7]);
    const ang = Math.atan2(ty - b.y, tx - b.x);
    const perp = ang + Math.PI / 2;
    const base1x = b.x + Math.cos(perp) * 16;
    const base1y = b.y + Math.sin(perp) * 16;
    const base2x = b.x - Math.cos(perp) * 16;
    const base2y = b.y - Math.sin(perp) * 16;
    g.beginPath();
    g.moveTo(base1x, base1y);
    g.lineTo(tx, ty);
    g.lineTo(base2x, base2y);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(b.x, b.y, bw / 2, bh / 2, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.ellipse(b.x, b.y, bw / 2 - 2.5, bh / 2 - 2.5, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = b.color || "#111111";
  g.textAlign = "center";
  g.textBaseline = "middle";
  const y0 = b.y - th / 2 + lh / 2;
  lines.forEach((ln, i) => g.fillText(ln, b.x, y0 + i * lh));
  g.restore();
  b._box = { x, y, w: bw, h: bh };
}
async function renderPageToCanvas(pg, canvas, interactive = false, pageNum = 0) {
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const g = canvas.getContext("2d");
  const paper = PAPERS[pg.paper] || PAPERS.white;
  g.fillStyle = paper.bg;
  g.fillRect(0, 0, PAGE_W, PAGE_H);
  for (let i = 0; i < pg.panels.length; i++) {
    const pn = pg.panels[i];
    const r = panelPixelRect(pg, pn);
    const rad = pg.radius || 0;
    g.save();
    g.beginPath();
    if (rad > 0 && g.roundRect) g.roundRect(r.x, r.y, r.w, r.h, rad);
    else g.rect(r.x, r.y, r.w, r.h);
    g.clip();
    g.fillStyle = pn.bg || (pg.paper === "noir" ? "#1b1d26" : "#f5f5f8");
    g.fillRect(r.x, r.y, r.w, r.h);
    const bmp = await getBitmap(pn.art);
    if (bmp) {
      const baseScale = Math.max(r.w / bmp.width, r.h / bmp.height);
      const sc = baseScale * (pn.zoom || 1);
      const dw = bmp.width * sc;
      const dh = bmp.height * sc;
      const dx = r.x + (r.w - dw) / 2 + (pn.panX || 0);
      const dy = r.y + (r.h - dh) / 2 + (pn.panY || 0);
      g.save();
      if (pn.filter && pn.filter !== "none") g.filter = pn.filter;
      g.translate(dx + dw / 2, dy + dh / 2);
      if (pn.rot) g.rotate(pn.rot * Math.PI / 180);
      if (pn.flipX) g.scale(-1, 1);
      g.drawImage(bmp, -dw / 2, -dh / 2, dw, dh);
      g.restore();
    } else if (interactive) {
      g.fillStyle = "rgba(128,128,128,0.28)";
      g.font = "700 24px system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(`Panel ${i + 1}`, r.x + r.w / 2, r.y + r.h / 2 - 14);
      g.font = "500 17px system-ui, sans-serif";
      g.fillText("Draw, drop image, or pick effect", r.x + r.w / 2, r.y + r.h / 2 + 16);
    }
    drawPanelEffect(g, r, pn.effect, paper.ink);
    g.restore();
    if (pg.border > 0) {
      g.strokeStyle = pg.borderColor || paper.ink;
      g.lineWidth = pg.border;
      if ((pg.radius || 0) > 0 && g.roundRect) {
        g.beginPath();
        g.roundRect(r.x, r.y, r.w, r.h, pg.radius);
        g.stroke();
      } else {
        g.strokeRect(r.x, r.y, r.w, r.h);
      }
    }
    if (interactive) {
      if (state.selPanel === i && !state.selBubble) {
        g.save();
        g.strokeStyle = "#ff6b4a";
        g.lineWidth = 5;
        g.setLineDash([14, 8]);
        g.strokeRect(r.x + 3, r.y + 3, r.w - 6, r.h - 6);
        g.restore();
      }
      if (state.showOrder) {
        g.save();
        g.fillStyle = "rgba(255,107,74,0.92)";
        g.beginPath();
        g.arc(r.x + 24, r.y + 24, 16, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#ffffff";
        g.font = "800 16px system-ui, sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(String(i + 1), r.x + 24, r.y + 25);
        g.restore();
      }
    }
  }
  for (const b of pg.bubbles) {
    drawBubble(g, b, paper.ink, paper.bg);
    if (interactive && b.id === state.selBubble && b._box) {
      g.save();
      g.strokeStyle = "#ff6b4a";
      g.lineWidth = 3;
      g.setLineDash([8, 6]);
      g.strokeRect(b._box.x - 8, b._box.y - 8, b._box.w + 16, b._box.h + 16);
      if (b.kind === "speech" || b.kind === "thought" || b.kind === "whisper") {
        const tx = b.tailX ?? b.x + 20;
        const ty = b.tailY ?? b.y + 95;
        g.setLineDash([]);
        g.fillStyle = "#ff6b4a";
        g.beginPath();
        g.arc(tx, ty, 12, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "#fff";
        g.lineWidth = 3;
        g.stroke();
      }
      g.restore();
    }
  }
  if (pageNum > 0) {
    g.save();
    g.fillStyle = paper.ink;
    g.globalAlpha = 0.55;
    g.font = "700 20px system-ui, sans-serif";
    g.textAlign = "center";
    g.fillText(`\u2014 ${pageNum} \u2014`, PAGE_W / 2, PAGE_H - 16);
    g.restore();
  }
  if (interactive && state.drag?.mode === "bubble") {
    const b = pg.bubbles.find((x) => x.id === state.drag.id);
    if (b && Math.abs(b.x - PAGE_W / 2) < 8) {
      g.save();
      g.strokeStyle = "rgba(255,107,74,0.7)";
      g.lineWidth = 2;
      g.setLineDash([8, 6]);
      g.beginPath();
      g.moveTo(PAGE_W / 2, 0);
      g.lineTo(PAGE_W / 2, PAGE_H);
      g.stroke();
      g.restore();
    }
  }
}
async function render(view) {
  setCrumbs([["Create", "create"], ["Manga Creator Pro", "panels"]]);
  state.project = await loadDraft();
  state.pageIdx = clamp(state.pageIdx, 0, state.project.pages.length - 1);
  view.innerHTML = `
    <div class="mc-shell">
      <header class="mc-top">
        <div class="mc-title-wrap">
          <a class="btn btn-sm mc-back" href="#create">\u2190 Create</a>
          <span class="mc-badge">STUDIO PRO</span>
          <input class="field mc-title" id="mc-title" placeholder="Untitled Manga / Comic" value="${esc2(state.project.title || "")}">
          <select class="field mc-dir" id="mc-dir" aria-label="Reading direction">
            <option value="rtl" ${state.project.dir === "rtl" ? "selected" : ""}>RTL \xB7 Manga</option>
            <option value="ltr" ${state.project.dir === "ltr" ? "selected" : ""}>LTR \xB7 Comic</option>
          </select>
        </div>
        <div class="mc-top-acts">
          <div class="mc-act-grp">
            <button class="btn btn-sm" type="button" id="mc-undo" title="Undo (Ctrl/Cmd+Z)">\u21B6</button>
            <button class="btn btn-sm" type="button" id="mc-redo" title="Redo">\u21B7</button>
          </div>
          <div class="mc-act-grp">
            <button class="btn btn-sm" type="button" id="mc-preview" title="Live Reading Preview">\u{1F441}\uFE0F Preview</button>
            <button class="btn btn-sm" type="button" id="mc-order-btn">${state.showOrder ? "#s ON" : "#s OFF"}</button>
            <button class="btn btn-sm" type="button" id="mc-pgnum-btn" title="Toggle page number footer">${state.project.showPageNums ? "Pg# ON" : "Pg# OFF"}</button>
          </div>
          <div class="mc-act-grp">
            <button class="btn btn-sm" type="button" id="mc-batch-btn" title="Batch import multiple images across panels & pages">\u{1F4F8} Batch</button>
            <button class="btn btn-sm" type="button" id="mc-save-proj" title="Export editable .kitsune.json">\u{1F4BE}</button>
            <button class="btn btn-sm" type="button" id="mc-load-proj" title="Import .kitsune.json">\u{1F4C2}</button>
            <button class="btn btn-sm" type="button" id="mc-page-png" title="Download current page as PNG">\u{1F4F7} PNG</button>
            <button class="btn btn-sm" type="button" id="mc-strip-png" title="Download all pages stitched as a Webtoon Strip PNG">\u{1F4DC} Strip</button>
          </div>
          <input type="file" id="mc-proj-file" accept=".json,.kitsune.json" hidden>
          <input type="file" id="mc-batch-file" accept="image/*" multiple hidden>
          <button class="btn btn-sm" type="button" id="mc-powersuite" title="Script-to-Bubbles, Storyboards, Character Bible, Lettering Audit & CBZ Export">\u26A1 PowerSuite</button>
          <button class="btn btn-sm btn-accent mc-pub-cta" type="button" id="mc-publish">\u2728 Publish & Share</button>
        </div>
      </header>

      <div class="mc-main">
        <aside class="mc-left">
          <div class="mc-tabs" role="tablist">
            <button type="button" class="mc-tab ${state.leftTab === "layout" ? "on" : ""}" data-ltab="layout">\u{1F4D0} Page & Layout</button>
            <button type="button" class="mc-tab ${state.leftTab === "panel" ? "on" : ""}" data-ltab="panel">\u{1F5BC}\uFE0F Panel <span id="mc-pnum">#1</span></button>
          </div>

          <section class="mc-box" id="mc-layout-box" ${state.leftTab === "layout" ? "" : "hidden"}>
            <h4>\u{1F4D0} Templates</h4>
            <div class="mc-tpls">
              ${Object.entries(TEMPLATES).map(([k, v]) => `<button type="button" class="mc-tpl" data-tpl="${k}">${templateSvg(v.panels)}<span>${esc2(v.name)}</span></button>`).join("")}
            </div>
            <h4>\u{1F3A8} Page Style</h4>
            <div class="mc-sliders">
              <label>Paper <select class="field" id="mc-paper">${Object.entries(PAPERS).map(([k, v]) => `<option value="${k}">${esc2(v.name)}</option>`).join("")}</select></label>
              <label>Gutter <input type="range" id="mc-gutter" min="0" max="48" step="2"></label>
              <div class="mc-row2">
                <label style="flex:1">Border <input type="range" id="mc-border" min="0" max="12" step="1"></label>
                <label>Color <input type="color" id="mc-bdr-color" value="#111111"></label>
              </div>
              <label>Corner Radius <input type="range" id="mc-radius" min="0" max="36" step="2"></label>
              <button class="btn btn-sm" type="button" id="mc-apply-all" title="Copy paper, gutter, border & radius to all pages">Apply Style to All Pages</button>
            </div>
          </section>

          <section class="mc-box" id="mc-panel-box" ${state.leftTab === "panel" ? "" : "hidden"}>
            <h4>\u{1F5BC}\uFE0F Panel Actions</h4>
            <div class="mc-btn-grid">
              <button class="btn btn-sm btn-accent" type="button" id="mc-draw">\u270F\uFE0F Draw Art</button>
              <button class="btn btn-sm" type="button" id="mc-img">\u{1F4C1} Import</button>
              <button class="btn btn-sm" type="button" id="mc-split-h">\u2B13 Split Horiz</button>
              <button class="btn btn-sm" type="button" id="mc-split-v">\u2B12 Split Vert</button>
              <button class="btn btn-sm" type="button" id="mc-flip-art">\u21C4 Flip Art</button>
              <button class="btn btn-sm" type="button" id="mc-swap-panel">\u{1F500} Swap Next</button>
              <button class="btn btn-sm" type="button" id="mc-clear-art">\u{1F9F9} Clear Art</button>
              <button class="btn btn-sm" type="button" id="mc-del-panel">\u{1F5D1}\uFE0F Del Panel</button>
            </div>
            <div class="mc-sfx-row" style="margin-top:2px">
              <button type="button" class="mc-sfx-chip" data-scene="sunset">\u{1F307} Sunset</button>
              <button type="button" class="mc-sfx-chip" data-scene="rain">\u{1F327}\uFE0F Rain</button>
              <button type="button" class="mc-sfx-chip" data-scene="sakura">\u{1F338} Sakura</button>
              <button type="button" class="mc-sfx-chip" data-scene="cyber">\u{1F310} Cyber</button>
              <button type="button" class="mc-sfx-chip" data-scene="night">\u{1F319} Night</button>
              <button type="button" class="mc-sfx-chip" data-scene="inferno">\u{1F525} Inferno</button>
            </div>
            <h4>\u2728 Effects & Transform</h4>
            <div class="mc-sliders">
              <label>Screentone / FX
                <select class="field" id="mc-effect">
                  ${EFFECTS.map(([k, n]) => `<option value="${k}">${esc2(n)}</option>`).join("")}
                </select>
              </label>
              <label>Art Filter
                <select class="field" id="mc-filter">
                  ${FILTERS.map(([k, n]) => `<option value="${k}">${esc2(n)}</option>`).join("")}
                </select>
              </label>
              <label>Art Zoom <input type="range" id="mc-zoom" min="0.5" max="3" step="0.05" value="1"></label>
              <label>Art Rotate <input type="range" id="mc-art-rot" min="-180" max="180" step="2" value="0"></label>
              <div class="mc-row2">
                <label>Panel Bg <input type="color" id="mc-pbg" value="#f5f5f8"></label>
                <button class="btn btn-sm" type="button" id="mc-reset-pan" style="flex:1">Reset Transform</button>
              </div>
            </div>
            <input type="file" id="mc-file" accept="image/*" hidden>
          </section>
        </aside>

        <div class="mc-stage-wrap">
          <div class="mc-stage-bar">
            <span class="mc-status-pill" id="mc-stage-info">Page 1 \xB7 Panel #1</span>
            <div class="mc-zoom-bar">
              <button class="btn btn-sm" type="button" id="mc-zout" title="Zoom Out">\u2212</button>
              <span id="mc-zval">100%</span>
              <button class="btn btn-sm" type="button" id="mc-zin" title="Zoom In">+</button>
              <button class="btn btn-sm" type="button" id="mc-zfit" title="Fit to Screen">Fit</button>
            </div>
          </div>
          <div class="mc-stage" id="mc-stage">
            <canvas id="mc-canvas"></canvas>
          </div>
          <div class="mc-filmstrip" id="mc-pages"></div>
        </div>

        <aside class="mc-right">
          <section class="mc-box">
            <h4>\u{1F4AC} Lettering & SFX</h4>
            <div class="mc-btn-grid">
              ${Object.entries(BUBBLE_TYPES).map(([k, n]) => `<button class="btn btn-sm" type="button" data-addb="${k}">+ ${esc2(n)}</button>`).join("")}
            </div>
            <div class="mc-sfx-row">
              ${SFX_PRESETS.map((s) => `<button type="button" class="mc-sfx-chip" data-sfx="${esc2(s)}">${esc2(s)}</button>`).join("")}
            </div>
            <div class="mc-sfx-row">
              ${STICKERS.map((s) => `<button type="button" class="mc-sfx-chip" data-sticker="${esc2(s)}" title="Add sticker">${esc2(s)}</button>`).join("")}
            </div>
            <div class="mc-sfx-row">
              ${DIALOGUE_PRESETS.map((s) => `<button type="button" class="mc-sfx-chip" data-qline="${esc2(s)}">${esc2(s)}</button>`).join("")}
            </div>
          </section>

          <section class="mc-box" id="mc-bubble-box" hidden>
            <h4>\u270F\uFE0F Bubble Inspector</h4>
            <textarea class="field" id="mc-btext" rows="2" placeholder="Dialogue or SFX\u2026"></textarea>
            <div class="mc-sliders">
              <label>Font <select class="field" id="mc-bfont">${Object.entries(FONTS).map(([k, [, n]]) => `<option value="${k}">${esc2(n)}</option>`).join("")}</select></label>
              <div class="mc-row2">
                <label style="flex:1">Size <input type="range" id="mc-bsize" min="18" max="76" step="2"></label>
                <label style="flex:1">Width <input type="range" id="mc-bw" min="140" max="640" step="10"></label>
              </div>
              <div class="mc-row2">
                <label style="flex:1">Opacity <input type="range" id="mc-balpha" min="0.3" max="1" step="0.05"></label>
                <label style="flex:1">Rotate <input type="range" id="mc-brot" min="-45" max="45" step="1"></label>
              </div>
              <div class="mc-row2">
                <label style="flex:1">Text <input type="color" id="mc-bcolor" value="#111111"></label>
                <label style="flex:1">Fill <input type="color" id="mc-bfill" value="#ffffff"></label>
                <label style="flex-direction:row;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" id="mc-bshadow"> Shadow</label>
              </div>
            </div>
            <div class="mc-btn-grid">
              <button class="btn btn-sm" type="button" id="mc-bcenter">\u2316 Center</button>
              <button class="btn btn-sm" type="button" id="mc-bfliptail">\u21C4 Flip Tail</button>
              <button class="btn btn-sm" type="button" id="mc-bdup">\u29C9 Duplicate</button>
              <button class="btn btn-sm" type="button" id="mc-bfront">\u2B06 Front</button>
              <button class="btn btn-sm" type="button" id="mc-bdel" style="grid-column:1/-1">\u{1F5D1}\uFE0F Delete</button>
            </div>
          </section>

          <section class="mc-box" id="mc-script-box">
            <h4 style="cursor:pointer" id="mc-script-btn">\u{1F4DD} Episode Script <span>${state.scriptOpen ? "\u25BE" : "\u25B8"}</span></h4>
            <textarea class="field" id="mc-script" rows="6" placeholder="Write scene beats, dialogue, or SFX notes\u2026" ${state.scriptOpen ? "" : "hidden"}>${esc2(state.project.script || "")}</textarea>
          </section>
        </aside>
      </div>
    </div>
  `;
  const canvas = $2("#mc-canvas", view);
  const stage = $2("#mc-stage", view);
  const page = () => state.project.pages[state.pageIdx];
  const thumbs = /* @__PURE__ */ new Map();
  const updateThumb = (pg) => {
    const tc = document.createElement("canvas");
    tc.width = 48;
    tc.height = 72;
    tc.getContext("2d").drawImage(canvas, 0, 0, 48, 72);
    thumbs.set(pg.id, tc.toDataURL("image/jpeg", 0.75));
  };
  async function draw() {
    const pg = page();
    const num = state.project.showPageNums ? state.pageIdx + 1 : 0;
    await renderPageToCanvas(pg, canvas, true, num);
    updateThumb(pg);
    syncInspectors();
    renderFilmstrip();
  }
  function syncInspectors() {
    const pg = page();
    $2("#mc-paper", view).value = pg.paper || "white";
    $2("#mc-gutter", view).value = pg.gutter ?? 22;
    $2("#mc-border", view).value = pg.border ?? 5;
    $2("#mc-bdr-color", view).value = pg.borderColor || (PAPERS[pg.paper] || PAPERS.white).ink;
    $2("#mc-radius", view).value = pg.radius ?? 0;
    const pn = pg.panels[state.selPanel];
    $2("#mc-pnum", view).textContent = pn ? `#${state.selPanel + 1}` : "\u2014";
    $2("#mc-stage-info", view).textContent = `Page ${state.pageIdx + 1}/${state.project.pages.length} \xB7 Panel ${pn ? `#${state.selPanel + 1}` : "\u2014"} \xB7 ${(state.project.dir || "rtl").toUpperCase()}`;
    if (pn) {
      $2("#mc-effect", view).value = pn.effect || "none";
      $2("#mc-filter", view).value = pn.filter || "none";
      $2("#mc-zoom", view).value = pn.zoom || 1;
      $2("#mc-art-rot", view).value = pn.rot || 0;
      $2("#mc-pbg", view).value = pn.bg || (pg.paper === "noir" ? "#1b1d26" : "#f5f5f8");
    }
    const b = pg.bubbles.find((x) => x.id === state.selBubble);
    const bBox = $2("#mc-bubble-box", view);
    bBox.hidden = !b;
    if (b) {
      $2("#mc-btext", view).value = b.text || "";
      $2("#mc-bfont", view).value = b.font || "manga";
      $2("#mc-bsize", view).value = b.size || 34;
      $2("#mc-bw", view).value = b.w || 280;
      $2("#mc-balpha", view).value = b.alpha ?? 1;
      $2("#mc-brot", view).value = b.rot || 0;
      $2("#mc-bcolor", view).value = b.color || (b.kind === "sfx" ? "#e03e2d" : "#111111");
      $2("#mc-bfill", view).value = b.fill || (b.kind === "caption" ? "#fff9e4" : "#ffffff");
      $2("#mc-bshadow", view).checked = !!b.shadow;
    }
  }
  function renderFilmstrip() {
    const strip = $2("#mc-pages", view);
    strip.innerHTML = state.project.pages.map((pg, i) => `
      <div class="mc-pg-tab ${i === state.pageIdx ? "on" : ""}" data-pg="${i}">
        ${thumbs.get(pg.id) ? `<img class="mc-pg-thumb" src="${thumbs.get(pg.id)}" alt="Page ${i + 1}">` : ""}
        ${i > 0 ? `<button type="button" data-movepg="${i}:-1" title="Move left">\u25C0</button>` : ""}
        <span>P${i + 1}</span>
        ${i < state.project.pages.length - 1 ? `<button type="button" data-movepg="${i}:1" title="Move right">\u25B6</button>` : ""}
        ${state.project.pages.length > 1 ? `<button type="button" data-delpg="${i}" title="Delete page">\xD7</button>` : ""}
      </div>
    `).join("") + `
      <button type="button" class="btn btn-sm" id="mc-add-pg">+ Page</button>
      <button type="button" class="btn btn-sm" id="mc-dup-pg">\u29C9 Duplicate</button>
      <button type="button" class="btn btn-sm" id="mc-cover-pg" title="Insert a styled cover page as Page 1">\u{1F4D8} Cover Page</button>
      <button type="button" class="btn btn-sm" id="mc-clr-pg" title="Clear all art & bubbles on this page">\u{1F9F9} Clear Page</button>
      <span class="muted" style="font-size:12px;margin-left:auto">${state.project.pages.length}p \xB7 ${state.project.pages.reduce((a, p) => a + p.panels.length, 0)} panels \xB7 ${state.project.pages.reduce((a, p) => a + p.bubbles.length, 0)} bubbles</span>
    `;
  }
  function canvasCoords(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) / r.width * PAGE_W,
      y: (e.clientY - r.top) / r.height * PAGE_H
    };
  }
  canvas.addEventListener("pointerdown", (e) => {
    const pt = canvasCoords(e);
    const pg = page();
    const selB = pg.bubbles.find((b) => b.id === state.selBubble);
    if (selB && (selB.kind === "speech" || selB.kind === "thought" || selB.kind === "whisper")) {
      const tx = selB.tailX ?? selB.x + 20;
      const ty = selB.tailY ?? selB.y + 95;
      if (Math.hypot(pt.x - tx, pt.y - ty) < 26) {
        snapshot();
        state.drag = { mode: "tail", id: selB.id };
        canvas.setPointerCapture(e.pointerId);
        return;
      }
    }
    for (let i = pg.bubbles.length - 1; i >= 0; i--) {
      const b = pg.bubbles[i];
      const box = b._box;
      if (box && pt.x >= box.x - 10 && pt.x <= box.x + box.w + 10 && pt.y >= box.y - 10 && pt.y <= box.y + box.h + 10) {
        snapshot();
        state.selBubble = b.id;
        state.drag = { mode: "bubble", id: b.id, ox: pt.x - b.x, oy: pt.y - b.y };
        canvas.setPointerCapture(e.pointerId);
        draw();
        return;
      }
    }
    state.selBubble = null;
    for (let i = 0; i < pg.panels.length; i++) {
      const r = panelPixelRect(pg, pg.panels[i]);
      if (pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h) {
        state.selPanel = i;
        if (pg.panels[i].art) {
          snapshot();
          state.drag = { mode: "pan", idx: i, sx: pt.x, sy: pt.y, px: pg.panels[i].panX || 0, py: pg.panels[i].panY || 0 };
          canvas.setPointerCapture(e.pointerId);
        }
        draw();
        return;
      }
    }
    draw();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!state.drag) return;
    const pt = canvasCoords(e);
    const pg = page();
    if (state.drag.mode === "bubble") {
      const b = pg.bubbles.find((x) => x.id === state.drag.id);
      if (!b) return;
      let nx = pt.x - state.drag.ox;
      if (Math.abs(nx - PAGE_W / 2) < 16) nx = PAGE_W / 2;
      const dx = nx - b.x;
      const dy = pt.y - state.drag.oy - b.y;
      b.x += dx;
      b.y += dy;
      if (b.tailX != null) b.tailX += dx;
      if (b.tailY != null) b.tailY += dy;
      draw();
    } else if (state.drag.mode === "tail") {
      const b = pg.bubbles.find((x) => x.id === state.drag.id);
      if (!b) return;
      b.tailX = pt.x;
      b.tailY = pt.y;
      draw();
    } else if (state.drag.mode === "pan") {
      const pn = pg.panels[state.drag.idx];
      if (!pn) return;
      pn.panX = state.drag.px + (pt.x - state.drag.sx);
      pn.panY = state.drag.py + (pt.y - state.drag.sy);
      draw();
    }
  });
  canvas.addEventListener("pointerup", () => {
    if (state.drag) {
      state.drag = null;
      persist();
    }
  });
  canvas.addEventListener("dblclick", (e) => {
    const pt = canvasCoords(e);
    const pg = page();
    for (let i = pg.bubbles.length - 1; i >= 0; i--) {
      const b = pg.bubbles[i];
      const box = b._box;
      if (box && pt.x >= box.x - 10 && pt.x <= box.x + box.w + 10 && pt.y >= box.y - 10 && pt.y <= box.y + box.h + 10) {
        state.selBubble = b.id;
        draw().then(() => {
          const inp = $2("#mc-btext", view);
          inp?.focus();
          inp?.select();
        });
        return;
      }
    }
  });
  stage.addEventListener("wheel", (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    state.stageZoom = clamp(state.stageZoom + (e.deltaY < 0 ? 0.1 : -0.1), 0.55, 2.2);
    $2("#mc-zval", view).textContent = `${Math.round(state.stageZoom * 100)}%`;
    canvas.style.maxHeight = state.stageZoom === 1 ? "72vh" : "none";
    canvas.style.width = state.stageZoom === 1 ? "auto" : `${Math.round(520 * state.stageZoom)}px`;
  }, { passive: false });
  stage.addEventListener("dragover", (e) => {
    e.preventDefault();
    stage.classList.add("drop");
  });
  stage.addEventListener("dragleave", () => stage.classList.remove("drop"));
  stage.addEventListener("drop", (e) => {
    e.preventDefault();
    stage.classList.remove("drop");
    const file = e.dataTransfer?.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    snapshot();
    pn.art = file;
    pn.panX = 0;
    pn.panY = 0;
    pn.zoom = 1;
    persist();
    draw();
    toast2(`Dropped art into Panel #${state.selPanel + 1}`);
  });
  $2("#mc-title", view).oninput = (e) => {
    state.project.title = e.target.value;
    persist();
  };
  $2("#mc-dir", view).onchange = (e) => {
    state.project.dir = e.target.value;
    persist();
  };
  $2("#mc-undo", view).onclick = () => {
    if (applyUndo(-1)) draw();
    else toast2("Nothing to undo.");
  };
  $2("#mc-redo", view).onclick = () => {
    if (applyUndo(1)) draw();
    else toast2("Nothing to redo.");
  };
  $2("#mc-script-btn", view).onclick = () => {
    state.scriptOpen = !state.scriptOpen;
    $2("#mc-script", view).hidden = !state.scriptOpen;
    $2("#mc-script-btn", view).querySelector("span").textContent = state.scriptOpen ? "\u25BE" : "\u25B8";
  };
  $2("#mc-script", view).oninput = (e) => {
    state.project.script = e.target.value;
    persist();
  };
  const applyStageZoom = () => {
    $2("#mc-zval", view).textContent = `${Math.round(state.stageZoom * 100)}%`;
    canvas.style.maxHeight = state.stageZoom === 1 ? "72vh" : "none";
    canvas.style.width = state.stageZoom === 1 ? "auto" : `${Math.round(520 * state.stageZoom)}px`;
  };
  $2("#mc-zout", view).onclick = () => {
    state.stageZoom = clamp(state.stageZoom - 0.15, 0.55, 2.2);
    applyStageZoom();
  };
  $2("#mc-zin", view).onclick = () => {
    state.stageZoom = clamp(state.stageZoom + 0.15, 0.55, 2.2);
    applyStageZoom();
  };
  $2("#mc-zfit", view).onclick = () => {
    state.stageZoom = 1;
    applyStageZoom();
  };
  $$2("[data-ltab]", view).forEach((btn) => btn.onclick = () => {
    state.leftTab = btn.dataset.ltab;
    $$2("[data-ltab]", view).forEach((b) => b.classList.toggle("on", b.dataset.ltab === state.leftTab));
    $2("#mc-layout-box", view).hidden = state.leftTab !== "layout";
    $2("#mc-panel-box", view).hidden = state.leftTab !== "panel";
  });
  $2("#mc-order-btn", view).onclick = () => {
    state.showOrder = !state.showOrder;
    $2("#mc-order-btn", view).textContent = state.showOrder ? "#s ON" : "#s OFF";
    draw();
  };
  $2("#mc-pgnum-btn", view).onclick = () => {
    state.project.showPageNums = !state.project.showPageNums;
    $2("#mc-pgnum-btn", view).textContent = state.project.showPageNums ? "Pg# ON" : "Pg# OFF";
    persist();
    draw();
  };
  view.addEventListener("click", async (e) => {
    const tplBtn = e.target.closest("[data-tpl]");
    if (tplBtn) {
      snapshot();
      const T = TEMPLATES[tplBtn.dataset.tpl];
      const oldArts = page().panels.map((p) => p.art);
      page().panels = T.panels.map((r, i) => ({ ...makePanel(r), art: oldArts[i] || null }));
      state.selPanel = 0;
      persist();
      draw();
      return;
    }
    const addB = e.target.closest("[data-addb]");
    if (addB) {
      snapshot();
      const kind2 = addB.dataset.addb;
      const pn = page().panels[state.selPanel];
      const r = pn ? panelPixelRect(page(), pn) : { x: 300, y: 400, w: 400, h: 300 };
      const b = {
        id: uid2("bb-"),
        kind: kind2,
        x: r.x + r.w / 2,
        y: r.y + Math.min(140, r.h * 0.35),
        w: kind2 === "caption" ? 320 : 270,
        size: kind2 === "sfx" ? 44 : 32,
        text: kind2 === "sfx" ? "BAM!" : kind2 === "caption" ? "Meanwhile\u2026" : "Dialogue here!",
        rot: kind2 === "sfx" ? -10 : 0,
        color: kind2 === "sfx" ? "#e03e2d" : "#111111",
        tailX: r.x + r.w / 2 + 24,
        tailY: r.y + Math.min(240, r.h * 0.65)
      };
      page().bubbles.push(b);
      state.selBubble = b.id;
      persist();
      draw();
      return;
    }
    const sfxBtn = e.target.closest("[data-sfx], [data-sticker]");
    if (sfxBtn) {
      snapshot();
      const pn = page().panels[state.selPanel];
      const r = pn ? panelPixelRect(page(), pn) : { x: 300, y: 400, w: 400, h: 300 };
      const isSticker = !!sfxBtn.dataset.sticker;
      const b = {
        id: uid2("bb-"),
        kind: "sfx",
        x: r.x + r.w / 2,
        y: r.y + r.h / 2,
        w: 240,
        size: isSticker ? 54 : 48,
        text: isSticker ? sfxBtn.dataset.sticker : sfxBtn.dataset.sfx,
        rot: isSticker ? 0 : -12,
        color: "#e03e2d"
      };
      page().bubbles.push(b);
      state.selBubble = b.id;
      persist();
      draw();
      return;
    }
    const sceneBtn = e.target.closest("[data-scene]");
    if (sceneBtn) {
      const pn = page().panels[state.selPanel];
      if (!pn) return;
      snapshot();
      pn.art = await generateQuickScene(sceneBtn.dataset.scene);
      pn.panX = 0;
      pn.panY = 0;
      pn.zoom = 1;
      pn.rot = 0;
      persist();
      draw();
      toast2(`Generated ${sceneBtn.dataset.scene} backdrop in Panel #${state.selPanel + 1}!`);
      return;
    }
    const qLine = e.target.closest("[data-qline]");
    if (qLine) {
      snapshot();
      const pn = page().panels[state.selPanel];
      const r = pn ? panelPixelRect(page(), pn) : { x: 300, y: 400, w: 400, h: 300 };
      const b = {
        id: uid2("bb-"),
        kind: qLine.dataset.qline === "To be continued..." ? "caption" : "speech",
        x: r.x + r.w / 2,
        y: r.y + Math.min(140, r.h * 0.35),
        w: 270,
        size: 32,
        text: qLine.dataset.qline,
        color: "#111111",
        tailX: r.x + r.w / 2 + 24,
        tailY: r.y + Math.min(240, r.h * 0.65)
      };
      page().bubbles.push(b);
      state.selBubble = b.id;
      persist();
      draw();
      return;
    }
    const movePg = e.target.closest("[data-movepg]");
    if (movePg) {
      e.stopPropagation();
      const [idxStr, deltaStr] = movePg.dataset.movepg.split(":");
      const i = Number(idxStr), j = i + Number(deltaStr);
      if (j < 0 || j >= state.project.pages.length) return;
      snapshot();
      const [moved] = state.project.pages.splice(i, 1);
      state.project.pages.splice(j, 0, moved);
      state.pageIdx = j;
      persist();
      draw();
      return;
    }
    const delPg = e.target.closest("[data-delpg]");
    if (delPg) {
      e.stopPropagation();
      if (state.project.pages.length <= 1) return;
      snapshot();
      const idx = Number(delPg.dataset.delpg);
      state.project.pages.splice(idx, 1);
      state.pageIdx = clamp(state.pageIdx, 0, state.project.pages.length - 1);
      state.selBubble = null;
      persist();
      draw();
      return;
    }
    const pgTab = e.target.closest("[data-pg]");
    if (pgTab) {
      state.pageIdx = Number(pgTab.dataset.pg);
      state.selPanel = 0;
      state.selBubble = null;
      draw();
      return;
    }
  });
  $2("#mc-paper", view).onchange = (e) => {
    snapshot();
    page().paper = e.target.value;
    persist();
    draw();
  };
  $2("#mc-gutter", view).oninput = (e) => {
    page().gutter = Number(e.target.value);
    persist();
    draw();
  };
  $2("#mc-border", view).oninput = (e) => {
    page().border = Number(e.target.value);
    persist();
    draw();
  };
  $2("#mc-bdr-color", view).oninput = (e) => {
    page().borderColor = e.target.value;
    persist();
    draw();
  };
  $2("#mc-radius", view).oninput = (e) => {
    page().radius = Number(e.target.value);
    persist();
    draw();
  };
  $2("#mc-apply-all", view).onclick = () => {
    const cur = page();
    snapshot();
    for (const p of state.project.pages) {
      p.paper = cur.paper;
      p.gutter = cur.gutter;
      p.border = cur.border;
      p.borderColor = cur.borderColor;
      p.radius = cur.radius;
    }
    persist();
    draw();
    toast2(`Applied page style to all ${state.project.pages.length} pages!`);
  };
  $2("#mc-flip-art", view).onclick = () => {
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    snapshot();
    pn.flipX = !pn.flipX;
    persist();
    draw();
  };
  $2("#mc-page-png", view).onclick = async () => {
    const off = document.createElement("canvas");
    await renderPageToCanvas(page(), off, false);
    const blob = await new Promise((res) => off.toBlob(res, "image/png"));
    if (!blob) return toast2("Could not export PNG.");
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(state.project.title || "manga").replace(/[^\w.-]+/g, "_")}-p${state.pageIdx + 1}.png`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast2(`Exported Page ${state.pageIdx + 1} PNG!`);
  };
  $2("#mc-strip-png", view).onclick = async () => {
    toast2("Stitching Webtoon strip\u2026");
    const pages = state.project.pages;
    const stripW = 900;
    const pageH = Math.round(PAGE_H / PAGE_W * stripW);
    const gap = 18;
    const c = document.createElement("canvas");
    c.width = stripW;
    c.height = Math.min(28e3, pages.length * pageH + (pages.length - 1) * gap);
    const g = c.getContext("2d");
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, c.width, c.height);
    const off = document.createElement("canvas");
    for (let i = 0; i < pages.length; i++) {
      await renderPageToCanvas(pages[i], off, false, state.project.showPageNums ? i + 1 : 0);
      g.drawImage(off, 0, i * (pageH + gap), stripW, pageH);
    }
    const blob = await new Promise((res) => c.toBlob(res, "image/png"));
    if (!blob) return toast2("Could not export strip PNG.");
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(state.project.title || "manga").replace(/[^\w.-]+/g, "_")}-strip.png`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast2(`Exported ${pages.length}-page Webtoon Strip PNG!`);
  };
  $2("#mc-swap-panel", view).onclick = () => {
    const pg = page();
    if (pg.panels.length < 2) return toast2("Need at least 2 panels to swap.");
    const a = pg.panels[state.selPanel];
    const nextIdx = (state.selPanel + 1) % pg.panels.length;
    const b = pg.panels[nextIdx];
    snapshot();
    for (const k of ["art", "panX", "panY", "zoom", "effect", "filter", "flipX"]) {
      [a[k], b[k]] = [b[k], a[k]];
    }
    state.selPanel = nextIdx;
    persist();
    draw();
  };
  $2("#mc-filter", view).onchange = (e) => {
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    snapshot();
    pn.filter = e.target.value;
    persist();
    draw();
  };
  $2("#mc-draw", view).onclick = async () => {
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    const r = panelPixelRect(page(), pn);
    const { openInk } = await import("../ink.js");
    openInk({
      w: Math.max(400, Math.round(r.w)),
      h: Math.max(400, Math.round(r.h)),
      title: `Panel ${state.selPanel + 1} Art`,
      onSave: (blob) => {
        snapshot();
        pn.art = blob;
        pn.panX = 0;
        pn.panY = 0;
        pn.zoom = 1;
        persist();
        draw();
      }
    });
  };
  $2("#mc-batch-btn", view).onclick = () => $2("#mc-batch-file", view).click();
  $2("#mc-batch-file", view).onchange = (e) => {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    snapshot();
    let pIdx = state.pageIdx;
    let panIdx = state.selPanel;
    for (const file of files) {
      while (true) {
        if (pIdx >= state.project.pages.length) state.project.pages.push(blankPage("manga5"));
        const pg = state.project.pages[pIdx];
        if (panIdx < pg.panels.length) {
          pg.panels[panIdx].art = file;
          pg.panels[panIdx].panX = 0;
          pg.panels[panIdx].panY = 0;
          pg.panels[panIdx].zoom = 1;
          panIdx++;
          break;
        }
        pIdx++;
        panIdx = 0;
      }
    }
    e.target.value = "";
    persist();
    draw();
    toast2(`Imported ${files.length} images across your manga pages!`);
  };
  $2("#mc-img", view).onclick = () => $2("#mc-file", view).click();
  $2("#mc-file", view).onchange = (e) => {
    const file = e.target.files?.[0];
    const pn = page().panels[state.selPanel];
    if (!file || !pn) return;
    snapshot();
    pn.art = file;
    pn.panX = 0;
    pn.panY = 0;
    pn.zoom = 1;
    e.target.value = "";
    persist();
    draw();
  };
  $2("#mc-split-h", view).onclick = () => {
    const pg = page(), pn = pg.panels[state.selPanel];
    if (!pn || pn.rect[3] < 0.12) return toast2("Panel too small to split.");
    snapshot();
    const [x, y, w, h] = pn.rect;
    pn.rect = [x, y, w, h / 2];
    pg.panels.splice(state.selPanel + 1, 0, makePanel([x, y + h / 2, w, h / 2]));
    persist();
    draw();
  };
  $2("#mc-split-v", view).onclick = () => {
    const pg = page(), pn = pg.panels[state.selPanel];
    if (!pn || pn.rect[2] < 0.12) return toast2("Panel too small to split.");
    snapshot();
    const [x, y, w, h] = pn.rect;
    pn.rect = [x, y, w / 2, h];
    pg.panels.splice(state.selPanel + 1, 0, makePanel([x + w / 2, y, w / 2, h]));
    persist();
    draw();
  };
  $2("#mc-clear-art", view).onclick = () => {
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    snapshot();
    pn.art = null;
    pn.panX = 0;
    pn.panY = 0;
    pn.zoom = 1;
    persist();
    draw();
  };
  $2("#mc-del-panel", view).onclick = () => {
    const pg = page();
    if (pg.panels.length <= 1) return toast2("Need at least one panel on a page.");
    snapshot();
    pg.panels.splice(state.selPanel, 1);
    state.selPanel = clamp(state.selPanel, 0, pg.panels.length - 1);
    persist();
    draw();
  };
  $2("#mc-effect", view).onchange = (e) => {
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    snapshot();
    pn.effect = e.target.value;
    persist();
    draw();
  };
  $2("#mc-zoom", view).oninput = (e) => {
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    pn.zoom = Number(e.target.value);
    persist();
    draw();
  };
  $2("#mc-art-rot", view).oninput = (e) => {
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    pn.rot = Number(e.target.value);
    persist();
    draw();
  };
  $2("#mc-pbg", view).oninput = (e) => {
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    pn.bg = e.target.value;
    persist();
    draw();
  };
  $2("#mc-reset-pan", view).onclick = () => {
    const pn = page().panels[state.selPanel];
    if (!pn) return;
    pn.panX = 0;
    pn.panY = 0;
    pn.zoom = 1;
    pn.rot = 0;
    persist();
    draw();
  };
  $2("#mc-btext", view).oninput = (e) => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (b) {
      b.text = e.target.value;
      persist();
      draw();
    }
  };
  $2("#mc-bfont", view).onchange = (e) => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (b) {
      snapshot();
      b.font = e.target.value;
      persist();
      draw();
    }
  };
  $2("#mc-bsize", view).oninput = (e) => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (b) {
      b.size = Number(e.target.value);
      persist();
      draw();
    }
  };
  $2("#mc-bw", view).oninput = (e) => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (b) {
      b.w = Number(e.target.value);
      persist();
      draw();
    }
  };
  $2("#mc-balpha", view).oninput = (e) => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (b) {
      b.alpha = Number(e.target.value);
      persist();
      draw();
    }
  };
  $2("#mc-brot", view).oninput = (e) => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (b) {
      b.rot = Number(e.target.value);
      persist();
      draw();
    }
  };
  $2("#mc-bcolor", view).oninput = (e) => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (b) {
      b.color = e.target.value;
      persist();
      draw();
    }
  };
  $2("#mc-bfill", view).oninput = (e) => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (b) {
      b.fill = e.target.value;
      persist();
      draw();
    }
  };
  $2("#mc-bshadow", view).onchange = (e) => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (b) {
      snapshot();
      b.shadow = e.target.checked;
      persist();
      draw();
    }
  };
  $2("#mc-bcenter", view).onclick = () => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    const pn = page().panels[state.selPanel];
    if (!b || !pn) return;
    snapshot();
    const r = panelPixelRect(page(), pn);
    const dx = r.x + r.w / 2 - b.x;
    const dy = r.y + r.h / 2 - b.y;
    b.x += dx;
    b.y += dy;
    if (b.tailX != null) b.tailX += dx;
    if (b.tailY != null) b.tailY += dy;
    persist();
    draw();
  };
  $2("#mc-bfliptail", view).onclick = () => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (!b || b.tailX == null) return;
    snapshot();
    b.tailX = b.x - (b.tailX - b.x);
    persist();
    draw();
  };
  $2("#mc-bdup", view).onclick = () => {
    const b = page().bubbles.find((x) => x.id === state.selBubble);
    if (!b) return;
    snapshot();
    const copy = { ...b, id: uid2("bb-"), x: b.x + 36, y: b.y + 36 };
    if (copy.tailX != null) copy.tailX += 36;
    if (copy.tailY != null) copy.tailY += 36;
    page().bubbles.push(copy);
    state.selBubble = copy.id;
    persist();
    draw();
  };
  $2("#mc-bfront", view).onclick = () => {
    const pg = page();
    const idx = pg.bubbles.findIndex((x) => x.id === state.selBubble);
    if (idx < 0 || idx === pg.bubbles.length - 1) return;
    snapshot();
    const [b] = pg.bubbles.splice(idx, 1);
    pg.bubbles.push(b);
    persist();
    draw();
  };
  $2("#mc-bdel", view).onclick = () => {
    const pg = page();
    const idx = pg.bubbles.findIndex((x) => x.id === state.selBubble);
    if (idx < 0) return;
    snapshot();
    pg.bubbles.splice(idx, 1);
    state.selBubble = null;
    persist();
    draw();
  };
  $2("#mc-preview", view).onclick = async () => {
    const off = document.createElement("canvas");
    const urls = [];
    for (const pg of state.project.pages) {
      await renderPageToCanvas(pg, off, false);
      urls.push(off.toDataURL("image/png"));
    }
    let idx = state.pageIdx, strip = false;
    const m = modal2({
      title: `Preview: ${state.project.title || "Untitled Manga"}`,
      body: `
        <div class="mc-prev-bar">
          <button class="btn btn-sm" type="button" id="mpv-mode">Mode: Single Page</button>
          <span id="mpv-pg">Page ${idx + 1} / ${urls.length}</span>
        </div>
        <div id="mpv-stage" class="mc-prev-stage"></div>
      `,
      actions: `<button class="btn btn-sm" type="button" id="mpv-prev">\u25C0 Prev</button><button class="btn btn-sm" type="button" id="mpv-next">Next \u25B6</button><button class="btn" type="button" data-close>Close</button>`
    });
    const renderPrev = () => {
      const stg = $2("#mpv-stage", m.root);
      $2("#mpv-pg", m.root).textContent = strip ? `${urls.length} pages (Strip)` : `Page ${idx + 1} / ${urls.length}`;
      stg.innerHTML = strip ? urls.map((u) => `<img src="${u}" style="width:100%;max-width:640px;display:block;margin:0 auto 12px;border-radius:6px">`).join("") : `<img src="${urls[idx]}" style="max-width:100%;max-height:66vh;display:block;margin:0 auto;border-radius:8px;box-shadow:0 10px 30px rgba(0,0,0,.35)">`;
    };
    $2("#mpv-mode", m.root).onclick = () => {
      strip = !strip;
      $2("#mpv-mode", m.root).textContent = strip ? "Mode: Webtoon Strip" : "Mode: Single Page";
      renderPrev();
    };
    $2("#mpv-prev", m.root).onclick = () => {
      if (!strip && idx > 0) {
        idx--;
        renderPrev();
      }
    };
    $2("#mpv-next", m.root).onclick = () => {
      if (!strip && idx < urls.length - 1) {
        idx++;
        renderPrev();
      }
    };
    renderPrev();
  };
  $2("#mc-save-proj", view).onclick = async () => {
    const serializeArt = async (art) => {
      if (!art) return null;
      if (typeof art === "string") return art;
      if (art instanceof Blob) {
        return await new Promise((res) => {
          const fr = new FileReader();
          fr.onload = () => res(fr.result);
          fr.onerror = () => res(null);
          fr.readAsDataURL(art);
        });
      }
      return null;
    };
    const out = {
      ...state.project,
      pages: await Promise.all(state.project.pages.map(async (pg) => ({
        ...pg,
        panels: await Promise.all(pg.panels.map(async (pn) => ({ ...pn, art: await serializeArt(pn.art) })))
      })))
    };
    const blob = new Blob([JSON.stringify(out)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(state.project.title || "manga-project").replace(/[^\w.-]+/g, "_")}.kitsune.json`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast2("Saved editable .kitsune.json project!");
  };
  $2("#mc-load-proj", view).onclick = () => $2("#mc-proj-file", view).click();
  $2("#mc-proj-file", view).onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data?.pages?.length) throw new Error("Invalid project file.");
      snapshot();
      state.project = data;
      state.pageIdx = 0;
      state.selPanel = 0;
      state.selBubble = null;
      persist();
      draw();
      toast2(`Loaded \u201C${data.title || "Untitled"}\u201D!`);
    } catch (err) {
      toast2(err.message || "Could not load project.");
    }
    e.target.value = "";
  };
  const onKey = (e) => {
    if (!view.isConnected) {
      window.removeEventListener("keydown", onKey);
      return;
    }
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey ? applyUndo(1) : applyUndo(-1)) draw();
      return;
    }
    if ((e.key === "Delete" || e.key === "Backspace") && state.selBubble) {
      e.preventDefault();
      $2("#mc-bdel", view).click();
      return;
    }
    if (state.selBubble && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      const b = page().bubbles.find((x) => x.id === state.selBubble);
      if (!b) return;
      e.preventDefault();
      const step = e.shiftKey ? 16 : 4;
      const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
      const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
      b.x += dx;
      b.y += dy;
      if (b.tailX != null) b.tailX += dx;
      if (b.tailY != null) b.tailY += dy;
      persist();
      draw();
    }
  };
  window.addEventListener("keydown", onKey);
  $2("#mc-pages", view).addEventListener("click", (e) => {
    if (e.target.id === "mc-add-pg") {
      snapshot();
      state.project.pages.push(blankPage("manga5"));
      state.pageIdx = state.project.pages.length - 1;
      state.selPanel = 0;
      state.selBubble = null;
      persist();
      draw();
    } else if (e.target.id === "mc-dup-pg") {
      snapshot();
      const cur = page();
      const copy = {
        ...cur,
        id: uid2("pg-"),
        panels: cur.panels.map((p) => ({ ...p, id: uid2("pn-"), rect: [...p.rect] })),
        bubbles: cur.bubbles.map((b) => ({ ...b, id: uid2("bb-") }))
      };
      state.project.pages.splice(state.pageIdx + 1, 0, copy);
      state.pageIdx++;
      persist();
      draw();
    } else if (e.target.id === "mc-cover-pg") {
      snapshot();
      const title = (state.project.title || "UNTITLED MANGA").toUpperCase();
      const creator = localStorage.getItem("kitsuneCreator") || "Creator";
      const cover = blankPage("splash");
      cover.paper = "cream";
      cover.panels[0].effect = "speed";
      cover.bubbles = [
        { id: uid2("bb-"), kind: "sfx", x: 600, y: 280, w: 960, size: 58, text: title, rot: -4, color: "#d93829" },
        { id: uid2("bb-"), kind: "caption", x: 600, y: 1580, w: 460, size: 32, font: "serif", text: `Story & Art by ${creator}`, color: "#111111", fill: "#fff9e4" }
      ];
      state.project.pages.unshift(cover);
      state.pageIdx = 0;
      state.selPanel = 0;
      state.selBubble = null;
      persist();
      draw();
      toast2("Inserted styled Cover Page as Page 1!");
    } else if (e.target.id === "mc-clr-pg") {
      snapshot();
      const pg = page();
      pg.panels.forEach((pn) => {
        pn.art = null;
        pn.panX = 0;
        pn.panY = 0;
        pn.zoom = 1;
        pn.rot = 0;
        pn.effect = "none";
        pn.filter = "none";
        pn.flipX = false;
      });
      pg.bubbles = [];
      state.selBubble = null;
      persist();
      draw();
      toast2("Cleared current page (Cmd/Ctrl+Z to undo).");
    }
  });
  $2("#mc-powersuite", view)?.addEventListener("click", () => {
    Promise.resolve().then(() => (init_creator_suite(), creator_suite_exports)).then(({ openCreatorPowerSuite: openCreatorPowerSuite3 }) => {
      openCreatorPowerSuite3({
        getProject: () => state.project,
        getPage: () => page(),
        snapshot,
        persist,
        draw,
        applyBubbles(bubbles) {
          const pg = page();
          pg.bubbles = [...pg.bubbles || [], ...bubbles];
          state.selBubble = bubbles.at(-1)?.id || null;
          persist();
          draw();
        },
        appendStoryArc(arcPages) {
          const startIdx = state.project.pages.length;
          arcPages.forEach((ap) => {
            const p = blankPage(ap.tpl || "manga5");
            p.script = ap.note || "";
            state.project.pages.push(p);
          });
          state.pageIdx = startIdx;
          state.selPanel = 0;
          state.selBubble = null;
          persist();
          draw();
        },
        applyBubbleStyle(styleId) {
          const pg = page();
          (pg.bubbles || []).forEach((b) => {
            if (b.kind === "sfx") return;
            if (styleId === "shonen") {
              b.font = "impact";
              b.color = "#111111";
              b.fill = "#ffffff";
            } else if (styleId === "serif") {
              b.font = "serif";
              b.color = "#1c1917";
              b.fill = "#fffdf8";
            } else if (styleId === "noir") {
              b.font = "manga";
              b.color = "#f8fafc";
              b.fill = "#11131a";
            } else if (styleId === "cream") {
              b.font = "hand";
              b.color = "#2b2116";
              b.fill = "#f7f0df";
            }
          });
          persist();
          draw();
        },
        async renderPageBlob(i) {
          const off = document.createElement("canvas");
          await renderPageToCanvas(state.project.pages[i], off, false, state.project.showPageNums ? i + 1 : 0);
          return new Promise((res) => off.toBlob(res, "image/png"));
        }
      });
    }).catch((err) => toast2(err.message || "Couldn't open PowerSuite."));
  });
  $2("#mc-publish", view).onclick = async () => {
    const m = modal2({
      title: "Publish & Share Manga",
      body: `
        <form class="form" id="mp-pub">
          <div><label class="lbl">Title</label><input class="field" id="mp-t" required value="${esc2(state.project.title || "Untitled Manga")}"></div>
          <div><label class="lbl">Creator Name</label><input class="field" id="mp-c" required value="${esc2(localStorage.getItem("kitsuneCreator") || "Creator")}"></div>
          <div><label class="lbl">Description</label><textarea class="field" id="mp-d" rows="2" placeholder="A short blurb for readers\u2026"></textarea></div>
          <div><label class="lbl">License</label>
            <select class="field" id="mp-l">
              <option value="cc-by">CC BY 4.0 (Share with credit)</option>
              <option value="cc-by-sa">CC BY-SA 4.0</option>
              <option value="cc-by-nc">CC BY-NC 4.0</option>
              <option value="cc0">CC0 (Public domain)</option>
              <option value="arr">All rights reserved</option>
            </select>
          </div>
          <p class="status" id="mp-st"></p>
        </form>
      `,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="mp-pub">Publish & Open Share Hub</button>`
    });
    $2("#mp-pub", m.root).onsubmit = async (e) => {
      e.preventDefault();
      const st = $2("#mp-st", m.root);
      st.textContent = "Rendering pages\u2026";
      try {
        const title = $2("#mp-t", m.root).value.trim() || "Untitled Manga";
        const creator = $2("#mp-c", m.root).value.trim() || "Creator";
        const description = $2("#mp-d", m.root).value.trim();
        const license = $2("#mp-l", m.root).value;
        localStorage.setItem("kitsuneCreator", creator);
        state.project.title = title;
        persist();
        const offscreen = document.createElement("canvas");
        const blobs = [];
        for (let i = 0; i < state.project.pages.length; i++) {
          st.textContent = `Rendering page ${i + 1}/${state.project.pages.length}\u2026`;
          await renderPageToCanvas(state.project.pages[i], offscreen, false, state.project.showPageNums ? i + 1 : 0);
          const blob = await new Promise((res) => offscreen.toBlob(res, "image/png"));
          blobs.push(blob);
        }
        const item = await saveItem({
          id: uid2("v-"),
          type: "manga",
          title,
          author: creator,
          series: title,
          description,
          dir: state.project.dir || "rtl",
          pages: blobs.length,
          source: { kind: "blobs", blobs },
          cover: blobs[0],
          origin: "Manga Creator Pro",
          tags: ["my works", "manga creator"],
          status: "unread",
          rating: 0,
          added: Math.floor(Date.now() / 1e3),
          work: { creator, license, created: Math.floor(Date.now() / 1e3) }
        });
        m.close();
        toast2(`Published \u201C${title}\u201D! Opening Share Hub\u2026`);
        openShareHub(item);
      } catch (err) {
        st.className = "status err";
        st.textContent = err.message || "Publish failed.";
      }
    };
  };
  draw();
}

// panels.js
import { $ as $4, $$ as $$4, esc as esc4, icon as icon3, toast as toast4, modal as modal4, uid as uid4, clamp as clamp2 } from "../util.js";
import { kvGet as kvGet2, kvSet as kvSet2, saveItem as saveItem3 } from "../store.js";
import { setCrumbs as setCrumbs3 } from "../main.js";
var W = 1200;
var H = 1800;
var LAYOUTS = {
  single: { name: "Splash", panels: [[0, 0, 1, 1]] },
  rows2: { name: "Two rows", panels: [[0, 0, 1, 0.5], [0, 0.5, 1, 0.5]] },
  rows3: { name: "Three rows", panels: [[0, 0, 1, 1 / 3], [0, 1 / 3, 1, 1 / 3], [0, 2 / 3, 1, 1 / 3]] },
  grid4: { name: "Four grid", panels: [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]] },
  topBig: { name: "Big top", panels: [[0, 0, 1, 0.58], [0, 0.58, 0.5, 0.42], [0.5, 0.58, 0.5, 0.42]] },
  bottomBig: { name: "Big bottom", panels: [[0, 0, 0.5, 0.42], [0.5, 0, 0.5, 0.42], [0, 0.42, 1, 0.58]] },
  manga5: { name: "Manga five", panels: [[0.42, 0, 0.58, 0.3], [0, 0, 0.42, 0.3], [0, 0.3, 1, 0.34], [0.55, 0.64, 0.45, 0.36], [0, 0.64, 0.55, 0.36]] },
  six: { name: "Six grid", panels: [0, 1, 2].flatMap((r) => [[0, r / 3, 0.5, 1 / 3], [0.5, r / 3, 0.5, 1 / 3]]) }
};
var PAPER = { white: ["#ffffff", "#111111"], cream: ["#f6f0e2", "#1d1a16"], black: ["#0d0d0f", "#f2f2f2"] };
var BUBBLES = { speech: "Speech", thought: "Thought", caption: "Caption", sfx: "Sound effect" };
var blankPage2 = () => ({ id: uid4("pg-"), layout: "manga5", gutter: 24, margin: 48, border: 6, paper: "white", art: {}, bubbles: [] });
var state2 = { project: null, page: 0, sel: null, drag: null, images: /* @__PURE__ */ new Map() };
async function loadProject() {
  const p = await kvGet2("panelDraft", null);
  return p?.pages?.length ? p : { id: uid4("pj-"), title: "", pages: [blankPage2()] };
}
var saveT;
var persist2 = () => {
  clearTimeout(saveT);
  saveT = setTimeout(() => kvSet2("panelDraft", state2.project), 400);
};
function panelRects(pg) {
  const L = LAYOUTS[pg.layout] || LAYOUTS.single, m = pg.margin, g = pg.gutter / 2;
  const iw = W - 2 * m, ih = H - 2 * m;
  return L.panels.map(([x, y, w, h]) => ({
    x: m + x * iw + (x > 0 ? g : 0),
    y: m + y * ih + (y > 0 ? g : 0),
    w: w * iw - (x > 0 ? g : 0) - (x + w < 0.999 ? g : 0),
    h: h * ih - (y > 0 ? g : 0) - (y + h < 0.999 ? g : 0)
  }));
}
async function bitmapFor(blob) {
  if (!blob) return null;
  if (state2.images.has(blob)) return state2.images.get(blob);
  const bmp = await createImageBitmap(blob);
  state2.images.set(blob, bmp);
  return bmp;
}
function wrapLines2(g, text, maxW) {
  const out = [];
  for (const para of String(text).split("\n")) {
    let line = "";
    for (const word of para.split(/\s+/)) {
      const t = line ? line + " " + word : word;
      if (g.measureText(t).width > maxW && line) {
        out.push(line);
        line = word;
      } else line = t;
    }
    out.push(line);
  }
  return out;
}
function drawBubble2(g, b, ink, paper) {
  const fs = b.size || 34;
  g.font = b.kind === "sfx" ? `400 ${fs * 1.8}px "Dela Gothic One", Impact, sans-serif` : `700 ${fs}px "Zen Kaku Gothic New", system-ui, sans-serif`;
  if (b.kind === "sfx") {
    g.save();
    g.translate(b.x, b.y);
    g.rotate((b.rot || -8) * Math.PI / 180);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";
    g.lineWidth = fs * 0.35;
    g.strokeStyle = paper;
    g.strokeText(b.text, 0, 0);
    g.fillStyle = b.color || ink;
    g.fillText(b.text, 0, 0);
    g.restore();
    const w = g.measureText(b.text).width;
    b._box = { x: b.x - w / 2, y: b.y - fs, w, h: fs * 2 };
    return;
  }
  const lines = wrapLines2(g, b.text, b.w - fs * 1.2);
  const lh = fs * 1.25, th = lines.length * lh;
  const bw = b.w, bh = Math.max(th + fs * 1.4, fs * 2.4);
  const x = b.x - bw / 2, y = b.y - bh / 2;
  g.lineWidth = 4;
  g.strokeStyle = "#111";
  g.fillStyle = "#fff";
  if (b.kind === "caption") {
    g.fillStyle = "#fff9e6";
    g.fillRect(x, y, bw, bh);
    g.strokeRect(x, y, bw, bh);
  } else if (b.kind === "thought") {
    g.beginPath();
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      g.moveTo(b.x + Math.cos(a) * bw / 2 + 28, b.y + Math.sin(a) * bh / 2);
      g.arc(b.x + Math.cos(a) * bw / 2, b.y + Math.sin(a) * bh / 2, 28, 0, Math.PI * 2);
    }
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(b.x, b.y, bw / 2, bh / 2, 0, 0, Math.PI * 2);
    g.fill();
    const tx = b.x + (b.tail || 0.6) * bw * 0.5, ty = b.y + bh / 2 + 30;
    [[0, 16], [26, 10], [46, 6]].forEach(([d, r]) => {
      g.beginPath();
      g.arc(tx + d * Math.sign(b.tail || 1), ty + d, r, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    });
  } else {
    const tailX = b.x + (b.tail ?? 0.4) * bw * 0.5, tailTip = [tailX + (b.tail ?? 0.4) * 60, y + bh + 70];
    g.beginPath();
    g.ellipse(b.x, b.y, bw / 2, bh / 2, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(tailX - 22, b.y + bh / 2 - 12);
    g.lineTo(...tailTip);
    g.lineTo(tailX + 22, b.y + bh / 2 - 8);
    g.fill();
    g.stroke();
    g.fillStyle = "#fff";
    g.beginPath();
    g.ellipse(b.x, b.y, bw / 2 - 3, bh / 2 - 3, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = "#111";
  g.textAlign = "center";
  g.textBaseline = "middle";
  lines.forEach((l, i) => g.fillText(l, b.x, b.y - th / 2 + lh * (i + 0.5)));
  b._box = { x, y, w: bw, h: bh };
}
async function drawPage(g, pg, { editing = false } = {}) {
  const [paper, ink] = PAPER[pg.paper] || PAPER.white;
  g.fillStyle = paper;
  g.fillRect(0, 0, W, H);
  const rects = panelRects(pg);
  for (const [i, r] of rects.entries()) {
    const art = pg.art[i];
    g.save();
    g.beginPath();
    g.rect(r.x, r.y, r.w, r.h);
    g.clip();
    g.fillStyle = pg.paper === "black" ? "#1a1a1d" : "#f4f4f4";
    g.fillRect(r.x, r.y, r.w, r.h);
    const bmp = await bitmapFor(art?.blob);
    if (bmp) {
      const s = Math.max(r.w / bmp.width, r.h / bmp.height) * (art.zoom || 1);
      const dw = bmp.width * s, dh = bmp.height * s;
      g.drawImage(bmp, r.x + (r.w - dw) / 2 + (art.dx || 0) * r.w, r.y + (r.h - dh) / 2 + (art.dy || 0) * r.h, dw, dh);
    } else if (editing) {
      g.fillStyle = "#9a9db0";
      g.font = '500 30px "Zen Kaku Gothic New", sans-serif';
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(`Panel ${i + 1} \xB7 click to add art`, r.x + r.w / 2, r.y + r.h / 2);
    }
    g.restore();
    if (pg.border) {
      g.lineWidth = pg.border;
      g.strokeStyle = ink;
      g.strokeRect(r.x, r.y, r.w, r.h);
    }
    if (editing && state2.sel?.type === "panel" && state2.sel.i === i) {
      g.lineWidth = 8;
      g.strokeStyle = "#f2a03f";
      g.setLineDash([18, 12]);
      g.strokeRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8);
      g.setLineDash([]);
    }
  }
  for (const [i, b] of pg.bubbles.entries()) {
    drawBubble2(g, b, ink, paper);
    if (editing && state2.sel?.type === "bubble" && state2.sel.i === i && b._box) {
      g.lineWidth = 4;
      g.strokeStyle = "#f2a03f";
      g.setLineDash([12, 8]);
      g.strokeRect(b._box.x - 8, b._box.y - 8, b._box.w + 16, b._box.h + 16);
      g.setLineDash([]);
    }
  }
}
async function render3(view) {
  setCrumbs3([["Create", "create"], ["Panel studio", ""]]);
  state2.project = await loadProject();
  state2.page = 0;
  state2.sel = null;
  await document.fonts?.load?.('700 30px "Zen Kaku Gothic New"').catch(() => {
  });
  await document.fonts?.load?.('400 40px "Dela Gothic One"').catch(() => {
  });
  view.innerHTML = `
    <div class="page-head"><div><p class="eyebrow">Create</p><h1 class="h1">Panel studio</h1>
      <p class="lede">Lay out comic pages from your own art. Pick a layout, click a panel to add a picture, then letter it with bubbles and sound effects. Drafts save as you go.</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" type="button" id="ps-export">${icon3("download")}Save page as image</button><button class="btn" type="button" id="ps-zine">Make a zine</button><button class="btn btn-accent" type="button" id="ps-publish">${icon3("upload")}Publish as a work</button></div></div>
    <div class="ps">
      <div class="ps-pages" id="ps-pages"></div>
      <div class="ps-stage"><canvas id="ps-canvas" width="${W}" height="${H}" aria-label="Comic page editor"></canvas></div>
      <aside class="ps-side" id="ps-side"></aside>
    </div>
    <input type="file" id="ps-file" accept="image/*" hidden>`;
  const canvas = $4("#ps-canvas", view), g = canvas.getContext("2d");
  const pg = () => state2.project.pages[state2.page];
  const redraw = async () => {
    await drawPage(g, pg(), { editing: true });
  };
  const thumbs = async () => {
    $4("#ps-pages", view).innerHTML = state2.project.pages.map((p, i) => `<button class="ps-thumb ${i === state2.page ? "on" : ""}" type="button" data-pg="${i}"><canvas width="120" height="180"></canvas><span>${i + 1}</span></button>`).join("") + `<button class="ps-thumb add" type="button" id="ps-add">${icon3("plus")}<span>Page</span></button>`;
    for (const [i, p] of state2.project.pages.entries()) {
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      await drawPage(c.getContext("2d"), p);
      $$4("#ps-pages canvas", view)[i]?.getContext("2d").drawImage(c, 0, 0, 120, 180);
    }
  };
  const side = () => {
    const p = pg(), s = state2.sel;
    const b = s?.type === "bubble" ? p.bubbles[s.i] : null, a = s?.type === "panel" ? p.art[s.i] : null;
    $4("#ps-side", view).innerHTML = `
      <h4>Page ${state2.page + 1} layout</h4>
      <div class="ps-layouts">${Object.entries(LAYOUTS).map(([k, L]) => `<button type="button" data-layout="${k}" aria-pressed="${p.layout === k}" title="${L.name}"><svg viewBox="0 0 20 30">${L.panels.map(([x, y, w, h]) => `<rect x="${x * 18 + 1.4}" y="${y * 28 + 1.4}" width="${w * 18 - 0.8}" height="${h * 28 - 0.8}" />`).join("")}</svg></button>`).join("")}</div>
      <label class="ps-range">Gutter <input type="range" min="0" max="60" value="${p.gutter}" data-pg-set="gutter"></label>
      <label class="ps-range">Border <input type="range" min="0" max="16" value="${p.border}" data-pg-set="border"></label>
      <label class="ps-range">Margin <input type="range" min="0" max="120" value="${p.margin}" data-pg-set="margin"></label>
      <div class="seg" id="ps-paper">${Object.keys(PAPER).map((k) => `<button type="button" data-paper="${k}" aria-pressed="${p.paper === k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join("")}</div>
      <h4>Lettering</h4>
      <div class="ps-add">${Object.entries(BUBBLES).map(([k, l]) => `<button class="btn btn-sm" type="button" data-bubble="${k}">${icon3("plus")}${l}</button>`).join("")}</div>
      ${b ? `<h4>Selected ${BUBBLES[b.kind].toLowerCase()}</h4>
        <textarea class="field" id="ps-text" rows="3">${esc4(b.text)}</textarea>
        <label class="ps-range">Text size <input type="range" min="18" max="80" value="${b.size || 34}" data-b-set="size"></label>
        ${b.kind === "sfx" ? `<label class="ps-range">Tilt <input type="range" min="-40" max="40" value="${b.rot ?? -8}" data-b-set="rot"></label>` : `<label class="ps-range">Width <input type="range" min="160" max="900" value="${b.w}" data-b-set="w"></label>`}
        ${b.kind === "speech" || b.kind === "thought" ? `<label class="ps-range">Tail <input type="range" min="-1" max="1" step="0.1" value="${b.tail ?? 0.4}" data-b-set="tail"></label>` : ""}
        <button class="btn btn-sm btn-ghost" type="button" id="ps-del" style="color:var(--bad)">${icon3("trash")}Remove</button>` : s?.type === "panel" && !a ? `<h4>Panel ${s.i + 1}</h4><p class="hint">Draw it here, or use a picture you already have.</p>
        <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-sm btn-accent" type="button" id="ps-draw">${icon3("edit")}Draw in this panel</button><button class="btn btn-sm" type="button" id="ps-replace">${icon3("upload")}Add a picture</button></div>` : a ? `<h4>Panel ${s.i + 1} art</h4>
        <label class="ps-range">Zoom <input type="range" min="1" max="3" step="0.05" value="${a.zoom || 1}" data-a-set="zoom"></label>
        <label class="ps-range">Left / right <input type="range" min="-0.5" max="0.5" step="0.01" value="${a.dx || 0}" data-a-set="dx"></label>
        <label class="ps-range">Up / down <input type="range" min="-0.5" max="0.5" step="0.01" value="${a.dy || 0}" data-a-set="dy"></label>
        <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-sm btn-accent" type="button" id="ps-draw">${icon3("edit")}${a.inkId ? "Keep drawing" : "Draw over it"}</button><button class="btn btn-sm" type="button" id="ps-replace">Replace art</button><button class="btn btn-sm btn-ghost" type="button" id="ps-clear" style="color:var(--bad)">Clear</button></div>` : `<p class="hint">Click a panel to add art. Click a bubble to edit it; drag to move it.</p>`}
      <h4>Pages</h4>
      <div class="ps-add"><button class="btn btn-sm" type="button" id="ps-dup">Duplicate page</button>${state2.project.pages.length > 1 ? `<button class="btn btn-sm" type="button" id="ps-left">Move earlier</button><button class="btn btn-sm btn-ghost" type="button" id="ps-rm" style="color:var(--bad)">Delete page</button>` : ""}</div>
      <button class="btn btn-sm btn-ghost" type="button" id="ps-new" style="margin-top:6px">Start a new project</button>`;
  };
  const refresh = async (all = false) => {
    await redraw();
    side();
    persist2();
    if (all) thumbs();
  };
  const toPage = (e) => {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H];
  };
  canvas.addEventListener("pointerdown", (e) => {
    const [x, y] = toPage(e), p = pg();
    const bi = [...p.bubbles.keys()].reverse().find((i) => {
      const b = p.bubbles[i]._box;
      return b && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
    });
    if (bi != null) {
      state2.sel = { type: "bubble", i: bi };
      state2.drag = { i: bi, ox: x - p.bubbles[bi].x, oy: y - p.bubbles[bi].y };
      canvas.setPointerCapture(e.pointerId);
      return refresh();
    }
    const pi = panelRects(p).findIndex((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (pi < 0) {
      state2.sel = null;
      return refresh();
    }
    state2.sel = { type: "panel", i: pi };
    refresh();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!state2.drag) return;
    const [x, y] = toPage(e), b = pg().bubbles[state2.drag.i];
    b.x = clamp2(x - state2.drag.ox, 0, W);
    b.y = clamp2(y - state2.drag.oy, 0, H);
    redraw();
  });
  canvas.addEventListener("pointerup", () => {
    if (state2.drag) {
      state2.drag = null;
      persist2();
      thumbs();
    }
  });
  $4("#ps-file", view).onchange = async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f || state2.sel?.type !== "panel") return;
    pg().art[state2.sel.i] = { blob: f, zoom: 1, dx: 0, dy: 0 };
    refresh(true);
  };
  $4("#ps-side", view).addEventListener("input", (e) => {
    const t = e.target, p = pg();
    if (t.dataset.pgSet) {
      p[t.dataset.pgSet] = Number(t.value);
      redraw();
      persist2();
    }
    if (t.dataset.bSet && state2.sel?.type === "bubble") {
      p.bubbles[state2.sel.i][t.dataset.bSet] = Number(t.value);
      redraw();
      persist2();
    }
    if (t.dataset.aSet && state2.sel?.type === "panel") {
      p.art[state2.sel.i][t.dataset.aSet] = Number(t.value);
      redraw();
      persist2();
    }
    if (t.id === "ps-text" && state2.sel?.type === "bubble") {
      p.bubbles[state2.sel.i].text = t.value;
      redraw();
      persist2();
    }
  });
  $4("#ps-side", view).addEventListener("change", () => thumbs());
  $4("#ps-side", view).addEventListener("click", async (e) => {
    const p = pg(), t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.layout) {
      p.layout = t.dataset.layout;
      p.art = {};
      state2.sel = null;
      return refresh(true);
    }
    if (t.dataset.paper) {
      p.paper = t.dataset.paper;
      return refresh(true);
    }
    if (t.dataset.bubble) {
      const k = t.dataset.bubble;
      p.bubbles.push({ kind: k, text: { speech: "Hello there!", thought: "I wonder\u2026", caption: "Meanwhile, at the shrine\u2026", sfx: "DOON" }[k], x: W / 2, y: k === "caption" ? 140 : H / 3, w: k === "caption" ? 520 : 380, size: 34, tail: 0.4 });
      state2.sel = { type: "bubble", i: p.bubbles.length - 1 };
      return refresh(true);
    }
    if (t.id === "ps-del") {
      p.bubbles.splice(state2.sel.i, 1);
      state2.sel = null;
      return refresh(true);
    }
    if (t.id === "ps-replace") return $4("#ps-file", view).click();
    if (t.id === "ps-draw") {
      const i = state2.sel.i, r = panelRects(p)[i], art = p.art[i];
      const I = await import("../ink.js");
      const opts = {
        title: `${state2.project.title || "Comic"}, page ${state2.page + 1}, panel ${i + 1}`,
        doneLabel: "Use in panel",
        onDone: (blob, inkId) => {
          if (!blob) return;
          p.art[i] = { blob, zoom: 1, dx: 0, dy: 0, inkId };
          persist2();
          refresh(true);
          toast4("Your drawing is in the panel.");
        }
      };
      const known = art?.inkId && (await I.listDocs()).some((d) => d.id === art.inkId);
      if (known) return I.openInk({ ...opts, id: art.inkId });
      const id = await I.openInk({ ...opts, w: Math.round(r.w), h: Math.round(r.h) });
      if (art?.blob) await I.importBlob(art.blob, "Original art");
      void id;
      return;
    }
    if (t.id === "ps-clear") {
      delete p.art[state2.sel.i];
      return refresh(true);
    }
    if (t.id === "ps-dup") {
      const copy = { ...p, id: uid4("pg-"), art: { ...p.art }, bubbles: p.bubbles.map((b) => ({ ...b })) };
      state2.project.pages.splice(state2.page + 1, 0, copy);
      state2.page++;
      return refresh(true);
    }
    if (t.id === "ps-left" && state2.page > 0) {
      const ps = state2.project.pages;
      [ps[state2.page - 1], ps[state2.page]] = [ps[state2.page], ps[state2.page - 1]];
      state2.page--;
      return refresh(true);
    }
    if (t.id === "ps-rm") {
      state2.project.pages.splice(state2.page, 1);
      state2.page = Math.max(0, state2.page - 1);
      state2.sel = null;
      return refresh(true);
    }
    if (t.id === "ps-new") {
      state2.project = { id: uid4("pj-"), title: "", pages: [blankPage2()] };
      state2.page = 0;
      state2.sel = null;
      return refresh(true);
    }
  });
  $4("#ps-pages", view).addEventListener("click", (e) => {
    if (e.target.closest("#ps-add")) {
      state2.project.pages.push(blankPage2());
      state2.page = state2.project.pages.length - 1;
      state2.sel = null;
      return refresh(true);
    }
    const b = e.target.closest("[data-pg]");
    if (b) {
      state2.page = Number(b.dataset.pg);
      state2.sel = null;
      refresh(true);
    }
  });
  const renderBlob = async (p) => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    await drawPage(c.getContext("2d"), p);
    return new Promise((r) => c.toBlob(r, "image/png"));
  };
  $4("#ps-export", view).onclick = async () => {
    const blob = await renderBlob(pg());
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `page-${state2.page + 1}.png`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2e4);
  };
  $4("#ps-zine", view).onclick = async () => {
    const C = await import("../plus/core.js"), list = [];
    for (const p of state2.project.pages.slice(0, 8)) {
      const u = URL.createObjectURL(await renderBlob(p)), i = new Image();
      try {
        await new Promise((ok, no) => {
          i.onload = ok;
          i.onerror = no;
          i.src = u;
        });
      } finally {
        URL.revokeObjectURL(u);
      }
      list.push(i);
    }
    C.zineInbox.pages = list;
    location.hash = "plus/zine";
  };
  $4("#ps-publish", view).onclick = async () => {
    const { LICENSES: LICENSES3 } = await Promise.resolve().then(() => (init_create(), create_exports));
    const m = modal4({
      title: "Publish as a work",
      body: `<form class="form" id="pp">
      <div class="row2"><div><label class="lbl" for="pp-t">Title</label><input class="field" id="pp-t" required value="${esc4(state2.project.title || "")}" autofocus></div>
        <div><label class="lbl" for="pp-c">Your name or pen name</label><input class="field" id="pp-c" required value="${esc4(localStorage.getItem("kitsune.creatorName") || "")}"></div></div>
      <div><label class="lbl" for="pp-l">Licence</label><select class="field" id="pp-l">${Object.entries(LICENSES3).map(([k, [n]]) => `<option value="${k}">${n}</option>`).join("")}</select></div>
      <div><label class="lbl" for="pp-d">Reading direction</label><select class="field" id="pp-d"><option value="ltr">Left to right</option><option value="rtl">Right to left (manga)</option></select></div>
      <p class="hint">${state2.project.pages.length} page${state2.project.pages.length === 1 ? "" : "s"} will be rendered at ${W}\xD7${H}.</p></form>`,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="pp">Publish</button>`
    });
    $4("#pp", m.root).onsubmit = async (e) => {
      e.preventDefault();
      const title = $4("#pp-t", m.root).value.trim(), creator = $4("#pp-c", m.root).value.trim();
      try {
        localStorage.setItem("kitsune.creatorName", creator);
      } catch {
      }
      const blobs = [];
      for (const p of state2.project.pages) blobs.push(await renderBlob(p));
      state2.project.title = title;
      persist2();
      const item = await saveItem3({
        id: uid4("v-"),
        type: "manga",
        title,
        series: title,
        author: creator,
        source: { kind: "blobs", blobs },
        pages: blobs.length,
        dir: $4("#pp-d", m.root).value,
        work: { creator, license: $4("#pp-l", m.root).value, created: Math.floor(Date.now() / 1e3) },
        origin: "Made in Panel studio",
        tags: ["my works"],
        status: "unread",
        rating: 0,
        link: null,
        added: Math.floor(Date.now() / 1e3)
      });
      m.close();
      toast4(`Published \u201C${title}\u201D.`, { action: "Share", onAction: async () => (await Promise.resolve().then(() => (init_create(), create_exports))).shareWork(item) });
      location.hash = "create";
    };
  };
  await refresh(true);
}

// __merge_entry_create.js
import { $ as $5, $$ as $$5, esc as esc5, icon as icon4, toast as toast5, modal as modal5, coverHtml as coverHtml2, getJSZip as getJSZip3, plural as plural2, uid as uid5, timeAgo as timeAgo2 } from "../util.js";
import { lib as lib2, saveItem as saveItem4, coverSrc as coverSrc2, pageSrc as pageSrc2 } from "../store.js";
import { openItem as openItem2, emptyState as emptyState2 } from "./common.js";
import { setCrumbs as setCrumbs4 } from "../main.js";
var LICENSES2 = {
  arr: ["All rights reserved", "Readers can read and keep their copy, but not share or reuse it without asking you.", null],
  "cc-by": ["CC BY 4.0", "Anyone can share and adapt it, as long as they credit you.", "https://creativecommons.org/licenses/by/4.0/"],
  "cc-by-sa": ["CC BY-SA 4.0", "Share and adapt with credit; adaptations must use the same licence.", "https://creativecommons.org/licenses/by-sa/4.0/"],
  "cc-by-nc": ["CC BY-NC 4.0", "Share and adapt with credit, but not for money.", "https://creativecommons.org/licenses/by-nc/4.0/"],
  "cc-by-nd": ["CC BY-ND 4.0", "Share with credit, unchanged.", "https://creativecommons.org/licenses/by-nd/4.0/"],
  cc0: ["CC0 (public domain)", "You give up your rights; anyone can do anything with it.", "https://creativecommons.org/publicdomain/zero/1.0/"]
};
var licenseLine2 = (w) => `${LICENSES2[w.license]?.[0] || w.license}${LICENSES2[w.license]?.[2] ? ` (${LICENSES2[w.license][2]})` : ""}`;
async function __createRender(view) {
  setCrumbs4([["Create", "create"]]);
  const works = lib2.items.filter((i) => i.work).sort((a, b) => (b.added || 0) - (a.added || 0));
  const W2 = await import("./write.js"), I = await import("../ink.js");
  const [projects, drawings, log, mangaProDraft, panelDraft] = await Promise.all([
    W2.allProjects(),
    I.listDocs(),
    W2.writeLog(),
    (await import("../store.js")).kvGet("mangaProDraft", null),
    (await import("../store.js")).kvGet("panelDraft", null)
  ]);
  const activeMangaDraft = mangaProDraft?.pages?.length ? mangaProDraft : panelDraft;
  const week = Object.entries(log).filter(([d]) => Date.now() - new Date(d).getTime() < 7 * 864e5).reduce((a, [, n]) => a + n, 0);
  const words = (p) => p.chapters.reduce((a, c) => a + (c.words || 0), 0);
  const pages = activeMangaDraft?.pages?.length || 0;
  view.innerHTML = `
    <section class="cs-hero">
      <div class="cs-hero-txt"><p class="eyebrow">Creator studio</p><h1 class="h1">Make something only you could make.</h1>
        <p class="lede">Write a novel, ink a manga page, lay out a comic, then publish it to your shelf or share it as an EPUB or CBZ with your name and licence inside. Drafts save on this device as you work.</p></div>
      <div class="cs-stats">
        <div><strong>${week.toLocaleString()}</strong><span>words this week</span></div>
        <div><strong>${W2.writingStreak(log)}</strong><span>day writing streak</span></div>
        <div><strong>${drawings.length}</strong><span>${drawings.length === 1 ? "drawing" : "drawings"}</span></div>
        <div><strong>${works.length}</strong><span>published</span></div>
      </div>
    </section>
    <div class="cs-tools">
      <button class="cs-tool cs-write" type="button" data-cs="write"><span class="cs-art" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="cs-tt"><small>Writing studio</small><strong>Write a story</strong><em>Chapters, outline corkboard, story bible, goals, sprints and snapshots.</em></span></button>
      <button class="cs-tool cs-draw" type="button" data-cs="draw"><span class="cs-art" aria-hidden="true"><svg viewBox="0 0 120 80"><path d="M8 62 C 30 10, 52 12, 60 40 S 96 70, 112 18" /><circle cx="112" cy="18" r="5"/></svg></span><span class="cs-tt"><small>Ink studio</small><strong>Draw</strong><em>Pressure brushes, layers, screentones, speed lines and symmetry.</em></span></button>
      <a class="cs-tool cs-panels" href="#panels"><span class="cs-art" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></span><span class="cs-tt"><small>Manga Creator Pro</small><strong>Create a manga</strong><em>12+ layouts, custom panel splitting, screentones, SFX, script notes & Ink Studio.</em></span></a>
      <button class="cs-tool cs-pub" type="button" data-cs="powersuite"><span class="cs-art" aria-hidden="true">${icon4("spark")}</span><span class="cs-tt"><small>PowerSuite</small><strong>Story &amp; Character Lab</strong><em>Character bible, color palettes, storyboard arcs, script-to-bubbles &amp; CBZ tools.</em></span></button>
      <button class="cs-tool cs-pub" type="button" id="cr-new"><span class="cs-art" aria-hidden="true">${icon4("upload")}</span><span class="cs-tt"><small>Publish</small><strong>Add finished work</strong><em>Pages you drew elsewhere, a PDF, an EPUB or a text file.</em></span></button>
    </div>
    ${projects.length || drawings.length || pages ? `<section class="section"><div class="section-head"><h2 class="h2">Drafts</h2><span class="muted" style="font-size:13px">Saved on this device</span></div>
      <div class="cs-drafts">
        ${projects.map((p) => `<a class="cs-draft cs-d-write" href="#write/${encodeURIComponent(p.id)}" style="--h:${p.hue ?? 20}"><span class="cs-dart"><b>${esc5(p.title.slice(0, 1).toUpperCase())}</b></span><span class="cs-dt"><strong>${esc5(p.title)}</strong><small>${words(p).toLocaleString()} words \xB7 ${plural2(p.chapters.length, "chapter")}</small>${p.target ? `<span class="wr-bar"><i style="width:${Math.min(100, Math.round(words(p) / p.target * 100))}%"></i></span>` : ""}</span></a>`).join("")}
        ${drawings.map((d) => `<div class="cs-draft cs-d-draw"><button type="button" class="cs-dopen" data-ink="${esc5(d.id)}" aria-label="Open ${esc5(d.title)}">${d.thumb ? `<img src="${d.thumb}" alt="">` : ""}</button><span class="cs-dt"><strong>${esc5(d.title)}</strong><small>${d.w}\xD7${d.h} \xB7 ${new Date(d.updated).toLocaleDateString(void 0, { month: "short", day: "numeric" })}</small></span><button class="icon-btn cs-ddel" type="button" data-inkdel="${esc5(d.id)}" aria-label="Delete ${esc5(d.title)}" title="Delete drawing">${icon4("trash")}</button></div>`).join("")}
        ${pages ? `<a class="cs-draft cs-d-panel" href="#panels"><span class="cs-dart">${icon4("grid")}</span><span class="cs-dt"><strong>${esc5(activeMangaDraft.title || "Manga in progress")}</strong><small>${plural2(pages, "page")} in Manga Creator Pro</small></span></a>` : ""}
      </div></section>` : ""}
    <section class="section"><div class="section-head"><h2 class="h2">Published</h2>${works.length ? `<span class="muted" style="font-size:13px">${plural2(works.length, "work")}</span>` : ""}</div>
    ${works.length ? `<div class="list">${works.map((w) => `<div class="row" style="grid-template-columns:52px minmax(0,1fr) auto;cursor:default">
        ${coverHtml2(coverSrc2(w), w.title)}
        <div class="row-main"><strong>${esc5(w.title)}</strong><span class="sub">${esc5([`by ${w.work.creator}`, w.type === "manga" ? plural2(w.pages, "page") : "Writing", LICENSES2[w.work.license]?.[0], timeAgo2(w.added)].filter(Boolean).join(" \xB7 "))}</span></div>
        <div class="row-side" style="flex-wrap:wrap;justify-content:flex-end"><button class="btn btn-sm" type="button" data-read="${esc5(w.id)}">Read</button><button class="btn btn-sm" type="button" data-edit="${esc5(w.id)}">Edit</button><button class="btn btn-sm btn-accent" type="button" data-share="${esc5(w.id)}">${icon4("upload")}Share</button></div></div>`).join("")}</div>` : `<p class="muted">Nothing yet. Publish from the Writing or Panel studio, or add finished work above.</p>`}</section>
    <section class="section"><div class="panel"><h3 class="h3">How sharing works</h3>
      <p class="muted" style="margin:0">Share makes one file (CBZ for comics, EPUB for writing) with your name, description and licence written inside. Send it however you like: on phones it opens the share sheet; elsewhere it downloads. When someone opens it in Kitsune, your credit and licence show on its page. Only publish work you made or have the right to share.</p></div></section>`;
  view.onclick = async (e) => {
    const cs = e.target.closest("[data-cs]");
    if (cs?.dataset.cs === "write") return W2.newProject();
    if (cs?.dataset.cs === "draw") return newDrawing2(view);
    if (cs?.dataset.cs === "powersuite") return Promise.resolve(creator_suite_exports).then((m) => m.openCreatorPowerSuite({}));
    const ink = e.target.closest("[data-ink]");
    if (ink) return I.openInk({ id: ink.dataset.ink, onDone: () => render4(view) });
    const del = e.target.closest("[data-inkdel]");
    if (del) {
      const { confirmBox } = await import("../util.js");
      if (await confirmBox("Delete this drawing?", "Its layers are removed from this device. Pages you already used it in keep their copy.", "Delete")) {
        await I.deleteDoc(del.dataset.inkdel);
        render4(view);
      }
      return;
    }
    if (e.target.closest("#cr-new, [data-new]")) return editWork2(view, null);
    const r = e.target.closest("[data-read]");
    if (r) return openItem2(lib2.items.find((i) => i.id === r.dataset.read));
    const ed = e.target.closest("[data-edit]");
    if (ed) return editWork2(view, lib2.items.find((i) => i.id === ed.dataset.edit));
    const sh = e.target.closest("[data-share]");
    if (sh) {
      const { openShareHub: openShareHub2 } = await import("../sharehub.js");
      return openShareHub2(lib2.items.find((i) => i.id === sh.dataset.share));
    }
  };
}
var SIZES2 = [["page", "Manga page", 1200, 1800], ["a4", "Comic page (US)", 1325, 2050], ["square", "Square post", 1600, 1600], ["wide", "Wide panel", 1920, 1080], ["strip", "Webtoon panel", 800, 1280], ["cover", "Book cover", 1600, 2560]];
function newDrawing2(view) {
  const m = modal5({
    title: "New drawing",
    body: `<form class="form" id="nd">
      <div><label class="lbl" for="nd-t">Title</label><input class="field" id="nd-t" placeholder="Untitled drawing" autofocus></div>
      <div class="cs-sizes" role="radiogroup" aria-label="Canvas size">${SIZES2.map(([k, n, w, h], i) => `<label class="cs-size"><input type="radio" name="nd-s" value="${k}" ${i === 0 ? "checked" : ""}><span class="cs-sz" style="aspect-ratio:${w}/${h}"></span><strong>${n}</strong><small>${w}\xD7${h}</small></label>`).join("")}</div></form>`,
    actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="nd">Start drawing</button>`
  });
  $5("#nd", m.root).onsubmit = async (e) => {
    e.preventDefault();
    const s = SIZES2.find((x) => x[0] === new FormData(e.target).get("nd-s")) || SIZES2[0];
    m.close();
    (await import("../ink.js")).openInk({ w: s[2], h: s[3], title: $5("#nd-t", m.root).value.trim() || "Untitled drawing", onDone: () => render4(view) });
  };
}
function editWork2(view, item) {
  const w = item?.work || { creator: localStorage.getItem("kitsune.creatorName") || "", license: "arr" };
  const m = modal5({
    title: item ? `Edit \u201C${item.title}\u201D` : "New work",
    wide: true,
    body: `<form class="form" id="cw">
    ${item ? "" : `<div class="seg" id="cw-kind"><button type="button" data-k="comic" aria-pressed="true">${icon4("pages")}Comic or manga</button><button type="button" data-k="writing" aria-pressed="false">${icon4("book")}Writing</button></div>`}
    <div class="row2"><div><label class="lbl" for="cw-title">Title</label><input class="field" id="cw-title" required value="${esc5(item?.title || "")}" autofocus></div>
      <div><label class="lbl" for="cw-creator">Your name or pen name</label><input class="field" id="cw-creator" required value="${esc5(w.creator)}"></div></div>
    <div><label class="lbl" for="cw-desc">Description</label><textarea class="field" id="cw-desc" rows="2" style="font-family:var(--f-body);font-size:14px">${esc5(item?.description || "")}</textarea></div>
    <div><label class="lbl" for="cw-lic">Licence</label><select class="field" id="cw-lic">${Object.entries(LICENSES2).map(([k, [n]]) => `<option value="${k}" ${w.license === k ? "selected" : ""}>${n}</option>`).join("")}</select><p class="hint" id="cw-lic-h"></p></div>
    ${item ? "" : `<div id="cw-comic"><label class="drop">${icon4("upload")}<input type="file" id="cw-files" multiple accept="image/*,.cbz,.zip,.pdf"><strong>Add your pages</strong><span>Images in reading order, or a CBZ or PDF</span></label><p class="hint" id="cw-n"></p>
        <label class="lbl" for="cw-dir" style="margin-top:10px">Reading direction</label><select class="field" id="cw-dir" style="max-width:260px"><option value="ltr">Left to right</option><option value="rtl">Right to left (manga)</option><option value="scroll">Long strip (webtoon)</option></select></div>
      <div id="cw-writing" hidden><label class="drop">${icon4("upload")}<input type="file" id="cw-doc" accept=".epub,.txt,.md"><strong>Add an EPUB or text file</strong><span>Or write below</span></label>
        <label class="lbl" for="cw-text" style="margin-top:12px">Or write it here</label><textarea class="field" id="cw-text" rows="10" style="font-family:var(--f-book, Georgia);font-size:15px" placeholder="# Chapter one&#10;&#10;Start your story\u2026 Lines starting with # become chapter titles."></textarea></div>`}
    <p class="status" id="cw-s"></p></form>`,
    actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="cw">${item ? "Save" : "Publish to my shelf"}</button>`
  });
  const root = m.root;
  let kind2 = "comic";
  const licHelp = () => $5("#cw-lic-h", root).textContent = LICENSES2[$5("#cw-lic", root).value][1];
  $5("#cw-lic", root).onchange = licHelp;
  licHelp();
  $5("#cw-kind", root)?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-k]");
    if (!b) return;
    kind2 = b.dataset.k;
    $$5("#cw-kind button", root).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $5("#cw-comic", root).hidden = kind2 !== "comic";
    $5("#cw-writing", root).hidden = kind2 !== "writing";
  });
  $5("#cw-files", root)?.addEventListener("change", (e) => $5("#cw-n", root).textContent = `${plural2(e.target.files.length, "file")} ready.`);
  $5("#cw", root).onsubmit = async (e) => {
    e.preventDefault();
    const st = $5("#cw-s", root);
    const work = { creator: $5("#cw-creator", root).value.trim(), license: $5("#cw-lic", root).value, created: item?.work?.created || Math.floor(Date.now() / 1e3) };
    const title = $5("#cw-title", root).value.trim(), description = $5("#cw-desc", root).value.trim();
    try {
      localStorage.setItem("kitsune.creatorName", work.creator);
    } catch {
    }
    try {
      if (item) {
        Object.assign(item, { title, description, work });
        await saveItem4(item);
        m.close();
        toast5("Saved.");
        return render4(view);
      }
      const { importFiles } = await import("../importers.js");
      let made;
      if (kind2 === "comic") {
        const files = [...$5("#cw-files", root).files || []];
        if (!files.length) throw new Error("Add your pages first.");
        st.textContent = "Adding pages\u2026";
        const { items, errors } = await importFiles(files, { title, series: title });
        if (!items.length) throw new Error(errors.join(" ") || "Those files couldn't be read.");
        made = items[0];
        if (items.length > 1) toast5(`Only the first file was used. Add each volume as its own work.`);
        const d = $5("#cw-dir", root).value;
        made.dir = d === "ltr" ? "ltr" : d;
      } else {
        const doc = $5("#cw-doc", root).files[0], text = $5("#cw-text", root).value.trim();
        if (doc) {
          const { items } = await importFiles([doc], { title });
          made = items[0];
          if (!made) throw new Error("That file couldn't be read.");
        } else if (text) made = await saveItem4({ id: uid5("v-"), type: "book", title, author: work.creator, source: { kind: "text", text }, origin: "Your writing", tags: [], status: "unread", rating: 0, added: Math.floor(Date.now() / 1e3) });
        else throw new Error("Add a file or write something first.");
      }
      Object.assign(made, { title, description, author: work.creator, series: made.type === "manga" ? title : made.series, work, origin: "Your work", tags: [.../* @__PURE__ */ new Set([...made.tags || [], "my works"])] });
      await saveItem4(made);
      m.close();
      toast5(`Published \u201C${title}\u201D to your shelf.`, { action: "Share", onAction: () => shareWork2(made) });
      render4(view);
    } catch (err) {
      st.className = "status err";
      st.textContent = err.message;
    }
  };
}
var xmlEsc2 = (s) => String(s ?? "").replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c]);
var safeName2 = (s) => String(s).replace(/[^\w\s.-]/g, "").trim().slice(0, 60) || "work";
async function packComic2(item) {
  const JSZip = await getJSZip3();
  const zip = new JSZip();
  const w = item.work;
  zip.file("ComicInfo.xml", `<?xml version="1.0" encoding="utf-8"?>
<ComicInfo xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <Title>${xmlEsc2(item.title)}</Title><Series>${xmlEsc2(item.series || item.title)}</Series><Writer>${xmlEsc2(w.creator)}</Writer><Penciller>${xmlEsc2(w.creator)}</Penciller>
  <Summary>${xmlEsc2(item.description || "")}</Summary><Notes>License: ${xmlEsc2(licenseLine2(w))}. Shared with Kitsune.</Notes>
  <Year>${new Date(w.created * 1e3).getFullYear()}</Year><PageCount>${item.pages}</PageCount>${item.dir === "rtl" ? "<Manga>YesAndRightToLeft</Manga>" : ""}
</ComicInfo>`);
  for (let i = 0; i < item.pages; i++) {
    const src = await pageSrc2(item, i);
    const blob = await (await fetch(src)).blob();
    const ext = (blob.type.split("/")[1] || "jpg").replace("jpeg", "jpg").replace("svg+xml", "svg");
    zip.file(`${String(i + 1).padStart(4, "0")}.${ext}`, blob);
  }
  return new File([await zip.generateAsync({ type: "blob", mimeType: "application/vnd.comicbook+zip" })], `${safeName2(item.title)}.cbz`, { type: "application/vnd.comicbook+zip" });
}
async function packText2(item) {
  const JSZip = await getJSZip3();
  const zip = new JSZip();
  const w = item.work, idv = "urn:uuid:" + (crypto.randomUUID?.() || uid5());
  const parts = item.source.text.split(/^#\s+/m).filter((s) => s.trim());
  const chapters = (item.source.text.trim().startsWith("#") ? parts : [item.source.text]).map((p, i) => {
    const [first, ...rest] = p.split("\n");
    const hasTitle = item.source.text.trim().startsWith("#");
    const title = hasTitle ? first.trim() : `Part ${i + 1}`;
    const body = (hasTitle ? rest.join("\n") : p).split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean).map((x) => `<p>${xmlEsc2(x).replace(/\n/g, "<br/>")}</p>`).join("\n");
    return { title, body };
  });
  zip.file("mimetype", "application/epub+zip", { compression: "STORE" });
  zip.file("META-INF/container.xml", `<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`);
  const page = (t, b) => `<?xml version="1.0" encoding="utf-8"?><!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>${xmlEsc2(t)}</title></head><body>${b}</body></html>`;
  zip.file("OEBPS/title.xhtml", page(item.title, `<h1>${xmlEsc2(item.title)}</h1><p>by ${xmlEsc2(w.creator)}</p>${item.description ? `<p>${xmlEsc2(item.description)}</p>` : ""}<p><small>${xmlEsc2(licenseLine2(w))}</small></p>`));
  chapters.forEach((c, i) => zip.file(`OEBPS/ch${i + 1}.xhtml`, page(c.title, `<h2>${xmlEsc2(c.title)}</h2>
${c.body}`)));
  zip.file("OEBPS/nav.xhtml", page("Contents", `<nav epub:type="toc"><ol>${chapters.map((c, i) => `<li><a href="ch${i + 1}.xhtml">${xmlEsc2(c.title)}</a></li>`).join("")}</ol></nav>`));
  zip.file("OEBPS/content.opf", `<?xml version="1.0" encoding="utf-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="id">${idv}</dc:identifier><dc:title>${xmlEsc2(item.title)}</dc:title><dc:creator>${xmlEsc2(w.creator)}</dc:creator><dc:language>en</dc:language>
    <dc:description>${xmlEsc2(item.description || "")}</dc:description><dc:rights>${xmlEsc2(licenseLine2(w))}</dc:rights><meta property="dcterms:modified">${(/* @__PURE__ */ new Date()).toISOString().replace(/\.\d+Z$/, "Z")}</meta></metadata>
    <manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="title" href="title.xhtml" media-type="application/xhtml+xml"/>${chapters.map((_, i) => `<item id="c${i + 1}" href="ch${i + 1}.xhtml" media-type="application/xhtml+xml"/>`).join("")}</manifest>
    <spine><itemref idref="title"/>${chapters.map((_, i) => `<itemref idref="c${i + 1}"/>`).join("")}</spine></package>`);
  return new File([await zip.generateAsync({ type: "blob", mimeType: "application/epub+zip" })], `${safeName2(item.title)}.epub`, { type: "application/epub+zip" });
}
async function shareWork2(item) {
  if (!item) return;
  toast5("Packaging your work\u2026");
  let file;
  try {
    const s = item.source || {};
    if (item.type === "manga") file = await packComic2(item);
    else if (s.kind === "text") file = await packText2(item);
    else if (s.blob) file = new File([s.blob], `${safeName2(item.title)}.${s.kind === "epub" ? "epub" : "pdf"}`, { type: s.blob.type });
    else throw new Error("This work can't be packaged.");
  } catch (e) {
    return toast5(e.message || "Packaging failed.");
  }
  const credit = `\u201C${item.title}\u201D by ${item.work.creator}. ${licenseLine2(item.work)}.`;
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: item.title, text: credit });
      return;
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
  toast5(`Saved ${file.name}. Send it to anyone; Kitsune shows your credit when they open it.`, { ms: 7e3 });
}
var openCreatorPowerSuite2 = openCreatorPowerSuite;
async function render4(view, routeName, params) {
  if (routeName === "panels" || routeName === "manga-studio") return render(view, routeName, params);
  if (routeName === "layout") return render3(view, routeName, params);
  return __createRender(view, routeName, params);
}
async function renderTool(id, view, routeName, params) {
  if (id === "panels") return render(view, routeName, params);
  if (id === "layout") return render3(view, routeName, params);
  return __createRender(view, routeName, params);
}
export {
  LICENSES2 as LICENSES,
  licenseLine2 as licenseLine,
  openCreatorPowerSuite2 as openCreatorPowerSuite,
  packComic2 as packComic,
  packText2 as packText,
  render4 as render,
  renderTool,
  shareWork2 as shareWork
};
