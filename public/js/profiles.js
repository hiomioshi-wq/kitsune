// Profiles: several people sharing one device, each with their own library,
// progress, notes, customization and settings. The first profile ("main") uses
// the original storage names, so nothing moves for existing users.

const LIST_KEY = "kitsune.profiles", CUR_KEY = "kitsune.profile";
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

// Original 6 colors first to preserve existing profile appearances.
export const PROFILE_COLORS = [
  "#c9661a", "#c2456f", "#3e55c2", "#4f7a28", "#7a4cc2", "#0f8b8d",
  "#d94e4e", "#2b7de9", "#b58900", "#1f9d73", "#a23b72", "#52606d",
];

export const PROFILE_BANNERS = [
  { id: "ember", label: "Foxfire", css: "linear-gradient(135deg, #c9661a 0%, #8e2d52 100%)" },
  { id: "sakura", label: "Sakura Dusk", css: "linear-gradient(135deg, #c2456f 0%, #6d4aff 100%)" },
  { id: "indigo", label: "Midnight Ink", css: "linear-gradient(135deg, #25347a 0%, #0f8b8d 100%)" },
  { id: "moss", label: "Bamboo Mist", css: "linear-gradient(135deg, #3c6e3d 0%, #1d5d6b 100%)" },
  { id: "violet", label: "Lantern Plum", css: "linear-gradient(135deg, #5b3291 0%, #b84b7a 100%)" },
  { id: "gold", label: "Amber Paper", css: "linear-gradient(135deg, #b58900 0%, #c9661a 100%)" },
  { id: "slate", label: "Storm Glass", css: "linear-gradient(135deg, #2f3b4a 0%, #52606d 100%)" },
  { id: "aurora", label: "Quiet Aurora", css: "linear-gradient(135deg, #1f9d73 0%, #3e55c2 100%)" },
];

export const PROFILE_AVATARS = [
  "🦊", "📚", "🌙", "🌸", "🍵", "⚡",
  "🐱", "🦉", "🐉", "✨", "🎧", "🖋️",
  "🍜", "🌊", "🔥", "🍀", "🎭", "🌌",
  "🏮", "🦋", "🎮", "☕", "🧩", "🪐",
];

export const PROFILE_MOODS = [
  { id: "binge", emoji: "🔥", label: "Bingeing manga" },
  { id: "cozy", emoji: "🍵", label: "Cozy reading" },
  { id: "night", emoji: "🌙", label: "Late-night novel" },
  { id: "catchup", emoji: "📚", label: "Weekend catch-up" },
  { id: "reread", emoji: "🔁", label: "Re-reading favorites" },
  { id: "lore", emoji: "🗺️", label: "Exploring lore" },
  { id: "audio", emoji: "🎧", label: "Audiobook mood" },
  { id: "break", emoji: "☁️", label: "Taking a breather" },
];

export const PROFILE_GENRES = [
  "Fantasy", "Sci-Fi", "Mystery", "Romance", "Slice of Life", "Horror",
  "Historical", "Comedy", "Action", "Classics", "Manga", "Webcomics",
  "Non-fiction", "Adventure",
];

export const PROFILE_RATINGS = [
  { id: "all", label: "All ages & mature" },
  { id: "teen", label: "Teen & younger" },
  { id: "kids", label: "Kids only" },
];

const BANNER_IDS = new Set(PROFILE_BANNERS.map((b) => b.id));
const RATING_IDS = new Set(PROFILE_RATINGS.map((r) => r.id));

const DEFAULT_PROFILE = {
  id: "main",
  name: "Me",
  handle: "",
  bio: "",
  pronouns: "",
  color: PROFILE_COLORS[0],
  avatar: "",
  banner: "ember",
  bannerImage: "",
  mood: "",
  genres: [],
  goalPages: 0,
  yearGoal: 0,
  quickNote: "",
  kids: false,
  hideMature: false,
  maxRating: "all",
  pin: "",
  lockOnEnter: false,
  createdAt: 0,
  lastActiveAt: 0,
};

function escAttr(str) {
  return String(str ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function cleanHandle(raw) {
  if (typeof raw !== "string") return "";
  return raw.trim().replace(/^@+/, "").replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 24);
}

function cleanAvatar(raw) {
  if (typeof raw !== "string") return "";
  const v = raw.trim();
  if (!v) return "";
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length <= 220000) return v;
  // Emoji or short glyph (up to 4 grapheme-ish codepoints / 16 UTF-16 units)
  if (v.length <= 16 && !/[<>]/.test(v)) return v;
  return "";
}

function cleanBannerImage(raw) {
  if (typeof raw !== "string") return "";
  const v = raw.trim();
  if (!v) return "";
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length <= 280000) return v;
  return "";
}

function cleanGenres(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  const seen = new Set();
  for (const g of raw) {
    if (typeof g !== "string") continue;
    const clean = g.trim().slice(0, 24);
    if (!clean || seen.has(clean.toLowerCase())) continue;
    seen.add(clean.toLowerCase());
    out.push(clean);
    if (out.length >= 5) break;
  }
  return out;
}

function cleanPin(raw) {
  if (typeof raw !== "string") return "";
  return raw === "" || /^\d{4,8}$/.test(raw) ? raw : "";
}

function cleanNum(raw, min, max) {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function normalizeProfile(raw, idx = 0) {
  const id = raw.id;
  const kids = id === "main" ? false : !!raw.kids;
  const pin = cleanPin(raw.pin);
  const maxRating = kids ? "kids" : (RATING_IDS.has(raw.maxRating) ? raw.maxRating : (raw.hideMature ? "teen" : "all"));
  const hideMature = kids || maxRating !== "all" || !!raw.hideMature;
  return {
    ...raw,
    id,
    name: raw.name.trim().slice(0, 24),
    handle: cleanHandle(raw.handle),
    bio: typeof raw.bio === "string" ? raw.bio.trim().slice(0, 160) : "",
    pronouns: typeof raw.pronouns === "string" ? raw.pronouns.trim().slice(0, 24) : "",
    color: PROFILE_COLORS.includes(raw.color) ? raw.color : PROFILE_COLORS[idx % PROFILE_COLORS.length],
    avatar: cleanAvatar(raw.avatar),
    banner: BANNER_IDS.has(raw.banner) ? raw.banner : PROFILE_BANNERS[idx % PROFILE_BANNERS.length].id,
    bannerImage: cleanBannerImage(raw.bannerImage),
    mood: typeof raw.mood === "string" ? raw.mood.trim().slice(0, 40) : "",
    genres: cleanGenres(raw.genres),
    goalPages: cleanNum(raw.goalPages, 5, 300),
    yearGoal: cleanNum(raw.yearGoal, 1, 500),
    quickNote: typeof raw.quickNote === "string" ? raw.quickNote.trim().slice(0, 120) : "",
    kids,
    hideMature,
    maxRating,
    pin,
    lockOnEnter: !!pin && !!raw.lockOnEnter,
    createdAt: Number.isFinite(Number(raw.createdAt)) && Number(raw.createdAt) > 0 ? Number(raw.createdAt) : 0,
    lastActiveAt: Number.isFinite(Number(raw.lastActiveAt)) && Number(raw.lastActiveAt) > 0 ? Number(raw.lastActiveAt) : 0,
  };
}

export function bannerCss(profile) {
  const found = PROFILE_BANNERS.find((b) => b.id === profile?.banner);
  if (found) return found.css;
  const col = PROFILE_COLORS.includes(profile?.color) ? profile.color : PROFILE_COLORS[0];
  return `linear-gradient(135deg, ${col} 0%, #1d1f2a 100%)`;
}

export function bannerStyle(profile) {
  const grad = bannerCss(profile);
  if (profile?.bannerImage && /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(profile.bannerImage)) {
    return `background-image:linear-gradient(180deg, rgba(10,12,20,.14) 0%, rgba(10,12,20,.46) 100%), url('${profile.bannerImage}');background-size:cover;background-position:center`;
  }
  return `background:${grad}`;
}

export function formatProfileAvatar(profile, { size = 34, className = "av" } = {}) {
  const p = profile || DEFAULT_PROFILE;
  const init = [...(p.name || "?")][0]?.toUpperCase() || "?";
  const style = `width:${size}px;height:${size}px;background:${escAttr(p.color || PROFILE_COLORS[0])}`;
  if (p.avatar && p.avatar.startsWith("data:image/")) {
    return `<span class="${escAttr(className)} pf-av pf-av-img" style="${style}"><img src="${escAttr(p.avatar)}" alt=""></span>`;
  }
  if (p.avatar) {
    return `<span class="${escAttr(className)} pf-av pf-av-emoji" style="${style};font-size:${Math.round(size * 0.56)}px">${escAttr(p.avatar)}</span>`;
  }
  return `<span class="${escAttr(className)} pf-av" style="${style};font-size:${Math.round(size * 0.46)}px">${escAttr(init)}</span>`;
}

export function formatRelativeTime(ts) {
  const n = Number(ts);
  if (!Number.isFinite(n) || n <= 0) return "";
  const diff = Math.max(0, Date.now() - n);
  const mins = Math.floor(diff / 60000);
  if (mins < 2) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(n).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function moodLabel(mood) {
  if (!mood) return "";
  const preset = PROFILE_MOODS.find((m) => m.id === mood);
  return preset ? `${preset.emoji} ${preset.label}` : mood;
}

export function getProfiles() {
  const saved = read(LIST_KEY, null);
  if (!Array.isArray(saved)) return [{ ...DEFAULT_PROFILE }];
  const profiles = [], seen = new Set();
  for (const profile of saved) {
    if (!profile || typeof profile !== "object" || Array.isArray(profile)) continue;
    const id = profile.id;
    if (typeof id !== "string" || !(id === "main" || /^p[a-z0-9]+$/.test(id)) || seen.has(id)) continue;
    if (typeof profile.name !== "string" || !profile.name.trim()) continue;
    seen.add(id);
    profiles.push(normalizeProfile(profile, profiles.length));
  }
  if (!seen.has("main")) profiles.unshift({ ...DEFAULT_PROFILE });
  return profiles;
}

export function currentId() {
  const id = read(CUR_KEY, "main");
  return getProfiles().some((p) => p.id === id) ? id : "main";
}

export const currentProfile = () => getProfiles().find((p) => p.id === currentId());
export const isKids = () => !!currentProfile()?.kids;
export const isHideMature = () => {
  const p = currentProfile();
  return !!(p?.kids || p?.hideMature || (p?.maxRating && p.maxRating !== "all"));
};
export const profileRatingCeiling = () => currentProfile()?.maxRating || (isKids() ? "kids" : "all");

// Storage names for the active profile.
export const dbName = (id = currentId()) => (id === "main" ? "kitsune2" : `kitsune2-${id}`);
export const lsPrefix = (id = currentId()) => (id === "main" ? "kitsune." : `kitsune.${id}.`);

function uniqueId(list) {
  const used = new Set(list.map((profile) => profile.id));
  let id;
  do {
    id = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  } while (used.has(id));
  return id;
}

export function createProfile(input = {}) {
  const list = getProfiles();
  const id = uniqueId(list);
  const now = Date.now();
  const cleanName = typeof input.name === "string" && input.name.trim() ? input.name.trim().slice(0, 24) : "Reader";
  const profile = normalizeProfile({
    ...DEFAULT_PROFILE,
    ...input,
    id,
    name: cleanName,
    color: PROFILE_COLORS.includes(input.color) ? input.color : PROFILE_COLORS[list.length % PROFILE_COLORS.length],
    banner: BANNER_IDS.has(input.banner) ? input.banner : PROFILE_BANNERS[list.length % PROFILE_BANNERS.length].id,
    kids: !!input.kids,
    createdAt: now,
    lastActiveAt: now,
  }, list.length);
  list.push(profile);
  write(LIST_KEY, list);
  return id;
}

export function updateProfile(id, patch = {}) {
  const profiles = getProfiles();
  const idx = profiles.findIndex((entry) => entry.id === id);
  if (idx === -1 || !patch || typeof patch !== "object" || Array.isArray(patch)) return;
  const cur = profiles[idx];
  const merged = { ...cur };
  if (typeof patch.name === "string" && patch.name.trim()) merged.name = patch.name.trim().slice(0, 24);
  if (typeof patch.handle === "string") merged.handle = cleanHandle(patch.handle);
  if (typeof patch.bio === "string") merged.bio = patch.bio.trim().slice(0, 160);
  if (typeof patch.pronouns === "string") merged.pronouns = patch.pronouns.trim().slice(0, 24);
  if (PROFILE_COLORS.includes(patch.color)) merged.color = patch.color;
  if (typeof patch.avatar === "string") merged.avatar = cleanAvatar(patch.avatar);
  if (BANNER_IDS.has(patch.banner)) merged.banner = patch.banner;
  if (typeof patch.bannerImage === "string") merged.bannerImage = cleanBannerImage(patch.bannerImage);
  if (typeof patch.mood === "string") merged.mood = patch.mood.trim().slice(0, 40);
  if (Array.isArray(patch.genres)) merged.genres = cleanGenres(patch.genres);
  if ("goalPages" in patch) merged.goalPages = cleanNum(patch.goalPages, 5, 300);
  if ("yearGoal" in patch) merged.yearGoal = cleanNum(patch.yearGoal, 1, 500);
  if (typeof patch.quickNote === "string") merged.quickNote = patch.quickNote.trim().slice(0, 120);
  if (typeof patch.kids === "boolean" && id !== "main") merged.kids = patch.kids;
  if (typeof patch.hideMature === "boolean") merged.hideMature = patch.hideMature;
  if (typeof patch.maxRating === "string" && RATING_IDS.has(patch.maxRating)) merged.maxRating = patch.maxRating;
  if (typeof patch.pin === "string") merged.pin = patch.pin === "" || /^\d{4,8}$/.test(patch.pin) ? patch.pin : cur.pin;
  if (typeof patch.lockOnEnter === "boolean") merged.lockOnEnter = patch.lockOnEnter;
  if (Number.isFinite(Number(patch.lastActiveAt))) merged.lastActiveAt = Number(patch.lastActiveAt);
  profiles[idx] = normalizeProfile(merged, idx);
  write(LIST_KEY, profiles);
}

export function touchProfile(id = currentId()) {
  const profiles = getProfiles();
  const p = profiles.find((entry) => entry.id === id);
  if (!p) return;
  const now = Date.now();
  if (now - (p.lastActiveAt || 0) < 30000) return;
  p.lastActiveAt = now;
  if (!p.createdAt) p.createdAt = now;
  write(LIST_KEY, profiles);
}

export function duplicateProfile(id, newName) {
  const src = getProfiles().find((p) => p.id === id);
  if (!src) return null;
  const name = (typeof newName === "string" && newName.trim() ? newName.trim() : `${src.name} copy`).slice(0, 24);
  return createProfile({
    name,
    handle: "",
    bio: src.bio,
    pronouns: src.pronouns,
    color: src.color,
    avatar: src.avatar,
    banner: src.banner,
    bannerImage: src.bannerImage || "",
    mood: src.mood,
    genres: [...(src.genres || [])],
    goalPages: src.goalPages,
    yearGoal: src.yearGoal,
    quickNote: src.quickNote,
    kids: src.kids,
    hideMature: src.hideMature,
    maxRating: src.maxRating,
    pin: "",
    lockOnEnter: false,
  });
}

export function reorderProfiles(orderedIds = []) {
  const list = getProfiles();
  const byId = new Map(list.map((p) => [p.id, p]));
  const next = [];
  for (const id of orderedIds) {
    if (byId.has(id)) {
      next.push(byId.get(id));
      byId.delete(id);
    }
  }
  for (const rest of byId.values()) next.push(rest);
  write(LIST_KEY, next);
  return next;
}

export function moveProfile(id, delta) {
  const list = getProfiles();
  const idx = list.findIndex((p) => p.id === id);
  if (idx === -1) return list;
  const target = idx + delta;
  if (target < 0 || target >= list.length) return list;
  const ids = list.map((p) => p.id);
  [ids[idx], ids[target]] = [ids[target], ids[idx]];
  return reorderProfiles(ids);
}

export function verifyPin(profile, input) {
  if (!profile?.pin) return true;
  return String(input || "").trim() === String(profile.pin);
}

export function exportProfileCard(id = currentId()) {
  const p = getProfiles().find((entry) => entry.id === id);
  if (!p) return null;
  return {
    kitsuneProfileCard: 1,
    exportedAt: new Date().toISOString(),
    profile: {
      name: p.name,
      handle: p.handle,
      bio: p.bio,
      pronouns: p.pronouns,
      color: p.color,
      avatar: p.avatar,
      banner: p.banner,
      bannerImage: p.bannerImage || "",
      mood: p.mood,
      genres: p.genres,
      goalPages: p.goalPages,
      yearGoal: p.yearGoal,
      quickNote: p.quickNote,
      kids: p.kids,
      hideMature: p.hideMature,
      maxRating: p.maxRating,
    },
  };
}

export function importProfileCard(raw) {
  let obj = raw;
  if (typeof raw === "string") obj = JSON.parse(raw);
  const data = obj?.kitsuneProfileCard && obj.profile && typeof obj.profile === "object" ? obj.profile : obj;
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid profile card format.");
  return createProfile({
    name: typeof data.name === "string" && data.name.trim() ? data.name : "Imported Reader",
    handle: data.handle || "",
    bio: data.bio || "",
    pronouns: data.pronouns || "",
    color: data.color,
    avatar: data.avatar || "",
    banner: data.banner,
    bannerImage: data.bannerImage || "",
    mood: data.mood || "",
    genres: Array.isArray(data.genres) ? data.genres : [],
    goalPages: data.goalPages || 0,
    yearGoal: data.yearGoal || 0,
    quickNote: data.quickNote || "",
    kids: !!data.kids,
    hideMature: !!data.hideMature,
    maxRating: data.maxRating,
    pin: "",
    lockOnEnter: false,
  });
}

function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function computeStreak(days) {
  if (!days || typeof days !== "object") return 0;
  let count = 0;
  const cursor = new Date();
  for (let i = 0; i < 365; i++) {
    const k = dayKey(cursor);
    const pages = Number(days[k]?.pages || 0);
    if (pages > 0) count++;
    else if (i > 0) break;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

// Safely peek summary stats from any profile's IndexedDB without creating empty databases.
export async function getProfileStats(id = currentId()) {
  const empty = { items: 0, finished: 0, reading: 0, pages: 0, totalSecs: 0, streak: 0, bookmarks: 0 };
  if (typeof indexedDB === "undefined") return empty;
  const targetDb = dbName(id);
  try {
    if (typeof indexedDB.databases === "function") {
      const dbs = await indexedDB.databases();
      if (!dbs.some((d) => d.name === targetDb)) return empty;
    } else if (id !== currentId() && id !== "main") {
      return empty;
    }
  } catch {
    if (id !== currentId() && id !== "main") return empty;
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (val) => { if (!settled) { settled = true; resolve(val); } };
    const timer = setTimeout(() => finish(empty), 1500);
    let req;
    try {
      req = indexedDB.open(targetDb);
    } catch {
      clearTimeout(timer);
      return finish(empty);
    }
    req.onerror = () => { clearTimeout(timer); finish(empty); };
    req.onblocked = () => { clearTimeout(timer); finish(empty); };
    req.onsuccess = () => {
      const conn = req.result;
      try {
        const names = [...conn.objectStoreNames];
        if (!names.includes("items") && !names.includes("kv")) {
          conn.close();
          clearTimeout(timer);
          return finish(empty);
        }
        const stores = names.filter((n) => n === "items" || n === "kv");
        const tx = conn.transaction(stores, "readonly");
        const out = { ...empty };
        if (stores.includes("items")) {
          const c = tx.objectStore("items").count();
          c.onsuccess = () => { out.items = Number(c.result || 0); };
        }
        if (stores.includes("kv")) {
          const kv = tx.objectStore("kv");
          const sReq = kv.get("stats");
          sReq.onsuccess = () => {
            const days = sReq.result?.v?.days || {};
            out.streak = computeStreak(days);
            for (const row of Object.values(days)) {
              out.pages += Number(row?.pages || 0);
              out.totalSecs += Number(row?.secs || 0);
            }
          };
          const pReq = kv.get("progress");
          pReq.onsuccess = () => {
            const prog = pReq.result?.v || {};
            if (prog && typeof prog === "object") {
              for (const entry of Object.values(prog)) {
                if (!entry || typeof entry !== "object") continue;
                const pct = Number(entry.pct ?? (entry.total ? entry.page / entry.total : 0));
                if (entry.done || pct >= 0.98) out.finished++;
                else if (pct > 0 || Number(entry.page || 0) > 0) out.reading++;
              }
            }
          };
          const bReq = kv.get("bookmarks");
          bReq.onsuccess = () => {
            const bm = bReq.result?.v;
            if (Array.isArray(bm)) out.bookmarks = bm.length;
            else if (bm && typeof bm === "object") {
              out.bookmarks = Object.values(bm).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);
            }
          };
        }
        tx.oncomplete = () => { conn.close(); clearTimeout(timer); finish(out); };
        tx.onerror = () => { conn.close(); clearTimeout(timer); finish(out); };
      } catch {
        try { conn.close(); } catch {}
        clearTimeout(timer);
        finish(empty);
      }
    };
  });
}

export function switchProfile(id) {
  if (!getProfiles().some((profile) => profile.id === id)) return;
  touchProfile(id);
  write(CUR_KEY, id);
  location.hash = "home";
  location.reload();
}

export async function deleteProfile(id, onBlocked) {
  if (id === "main") throw new Error("The first profile can't be deleted.");
  if (!getProfiles().some((profile) => profile.id === id)) return;
  await new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(`kitsune2-${id}`);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error("Could not delete this profile's data."));
    request.onblocked = () => onBlocked?.();
  });
  write(LIST_KEY, getProfiles().filter((profile) => profile.id !== id));
  try { Object.keys(localStorage).filter((key) => key.startsWith(`kitsune.${id}.`)).forEach((key) => localStorage.removeItem(key)); } catch {}
  if (currentId() === id) switchProfile("main");
}
