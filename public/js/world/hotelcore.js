// Moonwake Grand rules: a small hotel that keeps running on real time. No page code here.
export const ROOM_TYPES = [["bunk", "Bunk Room", 120, 8, "🛏️"], ["sea", "Sea View", 320, 18, "🌊"], ["garden", "Garden Suite", 700, 34, "🌿"], ["spa", "Spa Suite", 1500, 46, "🧖"], ["moon", "Moon Penthouse", 3600, 70, "🌕"]];
export const STAFF = { porter: ["Porter", "Guests arrive sooner"], cleaner: ["Housekeeper", "Cleans empty rooms for you"], chef: ["Chef", "+12% pay on every stay"], concierge: ["Concierge", "Checks guests in for you, even while you're away"] };
export const STAFF_COST = [250, 700, 1800], STAY = 600, WAIT = 300, MAX_QUEUE = 4, MAX_ROOMS = 12, AWAY_CAP = 3 * 3600;
export const slotCost = (n) => Math.round(140 * Math.pow(n - 2, 1.6));
const roomT = (id) => ROOM_TYPES.find((x) => x[0] === id), NAMES = ["Mr. Pebble", "Aunt Coral", "The Finch Family", "Dr. Marlow", "Nell & Otis", "Captain Sorrel", "Madame Brine", "Young Tobias", "The Hartley Twins", "Old Juniper", "Ms. Quill", "Professor Wick"];
export function ensureHotel(b, now = Date.now()) {
  const record = (v) => v && typeof v === "object" && !Array.isArray(v);
  const count = (v, fallback = 0, max = Number.MAX_SAFE_INTEGER) => Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : fallback;
  const h = b.hotel = record(b.hotel) ? b.hotel : {};
  h.rooms = Array.isArray(h.rooms) ? h.rooms.filter((r) => record(r) && roomT(r.t)).slice(0, MAX_ROOMS).map((r) => ({
    t: r.t,
    until: Number.isFinite(r.until) ? Math.max(0, r.until) : 0,
    dirty: Number.isFinite(r.dirty) ? Math.max(0, r.dirty) : 0,
    guest: typeof r.guest === "string" ? r.guest : "",
    pay: count(r.pay),
  })) : [];
  h.slots = Math.max(3, h.rooms.length, count(h.slots, 3, MAX_ROOMS));
  h.staff = record(h.staff) ? h.staff : {};
  for (const key of Object.keys(STAFF)) h.staff[key] = count(h.staff[key], 0, 3);
  let nextGuestId = Math.max(1, count(h.uid, 1));
  const guestIds = new Set();
  const savedQueue = Array.isArray(h.queue) ? h.queue.filter((g) => record(g) && ROOM_TYPES.some((r) => r[0] === g.want) && (typeof g.id === "number" || typeof g.id === "string") && Number.isFinite(g.at)).slice(0, MAX_QUEUE) : [];
  h.queue = savedQueue.map((g) => {
    let id = Number(g.id);
    if (!Number.isSafeInteger(id) || id < 1 || guestIds.has(id)) {
      while (guestIds.has(nextGuestId)) nextGuestId++;
      id = nextGuestId++;
    }
    guestIds.add(id);
    nextGuestId = Math.max(nextGuestId, id + 1);
    return { id, name: typeof g.name === "string" ? g.name : "A guest", want: g.want, at: Math.max(0, g.at) };
  });
  h.bank = count(h.bank);
  h.served = count(h.served);
  h.rating = Number.isFinite(h.rating) ? Math.max(1, Math.min(5, h.rating)) : 3;
  h.last = Number.isFinite(h.last) ? Math.max(0, Math.min(now, h.last)) : now;
  h.next = Number.isFinite(h.next) ? Math.max(now, h.next) : now + 20000;
  h.uid = nextGuestId;
  return h;
}
const gap = (h) => (150 - (h.staff.porter || 0) * 30) * 1000;
export function payFor(h, r, match) { const d = roomT(r.t); return Math.round(d[3] * (1 + (h.staff.chef || 0) * .12) * (match ? 1.2 : .7) * (.7 + h.rating * .12)); }
export function assign(h, gid, ri, now = Date.now()) { const g = h.queue.find((x) => x.id === gid), r = h.rooms[ri]; if (!g || !r || r.until || r.dirty) return false; const match = g.want === r.t; r.pay = payFor(h, r, match); r.until = now + STAY * 1000; r.guest = g.name; h.queue = h.queue.filter((x) => x !== g); h.rating = Math.max(1, Math.min(5, h.rating + (match ? .06 : -.08))); return true; }
export function clean(h, ri) { const r = h.rooms[ri]; if (!r?.dirty) return false; r.dirty = 0; return true; }
function autoCheckIn(h, t) { const lv = h.staff.concierge || 0; if (!lv) return; for (const g of [...h.queue]) { let i = h.rooms.findIndex((r) => r.t === g.want && !r.until && !r.dirty); if (i < 0 && lv >= 2) i = h.rooms.findIndex((r) => !r.until && !r.dirty); if (i >= 0) assign(h, g.id, i, t); } }
// Catches the hotel up to now, including time spent away (capped).
export function tick(h, now = Date.now(), rnd = Math.random) { let t = Math.max(h.last, now - AWAY_CAP * 1000); if (now <= h.last) return h; const away = now - h.last > 60000; h.next = Math.max(h.next, t - gap(h)); const owned = [...new Set(h.rooms.map((r) => r.t))]; while (t < now) { t = Math.min(now, t + 15000); if (h.next <= t) { h.next = t + gap(h) * (.8 + rnd() * .4); if (h.queue.length < MAX_QUEUE) { const pool = owned.length && rnd() < .75 ? owned : ROOM_TYPES.slice(0, Math.max(2, owned.length + 1)).map((x) => x[0]), want = pool[Math.floor(rnd() * pool.length)]; h.queue.push({ id: h.uid++, name: NAMES[Math.floor(rnd() * NAMES.length)], want, at: t }); } } const before = h.queue.length; h.queue = h.queue.filter((g) => t - g.at < WAIT * 1000); if (h.queue.length < before && !away) h.rating = Math.max(1, h.rating - .12 * (before - h.queue.length)); for (const r of h.rooms) { if (r.until && t >= r.until) { h.bank += Math.round((r.pay || 0) * (away ? .5 : 1)); h.served++; r.until = 0; r.guest = ""; r.dirty = t; } const lv = h.staff.cleaner || 0; if (r.dirty && lv && t >= r.dirty + (120 - lv * 30) * 1000) r.dirty = 0; } autoCheckIn(h, t); } h.last = now; return h; }
export const buildRoom = (h, id) => { if (h.rooms.length >= h.slots) return false; h.rooms.push({ t: id, until: 0, dirty: 0, guest: "" }); return true; };
export const upgradeRoom = (h, i) => { const r = h.rooms[i], n = ROOM_TYPES.findIndex((x) => x[0] === r?.t); if (!r || n < 0 || n >= ROOM_TYPES.length - 1 || r.until) return null; const cost = ROOM_TYPES[n + 1][2] - Math.floor(ROOM_TYPES[n][2] * .5); return { cost, to: ROOM_TYPES[n + 1][0] }; };
export const stars = (h) => Math.round(h.rating * 2) / 2;
export const RIBBONS = [["Bronze Ribbon", 4, 60], ["Silver Ribbon", 6, 120], ["Gold Ribbon", 8, 250], ["Star Ribbon", 10, 500], ["Moonwake Cup", 13, 1000]];
