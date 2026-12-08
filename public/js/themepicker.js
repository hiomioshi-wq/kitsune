// Instant Theme & Appearance Switcher: base mode, accent colors, 35+ curated presets, and custom themes.
import { $, $$, esc, icon, modal, ls } from "./util.js";
import { settings, saveSettings, ACCENTS } from "./store.js";
import { PRESETS, getCustomThemes } from "./themes.js";

function swatchBtn(choice, t, active) {
  return `<button class="tp-swatch${active ? " is-active" : ""}" type="button" data-tp-theme="${esc(choice)}" aria-pressed="${active}">
    <span class="tp-prev" style="background:${t.bg};border-color:${t.line}">
      <span class="tp-bar" style="background:${t.surface};border-color:${t.line}">
        <i style="background:${t.accent}"></i><i style="background:${t.muted};opacity:.45"></i>
      </span>
      <span class="tp-lines"><b style="background:${t.ink}"></b><b style="background:${t.muted};width:62%"></b></span>
    </span>
    <span class="tp-meta"><strong>${esc(t.name)}</strong><small>${t.mode === "light" ? "Light" : "Dark"}</small></span>
  </button>`;
}

export function openThemePicker(onSync) {
  let modeFilter = "all";
  const m = modal({
    title: "Theme & appearance",
    wide: true,
    body: `<div class="tp-wrap" id="tp-wrap"></div>`,
    actions: `<a class="btn" href="#studio" data-tp-studio>${icon("sliders")}Open Theme Studio</a><button class="btn btn-accent" type="button" data-close>Done</button>`,
  });
  const wrap = $("#tp-wrap", m.root);
  const custom = getCustomThemes();

  const applyThemeChoice = (choice) => {
    settings.theme = choice;
    if (!/:/.test(choice)) {
      document.getElementById("kt-theme")?.remove();
      ls.set("themeCss", "");
    }
    saveSettings();
    onSync?.();
    draw();
  };

  const draw = () => {
    const cur = settings.theme || "system";
    const curAcc = settings.accent || "amber";
    const isDarkNow = document.documentElement.dataset.theme === "dark" ||
      (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);

    const presetEntries = Object.entries(PRESETS).filter(([, t]) => modeFilter === "all" || t.mode === modeFilter);
    const customEntries = Object.entries(custom).filter(([, t]) => modeFilter === "all" || t.mode === modeFilter);

    wrap.innerHTML = `
      <div class="tp-top">
        <div class="tp-block">
          <span class="eyebrow">Base mode</span>
          <div class="seg" role="group" aria-label="Base theme mode">
            <button type="button" data-tp-theme="system" aria-pressed="${cur === "system"}">System</button>
            <button type="button" data-tp-theme="light" aria-pressed="${cur === "light"}">${icon("sun")}Light</button>
            <button type="button" data-tp-theme="dark" aria-pressed="${cur === "dark"}">${icon("moon")}Dark</button>
          </div>
        </div>
        <div class="tp-block">
          <span class="eyebrow">Accent color</span>
          <div class="tp-accents" role="group" aria-label="Accent color">
            ${Object.entries(ACCENTS).map(([k, [lightHex, darkHex, label]]) => {
              const c = isDarkNow ? darkHex : lightHex;
              return `<button type="button" class="tp-acc${curAcc === k ? " is-active" : ""}" data-tp-acc="${esc(k)}" aria-pressed="${curAcc === k}" title="${esc(label)}" aria-label="${esc(label)}" style="--acc:${c}"></button>`;
            }).join("")}
          </div>
        </div>
      </div>

      <div class="tp-head">
        <span class="eyebrow">Curated themes (${presetEntries.length + customEntries.length})</span>
        <div class="seg" role="group" aria-label="Filter themes by mode">
          <button type="button" data-tp-filter="all" aria-pressed="${modeFilter === "all"}">All</button>
          <button type="button" data-tp-filter="light" aria-pressed="${modeFilter === "light"}">Light</button>
          <button type="button" data-tp-filter="dark" aria-pressed="${modeFilter === "dark"}">Dark</button>
        </div>
      </div>

      <div class="tp-grid">
        ${customEntries.map(([id, t]) => swatchBtn(`custom:${id}`, t, cur === `custom:${id}`)).join("")}
        ${presetEntries.map(([id, t]) => swatchBtn(`preset:${id}`, t, cur === `preset:${id}`)).join("")}
      </div>
    `;
  };

  draw();
  wrap.addEventListener("click", (e) => {
    const fBtn = e.target.closest("[data-tp-filter]");
    if (fBtn) { modeFilter = fBtn.dataset.tpFilter; return draw(); }
    const aBtn = e.target.closest("[data-tp-acc]");
    if (aBtn) { settings.accent = aBtn.dataset.tpAcc; saveSettings(); onSync?.(); return draw(); }
    const tBtn = e.target.closest("[data-tp-theme]");
    if (tBtn) return applyThemeChoice(tBtn.dataset.tpTheme);
  });
  m.root.querySelector("[data-tp-studio]")?.addEventListener("click", () => m.close());
}
