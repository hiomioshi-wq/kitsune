// The walkable interior shared by every pet house built from a pack: four habitats, three hatch pods,
// roaming pets, a daily treat station, the behaviour theatre, the codex and the house's mini-game.
import { awardCompanionXp, expeditionCompanion, expeditionPercent, recordPetRowVisit } from "./petrow-state.js";
import { esc, today } from "../util.js";
import { species } from "../xmas/data.js";
import { petSvg, petUrl } from "../xmas/art.js";
import { xs, loadXmas, save as saveXmas } from "../xmas/core.js";
import { EGG_ULTRA_CHASE_ID } from "../xmas/ultra-chase.js";
import { DAILY_POD_CAP, POD_PRICE, ensureHouse, owned, buyPod, welcome, tierSummary, oddsTiles, petCard, cardGrid, bindSignatures, filterChips, filterPets, mountGame } from "../xmas/petshop.js";

const TREAT_MON = 15;
const BAY_AT = [[54, 72], [1136, 72], [54, 590], [1136, 590]];

export function enterPetHouse(house, o) {
  const { root, s, drawFox, fur, tailsN, toast, ping, save, hud, onLeave } = o;
  const th = house.theme;
  const roam = house.roam || "walk";

  const box = document.createElement("div");
  box.className = "rm rm-explore";
  box.tabIndex = -1;
  box.innerHTML = `
    <div style="position:relative;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at top,${th.wall},#0e0c18);padding:12px;box-sizing:border-box;overflow:hidden">
      <div style="display:flex;justify-content:space-between;align-items:center;width:100%;max-width:820px;margin-bottom:8px;color:#fff;gap:8px;flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <strong style="font-size:15px">${house.icon} ${esc(house.name)}</strong>
          <span class="pill" data-count></span><span class="pill" data-mon></span><span class="pill" data-bells></span>
        </div>
        <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap">
          <button type="button" class="btn btn-sm btn-accent" data-pods>🥚 Hatch</button>
          <button type="button" class="btn btn-sm" data-spotlight>🌟 Spotlight</button>
          <button type="button" class="btn btn-sm" data-game>${house.game.icon} Play</button>
          <button type="button" class="btn btn-sm" data-house-flock>💖 Flock</button>
          <button type="button" class="btn btn-sm" data-bonds>⭐ Bonds</button>
          <button type="button" class="btn btn-sm" data-quiz>📖 Quiz</button>
          <button type="button" class="btn btn-sm" data-exchange>🪄 Supply</button>
          <button type="button" class="btn btn-sm" data-talent>🎪 Show</button>
          <button type="button" class="btn btn-sm" data-studio>📸 Studio</button>
          <button type="button" class="btn btn-sm" data-playdate>🎀 Playdate</button>
          <button type="button" class="btn btn-sm" data-wheel>🎡 Wheel</button>
          <button type="button" class="btn btn-sm" data-expedition>🧭 Expedition</button>
          <button type="button" class="btn btn-sm" data-nursery>🥚 Nursery</button>
          <button type="button" class="btn btn-sm" data-spa>🛁 Spa</button>
          <button type="button" class="btn btn-sm" data-trophy>🏅 Journal</button>
          <button type="button" class="btn btn-sm" data-toy>🧸 Toy</button>
          <button type="button" class="btn btn-sm" data-quest>📋 Quest</button>
          <button type="button" class="btn btn-sm" data-mastery>🏆 Mastery</button>
          <button type="button" class="btn btn-sm" data-theatre>🎭 Behaviours</button>
          <button type="button" class="btn btn-sm" data-codex-open>Odds &amp; ${house.ids.length} Codex</button>
          <button type="button" class="btn btn-sm" data-out>Exit (Esc)</button>
        </div>
      </div>
      <div style="position:relative;width:100%;max-width:960px;aspect-ratio:960/560">
        <canvas width="960" height="560" aria-label="Inside ${esc(house.name)}" style="width:100%;height:100%;border-radius:14px;border:2px solid ${th.accent};box-shadow:0 18px 46px rgba(0,0,0,.55);background:${th.floor};cursor:pointer;display:block;touch-action:none"></canvas>
        <div data-modal role="dialog" hidden style="position:absolute;inset:10px;border-radius:12px;background:rgba(20,18,32,.97);border:2px solid ${th.accent};padding:14px;overflow:auto;color:#fff;z-index:4;box-shadow:0 16px 40px rgba(0,0,0,.7)"></div>
      </div>
      <div data-prompt style="margin-top:8px;min-height:36px;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;color:#fff"></div>
    </div>`;
  root.appendChild(box);

  const $ = (sel) => box.querySelector(sel);
  const cv = $("canvas"), g = cv.getContext("2d"), promptEl = $("[data-prompt]"), modalEl = $("[data-modal]");
  const WORLD_W = 1360, WORLD_H = 800;
  let px = 680, py = 690, dir = "up", step = 0, alive = true, raf = 0, last = performance.now();
  let camX = 200, camY = 240;
  let walkTarget = null, gameCleanup = null, treat = null, roamers = [];
  const keys = new Set(), sparks = [], hearts = [], imgCache = new Map();

  const sprite = (id, act = "") => {
    const key = `${id}:${act}`;
    if (!imgCache.has(key)) {
      const im = new Image();
      im.src = petUrl(id, 1, "happy", act);
      imgCache.set(key, im);
    }
    return imgCache.get(key);
  };
  house.habitats.forEach((h) => h.showcase.forEach((id) => { sprite(id); if (house.behaviours[id]) sprite(id, "signature"); }));

  const mine = () => owned(house);
  function refreshHeader() {
    $("[data-count]").textContent = `${mine().length}/${house.ids.length} found`;
    $("[data-mon]").textContent = `${Number(s.mon || 0).toLocaleString()} mon`;
    $("[data-bells]").textContent = `${Number(xs()?.bells || 0).toLocaleString()} Bells`;
  }

  // Solid furniture [x0, y0, x1, y1]
  const OBSTACLES = [
    [54, 72, 224, 152], [1136, 72, 1306, 152],
    [54, 590, 224, 670], [1136, 590, 1306, 670],
    [638, 374, 722, 434], [622, 68, 738, 108],
    [310, 240, 400, 304], [960, 240, 1050, 304],
  ];
  const isSolidPt = (x, y) => x < 40 || x > WORLD_W - 40 || y < 104 || y > WORLD_H - 28 || OBSTACLES.some(([x0, y0, x1, y1]) => x > x0 - 10 && x < x1 + 10 && y > y0 - 8 && y < y1 + 8);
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
    const have = mine(), active = xs()?.active;
    const pool = [...(have.includes(active) ? [active] : []), ...have.filter((id) => house.behaviours[id]), ...have, ...house.ambassadors];
    roamers = [...new Set(pool)].slice(0, 14).map((id, i) => {
      const at = randomSpot();
      sprite(id);
      if (house.behaviours[id]) sprite(id, "signature");
      return { id, owned: have.includes(id), x: at.x, y: at.y, to: null, wait: 0.4 + i * 0.35, facing: i % 2 ? 1 : -1, act: "", actTimer: 0, bubble: "", idle: 4 + Math.random() * 9 };
    });
  }

  function addBurst(x, y, col, n) {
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
  const podsLeft = () => Math.max(0, DAILY_POD_CAP - (xs() ? ensureHouse(xs(), house.slug).adopts : DAILY_POD_CAP));

  async function openPod(currency, button) {
    if (!alive || button.disabled || !modalEl.contains(button)) return;
    button.disabled = true;
    try {
      await loadXmas();
      if (!alive || modalEl.hidden || !modalEl.contains(button)) return;
      const res = buyPod(house, currency, wallet);
      if (res.error) return toast(res.error);
      addBurst(680, 396, house.tiers[res.tier].color, res.tier === "chase" ? 90 : 42);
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
  const podButtons = () => `<button type="button" class="btn btn-accent" data-buy="mon" ${podsLeft() && (s.mon || 0) >= POD_PRICE.mon ? "" : "disabled"}>Open ${esc(house.pod)} · ${POD_PRICE.mon} mon</button>
    <button type="button" class="btn btn-accent" data-buy="bell" ${podsLeft() && (xs()?.bells || 0) >= POD_PRICE.bells ? "" : "disabled"}>Open ${esc(house.pod)} · ${POD_PRICE.bells} Snowbells</button>
    <button type="button" class="btn" data-codex>Full odds &amp; codex</button>`;
  function bindPods(el) {
    el.querySelectorAll("[data-buy]").forEach((b) => (b.onclick = () => openPod(b.dataset.buy, b)));
    const gbtn = el.querySelector("[data-guar]");
    if (gbtn) gbtn.onclick = () => {
      if (!alive || gbtn.disabled || !modalEl.contains(gbtn)) return;
      const x = xs();
      if (!x) return;
      const a = ensureHouse(x, house.slug);
      const missing = house.rows.filter((r) => !x.pets?.[r.id] && r.tier !== "chase" && r.tier !== "l");
      if (a.guarDay === today() || !missing.length || (s.mon || 0) < 80) return;
      a.guarDay = today();
      s.mon -= 80;
      const pick = missing[Math.floor(Math.random() * missing.length)];
      const sp = species(pick.id);
      x.pets[pick.id] = { sp: pick.id, id: pick.id, name: sp[1], xp: 0, joy: 100, hunger: 100, at: Date.now(), born: today() };
      save(); saveXmas();
      addBurst(680, 396, house.tiers[pick.tier].color, 55);
      ping?.("done");
      refreshHeader(); rebuildRoamers(); hud?.();
      showHatch({ id: pick.id, tier: pick.tier, meta: pick, sp, dupe: false });
    };
    const lbtn = el.querySelector("[data-lucky]");
    if (lbtn) lbtn.onclick = () => {
      if (!alive || lbtn.disabled || !modalEl.contains(lbtn)) return;
      const x = xs();
      if (!x) return;
      const a = ensureHouse(x, house.slug);
      const pool = house.rows.filter((r) => ["r", "e", "l"].includes(r.tier));
      if (a.luckyDay === today() || !pool.length || (s.mon || 0) < 70) return;
      a.luckyDay = today();
      s.mon -= 70;
      const roll = Math.random();
      const want = roll < 0.65 ? "r" : roll < 0.92 ? "e" : "l";
      const sub = pool.filter((r) => r.tier === want);
      const pick = (sub.length ? sub : pool)[Math.floor(Math.random() * (sub.length ? sub.length : pool.length))];
      const sp = species(pick.id);
      const dupe = !!x.pets?.[pick.id];
      if (dupe) { x.pets[pick.id].xp = (x.pets[pick.id].xp || 0) + 60; x.pets[pick.id].joy = 100; }
      else x.pets[pick.id] = { sp: pick.id, id: pick.id, name: sp[1], xp: 0, joy: 100, hunger: 100, at: Date.now(), born: today() };
      save(); saveXmas();
      addBurst(680, 396, house.tiers[pick.tier].color, 60);
      ping?.("done");
      refreshHeader(); rebuildRoamers(); hud?.();
      showHatch({ id: pick.id, tier: pick.tier, meta: pick, sp, dupe });
    };
    const b3btn = el.querySelector("[data-bundle3]");
    if (b3btn) b3btn.onclick = () => {
      const x = xs();
      if (!x) return;
      const a = ensureHouse(x, house.slug);
      if (podsLeft() < 3 || (s.mon || 0) < 150) return;
      s.mon -= 150;
      a.adopts = (a.adopts || 0) + 3;
      const results = [welcome(house), welcome(house), welcome(house)];
      save(); saveXmas();
      addBurst(680, 396, th.accent, 70);
      ping?.("done");
      refreshHeader(); rebuildRoamers(); hud?.();
      showMultiHatch(results);
    };
    const b5btn = el.querySelector("[data-bundle5]");
    if (b5btn) b5btn.onclick = () => {
      const x = xs();
      if (!x) return;
      const a = ensureHouse(x, house.slug);
      if (podsLeft() < 5 || (s.mon || 0) < 240) return;
      s.mon -= 240;
      a.adopts = (a.adopts || 0) + 5;
      const results = [welcome(house), welcome(house), welcome(house), welcome(house), welcome(house)];
      save(); saveXmas();
      addBurst(680, 396, th.accent, 90);
      ping?.("done");
      refreshHeader(); rebuildRoamers(); hud?.();
      showMultiHatch(results);
    };
    el.querySelector("[data-codex]").onclick = () => showCodex();
  }

  function showPods() {
    if (!xs()) return toast("Give the house a moment to open up.");
    const x = xs(), a = ensureHouse(x, house.slug);
    const missing = house.rows.filter((r) => !x.pets?.[r.id] && r.tier !== "chase" && r.tier !== "l");
    const guarBtn = missing.length
      ? `<button type="button" class="btn" data-guar ${a.guarDay === today() || (s.mon || 0) < 80 ? "disabled" : ""}>${a.guarDay === today() ? "Guaranteed New Pod (Used today)" : "✨ Guaranteed New Friend · 80 mon"}</button>`
      : "";
    const luckyBtn = `<button type="button" class="btn" data-lucky ${a.luckyDay === today() || (s.mon || 0) < 70 ? "disabled" : ""}>${a.luckyDay === today() ? "Lucky Rare+ Pod (Used today)" : "🍀 Lucky Rare+ Pod · 70 mon"}</button>`;
    const bundleBtn = `<button type="button" class="btn" data-bundle3 ${podsLeft() < 3 || (s.mon || 0) < 150 ? "disabled" : ""}>🎁 3-Pack · 150 mon</button>`;
    const bundle5Btn = `<button type="button" class="btn" data-bundle5 ${podsLeft() < 5 || (s.mon || 0) < 240 ? "disabled" : ""}>🌟 5-Pack · 240 mon</button>`;
    openModal(`${head(`${house.icon} ${esc(house.pod)}s`)}
      <p class="muted" style="margin-top:0">Each ${esc(house.pod)} welcomes one of <strong>${house.ids.length} ${esc(house.noun)}</strong> into your collection (${podsLeft()}/${DAILY_POD_CAP} left today).</p>
      ${oddsTiles(house)}<div style="display:flex;gap:10px;flex-wrap:wrap">${podButtons()}${bundleBtn}${bundle5Btn}${guarBtn}${luckyBtn}</div>`, bindPods);
  }
  function showMultiHatch(results) {
    openModal(`${head(`🎁 ${results.length}× ${esc(house.pod)} Hatch!`, `${results.length} new surprises welcomed into your collection!`)}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:12px 0">
        ${results.map((res) => {
          const t = house.tiers[res.tier];
          return `<div style="padding:12px;border-radius:12px;border:1px solid ${t.color};background:rgba(255,255,255,.06);text-align:center">
            <div style="margin:0 auto 6px;width:110px;height:110px;background:radial-gradient(circle,${t.color}44,transparent 70%);border-radius:14px;display:grid;place-items:center">${petSvg(res.id, 2, "love", { size: 100, act: house.behaviours[res.id] ? "signature" : "" })}</div>
            <strong style="display:block;font-size:14px">${res.id === EGG_ULTRA_CHASE_ID ? "🌠 ULTRA CHASE · " : ""}${esc(res.sp[1])}</strong>
            <span class="pill" style="color:${t.color};border-color:${t.color};margin:4px 0">${esc(t.label)}</span>
            ${res.id === EGG_ULTRA_CHASE_ID ? `<small style="display:block;color:#ff9bd2">1 in 500,000 bonus hatch</small>` : ""}
            <small style="display:block;font-weight:700;color:${res.dupe ? "#ffd84d" : "#8cff98"}">${res.dupe ? "Dupe → +60 XP!" : "New friend!"}</small>
          </div>`;
        }).join("")}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${podButtons()}<button type="button" class="btn" data-bundle3 ${podsLeft() < 3 || (s.mon || 0) < 150 ? "disabled" : ""}>🎁 Another 3-Pack · 150 mon</button></div>`, bindPods);
  }
  function showHatch(res) {
    const t = house.tiers[res.tier], m = res.meta;
    const title = res.id === EGG_ULTRA_CHASE_ID ? `🌠 ULTRA CHASE! ${esc(res.sp[1])}` : esc(res.sp[1]);
    openModal(`${head(title, `<i>${esc(m.sci)}</i> · ${esc(m.habit)}`)}
      <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin:12px 0">
        <div style="width:150px;height:150px;flex:0 0 150px;background:radial-gradient(circle,${t.color}55,transparent 70%);border-radius:16px;display:grid;place-items:center">${petSvg(res.id, 2, "love", { size: 140, act: house.behaviours[res.id] ? "signature" : "" })}</div>
        <div style="flex:1;min-width:220px">
          <span class="pill" style="color:${t.color};border-color:${t.color}">${esc(t.label)} · ${esc(m.chance)}</span>
          <p style="margin:8px 0">${esc(res.sp[8])}</p>
          <p style="margin:0;font-weight:700;color:${res.dupe ? "#ffd84d" : "#8cff98"}">${res.dupe ? "Already yours → +60 XP &amp; 100% Joy!" : "New friend! Added to your collection and Winterfest Pets."}</p>
          <small class="muted">${podsLeft()}/${DAILY_POD_CAP} left today</small>
        </div>
      </div><div style="display:flex;gap:8px;flex-wrap:wrap">${podButtons()}</div>`, bindPods);
  }
  function showHabitat(hab) {
    const list = house.rows.filter((r) => r.zone === hab.id), x = xs();
    const a = x ? ensureHouse(x, house.slug) : null;
    const care = a ? ((a.habCare ||= {})[hab.id] ||= { day: "", mask: 0, bonus: 0 }) : { day: "", mask: 0, bonus: 0 };
    if (care.day !== today()) { care.day = today(); care.mask = 0; care.bonus = 0; }
    const CARE_ACTS = [[1, "🍽️ Feed Habitat"], [2, "🫧 Mist & Clean"], [4, "🧸 Enrich & Play"]];
    const doneCnt = CARE_ACTS.filter(([bit]) => (care.mask & bit) !== 0).length;
    const careBar = x ? `<div style="padding:10px 12px;border-radius:10px;border:1px solid ${hab.color}88;background:rgba(255,255,255,.06);margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <strong style="font-size:13px">🌿 Habitat Care &amp; Enrichment (${doneCnt}/3 today)</strong>
        <small class="muted">Each action: +12 mon, +8 Bells &amp; +15 XP to habitat pets · 3/3 Harmony: +35 mon &amp; +20 Bells!</small>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${CARE_ACTS.map(([bit, lbl]) => {
          const got = (care.mask & bit) !== 0;
          return `<button type="button" class="btn btn-sm${got ? "" : " btn-accent"}" data-hcare="${bit}" ${got ? "disabled" : ""}>${got ? "✓ " : ""}${lbl}</button>`;
        }).join("")}
      </div>
    </div>` : "";
    openModal(`${head(`${hab.badge} ${esc(hab.name)} (${list.filter((r) => !!x?.pets?.[r.id]).length}/${list.length})`, esc(hab.desc))}${careBar}${cardGrid(house, list, x)}`, (el) => {
      bindSignatures(house, el, x, ping);
      el.querySelectorAll("[data-hcare]").forEach((b) => (b.onclick = () => {
        const bit = +b.dataset.hcare;
        if (!x || (care.mask & bit)) return;
        care.mask |= bit;
        s.mon += 12; x.bells = (x.bells || 0) + 8;
        let boosted = 0;
        for (const r of list) {
          if (x.pets?.[r.id]) {
            x.pets[r.id].xp = (x.pets[r.id].xp || 0) + 15;
            x.pets[r.id].joy = Math.min(100, (x.pets[r.id].joy || 0) + 10);
            boosted++;
          }
        }
        let msg = `Habitat cared for! +12 mon & +8 Bells${boosted ? ` (+15 XP to ${boosted} pets)` : ""}`;
        if (care.mask === 7 && !care.bonus) {
          care.bonus = 1;
          s.mon += 35; x.bells = (x.bells || 0) + 20;
          if (x.active && x.pets?.[x.active]) x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 25;
          msg = `✨ ${hab.name} Harmony 3/3! +47 mon, +28 Bells & +25 Active XP!`;
          addBurst(680, 396, hab.color, 50);
        }
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        toast(msg);
        showHabitat(hab);
      }));
    });
  }
  function showCodex(filter = "all") {
    const x = xs();
    openModal(`${head(`📋 Rarity Board &amp; Codex (${mine().length}/${house.ids.length})`, esc(tierSummary(house)))}
      <div class="chips" style="margin-bottom:10px">${filterChips(house, filter)}</div>${cardGrid(house, filterPets(house, filter), x)}`, (el) => {
      bindSignatures(house, el, x, ping);
      el.querySelectorAll("[data-pf]").forEach((b) => (b.onclick = () => showCodex(b.dataset.pf)));
    });
  }
  function showTheatre() {
    const x = xs(), stars = filterPets(house, "behaviours");
    openModal(`${head(`🎭 Signature Behaviour Theatre (${stars.length} stars)`, "Press a button to watch the habit each one is known for.")}
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(250px,100%),1fr));gap:10px">${stars.map((r) => `<div>${petCard(house, r, x)}<small class="muted" style="display:block;padding:4px 6px"><strong style="color:#ffd84d">${esc(house.behaviours[r.id].tag)}:</strong> ${esc(house.behaviours[r.id].desc)}</small></div>`).join("")}</div>`, (el) => bindSignatures(house, el, x, ping));
  }
  function playToyBox() {
    const x = xs();
    if (!x) return toast("Give the house a moment to open up.");
    const a = ensureHouse(x, house.slug);
    const toys = ["🧶", "🪶", "🎾", "⭐", "🔔"];
    const toy = toys[Math.floor(Math.random() * toys.length)];
    addBurst(px, py - 12, th.accent, 28);
    roamers.forEach((b, i) => {
      b.to = { x: clampX(px + Math.cos(i * 0.9) * 46), y: clampY(py + Math.sin(i * 0.9) * 28) };
      b.wait = 0;
      b.bubble = `${toy} yay!`;
      b.actTimer = 2.5;
      hearts.push({ x: b.x, y: b.y - 20, vy: -30, life: 1 });
    });
    ping?.("done");
    if (a.toyDay === today()) return toast(`Tossed a ${toy}! Everyone chases it happily. (Daily playtime bonus claimed.)`);
    a.toyDay = today();
    s.mon += 20;
    x.bells = (x.bells || 0) + 12;
    if (x.active && x.pets?.[x.active]) x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 15;
    save(); saveXmas(); refreshHeader(); hud?.();
    toast(`Playtime with ${toy}! +20 mon, +12 Snowbells & +15 Active Pet XP!`);
  }

  function showMastery() {
    const x = xs();
    if (!x) return toast("Give the house a moment to open up.");
    const a = ensureHouse(x, house.slug);
    a.mastery ||= {};
    const have = mine().length, total = house.ids.length, pct = Math.round((have / Math.max(1, total)) * 100);
    const tiers = [
      { id: "m25", pct: 25, label: "🥉 Bronze Keeper (25%)", mon: 60, bells: 20 },
      { id: "m50", pct: 50, label: "🥈 Silver Keeper (50%)", mon: 120, bells: 40 },
      { id: "m75", pct: 75, label: "🥇 Gold Keeper (75%)", mon: 220, bells: 75 },
      { id: "m100", pct: 100, label: "👑 Grandmaster (100%)", mon: 450, bells: 160 },
    ];
    openModal(`${head(`🏆 ${esc(house.name)} Mastery`, `${have}/${total} ${esc(house.noun)} (${pct}%)`)}
      <div style="height:12px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;margin-bottom:14px">
        <div style="height:100%;width:${pct}%;background:${th.accent};border-radius:99px"></div>
      </div>
      <div style="display:grid;gap:8px">
        ${tiers.map((m) => {
          const got = !!a.mastery[m.id], can = pct >= m.pct && !got;
          return `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06)">
            <div><strong>${m.label}</strong><div class="muted" style="font-size:12px">+${m.mon} mon &amp; +${m.bells} Snowbells</div></div>
            <button type="button" class="btn btn-sm${can ? " btn-accent" : ""}" data-m="${m.id}" ${can ? "" : "disabled"}>${got ? "Claimed ✓" : pct >= m.pct ? "Claim!" : `${pct}/${m.pct}%`}</button>
          </div>`;
        }).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => {
        const m = tiers.find((q) => q.id === b.dataset.m);
        if (!m || a.mastery[m.id] || pct < m.pct) return;
        a.mastery[m.id] = 1;
        s.mon += m.mon;
        x.bells = (x.bells || 0) + m.bells;
        save(); saveXmas(); refreshHeader(); hud?.();
        ping?.("done");
        toast(`${m.label} claimed! +${m.mon} mon & +${m.bells} Snowbells!`);
        showMastery();
      }));
    });
  }

  function showQuest() {
    const x = xs();
    if (!x) return toast("Give the house a moment to open up.");
    const a = ensureHouse(x, house.slug);
    if (a.qDay !== today()) { a.qDay = today(); a.qGreets = 0; a.qDone = 0; }
    const didTreat = a.treatDay === today(), didToy = a.toyDay === today(), greets = Math.min(3, a.qGreets || 0);
    const ready = didTreat && didToy && greets >= 3 && !a.qDone;
    openModal(`${head(`📋 Daily ${esc(house.name)} Quest`, "Complete all 3 cozy tasks today for +35 mon, +20 Snowbells & +20 Pet XP!")}
      <div style="display:grid;gap:8px;margin-bottom:14px">
        <div style="padding:9px 12px;border-radius:9px;background:rgba(255,255,255,.06)">${didTreat ? "✅" : "⬜"} ${esc(house.treat.name)}</div>
        <div style="padding:9px 12px;border-radius:9px;background:rgba(255,255,255,.06)">${didToy ? "✅" : "⬜"} Toss a Toy from the Toy Box</div>
        <div style="padding:9px 12px;border-radius:9px;background:rgba(255,255,255,.06)">${greets >= 3 ? "✅" : "⬜"} Greet roaming residents (${greets}/3)</div>
      </div>
      <div style="text-align:center">
        <button type="button" class="btn btn-accent" id="ph-qclaim" ${ready ? "" : "disabled"}>${a.qDone ? "Quest Claimed Today ✓" : ready ? "Claim +35 mon & +20 Snowbells!" : "Finish all 3 tasks first"}</button>
      </div>`, (el) => {
      el.querySelector("#ph-qclaim").onclick = () => {
        if (!ready) return;
        a.qDone = 1; s.mon += 35; x.bells = (x.bells || 0) + 20;
        if (x.active && x.pets?.[x.active]) x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 20;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        toast(`${house.name} Quest Complete! +35 mon, +20 Snowbells & +20 XP!`);
        showQuest();
      };
    });
  }

  function showGame() {
    if (!xs()) return toast("Give the house a moment to open up.");
    openModal(`${head(`${house.game.icon} ${esc(house.game.name)}`, esc(house.game.blurb))}<div data-stage></div>`, (el) => {
      gameCleanup = mountGame(house, el.querySelector("[data-stage]"), {
        ping,
        worldMon: true,
        addMon: (n) => { s.mon += n; save(); },
        hud: () => { refreshHeader(); rebuildRoamers(); hud?.(); },
        onDone: (m) => { toast(m); closeModal(); },
      });
    });
  }

  function giveTreat() {
    const x = xs();
    if (!x) return toast("Give the house a moment to open up.");
    const a = ensureHouse(x, house.slug);
    treat = { x: px, y: Math.min(400, py + 4), life: 6, bits: Array.from({ length: 24 }, () => [(Math.random() - 0.5) * 54, (Math.random() - 0.5) * 24]) };
    roamers.forEach((b, i) => { b.to = { x: clampX(treat.x + Math.cos(i * 0.8) * 42), y: clampY(treat.y + Math.sin(i * 0.8) * 24) }; b.wait = 0; });
    ping?.("choice");
    if (a.treatDay === today()) return toast(`Everyone comes over for seconds. (Today's keeper tip is already paid.)`);
    a.treatDay = today();
    s.mon += TREAT_MON;
    let fed = 0;
    for (const id of mine()) {
      x.pets[id].joy = Math.min(100, (x.pets[id].joy || 0) + 8);
      x.pets[id].hunger = Math.min(100, (x.pets[id].hunger || 0) + 8);
      fed++;
    }
    save();
    saveXmas();
    refreshHeader();
    hud?.();
    toast(`${house.treat.line} +${TREAT_MON} mon${fed ? `, and ${fed} of yours feel fuller` : ""}.`);
  }

  function perform(b) {
    const sig = house.behaviours[b.id];
    if (!sig) return false;
    Object.assign(b, { act: "signature", actTimer: 4, to: null, wait: 4, bubble: `✨ ${sig.tag}!` });
    return true;
  }
  function greet(b) {
    const sp = species(b.id), x = xs();
    if (x) {
      const a = ensureHouse(x, house.slug);
      if (a.qDay !== today()) { a.qDay = today(); a.qGreets = 0; a.qDone = 0; }
      a.qGreets = (a.qGreets || 0) + 1;
      saveXmas();
    }
    hearts.push({ x: b.x, y: b.y - 24, vy: -32, life: 1 });
    ping?.("blip");
    const did = perform(b);
    if (!did) Object.assign(b, { bubble: "♪ hello!", actTimer: 1.6, wait: 1.6 });
    if (b.owned && x?.pets?.[b.id]) {
      const pet = x.pets[b.id], now = Date.now();
      if (now - (pet.patAt || 0) >= 1500) { pet.patAt = now; pet.joy = Math.min(100, (pet.joy || 0) + 4); pet.xp = (pet.xp || 0) + 2; saveXmas(); }
      if (!did) toast(`${pet.name} looks delighted.`);
    } else if (!did) toast(`${sp[1]} says hello.`);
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
  function showHouseFlock() {
    const x = xs();
    if (!x) return toast("Give the house a moment to open up.");
    const list = mine().map((id) => ({ id, p: x.pets?.[id], sp: species(id) })).filter((r) => r.p && r.sp);
    openModal(`${head(`💖 ${esc(house.name)} Flock (${list.length}/${house.ids.length})`, "Switch your active companion or pat your residents for +5 XP!")}
      ${list.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px">
        ${list.map((r) => {
          const isAct = x.active === r.id;
          return `<div style="padding:8px;border-radius:10px;border:1px solid ${isAct ? th.accent : "rgba(255,255,255,.16)"};background:rgba(255,255,255,.06);text-align:center">
            <div>${petSvg(r.id, 1, "happy", { size: 58 })}</div>
            <strong style="font-size:12.5px;display:block">${esc(r.p.name || r.sp[1])}</strong>
            <small class="muted" style="display:block;margin-bottom:6px">XP ${r.p.xp || 0} · Joy ${r.p.joy || 0}%</small>
            <div style="display:flex;gap:4px;justify-content:center">
              <button type="button" class="btn btn-sm${isAct ? " btn-accent" : ""}" data-hf-act="${r.id}" ${isAct ? "disabled" : ""}>${isAct ? "Active ✓" : "Follow"}</button>
              <button type="button" class="btn btn-sm" data-hf-pat="${r.id}">Pat</button>
            </div>
          </div>`;
        }).join("")}
      </div>` : `<p class="muted">You haven't hatched any ${esc(house.noun)} here yet — click 🥚 Hatch to welcome your first!</p>`}`, (el) => {
      el.querySelectorAll("[data-hf-act]").forEach((b) => (b.onclick = () => {
        x.active = b.dataset.hfAct;
        saveXmas(); refreshHeader(); rebuildRoamers(); hud?.(); ping?.("choice");
        toast(`${species(x.active)?.[1] || x.active} is now following you!`);
        showHouseFlock();
      }));
      el.querySelectorAll("[data-hf-pat]").forEach((b) => (b.onclick = () => {
        const p = x.pets?.[b.dataset.hfPat];
        if (!p) return;
        p.xp = (p.xp || 0) + 5; p.joy = Math.min(100, (p.joy || 0) + 6);
        saveXmas(); ping?.("blip");
        showHouseFlock();
      }));
    });
  }

  function showSpotlight() {
    const x = xs();
    if (!x) return toast("Give the house a moment to open up.");
    const a = ensureHouse(x, house.slug);
    const pool = house.rows.filter((r) => r.tier !== "chase");
    const seed = [...`${today()}:${house.slug}`].reduce((acc, c) => (acc * 33 + c.charCodeAt(0)) >>> 0, 17);
    const pick = pool[seed % pool.length];
    const sp = species(pick.id), t = house.tiers[pick.tier], own = !!x.pets?.[pick.id], done = a.spotDay === today();
    openModal(`${head(`🌟 Today's ${esc(house.name)} Spotlight`, `Featured resident for ${today()}`)}
      <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin:10px 0">
        <div style="width:140px;height:140px;flex:0 0 140px;background:radial-gradient(circle,${t.color}55,transparent 70%);border-radius:16px;display:grid;place-items:center">${petSvg(pick.id, 2, "love", { size: 130, act: house.behaviours[pick.id] ? "signature" : "" })}</div>
        <div style="flex:1;min-width:210px">
          <strong style="font-size:18px;display:block">${esc(sp[1])}</strong>
          <span class="pill" style="color:${t.color};border-color:${t.color};margin:4px 0">${esc(t.label)} · <i>${esc(pick.sci)}</i></span>
          <p style="margin:8px 0">${esc(sp[8])}</p>
          <button type="button" class="btn btn-accent" id="ph-spot-go" ${done || (!own && (s.mon || 0) < 65) ? "disabled" : ""}>${done ? "Spotlight Claimed Today ✓" : own ? "🌟 Give Spotlight Treat (+45 XP & +20 Bells)" : "🌟 Adopt Spotlight Friend · 65 mon"}</button>
        </div>
      </div>`, (el) => {
      el.querySelector("#ph-spot-go").onclick = () => {
        if (a.spotDay === today()) return;
        if (!own) {
          if ((s.mon || 0) < 65) return toast("Need 65 mon to adopt today's Spotlight friend!");
          s.mon -= 65; a.spotDay = today();
          x.pets[pick.id] = { sp: pick.id, id: pick.id, name: sp[1], xp: 15, joy: 100, hunger: 100, at: Date.now(), born: today() };
          if (!x.active) x.active = pick.id;
          toast(`🌟 Adopted Spotlight friend ${sp[1]}!`);
        } else {
          a.spotDay = today();
          x.pets[pick.id].xp = (x.pets[pick.id].xp || 0) + 45;
          x.pets[pick.id].joy = 100;
          x.bells = (x.bells || 0) + 20;
          toast(`🌟 Spotlight Treat! ${sp[1]} gained +45 XP & +20 Snowbells!`);
        }
        save(); saveXmas(); refreshHeader(); rebuildRoamers(); hud?.(); ping?.("done");
        showSpotlight();
      };
    });
  }

  function showBonds() {
    const x = xs();
    if (!x) return toast("Give the house a moment to open up.");
    const a = ensureHouse(x, house.slug);
    a.bondClaim ||= {};
    const list = mine().map((id) => ({ id, p: x.pets?.[id], sp: species(id) })).filter((r) => r.p && r.sp);
    const totalStars = list.reduce((sum, r) => sum + (r.p.stars || 1), 0);
    const MILESTONES = [
      { id: "b10", need: 10, label: "⭐ 10 House Stars", mon: 100, bells: 35 },
      { id: "b25", need: 25, label: "🌟 25 House Stars", mon: 250, bells: 90 },
      { id: "b50", need: 50, label: "👑 50 House Stars", mon: 500, bells: 180 },
    ];
    openModal(`${head(`⭐ ${esc(house.name)} Star Bonds (${totalStars} ★)`, "Train residents up to ★5 to evolve their look & unlock Keeper Star Milestones!")}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
        ${MILESTONES.map((m) => {
          const got = !!a.bondClaim[m.id], can = totalStars >= m.need && !got;
          return `<button type="button" class="btn btn-sm${can ? " btn-accent" : ""}" data-bclaim="${m.id}" ${can ? "" : "disabled"}>${m.label}: ${got ? "Claimed ✓" : totalStars >= m.need ? `Claim +${m.mon}m/+${m.bells}B!` : `${totalStars}/${m.need}`}</button>`;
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
            <button type="button" class="btn btn-sm${!max && (s.mon || 0) >= 40 ? " btn-accent" : ""}" data-train="${r.id}" ${max || (s.mon || 0) < 40 ? "disabled" : ""}>${max ? "Max ★5 ✓" : "Train ★+1 · 40 mon"}</button>
          </div>`;
        }).join("")}
      </div>` : `<p class="muted">Hatch some ${esc(house.noun)} first to build Star Bonds!</p>`}`, (el) => {
      el.querySelectorAll("[data-bclaim]").forEach((b) => (b.onclick = () => {
        const m = MILESTONES.find((q) => q.id === b.dataset.bclaim);
        if (!m || a.bondClaim[m.id] || totalStars < m.need) return;
        a.bondClaim[m.id] = 1; s.mon += m.mon; x.bells = (x.bells || 0) + m.bells;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        toast(`${m.label} claimed! +${m.mon} mon & +${m.bells} Snowbells!`);
        showBonds();
      }));
      el.querySelectorAll("[data-train]").forEach((b) => (b.onclick = () => {
        const p = x.pets?.[b.dataset.train], sp = species(b.dataset.train);
        if (!p || !sp || (p.stars || 1) >= 5 || (s.mon || 0) < 40) return;
        s.mon -= 40;
        p.stars = (p.stars || 1) + 1;
        p.xp = (p.xp || 0) + 50;
        p.joy = 100;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        toast(`⭐ ${p.name || sp[1]} reached ★${p.stars}! (+50 XP)`);
        showBonds();
      }));
    });
  }

  function showQuiz(qi = 0, score = 0) {
    const x = xs();
    if (!x) return toast("Give the house a moment to open up.");
    const a = ensureHouse(x, house.slug);
    if (a.quizDay === today()) {
      return openModal(`${head(`📖 ${esc(house.name)} Trivia Quiz`, "Daily quiz complete!")}
        <p style="margin:8px 0">You already completed today's ${esc(house.name)} quiz! Come back tomorrow for 3 fresh questions.</p>`, () => {});
    }
    if (qi >= 3) {
      a.quizDay = today();
      const win = score >= 2;
      const monR = win ? 35 : 12, bellR = win ? 18 : 6;
      s.mon += monR; x.bells = (x.bells || 0) + bellR;
      if (win && x.active && x.pets?.[x.active]) x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 25;
      save(); saveXmas(); refreshHeader(); hud?.(); ping?.(win ? "done" : "choice");
      return openModal(`${head(`📖 Quiz Complete: ${score}/3`, win ? "Keeper's Honour!" : "Good try!")}
        <p style="margin:8px 0">Earned <strong>+${monR} mon</strong> &amp; <strong>+${bellR} Snowbells</strong>${win ? " +25 Active Pet XP!" : ""}!</p>`, () => {});
    }
    const seed = [...`${today()}:${house.slug}:${qi}`].reduce((acc, c) => (acc * 31 + c.charCodeAt(0)) >>> 0, 11);
    const target = house.rows[seed % house.rows.length];
    const sp = species(target.id);
    const hab = house.habitats.find((h) => h.id === target.zone) || house.habitats[0];
    const others = house.rows.filter((r) => r.id !== target.id);
    const decoys = [others[(seed + 3) % others.length], others[(seed + 7) % others.length], others[(seed + 13) % others.length]];
    const mode = qi % 2;
    const prompt = mode === 0
      ? `Which ${esc(house.noun.replace(/s$/, ""))} has the scientific name <i>${esc(target.sci)}</i>?`
      : `Which resident lives in the <strong>${esc(hab.name)}</strong> (${esc(target.habit)})?`;
    const opts = [target, ...decoys].map((r, i) => ({ r, ok: i === 0, k: (seed + i * 17) % 97 })).sort((a1, b1) => a1.k - b1.k);
    openModal(`${head(`📖 ${esc(house.name)} Quiz (${qi + 1}/3)`, `Score: ${score}/${qi}`)}
      <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin:10px 0">
        <div style="width:96px;height:96px;border-radius:14px;background:rgba(255,255,255,.06);display:grid;place-items:center">${petSvg(target.id, 1, "happy", { size: 84 })}</div>
        <p style="flex:1;min-width:200px;font-size:15px;margin:0">${prompt}</p>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-top:10px">
        ${opts.map((o, idx) => `<button type="button" class="btn" data-qopt="${idx}">${esc(species(o.r.id)?.[1] || o.r.id)}</button>`).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-qopt]").forEach((b) => (b.onclick = () => {
        const ok = opts[+b.dataset.qopt]?.ok;
        ping?.(ok ? "done" : "blip");
        toast(ok ? `✓ Correct! ${sp[1]}!` : `✗ It was ${sp[1]}!`);
        showQuiz(qi + 1, score + (ok ? 1 : 0));
      }));
    });
  }

  function showExchange() {
    const x = xs();
    if (!x) return toast("Give the house a moment to open up.");
    const a = ensureHouse(x, house.slug);
    const ap = x.active && x.pets?.[x.active] ? x.pets[x.active] : null;
    const apName = ap ? (ap.name || species(x.active)?.[1] || "Active Pet") : "No Active Pet";
    const sampleGot = a.sampleDay === today();
    openModal(`${head(`🪄 ${esc(house.name)} Supply & Exchange`, `Active Companion: ${esc(apName)}`)}
      <div style="display:grid;gap:8px">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16)">
          <div><strong>🎁 Daily Keeper Sample</strong><div class="muted" style="font-size:12px">Free 1×/day: +10 mon, +8 Snowbells &amp; +15 Active Pet XP</div></div>
          <button type="button" class="btn btn-sm${sampleGot ? "" : " btn-accent"}" data-ex="sample" ${sampleGot ? "disabled" : ""}>${sampleGot ? "Claimed ✓" : "Claim Free"}</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16)">
          <div><strong>🍎 Golden Treat Apple</strong><div class="muted" style="font-size:12px">+35 XP &amp; 100% Joy for ${esc(apName)}</div></div>
          <button type="button" class="btn btn-sm" data-ex="apple" ${!ap || (s.mon || 0) < 15 ? "disabled" : ""}>15 mon</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16)">
          <div><strong>✨ Starlight XP Elixir</strong><div class="muted" style="font-size:12px">+120 XP &amp; 100% Joy for ${esc(apName)}</div></div>
          <button type="button" class="btn btn-sm" data-ex="elixir" ${!ap || (s.mon || 0) < 45 ? "disabled" : ""}>45 mon</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16)">
          <div><strong>🪙 Bell-to-Mon Exchange</strong><div class="muted" style="font-size:12px">Trade 20 Snowbells for +35 mon</div></div>
          <button type="button" class="btn btn-sm" data-ex="b2m" ${(x.bells || 0) < 20 ? "disabled" : ""}>20 Bells → 35m</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16)">
          <div><strong>🔔 Mon-to-Bell Exchange</strong><div class="muted" style="font-size:12px">Trade 40 mon for +25 Snowbells</div></div>
          <button type="button" class="btn btn-sm" data-ex="m2b" ${(s.mon || 0) < 40 ? "disabled" : ""}>40m → 25 Bells</button>
        </div>
      </div>`, (el) => {
      el.querySelectorAll("[data-ex]").forEach((b) => (b.onclick = () => {
        const k = b.dataset.ex;
        if (k === "sample" && a.sampleDay !== today()) {
          a.sampleDay = today(); s.mon += 10; x.bells = (x.bells || 0) + 8;
          if (ap) ap.xp = (ap.xp || 0) + 15;
          toast("🎁 Daily Sample claimed! +10 mon, +8 Bells & +15 XP!");
        } else if (k === "apple" && ap && (s.mon || 0) >= 15) {
          s.mon -= 15; ap.xp = (ap.xp || 0) + 35; ap.joy = 100;
          toast(`🍎 ${apName} loved the Golden Apple! +35 XP!`);
        } else if (k === "elixir" && ap && (s.mon || 0) >= 45) {
          s.mon -= 45; ap.xp = (ap.xp || 0) + 120; ap.joy = 100;
          toast(`✨ ${apName} drank Starlight Elixir! +120 XP!`);
        } else if (k === "b2m" && (x.bells || 0) >= 20) {
          x.bells -= 20; s.mon += 35;
          toast("🪙 Exchanged 20 Snowbells for +35 mon!");
        } else if (k === "m2b" && (s.mon || 0) >= 40) {
          s.mon -= 40; x.bells = (x.bells || 0) + 25;
          toast("🔔 Exchanged 40 mon for +25 Snowbells!");
        } else return;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("choice");
        showExchange();
      }));
    });
  }

  function showTalent() {
    const x = xs();
    if (!x) return toast("Give the house a moment to open up.");
    const a = ensureHouse(x, house.slug);
    const list = mine().map((id) => ({ id, p: x.pets?.[id], sp: species(id) })).filter((r) => r.p && r.sp);
    if (a.talentDay === today()) {
      return openModal(`${head(`🎪 ${esc(house.name)} Talent Show`, "Daily show complete!")}
        <p style="margin:8px 0">Your residents already performed in today's ${esc(house.name)} Talent Show! Come back tomorrow.</p>`, () => {});
    }
    openModal(`${head(`🎪 ${esc(house.name)} Talent Show`, "Pick a resident to perform for mon & Snowbells! (Higher ★ Stars & XP boost scores)")}
      ${list.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px">
        ${list.map((r) => `<div style="padding:8px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);text-align:center">
          <div>${petSvg(r.id, Math.min(3, r.p.stars || 1), "love", { size: 58, act: house.behaviours[r.id] ? "signature" : "" })}</div>
          <strong style="font-size:12.5px;display:block">${esc(r.p.name || r.sp[1])}</strong>
          <small class="muted" style="display:block;margin-bottom:6px">★${r.p.stars || 1} · XP ${r.p.xp || 0}</small>
          <button type="button" class="btn btn-sm btn-accent" data-perform="${r.id}">Perform!</button>
        </div>`).join("")}
      </div>` : `<p class="muted">Hatch at least one ${esc(house.noun.replace(/s$/, ""))} here first to enter the Talent Show!</p>`}`, (el) => {
      el.querySelectorAll("[data-perform]").forEach((b) => (b.onclick = () => {
        const id = b.dataset.perform, p = x.pets?.[id], sp = species(id);
        if (!p || !sp || a.talentDay === today()) return;
        a.talentDay = today();
        const score = Math.min(100, 45 + (p.stars || 1) * 8 + Math.min(20, Math.floor((p.xp || 0) / 25)) + Math.floor(Math.random() * 20));
        const tier = score >= 82 ? ["🥇 Gold Ribbon", 60, 25] : score >= 65 ? ["🥈 Silver Ribbon", 35, 14] : ["🥉 Bronze Ribbon", 20, 8];
        s.mon += tier[1]; x.bells = (x.bells || 0) + tier[2]; p.xp = (p.xp || 0) + 30; p.joy = 100;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        addBurst(680, 396, th.accent, 60);
        openModal(`${head(`🎪 ${tier[0]}!`, `${esc(p.name || sp[1])} scored ${score}/100!`)}
          <div style="text-align:center;margin:12px 0">
            <div style="margin:0 auto 8px;width:120px;height:120px;display:grid;place-items:center">${petSvg(id, Math.min(3, p.stars || 1), "love", { size: 112, act: house.behaviours[id] ? "signature" : "" })}</div>
            <p style="font-weight:700;color:#8cff98">+${tier[1]} mon, +${tier[2]} Snowbells &amp; +30 XP!</p>
          </div>`, () => {});
      }));
    });
  }

  function showStudio() {
    const x = xs();
    if (!x) return toast("Give the house a moment to open up.");
    const a = ensureHouse(x, house.slug);
    const list = mine();
    const cast = (list.length ? list : house.ambassadors).slice(0, 4);
    const bonusReady = a.photoDay !== today();
    openModal(`${head(`📸 ${esc(house.name)} Photo Studio`, "Group portrait with your favourite residents!")}
      <canvas id="ph-snap" width="520" height="270" style="width:100%;max-width:520px;border-radius:12px;border:2px solid ${th.accent};display:block;margin:8px auto"></canvas>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px">
        <button type="button" class="btn btn-accent" id="ph-snap-dl">⬇️ Save Postcard PNG</button>
        <button type="button" class="btn" id="ph-snap-bonus" ${bonusReady ? "" : "disabled"}>${bonusReady ? "📸 Claim Daily Photo Bonus (+20m/+10B)" : "Photo Bonus Claimed ✓"}</button>
      </div>`, (el) => {
      const pc = el.querySelector("#ph-snap"), pg = pc.getContext("2d");
      const gr = pg.createLinearGradient(0, 0, 0, 270);
      gr.addColorStop(0, th.wall); gr.addColorStop(1, th.floor);
      pg.fillStyle = gr; pg.fillRect(0, 0, 520, 270);
      pg.fillStyle = "rgba(0,0,0,.28)"; pg.fillRect(0, 206, 520, 64);
      pg.fillStyle = th.accent; pg.font = "800 20px system-ui"; pg.fillText(`${house.icon} ${house.name}`, 20, 36);
      pg.fillStyle = "#fff"; pg.font = "600 13px system-ui"; pg.fillText(`${list.length}/${house.ids.length} ${house.noun} · ${today()}`, 20, 58);
      const drawCast = () => {
        cast.forEach((id, i) => {
          const im = sprite(id);
          if (im?.complete && im.naturalWidth) pg.drawImage(im, 42 + i * 114, 92, 96, 96);
        });
      };
      drawCast();
      setTimeout(drawCast, 220);
      el.querySelector("#ph-snap-dl").onclick = () => {
        drawCast();
        const dl = document.createElement("a");
        dl.download = `kitsune-${house.slug}-postcard.png`;
        dl.href = pc.toDataURL("image/png");
        dl.click();
      };
      el.querySelector("#ph-snap-bonus").onclick = () => {
        if (a.photoDay === today()) return;
        a.photoDay = today(); s.mon += 20; x.bells = (x.bells || 0) + 10;
        if (x.active && x.pets?.[x.active]) x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 15;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        toast("📸 Photo Bonus! +20 mon, +10 Snowbells & +15 Active XP!");
        showStudio();
      };
    });
  }

  function showPlaydate() {
    const x = xs();
    if (!x) return toast("Give the house a moment to open up.");
    const a = ensureHouse(x, house.slug);
    const list = mine().map((id) => ({ id, p: x.pets?.[id], sp: species(id) })).filter((r) => r.p && r.sp);
    const apId = x.active && x.pets?.[x.active] ? x.active : null;
    const apName = apId ? (x.pets[apId].name || species(apId)?.[1] || "Active Pet") : "No Active Pet";
    if (a.playdateDay === today()) {
      return openModal(`${head(`🎀 ${esc(house.name)} Playdate`, "Daily playdate complete!")}
        <p style="margin:8px 0">Your pets already had their ${esc(house.name)} playdate today! Come back tomorrow.</p>`, () => {});
    }
    const pool = list.length ? list : house.ambassadors.map((id) => ({ id, p: null, sp: species(id) })).filter((r) => r.sp);
    openModal(`${head(`🎀 ${esc(house.name)} Playdate`, `Pair ${esc(apName)} with a friend! (+20 mon, +12 Bells & +25 XP each)`)}
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px">
        ${pool.slice(0, 24).map((r) => `<div style="padding:8px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);text-align:center">
          <div>${petSvg(r.id, 1, "love", { size: 58 })}</div>
          <strong style="font-size:12.5px;display:block">${esc(r.p?.name || r.sp[1])}</strong>
          <button type="button" class="btn btn-sm btn-accent" data-pd="${r.id}" style="margin-top:6px">Playdate!</button>
        </div>`).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-pd]").forEach((b) => (b.onclick = () => {
        const pid = b.dataset.pd, sp = species(pid);
        if (!sp || a.playdateDay === today()) return;
        a.playdateDay = today();
        s.mon += 20; x.bells = (x.bells || 0) + 12;
        if (apId && x.pets?.[apId]) { x.pets[apId].xp = (x.pets[apId].xp || 0) + 25; x.pets[apId].joy = 100; }
        if (x.pets?.[pid]) { x.pets[pid].xp = (x.pets[pid].xp || 0) + 25; x.pets[pid].joy = 100; }
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        addBurst(680, 396, "#ff8fc0", 55);
        openModal(`${head("🎀 Best Playdate Ever!", `${esc(apName)} & ${esc(sp[1])} are best friends!`)}
          <div style="display:flex;gap:16px;justify-content:center;align-items:center;margin:14px 0">
            ${apId ? petSvg(apId, 2, "love", { size: 96 }) : ""}
            <span style="font-size:28px">💖</span>
            ${petSvg(pid, 2, "love", { size: 96 })}
          </div>
          <p style="text-align:center;font-weight:700;color:#8cff98">+20 mon, +12 Snowbells &amp; +25 XP!</p>`, () => {});
      }));
    });
  }

  function showWheel(lastMsg = "") {
    const x = xs();
    if (!x) return toast("Give the house a moment to open up.");
    const a = ensureHouse(x, house.slug);
    const free = a.wheelDay !== today();
    const canPaid = (s.mon || 0) >= 25;
    openModal(`${head(`🎡 ${esc(house.name)} Lucky Wheel`, "1 Free Spin daily per shop, or spin again for 25 mon!")}
      ${lastMsg ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(255,216,77,.14);border:1px solid #ffd84d;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:12px">
        <div style="padding:8px;border-radius:8px;background:rgba(255,255,255,.06);text-align:center">🪙 +25 mon</div>
        <div style="padding:8px;border-radius:8px;background:rgba(255,255,255,.06);text-align:center">🔔 +18 Snowbells</div>
        <div style="padding:8px;border-radius:8px;background:rgba(255,255,255,.06);text-align:center">✨ +45 Active XP</div>
        <div style="padding:8px;border-radius:8px;background:rgba(255,255,255,.06);text-align:center">🥚 Free ${esc(house.pod)}!</div>
      </div>
      <div style="text-align:center">
        <button type="button" class="btn btn-accent" id="ph-spin" ${free || canPaid ? "" : "disabled"}>${free ? "🎡 Free Daily Spin!" : "🎡 Spin Again · 25 mon"}</button>
      </div>`, (el) => {
      el.querySelector("#ph-spin").onclick = () => {
        if (!free && (s.mon || 0) < 25) return;
        if (free) a.wheelDay = today();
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
          const res = welcome(house);
          msg = `🥚 Jackpot! ${res.sp[1]} (${res.dupe ? "+60 XP!" : "New friend!"})`;
          addBurst(680, 396, house.tiers[res.tier].color, 65);
        }
        save(); saveXmas(); refreshHeader(); rebuildRoamers(); hud?.(); ping?.("done");
        showWheel(msg);
      };
    });
  }

  function showExpedition(lastMsg = "", preferredId = "") {
    if (expTimer) { clearInterval(expTimer); expTimer = null; }
    const x = xs();
    if (!x) return toast("Give the house a moment to open up.");
    const a = ensureHouse(x, house.slug);
    const TIERS = {
      stroll: { label: "🌿 Quick Stroll", sec: 15, mon: 14, bells: 8, xp: 15, ks: 0 },
      forage: { label: "🗺️ Habitat Forage", sec: 45, mon: 32, bells: 18, xp: 35, ks: 0 },
      deep:   { label: "🏔️ Deep Trail", sec: 90, mon: 65, bells: 35, xp: 75, ks: 1 },
    };
    const pool = owned().map((id) => ({ id, p: x.pets?.[id], sp: species(id) })).filter((r) => r.p && r.sp);
    const choices = pool.length ? pool : house.ambassadors.map((id) => ({ id, p: null, sp: species(id) })).filter((r) => r.sp);
    const selectedId = [preferredId, x.active].find((id) => choices.some((choice) => choice.id === id)) || choices[0]?.id;
    if (a.exp && !Object.hasOwn(TIERS, a.exp.tier)) {
      a.exp = null;
      saveXmas();
    }
    if (a.exp) {
      const job = a.exp;
      if (!Number.isFinite(job.endAt)) {
        job.endAt = Date.now();
        saveXmas();
      }
      const t = TIERS[a.exp.tier];
      const sp = species(a.exp.pid);
      const leftMs = Math.max(0, a.exp.endAt - Date.now());
      const pct = expeditionPercent(t.sec, leftMs);
      const ready = leftMs <= 0;
      const explorerPet = x.pets?.[job.pid];
      const explorerStage = explorerPet ? petStage(petLevel(explorerPet).level) : 2;
      const recipient = expeditionCompanion(x, job.pid);
      const recipientName = (pet) => esc(pet.name || species(pet.sp)?.[1] || "your companion");
      const xpPreview = recipient ? `, +${t.xp} XP for ${recipientName(recipient)}` : "";
      openModal(`${head(`🧭 ${esc(house.name)} Expedition`, `${t.label} · Keepsakes: ${a.keepsakes || 0}`)}
        <div style="text-align:center;padding:10px 0">
          <div>${sp ? petSvg(job.pid, explorerStage, ready ? "love" : "happy", { size: 96, variant: explorerPet?.variant }) : ""}</div>
          <strong style="font-size:15px;display:block;margin:6px 0">${esc(explorerPet?.name || sp?.[1] || "Explorer")}</strong>
          <div style="max-width:340px;margin:8px auto;height:12px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden">
            <div id="ph-exp-bar" style="height:100%;width:${pct}%;background:linear-gradient(90deg,#6fd38a,#ffd84d);transition:width .3s"></div>
          </div>
          <div id="ph-exp-eta" class="muted" style="font-size:13px;margin-bottom:12px">${ready ? "Expedition complete! Ready to claim." : `${Math.ceil(leftMs / 1000)}s remaining…`}</div>
          ${ready
            ? `<button type="button" class="btn btn-accent" id="ph-exp-claim">🎁 Claim Rewards (+${t.mon} mon, +${t.bells} Bells${xpPreview}${t.ks ? ", +1 Keepsake" : ""})</button>`
            : `<button type="button" class="btn btn-sm" id="ph-exp-rush" ${(s.mon || 0) >= 10 ? "" : "disabled"}>⚡ Rush Finish · 10 mon</button>`}
        </div>`, (el) => {
        const claimBtn = el.querySelector("#ph-exp-claim");
        const rushBtn = el.querySelector("#ph-exp-rush");
        const claim = () => {
          if (!alive || !el.contains(claimBtn) || a.exp !== job || job.endAt > Date.now()) return;
          s.mon += t.mon; x.bells = (x.bells || 0) + t.bells;
          if (t.ks) a.keepsakes = (a.keepsakes || 0) + t.ks;
          const awardedPet = awardCompanionXp(x, job.pid, t.xp);
          a.exp = null;
          save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(680, 396, "#6fd38a", 60);
          showExpedition(`🎁 Expedition complete! +${t.mon} mon, +${t.bells} Snowbells${awardedPet ? `, +${t.xp} XP for ${recipientName(awardedPet)}` : ""}${t.ks ? ", +1 Field Keepsake!" : "!"}`);
        };
        if (claimBtn) claimBtn.onclick = claim;
        if (rushBtn) rushBtn.onclick = () => {
          if (!alive || !el.contains(rushBtn) || (s.mon || 0) < 10 || a.exp !== job) return;
          if (job.endAt <= Date.now()) return showExpedition();
          s.mon -= 10; a.exp.endAt = Date.now();
          save(); saveXmas(); refreshHeader(); hud?.(); showExpedition();
        };
        if (!ready) {
          expTimer = setInterval(() => {
            if (!alive || !el.contains(rushBtn) || a.exp !== job) { clearInterval(expTimer); expTimer = null; return; }
            const rem = Math.max(0, a.exp.endAt - Date.now());
            const bar = el.querySelector("#ph-exp-bar"), eta = el.querySelector("#ph-exp-eta");
            if (bar) bar.style.width = `${expeditionPercent(t.sec, rem)}%`;
            if (eta) eta.textContent = rem <= 0 ? "Expedition complete! Ready to claim." : `${Math.ceil(rem / 1000)}s remaining…`;
            if (rem <= 0) { clearInterval(expTimer); expTimer = null; showExpedition(); }
          }, 500);
        }
      });
      return;
    }
    openModal(`${head(`🧭 ${esc(house.name)} Expeditions`, `Send a companion out to gather mon, Snowbells & Keepsakes! (Keepsakes: ${a.keepsakes || 0})`)}
      ${lastMsg ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(111,211,138,.14);border:1px solid #6fd38a;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
        <label style="font-size:13px">Companion:
          <select id="ph-exp-pet" style="margin-left:6px;padding:4px 8px;border-radius:8px;background:#1d192b;color:#fff;border:1px solid rgba(255,255,255,.25)">
            ${choices.map((r) => `<option value="${esc(r.id)}"${r.id === selectedId ? " selected" : ""}>${esc(r.p?.name || r.sp[1])}</option>`).join("")}
          </select>
        </label>
      </div>
      ${choices.length ? "" : `<p class="muted">No expedition companions are available.</p>`}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:8px">
        ${Object.entries(TIERS).map(([k, t]) => `<div style="padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);text-align:center">
          <strong style="display:block;font-size:14px">${t.label}</strong>
          <div class="muted" style="font-size:12px;margin:4px 0">${t.sec}s · +${t.mon} mon · +${t.bells} Bells · up to +${t.xp} pet XP${t.ks ? " · +1 Keepsake" : ""}</div>
          <button type="button" class="btn btn-sm btn-accent" data-go-exp="${k}"${choices.length ? "" : " disabled"} style="margin-top:6px">Send Out</button>
        </div>`).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-go-exp]").forEach((b) => (b.onclick = () => {
        const tier = b.dataset.goExp, pid = el.querySelector("#ph-exp-pet").value;
        if (!alive || !el.contains(b) || a.exp || !Object.hasOwn(TIERS, tier)) return;
        const companion = choices.find((choice) => choice.id === pid);
        const ownedNow = owned().some((id) => x.pets?.[id] && species(id));
        if (!companion || (ownedNow ? !x.pets?.[pid] : !!companion.p)) return showExpedition("", pid);
        a.exp = { pid, tier, endAt: Date.now() + TIERS[tier].sec * 1000 };
        saveXmas(); ping?.("tap");
        showExpedition();
      }));
    });
  }

  function showNursery(lastMsg = "") {
    const x = xs();
    if (!x) return toast("Give the house a moment to open up.");
    const a = ensureHouse(x, house.slug);
    const doneToday = a.nurseryDay === today();
    const hasPet = !!x.pets?.[x.active];
    openModal(`${head(`🥚 ${esc(house.name)} Nursery`, `${doneToday ? "Cradle tended today ✓" : "1 Free Daily Nursery Care available"} · Total Tended: ${a.clutches || 0}`)}
      ${lastMsg ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(255,216,77,.14);border:1px solid #ffd84d;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px">
        <div style="padding:12px;border-radius:12px;border:1px solid rgba(255,190,80,.4);background:rgba(255,190,80,.1);text-align:center">
          <div style="font-size:28px">☀️</div>
          <strong style="display:block;font-size:14px;margin:4px 0">Sunlit Cradle</strong>
          <div class="muted" style="font-size:12px;margin-bottom:8px">+28 mon${hasPet ? " &amp; +25 XP to active pet" : ""}</div>
          <button type="button" class="btn btn-sm btn-accent" data-ph-nur="sun" ${doneToday ? "disabled" : ""}>Warm Sunlit Cradle</button>
        </div>
        <div style="padding:12px;border-radius:12px;border:1px solid rgba(155,170,255,.4);background:rgba(155,170,255,.1);text-align:center">
          <div style="font-size:28px">🌙</div>
          <strong style="display:block;font-size:14px;margin:4px 0">Moonlit Cradle</strong>
          <div class="muted" style="font-size:12px;margin-bottom:8px">+22 Snowbells${hasPet ? " &amp; +45 XP to active pet" : ""}</div>
          <button type="button" class="btn btn-sm btn-accent" data-ph-nur="moon" ${doneToday ? "disabled" : ""}>Tend Moonlit Cradle</button>
        </div>
      </div>`, (el) => {
      el.querySelectorAll("[data-ph-nur]").forEach((b) => (b.onclick = () => {
        if (!alive || b.disabled || !el.contains(b) || a.nurseryDay === today()) return;
        const mode = b.dataset.phNur;
        a.nurseryDay = today();
        a.clutches = (a.clutches || 0) + 1;
        const sun = mode === "sun";
        const xp = sun ? 25 : 45;
        if (sun) s.mon += 28;
        else x.bells = (x.bells || 0) + 22;
        const pet = awardCompanionXp(x, x.active, xp);
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(680, 396, "#ffd84d", 55);
        showNursery(`${sun ? "☀️ Sunlit Cradle tended! +28 mon" : "🌙 Moonlit Cradle tended! +22 Snowbells"}${pet ? ` &amp; +${xp} pet XP` : ""}!`);
      }));
    });
  }

  function showSpa(lastMsg = "") {
    const x = xs();
    if (!x) return toast("Give the house a moment to open up.");
    const a = ensureHouse(x, house.slug);
    if (a.spaDay !== today()) { a.spaDay = today(); a.spasToday = 0; }
    const left = Math.max(0, 3 - (a.spasToday || 0));
    const list = owned().map((id) => ({ id, p: x.pets?.[id], sp: species(id) })).filter((r) => r.p && r.sp);
    const pool = list.length ? list : house.ambassadors.map((id) => ({ id, p: null, sp: species(id) })).filter((r) => r.sp);
    openModal(`${head(`🛁 ${esc(house.name)} Grooming Spa`, `Brush & pamper a ${esc(house.noun)}! (${left}/3 left today · +20 mon, +12 Bells & +35 XP · Total: ${a.spasTotal || 0})`)}
      ${lastMsg ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(127,232,255,.14);border:1px solid #7fe8ff;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(155px,1fr));gap:8px">
        ${pool.slice(0, 24).map((r) => `<div style="padding:8px;border-radius:10px;border:1px solid rgba(127,232,255,.25);background:rgba(127,232,255,.07);text-align:center">
          <div>${petSvg(r.id, 1, "love", { size: 58 })}</div>
          <strong style="font-size:12.5px;display:block">${esc(r.p?.name || r.sp[1])}</strong>
          <button type="button" class="btn btn-sm btn-accent" data-ph-spa="${r.id}" style="margin-top:6px" ${left ? "" : "disabled"}>🛁 Pamper</button>
        </div>`).join("")}
      </div>`, (el) => {
      el.querySelectorAll("[data-ph-spa]").forEach((b) => (b.onclick = () => {
        if (!alive || b.disabled || !el.contains(b)) return;
        if (a.spaDay !== today()) return showSpa();
        if ((a.spasToday || 0) >= 3) return;
        const pid = b.dataset.phSpa, sp = species(pid);
        if (!sp) return;
        a.spasToday = (a.spasToday || 0) + 1;
        a.spasTotal = (a.spasTotal || 0) + 1;
        s.mon += 20; x.bells = (x.bells || 0) + 12;
        const pet = awardCompanionXp(x, pid, 35);
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(680, 396, "#7fe8ff", 48);
        showSpa(`🛁 ${esc(sp[1])} is brushed & sparkling! +20 mon, +12 Snowbells${pet ? " &amp; +35 pet XP" : ""}!`);
      }));
    });
  }

  function showTrophyJournal(lastMsg = "") {
    const x = xs();
    if (!x) return toast("Give the house a moment to open up.");
    const a = ensureHouse(x, house.slug);
    const stats = [
      [`${house.icon} Species Collected`, `${owned().length} / ${house.ids.length}`],
      ["🧭 Field Keepsakes", `${a.keepsakes || 0}`],
      ["🛁 Grooming Spas", `${a.spasTotal || 0}`],
      ["📸 Postcards Snapped", `${a.postcards || 0}`],
      ["🥚 Nursery Sessions", `${a.clutches || 0}`],
    ];
    const stampClaimed = a.journalDay === today();
    openModal(`${head(`🏅 ${esc(house.name)} Trophy Hall & Journal`, "Your shop records & daily keeper stipend!")}
      ${lastMsg ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(255,216,77,.14);border:1px solid #ffd84d;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-bottom:14px">
        ${stats.map(([k, v]) => `<div style="padding:10px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);text-align:center">
          <div class="muted" style="font-size:12px">${k}</div>
          <strong style="font-size:16px;color:#ffd84d">${v}</strong>
        </div>`).join("")}
      </div>
      <div style="text-align:center"><button type="button" class="btn btn-accent" id="ph-jclaim" ${stampClaimed ? "disabled" : ""}>${stampClaimed ? "Daily Journal Stipend Claimed ✓" : "🏅 Sign Shop Journal (+25 mon & +15 Snowbells)"}</button></div>`, (el) => {
      const claim = el.querySelector("#ph-jclaim");
      claim.onclick = () => {
        if (!alive || claim.disabled || !el.contains(claim)) return;
        const day = today();
        if (a.journalDay === day) return showTrophyJournal();
        a.journalDay = day;
        s.mon = (Number(s.mon) || 0) + 25;
        x.bells = (Number(x.bells) || 0) + 15;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(680, 396, "#ffd84d", 55);
        showTrophyJournal("🏅 Shop Journal signed! +25 mon & +15 Snowbells!");
      };
    });
  }

  $("[data-out]").onclick = leave;
  $("[data-pods]").onclick = showPods;
  $("[data-spotlight]").onclick = showSpotlight;
  $("[data-game]").onclick = showGame;
  $("[data-house-flock]").onclick = showHouseFlock;
  $("[data-bonds]").onclick = showBonds;
  $("[data-quiz]").onclick = () => showQuiz(0, 0);
  $("[data-exchange]").onclick = showExchange;
  $("[data-talent]").onclick = showTalent;
  $("[data-studio]").onclick = showStudio;
  $("[data-playdate]").onclick = showPlaydate;
  $("[data-wheel]").onclick = () => showWheel("");
  $("[data-expedition]").onclick = () => showExpedition("");
  $("[data-nursery]").onclick = () => showNursery("");
  $("[data-spa]").onclick = () => showSpa("");
  $("[data-trophy]").onclick = () => showTrophyJournal("");
  $("[data-toy]").onclick = playToyBox;
  $("[data-quest]").onclick = showQuest;
  $("[data-mastery]").onclick = showMastery;
  $("[data-codex-open]").onclick = () => showCodex();
  $("[data-theatre]").onclick = showTheatre;
  cv.addEventListener("pointerdown", (e) => {
    if (!modalEl.hidden) return;
    const r = cv.getBoundingClientRect();
    walkTarget = { x: Math.max(46, Math.min(WORLD_W - 46, ((e.clientX - r.left) / r.width) * 960 + camX)), y: Math.max(112, Math.min(WORLD_H - 34, ((e.clientY - r.top) / r.height) * 560 + camY)) };
  });

  const [h0, h1, h2, h3] = house.habitats;
  const STATIONS = [
    { x: 680, y: 404, r: 88, label: `Open ${/^[aeiou]/i.test(house.pod) ? "an" : "a"} ${house.pod} (${house.ids.length} ${house.noun})`, go: showPods },
    { x: 144, y: 166, r: 64, label: `Visit ${h0.name}`, go: () => showHabitat(h0) },
    { x: 1220, y: 166, r: 64, label: `Visit ${h1.name}`, go: () => showHabitat(h1) },
    { x: 144, y: 576, r: 64, label: `Visit ${h2.name}`, go: () => showHabitat(h2) },
    { x: 1220, y: 576, r: 64, label: `Visit ${h3.name}`, go: () => showHabitat(h3) },
    { x: 355, y: 272, r: 62, label: `🛁 ${house.name} Grooming Spa`, go: () => showSpa("") },
    { x: 1005, y: 272, r: 62, label: `🧭 ${house.name} Expeditions`, go: () => showExpedition("") },
    { x: 420, y: 620, r: 54, label: "📸 Shop Photo Studio", go: () => showStudio("") },
    { x: 530, y: 620, r: 54, label: `🥚 ${house.name} Nursery`, go: () => showNursery("") },
    { x: 830, y: 620, r: 54, label: "🎡 Lucky Wheel", go: () => showWheel("") },
    { x: 680, y: 235, r: 52, label: "🏅 Shop Trophy Hall & Journal", go: () => showTrophyJournal("") },
    { x: 680, y: 120, r: 56, label: "Rarity Board & Codex", go: () => showCodex() },
    { x: 850, y: 124, r: 48, label: "Watch the Behaviour Theatre", go: showTheatre },
    { x: 510, y: 124, r: 48, label: `Play ${house.game.name}`, go: showGame },
    { x: 320, y: 710, r: 44, label: house.treat.name, go: giveTreat },
    { x: 680, y: 758, r: 38, label: `Exit ${house.name} to Kitsune World`, go: leave },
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
        const sig = house.behaviours[b.id];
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
    // While a panel is open its own controls (and any mini-game) receive the keys.
    if (!modalEl.hidden || e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    e.stopPropagation();
    if (k === "e" || k === " " || k === "enter") {
      if (k !== "e" && e.target.closest?.("button, a[href], summary")) return;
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
    if (x && recordPetRowVisit(x, house.slug)) saveXmas();
    refreshHeader();
    rebuildRoamers();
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

  // Habitat backdrops. decor: "meadow" | "water" | "wood" | "rock" | "leaf" | "cozy" | "night"
  function drawDecor(kind, x, y, w, h, now) {
    g.lineCap = "round";
    if (kind === "water") {
      g.strokeStyle = "rgba(255,255,255,.5)";
      g.lineWidth = 1.5;
      for (let i = 0; i < 10; i++) { const by = y + h - ((now / 40 + i * 19) % (h - 8)); g.beginPath(); g.arc(x + 10 + ((i * 47) % (w - 20)), by, 1.5 + (i % 3), 0, 7); g.stroke(); }
      g.strokeStyle = "#2f8a5a";
      g.lineWidth = 3;
      for (let i = 0; i < 5; i++) { const wx = x + 10 + i * 38; g.beginPath(); g.moveTo(wx, y + h - 2); g.quadraticCurveTo(wx + Math.sin(now / 700 + i) * 9, y + h - 20, wx + Math.sin(now / 900 + i) * 5, y + h - 34); g.stroke(); }
    } else if (kind === "night") {
      g.fillStyle = "#fff6c0";
      for (let i = 0; i < 14; i++) { g.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(now / 600 + i)); g.beginPath(); g.arc(x + 8 + ((i * 53) % (w - 16)), y + 10 + ((i * 29) % (h - 30)), 1.4, 0, 7); g.fill(); }
      g.globalAlpha = 1;
      g.strokeStyle = "#3a5a3a";
      g.lineWidth = 4;
      g.beginPath(); g.moveTo(x + 8, y + h - 10); g.quadraticCurveTo(x + w / 2, y + h - 22, x + w - 8, y + h - 12); g.stroke();
    } else if (kind === "rock") {
      g.fillStyle = "rgba(60,40,30,.55)";
      for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(x + 18 + i * 28, y + h - 6, 17, 9 + (i % 3) * 4, 0, Math.PI, 0); g.fill(); }
    } else if (kind === "wood") {
      g.strokeStyle = "#5a3a20";
      g.lineWidth = 6;
      g.beginPath(); g.moveTo(x + 8, y + h - 14); g.quadraticCurveTo(x + w / 2, y + h - 26, x + w - 8, y + h - 12); g.stroke();
      g.lineWidth = 2;
      g.strokeStyle = "rgba(60,40,24,.4)";
      for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(x + i * 34, y + 6); g.lineTo(x + i * 34, y + h - 22); g.stroke(); }
    } else if (kind === "cozy") {
      for (let i = 0; i < 4; i++) { g.fillStyle = ["#e86a7a", "#ffd27a", "#7ab8e8", "#9ad08a"][i]; g.beginPath(); g.ellipse(x + 26 + i * 40, y + h - 8, 19, 7, 0, 0, 7); g.fill(); }
      g.strokeStyle = "rgba(255,255,255,.45)";
      g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(x + 6, y + 16); for (let i = 0; i < 8; i++) g.quadraticCurveTo(x + 16 + i * 21, y + 26, x + 27 + i * 21, y + 16); g.stroke();
    } else {
      g.fillStyle = kind === "leaf" ? "#2fa860" : "#6ab04a";
      for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(x + 12 + i * 18, y + h - 7 + (i % 2) * 3, 11, kind === "leaf" ? 6 : 4, i + Math.sin(now / 900 + i) * 0.15, 0, 7); g.fill(); }
      if (kind === "meadow") for (let i = 0; i < 7; i++) { g.fillStyle = ["#fff", "#ffd84d", "#ff9ac2"][i % 3]; g.beginPath(); g.arc(x + 20 + i * 22, y + h - 10 - (i % 3) * 3, 2.4, 0, 7); g.fill(); }
    }
  }

  function drawBay(hab, x, y, now) {
    const w = 170, h = 80;
    const grd = g.createLinearGradient(x, y, x, y + h);
    grd.addColorStop(0, hab.sky[0]);
    grd.addColorStop(1, hab.sky[1]);
    pill(x, y, w, h, grd, null, 10);
    g.save();
    g.beginPath();
    g.roundRect(x, y, w, h, 10);
    g.clip();
    drawDecor(hab.decor, x, y, w, h, now);
    hab.showcase.slice(0, 3).forEach((id, i) => {
      const act = house.behaviours[id] && Math.floor(now / 3600 + i) % 3 === 0 ? "signature" : "";
      const im = sprite(id, act);
      const float = hab.decor === "water" ? Math.sin(now / 500 + i * 2) * 4 : Math.sin(now / 800 + i * 2) * 1.5;
      if (im.complete && im.naturalWidth) g.drawImage(im, x + 8 + i * 52, y + 18 + float, 50, 52);
    });
    g.restore();
    g.beginPath();
    g.roundRect(x, y, w, h, 10);
    g.strokeStyle = hab.color;
    g.lineWidth = 3;
    g.stroke();
    pill(x + 8, y - 10, w - 16, 18, "rgba(22,18,34,.9)");
    label(`${hab.badge} ${hab.name}`, x + w / 2, y + 3, "#fff", "700 10.5px system-ui");
  }

  function drawRoom(now) {
    g.fillStyle = th.wall;
    g.fillRect(0, 0, WORLD_W, 88);
    for (let wx = 44; wx < WORLD_W - 40; wx += 112) {
      const sky = g.createLinearGradient(0, 8, 0, 66);
      sky.addColorStop(0, th.window?.[0] || "#8ab4f0");
      sky.addColorStop(1, th.window?.[1] || "#ffd8b0");
      pill(wx, 8, 82, 58, sky, th.accent, [30, 30, 4, 4]);
      g.fillStyle = "rgba(255,255,255,.7)";
      g.beginPath();
      g.arc(wx + 20 + ((now / 300 + wx) % 44), 34 + Math.sin(now / 800 + wx) * 4, 3, 0, 7);
      g.fill();
    }
    g.fillStyle = th.floor;
    g.fillRect(0, 88, WORLD_W, WORLD_H - 88);
    g.fillStyle = th.plank || "rgba(0,0,0,.05)";
    for (let ty = 88; ty < WORLD_H; ty += 34) for (let tx = ((ty - 88) / 34) % 2 ? 34 : 0; tx < WORLD_W; tx += 68) g.fillRect(tx, ty, 34, 34);
    g.fillStyle = "rgba(255,246,214,.2)";
    for (const sx of [220, 680, 1140]) { g.beginPath(); g.moveTo(sx - 56, 88); g.lineTo(sx + 56, 88); g.lineTo(sx + 145, WORLD_H - 16); g.lineTo(sx - 12, WORLD_H - 16); g.closePath(); g.fill(); }
    // Rug and the three pods on their stand
    g.fillStyle = th.rug;
    g.beginPath(); g.ellipse(680, 404, 165, 110, 0, 0, 7); g.fill();
    g.strokeStyle = th.accent;
    g.lineWidth = 3;
    g.stroke();
    g.fillStyle = "#5c3e26";
    g.beginPath(); g.ellipse(680, 412, 46, 26, 0, 0, 7); g.fill();
    g.stroke();
    [["#7fe8ff", 656, 402], ["#ffd84d", 680, 390], ["#ff84c8", 704, 402]].forEach(([col, ex, ey], i) => {
      const bob = Math.sin(now / 420 + i * 2) * 2.5;
      g.globalAlpha = 0.28;
      g.fillStyle = col;
      g.beginPath(); g.arc(ex, ey + bob, 17, 0, 7); g.fill();
      g.globalAlpha = 1;
      g.fillStyle = "#fff9ec";
      g.beginPath(); g.ellipse(ex, ey + bob, 10, 12.5, 0, 0, 7); g.fill();
      g.strokeStyle = col;
      g.lineWidth = 2;
      g.stroke();
      g.font = "11px system-ui";
      g.textAlign = "center";
      g.fillText(house.icon, ex, ey + bob + 4);
    });
    pill(622, 72, 116, 32, "#6c482c", th.accent);
    label("📋 ODDS & CODEX", 680, 92);
    pill(472, 76, 82, 28, "#40366a", th.accent);
    label(`${house.game.icon} PLAY`, 510, 94);
    pill(811, 76, 78, 28, "#6a2a40", th.accent);
    label("🎭 THEATRE", 850, 94);
    // West Wing Spa & East Wing Expeditions
    pill(310, 240, 90, 64, "#275a6b", "#7fe8ff", 10);
    label("🛁 SPA", 355, 276, "#d9f7ff");
    pill(960, 240, 90, 64, "#3e3a6d", "#ffd84d", 10);
    label("🧭 EXPEDITIONS", 1005, 276, "#ffe896");
    // Trophy Journal & South Stations
    pill(632, 218, 96, 34, "#5c431f", "#ffd84d", 8);
    label("🏅 JOURNAL", 680, 239, "#fff2ba");
    pill(372, 604, 96, 34, "#483354", "#ffd27a", 8);
    label("📸 STUDIO", 420, 625);
    pill(482, 604, 96, 34, "#5e3e24", "#ffd84d", 8);
    label("🥚 NURSERY", 530, 625, "#fff3cc");
    pill(782, 604, 96, 34, "#2d4c3b", "#9be36d", 8);
    label("🎡 WHEEL", 830, 625, "#e6ffd9");
    pill(294, 698, 52, 24, "#8a5a32", th.accent);
    label(`${house.treat.icon} TREATS`, 320, 714, "#fff", "700 9px system-ui");
    house.habitats.forEach((hab, i) => drawBay(hab, BAY_AT[i][0], BAY_AT[i][1], now));
    pill(644, 754, 72, 24, "#8a3632", th.accent, 0);
    label("EXIT", 680, 770);
  }

  function moveRoamers(dt) {
    const speed = roam === "walk" ? 30 : roam === "hop" ? 40 : 24;
    for (const b of roamers) {
      if (b.actTimer > 0) {
        b.actTimer -= dt;
        if (b.actTimer <= 0) { b.act = ""; b.bubble = ""; }
      }
      b.idle -= dt;
      if (b.idle <= 0 && !b.act && !treat) {
        b.idle = 8 + Math.random() * 12;
        if (Math.random() < 0.6) perform(b);
      }
      if (b.wait > 0) { b.wait -= dt; continue; }
      if (!b.to) b.to = { x: clampX(b.x + (Math.random() - 0.5) * 120), y: clampY(b.y + (Math.random() - 0.5) * 76) };
      const dx = b.to.x - b.x, dy = b.to.y - b.y, d = Math.hypot(dx, dy);
      if (d < 3) { b.to = null; b.wait = 0.6 + Math.random() * 2.2; continue; }
      const nx = b.x + (dx / d) * speed * dt, ny = b.y + (dy / d) * speed * dt;
      // Swimmers and flyers drift over the furniture; walkers and hoppers go around it.
      if ((roam === "walk" || roam === "hop") && isSolidPt(nx, ny)) { b.to = null; b.wait = 0.3; continue; }
      b.x = nx;
      b.y = ny;
      b.facing = dx < 0 ? -1 : 1;
    }
  }

  function drawRoamer(b, now) {
    const im = sprite(b.id, b.act);
    const going = !!b.to && b.wait <= 0 && !b.act;
    const lift = roam === "swim" ? 10 + Math.sin(now / 520 + b.x / 30) * 5
      : roam === "flutter" ? 16 + Math.sin(now / 240 + b.y / 20) * 7
      : roam === "hop" ? (going ? Math.abs(Math.sin(now / 170 + b.x / 40)) * 13 : 0)
      : going ? Math.abs(Math.sin(now / 110 + b.x)) * 3.5 : 0;
    g.fillStyle = `rgba(0,0,0,${lift > 8 ? 0.09 : 0.17})`;
    g.beginPath(); g.ellipse(b.x, b.y + 15, 13, 4, 0, 0, 7); g.fill();
    if (roam === "swim") {
      g.fillStyle = "rgba(150,220,255,.3)";
      g.strokeStyle = "rgba(255,255,255,.75)";
      g.lineWidth = 1.2;
      g.beginPath(); g.arc(b.x, b.y - 5 - lift, 27, 0, 7); g.fill(); g.stroke();
    }
    if (im.complete && im.naturalWidth) {
      g.save();
      g.translate(b.x, b.y - lift);
      if (b.facing < 0 && !b.act) g.scale(-1, 1);
      g.drawImage(im, -23, -29, 46, 48);
      g.restore();
    }
    if (b.owned) label("★", b.x + 20, b.y - 20 - lift, "#ffb800");
    if (b.bubble) {
      g.font = "700 9.5px system-ui";
      const tw = g.measureText(b.bubble).width + 12;
      pill(b.x - tw / 2, b.y - 48 - lift, tw, 16, "rgba(22,18,34,.9)");
      label(b.bubble, b.x, b.y - 36 - lift, "#ffe896", "700 9.5px system-ui");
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
      moveRoamers(dt);
      if (treat && (treat.life -= dt) <= 0) treat = null;
    }
    const targetCamX = Math.max(0, Math.min(WORLD_W - 960, px - 480));
    const targetCamY = Math.max(0, Math.min(WORLD_H - 560, py - 280));
    camX += (targetCamX - camX) * Math.min(1, dt * 10);
    camY += (targetCamY - camY) * Math.min(1, dt * 10);
    g.save();
    g.translate(-camX, -camY);

    drawRoom(now);
    if (treat) {
      g.globalAlpha = Math.min(1, treat.life);
      g.font = "9px system-ui";
      g.textAlign = "center";
      for (const [dx, dy] of treat.bits.slice(0, 9)) g.fillText(house.treat.icon, treat.x + dx, treat.y + 16 + dy);
      g.globalAlpha = 1;
    }
    const ents = roamers.map((b) => [b.y, () => drawRoamer(b, now)]);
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

    // Mini-Map HUD
    const mx = 830, my = 12, mw = 118, mh = 68;
    g.fillStyle = "rgba(20,18,32,.82)";
    g.beginPath(); g.roundRect(mx, my, mw, mh, 8); g.fill();
    g.strokeStyle = th.accent; g.lineWidth = 1.5; g.stroke();
    for (const [x0, y0, x1, y1] of OBSTACLES) {
      g.fillStyle = "rgba(255,255,255,.28)";
      g.fillRect(mx + (x0 / WORLD_W) * mw, my + (y0 / WORLD_H) * mh, Math.max(3, ((x1 - x0) / WORLD_W) * mw), Math.max(3, ((y1 - y0) / WORLD_H) * mh));
    }
    g.fillStyle = "#ffd84d";
    g.beginPath();
    g.arc(mx + (px / WORLD_W) * mw, my + (py / WORLD_H) * mh, 3.2, 0, Math.PI * 2);
    g.fill();

    const hit = modalEl.hidden ? nearby() : null;
    const lbl = hit ? hit.label : "";
    if (promptEl.dataset.lbl !== lbl) {
      promptEl.dataset.lbl = lbl;
      promptEl.innerHTML = hit
        ? `<button type="button" class="btn btn-accent btn-sm" data-act><kbd>E</kbd> ${esc(hit.label)}</button>`
        : `<span class="muted">Walk or tap to explore: pods, habitats, the game table, the treat bin and the ${esc(house.noun)} themselves.</span>`;
    }
    const act = hit && promptEl.querySelector("[data-act]");
    if (act) act.onclick = hit.go;
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return leave;
}
