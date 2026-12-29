// Book reader extras: go to a percentage (G), Quote Card Studio (Q), deep Book Facts & Analytics (W),
// and Custom CSS & Granular Typography Lab.
import { $, esc, toast, modal } from "../util.js";

export function goToPercent() {
  const s = $("#b-scrub");
  if (!s) return;
  const cur = Math.round(+s.value / 10);
  const v = prompt("Go to what percent of the book? (0–100)", String(cur));
  if (v == null || v === "") return;
  const n = +String(v).replace("%", "").trim();
  if (!(n >= 0 && n <= 100)) return toast("Pick a number from 0 to 100.");
  s.value = String(Math.round(n * 10));
  s.dispatchEvent(new Event("input", { bubbles: true }));
  s.dispatchEvent(new Event("change", { bubbles: true }));
}

function wrap(g, text, w) {
  const out = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    if (!word) continue;
    const t = line ? line + " " + word : word;
    if (g.measureText(t).width > w && line) {
      out.push(line);
      line = word;
    } else line = t;
  }
  if (line) out.push(line);
  return out;
}

const QC_THEMES = {
  Night: ["#14152a", "#1f2240", "#f4efe4", "#e3b04b"],
  Paper: ["#f6efe0", "#ede0c7", "#2b241a", "#a8562a"],
  Ember: ["#3a1712", "#220c09", "#fff1e0", "#ffcf6b"],
  Sea: ["#10323a", "#092026", "#eaf7f4", "#7fd6c2"],
  Sakura: ["#2f1b28", "#472538", "#fff0f6", "#ff9ebb"],
  Forest: ["#12241c", "#0a1711", "#eaf4ec", "#86d9a3"],
  "Midnight Gold": ["#0e0e14", "#1b1926", "#f7f3ea", "#d8b45c"],
  Obsidian: ["#09090b", "#18181b", "#fafafa", "#e0702f"],
};

const QC_SIZES = {
  "1:1": { w: 1080, h: 1080, label: "Square" },
  "9:16": { w: 1080, h: 1920, label: "Story" },
  "16:9": { w: 1280, h: 720, label: "Wide" },
  "4:3": { w: 1200, h: 900, label: "Card" },
};

const QC_FONTS = {
  Serif: { css: 'Georgia, "Times New Roman", serif', style: "" },
  Italic: { css: 'Georgia, "Times New Roman", serif', style: "italic " },
  Sans: { css: "system-ui, -apple-system, sans-serif", style: "" },
  Mono: { css: 'ui-monospace, "SF Mono", Menlo, monospace', style: "" },
};

export function quoteCard(item, extra = {}) {
  const rawSel = getSelection()?.toString().replace(/\s+/g, " ").trim() || "";
  if (!rawSel && !extra.quote) return toast("Select a line first, then press Q.");
  let quoteText = (extra.quote || rawSel).slice(0, 600);
  let theme = "Night";
  let ratio = "1:1";
  let fontKey = "Serif";
  let align = "left";
  let borderOn = true;
  let showPct = Number.isFinite(extra.pct) || !!$("#b-scrub");
  let showMark = true;
  let blob = null;
  let url = "";

  const pctNow = Number.isFinite(extra.pct)
    ? extra.pct
    : Math.max(0, Math.min(100, Math.round((+($("#b-scrub")?.value || 0)) / 10)));
  const chapterLabel = extra.chapter || "";

  const m = modal({
    title: "Quote Card Studio",
    wide: true,
    body: `
      <div style="display:grid;grid-template-columns:minmax(220px,1.15fr) minmax(240px,1fr);gap:14px;align-items:start">
        <div style="display:grid;gap:8px;justify-items:center">
          <img id="qc-i" alt="Your quote as a picture" style="width:100%;max-height:46vh;object-fit:contain;border-radius:10px;border:1px solid rgba(127,127,160,.25);background:#111">
          <small class="muted" id="qc-dims">1080 × 1080 px</small>
        </div>
        <div class="form" style="display:grid;gap:10px">
          <div>
            <label class="lbl" for="qc-txt" style="display:flex;justify-content:space-between"><span>Quote text</span><span class="muted" id="qc-cc">${quoteText.length}/600</span></label>
            <textarea class="field" id="qc-txt" rows="4" maxlength="600" style="width:100%;resize:vertical">${esc(quoteText)}</textarea>
          </div>
          <div>
            <span class="lbl">Theme</span>
            <div class="chips" id="qc-t">${Object.keys(QC_THEMES).map((k) => {
              const [bg, , , ac] = QC_THEMES[k];
              return `<button class="chip" type="button" data-k="${esc(k)}" aria-pressed="${k === theme}" style="display:inline-flex;align-items:center;gap:5px"><i style="width:10px;height:10px;border-radius:99px;background:${bg};box-shadow:0 0 0 1.5px ${ac}"></i>${esc(k)}</button>`;
            }).join("")}</div>
          </div>
          <div>
            <span class="lbl">Format</span>
            <div class="chips" id="qc-r">${Object.entries(QC_SIZES).map(([k, v]) => `<button class="chip" type="button" data-r="${k}" aria-pressed="${k === ratio}">${v.label} (${k})</button>`).join("")}</div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <div style="flex:1;min-width:130px">
              <span class="lbl">Typeface</span>
              <div class="chips" id="qc-f">${Object.keys(QC_FONTS).map((k) => `<button class="chip" type="button" data-f="${k}" aria-pressed="${k === fontKey}">${k}</button>`).join("")}</div>
            </div>
            <div>
              <span class="lbl">Align</span>
              <div class="chips" id="qc-a">
                <button class="chip" type="button" data-a="left" aria-pressed="true">Left</button>
                <button class="chip" type="button" data-a="center" aria-pressed="false">Center</button>
              </div>
            </div>
          </div>
          <div class="chips">
            <label class="chip" style="cursor:pointer"><input type="checkbox" id="qc-bdr" checked style="margin-right:5px">Frame</label>
            <label class="chip" style="cursor:pointer"><input type="checkbox" id="qc-pct" ${showPct ? "checked" : ""} style="margin-right:5px">Show %</label>
            <label class="chip" style="cursor:pointer"><input type="checkbox" id="qc-mk" checked style="margin-right:5px">Watermark</label>
          </div>
        </div>
      </div>`,
    actions: `<button class="btn" type="button" id="qc-cite">Copy text + citation</button><button class="btn" type="button" id="qc-c">Copy image</button><button class="btn btn-accent" type="button" id="qc-s">Save PNG</button>`,
    onClose: () => url && URL.revokeObjectURL(url),
  });

  const draw = async () => {
    const [bg1, bg2, ink, ac] = QC_THEMES[theme];
    const dim = QC_SIZES[ratio];
    const fnt = QC_FONTS[fontKey];
    const c = document.createElement("canvas");
    c.width = dim.w;
    c.height = dim.h;
    const g = c.getContext("2d");

    // Soft radial/linear gradient background
    const grad = g.createLinearGradient(0, 0, dim.w, dim.h);
    grad.addColorStop(0, bg1);
    grad.addColorStop(1, bg2);
    g.fillStyle = grad;
    g.fillRect(0, 0, dim.w, dim.h);

    const glow = g.createRadialGradient(dim.w * 0.22, dim.h * 0.18, 20, dim.w * 0.22, dim.h * 0.18, Math.max(dim.w, dim.h) * 0.72);
    glow.addColorStop(0, ac + "1c");
    glow.addColorStop(1, "transparent");
    g.fillStyle = glow;
    g.fillRect(0, 0, dim.w, dim.h);

    const pad = Math.round(Math.min(dim.w, dim.h) * 0.1);
    if (borderOn) {
      g.strokeStyle = ac + "55";
      g.lineWidth = 3;
      g.strokeRect(Math.round(pad * 0.45), Math.round(pad * 0.45), dim.w - Math.round(pad * 0.9), dim.h - Math.round(pad * 0.9));
    }

    const text = (quoteText.trim() || "Select a favorite line.").slice(0, 600);
    const maxW = dim.w - pad * 2;
    const footH = Math.round(Math.min(dim.w, dim.h) * 0.16);
    const maxH = dim.h - pad * 2 - footH - 40;
    let size = Math.round(Math.min(dim.w, dim.h) * 0.056);
    let lines = [];
    do {
      g.font = `${fnt.style}${size}px ${fnt.css}`;
      lines = wrap(g, text, maxW);
      size -= 2;
    } while (lines.length * size * 1.44 > maxH && size > 22);
    size += 2;
    const lh = size * 1.44;
    const blockH = lines.length * lh;
    let y = pad + (dim.h - pad * 2 - footH - blockH) / 2 + size * 0.7;

    // Opening quotation mark
    g.fillStyle = ac;
    g.globalAlpha = 0.85;
    g.font = `${Math.round(size * 2.4)}px Georgia, serif`;
    g.textAlign = align === "center" ? "center" : "left";
    g.fillText("“", align === "center" ? dim.w / 2 : pad - 10, Math.max(pad + size * 0.9, y - size * 0.95));
    g.globalAlpha = 1;

    // Main quote text
    g.fillStyle = ink;
    g.font = `${fnt.style}${size}px ${fnt.css}`;
    const tx = align === "center" ? dim.w / 2 : pad;
    for (const l of lines) {
      g.fillText(l, tx, y);
      y += lh;
    }

    // Accent bar & metadata footer
    const fy = dim.h - pad - Math.round(footH * 0.42);
    g.fillStyle = ac;
    const barW = 72;
    g.fillRect(align === "center" ? dim.w / 2 - barW / 2 : pad, fy - 42, barW, 4);

    g.fillStyle = ink;
    const tSize = Math.max(22, Math.round(Math.min(dim.w, dim.h) * 0.028));
    g.font = `600 ${tSize}px system-ui, -apple-system, sans-serif`;
    g.fillText(String(item.title || "").slice(0, 56), tx, fy);

    const subBits = [item.author || "", chapterLabel, showPct ? `${pctNow}%` : ""].filter(Boolean);
    if (subBits.length) {
      g.globalAlpha = 0.72;
      g.font = `${Math.max(18, Math.round(tSize * 0.82))}px system-ui, -apple-system, sans-serif`;
      g.fillText(subBits.join(" · ").slice(0, 74), tx, fy + Math.round(tSize * 1.25));
      g.globalAlpha = 1;
    }

    if (showMark) {
      g.textAlign = "right";
      g.globalAlpha = 0.45;
      g.font = `600 ${Math.max(16, Math.round(tSize * 0.7))}px system-ui, sans-serif`;
      g.fillText("KITSUNE", dim.w - pad, fy + Math.round(tSize * 1.25));
      g.globalAlpha = 1;
    }

    $("#qc-dims", m.root).textContent = `${dim.w} × ${dim.h} px`;
    blob = await new Promise((ok) => c.toBlob(ok, "image/png"));
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(blob);
    $("#qc-i", m.root).src = url;
  };

  $("#qc-txt", m.root).oninput = (e) => {
    quoteText = e.target.value;
    $("#qc-cc", m.root).textContent = `${quoteText.length}/600`;
    draw();
  };
  const wireChips = (sel, key, fn) => {
    $(sel, m.root).onclick = (e) => {
      const b = e.target.closest(`[data-${key}]`);
      if (!b) return;
      [...b.parentNode.children].forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      fn(b.dataset[key]);
      draw();
    };
  };
  wireChips("#qc-t", "k", (v) => (theme = v));
  wireChips("#qc-r", "r", (v) => (ratio = v));
  wireChips("#qc-f", "f", (v) => (fontKey = v));
  wireChips("#qc-a", "a", (v) => (align = v));
  $("#qc-bdr", m.root).onchange = (e) => { borderOn = e.target.checked; draw(); };
  $("#qc-pct", m.root).onchange = (e) => { showPct = e.target.checked; draw(); };
  $("#qc-mk", m.root).onchange = (e) => { showMark = e.target.checked; draw(); };

  $("#qc-s", m.root).onclick = () => {
    const a = document.createElement("a");
    a.href = url;
    a.download = `${String(item.title || "quote").replace(/[^\w\s-]/g, "").trim().slice(0, 40)} quote.png`;
    a.click();
    toast("Saved quote card PNG.");
  };
  $("#qc-c", m.root).onclick = async () => {
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      toast("Image copied to clipboard.");
    } catch {
      toast("Couldn't copy image here. Save it instead.");
    }
  };
  $("#qc-cite", m.root).onclick = async () => {
    const cite = `“${quoteText.trim()}”\n— ${item.title || "Untitled"}${item.author ? `, ${item.author}` : ""}${showPct ? ` (${pctNow}%)` : ""}`;
    try {
      await navigator.clipboard.writeText(cite);
      toast("Copied quote with citation.");
    } catch {
      toast("Couldn't copy text.");
    }
  };
  draw();
}

const STOP = new Set(
  "the and to of a in that it is was he she his her i you for on with as at by be had not but they this from or have an are were which we my me him them so all there would their what if when out up one been who do no said will could then into more than very about some can your its did just like over only other our now these little down before after chapter part book page".split(" ")
);

function readingEaseLabel(score) {
  if (score >= 90) return "Very easy";
  if (score >= 80) return "Easy";
  if (score >= 70) return "Fairly easy";
  if (score >= 60) return "Standard";
  if (score >= 50) return "Fairly complex";
  if (score >= 30) return "Difficult";
  return "Academic";
}

export function bookFacts(item, blocks, ctx = {}) {
  if (!blocks?.length) return toast("This book's text hasn't loaded yet.");
  const text = blocks.map((b) => b.textContent).join("\n");
  const words = text.match(/[\p{L}\p{N}’'-]+/gu) || [];
  if (!words.length) return toast("This book's text hasn't loaded yet.");

  const sent = text.split(/[.!?…]+[\s”"]+/).filter((s) => s.trim().length > 2);
  const syll = (w) => Math.max(1, (w.toLowerCase().replace(/e$/, "").match(/[aeiouy]+/g) || []).length);
  const sample = words.slice(0, 40000);
  const avgSyll = sample.reduce((a, w) => a + syll(w), 0) / sample.length;
  const avgLen = sample.reduce((a, w) => a + w.length, 0) / sample.length;
  const wps = words.length / Math.max(1, sent.length);
  const grade = Math.max(1, Math.min(18, 0.39 * wps + 11.8 * avgSyll - 15.59));
  const ease = Math.max(0, Math.min(100, Math.round(206.835 - 1.015 * wps - 84.6 * avgSyll)));
  const uniqSample = new Set(sample.map((w) => w.toLowerCase())).size;
  const ttr = Math.round((uniqSample / Math.max(1, sample.length)) * 100);
  const uniq = new Set(words.map((w) => w.toLowerCase())).size;

  // Dialogue %
  const dlgMatches = text.match(/[“"][^”"\n]{2,}[”"]/g) || [];
  const dlgWords = dlgMatches.join(" ").split(/\s+/).filter(Boolean).length;
  const dlgPct = Math.min(100, Math.round((dlgWords / Math.max(1, words.length)) * 100));

  // Frequency tables
  const f = {};
  for (const w of words) {
    const k = w.toLowerCase();
    if (k.length > 2 && !STOP.has(k)) f[k] = (f[k] || 0) + 1;
  }
  const top = Object.entries(f).sort((a, b) => b[1] - a[1]).slice(0, 18);

  const names = {};
  for (const m of text.matchAll(/[a-z,;] ([A-Z][a-z]{2,})/g)) names[m[1]] = (names[m[1]] || 0) + 1;
  const who = Object.entries(names)
    .filter(([k]) => !STOP.has(k.toLowerCase()))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
  const maxName = who[0]?.[1] || 1;

  // Chapter breakdown if toc provided
  const toc = (ctx.toc?.() || []).filter((x) => Number.isFinite(x.p)).sort((a, b) => a.p - b.p);
  const cum = ctx.cum?.() || [];
  const totalCum = ctx.total?.() || words.length;
  const chStats = toc.map((t, k) => {
    const end = toc[k + 1]?.p ?? blocks.length;
    const cw = Math.max(0, (toc[k + 1] ? cum[end] || totalCum : totalCum) - (cum[t.p] || 0));
    return { label: t.label || `Chapter ${k + 1}`, p: t.p, words: cw };
  }).filter((c) => c.words > 0);
  const maxChWords = Math.max(1, ...chStats.map((c) => c.words));

  const pages = Math.max(1, Math.round(words.length / 250));
  const pctNow = Math.max(0, Math.min(100, Math.round((+($("#b-scrub")?.value || 0)) / 10)));
  const remWords = Math.round(words.length * (1 - pctNow / 100));
  const fmtMins = (mn) => (mn < 60 ? `${Math.max(1, Math.round(mn))} min` : `${(mn / 60).toFixed(1)} hrs`);
  const stat = (k, v, sub = "") => `<div style="border:1px solid rgba(127,127,160,.28);border-radius:10px;padding:10px"><div class="muted" style="font-size:11.5px">${k}</div><b style="font-size:18px;display:block;margin-top:2px">${v}</b>${sub ? `<small class="muted" style="font-size:11px">${sub}</small>` : ""}</div>`;

  const m = modal({
    title: "About this book · Analytics",
    wide: true,
    body: `<p class="muted" style="margin-top:0">${esc(item.title)}${item.author ? ` · ${esc(item.author)}` : ""}</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px">
        ${stat("Words", words.length.toLocaleString(), `~${pages.toLocaleString()} paperback pages`)}
        ${stat("Unique words", uniq.toLocaleString(), `${ttr}% lexical diversity`)}
        ${stat("Reading time", fmtMins(words.length / 230), "at 230 WPM")}
        ${stat("Read aloud", `${(words.length / 155 / 60).toFixed(1)} hrs`, "at 155 WPM")}
        ${stat("Reading level", `Grade ${Math.round(grade)}`, `${readingEaseLabel(ease)} (${ease})`)}
        ${stat("Sentence rhythm", `${wps.toFixed(1)} w/s`, `${avgLen.toFixed(1)} chars/word`)}
      </div>
      <div style="margin-top:12px;padding:12px;border:1px solid rgba(127,127,160,.28);border-radius:10px">
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px">
          <strong>Dialogue vs. Narration</strong>
          <span class="muted">${dlgPct}% dialogue · ${100 - dlgPct}% narration</span>
        </div>
        <div style="height:9px;border-radius:999px;overflow:hidden;display:flex;background:rgba(127,127,160,.18)">
          <div style="width:${dlgPct}%;background:var(--accent,#e0702f)"></div>
          <div style="flex:1;background:#38bdf8"></div>
        </div>
      </div>
      <div style="margin-top:12px;padding:12px;border:1px solid rgba(127,127,160,.28);border-radius:10px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
          <strong>Pace &amp; finish estimator</strong>
          <span class="muted" id="bf-rem" style="font-size:13px">${pctNow}% read · ${fmtMins(remWords / 230)} left @ 230 WPM</span>
        </div>
        <div style="display:flex;align-items:center;gap:10px;margin-top:8px;flex-wrap:wrap">
          <div class="chips" id="bf-wpm">${[150, 230, 320, 450].map((w) => `<button class="chip" type="button" data-wpm="${w}" aria-pressed="${w === 230}">${w}</button>`).join("")}</div>
          <input type="range" id="bf-slider" min="100" max="600" step="10" value="230" aria-label="Custom reading speed WPM" style="flex:1;min-width:120px">
        </div>
        <div class="muted" id="bf-days" style="font-size:12px;margin-top:6px"></div>
      </div>
      ${who.length ? `<div style="margin-top:14px"><h3 class="h3" style="margin-bottom:8px">Most-mentioned names</h3><div style="display:grid;gap:5px">${who.map(([k, n]) => `<button type="button" data-bf-name="${esc(k)}" style="all:unset;cursor:pointer;display:grid;grid-template-columns:110px 1fr 42px;gap:8px;align-items:center;font-size:13px"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(k)}</span><span style="height:7px;border-radius:99px;background:rgba(127,127,160,.18);overflow:hidden"><i style="display:block;height:100%;width:${Math.max(4, Math.round((n / maxName) * 100))}%;background:var(--accent,#e0702f)"></i></span><small class="muted" style="text-align:right">${n}</small></button>`).join("")}</div></div>` : ""}
      ${chStats.length ? `<div style="margin-top:14px"><h3 class="h3" style="margin-bottom:8px">Chapter lengths (${chStats.length})</h3><div style="max-height:170px;overflow:auto;display:grid;gap:4px">${chStats.map((c) => `<button type="button" data-bf-p="${c.p}" style="all:unset;cursor:pointer;display:grid;grid-template-columns:1fr 90px 58px;gap:8px;align-items:center;font-size:12.5px;padding:3px 4px;border-radius:6px"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.label)}</span><span style="height:6px;border-radius:99px;background:rgba(127,127,160,.18);overflow:hidden"><i style="display:block;height:100%;width:${Math.max(4, Math.round((c.words / maxChWords) * 100))}%;background:#38bdf8"></i></span><small class="muted" style="text-align:right">${fmtMins(c.words / 230)}</small></button>`).join("")}</div></div>` : ""}
      <h3 class="h3" style="margin-top:14px">Signature vocabulary</h3>
      <p style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 0">${top.map(([k, n]) => `<span class="pill">${esc(k)} <small class="muted">${n}</small></span>`).join("")}</p>`,
    actions: `<button class="btn" type="button" id="bf-json">Export JSON</button><button class="btn" type="button" id="bf-md">Export summary (.md)</button><button class="btn btn-accent" type="button" data-close>Close</button>`,
  });

  const updatePace = (wpm) => {
    const minsLeft = remWords / Math.max(60, wpm);
    $("#bf-rem", m.root).textContent = `${pctNow}% read · ${fmtMins(minsLeft)} left @ ${wpm} WPM`;
    const d15 = Math.max(1, Math.ceil(minsLeft / 15));
    const d30 = Math.max(1, Math.ceil(minsLeft / 30));
    const d60 = Math.max(1, Math.ceil(minsLeft / 60));
    $("#bf-days", m.root).textContent = `At this pace: ${d15}d @ 15m/day · ${d30}d @ 30m/day · ${d60}d @ 1hr/day`;
  };
  updatePace(230);

  $("#bf-wpm", m.root).onclick = (e) => {
    const b = e.target.closest("[data-wpm]");
    if (!b) return;
    const wpm = Number(b.dataset.wpm) || 230;
    $("#bf-slider", m.root).value = String(wpm);
    [...b.parentNode.children].forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    updatePace(wpm);
  };
  $("#bf-slider", m.root).oninput = (e) => {
    const wpm = Number(e.target.value) || 230;
    [...$("#bf-wpm", m.root).children].forEach((x) => x.setAttribute("aria-pressed", String(Number(x.dataset.wpm) === wpm)));
    updatePace(wpm);
  };
  m.root.addEventListener("click", (e) => {
    const nm = e.target.closest("[data-bf-name]");
    if (nm) {
      if (ctx.onSearch) { m.close(); ctx.onSearch(nm.dataset.bfName); }
      else navigator.clipboard?.writeText(nm.dataset.bfName).then(() => toast(`Copied “${nm.dataset.bfName}”.`), () => {});
      return;
    }
    const ch = e.target.closest("[data-bf-p]");
    if (ch && ctx.goTo) {
      m.close();
      ctx.goTo(Number(ch.dataset.bfP));
    }
  });

  const payload = {
    title: item.title || "Untitled",
    author: item.author || "",
    words: words.length,
    pages,
    uniqueWords: uniq,
    lexicalDiversityPct: ttr,
    dialoguePct: dlgPct,
    wordsPerSentence: +wps.toFixed(1),
    readingGrade: Math.round(grade),
    fleschEase: ease,
    progressPct: pctNow,
    topNames: who.map(([name, count]) => ({ name, count })),
    topWords: top.map(([word, count]) => ({ word, count })),
    chapters: chStats,
  };
  const download = (content, mime, ext) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = `${String(item.title || "book").replace(/[^\w\s-]/g, "").trim().slice(0, 40)}-analytics.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  };
  $("#bf-json", m.root).onclick = () => {
    download(JSON.stringify(payload, null, 2), "application/json;charset=utf-8", "json");
    toast("Exported book analytics JSON.");
  };
  $("#bf-md", m.root).onclick = () => {
    const md = `# ${payload.title}\n${payload.author ? `by ${payload.author}\n` : ""}\n- Words: ${payload.words.toLocaleString()} (~${pages} pages)\n- Unique words: ${payload.uniqueWords.toLocaleString()} (${ttr}% TTR)\n- Reading level: Grade ${payload.readingGrade} (${readingEaseLabel(ease)}, ease ${ease})\n- Dialogue share: ${dlgPct}%\n- Progress: ${pctNow}%\n\n## Top Names\n${who.map(([k, n]) => `- ${k} (${n})`).join("\n") || "- None detected"}\n\n## Top Words\n${top.map(([k, n]) => `- ${k} (${n})`).join("\n")}\n`;
    download(md, "text/markdown;charset=utf-8", "md");
    toast("Exported book summary.");
  };
}

// ---------- Custom Reader CSS & Granular Typography Lab ----------
const CSS_KEY = "kitsune.bookCustomCss";
const TYPO_KEY = "kitsune.bookTypo";
const CSS_PRESETS = {
  "Novel Classic": `#b-text p { text-indent: 1.5em; margin-bottom: 0.35em; text-align: justify; hyphens: auto; }`,
  "Wide Margins": `#b-text { padding-inline: clamp(24px, 10vw, 120px) !important; }`,
  "E-Ink High Contrast": `#b-text { color: #000 !important; background: #fff !important; font-weight: 500; }`,
  "Dyslexia-Friendly": `#b-text p { letter-spacing: 0.04em; word-spacing: 0.14em; line-height: 1.85 !important; text-align: left !important; }`,
  "Drop Caps": `#b-text > p:first-of-type::first-letter { float: left; font-size: 3.3em; line-height: 0.85; padding: 0.05em 0.14em 0 0; font-weight: 700; color: var(--bk-accent, #e0702f); }`,
  "Soft Sepia Indent": `#b-text p { text-indent: 1.8em; margin-bottom: 0.5em; line-height: 1.72; }`,
  "Narrow Focus Column": `#b-text { max-width: 34em !important; margin-inline: auto !important; }`,
  "Academic Marginalia": `#b-text p { line-height: 1.68; font-size: 0.96em; } #b-text blockquote { border-left: 3px solid var(--bk-accent, #e0702f); padding-left: 1em; opacity: 0.9; }`,
};

export function applyCustomCss() {
  let css = "";
  let typo = {};
  try { css = localStorage.getItem(CSS_KEY) || ""; } catch {}
  try { typo = JSON.parse(localStorage.getItem(TYPO_KEY) || "{}"); } catch {}
  const rules = [];
  if (Number(typo.letterSpacing) > 0) rules.push(`letter-spacing: ${Number(typo.letterSpacing)}em`);
  if (Number(typo.wordSpacing) > 0) rules.push(`word-spacing: ${Number(typo.wordSpacing)}em`);
  if (Number(typo.lineHeight) > 0) rules.push(`line-height: ${Number(typo.lineHeight)} !important`);
  if (Number(typo.paraSpacing) >= 0 && typo.paraSpacing !== "" && typo.paraSpacing != null) rules.push(`margin-bottom: ${Number(typo.paraSpacing)}em`);
  if (Number(typo.textIndent) >= 0 && typo.textIndent !== "" && typo.textIndent != null) rules.push(`text-indent: ${Number(typo.textIndent)}em`);
  if (typo.textAlign === "left" || typo.textAlign === "justify") rules.push(`text-align: ${typo.textAlign}`);
  if (typo.hyphens) rules.push(`hyphens: auto; -webkit-hyphens: auto`);
  const typoBlock = rules.length ? `#b-text p { ${rules.join("; ")}; }\n` : "";
  const widthBlock = Number(typo.maxWidth) > 0 ? `#b-text { max-width: ${Number(typo.maxWidth)}em !important; margin-inline: auto; }\n` : "";
  const dropBlock = typo.dropCap ? `#b-text > p:first-of-type::first-letter { float: left; font-size: 3.1em; line-height: 0.85; padding: 0.06em 0.14em 0 0; font-weight: 700; color: var(--bk-accent, #e0702f); }\n` : "";
  let el = document.getElementById("bk-custom-css");
  if (!el) {
    el = document.createElement("style");
    el.id = "bk-custom-css";
    document.head.appendChild(el);
  }
  el.textContent = `${typoBlock}${widthBlock}${dropBlock}${css}`;
}

export function openCustomCss() {
  let css = "";
  let typo = {};
  try { css = localStorage.getItem(CSS_KEY) || ""; } catch {}
  try { typo = JSON.parse(localStorage.getItem(TYPO_KEY) || "{}"); } catch {}
  const m = modal({
    title: "Custom CSS & Typography Lab",
    wide: true,
    body: `<div class="form">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px">
        <label class="lbl">Letter spacing <span class="mono" id="ct-ls-v">${typo.letterSpacing ?? 0}em</span>
          <input type="range" id="ct-ls" min="0" max="0.12" step="0.005" value="${typo.letterSpacing ?? 0}" style="width:100%"></label>
        <label class="lbl">Word spacing <span class="mono" id="ct-ws-v">${typo.wordSpacing ?? 0}em</span>
          <input type="range" id="ct-ws" min="0" max="0.35" step="0.01" value="${typo.wordSpacing ?? 0}" style="width:100%"></label>
        <label class="lbl">Line height <span class="mono" id="ct-lh-v">${typo.lineHeight ? typo.lineHeight : "auto"}</span>
          <input type="range" id="ct-lh" min="0" max="2.4" step="0.05" value="${typo.lineHeight ?? 0}" style="width:100%"></label>
        <label class="lbl">Paragraph gap <span class="mono" id="ct-ps-v">${typo.paraSpacing ?? 0.9}em</span>
          <input type="range" id="ct-ps" min="0" max="2.4" step="0.1" value="${typo.paraSpacing ?? 0.9}" style="width:100%"></label>
        <label class="lbl">First-line indent <span class="mono" id="ct-ti-v">${typo.textIndent ?? 0}em</span>
          <input type="range" id="ct-ti" min="0" max="3" step="0.25" value="${typo.textIndent ?? 0}" style="width:100%"></label>
        <label class="lbl">Max column width <span class="mono" id="ct-mw-v">${typo.maxWidth ? typo.maxWidth + "em" : "auto"}</span>
          <input type="range" id="ct-mw" min="0" max="60" step="2" value="${typo.maxWidth ?? 0}" style="width:100%"></label>
      </div>
      <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center">
        <div>
          <span class="lbl">Text alignment</span>
          <div class="chips" id="ct-align">
            <button type="button" class="chip" data-al="" aria-pressed="${!typo.textAlign}">Default</button>
            <button type="button" class="chip" data-al="left" aria-pressed="${typo.textAlign === "left"}">Left</button>
            <button type="button" class="chip" data-al="justify" aria-pressed="${typo.textAlign === "justify"}">Justified</button>
          </div>
        </div>
        <div class="chips" style="margin-top:16px">
          <label class="chip" style="cursor:pointer"><input type="checkbox" id="ct-hyp" ${typo.hyphens ? "checked" : ""} style="margin-right:5px">Hyphenation</label>
          <label class="chip" style="cursor:pointer"><input type="checkbox" id="ct-dc" ${typo.dropCap ? "checked" : ""} style="margin-right:5px">Drop cap</label>
        </div>
      </div>
      <div>
        <span class="lbl">One-click style presets</span>
        <div class="chips" id="ct-presets">${Object.keys(CSS_PRESETS).map((k) => `<button type="button" class="chip" data-preset="${esc(k)}">${esc(k)}</button>`).join("")}</div>
      </div>
      <div>
        <label class="lbl" for="ct-css" style="display:flex;justify-content:space-between"><span>Custom CSS (targets <code>#b-text</code>)</span><span class="muted" id="ct-cc">${css.length} chars</span></label>
        <textarea class="field mono" id="ct-css" rows="6" placeholder="#b-text p { ... }" style="font-size:12.5px">${esc(css)}</textarea>
      </div>
    </div>`,
    actions: `<button class="btn" type="button" id="ct-exp">Export JSON</button><button class="btn" type="button" id="ct-reset">Reset</button><button class="btn btn-accent" type="button" id="ct-save">Apply &amp; Save</button>`,
  });
  let textAlign = typo.textAlign || "";
  const sync = () => {
    const t = {
      letterSpacing: Number($("#ct-ls", m.root).value),
      wordSpacing: Number($("#ct-ws", m.root).value),
      lineHeight: Number($("#ct-lh", m.root).value),
      paraSpacing: Number($("#ct-ps", m.root).value),
      textIndent: Number($("#ct-ti", m.root).value),
      maxWidth: Number($("#ct-mw", m.root).value),
      hyphens: $("#ct-hyp", m.root).checked,
      dropCap: $("#ct-dc", m.root).checked,
      textAlign,
    };
    $("#ct-ls-v", m.root).textContent = `${t.letterSpacing}em`;
    $("#ct-ws-v", m.root).textContent = `${t.wordSpacing}em`;
    $("#ct-lh-v", m.root).textContent = t.lineHeight ? `${t.lineHeight}` : "auto";
    $("#ct-ps-v", m.root).textContent = `${t.paraSpacing}em`;
    $("#ct-ti-v", m.root).textContent = `${t.textIndent}em`;
    $("#ct-mw-v", m.root).textContent = t.maxWidth ? `${t.maxWidth}em` : "auto";
    const rawCss = $("#ct-css", m.root).value;
    $("#ct-cc", m.root).textContent = `${rawCss.length} chars`;
    try { localStorage.setItem(TYPO_KEY, JSON.stringify(t)); } catch {}
    try { localStorage.setItem(CSS_KEY, rawCss); } catch {}
    applyCustomCss();
  };
  ["ct-ls", "ct-ws", "ct-lh", "ct-ps", "ct-ti", "ct-mw"].forEach((id) => $("#" + id, m.root).addEventListener("input", sync));
  ["ct-hyp", "ct-dc"].forEach((id) => $("#" + id, m.root).addEventListener("change", sync));
  $("#ct-css", m.root).addEventListener("input", sync);
  $("#ct-align", m.root).addEventListener("click", (e) => {
    const b = e.target.closest("[data-al]");
    if (!b) return;
    textAlign = b.dataset.al;
    [...b.parentNode.children].forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    sync();
  });
  $("#ct-presets", m.root).addEventListener("click", (e) => {
    const b = e.target.closest("[data-preset]");
    if (!b) return;
    const snippet = CSS_PRESETS[b.dataset.preset];
    const ta = $("#ct-css", m.root);
    ta.value = ta.value.trim() ? `${ta.value.trim()}\n${snippet}` : snippet;
    sync();
    toast(`Added preset: ${b.dataset.preset}`);
  });
  $("#ct-exp", m.root).onclick = () => {
    sync();
    let typo = {}; try { typo = JSON.parse(localStorage.getItem(TYPO_KEY) || "{}") || {}; } catch {}
    const out = { typo, css: localStorage.getItem(CSS_KEY) || "" };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: "application/json" }));
    a.download = "kitsune-book-style.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    toast("Exported style preset.");
  };
  $("#ct-reset", m.root).onclick = () => {
    try { localStorage.removeItem(CSS_KEY); localStorage.removeItem(TYPO_KEY); } catch {}
    applyCustomCss();
    toast("Custom CSS & typography reset.");
    m.close();
  };
  $("#ct-save", m.root).onclick = () => { sync(); toast("Custom CSS applied."); m.close(); };
}
