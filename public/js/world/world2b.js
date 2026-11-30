// Kitsune World 2B (The Neon Undergrid): 960x720 subterranean synthwave megacity,
// 24 sectors, 24 Grid Relays, 26 NPCs, 450 Data Shards, 12 Relics, 42 Glitch-Critters,
// 8 daily Data-Cache digs (G), Firewall Maze (5 layers), 6 Rogue AI Bounties, Holo-Museum,
// Hoverboard / Jetpack / Cyber-Sub traversal, Neon Rain, and Maglev fast travel.
import {
  W2B, H2B, T2B, W2B_SPAWN, W2B_TILES as TILE, W2B_REGIONS, w2bRegionAt,
  W2B_BUILDINGS, w2bDoor, W2B_NPCS, w2bNpcPos, W2B_RELAYS, W2B_FISH,
  W2B_RELICS, W2B_ACHIEVEMENTS, W2B_HATS, W2B_COURIER,
} from "./world2bdata.js";
import { buildWorld2bMap, w2bTileSprites, W2B_COLORS } from "./world2bmap.js";
import {
  createW2bCritters, digHereW2b, openHackLabUI, openSynthWheelUI, openSalvageDiveUI,
  openCyberCardsUI, openFirewallUI, openNetBountyUI, openHoloMuseumUI,
  openNeonArenaUI, openPenthouseUI, openDigitalShrineUI, openArcadeUI,
  openRamenUI, openPlasmaWeldUI, openBourseUI, openDerbyUI, openEventsUI,
} from "./world2bsystems.js";
import { createWildPets } from "./wildpets.js";
import { drawBuilding } from "./art.js";
import { characterSvg } from "../vnchar.js";

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const today = () => new Date().toDateString();

export function ensureWorld2b(s) {
  const w2b = (s.world2b ||= {});
  w2b.x ??= (W2B_SPAWN[0] + 0.5) * T2B;
  w2b.y ??= (W2B_SPAWN[1] + 0.5) * T2B;
  w2b.shards ||= {};
  w2b.relics ||= {};
  w2b.bag ||= {};
  w2b.took ||= {};
  w2b.done ||= {};
  w2b.lit ||= {};
  w2b.fish ||= {};
  w2b.critters ||= {};
  w2b.charms ||= {};
  w2b.bounties ||= {};
  w2b.ach ||= {};
  w2b.visited ||= { nexus0: 1 };
  w2b.met ||= {};
  w2b.fly ??= false;
  w2b.boat ??= false;
  w2b.ride ??= false;
  w2b.caught ??= 0;
  w2b.crittersCaught ??= 0;
  w2b.duelWins ??= 0;
  w2b.labyrinthCleared ??= 0;
  w2b.xp ??= 0;
  w2b.level ??= 1;
  w2b.final ??= 0;
  w2b.time ??= "neon";
  const d = today();
  if (w2b.day !== d) {
    w2b.day = d;
    w2b.dive = 0;
  }
  return w2b;
}

export function mountWorld2b(host, api) {
  const s = api.state;
  const w2b = ensureWorld2b(s);
  const map = buildWorld2bMap();
  const tiles = w2bTileSprites();
  const critters = createW2bCritters(map, w2b);

  let dir = "down", step = 0, moving = false, alive = true, raf = 0, last = performance.now();
  let cw = 0, ch = 0, zoom = 1.35, camX = 0, camY = 0;
  let target = null, region = "", bannerT = 0, toastT = 0, saveT = 0, miniT = 0, digAt = 0;
  let joy = null, pageOff = null, fishing = null, sparks = [], rain = [];
  let droneX = w2b.x - 28, droneY = w2b.y - 16, activeEvent = null;

  host.innerHTML = `
    <canvas class="w2b-c"></canvas>
    <div class="cv-hud w2b-hud">
      <strong>🪙 <span id="w2b-mon">${s.mon}</span> · ⚡ <span id="w2b-shards">0</span> · 📡 <span id="w2b-relays">0</span>/24 · 💠 Lv.<span id="w2b-lv">${w2b.level}</span></strong>
      <p class="w2b-obj" id="w2b-obj"></p>
      <div class="cv-btns">
        <button type="button" data-h="journal">Journal <kbd>J</kbd></button>
        <button type="button" data-h="events">Events <kbd>L</kbd></button>
        <button type="button" data-h="derby">Derby <kbd>C</kbd></button>
        <button type="button" data-h="bourse">Bourse <kbd>X</kbd></button>
        <button type="button" data-h="map">Maglev <kbd>M</kbd></button>
        <button type="button" data-h="bag">Deck <kbd>B</kbd></button>
        <button type="button" data-h="dig">Scan <kbd>G</kbd></button>
        <button type="button" data-h="ride">Hover <kbd>R</kbd></button>
        <button type="button" data-h="fly">Jetpack <kbd>V</kbd></button>
        <button type="button" data-h="boat">Sub <kbd>U</kbd></button>
        <button type="button" data-h="time" id="w2b-time-btn">Grid: ${w2b.time}</button>
        <button type="button" data-h="leave">World 1 <kbd>Esc</kbd></button>
      </div>
    </div>
    <canvas class="w2b-mini" id="w2b-mini" width="216" height="162" aria-hidden="true"></canvas>
    <div class="wd-banner" id="w2b-banner" hidden></div>
    <button type="button" class="by-prompt" id="w2b-prompt" hidden></button>
    <div class="wd-pad cv-pad" id="w2b-pad"><i></i></div>
    <button type="button" class="wd-act cv-act" id="w2b-act">E</button>
    <div class="cv-toast" id="w2b-toast" hidden></div>
    <div class="wd-talk" id="w2b-talk" hidden role="dialog" aria-live="polite"></div>
    <section class="cv-page" id="w2b-page" hidden></section>
  `;

  const c = host.querySelector(".w2b-c"), g = c.getContext("2d");
  const miniC = host.querySelector("#w2b-mini"), miniG = miniC.getContext("2d");
  const pageEl = host.querySelector("#w2b-page"), talkEl = host.querySelector("#w2b-talk");
  const promptEl = host.querySelector("#w2b-prompt"), toastEl = host.querySelector("#w2b-toast"), bannerEl = host.querySelector("#w2b-banner");

  const shardCount = () => Object.keys(w2b.shards).length;
  const relayCount = () => W2B_RELAYS.filter((r) => w2b.lit[r.id]).length;
  const npcById = (id) => W2B_NPCS.find((n) => n[0] === id);
  const nameOf = (id) => npcById(id)?.[2] || id;

  const blockedTile = (x, y) => x < 0 || y < 0 || x >= W2B || y >= H2B || map.solid[y * W2B + x];
  const blocked = (x, y) => [[-9, 2], [9, 2], [-9, 13], [9, 13]].some(([a, b]) => blockedTile(Math.floor((x + a) / T2B), Math.floor((y + b) / T2B)));
  if (blocked(w2b.x, w2b.y)) { w2b.x = (W2B_SPAWN[0] + 0.5) * T2B; w2b.y = (W2B_SPAWN[1] + 0.5) * T2B; }

  const sayToast = (t) => { toastEl.textContent = t; toastEl.hidden = false; toastT = performance.now() + 3000; };
  const burst = (x, y, n = 18) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, v = 45 + Math.random() * 125;
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: ["#38f6ff", "#ff3ea5", "#7bff5f", "#ffe066"][i % 4] });
    }
  };

  function addXp(n) {
    const fMul = w2b.fortune?.day === today() && w2b.fortune.buff === "xp" ? 1.35 : 1;
    const lMul = w2b.charms?.lucky2b ? 1.25 : 1;
    const evMul = activeEvent ? 2 : 1;
    w2b.xp = (w2b.xp || 0) + Math.round(n * fMul * lMul * evMul);
    while (w2b.level < 20 && w2b.xp >= w2b.level * 100) {
      w2b.xp -= w2b.level * 100;
      w2b.level++;
      api.addMon(60);
      sayToast(`Runner Rank Up! Lv.${w2b.level} (+60 mon)`);
    }
    hud();
  }

  function readyRelay(r) {
    const n = r.need;
    return (!n.shards || shardCount() >= n.shards)
      && (!n.fish || w2b.caught >= n.fish)
      && (!n.critters || (w2b.crittersCaught || 0) >= n.critters)
      && (!n.digs || (w2b.dig?.total || 0) >= n.digs)
      && (!n.pay || s.mon >= n.pay);
  }

  function objectiveText() {
    if (w2b.final) return "All 24 Grid Relays shine across the Neon Undergrid!";
    const r = W2B_RELAYS.find((x) => !w2b.lit[x.id]);
    if (!r) return "All 24 Grid Relays are online!";
    if (!w2b.took[r.id]) return `Talk to ${nameOf(r.who)} (${r.name})`;
    if (readyRelay(r)) return `Return to ${nameOf(r.who)} to boot ${r.name}`;
    const n = r.need, bits = [];
    if (n.shards) bits.push(`shards ${shardCount()}/${n.shards}`);
    if (n.fish) bits.push(`fish ${w2b.caught}/${n.fish}`);
    if (n.critters) bits.push(`critters ${w2b.crittersCaught || 0}/${n.critters}`);
    if (n.digs) bits.push(`digs ${w2b.dig?.total || 0}/${n.digs}`);
    if (n.pay) bits.push(`mon ${s.mon}/${n.pay}`);
    return `${r.name}: ${bits.join(", ")}`;
  }

  const hud = () => {
    host.querySelector("#w2b-mon").textContent = s.mon;
    host.querySelector("#w2b-shards").textContent = shardCount();
    host.querySelector("#w2b-relays").textContent = relayCount();
    host.querySelector("#w2b-lv").textContent = w2b.level;
    host.querySelector("#w2b-obj").textContent = objectiveText();
    host.querySelector("#w2b-time-btn").textContent = `Grid: ${w2b.time}`;
  };

  const wildPets = createWildPets({ map, W: W2B, H: H2B, T: T2B, blocked, count: 140, s, save: api.save, hud, ping: api.ping, toast: sayToast, burst, addXp });

  const people = W2B_NPCS.map((n, i) => {
    const [nx, ny] = w2bNpcPos(n);
    const svg = characterSvg(n[1], n[7], "calm");
    const img = new Image();
    img.src = "data:image/svg+xml," + encodeURIComponent(svg.replace('width="100%" height="100%"', 'width="300" height="420"'));
    return { n, id: n[0], x: (nx + 0.5) * T2B, y: (ny + 0.5) * T2B, img, tw: i * 1.1 };
  });

  const relays = W2B_RELAYS.map((r) => ({ r, x: (r.x + 0.5) * T2B, y: (r.y + 0.5) * T2B }));
  const returnGate = { x: 480 * T2B, y: 360 * T2B };
  const cyberSpot = { x: 483.5 * T2B, y: 359.5 * T2B };

  const closeTalk = () => { talkEl.hidden = true; talkEl.innerHTML = ""; host.focus({ preventScroll: true }); };
  const closePage = () => { pageOff?.(); pageOff = null; fishing = null; pageEl.hidden = true; pageEl.innerHTML = ""; api.save(); hud(); host.focus({ preventScroll: true }); };
  const busy = () => !talkEl.hidden || !pageEl.hidden;

  function page(title, html, bind) {
    closeTalk();
    pageOff?.();
    pageOff = null;
    pageEl.hidden = false;
    pageEl.innerHTML = `<header><button class="btn" type="button" id="w2b-back">Back</button><h2>${esc(title)}</h2><span>🪙 ${s.mon} · ⚡ ${shardCount()}</span></header><div class="cv-body">${html}</div>`;
    pageEl.querySelector("#w2b-back").onclick = closePage;
    pageOff = bind?.(pageEl) || null;
    api.ping("open");
  }

  function checkAch() {
    const give = (id, bonus) => {
      if (w2b.ach[id]) return;
      w2b.ach[id] = 1;
      const a = W2B_ACHIEVEMENTS.find((x) => x[0] === id);
      if (a) {
        api.addMon(bonus);
        sayToast(`Achievement: ${a[1]} (+${bonus} mon)`);
      }
    };
    const sc = shardCount(), rc = relayCount();
    if (sc >= 1) give("first_shard", 20);
    if (sc >= 50) give("shards_50", 60);
    if (sc >= 200) give("shards_200", 150);
    if (rc >= 1) give("first_relay", 40);
    if (rc >= 12) give("relays_12", 180);
    if (rc >= 24) give("relays_all", 500);
    if ((w2b.caught || 0) >= 10) give("fish_10", 80);
    if ((w2b.crittersCaught || 0) >= 10) give("critter_10", 80);
    if (Object.keys(w2b.relics).length >= 12) give("relic_all", 250);
    if (Object.keys(w2b.bounties).length >= 6) give("bounty_all", 300);
  }

  function say(p, text, opts = []) {
    closeTalk();
    const who = p ? p.n[2] : "Grid System";
    talkEl.hidden = false;
    talkEl.innerHTML = `<div class="wd-who"><strong>${esc(who)}</strong></div><p>${esc(text)}</p><div class="wd-opts">${opts.map((o, i) => `<button type="button" data-o="${i}">${esc(o[0])}</button>`).join("")}</div>`;
    if (!opts.length) talkEl.querySelector(".wd-opts").innerHTML = `<button type="button" data-o="0">Close</button>`;
    talkEl.querySelectorAll("[data-o]").forEach((b) => {
      b.onclick = () => {
        const idx = +b.dataset.o;
        closeTalk();
        opts[idx]?.[1]?.();
      };
    });
  }

  function talk(p) {
    w2b.met[p.id] = 1;
    const cIdx = w2b.courier || 0;
    const cStop = W2B_COURIER[cIdx];
    if (cStop && cStop[0] === p.id) {
      return say(p, `Cyber-Courier delivery for ${cStop[1]}! Thanks, runner!`, [["Deliver Packet (+" + cStop[2] + " mon)", () => {
        w2b.courier = cIdx + 1;
        api.addMon(cStop[2]);
        addXp(30);
        api.ping("done");
        api.save();
        hud();
        sayToast(`Courier Drop ${w2b.courier}/${W2B_COURIER.length} complete! +${cStop[2]} mon`);
      }]]);
    }
    const rel = W2B_RELAYS.find((r) => r.who === p.id && !w2b.lit[r.id]);
    if (rel) {
      if (!w2b.took[rel.id]) {
        return say(p, rel.ask, [["Accept Grid Relay", () => { w2b.took[rel.id] = 1; api.ping("blip"); api.save(); hud(); }]]);
      }
      if (readyRelay(rel)) {
        return say(p, rel.thanks, [["Boot Grid Relay!", () => {
          if (rel.need.pay) s.mon -= rel.need.pay;
          w2b.lit[rel.id] = 1;
          const bonus = w2b.charms?.shield2b ? 1.25 : 1;
          const pay = Math.round(95 * bonus);
          api.addMon(pay);
          addXp(50);
          burst((rel.x + 0.5) * T2B, (rel.y + 0.5) * T2B, 36);
          api.ping("done");
          if (relayCount() >= W2B_RELAYS.length) w2b.final = 1;
          checkAch();
          api.save();
          hud();
          sayToast(`${rel.name} ONLINE! +${pay} mon`);
        }]]);
      }
      return say(p, rel.wait);
    }
    const line = p.n[6][Math.floor(Math.random() * p.n[6].length)];
    say(p, line);
  }

  function outfitter() {
    const rows = W2B_HATS.map(([id, name, cost]) => {
      const owned = (s.hats || []).includes(id);
      const eq = s.hat === id;
      return `<div class="wd-row"><div><strong>${esc(name)}</strong> <span class="wd-sub">${cost} mon</span></div>${eq ? `<span class="btn btn-sm">Equipped</span>` : owned ? `<button class="btn btn-sm" data-eq="${id}">Equip</button>` : `<button class="btn btn-sm btn-accent" data-buy="${id}" ${s.mon < cost ? "disabled" : ""}>Buy</button>`}</div>`;
    }).join("");
    page("Chrome-Fox Outfitter", rows, (el) => {
      el.querySelectorAll("[data-buy]").forEach((b) => {
        b.onclick = () => {
          const h = W2B_HATS.find((x) => x[0] === b.dataset.buy);
          if (!h || s.mon < h[2]) return;
          s.mon -= h[2];
          api.giveHat?.(h[0]);
          api.ping("done");
          sayToast(`Equipped ${h[1]}!`);
          api.save();
          outfitter();
        };
      });
      el.querySelectorAll("[data-eq]").forEach((b) => {
        b.onclick = () => { s.hat = b.dataset.eq; api.ping("blip"); api.save(); outfitter(); };
      });
    });
  }

  function showJournal(tab = "relays") {
    const tabs = `<div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap">
      <button class="btn btn-sm ${tab === "relays" ? "btn-accent" : ""}" data-t="relays">Relays (${relayCount()}/24)</button>
      <button class="btn btn-sm ${tab === "fish" ? "btn-accent" : ""}" data-t="fish">Cyber-Fish</button>
      <button class="btn btn-sm ${tab === "ach" ? "btn-accent" : ""}" data-t="ach">Achievements</button>
    </div>`;
    let body = "";
    if (tab === "relays") {
      body = W2B_RELAYS.map((r) => `<div class="wd-row"><div><strong>${esc(r.name)}</strong><div class="wd-sub">${esc(nameOf(r.who))} · ${r.x},${r.y}</div></div><span>${w2b.lit[r.id] ? "🟢 Online" : w2b.took[r.id] ? "🟡 Active" : "🔴 Offline"}</span></div>`).join("");
    } else if (tab === "fish") {
      body = W2B_FISH.map(([id, name, rar, val]) => `<div class="wd-row"><div><strong>${w2b.fish[id] ? esc(name) : "???"}</strong><div class="wd-sub">${rar} · ${val} mon</div></div><span>${w2b.fish[id] || 0}×</span></div>`).join("");
    } else {
      body = W2B_ACHIEVEMENTS.map(([id, name, desc]) => `<div class="wd-row"><div><strong>${esc(name)}</strong><div class="wd-sub">${esc(desc)}</div></div><span>${w2b.ach[id] ? "🏆" : "—"}</span></div>`).join("");
    }
    page("Undergrid Control Hub", tabs + body, (el) => {
      el.querySelectorAll("[data-t]").forEach((b) => { b.onclick = () => showJournal(b.dataset.t); });
    });
  }

  function showMap() {
    const rows = Object.entries(W2B_REGIONS).map(([id, r]) => {
      const vis = !!w2b.visited[id];
      return `<div class="wd-row"><div><strong>${esc(r[0])}</strong><div class="wd-sub">${vis ? "Visited" : "Uncharted"} · (${r[1]}, ${r[2]})</div></div><button class="btn btn-sm btn-accent" data-go="${id}">Warp</button></div>`;
    }).join("");
    page("Maglev Express Fast Travel (24 Sectors)", rows, (el) => {
      el.querySelectorAll("[data-go]").forEach((b) => {
        b.onclick = () => {
          const r = W2B_REGIONS[b.dataset.go];
          if (!r) return;
          w2b.x = (r[1] + 0.5) * T2B;
          w2b.y = (r[2] + 0.5) * T2B;
          w2b.visited[b.dataset.go] = 1;
          closePage();
          sayToast(`Maglev arrived at ${r[0]}`);
          api.ping("done");
        };
      });
    });
  }

  function showBag() {
    const relCount = Object.keys(w2b.relics).length;
    const html = `<p><strong>Data Shards:</strong> ${shardCount()}/450 · <strong>Cyber-Relics:</strong> ${relCount}/12</p>
      <p><strong>Cyber-Fish Caught:</strong> ${w2b.caught} · <strong>Glitch-Critters:</strong> ${w2b.crittersCaught}</p>
      <p><strong>Bounties Cleared:</strong> ${Object.keys(w2b.bounties).length}/6 · <strong>Firewall Mazes:</strong> ${w2b.labyrinthCleared}</p>
      <p class="wd-sub">Implants: ${Object.keys(w2b.charms).join(", ") || "None installed yet (visit Bio-Hackers Lab)"}</p>`;
    page("Net-Runner Deck & Inventory", html);
  }

  function fishGame() {
    if (fishing) return;
    api.ping("blip");
    let t = 0;
    const biteAt = 0.9 + Math.random() * 1.4;
    fishing = {
      hit() {
        if (t < biteAt) { fishing = null; return sayToast("Pulled too early—nothing on the line."); }
        fishing = null;
        const f = W2B_FISH[Math.floor(Math.random() * W2B_FISH.length)];
        w2b.caught = (w2b.caught || 0) + 1;
        w2b.fish[f[0]] = (w2b.fish[f[0]] || 0) + 1;
        const dbl = w2b.charms?.lucky2b && Math.random() < 0.25 ? 2 : 1;
        const pay = f[3] * dbl;
        api.addMon(pay);
        addXp(18 * dbl);
        burst(w2b.x, w2b.y, 18);
        api.ping("done");
        checkAch();
        api.save();
        hud();
        sayToast(`Hooked ${f[1]}! +${pay} mon${dbl > 1 ? " (Quantum 2×!)" : ""}`);
      },
      tick(dt) {
        t += dt;
        if (t > biteAt + 1.8) { fishing = null; sayToast("The cyber-fish slipped away."); }
      },
      biting: () => t >= biteAt,
    };
  }

  function facingWater() {
    const [a, b] = { up: [0, -26], down: [0, 34], left: [-28, 8], right: [28, 8] }[dir];
    const x = Math.floor((w2b.x + a) / T2B), y = Math.floor((w2b.y + b) / T2B);
    return x > 0 && y > 0 && x < W2B && y < H2B && map.g[y * W2B + x] === TILE.canal;
  }

  function findTarget() {
    if (Math.hypot(returnGate.x - w2b.x, returnGate.y - w2b.y) < 52) {
      return { label: "Return to World 1 (Hollow Pine)", go: api.leave };
    }
    if (Math.hypot(cyberSpot.x - w2b.x, cyberSpot.y - w2b.y) < 46) {
      return { label: "Cyber Monday Holo-Terminal", go: () => { api.save(); location.hash = "cybermonday"; } };
    }
    const nearWild = wildPets.near(w2b.x, w2b.y);
    if (nearWild) return { label: `Catch Wild ${wildPets.name(nearWild)}`, go: () => wildPets.catchPet(nearWild) };
    const nearCrit = critters.near(w2b.x, w2b.y);
    if (nearCrit) return { label: `Capture ${nearCrit.sp[1]}`, go: () => critters.catch(nearCrit, api, burst, sayToast, hud, addXp) };
    for (const p of people) {
      if (Math.hypot(p.x - w2b.x, p.y - w2b.y) < 46) return { label: `Talk to ${p.n[2]}`, go: () => talk(p) };
    }
    for (const b of W2B_BUILDINGS) {
      const d = w2bDoor(b);
      if (Math.hypot((d[0] + 0.5) * T2B - w2b.x, (d[1] + 0.5) * T2B - w2b.y) < 46) {
        if (b[0] === "w2b_hub") return { label: "Enter Undergrid Control Hub", go: () => showJournal("relays") };
        if (b[0] === "w2b_ripper") return { label: "Enter Chrome-Fox Outfitter", go: outfitter };
        if (b[0] === "w2b_maglev") return { label: "Board Maglev Express", go: showMap };
        if (b[0] === "w2b_shrine") return { label: "Digital Fox Shrine", go: () => openDigitalShrineUI({ w2b, todayStr: today(), api, page, sayToast }) };
        if (b[0] === "w2b_synth") return { label: "Enter Synth-Wheel Club", go: () => openSynthWheelUI({ s, w2b, api, page, sayToast }) };
        if (b[0] === "w2b_lab") return { label: "Enter Bio-Hackers Lab", go: () => openHackLabUI({ s, w2b, api, page, sayToast }) };
        if (b[0] === "w2b_archive") return { label: "Enter Holo-Museum", go: () => openHoloMuseumUI({ w2b, api, page, sayToast }) };
        if (b[0] === "w2b_bounty") return { label: "Net-Runner Bounty Board", go: () => openNetBountyUI({ s, w2b, api, page, addXp }) };
        if (b[0] === "w2b_labyrinth") return { label: "Breach Firewall Maze", go: () => openFirewallUI({ s, w2b, api, page, closePage, addXp }) };
        if (b[0] === "w2b_arena") return { label: "Enter Neon Duel Arena", go: () => openNeonArenaUI({ s, w2b, api, page, addXp }) };
        if (b[0] === "w2b_villa") return { label: "Enter Penthouse Pod", go: () => openPenthouseUI({ s, w2b, api, page, sayToast }) };
        if (b[0] === "w2b_dock") return { label: "Sub-Canal Salvage Dive", go: () => openSalvageDiveUI({ w2b, api, page, sayToast }) };
        if (b[0] === "w2b_deck") return { label: "Play Data-Card Clash", go: () => openCyberCardsUI({ w2b, api, page }) };
        if (b[0] === "w2b_arcade") return { label: "Play Pixel-Fox Arcade", go: () => openArcadeUI({ s, w2b, api, page, addXp }) };
        if (b[0] === "w2b_ramen") return { label: "Order Midnight Ramen", go: () => openRamenUI({ s, w2b, api, page, sayToast, speedBuffCb: (sec) => { w2b.speedUntil = Date.now() + sec * 1000; } }) };
        if (b[0] === "w2b_forge") return { label: "Enter Plasma Weld-Shop", go: () => openPlasmaWeldUI({ s, w2b, api, page, addXp }) };
        return { label: `Inspect ${b[6]}`, go: () => say(null, `${b[6]} — humming at full neon voltage.`) };
      }
    }
    if (facingWater()) return { label: "Cast cyber-line", go: fishGame };
    return null;
  }

  const digNow = () => {
    const now2 = performance.now();
    if (now2 < digAt || busy()) return;
    digAt = now2 + 400;
    digHereW2b({ map, w2b, todayStr: today(), api, burst, sayToast, hud, addXp });
  };

  const resize = () => {
    const r = host.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    c.width = cw * dpr; c.height = ch * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    zoom = cw < 700 ? 1.05 : cw > 1500 ? 1.65 : 1.35;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  function drawMini() {
    const mw = miniC.width, mh = miniC.height;
    miniG.fillStyle = "#070a14";
    miniG.fillRect(0, 0, mw, mh);
    for (let y = 0; y < H2B; y += 4) {
      for (let x = 0; x < W2B; x += 4) {
        const v = map.g[y * W2B + x];
        miniG.fillStyle = W2B_COLORS[v] || "#0b0e1a";
        miniG.fillRect((x / W2B) * mw, (y / H2B) * mh, 2, 2);
      }
    }
    for (const r of W2B_RELAYS) {
      miniG.fillStyle = w2b.lit[r.id] ? "#7bff5f" : "#ff3ea5";
      miniG.fillRect((r.x / W2B) * mw - 1.5, (r.y / H2B) * mh - 1.5, 3, 3);
    }
    miniG.fillStyle = "#38f6ff";
    miniG.beginPath();
    miniG.arc((w2b.x / T2B / W2B) * mw, (w2b.y / T2B / H2B) * mh, 3.2, 0, 7);
    miniG.fill();
  }
  drawMini();

  function update(dt, now) {
    if (fishing) fishing.tick(dt);
    if (activeEvent) {
      activeEvent.left -= dt;
      if (activeEvent.left <= 0) { activeEvent = null; sayToast("Neon Data-Surge ended."); }
    }
    let ax = 0, ay = 0;
    if (!busy()) {
      if (keys.has("a") || keys.has("ArrowLeft")) ax--;
      if (keys.has("d") || keys.has("ArrowRight")) ax++;
      if (keys.has("w") || keys.has("ArrowUp")) ay--;
      if (keys.has("s") || keys.has("ArrowDown")) ay++;
      if (joy && Math.hypot(joy.x, joy.y) > 0.18) { ax = joy.x; ay = joy.y; }
    }
    moving = !!(ax || ay);
    if (moving) {
      const m = Math.max(1, Math.hypot(ax, ay));
      const flyMul = w2b.fly ? 2.2 : 1;
      const bootsMul = w2b.charms?.boots2b ? 1.3 : 1;
      const ramenMul = (w2b.speedUntil || 0) > Date.now() ? 1.35 : 1;
      const v = (keys.has("Shift") ? 350 : 220) * (w2b.ride && !w2b.fly ? 1.6 : 1) * flyMul * bootsMul * ramenMul * dt;
      const nx = w2b.x + (ax / m) * v, ny = w2b.y + (ay / m) * v;
      if (w2b.fly) {
        if (nx > T2B && nx < (W2B - 1) * T2B) w2b.x = nx;
        if (ny > T2B && ny < (H2B - 1) * T2B) w2b.y = ny;
      } else if (w2b.boat) {
        const canSub = (px, py) => {
          const tx = Math.floor(px / T2B), ty = Math.floor(py / T2B);
          return tx > 0 && ty > 0 && tx < W2B - 1 && ty < H2B - 1 && (map.g[ty * W2B + tx] === TILE.canal || !map.solid[ty * W2B + tx]);
        };
        if (canSub(nx, w2b.y)) w2b.x = nx;
        if (canSub(w2b.x, ny)) w2b.y = ny;
      } else {
        if (!blocked(nx, w2b.y)) w2b.x = nx;
        if (!blocked(w2b.x, ny)) w2b.y = ny;
      }
      dir = Math.abs(ax) > Math.abs(ay) ? (ax < 0 ? "left" : "right") : ay < 0 ? "up" : "down";
      step += dt * 13;
    }

    critters.update(dt, blocked);
    wildPets.update(dt, now);

    // Collect Data Shards
    const reach = w2b.charms?.magnet2b ? 56 : 28;
    let gotShard = 0;
    for (const sh of map.shards) {
      if (!w2b.shards[sh.id] && Math.abs((sh.x + 0.5) * T2B - w2b.x) < reach && Math.abs((sh.y + 0.5) * T2B - w2b.y) < reach) {
        w2b.shards[sh.id] = 1;
        api.addMon(6);
        addXp(10);
        burst((sh.x + 0.5) * T2B, (sh.y + 0.5) * T2B, 10);
        gotShard++;
      }
    }
    if (gotShard) { api.ping("blip"); checkAch(); hud(); }

    // Collect Cyber-Relics
    for (const rel of map.relics) {
      const rInfo = W2B_RELICS[rel.idx];
      if (rInfo && !w2b.relics[rInfo[0]] && Math.hypot((rel.x + 0.5) * T2B - w2b.x, (rel.y + 0.5) * T2B - w2b.y) < 30) {
        w2b.relics[rInfo[0]] = 1;
        api.addMon(70);
        addXp(45);
        burst((rel.x + 0.5) * T2B, (rel.y + 0.5) * T2B, 28);
        api.ping("done");
        checkAch();
        sayToast(`Found Cyber-Relic: ${rInfo[1]}! (+70 mon)`);
      }
    }

    // Companion Cyber-Drone
    droneX += (w2b.x - 24 - droneX) * Math.min(1, dt * 5);
    droneY += (w2b.y - 18 - droneY) * Math.min(1, dt * 5);

    // Sector banner
    const reg = w2bRegionAt(Math.floor(w2b.x / T2B), Math.floor(w2b.y / T2B));
    if (reg !== region) {
      region = reg;
      w2b.visited[reg] = 1;
      bannerEl.textContent = W2B_REGIONS[reg]?.[0] || reg;
      bannerEl.hidden = false;
      bannerT = now + 2600;
    }
    if (bannerT && now > bannerT) { bannerEl.hidden = true; bannerT = 0; }
    if (toastT && now > toastT) { toastEl.hidden = true; toastT = 0; }

    target = busy() ? null : findTarget();
    if (target) { promptEl.textContent = `${target.label} [E]`; promptEl.hidden = false; }
    else promptEl.hidden = true;

    for (const sp of sparks) { sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.life -= dt * 1.8; }
    sparks = sparks.filter((sp) => sp.life > 0);

    while (rain.length < 75) rain.push({ x: Math.random() * cw, y: Math.random() * ch, v: 260 + Math.random() * 180, c: Math.random() < 0.5 ? "rgba(56,246,255,0.28)" : "rgba(255,62,165,0.24)" });
    for (const rn of rain) { rn.y += rn.v * dt; rn.x -= 40 * dt; if (rn.y > ch) { rn.y = -12; rn.x = Math.random() * (cw + 80); } }

    if (now - saveT > 6000) { saveT = now; api.save(); }
  }

  function render(now) {
    const vw = cw / zoom, vh = ch / zoom;
    camX = Math.max(0, Math.min(W2B * T2B - vw, w2b.x - vw / 2));
    camY = Math.max(0, Math.min(H2B * T2B - vh, w2b.y - vh / 2));

    g.fillStyle = "#060812";
    g.fillRect(0, 0, cw, ch);
    g.save();
    g.scale(zoom, zoom);
    g.translate(-camX, -camY);

    const x0 = Math.max(0, Math.floor(camX / T2B) - 1);
    const y0 = Math.max(0, Math.floor(camY / T2B) - 1);
    const x1 = Math.min(W2B - 1, Math.ceil((camX + vw) / T2B) + 1);
    const y1 = Math.min(H2B - 1, Math.ceil((camY + vh) / T2B) + 1);

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const sp = tiles[map.g[y * W2B + x]];
        if (sp) g.drawImage(sp, x * T2B, y * T2B);
      }
    }

    // Data Shards
    for (const sh of map.shards) {
      if (w2b.shards[sh.id] || sh.x < x0 || sh.x > x1 || sh.y < y0 || sh.y > y1) continue;
      const sx = (sh.x + 0.5) * T2B, sy = (sh.y + 0.5) * T2B + Math.sin(now / 260 + sh.x) * 3;
      const col = ["#38f6ff", "#ff3ea5", "#7bff5f"][sh.kind];
      g.fillStyle = col;
      g.beginPath(); g.moveTo(sx, sy - 6); g.lineTo(sx + 5, sy); g.lineTo(sx, sy + 6); g.lineTo(sx - 5, sy); g.closePath(); g.fill();
    }

    // Cyber-Relics
    for (const rel of map.relics) {
      const rInfo = W2B_RELICS[rel.idx];
      if (!rInfo || w2b.relics[rInfo[0]] || rel.x < x0 || rel.x > x1 || rel.y < y0 || rel.y > y1) continue;
      const rx = (rel.x + 0.5) * T2B, ry = (rel.y + 0.5) * T2B + Math.sin(now / 320) * 3;
      g.strokeStyle = "#ffe066"; g.lineWidth = 2;
      g.strokeRect(rx - 6, ry - 6, 12, 12);
      g.fillStyle = "rgba(255,224,102,0.45)";
      g.fillRect(rx - 4, ry - 4, 8, 8);
    }

    // Return Gate & Cyber Terminal
    g.strokeStyle = "#38f6ff"; g.lineWidth = 2.5;
    g.beginPath(); g.arc(returnGate.x, returnGate.y, 16 + Math.sin(now / 250) * 2, 0, 7); g.stroke();
    g.fillStyle = "rgba(56,246,255,0.22)"; g.fill();
    g.fillStyle = "#ff3ea5"; g.fillRect(cyberSpot.x - 8, cyberSpot.y - 12, 16, 20);

    // Buildings (Neon Cyberpunk Architecture)
    for (const b of W2B_BUILDINGS) {
      if (b[1] + b[3] < x0 || b[1] > x1 || b[2] + b[4] < y0 || b[2] > y1) continue;
      const bx = b[1] * T2B, by = b[2] * T2B, bw = b[3] * T2B, bh = b[4] * T2B;
      drawBuilding(g, { x: b[1], y: b[2], w: b[3], h: b[4], style: b[5], name: b[6] }, 0.72, now);
      g.fillStyle = "rgba(8, 12, 26, 0.42)";
      g.fillRect(bx, by, bw, bh);
      g.strokeStyle = "#38f6ff";
      g.lineWidth = 1.6;
      g.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
      g.fillStyle = "#ff3ea5";
      g.fillRect(bx + 6, by - 3, bw - 12, 3);
      g.fillStyle = "rgba(7, 10, 20, 0.85)";
      g.fillRect(bx + 4, by + 4, bw - 8, 12);
      g.fillStyle = "#38f6ff";
      g.font = "700 8px system-ui";
      g.textAlign = "center";
      g.fillText(b[6].slice(0, 18), bx + bw / 2, by + 13);
    }

    // Holographic Grid Relays
    for (const rel of relays) {
      if (rel.r.x < x0 - 2 || rel.r.x > x1 + 2 || rel.r.y < y0 - 2 || rel.r.y > y1 + 2) continue;
      const on = !!w2b.lit[rel.r.id];
      const col = on ? "#7bff5f" : "#ff3ea5";
      if (on) {
        const beam = g.createLinearGradient(0, rel.y - 90, 0, rel.y);
        beam.addColorStop(0, "rgba(123,255,95,0)");
        beam.addColorStop(1, "rgba(123,255,95,0.28)");
        g.fillStyle = beam;
        g.fillRect(rel.x - 8, rel.y - 90, 16, 90);
      }
      g.fillStyle = "#162038";
      g.fillRect(rel.x - 5, rel.y - 26, 10, 26);
      g.strokeStyle = col;
      g.lineWidth = 1.5;
      g.strokeRect(rel.x - 5, rel.y - 26, 10, 26);
      g.fillStyle = col;
      g.beginPath(); g.arc(rel.x, rel.y - 29, 6 + Math.sin(now / 180) * 1.5, 0, 7); g.fill();
    }

    critters.draw(g, now);
    const wildSprites = [];
    wildPets.draw(g, wildSprites, w2b.x, w2b.y, vw, vh, now);
    wildSprites.sort((a, b) => a[0] - b[0]).forEach(([, draw]) => draw());

    // NPCs
    for (const p of people) {
      if (p.x < (x0 - 2) * T2B || p.x > (x1 + 2) * T2B || p.y < (y0 - 2) * T2B || p.y > (y1 + 2) * T2B) continue;
      const bob = Math.sin(now / 420 + p.tw) * 1.5;
      if (p.img.complete) g.drawImage(p.img, p.x - 16, p.y - 34 + bob, 32, 44);
      g.fillStyle = "rgba(7,10,20,0.8)";
      g.fillRect(p.x - 30, p.y + 12, 60, 13);
      g.fillStyle = "#38f6ff";
      g.font = "700 9px system-ui";
      g.textAlign = "center";
      g.fillText(p.n[1], p.x, p.y + 21);
    }

    // Player Fox + Traversal Effects + Cyber-Drone
    if (w2b.boat) {
      g.strokeStyle = "#38f6ff"; g.lineWidth = 2;
      g.beginPath(); g.ellipse(w2b.x, w2b.y + 8, 18, 8, 0, 0, 7); g.stroke();
    } else if (w2b.ride) {
      g.fillStyle = "#ff3ea5";
      g.fillRect(w2b.x - 14, w2b.y + 9, 28, 4);
      g.fillStyle = "#38f6ff";
      g.fillRect(w2b.x - 10, w2b.y + 12, 20, 2);
    }
    if (w2b.fly) {
      g.fillStyle = "rgba(56,246,255,0.45)";
      g.beginPath(); g.arc(w2b.x - 8, w2b.y + 10, 4 + Math.random() * 2, 0, 7); g.fill();
      g.beginPath(); g.arc(w2b.x + 8, w2b.y + 10, 4 + Math.random() * 2, 0, 7); g.fill();
    }
    api.drawFox(g, w2b.x, w2b.y, dir, step, api.fur, api.tails, s.hat, now, moving);
    g.fillStyle = "#38f6ff";
    g.beginPath(); g.arc(droneX, droneY + Math.sin(now / 220) * 4, 5, 0, 7); g.fill();

    if (fishing?.biting()) {
      g.fillStyle = "#ffe066";
      g.font = "900 18px system-ui";
      g.textAlign = "center";
      g.fillText("!", w2b.x, w2b.y - 32);
    }

    for (const sp of sparks) {
      g.globalAlpha = Math.max(0, sp.life);
      g.fillStyle = sp.c;
      g.fillRect(sp.x - 2, sp.y - 2, 4, 4);
    }
    g.globalAlpha = 1;
    g.restore();

    // Neon atmospheric tint + synth rain
    if (w2b.time === "neon") {
      g.fillStyle = "rgba(8, 10, 28, 0.22)";
      g.fillRect(0, 0, cw, ch);
    } else if (w2b.time === "dusk") {
      g.fillStyle = "rgba(48, 12, 56, 0.18)";
      g.fillRect(0, 0, cw, ch);
    }
    g.lineWidth = 1.2;
    for (const rn of rain) {
      g.strokeStyle = rn.c;
      g.beginPath(); g.moveTo(rn.x, rn.y); g.lineTo(rn.x - 3, rn.y + 12); g.stroke();
    }
  }

  function frame(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt, now);
    render(now);
    if (now - miniT > 200) { miniT = now; drawMini(); }
    raf = requestAnimationFrame(frame);
  }

  const keys = new Set();
  const onKey = (e) => {
    if (!host.isConnected || e.metaKey || e.ctrlKey || e.altKey || document.querySelector(".modal") || e.target.matches?.("input,textarea,select")) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === "Tab") return;
    e.stopPropagation();
    if (k === "Escape") { e.preventDefault(); if (!pageEl.hidden) closePage(); else if (!talkEl.hidden) closeTalk(); else api.leave(); return; }
    if (fishing && (k === "e" || k === " " || k === "Enter")) { e.preventDefault(); if (!e.repeat) fishing.hit(); return; }
    if (!talkEl.hidden) { if (k === "e" || k === "1") { e.preventDefault(); talkEl.querySelector("[data-o]")?.click(); } return; }
    if (!pageEl.hidden) { if (k === "j" || k === "m" || k === "b") { e.preventDefault(); closePage(); } return; }
    if (["w", "a", "s", "d", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Shift"].includes(k)) { e.preventDefault(); keys.add(k); return; }
    if (k === "e" || k === " " || k === "Enter") { e.preventDefault(); if (!e.repeat && target) target.go(); }
    else if (k === "j") showJournal("relays");
    else if (k === "l") openEventsUI({ w2b, api, page, sayToast, activeEvent, startEvent: () => { activeEvent = { name: "Neon Data-Surge", left: 60 }; } });
    else if (k === "c") openDerbyUI({ s, w2b, api, page, addXp });
    else if (k === "x") openBourseUI({ s, w2b, api, page, sayToast });
    else if (k === "m") showMap();
    else if (k === "b") showBag();
    else if (k === "g") digNow();
    else if (k === "r") { w2b.ride = !w2b.ride; sayToast(w2b.ride ? "Hoverboard engaged!" : "Hoverboard stowed."); }
    else if (k === "v") { w2b.fly = !w2b.fly; sayToast(w2b.fly ? "Jetpack online!" : "Jetpack landed."); }
    else if (k === "u") { w2b.boat = !w2b.boat; sayToast(w2b.boat ? "Cyber-Sub deployed!" : "Cyber-Sub docked."); }
  };
  const onUp = (e) => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  const onBlur = () => keys.clear();
  document.addEventListener("keydown", onKey, true);
  document.addEventListener("keyup", onUp, true);
  addEventListener("blur", onBlur);

  host.querySelectorAll("[data-h]").forEach((btn) => {
    btn.onclick = () => {
      const h = btn.dataset.h;
      if (h === "journal") showJournal("relays");
      else if (h === "events") openEventsUI({ w2b, api, page, sayToast, activeEvent, startEvent: () => { activeEvent = { name: "Neon Data-Surge", left: 60 }; } });
      else if (h === "derby") openDerbyUI({ s, w2b, api, page, addXp });
      else if (h === "bourse") openBourseUI({ s, w2b, api, page, sayToast });
      else if (h === "map") showMap();
      else if (h === "bag") showBag();
      else if (h === "dig") digNow();
      else if (h === "ride") { w2b.ride = !w2b.ride; sayToast(w2b.ride ? "Hoverboard engaged!" : "Hoverboard stowed."); }
      else if (h === "fly") { w2b.fly = !w2b.fly; sayToast(w2b.fly ? "Jetpack online!" : "Jetpack landed."); }
      else if (h === "boat") { w2b.boat = !w2b.boat; sayToast(w2b.boat ? "Cyber-Sub deployed!" : "Cyber-Sub docked."); }
      else if (h === "time") { const modes = ["neon", "dusk", "clear"]; w2b.time = modes[(modes.indexOf(w2b.time) + 1) % modes.length]; hud(); }
      else if (h === "leave") api.leave();
    };
  });
  promptEl.onclick = () => target?.go();
  host.querySelector("#w2b-act").onclick = () => { if (fishing) fishing.hit(); else target?.go(); };

  const pad = host.querySelector("#w2b-pad");
  const knob = pad.querySelector("i");
  const setJoy = (e) => {
    const r = pad.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const len = Math.hypot(dx, dy);
    const s2 = len > 1 ? 1 / len : 1;
    joy = { x: dx * s2, y: dy * s2 };
    knob.style.transform = `translate(${joy.x * 24}px, ${joy.y * 24}px)`;
  };
  pad.onpointerdown = (e) => { pad.setPointerCapture(e.pointerId); setJoy(e); };
  pad.onpointermove = (e) => { if (joy) setJoy(e); };
  pad.onpointerup = pad.onpointercancel = () => { joy = null; knob.style.transform = ""; };

  hud();
  raf = requestAnimationFrame(frame);
  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    document.removeEventListener("keydown", onKey, true);
    document.removeEventListener("keyup", onUp, true);
    removeEventListener("blur", onBlur);
    api.save();
  };
}
