// Privacy & security suite: incognito reading, app lock with PIN & duress PIN,
// idle auto-lock, blur shield, blur-on-idle, discreet title & favicon, panic/boss screen,
// strict no-referrer, copy-link tracker cleaner, cover blur, stats mask, print guard,
// history auto-purge, trace clearing, and on-device privacy tools (vault, link cleaner, EXIF stripper).
// Note: the PIN lock keeps casual eyes out; only the Encrypted Private Vault encrypts stored text.

import { $, esc, icon, toast, modal, confirmBox } from "./util.js";
import { settings, saveSettings, kvGet, kvSet } from "./store.js";
import {
  analyzeAndCleanUrl,
  hasEncryptedVault,
  openVaultDialog,
  openLinkCleanerDialog,
  openExifStripperDialog,
  togglePanicMode,
  isPanicActive,
  computePrivacyScore,
  openPrivacyCheckupDialog,
  exportPrivacyReport,
  countStoredApiKeys,
  clearStoredApiKeys,
  clearBrowserCaches,
  getApiCacheCount,
  purgeOldHistory,
} from "./privacy-tools.js";

// ---------- privacy preferences ----------
const PRIV_DEFAULTS = {
  blurOnHide: false,
  blurIdle: 0,
  discreetTitle: false,
  discreetTitleText: "Kitsune",
  discreetFavicon: false,
  idleLock: 0,
  clearOnLock: false,
  startIncognito: false,
  strictReferrer: false,
  stripCopyLinks: false,
  autoHttps: false,
  blockPrint: false,
  blurCovers: false,
  hideStats: false,
  warnExternal: false,
  privacyCurtain: false,
  historyRetention: 0,
};
export const privacyPrefs = () => ({ ...PRIV_DEFAULTS, ...(settings.privacy && typeof settings.privacy === "object" ? settings.privacy : {}) });
export function setPrivacyPref(key, val) {
  settings.privacy = { ...privacyPrefs(), [key]: val };
  saveSettings();
  if (key === "discreetTitle" || key === "discreetTitleText") {
    syncDiscreetTitle();
    if (key === "discreetTitle") toast(val ? `Discreet tab title on (“${privacyPrefs().discreetTitleText || "Kitsune"}”).` : "Discreet tab title off.");
  } else if (key === "discreetFavicon") {
    syncDiscreetFavicon();
    toast(val ? "Discreet tab icon on." : "Discreet tab icon off.");
  } else if (key === "blurOnHide") {
    if (!val) setBlurShield(false);
    toast(val ? "Privacy blur on. Screen blurs when you switch away." : "Privacy blur off.");
  } else if (key === "blurIdle") {
    resetIdleTimer();
    toast(val ? `Screen blurs after ${val} min idle.` : "Idle blur turned off.");
  } else if (key === "idleLock") {
    resetIdleTimer();
    toast(val ? `Idle lock set to ${val} min.` : "Idle lock turned off.");
  } else if (key === "startIncognito") {
    toast(val ? "Kitsune will start in Incognito next time." : "Kitsune will remember your last Incognito setting.");
  } else if (key === "strictReferrer") {
    syncReferrerMeta();
    toast(val ? "Strict no-referrer policy enabled." : "Default referrer policy restored.");
  } else if (key === "stripCopyLinks") {
    toast(val ? "Copied URLs will be stripped of tracking parameters." : "Auto-clean copied URLs turned off.");
  } else if (key === "autoHttps") {
    toast(val ? "Copied non-local HTTP links will upgrade to HTTPS." : "Auto-HTTPS upgrade turned off.");
  } else if (key === "blockPrint") {
    syncVisualPrivacyClasses();
    toast(val ? "Printing is now hidden for privacy." : "Printing re-enabled.");
  } else if (key === "blurCovers") {
    syncVisualPrivacyClasses();
    toast(val ? "Library covers blur until hovered." : "Library covers shown normally.");
  } else if (key === "hideStats") {
    syncVisualPrivacyClasses();
    toast(val ? "Reading stats and streaks masked until hovered." : "Reading stats shown normally.");
  } else if (key === "warnExternal") {
    toast(val ? "External link guard enabled." : "External link guard off.");
  } else if (key === "privacyCurtain") {
    import("./privacy-lab.js").then((L) => L.syncPrivacyCurtain(!!val)).catch(() => {});
    toast(val ? "Privacy reading curtain on. Move cursor or finger to shift the band." : "Privacy reading curtain off.");
  } else if (key === "clearOnLock") {
    toast(val ? "Browsing traces will auto-clear whenever Kitsune locks." : "Traces will be kept on lock.");
  } else if (key === "historyRetention") {
    toast(val ? `History older than ${val} day${val === 1 ? "" : "s"} will be auto-purged.` : "History retention set to keep forever.");
    if (val > 0) purgeOldHistory(val).catch(() => {});
  }
}

// ---------- tracking-parameter stripper ----------
const STRIP_COUNT_KEY = "kitsune.pv.stripped";
export function getStrippedCount() {
  try { return Number(localStorage.getItem(STRIP_COUNT_KEY) || "0") || 0; } catch { return 0; }
}
function bumpStripped(n) {
  if (n > 0) try { localStorage.setItem(STRIP_COUNT_KEY, String(getStrippedCount() + n)); } catch {}
}
export function stripTrackingParams(url) {
  const res = analyzeAndCleanUrl(url, { autoHttps: !!privacyPrefs().autoHttps });
  if (!res.ok) return url;
  if (res.removed.length) bumpStripped(res.removed.length);
  return res.cleaned;
}

// ---------- incognito ----------
export const isIncognito = () => !!settings.incognito;
export function setIncognito(on) {
  settings.incognito = !!on;
  saveSettings();
  syncIncognitoUi();
  toast(on ? "Incognito on. Positions, stats, history and the Den won't record anything until you turn it off." : "Incognito off. Reading is recorded again.");
}
export function syncIncognitoUi() {
  document.documentElement.classList.toggle("incognito", isIncognito());
  let pill = $("#incog-pill");
  if (isIncognito() && !pill) {
    pill = document.createElement("button");
    pill.id = "incog-pill"; pill.type = "button"; pill.className = "incog-pill";
    pill.innerHTML = `${icon("moon")}<span>Incognito</span>`;
    pill.title = "Incognito is on: nothing is being recorded. Click to turn it off.";
    pill.onclick = () => setIncognito(false);
    $("#crumbs")?.after(pill);
  } else if (!isIncognito()) pill?.remove();
}

// ---------- visual guards, discreet title & favicon, referrer policy ----------
let savedTitle = "";
let titleObserver = null;
let savedFaviconHref = "";
const DISCREET_FAVICON = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="9" fill="#8b8f98"/></svg>`);

function discreetLabel() {
  return String(privacyPrefs().discreetTitleText || "Kitsune").trim() || "Kitsune";
}
function setBlurShield(on) {
  const show = !!on && !$("#app-lock") && !isPanicActive();
  document.documentElement.classList.toggle("pv-blur", show);
  let shield = $("#pv-shield");
  if (show && !shield) {
    shield = document.createElement("div");
    shield.id = "pv-shield";
    shield.className = "pv-shield";
    shield.setAttribute("aria-hidden", "true");
    shield.textContent = "Hidden while away";
    document.body.appendChild(shield);
  } else if (!show) {
    shield?.remove();
  }
}
export function syncDiscreetTitle() {
  const on = privacyPrefs().discreetTitle;
  const target = discreetLabel();
  const titleEl = document.querySelector("title");
  if (on) {
    if (document.title !== target) {
      if (!savedTitle || savedTitle === target) savedTitle = document.title;
      document.title = target;
    }
    if (!titleObserver && titleEl) {
      titleObserver = new MutationObserver(() => {
        const p = privacyPrefs();
        const want = discreetLabel();
        if (p.discreetTitle && !isPanicActive() && document.title !== want) {
          savedTitle = document.title;
          document.title = want;
        }
      });
      titleObserver.observe(titleEl, { childList: true, characterData: true, subtree: true });
    }
  } else {
    if (titleObserver) { titleObserver.disconnect(); titleObserver = null; }
    if (savedTitle) {
      document.title = savedTitle;
      savedTitle = "";
    }
  }
}
export function syncDiscreetFavicon() {
  let link = document.querySelector('link[rel="icon"], link[rel="shortcut icon"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }
  if (privacyPrefs().discreetFavicon) {
    if (!savedFaviconHref && link.href !== DISCREET_FAVICON) savedFaviconHref = link.href;
    link.href = DISCREET_FAVICON;
  } else if (savedFaviconHref) {
    link.href = savedFaviconHref;
    savedFaviconHref = "";
  }
}
export function syncReferrerMeta() {
  let meta = document.querySelector('meta[name="referrer"]');
  if (privacyPrefs().strictReferrer) {
    if (!meta) { meta = document.createElement("meta"); meta.name = "referrer"; document.head.appendChild(meta); }
    meta.content = "no-referrer";
  } else if (meta) {
    meta.content = "strict-origin-when-cross-origin";
  }
}
export function syncVisualPrivacyClasses() {
  const p = privacyPrefs();
  document.documentElement.classList.toggle("pv-blur-covers", !!p.blurCovers);
  document.documentElement.classList.toggle("pv-hide-stats", !!p.hideStats);
  document.documentElement.classList.toggle("pv-block-print", !!p.blockPrint);
}

// ---------- idle auto-lock, idle blur, panic key, startup hooks ----------
let idleLockTimer = null;
let idleBlurTimer = null;
let privacyStarted = false;
function resetIdleTimer() {
  clearTimeout(idleLockTimer);
  clearTimeout(idleBlurTimer);
  idleLockTimer = null;
  idleBlurTimer = null;
  const p = privacyPrefs();
  const lockMins = Number(p.idleLock || 0);
  if (lockMins > 0 && readLock()) {
    idleLockTimer = setTimeout(() => {
      if (readLock() && !$("#app-lock")) showLock();
    }, lockMins * 60_000);
  }
  const blurMins = Number(p.blurIdle || 0);
  if (blurMins > 0) {
    idleBlurTimer = setTimeout(() => {
      if (!$("#app-lock") && !isPanicActive()) setBlurShield(true);
    }, blurMins * 60_000);
  }
}
export function triggerPanic() {
  togglePanicMode({
    onExit: () => {
      syncDiscreetTitle();
      if (readLock()) showLock();
    },
  });
}
export function startPrivacy() {
  const p = privacyPrefs();
  if (p.startIncognito && !settings.incognito) {
    settings.incognito = true;
    saveSettings();
  }
  syncDiscreetTitle();
  syncDiscreetFavicon();
  syncReferrerMeta();
  syncVisualPrivacyClasses();
  if (p.privacyCurtain) import("./privacy-lab.js").then((L) => L.syncPrivacyCurtain(true)).catch(() => {});
  resetIdleTimer();
  if (Number(p.historyRetention || 0) > 0) {
    purgeOldHistory(p.historyRetention).catch(() => {});
  }
  if (privacyStarted) return;
  privacyStarted = true;
  document.addEventListener("visibilitychange", () => {
    if (!privacyPrefs().blurOnHide) return;
    setBlurShield(document.hidden);
  });
  window.addEventListener("blur", () => {
    if (privacyPrefs().blurOnHide) setBlurShield(true);
  });
  window.addEventListener("focus", () => {
    setBlurShield(false);
    resetIdleTimer();
  });
  for (const ev of ["pointerdown", "keydown", "scroll", "touchstart"]) {
    addEventListener(ev, () => {
      if (document.documentElement.classList.contains("pv-blur") && document.hasFocus()) setBlurShield(false);
      resetIdleTimer();
    }, { passive: true, capture: true });
  }
  document.addEventListener("copy", (e) => {
    if (!privacyPrefs().stripCopyLinks) return;
    const sel = String(window.getSelection?.() || "").trim();
    if (!sel || /\s/.test(sel) || !/^https?:\/\//i.test(sel)) return;
    const res = analyzeAndCleanUrl(sel, { autoHttps: !!privacyPrefs().autoHttps });
    if (res.ok && res.changed && e.clipboardData) {
      e.preventDefault();
      e.clipboardData.setData("text/plain", res.cleaned);
      if (res.removed.length) bumpStripped(res.removed.length);
      toast(`Cleaned copied link (${res.removed.length} tracker${res.removed.length === 1 ? "" : "s"} removed).`);
    }
  });
  addEventListener("keydown", (e) => {
    if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey) {
      const k = e.key.toLowerCase();
      if (k === "l") { e.preventDefault(); lockNow(); }
      else if (k === "i") { e.preventDefault(); setIncognito(!isIncognito()); }
      else if (k === "x") { e.preventDefault(); triggerPanic(); }
      else if (k === "b") { e.preventDefault(); burnSession(); }
    }
  });
  document.addEventListener("click", (e) => {
    if (!privacyPrefs().warnExternal) return;
    const a = e.target.closest?.("a[href]");
    if (!a || a.closest(".modal")) return;
    const raw = a.getAttribute("href");
    if (!raw || !/^https?:\/\//i.test(raw)) return;
    let u;
    try { u = new URL(raw); } catch { return; }
    if (u.origin === location.origin) return;
    const hostKey = u.hostname.replace(/^www\./, "").toLowerCase();
    if (getExtAllow().has(hostKey)) return;
    e.preventDefault();
    e.stopPropagation();
    const cleaned = analyzeAndCleanUrl(u.href, { autoHttps: !!privacyPrefs().autoHttps });
    const targetUrl = cleaned.ok ? cleaned.cleaned : u.href;
    const m = modal({
      title: `Leaving Kitsune · ${hostKey}`,
      body: `<div class="form">
        <p class="muted" style="margin:0">${u.protocol === "https:" ? "Encrypted HTTPS destination." : "Warning: unencrypted HTTP link."}${cleaned.ok && cleaned.removed.length ? ` Stripped ${cleaned.removed.length} tracker${cleaned.removed.length === 1 ? "" : "s"} (${esc(cleaned.removed.map((x) => x.split("=")[0]).join(", "))}).` : ""}</p>
        <input class="field mono" readonly value="${esc(targetUrl)}" aria-label="Cleaned destination URL">
        <div class="pv-actions">
          <button class="btn btn-accent" type="button" id="pv-ext-open">Open clean link</button>
          <button class="btn" type="button" id="pv-ext-copy">Copy link</button>
          <button class="btn" type="button" id="pv-ext-allow">Always allow ${esc(hostKey)}</button>
        </div>
      </div>`,
      actions: `<button class="btn" type="button" data-close>Cancel</button>`,
    });
    $("#pv-ext-open", m.root).onclick = () => {
      if (cleaned.ok && cleaned.removed.length) bumpStripped(cleaned.removed.length);
      m.close();
      window.open(targetUrl, a.target || "_blank", "noopener,noreferrer");
    };
    $("#pv-ext-copy", m.root).onclick = () => {
      navigator.clipboard?.writeText(targetUrl).then(() => toast("Clean link copied.")).catch(() => toast("Couldn't copy link."));
    };
    $("#pv-ext-allow", m.root).onclick = () => {
      const s = getExtAllow(); s.add(hostKey); saveExtAllow(s);
      toast(`Allowed ${hostKey}.`);
      m.close();
      window.open(targetUrl, a.target || "_blank", "noopener,noreferrer");
    };
  }, true);
}

// ---------- external link allowlist & privacy presets ----------
const EXT_ALLOW_KEY = "kitsune.pv.extAllow";
const getExtAllow = () => { try { const v = JSON.parse(localStorage.getItem(EXT_ALLOW_KEY) || "[]"); return new Set(Array.isArray(v) ? v : []); } catch { return new Set(); } };
const saveExtAllow = (set) => { try { localStorage.setItem(EXT_ALLOW_KEY, JSON.stringify([...set])); } catch {} };

export function applyPrivacyPreset(preset) {
  const presets = {
    balanced: {
      blurOnHide: false, blurIdle: 0, discreetTitle: false, discreetFavicon: false,
      strictReferrer: true, stripCopyLinks: true, autoHttps: true, blockPrint: false,
      blurCovers: false, hideStats: false, warnExternal: false, privacyCurtain: false,
      historyRetention: 30,
    },
    public: {
      blurOnHide: true, blurIdle: 5, discreetTitle: true, discreetFavicon: true,
      strictReferrer: true, stripCopyLinks: true, autoHttps: true, blockPrint: true,
      blurCovers: true, hideStats: true, warnExternal: true, privacyCurtain: false,
      historyRetention: 7,
    },
    max: {
      blurOnHide: true, blurIdle: 2, discreetTitle: true, discreetTitleText: "Notes", discreetFavicon: true,
      strictReferrer: true, stripCopyLinks: true, autoHttps: true, blockPrint: true,
      blurCovers: true, hideStats: true, warnExternal: true, privacyCurtain: false,
      clearOnLock: true, startIncognito: true, historyRetention: 1,
    },
  };
  const cfg = presets[preset];
  if (!cfg) return;
  settings.privacy = { ...privacyPrefs(), ...cfg };
  if (preset === "max") settings.incognito = true;
  saveSettings();
  syncIncognitoUi();
  syncDiscreetTitle();
  syncDiscreetFavicon();
  syncReferrerMeta();
  syncVisualPrivacyClasses();
  resetIdleTimer();
  if (cfg.historyRetention > 0) purgeOldHistory(cfg.historyRetention).catch(() => {});
  const names = { balanced: "Balanced", public: "Public Space", max: "Max Privacy" };
  toast(`Applied “${names[preset]}” privacy preset.`);
}

// ---------- Quick Session Burn ----------
export async function burnSession() {
  if (!await confirmBox("Burn this session?", "Clears browsing & wiki history, cookies, cookie permissions, saved tabs, Shield exceptions, offline API cache, alert history, Scout log, and tracker counter; turns Incognito on; pauses audio; and opens the decoy Notes screen. Your library files and bookmarks stay safe.", "Burn session")) return;
  await clearBrowsingTraces({ history: true, cookies: true, tabs: true, shield: true, alerts: true, scout: true, cache: true });
  try { localStorage.removeItem(STRIP_COUNT_KEY); } catch {}
  try { await navigator.clipboard?.writeText?.(""); } catch {}
  setIncognito(true);
  togglePanicMode({ onExit: () => { syncDiscreetTitle(); if (readLock()) showLock(); } });
}

// ---------- app lock & duress (decoy) PIN ----------
const KEY = "kitsune.lock"; // shared by every profile, so the lock comes up before anything loads
const DURESS_KEY = "kitsune.lock.duress";
const readLock = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; } };
const writeLock = (v) => { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch {} };
const readDuress = () => { try { return JSON.parse(localStorage.getItem(DURESS_KEY) || "null"); } catch { return null; } };
const writeDuress = (v) => { try { v ? localStorage.setItem(DURESS_KEY, JSON.stringify(v)) : localStorage.removeItem(DURESS_KEY); } catch {} };
export const lockInfo = () => readLock();
export const hasDuressPin = () => !!readDuress();

async function hashPin(pin, salt) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + ":" + pin));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export async function setLock(pin, after = 5) {
  const salt = crypto.getRandomValues(new Uint32Array(4)).join("-");
  writeLock({ salt, hash: await hashPin(pin, salt), after });
  resetIdleTimer();
}
export function setLockAfter(after) { const l = readLock(); if (l) writeLock({ ...l, after }); }
export async function checkPin(pin) { const l = readLock(); return !!l && (await hashPin(pin, l.salt)) === l.hash; }
export async function checkDuressPin(pin) { const d = readDuress(); return !!d && (await hashPin(pin, d.salt)) === d.hash; }
export async function setDuressPin(pin) {
  if (await checkPin(pin)) return "Duress PIN must be different from your main PIN.";
  const salt = crypto.getRandomValues(new Uint32Array(4)).join("-");
  writeDuress({ salt, hash: await hashPin(pin, salt) });
  return true;
}
export function removeDuressPin() { writeDuress(null); }
export async function changePin(oldPin, newPin) {
  if (!(await checkPin(oldPin))) return false;
  const cur = readLock();
  await setLock(newPin, cur?.after ?? 5);
  return true;
}
export async function removeLock(pin) {
  if (!(await checkPin(pin))) return false;
  writeLock(null);
  writeDuress(null);
  resetIdleTimer();
  return true;
}

// ---------- local browsing traces ----------
const lsList = (k) => { try { const v = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
export async function privacyAudit() {
  const [webHist, wikiHist, webCookies, webTabs, scoutLog, apiCacheCount] = await Promise.all([
    kvGet("webHistory", []),
    kvGet("wikiHistory", []),
    kvGet("webCookies", {}),
    kvGet("webTabs", { tabs: [] }),
    kvGet("scoutLog", []),
    getApiCacheCount(),
  ]);
  let alertsCount = 0;
  try {
    const A = await import("./alerts.js");
    const inbox = typeof A.getInbox === "function" ? await A.getInbox() : [];
    alertsCount = Array.isArray(inbox) ? inbox.length : 0;
  } catch {}
  const cookieHosts = Object.keys(webCookies && typeof webCookies === "object" ? webCookies : {});
  const cookieCount = cookieHosts.reduce((n, k) => n + (Array.isArray(webCookies[k]) ? webCookies[k].length : 0), 0);
  const apiKeys = countStoredApiKeys();
  return {
    webHistory: Array.isArray(webHist) ? webHist.length : 0,
    wikiHistory: Array.isArray(wikiHist) ? wikiHist.length : 0,
    webCookies: cookieCount,
    cookieSites: lsList("kitsune.cookieSites").length,
    shieldExceptions: lsList("kitsune.shieldOff").length,
    webTabs: Array.isArray(webTabs?.tabs) ? webTabs.tabs.length : 0,
    scoutLog: Array.isArray(scoutLog) ? scoutLog.length : 0,
    alerts: alertsCount,
    apiCache: apiCacheCount,
    apiKeys: apiKeys.keys,
    customAiUrl: apiKeys.customUrl,
    trackersStripped: getStrippedCount(),
  };
}
export async function clearBrowsingTraces({ history = true, cookies = true, tabs = true, shield = true, alerts = true, scout = true, cache = false } = {}) {
  const tasks = [];
  if (history) { tasks.push(kvSet("webHistory", [])); tasks.push(kvSet("wikiHistory", [])); }
  if (cookies) {
    tasks.push(kvSet("webCookies", {}));
    try { localStorage.removeItem("kitsune.cookieSites"); } catch {}
  }
  if (tabs) tasks.push(kvSet("webTabs", { tabs: [], active: 0 }));
  if (shield) { try { localStorage.removeItem("kitsune.shieldOff"); } catch {} }
  if (scout) tasks.push(kvSet("scoutLog", []));
  if (alerts) {
    tasks.push(import("./alerts.js").then((A) => A.setInbox?.([])).catch(() => {}));
  }
  if (cache) tasks.push(clearBrowserCaches());
  await Promise.all(tasks);
}

let hiddenAt = 0;
export function startLock() {
  if (readLock()) showLock();
  document.addEventListener("visibilitychange", () => {
    const l = readLock();
    if (!l) return;
    if (document.hidden) hiddenAt = Date.now();
    else if (hiddenAt && Date.now() - hiddenAt >= (l.after ?? 5) * 60_000) showLock();
  });
}
export function lockNow() { if (readLock()) showLock(); else toast("Set a PIN in Settings → Privacy first."); }

export function showLock() {
  if ($("#app-lock")) return;
  if (privacyPrefs().clearOnLock) {
    clearBrowsingTraces({ history: true, cookies: false, tabs: true, shield: false, alerts: false, scout: false }).catch(() => {});
  }
  setBlurShield(false);
  const el = document.createElement("div");
  el.id = "app-lock"; el.className = "app-lock";
  el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-labelledby", "lock-h");
  el.innerHTML = `<form class="lock-card" autocomplete="off">
      <svg class="lock-fox" aria-hidden="true"><use href="#fox"/></svg>
      <h2 id="lock-h">Kitsune is locked</h2>
      <p class="lock-sub">Enter your PIN to open your library.</p>
      <div class="lock-dots" aria-hidden="true"></div>
      <input class="lock-input" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="12" aria-label="PIN" autocomplete="off">
      <div class="lock-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "⌫"].map((k) => k === "" ? `<span></span>` : `<button type="button" data-k="${k}" aria-label="${k === "⌫" ? "Delete" : k}">${k}</button>`).join("")}</div>
      <button class="btn btn-accent lock-go" type="submit">Unlock</button>
      <p class="lock-err" role="alert"></p>
      <p class="lock-hint">Forgot it? Clearing this site's data in your browser removes the lock, along with your library on this device.</p>
    </form>`;
  document.body.appendChild(el);
  document.documentElement.classList.add("locked");
  const input = $(".lock-input", el), dots = $(".lock-dots", el), err = $(".lock-err", el);
  const paint = () => { dots.innerHTML = Array.from({ length: Math.max(4, input.value.length) }, (_, i) => `<i class="${i < input.value.length ? "on" : ""}"></i>`).join(""); };
  const TRIES_KEY = "kitsune.lock.tries";
  const readTries = () => { try { return JSON.parse(localStorage.getItem(TRIES_KEY) || "null") || { tries: 0, waitUntil: 0 }; } catch { return { tries: 0, waitUntil: 0 }; } };
  const writeTries = (v) => { try { v ? localStorage.setItem(TRIES_KEY, JSON.stringify(v)) : localStorage.removeItem(TRIES_KEY); } catch {} };
  const unlockFinish = () => {
    writeTries(null);
    el.classList.add("opening");
    document.documentElement.classList.remove("locked");
    resetIdleTimer();
    setTimeout(() => el.remove(), 380);
  };
  const attempt = async () => {
    const st = readTries();
    if (Date.now() < st.waitUntil) { err.textContent = `Too many tries. Wait ${Math.ceil((st.waitUntil - Date.now()) / 1000)} seconds.`; return; }
    if (!input.value) return;
    if (await checkPin(input.value)) return unlockFinish();
    if (await checkDuressPin(input.value)) {
      // Duress PIN: wipe local browsing traces, turn Incognito on, and open neutral decoy notes screen.
      await clearBrowsingTraces({ history: true, cookies: true, tabs: true, shield: true, alerts: true, scout: true, cache: true }).catch(() => {});
      setIncognito(true);
      unlockFinish();
      setTimeout(() => togglePanicMode(), 80);
      return;
    }
    st.tries = (st.tries || 0) + 1;
    if (st.tries >= 5) { st.waitUntil = Date.now() + 30_000; st.tries = 0; }
    writeTries(st);
    err.textContent = "That PIN isn't right.";
    el.querySelector(".lock-card").classList.remove("shake"); void el.offsetWidth; el.querySelector(".lock-card").classList.add("shake");
    input.value = ""; paint(); input.focus();
  };
  $(".lock-pad", el).onclick = (e) => {
    const b = e.target.closest("[data-k]"); if (!b) return;
    if (b.dataset.k === "⌫") input.value = input.value.slice(0, -1); else if (input.value.length < 12) input.value += b.dataset.k;
    paint(); err.textContent = "";
    input.focus({ preventScroll: true });
  };
  input.addEventListener("input", () => { input.value = input.value.replace(/\D/g, ""); paint(); err.textContent = ""; });
  el.querySelector("form").onsubmit = (e) => { e.preventDefault(); attempt(); };
  const guard = (e) => {
    if (!el.isConnected) return removeEventListener("keydown", guard, true);
    if (el.contains(e.target)) { if (e.key !== "Tab" && e.key !== "Enter") e.stopPropagation(); return; }
    e.stopImmediatePropagation(); e.preventDefault();
    if (/^\d$/.test(e.key) && input.value.length < 12) { input.value += e.key; paint(); }
    input.focus({ preventScroll: true });
  };
  addEventListener("keydown", guard, true);
  paint();
  setTimeout(() => input.focus(), 50);
}

// ---------- checkup helper (used from Settings & Command Palette) ----------
export function openCheckup(rerender) {
  openPrivacyCheckupDialog({
    prefs: privacyPrefs(),
    incognito: isIncognito(),
    locked: !!readLock(),
    hasDuress: hasDuressPin(),
    onFix: (fix) => {
      if (fix === "lock") {
        pinDialog("Set a PIN", "4 to 12 digits. You'll need it every time Kitsune opens.", true, async (pin) => { await setLock(pin, 5); toast("App lock is on."); rerender?.(); return true; });
      } else if (fix === "duress") {
        if (!readLock()) return toast("Set a main App lock PIN first.");
        pinDialog("Set a Duress / decoy PIN", "Different from your main PIN. Entering it clears browsing traces, turns on Incognito, and opens a blank Notes decoy.", true, async (pin) => {
          const r = await setDuressPin(pin);
          if (r === true) { toast("Duress PIN configured."); rerender?.(); return true; }
          return r;
        });
      } else if (fix === "vault") {
        openVaultDialog(() => rerender?.());
      } else if (fix === "incognito") {
        setIncognito(true); rerender?.();
      } else if (fix === "historyRetention") {
        setPrivacyPref("historyRetention", 7); rerender?.();
      } else {
        setPrivacyPref(fix, true); rerender?.();
      }
    },
  });
}

// Settings panel markup and wiring.
export function privacyPanelHtml() {
  const l = readLock();
  const d = readDuress();
  const p = privacyPrefs();
  const { score, grade } = computePrivacyScore({ prefs: p, incognito: isIncognito(), locked: !!l, hasDuress: !!d });
  const vaultExists = hasEncryptedVault();
  const stripped = getStrippedCount();
  return `<div class="panel" id="privacy"><h3 class="h3">Privacy &amp; Security</h3>
    <div class="pv-score-wrap">
      <div class="pv-score-head">
        <strong>Privacy score: ${score}% <span class="muted">(${grade})</span></strong>
        <div class="pv-actions">
          <button class="btn" type="button" id="pv-checkup">Run checkup</button>
          <button class="btn" type="button" id="pv-report">Export report</button>
        </div>
      </div>
      <div class="pv-score-bar" aria-label="Privacy score ${score} percent"><div style="width:${score}%"></div></div>
    </div>
    <div class="pv-presets">
      <span class="muted">Quick presets:</span>
      <button class="btn" type="button" data-pv-preset="balanced">Balanced</button>
      <button class="btn" type="button" data-pv-preset="public">Public Space</button>
      <button class="btn" type="button" data-pv-preset="max">Max Privacy</button>
    </div>
    <div class="pv-summary" id="pv-summary">
      <span class="pv-chip ${isIncognito() ? "on" : ""}">Incognito: ${isIncognito() ? "On" : "Off"}</span>
      <span class="pv-chip ${l ? "on" : ""}">App lock: ${l ? "On" : "Off"}</span>
      <span class="pv-chip ${d ? "on" : ""}">Duress PIN: ${d ? "On" : "Off"}</span>
      <span class="pv-chip ${vaultExists ? "on" : ""}">Vault: ${vaultExists ? "Encrypted" : "Off"}</span>
      <span class="pv-chip ${stripped ? "on" : ""}">Trackers stripped: ${stripped}</span>
      <span class="pv-chip" id="pv-audit-chip">Checking local traces…</span>
    </div>

    <div class="pv-subhead">Incognito &amp; Discretion</div>
    <div class="setting"><div><strong>Incognito reading</strong><p>While it's on, nothing you open or read is recorded: no reading positions, stats, history, streaks or Den XP. Shortcut: <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>I</kbd>.</p></div>
      <input type="checkbox" id="pv-incog" ${isIncognito() ? "checked" : ""} style="accent-color:var(--accent);width:20px;height:20px"></div>
    <div class="setting"><div><strong>Start in Incognito</strong><p>Always turn Incognito on automatically whenever Kitsune opens.</p></div>
      <input type="checkbox" id="pv-start-incog" ${p.startIncognito ? "checked" : ""} style="accent-color:var(--accent);width:20px;height:20px"></div>
    <div class="setting"><div><strong>Panic / boss screen</strong><p>Instantly cover Kitsune with a neutral scratchpad, pause all audio, and switch the tab title to “Untitled Notes”. Shortcut: <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>X</kbd>.</p></div>
      <button class="btn" type="button" id="pv-panic-btn">Trigger now</button></div>
    <div class="setting"><div><strong>Blur screen when away</strong><p>Blurs Kitsune whenever you switch tabs or leave the window, so your screen stays private in app switchers and previews.</p></div>
      <input type="checkbox" id="pv-blur" ${p.blurOnHide ? "checked" : ""} style="accent-color:var(--accent);width:20px;height:20px"></div>
    <div class="setting"><div><strong>Blur when idle</strong><p>Softly blur the screen after inactivity even if you don't use a PIN lock.</p></div>
      <div class="seg" id="pv-blur-idle">${[[0, "Off"], [2, "2 min"], [5, "5 min"], [15, "15 min"]].map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${Number(p.blurIdle || 0) === v}">${t}</button>`).join("")}</div></div>
    <div class="setting"><div><strong>Discreet tab title &amp; icon</strong><p>Hide the current book, manga, or web page title in your browser tab and replace the favicon with a neutral dot.</p></div>
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
        <select class="field" id="pv-title-txt" aria-label="Discreet title text" style="width:auto;min-width:120px">
          ${["Kitsune", "Notes", "Untitled document", "Inbox", "Reading List"].map((opt) => `<option value="${esc(opt)}" ${(p.discreetTitleText || "Kitsune") === opt ? "selected" : ""}>${esc(opt)}</option>`).join("")}
        </select>
        <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px"><input type="checkbox" id="pv-title" ${p.discreetTitle ? "checked" : ""} style="accent-color:var(--accent)"> Title</label>
        <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px"><input type="checkbox" id="pv-favicon" ${p.discreetFavicon ? "checked" : ""} style="accent-color:var(--accent)"> Icon</label>
      </div></div>
    <div class="setting"><div><strong>Blur library covers</strong><p>Keep manga and book covers blurred on shelves until you hover or focus them.</p></div>
      <input type="checkbox" id="pv-blur-covers" ${p.blurCovers ? "checked" : ""} style="accent-color:var(--accent);width:20px;height:20px"></div>
    <div class="setting"><div><strong>Mask reading stats &amp; streaks</strong><p>Blur streak numbers and progress rings until hovered.</p></div>
      <input type="checkbox" id="pv-hide-stats" ${p.hideStats ? "checked" : ""} style="accent-color:var(--accent);width:20px;height:20px"></div>
    <div class="setting"><div><strong>Hide content when printing</strong><p>Prevents library pages and readers from printing if Print is triggered.</p></div>
      <input type="checkbox" id="pv-block-print" ${p.blockPrint ? "checked" : ""} style="accent-color:var(--accent);width:20px;height:20px"></div>
    <div class="setting"><div><strong>Privacy reading curtain</strong><p>Dims the top and bottom of the screen outside a narrow band that follows your cursor or finger—ideal for reading in public.</p></div>
      <input type="checkbox" id="pv-curtain" ${p.privacyCurtain ? "checked" : ""} style="accent-color:var(--accent);width:20px;height:20px"></div>
    <div class="setting"><div><strong>Burn session</strong><p>Wipe browsing traces, cookies, tabs, caches, alerts, Scout log, and clipboard; turn Incognito on; and open the decoy screen. Shortcut: <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd>.</p></div>
      <button class="btn" type="button" id="pv-burn">Burn session</button></div>

    <div class="pv-subhead">Lock &amp; Encryption</div>
    <div class="setting"><div><strong>App lock</strong><p>${l ? `On. Kitsune asks for your PIN when it opens${l.after ? ` and after ${l.after} minutes away` : " and whenever you come back to it"}. Shortcut: <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>L</kbd>.` : "Ask for a PIN when Kitsune opens. It keeps casual eyes out; it doesn't encrypt your library."}</p></div>
      <div class="pv-actions">${l ? `<button class="btn" type="button" id="pv-locknow">Lock now</button><button class="btn" type="button" id="pv-chpin">Change PIN</button><button class="btn" type="button" id="pv-unlock">Turn off</button>` : `<button class="btn btn-accent" type="button" id="pv-setlock">Set a PIN</button>`}</div></div>
    ${l ? `<div class="setting"><div><strong>Lock again after</strong><p>Time away from Kitsune before it asks again.</p></div>
      <div class="seg" id="pv-after">${[[0, "Right away"], [1, "1 min"], [5, "5 min"], [15, "15 min"], [60, "1 hour"]].map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${(l.after ?? 5) === v}">${t}</button>`).join("")}</div></div>
    <div class="setting"><div><strong>Lock when idle</strong><p>Automatically lock if there's no input while Kitsune stays open.</p></div>
      <div class="seg" id="pv-idle">${[[0, "Off"], [5, "5 min"], [15, "15 min"], [30, "30 min"]].map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${Number(p.idleLock || 0) === v}">${t}</button>`).join("")}</div></div>
    <div class="setting"><div><strong>Duress / decoy PIN</strong><p>${d ? "Configured. Entering it on the lock screen wipes browsing traces, enables Incognito, and opens a blank Notes decoy." : "Set a second PIN that silently clears browsing traces, turns on Incognito, and opens a neutral decoy screen."}</p></div>
      <div class="pv-actions">${d ? `<button class="btn" type="button" id="pv-duress-rm">Remove duress PIN</button>` : `<button class="btn" type="button" id="pv-duress-set">Set duress PIN</button>`}</div></div>
    <div class="setting"><div><strong>Clear browsing traces on lock</strong><p>Automatically wipe web/wiki history and saved tab list whenever Kitsune locks.</p></div>
      <input type="checkbox" id="pv-clear-lock" ${p.clearOnLock ? "checked" : ""} style="accent-color:var(--accent);width:20px;height:20px"></div>` : ""}
    <div class="setting"><div><strong>Encrypted private vault</strong><p>${vaultExists ? "AES-256-GCM encrypted notes vault stored locally. Unlock with your passphrase to view, edit, or export." : "Store truly encrypted private notes right on this device using AES-256-GCM (PBKDF2-SHA256, 120k iterations)."}</p></div>
      <button class="btn ${vaultExists ? "" : "btn-accent"}" type="button" id="pv-vault">${vaultExists ? "Unlock vault" : "Create vault"}</button></div>

    <div class="pv-subhead">Network, Links &amp; Tools</div>
    <div class="setting"><div><strong>Strict no-referrer policy</strong><p>Prevents external links and images from seeing which page you came from.</p></div>
      <input type="checkbox" id="pv-referrer" ${p.strictReferrer ? "checked" : ""} style="accent-color:var(--accent);width:20px;height:20px"></div>
    <div class="setting"><div><strong>Auto-clean copied URLs</strong><p>Strips tracking parameters (<code>utm_*</code>, <code>fbclid</code>, <code>gclid</code>, <code>si</code>, <code>igsh</code>, etc.) when you copy an <code>http(s)</code> link.</p></div>
      <input type="checkbox" id="pv-strip-copy" ${p.stripCopyLinks ? "checked" : ""} style="accent-color:var(--accent);width:20px;height:20px"></div>
    <div class="setting"><div><strong>Upgrade copied HTTP links to HTTPS</strong><p>Automatically upgrades non-local <code>http://</code> URLs when cleaning links.</p></div>
      <input type="checkbox" id="pv-https" ${p.autoHttps ? "checked" : ""} style="accent-color:var(--accent);width:20px;height:20px"></div>
    <div class="setting"><div><strong>External link guard</strong><p id="pv-ext-desc">Warn before leaving Kitsune to another site and automatically strip tracking parameters from the destination link.</p></div>
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
        <button class="btn" type="button" id="pv-ext-clear">Reset allowed</button>
        <input type="checkbox" id="pv-warn-ext" ${p.warnExternal ? "checked" : ""} style="accent-color:var(--accent);width:20px;height:20px">
      </div></div>
    <div class="setting"><div><strong>On-device privacy utilities</strong><p>Every tool below runs 100% locally in your browser with zero uploads.</p></div>
      <div class="pv-actions">
        <button class="btn" type="button" id="pv-link-clean">Link cleaner</button>
        <button class="btn" type="button" id="pv-exif">EXIF stripper</button>
        <button class="btn" type="button" id="pv-passgen">Password generator</button>
        <button class="btn" type="button" id="pv-fileenc">File encryptor</button>
        <button class="btn" type="button" id="pv-zwclean">Zero-width stripper</button>
        <button class="btn" type="button" id="pv-redact">PII redactor</button>
        <button class="btn" type="button" id="pv-hash">Hash verifier</button>
        <button class="btn" type="button" id="pv-fp">Fingerprint inspector</button>
      </div></div>

    <div class="pv-subhead">History Retention &amp; Local Data</div>
    <div class="setting"><div><strong>Auto-purge browsing history</strong><p>Automatically remove web and wiki history entries older than your chosen window when Kitsune starts.</p></div>
      <div class="seg" id="pv-retention">${[[0, "Forever"], [1, "1 day"], [7, "7 days"], [30, "30 days"]].map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${Number(p.historyRetention || 0) === v}">${t}</button>`).join("")}</div></div>
    <div class="setting"><div><strong>Browsing &amp; local traces</strong><p id="pv-traces-desc">Clear saved web/wiki history, cookies, tab restore list, offline API cache, or Shield exceptions stored on this device. Your library files, progress and bookmarks are never touched.</p></div>
      <div class="pv-actions">
        <button class="btn" type="button" id="pv-clr-hist">Clear history</button>
        <button class="btn" type="button" id="pv-clr-cookies">Clear cookies</button>
        <button class="btn" type="button" id="pv-clr-shield">Reset Shield</button>
        <button class="btn" type="button" id="pv-clr-cache">Clear API cache</button>
        <button class="btn" type="button" id="pv-clr-all">Clear all traces</button>
      </div></div>
    <div class="setting"><div><strong>Stored AI API keys</strong><p id="pv-keys-desc">Check whether optional BYOK API keys are stored locally in your browser.</p></div>
      <button class="btn" type="button" id="pv-clr-keys">Wipe saved API keys</button></div>
    <div class="setting"><div><strong>Feeds &amp; Quiet Alerts</strong><p>All feed matching, Spaces, and page watchers run 100% locally in your browser. Manage or pause them anytime.</p></div>
      <div class="pv-actions"><button class="btn" type="button" id="pv-alpause">Pause / Resume alerts</button><button class="btn" type="button" id="pv-alclear">Clear alert history</button><button class="btn" type="button" id="pv-sclear">Clear Scout log</button></div></div>
  </div>`;
}
export function wirePrivacyPanel(view, rerender) {
  const refreshAudit = async () => {
    const a = await privacyAudit();
    const total = a.webHistory + a.wikiHistory + a.webCookies + a.shieldExceptions + a.webTabs + a.alerts + a.scoutLog + a.apiCache;
    const chip = $("#pv-audit-chip", view);
    if (chip) chip.textContent = total ? `${total} local trace${total === 1 ? "" : "s"}` : "No browsing traces";
    const desc = $("#pv-traces-desc", view);
    if (desc) {
      desc.textContent = `On this device: ${a.webHistory} web pages, ${a.wikiHistory} wiki articles, ${a.webCookies} cookie${a.webCookies === 1 ? "" : "s"} (${a.cookieSites} site${a.cookieSites === 1 ? "" : "s"}), ${a.webTabs} saved tab${a.webTabs === 1 ? "" : "s"}, ${a.shieldExceptions} Shield exception${a.shieldExceptions === 1 ? "" : "s"}, ${a.apiCache} cached API response${a.apiCache === 1 ? "" : "s"}. Library files, progress and bookmarks are never touched.`;
    }
    const kdesc = $("#pv-keys-desc", view);
    if (kdesc) {
      kdesc.textContent = a.apiKeys || a.customAiUrl
        ? `${a.apiKeys} API key${a.apiKeys === 1 ? "" : "s"}${a.customAiUrl ? " and a custom endpoint URL" : ""} stored locally in localStorage.`
        : "No AI API keys are stored on this device.";
    }
  };
  refreshAudit();
  $("#pv-checkup", view)?.addEventListener("click", () => openCheckup(rerender));
  view.querySelectorAll("[data-pv-preset]").forEach((btn) => {
    btn.addEventListener("click", () => { applyPrivacyPreset(btn.dataset.pvPreset); rerender(); });
  });
  $("#pv-ext-clear", view)?.addEventListener("click", () => {
    const n = getExtAllow().size;
    saveExtAllow(new Set());
    toast(n ? `Cleared ${n} allowed external domain${n === 1 ? "" : "s"}.` : "No allowed external domains saved.");
  });
  $("#pv-report", view)?.addEventListener("click", async () => {
    const audit = await privacyAudit();
    exportPrivacyReport({ prefs: privacyPrefs(), incognito: isIncognito(), locked: !!readLock(), hasDuress: hasDuressPin(), audit });
  });
  $("#pv-panic-btn", view)?.addEventListener("click", triggerPanic);
  $("#pv-incog", view)?.addEventListener("change", (e) => { setIncognito(e.target.checked); rerender(); });
  $("#pv-start-incog", view)?.addEventListener("change", (e) => setPrivacyPref("startIncognito", e.target.checked));
  $("#pv-blur", view)?.addEventListener("change", (e) => { setPrivacyPref("blurOnHide", e.target.checked); rerender(); });
  $("#pv-blur-idle", view)?.addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; setPrivacyPref("blurIdle", Number(b.dataset.v)); rerender(); });
  $("#pv-title", view)?.addEventListener("change", (e) => { setPrivacyPref("discreetTitle", e.target.checked); rerender(); });
  $("#pv-title-txt", view)?.addEventListener("change", (e) => setPrivacyPref("discreetTitleText", e.target.value));
  $("#pv-favicon", view)?.addEventListener("change", (e) => setPrivacyPref("discreetFavicon", e.target.checked));
  $("#pv-blur-covers", view)?.addEventListener("change", (e) => setPrivacyPref("blurCovers", e.target.checked));
  $("#pv-hide-stats", view)?.addEventListener("change", (e) => setPrivacyPref("hideStats", e.target.checked));
  $("#pv-block-print", view)?.addEventListener("change", (e) => { setPrivacyPref("blockPrint", e.target.checked); rerender(); });
  $("#pv-curtain", view)?.addEventListener("change", (e) => setPrivacyPref("privacyCurtain", e.target.checked));
  $("#pv-burn", view)?.addEventListener("click", burnSession);
  $("#pv-warn-ext", view)?.addEventListener("change", (e) => setPrivacyPref("warnExternal", e.target.checked));
  $("#pv-clear-lock", view)?.addEventListener("change", (e) => setPrivacyPref("clearOnLock", e.target.checked));
  $("#pv-referrer", view)?.addEventListener("change", (e) => { setPrivacyPref("strictReferrer", e.target.checked); rerender(); });
  $("#pv-strip-copy", view)?.addEventListener("change", (e) => { setPrivacyPref("stripCopyLinks", e.target.checked); rerender(); });
  $("#pv-https", view)?.addEventListener("change", (e) => setPrivacyPref("autoHttps", e.target.checked));
  $("#pv-vault", view)?.addEventListener("click", () => openVaultDialog(rerender));
  $("#pv-link-clean", view)?.addEventListener("click", openLinkCleanerDialog);
  $("#pv-exif", view)?.addEventListener("click", openExifStripperDialog);
  $("#pv-passgen", view)?.addEventListener("click", async () => (await import("./privacy-lab.js")).openPasswordToolDialog());
  $("#pv-fileenc", view)?.addEventListener("click", async () => (await import("./privacy-lab.js")).openFileEncryptorDialog());
  $("#pv-zwclean", view)?.addEventListener("click", async () => (await import("./privacy-lab.js")).openTextSanitizerDialog());
  $("#pv-redact", view)?.addEventListener("click", async () => (await import("./privacy-lab.js")).openRedactorDialog());
  $("#pv-hash", view)?.addEventListener("click", async () => (await import("./privacy-lab.js")).openHashToolDialog());
  $("#pv-fp", view)?.addEventListener("click", async () => (await import("./privacy-lab.js")).openFingerprintInspectorDialog());
  $("#pv-retention", view)?.addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; setPrivacyPref("historyRetention", Number(b.dataset.v)); rerender(); });
  $("#pv-alpause", view)?.addEventListener("click", async () => { const A = await import("./alerts.js"); const p = await A.getAlertsPrivacy(); const next = !p.paused; await A.setAlertsPrivacy({ ...p, paused: next }); toast(next ? "Quiet alerts paused." : "Quiet alerts resumed."); });
  $("#pv-alclear", view)?.addEventListener("click", async () => { const A = await import("./alerts.js"); await A.setInbox([]); toast("Alert history cleared."); refreshAudit(); });
  $("#pv-sclear", view)?.addEventListener("click", async () => { await kvSet("scoutLog", []); toast("Scout log cleared."); refreshAudit(); });
  $("#pv-clr-hist", view)?.addEventListener("click", async () => { await clearBrowsingTraces({ history: true, cookies: false, tabs: false, shield: false, alerts: false, scout: false }); toast("Web and wiki history cleared."); refreshAudit(); });
  $("#pv-clr-cookies", view)?.addEventListener("click", async () => { await clearBrowsingTraces({ history: false, cookies: true, tabs: false, shield: false, alerts: false, scout: false }); toast("Saved site cookies and permissions cleared."); refreshAudit(); });
  $("#pv-clr-shield", view)?.addEventListener("click", async () => { await clearBrowsingTraces({ history: false, cookies: false, tabs: false, shield: true, alerts: false, scout: false }); toast("Shield site exceptions reset."); refreshAudit(); });
  $("#pv-clr-cache", view)?.addEventListener("click", async () => { const n = await clearBrowserCaches(); toast(n ? `Cleared ${n} offline cache${n === 1 ? "" : "s"}.` : "No offline API cache found."); refreshAudit(); });
  $("#pv-clr-keys", view)?.addEventListener("click", async () => {
    const k = countStoredApiKeys();
    if (!k.keys && !k.customUrl) return toast("No API keys are stored.");
    if (!await confirmBox("Wipe saved AI API keys?", "This deletes all locally stored AI provider API keys and custom endpoint URLs from this browser.", "Wipe keys")) return;
    clearStoredApiKeys();
    toast("Stored API keys wiped.");
    refreshAudit();
  });
  $("#pv-clr-all", view)?.addEventListener("click", async () => {
    if (!await confirmBox("Clear all browsing traces?", "This clears web and wiki history, saved cookies, cookie permissions, open tab restore list, Shield exceptions, offline API cache, alert history and Scout log. Your library, progress and bookmarks stay safe.", "Clear traces")) return;
    await clearBrowsingTraces({ history: true, cookies: true, tabs: true, shield: true, alerts: true, scout: true, cache: true });
    toast("All local browsing traces cleared.");
    refreshAudit();
  });
  $("#pv-locknow", view)?.addEventListener("click", showLock);
  $("#pv-after", view)?.addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; setLockAfter(Number(b.dataset.v)); rerender(); });
  $("#pv-idle", view)?.addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; setPrivacyPref("idleLock", Number(b.dataset.v)); rerender(); });
  $("#pv-setlock", view)?.addEventListener("click", () => pinDialog("Set a PIN", "4 to 12 digits. You'll need it every time Kitsune opens.", true, async (pin) => { await setLock(pin, 5); toast("App lock is on."); rerender(); return true; }));
  $("#pv-chpin", view)?.addEventListener("click", () => pinDialog("Change PIN", "Enter your current PIN first.", false, async (oldPin) => {
    if (!(await checkPin(oldPin))) return "That PIN isn't right.";
    setTimeout(() => pinDialog("Choose a new PIN", "4 to 12 digits.", true, async (newPin) => {
      await changePin(oldPin, newPin);
      toast("PIN updated.");
      rerender();
      return true;
    }), 80);
    return true;
  }));
  $("#pv-duress-set", view)?.addEventListener("click", () => pinDialog("Set a Duress / decoy PIN", "Choose a second PIN different from your main PIN. Entering it clears browsing traces, turns on Incognito, and opens a blank Notes decoy.", true, async (pin) => {
    const r = await setDuressPin(pin);
    if (r === true) { toast("Duress PIN is active."); rerender(); return true; }
    return r;
  }));
  $("#pv-duress-rm", view)?.addEventListener("click", () => { removeDuressPin(); toast("Duress PIN removed."); rerender(); });
  $("#pv-unlock", view)?.addEventListener("click", () => pinDialog("Turn off the app lock", "Enter your current PIN.", false, async (pin) => { if (await removeLock(pin)) { toast("App lock is off."); rerender(); return true; } return "That PIN isn't right."; }));
}
async function pinDialog(title, text, confirmTwice, onPin) {
  const { modal } = await import("./util.js");
  const m = modal({ title, body: `<form class="form" id="pin-set"><p class="muted" style="margin:0">${esc(text)}</p>
      <input class="field" id="pin-a" type="password" inputmode="numeric" maxlength="12" autocomplete="new-password" aria-label="PIN" style="font:600 22px var(--f-mono);letter-spacing:.3em;text-align:center" required>
      ${confirmTwice ? `<input class="field" id="pin-b" type="password" inputmode="numeric" maxlength="12" autocomplete="new-password" aria-label="Repeat the PIN" placeholder="Repeat it" style="font:600 22px var(--f-mono);letter-spacing:.3em;text-align:center" required>` : ""}
      <p class="status" id="pin-s"></p></form>`,
    actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="pin-set">${confirmTwice ? "Turn on" : "Turn off"}</button>` });
  $("#pin-set", m.root).onsubmit = async (e) => {
    e.preventDefault();
    const a = $("#pin-a", m.root).value, s = $("#pin-s", m.root);
    const fail = (t) => { s.className = "status err"; s.textContent = t; };
    if (!/^\d{4,12}$/.test(a)) return fail("Use 4 to 12 digits.");
    if (confirmTwice && a !== $("#pin-b", m.root).value) return fail("The two PINs don't match.");
    const r = await onPin(a);
    if (r === true) m.close(); else fail(r || "That didn't work.");
  };
}
