// Share Hub: way better sharing for manga, comics, and writing.
// Supports: Interactive Single-File HTML5 Reader, Social Promo Card PNG (copy/download),
// Vertical Webtoon Strip PNG, High-Res PNG ZIP, CBZ/EPUB + Native Share Sheet, Print/PDF, and Shareable Credit/JSON.
import { $, esc, toast, modal, getJSZip, plural, downloadBlob } from "./util.js";
import { coverSrc, pageSrc } from "./store.js";
import { licenseLine, packComic, packText } from "./views/create.js";

const safeName = (s) => String(s || "work").replace(/[^\w\s.-]/g, "").trim().slice(0, 60) || "work";

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = reject;
    fr.readAsDataURL(blob);
  });
}

async function fetchPageDataUrls(item, onProgress) {
  const urls = [];
  const total = item.pages || 0;
  for (let i = 0; i < total; i++) {
    onProgress?.(i + 1, total);
    const src = await pageSrc(item, i);
    const blob = await (await fetch(src)).blob();
    urls.push(await blobToDataUrl(blob));
  }
  return urls;
}

// 1. Self-contained Interactive HTML5 Manga/Comic Reader
export async function exportInteractiveHtml(item, onProgress, openTab = false) {
  const w = item.work || { creator: item.author || "Creator", license: "arr" };
  const isManga = item.type === "manga";
  const pages = isManga ? await fetchPageDataUrls(item, onProgress) : [];
  const textBody = !isManga && item.source?.text ? item.source.text : "";
  const title = item.title || "Untitled";
  const creator = w.creator || item.author || "Unknown";
  const lic = licenseLine(w);
  const dir = item.dir === "ltr" ? "ltr" : "rtl";

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} — by ${esc(creator)}</title>
<style>
  :root{--bg:#0d0e14;--fg:#f4f4f8;--card:#171923;--accent:#ff6b4a;--muted:#9aa0b4}
  body.light{--bg:#f6f4ef;--fg:#18181f;--card:#ffffff;--accent:#d94826;--muted:#5b6070}
  *{box-sizing:border-box} body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.5 system-ui,-apple-system,sans-serif;min-height:100vh;display:flex;flex-direction:column}
  header{position:sticky;top:0;z-index:10;background:var(--card);border-bottom:1px solid rgba(128,128,128,.2);padding:10px 16px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}
  .meta strong{font-size:16px} .meta span{color:var(--muted);font-size:13px;margin-left:8px}
  .ctrls{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
  button{background:rgba(128,128,128,.16);color:var(--fg);border:1px solid rgba(128,128,128,.25);border-radius:8px;padding:6px 11px;font:600 13px system-ui;cursor:pointer}
  button:hover{border-color:var(--accent)} button.on{background:var(--accent);color:#fff;border-color:var(--accent)}
  main{flex:1;display:flex;flex-direction:column;align-items:center;padding:18px 12px 48px;gap:14px}
  .page-wrap{max-width:1160px;width:100%;display:flex;justify-content:center;gap:10px;align-items:center}
  .page-wrap img{max-width:100%;max-height:84vh;border-radius:6px;box-shadow:0 12px 40px rgba(0,0,0,.45);display:block}
  .spread .page-wrap img{max-width:49%}
  .strip .page-wrap img{max-height:none;width:min(820px,100%);border-radius:0;box-shadow:none}
  .nav{display:flex;gap:12px;align-items:center;margin-top:8px}
  .story{max-width:68ch;width:100%;background:var(--card);padding:28px 32px;border-radius:14px;white-space:pre-wrap;font:17px/1.75 Georgia,serif}
  .thumbs{display:flex;gap:8px;overflow-x:auto;padding:10px 16px;background:var(--card);border-bottom:1px solid rgba(128,128,128,.2)}
  .thumbs img{height:68px;border-radius:4px;cursor:pointer;opacity:.6;border:2px solid transparent}
  .thumbs img.on{opacity:1;border-color:var(--accent)}
  .prog{position:fixed;top:0;left:0;height:3px;background:var(--accent);transition:width .2s;z-index:20}
  footer{text-align:center;padding:18px;color:var(--muted);font-size:12px;border-top:1px solid rgba(128,128,128,.15)}
</style>
</head>
<body>
<div class="prog" id="prog" style="width:0%"></div>
<header>
  <div class="meta"><strong>${esc(title)}</strong><span>by ${esc(creator)}</span></div>
  <div class="ctrls">
    ${isManga ? `<button id="b-mode">Mode: Single Page</button><button id="b-dir">Dir: ${dir.toUpperCase()}</button><button id="b-thumbs">Pages</button><button id="b-play">▶ Play</button>` : ""}
    <button id="b-full">⛶</button>
    <button id="b-theme">Theme</button>
  </div>
</header>
<div class="thumbs" id="thumbs" style="display:none"></div>
<main id="app"></main>
<footer>${esc(title)} · by ${esc(creator)} · ${esc(lic)} · Shared with Kitsune</footer>
<script>
const IS_MANGA = ${JSON.stringify(isManga)};
const PAGES = ${JSON.stringify(pages)};
const TEXT = ${JSON.stringify(textBody)};
let idx = 0, mode = "single", dir = ${JSON.stringify(dir)}, playT = null;
const app = document.getElementById("app");
const thumbsEl = document.getElementById("thumbs");
document.getElementById("b-theme").onclick = () => document.body.classList.toggle("light");
document.getElementById("b-full").onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); };
if (IS_MANGA) {
  const bm = document.getElementById("b-mode"), bd = document.getElementById("b-dir"), bp = document.getElementById("b-play"), bt = document.getElementById("b-thumbs");
  const modes = ["single", "spread", "strip"];
  const labels = { single: "Mode: Single Page", spread: "Mode: 2-Page Spread", strip: "Mode: Webtoon Strip" };
  bm.onclick = () => { mode = modes[(modes.indexOf(mode) + 1) % modes.length]; bm.textContent = labels[mode]; render(); };
  bd.onclick = () => { dir = dir === "rtl" ? "ltr" : "rtl"; bd.textContent = "Dir: " + dir.toUpperCase(); render(); };
  bt.onclick = () => { thumbsEl.style.display = thumbsEl.style.display === "none" ? "flex" : "none"; };
  bp.onclick = () => {
    if (playT) { clearInterval(playT); playT = null; bp.textContent = "▶ Play"; bp.classList.remove("on"); return; }
    bp.textContent = "⏸ Pause"; bp.classList.add("on");
    playT = setInterval(() => {
      const step = mode === "spread" ? 2 : 1;
      if (idx + step < PAGES.length) { idx += step; render(); }
      else { clearInterval(playT); playT = null; bp.textContent = "▶ Play"; bp.classList.remove("on"); }
    }, 3500);
  };
  thumbsEl.innerHTML = PAGES.map((p, i) => '<img src="' + p + '" data-i="' + i + '" alt="P' + (i + 1) + '">').join("");
  thumbsEl.onclick = (e) => { const i = e.target.dataset?.i; if (i != null) { idx = Number(i); render(); } };
  window.addEventListener("keydown", (e) => {
    if (mode === "strip") return;
    const step = mode === "spread" ? 2 : 1;
    const next = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const prev = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    if (e.key === next || e.key === " ") { e.preventDefault(); if (idx + step < PAGES.length) { idx += step; render(); } }
    if (e.key === prev) { e.preventDefault(); if (idx > 0) { idx = Math.max(0, idx - step); render(); } }
    if (e.key === "Home") { e.preventDefault(); idx = 0; render(); }
    if (e.key === "End") { e.preventDefault(); idx = Math.max(0, PAGES.length - step); render(); }
  });
  let sx = 0;
  app.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  app.addEventListener("touchend", (e) => {
    if (mode === "strip") return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) < 48) return;
    const step = mode === "spread" ? 2 : 1;
    const goNext = dir === "rtl" ? dx > 0 : dx < 0;
    if (goNext && idx + step < PAGES.length) { idx += step; render(); }
    else if (!goNext && idx > 0) { idx = Math.max(0, idx - step); render(); }
  }, { passive: true });
}
function render() {
  if (!IS_MANGA) { app.innerHTML = '<article class="story">' + TEXT.replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])) + '</article>'; return; }
  const progEl = document.getElementById("prog");
  if (progEl) progEl.style.width = mode === "strip" ? "100%" : Math.round(((idx + 1) / Math.max(1, PAGES.length)) * 100) + "%";
  thumbsEl.querySelectorAll("img").forEach((im, i) => im.classList.toggle("on", i === idx));
  app.className = mode;
  if (mode === "strip") {
    app.innerHTML = PAGES.map((p, i) => '<div class="page-wrap"><img src="' + p + '" alt="Page ' + (i + 1) + '"></div>').join("");
    return;
  }
  const step = mode === "spread" ? 2 : 1;
  const pair = mode === "spread" && idx + 1 < PAGES.length
    ? (dir === "rtl" ? [PAGES[idx + 1], PAGES[idx]] : [PAGES[idx], PAGES[idx + 1]])
    : [PAGES[idx]];
  app.innerHTML = '<div class="page-wrap">' + pair.map((p) => '<img class="pg" src="' + p + '" style="cursor:pointer">').join("") + '</div>' +
    '<div class="nav"><button id="prev">Prev</button><span>Page ' + (idx + 1) + (pair.length > 1 ? '-' + (idx + 2) : '') + ' / ' + PAGES.length + '</span><button id="next">Next</button></div>';
  document.getElementById("prev").onclick = () => { if (idx > 0) { idx = Math.max(0, idx - step); render(); } };
  document.getElementById("next").onclick = () => { if (idx + step < PAGES.length) { idx += step; render(); } };
  app.querySelectorAll(".pg").forEach((img) => img.onclick = (e) => {
    const rect = img.getBoundingClientRect();
    const leftHalf = (e.clientX - rect.left) < rect.width * 0.4;
    const goNext = dir === "rtl" ? leftHalf : !leftHalf;
    if (goNext && idx + step < PAGES.length) { idx += step; render(); }
    else if (!goNext && idx > 0) { idx = Math.max(0, idx - step); render(); }
  });
}
render();
</script>
</body>
</html>`;
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  if (openTab === true || openTab === "tab") {
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return;
  }
  if (openTab === "share") {
    const file = new File([blob], `${safeName(title)}-reader.html`, { type: "text/html" });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title, text: `${title} — by ${creator}` }); return; }
      catch (e) { if (e.name === "AbortError") return; }
    }
  }
  downloadBlob(blob, `${safeName(title)}-reader.html`);
}

const CARD_THEMES = {
  editorial: { bg: ["#12131d", "#1e1b2e", "#2c1a24"], dot: "rgba(255,107,74,0.12)", accent: "#ff7854", text: "#ffffff", sub: "#d4d8e8" },
  ink: { bg: ["#f5f3ee", "#ece8df", "#e4dfd3"], dot: "rgba(17,17,17,0.08)", accent: "#c83828", text: "#141418", sub: "#3c3c48" },
  sunset: { bg: ["#24142c", "#522146", "#8c3543"], dot: "rgba(255,205,112,0.12)", accent: "#ffd166", text: "#fff8eb", sub: "#f6d8c0" },
  cyber: { bg: ["#080d1a", "#0d1f3a", "#162a54"], dot: "rgba(56,189,248,0.14)", accent: "#38bdf8", text: "#f0f9ff", sub: "#bae6fd" },
};

// 2. Social Promo Card Generator (1200x630 PNG)
export async function renderSocialCard(item, themeKey = "editorial", badgeText = "NEW RELEASE") {
  const th = CARD_THEMES[themeKey] || CARD_THEMES.editorial;
  const c = document.createElement("canvas");
  c.width = 1200;
  c.height = 630;
  const g = c.getContext("2d");

  // Rich editorial gradient background
  const grad = g.createLinearGradient(0, 0, 1200, 630);
  grad.addColorStop(0, th.bg[0]);
  grad.addColorStop(0.55, th.bg[1]);
  grad.addColorStop(1, th.bg[2]);
  g.fillStyle = grad;
  g.fillRect(0, 0, 1200, 630);

  // Subtle halftone accent dots
  g.fillStyle = th.dot;
  for (let y = 24; y < 630; y += 28) {
    for (let x = 24; x < 1200; x += 28) {
      g.beginPath();
      g.arc(x, y, 2, 0, Math.PI * 2);
      g.fill();
    }
  }

  // Cover thumbnail on left
  const cx = 64, cy = 65, cw = 335, ch = 500;
  g.save();
  g.shadowColor = "rgba(0,0,0,0.6)";
  g.shadowBlur = 32;
  g.fillStyle = "#262838";
  g.fillRect(cx, cy, cw, ch);
  g.restore();

  const src = coverSrc(item) || (item.type === "manga" && item.pages ? await pageSrc(item, 0) : null);
  if (src) {
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = src; });
      const sc = Math.max(cw / img.width, ch / img.height);
      const dw = img.width * sc, dh = img.height * sc;
      g.save();
      g.beginPath();
      g.rect(cx, cy, cw, ch);
      g.clip();
      g.drawImage(img, cx + (cw - dw) / 2, cy + (ch - dh) / 2, dw, dh);
      g.restore();
    } catch {}
  }
  g.strokeStyle = "rgba(255,255,255,0.22)";
  g.lineWidth = 3;
  g.strokeRect(cx, cy, cw, ch);

  // Right-side typography
  const rx = 446, rw = 690;
  g.fillStyle = th.accent;
  g.font = "800 18px system-ui, sans-serif";
  g.fillText(item.type === "manga" ? "ORIGINAL MANGA · KITSUNE STUDIO" : "ORIGINAL WORK · KITSUNE STUDIO", rx, 128);

  g.fillStyle = th.text;
  g.font = "800 54px system-ui, sans-serif";
  const words = String(item.title || "Untitled").split(/\s+/);
  let line = "", ty = 198, lines = 0;
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (g.measureText(t).width > rw && line) {
      g.fillText(line, rx, ty);
      line = w; ty += 64; lines++;
      if (lines >= 2) break;
    } else line = t;
  }
  if (line && lines < 3) { g.fillText(line, rx, ty); ty += 56; }

  const w = item.work || { creator: item.author || "Creator", license: "arr" };
  g.fillStyle = th.sub;
  g.font = "600 26px system-ui, sans-serif";
  g.fillText(`by ${w.creator || "Creator"}`, rx, ty + 14);

  if (item.description) {
    g.fillStyle = "#9aa2ba";
    g.font = "400 21px system-ui, sans-serif";
    const desc = String(item.description).slice(0, 140);
    g.fillText(desc.slice(0, 62) + (desc.length > 62 ? "…" : ""), rx, ty + 64);
  }

  // Pills at bottom
  const pills = [
    item.type === "manga" ? plural(item.pages || 0, "page") : "Writing",
    item.dir === "rtl" ? "RTL Manga" : item.type === "manga" ? "LTR Comic" : "EPUB",
    licenseLine(w).split(" (")[0],
  ];
  let px = rx;
  g.font = "700 17px system-ui, sans-serif";
  for (const p of pills) {
    const pw = g.measureText(p).width + 28;
    g.fillStyle = "rgba(255,255,255,0.1)";
    g.fillRect(px, 505, pw, 38);
    g.strokeStyle = "rgba(255,255,255,0.2)";
    g.lineWidth = 1.5;
    g.strokeRect(px, 505, pw, 38);
    g.fillStyle = th.text;
    g.fillText(p, px + 14, 530);
    px += pw + 12;
  }

  if (badgeText) {
    g.save();
    g.font = "800 15px system-ui, sans-serif";
    const bw = g.measureText(badgeText).width + 32;
    g.fillStyle = th.accent;
    g.fillRect(1140 - bw, 46, bw, 34);
    g.fillStyle = "#111116";
    g.textAlign = "center";
    g.fillText(badgeText, 1140 - bw / 2, 68);
    g.restore();
  }

  return await new Promise((res) => c.toBlob(res, "image/png"));
}

// 3. Vertical Webtoon Strip PNG
export async function exportWebtoonStrip(item, onProgress) {
  const total = item.pages || 0;
  if (!total) throw new Error("No pages to stitch.");
  const bitmaps = [];
  let maxW = 0, totalH = 0;
  const gap = 24;
  for (let i = 0; i < total; i++) {
    onProgress?.(i + 1, total);
    const src = await pageSrc(item, i);
    const blob = await (await fetch(src)).blob();
    const bmp = await createImageBitmap(blob);
    bitmaps.push(bmp);
    maxW = Math.max(maxW, bmp.width);
    totalH += bmp.height + (i > 0 ? gap : 0);
  }
  // Cap width to 1200px so canvas stays fast and within browser limits
  const scale = maxW > 1200 ? 1200 / maxW : 1;
  const c = document.createElement("canvas");
  c.width = Math.round(maxW * scale);
  c.height = Math.min(28000, Math.round(totalH * scale));
  const g = c.getContext("2d");
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, c.width, c.height);
  let y = 0;
  for (const bmp of bitmaps) {
    const dw = Math.round(bmp.width * scale);
    const dh = Math.round(bmp.height * scale);
    g.drawImage(bmp, Math.round((c.width - dw) / 2), y, dw, dh);
    y += dh + Math.round(gap * scale);
    bmp.close?.();
  }
  const blob = await new Promise((res) => c.toBlob(res, "image/png"));
  downloadBlob(blob, `${safeName(item.title)}-webtoon-strip.png`);
}

// 4. High-Res PNGs ZIP
export async function exportPngZip(item, onProgress) {
  const JSZip = await getJSZip();
  const zip = new JSZip();
  const total = item.pages || 0;
  for (let i = 0; i < total; i++) {
    onProgress?.(i + 1, total);
    const src = await pageSrc(item, i);
    const blob = await (await fetch(src)).blob();
    const ext = (blob.type.split("/")[1] || "png").replace("jpeg", "jpg");
    zip.file(`${safeName(item.title)}-p${String(i + 1).padStart(3, "0")}.${ext}`, blob);
  }
  const out = await zip.generateAsync({ type: "blob" });
  downloadBlob(out, `${safeName(item.title)}-pages.zip`);
}

// 4b. Social Carousel 4:5 (1080x1350) ZIP
export async function exportCarouselZip(item, onProgress) {
  const JSZip = await getJSZip();
  const zip = new JSZip();
  const total = item.pages || 0;
  const CW = 1080, CH = 1350;
  const c = document.createElement("canvas");
  c.width = CW; c.height = CH;
  const g = c.getContext("2d");
  for (let i = 0; i < total; i++) {
    onProgress?.(i + 1, total);
    const src = await pageSrc(item, i);
    const blob = await (await fetch(src)).blob();
    const bmp = await createImageBitmap(blob);
    g.fillStyle = "#12131d";
    g.fillRect(0, 0, CW, CH);
    const sc = Math.min((CW - 64) / bmp.width, (CH - 80) / bmp.height);
    const dw = Math.round(bmp.width * sc);
    const dh = Math.round(bmp.height * sc);
    g.drawImage(bmp, Math.round((CW - dw) / 2), Math.round((CH - dh) / 2) - 8, dw, dh);
    bmp.close?.();
    g.fillStyle = "rgba(255,255,255,0.55)";
    g.font = "700 20px system-ui, sans-serif";
    g.textAlign = "center";
    g.fillText(`${item.title} · ${i + 1}/${total}`, CW / 2, CH - 22);
    const outBlob = await new Promise((res) => c.toBlob(res, "image/png"));
    zip.file(`${safeName(item.title)}-slide-${String(i + 1).padStart(2, "0")}.png`, outBlob);
  }
  const out = await zip.generateAsync({ type: "blob" });
  downloadBlob(out, `${safeName(item.title)}-carousel-4x5.zip`);
}

// 5. Print-Ready Sheet / Save as PDF
export async function openPrintSheet(item, onProgress) {
  const win = window.open("", "_blank");
  if (!win) return toast("Allow pop-ups to open the print / PDF sheet.");
  const pages = item.type === "manga" ? await fetchPageDataUrls(item, onProgress) : [];
  const w = item.work || { creator: item.author || "Creator", license: "arr" };
  win.document.write(`<!doctype html><html><head><title>${esc(item.title)}</title><style>
    @page{margin:0.4in} body{margin:0;font-family:system-ui,sans-serif;color:#111}
    .pg{page-break-after:always;display:flex;justify-content:center;align-items:center;min-height:95vh}
    .pg img{max-width:100%;max-height:95vh;object-fit:contain}
    .cover{text-align:center;padding:40px}
  </style></head><body>
    ${pages.map((p) => `<div class="pg"><img src="${p}"></div>`).join("")}
    <div class="cover"><h2>${esc(item.title)}</h2><p>by ${esc(w.creator)}</p><p>${esc(licenseLine(w))}</p></div>
  </body></html>`);
  win.document.close();
  setTimeout(() => win.print(), 400);
}

// Main Share Hub Modal
export async function openShareHub(item) {
  if (!item) return;
  const w = item.work || { creator: item.author || "Creator", license: "arr" };
  const isManga = item.type === "manga";
  const creditText = `“${item.title}” by ${w.creator} (${licenseLine(w)}) — created with Kitsune Studio`;

  let curTheme = "editorial", curBadge = "NEW RELEASE";
  const m = modal({
    title: `Share “${item.title}”`,
    body: `
      <div class="sh-wrap">
        <div class="sh-preview">
          <div class="sh-theme-bar">
            <span class="sh-lbl">Card Theme</span>
            <div class="sh-swatches">
              <button type="button" class="sh-sw on" data-shtheme="editorial"><i style="background:linear-gradient(135deg,#12131d,#ff7854)"></i>Editorial</button>
              <button type="button" class="sh-sw" data-shtheme="ink"><i style="background:linear-gradient(135deg,#f5f3ee,#c83828)"></i>Manga Ink</button>
              <button type="button" class="sh-sw" data-shtheme="sunset"><i style="background:linear-gradient(135deg,#522146,#ffd166)"></i>Sunset</button>
              <button type="button" class="sh-sw" data-shtheme="cyber"><i style="background:linear-gradient(135deg,#080d1a,#38bdf8)"></i>Cyber</button>
              <select class="field" id="sh-badge-sel" style="width:auto;padding:3px 8px;font-size:11px" aria-label="Promo card badge">
                <option value="NEW RELEASE">Badge: NEW RELEASE</option>
                <option value="ONE-SHOT">Badge: ONE-SHOT</option>
                <option value="ISSUE #1">Badge: ISSUE #1</option>
                <option value="COMPLETE">Badge: COMPLETE</option>
                <option value="">No Badge</option>
              </select>
            </div>
          </div>
          <div id="sh-card-box" class="sh-card-box"><span class="muted">Generating promo card…</span></div>
          <div class="sh-card-acts">
            <button class="btn btn-sm btn-accent" type="button" id="sh-copy-card">📋 Copy Card</button>
            <button class="btn btn-sm" type="button" id="sh-share-card">📤 Share Card</button>
            <button class="btn btn-sm" type="button" id="sh-dl-card">⬇ Card PNG</button>
            ${isManga ? `<button class="btn btn-sm" type="button" id="sh-copy-p1">📄 Copy P1</button>` : ""}
            <button class="btn btn-sm" type="button" id="sh-copy-post">✍️ Copy Post</button>
            <button class="btn btn-sm" type="button" id="sh-copy-embed">🔗 Markdown</button>
            <button class="btn btn-sm" type="button" id="sh-copy-credit">©️ Credit</button>
            <button class="btn btn-sm" type="button" id="sh-tab-html">🌐 Preview Reader</button>
            <button class="btn btn-sm" type="button" id="sh-share-html">📤 Share HTML</button>
            <button class="btn btn-sm" type="button" id="sh-read-now">📖 Read Now</button>
          </div>
        </div>
        <div class="sh-grid">
          <button class="sh-opt sh-opt-hero" type="button" id="sh-html">
            <div class="sh-opt-top"><span class="sh-ic">🌐</span><span class="sh-fmt">.HTML</span></div>
            <strong>Interactive Web Reader</strong>
            <span>Self-contained reader with Single, 2-Page Spread, Webtoon Strip & swipe controls.</span>
          </button>
          <button class="sh-opt" type="button" id="sh-pkg">
            <div class="sh-opt-top"><span class="sh-ic">📦</span><span class="sh-fmt">${isManga ? ".CBZ" : ".EPUB"}</span></div>
            <strong>${isManga ? "Comic Archive" : "EPUB Book"} & Share</strong>
            <span>Standard ${isManga ? ".cbz" : ".epub"} with license metadata & OS share sheet.</span>
          </button>
          ${isManga ? `
          <button class="sh-opt" type="button" id="sh-strip">
            <div class="sh-opt-top"><span class="sh-ic">📜</span><span class="sh-fmt">.PNG</span></div>
            <strong>Vertical Webtoon Strip</strong>
            <span>Stitches all ${plural(item.pages || 0, "page")} into one long social-ready strip.</span>
          </button>
          <button class="sh-opt" type="button" id="sh-carousel">
            <div class="sh-opt-top"><span class="sh-ic">📱</span><span class="sh-fmt">4:5 .ZIP</span></div>
            <strong>Social Carousel Slides</strong>
            <span>1080×1350 framed slides for Instagram, Threads & Bluesky.</span>
          </button>
          <button class="sh-opt" type="button" id="sh-zip">
            <div class="sh-opt-top"><span class="sh-ic">🖼️</span><span class="sh-fmt">PNG .ZIP</span></div>
            <strong>High-Res Page Bundle</strong>
            <span>Every page exported as an individual crisp PNG in a ZIP.</span>
          </button>
          <button class="sh-opt" type="button" id="sh-print">
            <div class="sh-opt-top"><span class="sh-ic">🖨️</span><span class="sh-fmt">PDF / PRINT</span></div>
            <strong>Print-Ready Booklet</strong>
            <span>Clean print layout for PDF export or physical zines.</span>
          </button>
          ` : ""}
          <button class="sh-opt sh-opt-kit" type="button" id="sh-kit">
            <div class="sh-opt-top"><span class="sh-ic">🎁</span><span class="sh-fmt">ALL-IN-ONE</span></div>
            <strong>Creator Press Kit (.zip)</strong>
            <span>Bundles your ${isManga ? "CBZ" : "EPUB"}, Promo Card PNG, and Credit/License file.</span>
          </button>
        </div>
        <p class="status" id="sh-st" style="margin:6px 0 0"></p>
      </div>
    `,
    actions: `<button class="btn" type="button" data-close>Done</button>`,
  });

  const st = $("#sh-st", m.root);
  const setStatus = (msg, err = false) => { st.className = "status" + (err ? " err" : ""); st.textContent = msg; };

  let cardBlob = null;
  const buildCard = (themeKey, badge = curBadge) => {
    curTheme = themeKey;
    curBadge = badge;
    renderSocialCard(item, themeKey, badge).then((blob) => {
      cardBlob = blob;
      const box = $("#sh-card-box", m.root);
      if (!box) return;
      if (box.dataset.blobUrl) URL.revokeObjectURL(box.dataset.blobUrl);
      const url = URL.createObjectURL(blob);
      box.dataset.blobUrl = url;
      box.innerHTML = `<img src="${url}" alt="Social promo card" style="width:100%;border-radius:10px;display:block">`;
    }).catch(() => {});
  };
  buildCard("editorial", "NEW RELEASE");
  $("#sh-badge-sel", m.root).onchange = (e) => buildCard(curTheme, e.target.value);
  m.root.querySelectorAll("[data-shtheme]").forEach((btn) => {
    btn.onclick = () => {
      m.root.querySelectorAll("[data-shtheme]").forEach((b) => b.classList.remove("on"));
      btn.classList.add("on");
      buildCard(btn.dataset.shtheme, curBadge);
    };
  });

  $("#sh-copy-card", m.root).onclick = async () => {
    if (!cardBlob) return toast("Card is still rendering…");
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": cardBlob })]);
      toast("Promo card copied to clipboard! Paste it anywhere.");
    } catch {
      downloadBlob(cardBlob, `${safeName(item.title)}-card.png`);
      toast("Clipboard image copy not supported here — downloaded PNG instead.");
    }
  };

  $("#sh-share-card", m.root).onclick = async () => {
    if (!cardBlob) return toast("Card is still rendering…");
    const file = new File([cardBlob], `${safeName(item.title)}-card.png`, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: item.title, text: creditText }); return; }
      catch (e) { if (e.name === "AbortError") return; }
    }
    downloadBlob(cardBlob, file.name);
    toast("OS share sheet unavailable here — downloaded Promo Card PNG.");
  };

  $("#sh-dl-card", m.root).onclick = () => {
    if (!cardBlob) return toast("Card is still rendering…");
    downloadBlob(cardBlob, `${safeName(item.title)}-card.png`);
    toast("Downloaded promo card PNG.");
  };

  $("#sh-copy-credit", m.root).onclick = async () => {
    try { await navigator.clipboard.writeText(creditText); toast("Copied credit & license text!"); }
    catch { toast(creditText); }
  };

  $("#sh-copy-embed", m.root).onclick = async () => {
    const md = `### ${item.title}\n*by ${w.creator}* · ${isManga ? `${plural(item.pages || 0, "page")} · ` : ""}${licenseLine(w)}\n\n> ${item.description || "Created with Kitsune Studio"}`;
    try { await navigator.clipboard.writeText(md); toast("Copied Markdown embed snippet!"); }
    catch { toast(md); }
  };

  $("#sh-copy-p1", m.root)?.addEventListener("click", async () => {
    try {
      const src = await pageSrc(item, 0);
      const blob = await (await fetch(src)).blob();
      await navigator.clipboard.write([new ClipboardItem({ [blob.type || "image/png"]: blob })]);
      toast("Page 1 copied to clipboard! Paste it anywhere.");
    } catch {
      toast("Clipboard image copy not supported here — use Download ZIP or Strip.");
    }
  });

  $("#sh-copy-post", m.root).onclick = async () => {
    const desc = item.description ? `\n\n${item.description}` : "";
    const post = `📖 New ${isManga ? "Manga" : "Story"}: “${item.title}” by ${w.creator}${desc}\n\n${isManga ? `${plural(item.pages || 0, "page")} · ` : ""}${licenseLine(w).split(" (")[0]}\n#KitsuneStudio #IndieManga`;
    try { await navigator.clipboard.writeText(post); toast("Copied social post to clipboard!"); }
    catch { toast(post); }
  };

  $("#sh-read-now", m.root).onclick = async () => {
    m.close();
    const { openItem } = await import("./views/common.js");
    openItem(item);
  };

  $("#sh-tab-html", m.root).onclick = async () => {
    try {
      setStatus("Launching interactive HTML5 reader…");
      await exportInteractiveHtml(item, (i, n) => setStatus(`Embedding page ${i}/${n}…`), true);
      setStatus("Opened interactive HTML5 reader in a new tab!");
    } catch (e) { setStatus(e.message || "Preview failed.", true); }
  };

  $("#sh-share-html", m.root).onclick = async () => {
    try {
      setStatus("Preparing HTML5 reader to share…");
      await exportInteractiveHtml(item, (i, n) => setStatus(`Embedding page ${i}/${n}…`), "share");
      setStatus("Ready to share!");
    } catch (e) { setStatus(e.message || "Share failed.", true); }
  };

  $("#sh-html", m.root).onclick = async () => {
    try {
      setStatus("Building interactive HTML5 reader…");
      await exportInteractiveHtml(item, (i, n) => setStatus(`Embedding page ${i}/${n}…`));
      setStatus("Saved interactive HTML5 reader! Anyone can open it in a browser.");
    } catch (e) { setStatus(e.message || "Export failed.", true); }
  };

  $("#sh-pkg", m.root).onclick = async () => {
    try {
      setStatus("Packaging archive…");
      const s = item.source || {};
      let file;
      if (isManga) file = await packComic(item);
      else if (s.kind === "text") file = await packText(item);
      else if (s.blob) file = new File([s.blob], `${safeName(item.title)}.${s.kind === "epub" ? "epub" : "pdf"}`, { type: s.blob.type });
      else throw new Error("This work can't be packaged.");
      if (navigator.canShare?.({ files: [file] })) {
        try { await navigator.share({ files: [file], title: item.title, text: creditText }); setStatus("Shared!"); return; }
        catch (e) { if (e.name === "AbortError") { setStatus(""); return; } }
      }
      downloadBlob(file, file.name);
      setStatus(`Saved ${file.name} with your credit & license inside.`);
    } catch (e) { setStatus(e.message || "Packaging failed.", true); }
  };

  $("#sh-strip", m.root)?.addEventListener("click", async () => {
    try {
      setStatus("Stitching vertical Webtoon strip…");
      await exportWebtoonStrip(item, (i, n) => setStatus(`Stitching page ${i}/${n}…`));
      setStatus("Saved vertical Webtoon strip PNG!");
    } catch (e) { setStatus(e.message || "Strip export failed.", true); }
  });

  $("#sh-zip", m.root)?.addEventListener("click", async () => {
    try {
      setStatus("Packing high-res PNGs…");
      await exportPngZip(item, (i, n) => setStatus(`Packing page ${i}/${n}…`));
      setStatus("Saved high-res PNG pages ZIP!");
    } catch (e) { setStatus(e.message || "ZIP export failed.", true); }
  });

  $("#sh-carousel", m.root)?.addEventListener("click", async () => {
    try {
      setStatus("Rendering 4:5 social carousel slides…");
      await exportCarouselZip(item, (i, n) => setStatus(`Framing slide ${i}/${n}…`));
      setStatus("Saved 4:5 Social Carousel ZIP!");
    } catch (e) { setStatus(e.message || "Carousel export failed.", true); }
  });

  $("#sh-print", m.root)?.addEventListener("click", async () => {
    try {
      setStatus("Preparing print/PDF sheet…");
      await openPrintSheet(item, (i, n) => setStatus(`Preparing page ${i}/${n}…`));
      setStatus("Print sheet opened.");
    } catch (e) { setStatus(e.message || "Print failed.", true); }
  });

  $("#sh-kit", m.root)?.addEventListener("click", async () => {
    try {
      setStatus("Building Creator Press Kit…");
      const JSZip = await getJSZip();
      const zip = new JSZip();
      const s = item.source || {};
      const pkg = isManga ? await packComic(item) : s.kind === "text" ? await packText(item) : s.blob ? new File([s.blob], `${safeName(item.title)}.${s.kind === "epub" ? "epub" : "pdf"}`) : null;
      if (pkg) zip.file(pkg.name, pkg);
      const card = cardBlob || await renderSocialCard(item, curTheme);
      if (card) zip.file(`${safeName(item.title)}-promo-card.png`, card);
      zip.file("CREDIT-AND-LICENSE.txt", `${item.title}\nby ${w.creator}\n\n${item.description || ""}\n\nLicense: ${licenseLine(w)}\nCreated with Kitsune Studio`);
      const out = await zip.generateAsync({ type: "blob" });
      downloadBlob(out, `${safeName(item.title)}-press-kit.zip`);
      setStatus("Saved Creator Press Kit ZIP!");
    } catch (e) { setStatus(e.message || "Press kit failed.", true); }
  });
}
