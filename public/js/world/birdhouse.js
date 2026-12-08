// Explorable Dawn Aviary Bird House: a glass-domed bird shop with 4 live habitat flights, woven Nest Pods,
// free-flying hatched birds, a seed scoop, the behaviour theatre, the 48-bird codex and the Dawn Chorus.
import { awardCompanionXp, expeditionCompanion, expeditionPercent, recordPetRowVisit } from "./petrow-state.js";
import { EGG_ULTRA_CHASE_ID } from "../xmas/ultra-chase.js";
import { esc, today } from "../util.js";
import { species } from "../xmas/data.js";
import { petSvg, petUrl } from "../xmas/art.js";
import { xs, loadXmas, save as saveXmas } from "../xmas/core.js";
import {
  BIRD_HABITATS,
  BIRD_TIERS,
  BIRD_LIST,
  BIRD_IDS,
  BIRD_BEHAVIOURS,
  BIRD_SHOWCASE,
  DAILY_NEST_CAP,
  NEST_PRICE,
  ensureDawnAviary,
  rollBirdPod,
} from "../xmas/birddata.js";
import { buyNest, podMessage, oddsTiles, cardGrid, birdCard, bindSignatures, FILTERS, filterBirds, mountChorus } from "../xmas/birds.js";

const BAY_BIRDS = {
  song: ["pr_russet_wren", "cardinal", "goldfinch", "bluetit"],
  raptor: ["pr_dusk_kestrel", "barnowl", "harpyeagle", "amberkestrel"],
  owlery: ["snowyowl", "barnowl", "kookaburra", "raven"],
  parrots: ["scarletmacaw", "hyacinthmacaw", "spixmacaw", "sunconure"],
  water: ["pr_copper_teal", "flamingo", "kingfisher", "mandarinduck"],
  tropic: ["pr_mango_lorikeet", "scarletmacaw", "cockatoo", "peacock"],
};
const EXTRA_BAYS = {
  owlery:  { name: "Owlery & Twilight Perch", badge: "🦉", color: "#a594f9", desc: "Lantern-lit timber eaves where silent owls & ravens roost." },
  parrots: { name: "Macaw & Parrot Vault",    badge: "🦜", color: "#58d68d", desc: "Sunlit palms & climbing vines alive with vibrant macaws & conures." },
};
const AMBASSADORS = ["cockatoo", "africangrey", "mallard", "bluetit", "peacock", "kookaburra", "sparrow", "toucan"];
const SEED_MON = 15;
const BAYS = [
  ["song", 54, 72],
  ["raptor", 1136, 72],
  ["owlery", 54, 340],
  ["parrots", 1136, 340],
  ["water", 54, 590],
  ["tropic", 1136, 590],
];

export function enterBirdHouse(o) {
  const { root, s, drawFox, fur, tailsN, toast, ping, save, hud, onLeave } = o;

  const box = document.createElement("div");
  box.className = "rm rm-explore";
  box.tabIndex = -1;
  box.innerHTML = `
    <div style="position:relative;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at top,#3a3260,#141026);padding:12px;box-sizing:border-box;overflow:hidden">
      <div style="display:flex;justify-content:space-between;align-items:center;width:100%;max-width:820px;margin-bottom:8px;color:#fff;gap:8px;flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <strong style="font-size:15px">🐦 Dawn Aviary Bird House</strong>
          <span class="pill" id="bd-count" style="background:rgba(255,200,90,.16);border-color:rgba(255,200,90,.5);color:#ffe2a8">0/${BIRD_IDS.length} Birds</span>
          <span class="pill" id="bd-mon">0 mon</span>
          <span class="pill" id="bd-bells">0 Bells</span>
        </div>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
          <button type="button" class="btn btn-sm btn-accent" id="bd-toy-btn">🧸 Toy Box</button>
          <button type="button" class="btn btn-sm" id="bd-quest-btn">📋 Quest</button>
          <button type="button" class="btn btn-sm" id="bd-bonds-btn">⭐ Bonds</button>
          <button type="button" class="btn btn-sm" id="bd-quiz-btn">📖 Quiz</button>
          <button type="button" class="btn btn-sm" id="bd-supply-btn">🪄 Supply</button>
          <button type="button" class="btn btn-sm" id="bd-talent-btn">🎪 Show</button>
          <button type="button" class="btn btn-sm" id="bd-playdate-btn">🎀 Playdate</button>
          <button type="button" class="btn btn-sm" id="bd-wheel-btn">🎡 Wheel</button>
          <button type="button" class="btn btn-sm" id="bd-spa-btn">🛁 Spa</button>
          <button type="button" class="btn btn-sm" id="bd-exp-btn">🧭 Expedition</button>
          <button type="button" class="btn btn-sm" id="bd-studio-btn">📸 Studio</button>
          <button type="button" class="btn btn-sm" id="bd-plumage-btn">🪶 Plumage</button>
          <button type="button" class="btn btn-sm" id="bd-nursery-btn">🥚 Nursery</button>
          <button type="button" class="btn btn-sm" id="bd-vocal-btn">🎵 Vocal Studio</button>
          <button type="button" class="btn btn-sm" id="bd-trophy-btn">🏅 Journal</button>
          <button type="button" class="btn btn-sm" id="bd-mastery-btn">🏆 Mastery</button>
          <button type="button" class="btn btn-sm" id="bd-theatre-btn">🎭 Behaviours</button>
          <button type="button" class="btn btn-sm" id="bd-codex-btn">Odds &amp; ${BIRD_IDS.length} Codex</button>
          <button type="button" class="btn btn-sm" id="bd-out">Exit (Esc)</button>
        </div>
      </div>
      <div style="position:relative;width:100%;max-width:960px;aspect-ratio:960/560">
        <canvas id="bd-cv" width="960" height="560" aria-label="Inside the Bird House" style="width:100%;height:100%;border-radius:14px;border:2px solid #f2c652;box-shadow:0 18px 46px rgba(0,0,0,.55);background:#f4e6cf;cursor:pointer;display:block;touch-action:none"></canvas>
        <div id="bd-modal" role="dialog" hidden style="position:absolute;inset:10px;border-radius:12px;background:rgba(22,18,38,.97);border:2px solid #f2c652;padding:14px;overflow:auto;color:#fff;z-index:4;box-shadow:0 16px 40px rgba(0,0,0,.7)"></div>
      </div>
      <div id="bd-prompt" style="margin-top:8px;min-height:36px;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;color:#fff"></div>
    </div>`;
  root.appendChild(box);

  const $ = (sel) => box.querySelector(sel);
  const cv = $("#bd-cv"), g = cv.getContext("2d"), promptEl = $("#bd-prompt"), modalEl = $("#bd-modal");

  const WORLD_W = 1360, WORLD_H = 800;
  let px = 680, py = 690, dir = "up", step = 0, alive = true, raf = 0, last = performance.now();
  let camX = 200, camY = 240;
  let walkTarget = null, gameCleanup = null, seeds = null;
  const keys = new Set(), sparks = [], hearts = [], imgCache = new Map();
  let roamers = [];

  const sprite = (id, act = "", mood = "happy") => {
    const key = `${id}:${act}:${mood}`;
    if (!imgCache.has(key)) {
      const im = new Image();
      im.src = petUrl(id, 1, mood, act);
      imgCache.set(key, im);
    }
    return imgCache.get(key);
  };
  Object.values(BAY_BIRDS).flat().forEach((id) => { sprite(id); if (BIRD_BEHAVIOURS[id]) sprite(id, "signature"); });

  const owned = () => BIRD_IDS.filter((id) => !!xs()?.pets?.[id]);

  function refreshHeader() {
    $("#bd-count").textContent = `${owned().length}/${BIRD_IDS.length} Birds`;
    $("#bd-mon").textContent = `${Number(s.mon || 0).toLocaleString()} mon`;
    $("#bd-bells").textContent = `${Number(xs()?.bells || 0).toLocaleString()} Bells`;
  }

  const clampX = (x) => Math.max(270, Math.min(1090, x));
  const clampY = (y) => Math.max(165, Math.min(675, y));
  const randomSpot = () => {
    for (let i = 0; i < 20; i++) {
      const x = 270 + Math.random() * 820, y = 165 + Math.random() * 510;
      if (!isSolidPt(x, y)) return { x, y };
    }
    return { x: 520, y: 600 };
  };

  function rebuildRoamers() {
    // Your own birds first (newest favourites with behaviours leading), topped up with house ambassadors.
    const mine = owned();
    const active = xs()?.active;
    const pool = [...(mine.includes(active) ? [active] : []), ...mine.filter((id) => BIRD_BEHAVIOURS[id]), ...mine, ...AMBASSADORS];
    roamers = [...new Set(pool)].slice(0, 14).map((id, i) => {
      const at = randomSpot();
      sprite(id);
      if (BIRD_BEHAVIOURS[id]) sprite(id, "signature");
      return { id, owned: mine.includes(id), x: at.x, y: at.y, to: null, flying: 0, flyFrom: null, wait: 0.5 + i * 0.35, facing: i % 2 ? 1 : -1, act: "", actTimer: 0, bubble: "", idle: 4 + Math.random() * 9 };
    });
  }

  // Solid interior furniture [x0, y0, x1, y1]
  const OBSTACLES = [
    [54, 72, 224, 152],
    [1136, 72, 1306, 152],
    [54, 340, 224, 420],
    [1136, 340, 1306, 420],
    [54, 590, 224, 670],
    [1136, 590, 1306, 670],
    [638, 374, 722, 434], // Nest Pod rotunda
    [622, 68, 738, 108],  // Keeper counter
    [310, 240, 400, 304], // West Wing: Mist Spa
    [960, 240, 1050, 304],// East Wing: Skyward Expeditions
  ];
  function isSolidPt(x, y) {
    if (x < 40 || x > WORLD_W - 40 || y < 104 || y > WORLD_H - 28) return true;
    return OBSTACLES.some(([x0, y0, x1, y1]) => x > x0 - 10 && x < x1 + 10 && y > y0 - 8 && y < y1 + 8);
  }

  function addBurst(x, y, col, n = 30) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 45 + Math.random() * 110;
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col });
    }
  }

  let expTimer = null;
  function closeModal() {
    if (expTimer) { clearInterval(expTimer); expTimer = null; }
    gameCleanup?.();
    gameCleanup = null;
    modalEl.hidden = true;
    modalEl.innerHTML = "";
    box.focus({ preventScroll: true });
  }
  const head = (title, sub = "") => `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px"><div><h2 style="margin:0">${title}</h2>${sub ? `<small class="muted">${sub}</small>` : ""}</div><button type="button" class="btn btn-sm" data-close>Close</button></div>`;
  function openModal(html, bind) {
    if (expTimer) { clearInterval(expTimer); expTimer = null; }
    gameCleanup?.();
    gameCleanup = null;
    keys.clear();
    walkTarget = null;
    modalEl.hidden = false;
    modalEl.innerHTML = html;
    modalEl.scrollTop = 0;
    modalEl.querySelector("[data-close]")?.addEventListener("click", closeModal);
    bind?.(modalEl);
  }

  const wallet = { mon: () => s.mon || 0, spendMon: (n) => { s.mon -= n; save(); } };
  const nestsLeft = () => Math.max(0, DAILY_NEST_CAP - (xs() ? ensureDawnAviary(xs()).adopts : DAILY_NEST_CAP));
  const canMon = () => nestsLeft() > 0 && (s.mon || 0) >= NEST_PRICE.mon;
  const canBell = () => nestsLeft() > 0 && (xs()?.bells || 0) >= NEST_PRICE.bells;

  async function openPod(currency, button) {
    if (!alive || button.disabled || !modalEl.contains(button)) return;
    button.disabled = true;
    try {
      await loadXmas();
      if (!alive || modalEl.hidden || !modalEl.contains(button)) return;
      const res = buyNest(currency, wallet);
      if (res.error) return toast(res.error);
      saveXmas();
      addBurst(680, 396, BIRD_TIERS[res.tier].color, res.tier === "chase" ? 90 : 42);
      ping?.("done");
      if (res.note) toast(res.note.trim());
      refreshHeader();
      rebuildRoamers();
      hud?.();
      showHatch(res);
    } catch (error) {
      console.error(error);
      if (alive && modalEl.contains(button)) toast("Could not open the pet pod.");
    } finally {
      if (alive && modalEl.contains(button)) button.disabled = false;
    }
  }

  function podButtons() {
    return `<button type="button" class="btn btn-accent" data-buy="mon" ${canMon() ? "" : "disabled"}>Open Nest Pod · ${NEST_PRICE.mon} mon</button>
      <button type="button" class="btn btn-accent" data-buy="bell" ${canBell() ? "" : "disabled"}>Open Nest Pod · ${NEST_PRICE.bells} Snowbells</button>
      <button type="button" class="btn" data-codex>Full odds &amp; codex</button>`;
  }
  function bindPods(el) {
    el.querySelectorAll("[data-buy]").forEach((b) => (b.onclick = () => openPod(b.dataset.buy, b)));
    const gbtn = el.querySelector("[data-guar]");
    if (gbtn) gbtn.onclick = () => {
      if (!alive || gbtn.disabled || !modalEl.contains(gbtn)) return;
      const x = xs();
      if (!x) return;
      const av = ensureDawnAviary(x);
      const missing = BIRD_LIST.filter((r) => !x.pets?.[r.id] && r.tier !== "chase" && r.tier !== "l");
      if (av.guarDay === today() || !missing.length || (s.mon || 0) < 80) return;
      av.guarDay = today(); s.mon -= 80;
      const pick = missing[Math.floor(Math.random() * missing.length)];
      const sp = species(pick.id);
      x.pets[pick.id] = { sp: pick.id, id: pick.id, name: sp[1], xp: 0, joy: 100, hunger: 100, at: Date.now(), born: today() };
      if (!x.active) x.active = pick.id;
      save(); saveXmas(); addBurst(680, 396, BIRD_TIERS[pick.tier].color, 55); ping?.("done");
      refreshHeader(); rebuildRoamers(); hud?.();
      showHatch({ id: pick.id, tier: pick.tier, meta: pick, sp, dupe: false });
    };
    const lbtn = el.querySelector("[data-lucky]");
    if (lbtn) lbtn.onclick = () => {
      if (!alive || lbtn.disabled || !modalEl.contains(lbtn)) return;
      const x = xs();
      if (!x) return;
      const av = ensureDawnAviary(x);
      const pool = BIRD_LIST.filter((r) => ["r", "e", "l"].includes(r.tier));
      if (av.luckyDay === today() || !pool.length || (s.mon || 0) < 70) return;
      av.luckyDay = today(); s.mon -= 70;
      const roll = Math.random(), want = roll < 0.65 ? "r" : roll < 0.92 ? "e" : "l";
      const sub = pool.filter((r) => r.tier === want);
      const pick = (sub.length ? sub : pool)[Math.floor(Math.random() * (sub.length ? sub.length : pool.length))];
      const sp = species(pick.id), dupe = !!x.pets?.[pick.id];
      if (dupe) { x.pets[pick.id].xp = (x.pets[pick.id].xp || 0) + 60; x.pets[pick.id].joy = 100; }
      else { x.pets[pick.id] = { sp: pick.id, id: pick.id, name: sp[1], xp: 0, joy: 100, hunger: 100, at: Date.now(), born: today() }; if (!x.active) x.active = pick.id; }
      save(); saveXmas(); addBurst(680, 396, BIRD_TIERS[pick.tier].color, 60); ping?.("done");
      refreshHeader(); rebuildRoamers(); hud?.();
      showHatch({ id: pick.id, tier: pick.tier, meta: pick, sp, dupe });
    };
    el.querySelector("[data-codex]").onclick = () => showCodex();
  }

  function showPods() {
    if (!xs()) return toast("The Nest Pods are still warming. Try again in a moment.");
    const x = xs(), av = ensureDawnAviary(x);
    const missing = BIRD_LIST.filter((r) => !x.pets?.[r.id] && r.tier !== "chase" && r.tier !== "l");
    const guarBtn = missing.length
      ? `<button type="button" class="btn" data-guar ${av.guarDay === today() || (s.mon || 0) < 80 ? "disabled" : ""}>${av.guarDay === today() ? "Guaranteed New Bird (Used today)" : "✨ Guaranteed New Bird · 80 mon"}</button>`
      : "";
    const luckyBtn = `<button type="button" class="btn" data-lucky ${av.luckyDay === today() || (s.mon || 0) < 70 ? "disabled" : ""}>${av.luckyDay === today() ? "Lucky Rare+ Pod (Used today)" : "🍀 Lucky Rare+ Pod · 70 mon"}</button>`;
    openModal(`${head("🪺 Woven Nest Pods")}
      <p class="muted" style="margin-top:0">Each pod welcomes one of <strong>${BIRD_IDS.length} birds</strong> into your collection (${nestsLeft()}/${DAILY_NEST_CAP} pods left today).</p>
      ${oddsTiles()}
      <div style="display:flex;gap:10px;flex-wrap:wrap">${podButtons()}${guarBtn}${luckyBtn}</div>`, bindPods);
  }

  function showHatch(res) {
    const t = BIRD_TIERS[res.tier], m = res.meta;
    const title = res.id === EGG_ULTRA_CHASE_ID ? `🌠 ULTRA CHASE! ${esc(res.sp[1])}` : esc(res.sp[1]);
    openModal(`${head(title, `<i>${esc(m.sci)}</i> · ${esc(m.habit)}`)}
      <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin:12px 0">
        <div style="width:150px;height:150px;flex:0 0 150px;background:radial-gradient(circle,${t.color}55,transparent 70%);border-radius:16px;display:grid;place-items:center">${petSvg(res.id, 2, "love", { size: 140, act: BIRD_BEHAVIOURS[res.id] ? "signature" : "" })}</div>
        <div style="flex:1;min-width:220px">
          <span class="pill" style="color:${t.color};border-color:${t.color}">${esc(t.label)} · ${esc(m.chance)}</span>
          <p style="margin:8px 0">${esc(res.sp[8])}</p>
          <p style="margin:0;font-weight:700;color:${res.dupe ? "#ffd84d" : "#8cff98"}">${res.dupe ? "Already in your aviary → +60 XP &amp; 100% Joy!" : "New bird! Added to your aviary and Winterfest Pets."}</p>
          <small class="muted">${nestsLeft()}/${DAILY_NEST_CAP} pods left today</small>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${podButtons()}</div>`, bindPods);
  }

  function showHabitat(zone) {
    const hab = BIRD_HABITATS[zone] || EXTRA_BAYS[zone];
    const list = BIRD_HABITATS[zone]
      ? BIRD_LIST.filter((r) => r.zone === zone)
      : BIRD_LIST.filter((r) => BAY_BIRDS[zone]?.includes(r.id));
    const x = xs();
    const got = list.filter((r) => !!x?.pets?.[r.id]).length;
    const av = x ? ensureDawnAviary(x) : null;
    const care = av ? ((av.habCare ||= {})[zone] ||= { day: "", mask: 0, bonus: 0 }) : { day: "", mask: 0, bonus: 0 };
    if (care.day !== today()) { care.day = today(); care.mask = 0; care.bonus = 0; }
    const CARE_ACTS = [[1, "🌾 Fill Feeders"], [2, "🫧 Mist Flight"], [4, "🧸 Enrich Perches"]];
    const doneCnt = CARE_ACTS.filter(([bit]) => (care.mask & bit) !== 0).length;
    const careBar = x ? `<div style="padding:10px 12px;border-radius:10px;border:1px solid ${hab.color}88;background:rgba(255,255,255,.06);margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <strong style="font-size:13px">🌿 Aviary Care &amp; Enrichment (${doneCnt}/3 today)</strong>
        <small class="muted">Each: +12 mon, +8 Bells &amp; +15 XP to flight birds · 3/3 Harmony: +35 mon &amp; +20 Bells!</small>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${CARE_ACTS.map(([bit, lbl]) => {
          const fl = (care.mask & bit) !== 0;
          return `<button type="button" class="btn btn-sm${fl ? "" : " btn-accent"}" data-bcare="${bit}" ${fl ? "disabled" : ""}>${fl ? "✓ " : ""}${lbl}</button>`;
        }).join("")}
      </div>
    </div>` : "";
    openModal(`${head(`${hab.badge} ${esc(hab.name)} (${got}/${list.length})`, esc(hab.desc))}${careBar}${cardGrid(list, x)}`, (el) => {
      bindSignatures(el, x, ping);
      el.querySelectorAll("[data-bcare]").forEach((b) => (b.onclick = () => {
        const bit = +b.dataset.bcare;
        if (!x || (care.mask & bit)) return;
        care.mask |= bit; s.mon += 12; x.bells = (x.bells || 0) + 8;
        let boosted = 0;
        for (const r of list) if (x.pets?.[r.id]) { x.pets[r.id].xp = (x.pets[r.id].xp || 0) + 15; x.pets[r.id].joy = Math.min(100, (x.pets[r.id].joy || 0) + 10); boosted++; }
        let msg = `Flight cared for! +12 mon & +8 Bells${boosted ? ` (+15 XP to ${boosted} birds)` : ""}`;
        if (care.mask === 7 && !care.bonus) {
          care.bonus = 1; s.mon += 35; x.bells = (x.bells || 0) + 20;
          if (x.active && x.pets?.[x.active]) x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 25;
          msg = `✨ ${hab.name} Harmony 3/3! +47 mon, +28 Bells & +25 Active XP!`;
          addBurst(680, 396, hab.color, 50);
        }
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); toast(msg);
        showHabitat(zone);
      }));
    });
  }

  function showCodex(filter = "all") {
    const x = xs();
    openModal(`${head(`📋 Rarity Board &amp; Field Codex (${owned().length}/${BIRD_IDS.length})`, Object.values(BIRD_TIERS).map((t) => `${t.label} ${t.totalPct} (${t.count})`).join(" · "))}
      <div class="chips" style="margin-bottom:10px">${FILTERS(filter)}</div>${cardGrid(filterBirds(filter), x)}`, (el) => {
      bindSignatures(el, x, ping);
      el.querySelectorAll("[data-bf]").forEach((b) => (b.onclick = () => showCodex(b.dataset.bf)));
    });
  }

  function showTheatre() {
    const x = xs();
    openModal(`${head(`🎭 Signature Behaviour Theatre (${BIRD_SHOWCASE.length} stars)`, "Press a button to watch the real habit each bird is famous for.")}
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(250px,100%),1fr));gap:10px">${BIRD_SHOWCASE.map((id) => {
        const sig = BIRD_BEHAVIOURS[id], r = BIRD_LIST.find((q) => q.id === id);
        return `<div>${birdCard(r, x)}<small class="muted" style="display:block;padding:4px 6px"><strong style="color:#ffd84d">${esc(sig.tag)}:</strong> ${esc(sig.desc)}</small></div>`;
      }).join("")}</div>`, (el) => bindSignatures(el, x, ping));
  }

  function showChorus() {
    openModal(`${head("🎶 Dawn Chorus Stage", "Echo the birds' song back, one longer verse each time. Tap a perch or press 1–4.")}<div data-stage></div>`, (el) => {
      gameCleanup = mountChorus(el.querySelector("[data-stage]"), {
        ping,
        worldMon: true,
        addMon: (n) => { s.mon += n; save(); },
        hud: () => { refreshHeader(); rebuildRoamers(); hud?.(); },
        onDone: (m) => { toast(m); closeModal(); },
      });
    });
  }

  function scatterSeed() {
    const x = xs();
    if (!x) return toast("The seed bin is still being filled. Try again in a moment.");
    const a = ensureDawnAviary(x);
    seeds = { x: px, y: Math.min(400, py + 4), life: 6, bits: Array.from({ length: 26 }, () => [(Math.random() - 0.5) * 54, (Math.random() - 0.5) * 24]) };
    roamers.forEach((b, i) => { b.to = { x: clampX(seeds.x + Math.cos(i * 0.8) * 42), y: clampY(seeds.y + Math.sin(i * 0.8) * 24) }; b.wait = 0; });
    ping?.("choice");
    if (a.seedDay === today()) return toast("The flock hops over for another helping. (Today's keeper tip is already paid.)");
    a.seedDay = today();
    s.mon += SEED_MON;
    let fed = 0;
    for (const id of owned()) {
      x.pets[id].joy = Math.min(100, (x.pets[id].joy || 0) + 8);
      x.pets[id].hunger = Math.min(100, (x.pets[id].hunger || 0) + 8);
      fed++;
    }
    save();
    saveXmas();
    refreshHeader();
    hud?.();
    toast(`The keeper tips you +${SEED_MON} mon for the morning feed${fed ? ` and ${fed} of your birds feel fuller` : ""}.`);
  }

  function perform(b) {
    const sig = BIRD_BEHAVIOURS[b.id];
    if (!sig) return false;
    b.act = "signature";
    b.actTimer = 4;
    b.to = null;
    b.wait = 4;
    b.bubble = `✨ ${sig.tag}!`;
    return true;
  }

  function greet(b) {
    const sp = species(b.id), x = xs();
    hearts.push({ x: b.x, y: b.y - 24, vy: -32, life: 1 });
    ping?.("blip");
    const did = perform(b);
    if (!did) { b.bubble = "♪ chirp!"; b.actTimer = 1.6; b.wait = 1.6; }
    if (b.owned && x?.pets?.[b.id]) {
      const pet = x.pets[b.id], now = Date.now();
      if (now - (pet.patAt || 0) >= 1500) { pet.patAt = now; pet.joy = Math.min(100, (pet.joy || 0) + 4); pet.xp = (pet.xp || 0) + 2; saveXmas(); }
      if (!did) toast(`${pet.name} puffs up happily.`);
    } else if (!did) toast(`${sp[1]} tilts its head hello.`);
  }

  const leave = () => {
    if (!alive) return;
    alive = false;
    if (expTimer !== null) clearInterval(expTimer);
    expTimer = null;
    gameCleanup?.();
    cancelAnimationFrame(raf);
    window.removeEventListener("keydown", onKey, true);
    window.removeEventListener("keyup", onUp, true);
    window.removeEventListener("blur", onBlur);
    box.remove();
    onLeave?.();
  };

  function playToyBox() {
    const x = xs();
    if (!x) return toast("The aviary is still opening up.");
    const a = ensureDawnAviary(x);
    const toys = ["🪶", "🔔", "🍓", "⭐"];
    const toy = toys[Math.floor(Math.random() * toys.length)];
    addBurst(px, py - 12, "#f2c652", 26);
    roamers.forEach((b, i) => {
      b.to = { x: clampX(px + Math.cos(i * 0.9) * 46), y: clampY(py + Math.sin(i * 0.9) * 28) };
      b.wait = 0; b.bubble = `${toy} chirp!`; b.actTimer = 2.5;
      hearts.push({ x: b.x, y: b.y - 20, vy: -30, life: 1 });
    });
    ping?.("done");
    if (a.toyDay === today()) return toast(`Tossed a ${toy}! The flock flutters over. (Daily bonus claimed.)`);
    a.toyDay = today();
    s.mon += 20; x.bells = (x.bells || 0) + 12;
    if (x.active && x.pets?.[x.active]) x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 15;
    save(); saveXmas(); refreshHeader(); hud?.();
    toast(`Aviary Playtime with ${toy}! +20 mon, +12 Snowbells & +15 Active Pet XP!`);
  }

  function showMastery() {
    const x = xs();
    if (!x) return toast("The aviary is still opening up.");
    const a = ensureDawnAviary(x);
    a.mastery ||= {};
    const have = owned().length, total = BIRD_IDS.length, pct = Math.round((have / Math.max(1, total)) * 100);
    const tiers = [
      { id: "m25", pct: 25, label: "🥉 Bronze Birder (25%)", mon: 70, bells: 25 },
      { id: "m50", pct: 50, label: "🥈 Silver Aviary Keeper (50%)", mon: 140, bells: 45 },
      { id: "m75", pct: 75, label: "🥇 Gold Ornithologist (75%)", mon: 250, bells: 85 },
      { id: "m100", pct: 100, label: "👑 Dawn Aviary Grandmaster (100%)", mon: 500, bells: 180 },
    ];
    openModal(`${head(`🏆 Dawn Aviary Mastery`, `${have}/${total} birds (${pct}%)`)}
      <div style="height:12px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;margin-bottom:14px"><div style="height:100%;width:${pct}%;background:#f2c652;border-radius:99px"></div></div>
      <div style="display:grid;gap:8px">${tiers.map((m) => {
        const got = !!a.mastery[m.id], can = pct >= m.pct && !got;
        return `<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16)">
          <div><strong>${m.label}</strong><div class="muted" style="font-size:12px">+${m.mon} mon &amp; +${m.bells} Snowbells</div></div>
          <button type="button" class="btn btn-sm${can ? " btn-accent" : ""}" data-bm="${m.id}" ${can ? "" : "disabled"}>${got ? "Claimed ✓" : pct >= m.pct ? "Claim!" : `${pct}/${m.pct}%`}</button>
        </div>`;
      }).join("")}</div>`, (el) => {
      el.querySelectorAll("[data-bm]").forEach((b) => (b.onclick = () => {
        const m = tiers.find((q) => q.id === b.dataset.bm);
        if (!m || a.mastery[m.id] || pct < m.pct) return;
        a.mastery[m.id] = 1; s.mon += m.mon; x.bells = (x.bells || 0) + m.bells;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        toast(`${m.label} claimed! +${m.mon} mon & +${m.bells} Snowbells!`);
        showMastery();
      }));
    });
  }

  function showQuest() {
    const x = xs();
    if (!x) return toast("The aviary is still opening up.");
    const a = ensureDawnAviary(x);
    if (a.qDay !== today()) { a.qDay = today(); a.qDone = 0; }
    const didSeed = a.seedDay === today(), didToy = a.toyDay === today();
    const ready = didSeed && didToy && !a.qDone;
    openModal(`${head("📋 Daily Dawn Aviary Quest", "Complete both aviary tasks today for +35 mon, +20 Snowbells & +20 Pet XP!")}
      <div style="display:grid;gap:8px;margin-bottom:14px">
        <div style="padding:9px 12px;border-radius:9px;background:rgba(255,255,255,.06)">${didSeed ? "✅" : "⬜"} Scatter Seeds at the Seed Bin</div>
        <div style="padding:9px 12px;border-radius:9px;background:rgba(255,255,255,.06)">${didToy ? "✅" : "⬜"} Toss a Toy from the Toy Box</div>
      </div>
      <div style="text-align:center">
        <button type="button" class="btn btn-accent" id="bd-qclaim" ${ready ? "" : "disabled"}>${a.qDone ? "Quest Claimed Today ✓" : ready ? "Claim +35 mon & +20 Snowbells!" : "Finish both tasks first"}</button>
      </div>`, (el) => {
      el.querySelector("#bd-qclaim").onclick = () => {
        if (!ready) return;
        a.qDone = 1; s.mon += 35; x.bells = (x.bells || 0) + 20;
        if (x.active && x.pets?.[x.active]) x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 20;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        toast("Dawn Aviary Quest Complete! +35 mon, +20 Snowbells & +20 XP!");
        showQuest();
      };
    });
  }

  function showBonds() {
    const x = xs();
    if (!x) return toast("The aviary is still waking up.");
    const av = ensureDawnAviary(x);
    av.bondClaim ||= {};
    const list = owned().map((id) => ({ id, p: x.pets?.[id], sp: species(id) })).filter((r) => r.p && r.sp);
    const totalStars = list.reduce((sum, r) => sum + (r.p.stars || 1), 0);
    const MILESTONES = [
      { id: "b10", need: 10, label: "⭐ 10 Aviary Stars", mon: 100, bells: 35 },
      { id: "b25", need: 25, label: "🌟 25 Aviary Stars", mon: 250, bells: 90 },
      { id: "b50", need: 50, label: "👑 50 Aviary Stars", mon: 500, bells: 180 },
    ];
    openModal(`${head(`⭐ Dawn Aviary Star Bonds (${totalStars} ★)`, "Train birds up to ★5 to evolve their stage & unlock Star Milestones!")}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
        ${MILESTONES.map((m) => {
          const got = !!av.bondClaim[m.id], can = totalStars >= m.need && !got;
          return `<button type="button" class="btn btn-sm${can ? " btn-accent" : ""}" data-bbclaim="${m.id}" ${can ? "" : "disabled"}>${m.label}: ${got ? "Claimed ✓" : totalStars >= m.need ? `Claim +${m.mon}m/+${m.bells}B!` : `${totalStars}/${m.need}`}</button>`;
        }).join("")}
      </div>
      ${list.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:8px">
        ${list.map((r) => {
          const st = Math.min(5, r.p.stars || 1), max = st >= 5;
          return `<div style="padding:8px;border-radius:10px;border:1px solid ${max ? "#ffd27a" : "rgba(255,255,255,.16)"};background:rgba(255,255,255,.06);text-align:center">
            <div>${petSvg(r.id, Math.min(3, st), "happy", { size: 58 })}</div>
            <strong style="font-size:12.5px;display:block">${esc(r.p.name || r.sp[1])}</strong>
            <div style="color:#ffd84d;font-size:12px;margin:2px 0">${"★".repeat(st)}${"☆".repeat(5 - st)}</div>
            <small class="muted" style="display:block;margin-bottom:6px">XP ${r.p.xp || 0}</small>
            <button type="button" class="btn btn-sm${!max && (s.mon || 0) >= 40 ? " btn-accent" : ""}" data-btrain="${r.id}" ${max || (s.mon || 0) < 40 ? "disabled" : ""}>${max ? "Max ★5 ✓" : "Train ★+1 · 40 mon"}</button>
          </div>`;
        }).join("")}
      </div>` : `<p class="muted">Hatch some birds first to build Star Bonds!</p>`}`, (el) => {
      el.querySelectorAll("[data-bbclaim]").forEach((b) => (b.onclick = () => {
        const m = MILESTONES.find((q) => q.id === b.dataset.bbclaim);
        if (!m || av.bondClaim[m.id] || totalStars < m.need) return;
        av.bondClaim[m.id] = 1; s.mon += m.mon; x.bells = (x.bells || 0) + m.bells;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        toast(`${m.label} claimed! +${m.mon} mon & +${m.bells} Snowbells!`);
        showBonds();
      }));
      el.querySelectorAll("[data-btrain]").forEach((b) => (b.onclick = () => {
        const p = x.pets?.[b.dataset.btrain], sp = species(b.dataset.btrain);
        if (!p || !sp || (p.stars || 1) >= 5 || (s.mon || 0) < 40) return;
        s.mon -= 40; p.stars = (p.stars || 1) + 1; p.xp = (p.xp || 0) + 50; p.joy = 100;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        toast(`⭐ ${p.name || sp[1]} reached ★${p.stars}! (+50 XP)`);
        showBonds();
      }));
    });
  }

  function showQuiz(qi = 0, score = 0) {
    const x = xs();
    if (!x) return toast("The aviary is still waking up.");
    const av = ensureDawnAviary(x);
    if (av.quizDay === today()) {
      return openModal(`${head("📖 Dawn Aviary Trivia Quiz", "Daily quiz complete!")}<p style="margin:8px 0">Already completed today's bird quiz! Come back tomorrow.</p>`, () => {});
    }
    if (qi >= 3) {
      av.quizDay = today();
      const win = score >= 2, monR = win ? 35 : 12, bellR = win ? 18 : 6;
      s.mon += monR; x.bells = (x.bells || 0) + bellR;
      if (win && x.active && x.pets?.[x.active]) x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 25;
      save(); saveXmas(); refreshHeader(); hud?.(); ping?.(win ? "done" : "choice");
      return openModal(`${head(`📖 Quiz Complete: ${score}/3`, win ? "Master Ornithologist!" : "Good try!")}<p style="margin:8px 0">Earned <strong>+${monR} mon</strong> &amp; <strong>+${bellR} Snowbells</strong>${win ? " +25 Active Pet XP!" : ""}!</p>`, () => {});
    }
    const seed = [...`${today()}:birdhouse:${qi}`].reduce((acc, c) => (acc * 31 + c.charCodeAt(0)) >>> 0, 13);
    const target = BIRD_LIST[seed % BIRD_LIST.length], sp = species(target.id), hab = BIRD_HABITATS[target.zone] || BIRD_HABITATS.song;
    const others = BIRD_LIST.filter((r) => r.id !== target.id);
    const decoys = [others[(seed + 3) % others.length], others[(seed + 7) % others.length], others[(seed + 13) % others.length]];
    const prompt = qi % 2 === 0
      ? `Which bird has the scientific name <i>${esc(target.sci)}</i>?`
      : `Which bird lives in the <strong>${esc(hab.name)}</strong> (${esc(target.habit)})?`;
    const opts = [target, ...decoys].map((r, i) => ({ r, ok: i === 0, k: (seed + i * 17) % 97 })).sort((a1, b1) => a1.k - b1.k);
    openModal(`${head(`📖 Dawn Aviary Quiz (${qi + 1}/3)`, `Score: ${score}/${qi}`)}
      <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin:10px 0">
        <div style="width:96px;height:96px;border-radius:14px;background:rgba(255,255,255,.06);display:grid;place-items:center">${petSvg(target.id, 1, "happy", { size: 84 })}</div>
        <p style="flex:1;min-width:200px;font-size:15px;margin:0">${prompt}</p>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-top:10px">
        ${opts.map((o, idx) => `<button type="button" class="btn" data-bqopt="${idx}">${esc(species(o.r.id)?.[1] || o.r.id)}</button>`).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-bqopt]").forEach((b) => (b.onclick = () => {
        const ok = opts[+b.dataset.bqopt]?.ok;
        ping?.(ok ? "done" : "blip"); toast(ok ? `✓ Correct! ${sp[1]}!` : `✗ It was ${sp[1]}!`);
        showQuiz(qi + 1, score + (ok ? 1 : 0));
      }));
    });
  }

  function showSupply() {
    const x = xs();
    if (!x) return toast("The aviary is still waking up.");
    const av = ensureDawnAviary(x);
    const ap = x.active && x.pets?.[x.active] ? x.pets[x.active] : null;
    const apName = ap ? (ap.name || species(x.active)?.[1] || "Active Pet") : "No Active Pet";
    const sampleGot = av.sampleDay === today();
    openModal(`${head("🪄 Dawn Aviary Supply & Exchange", `Active Companion: ${esc(apName)}`)}
      <div style="display:grid;gap:8px">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16)">
          <div><strong>🎁 Daily Aviary Sample</strong><div class="muted" style="font-size:12px">Free 1×/day: +10 mon, +8 Snowbells &amp; +15 Active Pet XP</div></div>
          <button type="button" class="btn btn-sm${sampleGot ? "" : " btn-accent"}" data-bex="sample" ${sampleGot ? "disabled" : ""}>${sampleGot ? "Claimed ✓" : "Claim Free"}</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16)">
          <div><strong>🍎 Golden Treat Apple</strong><div class="muted" style="font-size:12px">+35 XP &amp; 100% Joy for ${esc(apName)}</div></div>
          <button type="button" class="btn btn-sm" data-bex="apple" ${!ap || (s.mon || 0) < 15 ? "disabled" : ""}>15 mon</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16)">
          <div><strong>✨ Starlight XP Elixir</strong><div class="muted" style="font-size:12px">+120 XP &amp; 100% Joy for ${esc(apName)}</div></div>
          <button type="button" class="btn btn-sm" data-bex="elixir" ${!ap || (s.mon || 0) < 45 ? "disabled" : ""}>45 mon</button>
        </div>
      </div>`, (el) => {
      el.querySelectorAll("[data-bex]").forEach((b) => (b.onclick = () => {
        const k = b.dataset.bex;
        if (k === "sample" && av.sampleDay !== today()) {
          av.sampleDay = today(); s.mon += 10; x.bells = (x.bells || 0) + 8;
          if (ap) ap.xp = (ap.xp || 0) + 15;
          toast("🎁 Daily Sample claimed! +10 mon, +8 Bells & +15 XP!");
        } else if (k === "apple" && ap && (s.mon || 0) >= 15) {
          s.mon -= 15; ap.xp = (ap.xp || 0) + 35; ap.joy = 100;
          toast(`🍎 ${apName} loved the Golden Apple! +35 XP!`);
        } else if (k === "elixir" && ap && (s.mon || 0) >= 45) {
          s.mon -= 45; ap.xp = (ap.xp || 0) + 120; ap.joy = 100;
          toast(`✨ ${apName} drank Starlight Elixir! +120 XP!`);
        } else return;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("choice"); showSupply();
      }));
    });
  }

  function showTalent() {
    const x = xs();
    if (!x) return toast("The aviary is still waking up.");
    const av = ensureDawnAviary(x);
    if (av.talentDay === today()) {
      return openModal(`${head("🎪 Dawn Aviary Flight Show", "Daily show complete!")}<p style="margin:8px 0">Your birds already performed today! Come back tomorrow.</p>`, () => {});
    }
    const list = owned().map((id) => ({ id, p: x.pets?.[id], sp: species(id) })).filter((r) => r.p && r.sp);
    openModal(`${head("🎪 Dawn Aviary Flight Show", "Pick a bird to perform for mon & Snowbells!")}
      ${list.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px">
        ${list.map((r) => `<div style="padding:8px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);text-align:center">
          <div>${petSvg(r.id, Math.min(3, r.p.stars || 1), "love", { size: 58 })}</div>
          <strong style="font-size:12.5px;display:block">${esc(r.p.name || r.sp[1])}</strong>
          <small class="muted" style="display:block;margin-bottom:6px">★${r.p.stars || 1} · XP ${r.p.xp || 0}</small>
          <button type="button" class="btn btn-sm btn-accent" data-bperf="${r.id}">Perform!</button>
        </div>`).join("")}
      </div>` : `<p class="muted">Hatch a bird first to enter the Flight Show!</p>`}`, (el) => {
      el.querySelectorAll("[data-bperf]").forEach((b) => (b.onclick = () => {
        const id = b.dataset.bperf, p = x.pets?.[id], sp = species(id);
        if (!p || !sp || av.talentDay === today()) return;
        av.talentDay = today();
        const score = Math.min(100, 45 + (p.stars || 1) * 8 + Math.min(20, Math.floor((p.xp || 0) / 25)) + Math.floor(Math.random() * 20));
        const tier = score >= 82 ? ["🥇 Gold Feather", 60, 25] : score >= 65 ? ["🥈 Silver Feather", 35, 14] : ["🥉 Bronze Feather", 20, 8];
        s.mon += tier[1]; x.bells = (x.bells || 0) + tier[2]; p.xp = (p.xp || 0) + 30; p.joy = 100;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(680, 396, "#ffd27a", 60);
        openModal(`${head(`🎪 ${tier[0]}!`, `${esc(p.name || sp[1])} scored ${score}/100!`)}<p style="text-align:center;font-weight:700;color:#8cff98">+${tier[1]} mon, +${tier[2]} Snowbells &amp; +30 XP!</p>`, () => {});
      }));
    });
  }

  function showPlaydate() {
    const x = xs();
    if (!x) return toast("The aviary is still waking up.");
    const av = ensureDawnAviary(x);
    if (av.playdateDay === today()) {
      return openModal(`${head("🎀 Dawn Aviary Playdate", "Daily playdate complete!")}<p style="margin:8px 0">Your birds already had their playdate today! Come back tomorrow.</p>`, () => {});
    }
    const apId = x.active && x.pets?.[x.active] ? x.active : null;
    const apName = apId ? (x.pets[apId].name || species(apId)?.[1] || "Active Pet") : "No Active Pet";
    const list = owned().map((id) => ({ id, p: x.pets?.[id], sp: species(id) })).filter((r) => r.p && r.sp);
    const pool = list.length ? list : AMBASSADORS.map((id) => ({ id, p: null, sp: species(id) })).filter((r) => r.sp);
    openModal(`${head("🎀 Dawn Aviary Playdate", `Pair ${esc(apName)} with a bird! (+20 mon, +12 Bells & +25 XP)`)}
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px">
        ${pool.slice(0, 24).map((r) => `<div style="padding:8px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);text-align:center">
          <div>${petSvg(r.id, 1, "love", { size: 58 })}</div>
          <strong style="font-size:12.5px;display:block">${esc(r.p?.name || r.sp[1])}</strong>
          <button type="button" class="btn btn-sm btn-accent" data-bpd="${r.id}" style="margin-top:6px">Playdate!</button>
        </div>`).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-bpd]").forEach((b) => (b.onclick = () => {
        const pid = b.dataset.bpd, sp = species(pid);
        if (!sp || av.playdateDay === today()) return;
        av.playdateDay = today(); s.mon += 20; x.bells = (x.bells || 0) + 12;
        if (apId && x.pets?.[apId]) { x.pets[apId].xp = (x.pets[apId].xp || 0) + 25; x.pets[apId].joy = 100; }
        if (x.pets?.[pid]) { x.pets[pid].xp = (x.pets[pid].xp || 0) + 25; x.pets[pid].joy = 100; }
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(680, 396, "#ff8fc0", 55);
        openModal(`${head("🎀 Best Playdate Ever!", `${esc(apName)} & ${esc(sp[1])} are best friends!`)}<p style="text-align:center;font-weight:700;color:#8cff98">+20 mon, +12 Snowbells &amp; +25 XP!</p>`, () => {});
      }));
    });
  }

  function showWheel(lastMsg = "") {
    const x = xs();
    if (!x) return toast("The aviary is still waking up.");
    const av = ensureDawnAviary(x);
    const free = av.wheelDay !== today();
    const canPaid = (s.mon || 0) >= 25;
    openModal(`${head("🎡 Dawn Aviary Lucky Wheel", "1 Free Spin daily, or spin again for 25 mon!")}
      ${lastMsg ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(255,216,77,.14);border:1px solid #ffd84d;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:12px">
        <div style="padding:8px;border-radius:8px;background:rgba(255,255,255,.06);text-align:center">🪙 +25 mon</div>
        <div style="padding:8px;border-radius:8px;background:rgba(255,255,255,.06);text-align:center">🔔 +18 Snowbells</div>
        <div style="padding:8px;border-radius:8px;background:rgba(255,255,255,.06);text-align:center">✨ +45 Active XP</div>
        <div style="padding:8px;border-radius:8px;background:rgba(255,255,255,.06);text-align:center">🥚 Free Nest Pod!</div>
      </div>
      <div style="text-align:center">
        <button type="button" class="btn btn-accent" id="bd-spin" ${free || canPaid ? "" : "disabled"}>${free ? "🎡 Free Daily Spin!" : "🎡 Spin Again · 25 mon"}</button>
      </div>`, (el) => {
      el.querySelector("#bd-spin").onclick = () => {
        if (!free && (s.mon || 0) < 25) return;
        if (free) av.wheelDay = today();
        else s.mon -= 25;
        const r = Math.random();
        let msg = "";
        if (r < 0.30) { s.mon += 25; msg = "🪙 Won +25 mon!"; }
        else if (r < 0.58) { x.bells = (x.bells || 0) + 18; msg = "🔔 Won +18 Snowbells!"; }
        else if (r < 0.84) {
          if (x.active && x.pets?.[x.active]) { x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 45; x.pets[x.active].joy = 100; }
          else s.mon += 20;
          msg = x.active ? `✨ +45 XP for ${species(x.active)?.[1] || "your pet"}!` : "🪙 Won +20 mon!";
        } else {
          const res = rollBirdPod({ xs, save: saveXmas });
          msg = `🥚 Jackpot! ${res.sp[1]} (${res.dupe ? "+60 XP!" : "New bird!"})`;
          addBurst(680, 396, BIRD_TIERS[res.tier].color, 65);
        }
        save(); saveXmas(); refreshHeader(); rebuildRoamers(); hud?.(); ping?.("done");
        showWheel(msg);
      };
    });
  }

  function showSpa(lastMsg = "") {
    const x = xs();
    if (!x) return toast("The aviary is still waking up.");
    const av = ensureDawnAviary(x);
    if (av.spaDay !== today()) { av.spaDay = today(); av.spasToday = 0; }
    const left = Math.max(0, 3 - (av.spasToday || 0));
    const list = owned().map((id) => ({ id, p: x.pets?.[id], sp: species(id) })).filter((r) => r.p && r.sp);
    const pool = list.length ? list : AMBASSADORS.map((id) => ({ id, p: null, sp: species(id) })).filter((r) => r.sp);
    openModal(`${head("🛁 Preening & Mist Spa", `Refresh a bird with a warm mist bath! (${left}/3 left today · +15 mon, +10 Bells & +30 XP · Total: ${av.spasTotal || 0})`)}
      ${lastMsg ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(127,232,255,.14);border:1px solid #7fe8ff;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(155px,1fr));gap:8px">
        ${pool.slice(0, 24).map((r) => `<div style="padding:8px;border-radius:10px;border:1px solid rgba(127,232,255,.25);background:rgba(127,232,255,.07);text-align:center">
          <div>${petSvg(r.id, 1, "happy", { size: 58 })}</div>
          <strong style="font-size:12.5px;display:block">${esc(r.p?.name || r.sp[1])}</strong>
          <button type="button" class="btn btn-sm btn-accent" data-spa="${r.id}" style="margin-top:6px" ${left ? "" : "disabled"}>🛁 Mist Bath</button>
        </div>`).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-spa]").forEach((b) => (b.onclick = () => {
        if ((av.spasToday || 0) >= 3) return;
        const pid = b.dataset.spa, sp = species(pid);
        if (!sp) return;
        av.spasToday = (av.spasToday || 0) + 1;
        av.spasTotal = (av.spasTotal || 0) + 1;
        s.mon += 15; x.bells = (x.bells || 0) + 10;
        if (x.pets?.[pid]) { x.pets[pid].xp = (x.pets[pid].xp || 0) + 30; x.pets[pid].joy = 100; }
        else if (x.active && x.pets?.[x.active]) { x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 30; }
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(355, 272, "#7fe8ff", 48);
        showSpa(`🛁 ${esc(sp[1])} is gleaming & refreshed! +15 mon, +10 Snowbells & +30 XP!`);
      }));
    });
  }

  function showExpedition(lastMsg = "", preferredId = "") {
    if (expTimer) { clearInterval(expTimer); expTimer = null; }
    const x = xs();
    if (!x) return toast("The aviary is still waking up.");
    const av = ensureDawnAviary(x);
    const TIERS = {
      glide:  { label: "🕊️ Meadow Glide", sec: 15, mon: 14, bells: 8, xp: 15, feather: 0 },
      canopy: { label: "🌲 Canopy Flight", sec: 45, mon: 32, bells: 18, xp: 35, feather: 0 },
      peak:   { label: "🏔️ Cloud-Peak Soar", sec: 90, mon: 65, bells: 35, xp: 75, feather: 1 },
    };
    const list = owned().map((id) => ({ id, p: x.pets?.[id], sp: species(id) })).filter((r) => r.p && r.sp);
    const choices = list.length ? list : AMBASSADORS.map((id) => ({ id, p: null, sp: species(id) })).filter((r) => r.sp);
    const selectedId = [preferredId, x.active].find((id) => choices.some((choice) => choice.id === id)) || choices[0]?.id;
    if (av.exp && !Object.hasOwn(TIERS, av.exp.tier)) {
      av.exp = null;
      saveXmas();
    }
    if (av.exp) {
      const job = av.exp;
      if (!Number.isFinite(job.endAt)) {
        job.endAt = Date.now();
        saveXmas();
      }
      const t = TIERS[av.exp.tier], sp = species(av.exp.pid);
      const leftMs = Math.max(0, av.exp.endAt - Date.now());
      const pct = expeditionPercent(t.sec, leftMs);
      const ready = leftMs <= 0;
      const explorerPet = x.pets?.[job.pid];
      const explorerStage = explorerPet ? petStage(petLevel(explorerPet).level) : 2;
      const recipient = expeditionCompanion(x, job.pid);
      const recipientName = (pet) => esc(pet.name || species(pet.sp)?.[1] || "your companion");
      const xpPreview = recipient ? `, +${t.xp} XP for ${recipientName(recipient)}` : "";
      openModal(`${head(`🧭 Skyward Expedition · ${t.label}`, `Golden Feathers: ${av.feathers || 0}`)}
        <div style="text-align:center;padding:10px 0">
          <div>${sp ? petSvg(job.pid, explorerStage, ready ? "love" : "happy", { size: 96, variant: explorerPet?.variant }) : ""}</div>
          <strong style="font-size:15px;display:block;margin:6px 0">${esc(explorerPet?.name || sp?.[1] || "Flyer")}</strong>
          <div style="max-width:340px;margin:8px auto;height:12px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden">
            <div id="bd-exp-bar" style="height:100%;width:${pct}%;background:linear-gradient(90deg,#7fe8ff,#ffd84d);transition:width .3s"></div>
          </div>
          <div id="bd-exp-eta" class="muted" style="font-size:13px;margin-bottom:12px">${ready ? "Flight complete! Ready to claim." : `${Math.ceil(leftMs / 1000)}s remaining…`}</div>
          ${ready
            ? `<button type="button" class="btn btn-accent" id="bd-exp-claim">🎁 Claim (+${t.mon} mon, +${t.bells} Bells${xpPreview}${t.feather ? ", +1 Golden Feather" : ""})</button>`
            : `<button type="button" class="btn btn-sm" id="bd-exp-rush" ${(s.mon || 0) >= 10 ? "" : "disabled"}>⚡ Rush Finish · 10 mon</button>`}
        </div>`, (el) => {
        const claimBtn = el.querySelector("#bd-exp-claim"), rushBtn = el.querySelector("#bd-exp-rush");
        if (claimBtn) claimBtn.onclick = () => {
          if (!alive || !el.contains(claimBtn) || av.exp !== job || job.endAt > Date.now()) return;
          s.mon += t.mon; x.bells = (x.bells || 0) + t.bells;
          if (t.feather) av.feathers = (av.feathers || 0) + t.feather;
          const awardedPet = awardCompanionXp(x, job.pid, t.xp);
          av.exp = null; save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(1005, 272, "#ffd84d", 55);
          showExpedition(`🎁 Flight complete! +${t.mon} mon, +${t.bells} Snowbells${awardedPet ? `, +${t.xp} XP for ${recipientName(awardedPet)}` : ""}${t.feather ? ", +1 Golden Feather!" : "!"}`);
        };
        if (rushBtn) rushBtn.onclick = () => {
          if (!alive || !el.contains(rushBtn) || (s.mon || 0) < 10 || av.exp !== job) return;
          if (job.endAt <= Date.now()) return showExpedition();
          s.mon -= 10; av.exp.endAt = Date.now(); save(); saveXmas(); refreshHeader(); hud?.(); showExpedition();
        };
        if (!ready) {
          expTimer = setInterval(() => {
            if (!alive || !el.contains(rushBtn) || av.exp !== job) { clearInterval(expTimer); expTimer = null; return; }
            const rem = Math.max(0, av.exp.endAt - Date.now());
            const bar = el.querySelector("#bd-exp-bar"), eta = el.querySelector("#bd-exp-eta");
            if (bar) bar.style.width = `${expeditionPercent(t.sec, rem)}%`;
            if (eta) eta.textContent = rem <= 0 ? "Flight complete! Ready to claim." : `${Math.ceil(rem / 1000)}s remaining…`;
            if (rem <= 0) { clearInterval(expTimer); expTimer = null; showExpedition(); }
          }, 500);
        }
      });
      return;
    }
    openModal(`${head("🧭 Skyward Expeditions", `Send a bird on a flight for mon, Snowbells & Golden Feathers! (Feathers: ${av.feathers || 0})`)}
      ${lastMsg ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(255,216,77,.14);border:1px solid #ffd84d;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="margin-bottom:10px"><label style="font-size:13px">Flyer: <select id="bd-exp-pet" style="margin-left:6px;padding:4px 8px;border-radius:8px;background:#1a152e;color:#fff;border:1px solid rgba(255,255,255,.25)">${choices.map((r) => `<option value="${esc(r.id)}"${r.id === selectedId ? " selected" : ""}>${esc(r.p?.name || r.sp[1])}</option>`).join("")}</select></label></div>
      ${choices.length ? "" : `<p class="muted">No expedition companions are available.</p>`}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:8px">
        ${Object.entries(TIERS).map(([k, t]) => `<div style="padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);text-align:center">
          <strong style="display:block;font-size:14px">${t.label}</strong>
          <div class="muted" style="font-size:12px;margin:4px 0">${t.sec}s · +${t.mon} mon · +${t.bells} Bells · up to +${t.xp} pet XP${t.feather ? " · +1 Feather" : ""}</div>
          <button type="button" class="btn btn-sm btn-accent" data-bde="${k}"${choices.length ? "" : " disabled"} style="margin-top:6px">Fly Out</button>
        </div>`).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-bde]").forEach((b) => (b.onclick = () => {
        const tier = b.dataset.bde, pid = el.querySelector("#bd-exp-pet").value;
        if (!alive || !el.contains(b) || av.exp || !Object.hasOwn(TIERS, tier)) return;
        const companion = choices.find((choice) => choice.id === pid);
        const ownedNow = owned().some((id) => x.pets?.[id] && species(id));
        if (!companion || (ownedNow ? !x.pets?.[pid] : !!companion.p)) return showExpedition("", pid);
        av.exp = { pid, tier, endAt: Date.now() + TIERS[tier].sec * 1000 };
        saveXmas(); ping?.("tap"); showExpedition();
      }));
    });
  }

  function showStudio(selId = "", bgKey = "dawn", pose = "happy", lastMsg = "") {
    const x = xs();
    if (!x) return toast("The aviary is still waking up.");
    const av = ensureDawnAviary(x);
    const list = owned().map((id) => ({ id, p: x.pets?.[id], sp: species(id) })).filter((r) => r.p && r.sp);
    const pool = list.length ? list : AMBASSADORS.map((id) => ({ id, p: null, sp: species(id) })).filter((r) => r.sp);
    const pid = selId && pool.some((r) => r.id === selId) ? selId : pool[0]?.id;
    const sp = species(pid);
    const BGS = {
      dawn:   { name: "🌅 Dawn Sky", grad: "linear-gradient(135deg,#4f5b9e,#f2a679)" },
      hedge:  { name: "🌿 Hedgerow Blossoms", grad: "linear-gradient(135deg,#2b5e42,#77b86f)" },
      pool:   { name: "🪷 Reed & Shore Pool", grad: "linear-gradient(135deg,#1d4e66,#5fb0c4)" },
      canopy: { name: "🌺 Sun Canopy Court", grad: "linear-gradient(135deg,#783150,#e3914b)" },
    };
    const bg = BGS[bgKey] || BGS.dawn;
    const bonusReady = av.photoDay !== today();
    openModal(`${head("📸 Dawn Aviary Photo Studio", `Snap an aviary postcard! (Saved: ${av.postcards || 0}${bonusReady ? " · Daily bonus: +15 mon & +10 Bells!" : ""})`)}
      ${lastMsg ? `<div style="padding:8px 12px;border-radius:10px;background:rgba(255,216,77,.14);border:1px solid #ffd84d;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
        <select id="bd-st-pet" style="padding:4px 8px;border-radius:8px;background:#1a152e;color:#fff;border:1px solid rgba(255,255,255,.25)">${pool.map((r) => `<option value="${r.id}" ${r.id === pid ? "selected" : ""}>${esc(r.p?.name || r.sp[1])}</option>`).join("")}</select>
        <select id="bd-st-bg" style="padding:4px 8px;border-radius:8px;background:#1a152e;color:#fff;border:1px solid rgba(255,255,255,.25)">${Object.entries(BGS).map(([k, v]) => `<option value="${k}" ${k === bgKey ? "selected" : ""}>${v.name}</option>`).join("")}</select>
        <select id="bd-st-pose" style="padding:4px 8px;border-radius:8px;background:#1a152e;color:#fff;border:1px solid rgba(255,255,255,.25)">
          <option value="happy" ${pose === "happy" ? "selected" : ""}>😊 Perched</option>
          <option value="love" ${pose === "love" ? "selected" : ""}>💖 Adored</option>
          <option value="signature" ${pose === "signature" ? "selected" : ""}>✨ Signature</option>
        </select>
      </div>
      <div style="padding:18px;border-radius:14px;background:${bg.grad};border:2px solid #ffd27a;text-align:center;margin-bottom:12px">
        <div>${petSvg(pid, 2, pose, { size: 112 })}</div>
        <div style="font-weight:800;font-size:15px;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.5);margin-top:6px">Greetings from Dawn Aviary! — ${esc(sp?.[1] || "")}</div>
        <div style="font-size:11.5px;color:rgba(255,255,255,.85)">${bg.name}</div>
      </div>
      <div style="text-align:center"><button type="button" class="btn btn-accent" id="bd-st-snap">📸 Snap Postcard</button></div>`, (el) => {
      const sync = () => showStudio(el.querySelector("#bd-st-pet").value, el.querySelector("#bd-st-bg").value, el.querySelector("#bd-st-pose").value);
      el.querySelector("#bd-st-pet").onchange = sync;
      el.querySelector("#bd-st-bg").onchange = sync;
      el.querySelector("#bd-st-pose").onchange = sync;
      el.querySelector("#bd-st-snap").onclick = () => {
        av.postcards = (av.postcards || 0) + 1;
        let msg = `📸 Saved postcard #${av.postcards} of ${esc(sp?.[1] || "bird")}!`;
        if (av.photoDay !== today()) {
          av.photoDay = today(); s.mon += 15; x.bells = (x.bells || 0) + 10;
          msg += " (+15 mon & +10 Snowbells!)";
        }
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(420, 620, "#ffd27a", 45);
        showStudio(pid, bgKey, pose, msg);
      };
    });
  }

  function showPlumage(lastMsg = "") {
    const x = xs();
    if (!x) return toast("The aviary is still waking up.");
    const av = ensureDawnAviary(x);
    const RARE = [
      ["dawnphoenix", "Dawn Phoenix", "Radiant gold-amber tail streamers lit by sunrise."],
      ["aurorapeacock", "Aurora Peacock", "Iridescent aurora-borealis train with starry eyespots."],
      ["hyacinthmacaw", "Hyacinth Macaw", "Deep cobalt plumage with bright golden eye-ring."],
      ["spixmacaw", "Spix's Macaw", "Powder-blue crest and misty slate-grey face."],
      ["quetzal", "Resplendent Quetzal", "Emerald breast & crimson belly with twin tail plumes."],
      ["birdofparadise", "Raggiana Bird-of-Paradise", "Fiery sunset-orange flank plumes."],
      ["whitepeacock", "White Peafowl", "Pure leucistic snow-white fan feathers."],
      ["lyrebird", "Superb Lyrebird", "Lyre-shaped silver & chestnut display tail."],
    ];
    const studyReady = av.plumageDay !== today();
    const gotCount = RARE.filter(([id]) => !!x.pets?.[id]).length;
    openModal(`${head("🪶 Plumage & Crest Lab", `Rare Plumages Catalogued: ${gotCount}/${RARE.length} · Run a daily feather study for +12 mon & +20 Active XP!`)}
      ${lastMsg ? `<div style="padding:8px 12px;border-radius:10px;background:rgba(197,131,255,.16);border:1px solid #c583ff;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;margin-bottom:12px">
        ${RARE.map(([id, title, note]) => {
          const got = !!x.pets?.[id];
          return `<div style="padding:9px;border-radius:10px;border:1px solid ${got ? "#c583ff" : "rgba(255,255,255,.14)"};background:${got ? "rgba(197,131,255,.1)" : "rgba(255,255,255,.04)"}">
            <div style="display:flex;align-items:center;gap:8px">
              ${petSvg(id, 1, "happy", { size: 46 })}
              <div><strong style="font-size:12.5px">${title}</strong><div style="font-size:11px;color:${got ? "#9effa8" : "#aaa"}">${got ? "In Collection ✓" : "Undiscovered"}</div></div>
            </div>
            <p class="muted" style="font-size:11.5px;margin:6px 0 0">${note}</p>
          </div>`;
        }).join("")}
      </div>
      <div style="text-align:center"><button type="button" class="btn btn-accent" id="bd-plu-scan" ${studyReady ? "" : "disabled"}>${studyReady ? "🪶 Run Daily Plumage Study (+12 mon, +20 XP)" : "Daily Plumage Study Complete ✓"}</button></div>`, (el) => {
      el.querySelector("#bd-plu-scan").onclick = () => {
        if (av.plumageDay === today()) return;
        av.plumageDay = today(); s.mon += 12;
        if (x.active && x.pets?.[x.active]) { x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 20; x.pets[x.active].joy = 100; }
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(940, 620, "#c583ff", 50);
        showPlumage("🪶 Plumage study logged! +12 mon & +20 Active XP!");
      };
    });
  }

  function showNursery(lastMsg = "") {
    const x = xs();
    if (!x) return toast("The aviary is still waking up.");
    const av = ensureDawnAviary(x);
    const doneToday = av.nurseryDay === today();
    openModal(`${head("🥚 Brood & Nestling Nursery", `${doneToday ? "Brood tended today ✓" : "1 Free Daily Brood Incubation available"} · Total Broods: ${av.clutches || 0}`)}
      ${lastMsg ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(255,216,77,.14);border:1px solid #ffd84d;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px">
        <div style="padding:12px;border-radius:12px;border:1px solid rgba(255,190,80,.4);background:rgba(255,190,80,.1);text-align:center">
          <div style="font-size:28px">☀️</div>
          <strong style="display:block;font-size:14px;margin:4px 0">Sunlit Brood</strong>
          <div class="muted" style="font-size:12px;margin-bottom:8px">+28 mon &amp; +25 XP to Active Pet</div>
          <button type="button" class="btn btn-sm btn-accent" data-bbrood="sun" ${doneToday ? "disabled" : ""}>Warm Sunlit Brood</button>
        </div>
        <div style="padding:12px;border-radius:12px;border:1px solid rgba(155,170,255,.4);background:rgba(155,170,255,.1);text-align:center">
          <div style="font-size:28px">🌙</div>
          <strong style="display:block;font-size:14px;margin:4px 0">Moonlit Brood</strong>
          <div class="muted" style="font-size:12px;margin-bottom:8px">+22 Snowbells &amp; +45 XP to Active Pet</div>
          <button type="button" class="btn btn-sm btn-accent" data-bbrood="moon" ${doneToday ? "disabled" : ""}>Tend Moonlit Brood</button>
        </div>
      </div>`, (el) => {
      el.querySelectorAll("[data-bbrood]").forEach((b) => (b.onclick = () => {
        if (av.nurseryDay === today()) return;
        const mode = b.dataset.bbrood;
        av.nurseryDay = today();
        av.clutches = (av.clutches || 0) + 1;
        if (mode === "sun") {
          s.mon += 28;
          if (x.active && x.pets?.[x.active]) { x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 25; x.pets[x.active].joy = 100; }
        } else {
          x.bells = (x.bells || 0) + 22;
          if (x.active && x.pets?.[x.active]) { x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 45; x.pets[x.active].joy = 100; }
        }
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(530, 620, "#ffd84d", 55);
        showNursery(mode === "sun" ? "☀️ Sunlit Brood tended! +28 mon & +25 Active XP!" : "🌙 Moonlit Brood tended! +22 Snowbells & +45 Active XP!");
      }));
    });
  }

  function showVocalStudio(lastMsg = "") {
    const x = xs();
    if (!x) return toast("The aviary is still waking up.");
    const av = ensureDawnAviary(x);
    if (av.vocalDay !== today()) { av.vocalDay = today(); av.vocalsToday = 0; }
    const left = Math.max(0, 3 - (av.vocalsToday || 0));
    const list = owned().map((id) => ({ id, p: x.pets?.[id], sp: species(id) })).filter((r) => r.p && r.sp);
    const pool = list.length ? list : AMBASSADORS.map((id) => ({ id, p: null, sp: species(id) })).filter((r) => r.sp);
    openModal(`${head("🎵 Songbird Vocal Studio", `Coach a bird in Dawn Chorus harmonies! (${left}/3 left today · +20 mon, +12 Bells & +35 XP · Total: ${av.vocalsTotal || 0})`)}
      ${lastMsg ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(127,232,255,.14);border:1px solid #7fe8ff;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(155px,1fr));gap:8px">
        ${pool.slice(0, 24).map((r) => `<div style="padding:8px;border-radius:10px;border:1px solid rgba(127,232,255,.25);background:rgba(127,232,255,.07);text-align:center">
          <div>${petSvg(r.id, 1, "love", { size: 58 })}</div>
          <strong style="font-size:12.5px;display:block">${esc(r.p?.name || r.sp[1])}</strong>
          <button type="button" class="btn btn-sm btn-accent" data-vocal="${r.id}" style="margin-top:6px" ${left ? "" : "disabled"}>🎵 Coach Song</button>
        </div>`).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-vocal]").forEach((b) => (b.onclick = () => {
        if ((av.vocalsToday || 0) >= 3) return;
        const pid = b.dataset.vocal, sp = species(pid);
        if (!sp) return;
        av.vocalsToday = (av.vocalsToday || 0) + 1;
        av.vocalsTotal = (av.vocalsTotal || 0) + 1;
        s.mon += 20; x.bells = (x.bells || 0) + 12;
        if (x.pets?.[pid]) { x.pets[pid].xp = (x.pets[pid].xp || 0) + 35; x.pets[pid].joy = 100; }
        else if (x.active && x.pets?.[x.active]) { x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 35; }
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(830, 620, "#7fe8ff", 48);
        showVocalStudio(`🎵 ${esc(sp[1])} sang a crystal-clear melody! +20 mon, +12 Snowbells & +35 XP!`);
      }));
    });
  }

  function showTrophyJournal(lastMsg = "") {
    const x = xs();
    if (!x) return toast("The aviary is still waking up.");
    const av = ensureDawnAviary(x);
    const stats = [
      ["🐦 Birds Collected", `${owned().length} / ${BIRD_IDS.length}`],
      ["🪶 Golden Feathers", `${av.feathers || 0}`],
      ["🛁 Mist Spa Baths", `${av.spasTotal || 0}`],
      ["📸 Postcards Snapped", `${av.postcards || 0}`],
      ["🥚 Broods Incubated", `${av.clutches || 0}`],
      ["🎵 Vocal Sessions", `${av.vocalsTotal || 0}`],
    ];
    const stampClaimed = av.journalDay === today();
    openModal(`${head("🏅 Dawn Aviary Trophy Hall & Field Journal", "Your Grand Aviary records & daily keeper stipend!")}
      ${lastMsg ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(255,216,77,.14);border:1px solid #ffd84d;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-bottom:14px">
        ${stats.map(([k, v]) => `<div style="padding:10px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);text-align:center">
          <div class="muted" style="font-size:12px">${k}</div>
          <strong style="font-size:16px;color:#ffd84d">${v}</strong>
        </div>`).join("")}
      </div>
      <div style="text-align:center"><button type="button" class="btn btn-accent" id="bd-jclaim" ${stampClaimed ? "disabled" : ""}>${stampClaimed ? "Daily Journal Stipend Claimed ✓" : "🏅 Sign Field Journal (+25 mon & +15 Snowbells)"}</button></div>`, (el) => {
      const claim = el.querySelector("#bd-jclaim");
      claim.onclick = () => {
        if (!alive || claim.disabled || !el.contains(claim)) return;
        const day = today();
        if (av.journalDay === day) return showTrophyJournal();
        av.journalDay = day;
        s.mon = (Number(s.mon) || 0) + 25;
        x.bells = (Number(x.bells) || 0) + 15;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(680, 235, "#ffd84d", 55);
        showTrophyJournal("🏅 Field Journal signed! +25 mon & +15 Snowbells!");
      };
    });
  }

  $("#bd-out").onclick = leave;
  $("#bd-toy-btn").onclick = playToyBox;
  $("#bd-quest-btn").onclick = showQuest;
  $("#bd-bonds-btn").onclick = showBonds;
  $("#bd-quiz-btn").onclick = () => showQuiz(0, 0);
  $("#bd-supply-btn").onclick = showSupply;
  $("#bd-talent-btn").onclick = showTalent;
  $("#bd-playdate-btn").onclick = showPlaydate;
  $("#bd-wheel-btn").onclick = () => showWheel("");
  $("#bd-spa-btn").onclick = () => showSpa("");
  $("#bd-exp-btn").onclick = () => showExpedition("");
  $("#bd-studio-btn").onclick = () => showStudio("");
  $("#bd-plumage-btn").onclick = () => showPlumage("");
  $("#bd-nursery-btn").onclick = () => showNursery("");
  $("#bd-vocal-btn").onclick = () => showVocalStudio("");
  $("#bd-trophy-btn").onclick = () => showTrophyJournal("");
  $("#bd-mastery-btn").onclick = showMastery;
  $("#bd-codex-btn").onclick = () => showCodex();
  $("#bd-theatre-btn").onclick = showTheatre;

  cv.addEventListener("pointerdown", (e) => {
    if (!modalEl.hidden) return;
    const r = cv.getBoundingClientRect();
    walkTarget = { x: Math.max(46, Math.min(WORLD_W - 46, ((e.clientX - r.left) / r.width) * 960 + camX)), y: Math.max(112, Math.min(WORLD_H - 34, ((e.clientY - r.top) / r.height) * 560 + camY)) };
  });

  const STATIONS = [
    { x: 680, y: 404, r: 88, label: `Open a Nest Pod (${BIRD_IDS.length} birds)`, go: showPods },
    { x: 144, y: 166, r: 64, label: "Visit the Hedgerow Song Hall", go: () => showHabitat("song") },
    { x: 1220, y: 166, r: 64, label: "Visit the High Raptor Loft", go: () => showHabitat("raptor") },
    { x: 144, y: 434, r: 64, label: "Visit the Owlery & Twilight Perch", go: () => showHabitat("owlery") },
    { x: 1220, y: 434, r: 64, label: "Visit the Macaw & Parrot Vault", go: () => showHabitat("parrots") },
    { x: 144, y: 576, r: 64, label: "Visit the Reed & Shore Pool", go: () => showHabitat("water") },
    { x: 1220, y: 576, r: 64, label: "Visit the Sun Canopy Court", go: () => showHabitat("tropic") },
    { x: 355, y: 272, r: 62, label: "🛁 Preening & Mist Spa", go: () => showSpa("") },
    { x: 1005, y: 272, r: 62, label: "🧭 Skyward Expeditions", go: () => showExpedition("") },
    { x: 420, y: 620, r: 54, label: "📸 Aviary Photo Studio", go: () => showStudio("") },
    { x: 530, y: 620, r: 54, label: "🥚 Brood & Nestling Nursery", go: () => showNursery("") },
    { x: 830, y: 620, r: 54, label: "🎵 Songbird Vocal Studio", go: () => showVocalStudio("") },
    { x: 940, y: 620, r: 54, label: "🪶 Plumage & Crest Lab", go: () => showPlumage("") },
    { x: 680, y: 235, r: 52, label: "🏅 Dawn Aviary Trophy Hall & Journal", go: () => showTrophyJournal("") },
    { x: 680, y: 120, r: 56, label: "Rarity Board & Field Codex", go: () => showCodex() },
    { x: 850, y: 124, r: 48, label: "Watch the Behaviour Theatre", go: showTheatre },
    { x: 510, y: 124, r: 48, label: "Sing at the Dawn Chorus Stage", go: showChorus },
    { x: 320, y: 710, r: 44, label: "Scatter a scoop of seed", go: scatterSeed },
    { x: 680, y: 758, r: 38, label: "Exit Bird House to Kitsune World", go: leave },
  ];

  function nearby() {
    let best = null, bd = 1e9;
    for (const st of STATIONS) {
      const d = Math.hypot(st.x - px, st.y - py);
      if (d < st.r && d < bd) { bd = d; best = st; }
    }
    if (best) return best;
    for (const b of roamers) {
      const d = Math.hypot(b.x - px, b.y - py);
      if (d < 46 && d < bd) {
        bd = d;
        const sig = BIRD_BEHAVIOURS[b.id];
        best = { label: `${species(b.id)[1]}: ${sig ? sig.btn : "Say hello"}${b.owned ? "" : " (House Ambassador)"}`, go: () => greet(b) };
      }
    }
    return best;
  }

  const onKey = (e) => {
    if (!alive || !box.contains(e.target) || e.isComposing || e.metaKey || e.ctrlKey || e.altKey
      || document.querySelector(".modal, #reader:not([hidden]), #book:not([hidden]), .pop")) return;
    const k = e.key.toLowerCase();
    if (k === "tab") return;
    if (k === "escape") {
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat) return;
      if (!modalEl.hidden) closeModal();
      else leave();
      return;
    }
    if (!modalEl.hidden || e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    if (k === "e" || k === " " || k === "enter") {
      if (k !== "e" && e.target.closest?.("button, a[href], summary")) return; // let a focused button press itself
      e.preventDefault();
      if (!e.repeat) nearby()?.go();
      return;
    }
    if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
      e.preventDefault();
      walkTarget = null;
      keys.add(k);
    }
  };
  const onUp = (e) => keys.delete(e.key.toLowerCase());
  const onBlur = () => keys.clear();
  window.addEventListener("blur", onBlur);
  box.addEventListener("focusout", (event) => { if (!box.contains(event.relatedTarget)) onBlur(); });
  window.addEventListener("keydown", onKey, true);
  window.addEventListener("keyup", onUp, true);

  rebuildRoamers();
  loadXmas().then(() => {
    if (!alive) return;
    const x = xs();
    if (x && recordPetRowVisit(x, "birdhouse")) saveXmas();
    refreshHeader(); rebuildRoamers();
  }).catch(() => {});
  refreshHeader();
  box.focus({ preventScroll: true });

  function label(text, x, y, color = "#fff", font = "700 10px system-ui") {
    g.fillStyle = color;
    g.font = font;
    g.textAlign = "center";
    g.fillText(text, x, y);
  }
  function pill(x, y, w, h, fill, stroke, r = 6) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fillStyle = fill;
    g.fill();
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); }
  }

  function drawBay(zone, x, y, now) {
    const w = 170, h = 80, hab = BIRD_HABITATS[zone] || EXTRA_BAYS[zone];
    const sky = { song: ["#ffd9a0", "#8ab870"], raptor: ["#9ab8e8", "#7a5a44"], owlery: ["#3f3569", "#1d1a38"], parrots: ["#7be0c0", "#1b6b4d"], water: ["#bfeaf4", "#2f8ab0"], tropic: ["#7fe0b0", "#145a3a"] }[zone];
    const grd = g.createLinearGradient(x, y, x, y + h);
    grd.addColorStop(0, sky[0]);
    grd.addColorStop(1, sky[1]);
    pill(x, y, w, h, grd, null, 10);
    g.lineCap = "round";
    if (zone === "water") {
      g.strokeStyle = "rgba(255,255,255,.5)";
      g.lineWidth = 2;
      for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(x + 30 + i * 38, y + h - 14 + Math.sin(now / 700 + i) * 2, 15, 3, 0, 0, 7); g.stroke(); }
      g.strokeStyle = "#4a7a3a";
      for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x + w - 10 - i * 5, y + h - 8); g.lineTo(x + w - 14 - i * 5 + Math.sin(now / 900 + i) * 3, y + 34 + i * 3); g.stroke(); }
    } else {
      g.strokeStyle = zone === "raptor" ? "#4a3020" : "#6a4628";
      g.lineWidth = zone === "raptor" ? 7 : 5;
      g.beginPath();
      g.moveTo(x + 8, y + 66);
      g.quadraticCurveTo(x + w / 2, y + (zone === "tropic" ? 76 : 60), x + w - 8, y + 64);
      g.stroke();
      g.fillStyle = zone === "tropic" ? "#2fb06a" : "#5a9a4a";
      if (zone !== "raptor") for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(x + 14 + i * 24, y + 70 + (i % 2) * 3, 8, 3.5, i, 0, 7); g.fill(); }
    }
    const perchWidth = (w - 12) / BAY_BIRDS[zone].length;
    BAY_BIRDS[zone].forEach((id, i) => {
      const act = BIRD_BEHAVIOURS[id] && Math.floor(now / 3600 + i) % 3 === 0 ? "signature" : "";
      const im = sprite(id, act);
      if (im.complete && im.naturalWidth) g.drawImage(im, x + 6 + i * perchWidth, y + 16 + Math.sin(now / 800 + i * 2) * 1.5, perchWidth - 2, perchWidth);
    });
    g.beginPath();
    g.roundRect(x, y, w, h, 10);
    g.strokeStyle = hab.color;
    g.lineWidth = 3;
    g.stroke();
    pill(x + 12, y - 10, w - 24, 18, "rgba(24,18,40,.9)");
    label(`${hab.badge} ${hab.name}`, x + w / 2, y + 3, "#fff", "700 10.5px system-ui");
  }

  function drawRoom(now) {
    // Dawn sky behind the arched windows
    g.fillStyle = "#4a3a6a";
    g.fillRect(0, 0, WORLD_W, 88);
    for (let wx = 44; wx < WORLD_W - 40; wx += 112) {
      const sky = g.createLinearGradient(0, 8, 0, 66);
      sky.addColorStop(0, "#8ab4f0");
      sky.addColorStop(1, "#ffc890");
      pill(wx, 8, 82, 58, sky, "#f2c652", [34, 34, 4, 4]);
      g.strokeStyle = "rgba(242,198,82,.7)";
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(wx + 41, 8);
      g.lineTo(wx + 41, 66);
      g.moveTo(wx, 40);
      g.lineTo(wx + 82, 40);
      g.stroke();
    }
    // Birds crossing the dawn outside
    g.strokeStyle = "#3a2c52";
    g.lineWidth = 1.6;
    for (let i = 0; i < 8; i++) {
      const bx = ((now / 28 + i * 173) % (WORLD_W + 80)) - 40, by = 20 + (i % 3) * 10 + Math.sin(now / 500 + i) * 3, flap = Math.sin(now / 110 + i) * 3;
      g.beginPath();
      g.moveTo(bx - 6, by - flap);
      g.quadraticCurveTo(bx - 2, by - 2, bx, by);
      g.quadraticCurveTo(bx + 2, by - 2, bx + 6, by - flap);
      g.stroke();
    }
    // Herringbone timber floor
    g.fillStyle = "#e8d0a8";
    g.fillRect(0, 88, WORLD_W, WORLD_H - 88);
    g.strokeStyle = "rgba(150,106,62,.22)";
    g.lineWidth = 2;
    for (let ty = 96; ty < WORLD_H + 10; ty += 22) {
      for (let tx = (ty / 22) % 2 ? 0 : 22; tx < WORLD_W + 20; tx += 44) {
        g.beginPath();
        g.moveTo(tx, ty);
        g.lineTo(tx + 22, ty + 11);
        g.lineTo(tx + 44, ty);
        g.stroke();
      }
    }
    // Morning light shafts
    g.fillStyle = "rgba(255,236,180,.22)";
    for (const sx of [220, 680, 1140]) {
      g.beginPath();
      g.moveTo(sx - 56, 88);
      g.lineTo(sx + 56, 88);
      g.lineTo(sx + 145, WORLD_H - 16);
      g.lineTo(sx - 12, WORLD_H - 16);
      g.closePath();
      g.fill();
    }
    // Central rug and woven Nest Pod rotunda
    g.fillStyle = "#7a3a52";
    g.beginPath();
    g.ellipse(680, 404, 165, 110, 0, 0, 7);
    g.fill();
    g.strokeStyle = "#ffd27a";
    g.lineWidth = 3;
    g.stroke();
    g.fillStyle = "#6a4426";
    g.beginPath();
    g.ellipse(680, 412, 46, 26, 0, 0, 7);
    g.fill();
    g.strokeStyle = "#c89a54";
    g.lineWidth = 2;
    for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(680, 412, 42 - i * 3, 22 - i * 2, (i - 2) * 0.09, 0, 7); g.stroke(); }
    [["#7fe8ff", 656, 402], ["#ffd84d", 680, 390], ["#ff84c8", 704, 402]].forEach(([col, ex, ey], i) => {
      const wob = Math.sin(now / 420 + i * 2) * 0.12;
      g.save();
      g.translate(ex, ey + 8);
      g.rotate(wob);
      g.globalAlpha = 0.3;
      g.fillStyle = col;
      g.beginPath();
      g.arc(0, -10, 16, 0, 7);
      g.fill();
      g.globalAlpha = 1;
      g.fillStyle = "#fff9ec";
      g.beginPath();
      g.ellipse(0, -10, 9, 12.5, 0, 0, 7);
      g.fill();
      g.strokeStyle = col;
      g.stroke();
      g.fillStyle = col;
      for (const [dx, dy] of [[-3, -14], [4, -9], [-2, -5]]) { g.beginPath(); g.arc(dx, dy, 1.6, 0, 7); g.fill(); }
      g.restore();
    });
    // Counter, theatre and chorus stage
    pill(622, 72, 116, 32, "#6c482c", "#ffd27a");
    label("📋 ODDS & CODEX", 680, 92);
    pill(472, 76, 76, 28, "#4a3a78", "#e0a23a");
    label("🎶 CHORUS", 510, 94);
    pill(811, 76, 78, 28, "#6a2a40", "#ffd84d");
    label("🎭 THEATRE", 850, 94);
    // West Wing Mist Spa & East Wing Skyward Expeditions
    pill(310, 240, 90, 64, "#275a6b", "#7fe8ff", 10);
    label("🛁 MIST SPA", 355, 276, "#d9f7ff");
    pill(960, 240, 90, 64, "#3e3a6d", "#ffd84d", 10);
    label("🧭 EXPEDITIONS", 1005, 276, "#ffe896");
    // Trophy Hall & Field Journal Plinth
    pill(632, 218, 96, 34, "#5c431f", "#ffd84d", 8);
    label("🏅 JOURNAL", 680, 239, "#fff2ba");
    // South Stations: Studio, Nursery, Vocal Studio, Plumage Lab
    pill(372, 604, 96, 34, "#483354", "#ffd27a", 8);
    label("📸 STUDIO", 420, 625);
    pill(482, 604, 96, 34, "#5e3e24", "#ffd84d", 8);
    label("🥚 NURSERY", 530, 625, "#fff3cc");
    pill(782, 604, 96, 34, "#1f4b57", "#7fe8ff", 8);
    label("🎵 VOCAL", 830, 625, "#d9f8ff");
    pill(892, 604, 96, 34, "#3b2852", "#c583ff", 8);
    label("🪶 PLUMAGE", 940, 625, "#f2dcff");
    // Seed bin
    pill(298, 698, 44, 24, "#8a5a32", "#ffd27a");
    label("🌻 SEED", 320, 714, "#fff", "700 9px system-ui");
    // Hanging perches
    for (const [hx, hy] of [[460, 190], [900, 190], [460, 520], [900, 520]]) {
      const sway = Math.sin(now / 900 + hx) * 3;
      g.strokeStyle = "rgba(90,60,40,.55)";
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(hx - 12, hy - 34);
      g.lineTo(hx - 14 + sway, hy);
      g.moveTo(hx + 12, hy - 34);
      g.lineTo(hx + 14 + sway, hy);
      g.stroke();
      pill(hx - 18 + sway, hy - 2, 36, 5, "#8a5a32", null, 3);
    }
    for (const [zone, bx, by] of BAYS) drawBay(zone, bx, by, now);
    // Exit mat
    pill(644, 754, 72, 24, "#8a3632", "#ffd27a", 0);
    label("EXIT", 680, 770);
  }

  function moveBirds(dt, moving) {
    for (const b of roamers) {
      if (b.actTimer > 0) {
        b.actTimer -= dt;
        if (b.actTimer <= 0) { b.act = ""; b.bubble = ""; }
      }
      if (b.flying > 0) {
        b.flying = Math.max(0, b.flying - dt / 1.1);
        const k = 1 - b.flying, ease = k * k * (3 - 2 * k);
        b.x = b.flyFrom.x + (b.to.x - b.flyFrom.x) * ease;
        b.y = b.flyFrom.y + (b.to.y - b.flyFrom.y) * ease;
        if (!b.flying) { b.to = null; b.wait = 1.5 + Math.random() * 2; }
        continue;
      }
      // Walking close and fast flushes a bird into a short flight.
      if (moving && !b.act && !seeds && Math.hypot(b.x - px, b.y - py) < 26) {
        b.flyFrom = { x: b.x, y: b.y };
        b.to = randomSpot();
        b.flying = 1;
        b.facing = b.to.x < b.x ? -1 : 1;
        continue;
      }
      b.idle -= dt;
      if (b.idle <= 0 && !b.act && !seeds) {
        b.idle = 8 + Math.random() * 12;
        if (Math.random() < 0.6) perform(b);
      }
      if (b.wait > 0) { b.wait -= dt; continue; }
      if (!b.to) b.to = { x: clampX(b.x + (Math.random() - 0.5) * 110), y: clampY(b.y + (Math.random() - 0.5) * 70) };
      const dx = b.to.x - b.x, dy = b.to.y - b.y, d = Math.hypot(dx, dy);
      if (d < 3) { b.to = null; b.wait = 0.6 + Math.random() * 2.2; continue; }
      const nx = b.x + (dx / d) * 26 * dt, ny = b.y + (dy / d) * 26 * dt;
      if (isSolidPt(nx, ny)) { b.to = null; b.wait = 0.3; continue; }
      b.x = nx;
      b.y = ny;
      b.facing = dx < 0 ? -1 : 1;
    }
  }

  function drawBird(b, now) {
    const im = sprite(b.id, b.act);
    const arc = b.flying > 0 ? Math.sin((1 - b.flying) * Math.PI) * 54 : 0;
    const hop = b.flying > 0 || b.act ? 0 : b.to && b.wait <= 0 ? Math.abs(Math.sin(now / 110 + b.x)) * 4 : 0;
    g.fillStyle = `rgba(0,0,0,${arc ? 0.08 : 0.17})`;
    g.beginPath();
    g.ellipse(b.x, b.y + 15, 13 - arc / 10, 4, 0, 0, 7);
    g.fill();
    if (im.complete && im.naturalWidth) {
      g.save();
      g.translate(b.x, b.y - hop - arc);
      if (b.facing < 0 && !b.act) g.scale(-1, 1);
      if (b.flying > 0) g.rotate(Math.sin(now / 60) * 0.18);
      g.drawImage(im, -23, -29, 46, 48);
      g.restore();
    }
    if (b.owned) { g.fillStyle = "#ffd84d"; g.font = "700 10px system-ui"; g.textAlign = "center"; g.fillText("★", b.x + 18, b.y - 18 - arc); }
    if (b.bubble) {
      g.font = "700 9.5px system-ui";
      const tw = g.measureText(b.bubble).width + 12;
      pill(b.x - tw / 2, b.y - 46, tw, 16, "rgba(24,18,40,.9)");
      label(b.bubble, b.x, b.y - 34, "#ffe896", "700 9.5px system-ui");
    }
  }

  const frame = (now) => {
    if (!alive) return;
    if (!box.isConnected) return leave();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let moving = false;
    if (modalEl.hidden) {
      let ax = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
      let ay = (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
      if (!ax && !ay && walkTarget) {
        const dx = walkTarget.x - px, dy = walkTarget.y - py, d = Math.hypot(dx, dy);
        if (d < 6) walkTarget = null;
        else { ax = dx / d; ay = dy / d; }
      }
      moving = !!(ax || ay);
      if (moving) {
        const m = Math.hypot(ax, ay), nx = px + (ax / m) * 210 * dt, ny = py + (ay / m) * 210 * dt;
        let went = false;
        if (!isSolidPt(nx, py)) { px = nx; went = true; }
        if (!isSolidPt(px, ny)) { py = ny; went = true; }
        if (!went) walkTarget = null;
        dir = Math.abs(ax) > Math.abs(ay) ? (ax < 0 ? "left" : "right") : ay < 0 ? "up" : "down";
        step += dt * 12;
      }
      moveBirds(dt, moving);
      if (seeds && (seeds.life -= dt) <= 0) seeds = null;
    }

    const targetCamX = Math.max(0, Math.min(WORLD_W - 960, px - 480));
    const targetCamY = Math.max(0, Math.min(WORLD_H - 560, py - 280));
    camX += (targetCamX - camX) * Math.min(1, dt * 10);
    camY += (targetCamY - camY) * Math.min(1, dt * 10);
    g.save();
    g.translate(-camX, -camY);

    drawRoom(now);
    if (seeds) {
      g.globalAlpha = Math.min(1, seeds.life);
      g.fillStyle = "#7a5a22";
      for (const [dx, dy] of seeds.bits) g.fillRect(seeds.x + dx, seeds.y + 14 + dy, 3, 2);
      g.globalAlpha = 1;
    }
    const ents = roamers.map((b) => [b.flying > 0 ? 1000 : b.y, () => drawBird(b, now)]);
    ents.push([py, () => drawFox(g, px, py, dir, step, fur, tailsN, s.hat, now, moving)]);
    ents.sort((a, b) => a[0] - b[0]);
    for (const e of ents) e[1]();
    for (const list of [sparks, hearts]) {
      for (let i = list.length - 1; i >= 0; i--) {
        const q = list[i];
        q.x += (q.vx || 0) * dt;
        q.y += q.vy * dt;
        q.life -= dt * 1.2;
        if (q.life <= 0) { list.splice(i, 1); continue; }
        g.globalAlpha = q.life;
        if (q.col) { g.fillStyle = q.col; g.fillRect(q.x - 2.5, q.y - 2.5, 5, 5); }
        else label("♥", q.x, q.y, "#ff4f7a", "700 15px system-ui");
      }
    }
    g.globalAlpha = 1;
    g.restore();

    // Mini-Map HUD (top-right corner of viewport)
    const mx = 830, my = 12, mw = 118, mh = 68;
    g.fillStyle = "rgba(22,18,38,.82)";
    g.beginPath(); g.roundRect(mx, my, mw, mh, 8); g.fill();
    g.strokeStyle = "rgba(242,198,82,.65)"; g.lineWidth = 1.5; g.stroke();
    for (const [x0, y0, x1, y1] of OBSTACLES) {
      g.fillStyle = "rgba(242,198,82,.35)";
      g.fillRect(mx + (x0 / WORLD_W) * mw, my + (y0 / WORLD_H) * mh, Math.max(3, ((x1 - x0) / WORLD_W) * mw), Math.max(3, ((y1 - y0) / WORLD_H) * mh));
    }
    g.fillStyle = "#7fe8ff";
    g.beginPath();
    g.arc(mx + (px / WORLD_W) * mw, my + (py / WORLD_H) * mh, 3.2, 0, Math.PI * 2);
    g.fill();

    const hit = modalEl.hidden ? nearby() : null;
    const lbl = hit ? hit.label : "";
    if (promptEl.dataset.lbl !== lbl) {
      promptEl.dataset.lbl = lbl;
      promptEl.innerHTML = hit
        ? `<button type="button" class="btn btn-accent btn-sm" id="bd-act"><kbd>E</kbd> ${esc(hit.label)}</button>`
        : `<span class="muted">Walk or tap to explore: Nest Pods, habitat flights, the chorus stage, the seed bin and the birds themselves.</span>`;
    }
    const act = hit && promptEl.querySelector("#bd-act");
    if (act) act.onclick = hit.go;
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return leave;
}
