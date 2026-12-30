// Kitsune Lite Mode (opt-in, off by default).
// Persisted in localStorage so index.html can skip heavy CSS, Google Fonts,
// and UI enhancer scripts before first paint.

export const LITE_KEY = "kitsune.lite";
export const LITE_THEME_KEY = "kitsune.lite.theme";
export const LITE_FONT_KEY = "kitsune.lite.font";
export const LITE_DENSITY_KEY = "kitsune.lite.density";

export const LITE_THEMES = ["system", "paper", "dark", "oled"];
export const LITE_FONTS = ["sans", "serif", "mono"];
export const LITE_DENSITIES = ["cozy", "compact"];

export function isLite() {
  if (document.documentElement.dataset.lite === "1") return true;
  try { return localStorage.getItem(LITE_KEY) === "1"; } catch { return false; }
}

export function getLiteTheme() {
  try {
    const v = localStorage.getItem(LITE_THEME_KEY) || "system";
    return LITE_THEMES.includes(v) ? v : "system";
  } catch { return "system"; }
}

export function setLiteTheme(theme) {
  const next = LITE_THEMES.includes(theme) ? theme : "system";
  try {
    if (next === "system") localStorage.removeItem(LITE_THEME_KEY);
    else localStorage.setItem(LITE_THEME_KEY, next);
  } catch {}
  if (isLite()) {
    const root = document.documentElement;
    if (next === "system") delete root.dataset.liteTheme;
    else root.dataset.liteTheme = next;
    if (next === "paper") root.dataset.theme = "light";
    else if (next === "dark" || next === "oled") root.dataset.theme = "dark";
    else delete root.dataset.theme;
    const tc = next === "oled" ? "#000000" : next === "dark" ? "#0f1117" : next === "paper" ? "#f5f0e6" : null;
    if (tc) document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.content = tc; });
    try { window.dispatchEvent(new CustomEvent("kitsune:lite-theme", { detail: next })); } catch {}
  }
  return next;
}

export function getLiteFont() {
  try {
    const v = localStorage.getItem(LITE_FONT_KEY) || "sans";
    return LITE_FONTS.includes(v) ? v : "sans";
  } catch { return "sans"; }
}

export function setLiteFont(font) {
  const next = LITE_FONTS.includes(font) ? font : "sans";
  try {
    if (next === "sans") localStorage.removeItem(LITE_FONT_KEY);
    else localStorage.setItem(LITE_FONT_KEY, next);
  } catch {}
  if (isLite()) {
    const root = document.documentElement;
    if (next === "sans") delete root.dataset.liteFont;
    else root.dataset.liteFont = next;
  }
  return next;
}

export function getLiteDensity() {
  try {
    const v = localStorage.getItem(LITE_DENSITY_KEY) || "cozy";
    return LITE_DENSITIES.includes(v) ? v : "cozy";
  } catch { return "cozy"; }
}

export function setLiteDensity(density) {
  const next = LITE_DENSITIES.includes(density) ? density : "cozy";
  try {
    if (next === "cozy") localStorage.removeItem(LITE_DENSITY_KEY);
    else localStorage.setItem(LITE_DENSITY_KEY, next);
  } catch {}
  if (isLite()) {
    const root = document.documentElement;
    if (next === "cozy") delete root.dataset.liteDensity;
    else root.dataset.liteDensity = next;
  }
  return next;
}

export function setLite(on, reload = true) {
  const next = !!on;
  try {
    if (next) localStorage.setItem(LITE_KEY, "1");
    else localStorage.removeItem(LITE_KEY);
  } catch {}
  if (next) {
    document.documentElement.dataset.lite = "1";
    document.documentElement.classList.add("kt-lite");
  } else {
    delete document.documentElement.dataset.lite;
    delete document.documentElement.dataset.liteTheme;
    delete document.documentElement.dataset.liteFont;
    delete document.documentElement.dataset.liteDensity;
    document.documentElement.classList.remove("kt-lite");
  }
  if (reload) {
    // Strip ?lite= override so the toggled preference sticks on reload.
    try {
      const u = new URL(location.href);
      if (u.searchParams.has("lite")) {
        u.searchParams.delete("lite");
        history.replaceState(null, "", u.pathname + u.search + u.hash);
      }
    } catch {}
    location.reload();
  }
  return next;
}

export function toggleLite(reload = true) {
  return setLite(!isLite(), reload);
}
