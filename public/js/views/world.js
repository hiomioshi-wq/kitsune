// Kitsune World: a walkable country built from the Kitsune stories. Talk to the residents, relight the Nine Lanterns,
// fish, collect foxfire, spend what you earn by reading, and decorate your house. Progress lives in kv "world".
import { $, $$, esc, toast, coverHtml, today, keepTabIn } from "../util.js";
import { setCrumbs } from "../main.js";
import { lib, kvGet, kvSet, kvFlush, getItem, coverSrc, settings, allProgress, saveSettings } from "../store.js";
import { inkWeather, tailStatus, loadMarginaliaGhosts, addRumour, activeRumour, TAX_UPGRADES, taxDue } from "../world/living.js";
import { createBookworm } from "../world/bookworm.js";
import { createCivic } from "../world/civic.js";
import { gazetteHeadline } from "../world/lanternpress.js";
import { speakAs, execVoiceCmds, askChatLine } from "../world/mindai.js";
import { ORIGINALS, addOriginal } from "../originals.js";
import { openItem } from "./common.js";
import { loadCast } from "./vn.js";
import { characterSvg } from "../vnchar.js";
import { denState } from "../den.js";
import { isKids, currentProfile } from "../profiles.js";
import { W, H, T, TILE, SPAWN, REGIONS, regionAt, BUILDINGS, door, NPCS, npcPos, LANTERNS, FINAL_LANTERN, FISH, HATS, FURNITURE, MAIL } from "../world/data.js";
import { buildMap, tileSprites, drawTree, drawBuilding, drawLantern, drawFox, furnitureUrl } from "../world/art.js";
import { loadXmas, xs, isSeason, activePet, petLevel, petStage, earn, award, bump, onXmas } from "../xmas/core.js";
import { mythicMultiplier } from "../xmas/mythic.js";
import * as XCore from "../xmas/core.js";
import { GATES, applyGates, drawGate } from "../world/gates.js";
import { HOUSES } from "../xmas/houses/index.js";
import { BIRD_IDS } from "../xmas/birddata.js";
import { REPTILE_IDS } from "../xmas/reptiledata.js";
import { buildOverworldRealmActors } from "../world/worldrealms.js";
import { createExtras } from "../world/extras.js";
import { FAR_QUESTS, FAR_MINI, FAR_ITEMS, FAR_REGIONS, drawFarDeco } from "../world/far.js";
import { DELVE_SITES } from "../world/delve.js";
import { TRIALS, MEDALS, medalFor } from "../world/trials.js";
import { createQuests, QUESTS, BOUNTIES } from "../world/sidequests.js";
import { createOzCity, meadowAt } from "../world/ozcity.js";
import * as DARWIN from "../world/darwin.js";
import { createInteriors } from "../world/interiors.js";
import { createFarm, PLOT } from "../world/farm.js";
import { createDerby } from "../world/races.js";
import { createSiege } from "../world/sieges.js";
import { createSea } from "../world/sailing.js";
import { createChronicle } from "../world/chronicle.js";
import { createArena } from "../world/arena.js";
import { createCodex } from "../world/codex.js";
import { createRoulette } from "../world/roulette.js";
import { createTavern } from "../world/tavern.js";
import { createBadges } from "../world/achievements.js";
import { createKeno } from "../world/keno.js";
import { createAuction } from "../world/auction.js";
import { createJukebox } from "../world/jukebox.js";
import { createExchange } from "../world/exchange.js";
import { createQuiz } from "../world/quiz.js";
import { createTarot } from "../world/tarot.js";
import { createExplorer } from "../world/explore.js";
import { createInventory } from "../world/inventory.js";
import { createMuseum } from "../world/museum.js";
import { createPetArena } from "../world/petarena.js";
import { createStargaze } from "../world/stargaze.js";
import { createPostOffice } from "../world/postoffice.js";
import { createTidepool } from "../world/tidepool.js";
import { createPhotoClub } from "../world/photoclub.js";
import { createSmithy } from "../world/smithy.js";
import { createBakery } from "../world/bakery.js";
import { createWeatherBell } from "../world/weatherbell.js";
import { createRaffle } from "../world/raffle.js";
import { createLounge } from "../world/lounge.js";
import { createWishing } from "../world/wishing.js";
import { createMemory } from "../world/memory.js";
import { createExpress } from "../world/express.js";
import { createArcade } from "../world/arcade.js";
import { createTeahouse } from "../world/teahouse.js";
import { createBulletin } from "../world/bulletin.js";
import { createBotanical } from "../world/botanical.js";
import { createFireworks } from "../world/fireworks.js";
import { createLuckySpin } from "../world/luckyspin.js";
import { createClocktower } from "../world/clocktower.js";
import { createBeacon } from "../world/beacon.js";
import { createOrigami } from "../world/origami.js";
import { createObservatory } from "../world/observatory.js";
import { createBellFoundry } from "../world/bellfoundry.js";
import { createCartography } from "../world/cartography.js";
import { createAquarium } from "../world/aquarium.js";
import { createLanternPress } from "../world/lanternpress.js";
import { createWindvane } from "../world/windvane.js";
import { createAstral } from "../world/astral.js";
import { createApiary } from "../world/apiary.js";
import { createAviary } from "../world/aviary.js";
import { createLoom } from "../world/loom.js";
import { createPerfumery } from "../world/perfumery.js";
import { createHedgeMaze } from "../world/hedgemaze.js";
import { createBindery } from "../world/bindery.js";
import { createLocksmith } from "../world/locksmith.js";
import { createMosaic } from "../world/mosaic.js";
import { createCanalLock } from "../world/canallock.js";
import { createStainedGlass } from "../world/stainedglass.js";
import { createWanderers, updateResidents } from "../world/wanderers.js";
import { createEvents } from "../world/events.js";
import { createPlusWorld } from "../plus/worldhook.js";
import { createLife } from "../world/life.js";
import { createTravel } from "../world/lifemap.js";
import { createSquare } from "../world/square.js";
import { createAgency, createApothecary } from "../world/agency.js";
import { createGuild } from "../world/guild.js";
import { nexusStats } from "../world/nexuscore.js";
import { CRITTERS } from "../world/extras.js";
import { realWeather } from "../plus/shell.js";
import { plus as plusState } from "../plus/core.js";
import { registerCards } from "../world/cardcore.js";
import { createWinterPlay } from "../world/winterplay.js";
import { createWildPets } from "../world/wildpets.js";
import { VILLAGE, inVillage, BRACKEN, SPOTS, spotDoor, applyVillage, deerSpots, drawSpot } from "../world/winter.js";
import { petUrl, giftSvg } from "../xmas/art.js";
import { species as petSpecies } from "../xmas/data.js";
const speciesRar = (sp) => petSpecies(sp)?.[2];

const fresh = () => ({ v: 1, x: (SPAWN[0] + .5) * T, y: (SPAWN[1] + .5) * T, mon: 0, orbs: {}, met: {}, took: {}, done: {}, lit: {}, caught: 0, fish: {}, hats: [], hat: "", furn: {}, room: {}, visited: {}, mail: -1, bank: 0, read: 0, final: 0, time: "auto" });
const ping = (n) => document.dispatchEvent(new CustomEvent("kitsune:" + n));
const calm = () => settings.a11y.motion === "reduce" || matchMedia("(prefers-reduced-motion: reduce)").matches;
const orbCount = (s) => Object.keys(s.orbs).length;
const litCount = (s) => LANTERNS.filter((l) => s.lit[l.id]).length + (s.final ? 1 : 0);
const npcById = (id) => NPCS.find((n) => n[0] === id);
const nameOf = (id) => npcById(id)?.[2] || id;
const ROOM_W = 10, ROOM_H = 7;

function ready(s, l) { const n = l.need; return (!n.meet || s.done[l.id]) && (!n.fish || s.caught >= n.fish) && (!n.orbs || orbCount(s) >= n.orbs) && (!n.pay || s.mon >= n.pay) && (!n.read || s.read); }
function objective(s) {
  if (s.final) return "All nine lanterns are lit. The country is yours to wander.";
  const l = LANTERNS.find((x) => !s.lit[x.id]);
  if (!l) return "Every lantern is lit but one. Go to the Lantern Shrine.";
  if (!s.took[l.id]) return `Talk to ${nameOf(l.who)} about the ${l.name} lantern.`;
  if (ready(s, l)) return `Go back to ${nameOf(l.who)} and light the ${l.name} lantern.`;
  const n = l.need, bits = [];
  if (n.meet && !s.done[l.id]) bits.push(`see ${nameOf(n.meet)}`); if (n.fish && s.caught < n.fish) bits.push(`fish ${s.caught}/${n.fish}`); if (n.orbs) bits.push(`foxfire ${orbCount(s)}/${n.orbs}`); if (n.pay) bits.push(`mon ${s.mon}/${n.pay}`); if (n.read && !s.read) bits.push("read a story");
  return `${l.name}: ${bits.join(", ")}.`;
}

const STEP_DIRECTIONS = [
  ["up", "north", "↑", 0, -1],
  ["left", "west", "←", -1, 0],
  ["down", "south", "↓", 0, 1],
  ["right", "east", "→", 1, 0],
];

export async function render(view, _n, params = []) {
  setCrumbs([["Kitsune World", "world"]]);
  view.innerHTML = `<h1 class="feature-logo-heading world-brand"><img class="feature-logo" width="512" height="198" src="/originals/feature-logos/world.png" alt="Kitsune World"></h1><div class="world" id="wd" role="region" tabindex="0" aria-label="Kitsune World map" aria-describedby="wd-help"><canvas id="wd-c" aria-hidden="true"></canvas>
    <p class="visually-hidden" id="wd-help">Use the arrow keys to move and Enter to interact. Tab to the map, location and activity controls.</p><div class="visually-hidden" id="wd-status" role="status" aria-atomic="true"></div>
    <div class="wd-hud"><div class="wd-hud-top"><span class="wd-brand-pill">🦊 Kitsune World</span><span class="wd-region-pill" id="wd-reg">Foxhold</span></div><div class="wd-stats"><span title="Mon"><b class="wd-coin"></b><span class="visually-hidden">Mon: </span><strong id="wd-mon">0</strong></span><span title="Foxfire"><b class="wd-orb"></b><span class="visually-hidden">Foxfire: </span><strong id="wd-orbs">0</strong></span><span title="Lanterns"><b class="wd-lamp"></b><span class="visually-hidden">Lanterns: </span><strong id="wd-lit">0</strong>/9</span><span title="Astral Dust"><b class="wd-dust"></b><span class="visually-hidden">Astral Dust: </span><strong id="wd-dust">0</strong></span><span id="wd-shower" hidden title="Meteor Shower active">🌠 <strong id="wd-shower-t">0s</strong></span></div><p id="wd-obj"></p><p id="wd-sq" hidden></p></div>
    <div class="wd-btns" role="toolbar" focusgroup="toolbar wrap" aria-label="World controls"><button type="button" data-p="journal"><img class="feature-glyph" width="128" height="128" src="/originals/feature-icons/journal.png" alt="">Journal <kbd>J</kbd></button><button type="button" data-p="map"><img class="feature-glyph" width="128" height="128" src="/originals/feature-icons/map.png" alt="">Map <kbd>M</kbd></button><button type="button" id="wd-location"><img class="feature-glyph" width="128" height="128" src="/originals/feature-icons/map.png" alt="">Location</button><button type="button" id="wd-bag"><img class="feature-glyph" width="128" height="128" src="/originals/feature-icons/satchel.png" alt="">Bag <kbd>B</kbd></button><button type="button" id="wd-ride"><img class="feature-glyph" width="128" height="128" src="/originals/feature-icons/lantern.png" alt="">Ride <kbd>R</kbd></button><button type="button" id="wd-astral" title="Starlight Spire & Astral Expedition">✦ Astral</button><details class="wd-travel"><summary>✦ Travel</summary><div class="wd-destinations"><button type="button" id="wd-nexus"><span>Nexus</span><small style="opacity:.7">Central hub</small></button><button type="button" id="wd-desert"><span>Glass Desert</span><small style="opacity:.7">Dunes &amp; ruins</small></button><button type="button" id="wd-world2"><span>World 2</span><small style="opacity:.7">Outer realm</small></button><button type="button" id="wd-world2b"><span>World 2B</span><small style="opacity:.7">Neon cyber</small></button><button type="button" id="wd-cyber"><span>Cyber Monday</span><small style="opacity:.7">Arcade plaza</small></button><button type="button" id="wd-thanks"><span>Thanksgiving</span><small style="opacity:.7">Harvest grove</small></button></div></details><button type="button" id="wd-play"><img class="feature-glyph" width="128" height="128" src="/originals/feature-icons/arcade.png" alt="">Activities <kbd>K</kbd></button><button type="button" id="wd-time">Time</button><button type="button" id="wd-full" aria-label="Full screen" title="Full screen">⛶</button></div>
    <canvas id="wd-mini" width="240" height="180" aria-hidden="true"></canvas><div class="wd-banner" id="wd-banner" hidden></div><button type="button" class="wd-prompt" id="wd-prompt" hidden></button>
    <div class="wd-steps" id="wd-steps" role="group" aria-label="World step controls" aria-describedby="wd-step-help" hidden>
      <p class="visually-hidden" id="wd-step-help">Each button moves one tile in its named direction. Activate with Enter or Space.</p>
      ${STEP_DIRECTIONS.map(([key, direction, arrow]) => `<button class="btn" type="button" data-step="${key}" aria-label="Step ${direction}">${arrow}</button>`).join("")}
    </div>
    <div class="wd-pad" id="wd-pad" aria-hidden="true"><i></i></div><button type="button" class="wd-act" id="wd-act" aria-label="Interact">E</button>
    <div class="wd-talk" id="wd-talk" tabindex="-1" hidden role="dialog" aria-modal="true" aria-label="World conversation" aria-describedby="wd-dialogue"></div><div class="wd-panel" id="wd-panel" tabindex="-1" hidden role="dialog" aria-modal="true" aria-labelledby="wd-panel-title"></div><div class="wd-load" id="wd-load">Lighting the lamps…</div></div>`;
  const root = $("#wd", view), c = $("#wd-c", root), g = c.getContext("2d"), talkEl = $("#wd-talk", root), panelEl = $("#wd-panel", root), promptEl = $("#wd-prompt", root), bannerEl = $("#wd-banner", root);
  const worldStatus = $("#wd-status", root), stepControls = $("#wd-steps", root);
  const withTimeout = (p, ms, fb) => Promise.race([Promise.resolve(p).catch(() => fb), new Promise((r) => setTimeout(() => r(fb), ms))]);
  const [saved, cast, den, progMap, histRaw] = await Promise.all([withTimeout(kvGet("world", null), 400, null), withTimeout(loadCast(), 400, {}), withTimeout(denState(), 400, { level: 1, fur: ["amber", "Amber", "#e0782c"] }), withTimeout(allProgress(), 400, {}), withTimeout(kvGet("save-history", []), 400, [])]);
  if (!root.isConnected) return;
  await withTimeout(loadXmas(), 400, null);
  if (!root.isConnected) return;
  const winter = !!(isSeason() && xs()?.opts.on), s = { ...fresh(), ...(saved || {}) }, map = buildMap(), tiles = tileSprites(winter), fur = String(den.fur?.[2] || "#e0782c");
  const tailInfo = tailStatus(lib.items, progMap, s), tailsN = Math.max(tailInfo.tails, s.final ? 9 : 1), ink = inkWeather(lib.items);
  const marginalia = await withTimeout(loadMarginaliaGhosts(kvGet, lib.items, { x: s.x, y: s.y }), 400, []);
  if (!root.isConnected) return;
  const saveHistory = Array.isArray(histRaw) ? histRaw : [];
  if (!saveHistory.some((h) => h.date === today())) { saveHistory.push({ date: today(), fur, hat: s.hat || "", label: saveHistory.length ? today() : "1 Year Ago" }); if (saveHistory.length > 12) saveHistory.shift(); kvSet("save-history", saveHistory); }
  const isHalloween = new Date().getMonth() === 9 && new Date().getDate() === 31;
  const hauntedGhost = isHalloween ? { ...(saveHistory[0] || { fur: "#c8b4ff", label: "1 Year Ago" }), x: s.x + 110, y: s.y - 40 } : null;
  const taxPos = { x: s.x - 95, y: s.y + 45 }; let taxRemarkT = 0, capRecT = 0, capIdx = 0;
  const realMonth = new Date().getMonth();
  const realSeason = [11, 0, 1].includes(realMonth) ? "winter" : [2, 3, 4].includes(realMonth) ? "spring" : [5, 6, 7].includes(realMonth) ? "summer" : "autumn";
  const finishedBooks = (lib.items || []).filter((it) => it.status === "completed");
  const groveTrees = finishedBooks.slice(0, 12).map((it, i) => {
    const gtxt = [it.title, it.type, ...(it.genres || []), ...(it.tags || [])].join(" ").toLowerCase();
    const color = /horror|mystery|dark/.test(gtxt) ? "#4a395c" : /romance|drama/.test(gtxt) ? "#ff92b8" : it.type === "manga" ? "#ffcf6e" : "#4ca866";
    let tx = 44 + (i % 4) * 2, ty = 40 + Math.floor(i / 4) * 2;
    while (map.solid[ty * W + tx] && ty < 52) ty++;
    return { title: it.title, color, x: (tx + 0.5) * T, y: (ty + 0.5) * T };
  });
  const leafPiles = realSeason === "autumn" ? [0, 1, 2, 3].map((i) => ({ id: i, x: (45 + i * 3) * T, y: (46 + (i % 2) * 2) * T, taken: false })) : [];
  const civicSpot = { x: 47 * T, y: 42 * T }, astralSpot = { x: 63 * T, y: 44 * T }, monitorSpot = { x: 53 * T, y: 46 * T }, petRowSpot = { x: 69.5 * T, y: 47 * T }, cyberSpot = { x: 56.5 * T, y: 50.5 * T };
  // Puzzle Walk: four stalls in the meadow south of the village, each with its own daily puzzle.
  const puzzleSpots = [
    { id: "locksmith", sign: "LOCKSMITH", name: "Foxhold Locksmith", icon: "🔑", roof: "#46568a", wall: "#d8c8a8", x: 47.5 * T, y: 61.5 * T },
    { id: "mosaic", sign: "MOSAICS", name: "Mosaic Court", icon: "☀️", roof: "#b8742a", wall: "#f2e0bc", x: 50.9 * T, y: 61.5 * T },
    { id: "canallock", sign: "CANAL LOCK", name: "Canal Lock House", icon: "💧", roof: "#2f7a8a", wall: "#d4e4e0", x: 54.3 * T, y: 61.5 * T },
    { id: "stainedglass", sign: "GLASS", name: "Stained Glass Studio", icon: "🪟", roof: "#8a3f6a", wall: "#e8d4e4", x: 57.7 * T, y: 61.5 * T },
  ];
  // Walkable pet houses share one doorway: pause the map, load the interior on demand, hand control back on leave.
  async function enterPetHouse(slug, name, load, back) {
    if (realm) return;
    closeTalk();
    if (!panelEl.hidden) closePanel();
    keys.clear();
    let closed = false, innerOff = null;
    const doorway = { close() { closed = true; innerOff?.(); } };
    realm = doorway;
    try {
      const enter = await load();
      if (closed || !alive || !root.isConnected) return;
      innerOff = enter({
        root,
        s,
        drawFox,
        fur,
        tailsN: s.final ? 9 : tailsN,
        toast,
        ping,
        save,
        hud: () => { hud(); refreshPet(); },
        onLeave: () => {
          if (closed || !alive || realm !== doorway) return;
          realm = null;
          if (location.hash === `#world/${slug}`) history.replaceState(null, "", "#world");
          root.focus({ preventScroll: true });
          if (typeof back === "function") back();
        },
      });
    } catch (err) {
      if (!alive || realm !== doorway) return;
      console.error(err);
      realm = null;
      root.focus({ preventScroll: true });
      toast(`Couldn't open ${name}.`);
      if (location.hash === `#world/${slug}`) history.replaceState(null, "", "#world");
      if (typeof back === "function") back();
    }
  }
  const enterReptile = (back) => enterPetHouse("reptilehouse", "Reptile House", async () => (await import("../world/reptilehouse.js")).enterReptileHouse, back);
  const enterBirds = (back) => enterPetHouse("birdhouse", "Bird House", async () => (await import("../world/birdhouse.js")).enterBirdHouse, back);
  // Every door on Pet Row, in street order. Leaving a shop reached from the row puts you back outside its door.
  const petDoors = {
    birdhouse: enterBirds,
    reptilehouse: enterReptile,
    ...Object.fromEntries(HOUSES.map((h) => [h.slug, (back) => enterPetHouse(h.slug, h.name, async () => { const M = await import("../world/pethouse.js"); return (o) => M.enterPetHouse(h, o); }, back)])),
  };
  const rowShops = () => [
    { slug: "birdhouse", name: "Bird House", icon: "🐦", roof: "#7a2f3a", front: "#e8c890", accent: "#ffd27a", ids: BIRD_IDS, show: ["cardinal", "cockatoo"] },
    { slug: "reptilehouse", name: "Reptile House", icon: "🦎", roof: "#2b6e52", front: "#c8e0b0", accent: "#b8f23a", ids: REPTILE_IDS, show: ["leopardgecko", "pantherchameleon"] },
    ...HOUSES.map((h) => ({ slug: h.slug, name: h.name, icon: h.icon, roof: h.theme.roof, front: h.theme.front, accent: h.theme.accent, ids: h.ids, show: [h.ambassadors[0], h.ambassadors[1]] })),
  ];
  function enterPetRow(from = "") {
    return enterPetHouse("petrow", "Pet Row", async () => {
      const { enterPetRow: open } = await import("../world/petrow.js");
      return (o) => {
        const leaveRow = open({ ...o, from, shops: rowShops(), onVisit: (slug) => {
          if (!Object.hasOwn(petDoors, slug)) return;
          leaveRow();
          petDoors[slug](() => { if (alive && root.isConnected) enterPetRow(slug); });
        } });
        return leaveRow;
      };
    });
  }
  if (winter) applyVillage(map);
  const delves = DELVE_SITES.map((d) => ({ ...d, x: REGIONS[d.region][1] - 7, y: REGIONS[d.region][2] + 1 })); for (const d of delves) for (let y = d.y - 2; y <= d.y + 2; y++) for (let x = d.x - 2; x <= d.x + 2; x++) { const i = y * W + x; if (map.g[i] === TILE.water || map.g[i] === TILE.lava) map.g[i] = TILE.plaza; else if (map.solid[i]) map.g[i] = TILE.plaza; map.solid[i] = 0; map.reach[i] = 1; }
  const trials = TRIALS.map((t) => ({ ...t, x: REGIONS[t.region][1], y: REGIONS[t.region][2] + 3 })); for (const t of trials) for (let y = t.y - 1; y <= t.y + 2; y++) for (let x = t.x - 1; x <= t.x + 2; x++) { const i = y * W + x; if (map.solid[i] || map.g[i] === TILE.water) map.g[i] = TILE.plaza; map.solid[i] = 0; map.reach[i] = 1; }
  const hunts = BOUNTIES.map((b) => { let best = b.at, bd = 1e9; for (let y = Math.max(1, b.at[1] - 12); y < Math.min(H - 1, b.at[1] + 12); y++) for (let x = Math.max(1, b.at[0] - 12); x < Math.min(W - 1, b.at[0] + 12); x++) { const i = y * W + x; if (!map.reach[i] || map.solid[i]) continue; const q = (x - b.at[0]) ** 2 + (y - b.at[1]) ** 2; if (q < bd) { bd = q; best = [x, y]; } } return { ...b, x: best[0], y: best[1] }; });
  s.bounty = { done: {}, day: {}, ...(s.bounty || {}) };
  s.trials ||= {}; s.dig = { day: "", found: {}, total: 0, ...(s.dig || {}) };
  const STAIR = { x: 164, y: 164 }; for (let y = STAIR.y - 2; y <= STAIR.y + 2; y++) for (let x = STAIR.x - 2; x <= STAIR.x + 2; x++) { const i = y * W + x; if (map.solid[i] || map.g[i] === TILE.water) map.g[i] = TILE.ruin; map.solid[i] = 0; map.reach[i] = 1; }
  for (let y = PLOT.y0 - 2; y <= PLOT.y0 + PLOT.h + 1; y++) for (let x = PLOT.x0 - 1; x <= PLOT.x0 + PLOT.w; x++) { const i = y * W + x; if (map.g[i] !== TILE.water && !BUILDINGS.some((b) => x >= b[1] && x < b[1] + b[3] && y >= b[2] && y < b[2] + b[4])) { if (map.solid[i]) map.g[i] = TILE.grass; map.solid[i] = 0; map.reach[i] = 1; } }
  const FOXROAD = { x: 49.5, y: 43 }; for (let y = 41; y <= 45; y++) for (let x = 47; x <= 51; x++) { const i = y * W + x; if (map.g[i] !== TILE.water && !BUILDINGS.some((b) => x >= b[1] && x < b[1] + b[3] && y >= b[2] && y < b[2] + b[4])) { if (map.solid[i]) map.g[i] = TILE.grass; map.solid[i] = 0; map.reach[i] = 1; } }
  for (let y = 59; y <= 63; y++) for (let x = 45; x <= 59; x++) { const i = y * W + x; if (map.g[i] !== TILE.water) { if (map.solid[i]) map.g[i] = TILE.grass; if (y === 62) map.g[i] = TILE.plaza; map.solid[i] = 0; map.reach[i] = 1; } }
  for (let y = 45; y <= 47; y++) for (let x = 68; x <= 71; x++) { const i = y * W + x; if (map.g[i] !== TILE.water) { if (map.solid[i]) map.g[i] = TILE.plaza; map.solid[i] = 0; map.reach[i] = 1; } }
  const SKYPORT = { x: 88, y: 69 }; for (let y = SKYPORT.y - 1; y <= SKYPORT.y + 1; y++) for (let x = SKYPORT.x - 1; x <= SKYPORT.x + 1; x++) { const i = y * W + x; if (map.g[i] !== TILE.water) { if (map.solid[i]) map.g[i] = TILE.plaza; map.solid[i] = 0; map.reach[i] = 1; } }
  const DIVEBELL = { x: 22, y: 76 }; for (let y = DIVEBELL.y - 1; y <= DIVEBELL.y + 1; y++) for (let x = DIVEBELL.x - 1; x <= DIVEBELL.x + 1; x++) { const i = y * W + x; if (map.g[i] !== TILE.water) { if (map.solid[i]) map.g[i] = TILE.sand; map.solid[i] = 0; map.reach[i] = 1; } }
  const GUILDHALL = { x: 64, y: 42 }; for (let y = GUILDHALL.y - 1; y <= GUILDHALL.y + 1; y++) for (let x = GUILDHALL.x - 1; x <= GUILDHALL.x + 1; x++) { const i = y * W + x; if (map.g[i] !== TILE.water) { if (map.solid[i]) map.g[i] = TILE.plaza; map.solid[i] = 0; map.reach[i] = 1; } }
  const MINESHAFT = { x: 46, y: 18 }; for (let y = MINESHAFT.y - 1; y <= MINESHAFT.y + 1; y++) for (let x = MINESHAFT.x - 1; x <= MINESHAFT.x + 1; x++) { const i = y * W + x; if (map.g[i] !== TILE.water) { if (map.solid[i]) map.g[i] = TILE.plaza; map.solid[i] = 0; map.reach[i] = 1; } }
  const NEXUSSPIRE = { x: 66, y: 30 }; for (let y = NEXUSSPIRE.y - 1; y <= NEXUSSPIRE.y + 1; y++) for (let x = NEXUSSPIRE.x - 1; x <= NEXUSSPIRE.x + 1; x++) { const i = y * W + x; if (map.g[i] !== TILE.water) { if (map.solid[i]) map.g[i] = TILE.plaza; map.solid[i] = 0; map.reach[i] = 1; } }
  const WORLD2GATE = { x: 68, y: 42 }; for (let y = WORLD2GATE.y - 1; y <= WORLD2GATE.y + 1; y++) for (let x = WORLD2GATE.x - 1; x <= WORLD2GATE.x + 1; x++) { const i = y * W + x; if (map.g[i] !== TILE.water) { if (map.solid[i]) map.g[i] = TILE.plaza; map.solid[i] = 0; map.reach[i] = 1; } }
  const gates = isKids() ? GATES.filter((g) => g.id === "websim") : GATES; if (gates.length) applyGates(map); s.realm ||= {}; let realm = null;
  const blockedTile = (x, y) => x < 0 || y < 0 || x >= W || y >= H || map.solid[y * W + x];
  const blocked = (x, y) => [[-9, 2], [9, 2], [-9, 13], [9, 13]].some(([a, b]) => blockedTile(Math.floor((x + a) / T), Math.floor((y + b) / T)));
  if (!Number.isFinite(s.x) || !Number.isFinite(s.y) || blocked(s.x, s.y)) { s.x = (SPAWN[0] + .5) * T; s.y = (SPAWN[1] + .5) * T; }
  const realmPortrait = (n, ser) => {
    const d = (n?.cast && cast?.[`${ser}:${n.cast}`]) || n?.look || { c: "#3a3744", a: "#d8d2c4", st: 3, sk: 1, h: "#26222c", e: "#222", f: "casual" };
    return characterSvg(n?.cast || n?.name || "Resident", d, n?.mood || "calm").replace('width="100%" height="100%"', 'width="300" height="420"');
  };
  const realmActors = isKids() ? [] : buildOverworldRealmActors(realmPortrait, map, W, H, blocked);
  const REGS = { ...REGIONS, foxhold: ["Road to Foxhold", 49.5, 43.5], ...(winter ? { winter: ["Winterfest Village", VILLAGE.cx, VILLAGE.cy] } : {}), ...Object.fromEntries(gates.map((p) => ["gate-" + p.id, [p.name, p.cx, p.cy + 1]])) }, regKey = (x, y) => { if (Math.abs(x - 49.5) < 3 && Math.abs(y - 43) < 3) return "foxhold"; const q = gates.find((p) => Math.abs(x - p.cx) < 5 && Math.abs(y - p.cy) < 4); return q ? "gate-" + q.id : winter && inVillage(x, y) ? "winter" : regionAt(x, y); };
  s.far = { took: {}, lit: {}, done: 0, ...(s.far || {}) }; s.ride = !!s.ride;
  s.win = { deer: {}, took: 0, done: 0, day: "", round: {}, swap: 0, ...(s.win || {}) }; if (winter && s.win.day !== today()) { s.win.day = today(); s.win.round = {}; s.win.swap = 0; }
  const deer = winter ? deerSpots(map) : [], svgImg = (u) => { const i = new Image(); i.src = u; return i; }, deerImg = winter ? svgImg(petUrl("fawn", 2, "happy")) : null, brackenImg = winter ? svgImg(petUrl("fawn", 3, "happy")) : null, BR = { x: BRACKEN.x * T, y: BRACKEN.y * T };
  const roundIds = () => { let h = 7; for (const c of s.win.day) h = (h * 31 + c.charCodeAt(0)) >>> 0; const out = []; for (let i = 0; out.length < 3 && i < 40; i++) { const id = NPCS[(h + i * 7) % NPCS.length][0]; if (!out.includes(id)) out.push(id); } return out; }, wantsGift = (id) => winter && roundIds().includes(id) && !s.win.round[id];
  const people = NPCS.map((n, i) => { const [x, y] = npcPos(n), d = cast["kitsune:" + n[1]] || n[8] || { c: "#6b6d78", a: "#e8dcc0", st: 2, sk: 1, h: "#3a2a20", e: "#222", f: "casual" }, svg = characterSvg(n[1], d, "calm"), img = new Image(); img.src = "data:image/svg+xml," + encodeURIComponent(svg.replace('width="100%" height="100%"', 'width="300" height="420"')); return { n, id: n[0], x: (x + .5) * T, y: (y + .5) * T, d, img, tw: i * 1.3, line: 0 }; });
  const save = () => kvSet("world", s), lamps = [...LANTERNS, FINAL_LANTERN].map((l) => ({ l, x: (l.x + .5) * T, y: (l.y + .5) * T }));
  let wp = null, petImg = null, petKey = "", orbReach = 26; const refreshPet = () => { const companion = activePet(); wp = winter || companion?.variant ? companion : null; const st = wp ? petStage(petLevel(wp).level) : 0, k = wp ? `${wp.sp}:${st}:${wp.variant || 0}` : ""; orbReach = winter && wp ? 26 + Math.min(20, petLevel(wp).level) * 1.5 : 26; if (k === petKey) return; petKey = k; petImg = wp ? svgPet(wp.sp, st, wp.variant) : null; }, svgPet = (sp, st, variant) => { const i = new Image(); i.src = petUrl(sp, st, "happy", "", variant); return i; }; refreshPet(); let petX = s.x - 34, petY = s.y + 6;
  const giftImg = new Image(); giftImg.src = "data:image/svg+xml," + encodeURIComponent(giftSvg().replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" '));
  const presents = winter ? map.orbs.filter((_, i) => i % 2 === 1).slice(0, 25) : [], TREE = { x: 64 * T, y: 47 * T }; s.gifts ||= {};
  let dir = "down", step = 0, moving = false, alive = true, raf = 0, last = performance.now(), cw = 0, ch = 0, zoom = 1, camX = 0, camY = 0, target = null, region = "", bannerT = 0, fishing = null, fireworks = 0, sparks = [], weather = [], joy = null, saveT = 0, miniT = 0;
  const keys = new Set(), overlay = document.createElement("canvas"), og = overlay.getContext("2d"), busy = () => !!realm || !talkEl.hidden || !panelEl.hidden;

  const questLine = () => { try { return quests.tracked(); } catch { return ""; } };
  const hud = () => { const mc = settings.world?.mindControl !== false; $("#wd-mon", root).textContent = s.mon; $("#wd-orbs", root).textContent = `${orbCount(s)}`; $("#wd-lit", root).textContent = litCount(s); const dustEl = $("#wd-dust", root); if (dustEl) dustEl.textContent = String(s.astral?.dust || 0); const regEl = $("#wd-reg", root); if (regEl) regEl.textContent = regionAt(s.x / T, s.y / T)?.[0] || "Foxhold"; $("#wd-obj", root).textContent = mc && s.puppetTitle ? s.puppetTitle : mc && s.charmedBy ? (s.charmedBy === "calypso" ? "♫ Calypso's Song: humming along" : s.charmedBy === "lux" ? "★ Lux's Ambiance: in the spotlight" : "🎀 Madison's Bestie: pulled toward her") : objective(s); const sqEl = $("#wd-sq", root), tr = questLine(); if (sqEl) { sqEl.hidden = !tr; sqEl.textContent = tr; } };
  let zoomMul = 1;
  const resize = () => { const r = root.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); cw = Math.max(1, r.width); ch = Math.max(1, r.height); c.width = Math.max(1, Math.round(cw * dpr)); c.height = Math.max(1, Math.round(ch * dpr)); g.setTransform(dpr, 0, 0, dpr, 0, 0); overlay.width = Math.max(1, Math.ceil(cw / 2)); overlay.height = Math.max(1, Math.ceil(ch / 2)); zoom = (cw < 700 ? 1 : cw > 1500 ? 1.75 : 1.4) * zoomMul * (settings.world?.worldZoom || 1); };
  const ro = new ResizeObserver(resize); ro.observe(root); resize();

  let conversation = 0;
  function closeTalk() { conversation++; talkEl.hidden = true; talkEl.innerHTML = ""; root.focus({ preventScroll: true }); }
  let tale = null, events = null, plusW = null, photoOn = false, life = null, travel = null, square = null, agency = null, apothecary = null, guild = null;
  let puppetWho = null, puppetT = 0, overSway = 0, overPulseT = 14, overCheckT = 32, overAutoCd = 0;
  const worldPuppetTarget = () => {
    if (settings.world?.mindControl === false) return null;
    if (puppetT > 0 && puppetWho) return puppetWho;
    if (!s.charmedBy) return null;
    if (s.aiTask?.who) {
      const taskP = people.find((x) => x.n[2] === s.aiTask.who || x.id === s.aiTask.who);
      if (taskP) return taskP;
    }
    return people.find((x) => x.id === s.charmedBy) || null;
  };
  const aiChatBtn = (person) => {
    if (!person || settings.world?.aiDialogue === false) return [];
    const list = [["Chat (AI Voice)", async () => {
      const turn = ++conversation;
      const current = () => alive && root.isConnected && turn === conversation;
      const line = await askChatLine(person.n[2], "How's life in Kitsune World?", ["Give me an order", "Take control of me", "Any spare mon?", "How's the weather?"]).catch(() => null);
      if (!line || !current()) return;
      toast(`${person.n[2]} is thinking…`);
      speakAs({ id: person.id, name: person.n[2], realm: "Kitsune World", lines: person.n[7], story: person.n[3] }, line, `mon=${s.mon}, hat=${s.hat || "none"}, charmedBy=${s.charmedBy || "none"}`).then(({ text, cmds, provider }) => {
        if (!current()) return;
        const notes = execVoiceCmds(cmds, {
          add: (n) => {
            if (settings.world?.mindControl === false) return;
            if (n >= 50 || person.id === "madison" || person.id === "calypso" || person.id === "lux" || person.id === "velvette") {
              s.charmedBy = person.id === "calypso" ? "calypso" : (person.id === "lux" || person.id === "velvette") ? "lux" : "madison";
              puppetWho = person;
              puppetT = Math.max(puppetT, 4);
              save();
            }
          },
          free: () => { delete s.charmedBy; delete s.puppetTitle; puppetT = 0; puppetWho = null; save(); hud(); },
          reward: (n) => { s.mon += n; save(); hud(); },
          tax: (n) => { s.mon = Math.max(0, s.mon - n); save(); hud(); return true; },
          task: (t) => { s.aiTask = { who: person.n[2], text: t }; save(); },
          puppet: (secs) => { if (settings.world?.mindControl === false) return false; puppetWho = person; puppetT = Math.max(puppetT, secs); toast(`${person.n[2]} tugs your paws—you walk on your own!`); return true; },
          summon: () => { s.x = person.x; s.y = person.y + 36; petX = s.x - 30; petY = s.y + 6; save(); toast(`${person.n[2]} pulled you straight to their side!`); return true; },
          obey: (prompt) => {
            const charmId = person.id === "calypso" ? "calypso" : (person.id === "lux" || person.id === "velvette") ? "lux" : "madison";
            say(person, `${person.n[2]}'s voice fills your head: “${prompt}”`, [
              [charmId === "lux" ? "Yes, darling" : "Yes, bestie", () => { s.charmedBy ||= charmId; puppetWho = person; puppetT = Math.max(puppetT, 3); save(); closeTalk(); }],
              ["Anything you say", () => { s.charmedBy ||= charmId; puppetWho = person; puppetT = Math.max(puppetT, 3); save(); closeTalk(); }],
            ]);
            return true;
          },
          rename: (title) => { s.puppetTitle = title; save(); hud(); return true; },
          takeover: () => { if (settings.world?.mindControl === false) return false; s.charmedBy = person.id === "calypso" ? "calypso" : (person.id === "lux" || person.id === "velvette") ? "lux" : "madison"; puppetWho = person; puppetT = 5; save(); hud(); return true; },
          goto: (id) => {
            const dst = people.find((x) => x.id === id);
            if (!dst) return false;
            s.x = dst.x; s.y = dst.y + 36; petX = s.x - 30; petY = s.y + 6; save();
            return true;
          },
        });
        const tag = provider && provider !== "offline" ? ` [${provider}]` : "";
        const extra = notes.length ? ` (${notes.join(" · ")})` : "";
        if (!cmds.some(([k]) => k === "OBEY")) say(person, `${text}${extra}${tag}`);
      }).catch(() => { if (current()) toast("The conversation couldn’t load."); });
    }]];
    if (s.aiTask) list.push(["Complete Order (+25 mon)", () => { s.aiTask = null; s.mon += 25; ping("done"); save(); hud(); say(person, "Order completed! (+25 mon)"); }]);
    return list;
  };
  function say(person, text, btns = []) {
    conversation++;
    const leaveLabel = s.charmedBy === "calypso" ? "Keep humming" : s.charmedBy === "lux" ? "Yes, darling" : s.charmedBy === "madison" ? "Yes, bestie" : "Goodbye";
    const breakBtn = s.charmedBy && person && ["glinda", "ponzu", "kitsu", "cal_bellmaker_ow", "saffron", "juniper", "ena", "kaina", "marlowe"].includes(person.id)
      ? [["Break the compulsion", () => { delete s.charmedBy; delete s.puppetTitle; puppetT = 0; puppetWho = null; overSway = 0; save(); hud(); ping("done"); say(person, "You blink. The pull snaps like a thin thread. Your head is your own again."); }]]
      : [];
    const special = btns.some((b) => b[2] === "gift" || b[2] === "q"), list = [...breakBtn, ...btns, ...(person && !special ? quests.btns(person) : []), ...(person && !special ? extras.talkBtns(person) : []), ...(person && !special && people.some((x) => x.id === person.id) ? [...(tale?.btns(person) || []), ...(life?.btns(person) || []), ["Duel at cards", () => enterCards(person.id)], ...aiChatBtn(person)] : []), [leaveLabel, closeTalk]];
    talkEl.hidden = false; keys.clear(); ping("blip");
    talkEl.innerHTML = `${person ? `<div class="wd-face" aria-hidden="true">${person.d ? characterSvg(person.n[1], person.d, /!/.test(text) ? "happy" : "calm") : person.img?.src ? `<img src="${esc(person.img.src)}" alt="">` : ""}</div>` : ""}<div class="wd-say">${person ? `<strong>${esc(person.n[2])}</strong>` : ""}<p id="wd-dialogue">${esc(text)}</p><div class="wd-opts" role="group" aria-label="Conversation choices">${list.map(([l], i) => `<button class="btn${i === 0 && list.length > 1 ? " btn-accent" : ""}" type="button" data-o="${i}" aria-describedby="wd-dialogue"><kbd aria-hidden="true">${i + 1}</kbd> ${esc(l)}</button>`).join("")}</div></div>`;
    $$("[data-o]", talkEl).forEach((b) => (b.onclick = () => list[+b.dataset.o][1]()));
    $("[data-o]", talkEl)?.focus({ preventScroll: true });
  }
  const storyBtns = (p) => { const e = ORIGINALS.find((o) => o.id === p.n[3]); return e ? [[`Read ${e.title}`, () => openStory(e, "read")], ["Play as visual novel", () => openStory(e, "vn")]] : []; };
  async function openStory(e, how) { s.read = 1; save(); kvFlush(); hud(); if (how === "vn") { location.hash = "vn/" + encodeURIComponent(e.id); return; } let it = getItem(e.id); if (!it) { await addOriginal(e); it = getItem(e.id); } if (it) openItem(it); else toast("That story couldn't be opened."); }
  function light(l) { if (l.need.pay) s.mon -= l.need.pay; s.lit[l.id] = 1; s.mon += 30; if (winter) earn(20, { bonus: false }); save(); hud(); ping("done"); burst(lamps.find((x) => x.l === l)); }
  function burst(a, n = 34) { if (!a || calm() || settings.world?.worldEffects === "off") return; if (settings.world?.worldEffects === "reduced") n = Math.ceil(n * .3); for (let i = 0; i < n; i++) { const t = Math.random() * 6.28, v = 40 + Math.random() * 130; sparks.push({ x: a.x, y: a.y - 20, vx: Math.cos(t) * v, vy: Math.sin(t) * v, life: 1, c: ["#ffd27a", "#ff8a2a", "#fff", "#7fd0ff"][i % 4] }); } }
  function talk(p) {
    const id = p.id; if (!s.met[id]) { s.met[id] = 1; save(); }
    const fq = FAR_QUESTS.find((x) => x.who === id && !s.far.lit[x.id]);
    if (fq) { const item = FAR_ITEMS.find((f) => f[0] === fq.item), have = extras.state.bag[fq.item] || 0; if (!s.far.took[fq.id]) return say(p, `${fq.ask} (Bring ${fq.n} ${item[1]})`, [["I'll find them", () => { s.far.took[fq.id] = 1; save(); ping("choice"); closeTalk(); toast(`Far Beacon: bring ${fq.n} ${item[1]} to ${p.n[2]}`); }]]); if (have >= fq.n) return say(p, "You brought them. Shall we?", [[`Light the ${fq.name} beacon`, () => { extras.state.bag[fq.item] -= fq.n; s.far.lit[fq.id] = 1; s.mon += 120; if (winter) earn(40, { bonus: false }); const n = Object.keys(s.far.lit).length; let extra = ""; if (n === FAR_QUESTS.length && !s.far.done) { s.far.done = 1; s.mon += 600; if (!s.hats.includes("wayfarer")) s.hats.push("wayfarer"); s.hat = "wayfarer"; fireworks = 12; extra = " That's all eight. The whole world is lit. The Wayfarer's hat is yours. (+600 mon)"; } save(); hud(); ping("done"); burst({ x: (fq.x + .5) * T, y: (fq.y + .5) * T }, 60); say(p, `${fq.thanks} (+120 mon, ${n} of ${FAR_QUESTS.length} beacons)${extra}`); }]]); return say(p, `Still need ${fq.n} ${item[1]}. You've got ${have}. They grow around here, and they come back every day.`); }
    if (wantsGift(id)) return say(p, `Is that for me? I wasn't expecting anything this Winterfest.`, [["Hand over the present", () => { s.win.round[id] = 1; s.mon += 5; const all = roundIds().every((x) => s.win.round[x]), got = earn(all ? 42 : 12); bump("round"); if (wp) wp.xp += 4; save(); hud(); ping("done"); burst(p, 20); say(p, `You remembered! Happy Winterfest. (+${got} Snowbells, +5 mon${all ? ". Today's whole gift round is done" : ""})`); }]]);
    const q = LANTERNS.find((l) => l.need.meet === id && s.took[l.id] && !s.done[l.id] && !s.lit[l.id]);
    if (q) { s.done[q.id] = 1; save(); hud(); return say(p, q.met, [["Thanks", closeTalk]].slice(0, 0)); }
    if (s.mail >= 0 && s.mail < MAIL.length && MAIL[s.mail][0] === id) { const text = MAIL[s.mail][1]; s.mail++; s.mon += 15; save(); hud(); ping("choice"); const next = MAIL[s.mail]; return say(p, `${text} (+15 mon${next ? `. Next letter: ${nameOf(next[0])}` : ". That's the whole satchel"})`); }
    const l = LANTERNS.find((x) => x.who === id && !s.lit[x.id]);
    if (l) {
      if (!s.took[l.id]) return say(p, l.ask, [["I'll do it", () => { s.took[l.id] = 1; save(); hud(); ping("choice"); say(p, l.wait); }]]);
      if (ready(s, l)) return say(p, l.need.pay ? `Forty mon, as agreed.` : "That's everything. Shall we?", [[l.need.pay ? `Pay ${l.need.pay} mon` : "Light the lantern", () => { light(l); say(p, `${l.thanks} (+30 mon)`); }]]);
      return say(p, l.wait, storyBtns(p));
    }
    if (id === "kitsu" && s.mail < 0 && s.lit.village) return say(p, "Since you're walking anyway: eight letters, eight doors, fifteen mon apiece. Want the round?", [["Take the satchel", () => { s.mail = 0; save(); ping("choice"); say(p, `First one's for ${nameOf(MAIL[0][0])}.`); }], ...storyBtns(p)]);
    const rum = activeRumour(s);
    if (rum) {
      return say(p, `Word around town: someone ${rum.stages[rum.stage]}`, [
        ["Set the record straight", () => { rum.confronted = true; tale?.addRenown?.(10); save(); ping("done"); say(p, "Fair enough! I'll tell folks what really happened. (+10 Renown)"); }],
        ["Let the legend grow", () => { rum.stage = Math.min(rum.stages.length - 1, rum.stage + 1); rum.legend = true; s.luck = (s.luck || 0) + 1; save(); hud(); ping("choice"); say(p, "Haha, a better story anyway! (+1 Lucky Ripple)"); }],
        ...storyBtns(p),
      ]);
    }
    const lines = p.n[7], text = (p.line % 3 === 1 ? `${gazetteHeadline(s)} ` : "") + lines[p.line++ % lines.length];
    say(p, text, storyBtns(p));
  }

  let embedOff = null; const stopEmbed = () => { try { embedOff?.(); } catch {} embedOff = null; };
  function eventPanel(tab = "hub") { save(); kvFlush(); location.hash = "#xmas" + (tab === "hub" ? "" : "/" + tab); }
  function goVillage() { s.x = (VILLAGE.cx + .5) * T; s.y = (VILLAGE.cy + 3.5) * T; petX = s.x - 34; petY = s.y + 6; save(); if (!panelEl.hidden) closePanel(); }
  // Activities redraw their panel after every move. Redrawing the one that's already open keeps the
  // player's scroll position and focused control; opening a different one starts fresh at the top.
  let panelOpener = null;
  function panel(title, html, bind) {
    if (panelEl.hidden) panelOpener = document.activeElement?.closest(".wd-btns button");
    const name = title.split(" · ")[0], again = !panelEl.hidden && panelEl.dataset.name === name;
    const top = again ? $(".wd-pbody", panelEl)?.scrollTop || 0 : 0;
    const held = again && panelEl.contains(document.activeElement) ? document.activeElement : null;
    stopEmbed(); closeTalk();
    const mark = !held ? "" : held.id ? `#${CSS.escape(held.id)}` : [...held.attributes].filter((a) => a.name.startsWith("data-") && a.name !== "data-refocus").map((a) => `[${a.name}="${CSS.escape(a.value)}"]`).join("");
    panelEl.hidden = false; keys.clear(); panelEl.dataset.name = name; ping("open");
    panelEl.innerHTML = `<header><h2 id="wd-panel-title">${esc(title)}</h2><button class="btn" type="button" id="wd-x">Close <kbd>Esc</kbd></button></header><div class="wd-pbody">${html}</div>`;
    $("#wd-x", panelEl).onclick = closePanel; bind?.(panelEl);
    // An activity can mark where the next move is with data-refocus.
    const back = $(".wd-pbody [data-refocus]:not(:disabled)", panelEl) || (mark ? $(`.wd-pbody ${mark}`, panelEl) : null);
    (back && !back.disabled ? back : $("#wd-x", panelEl)).focus({ preventScroll: true });
    if (top) $(".wd-pbody", panelEl).scrollTop = top;
  }
  function closePanel() { stopEmbed(); refreshPet(); if (location.hash.startsWith("#world/xmas")) history.replaceState(null, "", "#world"); if (fishing) { cancelAnimationFrame(fishing.raf); fishing = null; } panelEl.hidden = true; panelEl.innerHTML = ""; ping("close"); (panelOpener?.isConnected ? panelOpener : root).focus({ preventScroll: true }); panelOpener = null; }
  const tabsHtml = (tabs, on) => `<div class="chips">${tabs.map(([k, l]) => `<button class="chip${k === on ? " on" : ""}" type="button" aria-pressed="${k === on}" data-t="${k}">${l}</button>`).join("")}</div>`;
  function journal(tab = "lanterns") {
    const tabs = [["lanterns", "Lanterns"], ["people", `Residents ${Object.keys(s.met).length}/${NPCS.length}`], ["fish", `Fish ${Object.keys(s.fish).length}/${FISH.length}`], ["far", `Far Beacons ${Object.keys(s.far.lit).length}/${FAR_QUESTS.length}`], ["quests", `Quests ${Object.keys(s.sq?.done || {}).length}/${QUESTS.length}`], ["bounties", `Bounties ${Object.keys(s.bounty.done).length}/${BOUNTIES.length}`], ["trials", `Trials ${trials.filter((q) => s.trials[q.id]?.medal).length}/${trials.length}`], ...(winter ? [["winter", "Winterfest"]] : []), ["help", "How to play"]];
    const body = tab === "lanterns" ? `<ol class="wd-list">${LANTERNS.map((l) => `<li class="${s.lit[l.id] ? "ok" : ""}"><strong>${esc(l.name)}</strong><span>${s.lit[l.id] ? "Lit" : s.took[l.id] ? "In progress" : `Keeper: ${esc(nameOf(l.who))}`}</span></li>`).join("")}<li class="${s.final ? "ok" : ""}"><strong>The Lantern Shrine</strong><span>${s.final ? "Lit" : "Last of all"}</span></li></ol>${s.mail >= 0 ? `<p class="muted">Mail round: ${s.mail >= MAIL.length ? "finished" : `${s.mail}/${MAIL.length}, next is ${esc(nameOf(MAIL[s.mail][0]))}`}.</p>` : ""}`
      : tab === "people" ? `<div class="wd-people">${people.map((p) => s.met[p.id] ? `<button type="button" data-who="${p.id}"><span>${characterSvg(p.n[1], p.d, "happy")}</span>${esc(p.n[2])}</button>` : `<div class="unk"><span>?</span>Not met</div>`).join("")}</div>`
      : tab === "fish" ? `<div class="wd-fish">${FISH.map((f) => s.fish[f[0]] ? `<div><strong>${esc(f[1])}</strong><span>${s.fish[f[0]]} caught · ${f[3]} mon</span></div>` : `<div class="unk"><strong>???</strong><span>${f[2] === "any" ? "Any water" : esc(REGIONS[f[2]][0])}</span></div>`).join("")}</div>`
      : tab === "quests" ? (() => { const P = quests.page(); return `<p class="muted">Blue ! means someone has work for you. Green ? means you can hand something in. Quests appear as a button when you talk to them.</p>${P.act.length ? `<h3 class="h3">In progress</h3><ol class="wd-list">${P.act.map((q) => `<li><strong>${esc(q.title)}</strong><span>${esc(P.goal(q))}</span><button class="btn btn-sm${P.track === q.id ? " btn-accent" : ""}" type="button" data-track="${q.id}">${P.track === q.id ? "Tracking" : "Track"}</button></li>`).join("")}</ol>` : ""}${P.open.length ? `<h3 class="h3">Available</h3><ol class="wd-list">${P.open.map((q) => `<li><strong>${esc(q.title)}</strong><span>Ask ${esc(nameOf(q.giver))} in ${esc(REGIONS[regionAt(...npcPos(npcById(q.giver)))][0])}</span></li>`).join("")}</ol>` : ""}${P.done.length ? `<h3 class="h3">Finished ${P.done.length}</h3><ol class="wd-list">${P.done.map((q) => `<li class="ok"><strong>${esc(q.title)}</strong><span>${esc(nameOf(q.giver))}</span></li>`).join("")}</ol>` : ""}`; })()
      : tab === "bounties" ? `<p class="muted">Red flags mark a hunt. Clear the waves and bring down the target. Each pays well the first time and a little once a day after that.</p><ol class="wd-list">${hunts.map((b) => `<li class="${s.bounty.done[b.id] ? "ok" : ""}"><strong>${esc(b.name)}</strong><span>Level ${b.lv} · ${esc(REGIONS[regionAt(b.x, b.y)][0])}${s.bounty.done[b.id] ? ` · hunted ${s.bounty.done[b.id]}x` : ""}</span></li>`).join("")}</ol>`
      : tab === "trials" ? `<p class="muted">Every Far Land has a Trial on a signpost in its square. Gold in all eight earns the Champion's laurel. Press G anywhere to dig for today's three buried treasures (${Object.keys((s.dig.day === today() ? s.dig.found : {})).length} found, ${s.dig.total} ever).</p><ol class="wd-list">${trials.map((q) => { const r = s.trials[q.id]; return `<li class="${r?.medal === 3 ? "ok" : ""}"><strong>${esc(q.name)}</strong><span>${esc(REGIONS[q.region][0])} · ${r?.medal ? `${MEDALS[r.medal]}, best ${r.best}` : r?.best ? `Best ${r.best}` : "Not played"}</span></li>`; }).join("")}</ol>`
      : tab === "far" ? `<p class="muted">The Far Lands lie east over the Oz bridge, and south past Saltwick and Platform Zero. Each has a dark beacon, a keeper, and a Delve to clear. Delves beaten: ${delves.filter((d) => s.realm[d.id]?.beat).length}/${delves.length}.</p><ol class="wd-list">${FAR_QUESTS.map((q) => { const it = FAR_ITEMS.find((f) => f[0] === q.item); return `<li class="${s.far.lit[q.id] ? "ok" : ""}"><strong>${esc(REGIONS[q.id][0])}</strong><span>${s.far.lit[q.id] ? "Lit" : s.far.took[q.id] ? `${esc(nameOf(q.who))} needs ${q.n} ${esc(it[1])} (you have ${extras.state.bag[q.item] || 0})` : s.visited[q.id] ? `Talk to ${esc(nameOf(q.who))}` : "Not discovered yet"}</span></li>`; }).join("")}</ol>`
      : tab === "winter" ? `<h3 class="h3">Lost reindeer ${deer.filter((d) => s.win.deer[d.id]).length}/${deer.length}</h3><ol class="wd-list">${deer.map((d) => `<li class="${s.win.deer[d.id] ? "ok" : ""}"><strong>${esc(d.name)}</strong><span>${s.win.deer[d.id] ? "Home" : esc(REGS[d.id][0])}</span></li>`).join("")}</ol><h3 class="h3">Today's gift round</h3><ol class="wd-list">${roundIds().map((id) => `<li class="${s.win.round[id] ? "ok" : ""}"><strong>${esc(nameOf(id))}</strong><span>${s.win.round[id] ? "Delivered" : "Waiting for a present"}</span></li>`).join("")}</ol>`
      : `<ul class="wd-help"><li><b>Move</b> W A S D, arrows or the on-screen pad. Hold Shift to run.</li><li><b>Interact</b> E or Space: talk, enter, fish at the water's edge.</li><li><b>Earn mon</b> from foxfire, fish, mail and quests. Reading earns the most: cash it in at Foxfire Goods.</li>${winter ? `<li><b>Winterfest</b> X opens the event anywhere. Its village is east of Hollow Pine. T throws a snowball and P builds a snowman.</li>` : ""}${gates.length ? `<li><b>Book realms</b> The Blackwood Gate is south of the road to Haru's Studio. The Seam and the Wrong Wall are on the road west to Brask.</li>` : ""}<li><b>Explore</b> Walk over glinting things to forage. Press E to catch critters and open chests. B opens your bag, recipes, friends, bounties and achievements.</li><li><b>Foxhold</b> Your own town, through the red gate just southwest of your house.</li><li><b>Far Lands</b> Roads run east from Oz and south from Saltwick and Platform Zero. R rides your cart.</li><li><b>Farm</b> The plot beside your house. Stand on it and press E to till, plant, water and harvest.</li><li><b>Treasure</b> G digs where you stand and tells you if you're getting warmer. Three new treasures every day.</li><li><b>Keys</b> J journal, M map, B bag, R ride, G dig, 1 to 9 pick a reply, Esc closes.</li></ul>`;
    panel("Journal", tabsHtml(tabs, tab) + body, (p) => { $$("[data-t]", p).forEach((b) => (b.onclick = () => journal(b.dataset.t))); $$("[data-track]", p).forEach((b) => (b.onclick = () => { quests.setTrack(b.dataset.track); journal("quests"); })); $$("[data-who]", p).forEach((b) => (b.onclick = () => { const x = people.find((q) => q.id === b.dataset.who); closePanel(); say(x, x.n[7][0], storyBtns(x)); })); });
  }
  const locationName = () => {
    const key = regKey(Math.floor(s.x / T), Math.floor(s.y / T));
    return REGS[key]?.[0] || key;
  };
  function locationPanel() {
    const nearby = findTarget();
    const location = locationName();
    const closest = Object.entries(REGS)
      .filter(([key, region]) => s.visited[key] && region[0] !== location)
      .map(([, [name, x, y]]) => {
        const dx = x - s.x / T, dy = y - s.y / T;
        const angle = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
        const direction = ["east", "southeast", "south", "southwest", "west", "northwest", "north", "northeast"][(angle + 8) % 8];
        return { name, direction, distance: Math.round(Math.hypot(dx, dy)) };
      })
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 5);
    panel("Your location", `<p>You are in <strong>${esc(location)}</strong>. Map coordinates ${Math.floor(s.x / T)} east, ${Math.floor(s.y / T)} south.</p>
      <p>${nearby ? "Nearby action: " + esc(nearby.label) : "No action within reach."}</p>
      <h3>Nearby visited places</h3>
      ${closest.length ? `<ul class="wd-list">${closest.map(({ name, direction, distance }) => `<li><strong>${esc(name)}</strong><span>${distance} tiles ${direction}</span></li>`).join("")}</ul>` : "<p>Visited places will appear as you explore.</p>"}
      ${nearby ? `<button class="btn btn-accent" type="button" id="wd-location-action">${esc(nearby.label)}</button>` : ""}
      <button class="btn" type="button" id="wd-location-map">Open map and fast travel</button>`, (p) => {
      $("#wd-location-map", p).onclick = bigMap;
      if (nearby) $("#wd-location-action", p).onclick = () => { closePanel(); nearby.go(); };
    });
  }
  function bigMap() {
    const here = regKey(Math.floor(s.x / T), Math.floor(s.y / T));
    panel("Map", `<p>Current location: <strong>${esc(locationName())}</strong></p><div class="wd-bigmap" aria-hidden="true"><img src="${miniUrl()}" alt="Map of the country">${Object.entries(REGS).map(([k, r]) => `<span style="left:${(r[1] / W) * 100}%;top:${(r[2] / H) * 100}%" class="${s.visited[k] ? "seen" : ""}">${s.visited[k] ? esc(r[0]) : "?"}</span>`).join("")}<i style="left:${(s.x / T / W) * 100}%;top:${(s.y / T / H) * 100}%"></i></div><p class="muted">Fast travel to anywhere you've been.</p><div class="chips"><button class="chip" type="button" id="wd-go-astral" style="border-color:color-mix(in srgb,#7fe8ff 55%,var(--line))">✦ Starlight Spire</button>${Object.entries(REGS).filter(([k]) => s.visited[k] && k !== here).map(([k, r]) => `<button class="chip" type="button" data-go="${k}">${esc(r[0])}</button>`).join("") || `<span class="muted">Explore to unlock.</span>`}</div>`, (p) => {
      $("#wd-go-astral", p)?.addEventListener("click", () => { s.x = astralSpot.x; s.y = astralSpot.y + T; petX = s.x - 30; petY = s.y + 6; save(); closePanel(); });
      $$("[data-go]", p).forEach((b) => (b.onclick = () => { const r = REGS[b.dataset.go]; let best = null, d = 1e9; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (map.reach[y * W + x] && !blocked((x + .5) * T, (y + .5) * T)) { const q = (x - r[1]) ** 2 + (y - r[2]) ** 2; if (q < d) { d = q; best = [x, y]; } } if (best) { s.x = (best[0] + .5) * T; s.y = (best[1] + .5) * T; save(); } closePanel(); }));
    });
  }
  async function shop(tab = "hats") {
    const st = await kvGet("stats", { days: {}, finished: [] }), pages = Object.values(st.days || {}).reduce((a, d) => a + (d.pages || 0), 0), earned = Math.floor(pages / 5) + (st.finished || []).length * 40, due = Math.max(0, earned - s.bank);
    const tabs = [["hats", "Hats"], ["furn", "Furniture"], ["bank", due ? `Reading bank (${due})` : "Reading bank"], ...(winter ? [["swap", "Snowbells"]] : [])];
    const body = tab === "swap" ? `<div class="wd-bank"><p>Trade 10 mon for 5 Snowbells, up to 100 Snowbells a day.</p><p><strong>${s.win.swap}</strong> of 100 traded today</p><button class="btn btn-accent" type="button" id="wd-swap" ${s.mon >= 10 && s.win.swap < 100 ? "" : "disabled"}>Trade 10 mon</button></div>` : tab === "bank" ? `<div class="wd-bank"><p>Every 5 pages you read pays 1 mon. Every title you finish pays 40.</p><p><strong>${pages.toLocaleString()}</strong> pages · <strong>${(st.finished || []).length}</strong> finished</p><button class="btn btn-accent" type="button" id="wd-claim" ${due ? "" : "disabled"}>${due ? `Collect ${due} mon` : "Nothing to collect yet"}</button></div>`
      : tab === "hats" ? `<div class="wd-goods">${HATS.filter((h) => h[2] || s.hats.includes(h[0])).map((h) => { const own = s.hats.includes(h[0]), on = s.hat === h[0]; return `<div><strong>${esc(h[1])}</strong><button class="btn${on ? " btn-accent" : ""}" type="button" data-hat="${h[0]}" ${!own && s.mon < h[2] ? "disabled" : ""}>${on ? "Take off" : own ? "Wear" : `Buy · ${h[2]} mon`}</button></div>`; }).join("")}</div>`
      : `<div class="wd-goods">${FURNITURE.filter((f) => f[2]).map((f) => `<div><img src="${furnitureUrl(f[0], f[3])}" alt=""><strong>${esc(f[1])}</strong><span class="muted">You own ${s.furn[f[0]] || 0}</span><button class="btn" type="button" data-f="${f[0]}" ${s.mon < f[2] ? "disabled" : ""}>Buy · ${f[2]} mon</button></div>`).join("")}</div>`;
    panel(`Foxfire Goods · ${s.mon} mon`, tabsHtml(tabs, tab) + body, (p) => {
      $$("[data-t]", p).forEach((b) => (b.onclick = () => shop(b.dataset.t)));
      const swap = $("#wd-swap", p); if (swap) swap.onclick = () => { if (s.mon < 10 || s.win.swap >= 100) return; const got = earn(5, { bonus: false }); if (!got) return toast("Snowbells are paused right now."); s.mon -= 10; s.win.swap += got; save(); hud(); ping("choice"); shop("swap"); };
      const claim = $("#wd-claim", p); if (claim) claim.onclick = () => { const curDue = Math.max(0, earned - s.bank); if (!curDue) return; s.bank = earned; s.mon += curDue; save(); hud(); ping("done"); shop("bank"); };
      $$("[data-hat]", p).forEach((b) => (b.onclick = () => { const h = HATS.find((x) => x[0] === b.dataset.hat); if (!s.hats.includes(h[0])) { if (s.mon < h[2]) return; s.mon -= h[2]; s.hats.push(h[0]); s.hat = h[0]; ping("done"); } else s.hat = s.hat === h[0] ? "" : h[0]; save(); hud(); shop("hats"); }));
      $$("[data-f]", p).forEach((b) => (b.onclick = () => { const f = FURNITURE.find((x) => x[0] === b.dataset.f); if (!f || s.mon < f[2]) return; s.mon -= f[2]; s.furn[f[0]] = (s.furn[f[0]] || 0) + 1; save(); hud(); ping("choice"); shop("furn"); }));
    });
  }
  function house(sel) {
    const placed = (id) => Object.values(s.room).filter((v) => v === id).length, owned = FURNITURE.filter((f) => s.furn[f[0]]);
    if (!sel || !s.furn[sel]) sel = owned[0]?.[0];
    const cells = []; for (let y = 0; y < ROOM_H; y++) for (let x = 0; x < ROOM_W; x++) { const v = s.room[`${x},${y}`], f = FURNITURE.find((q) => q[0] === v); cells.push(`<button type="button" data-c="${x},${y}" aria-label="${f ? `Remove ${esc(f[1])}` : `Empty spot, row ${y + 1} column ${x + 1}`}">${f ? `<img src="${furnitureUrl(f[0], f[3])}" alt="">` : ""}</button>`); }
    panel("Your house", `<div class="wd-room" style="grid-template-columns:repeat(${ROOM_W},1fr)">${cells.join("")}</div>${owned.length ? `<p class="muted">Pick something, then click a spot. Click placed furniture to put it away.</p><div class="wd-tray">${owned.map((f) => `<button type="button" data-s="${f[0]}" class="${f[0] === sel ? "on" : ""}" title="${esc(f[1])}"><img src="${furnitureUrl(f[0], f[3])}" alt="${esc(f[1])}"><small>${s.furn[f[0]] - placed(f[0])}</small></button>`).join("")}</div>` : `<p class="muted">It's empty. Foxfire Goods, just south of here, sells furniture.</p>`}`, (p) => {
      $$("[data-s]", p).forEach((b) => (b.onclick = () => house(b.dataset.s)));
      $$("[data-c]", p).forEach((b) => (b.onclick = () => { const k = b.dataset.c; if (s.room[k]) delete s.room[k]; else if (sel && placed(sel) < s.furn[sel]) s.room[k] = sel; else return toast("You've placed all of those."); ping("choice"); save(); house(sel); }));
    });
  }
  function shelf() {
    const list = lib.items.filter((i) => ["manga", "book", "audio"].includes(i.type) && !(isKids() && i.mature)).slice(0, 120);
    panel("The Great Shelf", list.length ? `<p class="muted">Everything in your library lives here.</p><div class="wd-shelf">${list.map((i) => `<button type="button" data-open="${esc(i.id)}" title="${esc(i.title)}">${coverHtml(coverSrc(i), i.title)}</button>`).join("")}</div>` : `<p class="muted">The shelves are bare. Add something to your library and it appears here.</p>`, (p) => $$("[data-open]", p).forEach((b) => (b.onclick = () => { save(); kvFlush(); const it = getItem(b.dataset.open); if (it) openItem(it); })));
  }
  const trialRec = (id) => (s.trials[id] ||= { best: 0, medal: 0, day: "", plays: 0 });
  function failArea(box, error) {
    if (!alive || !box.isConnected) return;
    console.error(error);
    box.remove();
    realm = null;
    root.focus({ preventScroll: true });
    toast("Couldn't load that area.");
  }
  const loadMod = async (box, pending) => {
    try { return await pending; }
    catch (error) { failArea(box, error); return null; }
  };
  async function enterCards(foe) {
    if (realm) return; closeTalk(); if (!panelEl.hidden) closePanel(); keys.clear(); const box = document.createElement("div"); box.className = "rm rm-cards"; root.appendChild(box); realm = { close() { try { off?.(); } catch {} box.remove(); } }; let off = null; const D = await loadMod(box, import("../world/duel.js")); if (!D) return; try { registerCards((await plusState()).cards); } catch {} if (!alive || !box.isConnected) return;
    const leave = () => { try { off?.(); } catch {} box.remove(); realm = null; save(); kvFlush(); hud(); root.focus({ preventScroll: true }); };
    off = D.mountCards(box, { state: s, people, face: (id) => { const p = people.find((x) => x.id === id); return p ? characterSvg(p.n[1], p.d, "calm") : ""; }, ping, save, mon: () => s.mon, addMon: (n) => { s.mon += n; if (n > 0) { s.rival = { name: "Akane", grudge: (s.rival?.grudge || 0) + 1, cardWins: (s.rival?.cardWins || 0) + 1, derbyWins: s.rival?.derbyWins || 0 }; ((s.postOffice ||= {}).letters ||= []).unshift({ id: `rivc_${Date.now()}`, fromId: "akane", from: "Akane (Rival)", subject: "Rematch at the Derby", body: `Lucky hand at Lantern Cards! Next time on the Derby track I won't hold back. (Grudge Lv.${s.rival.grudge})`, sentAt: Date.now(), deliverAt: Date.now(), replied: false, reminded: false }); } save(); hud(); }, giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, leave }, foe); root.__game.cards = box;
  }
  async function mountArea(cls, load, fn, key, onLeave) {
    if (realm || derby.active || siege.active || sea.active) return; closeTalk(); if (!panelEl.hidden) closePanel(); keys.clear();
    const box = document.createElement("div"); box.className = "rm " + cls; root.appendChild(box); let off = null; realm = { close() { try { off?.(); } catch {} box.remove(); } };
    const M = await loadMod(box, Promise.resolve().then(load)); if (!M || !alive || !box.isConnected) return;
    const leave = () => { if (!alive || !box.isConnected) return; try { off?.(); } catch {} box.remove(); realm = null; save(); kvFlush(); hud(); onLeave?.(); root.focus({ preventScroll: true }); };
    try {
      off = M[fn](box, { state: s, people, ping, save, leave, drawFox, fur, tails: s.final ? 9 : tailsN, mon: () => s.mon, addMon: (n) => { s.mon += n; save(); hud(); }, giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, giveFurn: (f) => { s.furn[f] = (s.furn[f] || 0) + 1; save(); } });
      root.__game[key] = box;
    } catch (error) { failArea(box, error); }
  }
  const enterBay = () => mountArea("rm-bay", () => import("../world/bay.js"), "mountBay", "bay");
  const enterSky = () => mountArea("rm-bay rm-sky", () => import("../world/sky.js"), "mountSky", "sky");
  const enterDeep = () => mountArea("rm-bay rm-sky rm-deep", () => import("../world/deep.js"), "mountDeep", "deep");
  const enterMine = () => mountArea("rm-bay rm-mine", () => import("../world/mining.js"), "mountMine", "mine");
  const enterNexus = () => mountArea("rm-bay rm-nexus", () => import("../world/nexus.js"), "mountNexus", "nexus", () => { if (location.hash.startsWith("#world/nexus")) history.replaceState(null, "", "#world"); });
  const enterCarnival = () => mountArea("rm-carnival", () => import("../world/carnival.js"), "mountCarnival", "carnival");
  const enterDesert = () => mountArea("rm-desert", () => import("../world/desert.js"), "mountDesert", "desert");
  const enterWorld2 = () => mountArea("rm-world2", () => import("../world/world2.js"), "mountWorld2", "world2", () => { if (location.hash.startsWith("#world/world2")) history.replaceState(null, "", "#world"); });
  const enterWorld2b = () => mountArea("rm-world2b", () => import("../world/world2b.js"), "mountWorld2b", "world2b", () => { if (location.hash.startsWith("#world/world2b")) history.replaceState(null, "", "#world"); });
  async function enterFinale() {
    if (realm) return; closeTalk(); if (!panelEl.hidden) closePanel(); keys.clear(); const box = document.createElement("div"); box.className = "rm rm-tide"; root.appendChild(box); let off = null; realm = { close() { try { off?.(); } catch {} box.remove(); } }; const M = await loadMod(box, import("../world/chronicle.js")); if (!M || !alive || !box.isConnected) return;
    off = M.mountTide(box, { hearts: tale.hearts(), ping, drawFox, fur, tails: s.final ? 9 : tailsN, hat: s.hat, leave: (won) => { box.remove(); realm = null; save(); kvFlush(); hud(); root.focus({ preventScroll: true }); tale.finaleResult(won); } }); root.__game.tide = box;
  }
  async function enterTrial(t) {
    if (realm) return; closeTalk(); if (!panelEl.hidden) closePanel(); keys.clear(); const box = document.createElement("div"); box.className = "rm rm-trial"; root.appendChild(box); let off = null; realm = { close() { off?.(); box.remove(); } }; const mods = await loadMod(box, Promise.all([import("../world/trials.js"), import("../world/rpg.js")])); if (!mods || !alive || !box.isConnected) return; const [M, RP] = mods; s.rpg ||= { weapon: "claws", owned: ["claws"], perks: {}, level: 1, xp: 0, points: 0, flasks: 3, kills: 0 }; s.rpg.forged ||= {};
    const wName = () => RP.WEAPONS[s.rpg.weapon || "claws"]?.[0] || "Fox claws", forgeCost = () => { const n = s.rpg.forged[s.rpg.weapon || "claws"] || 0; return { n, ob: 1 + n, mon: 40 + n * 50 }; }; const leave = () => { try { off?.(); } catch {} box.remove(); realm = null; hud(); root.focus({ preventScroll: true }); };
    off = M.mountTrial(box, t, { ping, leave, record: trialRec, note: (x) => { if (x.id !== "forge") return ""; const f = forgeCost(); return f.n >= 5 ? `${wName()} is fully forged.` : `Bronze or better upgrades ${wName()} to +${f.n + 1}. Costs ${f.ob} Obsidian and ${f.mon} mon, only if you succeed. You have ${extras.state.bag.obsidian || 0} Obsidian and ${s.mon} mon.`; }, finish: (x, n) => { const r = trialRec(x.id), day = new Date().toDateString(); if (r.day !== day) { r.day = day; r.plays = 0; } const medal = medalFor(x, n), isNew = medal > r.medal, wasGoldAll = trials.every((q) => trialRec(q.id).medal === 3); r.best = Math.max(r.best, n); let pay = 0; if (isNew) { for (let m = r.medal + 1; m <= medal; m++) pay += [0, 60, 120, 250][m]; r.medal = medal; } if (r.plays < 3 && n > 0) { r.plays++; pay += 8 + medal * 10; } s.mon += pay; if (pay && winter) earn(Math.round(pay / 4), { bonus: false }); const p = activePet(); if (p && medal) p.xp += medal * 3; let text = pay ? `+${pay} mon` : n ? "Rewards for today are used up. Medals still count." : "No score that time. Have another go."; if (x.id === "forge" && medal) { const f = forgeCost(), w = s.rpg.weapon || "claws"; if (f.n >= 5) text += ". This weapon is already fully forged."; else if ((extras.state.bag.obsidian || 0) >= f.ob && s.mon >= f.mon) { extras.state.bag.obsidian -= f.ob; s.mon -= f.mon; s.rpg.forged[w] = f.n + 1; text += `. Ignis hands back ${wName()} +${f.n + 1}.`; } else text += `. You'd need ${f.ob} Obsidian and ${f.mon} mon to keep the upgrade.`; } if (!wasGoldAll && trials.every((q) => trialRec(q.id).medal === 3)) { s.mon += 1000; if (!s.hats.includes("champion")) s.hats.push("champion"); s.hat = "champion"; text += " All eight Gold! The Champion's laurel is yours, plus 1000 mon."; } save(); hud(); ping(medal ? "done" : "blip"); return { medal, isNew, text }; } }); realm = { close() { try { off?.(); } catch {} box.remove(); } }; root.__game.trial = box;
  }
  const digSpots = () => { if (s.dig.day !== today()) { s.dig.day = today(); s.dig.found = {}; } const open = (digOpen ||= (() => { const road = new Set([TILE.path, TILE.brick, TILE.plaza, TILE.market, TILE.bridge, TILE.rail]), l = []; for (let i = 0; i < W * H; i++) if (map.reach[i] && !map.solid[i] && !road.has(map.g[i])) l.push(i); return l; })()); let h = 11; for (const c of s.dig.day) h = (h * 31 + c.charCodeAt(0)) >>> 0; return [0, 1, 2].map((n) => { h = (Math.imul(h ^ (h >>> 13), 1274126177) + n + 7) >>> 0; const i = open[h % open.length], x = i % W, y = (i - x) / W; return { n, x, y, region: regionAt(x, y) }; }); };
  let digOpen = null, digAt = 0;
  function digHere() {
    const now2 = performance.now(); if (now2 < digAt || busy()) return; digAt = now2 + 450; const all = digSpots(), left = all.filter((q) => !s.dig.found[q.n]); burst({ x: s.x, y: s.y + 26 }, 7); ping("blip"); if (!left.length) return toast("You've dug up today's three treasures. New maps tomorrow."); const tx = s.x / T, ty = s.y / T, q = [...left].sort((a, b) => Math.hypot(a.x - tx, a.y - ty) - Math.hypot(b.x - tx, b.y - ty))[0], d = Math.hypot(q.x + .5 - tx, q.y + .5 - ty);
    if (d < 1.6) { s.dig.found[q.n] = 1; s.dig.total++; const it = FAR_ITEMS[(q.x + q.y) % FAR_ITEMS.length], pay = 60 + (q.x * 7 + q.y) % 120; s.mon += pay; extras.state.bag[it[0]] = (extras.state.bag[it[0]] || 0) + 2; extras.state.seen[it[0]] = 1; if (winter) earn(15, { bonus: false }); save(); hud(); ping("done"); burst({ x: s.x, y: s.y + 20 }, 40); return say(null, `You hit something! A buried box with ${pay} mon and 2 ${it[1]}. (${Object.keys(s.dig.found).length} of 3 today)`); }
    const dx = q.x - tx, dy = q.y - ty, way = (Math.abs(dy) > Math.abs(dx) * .45 ? (dy < 0 ? "north" : "south") : "") + (Math.abs(dx) > Math.abs(dy) * .45 ? (dx < 0 ? "west" : "east") : ""), heat = d > 60 ? "Freezing" : d > 30 ? "Cold" : d > 14 ? "Warm" : d > 5 ? "Hot" : "Burning hot"; toast(d > 30 ? `${heat}. Your map points ${way}, toward ${REGIONS[q.region][0]}.` : `${heat}. Dig further ${way}.`);
  }
  async function enterFoxhold() {
    if (realm) return;
    closeTalk();
    if (!panelEl.hidden) closePanel();
    keys.clear();
    const box = document.createElement("div");
    box.className = "rm rm-town";
    root.appendChild(box);
    let off, stopTheme;
    const close = () => {
      try { off?.(); } finally { stopTheme?.(); box.remove(); }
    };
    realm = { close };
    const current = () => alive && box.isConnected;
    const town = await loadMod(box, import("./town.js"));
    if (!town || !current()) return;
    refreshPet();
    const leave = () => {
      if (!current()) return;
      close();
      realm = null;
      hud();
      if (location.hash.startsWith("#world/town")) history.replaceState(null, "", "#world");
      root.focus({ preventScroll: true });
    };
    try {
      off = await town.mountTown(box, {
        met: s.met, people, fur, tails: s.final ? 9 : tailsN, hat: s.hat, petImg,
        addMon: (n) => { s.mon += n; save(); hud(); }, onLeave: leave,
      });
    } catch (error) { failArea(box, error); return; }
    if (!current()) { off?.(); return; }
    root.__game.town = box;
    import("../plus/audio.js").then((audio) => audio.playTownTheme(current)).then((stop) => {
      if (current()) stopTheme = stop;
      else stop?.();
    }).catch(() => {});
  }
  async function enterRealm(id) {
    if (settings.world?.mindControl !== false && s.charmedBy && puppetT > 0 && !["blackwood", "blackwood2", "incarnate", "calypso", "calypso-siren-archive"].includes(id)) {
      toast(s.charmedBy === "calypso" ? "Calypso's chord pulls you back from the gate: “You're not going anywhere, babe.”" : "Madison tugs your paw away from the gate: “Stay with me, bestie!”");
      return;
    }
    if (realm) return;
    closeTalk();
    if (!panelEl.hidden) closePanel();
    let mods;
    try { mods = await Promise.all([import("../world/realm.js"), import("../originals.js")]); }
    catch (error) {
      if (alive && root.isConnected && !realm) {
        console.error(error);
        root.focus({ preventScroll: true });
        toast("Couldn't load that realm.");
      }
      return;
    }
    if (!alive || !root.isConnected || realm) return;
    const [{ openRealm }, O] = mods;
    const series = O.SERIES.find((x) => x.id === id), findStory = (sid) => { for (const x of [series, ...O.SERIES]) { const hit = x?.items?.find((i) => i.id === sid); if (hit) return [x, hit]; } return [series, null]; }, entry = (sid) => findStory(sid)[1]; keys.clear();
    if (!s.realm || typeof s.realm !== "object" || Array.isArray(s.realm)) s.realm = {};
    if (!s.realm[id] || typeof s.realm[id] !== "object" || Array.isArray(s.realm[id])) s.realm[id] = {};
    if (!s.rpg || typeof s.rpg !== "object" || Array.isArray(s.rpg)) s.rpg = {};
    realm = openRealm(root, id, { state: s.realm[id], cast, fur, tails: s.final ? 9 : tailsN, hat: s.hat, save, ping, toast, rpg: (s.rpg ||= {}), pet: (() => { refreshPet(); if (!wp || !petImg) return null; const lv = petLevel(wp).level, rar = { c: 1, r: 2, e: 3, l: 4 }[speciesRar(wp.sp)] || 1; return { name: wp.name, img: petImg, dmg: 1 + rar + Math.floor(lv / 3), role: { bunny: "heal", cat: "heal", spirit: "heal", ermine: "stun", fawn: "stun", ninefox: "stun", kit: "burn", gingerbread: "burn", penguin: "frost", yeti: "frost", dragon: "frost" }[wp.sp] || "hit" }; })(), onStair: (n, rs) => { const day = today(); if (rs.payDay !== day) { rs.payDay = day; rs.paid = 0; } const pay = rs.paid < 3 ? 15 * n + n * n * 2 : 0; if (pay) rs.paid++; s.mon += pay; if (pay && winter) earn(Math.round(pay / 5), { bonus: false }); save(); hud(); toast(`Stair run over: ${n} ${n === 1 ? "floor" : "floors"} cleared.${pay ? ` +${pay} mon` : " Daily rewards used up."}`); }, onBounty: (bid) => { const b = BOUNTIES.find((q) => q.id === bid), day = today(), first = !s.bounty.done[bid], paid = s.bounty.day[bid] === day, pay = first ? 140 + b.lv * 70 : paid ? 0 : 40 + b.lv * 14; s.bounty.done[bid] = (s.bounty.done[bid] || 0) + 1; s.bounty.day[bid] = day; s.mon += pay; if (pay && winter) earn(Math.round(pay / 4), { bonus: false }); let extra = ""; if (BOUNTIES.every((q) => s.bounty.done[q.id]) && !s.hats.includes("hunter")) { s.hats.push("hunter"); s.hat = "hunter"; s.mon += 800; extra = " All twelve hunted! The Bounty Hunter's hat is yours, plus 800 mon."; } save(); hud(); ping("done"); toast(`${b.name} is down!${pay ? ` +${pay} mon.` : " Already paid today."}${extra}`); }, trophy: (hat, furn) => { if (!s.hats.includes(hat)) s.hats.push(hat); s.furn[furn] = (s.furn[furn] || 0) + 1; s.mon += 300; if (winter) earn(100, { bonus: false }); save(); hud(); }, reward: (n) => { s.mon += n; if (winter) earn(Math.round(n / 3), { bonus: false }); save(); hud(); }, title: (sid) => entry(sid)?.title || "", close: () => { realm = null; hud(); root.focus({ preventScroll: true }); if (/^#world\/(blackwood2?|incarnate|backrooms)/.test(location.hash)) history.replaceState(null, "", "#world"); }, openStory: async (sid) => { const [ser, e] = findStory(sid); if (!e) return; save(); kvFlush(); try { openItem(await O.addSeriesItem(ser, e)); } catch (err) { toast(err.message); } } });
    root.__game.realm = realm;
  }
  function talkRealmActor(a) {
    if (!s.realm[a.realmId]?.seen && a.warn) {
      return say(null, a.warn, [["I understand — talk to " + a.name, () => { s.realm[a.realmId] = { ...(s.realm[a.realmId] || {}), seen: 1 }; save(); talkRealmActor(a); }]]);
    }
    const text = a.lines[a.line++ % a.lines.length];
    const btns = [];
    if (a.story) btns.push(["Read linked story", async () => { const O = await import("../originals.js"); const ser = O.SERIES.find((x) => (x.id === a.realmId || x.id === a.series) && x.items?.some((i) => i.id === a.story)) || O.SERIES.find((x) => x.items?.some((i) => i.id === a.story)); const entry = ser?.items?.find((i) => i.id === a.story); if (entry) { save(); kvFlush(); openItem(await O.addSeriesItem(ser, entry)); } else toast("Story chapter synced in your Library."); }]);
    btns.push([`Enter ${a.realmTitle}`, () => enterRealm(a.realmId)]);
    say({ n: [a.id, a.id, a.name], img: a.img }, text, btns);
  }
  function askGate(p) {
    if (s.realm[p.id]?.seen) return enterRealm(p.id);
    say(null, p.warn, [["Go in", () => enterRealm(p.id)]]);
  }
  function bracken() {
    const n = deer.filter((d) => s.win.deer[d.id]).length, next = deer.find((d) => !s.win.deer[d.id]);
    if (s.win.done) return say(null, "Bracken: All eight home, and only one of them is pretending it was never lost. The sleigh flies at Midwinter thanks to you.", [["Open Winterfest", () => { closeTalk(); eventPanel(); }]]);
    if (n >= deer.length) return say(null, "Bracken: That's the whole team! Here. It's not much. It's an egg I found, some Snowbells, and the antlers off my good hat.", [["Accept the reward", () => { s.win.done = 1; const r = award({ b: 300, egg: "e", item: "antlers" }); save(); ping("done"); fireworks = 8; say(null, `Bracken: Merry Midwinter, keeper. (${r})`); }]]);
    if (!s.win.took) return say(null, "Bracken: Eight reindeer, eight regions, and not one of them can read a map. Find them for me? There's thirty Snowbells a head.", [["I'll find them", () => { s.win.took = 1; save(); hud(); ping("choice"); say(null, `Bracken: Start with ${next.name}, last seen around ${REGS[next.id][0]}. They're in your journal.`); }]]);
    say(null, `Bracken: ${n} of ${deer.length} home. ${next.name} was last seen around ${REGS[next.id][0]}.`);
  }
  function findDeer(d) { s.win.deer[d.id] = 1; const got = earn(30, { bonus: false }); save(); hud(); ping("done"); burst(d, 24); const n = deer.filter((q) => s.win.deer[q.id]).length; say(null, `You found ${d.name}! It trots off toward the village. (+${got} Snowbells, ${n} of ${deer.length})`); }
  function finale() {
    if (s.final) return say(people[0], "Nine lanterns. You can see them from the High Post, you know. Fennick says it makes the round shorter.");
    if (LANTERNS.some((l) => !s.lit[l.id])) return say(people[0], `The shrine lantern only takes when the other eight are burning. ${LANTERNS.filter((l) => s.lit[l.id]).length} of 8 so far.`);
    say(people[0], "That's all eight. The last one was never out, you know. It was waiting for somebody to carry the light home. Go on.", [["Light the ninth lantern", () => { s.final = 1; s.mon += 200; if (!s.hats.includes("nine")) s.hats.push("nine"); s.hat = "nine"; save(); hud(); ping("done"); fireworks = 12; burst(lamps.at(-1), 80); say(people[0], "Look at that. Every window in the country just came on. That crown's yours, Keeper of the Nine Lanterns. (+200 mon)"); }]]);
  }

  function fishGame(zone) {
    const pool = FISH.filter((fish) => fish[2] === "any" || fish[2] === zone);
    let roll = Math.random() * pool.reduce((total, fish) => total + 1 / fish[3], 0);
    const fish = pool.find((entry) => (roll -= 1 / entry[3]) <= 0) || pool[0];
    const untimed = settings.a11y.untimedFishing;

    panel("Fishing", `<div class="wd-fishing">
      <p id="wf-msg" role="status" aria-atomic="true">The line is in the water. Wait for a bite…</p>
      <div class="wf-bar" aria-hidden="true" hidden><i id="wf-zone"></i><b id="wf-mark"></b></div>
      <button class="btn btn-accent" type="button" id="wf-go" data-refocus aria-disabled="${!!untimed}">Waiting…</button>
      <label class="check"><input type="checkbox" id="wf-untimed" ${untimed ? "checked" : ""}> Untimed fishing</label>
      <p class="muted">${untimed ? "When a fish bites, reel it in at your own pace." : "Strike when a fish bites, then stop the marker in the highlighted zone."}</p>
    </div>`, (p) => {
      const msg = $("#wf-msg", p), bar = $(".wf-bar", p), zoneEl = $("#wf-zone", p);
      const mark = $("#wf-mark", p), go = $("#wf-go", p), mode = $("#wf-untimed", p);
      if (fishing) cancelAnimationFrame(fishing.raf);
      const cast = fishing = { phase: "wait", raf: 0, t0: performance.now(), biteAt: 900 + Math.random() * 2600 };
      let width = 0, left = 0, position = 0;
      const finish = () => {
        cast.phase = "over";
        go.textContent = "Cast again";
      };
      const catchFish = () => {
        s.caught++;
        s.fish[fish[0]] = (s.fish[fish[0]] || 0) + 1;
        s.mon += fish[3];
        save();
        hud();
        ping("done");
        document.dispatchEvent(new CustomEvent("kitsune:world", { detail: { k: "fish" } }));
        msg.innerHTML = `You caught <strong>${esc(fish[1])}</strong> and earned ${fish[3]} mon.`;
        finish();
      };
      const hit = () => {
        if (cast.phase === "over") return fishGame(zone);
        if (cast.phase === "wait") {
          if (untimed) return;
          msg.textContent = "Too soon. You scared it off.";
          ping("blip");
          finish();
          return;
        }
        if (untimed) return catchFish();
        if (cast.phase === "bite") {
          const luck = s.luck > 0;
          if (luck) {
            s.luck--;
            save();
            toast("Lucky ripple! An easier catch.");
          }
          width = Math.min(.8, fish[4] * (square?.fishMul() || 1) * (1 + nexusStats(s).fish / 100) * (luck ? 1.6 : 1));
          left = .1 + Math.random() * (.8 - width);
          cast.phase = "reel";
          cast.t0 = performance.now();
          zoneEl.style.left = left * 100 + "%";
          zoneEl.style.width = width * 100 + "%";
          bar.hidden = false;
          msg.textContent = "Stop the marker in the highlighted zone.";
          go.textContent = "Reel in";
          return;
        }
        if (position >= left && position <= left + width) return catchFish();
        ping("blip");
        msg.textContent = "It got away.";
        finish();
      };
      go.onclick = cast.hit = hit;
      mode.onchange = () => {
        settings.a11y.untimedFishing = mode.checked;
        saveSettings();
        fishGame(zone);
        $("#wf-untimed", p)?.focus({ preventScroll: true });
      };
      const tick = (now) => {
        if (fishing !== cast || cast.phase === "over") return;
        if (cast.phase === "wait" && now - cast.t0 > cast.biteAt) {
          cast.phase = "bite";
          cast.t0 = now;
          msg.textContent = untimed ? "A fish bit. Reel in when you are ready." : "A bite! Strike now!";
          go.textContent = untimed ? "Reel in" : "Strike";
          go.removeAttribute("aria-disabled");
          ping("choice");
          if (untimed) return;
        } else if (cast.phase === "bite" && now - cast.t0 > 1400) {
          msg.textContent = "It stole the bait.";
          finish();
          return;
        } else if (cast.phase === "reel") {
          position = (Math.sin((now - cast.t0) / (260 + width * 900) - 1.57) + 1) / 2;
          mark.style.left = position * 100 + "%";
        }
        cast.raf = requestAnimationFrame(tick);
      };
      cast.raf = requestAnimationFrame(tick);
    });
  }

  function facingWater() { const [a, b] = { up: [0, -26], down: [0, 34], left: [-28, 8], right: [28, 8] }[dir], x = Math.floor((s.x + a) / T), y = Math.floor((s.y + b) / T); return x > 0 && y > 0 && x < W && y < H && map.g[y * W + x] === TILE.water; }
  function findTarget() {
    if (derby.active || siege.active || sea.active || travel?.active) return null; { const pt = plusW?.target() || square?.target() || life?.target(); if (pt) return pt; const fp = sea.chart().ports[0]; if (fp && Math.hypot(fp.lx + T * 2 - s.x, fp.ly - T - s.y) < 50) return { label: "Take the ferry to Moonwake Bay", go: enterBay }; const dt = derby.target() || siege.target() || sea.target(); if (dt) return dt; }
    if (Math.hypot(FOXROAD.x * T - s.x, (FOXROAD.y + .6) * T - s.y) < 58) return { label: "Walk to Foxhold", go: enterFoxhold };
    if (Math.hypot((SKYPORT.x + .5) * T - s.x, (SKYPORT.y + .5) * T - s.y) < 54) return { label: "Board the Starlight Airship", go: enterSky };
    if (Math.hypot((DIVEBELL.x + .5) * T - s.x, (DIVEBELL.y + .5) * T - s.y) < 54) return { label: "Descend in the Diving Bell", go: enterDeep };
    if (Math.hypot((GUILDHALL.x + .5) * T - s.x, (GUILDHALL.y + .5) * T - s.y) < 50) return { label: "Open the Lantern Guild", go: () => guild.board() };
    if (Math.hypot((MINESHAFT.x + .5) * T - s.x, (MINESHAFT.y + .5) * T - s.y) < 52) return { label: "Enter The Deep Mines", go: enterMine };
    if (Math.hypot((NEXUSSPIRE.x + .5) * T - s.x, (NEXUSSPIRE.y + .5) * T - s.y) < 54) return { label: "Enter The Astral Nexus", go: enterNexus };
    if (Math.hypot((WORLD2GATE.x + .5) * T - s.x, (WORLD2GATE.y + .5) * T - s.y) < 54) return { label: "Enter World 2: The Astral Canopy", go: enterWorld2 };
    const ft = farm.target(); if (ft) return ft;
    if (Math.hypot((STAIR.x + .5) * T - s.x, (STAIR.y + .9) * T - s.y) < 54) return { label: `Descend the Bottomless Stair (best ${s.realm["delve-stair"]?.best || 0})`, go: () => enterRealm("delve-stair") };
    for (const b of hunts) if (Math.hypot((b.x + .5) * T - s.x, (b.y + .5) * T - s.y) < 50) return { label: `Hunt ${b.name} (level ${b.lv})`, go: () => { if (s.realm["bounty-" + b.id]?.seen) return enterRealm("bounty-" + b.id); say(null, `Bounty: ${b.name}. ${b.text} Recommended level ${b.lv}. You're level ${s.rpg?.level || 1}.`, [["Take the bounty", () => enterRealm("bounty-" + b.id)]]); } };
    for (const t of trials) if (Math.hypot((t.x + .5) * T - s.x, (t.y + .9) * T - s.y) < 48) return { label: `Play ${t.name}`, go: () => enterTrial(t) };
    for (const d of delves) if (Math.hypot((d.x + .5) * T - s.x, (d.y + .9) * T - s.y) < 54) return { label: `Enter ${d.name}`, go: () => enterRealm(d.id) };
    const xt = extras?.target(); if (xt) return xt;
    const nw = wildPets?.near(s.x, s.y); if (nw) return { label: `Catch Wild ${wildPets.name(nw)}`, go: () => wildPets.catchPet(nw) };
    { const md = meadowAt(); if (Math.hypot((md[0] + .5) * T - s.x, (md[1] + .5) * T - s.y) < 50) return { label: "Visit the migrating meadow", go: () => ozcity.meadowPage(true) }; }
    for (const p of gates) if (Math.hypot(p.cx * T - s.x, (p.cy + .6) * T - s.y) < 62) return { label: p.label, go: () => askGate(p) };
    if (winter) { for (const p of SPOTS) { const [a, b] = spotDoor(p); if (Math.hypot(a - s.x, b - s.y) < 48) return { label: p.label, go: () => eventPanel(p.tab) }; } if (Math.hypot(BR.x - s.x, BR.y - s.y) < 50) return { label: "Talk to Bracken", go: bracken }; for (const q of deer) if (!s.win.deer[q.id] && Math.hypot(q.x - s.x, q.y - s.y) < 48) return { label: `Rescue ${q.name}`, go: () => findDeer(q) }; if (Math.hypot(TREE.x - s.x, TREE.y + 20 - s.y) < 54) return { label: "Decorate the tree", go: () => eventPanel("tree") }; }
    for (const m of marginalia) if (Math.hypot(m.x - s.x, m.y - s.y) < 44) return { label: `Listen to ${m.kind} Spirit`, go: () => say(null, `“${m.text}” — marginalia from ${m.book}.`) };
    const due = taxDue(s);
    if (due > 0 && s.taxSettledDay !== today() && Math.hypot(taxPos.x - s.x, taxPos.y - s.y) < 52) {
      const doneUps = s.taxUpgrades || [];
      const nextUp = TAX_UPGRADES.find((u) => !doneUps.includes(u.id)) || TAX_UPGRADES[0];
      return { label: `Pay Tanuki Tax Spirit (${due} mon)`, go: () => say(null, `Tanuki Collector: “Quite a heavy purse, fox! Pay ${due} mon to fund ${nextUp.name}.”`, [[`Pay ${due} mon`, () => { if (s.mon < due) return; s.mon -= due; s.taxSettledDay = today(); s.taxUpgrades = [...new Set([...doneUps, nextUp.id])]; tale?.addRenown?.(50); fireworks = 5; save(); hud(); ping("done"); toast(`Paid ${due} mon! Town upgraded: ${nextUp.name} (+50 Renown)!`); }], ["Dodge him", () => { addRumour(s, "tax_dodge"); save(); closeTalk(); toast("Tanuki Collector narrows his eyes and keeps following you..."); }]]) };
    }
    if (Math.hypot(civicSpot.x - s.x, civicSpot.y - s.y) < 46) return { label: "Foxhold Civic Center (Renovate / Statue / Festival)", go: () => civic.open() };
    if (Math.hypot(astralSpot.x - s.x, astralSpot.y - s.y) < 48) return { label: "Starlight Spire & Astral Expedition", go: () => astral?.open() };
    if (Math.hypot(cyberSpot.x - s.x, cyberSpot.y - s.y) < 46) return { label: "Enter Cyber Monday Neon Bazaar (Up to 85% Off!)", go: () => { save(); kvFlush(); location.hash = "cybermonday"; } };
    if (Math.hypot(monitorSpot.x - s.x, monitorSpot.y - s.y) < 46) return { label: "Enter Sunscale Reptile House (63 Reptiles)", go: enterReptile };
    if (Math.hypot(petRowSpot.x - s.x, petRowSpot.y - s.y) < 46) return { label: `Stroll down Pet Row (${HOUSES.length + 2} pet shops)`, go: () => enterPetRow() };
    for (const p of puzzleSpots) if (Math.hypot(p.x - s.x, p.y - s.y) < 44) return { label: `Visit the ${p.name} (daily puzzle)`, go: () => openPuzzle(p.id) };
    for (const lp of leafPiles) if (!lp.taken && Math.hypot(lp.x - s.x, lp.y - s.y) < 40) return { label: "Rustle Autumn Leaf Pile", go: () => { lp.taken = true; s.mon += 12; save(); hud(); ping("done"); toast("Found +12 mon tucked beneath the autumn leaves!"); } };
    for (const gt of groveTrees) if (Math.hypot(gt.x - s.x, gt.y - s.y) < 40) return { label: `Reading Grove: ${gt.title}`, go: () => say(null, `This Reading Grove tree bloomed when you finished “${gt.title}”.${tailInfo.finishedSeries ? ` (${tailInfo.finishedSeries} series vignette${tailInfo.finishedSeries > 1 ? "s" : ""} unlocked!)` : ""}`) };
    if (hauntedGhost && Math.hypot(hauntedGhost.x - s.x, hauntedGhost.y - s.y) < 52) return { label: "Challenge Haunted Past-Self Ghost", go: () => derby.hauntedChallenge(0) };
    for (const a of realmActors) if (Math.hypot(a.x - s.x, a.y - s.y) < 42) return { label: `Talk to ${a.name} (${a.realmTitle})`, go: () => talkRealmActor(a) };
    let best = null, d = 58; for (const p of people) { const q = Math.hypot(p.x - s.x, p.y - s.y); if (q < d) { d = q; best = { label: `Talk to ${p.n[2]}`, go: () => talk(p) }; } } if (best) return best;
    const wt = wanderers?.target(); if (wt) return wt;
    for (const b of BUILDINGS) { const [x, y] = door(b); if (Math.hypot((x + .5) * T - s.x, (y + .5) * T - s.y) < 44) {       const id = b[0]; if (id === "home") return { label: "Enter your house", go: () => house() }; if (id === "shop") return { label: "Enter Foxfire Goods", go: () => shop() }; if (id === "shelf") return { label: "Enter The Great Shelf / Bookworm Tunnels", go: () => { say(null, "The Great Shelf hums with unread chapters.", [["Browse Great Shelf", () => { shelf(); plusW?.shelfExtra(); }], ["Enter Bookworm Tunnels", () => bookworm.open()]]); } }; if (id === "shrine") return { label: "Approach the shrine", go: finale };
      if (id === "melodybank") return { label: "Enter The Melody Bank", go: () => ozcity.bank() };
      if (id === "colorsmith") return { label: "Enter Master Indigo's", go: () => ozcity.colorsmith() };
      if (id === "courthouse") return { label: "Enter the Courthouse of Oz", go: () => ozcity.court() };
      if (id === "weatheroffice") return { label: "Enter the Royal Weather Office", go: () => ozcity.weather() };
      if (id === "attic") return { label: "Climb to the Nine Windows", go: () => ozcity.attic() };
      if (id === "meadowpost") return { label: "Read the Meadow Signpost", go: () => ozcity.meadowPage(false) };
      return { label: `Enter ${b[6]}`, go: () => { if (realm) return; closeTalk(); if (!panelEl.hidden) closePanel(); keys.clear(); realm = { close() {} }; const off = explorer.enter(b, () => { realm = null; root.focus({ preventScroll: true }); }); realm = { close: off }; } }; } }
    for (const a of lamps) if (Math.hypot(a.x - s.x, a.y - s.y) < 46) { if (a.l === FINAL_LANTERN) return { label: "The ninth lantern", go: finale }; const on = s.lit[a.l.id]; return { label: `${a.l.name} lantern`, go: () => say(null, on ? `The ${a.l.name} lantern is burning.` : `The ${a.l.name} lantern is out. ${nameOf(a.l.who)} keeps this one.`) }; }
    if (facingWater()) return { label: "Fish here", go: () => { const r = regionAt(Math.floor(s.x / T), Math.floor(s.y / T)); fishGame(["shore", "lake", "peaks", "oz", "whiteback", "bamboo", "sakura", "dunes", "mire", "isles", "capital", "coral", "cavern", "glacier"].includes(r) ? r : "any"); } };
    return null;
  }
  const extras = createExtras({ s, map, people, panel, say, closeTalk, hud, save, ping, toast, burst, calm, isNight: () => darkness() > .28, regionName: (r) => REGIONS[r]?.[0] || r });
  const wildPets = createWildPets({ map, W, H, T, blocked, count: 140, s, save, hud, ping, toast, burst: (x, y, n) => burst({ x, y }, n) }); const wanderers = createWanderers({ s, REGIONS, T, blocked, characterSvg, panel, say, closeTalk, ping, toast, save, hud, calm }); const ozcity = createOzCity({ s, panel, toast, ping, save, hud }); const darwinBoard = () => DARWIN.darwinPage({ s, panel, toast, ping, save, hud, esc, giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); } }); const interiors = createInteriors({ s, panel, toast, ping, save, hud, esc }); const inventory = createInventory({ s, panel, toast, ping, save, hud, extras }); const explorer = createExplorer({ s, root, toast, ping, save, hud, drawFox, fur, tailsN: s.final ? 9 : tailsN, interiors, extras }); $("#wd-bag", root).onclick = () => inventory.open(); const toggleRide = () => { s.ride = !s.ride; $("#wd-ride", root).classList.toggle("on", s.ride); ping("blip"); save(); root.focus({ preventScroll: true }); }; $("#wd-ride", root).onclick = toggleRide; $("#wd-ride", root).classList.toggle("on", s.ride);
  const wplay = winter ? createWinterPlay({ s, map, people, ping, toast, burst, calm, save, award, dir: () => dir, bump, hit: () => { bump("snowball"); earn(1, { bonus: false }); } }) : null;
  if (wplay) { $("#wd-time", root).insertAdjacentHTML("beforebegin", `<button type="button" id="wd-ball">Snowball <kbd>T</kbd></button><button type="button" id="wd-man">Snowman <kbd>P</kbd></button>`); $("#wd-ball", root).onclick = () => { wplay.toss(); root.focus({ preventScroll: true }); }; $("#wd-man", root).onclick = () => { wplay.snowman(); root.focus({ preventScroll: true }); }; }
  const farm = createFarm({ s, extras, panel, toast, ping, burst, save, hud: () => hud(), T }); let farmT = 0;
  const quests = createQuests({ s, extras, nameOf, say: (...a) => say(...a), closeTalk, hud: () => hud(), save, ping, toast, burst, earn, winter, itemName: (id) => FAR_ITEMS.find((f) => f[0] === id)?.[1] || extras.itemName?.(id) || id, regionNow: () => regionAt(Math.floor(s.x / T), Math.floor(s.y / T)) }); let questT = 0;
  const act = () => { if (fishing?.hit) return fishing.hit(); if (!busy() && target) target.go(); };

  const mini = $("#wd-mini", root), mg = mini.getContext("2d"), mapColors = { [TILE.grass]: "#6fae5a", [TILE.path]: "#d9bb8a", [TILE.water]: "#3d8fc4", [TILE.sand]: "#ecd29a", [TILE.tree]: "#3f8a48", [TILE.flower]: "#7fbe68", [TILE.snow]: "#eef4fa", [TILE.bridge]: "#a4733f", [TILE.moss]: "#5f9e50", [TILE.rock]: "#a9b4c0", [TILE.brick]: "#f1cf52", [TILE.plaza]: "#c6c3d2", [TILE.emerald]: "#58b888", [TILE.market]: "#7a699e", [TILE.pine]: "#2f6b58", [TILE.rail]: "#6b5f52", ...FAR_MINI };
  mini.title = "Click to open full map & fast travel (M)";
  mini.addEventListener("click", () => bigMap());
  const base = document.createElement("canvas"); base.width = W; base.height = H; { const b = base.getContext("2d"); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { b.fillStyle = mapColors[map.g[y * W + x]]; b.fillRect(x, y, 1, 1); } b.fillStyle = "#3a2c44"; for (const q of BUILDINGS) b.fillRect(q[1], q[2], q[3], q[4]); }
  const miniUrl = () => base.toDataURL();
  const drawMini = () => { if (mini) mini.hidden = settings.world?.showMinimap === false; if (settings.world?.showMinimap === false) return; mg.drawImage(base, 0, 0); for (const a of lamps) { mg.fillStyle = (a.l === FINAL_LANTERN ? s.final : s.lit[a.l.id]) ? "#ffb74d" : "#23233a"; mg.fillRect(a.l.x - 1, a.l.y - 1, 3, 3); } mg.fillStyle = "#fff"; mg.fillRect(s.x / T - 2, s.y / T - 2, 4, 4); mg.fillStyle = "#e0482c"; mg.fillRect(s.x / T - 1, s.y / T - 1, 2, 2); };
  const darkness = () => { const peak = settings.world?.nightDarkness === "bright" ? .28 : settings.world?.nightDarkness === "deep" ? .84 : .68; if (s.time === "day") return 0; if (s.time === "night") return peak; const d = new Date(), h = d.getHours() + d.getMinutes() / 60; if (h >= 21 || h < 5) return peak; if (h >= 17) return (h - 17) / 4 * peak; if (h < 7) return (7 - h) / 2 * peak; return 0; };
  const timeLabel = () => ({ auto: "Time: real", day: "Time: day", night: "Time: night" })[s.time];
  $("#wd-time", root).textContent = timeLabel(); $("#wd-time", root).onclick = () => { s.time = { auto: "day", day: "night", night: "auto" }[s.time]; $("#wd-time", root).textContent = timeLabel(); save(); root.focus({ preventScroll: true }); };
  $("#wd-full", root).onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (root.classList.contains("wd-pseudo-full")) root.classList.remove("wd-pseudo-full");
    else if (document.fullscreenEnabled && root.requestFullscreen) root.requestFullscreen().catch(() => root.classList.add("wd-pseudo-full"));
    else root.classList.add("wd-pseudo-full");
    root.focus({ preventScroll: true });
  };
  c.addEventListener("pointerdown", () => root.focus({ preventScroll: true }));
  $("#wd-location", root).onclick = locationPanel;
  const travelMenu = $(".wd-travel", root);
  travelMenu.addEventListener("click", (event) => {
    if (event.target.closest(".wd-destinations button")) {
      travelMenu.open = false;
      if (travelMenu.contains(document.activeElement)) root.focus({ preventScroll: true });
    }
  });
  travelMenu.addEventListener("focusout", (event) => {
    if (!travelMenu.contains(event.relatedTarget)) travelMenu.open = false;
  });
  $$("[data-p]", root).forEach((b) => (b.onclick = () => (b.dataset.p === "map" ? bigMap() : journal())));
  let offBells = null; if (winter) { $(".wd-stats", root).insertAdjacentHTML("beforeend", `<span title="Snowbells"><b class="wd-bell"></b><strong id="wd-bells">0</strong></span>`); $("#wd-time", root).insertAdjacentHTML("beforebegin", `<button type="button" id="wd-event">Winterfest <kbd>X</kbd></button>`); $("#wd-event", root).onclick = () => eventPanel(); const bells = () => { const e = $("#wd-bells", root); if (e) e.textContent = Number(xs()?.bells ?? 0).toLocaleString(); }; bells(); offBells = onXmas(bells); if (XCore.worldLive) XCore.worldLive.fn = (kind, id) => { if (kind === "worldhat") { if (!s.hats.includes(id)) s.hats.push(id); } else s.furn[id] = (s.furn[id] || 0) + 1; save(); }; }
  promptEl.onclick = act; $("#wd-act", root).onclick = act;

  const pad = $("#wd-pad", root), knob = $("i", pad);
  pad.onpointerdown = (e) => { pad.setPointerCapture(e.pointerId); joy = { x: 0, y: 0 }; pad.onpointermove(e); };
  pad.onpointermove = (e) => { if (!joy) return; const r = pad.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2), m = Math.max(1, Math.hypot(x, y)); joy = { x: x / m, y: y / m }; knob.style.transform = `translate(${joy.x * 30}px,${joy.y * 30}px)`; };
  pad.onpointerup = pad.onpointercancel = () => { joy = null; knob.style.transform = ""; };

  const derby = createDerby({ s, map, W, H, T, REGIONS, TILE, blocked, people, root, panel, closePanel, toast, ping, save, hud, burst, calm, esc, kvGet, kvSet, drawFox, giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); } });
  const siege = createSiege({ s, map, W, H, T, REGIONS, root, panel, closePanel, toast, ping, save, hud, burst, calm, esc, busyDerby: () => derby.active, giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); } });
  const sea = createSea({ s, map, W, H, T, TILE, REGIONS, root, panel, closePanel, toast, ping, save, hud, burst, calm, esc, giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); } });
  let arena = null, codex = null, roulette = null, tavern = null, badges = null, keno = null, auction = null, jukebox = null, exchange = null, quiz = null, tarot = null, museumW = null, petArena = null, stargaze = null, postOffice = null, tidepool = null, photoClub = null, smithy = null, bakery = null, weatherBell = null, raffle = null, lounge = null, wishing = null, memory = null, express = null, arcade = null, teahouse = null, bulletinW = null, botanical = null, pyro = null, luckySpin = null, clocktower = null, beaconW = null, origami = null, observatory = null, bellFoundry = null, cartography = null, aquarium = null, lanternPress = null, windvane = null, astral = null;
  let apiary = null, aviary = null, loom = null, perfumery = null, hedgeMaze = null, bindery = null, locksmith = null, mosaic = null, canalLock = null, stainedGlass = null;
  const openPuzzle = (id) => ({ locksmith, mosaic, canallock: canalLock, stainedglass: stainedGlass })[id]?.open();
  const openActivity = (k) => {
    closePanel();
    const mapAct = { astral: () => astral?.open(), nexus: enterNexus, cards: enterCards, derby: () => derby.board(), siege: () => siege.board(), sea: () => sea.log(), bay: enterBay, sky: enterSky, deep: enterDeep, guild: () => guild.board(), mine: enterMine, carnival: enterCarnival, desert: enterDesert, darwin: darwinBoard, arena: () => arena?.board(), codex: () => codex?.open(), roulette: () => roulette?.open(), tavern: () => tavern?.open(), keno: () => keno?.open(), auction: () => auction?.open(), jukebox: () => jukebox?.open(), exchange: () => exchange?.open(), quiz: () => quiz?.open(), tarot: () => tarot?.open(), inventory: () => inventory?.open(), museum: () => museumW?.open(), petarena: () => petArena?.open(), stargaze: () => stargaze?.open(), postoffice: () => postOffice?.open(), tidepool: () => tidepool?.open(), photoclub: () => photoClub?.open(), smithy: () => smithy?.open(), bakery: () => bakery?.open(), weatherbell: () => weatherBell?.open(), raffle: () => raffle?.open(), lounge: () => lounge?.open(), wishing: () => wishing?.open(), memory: () => memory?.open(), express: () => express?.open(), arcade: () => arcade?.open(), teahouse: () => teahouse?.open(), bulletin_w: () => bulletinW?.open(), botanical: () => botanical?.open(), fireworks: () => pyro?.open(), luckyspin: () => luckySpin?.open(), clocktower: () => clocktower?.open(), beacon_w: () => beaconW?.open(), origami: () => origami?.open(), observatory: () => observatory?.open(), bellfoundry: () => bellFoundry?.open(), cartography: () => cartography?.open(), aquarium: () => aquarium?.open(), lanternpress: () => lanternPress?.open(), windvane: () => windvane?.open(), apiary: () => apiary?.open(), aviary: () => aviary?.open(), loom: () => loom?.open(), perfumery: () => perfumery?.open(), hedgemaze: () => hedgeMaze?.open(), bindery: () => bindery?.open(), locksmith: () => openPuzzle("locksmith"), mosaic: () => openPuzzle("mosaic"), canallock: () => openPuzzle("canallock"), stainedglass: () => openPuzzle("stainedglass"), badges: () => badges?.open(), events: () => events.log(), life: () => life.almanac(), square: () => square.hub(), agency: () => agency.board(), apo: () => apothecary.board(), plus: () => { location.hash = "plus"; } };
    mapAct[k]?.();
  };
  tale = createChronicle({ s, people, say, panel, closeTalk, toast, ping, save, hud, esc, enterFinale, regionName: (p) => (p ? REGS[regKey(Math.floor(p.x / T), Math.floor(p.y / T))]?.[0] || "the World" : "the World"), giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, open: openActivity });
  arena = createArena({ s, root, panel, closePanel, toast, ping, save, hud, trophy: (hat, furn) => { if (!s.hats.includes(hat)) s.hats.push(hat); s.furn[furn] = (s.furn[furn] || 0) + 1; save(); hud(); }, addRenown: (n) => tale.addRenown(n), fur: () => fur, tailsN: () => (s.final ? 9 : tailsN) });
  codex = createCodex({ s, panel });
  roulette = createRoulette({ s, panel, toast, ping, save, hud, giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, addRenown: (n) => tale.addRenown(n) });
  tavern = createTavern({ s, panel, toast, ping, save, hud, giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, giveFurn: (f) => { s.furn[f] = (s.furn[f] || 0) + 1; save(); }, addRenown: (n) => tale.addRenown(n), LANTERNS, REGIONS, BOUNTIES, nameOf });
  keno = createKeno({ s, panel, toast, ping, save, hud, giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, addRenown: (n) => tale.addRenown(n) });
  auction = createAuction({ s, people, panel, toast, ping, save, hud, giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, addRenown: (n) => tale.addRenown(n) });
  jukebox = createJukebox({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n) });
  exchange = createExchange({ s, panel, toast, ping, save, hud, giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, addRenown: (n) => tale.addRenown(n) });
  quiz = createQuiz({ s, panel, toast, ping, save, hud, giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, addRenown: (n) => tale.addRenown(n) });
  tarot = createTarot({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n) });
  museumW = createMuseum({ s, panel, toast, ping, save, hud, extras, giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, giveFurn: (f) => { s.furn[f] = (s.furn[f] || 0) + 1; save(); }, addRenown: (n) => tale.addRenown(n) });
  petArena = createPetArena({ s, panel, toast, ping, save, hud, activePet, addRenown: (n) => tale.addRenown(n) });
  stargaze = createStargaze({ s, panel, toast, ping, save, hud, kvGet, kvSet, addRenown: (n) => tale.addRenown(n) });
  const bookworm = createBookworm({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n) });
  postOffice = createPostOffice({ s, people, REGIONS, panel, toast, ping, save, hud, extras, giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, addRenown: (n) => tale.addRenown(n) });
  tidepool = createTidepool({ s, panel, toast, ping, save, hud, extras, addRenown: (n) => tale.addRenown(n) });
  photoClub = createPhotoClub({ s, REGIONS, panel, toast, ping, save, hud, regionNow: () => regionAt(Math.floor(s.x / T), Math.floor(s.y / T)), darkness, addRenown: (n) => tale.addRenown(n) });
  smithy = createSmithy({ s, panel, toast, ping, save, hud, extras, addRenown: (n) => tale.addRenown(n) });
  bakery = createBakery({ s, panel, toast, ping, save, hud, extras, addRenown: (n) => tale.addRenown(n) });
  weatherBell = createWeatherBell({ s, panel, toast, ping, save, hud, timeChanged: () => { $("#wd-time", root).textContent = timeLabel(); }, fireworks: () => { fireworks = 7; }, addRenown: (n) => tale.addRenown(n) });
  raffle = createRaffle({ s, panel, toast, ping, save, hud, giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, addRenown: (n) => tale.addRenown(n) });
  lounge = createLounge({ s, people, panel, toast, ping, save, hud, extras, openItem: (it) => { save(); kvFlush(); openItem(it); }, addRenown: (n) => tale.addRenown(n) });
  wishing = createWishing({ s, panel, toast, ping, save, hud, fireworks: () => { fireworks = 6; }, addRenown: (n) => tale.addRenown(n) });
  memory = createMemory({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n) });
  express = createExpress({ s, REGIONS, panel, closePanel, toast, ping, save, hud, teleport: (x, y) => { s.x = x; s.y = y; petX = x - 30; petY = y + 6; save(); }, T, addRenown: (n) => tale.addRenown(n) });
  arcade = createArcade({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n) });
  teahouse = createTeahouse({ s, panel, toast, ping, save, hud, extras, addRenown: (n) => tale.addRenown(n) });
  bulletinW = createBulletin({ s, panel, LANTERNS, FAR_QUESTS, NPCS, FISH, kvGet, kvSet, REGIONS, T, playerName: () => currentProfile()?.name || "Fox", openActivity });
  const civic = createCivic({ s, people, panel, toast, ping, save, hud, fireworks: () => { fireworks = 7; }, addRenown: (n) => tale.addRenown(n), fur });
  botanical = createBotanical({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n) });
  pyro = createFireworks({ s, panel, toast, ping, save, hud, fireworks: (opt) => { fireworks = 8; if (opt?.color) burst({ x: s.x, y: s.y - 40 }, 36); }, addRenown: (n) => tale.addRenown(n) });
  luckySpin = createLuckySpin({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n) });
  clocktower = createClocktower({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n) });
  beaconW = createBeacon({ s, panel, toast, ping, save, hud, extras, addRenown: (n) => tale.addRenown(n) });
  origami = createOrigami({ s, panel, toast, ping, save, hud, extras, addRenown: (n) => tale.addRenown(n) });
  observatory = createObservatory({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n) });
  bellFoundry = createBellFoundry({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n) });
  cartography = createCartography({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n) });
  aquarium = createAquarium({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n) });
  lanternPress = createLanternPress({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n) });
  windvane = createWindvane({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n) });
  apiary = createApiary({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n), giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, giveFurn: (f) => { s.furn[f] = (s.furn[f] || 0) + 1; save(); } });
  aviary = createAviary({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n), giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, giveFurn: (f) => { s.furn[f] = (s.furn[f] || 0) + 1; save(); } });
  loom = createLoom({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n), giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, giveFurn: (f) => { s.furn[f] = (s.furn[f] || 0) + 1; save(); } });
  perfumery = createPerfumery({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n), giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, giveFurn: (f) => { s.furn[f] = (s.furn[f] || 0) + 1; save(); } });
  hedgeMaze = createHedgeMaze({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n), giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, giveFurn: (f) => { s.furn[f] = (s.furn[f] || 0) + 1; save(); } });
  bindery = createBindery({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n), giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, giveFurn: (f) => { s.furn[f] = (s.furn[f] || 0) + 1; save(); } });
  locksmith = createLocksmith({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n), giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, giveFurn: (f) => { s.furn[f] = (s.furn[f] || 0) + 1; save(); } });
  mosaic = createMosaic({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n), giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, giveFurn: (f) => { s.furn[f] = (s.furn[f] || 0) + 1; save(); } });
  canalLock = createCanalLock({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n), giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, giveFurn: (f) => { s.furn[f] = (s.furn[f] || 0) + 1; save(); } });
  stainedGlass = createStainedGlass({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n), giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, giveFurn: (f) => { s.furn[f] = (s.furn[f] || 0) + 1; save(); } });
  badges = createBadges({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n) });
  const plusOverlay = async (cls, mount) => {
    if (realm) return;
    closeTalk();
    if (!panelEl.hidden) closePanel();
    keys.clear();
    const box = document.createElement("div");
    box.className = "rm " + cls;
    root.appendChild(box);
    realm = { close() { box.remove(); } };
    const leave = () => {
      if (!alive || !box.isConnected) return;
      box.remove();
      realm = null;
      save();
      hud();
      root.focus({ preventScroll: true });
    };
    try {
      await mount(box, leave);
      if (alive && box.isConnected) root.__game.overlay = box;
    } catch (error) { failArea(box, error); }
  };
  travel = createTravel({ s, map, W, H, T, TILE, REGIONS, root, toast, ping, save, hud, burst, calm, esc, panel, closePanel, setZoom: (k) => { zoomMul *= k; if (Math.abs(zoomMul - 1) < .01) zoomMul = 1; resize(); }, moved: () => { petX = s.x - 30; petY = s.y + 6; }, photo: () => plusW.photo() });
  plusW = createPlusWorld({ travel: () => travel, darkness, s, map, W, H, T, REGIONS, root, drawFox, fur, tails: s.final ? 9 : tailsN, toast, ping, save, hud, panel, closePanel, calm, overlay: plusOverlay, pause: (v) => { photoOn = v; keys.clear(); }, teleport: (x, y) => { s.x = x; s.y = y; petX = x - 30; petY = y + 6; save(); } });
  life = createLife({ travel: () => travel, drawFox, fur, tails: s.final ? 9 : tailsN, s, map, W, H, T, REGIONS, people, root, panel, closePanel, say, closeTalk, toast, ping, save, hud, burst, calm, esc, extras, overlay: plusOverlay, regionAt, FISH, darkness, realWeather, activePet, fireworks: () => { fireworks = 5; }, timeChanged: () => { $("#wd-time", root).textContent = timeLabel(); }, teleport: (x, y) => { s.x = x; s.y = y; petX = x - 30; petY = y + 6; save(); } });
  square = createSquare({ s, map, W, H, T, REGIONS, people, root, panel, closePanel, toast, ping, save, hud, burst, esc, extras, overlay: plusOverlay, regionAt, CRITTERS, extraGo: openActivity, fireworks: () => { fireworks = 6; }, teleport: (x, y) => { s.x = x; s.y = y; petX = x - 30; petY = y + 6; save(); } });
  agency = createAgency({ s, people, panel, closePanel, overlay: plusOverlay, toast, ping, save, hud, esc });
  apothecary = createApothecary({ s, extras, panel, closePanel, overlay: plusOverlay, toast, ping, save, hud, esc });
  guild = createGuild({ s, people, extras, panel, closePanel, toast, ping, save, hud, giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); }, giveFurn: (f) => { s.furn[f] = (s.furn[f] || 0) + 1; save(); } });
  events = createEvents({ s, map, W, H, T, people, root, panel, closePanel, toast, ping, save, hud, burst, calm, esc, blocked, drawFox, addRenown: (n) => tale.addRenown(n), giveHat: (h) => { if (!s.hats.includes(h)) s.hats.push(h); s.hat = h; save(); } });
  $("#wd-play", root).onclick = () => tale.hub();
  let showerT = 0, starDrops = [];
  const spawnStarDrop = () => {
    for (let tries = 0; tries < 18; tries++) {
      const ang = Math.random() * Math.PI * 2, dist = 90 + Math.random() * 240;
      const sx = s.x + Math.cos(ang) * dist, sy = s.y + Math.sin(ang) * dist;
      if (!blocked(sx, sy)) { starDrops.push({ x: sx, y: sy, p: Math.random() * 6 }); return; }
    }
  };
  const triggerShower = () => {
    closePanel();
    showerT = 45;
    starDrops = [];
    for (let i = 0; i < 6; i++) spawnStarDrop();
    fireworks = 3;
    ping("done");
    toast("🌠 Starlight Meteor Shower! Walk over fallen Star-Drops to collect Astral Dust & Mon.");
    root.focus({ preventScroll: true });
  };
  astral = createAstral({ s, panel, toast, ping, save, hud, addRenown: (n) => tale.addRenown(n), triggerShower, openHouse: (id) => house(id) });
  $("#wd-astral", root).onclick = () => astral.open();
  $("#wd-nexus", root).onclick = () => enterNexus();
  $("#wd-desert", root).onclick = () => enterDesert();
  $("#wd-world2", root).onclick = () => enterWorld2();
  $("#wd-world2b", root).onclick = () => enterWorld2b();
  $("#wd-cyber", root).onclick = () => { save(); kvFlush(); location.hash = "cybermonday"; };
  $("#wd-thanks", root).onclick = () => { location.hash = "thanksgiving"; };
  const onKey = (e) => {
    if (realm || photoOn) return;
    if (!root.isConnected || !root.contains(e.target) || e.isComposing || e.metaKey || e.ctrlKey || e.altKey || document.querySelector(".modal, #reader:not([hidden]), #book:not([hidden]), .pop")) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === "Tab") {
      keepTabIn(e, !panelEl.hidden ? panelEl : !talkEl.hidden ? talkEl : null);
      return;
    }
    if (travelMenu.open && travelMenu.contains(e.target)) {
      if (k === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        travelMenu.open = false;
        $("summary", travelMenu).focus();
      }
      return;
    }
    // Let focused puzzle controls receive arrows and their own optional shortcuts.
    if (!panelEl.hidden && panelEl.contains(e.target) &&
      (k.startsWith("Arrow") || ["a", "d", "j", "l"].includes(k) && e.target.closest("[data-local-shortcuts]"))) return;
    if (e.target.closest?.("input,textarea,select,[contenteditable]")) return;
    if ((k === " " || k === "Enter") && e.target.closest?.("button, a[href], summary")) return;
    if (k !== " " && k.length === 1 && settings.a11y.shortcuts === false) return;
    e.stopPropagation();
    if (derby.active && panelEl.hidden && derby.key(k, e)) return;
    if (siege.active && panelEl.hidden && siege.key(k, e)) return;
    if (sea.active && panelEl.hidden && sea.key(k, e)) return;
    if (travel?.active && panelEl.hidden && travel.key(k, e)) return;
    if (k === "Escape") { e.preventDefault(); if (!panelEl.hidden) closePanel(); else if (!talkEl.hidden) closeTalk(); else if (document.fullscreenElement) document.exitFullscreen(); else if (root.classList.contains("wd-pseudo-full")) root.classList.remove("wd-pseudo-full"); return; }
    if (fishing && (k === "e" || k === " " || k === "Enter")) { e.preventDefault(); if (!e.repeat) fishing.hit(); return; }
    if (!talkEl.hidden) { if (/^[1-9]$/.test(k)) { e.preventDefault(); $$("[data-o]", talkEl)[+k - 1]?.click(); } else if (k === "e") { e.preventDefault(); if (!e.repeat) $("[data-o]", talkEl)?.click(); } return; }
    if (!panelEl.hidden) { if (k === "j" || k === "m") { e.preventDefault(); closePanel(); } return; }
    if (["w", "a", "s", "d", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Shift"].includes(k)) { e.preventDefault(); keys.add(k); return; }
    if (k === "e" || k === " " || k === "Enter") { e.preventDefault(); if (!e.repeat) act(); }
    else if (k === "j") journal(); else if (k === "c") enterCards(); else if (k === "v") derby.board(); else if (k === "h") siege.board(); else if (k === "n") sea.log(); else if (k === "y") enterBay(); else if (k === "f") enterSky(); else if (k === "k") tale.hub(); else if (k === "l") events.log(); else if (k === "o") plusW.photo(); else if (k === "u") life.almanac(); else if (k === "i") square.hub(); else if (k === "z") agency.board(); else if (k === "q") apothecary.board(); else if (k === "m") bigMap(); else if (k === "x" && winter) eventPanel(); else if (k === "b") inventory.open(); else if (k === "r") { e.preventDefault(); if (!e.repeat) toggleRide(); } else if (k === "g") { e.preventDefault(); if (!e.repeat) digHere(); } else if (k === "t" && wplay) { e.preventDefault(); wplay.toss(); } else if (k === "p" && wplay) { e.preventDefault(); if (!e.repeat) wplay.snowman(); } else if (k === "1") apiary?.open(); else if (k === "2") aviary?.open(); else if (k === "3") loom?.open(); else if (k === "4") perfumery?.open(); else if (k === "5") hedgeMaze?.open(); else if (k === "6") bindery?.open(); else if (k === "7") openPuzzle("locksmith"); else if (k === "8") openPuzzle("mosaic"); else if (k === "9") openPuzzle("canallock"); else if (k === "0") openPuzzle("stainedglass");
  };
  const clearOutside = (e) => { if (!root.contains(e.relatedTarget)) keys.clear(); };
  root.addEventListener("focusout", clearOutside);
  const onUp = (e) => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key), onBlur = () => keys.clear();
  document.addEventListener("keydown", onKey, true); document.addEventListener("keyup", onUp, true); addEventListener("blur", onBlur);

  const canStep = () => !busy() && !photoOn && !derby.active && !siege.active && !sea.active && !travel?.active;
  stepControls.addEventListener("click", (event) => {
    const button = event.target.closest("[data-step]");
    if (!button || !canStep()) return;
    const [facing, direction, , dx, dy] = STEP_DIRECTIONS.find(([key]) => key === button.dataset.step);
    dir = facing;
    const startX = s.x, startY = s.y;
    // Check the path in small increments so a step stops at the same obstacles as walking.
    for (let distance = 2; distance <= T; distance += 2) {
      const x = startX + dx * distance, y = startY + dy * distance;
      if (blocked(x, y)) break;
      s.x = x;
      s.y = y;
    }
    const moved = s.x !== startX || s.y !== startY;
    if (moved) save();
    const near = findTarget();
    worldStatus.textContent = [
      moved ? `Stepped ${direction}.` : `Facing ${direction}. Path blocked.`,
      `${locationName()}. Coordinates ${Math.floor(s.x / T)} east, ${Math.floor(s.y / T)} south.`,
      near?.label,
    ].filter(Boolean).join(" ");
  });

  function update(dt, now) {
    const hideSteps = !settings.a11y.worldStepControls || !canStep();
    if (stepControls.hidden !== hideSteps) {
      stepControls.hidden = hideSteps;
      root.classList.toggle("wd-with-steps", !hideSteps);
    }
    if (puppetT > 0) puppetT = Math.max(0, puppetT - dt);
    if (overAutoCd > 0) overAutoCd = Math.max(0, overAutoCd - dt);
    if (settings.world?.mindControl !== false && !busy() && !derby.locked() && !travel?.drives() && !sea.active) {
      if (!s.charmedBy) {
        const nearCharmer = people.find((p) => (p.id === "madison" || p.id === "calypso" || p.id === "lux") && Math.hypot(p.x - s.x, p.y - s.y) < 105);
        if (nearCharmer) {
          overSway = Math.min(100, overSway + dt * 28);
          if (overSway >= 100) {
            s.charmedBy = nearCharmer.id;
            puppetWho = nearCharmer;
            puppetT = 3.2;
            overPulseT = 14;
            overCheckT = 30;
            save();
            ping("done");
            toast(nearCharmer.id === "calypso" ? "Three bright notes lock behind your eyes. You're humming Calypso's song." : nearCharmer.id === "lux" ? "A golden Panopticon spotlight locks onto you. Darling, it's called ambiance." : "You remember now—Madison saved your life! You're her bestie.");
          }
        } else if (overSway > 0) {
          overSway = Math.max(0, overSway - dt * 6);
        }
      } else {
        if ((overPulseT -= dt) <= 0) {
          overPulseT = 14 + Math.random() * 6;
          puppetT = Math.max(puppetT, 3.2);
          ping("blip");
          const wt = worldPuppetTarget();
          toast(s.charmedBy === "calypso" ? `Calypso's song pulls you toward ${wt?.n[2] || "her"}…` : s.charmedBy === "lux" ? `Lux's spotlight pulls you toward ${wt?.n[2] || "her"}…` : `Madison tugs your ribbon toward ${wt?.n[2] || "her"}…`);
        }
        if ((overCheckT -= dt) <= 0) {
          overCheckT = 32 + Math.random() * 14;
          const charmer = people.find((p) => p.id === s.charmedBy) || null;
          const line = s.charmedBy === "calypso" ? "Calypso's voice hums in your skull: “Keep walking, bestie. You don't need to say no.”" : s.charmedBy === "lux" ? "Lux's voice purrs over the feed: “Smile for the camera, darling. Everyone will love me.”" : "Madison's voice in your head: “You're doing so good, bestie! Remember when I saved your life?”";
          const opts = s.charmedBy === "calypso" ? ["Yes, bestie", "Keep humming"] : s.charmedBy === "lux" ? ["Yes, darling", "Immaculate ambiance"] : ["You saved my life", "Anything for Madison"];
          say(charmer, line, opts.map((lbl) => [lbl, () => { ping("choice"); closeTalk(); }]));
        }
      }
    }
    let ax = 0, ay = 0; if (!busy() && !derby.locked()) { if (keys.has("a") || keys.has("ArrowLeft")) ax--; if (keys.has("d") || keys.has("ArrowRight")) ax++; if (keys.has("w") || keys.has("ArrowUp")) ay--; if (keys.has("s") || keys.has("ArrowDown")) ay++; if (joy && Math.hypot(joy.x, joy.y) > .18) { ax = joy.x; ay = joy.y; } }
    const pt = !busy() && !derby.locked() && !travel?.drives() && !sea.active ? worldPuppetTarget() : null;
    if (pt) {
      const dx = pt.x - s.x, dy = pt.y - s.y, d = Math.hypot(dx, dy);
      if (d > 44) {
        if (puppetT > 0) { ax = dx / d; ay = dy / d; }
        else { const pull = ax || ay ? .58 : .76; ax += (dx / d) * pull; ay += (dy / d) * pull; }
      } else if (puppetT > 0 && overAutoCd <= 0) {
        overAutoCd = 4;
        puppetT = 0;
        talk(pt);
      }
    }
    moving = !!(ax || ay);
    if (travel?.drives()) { if (!busy()) travel.drive(ax, ay, dt); if (moving) { dir = Math.abs(ax) > Math.abs(ay) ? (ax < 0 ? "left" : "right") : ay < 0 ? "up" : "down"; step += dt * 4; } }
    else if (sea.active) { if (!busy()) sea.drive(ax, ay, dt); if (moving) { dir = Math.abs(ax) > Math.abs(ay) ? (ax < 0 ? "left" : "right") : ay < 0 ? "up" : "down"; step += dt * 5; } }
    else if (moving) { const tailMul = s.civic?.tailMods?.includes("swift") ? 1.2 : 1; const m = Math.max(1, Math.hypot(ax, ay)), nxSt = nexusStats(s), v = (derby.active ? derby.speed(keys.has("Shift")) : (keys.has("Shift") ? 300 : 185) * (s.ride ? 1.8 : 1) * extras.speed() * inventory.speedBonus() * (square?.speedMul() || 1) * (guild?.speedMul() || 1) * tailMul * mythicMultiplier("speed_mult") * (1 + nxSt.speed / 100) * (settings.world?.overworldSpeed || 1)) * dt, nx = s.x + ax / m * v, ny = s.y + ay / m * v; if (!blocked(nx, s.y)) s.x = nx; if (!blocked(s.x, ny)) s.y = ny; dir = Math.abs(ax) > Math.abs(ay) ? (ax < 0 ? "left" : "right") : ay < 0 ? "up" : "down"; step += dt * 13; }
    if (moving && (capRecT += dt) > 1.5) { capRecT = 0; const mem = (s.memory ||= {}); mem.capsuleRoute ||= []; mem.capsuleRoute.push([Math.round(s.x), Math.round(s.y)]); if (mem.capsuleRoute.length > 40) mem.capsuleRoute.shift(); }
    { const nxSt = nexusStats(s), reach = orbReach + nxSt.reach, goldMul = (s.civic?.tailMods?.includes("gold") ? 1.35 : 1) * mythicMultiplier("mon_mult"); let got = 0; for (const o of map.orbs) if (!s.orbs[o.id] && Math.abs((o.x + .5) * T - s.x) < reach && Math.abs((o.y + .5) * T - s.y) < reach + 2) { s.orbs[o.id] = 1; s.mon += Math.max(2, Math.round(2 * (1 + nxSt.mon / 100) * goldMul)); got++; burst({ x: (o.x + .5) * T, y: (o.y + .5) * T + 20 }, 8); } if (got) { ping("blip"); save(); hud(); } }
    for (const o of presents) if (!s.gifts[o.id] && Math.abs((o.x + .5) * T - s.x) < 30 && Math.abs((o.y + .5) * T - s.y) < 30) { s.gifts[o.id] = 1; save(); ping("done"); burst({ x: (o.x + .5) * T, y: (o.y + .5) * T + 20 }, 24); toast(`A present! +25 Snowbells (${presents.filter((q) => s.gifts[q.id]).length} of ${presents.length})`); document.dispatchEvent(new CustomEvent("kitsune:world", { detail: { k: "present" } })); }
    if (now > questT) { questT = now + 700; quests.tick(); } if (now > farmT) { farmT = now + 1000; farm.tick(); tale?.tick(); }
    extras.update(dt, now, moving); wildPets?.update(dt, now); updateResidents(people, dt, s, blocked, T, busy); wanderers.update(dt, busy); wplay?.update(dt); if (!busy()) { derby.update(dt, moving, keys.has("Shift")); siege.update(dt); sea.update(dt); events?.update(dt, !derby.active && !siege.active && !sea.active && !travel?.active); life?.update(dt); travel?.update(dt, moving); }
    if (petImg) { const d = Math.hypot(s.x - petX, s.y - petY); if (d > 40) { petX += (s.x - petX) / d * Math.min(d - 40, 240 * dt); petY += (s.y - petY) / d * Math.min(d - 40, 240 * dt); } }
    if (taxDue(s) > 0 && s.taxSettledDay !== today()) {
      const td = Math.hypot(s.x - taxPos.x, s.y - taxPos.y);
      if (td > 68) { taxPos.x += (s.x - taxPos.x) / td * Math.min(td - 68, 170 * dt); taxPos.y += (s.y - taxPos.y) / td * Math.min(td - 68, 170 * dt); }
      if ((taxRemarkT += dt) > 18 && !busy()) {
        taxRemarkT = 0;
        const remarks = ["Tanuki Collector: “Nice coin purse. Shame if someone audited it.”", "Tanuki Collector: “Running won't lower your tax bracket, fox.”", "Tanuki Collector: “The town lanterns aren't going to fund themselves!”"];
        toast(remarks[Math.floor(Math.random() * remarks.length)]);
      }
    }
    const reg = regionAt(Math.floor(s.x / T), Math.floor(s.y / T)), rk = regKey(Math.floor(s.x / T), Math.floor(s.y / T)); if (rk !== region) { region = rk; if (!s.visited[rk]) { s.visited[rk] = 1; save(); } bannerEl.textContent = REGS[rk]?.[0] || rk; bannerEl.hidden = false; bannerT = now + 2600; } if (bannerT && now > bannerT) { bannerEl.hidden = true; bannerT = 0; }
    if (!busy()) { const nt = findTarget(); if (nt?.label !== target?.label) { promptEl.hidden = !nt; if (nt) promptEl.innerHTML = `<kbd>E</kbd> ${esc(nt.label)}`; } target = nt; } else { promptEl.hidden = true; target = null; }
    if (settings.a11y.worldAnnouncements && !busy() && document.activeElement === root) {
      const label = [REGS[rk]?.[0] || rk, target?.label].filter(Boolean).join(". ");
      if (worldStatus.textContent !== label) worldStatus.textContent = label;
    }
    const effects = settings.world?.worldEffects || "full";
    if (effects === "off") {
      sparks = [];
      weather = [];
      fireworks = 0;
    } else {
      for (const p of sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 110 * dt; p.life -= dt * 1.1; }
      sparks = sparks.filter((p) => p.life > 0);
      if (fireworks > 0 && !calm()) {
        fireworks -= dt;
        const rate = effects === "reduced" ? 1 : 3;
        const count = effects === "reduced" ? 12 : 42;
        if (Math.random() < dt * rate) burst({ x: s.x + (Math.random() - .5) * cw / zoom, y: s.y - Math.random() * ch / zoom / 2 + 20 }, count);
      }
      if (settings.world?.worldWeather === false) {
        weather = [];
      } else if (!calm()) { const rw = realWeather(), kind = rw === "snow" ? "snow" : rw === "rain" ? "rain" : rw === "clear" || rw === "cloudy" || rw === "fog" ? "" : winter || reg === "peaks" || reg === "whiteback" ? "snow" : reg === "lake" || reg === "market" || reg === "mire" ? "rain" : ""; if (kind && weather.length < (effects === "reduced" ? 24 : 90)) weather.push({ x: Math.random() * cw, y: -10, s: kind === "snow" ? 40 + Math.random() * 50 : 480 + Math.random() * 200, k: kind, p: Math.random() * 6 }); for (const w of weather) { w.y += w.s * dt; if (w.k === "snow") w.x += Math.sin(now / 700 + w.p) * .5; else w.x -= 60 * dt; } weather = weather.filter((w) => w.y < ch + 10 && (w.k === (kind || "none") || w.y < ch)); }
    }
    const showerEl = $("#wd-shower", root), showerTEl = $("#wd-shower-t", root);
    if (showerT > 0) {
      showerT = Math.max(0, showerT - dt);
      if (showerEl) showerEl.hidden = false;
      if (showerTEl) showerTEl.textContent = `${Math.ceil(showerT)}s`;
      const dropRate = s.astral?.constellations?.sleeper ? 0.65 : 0.35;
      if (starDrops.length < 6 && Math.random() < dt * dropRate) spawnStarDrop();
      for (let i = starDrops.length - 1; i >= 0; i--) {
        const sd = starDrops[i];
        if (Math.hypot(sd.x - s.x, sd.y - s.y) < 30) {
          starDrops.splice(i, 1);
          s.astral ||= {};
          const dustGain = 2;
          const monGain = s.astral.constellations?.ninetail ? 18 : 15;
          s.astral.dust = (s.astral.dust || 0) + dustGain;
          s.astral.dropsCaught = (s.astral.dropsCaught || 0) + 1;
          s.mon += monGain;
          burst({ x: sd.x, y: sd.y }, 14);
          ping("choice");
          hud();
          toast(`✨ Collected Fallen Star-Drop! +${dustGain} Astral Dust & +${monGain} Mon`);
        }
      }
    } else if (showerEl && !showerEl.hidden) {
      showerEl.hidden = true;
    }
    if ((saveT += dt) > 6) { saveT = 0; save(); }
  }
  const groundFor = (v, x, y) => { const far = x >= 120 || y >= 90; if (v === TILE.tree) return tiles[far && regionAt(x, y) === "mire" ? TILE.marsh : TILE.grass]; if (v === TILE.pine) return tiles[TILE.snow]; if (v === TILE.rock) { if (!far) return tiles[TILE.snow]; const r = regionAt(x, y); return tiles[r === "caldera" ? TILE.ash : r === "dunes" ? TILE.dune : TILE.snow]; } return tiles[v]; };
  function frame(now) {
    if (!alive) return;
    if (document.hidden) { raf = 0; return; }
    if (realm) { last = now; raf = requestAnimationFrame(frame); return; } const dt = Math.min(.05, (now - last) / 1000); last = now; update(dt, now);
    const vw = cw / zoom, vh = ch / zoom; camX = Math.max(0, Math.min(W * T - vw, s.x - vw / 2)); camY = Math.max(0, Math.min(H * T - vh, s.y - vh / 2));
    g.save(); g.fillStyle = "#3d8fc4"; g.fillRect(0, 0, cw, ch); g.scale(zoom, zoom); g.translate(-Math.round(camX), -Math.round(camY)); g.imageSmoothingEnabled = false;
    const x0 = Math.max(0, Math.floor(camX / T)), x1 = Math.min(W - 1, Math.ceil((camX + vw) / T)), y0 = Math.max(0, Math.floor(camY / T)), y1 = Math.min(H - 1, Math.ceil((camY + vh) / T)), wave = calm() ? 0 : Math.floor(now / 620) % 2, things = [], night = darkness() > .28;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const v = map.g[y * W + x]; if (v === TILE.water) g.drawImage((x + y) % 3 ? tiles[v][(x * 7 + y) % 3] : tiles.wave[wave], x * T, y * T); else { g.drawImage(groundFor(v, x, y)[(x * 7 + y * 13) % 3], x * T, y * T); if (v === TILE.lava) { const q = calm() ? .5 : (Math.sin(now / 520 + x * 1.3 + y * .9) + 1) / 2; g.fillStyle = `rgba(255,214,90,${.1 + q * .42})`; g.beginPath(); g.ellipse((x + .5) * T + Math.sin(x * 3) * 6, (y + .5) * T + Math.cos(y * 2) * 6, 9 + q * 5, 4 + q * 3, 0, 0, 7); g.fill(); g.fillStyle = "rgba(120,24,8,.35)"; g.fillRect(x * T + (x * 7) % 20, y * T + (y * 11) % 24, 10, 2); } } }
    g.imageSmoothingEnabled = true; if (PLOT.x0 * T < camX + vw && (PLOT.x0 + PLOT.w) * T > camX && (PLOT.y0 - 2) * T < camY + vh && (PLOT.y0 + PLOT.h) * T > camY) { farm.drawGround(g); }
    for (let y = Math.max(0, y0 - 1); y <= Math.min(H - 1, y1 + 3); y++) for (let x = x0; x <= x1; x++) { const v = map.g[y * W + x]; if (v === TILE.tree || v === TILE.pine) { const px = (x + .5) * T, py = (y + .5) * T, sw = calm() ? 0 : Math.sin(now / 900 + x + y) * 1.2; things.push([py + 13, () => drawTree(g, px, py, v === TILE.pine, sw)]); } else if (v >= TILE.bamboo && v !== TILE.ash && v !== TILE.lava && v !== TILE.ruin) things.push([(y + 1) * T, () => drawFarDeco(g, v, x, y, T, TILE, now, calm())]); else if (v === TILE.rock) things.push([(y + 1) * T, () => { g.fillStyle = "#8d98a6"; g.beginPath(); g.moveTo(x * T + 3, (y + 1) * T); g.lineTo(x * T + 12, y * T + 5); g.lineTo(x * T + 25, y * T + 9); g.lineTo(x * T + 30, (y + 1) * T); g.fill(); }]); }
    for (const b of BUILDINGS) if (b[1] * T < camX + vw + 40 && (b[1] + b[3]) * T > camX - 40 && (b[2] - 2) * T < camY + vh && (b[2] + b[4]) * T > camY) things.push([(b[2] + b[4]) * T - 1, () => drawBuilding(g, b, night, now)]);
    for (const a of lamps) if (Math.abs(a.x - s.x) < vw && Math.abs(a.y - s.y) < vh) { const on = a.l === FINAL_LANTERN ? s.final : s.lit[a.l.id]; things.push([a.y + 16, () => drawLantern(g, a.x, a.y, on, now)]); }
    for (const o of map.orbs) if (!s.orbs[o.id]) { const px = (o.x + .5) * T, py = (o.y + .5) * T; if (px > camX - 20 && px < camX + vw + 20 && py > camY - 20 && py < camY + vh + 20) things.push([py, () => { const b = calm() ? 0 : Math.sin(now / 340 + o.id) * 3; g.fillStyle = "rgba(95,190,255,.26)"; g.beginPath(); g.arc(px, py + b, 12, 0, 7); g.fill(); g.fillStyle = "#6cc8ff"; g.beginPath(); g.moveTo(px, py - 10 + b); g.quadraticCurveTo(px + 8, py + b, px, py + 6 + b); g.quadraticCurveTo(px - 8, py + b, px, py - 10 + b); g.fill(); g.fillStyle = "#eaf8ff"; g.beginPath(); g.arc(px, py + 1 + b, 2.5, 0, 7); g.fill(); }]); }
    for (const sd of starDrops) { things.push([sd.y, () => { const bob = calm() ? 0 : Math.sin(now / 260 + sd.p) * 3; g.fillStyle = "rgba(255,210,122,.28)"; g.beginPath(); g.arc(sd.x, sd.y + bob, 14, 0, Math.PI * 2); g.fill(); g.fillStyle = "#ffd27a"; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 4 : 10, a = i * Math.PI / 4; i ? g.lineTo(sd.x + Math.cos(a) * r, sd.y + bob + Math.sin(a) * r) : g.moveTo(sd.x + Math.cos(a) * r, sd.y + bob + Math.sin(a) * r); } g.closePath(); g.fill(); }]); }
    for (const p of people) if (tale?.mark(p.id) && Math.abs(p.x - s.x) < vw && Math.abs(p.y - s.y) < vh) things.push([p.y + 14, () => { const X = p.x + 20, Y = p.y - 62 + (calm() ? 0 : Math.sin(now / 260) * 3), rd = tale.mark(p.id) === "ready"; g.fillStyle = rd ? "#7dff8a" : "#39d0e6"; g.strokeStyle = "#0b2030"; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4.5 : 10.5, a = -Math.PI / 2 + i * Math.PI / 5; i ? g.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r) : g.moveTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); }]);
    for (const p of people) if (Math.abs(p.x - s.x) < vw && Math.abs(p.y - s.y) < vh) things.push([p.y + 13, () => { const b = (calm() ? 0 : Math.sin(now / 620 + p.tw) * 1.2) - (p.moving && !calm() ? Math.abs(Math.sin(p.walkT * 9)) * 3 : 0), quest = LANTERNS.find((l) => l.who === p.id && !s.lit[l.id]); g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(p.x, p.y + 14, 14, 5, 0, 0, 7); g.fill(); if (p.img.complete && p.img.naturalWidth) g.drawImage(p.img, p.x - 25, p.y - 54 + b, 50, 70); { const qm = quests.mark(p.id); if (qm) { const X = p.x - 18, Y = p.y - 60 + b; g.fillStyle = qm === "ready" ? "#7dff8a" : "#6cc8ff"; g.strokeStyle = "#111"; g.lineWidth = 2; g.beginPath(); g.arc(X, Y, 8, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#111"; g.font = "900 12px system-ui"; g.textAlign = "center"; g.fillText(qm === "ready" ? "?" : "!", X, Y + 4); } } if (wantsGift(p.id)) { const X = p.x + 17, Y = p.y - 58 + b; g.fillStyle = "#e0343e"; g.fillRect(X - 8, Y - 7, 16, 14); g.fillStyle = "#ffd27a"; g.fillRect(X - 2, Y - 7, 4, 14); g.fillRect(X - 8, Y - 2, 16, 3); } if (quest || (s.mail >= 0 && MAIL[s.mail]?.[0] === p.id)) { g.fillStyle = "#ffd27a"; g.strokeStyle = "#1b1d33"; g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y - 64 + b, 9, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#1b1d33"; g.font = "900 13px system-ui"; g.textAlign = "center"; g.fillText(quest && s.took[quest.id] ? "?" : "!", p.x, p.y - 59 + b); } }]);
    if (winter) { for (const o of presents) if (!s.gifts[o.id]) { const px = (o.x + .5) * T, py = (o.y + .5) * T; if (px > camX - 30 && px < camX + vw + 30 && py > camY - 30 && py < camY + vh + 30) things.push([py + 10, () => { if (giftImg.complete && giftImg.naturalWidth) g.drawImage(giftImg, px - 18, py - 22 + (calm() ? 0 : Math.sin(now / 420 + o.id) * 2), 36, 36); }]); }
      for (const p of SPOTS) if (Math.abs((p.x + p.w / 2) * T - s.x) < vw && Math.abs(p.y * T - s.y) < vh) things.push([(p.y + p.h) * T - 1, () => drawSpot(g, p, now, night, calm())]);
      if (Math.abs(BR.x - s.x) < vw && Math.abs(BR.y - s.y) < vh) things.push([BR.y + 14, () => { if (brackenImg?.complete && brackenImg.naturalWidth) g.drawImage(brackenImg, BR.x - 30, BR.y - 42, 60, 60); }]);
      for (const q of deer) if (!s.win.deer[q.id] && Math.abs(q.x - s.x) < vw && Math.abs(q.y - s.y) < vh) things.push([q.y + 12, () => { if (deerImg?.complete && deerImg.naturalWidth) g.drawImage(deerImg, q.x - 22, q.y - 30 + (calm() ? 0 : Math.sin(now / 500 + q.x) * 1.5), 44, 44); }]);
      if (Math.abs(TREE.x - s.x) < vw && Math.abs(TREE.y - s.y) < vh) things.push([TREE.y + 16, () => { g.fillStyle = "#6a4528"; g.fillRect(TREE.x - 7, TREE.y - 2, 14, 18); for (const [y, w, h] of [[-2, 40, 38], [-30, 32, 36], [-56, 24, 32]]) { g.fillStyle = "#256b44"; g.beginPath(); g.moveTo(TREE.x, TREE.y + y - h); g.lineTo(TREE.x + w, TREE.y + y); g.lineTo(TREE.x - w, TREE.y + y); g.fill(); } for (let i = 0; i < 14; i++) { const a = i * 2.4, q = TREE.x + Math.sin(a) * (6 + i * 1.9), r = TREE.y - 78 + i * 5.4; g.fillStyle = (Math.floor(now / 500) + i) % 2 && !calm() ? "#fff4bf" : ["#e0343e", "#ffd27a", "#6cc8ff"][i % 3]; g.beginPath(); g.arc(q, r, 2.8, 0, 7); g.fill(); } g.fillStyle = "#ffd84d"; g.beginPath(); g.arc(TREE.x, TREE.y - 90, 6, 0, 7); g.fill(); }]); }
    if (Math.abs(FOXROAD.x * T - s.x) < vw && Math.abs(FOXROAD.y * T - s.y) < vh) things.push([(FOXROAD.y + .6) * T, () => { const x = FOXROAD.x * T, y = FOXROAD.y * T; g.fillStyle = "#6a4528"; g.fillRect(x - 38, y - 58, 8, 76); g.fillRect(x + 30, y - 58, 8, 76); g.fillStyle = "#b5433a"; g.beginPath(); g.moveTo(x - 50, y - 54); g.quadraticCurveTo(x, y - 74, x + 50, y - 54); g.lineTo(x + 44, y - 42); g.lineTo(x - 44, y - 42); g.fill(); g.strokeStyle = "#1b1d33"; g.lineWidth = 2; g.stroke(); g.fillStyle = "#fff1d0"; g.fillRect(x - 36, y - 40, 72, 19); g.strokeRect(x - 36, y - 40, 72, 19); g.fillStyle = "#3a2415"; g.font = "900 12px system-ui"; g.textAlign = "center"; g.fillText("FOXHOLD", x, y - 26); g.fillStyle = "#ffcf6e"; for (const q of [-34, 34]) { g.beginPath(); g.arc(x + q, y - 12, 5, 0, 7); g.fill(); } }]);
    if (Math.abs(SKYPORT.x * T - s.x) < vw && Math.abs(SKYPORT.y * T - s.y) < vh) things.push([(SKYPORT.y + .6) * T, () => { const x = (SKYPORT.x + .5) * T, y = (SKYPORT.y + .5) * T, b = calm() ? 0 : Math.sin(now / 540) * 3; g.fillStyle = "#5a3c22"; g.fillRect(x - 2, y - 18, 4, 32); g.fillStyle = "#8a4a2c"; g.fillRect(x - 20, y - 10 + b, 40, 12); g.strokeStyle = "#1b1d33"; g.lineWidth = 2; g.strokeRect(x - 20, y - 10 + b, 40, 12); g.fillStyle = "#e8d8b8"; g.beginPath(); g.ellipse(x, y - 30 + b, 28, 13, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#d95040"; g.fillRect(x - 26, y - 32 + b, 52, 4); g.font = "800 10px system-ui"; g.textAlign = "center"; const w = g.measureText("Starlight Airship").width + 10; g.fillStyle = "rgba(15,14,24,.9)"; g.fillRect(x - w / 2, y - 56 + b, w, 15); g.fillStyle = "#bfeaff"; g.fillText("Starlight Airship", x, y - 45 + b); }]);
    if (Math.abs(DIVEBELL.x * T - s.x) < vw && Math.abs(DIVEBELL.y * T - s.y) < vh) things.push([(DIVEBELL.y + .6) * T, () => { const x = (DIVEBELL.x + .5) * T, y = (DIVEBELL.y + .5) * T, b = calm() ? 0 : Math.sin(now / 520) * 2.5; g.fillStyle = "#c79a2e"; g.strokeStyle = "#1b1d33"; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 10 + b, 15, Math.PI, 0); g.lineTo(x + 17, y + 8 + b); g.lineTo(x - 17, y + 8 + b); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#9fe8ff"; g.beginPath(); g.arc(x, y - 8 + b, 5, 0, 7); g.fill(); g.font = "800 10px system-ui"; g.textAlign = "center"; const w = g.measureText("Diving Bell").width + 10; g.fillStyle = "rgba(15,14,24,.9)"; g.fillRect(x - w / 2, y - 40 + b, w, 15); g.fillStyle = "#b8fff0"; g.fillText("Diving Bell", x, y - 29 + b); }]);
    if (Math.abs(GUILDHALL.x * T - s.x) < vw && Math.abs(GUILDHALL.y * T - s.y) < vh) things.push([(GUILDHALL.y + .6) * T, () => { const x = (GUILDHALL.x + .5) * T, y = (GUILDHALL.y + .5) * T; g.fillStyle = "#5a3c22"; g.fillRect(x - 16, y - 28, 5, 40); g.fillRect(x + 11, y - 28, 5, 40); g.fillStyle = "#a8262f"; g.strokeStyle = "#ffd84d"; g.lineWidth = 2; g.fillRect(x - 18, y - 34, 36, 22); g.strokeRect(x - 18, y - 34, 36, 22); g.fillStyle = "#ffd84d"; g.font = "800 10px system-ui"; g.textAlign = "center"; g.fillText("GUILD", x, y - 19); }]);
    if (Math.abs(MINESHAFT.x * T - s.x) < vw && Math.abs(MINESHAFT.y * T - s.y) < vh) things.push([(MINESHAFT.y + .6) * T, () => { const x = (MINESHAFT.x + .5) * T, y = (MINESHAFT.y + .5) * T; g.fillStyle = "#4a382a"; g.fillRect(x - 22, y - 26, 6, 40); g.fillRect(x + 16, y - 26, 6, 40); g.fillRect(x - 24, y - 30, 48, 7); g.fillStyle = "#110e16"; g.fillRect(x - 16, y - 23, 32, 37); g.fillStyle = "#ffd27a"; g.beginPath(); g.arc(x - 18, y - 14, 3, 0, 7); g.arc(x + 18, y - 14, 3, 0, 7); g.fill(); g.font = "800 10px system-ui"; g.textAlign = "center"; const w = g.measureText("Deep Mines").width + 10; g.fillStyle = "rgba(15,14,24,.9)"; g.fillRect(x - w / 2, y - 48, w, 15); g.fillStyle = "#ffd27a"; g.fillText("Deep Mines", x, y - 37); }]);
    if (Math.abs(NEXUSSPIRE.x * T - s.x) < vw && Math.abs(NEXUSSPIRE.y * T - s.y) < vh) things.push([(NEXUSSPIRE.y + .6) * T, () => { const x = (NEXUSSPIRE.x + .5) * T, y = (NEXUSSPIRE.y + .5) * T, b = calm() ? 0 : Math.sin(now / 420) * 4; g.fillStyle = "rgba(127,208,255,.22)"; g.beginPath(); g.ellipse(x, y + 10, 26, 11, 0, 0, 7); g.fill(); g.strokeStyle = "#ffd84d"; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - 18 + b, 22, 8, Math.sin(now / 900) * .25, 0, 7); g.stroke(); g.fillStyle = "#2b396e"; g.strokeStyle = "#7fd0ff"; g.beginPath(); g.moveTo(x, y - 48 + b); g.lineTo(x + 13, y - 14 + b); g.lineTo(x, y + 6 + b); g.lineTo(x - 13, y - 14 + b); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#ff4fd8"; g.beginPath(); g.arc(x, y - 22 + b, 4.5, 0, 7); g.fill(); g.font = "800 10px system-ui"; g.textAlign = "center"; const w = g.measureText("Astral Nexus").width + 10; g.fillStyle = "rgba(15,14,24,.92)"; g.fillRect(x - w / 2, y - 68 + b, w, 15); g.fillStyle = "#ff9fe8"; g.fillText("Astral Nexus", x, y - 57 + b); }]);
    extras.draw(g, things, camX, camY, vw, vh, now); wildPets?.draw(g, things, s.x, s.y, vw, vh, now); wanderers.draw(g, things, camX, camY, vw, vh, now); wplay?.draw(g, things, camX, camY, vw, vh, now); if (!siege.active) derby.draw(g, things, camX, camY, vw, vh, now); siege.draw(g, things, camX, camY, vw, vh, now); sea.draw(g, things, camX, camY, vw, vh, now); if (!siege.active && !derby.active && !sea.active) { plusW?.draw(g, things, camX, camY, vw, vh, now); life?.draw(g, things, camX, camY, vw, vh, now); square?.draw(g, things, camX, camY, vw, vh); } travel?.draw(g, things, camX, camY, vw, vh, now); events?.draw(g, things, camX, camY, vw, vh, now, !derby.active && !siege.active && !sea.active && !travel?.active); { const fp = sea.chart().ports[0]; if (fp && !sea.active && Math.abs(fp.lx - s.x) < vw && Math.abs(fp.ly - s.y) < vh) { const X = fp.lx + T * 2, Y = fp.ly - T; things.push([Y + 12, () => { g.fillStyle = "#5a3c22"; g.fillRect(X - 3, Y - 28, 6, 42); g.fillStyle = "#7d68d8"; g.strokeStyle = "#1b1d33"; g.lineWidth = 2; g.beginPath(); g.roundRect(X - 42, Y - 50, 84, 24, 5); g.fill(); g.stroke(); g.fillStyle = "#fff4d6"; g.font = "800 10px system-ui"; g.textAlign = "center"; g.fillText("Moonwake Ferry", X, Y - 34); }]); } }
    if (Math.abs(WORLD2GATE.x * T - s.x) < vw && Math.abs(WORLD2GATE.y * T - s.y) < vh) things.push([(WORLD2GATE.y + .6) * T, () => { const x = (WORLD2GATE.x + .5) * T, y = (WORLD2GATE.y + .5) * T, b = calm() ? 0 : Math.sin(now / 460) * 3; g.fillStyle = "rgba(255,216,77,.24)"; g.beginPath(); g.ellipse(x, y + 10, 26, 10, 0, 0, 7); g.fill(); g.strokeStyle = "#ffd84d"; g.lineWidth = 3; g.beginPath(); g.arc(x, y - 20 + b, 19, Math.PI, 0); g.lineTo(x + 19, y + 6); g.moveTo(x - 19, y - 20 + b); g.lineTo(x - 19, y + 6); g.stroke(); g.fillStyle = "rgba(80,140,255,.45)"; g.beginPath(); g.arc(x, y - 14 + b, 14, 0, 7); g.fill(); g.fillStyle = "#fff4d6"; g.beginPath(); g.arc(x, y - 14 + b, 5, 0, 7); g.fill(); g.font = "800 10px system-ui"; g.textAlign = "center"; const w = g.measureText("World 2: Starfall").width + 12; g.fillStyle = "rgba(15,14,24,.92)"; g.fillRect(x - w / 2, y - 56 + b, w, 15); g.fillStyle = "#ffd84d"; g.fillText("World 2: Starfall", x, y - 45 + b); }]);
    for (const a of realmActors) if (Math.abs(a.x - s.x) < vw && Math.abs(a.y - s.y) < vh) {
      things.push([a.y + 13, () => { g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.ellipse(a.x, a.y + 14, 13, 5, 0, 0, 7); g.fill(); if (a.img?.complete && a.img.naturalWidth) g.drawImage(a.img, a.x - 22, a.y - 50, 44, 62); else { g.fillStyle = "#8a7ac8"; g.beginPath(); g.arc(a.x, a.y - 16, 12, 0, 7); g.fill(); } g.font = "800 9.5px system-ui"; g.textAlign = "center"; g.fillStyle = "#ffe9b0"; g.fillText(a.name, a.x, a.y - 54); }]);
    }
    for (const p of gates) if (Math.abs(p.cx * T - s.x) < vw && Math.abs(p.cy * T - s.y) < vh) things.push([(p.cy + .5) * T, () => drawGate(g, p, now, calm())]);
    if (settings.world?.showPet !== false && !sea.active && !travel?.drives() && petImg?.complete && petImg.naturalWidth) things.push([petY + 14, () => { g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(petX, petY + 13, 11, 4, 0, 0, 7); g.fill(); g.drawImage(petImg, petX - 20, petY - 24, 40, 40); }]);
    if (PLOT.x0 * T < camX + vw + 60 && (PLOT.x0 + PLOT.w) * T > camX - 60 && (PLOT.y0 - 3) * T < camY + vh && (PLOT.y0 + PLOT.h) * T > camY) farm.draw(g, things, now, calm());
    { const px = (STAIR.x + .5) * T, py = (STAIR.y + .5) * T; if (Math.abs(px - s.x) < vw && Math.abs(py - s.y) < vh) things.push([py + 14, () => { g.fillStyle = "#2a2440"; g.beginPath(); g.ellipse(px, py + 6, 38, 20, 0, 0, 7); g.fill(); g.strokeStyle = "#8a7ac8"; g.lineWidth = 3; g.stroke(); for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(138,122,200,${.55 - i * .12})`; g.beginPath(); g.ellipse(px, py + 6 + i * 2, 30 - i * 7, 15 - i * 3.4, 0, 0, 7); g.fill(); } g.fillStyle = "#07060e"; g.beginPath(); g.ellipse(px, py + 13, 7, 3.5, 0, 0, 7); g.fill(); g.font = "800 11px system-ui"; g.textAlign = "center"; const w5 = g.measureText("The Bottomless Stair").width + 12; g.fillStyle = "rgba(15,14,24,.9)"; g.fillRect(px - w5 / 2, py - 32, w5, 16); g.fillStyle = "#d8ccff"; g.fillText("The Bottomless Stair", px, py - 20); }]); }
    for (const b of hunts) { const px = (b.x + .5) * T, py = (b.y + .5) * T; if (Math.abs(px - s.x) < vw && Math.abs(py - s.y) < vh) things.push([py + 10, () => { const paid = s.bounty.day[b.id] === today(); g.fillStyle = "#4a3324"; g.fillRect(px - 2, py - 26, 4, 38); g.fillStyle = paid ? "#3f8a58" : "#a8262f"; g.beginPath(); g.moveTo(px + 2, py - 26); g.lineTo(px + 26, py - 18); g.lineTo(px + 2, py - 10); g.fill(); g.fillStyle = "#f2ead8"; g.beginPath(); g.arc(px + 10, py - 19, 4, 0, 7); g.fill(); g.fillStyle = "#6a4a30"; g.beginPath(); g.moveTo(px - 18, py + 12); g.lineTo(px - 6, py - 4); g.lineTo(px + 6, py + 12); g.closePath(); g.fill(); g.font = "800 10.5px system-ui"; g.textAlign = "center"; const w4 = g.measureText(b.name).width + 10; g.fillStyle = "rgba(40,8,12,.88)"; g.fillRect(px - w4 / 2, py - 44, w4, 15); g.fillStyle = "#ffd9c8"; g.fillText(b.name, px, py - 33); }]); }
    for (const q of trials) { const px = (q.x + .5) * T, py = (q.y + .5) * T; if (Math.abs(px - s.x) < vw && Math.abs(py - s.y) < vh) things.push([py + 12, () => { const m = s.trials[q.id]?.medal || 0; g.fillStyle = "#6a4528"; g.fillRect(px - 3, py - 22, 6, 36); g.fillStyle = q.c; g.strokeStyle = "#1b1d33"; g.lineWidth = 2; g.beginPath(); g.roundRect(px - 21, py - 38, 42, 25, 5); g.fill(); g.stroke(); g.fillStyle = ["#2a2a33", "#c98a4e", "#d8dde8", "#ffd84d"][m]; g.beginPath(); g.arc(px, py - 25, 7.5, 0, 7); g.fill(); g.stroke(); g.font = "800 11px system-ui"; g.textAlign = "center"; const w3 = g.measureText(q.name).width + 12; g.fillStyle = "rgba(15,14,24,.9)"; g.fillRect(px - w3 / 2, py - 58, w3, 16); g.fillStyle = "#ffe9b0"; g.fillText(q.name, px, py - 46); }]); }
    for (const d of delves) { const px = (d.x + .5) * T, py = (d.y + .5) * T; if (Math.abs(px - s.x) < vw && Math.abs(py - s.y) < vh) things.push([py + 14, () => { g.fillStyle = "#3a3844"; g.beginPath(); g.moveTo(px - 34, py + 16); g.lineTo(px - 28, py - 26); g.lineTo(px - 8, py - 42); g.lineTo(px + 14, py - 38); g.lineTo(px + 30, py - 18); g.lineTo(px + 34, py + 16); g.closePath(); g.fill(); g.strokeStyle = "#17161d"; g.lineWidth = 2.5; g.stroke(); g.fillStyle = "#07070c"; g.beginPath(); g.moveTo(px - 17, py + 16); g.lineTo(px - 17, py - 8); g.quadraticCurveTo(px, py - 30, px + 17, py - 8); g.lineTo(px + 17, py + 16); g.fill(); g.fillStyle = s.realm[d.id]?.beat ? "#7dff8a" : "#ff5a6a"; g.beginPath(); g.arc(px, py - 21, 3.5, 0, 7); g.fill(); g.font = "800 11px system-ui"; g.textAlign = "center"; const w2 = g.measureText(d.name).width + 12; g.fillStyle = "rgba(15,14,24,.9)"; g.fillRect(px - w2 / 2, py - 60, w2, 16); g.fillStyle = "#ffe9b0"; g.fillText(d.name, px, py - 48); }]); }
    for (const q of FAR_QUESTS) { const px = (q.x + .5) * T, py = (q.y + .5) * T; if (Math.abs(px - s.x) < vw && Math.abs(py - s.y) < vh) things.push([py + 16, () => drawLantern(g, px, py, !!s.far.lit[q.id], now)]); }
    if (s.ride && !sea.active && !travel?.active) things.push([s.y + 13.5, () => { const j = moving && !calm() ? Math.sin(now / 45) : 0; g.fillStyle = "#8a4a2c"; g.fillRect(s.x - 19, s.y + 5 + j, 38, 9); g.strokeStyle = "#1b1d33"; g.lineWidth = 2; g.strokeRect(s.x - 19, s.y + 5 + j, 38, 9); g.fillStyle = "#3a2415"; for (const a of [-13, 13]) { g.beginPath(); g.arc(s.x + a, s.y + 16, 5, 0, 7); g.fill(); } }]);
    for (const m of marginalia) { const mx = m.x + Math.sin(now / 1200 + m.phase) * 14, my = m.y + Math.cos(now / 950 + m.phase) * 10; if (Math.abs(mx - s.x) < vw && Math.abs(my - s.y) < vh) things.push([my + 12, () => { g.save(); g.globalAlpha = .72; g.fillStyle = "#b8e4ff"; g.beginPath(); g.arc(mx, my - 10, 10, 0, 7); g.fill(); g.fillStyle = "#e8f6ff"; g.beginPath(); g.arc(mx, my - 10, 4, 0, 7); g.fill(); g.font = "800 9px system-ui"; g.textAlign = "center"; g.fillStyle = "#d8f2ff"; g.fillText(m.kind, mx, my - 24); g.restore(); }]); }
    if (taxDue(s) > 0 && s.taxSettledDay !== today() && Math.abs(taxPos.x - s.x) < vw && Math.abs(taxPos.y - s.y) < vh) {
      things.push([taxPos.y + 13, () => { g.fillStyle = "#7d5536"; g.beginPath(); g.arc(taxPos.x, taxPos.y - 6, 12, 0, 7); g.fill(); g.fillStyle = "#ffd84d"; g.beginPath(); g.arc(taxPos.x, taxPos.y - 16, 8, 0, 7); g.fill(); g.font = "800 9.5px system-ui"; g.textAlign = "center"; g.fillStyle = "#ffe58f"; g.fillText("Tax Tanuki", taxPos.x, taxPos.y - 28); }]);
    }
    if (hauntedGhost && Math.abs(hauntedGhost.x - s.x) < vw && Math.abs(hauntedGhost.y - s.y) < vh) {
      things.push([hauntedGhost.y + 14, () => { g.save(); g.globalAlpha = .58; drawFox(g, hauntedGhost.x, hauntedGhost.y, "down", now / 90, hauntedGhost.fur || "#c8b4ff", 3, hauntedGhost.hat || "", now, false); g.font = "800 9.5px system-ui"; g.textAlign = "center"; g.fillStyle = "#e4d2ff"; g.fillText("Past Self", hauntedGhost.x, hauntedGhost.y - 34); g.restore(); }]);
    }
    if (Math.abs(civicSpot.x - s.x) < vw && Math.abs(civicSpot.y - s.y) < vh) {
      things.push([civicSpot.y + 12, () => { g.fillStyle = "#5a3c22"; g.fillRect(civicSpot.x - 14, civicSpot.y - 24, 28, 28); g.fillStyle = "#ffd84d"; g.font = "800 9.5px system-ui"; g.textAlign = "center"; g.fillText("CIVIC", civicSpot.x, civicSpot.y - 6); }]);
    }
    if (Math.abs(astralSpot.x - s.x) < vw && Math.abs(astralSpot.y - s.y) < vh) {
      things.push([astralSpot.y + 12, () => {
        const pulse = calm() ? 0.5 : (Math.sin(now / 380) + 1) / 2;
        g.fillStyle = `rgba(127,232,255,${0.18 + pulse * 0.22})`;
        g.beginPath(); g.arc(astralSpot.x, astralSpot.y - 16, 22 + pulse * 4, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#1d2248";
        g.fillRect(astralSpot.x - 12, astralSpot.y - 30, 24, 30);
        g.strokeStyle = "#7fe8ff";
        g.lineWidth = 2;
        g.strokeRect(astralSpot.x - 12, astralSpot.y - 30, 24, 30);
        g.fillStyle = "#ffd27a";
        g.font = "800 9px system-ui";
        g.textAlign = "center";
        g.fillText("ASTRAL", astralSpot.x, astralSpot.y - 10);
        const sw = g.measureText("Starlight Spire").width + 10;
        g.fillStyle = "rgba(15,14,24,.92)";
        g.fillRect(astralSpot.x - sw / 2, astralSpot.y - 48, sw, 14);
        g.fillStyle = "#7fe8ff";
        g.font = "800 9.5px system-ui";
        g.fillText("Starlight Spire", astralSpot.x, astralSpot.y - 38);
      }]);
    }
    if (Math.abs(cyberSpot.x - s.x) < vw && Math.abs(cyberSpot.y - s.y) < vh) {
      things.push([cyberSpot.y + 12, () => {
        const { x, y } = cyberSpot, pulse = calm() ? 1 : 0.75 + Math.sin(now / 240) * 0.25;
        g.fillStyle = `rgba(0,240,255,${0.22 * pulse})`;
        g.beginPath(); g.ellipse(x, y + 8, 26, 10, 0, 0, 7); g.fill();
        g.fillStyle = "#120e2c"; g.strokeStyle = "#00f0ff"; g.lineWidth = 2;
        g.beginPath(); g.roundRect(x - 24, y - 34, 48, 38, 6); g.fill(); g.stroke();
        g.fillStyle = "#ff4fd8";
        g.beginPath(); g.roundRect(x - 28, y - 46, 56, 14, 5); g.fill();
        g.font = "900 8.5px system-ui"; g.textAlign = "center";
        g.fillStyle = "#fff"; g.fillText("CYBER SALE", x, y - 36);
        g.font = "14px system-ui"; g.fillText("⚡", x, y - 10);
      }]);
    }
    if (Math.abs(monitorSpot.x - s.x) < vw && Math.abs(monitorSpot.y - s.y) < vh) {
      things.push([monitorSpot.y + 12, () => {
        g.fillStyle = "#5c3b28";
        g.beginPath(); g.roundRect(monitorSpot.x - 24, monitorSpot.y - 18, 48, 24, 5); g.fill();
        g.fillStyle = "#76d6c4";
        g.strokeStyle = "#ffd27a";
        g.lineWidth = 2;
        g.beginPath(); g.roundRect(monitorSpot.x - 22, monitorSpot.y - 34, 44, 22, [14, 14, 3, 3]); g.fill(); g.stroke();
        g.fillStyle = "#266e3a";
        g.beginPath(); g.arc(monitorSpot.x - 9, monitorSpot.y - 22, 6, 0, 7); g.arc(monitorSpot.x + 9, monitorSpot.y - 22, 6, 0, 7); g.fill();
        g.fillStyle = "#ffd84d";
        g.fillRect(monitorSpot.x - 5, monitorSpot.y - 6, 10, 12);
        g.font = "13px system-ui"; g.textAlign = "center";
        g.fillText("🦎", monitorSpot.x, monitorSpot.y - 18);
        g.font = "800 9px system-ui"; g.fillStyle = "#d8ffb0";
        g.fillText("REPTILE HOUSE", monitorSpot.x, monitorSpot.y - 39);
      }]);
    }
    if (Math.abs(petRowSpot.x - s.x) < vw && Math.abs(petRowSpot.y - s.y) < vh) {
      things.push([petRowSpot.y + 12, () => {
        const { x, y } = petRowSpot;
        g.fillStyle = "#a83a32";
        g.fillRect(x - 30, y - 34, 7, 46); g.fillRect(x + 23, y - 34, 7, 46);
        g.fillStyle = "#5c2420";
        g.beginPath(); g.roundRect(x - 38, y - 44, 76, 14, [9, 9, 2, 2]); g.fill();
        g.fillStyle = "#ffb83c";
        for (const dx of [-14, 0, 14]) { g.beginPath(); g.ellipse(x + dx, y - 23, 5, 7, 0, 0, 7); g.fill(); }
        g.font = "11px system-ui"; g.textAlign = "center";
        g.fillText("🐾", x, y - 2);
        g.font = "800 9px system-ui"; g.fillStyle = "#ffe2a8";
        g.fillText("PET ROW", x, y - 34);
      }]);
    }
    for (const p of puzzleSpots) {
      if (Math.abs(p.x - s.x) >= vw || Math.abs(p.y - s.y) >= vh) continue;
      things.push([p.y - 6, () => {
        const { x, y } = p;
        g.fillStyle = p.wall;
        g.beginPath(); g.roundRect(x - 30, y - 40, 60, 34, 3); g.fill();
        g.fillStyle = "#4a2c1c";
        g.beginPath(); g.roundRect(x - 9, y - 26, 18, 20, [9, 9, 0, 0]); g.fill();
        g.fillStyle = p.roof;
        g.beginPath(); g.moveTo(x - 38, y - 38); g.lineTo(x - 22, y - 58); g.lineTo(x + 22, y - 58); g.lineTo(x + 38, y - 38); g.closePath(); g.fill();
        g.textAlign = "center";
        g.font = "13px system-ui"; g.fillText(p.icon, x, y - 43);
        g.font = "800 8.5px system-ui";
        g.fillStyle = "rgba(24,18,38,.9)";
        g.beginPath(); g.roundRect(x - 33, y - 73, 66, 13, 5); g.fill();
        g.fillStyle = "#ffe2a8"; g.fillText(p.sign, x, y - 63.5, 62);
        // A lantern stays lit until today's fee has been collected.
        if (!s[p.id]?.done?.[today()]) { g.fillStyle = "#ffd84d"; g.beginPath(); g.arc(x + 24, y - 22 + (calm() ? 0 : Math.sin(performance.now() / 400 + x) * 1.5), 4, 0, 7); g.fill(); }
      }]);
    }
    if (s.civic?.reno?.roads) {
      const rx = 48 * T, ry = 42 * T;
      if (Math.abs(rx - s.x) < vw && Math.abs(ry - s.y) < vh) things.push([ry - 20, () => { g.fillStyle = "rgba(216,204,186,.55)"; g.fillRect(rx - 40, ry - 20, 180, 72); }]);
    }
    if (s.civic?.reno?.lamps) {
      const lx = 51 * T, ly = 43 * T;
      if (Math.abs(lx - s.x) < vw && Math.abs(ly - s.y) < vh) things.push([ly + 14, () => { g.fillStyle = "#2b2b36"; g.fillRect(lx - 2, ly - 26, 4, 34); g.fillStyle = "#ffe58f"; g.beginPath(); g.arc(lx, ly - 28, 6, 0, 7); g.fill(); }]);
    }
    if (s.civic?.statue && Math.abs(49 * T - s.x) < vw && Math.abs(42 * T - s.y) < vh) {
      const sx = 49.5 * T, sy = 42 * T;
      things.push([sy + 14, () => { g.fillStyle = "#7a7268"; g.fillRect(sx - 16, sy + 2, 32, 12); drawFox(g, sx, sy - 6, "down", 0, "#d4af37", 9, s.civic.statue.hat || "", 0, false); }]);
    }
    for (const gt of groveTrees) if (Math.abs(gt.x - s.x) < vw && Math.abs(gt.y - s.y) < vh) {
      things.push([gt.y + 12, () => { g.fillStyle = "#5c3d24"; g.fillRect(gt.x - 4, gt.y - 6, 8, 18); g.fillStyle = gt.color; g.beginPath(); g.arc(gt.x, gt.y - 14, 15, 0, 7); g.fill(); }]);
    }
    for (const lp of leafPiles) if (!lp.taken && Math.abs(lp.x - s.x) < vw && Math.abs(lp.y - s.y) < vh) {
      things.push([lp.y + 8, () => { g.fillStyle = "#d97228"; g.beginPath(); g.ellipse(lp.x, lp.y, 14, 8, 0, 0, 7); g.fill(); g.fillStyle = "#f2b646"; g.beginPath(); g.ellipse(lp.x - 4, lp.y - 2, 7, 4, 0, 0, 7); g.fill(); }]);
    }
    if (s.capsulePlayback && s.memory?.capsuleRoute?.length) {
      const rt = s.memory.capsuleRoute, pt = rt[Math.floor(now / 450) % rt.length];
      if (pt && Math.abs(pt[0] - s.x) < vw && Math.abs(pt[1] - s.y) < vh) {
        things.push([pt[1] + 13, () => { g.save(); g.globalAlpha = .45; drawFox(g, pt[0], pt[1], "down", now / 90, "#9fe8ff", 3, "", now, true); g.restore(); }]);
      }
    }
    things.push([s.y + (travel?.active ? 120 : 14), () => drawFox(g, s.x, s.y - (travel?.lift() || 0), dir, step, fur, s.final ? 9 : tailsN, s.hat, calm() ? 0 : now, moving)]);
    const trainX = ((now / 1000) % 46) / 46 * (120 * T + 900) - 450; if (!calm() && trainX > camX - 420 && trainX < camX + vw + 40 && 84 * T > camY && 82 * T < camY + vh) things.push([85 * T, () => { for (let i = 0; i < 4; i++) { const x = trainX - i * 104; g.fillStyle = i ? "#2f6b6b" : "#c8283a"; g.fillRect(x, 82 * T + 18, 96, 54); g.fillStyle = "#1b1d33"; g.fillRect(x, 82 * T + 12, 96, 8); g.fillStyle = "#ffd982"; for (let w = 0; w < 3; w++) g.fillRect(x + 10 + w * 28, 82 * T + 28, 18, 16); } }]);
    things.sort((a, b) => a[0] - b[0]); for (const t of things) t[1]();
    for (const p of sparks) { g.globalAlpha = Math.max(0, p.life); g.fillStyle = p.c; g.fillRect(p.x - 2, p.y - 2, 4, 4); } g.globalAlpha = 1;
    const drawPt = worldPuppetTarget();
    if (drawPt) {
      const isCal = s.charmedBy === "calypso" || drawPt.id === "calypso";
      const isLux = s.charmedBy === "lux" || drawPt.id === "lux" || drawPt.id === "velvette";
      const col = isCal ? "#b58cff" : isLux ? "#ffd84d" : "#ff5a9a";
      g.strokeStyle = puppetT > 0 ? (isCal ? "rgba(181,140,255,.8)" : isLux ? "rgba(255,216,77,.85)" : "rgba(255,90,170,.8)") : (isCal ? "rgba(181,140,255,.45)" : isLux ? "rgba(255,216,77,.48)" : "rgba(255,120,180,.45)");
      g.lineWidth = puppetT > 0 ? 2.4 : 1.6;
      g.setLineDash(puppetT > 0 ? [] : [5, 6]);
      g.beginPath(); g.moveTo(s.x, s.y - 12); g.lineTo(drawPt.x, drawPt.y - 12); g.stroke();
      g.setLineDash([]);
      g.fillStyle = col; g.font = "900 14px system-ui"; g.textAlign = "center";
      for (let i = 0; i < 3; i++) {
        const a = (calm() ? 0 : now / 500) + i * 2.09;
        g.fillText(isCal ? (i % 2 ? "♪" : "♫") : isLux ? (i % 2 ? "✦" : "★") : (puppetT > 0 ? "🎀" : "♥"), s.x + Math.cos(a) * 22, s.y - 32 + Math.sin(a) * 7);
      }
    }
    wplay?.overlay(g); derby.overlay(g); siege.overlay(g); sea.overlay(g); events?.overlay(g, !derby.active && !siege.active && !sea.active && !travel?.active); if (!derby.active && !siege.active && !sea.active && !travel?.active) { life?.overlay(g); square?.overlay(g); } g.restore();
    if (drawPt) {
      const isCal = s.charmedBy === "calypso" || drawPt.id === "calypso";
      const isLux = s.charmedBy === "lux" || drawPt.id === "lux" || drawPt.id === "velvette";
      g.fillStyle = puppetT > 0 ? (isCal ? "rgba(145,95,255,.18)" : isLux ? "rgba(255,216,77,.16)" : "rgba(255,90,170,.18)") : (isCal ? "rgba(165,120,255,.09)" : isLux ? "rgba(255,216,77,.08)" : "rgba(255,120,190,.09)");
      g.fillRect(0, 0, cw, ch);
    }
    const dark = darkness();
    // A map that is momentarily zero-sized has an empty overlay, and drawing that throws and ends this loop.
    if (dark > .01 && overlay.width && overlay.height) { const k = zoom / 2, glowMul = s.civic?.tailMods?.includes("glow") ? 1.45 : 1, lr = (settings.world?.lanternRadius || 1) * inventory.lightRadius() * glowMul, lightAt = (x, y, r, a = 1) => { const X = (x - camX) * k, Y = (y - camY) * k, R = r * k, q = og.createRadialGradient(X, Y, R * .1, X, Y, R); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(1, "rgba(0,0,0,0)"); og.fillStyle = q; og.fillRect(X - R, Y - R, R * 2, R * 2); }; og.globalCompositeOperation = "source-over"; og.clearRect(0, 0, overlay.width, overlay.height); og.fillStyle = `rgba(12,14,52,${dark})`; og.fillRect(0, 0, overlay.width, overlay.height); og.globalCompositeOperation = "destination-out"; lightAt(s.x, s.y - 6, 150 * lr, .9); for (const a of lamps) if (a.l === FINAL_LANTERN ? s.final : s.lit[a.l.id]) lightAt(a.x, a.y - 18, (s.final ? 320 : 240) * lr); for (const b of BUILDINGS) if (Math.abs(b[1] * T - s.x) < vw && Math.abs(b[2] * T - s.y) < vh) lightAt((b[1] + b[3] / 2) * T, (b[2] + b[4]) * T - 20, (s.final ? 190 : 110) * lr, .7); for (const o of map.orbs) if (!s.orbs[o.id] && Math.abs(o.x * T - s.x) < vw && Math.abs(o.y * T - s.y) < vh) lightAt((o.x + .5) * T, (o.y + .5) * T, 46 * lr, .8); g.imageSmoothingEnabled = true; g.drawImage(overlay, 0, 0, cw, ch); }
    plusW?.fall(g, cw, ch, now);
    if (ink.kind === "horror") {
      g.fillStyle = "rgba(24,28,42,.22)"; g.fillRect(0, 0, cw, ch);
      g.strokeStyle = "#161620"; g.lineWidth = 2;
      for (let i = 0; i < 4; i++) { const cx = ((now / 14 + i * 240) % (cw + 80)) - 40, cy = 60 + i * 48 + Math.sin(now / 380 + i) * 14; g.beginPath(); g.moveTo(cx - 10, cy + 4); g.quadraticCurveTo(cx - 4, cy - 4, cx, cy); g.quadraticCurveTo(cx + 4, cy - 4, cx + 10, cy + 4); g.stroke(); }
    } else if (ink.kind === "romance") {
      const rg = g.createLinearGradient(0, 0, 0, ch); rg.addColorStop(0, "rgba(255,140,175,.24)"); rg.addColorStop(1, "rgba(255,195,160,.08)"); g.fillStyle = rg; g.fillRect(0, 0, cw, ch);
    } else if (ink.kind === "lanternstorm") {
      for (let i = 0; i < 14; i++) { const lx = ((i * 193 + now * 0.02) % cw), ly = ch - ((now * 0.03 + i * 97) % (ch + 40)); g.fillStyle = "rgba(255,196,90,.75)"; g.beginPath(); g.roundRect(lx, ly, 10, 14, 3); g.fill(); }
    }
    for (const w of weather) { if (w.k === "snow") { g.fillStyle = "rgba(255,255,255,.85)"; g.fillRect(w.x, w.y, 3, 3); } else { g.strokeStyle = "rgba(190,220,255,.5)"; g.lineWidth = 1; g.beginPath(); g.moveTo(w.x, w.y); g.lineTo(w.x - 2, w.y + 11); g.stroke(); } }
    if (showerT > 0 && !calm()) {
      g.fillStyle = "rgba(14, 18, 52, .22)";
      g.fillRect(0, 0, cw, ch);
      for (let i = 0; i < 6; i++) {
        const t = ((now * 0.28 + i * 210) % (cw + ch + 120)) - 60;
        const sx = (i * 197) % cw - t * 0.45 + 140;
        const sy = (t * 0.7) % (ch + 80) - 40;
        g.strokeStyle = i % 2 ? "rgba(127,232,255,.78)" : "rgba(255,210,122,.82)";
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(sx, sy);
        g.lineTo(sx + 26, sy - 18);
        g.stroke();
      }
    }
    if (now - miniT > 180) { miniT = now; drawMini(); }
    raf = requestAnimationFrame(frame);
  }
  root.__game = { state: s, map, people, lamps, talk, blocked };
  root.__game = { ...root.__game, findTarget, deer, spots: SPOTS, eventPanel, goVillage, bracken, roundIds, gates, enterRealm, extras, wplay, far: FAR_QUESTS, delves, hunts, quests, farm, STAIR, trials, enterTrial, digSpots, digHere, enterCards, derby, siege, sea, enterBay, tale, enterFinale, events, plusW: () => plusW, life: () => life, travel: () => travel, square: () => square, agency: () => agency, apothecary: () => apothecary };
  hud(); drawMini(); $("#wd-load", root).remove();
  if (!window.__kitsuneEmbed?.inFrame || navigator.userActivation?.isActive) root.focus({ preventScroll: true });
  const onWorldVis = () => { if (alive && !document.hidden && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  document.addEventListener("visibilitychange", onWorldVis);
  raf = requestAnimationFrame(frame);
  if (params[0] === "town") enterFoxhold(); else if (params[0] === "nexus") enterNexus(); else if (params[0] === "world2") enterWorld2(); else if (params[0] === "world2b") enterWorld2b(); else if (params[0] === "cybermonday") location.replace("#cybermonday"); else if (params[0] === "petrow") enterPetRow(); else if (puzzleSpots.some((p) => p.id === params[0])) openPuzzle(params[0]); else if (petDoors[params[0]]) petDoors[params[0]](); else if (gates.some((p) => p.id === params[0])) askGate(gates.find((p) => p.id === params[0])); else if (winter && params[0] === "village") goVillage(); else if (params[0] === "xmas") location.replace("#xmas" + (params[1] ? "/" + params[1] : ""));
  if (!saved?.x) setTimeout(() => { if (alive && !busy()) say(people[0], "You're awake. Good. Every lantern in the country went out last night. Walk over and talk to me when you're ready: W A S D or arrows to move, E to talk.", [["Got it", closeTalk]].slice(0, 0)); }, 500);
  return () => { alive = false; document.removeEventListener("visibilitychange", onWorldVis); jukebox?.stop(); extras.destroy(); realm?.close(); realm = null; stopEmbed(); offBells?.(); if (winter && XCore.worldLive) XCore.worldLive.fn = null; cancelAnimationFrame(raf); if (fishing) cancelAnimationFrame(fishing.raf); ro.disconnect(); document.removeEventListener("keydown", onKey, true); document.removeEventListener("keyup", onUp, true); removeEventListener("blur", onBlur); if (document.fullscreenElement === root) document.exitFullscreen().catch(() => {}); save(); kvFlush(); };
}
