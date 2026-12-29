// Grand Nexus — Huge World & NPC Expansion for Kitsune World
// Adds 12 brand-new Guild NPCs across 3 factions (Astral Cartographers,
// Clockwork Couriers, Moonlit Brewers), 6 live playable World Events with
// canvas particle bursts, a dynamic Quest Board with Mon/XP/rank rewards,
// roaming clickable NPC chips over the viewport, and a persistent Codex.
//
// Mounts cleanly alongside existing world expansions without modifying
// the prebuilt world.bundle.js.

import { esc, toast, uid } from "../util.js";
import { kvGet, kvSet } from "../store.js";

const KV_KEY = "world_grand_nexus_v1";
const STYLE_ID = "kw-nexus-style";

export const FACTIONS = [
  { id: "astral", name: "Astral Cartographers", icon: "🌌", color: "#818cf8", desc: "Star-mappers charting floating islands & sky lanterns." },
  { id: "clockwork", name: "Clockwork Couriers", icon: "⚙️", color: "#f59e0b", desc: "Spring-loaded messengers racing between districts." },
  { id: "brewers", name: "Moonlit Brewers", icon: "🍵", color: "#34d399", desc: "Tea alchemists steeping glow-petal infusions at dusk." },
];

export const NEXUS_NPCS = [
  // Astral Cartographers
  {
    id: "lyra-vane",
    name: "Lyra Vane",
    epithet: "Chief Star-Mapper",
    faction: "astral",
    avatar: "🔭",
    spot: "Sky Observatory",
    color: "#818cf8",
    keepsake: "Brass Astrolabe Shard",
    lines: [
      "\"The eastern constellation shifted two degrees east tonight — right above the Torii gate!\"",
      "\"Take a breath and look past the clouds. Every floating island was once a rumor someone believed.\"",
      "\"Bring me one sky-lantern wish and I'll pin it on the guild star chart.\"",
    ],
    giftPref: "Starlight Ink",
  },
  {
    id: "orion-kase",
    name: "Orion Kase",
    epithet: "Comet Spotter",
    faction: "astral",
    avatar: "☄️",
    spot: "Celestial Cape",
    color: "#6366f1",
    keepsake: "Vial of Comet Dust",
    lines: [
      "\"Three shooting stars before midnight means the market stalls will double their charm luck.\"",
      "\"My boots are still smudged with silver soot from the last meteor shower.\"",
      "\"Wait for the quiet second right before a streak hits the horizon — that's when you wish.\"",
    ],
    giftPref: "Silver Spark",
  },
  {
    id: "vesper-lin",
    name: "Vesper Lin",
    epithet: "Aurora Weaver",
    faction: "astral",
    avatar: "🌠",
    spot: "North Ridge",
    color: "#a78bfa",
    keepsake: "Folded Aurora Ribbon",
    lines: [
      "\"The sky ribbons hum softly if you listen beneath the shrine pine.\"",
      "\"Blue-violet tonight. Good weather for floating skyships and second chances.\"",
      "\"I knotted a spare ribbon on your fox's collar in spirit.\"",
    ],
    giftPref: "Prism Thread",
  },
  {
    id: "solis-dray",
    name: "Solis Dray",
    epithet: "Compass Archivist",
    faction: "astral",
    avatar: "🧭",
    spot: "Hollow Pine Plaza",
    color: "#38bdf8",
    keepsake: "True-North Needle",
    lines: [
      "\"North isn't always up — sometimes it points straight toward the warmest teapot.\"",
      "\"I've catalogued 197 regions and still leave page 198 blank for tomorrow.\"",
      "\"Try clicking the 3D Observatory Spire sometime. The orrery hums!\"",
    ],
    giftPref: "Pressed Map Leaf",
  },

  // Clockwork Couriers
  {
    id: "cogsworth-mira",
    name: "Mira Cogsworth",
    epithet: "Brass Dispatch Lead",
    faction: "clockwork",
    avatar: "⚙️",
    spot: "Brask Harbor",
    color: "#f59e0b",
    keepsake: "Golden Escapement Gear",
    lines: [
      "\"Post leaves at the top of the chime — rain, sakura, or runaway sky dragon!\"",
      "\"Hear that click? Smooth springs mean a happy town.\"",
      "\"Got a parcel bound for the Sovereign Crown? I'll stamp it Express.\"",
    ],
    giftPref: "Amber Oil Drop",
  },
  {
    id: "tinker-bram",
    name: "Bram Nickel",
    epithet: "Jump-Pad Mechanic",
    faction: "clockwork",
    avatar: "🔧",
    spot: "Town Square",
    color: "#fbbf24",
    keepsake: "Coiled Boost Spring",
    lines: [
      "\"Calibrated the 3D jump pads ten percent bouncier this morning. Don't blame me if you brush a cloud!\"",
      "\"Every rattle tells a story. Usually 'tighten that bolt before Tuesday.'\"",
      "\"Want a spare spring? Keep it dry and away from curious shibas.\"",
    ],
    giftPref: "Copper Rivet",
  },
  {
    id: "pip-pendulum",
    name: "Pip Pendulum",
    epithet: "Skyship Bell-Ringer",
    faction: "clockwork",
    avatar: "🔔",
    spot: "High Post Loft",
    color: "#fb923c",
    keepsake: "Mini Brass Clapper",
    lines: [
      "\"One ring for a storm, two for tea time, three for a festival parade!\"",
      "\"I beat the dawn clock by four whole seconds today. Personal record.\"",
      "\"When the skyship regatta begins, everybody rings together.\"",
    ],
    giftPref: "Honey Lozenge",
  },
  {
    id: "juno-ratchet",
    name: "Juno Ratchet",
    epithet: "Lantern-Lift Operator",
    faction: "clockwork",
    avatar: "🛠️",
    spot: "Night Market Gate",
    color: "#eab308",
    keepsake: "Stamped Brass Token",
    lines: [
      "\"Step clear of the counterweights! Lantern freight moves fast at dusk.\"",
      "\"My favorite shift is right after sunset when all the paper lanterns catch.\"",
      "\"Hold this token — good for one free sky-lift ride.\"",
    ],
    giftPref: "Warm Pretzel",
  },

  // Moonlit Brewers
  {
    id: "hana-matcha",
    name: "Hana Sorrel",
    epithet: "Master Tea Alchemist",
    faction: "brewers",
    avatar: "🍵",
    spot: "The Tea Shop",
    color: "#34d399",
    keepsake: "Dewdrop Porcelain Cup",
    lines: [
      "\"Steeped with bay mist, crushed sakura, and just a whisper of starlight.\"",
      "\"Cold feet? Hot ginger-matcha fixes half of life's plots.\"",
      "\"Come back when the moon clears the roof — I'll pour the glowing blend.\"",
    ],
    giftPref: "Sakura Petal",
  },
  {
    id: "kuro-steep",
    name: "Kuro Alder",
    epithet: "Night-Roast Herbalist",
    faction: "brewers",
    avatar: "🌿",
    spot: "Moon Meadow",
    color: "#10b981",
    keepsake: "Silver Tea Strainer",
    lines: [
      "\"These leaves only unfurl when the wind blows off the coral causeway.\"",
      "\"A brewer's patience is just slow magic with a kettle.\"",
      "\"Smell that? Roasted barley, cedar rain, and quiet evening air.\"",
    ],
    giftPref: "Dried Mint Sprig",
  },
  {
    id: "mei-nectar",
    name: "Mei Lanternleaf",
    epithet: "Honey-Spark Sommelier",
    faction: "brewers",
    avatar: "🍯",
    spot: "Lantern Shrine",
    color: "#2dd4bf",
    keepsake: "Glowing Honey Spoon",
    lines: [
      "\"Firefly honey tastes like cinnamon if you sip it under a lantern.\"",
      "\"Every pet in Hollow Pine tries to lick the spoon when I stir.\"",
      "\"Here's a drop for the road — keeps your energy topped up.\"",
    ],
    giftPref: "Clover Blossom",
  },
  {
    id: "soren-mist",
    name: "Soren Dewvale",
    epithet: "Cloud-Steam Barista",
    faction: "brewers",
    avatar: "☁️",
    spot: "Emerald Gate",
    color: "#4ade80",
    keepsake: "Frosted Steam Vial",
    lines: [
      "\"Yes, I literally skim morning fog from the eastern ridge for our lattes.\"",
      "\"Foam shaped like a nine-tailed fox takes steady wrists and calm music.\"",
      "\"Stay a moment. The town rushes enough without us joining in.\"",
    ],
    giftPref: "Cinnamon Stick",
  },
];

export const WORLD_EVENTS = [
  { id: "starfall", title: "Starfall Lantern Parade", icon: "🌠", faction: "astral", duration: "Instant Burst", rewardMon: 45, rewardXp: 40, colors: ["#a5b4fc", "#f0abfc", "#fde68a", "#ffffff"], desc: "Release a sweeping cascade of starlight & paper lanterns across Hollow Pine." },
  { id: "regatta", title: "Skyship Regatta", icon: "🎈", faction: "clockwork", duration: "Instant Burst", rewardMon: 50, rewardXp: 45, colors: ["#fbbf24", "#fb923c", "#f87171", "#fff3bf"], desc: "Sound the brass bells as miniature clockwork balloons race overhead." },
  { id: "tea-night", title: "Midnight Tea Tasting", icon: "🍵", faction: "brewers", duration: "Instant Burst", rewardMon: 40, rewardXp: 35, colors: ["#6ee7b7", "#34d399", "#a7f3d0", "#fef3c7"], desc: "Floating steam sparkles & emerald blossom petals drift through the plaza." },
  { id: "clock-reset", title: "Golem Clock-Reset", icon: "⚙️", faction: "clockwork", duration: "Instant Burst", rewardMon: 55, rewardXp: 50, colors: ["#fcd34d", "#f59e0b", "#60a5fa", "#ffffff"], desc: "Golden chime rings sync every district tower at once." },
  { id: "aurora-drift", title: "Aurora Ribbon Drift", icon: "🌌", faction: "astral", duration: "Instant Burst", rewardMon: 60, rewardXp: 55, colors: ["#818cf8", "#34d399", "#f472b6", "#38bdf8"], desc: "Luminous sky ribbons unfurl above the shrine and sea." },
  { id: "pet-showcase", title: "Grand Pet Showcase", icon: "🐾", faction: "brewers", duration: "Instant Burst", rewardMon: 65, rewardXp: 60, colors: ["#f9a8d4", "#fde68a", "#93c5fd", "#c4b5fd"], desc: "Hearts, confetti, and cheering bubbles celebrate every companion in town." },
];

const RANKS = [
  [0, "Wayfarer"],
  [80, "Guild Friend"],
  [200, "Star Courier"],
  [380, "Festival Herald"],
  [650, "Grand Cartographer"],
  [1000, "Nexus Legend"],
];

function getRank(xp) {
  let cur = RANKS[0][1];
  let nextAt = RANKS[1][0];
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i][0]) {
      cur = RANKS[i][1];
      nextAt = RANKS[i + 1]?.[0] ?? RANKS[i][0];
    }
  }
  return { name: cur, nextAt, max: xp >= RANKS[RANKS.length - 1][0] };
}

function makeBounties() {
  return [
    { id: "b_talk", title: "Meet 3 Guild NPCs", desc: "Greet or gift any roaming guild visitor", target: 3, rewardMon: 50, rewardXp: 45, icon: "💬", progress: 0, claimed: false },
    { id: "b_event", title: "Launch 2 World Events", desc: "Trigger any festival or sky event", target: 2, rewardMon: 65, rewardXp: 55, icon: "🎉", progress: 0, claimed: false },
    { id: "b_gift", title: "Share a Guild Gift", desc: "Send a favorite keepsake gift to any NPC", target: 2, rewardMon: 60, rewardXp: 50, icon: "🎁", progress: 0, claimed: false },
    { id: "b_factions", title: "Unite the 3 Factions", desc: "Interact with Astral, Clockwork & Brewer members", target: 3, rewardMon: 90, rewardXp: 80, icon: "✨", progress: 0, claimed: false },
  ];
}

function defaultState() {
  return {
    mon: 120,
    xp: 0,
    bonds: {}, // npcId -> number (0..100)
    keepsakes: [],
    eventsRun: {}, // eventId -> count
    factionsVisited: [],
    bounties: makeBounties(),
    lastNpcId: NEXUS_NPCS[0].id,
    activeTab: "npcs",
    factionFilter: "all",
    activeEvent: null,
  };
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const s = document.createElement("style");
  s.id = STYLE_ID;
  s.textContent = `
    .kw-nexus-backdrop {
      position: fixed; inset: 0; z-index: 960;
      background: rgba(8, 10, 24, 0.56);
      backdrop-filter: blur(8px);
      display: flex; align-items: center; justify-content: center;
      padding: 18px;
      animation: kwNxFade .2s ease;
    }
    @keyframes kwNxFade { from { opacity: 0; } to { opacity: 1; } }
    .kw-nexus-drawer {
      width: min(880px, 96vw);
      max-height: min(84vh, 760px);
      display: flex; flex-direction: column;
      border-radius: 22px;
      background: linear-gradient(155deg, rgba(20, 24, 48, 0.96), rgba(14, 18, 36, 0.98));
      border: 1px solid rgba(165, 180, 252, 0.28);
      box-shadow: 0 28px 80px rgba(0,0,0,0.58), inset 0 1px 0 rgba(255,255,255,0.12);
      color: #f8fafc;
      overflow: hidden;
      font-family: Inter, system-ui, sans-serif;
    }
    .kw-nx-head {
      padding: 16px 20px;
      display: flex; align-items: center; gap: 14px; flex-wrap: wrap;
      background: linear-gradient(90deg, rgba(99,102,241,0.22), rgba(52,211,153,0.14), rgba(245,158,11,0.14));
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .kw-nx-title { flex: 1; min-width: 180px; }
    .kw-nx-title h2 { margin: 0; font-size: 1.18rem; font-weight: 800; letter-spacing: -0.01em; display: flex; align-items: center; gap: 8px; }
    .kw-nx-title p { margin: 2px 0 0; font-size: 0.78rem; color: #cbd5e1; }
    .kw-nx-stats { display: flex; gap: 8px; flex-wrap: wrap; }
    .kw-nx-pill {
      padding: 5px 10px; border-radius: 999px; font-size: 0.74rem; font-weight: 700;
      background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14);
      display: inline-flex; align-items: center; gap: 5px;
    }
    .kw-nx-close {
      width: 34px; height: 34px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.18);
      background: rgba(255,255,255,0.08); color: #fff; font-size: 1rem; cursor: pointer;
    }
    .kw-nx-close:hover { background: rgba(255,255,255,0.18); }
    .kw-nx-tabs {
      display: flex; gap: 6px; padding: 10px 18px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
      background: rgba(0,0,0,0.2);
      overflow-x: auto;
    }
    .kw-nx-tab {
      padding: 7px 14px; border-radius: 999px; border: 1px solid transparent;
      background: transparent; color: #cbd5e1; font-size: 0.8rem; font-weight: 700;
      cursor: pointer; white-space: nowrap; transition: all .15s;
    }
    .kw-nx-tab:hover { color: #fff; background: rgba(255,255,255,0.07); }
    .kw-nx-tab.active {
      color: #fff; background: rgba(99,102,241,0.32);
      border-color: rgba(165,180,252,0.45);
    }
    .kw-nx-body { padding: 16px 20px 22px; overflow-y: auto; flex: 1; }
    .kw-nx-filters { display: flex; gap: 6px; margin-bottom: 14px; flex-wrap: wrap; }
    .kw-nx-fbtn {
      padding: 5px 12px; border-radius: 999px; font-size: 0.74rem; font-weight: 700;
      background: rgba(255,255,255,0.06); color: #cbd5e1;
      border: 1px solid rgba(255,255,255,0.12); cursor: pointer;
    }
    .kw-nx-fbtn.active { background: rgba(255,255,255,0.18); color: #fff; border-color: rgba(255,255,255,0.35); }
    .kw-nx-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 12px;
    }
    .kw-nx-card {
      padding: 14px; border-radius: 16px;
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.11);
      display: flex; flex-direction: column; gap: 8px;
      transition: transform .15s, border-color .15s;
    }
    .kw-nx-card:hover { transform: translateY(-2px); border-color: rgba(165,180,252,0.4); }
    .kw-nx-chead { display: flex; align-items: center; gap: 10px; }
    .kw-nx-ava {
      width: 42px; height: 42px; border-radius: 13px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1.4rem; background: rgba(255,255,255,0.09); flex-shrink: 0;
    }
    .kw-nx-cname { font-weight: 800; font-size: 0.92rem; line-height: 1.2; }
    .kw-nx-csub { font-size: 0.72rem; color: #94a3b8; }
    .kw-nx-line { font-size: 0.79rem; line-height: 1.42; color: #e2e8f0; min-height: 44px; font-style: italic; }
    .kw-nx-bar { height: 6px; border-radius: 99px; background: rgba(255,255,255,0.1); overflow: hidden; }
    .kw-nx-bar > i { display: block; height: 100%; border-radius: 99px; transition: width .25s ease; }
    .kw-nx-meta { display: flex; justify-content: space-between; font-size: 0.7rem; color: #94a3b8; }
    .kw-nx-actions { display: flex; gap: 6px; margin-top: 2px; }
    .kw-nx-btn {
      flex: 1; padding: 7px 10px; border-radius: 10px; font-size: 0.74rem; font-weight: 700;
      border: 1px solid rgba(255,255,255,0.16);
      background: rgba(255,255,255,0.09); color: #fff; cursor: pointer;
    }
    .kw-nx-btn:hover { background: rgba(255,255,255,0.18); }
    .kw-nx-btn.primary {
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      border-color: rgba(196,181,253,0.4);
    }
    .kw-nx-btn.emerald {
      background: linear-gradient(135deg, #10b981, #059669);
      border-color: rgba(110,231,183,0.4);
    }
    .kw-nx-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .kw-nx-fx-layer {
      position: fixed; inset: 0; pointer-events: none; z-index: 970; overflow: hidden;
    }
    .kw-nx-spark {
      position: absolute; font-size: 1.25rem;
      animation: kwNxBurst 1.65s cubic-bezier(.16,.84,.44,1) forwards;
      will-change: transform, opacity;
    }
    @keyframes kwNxBurst {
      0% { transform: translate(0, 0) scale(0.5) rotate(0deg); opacity: 1; }
      100% { transform: translate(var(--dx), var(--dy)) scale(1.2) rotate(var(--rot)); opacity: 0; }
    }
    .kw-nx-roam {
      position: absolute; bottom: 72px; left: 16px; z-index: 22;
      display: flex; align-items: center; gap: 8px;
      padding: 6px 12px 6px 8px; border-radius: 999px;
      background: rgba(16, 20, 42, 0.78); backdrop-filter: blur(8px);
      border: 1px solid rgba(165,180,252,0.38);
      color: #fff; font-size: 0.76rem; font-weight: 700;
      cursor: pointer; box-shadow: 0 8px 24px rgba(0,0,0,0.32);
      transition: transform .15s, background .15s;
    }
    .kw-nx-roam:hover { transform: translateY(-2px); background: rgba(30, 38, 78, 0.9); }
    .kw-nx-roam-ava {
      width: 26px; height: 26px; border-radius: 50%;
      display: inline-flex; align-items: center; justify-content: center;
      background: rgba(99,102,241,0.35); font-size: 0.95rem;
    }
    .kw-nexus-dock { display: none; }
    .kw-nx-banner {
      padding: 12px 14px; border-radius: 14px; margin-bottom: 14px;
      background: linear-gradient(90deg, rgba(99,102,241,0.22), rgba(244,114,182,0.16));
      border: 1px solid rgba(196,181,253,0.3);
      display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
      font-size: 0.8rem;
    }
    .kw-nx-codex-item {
      padding: 10px 12px; border-radius: 12px;
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.1);
      display: flex; align-items: center; gap: 10px;
    }
    .kw-nx-codex-item.locked { opacity: 0.45; }
  `;
  document.head.appendChild(s);
}

function spawnEventBurst(colors, icon) {
  const layer = document.createElement("div");
  layer.className = "kw-nx-fx-layer";
  document.body.appendChild(layer);
  const cx = window.innerWidth * 0.5;
  const cy = window.innerHeight * 0.42;
  const glyphs = [icon, "✨", "🌟", "💫", "🎊"];
  for (let i = 0; i < 36; i++) {
    const el = document.createElement("span");
    el.className = "kw-nx-spark";
    const angle = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.28;
    const dist = 90 + Math.random() * 280;
    el.style.left = `${cx}px`;
    el.style.top = `${cy}px`;
    el.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    el.style.setProperty("--dy", `${Math.sin(angle) * dist - 60}px`);
    el.style.setProperty("--rot", `${(Math.random() - 0.5) * 260}deg`);
    el.style.color = colors[i % colors.length];
    el.style.textShadow = `0 0 12px ${colors[i % colors.length]}`;
    el.textContent = glyphs[i % glyphs.length];
    el.style.animationDelay = `${Math.random() * 0.22}s`;
    layer.appendChild(el);
  }
  setTimeout(() => layer.remove(), 2200);
}

export function mountGrandNexus(rootEl) {
  injectStyles();
  const state = defaultState();
  let dirty = false;
  if (!Array.isArray(state.bounties) || !state.bounties.length) state.bounties = makeBounties();
  const persist = () => { dirty = true; kvSet(KV_KEY, state); };
  kvGet(KV_KEY, null).then((saved) => {
    if (dirty || !saved || typeof saved !== "object") return;
    Object.assign(state, saved);
    if (!Array.isArray(state.bounties) || !state.bounties.length) state.bounties = makeBounties();
  }).catch(() => {});

  const bumpBounty = (id, delta = 1) => {
    const b = state.bounties.find((x) => x.id === id);
    if (!b || b.claimed) return;
    b.progress = Math.min(b.target, b.progress + delta);
  };

  let roamIdx = Math.floor(Math.random() * NEXUS_NPCS.length);
  let backdrop = null;
  let disposed = false;

  // Hidden dock button so world.js EXPANSIONS hub can open us consistently
  const dockBtn = document.createElement("button");
  dockBtn.type = "button";
  dockBtn.className = "kw-nexus-dock";
  dockBtn.setAttribute("aria-label", "Open Grand Nexus");
  dockBtn.addEventListener("click", () => openDrawer());
  (rootEl || document.body).appendChild(dockBtn);

  // Subtle roaming guild NPC chip inside the viewport
  const roamChip = document.createElement("button");
  roamChip.type = "button";
  roamChip.className = "kw-nx-roam";
  const updateRoamChip = () => {
    const npc = NEXUS_NPCS[roamIdx];
    const fac = FACTIONS.find((f) => f.id === npc.faction);
    roamChip.innerHTML = `<span class="kw-nx-roam-ava" style="border:1px solid ${esc(npc.color)}">${npc.avatar}</span><span>${esc(npc.name)} · <span style="opacity:.75">${esc(fac?.icon || "")} ${esc(npc.spot)}</span></span>`;
  };
  updateRoamChip();
  roamChip.addEventListener("click", (e) => {
    e.stopPropagation();
    state.lastNpcId = NEXUS_NPCS[roamIdx].id;
    state.activeTab = "npcs";
    openDrawer();
  });
  (rootEl || document.body).appendChild(roamChip);

  const roamTimer = setInterval(() => {
    if (disposed) return;
    roamIdx = (roamIdx + 1) % NEXUS_NPCS.length;
    updateRoamChip();
  }, 11000);

  function talkToNpc(npc) {
    const prevBond = state.bonds[npc.id] || 0;
    const nextBond = Math.min(100, prevBond + 12);
    state.bonds[npc.id] = nextBond;
    state.xp += 12;
    state.mon += 8;
    if (!state.factionsVisited.includes(npc.faction)) {
      state.factionsVisited.push(npc.faction);
      bumpBounty("b_factions", 1);
    }
    bumpBounty("b_talk", 1);
    if (nextBond >= 30 && !state.keepsakes.includes(npc.keepsake)) {
      state.keepsakes.push(npc.keepsake);
      toast(`✨ Keepsake unlocked: ${npc.keepsake}!`);
    } else {
      toast(`${npc.avatar} ${npc.name}: Bond +12 (+8 🪙)`);
    }
    persist();
    renderDrawerBody();
  }

  function giftNpc(npc) {
    const cost = 20;
    if (state.mon < cost) {
      toast(`Need ${cost} 🪙 to gift ${npc.giftPref}.`);
      return;
    }
    state.mon -= cost;
    const prevBond = state.bonds[npc.id] || 0;
    const nextBond = Math.min(100, prevBond + 25);
    state.bonds[npc.id] = nextBond;
    state.xp += 28;
    if (!state.factionsVisited.includes(npc.faction)) {
      state.factionsVisited.push(npc.faction);
      bumpBounty("b_factions", 1);
    }
    bumpBounty("b_gift", 1);
    spawnEventBurst([npc.color, "#fde68a", "#ffffff"], "🎁");
    if (nextBond >= 30 && !state.keepsakes.includes(npc.keepsake)) {
      state.keepsakes.push(npc.keepsake);
      toast(`🎁 ${npc.name} loved ${npc.giftPref}! Keepsake unlocked: ${npc.keepsake}`);
    } else {
      toast(`🎁 ${npc.name} loved ${npc.giftPref}! Bond +25 (+28 XP)`);
    }
    persist();
    renderDrawerBody();
  }

  function launchEvent(ev) {
    state.eventsRun[ev.id] = (state.eventsRun[ev.id] || 0) + 1;
    state.mon += ev.rewardMon;
    state.xp += ev.rewardXp;
    state.activeEvent = { id: ev.id, at: Date.now() };
    bumpBounty("b_event", 1);
    spawnEventBurst(ev.colors, ev.icon);
    toast(`${ev.icon} ${ev.title}! +${ev.rewardMon} 🪙 · +${ev.rewardXp} XP`);
    persist();
    renderDrawerBody();
  }

  function claimBounty(b) {
    if (b.claimed || b.progress < b.target) return;
    b.claimed = true;
    state.mon += b.rewardMon;
    state.xp += b.rewardXp;
    spawnEventBurst(["#fde68a", "#34d399", "#818cf8"], "🏆");
    toast(`🏆 Bounty claimed: +${b.rewardMon} 🪙 · +${b.rewardXp} XP!`);
    persist();
    renderDrawerBody();
  }

  function refreshBounties() {
    state.bounties = makeBounties().map((b) => ({ ...b, id: b.id }));
    state.factionsVisited = [];
    toast("📜 Fresh Guild Bounties posted!");
    persist();
    renderDrawerBody();
  }

  function renderDrawerBody() {
    if (!backdrop) return;
    const rank = getRank(state.xp);
    const statsEl = backdrop.querySelector(".kw-nx-stats");
    if (statsEl) {
      statsEl.innerHTML = `
        <span class="kw-nx-pill">🪙 ${state.mon}</span>
        <span class="kw-nx-pill">⭐ ${state.xp} XP</span>
        <span class="kw-nx-pill">👑 ${esc(rank.name)}</span>
      `;
    }
    backdrop.querySelectorAll(".kw-nx-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === state.activeTab);
    });
    const body = backdrop.querySelector(".kw-nx-body");
    if (!body) return;

    if (state.activeTab === "npcs") {
      const list = state.factionFilter === "all"
        ? NEXUS_NPCS
        : NEXUS_NPCS.filter((n) => n.faction === state.factionFilter);
      body.innerHTML = `
        <div class="kw-nx-filters">
          <button type="button" class="kw-nx-fbtn ${state.factionFilter === "all" ? "active" : ""}" data-fac="all">All (${NEXUS_NPCS.length})</button>
          ${FACTIONS.map((f) => `<button type="button" class="kw-nx-fbtn ${state.factionFilter === f.id ? "active" : ""}" data-fac="${f.id}">${f.icon} ${esc(f.name)}</button>`).join("")}
        </div>
        <div class="kw-nx-grid">
          ${list.map((npc) => {
            const bond = state.bonds[npc.id] || 0;
            const lv = Math.min(5, 1 + Math.floor(bond / 25));
            const line = npc.lines[Math.floor((bond / 12) % npc.lines.length)];
            return `
              <div class="kw-nx-card">
                <div class="kw-nx-chead">
                  <div class="kw-nx-ava" style="border:1px solid ${esc(npc.color)}">${npc.avatar}</div>
                  <div>
                    <div class="kw-nx-cname">${esc(npc.name)}</div>
                    <div class="kw-nx-csub">${esc(npc.epithet)} · ${esc(npc.spot)}</div>
                  </div>
                </div>
                <div class="kw-nx-line">${esc(line)}</div>
                <div class="kw-nx-bar"><i style="width:${bond}%;background:${esc(npc.color)}"></i></div>
                <div class="kw-nx-meta"><span>Bond Lv.${lv}</span><span>${bond}/100</span></div>
                <div class="kw-nx-actions">
                  <button type="button" class="kw-nx-btn primary" data-talk="${npc.id}">💬 Chat (+8 🪙)</button>
                  <button type="button" class="kw-nx-btn" data-gift="${npc.id}">🎁 Gift (20 🪙)</button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
      body.querySelectorAll("[data-fac]").forEach((el) => {
        el.addEventListener("click", () => { state.factionFilter = el.dataset.fac; persist(); renderDrawerBody(); });
      });
      body.querySelectorAll("[data-talk]").forEach((el) => {
        el.addEventListener("click", () => {
          const npc = NEXUS_NPCS.find((n) => n.id === el.dataset.talk);
          if (npc) talkToNpc(npc);
        });
      });
      body.querySelectorAll("[data-gift]").forEach((el) => {
        el.addEventListener("click", () => {
          const npc = NEXUS_NPCS.find((n) => n.id === el.dataset.gift);
          if (npc) giftNpc(npc);
        });
      });
      return;
    }

    if (state.activeTab === "events") {
      const totalEvents = Object.values(state.eventsRun).reduce((a, b) => a + b, 0);
      body.innerHTML = `
        <div class="kw-nx-banner">
          <span><strong>Festival Director</strong> · Trigger instant live sky & plaza celebrations across Kitsune World!</span>
          <span class="kw-nx-pill">🎉 ${totalEvents} hosted</span>
        </div>
        <div class="kw-nx-grid">
          ${WORLD_EVENTS.map((ev) => {
            const count = state.eventsRun[ev.id] || 0;
            return `
              <div class="kw-nx-card">
                <div class="kw-nx-chead">
                  <div class="kw-nx-ava" style="border:1px solid ${esc(ev.colors[0])}">${ev.icon}</div>
                  <div>
                    <div class="kw-nx-cname">${esc(ev.title)}</div>
                    <div class="kw-nx-csub">Hosted ${count}× · +${ev.rewardMon} 🪙 · +${ev.rewardXp} XP</div>
                  </div>
                </div>
                <div class="kw-nx-line" style="font-style:normal;color:#cbd5e1">${esc(ev.desc)}</div>
                <div class="kw-nx-actions">
                  <button type="button" class="kw-nx-btn primary" data-ev="${ev.id}">🚀 Launch Event</button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
      body.querySelectorAll("[data-ev]").forEach((el) => {
        el.addEventListener("click", () => {
          const ev = WORLD_EVENTS.find((x) => x.id === el.dataset.ev);
          if (ev) launchEvent(ev);
        });
      });
      return;
    }

    if (state.activeTab === "bounties") {
      const allClaimed = state.bounties.every((b) => b.claimed);
      body.innerHTML = `
        <div class="kw-nx-banner">
          <span><strong>Guild Quest Board</strong> · Complete daily tasks to rank up toward <em>Nexus Legend</em>.</span>
          <button type="button" class="kw-nx-btn" style="flex:0 0 auto" id="kw-nx-refresh">↻ Refresh Board</button>
        </div>
        <div class="kw-nx-grid">
          ${state.bounties.map((b) => {
            const pct = Math.min(100, Math.round((b.progress / b.target) * 100));
            const ready = !b.claimed && b.progress >= b.target;
            return `
              <div class="kw-nx-card">
                <div class="kw-nx-chead">
                  <div class="kw-nx-ava">${b.icon}</div>
                  <div>
                    <div class="kw-nx-cname">${esc(b.title)}</div>
                    <div class="kw-nx-csub">${b.progress}/${b.target} · +${b.rewardMon} 🪙 · +${b.rewardXp} XP</div>
                  </div>
                </div>
                <div class="kw-nx-line" style="font-style:normal;color:#cbd5e1">${esc(b.desc)}</div>
                <div class="kw-nx-bar"><i style="width:${pct}%;background:${b.claimed ? "#475569" : ready ? "#34d399" : "#818cf8"}"></i></div>
                <div class="kw-nx-actions">
                  <button type="button" class="kw-nx-btn ${ready ? "emerald" : ""}" data-claim="${b.id}" ${ready ? "" : "disabled"}>
                    ${b.claimed ? "✓ Claimed" : ready ? "Claim Reward" : "In Progress"}
                  </button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
        ${allClaimed ? `<p style="text-align:center;color:#94a3b8;font-size:.82rem;margin-top:16px">All bounties complete! Click Refresh Board for a fresh set.</p>` : ""}
      `;
      body.querySelector("#kw-nx-refresh")?.addEventListener("click", refreshBounties);
      body.querySelectorAll("[data-claim]").forEach((el) => {
        el.addEventListener("click", () => {
          const b = state.bounties.find((x) => x.id === el.dataset.claim);
          if (b) claimBounty(b);
        });
      });
      return;
    }

    // Codex tab
    const bondedCount = NEXUS_NPCS.filter((n) => (state.bonds[n.id] || 0) >= 30).length;
    body.innerHTML = `
      <div class="kw-nx-banner">
        <span><strong>Nexus Codex</strong> · ${state.keepsakes.length}/${NEXUS_NPCS.length} keepsakes collected · ${bondedCount} trusted allies</span>
        <span class="kw-nx-pill">Rank: ${esc(rank.name)}${rank.max ? " (MAX)" : ` · next ${rank.nextAt} XP`}</span>
      </div>
      <div class="kw-nx-grid">
        ${NEXUS_NPCS.map((n) => {
          const has = state.keepsakes.includes(n.keepsake);
          const bond = state.bonds[n.id] || 0;
          return `
            <div class="kw-nx-codex-item ${has ? "" : "locked"}">
              <span style="font-size:1.35rem">${has ? n.avatar : "🔒"}</span>
              <div>
                <div style="font-size:.82rem;font-weight:700">${esc(has ? n.keepsake : "Unknown Keepsake")}</div>
                <div style="font-size:.7rem;color:#94a3b8">${esc(n.name)} · Bond ${bond}/100 ${has ? "✓" : "(reach 30)"}</div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function openDrawer() {
    if (backdrop) return;
    backdrop = document.createElement("div");
    backdrop.className = "kw-nexus-backdrop";
    backdrop.innerHTML = `
      <div class="kw-nexus-drawer" role="dialog" aria-modal="true" aria-label="Grand Nexus">
        <div class="kw-nx-head">
          <div class="kw-nx-title">
            <h2>🌌 Grand Nexus</h2>
            <p>12 Guild NPCs · 6 Live World Events · Quest Board &amp; Keepsake Codex</p>
          </div>
          <div class="kw-nx-stats"></div>
          <button type="button" class="kw-nx-close" aria-label="Close Grand Nexus">✕</button>
        </div>
        <div class="kw-nx-tabs">
          <button type="button" class="kw-nx-tab" data-tab="npcs">👥 Guild NPCs (12)</button>
          <button type="button" class="kw-nx-tab" data-tab="events">🎉 World Events (6)</button>
          <button type="button" class="kw-nx-tab" data-tab="bounties">📜 Quest Board</button>
          <button type="button" class="kw-nx-tab" data-tab="codex">🏆 Codex &amp; Keepsakes</button>
        </div>
        <div class="kw-nx-body"></div>
      </div>
    `;
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeDrawer();
    });
    backdrop.querySelector(".kw-nx-close")?.addEventListener("click", closeDrawer);
    backdrop.querySelectorAll(".kw-nx-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeTab = btn.dataset.tab;
        persist();
        renderDrawerBody();
      });
    });
    document.body.appendChild(backdrop);
    renderDrawerBody();
  }

  function closeDrawer() {
    if (!backdrop) return;
    backdrop.remove();
    backdrop = null;
  }

  const onKey = (e) => {
    if (e.key === "Escape" && backdrop) closeDrawer();
  };
  window.addEventListener("keydown", onKey);

  return () => {
    disposed = true;
    clearInterval(roamTimer);
    window.removeEventListener("keydown", onKey);
    closeDrawer();
    roamChip.remove();
    dockBtn.remove();
  };
}
