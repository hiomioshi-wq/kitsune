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

// cursorpicker.js
var cursorpicker_exports = {};
__export(cursorpicker_exports, {
  mountCursorPicker: () => mountCursorPicker
});
import { esc as esc2, toast as toast2, ls as ls2 } from "../util.js";
import { settings as settings2, saveSettings as saveSettings2 } from "../store.js";
import { CURSORS, cursorCss, AUTO_CURSOR, effectiveCursor } from "../themes.js";
import { CURSOR_GROUPS } from "../cursors.js";
import { TRAILS, CLICKS, preview } from "../cursors.js";
function mountCursorPicker(box) {
  let group = "All";
  const owned = ls2.get("xmasOwned", []), entries = Object.entries(CURSORS).filter(([k, c]) => !c.xmas || owned.includes(k)), custom = () => ls2.get("customCursorUrl", ""), favs = () => settings2.cursorFavs || [], fx = () => settings2.cursorFx ||= { trail: settings2.trail ? "foxfire" : "none", click: "none", quiet: true };
  const groupOf = (c) => c.group || "Classic", names = Object.fromEntries([["", "Same as my cursor"], ...entries.filter(([k]) => k !== "default").map(([k, c]) => [k, c.name])]);
  box.innerHTML = `<style>.cp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:6px;max-height:340px;overflow:auto;padding:3px;margin-top:10px}.cp-w{position:relative;display:grid}.cp-t{display:grid;justify-items:center;align-content:start;gap:3px;padding:8px 3px;border-radius:10px;border:2px solid var(--line);background:var(--surface);color:inherit;font:500 11px/1.2 system-ui;text-align:center}.cp-t[aria-pressed=true]{border-color:var(--accent)}.cp-t img{width:32px;height:32px}.cp-t span.ph{width:32px;height:32px;display:grid;place-items:center;font-size:18px}.cp-f{all:unset;position:absolute;top:2px;right:4px;font-size:13px;line-height:1;padding:2px;opacity:.45;cursor:pointer}.cp-f[aria-pressed=true]{opacity:1;color:#e3b04b}.cp-f:hover,.cp-f:focus-visible{opacity:1}.cp-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin-top:12px}.cp-row label{display:grid;gap:3px;font-size:13px;font-weight:600}</style>
    <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><div><strong>Cursor</strong><p class="muted" style="margin:2px 0 0;font-size:14px" id="cp-now"></p></div><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-sm" type="button" id="cp-rand">Surprise me</button></div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center"><input class="field" type="search" id="cp-q" placeholder="Search cursors" aria-label="Search cursors" style="flex:1 1 160px"><div class="seg" id="cp-size" role="group" aria-label="Cursor size">${SIZES.map(([v, l]) => `<button type="button" data-z="${v}" aria-pressed="${(settings2.cursorSize || 32) === v}">${l}</button>`).join("")}</div></div>
    <div class="chips" id="cp-g" style="margin-top:8px">${["All", "Favourites", ...CURSOR_GROUPS.filter((g) => g !== "Winterfest" || entries.some(([, c]) => c.xmas))].map((g) => `<button class="chip" type="button" data-g="${esc2(g)}" aria-pressed="${g === "All"}">${g === "Favourites" ? "\u2605 " : ""}${esc2(g)}</button>`).join("")}</div><div class="cp-grid" id="cp-l"></div>
    <div class="cp-row"><label>Over links and buttons<select class="field" id="cp-link">${opts(names, settings2.cursorLink || "")}</select></label><label>Change by itself<select class="field" id="cp-auto">${opts(AUTO_CURSOR, settings2.cursorAuto || "off")}</select></label><label>Trail<span style="display:flex;gap:6px"><select class="field" id="cp-trail" style="flex:1;min-width:0">${opts(TRAILS, fx().trail)}</select><button class="btn btn-sm" type="button" id="cp-try-t">Try</button></span></label><label>When you click<span style="display:flex;gap:6px"><select class="field" id="cp-click" style="flex:1;min-width:0">${opts(CLICKS, fx().click)}</select><button class="btn btn-sm" type="button" id="cp-try-c">Try</button></span></label></div>
    <label class="check" style="margin-top:10px"><input type="checkbox" id="cp-quiet" ${fx().quiet !== false ? "checked" : ""}> Pause trails and click effects while reading</label>
    <div id="cp-motion" hidden style="margin-top:6px"><p class="muted" style="font-size:12px;margin:0 0 4px">Your device asks for reduced motion, so effects are off.</p><label class="check"><input type="checkbox" id="cp-force" ${fx().force ? "checked" : ""}> Show cursor effects anyway</label></div>`;
  const $2 = (s) => box.querySelector(s);
  if (document.documentElement.dataset.motion !== "reduce" && matchMedia("(prefers-reduced-motion: reduce)").matches) $2("#cp-motion").hidden = false;
  $2("#cp-force").onchange = (e) => {
    fx().force = e.target.checked;
    saveSettings2();
  };
  const label = () => {
    const k = effectiveCursor(settings2), auto = settings2.cursorAuto && settings2.cursorAuto !== "off";
    $2("#cp-now").textContent = `Using: ${k === "custom" ? "your own cursor" : CURSORS[k]?.name || "System"}${auto ? ` (${AUTO_CURSOR[settings2.cursorAuto].toLowerCase()})` : ""}. Touch screens don't show cursors.`;
  };
  const draw = () => {
    const s = $2("#cp-q").value.toLowerCase().trim(), cur = settings2.cursor || "default", f = favs();
    const list = entries.filter(([k, c]) => (group === "All" || (group === "Favourites" ? f.includes(k) : k !== "default" && groupOf(c) === group)) && (!s || c.name.toLowerCase().includes(s) || groupOf(c).toLowerCase().includes(s)));
    $2("#cp-l").innerHTML = list.map(([k, c]) => {
      const u = k === "default" ? "" : urlOf(k), hover = k === "default" ? "" : esc2((cursorCss(k).match(/cursor:([^;}]+)/) || [])[0] || "");
      return `<div class="cp-w"><button class="cp-t" type="button" data-c="${k}" aria-pressed="${cur === k}" style="${hover}">${u ? `<img alt="" loading="lazy" src="${esc2(u)}">` : `<span class="ph">\u2196</span>`}<span>${esc2(c.name)}</span></button>${k === "default" ? "" : `<button class="cp-f" type="button" data-fav="${k}" aria-pressed="${f.includes(k)}" aria-label="${f.includes(k) ? "Remove from" : "Add to"} favourites: ${esc2(c.name)}">${f.includes(k) ? "\u2605" : "\u2606"}</button>`}</div>`;
    }).join("") + (group === "All" && !s && custom() ? `<div class="cp-w"><button class="cp-t" type="button" data-c="custom" aria-pressed="${cur === "custom"}"><img alt="" src="${esc2(custom())}"><span>Your cursor</span></button></div>` : "") || `<p class="muted">${group === "Favourites" && !s ? "Tap the \u2606 on a cursor to keep it here. \u201CChange by itself: every day\u201D picks from these." : "No cursor by that name."}</p>`;
    label();
  };
  const pick = (k) => {
    settings2.cursor = k;
    if (settings2.cursorAuto && settings2.cursorAuto !== "off") {
      settings2.cursorAuto = "off";
      $2("#cp-auto").value = "off";
      toast2("Auto-change is off, since you picked a cursor.");
    }
    saveSettings2();
    box.querySelectorAll("[data-c]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.c === k)));
    label();
  };
  $2("#cp-l").onclick = (e) => {
    const fv = e.target.closest("[data-fav]");
    if (fv) {
      const k = fv.dataset.fav, l = favs();
      settings2.cursorFavs = l.includes(k) ? l.filter((x) => x !== k) : [...l, k];
      saveSettings2();
      draw();
      return;
    }
    const b = e.target.closest("[data-c]");
    if (b) pick(b.dataset.c);
  };
  $2("#cp-q").oninput = draw;
  $2("#cp-g").onclick = (e) => {
    const b = e.target.closest("[data-g]");
    if (!b) return;
    group = b.dataset.g;
    box.querySelectorAll("[data-g]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    draw();
  };
  $2("#cp-size").onclick = (e) => {
    const b = e.target.closest("[data-z]");
    if (!b) return;
    settings2.cursorSize = +b.dataset.z;
    saveSettings2();
    box.querySelectorAll("[data-z]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  };
  $2("#cp-rand").onclick = () => {
    const l = entries.filter(([k2]) => k2 !== "default" && k2 !== settings2.cursor), [k, c] = l[Math.floor(Math.random() * l.length)];
    group = "All";
    $2("#cp-q").value = "";
    box.querySelectorAll("[data-g]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.g === "All")));
    pick(k);
    draw();
    box.querySelector(`[data-c="${k}"]`)?.scrollIntoView({ block: "nearest" });
    toast2(`Cursor: ${c.name}`);
  };
  $2("#cp-link").onchange = (e) => {
    settings2.cursorLink = e.target.value;
    saveSettings2();
  };
  $2("#cp-auto").onchange = (e) => {
    settings2.cursorAuto = e.target.value;
    saveSettings2();
    label();
  };
  $2("#cp-trail").onchange = (e) => {
    fx().trail = e.target.value;
    settings2.trail = e.target.value !== "none";
    saveSettings2();
  };
  $2("#cp-click").onchange = (e) => {
    fx().click = e.target.value;
    saveSettings2();
  };
  $2("#cp-quiet").onchange = (e) => {
    fx().quiet = e.target.checked;
    saveSettings2();
  };
  const at = (b) => {
    const r = b.getBoundingClientRect();
    return [r.left + r.width / 2, r.top - 18];
  };
  $2("#cp-try-t").onclick = (e) => {
    const v = $2("#cp-trail").value;
    if (v === "none") return toast2("Pick a trail first.");
    preview("trail", v, ...at(e.currentTarget));
  };
  $2("#cp-try-c").onclick = (e) => {
    const v = $2("#cp-click").value;
    if (v === "none") return toast2("Pick an effect first.");
    preview("click", v, ...at(e.currentTarget));
  };
  draw();
}
var SIZES, urlOf, opts;
var init_cursorpicker = __esm({
  "cursorpicker.js"() {
    SIZES = [[24, "Small"], [32, "Medium"], [48, "Large"], [64, "Huge"]];
    urlOf = (k) => cursorCss(k)?.match(/url\("([^"]+)"\)/)?.[1] || "";
    opts = (o, v) => Object.entries(o).map(([k, l]) => `<option value="${k}" ${k === v ? "selected" : ""}>${esc2(l)}</option>`).join("");
  }
});

// decorpicker.js
var decorpicker_exports = {};
__export(decorpicker_exports, {
  mountDecor: () => mountDecor
});
import { ls as ls3, esc as esc3 } from "../util.js";
import { settings as settings3, saveSettings as saveSettings3 } from "../store.js";
import { WALLPAPERS, STRENGTHS } from "../cursors.js";
function mountDecor(box) {
  const data = (w) => w.svg ? `url(&quot;data:image/svg+xml,${esc3(encodeURIComponent(w.svg))}&quot;)` : "none";
  box.innerHTML = `<style>.dc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px;margin-top:10px}.dc-t{display:grid;gap:4px;padding:5px;border-radius:10px;border:2px solid var(--line);background:var(--surface);color:inherit;font:500 11px/1.2 system-ui;text-align:center}.dc-t[aria-pressed=true]{border-color:var(--accent)}.dc-s{display:block;height:48px;border-radius:6px;overflow:hidden;background:var(--bg);position:relative}.dc-s i{position:absolute;inset:0;background:var(--ink);opacity:.45}</style>
    <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><div><strong>Wallpaper</strong><p class="muted" style="margin:2px 0 0;font-size:14px">A quiet pattern behind the app, in your theme's colours.</p></div><div class="seg" id="dc-str" role="group" aria-label="Wallpaper strength">${Object.entries(STRENGTHS).map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${+v === (settings3.wallStrength || 8)}">${l}</button>`).join("")}</div></div>
    <div class="dc-grid" id="dc-l">${Object.entries(WALLPAPERS).filter(([k, w]) => !w.xmas || ls3.get("xmasOwned", []).includes(k)).map(([k, w]) => `<button class="dc-t" type="button" data-w="${k}" aria-pressed="${(settings3.wallpaper || "none") === k}"><span class="dc-s">${w.svg ? `<i style="-webkit-mask:${data(w)} repeat;mask:${data(w)} repeat"></i>` : ""}</span>${esc3(w.name)}</button>`).join("")}</div>`;
  const $2 = (s) => box.querySelector(s), press = (sel, el) => box.querySelectorAll(sel).forEach((x) => x.setAttribute("aria-pressed", String(x === el)));
  $2("#dc-l").onclick = (e) => {
    const b = e.target.closest("[data-w]");
    if (!b) return;
    settings3.wallpaper = b.dataset.w;
    saveSettings3();
    press("[data-w]", b);
  };
  $2("#dc-str").onclick = (e) => {
    const b = e.target.closest("[data-v]");
    if (!b) return;
    settings3.wallStrength = +b.dataset.v;
    saveSettings3();
    press("#dc-str [data-v]", b);
  };
}
var init_decorpicker = __esm({
  "decorpicker.js"() {
  }
});

// __merge_entry_settings.js
import { $, $$, esc as esc4, icon, toast as toast3, fmtBytes, confirmBox as confirmBox2, getJSZip, plural, modal } from "../util.js";

// settingtabs.js
import { ls, esc, toast, confirmBox } from "../util.js";
import { settings, saveSettings, kvGet, kvSet } from "../store.js";
var TABS = [["look", "Appearance"], ["studio", "UI Studio & Dock"], ["a11y", "Accessibility"], ["sounds", "Sounds"], ["reading", "Reading"], ["browser", "Browser"], ["vn", "Visual novels"], ["winter", "Winterfest"], ["sync", "Sync and profiles"], ["data", "Data and about"]];
var tabOf = (p) => {
  const t = (p.querySelector("h3")?.textContent || "").toLowerCase(), id = p.id;
  if (p.dataset.tab) return p.dataset.tab;
  if (id === "a11y") return "a11y";
  if (/appearance/.test(t)) return "look";
  if (id === "reminder" || /reader|reminder|reading/.test(t)) return "reading";
  if (id === "sync" || id === "profiles" || id === "ai") return "sync";
  return "data";
};
var DEEP = { data: "data", profiles: "sync", reminder: "reading", sync: "sync", ai: "sync", a11y: "a11y", browser: "browser", vn: "vn", winter: "winter", winterfest: "winter", sounds: "sounds", reading: "reading", look: "look", studio: "studio", dock: "studio", uistudio: "studio" };
var row = (label, help, control) => `<div class="setting"><div><strong>${esc(label)}</strong>${help ? `<p>${esc(help)}</p>` : ""}</div>${control}</div>`;
var check = (attr, on, label) => `<label class="check" style="flex:none"><input type="checkbox" ${attr} ${on ? "checked" : ""} aria-label="${esc(label)}"></label>`;
var slider = (attr, min, max, v, label) => `<input type="range" ${attr} min="${min}" max="${max}" value="${v}" aria-label="${esc(label)}" style="width:170px">`;
async function studioPanel(p) {
  p.innerHTML = `
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px">
      <div>
        <h3 class="h3" style="margin:0">UI Studio &amp; Command Dock</h3>
        <p class="muted" style="margin:4px 0 0">Live atmosphere presets, accent colors, interface fonts, density, card surfaces, pinned quick-jump ribbon, floating dock, and screen comfort filters.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-sm" type="button" id="st-ui-focus">Focus Card</button>
        <button class="btn btn-sm" type="button" id="st-ui-note">Scratchpad</button>
        <button class="btn btn-sm" type="button" id="st-ui-zen">Zen Mode</button>
        <button class="btn btn-sm" type="button" id="st-ui-kbd">Shortcuts</button>
        <button class="btn btn-sm btn-accent" type="button" id="st-ui-drawer">Open Side Drawer</button>
        <button class="btn btn-sm" type="button" id="st-ui-reset">Reset UI</button>
      </div>
    </div>
    <div id="st-ui-mount" style="display:grid;gap:20px;max-width:720px"></div>
  `;
  p.querySelector("#st-ui-focus")?.addEventListener("click", () => window.KitsuneUIExtras?.toggleFocusCard?.(true));
  p.querySelector("#st-ui-note")?.addEventListener("click", () => window.KitsuneUIStudio?.toggleScratchpad?.(true));
  p.querySelector("#st-ui-zen")?.addEventListener("click", () => window.KitsuneUIStudio?.toggleZen?.());
  p.querySelector("#st-ui-kbd")?.addEventListener("click", () => window.KitsuneUIExtras?.toggleKbdHud?.(true));
  p.querySelector("#st-ui-drawer")?.addEventListener("click", () => window.KitsuneUIStudio?.open?.());
  p.querySelector("#st-ui-reset")?.addEventListener("click", () => window.KitsuneUIStudio?.reset?.());
  const mount = p.querySelector("#st-ui-mount");
  if (window.KitsuneUIStudio?.mountInline) {
    window.KitsuneUIStudio.mountInline(mount);
  } else {
    mount.innerHTML = `<p class="muted">UI Studio module is still loading. Try reopening this tab in a moment.</p>`;
  }
}
async function winterPanel(p) {
  p.innerHTML = `<h3 class="h3">Seasonal events</h3><p class="muted" style="margin-top:-6px">Seasonal overlays have been removed to keep Kitsune fast and clean.</p>`;
}
async function soundsPanel(p) {
  const { SOUND_PACKS, SFX_EVENTS, playSound, eventOn } = await import("../sfx.js");
  p.innerHTML = `<h3 class="h3">Sound effects</h3><p class="muted" style="margin-top:-6px">Made on your device, so nothing downloads. Tap a pack to hear it.</p><div class="chips" id="sx-p">${Object.entries(SOUND_PACKS).filter(([k]) => !["sleigh", "musicbox"].includes(k) || ls.get("xmasOwned", []).includes(k)).map(([k, l]) => `<button class="chip" type="button" data-p="${k}" aria-pressed="${(settings.uiSound || "off") === k}">${esc(l)}</button>`).join("")}</div>
    <div style="margin-top:12px">${row("Volume", "", slider('id="sx-v"', 5, 100, settings.uiSoundVol ?? 40, "Sound volume"))}${row("Pitch", "Lower or higher than the pack's normal sound.", slider('id="sx-t"', 60, 160, settings.uiSoundPitch ?? 100, "Sound pitch"))}</div>
    <h3 class="h3" style="margin-top:16px">What makes a sound</h3><div style="display:grid;gap:2px" id="sx-e">${Object.entries(SFX_EVENTS).map(([k, l]) => `<div style="display:flex;align-items:center;gap:10px;padding:5px 0;border-bottom:1px solid var(--line)"><label class="check" style="flex:1;margin:0"><input type="checkbox" data-e="${k}" ${eventOn(settings, k) ? "checked" : ""}> ${esc(l)}</label><button class="btn btn-sm" type="button" data-try="${k}" aria-label="Play: ${esc(l)}">Play</button></div>`).join("")}</div>`;
  const pack = () => {
    const k = settings.uiSound;
    return k && k !== "off" ? k : "soft";
  }, vol = () => settings.uiSoundVol ?? 40, pit = () => settings.uiSoundPitch ?? 100;
  p.querySelector("#sx-p").onclick = (e) => {
    const b = e.target.closest("[data-p]");
    if (!b) return;
    settings.uiSound = b.dataset.p;
    saveSettings();
    p.querySelectorAll("[data-p]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    if (b.dataset.p !== "off") {
      playSound("turn", b.dataset.p, vol(), pit());
      setTimeout(() => playSound("done", b.dataset.p, vol(), pit()), 300);
    }
  };
  p.querySelector("#sx-v").onchange = (e) => {
    settings.uiSoundVol = +e.target.value;
    saveSettings();
    playSound("success", pack(), vol(), pit());
  };
  p.querySelector("#sx-t").onchange = (e) => {
    settings.uiSoundPitch = +e.target.value;
    saveSettings();
    playSound("success", pack(), vol(), pit());
  };
  p.querySelector("#sx-e").addEventListener("change", (e) => {
    const k = e.target.dataset.e;
    if (!k) return;
    settings.sfxOn = { ...settings.sfxOn || {}, [k]: e.target.checked };
    saveSettings();
  });
  p.querySelector("#sx-e").addEventListener("click", (e) => {
    const b = e.target.closest("[data-try]");
    if (b) playSound(b.dataset.try, pack(), vol(), pit());
  });
}
var BROWSER = [
  ["Tabs", [["webVTabs", 0, "Vertical tabs", "Show tabs down the side."], ["webReuseTab", 0, "Reuse open tabs", "Go to a tab that already has the page."], ["webNoTabPeek", 1, "Tab previews", "Hover a tab to see what's in it."]]],
  ["Reading pages", [["webEndless", 0, "Endless pages", "Load the next page as you reach the bottom."], ["webParaFocus", 0, "Paragraph focus", "Dim everything but the paragraph you're on."], ["webMagnifier", 0, "Magnifier", "Hold to magnify part of a page."], ["webNoMinutesLeft", 1, "Minutes left", "Show an estimate on long pages."], ["webNoAge", 1, "Publication dates", "Show how old an article is."], ["webNoFootnotes", 1, "Footnote pop-ups", "Hover or tap a footnote to read it."], ["webNoTerms", 1, "Highlight search words", "Mark what you searched for on the page."], ["webNoTopBtn", 1, "Back-to-top button", "On long pages."]]],
  ["Comfort", [["webTouch", 0, "Bigger links and buttons", "Easier to tap."], ["webNoMotion", 0, "Stop page animations", "Calms moving pages."], ["webNoGestures", 1, "Swipe gestures", "Swipe from an edge to go back."], ["webDarkNight", 0, "Dark pages at night", "Darken sites after sunset."]]],
  ["Media and helpers", [["webAutoEmbed", 2, "Turn video links into players", "YouTube and other links play in the page."], ["webNoSchemaChip", 1, "Page info button", "Recipes, products and more."], ["webNoAniChip", 1, "\u201CFind this series\u201D button", "On manga and anime pages."], ["webNoComicChip", 1, "Comic reader button", "On pages that look like comics."], ["webNoEbookChip", 1, "Ebook button", "On pages with ebooks."]]],
  ["Speed and privacy", [["webProgressive", 0, "Load long pages in chunks", "Opt-in. Can help on very long pages."], ["webNoPrefetch", 1, "Load links ahead of time", "Faster clicks, slightly more data."], ["webNoBatterySaver", 1, "Battery saver", "Eases off when the battery is low."], ["webNoIndex", 1, "Remember pages for search", "Lets you search pages you've read."]]]
];
var getB = (k, mode) => {
  let v = null;
  try {
    v = localStorage.getItem("kitsune." + k);
  } catch {
  }
  return mode === 1 ? v !== "1" : mode === 2 ? v !== "0" : v === "1";
};
var setB = (k, mode, on) => {
  try {
    const key = "kitsune." + k;
    if (mode === 2) localStorage.setItem(key, on ? "1" : "0");
    else if (mode === 1 ? !on : on) localStorage.setItem(key, "1");
    else localStorage.removeItem(key);
  } catch {
  }
};
async function browserPanel(p) {
  let engines = {};
  try {
    engines = (await import("./web.js")).ENGINES || {};
  } catch {
  }
  const cur = (() => {
    try {
      return localStorage.getItem("kitsune.webEngine") || "marginalia";
    } catch {
      return "marginalia";
    }
  })();
  p.innerHTML = `<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:6px"><h3 class="h3" style="margin:0">Browser</h3><a class="btn btn-sm" href="#web">Open Browser</a></div>${row("Search engine", "Used when you type something that isn't a web address.", `<select class="field" id="br-e" aria-label="Search engine" style="max-width:220px">${Object.entries(engines).map(([k, x]) => `<option value="${esc(k)}" ${k === cur ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select>`)}${BROWSER.map(([g, l]) => `<h3 class="h3" style="margin-top:16px">${esc(g)}</h3>${l.map(([k, m, n, h]) => row(n, h, check(`data-b="${k}" data-m="${m}"`, getB(k, m), n))).join("")}`).join("")}<p class="muted" style="font-size:13px;margin-bottom:0">Changes apply the next time a page loads.</p>`;
  p.querySelector("#br-e")?.addEventListener("change", (e) => {
    try {
      localStorage.setItem("kitsune.webEngine", e.target.value);
    } catch {
    }
    toast("Search engine changed.");
  });
  p.addEventListener("change", (e) => {
    const k = e.target.dataset.b;
    if (k) setB(k, +e.target.dataset.m, e.target.checked);
  });
}
async function vnPanel(p) {
  const [V, C, O] = await Promise.all([import("./vn.js"), import("../vn-engine.js"), import("../originals.js")]), P = settings.vn ||= { speed: 45, size: 20, box: 82, auto: 50, voice: false };
  if (P.choices === void 0) P.choices = true;
  const all = await kvGet("vnSaves", {}) || {}, list = Object.values(all), cat = V.vnCatalog(), db = await V.loadCast(), allowed = /* @__PURE__ */ new Set(["kitsune", ...cat.map((x) => x.sid).filter(Boolean)]), names = Object.keys(db).filter((k) => allowed.has(k.split(":")[0])), series = { kitsune: "Kitsune Originals", ...Object.fromEntries(O.SERIES.map((s) => [s.id, s.title])) };
  const tog = (k, n, h, dflt = true) => row(n, h, check(`data-v="${k}"`, P[k] === void 0 ? dflt : P[k] !== false && !!P[k], n)), rng = (k, n, a, z) => row(n, "", slider(`data-r="${k}"`, a, z, P[k] ?? 50, n));
  p.innerHTML = `<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:6px"><h3 class="h3" style="margin:0">Visual novels</h3><a class="btn btn-sm" href="#vn">Open visual novels</a></div>
    <p class="muted" style="margin:4px 0 10px">${cat.length} titles \xB7 ${list.length} started \xB7 ${list.filter((x) => x.done).length} finished \xB7 ${list.reduce((a, x) => a + Object.keys(x.endings || {}).length, 0)} endings found</p>
    ${rng("speed", "Text speed", 5, 100)}${rng("auto", "Auto-play speed", 5, 100)}${rng("size", "Text size", 14, 34)}${rng("box", "Text box opacity", 20, 100)}
    ${tog("choices", "Choices", "Turn off to read straight through.")}${tog("cast", "Show characters", "Hide portraits for a plain text-and-scene view.")}${tog("outfits", "Outfits change with the scene", "Coats in the snow, campus jackets at school, and so on.")}${tog("poses", "Character poses", "Characters tilt and look around as they talk.")}${tog("weather", "Rain, snow and embers", "Moving weather on the scenes.")}${tog("voice", "Read aloud", "Uses your device's voices.", false)}
    <h3 class="h3" style="margin-top:16px">Character gallery</h3><p class="muted" style="margin-top:-6px">${names.length} characters, each with their own design, in ${Object.keys(C.OUTFITS).length} outfits, ${Object.keys(C.MOODS).length} expressions and ${Object.keys(C.POSES).length} poses.</p>
    <div style="display:flex;gap:6px;flex-wrap:wrap"><input class="field" type="search" id="vg-q" placeholder="Search characters" aria-label="Search characters" style="flex:1 1 160px"><select class="field" id="vg-s" aria-label="Series"><option value="">All series</option>${[...allowed].map((s) => `<option value="${esc(s)}">${esc(series[s] || s)}</option>`).join("")}</select></div>
    <div id="vg-big" hidden style="margin-top:10px;padding:10px;border:1px solid var(--line);border-radius:12px"></div><div id="vg-l" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:6px;max-height:380px;overflow:auto;margin-top:10px"></div>
    <div style="margin-top:14px">${row("Reset visual novel progress", "Clears saves, choices and endings. Your stories stay.", `<button class="btn" type="button" id="vg-reset">Reset\u2026</button>`)}</div>`;
  p.addEventListener("change", (e) => {
    const k = e.target.dataset.v;
    if (k) {
      P[k] = e.target.checked;
      saveSettings();
    }
    const r = e.target.dataset.r;
    if (r) {
      P[r] = +e.target.value;
      saveSettings();
    }
  });
  const label = (k) => k.slice(k.indexOf(":") + 1);
  let shown = 60;
  const draw = () => {
    const q = p.querySelector("#vg-q").value.toLowerCase().trim(), s = p.querySelector("#vg-s").value, l = names.filter((k) => (!s || k.startsWith(s + ":")) && (!q || label(k).toLowerCase().includes(q)));
    p.querySelector("#vg-l").innerHTML = l.slice(0, shown).map((k) => `<button type="button" data-c="${esc(k)}" style="all:unset;box-sizing:border-box;cursor:pointer;text-align:center;font:600 11px/1.2 system-ui;padding:4px;border-radius:8px;border:1px solid var(--line)"><span style="display:block;height:96px;overflow:hidden">${C.characterSvg(label(k), db[k], "calm", {})}</span>${esc(label(k))}</button>`).join("") + (l.length > shown ? `<button class="btn btn-sm" type="button" id="vg-more" style="grid-column:1/-1">Show more (${l.length - shown})</button>` : "") || `<p class="muted">No one by that name.</p>`;
  };
  const big = (k) => {
    const b = p.querySelector("#vg-big"), d = db[k];
    let st = { mood: "calm", outfit: d.f || "casual", pose: "front" };
    const seg = (name, o) => `<div class="chips" data-g="${name}" style="margin-top:6px">${Object.entries(o).map(([v, t]) => `<button class="chip" type="button" data-x="${v}" aria-pressed="${st[name] === v}" style="padding:3px 9px;font-size:12px">${esc(t)}</button>`).join("")}</div>`;
    const pic = () => {
      b.querySelector("#vg-pic").innerHTML = C.characterSvg(label(k), d, st.mood, { outfit: st.outfit, pose: st.pose });
    };
    b.hidden = false;
    b.innerHTML = `<div style="display:flex;gap:12px;flex-wrap:wrap"><div id="vg-pic" style="width:170px;height:238px;flex:none;background:rgba(127,127,160,.14);border-radius:10px;overflow:hidden"></div><div style="flex:1;min-width:190px"><b>${esc(label(k))}</b> <small class="muted">${esc(series[k.split(":")[0]] || "")}</small>${seg("mood", C.MOODS)}${seg("outfit", C.OUTFITS)}${seg("pose", C.POSES)}</div></div>`;
    pic();
    b.onclick = (e) => {
      const x = e.target.closest("[data-x]");
      if (!x) return;
      const g = x.closest("[data-g]");
      st[g.dataset.g] = x.dataset.x;
      g.querySelectorAll("[data-x]").forEach((y) => y.setAttribute("aria-pressed", String(y === x)));
      pic();
    };
    b.scrollIntoView({ block: "nearest" });
  };
  p.querySelector("#vg-q").oninput = () => {
    shown = 60;
    draw();
  };
  p.querySelector("#vg-s").onchange = () => {
    shown = 60;
    draw();
  };
  p.querySelector("#vg-l").onclick = (e) => {
    if (e.target.closest("#vg-more")) {
      shown += 60;
      return draw();
    }
    const c = e.target.closest("[data-c]");
    if (c) big(c.dataset.c);
  };
  p.querySelector("#vg-reset").onclick = async () => {
    if (await confirmBox("Reset visual novel progress?", "This deletes all your visual novel saves, choices and endings on this device. It can't be undone.", "Reset")) {
      kvSet("vnSaves", {});
      toast("Visual novel progress cleared.");
      vnPanel(p);
    }
  };
  draw();
}
function mountTabs(view, params = []) {
  const box = view.querySelector(".settings");
  if (!box) return;
  for (const [id] of [["sounds"], ["browser"], ["vn"], ["winter"]]) {
    const p = document.createElement("div");
    p.className = "panel";
    p.id = "st-" + id;
    p.dataset.tab = id;
    p.innerHTML = `<p class="muted" style="margin:0">Loading\u2026</p>`;
    box.append(p);
  }
  const bar = document.createElement("div");
  bar.className = "chips settings-tabs";
  bar.setAttribute("role", "tablist");
  bar.setAttribute("aria-label", "Settings sections");
  bar.innerHTML = TABS.map(([key, label]) => `<button class="chip" type="button" role="tab" id="st-tab-${key}" aria-controls="st-section-${key}" data-st="${key}">${esc(label)}</button>`).join("");
  box.prepend(bar);
  const sections = new Map(TABS.map(([key]) => {
    const section = document.createElement("div");
    section.className = "settings-section";
    section.id = "st-section-" + key;
    section.setAttribute("role", "tabpanel");
    section.setAttribute("aria-labelledby", "st-tab-" + key);
    section.tabIndex = 0;
    box.append(section);
    return [key, section];
  }));
  const placePanels = () => {
    for (const panel of box.querySelectorAll(":scope > .panel")) sections.get(tabOf(panel))?.append(panel);
  };
  placePanels();
  new MutationObserver(placePanels).observe(box, { childList: true });
  const tabs = [...bar.querySelectorAll("[role=tab]")];
  const loaded = /* @__PURE__ */ new Set();
  const loaders = { studio: studioPanel, sounds: soundsPanel, browser: browserPanel, vn: vnPanel, winter: winterPanel };
  const open = (key) => {
    try {
      sessionStorage.setItem("kitsune.settingsTab", key);
    } catch {
    }
    for (const tab of tabs) {
      const selected = tab.dataset.st === key;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      sections.get(tab.dataset.st).hidden = !selected;
    }
    if (!loaders[key] || loaded.has(key)) return;
    loaded.add(key);
    const panel = box.querySelector("#st-" + key) || sections.get(key);
    if (!panel) return;
    loaders[key](panel).catch((error) => {
      if (!panel) return;
      panel.innerHTML = `<p class="muted" role="status">${esc(error.message)}</p><button class="btn" type="button">Retry</button>`;
      panel.querySelector("button").onclick = () => open(key);
      loaded.delete(key);
    });
  };
  bar.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-st]");
    if (tab) {
      open(tab.dataset.st);
      window.scrollTo({ top: 0 });
    }
  });
  bar.addEventListener("keydown", (event) => {
    const index = tabs.indexOf(event.target);
    if (index < 0) return;
    const next = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
    if (typeof next !== "number") return;
    event.preventDefault();
    event.target.tabIndex = -1;
    tabs[next].tabIndex = 0;
    tabs[next].focus();
  });
  bar.addEventListener("focusout", (event) => {
    if (bar.contains(event.relatedTarget)) return;
    for (const tab of tabs) tab.tabIndex = tab.getAttribute("aria-selected") === "true" ? 0 : -1;
  });
  let initial = DEEP[params[0]];
  if (!initial) {
    try {
      initial = sessionStorage.getItem("kitsune.settingsTab");
    } catch {
    }
  }
  open(sections.has(initial) ? initial : "look");
}

// __merge_entry_settings.js
import { settings as settings4, saveSettings as saveSettings4, ACCENTS, DEFAULT_SETTINGS, lib, idb, kvFlush, loadLibrary, kvGet as kvGet2, kvSet as kvSet2 } from "../store.js";
import { setCrumbs, showShortcuts } from "../main.js";
import { WALLPAPER_PRESETS, applyWallpaper } from "../wallpapers.js";
var imageChoices = WALLPAPER_PRESETS;
var iconChoices = ["default", "fox", "moon", "sakura", "star", "book", "cat", "torii", "tea", "crystal", "lantern", "koi", "kitsune", "cloud", "mushroom", "bell", "wave", "plum", "tanuki", "leaf", "foxmask", "crane", "sun", "planet", "mask", "potion", "scroll", "mountain", "panda", "gem", "sword", "key", "lanternfish", "fan", "orb", "cherry", "pine", "bunny", "comet", "turtle", "flower", "inkstone", "acorn", "lanterns", "whale", "peony", "firefly", "bellflower", "starfish", "origami-fox", "crescent", "teapot", "ribbon", "pinecone", "tengu", "lanterncat", "maneki", "shrinebell", "firewheel", "swan", "catbus", "moonrabbit", "sakura-crest", "bookfox", "lucky-koi", "moth", "fox-tail", "maneki-paw", "bluejay", "moon-cake", "brush", "tidepool", "windchime", "tsubaki", "foxbell", "paperboat", "firework", "acornfox", "red-panda", "lantern-moth", "fox-knot", "moon-shell", "hummingbird", "taiko", "tanuki-mask", "fox-lantern", "sakura-rain", "crane-fan", "koi-wave", "paper-star", "foxglove", "paper-crane", "copper-kettle", "rain-cloud", "moss-bell", "moon-moth", "plum-branch", "star-compass", "coral-shell", "tea-whisk", "snow-owl", "lantern-boat", "tea-moon", "silver-koi", "foxglove-bud", "rainy-window", "tiny-torii", "plum-star", "blue-crane", "lantern-berry", "moon-petal", "river-otter", "tea-cup", "paper-lantern", "violet-comet", "pearl-crane", "tiny-mushroom", "cloud-koi", "mossy-fox", "starlight-orbit", "sakura-teapot", "crane-cloud", "coral-lantern", "jade-turtle", "moonlit-bell", "berry-moth", "teal-kingfisher", "maple-acorn", "moonlit-shrine", "soda-star", "wisteria-wing", "red-camellia", "paper-kitsune", "cloudberry-bell", "rain-lily", "emberglass", "blue-heron", "persimmon", "moonwell", "wisteria-river", "citrus-tea", "rooftop-star", "koi-morning", "cedar-lantern", "foxglove-book", "tidal-moon", "maple-steam", "seafoam-house", "saffron-tram", "mist-harbor", "plum-bridge", "origami-sea", "snowbell", "copper-koi", "moon-pavilion", "jade-rain", "velvet-rose", "cloudberry-hill", "obsidian-falls", "sakura-ferry", "amber-clock", "mint-studio", "starling-scope", "coral-globe", "rainbow-koi", "midnight-apoth", "sakura-snow", "copper-canal", "lavender-radio", "moss-library", "blue-planet", "peach-market", "fern-frost", "kintsugi-night"];
var studioPresets = [
  { id: "sakura-evening", name: "Sakura evening", wallpaper: "sakura", favicon: "sakura" },
  { id: "lantern-market", name: "Lantern market", wallpaper: "nightmarket", favicon: "lantern" },
  { id: "moon-garden", name: "Moon garden", wallpaper: "moonflowers", favicon: "moon" },
  { id: "deep-orbit", name: "Deep orbit", wallpaper: "deep-space", favicon: "star-compass" },
  { id: "matcha-pond", name: "Matcha pond", wallpaper: "matcha", favicon: "koi" },
  { id: "quiet-snow", name: "Quiet snowfall", wallpaper: "quiet-snow", favicon: "blue-crane" },
  { id: "copper-dusk", name: "Copper dusk", wallpaper: "copper", favicon: "moonlit-bell" },
  { id: "wisteria-night", name: "Wisteria night", wallpaper: "wisteria", favicon: "tengu" }
];
function mountImageChoices(root) {
  if (!root) return;
  const current = () => settings4.wallpaper || "";
  const currentWallPreview = () => {
    const preset = imageChoices.find(([id]) => id === current());
    if (preset) return preset[2];
    if (current().startsWith("saved:")) {
      const saved = (settings4.savedWallpapers || []).find((item) => item.id === current().slice(6));
      if (saved) return `center/cover url("${saved.data}")`;
    }
    if (current().startsWith("custom:")) return `center/cover url("${current().slice(7)}")`;
    return "var(--surface)";
  };
  const fav = () => settings4.faviconChoice || "default";
  const favoriteIcons = () => new Set(settings4.favoriteIcons || []);
  const favoriteBackgrounds = () => new Set(settings4.favoriteBackgrounds || []);
  let wallSearch = "", wallCategory = "all", wallSort = "gallery", wallLimit = 60;
  let iconSearch = "", iconCategory = "all", iconSort = "gallery";
  const wallGroup = (name) => {
    const n = name.toLowerCase();
    if (/coast|cove|bay|sea|marina|tide|reef|ocean|beach|shore|harbor|ferry|lighthouse|waterfront|driftwood|canal|riverbank|waterfall|salt.flat/.test(n)) return "coast";
    if (/city|street|station|rooftop|alley|arcade|market|train|tram|cafe|café|bookshop|terminal|observatory|bazaar|depot|courier/.test(n)) return "urban";
    if (/forest|garden|grove|river|bamboo|moss|jade|orchid|maple|meadow|pond|greenhouse|orchard|cottage|fern|glen|marsh|cedar|wildflower|lily.pad/.test(n)) return "nature";
    if (/night|moon|star|dusk|midnight|aurora|firefly|lantern|space|velvet|blue.hour|planetarium|starlight/.test(n)) return "night";
    if (/paper|washi|ink|manga|comic|origami|tatami|library|tea|candle|scroll|postcard|stationery|almanac|book|porcelain/.test(n)) return "paper";
    if (/rose|sakura|plum|peach|strawberry|candy|marshmallow|lilac|lavender|pearl|opal|cloud|flower|hydrangea|berry/.test(n)) return "soft";
    return "color";
  };
  const wallChoices = () => {
    const q = wallSearch.trim().toLowerCase(), favorites = favoriteBackgrounds();
    return [...imageChoices].filter(([id, name]) => (!q || name.toLowerCase().includes(q)) && (wallCategory === "favorites" ? favorites.has(id) : wallCategory === "all" || wallGroup(name) === wallCategory)).sort((a, b) => wallSort === "favorites" ? Number(favorites.has(b[0])) - Number(favorites.has(a[0])) : wallSort === "recent" ? ((settings4.recentWallpapers || []).indexOf(a[0]) < 0 ? 999 : (settings4.recentWallpapers || []).indexOf(a[0])) - ((settings4.recentWallpapers || []).indexOf(b[0]) < 0 ? 999 : (settings4.recentWallpapers || []).indexOf(b[0])) : 0);
  };
  const filterWallcards = () => {
    const q = wallSearch.trim().toLowerCase(), favorites = favoriteBackgrounds();
    root.querySelectorAll("[data-wall-item]").forEach((el) => {
      el.hidden = !el.dataset.wallItem.includes(q) || (wallCategory === "favorites" ? !favorites.has(el.dataset.wall) : wallCategory !== "all" && el.dataset.wallGroup !== wallCategory);
    });
  };
  const iconGroup = (id) => /fox|cat|koi|tanuki|crane|panda|bunny|whale|turtle|swan|fish|jay|moth/.test(id) ? "creatures" : /sakura|plum|leaf|flower|peony|pine|acorn|bellflower|firefly|cherry|pinecone/.test(id) ? "nature" : /moon|star|sun|planet|comet|crescent|orb/.test(id) ? "sky" : "symbols";
  const filterIconcards = () => {
    const q = iconSearch.trim().toLowerCase(), favorites = favoriteIcons();
    root.querySelectorAll("[data-icon-item]").forEach((el) => {
      el.hidden = !el.dataset.iconItem.includes(q) || (iconCategory === "favorites" ? !favorites.has(el.dataset.iconItem) : iconCategory !== "all" && el.dataset.iconGroup !== iconCategory);
    });
  };
  const render2 = (restoreFocus = false) => {
    const active = restoreFocus ? document.activeElement : null;
    const focusSelector = active?.matches?.("[data-wall-search]") ? "[data-wall-search]" : active?.matches?.("[data-wall-category]") ? "[data-wall-category]" : active?.matches?.("[data-wall-sort]") ? "[data-wall-sort]" : active?.matches?.("[data-icon-search]") ? "[data-icon-search]" : active?.matches?.("[data-icon-category]") ? "[data-icon-category]" : active?.matches?.("[data-icon-sort]") ? "[data-icon-sort]" : null;
    const selectionStart = active?.selectionStart, selectionEnd = active?.selectionEnd;
    root.innerHTML = `<div class="muted" style="font-size:12px;margin:0 0 7px">Background gallery \xB7 ${imageChoices.length} designs${current() ? ` \xB7 Selected: ${imageChoices.find(([id]) => id === current())?.[1] || (settings4.savedWallpapers || []).find((item) => `saved:${item.id}` === current())?.name || "Custom background"}` : ""}</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px">${wallChoices().slice(0, wallLimit).map(([id, name, bg]) => `<div data-wall-item="${name.toLowerCase()}" data-wall-group="${wallGroup(name)}" data-wall="${id}" style="position:relative;border:2px solid ${current() === id ? "var(--accent)" : "var(--line)"};border-radius:10px;overflow:hidden"><button type="button" data-wall-select="${id}" aria-pressed="${current() === id}" style="display:block;width:100%;min-width:0;padding:0;border:0;background:var(--surface);color:var(--ink);text-align:left"><span style="display:block;height:58px;background:${bg}"></span><span style="display:block;padding:6px 8px;font-size:12px">${name}</span></button><button type="button" data-wall-fav="${id}" aria-pressed="${favoriteBackgrounds().has(id)}" aria-label="${favoriteBackgrounds().has(id) ? "Remove" : "Add"} ${name} ${favoriteBackgrounds().has(id) ? "from" : "to"} favorites" title="${favoriteBackgrounds().has(id) ? "Remove from" : "Add to"} favorites" style="position:absolute;top:4px;right:4px;width:28px;height:28px;border:0;border-radius:50%;background:var(--surface);color:${favoriteBackgrounds().has(id) ? "#d58a18" : "var(--ink)"};box-shadow:var(--shadow-1)">${favoriteBackgrounds().has(id) ? "\u2605" : "\u2606"}</button></div>`).join("")}</div>${wallChoices().length > wallLimit ? `<div style="text-align:center;margin:10px 0"><button class="btn btn-sm" type="button" data-wall-more>Load more backgrounds (${wallChoices().length - wallLimit} remaining)</button></div>` : ""}<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn btn-sm" type="button" data-wall="">Clear background</button><button class="btn btn-sm" type="button" data-wall-step="-1" aria-label="Previous background" aria-keyshortcuts="ArrowLeft">Previous</button><button class="btn btn-sm" type="button" data-wall-step="1" aria-label="Next background" aria-keyshortcuts="ArrowRight">Next</button><button class="btn btn-sm" type="button" data-wall-random>Surprise me</button><button class="btn btn-sm" type="button" data-wall-favorite-random>Shuffle favorites</button><button class="btn btn-sm" type="button" data-wall-daily>Today\u2019s background</button><span aria-label="Current background preview" title="${imageChoices.find(([id]) => id === current())?.[1] || "Custom or uploaded background"}" style="display:inline-flex;align-items:center;gap:6px;padding:3px 8px;border:1px solid var(--line);border-radius:8px;font-size:12px"><span aria-hidden="true" style="width:30px;height:22px;border-radius:5px;background:${currentWallPreview()}"></span>${imageChoices.find(([id]) => id === current())?.[1] || "Custom background"}</span><label class="btn btn-sm" style="position:relative;overflow:hidden">Upload background<input type="file" data-upload="wall" accept="image/*" multiple style="position:absolute;inset:0;opacity:0;cursor:pointer"></label><label class="muted" style="font-size:12px;display:flex;align-items:center;gap:5px">Image fit<select class="field" data-wall-fit style="width:auto;padding:5px"><option value="cover" ${settings4.wallpaperFit !== "contain" ? "selected" : ""}>Fill screen</option><option value="contain" ${settings4.wallpaperFit === "contain" ? "selected" : ""}>Show full image</option></select></label><label class="muted" style="font-size:12px;display:flex;align-items:center;gap:5px">Position<select class="field" data-wall-pos style="width:auto;padding:5px"><option value="center" ${!settings4.wallpaperPosition || settings4.wallpaperPosition === "center" ? "selected" : ""}>Center</option><option value="top" ${settings4.wallpaperPosition === "top" ? "selected" : ""}>Top</option><option value="bottom" ${settings4.wallpaperPosition === "bottom" ? "selected" : ""}>Bottom</option><option value="left" ${settings4.wallpaperPosition === "left" ? "selected" : ""}>Left</option><option value="right" ${settings4.wallpaperPosition === "right" ? "selected" : ""}>Right</option></select></label><label class="muted" style="font-size:12px;display:flex;align-items:center;gap:5px">Zoom <input data-wall-zoom type="range" min="50" max="180" step="5" value="${settings4.wallpaperZoom || 100}" style="width:90px"><span>${settings4.wallpaperZoom || 100}%</span></label><label class="muted" style="font-size:12px;display:flex;align-items:center;gap:5px">Dim <input data-wall-dim type="range" min="0" max="70" step="5" value="${settings4.wallpaperDim || 0}" style="width:90px"><span>${settings4.wallpaperDim || 0}%</span></label></div><div class="muted" style="font-size:12px;margin:16px 0 7px">Favicon gallery \xB7 ${iconChoices.length - 1} icon designs \xB7 Selected: ${fav() === "default" ? "Default" : fav() === "custom" ? "Custom upload" : fav()}</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 8px"><input class="field" type="search" data-icon-search placeholder="Search icons" value="${iconSearch}" style="max-width:220px"><select class="field" data-icon-category style="width:auto"><option value="all" ${iconCategory === "all" ? "selected" : ""}>All icons</option><option value="favorites" ${iconCategory === "favorites" ? "selected" : ""}>Favorites</option><option value="creatures" ${iconCategory === "creatures" ? "selected" : ""}>Creatures</option><option value="nature" ${iconCategory === "nature" ? "selected" : ""}>Nature</option><option value="sky" ${iconCategory === "sky" ? "selected" : ""}>Sky &amp; space</option><option value="symbols" ${iconCategory === "symbols" ? "selected" : ""}>Objects &amp; symbols</option></select><button class="btn btn-sm" type="button" data-icon-step="-1" aria-label="Previous favicon" aria-keyshortcuts="ArrowLeft">Previous icon</button><button class="btn btn-sm" type="button" data-icon-step="1" aria-label="Next favicon" aria-keyshortcuts="ArrowRight">Next icon</button><button class="btn btn-sm" type="button" data-icon-random>Surprise me</button><select class="field" data-icon-sort aria-label="Icon order" style="width:auto"><option value="gallery" ${iconSort === "gallery" ? "selected" : ""}>Gallery order</option><option value="favorites" ${iconSort === "favorites" ? "selected" : ""}>Favorites first</option><option value="recent" ${iconSort === "recent" ? "selected" : ""}>Recently used</option></select></div><div style="display:flex;gap:8px;flex-wrap:wrap">${[...iconChoices].sort((a, b) => iconSort === "favorites" ? Number(favoriteIcons().has(b)) - Number(favoriteIcons().has(a)) : iconSort === "recent" ? ((settings4.recentFavicons || []).indexOf(a) < 0 ? 999 : (settings4.recentFavicons || []).indexOf(a)) - ((settings4.recentFavicons || []).indexOf(b) < 0 ? 999 : (settings4.recentFavicons || []).indexOf(b)) : 0).map((id) => `<div data-icon-item="${id}" data-icon-group="${iconGroup(id)}" style="display:inline-flex;gap:2px"><button class="btn btn-sm" type="button" data-icon="${id}" aria-pressed="${fav() === id}" title="Use ${id}">${iconPreview(id)} ${id[0].toUpperCase() + id.slice(1)}${fav() === id ? " \u2713" : ""}</button><button class="btn btn-sm" type="button" data-icon-fav="${id}" aria-pressed="${favoriteIcons().has(id)}" aria-label="${favoriteIcons().has(id) ? "Remove" : "Add"} ${id} ${favoriteIcons().has(id) ? "from" : "to"} favorites" title="${favoriteIcons().has(id) ? "Remove from" : "Add to"} favorites">${favoriteIcons().has(id) ? "\u2605" : "\u2606"}</button></div>`).join("")}</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><label class="btn btn-sm" style="position:relative;overflow:hidden">Upload favicon<input type="file" data-upload="icon" accept="image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon" multiple style="position:absolute;inset:0;opacity:0;cursor:pointer"></label><button class="btn btn-sm" type="button" data-icon="default">Reset icon</button></div>`;
    root.insertAdjacentHTML("afterbegin", `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px"><input class="field" type="search" data-wall-search placeholder="Search backgrounds" value="${wallSearch}" style="max-width:220px"><select class="field" data-wall-category style="width:auto"><option value="all" ${wallCategory === "all" ? "selected" : ""}>All styles</option><option value="favorites" ${wallCategory === "favorites" ? "selected" : ""}>Favorites</option><option value="nature" ${wallCategory === "nature" ? "selected" : ""}>Nature</option><option value="coast" ${wallCategory === "coast" ? "selected" : ""}>Coastal</option><option value="urban" ${wallCategory === "urban" ? "selected" : ""}>City &amp; town</option><option value="night" ${wallCategory === "night" ? "selected" : ""}>Night</option><option value="paper" ${wallCategory === "paper" ? "selected" : ""}>Paper &amp; ink</option><option value="soft" ${wallCategory === "soft" ? "selected" : ""}>Soft colors</option><option value="color" ${wallCategory === "color" ? "selected" : ""}>Other palettes</option></select><select class="field" data-wall-sort aria-label="Background order" style="width:auto"><option value="gallery" ${wallSort === "gallery" ? "selected" : ""}>Gallery order</option><option value="favorites" ${wallSort === "favorites" ? "selected" : ""}>Favorites first</option><option value="recent" ${wallSort === "recent" ? "selected" : ""}>Recently used</option></select></div>`);
    filterWallcards();
    filterIconcards();
    const looks = settings4.savedLooks || [];
    root.insertAdjacentHTML("afterbegin", `<section style="margin:0 0 14px;padding:12px;border:1px solid var(--line);border-radius:12px"><strong>Quick looks</strong><div class="muted" style="font-size:12px;margin:3px 0 9px">Apply a coordinated background and favicon, then save it to your collection.</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${studioPresets.map((preset) => {
      const bg = imageChoices.find(([id]) => id === preset.wallpaper)?.[2] || "var(--surface)";
      return `<div style="display:flex;align-items:center;gap:6px;padding:7px;border:1px solid var(--line);border-radius:9px"><span aria-hidden="true" style="width:30px;height:30px;flex:0 0 30px;border-radius:7px;background:${bg}"></span><span style="font-size:12px;flex:1">${preset.name}</span><button class="btn btn-sm" type="button" data-studio-apply="${preset.id}" aria-label="Apply ${preset.name}">Apply</button><button class="btn btn-sm" type="button" data-studio-save="${preset.id}" aria-label="Save ${preset.name}">Save</button></div>`;
    }).join("")}</div></section>`);
    root.insertAdjacentHTML("beforeend", `<section style="margin:14px 0;padding:12px;border:1px solid var(--line);border-radius:12px"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap"><div><strong>Saved looks</strong><div class="muted" style="font-size:12px">Pair a background with a favicon for quick switching.</div></div><div style="display:flex;gap:6px"><button class="btn btn-sm" type="button" data-look-save ${looks.length >= 12 ? "disabled" : ""}>Save current look</button><button class="btn btn-sm" type="button" data-look-export>Export looks</button><label class="btn btn-sm" style="position:relative;overflow:hidden">Import looks<input type="file" data-look-import accept="application/json,.json" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label></div></div>${looks.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${looks.map((look) => `<div style="display:flex;align-items:center;gap:6px;padding:6px 8px;border:1px solid var(--line);border-radius:9px"><span aria-hidden="true" style="display:inline-block;width:26px;height:26px;border-radius:6px;background:${imageChoices.find(([id]) => id === look.wallpaper)?.[2] || (look.wallpaper?.startsWith("saved:") ? `center/cover url('${(settings4.savedWallpapers || []).find((w) => w.id === look.wallpaper.slice(6))?.data || ""}')` : "var(--surface)")}"></span><span style="font-size:12px;max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc4(look.name)}</span><button type="button" class="btn btn-sm" data-look-apply="${look.id}">Apply</button><button type="button" class="btn btn-sm" data-look-rename="${look.id}">Rename</button><button type="button" class="btn btn-sm" data-look-duplicate="${look.id}">Duplicate</button><button type="button" class="btn btn-sm" data-look-delete="${look.id}" aria-label="Delete ${esc4(look.name)}">\xD7</button></div>`).join("")}</div>` : ""}</section><div style="display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 4px"><button class="btn btn-sm" type="button" data-wall-library-export>Export saved image collection</button><label class="btn btn-sm" style="position:relative;overflow:hidden">Import saved image collection<input type="file" data-wall-import accept="application/json,.json" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label></div>`);
    const saved = settings4.savedWallpapers || [];
    if (saved.length) root.insertAdjacentHTML("beforeend", `<h4 class="h3" style="margin:18px 0 8px">My uploaded backgrounds \xB7 ${saved.length}/20 \xB7 ${(saved.reduce((sum, w) => sum + Math.floor((w.data?.length || 0) * 0.75), 0) / 1048576).toFixed(1)} MB</h4><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${saved.map((w) => `<div style="border:1px solid var(--line);border-radius:10px;overflow:hidden"><button type="button" data-wall="saved:${w.id}" aria-pressed="${current() === `saved:${w.id}`}" style="width:100%;padding:0;border:0;background:var(--surface);color:var(--ink);text-align:left"><span style="display:block;height:66px;background:center/cover url('${w.data}')"></span><span style="display:block;padding:6px 8px;font-size:12px">${esc4(w.name)}</span></button><div style="display:flex;gap:5px;padding:0 6px 6px"><button class="btn btn-sm" type="button" data-wall-export="${w.id}">Export</button><button class="btn btn-sm" type="button" data-wall-rename="${w.id}">Rename</button><button class="btn btn-sm" type="button" data-wall-duplicate="${w.id}">Duplicate</button><button class="btn btn-sm" type="button" data-wall-remove="${w.id}">Remove</button></div></div>`).join("")}</div>`);
    const savedFavicons = settings4.savedFavicons || [];
    if (savedFavicons.length) root.insertAdjacentHTML("beforeend", `<h4 class="h3" style="margin:18px 0 8px">My uploaded favicons \xB7 ${savedFavicons.length}/12</h4><div style="display:flex;gap:8px;flex-wrap:wrap">${savedFavicons.map((item) => `<div style="display:flex;align-items:center;gap:6px;padding:6px;border:1px solid var(--line);border-radius:9px"><img src="${item.data}" alt="" width="32" height="32" style="object-fit:contain;border-radius:6px"><span style="font-size:12px;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc4(item.name)}</span><button class="btn btn-sm" type="button" data-custom-favicon="${item.id}">Use</button><button class="btn btn-sm" type="button" data-custom-favicon-remove="${item.id}" aria-label="Remove ${esc4(item.name)}">\xD7</button></div>`).join("")}</div>`);
    root.insertAdjacentHTML("beforeend", `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px"><label class="muted" style="font-size:12px;display:flex;align-items:center;gap:6px">Auto rotate<select class="field" data-wall-rotation style="width:auto;padding:5px"><option value="off" ${!settings4.wallpaperRotation || settings4.wallpaperRotation === "off" ? "selected" : ""}>Off</option><option value="quarterHour" ${settings4.wallpaperRotation === "quarterHour" ? "selected" : ""}>Every 15 minutes</option><option value="hourly" ${settings4.wallpaperRotation === "hourly" ? "selected" : ""}>Hourly</option><option value="daily" ${settings4.wallpaperRotation === "daily" ? "selected" : ""}>Daily</option></select></label><label class="muted" style="font-size:12px;display:flex;align-items:center;gap:5px"><input type="checkbox" data-wall-rotation-favorites ${settings4.wallpaperRotationFavorites ? "checked" : ""}> Rotate favorites only</label></div>`);
    root.insertAdjacentHTML("beforeend", `<label class="muted" style="font-size:12px;display:flex;align-items:center;gap:6px;margin-top:8px">Background scroll behavior<select class="field" data-wall-attachment style="width:auto;padding:5px"><option value="fixed" ${settings4.wallpaperAttachment !== "scroll" ? "selected" : ""}>Stay in place</option><option value="scroll" ${settings4.wallpaperAttachment === "scroll" ? "selected" : ""}>Move with page</option></select></label><label class="muted" style="font-size:12px;display:flex;align-items:center;gap:6px;margin-top:8px">Color wash<select class="field" data-wall-tint style="width:auto;padding:5px"><option value="none" ${!settings4.wallpaperTint || settings4.wallpaperTint === "none" ? "selected" : ""}>None</option><option value="warm" ${settings4.wallpaperTint === "warm" ? "selected" : ""}>Warm glow</option><option value="rose" ${settings4.wallpaperTint === "rose" ? "selected" : ""}>Rose haze</option><option value="ocean" ${settings4.wallpaperTint === "ocean" ? "selected" : ""}>Ocean glass</option><option value="moss" ${settings4.wallpaperTint === "moss" ? "selected" : ""}>Moss light</option><option value="custom" ${settings4.wallpaperTint === "custom" ? "selected" : ""}>Custom color</option></select></label><label class="muted" style="font-size:12px;display:flex;align-items:center;gap:6px;margin-top:8px">Wash color <input type="color" data-wall-tint-color value="${/^#[0-9a-f]{6}$/i.test(settings4.wallpaperTintColor || "") ? settings4.wallpaperTintColor : "#7da466"}" aria-label="Custom background wash color"></label><label class="muted" style="font-size:12px;display:flex;align-items:center;gap:6px;margin-top:8px">Wash strength <input type="range" data-wall-tint-strength min="5" max="40" step="1" value="${Math.min(40, Math.max(5, Number(settings4.wallpaperTintStrength) || 17))}" aria-label="Background wash strength"><output data-wall-tint-value>${Math.min(40, Math.max(5, Number(settings4.wallpaperTintStrength) || 17))}%</output></label>`);
    if (focusSelector) {
      const next = root.querySelector(focusSelector);
      next?.focus();
      if (next?.setSelectionRange && selectionStart != null) next.setSelectionRange(selectionStart, selectionEnd);
    }
  };
  const iconPreview = (id) => `<span aria-hidden="true" style="display:inline-grid;place-items:center;width:20px;height:20px;border-radius:5px;background:linear-gradient(135deg,#f6b24c,#9d3b2e);color:white;font-size:14px">${{ default: "\u72D0", fox: "\u{1F98A}", moon: "\u263E", sakura: "\u273F", star: "\u2726", book: "\u25A4", cat: "\u{1F408}", torii: "\u26E9", tea: "\u8336", crystal: "\u25C7", lantern: "\u63D0", koi: "\u9BC9", kitsune: "\u72D0", cloud: "\u2601", mushroom: "\u{1F344}", bell: "\u{1F514}", wave: "\u3030", plum: "\u6885", tanuki: "\u72F8", leaf: "\u8449", foxmask: "\u9762", crane: "\u9DB4", sun: "\u263C", planet: "\u{1FA90}", mask: "\u{1F3AD}", potion: "\u2697", scroll: "\u5DFB", mountain: "\u5C71", panda: "\u{1F43C}", gem: "\u{1F48E}", sword: "\u2694", key: "\u{1F5DD}", lanternfish: "\u{1F41F}", fan: "\u6247", orb: "\u25C9", cherry: "\u{1F352}", pine: "\u677E", bunny: "\u{1F407}", comet: "\u2604", turtle: "\u{1F422}", flower: "\u2740", inkstone: "\u58A8", acorn: "\u{1F330}", lanterns: "\u63D0", whale: "\u{1F40B}", peony: "\u7261", firefly: "\u86CD", bellflower: "\u6854", starfish: "\u2B50", "origami-fox": "\u72D0", crescent: "\u263E", teapot: "\u6025\u9808", ribbon: "\u{1F380}", pinecone: "\u677E\u679C", tengu: "\u5929", lanterncat: "\u732B", maneki: "\u62DB", shrinebell: "\u9234", firewheel: "\u8F2A", swan: "\u{1F9A2}", catbus: "\u{1F68D}", moonrabbit: "\u{1F407}", "sakura-crest": "\u685C", bookfox: "\u72D0", "lucky-koi": "\u9BC9", moth: "\u86FE", "fox-tail": "\u5C3E", "maneki-paw": "\u798F", bluejay: "\u{1F426}", "moon-cake": "\u6708", brush: "\u7B46", tidepool: "\u6F6E", windchime: "\u98A8", tsubaki: "\u693F", foxbell: "\u9234", paperboat: "\u821F", firework: "\u82B1", acornfox: "\u72D0", "red-panda": "\u{1F99D}", "lantern-moth": "\u86FE", "fox-knot": "\u7D50", "moon-shell": "\u8C9D", hummingbird: "\u{1F426}", taiko: "\u9F13", "tanuki-mask": "\u72F8", "fox-lantern": "\u72D0", "sakura-rain": "\u96E8", "crane-fan": "\u9DB4", "koi-wave": "\u6CE2", "paper-star": "\u2726", "foxglove": "\u273F", "paper-crane": "\u9DB4", "copper-kettle": "\u91DC", "rain-cloud": "\u2602", "moss-bell": "\u9234", "moon-moth": "\u86FE", "plum-branch": "\u6885", "star-compass": "\u2727", "coral-shell": "\u8C9D", "tea-whisk": "\u8336", "snow-owl": "\u689F", "lantern-boat": "\u821F", "tea-moon": "\u8336", "silver-koi": "\u9BC9", "foxglove-bud": "\u273F", "rainy-window": "\u96E8", "tiny-torii": "\u26E9", "plum-star": "\u6885", "blue-crane": "\u9DB4", "lantern-berry": "\u63D0", "moon-petal": "\u273F", "river-otter": "\u737A", "tea-cup": "\u8336", "paper-lantern": "\u706F", "violet-comet": "\u2604", "pearl-crane": "\u9DB4", "tiny-mushroom": "\u8338", "cloud-koi": "\u9BC9", "mossy-fox": "\u72D0", "starlight-orbit": "\u2726", "sakura-teapot": "\u8336", "crane-cloud": "\u9DB4", "coral-lantern": "\u63D0", "jade-turtle": "\u4E80", "moonlit-bell": "\u9234", "berry-moth": "\u86FE", "teal-kingfisher": "\u7FE1\u7FE0", "maple-acorn": "\u{1F341}", "moonlit-shrine": "\u26E9", "soda-star": "\u2726", "wisteria-wing": "\u8776", "red-camellia": "\u693F", "paper-kitsune": "\u72D0", "cloudberry-bell": "\u9234", "rain-lily": "\u273F", "emberglass": "\u2726", "blue-heron": "\u2667", "persimmon": "\u25C9", "moonwell": "\u263E", "wisteria-river": "\u2740", "citrus-tea": "\u{1F34B}", "rooftop-star": "\u2727", "koi-morning": "\u25C9", "cedar-lantern": "\u{1F3EE}", "moon-pavilion": "\u263E", "jade-rain": "\u96E8", "velvet-rose": "\u{1F339}", "cloudberry-hill": "\u{1F353}", "obsidian-falls": "\u7011", "sakura-ferry": "\u26F4", "amber-clock": "\u2699", "mint-studio": "\u8336", "starling-scope": "\u2726", "coral-globe": "\u73CA", "rainbow-koi": "\u9BC9", "midnight-apoth": "\u2697", "sakura-snow": "\u685C", "copper-canal": "\u9285", "lavender-radio": "\u7D2B", "moss-library": "\u{1F4DA}", "blue-planet": "\u{1FA90}", "peach-market": "\u{1F351}", "fern-frost": "\u2744", "kintsugi-night": "\u91D1", "foxglove-book": "\u{1F4DA}", "tidal-moon": "\u263E", "maple-steam": "\u{1F341}", "seafoam-house": "\u2740", "saffron-tram": "\u{1F68B}", "mist-harbor": "\u{1F3EE}", "plum-bridge": "\u{1F338}", "origami-sea": "\u25C7", "snowbell": "\u2744", "copper-koi": "\u9BC9" }[id]}</span>`;
  const setIcon = (data) => {
    let link = document.querySelector('link[rel="icon"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.append(link);
    }
    link.href = data || "/icon.svg";
    link.type = data?.startsWith("/") ? "image/svg+xml" : data ? data.match(/^data:(image\/[^;,]+)/)?.[1] || "image/png" : "image/svg+xml";
    const apple = document.querySelector('link[rel="apple-touch-icon"]');
    if (apple) apple.href = link.href;
  };
  const applyWall = () => applyWallpaper(settings4);
  const iconHref = (choice) => choice === "default" ? "" : `/icons/${{ kitsune: "fox" }[choice] || choice}.svg`;
  const rememberChoice = (key, id) => {
    settings4[key] = [id, ...(settings4[key] || []).filter((value) => value !== id)].slice(0, 30);
  };
  const saveCurrentLook = (name) => {
    const looks = settings4.savedLooks || [];
    if (looks.length >= 12) {
      toast3("You can save up to 12 looks.");
      return false;
    }
    settings4.savedLooks = [...looks, { id: crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`, name: name.slice(0, 40), wallpaper: settings4.wallpaper || "", favicon: settings4.faviconChoice || "default", faviconId: settings4.faviconChoice === "custom" ? (settings4.savedFavicons || []).find((item) => item.data === settings4.customFavicon)?.id || "" : "", wallpaperFit: settings4.wallpaperFit || "cover", wallpaperPosition: settings4.wallpaperPosition || "center", wallpaperZoom: settings4.wallpaperZoom || 100, wallpaperDim: settings4.wallpaperDim || 0, wallpaperAttachment: settings4.wallpaperAttachment || "fixed", wallpaperTint: settings4.wallpaperTint || "none", wallpaperTintColor: settings4.wallpaperTintColor || "#7da466", wallpaperTintStrength: settings4.wallpaperTintStrength || 17, wallpaperRotation: settings4.wallpaperRotation || "off", wallpaperRotationFavorites: !!settings4.wallpaperRotationFavorites }];
    return true;
  };
  root.onclick = (e) => {
    const quickApply = e.target.closest("[data-studio-apply]");
    const quickSave = e.target.closest("[data-studio-save]");
    const quickButton = quickApply || quickSave;
    if (quickButton) {
      const preset = studioPresets.find((item) => item.id === quickButton.dataset.studioApply || item.id === quickButton.dataset.studioSave);
      if (!preset) return;
      if (quickSave && (settings4.savedLooks || []).length >= 12) {
        toast3("You can save up to 12 looks.");
        return;
      }
      settings4.wallpaper = preset.wallpaper;
      settings4.faviconChoice = preset.favicon;
      rememberChoice("recentWallpapers", preset.wallpaper);
      rememberChoice("recentFavicons", preset.favicon);
      applyWall();
      setIcon(iconHref(preset.favicon));
      if (quickSave && !saveCurrentLook(preset.name)) return;
      saveSettings4();
      render2();
      toast3(quickSave ? `${preset.name} saved to your looks.` : `${preset.name} applied.`);
      return;
    }
    const lookSave = e.target.closest("[data-look-save]");
    if (lookSave) {
      const name = prompt("Name this look", "My look");
      if (name?.trim()) {
        const looks = settings4.savedLooks || [];
        if (looks.length >= 12) {
          toast3("You can save up to 12 looks.");
          return;
        }
        if (!saveCurrentLook(name.trim())) return;
        saveSettings4();
        render2();
        toast3("Look saved.");
      }
      return;
    }
    const lookApply = e.target.closest("[data-look-apply]");
    if (lookApply) {
      const look = (settings4.savedLooks || []).find((item) => item.id === lookApply.dataset.lookApply);
      if (look) {
        settings4.wallpaper = look.wallpaper || "";
        settings4.faviconChoice = look.favicon || "default";
        if (settings4.faviconChoice === "custom" && look.faviconId) settings4.customFavicon = (settings4.savedFavicons || []).find((item) => item.id === look.faviconId)?.data || settings4.customFavicon;
        settings4.wallpaperFit = look.wallpaperFit || "cover";
        settings4.wallpaperPosition = look.wallpaperPosition || "center";
        settings4.wallpaperZoom = look.wallpaperZoom || 100;
        settings4.wallpaperDim = look.wallpaperDim || 0;
        settings4.wallpaperAttachment = look.wallpaperAttachment || "fixed";
        settings4.wallpaperTint = look.wallpaperTint || "none";
        settings4.wallpaperTintColor = look.wallpaperTintColor || "#7da466";
        settings4.wallpaperTintStrength = look.wallpaperTintStrength || 17;
        settings4.wallpaperRotation = look.wallpaperRotation || "off";
        settings4.wallpaperRotationFavorites = !!look.wallpaperRotationFavorites;
        saveSettings4();
        applyWall();
        setIcon(settings4.faviconChoice === "custom" ? settings4.customFavicon || "" : iconHref(settings4.faviconChoice));
        render2();
        toast3(`${look.name} applied.`);
      }
      return;
    }
    if (e.target.closest("[data-look-export]")) {
      const looks = settings4.savedLooks || [];
      const wallIds = new Set(looks.map((look) => look.wallpaper?.startsWith("saved:") ? look.wallpaper.slice(6) : ""));
      const faviconIds = new Set(looks.map((look) => look.faviconId).filter(Boolean));
      const payload = { format: "kitsune-looks", version: 1, looks, backgrounds: (settings4.savedWallpapers || []).filter((item) => wallIds.has(item.id)), favicons: (settings4.savedFavicons || []).filter((item) => faviconIds.has(item.id)) };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "kitsune-looks.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1e3);
      toast3("Saved looks exported.");
      return;
    }
    const lookRename = e.target.closest("[data-look-rename]");
    if (lookRename) {
      const look = (settings4.savedLooks || []).find((item) => item.id === lookRename.dataset.lookRename);
      if (look) {
        const name = prompt("Rename this look", look.name);
        if (name?.trim()) {
          look.name = name.trim().slice(0, 40);
          saveSettings4();
          render2();
        }
      }
      return;
    }
    const lookDuplicate = e.target.closest("[data-look-duplicate]");
    if (lookDuplicate) {
      const look = (settings4.savedLooks || []).find((item) => item.id === lookDuplicate.dataset.lookDuplicate);
      const looks = settings4.savedLooks || [];
      if (!look) return;
      if (looks.length >= 12) {
        toast3("You can save up to 12 looks.");
        return;
      }
      settings4.savedLooks = [...looks, { ...look, id: crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`, name: `${look.name} copy`.slice(0, 40) }];
      saveSettings4();
      render2();
      toast3("Look duplicated.");
      return;
    }
    const lookDelete = e.target.closest("[data-look-delete]");
    if (lookDelete) {
      settings4.savedLooks = (settings4.savedLooks || []).filter((item) => item.id !== lookDelete.dataset.lookDelete);
      saveSettings4();
      render2();
      return;
    }
    const customFav = e.target.closest("[data-custom-favicon]");
    if (customFav) {
      const item = (settings4.savedFavicons || []).find((x) => x.id === customFav.dataset.customFavicon);
      if (item) {
        settings4.customFavicon = item.data;
        settings4.faviconChoice = "custom";
        rememberChoice("recentFavicons", "custom");
        saveSettings4();
        setIcon(item.data);
        render2();
      }
      return;
    }
    const customFavRemove = e.target.closest("[data-custom-favicon-remove]");
    if (customFavRemove) {
      const id = customFavRemove.dataset.customFaviconRemove;
      settings4.savedFavicons = (settings4.savedFavicons || []).filter((x) => x.id !== id);
      settings4.savedLooks = (settings4.savedLooks || []).map((look) => look.faviconId === id ? { ...look, favicon: "default", faviconId: "" } : look);
      saveSettings4();
      render2();
      return;
    }
    if (e.target.closest("[data-wall-more]")) {
      wallLimit += 60;
      render2();
      return;
    }
    const wallFavorite = e.target.closest("[data-wall-fav]");
    if (wallFavorite) {
      const id = wallFavorite.dataset.wallFav, favorites = new Set(settings4.favoriteBackgrounds || []);
      favorites.has(id) ? favorites.delete(id) : favorites.add(id);
      settings4.favoriteBackgrounds = [...favorites];
      saveSettings4();
      render2();
      return;
    }
    const wallStep = e.target.closest("[data-wall-step]");
    if (wallStep) {
      const index = imageChoices.findIndex(([id2]) => id2 === current());
      const direction = Number(wallStep.dataset.wallStep);
      const next = index < 0 ? direction < 0 ? imageChoices.length - 1 : 0 : (index + direction + imageChoices.length) % imageChoices.length;
      const [id, name] = imageChoices[next];
      settings4.wallpaper = id;
      rememberChoice("recentWallpapers", id);
      saveSettings4();
      applyWall();
      toast3(`Background selected: ${name}`);
      render2();
      return;
    }
    if (e.target.closest("[data-wall-random]")) {
      const choices = imageChoices.filter(([id]) => id !== current());
      const pick = choices[Math.floor(Math.random() * choices.length)];
      if (pick) {
        settings4.wallpaper = pick[0];
        rememberChoice("recentWallpapers", pick[0]);
        saveSettings4();
        applyWall();
        toast3(`Background selected: ${pick[1]}`);
        render2();
      }
      return;
    }
    if (e.target.closest("[data-wall-favorite-random]")) {
      const ids = [...favoriteBackgrounds()].filter((id) => id !== current());
      const pick = imageChoices.find(([id]) => id === ids[Math.floor(Math.random() * ids.length)]);
      if (!pick) {
        toast3("Favorite a few backgrounds first.");
        return;
      }
      settings4.wallpaper = pick[0];
      rememberChoice("recentWallpapers", pick[0]);
      saveSettings4();
      applyWall();
      toast3(`Favorite background selected: ${pick[1]}`);
      render2();
      return;
    }
    if (e.target.closest("[data-wall-daily]")) {
      const day = Math.floor(Date.now() / 864e5);
      const pick = imageChoices[(day % imageChoices.length + imageChoices.length) % imageChoices.length];
      settings4.wallpaper = pick[0];
      rememberChoice("recentWallpapers", pick[0]);
      saveSettings4();
      applyWall();
      toast3(`Today\u2019s background: ${pick[1]}`);
      render2();
      return;
    }
    const wallSelect = e.target.closest("[data-wall-select]");
    if (wallSelect) {
      settings4.wallpaper = wallSelect.dataset.wallSelect;
      rememberChoice("recentWallpapers", settings4.wallpaper);
      saveSettings4();
      applyWall();
      toast3(`Background selected: ${imageChoices.find(([id]) => id === settings4.wallpaper)?.[1] || "None"}`);
      render2();
      return;
    }
    const iconStep = e.target.closest("[data-icon-step]");
    if (iconStep) {
      const choices = iconChoices.filter((id2) => id2 !== "default");
      const index = choices.indexOf(fav());
      const direction = Number(iconStep.dataset.iconStep);
      const next = index < 0 ? direction < 0 ? choices.length - 1 : 0 : (index + direction + choices.length) % choices.length;
      const id = choices[next];
      settings4.faviconChoice = id;
      rememberChoice("recentFavicons", id);
      saveSettings4();
      setIcon(`/icons/${{ kitsune: "fox" }[id] || id}.svg`);
      toast3(`Favicon selected: ${id}`);
      render2();
      return;
    }
    if (e.target.closest("[data-icon-random]")) {
      const choices = iconChoices.filter((id2) => id2 !== "default" && id2 !== fav());
      const id = choices[Math.floor(Math.random() * choices.length)];
      if (id) {
        settings4.faviconChoice = id;
        saveSettings4();
        setIcon(`/icons/${{ kitsune: "fox" }[id] || id}.svg`);
        toast3(`Favicon selected: ${id}`);
        render2();
      }
      return;
    }
    const favoriteButton = e.target.closest("[data-icon-fav]");
    if (favoriteButton) {
      const id = favoriteButton.dataset.iconFav, favorites = new Set(settings4.favoriteIcons || []);
      favorites.has(id) ? favorites.delete(id) : favorites.add(id);
      settings4.favoriteIcons = [...favorites];
      saveSettings4();
      render2();
      return;
    }
    if (e.target.closest("[data-wall-library-export]")) {
      const payload = { format: "kitsune-backgrounds", version: 1, backgrounds: settings4.savedWallpapers || [] };
      const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "kitsune-backgrounds.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1e3);
      toast3("Background collection exported.");
      return;
    }
    const renameButton = e.target.closest("[data-wall-rename]");
    if (renameButton) {
      const w = (settings4.savedWallpapers || []).find((x) => x.id === renameButton.dataset.wallRename);
      if (w) {
        const name = prompt("Rename this background", w.name);
        if (name?.trim()) {
          w.name = name.trim().slice(0, 48);
          saveSettings4();
          render2();
        }
      }
      return;
    }
    const duplicateButton = e.target.closest("[data-wall-duplicate]");
    if (duplicateButton) {
      const w = (settings4.savedWallpapers || []).find((x) => x.id === duplicateButton.dataset.wallDuplicate);
      if (!w) return;
      const list = settings4.savedWallpapers || [];
      const bytes = list.reduce((sum, x) => sum + Math.floor((x.data?.length || 0) * 0.75), 0) + Math.floor((w.data?.length || 0) * 0.75);
      if (list.length >= 20 || bytes > 24 * 1024 * 1024) {
        toast3("There is not enough room in your saved background shelf.");
        return;
      }
      const copy = { ...w, id: crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`, name: `${w.name} copy`.slice(0, 48) };
      settings4.savedWallpapers = [...list, copy];
      saveSettings4();
      render2();
      toast3("Background duplicated.");
      return;
    }
    const exportButton = e.target.closest("[data-wall-export]");
    if (exportButton) {
      const w = (settings4.savedWallpapers || []).find((x) => x.id === exportButton.dataset.wallExport);
      if (w) {
        const mime = w.data.match(/^data:(image\/[^;,]+)/)?.[1] || "image/png";
        const ext = { "image/jpeg": "jpg", "image/svg+xml": "svg", "image/webp": "webp" }[mime] || "png";
        const a = document.createElement("a");
        a.href = w.data;
        a.download = `${w.name.replace(/[^a-z0-9_-]+/gi, "-") || "kitsune-background"}.${ext}`;
        a.click();
        toast3("Background exported.");
      }
      return;
    }
    const remove = e.target.closest("[data-wall-remove]");
    if (remove) {
      const id = remove.dataset.wallRemove;
      settings4.savedWallpapers = (settings4.savedWallpapers || []).filter((w) => w.id !== id);
      if (current() === `saved:${id}`) settings4.wallpaper = "";
      settings4.savedLooks = (settings4.savedLooks || []).map((look) => look.wallpaper === `saved:${id}` ? { ...look, wallpaper: "" } : look);
      saveSettings4();
      applyWall();
      render2();
      return;
    }
    const wall = e.target.closest("[data-wall]");
    if (wall) {
      settings4.wallpaper = wall.dataset.wall;
      rememberChoice("recentWallpapers", settings4.wallpaper);
      saveSettings4();
      applyWall();
      render2();
      return;
    }
    const ic = e.target.closest("[data-icon]");
    if (ic) {
      settings4.faviconChoice = ic.dataset.icon;
      rememberChoice("recentFavicons", settings4.faviconChoice);
      saveSettings4();
      setIcon(ic.dataset.icon === "default" ? "" : `/icons/${{ kitsune: "fox" }[ic.dataset.icon] || ic.dataset.icon}.svg`);
      toast3(`Favicon selected: ${ic.dataset.icon}`);
      render2();
    }
  };
  root.onkeydown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const left = e.key === "ArrowLeft", right = e.key === "ArrowRight";
    if (!left && !right) return;
    const wall = e.target.closest?.("[data-wall-step]");
    const icon2 = e.target.closest?.("[data-icon-step]");
    if (wall || icon2) {
      e.preventDefault();
      root.querySelector(`[${wall ? "data-wall-step" : "data-icon-step"}="${left ? "-1" : "1"}"]`)?.click();
    }
  };
  root.oninput = (e) => {
    if (e.target.matches("[data-wall-tint-color]")) {
      settings4.wallpaperTint = "custom";
      settings4.wallpaperTintColor = e.target.value;
      saveSettings4();
      applyWall();
      const picker = root.querySelector("[data-wall-tint]");
      if (picker) picker.value = "custom";
    }
    if (e.target.matches("[data-wall-tint-strength]")) {
      settings4.wallpaperTintStrength = Number(e.target.value);
      const output = root.querySelector("[data-wall-tint-value]");
      if (output) output.value = `${e.target.value}%`;
      saveSettings4();
      applyWall();
    }
    if (e.target.matches("[data-wall-search]")) {
      wallSearch = e.target.value;
      wallLimit = 60;
      render2(true);
    }
    if (e.target.matches("[data-icon-search]")) {
      iconSearch = e.target.value;
      filterIconcards();
    }
  };
  root.onchange = (e) => {
    if (e.target.matches("[data-look-import]")) {
      const file2 = e.target.files?.[0];
      if (!file2) return;
      if (file2.size > 12 * 1024 * 1024) {
        toast3("That looks file is too large.");
        return;
      }
      const reader2 = new FileReader();
      reader2.onload = () => {
        try {
          const doc = JSON.parse(String(reader2.result));
          if (doc.format !== "kitsune-looks" || doc.version !== 1 || !Array.isArray(doc.looks)) throw new Error("format");
          const existing = settings4.savedLooks || [];
          const ids = new Set(existing.map((look) => look.name.toLowerCase()));
          const incomingWalls = Array.isArray(doc.backgrounds) ? doc.backgrounds : [];
          const incomingFavicons = Array.isArray(doc.favicons) ? doc.favicons : [];
          const savedWalls = settings4.savedWallpapers || [];
          const savedFavs = settings4.savedFavicons || [];
          const wallMap = /* @__PURE__ */ new Map();
          const favMap = /* @__PURE__ */ new Map();
          for (const item of incomingWalls) {
            if (!item || typeof item.id !== "string" || typeof item.name !== "string" || typeof item.data !== "string" || !/^data:image\/(png|jpeg|webp);base64,/i.test(item.data) || item.data.length > 7 * 1024 * 1024) continue;
            if (savedWalls.length >= 20) break;
            const id = crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
            savedWalls.push({ id, name: item.name.slice(0, 48), data: item.data });
            wallMap.set(item.id, id);
          }
          for (const item of incomingFavicons) {
            if (!item || typeof item.id !== "string" || typeof item.name !== "string" || typeof item.data !== "string" || !/^data:image\/(png|jpeg|webp);base64,/i.test(item.data) || item.data.length > 14e5) continue;
            if (savedFavs.length >= 12) break;
            const id = crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
            savedFavs.push({ id, name: item.name.slice(0, 40), data: item.data });
            favMap.set(item.id, id);
          }
          const validWalls = /* @__PURE__ */ new Set(["", ...imageChoices.map(([id]) => id), ...savedWalls.map((item) => `saved:${item.id}`)]);
          const validIcons = /* @__PURE__ */ new Set([...iconChoices, "custom"]);
          const incoming = doc.looks.filter((look) => look && typeof look.name === "string" && typeof look.wallpaper === "string" && (validWalls.has(look.wallpaper) || look.wallpaper.startsWith("saved:") && wallMap.has(look.wallpaper.slice(6))) && typeof look.favicon === "string" && validIcons.has(look.favicon) && !ids.has(look.name.toLowerCase())).slice(0, Math.max(0, 12 - existing.length)).map((look) => ({ ...look, id: crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`, name: look.name.slice(0, 40), wallpaper: look.wallpaper.startsWith("saved:") ? `saved:${wallMap.get(look.wallpaper.slice(6)) || look.wallpaper.slice(6)}` : look.wallpaper, faviconId: look.faviconId ? favMap.get(look.faviconId) || look.faviconId : "" }));
          settings4.savedWallpapers = savedWalls;
          settings4.savedFavicons = savedFavs;
          settings4.savedLooks = [...existing, ...incoming];
          saveSettings4();
          render2();
          toast3(`${incoming.length} look${incoming.length === 1 ? "" : "s"} imported.`);
        } catch {
          toast3("That file is not a valid Kitsune looks collection.");
        }
      };
      reader2.onerror = () => toast3("Could not read that looks file.");
      reader2.readAsText(file2);
      return;
    }
    if (e.target.matches("[data-wall-import]")) {
      const file2 = e.target.files?.[0];
      if (!file2) return;
      if (file2.size > 34 * 1024 * 1024) {
        toast3("That background collection is larger than 34 MB.");
        return;
      }
      const reader2 = new FileReader();
      reader2.onload = () => {
        try {
          const doc = JSON.parse(String(reader2.result));
          if (doc.format !== "kitsune-backgrounds" || doc.version !== 1 || !Array.isArray(doc.backgrounds)) throw new Error("format");
          const existing = settings4.savedWallpapers || [];
          const seen = new Set(existing.map((w) => w.data));
          const incoming = [];
          for (const w of doc.backgrounds) if (w && typeof w.name === "string" && typeof w.data === "string" && /^data:image\/[a-z0-9.+-]+;base64,/i.test(w.data) && w.data.length <= 7 * 1024 * 1024 && !seen.has(w.data)) {
            seen.add(w.data);
            incoming.push({ id: crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`, name: w.name.trim().slice(0, 48) || "Imported background", data: w.data });
          }
          const total = existing.reduce((n, w) => n + Math.floor((w.data?.length || 0) * 0.75), 0) + incoming.reduce((n, w) => n + Math.floor(w.data.length * 0.75), 0);
          if (existing.length + incoming.length > 20 || total > 24 * 1024 * 1024) throw new Error("capacity");
          settings4.savedWallpapers = [...existing, ...incoming];
          saveSettings4();
          render2();
          toast3(`${incoming.length} background${incoming.length === 1 ? "" : "s"} imported.`);
        } catch (err) {
          toast3(err.message === "capacity" ? "That collection exceeds the 20 image or 24 MB shelf limit." : "That file is not a valid Kitsune background collection.");
        }
      };
      reader2.onerror = () => toast3("Could not read that collection file.");
      reader2.readAsText(file2);
      return;
    }
    if (e.target.matches("[data-wall-category]")) {
      wallCategory = e.target.value;
      wallLimit = 60;
      render2(true);
      return;
    }
    if (e.target.matches("[data-wall-sort]")) {
      wallSort = e.target.value;
      wallLimit = 60;
      render2(true);
      return;
    }
    if (e.target.matches("[data-icon-category]")) {
      iconCategory = e.target.value;
      filterIconcards();
      return;
    }
    if (e.target.matches("[data-icon-sort]")) {
      iconSort = e.target.value;
      render2();
      return;
    }
    if (e.target.matches("[data-wall-fit]")) {
      settings4.wallpaperFit = e.target.value;
      saveSettings4();
      applyWall();
      return;
    }
    if (e.target.matches("[data-wall-pos]")) {
      settings4.wallpaperPosition = e.target.value;
      saveSettings4();
      applyWall();
      return;
    }
    if (e.target.matches("[data-wall-attachment]")) {
      settings4.wallpaperAttachment = e.target.value;
      saveSettings4();
      applyWall();
      return;
    }
    if (e.target.matches("[data-wall-rotation]")) {
      settings4.wallpaperRotation = e.target.value;
      saveSettings4();
      toast3(settings4.wallpaperRotation === "off" ? "Background rotation off." : "Automatic background rotation enabled.");
      return;
    }
    if (e.target.matches("[data-wall-rotation-favorites]")) {
      settings4.wallpaperRotationFavorites = e.target.checked;
      saveSettings4();
      return;
    }
    if (e.target.matches("[data-wall-tint]")) {
      settings4.wallpaperTint = e.target.value;
      saveSettings4();
      applyWall();
      return;
    }
    if (e.target.matches("[data-wall-dim]")) {
      settings4.wallpaperDim = Number(e.target.value);
      saveSettings4();
      applyWall();
      render2();
      return;
    }
    if (e.target.matches("[data-wall-zoom]")) {
      settings4.wallpaperZoom = Number(e.target.value);
      saveSettings4();
      applyWall();
      render2();
      return;
    }
    const input = e.target.closest("[data-upload]");
    const files = [...input?.files || []];
    if (!files.length) return;
    if (files.some((f) => f.size > 5 * 1024 * 1024)) {
      toast3("Choose images under 5 MB each.");
      return;
    }
    if (input.dataset.upload === "wall") {
      const existing = settings4.savedWallpapers || [];
      if (existing.length + files.length > 20) {
        toast3("Your saved background shelf holds up to 20 images.");
        return;
      }
      const storedBytes = existing.reduce((sum, w) => sum + Math.floor((w.data?.length || 0) * 0.75), 0);
      if (storedBytes + files.reduce((sum, f) => sum + f.size, 0) > 24 * 1024 * 1024) {
        toast3("The saved background shelf is limited to 24 MB total.");
        return;
      }
      Promise.all(files.map((file2) => new Promise((resolve, reject) => {
        const reader2 = new FileReader();
        reader2.onload = () => resolve({ id: crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`, name: file2.name.replace(/\.[^.]+$/, "").slice(0, 48) || "Uploaded background", data: String(reader2.result) });
        reader2.onerror = reject;
        reader2.readAsDataURL(file2);
      }))).then((images) => {
        settings4.savedWallpapers = [...existing, ...images];
        settings4.wallpaper = `saved:${images.at(-1).id}`;
        saveSettings4();
        applyWall();
        render2();
        toast3(`${images.length} background${images.length === 1 ? "" : "s"} saved.`);
      }).catch(() => toast3("Could not read those image files."));
      return;
    }
    if (input.dataset.upload === "icon") {
      const prior = settings4.savedFavicons || [];
      if (prior.length + files.length > 12) {
        toast3("Your favicon shelf holds up to 12 images.");
        return;
      }
      if (files.some((file2) => file2.size > 1024 * 1024)) {
        toast3("Choose favicon images under 1 MB each.");
        return;
      }
      Promise.all(files.map((file2) => new Promise((resolve, reject) => {
        const reader2 = new FileReader();
        reader2.onload = () => resolve({ id: crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`, name: file2.name.replace(/\.[^.]+$/, "").slice(0, 40) || "Uploaded favicon", data: String(reader2.result) });
        reader2.onerror = reject;
        reader2.readAsDataURL(file2);
      }))).then((items) => {
        settings4.savedFavicons = [...prior, ...items];
        const active = items.at(-1);
        settings4.customFavicon = active.data;
        settings4.faviconChoice = "custom";
        saveSettings4();
        setIcon(active.data);
        render2();
        toast3(`${items.length} favicon${items.length === 1 ? "" : "s"} saved.`);
      }).catch(() => toast3("Could not read those favicon files."));
      return;
    }
    const file = files[0];
    const reader = new FileReader();
    reader.onload = () => {
      const data = String(reader.result);
      settings4.customFavicon = data;
      settings4.faviconChoice = "custom";
      saveSettings4();
      setIcon(data);
      render2();
      toast3("Favicon saved.");
    };
    reader.onerror = () => toast3("Could not read that favicon file.");
    reader.readAsDataURL(file);
  };
  applyWall();
  if (fav() === "custom" && settings4.customFavicon) setIcon(settings4.customFavicon);
  else if (fav() !== "default") setIcon(`/icons/${{ kitsune: "fox" }[fav()] || fav()}.svg`);
  render2();
}
async function render(view, _name, params) {
  setCrumbs([["Settings", "settings"]]);
  const est = await navigator.storage?.estimate?.().catch(() => null);
  const persisted = await navigator.storage?.persisted?.().catch(() => false);
  const m = settings4.manga, b = settings4.book;
  const userFontName = (await kvGet2("userFont", null))?.name || "";
  const P = await import("../profiles.js");
  const PUI = await import("../profile-ui.js");
  const profs = P.getProfiles(), curId = P.currentId();
  const seg = (key, sub, opts2) => `<div class="seg" data-set="${key}" data-sub="${sub}"${sub === "a11y" ? ` role="group" aria-labelledby="s-a11y-${key}"` : ""}>${opts2.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${String(settings4[sub][key]) === String(v)}">${l}</button>`).join("")}</div>`;
  view.innerHTML = `
    <div class="page-head"><div><p class="eyebrow">Make it yours</p><h1 class="h1">Settings</h1></div></div>
    <div class="settings">
      <div class="panel" id="folio-edition"><h3 class="h3">Spinoff Editions</h3>
        <div class="setting">
          <div>
            <strong>Folio — Standalone Deep Reader</strong>
            <p>Switch to the distraction-free, reader-only spinoff with Typography Studio, paginated spreads, inline highlights &amp; marginalia, X-Ray, focus ruler, read aloud, and the manga loupe. Your Kitsune library stays untouched.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;flex-shrink:0">
            <a class="btn btn-accent" href="/reader/">Switch to Folio</a>
            <a class="btn" href="/reader/" target="_blank" rel="noopener">New tab</a>
          </div>
        </div>
        <div class="setting">
          <div>
            <strong>Kitsune Arcade — Standalone Game Sanctuary</strong>
            <p>Switch to the focused arcade spinoff with 8 playable canvas, puzzle &amp; word games, Web Audio synth SFX, local high scores, Koban tokens, and trophies. Your main Kitsune progress stays untouched.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;flex-shrink:0">
            <a class="btn btn-accent" href="/arcade/">Switch to Arcade</a>
            <a class="btn" href="/arcade/" target="_blank" rel="noopener">New tab</a>
          </div>
        </div>
        <div class="setting">
          <div>
            <strong>Kitsune Studio — Standalone Writing &amp; Notebook Desk</strong>
            <p>Switch to the serene, distraction-free writing spinoff with multi-draft library, live Markdown preview, daily word goal, Web Audio ambience (Rain, Wind, Night Tone), and .md/.txt/.html export.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;flex-shrink:0">
            <a class="btn btn-accent" href="/studio/">Switch to Studio</a>
            <a class="btn" href="/studio/" target="_blank" rel="noopener">New tab</a>
          </div>
        </div>
        <div class="setting">
          <div>
            <strong>Kitsune Soundscape — Ambient Audio &amp; Focus Sanctuary</strong>
            <p>Switch to the live reactive canvas audio mixer with 6 procedural Web Audio layers (Rain, Wind, Warm Drone, Temple Bell, Hearth, Binaural Focus), Pomodoro timer, and guided breathing orb.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;flex-shrink:0">
            <a class="btn btn-accent" href="/ambient/">Switch to Soundscape</a>
            <a class="btn" href="/ambient/" target="_blank" rel="noopener">New tab</a>
          </div>
        </div>
        <div class="setting">
          <div>
            <strong>Kitsune Economy — Koban Exchange &amp; Treasury</strong>
            <p>Switch to the FinTech-styled virtual economy spinoff featuring live ticking markets, SVG sparklines, portfolio allocation charts, buy/sell trading desk, daily stipend, and Shrine Vault yield.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;flex-shrink:0">
            <a class="btn btn-accent" href="/economy/">Switch to Economy</a>
            <a class="btn" href="/economy/" target="_blank" rel="noopener">New tab</a>
          </div>
        </div>
        <div class="setting">
          <div>
            <strong>Kitsune Browser — Tabbed Web &amp; Suite Workspace</strong>
            <p>Switch to the Arc-inspired tabbed browser spinoff with omnibox navigation, Speed Dial for all Kitsune spinoffs, persistent bookmarks, browsing history, and graceful external-tab fallback.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;flex-shrink:0">
            <a class="btn btn-accent" href="/browser/">Switch to Browser</a>
            <a class="btn" href="/browser/" target="_blank" rel="noopener">New tab</a>
          </div>
        </div>
        <div class="setting">
          <div>
            <strong>Kitsune Canvas — Ink Sketch &amp; Mind-Map Board</strong>
            <p>Switch to the tactile visual thinking spinoff with freehand calligraphy ink, draggable color-coded thought cards, bezier connectors, multiple boards, and PNG export.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;flex-shrink:0">
            <a class="btn btn-accent" href="/canvas/">Switch to Canvas</a>
            <a class="btn" href="/canvas/" target="_blank" rel="noopener">New tab</a>
          </div>
        </div>
        <div class="setting">
          <div>
            <strong>Kitsune Planner — Daily Rituals, Kanban &amp; Habits</strong>
            <p>Switch to the Japanese-stationery-inspired planner spinoff with Today checklist, progress ring, drag-and-drop Kanban board, and 28-day habit heatmap.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;flex-shrink:0">
            <a class="btn btn-accent" href="/planner/">Switch to Planner</a>
            <a class="btn" href="/planner/" target="_blank" rel="noopener">New tab</a>
          </div>
        </div>
        <div class="setting">
          <div>
            <strong>Kitsune OS Hub — Unified Spinoff Launcher</strong>
            <p>Open the master dashboard for all 8 standalone Kitsune spinoffs with live cross-app telemetry, clock, and instant keyboard launcher.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;flex-shrink:0">
            <a class="btn btn-accent" href="/hub/">Open Hub</a>
            <a class="btn" href="/hub/" target="_blank" rel="noopener">New tab</a>
          </div>
        </div>
        <div class="setting">
          <div>
            <strong>Kitsune Radio — Global Live Radio &amp; Vinyl Deck</strong>
            <p>Switch to the sleek live internet radio spinoff with spinning vinyl deck, Radio Browser discovery across Lo-Fi, Jazz, Ambient &amp; Tokyo stations, favorites, and sleep timer.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;flex-shrink:0">
            <a class="btn btn-accent" href="/radio/">Switch to Radio</a>
            <a class="btn" href="/radio/" target="_blank" rel="noopener">New tab</a>
          </div>
        </div>
        <div class="setting">
          <div>
            <strong>Kitsune Cinema — Public-Domain Film Theater</strong>
            <p>Switch to the Criterion-inspired screening room for classic public-domain films, documentaries &amp; animation powered by Internet Archive with VLC playback and Watchlist.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;flex-shrink:0">
            <a class="btn btn-accent" href="/cinema/">Switch to Cinema</a>
            <a class="btn" href="/cinema/" target="_blank" rel="noopener">New tab</a>
          </div>
        </div>
      </div>
      <div class="panel"><h3 class="h3">Content Safety &amp; Trigger Filter</h3>
        <div class="setting"><div><strong>Content-warning confirmation</strong><p>Ask before opening titles that carry a Content Warning, Mature, or Rated R label.</p></div>
          <label class="check" style="margin:0"><input type="checkbox" id="s-cw-gate" ${localStorage.getItem("kitsune.cwGate") !== "0" ? "checked" : ""}> On</label></div>
        <div class="setting"><div><strong>Muted trigger keywords</strong><p>Comma-separated topics to flag or hide (e.g. <code>self-harm, gore, suicide</code>).</p></div>
          <input class="field" id="s-cw-muted" type="text" value="${esc4(localStorage.getItem("kitsune.mutedCW") || "")}" placeholder="e.g. self-harm, gore" style="max-width:260px"></div>
        <div class="setting"><div><strong>Hide muted titles from shelves</strong><p>Hide cards whose content warning matches your muted keywords.</p></div>
          <label class="check" style="margin:0"><input type="checkbox" id="s-cw-hide" ${localStorage.getItem("kitsune.hideMutedCW") === "1" ? "checked" : ""}> Hide</label></div>
      </div>
      <div class="panel" id="s-lite-panel"><h3 class="h3">Lite mode <span class="muted" style="font-weight:500;font-size:13px">(opt-in)</span></h3>
        <div class="setting"><div><strong>Fast, bloat-free reading mode</strong><p>Off by default. Skips ~1.1 MB of decorative CSS, external Google Fonts, UI Studio/dock/tabstrip, background feeds, sync/weather/reminders, animations, and non-reading home widgets. Deep-link anytime with <code>?lite=1&amp;theme=oled&amp;font=serif</code> or exit with <code>?lite=0</code>.</p></div>
          <button class="btn${document.documentElement.dataset.lite === "1" ? " btn-accent" : ""}" type="button" id="s-lite-toggle">${document.documentElement.dataset.lite === "1" ? "Exit Lite mode" : "Enable Lite mode"}</button></div>
        <div class="setting"><div><strong>Lite theme</strong><p>Built-in zero-overhead palette used when Lite mode is active.</p></div>
          <div class="seg" id="s-lite-theme">${[["system", "System"], ["paper", "Paper"], ["dark", "Dark"], ["oled", "OLED"]].map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${(localStorage.getItem("kitsune.lite.theme") || "system") === v}">${l}</button>`).join("")}</div></div>
        <div class="setting"><div><strong>Lite font</strong><p>Uses local system fonts with zero downloads.</p></div>
          <div class="seg" id="s-lite-font">${[["sans", "Sans"], ["serif", "Serif"], ["mono", "Mono"]].map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${(localStorage.getItem("kitsune.lite.font") || "sans") === v}">${l}</button>`).join("")}</div></div>
        <div class="setting"><div><strong>Bookmark your Lite setup</strong><p>Copies a direct link with your chosen Lite theme and font pre-selected.</p></div>
          <button class="btn" type="button" id="s-lite-copy">Copy Lite link</button></div>
        <div class="setting"><div><strong>No-JS Mode</strong><p>Pure HTML &amp; CSS directory with zero scripts, cookies, or trackers.</p></div>
          <a class="btn" href="/nojs.html">Open No-JS Mode</a></div>
      </div>
      <div class="panel"><h3 class="h3">Appearance</h3>
        <div class="setting"><div><strong>Theme studio</strong><p>${/:/.test(settings4.theme) ? "You're using a custom theme. " : ""}Pick presets like Washi paper and Akihabara neon, adjust colours, fonts, cursors, and decorations below.</p></div></div>
        <div class="setting" id="s-cursors" style="display:block"></div>
        <div class="setting" id="s-decor" style="display:block"></div>
        <div class="setting" style="display:block"><div><strong>Background and app icon</strong><p>Choose from the Kitsune image gallery or upload your own. Backgrounds are shown behind the app; icons update the browser tab and home screen icon.</p></div>
          <div id="s-images" style="margin-top:12px"></div></div>
        <div class="setting"><div><strong>Theme</strong><p>System follows your device.</p></div>
          <div class="seg" id="s-theme">${[["system", "System"], ["light", "Light"], ["dark", "Dark"]].map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${settings4.theme === v}">${l}</button>`).join("")}</div></div>
        <div class="setting"><div><strong>Dark at night</strong><p>Switches to the dark theme between these times, and back to light in the day.</p></div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><label class="check" style="margin:0"><input type="checkbox" id="s-night" ${settings4.nightSchedule?.on ? "checked" : ""}> On</label><input class="field" type="time" id="s-night-from" value="${settings4.nightSchedule?.from || "20:00"}" style="width:auto" aria-label="Dark from"><span class="muted">to</span><input class="field" type="time" id="s-night-to" value="${settings4.nightSchedule?.to || "07:00"}" style="width:auto" aria-label="Dark until"></div></div>
        <div class="setting"><div><strong>Accent color</strong><p>Used for buttons, progress and highlights.</p></div>
          <div class="swatches" id="s-accent">${Object.entries(ACCENTS).map(([k, [l, d, name]]) => `<button class="swatch" type="button" data-v="${k}" aria-pressed="${settings4.accent === k}" title="${name}" aria-label="${name}" style="background:linear-gradient(135deg, ${l} 50%, ${d} 50%)"></button>`).join("")}
            <label class="swatch" title="Pick your own colour" aria-label="Pick your own colour" aria-pressed="${settings4.accent === "custom"}" style="position:relative;background:conic-gradient(#e44,#ea4,#4c4,#4ae,#a4e,#e44);overflow:hidden"><input type="color" id="s-custom" value="${esc4(settings4.customAccent || "#c9661a")}" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label></div></div>
        <div class="setting"><div><strong>Your own reading font</strong><p>${userFontName ? `Using <strong>${esc4(userFontName)}</strong>. Pick it as \u201CYours\u201D in the book reader's Aa menu.` : "Upload a .ttf, .otf or .woff2 font you have the rights to use. It appears as \u201CYours\u201D in the book reader."}</p></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">${userFontName ? `<button class="btn" type="button" id="s-font-rm">Remove</button>` : ""}<label class="btn" style="position:relative">${icon("upload")}${userFontName ? "Replace" : "Upload font"}<input type="file" id="s-font" accept=".ttf,.otf,.woff,.woff2,font/*" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label></div></div>
        <div class="setting"><div><strong>Daily goal</strong><p>Pages per day for your streak and progress ring.</p></div>
          <div style="display:flex;align-items:center;gap:10px"><input type="range" id="s-goal" min="5" max="200" step="5" value="${settings4.goal}" style="accent-color:var(--accent)"><span class="mono tnum" id="s-goal-v" style="min-width:3ch">${settings4.goal}</span></div></div>
        <div class="setting"><div><strong>Yearly challenge</strong><p>Volumes and books to finish this year.</p></div>
          <div style="display:flex;align-items:center;gap:10px"><input type="range" id="s-ygoal" min="1" max="200" step="1" value="${settings4.yearGoal}" style="accent-color:var(--accent)"><span class="mono tnum" id="s-ygoal-v" style="min-width:3ch">${settings4.yearGoal}</span></div></div>
      </div>

      ${(await import("../reminders.js")).reminderPanelHtml()}

      ${(await import("../privacy.js")).privacyPanelHtml()}

      <div class="panel" id="a11y"><h3 class="h3">Accessibility</h3>
        <p id="a11y-status" class="visually-hidden" role="status" aria-live="polite" aria-atomic="true"></p>
        ${(await import("../a11y.js")).a11yPanelExtraHtml(settings4.a11y, seg)}
        <div class="setting"><div><strong id="s-a11y-motion">Motion</strong><p>Reduce turns off page turns, the 3D cover flow, page transitions, Wrapped animations and moving backgrounds. "Follow device" uses your system setting.</p></div>${seg("motion", "a11y", [["system", "Follow device"], ["reduce", "Reduce motion"]])}</div>
        <div class="setting"><div><strong id="s-a11y-font">Interface font</strong><p>Atkinson Hyperlegible is designed for low vision. OpenDyslexic has weighted letter bottoms some dyslexic readers find easier. Both are also in the book reader's Aa menu.</p></div>${seg("font", "a11y", [["default", "Default"], ["hyperlegible", "Hyperlegible"], ["dyslexic", "OpenDyslexic"]])}</div>
        <div class="setting"><div><strong id="s-a11y-scale">Text size</strong><p>Scales the whole interface. Readers have their own size controls.</p></div>${seg("scale", "a11y", [["100", "100%"], ["112", "112%"], ["125", "125%"], ["140", "140%"], ["160", "160%"], ["180", "180%"]])}</div>
        ${[
    ["underline", "Underline links", "Make links easier to distinguish from surrounding text."],
    ["focus", "Strong focus outlines", "Show a thicker outline around the focused control."],
    ["contrast", "Higher contrast", "Increase contrast for text, borders and controls in the app shell."],
    ["targets", "Larger controls", "Increase the tap area for navigation and common controls."],
    ["shortcuts", "Single-key shortcuts", "Use letter, number and punctuation shortcuts in navigation, the readers and the main World map. Ctrl or Command plus K still opens Search."],
    ["worldAnnouncements", "World location announcements", "Announce region changes and nearby actions on the main map while it has focus."],
    ["worldStepControls", "World step buttons", "Move north, south, east or west one tile at a time with a click, tap or keyboard activation."],
    ["untimedFishing", "Untimed World fishing", "Wait for a bite, then reel in whenever you are ready. Applies to fishing on the main World map."],
    ["instantDialogue", "Instant visual novel text", "Show each line in full as soon as it appears."],
    ["explicitDialogueControls", "Deliberate visual novel advance", "Use Continue, choices, or the keyboard. Clicking the scene or scrolling will leave the current line in place."]
  ].map(([key, label, help]) => `<div class="setting"><div><label for="a11y-${key}"><strong>${label}</strong></label><p id="a11y-${key}-help">${help}</p></div><input type="checkbox" id="a11y-${key}" data-a11y="${key}" aria-describedby="a11y-${key}-help" ${settings4.a11y[key] ? "checked" : ""}></div>`).join("")}
        <div class="setting"><a href="#world">Open Kitsune World</a><a href="#vn">Open visual novels</a></div>
      </div>

      <div class="panel" id="sync"><h3 class="h3">Sync between devices</h3>
        <p class="muted" style="margin:0 0 6px;font-size:13px">No account needed. Sync carries reading positions, bookmarks, highlights, stats (and with them your Den level), vocabulary, Up next, the wishlist, and the free and linked titles in your library. Files you added stay on their device. Nothing is overwritten: the newest position wins and everything else is combined.</p>
        <div class="setting"><div><strong>Sync file</strong><p id="sy-file-p">${"showSaveFilePicker" in window ? "Save a sync file in a folder your cloud drive already syncs (iCloud Drive, Dropbox, OneDrive, Google Drive). Choose the same file on your other computers and Kitsune keeps them in step while it's open." : "Sync files work in Chrome and Edge on a computer. On this device, use a sync code below."}</p></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap" id="sy-file-btns"></div></div>
        <div class="setting"><div><strong>Sync code</strong><p>Copy a code here, paste it on your phone or another browser, and the two merge. Works anywhere.</p></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-accent" type="button" id="sy-copy">${icon("upload")}Copy sync code</button><button class="btn" type="button" id="sy-paste">${icon("download")}Paste a code</button></div></div>
        <p class="status" id="sy-status" role="status"></p>
      </div>

      <div class="panel"><h3 class="h3">Manga reader defaults</h3>
        <div class="setting"><div><strong>Layout</strong><p>Spread shows two pages side by side.</p></div>${seg("mode", "manga", [["single", "Single"], ["double", "Spread"], ["scroll", "Long strip / webtoon"]])}</div>
        <div class="setting"><div><strong>Direction</strong><p>Each series remembers its own direction and layout once you change it in the reader.</p></div>${seg("dir", "manga", [["rtl", "Right to left"], ["ltr", "Left to right"]])}</div>
        <div class="setting"><div><strong>Fit</strong></div>${seg("fit", "manga", [["height", "Screen"], ["tall", "Height"], ["width", "Width"], ["original", "Original"]])}</div>
        <div class="setting"><div><strong>Go to the next volume automatically</strong><p>At the end of a volume, offer the next one in the series.</p></div><input type="checkbox" data-bool="autoNext" ${m.autoNext ? "checked" : ""} style="accent-color:var(--accent);width:20px;height:20px"></div>
        <div class="setting"><div><strong>High-quality scans</strong><p>Archive.org pages at 1400px. Turn off to save data.</p></div><input type="checkbox" data-bool="hq" ${m.hq ? "checked" : ""} style="accent-color:var(--accent);width:20px;height:20px"></div>
      </div>

      <div class="panel"><h3 class="h3">Book reader defaults</h3>
        <div class="setting"><div><strong>Theme</strong></div>${seg("theme", "book", [["paper", "Paper"], ["sepia", "Sepia"], ["matcha", "Matcha"], ["night", "Night"], ["ink", "Ink"]])}</div>
        <div class="setting"><div><strong>Typeface</strong></div>${seg("font", "book", [["literata", "Literata"], ["mincho", "Mincho"], ["atkinson", "Hyperlegible"], ["sans", "Sans"]])}</div>
        <div class="setting"><div><strong>Layout</strong></div>${seg("layout", "book", [["scroll", "Scroll"], ["paged", "Pages"]])}</div>
        <p class="hint">Size, spacing and width can be changed inside the reader.</p>
      </div>

      <div class="panel" id="profiles">
        <div class="pf-panel-head">
          <div>
            <h3 class="h3">Profiles</h3>
            <p class="muted" style="margin:0;font-size:13px">Everyone sharing this device gets their own library, progress, notes, avatar, banner, goals, and safety settings. Files aren't shared between profiles.</p>
          </div>
          <div class="pf-panel-actions">
            <a class="btn btn-sm" href="#profile">${icon("book")}My profile</a>
            <button class="btn btn-sm" type="button" id="p-tour">${icon("star")}Tutorial</button>
            <button class="btn btn-sm btn-ghost" type="button" id="p-tour-reset">Reset tour</button>
            <button class="btn btn-sm" type="button" id="p-hub">${icon("grid")}Who's reading?</button>
            <button class="btn btn-sm" type="button" id="p-import">${icon("download")}Import card</button>
            <button class="btn btn-sm btn-accent" type="button" id="p-add">${icon("plus")}Add a profile</button>
          </div>
        </div>
        <label class="check" style="margin:6px 0 2px"><input type="checkbox" id="p-ask-launch" ${PUI.isAskOnLaunch() ? "checked" : ""}> Ask who's reading on launch (when 2+ profiles exist)</label>
        <div class="pf-grid" id="pf-settings-grid">
          ${profs.map((p, i) => PUI.renderProfileCardHtml(p, { isCurrent: p.id === curId, index: i, total: profs.length, showReorder: true })).join("")}
        </div>
      </div>

      <div class="panel" id="world"><h3 class="h3">Kitsune World</h3>
        <div class="setting"><div><strong>AI character voices</strong><p>Let all characters speak in character using Pollinations or local AI.</p></div>${seg("aiDialogue", "world", [[true, "On"], [false, "Off"]])}</div>
        <div class="setting"><div><strong>AI character commands</strong><p>Allow characters to execute live world actions (orders, buffs, powers, teleport, compulsion).</p></div>${seg("aiCommands", "world", [[true, "On"], [false, "Off"]])}</div>
        <div class="setting"><div><strong>AI voice engine</strong><p>Use Pollinations (free cloud), on-device local AI (WebGPU / browser), or follow Ask AI.</p></div>${seg("aiProvider", "world", [["auto", "Auto"], ["pollinations", "Pollinations"], ["local", "Local AI"]])}</div>
        <div class="setting"><div><strong>Mind control &amp; compulsions</strong><p>Madison's friendship cupcakes in Blackwood and Calypso's Siren Song in Incarnate.</p></div>${seg("mindControl", "world", [[true, "On"], [false, "Off"]])}</div>
        <div class="setting"><div><strong>Blackwood student powers</strong><p>Students and staff actively cast campus hexes and powers nearby.</p></div>${seg("blackwoodPowers", "world", [[true, "On"], [false, "Off"]])}</div>
        <div class="setting"><div><strong>Realm walk speed</strong><p>Movement speed multiplier inside all Book Realms and Delves.</p></div>${seg("walkSpeed", "world", [[1, "1\xD7"], [1.25, "1.25\xD7"], [1.5, "1.5\xD7"]])}</div>
        <div class="setting"><div><strong>Realm enemy pace</strong><p>Adjust how fast hounds and monsters chase you in Book Realms.</p></div>${seg("houndAggro", "world", [[0.75, "Calm"], [1, "Normal"], [1.25, "Fierce"]])}</div>
        <div class="setting"><div><strong>Atmospheric lighting &amp; weather</strong><p>Tint overlays and ambient atmosphere inside realms.</p></div>${seg("weatherEffects", "world", [[true, "On"], [false, "Off"]])}</div>
        <div class="setting"><div><strong>Gentle realm recovery</strong><p>Slowly recover 1 health every 8 seconds outside boss fights.</p></div>${seg("autoHeal", "world", [[false, "Off"], [true, "On"]])}</div>
        <div class="setting"><div><strong>Overworld pace</strong><p>Multiply walking and riding speed across the Kitsune World overworld.</p></div>${seg("overworldSpeed", "world", [[1, "1\xD7"], [1.25, "1.25\xD7"], [1.5, "1.5\xD7"]])}</div>
        <div class="setting"><div><strong>Overworld weather particles</strong><p>Show rain and snow particles in the Kitsune World overworld.</p></div>${seg("worldWeather", "world", [[true, "On"], [false, "Off"]])}</div>
        <div class="setting"><div><strong>Overworld minimap</strong><p>Show or hide the corner minimap while exploring the Kitsune World.</p></div>${seg("showMinimap", "world", [[true, "On"], [false, "Off"]])}</div>
        <div class="setting"><div><strong>Night darkness</strong><p>Adjust how dark Kitsune World gets at dusk and night.</p></div>${seg("nightDarkness", "world", [["bright", "Bright"], ["auto", "Auto"], ["deep", "Deep"]])}</div>
        <div class="setting"><div><strong>Lantern glow radius</strong><p>Expand the light radius around your fox and lit lanterns at night.</p></div>${seg("lanternRadius", "world", [[1, "1\xD7"], [1.4, "1.4\xD7"], [1.8, "1.8\xD7"]])}</div>
        <div class="setting"><div><strong>Book Realm mon rewards</strong><p>Multiply mon earned from Book Realm quests, relics, and delves.</p></div>${seg("realmRewards", "world", [[1, "1\xD7"], [1.5, "1.5\xD7"], [2, "2\xD7"]])}</div>
        <div class="setting"><div><strong>Realm monster respawn</strong><p>Choose whether defeated monsters respawn after a delay in Book Realms.</p></div>${seg("realmRespawn", "world", [[true, "On"], [false, "Off"]])}</div>
        <div class="setting"><div><strong>Overworld camera zoom</strong><p>Adjust how close or wide the camera frames Kitsune World.</p></div>${seg("worldZoom", "world", [[0.85, "Wide"], [1, "Normal"], [1.2, "Close"]])}</div>
        <div class="setting"><div><strong>Overworld pet companion</strong><p>Show your active Winterfest pet following beside you in the overworld.</p></div>${seg("showPet", "world", [[true, "Show"], [false, "Hide"]])}</div>
        <div class="setting"><div><strong>Realm damage numbers</strong><p>Show floating hit, heal, and XP numbers during Book Realm combat.</p></div>${seg("realmDamageNumbers", "world", [[true, "On"], [false, "Off"]])}</div>
        <div class="setting"><div><strong>Realm stamina recovery</strong><p>Multiply how quickly stamina refills in Book Realms.</p></div>${seg("realmStaminaRegen", "world", [[1, "1\xD7"], [1.5, "1.5\xD7"], [2, "2\xD7"]])}</div>
        <div class="setting"><div><strong>World visual effects</strong><p>Reduce particles and weather animation for a lighter map.</p></div>${seg("worldEffects", "world", [["full", "Full"], ["reduced", "Reduced"], ["off", "Off"]])}</div>
        <div class="setting"><div><strong>Realm pet companion</strong><p>Let your active Winterfest pet follow and help during realm battles.</p></div>${seg("showRealmPet", "world", [[true, "Show"], [false, "Hide"]])}</div>
        <div class="setting"><div><strong>Realm damage taken</strong><p>Adjust how much health enemy attacks remove in Book Realms.</p></div>${seg("realmDamageTaken", "world", [[0.75, "Gentle"], [1, "Normal"], [1.25, "Hard"]])}</div>
      </div>

      <div class="panel" id="limits"><h3 class="h3">Rate limits</h3>
        <div class="setting"><div><strong>AI voice requests / min</strong><p>Caps Pollinations and local AI character chat calls per minute.</p></div>${seg("aiPerMin", "limits", [[5, "5"], [10, "10"], [20, "20"], [40, "40"], [0, "Unlimited"]])}</div>
        <div class="setting"><div><strong>AI reply cooldown</strong><p>Minimum seconds between character AI voice requests.</p></div>${seg("aiCooldown", "limits", [[0, "0s"], [2, "2s"], [5, "5s"], [10, "10s"]])}</div>
        <div class="setting"><div><strong>Daily Quarry trips</strong><p>Maximum surface quarry runs allowed per day.</p></div>${seg("quarryPerDay", "limits", [[4, "4"], [8, "8"], [12, "12"], [99, "Unlimited"]])}</div>
        <div class="setting"><div><strong>Daily Arcade Snowbell cap</strong><p>Maximum Winterfest Snowbells earned per day in the Arcade.</p></div>${seg("arcadeCap", "limits", [[250, "250"], [500, "500"], [1e3, "1,000"], [9999, "Unlimited"]])}</div>
        <div class="setting"><div><strong>AI rate counter</strong><p id="s-rate-status">Checking current minute usage\u2026</p></div><button class="btn" type="button" id="s-rate-reset">Reset counter</button></div>
      </div>

      <div class="panel" id="ai"><h3 class="h3">AI (optional)</h3>
        <div class="setting"><div><strong>AI engine</strong><p>Explain passages, summarize pages, chat about books and imagine pictures. Off until you choose: Pollinations (free, cloud), Puter (free account, cloud), or private on-device models with WebGPU or your browser's built-in AI.</p></div>
          <div class="toolbar" style="margin:0"><span class="chip" id="s-ai-name"></span><button class="btn" type="button" id="s-ai">Choose\u2026</button><a class="btn" href="#ai">Open Ask AI</a></div></div>
      </div>

      ${(await import("../ads.js")).adsPanelHtml()}

      <div class="panel" id="data"><h3 class="h3">Your data</h3>
        <div class="setting"><div><strong>Storage on this device</strong><p>${est ? `${fmtBytes(est.usage)} used of about ${fmtBytes(est.quota)} available.` : "Your browser doesn't report storage use."} ${persisted ? "Protected from automatic cleanup." : "Your browser may clear it if space runs low."}</p>
          ${est ? `<div class="meter"><i style="width:${Math.max(1, est.usage / est.quota * 100).toFixed(1)}%"></i></div>` : ""}</div>
          ${persisted ? `<span class="pill completed">${icon("check")}Protected</span>` : `<button class="btn" type="button" id="s-persist">Protect storage</button>`}</div>
        <div class="setting"><div><strong>Back up</strong><p>Everything in one .zip: library details, progress, bookmarks, highlights, notes and stats. Include files to move your manga too.</p>
          <label class="check" style="margin-top:8px"><input type="checkbox" id="s-withfiles"> Include files I added (can be large)</label></div>
          <button class="btn btn-accent" type="button" id="s-backup">${icon("download")}Make backup</button></div>
        <div class="setting"><div><strong>Restore</strong><p>Merge a Kitsune backup into this library. Nothing here is deleted.</p></div>
          <label class="btn" style="position:relative">${icon("upload")}Choose backup<input type="file" id="s-restore" accept=".zip,.json" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label></div>
        <div class="setting"><div><strong>Embed Kitsune as an iframe</strong><p>Generate an <code>&lt;iframe&gt;</code> snippet or embed URL for any Kitsune page, reader, or world.</p></div>
          <button class="btn" type="button" id="s-embed-copy">${icon("browser")}Copy embed snippet</button></div>
        <div class="setting"><div><strong>Reset Kitsune</strong><p>Delete your library, files, progress and settings from this browser.</p></div>
          <button class="btn" type="button" id="s-reset" style="color:var(--bad)">${icon("trash")}Delete everything</button></div>
        <p class="status" id="s-status" role="status"></p>
      </div>

      <div class="panel" data-tab="a11y"><h3 class="h3">Keyboard</h3>
        <p class="mono" style="font-size:12.5px;line-height:2;margin:0;color:var(--muted)">
          \u2318K or / \xB7 search everything<br>1\u20135 \xB7 Home, Library, Discover, Books, Link<br>
          Manga: \u2190 \u2192 turn \xB7 Space next \xB7 T thumbnails \xB7 B bookmark \xB7 F full screen \xB7 Z zoom \xB7 S settings \xB7 Esc close<br>
          Books: \u2190 \u2192 page \xB7 T contents \xB7 / search in book \xB7 B bookmark \xB7 R read aloud \xB7 Esc close</p><button class="btn" type="button" id="s-shortcut-help">Show keyboard shortcuts</button></div>

      <div class="panel"><h3 class="h3">About</h3>
        <p class="muted" style="margin:0">Kitsune ${lib.features.host === "local" ? "is running on this computer" : "is hosted on Vercel"}. Book and series info comes from Project Gutenberg (Gutendex), Internet Archive, LibriVox and AniList. Your files never leave this device.</p></div>
    </div>`;
  mountTabs(view, params);
  $("#s-shortcut-help", view).onclick = showShortcuts;
  if (params?.[0] === "data") $("#data", view).scrollIntoView({ block: "start" });
  if (params?.[0] === "profiles") $("#profiles", view).scrollIntoView({ block: "start" });
  const refreshProfiles = () => render(view, _name, ["profiles"]);
  $("#p-add", view).onclick = () => PUI.openProfileEditor(null, { onSave: refreshProfiles });
  $("#p-tour", view).onclick = async () => (await import("../onboarding.js")).openOnboarding({ onComplete: refreshProfiles });
  $("#p-tour-reset", view).onclick = async () => {
    const OB = await import("../onboarding.js");
    OB.resetOnboarding();
    OB.openOnboarding({ startStep: 0, onComplete: refreshProfiles });
  };
  $("#p-hub", view).onclick = () => PUI.openProfileSwitcher({ onChange: refreshProfiles });
  $("#p-import", view).onclick = () => PUI.pickAndImportProfileCard(refreshProfiles);
  $("#p-ask-launch", view).onchange = (e) => PUI.setAskOnLaunch(e.target.checked);
  PUI.wireProfileActions($("#pf-settings-grid", view), { onChange: refreshProfiles });
  PUI.hydrateProfileStats($("#pf-settings-grid", view));
  import("../ai.js").then((AI) => {
    const n = $("#s-ai-name", view);
    if (n) n.textContent = AI.engineName();
    $("#s-ai", view)?.addEventListener("click", async () => {
      await AI.setup();
      if (n) n.textContent = AI.engineName();
    });
  });
  $("#s-theme", view).onclick = (e) => {
    const x = e.target.closest("[data-v]");
    if (!x) return;
    settings4.theme = x.dataset.v;
    saveSettings4();
    $$("#s-theme button", view).forEach((y) => y.setAttribute("aria-pressed", String(y === x)));
  };
  {
    const night = () => {
      settings4.nightSchedule = { on: $("#s-night", view).checked, from: $("#s-night-from", view).value || "20:00", to: $("#s-night-to", view).value || "07:00" };
      saveSettings4();
      import("../store.js").then((S) => S.applyTheme());
    };
    ["#s-night", "#s-night-from", "#s-night-to"].forEach((id) => $(id, view)?.addEventListener("change", night));
  }
  $("#s-cw-gate", view)?.addEventListener("change", (e) => {
    try {
      localStorage.setItem("kitsune.cwGate", e.target.checked ? "1" : "0");
    } catch {
    }
    toast3("Saved.");
  });
  $("#s-cw-muted", view)?.addEventListener("change", (e) => {
    try {
      localStorage.setItem("kitsune.mutedCW", e.target.value);
    } catch {
    }
    toast3("Muted keywords updated.");
  });
  $("#s-cw-hide", view)?.addEventListener("change", (e) => {
    try {
      localStorage.setItem("kitsune.hideMutedCW", e.target.checked ? "1" : "0");
    } catch {
    }
    toast3("Saved.");
  });
  $("#s-accent", view).onclick = (e) => {
    const x = e.target.closest("[data-v]");
    if (!x) return;
    settings4.accent = x.dataset.v;
    saveSettings4();
    $$("#s-accent .swatch", view).forEach((y) => y.setAttribute("aria-pressed", String(y === x)));
  };
  Promise.resolve().then(() => (init_cursorpicker(), cursorpicker_exports)).then((m2) => {
    const b2 = $("#s-cursors", view);
    if (b2) m2.mountCursorPicker(b2);
  }).catch(() => {
  });
  Promise.resolve().then(() => (init_decorpicker(), decorpicker_exports)).then((m2) => {
    const b2 = $("#s-decor", view);
    if (b2) m2.mountDecor(b2);
  }).catch(() => {
  });
  mountImageChoices($("#s-images", view));
  $("#s-custom", view).oninput = (e) => {
    settings4.accent = "custom";
    settings4.customAccent = e.target.value;
    saveSettings4();
    $$("#s-accent .swatch", view).forEach((y) => y.setAttribute("aria-pressed", String(y.tagName === "LABEL")));
  };
  $("#s-font", view).onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const face = new FontFace("KitsuneUser", await f.arrayBuffer());
      await face.load();
      kvSet2("userFont", { name: f.name.replace(/\.[^.]+$/, ""), blob: f });
      settings4.book.font = "custom";
      saveSettings4();
      toast3(`\u201C${f.name}\u201D is now your reading font.`);
      render(view, _name, params);
    } catch {
      toast3("That file isn't a font Kitsune can use. Try a .ttf, .otf or .woff2 file.");
    }
  };
  $("#s-font-rm", view)?.addEventListener("click", () => {
    kvSet2("userFont", null);
    if (settings4.book.font === "custom") {
      settings4.book.font = "literata";
      saveSettings4();
    }
    render(view, _name, params);
  });
  $("#s-lite-toggle", view)?.addEventListener("click", async () => {
    (await import("../lite.js")).toggleLite(true);
  });
  $("#s-lite-theme", view)?.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-v]");
    if (!b) return;
    const { setLiteTheme } = await import("../lite.js");
    const next = setLiteTheme(b.dataset.v);
    $$("#s-lite-theme button", view).forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.v === next)));
  });
  $("#s-lite-font", view)?.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-v]");
    if (!b) return;
    const { setLiteFont } = await import("../lite.js");
    const next = setLiteFont(b.dataset.v);
    $$("#s-lite-font button", view).forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.v === next)));
  });
  $("#s-lite-copy", view)?.addEventListener("click", async () => {
    const { getLiteTheme, getLiteFont } = await import("../lite.js");
    const u = new URL(location.origin + "/");
    u.searchParams.set("lite", "1");
    const t = getLiteTheme();
    const f = getLiteFont();
    if (t !== "system") u.searchParams.set("theme", t);
    if (f !== "sans") u.searchParams.set("font", f);
    u.hash = "home";
    try {
      await navigator.clipboard.writeText(u.toString());
      toast3(`Copied ${u.pathname}${u.search}${u.hash}`);
    } catch {
      toast3(u.toString());
    }
  });
  $("#s-goal", view).oninput = (e) => {
    settings4.goal = Number(e.target.value);
    $("#s-goal-v", view).textContent = settings4.goal;
    saveSettings4();
  };
  $("#s-ygoal", view).oninput = (e) => {
    settings4.yearGoal = Number(e.target.value);
    $("#s-ygoal-v", view).textContent = settings4.yearGoal;
    saveSettings4();
  };
  $$("[data-set]", view).forEach((g) => g.onclick = (e) => {
    const x = e.target.closest("[data-v]");
    if (!x) return;
    const v = x.dataset.v;
    settings4[g.dataset.sub][g.dataset.set] = v === "true" ? true : v === "false" ? false : g.dataset.sub === "limits" || g.dataset.sub === "world" && ["walkSpeed", "overworldSpeed", "houndAggro", "lanternRadius", "worldZoom", "realmRewards", "realmStaminaRegen", "realmDamageTaken"].includes(g.dataset.set) ? Number(v) : v;
    saveSettings4();
    $$("button", g).forEach((y) => y.setAttribute("aria-pressed", String(y === x)));
    if (g.dataset.sub === "a11y") {
      const label = $("#s-a11y-" + g.dataset.set, view)?.textContent?.trim() || "Accessibility preference";
      const status = $("#a11y-status", view);
      if (status) status.textContent = `${label}: ${x.textContent.trim()} selected.`;
    }
  });
  $$("[data-bool]", view).forEach((c) => c.onchange = () => {
    settings4.manga[c.dataset.bool] = c.checked;
    saveSettings4();
  });
  $$("[data-a11y]", view).forEach((c) => c.onchange = () => {
    settings4.a11y[c.dataset.a11y] = c.checked;
    saveSettings4();
  });
  (await import("../a11y.js")).wireA11yPanelExtra(view, () => render(view, _name, ["a11y"]));
  wireSync(view);
  (await import("../reminders.js")).wireReminderPanel(view, () => render(view, _name, ["reminder"]));
  (await import("../privacy.js")).wirePrivacyPanel(view, () => render(view, _name, ["privacy"]));
  (await import("../ads.js")).wireAdsPanel(view, () => render(view, _name, ["ads"]));
  $("#s-embed-copy", view)?.addEventListener("click", async () => {
    try {
      const { buildEmbedUrl, buildIframeHtml } = await import("../iframe.js");
      const snippet = buildIframeHtml({ url: buildEmbedUrl("home", { chrome: "minimal" }), title: "Kitsune" });
      await navigator.clipboard?.writeText(snippet);
      toast3("Copied iframe embed snippet.");
    } catch { toast3("Couldn't copy embed snippet."); }
  });
  $("#s-persist", view)?.addEventListener("click", async () => {
    const ok = await navigator.storage.persist().catch(() => false);
    toast3(ok ? "Storage is protected." : "Your browser didn't allow it. Installing Kitsune as an app usually helps.");
    render(view, _name, params);
  });
  import("../world/mindai.js").then(({ getRateStatus, resetRateLimits }) => {
    const show = () => {
      const r = getRateStatus(), el = $("#s-rate-status", view);
      if (el) el.textContent = r.max ? `${r.used}/${r.max} AI voice calls used this minute${r.wait ? ` \xB7 ${r.wait}s cooldown` : ""}` : `${r.used} AI voice calls used this minute (Unlimited)`;
    };
    show();
    $("#s-rate-reset", view)?.addEventListener("click", () => {
      resetRateLimits();
      show();
      toast3("Rate limit counter reset.");
    });
  }).catch(() => {
  });
  $("#s-backup", view).onclick = () => backup($("#s-withfiles", view).checked, $("#s-status", view));
  $("#s-restore", view).onchange = (e) => e.target.files[0] && restore(e.target.files[0], $("#s-status", view));
  $("#s-reset", view).onclick = async () => {
    if (!await confirmBox2("Delete everything?", "Your library, added files, progress, highlights, notes, stats and settings are removed from this browser. This can't be undone.", "Delete everything")) return;
    await idb.clear("items");
    await idb.clear("kv");
    try {
      Object.keys(localStorage).filter((k) => k.startsWith("kitsune.")).forEach((k) => localStorage.removeItem(k));
    } catch {
    }
    location.hash = "home";
    location.reload();
  };
}
async function wireSync(view) {
  const S = await import("../sync.js");
  const status = $("#sy-status", view), say = (t, err) => {
    status.className = "status" + (err ? " err" : "");
    status.textContent = t;
  };
  const fileBtns = async () => {
    const box = $("#sy-file-btns", view);
    if (!box || !S.fileSyncSupported()) return;
    const h = await S.syncFileHandle();
    const last = Number(localStorage.getItem("kitsune.lastSync") || 0);
    box.innerHTML = h ? `<button class="btn btn-accent" type="button" id="sy-now">Sync now</button><button class="btn" type="button" id="sy-stop">Stop syncing</button>` : `<button class="btn btn-accent" type="button" id="sy-choose">Choose a sync file</button>`;
    if (h) say(`Syncing with ${h.name}${last ? `, last synced ${new Date(last).toLocaleString()}` : ""}.`);
    $("#sy-choose", view)?.addEventListener("click", async () => {
      try {
        const r = await S.chooseSyncFile();
        say(r?.needsPermission ? "Kitsune needs permission to use that file." : `Synced. ${r.newItems ? plural(r.newItems, "title") + " added. " : ""}`);
        S.startAutoSync();
        fileBtns();
      } catch (e) {
        if (e.name !== "AbortError") say(e.message, true);
      }
    });
    $("#sy-now", view)?.addEventListener("click", async () => {
      try {
        const r = await S.syncNow({ ask: true });
        say(r?.needsPermission ? "Kitsune needs permission to use the sync file." : `Synced${r.newItems ? `, ${plural(r.newItems, "title")} added` : ""}.`);
        fileBtns();
      } catch (e) {
        say(e.message, true);
      }
    });
    $("#sy-stop", view)?.addEventListener("click", async () => {
      await S.forgetSyncFile();
      say("Stopped syncing. The file is still where you saved it.");
      fileBtns();
    });
  };
  fileBtns();
  $("#sy-copy", view).onclick = async () => {
    say("Making a sync code\u2026");
    try {
      const code = await S.makeCode();
      try {
        await navigator.clipboard.writeText(code);
        say(`Copied a sync code (${Math.ceil(code.length / 1024)} KB). Paste it on your other device in Settings \u2192 Sync between devices.`);
      } catch {
        modal({ title: "Your sync code", body: `<p class="muted" style="margin-top:0">Copy all of this and paste it on your other device.</p><textarea class="field" readonly rows="8" style="width:100%;font:12px var(--f-mono);word-break:break-all">${esc4(code)}</textarea>` });
        say("Your sync code is ready.");
      }
    } catch (e) {
      say(e.message, true);
    }
  };
  $("#sy-paste", view).onclick = () => {
    const m = modal({
      title: "Paste a sync code",
      body: `<form class="form" id="sy-f"><textarea class="field" id="sy-code" rows="7" placeholder="KITSUNE1\u2026" style="width:100%;font:12px var(--f-mono)" required></textarea><p class="status" id="sy-f-s"></p></form>`,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="sy-f">Merge</button>`
    });
    $("#sy-f", m.root).onsubmit = async (e) => {
      e.preventDefault();
      const st = $("#sy-f-s", m.root);
      try {
        const r = await S.readCode($("#sy-code", m.root).value);
        m.close();
        say(`Merged. ${plural(r.progress, "reading position")} checked${r.newItems ? `, ${plural(r.newItems, "title")} added` : ""}.`);
      } catch (err) {
        st.className = "status err";
        st.textContent = err.message || "That code couldn't be read. Copy it again, all of it.";
      }
    };
  };
}
async function backup(withFiles, status) {
  status.className = "status";
  status.textContent = "Packing your backup\u2026";
  kvFlush();
  try {
    const JSZip = await getJSZip();
    const zip = new JSZip();
    const items = await idb.all("items"), kv = await idb.all("kv");
    const meta = [];
    let files = 0;
    for (const it of items) {
      const copy = { ...it, source: { ...it.source } };
      delete copy.offline;
      delete copy.offlineBytes;
      delete copy.source.epubBlob;
      if (it.coverBlob) {
        if (withFiles) zip.file(`files/${it.id}/cover`, it.coverBlob);
        delete copy.coverBlob;
        copy._cover = withFiles;
      }
      if (it.source?.kind === "blobs") {
        if (withFiles) {
          it.source.blobs.forEach((b, i) => zip.file(`files/${it.id}/${String(i).padStart(4, "0")}`, b));
          files += it.source.blobs.length;
          copy.source.blobs = it.source.blobs.map((b) => b.type);
        } else copy.source.blobs = null;
      }
      if (it.source?.blob) {
        if (withFiles) {
          zip.file(`files/${it.id}/doc`, it.source.blob);
          files++;
          copy.source.blob = it.source.blob.type || "application/octet-stream";
        } else copy.source.blob = null;
      }
      if (it.source?.kind === "server") continue;
      meta.push(copy);
    }
    zip.file("kitsune.json", JSON.stringify({ app: "Kitsune", version: 2, created: (/* @__PURE__ */ new Date()).toISOString(), items: meta, kv }, null, 1));
    const blob = await zip.generateAsync({ type: "blob", compression: withFiles ? "STORE" : "DEFLATE" }, (m) => status.textContent = `Packing your backup\u2026 ${Math.round(m.percent)}%`);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `kitsune-backup-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.zip`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
    status.textContent = `Backup ready: ${plural(meta.length, "item")}${withFiles ? `, ${plural(files, "file")}` : ""}, ${fmtBytes(blob.size)}.`;
  } catch (e) {
    status.className = "status err";
    status.textContent = e.message;
  }
}
async function restore(file, status) {
  status.className = "status";
  status.textContent = "Reading backup\u2026";
  try {
    const JSZip = await getJSZip();
    let data, zip = null;
    if (/\.json$/i.test(file.name)) data = JSON.parse(await file.text());
    else {
      zip = await JSZip.loadAsync(file);
      data = JSON.parse(await zip.file("kitsune.json").async("string"));
    }
    if (data.app !== "Kitsune") throw new Error("That isn't a Kitsune backup.");
    let added = 0, skipped = 0;
    for (const it of data.items) {
      const s = it.source || {};
      const get = async (p, type) => {
        const f = zip?.file(p);
        return f ? new Blob([await f.async("arraybuffer")], { type }) : null;
      };
      if (s.kind === "blobs") {
        if (!s.blobs) {
          skipped++;
          continue;
        }
        const blobs = [];
        for (const [i, type] of s.blobs.entries()) {
          const b = await get(`files/${it.id}/${String(i).padStart(4, "0")}`, type);
          if (b) blobs.push(b);
        }
        if (!blobs.length) {
          skipped++;
          continue;
        }
        s.blobs = blobs;
      }
      if (s.blob !== void 0) {
        if (!s.blob) {
          skipped++;
          continue;
        }
        const b = await get(`files/${it.id}/doc`, s.blob);
        if (!b) {
          skipped++;
          continue;
        }
        s.blob = b;
      }
      if (it._cover) {
        it.coverBlob = await get(`files/${it.id}/cover`, "image/jpeg") || void 0;
      }
      delete it._cover;
      await idb.put("items", it);
      added++;
      status.textContent = `Restoring\u2026 ${added}`;
    }
    for (const row2 of data.kv || []) {
      const cur = await idb.get("kv", row2.k);
      if (!cur || row2.k === "settings") {
        await idb.put("kv", row2);
        continue;
      }
      if (row2.k === "stats") {
        const m = cur.v;
        for (const [d, v] of Object.entries(row2.v.days || {})) if (!m.days[d] || m.days[d].secs < v.secs) m.days[d] = v;
        m.finished = [...m.finished, ...(row2.v.finished || []).filter((f) => !m.finished.some((x) => x.id === f.id))];
        await idb.put("kv", { k: "stats", v: m });
      } else if (Array.isArray(row2.v)) await idb.put("kv", { k: row2.k, v: [...cur.v, ...row2.v.filter((x) => !cur.v.some((y) => JSON.stringify(y) === JSON.stringify(x)))] });
      else if (typeof row2.v === "object" && row2.v) await idb.put("kv", { k: row2.k, v: { ...row2.v, ...cur.v } });
    }
    status.textContent = `Restored ${plural(added, "item")}${skipped ? ` (${skipped} saved without their files were skipped)` : ""}. Reloading\u2026`;
    setTimeout(() => location.reload(), 1200);
  } catch (e) {
    status.className = "status err";
    status.textContent = e.message || "That backup couldn't be read.";
  }
}
export {
  render
};
