// Explorable 2D Sunscale Reptile House interior: sunlit conservatory pet shop with 4 live glass biome bays,
// central Terrarium Egg Pods, wandering hatched reptiles, Rarity Odds & Herpetarium Codex, and Cricket Catch.
import { awardCompanionXp, expeditionCompanion, expeditionPercent, recordPetRowVisit } from "./petrow-state.js";
import { esc, keepTabIn, today } from "../util.js";
import { species, RARITY } from "../xmas/data.js";
import { petSvg, petUrl } from "../xmas/art.js";
import { xs, loadXmas, save as saveXmas, earn, grant, isSeason, petLevel, petStage } from "../xmas/core.js";
import { settings } from "../store.js";
import {
  REPTILE_TIERS,
  HABITATS,
  REPTILE_LIST,
  REPTILE_META,
  REPTILE_IDS,
  SIGNATURE_BEHAVIOURS,
  BEHAVIOUR_SHOWCASE,
  DAILY_POD_CAP,
  DAILY_CRICKET_CAP,
  ensureSanctuary,
  rollReptilePod,
  MORPH_STUDY_COST,
  morphFieldwork,
  collectMorphNote,
  redeemMorphStudy,
  MORPH_EXHIBITS,
  MORPH_LAB_CATALOG,
  completeMorphExhibit,
  morphExhibitPortfolio,
  claimMorphExhibitAward,
  canEarnMorphSurveyNote,
  recordMorphSurvey,
  morphBriefStatus,
  claimMorphBrief,
  dailyMorphQuiz,
  finishMorphQuiz,
  recordMorphStudyRound,
  morphStudyStreak,
} from "../xmas/reptiledata.js";

const BAY_SPECIES = {
  mesa: ["pr_apricot_gecko", "beardeddragon", "leopardgecko", "uromastyx", "radiatedtortoise", "gilamonster", "spiderviper"],
  canopy: ["pr_lichen_gecko", "pantherchameleon", "leaftailgecko", "emeraldtreeboa", "veiledchameleon", "bluepitviper", "boomslang"],
  tortoise: ["galapagostortoise", "aldabra", "sulcata", "redfoottortoise", "radiatedtortoise", "boxturtle"],
  serpent: ["reticpython", "kingcobra", "blackmamba", "rainbowboa", "eyelashviper", "fwc_patternless"],
  lagoon: ["pr_copper_iguana", "matamata", "alligatorsnapper", "fwc_lavender", "gharial", "pignoseturtle", "spectacledcaiman"],
  outback: ["pr_ember_monitor", "crocmonitor", "frilledlizard", "bluetongueskink", "ackiemonitor", "komodo", "blackdragon"],
};

const EXTRA_HABITATS = {
  tortoise: { name: "Volcanic Tortoise Caldera", badge: "🐢", color: "#e09145", floor: "#5b3b27", desc: "Warm basalt terraces where giant island tortoises graze on hibiscus." },
  serpent:  { name: "Serpent Emerald Vault", badge: "🐍", color: "#58d68d", floor: "#1c4a35", desc: "Lush misted vines & hollow logs housing rare boas, pythons & vipers." },
};

const AMBASSADORS = ["hognose", "frilledlizard", "armadillolizard", "bluetongueskink", "fwc_normal", "pantherchameleon"];

export function enterReptileHouse(o) {
  const { root, s, drawFox, fur, tailsN, toast, ping, save, hud, onLeave } = o;

  const box = document.createElement("div");
  box.className = "rm rm-explore";
  box.innerHTML = `
    <div style="position:relative;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at top,#1c3528,#0b1512);padding:12px;box-sizing:border-box;overflow:hidden">
      <div style="display:flex;justify-content:space-between;align-items:center;width:100%;max-width:960px;margin-bottom:8px;color:#fff;gap:8px;flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <strong style="font-size:15px">🦎 Sunscale Reptile House</strong>
          <span class="pill" id="rh-count" style="background:rgba(184,242,58,.16);border-color:rgba(184,242,58,.45);color:#d8ffb0">0/${REPTILE_IDS.length} Collected</span>
          <span class="pill" id="rh-mon">0 mon</span>
          <span class="pill" id="rh-bells">0 Bells</span>
        </div>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
          <button type="button" class="btn btn-sm btn-accent" id="rh-toy-btn">🧸 Toy Box</button>
          <button type="button" class="btn btn-sm" id="rh-quest-btn">📋 Quest</button>
          <button type="button" class="btn btn-sm" id="rh-bonds-btn">⭐ Bonds</button>
          <button type="button" class="btn btn-sm" id="rh-quiz-btn">📖 Quiz</button>
          <button type="button" class="btn btn-sm" id="rh-supply-btn">🪄 Supply</button>
          <button type="button" class="btn btn-sm" id="rh-talent-btn">🎪 Show</button>
          <button type="button" class="btn btn-sm" id="rh-playdate-btn">🎀 Playdate</button>
          <button type="button" class="btn btn-sm" id="rh-wheel-btn">🎡 Wheel</button>
          <button type="button" class="btn btn-sm" id="rh-bask-btn">☀️ Basking</button>
          <button type="button" class="btn btn-sm" id="rh-exp-btn">🧭 Expedition</button>
          <button type="button" class="btn btn-sm" id="rh-studio-btn">📸 Studio</button>
          <button type="button" class="btn btn-sm" id="rh-morph-btn">🧬 Morph Lab</button>
          <button type="button" class="btn btn-sm" id="rh-nursery-btn">🥚 Nursery</button>
          <button type="button" class="btn btn-sm" id="rh-polish-btn">🦎 Scale Spa</button>
          <button type="button" class="btn btn-sm" id="rh-trophy-btn">🏅 Journal</button>
          <button type="button" class="btn btn-sm" id="rh-mastery-btn">🏆 Mastery</button>
          <button type="button" class="btn btn-sm" id="rh-beh-btn">🍂 Behaviours &amp; Leaf Hunt</button>
          <button type="button" class="btn btn-sm" id="rh-codex-btn">Odds &amp; ${REPTILE_IDS.length} Codex</button>
          <button type="button" class="btn btn-sm" id="rh-out">Exit (Esc)</button>
        </div>
      </div>
      <div style="position:relative;width:100%;max-width:960px;aspect-ratio:960/560">
        <canvas id="rh-cv" width="960" height="560" aria-label="Inside Sunscale Reptile House" style="width:100%;height:100%;border-radius:14px;border:2px solid #9be36d;box-shadow:0 18px 46px rgba(0,0,0,.55);background:#f4e6cf;cursor:pointer;display:block"></canvas>
        <div id="rh-modal" role="dialog" hidden style="position:absolute;inset:10px;border-radius:12px;background:rgba(16,24,20,.96);border:2px solid #8ad876;padding:14px;overflow:auto;color:#fff;z-index:4;box-shadow:0 16px 40px rgba(0,0,0,.7)"></div>
      </div>
      <div id="rh-prompt" style="margin-top:8px;min-height:36px;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap"></div>
    </div>
  `;
  root.appendChild(box);

  const cv = box.querySelector("#rh-cv");
  const g = cv.getContext("2d");
  const promptEl = box.querySelector("#rh-prompt");
  const modalEl = box.querySelector("#rh-modal");

  const WORLD_W = 1360, WORLD_H = 800;
  let px = 680, py = 690, dir = "up", step = 0, alive = true, raf = 0, last = performance.now();
  let camX = 200, camY = 240;
  let walkTarget = null;
  const keys = new Set();
  const sparks = [];
  const hearts = [];
  const imgCache = new Map();
  let roamers = [];
  let cricketCleanup = null;
  let leafStreak = 0;

  const sprite = (id, mood = "happy", act = "") => {
    const pet = xs()?.pets?.[id];
    const stage = pet ? petStage(petLevel(pet).level) : 2, variant = pet?.variant || 0;
    const key = `${id}:${stage}:${variant}:${mood}:${act}`;
    if (!imgCache.has(key)) {
      const im = new Image();
      im.src = petUrl(id, stage, mood, act, variant);
      imgCache.set(key, im);
    }
    return imgCache.get(key);
  };

  // Warm showcase & signature animation sprites immediately
  Object.values(BAY_SPECIES).flat().forEach((id) => {
    sprite(id);
    if (SIGNATURE_BEHAVIOURS[id]) sprite(id, "happy", "signature");
  });
  sprite("leaftailgecko", "happy", "camo");
  for (const cm of ["happy", "love", "sleepy", "sad"]) {
    sprite("pantherchameleon", cm, "");
    sprite("veiledchameleon", cm, "");
  }
  AMBASSADORS.forEach((id) => {
    sprite(id);
    sprite(id, "happy", "signature");
  });

  function refreshHeader() {
    const xsState = xs();
    const collected = xsState ? REPTILE_IDS.filter((id) => !!xsState.pets?.[id]).length : 0;
    box.querySelector("#rh-count").textContent = `${collected}/${REPTILE_IDS.length} Reptiles`;
    box.querySelector("#rh-mon").textContent = `${Number(s.mon || 0).toLocaleString()} mon`;
    box.querySelector("#rh-bells").textContent = `${Number(xsState?.bells || 0).toLocaleString()} Bells`;
  }

  function rebuildRoamers() {
    const xsState = xs();
    const owned = xsState ? REPTILE_IDS.filter((id) => !!xsState.pets?.[id]) : [];
    const sigOwned = owned.filter((id) => !!SIGNATURE_BEHAVIOURS[id]);
    const list = [];
    for (const id of [...sigOwned, ...owned, ...AMBASSADORS]) {
      if (!list.includes(id)) list.push(id);
      if (list.length >= 14) break;
    }
    roamers = list.map((id, i) => {
      const ang = (i / list.length) * Math.PI * 2;
      const rx = 680 + Math.cos(ang) * 210;
      const ry = 404 + Math.sin(ang) * 145;
      sprite(id);
      if (SIGNATURE_BEHAVIOURS[id]) sprite(id, "happy", "signature");
      return {
        id,
        owned: owned.includes(id),
        x: Math.max(270, Math.min(1090, rx)),
        y: Math.max(165, Math.min(675, ry)),
        vx: (i % 2 ? 1 : -1) * (16 + (i % 3) * 5),
        vy: ((i + 1) % 2 ? 1 : -1) * (11 + (i % 4) * 3),
        pause: 0.4 * (i % 3),
        facing: i % 2 ? 1 : -1,
        act: "",
        actTimer: 0,
        cool: 0,
        mood: "happy",
        spin: 0,
        bubble: "",
      };
    });
  }

  loadXmas().then(() => {
    if (!alive) return;
    const x = xs();
    if (x && recordPetRowVisit(x, "reptilehouse")) saveXmas();
    refreshHeader();
    rebuildRoamers();
  }).catch(() => {});

  // Solid interior obstacles [x0, y0, x1, y1]
  const OBSTACLES = [
    [54, 72, 234, 152],    // Top-left Mesa terrarium
    [1126, 72, 1306, 152], // Top-right Canopy terrarium
    [54, 340, 234, 420],   // Mid-left Tortoise Caldera
    [1126, 340, 1306, 420],// Mid-right Serpent Vault
    [54, 590, 234, 670],   // Bottom-left Lagoon terrarium
    [1126, 590, 1306, 670],// Bottom-right Outback terrarium
    [638, 372, 722, 434],  // Central Terrarium Pod rotunda plinth
    [622, 68, 738, 108],   // Keeper counter
    [310, 240, 400, 304],  // West Wing: Basking Solarium
    [960, 240, 1050, 304], // East Wing: Expedition Board
  ];

  const isSolidPt = (x, y) => {
    if (x < 40 || x > WORLD_W - 40 || y < 104 || y > WORLD_H - 28) return true;
    return OBSTACLES.some(([x0, y0, x1, y1]) => x > x0 - 10 && x < x1 + 10 && y > y0 - 8 && y < y1 + 8);
  };

  function addBurst(x, y, col = "#ffd84d", n = 26) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 45 + Math.random() * 110;
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col });
    }
  }

  let expTimer = null;
  function stopExpeditionTimer() {
    if (expTimer !== null) clearInterval(expTimer);
    expTimer = null;
  }

  function closeModal() {
    stopExpeditionTimer();
    cricketCleanup?.();
    cricketCleanup = null;
    modalEl.hidden = true;
    modalEl.innerHTML = "";
    box.focus?.();
  }

  function openModal(html, bind) {
    stopExpeditionTimer();
    cricketCleanup?.();
    cricketCleanup = null;
    keys.clear();
    walkTarget = null;
    modalEl.hidden = false;
    modalEl.innerHTML = html;
    modalEl.scrollTop = 0;
    modalEl.querySelector("button")?.focus({ preventScroll: true });
    bind?.(modalEl);
  }

  const XAdapter = { xs, save: saveXmas, earn, grant, isSeason };

  async function doHatch(currency, button) {
    if (!alive || button.disabled || !modalEl.contains(button)) return;
    button.disabled = true;
    try {
      await loadXmas();
      if (!alive || modalEl.hidden || !modalEl.contains(button)) return;
      const xsState = xs();
      if (!xsState) return toast("Could not access pet storage.");
      const sc = ensureSanctuary(xsState);
      if ((sc.adopts || 0) >= DAILY_POD_CAP) {
        return toast(`Daily Terrarium Pod limit reached (${DAILY_POD_CAP}/${DAILY_POD_CAP}). Come back tomorrow or play Cricket Catch!`);
      }
      if (currency === "mon") {
        if ((s.mon || 0) < 75) return toast("Need 75 mon to hatch a Terrarium Pod.");
        s.mon -= 75;
        save();
      } else {
        if ((xsState.bells || 0) < 50) return toast("Need 50 Snowbells to hatch a Terrarium Pod.");
        xsState.bells -= 50;
      }
      sc.adopts = (sc.adopts || 0) + 1;
      const res = rollReptilePod(XAdapter);
      if (REPTILE_IDS.every((id) => !!xsState.pets?.[id]) && !xsState.herpChamp) {
        xsState.herpChamp = 1;
        grant(1000);
        saveXmas();
        toast(`👑 Grand Herpetologist! Collected all ${REPTILE_IDS.length} reptiles: +1,000 Snowbells!`);
      }
      addBurst(680, 396, REPTILE_TIERS[res.tier].color, 42);
      ping?.("done");
      refreshHeader();
      rebuildRoamers();
      hud?.();
      showHatchModal(res);
    } catch (error) {
      console.error(error);
      if (alive && modalEl.contains(button)) toast("Could not open the pet pod.");
    } finally {
      if (alive && modalEl.contains(button)) button.disabled = false;
    }
  }

  function showPodMenu() {
    const xsState = xs();
    const sc = xsState ? ensureSanctuary(xsState) : { adopts: 0 };
    const left = Math.max(0, DAILY_POD_CAP - (sc.adopts || 0));
    const monOk = (s.mon || 0) >= 75 && left > 0;
    const bellOk = (xsState?.bells || 0) >= 50 && left > 0;
    const missing = REPTILE_LIST.filter((r) => !xsState?.pets?.[r.id] && r.tier !== "chase" && r.tier !== "l");
    const guarOk = (s.mon || 0) >= 80 && sc.guarDay !== today() && missing.length > 0;
    const luckyOk = (s.mon || 0) >= 70 && sc.luckyDay !== today();
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <h2 style="margin:0">🥚 Central Terrarium Egg Pods</h2>
        <button type="button" class="btn btn-sm" id="rh-mclose">Close</button>
      </div>
      <p class="muted" style="margin-top:0">Hatch one of our glass botanical Terrarium Pods to welcome one of <strong>${REPTILE_IDS.length} anatomically faithful reptiles</strong> into your collection (${left}/${DAILY_POD_CAP} hatches remaining today).</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:12px 0">
        ${Object.values(REPTILE_TIERS).map((t) => `
          <div style="padding:8px;border-radius:10px;border:1px solid ${t.color}66;background:rgba(255,255,255,.04)">
            <strong style="color:${t.color}">${esc(t.label)}</strong>
            <div style="font-size:16px;font-weight:800">${esc(t.totalPct)}</div>
            <small class="muted">${esc(t.note)}</small>
          </div>
        `).join("")}
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">
        <button type="button" class="btn btn-accent" id="rh-buy-mon" ${monOk ? "" : "disabled"}>Hatch Terrarium Pod · 75 mon</button>
        <button type="button" class="btn btn-accent" id="rh-buy-bell" ${bellOk ? "" : "disabled"}>Hatch Terrarium Pod · 50 Snowbells</button>
        ${missing.length ? `<button type="button" class="btn" id="rh-buy-guar" ${guarOk ? "" : "disabled"}>${sc.guarDay === today() ? "Guaranteed New Reptile (Used today)" : "✨ Guaranteed New Reptile · 80 mon"}</button>` : ""}
        <button type="button" class="btn" id="rh-buy-lucky" ${luckyOk ? "" : "disabled"}>${sc.luckyDay === today() ? "Lucky Rare+ Pod (Used today)" : "🍀 Lucky Rare+ Pod · 70 mon"}</button>
        <button type="button" class="btn" id="rh-see-codex">Inspect Full Odds &amp; ${REPTILE_IDS.length} Codex</button>
      </div>
    `, (el) => {
      el.querySelector("#rh-mclose").onclick = closeModal;
      el.querySelector("#rh-buy-mon").onclick = (event) => doHatch("mon", event.currentTarget);
      el.querySelector("#rh-buy-bell").onclick = (event) => doHatch("bell", event.currentTarget);
      const gb = el.querySelector("#rh-buy-guar");
      if (gb) gb.onclick = () => {
        if (!alive || gb.disabled || !modalEl.contains(gb) || !xsState) return;
        const current = ensureSanctuary(xsState);
        const available = REPTILE_LIST.filter((r) => !xsState.pets?.[r.id] && r.tier !== "chase" && r.tier !== "l");
        if (current.guarDay === today() || !available.length || (s.mon || 0) < 80) return showPodMenu();
        const pick = available[Math.floor(Math.random() * available.length)];
        current.guarDay = today(); s.mon -= 80;
        const sp = species(pick.id), meta = REPTILE_META[pick.id];
        xsState.pets[pick.id] = { sp: pick.id, name: sp[1], xp: 0, hunger: 92, joy: 96, at: Date.now(), born: today() };
        if (!xsState.active) xsState.active = pick.id;
        save(); saveXmas(); addBurst(680, 396, REPTILE_TIERS[pick.tier].color, 55); ping?.("done");
        refreshHeader(); rebuildRoamers(); hud?.();
        showHatchModal({ dupe: false, id: pick.id, sp, tier: pick.tier, meta });
      };
      const lb = el.querySelector("#rh-buy-lucky");
      if (lb) lb.onclick = () => {
        if (!alive || lb.disabled || !modalEl.contains(lb) || !xsState) return;
        const current = ensureSanctuary(xsState);
        const pool = REPTILE_LIST.filter((r) => ["r", "e", "l"].includes(r.tier));
        if (current.luckyDay === today() || !pool.length || (s.mon || 0) < 70) return showPodMenu();
        current.luckyDay = today(); s.mon -= 70;
        const roll = Math.random(), want = roll < 0.65 ? "r" : roll < 0.92 ? "e" : "l";
        const sub = pool.filter((r) => r.tier === want);
        const pick = (sub.length ? sub : pool)[Math.floor(Math.random() * (sub.length ? sub.length : pool.length))];
        const sp = species(pick.id), meta = REPTILE_META[pick.id], dupe = !!xsState.pets?.[pick.id];
        if (dupe) { xsState.pets[pick.id].xp = (xsState.pets[pick.id].xp || 0) + 60; xsState.pets[pick.id].joy = 100; }
        else { xsState.pets[pick.id] = { sp: pick.id, name: sp[1], xp: 0, hunger: 92, joy: 96, at: Date.now(), born: today() }; if (!xsState.active) xsState.active = pick.id; }
        save(); saveXmas(); addBurst(680, 396, REPTILE_TIERS[pick.tier].color, 60); ping?.("done");
        refreshHeader(); rebuildRoamers(); hud?.();
        showHatchModal({ dupe, id: pick.id, sp, tier: pick.tier, meta });
      };
      el.querySelector("#rh-see-codex").onclick = () => showCodex();
    });
  }

  function showHatchModal(res) {
    const tierInfo = REPTILE_TIERS[res.tier];
    const [sci, habit, , chance] = res.meta;
    const xsState = xs();
    const sc = xsState ? ensureSanctuary(xsState) : { adopts: 0 };
    const left = Math.max(0, DAILY_POD_CAP - (sc.adopts || 0));
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span class="pill" style="color:${tierInfo.color};border-color:${tierInfo.color}">${esc(tierInfo.label)} · ${esc(chance)}</span>
        <button type="button" class="btn btn-sm" id="rh-mclose">Close</button>
      </div>
      <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin:12px 0">
        <div style="width:128px;height:128px;flex:0 0 128px;background:radial-gradient(circle,${tierInfo.color}33,transparent);border-radius:16px;display:grid;place-items:center">
          ${petSvg(res.id, 2, "happy", { size: 116 })}
        </div>
        <div style="flex:1;min-width:220px">
          <h2 style="margin:0 0 4px">${esc(res.sp[1])}</h2>
          <p class="muted" style="margin:0 0 6px"><i>${esc(sci)}</i> · ${esc(habit)}</p>
          <p style="margin:0 0 8px">${esc(res.sp[8])}</p>
          <p style="margin:0;color:${res.dupe ? "#ffd84d" : "#8cff98"};font-weight:700">
            ${res.dupe ? "Duplicate hatch → +60 XP &amp; 100% Joy!" : "New discovery! Added to your Herpetarium &amp; Winterfest Pets!"}
          </p>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn btn-accent" id="rh-again-mon" ${left > 0 && (s.mon || 0) >= 75 ? "" : "disabled"}>Hatch Again (75 mon)</button>
        <button type="button" class="btn btn-accent" id="rh-again-bell" ${left > 0 && (xsState?.bells || 0) >= 50 ? "" : "disabled"}>Hatch Again (50 Snowbells)</button>
        <button type="button" class="btn" id="rh-codex">View ${REPTILE_IDS.length} Codex</button>
      </div>
    `, (el) => {
      el.querySelector("#rh-mclose").onclick = closeModal;
      el.querySelector("#rh-again-mon").onclick = (event) => doHatch("mon", event.currentTarget);
      el.querySelector("#rh-again-bell").onclick = (event) => doHatch("bell", event.currentTarget);
      el.querySelector("#rh-codex").onclick = () => showCodex();
    });
  }

  function showHabitatModal(zoneId, fromMorphLab = false) {
    const hab = HABITATS[zoneId] || EXTRA_HABITATS[zoneId];
    const list = HABITATS[zoneId]
      ? REPTILE_LIST.filter((r) => r.zone === zoneId)
      : REPTILE_LIST.filter((r) => BAY_SPECIES[zoneId]?.includes(r.id));
    const xsState = xs();
    const gotN = list.filter((r) => !!xsState?.pets?.[r.id]).length;
    const sc = xsState ? ensureSanctuary(xsState) : null;
    const care = sc ? ((sc.habCare ||= {})[zoneId] ||= { day: "", mask: 0, bonus: 0 }) : { day: "", mask: 0, bonus: 0 };
    if (care.day !== today()) { care.day = today(); care.mask = 0; care.bonus = 0; }
    const CARE_ACTS = [[1, "☀️ Warm Basking Lamps"], [2, "🫧 Mist Terrarium"], [4, "🌿 Enrich Moss & Logs"]];
    const doneCnt = CARE_ACTS.filter(([bit]) => (care.mask & bit) !== 0).length;
    const careBar = xsState ? `<div style="padding:10px 12px;border-radius:10px;border:1px solid ${hab.color}88;background:rgba(255,255,255,.06);margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <strong style="font-size:13px">🌿 Terrarium Care &amp; Enrichment (${doneCnt}/3 today)</strong>
        <small class="muted">Each: +12 mon, +8 Bells &amp; +15 XP to habitat reptiles · 3/3 Harmony: +35 mon &amp; +20 Bells!</small>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${CARE_ACTS.map(([bit, lbl]) => {
          const fl = (care.mask & bit) !== 0;
          return `<button type="button" class="btn btn-sm${fl ? "" : " btn-accent"}" data-rcare="${bit}" ${fl ? "disabled" : ""}>${fl ? "✓ " : ""}${lbl}</button>`;
        }).join("")}
      </div>
    </div>` : "";
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px">
        <div>
          <h2 style="margin:0">${hab.badge} ${esc(hab.name)} (${gotN}/${list.length})</h2>
          <small class="muted">${esc(hab.desc)}</small>
        </div>
        <button type="button" class="btn btn-sm" id="rh-mclose">${fromMorphLab ? "Back to Morph Lab" : "Close"}</button>
      </div>
      ${careBar}
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;margin-top:10px">
        ${list.map((r) => {
          const sp = species(r.id);
          const t = REPTILE_TIERS[r.tier];
          const got = !!xsState?.pets?.[r.id];
          return `
            <div style="display:flex;gap:8px;align-items:center;padding:8px;border-radius:10px;border:1px solid ${got ? t.color : "rgba(255,255,255,.15)"};background:rgba(255,255,255,${got ? ".07" : ".02"})">
              <div style="width:62px;height:62px;flex:0 0 62px">${petSvg(r.id, got ? petStage(petLevel(xsState.pets[r.id]).level) : 1, got ? "happy" : "sleepy", { size: 62, variant: xsState?.pets?.[r.id]?.variant })}</div>
              <div style="min-width:0">
                <strong style="font-size:13px">${esc(sp[1])}</strong>
                <div><span class="pill" style="color:${t.color};font-size:10px">${esc(t.label)} · ${esc(r.chance)}</span></div>
                <small class="muted" style="display:block"><i>${esc(r.sci)}</i></small>
                <small style="color:${got ? "#9effa8" : "#aaa"}">${got ? "In Collection ✓" : "Terrarium Pod / Egg"}</small>
              </div>
            </div>`;
        }).join("")}
      </div>
    `, (el) => {
      el.querySelector("#rh-mclose").onclick = fromMorphLab ? () => showMorphLab() : closeModal;
      el.querySelectorAll("[data-rcare]").forEach((b) => (b.onclick = () => {
        const bit = +b.dataset.rcare;
        if (!xsState || (care.mask & bit)) return;
        if (care.day !== today()) return showHabitatModal(zoneId, fromMorphLab);
        care.mask |= bit; s.mon += 12; xsState.bells = (xsState.bells || 0) + 8;
        let boosted = 0;
        for (const r of list) if (xsState.pets?.[r.id]) { xsState.pets[r.id].xp = (xsState.pets[r.id].xp || 0) + 15; xsState.pets[r.id].joy = Math.min(100, (xsState.pets[r.id].joy || 0) + 10); boosted++; }
        let msg = `Terrarium cared for! +12 mon & +8 Bells${boosted ? ` (+15 XP to ${boosted} reptiles)` : ""}`;
        if (care.mask === 7 && !care.bonus) {
          care.bonus = 1; s.mon += 35; xsState.bells = (xsState.bells || 0) + 20;
          if (xsState.active && xsState.pets?.[xsState.active]) xsState.pets[xsState.active].xp = (xsState.pets[xsState.active].xp || 0) + 25;
          msg = `✨ ${hab.name} Harmony 3/3! +47 mon, +28 Bells & +25 Active XP!`;
          addBurst(680, 396, hab.color, 50);
        }
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); toast(msg);
        showHabitatModal(zoneId, fromMorphLab);
      }));
    });
  }

  function showCodex(filterTier = "all", query = "", ownedOnly = false) {
    const xsState = xs();
    const term = query.trim().toLowerCase();
    const list = REPTILE_LIST.filter((r) => (filterTier === "all" || r.tier === filterTier)
      && (!ownedOnly || xsState?.pets?.[r.id])
      && (!term || `${species(r.id)?.[1] || ""} ${r.sci} ${HABITATS[r.zone].name}`.toLowerCase().includes(term)));
    const totalOwned = REPTILE_IDS.filter((id) => !!xsState?.pets?.[id]).length;
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap">
        <div>
          <h2 style="margin:0">📋 Sunscale Rarity Board &amp; Herpetarium Codex (${totalOwned}/${REPTILE_IDS.length})</h2>
          <small class="muted">${Object.values(REPTILE_TIERS).map((tier) => `${tier.label} ${tier.totalPct} (${tier.count})`).join(" · ")}</small>
        </div>
        <button type="button" class="btn btn-sm" id="rh-mclose">Close</button>
      </div>
      <div class="chips" style="margin-bottom:10px">
        <label>Find a reptile <input id="rh-codex-search" class="field" type="text" inputmode="search" value="${esc(query)}"></label>
        <button type="button" class="chip${ownedOnly ? " on" : ""}" id="rh-owned" aria-pressed="${ownedOnly}">Owned only</button>
        <button type="button" class="chip${filterTier === "all" ? " on" : ""}" data-tf="all">All (${REPTILE_IDS.length})</button>
        ${Object.values(REPTILE_TIERS).map((t) => `<button type="button" class="chip${filterTier === t.key ? " on" : ""}" data-tf="${t.key}" style="color:${t.color}">${esc(t.label)} · ${esc(t.totalPct)}</button>`).join("")}
      </div>
      ${!list.length ? "<p>No reptiles match these filters.</p>" : ""}
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px">
        ${list.map((r) => {
          const sp = species(r.id);
          const t = REPTILE_TIERS[r.tier];
          const got = !!xsState?.pets?.[r.id];
          return `
            <div style="display:flex;gap:8px;align-items:center;padding:8px;border-radius:10px;border:1px solid ${got ? t.color : "rgba(255,255,255,.15)"};opacity:${got ? 1 : 0.78}">
              <div style="width:58px;height:58px;flex:0 0 58px">${petSvg(r.id, got ? petStage(petLevel(xsState.pets[r.id]).level) : 1, got ? "happy" : "sleepy", { size: 58, variant: xsState?.pets?.[r.id]?.variant })}</div>
              <div style="min-width:0">
                <strong style="font-size:12.5px">${esc(sp[1])}</strong>
                <div><span class="pill" style="color:${t.color};font-size:10px">${esc(t.label)} · ${esc(r.chance)}</span></div>
                <small class="muted" style="display:block"><i>${esc(r.sci)}</i></small>
                <small style="color:${got ? "#9effa8" : "#bbb"}">${got ? "Owned ✓" : esc(HABITATS[r.zone].name)}</small>
              </div>
            </div>`;
        }).join("")}
      </div>
    `, (el) => {
      el.querySelector("#rh-mclose").onclick = closeModal;
      el.querySelector("#rh-owned").onclick = () => showCodex(filterTier, query, !ownedOnly);
      const search = el.querySelector("#rh-codex-search");
      search.oninput = (event) => {
        if (event.isComposing) return;
        const caret = search.selectionStart;
        showCodex(filterTier, search.value, ownedOnly);
        const next = el.querySelector("#rh-codex-search");
        next.focus({ preventScroll: true });
        next.setSelectionRange(caret, caret);
      };
      el.querySelectorAll("[data-tf]").forEach((btn) => {
        btn.onclick = () => showCodex(btn.dataset.tf, query, ownedOnly);
      });
    });
  }

  function showCricketModal() {
    const xsState = xs();
    const sc = xsState ? ensureSanctuary(xsState) : { plays: 0, freeDay: "" };
    const runsLeft = Math.max(0, DAILY_CRICKET_CAP - (sc.plays || 0));
    const freeLeft = sc.freeDay !== today();
    const unhurried = !!settings.world?.unhurried;
    let left = unhurried ? 28 : 20;
    let score = 0;
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <div>
          <h2 style="margin:0">🦗 Feeder Cricket Catch</h2>
          <small class="muted">${runsLeft}/${DAILY_CRICKET_CAP} rewarded runs today${freeLeft ? " · Score 12+ for 1 free Terrarium Pod!" : ""}</small>
        </div>
        <button type="button" class="btn btn-sm" id="rh-mclose">Close</button>
      </div>
      <div style="display:flex;justify-content:space-between;margin:8px 0;font-size:16px">
        <strong id="rh-ck-sc">Crickets: 0</strong>
        <strong id="rh-ck-tm">${left}s</strong>
      </div>
      <div id="rh-ck-arena" style="position:relative;height:220px;border-radius:12px;border:2px solid #9be36d;background:radial-gradient(circle at 30% 30%,#38543f,#272219);overflow:hidden;cursor:pointer">
        <button type="button" id="rh-ck-bug" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:30px;background:none;border:none;cursor:pointer;padding:8px">🦗</button>
      </div>
    `, (el) => {
      const bug = el.querySelector("#rh-ck-bug");
      const hop = () => {
        bug.style.left = `${12 + Math.random() * 76}%`;
        bug.style.top = `${16 + Math.random() * 68}%`;
      };
      bug.onclick = () => {
        score++;
        el.querySelector("#rh-ck-sc").textContent = `Crickets: ${score}`;
        ping?.("blip");
        hop();
      };
      const hopT = setInterval(hop, unhurried ? 1550 : 1000);
      const secT = setInterval(() => {
        left--;
        const tmEl = el.querySelector("#rh-ck-tm");
        if (tmEl) tmEl.textContent = `${left}s`;
        if (left <= 0) {
          clearInterval(hopT);
          clearInterval(secT);
          let bells = 0;
          let bonusMon = 0;
          let freeMsg = "";
          const rewarded = (sc.plays || 0) < DAILY_CRICKET_CAP;
          if (rewarded) {
            sc.plays = (sc.plays || 0) + 1;
            if (xsState) bells = earn(Math.min(40, 8 + score * 2), { bonus: false });
            bonusMon = Math.min(35, 10 + score);
            s.mon += bonusMon;
            save();
          }
          if (xsState && score >= 12 && sc.freeDay !== today()) {
            sc.freeDay = today();
            const r = rollReptilePod(XAdapter);
            freeMsg = r.dupe ? ` Daily Free Pod: ${r.sp[1]} (+60 XP)!` : ` Daily Free Pod hatched: ${r.sp[1]}!`;
          }
          saveXmas();
          ping?.("done");
          refreshHeader();
          rebuildRoamers();
          hud?.();
          toast(`Caught ${score} crickets! ${rewarded ? `+${bonusMon} mon${bells ? `, +${bells} Snowbells` : ""}.` : "(Daily reward cap reached.)"}${freeMsg}`);
          closeModal();
        }
      }, 1000);
      cricketCleanup = () => {
        clearInterval(hopT);
        clearInterval(secT);
      };
      el.querySelector("#rh-mclose").onclick = closeModal;
    });
  }

  function showBehaviourModal(initialTab = "showcase") {
    let tab = initialTab;
    const bhState = new Map();
    const xsState = xs();

    function renderModal() {
      const sc = xsState ? ensureSanctuary(xsState) : { leafDay: "" };
      if (tab === "hunt") {
        const gx = 16 + Math.random() * 68;
        const gy = 20 + Math.random() * 60;
        const gang = Math.round((Math.random() - 0.5) * 48);
        const leafCols = ["#5e2d1f", "#7a3e2e", "#9c5634", "#4b2419", "#b56c3b", "#6e3626"];
        const leaves = Array.from({ length: 22 }, (_, i) => {
          const lx = 8 + ((i * 23 + Math.random() * 14) % 84);
          const ly = 14 + ((i * 31 + Math.random() * 18) % 72);
          const ang = Math.round((Math.random() - 0.5) * 140);
          const sc0 = (0.85 + Math.random() * 0.45).toFixed(2);
          const col = leafCols[i % leafCols.length];
          const fringe = i % 5 === 0;
          return `<button type="button" data-decoy="${i}" aria-label="Autumn leaf" style="position:absolute;left:${lx}%;top:${ly}%;transform:translate(-50%,-50%) rotate(${ang}deg) scale(${sc0});background:none;border:none;padding:0;width:72px;height:48px;cursor:pointer;z-index:${fringe ? 3 : 1};${fringe ? "pointer-events:none;opacity:.62" : ""}"><svg viewBox="0 0 72 48" width="72" height="48"><path d="M6 26C18 8 44 6 66 24C48 42 22 44 6 26Z" fill="${col}" stroke="#341810" stroke-width="1.6"/><path d="M10 25L60 23M24 18l5 6M38 16l5 7M50 18l4 6M28 32l5 -6M42 33l5 -7" stroke="#c88a68" stroke-width="1.4" opacity=".65"/></svg></button>`;
        }).join("");
        const dailyReady = sc.leafDay !== today();

        openModal(`
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap">
            <div>
              <h2 style="margin:0">🍂 Spot the Satanic Leaf-Tailed Gecko</h2>
              <small class="muted">Find the camouflaged <i>Uroplatus phantasticus</i> hidden in dead leaves! Streak: <strong id="rh-lh-stk">${leafStreak}</strong>${dailyReady ? " · Daily bonus: +20 mon &amp; +12 Snowbells!" : " · Daily bonus claimed (practice for fun)"}</small>
            </div>
            <button type="button" class="btn btn-sm" id="rh-mclose">Close</button>
          </div>
          <div class="chips" style="margin-bottom:10px">
            <button type="button" class="chip" data-btab="showcase">🎭 All 9 Signature Behaviours</button>
            <button type="button" class="chip on" data-btab="hunt">🍂 Spot the Leaf-Tailed Gecko</button>
          </div>
          <div id="rh-lh-bed" style="position:relative;height:255px;border-radius:12px;border:2px solid #9be36d;background:radial-gradient(circle at 35% 30%,#4e2a1e,#2c160f);overflow:hidden">
            ${leaves}
            <button type="button" id="rh-lh-gecko" aria-label="Hidden Satanic Leaf-Tailed Gecko" style="position:absolute;left:${gx}%;top:${gy}%;transform:translate(-50%,-50%) rotate(${gang}deg);background:none;border:none;padding:0;width:82px;height:82px;cursor:pointer;z-index:2">${petSvg("leaftailgecko", 2, "happy", { size: 82, act: "camo" })}</button>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap">
            <p id="rh-lh-msg" class="muted" style="margin:0">Scan for tiny brow horns, dark crimson slit eyes, or a notched dead-leaf tail…</p>
            <button type="button" class="btn btn-sm" id="rh-lh-new">Shuffle Leaves</button>
          </div>
        `, (el) => {
          el.querySelector("#rh-mclose").onclick = closeModal;
          el.querySelectorAll("[data-btab]").forEach((b) => (b.onclick = () => { tab = b.dataset.btab; renderModal(); }));
          el.querySelector("#rh-lh-new").onclick = () => renderModal();
          el.querySelectorAll("[data-decoy]").forEach((lf) => {
            lf.onclick = () => {
              lf.style.transition = "transform .2s, opacity .25s";
              lf.style.opacity = "0.22";
              lf.style.pointerEvents = "none";
              el.querySelector("#rh-lh-msg").textContent = "Just a dry autumn leaf! Look closer for brow horns or a slit eye…";
              ping?.("blip");
            };
          });
          const gBtn = el.querySelector("#rh-lh-gecko");
          let spotted = false;
          gBtn.onclick = () => {
            if (spotted) return;
            spotted = true;
            leafStreak++;
            gBtn.style.zIndex = "5";
            gBtn.style.transform = "translate(-50%,-50%) scale(1.22)";
            gBtn.style.filter = "drop-shadow(0 0 12px #ffd84d)";
            gBtn.innerHTML = petSvg("leaftailgecko", 2, "happy", { size: 92, act: "signature" });
            let bonusText = "";
            if (xsState && sc.leafDay !== today()) {
              sc.leafDay = today();
              s.mon += 20;
              save();
              const bells = earn(12, { bonus: false });
              saveXmas();
              refreshHeader();
              hud?.();
              bonusText = ` +20 mon${bells ? ` & +${bells} Snowbells` : ""}!`;
            }
            const stkEl = el.querySelector("#rh-lh-stk");
            if (stkEl) stkEl.textContent = String(leafStreak);
            el.querySelector("#rh-lh-msg").innerHTML = `<strong style="color:#9effa8">Spotted! The Satanic Leaf-Tailed Gecko licks its eyeball hello!${esc(bonusText)}</strong>`;
            ping?.("done");
          };
        });
        return;
      }

      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap">
          <div>
            <h2 style="margin:0">🎭 Signature Reptile Behaviours (9 Theatres)</h2>
            <small class="muted">Includes Morphs &amp; Twins: all 6 False Water Cobras (Hood Flare), Shingleback (Blue Tongue), and Veiled Chameleon (Mood Shift)!</small>
          </div>
          <button type="button" class="btn btn-sm" id="rh-mclose">Close</button>
        </div>
        <div class="chips" style="margin-bottom:10px">
          <button type="button" class="chip on" data-btab="showcase">🎭 All 9 Signature Behaviours</button>
          <button type="button" class="chip" data-btab="hunt">🍂 Spot the Leaf-Tailed Gecko</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(250px,100%),1fr));gap:10px">
          ${BEHAVIOUR_SHOWCASE.map((id) => {
            const sp = species(id);
            const sig = SIGNATURE_BEHAVIOURS[id];
            const st = bhState.get(id) || { act: "signature", mood: "happy" };
            const isCham = id === "pantherchameleon" || id === "veiledchameleon";
            return `
              <div style="padding:10px;border-radius:12px;border:1px solid rgba(155,227,109,.45);background:rgba(255,255,255,.04);display:flex;flex-direction:column;gap:8px">
                <div style="display:flex;gap:10px;align-items:center">
                  <div data-bhart="${id}" style="width:92px;height:92px;flex:0 0 92px;background:rgba(0,0,0,.22);border-radius:10px">${petSvg(id, 2, st.mood, { size: 92, act: st.act })}</div>
                  <div style="min-width:0">
                    <strong>${esc(sp[1])}</strong>
                    <div><span class="pill" style="color:#ffd84d;font-size:10px">🎭 ${esc(sig.tag)}</span></div>
                    <small class="muted" style="display:block;margin-top:4px">${esc(sig.desc)}</small>
                  </div>
                </div>
                ${isCham ? `<div class="chips">${[["happy", "Calm"], ["love", "Fired-Up"], ["sleepy", "Sleepy"], ["sad", "Stressed"], ["shift", "Shift"]].map(([mk, ml]) => `<button type="button" class="chip" data-bhcham="${id}:${mk}">${ml}</button>`).join("")}</div>` : `<button type="button" class="btn btn-sm btn-accent" data-bhtog="${id}">${esc(sig.btn)}</button>`}
              </div>`;
          }).join("")}
        </div>
      `, (el) => {
        el.querySelector("#rh-mclose").onclick = closeModal;
        el.querySelectorAll("[data-btab]").forEach((b) => (b.onclick = () => { tab = b.dataset.btab; renderModal(); }));
        el.querySelectorAll("[data-bhtog]").forEach((btn) => {
          btn.onclick = () => {
            const id = btn.dataset.bhtog;
            const prev = bhState.get(id) || { act: "signature", mood: "happy" };
            const nextAct = id === "leaftailgecko" ? (prev.act === "camo" ? "signature" : "camo") : (prev.act === "signature" ? "" : "signature");
            const next = { ...prev, act: nextAct };
            bhState.set(id, next);
            const art = el.querySelector(`[data-bhart="${id}"]`);
            if (art) art.innerHTML = petSvg(id, 2, next.mood, { size: 92, act: next.act });
            btn.textContent = id === "leaftailgecko" ? (nextAct === "camo" ? "Reveal Eye-Lick!" : "Blend into Leaves!") : (nextAct ? "Calm / Reset" : SIGNATURE_BEHAVIOURS[id].btn);
            ping?.("blip");
          };
        });
        el.querySelectorAll("[data-bhcham]").forEach((btn) => {
          btn.onclick = () => {
            const [id, mk] = btn.dataset.bhcham.split(":");
            const next = mk === "shift" ? { act: "signature", mood: "happy" } : { act: "", mood: mk };
            bhState.set(id, next);
            const art = el.querySelector(`[data-bhart="${id}"]`);
            if (art) art.innerHTML = petSvg(id, 2, next.mood, { size: 92, act: next.act });
            ping?.("blip");
          };
        });
      });
    }

    renderModal();
  }

  function triggerRoamerBehaviour(rm, source = "interact") {
    const sig = SIGNATURE_BEHAVIOURS[rm.id];
    const sp = species(rm.id);
    if (!sig) return false;
    if (rm.id === "hognose") {
      if (rm.act === "signature" && source === "interact") {
        rm.act = "";
        rm.bubble = "🐍 ...wait";
        setTimeout(() => {
          if (!alive) return;
          rm.act = "signature";
          rm.actTimer = 4.6;
          rm.bubble = "💀 *playing dead!*";
        }, 220);
        toast("Western Hognose dramatically flips right back upside-down with its tongue out!");
      } else {
        rm.act = "signature";
        rm.actTimer = 4.6;
        rm.pause = 4.6;
        rm.bubble = "💀 *playing dead!*";
        rm.cool = 8;
        if (source === "interact") toast("Western Hognose plays dead, belly up & forked tongue out!");
      }
      return true;
    }
    if (rm.id.startsWith("fwc_")) {
      rm.act = "signature";
      rm.actTimer = 3.4;
      rm.pause = 2.2;
      rm.bubble = "🐍 *hood flare!*";
      rm.cool = 7;
      if (source === "interact") toast(`${sp[1]} flattens a wide cobra hood!`);
      return true;
    }
    if (rm.id === "frilledlizard") {
      rm.act = "signature";
      rm.actTimer = 3.2;
      rm.pause = 0;
      const dx = rm.x - px || 1;
      const dy = rm.y - py || 1;
      const m = Math.hypot(dx, dy);
      rm.vx = (dx / m) * 92;
      rm.vy = (dy / m) * 92;
      rm.facing = rm.vx < 0 ? -1 : 1;
      rm.bubble = "🦎 *frill sprint!*";
      rm.cool = 7;
      if (source === "interact") toast("Frilled Lizard pops its sunburst collar and sprints upright on two legs!");
      return true;
    }
    if (rm.id === "armadillolizard") {
      rm.act = "signature";
      rm.actTimer = 3.8;
      rm.pause = 0;
      rm.vx = (rm.facing || 1) * 78;
      rm.vy = 22;
      rm.bubble = "🛡️ *tail-bite roll!*";
      rm.cool = 7;
      if (source === "interact") toast("Armadillo Girdled Lizard bites its own spiny tail and rolls in a ring!");
      return true;
    }
    if (rm.id === "bluetongueskink" || rm.id === "shingleback") {
      rm.act = "signature";
      rm.actTimer = 3.2;
      rm.bubble = "💙 *blue tongue!*";
      rm.cool = 5;
      toast(`${sp[1]} flashes its vibrant UV-cobalt blue tongue!`);
      return true;
    }
    if (rm.id === "pantherchameleon" || rm.id === "veiledchameleon") {
      const cycle = ["happy", "love", "sleepy", "sad"];
      if (rm.act === "signature") {
        rm.act = "";
        rm.mood = "happy";
      } else {
        const idx = cycle.indexOf(rm.mood) + 1;
        if (idx < cycle.length) {
          rm.mood = cycle[idx];
        } else {
          rm.act = "signature";
          rm.mood = "happy";
        }
      }
      rm.actTimer = 4.2;
      const labels = { happy: "🎨 Calm!", love: "💘 Fired-Up!", sleepy: "😴 Pastel!", sad: "⛈️ Stressed!" };
      rm.bubble = rm.act === "signature" ? "🌈 *colour shift!*" : labels[rm.mood];
      toast(`${sp[1]} shifts pigment: ${rm.bubble}`);
      return true;
    }
    rm.act = "signature";
    rm.actTimer = 3.2;
    rm.bubble = `✨ *${sig.tag}!*`;
    return true;
  }

  const leave = () => {
    if (!alive) return;
    alive = false;
    stopExpeditionTimer();
    cricketCleanup?.();
    cancelAnimationFrame(raf);
    window.removeEventListener("keydown", onKey, true);
    window.removeEventListener("keyup", onUp, true);
    window.removeEventListener("blur", onBlur);
    box.remove();
    onLeave?.();
  };

  box.querySelector("#rh-out").onclick = leave;
  box.querySelector("#rh-codex-btn").onclick = () => showCodex();
  function playToyBox() {
    const x = xs();
    if (!x) return toast("Conservatory is still warming up.");
    const sc = ensureSanctuary(x);
    const toys = ["🦗", "🍓", "🪨", "🌿"];
    const toy = toys[Math.floor(Math.random() * toys.length)];
    addBurst(px, py - 12, "#9be36d", 26);
    roamers.forEach((b, i) => {
      b.to = { x: Math.max(230, Math.min(530, px + Math.cos(i * 0.9) * 46)), y: Math.max(140, Math.min(390, py + Math.sin(i * 0.9) * 28)) };
      b.wait = 0; b.bubble = `${toy} mlem!`; b.actTimer = 2.5;
      hearts.push({ x: b.x, y: b.y - 20, vy: -30, life: 1 });
    });
    ping?.("done");
    if (sc.toyDay === today()) return toast(`Dropped a ${toy}! The reptiles investigate. (Daily bonus claimed.)`);
    sc.toyDay = today();
    s.mon += 20; x.bells = (x.bells || 0) + 12;
    if (x.active && x.pets?.[x.active]) x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 15;
    save(); saveXmas(); refreshHeader(); hud?.();
    toast(`Conservatory Playtime with ${toy}! +20 mon, +12 Snowbells & +15 Active Pet XP!`);
  }

  function showMastery() {
    const x = xs();
    if (!x) return toast("Conservatory is still warming up.");
    const sc = ensureSanctuary(x);
    sc.mastery ||= {};
    const have = REPTILE_IDS.filter((id) => !!x.pets?.[id]).length, total = REPTILE_IDS.length, pct = Math.round((have / Math.max(1, total)) * 100);
    const tiers = [
      { id: "m25", pct: 25, label: "🥉 Bronze Keeper (25%)", mon: 80, bells: 30 },
      { id: "m50", pct: 50, label: "🥈 Silver Herpetologist (50%)", mon: 160, bells: 55 },
      { id: "m75", pct: 75, label: "🥇 Gold Conservatory Curator (75%)", mon: 280, bells: 95 },
      { id: "m100", pct: 100, label: "👑 Sunscale Grandmaster (100%)", mon: 600, bells: 220 },
    ];
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <div><h2 style="margin:0">🏆 Sunscale Conservatory Mastery</h2><small class="muted">${have}/${total} reptiles (${pct}%)</small></div>
        <button type="button" class="btn btn-sm" id="rh-mclose">Close</button>
      </div>
      <div style="height:12px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;margin-bottom:14px"><div style="height:100%;width:${pct}%;background:#9be36d;border-radius:99px"></div></div>
      <div style="display:grid;gap:8px">${tiers.map((m) => {
        const got = !!sc.mastery[m.id], can = pct >= m.pct && !got;
        return `<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16)">
          <div><strong>${m.label}</strong><div class="muted" style="font-size:12px">+${m.mon} mon &amp; +${m.bells} Snowbells</div></div>
          <button type="button" class="btn btn-sm${can ? " btn-accent" : ""}" data-rm="${m.id}" ${can ? "" : "disabled"}>${got ? "Claimed ✓" : pct >= m.pct ? "Claim!" : `${pct}/${m.pct}%`}</button>
        </div>`;
      }).join("")}</div>`, (el) => {
      el.querySelector("#rh-mclose").onclick = closeModal;
      el.querySelectorAll("[data-rm]").forEach((b) => (b.onclick = () => {
        const m = tiers.find((q) => q.id === b.dataset.rm);
        if (!m || sc.mastery[m.id] || pct < m.pct) return;
        sc.mastery[m.id] = 1; s.mon += m.mon; x.bells = (x.bells || 0) + m.bells;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        toast(`${m.label} claimed! +${m.mon} mon & +${m.bells} Snowbells!`);
        showMastery();
      }));
    });
  }

  function showDailyQuest() {
    const x = xs();
    if (!x) return toast("Loading reptile data...");
    const sc = ensureSanctuary(x);
    const done1 = (sc.adopts || 0) >= 1;
    const done2 = (sc.plays || 0) >= 1 || sc.leafDay === today();
    const done3 = sc.toyDay === today();
    const ready = done1 && done2 && done3;
    const claimed = sc.questDay === today();
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <h3 style="margin:0;font-size:18px;color:#9be36d">📋 Sunscale Daily Quest</h3>
        <button type="button" class="btn btn-sm" id="rh-qclose">Close</button>
      </div>
      <p class="muted" style="font-size:13px;margin:0 0 12px">Complete all 3 tasks in Sunscale Reptile House today for +65 mon &amp; +30 Snowbells!</p>
      <div style="display:grid;gap:8px;margin-bottom:14px">
        ${[
          [done1, "Hatch at least 1 Terrarium Pod today"],
          [done2, "Play Cricket Catch or Spot the Leaf-Tailed Gecko"],
          [done3, "Drop a Toy from the Toy Box"],
        ].map(([ok, txt]) => `<div style="padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid ${ok ? "rgba(155,227,109,.5)" : "rgba(255,255,255,.15)"}">${ok ? "✅" : "⬜"} ${txt}</div>`).join("")}
      </div>
      <button type="button" class="btn${ready && !claimed ? " btn-accent" : ""}" id="rh-qclaim" ${ready && !claimed ? "" : "disabled"}>${claimed ? "Claimed Today ✓" : ready ? "Claim +65 mon & +30 Snowbells!" : "Complete all 3 tasks"}</button>`, (el) => {
      el.querySelector("#rh-qclose").onclick = closeModal;
      el.querySelector("#rh-qclaim").onclick = () => {
        if (!ready || claimed) return;
        sc.questDay = today(); s.mon += 65; x.bells = (x.bells || 0) + 30;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        toast("Sunscale Daily Quest complete! +65 mon & +30 Snowbells!");
        showDailyQuest();
      };
    });
  }

  function showBonds() {
    const x = xs();
    if (!x) return toast("Loading reptile data...");
    const sc = ensureSanctuary(x);
    sc.bondClaim ||= {};
    const list = REPTILE_IDS.filter((id) => !!x.pets?.[id]).map((id) => ({ id, p: x.pets[id], sp: species(id) })).filter((r) => r.p && r.sp);
    const totalStars = list.reduce((sum, r) => sum + (r.p.stars || 1), 0);
    const MILESTONES = [
      { id: "b10", need: 10, label: "⭐ 10 Sunscale Stars", mon: 100, bells: 35 },
      { id: "b25", need: 25, label: "🌟 25 Sunscale Stars", mon: 250, bells: 90 },
      { id: "b50", need: 50, label: "👑 50 Sunscale Stars", mon: 500, bells: 180 },
    ];
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <h3 style="margin:0;font-size:18px;color:#9be36d">⭐ Sunscale Star Bonds (${totalStars} ★)</h3>
        <button type="button" class="btn btn-sm" id="rh-bclose">Close</button>
      </div>
      <p class="muted" style="font-size:13px;margin:0 0 10px">Train reptiles up to ★5 to evolve their look &amp; unlock Star Milestones!</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
        ${MILESTONES.map((m) => {
          const got = !!sc.bondClaim[m.id], can = totalStars >= m.need && !got;
          return `<button type="button" class="btn btn-sm${can ? " btn-accent" : ""}" data-rbclaim="${m.id}" ${can ? "" : "disabled"}>${m.label}: ${got ? "Claimed ✓" : totalStars >= m.need ? `Claim +${m.mon}m/+${m.bells}B!` : `${totalStars}/${m.need}`}</button>`;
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
            <button type="button" class="btn btn-sm${!max && (s.mon || 0) >= 40 ? " btn-accent" : ""}" data-rtrain="${r.id}" ${max || (s.mon || 0) < 40 ? "disabled" : ""}>${max ? "Max ★5 ✓" : "Train ★+1 · 40 mon"}</button>
          </div>`;
        }).join("")}
      </div>` : `<p class="muted">Hatch some reptiles first to build Star Bonds!</p>`}`, (el) => {
      el.querySelector("#rh-bclose").onclick = closeModal;
      el.querySelectorAll("[data-rbclaim]").forEach((b) => (b.onclick = () => {
        const m = MILESTONES.find((q) => q.id === b.dataset.rbclaim);
        if (!m || sc.bondClaim[m.id] || totalStars < m.need) return;
        sc.bondClaim[m.id] = 1; s.mon += m.mon; x.bells = (x.bells || 0) + m.bells;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        toast(`${m.label} claimed! +${m.mon} mon & +${m.bells} Snowbells!`);
        showBonds();
      }));
      el.querySelectorAll("[data-rtrain]").forEach((b) => (b.onclick = () => {
        const p = x.pets?.[b.dataset.rtrain], sp = species(b.dataset.rtrain);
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
    if (!x) return toast("Loading reptile data...");
    const sc = ensureSanctuary(x);
    if (sc.quizDay === today()) {
      return openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#9be36d">📖 Sunscale Trivia Quiz</h3><button type="button" class="btn btn-sm" id="rh-qzclose">Close</button></div><p style="margin:8px 0">Already completed today's reptile quiz! Come back tomorrow.</p>`, (el) => { el.querySelector("#rh-qzclose").onclick = closeModal; });
    }
    if (qi >= 3) {
      sc.quizDay = today();
      const win = score >= 2, monR = win ? 35 : 12, bellR = win ? 18 : 6;
      s.mon += monR; x.bells = (x.bells || 0) + bellR;
      if (win && x.active && x.pets?.[x.active]) x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 25;
      save(); saveXmas(); refreshHeader(); hud?.(); ping?.(win ? "done" : "choice");
      return openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#9be36d">📖 Quiz Complete: ${score}/3</h3><button type="button" class="btn btn-sm" id="rh-qzclose">Close</button></div><p style="margin:8px 0">Earned <strong>+${monR} mon</strong> &amp; <strong>+${bellR} Snowbells</strong>${win ? " +25 Active Pet XP!" : ""}!</p>`, (el) => { el.querySelector("#rh-qzclose").onclick = closeModal; });
    }
    const seed = [...`${today()}:reptilehouse:${qi}`].reduce((acc, c) => (acc * 31 + c.charCodeAt(0)) >>> 0, 19);
    const target = REPTILE_LIST[seed % REPTILE_LIST.length], sp = species(target.id), hab = HABITATS[target.zone] || HABITATS.mesa;
    const others = REPTILE_LIST.filter((r) => r.id !== target.id);
    const decoys = [others[(seed + 3) % others.length], others[(seed + 7) % others.length], others[(seed + 13) % others.length]];
    const prompt = qi % 2 === 0
      ? `Which reptile has the scientific name <i>${esc(target.sci)}</i>?`
      : `Which reptile lives in the <strong>${esc(hab.name)}</strong> (${esc(target.habit)})?`;
    const opts = [target, ...decoys].map((r, i) => ({ r, ok: i === 0, k: (seed + i * 17) % 97 })).sort((a1, b1) => a1.k - b1.k);
    openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#9be36d">📖 Sunscale Quiz (${qi + 1}/3) · Score ${score}/${qi}</h3><button type="button" class="btn btn-sm" id="rh-qzclose">Close</button></div>
      <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin:10px 0">
        <div style="width:96px;height:96px;border-radius:14px;background:rgba(255,255,255,.06);display:grid;place-items:center">${petSvg(target.id, 1, "happy", { size: 84 })}</div>
        <p style="flex:1;min-width:200px;font-size:15px;margin:0">${prompt}</p>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-top:10px">
        ${opts.map((o, idx) => `<button type="button" class="btn" data-rqopt="${idx}">${esc(species(o.r.id)?.[1] || o.r.id)}</button>`).join("")}
      </div>`, (el) => {
      el.querySelector("#rh-qzclose").onclick = closeModal;
      el.querySelectorAll("[data-rqopt]").forEach((b) => (b.onclick = () => {
        const ok = opts[+b.dataset.rqopt]?.ok;
        ping?.(ok ? "done" : "blip"); toast(ok ? `✓ Correct! ${sp[1]}!` : `✗ It was ${sp[1]}!`);
        showQuiz(qi + 1, score + (ok ? 1 : 0));
      }));
    });
  }

  function showSupply() {
    const x = xs();
    if (!x) return toast("Loading reptile data...");
    const sc = ensureSanctuary(x);
    const ap = x.active && x.pets?.[x.active] ? x.pets[x.active] : null;
    const apName = ap ? (ap.name || species(x.active)?.[1] || "Active Pet") : "No Active Pet";
    const sampleGot = sc.sampleDay === today();
    openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#9be36d">🪄 Sunscale Supply &amp; Exchange</h3><button type="button" class="btn btn-sm" id="rh-sclose">Close</button></div>
      <p class="muted" style="font-size:13px;margin:0 0 10px">Active Companion: ${esc(apName)}</p>
      <div style="display:grid;gap:8px">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16)">
          <div><strong>🎁 Daily Sunscale Sample</strong><div class="muted" style="font-size:12px">Free 1×/day: +10 mon, +8 Snowbells &amp; +15 Active Pet XP</div></div>
          <button type="button" class="btn btn-sm${sampleGot ? "" : " btn-accent"}" data-rex="sample" ${sampleGot ? "disabled" : ""}>${sampleGot ? "Claimed ✓" : "Claim Free"}</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16)">
          <div><strong>🍎 Golden Treat Apple</strong><div class="muted" style="font-size:12px">+35 XP &amp; 100% Joy for ${esc(apName)}</div></div>
          <button type="button" class="btn btn-sm" data-rex="apple" ${!ap || (s.mon || 0) < 15 ? "disabled" : ""}>15 mon</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16)">
          <div><strong>✨ Starlight XP Elixir</strong><div class="muted" style="font-size:12px">+120 XP &amp; 100% Joy for ${esc(apName)}</div></div>
          <button type="button" class="btn btn-sm" data-rex="elixir" ${!ap || (s.mon || 0) < 45 ? "disabled" : ""}>45 mon</button>
        </div>
      </div>`, (el) => {
      el.querySelector("#rh-sclose").onclick = closeModal;
      el.querySelectorAll("[data-rex]").forEach((b) => (b.onclick = () => {
        const k = b.dataset.rex;
        if (k === "sample" && sc.sampleDay !== today()) {
          sc.sampleDay = today(); s.mon += 10; x.bells = (x.bells || 0) + 8;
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
    if (!x) return toast("Loading reptile data...");
    const sc = ensureSanctuary(x);
    if (sc.talentDay === today()) {
      return openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#9be36d">🎪 Sunscale Showcase</h3><button type="button" class="btn btn-sm" id="rh-tclose">Close</button></div><p style="margin:8px 0">Your reptiles already performed today! Come back tomorrow.</p>`, (el) => { el.querySelector("#rh-tclose").onclick = closeModal; });
    }
    const list = REPTILE_IDS.filter((id) => !!x.pets?.[id]).map((id) => ({ id, p: x.pets[id], sp: species(id) })).filter((r) => r.p && r.sp);
    openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#9be36d">🎪 Sunscale Showcase</h3><button type="button" class="btn btn-sm" id="rh-tclose">Close</button></div>
      <p class="muted" style="font-size:13px;margin:0 0 10px">Pick a reptile to perform for mon &amp; Snowbells!</p>
      ${list.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px">
        ${list.map((r) => `<div style="padding:8px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);text-align:center">
          <div>${petSvg(r.id, Math.min(3, r.p.stars || 1), "love", { size: 58 })}</div>
          <strong style="font-size:12.5px;display:block">${esc(r.p.name || r.sp[1])}</strong>
          <small class="muted" style="display:block;margin-bottom:6px">★${r.p.stars || 1} · XP ${r.p.xp || 0}</small>
          <button type="button" class="btn btn-sm btn-accent" data-rperf="${r.id}">Perform!</button>
        </div>`).join("")}
      </div>` : `<p class="muted">Hatch a reptile first to enter the Showcase!</p>`}`, (el) => {
      el.querySelector("#rh-tclose").onclick = closeModal;
      el.querySelectorAll("[data-rperf]").forEach((b) => (b.onclick = () => {
        const id = b.dataset.rperf, p = x.pets?.[id], sp = species(id);
        if (!p || !sp || sc.talentDay === today()) return;
        sc.talentDay = today();
        const score = Math.min(100, 45 + (p.stars || 1) * 8 + Math.min(20, Math.floor((p.xp || 0) / 25)) + Math.floor(Math.random() * 20));
        const tier = score >= 82 ? ["🥇 Gold Scale", 60, 25] : score >= 65 ? ["🥈 Silver Scale", 35, 14] : ["🥉 Bronze Scale", 20, 8];
        s.mon += tier[1]; x.bells = (x.bells || 0) + tier[2]; p.xp = (p.xp || 0) + 30; p.joy = 100;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(680, 396, "#9be36d", 60);
        openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#9be36d">🎪 ${tier[0]}!</h3><button type="button" class="btn btn-sm" id="rh-tclose">Close</button></div><p style="text-align:center;font-weight:700;color:#8cff98">${esc(p.name || sp[1])} scored ${score}/100! +${tier[1]} mon, +${tier[2]} Snowbells &amp; +30 XP!</p>`, (el2) => { el2.querySelector("#rh-tclose").onclick = closeModal; });
      }));
    });
  }

  function showPlaydate() {
    const x = xs();
    if (!x) return toast("Loading reptile data...");
    const sc = ensureSanctuary(x);
    if (sc.playdateDay === today()) {
      return openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#9be36d">🎀 Sunscale Playdate</h3><button type="button" class="btn btn-sm" id="rh-pclose">Close</button></div><p style="margin:8px 0">Your reptiles already had their playdate today! Come back tomorrow.</p>`, (el) => { el.querySelector("#rh-pclose").onclick = closeModal; });
    }
    const apId = x.active && x.pets?.[x.active] ? x.active : null;
    const apName = apId ? (x.pets[apId].name || species(apId)?.[1] || "Active Pet") : "No Active Pet";
    const list = REPTILE_IDS.filter((id) => !!x.pets?.[id]).map((id) => ({ id, p: x.pets[id], sp: species(id) })).filter((r) => r.p && r.sp);
    const pool = list.length ? list : AMBASSADORS.map((id) => ({ id, p: null, sp: species(id) })).filter((r) => r.sp);
    openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#9be36d">🎀 Sunscale Playdate</h3><button type="button" class="btn btn-sm" id="rh-pclose">Close</button></div>
      <p class="muted" style="font-size:13px;margin:0 0 10px">Pair ${esc(apName)} with a reptile! (+20 mon, +12 Bells &amp; +25 XP)</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px">
        ${pool.slice(0, 24).map((r) => `<div style="padding:8px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);text-align:center">
          <div>${petSvg(r.id, 1, "love", { size: 58 })}</div>
          <strong style="font-size:12.5px;display:block">${esc(r.p?.name || r.sp[1])}</strong>
          <button type="button" class="btn btn-sm btn-accent" data-rpd="${r.id}" style="margin-top:6px">Playdate!</button>
        </div>`).join("")}
      </div>`, (el) => {
      el.querySelector("#rh-pclose").onclick = closeModal;
      el.querySelectorAll("[data-rpd]").forEach((b) => (b.onclick = () => {
        const pid = b.dataset.rpd, sp = species(pid);
        if (!sp || sc.playdateDay === today()) return;
        sc.playdateDay = today(); s.mon += 20; x.bells = (x.bells || 0) + 12;
        if (apId && x.pets?.[apId]) { x.pets[apId].xp = (x.pets[apId].xp || 0) + 25; x.pets[apId].joy = 100; }
        if (x.pets?.[pid]) { x.pets[pid].xp = (x.pets[pid].xp || 0) + 25; x.pets[pid].joy = 100; }
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(680, 396, "#ff8fc0", 55);
        openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#9be36d">🎀 Best Playdate Ever!</h3><button type="button" class="btn btn-sm" id="rh-pclose">Close</button></div><p style="text-align:center;font-weight:700;color:#8cff98">${esc(apName)} &amp; ${esc(sp[1])} are best friends! +20 mon, +12 Snowbells &amp; +25 XP!</p>`, (el2) => { el2.querySelector("#rh-pclose").onclick = closeModal; });
      }));
    });
  }

  function showWheel(lastMsg = "") {
    const x = xs();
    if (!x) return toast("Loading reptile data...");
    const sc = ensureSanctuary(x);
    const free = sc.wheelDay !== today();
    const canPaid = (s.mon || 0) >= 25;
    openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#9be36d">🎡 Sunscale Lucky Wheel</h3><button type="button" class="btn btn-sm" id="rh-wclose">Close</button></div>
      <p class="muted" style="font-size:13px;margin:0 0 10px">1 Free Spin daily, or spin again for 25 mon!</p>
      ${lastMsg ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(255,216,77,.14);border:1px solid #ffd84d;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:12px">
        <div style="padding:8px;border-radius:8px;background:rgba(255,255,255,.06);text-align:center">🪙 +25 mon</div>
        <div style="padding:8px;border-radius:8px;background:rgba(255,255,255,.06);text-align:center">🔔 +18 Snowbells</div>
        <div style="padding:8px;border-radius:8px;background:rgba(255,255,255,.06);text-align:center">✨ +45 Active XP</div>
        <div style="padding:8px;border-radius:8px;background:rgba(255,255,255,.06);text-align:center">🥚 Free Terrarium Pod!</div>
      </div>
      <div style="text-align:center">
        <button type="button" class="btn btn-accent" id="rh-spin" ${free || canPaid ? "" : "disabled"}>${free ? "🎡 Free Daily Spin!" : "🎡 Spin Again · 25 mon"}</button>
      </div>`, (el) => {
      el.querySelector("#rh-wclose").onclick = closeModal;
      el.querySelector("#rh-spin").onclick = () => {
        if (!free && (s.mon || 0) < 25) return;
        if (free) sc.wheelDay = today();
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
          const res = rollReptilePod(XAdapter);
          msg = `🥚 Jackpot! ${res.sp[1]} (${res.dupe ? "+60 XP!" : "New reptile!"})`;
          addBurst(680, 396, "#9be36d", 65);
        }
        save(); saveXmas(); refreshHeader(); rebuildRoamers(); hud?.(); ping?.("done");
        showWheel(msg);
      };
    });
  }

  function showBasking(lastMsg = "") {
    const x = xs();
    if (!x) return toast("Loading reptile data...");
    const sc = ensureSanctuary(x);
    if (sc.baskDay !== today()) { sc.baskDay = today(); sc.basksToday = 0; }
    const left = Math.max(0, 3 - (sc.basksToday || 0));
    const list = REPTILE_IDS.filter((id) => !!x.pets?.[id]).map((id) => ({ id, p: x.pets[id], sp: species(id) })).filter((r) => r.p && r.sp);
    const pool = list.length ? list : AMBASSADORS.map((id) => ({ id, p: null, sp: species(id) })).filter((r) => r.sp);
    openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#ffd84d">☀️ UV-B Basking Solarium</h3><button type="button" class="btn btn-sm" id="rh-bclose">Close</button></div>
      <p class="muted" style="font-size:13px;margin:0 0 10px">Warm a reptile under the full-spectrum sunlamp! (${left}/3 sessions left today · +15 mon, +10 Bells &amp; +30 XP · Total Basks: ${sc.basksTotal || 0})</p>
      ${lastMsg ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(255,216,77,.14);border:1px solid #ffd84d;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(155px,1fr));gap:8px">
        ${pool.slice(0, 24).map((r) => `<div style="padding:8px;border-radius:10px;border:1px solid rgba(255,216,77,.25);background:rgba(255,216,77,.07);text-align:center">
          <div>${petSvg(r.id, 1, "happy", { size: 58 })}</div>
          <strong style="font-size:12.5px;display:block">${esc(r.p?.name || r.sp[1])}</strong>
          <button type="button" class="btn btn-sm btn-accent" data-bask="${r.id}" style="margin-top:6px" ${left ? "" : "disabled"}>☀️ Bask</button>
        </div>`).join("")}
      </div>`, (el) => {
      el.querySelector("#rh-bclose").onclick = closeModal;
      el.querySelectorAll("[data-bask]").forEach((b) => (b.onclick = () => {
        if ((sc.basksToday || 0) >= 3) return;
        const pid = b.dataset.bask, sp = species(pid);
        if (!sp) return;
        sc.basksToday = (sc.basksToday || 0) + 1;
        sc.basksTotal = (sc.basksTotal || 0) + 1;
        s.mon += 15; x.bells = (x.bells || 0) + 10;
        if (x.pets?.[pid]) { x.pets[pid].xp = (x.pets[pid].xp || 0) + 30; x.pets[pid].joy = 100; }
        else if (x.active && x.pets?.[x.active]) { x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 30; }
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(355, 272, "#ffd84d", 48);
        showBasking(`☀️ ${esc(sp[1])} soaked up golden UV-B warmth! +15 mon, +10 Snowbells & +30 XP!`);
      }));
    });
  }

  function showExpedition(lastMsg = "", preferredId = "") {
    const x = xs();
    if (!x) return toast("Loading reptile data...");
    const sc = ensureSanctuary(x);
    const TIERS = {
      mesa:     { zone: "mesa", label: "🏜️ Mesa Trek", sec: 15, mon: 14, bells: 8, xp: 15, fossil: 0 },
      canopy:   { zone: "canopy", label: "🌿 Canopy Survey", sec: 45, mon: 32, bells: 18, xp: 35, fossil: 0 },
      mangrove: { zone: "lagoon", label: "🐊 Mangrove Deep Dive", sec: 90, mon: 65, bells: 35, xp: 75, fossil: 1 },
      outback:  { zone: "outback", label: "🦎 Outback Ridge Survey", sec: 150, mon: 95, bells: 52, xp: 110, fossil: 2 },
    };
    const list = REPTILE_IDS.filter((id) => !!x.pets?.[id]).map((id) => ({ id, p: x.pets[id], sp: species(id) })).filter((r) => r.p && r.sp);
    const choices = list.length ? list : AMBASSADORS.map((id) => ({ id, p: null, sp: species(id) })).filter((r) => r.sp);
    const selectedId = [preferredId, x.active].find((id) => choices.some((choice) => choice.id === id)) || choices[0]?.id;
    if (sc.exp && !Object.hasOwn(TIERS, sc.exp.tier)) {
      sc.exp = null;
      saveXmas();
    }
    if (sc.exp) {
      const job = sc.exp;
      if (!Number.isFinite(job.endAt)) {
        job.endAt = Date.now();
        saveXmas();
      }
      const t = TIERS[job.tier], sp = species(job.pid);
      const leftMs = Math.max(0, sc.exp.endAt - Date.now());
      const pct = expeditionPercent(t.sec, leftMs);
      const ready = leftMs <= 0;
      const explorerPet = x.pets?.[job.pid];
      const explorerStage = explorerPet ? petStage(petLevel(explorerPet).level) : 2;
      const recipient = expeditionCompanion(x, job.pid);
      const recipientName = (pet) => esc(pet.name || species(pet.sp)?.[1] || "your companion");
      const xpPreview = recipient ? `, +${t.xp} XP for ${recipientName(recipient)}` : "";
      const surveyNote = canEarnMorphSurveyNote(x, t.zone, job.pid);
      openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#9be36d">🧭 Herp Expedition · ${t.label}</h3><button type="button" class="btn btn-sm" id="rh-eclose">Close</button></div>
        <div style="text-align:center;padding:10px 0">
          <div>${sp ? petSvg(job.pid, explorerStage, ready ? "love" : "happy", { size: 96, variant: explorerPet?.variant }) : ""}</div>
          <strong style="font-size:15px;display:block;margin:6px 0">${esc(explorerPet?.name || sp?.[1] || "Explorer")}</strong>
          <div style="max-width:340px;margin:8px auto;height:12px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden">
            <div id="rh-exp-bar" style="height:100%;width:${pct}%;background:linear-gradient(90deg,#9be36d,#ffd84d);transition:width .3s"></div>
          </div>
          <div id="rh-exp-eta" class="muted" style="font-size:13px;margin-bottom:12px">${ready ? "Expedition complete! Ready to claim." : `${Math.ceil(leftMs / 1000)}s remaining…`}</div>
          ${surveyNote ? "<p>Research bonus · +1 habitat field note on claim</p>" : ""}
          ${ready
            ? `<button type="button" class="btn btn-accent" id="rh-exp-claim">🎁 Claim (+${t.mon} mon, +${t.bells} Bells${xpPreview}${t.fossil ? `, +${t.fossil} Amber Fossil${t.fossil > 1 ? "s" : ""}` : ""})</button>`
            : `<button type="button" class="btn btn-sm" id="rh-exp-rush" ${(s.mon || 0) >= 10 ? "" : "disabled"}>⚡ Rush Finish · 10 mon</button>`}
        </div>`, (el) => {
        el.querySelector("#rh-eclose").onclick = closeModal;
        const claimBtn = el.querySelector("#rh-exp-claim"), rushBtn = el.querySelector("#rh-exp-rush");
        if (claimBtn) claimBtn.onclick = () => {
          if (sc.exp !== job || job.endAt > Date.now()) return;
          s.mon += t.mon; x.bells = (x.bells || 0) + t.bells;
          if (t.fossil) sc.fossils = (sc.fossils || 0) + t.fossil;
          const awardedPet = awardCompanionXp(x, job.pid, t.xp);
          const foundNote = recordMorphSurvey(x, t.zone, job.pid);
          sc.exp = null; save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(1005, 272, "#9be36d", 55);
          showExpedition(`🎁 Expedition complete! +${t.mon} mon, +${t.bells} Snowbells${awardedPet ? `, +${t.xp} XP for ${recipientName(awardedPet)}` : ""}${t.fossil ? `, +${t.fossil} Amber Fossil${t.fossil > 1 ? "s" : ""}!` : "!"}${foundNote ? ` +1 field note for ${esc(HABITATS[t.zone].name)}.` : ""}`);
        };
        if (rushBtn) rushBtn.onclick = () => {
          if ((s.mon || 0) < 10 || sc.exp !== job) return;
          if (job.endAt <= Date.now()) return showExpedition();
          s.mon -= 10; job.endAt = Date.now();
          save(); saveXmas(); refreshHeader(); hud?.(); showExpedition();
        };
        if (!ready) {
          expTimer = setInterval(() => {
            if (!alive || modalEl.hidden || !el.querySelector("#rh-exp-bar") || sc.exp !== job) return stopExpeditionTimer();
            const rem = Math.max(0, sc.exp.endAt - Date.now());
            const bar = el.querySelector("#rh-exp-bar"), eta = el.querySelector("#rh-exp-eta");
            if (bar) bar.style.width = `${expeditionPercent(t.sec, rem)}%`;
            if (eta) eta.textContent = rem <= 0 ? "Expedition complete! Ready to claim." : `${Math.ceil(rem / 1000)}s remaining…`;
            if (rem <= 0) showExpedition();
          }, 500);
        }
      });
      return;
    }
    openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#9be36d">🧭 Sunscale Herp Expeditions</h3><button type="button" class="btn btn-sm" id="rh-eclose">Close</button></div>
      <p class="muted" style="font-size:13px;margin:0 0 10px">Dispatch a reptile to gather mon, Snowbells &amp; Amber Fossils! (Amber Fossils: ${sc.fossils || 0})</p>
      ${lastMsg ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(155,227,109,.14);border:1px solid #9be36d;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="margin-bottom:10px"><label style="font-size:13px">Explorer: <select id="rh-exp-pet" style="margin-left:6px;padding:4px 8px;border-radius:8px;background:#14201a;color:#fff;border:1px solid rgba(255,255,255,.25)">${choices.map((r) => `<option value="${esc(r.id)}"${r.id === selectedId ? " selected" : ""}>${esc(r.p?.name || r.sp[1])}</option>`).join("")}</select></label></div>
      <p class="muted">Send an owned Morph Lab specimen to its home habitat to earn one extra field note per habitat per day.</p>
      ${choices.length ? "" : `<p class="muted">No expedition companions are available.</p>`}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:8px">
        ${Object.entries(TIERS).map(([k, t]) => `<div style="padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);text-align:center">
          <strong style="display:block;font-size:14px">${t.label}</strong>
          <div class="muted" style="font-size:12px;margin:4px 0">${t.sec}s · +${t.mon} mon · +${t.bells} Bells · up to +${t.xp} pet XP${t.fossil ? ` · +${t.fossil} Fossil${t.fossil > 1 ? "s" : ""}` : ""}</div>
          <div data-survey-status="${k}" aria-live="polite" style="font-size:12px"></div>
          <button type="button" class="btn btn-sm btn-accent" data-rhe="${k}"${choices.length ? "" : " disabled"} style="margin-top:6px">Send Out</button>
        </div>`).join("")}
      </div>`, (el) => {
      el.querySelector("#rh-eclose").onclick = closeModal;
      const explorer = el.querySelector("#rh-exp-pet");
      const updateSurveyStatus = () => el.querySelectorAll("[data-survey-status]").forEach((status) => {
        const route = TIERS[status.dataset.surveyStatus];
        status.textContent = canEarnMorphSurveyNote(x, route.zone, explorer.value) ? "Research bonus · +1 habitat field note" : "";
      });
      explorer.onchange = updateSurveyStatus;
      updateSurveyStatus();
      el.querySelectorAll("[data-rhe]").forEach((b) => (b.onclick = () => {
        const tier = b.dataset.rhe, pid = explorer.value;
        if (!alive || !el.contains(b) || sc.exp || !Object.hasOwn(TIERS, tier)) return;
        const companion = choices.find((choice) => choice.id === pid);
        const ownedNow = owned().some((id) => x.pets?.[id] && species(id));
        if (!companion || (ownedNow ? !x.pets?.[pid] : !!companion.p)) return showExpedition("", pid);
        sc.exp = { pid, tier, endAt: Date.now() + TIERS[tier].sec * 1000 };
        saveXmas(); ping?.("tap"); showExpedition();
      }));
    });
  }

  function showStudio(selId = "", bgKey = "mesa", pose = "happy", lastMsg = "") {
    const x = xs();
    if (!x) return toast("Loading reptile data...");
    const sc = ensureSanctuary(x);
    const list = REPTILE_IDS.filter((id) => !!x.pets?.[id]).map((id) => ({ id, p: x.pets[id], sp: species(id) })).filter((r) => r.p && r.sp);
    const pool = list.length ? list : AMBASSADORS.map((id) => ({ id, p: null, sp: species(id) })).filter((r) => r.sp);
    const pid = selId && pool.some((r) => r.id === selId) ? selId : pool[0]?.id;
    const sp = species(pid);
    const BGS = {
      mesa:     { name: "🏜️ Mesa Sunset", grad: "linear-gradient(135deg,#8d3b1e,#e38c39)" },
      canopy:   { name: "🌿 Emerald Canopy", grad: "linear-gradient(135deg,#194d33,#4cb872)" },
      mangrove: { name: "🐊 Mangrove Mist", grad: "linear-gradient(135deg,#173f4d,#439bb0)" },
      outback:  { name: "🪨 Outback Red Rock", grad: "linear-gradient(135deg,#662619,#cc5b33)" },
    };
    const bg = BGS[bgKey] || BGS.mesa;
    const bonusReady = sc.photoDay !== today();
    openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#9be36d">📸 Sunscale Photo Studio</h3><button type="button" class="btn btn-sm" id="rh-sclose">Close</button></div>
      <p class="muted" style="font-size:13px;margin:0 0 10px">Snap a botanical conservatory postcard! (Postcards saved: ${sc.postcards || 0}${bonusReady ? " · Daily snap bonus: +15 mon & +10 Bells!" : ""})</p>
      ${lastMsg ? `<div style="padding:8px 12px;border-radius:10px;background:rgba(155,227,109,.14);border:1px solid #9be36d;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
        <select id="rh-st-pet" style="padding:4px 8px;border-radius:8px;background:#14201a;color:#fff;border:1px solid rgba(255,255,255,.25)">${pool.map((r) => `<option value="${r.id}" ${r.id === pid ? "selected" : ""}>${esc(r.p?.name || r.sp[1])}</option>`).join("")}</select>
        <select id="rh-st-bg" style="padding:4px 8px;border-radius:8px;background:#14201a;color:#fff;border:1px solid rgba(255,255,255,.25)">${Object.entries(BGS).map(([k, v]) => `<option value="${k}" ${k === bgKey ? "selected" : ""}>${v.name}</option>`).join("")}</select>
        <select id="rh-st-pose" style="padding:4px 8px;border-radius:8px;background:#14201a;color:#fff;border:1px solid rgba(255,255,255,.25)">
          <option value="happy" ${pose === "happy" ? "selected" : ""}>😊 Happy</option>
          <option value="love" ${pose === "love" ? "selected" : ""}>💖 Adored</option>
          <option value="signature" ${pose === "signature" ? "selected" : ""}>✨ Signature</option>
        </select>
      </div>
      <div style="padding:18px;border-radius:14px;background:${bg.grad};border:2px solid #ffd27a;text-align:center;margin-bottom:12px">
        <div>${petSvg(pid, 2, pose, { size: 112 })}</div>
        <div style="font-weight:800;font-size:15px;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.5);margin-top:6px">Greetings from Sunscale! — ${esc(sp?.[1] || "")}</div>
        <div style="font-size:11.5px;color:rgba(255,255,255,.85)">${bg.name}</div>
      </div>
      <div style="text-align:center"><button type="button" class="btn btn-accent" id="rh-st-snap">📸 Snap Postcard</button></div>`, (el) => {
      el.querySelector("#rh-sclose").onclick = closeModal;
      const sync = () => showStudio(el.querySelector("#rh-st-pet").value, el.querySelector("#rh-st-bg").value, el.querySelector("#rh-st-pose").value);
      el.querySelector("#rh-st-pet").onchange = sync;
      el.querySelector("#rh-st-bg").onchange = sync;
      el.querySelector("#rh-st-pose").onchange = sync;
      el.querySelector("#rh-st-snap").onclick = () => {
        sc.postcards = (sc.postcards || 0) + 1;
        let msg = `📸 Saved postcard #${sc.postcards} of ${esc(sp?.[1] || "reptile")}!`;
        if (sc.photoDay !== today()) {
          sc.photoDay = today(); s.mon += 15; x.bells = (x.bells || 0) + 10;
          msg += " (+15 mon & +10 Snowbells!)";
        }
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(420, 620, "#ffd27a", 45);
        showStudio(pid, bgKey, pose, msg);
      };
    });
  }

  function showMorphLab(lastMsg = "") {
    const x = xs();
    if (!x) return toast("Loading reptile data...");
    const sc = ensureSanctuary(x);
    const researchBrief = morphBriefStatus(x);
    const researchHabitat = HABITATS[researchBrief.habitat];

    const grants = [[6, 60, 25], [12, 125, 50], [18, 220, 90], [25, 340, 130]];
    const claimed = (sc.morphGrants ||= {});
    const studyReady = sc.morphDay !== today();
    const ownedMorphs = MORPH_LAB_CATALOG.filter(([id]) => !!x.pets?.[id]).length;
    openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#c583ff">🧬 Genetics &amp; Morph Lab</h3><button type="button" class="btn btn-sm" id="rh-mclose">Close</button></div>
      <p class="muted" style="font-size:13px;margin:0 0 10px">Color Morphs Discovered: <strong>${ownedMorphs}/${MORPH_LAB_CATALOG.length}</strong> · Run a daily genetic scan for +12 mon &amp; +20 Active XP!</p>
      ${lastMsg ? `<div style="padding:8px 12px;border-radius:10px;background:rgba(197,131,255,.16);border:1px solid #c583ff;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <button type="button" class="btn btn-sm btn-accent" id="rh-lab-exhibit">Curate a morph exhibit</button>
      <button type="button" class="btn btn-sm" id="rh-lab-quiz">Daily morph identification</button>
      <button type="button" class="btn btn-sm" id="rh-lab-guide">Morph study guide</button>
      <h4>Daily habitat research brief</h4>
      <article style="padding:10px;border:1px solid ${researchHabitat.color}88;border-radius:9px;margin:8px 0">
        <strong>${researchHabitat.badge} ${esc(researchHabitat.name)}</strong>
        <p>Identify ${researchBrief.need} different morphs from this habitat correctly in daily or practice rounds.</p>
        <progress max="${researchBrief.need}" value="${Math.min(researchBrief.count, researchBrief.need)}" aria-label="Daily habitat research progress"></progress>
        <span>${Math.min(researchBrief.count, researchBrief.need)}/${researchBrief.need} distinct morphs</span>
        <button type="button" class="btn btn-sm btn-accent" id="rh-brief-claim" ${researchBrief.canClaim ? "" : "disabled"}>
          ${researchBrief.claimed ? "Brief reward claimed" : `Claim +${researchBrief.mon} mon and +${researchBrief.bells} Snowbells`}
        </button>
      </article>
      <h4>Habitat fieldwork</h4>
      <p class="muted">Finish all three daily care tasks to collect a field note. A matching Morph Lab specimen can earn a second note on a habitat expedition. Trade ${MORPH_STUDY_COST} notes from that habitat for a missing morph from its study list.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;margin-bottom:12px">
        ${Object.values(HABITATS).map((habitat) => {
          const { notes, collected, canCollect, missing } = morphFieldwork(x, habitat.id);
          return `<article style="padding:10px;border:1px solid ${habitat.color}88;border-radius:9px">
            <strong>${habitat.badge} ${esc(habitat.name)}</strong> · ${notes} notes
            <div class="chips">
              <button type="button" class="btn btn-sm" data-study-care="${habitat.id}">Habitat care</button>
              <button type="button" class="btn btn-sm" data-study-note="${habitat.id}" ${canCollect ? "" : "disabled"}>${collected ? "Note collected today" : "Collect field note"}</button>
            </div>
            ${missing.length ? `<label>Study morph <select aria-label="Study morph for ${esc(habitat.name)}" data-study-pick="${habitat.id}">${missing.map(({ row: [id, name] }) => `<option value="${id}">${esc(name)}</option>`).join("")}</select></label>
              <button type="button" class="btn btn-sm btn-accent" data-study-redeem="${habitat.id}" ${notes >= MORPH_STUDY_COST ? "" : "disabled"}>Redeem ${MORPH_STUDY_COST} notes</button>` : "<p>Study list complete.</p>"}
          </article>`;
        }).join("")}
      </div>
      <h4>Morph collection</h4>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;margin-bottom:12px">
        ${MORPH_LAB_CATALOG.map(([id, title, note]) => {
          const pet = x.pets?.[id], got = !!pet;
          const tier = REPTILE_TIERS[REPTILE_META[id][2]];
          return `<div style="padding:9px;border-radius:10px;border:1px solid ${got ? "#c583ff" : "rgba(255,255,255,.14)"};background:${got ? "rgba(197,131,255,.1)" : "rgba(255,255,255,.04)"}">
            <div style="display:flex;align-items:center;gap:8px">
              ${petSvg(id, pet ? petStage(petLevel(pet).level) : 1, "happy", { size: 46, variant: pet?.variant })}
              <div><strong style="font-size:12.5px">${title}</strong><div style="font-size:11px;color:${got ? "#9effa8" : "#aaa"}">${got ? "In Collection ✓" : "Undiscovered"} · ${tier.label}</div></div>
            </div>
            <p class="muted" style="font-size:11.5px;margin:6px 0 0">${note}</p>
          </div>`;
        }).join("")}
      </div>
      <h4>Collection grants</h4>
      <div class="chips" style="margin-bottom:12px">${grants.map(([need, mon, bells]) => `
        <button type="button" class="btn btn-sm" data-morph-grant="${need}" ${claimed[need] || ownedMorphs < need ? "disabled" : ""}>
          ${need} morphs · ${claimed[need] ? "Claimed" : `+${mon} mon &amp; +${bells} Snowbells`}
        </button>`).join("")}</div>
      <div style="text-align:center"><button type="button" class="btn btn-accent" id="rh-morph-scan" ${studyReady ? "" : "disabled"}>${studyReady ? "🧬 Run Daily Morph Scan (+12 mon, +20 XP)" : "Daily Morph Scan Complete ✓"}</button></div>`, (el) => {
      el.querySelector("#rh-mclose").onclick = closeModal;
      el.querySelector("#rh-lab-guide").onclick = () => showMorphStudyGuide();
      el.querySelector("#rh-lab-quiz").onclick = () => showMorphIdentification();
      el.querySelector("#rh-lab-exhibit").onclick = () => showMorphExhibit();
      el.querySelector("#rh-brief-claim").onclick = () => {
        const reward = claimMorphBrief(x);
        if (!reward) return;
        s.mon += reward.mon;
        x.bells = (x.bells || 0) + reward.bells;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        showMorphLab(`Research brief complete. +${reward.mon} mon and +${reward.bells} Snowbells.`);
      };
      el.querySelectorAll("[data-study-care]").forEach((button) => (button.onclick = () => showHabitatModal(button.dataset.studyCare, true)));
      el.querySelectorAll("[data-study-note]").forEach((button) => (button.onclick = () => {
        if (!collectMorphNote(x, button.dataset.studyNote)) return;
        saveXmas();
        showMorphLab("Field note recorded.");
      }));
      el.querySelectorAll("[data-study-redeem]").forEach((button) => (button.onclick = () => {
        const zone = button.dataset.studyRedeem;
        const pick = el.querySelector(`[data-study-pick="${zone}"]`);
        const result = pick && redeemMorphStudy(XAdapter, zone, pick.value);
        if (!result) return;
        refreshHeader(); rebuildRoamers(); hud?.(); ping?.("done");
        showMorphLab(`${esc(result.sp[1])} joined your collection.`);
      }));
      el.querySelectorAll("[data-morph-grant]").forEach((button) => (button.onclick = () => {
        const reward = grants.find(([need]) => need === +button.dataset.morphGrant);
        if (!reward) return;
        const [need, mon, bells] = reward;
        if (claimed[need] || MORPH_LAB_CATALOG.filter(([id]) => x.pets?.[id]).length < need) return;
        claimed[need] = true;
        s.mon += mon;
        x.bells = (x.bells || 0) + bells;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        showMorphLab(`Collection grant claimed. +${mon} mon &amp; +${bells} Snowbells.`);
      }));
      el.querySelector("#rh-morph-scan").onclick = () => {
        if (sc.morphDay === today()) return;
        sc.morphDay = today(); s.mon += 12;
        if (x.active && x.pets?.[x.active]) { x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 20; x.pets[x.active].joy = 100; }
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(940, 620, "#c583ff", 50);
        showMorphLab("🧬 Morph scan logged! +12 mon & +20 Active XP!");
      };
    });
  }

  function showMorphExhibit() {
    const x = xs();
    const sc = ensureSanctuary(x);
    const owned = MORPH_LAB_CATALOG.filter(([id]) => x.pets[id]);
    const submitted = sc.morphExhibit?.day === today();
    const options = owned.map(([id, name]) => `<option value="${id}">${esc(x.pets[id].name || name)} · ${esc(HABITATS[REPTILE_META[id][4]].name)}</option>`).join("");
    const eligible = owned.length >= 2 && !submitted;
    const portfolio = morphExhibitPortfolio(x);
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <h3 style="margin:0;color:#c583ff">Morph Exhibit</h3>
        <button type="button" class="btn btn-sm" id="rh-exhibit-back">Back to Morph Lab</button>
      </div>
      <p>${submitted ? "Today's exhibit is on display." : "Choose a brief and display two different morphs from your collection. One rewarded exhibit per day."} · ${sc.morphExhibit?.total || 0} exhibits curated</p>
      ${submitted ? `<p><strong>${MORPH_EXHIBITS.find(({ id }) => id === sc.morphExhibit.brief)?.name || "Today's exhibit"}</strong></p>
        <div class="chips">${sc.morphExhibit.pair.map((id) => {
          const pet = x.pets[id];
          return `<figure style="margin:0;padding:10px;text-align:center;border:1px solid #c583ff66;border-radius:10px">
            ${petSvg(id, pet ? petStage(petLevel(pet).level) : 1, "happy", { size: 86, variant: pet?.variant })}
            <figcaption>${esc(pet?.name || species(id)?.[1] || id)}</figcaption>
          </figure>`;
        }).join("")}</div>` : `
        ${owned.length < 2 ? "<p>Collect at least two morphs to open an exhibit.</p>" : ""}
        <fieldset ${eligible ? "" : "disabled"} style="display:grid;gap:8px">
          <legend>Exhibit brief</legend>
          ${MORPH_EXHIBITS.map((brief, index) => `<label><input type="radio" name="rh-exhibit-brief" value="${brief.id}" ${index === 0 ? "checked" : ""}> <strong>${brief.name}</strong> · ${brief.rule} +${brief.mon} mon and +${brief.bells} Snowbells.</label>`).join("")}
          <label>First morph <select id="rh-exhibit-first"><option value="">Choose a morph</option>${options}</select></label>
          <label>Second morph <select id="rh-exhibit-second"><option value="">Choose a morph</option>${options}</select></label>
          <button type="button" class="btn btn-accent" id="rh-exhibit-submit">Open exhibit</button>
          <p id="rh-exhibit-feedback" role="status">Each exhibited morph earns 20 XP.</p>
        </fieldset>`}
      <h4>Exhibit portfolio</h4>
      <div style="display:grid;gap:8px">${portfolio.awards.map(({ id, name, count, need, mon, bells, claimed }) => `
        <div><strong>${name}</strong> · ${Math.min(count, need)}/${need}
          <button type="button" class="btn btn-sm" data-exhibit-award="${id}" ${claimed || count < need ? "disabled" : ""}>${claimed ? "Claimed" : `Claim +${mon} mon and +${bells} Snowbells`}</button>
        </div>`).join("")}</div>
      ${portfolio.specimens.length ? `<details><summary>Displayed specimens (${portfolio.specimens.length})</summary>
        <ul>${portfolio.specimens.map((id) => `<li>${esc(x.pets[id]?.name || species(id)[1])}</li>`).join("")}</ul></details>` : ""}
    `, (el) => {
      el.querySelector("#rh-exhibit-back").onclick = () => showMorphLab();
      el.querySelectorAll("[data-exhibit-award]").forEach((button) => (button.onclick = () => {
        const award = claimMorphExhibitAward(x, button.dataset.exhibitAward);
        if (!award) return;
        s.mon += award.mon;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        toast(`${award.name}: +${award.mon} mon and +${award.bells} Snowbells.`);
        showMorphExhibit();
      }));
      if (!eligible) return;
      el.querySelector("#rh-exhibit-submit").onclick = () => {
        const briefId = el.querySelector('input[name="rh-exhibit-brief"]:checked')?.value;
        const pair = ["#rh-exhibit-first", "#rh-exhibit-second"].map((selector) => el.querySelector(selector).value);
        const reward = completeMorphExhibit(x, briefId, pair);
        if (!reward) {
          el.querySelector("#rh-exhibit-feedback").textContent = "Choose two different morphs that meet the selected brief.";
          return;
        }
        s.mon += reward.mon;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        showMorphExhibit();
      };
    });
  }

  function showMorphStudyGuide(habitat = "", savedOnly = false, query = "", collection = "", study = "", practiceLength = 3) {
    const x = xs();
    const pets = x.pets;
    const sc = ensureSanctuary(x);
    const learned = (id) => (sc.morphStudyProgress?.[id] || 0) >= 2;
    const saved = new Set(sc.morphStudyList || []);
    const journal = sc.morphStudyStats;
    const learnedTotal = MORPH_LAB_CATALOG.filter(([id]) => learned(id)).length;
    const collectedTotal = MORPH_LAB_CATALOG.filter(([id]) => pets[id]).length;
    const accuracy = journal.questions ? Math.round((journal.correct / journal.questions) * 100) : 0;
    const studyStreak = morphStudyStreak(x);
    const milestoneGoals = [...new Set([10, 50, 100, MORPH_LAB_CATALOG.length].map((goal) => Math.min(goal, MORPH_LAB_CATALOG.length)))];
    const progressCard = (label, value, goal) => `<div style="min-width:min(100%,190px);flex:1;padding:8px;border:1px solid #c583ff44;border-radius:8px">
      <strong>${esc(label)}</strong><br><progress max="${goal}" value="${Math.min(value, goal)}" aria-label="${esc(label)} progress"></progress>
      <small>${Math.min(value, goal)}/${goal}</small>
    </div>`;
    const studyMilestones = milestoneGoals.map((goal) => progressCard(`${goal} morphs learned`, learnedTotal, goal)).join("");
    const collectionMilestones = milestoneGoals.map((goal) => progressCard(`${goal} morphs collected`, collectedTotal, goal)).join("");
    const streakMilestones = [3, 7, 30].map((goal) => progressCard(`${goal}-day study streak`, studyStreak, goal)).join("");
    const habitatGoals = Object.values(HABITATS).map(({ id, name }) => {
      const goal = Math.min(5, MORPH_LAB_CATALOG.filter(([petId]) => REPTILE_META[petId][4] === id).length);
      const learnedInHabitat = MORPH_LAB_CATALOG.filter(([petId]) => REPTILE_META[petId][4] === id && learned(petId)).length;
      return progressCard(`${name}: learn ${goal}`, learnedInHabitat, goal);
    }).join("");
    const entries = MORPH_LAB_CATALOG.filter(([id]) => (!habitat || REPTILE_META[id][4] === habitat) && (!savedOnly || saved.has(id)));
    openModal(`
      <div style="display:flex;justify-content:space-between;gap:8px">
        <h3 style="margin:0;color:#c583ff">Morph Study Guide</h3>
        <button type="button" class="btn btn-sm" id="rh-guide-back">Back to Morph Lab</button>
      </div>
      <div class="chips">
        <label>Find a morph <input type="search" id="rh-guide-search" value="${esc(query)}"></label>
        <label>Habitat <select id="rh-guide-habitat">
          <option value="">All habitats</option>
          ${Object.values(HABITATS).map(({ id, name }) => `<option value="${id}" ${id === habitat ? "selected" : ""}>${esc(name)}</option>`).join("")}
        </select></label>
        <label>Collection <select id="rh-guide-collection">
          <option value="">All specimens</option>
          <option value="owned" ${collection === "owned" ? "selected" : ""}>Collected</option>
          <option value="missing" ${collection === "missing" ? "selected" : ""}>Missing</option>
        </select></label>
        <label>Study progress <select id="rh-guide-progress">
          <option value="">All progress levels</option>
          <option value="review" ${study === "review" ? "selected" : ""}>Needs practice</option>
          <option value="learned" ${study === "learned" ? "selected" : ""}>Learned</option>
        </select></label>
        <button type="button" class="btn btn-sm" id="rh-guide-clear-progress" ${study ? "" : "disabled"}>Clear progress filter</button>
        <button type="button" class="btn btn-sm" id="rh-guide-review">Review unlearned morphs</button>
        <button type="button" class="btn btn-sm" id="rh-guide-saved" aria-pressed="${savedOnly}">Saved only (${saved.size})</button>
        <label>Practice length <select id="rh-guide-length">
          <option value="3" ${practiceLength === 3 ? "selected" : ""}>3 specimens</option>
          <option value="6" ${practiceLength === 6 ? "selected" : ""}>6 specimens</option>
          <option value="12" ${practiceLength === 12 ? "selected" : ""}>12 specimens</option>
        </select></label>
        <button type="button" class="btn btn-sm btn-accent" id="rh-guide-practice" ${entries.length ? "" : "disabled"}>Practice this selection</button>
      </div>
      <section aria-label="Morph study journal" style="display:flex;flex-wrap:wrap;gap:8px;margin:10px 0;padding:10px;border:1px solid #c583ff66;border-radius:9px">
        <strong style="width:100%">Study journal</strong>
        <span>${journal.rounds} completed rounds</span>
        <span>${journal.correct}/${journal.questions} correct · ${accuracy}% accuracy</span>
        <span>${journal.perfect} perfect rounds</span>
        <span>🔥 ${studyStreak}-day study streak</span>
        <span>${learnedTotal}/${MORPH_LAB_CATALOG.length} morphs learned</span>
      </section>
      <details>
        <summary>Milestones and habitat goals</summary>
        <h4>Study milestones</h4>
        <div style="display:flex;flex-wrap:wrap;gap:8px">${studyMilestones}</div>
        <h4>Collection milestones</h4>
        <div style="display:flex;flex-wrap:wrap;gap:8px">${collectionMilestones}</div>
        <h4>Study streaks</h4>
        <div style="display:flex;flex-wrap:wrap;gap:8px">${streakMilestones}</div>
        <h4>Habitat goals</h4>
        <div style="display:flex;flex-wrap:wrap;gap:8px">${habitatGoals}</div>
      </details>
      <details ${habitat ? "" : "open"}>
        <summary>Progress by habitat</summary>
        <div class="chips">
          ${Object.values(HABITATS).map(({ id, name }) => {
            const specimens = MORPH_LAB_CATALOG.filter(([petId]) => REPTILE_META[petId][4] === id);
            const count = specimens.filter(([petId]) => learned(petId)).length;
            return `<button type="button" class="btn btn-sm" data-guide-overview="${id}" aria-pressed="${habitat === id}">
              ${esc(name)} · ${count}/${specimens.length} learned
            </button>`;
          }).join("")}
        </div>
      </details>
      <p id="rh-guide-count" role="status"></p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:8px">
        ${entries.map(([id, name, note]) => {
          const [, , tier, , zone] = REPTILE_META[id];
          return `<article data-guide-morph="${id}" style="padding:10px;border:1px solid #c583ff66;border-radius:9px">
            ${petSvg(id, 1, "happy", { size: 76 })}
            <h4 style="margin:4px 0">${esc(name)}</h4>
            <p class="muted">${esc(HABITATS[zone].name)} · ${REPTILE_TIERS[tier].label} · ${pets[id] ? "Collected" : "Undiscovered"}</p>
            <p>${esc(note)}</p>
            <small>${learned(id) ? "Learned" : (sc.morphStudyProgress?.[id] || 0) + "/2 correct in a row"}</small>
            <button type="button" class="btn btn-sm" data-study-save="${id}" aria-pressed="${saved.has(id)}" aria-label="Study list for ${esc(name)}">${saved.has(id) ? "Saved" : "Save for study"}</button>
            <button type="button" class="btn btn-sm" data-study-compare="${id}" aria-label="Compare ${esc(name)}">Compare</button>
          </article>`;
        }).join("")}
      </div>`, (el) => {
      const search = el.querySelector("#rh-guide-search");
      const progressSelect = el.querySelector("#rh-guide-progress");
      const collectionSelect = el.querySelector("#rh-guide-collection");
      const practice = el.querySelector("#rh-guide-practice");
      const review = el.querySelector("#rh-guide-review");
      const clearProgress = el.querySelector("#rh-guide-clear-progress");
      const length = el.querySelector("#rh-guide-length");
      const cards = new Map([...el.querySelectorAll("[data-guide-morph]")].map((card) => [card.dataset.guideMorph, card]));
      let visible = [];
      const updateSearch = () => {
        const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
        const status = collectionSelect.value;
        const matchingTextAndCollection = entries.filter(([id, name, note]) => {
          const text = `${name} ${note}`.toLowerCase();
          return (!status || !!pets[id] === (status === "owned")) && words.every((word) => text.includes(word));
        });
        review.textContent = `Review unlearned morphs (${matchingTextAndCollection.filter(([id]) => !learned(id)).length})`;
        clearProgress.disabled = !progressSelect.value;
        visible = entries.filter(([id, name, note]) => {
          const text = `${name} ${note}`.toLowerCase();
          const matches = (!status || !!pets[id] === (status === "owned")) && (!progressSelect.value || learned(id) === (progressSelect.value === "learned")) && words.every((word) => text.includes(word));
          cards.get(id).hidden = !matches;
          return matches;
        });
        el.querySelector("#rh-guide-count").textContent = visible.length
          ? `${visible.length} shown · ${visible.filter(([id]) => pets[id]).length} collected · ${visible.filter(([id]) => learned(id)).length} learned · ${visible.filter(([id]) => saved.has(id)).length} saved`
          : "No morphs match this selection.";
        el.querySelector("#rh-guide-saved").setAttribute("aria-pressed", String(savedOnly));
        el.querySelector("#rh-guide-saved").textContent = `Saved only (${visible.filter(([id]) => saved.has(id)).length})`;
        practice.disabled = !visible.length;
        const count = Math.min(visible.length, Number(length.value));
        practice.textContent = count ? `Practice ${count} specimen${count === 1 ? "" : "s"}` : "Practice this selection";
      };
      search.oninput = updateSearch;
      length.onchange = updateSearch;
      collectionSelect.onchange = updateSearch;
      progressSelect.onchange = updateSearch;
      review.onclick = () => {
        progressSelect.value = "review";
        updateSearch();
        search.focus({ preventScroll: true });
      };
      clearProgress.onclick = () => {
        progressSelect.value = "";
        updateSearch();
        progressSelect.focus({ preventScroll: true });
      };
      updateSearch();
      el.querySelector("#rh-guide-back").onclick = () => showMorphLab();
      el.querySelectorAll("[data-study-compare]").forEach((button) => {
        button.onclick = () => {
          const term = search.value;
          const status = collectionSelect.value;
          const progress = progressSelect.value;
          const lengthValue = Number(length.value);
          showMorphComparison(button.dataset.studyCompare, habitat, "", () => {
            showMorphStudyGuide(habitat, savedOnly, term, status, progress, lengthValue);
            el.querySelector(`[data-study-compare="${button.dataset.studyCompare}"]`)?.focus();
          }, "Back to Study Guide");
        };
      });
      el.querySelector("#rh-guide-saved").onclick = () => {
        showMorphStudyGuide(habitat, !savedOnly, search.value, collectionSelect.value, progressSelect.value, Number(length.value));
        el.querySelector("#rh-guide-saved").focus();
      };
      el.querySelectorAll("[data-study-save]").forEach((button) => (button.onclick = () => {
        const id = button.dataset.studySave;
        if (saved.has(id)) saved.delete(id);
        else saved.add(id);
        sc.morphStudyList = [...saved];
        saveXmas();
        showMorphStudyGuide(habitat, savedOnly, search.value, collectionSelect.value, progressSelect.value, Number(length.value));
        (el.querySelector(`[data-study-save="${id}"]`) || el.querySelector("#rh-guide-saved")).focus();
      }));
      const select = el.querySelector("#rh-guide-habitat");
      const selectHabitat = (zone) => {
        showMorphStudyGuide(zone, savedOnly, search.value, collectionSelect.value, progressSelect.value, Number(length.value));
        el.querySelector("#rh-guide-habitat").focus({ preventScroll: true });
      };
      select.onchange = () => selectHabitat(select.value);
      el.querySelectorAll("[data-guide-overview]").forEach((button) => {
        button.onclick = () => selectHabitat(button.dataset.guideOverview);
      });
      practice.onclick = () => {
        if (!visible.length) return;
        const selection = new Set(visible.map(([id]) => id));
        const count = Number(length.value);
        const quiz = dailyMorphQuiz(`practice:${Math.random()}`, habitat, selection, count);
        const guideState = { habitat, savedOnly, query: search.value, collection: collectionSelect.value, study: progressSelect.value, practiceLength: count };
        showMorphIdentification([], today(), null, quiz, habitat, false, savedOnly, { studyIds: [...selection], count, guideState });
      };
    });
  }

  function showMorphComparison(firstId, habitat, guess = "", returnToReview = null, returnLabel = "Back to Results") {
    const first = MORPH_LAB_CATALOG.find(([id]) => id === firstId);
    if (!first) return showMorphStudyGuide(habitat);
    const compareOptions = MORPH_LAB_CATALOG.filter(([id]) => id !== firstId);
    const renderSpecimen = ([id, name, note]) => {
      const [, , tier, , zone] = REPTILE_META[id];
      return `<article style="padding:10px;border:1px solid #c583ff66;border-radius:9px">
        ${petSvg(id, 1, "happy", { size: 120 })}
        <h4>${guess && id === firstId ? "Correct answer · " : guess && id === guess ? "Your guess · " : ""}${esc(name)}</h4>
        <p>${esc(HABITATS[zone].name)} · ${REPTILE_TIERS[tier].label}</p>
        <p>${esc(note)}</p>
      </article>`;
    };
    openModal(`
      <div style="display:flex;justify-content:space-between;gap:8px">
        <h3 style="margin:0;color:#c583ff">Compare Morphs</h3>
        <button type="button" class="btn btn-sm" id="rh-compare-back">${returnToReview ? returnLabel : "Back to Study Guide"}</button>
      </div>
      <label>Compare with <select id="rh-compare-pet">
        <option value="">Choose a morph</option>
        ${compareOptions.map(([id, name]) => `<option value="${id}">${esc(name)}</option>`).join("")}
      </select></label>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:8px;margin-top:8px">
        ${renderSpecimen(first)}
        <div id="rh-compare-preview" aria-live="polite"></div>
      </div>`, (el) => {
      el.querySelector("#rh-compare-back").onclick = () => {
        if (returnToReview) return returnToReview();
        showMorphStudyGuide(habitat);
        el.querySelector(`[data-study-compare="${firstId}"]`)?.focus();
      };
      const select = el.querySelector("#rh-compare-pet");
      select.onchange = () => {
        const second = compareOptions.find(([id]) => id === select.value);
        el.querySelector("#rh-compare-preview").innerHTML = second ? renderSpecimen(second) : "";
      };
      if (compareOptions.some(([id]) => id === guess)) {
        select.value = guess;
        select.onchange();
      }
      select.focus({ preventScroll: true });
    });
  }

  function showMorphIdentification(answers = [], day = today(), reward = null, practice = null, habitat = "", pictureFirst = false, savedPractice = false, practiceOptions = null) {
    const x = xs();
    const sc = ensureSanctuary(x);
    const dailyFinished = !practice && sc.morphQuiz?.day === day;
    const quiz = practice || (dailyFinished && sc.morphQuiz.quiz) || dailyMorphQuiz(day);
    const finished = dailyFinished || (!!practice && answers.length === quiz.length);
    const guesses = dailyFinished ? sc.morphQuiz.answers : answers;
    const score = dailyFinished ? sc.morphQuiz.score : quiz.filter(({ id }, i) => id === guesses[i]).length;
    const missed = finished && (!dailyFinished || sc.morphQuiz.quiz)
      ? quiz.filter(({ id }, index) => id !== guesses[index]) : [];
    const studyList = new Set(sc.morphStudyList || []);
    const unsavedMisses = missed.filter(({ id }) => !studyList.has(id));
    const question = quiz[answers.length];
    const title = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
      <h3 style="margin:0;color:#c583ff">${practice ? "Morph Identification Practice" : "Daily Morph Identification"}</h3>
      <button type="button" class="btn btn-sm" id="rh-id-back">Back to Morph Lab</button>
    </div>`;
    openModal(`${title}
      <div class="chips">
        <label>Practice habitat <select id="rh-id-habitat">
          <option value="">All habitats</option>
          ${Object.values(HABITATS).map(({ id, name }) => `<option value="${id}" ${id === habitat ? "selected" : ""}>${esc(name)}</option>`).join("")}
        </select></label>
        <label><input type="checkbox" id="rh-id-picture-first" ${pictureFirst ? "checked" : ""}> Picture-first practice</label>
        ${practiceOptions?.guideState ? '<button type="button" class="btn btn-sm" id="rh-id-guide">Back to Study Guide</button>' : ""}
        <button type="button" class="btn btn-sm" id="rh-id-practice">${savedPractice ? "Practice saved morphs" : practice ? "New practice set" : "Practice freely"}</button>
        ${practice && !finished && quiz.length - answers.length > 1 ? '<button type="button" class="btn btn-sm" id="rh-id-shuffle">Shuffle remaining questions</button>' : ""}
        ${missed.length ? `<button type="button" class="btn btn-sm" id="rh-id-save-missed" ${unsavedMisses.length ? "" : "disabled"}>${unsavedMisses.length ? `Save missed morphs (${unsavedMisses.length})` : "Missed morphs saved"}</button>` : ""}
        ${missed.length ? `<button type="button" class="btn btn-sm btn-accent" id="rh-id-retry">Retry missed specimens (${missed.length})</button>` : ""}
        ${practice ? '<button type="button" class="btn btn-sm" id="rh-id-daily">Daily challenge</button>' : ""}
      </div>
      ${practice ? "<p>Practice advances study progress without using your daily attempt.</p>" : ""}
      ${finished ? `
      <p><strong>${score}/${quiz.length} correct</strong>${dailyFinished ? ` · ${sc.morphQuiz.perfect} perfect days` : ""}</p>
      ${reward ? `<p role="status">Earned ${reward.mon} mon and ${reward.bells} Snowbells.</p>` : ""}
      <ol>${dailyFinished && !sc.morphQuiz.quiz ? "<li>Earlier results include a score only.</li>" : quiz.map(({ id, note }, index) => {
        const guess = guesses[index];
        return `<li><strong>${esc(species(id)[1])}</strong> · ${esc(note)}
          <br><small>${guess === id ? "Correct" : `Your answer: ${esc(species(guess)?.[1] || "Unknown")}`}</small>
          ${guess !== id && quiz[index].choices.includes(guess) ? `<button type="button" class="btn btn-sm" data-review-compare="${index}">Compare answers</button>` : ""}</li>`;
      }).join("")}</ol>
      ${dailyFinished ? "<p>A new daily set opens tomorrow.</p>" : ""}` : `
      <p id="rh-id-question-status" role="status" aria-live="polite" aria-atomic="true">Specimen ${answers.length + 1} of ${quiz.length}. ${pictureFirst ? "Identify the morph from its picture or reveal the field notes for a hint." : "Identify each morph from its appearance and field notes."}</p>
      <div aria-hidden="true">${petSvg(question.id, 1, "happy", { size: 110 })}</div>
      ${pictureFirst ? `<details><summary>Reveal habitat and field notes</summary>
        <p><strong>${esc(HABITATS[question.zone].name)}</strong> · ${esc(question.note)}</p></details>`
        : `<p><strong>${esc(HABITATS[question.zone].name)}</strong> · ${esc(question.note)}</p>`}
      <div class="chips" role="group" aria-label="Answer choices for specimen ${answers.length + 1}">${question.choices.map((id) => `<button type="button" class="btn btn-sm" data-morph-guess="${id}">${esc(species(id)[1])}</button>`).join("")}</div>`}`, (el) => {
      el.querySelector("#rh-id-back").onclick = () => showMorphLab();
      const guide = el.querySelector("#rh-id-guide");
      if (guide) guide.onclick = () => {
        const state = practiceOptions.guideState;
        showMorphStudyGuide(state.habitat, state.savedOnly, state.query, state.collection, state.study, state.practiceLength);
      };
      const shuffleButton = el.querySelector("#rh-id-shuffle");
      if (shuffleButton) shuffleButton.onclick = () => {
        const remaining = quiz.slice(answers.length);
        for (let i = remaining.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
        }
        if (remaining.length > 1 && remaining.every((question, index) => question.id === quiz[answers.length + index].id)) {
          remaining.push(remaining.shift());
        }
        showMorphIdentification(answers, day, null, [...quiz.slice(0, answers.length), ...remaining], habitat, pictureFirst, savedPractice, practiceOptions);
      };
      el.querySelectorAll("[data-review-compare]").forEach((button) => (button.onclick = () => {
        const index = Number(button.dataset.reviewCompare);
        showMorphComparison(quiz[index].id, habitat, guesses[index], () => {
          showMorphIdentification(answers, day, reward, practice, habitat, pictureFirst, savedPractice, practiceOptions);
          el.querySelector(`[data-review-compare="${index}"]`)?.focus();
        });
      }));
      el.querySelector("#rh-id-practice").onclick = () => {
        const zone = el.querySelector("#rh-id-habitat").value;
        const studyIds = practiceOptions?.studyIds ? new Set(practiceOptions.studyIds) : savedPractice ? new Set(sc.morphStudyList || []) : null;
        const count = practiceOptions?.count || 3;
        const next = dailyMorphQuiz(`practice:${Math.random()}`, zone, studyIds, count);
        if (!next.length) {
          const message = practiceOptions?.guideState
            ? "No morphs from this study guide selection are in that habitat."
            : savedPractice
              ? "There are no saved morphs in that habitat."
              : "There are no study morphs in that habitat.";
          return toast(message);
        }
        showMorphIdentification([], today(), null, next, zone, el.querySelector("#rh-id-picture-first").checked, savedPractice, practiceOptions);
      };
      const daily = el.querySelector("#rh-id-daily");
      if (daily) daily.onclick = () => showMorphIdentification();
      const saveMissed = el.querySelector("#rh-id-save-missed");
      if (saveMissed) saveMissed.onclick = () => {
        const saved = new Set(sc.morphStudyList || []);
        for (const { id } of missed) saved.add(id);
        sc.morphStudyList = [...saved];
        saveXmas();
        saveMissed.textContent = "Missed morphs saved";
        saveMissed.disabled = true;
        el.querySelector("#rh-id-retry").focus({ preventScroll: true });
      };
      const retry = el.querySelector("#rh-id-retry");
      if (retry) retry.onclick = () => {
        const review = missed.map(({ choices, ...question }) => ({
          ...question, choices: [...choices.slice(1), choices[0]],
        }));
        showMorphIdentification([], today(), null, review, habitat, pictureFirst, savedPractice, practiceOptions);
      };
      el.querySelectorAll("[data-morph-guess]").forEach((button) => (button.onclick = () => {
        const next = [...answers, button.dataset.morphGuess];
        if (practice) {
          if (next.length === quiz.length) {
            recordMorphStudyRound(x, quiz, next);
            saveXmas();
          }
          return showMorphIdentification(next, day, null, practice, habitat, pictureFirst, savedPractice, practiceOptions);
        }
        if (day !== today()) return showMorphIdentification();
        if (next.length < quiz.length) return showMorphIdentification(next, day);
        const result = finishMorphQuiz(x, next, day);
        if (result) {
          s.mon += result.mon;
          save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done");
        }
        showMorphIdentification([], day, result);
      }));
      el.querySelector("[data-morph-guess]")?.focus({ preventScroll: true });
    });
  }

  function showNursery(lastMsg = "") {
    const x = xs();
    if (!x) return toast("Loading reptile data...");
    const sc = ensureSanctuary(x);
    const doneToday = sc.nurseryDay === today();
    openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#ffd84d">🥚 Temperature Incubator Nursery</h3><button type="button" class="btn btn-sm" id="rh-nclose">Close</button></div>
      <p class="muted" style="font-size:13px;margin:0 0 10px">Set the daily clutch incubator temperature for your reptiles! (${doneToday ? "Incubated today ✓" : "1 Free Daily Incubation available"} · Total Clutches: ${sc.clutches || 0})</p>
      ${lastMsg ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(255,216,77,.14);border:1px solid #ffd84d;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px">
        <div style="padding:12px;border-radius:12px;border:1px solid rgba(255,140,80,.4);background:rgba(255,140,80,.1);text-align:center">
          <div style="font-size:28px">🔥</div>
          <strong style="display:block;font-size:14px;margin:4px 0">Warm Clutch (32°C)</strong>
          <div class="muted" style="font-size:12px;margin-bottom:8px">+28 mon &amp; +25 XP to Active Pet</div>
          <button type="button" class="btn btn-sm btn-accent" data-clutch="warm" ${doneToday ? "disabled" : ""}>Incubate Warm</button>
        </div>
        <div style="padding:12px;border-radius:12px;border:1px solid rgba(110,210,255,.4);background:rgba(110,210,255,.1);text-align:center">
          <div style="font-size:28px">❄️</div>
          <strong style="display:block;font-size:14px;margin:4px 0">Cool Clutch (26°C)</strong>
          <div class="muted" style="font-size:12px;margin-bottom:8px">+22 Snowbells &amp; +45 XP to Active Pet</div>
          <button type="button" class="btn btn-sm btn-accent" data-clutch="cool" ${doneToday ? "disabled" : ""}>Incubate Cool</button>
        </div>
      </div>`, (el) => {
      el.querySelector("#rh-nclose").onclick = closeModal;
      el.querySelectorAll("[data-clutch]").forEach((b) => (b.onclick = () => {
        if (sc.nurseryDay === today()) return;
        const mode = b.dataset.clutch;
        sc.nurseryDay = today();
        sc.clutches = (sc.clutches || 0) + 1;
        if (mode === "warm") {
          s.mon += 28;
          if (x.active && x.pets?.[x.active]) { x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 25; x.pets[x.active].joy = 100; }
        } else {
          x.bells = (x.bells || 0) + 22;
          if (x.active && x.pets?.[x.active]) { x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 45; x.pets[x.active].joy = 100; }
        }
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(530, 620, "#ffd84d", 55);
        showNursery(mode === "warm" ? "🔥 Warm Clutch complete! +28 mon & +25 Active XP!" : "❄️ Cool Clutch complete! +22 Snowbells & +45 Active XP!");
      }));
    });
  }

  function showScalePolish(lastMsg = "") {
    const x = xs();
    if (!x) return toast("Loading reptile data...");
    const sc = ensureSanctuary(x);
    if (sc.polishDay !== today()) { sc.polishDay = today(); sc.polishToday = 0; }
    const left = Math.max(0, 3 - (sc.polishToday || 0));
    const list = REPTILE_IDS.filter((id) => !!x.pets?.[id]).map((id) => ({ id, p: x.pets[id], sp: species(id) })).filter((r) => r.p && r.sp);
    const pool = list.length ? list : AMBASSADORS.map((id) => ({ id, p: null, sp: species(id) })).filter((r) => r.sp);
    openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#7fe8ff">🦎 Shedding &amp; Scale Polish Spa</h3><button type="button" class="btn btn-sm" id="rh-spclose">Close</button></div>
      <p class="muted" style="font-size:13px;margin:0 0 10px">Hydrate &amp; softly brush a reptile's scales until they gleam! (${left}/3 left today · +20 mon, +12 Bells &amp; +35 XP · Total Polishes: ${sc.polishesTotal || 0})</p>
      ${lastMsg ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(127,232,255,.14);border:1px solid #7fe8ff;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(155px,1fr));gap:8px">
        ${pool.slice(0, 24).map((r) => `<div style="padding:8px;border-radius:10px;border:1px solid rgba(127,232,255,.25);background:rgba(127,232,255,.07);text-align:center">
          <div>${petSvg(r.id, 1, "love", { size: 58 })}</div>
          <strong style="font-size:12.5px;display:block">${esc(r.p?.name || r.sp[1])}</strong>
          <button type="button" class="btn btn-sm btn-accent" data-polish="${r.id}" style="margin-top:6px" ${left ? "" : "disabled"}>✨ Polish Scales</button>
        </div>`).join("")}
      </div>`, (el) => {
      el.querySelector("#rh-spclose").onclick = closeModal;
      el.querySelectorAll("[data-polish]").forEach((b) => (b.onclick = () => {
        if ((sc.polishToday || 0) >= 3) return;
        const pid = b.dataset.polish, sp = species(pid);
        if (!sp) return;
        sc.polishToday = (sc.polishToday || 0) + 1;
        sc.polishesTotal = (sc.polishesTotal || 0) + 1;
        s.mon += 20; x.bells = (x.bells || 0) + 12;
        if (x.pets?.[pid]) { x.pets[pid].xp = (x.pets[pid].xp || 0) + 35; x.pets[pid].joy = 100; }
        else if (x.active && x.pets?.[x.active]) { x.pets[x.active].xp = (x.pets[x.active].xp || 0) + 35; }
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(830, 620, "#7fe8ff", 48);
        showScalePolish(`✨ ${esc(sp[1])}'s scales are shimmering! +20 mon, +12 Snowbells & +35 XP!`);
      }));
    });
  }

  function showTrophyJournal(lastMsg = "") {
    const x = xs();
    if (!x) return toast("Loading reptile data...");
    const sc = ensureSanctuary(x);
    const gotCount = REPTILE_IDS.filter((id) => !!x.pets?.[id]).length;
    const stats = [
      ["🦎 Species Collected", `${gotCount} / ${REPTILE_IDS.length}`],
      ["🪨 Amber Fossils", `${sc.fossils || 0}`],
      ["☀️ UV-B Basks", `${sc.basksTotal || 0}`],
      ["📸 Postcards Snapped", `${sc.postcards || 0}`],
      ["🥚 Clutches Incubated", `${sc.clutches || 0}`],
      ["✨ Scale Polishes", `${sc.polishesTotal || 0}`],
    ];
    const stampClaimed = sc.journalDay === today();
    openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#ffd84d">🏅 Sunscale Trophy Hall &amp; Field Journal</h3><button type="button" class="btn btn-sm" id="rh-jclose">Close</button></div>
      <p class="muted" style="font-size:13px;margin:0 0 10px">Your Grand Herpetarium records &amp; daily keeper stipend!</p>
      ${lastMsg ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(255,216,77,.14);border:1px solid #ffd84d;margin-bottom:10px;font-weight:700">${lastMsg}</div>` : ""}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-bottom:14px">
        ${stats.map(([k, v]) => `<div style="padding:10px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);text-align:center">
          <div class="muted" style="font-size:12px">${k}</div>
          <strong style="font-size:16px;color:#ffd84d">${v}</strong>
        </div>`).join("")}
      </div>
      <div style="text-align:center"><button type="button" class="btn btn-accent" id="rh-jclaim" ${stampClaimed ? "disabled" : ""}>${stampClaimed ? "Daily Journal Stipend Claimed ✓" : "🏅 Sign Field Journal (+25 mon & +15 Snowbells)"}</button></div>`, (el) => {
      el.querySelector("#rh-jclose").onclick = closeModal;
      const claim = el.querySelector("#rh-jclaim");
      claim.onclick = () => {
        if (!alive || claim.disabled || !el.contains(claim)) return;
        const day = today();
        if (sc.journalDay === day) return showTrophyJournal();
        sc.journalDay = day;
        s.mon = (Number(s.mon) || 0) + 25;
        x.bells = (Number(x.bells) || 0) + 15;
        save(); saveXmas(); refreshHeader(); hud?.(); ping?.("done"); addBurst(680, 235, "#ffd84d", 55);
        showTrophyJournal("🏅 Field Journal signed! +25 mon & +15 Snowbells!");
      };
    });
  }

  box.querySelector("#rh-toy-btn").onclick = playToyBox;
  box.querySelector("#rh-quest-btn").onclick = showDailyQuest;
  box.querySelector("#rh-bonds-btn").onclick = showBonds;
  box.querySelector("#rh-quiz-btn").onclick = () => showQuiz(0, 0);
  box.querySelector("#rh-supply-btn").onclick = showSupply;
  box.querySelector("#rh-talent-btn").onclick = showTalent;
  box.querySelector("#rh-playdate-btn").onclick = showPlaydate;
  box.querySelector("#rh-wheel-btn").onclick = () => showWheel("");
  box.querySelector("#rh-bask-btn").onclick = () => showBasking("");
  box.querySelector("#rh-exp-btn").onclick = () => showExpedition("");
  box.querySelector("#rh-studio-btn").onclick = () => showStudio("");
  box.querySelector("#rh-morph-btn").onclick = () => showMorphLab("");
  box.querySelector("#rh-nursery-btn").onclick = () => showNursery("");
  box.querySelector("#rh-polish-btn").onclick = () => showScalePolish("");
  box.querySelector("#rh-trophy-btn").onclick = () => showTrophyJournal("");
  box.querySelector("#rh-mastery-btn").onclick = showMastery;
  box.querySelector("#rh-beh-btn").onclick = () => showBehaviourModal("showcase");

  cv.addEventListener("pointerdown", (e) => {
    if (!modalEl.hidden) return;
    const rect = cv.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 960 + camX;
    const y = ((e.clientY - rect.top) / rect.height) * 560 + camY;
    walkTarget = { x: Math.max(46, Math.min(WORLD_W - 46, x)), y: Math.max(112, Math.min(WORLD_H - 34, y)) };
  });

  const STATIONS = [
    { id: "pods", x: 680, y: 404, r: 88, label: `Hatch Terrarium Egg Pod (${REPTILE_IDS.length} Reptiles)`, go: showPodMenu },
    { id: "mesa", x: 144, y: 166, r: 64, label: "Inspect Arid Basking Mesa", go: () => showHabitatModal("mesa") },
    { id: "canopy", x: 1216, y: 166, r: 64, label: "Inspect Emerald Canopy Atrium", go: () => showHabitatModal("canopy") },
    { id: "tortoise", x: 144, y: 434, r: 64, label: "Inspect Volcanic Tortoise Caldera", go: () => showHabitatModal("tortoise") },
    { id: "serpent", x: 1216, y: 434, r: 64, label: "Inspect Serpent Emerald Vault", go: () => showHabitatModal("serpent") },
    { id: "lagoon", x: 144, y: 576, r: 64, label: "Inspect Sunlit Mangrove Lagoon", go: () => showHabitatModal("lagoon") },
    { id: "outback", x: 1216, y: 576, r: 64, label: "Inspect Outback Varanid Pavilion", go: () => showHabitatModal("outback") },
    { id: "bask", x: 355, y: 272, r: 62, label: "☀️ UV-B Basking Solarium", go: () => showBasking("") },
    { id: "exp", x: 1005, y: 272, r: 62, label: "🧭 Herp Expeditions Board", go: () => showExpedition("") },
    { id: "studio", x: 420, y: 620, r: 54, label: "📸 Reptile Photo Studio", go: () => showStudio("") },
    { id: "nursery", x: 530, y: 620, r: 54, label: "🥚 Temperature Incubator Nursery", go: () => showNursery("") },
    { id: "polish", x: 830, y: 620, r: 54, label: "🦎 Shedding & Scale Polish Spa", go: () => showScalePolish("") },
    { id: "morph", x: 940, y: 620, r: 54, label: "🧬 Genetics & Morph Lab", go: () => showMorphLab("") },
    { id: "trophy", x: 680, y: 235, r: 52, label: "🏅 Sunscale Trophy Hall & Journal", go: () => showTrophyJournal("") },
    { id: "keeper", x: 680, y: 120, r: 56, label: `Rarity Odds Board & ${REPTILE_IDS.length}-Species Codex`, go: () => showCodex() },
    { id: "leafhunt", x: 850, y: 124, r: 48, label: "🍂 Spot the Leaf-Tailed Gecko & Behaviours", go: () => showBehaviourModal("hunt") },
    { id: "cricket", x: 510, y: 124, r: 48, label: "Play Cricket Catch Feeder Table", go: showCricketModal },
    { id: "door", x: 680, y: 758, r: 38, label: "Exit Sunscale Reptile House", go: leave },
  ];

  function nearbyTarget() {
    let best = null;
    let bd = 1e9;
    for (const st of STATIONS) {
      const d = Math.hypot(st.x - px, st.y - py);
      if (d < st.r && d < bd) {
        bd = d;
        best = st;
      }
    }
    if (best) return best;
    for (const rm of roamers) {
      const d = Math.hypot(rm.x - px, rm.y - py);
      if (d < 48 && d < bd) {
        bd = d;
        const sp = species(rm.id);
        const sig = SIGNATURE_BEHAVIOURS[rm.id];
        best = {
          label: rm.id === "hognose" && rm.act === "signature"
            ? "Flip Hognose upright (still playing dead)"
            : sig
            ? `${sp[1]} — ${sig.btn}${rm.owned ? "" : " (Ambassador)"}`
            : `Pet ${sp ? sp[1] : rm.id}${rm.owned ? "" : " (House Ambassador)"}`,
          go: () => {
            hearts.push({ x: rm.x, y: rm.y - 18, vy: -32, life: 1 });
            ping?.("blip");
            const didSig = triggerRoamerBehaviour(rm, "interact");
            const xsState = xs();
            if (rm.owned && xsState?.pets?.[rm.id]) {
              xsState.pets[rm.id].joy = Math.min(100, (xsState.pets[rm.id].joy || 0) + 4);
              xsState.pets[rm.id].xp = (xsState.pets[rm.id].xp || 0) + 2;
              saveXmas();
              if (!didSig) toast(`${sp[1]} basks happily (+2 XP)!`);
            } else if (!didSig) {
              toast(`${sp ? sp[1] : "Little reptile"} flicks a cheerful tongue hello!`);
            }
          },
        };
      }
    }
    return best;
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
      else leave();
      return;
    }
    if (!modalEl.hidden || e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    if (k === "e" || k === " " || k === "enter") {
      if (k !== "e" && e.target.closest?.("button, a[href]")) return;
      e.stopPropagation();
      e.preventDefault();
      if (!e.repeat) nearbyTarget()?.go();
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
  window.addEventListener("blur", onBlur);
  box.addEventListener("focusout", (event) => { if (!box.contains(event.relatedTarget)) onBlur(); });
  window.addEventListener("keydown", onKey, true);
  window.addEventListener("keyup", onUp, true);

  function drawTerrariumBay(x, y, w, h, hab, zoneId, now) {
    const bgCols = {
      mesa: ["#d88f54", "#8f4d28"],
      canopy: ["#267848", "#103a24"],
      tortoise: ["#c9773e", "#5b321d"],
      serpent: ["#216d47", "#0d2b1d"],
      lagoon: ["#227aa0", "#0e3c56"],
      outback: ["#b85838", "#583420"],
    }[zoneId] || ["#446655", "#1c2d24"];
    const grd = g.createLinearGradient(x, y, x, y + h);
    grd.addColorStop(0, bgCols[0]);
    grd.addColorStop(1, bgCols[1]);
    g.fillStyle = grd;
    g.beginPath();
    g.roundRect(x, y, w, h, 10);
    g.fill();

    // Soft heat/sun basking glow
    g.fillStyle = "rgba(255,240,180,.18)";
    g.beginPath();
    g.arc(x + w * 0.5, y + 18, 42, 0, Math.PI * 2);
    g.fill();

    // Habitat decor silhouettes
    g.fillStyle = "rgba(0,0,0,.22)";
    if (zoneId === "mesa") {
      g.fillRect(x + 12, y + 48, 44, 18);
      g.fillRect(x + w - 58, y + 44, 46, 22);
    } else if (zoneId === "canopy") {
      g.strokeStyle = "#4d341f";
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(x + 12, y + 54);
      g.quadraticCurveTo(x + w / 2, y + 32, x + w - 12, y + 50);
      g.stroke();
    } else if (zoneId === "lagoon") {
      g.fillStyle = "rgba(110,235,255,.26)";
      g.fillRect(x + 8, y + h - 24, w - 16, 18);
    } else {
      g.fillStyle = "rgba(210,120,70,.35)";
      g.fillRect(x + 20, y + 48, w - 40, 20);
    }

    // Showcase live animated SVG sprites basking inside the tank
    const ids = BAY_SPECIES[zoneId].slice(0, 3);
    const phase = Math.floor(now / 3200);
    const chamMood = ["happy", "love", "sleepy", "sad"][Math.floor(now / 2600) % 4];
    ids.forEach((id, i) => {
      let mood = "happy";
      let act = "";
      if (id === "pantherchameleon" || id === "veiledchameleon") {
        mood = chamMood;
      } else if (id === "leaftailgecko") {
        act = phase % 2 === 0 ? "camo" : "signature";
      } else if (SIGNATURE_BEHAVIOURS[id] && (phase + i) % 3 === 1) {
        act = "signature";
      }
      const im = sprite(id, mood, act);
      const sx = x + 12 + i * 50;
      const sy = y + 20 + Math.sin(now / 900 + i * 2) * 2;
      if (im.complete && im.naturalWidth) g.drawImage(im, sx, sy, 44, 44);
    });

    // Glass frame + nameplate
    g.strokeStyle = hab.color;
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(x, y, w, h, 10);
    g.stroke();

    g.fillStyle = "rgba(14,22,18,.88)";
    g.beginPath();
    g.roundRect(x + 12, y - 10, w - 24, 18, 6);
    g.fill();
    g.fillStyle = "#fff";
    g.font = "700 10.5px system-ui";
    g.textAlign = "center";
    g.fillText(`${hab.badge} ${hab.name}`, x + w / 2, y + 2);
  }

  const frame = (now) => {
    if (!alive) return;
    if (!box.isConnected) return leave();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (modalEl.hidden) {
      let ax = 0;
      let ay = 0;
      if (keys.has("a") || keys.has("arrowleft")) ax--;
      if (keys.has("d") || keys.has("arrowright")) ax++;
      if (keys.has("w") || keys.has("arrowup")) ay--;
      if (keys.has("s") || keys.has("arrowdown")) ay++;

      if (!ax && !ay && walkTarget) {
        const dx = walkTarget.x - px;
        const dy = walkTarget.y - py;
        const dist = Math.hypot(dx, dy);
        if (dist < 6) {
          walkTarget = null;
        } else {
          ax = dx / dist;
          ay = dy / dist;
        }
      }

      const moving = !!(ax || ay);
      if (moving) {
        const m = Math.hypot(ax, ay);
        const nx = px + (ax / m) * 210 * dt;
        const ny = py + (ay / m) * 210 * dt;
        if (!isSolidPt(nx, py)) px = nx;
        if (!isSolidPt(px, ny)) py = ny;
        dir = Math.abs(ax) > Math.abs(ay) ? (ax < 0 ? "left" : "right") : (ay < 0 ? "up" : "down");
        step += dt * 12;
      }

      // Move wandering reptiles gently around aisles & trigger startle/signature behaviours
      for (const rm of roamers) {
        if (rm.cool > 0) rm.cool = Math.max(0, rm.cool - dt);
        if (rm.actTimer > 0) {
          rm.actTimer -= dt;
          if (rm.id === "armadillolizard" && rm.act === "signature") {
            rm.spin += dt * 4.8;
          }
          if (rm.actTimer <= 0) {
            rm.act = "";
            rm.bubble = "";
            rm.spin = 0;
            const bvx = Math.sign(rm.vx || 1) * 18;
            const bvy = Math.sign(rm.vy || 1) * 12;
            rm.vx = bvx;
            rm.vy = bvy;
          }
        }
        if (
          moving &&
          !rm.act &&
          rm.cool <= 0 &&
          (rm.id === "hognose" || rm.id.startsWith("fwc_") || rm.id === "frilledlizard" || rm.id === "armadillolizard") &&
          Math.hypot(rm.x - px, rm.y - py) < 54
        ) {
          triggerRoamerBehaviour(rm, "startle");
        }
        rm.pause -= dt;
        if (rm.pause <= 0) {
          const nx = rm.x + rm.vx * dt;
          const ny = rm.y + rm.vy * dt;
          if (nx < 270 || nx > 1090 || isSolidPt(nx, rm.y)) {
            rm.vx = -rm.vx;
          } else {
            rm.x = nx;
          }
          if (ny < 165 || ny > 675 || isSolidPt(rm.x, ny)) {
            rm.vy = -rm.vy;
          } else {
            rm.y = ny;
          }
          rm.facing = rm.vx < 0 ? -1 : 1;
          if (!rm.act && Math.random() < 0.008) rm.pause = 0.8 + Math.random() * 1.4;
        }
      }
    }

    // Update particles
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt * 1.4;
      if (p.life <= 0) sparks.splice(i, 1);
    }
    for (let i = hearts.length - 1; i >= 0; i--) {
      const h = hearts[i];
      h.y += h.vy * dt;
      h.life -= dt * 1.1;
      if (h.life <= 0) hearts.splice(i, 1);
    }

    // Smooth camera follow in 1360x800 Grand Herpetarium
    const targetCamX = Math.max(0, Math.min(WORLD_W - 960, px - 480));
    const targetCamY = Math.max(0, Math.min(WORLD_H - 560, py - 280));
    camX += (targetCamX - camX) * Math.min(1, dt * 10);
    camY += (targetCamY - camY) * Math.min(1, dt * 10);
    g.save();
    g.translate(-camX, -camY);

    // 1. Bright Warm Timber & Glass Skylight Header Wall
    g.fillStyle = "#224634";
    g.fillRect(0, 0, WORLD_W, 88);
    g.fillStyle = "#f4e6cf";
    g.fillRect(0, 88, WORLD_W, WORLD_H - 88);

    // Checkerboard boutique conservatory tile floor
    for (let ty = 88; ty < WORLD_H; ty += 34) {
      for (let tx = 0; tx < WORLD_W; tx += 34) {
        if (((tx / 34) + (ty / 34)) % 2 === 0) {
          g.fillStyle = "rgba(214,186,144,.32)";
          g.fillRect(tx, ty, 34, 34);
        }
      }
    }

    // Sunbeam conservatory skylights across floor
    g.save();
    g.fillStyle = "rgba(255,248,204,.22)";
    for (const sx of [220, 680, 1140]) {
      g.beginPath();
      g.moveTo(sx - 64, 88);
      g.lineTo(sx + 64, 88);
      g.lineTo(sx + 145, WORLD_H - 20);
      g.lineTo(sx - 18, WORLD_H - 20);
      g.closePath();
      g.fill();
    }
    g.restore();

    // Arched Skylight Panes along top wall
    for (let wx = 44; wx < WORLD_W - 40; wx += 112) {
      g.fillStyle = "#aee6e8";
      g.beginPath();
      g.roundRect(wx, 12, 82, 54, [24, 24, 4, 4]);
      g.fill();
      g.strokeStyle = "#d9a84e";
      g.lineWidth = 2;
      g.stroke();
    }

    // Center Botanical Rug
    g.fillStyle = "#2b6e52";
    g.beginPath();
    g.ellipse(680, 404, 165, 110, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#ffd27a";
    g.lineWidth = 3;
    g.stroke();

    // Central Incubator Rotunda (3 glowing Terrarium Egg Pods)
    g.fillStyle = "#5c3e26";
    g.beginPath();
    g.ellipse(680, 410, 46, 28, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#f2c652";
    g.lineWidth = 2.5;
    g.stroke();

    const podCols = ["#7fe8ff", "#ffd84d", "#ff84c8"];
    [
      [656, 396],
      [680, 384],
      [704, 396],
    ].forEach(([px0, py0], i) => {
      const bob = Math.sin(now / 450 + i * 2) * 2.5;
      g.fillStyle = podCols[i];
      g.globalAlpha = 0.25;
      g.beginPath();
      g.arc(px0, py0 + bob, 14, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = 1;
      g.fillStyle = "#fff9ec";
      g.strokeStyle = podCols[i];
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(px0, py0 + bob, 8.5, 11.5, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    });

    // Keeper Counter & Odds Board
    g.fillStyle = "#6c482c";
    g.beginPath();
    g.roundRect(622, 72, 116, 32, 6);
    g.fill();
    g.strokeStyle = "#ffd27a";
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = "#fff";
    g.font = "700 10px system-ui";
    g.textAlign = "center";
    g.fillText("📋 ODDS & CODEX", 680, 92);

    // Cricket Catch Bench
    g.fillStyle = "#3f6a3c";
    g.beginPath();
    g.roundRect(472, 76, 76, 28, 6);
    g.fill();
    g.strokeStyle = "#b8f23a";
    g.stroke();
    g.fillStyle = "#fff";
    g.font = "700 10px system-ui";
    g.fillText("🦗 CRICKETS", 510, 94);

    // Leaf-Litter Camouflage & Behaviour Theatre Bench
    g.fillStyle = "#5c3622";
    g.beginPath();
    g.roundRect(811, 76, 78, 28, 6);
    g.fill();
    g.strokeStyle = "#ffd84d";
    g.stroke();
    g.fillStyle = "#fff";
    g.font = "700 10px system-ui";
    g.fillText("🍂 LEAF HUNT", 850, 94);

    // 6 Live Glass Terrarium Exhibits
    drawTerrariumBay(54, 72, 180, 80, HABITATS.mesa, "mesa", now);
    drawTerrariumBay(1126, 72, 180, 80, HABITATS.canopy, "canopy", now);
    drawTerrariumBay(54, 340, 180, 80, EXTRA_HABITATS.tortoise, "tortoise", now);
    drawTerrariumBay(1126, 340, 180, 80, EXTRA_HABITATS.serpent, "serpent", now);
    drawTerrariumBay(54, 590, 180, 80, HABITATS.lagoon, "lagoon", now);
    drawTerrariumBay(1126, 590, 180, 80, HABITATS.outback, "outback", now);

    // West Wing: UV-B Basking Solarium
    g.fillStyle = "rgba(255,216,77,.18)";
    g.beginPath(); g.arc(355, 272, 54, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#7a5324";
    g.beginPath(); g.roundRect(310, 240, 90, 64, 10); g.fill();
    g.strokeStyle = "#ffd84d"; g.lineWidth = 2; g.stroke();
    g.fillStyle = "#ffe896"; g.font = "700 10px system-ui"; g.textAlign = "center";
    g.fillText("☀️ BASKING", 355, 276);

    // East Wing: Herp Expeditions Table
    g.fillStyle = "#2b4d3b";
    g.beginPath(); g.roundRect(960, 240, 90, 64, 10); g.fill();
    g.strokeStyle = "#9be36d"; g.lineWidth = 2; g.stroke();
    g.fillStyle = "#d9ffbe"; g.font = "700 10px system-ui"; g.textAlign = "center";
    g.fillText("🧭 EXPEDITIONS", 1005, 276);

    // Trophy Hall & Field Journal Plinth
    g.fillStyle = "#5c431f";
    g.beginPath(); g.roundRect(632, 218, 96, 34, 8); g.fill();
    g.strokeStyle = "#ffd84d"; g.lineWidth = 2; g.stroke();
    g.fillStyle = "#fff2ba"; g.fillText("🏅 JOURNAL", 680, 239);

    // South Stations: Studio, Nursery, Scale Spa, Morph Lab
    g.fillStyle = "#483354";
    g.beginPath(); g.roundRect(372, 604, 96, 34, 8); g.fill();
    g.strokeStyle = "#ffd27a"; g.lineWidth = 2; g.stroke();
    g.fillStyle = "#fff"; g.fillText("📸 STUDIO", 420, 625);

    g.fillStyle = "#5e3e24";
    g.beginPath(); g.roundRect(482, 604, 96, 34, 8); g.fill();
    g.strokeStyle = "#ffd84d"; g.lineWidth = 2; g.stroke();
    g.fillStyle = "#fff3cc"; g.fillText("🥚 NURSERY", 530, 625);

    g.fillStyle = "#1f4b57";
    g.beginPath(); g.roundRect(782, 604, 96, 34, 8); g.fill();
    g.strokeStyle = "#7fe8ff"; g.lineWidth = 2; g.stroke();
    g.fillStyle = "#d9f8ff"; g.fillText("🦎 SCALE SPA", 830, 625);

    g.fillStyle = "#31284c";
    g.beginPath(); g.roundRect(892, 604, 96, 34, 8); g.fill();
    g.strokeStyle = "#c583ff"; g.lineWidth = 2; g.stroke();
    g.fillStyle = "#f2dcff"; g.fillText("🧬 MORPH LAB", 940, 625);

    // Exit Mat
    g.fillStyle = "#8a3632";
    g.fillRect(644, 754, 72, 24);
    g.strokeStyle = "#ffd27a";
    g.lineWidth = 2;
    g.strokeRect(644, 754, 72, 24);
    g.fillStyle = "#fff";
    g.font = "700 10px system-ui";
    g.textAlign = "center";
    g.fillText("EXIT", 680, 770);

    // Depth-sorted Entities (Roaming Reptiles + Player Fox)
    const ents = [];
    for (const rm of roamers) {
      ents.push([rm.y, () => {
        const im = sprite(rm.id, rm.mood, rm.act);
        g.fillStyle = "rgba(0,0,0,.16)";
        g.beginPath();
        g.ellipse(rm.x, rm.y + 12, 13, 5, 0, 0, Math.PI * 2);
        g.fill();
        if (im.complete && im.naturalWidth) {
          g.save();
          const hop = rm.act === "signature" && rm.id === "frilledlizard"
            ? Math.abs(Math.sin(now / 65)) * 5
            : Math.sin(now / 180 + rm.x) * 1.6;
          g.translate(rm.x, rm.y - hop);
          if (rm.id === "armadillolizard" && rm.act === "signature") {
            g.rotate(rm.spin);
          } else {
            if (rm.facing < 0) g.scale(-1, 1);
            if (rm.id === "frilledlizard" && rm.act === "signature") g.rotate(Math.sin(now / 52) * 0.16);
          }
          g.drawImage(im, -19, -23, 38, 38);
          g.restore();
        }
        if (rm.bubble) {
          g.font = "700 9.5px system-ui";
          g.textAlign = "center";
          const tw = g.measureText(rm.bubble).width + 12;
          g.fillStyle = "rgba(18,24,20,.88)";
          g.beginPath();
          g.roundRect(rm.x - tw / 2, rm.y - 38, tw, 16, 6);
          g.fill();
          g.fillStyle = "#ffe896";
          g.fillText(rm.bubble, rm.x, rm.y - 26);
        }
      }]);
    }
    ents.push([py, () => drawFox(g, px, py, dir, step, fur, tailsN, s.hat, now, !modalEl.hidden ? false : !!(keys.size || walkTarget))]);
    ents.sort((a, b) => a[0] - b[0]);
    for (const e of ents) e[1]();

    // Particles
    for (const p of sparks) {
      g.globalAlpha = Math.max(0, p.life);
      g.fillStyle = p.col;
      g.fillRect(p.x - 2.5, p.y - 2.5, 5, 5);
    }
    g.globalAlpha = 1;
    for (const h of hearts) {
      g.globalAlpha = Math.max(0, h.life);
      g.fillStyle = "#ff4f7a";
      g.font = "700 15px system-ui";
      g.textAlign = "center";
      g.fillText("♥", h.x, h.y);
    }
    g.globalAlpha = 1;
    g.restore();

    // Mini-Map HUD (top-right corner of viewport)
    const mx = 830, my = 12, mw = 118, mh = 68;
    g.fillStyle = "rgba(14,24,18,.82)";
    g.beginPath(); g.roundRect(mx, my, mw, mh, 8); g.fill();
    g.strokeStyle = "rgba(155,227,109,.65)"; g.lineWidth = 1.5; g.stroke();
    for (const [x0, y0, x1, y1] of OBSTACLES) {
      g.fillStyle = "rgba(155,227,109,.35)";
      g.fillRect(mx + (x0 / WORLD_W) * mw, my + (y0 / WORLD_H) * mh, Math.max(3, ((x1 - x0) / WORLD_W) * mw), Math.max(3, ((y1 - y0) / WORLD_H) * mh));
    }
    g.fillStyle = "#ffd84d";
    g.beginPath();
    g.arc(mx + (px / WORLD_W) * mw, my + (py / WORLD_H) * mh, 3.2, 0, Math.PI * 2);
    g.fill();

    // Bottom prompt
    const hit = modalEl.hidden ? nearbyTarget() : null;
    const lbl = hit ? hit.label : "";
    if (promptEl.dataset.lbl !== lbl) {
      promptEl.dataset.lbl = lbl;
      if (hit) {
        promptEl.innerHTML = `<button type="button" class="btn btn-accent btn-sm" id="rh-act"><kbd>E</kbd> ${esc(hit.label)}</button>`;
        promptEl.querySelector("#rh-act").onclick = hit.go;
      } else {
        promptEl.innerHTML = `<span class="muted">Walk or click/tap to explore the conservatory — approach pods, terrariums, keeper counter, or roaming reptiles!</span>`;
      }
    } else if (hit) {
      const btn = promptEl.querySelector("#rh-act");
      if (btn) btn.onclick = hit.go;
    }

    raf = requestAnimationFrame(frame);
  };

  raf = requestAnimationFrame(frame);
  return leave;
}
