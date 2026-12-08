// Pet Row: a bustling lantern-lit promenade of 16+ pet-house storefronts, roaming pets,
// Wishing Fountain, District Passport, Pet Salon, Talent Stage, and Treat Bakery Cart.
import { esc, keepTabIn, today } from "../util.js";
import { petUrl, petSvg } from "../xmas/art.js";
import { xs, loadXmas, save as saveXmas, addEgg, petLevel, petStage } from "../xmas/core.js";
import { species } from "../xmas/data.js";
import { createPetHallActivities, PET_HALLS, HALL_W, HALL_H, HALL_EXIT, HALL_WALLS } from "./petrow-halls.js";
import { HABITATS } from "./petrow-conservatory.js";
import { awardCompanionXp, countPetRowVisits, dailyRescue, petAcquiredAt, petRowSearch, petRowState } from "./petrow-state.js";
import { greenhouseBeds } from "./petrow-greenhouse.js";
import { createPlazaKiosks } from "./petrow-plaza.js";

const SHOP_W = 240, SHOP_H = 172, PITCH = 292, LEFT = 40;
const ROW_TOP = [12, 326];
const VIEW_W = 780, VIEW_H = 560;

const HALL_DECOR = {
  archive: ["📚", "🔬", "💎", "🖼️"],
  lodge: ["🗺️", "🎒", "🔭", "📚"],
  academy: ["🥏", "🚩", "🪴", "🏆"],
  greenhouse: ["🌻", "🥣", "🧺", "🌿"],
  conservatory: ["🍄", "🐚", "☁️", "🎟️"],
};

const CAT_MAP = {
  cats: "furry", pups: "furry", burrow: "furry", barn: "furry", foxes: "furry", pouch: "furry", primates: "furry", deer: "furry", bears: "furry", sloths: "furry", otters: "furry", camelids: "furry", redpandas: "furry", savanna: "furry", platypus: "furry", lemurs: "furry", bunnies: "furry", hedgehogs: "furry", raccoons: "furry", mustelids: "furry", squirrels: "furry", capybaras: "furry",
  reef: "aquatic", turtles: "aquatic", cephalopods: "aquatic", crabs: "aquatic", penguins: "aquatic", sharks: "aquatic", sealions: "aquatic", seahorses: "aquatic", cetaceans: "aquatic", axolotls: "aquatic", jellyfish: "aquatic", corals: "aquatic", octopuses: "aquatic", koi: "aquatic", seals: "aquatic",
  birdhouse: "avian", bats: "avian", raptors: "avian", peafowl: "avian", songbirds: "avian", owls: "avian", flamingos: "avian", puffins: "avian", toucans: "avian", butterflies: "avian", waterfowl: "avian", bees: "avian", kingfishers: "avian", hummingbirds: "avian",
  reptilehouse: "reptile", grotto: "reptile", glow: "reptile", beetles: "reptile", chameleons: "reptile", frogs: "reptile", snails: "reptile", fireflies: "reptile",
  amber: "mythic", mythic: "mythic", unicorns: "mythic", dragons: "mythic", sprites: "mythic", dinos: "mythic", phoenixes: "mythic",
};

const PASSPORT_MILESTONES = [
  { id: "p10",  need: 10,  label: "🐾 Street Stroller (10 friends)",      mon: 80,  bells: 25 },
  { id: "p25",  need: 25,  label: "🏮 Lantern Friend (25 friends)",       mon: 150, bells: 45 },
  { id: "p50",  need: 50,  label: "🎀 Promenade Regular (50 friends)",    mon: 260, bells: 80 },
  { id: "p100", need: 100, label: "👑 Pet Row Patron (100 friends)",      mon: 480, bells: 150 },
  { id: "p160", need: 160, label: "🌟 Menagerie Archivist (160 friends)", mon: 750, bells: 240 },
  { id: "p240", need: 240, label: "💎 Grand Pet Sovereign (240 friends)", mon: 1200, bells: 400 },
  { id: "p350", need: 350, label: "🦊 Twin-World Keeper (350 friends)",  mon: 1800, bells: 600 },
  { id: "p500", need: 500, label: "🏮 Pet Row Legend (500 friends)",     mon: 2600, bells: 900 },
  { id: "p700", need: 700, label: "✨ Celestial Curator (700 friends)",  mon: 3800, bells: 1300 },
  { id: "p900", need: 900, label: "👑 Eternal Menagerie (900 friends)",  mon: 5500, bells: 2000 },
];

const TREATS = [
  { id: "biscuit", name: "Honey Biscuit",   icon: "🍪", cost: 12, xp: 14, joy: 18, bells: 6 },
  { id: "tart",    name: "Star-Berry Tart", icon: "🍓", cost: 20, xp: 24, joy: 28, bells: 10 },
  { id: "kelp",    name: "Moon-Kelp Chew",  icon: "🌿", cost: 28, xp: 34, joy: 35, bells: 15 },
  { id: "milk",    name: "Yuzu Cream Milk", icon: "🥛", cost: 35, xp: 44, joy: 45, bells: 20 },
  { id: "truffle", name: "Royal Truffle",   icon: "🍄", cost: 50, xp: 68, joy: 60, bells: 32 },
];

export function enterPetRow(o) {
  const { root, s, drawFox, fur, tailsN, toast, ping, save, hud, onLeave, onVisit, shops, from } = o;

  const box = document.createElement("div");
  box.className = "rm rm-explore";
  box.tabIndex = -1;
  box.innerHTML = `
    <div style="position:relative;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;background:radial-gradient(circle at top,#34305c,#100e1e);padding:8px 12px;box-sizing:border-box;overflow:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;width:100%;max-width:860px;margin-bottom:6px;color:#fff;gap:6px;flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          <strong data-place style="font-size:15px">🏮 Pet Row Promenade</strong>
          <span class="pill" data-total></span>
          <span class="pill" data-mon></span>
          <span class="pill" data-bells></span>
        </div>
        <div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap">
          <button type="button" class="btn btn-sm btn-accent" data-kiosk="passport">🛂 Passport</button>
          <button type="button" class="btn btn-sm" data-kiosk="journal">📖 Collection Journal</button>
          <a class="btn btn-sm" href="#xmas/pets">Variant coats</a>
          <button type="button" class="btn btn-sm" data-kiosk="flock">💖 My Flock</button>
          <button type="button" class="btn btn-sm" data-kiosk="fountain">⛲ Fountain</button>
          <button type="button" class="btn btn-sm" data-kiosk="salon">🎀 Salon</button>
          <button type="button" class="btn btn-sm" data-kiosk="stage">🏆 Talent</button>
          <button type="button" class="btn btn-sm" data-kiosk="bakery">🥐 Treats</button>
          <button type="button" class="btn btn-sm" data-kiosk="raffle">🎟️ Raffle</button>
          <button type="button" class="btn btn-sm" data-kiosk="rescue">🏡 Rescue</button>
          <button type="button" class="btn btn-sm" data-kiosk="parade">🎊 Parade</button>
          <button type="button" class="btn btn-sm" data-kiosk="badges">🎖️ Badges</button>
          <button type="button" class="btn btn-sm" data-kiosk="photo">📸 Photo</button>
          <button type="button" class="btn btn-sm" data-kiosk="incubator">🥚 Incubator</button>
          <button type="button" class="btn btn-sm" data-kiosk="expeditions">🧭 Expeditions</button>
          <button type="button" class="btn btn-sm" data-kiosk="trivia">🃏 Trivia</button>
          <button type="button" class="btn btn-sm" data-kiosk="studio">🎨 Studio</button>
          <button type="button" class="btn btn-sm" data-kiosk="streak">🔥 Streak</button>
          <button type="button" class="btn btn-sm" data-kiosk="milestones">🏆 Milestones</button>
          <button type="button" class="btn btn-sm" data-kiosk="jukebox">🎶 Jukebox</button>
          <button type="button" class="btn btn-sm" data-kiosk="picnic">🧺 Picnic</button>
          <button type="button" class="btn btn-sm" data-kiosk="fortune">🔮 Fortune</button>
          <button type="button" class="btn btn-sm" data-kiosk="postcards">📬 Postcards</button>
          <button type="button" class="btn btn-sm" data-kiosk="almanac">🕰️ Almanac</button>
          <button type="button" class="btn btn-sm" data-kiosk="carnival">🎪 Carnival</button>
          <button type="button" class="btn btn-sm" data-kiosk="gift">🎁 Gift</button>
          <button type="button" class="btn btn-sm" data-kiosk="overview">📊 Overview</button>
          <button type="button" class="btn btn-sm" data-sky>🌙 Dusk</button>
          <button type="button" class="btn btn-sm" data-out>Exit (Esc)</button>
        </div>
      </div>
      <div style="position:relative;width:min(100%,820px,calc((100dvh - 310px)*1.66));min-width:min(100%,280px);aspect-ratio:${VIEW_W}/${VIEW_H};flex:none">
        <canvas width="${VIEW_W}" height="${VIEW_H}" aria-label="Pet Row, a bustling street of pet shops" style="width:100%;height:100%;border-radius:14px;border:2px solid #ffd27a;box-shadow:0 18px 46px rgba(0,0,0,.55);background:#b9a58c;cursor:pointer;display:block;touch-action:none"></canvas>
        <div data-modal role="dialog" hidden style="position:absolute;inset:10px;border-radius:12px;background:rgba(18,16,32,.97);border:2px solid #ffd27a;padding:14px;overflow:auto;color:#fff;z-index:4;box-shadow:0 16px 40px rgba(0,0,0,.7)"></div>
      </div>
      <nav class="chips" data-hall-nav aria-label="Pet Row buildings" style="justify-content:center;margin-top:6px">
        ${PET_HALLS.map((h) => `<button type="button" class="chip" data-hall="${h.id}">${h.icon} ${h.name}</button>`).join("")}
      </nav>
      <div data-collection-summary aria-live="polite" style="margin-top:5px;color:#fff;font-size:11.5px;text-align:center"></div>
      <div data-filters style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center;align-items:center;margin-top:6px"></div>
      <nav class="chips" aria-label="Pet shops" style="margin-top:5px;justify-content:center;max-width:860px;max-height:92px;overflow:auto;flex:none"></nav>
      <div data-prompt style="margin-top:4px;min-height:32px;display:flex;align-items:center;justify-content:center;color:#fff;flex:none"></div>
    </div>`;
  root.appendChild(box);

  const $ = (sel) => box.querySelector(sel);
  const cv = $("canvas"), g = cv.getContext("2d"), promptEl = $("[data-prompt]"), modalEl = $("[data-modal]");
  const chipsEl = $('nav[aria-label="Pet shops"]'), filtersEl = $("[data-filters]"), hallNav = $("[data-hall-nav]");

  const cols = Math.max(4, Math.ceil(shops.length / 2));
  const annexX = LEFT + cols * PITCH + 60;
  const halls = PET_HALLS.map((building, index) => {
    const x = annexX + index * 468;
    return { ...building, x, y: 18, w: 408, h: 168, door: { x: x + 204, y: 204 } };
  });
  const streetW = annexX + halls.length * 468;
  const plots = shops.map((h, i) => {
    const x = LEFT + Math.floor(i / 2) * PITCH, y = ROW_TOP[i % 2];
    const ids = [...new Set(h.ids)].filter((id) => species(id));
    const sprites = [...new Set(h.show || [])].filter((id) => species(id)).slice(0, 2).map((id) => { const im = new Image(); im.src = petUrl(id, 1, "happy"); return im; });
    return { ...h, ids, x, y, cat: CAT_MAP[h.slug] || "furry", door: { x: x + SHOP_W / 2, y: y + SHOP_H + 12 }, sprites };
  });

  // Street kiosks run along the central promenade.
  const KIOSKS = [
    { id: "passport", x: 160, y: 247, icon: "🛂", label: "Pet Row Passport & Stamps", col: "#ffd27a" },
    { id: "fountain", x: 460, y: 247, icon: "⛲", label: "Wishing Fountain", col: "#7fe0ff" },
    { id: "salon",    x: 780, y: 247, icon: "🎀", label: "Pet Salon & Grooming", col: "#ff9ed0" },
    { id: "stage",    x: 1120, y: 247, icon: "🏆", label: "Pet Talent Stage", col: "#ffb84d" },
    { id: "bakery",   x: 1460, y: 247, icon: "🥐", label: "Treat Bakery Cart", col: "#a8f08a" },
    { id: "raffle",   x: 1740, y: 247, icon: "🎟️", label: "Mystery Wheel Raffle", col: "#ffd84c" },
    { id: "photo",    x: 2020, y: 247, icon: "📸", label: "Postcard Photo Booth", col: "#c8a8ff" },
    { id: "rescue",      x: 2300, y: 247, icon: "🏡", label: "Stray Rescue Board", col: "#9ef0a8" },
    { id: "parade",      x: 2600, y: 247, icon: "🎊", label: "Companion Parade", col: "#ff9eb8" },
    { id: "incubator",   x: 2920, y: 247, icon: "🥚", label: "Habitat Egg Incubator", col: "#ffe088" },
    { id: "expeditions", x: 3240, y: 247, icon: "🧭", label: "Expedition Board", col: "#7fe0ff" },
    { id: "trivia",      x: 3560, y: 247, icon: "🃏", label: "Daily Pet Trivia", col: "#ffb8dc" },
    { id: "studio",      x: 3880, y: 247, icon: "🎨", label: "Coat & Mood Studio", col: "#c8a8ff" },
    { id: "streak",      x: 4200, y: 247, icon: "🔥", label: "Daily Streak Chest", col: "#ff9858" },
    { id: "milestones",  x: 4520, y: 247, icon: "🏆", label: "Collection Milestones", col: "#ffd84d" },
    { id: "jukebox",     x: 4840, y: 247, icon: "🎶", label: "Promenade Jukebox", col: "#98f0c8" },
    { id: "picnic",      x: 5160, y: 247, icon: "🧺", label: "Group Picnic Basket", col: "#ffb4a4" },
    { id: "fortune",     x: 5480, y: 247, icon: "🔮", label: "Daily Fortune & Omikuji", col: "#d898ff" },
    { id: "postcards",   x: 5800, y: 247, icon: "📬", label: "Postcard Exchange", col: "#88e0ff" },
    { id: "almanac",     x: 6120, y: 247, icon: "🕰️", label: "Grand Almanac", col: "#ffe088" },
    { id: "carnival",    x: 6440, y: 247, icon: "🎪", label: "Acorn Shell Game", col: "#ff88a8" },
  ];

  // 9 glowing Golden Pawprints along the promenade (daily scavenger hunt)
  const PAWPRINTS = [
    { id: 0, x: 290,  y: 222 },
    { id: 1, x: 620,  y: 280 },
    { id: 2, x: 960,  y: 222 },
    { id: 3, x: 1300, y: 280 },
    { id: 4, x: 1620, y: 222 },
    { id: 5, x: 1900, y: 280 },
    { id: 6, x: 2180, y: 222 },
    { id: 7, x: 2480, y: 280 },
    { id: 8, x: 2780, y: 222 },
  ];

  // Ambient strolling pets on the promenade
  const AMBIENT_IDS = ["cats_ginger", "pups_corgi", "fx_fennec", "tu_otter", "po_capybara", "my_kodama"];
  const roamers = AMBIENT_IDS.map((id, i) => {
    const im = new Image(); im.src = petUrl(id, 1, "happy");
    return { id, im, x: 120 + i * 260, y: 227 + (i % 2) * 54, dir: i % 2 ? 1 : -1, spd: 22 + (i % 3) * 8 };
  });

  const start = plots.find((h) => h.slug === from);
  let px = start ? start.door.x : 380, py = start ? start.door.y + 14 : 250, dir = "down", step = 0;
  let petX = px - 26, petY = py + 8, activeIm = null, activeKey = "";
  let alive = true, raf = 0, last = performance.now(), walkTarget = null, camX = 0, camY = 0, hall = null, streetReturn = null, skyMode = 0, filterCat = "all", searchQ = "", shopSort = "default";
  const SKY_LABELS = ["🌙 Dusk", "✨ Night", "☀️ Sunny"];
  const keys = new Set();
  const streetHearts = [];

  const inBox = (x, y, [left, top, width, height]) =>
    x > left - 5 && x < left + width + 5 && y > top - 5 && y < top + height + 5;
  const footprints = [
    ...plots.map(({ x, y }) => [x, y, SHOP_W, SHOP_H]),
    ...halls.map(({ x, y, w, h }) => [x, y, w, h]),
  ];
  const isSolid = (x, y) => hall
    ? x < 22 || x > HALL_W - 22 || y < 22 || y > HALL_H - 22 || HALL_WALLS.some((wall) => inBox(x, y, wall))
    : x < 14 || x > streetW - 14 || y < 193 || y > VIEW_H - 14 || footprints.some((footprint) => inBox(x, y, footprint));

  function ensurePR() {
    const x = xs();
    if (!x) return null;
    return { x, pr: petRowState(x) };
  }

  const catalogIds = [...new Set(plots.flatMap((shop) => shop.ids))];

  function totalProgress() {
    const pets = xs()?.pets;
    return { have: catalogIds.filter((id) => !!pets?.[id]).length, total: catalogIds.length };
  }

  function refreshHeader() {
    const x = xs();
    const { have, total } = totalProgress();
    $("[data-total]").textContent = `🐾 ${have}/${total} friends`;
    $("[data-mon]").textContent = `🪙 ${Number(s.mon || 0).toLocaleString()} mon`;
    $("[data-bells]").textContent = `🔔 ${Number(x?.bells || 0).toLocaleString()} Bells`;
    const pet = x?.pets?.[x.active];
    const stage = pet ? petStage(petLevel(pet).level) : 1;
    const key = pet ? `${x.active}:${stage}:${pet.variant || 0}` : "";
    if (key !== activeKey) {
      activeKey = key;
      activeIm = pet ? new Image() : null;
      if (activeIm) activeIm.src = petUrl(x.active, stage, "happy", "", pet.variant);
    }
  }

  function refreshBar() {
    refreshHeader();
    renderShops();
  }

  function renderShops() {
    const x = xs();
    const { have, total } = totalProgress();
    const started = plots.filter((h) => h.ids.some((id) => !!x?.pets?.[id]) && h.ids.some((id) => !x?.pets?.[id])).length;
    const mastered = plots.filter((h) => h.ids.length > 0 && h.ids.every((id) => !!x?.pets?.[id])).length;
    $(`[data-collection-summary]`).textContent = `Collection: ${have}/${total} pets · ${started} shops in progress · ${mastered} mastered`;
    const cats = [
      ["all", `All (${shops.length})`],
      ["furry", "🐾 Furry"],
      ["aquatic", "🌊 Aquatic"],
      ["reptile", "🦎 Reptile & Bug"],
      ["avian", "🐦 Birds"],
      ["mythic", "🐉 Mythic & Dino"],
      ["todo", "✨ Incomplete"],
      ["started", "📖 Started"],
      ["mastered", "👑 Mastered"],
    ];
    filtersEl.innerHTML = cats.map(([k, lbl]) => `<button type="button" class="chip${filterCat === k ? " on" : ""}" data-cat="${k}" style="font-size:11.5px;padding:3px 9px">${lbl}</button>`).join("")
      + `<button type="button" class="chip" data-hop style="font-size:11.5px;padding:3px 9px;border-color:rgba(255,210,122,.55);color:#ffd27a">🎲 Surprise Shop</button>`
      + `<button type="button" class="chip" data-missing-hop style="font-size:11.5px;padding:3px 9px;border-color:rgba(255,158,184,.65);color:#ffd1df">🎯 Find Missing Pet</button>`
      + `<label style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:#fff">Sort <select data-shop-sort aria-label="Sort Pet Row shops" style="padding:4px 8px;border-radius:99px;border:1px solid rgba(255,255,255,.28);background:#211c35;color:#fff;font-size:11.5px"><option value="default"${shopSort === "default" ? " selected" : ""}>Row order</option><option value="progress"${shopSort === "progress" ? " selected" : ""}>Highest completion</option><option value="name"${shopSort === "name" ? " selected" : ""}>Name</option><option value="size"${shopSort === "size" ? " selected" : ""}>Most species</option></select></label>`
      + `<input type="search" data-search value="${esc(searchQ)}" placeholder="Search shops or pets…" aria-label="Search Pet Row shops or pets" style="padding:3px 9px;border-radius:99px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.12);color:#fff;font-size:11.5px;width:155px;outline:none">`;
    filtersEl.querySelectorAll("[data-cat]").forEach((b) => (b.onclick = () => { filterCat = b.dataset.cat; renderShops(); }));
    const sortSelect = filtersEl.querySelector("[data-shop-sort]");
    if (sortSelect) sortSelect.onchange = () => { shopSort = sortSelect.value; renderChipsOnly(); };
    const hopBtn = filtersEl.querySelector("[data-hop]");
    if (hopBtn) hopBtn.onclick = () => {
      const pets = xs()?.pets;
      const todo = plots.filter((h) => h.ids.some((id) => !pets?.[id]));
      const pool = todo.length ? todo : plots;
      if (pool.length) visit(pool[Math.floor(Math.random() * pool.length)]);
    };
    const missingHop = filtersEl.querySelector("[data-missing-hop]");
    if (missingHop) missingHop.onclick = () => {
      const pets = xs()?.pets;
      const missing = catalogIds.filter((id) => !pets?.[id]);
      if (!missing.length) return toast?.("Your Pet Row collection is complete!");
      const id = missing[Math.floor(Math.random() * missing.length)];
      const shop = plots.find((plot) => plot.ids.includes(id));
      toast?.(`Next to find: ${species(id)?.[1] || id} at ${shop.name}.`);
      visit(shop);
    };
    const sIn = filtersEl.querySelector("[data-search]");
    if (sIn) sIn.oninput = () => {
      searchQ = sIn.value;
      renderChipsOnly();
    };
    renderChipsOnly();
  }

  function renderChipsOnly() {
    const x = xs(), q = searchQ.trim();
    const matches = petRowSearch(q);
    const list = plots.filter((h) => {
      if (q && !matches(h.name) && !h.ids.some((id) => matches(`${species(id)?.[1] || ""} ${x?.pets?.[id]?.name || ""} ${id}`))) return false;
      if (filterCat === "all") return true;
      if (filterCat === "todo") {
        const have = x?.pets ? h.ids.filter((id) => !!x.pets[id]).length : 0;
        return have < h.ids.length;
      }
      if (filterCat === "started") {
        return !!x?.pets && h.ids.some((id) => !!x.pets[id]) && h.ids.some((id) => !x.pets[id]);
      }
      if (filterCat === "mastered") {
        return !!x?.pets && h.ids.length > 0 && h.ids.every((id) => !!x.pets[id]);
      }
      return h.cat === filterCat;
    });
    const ownedCount = (shop) => shop.ids.reduce((count, id) => count + (x?.pets?.[id] ? 1 : 0), 0);
    if (shopSort === "progress") list.sort((a, b) => (ownedCount(b) / Math.max(1, b.ids.length)) - (ownedCount(a) / Math.max(1, a.ids.length)) || a.name.localeCompare(b.name));
    else if (shopSort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    else if (shopSort === "size") list.sort((a, b) => b.ids.length - a.ids.length || a.name.localeCompare(b.name));
    const emptyMessage = q
      ? `No shops or pets match “${esc(searchQ)}”.`
      : filterCat === "started" ? "No shops in progress yet. Collect a pet from any shop to start its set."
        : filterCat === "mastered" ? "No shops mastered yet. Collect every pet in a shop to complete its set."
          : filterCat === "todo" ? "Every shop collection is complete. Use All to browse the full row."
            : "No shops match this filter.";
    chipsEl.innerHTML = list.length
      ? list.map((h) => {
          const have = x?.pets ? h.ids.filter((id) => !!x.pets[id]).length : 0;
          const idx = plots.indexOf(h);
          return `<button type="button" class="chip" data-shop="${idx}">${h.icon} ${esc(h.name)} <small style="opacity:.75">${h.ids.length && have === h.ids.length ? "👑 " : ""}${have}/${h.ids.length}</small></button>`;
        }).join("")
      : `<span class="muted" style="font-size:12px">${emptyMessage}</span>${q || filterCat !== "all" ? ` <button type="button" class="chip" data-clear-shops>Show all shops</button>` : ""}`;
    chipsEl.querySelectorAll("[data-shop]").forEach((b) => (b.onclick = () => visit(plots[+b.dataset.shop])));
    const clear = chipsEl.querySelector("[data-clear-shops]");
    if (clear) clear.onclick = () => { filterCat = "all"; searchQ = ""; renderShops(); };
  }

  let modalTrigger = null;
  function closeModal() {
    modalEl.hidden = true;
    modalEl.innerHTML = "";
    const target = modalTrigger?.isConnected && box.contains(modalTrigger) ? modalTrigger : box;
    modalTrigger = null;
    target.focus({ preventScroll: true });
  }

  function openModal(title, sub, body, bind) {
    keys.clear();
    walkTarget = null;
    if (modalEl.hidden) modalTrigger = document.activeElement;
    modalEl.hidden = false;
    modalEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px">
        <div><h2 style="margin:0;font-size:19px">${title}</h2>${sub ? `<small class="muted">${sub}</small>` : ""}</div>
        <button type="button" class="btn btn-sm" data-close>Close</button>
      </div>
      ${body}`;
    modalEl.scrollTop = 0;
    const close = modalEl.querySelector("[data-close]");
    close.onclick = closeModal;
    close.focus({ preventScroll: true });
    bind?.(modalEl);
  }

  function openPassport() {
    const d = ensurePR();
    if (!d) return toast?.("Loading Pet Row data...");
    const { x, pr } = d;
    const { have, total } = totalProgress();
    const pct = Math.round((have / Math.max(1, total)) * 100);
    const visits = countPetRowVisits(shops, pr.visited);
    const weeklyVisits = countPetRowVisits(shops, pr.weeklyVisited);
    const canStamp = visits >= 3 && !pr.stampDone;
    const routeRewards = [
      { id: "5", need: 5, mon: 300, bells: 100, xp: 75 },
      { id: "10", need: 10, mon: 450, bells: 160, xp: 120 },
      { id: "20", need: 20, mon: 800, bells: 300, xp: 200 },
    ];
    const countMastered = () => plots.filter((h) => {
      const c = h.ids.filter((id) => !!x.pets?.[id]).length;
      return h.ids.length > 0 && c >= Math.ceil(h.ids.length * 0.25);
    }).length;
    const masteredCount = countMastered();
    const stipendMon = masteredCount * 10;
    const canStipend = masteredCount > 0 && pr.stipendDay !== today();

    openModal("🛂 Pet Row District Passport", `${have}/${total} total Pet Row friends (${pct}%) across ${shops.length} shops`, `
      <div style="padding:10px 12px;border-radius:10px;background:rgba(255,210,122,.12);border:1px solid #ffd27a55;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <div><strong>📅 Daily Shop Stamp Rally (${Math.min(3, visits)}/3 shops visited today)</strong><div class="muted" style="font-size:12px">Step inside any 3 different Pet Row shops today for +120 mon &amp; +25 Snowbells!</div></div>
        <button type="button" class="btn btn-sm${canStamp ? " btn-accent" : ""}" id="pr-stamp" ${canStamp ? "" : "disabled"}>${pr.stampDone ? "Claimed ✓" : canStamp ? "Claim +120 mon!" : `${visits}/3 visited`}</button>
      </div>
      <div style="padding:10px 12px;border-radius:10px;background:rgba(127,224,255,.1);border:1px solid #7fe0ff44;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <div><strong>🏅 Daily Mastered-Shop Stipend (${masteredCount}/${shops.length} shops ≥25%)</strong><div class="muted" style="font-size:12px">Earn +10 mon &amp; +5 Snowbells per shop at 25%+ completion!</div></div>
        <button type="button" class="btn btn-sm${canStipend ? " btn-accent" : ""}" id="pr-stipend" ${canStipend ? "" : "disabled"}>${pr.stipendDay === today() ? "Claimed ✓" : masteredCount ? `Claim +${stipendMon} mon!` : "Reach 25% in a shop"}</button>
      </div>
      <div style="padding:10px 12px;border-radius:10px;background:rgba(192,146,255,.1);border:1px solid #c092ff55;margin-bottom:12px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:7px"><div><strong>🗺️ Weekly Grand Loop (${weeklyVisits}/${shops.length} shops)</strong><div class="muted" style="font-size:12px">Explore different Pet Row shops this week and unlock three route rewards.</div></div><span class="pill">Resets Monday</span></div>
        <div style="display:grid;gap:6px">${routeRewards.map((reward) => {
          const claimed = reward.id === "5" ? pr.weeklyRouteClaimed : !!pr.weeklyRouteClaims[reward.id];
          const ready = weeklyVisits >= reward.need && !claimed;
          return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:7px 9px;border-radius:8px;background:rgba(255,255,255,.05)"><span><strong>${reward.need}-Shop Route</strong><small class="muted" style="display:block">+${reward.mon} mon · +${reward.bells} Bells · +${reward.xp} Active XP</small></span><button type="button" class="btn btn-sm${ready ? " btn-accent" : ""}" data-loop="${reward.id}" ${ready ? "" : "disabled"}>${claimed ? "Claimed ✓" : ready ? "Claim reward" : `${Math.min(weeklyVisits, reward.need)}/${reward.need}`}</button></div>`;
        }).join("")}</div>
      </div>
      <div style="display:grid;gap:7px;margin-bottom:14px">
        ${PASSPORT_MILESTONES.map((m) => {
          const got = !!pr.milestones[m.id], can = have >= m.need && !got;
          return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;border-radius:9px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14)">
            <div><strong>${m.label}</strong><div class="muted" style="font-size:12px">+${m.mon} mon &amp; +${m.bells} Snowbells</div></div>
            <button type="button" class="btn btn-sm${can ? " btn-accent" : ""}" data-pm="${m.id}" ${can ? "" : "disabled"}>${got ? "Claimed ✓" : have >= m.need ? "Claim!" : `${have}/${m.need}`}</button>
          </div>`;
        }).join("")}
      </div>
      <h3 style="margin:0 0 8px;font-size:14px">All ${shops.length} Shops</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:7px">
        ${plots.map((h) => {
          const c = h.ids.filter((id) => !!x.pets?.[id]).length;
          return `<button type="button" class="btn" data-jump="${h.slug}" style="justify-content:space-between;text-align:left;padding:8px 10px;height:auto"><span>${h.icon} ${esc(h.name)}</span><strong>${c}/${h.ids.length}</strong></button>`;
        }).join("")}
      </div>`, (el) => {
      const sb = el.querySelector("#pr-stamp");
      if (sb) sb.onclick = () => {
        if (!alive || sb.disabled || !el.contains(sb)) return;
        if (petRowState(x).stampDone || countPetRowVisits(shops, pr.visited) < 3) return openPassport();
        pr.stampDone = 1; s.mon += 120; x.bells = (x.bells || 0) + 25;
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("done");
        toast?.("Stamp Rally Complete! +120 mon & +25 Snowbells!");
        openPassport();
      };
      el.querySelectorAll("[data-loop]").forEach((loopButton) => (loopButton.onclick = () => {
        if (!alive || loopButton.disabled || !el.contains(loopButton)) return;
        const current = petRowState(x);
        const reward = routeRewards.find((item) => item.id === loopButton.dataset.loop);
        const claimed = reward?.id === "5" ? current.weeklyRouteClaimed : !!current.weeklyRouteClaims[reward?.id];
        if (!reward || current.week !== pr.week || claimed || countPetRowVisits(shops, current.weeklyVisited) < reward.need) return openPassport();
        if (reward.id === "5") current.weeklyRouteClaimed = 1;
        else current.weeklyRouteClaims[reward.id] = 1;
        s.mon = (Number(s.mon) || 0) + reward.mon;
        x.bells = (Number(x.bells) || 0) + reward.bells;
        const companion = awardCompanionXp(x, x.active, reward.xp);
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("done");
        toast?.(`Grand Loop ${reward.need}-Shop reward! +${reward.mon} mon, +${reward.bells} Snowbells${companion ? ` & +${reward.xp} Active Pet XP` : ""}!`);
        openPassport();
      }));
      const stB = el.querySelector("#pr-stipend");
      if (stB) stB.onclick = () => {
        if (!alive || stB.disabled || !el.contains(stB)) return;
        const day = today();
        const currentCount = countMastered();
        if (!currentCount || pr.stipendDay === day || currentCount !== masteredCount) return openPassport();
        const stipendBells = currentCount * 5;
        pr.stipendDay = day; s.mon += stipendMon; x.bells = (x.bells || 0) + stipendBells;
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("done");
        toast?.(`Mastered-Shop Stipend! +${stipendMon} mon & +${stipendBells} Snowbells!`);
        openPassport();
      };
      el.querySelectorAll("[data-pm]").forEach((b) => (b.onclick = () => {
        if (!alive || b.disabled || !el.contains(b)) return;
        const m = PASSPORT_MILESTONES.find((q) => q.id === b.dataset.pm);
        if (!m || pr.milestones[m.id] || totalProgress().have < m.need) return openPassport();
        pr.milestones[m.id] = 1; s.mon += m.mon; x.bells = (x.bells || 0) + m.bells;
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("done");
        toast?.(`${m.label} claimed! +${m.mon} mon & +${m.bells} Snowbells!`);
        openPassport();
      }));
      el.querySelectorAll("[data-jump]").forEach((b) => (b.onclick = () => visit({ slug: b.dataset.jump })));
    });
  }

  function openCollectionJournal() {
    const x = xs();
    if (!x) return toast?.("Loading Pet Row data...");
    const { have, total } = totalProgress();
    const incomplete = plots.filter((shop) => shop.ids.some((id) => !x.pets?.[id]));
    openModal("📖 Pet Row Collection Journal", `${have}/${total} species collected · ${incomplete.length} shop sets still in progress`, `
      ${incomplete.length ? `<label style="display:block;margin-bottom:10px">Find a missing species or shop
        <input type="search" data-journal-filter class="field" placeholder="Search missing pets or shops…" aria-label="Search missing Pet Row species or shops">
      </label><p data-journal-results class="muted" aria-live="polite" style="font-size:12px;margin:0 0 8px">Showing ${incomplete.length} incomplete shops</p><div style="display:grid;gap:8px">
        ${incomplete.map((shop) => {
          const owned = shop.ids.filter((id) => !!x.pets?.[id]).length;
          const missing = shop.ids.filter((id) => !x.pets?.[id]);
          const pct = Math.round((owned / Math.max(1, shop.ids.length)) * 100);
          return `<article data-journal-entry="${esc(shop.name)}" style="padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06)">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <strong>${shop.icon} ${esc(shop.name)}</strong><span>${owned}/${shop.ids.length}</span>
              <button type="button" class="btn btn-sm btn-accent" data-journal-shop="${esc(shop.slug)}">Visit shop</button>
            </div>
            <div role="progressbar" aria-label="${esc(shop.name)} collection progress" aria-valuemin="0" aria-valuemax="${shop.ids.length}" aria-valuenow="${owned}" style="height:6px;margin:8px 0;border-radius:99px;background:#ffffff25;overflow:hidden"><div style="width:${pct}%;height:100%;background:#ffd27a"></div></div>
            <details><summary style="cursor:pointer">${missing.length} species to find</summary>
              <ul class="muted" style="margin:6px 0 0;font-size:12px">${missing.map((id) => `<li data-journal-species="${esc(id)}">${esc(species(id)?.[1] || id)}</li>`).join("")}</ul>
            </details>
          </article>`;
        }).join("")}
      </div><p data-journal-empty hidden class="muted" style="text-align:center">No missing pets or shops match that search.</p>` : `<div style="text-align:center;padding:22px"><div style="font-size:48px">👑✨</div><h3>Every Pet Row set is complete!</h3><p class="muted">Your journal is fully filled. Keep exploring variants and the district halls.</p></div>`}`, (el) => {
      el.querySelectorAll("[data-journal-shop]").forEach((button) => (button.onclick = () => {
        if (!alive || !el.contains(button)) return;
        const shop = plots.find((entry) => entry.slug === button.dataset.journalShop);
        if (shop) visit(shop);
      }));
      const filter = el.querySelector("[data-journal-filter]");
      const entries = [...el.querySelectorAll("[data-journal-entry]")].map((entry) => ({
        entry,
        details: entry.querySelector("details"),
        pets: [...entry.querySelectorAll("[data-journal-species]")],
      }));
      const openBeforeSearch = new Map();
      if (filter) filter.oninput = () => {
        const searching = !!filter.value.trim();
        const matches = petRowSearch(filter.value);
        let visible = 0;
        for (const { entry, details, pets } of entries) {
          if (searching && !openBeforeSearch.has(details)) openBeforeSearch.set(details, details.open);
          const shopMatch = matches(entry.dataset.journalEntry);
          let matchingPets = 0;
          for (const pet of pets) {
            pet.hidden = !shopMatch && !matches(`${pet.textContent} ${pet.dataset.journalSpecies}`);
            if (!pet.hidden) matchingPets++;
          }
          entry.hidden = matchingPets === 0;
          if (!entry.hidden) visible++;
          details.querySelector("summary").textContent = matchingPets === pets.length
            ? `${pets.length} species to find`
            : `${matchingPets} of ${pets.length} species match`;
          if (searching && !shopMatch && matchingPets) details.open = true;
          else if (openBeforeSearch.has(details)) details.open = openBeforeSearch.get(details);
        }
        if (!searching) openBeforeSearch.clear();
        el.querySelector("[data-journal-results]").textContent = `Showing ${visible} of ${entries.length} incomplete shops`;
        el.querySelector("[data-journal-empty]").hidden = visible > 0;
      };
    });
  }

  function openFountain() {
    const d = ensurePR();
    if (!d) return;
    const { x, pr } = d;
    const used = pr.fountainDay === today();
    openModal("⛲ Pet Row Wishing Fountain", "Toss 10 mon once a day for Snowbells, lucky mon, or Pet XP!", `
      <div style="text-align:center;padding:16px">
        <div style="font-size:54px;margin-bottom:8px">⛲✨</div>
        <p class="muted" style="max-width:340px;margin:0 auto 14px">The golden fox-and-koi fountain shimmers in the middle of Pet Row. Make a daily wish!</p>
        <button type="button" class="btn btn-accent" id="pr-wish" ${used || (s.mon || 0) < 10 ? "disabled" : ""}>${used ? "Wished today ✓" : "Toss 10 mon & Make a Wish"}</button>
      </div>`, (el) => {
      el.querySelector("#pr-wish").onclick = () => {
        if (pr.fountainDay === today() || (s.mon || 0) < 10) return;
        pr.fountainDay = today();
        s.mon -= 10;
        const roll = Math.random();
        let msg = "";
        if (roll < 0.35) {
          const b = 20 + Math.floor(Math.random() * 25);
          x.bells = (x.bells || 0) + b;
          msg = `The water sparkles! +${b} Snowbells!`;
        } else if (roll < 0.7) {
          const m = 35 + Math.floor(Math.random() * 45);
          s.mon += m;
          msg = `Golden koi ripple! Found +${m} mon!`;
        } else {
          x.bells = (x.bells || 0) + 18;
          const pet = x.pets?.[x.active];
          if (pet) pet.xp = (pet.xp || 0) + 35;
          msg = `Fountain blessing! +18 Snowbells${pet ? " & +35 Active Pet XP" : ""}!`;
        }
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("done");
        toast?.(msg);
        openFountain();
      };
    });
  }

  function openSalon() {
    const d = ensurePR();
    if (!d) return;
    const { x, pr } = d;
    const activeId = x.active;
    const pet = activeId && x.pets?.[activeId];
    const sp = pet ? species(x.active) : null;
    const services = [
      { id: "bath", name: "🫧 Sparkle Bubble Bath (Free 1×/day)", cost: 0, xp: 20, bells: 10, freeDaily: true },
      { id: "ribbon", name: "🎀 Silk Bow & Groom", cost: 15, xp: 32, bells: 16 },
      { id: "royal", name: "👑 Royal Velvet Brushing", cost: 28, xp: 55, bells: 28 },
    ];
    openModal("🎀 Pet Row Salon & Grooming", pet ? `Pampering ${esc(pet.name || sp?.[1] || x.active)}` : "Set an active pet in Winterfest Pets to groom!", `
      ${pet ? `<div style="display:flex;align-items:center;gap:14px;justify-content:center;margin-bottom:12px">
        <div>${petSvg(x.active, petStage(petLevel(pet).level), "love", { size: 92, variant: pet.variant })}</div>
        <div><strong>${esc(pet.name || sp?.[1] || x.active)}</strong><div class="muted">Joy: ${pet.joy || 0}% · XP: ${pet.xp || 0}</div></div>
      </div>` : `<p class="muted" style="text-align:center">No active pet selected yet!</p>`}
      <div style="display:grid;gap:8px">
        ${services.map((sv) => {
          const dis = !pet || (sv.freeDaily && pr.salonDay === today()) || (s.mon || 0) < sv.cost;
          return `<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14)">
            <div><strong>${sv.name}</strong><div class="muted" style="font-size:12px">+${sv.xp} Pet XP · +${sv.bells} Snowbells · 100% Joy</div></div>
            <button type="button" class="btn btn-sm btn-accent" data-sv="${sv.id}" ${dis ? "disabled" : ""}>${sv.cost ? `${sv.cost} mon` : (pr.salonDay === today() ? "Used ✓" : "Free")}</button>
          </div>`;
        }).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-sv]").forEach((b) => (b.onclick = () => {
        if (!b.isConnected) return;
        if (x.active !== activeId || x.pets?.[activeId] !== pet) return openSalon();
        const sv = services.find((q) => q.id === b.dataset.sv);
        if (!sv || !pet || (sv.freeDaily && pr.salonDay === today()) || (s.mon || 0) < sv.cost) return;
        if (sv.freeDaily) pr.salonDay = today();
        if (sv.cost) s.mon -= sv.cost;
        pet.joy = 100; pet.hunger = Math.min(100, (pet.hunger || 0) + 25);
        pet.at = Date.now();
        pet.xp = (pet.xp || 0) + sv.xp;
        x.bells = (x.bells || 0) + sv.bells;
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("done");
        toast?.(`${pet.name || sp?.[1] || x.active} is sparkling! +${sv.xp} XP & +${sv.bells} Snowbells!`);
        openSalon();
      }));
    });
  }

  function openStage() {
    const d = ensurePR();
    if (!d) return;
    const { x, pr } = d;
    const activeId = x.active;
    const pet = activeId && x.pets?.[activeId];
    const sp = pet ? species(x.active) : null;
    const stage = pet ? petStage(petLevel(pet).level) : 1;
    const left = Math.max(0, 3 - (pr.shows || 0));
    const events = [
      { id: "agility", name: "🌀 Agility Hoop Dash", base: 28 },
      { id: "pose",    name: "✨ Cutest Pose Contest", base: 34 },
      { id: "trick",   name: "🎩 Clever Trick Showcase", base: 42 },
      { id: "finale",  name: "🌟 Starlight Grand Finale", base: 55 },
    ];
    openModal("🏆 Pet Row Talent Stage", `${left}/3 rewarded shows left today`, `
      ${pet ? `<div style="text-align:center;margin-bottom:10px">${petSvg(x.active, stage, "happy", { size: 84, variant: pet.variant })}<div><strong>${esc(pet.name || sp?.[1] || x.active)}</strong> (Stage ${stage})</div></div>`
        : `<p class="muted" style="text-align:center">Pick an active pet first in Winterfest → Pets!</p>`}
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:8px">
        ${events.map((ev) => `<button type="button" class="btn btn-accent" data-ev="${ev.id}" ${!pet || !left ? "disabled" : ""} style="height:auto;padding:12px;flex-direction:column;gap:4px">
          <strong>${ev.name}</strong><small style="opacity:.85">Perform for mon &amp; Bells</small>
        </button>`).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-ev]").forEach((b) => (b.onclick = () => {
        if (!b.isConnected) return;
        if (x.active !== activeId || x.pets?.[activeId] !== pet) return openStage();
        const ev = events.find((q) => q.id === b.dataset.ev);
        if (!ev || !pet || x.pets?.[x.active] !== pet || petRowState(x).shows >= 3) return openStage();
        pr.shows = (pr.shows || 0) + 1;
        const rarBonus = { c: 0, r: 8, e: 16, l: 28 }[sp?.[2]] ?? 6;
        const pay = ev.base + petStage(petLevel(pet).level) * 10 + rarBonus + Math.floor(Math.random() * 18);
        const bells = 12 + Math.floor(pay / 4);
        s.mon += pay; x.bells = (x.bells || 0) + bells;
        pet.xp = (pet.xp || 0) + 25;
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("done");
        toast?.(`Standing ovation for ${pet.name || sp?.[1] || x.active}! +${pay} mon, +${bells} Snowbells & +25 XP!`);
        openStage();
      }));
    });
  }

  function openBakery() {
    const d = ensurePR();
    if (!d) return;
    const { x } = d;
    const activeId = x.active;
    const pet = activeId && x.pets?.[activeId];
    const sp = pet ? species(x.active) : null;
    openModal("🥐 Pet Row Treat Bakery Cart", pet ? `Feeding ${esc(pet.name || sp?.[1] || x.active)}` : "Select an active pet to feed treats!", `
      <div style="display:grid;gap:8px">
        ${TREATS.map((tr) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14)">
          <div><strong>${tr.icon} ${tr.name}</strong><div class="muted" style="font-size:12px">+${tr.xp} Pet XP · +${tr.joy}% Joy · +${tr.bells} Snowbells</div></div>
          <button type="button" class="btn btn-sm btn-accent" data-tr="${tr.id}" ${!pet || (s.mon || 0) < tr.cost ? "disabled" : ""}>${tr.cost} mon</button>
        </div>`).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-tr]").forEach((b) => (b.onclick = () => {
        if (!b.isConnected) return;
        if (x.active !== activeId || x.pets?.[activeId] !== pet) return openBakery();
        const tr = TREATS.find((q) => q.id === b.dataset.tr);
        if (!tr || !pet || (s.mon || 0) < tr.cost) return;
        s.mon -= tr.cost;
        pet.xp = (pet.xp || 0) + tr.xp;
        pet.joy = Math.min(100, (pet.joy || 0) + tr.joy);
        pet.hunger = Math.min(100, (pet.hunger || 0) + tr.joy);
        pet.at = Date.now();
        x.bells = (x.bells || 0) + tr.bells;
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("blip");
        toast?.(`Yum! Fed ${pet.name || sp?.[1] || x.active} a ${tr.name} (+${tr.xp} XP, +${tr.bells} Snowbells)!`);
        openBakery();
      }));
    });
  }

  function openRaffle() {
    const d = ensurePR();
    if (!d) return;
    const { x, pr } = d;
    const day = today();
    if (pr.raffleDay !== day) { pr.raffleDay = day; pr.raffleSpins = 0; }
    const left = Math.max(0, 2 - (pr.raffleSpins || 0));
    openModal("🎟️ Pet Row Mystery Wheel", `25 mon per spin · ${left}/2 spins left today`, `
      <div style="text-align:center;padding:12px">
        <div style="font-size:56px;margin-bottom:8px">🎡✨</div>
        <p class="muted" style="max-width:340px;margin:0 auto 14px">Win Snowbell bundles, lucky mon jackpots, Pet XP boosts, or a random Pet Row Egg!</p>
        <button type="button" class="btn btn-accent" id="pr-spin" ${!left || (s.mon || 0) < 25 ? "disabled" : ""}>${left ? "Spin Wheel · 25 mon" : "Come back tomorrow!"}</button>
      </div>`, (el) => {
      el.querySelector("#pr-spin").onclick = () => {
        if (pr.raffleDay !== today() || pr.raffleSpins >= 2 || (s.mon || 0) < 25) return openRaffle();
        pr.raffleSpins = (pr.raffleSpins || 0) + 1;
        s.mon -= 25;
        const r = Math.random();
        let msg = "";
        if (r < 0.3) {
          const b = 35 + Math.floor(Math.random() * 30);
          x.bells = (x.bells || 0) + b;
          msg = `Bell Jackpot! +${b} Snowbells!`;
        } else if (r < 0.6) {
          const m = 55 + Math.floor(Math.random() * 65);
          s.mon += m;
          msg = `Golden Pouch! +${m} mon!`;
        } else if (r < 0.85) {
          x.bells = (x.bells || 0) + 25;
          const pet = x.pets?.[x.active];
          if (pet) pet.xp = (pet.xp || 0) + 50;
          msg = `Starlight Treat! +25 Snowbells${pet ? " & +50 Active Pet XP" : ""}!`;
        } else {
          const rar = Math.random() < 0.35 ? "e" : "r";
          addEgg(rar);
          msg = `${rar === "e" ? "Epic" : "Rare"} Mystery Egg won! Check Winterfest Pets to warm & hatch it!`;
        }
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("done");
        toast?.(msg);
        openRaffle();
      };
    });
  }

  function openParade() {
    const d = ensurePR();
    if (!d) return toast?.("Loading Pet Row data...");
    const { x, pr } = d;
    const pet = x.active && x.pets?.[x.active];
    const visits = countPetRowVisits(shops, pr.visited);
    const done = pr.paradeDay === today();
    const ready = !!pet && visits >= 3 && !done;
    openModal("🎊 Pet Row Companion Parade", `${Math.min(3, visits)}/3 shops visited today`, `
      <div style="text-align:center;padding:12px">
        <div style="font-size:56px;margin-bottom:8px">🏮🐾🎊</div>
        <p class="muted" style="max-width:380px;margin:0 auto 14px">Visit three different shops, then bring your active companion to the promenade parade. The daily procession rewards +80 mon, +25 Snowbells, and +45 Pet XP.</p>
        ${pet ? `<div style="margin-bottom:12px">${petSvg(x.active, petStage(petLevel(pet).level), "happy", { size: 72, variant: pet.variant })}<br><strong>${esc(pet.name || species(x.active)?.[1] || x.active)}</strong></div>` : `<p>Choose an active companion to join the parade.</p>`}
        <button type="button" class="btn btn-accent" id="pr-parade" ${ready ? "" : "disabled"}>${done ? "Paraded today ✓" : visits < 3 ? `Visit ${3 - visits} more shop${3 - visits === 1 ? "" : "s"}` : pet ? "Join today's parade" : "Choose an active pet"}</button>
      </div>`, (el) => {
      el.querySelector("#pr-parade").onclick = () => {
        if (pr.paradeDay === today() || countPetRowVisits(shops, petRowState(x).visited) < 3 || !x.active || !x.pets?.[x.active]) return openParade();
        const companion = x.pets[x.active];
        pr.paradeDay = today();
        s.mon = (Number(s.mon) || 0) + 80;
        x.bells = (Number(x.bells) || 0) + 25;
        companion.xp = (Number(companion.xp) || 0) + 45;
        companion.at = Date.now();
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("done");
        toast?.(`${companion.name || species(x.active)?.[1] || "Your companion"} led the parade! +80 mon, +25 Snowbells & +45 XP!`);
        openParade();
      };
    });
  }

  function openPhoto() {
    const x = xs();
    const { have, total } = totalProgress();
    const pet = x?.active && x?.pets?.[x.active];
    const sp = pet ? species(x.active) : null;
    openModal("📸 Pet Row Souvenir Postcard", "Preview & download a framed postcard from Pet Row Promenade!", `
      <div style="display:flex;flex-direction:column;align-items:center;gap:10px">
        <canvas id="pr-card" width="520" height="300" style="width:100%;max-width:520px;border-radius:12px;border:2px solid #ffd27a;background:#1c1836"></canvas>
        <button type="button" class="btn btn-accent" id="pr-dl">Download Postcard PNG</button>
      </div>`, (el) => {
      const pc = el.querySelector("#pr-card"), pg = pc.getContext("2d"), download = el.querySelector("#pr-dl");
      const companion = pet ? activeIm : null;
      const grad = pg.createLinearGradient(0, 0, 520, 300);
      grad.addColorStop(0, "#2c224c"); grad.addColorStop(1, "#5c3458");
      pg.fillStyle = grad; pg.fillRect(0, 0, 520, 300);
      pg.strokeStyle = "#ffd27a"; pg.lineWidth = 4; pg.strokeRect(10, 10, 500, 280);
      pg.fillStyle = "#b9a58c"; pg.fillRect(14, 210, 492, 76);
      for (let i = 0; i < 8; i++) {
        pg.fillStyle = i % 2 ? "#e8483c" : "#ffb83c";
        pg.beginPath(); pg.arc(46 + i * 62, 46, 10, 0, 7); pg.fill();
      }
      drawFox(pg, 220, 224, "down", 0, fur, tailsN, s.hat, 0, false);
      if (companion?.complete && companion.naturalWidth) {
        pg.drawImage(companion, 265, 186, 56, 56);
      } else if (companion && !companion.complete) {
        download.disabled = true;
        companion.decode().then(() => {
          if (pc.isConnected) pg.drawImage(companion, 265, 186, 56, 56);
        }).catch(() => {}).finally(() => { download.disabled = false; });
      }
      pg.fillStyle = "#ffd27a"; pg.font = "800 22px system-ui"; pg.textAlign = "left";
      pg.fillText("Greetings from Pet Row!", 28, 92);
      pg.fillStyle = "#eef4ff"; pg.font = "600 13px system-ui";
      pg.fillText(`${shops.length} Pet Shops · ${have}/${total} Friends Collected`, 28, 116);
      if (sp) pg.fillText(`Companion: ${pet.name || sp?.[1] || x.active}`, 28, 138);
      pg.fillStyle = "#ffd27a"; pg.font = "700 11px system-ui"; pg.textAlign = "right";
      pg.fillText(today(), 490, 276);
      download.onclick = () => {
        const a = document.createElement("a");
        a.download = "kitsune-pet-row-postcard.png";
        a.href = pc.toDataURL("image/png");
        a.click();
      };
    });
  }

  function openFlock(qText = "", sortBy = "recent", page = 0) {
    const x = xs();
    if (!x) return toast?.("Loading Pet Row data...");
    const all = Object.entries(x.pets || {}).map(([id, p]) => ({ id, p, sp: species(p.sp || id) })).filter((r) => r.sp);
    if (sortBy === "xp") all.sort((a, b) => (b.p.xp || 0) - (a.p.xp || 0));
    else if (sortBy === "name") all.sort((a, b) => (a.p.name || a.sp[1]).localeCompare(b.p.name || b.sp[1]));
    else all.sort((a, b) => petAcquiredAt(b.p) - petAcquiredAt(a.p));
    const q = qText.trim().toLowerCase();
    const list = q ? all.filter((r) => r.sp[1].toLowerCase().includes(q) || (r.p.name || "").toLowerCase().includes(q)) : all;
    const pageSize = 24, pageCount = Math.max(1, Math.ceil(list.length / pageSize));
    page = Math.max(0, Math.min(page, pageCount - 1));
    openModal(`💖 My Flock (${all.length} collected)`, "Switch your active companion, rename favorites, or pet anyone for +3 XP!", `
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:10px">
        <input type="text" inputmode="search" aria-label="Filter your pets" id="fl-q" value="${esc(qText)}" placeholder="Filter your pets…" style="flex:1;min-width:170px;max-width:280px;padding:6px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.1);color:#fff">
        ${[["recent", "Recent"], ["xp", "Top XP"], ["name", "A–Z"]].map(([k, lbl]) =>
          `<button type="button" class="btn btn-sm${sortBy === k ? " btn-accent" : ""}" data-sort="${k}">${lbl}</button>`
        ).join("")}
      </div>
      ${list.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:8px">
        ${list.slice(page * pageSize, (page + 1) * pageSize).map((r) => {
          const isAct = x.active === r.id;
          return `<div style="padding:8px;border-radius:10px;border:1px solid ${isAct ? "#ffd27a" : "rgba(255,255,255,.16)"};background:rgba(255,255,255,.06);text-align:center">
            <div>${petSvg(r.sp[0], petStage(petLevel(r.p).level), "happy", { size: 58, variant: r.p.variant })}</div>
            <strong style="font-size:12.5px;display:block">${esc(r.p.name || r.sp[1])}</strong>
            <small class="muted" style="display:block;margin-bottom:6px">XP ${r.p.xp || 0} · Joy ${r.p.joy || 0}%</small>
            <div style="display:flex;gap:4px;justify-content:center">
              <button type="button" class="btn btn-sm${isAct ? " btn-accent" : ""}" data-act="${r.id}" ${isAct ? "disabled" : ""}>${isAct ? "Active ✓" : "Follow"}</button>
              <button type="button" class="btn btn-sm" data-pat="${r.id}">Pat</button>
              <button type="button" class="btn btn-sm" data-ren="${r.id}" title="Rename">✏️</button>
            </div>
          </div>`;
        }).join("")}
      </div>` : `<p class="muted">No pets match yet — explore Pet Row shops or catch wild pets on the map!</p>`}
      ${pageCount > 1 ? `<nav class="chips" aria-label="Flock pages">
        <button type="button" class="btn btn-sm" data-fl-page="${page - 1}" ${page === 0 ? "disabled" : ""}>Previous</button>
        <span>Page ${page + 1} of ${pageCount}</span>
        <button type="button" class="btn btn-sm" data-fl-page="${page + 1}" ${page + 1 >= pageCount ? "disabled" : ""}>Next</button>
      </nav>` : ""}`, (el) => {
      const inp = el.querySelector("#fl-q");
      if (inp) inp.oninput = (e) => {
        const pos = inp.selectionStart;
        openFlock(e.target.value, sortBy);
        const cur = modalEl.querySelector("#fl-q");
        if (cur && pos != null) { cur.focus(); cur.setSelectionRange(pos, pos); }
      };
      el.querySelectorAll("[data-fl-page]").forEach((b) => (b.onclick = () => openFlock(qText, sortBy, +b.dataset.flPage)));
      el.querySelectorAll("[data-sort]").forEach((b) => (b.onclick = () => openFlock(qText, b.dataset.sort)));
      el.querySelectorAll("[data-act]").forEach((b) => (b.onclick = () => {
        x.active = b.dataset.act;
        saveXmas(); refreshBar(); hud?.(); ping?.("choice");
        toast?.(`${species(x.active)?.[1] || x.active} is now following you!`);
        openFlock(qText, sortBy, page);
      }));
      el.querySelectorAll("[data-pat]").forEach((b) => (b.onclick = () => {
        const p = x.pets?.[b.dataset.pat];
        if (!p) return;
        p.xp = (p.xp || 0) + 3; p.joy = Math.min(100, (p.joy || 0) + 5);
        saveXmas(); ping?.("blip");
        openFlock(qText, sortBy, page);
      }));
      el.querySelectorAll("[data-ren]").forEach((b) => (b.onclick = () => {
        const p = x.pets?.[b.dataset.ren];
        const sp = species(p?.sp || b.dataset.ren);
        if (!p || !sp) return;
        const next = window.prompt(`Rename ${p.name || sp[1]}:`, p.name || sp[1]);
        if (next && next.trim()) {
          p.name = next.trim().slice(0, 24);
          saveXmas(); ping?.("choice");
          openFlock(qText, sortBy, page);
        }
      }));
    });
  }

  function openRescue() {
    const d = ensurePR();
    if (!d) return toast?.("Loading Pet Row data...");
    const { x, pr } = d;
    const day = today();
    const pool = shops.flatMap((h) => (h.show || []).filter((id) => species(id)));
    const previousPicks = pr.rescuePicks;
    const pick = dailyRescue(pr, pool, x.pets, day);
    if (pick !== previousPicks) saveXmas();
    const rescued = (pr.rescued ||= {});
    const stamps = countPetRowVisits(shops, pr.visited);
    const free = stamps >= 3;
    const cost = free ? 0 : 30;
    openModal("🏡 Stray Rescue Board", `3 daily stray friends waiting for a home! ${free ? "3+ Passport stamps today — FREE adoption!" : `Adopt for 30 mon (or FREE with 3+ Passport stamps today: ${stamps}/3).`}`, `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px">
        ${pick.map((id, idx) => {
          const sp = species(id);
          if (!sp) return "";
          const own = !!x.pets?.[id];
          const done = !!rescued[idx];
          return `<div style="padding:12px;border-radius:12px;border:1px solid ${done ? "rgba(158,240,168,.55)" : "rgba(255,255,255,.18)"};background:rgba(255,255,255,.06);text-align:center">
            <div>${petSvg(id, 1, "happy", { size: 72 })}</div>
            <strong style="display:block;font-size:14px">${esc(sp[1])}</strong>
            <small class="muted" style="display:block;margin-bottom:8px">${own ? "Foster for +30 XP & +15 Bells" : "New Friend!"}</small>
            <button type="button" class="btn btn-sm${done ? "" : " btn-accent"}" data-res="${idx}" data-sp="${id}" ${done ? "disabled" : ""}>${done ? "Rescued ✓" : own ? `Foster (${cost} mon)` : `Adopt (${free ? "FREE!" : cost + " mon"})`}</button>
          </div>`;
        }).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-res]").forEach((b) => (b.onclick = () => {
        const idx = b.dataset.res, id = b.dataset.sp, sp = species(id);
        if (pr.rescueDay !== day || day !== today() || pick !== pr.rescuePicks
          || free !== (countPetRowVisits(shops, petRowState(x).visited) >= 3)) return openRescue();
        if (rescued[idx] || !sp || pick[idx] !== id) return;
        if (!free && (s.mon || 0) < cost) return toast?.(`Need ${cost} mon (or 3 Passport stamps today for FREE)!`);
        if (!free) { s.mon -= cost; save(); }
        rescued[idx] = 1;
        if (!x.pets?.[id]) {
          x.pets = x.pets || {};
          x.pets[id] = { sp: id, name: sp[1], xp: 10, joy: 80, hunger: 92, at: Date.now(), born: day };
          if (!x.active) x.active = id;
          toast?.(`🏡 Rescued ${sp[1]}! Welcome to your flock!`);
        } else {
          const p = x.pets[id];
          p.xp = (p.xp || 0) + 30; p.joy = Math.min(100, (p.joy || 0) + 25);
          x.bells = (x.bells || 0) + 15;
          toast?.(`🏡 Fostered ${sp[1]}! +30 XP & +15 Snowbells!`);
        }
        saveXmas(); refreshBar(); hud?.(); ping?.("done");
        openRescue();
      }));
    });
  }

  function openBadges() {
    const d = ensurePR();
    if (!d) return toast?.("Loading Pet Row data...");
    const { x, pr } = d;
    const badgeStats = () => {
      const pets = Object.entries(x.pets || {}).filter(([id, pet]) => pet && species(id));
      const stars = pets.map(([, pet]) => Math.max(1, Math.min(5, Math.floor(Number(pet.stars) || 1))));
      return {
        totalPets: pets.length,
        totalStars: stars.reduce((sum, rank) => sum + rank, 0),
        masteredShops: plots.filter((shop) => shop.ids.length && shop.ids.every((id) => !!x.pets?.[id])).length,
        maxStarPets: stars.filter((rank) => rank === 5).length,
      };
    };
    const stats = badgeStats();
    const { masteredShops, totalStars, maxStarPets } = stats;
    const BADGES = [
      { id: "m1", ok: (current) => current.masteredShops >= 1, label: "👑 First Mastered Shop", desc: "Collect every pet in any 1 Pet Row shop", mon: 150, bells: 50 },
      { id: "m5", ok: (current) => current.masteredShops >= 5, label: "🏆 Five-Shop Sovereign", desc: "Master 5 Pet Row shops", mon: 500, bells: 175 },
      { id: "s50", ok: (current) => current.totalStars >= 50, label: "⭐ 50 Total Pet Stars", desc: "Reach 50 combined ★ across your flock", mon: 200, bells: 70 },
      { id: "s200", ok: (current) => current.totalStars >= 200, label: "🌟 200 Total Pet Stars", desc: "Reach 200 combined ★ across your flock", mon: 600, bells: 220 },
      { id: "max1", ok: (current) => current.maxStarPets >= 1, label: "💎 First ★5 Companion", desc: "Train any pet to ★5 Bond Rank", mon: 120, bells: 45 },
      { id: "p500", ok: (current) => current.totalPets >= 500, label: "🦊 500-Species Collector", desc: "Welcome 500 unique species", mon: 1000, bells: 350 },
    ];
    openModal("🎖️ Pet Row Achievement Badges", `Mastered Shops: ${masteredShops}/${plots.length} · Total Flock Stars: ${totalStars}★ · Max ★5 Pets: ${maxStarPets}`, `
      <div style="display:grid;gap:8px">
        ${BADGES.map((b) => {
          const got = !!pr.badges[b.id], eligible = b.ok(stats), can = eligible && !got;
          return `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;border:1px solid ${got ? "#ffd27a" : "rgba(255,255,255,.16)"};background:rgba(255,255,255,.06)">
            <div><strong>${b.label}</strong><div class="muted" style="font-size:12px">${b.desc} · +${b.mon}m / +${b.bells}B</div></div>
            <button type="button" class="btn btn-sm${can ? " btn-accent" : ""}" data-bg="${b.id}" ${can ? "" : "disabled"}>${got ? "Earned ✓" : eligible ? "Claim!" : "Locked"}</button>
          </div>`;
        }).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-bg]").forEach((btn) => (btn.onclick = () => {
        const b = BADGES.find((q) => q.id === btn.dataset.bg);
        if (!alive || btn.disabled || !el.contains(btn)) return;
        if (!b || !b.ok(badgeStats()) || pr.badges[b.id]) return openBadges();
        pr.badges[b.id] = 1; s.mon += b.mon; x.bells = (x.bells || 0) + b.bells;
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("done");
        toast?.(`${b.label} claimed! +${b.mon} mon & +${b.bells} Snowbells!`);
        openBadges();
      }));
    });
  }

  function openGiftBox() {
    const data = ensurePR();
    if (!data) return toast("Pets are still loading!");
    const { x, pr } = data;
    const day = today();
    const visitedN = countPetRowVisits(shops, pr.visited);
    const bonusMon = 20 + Math.min(130, visitedN * 5);
    const done = pr.giftDay === today();
    openModal("🎁 Daily Promenade Gift Box", "Scales with how many Pet Row shops you've visited today!", `
      <div style="text-align:center;padding:12px">
        <div style="font-size:42px;margin-bottom:8px">🎁</div>
        <p style="margin:0 0 12px">Shops visited today: <strong>${visitedN}</strong> · Reward: <strong>+${bonusMon} mon</strong>, <strong>+15 Snowbells</strong>${x.pets?.[x.active] ? " &amp; <strong>+30 Active XP</strong>" : ""}</p>
        <button type="button" class="btn btn-accent" id="pr-gift-claim" ${done ? "disabled" : ""}>${done ? "Gift Box Claimed Today ✓" : `Open Gift Box (+${bonusMon} mon)`}</button>
      </div>`, (el) => {
      const claim = el.querySelector("#pr-gift-claim");
      claim.onclick = () => {
        if (!alive || claim.disabled || !el.contains(claim)) return;
        if (today() !== day || pr.giftDay === day || countPetRowVisits(shops, petRowState(x).visited) !== visitedN) return openGiftBox();
        pr.giftDay = day;
        s.mon = (Number(s.mon) || 0) + bonusMon;
        x.bells = (Number(x.bells) || 0) + 15;
        const pet = awardCompanionXp(x, x.active, 30);
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("done");
        toast?.(`🎁 Opened! +${bonusMon} mon, +15 Snowbells${pet ? " & +30 Active XP" : ""}!`);
        openGiftBox();
      };
    });
  }

  function openOverview() {
    const data = ensurePR();
    if (!data) return toast("Pets are still loading!");
    const { x, pr } = data;
    const { have, total } = totalProgress();
    openModal(`📊 Pet Row Grand Overview (${have}/${total})`, `Browse all ${shops.length} Pet Row shops.`, `
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:8px">
        ${plots.map((h) => {
          const own = h.ids.filter((id) => !!x?.pets?.[id]).length;
          const vis = !!pr.visited?.[h.slug];
          return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;border:1px solid ${vis ? "#ffd27a" : "rgba(255,255,255,.15)"};background:rgba(255,255,255,.06)">
            <div style="min-width:0">
              <strong style="font-size:12.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${h.icon} ${esc(h.name)}</strong>
              <div class="muted" style="font-size:11.5px">${own}/${h.ids.length} collected ${vis ? "· Visited ✓" : ""}</div>
            </div>
            <button type="button" class="btn btn-sm btn-accent" data-ov-go="${h.slug}">Enter</button>
          </div>`;
        }).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-ov-go]").forEach((btn) => (btn.onclick = () => {
        const target = plots.find((h) => h.slug === btn.dataset.ovGo);
        if (target) { closeModal(); visit(target); }
      }));
    });
  }

  const plaza = createPlazaKiosks({
    ensurePR, openModal, plots, catalogIds, s, toast, ping,
    commit() { save(); saveXmas(); refreshHeader(); refreshBar(); hud?.(); ping?.("choice"); },
  });
  const KIOSK_OPEN = { passport: openPassport, journal: openCollectionJournal, flock: () => openFlock(""), fountain: openFountain, salon: openSalon, stage: openStage, bakery: openBakery, raffle: openRaffle, rescue: openRescue, parade: openParade, badges: openBadges, photo: openPhoto, incubator: plaza.openIncubator, expeditions: plaza.openExpeditions, trivia: plaza.openTrivia, studio: plaza.openStudio, streak: plaza.openStreak, milestones: plaza.openMilestones, jukebox: plaza.openJukebox, picnic: plaza.openPicnic, fortune: plaza.openFortune, postcards: plaza.openPostcards, almanac: plaza.openAlmanac, carnival: plaza.openCarnival, gift: openGiftBox, overview: openOverview };

  const habitatGroups = new Map([
    ...["kit", "bunny", "ermine", "fawn", "cub", "cat", "arcticfox", "snowleopard", "snowhare", "caribou"].map((id) => [id, "furry"]),
    ...["yeti", "dragon", "spirit", "ninefox", "winternine", "frostwyrm"].map((id) => [id, "mythic"]),
    ...["penguin", "narwhal", "walrus"].map((id) => [id, "aquatic"]),
    ...["robin", "owl", "celestialowl", "puffin"].map((id) => [id, "avian"]),
    ...plots.flatMap(({ ids, cat }) => ids.map((id) => [id, cat])),
  ]);
  const activities = createPetHallActivities({
    habitatGroup: (id) => habitatGroups.get(id),
    ensurePR, openModal, s, toast,
    commit() { save(); saveXmas(); refreshHeader(); hud?.(); ping?.("choice"); },
  });

  function changeBuilding(nextHall) {
    if (!modalEl.hidden) closeModal();
    keys.clear();
    walkTarget = null;
    if (nextHall) {
      streetReturn = nextHall.door;
      hall = nextHall;
      px = HALL_EXIT.x;
      py = HALL_EXIT.y - 22;
    } else {
      hall = null;
      px = streetReturn.x;
      py = streetReturn.y + 10;
    }
    petX = px - 26;
    petY = py + 8;
    camX = Math.max(0, Math.min((hall ? HALL_W : streetW) - VIEW_W, px - VIEW_W / 2));
    camY = hall ? Math.max(0, Math.min(HALL_H - VIEW_H, py - VIEW_H / 2)) : 0;
    filtersEl.hidden = !!hall;
    chipsEl.hidden = !!hall;
    filtersEl.style.display = hall ? "none" : "flex";
    chipsEl.style.display = hall ? "none" : "";
    hallNav.innerHTML = hall
      ? `<button type="button" class="chip" data-hall-exit>Return to Pet Row</button>${hall.rooms.map((room) => `<button type="button" class="chip" data-room="${room.id}">${room.icon} ${room.label}</button>`).join("")}`
      : halls.map((h) => `<button type="button" class="chip" data-hall="${h.id}">${h.icon} ${h.name}</button>`).join("");
    $("[data-place]").textContent = hall ? `${hall.icon} ${hall.name}` : "🏮 Pet Row Promenade";
    $("[data-sky]").hidden = !!hall;
    $("[data-out]").textContent = hall ? "Back to street (Esc)" : "Exit (Esc)";
    cv.setAttribute("aria-label", hall ? `${hall.name}, four walkable rooms` : "Pet Row, a bustling street of pet shops");
    box.focus({ preventScroll: true });
    ping?.("open");
  }

  hallNav.onclick = (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;
    if (btn.hasAttribute("data-hall-exit")) return changeBuilding(null);
    if (btn.dataset.room && hall) return activities.open(hall, hall.rooms.find((room) => room.id === btn.dataset.room));
    const building = halls.find((h) => h.id === btn.dataset.hall);
    if (building) changeBuilding(building);
  };

  const leave = () => {
    if (!alive) return;
    alive = false;
    cancelAnimationFrame(raf);
    window.removeEventListener("keydown", onKey, true);
    window.removeEventListener("keyup", onUp, true);
    window.removeEventListener("blur", onBlur);
    box.remove();
    onLeave?.();
  };
  const visit = (h) => {
    if (!alive) return;
    ping?.("open");
    onVisit(h.slug);
  };

  $("[data-out]").onclick = () => hall ? changeBuilding(null) : leave();
  $("[data-sky]").onclick = (e) => { skyMode = (skyMode + 1) % 3; e.currentTarget.textContent = SKY_LABELS[skyMode]; };
  box.querySelectorAll("[data-kiosk]").forEach((b) => (b.onclick = () => KIOSK_OPEN[b.dataset.kiosk]?.()));

  cv.addEventListener("pointerdown", (e) => {
    if (!modalEl.hidden || e.button !== 0) return;
    if (e.pointerType !== "touch") { e.preventDefault(); box.focus({ preventScroll: true }); }
    const r = cv.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const x = ((e.clientX - r.left) / r.width) * VIEW_W + camX, y = ((e.clientY - r.top) / r.height) * VIEW_H + camY;
    if (hall) {
      const station = [...hall.rooms, HALL_EXIT].find((point) => Math.hypot(point.x - x, point.y - y) < 40);
      if (station) return use({ type: "station", ...station });
      if (!isSolid(x, y)) walkTarget = { x, y };
      return;
    }
    const building = halls.find((h) => x > h.x && x < h.x + h.w && y > h.y && y < h.y + h.h);
    if (building) return changeBuilding(building);
    const k = KIOSKS.find((q) => Math.hypot(q.x - x, q.y - y) < 28);
    if (k) return KIOSK_OPEN[k.id]?.();
    const shop = plots.find((h) => x > h.x && x < h.x + SHOP_W && y > h.y && y < h.y + SHOP_H);
    if (shop) return visit(shop);
    walkTarget = { x: Math.max(20, Math.min(streetW - 20, x)), y: Math.max(193, Math.min(VIEW_H - 14, y)) };
  });

  const near = () => {
    if (hall) {
      const station = [...hall.rooms, HALL_EXIT].find((point) => Math.hypot(point.x - px, point.y - py) < 52);
      return station ? { type: "station", ...station } : null;
    }
    const building = halls.find((h) => Math.hypot(h.door.x - px, h.door.y - py) < 46);
    if (building) return { type: "building", ...building };
    const k = KIOSKS.find((q) => Math.hypot(q.x - px, q.y - py) < 42);
    if (k) return { type: "kiosk", ...k };
    const h = plots.find((q) => Math.hypot(q.door.x - px, q.door.y - py) < 42);
    if (h) return { type: "shop", ...h };
    return null;
  };

  function use(hit) {
    if (hit.type === "station") return hit.id === "exit" ? changeBuilding(null) : activities.open(hall, hit);
    if (hit.type === "building") return changeBuilding(hit);
    if (hit.type === "kiosk") return KIOSK_OPEN[hit.id]?.();
    visit(hit);
  }

  const onKey = (e) => {
    if (!alive || !box.contains(e.target) || e.isComposing || e.metaKey || e.ctrlKey || e.altKey
      || document.querySelector(".modal, #reader:not([hidden]), #book:not([hidden]), .pop")) return;
    const k = e.key.toLowerCase();
    if (k === "tab") {
      if (!modalEl.hidden) keepTabIn(e, modalEl);
      return;
    }
    if (k === "escape") {
      e.stopPropagation();
      e.preventDefault();
      if (e.repeat) return;
      if (!modalEl.hidden) closeModal();
      else if (hall) changeBuilding(null);
      else leave();
      return;
    }
    if (!modalEl.hidden || e.target.closest?.("input, select, textarea, [contenteditable]")) return;
    if (k === "e" || k === " " || k === "enter") {
      if (k !== "e" && e.target.closest?.("button, a")) return;
      e.stopPropagation();
      e.preventDefault();
      const hit = near();
      if (hit && !e.repeat) use(hit);
      return;
    }
    if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
      e.stopPropagation();
      e.preventDefault();
      walkTarget = null;
      keys.add(k);
    }
  };
  const onUp = (e) => keys.delete(e.key.toLowerCase());
  const onBlur = () => keys.clear();
  box.addEventListener("focusout", (e) => { if (!box.contains(e.relatedTarget)) onBlur(); });
  window.addEventListener("blur", onBlur);
  window.addEventListener("keydown", onKey, true);
  window.addEventListener("keyup", onUp, true);

  loadXmas().then(() => { if (alive) refreshBar(); }).catch(() => {});
  refreshBar();
  box.focus({ preventScroll: true });

  function pill(x, y, w, h, fill, stroke, r = 6) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fillStyle = fill;
    g.fill();
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); }
  }
  function label(text, x, y, color = "#fff", font = "700 10px system-ui", max) {
    g.fillStyle = color;
    g.font = font;
    g.textAlign = "center";
    g.fillText(text, x, y, max);
  }

  function drawShop(h, now) {
    const { x, y } = h;
    pill(x + 6, y + 34, SHOP_W - 12, SHOP_H - 34, h.front, "rgba(0,0,0,.3)", [4, 4, 2, 2]);
    pill(x, y + 10, SHOP_W, 30, h.roof, h.accent, [18, 18, 2, 2]);
    g.fillStyle = h.roof;
    for (let i = 0; i < SHOP_W / 24; i++) { g.beginPath(); g.arc(x + 12 + i * 24, y + 40, 12, 0, Math.PI); g.fill(); }
    pill(x + 10, y, SHOP_W - 20, 24, "rgba(24,18,38,.94)", h.accent, 8);
    label(`${h.icon} ${h.name}`, x + SHOP_W / 2, y + 16, "#fff", "700 11px system-ui", SHOP_W - 30);
    [x + 22, x + SHOP_W - 92].forEach((wx, i) => {
      pill(wx, y + 65, 70, 72, "#fff2c8", h.accent, [22, 22, 4, 4]);
      const im = h.sprites[i];
      if (im?.complete && im.naturalWidth) g.drawImage(im, wx + 4, y + 70 + Math.sin(now / 600 + wx) * 2, 62, 62);
    });
    pill(x + SHOP_W / 2 - 17, y + 99, 34, SHOP_H - 99, "#4a2c1c", h.accent, [17, 17, 0, 0]);
    g.fillStyle = h.accent;
    g.beginPath(); g.arc(x + SHOP_W / 2 + 9, y + 138, 2.5, 0, 7); g.fill();
    const have = h.ids.filter((id) => !!xs()?.pets?.[id]).length;
    pill(x + SHOP_W / 2 - 24, y + 47, 48, 16, "rgba(24,18,38,.85)", null, 8);
    label(`${have}/${h.ids.length}`, x + SHOP_W / 2, y + 58, h.ids.length && have === h.ids.length ? "#8cff98" : "#ffe896");
    pill(x + SHOP_W / 2 - 20, y + SHOP_H, 40, 8, "#8a3632", null, 2);
  }

  function drawKiosk(k, now) {
    const b = Math.sin(now / 420 + k.x) * 2;
    g.fillStyle = "rgba(0,0,0,.22)";
    g.beginPath(); g.ellipse(k.x, k.y + 14, 22, 8, 0, 0, 7); g.fill();
    pill(k.x - 18, k.y - 22 + b, 36, 32, "#241d3a", k.col, 10);
    label(k.icon, k.x, k.y - 1 + b, "#fff", "18px system-ui");
    pill(k.x - 42, k.y + 16, 84, 15, "rgba(20,16,32,.86)", null, 6);
    label(k.label.split(" ")[0] + " " + (k.label.split(" ")[1] || ""), k.x, k.y + 27, k.col, "700 9.5px system-ui", 80);
  }

  function drawBuilding(building) {
    const { x, y, w, h, color, front, icon, name } = building;
    pill(x + 6, y + 40, w - 12, h - 40, front, color, 6);
    pill(x + 28, y + 9, w - 56, 53, "#25213b", color, [28, 28, 4, 4]);
    pill(x + 92, y, w - 184, 35, "#302644", color, [18, 18, 5, 5]);
    label(`${icon} ${name}`, x + w / 2, y + 24, color, "800 17px system-ui", w - 194);
    for (const offset of [28, 98, w - 148, w - 78]) {
      pill(x + offset, y + 67, 50, 64, "#ffe9ac", color, [19, 19, 3, 3]);
      g.fillStyle = front;
      g.fillRect(x + offset + 24, y + 68, 3, 62);
      g.fillRect(x + offset + 2, y + 97, 46, 3);
    }
    pill(x + w / 2 - 32, y + 74, 64, h - 74, "#251e33", color, [31, 31, 2, 2]);
    pill(x + w / 2 - 40, y + h, 80, 8, color, null, 2);
  }

  const exhibitImages = new Map();

  function specimenImage(id, variant = 0) {
    const key = `${id}:${variant}`;
    if (!exhibitImages.has(key)) {
      const image = new Image();
      image.src = petUrl(id, 1, "happy", "", variant);
      exhibitImages.set(key, image);
    }
    return exhibitImages.get(key);
  }
  function drawExhibits(station) {
    const exhibits = xs()?.petRow?.district?.research?.exhibits || [];
    for (let i = 0; i < 4; i++) {
      const x = station.x - 102 + i * 68, y = station.y - 88;
      pill(x - 24, y - 23, 48, 46, "#211c35", hall.color, 10);
      const key = exhibits[i];
      if (!key) continue;
      const [id, variant] = key.split(":");
      const image = specimenImage(id, +variant);
      if (image.complete && image.naturalWidth) g.drawImage(image, x - 20, y - 21, 40, 40);
    }
  }

  function drawHabitat(station, now) {
    const { x, y, id } = station;
    const data = xs();
    const wing = data?.petRow?.district?.conservatory?.wings[id];
    pill(x - 148, y - 111, 296, 63, HABITATS[id].color, wing?.enriched ? "#ffda83" : hall.color, 30);
    for (let i = 0; i < 4; i++) {
      const px = x + (i - 1.5) * 62;
      pill(px - 17, y - 73, 34, 12, "#252340", null, 6);
      const petId = wing?.residents[i], pet = data?.pets[petId];
      if (!pet) continue;
      const image = specimenImage(petId, pet.variant);
      const bob = Math.sin(now / 360 + i * 2) * 2;
      if (image.complete && image.naturalWidth) g.drawImage(image, px - 21, y - 105 + bob, 42, 42);
    }
  }

  function drawHall(now, moving) {
    camX = Math.max(0, Math.min(HALL_W - VIEW_W, px - VIEW_W / 2));
    camY = Math.max(0, Math.min(HALL_H - VIEW_H, py - VIEW_H / 2));
    g.save();
    g.translate(-Math.round(camX), -Math.round(camY));
    g.fillStyle = "#222038";
    g.fillRect(0, 0, HALL_W, HALL_H);
    pill(15, 15, HALL_W - 30, HALL_H - 30, hall.front, hall.color, 20);
    pill(527, 24, 126, HALL_H - 48, "#26223e", hall.color, 15);
    pill(24, 344, HALL_W - 48, 72, "#26223e", null, 15);
    for (const station of hall.rooms) {
      const [x, y, w, h] = station.room;
      pill(x, y, w, h, "#332b48", hall.color, 18);
      pill(x + 20, y + 18, w - 40, h - 36, hall.front, null, 14);
      for (const offset of [46, w - 86]) {
        pill(x + offset, y + 32, 40, 56, "#f6d791", hall.color, [18, 18, 4, 4]);
        pill(x + offset + 19, y + 33, 2, 52, hall.front, null, 0);
      }
      pill(station.x - 105, station.y - 45, 210, 108, "#29243c", hall.color, 20);
      label(station.icon, station.x, station.y + 7, "#fff", "32px system-ui");
      label(station.label, station.x, station.y + 42, hall.color, "700 15px system-ui", 194);
      const prop = HALL_DECOR[hall.id][hall.rooms.indexOf(station)];
      for (const offset of [-160, 160]) {
        pill(station.x + offset - 29, station.y + 17, 58, 37, "#241e31", hall.color, 9);
        label(prop, station.x + offset, station.y + 43, "#fff", "23px system-ui");
      }
      if (HABITATS[station.id]) drawHabitat(station, now);
      if (station.id === "gallery") drawExhibits(station);
      if (station.id === "beds") {
        const beds = greenhouseBeds(xs()?.petRow?.district?.greenhouse);
        beds.forEach(({ icon, ready }, i) => {
          const x = station.x + (i - (beds.length - 1) / 2) * 52, y = station.y - 88;
          pill(x - 22, y - 18, 44, 36, "#533f32", ready ? "#ffda83" : "#896e55", 7);
          label(ready ? icon : icon ? "🌱" : "·", x, y + 7, "#ffe8b3", "20px system-ui");
        });
      }
    }
    for (const [x, y, w, h] of HALL_WALLS) pill(x, y, w, h, "#241e31", hall.color, 3);
    pill(HALL_EXIT.x - 50, HALL_EXIT.y - 10, 100, 28, "#231d38", hall.color, 9);
    label("Street exit", HALL_EXIT.x, HALL_EXIT.y + 9, hall.color, "700 13px system-ui");
    if (activeIm?.complete && activeIm.naturalWidth) g.drawImage(activeIm, petX - 18, petY - 30, 36, 36);
    drawFox(g, px, py, dir, step, fur, tailsN, s.hat, now, moving);
    g.restore();
    pill(12, 12, 218, 28, "#231e35", hall.color, 9);
    label(`${hall.icon} ${hall.name}`, 121, 31, hall.color, "800 14px system-ui", 205);
  }

  function updatePrompt() {
    const hit = near();
    const key = hit ? hit.id || hit.slug : hall?.id || "street";
    if (promptEl.dataset.lbl === key && promptEl.firstChild) return;
    promptEl.dataset.lbl = key;
    const title = hit?.name || hit?.label;
    const action = hit?.type === "building" || hit?.type === "shop" ? `Enter ${title}` : title;
    promptEl.innerHTML = hit
      ? `<button type="button" class="btn btn-accent btn-sm" data-act><kbd>E</kbd> ${esc(action)}</button>`
      : `<span class="muted">${hall ? "Walk to a room to use its station." : "Walk to a storefront or use a building shortcut."}</span>`;
    const btn = promptEl.querySelector("[data-act]");
    if (btn) btn.onclick = () => use(hit);
  }

  const frame = (now) => {
    if (!alive) return;
    if (!box.isConnected) return leave();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let ax = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
    let ay = (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
    if (!ax && !ay && walkTarget) {
      const dx = walkTarget.x - px, dy = walkTarget.y - py, d = Math.hypot(dx, dy);
      if (d < 6) walkTarget = null;
      else { ax = dx / d; ay = dy / d; }
    }
    const moving = !!(ax || ay);
    if (moving) {
      const m = Math.hypot(ax, ay), nx = px + (ax / m) * 230 * dt, ny = py + (ay / m) * 230 * dt;
      const priorX = px, priorY = py;
      if (!isSolid(nx, py)) px = nx;
      if (!isSolid(px, ny)) py = ny;
      if (px === priorX && py === priorY) walkTarget = null;
      dir = Math.abs(ax) > Math.abs(ay) ? (ax < 0 ? "left" : "right") : ay < 0 ? "up" : "down";
      step += dt * 12;
    }

    petX += (px - 28 - petX) * Math.min(1, dt * 6);
    petY += (py + 6 - petY) * Math.min(1, dt * 6);
    for (const r of roamers) {
      r.x += r.dir * r.spd * dt;
      if (r.x < 60) r.dir = 1;
      if (r.x > streetW - 60) r.dir = -1;
    }

    // Collect Golden Pawprints when walking over them
    const dpr = hall ? null : ensurePR();
    if (dpr) {
      for (const pw of PAWPRINTS) {
        if (!dpr.pr.paws[pw.id] && Math.hypot(pw.x - px, pw.y - py) < 28) {
          dpr.pr.paws[pw.id] = 1;
          s.mon += 15;
          dpr.x.bells = (dpr.x.bells || 0) + 10;
          const got = Object.keys(dpr.pr.paws).length;
          if (got >= PAWPRINTS.length && !dpr.pr.pawBonus) {
            dpr.pr.pawBonus = 1;
            s.mon += 100;
            dpr.x.bells += 40;
            toast?.("🎉 All 6 Golden Pawprints found! Pet Row Parade Bonus: +100 mon & +40 Snowbells!");
          } else {
            toast?.(`🐾 Found Golden Pawprint (${got}/${PAWPRINTS.length})! +15 mon & +10 Snowbells!`);
          }
          save(); saveXmas(); refreshBar(); hud?.(); ping?.("done");
        }
      }
    }

    if (hall) {
      drawHall(now, moving);
      updatePrompt();
      raf = requestAnimationFrame(frame);
      return;
    }

    camX = Math.max(0, Math.min(streetW - VIEW_W, px - VIEW_W / 2));
    g.save();
    g.translate(-Math.round(camX), 0);

    // Cobblestone avenue + sidewalks + flower planters
    g.fillStyle = skyMode === 2 ? "#cdb89c" : skyMode === 1 ? "#6f6478" : "#b9a58c";
    g.fillRect(0, 0, streetW, VIEW_H);
    g.fillStyle = "rgba(80,62,48,.16)";
    for (let ty = 0; ty < VIEW_H; ty += 18) for (let tx = Math.floor(camX / 26) * 26 - ((ty / 18) % 2 ? 12 : 0); tx < camX + VIEW_W; tx += 26) { g.beginPath(); g.roundRect(tx + 1, ty + 1, 23, 15, 6); g.fill(); }

    // Central promenade strip
    g.fillStyle = "rgba(255,244,220,.22)";
    g.fillRect(0, 210, streetW, 96);
    g.fillStyle = "#8a6c54";
    g.fillRect(0, 209, streetW, 3);
    g.fillRect(0, 305, streetW, 3);

    // Planters & benches between shops
    for (let i = 1; i < cols; i++) {
      const bx = LEFT + i * PITCH - 22;
      pill(bx - 12, 195, 24, 10, "#5e3c24", "#3a2212", 3); // bench
      pill(bx - 10, 311, 20, 10, "#4a7a42", "#2e4e28", 4); // planter
      g.fillStyle = "#ff9eb8";
      g.beginPath(); g.arc(bx - 4, 315, 2.5, 0, 7); g.arc(bx + 4, 315, 2.5, 0, 7); g.fill();
    }

    // Lantern strings across the promenade
    g.strokeStyle = "#4a3426";
    g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(0, 201); for (let i = 0; i * 100 < streetW; i++) g.quadraticCurveTo(i * 100 + 50, 217, i * 100 + 100, 201); g.stroke();
    for (let i = 0; 26 + i * 51 < streetW; i++) {
      const lx = 26 + i * 51, ly = 208 + Math.sin(now / 700 + i) * 2;
      g.globalAlpha = skyMode === 1 ? 0.42 : 0.24;
      g.fillStyle = "#ffd27a"; g.beginPath(); g.arc(lx, ly, 13, 0, 7); g.fill();
      g.globalAlpha = 1; pill(lx - 5, ly - 7, 10, 14, i % 2 ? "#e8483c" : "#ffb83c", null, 5);
    }

    plots.filter(({ x }) => x + SHOP_W >= camX && x <= camX + VIEW_W).forEach((h) => drawShop(h, now));
    halls.filter(({ x, w }) => x + w >= camX && x <= camX + VIEW_W).forEach(drawBuilding);
    KIOSKS.forEach((k) => drawKiosk(k, now));

    // Golden Pawprints
    const curPaws = ensurePR()?.pr?.paws || {};
    for (const pw of PAWPRINTS) {
      if (curPaws[pw.id]) continue;
      const b = Math.sin(now / 360 + pw.id) * 2.5;
      g.fillStyle = "rgba(255,216,77,.28)";
      g.beginPath(); g.arc(pw.x, pw.y + b, 13, 0, 7); g.fill();
      label("🐾", pw.x, pw.y + 5 + b, "#ffd84d", "14px system-ui");
    }

    // Ambient strolling pets
    for (const r of roamers) {
      if (r.x >= camX - 30 && r.x <= camX + VIEW_W + 30 && r.im.complete && r.im.naturalWidth) {
        g.drawImage(r.im, r.x - 16, r.y - 26 + Math.sin(now / 260 + r.x) * 1.5, 32, 32);
      }
    }

    // Active companion pet
    if (activeIm?.complete && activeIm.naturalWidth) {
      g.drawImage(activeIm, petX - 18, petY - 30 + Math.sin(now / 220) * 1.8, 36, 36);
    }

    drawFox(g, px, py, dir, step, fur, tailsN, s.hat, now, moving);

    // Night tint & warm fireflies
    if (skyMode === 1) {
      g.fillStyle = "rgba(12,14,42,.26)";
      g.fillRect(camX, 0, VIEW_W, VIEW_H);
    }
    if (skyMode !== 2) {
      for (let i = 0; i < 16; i++) {
        const fx = (i * 137 + now * 0.025) % streetW;
        const fy = 40 + ((i * 89) % 380) + Math.sin(now / 500 + i) * 10;
        g.fillStyle = skyMode === 1 ? "rgba(255,230,120,.75)" : "rgba(255,200,220,.55)";
        g.beginPath(); g.arc(fx, fy, 2.2, 0, 7); g.fill();
      }
    }
    g.restore();

    if (camX > 4) label("‹", 16, 212, "#7a2f2a", "900 30px system-ui");
    if (camX < streetW - VIEW_W - 4) label("›", VIEW_W - 16, 212, "#7a2f2a", "900 30px system-ui");

    updatePrompt();
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return leave;
}
