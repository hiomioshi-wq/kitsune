// Unified Life module (merged from lifecore, lifeplay, living)
import { seriesKey } from "../store.js";
import { esc, today } from "../util.js";
import { AH, AW, newTide, stepTide } from "./talecore.js";

// --- Merged from lifecore.js ---
// Country Life rules for Kitsune World. No page code here.
export { hashStr as hash } from "../util.js";
export const rngFor = (k) => { let h = hash(k); return () => { h = (Math.imul(h ^ (h >>> 13), 1274126177) + 7) >>> 0; return h / 4294967296; }; };
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export const weekKey = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4 + 3 * 864e5) / (7 * 864e5));
export const moonPhase = (d = new Date()) => { const syn = 29.530588853, known = Date.UTC(2000, 0, 6, 18, 14), a = (((d.getTime() - known) / 864e5) % syn + syn) % syn, i = Math.floor((a / syn) * 8 + .5) % 8; return { age: a, i, name: ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"][i] }; };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], LEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const birthdayOf = (id) => { let n = hash("birthday" + id) % 365, m = 0; while (n >= LEN[m]) n -= LEN[m++]; return { m, d: n + 1, text: `${MONTHS[m]} ${n + 1}` }; };
export const isBirthday = (id, d = new Date()) => { const b = birthdayOf(id); return b.m === d.getMonth() && b.d === d.getDate(); };

// Flowers carry two genes for each of red, yellow and blue. Children inherit one from each parent.
export const SEEDS = { rose: ["Rose", [2, 0, 0]], daisy: ["Daisy", [0, 2, 0]], iris: ["Iris", [0, 0, 2]] };
export const flowerName = (g) => { const [r, y, b] = g, key = `${r}${y}${b}`, n = { "200": "Red Rose", "100": "Pink Rose", "020": "Golden Daisy", "010": "Cream Daisy", "002": "Blue Iris", "001": "Sky Iris", "220": "Ember Lily", "110": "Peach Poppy", "210": "Coral Poppy", "120": "Amber Lily", "202": "Violet Orchid", "101": "Lilac Orchid", "201": "Plum Orchid", "102": "Indigo Orchid", "022": "Sea Fern Bloom", "011": "Mint Bloom", "021": "Lime Bloom", "012": "Teal Bloom", "222": "Moonlit Lotus", "111": "Pearl Lotus", "000": "White Snowdrop" }[key]; return n || (r + y + b >= 5 ? "Starlight Lotus" : r + y + b >= 4 ? "Dawn Lotus" : "Wild Bloom"); };
export const flowerColor = (g) => `rgb(${90 + g[0] * 80},${90 + g[1] * 75 + (g[0] ? 0 : 10)},${90 + g[2] * 80})`;
export const glowing = (g) => g[0] + g[1] + g[2] >= 5;
const pass = (v, r) => (v === 2 ? 1 : v === 0 ? 0 : r() < .5 ? 1 : 0);
export const cross = (a, b, r = Math.random) => a.map((v, i) => pass(v, r) + pass(b[i], r));
export const FLOWER_TOTAL = 27;

export const HONEY = { village: "Pine Honey", shore: "Sea Lavender Honey", lake: "Lily Honey", peaks: "Snowberry Honey", clock: "Clover Honey", market: "Night Spice Honey", station: "Coal Smoke Honey", oz: "Emerald Honey", whiteback: "Glacier Honey", bamboo: "Bamboo Honey", sakura: "Blossom Honey", dunes: "Cactus Honey", mire: "Bog Myrtle Honey", caldera: "Ember Honey", isles: "Cloud Honey", capital: "Imperial Honey", coral: "Reef Blossom Honey", cavern: "Glowshroom Honey", glacier: "Starfall Honey" };
export const honeyFor = (region, crops = []) => { const base = HONEY[region] || "Wild Honey", top = crops[0]; return top ? `${top} ${base}` : base; };
export const brewFor = (crop) => { const n = crop[1], id = crop[0], kind = /tea/i.test(n) ? "Steeped Tea" : /strawberry|melon|pumpkin/i.test(n) ? "Cider" : /wheat|turnip|cabbage/i.test(n) ? "Ale" : /pepper/i.test(n) ? "Fire Tonic" : /foxglove/i.test(n) ? "Night Cordial" : "Press"; return { id: "brew-" + id, name: `${n.replace(/ leaf$/i, "")} ${kind}`, crop: id, need: 3, value: Math.round((crop[6] || 6) * 5.2), buff: 120 + Math.round((crop[6] || 6) * 8) }; };
export const FOSSILS = [["Ammonite", "Spiral shell from the first sea", 1], ["Trilobite", "Older than every lantern", 1], ["Fossil Fern", "A leaf pressed by a mountain", 1], ["Shark Tooth", "From something very large", 1], ["Ammonite Bookmark", "The shell of a snail that read", 1], ["Coprolite", "Somebody's business, 40 million years old", 1], ["Amber Gnat", "Still annoyed", 2], ["Saber Fang", "A long, curved tooth", 2], ["Fox Skull", "An ancestor with nine tail sockets", 2], ["Clay Tablet", "A delivery receipt, 3,000 years late", 2], ["Gargoyle Tooth", "Chipped off a roof in 1892", 2], ["Whisker Cast", "A nine-tail's first whisker, still pointing somewhere", 2], ["Mammoth Molar", "Dentistry has come a long way", 2], ["Bronze Bell", "Rings when no one is near", 3], ["Jade Seal", "Stamped for an emperor", 3], ["Whale Rib", "Found nowhere near the sea", 3], ["Coral Crown", "Grown around a ship's bell", 3], ["Starfall Meteorite", "Still warm in the palm", 3], ["Petrified Egg", "Something waited a very long time", 3], ["Dragon Vertebra", "Nobody wants to discuss it", 4], ["First Lantern Shard", "It is still warm", 4], ["Leviathan Jaw", "Hinged like a door", 4], ["Crystal Ammonite", "Hums when held to an ear", 4], ["The First Acorn", "Every forest is inside it", 4]];
export const rollFossil = (r = Math.random) => { const q = r(), t = q < .5 ? 1 : q < .8 ? 2 : q < .95 ? 3 : 4, l = FOSSILS.filter((f) => f[2] === t); return l[Math.floor(r() * l.length)]; };
export const TRUFFLES = [["Black Truffle", 45, .4], ["Porcini", 22, .75], ["Chanterelle", 18, 1], ["Moon Morel", 80, .18], ["Ghost Cap", 120, .08], ["White Truffle", 200, .04]];
export const rollTruffle = (r = Math.random) => { const t = TRUFFLES.reduce((a, x) => a + x[2], 0); let q = r() * t; for (const x of TRUFFLES) { q -= x[2]; if (q <= 0) return x; } return TRUFFLES[2]; };
export const TRINKETS = [["Chipped teacup", 1], ["Brass thimble", 1], ["Wind-up mouse", 1], ["Pressed clover", 1], ["Tin whistle", 1], ["Music box key", 2], ["Moth-wing brooch", 2], ["Tiny globe", 2], ["Porcelain fox", 2], ["Silver pocketwatch", 3], ["Crystal inkwell", 3], ["Opera glasses", 3], ["Blackwood lanyard", 3], ["Comet in a jar", 4], ["Nine-tail figurine", 4], ["Skyward compass", 4], ["The Emperor's spoon", 5], ["Paper lantern charm", 5]];
export const rollTrinket = (r = Math.random, min = 1) => { const q = r(), t = Math.max(min, q < .46 ? 1 : q < .76 ? 2 : q < .93 ? 3 : q < .99 ? 4 : 5), l = TRINKETS.filter((x) => x[1] === t); return l[Math.floor(r() * l.length)]; };
export const LOST_ITEMS = ["left mitten", "reading glasses", "umbrella handle", "knitted scarf", "love letter", "lunch tin", "pocket diary", "lucky coin", "pipe", "spare key", "tiny harmonica", "library card"];
export const lostToday = (day, ids, n = 5) => { const r = rngFor("lost" + day); return Array.from({ length: n }, (_, i) => ({ i, what: LOST_ITEMS[Math.floor(r() * LOST_ITEMS.length)], owner: ids[Math.floor(r() * ids.length)], fx: r(), fy: r() })); };
export const TRAIN_FINDS = ["a forgotten thermos", "someone's other glove", "half a novel", "a ticket to nowhere", "a jar of buttons", "a sleeping moth", "an unsigned postcard", "a very small hat"];
export const trainBox = (day) => { const r = rngFor("trainbox" + day); return [0, 1, 2].map((i) => ({ i, what: TRAIN_FINDS[Math.floor(r() * TRAIN_FINDS.length)], mon: 6 + Math.floor(r() * 26) })); };
export const GHOST_STOCK = [["Spirit lantern", 180], ["Ticket stub from 1909", 90], ["Bottled fog", 120], ["Conductor's whistle", 240], ["Moonlit timetable", 150], ["A seat that's always warm", 320]];
export const isMidnight = (d = new Date()) => d.getHours() === 0 || (d.getHours() === 23 && d.getMinutes() >= 30);
export const SPIRITS = [["Lantern Wisp", "any", "clear", "A small blue flame that follows, then doesn't."], ["Fog Maiden", "any", "fog", "She is only there when you aren't looking directly."], ["Rain Child", "any", "rain", "Splashes in puddles that aren't there."], ["Snow Elder", "any", "snow", "Leaves no footprints and tuts at yours."], ["Moon Hare", 4, "any", "Pounding rice on the full moon."], ["Hollow Bride", 0, "any", "Walks the road only at the new moon."], ["Crescent Fox", 1, "any", "One tail, and it is not quite yours."], ["The Waning Clerk", 5, "any", "Asks you to sign for something you've forgotten."], ["Quarter Bell", 2, "any", "A bell tolls from nowhere, twice."], ["Old Ferryman", 6, "any", "Offers a ride. Do not pay in advance."], ["Bell-Ringer's Shadow", 3, "any", "Pulls a rope that isn't there."], ["Tidepool Lantern", "any", "rain", "Bobs just below the low-tide mark."], ["Gargoyle Pigeon", 7, "any", "Perches on your shoulder if you stand still."]];
export const spiritsNow = (wx, phase) => SPIRITS.filter((x) => (x[1] === "any" || x[1] === phase) && (x[2] === "any" || x[2] === wx));
const REVIEW = ["{who} read “{t}” in one sitting and now refuses to discuss anything else.", "{who} returned “{t}” with jam on page nine and a note saying “fair.”", "{who} says “{t}” was fine, but the ending owes them an apology.", "{who} has opinions about “{t}”. Most are about the font.", "{who} cried at “{t}” and is blaming the onions.", "{who} gave “{t}” four stars, then took one back for the cover.", "{who} read “{t}” aloud to a confused goat.", "{who} claims to have predicted the twist in “{t}”. Nobody believes this.", "{who} wants a sequel to “{t}” and has already written to the author.", "{who} used “{t}” to level a table, then read it, then apologised to it."];
export const reviewFor = (who, title, seed) => REVIEW[hash(who + title + seed) % REVIEW.length].replace("{who}", who).replace("{t}", title);
export const RUMORS = [["caught", 10, "They say someone's been emptying the rivers. Check your rod."], ["mon", 2000, "Word is you've got more mon than the Bank of Brask."], ["duels", 5, "The card tables are nervous about you."], ["ships", 5, "Pirates have started asking for you by name."], ["hearts", 5, "Someone in town has a soft spot for you. Nobody will say who."], ["races", 3, "The Derby bookies have changed your odds again."], ["towns", 2, "They're painting your name on a lantern in the square."], ["critters", 3, "Moonwake critters are following you home now."], ["fossils", 3, "Somebody keeps digging holes, and finding things in them."], ["stamps", 8, "You've been seen with a suspiciously full stamp book."]];
export const CABIN = [["Hammock", "🛏️", 60], ["Sea chest", "🧰", 80], ["Lantern", "🏮", 40], ["Ship in a bottle", "🍾", 120], ["Compass", "🧭", 90], ["Globe", "🌍", 110], ["Charts", "🗺️", 70], ["Anchor", "⚓", 100], ["Parrot", "🦜", 220], ["Barrel", "🛢️", 50], ["Rug", "🟥", 45], ["Captain's hat", "🎩", 160], ["Fox figurehead", "🦊", 240]];
export const SHIFT_TEAS = ["Hill Tea", "Smoked Pine", "Lily Steep", "Ember Chai", "Moon Oolong"], SHIFT_GENRES = ["Mystery", "Romance", "Fantasy", "Horror", "Poetry"], SHIFT_PAIRS = { Mystery: "Smoked Pine", Romance: "Lily Steep", Fantasy: "Moon Oolong", Horror: "Ember Chai", Poetry: "Hill Tea" };
export const RUSH_BOSSES = ["The End of Paperwork", "The Tenant", "The Giant", "The Rimeback Maw", "The Hollow Ronin", "The Ash Lord", "The Grave Warden", "The Last Emperor"];
export const RUSH_MODS = { fast: ["Quickstep", "Everything moves 25% faster", 1.35], glass: ["Glass Fox", "You have 2 hearts", 1.6], tank: ["Thick Hide", "Bosses have +50% health", 1.3], swarm: ["Bullet Storm", "Bigger shots", 1.25], noheal: ["No Mercy", "No healing hearts", 1.15] };

// --- Merged from lifeplay.js ---
// Country Life action screens: gliding, paddling, kites, balloon tours, the tea and bookshop shift, and the boss rush.

export function shell(box, o) { box.innerHTML = `<canvas></canvas><div class="lf-top"><strong>${esc(o.title)}</strong><span id="lf-s"></span><button type="button" id="lf-x">Leave</button></div><p class="lf-tip" id="lf-tip">${esc(o.tip)}</p><div class="lf-pad">${(o.pads || [["left", "◀"], ["act", o.act || "Go"], ["right", "▶"]]).map(([k, n]) => `<button type="button" data-k="${k}">${esc(n)}</button>`).join("")}</div>`; const c = box.querySelector("canvas"), g = c.getContext("2d"), I = { left: false, right: false, up: false, down: false, act: false }, W = o.w || 800, H = o.h || 480; c.width = W; c.height = H; let raf = 0, last = performance.now(), alive = true, t = 0; const map = { a: "left", arrowleft: "left", d: "right", arrowright: "right", w: "up", arrowup: "up", s: "down", arrowdown: "down", " ": "act", e: "act", enter: "act" }; const kd = (e) => { if (!box.isConnected) return stop(); const k = e.key.toLowerCase(); if (box.querySelector(".lf-end")) { if (k === "escape") { e.stopPropagation(); close(); } return; } e.stopPropagation(); if (k === "escape") { e.preventDefault(); return close(); } if (map[k]) { e.preventDefault(); I[map[k]] = true; } }, ku = (e) => { if (!box.isConnected) return stop(); const k = map[e.key.toLowerCase()]; if (k) I[k] = false; }; addEventListener("keydown", kd, true); addEventListener("keyup", ku, true); box.querySelectorAll("[data-k]").forEach((b) => { const k = b.dataset.k; b.onpointerdown = (e) => { e.preventDefault(); I[k] = true; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => (I[k] = false); }); const stop = () => { alive = false; cancelAnimationFrame(raf); removeEventListener("keydown", kd, true); removeEventListener("keyup", ku, true); }, close = () => { stop(); o.leave(); }, finish = (html, again) => { cancelAnimationFrame(raf); alive = false; const d = document.createElement("div"); d.className = "lf-end"; d.innerHTML = `${html}<div><button class="btn btn-accent" type="button" data-a>Again</button><button class="btn" type="button" data-l>Back to the World</button></div>`; box.appendChild(d); d.querySelector("[data-a]").onclick = () => { stop(); again(); }; d.querySelector("[data-l]").onclick = close; }; box.querySelector("#lf-x").onclick = close; const loop = (now) => { if (!alive) return; raf = requestAnimationFrame(loop); const dt = Math.min(.04, (now - last) / 1000); last = now; t += dt; if (t > 3.5) box.querySelector("#lf-tip").hidden = true; o.step(dt, I, g, t, { W, H, finish, score: (x) => (box.querySelector("#lf-s").textContent = x) }); }; raf = requestAnimationFrame(loop); box.__play = { I, stop, finish }; return { stop }; }

export function glide(box, o) { const start = () => { let y = 150, vy = 0, x = 0, score = 0, h = 0; const items = Array.from({ length: 34 }, (_, i) => ({ x: 480 + i * 210 + Math.random() * 80, y: 60 + Math.random() * 300, k: i % 4 === 2 ? "lift" : "ring" })), run = 7600; shell(box, { title: `Hang-gliding off ${o.place}`, tip: "Hold Up or the button to pull up. Fly through rings. Warm thermals lift you.", act: "Pull up", pads: [["act", "Pull up"]], leave: o.leave, step(dt, I, g, t, u) { const pull = I.act || I.up; vy += (pull ? -420 : 250) * dt; vy = Math.max(-190, Math.min(230, vy)); y += vy * dt; const sp = 190 + Math.max(0, vy) * .35; x += sp * dt; const gr = 430 - Math.sin(x * .004) * 22; const sky = g.createLinearGradient(0, 0, 0, u.H); sky.addColorStop(0, o.sky || "#5fb6e8"); sky.addColorStop(1, "#e7f5ff"); g.fillStyle = sky; g.fillRect(0, 0, u.W, u.H); g.fillStyle = "rgba(255,255,255,.75)"; for (let i = 0; i < 7; i++) { const q = ((i * 190 - x * .2) % 1000 + 1000) % 1000 - 100; g.beginPath(); g.ellipse(q, 50 + i * 27, 58, 16, 0, 0, 7); g.fill(); } g.fillStyle = "#6c8aa6"; for (let i = 0; i < 9; i++) { const q = ((i * 170 - x * .45) % 1200 + 1200) % 1200 - 200; g.beginPath(); g.moveTo(q, 480); g.lineTo(q + 110, 300 + (i % 3) * 34); g.lineTo(q + 220, 480); g.fill(); } g.fillStyle = "#4f8a5b"; g.beginPath(); g.moveTo(0, 480); for (let q = 0; q <= 800; q += 16) g.lineTo(q, 430 - Math.sin((x + q) * .004) * 22); g.lineTo(800, 480); g.fill(); for (const it of items) { const sx = it.x - x + 160; if (it.done || sx < -50 || sx > 860) continue; if (it.k === "ring") { g.strokeStyle = "#ffcf3f"; g.lineWidth = 5; g.beginPath(); g.ellipse(sx, it.y, 13, 34, 0, 0, 7); g.stroke(); if (Math.abs(sx - 160) < 18 && Math.abs(it.y - y) < 36) { it.done = true; score += 10; } } else { g.fillStyle = "rgba(255,150,70,.25)"; g.fillRect(sx - 34, it.y - 90, 68, 200); if (Math.abs(sx - 160) < 34 && Math.abs(it.y - y) < 100) { vy -= 620 * dt; } } } g.save(); g.translate(160, y); g.rotate(vy / 800); g.fillStyle = "#e0483c"; g.strokeStyle = "#231d2c"; g.lineWidth = 2; g.beginPath(); g.moveTo(-34, -6); g.lineTo(34, 2); g.lineTo(-12, -24); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#e8833a"; g.beginPath(); g.ellipse(0, 11, 11, 7, 0, 0, 7); g.fill(); g.stroke(); g.restore(); h = Math.max(h, x); u.score(`${score} pts · ${Math.max(0, Math.floor((run - x) / 10))}m`); if (y >= gr - 8 || y < -60 || x >= run) { const landed = x >= run && y < gr, total = score + Math.floor(x / 120) + (landed ? 40 : 0); o.done(total); u.finish(`<h3>${landed ? "Perfect landing" : "You touched down"}</h3><p>${total} points</p>`, start); } } }); }; start(); }

export function paddle(box, o) { const boats = { row: ["Rowboat", 150, 3], kayak: ["Kayak", 215, 2] }; const pick = () => { box.innerHTML = `<div class="lf-menu"><h2>${esc(o.place)}</h2><p>Paddle the water, collect lilies, avoid logs.</p>${Object.entries(boats).map(([k, b]) => `<button class="btn btn-accent" type="button" data-b="${k}">${b[0]}: ${b[2]} hits, speed ${b[1]}</button>`).join("")}<button class="btn" type="button" data-x>Back</button></div>`; box.querySelectorAll("[data-b]").forEach((b) => (b.onclick = () => run(boats[b.dataset.b]))); box.querySelector("[data-x]").onclick = o.leave; }; const run = (b) => { let x = 400, dist = 0, hp = b[2], score = 0, sp = 0, safe = 0, t2 = 45; let things = []; shell(box, { title: `${b[0]} on ${o.place}`, tip: "Alternate Left and Right strokes to steer and go faster.", pads: [["left", "Left stroke"], ["right", "Right stroke"]], leave: o.leave, step(dt, I, g, t, u) { t2 -= dt; safe -= dt; x += ((I.right ? 1 : 0) - (I.left ? 1 : 0)) * b[1] * 1.5 * dt; x = Math.max(120, Math.min(680, x)); const v = b[1] * (I.left !== I.right ? 1.2 : 1); dist += v * dt; sp -= dt; if (sp <= 0) { sp = .55; const k = Math.random() < .55 ? "lily" : "log"; things.push({ x: 130 + Math.random() * 540, y: -30, k }); } for (const q of things) { q.y += v * dt; if (!q.d && Math.abs(q.x - x) < (q.k === "log" ? 56 : 28) && Math.abs(q.y - 380) < 26) { q.d = true; if (q.k === "lily") score += 5; else if (safe <= 0) { hp--; safe = 1; } } } things = things.filter((q) => !q.d && q.y < 520); g.fillStyle = o.color || "#3f8fb8"; g.fillRect(0, 0, u.W, u.H); g.fillStyle = "#3f7a4f"; g.fillRect(0, 0, 100, 480); g.fillRect(700, 0, 100, 480); g.strokeStyle = "rgba(255,255,255,.3)"; for (let i = 0; i < 18; i++) { const y = ((i * 47 + dist) % 520) - 20, q = 130 + (i * 83) % 520; g.beginPath(); g.moveTo(q, y); g.lineTo(q + 26, y); g.stroke(); } for (const q of things) { if (q.k === "lily") { g.fillStyle = "#62b86f"; g.beginPath(); g.arc(q.x, q.y, 15, .4, 6); g.lineTo(q.x, q.y); g.fill(); g.fillStyle = "#ffb6d5"; g.beginPath(); g.arc(q.x, q.y, 6, 0, 7); g.fill(); } else { g.fillStyle = "#6a4528"; g.strokeStyle = "#2a1a10"; g.lineWidth = 2; g.beginPath(); g.roundRect(q.x - 50, q.y - 11, 100, 22, 10); g.fill(); g.stroke(); } } g.globalAlpha = safe > 0 && Math.floor(t * 12) % 2 ? .45 : 1; g.fillStyle = "#a9794a"; g.strokeStyle = "#2a1a10"; g.lineWidth = 2; g.beginPath(); g.ellipse(x, 380, b[0] === "Kayak" ? 13 : 20, b[0] === "Kayak" ? 40 : 34, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#e8833a"; g.beginPath(); g.arc(x, 380, 10, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1; u.score(`${score} lilies pts · ${"♥".repeat(Math.max(0, hp))} · ${Math.ceil(t2)}s`); if (hp <= 0 || t2 <= 0) { const total = score + Math.floor(dist / 200); o.done(total); u.finish(`<h3>${hp > 0 ? "A lovely paddle" : "Capsized"}</h3><p>${total} points</p>`, pick); } } }); }; pick(); }

export function kite(box, o) { const start = () => { let y = 220, x = 400, line = 50, score = 0, t2 = 40, gust = 0, gx = 0, stars = []; shell(box, { title: `Kite flying at ${o.place}`, tip: "Hold to reel in and rise. Keep the line out of the red. Catch the stars.", pads: [["left", "◀"], ["act", "Reel"], ["right", "▶"]], act: "Reel", leave: o.leave, step(dt, I, g, t, u) { t2 -= dt; if (Math.random() < dt * .7) { gust = 1.2; gx = Math.random() < .5 ? -1 : 1; } gust -= dt; const wind = o.wind * (gust > 0 ? 2.2 : 1), reel = I.act || I.up; line += (reel ? 46 : -30 - wind * 2) * dt; line = Math.max(0, Math.min(100, line)); y += (reel ? -125 : 62) * dt; x += ((I.right ? 1 : 0) - (I.left ? 1 : 0)) * 210 * dt + (gust > 0 ? gx * 95 * dt : Math.sin(t) * 24 * dt); x = Math.max(40, Math.min(760, x)); y = Math.max(30, Math.min(380, y)); if (Math.random() < dt * 1.8) stars.push({ x: 50 + Math.random() * 700, y: 30 + Math.random() * 280, l: 4 }); for (const q of stars) { q.l -= dt; if (Math.hypot(q.x - x, q.y - y) < 34) { q.l = 0; score += 5; } } stars = stars.filter((q) => q.l > 0); if (line > 88 || line < 8) score = Math.max(0, score - 8 * dt); else score += dt; const s0 = g.createLinearGradient(0, 0, 0, u.H); s0.addColorStop(0, "#67c0ef"); s0.addColorStop(1, "#f7e6bd"); g.fillStyle = s0; g.fillRect(0, 0, u.W, u.H); g.fillStyle = "#3f9fd0"; g.fillRect(0, 400, 800, 34); g.fillStyle = "#f0dca6"; g.fillRect(0, 434, 800, 46); g.fillStyle = "#ffe36e"; for (const q of stars) { g.beginPath(); g.arc(q.x, q.y, 9, 0, 7); g.fill(); } g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(400, 440); g.quadraticCurveTo((x + 400) / 2 + 30, (y + 440) / 2 + 40, x, y); g.stroke(); g.fillStyle = "#e0483c"; g.strokeStyle = "#231d2c"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x + 22, y); g.lineTo(x, y + 34); g.lineTo(x - 22, y); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = "#ffd27a"; g.beginPath(); g.moveTo(x, y + 34); for (let i = 1; i < 6; i++) g.lineTo(x + Math.sin(t * 5 + i) * 9, y + 34 + i * 11); g.stroke(); g.fillStyle = "#e8833a"; g.beginPath(); g.arc(400, 442, 11, 0, 7); g.fill(); g.fillStyle = "#0005"; g.fillRect(250, 462, 300, 10); g.fillStyle = line > 88 || line < 8 ? "#ff5a4a" : "#7dff8a"; g.fillRect(250, 462, line * 3, 10); u.score(`${Math.floor(score)} pts · ${Math.ceil(t2)}s`); if (t2 <= 0) { const total = Math.floor(score); o.done(total); u.finish(`<h3>What a kite</h3><p>${total} points</p>`, start); } } }); }; start(); }

export function balloon(box, o) { const start = () => { const m = o.map, W = 800, H = 600, drops = o.stops.map((q) => ({ ...q, done: false })), sx = W / m.width, sy = H / m.height; let x = o.at[0] * sx, y = o.at[1] * sy, vx = 0, vy = 0, t2 = 90, got = 0, parcels = []; const wa = Math.random() * 6.28; shell(box, { title: "Hot air balloon", w: W, h: H, tip: "Steer with the arrows. Fly over a ring and press Drop to deliver its parcel.", pads: [["left", "◀"], ["up", "▲"], ["act", "Drop"], ["down", "▼"], ["right", "▶"]], act: "Drop", leave: o.leave, step(dt, I, g, t, u) { t2 -= dt; vx += ((I.right ? 1 : 0) - (I.left ? 1 : 0)) * 95 * dt + Math.cos(wa) * 9 * dt; vy += ((I.down ? 1 : 0) - (I.up ? 1 : 0)) * 95 * dt + Math.sin(wa) * 9 * dt; vx *= 1 - .55 * dt; vy *= 1 - .55 * dt; x = Math.max(20, Math.min(W - 20, x + vx * dt)); y = Math.max(20, Math.min(H - 20, y + vy * dt)); g.imageSmoothingEnabled = false; g.drawImage(m, 0, 0, W, H); g.imageSmoothingEnabled = true; g.fillStyle = "rgba(255,255,255,.14)"; for (let i = 0; i < 8; i++) { const q = ((i * 130 + t * 24) % 950) - 90; g.beginPath(); g.ellipse(q, 40 + i * 74, 80, 22, 0, 0, 7); g.fill(); } for (const d of drops) { const X = d.x * sx, Y = d.y * sy; g.strokeStyle = d.done ? "#7dff8a" : "#ffd84d"; g.lineWidth = 3; g.beginPath(); g.arc(X, Y, 25 + (d.done ? 0 : Math.sin(t * 4) * 3), 0, 7); g.stroke(); g.font = "800 11px system-ui"; g.textAlign = "center"; g.fillStyle = "#000b"; const w = g.measureText(d.name).width + 8; g.fillRect(X - w / 2, Y - 45, w, 15); g.fillStyle = "#fff"; g.fillText(d.name, X, Y - 34); } if (I.act) { I.act = false; parcels.push({ x, y, l: .45 }); const d = drops.find((q) => !q.done && Math.hypot(q.x * sx - x, q.y * sy - y) < 42); if (d) { d.done = true; got++; o.drop?.(d); } } for (const p of parcels) { p.l -= dt; p.y += 110 * dt; g.fillStyle = "#c79a5e"; g.fillRect(p.x - 5, p.y - 5, 10, 10); } parcels = parcels.filter((p) => p.l > 0); g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.ellipse(x + 18, y + 30, 16, 6, 0, 0, 7); g.fill(); g.fillStyle = "#e0483c"; g.strokeStyle = "#231d2c"; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 22, 22, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#ffd27a"; g.beginPath(); g.ellipse(x, y - 22, 8, 22, 0, 0, 7); g.fill(); g.fillStyle = "#7a5230"; g.fillRect(x - 7, y + 6, 14, 10); u.score(`${got}/${drops.length} parcels · ${Math.ceil(t2)}s`); if (t2 <= 0 || got === drops.length) { o.done(got, drops.length); u.finish(`<h3>${got === drops.length ? "Every parcel delivered" : "Back to the field"}</h3><p>${got} of ${drops.length} delivered</p>`, start); } } }); const b = document.createElement("button"); b.type = "button"; b.className = "lf-cam"; b.textContent = "Aerial photo"; box.appendChild(b); b.onclick = () => o.photo(box.querySelector("canvas")); }; start(); }

export function shift(box, o) { const start = () => { let t = 60, served = 0, tips = 0, cust = null, book = null, tea = null, iv = 0; const next = () => { const genre = SHIFT_GENRES[Math.floor(Math.random() * 5)]; cust = { who: o.names[Math.floor(Math.random() * o.names.length)], genre, tea: SHIFT_PAIRS[genre] }; book = tea = null; }, draw = () => { box.innerHTML = `<div class="lf-shift"><header><strong>Tea & Bookshop shift</strong><span>${Math.ceil(t)}s · ${served} served · ${tips} mon</span><button class="btn" type="button" data-x>Leave</button></header><div class="lf-cust"><b>${esc(cust.who)}</b><p>“Something in <strong>${esc(cust.genre)}</strong>, and whatever tea goes with it.”</p></div><h4>Shelf</h4><div class="lf-opts">${SHIFT_GENRES.map((x) => `<button type="button" class="${book === x ? "on" : ""}" data-b="${x}">${x}</button>`).join("")}</div><h4>Teapot</h4><div class="lf-opts">${SHIFT_TEAS.map((x) => `<button type="button" class="${tea === x ? "on" : ""}" data-t="${x}">${x}</button>`).join("")}</div><p class="muted">Mystery with Smoked Pine, Romance with Lily, Fantasy with Moon Oolong, Horror with Ember Chai, Poetry with Hill Tea.</p><button class="btn btn-accent" type="button" data-s ${book && tea ? "" : "disabled"}>Serve</button></div>`; box.querySelector("[data-x]").onclick = () => { clearInterval(iv); o.leave(); }; box.querySelectorAll("[data-b]").forEach((x) => (x.onclick = () => { book = x.dataset.b; draw(); })); box.querySelectorAll("[data-t]").forEach((x) => (x.onclick = () => { tea = x.dataset.t; draw(); })); box.querySelector("[data-s]").onclick = () => { const a = book === cust.genre, b = tea === cust.tea, tip = (a ? 6 : 0) + (b ? 6 : 0) + (a && b ? 4 : 0); tips += tip; if (a && b) t += 1.5; served++; next(); draw(); }; }; next(); draw(); iv = setInterval(() => { if (!box.isConnected) { clearInterval(iv); return; } t -= .25; const q = box.querySelector("header span"); if (q) q.textContent = `${Math.ceil(t)}s · ${served} served · ${tips} mon`; if (t <= 0) { clearInterval(iv); o.done(tips, served); box.innerHTML = `<div class="lf-end"><h3>Closing time</h3><p>${served} customers, ${tips} mon in tips</p><div><button class="btn btn-accent" type="button" data-a>Another shift</button><button class="btn" type="button" data-l>Back to the World</button></div></div>`; box.querySelector("[data-a]").onclick = start; box.querySelector("[data-l]").onclick = o.leave; } }, 250); box.__shift = { get cust() { return cust; } }; }; start(); }

export function rush(box, o) { const pick = () => { const on = new Set(o.mods()); box.innerHTML = `<div class="lf-menu"><h2>Boss Rush</h2><p>${RUSH_BOSSES.length} bosses back to back. Best: ${o.best()} defeated. Modifiers raise your reward.</p><div class="lf-opts">${Object.entries(RUSH_MODS).map(([k, m]) => `<button type="button" class="${on.has(k) ? "on" : ""}" data-m="${k}"><strong>${esc(m[0])}</strong><small>${esc(m[1])} · ×${m[2]}</small></button>`).join("")}</div><button class="btn btn-accent" type="button" data-go>Enter the arena</button><button class="btn" type="button" data-x>Back</button></div>`; box.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { const k = b.dataset.m; on.has(k) ? on.delete(k) : on.add(k); o.setMods([...on]); pick(); })); box.querySelector("[data-x]").onclick = o.leave; box.querySelector("[data-go]").onclick = () => run([...on]); }; const run = (mods) => { const mult = mods.reduce((a, k) => a * RUSH_MODS[k][2], 1), speed = mods.includes("fast") ? 1.25 : 1; let hearts = mods.includes("glass") ? 2 : 5, n = 0, G = null; const load = () => { G = newTide(hearts); G.max = mods.includes("glass") ? 2 : 5; G.boss.max = G.boss.hp = Math.round((360 + n * 130) * (mods.includes("tank") ? 1.5 : 1)); if (mods.includes("noheal")) G.max = G.hp; }; load(); shell(box, { title: "Boss Rush", w: AW, h: AH, tip: "Stay under the boss. Your shots fire on their own.", pads: [["left", "◀"], ["up", "▲"], ["down", "▼"], ["right", "▶"]], leave: o.leave, step(dt, I, g, t, u) { const mx = (I.right ? 1 : 0) - (I.left ? 1 : 0), my = (I.down ? 1 : 0) - (I.up ? 1 : 0); stepTide(G, dt * speed, mx, my); if (mods.includes("swarm")) for (const q of G.bullets) q.r = 9; g.fillStyle = "#1a1224"; g.fillRect(0, 0, AW, AH); g.strokeStyle = "rgba(255,216,120,.09)"; for (let i = 0; i < AW; i += 40) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, AH); g.stroke(); } const b = G.boss; g.fillStyle = `hsl(${n * 44} 58% 42%)`; g.strokeStyle = "#ffe9b0"; g.lineWidth = 3; g.beginPath(); g.moveTo(b.x - 60, b.y + 30); g.lineTo(b.x - 42, b.y - 34); g.lineTo(b.x, b.y - 18); g.lineTo(b.x + 42, b.y - 34); g.lineTo(b.x + 60, b.y + 30); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#fff4bf"; for (const a of [-18, 18]) { g.beginPath(); g.arc(b.x + a, b.y, 6, 0, 7); g.fill(); } g.fillStyle = "#000a"; g.fillRect(90, 8, AW - 180, 10); g.fillStyle = "#ff6b6b"; g.fillRect(90, 8, (AW - 180) * Math.max(0, b.hp / b.max), 10); g.fillStyle = "#ffe28a"; for (const q of G.shots) g.fillRect(q.x - 2, q.y - 7, 4, 14); g.fillStyle = "#e9e4ff"; g.strokeStyle = "#8a5fe0"; g.lineWidth = 2; for (const q of G.bullets) { g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); g.stroke(); } if (!mods.includes("noheal")) { g.fillStyle = "#ff8fa8"; for (const p of G.pickups) { g.beginPath(); g.arc(p.x, p.y, 9, 0, 7); g.fill(); } } else G.pickups = []; if (G.inv <= 0 || Math.floor(t * 12) % 2) { g.fillStyle = "#e8833a"; g.strokeStyle = "#2a1a14"; g.beginPath(); g.arc(G.x, G.y, 11, 0, 7); g.fill(); g.stroke(); } u.score(`${RUSH_BOSSES[n]} (${n + 1}/${RUSH_BOSSES.length}) · ${"♥".repeat(Math.max(0, G.hp))}`); if (G.over) { if (G.won) { hearts = G.hp; n++; if (n >= RUSH_BOSSES.length) { const pay = o.done(n, mult, true); return u.finish(`<h3>Arena cleared!</h3><p>+${pay} mon</p>`, pick); } load(); } else { const pay = o.done(n, mult, false); u.finish(`<h3>Fell to ${esc(RUSH_BOSSES[n])}</h3><p>${n} bosses beaten · +${pay} mon</p>`, pick); } } } }); box.__rush = { get G() { return G; } }; }; pick(); }

// --- Merged from living.js ---
// Living World & Reading-Driven Systems:
// - Ink Weather (genre tags -> fog/crows, pink Moonwake sunsets, manga paper-lantern storms)
// - The Ninth Tail (1 tail per finished book series + 9th tail from returning to an abandoned backlog book)
// - Marginalia Ghosts (wandering spirits quoting local highlights & bookmarks)
// - Rumour Mill (drifting town gossip with confront / embrace choices)
// - Lost Property Office (tracks sold, fused, or discarded items & critters)
// - The Kitsune Tax Spirit (smug tanuki collector who upgrades the town when paid)


const GENRE_TEXT = (it) =>
  [it.title, it.series, it.type, it.description, ...(it.genres || []), ...(it.tags || [])]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

export function inkWeather(items = []) {
  const pool = [...items].sort((a, b) => {
    const ar = a.status === "reading" ? 1 : 0;
    const br = b.status === "reading" ? 1 : 0;
    if (ar !== br) return br - ar;
    return (b.lastRead || 0) - (a.lastRead || 0);
  });
  const active = pool[0];
  if (!active) return { kind: "clear", label: "Clear Ink Sky", desc: "Start reading a book or manga to tint the sky." };
  const txt = GENRE_TEXT(active);
  if (/horror|mystery|thriller|gothic|ghost|dark|noir/.test(txt)) {
    return { kind: "horror", label: "Horror Fog & Crows", desc: `Inspired by “${active.title}” — drifting mist and crows gather over Blackwood.`, title: active.title };
  }
  if (/romance|love|drama|slice of life|shoujo|josei/.test(txt)) {
    return { kind: "romance", label: "Rose-Pink Moonwake Sunset", desc: `Inspired by “${active.title}” — warm rose-pink dusk bathes Moonwake & the shore.`, title: active.title };
  }
  if (active.type === "manga" || /manga|shonen|seinen|fantasy|adventure|action/.test(txt)) {
    return { kind: "lanternstorm", label: "Paper-Lantern Storm", desc: `Inspired by “${active.title}” — glowing paper lanterns drift across the night sky.`, title: active.title };
  }
  return { kind: "clear", label: "Gentle Prose Breeze", desc: `Reading “${active.title}” keeps the sky crisp and calm.`, title: active.title };
}

export function tailStatus(items = [], progressMap = {}, s = {}) {
  const groups = new Map();
  for (const it of items) {
    const k = seriesKey(it);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(it);
  }
  let finishedSeries = 0;
  const abandoned = [];
  for (const [, list] of groups) {
    const allDone = list.length > 0 && list.every((it) => {
      const p = progressMap[it.id];
      return it.status === "completed" || (p && p.total && p.pos >= p.total - 1);
    });
    if (allDone) finishedSeries++;
    for (const it of list) {
      const p = progressMap[it.id];
      const started = p && p.pos > 0 && !(p.total && p.pos >= p.total - 1);
      if (it.status !== "completed" && started) abandoned.push(it);
    }
  }
  if (s.backlogFinished) s.ninthTail = true;
  const baseTails = Math.min(8, Math.max(1, finishedSeries));
  const tails = s.ninthTail ? 9 : baseTails;
  return {
    tails,
    finishedSeries,
    abandoned,
    ninthUnlocked: !!s.ninthTail,
  };
}

export async function loadMarginaliaGhosts(kvGet, items = [], center = { x: 1800, y: 1800 }) {
  const [hl, bm] = await Promise.all([kvGet("highlights", {}), kvGet("bookmarks", {})]);
  const itemMap = new Map(items.map((i) => [i.id, i]));
  const ghosts = [];
  for (const [id, list] of Object.entries(hl || {})) {
    const book = itemMap.get(id)?.title || "an old volume";
    for (const h of list || []) {
      const text = (h.note || h.text || "").trim();
      if (text) ghosts.push({ book, text: text.slice(0, 140), kind: "Highlight" });
    }
  }
  for (const [id, list] of Object.entries(bm || {})) {
    const book = itemMap.get(id)?.title || "a library book";
    for (const b of list || []) {
      const text = (b.label || b.note || "").trim();
      if (text) ghosts.push({ book, text: text.slice(0, 140), kind: "Bookmark" });
    }
  }
  if (!ghosts.length) {
    ghosts.push({ book: "Your Library", text: "Add a highlight or bookmark while reading — it will wander here as a spirit.", kind: "Marginalia" });
  }
  return ghosts.slice(0, 6).map((g, i) => {
    const ang = (i / Math.max(1, Math.min(6, ghosts.length))) * Math.PI * 2;
    const rad = 110 + (i % 3) * 70;
    return { ...g, x: center.x + Math.cos(ang) * rad, y: center.y + Math.sin(ang) * rad, phase: i * 1.4 };
  });
}

const RUMOUR_DRIFT = {
  race_loss: [
    "heard you finished behind the pack at Fox Derby.",
    "says you tripped over a turnip halfway through the Fox Derby.",
    "swears you were run over by a rogue goose during the race!",
  ],
  tax_dodge: [
    "spotted you sprinting past the Tanuki Tax Spirit.",
    "claims you hid your coin purse inside a hollow pumpkin.",
    "insists you bribed the Tanuki Collector with three turnips!",
  ],
  rare_catch: [
    "heard you pulled a shimmering trophy fish from the water.",
    "says the fish was twice as tall as your fox's ears.",
    "swears you wrestled a sea-serpent bare-pawed at Saltwick!",
  ],
};

export function addRumour(s, kind, customBase) {
  s.rumours ||= [];
  if (s.rumours.some((r) => r.kind === kind && !r.confronted && r.day === today())) return;
  const stages = RUMOUR_DRIFT[kind] || [customBase || "heard a wild story about you.", "claims it happened in the middle of a storm.", "swears a goose was somehow involved!"];
  s.rumours.unshift({
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    kind,
    stages,
    stage: 0,
    day: today(),
    createdAt: Date.now(),
    confronted: false,
    legend: false,
  });
  if (s.rumours.length > 8) s.rumours.length = 8;
}

export function activeRumour(s) {
  const list = s.rumours || [];
  for (const r of list) {
    if (r.confronted) continue;
    const days = Math.max(0, Math.floor((Date.now() - (r.createdAt || Date.now())) / 86400000));
    const idx = Math.min(r.stages.length - 1, Math.max(r.stage || 0, days));
    r.stage = idx;
    return r;
  }
  return null;
}

const FINDERS = [
  ["a kid in Saltwick", "Saltwick"],
  ["Nana Sunbright", "Moonwake Bay"],
  ["a sleepy owl in Hollow Pine", "Hollow Pine"],
  ["the Night Market lantern-keeper", "Night Market"],
  ["an archivist at the Great Shelf", "Foxhold"],
];

export function recordLostProperty(s, kind, name, detail = "") {
  if (!s) return;
  s.lostProperty ||= [];
  const [finder, town] = FINDERS[s.lostProperty.length % FINDERS.length];
  s.lostProperty.unshift({
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    kind,
    name,
    detail: detail || (kind === "critter" ? `Adopted by ${finder} in ${town}, and it's thriving!` : `Found near ${town} by ${finder}.`),
    finder,
    town,
    at: Date.now(),
    claimed: false,
  });
  if (s.lostProperty.length > 20) s.lostProperty.length = 20;
}

export const TAX_UPGRADES = [
  { id: "lanterns", name: "New Foxhold Street Lanterns", desc: "Extra warm streetlamps along the plaza" },
  { id: "bridge", name: "Saltwick Timber Bridge Repaired", desc: "Fresh oak planks & brass railings" },
  { id: "festival", name: "Midnight Lantern Festival Funded", desc: "Extra foxfire bursts & town banners" },
  { id: "fountain", name: "Gilded Tanuki & Fox Fountain", desc: "A gleaming centerpiece in Foxhold Square" },
];

export function taxDue(s) {
  if ((s.mon || 0) < 500) return 0;
  return Math.min(350, Math.max(75, Math.round(s.mon * 0.18)));
}
