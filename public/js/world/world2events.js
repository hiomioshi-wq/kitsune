// Kitsune World 2 Live Overworld Events: 24 bespoke Astral Canopy events, 4 Sky-Current seasons,
// Star-Horn summoning, Charter Medal-Hunting, Sky-Caravan Merchant shop, directional compass arrow, and Gold trophies.
import { settings } from "../store.js";
import { W2, H2, T2, W2_TILES as TILE, W2_RELICS } from "./world2data.js";

export const W2_EVENTS = {
  starfall:            { name: "Star-Mote Cascade",      blurb: "Catch falling golden star-motes as they touch down (+4 mon each)", time: 32, tiers: [8, 15, 24], unit: "motes" },
  comets:              { name: "Comet-Shard Barrage",    blurb: "Dodge red impact rings and scoop up glowing Aurora Shards", time: 36, tiers: [7, 13, 20], unit: "shards" },
  stag:                { name: "The Celestial Stag",     blurb: "Sprint, ride, or glide to tag the nine-antlered stag 3 times!", time: 45, tiers: [1, 2, 3], unit: "tags" },
  fissures:            { name: "Void-Edge Fissures",     blurb: "Stand inside each Void Fissure to seal it while banishing shades", time: 55, tiers: [1, 2, 3], unit: "sealed" },
  procession:          { name: "Bell-Chime Procession",  blurb: "Stay inside the marching Star-Bells' golden resonance ring", time: 40, tiers: [14, 24, 33], unit: "seconds" },
  airship:             { name: "Sky-Caravan Trader",     blurb: "Follow the arrow to Captain Kaelen's Sky-Barge before lift-off", time: 60, tiers: [1, 1, 1], unit: "reached" },
  lostwisp:            { name: "Lost Star-Familiar",     blurb: "Find the lost baby Star-Wisp and escort it to the nearest keeper", time: 75, tiers: [1, 2, 3], unit: "rating" },
  aurorabloom:         { name: "Aurora Ribbon Surge",    blurb: "Sweep through drifting polar ribbons before they dissolve (+5 mon)", time: 35, tiers: [10, 17, 25], unit: "ribbons" },
  gears:               { name: "Runaway Brass Beetles",  blurb: "Tag Master Cogsworth's escaped clockwork beetles (+5 mon)", time: 38, tiers: [8, 14, 20], unit: "beetles" },
  pearltide:           { name: "Coral Crown Pearl-Tide", blurb: "Pop drifting reef bubbles — golden pearls score 3 pts!", time: 36, tiers: [8, 15, 23], unit: "points" },
  sakuragale:          { name: "Eternal Sakura Gale",    blurb: "Chain blossom whirls quickly for rising combo mon!", time: 36, tiers: [10, 18, 26], unit: "petals" },
  prism:               { name: "Moon-Glass Prisms",      blurb: "Catch falling mirror prisms — every 3rd refracts double mon!", time: 35, tiers: [7, 13, 19], unit: "prisms" },
  phoenix:             { name: "Phoenix Ember-Rain",     blurb: "Gather molten Caldera feathers — each grants +6 mon & +5 XP", time: 35, tiers: [8, 14, 21], unit: "feathers" },
  kelplanterns:        { name: "Kelp-Sea Lantern Drift", blurb: "Catch bioluminescent sea-lanterns before they rise away", time: 40, tiers: [7, 13, 19], unit: "lanterns" },
  postflight:          { name: "Sky-Ferry Mail Drop",    blurb: "Chain wind-blown astral letters without letting any escape!", time: 40, tiers: [3, 6, 10], unit: "letters" },
  frostchimes:         { name: "Glacier Ice-Chimes",     blurb: "Ring crystallizing frost-spires before they thaw (+5 mon)", time: 36, tiers: [8, 14, 21], unit: "chimes" },
  lotusboats:          { name: "Jade Lotus Regatta",     blurb: "Collect drifting jade lotus-boats carrying twin-world wishes", time: 40, tiers: [6, 11, 16], unit: "boats" },
  miragechests:        { name: "Saffron Mirage Chests",  blurb: "Open blinking desert chests — radiant chests score 3 pts!", time: 38, tiers: [7, 13, 20], unit: "points" },
  constellation_spark: { name: "Living Constellation",   blurb: "Touch the highlighted golden star (#1–#5) in order for 3× points!", time: 40, tiers: [9, 17, 26], unit: "points" },
  omega_anomaly:       { name: "Omega Singularity",      blurb: "Dodge gravity pulses and harvest orbiting Omega Sparks (+8 mon)", time: 38, tiers: [7, 13, 19], unit: "sparks" },
  steppekites:         { name: "Celestial Steppe Kites", blurb: "Catch Zephyr's runaway wind-kites across the canopy (+5 mon)", time: 38, tiers: [7, 12, 18], unit: "kites" },
  abyssorbs:           { name: "Abyssal Trench Pearls",  blurb: "Harvest bobbing bioluminescent trench-spheres (Queens = 2 pts)", time: 36, tiers: [8, 15, 22], unit: "points" },
  bellecho:            { name: "Resonant Bell-Echoes",   blurb: "Step onto harmonic tuning forks as their golden rings peak!", time: 42, tiers: [5, 9, 14], unit: "resonances" },
  meteorswarm:         { name: "Twin-World Star-Shower", blurb: "Catch paired blue Foxfire & gold Star-Motes raining together!", time: 35, tiers: [10, 18, 27], unit: "stars" },
  cybermonday:         { name: "Cyber Monday Holo-Drop", blurb: "Neon holo-cubes rain across World 2 — magenta doorbusters score 3 pts!", time: 36, tiers: [8, 15, 24], unit: "points" },
};

export const W2_CURRENTS = [
  { id: "starfall", name: "🌠 Starfall Current", desc: "Star-Mote Cascade, Comet-Shards, Living Constellation, Omega Singularity, Stag & Star-Shower", pool: ["starfall", "comets", "constellation_spark", "omega_anomaly", "stag", "meteorswarm"] },
  { id: "tide",     name: "🌊 Tide & Reef Current", desc: "Pearl-Tide, Kelp Lanterns, Lotus Regatta, Glacier Chimes, Aurora Surge & Trench Pearls", pool: ["pearltide", "kelplanterns", "lotusboats", "frostchimes", "aurorabloom", "abyssorbs"] },
  { id: "forge",    name: "⚙️ Forge & Gale Current", desc: "Brass Beetles, Phoenix Rain, Mail Drop, Mirage Chests, Sky-Caravan, Steppe Kites & Cyber Holo-Drop", pool: ["gears", "phoenix", "postflight", "miragechests", "airship", "steppekites", "cybermonday"] },
  { id: "mythic",   name: "🌸 Mythic & Rift Current", desc: "Void Fissures, Bell Procession, Sakura Gale, Moon-Glass Prisms, Lost Wisp & Bell-Echoes", pool: ["fissures", "procession", "sakuragale", "prism", "lostwisp", "bellecho"] },
];

const IDS = Object.keys(W2_EVENTS);
const HORN_CD = 60;

const LOTUS_WISHES = [
  "A jade petal reads: 'From Hollow Pine to Starfall — may both lanterns stay warm.'",
  "A lotus-boat hums: 'Sent from Coral Crown Pier; bound for whoever needs fair wind.'",
  "Ink on silk: 'If found in Ring 6, tell the Infinity Sovereign the tea is ready.'",
  "A folded wish: 'May the Sixty Star-Bells answer the Nine Country Lanterns.'",
  "Signed by Sumi: 'Steeped under nine moons, sailed under two worlds.'",
];

const KELP_NOTES = [
  "Sunken Library slip: 'Book #409 overdue by three centuries. Seaweed bookmark intact.'",
  "Archivist Fin's stamp: 'PLEASE DO NOT READ WHILE SUBMERGED IN MAGMA.'",
  "Waterproof margin note: 'The kelp glows brighter whenever someone turns a page.'",
  "Sunken catalog card: 'Filed under T for Tide, Twice-Borrowed, and Waterproof.'",
];

const PRISM_WHISPERS = [
  "Moon-Glass reflection: 'Your fox has nine shadows in the Citadel, all smiling.'",
  "A prism chimes: 'Light travels instant between World 1 and World 2.'",
  "Refracted note: 'Archivist Selene wagers 20 mon you'll catch the next shard too!'",
  "Mirror facet: 'Double gleam! Moon-Glass pays twice on every third catch!'",
];

const KITE_TAGS = [
  "Kite tag: 'Property of Wind-Kite Tower — Celestial Steppe gusts won again!'",
  "Zephyr's scribble: 'If this reaches Aurora Fjord, send back wool mittens!'",
  "Ribbon note: 'Built for steady breeze; currently experiencing heroic adventure.'",
];

export function createW2Events(o) {
  const { s, w2, map, people, host, page, closePage, sayToast, burst, hud, addXp, api, blocked, fireworksCb } = o;
  const st = (w2.events ||= {});
  st.done ??= 0;
  st.best ||= {};
  st.current ||= "";
  st.currentDay ||= "";
  st.milestones ||= {};

  let E = null;
  let el = null;
  let nextAt = performance.now() + 55000;
  let hornAt = 0;
  let hudT = 0;
  let clock = 0;

  const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const dist = (a, b, x, y) => Math.hypot(a - x, b - y);

  const okTile = (x, y) => {
    const X = Math.floor(x / T2), Y = Math.floor(y / T2);
    if (X <= 1 || Y <= 1 || X >= W2 - 2 || Y >= H2 - 2) return false;
    const i = Y * W2 + X;
    if (w2.fly) return true;
    if (w2.boat && map.g[i] === TILE.water) return true;
    return !map.solid[i] && !blocked(x, y);
  };

  const spot = (cx, cy, r0, r1) => {
    for (let n = 0; n < 95; n++) {
      const a = Math.random() * 6.28318;
      const r = (r0 + Math.random() * (r1 - r0)) * T2;
      const x = (Math.floor((cx + Math.cos(a) * r) / T2) + 0.5) * T2;
      const y = (Math.floor((cy + Math.sin(a) * r) / T2) + 0.5) * T2;
      if (okTile(x, y)) return [x, y];
    }
    return [cx, cy];
  };

  const starShape = (g, x, y, r, col = "#ffe36e", stroke = "#5a4310") => {
    g.fillStyle = col;
    g.strokeStyle = stroke;
    g.lineWidth = 1.5;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const q = i % 2 ? r * 0.45 : r;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      i ? g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    g.closePath();
    g.fill();
    g.stroke();
  };

  const label = (g, text, x, y, col = "#fff4d6") => {
    g.font = "800 11px system-ui";
    g.textAlign = "center";
    const w = g.measureText(text).width + 10;
    g.fillStyle = "rgba(15,14,28,0.9)";
    g.fillRect(x - w / 2, y - 12, w, 16);
    g.fillStyle = col;
    g.fillText(text, x, y);
  };

  const pop = (x, y, n = 14) => burst(x, y, n);

  const MAKE = {
    starfall(e) {
      const list = [];
      let sp = 0;
      return {
        update(dt) {
          sp -= dt;
          if (sp <= 0 && list.length < 15) {
            sp = 0.52;
            const [x, y] = spot(e.cx, e.cy, 1, 9);
            list.push({ x, y, h: 280, life: 8.5 });
          }
          for (const q of list) {
            q.h = Math.max(0, q.h - 320 * dt);
            q.life -= dt;
            if (!q.got && q.h < 42 && dist(q.x, q.y, w2.x, w2.y) < 42) {
              q.got = true;
              e.score++;
              api.addMon(4);
              pop(q.x, q.y, 12);
              api.ping("choice");
            }
          }
          for (let i = list.length - 1; i >= 0; i--) if (list[i].got || list[i].life <= 0) list.splice(i, 1);
        },
        draw(g, th, now) {
          for (const q of list) {
            th.push([q.y + 4, () => {
              g.fillStyle = "rgba(255,220,100,0.28)";
              g.beginPath(); g.ellipse(q.x, q.y + 8, 15, 6, 0, 0, 7); g.fill();
              starShape(g, q.x, q.y - q.h - Math.sin(now / 170) * 2, 11, "#ffd84d");
            }]);
          }
        },
        aim: () => list.filter((q) => q.h < 60).sort((a, b) => dist(a.x, a.y, w2.x, w2.y) - dist(b.x, b.y, w2.x, w2.y))[0] || list[0],
      };
    },

    comets(e) {
      const rocks = [], shards = [];
      let sp = 0.35;
      return {
        update(dt) {
          sp -= dt;
          if (sp <= 0) {
            sp = 0.58;
            const a = Math.random() * 6.283, r = 32 + Math.random() * 190;
            rocks.push({ x: w2.x + Math.cos(a) * r, y: w2.y + Math.sin(a) * r, t: 1.2 });
          }
          for (const m of rocks) {
            m.t -= dt;
            if (m.t <= 0 && !m.hit) {
              m.hit = true;
              api.ping("blip");
              pop(m.x, m.y, 12);
              if (dist(m.x, m.y, w2.x, w2.y) < 42) {
                if (e.score > 0) e.score--;
                sayToast("Comet blast! Dodging leaves intact shards.");
              } else if (okTile(m.x, m.y)) {
                shards.push({ x: m.x, y: m.y, life: 9.5, col: Math.random() < 0.5 ? "#7fe8ff" : "#ff8fd0" });
              }
            }
          }
          for (let i = rocks.length - 1; i >= 0; i--) if (rocks[i].hit) rocks.splice(i, 1);
          for (const q of shards) {
            q.life -= dt;
            if (!q.got && dist(q.x, q.y, w2.x, w2.y) < 38) {
              q.got = true;
              e.score++;
              api.addMon(5);
              pop(q.x, q.y, 10);
              api.ping("choice");
            }
          }
          for (let i = shards.length - 1; i >= 0; i--) if (shards[i].got || shards[i].life <= 0) shards.splice(i, 1);
        },
        draw(g, th) {
          for (const m of rocks) {
            const k = 1 - m.t / 1.2;
            g.fillStyle = `rgba(255,70,90,${0.14 + k * 0.28})`;
            g.strokeStyle = "#ff4f6a";
            g.lineWidth = 2;
            g.beginPath(); g.ellipse(m.x, m.y, 42, 24, 0, 0, 7); g.fill(); g.stroke();
            th.push([m.y + 2, () => {
              g.fillStyle = "#ff9a3c"; g.strokeStyle = "#4a1a10"; g.lineWidth = 2;
              g.beginPath(); g.arc(m.x, m.y - (1 - k) * 220, 11, 0, 7); g.fill(); g.stroke();
            }]);
          }
          for (const q of shards) {
            th.push([q.y + 5, () => {
              g.fillStyle = q.col; g.strokeStyle = "#162a44"; g.lineWidth = 2;
              g.beginPath();
              g.moveTo(q.x, q.y - 13); g.lineTo(q.x + 9, q.y - 2); g.lineTo(q.x + 3, q.y + 8); g.lineTo(q.x - 7, q.y + 6); g.lineTo(q.x - 9, q.y - 3);
              g.closePath(); g.fill(); g.stroke();
            }]);
          }
        },
        aim: () => [...shards].sort((a, b) => dist(a.x, a.y, w2.x, w2.y) - dist(b.x, b.y, w2.x, w2.y))[0],
      };
    },

    stag(e) {
      let [x, y] = spot(e.cx, e.cy, 6, 11), a = 0, safe = 0;
      return {
        update(dt) {
          safe -= dt;
          const d = dist(x, y, w2.x, w2.y);
          const v = (d < 260 ? 235 : 105) * dt;
          const base = d < 260 ? Math.atan2(y - w2.y, x - w2.x) : a + Math.sin(clock) * 0.8;
          for (const t of [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.8]) {
            const q = base + t, nx = x + Math.cos(q) * v, ny = y + Math.sin(q) * v;
            if (okTile(nx, ny)) { x = nx; y = ny; a = q; break; }
          }
          if (safe <= 0 && dist(x, y, w2.x, w2.y) < 38) {
            e.score++;
            safe = 1;
            api.addMon(25);
            pop(x, y, 28);
            api.ping("done");
            if (e.score >= 3) e.finish = true;
            else {
              [x, y] = spot(w2.x, w2.y, 7, 13);
              sayToast(`Tagged the Celestial Stag (${e.score}/3)! It bounds onward!`);
            }
          }
        },
        draw(g, th, now) {
          th.push([y + 12, () => {
            const b = Math.abs(Math.sin(now / 95)) * 4;
            g.fillStyle = "rgba(159,232,255,0.3)";
            g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill();
            g.fillStyle = "#e8f6ff"; g.strokeStyle = "#2b4a78"; g.lineWidth = 2;
            g.beginPath(); g.ellipse(x, y + 3 - b, 15, 10, 0, 0, 7); g.fill(); g.stroke();
            g.beginPath(); g.arc(x + 8, y - 9 - b, 7, 0, 7); g.fill(); g.stroke();
            g.strokeStyle = "#ffd84d"; g.lineWidth = 2.2;
            g.beginPath();
            g.moveTo(x + 6, y - 15 - b); g.lineTo(x + 2, y - 28 - b); g.moveTo(x + 4, y - 22 - b); g.lineTo(x - 3, y - 26 - b);
            g.moveTo(x + 10, y - 15 - b); g.lineTo(x + 15, y - 28 - b); g.moveTo(x + 13, y - 22 - b); g.lineTo(x + 20, y - 25 - b);
            g.stroke();
          }]);
        },
        aim: () => ({ x, y }),
      };
    },

    fissures(e) {
      const rifts = [0, 1, 2].map(() => { const [x, y] = spot(e.cx, e.cy, 4, 11); return { x, y, c: 0, done: false, sp: 1 }; });
      const foes = [];
      let swing = 0;
      e.focus = 100;
      return {
        update(dt) {
          for (const r of rifts) {
            if (r.done) continue;
            if (dist(r.x, r.y, w2.x, w2.y) < 78) {
              r.c += dt / 2.8;
              if (r.c >= 1) {
                r.done = true;
                e.score++;
                api.addMon(20);
                pop(r.x, r.y, 28);
                api.ping("done");
                if (e.score >= 3) e.finish = true;
              }
            }
            r.sp -= dt;
            if (r.sp <= 0 && foes.length < 9) { r.sp = 2.5; foes.push({ x: r.x, y: r.y }); }
          }
          for (const f of foes) {
            const L = dist(w2.x, w2.y, f.x, f.y) || 1;
            f.x += ((w2.x - f.x) / L) * 84 * dt;
            f.y += ((w2.y - f.y) / L) * 84 * dt;
            if (L < 22) { f.dead = true; e.focus -= 12; api.ping("blip"); }
          }
          swing -= dt;
          if (swing <= 0) {
            const t = foes.find((f) => !f.dead && dist(f.x, f.y, w2.x, w2.y) < 66);
            if (t) { swing = 0.4; t.dead = true; pop(t.x, t.y, 8); }
          }
          for (let i = foes.length - 1; i >= 0; i--) if (foes[i].dead) foes.splice(i, 1);
          if (e.focus <= 0) { e.focus = 0; e.finish = true; }
        },
        draw(g, th, now) {
          for (const r of rifts) if (!r.done) th.push([r.y + 8, () => {
            const q = 1 + Math.sin(now / 170) * 0.1;
            g.fillStyle = "rgba(18,10,44,0.92)"; g.strokeStyle = "#7fd0ff"; g.lineWidth = 3;
            g.beginPath(); g.ellipse(r.x, r.y, 16 * q, 30 * q, 0, 0, 7); g.fill(); g.stroke();
            g.strokeStyle = "#ffd84d"; g.lineWidth = 4;
            g.beginPath(); g.arc(r.x, r.y, 38, -Math.PI / 2, -Math.PI / 2 + r.c * 6.283); g.stroke();
            g.strokeStyle = "rgba(159,232,255,0.28)"; g.lineWidth = 1.5;
            g.beginPath(); g.arc(r.x, r.y, 78, 0, 7); g.stroke();
          }]);
          for (const f of foes) th.push([f.y + 8, () => {
            g.fillStyle = "#2b2450"; g.strokeStyle = "#7fd0ff"; g.lineWidth = 1.8;
            g.beginPath(); g.arc(f.x, f.y - 4, 10, 0, 7); g.fill(); g.stroke();
            g.fillStyle = "#ff70a8";
            g.beginPath(); g.arc(f.x - 3, f.y - 5, 2, 0, 7); g.arc(f.x + 3, f.y - 5, 2, 0, 7); g.fill();
          }]);
        },
        aim: () => rifts.filter((r) => !r.done).sort((a, b) => dist(a.x, a.y, w2.x, w2.y) - dist(b.x, b.y, w2.x, w2.y))[0],
      };
    },

    procession(e) {
      const pts = [0, 1, 2, 3, 4].map((i) => spot(e.cx, e.cy, 4 + i * 4, 8 + i * 4));
      pts.unshift([e.cx, e.cy]);
      let d = 0, dir = 1, x = pts[0][0], y = pts[0][1];
      return {
        update(dt) {
          d += dir * dt * 0.45;
          if (d >= pts.length - 1 || d <= 0) { d = Math.max(0, Math.min(pts.length - 1, d)); dir *= -1; }
          const i = Math.min(pts.length - 2, Math.floor(d)), k = d - i;
          x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k;
          y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k;
          if (dist(x, y, w2.x, w2.y) < 108) e.score += dt;
        },
        draw(g, th, now) {
          const inside = dist(x, y, w2.x, w2.y) < 108;
          g.fillStyle = inside ? "rgba(255,216,77,0.22)" : "rgba(127,208,255,0.1)";
          g.strokeStyle = inside ? "#ffd84d" : "rgba(127,208,255,0.55)";
          g.lineWidth = 2.5;
          g.beginPath(); g.arc(x, y, 108, 0, 7); g.fill(); g.stroke();
          for (let i = 0; i < 5; i++) {
            const a = now / 820 + i * 1.257, X = x + Math.cos(a) * 36, Y = y + Math.sin(a) * 22;
            th.push([Y + 8, () => {
              g.fillStyle = "#ffd84d"; g.strokeStyle = "#3a2608"; g.lineWidth = 2;
              g.beginPath(); g.arc(X, Y - 24, 9, Math.PI, 0); g.lineTo(X + 11, Y - 12); g.lineTo(X - 11, Y - 12); g.closePath(); g.fill(); g.stroke();
              g.fillStyle = "#fff4d6"; g.beginPath(); g.arc(X, Y - 10, 3, 0, 7); g.fill();
            }]);
          }
        },
        aim: () => ({ x, y }),
      };
    },

    airship(e) {
      const [x, y] = spot(e.cx, e.cy, 13, 22);
      return {
        update() {
          if (dist(x, y, w2.x, w2.y) < 62) { e.score = 1; e.finish = true; e.shop = true; }
        },
        draw(g, th, now) {
          th.push([y + 14, () => {
            const b = Math.sin(now / 420) * 4;
            g.fillStyle = "rgba(0,0,0,0.25)"; g.beginPath(); g.ellipse(x, y + 14, 34, 10, 0, 0, 7); g.fill();
            g.fillStyle = "#7a4a24"; g.strokeStyle = "#1c1624"; g.lineWidth = 2;
            g.beginPath(); g.moveTo(x - 32, y - 6 + b); g.lineTo(x + 32, y - 6 + b); g.lineTo(x + 22, y + 10 + b); g.lineTo(x - 22, y + 10 + b); g.closePath(); g.fill(); g.stroke();
            g.fillStyle = "#4a3288";
            g.beginPath(); g.ellipse(x, y - 30 + b, 36, 15, 0, 0, 7); g.fill(); g.stroke();
            g.fillStyle = "#ffd84d"; g.fillRect(x - 34, y - 32 + b, 68, 4);
            label(g, "Sky-Caravan Trader", x, y - 52 + b, "#ffd84d");
          }]);
        },
        aim: () => ({ x, y }),
      };
    },

    lostwisp(e) {
      const [x0, y0] = spot(e.cx, e.cy, 11, 19);
      let x = x0, y = y0, found = false;
      const home = [...people].sort((a, b) => dist(a.x, a.y, e.cx, e.cy) - dist(b.x, b.y, e.cx, e.cy))[0];
      e.home = home;
      return {
        get found() { return found; },
        update(dt) {
          if (!found) {
            if (dist(x, y, w2.x, w2.y) < 42) {
              found = true;
              api.ping("done");
              sayToast(`Found the baby Star-Wisp! Escort it to ${home?.n[2] || "its keeper"}!`);
            }
          } else {
            const L = dist(x, y, w2.x, w2.y);
            if (L > 34) { x += ((w2.x - x) / L) * Math.min(L - 34, 380 * dt); y += ((w2.y - y) / L) * Math.min(L - 34, 380 * dt); }
            if (home && dist(home.x, home.y, w2.x, w2.y) < 72) {
              e.score = e.left >= 30 ? 3 : e.left >= 14 ? 2 : 1;
              e.finish = true;
              pop(w2.x, w2.y, 26);
            }
          }
        },
        draw(g, th, now) {
          th.push([y + 10, () => {
            const b = Math.abs(Math.sin(now / 150)) * 4;
            g.fillStyle = "rgba(159,232,255,0.35)"; g.beginPath(); g.arc(x, y - 6 - b, 16, 0, 7); g.fill();
            g.fillStyle = "#9fe8ff"; g.strokeStyle = "#1c3252"; g.lineWidth = 2;
            g.beginPath(); g.arc(x, y - 6 - b, 9, 0, 7); g.fill(); g.stroke();
            if (!found) label(g, "Chirp! Help!", x, y - 24 - b, "#9fe8ff");
          }]);
          if (found && home) th.push([home.y + 15, () => starShape(g, home.x, home.y - 74, 11, "#7dff8a")]);
        },
        aim: () => (found ? home : { x, y }),
      };
    },

    aurorabloom(e) {
      const list = [];
      let sp = 0;
      return {
        update(dt) {
          sp -= dt;
          if (sp <= 0 && list.length < 15) {
            sp = 0.42;
            const [x, y] = spot(e.cx, e.cy, 2, 11), a = Math.random() * 6.283;
            list.push({ x, y, vx: Math.cos(a) * 36, vy: Math.sin(a) * 36, life: 8.5, c: ["#7fe8d0", "#c58bff", "#ff9fe8"][list.length % 3] });
          }
          for (const q of list) {
            q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt;
            if (!q.got && dist(q.x, q.y, w2.x, w2.y) < 42) {
              q.got = true; e.score++; api.addMon(5); pop(q.x, q.y, 12); api.ping("choice");
            }
          }
          for (let i = list.length - 1; i >= 0; i--) if (list[i].got || list[i].life <= 0) list.splice(i, 1);
        },
        draw(g, th, now) {
          for (const q of list) th.push([q.y + 6, () => {
            const b = Math.sin(now / 200 + q.x) * 4;
            g.fillStyle = q.c + "55"; g.beginPath(); g.ellipse(q.x, q.y - 10 + b, 18, 9, 0.3, 0, 7); g.fill();
            g.fillStyle = q.c; g.beginPath(); g.ellipse(q.x, q.y - 10 + b, 9, 4.5, 0.3, 0, 7); g.fill();
          }]);
        },
        aim: () => [...list].sort((a, b) => dist(a.x, a.y, w2.x, w2.y) - dist(b.x, b.y, w2.x, w2.y))[0],
      };
    },

    gears(e) {
      const list = Array.from({ length: 20 }, () => {
        const [x, y] = spot(e.cx, e.cy, 3, 12);
        return { x, y, vx: (Math.random() < 0.5 ? -1 : 1) * 64, vy: (Math.random() - 0.5) * 42 };
      });
      return {
        update(dt) {
          for (const q of list) {
            const nx = q.x + q.vx * dt, ny = q.y + q.vy * dt;
            if (okTile(nx, ny)) { q.x = nx; q.y = ny; } else { q.vx *= -1; q.vy *= -1; }
            if (!q.got && dist(q.x, q.y, w2.x, w2.y) < 38) {
              q.got = true; e.score++; api.addMon(5); pop(q.x, q.y, 10); api.ping("choice");
            }
          }
          for (let i = list.length - 1; i >= 0; i--) if (list[i].got) list.splice(i, 1);
          if (!list.length) e.finish = true;
        },
        draw(g, th, now) {
          for (const q of list) th.push([q.y + 8, () => {
            g.save(); g.translate(q.x, q.y - 4); g.rotate(now / 160);
            g.fillStyle = "#e0a23a"; g.strokeStyle = "#3a2408"; g.lineWidth = 2;
            g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.stroke();
            for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; g.fillRect(Math.cos(a) * 8 - 2, Math.sin(a) * 8 - 2, 4, 4); }
            g.fillStyle = "#7fe8ff"; g.beginPath(); g.arc(0, 0, 3.5, 0, 7); g.fill();
            g.restore();
          }]);
        },
        aim: () => [...list].sort((a, b) => dist(a.x, a.y, w2.x, w2.y) - dist(b.x, b.y, w2.x, w2.y))[0],
      };
    },

    pearltide(e) {
      const list = Array.from({ length: 16 }, (_, i) => {
        const [x, y] = spot(e.cx, e.cy, 2, 11), a = Math.random() * 6.283;
        return { x, y, vx: Math.cos(a) * 32, vy: Math.sin(a) * 32, gold: i % 4 === 0 };
      });
      return {
        update(dt) {
          for (const q of list) {
            q.x += q.vx * dt; q.y += q.vy * dt;
            if (dist(q.x, q.y, e.cx, e.cy) > 12 * T2) { q.vx *= -1; q.vy *= -1; }
            if (!q.got && dist(q.x, q.y, w2.x, w2.y) < 40) {
              q.got = true;
              e.score += q.gold ? 3 : 1;
              api.addMon(q.gold ? 15 : 5);
              pop(q.x, q.y - 12, q.gold ? 22 : 10);
              api.ping("choice");
            }
          }
          for (let i = list.length - 1; i >= 0; i--) if (list[i].got) list.splice(i, 1);
          if (!list.length) e.finish = true;
        },
        draw(g, th, now) {
          for (const q of list) th.push([q.y + 8, () => {
            const y = q.y - 18 + Math.sin(now / 280 + q.x) * 4;
            g.fillStyle = q.gold ? "rgba(255,216,77,0.75)" : "rgba(159,232,255,0.6)";
            g.strokeStyle = q.gold ? "#ffd84d" : "#ffffff"; g.lineWidth = 2;
            g.beginPath(); g.arc(q.x, y, q.gold ? 13 : 11, 0, 7); g.fill(); g.stroke();
            g.fillStyle = "#fff"; g.beginPath(); g.arc(q.x - 4, y - 4, 3, 0, 7); g.fill();
          }]);
        },
        aim: () => [...list].sort((a, b) => dist(a.x, a.y, w2.x, w2.y) - dist(b.x, b.y, w2.x, w2.y))[0],
      };
    },

    sakuragale(e) {
      const list = [];
      let sp = 0, combo = 0, comboT = 0;
      return {
        update(dt) {
          sp -= dt;
          if (comboT > 0) comboT -= dt; else combo = 0;
          if (sp <= 0 && list.length < 16) {
            sp = 0.34;
            const [x, y] = spot(e.cx, e.cy, 2, 10), a = Math.random() * 6.283;
            list.push({ x, y, vx: Math.cos(a) * 44, vy: Math.sin(a) * 44, life: 7.5, p: Math.random() * 6 });
          }
          for (const q of list) {
            q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt;
            if (!q.got && dist(q.x, q.y, w2.x, w2.y) < 40) {
              q.got = true;
              e.score++;
              combo = Math.min(8, combo + 1);
              comboT = 3.2;
              const pay = 4 + combo * 2;
              api.addMon(pay);
              pop(q.x, q.y, 12);
              api.ping("choice");
              if (combo >= 4 && combo % 2 === 0) sayToast(`Sakura Combo ×${combo}! +${pay} mon`);
            }
          }
          for (let i = list.length - 1; i >= 0; i--) if (list[i].got || list[i].life <= 0) list.splice(i, 1);
        },
        draw(g, th, now) {
          for (const q of list) th.push([q.y + 6, () => {
            const b = Math.sin(now / 170 + q.p) * 4;
            g.fillStyle = "rgba(255,168,212,0.35)"; g.beginPath(); g.arc(q.x, q.y - 10 + b, 13, 0, 7); g.fill();
            g.fillStyle = "#ff9fd0"; g.strokeStyle = "#6e2448"; g.lineWidth = 1.5;
            for (let i = 0; i < 5; i++) {
              const a = now / 260 + (i * 6.283) / 5;
              g.beginPath(); g.ellipse(q.x + Math.cos(a) * 6, q.y - 10 + b + Math.sin(a) * 6, 4.5, 2.5, a, 0, 7); g.fill(); g.stroke();
            }
          }]);
        },
        aim: () => [...list].sort((a, b) => dist(a.x, a.y, w2.x, w2.y) - dist(b.x, b.y, w2.x, w2.y))[0],
      };
    },

    prism(e) {
      const list = [];
      let sp = 0;
      return {
        update(dt) {
          sp -= dt;
          if (sp <= 0 && list.length < 13) {
            sp = 0.54;
            const [x, y] = spot(e.cx, e.cy, 1, 9);
            list.push({ x, y, h: 260, life: 8 });
          }
          for (const q of list) {
            q.h = Math.max(0, q.h - 310 * dt);
            q.life -= dt;
            if (!q.got && q.h < 42 && dist(q.x, q.y, w2.x, w2.y) < 40) {
              q.got = true;
              e.score++;
              const dbl = e.score % 3 === 0;
              const pay = dbl ? 12 : 5;
              api.addMon(pay);
              pop(q.x, q.y, dbl ? 24 : 10);
              api.ping("choice");
              if (dbl) sayToast(PRISM_WHISPERS[Math.floor(Math.random() * PRISM_WHISPERS.length)]);
            }
          }
          for (let i = list.length - 1; i >= 0; i--) if (list[i].got || list[i].life <= 0) list.splice(i, 1);
        },
        draw(g, th, now) {
          for (const q of list) th.push([q.y + 4, () => {
            g.fillStyle = "rgba(220,200,255,0.28)"; g.beginPath(); g.ellipse(q.x, q.y + 8, 14, 5, 0, 0, 7); g.fill();
            const y = q.y - q.h - Math.sin(now / 160 + q.x) * 2;
            starShape(g, q.x, y, 10, "#e4dcff", "#3a2a68");
          }]);
        },
        aim: () => list.filter((q) => q.h < 60).sort((a, b) => dist(a.x, a.y, w2.x, w2.y) - dist(b.x, b.y, w2.x, w2.y))[0] || list[0],
      };
    },

    phoenix(e) {
      const list = [];
      let sp = 0;
      return {
        update(dt) {
          sp -= dt;
          if (sp <= 0 && list.length < 14) {
            sp = 0.48;
            const [x, y] = spot(e.cx, e.cy, 1, 9);
            list.push({ x, y, h: 250, life: 7.5 });
          }
          for (const q of list) {
            q.h = Math.max(0, q.h - 235 * dt);
            q.life -= dt;
            if (!q.got && q.h < 42 && dist(q.x, q.y, w2.x, w2.y) < 40) {
              q.got = true;
              e.score++;
              api.addMon(6);
              addXp(5);
              pop(q.x, q.y, 14);
              api.ping("choice");
            }
          }
          for (let i = list.length - 1; i >= 0; i--) if (list[i].got || list[i].life <= 0) list.splice(i, 1);
        },
        draw(g, th, now) {
          for (const q of list) th.push([q.y + 4, () => {
            const y = q.y - q.h - Math.sin(now / 160 + q.x) * 3;
            g.fillStyle = "rgba(255,120,40,0.28)"; g.beginPath(); g.arc(q.x, y, 13, 0, 7); g.fill();
            g.fillStyle = "#ff8a3a"; g.strokeStyle = "#5a1c08"; g.lineWidth = 1.6;
            g.beginPath(); g.ellipse(q.x, y, 5, 11, 0.35, 0, 7); g.fill(); g.stroke();
            g.fillStyle = "#ffd84d"; g.beginPath(); g.arc(q.x, y - 3, 2.5, 0, 7); g.fill();
          }]);
        },
        aim: () => list.filter((q) => q.h < 70).sort((a, b) => dist(a.x, a.y, w2.x, w2.y) - dist(b.x, b.y, w2.x, w2.y))[0] || list[0],
      };
    },

    kelplanterns(e) {
      const list = [];
      let sp = 0;
      return {
        update(dt) {
          sp -= dt;
          if (sp <= 0 && list.length < 11) {
            sp = 0.58;
            const [x, y] = spot(e.cx, e.cy, 2, 10);
            list.push({ x, y, h: 8, life: 9.5 });
          }
          for (const q of list) {
            q.h += 17 * dt;
            q.life -= dt;
            if (!q.got && dist(q.x, q.y, w2.x, w2.y) < 42) {
              q.got = true;
              e.score++;
              api.addMon(5);
              pop(q.x, q.y - q.h, 14);
              api.ping("choice");
              if (Math.random() < 0.28) sayToast(KELP_NOTES[Math.floor(Math.random() * KELP_NOTES.length)]);
            }
          }
          for (let i = list.length - 1; i >= 0; i--) if (list[i].got || list[i].life <= 0) list.splice(i, 1);
        },
        draw(g, th, now) {
          for (const q of list) th.push([q.y + 8, () => {
            const y = q.y - q.h - Math.sin(now / 240 + q.x) * 3;
            g.fillStyle = "#48e8c8"; g.strokeStyle = "#103a38"; g.lineWidth = 2;
            g.beginPath(); g.ellipse(q.x, y, 10, 13, 0, 0, 7); g.fill(); g.stroke();
            g.fillStyle = "#e8fff8"; g.beginPath(); g.arc(q.x, y + 2, 4, 0, 7); g.fill();
          }]);
        },
        aim: () => [...list].sort((a, b) => dist(a.x, a.y, w2.x, w2.y) - dist(b.x, b.y, w2.x, w2.y))[0],
      };
    },

    postflight(e) {
      const list = [];
      let chain = 0;
      const drop = () => {
        const [x, y] = spot(e.cx, e.cy, 2, 8), a = Math.random() * 6.283;
        list.push({ x, y, vx: Math.cos(a) * 46, vy: Math.sin(a) * 46, life: 10, p: Math.random() * 6 });
      };
      drop();
      return {
        update(dt) {
          let blown = false;
          for (const q of list) {
            q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt;
            if (!q.got && dist(q.x, q.y, w2.x, w2.y) < 42) {
              q.got = true;
              const pay = 8 + chain * 5;
              e.score++;
              chain++;
              api.addMon(pay);
              pop(q.x, q.y, 12);
              api.ping("choice");
              sayToast(`Sky-Ferry chain ${chain} — +${pay} mon!`);
            }
          }
          for (let i = list.length - 1; i >= 0; i--) {
            if (list[i].got || list[i].life <= 0) {
              if (!list[i].got) blown = true;
              list.splice(i, 1);
            }
          }
          if (blown) { chain = 0; sayToast("A parcel blew off course — chain reset!"); }
          if (!list.length) drop();
        },
        draw(g, th, now) {
          for (const q of list) th.push([q.y + 6, () => {
            const b = Math.sin(now / 200 + q.p) * 4;
            g.save(); g.translate(q.x, q.y - 10 + b); g.rotate(Math.sin(now / 260 + q.p) * 0.18);
            g.fillStyle = "#fff4d6"; g.strokeStyle = "#2b3a68"; g.lineWidth = 1.6;
            g.fillRect(-11, -7, 22, 14); g.strokeRect(-11, -7, 22, 14);
            g.fillStyle = "#ffd84d"; g.beginPath(); g.arc(0, 1, 3, 0, 7); g.fill();
            g.restore();
          }]);
        },
        aim: () => list[0],
      };
    },

    frostchimes(e) {
      const list = [];
      let sp = 0;
      return {
        update(dt) {
          sp -= dt;
          if (sp <= 0 && list.length < 13) {
            sp = 0.48;
            const [x, y] = spot(e.cx, e.cy, 2, 10);
            list.push({ x, y, life: 8 });
          }
          for (const q of list) {
            q.life -= dt;
            if (!q.got && dist(q.x, q.y, w2.x, w2.y) < 40) {
              q.got = true; e.score++; api.addMon(5); pop(q.x, q.y, 12); api.ping("choice");
            }
          }
          for (let i = list.length - 1; i >= 0; i--) if (list[i].got || list[i].life <= 0) list.splice(i, 1);
        },
        draw(g, th, now) {
          for (const q of list) th.push([q.y + 8, () => {
            const b = Math.sin(now / 220 + q.x) * 2;
            g.fillStyle = "#bfeeff"; g.strokeStyle = "#24547a"; g.lineWidth = 2;
            g.beginPath(); g.moveTo(q.x, q.y - 24 + b); g.lineTo(q.x + 9, q.y - 4 + b); g.lineTo(q.x, q.y + 4 + b); g.lineTo(q.x - 9, q.y - 4 + b); g.closePath(); g.fill(); g.stroke();
          }]);
        },
        aim: () => [...list].sort((a, b) => dist(a.x, a.y, w2.x, w2.y) - dist(b.x, b.y, w2.x, w2.y))[0],
      };
    },

    lotusboats(e) {
      const list = [];
      let sp = 0;
      return {
        update(dt) {
          sp -= dt;
          if (sp <= 0 && list.length < 10) {
            sp = 0.72;
            const [x, y] = spot(e.cx, e.cy, 2, 11), a = Math.random() * 6.283;
            list.push({ x, y, vx: Math.cos(a) * 26, vy: Math.sin(a) * 26, life: 11, p: Math.random() * 6 });
          }
          for (const q of list) {
            q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt;
            if (!q.got && dist(q.x, q.y, w2.x, w2.y) < 42) {
              q.got = true; e.score++; api.addMon(6); pop(q.x, q.y, 12); api.ping("choice");
              if (Math.random() < 0.4) sayToast(LOTUS_WISHES[Math.floor(Math.random() * LOTUS_WISHES.length)]);
            }
          }
          for (let i = list.length - 1; i >= 0; i--) if (list[i].got || list[i].life <= 0) list.splice(i, 1);
        },
        draw(g, th, now) {
          for (const q of list) th.push([q.y + 8, () => {
            const b = Math.sin(now / 240 + q.p) * 2.5;
            g.fillStyle = "#5ad890"; g.strokeStyle = "#184a2c"; g.lineWidth = 1.6;
            g.beginPath(); g.ellipse(q.x, q.y + 2 + b, 13, 6, 0, 0, 7); g.fill(); g.stroke();
            g.fillStyle = "#ff9fd0"; g.beginPath(); g.arc(q.x, q.y - 4 + b, 6, 0, 7); g.fill();
            g.fillStyle = "#ffd84d"; g.beginPath(); g.arc(q.x, q.y - 7 + b, 3, 0, 7); g.fill();
          }]);
        },
        aim: () => [...list].sort((a, b) => dist(a.x, a.y, w2.x, w2.y) - dist(b.x, b.y, w2.x, w2.y))[0],
      };
    },

    miragechests(e) {
      const list = [];
      let sp = 0;
      return {
        update(dt) {
          sp -= dt;
          if (sp <= 0 && list.length < 9) {
            sp = 0.65;
            const [x, y] = spot(e.cx, e.cy, 2, 11);
            list.push({ x, y, life: 8, gold: Math.random() < 0.28 });
          }
          for (const q of list) {
            q.life -= dt;
            if (!q.got && dist(q.x, q.y, w2.x, w2.y) < 40) {
              q.got = true;
              e.score += q.gold ? 3 : 1;
              api.addMon(q.gold ? 25 : 10);
              pop(q.x, q.y, q.gold ? 24 : 12);
              api.ping(q.gold ? "done" : "choice");
              if (q.gold) sayToast("Radiant Mirage Chest! +25 mon & +3 pts!");
            }
          }
          for (let i = list.length - 1; i >= 0; i--) if (list[i].got || list[i].life <= 0) list.splice(i, 1);
        },
        draw(g, th, now) {
          for (const q of list) th.push([q.y + 8, () => {
            g.globalAlpha = 0.68 + Math.sin(now / 180 + q.x) * 0.25;
            g.fillStyle = q.gold ? "#ffd84d" : "#b8742a"; g.strokeStyle = "#2c1a08"; g.lineWidth = 2;
            g.fillRect(q.x - 11, q.y - 10, 22, 16); g.strokeRect(q.x - 11, q.y - 10, 22, 16);
            g.fillStyle = "#fff4d6"; g.fillRect(q.x - 3, q.y - 4, 6, 5);
            g.globalAlpha = 1;
          }]);
        },
        aim: () => [...list].sort((a, b) => dist(a.x, a.y, w2.x, w2.y) - dist(b.x, b.y, w2.x, w2.y))[0],
      };
    },

    constellation_spark(e) {
      let nodes = [], nextIdx = 1;
      const spawnSet = () => {
        nextIdx = 1;
        nodes = [1, 2, 3, 4, 5].map((num) => {
          const [x, y] = spot(w2.x, w2.y, 3, 10);
          return { num, x, y, got: false };
        });
      };
      spawnSet();
      return {
        update() {
          for (const n of nodes) {
            if (n.got) continue;
            if (dist(n.x, n.y, w2.x, w2.y) < 40) {
              n.got = true;
              if (n.num === nextIdx) {
                e.score += 3;
                nextIdx++;
                api.addMon(15);
                pop(n.x, n.y, 20);
                api.ping("done");
              } else {
                e.score += 1;
                api.addMon(4);
                pop(n.x, n.y, 8);
                api.ping("choice");
              }
            }
          }
          if (nodes.every((n) => n.got) || !nodes.some((n) => !n.got && n.num === nextIdx)) {
            if (nodes.every((n) => n.got)) spawnSet();
            else nextIdx = Math.min(...nodes.filter((n) => !n.got).map((n) => n.num));
          }
        },
        draw(g, th, now) {
          const rem = nodes.filter((n) => !n.got);
          g.strokeStyle = "rgba(159,232,255,0.4)"; g.lineWidth = 2;
          g.beginPath();
          rem.forEach((n, i) => (i ? g.lineTo(n.x, n.y - 10) : g.moveTo(n.x, n.y - 10)));
          g.stroke();
          for (const n of rem) th.push([n.y + 8, () => {
            const on = n.num === nextIdx;
            starShape(g, n.x, n.y - 10 + Math.sin(now / 180 + n.num) * 3, on ? 14 : 10, on ? "#ffd84d" : "#9fe8ff");
            label(g, `#${n.num}`, n.x, n.y - 26, on ? "#ffd84d" : "#ffffff");
          }]);
        },
        aim: () => nodes.find((n) => !n.got && n.num === nextIdx) || nodes.find((n) => !n.got),
      };
    },

    omega_anomaly(e) {
      const [cx, cy] = spot(e.cx, e.cy, 2, 5);
      const orbs = Array.from({ length: 8 }, (_, i) => ({ a: (i * 6.283) / 8, r: 95 + (i % 3) * 48 }));
      let pulse = 0;
      return {
        update(dt) {
          pulse = (pulse + dt * 55) % 150;
          if (Math.abs(dist(cx, cy, w2.x, w2.y) - pulse) < 12 && pulse > 30) {
            // gentle pushback
          }
          for (const o of orbs) {
            o.a += dt * (o.r < 120 ? 1.5 : -1.1);
            const ox = cx + Math.cos(o.a) * o.r, oy = cy + Math.sin(o.a) * o.r;
            if (dist(ox, oy, w2.x, w2.y) < 38) {
              e.score++;
              api.addMon(8);
              addXp(8);
              pop(ox, oy, 16);
              api.ping("choice");
              o.a += Math.PI * 0.85;
              o.r = 85 + Math.random() * 115;
            }
          }
        },
        draw(g, th) {
          g.strokeStyle = "rgba(197,139,255,0.45)"; g.lineWidth = 2.5;
          g.beginPath(); g.arc(cx, cy, pulse, 0, 7); g.stroke();
          th.push([cy + 8, () => {
            g.fillStyle = "#1c1038"; g.strokeStyle = "#ff70d8"; g.lineWidth = 3;
            g.beginPath(); g.arc(cx, cy - 10, 18, 0, 7); g.fill(); g.stroke();
          }]);
          for (const o of orbs) {
            const ox = cx + Math.cos(o.a) * o.r, oy = cy + Math.sin(o.a) * o.r;
            th.push([oy + 6, () => starShape(g, ox, oy - 8, 10, "#ff9fe8", "#3a1448")]);
          }
        },
        aim: () => ({ x: cx, y: cy }),
      };
    },

    steppekites(e) {
      const list = [];
      let sp = 0;
      return {
        update(dt) {
          sp -= dt;
          if (sp <= 0 && list.length < 12) {
            sp = 0.5;
            const [x, y] = spot(e.cx, e.cy, 2, 10), a = Math.random() * 6.283;
            list.push({ x, y, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, life: 8.5, p: Math.random() * 6, c: ["#ffd84d", "#7fe8ff", "#ff7a6a", "#b88cff"][list.length % 4] });
          }
          for (const q of list) {
            q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt;
            if (!q.got && dist(q.x, q.y, w2.x, w2.y) < 40) {
              q.got = true; e.score++; api.addMon(5); pop(q.x, q.y, 12); api.ping("choice");
              if (Math.random() < 0.32) sayToast(KITE_TAGS[Math.floor(Math.random() * KITE_TAGS.length)]);
            }
          }
          for (let i = list.length - 1; i >= 0; i--) if (list[i].got || list[i].life <= 0) list.splice(i, 1);
        },
        draw(g, th, now) {
          for (const q of list) th.push([q.y + 8, () => {
            const y = q.y - 26 + Math.sin(now / 210 + q.p) * 4;
            g.fillStyle = q.c; g.strokeStyle = "#2c1e10"; g.lineWidth = 2;
            g.beginPath(); g.moveTo(q.x, y - 15); g.lineTo(q.x + 11, y); g.lineTo(q.x, y + 15); g.lineTo(q.x - 11, y); g.closePath(); g.fill(); g.stroke();
          }]);
        },
        aim: () => [...list].sort((a, b) => dist(a.x, a.y, w2.x, w2.y) - dist(b.x, b.y, w2.x, w2.y))[0],
      };
    },

    abyssorbs(e) {
      const list = [];
      let sp = 0;
      return {
        update(dt) {
          sp -= dt;
          if (sp <= 0 && list.length < 13) {
            sp = 0.48;
            const [x, y] = spot(e.cx, e.cy, 2, 11), a = Math.random() * 6.283;
            list.push({ x, y, vx: Math.cos(a) * 30, vy: Math.sin(a) * 30, life: 9, queen: Math.random() < 0.25 });
          }
          for (const q of list) {
            q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt;
            if (!q.got && dist(q.x, q.y, w2.x, w2.y) < 40) {
              q.got = true; e.score += q.queen ? 2 : 1; api.addMon(q.queen ? 12 : 6); pop(q.x, q.y, 14); api.ping("choice");
            }
          }
          for (let i = list.length - 1; i >= 0; i--) if (list[i].got || list[i].life <= 0) list.splice(i, 1);
        },
        draw(g, th, now) {
          for (const q of list) th.push([q.y + 6, () => {
            const b = Math.sin(now / 190 + q.x) * 3;
            g.fillStyle = q.queen ? "rgba(92,240,216,0.38)" : "rgba(90,150,255,0.3)";
            g.beginPath(); g.arc(q.x, q.y - 8 + b, q.queen ? 16 : 12, 0, 7); g.fill();
            g.fillStyle = q.queen ? "#5cf0d8" : "#6ca8ff";
            g.beginPath(); g.arc(q.x, q.y - 8 + b, q.queen ? 8 : 5.5, 0, 7); g.fill();
          }]);
        },
        aim: () => [...list].sort((a, b) => dist(a.x, a.y, w2.x, w2.y) - dist(b.x, b.y, w2.x, w2.y))[0],
      };
    },

    bellecho(e) {
      const forks = [0, 1, 2, 3].map((i) => {
        const [x, y] = spot(e.cx, e.cy, 4, 10);
        return { x, y, p: i * 0.25 };
      });
      return {
        update(dt) {
          for (const f of forks) {
            f.p = (f.p + dt * 0.55) % 1;
            if (f.p > 0.65 && dist(f.x, f.y, w2.x, w2.y) < 48) {
              e.score++;
              api.addMon(10);
              pop(f.x, f.y, 20);
              api.ping("done");
              const [nx, ny] = spot(w2.x, w2.y, 4, 10);
              f.x = nx; f.y = ny; f.p = 0;
            }
          }
        },
        draw(g, th) {
          for (const f of forks) {
            const peak = f.p > 0.65;
            g.strokeStyle = peak ? "#ffd84d" : "rgba(255,216,77,0.4)";
            g.lineWidth = peak ? 3.5 : 1.8;
            g.beginPath(); g.arc(f.x, f.y, 12 + f.p * 38, 0, 7); g.stroke();
            th.push([f.y + 8, () => {
              g.fillStyle = peak ? "#ffd84d" : "#8a9ab8"; g.strokeStyle = "#1c1828"; g.lineWidth = 2;
              g.fillRect(f.x - 4, f.y - 22, 8, 24); g.strokeRect(f.x - 4, f.y - 22, 8, 24);
            }]);
          }
        },
        aim: () => [...forks].sort((a, b) => b.p - a.p)[0],
      };
    },

    meteorswarm(e) {
      const list = [];
      let sp = 0;
      return {
        update(dt) {
          sp -= dt;
          if (sp <= 0 && list.length < 18) {
            sp = 0.36;
            const [x, y] = spot(e.cx, e.cy, 1, 10);
            list.push({ x, y, h: 250, life: 8, blue: list.length % 2 === 0 });
          }
          for (const q of list) {
            q.h = Math.max(0, q.h - 300 * dt);
            q.life -= dt;
            if (!q.got && q.h < 42 && dist(q.x, q.y, w2.x, w2.y) < 40) {
              q.got = true;
              e.score++;
              api.addMon(5);
              if (e.score % 2 === 0) addXp(10);
              pop(q.x, q.y, 12);
              api.ping("choice");
            }
          }
          for (let i = list.length - 1; i >= 0; i--) if (list[i].got || list[i].life <= 0) list.splice(i, 1);
        },
        draw(g, th, now) {
          for (const q of list) th.push([q.y + 4, () => {
            const y = q.y - q.h - Math.sin(now / 160 + q.x) * 2;
            starShape(g, q.x, y, 10, q.blue ? "#6cc8ff" : "#ffd84d", q.blue ? "#143458" : "#5a4310");
          }]);
        },
        aim: () => list.filter((q) => q.h < 60).sort((a, b) => dist(a.x, a.y, w2.x, w2.y) - dist(b.x, b.y, w2.x, w2.y))[0] || list[0],
      };
    },

    cybermonday(e) {
      const list = [];
      let sp = 0;
      return {
        update(dt) {
          sp -= dt;
          if (sp <= 0 && list.length < 15) {
            sp = 0.46;
            const [x, y] = spot(e.cx, e.cy, 1, 9);
            list.push({ x, y, h: 250, life: 8.5, mega: Math.random() < 0.26 });
          }
          for (const q of list) {
            q.h = Math.max(0, q.h - 290 * dt);
            q.life -= dt;
            if (!q.got && q.h < 42 && dist(q.x, q.y, w2.x, w2.y) < 40) {
              q.got = true;
              e.score += q.mega ? 3 : 1;
              const pay = q.mega ? 25 : 8;
              api.addMon(pay);
              addXp(q.mega ? 12 : 5);
              pop(q.x, q.y, q.mega ? 26 : 12);
              api.ping(q.mega ? "done" : "choice");
              if (q.mega) sayToast("⚡ Cyber Doorbuster Holo-Cube! +25 mon, +12 XP & +3 pts!");
            }
          }
          for (let i = list.length - 1; i >= 0; i--) if (list[i].got || list[i].life <= 0) list.splice(i, 1);
        },
        draw(g, th, now) {
          for (const q of list) th.push([q.y + 4, () => {
            g.fillStyle = q.mega ? "rgba(255,79,216,0.34)" : "rgba(0,240,255,0.28)";
            g.beginPath(); g.ellipse(q.x, q.y + 8, 15, 5, 0, 0, 7); g.fill();
            const y = q.y - q.h - Math.sin(now / 150 + q.x) * 2;
            g.fillStyle = q.mega ? "#ff4fd8" : "#0e1634";
            g.strokeStyle = q.mega ? "#ffd84d" : "#00f0ff";
            g.lineWidth = 2;
            g.fillRect(q.x - 11, y - 11, 22, 20);
            g.strokeRect(q.x - 11, y - 11, 22, 20);
            g.fillStyle = "#00f0ff";
            g.fillRect(q.x - 11, y - 2, 22, 3);
          }]);
        },
        aim: () => list.filter((q) => q.h < 60).sort((a, b) => dist(a.x, a.y, w2.x, w2.y) - dist(b.x, b.y, w2.x, w2.y))[0] || list[0],
      };
    },
  };

  function mountHud() {
    el?.remove();
    el = document.createElement("div");
    el.className = "ev-hud";
    el.style.top = "98px";
    el.innerHTML = `<div><strong id="w2ev-name"></strong><button type="button" id="w2ev-x" aria-label="Dismiss event">×</button></div><small id="w2ev-blurb"></small><span><b id="w2ev-score"></b><i id="w2ev-time"></i></span><em><u id="w2ev-bar"></u></em>`;
    host.appendChild(el);
    el.querySelector("#w2ev-name").textContent = W2_EVENTS[E.id].name;
    el.querySelector("#w2ev-blurb").textContent = W2_EVENTS[E.id].blurb;
    el.querySelector("#w2ev-x").onclick = () => {
      stop();
      sayToast("World 2 Event dismissed.");
      host.focus({ preventScroll: true });
    };
    paint();
  }

  function paint() {
    if (!el || !E) return;
    const d = W2_EVENTS[E.id];
    const next = d.tiers.find((t) => E.score < t);
    el.querySelector("#w2ev-score").textContent =
      E.id === "lostwisp" ? (E.logic.found ? `Escort to ${E.home?.n[2] || "keeper"}` : "Find the Star-Wisp")
      : E.id === "airship" ? "Follow golden arrow"
      : `${Math.floor(E.score)} ${d.unit}${next ? ` (next ${next})` : " (GOLD!)"}${E.id === "fissures" ? ` · focus ${Math.ceil(E.focus)}` : ""}`;
    el.querySelector("#w2ev-time").textContent = `${Math.ceil(E.left)}s`;
    el.querySelector("#w2ev-bar").style.width = `${Math.max(0, (E.left / d.time) * 100)}%`;
  }

  const stop = () => {
    el?.remove();
    el = null;
    E = null;
    nextAt = performance.now() + 85000 + Math.random() * 55000;
  };

  function pickEventId() {
    const cur = W2_CURRENTS.find((c) => c.id === st.current);
    const pool = cur && Math.random() < 0.8 ? cur.pool : IDS;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function start(id = pickEventId()) {
    if (E || !W2_EVENTS[id]) return false;
    const d = W2_EVENTS[id];
    E = { id, score: 0, left: d.time, cx: w2.x, cy: w2.y, finish: false };
    E.logic = MAKE[id](E);
    mountHud();
    api.ping("open");
    sayToast(`🌠 ${d.name}! ${d.blurb}`);
    return true;
  }

  function grantRandomRelics(n) {
    const names = [];
    for (let i = 0; i < n; i++) {
      const r = W2_RELICS[Math.floor(Math.random() * W2_RELICS.length)];
      w2.bag[r[0]] = (w2.bag[r[0]] || 0) + 1;
      names.push(r[1]);
    }
    return names;
  }

  function checkGoldMilestones() {
    const golds = IDS.filter((k) => st.best[k] === 3).length;
    if (golds >= 5 && !st.milestones.g5) {
      st.milestones.g5 = 1;
      api.addMon(350);
      api.giveHat("w2_horncap");
      api.giveFurn("w2_eventhorn");
      fireworksCb?.(5);
      sayToast("5 Event Golds! Unlocked Star-Horn Herald Cap & Astral Horn Pedestal (+350 mon)!");
    }
    if (golds >= 12 && !st.milestones.g12) {
      st.milestones.g12 = 1;
      api.addMon(750);
      api.giveHat("w2_cometmantle");
      api.giveFurn("w2_stagstatue");
      fireworksCb?.(7);
      sayToast("12 Event Golds! Unlocked Comet-Chaser Hood & Celestial Stag Figurine (+750 mon)!");
    }
    if (golds >= IDS.length && !st.milestones.gAll) {
      st.milestones.gAll = 1;
      api.addMon(2500);
      api.giveHat("w2_stormsovereign");
      api.giveFurn("w2_orrerygrand");
      fireworksCb?.(12);
      sayToast("ALL 24 WORLD 2 EVENTS GOLD! Astral Storm-Sovereign Crown + Grand Event Astrolabe + 2,500 mon!");
    }
  }

  function finish() {
    const e = E, d = W2_EVENTS[e.id], score = Math.floor(e.score);
    const tier = d.tiers.filter((t) => score >= t).length;
    const old = st.best[e.id] || 0;
    let cash = [0, 55, 105, 190][tier];
    if (e.id === "airship") cash = 40;
    if (tier > old) {
      for (let t = old + 1; t <= tier; t++) cash += [0, 65, 130, 260][t];
      st.best[e.id] = tier;
    }
    let relicNote = "";
    if (tier >= 1) {
      st.done++;
      api.addMon(cash);
      addXp(25 + tier * 25);
      if (tier >= 2) {
        const got = grantRandomRelics(tier === 3 ? 2 : 1);
        relicNote = ` · +${got.join(", ")}`;
      }
    }
    const msg = tier
      ? `${d.name}: ${["", "Bronze", "Silver", "Gold"][tier]}! +${cash} mon${relicNote}`
      : `${d.name} ended — no medal this time.`;
    const openShop = e.shop;
    stop();
    checkGoldMilestones();
    api.ping(tier ? "done" : "blip");
    api.save();
    hud();
    sayToast(msg);
    if (openShop) skyCaravanShop();
  }

  function skyCaravanShop() {
    const bought = {};
    const stock = [
      { id: "hat", name: "🎩 Sky-Captain Tricorne (World 1 & 2 Hat)", cost: 240, owned: () => s.hats?.includes("w2_caravantricorne"), buy: () => api.giveHat("w2_caravantricorne") },
      { id: "furn", name: "⛵ Model Sky-Caravan Barge (House Furniture)", cost: 220, owned: () => (s.furn?.w2_skybarge || 0) > 0, buy: () => api.giveFurn("w2_skybarge") },
      { id: "relics", name: "💎 Crate of 4 Assorted World 2 Relics", cost: 95, owned: () => false, buy: () => grantRandomRelics(4) },
      { id: "xp", name: "📜 Star-Navigator's Tome (+220 Astral XP)", cost: 110, owned: () => false, buy: () => addXp(220) },
      { id: "seal", name: "🔑 Terminus Seal + Horizon Prism", cost: 85, owned: () => false, buy: () => { w2.bag.sovereignkey = (w2.bag.sovereignkey || 0) + 1; w2.bag.horizonshard = (w2.bag.horizonshard || 0) + 1; } },
    ];
    const render = () => {
      page("Sky-Caravan Trader", `
        <p class="muted">Captain Kaelen's flagship merchant barge! Exclusive sky-goods before we lift anchor.</p>
        <div class="wd-goods">
          ${stock.map((it) => {
            const done = bought[it.id] || it.owned();
            return `<div><strong>${esc(it.name)}</strong><button class="btn btn-accent" type="button" data-cb="${it.id}" ${done || s.mon < it.cost ? "disabled" : ""}>${it.owned() ? "Owned ✓" : bought[it.id] ? "Bought ✓" : `Buy · ${it.cost} mon`}</button></div>`;
          }).join("")}
        </div>
      `, (el2) => {
        el2.querySelectorAll("[data-cb]").forEach((b) => (b.onclick = () => {
          const it = stock.find((x) => x.id === b.dataset.cb);
          if (!it || bought[it.id] || it.owned() || s.mon < it.cost) return;
          api.addMon(-it.cost);
          bought[it.id] = 1;
          it.buy();
          api.ping("done");
          api.save();
          hud();
          render();
        }));
      });
    };
    render();
  }

  function update(dt, canRun) {
    clock += dt;
    if (!canRun) return;
    if (!E) {
      if (performance.now() > nextAt) start();
      return;
    }
    const unhurried = settings.world?.unhurried || s.civic?.tailMods?.includes("calm");
    E.left -= dt * (unhurried ? 0.65 : 1);
    E.logic.update(dt);
    if (!E) return;
    if (E.finish || E.left <= 0) return finish();
    if ((hudT -= dt) <= 0) { hudT = 0.12; paint(); }
  }

  function draw(g, things, now, canRun) {
    if (E && canRun) E.logic.draw(g, things, now);
  }

  function overlay(g, canRun) {
    if (!E || !canRun) return;
    const t = E.logic.aim?.();
    if (!t) return;
    const d = dist(t.x, t.y, w2.x, w2.y);
    if (d < 70) return;
    const a = Math.atan2(t.y - w2.y, t.x - w2.x);
    const x = w2.x + Math.cos(a) * 62, y = w2.y - 8 + Math.sin(a) * 62;
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = "#ffd84d";
    g.strokeStyle = "#2b1c08";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(13, 0); g.lineTo(-7, -9); g.lineTo(-3, 0); g.lineTo(-7, 9);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }

  function openLog() {
    const left = Math.max(0, Math.ceil((hornAt - performance.now()) / 1000));
    const golds = IDS.filter((k) => st.best[k] === 3).length;
    const curBtns = W2_CURRENTS.map((c) => `
      <button type="button" class="btn${st.current === c.id ? " btn-accent" : ""}" data-cur="${c.id}" title="${esc(c.desc)}">${esc(c.name)}</button>
    `).join("");

    page(`World 2 Events · ${golds}/${IDS.length} Gold`, `
      <p class="muted">Live Astral Events break out across all 72 provinces! Sound the <strong>Star-Horn</strong> for free every 60s, attune an <strong>Astral Sky-Current</strong>, or Charter any specific event (35 mon). Completed: <strong>${st.done}</strong>.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:8px 0 12px">
        <button class="btn btn-accent" type="button" id="w2ev-horn" ${E || left ? "disabled" : ""}>${E ? "Event Running" : left ? `Star-Horn (${left}s)` : "📯 Sound Star-Horn (Free)"}</button>
        ${st.current ? `<button class="btn" type="button" id="w2ev-clearcur">Clear Sky-Current</button>` : ""}
      </div>
      <div style="margin-bottom:12px">
        <strong>Astral Sky-Current (80% Event Bias):</strong>
        <div class="wd-tabs" style="margin-top:6px">${curBtns}</div>
      </div>
      <p class="muted" style="margin-bottom:8px">🏆 <strong>Gold Milestones</strong>: 5 Golds → <em>Star-Horn Herald Cap &amp; Pedestal</em> · 12 Golds → <em>Comet-Chaser Hood &amp; Stag</em> · ${IDS.length} Golds → <em>Astral Storm-Sovereign Crown, Grand Astrolabe &amp; +2,500 mon</em>!</p>
      <div class="wd-goods">
        ${IDS.map((k) => {
          const d = W2_EVENTS[k], b = st.best[k] || 0;
          const med = ["No medal", "🥉 Bronze", "🥈 Silver", "🥇 Gold"][b];
          return `<div>
            <strong>${esc(d.name)}</strong>
            <span class="muted">${esc(d.blurb)}</span>
            <span style="font-weight:800;color:${["#9aa4b8", "#e0a26a", "#d8dde8", "#ffd84d"][b]}">${med}</span>
            <button class="btn" type="button" data-charter="${k}" ${E || s.mon < 35 ? "disabled" : ""}>Charter (35 mon)</button>
          </div>`;
        }).join("")}
      </div>
    `, (el2) => {
      const horn = el2.querySelector("#w2ev-horn");
      if (horn) horn.onclick = () => {
        if (E || performance.now() < hornAt) return;
        hornAt = performance.now() + HORN_CD * 1000;
        closePage();
        start();
      };
      const clr = el2.querySelector("#w2ev-clearcur");
      if (clr) clr.onclick = () => { st.current = ""; api.save(); openLog(); };
      el2.querySelectorAll("[data-cur]").forEach((b) => (b.onclick = () => {
        st.current = st.current === b.dataset.cur ? "" : b.dataset.cur;
        api.ping("choice");
        api.save();
        openLog();
      }));
      el2.querySelectorAll("[data-charter]").forEach((b) => (b.onclick = () => {
        const k = b.dataset.charter;
        if (E || s.mon < 35 || !W2_EVENTS[k]) return;
        api.addMon(-35);
        api.save();
        closePage();
        start(k);
      }));
    });
  }

  return {
    get active() { return !!E; },
    start,
    stop,
    update,
    draw,
    overlay,
    openLog,
    golds: () => IDS.filter((k) => st.best[k] === 3).length,
    total: () => IDS.length,
    done: () => st.done || 0,
  };
}
