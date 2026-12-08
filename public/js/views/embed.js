// Interactive Iframe & Embed Builder (#embed).
import { $, $$, esc, icon, toast } from "../util.js";
import { setCrumbs } from "../main.js";
import { buildEmbedUrl, buildIframeHtml } from "../iframe.js";

const PRESET_ROUTES = [
  ["home", "Home"],
  ["books", "Books (Gutenberg / Archive / Audio)"],
  ["manga", "Manga"],
  ["world", "Kitsune World"],
  ["vn", "Visual novels"],
  ["story", "Story games"],
  ["lore", "Originals wiki"],
  ["comics", "Comics"],
  ["discover", "Discover"],
  ["ai", "Ask AI"],
  ["library", "Library"],
  ["den", "Den"],
  ["atlas", "Atlas"],
];

const SIZE_PRESETS = [
  ["Reader / World", "100%", "680"],
  ["Article Card", "100%", "480"],
  ["Compact Widget", "380px", "580"],
  ["Full Viewport", "100%", "100vh"],
];

export async function render(view, _name, params) {
  setCrumbs([["Settings", "settings"], ["Embed & Iframe", "embed"]]);
  const initialRoute = (params && params.length ? params.join("/") : "") || "home";
  const state = {
    route: initialRoute,
    chrome: "minimal",
    theme: "",
    width: "100%",
    height: "680",
    locked: false,
    allowFullscreen: true,
    autoResize: false,
  };

  view.innerHTML = `
    <div class="page-head">
      <div>
        <p class="eyebrow">Share &amp; integrate</p>
        <h1 class="h1">Embed Kitsune as an Iframe</h1>
        <p class="lede">Embed any Kitsune page, reader, Kitsune World, or Visual Novel on your own site, blog, Notion, LMS, or dashboard.</p>
      </div>
    </div>

    <div class="panel" style="display:grid;gap:14px">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px">
        <label class="form" style="gap:6px">
          <span class="eyebrow">Destination preset</span>
          <select class="field" id="em-preset">
            ${PRESET_ROUTES.map(([r, label]) => `<option value="${esc(r)}" ${state.route === r ? "selected" : ""}>${esc(label)}</option>`).join("")}
            <option value="__custom__" ${PRESET_ROUTES.some(([r]) => r === state.route) ? "" : "selected"}>Custom route…</option>
          </select>
        </label>
        <label class="form" style="gap:6px">
          <span class="eyebrow">Route / hash</span>
          <input class="field mono" id="em-route" type="text" value="${esc(state.route)}" placeholder="home, books, world, vn/...">
        </label>
        <label class="form" style="gap:6px">
          <span class="eyebrow">Chrome mode</span>
          <select class="field" id="em-chrome">
            <option value="minimal" selected>Minimal (compact topbar)</option>
            <option value="none">Chromeless (100% content)</option>
            <option value="full">Full Kitsune OS (with sidebar)</option>
          </select>
        </label>
        <label class="form" style="gap:6px">
          <span class="eyebrow">Theme override</span>
          <select class="field" id="em-theme">
            <option value="" selected>Visitor default / system</option>
            <option value="dark">Force dark</option>
            <option value="light">Force light</option>
          </select>
        </label>
        <label class="form" style="gap:6px">
          <span class="eyebrow">Width</span>
          <input class="field mono" id="em-w" type="text" value="${esc(state.width)}" placeholder="100% or 800px">
        </label>
        <label class="form" style="gap:6px">
          <span class="eyebrow">Height (px or CSS)</span>
          <input class="field mono" id="em-h" type="text" value="${esc(state.height)}" placeholder="680">
        </label>
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <span class="eyebrow" style="margin-right:4px">Size presets:</span>
        ${SIZE_PRESETS.map(([label, w, h]) => `<button class="chip" type="button" data-size-w="${esc(w)}" data-size-h="${esc(h)}">${esc(label)}</button>`).join("")}
      </div>

      <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center">
        <label class="check" style="margin:0"><input type="checkbox" id="em-locked"> Lock navigation (hide menu &amp; profile buttons)</label>
        <label class="check" style="margin:0"><input type="checkbox" id="em-fs" checked> Allow fullscreen &amp; audio/clipboard</label>
        <label class="check" style="margin:0"><input type="checkbox" id="em-auto"> Include auto-resize &lt;script&gt;</label>
      </div>

      <div style="display:grid;gap:8px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="eyebrow">Iframe HTML snippet</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-sm" type="button" id="em-copy-url">${icon("link")}Copy embed URL</button>
            <button class="btn btn-sm" type="button" id="em-copy-sdk">${icon("spark")}Copy JS SDK</button>
            <button class="btn btn-sm btn-accent" type="button" id="em-copy-html">${icon("check")}Copy &lt;iframe&gt; HTML</button>
          </div>
        </div>
        <textarea class="field mono" id="em-code" rows="4" readonly style="font-size:12px;word-break:break-all"></textarea>
      </div>
    </div>

    <div class="section">
      <div class="section-head">
        <h2 class="h2">Live preview</h2>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
          <button class="btn btn-sm" type="button" data-cmd="ping">Ping</button>
          <button class="btn btn-sm" type="button" data-cmd="books">Go to Books</button>
          <button class="btn btn-sm" type="button" data-cmd="dark">Dark mode</button>
          <button class="btn btn-sm" type="button" data-cmd="progress">Get progress</button>
          <button class="link-btn" type="button" id="em-reload">Reload preview</button>
        </div>
      </div>
      <div id="em-preview" style="border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--surface)"></div>
      <div class="panel" style="margin-top:12px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <span class="eyebrow">Live postMessage log from preview</span>
          <button class="link-btn" type="button" id="em-clear-log">Clear</button>
        </div>
        <pre class="mono" id="em-log" style="margin:0;max-height:140px;overflow:auto;font-size:11.5px;line-height:1.45;color:var(--muted)">Waiting for events from preview iframe…</pre>
      </div>
    </div>

    <div class="section">
      <div class="panel">
        <h3 class="h3">Developer &amp; <code>postMessage</code> API</h3>
        <p class="muted" style="margin:6px 0 10px">Kitsune sends lifecycle, reader, and resize events to the parent window and accepts remote control commands:</p>
        <ul style="margin:0;padding-left:20px;display:grid;gap:6px;font-size:13.5px">
          <li><strong>URL parameters:</strong> <code>?embed=1</code>, <code>&amp;chrome=none|minimal|full</code>, <code>&amp;theme=dark|light|system</code>, <code>&amp;locked=1</code>, <code>&amp;view=books</code>, <code>&amp;hide=sidebar,topbar,tabbar,buddy,scene</code></li>
          <li><strong>Outbound events (<code>e.data.source === "kitsune"</code>):</strong> <code>kitsune:ready</code>, <code>kitsune:route</code>, <code>kitsune:reader</code>, <code>kitsune:finished</code>, <code>kitsune:resize</code>, <code>kitsune:toast</code>, <code>kitsune:pong</code>, <code>kitsune:progress</code></li>
          <li><strong>Inbound commands (<code>postMessage({ target: "kitsune", type, ... }, "*")</code>):</strong> <code>kitsune:navigate</code> (<code>{ hash }</code>), <code>kitsune:theme</code> (<code>{ theme }</code>), <code>kitsune:chrome</code> (<code>{ chrome }</code>), <code>kitsune:search</code> (<code>{ query }</code>), <code>kitsune:back</code>, <code>kitsune:forward</code>, <code>kitsune:closeReader</code>, <code>kitsune:getProgress</code>, <code>kitsune:ping</code></li>
        </ul>
      </div>
    </div>
  `;

  const logs = [];
  const logEl = $("#em-log", view);
  const appendLog = (msg) => {
    const t = new Date().toLocaleTimeString([], { hour12: false });
    logs.unshift(`[${t}] ${JSON.stringify(msg)}`);
    if (logs.length > 25) logs.length = 25;
    logEl.textContent = logs.join("\n");
  };

  const onMsg = (e) => {
    const frame = $("#em-preview iframe", view);
    if (!frame || e.source !== frame.contentWindow) return;
    if (e.data && typeof e.data === "object" && e.data.source === "kitsune") {
      appendLog(e.data);
    }
  };
  window.addEventListener("message", onMsg);

  const update = (reloadFrame = true) => {
    const url = buildEmbedUrl({
      route: state.route,
      chrome: state.chrome,
      theme: state.theme,
      locked: state.locked,
    });
    const html = buildIframeHtml({
      url,
      width: state.width,
      height: state.height,
      allowFullscreen: state.allowFullscreen,
      autoResize: state.autoResize,
    });
    $("#em-code", view).value = html;
    if (reloadFrame) {
      const preview = $("#em-preview", view);
      const h = /^\d+$/.test(state.height.trim()) ? `${state.height.trim()}px` : state.height.trim() || "680px";
      preview.innerHTML = `<iframe src="${esc(url)}" title="Kitsune embed preview" style="width:${esc(state.width || "100%")};height:${esc(h)};border:0;display:block;max-width:100%" ${state.allowFullscreen ? 'allow="fullscreen; autoplay; clipboard-write" allowfullscreen' : ""}></iframe>`;
    }
  };

  $("#em-preset", view).onchange = (e) => {
    if (e.target.value !== "__custom__") {
      state.route = e.target.value;
      $("#em-route", view).value = state.route;
      update(true);
    } else {
      $("#em-route", view).focus();
    }
  };
  $("#em-route", view).oninput = (e) => {
    state.route = e.target.value.trim().replace(/^#/, "") || "home";
    const match = PRESET_ROUTES.some(([r]) => r === state.route);
    $("#em-preset", view).value = match ? state.route : "__custom__";
  };
  $("#em-route", view).onchange = () => update(true);
  $("#em-chrome", view).onchange = (e) => { state.chrome = e.target.value; update(true); };
  $("#em-theme", view).onchange = (e) => { state.theme = e.target.value; update(true); };
  $("#em-w", view).onchange = (e) => { state.width = e.target.value.trim() || "100%"; update(true); };
  $("#em-h", view).onchange = (e) => { state.height = e.target.value.trim() || "680"; update(true); };
  $("#em-locked", view).onchange = (e) => { state.locked = e.target.checked; update(true); };
  $("#em-fs", view).onchange = (e) => { state.allowFullscreen = e.target.checked; update(true); };
  $("#em-auto", view).onchange = (e) => { state.autoResize = e.target.checked; update(false); };
  $("#em-reload", view).onclick = () => update(true);
  $("#em-clear-log", view).onclick = () => { logs.length = 0; logEl.textContent = "Cleared."; };

  $$("[data-size-w]", view).forEach((btn) => {
    btn.onclick = () => {
      state.width = btn.dataset.sizeW;
      state.height = btn.dataset.sizeH;
      $("#em-w", view).value = state.width;
      $("#em-h", view).value = state.height;
      update(true);
    };
  });

  $$("[data-cmd]", view).forEach((btn) => {
    btn.onclick = () => {
      const win = $("#em-preview iframe", view)?.contentWindow;
      if (!win) return;
      const cmd = btn.dataset.cmd;
      if (cmd === "ping") win.postMessage({ target: "kitsune", type: "kitsune:ping" }, "*");
      else if (cmd === "books") win.postMessage({ target: "kitsune", type: "kitsune:navigate", hash: "books" }, "*");
      else if (cmd === "dark") win.postMessage({ target: "kitsune", type: "kitsune:theme", theme: "dark" }, "*");
      else if (cmd === "progress") win.postMessage({ target: "kitsune", type: "kitsune:getProgress" }, "*");
    };
  });

  $("#em-copy-html", view).onclick = async () => {
    try { await navigator.clipboard.writeText($("#em-code", view).value); toast("Iframe HTML copied."); }
    catch { $("#em-code", view).select(); toast("Select and copy the HTML above."); }
  };
  $("#em-copy-url", view).onclick = async () => {
    const url = buildEmbedUrl({ route: state.route, chrome: state.chrome, theme: state.theme, locked: state.locked });
    try { await navigator.clipboard.writeText(url); toast("Embed URL copied."); }
    catch { toast(url); }
  };
  $("#em-copy-sdk", view).onclick = async () => {
    const sdkUrl = `${location.origin}/kitsune-embed.js`;
    const cfg = { route: state.route, chrome: state.chrome, ...(state.theme ? { theme: state.theme } : {}), ...(state.locked ? { locked: true } : {}), width: state.width, height: /^\d+$/.test(state.height.trim()) ? `${state.height.trim()}px` : state.height.trim(), autoResize: state.autoResize };
    const snippet = `<div id="kitsune-slot"></div>\n<script src="${sdkUrl}"></script>\n<script>\n  const kitsune = KitsuneEmbed.mount("#kitsune-slot", ${JSON.stringify(cfg, null, 2)});\n</script>`;
    try { await navigator.clipboard.writeText(snippet); toast("JS SDK snippet copied."); }
    catch { $("#em-code", view).value = snippet; toast("JS SDK snippet placed in the box above."); }
  };

  update(true);
  return () => window.removeEventListener("message", onMsg);
}
