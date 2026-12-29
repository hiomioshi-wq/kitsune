import { settings } from "../store.js";
import { CRATES, FRUIT, RARITY, RAR_C, SPECIES, STAGES, activePet, addPet, petLevel, petMult, rollCrate, specie, stageOf } from "./baycore.js";

// Unified Bay activities (merged from 12 bay/hotel modules)
import { hashStr as hash, rngFor } from "../util.js";

// --- Merged from hotelcore.js ---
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

// --- Merged from baycoast.js ---
// Moonwake Bay Coastal Features: Tide-Glass Watch (tide forecast & message bottles) and Driftwood Regatta (critter sailboat racing).

const TIDES = [
  { id: "calm", name: "Calm Tide", icon: "🌊", bonus: "+15% arcade tickets from beach shells", color: "#58b8d8" },
  { id: "ebb", name: "Silver Ebb", icon: "🐚", bonus: "+25% buried treasure find radius", color: "#9fd8e8" },
  { id: "surge", name: "Moonlit Surge", icon: "🌙", bonus: "+1 critter XP from care, +4 from races", color: "#7f88e8" },
  { id: "sunburst", name: "Sunburst High", icon: "☀️", bonus: "25% chance for an extra fruit or crop", color: "#ffd25a" },
  { id: "starlight", name: "Starlight Drift", icon: "✨", bonus: "35% chance for a rare bottle return", color: "#c583ff" },
];

export function currentTide(now = Date.now()) {
  const idx = Math.floor(now / 180000) % TIDES.length;
  return TIDES[idx];
}

function ensureCoast(b) {
  const coast = b.coast && typeof b.coast === "object" && !Array.isArray(b.coast) ? b.coast : (b.coast = {});
  for (const key of ["bottles", "charms", "wins"]) coast[key] = Number.isFinite(coast[key]) ? Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Math.floor(coast[key]))) : 0;
  coast.lastBottle = Number.isFinite(coast.lastBottle) ? Math.max(0, Math.min(Date.now() + 45000, coast.lastBottle)) : 0;
  return coast;
}

export function tidewatchPage(c) {
  const { b, page, say, ping, save, pay, checkGoals, esc } = c;
  ensureCoast(b);
  const t = currentTide();
  const nextMin = Math.ceil((180000 - (Date.now() % 180000)) / 60000);
  const cdLeft = Math.max(0, Math.ceil((b.coast.lastBottle + 45000 - Date.now()) / 1000));

  page("Tide-Glass Watch", `
    <div class="by-homebar" style="border-left:4px solid ${t.color};padding-left:10px">
      <span><strong>${t.icon} ${esc(t.name)}</strong><br><small class="muted">${esc(t.bonus)} · Shifts in ${nextMin} min</small></span>
      <span><strong>${b.coast.charms || 0}</strong><br><small class="muted">Tide Charms</small></span>
    </div>
    <p class="muted" style="margin-top:10px">Toss a corked bottle into Moonwake Bay's current. Something always washes back.</p>
    <div class="by-list">
      <div>
        <i>🍾</i>
        <span><strong>Launch a Tide-Bottle</strong><small>Costs 15 shells · ${cdLeft ? `Ready in ${cdLeft}s` : "Current is clear!"}</small></span>
        <button class="btn btn-accent" type="button" id="tw-toss" ${b.shells >= 15 && !cdLeft ? "" : "disabled"}>Launch (15 shells)</button>
      </div>
      <div>
        <i>🔮</i>
        <span><strong>Trade Tide Charms</strong><small>Turn 3 Tide Charms into 120 shells</small></span>
        <button class="btn" type="button" id="tw-trade" ${(b.coast.charms || 0) >= 3 ? "" : "disabled"}>Trade 3</button>
      </div>
    </div>
    <h3>Five-Tide Almanac</h3>
    <div class="by-list">${TIDES.map((x) => `<div class="${x.id === t.id ? "ok" : ""}"><i>${x.icon}</i><span><strong>${esc(x.name)}</strong><small>${esc(x.bonus)}</small></span></div>`).join("")}</div>
  `, (e) => {
    e.querySelector("#tw-toss").onclick = () => {
      if (b.shells < 15 || Date.now() < b.coast.lastBottle + 45000) return;
      b.shells -= 15;
      b.coast.lastBottle = Date.now();
      b.coast.bottles = (b.coast.bottles || 0) + 1;
      b.t.bottles = (b.t.bottles || 0) + 1;
      const roll = Math.random();
      let msg = "";
      if (roll < 0.35) {
        const got = pay(b, 30 + Math.floor(Math.random() * 35));
        msg = `A barnacled coin pouch washed back! +${got} shells.`;
      } else if (roll < (currentTide().id === "starlight" ? 0.65 : 0.68)) {
        b.coast.charms = (b.coast.charms || 0) + 1;
        msg = "A sea-glass Tide Charm washed ashore! (+1 Tide Charm)";
      } else if (roll < (currentTide().id === "starlight" ? 0.65 : 0.9)) {
        const f = ["mango", "peach", "coconut"][Math.floor(Math.random() * 3)];
        b.fruit[f] = (b.fruit[f] || 0) + 2;
        msg = `A floating crate of ${f}s bumped the pier! (+2 ${f})`;
      } else {
        const got = pay(b, 95);
        b.coast.charms = (b.coast.charms || 0) + 1;
        msg = `Starlight Drift! A silver compass bottle returned with +${got} shells and +1 Tide Charm!`;
      }
      save(); ping("done"); checkGoals(); say(msg); tidewatchPage(c);
    };
    e.querySelector("#tw-trade").onclick = () => {
      if ((b.coast.charms || 0) < 3) return;
      b.coast.charms -= 3;
      const got = pay(b, 120);
      save(); ping("done"); say(`Traded 3 Tide Charms for +${got} shells!`); tidewatchPage(c);
    };
  });
}

export function regattaPage(c) {
  const { b, page, say, ping, save, pay, checkGoals, esc } = c;
  ensureCoast(b);
  const pet = activePet(b);
  const petName = pet ? (pet.name || specie(pet.sp)?.name || "Your critter") : "Your skiff";

  let dist = 0, rival = 0, wind = 50, timer = 0, active = false;
  const render = (e, status = "Catch the green wind gusts to surge ahead of the Harbour Gull!") => {
    e.innerHTML = `
      <p class="muted">Skipper: <strong>${esc(petName)}</strong> · Regatta Wins: <strong>${b.coast.wins || 0}</strong></p>
      <div class="by-list">
        <div><i>⛵</i><span><strong>${esc(petName)}</strong><small>${Math.round(dist)}%</small></span><progress value="${dist}" max="100" style="width:120px"></progress></div>
        <div><i>🕊️</i><span><strong>Harbour Gull</strong><small>${Math.round(rival)}%</small></span><progress value="${rival}" max="100" style="width:120px"></progress></div>
      </div>
      <div style="margin:12px 0">
        <small class="muted">Wind Gauge (sweet spot: 35–65)</small>
        <div style="height:14px;background:#1e2636;border-radius:7px;position:relative;overflow:hidden;margin-top:4px">
          <div style="position:absolute;left:35%;width:30%;top:0;bottom:0;background:rgba(92,240,192,.35)"></div>
          <div style="position:absolute;left:${wind}%;top:0;bottom:0;width:6px;background:#ffd84d;transform:translateX(-50%)"></div>
        </div>
      </div>
      <p>${esc(status)}</p>
      <div style="display:flex;gap:8px">
        ${active
          ? `<button class="btn btn-accent" type="button" id="rg-trim">Trim Sail! (Catch Gust)</button>`
          : `<button class="btn btn-accent" type="button" id="rg-start">Start Regatta Race</button>`}
      </div>
    `;
    const startBtn = e.querySelector("#rg-start");
    if (startBtn) startBtn.onclick = () => start(e);
    const trimBtn = e.querySelector("#rg-trim");
    if (trimBtn) trimBtn.onclick = () => {
      if (!active) return;
      if (wind >= 35 && wind <= 65) {
        dist = Math.min(100, dist + 14 + Math.random() * 6);
        ping("choice");
      } else {
        dist = Math.min(100, dist + 4);
        ping("blip");
      }
    };
  };

  function start(e) {
    dist = 0; rival = 0; wind = 50; active = true;
    clearInterval(timer);
    let t = 0;
    timer = setInterval(() => {
      t += 0.1;
      wind = 50 + Math.sin(t * 3.1) * 42;
      rival = Math.min(100, rival + 0.95 + Math.random() * 0.45);
      dist = Math.min(100, dist + 0.35);
      if (dist >= 100 || rival >= 100) {
        clearInterval(timer); timer = 0; active = false;
        const won = dist >= rival;
        if (won) {
          b.coast.wins = (b.coast.wins || 0) + 1;
          b.t.regattaWon = (b.t.regattaWon || 0) + 1;
          const got = pay(b, 55 + Math.min(45, (b.coast.wins || 0) * 5));
          if (pet) pet.xp = (pet.xp || 0) + 18 + (currentTide().id === "surge" ? 4 : 0);
          save(); ping("done"); checkGoals();
          render(e, `Victory! ${petName} crossed the Moonwake buoy first! +${got} shells${pet ? " & +18 XP" : ""}.`);
        } else {
          const got = pay(b, 12);
          save(); ping("close");
          render(e, `Harbour Gull edged ahead at the buoy. +${got} shells for racing!`);
        }
        return;
      }
      render(e);
    }, 100);
  }

  page("Driftwood Regatta", `<div id="rg-root"></div>`, (e) => {
    const root = e.querySelector("#rg-root");
    render(root);
    return () => clearInterval(timer);
  });
}

// --- Merged from bayfish.js ---
// Pier fishing: cast off the Moonwake pier, wait for a bite, strike in time.
export const FISHDEX = [["sardine", "Glitter Sardine", 0, 12, "🐟"], ["minnow", "Moon Minnow", 0, 16, "🐠"], ["goby", "Dune Goby", 0, 20, "🐡"], ["sprat", "Sunset Sprat", 1, 34, "🐟"], ["snapper", "Reef Snapper", 1, 42, "🐠"], ["mackerel", "Tide Mackerel", 1, 48, "🐟"], ["puffer", "Balloon Puffer", 1, 55, "🐡"], ["ray", "Velvet Ray", 2, 90, "🦈"], ["tuna", "Moonwake Tuna", 2, 110, "🐟"], ["eel", "Lantern Eel", 2, 130, "🐍"], ["marlin", "Storm Marlin", 3, 240, "🗡️"], ["jellyfin", "Comet Jellyfin", 3, 290, "🪼"], ["whalepup", "Whale Pup", 3, 340, "🐳"], ["krillzilla", "Krillzilla", 4, 900, "🦐"], ["pearlfin", "Pearlfin Queen", 4, 1200, "👑"]];
const JUNK = ["Old Boot", "Seaweed Knot", "Message in a Bottle", "Someone's Sandal", "A Very Confident Rock"];
export function rollFish(luck = 0, r = Math.random) { const w = [62, 26, 9, 3 - luck * .3, 1.4 + luck * .55].map((x) => Math.max(.4, x)); let q = r() * w.reduce((a, b) => a + b, 0), tier = 0; for (let i = 0; i < 5; i++) { q -= w[i]; if (q < 0) { tier = i; break; } } const l = FISHDEX.filter((f) => f[2] === tier); return l[Math.floor(r() * l.length)] || FISHDEX[0]; }
export function fishPage(ctx) { const { b, page, esc, say, ping, save, checkGoals } = ctx; const dex = (b.fish ||= {}), today = new Date().toDateString(); const p = b.pets.find((q) => q.id === b.active), luck = p ? stageOf(p) : 0; let phase = "idle", wait = 0, strike = 0, cur = null, timer = 0, strikeTimer = 0; page("Off the pier", `<p class="muted">The tide talks to patient fishers. ${Object.keys(dex).length}/${FISHDEX.length} in your fish book. A grown critter on your line brings luck.${p ? ` Luck +${luck}.` : ""}</p><div class="by-jobtop"><strong id="fs-st">Cast a line</strong><strong id="fs-n"></strong></div><div class="fs-sea" id="fs-sea"><div class="fs-bob" id="fs-bob" hidden>🎣</div><div class="fs-fish" id="fs-fish" hidden></div></div><div class="by-flav"><button type="button" class="btn btn-accent" id="fs-cast">Cast</button><button type="button" class="btn" id="fs-strike" hidden>Strike!</button></div><h3>Fish book</h3><div class="by-list">${FISHDEX.map((f) => `<div class="${dex[f[0]] ? "" : "dim"}"><i>${f[4]}</i><span><strong>${dex[f[0]] ? esc(f[1]) : "???"}</strong><small>${["Common", "Uncommon", "Rare", "Epic", "Legendary"][f[2]]} · ${f[3]} shells</small></span><em>${dex[f[0]] || 0} caught</em></div>`).join("")}</div>`, (e) => { const st = e.querySelector("#fs-st"), bob = e.querySelector("#fs-bob"), fsfish = e.querySelector("#fs-fish"), castB = e.querySelector("#fs-cast"), hitB = e.querySelector("#fs-strike"); const clear = () => { if (timer) { clearInterval(timer); timer = 0; } }; const reset = () => { phase = "idle"; hitB.hidden = true; fsfish.hidden = true; bob.hidden = true; castB.disabled = false; }; castB.onclick = () => { if (phase !== "idle") return; phase = "wait"; castB.disabled = true; bob.hidden = false; st.textContent = "Waiting for a nibble…"; const r = rngFor(`${today}:${b.t.casts || 0}:${Date.now() % 1000}`); wait = 2.2 + r() * 4.5; cur = rollFish(luck, Math.random); clear(); timer = setInterval(() => { wait -= .1; bob.style.transform = `translateY(${wait < .6 ? 8 : Math.sin(Date.now() / 300) * 3}px)`; if (wait <= 0) { clear(); phase = "strike"; strike = 1.4; hitB.hidden = false; st.textContent = "STRIKE! Tap fast!"; ping("open"); fsfish.hidden = false; fsfish.textContent = cur[4]; } }, 100); }; hitB.onclick = () => { if (phase !== "strike") return; clear(); b.t.casts = (b.t.casts || 0) + 1; b.day.fish = (b.day.fish || 0) + 1; if (p) p.xp = (p.xp || 0) + 4; dex[cur[0]] = (dex[cur[0]] || 0) + 1; b.t.fish = (b.t.fish || 0) + 1; if (cur[2] >= 4) b.t.fishLegend = (b.t.fishLegend || 0) + 1; const got = Math.round(cur[3] * (1 + Math.random() * .15)); b.shells += got; b.t.earned = (b.t.earned || 0) + got; save(); ping("done"); checkGoals(); say(`${cur[1]}: +${got} shells${cur[2] >= 3 ? " — what a catch!" : ""}`); fishPage(ctx); }; strikeTimer = setInterval(() => { if (phase !== "strike") return; strike -= .1; if (strike > 0) return; b.t.casts = (b.t.casts || 0) + 1; reset(); save(); ping("close"); st.textContent = `It got away… you reeled in ${JUNK[Math.floor(Math.random() * JUNK.length)]}.`; }, 100); return () => { clear(); if (strikeTimer) { clearInterval(strikeTimer); strikeTimer = 0; } }; }); }

// --- Merged from bayparade.js ---
// Pet Parade: a daily marching show on the boardwalk stage. Style counts, rhythm wins.
const PARADE_MOVES = [["left", "◀"], ["right", "▶"], ["up", "▲"], ["down", "▼"]];
export function ensureParade(b) {
  const record = (v) => v && typeof v === "object" && !Array.isArray(v);
  const d = new Date().toDateString();
  if (!record(b.parade) || b.parade.d !== d) b.parade = { d, done: 0, best: 0 };
  else {
    b.parade.done = Number.isFinite(b.parade.done) ? Math.max(0, Math.min(3, Math.floor(b.parade.done))) : 0;
    b.parade.best = Number.isFinite(b.parade.best) ? Math.max(0, Math.min(1000, Math.floor(b.parade.best))) : 0;
  }
  return b.parade;
}
export function styleScore(p) { if (!p) return 0; let s = stageOf(p) * 3 + (p.moon ? 8 : 0) + (p.eclipse ? 14 : 0); if (p.wear) s += ["crown", "halo", "cape", "wings"].includes(p.wear) ? 6 : 3; return s; }
export function paradePage(ctx) { const { b, page, esc, petUrl, say, ping, save, checkGoals } = ctx, par = ensureParade(b); if (par.done >= 3) return page("Parade Stage", `<p class="by-big">The band is packing up</p><p class="muted">The parade marches three times a day — you joined every one. Come back tomorrow for new music.</p>`); const p = b.pets.find((q) => q.id === b.active); if (!p) return page("Parade Stage", `<p class="by-big">Bring a critter first</p><p class="muted">The stage master won't let a human march alone.</p>`); const r = rngFor(`${par.d}:${par.done}`); const seq = Array.from({ length: 14 }, () => PARADE_MOVES[Math.floor(r() * 4)]), crowd = Array.from({ length: 5 }, (_, i) => SPECIES[Math.floor(r() * SPECIES.length)].id); const style = styleScore(p); let i = 0, hits = 0, misses = 0, t = 3.2, timer = 0, alive = true; page("Pet Parade", `<p class="muted">Follow the band leader's moves. Miss three and the tuba player wins. Style bonus today: +${style}.</p><div class="by-jobtop"><strong id="pp-n"></strong><strong id="pp-t"></strong></div><div class="pp-stage" id="pp-stage"><div class="pp-band">${crowd.map((sp) => `<img src="${petUrl(sp)}" alt="" style="width:34px">`).join("")}</div><div class="pp-move" id="pp-move"></div><div class="pp-pet"><img src="${petUrl(p.sp, p.moon)}" alt="" style="width:56px"></div></div><div class="pp-keys">${PARADE_MOVES.map((m) => `<button type="button" data-m="${m[0]}">${m[1]}</button>`).join("")}</div>`, (e) => { const mv = e.querySelector("#pp-move"), nt = e.querySelector("#pp-n"), tt = e.querySelector("#pp-t"); const paint = () => { mv.textContent = seq[i] ? seq[i][1] : "🎉"; mv.className = seq[i] ? "pp-move" : "pp-move win"; nt.textContent = `${hits} in step · ${misses} missed`; }; const step = (m) => { if (!seq[i]) return; if (m === seq[i][0]) { hits++; ping("choice"); } else { misses++; ping("close"); } i++; if (misses >= 3 || i >= seq.length) finish(); else paint(); }; const finish = () => { if (!alive) return; alive = false; clearInterval(timer); timer = 0; window.removeEventListener("keydown", key, true); const won = hits > 0 && misses < 3, stars = hits * 10 + style * 2, got = won ? Math.round((20 + hits * 6 + style) * (1 + par.done * .1)) : 0; if (won) { b.shells += got; b.t.earned = (b.t.earned || 0) + got; b.t.parades = (b.t.parades || 0) + 1; if (p) p.xp = (p.xp || 0) + 10; par.best = Math.max(par.best || 0, stars); par.done++; } else par.done++; save(); ping(won ? "done" : "close"); checkGoals(); page(won ? "Take a bow" : "Off beat", `<p class="by-big">${won ? `The crowd loved ${p.name || specie(p.sp).name}!` : "The tuba player wins today."}</p><p>${won ? `${hits}/14 moves in step, style +${style}. +${got} shells. Best today: ${par.best} stars.` : `${hits} in step. The band still clapped for you.`}</p>${par.done < 3 ? `<button class="btn btn-accent" type="button" id="pp-again">March again (${3 - par.done} left today)</button>` : ""}`, (q) => (q.querySelector("#pp-again")?.addEventListener("click", () => paradePage(ctx)))); }; const key = (v) => { const k = v.key.toLowerCase(); const m = { arrowleft: "left", arrowright: "right", arrowup: "up", arrowdown: "down", a: "left", d: "right", w: "up", s: "down" }[k]; if (m) { v.preventDefault(); step(m); } }; window.addEventListener("keydown", key, true); e.querySelectorAll("[data-m]").forEach((x) => (x.onclick = () => step(x.dataset.m))); paint(); timer = setInterval(() => { t -= .1; tt.textContent = `${Math.ceil(t)}s on stage`; if (t <= 0) finish(); }, 100); return () => { alive = false; clearInterval(timer); window.removeEventListener("keydown", key, true); }; }); }

// --- Merged from baygrove.js ---
// Playdate Grove: daily playdates with visiting critters. Friendship levels pay out gifts.
const LEVELS = [5, 15, 30, 50, 80], LVL_NAMES = ["Shy", "Chatty", "Besties", "Inseparable", "Soulmates"];
export function ensureGrove(b) {
  const record = (v) => v && typeof v === "object" && !Array.isArray(v);
  const d = new Date().toDateString();
  if (!record(b.grove) || b.grove.d !== d) b.grove = { d, done: {} };
  else if (!record(b.grove.done)) b.grove.done = {};
  for (const key of Object.keys(b.grove.done)) b.grove.done[key] = b.grove.done[key] ? 1 : 0;
  b.pals = record(b.pals) ? b.pals : {};
  for (const key of Object.keys(b.pals)) {
    if (!specie(key)) delete b.pals[key];
    else b.pals[key] = Number.isFinite(b.pals[key]) ? Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Math.floor(b.pals[key]))) : 0;
  }
  return b.grove;
}
export const palLevel = (n) => { let l = 0; for (const t of LEVELS) if (n >= t) l++; return l; };
export function grovePage(ctx, note = "") { const { b, page, esc, petUrl, say, ping, save, checkGoals, names } = ctx, grove = ensureGrove(b); const r = rngFor(grove.d); const hosts = [0, 1, 2, 3].map((n) => { const sp = SPECIES[Math.floor(r() * SPECIES.length)].id, who = Math.floor(r() * 1000); return { n, sp, who, done: grove.done[n] }; }); const pals = Object.entries(b.pals).sort((a, c) => c[1] - a[1]).slice(0, 6); page("Playdate Grove", `<p class="muted">Four critters visit the grove each day. Play peekaboo with them to grow friendship. Every friendship level pays a gift.</p>${note ? `<p class="by-new"><strong>${esc(note)}</strong></p>` : ""}<h3>Today's visitors</h3><div class="by-list">${hosts.map((h) => { const d = specie(h.sp), lv = palLevel(b.pals[h.sp] || 0); return `<div><img src="${petUrl(h.sp)}" alt=""><span><strong>${esc(names(h.who))}'s ${esc(d.name)}</strong><small>${RARITY[d.r]} · friendship ${lv ? `${LVL_NAMES[lv - 1]} (lv ${lv})` : "new"}</small></span>${h.done ? "<em>Played</em>" : `<button class="btn btn-accent" type="button" data-play="${h.n}" data-sp="${h.sp}">Playdate</button>`}</div>`; }).join("")}</div>${pals.length ? `<h3>Your friends</h3><div class="by-dex">${pals.map(([sp, n]) => { const d = specie(sp); return `<div title="${esc(d.name)} — ${LVL_NAMES[Math.min(4, palLevel(n))]}" style="--r:${["#b8c0c8", "#6fd38a", "#5ab0ff", "#c583ff", "#ffc84a"][d.r]}"><img src="${petUrl(sp)}" alt=""><small>${esc(d.name)} · ${palLevel(n)}</small></div>`; }).join("")}</div>` : ""}`, (e) => e.querySelectorAll("[data-play]").forEach((x) => (x.onclick = () => playGame(ctx, hosts[+x.dataset.play])))); }
function playGame(ctx, host) { const { b, page, esc, petUrl, say, ping, save, checkGoals } = ctx, grove = ensureGrove(b), d = specie(host.sp); let taps = 0, misses = 0, t = 20, timer = 0, spawn = 0, uid = 1, list = []; const need = 8, giftAt = palLevel((b.pals[host.sp] || 0) + need) > palLevel(b.pals[host.sp] || 0); page(`Peekaboo with ${d.name}`, `<p class="muted">Tap ${d.name} when it peeks out. Pop ${need} in 20 seconds. Three shy scurries and the playdate ends.</p><div class="by-jobtop"><strong id="gr-t"></strong><strong id="gr-n"></strong></div><div class="gr-bush" id="gr-bush"></div>`, (e) => { const bush = e.querySelector("#gr-bush"), paint = () => { e.querySelector("#gr-t").textContent = `${Math.ceil(t)}s`; e.querySelector("#gr-n").textContent = `${taps}/${need} · ${misses} shy`; }; bush.onpointerdown = (v) => { const p = v.target.closest("[data-u]"); if (!p) return; v.preventDefault(); const q = list.find((w) => w.u === +p.dataset.u); if (!q) return; list = list.filter((w) => w !== q); q.el.remove(); taps++; ping("choice"); paint(); if (taps >= need) finish(true); }; paint(); timer = setInterval(() => { if (!e.isConnected || e.closest("[hidden]")) { clearInterval(timer); timer = 0; return; } t -= .1; spawn -= .1; if (spawn <= 0) { spawn = Math.max(.55, 1.3 - taps * .07); const q = { u: uid++, life: Math.max(.9, 1.7 - taps * .06), max: 0 }; q.max = q.life; const el = document.createElement("button"); el.type = "button"; el.dataset.u = q.u; el.className = "gr-peek"; el.style.left = `${8 + Math.random() * 74}%`; el.style.top = `${12 + Math.random() * 66}%`; el.innerHTML = `<img src="${petUrl(host.sp)}" alt=""><u></u>`; el.setAttribute("aria-label", d.name); bush.appendChild(el); q.el = el; list.push(q); } for (const q of [...list]) { q.life -= .1; const u = q.el.querySelector("u"); if (u) u.style.width = `${Math.max(0, q.life / q.max * 100)}%`; if (q.life <= 0) { q.el.remove(); list = list.filter((w) => w !== q); misses++; ping("close"); paint(); if (misses >= 3) return finish(false); } } e.querySelector("#gr-t").textContent = `${Math.ceil(t)}s`; if (t <= 0) finish(taps >= need); }, 100); const finish = (won) => { clearInterval(timer); timer = 0; list.forEach((q) => q.el.remove()); list = []; grove.done[host.n] = 1; let note = won ? `${d.name} had the best day.` : `${d.name} got a bit shy. Still friends!`; if (won) { const was = palLevel(b.pals[host.sp] || 0); b.pals[host.sp] = (b.pals[host.sp] || 0) + taps; const lv = palLevel(b.pals[host.sp]); const got = Math.round(12 + taps * 5 + d.r * 10); b.shells += got; b.t.earned = (b.t.earned || 0) + got; const p = b.pets.find((q) => q.id === b.active); if (p) p.xp = (p.xp || 0) + 8; if (lv > was) { const gifts = [[`+60 bonus shells`, () => { b.shells += 60; b.t.earned = (b.t.earned || 0) + 60; }], [`${FRUIT.mango[1]} 3 mangoes`, () => (b.fruit.mango = (b.fruit.mango || 0) + 3)], [`${FRUIT.peach[1]} 3 peaches`, () => (b.fruit.peach = (b.fruit.peach || 0) + 3)], [`${FRUIT.coconut[1]} 3 coconuts`, () => (b.fruit.coconut = (b.fruit.coconut || 0) + 3)], [`a mystery pouch of ${60 + Math.floor(Math.random() * 200)} shells`, () => (b.shells += 60 + Math.floor(Math.random() * 200))]]; const g = gifts[Math.min(4, lv - 1)]; g[1](); note += ` Friendship grew to ${LVL_NAMES[Math.min(4, lv - 1)]}! Gift: ${g[0]}.`; ping("done"); } save(); checkGoals(); } else save(); page("Playdate over", `<p class="by-big">${won ? `${taps} peekaboo${taps === 1 ? "" : "s"}!` : "So close."}</p><p>${note}</p><button class="btn btn-accent" type="button" id="gr-back">Back to the grove</button>`, (q) => (q.querySelector("#gr-back").onclick = () => grovePage(ctx, note))); }; return () => clearInterval(timer); }); }

// --- Merged from baywish.js ---
// Critter wishes: your active critter dreams of one small thing each day.
const KINDS = [["fruit", "wants a sweet mango", "🥭", (b) => (b.fruit.mango || 0) > 0], ["dig", "wants to dig for treasure", "⛏️", (b) => (b.day.digs || 0) > 0], ["fish", "wants a fresh-caught dinner", "🎣", (b) => (b.day.fish || 0) > 0], ["parade", "wants to watch the parade", "🎊", (b) => (b.parade?.done || 0) > 0], ["play", "wants a playdate in the grove", "🌼", (b) => Object.keys(b.grove?.done || {}).length > 0], ["shell", "wants a new shell for the album", "🐚", (b) => (b.day.shells || 0) > 0], ["ride", "wants a ride along the shore", "🛴", (b) => (b.day.rode || 0) > 0], ["home", "wants to nap on the good furniture", "🛏️", (b) => (b.day.rent || 0) > 0]];
export function wishOf(b) { const p = b.pets.find((q) => q.id === b.active), d = new Date().toDateString(); const cur = b.wish; if (cur?.d === d) return cur; const k = KINDS[Math.floor(Math.random() * KINDS.length)]; b.wish = { d, pid: p?.id || 0, k: k[0], done: 0 }; return b.wish; }
export function wishTick(b) { const w = wishOf(b), def = KINDS.find((k) => k[0] === w.k); if (def && !w.done && def[3](b)) { w.ready = 1; } }
export function wishHtml(b, nm) { const w = wishOf(b), def = KINDS.find((k) => k[0] === w.k); if (!def) return ""; return `<h3>A little wish</h3><div class="by-list">${wishRowHtml(w, def, nm)}</div>`; }
const wishRowHtml = (w, def, nm) => `<div><i>${def[2]}</i><span><strong>${escSafe(nm)} ${def[1]}</strong><small>${w.done ? "Wish granted. Warm dreams tonight." : w.ready ? "You can grant it now." : "Not yet — do the thing it dreams of, then come back."}</small></span>${w.done ? "<em> Granted</em>" : `<button class="btn btn-accent" type="button" id="wi-grant" ${w.ready ? "" : "disabled"}>Grant wish</button>`}</div>`;
export function bindWish(ctx, e) { const { b, save, ping, checkGoals, say } = ctx, btn = e.querySelector("#wi-grant"); if (!btn) return; btn.onclick = () => { const w = wishOf(b); if (w.done || !w.ready) return; const p = b.pets.find((q) => q.id === b.active); if (!p) return; if (w.k === "fruit" && (b.fruit.mango || 0) > 0) b.fruit.mango--; w.done = 1; p.care = (p.care || 0) + 3; p.xp = (p.xp || 0) + 6; const egg = b.eggs?.find((x) => x.id === b.egg); if (egg) egg.have++; const v = 20 + stageOf(p) * 4; b.shells += v; b.t.earned = (b.t.earned || 0) + v; b.t.wishes = (b.t.wishes || 0) + 1; save(); ping("done"); checkGoals(); say(`${p.name || "Your critter"}'s wish came true. +${v} shells`); const def = KINDS.find((k) => k[0] === w.k); if (def) btn.closest(".by-list").innerHTML = wishRowHtml(w, def, p.name || "Your critter"); bindWish(ctx, e); }; }
const escSafe = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// --- Merged from bayraffle.js ---
// Moonwake Raffle: five tickets a day at Town Hall, drawn at sunrise.
const TICKET = 40, MAX = 5, POOL = 40;
export const winNum = (d) => Math.floor(rngFor("raffle-" + d)() * POOL) + 1;
export function ensureRaffle(b) {
  const record = (v) => v && typeof v === "object" && !Array.isArray(v);
  const cleanTickets = (v) => Array.isArray(v) ? v.filter(Number.isFinite).slice(0, MAX).map((n) => Math.max(0, Math.floor(n))) : [];
  const r = record(b.raffle) ? b.raffle : (b.raffle = { d: "", t: [], news: "" });
  const d = new Date().toDateString();
  if (r.d !== d) {
    if (typeof r.d === "string" && r.d) { r.last = r.d; r.lastT = cleanTickets(r.t); r.past = 1; }
    else r.past = 0;
    r.d = d;
    r.t = [];
    r.lastSettled = 0;
  } else r.t = cleanTickets(r.t);
  r.lastT = cleanTickets(r.lastT);
  r.last = typeof r.last === "string" ? r.last : "";
  r.past = r.past === 1 ? 1 : 0;
  r.lastSettled = r.lastSettled === 1 ? 1 : 0;
  r.news = typeof r.news === "string" ? r.news : "";
  return r;
}
export function settleRaffle(b) { const r = ensureRaffle(b); if (!r.past) return r.news || ""; r.past = 0; r.lastSettled = 1; const w = winNum(r.last), nums = (r.lastT || []).map((n) => (n % POOL) + 1), hits = nums.filter((n) => n === w).length, near = nums.filter((n) => { const d = Math.abs(n - w); return n !== w && (d <= 2 || d >= POOL - 2); }).length; let prize = 0, news = []; if (hits) { prize = 1500 + (hits - 1) * 800; news.push(`${hits} exact hit${hits > 1 ? "s" : ""}: +${prize} shells and a Star Egg!`); b.eggs ||= []; const id = `e${b.nid++}`; b.eggs.push({ id, t: "star", have: 0 }); b.egg ||= id; b.t.raffleWon = (b.t.raffleWon || 0) + 1; } else if (near) { prize = near * 90; news.push(`${near} near miss${near > 1 ? "es" : ""}: +${prize} shells consolation.`); } if (prize) { b.shells += prize; b.t.earned = (b.t.earned || 0) + prize; } r.news = news.join(" ") || `Yesterday's draw: number ${w}. No luck this time.`; return r.news; }
export function rafflePage(ctx) { const { b, page, esc, ping, save, checkGoals } = ctx, r = ensureRaffle(b); const news = settleRaffle(b); const mine = r.t.map((n) => (n % POOL) + 1); page("Moonwake Raffle", `<p class="muted">Forty shells a ticket, five a day. The winning number is drawn at sunrise. Exact hit: 1500 shells and a Star Egg. Within two: 90 shells each.</p>${news ? `<p class="by-new">${esc(news)}</p>` : ""}<h3>Today's draw</h3><div class="ca-days"><div><small>Number</small><b>??</b></div><div><small>Drawn at</small><b>sunrise</b></div><div><small>Your tickets</small><b>${r.t.length}/${MAX}</b></div></div>${r.t.length ? `<div class="by-list">${mine.map((n) => `<div><i>🎟️</i><span><strong>Ticket ${(n <= 9 ? "0" : "") + n}</strong><small>Crossed flippers</small></span></div>`).join("")}</div>` : ""}<button class="btn btn-accent" type="button" id="rf-buy" ${r.t.length >= MAX || b.shells < TICKET ? "disabled" : ""}>Buy a ticket — ${TICKET} shells</button><p class="muted">Tomorrow's draw happens while you're away. Come back to Town Hall to hear the news.</p>`, (e) => (e.querySelector("#rf-buy").onclick = () => { if (r.t.length >= MAX || b.shells < TICKET) return; b.shells -= TICKET; r.t.push(++b.nid); save(); ping("choice"); rafflePage(ctx); })); }

// --- Merged from baydaycare.js ---
// Sunsnooze Daycare: board critters while you play, and take a babysitting shift.
export const SLOTS = [1, 800, 2000];
const NAP_MS = 2 * 60000, NAP_CAP = 30;
const KID_NAMES = ["Pip", "Bubbles", "Momo", "Sprout", "Nori", "Peaches", "Wobbles", "Tuft"];
const FISH_DREAMS = {
  coral: { text: "Dreamed of weaving coral ribbons into a Coral Kelp Tart.", recipe: "Coral Kelp Tart" },
  moonfish: { text: "Dreamed of simmering a glowing Moonfish Lantern Broth.", recipe: "Moonfish Lantern Broth" },
  sunfin: { text: "Dreamed of roasting a sweet Sunfin Honey Glaze by the pier.", recipe: "Sunfin Honey Glaze" },
  minnow: { text: "Dreamed of chasing silver minnows through warm tidepools.", recipe: null },
};
const rndFor = rngFor;
export function ensureDaycare(b) {
  const record = (v) => v && typeof v === "object" && !Array.isArray(v);
  const d = record(b.daycare) ? b.daycare : (b.daycare = { slots: 1, board: [] });
  d.slots = Number.isFinite(d.slots) ? Math.max(1, Math.min(SLOTS.length, Math.floor(d.slots))) : 1;
  const boarded = new Set();
  d.board = Array.isArray(d.board) ? d.board.filter((x) => {
    if (!record(x) || !b.pets.some((p) => p.id === x.id) || boarded.has(x.id)) return false;
    boarded.add(x.id);
    return true;
  }).slice(0, d.slots).map((x) => ({ id: x.id, at: Number.isFinite(x.at) ? Math.max(0, x.at) : Date.now(), fish: typeof x.fish === "string" ? x.fish : null })) : [];
  d.dreams = Array.isArray(d.dreams) ? d.dreams.filter(record).slice(0, 12) : [];
  d.recipes = Array.isArray(d.recipes) ? [...new Set(d.recipes.filter((x) => typeof x === "string"))] : [];
  return d;
}
export function boardPet(b, id) { const d = ensureDaycare(b); if (d.board.length >= d.slots || d.board.some((x) => x.id === id) || id === b.active) return false; d.board.push({ id, at: Date.now(), fish: null }); b.t.boarded = (b.t.boarded || 0) + 1; return true; }
export function collectPet(b, id) { const d = ensureDaycare(b), e = d.board.find((x) => x.id === id); if (!e) return null; d.board = d.board.filter((x) => x !== e); const p = b.pets.find((q) => q.id === id); if (!p) return null; const mins = Math.max(0, Math.floor((Date.now() - e.at) / NAP_MS)), got = Math.min(NAP_CAP, mins), was = stageOf(p); p.care = (p.care || 0) + got; p.xp = (p.xp || 0) + got * 6; const fd = e.fish && FISH_DREAMS[e.fish] ? FISH_DREAMS[e.fish] : { text: e.fish ? `Dreamed of swimming alongside a ${e.fish}.` : "Dreamed of drifting on a warm sea-star blanket.", recipe: null }; let newRecipe = null; if (fd.recipe && !d.recipes.includes(fd.recipe)) { d.recipes.push(fd.recipe); newRecipe = fd.recipe; } d.dreams.unshift({ name: p.name || specie(p.sp).name, text: fd.text, fish: e.fish || null, recipe: fd.recipe || null, at: Date.now() }); if (d.dreams.length > 12) d.dreams.length = 12; return { p, got, mins, grew: stageOf(p) > was ? STAGES[stageOf(p)] : null, dream: fd.text, newRecipe }; }
const SOOTHE = [["hungry", "🍚", "Snack"], ["muddy", "🫧", "Bath"], ["bored", "🪁", "Play"], ["sleepy", "🌙", "Nap"], ["sick", "🩹", "Cuddle"]];
export function sitterShift(ctx) { const { b, page, esc, petUrl, say, ping, save, checkGoals, closePage } = ctx, d = ensureDaycare(b); const seed = `${new Date().toDateString()}:${(b.t.sits || 0)}`, r = rndFor(seed); const kids = Array.from({ length: 3 }, (_, i) => { const sp = SPECIES[Math.floor(r() * SPECIES.length)].id; return { sp, name: KID_NAMES[(i * 3 + Math.floor(r() * 8)) % 8], mood: SOOTHE[Math.floor(r() * 5)][0], u: 1 + r() * 3, x: 10 + r() * 80, v: (r() < .5 ? -1 : 1) * (14 + r() * 22) }; }); let time = 45, soothed = 0, misses = 0, timer = 0; const label = (m) => SOOTHE.find((s) => s[0] === m)[1];
  page("Babysitting shift", `<p class="muted">Three little ones, each asking for something. Tap the right care button before they fuss out. Level ${1 + Math.min(9, Math.floor((b.jobs?.sitter || 0) / 4))}.</p><div class="by-jobtop"><strong id="dc-t"></strong><strong id="dc-n"></strong></div><div class="dc-floor" id="dc-floor">${kids.map((k) => `<div class="dc-kid" data-k="${kids.indexOf(k)}"><img src="${petUrl(k.sp)}" alt=""><b></b><span>${esc(k.name)}</span></div>`).join("")}</div><div class="dc-care">${SOOTHE.map((s) => `<button type="button" data-so="${s[0]}">${s[1]} ${s[2]}</button>`).join("")}</div>`, (e) => { const floor = e.querySelector("#dc-floor"), paint = () => { e.querySelector("#dc-t").textContent = `${Math.ceil(time)}s`; e.querySelector("#dc-n").textContent = `${soothed} soothed · ${misses} misses`; kids.forEach((k, i) => { const el = floor.children[i]; if (!el) return; el.style.left = `${k.x}%`; el.querySelector("b").textContent = label(k.mood); el.classList.toggle("mad", k.u <= 0); }); }; floor.onpointerdown = (v) => { const k = v.target.closest("[data-k]"); if (!k) return; v.preventDefault(); }; e.querySelectorAll("[data-so]").forEach((x) => (x.onclick = () => { const m = x.dataset.so, near = kids.filter((k) => k.mood === m && k.u > 0).sort((a, c) => a.u - c.u)[0]; if (!near) { misses++; time -= 1; ping("close"); paint(); return; } near.mood = SOOTHE[Math.floor(Math.random() * 5)][0]; near.u = Math.max(near.u, 1) + 1.6 + Math.random(); soothed++; ping("choice"); paint(); }));
    const boarded = d.board.map((x) => b.pets.find((q) => q.id === x.id)).filter(Boolean); let napped = 0, lastAt = Date.now(); const tick = setInterval(() => { boarded.forEach((p) => { p.xp = (p.xp || 0) + 1; napped++; }); }, 1000); timer = setInterval(() => { const now = Date.now(), slow = settings.world?.unhurried ? 0.6 : 1, dt = Math.max(0, (now - lastAt) / 1000) * slow; lastAt = now; time -= dt; const step = Math.min(dt, .5); for (const k of kids) { k.x = Math.max(2, Math.min(88, k.x + k.v * step * 1.2)); if (k.x <= 2 || k.x >= 88) k.v *= -1; k.u -= step; if (k.u <= -3) { misses++; k.u = 2 + Math.random() * 2; k.mood = SOOTHE[Math.floor(Math.random() * 5)][0]; } } paint(); if (time <= 0) { clearInterval(timer); clearInterval(tick); timer = 0; const base = 6 + soothed * 7 - misses * 3, lv = 1 + Math.min(9, Math.floor((b.jobs?.sitter || 0) / 4)); const got = base > 0 ? Math.round(base * (1 + (lv - 1) * .1) * (1 + d.board.length * .15)) : 0; if (base > 0) { b.jobs ||= {}; b.jobs.sitter = (b.jobs.sitter || 0) + 1; b.t.sits = (b.t.sits || 0) + 1; b.shells += got; b.t.earned = (b.t.earned || 0) + got; } const p = b.pets.find((q) => q.id === b.active); if (p) p.xp = (p.xp || 0) + Math.max(2, Math.round(got / 10)); save(); ping(base > 0 ? "done" : "close"); checkGoals(); page("Shift over", `<p class="by-big">${soothed} little ones soothed</p><p>${got ? `+${got} shells${napped ? `, and your boarded critter${d.board.length > 1 ? "s" : ""} napped through it` : ""}` : "The toddlers won this one."}</p><button class="btn btn-accent" type="button" id="dc-again">Work again</button>`, (q) => (q.querySelector("#dc-again").onclick = () => sitterShift(ctx))); } }, 100); return () => { clearInterval(timer); clearInterval(tick); }; }); }
export function daycarePage(ctx, note = "") { const { b, page, esc, petUrl, say, ping, save, checkGoals, closePage } = ctx, d = ensureDaycare(b); const nick = (id) => { const p = b.pets.find((q) => q.id === id); return p ? (p.name || specie(p.sp).name) : ""; }; const boarded = d.board.map((x) => ({ e: x, p: b.pets.find((q) => q.id === x.id) })).filter((x) => x.p); const free = b.pets.filter((p) => p.id !== b.active && !d.board.some((x) => x.id === p.id)); const availFish = Object.entries(b.fish || {}).filter(([, n]) => n > 0);
  page("Sunsnooze Daycare", `<p class="muted">Nana Sunbright watches your critters while you play. Boarded critters grow +1 care every 2 minutes you're in the Bay, up to 30, and record dreams when they wake. ${d.slots > 1 ? `${d.slots} spots open.` : "One spot — upgrade below."}</p>${note ? `<p class="by-new"><strong>${esc(note)}</strong></p>` : ""}<h3>Boarded here</h3>${boarded.length ? `<div class="by-list">${boarded.map(({ e, p }) => { const dd = specie(p.sp), mins = Math.max(0, Math.floor((Date.now() - e.at) / NAP_MS)); const fishBtns = availFish.slice(0, 3).map(([fid, cnt]) => `<button class="btn" type="button" data-feed="${p.id}:${fid}">🐟 ${esc(fid)} (${cnt})</button>`).join(""); return `<div><img src="${petUrl(p.sp, p.moon)}" alt=""><span><strong>${esc(nick(p.id))}</strong><small>${RARITY[dd.r]} · ${STAGES[stageOf(p)]} · napping ${mins} min${e.fish ? ` · fed ${esc(e.fish)}` : ""}</small>${fishBtns ? `<div class="chips" style="margin-top:4px">${fishBtns}</div>` : ""}</span><button class="btn btn-accent" type="button" data-pick="${p.id}">Pick up</button></div>`; }).join("")}</div>` : `<p class="muted">No critters staying over.</p>`}<h3>Board a critter</h3>${free.length && d.board.length < d.slots ? `<div class="by-list">${free.map((p) => { const dd = specie(p.sp); return `<div><img src="${petUrl(p.sp, p.moon)}" alt=""><span><strong>${esc(nick(p.id))}</strong><small>${RARITY[dd.r]} · ${STAGES[stageOf(p)]}</small></span><button class="btn" type="button" data-drop="${p.id}">Board</button></div>`; }).join("")}</div>` : free.length ? `<p class="muted">All ${d.slots} spot${d.slots > 1 ? "s" : ""} full.${d.slots < 3 ? " Nana can watch more." : ""}</p>` : `<p class="muted">Everyone else is with you or not born yet.</p>`}${d.slots < 3 ? `<button class="btn btn-accent" type="button" id="dc-up" ${b.shells >= SLOTS[d.slots] ? "" : "disabled"}>Open another nap spot — ${SLOTS[d.slots]} shells</button>` : ""}<h3>🌙 Critter Dream Journal</h3><p class="muted">Feed a sleeping critter a fish (like <b>coral</b>, <b>moonfish</b>, or <b>sunfin</b>) to shape its dream and uncover hidden recipes.</p>${d.recipes.length ? `<p><strong>Dream Recipes Unlocked (${d.recipes.length}/3):</strong> ${d.recipes.map((r) => esc(r)).join(" · ")}</p>` : ""}${d.dreams.length ? `<div class="by-list">${d.dreams.slice(0, 5).map((dr) => `<div><i>💭</i><span><strong>${esc(dr.name)}</strong><small>${esc(dr.text)}${dr.recipe ? ` · Recipe: ${esc(dr.recipe)}` : ""}</small></span></div>`).join("")}</div>` : `<p class="muted">No dreams recorded yet — pick up a napping critter to log its dream.</p>`}<h3>Work a shift</h3><div class="by-list"><div><i>🧸</i><span><strong>Babysit the little ones</strong><small>Soothe toddlers for shells. Boarded critters earn XP while you work.</small></span><button class="btn btn-accent" type="button" id="dc-sit">Start shift</button></div></div>`, (e) => { e.querySelectorAll("[data-drop]").forEach((x) => (x.onclick = () => { if (boardPet(b, +x.dataset.drop)) { save(); ping("done"); checkGoals(); daycarePage(ctx, "Nana tucks them in with a sea-star blanket."); } })); e.querySelectorAll("[data-feed]").forEach((x) => (x.onclick = () => { const [pid, fid] = x.dataset.feed.split(":"); const entry = d.board.find((q) => q.id === +pid); if (!entry || !b.fish?.[fid]) return; b.fish[fid]--; entry.fish = fid; save(); ping("choice"); daycarePage(ctx, `Fed ${nick(+pid)} a ${fid} — its dream shifts!`); })); e.querySelectorAll("[data-pick]").forEach((x) => (x.onclick = () => { const r = collectPet(b, +x.dataset.pick); if (!r) return; save(); ping("done"); checkGoals(); daycarePage(ctx, `${r.p.name || specie(r.p.sp).name}: ${r.dream} (+${r.got} care${r.grew ? `, grew to ${r.grew}` : ""}${r.newRecipe ? `, unlocked recipe: ${r.newRecipe}!` : "."})`); })); const up = e.querySelector("#dc-up"); if (up) up.onclick = () => { if (b.shells < SLOTS[d.slots]) return; b.shells -= SLOTS[d.slots]; d.slots++; save(); ping("done"); daycarePage(ctx, `Nana's napping room now holds ${d.slots} critters.`); }; e.querySelector("#dc-sit").onclick = () => sitterShift(ctx); }); }

// --- Merged from baycavern.js ---
// Moonwake Bay: Crystal Cavern (gem mining), Starlight Wishing Well (Prism blessings), and Moonwake Lighthouse.

export const GEMS = [
  ["quartz", "Sea Quartz", "🤍", 14, .45, "#e8eef4"],
  ["aqua", "Aquamarine", "🩵", 26, .28, "#6cd8e8"],
  ["topaz", "Sun Topaz", "💛", 44, .15, "#ffd25a"],
  ["opal", "Tide Opal", "🩷", 75, .08, "#ff9fd0"],
  ["sapphire", "Star Sapphire", "💙", 140, .04, "#5a88ff"],
];

export const PICKS = [
  ["drift", "Driftwood Pick", 0, 1, "Starts you off in the cavern."],
  ["copper", "Copper Tide Pick", 220, 1.35, "+35% gem yield and faster swings."],
  ["silver", "Silver Reef Pick", 650, 1.75, "+75% gem yield and higher Opal odds."],
  ["prism", "Prism Core Pick", 1600, 2.3, "Double gems + Star Sapphire luck."],
];

export function ensureCavern(b) {
  const record = (v) => v && typeof v === "object" && !Array.isArray(v);
  const count = (v) => Number.isFinite(v) ? Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Math.floor(v))) : 0;
  b.mine = record(b.mine) ? b.mine : { pick: 0, gems: {}, total: 0 };
  b.mine.pick = Number.isInteger(b.mine.pick) && b.mine.pick >= 0 && b.mine.pick < PICKS.length ? b.mine.pick : 0;
  b.mine.gems = record(b.mine.gems) ? b.mine.gems : {};
  for (const [id] of GEMS) b.mine.gems[id] = count(b.mine.gems[id]);
  b.mine.total = count(b.mine.total);
  const d = new Date().toDateString();
  if (!record(b.well) || b.well.d !== d) b.well = { d, wishes: 0, blessed: 0 };
  else { b.well.wishes = count(b.well.wishes); b.well.blessed = count(b.well.blessed); }
  if (!record(b.light) || b.light.d !== d) b.light = { d, lit: 0 };
  else b.light.lit = count(b.light.lit);
  return b;
}

function rollGem(pick, r = Math.random) {
  const weights = GEMS.map((g, i) => g[4] + (i >= 2 ? pick * .045 : i === 0 ? -pick * .09 : 0));
  const sum = weights.reduce((a, x) => a + Math.max(.01, x), 0);
  let q = r() * sum;
  for (let i = 0; i < GEMS.length; i++) {
    q -= Math.max(.01, weights[i]);
    if (q <= 0) return GEMS[i];
  }
  return GEMS[0];
}

export function cavernPage(ctx, tab = "mine") {
  const { b, page, esc, ping, save, pay, checkGoals, say } = ctx;
  ensureCavern(b);
  const m = b.mine, pk = PICKS[m.pick] || PICKS[0];
  const tabs = `<div class="dy-tabs"><button type="button" class="${tab === "mine" ? "on" : ""}" data-t="mine">Crystal Vein</button><button type="button" class="${tab === "bag" ? "on" : ""}" data-t="bag">Gem Pouch</button><button type="button" class="${tab === "shop" ? "on" : ""}" data-t="shop">Pickaxe Shop</button></div>`;
  const bindTabs = (e) => e.querySelectorAll("[data-t]").forEach((x) => (x.onclick = () => cavernPage(ctx, x.dataset.t)));

  if (tab === "mine") {
    page("Crystal Cavern", `${tabs}<p class="muted">Strike glowing crystal nodes before they fade. Equipped: <strong>${esc(pk[1])}</strong>. Total mined: ${m.total || 0}.</p><div class="by-jobtop"><strong id="cv-t">25s</strong><strong id="cv-n">0 gems</strong></div><div class="by-sea" id="cv-wall" style="background:linear-gradient(180deg,#161b33,#231a3d)"></div><div class="by-row"><button class="btn btn-accent" type="button" id="cv-go">Start mining shift</button></div>`, (e) => {
      bindTabs(e);
      const wall = e.querySelector("#cv-wall"), tEl = e.querySelector("#cv-t"), nEl = e.querySelector("#cv-n");
      let timer = 0, spawn = 0, t = 25, got = 0, list = [], uid = 1;
      const start = () => {
        if (timer) return;
        e.querySelector("#cv-go").disabled = true;
        t = 25; got = 0; list = []; wall.innerHTML = "";
        const paint = () => { tEl.textContent = `${Math.ceil(t)}s`; nEl.textContent = `${got} gems`; };
        paint();
        wall.onpointerdown = (ev) => {
          const btn = ev.target.closest("[data-gem]");
          if (!btn) return;
          ev.preventDefault();
          const q = list.find((w) => w.u === +btn.dataset.gem);
          if (!q) return;
          list = list.filter((w) => w !== q);
          btn.remove();
          const qty = Math.max(1, Math.round(pk[3] * (Math.random() < .35 ? 2 : 1)));
          m.gems[q.g[0]] = (m.gems[q.g[0]] || 0) + qty;
          m.total = (m.total || 0) + qty;
          b.t.gems = (b.t.gems || 0) + qty;
          got += qty;
          ping(q.g[0] === "sapphire" || q.g[0] === "opal" ? "done" : "choice");
          paint();
        };
        timer = setInterval(() => {
          t -= .1; spawn -= .1;
          if (spawn <= 0) {
            spawn = Math.max(.38, .82 - m.pick * .09);
            const g = rollGem(m.pick), q = { u: uid++, g, life: 1.5 + m.pick * .18, max: 1.5 + m.pick * .18 };
            const d = document.createElement("button");
            d.type = "button"; d.dataset.gem = q.u; d.className = "swim";
            d.style.left = `${8 + Math.random() * 76}%`; d.style.top = `${10 + Math.random() * 72}%`;
            d.style.borderColor = g[5];
            d.innerHTML = `${g[2]}<u></u>`;
            d.setAttribute("aria-label", g[1]);
            wall.appendChild(d);
            q.el = d; list.push(q);
          }
          for (const q of [...list]) {
            q.life -= .1;
            const u = q.el.querySelector("u");
            if (u) u.style.width = `${Math.max(0, q.life / q.max * 100)}%`;
            if (q.life <= 0) { q.el.remove(); list = list.filter((w) => w !== q); }
          }
          tEl.textContent = `${Math.ceil(t)}s`;
          if (t <= 0) {
            clearInterval(timer); timer = 0;
            list.forEach((q) => q.el.remove()); list = [];
            save(); checkGoals();
            say(`Cavern shift done! Mined ${got} crystal${got === 1 ? "" : "s"}.`);
            cavernPage(ctx, "bag");
          }
        }, 100);
      };
      e.querySelector("#cv-go").onclick = start;
      return () => clearInterval(timer);
    });
  } else if (tab === "bag") {
    const totalVal = GEMS.reduce((a, g) => a + (m.gems[g[0]] || 0) * g[3], 0);
    page("Crystal Cavern", `${tabs}<p class="muted">Sell raw crystals for shells, or save them for the Starlight Wishing Well.</p><div class="by-list">${GEMS.map((g) => {
      const n = m.gems[g[0]] || 0;
      return `<div><i>${g[2]}</i><span><strong>${esc(g[1])}</strong><small>${n} in pouch · ${g[3]} shells each</small></span><button class="btn" type="button" data-sell="${g[0]}" ${n ? "" : "disabled"}>Sell 1</button></div>`;
    }).join("")}</div><div class="by-row"><button class="btn btn-accent" type="button" id="cv-all" ${totalVal ? "" : "disabled"}>Sell all (${totalVal} shells)</button></div>`, (e) => {
      bindTabs(e);
      e.querySelectorAll("[data-sell]").forEach((x) => (x.onclick = () => {
        const g = GEMS.find((q) => q[0] === x.dataset.sell);
        if (!g || !(m.gems[g[0]] > 0)) return;
        m.gems[g[0]]--;
        const v = pay(b, g[3]);
        save(); ping("choice"); checkGoals(); say(`Sold ${g[1]} for +${v} shells.`); cavernPage(ctx, "bag");
      }));
      e.querySelector("#cv-all").onclick = () => {
        if (!totalVal) return;
        for (const g of GEMS) m.gems[g[0]] = 0;
        const v = pay(b, totalVal);
        save(); ping("done"); checkGoals(); say(`Sold the whole pouch for +${v} shells!`); cavernPage(ctx, "bag");
      };
    });
  } else {
    page("Crystal Cavern", `${tabs}<p class="muted">Better picks crack deeper crystal veins and boost rare gem odds.</p><div class="by-list">${PICKS.map((p, i) => {
      const own = m.pick >= i, next = i === m.pick + 1;
      return `<div class="${own ? "ok" : ""}"><i>⛏️</i><span><strong>${esc(p[1])}</strong><small>${esc(p[4])}</small></span>${own ? "<em>Owned</em>" : next ? `<button class="btn btn-accent" type="button" data-buy="${i}" ${b.shells >= p[2] ? "" : "disabled"}>${p[2]} shells</button>` : "<em>Later</em>"}</div>`;
    }).join("")}</div>`, (e) => {
      bindTabs(e);
      e.querySelectorAll("[data-buy]").forEach((x) => (x.onclick = () => {
        const i = +x.dataset.buy, p = PICKS[i];
        if (i !== m.pick + 1 || b.shells < p[2]) return;
        b.shells -= p[2]; m.pick = i; save(); ping("done"); say(`${p[1]} equipped!`); checkGoals(); cavernPage(ctx, "shop");
      }));
    });
  }
}

export function wellPage(ctx) {
  const { b, page, esc, ping, save, checkGoals, say } = ctx;
  ensureCavern(b);
  const p = activePet(b), m = b.mine;
  const canPrism = p && !p.prism && ((m.gems.sapphire || 0) >= 1 || (m.gems.opal || 0) >= 2);
  page("Starlight Wishing Well", `<p class="muted">Toss shells or crystals into the well. Today's wishes: ${b.well.wishes}/3.</p><div class="by-list">
    <div><i>🪙</i><span><strong>Toss 60 shells</strong><small>Grants XP to your active critter, warms your egg, or returns a surprise pouch.</small></span><button class="btn btn-accent" type="button" id="wl-coin" ${b.well.wishes >= 3 || b.shells < 60 ? "disabled" : ""}>Wish (60)</button></div>
    <div><i>🩵</i><span><strong>Toss an Aquamarine</strong><small>Guaranteed +35 XP for your active critter and +3 egg warmth.</small></span><button class="btn btn-accent" type="button" id="wl-aqua" ${b.well.wishes >= 3 || !(m.gems.aqua > 0) ? "disabled" : ""}>Toss 🩵</button></div>
    <div><i>🌈</i><span><strong>Prism Blessing</strong><small>${p ? (p.prism ? `${esc(p.name || specie(p.sp).name)} is already Prism-blessed.` : `Infuse ${esc(p.name || specie(p.sp).name)} with +45% shell bonus (costs 1 Star Sapphire or 2 Tide Opals).`) : "Walk a critter first."}</small></span>${p?.prism ? "<em>Blessed</em>" : `<button class="btn btn-accent" type="button" id="wl-prism" ${canPrism ? "" : "disabled"}>Bless Critter</button>`}</div>
  </div>`, (e) => {
    e.querySelector("#wl-coin").onclick = () => {
      if (b.well.wishes >= 3 || b.shells < 60) return;
      b.shells -= 60; b.well.wishes++; b.t.wishes = (b.t.wishes || 0) + 1;
      const roll = Math.random();
      if (roll < .35) {
        const bonus = 110 + Math.floor(Math.random() * 140);
        b.shells += bonus; say(`The well sparkles! +${bonus} shells washed up.`);
      } else if (roll < .7 && p) {
        p.xp = (p.xp || 0) + 28; p.care = (p.care || 0) + 4; say(`Starlight! ${p.name || specie(p.sp).name} gained +28 XP & +4 care.`);
      } else {
        const rar = SPECIES.filter((x) => x.r >= 2);
        const sp = rar[Math.floor(Math.random() * rar.length)];
        addPet(b, sp.id); say(`A stray ${sp.name} followed the starlight home!`);
      }
      save(); ping("done"); checkGoals(); wellPage(ctx);
    };
    e.querySelector("#wl-aqua").onclick = () => {
      if (b.well.wishes >= 3 || !(m.gems.aqua > 0)) return;
      m.gems.aqua--; b.well.wishes++; b.t.wishes = (b.t.wishes || 0) + 1;
      if (p) p.xp = (p.xp || 0) + 35;
      const egg = b.eggs?.find((x) => x.id === b.egg);
      if (egg) egg.have += 3;
      save(); ping("done"); checkGoals(); say("The aquamarine dissolves in blue light. +35 XP & +3 egg warmth!"); wellPage(ctx);
    };
    e.querySelector("#wl-prism").onclick = () => {
      if (!canPrism) return;
      if ((m.gems.sapphire || 0) >= 1) m.gems.sapphire--; else m.gems.opal -= 2;
      p.prism = true; b.t.prism = (b.t.prism || 0) + 1;
      save(); ping("done"); checkGoals(); say(`${p.name || specie(p.sp).name} is now Prism-blessed!`); wellPage(ctx);
    };
  });
}

export function lighthousePage(ctx) {
  const { b, page, ping, save, pay, checkGoals, say, digSpotsLeft } = ctx;
  ensureCavern(b);
  let rings = [Math.floor(Math.random() * 3) + 1, Math.floor(Math.random() * 3) + 1, Math.floor(Math.random() * 3) + 1];
  const aligned = () => rings.every((r) => r === 0);
  const draw = () => {
    const done = b.light.lit;
    page("Moonwake Lighthouse", `<p class="muted">Align all three brass lens rings to 0° to sweep the beacon across the bay once per day.</p>
      <div class="by-list">
        <div><i>🔭</i><span><strong>Bay Lookout</strong><small>Unfound sand treasures today: ${digSpotsLeft()} · Total gems mined: ${b.mine.total || 0} · Bay Book: ${Object.keys(b.dex).length}/${SPECIES.length}</small></span></div>
      </div>
      ${done ? `<p class="by-new"><strong>The beacon is shining across Moonwake Bay tonight.</strong> Come back tomorrow.</p>` : `<div class="by-row">${rings.map((r, i) => `<button class="btn btn-accent" type="button" data-ring="${i}">Ring ${i + 1}: ${r * 90}°</button>`).join("")}</div>`}`, (e) => {
      e.querySelectorAll("[data-ring]").forEach((x) => (x.onclick = () => {
        const i = +x.dataset.ring;
        rings[i] = (rings[i] + 1) % 4;
        ping("blip");
        if (aligned()) {
          b.light.lit = 1;
          b.t.beacon = (b.t.beacon || 0) + 1;
          const v = pay(b, 180);
          b.tickets = (b.tickets || 0) + 6;
          save(); ping("done"); checkGoals();
          say(`Beacon lit! +${v} shells and +6 arcade tickets.`);
        }
        draw();
      }));
    });
  };
  draw();
}

// --- Merged from bayorchard.js ---
// Moonwake Bay: Moonwake Orchard (farming), Wonder Wheel & Streak, and Pearl Reef & Aquarium.

export const SEEDS = [
  ["sunberry", "Sunberry", "🍓", 25, 22, 65, 18],
  ["melon", "Coral Melon", "🍈", 60, 35, 150, 35],
  ["starfruit", "Starfruit", "⭐", 130, 50, 320, 70],
  ["peach", "Crystal Peach", "🍑", 240, 70, 580, 130],
  ["moonflower", "Moonflower", "🪷", 450, 95, 1100, 240],
];

export const WHEEL_PRIZES = [
  { id: "shells_sm", label: "150 Shells", icon: "🐚", w: 30 },
  { id: "shells_lg", label: "500 Shells", icon: "💰", w: 14 },
  { id: "diamonds", label: "35 Diamonds", icon: "💎", w: 20 },
  { id: "crate", label: "Moon Crate Pet", icon: "📦", w: 14 },
  { id: "xp", label: "+120 Critter XP", icon: "✨", w: 16 },
  { id: "jackpot", label: "1,500 Shells + Rare Pet!", icon: "👑", w: 6 },
];

export const REEF_FINDS = [
  ["pearl", "Sea Pearl", "🫧", 45, .42],
  ["conch", "Royal Conch", "🐚", 85, .26],
  ["clam", "Starlight Clam", "🦪", 140, .18],
  ["amber", "Tide Amber", "🟠", 240, .10],
  ["goldpearl", "Golden Pearl", "🌟", 480, .04],
];

export function ensureOrchard(b) {
  const defaults = {
    plots: Array.from({ length: 6 }, () => null),
    crops: {},
    harvested: 0,
    wheelDay: "",
    spins: 0,
    streak: 0,
    lastStreakDay: "",
    pots: Array.from({ length: 4 }, () => null),
    aquarium: {},
    pearlsSold: 0,
  };
  const record = (v) => v && typeof v === "object" && !Array.isArray(v);
  const count = (v) => Number.isFinite(v) ? Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Math.floor(v))) : 0;
  const saved = record(b.ov2) ? b.ov2 : {};
  const o = b.ov2 = { ...defaults, ...saved };
  o.plots = Array.from({ length: 6 }, (_, i) => {
    const p = Array.isArray(o.plots) ? o.plots[i] : null;
    return record(p) && SEEDS.some((s) => s[0] === p.id) && Number.isFinite(p.ready) ? { id: p.id, ready: Math.max(0, p.ready) } : null;
  });
  o.pots = Array.from({ length: 4 }, (_, i) => {
    const p = Array.isArray(o.pots) ? o.pots[i] : null;
    return record(p) && Number.isFinite(p.ready) ? { ready: Math.max(0, p.ready) } : null;
  });
  o.crops = record(o.crops) ? o.crops : {};
  for (const [id] of SEEDS) o.crops[id] = count(o.crops[id]);
  o.aquarium = record(o.aquarium) ? o.aquarium : {};
  o.harvested = count(o.harvested);
  o.spins = count(o.spins);
  o.streak = count(o.streak);
  o.pearlsSold = count(o.pearlsSold);
  o.lastStreakDay = typeof o.lastStreakDay === "string" ? o.lastStreakDay : "";
  const d = new Date().toDateString();
  if (o.wheelDay !== d) {
    o.wheelDay = d;
    o.freeSpin = 1;
  }
  o.freeSpin = o.freeSpin === 1 ? 1 : 0;
  return o;
}

function rollReef(r = Math.random) {
  let q = r();
  for (const f of REEF_FINDS) {
    q -= f[4];
    if (q <= 0) return f;
  }
  return REEF_FINDS[0];
}

export function orchardPage(ctx, tab = "plots") {
  const { b, page, esc, ping, save, pay, checkGoals, say } = ctx;
  const o = ensureOrchard(b);
  const now = Date.now();
  const tabs = `<div class="dy-tabs"><button type="button" class="${tab === "plots" ? "on" : ""}" data-t="plots">Garden Plots</button><button type="button" class="${tab === "basket" ? "on" : ""}" data-t="basket">Harvest Basket</button></div>`;

  if (tab === "basket") {
    const html = `${tabs}<div class="by-jobtop"><strong>Total Harvested: ${o.harvested}</strong><span>${b.shells} shells</span></div><p class="muted">Sell harvested crops for shells or feed them to your active critter for huge XP!</p><div class="by-list">${SEEDS.map(([id, name, ic, , , sell, xp]) => {
      const cnt = o.crops[id] || 0;
      return `<div><i>${ic}</i><span><strong>${name} (×${cnt})</strong><small>Sell ${sell} shells · Feed +${xp} XP</small></span><button class="btn" type="button" data-sell="${id}" ${cnt ? "" : "disabled"}>Sell 1</button><button class="btn btn-accent" type="button" data-feed="${id}" ${cnt && activePet(b) ? "" : "disabled"}>Feed Critter</button></div>`;
    }).join("")}</div>`;
    page("Moonwake Orchard · Basket", html, (e) => {
      e.querySelectorAll("[data-t]").forEach((x) => (x.onclick = () => orchardPage(ctx, x.dataset.t)));
      e.querySelectorAll("[data-sell]").forEach((x) => (x.onclick = () => {
        const s = SEEDS.find((q) => q[0] === x.dataset.sell);
        if (!s || !o.crops[s[0]]) return;
        o.crops[s[0]]--;
        const got = pay(b, s[5]);
        save(); ping("choice"); say(`Sold ${s[1]} for +${got} shells!`); orchardPage(ctx, "basket");
      }));
      e.querySelectorAll("[data-feed]").forEach((x) => (x.onclick = () => {
        const s = SEEDS.find((q) => q[0] === x.dataset.feed), pet = activePet(b);
        if (!s || !o.crops[s[0]] || !pet) return;
        o.crops[s[0]]--;
        pet.xp = (pet.xp || 0) + s[6];
        save(); ping("done"); checkGoals(); say(`${pet.name || "Your critter"} loved the ${s[1]}! +${s[6]} XP`); orchardPage(ctx, "basket");
      }));
    });
    return;
  }

  let selSeed = SEEDS[0][0];
  const html = `${tabs}<div class="by-jobtop"><strong>Select Seed to Plant</strong><span>Harvested: ${o.harvested}</span></div><div class="by-flav" id="or-seeds">${SEEDS.map(([id, name, ic, cost, sec]) => `<button type="button" data-s="${id}" style="background:rgba(120,200,90,.22)">${ic} ${name} (${cost}s · ${sec}s)</button>`).join("")}</div><div class="by-crates" id="or-plots"></div>`;
  page("Moonwake Orchard", html, (e) => {
    e.querySelectorAll("[data-t]").forEach((x) => (x.onclick = () => orchardPage(ctx, x.dataset.t)));
    const plotsEl = e.querySelector("#or-plots");
    const paint = () => {
      const t = Date.now();
      plotsEl.innerHTML = o.plots.map((pl, i) => {
        if (!pl) return `<button type="button" class="by-crate" data-pl="${i}"><span>🌱</span><strong>Empty Plot #${i + 1}</strong><small>Tap to plant ${SEEDS.find((q) => q[0] === selSeed)[1]}</small></button>`;
        const def = SEEDS.find((q) => q[0] === pl.id) || SEEDS[0];
        const left = Math.max(0, Math.ceil((pl.ready - t) / 1000));
        return `<button type="button" class="by-crate" data-pl="${i}" style="border-color:${left === 0 ? "#67d6a4" : "#888"}"><span>${left === 0 ? def[2] : "🪴"}</span><strong>${esc(def[1])}</strong><small>${left === 0 ? "Ready! Tap to harvest" : `${left}s · Tap to water (-6s)`}</small></button>`;
      }).join("");
      e.querySelectorAll("#or-seeds [data-s]").forEach((btn) => {
        btn.style.outline = btn.dataset.s === selSeed ? "2px solid #67d6a4" : "";
      });
    };
    e.querySelectorAll("#or-seeds [data-s]").forEach((x) => (x.onclick = () => { selSeed = x.dataset.s; ping("blip"); paint(); }));
    plotsEl.onclick = (ev) => {
      const btn = ev.target.closest("[data-pl]");
      if (!btn) return;
      const i = +btn.dataset.pl, pl = o.plots[i], t = Date.now();
      if (!pl) {
        const def = SEEDS.find((q) => q[0] === selSeed);
        if (b.shells < def[3]) return say(`Need ${def[3]} shells for ${def[1]} seeds.`);
        b.shells -= def[3];
        o.plots[i] = { id: def[0], ready: t + def[4] * 1000 };
        save(); ping("choice"); paint();
      } else if (t >= pl.ready) {
        const def = SEEDS.find((q) => q[0] === pl.id) || SEEDS[0];
        const extra = currentTide().id === "sunburst" && Math.random() < .25 ? 1 : 0;
        o.crops[def[0]] = (o.crops[def[0]] || 0) + 1 + extra;
        o.harvested += 1 + extra;
        o.plots[i] = null;
        save(); ping("done"); checkGoals(); say(`Harvested ${def[1]}!`); paint();
      } else {
        pl.ready -= 6000;
        save(); ping("blip"); paint();
      }
    };
    paint();
    const timer = setInterval(paint, 500);
    return () => clearInterval(timer);
  });
}

export function wheelPage(ctx) {
  const { b, page, esc, ping, save, pay, checkGoals, say } = ctx;
  const o = ensureOrchard(b);
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  if (o.lastStreakDay && o.lastStreakDay !== today && o.lastStreakDay !== yesterday) o.streak = 0;
  const canStreak = o.lastStreakDay !== today;

  const spinWheel = (free) => {
    if (free) {
      if (!o.freeSpin) return;
      o.freeSpin = 0;
    } else {
      if (b.shells < 200) return say("Need 200 shells for an extra spin.");
      b.shells -= 200;
    }
    o.spins++;
    const sum = WHEEL_PRIZES.reduce((a, p) => a + p.w, 0);
    let r = Math.random() * sum, pick = WHEEL_PRIZES[0];
    for (const p of WHEEL_PRIZES) { r -= p.w; if (r <= 0) { pick = p; break; } }
    let msg = "";
    if (pick.id === "shells_sm") msg = `+${pay(b, 150)} shells!`;
    else if (pick.id === "shells_lg") msg = `+${pay(b, 500)} shells!`;
    else if (pick.id === "diamonds") { b.yard ||= { diamonds: 0 }; b.yard.diamonds = (b.yard.diamonds || 0) + 35; msg = "+35 Diamonds!"; }
    else if (pick.id === "crate") { const pet = addPet(b, rollCrate(CRATES[2])); msg = `Won a ${pet.sp} critter!`; }
    else if (pick.id === "xp") { const pet = activePet(b); if (pet) { pet.xp = (pet.xp || 0) + 120; msg = "+120 XP for your active critter!"; } else msg = `+${pay(b, 180)} shells!`; }
    else if (pick.id === "jackpot") {
      const got = pay(b, 1500);
      const rare = SPECIES.filter((s) => s.r >= 3);
      addPet(b, rare[Math.floor(Math.random() * rare.length)].id);
      msg = `JACKPOT! +${got} shells & a Rare+ Critter!`;
    }
    save(); ping("done"); checkGoals(); say(`Wonder Wheel: ${pick.label} — ${msg}`); wheelPage(ctx);
  };

  const html = `<div class="by-jobtop"><strong>Total Spins: ${o.spins}</strong><span>Streak: Day ${o.streak}</span></div><div class="by-crates">${WHEEL_PRIZES.map((p) => `<div class="by-crate"><span>${p.icon}</span><strong>${esc(p.label)}</strong><small>${p.w}% odds</small></div>`).join("")}</div><div class="by-row" style="margin-top:12px"><button class="btn btn-accent" type="button" id="wh-free" ${o.freeSpin ? "" : "disabled"}>${o.freeSpin ? "Free Daily Spin!" : "Daily Spin Used"}</button><button class="btn" type="button" id="wh-buy" ${b.shells >= 200 ? "" : "disabled"}>Extra Spin (200 shells)</button><button class="btn btn-accent" type="button" id="wh-str" ${canStreak ? "" : "disabled"}>${canStreak ? `Claim Day ${o.streak + 1} Streak` : "Streak Claimed Today"}</button></div>`;
  page("Wonder Wheel & Streak", html, (e) => {
    e.querySelector("#wh-free").onclick = () => spinWheel(true);
    e.querySelector("#wh-buy").onclick = () => spinWheel(false);
    e.querySelector("#wh-str").onclick = () => {
      if (!canStreak) return;
      o.lastStreakDay = today;
      o.streak++;
      const bonus = 100 + o.streak * 60;
      const got = pay(b, bonus);
      if (b.yard) b.yard.diamonds = (b.yard.diamonds || 0) + 15 + o.streak * 5;
      save(); ping("done"); checkGoals(); say(`Day ${o.streak} Streak! +${got} shells & Diamonds!`); wheelPage(ctx);
    };
  });
}

export function reefPage(ctx, tab = "pots") {
  const { b, page, esc, ping, save, pay, checkGoals, say } = ctx;
  const o = ensureOrchard(b);
  const tabs = `<div class="dy-tabs"><button type="button" class="${tab === "pots" ? "on" : ""}" data-t="pots">Pearl Pots</button><button type="button" class="${tab === "tank" ? "on" : ""}" data-t="tank">Bay Aquarium (${Object.keys(o.aquarium).length}/${REEF_FINDS.length})</button></div>`;

  if (tab === "tank") {
    const tankCount = Object.keys(o.aquarium).length;
    const html = `${tabs}<div class="by-jobtop"><strong>Aquarium Exhibits: ${tankCount}/${REEF_FINDS.length}</strong><span>Pearls Sold: ${o.pearlsSold}</span></div><p class="muted">Donate one of each rare reef find to complete the Bay Aquarium!</p><div class="by-list">${REEF_FINDS.map(([id, name, ic, val]) => `<div><i>${ic}</i><span><strong>${name}</strong><small>Value: ${val} shells</small></span><em>${o.aquarium[id] ? "On Display ✓" : "Not Found"}</em></div>`).join("")}</div>`;
    page("Bay Aquarium", html, (e) => e.querySelectorAll("[data-t]").forEach((x) => (x.onclick = () => reefPage(ctx, x.dataset.t))));
    return;
  }

  const html = `${tabs}<div class="by-jobtop"><strong>Pearl Pots (30s haul)</strong><span>${b.shells} shells</span></div><div class="by-crates" id="rf-pots"></div>`;
  page("Pearl Reef", html, (e) => {
    e.querySelectorAll("[data-t]").forEach((x) => (x.onclick = () => reefPage(ctx, x.dataset.t)));
    const potsEl = e.querySelector("#rf-pots");
    const paint = () => {
      const t = Date.now();
      potsEl.innerHTML = o.pots.map((pt, i) => {
        if (!pt) return `<button type="button" class="by-crate" data-pot="${i}"><span>🪤</span><strong>Empty Pot #${i + 1}</strong><small>Drop bait (30 shells)</small></button>`;
        const left = Math.max(0, Math.ceil((pt.ready - t) / 1000));
        return `<button type="button" class="by-crate" data-pot="${i}" style="border-color:${left === 0 ? "#38b8c8" : "#888"}"><span>${left === 0 ? "🦪" : "🫧"}</span><strong>Pot #${i + 1}</strong><small>${left === 0 ? "Haul Ready! Tap to pull" : `${left}s remaining`}</small></button>`;
      }).join("");
    };
    potsEl.onclick = (ev) => {
      const btn = ev.target.closest("[data-pot]");
      if (!btn) return;
      const i = +btn.dataset.pot, pt = o.pots[i], t = Date.now();
      if (!pt) {
        if (b.shells < 30) return say("Need 30 shells for pot bait.");
        b.shells -= 30;
        o.pots[i] = { ready: t + 30000 };
        save(); ping("choice"); paint();
      } else if (t >= pt.ready) {
        const find = rollReef();
        o.pots[i] = null;
        o.pearlsSold++;
        if (!o.aquarium[find[0]]) {
          o.aquarium[find[0]] = 1;
          save(); ping("done"); checkGoals(); say(`New Aquarium Exhibit: ${find[1]}!`);
        } else {
          const got = pay(b, find[3]);
          save(); ping("done"); checkGoals(); say(`Pulled ${find[1]}! Sold for +${got} shells.`);
        }
        paint();
      }
    };
    paint();
    const timer = setInterval(paint, 500);
    return () => clearInterval(timer);
  });
}

// --- Merged from bayyard.js ---
// Moonwake Bay: Breakables Yard, Golden/Rainbow Forge, Enchants, Potions, Mastery, Ranks & Rebirth.

export const PS_ZONES = [
  { id: "shallows", name: "Sandy Shallows", cost: 0, mult: 1, hp: [70, 190], bossHp: 750, color: "#e8c47a" },
  { id: "coral", name: "Coral Reef", cost: 450, mult: 2.5, hp: [240, 560], bossHp: 2100, color: "#ff8c7a" },
  { id: "vault", name: "Sunken Vault", cost: 1800, mult: 6, hp: [750, 1700], bossHp: 6200, color: "#58b8d8" },
  { id: "plaza", name: "Starlight Plaza", cost: 6500, mult: 14, hp: [2400, 5200], bossHp: 18000, color: "#a478f0" },
  { id: "void", name: "Void Reef", cost: 22000, mult: 32, hp: [8000, 17500], bossHp: 56000, color: "#3d2868" },
];

export const BREAKABLES = [
  ["coin", "Shell Coin", "🪙", 1, 1, 1],
  ["crate", "Driftwood Crate", "📦", 1.5, 1.7, 1],
  ["gem", "Diamond Pile", "💎", 1.3, 1.1, 3.5],
  ["safe", "Coral Safe", "🔐", 2.2, 2.8, 1.8],
  ["chest", "Starlight Chest", "🧰", 3.4, 4.6, 3],
];

export const ENCHANTS = [
  ["coins", "Coins", "🪙", "Breakables drop more shells", [35, 65, 110]],
  ["strength", "Strength", "⚔️", "Squad deals more breakable damage", [40, 75, 130]],
  ["treasure", "Treasure Hunter", "💎", "More Diamonds & bonus drops", [30, 60, 100]],
  ["crit", "Criticals", "💥", "Chance for 2.5× critical hits", [18, 30, 45]],
  ["tap", "Tap Power", "👆", "Manual taps deal huge damage", [100, 200, 350]],
  ["lucky", "Lucky Eggs", "🍀", "Boosts Huge & Rare hatch odds", [35, 70, 120]],
];

const QUEST_POOL = [
  { kind: "break", label: "Smash breakables", base: 14, step: 6, reward: 35 },
  { kind: "boss", label: "Defeat Boss Chests", base: 1, step: 1, reward: 55 },
  { kind: "hatch", label: "Hatch Exclusive or Crate eggs", base: 2, step: 1, reward: 45 },
  { kind: "forge", label: "Forge Golden or Rainbow critters", base: 1, step: 1, reward: 65 },
  { kind: "enchant", label: "Equip or upgrade Enchants", base: 1, step: 1, reward: 40 },
];

export function masteryLv(xp) {
  return Math.min(25, Math.floor(Math.sqrt((xp || 0) / 20)) + 1);
}

export function ensureYard(b) {
  const defaults = {
    zone: 0,
    curZone: 0,
    diamonds: 40,
    squad: [],
    slots: 3,
    rank: 1,
    stars: 0,
    quest: null,
    enchants: { coins_1: 1, strength_1: 1 },
    eqEnchants: ["coins_1"],
    potions: { dmg: 1, coins: 1, luck: 1 },
    potOn: { dmg: false, coins: false, luck: false },
    mastery: { break: 0, hatch: 0, forge: 0, enchant: 0 },
    rebirths: 0,
    totalBroken: 0,
    bossesBroken: 0,
    goldMade: 0,
    rainbowMade: 0,
    hugeHatched: 0,
  };
  const record = (v) => v && typeof v === "object" && !Array.isArray(v);
  const count = (v, fallback = 0, max = Number.MAX_SAFE_INTEGER) => Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : fallback;
  const p = b.yard = { ...defaults, ...(record(b.yard) ? b.yard : {}) };
  p.zone = count(p.zone, 0, PS_ZONES.length - 1);
  p.curZone = count(p.curZone, 0, p.zone);
  p.slots = Math.max(3, count(p.slots, 3, 8));
  p.rank = Math.max(1, count(p.rank, 1, 10));
  p.diamonds = count(p.diamonds, 40);
  p.rebirths = count(p.rebirths);
  for (const key of ["stars", "totalBroken", "bossesBroken", "goldMade", "rainbowMade", "hugeHatched"]) p[key] = count(p[key]);
  p.squad = Array.isArray(p.squad) ? [...new Set(p.squad.filter((id) => b.pets.some((q) => q.id === id)))].slice(0, p.slots) : [];
  const needsInitialSquad = !p.squad.length && b.pets.length > 0;
  if (needsInitialSquad) p.squad = [b.pets[0].id];
  const validQuest = record(p.quest) && QUEST_POOL.some((q) => q.kind === p.quest.kind) && typeof p.quest.label === "string" && Number.isFinite(p.quest.need) && p.quest.need > 0;
  p.quest = validQuest ? { ...p.quest, need: count(p.quest.need, 1), have: Math.min(count(p.quest.need, 1), count(p.quest.have)), reward: count(p.quest.reward) } : rollQuest(p.rank);
  const enchantKeys = ENCHANTS.flatMap((e) => [1, 2, 3].map((tier) => `${e[0]}_${tier}`));
  p.enchants = record(p.enchants) ? p.enchants : { coins_1: 1, strength_1: 1 };
  for (const key of Object.keys(p.enchants)) {
    if (!enchantKeys.includes(key)) delete p.enchants[key];
    else p.enchants[key] = count(p.enchants[key]);
  }
  const equippedBases = new Set();
  p.eqEnchants = Array.isArray(p.eqEnchants) ? p.eqEnchants.filter((key) => {
    if (!enchantKeys.includes(key) || !p.enchants[key]) return false;
    const base = key.slice(0, key.lastIndexOf("_"));
    if (equippedBases.has(base)) return false;
    equippedBases.add(base);
    return true;
  }).slice(0, 3) : ["coins_1"];
  p.potions = record(p.potions) ? p.potions : { dmg: 1, coins: 1, luck: 1 };
  for (const key of ["dmg", "coins", "luck"]) p.potions[key] = count(p.potions[key]);
  p.potOn = record(p.potOn) ? p.potOn : { dmg: false, coins: false, luck: false };
  for (const key of ["dmg", "coins", "luck"]) p.potOn[key] = p.potOn[key] === true;
  p.mastery = record(p.mastery) ? p.mastery : { break: 0, hatch: 0, forge: 0, enchant: 0 };
  for (const key of ["break", "hatch", "forge", "enchant"]) p.mastery[key] = count(p.mastery[key]);
  if (needsInitialSquad) equipBestSquad(b);
  return p;
}

function rollQuest(rank) {
  const q = QUEST_POOL[(rank + Math.floor(Math.random() * QUEST_POOL.length)) % QUEST_POOL.length];
  return { kind: q.kind, label: q.label, need: q.base + (rank - 1) * q.step, have: 0, reward: q.reward + rank * 12 };
}

function addQuestProgress(b, kind, n = 1) {
  const p = ensureYard(b);
  if (p.quest && p.quest.kind === kind && p.quest.have < p.quest.need) {
    p.quest.have = Math.min(p.quest.need, p.quest.have + n);
  }
}

export function enchantBonus(b, id) {
  const p = ensureYard(b);
  let total = 0;
  for (const key of p.eqEnchants) {
    const [eid, t] = key.split("_");
    if (eid === id) {
      const def = ENCHANTS.find((e) => e[0] === eid);
      if (def) total += def[4][Math.max(0, Math.min(2, (+t || 1) - 1))];
    }
  }
  return total;
}

export function petPower(pet, b) {
  if (!pet) return 0;
  const d = specie(pet.sp), lv = petLevel(pet).level, st = stageOf(pet);
  const base = [12, 26, 56, 125, 280][d?.r || 0] + lv * 5 + st * 9;
  const tierMult = (pet.rainbow ? 3.2 : pet.gold ? 1.8 : 1) * (pet.huge ? 4.0 : 1) * (pet.eclipse ? 2.6 : pet.moon ? 1.6 : 1) * (pet.prism ? 1.45 : 1);
  const p = ensureYard(b);
  const strBonus = 1 + enchantBonus(b, "strength") / 100;
  const potBonus = p.potOn.dmg && p.potions.dmg > 0 ? 1.6 : 1;
  const mastBonus = 1 + (masteryLv(p.mastery.break) - 1) * 0.04;
  const rebBonus = 1 + (p.rebirths || 0) * 0.75;
  return Math.round(base * tierMult * strBonus * potBonus * mastBonus * rebBonus);
}

export function squadDps(b) {
  const p = ensureYard(b);
  return p.squad.reduce((sum, id) => {
    const pet = b.pets.find((q) => q.id === id);
    return sum + petPower(pet, b);
  }, 0);
}

export function equipBestSquad(b) {
  const p = ensureYard(b);
  p.squad = [...b.pets]
    .sort((a, c) => petPower(c, b) - petPower(a, b))
    .slice(0, p.slots)
    .map((q) => q.id);
  return p.squad;
}

function petLabel(pet) {
  const d = specie(pet.sp);
  return `${pet.huge ? "Huge " : ""}${pet.rainbow ? "Rainbow " : pet.gold ? "Golden " : ""}${pet.prism ? "Prism " : ""}${pet.eclipse ? "Eclipse " : pet.moon ? "Moonlit " : ""}${pet.name || d?.name || "Critter"}`;
}

export function breakablesPage(ctx, tab = "arena") {
  const { b, page, esc, ping, save, pay, checkGoals, say, wearUrl } = ctx;
  const p = ensureYard(b);
  const z = PS_ZONES[p.curZone] || PS_ZONES[0];
  const tabs = `<div class="dy-tabs"><button type="button" class="${tab === "arena" ? "on" : ""}" data-t="arena">Breakables Arena</button><button type="button" class="${tab === "squad" ? "on" : ""}" data-t="squad">Pet Squad (${p.squad.length}/${p.slots})</button><button type="button" class="${tab === "zones" ? "on" : ""}" data-t="zones">Zones (${p.zone + 1}/${PS_ZONES.length})</button></div>`;

  if (tab === "squad") {
    const slotCost = 60 + (p.slots - 3) * 85;
    const html = `${tabs}<div class="by-jobtop"><strong>Squad DPS: ${squadDps(b)}/s</strong><span>💎 ${p.diamonds} Diamonds</span><button class="btn btn-accent" type="button" id="ps-best">Equip Best</button>${p.slots < 8 ? `<button class="btn" type="button" id="ps-slot" ${p.diamonds >= slotCost ? "" : "disabled"}>+1 Slot (${slotCost} 💎)</button>` : "<em>Max Slots (8)</em>"}</div><p class="muted">Your equipped squad automatically smashes breakables in the Arena.</p><div class="by-grid">${b.pets.length ? b.pets.map((pet) => {
      const d = specie(pet.sp), on = p.squad.includes(pet.id);
      return `<div class="by-pet${on ? " on" : ""}" style="--r:${RAR_C[d.r]}"><img src="${wearUrl(pet)}" alt=""><strong>${esc(petLabel(pet))}</strong><small>${RARITY[d.r]} · ⚡ ${petPower(pet, b)} DPS</small><button class="btn${on ? " btn-accent" : ""}" type="button" data-eq="${pet.id}">${on ? "Equipped" : "Equip"}</button></div>`;
    }).join("") : "<p>Adopt critters at Tidepool Shelter first!</p>"}</div>`;
    page("Breakables Yard · Squad", html, (e) => {
      e.querySelectorAll("[data-t]").forEach((x) => (x.onclick = () => breakablesPage(ctx, x.dataset.t)));
      e.querySelector("#ps-best").onclick = () => { equipBestSquad(b); save(); ping("choice"); breakablesPage(ctx, "squad"); };
      const sl = e.querySelector("#ps-slot");
      if (sl) sl.onclick = () => { if (p.diamonds < slotCost || p.slots >= 8) return; p.diamonds -= slotCost; p.slots++; equipBestSquad(b); save(); ping("done"); checkGoals(); breakablesPage(ctx, "squad"); };
      e.querySelectorAll("[data-eq]").forEach((x) => (x.onclick = () => {
        const id = +x.dataset.eq;
        if (p.squad.includes(id)) p.squad = p.squad.filter((q) => q !== id);
        else if (p.squad.length < p.slots) p.squad.push(id);
        else return say(`Squad full (${p.slots}/${p.slots}).`);
        save(); ping("blip"); breakablesPage(ctx, "squad");
      }));
    });
    return;
  }

  if (tab === "zones") {
    const html = `${tabs}<div class="by-jobtop"><strong>Rebirths: ${p.rebirths}</strong><span>💎 ${p.diamonds} Diamonds · ${b.shells} shells</span></div><div class="by-list">${PS_ZONES.map((zn, i) => {
      const unlocked = i <= p.zone, cur = i === p.curZone, next = i === p.zone + 1;
      return `<div><i style="background:${zn.color}"></i><span><strong>Zone ${i + 1}: ${esc(zn.name)}</strong><small>${zn.mult}× rewards · Boss ${zn.bossHp} HP</small></span>${unlocked ? `<button class="btn${cur ? " btn-accent" : ""}" type="button" data-go="${i}">${cur ? "Active" : "Enter"}</button>` : next ? `<button class="btn btn-accent" type="button" data-unlock="${i}" ${b.shells >= zn.cost ? "" : "disabled"}>Unlock (${zn.cost} shells)</button>` : `<em>Locked</em>`}</div>`;
    }).join("")}</div>`;
    page("Breakables Yard · Zones", html, (e) => {
      e.querySelectorAll("[data-t]").forEach((x) => (x.onclick = () => breakablesPage(ctx, x.dataset.t)));
      e.querySelectorAll("[data-go]").forEach((x) => (x.onclick = () => { p.curZone = +x.dataset.go; save(); ping("choice"); breakablesPage(ctx, "arena"); }));
      e.querySelectorAll("[data-unlock]").forEach((x) => (x.onclick = () => {
        const i = +x.dataset.unlock, zn = PS_ZONES[i];
        if (i !== p.zone + 1 || b.shells < zn.cost) return;
        b.shells -= zn.cost; p.zone = i; p.curZone = i; save(); ping("done"); checkGoals(); breakablesPage(ctx, "arena");
      }));
    });
    return;
  }

  // Interactive Arena
  let items = [], uid = 1, kills = 0, lastNote = `Tap breakables to help your ${p.squad.length}-critter squad!`;
  const spawnItem = (boss = false) => {
    const kind = boss ? ["boss", `${z.name} Boss Chest`, "👑", 4.5, 9, 8] : BREAKABLES[Math.floor(Math.random() * BREAKABLES.length)];
    const baseHp = boss ? z.bossHp : Math.round((z.hp[0] + Math.random() * (z.hp[1] - z.hp[0])) * kind[3]);
    return { u: uid++, boss, kind, hp: baseHp, max: baseHp };
  };
  for (let i = 0; i < 6; i++) items.push(spawnItem(false));

  const tapDmg = () => {
    const dps = Math.max(18, squadDps(b));
    return Math.round((24 + dps * 0.45) * (1 + enchantBonus(b, "tap") / 100));
  };

  const awardBreak = (it) => {
    p.totalBroken++;
    if (it.boss) p.bossesBroken++;
    p.mastery.break += it.boss ? 18 : 4;
    addQuestProgress(b, "break", 1);
    if (it.boss) addQuestProgress(b, "boss", 1);
    const coinsMult = (1 + enchantBonus(b, "coins") / 100) * (p.potOn.coins && p.potions.coins > 0 ? 1.75 : 1) * (1 + p.rebirths * 0.4);
    const shellGot = pay(b, Math.max(4, Math.round(6 * z.mult * it.kind[4] * coinsMult)));
    const treasMult = 1 + enchantBonus(b, "treasure") / 100;
    const diaGot = Math.max(1, Math.round((it.boss ? 12 : 2) * it.kind[5] * (1 + p.curZone * 0.35) * treasMult));
    p.diamonds += diaGot;
    if (p.potOn.coins && p.potions.coins > 0 && Math.random() < 0.12) p.potions.coins--;
    if (p.potOn.dmg && p.potions.dmg > 0 && Math.random() < 0.12) p.potions.dmg--;
    let extra = "";
    if (Math.random() < (it.boss ? 0.45 : 0.05) * treasMult) {
      const eDef = ENCHANTS[Math.floor(Math.random() * ENCHANTS.length)];
      const k = `${eDef[0]}_1`;
      p.enchants[k] = (p.enchants[k] || 0) + 1;
      extra = ` + ${eDef[1]} I!`;
    }
    lastNote = `${it.kind[1]} smashed! +${shellGot} shells, +${diaGot} 💎${extra}`;
    kills++;
    checkGoals();
  };

  const hitItem = (it, dmg, allowCrit = true) => {
    const critChance = enchantBonus(b, "crit") / 100;
    const crit = allowCrit && Math.random() < critChance;
    const dealt = crit ? Math.round(dmg * 2.5) : dmg;
    it.hp -= dealt;
    if (it.hp <= 0) {
      awardBreak(it);
      const idx = items.indexOf(it);
      if (idx >= 0) items[idx] = spawnItem(kills > 0 && kills % 6 === 0 && !items.some((q) => q.boss));
      return true;
    }
    return false;
  };

  const html = `${tabs}<div class="by-jobtop"><strong>Zone ${p.curZone + 1}: ${esc(z.name)} (${z.mult}×)</strong><span>⚡ ${squadDps(b)} DPS · 💎 ${p.diamonds}</span><button class="btn" type="button" id="ps-boss">Summon Boss</button></div><p class="muted" id="ps-note">${esc(lastNote)}</p><div class="by-crates" id="ps-field"></div>`;
  page("Breakables Yard", html, (e) => {
    e.querySelectorAll("[data-t]").forEach((x) => (x.onclick = () => breakablesPage(ctx, x.dataset.t)));
    const field = e.querySelector("#ps-field"), note = e.querySelector("#ps-note");
    const paint = () => {
      const ids = items.map((it) => String(it.u)).join(",");
      if (field.dataset.ids !== ids) {
        field.dataset.ids = ids;
        field.innerHTML = items.map((it) => `<button type="button" class="by-crate" data-br="${it.u}" style="border-color:${it.boss ? "#ffd25a" : z.color}"><span>${it.kind[2]}</span><strong>${esc(it.kind[1])}</strong><small>${Math.max(0, it.hp)} / ${it.max} HP</small><div style="width:100%;height:6px;background:rgba(0,0,0,.25);border-radius:4px;overflow:hidden"><div style="width:${Math.max(0, Math.min(100, (it.hp / it.max) * 100))}%;height:100%;background:${it.boss ? "#ffd25a" : "#67d6a4"}"></div></div></button>`).join("");
      } else {
        items.forEach((it, idx) => {
          const btn = field.children[idx];
          if (!btn) return;
          btn.querySelector("small").textContent = `${Math.max(0, it.hp)} / ${it.max} HP`;
          btn.querySelector("div > div").style.width = `${Math.max(0, Math.min(100, (it.hp / it.max) * 100))}%`;
        });
      }
      note.textContent = lastNote;
    };
    field.onclick = (ev) => {
      const btn = ev.target.closest("[data-br]");
      if (!btn) return;
      const it = items.find((q) => q.u === +btn.dataset.br);
      if (!it) return;
      const broke = hitItem(it, tapDmg(), true);
      ping(broke ? "done" : "blip");
      paint();
    };
    e.querySelector("#ps-boss").onclick = () => {
      if (items.some((q) => q.boss)) return say("A Boss Chest is already in the field!");
      items[0] = spawnItem(true);
      ping("choice");
      paint();
    };
    paint();
    const timer = setInterval(() => {
      const dps = squadDps(b);
      if (dps > 0 && items.length) {
        const target = items.find((q) => q.boss) || items[0];
        if (hitItem(target, Math.max(1, Math.round(dps * 0.4)), true)) ping("done");
        paint();
      }
    }, 400);
    return () => { clearInterval(timer); save(); };
  });
}

export function forgePage(ctx, tab = "gold") {
  const { b, page, esc, ping, save, checkGoals, say, petUrl } = ctx;
  const p = ensureYard(b);
  const tabs = `<div class="dy-tabs"><button type="button" class="${tab === "gold" ? "on" : ""}" data-t="gold">Golden & Rainbow</button><button type="button" class="${tab === "eggs" ? "on" : ""}" data-t="eggs">Exclusive Eggs</button><button type="button" class="${tab === "enchants" ? "on" : ""}" data-t="enchants">Enchants & Potions</button></div>`;

  if (tab === "eggs") {
    const luckMult = (1 + enchantBonus(b, "lucky") / 100) * (p.potOn.luck && p.potions.luck > 0 ? 1.65 : 1) * (1 + (masteryLv(p.mastery.hatch) - 1) * 0.04);
    const rollExclusive = (titanic = false) => {
      const rar = titanic ? (Math.random() < 0.25 ? 4 : 3) : (Math.random() < 0.08 * luckMult ? 4 : Math.random() < 0.32 * luckMult ? 3 : 2);
      const pool = SPECIES.filter((x) => x.r === rar);
      const sp = pool[Math.floor(Math.random() * pool.length)].id;
      const pet = addPet(b, sp);
      if (Math.random() < (titanic ? 0.14 : 0.045) * luckMult) {
        pet.huge = true;
        p.hugeHatched++;
      } else if (Math.random() < (titanic ? 0.35 : 0.15)) {
        pet.gold = true;
      }
      if (p.potOn.luck && p.potions.luck > 0) p.potions.luck--;
      p.mastery.hatch += titanic ? 18 : 8;
      addQuestProgress(b, "hatch", 1);
      return pet;
    };
    const html = `${tabs}<div class="by-jobtop"><strong>Hatchery Mastery Lv.${masteryLv(p.mastery.hatch)}</strong><span>💎 ${p.diamonds} Diamonds · ${b.shells} shells</span></div><div class="by-crates"><button type="button" class="by-crate" id="ex-star" ${p.diamonds >= 90 ? "" : "disabled"}><span>🥚</span><strong>Exclusive Starlight Egg</strong><small>90 💎 · Rare–Legendary + Huge chance</small></button><button type="button" class="by-crate" id="ex-tit" ${p.diamonds >= 280 ? "" : "disabled"}><span>🌟</span><strong>Titanic Reef Egg</strong><small>280 💎 · Epic+ + High Gold/Huge</small></button><button type="button" class="by-crate" id="ex-shell" ${b.shells >= 900 ? "" : "disabled"}><span>🐚</span><strong>Shell Mystery Egg</strong><small>900 shells · Starlight Egg roll</small></button></div>`;
    page("Exclusive Hatchery", html, (e) => {
      e.querySelectorAll("[data-t]").forEach((x) => (x.onclick = () => forgePage(ctx, x.dataset.t)));
      const showHatch = (pet) => { save(); ping("done"); checkGoals(); say(`Hatched ${petLabel(pet)}!`); forgePage(ctx, "eggs"); };
      e.querySelector("#ex-star").onclick = () => { if (p.diamonds < 90) return; p.diamonds -= 90; showHatch(rollExclusive(false)); };
      e.querySelector("#ex-tit").onclick = () => { if (p.diamonds < 280) return; p.diamonds -= 280; showHatch(rollExclusive(true)); };
      e.querySelector("#ex-shell").onclick = () => { if (b.shells < 900) return; b.shells -= 900; showHatch(rollExclusive(false)); };
    });
    return;
  }

  if (tab === "enchants") {
    const owned = Object.entries(p.enchants).filter(([, n]) => n > 0);
    const html = `${tabs}<div class="by-jobtop"><strong>Equipped Enchants (${p.eqEnchants.length}/3)</strong><span>💎 ${p.diamonds} Diamonds · Mastery Lv.${masteryLv(p.mastery.enchant)}</span><button class="btn btn-accent" type="button" id="en-roll" ${p.diamonds >= 40 ? "" : "disabled"}>Roll Book (40 💎)</button></div><h3>Potions</h3><div class="by-list">${[["dmg", "Damage Potion (+60% DPS)", "⚔️", 35], ["coins", "Coins Potion (+75% Shells)", "🪙", 35], ["luck", "Lucky Potion (+65% Huge/Rare)", "🍀", 45]].map(([k, lbl, ic, cost]) => `<div><i>${ic}</i><span><strong>${lbl}</strong><small>Stock: ${p.potions[k] || 0}</small></span><button class="btn${p.potOn[k] ? " btn-accent" : ""}" type="button" data-ptog="${k}">${p.potOn[k] ? "Active" : "Paused"}</button><button class="btn" type="button" data-pbuy="${k}" data-pc="${cost}" ${p.diamonds >= cost ? "" : "disabled"}>Buy (${cost} 💎)</button></div>`).join("")}</div><h3>Enchant Books</h3><div class="by-list">${owned.length ? owned.map(([key, count]) => {
      const [id, tierStr] = key.split("_"), tier = +tierStr || 1, def = ENCHANTS.find((q) => q[0] === id);
      const eq = p.eqEnchants.includes(key);
      return `<div><i>${def[2]}</i><span><strong>${def[1]} Tier ${["I", "II", "III"][tier - 1]} (×${count})</strong><small>${def[3]} (+${def[4][tier - 1]}%)</small></span><button class="btn${eq ? " btn-accent" : ""}" type="button" data-eeq="${key}">${eq ? "Unequip" : "Equip"}</button>${tier < 3 && count >= 2 ? `<button class="btn" type="button" data-eup="${key}">Upgrade (2→1)</button>` : ""}</div>`;
    }).join("") : "<p class=\"muted\">No Enchant Books yet. Roll one above or smash Breakables!</p>"}</div>`;
    page("Enchants & Potions", html, (e) => {
      e.querySelectorAll("[data-t]").forEach((x) => (x.onclick = () => forgePage(ctx, x.dataset.t)));
      e.querySelector("#en-roll").onclick = () => {
        if (p.diamonds < 40) return;
        p.diamonds -= 40;
        const def = ENCHANTS[Math.floor(Math.random() * ENCHANTS.length)];
        const k = `${def[0]}_1`;
        p.enchants[k] = (p.enchants[k] || 0) + 1;
        p.mastery.enchant += 6;
        save(); ping("done"); say(`Got ${def[1]} I!`); forgePage(ctx, "enchants");
      };
      e.querySelectorAll("[data-ptog]").forEach((x) => (x.onclick = () => { const k = x.dataset.ptog; p.potOn[k] = !p.potOn[k]; save(); ping("blip"); forgePage(ctx, "enchants"); }));
      e.querySelectorAll("[data-pbuy]").forEach((x) => (x.onclick = () => { const k = x.dataset.pbuy, c = +x.dataset.pc; if (p.diamonds < c) return; p.diamonds -= c; p.potions[k] = (p.potions[k] || 0) + 2; save(); ping("done"); forgePage(ctx, "enchants"); }));
      e.querySelectorAll("[data-eeq]").forEach((x) => (x.onclick = () => {
        const k = x.dataset.eeq, eid = k.split("_")[0];
        if (p.eqEnchants.includes(k)) p.eqEnchants = p.eqEnchants.filter((q) => q !== k);
        else if (p.eqEnchants.some((q) => q.split("_")[0] === eid)) return say("Only one tier of each enchant can be equipped at once.");
        else if (p.eqEnchants.length < 3) { p.eqEnchants.push(k); addQuestProgress(b, "enchant", 1); }
        else return say("All 3 Enchant slots are full.");
        save(); ping("choice"); checkGoals(); forgePage(ctx, "enchants");
      }));
      e.querySelectorAll("[data-eup]").forEach((x) => (x.onclick = () => {
        const k = x.dataset.eup, [id, t] = k.split("_"), tier = +t || 1;
        if ((p.enchants[k] || 0) < 2 || tier >= 3) return;
        p.enchants[k] -= 2;
        if (p.enchants[k] <= 0) { delete p.enchants[k]; p.eqEnchants = p.eqEnchants.filter((q) => q !== k); }
        const nk = `${id}_${tier + 1}`;
        p.enchants[nk] = (p.enchants[nk] || 0) + 1;
        p.mastery.enchant += 12;
        addQuestProgress(b, "enchant", 1);
        save(); ping("done"); checkGoals(); forgePage(ctx, "enchants");
      }));
    });
    return;
  }

  // Golden & Rainbow Forge
  const normCounts = {}, goldCounts = {};
  for (const pet of b.pets) {
    if (!pet.gold && !pet.rainbow) (normCounts[pet.sp] ||= []).push(pet);
    else if (pet.gold && !pet.rainbow) (goldCounts[pet.sp] ||= []).push(pet);
  }
  const normRows = Object.entries(normCounts).filter(([, l]) => l.length >= 3);
  const goldRows = Object.entries(goldCounts).filter(([, l]) => l.length >= 3);
  const html = `${tabs}<div class="by-jobtop"><strong>Forge Mastery Lv.${masteryLv(p.mastery.forge)}</strong><span>Gold: ${p.goldMade} · Rainbow: ${p.rainbowMade}</span></div><h3>Golden Machine (5 free, or 3 + 250 shells)</h3><div class="by-list">${normRows.length ? normRows.map(([sp, l]) => {
    const d = specie(sp);
    return `<div><img src="${petUrl(sp)}" alt=""><span><strong>${esc(d.name)} (×${l.length})</strong><small>Golden = 1.8× DPS & Shell mult</small></span>${l.length >= 5 ? `<button class="btn btn-accent" type="button" data-mg="${sp}" data-n="5">Fuse 5</button>` : ""}<button class="btn" type="button" data-mg="${sp}" data-n="3" ${b.shells >= 250 ? "" : "disabled"}>Fuse 3 + 250s</button></div>`;
  }).join("") : "<p class=\"muted\">Need at least 3 matching normal critters to forge Golden.</p>"}</div><h3>Rainbow Machine (5 Golden free, or 3 + 800 shells)</h3><div class="by-list">${goldRows.length ? goldRows.map(([sp, l]) => {
    const d = specie(sp);
    return `<div><img src="${petUrl(sp)}" alt=""><span><strong>Golden ${esc(d.name)} (×${l.length})</strong><small>Rainbow = 3.2× DPS & Shell mult</small></span>${l.length >= 5 ? `<button class="btn btn-accent" type="button" data-mr="${sp}" data-n="5">Fuse 5</button>` : ""}<button class="btn" type="button" data-mr="${sp}" data-n="3" ${b.shells >= 800 ? "" : "disabled"}>Fuse 3 + 800s</button></div>`;
  }).join("") : "<p class=\"muted\">Need at least 3 matching Golden critters to forge Rainbow.</p>"}</div>`;
  page("Golden & Rainbow Forge", html, (e) => {
    e.querySelectorAll("[data-t]").forEach((x) => (x.onclick = () => forgePage(ctx, x.dataset.t)));
    const fuse = (sp, n, cost, toRainbow) => {
      if (cost && b.shells < cost) return;
      const pool = b.pets.filter((q) => q.sp === sp && (toRainbow ? q.gold && !q.rainbow : !q.gold && !q.rainbow));
      if (pool.length < n) return;
      const vScore = (q) => (q.huge ? 8 : 0) + (q.eclipse ? 4 : 0) + (q.moon ? 2 : 0) + (q.prism ? 1 : 0);
      pool.sort((a, c) => vScore(a) - vScore(c));
      if (cost) b.shells -= cost;
      const drop = new Set(pool.slice(0, n - 1).map((q) => q.id));
      const keep = pool[n - 1];
      if (toRainbow) { keep.gold = false; keep.rainbow = true; p.rainbowMade++; }
      else { keep.gold = true; p.goldMade++; }
      b.pets = b.pets.filter((q) => !drop.has(q.id));
      if (drop.has(b.active)) b.active = keep.id;
      p.mastery.forge += toRainbow ? 25 : 10;
      addQuestProgress(b, "forge", 1);
      equipBestSquad(b);
      save(); ping("done"); checkGoals(); say(`Forged ${petLabel(keep)}!`); forgePage(ctx, "gold");
    };
    e.querySelectorAll("[data-mg]").forEach((x) => (x.onclick = () => fuse(x.dataset.mg, +x.dataset.n, +x.dataset.n === 3 ? 250 : 0, false)));
    e.querySelectorAll("[data-mr]").forEach((x) => (x.onclick = () => fuse(x.dataset.mr, +x.dataset.n, +x.dataset.n === 3 ? 800 : 0, true)));
  });
}

export function shrinePage(ctx, tab = "rank") {
  const { b, page, esc, ping, save, checkGoals, say } = ctx;
  const p = ensureYard(b);
  const tabs = `<div class="dy-tabs"><button type="button" class="${tab === "rank" ? "on" : ""}" data-t="rank">Rank Quests</button><button type="button" class="${tab === "mastery" ? "on" : ""}" data-t="mastery">Mastery</button><button type="button" class="${tab === "rebirth" ? "on" : ""}" data-t="rebirth">Rebirth Shrine</button></div>`;

  if (tab === "mastery") {
    const tracks = [
      ["break", "Breakables Mastery", "⚔️", "+4% Squad DPS per level"],
      ["hatch", "Hatching Mastery", "🥚", "+4% Huge & Rare egg luck per level"],
      ["forge", "Forge Mastery", "🌈", "Tracks Golden & Rainbow crafting"],
      ["enchant", "Enchants Mastery", "📘", "Tracks Enchant rolling & fusing"],
    ];
    const html = `${tabs}<div class="by-list">${tracks.map(([k, name, ic, desc]) => {
      const xp = p.mastery[k] || 0, lv = masteryLv(xp);
      return `<div><i>${ic}</i><span><strong>${name} · Lv.${lv}/25</strong><small>${desc} (${xp} XP)</small></span><em>+${(lv - 1) * 4}%</em></div>`;
    }).join("")}</div>`;
    page("Mastery", html, (e) => e.querySelectorAll("[data-t]").forEach((x) => (x.onclick = () => shrinePage(ctx, x.dataset.t))));
    return;
  }

  if (tab === "rebirth") {
    const can = p.zone >= PS_ZONES.length - 1;
    const html = `${tabs}<div class="by-jobtop"><strong>Rebirths: ${p.rebirths}</strong><span>Bonus: +${p.rebirths * 75}% DPS · +${p.rebirths * 40}% Shells</span></div><p class="muted">Reach Zone 5 (Void Reef) to Rebirth. Rebirthing resets your Zone unlocks back to Zone 1 while keeping all Critters, Diamonds, Enchants, Ranks, Mastery, and Shells — and permanently empowers your entire Squad!</p><button class="btn btn-accent" type="button" id="ps-reb" ${can ? "" : "disabled"}>${can ? `Rebirth #${p.rebirths + 1} (+100 💎)` : "Unlock Void Reef (Zone 5) first"}</button>`;
    page("Rebirth Shrine", html, (e) => {
      e.querySelectorAll("[data-t]").forEach((x) => (x.onclick = () => shrinePage(ctx, x.dataset.t)));
      e.querySelector("#ps-reb").onclick = () => {
        if (!can) return;
        p.rebirths++;
        p.zone = 0;
        p.curZone = 0;
        p.diamonds += 100;
        if (p.rebirths === 1 && p.slots < 8) p.slots++;
        save(); ping("done"); checkGoals(); say(`Rebirth #${p.rebirths} complete!`); shrinePage(ctx, "rebirth");
      };
    });
    return;
  }

  const q = p.quest, done = q.have >= q.need;
  const html = `${tabs}<div class="by-jobtop"><strong>Rank ${p.rank} / 10</strong><span>Squad Slots: ${p.slots}/8 · 💎 ${p.diamonds}</span></div><p class="muted">Complete Rank Quests to earn Diamonds and unlock extra Squad Slots at Ranks 2, 4, 6, 8, and 10.</p><div class="by-list"><div><i>⭐</i><span><strong>${esc(q.label)} (${q.have}/${q.need})</strong><small>Reward: +${q.reward} 💎 & Rank Up</small></span><button class="btn btn-accent" type="button" id="ps-claim" ${done ? "" : "disabled"}>${done ? "Claim & Rank Up" : "In Progress"}</button></div></div>`;
  page("Rank Quests", html, (e) => {
    e.querySelectorAll("[data-t]").forEach((x) => (x.onclick = () => shrinePage(ctx, x.dataset.t)));
    e.querySelector("#ps-claim").onclick = () => {
      if (!done) return;
      p.diamonds += q.reward;
      if (p.rank < 10) {
        p.rank++;
        if (p.rank % 2 === 0 && p.slots < 8) p.slots++;
      }
      p.quest = rollQuest(p.rank);
      equipBestSquad(b);
      save(); ping("done"); checkGoals(); say(`Ranked up to Rank ${p.rank}!`); shrinePage(ctx, "rank");
    };
  });
}

// --- Merged from bayhotel.js ---
// Moonwake Grand and the Critter Show, opened from Moonwake Bay.
const rt = (id) => ROOM_TYPES.find((x) => x[0] === id);

export function hotelPage(ctx, tab = "desk", sel = null) {
  const { b, page, say, ping, save, pay, checkGoals, esc } = ctx, h = ensureHotel(b); tick(h); const now = Date.now(); if (sel && !h.queue.some((g) => g.id === sel)) sel = null; const again = (t = tab, q = sel) => hotelPage(ctx, t, q), sig = () => JSON.stringify([h.queue.map((g) => g.id), h.rooms.map((r) => [r.t, !!r.until, !!r.dirty, r.until ? Math.ceil((r.until - Date.now()) / 60000) : 0]), h.bank]);
  const roomBox = (r, i) => { const d = rt(r.t), g = h.queue.find((x) => x.id === sel), free = !r.until && !r.dirty, fit = g && free && g.want === r.t; return `<button type="button" class="ho-room${r.until ? " busy" : r.dirty ? " dirty" : ""}${fit ? " fit" : ""}" data-room="${i}"><b>${d[4]}</b><strong>${esc(d[1])}</strong><small>${r.until ? `${esc(r.guest)}, ${Math.max(1, Math.ceil((r.until - now) / 60000))} min` : r.dirty ? "Needs cleaning, tap" : g ? `Pays ${payFor(h, r, g.want === r.t)}` : "Ready"}</small></button>`; };
  const body = tab === "desk" ? `<div class="ho-top"><span>${"★".repeat(Math.floor(stars(h)))}${stars(h) % 1 ? "½" : ""} <small>${stars(h)} stars</small></span><span>${h.served} stay${h.served === 1 ? "" : "s"}</span><button class="btn btn-accent" type="button" id="ho-bank" ${h.bank ? "" : "disabled"}>Collect ${h.bank} shells</button></div><h3>Front desk</h3>${h.queue.length ? `<div class="ho-queue">${h.queue.map((g) => `<button type="button" class="${g.id === sel ? "on" : ""}" data-g="${g.id}"><strong>${esc(g.name)}</strong><small>Wants ${rt(g.want)[4]} ${esc(rt(g.want)[1])}</small></button>`).join("")}</div><p class="muted">Pick a guest, then a room. The room they asked for pays 20% more and raises your stars.</p>` : `<p class="muted">Nobody's waiting. A guest will arrive soon.</p>`}<h3>Rooms ${h.rooms.length}/${h.slots}</h3>${h.rooms.length ? `<div class="ho-rooms">${h.rooms.map(roomBox).join("")}</div>` : `<p>No rooms yet. Open the Build tab.</p>`}` : tab === "build" ? `<p class="muted">You have ${b.shells} shells. Each stay lasts ${STAY / 60} minutes.</p><h3>Add a room</h3><div class="by-list">${ROOM_TYPES.map((d) => `<div><i>${d[4]}</i><span><strong>${esc(d[1])}</strong><small>About ${d[3]} shells a stay</small></span><button class="btn btn-accent" type="button" data-add="${d[0]}" ${h.rooms.length < h.slots && b.shells >= d[2] ? "" : "disabled"}>${d[2]}</button></div>`).join("")}</div>${h.slots < MAX_ROOMS ? `<h3>Expand</h3><div class="by-list"><div><i>🏗️</i><span><strong>New room slot</strong><small>${h.slots}/${MAX_ROOMS} slots</small></span><button class="btn btn-accent" type="button" id="ho-slot" ${b.shells >= slotCost(h.slots) ? "" : "disabled"}>${slotCost(h.slots)}</button></div></div>` : ""}${h.rooms.length ? `<h3>Upgrade rooms</h3><div class="by-list">${h.rooms.map((r, i) => { const u = upgradeRoom(h, i), d = rt(r.t); return `<div><i>${d[4]}</i><span><strong>${esc(d[1])}</strong><small>${u ? `Becomes ${esc(rt(u.to)[1])}` : r.until ? "Occupied" : "Top of the line"}</small></span>${u ? `<button class="btn" type="button" data-upg="${i}" ${b.shells >= u.cost ? "" : "disabled"}>${u.cost}</button>` : ""}</div>`; }).join("")}</div>` : ""}` : `<p class="muted">You have ${b.shells} shells. The Concierge is what keeps the hotel earning while you're away, at half pay for up to 3 hours.</p><div class="by-list">${Object.entries(STAFF).map(([k, d]) => { const n = h.staff[k] || 0, c = STAFF_COST[n]; return `<div><i>🧑‍💼</i><span><strong>${esc(d[0])} ${n}/3</strong><small>${esc(d[1])}</small></span><button class="btn btn-accent" type="button" data-staff="${k}" ${n < 3 && b.shells >= c ? "" : "disabled"}>${n < 3 ? c : "Maxed"}</button></div>`; }).join("")}</div>`;
  page("The Moonwake Grand", `<div class="dy-tabs">${[["desk", "Front Desk"], ["build", "Build"], ["staff", "Staff"]].map(([k, l]) => `<button type="button" class="${k === tab ? "on" : ""}" data-t="${k}">${l}</button>`).join("")}</div>${body}`, (e) => { e.querySelectorAll("[data-t]").forEach((x) => (x.onclick = () => again(x.dataset.t, null))); e.querySelector("#ho-bank")?.addEventListener("click", () => { const v = pay(b, h.bank); h.bank = 0; save(); ping("done"); say(`Collected ${v} shells`); checkGoals(); again(); }); e.querySelectorAll("[data-g]").forEach((x) => (x.onclick = () => { ping("blip"); again(tab, +x.dataset.g === sel ? null : +x.dataset.g); })); e.querySelectorAll("[data-room]").forEach((x) => (x.onclick = () => { const i = +x.dataset.room, r = h.rooms[i]; if (r.dirty) { clean(h, i); save(); ping("choice"); return again(); } if (sel && assign(h, sel, i)) { save(); ping("done"); checkGoals(); return again(tab, null); } })); e.querySelectorAll("[data-add]").forEach((x) => (x.onclick = () => { const d = rt(x.dataset.add); if (b.shells < d[2] || !buildRoom(h, d[0])) return; b.shells -= d[2]; save(); ping("done"); checkGoals(); again(); })); e.querySelector("#ho-slot")?.addEventListener("click", () => { const c = slotCost(h.slots); if (b.shells < c || h.slots >= MAX_ROOMS) return; b.shells -= c; h.slots++; save(); ping("done"); again(); }); e.querySelectorAll("[data-upg]").forEach((x) => (x.onclick = () => { const i = +x.dataset.upg, u = upgradeRoom(h, i); if (!u || b.shells < u.cost) return; b.shells -= u.cost; h.rooms[i].t = u.to; save(); ping("done"); checkGoals(); again(); })); e.querySelectorAll("[data-staff]").forEach((x) => (x.onclick = () => { const k = x.dataset.staff, n = h.staff[k] || 0; if (n >= 3 || b.shells < STAFF_COST[n]) return; b.shells -= STAFF_COST[n]; h.staff[k] = n + 1; save(); ping("done"); again(); })); let was = sig(); const iv = setInterval(() => { tick(h); const n = sig(); if (n !== was) { was = n; save(); again(); } }, 1000); return () => clearInterval(iv); });
}

const SHOW_MOVES = [["Spin", "🌀", "#5ab0ff"], ["Hop", "⬆️", "#67d6a4"], ["Wave", "👋", "#ffc84a"], ["Bow", "🎀", "#ff8fb4"]];
export function showPage(ctx) { const { b, page, say, ping, save, pay, checkGoals, esc, petUrl } = ctx, p = activePet(b), record = (v) => v && typeof v === "object" && !Array.isArray(v); b.show = record(b.show) ? b.show : {}; b.show.best = Number.isFinite(b.show.best) ? Math.max(0, Math.min(100, Math.floor(b.show.best))) : 0; b.show.ribbons = record(b.show.ribbons) ? b.show.ribbons : {}; for (const [name] of RIBBONS) b.show.ribbons[name] = b.show.ribbons[name] ? 1 : 0; if (!p) { page("Critter Show", `<p>You need a critter to enter. Adopt one at the Tidepool Shelter first.</p>`); return; } const d = specie(p.sp), lv = petLevel(p).level, spare = lv >= 15 ? 2 : lv >= 8 ? 1 : 0;
  page("Critter Show", `<div class="sh-stage"><img src="${ctx.petUrl(p.sp, p.moon)}" alt="" id="sh-pet"><strong>${p.moon ? "Moonlit " : ""}${esc(d.name)}, level ${lv}</strong><small>${spare ? `Experience forgives ${spare} slip${spare > 1 ? "s" : ""}` : "Level 8 forgives one slip"}</small></div><p class="sh-msg" id="sh-msg" aria-live="polite">Watch the routine, then repeat it.</p><div class="sh-pads">${SHOW_MOVES.map((m, i) => `<button type="button" data-m="${i}" style="--c:${m[2]}" disabled><b>${m[1]}</b>${m[0]}</button>`).join("")}</div><div class="sh-acts"><button class="btn btn-accent" type="button" id="sh-go">Start the routine</button></div><div class="sh-rib">${RIBBONS.map((r) => `<span class="${b.show.ribbons[r[0]] ? "on" : ""}"><strong>${esc(r[0])}</strong><small>${r[1]} tricks</small></span>`).join("")}</div><p class="muted">Best routine: ${b.show.best} tricks</p>`, (e) => { let seq = [], at = 0, on = false, slips = spare, dead = false; const timers = [], later = (f, n) => timers.push(setTimeout(() => { if (!dead) f(); }, n)), pads = [...e.querySelectorAll("[data-m]")], msg = e.querySelector("#sh-msg"), go = e.querySelector("#sh-go"), pet = e.querySelector("#sh-pet"), flash = (i, n = 300) => { pads[i].classList.add("lit"); pet.dataset.m = SHOW_MOVES[i][0]; pet.classList.remove("do"); void pet.offsetWidth; pet.classList.add("do"); later(() => pads[i].classList.remove("lit"), n); }, lock = (v) => { on = !v; pads.forEach((x) => (x.disabled = v)); };
    const play = () => { lock(true); at = 0; msg.textContent = `Watch: ${seq.length} trick${seq.length > 1 ? "s" : ""}`; const gapMs = Math.max(310, 620 - seq.length * 24); seq.forEach((m, i) => later(() => { flash(m, gapMs * .62); ping("blip"); }, 450 + i * gapMs)); later(() => { lock(false); msg.textContent = "Your turn!"; }, 450 + seq.length * gapMs); }, grow = () => { seq.push(Math.floor(Math.random() * SHOW_MOVES.length)); play(); };
    const end = () => { lock(true); const n = seq.length - 1; b.show.best = Math.max(b.show.best, n); let cash = 0; const got = []; for (const r of RIBBONS) if (n >= r[1] && !b.show.ribbons[r[0]]) { b.show.ribbons[r[0]] = 1; cash += r[2]; got.push(r[0]); } if (n >= 3 && !b.day.show) { b.day.show = 1; cash += 20 + n * 6; } const v = cash ? pay(b, cash) : 0; p.xp = (p.xp || 0) + n; save(); ping(n >= 4 ? "done" : "close"); checkGoals(); msg.textContent = `${n} trick${n === 1 ? "" : "s"}${got.length ? `. You won the ${got.join(" and ")}!` : ""}${v ? ` +${v} shells` : ""}`; e.querySelectorAll(".sh-rib span").forEach((x, i) => x.classList.toggle("on", !!b.show.ribbons[RIBBONS[i][0]])); go.hidden = false; go.textContent = "Perform again"; };
    go.onclick = () => { go.hidden = true; seq = []; slips = spare; grow(); }; pads.forEach((x, i) => (x.onclick = () => { if (!on) return; flash(i, 180); if (seq[at] !== i) { if (slips > 0) { slips--; msg.textContent = "A little slip! Watch again."; ping("close"); return later(play, 650); } return end(); } ping("choice"); at++; if (at >= seq.length) { lock(true); msg.textContent = "The crowd loves it!"; later(grow, 620); } })); e.__show = { get seq() { return seq; }, get on() { return on; } }; return () => { dead = true; timers.forEach(clearTimeout); }; }); }
