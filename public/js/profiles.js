// Profiles: several people sharing one device, each with their own library,
// progress, notes and settings. The first profile ("main") uses the original
// storage names, so nothing moves for existing users.

const LIST_KEY = "kitsune.profiles", CUR_KEY = "kitsune.profile";
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export const PROFILE_COLORS = ["#c9661a", "#c2456f", "#3e55c2", "#4f7a28", "#7a4cc2", "#0f8b8d"];

const DEFAULT_PROFILE = { id: "main", name: "Me", color: PROFILE_COLORS[0], kids: false };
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
    profiles.push({
      ...profile,
      id,
      name: profile.name.trim().slice(0, 24),
      color: PROFILE_COLORS.includes(profile.color) ? profile.color : PROFILE_COLORS[profiles.length % PROFILE_COLORS.length],
      kids: id === "main" ? false : !!profile.kids,
      pin: id !== "main" && typeof profile.pin === "string" && /^\d{4,8}$/.test(profile.pin) ? profile.pin : "",
    });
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

// Storage names for the active profile.
export const dbName = () => (currentId() === "main" ? "kitsune2" : `kitsune2-${currentId()}`);
export const lsPrefix = () => (currentId() === "main" ? "kitsune." : `kitsune.${currentId()}.`);

export function createProfile({ name = "", kids = false, color } = {}) {
  const list = getProfiles();
  const cleanName = typeof name === "string" ? name.trim().slice(0, 24) : "";
  const cleanColor = PROFILE_COLORS.includes(color) ? color : PROFILE_COLORS[list.length % PROFILE_COLORS.length];
  const used = new Set(list.map((profile) => profile.id));
  let id;
  do {
    id = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  } while (used.has(id));
  list.push({ id, name: cleanName || "Reader", kids: !!kids, color: cleanColor });
  write(LIST_KEY, list);
  return id;
}
export function updateProfile(id, patch = {}) {
  const profiles = getProfiles();
  const profile = profiles.find((entry) => entry.id === id);
  if (!profile || !patch || typeof patch !== "object" || Array.isArray(patch)) return;
  if (typeof patch.name === "string" && patch.name.trim()) profile.name = patch.name.trim().slice(0, 24);
  if (typeof patch.kids === "boolean") profile.kids = patch.kids;
  if (PROFILE_COLORS.includes(patch.color)) profile.color = patch.color;
  if (typeof patch.pin === "string") profile.pin = patch.pin === "" || /^\d{4,8}$/.test(patch.pin) ? patch.pin : profile.pin;
  write(LIST_KEY, profiles);
}
export function switchProfile(id) {
  if (!getProfiles().some((profile) => profile.id === id)) return;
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
