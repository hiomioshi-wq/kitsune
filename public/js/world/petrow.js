// Pet Row: a bustling lantern-lit promenade of 16+ pet-house storefronts, roaming pets,
// Wishing Fountain, District Passport, Pet Salon, Talent Stage, and Treat Bakery Cart.
import { esc, today } from "../util.js";
import { petUrl, petSvg } from "../xmas/art.js";
import { xs, loadXmas, save as saveXmas, addEgg } from "../xmas/core.js";
import { species } from "../xmas/data.js";

const SHOP_W = 168, SHOP_H = 132, PITCH = 212, LEFT = 40;
const ROW_TOP = [12, 272];
const VIEW_W = 780, VIEW_H = 470;

const CAT_MAP = {
  cats: "furry", pups: "furry", burrow: "furry", barn: "furry", foxes: "furry", pouch: "furry", primates: "furry", deer: "furry", bears: "furry", sloths: "furry",
  reef: "aquatic", turtles: "aquatic", cephalopods: "aquatic", crabs: "aquatic", penguins: "aquatic", sharks: "aquatic",
  birdhouse: "avian", bats: "avian", raptors: "avian", peafowl: "avian",
  reptilehouse: "reptile", grotto: "reptile", glow: "reptile",
  amber: "mythic", mythic: "mythic", unicorns: "mythic",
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
          <strong style="font-size:15px">🏮 Pet Row Promenade</strong>
          <span class="pill" data-total></span>
          <span class="pill" data-mon></span>
          <span class="pill" data-bells></span>
        </div>
        <div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap">
          <button type="button" class="btn btn-sm btn-accent" data-kiosk="passport">🛂 Passport</button>
          <button type="button" class="btn btn-sm" data-kiosk="flock">💖 My Flock</button>
          <button type="button" class="btn btn-sm" data-kiosk="fountain">⛲ Fountain</button>
          <button type="button" class="btn btn-sm" data-kiosk="salon">🎀 Salon</button>
          <button type="button" class="btn btn-sm" data-kiosk="stage">🏆 Talent</button>
          <button type="button" class="btn btn-sm" data-kiosk="bakery">🥐 Treats</button>
          <button type="button" class="btn btn-sm" data-kiosk="raffle">🎟️ Raffle</button>
          <button type="button" class="btn btn-sm" data-kiosk="rescue">🏡 Rescue</button>
          <button type="button" class="btn btn-sm" data-kiosk="badges">🎖️ Badges</button>
          <button type="button" class="btn btn-sm" data-kiosk="photo">📸 Photo</button>
          <button type="button" class="btn btn-sm" data-sky>🌙 Dusk</button>
          <button type="button" class="btn btn-sm" data-out>Exit (Esc)</button>
        </div>
      </div>
      <div style="position:relative;width:min(100%,820px,calc((100dvh - 310px)*1.66));min-width:min(100%,280px);aspect-ratio:${VIEW_W}/${VIEW_H};flex:none">
        <canvas width="${VIEW_W}" height="${VIEW_H}" aria-label="Pet Row, a bustling street of pet shops" style="width:100%;height:100%;border-radius:14px;border:2px solid #ffd27a;box-shadow:0 18px 46px rgba(0,0,0,.55);background:#b9a58c;cursor:pointer;display:block;touch-action:none"></canvas>
        <div data-modal role="dialog" hidden style="position:absolute;inset:10px;border-radius:12px;background:rgba(18,16,32,.97);border:2px solid #ffd27a;padding:14px;overflow:auto;color:#fff;z-index:4;box-shadow:0 16px 40px rgba(0,0,0,.7)"></div>
      </div>
      <div data-filters style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center;align-items:center;margin-top:6px"></div>
      <nav class="chips" aria-label="Pet shops" style="margin-top:5px;justify-content:center;max-width:860px;max-height:92px;overflow:auto;flex:none"></nav>
      <div data-prompt style="margin-top:4px;min-height:32px;display:flex;align-items:center;justify-content:center;color:#fff;flex:none"></div>
    </div>`;
  root.appendChild(box);

  const $ = (sel) => box.querySelector(sel);
  const cv = $("canvas"), g = cv.getContext("2d"), promptEl = $("[data-prompt]"), modalEl = $("[data-modal]");
  const chipsEl = $("nav.chips"), filtersEl = $("[data-filters]");

  const cols = Math.max(4, Math.ceil(shops.length / 2));
  const streetW = Math.max(VIEW_W, LEFT * 2 + (cols - 1) * PITCH + SHOP_W);
  const plots = shops.map((h, i) => {
    const x = LEFT + Math.floor(i / 2) * PITCH, y = ROW_TOP[i % 2];
    const sprites = h.show.slice(0, 2).map((id) => { const im = new Image(); im.src = petUrl(id, 1, "happy"); return im; });
    return { ...h, x, y, cat: CAT_MAP[h.slug] || "furry", door: { x: x + SHOP_W / 2, y: y + SHOP_H + 12 }, sprites };
  });

  // 5 interactive street kiosks placed along the wide central promenade
  const KIOSKS = [
    { id: "passport", x: 160, y: 204, icon: "🛂", label: "Pet Row Passport & Stamps", col: "#ffd27a" },
    { id: "fountain", x: 460, y: 204, icon: "⛲", label: "Wishing Fountain", col: "#7fe0ff" },
    { id: "salon",    x: 780, y: 204, icon: "🎀", label: "Pet Salon & Grooming", col: "#ff9ed0" },
    { id: "stage",    x: 1120, y: 204, icon: "🏆", label: "Pet Talent Stage", col: "#ffb84d" },
    { id: "bakery",   x: 1460, y: 204, icon: "🥐", label: "Treat Bakery Cart", col: "#a8f08a" },
    { id: "raffle",   x: 1740, y: 204, icon: "🎟️", label: "Mystery Wheel Raffle", col: "#ffd84c" },
    { id: "photo",    x: 2020, y: 204, icon: "📸", label: "Postcard Photo Booth", col: "#c8a8ff" },
    { id: "rescue",   x: 2300, y: 204, icon: "🏡", label: "Stray Rescue Board", col: "#9ef0a8" },
  ];

  // 6 glowing Golden Pawprints along the promenade (daily scavenger hunt)
  const PAWPRINTS = [
    { id: 0, x: 290,  y: 186 },
    { id: 1, x: 620,  y: 232 },
    { id: 2, x: 960,  y: 184 },
    { id: 3, x: 1300, y: 230 },
    { id: 4, x: 1620, y: 186 },
    { id: 5, x: 1900, y: 228 },
  ];

  // Ambient strolling pets on the promenade
  const AMBIENT_IDS = ["cats_ginger", "pups_corgi", "fx_fennec", "tu_otter", "po_capybara", "my_kodama"];
  const roamers = AMBIENT_IDS.map((id, i) => {
    const im = new Image(); im.src = petUrl(id, 1, "happy");
    return { id, im, x: 120 + i * 260, y: 185 + (i % 2) * 40, dir: i % 2 ? 1 : -1, spd: 22 + (i % 3) * 8 };
  });

  const start = plots.find((h) => h.slug === from);
  let px = start ? start.door.x : 380, py = start ? start.door.y + 14 : 210, dir = "down", step = 0;
  let petX = px - 26, petY = py + 8, activeIm = null, activeId = "";
  let alive = true, raf = 0, last = performance.now(), walkTarget = null, camX = 0, skyMode = 0, filterCat = "all", searchQ = "";
  const SKY_LABELS = ["🌙 Dusk", "✨ Night", "☀️ Sunny"];
  const keys = new Set();
  const streetHearts = [];

  const isSolid = (x, y) =>
    x < 14 || x > streetW - 14 || y < 148 || y > 454 ||
    plots.some((h) => x > h.x - 6 && x < h.x + SHOP_W + 6 && y > h.y - 6 && y < h.y + SHOP_H + 4);

  function ensurePR() {
    const x = xs();
    if (!x) return null;
    const pr = (x.petRow ||= { visited: {}, day: "", stampDone: 0, milestones: {}, showsDay: "", shows: 0, paws: {} });
    if (pr.day !== today()) { pr.day = today(); pr.visited = {}; pr.stampDone = 0; pr.paws = {}; }
    if (pr.showsDay !== today()) { pr.showsDay = today(); pr.shows = 0; }
    pr.milestones ||= {};
    pr.paws ||= {};
    return { x, pr };
  }

  function totalProgress() {
    const x = xs();
    let have = 0, total = 0;
    for (const h of shops) {
      total += h.ids.length;
      if (x?.pets) have += h.ids.filter((id) => !!x.pets[id]).length;
    }
    return { have, total };
  }

  function refreshBar() {
    const x = xs();
    const { have, total } = totalProgress();
    $("[data-total]").textContent = `🐾 ${have}/${total} friends`;
    $("[data-mon]").textContent = `🪙 ${Number(s.mon || 0).toLocaleString()} mon`;
    $("[data-bells]").textContent = `🔔 ${Number(x?.bells || 0).toLocaleString()} Bells`;
    if (x?.active && x.active !== activeId) {
      activeId = x.active;
      activeIm = new Image();
      activeIm.src = petUrl(activeId, x.pets?.[activeId]?.stage || 1, "happy");
    }
    renderShops();
  }

  function renderShops() {
    const x = xs();
    const cats = [
      ["all", `All (${shops.length})`],
      ["furry", "🐾 Furry"],
      ["aquatic", "🌊 Aquatic"],
      ["reptile", "🦎 Reptile & Bug"],
      ["avian", "🐦 Birds"],
      ["mythic", "🐉 Mythic & Dino"],
      ["todo", "✨ Incomplete"],
    ];
    filtersEl.innerHTML = cats.map(([k, lbl]) => `<button type="button" class="chip${filterCat === k ? " on" : ""}" data-cat="${k}" style="font-size:11.5px;padding:3px 9px">${lbl}</button>`).join("")
      + `<button type="button" class="chip" data-hop style="font-size:11.5px;padding:3px 9px;border-color:rgba(255,210,122,.55);color:#ffd27a">🎲 Surprise Shop</button>`
      + `<input type="search" data-search value="${esc(searchQ)}" placeholder="Search shops or pets…" aria-label="Search Pet Row shops or pets" style="padding:3px 9px;border-radius:99px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.12);color:#fff;font-size:11.5px;width:155px;outline:none">`;
    filtersEl.querySelectorAll("[data-cat]").forEach((b) => (b.onclick = () => { filterCat = b.dataset.cat; renderShops(); }));
    const hopBtn = filtersEl.querySelector("[data-hop]");
    if (hopBtn) hopBtn.onclick = () => {
      const todo = plots.filter((h) => !x?.pets || h.ids.some((id) => !x.pets[id]));
      const pool = todo.length ? todo : plots;
      visit(pool[Math.floor(Math.random() * pool.length)]);
    };
    const sIn = filtersEl.querySelector("[data-search]");
    if (sIn) sIn.oninput = (e) => {
      searchQ = e.target.value;
      const pos = sIn.selectionStart;
      renderChipsOnly();
      const cur = filtersEl.querySelector("[data-search]");
      if (cur && pos != null) { cur.focus(); cur.setSelectionRange(pos, pos); }
    };
    renderChipsOnly();
  }

  function renderChipsOnly() {
    const x = xs(), q = searchQ.trim().toLowerCase();
    const list = plots.filter((h) => {
      if (q) {
        const hitShop = h.name.toLowerCase().includes(q) || h.ids.some((id) => (species(id)?.[1] || "").toLowerCase().includes(q));
        if (!hitShop) return false;
      }
      if (filterCat === "all") return true;
      if (filterCat === "todo") {
        const have = x?.pets ? h.ids.filter((id) => !!x.pets[id]).length : 0;
        return have < h.ids.length;
      }
      return h.cat === filterCat;
    });
    chipsEl.innerHTML = list.length
      ? list.map((h) => {
          const have = x?.pets ? h.ids.filter((id) => !!x.pets[id]).length : 0;
          const idx = plots.indexOf(h);
          return `<button type="button" class="chip" data-shop="${idx}">${h.icon} ${esc(h.name)} <small style="opacity:.75">${have >= h.ids.length ? "👑 " : ""}${have}/${h.ids.length}</small></button>`;
        }).join("")
      : `<span class="muted" style="font-size:12px">No shops or pets match “${esc(searchQ)}”.</span>`;
    chipsEl.querySelectorAll("[data-shop]").forEach((b) => (b.onclick = () => visit(plots[+b.dataset.shop])));
  }

  function closeModal() {
    modalEl.hidden = true;
    modalEl.innerHTML = "";
    box.focus({ preventScroll: true });
  }

  function openModal(title, sub, body, bind) {
    keys.clear();
    walkTarget = null;
    modalEl.hidden = false;
    modalEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px">
        <div><h2 style="margin:0;font-size:19px">${title}</h2>${sub ? `<small class="muted">${sub}</small>` : ""}</div>
        <button type="button" class="btn btn-sm" data-close>Close</button>
      </div>
      ${body}`;
    modalEl.scrollTop = 0;
    modalEl.querySelector("[data-close]").onclick = closeModal;
    bind?.(modalEl);
  }

  function openPassport() {
    const d = ensurePR();
    if (!d) return toast?.("Loading Pet Row data...");
    const { x, pr } = d;
    const { have, total } = totalProgress();
    const pct = Math.round((have / Math.max(1, total)) * 100);
    const visits = Object.keys(pr.visited).length;
    const canStamp = visits >= 3 && !pr.stampDone;
    const masteredCount = plots.filter((h) => {
      const c = h.ids.filter((id) => !!x.pets?.[id]).length;
      return c >= Math.ceil(h.ids.length * 0.25);
    }).length;
    const stipendMon = masteredCount * 10, stipendBells = masteredCount * 5;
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
        if (pr.stampDone || visits < 3) return;
        pr.stampDone = 1; s.mon += 120; x.bells = (x.bells || 0) + 25;
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("done");
        toast?.("Stamp Rally Complete! +120 mon & +25 Snowbells!");
        openPassport();
      };
      const stB = el.querySelector("#pr-stipend");
      if (stB) stB.onclick = () => {
        if (!canStipend) return;
        pr.stipendDay = today(); s.mon += stipendMon; x.bells = (x.bells || 0) + stipendBells;
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("done");
        toast?.(`Mastered-Shop Stipend! +${stipendMon} mon & +${stipendBells} Snowbells!`);
        openPassport();
      };
      el.querySelectorAll("[data-pm]").forEach((b) => (b.onclick = () => {
        const m = PASSPORT_MILESTONES.find((q) => q.id === b.dataset.pm);
        if (!m || pr.milestones[m.id] || have < m.need) return;
        pr.milestones[m.id] = 1; s.mon += m.mon; x.bells = (x.bells || 0) + m.bells;
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("done");
        toast?.(`${m.label} claimed! +${m.mon} mon & +${m.bells} Snowbells!`);
        openPassport();
      }));
      el.querySelectorAll("[data-jump]").forEach((b) => (b.onclick = () => visit({ slug: b.dataset.jump })));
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
          if (x.active && x.pets?.[x.active]) x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 35;
          msg = `Fountain blessing! +18 Snowbells & +35 Active Pet XP!`;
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
    const pet = x.active && x.pets?.[x.active];
    const sp = pet ? species(x.active) : null;
    const services = [
      { id: "bath", name: "🫧 Sparkle Bubble Bath (Free 1×/day)", cost: 0, xp: 20, bells: 10, freeDaily: true },
      { id: "ribbon", name: "🎀 Silk Bow & Groom", cost: 15, xp: 32, bells: 16 },
      { id: "royal", name: "👑 Royal Velvet Brushing", cost: 28, xp: 55, bells: 28 },
    ];
    openModal("🎀 Pet Row Salon & Grooming", pet ? `Pampering ${esc(pet.name || sp[1])}` : "Set an active pet in Winterfest Pets to groom!", `
      ${pet ? `<div style="display:flex;align-items:center;gap:14px;justify-content:center;margin-bottom:12px">
        <div>${petSvg(x.active, pet.stage || 1, "love", { size: 92 })}</div>
        <div><strong>${esc(pet.name || sp[1])}</strong><div class="muted">Joy: ${pet.joy || 0}% · XP: ${pet.xp || 0}</div></div>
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
        const sv = services.find((q) => q.id === b.dataset.sv);
        if (!sv || !pet || (sv.freeDaily && pr.salonDay === today()) || (s.mon || 0) < sv.cost) return;
        if (sv.freeDaily) pr.salonDay = today();
        if (sv.cost) s.mon -= sv.cost;
        pet.joy = 100; pet.hunger = Math.min(100, (pet.hunger || 0) + 25);
        pet.xp = (pet.xp || 0) + sv.xp;
        x.bells = (x.bells || 0) + sv.bells;
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("done");
        toast?.(`${pet.name || sp[1]} is sparkling! +${sv.xp} XP & +${sv.bells} Snowbells!`);
        openSalon();
      }));
    });
  }

  function openStage() {
    const d = ensurePR();
    if (!d) return;
    const { x, pr } = d;
    const pet = x.active && x.pets?.[x.active];
    const sp = pet ? species(x.active) : null;
    const left = Math.max(0, 3 - (pr.shows || 0));
    const events = [
      { id: "agility", name: "🌀 Agility Hoop Dash", base: 28 },
      { id: "pose",    name: "✨ Cutest Pose Contest", base: 34 },
      { id: "trick",   name: "🎩 Clever Trick Showcase", base: 42 },
      { id: "finale",  name: "🌟 Starlight Grand Finale", base: 55 },
    ];
    openModal("🏆 Pet Row Talent Stage", `${left}/3 rewarded shows left today`, `
      ${pet ? `<div style="text-align:center;margin-bottom:10px">${petSvg(x.active, pet.stage || 1, "happy", { size: 84 })}<div><strong>${esc(pet.name || sp[1])}</strong> (Stage ${pet.stage || 1})</div></div>`
        : `<p class="muted" style="text-align:center">Pick an active pet first in Winterfest → Pets!</p>`}
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:8px">
        ${events.map((ev) => `<button type="button" class="btn btn-accent" data-ev="${ev.id}" ${!pet || !left ? "disabled" : ""} style="height:auto;padding:12px;flex-direction:column;gap:4px">
          <strong>${ev.name}</strong><small style="opacity:.85">Perform for mon &amp; Bells</small>
        </button>`).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-ev]").forEach((b) => (b.onclick = () => {
        const ev = events.find((q) => q.id === b.dataset.ev);
        if (!ev || !pet || !left) return;
        pr.shows = (pr.shows || 0) + 1;
        const rarBonus = { c: 0, r: 8, e: 16, l: 28 }[sp[2]] || 6;
        const pay = ev.base + (pet.stage || 1) * 10 + rarBonus + Math.floor(Math.random() * 18);
        const bells = 12 + Math.floor(pay / 4);
        s.mon += pay; x.bells = (x.bells || 0) + bells;
        pet.xp = (pet.xp || 0) + 25;
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("done");
        toast?.(`Standing ovation for ${pet.name || sp[1]}! +${pay} mon, +${bells} Snowbells & +25 XP!`);
        openStage();
      }));
    });
  }

  function openBakery() {
    const d = ensurePR();
    if (!d) return;
    const { x } = d;
    const pet = x.active && x.pets?.[x.active];
    const sp = pet ? species(x.active) : null;
    openModal("🥐 Pet Row Treat Bakery Cart", pet ? `Feeding ${esc(pet.name || sp[1])}` : "Select an active pet to feed treats!", `
      <div style="display:grid;gap:8px">
        ${TREATS.map((tr) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14)">
          <div><strong>${tr.icon} ${tr.name}</strong><div class="muted" style="font-size:12px">+${tr.xp} Pet XP · +${tr.joy}% Joy · +${tr.bells} Snowbells</div></div>
          <button type="button" class="btn btn-sm btn-accent" data-tr="${tr.id}" ${!pet || (s.mon || 0) < tr.cost ? "disabled" : ""}>${tr.cost} mon</button>
        </div>`).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-tr]").forEach((b) => (b.onclick = () => {
        const tr = TREATS.find((q) => q.id === b.dataset.tr);
        if (!tr || !pet || (s.mon || 0) < tr.cost) return;
        s.mon -= tr.cost;
        pet.xp = (pet.xp || 0) + tr.xp;
        pet.joy = Math.min(100, (pet.joy || 0) + tr.joy);
        pet.hunger = Math.min(100, (pet.hunger || 0) + tr.joy);
        x.bells = (x.bells || 0) + tr.bells;
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("blip");
        toast?.(`Yum! Fed ${pet.name || sp[1]} a ${tr.name} (+${tr.xp} XP, +${tr.bells} Snowbells)!`);
        openBakery();
      }));
    });
  }

  function openRaffle() {
    const d = ensurePR();
    if (!d) return;
    const { x, pr } = d;
    if (pr.raffleDay !== today()) { pr.raffleDay = today(); pr.raffleSpins = 0; }
    const left = Math.max(0, 2 - (pr.raffleSpins || 0));
    openModal("🎟️ Pet Row Mystery Wheel", `25 mon per spin · ${left}/2 spins left today`, `
      <div style="text-align:center;padding:12px">
        <div style="font-size:56px;margin-bottom:8px">🎡✨</div>
        <p class="muted" style="max-width:340px;margin:0 auto 14px">Win Snowbell bundles, lucky mon jackpots, Pet XP boosts, or a random Pet Row Egg!</p>
        <button type="button" class="btn btn-accent" id="pr-spin" ${!left || (s.mon || 0) < 25 ? "disabled" : ""}>${left ? "Spin Wheel · 25 mon" : "Come back tomorrow!"}</button>
      </div>`, (el) => {
      el.querySelector("#pr-spin").onclick = () => {
        if (!left || (s.mon || 0) < 25) return;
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
          if (x.active && x.pets?.[x.active]) x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 50;
          msg = `Starlight Treat! +25 Snowbells & +50 Active Pet XP!`;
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
      const pc = el.querySelector("#pr-card"), pg = pc.getContext("2d");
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
      if (activeIm?.complete && activeIm.naturalWidth) pg.drawImage(activeIm, 265, 186, 56, 56);
      pg.fillStyle = "#ffd27a"; pg.font = "800 22px system-ui"; pg.textAlign = "left";
      pg.fillText("Greetings from Pet Row!", 28, 92);
      pg.fillStyle = "#eef4ff"; pg.font = "600 13px system-ui";
      pg.fillText(`${shops.length} Pet Shops · ${have}/${total} Friends Collected`, 28, 116);
      if (sp) pg.fillText(`Companion: ${pet.name || sp[1]}`, 28, 138);
      pg.fillStyle = "#ffd27a"; pg.font = "700 11px system-ui"; pg.textAlign = "right";
      pg.fillText(today(), 490, 276);
      el.querySelector("#pr-dl").onclick = () => {
        const a = document.createElement("a");
        a.download = "kitsune-pet-row-postcard.png";
        a.href = pc.toDataURL("image/png");
        a.click();
      };
    });
  }

  function openFlock(qText = "", sortBy = "recent") {
    const x = xs();
    if (!x) return toast?.("Loading Pet Row data...");
    const all = Object.entries(x.pets || {}).map(([id, p]) => ({ id, p, sp: species(p.sp || id) })).filter((r) => r.sp);
    if (sortBy === "xp") all.sort((a, b) => (b.p.xp || 0) - (a.p.xp || 0));
    else if (sortBy === "name") all.sort((a, b) => (a.p.name || a.sp[1]).localeCompare(b.p.name || b.sp[1]));
    else all.sort((a, b) => (b.p.born || 0) - (a.p.born || 0));
    const q = qText.trim().toLowerCase();
    const list = q ? all.filter((r) => r.sp[1].toLowerCase().includes(q) || (r.p.name || "").toLowerCase().includes(q)) : all;
    openModal(`💖 My Flock (${all.length} collected)`, "Switch your active companion, rename favorites, or pet anyone for +3 XP!", `
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:10px">
        <input type="search" id="fl-q" value="${esc(qText)}" placeholder="Filter your pets…" style="flex:1;min-width:170px;max-width:280px;padding:6px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.1);color:#fff">
        ${[["recent", "Recent"], ["xp", "Top XP"], ["name", "A–Z"]].map(([k, lbl]) =>
          `<button type="button" class="btn btn-sm${sortBy === k ? " btn-accent" : ""}" data-sort="${k}">${lbl}</button>`
        ).join("")}
      </div>
      ${list.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:8px">
        ${list.slice(0, 60).map((r) => {
          const isAct = x.active === r.id;
          return `<div style="padding:8px;border-radius:10px;border:1px solid ${isAct ? "#ffd27a" : "rgba(255,255,255,.16)"};background:rgba(255,255,255,.06);text-align:center">
            <div>${petSvg(r.id, 1, "happy", { size: 58 })}</div>
            <strong style="font-size:12.5px;display:block">${esc(r.p.name || r.sp[1])}</strong>
            <small class="muted" style="display:block;margin-bottom:6px">XP ${r.p.xp || 0} · Joy ${r.p.joy || 0}%</small>
            <div style="display:flex;gap:4px;justify-content:center">
              <button type="button" class="btn btn-sm${isAct ? " btn-accent" : ""}" data-act="${r.id}" ${isAct ? "disabled" : ""}>${isAct ? "Active ✓" : "Follow"}</button>
              <button type="button" class="btn btn-sm" data-pat="${r.id}">Pat</button>
              <button type="button" class="btn btn-sm" data-ren="${r.id}" title="Rename">✏️</button>
            </div>
          </div>`;
        }).join("")}
      </div>` : `<p class="muted">No pets match yet — explore Pet Row shops or catch wild pets on the map!</p>`}`, (el) => {
      const inp = el.querySelector("#fl-q");
      if (inp) inp.oninput = (e) => {
        const pos = inp.selectionStart;
        openFlock(e.target.value, sortBy);
        const cur = modalEl.querySelector("#fl-q");
        if (cur && pos != null) { cur.focus(); cur.setSelectionRange(pos, pos); }
      };
      el.querySelectorAll("[data-sort]").forEach((b) => (b.onclick = () => openFlock(qText, b.dataset.sort)));
      el.querySelectorAll("[data-act]").forEach((b) => (b.onclick = () => {
        x.active = b.dataset.act;
        saveXmas(); refreshBar(); hud?.(); ping?.("choice");
        toast?.(`${species(x.active)?.[1] || x.active} is now following you!`);
        openFlock(qText, sortBy);
      }));
      el.querySelectorAll("[data-pat]").forEach((b) => (b.onclick = () => {
        const p = x.pets?.[b.dataset.pat];
        if (!p) return;
        p.xp = (p.xp || 0) + 3; p.joy = Math.min(100, (p.joy || 0) + 5);
        saveXmas(); ping?.("blip");
        openFlock(qText, sortBy);
      }));
      el.querySelectorAll("[data-ren]").forEach((b) => (b.onclick = () => {
        const p = x.pets?.[b.dataset.ren];
        const sp = species(p?.sp || b.dataset.ren);
        if (!p || !sp) return;
        const next = window.prompt(`Rename ${p.name || sp[1]}:`, p.name || sp[1]);
        if (next && next.trim()) {
          p.name = next.trim().slice(0, 24);
          saveXmas(); ping?.("choice");
          openFlock(qText, sortBy);
        }
      }));
    });
  }

  function openRescue() {
    const x = xs();
    if (!x) return toast?.("Loading Pet Row data...");
    const pr = ensurePr(x);
    const rescued = (pr.rescued ||= {});
    const pool = [...new Set(shops.flatMap((h) => h.show || []))].filter((id) => species(id));
    let seed = [...today()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const pick = [];
    const missing = pool.filter((id) => !x.pets?.[id]);
    const src = missing.length >= 3 ? missing : pool;
    for (let i = 0; i < 3 && src.length; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const id = src[seed % src.length];
      if (!pick.includes(id)) pick.push(id);
      else pick.push(src[(seed + i + 1) % src.length]);
    }
    const stamps = Object.keys(pr.visited || {}).length;
    const free = stamps >= 3;
    const cost = free ? 0 : 30;
    openModal("🏡 Stray Rescue Board", `3 daily stray friends waiting for a home! ${free ? "3+ Passport stamps today — FREE adoption!" : `Adopt for 30 mon (or FREE with 3+ Passport stamps today: ${stamps}/3).`}`, `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px">
        ${pick.map((id, idx) => {
          const sp = species(id);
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
        if (rescued[idx] || !sp) return;
        if (!free && (s.mon || 0) < cost) return toast?.(`Need ${cost} mon (or 3 Passport stamps today for FREE)!`);
        if (!free) { s.mon -= cost; save(); }
        rescued[idx] = 1;
        if (!x.pets?.[id]) {
          x.pets = x.pets || {};
          x.pets[id] = { sp: id, name: sp[1], xp: 10, joy: 80, mood: "happy", born: Date.now() };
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
    const x = xs();
    if (!x) return toast?.("Loading Pet Row data...");
    const pr = ensurePr(x);
    pr.badges ||= {};
    const totalPets = Object.keys(x.pets || {}).length;
    const totalStars = Object.values(x.pets || {}).reduce((sum, p) => sum + (p?.stars || 1), 0);
    const masteredShops = plots.filter((h) => h.ids.every((id) => !!x.pets?.[id])).length;
    const maxStarPets = Object.values(x.pets || {}).filter((p) => (p?.stars || 1) >= 5).length;
    const BADGES = [
      { id: "m1", ok: masteredShops >= 1, label: "👑 First Mastered Shop", desc: "Collect every pet in any 1 Pet Row shop", mon: 150, bells: 50 },
      { id: "m5", ok: masteredShops >= 5, label: "🏆 Five-Shop Sovereign", desc: "Master 5 Pet Row shops", mon: 500, bells: 175 },
      { id: "s50", ok: totalStars >= 50, label: "⭐ 50 Total Pet Stars", desc: "Reach 50 combined ★ across your flock", mon: 200, bells: 70 },
      { id: "s200", ok: totalStars >= 200, label: "🌟 200 Total Pet Stars", desc: "Reach 200 combined ★ across your flock", mon: 600, bells: 220 },
      { id: "max1", ok: maxStarPets >= 1, label: "💎 First ★5 Companion", desc: "Train any pet to ★5 Bond Rank", mon: 120, bells: 45 },
      { id: "p500", ok: totalPets >= 500, label: "🦊 500-Species Collector", desc: "Welcome 500 unique species", mon: 1000, bells: 350 },
    ];
    openModal("🎖️ Pet Row Achievement Badges", `Mastered Shops: ${masteredShops}/${plots.length} · Total Flock Stars: ${totalStars}★ · Max ★5 Pets: ${maxStarPets}`, `
      <div style="display:grid;gap:8px">
        ${BADGES.map((b) => {
          const got = !!pr.badges[b.id], can = b.ok && !got;
          return `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;border:1px solid ${got ? "#ffd27a" : "rgba(255,255,255,.16)"};background:rgba(255,255,255,.06)">
            <div><strong>${b.label}</strong><div class="muted" style="font-size:12px">${b.desc} · +${b.mon}m / +${b.bells}B</div></div>
            <button type="button" class="btn btn-sm${can ? " btn-accent" : ""}" data-bg="${b.id}" ${can ? "" : "disabled"}>${got ? "Earned ✓" : b.ok ? "Claim!" : "Locked"}</button>
          </div>`;
        }).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-bg]").forEach((btn) => (btn.onclick = () => {
        const b = BADGES.find((q) => q.id === btn.dataset.bg);
        if (!b || !b.ok || pr.badges[b.id]) return;
        pr.badges[b.id] = 1; s.mon += b.mon; x.bells = (x.bells || 0) + b.bells;
        save(); saveXmas(); refreshBar(); hud?.(); ping?.("done");
        toast(`${b.label} claimed! +${b.mon} mon & +${b.bells} Snowbells!`);
        openBadges();
      }));
    });
  }

  const KIOSK_OPEN = { passport: openPassport, flock: () => openFlock(""), fountain: openFountain, salon: openSalon, stage: openStage, bakery: openBakery, raffle: openRaffle, rescue: openRescue, badges: openBadges, photo: openPhoto };

  const leave = () => {
    if (!alive) return;
    alive = false;
    cancelAnimationFrame(raf);
    window.removeEventListener("keydown", onKey, true);
    window.removeEventListener("keyup", onUp, true);
    box.remove();
    onLeave?.();
  };
  const visit = (h) => {
    if (!alive) return;
    ping?.("open");
    onVisit(h.slug);
  };

  $("[data-out]").onclick = leave;
  $("[data-sky]").onclick = (e) => { skyMode = (skyMode + 1) % 3; e.currentTarget.textContent = SKY_LABELS[skyMode]; };
  box.querySelectorAll("[data-kiosk]").forEach((b) => (b.onclick = () => KIOSK_OPEN[b.dataset.kiosk]?.()));

  cv.addEventListener("pointerdown", (e) => {
    if (!modalEl.hidden) return;
    const r = cv.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * VIEW_W + camX, y = ((e.clientY - r.top) / r.height) * VIEW_H;
    const k = KIOSKS.find((q) => Math.hypot(q.x - x, q.y - y) < 28);
    if (k) return KIOSK_OPEN[k.id]?.();
    const shop = plots.find((h) => x > h.x && x < h.x + SHOP_W && y > h.y && y < h.y + SHOP_H);
    if (shop) return visit(shop);
    walkTarget = { x: Math.max(20, Math.min(streetW - 20, x)), y: Math.max(152, Math.min(450, y)) };
  });

  const near = () => {
    const k = KIOSKS.find((q) => Math.hypot(q.x - px, q.y - py) < 42);
    if (k) return { type: "kiosk", ...k };
    const h = plots.find((q) => Math.hypot(q.door.x - px, q.door.y - py) < 42);
    if (h) return { type: "shop", ...h };
    return null;
  };

  const onKey = (e) => {
    if (!alive || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === "tab") return;
    e.stopPropagation();
    if (k === "escape") {
      e.preventDefault();
      if (!modalEl.hidden) closeModal();
      else leave();
      return;
    }
    if (!modalEl.hidden) return;
    if (k === "e" || k === " " || k === "enter") {
      if (k !== "e" && e.target.closest?.("button")) return;
      e.preventDefault();
      const hit = near();
      if (hit && !e.repeat) {
        if (hit.type === "kiosk") KIOSK_OPEN[hit.id]?.();
        else visit(hit);
      }
      return;
    }
    if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
      e.preventDefault();
      walkTarget = null;
      keys.add(k);
    }
  };
  const onUp = (e) => keys.delete(e.key.toLowerCase());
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
    for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(x + 12 + i * 24, y + 40, 12, 0, Math.PI); g.fill(); }
    pill(x + 10, y, SHOP_W - 20, 24, "rgba(24,18,38,.94)", h.accent, 8);
    label(`${h.icon} ${h.name}`, x + SHOP_W / 2, y + 16, "#fff", "700 11px system-ui", SHOP_W - 30);
    [x + 14, x + SHOP_W - 64].forEach((wx, i) => {
      pill(wx, y + 60, 50, 50, "#fff2c8", h.accent, [22, 22, 4, 4]);
      const im = h.sprites[i];
      if (im?.complete && im.naturalWidth) g.drawImage(im, wx + 3, y + 64 + Math.sin(now / 600 + wx) * 2, 44, 45);
    });
    pill(x + SHOP_W / 2 - 17, y + 74, 34, SHOP_H - 74, "#4a2c1c", h.accent, [17, 17, 0, 0]);
    g.fillStyle = h.accent;
    g.beginPath(); g.arc(x + SHOP_W / 2 + 9, y + 106, 2.5, 0, 7); g.fill();
    const have = h.ids.filter((id) => !!xs()?.pets?.[id]).length;
    pill(x + SHOP_W / 2 - 24, y + 47, 48, 16, "rgba(24,18,38,.85)", null, 8);
    label(`${have}/${h.ids.length}`, x + SHOP_W / 2, y + 58, have === h.ids.length ? "#8cff98" : "#ffe896");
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
      let went = false;
      if (!isSolid(nx, py)) { px = nx; went = true; }
      if (!isSolid(px, ny)) { py = ny; went = true; }
      if (!went) walkTarget = null;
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
    const dpr = ensurePR();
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

    camX = Math.max(0, Math.min(streetW - VIEW_W, px - VIEW_W / 2));
    g.save();
    g.translate(-Math.round(camX), 0);

    // Cobblestone avenue + sidewalks + flower planters
    g.fillStyle = skyMode === 2 ? "#cdb89c" : skyMode === 1 ? "#6f6478" : "#b9a58c";
    g.fillRect(0, 0, streetW, VIEW_H);
    g.fillStyle = "rgba(80,62,48,.16)";
    for (let ty = 0; ty < VIEW_H; ty += 18) for (let tx = (ty / 18) % 2 ? -12 : 0; tx < streetW; tx += 26) { g.beginPath(); g.roundRect(tx + 1, ty + 1, 23, 15, 6); g.fill(); }

    // Central promenade strip
    g.fillStyle = "rgba(255,244,220,.22)";
    g.fillRect(0, 172, streetW, 74);
    g.fillStyle = "#8a6c54";
    g.fillRect(0, 170, streetW, 3);
    g.fillRect(0, 244, streetW, 3);

    // Planters & benches between shops
    for (let i = 1; i < cols; i++) {
      const bx = LEFT + i * PITCH - 22;
      pill(bx - 12, 154, 24, 10, "#5e3c24", "#3a2212", 3); // bench
      pill(bx - 10, 250, 20, 10, "#4a7a42", "#2e4e28", 4); // planter
      g.fillStyle = "#ff9eb8";
      g.beginPath(); g.arc(bx - 4, 254, 2.5, 0, 7); g.arc(bx + 4, 254, 2.5, 0, 7); g.fill();
    }

    // Lantern strings across the promenade
    g.strokeStyle = "#4a3426";
    g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(0, 162); for (let i = 0; i * 100 < streetW; i++) g.quadraticCurveTo(i * 100 + 50, 178, i * 100 + 100, 162); g.stroke();
    for (let i = 0; 26 + i * 51 < streetW; i++) {
      const lx = 26 + i * 51, ly = 170 + Math.sin(now / 700 + i) * 2;
      g.globalAlpha = skyMode === 1 ? 0.42 : 0.24;
      g.fillStyle = "#ffd27a"; g.beginPath(); g.arc(lx, ly, 13, 0, 7); g.fill();
      g.globalAlpha = 1; pill(lx - 5, ly - 7, 10, 14, i % 2 ? "#e8483c" : "#ffb83c", null, 5);
    }

    plots.forEach((h) => drawShop(h, now));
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
      if (r.im.complete && r.im.naturalWidth) {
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

    const hit = near();
    const lbl = hit ? (hit.type === "kiosk" ? hit.id : hit.slug) : "";
    if (promptEl.dataset.lbl !== lbl || !promptEl.firstChild) {
      promptEl.dataset.lbl = lbl;
      promptEl.innerHTML = hit
        ? `<button type="button" class="btn btn-accent btn-sm" data-act><kbd>E</kbd> ${hit.type === "kiosk" ? `Use ${esc(hit.label)}` : `Enter ${esc(hit.name)}`}</button>`
        : `<span class="muted">Walk to any shop or plaza booth, or tap it directly.</span>`;
      const act = promptEl.querySelector("[data-act]");
      if (act) act.onclick = () => (hit.type === "kiosk" ? KIOSK_OPEN[hit.id]?.() : visit(hit));
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return leave;
}
