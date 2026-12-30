// Kitsune World wrapper around world.bundle.js.
// Fixes HUD/toolbar collisions & Travel dropdown clipping via container queries,
// keeps expansion drawers/FX tidy inside the viewport, adds a zero-lag
// Atmosphere / Vibe / Click-Sparkles / Postcard Snap layer, and auto-launches
// a cinematic 60fps Grand Tour flyover panning across the entire 1,792×1,536
// tile (2.75M+ tiles) world to showcase its massive scale & features.
// World bundle is loaded lazily inside render() so #world responds immediately.
let _worldBundlePromise = null;
const loadWorldBundle = () => (_worldBundlePromise ||= import("./world.bundle.js?v=cam3"));

const POLISH_STYLE_ID = "kw-world-polish";
const PREFS_KEY = "kitsune_world_fx_prefs_v1";

const WORLD_TILES_W = 1792;
const WORLD_TILES_H = 1536;
const TILE_PX = 32;
const WORLD_PX_W = WORLD_TILES_W * TILE_PX;
const WORLD_PX_H = WORLD_TILES_H * TILE_PX;
const TOTAL_TILES = WORLD_TILES_W * WORLD_TILES_H;
const ORIGIN_TILE_X = 60;
const ORIGIN_TILE_Y = 47;

const WORLD_STATS = {
  tiles: "2,752,512",
  regions: 197,
  buildings: 243,
  npcs: 566,
  expansions: 16,
};

// Real coordinates across the entire 1,792 × 1,536 tile map (verified from data.js / far.js).
const TOUR_STOPS = [
  {
    name: "Hollow Pine",
    tag: "Origin · Heart of Kitsune World",
    desc: "Your house, The Great Shelf, Foxfire Goods & Lantern Shrine — where 554 NPCs and 9 Lanterns begin.",
    tx: 60, ty: 47, zoom: 1.0, hold: 2.3, travel: 0.4,
    features: ["Your House", "Lantern Shrine", "554 NPCs"],
  },
  {
    name: "The Night Market",
    tag: "Lantern District · Trade & Minigames",
    desc: "Stalls, koi fishing, charms, sky lanterns, fortunes & the bustling evening square.",
    tx: 60, ty: 72, zoom: 0.95, hold: 2.0, travel: 1.8,
    features: ["Koi Fishing", "Stalls & Charms", "Fortunes"],
  },
  {
    name: "Brask & Saltwick Shore",
    tag: "West Coast · Clockwork & Harbor",
    desc: "Clockwork workshops, Moth Radio tower, Tea Shop & coastal docks looking out to sea.",
    tx: 22, ty: 48, zoom: 0.85, hold: 1.9, travel: 2.0,
    features: ["Moth Radio", "Tea Shop", "Coastal Harbor"],
  },
  {
    name: "The Land of Oz",
    tag: "Eastern Gate · Emerald Realm",
    desc: "Emerald meadows, yellow brick paths & gateways into outer realms and hidden stories.",
    tx: 104, ty: 47, zoom: 0.88, hold: 1.9, travel: 2.1,
    features: ["Emerald Meadows", "Outer Gates", "Side Quests"],
  },
  {
    name: "The Whiteback Range",
    tag: "Far North · High Peaks",
    desc: "Sweeping north beyond the starting county toward snow ridges, passes & summit trails.",
    tx: 178, ty: 20, zoom: 0.72, hold: 1.8, travel: 2.2,
    features: ["Alpine Passes", "Waystone Atlas", "197 Regions"],
  },
  {
    name: "The Coral Causeway",
    tag: "Deep South · Reefs & Bays",
    desc: "Turquoise reefs, coastal islands, tidepools & sailing lanes stretching south.",
    tx: 48, ty: 200, zoom: 0.62, hold: 1.9, travel: 2.5,
    features: ["Sailing Routes", "Tidepools", "Deep Bays"],
  },
  {
    name: "The Maelstrom Rim",
    tag: "Outer Sea · Storm Horizon",
    desc: "Turbulent waters, uncharted coves & far-flung maritime encounters past tile 240.",
    tx: 246, ty: 250, zoom: 0.56, hold: 1.8, travel: 2.5,
    features: ["Storm Waters", "Sea Expeditions", "Delve Sites"],
  },
  {
    name: "The World's Edge",
    tag: "Frontier · Crossing 300+ Tiles",
    desc: "Where the original map ends — and over two million more tiles keep unfolding ahead.",
    tx: 332, ty: 306, zoom: 0.54, hold: 1.8, travel: 2.2,
    features: ["2.75M Tiles", "243 Buildings", "Open Frontier"],
  },
  {
    name: "The Celestial Cape",
    tag: "Astral Belt · Starlight Routes",
    desc: "Meteor trails, constellations, Astral Spire expeditions & star-alchemy brewing.",
    tx: 368, ty: 368, zoom: 0.6, hold: 1.8, travel: 2.0,
    features: ["Astral Spire", "Celestial Sky", "Spirit Tea"],
  },
  {
    name: "The Sovereign Crown",
    tag: "Mid-World · Royal Terminus",
    desc: "Nearly 500 tiles diagonally from home — soaring vistas across expanded continents.",
    tx: 496, ty: 496, zoom: 0.5, hold: 1.8, travel: 2.5,
    features: ["Pet Row (125 Shops)", "Blackwood Arc", "Siren Deck"],
  },
  {
    name: "The Zenith Terminus",
    tag: "High Expanse · 624, 624",
    desc: "Halfway into the diagonal expanse — spanning 1,792 × 1,536 hand-stitched tiles.",
    tx: 624, ty: 624, zoom: 0.5, hold: 1.7, travel: 2.4,
    features: ["Farming & Derby", "Arena & Sieges", "World 2 / 2B / 3"],
  },
  {
    name: "Night Garden Terraces",
    tag: "Far East · 960, 520",
    desc: "Almost 1,000 tiles east of Hollow Pine — quiet moonlit terraces & lantern gardens.",
    tx: 960, ty: 520, zoom: 0.56, hold: 1.8, travel: 2.8,
    features: ["Night Garden", "Hypno Civilians", "Fire & Clone NPCs"],
  },
  {
    name: "The Moon Meadow",
    tag: "Outer South-East · 980, 1040",
    desc: "Over 1,350 tiles from spawn — luminous meadows deep in the far hemisphere.",
    tx: 980, ty: 1040, zoom: 0.54, hold: 1.8, travel: 2.9,
    features: ["Shapeshifters", "Ambient Mixer", "Cozy Town Hub"],
  },
  {
    name: "The Elysian Terminus",
    tag: "Outer Edge · 1264, 1264",
    desc: "57,344 × 49,152 pixels of explorable world — every region reachable by Waystone Atlas.",
    tx: 1264, ty: 1264, zoom: 0.5, hold: 2.0, travel: 2.7,
    features: ["57,344 × 49,152 px", "Fast Travel", "Postcard Snap"],
  },
  {
    name: "Return to Hollow Pine",
    tag: "Journey Complete · Ready to Play",
    desc: "Swooping back to your fox in Hollow Pine — press WASD / Arrows to explore it all!",
    tx: 60, ty: 47, zoom: 1.05, hold: 1.5, travel: 3.1,
    features: ["W A S D / Arrows", "E to Talk", "M for Map"],
  },
];

const WEATHERS = [
  { id: "off", icon: "🚫", label: "Off" },
  { id: "fireworks", icon: "🎆", label: "Fireworks" },
  { id: "sakura", icon: "🌸", label: "Sakura" },
  { id: "fireflies", icon: "✨", label: "Fireflies" },
  { id: "snow", icon: "❄️", label: "Snow" },
  { id: "rain", icon: "🌧️", label: "Rain" },
  { id: "meteors", icon: "🌠", label: "Meteors" },
];

const VIBES = [
  { id: "natural", icon: "☀️", label: "Natural", css: "none" },
  { id: "newyear", icon: "🥂", label: "New Year", css: "linear-gradient(180deg, rgba(24,14,48,0.34), rgba(251,191,36,0.14))" },
  { id: "golden", icon: "🌅", label: "Golden", css: "linear-gradient(180deg, rgba(255,168,76,0.22), rgba(255,112,67,0.14))" },
  { id: "dusk", icon: "🌆", label: "Dusk", css: "linear-gradient(180deg, rgba(96,58,148,0.28), rgba(244,114,182,0.14))" },
  { id: "night", icon: "🌙", label: "Midnight", css: "linear-gradient(180deg, rgba(10,16,48,0.42), rgba(30,41,82,0.28))" },
  { id: "sakura", icon: "🌸", label: "Dream", css: "linear-gradient(180deg, rgba(244,143,177,0.18), rgba(149,117,205,0.14))" },
];

const EXPANSIONS = [
  {
    id: "new-years-2027",
    group: "Limited Event · 2027",
    icon: "🎆",
    name: "New Year's 2027",
    desc: "Fireworks, 108 Shrine Bells, Wish Lanterns & Spinoff Passport",
    badge: "LIVE",
    load: () => import("../world/new-years-event.js").then((m) => m.mountNewYearsEvent),
    open: () => document.querySelector(".kw-ny-dock")?.click(),
  },
  {
    id: "observatory",
    group: "Cozy & World",
    icon: "✨",
    name: "Kitsune Observatory",
    desc: "Celestial dome, 12 constellations, wish comets & moon phase",
    badge: "NEW",
    load: () => import("../world/observatory-event.js").then((m) => m.mountObservatoryEvent),
    open: () => { window.location.href = "/observatory/"; },
  },
  {
    id: "expansion",
    group: "Cozy & World",
    icon: "🌤️",
    name: "Weather & Pet",
    desc: "Skies, companion pet, cottage, quests & radio",
    load: () => import("../world/world-expansion.js").then((m) => m.mountWorldExpansion),
    open: () => document.querySelector("[data-exp-open]")?.click(),
  },
  {
    id: "requested",
    group: "Cozy & World",
    icon: "📚",
    name: "Cozy Town Hub",
    desc: "Ambient mixer, focus timer, streaks & town box",
    load: () => import("../world/requested-features.js").then((m) => m.mountWorldExtras),
    open: () => document.querySelector(".kw-req-fab")?.click(),
  },
  {
    id: "night-market",
    group: "Markets & Shops",
    icon: "🏮",
    name: "Night Market",
    desc: "Stalls, koi fishing, charms, sky & fortunes",
    load: () => import("../world/night-market.js").then((m) => m.mountNightMarket),
    open: () => document.querySelector(".kw-nm-dock")?.click(),
  },
  {
    id: "pet-row",
    group: "Markets & Shops",
    icon: "🐾",
    name: "Pet Row",
    desc: "125 shops, Boulevard companion & parades",
    load: () => import("../world/pet-row-expansion.js").then((m) => m.mountPetRowExpansion),
    open: () => document.querySelector(".kw-pr-dock")?.click(),
  },
  {
    id: "blackwood",
    group: "Story & NPCs",
    icon: "⚰️",
    name: "Blackwood",
    desc: "Mortality Services terminal & campus incidents",
    load: () => import("../world/blackwood-expansion.js").then((m) => m.mountBlackwoodExpansion),
    open: () => document.querySelector(".kw-bw-dock")?.click(),
  },
  {
    id: "calypso",
    group: "Story & NPCs",
    icon: "🌊",
    name: "Siren Deck",
    desc: "Calypso arc, encounters & shatter mini-game",
    load: () => import("../world/calypso-expansion.js").then((m) => m.mountCalypsoExpansion),
    open: () => document.querySelector(".kw-cal-dock")?.click(),
  },
  {
    id: "hypno",
    group: "Story & NPCs",
    icon: "🌀",
    name: "Civilians",
    desc: "Roaming hypnotic civilians & town favors",
    load: () => import("../world/hypno-civilians.js").then((m) => m.mountHypnoCivilians),
    open: () => (document.querySelector(".kw-hypno-chip") || document.querySelector(".kw-hypno-dock"))?.click(),
  },
  {
    id: "fire",
    group: "Story & NPCs",
    icon: "🔥",
    name: "Fire NPCs",
    desc: "Pyrokinetic visitors & ember encounters",
    load: () => import("../world/fire-npcs.js").then((m) => m.mountFireNpcs),
    open: () => document.querySelector(".kw-fire-dock")?.click(),
  },
  {
    id: "clones",
    group: "Story & NPCs",
    icon: "👥",
    name: "Clones",
    desc: "Duplicating visitors & twin errands",
    load: () => import("../world/clone-npcs.js").then((m) => m.mountCloneNpcs),
    open: () => document.querySelector(".kw-clone-dock")?.click(),
  },
  {
    id: "shifters",
    group: "Story & NPCs",
    icon: "🦎",
    name: "Shapeshifters",
    desc: "Morphing NPCs & form-shift events",
    load: () => import("../world/shapeshifters.js").then((m) => m.mountShapeshifters),
    open: () => document.querySelector(".kw-shift-dock")?.click(),
  },
  {
    id: "grand-nexus",
    group: "Story & NPCs",
    icon: "🌌",
    name: "Grand Nexus",
    desc: "12 Guild NPCs, 6 Live Events, Quest Board & Codex",
    load: () => import("../world/grand-nexus.js").then((m) => m.mountGrandNexus),
    open: () => document.querySelector(".kw-nexus-dock")?.click(),
  },
  {
    id: "sky-chronicles",
    group: "Story & NPCs",
    icon: "📜",
    name: "Sky Chronicles",
    desc: "6 branching lore chapters, 10-piece museum & dispatch",
    load: () => import("../world/sky-chronicles.js").then((m) => m.mountSkyChronicles),
    open: () => document.querySelector(".kw-chron-dock")?.click(),
  },
  {
    id: "spirit-garden",
    group: "Cozy & World",
    icon: "🌱",
    name: "Spirit Garden",
    desc: "6-plot greenhouse, watering & 5 Skyship Voyages",
    load: () => import("../world/spirit-garden.js").then((m) => m.mountSpiritGarden),
    open: () => document.querySelector(".kw-garden-dock")?.click(),
  },
  {
    id: "lantern-arcade",
    group: "Markets & Shops",
    icon: "🎮",
    name: "Lantern Arcade",
    desc: "Foxfire Catch, Memory Match & Wishing Dice",
    load: () => import("../world/lantern-arcade.js").then((m) => m.mountLanternArcade),
    open: () => document.querySelector(".kw-arcade-dock")?.click(),
  },
  {
    id: "apothecary",
    group: "Markets & Shops",
    icon: "🧪",
    name: "Potions & Enchants",
    desc: "8 potions, equippable gear & 40 Tier I–III enchants",
    load: () => import("../world/apothecary.js").then((m) => m.mountApothecary),
    open: () => document.querySelector(".kw-apoth-dock")?.click(),
  },
  {
    id: "premium-sanctuary",
    group: "Premium Exclusive",
    icon: "👑",
    name: "Gilded Sanctuary",
    desc: "Premium-only realm, 10 exclusive pets & hatchery",
    badge: "PRO",
    load: () => import("../world/premium-sanctuary.js").then((m) => m.mountPremiumSanctuary),
    open: () => document.querySelector(".kw-psanc-dock")?.click(),
  },
];

function loadPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
    return {
      weather: WEATHERS.some((w) => w.id === raw.weather) ? raw.weather : "sakura",
      vibe: VIBES.some((v) => v.id === raw.vibe) ? raw.vibe : "natural",
      sparkles: raw.sparkles !== false,
    };
  } catch {
    return { weather: "sakura", vibe: "natural", sparkles: true };
  }
}

function savePrefs(prefs) {
  try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch {}
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function injectPolishStyles() {
  document.getElementById(POLISH_STYLE_ID)?.remove();
  const st = document.createElement("style");
  st.id = POLISH_STYLE_ID;
  st.textContent = `
    /* Bigger, cleaner, container-query-aware World viewport */
    #wd.world {
      container-type: inline-size;
      container-name: kw;
      height: calc(100dvh - 84px) !important;
      min-height: 460px;
      border-radius: 14px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.28);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }
    #wd.world:fullscreen,
    #wd.world.wd-pseudo-full {
      height: 100dvh !important;
      border-radius: 0 !important;
      border: 0 !important;
    }

    /* Strictly clipped in-world mood tint & particle canvas */
    .kw-vibe-layer {
      position: absolute;
      inset: 0;
      z-index: 2;
      pointer-events: none;
      transition: background 0.35s ease;
    }
    .kw-fx-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 3;
      pointer-events: none;
      display: block;
    }
    .kw-snap-flash {
      position: absolute;
      inset: 0;
      z-index: 80;
      pointer-events: none;
      background: #fff;
      opacity: 0;
      transition: opacity 0.28s ease-out;
    }
    .kw-snap-flash.on {
      opacity: 0.72;
      transition: none;
    }
    .kw-snap-toast {
      position: absolute;
      left: 50%;
      bottom: 62px;
      transform: translateX(-50%);
      z-index: 70;
      padding: 6px 13px;
      border-radius: 999px;
      background: rgba(14, 16, 36, 0.92);
      border: 1px solid rgba(255, 210, 122, 0.55);
      color: #ffe8b3;
      font: 600 11.5px/1.2 system-ui, -apple-system, sans-serif;
      pointer-events: none;
      white-space: nowrap;
      box-shadow: 0 8px 22px rgba(0, 0, 0, 0.38);
      animation: kwToastPop 0.22s ease;
    }
    @keyframes kwToastPop {
      from { opacity: 0; transform: translate(-50%, 6px); }
      to { opacity: 1; transform: translate(-50%, 0); }
    }

    /* Keep native UI layers crisply above the FX layer */
    #wd .wd-hud,
    #wd .wd-btns,
    #wd #wd-mini,
    #wd .wd-banner,
    #wd #wd-prompt,
    #wd .wd-talk,
    #wd .wd-panel,
    #wd .wd-pad,
    #wd .wd-act {
      z-index: 12;
    }

    /* Compact translucent top-left HUD */
    #wd .wd-hud {
      top: 10px !important;
      left: 10px !important;
      max-width: min(312px, calc(100% - 20px)) !important;
      padding: 6px 10px !important;
      border-radius: 11px !important;
      background: rgba(14, 16, 36, 0.84) !important;
      border: 1px solid rgba(255, 255, 255, 0.14);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      font-size: 11.5px !important;
      line-height: 1.25;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.3);
    }
    #wd .wd-hud p {
      margin: 3px 0 0 !important;
      font-size: 11px !important;
      color: #ffe3ad !important;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    #wd .wd-stats {
      gap: 9px !important;
      flex-wrap: nowrap !important;
      white-space: nowrap;
      font-size: 11.5px;
      font-weight: 700;
    }

    /* Top-right toolbar: NEVER clips <details class="wd-travel"> dropdown! */
    #wd .wd-btns {
      top: 10px !important;
      right: 10px !important;
      left: auto !important;
      max-width: min(calc(100% - 336px), 780px) !important;
      flex-wrap: wrap !important;
      justify-content: flex-end !important;
      align-items: center;
      gap: 4px !important;
      padding: 4px 5px;
      border-radius: 11px;
      background: rgba(14, 16, 36, 0.8);
      border: 1px solid rgba(255, 255, 255, 0.14);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      overflow: visible !important;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.28);
    }
    #wd .wd-btns:has(.wd-travel[open]) {
      z-index: 45 !important;
    }
    #wd .wd-btns :is(button, summary) {
      flex: 0 0 auto;
      white-space: nowrap;
      min-height: 29px !important;
      padding: 4px 8px !important;
      font-size: 11.5px !important;
      font-weight: 600;
      border-radius: 7px !important;
      background: rgba(255, 255, 255, 0.08) !important;
      border: 1px solid rgba(255, 255, 255, 0.09) !important;
      color: #f4f6ff !important;
      line-height: 1.2 !important;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    #wd .wd-btns :is(button, summary):hover,
    #wd .wd-btns :is(button, summary):focus-visible {
      background: rgba(255, 210, 122, 0.24) !important;
      border-color: rgba(255, 210, 122, 0.45) !important;
    }
    #wd .wd-btns kbd {
      font-size: 10px !important;
      padding: 0 4px !important;
      margin-left: 3px;
      opacity: 0.78;
    }

    /* Fix Travel dropdown popover so it floats cleanly and never clips */
    #wd .wd-travel {
      position: relative;
    }
    #wd .wd-travel[open] .wd-destinations {
      position: absolute !important;
      top: calc(100% + 6px) !important;
      right: 0 !important;
      z-index: 65 !important;
      min-width: 210px;
      max-height: 55dvh;
      overflow-y: auto;
      padding: 6px;
      border-radius: 12px;
      background: rgba(14, 17, 38, 0.96) !important;
      border: 1px solid rgba(255, 210, 122, 0.38) !important;
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.52) !important;
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      display: grid;
      gap: 4px;
    }
    #wd .wd-destinations button {
      width: 100%;
      display: flex !important;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding: 7px 10px !important;
      text-align: left !important;
      border-radius: 8px !important;
      background: rgba(255, 255, 255, 0.06) !important;
    }
    #wd .wd-destinations button:hover {
      background: rgba(255, 210, 122, 0.22) !important;
    }

    /* Container-query fix: prevents .wd-hud & .wd-btns collision whenever #wd is narrow (e.g. sidebar open) */
    @container kw (max-width: 900px) {
      #wd .wd-hud {
        right: 10px !important;
        max-width: none !important;
      }
      #wd .wd-btns {
        top: 84px !important;
        left: 10px !important;
        right: 10px !important;
        max-width: none !important;
        justify-content: flex-start !important;
      }
      #wd .wd-travel[open] .wd-destinations {
        left: 0 !important;
        right: auto !important;
      }
    }
    @container kw (max-width: 560px) {
      #wd .wd-btns {
        top: 90px !important;
        gap: 3px !important;
        padding: 3px 4px;
      }
      #wd .wd-btns :is(button, summary) {
        padding: 3.5px 6px !important;
        font-size: 10.5px !important;
        min-height: 26px !important;
      }
      #wd .wd-btns kbd { display: none !important; }
      #wd #wd-mini {
        width: 96px !important;
        height: 72px !important;
        bottom: 56px !important;
      }
    }

    /* Sleeker, lower dialogue box kept cleanly above the Extras pill bar */
    #wd .wd-talk {
      bottom: 58px !important;
      width: min(680px, calc(100% - 24px)) !important;
      padding: 10px 13px !important;
      gap: 12px !important;
      border-radius: 14px !important;
      border: 1.5px solid rgba(255, 210, 122, 0.9) !important;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42) !important;
      max-height: 38% !important;
    }
    #wd .wd-face {
      width: 74px !important;
      height: 102px !important;
      border-radius: 9px !important;
      align-self: flex-start;
    }
    #wd .wd-say strong { font-size: 14.5px !important; }
    #wd .wd-say p {
      margin: 3px 0 8px !important;
      font-size: 13.5px !important;
      line-height: 1.38 !important;
    }
    #wd .wd-opts { gap: 6px !important; }
    #wd .wd-opts .btn {
      padding: 6px 10px !important;
      font-size: 12.5px !important;
      border-radius: 8px !important;
    }

    /* Keep interaction prompt cleanly above bottom Extras bar */
    #wd #wd-prompt {
      bottom: 58px !important;
      z-index: 15 !important;
    }

    /* Crisp minimap tucked cleanly in the bottom-right corner */
    #wd #wd-mini {
      right: 10px !important;
      bottom: 10px !important;
      width: 136px !important;
      height: 102px !important;
      border: 1.5px solid rgba(255, 255, 255, 0.28) !important;
      border-radius: 10px !important;
      box-shadow: 0 8px 22px rgba(0, 0, 0, 0.36);
    }

    /* Zen HUD & Tour mode cleanly hide normal HUD chrome */
    #wd.kw-zen-hud .wd-hud,
    #wd.kw-zen-hud .wd-btns,
    #wd.kw-zen-hud #wd-mini,
    #wd.kw-touring .wd-hud,
    #wd.kw-touring .wd-btns,
    #wd.kw-touring #wd-mini,
    #wd.kw-touring #wd-prompt,
    #wd.kw-touring .wd-talk,
    #wd.kw-touring .wd-banner,
    #wd.kw-touring .ev-hud,
    #wd.kw-touring #wd-sq,
    #wd.kw-touring .kw-hub-wrap {
      opacity: 0 !important;
      pointer-events: none !important;
    }
    #wd .wd-hud, #wd .wd-btns, #wd #wd-mini, #wd .kw-hub-wrap {
      transition: opacity 0.25s ease;
    }

    /* Cinematic Grand Tour Overlay */
    .kw-tour {
      position: absolute;
      inset: 0;
      z-index: 55;
      pointer-events: none;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .kw-tour[hidden] { display: none !important; }
    .kw-tour-letter-top {
      background: linear-gradient(180deg, rgba(8, 10, 24, 0.86) 0%, rgba(8, 10, 24, 0.42) 68%, transparent 100%);
      padding: 14px 16px 26px;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .kw-tour-brand {
      display: flex;
      flex-direction: column;
      gap: 5px;
      pointer-events: auto;
    }
    .kw-tour-title-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .kw-tour-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(245, 158, 11, 0.22);
      border: 1px solid rgba(255, 210, 122, 0.65);
      color: #ffe8b3;
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .kw-tour-statline {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      font-size: 11px;
      color: rgba(235, 240, 255, 0.88);
    }
    .kw-tour-stat {
      padding: 3px 8px;
      border-radius: 999px;
      background: rgba(14, 16, 36, 0.78);
      border: 1px solid rgba(255, 255, 255, 0.16);
      font-weight: 700;
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
    }
    .kw-tour-stat b { color: #ffd27a; }

    .kw-tour-radar-box {
      pointer-events: auto;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 4px;
      padding: 6px 8px;
      border-radius: 12px;
      background: rgba(10, 13, 30, 0.84);
      border: 1px solid rgba(255, 210, 122, 0.32);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.45);
    }
    .kw-tour-radar {
      width: 148px;
      height: 116px;
      border-radius: 7px;
      display: block;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: #0d152a;
    }
    .kw-tour-coords {
      font: 700 10px/1.2 ui-monospace, SFMono-Regular, Menlo, monospace;
      color: #ffd98a;
      white-space: nowrap;
    }

    .kw-tour-letter-bot {
      background: linear-gradient(0deg, rgba(8, 10, 24, 0.92) 0%, rgba(8, 10, 24, 0.62) 68%, transparent 100%);
      padding: 28px 16px 14px;
      display: flex;
      justify-content: center;
    }
    .kw-tour-card {
      pointer-events: auto;
      width: min(760px, 100%);
      padding: 13px 16px 12px;
      border-radius: 16px;
      background: rgba(12, 15, 34, 0.88);
      border: 1px solid rgba(255, 210, 122, 0.38);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      box-shadow: 0 16px 42px rgba(0, 0, 0, 0.55);
      color: #f4f6ff;
    }
    .kw-tour-card-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .kw-tour-stop-meta { min-width: 0; flex: 1 1 260px; }
    .kw-tour-tag {
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #ffd27a;
      margin-bottom: 3px;
    }
    .kw-tour-name {
      font-size: clamp(17px, 2.6vw, 23px);
      font-weight: 800;
      line-height: 1.15;
      color: #ffffff;
      margin: 0;
    }
    .kw-tour-desc {
      margin: 5px 0 7px;
      font-size: 12.5px;
      line-height: 1.4;
      color: rgba(230, 235, 255, 0.86);
    }
    .kw-tour-feats {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }
    .kw-tour-feat {
      padding: 2.5px 8px;
      border-radius: 999px;
      background: rgba(255, 210, 122, 0.14);
      border: 1px solid rgba(255, 210, 122, 0.35);
      color: #ffe8b3;
      font-size: 10.5px;
      font-weight: 700;
    }
    .kw-tour-ctrls {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
      align-self: center;
    }
    .kw-tour-btn {
      padding: 6.5px 11px;
      border-radius: 9px;
      border: 1px solid rgba(255, 255, 255, 0.18);
      background: rgba(255, 255, 255, 0.09);
      color: #ffffff;
      font: 700 11.5px/1 system-ui, -apple-system, sans-serif;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease, transform 0.12s ease;
    }
    .kw-tour-btn:hover,
    .kw-tour-btn:focus-visible {
      background: rgba(255, 210, 122, 0.25);
      border-color: rgba(255, 210, 122, 0.6);
      transform: translateY(-1px);
    }
    .kw-tour-btn.primary {
      background: linear-gradient(135deg, #f59e0b, #ea580c);
      border-color: rgba(255, 224, 150, 0.8);
      color: #160c02;
    }
    .kw-tour-btn.primary:hover {
      background: linear-gradient(135deg, #fbbf24, #f97316);
    }
    .kw-tour-prog {
      margin-top: 10px;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .kw-tour-pip {
      flex: 1;
      height: 5px;
      border-radius: 999px;
      border: 0;
      padding: 0;
      background: rgba(255, 255, 255, 0.18);
      cursor: pointer;
      overflow: hidden;
      position: relative;
      transition: transform 0.12s ease, background 0.15s ease;
    }
    .kw-tour-pip:hover { transform: scaleY(1.6); background: rgba(255, 210, 122, 0.45); }
    .kw-tour-pip.done { background: rgba(255, 210, 122, 0.88); }
    .kw-tour-pip > i {
      display: block;
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #ffd27a, #f97316);
      border-radius: 999px;
    }
    @container kw (max-width: 620px) {
      .kw-tour-radar { width: 104px; height: 80px; }
      .kw-tour-statline { display: none; }
      .kw-tour-card { padding: 10px 12px; }
    }

    /* Unified compact Extras & Atmosphere pill bar inside #wd */
    .kw-hub-wrap {
      position: absolute;
      left: 10px;
      bottom: 10px;
      z-index: 32;
      display: flex;
      align-items: center;
      gap: 5px;
      pointer-events: auto;
    }
    .kw-hub-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6.5px 10px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.18);
      background: rgba(14, 16, 36, 0.86);
      color: #fff6e5;
      font: 600 11.5px/1 system-ui, -apple-system, sans-serif;
      cursor: pointer;
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.34);
      transition: background 0.15s ease, transform 0.12s ease, border-color 0.15s ease;
    }
    .kw-hub-btn:hover,
    .kw-hub-btn:focus-visible {
      background: rgba(34, 38, 76, 0.94);
      border-color: rgba(255, 210, 122, 0.52);
      transform: translateY(-1px);
    }
    .kw-hub-btn.is-icon {
      padding: 6.5px 8.5px;
      font-size: 12px;
    }
    .kw-hub-btn.is-lit {
      border-color: rgba(255, 210, 122, 0.45);
      background: rgba(42, 34, 62, 0.88);
    }
    .kw-hub-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 17px;
      height: 17px;
      padding: 0 5px;
      border-radius: 999px;
      background: #f59e0b;
      color: #1a1204;
      font-size: 10.5px;
      font-weight: 800;
    }
    .kw-hub-pop {
      position: absolute;
      left: 0;
      bottom: calc(100% + 8px);
      width: min(352px, calc(100vw - 36px));
      max-height: min(64dvh, 500px);
      overflow-y: auto;
      padding: 11px;
      border-radius: 14px;
      background: rgba(14, 16, 34, 0.96);
      border: 1px solid rgba(255, 255, 255, 0.16);
      color: #f4f6ff;
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      box-shadow: 0 18px 42px rgba(0, 0, 0, 0.5);
      z-index: 50;
    }
    .kw-hub-pop[hidden] { display: none !important; }
    .kw-hub-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 9px;
    }
    .kw-hub-head strong {
      font-size: 13px;
      letter-spacing: 0.01em;
      color: #ffd98a;
    }
    .kw-hub-quick {
      display: flex;
      gap: 5px;
      margin-bottom: 9px;
      flex-wrap: nowrap;
    }
    .kw-hub-quick button {
      flex: 1 1 0;
      white-space: nowrap;
      padding: 6px 6px;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(255, 255, 255, 0.07);
      color: #f4f6ff;
      font: 600 10.5px/1.2 system-ui, -apple-system, sans-serif;
      cursor: pointer;
    }
    .kw-hub-quick button:hover {
      background: rgba(255, 210, 122, 0.22);
      border-color: rgba(255, 210, 122, 0.45);
    }
    .kw-hub-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-bottom: 7px;
    }
    .kw-hub-chip {
      padding: 4.5px 8px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(255, 255, 255, 0.06);
      color: #eef1ff;
      font: 600 10.5px/1.1 system-ui, -apple-system, sans-serif;
      cursor: pointer;
    }
    .kw-hub-chip:hover { background: rgba(255, 210, 122, 0.2); }
    .kw-hub-chip.on {
      background: rgba(245, 158, 11, 0.26);
      border-color: rgba(245, 158, 11, 0.72);
      color: #ffe8b3;
    }
    .kw-hub-group {
      margin: 8px 0 4px;
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: rgba(214, 220, 245, 0.62);
    }
    .kw-hub-row {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 5.5px 8px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      background: rgba(255, 255, 255, 0.04);
      margin-bottom: 4px;
    }
    .kw-hub-row.active {
      border-color: rgba(245, 158, 11, 0.55);
      background: rgba(245, 158, 11, 0.12);
    }
    .kw-hub-ico { font-size: 15px; width: 20px; text-align: center; flex: none; }
    .kw-hub-meta { flex: 1; min-width: 0; }
    .kw-hub-meta b { display: block; font-size: 11.5px; color: #fff; line-height: 1.25; }
    .kw-hub-meta small {
      display: block;
      font-size: 10px;
      color: rgba(220, 226, 248, 0.72);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .kw-hub-act {
      padding: 4px 8px;
      border-radius: 7px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      background: rgba(255, 255, 255, 0.1);
      color: #fff;
      font: 600 10.5px/1.1 system-ui, -apple-system, sans-serif;
      cursor: pointer;
    }
    .kw-hub-act:hover { background: rgba(255, 210, 122, 0.28); }
    .kw-hub-act.off {
      background: rgba(239, 68, 68, 0.16);
      border-color: rgba(239, 68, 68, 0.35);
      color: #fecaca;
    }

    /* Hide redundant stacked right-edge dock buttons from mounted expansions */
    .kw-req-dock,
    .kw-hypno-dock,
    .kw-fire-dock,
    .kw-clone-dock,
    .kw-shift-dock,
    .kw-nm-dock,
    .kw-pr-dock,
    .kw-bw-dock,
    .kw-cal-dock,
    .kw-apoth-dock,
    .kw-psanc-dock,
    .kw-exp-hud {
      display: none !important;
    }

    /* Keep optional expansion drawers & tabs tidy below app top bar */
    .kw-bw-drawer {
      top: 62px !important;
      bottom: 12px !important;
      max-width: min(440px, calc(100vw - 24px)) !important;
      z-index: 84 !important;
    }
    .kw-exp-drawer,
    .kw-nm-drawer,
    .kw-pr-drawer,
    .kw-cal-panel {
      top: 62px !important;
      bottom: 12px !important;
      max-width: min(410px, calc(100vw - 24px)) !important;
    }
    .kw-exp-tabs {
      overflow-x: auto !important;
      flex-wrap: nowrap !important;
      scrollbar-width: thin;
    }
    .kw-exp-tab { flex: 0 0 auto !important; white-space: nowrap; }

    /* Keep optional expansion tickers below Kitsune's top search bar */
    .kw-bw-ticker {
      top: 66px !important;
      z-index: 48 !important;
      max-width: min(520px, calc(100vw - 290px)) !important;
    }
    .kw-cal-ticker {
      top: 100px !important;
      z-index: 47 !important;
      max-width: min(520px, calc(100vw - 290px)) !important;
    }

    @media (max-width: 780px) {
      .kw-hub-wrap { left: 8px; bottom: 8px; }
      .kw-bw-ticker, .kw-cal-ticker { max-width: calc(100vw - 24px) !important; }
    }

    /* Full 3D Adopt Me!-style Kitsune World overlay */
    .kw3d-root {
      position: absolute;
      inset: 0;
      z-index: 60;
      border-radius: inherit;
      overflow: hidden;
      background: linear-gradient(180deg, #38bdf8, #ffd6e8);
      font-family: system-ui, -apple-system, sans-serif;
    }
    .kw3d-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      cursor: grab;
    }
    .kw3d-canvas:active { cursor: grabbing; }
    .kw3d-hud {
      position: absolute;
      top: 12px;
      left: 12px;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 6px;
      pointer-events: none;
    }
    .kw3d-pill {
      padding: 6px 12px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.88);
      color: #261d3a;
      border: 2px solid rgba(255, 255, 255, 0.96);
      font: 700 12px/1.2 system-ui, -apple-system, sans-serif;
      box-shadow: 0 6px 18px rgba(38, 29, 58, 0.16);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
    }
    .kw3d-brand b {
      display: inline-block;
      margin-left: 4px;
      padding: 1px 6px;
      border-radius: 999px;
      background: linear-gradient(135deg, #ff758f, #ff9f43);
      color: #fff;
      font-size: 10.5px;
    }
    .kw3d-stats {
      display: flex;
      gap: 10px;
      font-size: 11px;
      font-weight: 600;
    }
    .kw3d-stats b { color: #e11d48; }
    .kw3d-topbar {
      position: absolute;
      top: 12px;
      right: 12px;
      max-width: calc(100% - 290px);
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 5px;
    }
    .kw3d-btn {
      padding: 7px 12px;
      border-radius: 999px;
      border: 2px solid rgba(255, 255, 255, 0.95);
      background: rgba(255, 255, 255, 0.9);
      color: #261d3a;
      font: 800 11.5px/1 system-ui, -apple-system, sans-serif;
      cursor: pointer;
      box-shadow: 0 6px 16px rgba(38, 29, 58, 0.16);
      transition: transform 0.12s ease, background 0.15s ease;
    }
    .kw3d-btn:hover {
      transform: translateY(-1px);
      background: #fff;
    }
    .kw3d-btn.primary {
      background: linear-gradient(135deg, #ff758f, #ff9f43);
      color: #fff;
      border-color: #fff;
    }
    .kw3d-tp-pop {
      position: absolute;
      top: 54px;
      right: 12px;
      width: 228px;
      max-height: 62dvh;
      overflow-y: auto;
      padding: 8px;
      border-radius: 18px;
      background: rgba(255, 255, 255, 0.94);
      border: 2px solid #fff;
      box-shadow: 0 14px 34px rgba(38, 29, 58, 0.24);
      display: grid;
      gap: 5px;
      z-index: 68;
    }
    .kw3d-tp-pop[hidden] { display: none !important; }
    .kw3d-tp-pop button {
      padding: 8px 11px;
      border-radius: 12px;
      border: 0;
      background: #f5f3ff;
      color: #261d3a;
      font: 700 12px/1.2 system-ui, -apple-system, sans-serif;
      text-align: left;
      cursor: pointer;
    }
    .kw3d-tp-pop button:hover {
      background: #ffe4ef;
    }
    .kw3d-prompt {
      position: absolute;
      left: 50%;
      bottom: 52px;
      transform: translateX(-50%);
      padding: 8px 16px;
      border-radius: 999px;
      background: linear-gradient(135deg, #ff758f, #ff9f43);
      border: 2.5px solid #fff;
      color: #fff;
      font: 800 12.5px/1 system-ui, -apple-system, sans-serif;
      box-shadow: 0 10px 24px rgba(225, 29, 72, 0.35);
      pointer-events: none;
    }
    .kw3d-prompt[hidden] { display: none !important; }
    .kw3d-dialog {
      position: absolute;
      left: 50%;
      bottom: 54px;
      transform: translateX(-50%);
      width: min(460px, calc(100% - 28px));
      padding: 16px 18px;
      border-radius: 22px;
      background: rgba(255, 255, 255, 0.96);
      border: 3px solid #ffd6e8;
      color: #261d3a;
      box-shadow: 0 18px 42px rgba(38, 29, 58, 0.25);
      z-index: 70;
    }
    .kw3d-dialog[hidden] { display: none !important; }
    .kw3d-dialog strong { font-size: 16px; color: #e11d48; display: block; margin-bottom: 4px; }
    .kw3d-dialog p { margin: 0 0 12px; font-size: 13.5px; line-height: 1.45; }
    .kw3d-tour {
      position: absolute;
      left: 50%;
      bottom: 18px;
      transform: translateX(-50%);
      width: min(680px, calc(100% - 24px));
      padding: 13px 16px;
      border-radius: 22px;
      background: rgba(255, 255, 255, 0.92);
      border: 3px solid #fff;
      color: #261d3a;
      box-shadow: 0 18px 40px rgba(38, 29, 58, 0.24);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      z-index: 72;
    }
    .kw3d-tour[hidden] { display: none !important; }
    .kw3d-tour-tag {
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #e11d48;
    }
    .kw3d-tour-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin: 2px 0 9px;
    }
    .kw3d-tour-row h3 { margin: 0; font-size: 20px; font-weight: 900; }
    .kw3d-tour-row p { margin: 2px 0 0; font-size: 12.5px; color: #5b4c70; }
    .kw3d-tour-ctrls { display: flex; gap: 6px; }
    .kw3d-tour-bar {
      height: 6px;
      border-radius: 999px;
      background: #f1e8f7;
      overflow: hidden;
    }
    .kw3d-tour-bar > i {
      display: block;
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #ff758f, #ff9f43);
      border-radius: 999px;
    }
    .kw3d-hint {
      position: absolute;
      left: 50%;
      bottom: 12px;
      transform: translateX(-50%);
      padding: 5px 12px;
      border-radius: 999px;
      background: rgba(38, 29, 58, 0.56);
      color: #fff;
      font: 700 10.5px/1 system-ui, -apple-system, sans-serif;
      white-space: nowrap;
      pointer-events: none;
    }
    .kw3d-tour:not([hidden]) ~ .kw3d-hint { display: none !important; }
    #wd.kw-3d-active .kw-hub-wrap { opacity: 0; pointer-events: none; }
    #wd.kw-3d-active .kw-tour { display: none !important; }
  `;
  document.head.appendChild(st);
}

// Lightweight, zero-idle-overhead atmosphere & click-sparkle engine scoped strictly to #wd.
function createAtmosphereLayer(wd, prefs) {
  const vibeLayer = document.createElement("div");
  vibeLayer.className = "kw-vibe-layer";

  const canvas = document.createElement("canvas");
  canvas.className = "kw-fx-canvas";
  const ctx = canvas.getContext("2d");

  const flash = document.createElement("div");
  flash.className = "kw-snap-flash";

  wd.append(vibeLayer, canvas, flash);

  let width = 1;
  let height = 1;
  let dpr = 1;
  let rafId = 0;
  let lastTs = 0;
  let particles = [];
  let sparkles = [];
  let meteors = [];
  let meteorTimer = 0;
  let stopped = false;

  const resize = () => {
    const rect = wd.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
  ro?.observe(wd);

  function seedParticles() {
    particles = [];
    const mode = prefs.weather;
    if (mode === "sakura") {
      for (let i = 0; i < 34; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 3 + Math.random() * 4.5,
          vx: -18 - Math.random() * 20,
          vy: 24 + Math.random() * 28,
          a: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 2.4,
          hue: Math.random() > 0.35 ? "#ffb7d5" : "#ffd6e7",
        });
      }
    } else if (mode === "fireflies") {
      for (let i = 0; i < 28; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 2 + Math.random() * 2.4,
          vx: (Math.random() - 0.5) * 18,
          vy: (Math.random() - 0.5) * 14,
          phase: Math.random() * Math.PI * 2,
          speed: 1.4 + Math.random() * 1.8,
        });
      }
    } else if (mode === "snow") {
      for (let i = 0; i < 55; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.4 + Math.random() * 2.8,
          vx: -8 + Math.random() * 16,
          vy: 26 + Math.random() * 34,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.55 + Math.random() * 0.4,
        });
      }
    } else if (mode === "rain") {
      for (let i = 0; i < 82; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          len: 12 + Math.random() * 12,
          vy: 420 + Math.random() * 220,
          alpha: 0.22 + Math.random() * 0.28,
        });
      }
    }
  }

  function applyVibe() {
    const v = VIBES.find((x) => x.id === prefs.vibe) || VIBES[0];
    vibeLayer.style.background = v.css;
  }

  function ensureLoop() {
    const need = prefs.weather !== "off" || sparkles.length > 0;
    if (need && !rafId && !stopped) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    } else if (!need && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
      ctx?.clearRect(0, 0, width, height);
    }
  }

  function burst(x, y) {
    if (!prefs.sparkles) return;
    const palette = prefs.weather === "sakura"
      ? ["#ff9ec6", "#ffe3f1", "#ffd27a", "#ffffff"]
      : prefs.weather === "snow"
      ? ["#ffffff", "#bae6fd", "#e0f2fe", "#ffd27a"]
      : ["#ffd27a", "#fff3c4", "#ff9e7d", "#a5f3fc"];
    for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.35;
      const spd = 45 + Math.random() * 85;
      sparkles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        life: 0.45 + Math.random() * 0.25,
        age: 0,
        size: 2.5 + Math.random() * 2.5,
        color: palette[i % palette.length],
      });
    }
    ensureLoop();
  }

  function tick(ts) {
    if (stopped) { rafId = 0; return; }
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    const mode = prefs.weather;
    if (mode === "sakura") {
      for (const p of particles) {
        p.a += p.spin * dt;
        p.x += (p.vx + Math.sin(p.a) * 18) * dt;
        p.y += p.vy * dt;
        if (p.y > height + 12) { p.y = -10; p.x = Math.random() * (width + 80); }
        if (p.x < -16) { p.x = width + 12; }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        ctx.fillStyle = p.hue;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (mode === "fireflies") {
      for (const p of particles) {
        p.phase += p.speed * dt;
        p.x += (p.vx + Math.sin(p.phase * 0.7) * 12) * dt;
        p.y += (p.vy + Math.cos(p.phase * 0.9) * 10) * dt;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;
        const glow = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(p.phase));
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4.2);
        grad.addColorStop(0, `rgba(255, 232, 130, ${glow})`);
        grad.addColorStop(0.4, `rgba(255, 196, 80, ${glow * 0.45})`);
        grad.addColorStop(1, "rgba(255, 196, 80, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (mode === "snow") {
      ctx.fillStyle = "#ffffff";
      for (const p of particles) {
        p.phase += dt * 1.6;
        p.x += (p.vx + Math.sin(p.phase) * 14) * dt;
        p.y += p.vy * dt;
        if (p.y > height + 8) { p.y = -6; p.x = Math.random() * width; }
        if (p.x < -8) p.x = width + 8;
        if (p.x > width + 8) p.x = -8;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (mode === "rain") {
      ctx.lineWidth = 1.25;
      ctx.lineCap = "round";
      for (const p of particles) {
        p.x -= p.vy * 0.16 * dt;
        p.y += p.vy * dt;
        if (p.y > height + 20) { p.y = -20; p.x = Math.random() * (width + 120); }
        ctx.strokeStyle = `rgba(196, 224, 255, ${p.alpha})`;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.len * 0.16, p.y - p.len);
        ctx.stroke();
      }
    } else if (mode === "fireworks") {
      meteorTimer -= dt;
      if (meteorTimer <= 0 && meteors.length < 5) {
        meteorTimer = 0.65 + Math.random() * 1.1;
        const bx = width * (0.14 + Math.random() * 0.72);
        const by = height * (0.12 + Math.random() * 0.36);
        const pal = ["#fde68a", "#fbbf24", "#f472b6", "#38bdf8", "#fb7185", "#a78bfa", "#34d399"];
        const main = pal[Math.floor(Math.random() * pal.length)];
        const alt = pal[Math.floor(Math.random() * pal.length)];
        for (let i = 0; i < 26; i++) {
          const ang = (Math.PI * 2 * i) / 26 + (Math.random() - 0.5) * 0.16;
          const spd = 48 + Math.random() * 110;
          sparkles.push({
            x: bx,
            y: by,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 0.9 + Math.random() * 0.55,
            age: 0,
            size: 2.2 + Math.random() * 2.2,
            color: i % 2 === 0 ? main : alt,
          });
        }
        meteors.push({ x: bx, y: by, vx: 0, vy: 0, life: 0.35, age: 0, flash: true, color: main });
      }
      meteors = meteors.filter((m) => m.age < m.life);
      for (const m of meteors) {
        m.age += dt;
        if (m.flash) {
          const t = Math.max(0, 1 - m.age / m.life);
          const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 44 * (1.2 - t * 0.4));
          grad.addColorStop(0, `rgba(255,250,220,${t * 0.55})`);
          grad.addColorStop(1, "rgba(255,250,220,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(m.x, m.y, 44 * (1.2 - t * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (mode === "meteors") {
      meteorTimer -= dt;
      if (meteorTimer <= 0 && meteors.length < 4) {
        meteorTimer = 0.75 + Math.random() * 1.4;
        meteors.push({
          x: Math.random() * width * 0.9 + 60,
          y: -20 + Math.random() * height * 0.28,
          vx: -290 - Math.random() * 160,
          vy: 155 + Math.random() * 90,
          life: 0.95 + Math.random() * 0.45,
          age: 0,
        });
      }
      meteors = meteors.filter((m) => m.age < m.life);
      for (const m of meteors) {
        m.age += dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        const t = 1 - m.age / m.life;
        const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 0.26, m.y - m.vy * 0.26);
        grad.addColorStop(0, `rgba(255, 250, 220, ${t})`);
        grad.addColorStop(0.4, `rgba(165, 225, 255, ${t * 0.55})`);
        grad.addColorStop(1, "rgba(165, 225, 255, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 0.26, m.y - m.vy * 0.26);
        ctx.stroke();
      }
    }

    if (sparkles.length) {
      sparkles = sparkles.filter((s) => s.age < s.life);
      for (const s of sparkles) {
        s.age += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 120 * dt;
        const t = Math.max(0, 1 - s.age / s.life);
        ctx.globalAlpha = t;
        ctx.fillStyle = s.color;
        ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size * t + 1, s.size * t + 1);
      }
      ctx.globalAlpha = 1;
    }

    if (prefs.weather !== "off" || sparkles.length > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }

  function showToast(msg) {
    wd.querySelector(".kw-snap-toast")?.remove();
    const el = document.createElement("div");
    el.className = "kw-snap-toast";
    el.textContent = msg;
    wd.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }

  function takePostcard() {
    const gameCanvas = wd.querySelector("#wd-c");
    if (!gameCanvas) return;
    flash.classList.add("on");
    requestAnimationFrame(() => flash.classList.remove("on"));

    const out = document.createElement("canvas");
    out.width = gameCanvas.width;
    out.height = gameCanvas.height;
    const octx = out.getContext("2d");
    if (!octx) return;

    octx.drawImage(gameCanvas, 0, 0, out.width, out.height);
    if (prefs.vibe === "golden") {
      octx.fillStyle = "rgba(255, 150, 70, 0.18)";
      octx.fillRect(0, 0, out.width, out.height);
    } else if (prefs.vibe === "dusk") {
      octx.fillStyle = "rgba(110, 62, 156, 0.22)";
      octx.fillRect(0, 0, out.width, out.height);
    } else if (prefs.vibe === "night") {
      octx.fillStyle = "rgba(12, 20, 56, 0.36)";
      octx.fillRect(0, 0, out.width, out.height);
    } else if (prefs.vibe === "sakura") {
      octx.fillStyle = "rgba(244, 143, 177, 0.15)";
      octx.fillRect(0, 0, out.width, out.height);
    }
    if (prefs.weather !== "off") {
      octx.drawImage(canvas, 0, 0, out.width, out.height);
    }

    const pad = Math.max(12, Math.round(out.width * 0.016));
    const fs = Math.max(12, Math.round(out.width * 0.016));
    octx.font = `700 ${fs}px system-ui, -apple-system, sans-serif`;
    const stamp = "Kitsune World · " + new Date().toLocaleDateString();
    const tw = octx.measureText(stamp).width;
    octx.fillStyle = "rgba(14, 16, 36, 0.72)";
    octx.fillRect(out.width - tw - pad * 2.2, out.height - fs - pad * 1.9, tw + pad * 1.4, fs + pad * 1.0);
    octx.fillStyle = "#ffe3ad";
    octx.fillText(stamp, out.width - tw - pad * 1.5, out.height - pad * 1.25);

    try {
      const a = document.createElement("a");
      a.download = `kitsune-world-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.png`;
      a.href = out.toDataURL("image/png");
      a.click();
      showToast("📸 Postcard saved!");
    } catch {
      showToast("Could not save postcard");
    }
  }

  const onPointerDown = (e) => {
    if (!prefs.sparkles) return;
    if (e.target.closest?.(".kw-hub-wrap, .kw-tour, .wd-btns, .wd-talk, .wd-panel")) return;
    const rect = wd.getBoundingClientRect();
    burst(e.clientX - rect.left, e.clientY - rect.top);
  };
  wd.addEventListener("pointerdown", onPointerDown);

  applyVibe();
  seedParticles();
  ensureLoop();

  return {
    update() {
      applyVibe();
      meteors = [];
      seedParticles();
      ensureLoop();
    },
    takePostcard,
    showToast,
    dispose() {
      stopped = true;
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
      wd.removeEventListener("pointerdown", onPointerDown);
      vibeLayer.remove();
      canvas.remove();
      flash.remove();
      wd.querySelector(".kw-snap-toast")?.remove();
    },
  };
}

// Cinematic real-engine Grand Tour panning across the entire 1,792 × 1,536 tile world.
function createGrandTour(wd, fx) {
  const el = document.createElement("div");
  el.className = "kw-tour";
  el.hidden = true;
  el.innerHTML = `
    <div class="kw-tour-letter-top">
      <div class="kw-tour-brand">
        <div class="kw-tour-title-row">
          <span class="kw-tour-pill">🎬 Grand World Flyover</span>
          <span class="kw-tour-pill" data-tour-count>1 / ${TOUR_STOPS.length}</span>
        </div>
        <div class="kw-tour-statline">
          <span class="kw-tour-stat"><b>${WORLD_STATS.tiles}</b> tiles</span>
          <span class="kw-tour-stat"><b>${WORLD_TILES_W.toLocaleString()}×${WORLD_TILES_H.toLocaleString()}</b> map</span>
          <span class="kw-tour-stat"><b>${WORLD_STATS.regions}</b> regions</span>
          <span class="kw-tour-stat"><b>${WORLD_STATS.buildings}</b> buildings</span>
          <span class="kw-tour-stat"><b>${WORLD_STATS.npcs}</b> NPCs</span>
          <span class="kw-tour-stat"><b>${WORLD_STATS.expansions}</b> expansions</span>
        </div>
      </div>
      <div class="kw-tour-radar-box">
        <canvas class="kw-tour-radar" width="296" height="232" aria-label="Full world map radar"></canvas>
        <div class="kw-tour-coords" data-tour-coords>Tile 60, 47 · 0 tiles away</div>
      </div>
    </div>
    <div class="kw-tour-letter-bot">
      <div class="kw-tour-card">
        <div class="kw-tour-card-top">
          <div class="kw-tour-stop-meta">
            <div class="kw-tour-tag" data-tour-tag></div>
            <h2 class="kw-tour-name" data-tour-name></h2>
            <p class="kw-tour-desc" data-tour-desc></p>
            <div class="kw-tour-feats" data-tour-feats></div>
          </div>
          <div class="kw-tour-ctrls">
            <button type="button" class="kw-tour-btn" data-tour-prev title="Previous stop">◀ Prev</button>
            <button type="button" class="kw-tour-btn" data-tour-pause title="Pause or resume flyover">⏸ Pause</button>
            <button type="button" class="kw-tour-btn" data-tour-next title="Next stop">Next ▶</button>
            <button type="button" class="kw-tour-btn primary" data-tour-skip title="Skip tour and play (Esc)">Play Now</button>
          </div>
        </div>
        <div class="kw-tour-prog" data-tour-prog>
          ${TOUR_STOPS.map((s, i) => `<button type="button" class="kw-tour-pip" data-tour-jump="${i}" title="${s.name}" aria-label="Jump to ${s.name}"><i></i></button>`).join("")}
        </div>
      </div>
    </div>
  `;
  wd.appendChild(el);

  const radar = el.querySelector(".kw-tour-radar");
  const rctx = radar.getContext("2d");
  const countEl = el.querySelector("[data-tour-count]");
  const coordsEl = el.querySelector("[data-tour-coords]");
  const tagEl = el.querySelector("[data-tour-tag]");
  const nameEl = el.querySelector("[data-tour-name]");
  const descEl = el.querySelector("[data-tour-desc]");
  const featsEl = el.querySelector("[data-tour-feats]");
  const pauseBtn = el.querySelector("[data-tour-pause]");
  const pips = [...el.querySelectorAll(".kw-tour-pip")];

  let active = false;
  let paused = false;
  let rafId = 0;
  let lastTs = 0;
  let idx = 0;
  let phase = "hold"; // "travel" | "hold"
  let elapsed = 0;
  let fromTx = TOUR_STOPS[0].tx;
  let fromTy = TOUR_STOPS[0].ty;
  let fromZoom = TOUR_STOPS[0].zoom;
  let curTx = fromTx;
  let curTy = fromTy;
  let curZoom = fromZoom;
  let trail = [];

  function drawRadar(tx, ty, zoom, ts) {
    if (!rctx) return;
    const w = radar.width;
    const h = radar.height;
    rctx.clearRect(0, 0, w, h);

    // Deep ocean/night gradient backdrop
    const bg = rctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#10203a");
    bg.addColorStop(0.5, "#0d172c");
    bg.addColorStop(1, "#181330");
    rctx.fillStyle = bg;
    rctx.fillRect(0, 0, w, h);

    // Subtle 256-tile coordinate grid so the massive scale reads immediately
    rctx.strokeStyle = "rgba(160, 195, 255, 0.14)";
    rctx.lineWidth = 1;
    for (let gx = 256; gx < WORLD_TILES_W; gx += 256) {
      const px = (gx / WORLD_TILES_W) * w;
      rctx.beginPath(); rctx.moveTo(px, 0); rctx.lineTo(px, h); rctx.stroke();
    }
    for (let gy = 256; gy < WORLD_TILES_H; gy += 256) {
      const py = (gy / WORLD_TILES_H) * h;
      rctx.beginPath(); rctx.moveTo(0, py); rctx.lineTo(w, py); rctx.stroke();
    }

    // Highlight starting county (~128×96 tiles) — shows how tiny it is vs the whole map!
    rctx.fillStyle = "rgba(255, 210, 122, 0.14)";
    rctx.strokeStyle = "rgba(255, 210, 122, 0.55)";
    rctx.fillRect(0, 0, (128 / WORLD_TILES_W) * w, (96 / WORLD_TILES_H) * h);
    rctx.strokeRect(0.5, 0.5, (128 / WORLD_TILES_W) * w, (96 / WORLD_TILES_H) * h);

    // Planned full-world tour path (dashed line)
    rctx.save();
    rctx.strokeStyle = "rgba(255, 210, 122, 0.28)";
    rctx.setLineDash([4, 4]);
    rctx.lineWidth = 1.5;
    rctx.beginPath();
    TOUR_STOPS.forEach((s, i) => {
      const px = (s.tx / WORLD_TILES_W) * w;
      const py = (s.ty / WORLD_TILES_H) * h;
      if (i === 0) rctx.moveTo(px, py); else rctx.lineTo(px, py);
    });
    rctx.stroke();
    rctx.restore();

    // Glowing trail of where the camera has swept
    if (trail.length > 1) {
      rctx.strokeStyle = "rgba(255, 210, 122, 0.85)";
      rctx.lineWidth = 2.4;
      rctx.beginPath();
      trail.forEach(([lx, ly], i) => {
        const px = (lx / WORLD_TILES_W) * w;
        const py = (ly / WORLD_TILES_H) * h;
        if (i === 0) rctx.moveTo(px, py); else rctx.lineTo(px, py);
      });
      rctx.stroke();
    }

    // Stop dots
    for (let i = 0; i < TOUR_STOPS.length - 1; i++) {
      const s = TOUR_STOPS[i];
      const px = (s.tx / WORLD_TILES_W) * w;
      const py = (s.ty / WORLD_TILES_H) * h;
      rctx.fillStyle = i < idx ? "#ffd27a" : i === idx ? "#ffffff" : "rgba(200,220,255,0.45)";
      rctx.beginPath();
      rctx.arc(px, py, i === idx ? 4.5 : 2.6, 0, Math.PI * 2);
      rctx.fill();
    }

    // Current pulsing camera marker
    const cx = (tx / WORLD_TILES_W) * w;
    const cy = (ty / WORLD_TILES_H) * h;
    const pulse = 7 + 5 * (0.5 + 0.5 * Math.sin(ts / 190));
    rctx.strokeStyle = "rgba(255, 210, 122, 0.72)";
    rctx.lineWidth = 2;
    rctx.beginPath();
    rctx.arc(cx, cy, pulse, 0, Math.PI * 2);
    rctx.stroke();

    // Tiny camera viewport box (scaled realistically against the 57,344×49,152 px world!)
    const vw = Math.max(8, ((1100 / Math.max(0.38, zoom)) / WORLD_PX_W) * w);
    const vh = Math.max(6, ((680 / Math.max(0.38, zoom)) / WORLD_PX_H) * h);
    rctx.fillStyle = "rgba(255, 210, 122, 0.25)";
    rctx.strokeStyle = "#fff4d2";
    rctx.lineWidth = 1.6;
    rctx.fillRect(cx - vw / 2, cy - vh / 2, vw, vh);
    rctx.strokeRect(cx - vw / 2, cy - vh / 2, vw, vh);

    // Corner scale caption
    rctx.fillStyle = "rgba(255, 232, 179, 0.72)";
    rctx.font = "700 16px ui-monospace, SFMono-Regular, Menlo, monospace";
    rctx.fillText("1,792 × 1,536", 8, h - 8);
  }

  function renderStopMeta(i) {
    const s = TOUR_STOPS[i];
    countEl.textContent = `${i + 1} / ${TOUR_STOPS.length}`;
    tagEl.textContent = s.tag;
    nameEl.textContent = s.name;
    descEl.textContent = s.desc;
    featsEl.innerHTML = s.features.map((f) => `<span class="kw-tour-feat">${f}</span>`).join("");
    pips.forEach((pip, pi) => {
      pip.classList.toggle("done", pi < i);
      const bar = pip.querySelector("i");
      if (bar) bar.style.width = pi < i ? "100%" : "0%";
    });
  }

  function updateCam(tx, ty, zoom) {
    curTx = Math.max(0, Math.min(WORLD_TILES_W, tx));
    curTy = Math.max(0, Math.min(WORLD_TILES_H, ty));
    curZoom = zoom;
    window.__kwCamOverride = {
      x: curTx * TILE_PX,
      y: curTy * TILE_PX,
      zoom: curZoom,
    };
    const dist = Math.round(Math.hypot(curTx - ORIGIN_TILE_X, curTy - ORIGIN_TILE_Y));
    coordsEl.textContent = `Tile ${Math.round(curTx)}, ${Math.round(curTy)} · ${dist.toLocaleString()} tiles away`;
  }

  function goToStop(targetIdx, instant = false) {
    idx = (targetIdx + TOUR_STOPS.length) % TOUR_STOPS.length;
    const s = TOUR_STOPS[idx];
    renderStopMeta(idx);
    elapsed = 0;
    if (instant) {
      fromTx = s.tx;
      fromTy = s.ty;
      fromZoom = s.zoom;
      phase = "hold";
      trail = [[s.tx, s.ty]];
      updateCam(s.tx, s.ty, s.zoom);
    } else {
      fromTx = curTx;
      fromTy = curTy;
      fromZoom = curZoom;
      phase = "travel";
    }
  }

  function tick(ts) {
    if (!active) { rafId = 0; return; }
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    if (!paused) {
      const s = TOUR_STOPS[idx];
      elapsed += dt;
      if (phase === "travel") {
        const dur = Math.max(0.5, s.travel || 2.0);
        const t = Math.min(1, elapsed / dur);
        const e = easeInOutCubic(t);
        // Subtle aerial zoom-out arc on long cross-world sweeps so the scale feels HUGE
        const dist = Math.hypot(s.tx - fromTx, s.ty - fromTy);
        const dip = dist > 180 ? Math.min(0.24, (dist / 1600) * 0.28) : 0;
        const arcZoom = Math.max(0.4, (fromZoom + (s.zoom - fromZoom) * e) - Math.sin(t * Math.PI) * dip);
        const nx = fromTx + (s.tx - fromTx) * e;
        const ny = fromTy + (s.ty - fromTy) * e;
        updateCam(nx, ny, arcZoom);
        if (!trail.length || Math.hypot(nx - trail[trail.length - 1][0], ny - trail[trail.length - 1][1]) > 14) {
          trail.push([nx, ny]);
          if (trail.length > 260) trail.shift();
        }
        const bar = pips[idx]?.querySelector("i");
        if (bar) bar.style.width = `${Math.round(t * 50)}%`;
        if (t >= 1) {
          phase = "hold";
          elapsed = 0;
          trail.push([s.tx, s.ty]);
        }
      } else {
        const dur = Math.max(0.8, s.hold || 1.8);
        const t = Math.min(1, elapsed / dur);
        // Gentle breathing drift while showcasing the landmark
        const sway = Math.sin(ts / 900) * 1.4;
        updateCam(s.tx + sway, s.ty + Math.cos(ts / 1100) * 0.9, s.zoom);
        const bar = pips[idx]?.querySelector("i");
        if (bar) bar.style.width = `${Math.round(50 + t * 50)}%`;
        if (t >= 1) {
          if (idx >= TOUR_STOPS.length - 1) {
            stop(true);
            return;
          }
          goToStop(idx + 1, false);
        }
      }
    }

    drawRadar(curTx, curTy, curZoom, ts);
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (active) return;
    active = true;
    paused = false;
    pauseBtn.textContent = "⏸ Pause";
    el.hidden = false;
    wd.classList.add("kw-touring");
    goToStop(0, true);
    lastTs = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function stop(completed = false) {
    if (!active) return;
    active = false;
    paused = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    window.__kwCamOverride = null;
    el.hidden = true;
    wd.classList.remove("kw-touring");
    if (completed) fx?.showToast("🦊 Welcome to Hollow Pine — enjoy the world!");
    else fx?.showToast("🎮 Tour skipped — press 🎬 Tour anytime");
  }

  function togglePause() {
    paused = !paused;
    pauseBtn.textContent = paused ? "▶ Play" : "⏸ Pause";
  }

  const onClick = (e) => {
    if (e.target.closest("[data-tour-skip]")) { stop(false); return; }
    if (e.target.closest("[data-tour-pause]")) { togglePause(); return; }
    if (e.target.closest("[data-tour-prev]")) { goToStop(idx - 1, false); return; }
    if (e.target.closest("[data-tour-next]")) { goToStop(idx + 1, false); return; }
    const jump = e.target.closest("[data-tour-jump]");
    if (jump) { goToStop(Number(jump.dataset.tourJump), false); }
  };
  el.addEventListener("click", onClick);

  return {
    isActive: () => active,
    start,
    stop,
    dispose() {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      window.__kwCamOverride = null;
      el.removeEventListener("click", onClick);
      wd.classList.remove("kw-touring");
      el.remove();
    },
  };
}

export async function render(view, name, params) {
  injectPolishStyles();
  document.title = "World · Kitsune";
  const crumbs = document.getElementById("crumbs");
  if (crumbs) crumbs.innerHTML = "<strong>World</strong>";
  view.innerHTML = `<div class="empty" style="padding:56px 24px"><svg class="empty-fox"><use href="#fox"/></svg><p><strong>Loading Kitsune World…</strong><br><span class="muted">Preparing the map and regions.</span></p></div>`;
  let renderWorldBundle;
  try {
    ({ render: renderWorldBundle } = await loadWorldBundle());
  } catch (err) {
    _worldBundlePromise = null;
    if (!view.isConnected) return;
    view.innerHTML = `<div class="empty"><svg class="empty-fox"><use href="#fox"/></svg><p><strong>Could not load Kitsune World.</strong> ${String(err?.message || err)}</p><a class="btn" href="#home">Go home</a></div>`;
    return;
  }
  if (!view.isConnected) return;
  view.innerHTML = "";
  // Set before bundle mounts so the starter "You're awake" popup doesn't interrupt the flyover.
  const autoStartTour = !params || params.length === 0;
  if (autoStartTour) {
    window.__kwCamOverride = {
      x: ORIGIN_TILE_X * TILE_PX,
      y: ORIGIN_TILE_Y * TILE_PX,
      zoom: 1.0,
    };
  }

  const disposeBundle = await renderWorldBundle(view, name, params);

  const wd = view.querySelector("#wd") || document.querySelector("#wd");
  const prefs = loadPrefs();
  const fx = wd ? createAtmosphereLayer(wd, prefs) : null;
  const tour = wd ? createGrandTour(wd, fx) : null;

  const active = new Map(); // id -> disposeFn
  const loading = new Set();
  let disposed = false;

  const curWeather = () => WEATHERS.find((w) => w.id === prefs.weather) || WEATHERS[0];
  const curVibe = () => VIBES.find((v) => v.id === prefs.vibe) || VIBES[0];

  const hub = document.createElement("div");
  hub.className = "kw-hub-wrap";
  hub.innerHTML = `
    <div class="kw-hub-pop" hidden role="dialog" aria-label="World Extras"></div>
    <button type="button" class="kw-hub-btn" data-hub-toggle aria-expanded="false" title="Open World Extras & Atmosphere">
      <span>✨ Extras</span>
      <span class="kw-hub-badge" hidden data-hub-badge>0</span>
    </button>
    <button type="button" class="kw-hub-btn" data-hub-ny title="New Year's 2027 · Midnight Lantern Festival" aria-label="Open New Year's 2027 Event" style="border-color:rgba(253,230,138,0.55);color:#fef3c7;background:linear-gradient(135deg,rgba(251,191,36,0.22),rgba(244,63,94,0.18))">🎆 2027</button>
    <button type="button" class="kw-hub-btn" data-hub-3d title="Switch to Full 3D Adopt Me!-style World" aria-label="Open 3D World">🎮 3D</button>
    <button type="button" class="kw-hub-btn" data-hub-tour title="Replay Grand Map Flyover (T)" aria-label="Replay Grand Tour">🎬 Tour</button>
    <button type="button" class="kw-hub-btn is-icon" data-hub-wx title="Cycle Weather (V)" aria-label="Cycle Weather">${curWeather().icon}</button>
    <button type="button" class="kw-hub-btn is-icon" data-hub-vibe title="Cycle Lighting Vibe" aria-label="Cycle Vibe">${curVibe().icon}</button>
    <button type="button" class="kw-hub-btn is-icon" data-hub-snap title="Save Postcard Screenshot" aria-label="Save Postcard">📸</button>
    <button type="button" class="kw-hub-btn is-icon" data-hub-zen title="Toggle HUD (H)" aria-label="Toggle HUD">👁</button>
  `;
  if (wd) wd.appendChild(hub);

  const pop = hub.querySelector(".kw-hub-pop");
  const toggleBtn = hub.querySelector("[data-hub-toggle]");
  const nyBtn = hub.querySelector("[data-hub-ny]");
  const btn3d = hub.querySelector("[data-hub-3d]");
  const tourBtn = hub.querySelector("[data-hub-tour]");
  const badge = hub.querySelector("[data-hub-badge]");
  const wxBtn = hub.querySelector("[data-hub-wx]");
  const vibeBtn = hub.querySelector("[data-hub-vibe]");
  const snapBtn = hub.querySelector("[data-hub-snap]");
  const zenBtn = hub.querySelector("[data-hub-zen]");

  function syncQuickButtons() {
    const w = curWeather();
    const v = curVibe();
    wxBtn.textContent = w.id === "off" ? "☁️" : w.icon;
    wxBtn.title = `Weather: ${w.label} (V to cycle)`;
    wxBtn.classList.toggle("is-lit", w.id !== "off");
    vibeBtn.textContent = v.icon;
    vibeBtn.title = `Vibe: ${v.label} (click to cycle)`;
    vibeBtn.classList.toggle("is-lit", v.id !== "natural");
  }
  syncQuickButtons();

  function updateBadge() {
    const n = active.size;
    badge.textContent = String(n);
    badge.hidden = n === 0;
  }

  function renderPop() {
    const groups = [];
    for (const ex of EXPANSIONS) {
      let g = groups.find((x) => x.name === ex.group);
      if (!g) { g = { name: ex.group, items: [] }; groups.push(g); }
      g.items.push(ex);
    }
    const isZen = !!wd?.classList.contains("kw-zen-hud");
    pop.innerHTML = `
      <div class="kw-hub-head">
        <strong>✨ World Extras (${active.size}/${EXPANSIONS.length} on)</strong>
        <button type="button" class="kw-hub-act" data-hub-close aria-label="Close">×</button>
      </div>
      <div class="kw-hub-quick">
        <button type="button" data-hub-qtour>🎬 Tour</button>
        <button type="button" data-hub-qzen>${isZen ? "Show HUD" : "Zen HUD"}</button>
        <button type="button" data-hub-qfull>Fullscreen</button>
        <button type="button" data-hub-qsnap>📸 Snap</button>
        ${active.size ? `<button type="button" data-hub-clear>Clear</button>` : ""}
      </div>
      <div class="kw-hub-group">Atmosphere & Mood</div>
      <div class="kw-hub-chips">
        ${WEATHERS.map((w) => `<button type="button" class="kw-hub-chip ${prefs.weather === w.id ? "on" : ""}" data-set-wx="${w.id}">${w.icon} ${w.label}</button>`).join("")}
      </div>
      <div class="kw-hub-chips">
        ${VIBES.map((v) => `<button type="button" class="kw-hub-chip ${prefs.vibe === v.id ? "on" : ""}" data-set-vibe="${v.id}">${v.icon} ${v.label}</button>`).join("")}
        <button type="button" class="kw-hub-chip ${prefs.sparkles ? "on" : ""}" data-toggle-sparkles>💫 Sparkles</button>
      </div>
      ${groups.map((g) => `
        <div class="kw-hub-group">${g.name}</div>
        ${g.items.map((ex) => {
          const on = active.has(ex.id);
          const busy = loading.has(ex.id);
          return `
            <div class="kw-hub-row ${on ? "active" : ""}">
              <span class="kw-hub-ico">${ex.icon}</span>
              <div class="kw-hub-meta">
                <b>${ex.name}${ex.badge ? ` <span style="display:inline-block;margin-left:4px;padding:1px 5px;border-radius:999px;font-size:8.5px;font-weight:800;letter-spacing:.05em;vertical-align:middle;background:linear-gradient(135deg,#fde68a,#f59e0b);color:#1b1407">${ex.badge}</span>` : ""}</b>
                <small>${ex.desc}</small>
              </div>
              <button type="button" class="kw-hub-act" data-hub-open="${ex.id}" ${busy ? "disabled" : ""}>
                ${busy ? "…" : on ? "Open" : "Load"}
              </button>
              ${on ? `<button type="button" class="kw-hub-act off" data-hub-off="${ex.id}" title="Turn off ${ex.name}" aria-label="Turn off ${ex.name}">Off</button>` : ""}
            </div>
          `;
        }).join("")}
      `).join("")}
    `;

    pop.querySelector("[data-hub-close]")?.addEventListener("click", () => setOpen(false));
    pop.querySelector("[data-hub-qtour]")?.addEventListener("click", () => { setOpen(false); tour?.start(); });
    pop.querySelector("[data-hub-qzen]")?.addEventListener("click", () => { toggleZen(); renderPop(); });
    pop.querySelector("[data-hub-qfull]")?.addEventListener("click", () => { setOpen(false); toggleFullscreen(); });
    pop.querySelector("[data-hub-qsnap]")?.addEventListener("click", () => { setOpen(false); fx?.takePostcard(); });
    pop.querySelector("[data-hub-clear]")?.addEventListener("click", () => { disposeAllExtras(); renderPop(); });
    pop.querySelectorAll("[data-set-wx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        prefs.weather = btn.dataset.setWx;
        savePrefs(prefs);
        syncQuickButtons();
        fx?.update();
        renderPop();
      });
    });
    pop.querySelectorAll("[data-set-vibe]").forEach((btn) => {
      btn.addEventListener("click", () => {
        prefs.vibe = btn.dataset.setVibe;
        savePrefs(prefs);
        syncQuickButtons();
        fx?.update();
        renderPop();
      });
    });
    pop.querySelector("[data-toggle-sparkles]")?.addEventListener("click", () => {
      prefs.sparkles = !prefs.sparkles;
      savePrefs(prefs);
      renderPop();
    });
    pop.querySelectorAll("[data-hub-open]").forEach((btn) => {
      btn.addEventListener("click", () => openExtra(btn.dataset.hubOpen));
    });
    pop.querySelectorAll("[data-hub-off]").forEach((btn) => {
      btn.addEventListener("click", () => { stopExtra(btn.dataset.hubOff); renderPop(); });
    });
  }

  function setOpen(open) {
    pop.hidden = !open;
    toggleBtn.setAttribute("aria-expanded", String(open));
    if (open) renderPop();
  }

  function cycleWeather() {
    const idx = WEATHERS.findIndex((w) => w.id === prefs.weather);
    const next = WEATHERS[(idx + 1) % WEATHERS.length];
    prefs.weather = next.id;
    savePrefs(prefs);
    syncQuickButtons();
    fx?.update();
    fx?.showToast(`${next.icon} Weather: ${next.label}`);
    if (!pop.hidden) renderPop();
  }

  function cycleVibe() {
    const idx = VIBES.findIndex((v) => v.id === prefs.vibe);
    const next = VIBES[(idx + 1) % VIBES.length];
    prefs.vibe = next.id;
    savePrefs(prefs);
    syncQuickButtons();
    fx?.update();
    fx?.showToast(`${next.icon} Vibe: ${next.label}`);
    if (!pop.hidden) renderPop();
  }

  function toggleZen() {
    if (!wd) return;
    const on = wd.classList.toggle("kw-zen-hud");
    zenBtn.textContent = on ? "🙈" : "👁";
    zenBtn.title = on ? "Show HUD (H)" : "Hide HUD (H)";
  }

  function toggleFullscreen() {
    if (!wd) return;
    if (document.fullscreenElement === wd) {
      document.exitFullscreen?.().catch(() => {});
    } else if (wd.requestFullscreen) {
      wd.requestFullscreen().catch(() => wd.classList.toggle("wd-pseudo-full"));
    } else {
      wd.classList.toggle("wd-pseudo-full");
    }
  }

  async function openExtra(id) {
    const ex = EXPANSIONS.find((x) => x.id === id);
    if (!ex || disposed) return;
    if (!active.has(id)) {
      loading.add(id);
      renderPop();
      try {
        const mount = await ex.load();
        if (disposed) return;
        const fn = mount(view);
        if (typeof fn === "function") active.set(id, fn);
        else active.set(id, () => {});
      } catch (err) {
        console.warn("[world] Failed to mount extra:", id, err);
        fx?.showToast(`⚠️ Could not load ${ex.name}`);
        loading.delete(id);
        updateBadge();
        renderPop();
        return;
      } finally {
        loading.delete(id);
        updateBadge();
      }
    }
    setOpen(false);
    requestAnimationFrame(() => {
      try { ex.open(); } catch {}
    });
  }

  function stopExtra(id) {
    const fn = active.get(id);
    if (!fn) return;
    try { fn(); } catch {}
    active.delete(id);
    updateBadge();
  }

  function disposeAllExtras() {
    for (const [id, fn] of active) {
      try { fn(); } catch {}
      active.delete(id);
    }
    updateBadge();
  }

  const onToggleClick = (e) => { e.stopPropagation(); setOpen(pop.hidden); };
  const onTourClick = (e) => { e.stopPropagation(); setOpen(false); tour?.start(); };
  const onWxClick = (e) => { e.stopPropagation(); cycleWeather(); };
  const onVibeClick = (e) => { e.stopPropagation(); cycleVibe(); };
  const onSnapClick = (e) => { e.stopPropagation(); fx?.takePostcard(); };
  const onZenClick = (e) => { e.stopPropagation(); toggleZen(); };
  const onDocClick = (e) => {
    if (!pop.hidden && !hub.contains(e.target)) setOpen(false);
    // Close open Travel dropdown when clicking outside it
    const tr = wd?.querySelector(".wd-travel[open]");
    if (tr && !tr.contains(e.target)) tr.removeAttribute("open");
  };
  const onKeyDown = (e) => {
    const tag = document.activeElement?.tagName;
    const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || document.activeElement?.isContentEditable;
    if (e.key === "Escape") {
      if (tour?.isActive()) { tour.stop(false); return; }
      if (!pop.hidden) { setOpen(false); return; }
      const tr = wd?.querySelector(".wd-travel[open]");
      if (tr) { tr.removeAttribute("open"); return; }
      return;
    }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    // Let Space or movement keys cleanly skip the Grand Tour and jump right into play
    if (tour?.isActive()) {
      if (e.key === " " || e.key === "w" || e.key === "W" || e.key === "a" || e.key === "A" || e.key === "s" || e.key === "S" || e.key === "d" || e.key === "D" || e.key.startsWith("Arrow")) {
        tour.stop(false);
      }
      return;
    }
    if (wd?.querySelector("#wd-panel:not([hidden]), .wd-talk:not([hidden])")) return;
    if (e.key === "h" || e.key === "H") toggleZen();
    if (e.key === "v" || e.key === "V") cycleWeather();
    if (e.key === "t" || e.key === "T") tour?.start();
  };

  let world3d = null;
  let opening3d = false;

  async function enter3D(autoTour = false) {
    if (!wd || world3d || opening3d || disposed) return;
    opening3d = true;
    tour?.stop(false);
    setOpen(false);
    try {
      const { mountWorld3D } = await import("../world/world3d.js?v=nexus3d5");
      if (disposed) return;
      wd.classList.add("kw-3d-active");
      world3d = await mountWorld3D(wd, {
        vibe: prefs.vibe,
        autoTour,
        onVibe(next) {
          prefs.vibe = next;
          savePrefs(prefs);
          syncQuickButtons();
          fx?.update();
        },
        onOpenBlackwood() {
          openExtra("blackwood");
        },
        onExit3D() {
          exit3D();
        },
      });
    } catch (err) {
      wd.classList.remove("kw-3d-active");
      console.warn("[world] Could not start 3D mode:", err);
      fx?.showToast("⚠️ 3D unavailable — using 2D Classic");
    } finally {
      opening3d = false;
    }
  }

  function exit3D() {
    if (world3d) { try { world3d.dispose(); } catch {} world3d = null; }
    wd?.classList.remove("kw-3d-active");
    wd?.querySelectorAll(".kw3d-root, .kw3d-wrap, [data-kw3d-root]").forEach((el) => el.remove());
    window.__kwCamOverride = null;
    fx?.showToast("🗺️ Switched to 2D Classic — click 🎮 3D anytime");
  }

  const onNyClick = (e) => { e.stopPropagation(); openExtra("new-years-2027"); };
  nyBtn?.addEventListener("click", onNyClick);
  const on3dClick = (e) => { e.stopPropagation(); enter3D(false); };
  btn3d.addEventListener("click", on3dClick);

  toggleBtn.addEventListener("click", onToggleClick);
  tourBtn.addEventListener("click", onTourClick);
  wxBtn.addEventListener("click", onWxClick);
  vibeBtn.addEventListener("click", onVibeClick);
  snapBtn.addEventListener("click", onSnapClick);
  zenBtn.addEventListener("click", onZenClick);
  document.addEventListener("click", onDocClick);
  window.addEventListener("keydown", onKeyDown);

  if (autoStartTour && wd) {
    // Default to full Adopt Me!-style 3D Kitsune World with cinematic 3D Grand Tour!
    window.__kwCamOverride = null;
    enter3D(true);
  } else {
    window.__kwCamOverride = null;
  }

  return () => {
    disposed = true;
    exit3D();
    disposeAllExtras();
    tour?.dispose();
    fx?.dispose();
    window.__kwCamOverride = null;
    nyBtn?.removeEventListener("click", onNyClick);
    btn3d.removeEventListener("click", on3dClick);
    toggleBtn.removeEventListener("click", onToggleClick);
    tourBtn.removeEventListener("click", onTourClick);
    wxBtn.removeEventListener("click", onWxClick);
    vibeBtn.removeEventListener("click", onVibeClick);
    snapBtn.removeEventListener("click", onSnapClick);
    zenBtn.removeEventListener("click", onZenClick);
    document.removeEventListener("click", onDocClick);
    window.removeEventListener("keydown", onKeyDown);
    hub.remove();
    document.getElementById(POLISH_STYLE_ID)?.remove();
    try { disposeBundle?.(); } catch {}
  };
}
