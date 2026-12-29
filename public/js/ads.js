// Optional, opt-in Ads for Kitsune.
// Strictly OFF by default. No third-party scripts or network requests run unless
// the user explicitly enables ads, selects "Network (AdSense)", and provides a publisher ID.
import { esc, modal, toast, today } from "./util.js";
import { isKids } from "./profiles.js";
import { getMembership } from "./membership.js";

export const ADS_KEY = "kitsune.ads.v1";
export const USER_ADS_KEY = "kitsune.userAds.v1";
const REWARD_AMOUNT = 15;
const REWARD_DAILY_CAP = 3;
const REWARD_DURATION_S = 5;

export const AD_PACKAGES = [
  { id: "1d", label: "1-Day Spot", days: 1, cost: 25, weight: 1, desc: "24 hours in optional ad rotation" },
  { id: "3d", label: "3-Day Spot", days: 3, cost: 60, weight: 1, desc: "3 days in optional ad rotation" },
  { id: "7d", label: "7-Day Featured", days: 7, cost: 120, weight: 2, desc: "7 days · 2× rotation weight" },
  { id: "30d", label: "30-Day Showcase", days: 30, cost: 400, weight: 3, desc: "30 days · 3× rotation weight" },
];

const DEFAULT_CFG = {
  enabled: false,
  mode: "house", // "house" | "network"
  placement: "banner", // "banner" | "card" | "both"
  hideWhileReading: true,
  publisherId: "",
  slotId: "",
  rewardsDay: "",
  rewardsCount: 0,
};

const READER_ROUTES = new Set(["manga", "books", "vn", "world", "arcade", "comics"]);

const HOUSE_ADS = [
  {
    id: "plus",
    tag: "Kitsune Plus",
    title: "Cozy themes, eye-comfort warmth & ambient soundscapes",
    body: "Support Kitsune and unlock 10 exclusive themes, Focus Reading Timers, Bingo, and custom flair.",
    cta: "View Plans",
    href: "#premium",
  },
  {
    id: "gutenberg",
    tag: "Public Domain",
    title: "Rediscover a classic from Project Gutenberg",
    body: "Thousands of free, timeless books ready to read offline or listen to with LibriVox audiobooks.",
    cta: "Browse Books",
    href: "#books",
  },
  {
    id: "koban",
    tag: "Koban Treasury",
    title: "Spend your reading coins on coats, titles & streak freezes",
    body: "Keep earning Koban every day you read—or watch an optional supporter spot in Settings.",
    cta: "Open Settings",
    href: "#settings/ads",
  },
  {
    id: "backup",
    tag: "Tip",
    title: "Your library never leaves your device",
    body: "Make a one-click .zip backup in Settings anytime to move your reading progress safely.",
    cta: "Data & Backup",
    href: "#settings/data",
  },
  {
    id: "discover",
    tag: "Explore",
    title: "Find your next manga or visual novel tonight",
    body: "Browse curated lists, community wikis, and reading clubs right inside Kitsune.",
    cta: "Discover",
    href: "#discover",
  },
];

let bannerDismissedForSession = false;
let cardDismissedForSession = false;
let adsenseLoadedFor = "";
let started = false;

function currentRoute() {
  return (location.hash.slice(1) || "home").split("/")[0];
}

function isEmbedSuppressed() {
  const e = window.__kitsuneEmbed;
  return !!(e?.locked || e?.chrome === "none");
}

function isReadingNow() {
  if (document.body.classList.contains("reading") || document.body.classList.contains("reader-open")) return true;
  return READER_ROUTES.has(currentRoute());
}

export function getAdsConfig() {
  try {
    const raw = localStorage.getItem(ADS_KEY);
    if (!raw) return { ...DEFAULT_CFG };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_CFG,
      ...(parsed && typeof parsed === "object" ? parsed : {}),
    };
  } catch {
    return { ...DEFAULT_CFG };
  }
}

export function saveAdsConfig(patch = {}) {
  const next = { ...getAdsConfig(), ...patch };
  try {
    localStorage.setItem(ADS_KEY, JSON.stringify(next));
  } catch {}
  syncAdsUi();
  return next;
}

export function resetAdsConfig() {
  bannerDismissedForSession = false;
  cardDismissedForSession = false;
  try {
    localStorage.removeItem(ADS_KEY);
  } catch {}
  syncAdsUi();
  return { ...DEFAULT_CFG };
}

function getRewardState(cfg = getAdsConfig()) {
  const d = today();
  if (cfg.rewardsDay !== d) return { day: d, count: 0, remaining: REWARD_DAILY_CAP };
  const count = Math.max(0, Math.min(REWARD_DAILY_CAP, Number(cfg.rewardsCount) || 0));
  return { day: d, count, remaining: Math.max(0, REWARD_DAILY_CAP - count) };
}

function safeAdHref(raw) {
  const v = String(raw || "").trim();
  if (!v) return "#home";
  if (v.startsWith("#")) return v;
  if (/^https?:\/\//i.test(v)) return v;
  if (/^[a-z0-9-]+(?:\/[a-z0-9-_]*)?$/i.test(v)) return `#${v}`;
  return "#home";
}

function isExternalHref(href) {
  return /^https?:\/\//i.test(String(href || ""));
}

export function getUserAds() {
  try {
    const raw = localStorage.getItem(USER_ADS_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function saveUserAds(list) {
  try {
    localStorage.setItem(USER_ADS_KEY, JSON.stringify(list));
  } catch {}
}

export function getActiveUserAds() {
  const now = Date.now();
  return getUserAds().filter((a) => a && !a.paused && Number(a.expiresAt) > now);
}

export function removeUserAd(id) {
  const next = getUserAds().filter((a) => a.id !== id);
  saveUserAds(next);
  syncAdsUi();
  return next;
}

export function clearExpiredUserAds() {
  const now = Date.now();
  const prev = getUserAds();
  const next = prev.filter((a) => Number(a.expiresAt) > now);
  saveUserAds(next);
  syncAdsUi();
  return prev.length - next.length;
}

export function getUserAdStats() {
  const list = getUserAds();
  const now = Date.now();
  let active = 0, expired = 0, views = 0, clicks = 0, spent = 0;
  for (const a of list) {
    if (!a) continue;
    const isExp = Number(a.expiresAt) <= now;
    if (isExp) expired++;
    else if (!a.paused) active++;
    views += Number(a.impressions) || 0;
    clicks += Number(a.clicks) || 0;
    spent += Number(a.cost) || 0;
  }
  return { total: list.length, active, expired, views, clicks, spent, ctr: formatCtr(views, clicks) };
}

export function exportUserAds() {
  const list = getUserAds();
  const payload = JSON.stringify({ app: "kitsune", type: "koban-ads", version: 1, ads: list }, null, 2);
  const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `kitsune-koban-ads-${today()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  return list.length;
}

export function importUserAdsJson(raw) {
  try {
    const parsed = JSON.parse(String(raw || ""));
    const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.ads) ? parsed.ads : null;
    if (!arr) return { ok: false, error: "Invalid ads JSON file." };
    const existing = getUserAds();
    const existingIds = new Set(existing.map((a) => a.id));
    const added = [];
    const now = Date.now();
    for (const item of arr.slice(0, 20)) {
      if (!item || typeof item !== "object") continue;
      const title = String(item.title || "").trim().slice(0, 60);
      if (!title) continue;
      const id = item.id && !existingIds.has(item.id)
        ? String(item.id).slice(0, 64)
        : `uad_${now}_${Math.random().toString(36).slice(2, 6)}`;
      existingIds.add(id);
      added.push({
        id,
        userPaid: true,
        paused: !!item.paused,
        tag: String(item.tag || "Community").trim().slice(0, 20) || "Community",
        title,
        body: String(item.body || "").trim().slice(0, 140),
        cta: String(item.cta || "Visit").trim().slice(0, 20) || "Visit",
        href: safeAdHref(item.href),
        accent: safeAccent(item.accent),
        emoji: safeEmoji(item.emoji),
        pkgId: String(item.pkgId || "1d"),
        cost: Math.max(0, Number(item.cost) || 0),
        weight: Math.max(1, Math.min(3, Number(item.weight) || 1)),
        createdAt: Number(item.createdAt) || now,
        expiresAt: Math.max(now + 86400000, Number(item.expiresAt) || now + 86400000),
        impressions: Math.max(0, Number(item.impressions) || 0),
        clicks: Math.max(0, Number(item.clicks) || 0),
      });
    }
    if (!added.length) return { ok: false, error: "No valid ads found in that file." };
    saveUserAds([...added, ...existing].slice(0, 30));
    syncAdsUi();
    return { ok: true, count: added.length };
  } catch {
    return { ok: false, error: "Could not parse JSON file." };
  }
}

function recordUserAdImpression(ad) {
  if (!ad?.userPaid || !ad.id) return;
  const list = getUserAds();
  const item = list.find((a) => a.id === ad.id);
  if (!item) return;
  item.impressions = (Number(item.impressions) || 0) + 1;
  saveUserAds(list);
}

function recordUserAdClick(ad) {
  if (!ad?.userPaid || !ad.id) return;
  const list = getUserAds();
  const item = list.find((a) => a.id === ad.id);
  if (!item) return;
  item.clicks = (Number(item.clicks) || 0) + 1;
  saveUserAds(list);
}

function safeAccent(raw) {
  const v = String(raw || "").trim();
  return /^#[0-9a-f]{6}$/i.test(v) ? v : "";
}

function safeEmoji(raw) {
  return String(raw || "").trim().slice(0, 4);
}

function formatCtr(impressions, clicks) {
  const imp = Number(impressions) || 0;
  const clk = Number(clicks) || 0;
  if (imp <= 0) return "0%";
  return `${Math.min(100, Math.round((clk / imp) * 1000) / 10)}%`;
}

export function toggleUserAdPaused(id) {
  const list = getUserAds();
  const item = list.find((a) => a.id === id);
  if (!item) return false;
  item.paused = !item.paused;
  saveUserAds(list);
  syncAdsUi();
  return item.paused;
}

export function updateUserAd(id, { tag, title, body, cta, href, accent, emoji }) {
  const list = getUserAds();
  const item = list.find((a) => a.id === id);
  if (!item) return { ok: false, error: "Ad not found." };
  const cleanTitle = String(title || "").trim().slice(0, 60);
  if (!cleanTitle) return { ok: false, error: "Please enter an ad headline." };
  item.tag = String(tag || "Sponsored").trim().slice(0, 20) || "Sponsored";
  item.title = cleanTitle;
  item.body = String(body || "").trim().slice(0, 140);
  item.cta = String(cta || "Visit").trim().slice(0, 20) || "Visit";
  item.href = safeAdHref(href);
  item.accent = safeAccent(accent);
  item.emoji = safeEmoji(emoji);
  saveUserAds(list);
  syncAdsUi();
  return { ok: true, ad: item };
}

function formatTimeLeft(expiresAt) {
  const ms = Number(expiresAt) - Date.now();
  if (ms <= 0) return "Expired";
  const hrs = Math.ceil(ms / 3600000);
  if (hrs < 24) return `${hrs}h left`;
  const days = Math.ceil(ms / 86400000);
  return `${days}d left`;
}

export async function buyUserAd({ pkgId = "1d", tag = "Sponsored", title = "", body = "", cta = "Visit", href = "#home", accent = "", emoji = "", enableAds = false }) {
  const pkg = AD_PACKAGES.find((p) => p.id === pkgId) || AD_PACKAGES[0];
  const cleanTitle = String(title || "").trim().slice(0, 60);
  if (!cleanTitle) return { ok: false, error: "Please enter an ad headline." };
  const cleanTag = String(tag || "Sponsored").trim().slice(0, 20) || "Sponsored";
  const cleanBody = String(body || "").trim().slice(0, 140);
  const cleanCta = String(cta || "Visit").trim().slice(0, 20) || "Visit";
  const cleanHref = safeAdHref(href);
  const cleanAccent = safeAccent(accent);
  const cleanEmoji = safeEmoji(emoji);

  const { spendCurrency } = await import("./currency.js");
  const res = await spendCurrency(pkg.cost, `Sponsored ad (${pkg.label}): ${cleanTitle}`);
  if (!res.ok) return { ok: false, error: res.error || "Not enough Koban." };

  const now = Date.now();
  const ad = {
    id: `uad_${now}_${Math.random().toString(36).slice(2, 6)}`,
    userPaid: true,
    paused: false,
    tag: cleanTag,
    title: cleanTitle,
    body: cleanBody,
    cta: cleanCta,
    href: cleanHref,
    accent: cleanAccent,
    emoji: cleanEmoji,
    pkgId: pkg.id,
    cost: pkg.cost,
    weight: pkg.weight,
    createdAt: now,
    expiresAt: now + pkg.days * 86400000,
    impressions: 0,
    clicks: 0,
  };
  const list = [ad, ...getUserAds()].slice(0, 30);
  saveUserAds(list);
  if (enableAds) {
    bannerDismissedForSession = false;
    cardDismissedForSession = false;
    saveAdsConfig({ enabled: true, mode: "house" });
  } else {
    syncAdsUi();
  }
  return { ok: true, ad, state: res.state };
}

export async function extendUserAd(id, pkgId = "1d") {
  const pkg = AD_PACKAGES.find((p) => p.id === pkgId) || AD_PACKAGES[0];
  const list = getUserAds();
  const item = list.find((a) => a.id === id);
  if (!item) return { ok: false, error: "Ad not found." };
  const { spendCurrency } = await import("./currency.js");
  const res = await spendCurrency(pkg.cost, `Extend ad (${pkg.label}): ${item.title}`);
  if (!res.ok) return { ok: false, error: res.error || "Not enough Koban." };
  const base = Math.max(Date.now(), Number(item.expiresAt) || 0);
  item.expiresAt = base + pkg.days * 86400000;
  item.weight = Math.max(Number(item.weight) || 1, pkg.weight);
  saveUserAds(list);
  syncAdsUi();
  return { ok: true, ad: item, state: res.state };
}

function getAdPool() {
  const active = getActiveUserAds();
  const weightedUserAds = [];
  for (const ad of active) {
    const w = Math.max(1, Math.min(3, Number(ad.weight) || 1));
    for (let i = 0; i < w; i++) weightedUserAds.push(ad);
  }
  return weightedUserAds.length ? [...weightedUserAds, ...HOUSE_ADS] : HOUSE_ADS;
}

function pickHouseAd(seedOffset = 0) {
  const pool = getAdPool();
  const idx = Math.abs(Math.floor(Date.now() / 60000) + seedOffset) % pool.length;
  return pool[idx];
}

function validPubId(id) {
  return /^ca-pub-\d{8,20}$/.test(String(id || "").trim());
}

function ensureStyles() {
  if (document.getElementById("kt-ads-style")) return;
  const st = document.createElement("style");
  st.id = "kt-ads-style";
  st.textContent = `
    .kt-ad-banner {
      position: fixed;
      left: 50%;
      bottom: max(12px, env(safe-area-inset-bottom, 12px));
      transform: translateX(-50%);
      z-index: 42;
      width: min(760px, calc(100vw - 24px));
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px 10px 14px;
      border-radius: calc(var(--radius, 12px) + 2px);
      background: color-mix(in srgb, var(--surface, #1b1d33) 94%, transparent);
      border: 1px solid var(--line, rgba(255,255,255,.14));
      box-shadow: 0 10px 30px rgba(0,0,0,.28);
      backdrop-filter: blur(10px);
      color: var(--text, #eef0ff);
      font-size: 13px;
      line-height: 1.35;
    }
    @media (max-width: 760px) {
      .kt-ad-banner {
        bottom: calc(68px + env(safe-area-inset-bottom, 0px));
        padding: 9px 10px;
        gap: 8px;
      }
    }
    .kt-ad-banner__body {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 4px 8px;
    }
    .kt-ad-tag {
      display: inline-block;
      font: 600 10px/1 var(--f-mono, ui-monospace, monospace);
      letter-spacing: .06em;
      text-transform: uppercase;
      padding: 3px 6px;
      border-radius: 999px;
      background: color-mix(in srgb, var(--accent, #e07a3d) 18%, transparent);
      color: var(--accent, #e07a3d);
      border: 1px solid color-mix(in srgb, var(--accent, #e07a3d) 36%, transparent);
      flex: none;
    }
    .kt-ad-title {
      font-weight: 600;
    }
    .kt-ad-sub {
      color: var(--muted, #9aa0bc);
      font-size: 12px;
    }
    .kt-ad-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex: none;
    }
    .kt-ad-close {
      all: unset;
      cursor: pointer;
      width: 26px;
      height: 26px;
      display: grid;
      place-items: center;
      border-radius: 999px;
      color: var(--muted, #9aa0bc);
      font-size: 16px;
      line-height: 1;
    }
    .kt-ad-close:hover, .kt-ad-close:focus-visible {
      background: color-mix(in srgb, var(--text, #fff) 10%, transparent);
      color: var(--text, #fff);
      outline: 2px solid var(--accent, #e07a3d);
      outline-offset: 1px;
    }
    .kt-ad-card {
      margin: 20px auto 12px;
      max-width: 920px;
      padding: 14px 16px;
      border-radius: var(--radius, 12px);
      background: var(--surface, #1b1d33);
      border: 1px dashed var(--line, rgba(255,255,255,.16));
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      flex-wrap: wrap;
      font-size: 13.5px;
    }
    .kt-ad-card__meta {
      flex: 1 1 260px;
      min-width: 0;
      display: grid;
      gap: 4px;
    }
    .kt-ad-card__top {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .kt-ad-card p {
      margin: 0;
      color: var(--muted, #9aa0bc);
      font-size: 12.5px;
    }
    .kt-ad-reward-bar {
      height: 6px;
      border-radius: 999px;
      background: var(--line, rgba(255,255,255,.14));
      overflow: hidden;
      margin: 14px 0 6px;
    }
    .kt-ad-reward-bar > i {
      display: block;
      height: 100%;
      background: var(--accent, #e07a3d);
      width: 0%;
      transition: width .25s linear;
    }
    .kt-ad-opt-note {
      font-size: 12px;
      color: var(--muted, #9aa0bc);
      margin-top: 4px;
    }
    @media (prefers-reduced-motion: reduce) {
      .kt-ad-reward-bar > i { transition: none; }
    }
  `;
  document.head.appendChild(st);
}

function loadAdSenseIfAllowed(cfg) {
  if (!cfg.enabled || cfg.mode !== "network") return false;
  const pub = String(cfg.publisherId || "").trim();
  if (!validPubId(pub)) return false;
  if (adsenseLoadedFor === pub) return true;
  if (document.querySelector('script[data-kt-adsense="1"]')) return true;
  const s = document.createElement("script");
  s.async = true;
  s.crossOrigin = "anonymous";
  s.dataset.ktAdsense = "1";
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(pub)}`;
  document.head.appendChild(s);
  adsenseLoadedFor = pub;
  return true;
}

function removeAdNodes() {
  document.getElementById("kt-ad-banner")?.remove();
  document.getElementById("kt-ad-card")?.remove();
}

function renderBanner(cfg) {
  document.getElementById("kt-ad-banner")?.remove();
  if (bannerDismissedForSession) return;
  ensureStyles();
  const el = document.createElement("aside");
  el.id = "kt-ad-banner";
  el.className = "kt-ad-banner";
  el.setAttribute("role", "complementary");
  el.setAttribute("aria-label", "Optional sponsor banner");

  const useNetwork = cfg.mode === "network" && validPubId(cfg.publisherId) && String(cfg.slotId || "").trim();
  if (useNetwork && loadAdSenseIfAllowed(cfg)) {
    el.innerHTML = `
      <span class="kt-ad-tag">Ad</span>
      <div class="kt-ad-banner__body" style="justify-content:center">
        <ins class="adsbygoogle"
          style="display:inline-block;width:100%;max-width:560px;height:50px"
          data-ad-client="${esc(cfg.publisherId.trim())}"
          data-ad-slot="${esc(cfg.slotId.trim())}"></ins>
      </div>
      <div class="kt-ad-actions">
        <a class="btn btn-sm btn-ghost" href="#settings/ads">Off</a>
        <button class="kt-ad-close" type="button" aria-label="Dismiss ad banner" title="Hide for this session">×</button>
      </div>`;
    document.body.appendChild(el);
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch {}
  } else {
    const ad = pickHouseAd(0);
    recordUserAdImpression(ad);
    const ext = isExternalHref(ad.href) ? ` target="_blank" rel="noopener noreferrer"` : "";
    const label = ad.userPaid ? `Koban Ad · ${ad.tag}` : `Optional · ${ad.tag}`;
    if (safeAccent(ad.accent)) {
      el.setAttribute("style", `--accent:${ad.accent};border-color:color-mix(in srgb, ${ad.accent} 45%, var(--line, rgba(255,255,255,.14)))`);
    }
    el.innerHTML = `
      <span class="kt-ad-tag">${esc(ad.emoji ? `${ad.emoji} ` : "")}${esc(label)}</span>
      <div class="kt-ad-banner__body">
        <span class="kt-ad-title">${esc(ad.title)}</span>
        <span class="kt-ad-sub">${esc(ad.body || "")}</span>
      </div>
      <div class="kt-ad-actions">
        <a class="btn btn-sm btn-accent" data-kt-ad-cta href="${esc(ad.href)}"${ext}>${esc(ad.cta || "Open")}</a>
        <a class="btn btn-sm btn-ghost" href="#settings/ads" title="Manage optional ads">Settings</a>
        <button class="kt-ad-close" type="button" aria-label="Dismiss ad banner" title="Hide for this session">×</button>
      </div>`;
    el.querySelector("[data-kt-ad-cta]")?.addEventListener("click", () => recordUserAdClick(ad));
    document.body.appendChild(el);
  }
  el.querySelector(".kt-ad-close")?.addEventListener("click", () => {
    bannerDismissedForSession = true;
    el.remove();
    toast("Banner hidden for this session. You can turn ads off in Settings.");
  });
}

function renderCard(cfg) {
  document.getElementById("kt-ad-card")?.remove();
  if (cardDismissedForSession) return;
  const route = currentRoute();
  if (route === "settings") return; // keep Settings uncluttered
  const host = document.querySelector("#view, main");
  if (!host) return;
  ensureStyles();
  const ad = pickHouseAd(2);
  recordUserAdImpression(ad);
  const ext = isExternalHref(ad.href) ? ` target="_blank" rel="noopener noreferrer"` : "";
  const label = ad.userPaid ? `Koban Ad · ${ad.tag}` : `Optional Sponsor · ${ad.tag}`;
  const el = document.createElement("aside");
  el.id = "kt-ad-card";
  el.className = "kt-ad-card";
  el.setAttribute("role", "complementary");
  el.setAttribute("aria-label", "Optional sponsor card");
  if (safeAccent(ad.accent)) {
    el.setAttribute("style", `--accent:${ad.accent};border-color:color-mix(in srgb, ${ad.accent} 45%, var(--line, rgba(255,255,255,.16)))`);
  }
  el.innerHTML = `
    <div class="kt-ad-card__meta">
      <div class="kt-ad-card__top">
        <span class="kt-ad-tag">${esc(ad.emoji ? `${ad.emoji} ` : "")}${esc(label)}</span>
        <strong>${esc(ad.title)}</strong>
      </div>
      <p>${esc(ad.body || "")}</p>
    </div>
    <div class="kt-ad-actions">
      <a class="btn btn-sm btn-accent" data-kt-ad-cta href="${esc(ad.href)}"${ext}>${esc(ad.cta || "Open")}</a>
      <a class="btn btn-sm btn-ghost" href="#settings/ads">Ad settings</a>
      <button class="kt-ad-close" type="button" aria-label="Dismiss sponsor card" title="Hide for this session">×</button>
    </div>`;
  el.querySelector("[data-kt-ad-cta]")?.addEventListener("click", () => recordUserAdClick(ad));
  host.appendChild(el);
  el.querySelector(".kt-ad-close")?.addEventListener("click", () => {
    cardDismissedForSession = true;
    el.remove();
  });
}

export function syncAdsUi() {
  const cfg = getAdsConfig();
  if (!cfg.enabled || isKids() || isEmbedSuppressed()) {
    removeAdNodes();
    return;
  }
  if (cfg.hideWhileReading && isReadingNow()) {
    removeAdNodes();
    return;
  }
  if (cfg.placement === "banner" || cfg.placement === "both") renderBanner(cfg);
  else document.getElementById("kt-ad-banner")?.remove();

  if (cfg.placement === "card" || cfg.placement === "both") renderCard(cfg);
  else document.getElementById("kt-ad-card")?.remove();
}

export function startAds() {
  if (started) {
    syncAdsUi();
    return;
  }
  started = true;
  ensureStyles();
  addEventListener("hashchange", () => setTimeout(syncAdsUi, 180));
  syncAdsUi();
}

export function previewHouseAd() {
  ensureStyles();
  const pool = getAdPool();
  const ad = pickHouseAd(Math.floor(Math.random() * pool.length));
  const ext = isExternalHref(ad.href) ? ` target="_blank" rel="noopener noreferrer"` : "";
  const label = ad.userPaid ? `Koban Ad · ${ad.tag}` : `Optional · ${ad.tag}`;
  modal({
    title: "Optional Ad Preview",
    body: `
      <div style="display:grid;gap:10px">
        <span class="kt-ad-tag" style="justify-self:start">${esc(label)}</span>
        <h3 style="margin:0;font-size:18px">${esc(ad.title)}</h3>
        <p class="muted" style="margin:0">${esc(ad.body || "")}</p>
        <p class="kt-ad-opt-note">${ad.userPaid ? "This is a user-created ad paid for with Koban." : "House promos stay 100% local with zero tracking. Optional ads are always off unless you turn them on."}</p>
      </div>`,
    actions: `<button class="btn" type="button" data-close>Close</button><a class="btn btn-accent" href="${esc(ad.href)}"${ext} data-close>${esc(ad.cta || "Open")}</a>`,
  });
}

export async function openBuyAdModal(onDone, existingAd = null, { duplicate = false } = {}) {
  ensureStyles();
  const isEdit = !!existingAd && !duplicate;
  let balance = 0;
  try {
    const { loadCurrency } = await import("./currency.js");
    balance = (await loadCurrency()).balance || 0;
  } catch {}
  const cfg = getAdsConfig();
  const initTag = existingAd?.tag || "Community";
  const initCta = existingAd?.cta || "Check it out";
  const initTitle = existingAd?.title || "";
  const initBody = existingAd?.body || "";
  const initHref = existingAd?.href || "#story";
  const initEmoji = existingAd?.emoji || "🦊";
  const initAccent = safeAccent(existingAd?.accent) || "#e07a3d";
  const m = modal({
    title: isEdit ? "Edit Koban Ad" : "Buy an Ad with Koban",
    body: `
      <form class="form" id="kt-buy-ad-form" style="display:grid;gap:10px">
        <p class="muted" style="margin:0;font-size:13px">${isEdit ? "Editing your ad is free." : `Your balance: <strong class="mono">${balance} Koban</strong>. Paid ads enter the optional ad rotation on this device right away.`}</p>
        <div id="kt-ad-live-prev" style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;background:var(--surface);border:1px solid var(--line);font-size:12.5px">
          <span class="kt-ad-tag" id="kt-pv-tag"></span>
          <div style="flex:1;min-width:0;overflow:hidden">
            <strong id="kt-pv-title" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></strong>
            <span class="muted" id="kt-pv-body" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11.5px"></span>
          </div>
          <span class="btn btn-sm btn-accent" id="kt-pv-cta" style="pointer-events:none;flex:none"></span>
        </div>
        ${isEdit ? "" : `<label style="display:grid;gap:4px;font-size:13px;font-weight:600">Duration &amp; price
          <select class="field" id="kt-ad-pkg">
            ${AD_PACKAGES.map((p) => `<option value="${p.id}">${esc(p.label)} — ${p.cost} Koban (${esc(p.desc)})</option>`).join("")}
          </select>
        </label>`}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <label style="display:grid;gap:4px;font-size:13px;font-weight:600">Tag
            <input class="field" id="kt-ad-tag" type="text" maxlength="20" value="${esc(initTag)}" placeholder="e.g. Story, Club">
          </label>
          <label style="display:grid;gap:4px;font-size:13px;font-weight:600">Button label
            <input class="field" id="kt-ad-cta" type="text" maxlength="20" value="${esc(initCta)}" placeholder="e.g. Read now">
          </label>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <label style="display:grid;gap:4px;font-size:13px;font-weight:600">Emoji badge
            <input class="field" id="kt-ad-emoji" type="text" maxlength="4" value="${esc(initEmoji)}" placeholder="🦊">
          </label>
          <label style="display:grid;gap:4px;font-size:13px;font-weight:600">Accent color
            <input class="field" id="kt-ad-accent" type="color" value="${esc(initAccent)}" style="height:38px;padding:3px">
          </label>
        </div>
        <label style="display:grid;gap:4px;font-size:13px;font-weight:600">Headline <span class="muted" style="font-weight:400">(max 60)</span>
          <input class="field" id="kt-ad-title" type="text" maxlength="60" required value="${esc(initTitle)}" placeholder="e.g. Read my new cozy manga in Stories!">
        </label>
        <label style="display:grid;gap:4px;font-size:13px;font-weight:600">Description <span class="muted" style="font-weight:400">(optional, max 140)</span>
          <textarea class="field" id="kt-ad-body" rows="2" maxlength="140" placeholder="Short message shown next to your headline.">${esc(initBody)}</textarea>
        </label>
        <label style="display:grid;gap:4px;font-size:13px;font-weight:600">Destination link
          <input class="field" id="kt-ad-href" type="text" value="${esc(initHref)}" placeholder="#story, #clubs, or https://...">
        </label>
        ${!isEdit && !cfg.enabled ? `<label class="check" style="margin-top:2px"><input type="checkbox" id="kt-ad-enable-now" checked> Turn on optional ads so I can see my ad right away</label>` : ""}
        <p class="status" id="kt-buy-ad-status" role="status" style="margin:0"></p>
      </form>`,
    actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" type="submit" form="kt-buy-ad-form" id="kt-buy-ad-submit">${isEdit ? "Save Changes" : "Pay &amp; Launch Ad"}</button>`,
  });
  const form = m.root.querySelector("#kt-buy-ad-form");
  const status = m.root.querySelector("#kt-buy-ad-status");
  const updatePreview = () => {
    const tag = m.root.querySelector("#kt-ad-tag")?.value.trim() || "Community";
    const emoji = m.root.querySelector("#kt-ad-emoji")?.value.trim() || "";
    const title = m.root.querySelector("#kt-ad-title")?.value.trim() || "Your ad headline appears here";
    const body = m.root.querySelector("#kt-ad-body")?.value.trim() || "Add a short description to tell readers more.";
    const cta = m.root.querySelector("#kt-ad-cta")?.value.trim() || "Open";
    const accent = safeAccent(m.root.querySelector("#kt-ad-accent")?.value) || "#e07a3d";
    const box = m.root.querySelector("#kt-ad-live-prev");
    if (box) box.style.setProperty("--accent", accent);
    const pvTag = m.root.querySelector("#kt-pv-tag");
    const pvTitle = m.root.querySelector("#kt-pv-title");
    const pvBody = m.root.querySelector("#kt-pv-body");
    const pvCta = m.root.querySelector("#kt-pv-cta");
    if (pvTag) pvTag.textContent = `${emoji ? `${emoji} ` : ""}Koban Ad · ${tag}`;
    if (pvTitle) pvTitle.textContent = title;
    if (pvBody) pvBody.textContent = body;
    if (pvCta) pvCta.textContent = cta;
  };
  form?.addEventListener("input", updatePreview);
  updatePreview();
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      tag: m.root.querySelector("#kt-ad-tag")?.value || "Community",
      cta: m.root.querySelector("#kt-ad-cta")?.value || "Check it out",
      emoji: m.root.querySelector("#kt-ad-emoji")?.value || "",
      accent: m.root.querySelector("#kt-ad-accent")?.value || "",
      title: m.root.querySelector("#kt-ad-title")?.value || "",
      body: m.root.querySelector("#kt-ad-body")?.value || "",
      href: m.root.querySelector("#kt-ad-href")?.value || "#home",
    };
    const res = isEdit
      ? updateUserAd(existingAd.id, payload)
      : await buyUserAd({
          ...payload,
          pkgId: m.root.querySelector("#kt-ad-pkg")?.value || "1d",
          enableAds: !!m.root.querySelector("#kt-ad-enable-now")?.checked,
        });
    if (!res.ok) {
      if (status) {
        status.className = "status err";
        status.textContent = res.error;
      }
      return;
    }
    toast(isEdit ? "Ad updated." : `Ad launched for ${res.ad.cost} Koban!`);
    try { m.close?.(); } catch {}
    if (typeof onDone === "function") onDone();
  });
}

export function showRewardedAdSpot(onDone) {
  const cfg = getAdsConfig();
  const rw = getRewardState(cfg);
  if (rw.remaining <= 0) {
    toast(`Daily limit reached (${REWARD_DAILY_CAP}/${REWARD_DAILY_CAP}). Come back tomorrow for more Koban!`);
    return;
  }
  ensureStyles();
  const ad = pickHouseAd(rw.count + 1);
  let left = REWARD_DURATION_S;
  let claimed = false;
  const m = modal({
    title: `Supporter Spot (+${REWARD_AMOUNT} Koban)`,
    body: `
      <div style="display:grid;gap:8px">
        <span class="kt-ad-tag" style="justify-self:start">${esc(ad.tag)}</span>
        <strong style="font-size:16px">${esc(ad.title)}</strong>
        <p class="muted" style="margin:0">${esc(ad.body)}</p>
        <div class="kt-ad-reward-bar"><i id="kt-rw-fill"></i></div>
        <p class="kt-ad-opt-note" id="kt-rw-status">Reward ready in ${left}s…</p>
      </div>`,
    actions: `<button class="btn" type="button" data-close id="kt-rw-cancel">Skip</button><button class="btn btn-accent" type="button" id="kt-rw-claim" disabled>Claim +${REWARD_AMOUNT} Koban</button>`,
  });
  const fill = m.root.querySelector("#kt-rw-fill");
  const status = m.root.querySelector("#kt-rw-status");
  const claimBtn = m.root.querySelector("#kt-rw-claim");
  const timer = setInterval(() => {
    left = Math.max(0, left - 1);
    const pct = Math.min(100, ((REWARD_DURATION_S - left) / REWARD_DURATION_S) * 100);
    if (fill) fill.style.width = `${pct}%`;
    if (left <= 0) {
      clearInterval(timer);
      if (status) status.textContent = `Thanks for supporting Kitsune! Ready to claim +${REWARD_AMOUNT} Koban.`;
      if (claimBtn) claimBtn.disabled = false;
    } else if (status) {
      status.textContent = `Reward ready in ${left}s…`;
    }
  }, 1000);
  m.root.querySelector("#kt-rw-cancel")?.addEventListener("click", () => clearInterval(timer));
  m.root.addEventListener("close", () => clearInterval(timer));
  claimBtn?.addEventListener("click", async () => {
    if (claimed) return;
    claimed = true;
    clearInterval(timer);
    const latest = getAdsConfig();
    const cur = getRewardState(latest);
    saveAdsConfig({ rewardsDay: cur.day, rewardsCount: Math.min(REWARD_DAILY_CAP, cur.count + 1) });
    try {
      const { earnCurrency } = await import("./currency.js");
      await earnCurrency(REWARD_AMOUNT, "Optional supporter spot");
    } catch {
      toast(`+${REWARD_AMOUNT} Koban earned!`);
    }
    try { m.close?.(); } catch {}
    if (typeof onDone === "function") onDone();
  });
}

export function adsPanelHtml() {
  const cfg = getAdsConfig();
  const rw = getRewardState(cfg);
  const kids = isKids();
  const tier = getMembership().tier;
  const memberNote = tier !== "free"
    ? `You are on <strong>${esc(tier)}</strong> — ads stay off by default, and opting in is completely optional.`
    : "Off by default. Enable only if you want to support Kitsune or earn bonus Koban.";
  const seg = (field, opts) =>
    `<div class="seg" data-ad-seg="${field}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${String(cfg[field]) === String(v)}">${l}</button>`).join("")}</div>`;

  return `
    <div class="panel" id="ads"><h3 class="h3">Ads (optional)</h3>
      <p class="muted" style="margin:0 0 8px;font-size:13px">${memberNote}${kids ? " <strong>Suppressed on Kids profiles.</strong>" : ""}</p>
      <div class="setting">
        <div><strong>Enable optional ads</strong><p>Show non-intrusive ads only when you opt in. Zero third-party scripts load while off.</p></div>
        <label class="check" style="margin:0"><input type="checkbox" id="s-ads-on" ${cfg.enabled ? "checked" : ""}${kids ? " disabled" : ""}> ${cfg.enabled ? "On" : "Off"}</label>
      </div>
      <div class="setting">
        <div><strong>Placement</strong><p>Choose where optional ads may appear.</p></div>
        ${seg("placement", [["banner", "Slim banner"], ["card", "Inline card"], ["both", "Both"]])}
      </div>
      <div class="setting">
        <div><strong>Ad source</strong><p>House promos are 100% local with zero tracking. Network loads AdSense only if you enter a Publisher ID.</p></div>
        ${seg("mode", [["house", "House (private)"], ["network", "AdSense slot"]])}
      </div>
      <div class="setting" id="s-ads-net-row" ${cfg.mode === "network" ? "" : "hidden"}>
        <div><strong>AdSense Publisher &amp; Slot ID</strong><p>Optional. Format: <code>ca-pub-XXXXXXXXXXXXXXXX</code> and numeric slot ID.</p></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <input class="field" id="s-ads-pub" type="text" value="${esc(cfg.publisherId)}" placeholder="ca-pub-..." style="max-width:210px" aria-label="AdSense Publisher ID">
          <input class="field" id="s-ads-slot" type="text" value="${esc(cfg.slotId)}" placeholder="Slot ID" style="max-width:140px" aria-label="AdSense Slot ID">
        </div>
      </div>
      <div class="setting">
        <div><strong>Hide while reading</strong><p>Automatically hide optional ads inside Manga, Books, Visual Novels, Comics, and World.</p></div>
        <label class="check" style="margin:0"><input type="checkbox" id="s-ads-noread" ${cfg.hideWhileReading ? "checked" : ""}> Hide</label>
      </div>
      <div class="setting">
        <div><strong>Earn bonus Koban</strong><p>Watch a short ${REWARD_DURATION_S}-second local supporter spot for +${REWARD_AMOUNT} Koban (${rw.count}/${REWARD_DAILY_CAP} used today).</p></div>
        <button class="btn btn-accent" type="button" id="s-ads-reward"${rw.remaining <= 0 ? " disabled" : ""}>${rw.remaining > 0 ? `Watch spot (+${REWARD_AMOUNT} Koban)` : "Come back tomorrow"}</button>
      </div>
      <div class="setting">
        <div><strong>Pay Koban to run your own ad</strong><p id="s-ads-koban-bal">Promote your story, club, or link in the optional ad rotation (starting at 25 Koban for 1 day).</p></div>
        <button class="btn btn-accent" type="button" id="s-ads-buy">Create ad with Koban</button>
      </div>
      ${(() => {
        const list = getUserAds();
        if (!list.length) return "";
        const st = getUserAdStats();
        return `<div class="setting" style="display:block">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <strong>Your Koban ads (${st.total})</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
              ${st.expired > 0 ? `<button class="btn btn-sm btn-ghost" type="button" id="s-ads-clear-exp">Clear expired (${st.expired})</button>` : ""}
              <button class="btn btn-sm btn-ghost" type="button" id="s-ads-export">Export JSON</button>
              <label class="btn btn-sm btn-ghost" style="position:relative;cursor:pointer">Import JSON<input type="file" id="s-ads-import" accept=".json,application/json" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label>
            </div>
          </div>
          <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:12px;color:var(--muted)">
            <span><strong style="color:var(--text)">${st.active}</strong> active</span>
            <span><strong style="color:var(--text)">${st.views}</strong> views</span>
            <span><strong style="color:var(--text)">${st.clicks}</strong> clicks</span>
            <span><strong style="color:var(--text)">${st.ctr}</strong> avg CTR</span>
            <span><strong style="color:var(--text)">${st.spent}</strong> Koban spent</span>
          </div>
          <div style="display:grid;gap:8px;margin-top:10px">
            ${list.slice(0, 8).map((a) => `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:var(--surface-2,transparent)${safeAccent(a.accent) ? `;--accent:${esc(a.accent)}` : ""}">
                <div style="min-width:0;flex:1 1 200px">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                    <span class="kt-ad-tag">${esc(a.emoji ? `${a.emoji} ` : "")}${esc(a.tag)}</span>
                    <strong>${esc(a.title)}</strong>
                    ${a.paused ? `<span class="pill">Paused</span>` : ""}
                  </div>
                  <p style="margin:3px 0 0;font-size:12px;color:var(--muted)">${esc(formatTimeLeft(a.expiresAt))} · ${Number(a.impressions) || 0} views · ${Number(a.clicks) || 0} clicks (${formatCtr(a.impressions, a.clicks)} CTR) · paid ${Number(a.cost) || 0} Koban</p>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                  <button class="btn btn-sm" type="button" data-ad-edit="${esc(a.id)}">Edit</button>
                  <button class="btn btn-sm" type="button" data-ad-dup="${esc(a.id)}" title="Clone into a new campaign">Duplicate</button>
                  <button class="btn btn-sm" type="button" data-ad-pause="${esc(a.id)}">${a.paused ? "Resume" : "Pause"}</button>
                  <button class="btn btn-sm" type="button" data-ad-extend="${esc(a.id)}">+1d (25 Koban)</button>
                  <button class="btn btn-sm btn-ghost" type="button" data-ad-del="${esc(a.id)}" style="color:var(--bad)">Remove</button>
                </div>
              </div>`).join("")}
          </div>
        </div>`;
      })()}
      <div class="setting">
        <div><strong>Preview &amp; reset</strong><p>See what an optional house ad looks like or clear your ad preferences.</p></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-sm" type="button" id="s-ads-preview">Preview ad</button>
          <button class="btn btn-sm btn-ghost" type="button" id="s-ads-reset">Reset</button>
        </div>
      </div>
    </div>`;
}

export function wireAdsPanel(view, rerender) {
  const panel = view.querySelector("#ads");
  if (!panel) return;
  if (location.hash === "#settings/ads") {
    setTimeout(() => panel.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }
  const onBox = panel.querySelector("#s-ads-on");
  onBox?.addEventListener("change", (e) => {
    bannerDismissedForSession = false;
    cardDismissedForSession = false;
    saveAdsConfig({ enabled: e.target.checked });
    toast(e.target.checked ? "Optional ads enabled. Thank you for supporting Kitsune!" : "Optional ads turned off.");
    rerender?.();
  });
  panel.querySelectorAll("[data-ad-seg]").forEach((group) => {
    group.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-v]");
      if (!btn) return;
      const field = group.dataset.adSeg;
      const val = btn.dataset.v;
      saveAdsConfig({ [field]: val });
      group.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      if (field === "mode") {
        const netRow = panel.querySelector("#s-ads-net-row");
        if (netRow) netRow.hidden = val !== "network";
      }
      toast("Ad preference saved.");
    });
  });
  panel.querySelector("#s-ads-noread")?.addEventListener("change", (e) => {
    saveAdsConfig({ hideWhileReading: e.target.checked });
    toast("Saved.");
  });
  panel.querySelector("#s-ads-pub")?.addEventListener("change", (e) => {
    const val = e.target.value.trim();
    saveAdsConfig({ publisherId: val });
    toast(val && !validPubId(val) ? "Publisher ID should look like ca-pub-1234567890123456." : "Publisher ID saved.");
  });
  panel.querySelector("#s-ads-slot")?.addEventListener("change", (e) => {
    saveAdsConfig({ slotId: e.target.value.trim() });
    toast("Slot ID saved.");
  });
  panel.querySelector("#s-ads-reward")?.addEventListener("click", () => {
    showRewardedAdSpot(() => rerender?.());
  });
  panel.querySelector("#s-ads-buy")?.addEventListener("click", () => {
    openBuyAdModal(() => rerender?.());
  });
  import("./currency.js").then(({ loadCurrency }) => loadCurrency()).then((st) => {
    const el = panel.querySelector("#s-ads-koban-bal");
    if (el) el.textContent = `Promote your story, club, or link in the optional ad rotation. Balance: ${st.balance} Koban.`;
  }).catch(() => {});
  panel.querySelectorAll("[data-ad-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = getUserAds().find((a) => a.id === btn.dataset.adEdit);
      if (target) openBuyAdModal(() => rerender?.(), target);
    });
  });
  panel.querySelectorAll("[data-ad-dup]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = getUserAds().find((a) => a.id === btn.dataset.adDup);
      if (target) openBuyAdModal(() => rerender?.(), target, { duplicate: true });
    });
  });
  panel.querySelector("#s-ads-clear-exp")?.addEventListener("click", () => {
    const n = clearExpiredUserAds();
    toast(n ? `Cleared ${n} expired ad${n === 1 ? "" : "s"}.` : "No expired ads to clear.");
    rerender?.();
  });
  panel.querySelector("#s-ads-export")?.addEventListener("click", () => {
    const n = exportUserAds();
    toast(`Exported ${n} ad${n === 1 ? "" : "s"}.`);
  });
  panel.querySelector("#s-ads-import")?.addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const text = await f.text().catch(() => "");
    const res = importUserAdsJson(text);
    if (!res.ok) toast(res.error || "Import failed.");
    else { toast(`Imported ${res.count} ad${res.count === 1 ? "" : "s"}.`); rerender?.(); }
  });
  panel.querySelectorAll("[data-ad-pause]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const paused = toggleUserAdPaused(btn.dataset.adPause);
      toast(paused ? "Ad paused." : "Ad resumed.");
      rerender?.();
    });
  });
  panel.querySelectorAll("[data-ad-extend]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const res = await extendUserAd(btn.dataset.adExtend, "1d");
      if (!res.ok) toast(res.error || "Could not extend ad.");
      else { toast("Extended ad by 1 day (-25 Koban)."); rerender?.(); }
    });
  });
  panel.querySelectorAll("[data-ad-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      removeUserAd(btn.dataset.adDel);
      toast("Removed ad.");
      rerender?.();
    });
  });
  panel.querySelector("#s-ads-preview")?.addEventListener("click", () => previewHouseAd());
  panel.querySelector("#s-ads-reset")?.addEventListener("click", () => {
    resetAdsConfig();
    toast("Ad preferences reset (ads are off).");
    rerender?.();
  });
}
