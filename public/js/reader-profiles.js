// Live Reader Auto-Profile Resolver & Comfort Mode Restorer
// Resolves saved Reader Auto-Profiles (exact title > series > format default)
// and applies global reading comfort preferences (Lexend, wide spacing, warm amber tint, reading ruler).

import { kvGet } from "./store.js";

export const COMFORT_KEY = "kitsune.comfortPrefs.v1";

export function loadComfortPrefs() {
  try {
    return JSON.parse(localStorage.getItem(COMFORT_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

export function saveComfortPrefs(prefs) {
  try {
    localStorage.setItem(COMFORT_KEY, JSON.stringify(prefs || {}));
  } catch {}
  applyComfortPrefs(prefs || {});
}

let rulerEl = null;
let rulerMove = null;
let amberEl = null;

export function applyComfortPrefs(prefs = loadComfortPrefs()) {
  const root = document.documentElement;
  root.classList.toggle("kt-dyslexia", !!prefs.dyslexia);
  root.classList.toggle("kt-wide-space", !!prefs.wideSpace);
  root.classList.toggle("kt-high-contrast", !!prefs.highContrast);
  root.classList.toggle("kt-reduce-motion", !!prefs.reduceMotion);

  // Warm amber reading tint overlay
  const amber = Math.max(0, Math.min(45, Number(prefs.amberTint) || 0));
  if (amber > 0) {
    if (!amberEl) {
      amberEl = document.createElement("div");
      amberEl.id = "kt-amber-overlay";
      amberEl.setAttribute("aria-hidden", "true");
      document.body?.appendChild(amberEl);
    }
    amberEl.style.background = `rgba(255, 166, 62, ${(amber / 100).toFixed(3)})`;
    amberEl.hidden = false;
  } else if (amberEl) {
    amberEl.hidden = true;
  }

  // Optional reading ruler guide
  if (prefs.ruler) {
    if (!rulerEl) {
      rulerEl = document.createElement("div");
      rulerEl.id = "kt-reading-ruler";
      rulerEl.setAttribute("aria-hidden", "true");
      document.body?.appendChild(rulerEl);
    }
    if (!rulerMove) {
      rulerMove = (e) => {
        if (rulerEl && !rulerEl.hidden) rulerEl.style.top = `${Math.max(0, e.clientY - 22)}px`;
      };
      window.addEventListener("pointermove", rulerMove, { passive: true });
    }
    rulerEl.hidden = false;
  } else if (rulerEl) {
    rulerEl.hidden = true;
  }
}

export async function resolveReaderProfile(item) {
  if (!item) return null;
  const profiles = (await kvGet("readerProfiles", [])) || [];
  if (!profiles.length) return null;
  const byTarget = new Map(profiles.map((p) => [String(p.target || "").toLowerCase(), p]));
  if (item.title && byTarget.has(item.title.toLowerCase())) return byTarget.get(item.title.toLowerCase());
  if (item.series && byTarget.has(item.series.toLowerCase())) return byTarget.get(item.series.toLowerCase());
  const fmtKey = item.type === "manga" ? "default manga" : "default book";
  return byTarget.get(fmtKey) || null;
}
