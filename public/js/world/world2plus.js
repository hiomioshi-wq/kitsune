// Kitsune World 2 — The Astral Sovereign Expansion:
// 1) Interactive Regional Interiors for all 78 outer Ring 1–6 buildings (daily chests + style-specific activities)
// 2) Live Overworld Sky-Derby Grand Prix (8 courses across Rings 1–6 with canvas gates, timers & medals)
// 3) Astral Sky-Fleet Network (8 upgradeable inter-ring airship trade routes earning passive Mon & XP)
// 4) The Astral Bourse (6-commodity World 2 market with daily shifting prices & profit milestones)

import { T2, W2_REGIONS, w2RegionAt, W2_RELICS } from "./world2data.js";

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const W2_DERBY_COURSES = [
  { id: "c_crossing", name: "Starfall Plaza Circuit",  ring: 1, par: [36, 26, 19], pts: [[800, 602], [816, 598], [816, 584], [792, 584], [782, 600], [800, 606]] },
  { id: "c_glacier",  name: "Glacier Mirror Sprint",   ring: 1, par: [42, 30, 22], pts: [[800, 502], [818, 496], [806, 484], [786, 490], [800, 504]] },
  { id: "c_gorge",    name: "Clockwork Gorge Slalom",  ring: 1, par: [44, 32, 23], pts: [[920, 602], [936, 594], [924, 582], [908, 594], [920, 606]] },
  { id: "c_lagoon",   name: "Coral Lagoon Regatta",    ring: 1, par: [44, 32, 23], pts: [[700, 682], [716, 674], [704, 662], [686, 674], [700, 684]] },
  { id: "c_aurora",   name: "Aurora Fjord Run",        ring: 2, par: [46, 34, 24], pts: [[616, 468], [632, 460], [618, 448], [600, 460], [616, 470]] },
  { id: "c_mythic",   name: "Mythic Rim Relay",        ring: 3, par: [52, 38, 27], pts: [[800, 372], [820, 366], [804, 354], [784, 364], [800, 374]] },
  { id: "c_omega",    name: "Omega Halo Dash",         ring: 5, par: [55, 40, 28], pts: [[1368, 1022], [1386, 1014], [1370, 1002], [1352, 1014], [1368, 1024]] },
  { id: "c_infinity", name: "Infinity Horizon Cup",    ring: 6, par: [60, 44, 30], pts: [[1520, 1134], [1538, 1124], [1522, 1110], [1502, 1124], [1520, 1136]] },
];

export const W2_FLEET_ROUTES = [
  ["r1_pines",    "Starfall ↔ Whispering Pines",      90,  45,  12, "Pine resin, star-amber, and lantern wicks."],
  ["r1_gorge",    "Starfall ↔ Clockwork Gorge",      160,  75,  20, "Precision brass gears and pendulum weights."],
  ["r2_aurora",   "Starfall ↔ Aurora Fjord",         260, 115,  30, "Polar quartz and frost-mirror lenses."],
  ["r2_caldera",  "Starfall ↔ Phoenix Caldera",      380, 165,  42, "Meteor-iron ingots and ember-pepper crates."],
  ["r3_elysium",  "Starfall ↔ The Elysian Crown",    520, 225,  58, "Mythic silk tapestries and royal tea."],
  ["r4_terminus", "Starfall ↔ Astral Terminus",      700, 295,  75, "Refracted prism cores from Ring 4."],
  ["r5_omega",    "Starfall ↔ The Omega Horizon",    920, 375,  95, "Outer-halo star-charts and ambergris."],
  ["r6_infinity", "Starfall ↔ The Infinity Spire",  1200, 480, 125, "Pure twin-world starlight sealed in gold."],
];

export const W2_BOURSE_GOODS = [
  { id: "meteor_iron", name: "Meteor-Iron",   icon: "☄️", base: 28,  swing: 14 },
  { id: "moon_glass",  name: "Moon-Glass",    icon: "🔮", base: 44,  swing: 22 },
  { id: "aurora_silk", name: "Aurora Silk",   icon: "🌌", base: 64,  swing: 30 },
  { id: "kelp_amber",  name: "Kelp-Amber",    icon: "🫧", base: 86,  swing: 40 },
  { id: "phoenix_ash", name: "Phoenix Ash",   icon: "🔥", base: 118, swing: 54 },
  { id: "omega_ether", name: "Omega Ether",   icon: "💠", base: 160, swing: 74 },
];

function ringTierFor(tx, ty) {
  const d = Math.hypot(tx - 800, ty - 600);
  if (d < 190) return 1;
  if (d < 290) return 2;
  if (d < 390) return 3;
  if (d < 500) return 4;
  if (d < 640) return 5;
  return 6;
}

export function openW2BuildingUI({ b, s, w2, todayStr, api, page, sayToast, addXp, speedBuffCb }) {
  const [id, tx, ty, , , style, name] = b;
  const regKey = w2RegionAt(tx, ty);
  const regName = W2_REGIONS[regKey]?.[0] || "The Astral Canopy";
  const ring = ringTierFor(tx, ty);

  const st = (w2.interiors ||= {});
  st.chestDay ||= {};
  st.actDay ||= {};
  st.visited ||= {};
  if (!st.visited[id]) {
    st.visited[id] = 1;
    addXp?.(15);
    api.save();
  }

  const chestReady = st.chestDay[id] !== todayStr;
  const actReady = st.actDay[id] !== todayStr;
  const chestMon = 25 + ring * 22;
  const actMon = 35 + ring * 20;

  const styleMeta = {
    observatory: ["🔭 Deep-Sky Calibration", "Align the dome's star-mirrors to chart upper-canopy drift."],
    tower:       ["🚨 Beacon Signal Sweep", "Flash the province's horizon lantern to guide passing Sky-Ferries."],
    tea:         ["🍵 Moon-Steeped Tea & Bath", "Rest beside the brazier for +35% movement speed (120s) & warm mon."],
    glass:       ["🌈 Prism Refraction Bench", "Split canopy starlight through crystal lenses for bonus Relics."],
    sunken:      ["⚓ Trench Salvage Winch", "Haul up a barnacle-encrusted lockbox from the deep current."],
    shop:        ["⚖️ Caravan Relic Appraisal", "Sell any duplicate relic at 1.5× frontier value or claim a trade sample."],
    shrine:      ["🔔 Resonance Blessing", "Strike the sanctuary chime for Astral XP and good fortune."],
    clock:       ["⚙️ Chrono-Mainspring Tune", "Wind the province's brass regulator for precision pay."],
    palace:      ["👑 Sovereign Envoy Audience", "Present your Astral Rank credentials to the province court."],
    post:        ["✉️ Frontier Dispatch Stamp", "Sort and frank express dispatches bound for Starfall Crossing."],
    home:        ["🔥 Hearthside Rest", "Warm your paws by the timber hearth and search the supply trunk."],
  }[style] || ["✨ Sanctuary Commendation", "Sign the traveler's register and inspect the province hall."];

  const frontierRelic = W2_RELICS[(tx + ty + ring) % W2_RELICS.length];

  page(`${name} · Ring ${ring}`, `
    <p class="muted">📍 <strong>${esc(regName)}</strong> (Ring ${ring} Sanctuary · ${Object.keys(st.visited).length} halls explored)</p>
    <div class="wd-goods" style="margin-top:10px">
      <div>
        <strong>🧰 Daily Supply Chest</strong>
        <span class="muted">+${chestMon} mon, +${15 + ring * 5} XP &amp; 1× ${esc(frontierRelic[1])}</span>
        <button class="btn btn-accent" type="button" id="w2i-chest" ${chestReady ? "" : "disabled"}>${chestReady ? "Open Chest" : "Looted Today ✓"}</button>
      </div>
      <div>
        <strong>${esc(styleMeta[0])}</strong>
        <span class="muted">${esc(styleMeta[1])}</span>
        <button class="btn btn-accent" type="button" id="w2i-act" ${actReady ? "" : "disabled"}>${actReady ? `Perform (+${actMon} mon)` : "Completed Today ✓"}</button>
      </div>
      ${style === "shop" ? `<div>
        <strong>💎 Frontier Relic Bonus (1.5× Value)</strong>
        <span class="muted">Sell 1× ${esc(frontierRelic[1])} (You own ${w2.bag[frontierRelic[0]] || 0})</span>
        <button class="btn" type="button" id="w2i-sell" ${(w2.bag[frontierRelic[0]] || 0) > 0 ? "" : "disabled"}>Sell (+${Math.round(frontierRelic[2] * 1.5)} mon)</button>
      </div>` : ""}
    </div>
  `, (el) => {
    const chBtn = el.querySelector("#w2i-chest");
    if (chBtn) chBtn.onclick = () => {
      if (st.chestDay[id] === todayStr) return;
      st.chestDay[id] = todayStr;
      w2.bag[frontierRelic[0]] = (w2.bag[frontierRelic[0]] || 0) + 1;
      api.addMon(chestMon);
      addXp?.(15 + ring * 5);
      api.ping("done");
      api.save();
      sayToast(`Opened chest! +${chestMon} mon & 1× ${frontierRelic[1]}!`);
      openW2BuildingUI({ b, s, w2, todayStr, api, page, sayToast, addXp, speedBuffCb });
    };

    const actBtn = el.querySelector("#w2i-act");
    if (actBtn) actBtn.onclick = () => {
      if (st.actDay[id] === todayStr) return;
      st.actDay[id] = todayStr;
      api.addMon(actMon);
      addXp?.(20 + ring * 6);
      if (style === "tea" || style === "home") speedBuffCb?.(120);
      if (style === "glass" || style === "sunken") {
        w2.bag[frontierRelic[0]] = (w2.bag[frontierRelic[0]] || 0) + 1;
      }
      api.ping("done");
      api.save();
      sayToast(`${styleMeta[0]} complete! +${actMon} mon${style === "tea" || style === "home" ? " & +35% speed (120s)!" : "!"}`);
      openW2BuildingUI({ b, s, w2, todayStr, api, page, sayToast, addXp, speedBuffCb });
    };

    const sellBtn = el.querySelector("#w2i-sell");
    if (sellBtn) sellBtn.onclick = () => {
      if (!(w2.bag[frontierRelic[0]] > 0)) return;
      w2.bag[frontierRelic[0]]--;
      const pay = Math.round(frontierRelic[2] * 1.5);
      api.addMon(pay);
      api.ping("choice");
      api.save();
      sayToast(`Sold ${frontierRelic[1]} for ${pay} mon!`);
      openW2BuildingUI({ b, s, w2, todayStr, api, page, sayToast, addXp, speedBuffCb });
    };
  });
}

export function createW2Derby({ s, w2, host, page, closePage, sayToast, burst, hud, addXp, api }) {
  const st = (w2.derby ||= { best: {}, medals: {}, wins: 0 });
  let race = null;
  let hudEl = null;

  const stop = () => {
    hudEl?.remove();
    hudEl = null;
    race = null;
  };

  function startCourse(c) {
    closePage();
    stop();
    w2.x = (c.pts[0][0] + 0.5) * T2;
    w2.y = (c.pts[0][1] + 0.5) * T2;
    race = { c, idx: 1, elapsed: 0 };
    hudEl = document.createElement("div");
    hudEl.className = "ev-hud";
    hudEl.style.top = "98px";
    hudEl.innerHTML = `<div><strong>🏁 ${esc(c.name)}</strong><button type="button" id="w2d-x">×</button></div><small>Sprint (Shift), Cart (R), or Sky-Glider (V) through the golden gates!</small><span><b id="w2d-gate">Gate 1/${c.pts.length - 1}</b><i id="w2d-time">0.0s</i></span>`;
    host.appendChild(hudEl);
    hudEl.querySelector("#w2d-x").onclick = () => { stop(); sayToast("Sky-Derby cancelled."); };
    api.ping("open");
    sayToast(`🏁 GO! ${c.name} — hit Gate 1!`);
  }

  function update(dt) {
    if (!race) return;
    race.elapsed += dt;
    const [gx, gy] = race.c.pts[race.idx];
    const px = (gx + 0.5) * T2, py = (gy + 0.5) * T2;
    if (Math.hypot(px - w2.x, py - w2.y) < 52) {
      burst(px, py, 22);
      api.ping("choice");
      race.idx++;
      if (race.idx >= race.c.pts.length) {
        const t = +race.elapsed.toFixed(1);
        const c = race.c;
        const medal = t <= c.par[2] ? 3 : t <= c.par[1] ? 2 : t <= c.par[0] ? 1 : 0;
        const prev = st.medals[c.id] || 0;
        if (!st.best[c.id] || t < st.best[c.id]) st.best[c.id] = t;
        let pay = [15, 65, 120, 210][medal];
        if (medal > prev) {
          st.medals[c.id] = medal;
          pay += [0, 60, 120, 240][medal];
        }
        if (medal > 0) st.wins = (st.wins || 0) + 1;
        api.addMon(pay);
        addXp?.(35 + medal * 25);
        stop();
        const golds = W2_DERBY_COURSES.filter((q) => st.medals[q.id] === 3).length;
        if (golds >= 4 && !s.hats?.includes("w2_derbyvisor")) {
          api.giveHat("w2_derbyvisor");
          api.giveFurn("w2_derbytrophy");
          sayToast(`🏆 ${t}s! Unlocked Sky-Derby Champion Visor & Golden Cup (+${pay} mon)!`);
        } else {
          sayToast(`🏁 Finished in ${t}s (${["Completed", "Bronze", "Silver", "Gold"][medal]})! +${pay} mon`);
        }
        api.save();
        hud();
        return;
      }
    }
    if (hudEl) {
      hudEl.querySelector("#w2d-gate").textContent = `Gate ${race.idx}/${race.c.pts.length - 1}`;
      hudEl.querySelector("#w2d-time").textContent = `${race.elapsed.toFixed(1)}s`;
    }
  }

  function draw(g, things, now) {
    if (!race) return;
    const [gx, gy] = race.c.pts[race.idx];
    const px = (gx + 0.5) * T2, py = (gy + 0.5) * T2;
    things.push([py + 12, () => {
      const pulse = 1 + Math.sin(now / 150) * 0.1;
      g.strokeStyle = "#ffd84d";
      g.lineWidth = 4;
      g.beginPath(); g.arc(px, py, 36 * pulse, 0, 7); g.stroke();
      g.fillStyle = "rgba(255,216,77,0.22)";
      g.beginPath(); g.arc(px, py, 36 * pulse, 0, 7); g.fill();
      g.font = "900 12px system-ui";
      g.textAlign = "center";
      g.fillStyle = "#fff4d6";
      g.fillText(`GATE ${race.idx}`, px, py - 44);
    }]);
  }

  function overlay(g) {
    if (!race) return;
    const [gx, gy] = race.c.pts[race.idx];
    const px = (gx + 0.5) * T2, py = (gy + 0.5) * T2;
    if (Math.hypot(px - w2.x, py - w2.y) < 75) return;
    const a = Math.atan2(py - w2.y, px - w2.x);
    const x = w2.x + Math.cos(a) * 64, y = w2.y - 8 + Math.sin(a) * 64;
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = "#00f0ff";
    g.strokeStyle = "#121834";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(14, 0); g.lineTo(-8, -9); g.lineTo(-3, 0); g.lineTo(-8, 9);
    g.closePath(); g.fill(); g.stroke();
    g.restore();
  }

  function openBoard() {
    const golds = W2_DERBY_COURSES.filter((c) => st.medals[c.id] === 3).length;
    page(`World 2 Sky-Derby · ${golds}/${W2_DERBY_COURSES.length} Gold`, `
      <p class="muted">Race through live golden sky-gates across all 6 Rings! Earn <strong>4 Gold Medals</strong> to unlock the <em>Sky-Derby Champion Visor</em> &amp; <em>Golden Sky-Derby Cup</em>!</p>
      <div class="wd-goods">
        ${W2_DERBY_COURSES.map((c) => {
          const m = st.medals[c.id] || 0;
          const best = st.best[c.id] ? `${st.best[c.id]}s` : "—";
          return `<div>
            <strong>🏁 ${esc(c.name)} (Ring ${c.ring})</strong>
            <span class="muted">Gold ≤${c.par[2]}s · Best: ${best} · ${["No medal", "🥉 Bronze", "🥈 Silver", "🥇 Gold"][m]}</span>
            <button class="btn btn-accent" type="button" data-race="${c.id}">Race</button>
          </div>`;
        }).join("")}
      </div>
    `, (el) => {
      el.querySelectorAll("[data-race]").forEach((b) => (b.onclick = () => {
        const c = W2_DERBY_COURSES.find((x) => x.id === b.dataset.race);
        if (c) startCourse(c);
      }));
    });
  }

  return { get active() { return !!race; }, stop, update, draw, overlay, openBoard };
}

export function pendingW2FleetYield(w2, now = Date.now()) {
  const fl = (w2.fleet ||= { routes: {}, lastClaim: now });
  const hrs = Math.min(12, Math.max(0, (now - (fl.lastClaim || now)) / 3600000));
  let monHr = 0, xpHr = 0;
  for (const r of W2_FLEET_ROUTES) {
    const lv = fl.routes[r[0]] || 0;
    if (!lv) continue;
    const mul = 1 + (lv - 1) * 0.5;
    monHr += r[2] * 0 + r[3] * mul;
    xpHr += r[4] * mul;
  }
  return {
    mon: Math.floor(monHr * hrs),
    xp: Math.floor(xpHr * hrs),
    monHr: Math.round(monHr),
    xpHr: Math.round(xpHr),
  };
}

export function openW2FleetUI({ s, w2, api, page, sayToast, addXp }) {
  const fl = (w2.fleet ||= { routes: {}, lastClaim: Date.now() });
  const yld = pendingW2FleetYield(w2);
  const opened = Object.keys(fl.routes).filter((k) => fl.routes[k] > 0).length;

  page(`Astral Sky-Fleet · ${yld.monHr}/hr`, `
    <p class="muted">Charter Sky-Barge trade routes across all 6 Rings for passive hourly <strong>Mon</strong> &amp; <strong>Astral XP</strong> (up to 12h offline). Open 4 routes for the <em>Grand Sky-Admiral Bicorne</em> &amp; <em>Celestial Flagship Model</em>!</p>
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 12px;margin:10px 0;border-radius:10px;background:rgba(127,208,255,.12);border:1px solid rgba(127,208,255,.3)">
      <span><strong>Pending Tariff:</strong> +${yld.mon} mon &amp; +${yld.xp} XP (${yld.monHr} mon/hr)</span>
      <button class="btn btn-accent" type="button" id="w2f-claim" ${yld.mon < 1 && yld.xp < 1 ? "disabled" : ""}>Collect Yield</button>
    </div>
    <div class="wd-goods">
      ${W2_FLEET_ROUTES.map(([id, name, cost, monHr, xpHr, desc]) => {
        const lv = fl.routes[id] || 0;
        const upCost = Math.round(cost * (1 + lv * 0.75));
        return `<div>
          <strong>⛵ ${esc(name)} ${lv ? `(Lv.${lv})` : ""}</strong>
          <span class="muted">${esc(desc)} · +${Math.round(monHr * (1 + Math.max(0, lv - 1) * 0.5))}/hr mon, +${Math.round(xpHr * (1 + Math.max(0, lv - 1) * 0.5))}/hr XP</span>
          ${lv >= 5 ? `<span style="color:#7dff8a;font-weight:800">Max Lv.5 ✓</span>`
            : `<button class="btn btn-accent" type="button" data-fr="${id}" ${s.mon < upCost ? "disabled" : ""}>${lv ? `Upgrade (${upCost})` : `Charter (${cost} mon)`}</button>`}
        </div>`;
      }).join("")}
    </div>
  `, (el) => {
    const cl = el.querySelector("#w2f-claim");
    if (cl) cl.onclick = () => {
      const cur = pendingW2FleetYield(w2);
      if (cur.mon < 1 && cur.xp < 1) return;
      fl.lastClaim = Date.now();
      if (cur.mon > 0) api.addMon(cur.mon);
      if (cur.xp > 0) addXp?.(cur.xp);
      api.ping("done");
      api.save();
      sayToast(`Collected +${cur.mon} mon & +${cur.xp} XP from your Sky-Fleet!`);
      openW2FleetUI({ s, w2, api, page, sayToast, addXp });
    };
    el.querySelectorAll("[data-fr]").forEach((b) => (b.onclick = () => {
      const r = W2_FLEET_ROUTES.find((x) => x[0] === b.dataset.fr);
      if (!r) return;
      const lv = fl.routes[r[0]] || 0;
      const upCost = Math.round(r[2] * (1 + lv * 0.75));
      if (lv >= 5 || s.mon < upCost) return;
      if (opened === 0) fl.lastClaim = Date.now();
      api.addMon(-upCost);
      fl.routes[r[0]] = lv + 1;
      const nowOpened = Object.keys(fl.routes).filter((k) => fl.routes[k] > 0).length;
      if (nowOpened >= 4 && !s.hats?.includes("w2_admiralcoat")) {
        api.giveHat("w2_admiralcoat");
        api.giveFurn("w2_airshipmodel");
        sayToast("4 Sky-Fleet Routes Chartered! Unlocked Grand Sky-Admiral Bicorne & Flagship Model!");
      } else {
        sayToast(`${r[1]} is now Lv.${lv + 1}!`);
      }
      api.ping("done");
      api.save();
      openW2FleetUI({ s, w2, api, page, sayToast, addXp });
    }));
  });
}

export function openW2BourseUI({ s, w2, todayStr, api, page, sayToast }) {
  const bs = (w2.bourse ||= { day: "", shift: 0, hold: {}, cost: {}, profit: 0 });
  if (bs.day !== todayStr) { bs.day = todayStr; bs.shift = 0; }

  const priceOf = (g) => {
    let h = 31 + bs.shift * 131;
    for (const ch of bs.day + g.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const t = ((h % 1000) / 1000) * 2 - 1;
    return Math.max(10, Math.round(g.base + t * g.swing));
  };

  page(`The Astral Bourse · Net P/L: ${bs.profit >= 0 ? "+" : ""}${bs.profit} mon`, `
    <p class="muted">Buy low and sell high across World 2's 6 commodities! Earn <strong>+1,000 mon net profit</strong> for the <em>Astral Bourse Top-Hat</em>!</p>
    <div style="margin:8px 0 12px"><button class="btn" type="button" id="w2b-bell" ${s.mon < 15 ? "disabled" : ""}>🔔 Ring Market Bell — New Quotes (15 mon)</button></div>
    <div class="wd-goods">
      ${W2_BOURSE_GOODS.map((g) => {
        const p = priceOf(g), own = bs.hold[g.id] || 0;
        const avg = own ? Math.round((bs.cost[g.id] || 0) / own) : 0;
        const diff = p - g.base;
        return `<div>
          <strong>${g.icon} ${esc(g.name)} · ${p} mon <small style="color:${diff >= 0 ? "#7dff8a" : "#ff7a8a"}">(${diff >= 0 ? "+" : ""}${diff})</small></strong>
          <span class="muted">Held: ${own}${own ? ` (avg ${avg} mon)` : ""}</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button class="btn btn-accent" type="button" data-bb="${g.id}" ${s.mon < p ? "disabled" : ""}>Buy 1</button>
            <button class="btn" type="button" data-bb5="${g.id}" ${s.mon < p * 5 ? "disabled" : ""}>Buy 5</button>
            ${own ? `<button class="btn" type="button" data-bs="${g.id}">Sell All (+${p * own})</button>` : ""}
          </div>
        </div>`;
      }).join("")}
    </div>
  `, (el) => {
    const bell = el.querySelector("#w2b-bell");
    if (bell) bell.onclick = () => {
      if (s.mon < 15) return;
      api.addMon(-15);
      bs.shift++;
      api.ping("choice");
      api.save();
      openW2BourseUI({ s, w2, todayStr, api, page, sayToast });
    };
    const buy = (id, qty) => {
      const g = W2_BOURSE_GOODS.find((x) => x.id === id);
      const p = priceOf(g);
      if (!g || s.mon < p * qty) return;
      api.addMon(-p * qty);
      bs.hold[id] = (bs.hold[id] || 0) + qty;
      bs.cost[id] = (bs.cost[id] || 0) + p * qty;
      api.ping("choice");
      api.save();
      openW2BourseUI({ s, w2, todayStr, api, page, sayToast });
    };
    el.querySelectorAll("[data-bb]").forEach((b) => (b.onclick = () => buy(b.dataset.bb, 1)));
    el.querySelectorAll("[data-bb5]").forEach((b) => (b.onclick = () => buy(b.dataset.bb5, 5)));
    el.querySelectorAll("[data-bs]").forEach((b) => (b.onclick = () => {
      const g = W2_BOURSE_GOODS.find((x) => x.id === b.dataset.bs);
      const own = bs.hold[g?.id] || 0;
      if (!g || !own) return;
      const rev = priceOf(g) * own;
      const gain = rev - (bs.cost[g.id] || 0);
      bs.hold[g.id] = 0;
      bs.cost[g.id] = 0;
      bs.profit += gain;
      api.addMon(rev);
      if (bs.profit >= 1000 && !s.hats?.includes("w2_tycoonhat")) {
        api.giveHat("w2_tycoonhat");
        sayToast(`Sold for ${rev} mon! +1,000 Profit — Astral Bourse Top-Hat unlocked!`);
      } else {
        sayToast(`Sold ${own}× ${g.name} for ${rev} mon (${gain >= 0 ? "+" : ""}${gain} P/L)!`);
      }
      api.ping("done");
      api.save();
      openW2BourseUI({ s, w2, todayStr, api, page, sayToast });
    }));
  });
}
