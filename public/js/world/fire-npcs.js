// Fire-Powered NPCs for Kitsune World
// Adds roaming pyromancers, hearth-keepers, foxfire smiths, and ember couriers
// with live flame burst particle effects, interactive power demos, bond levels,
// multi-step flame trials, mon rewards, and keepsakes.
//
// Mounts cleanly alongside requested-features.js, world-expansion.js, and
// hypno-civilians.js without modifying the prebuilt world.bundle.js.

import { esc, toast, uid } from "../util.js";
import { kvGet, kvSet } from "../store.js";

const KV_KEY = "world_fire_npcs_v1";

export const FIRE_NPCS = [
  {
    id: "kagero",
    name: "Kagero",
    epithet: "The Foxfire Smith",
    avatar: "🔥",
    role: "Volcano Blacksmith",
    power: "Foxfire Forging",
    signatureMove: "Nine-Spark Anvil",
    element: "Gold-Orange Foxfire",
    color: "#ff6b2b",
    glow: "rgba(255, 107, 43, 0.56)",
    tint: "rgba(180, 56, 12, 0.16)",
    sparkColors: ["#fff3bf", "#ffd43b", "#ff922b", "#ff5722", "#e8590c"],
    bio: "Works the geothermal forge beside the Tiny Volcano Library. He hammers blue-gold foxfire straight into iron charms that stay warm through winter.",
    greeting: "\"Careful where you step—the cinders like to nibble boots. Want to see what real foxfire looks like off the anvil?\"",
    demoLine: "Kagero claps his gloved hands; a ring of white-gold sparks leaps upward and folds into a tiny hovering fox before bursting into warm embers.",
    completeLine: "\"Clean work. You kept your nerve near the flame.\" He drops a still-warm ingot token into your palm.",
    keepsake: "Forged Foxfire Ingot",
    trials: [
      {
        title: "Kindle the Cold Anvil",
        steps: [
          "Gather three dry pine-cones from behind the shrine path",
          "Hold the brass bellows steady while Kagero splits a foxfire spark",
          "Quench the glowing charm in the rain barrel before the hiss fades",
        ],
        rewardMon: 45,
        rewardXp: 35,
      },
      {
        title: "Nine-Spark Tempering",
        steps: [
          "Count out nine ember chips from the Tiny Volcano Library hearth",
          "Trace the protective flame sigil across the cooling stone",
          "Return the finished lantern hook to Kagero's tool rack",
        ],
        rewardMon: 55,
        rewardXp: 45,
      },
    ],
  },
  {
    id: "ashara-venn",
    name: "Ashara Venn",
    epithet: "The Ember Courier",
    avatar: "🕯️",
    role: "Shrine Signal-Runner",
    power: "Cinderstep",
    signatureMove: "Lantern Wake",
    element: "Marigold Trailfire",
    color: "#ff922b",
    glow: "rgba(255, 146, 43, 0.52)",
    tint: "rgba(176, 86, 8, 0.15)",
    sparkColors: ["#fff9db", "#ffe066", "#ff922b", "#fd7e14", "#f76707"],
    bio: "Sprints between the High Post Office and the Lantern Shrine in glowing marigold bursts. Every footstep leaves a fading ember that lights unlit wicks.",
    greeting: "\"Late again, right on schedule! Keep up if you can—my boots leave sparks when I turn corners.\"",
    demoLine: "Ashara snaps her heel on the flagstones and blurs across a shimmering arc, trailing floating marigold flames that slowly drift upward.",
    completeLine: "\"Faster than the night wind!\" She stamps a warm wax seal into your ledger and flicks a bright ember into the air.",
    keepsake: "Charred Signal Seal",
    trials: [
      {
        title: "Relay of Warm Wicks",
        steps: [
          "Catch a live cinder from Ashara's lantern inside the brass tinderbox",
          "Light the three dark post markers before the flame turns pale",
          "Bring the cooled wick-ash back to the shrine gate",
        ],
        rewardMon: 40,
        rewardXp: 30,
      },
      {
        title: "Signal on the Pass",
        steps: [
          "Climb to the windy overlook above the market road",
          "Send up two marigold flare puffs to answer the ridge watch",
          "Meet Ashara back by the Lantern Shrine steps",
        ],
        rewardMon: 50,
        rewardXp: 40,
      },
    ],
  },
  {
    id: "bram-cinderheart",
    name: "Bram Cinderheart",
    epithet: "The Hearth-Keeper",
    avatar: "♨️",
    role: "Bakery Pyromancer",
    power: "Hearthbloom",
    signatureMove: "Golden Kiln",
    element: "Gentle Hearthfire",
    color: "#e8590c",
    glow: "rgba(232, 89, 12, 0.5)",
    tint: "rgba(154, 52, 18, 0.14)",
    sparkColors: ["#fff4e6", "#ffd8a8", "#ffa94d", "#e8590c", "#c2410c"],
    bio: "Keeps the Lantern Bakery ovens glowing without a single log of firewood. His gentle ember aura chases frost out of every doorway in Hollow Pine.",
    greeting: "\"Pull up a stool and thaw your knuckles. Fire doesn't have to bite—sometimes it just wants to bake sourdough.\"",
    demoLine: "Bram breathes over his cupped palms and a soft apricot flame blooms like a peony, filling the air with the scent of toasted cinnamon.",
    completeLine: "\"That's the spirit—steady warmth beats wild sparks every day.\" He slides a brass oven token across the counter.",
    keepsake: "Warm Kiln Token",
    trials: [
      {
        title: "The First Morning Bake",
        steps: [
          "Brush glowing ash dust off the Lantern Bakery's iron peel",
          "Keep the hearthbloom flame at a steady amber glow for the rye loaves",
          "Deliver a warm roll to the chilly night-watch lantern post",
        ],
        rewardMon: 40,
        rewardXp: 30,
      },
      {
        title: "Thaw the Courtyard",
        steps: [
          "Place four ember pebbles along the shaded garden stones",
          "Hum the stove-lighting rhythm until the stones radiate warmth",
          "Check back with Bram before the steam cools",
        ],
        rewardMon: 50,
        rewardXp: 38,
      },
    ],
  },
  {
    id: "sable-ignis",
    name: "Sable Ignis",
    epithet: "The Blue-Flame Alchemist",
    avatar: "💠",
    role: "Starfire Researcher",
    power: "Cobalt Pyromancy",
    signatureMove: "Starfire Prism",
    element: "Azure Starfire",
    color: "#38bdf8",
    glow: "rgba(56, 189, 248, 0.55)",
    tint: "rgba(14, 116, 144, 0.16)",
    sparkColors: ["#e0f2fe", "#7dd3fc", "#38bdf8", "#0284c7", "#fb923c"],
    bio: "Studies cold-burning azure flames high at the Weather Office. By mixing salt, lantern oil, and moonlight, she bends fire into silent cobalt ribbons.",
    greeting: "\"Orange fire is polite. Blue fire is honest. Stand back half a step and watch the prism catch.\"",
    demoLine: "Sable tilts a glass vial and ignites a spinning spire of electric blue flame ringed with crackling amber motes.",
    completeLine: "\"Data verified, eyebrows intact. Ideal outcome.\" She hands you a corked vial radiating faint star-blue light.",
    keepsake: "Vial of Blue Cinder",
    trials: [
      {
        title: "Spectrum of the Wick",
        steps: [
          "Collect a pinch of sea-salt crystal from Saltwick Shore",
          "Drop it carefully into Sable's observatory burner",
          "Record whether the flame holds cobalt blue past the third chime",
        ],
        rewardMon: 50,
        rewardXp: 40,
      },
      {
        title: "Silent Ignition",
        steps: [
          "Align the three brass mirrors facing the night ridge",
          "Channel a spark through the Starfire Prism without making a sound",
          "Seal the glowing residue in Sable's archive tray",
        ],
        rewardMon: 60,
        rewardXp: 48,
      },
    ],
  },
  {
    id: "toma-blaze",
    name: "Toma Blaze",
    epithet: "The Fireworks Artisan",
    avatar: "🎆",
    role: "Skyburst Maker",
    power: "Skyburst",
    signatureMove: "Chrysanthemum Volley",
    element: "Crimson Festival Fire",
    color: "#ff4d6d",
    glow: "rgba(255, 77, 109, 0.54)",
    tint: "rgba(159, 18, 57, 0.15)",
    sparkColors: ["#fff0f3", "#ffccd5", "#ff758f", "#ff4d6d", "#ffd166"],
    bio: "Crafts festival fireworks behind the Night Market bindery. He shapes crimson and gold fireballs into blooming chrysanthemums and paper cranes.",
    greeting: "\"Best part of fire? Nobody forgets the night it paints the clouds. Ready for a tiny test volley?\"",
    demoLine: "Toma flicks his wrist upward; a crimson comet arcs high, then fractures into dozens of golden-tipped sparkles cascading like petals.",
    completeLine: "\"Crowd-pleaser! Save that sparkler for a rainy evening.\" He grins and tucks a paper tube into your pack.",
    keepsake: "Starlight Sparkler Tube",
    trials: [
      {
        title: "Night Market Test Shot",
        steps: [
          "Roll three clean paper shells using Pell's spare gold foil",
          "Dust each fuse tip with a pinch of festival star-powder",
          "Light the test volley and watch which shape blooms highest",
        ],
        rewardMon: 45,
        rewardXp: 35,
      },
      {
        title: "Crane-Shaped Bloom",
        steps: [
          "Sketch a wing-spread pattern on the launching board",
          "Balance the crimson and gold charges along the brass rim",
          "Signal Toma on the count of three to ignite the finale",
        ],
        rewardMon: 60,
        rewardXp: 50,
      },
    ],
  },
  {
    id: "hana-scorch",
    name: "Hana Scorch",
    epithet: "The Ash-Glass Blower",
    avatar: "🏺",
    role: "Studio Flame-Sculptor",
    power: "Kilnbreath",
    signatureMove: "Singing Crucible",
    element: "Amber Ribbon Flame",
    color: "#f59e0b",
    glow: "rgba(245, 158, 11, 0.54)",
    tint: "rgba(180, 83, 9, 0.15)",
    sparkColors: ["#fef3c7", "#fcd34d", "#f59e0b", "#fb7185", "#ea580c"],
    bio: "Shares a sunlit corner by Haru's Studio, where she breathes ribbons of amber fire straight into molten sand to spin hollow glass lanterns in midair.",
    greeting: "\"Don't blink when the glass starts glowing honey-gold—that's the exact second it listens to your breath.\"",
    demoLine: "Hana exhales a ribboned curl of rose-amber flame that spirals in midair, leaving shimmering teardrop sparks floating like glass beads.",
    completeLine: "\"Perfect curve, zero cracks. You have a gentle flame.\" She cools a swirling ember marble in water and hands it over.",
    keepsake: "Blown Ember Marble",
    trials: [
      {
        title: "Honey-Gold Globe",
        steps: [
          "Gather fine river sand from the shallow bend near the bridge",
          "Rotate the iron blowpipe while Hana warms the core",
          "Set the cooling lantern globe gently onto the velvet tray",
        ],
        rewardMon: 45,
        rewardXp: 35,
      },
      {
        title: "The Singing Crucible",
        steps: [
          "Tap each cooling glass chime to tune its warm pitch",
          "Seal a single drifting spark inside the clear center bead",
          "Present the finished wind-lantern to Hana's display shelf",
        ],
        rewardMon: 55,
        rewardXp: 45,
      },
    ],
  },
];

function defaultState() {
  return {
    autoVisits: true,
    activeNpcId: null,
    pendingEncounterId: null,
    activeTrial: null, // { npcId, trial, stepIndex, startedAt }
    metIds: [],
    bonds: {}, // npcId -> number
    trialsDone: 0,
    perNpcTrials: {}, // npcId -> count
    demosCast: 0,
    totalMonEarned: 0,
    keepsakes: [],
    log: [],
  };
}

function getNpc(id) {
  return FIRE_NPCS.find((n) => n.id === id) || null;
}

function pickRandomNpc(excludeId = null) {
  const pool = excludeId ? FIRE_NPCS.filter((n) => n.id !== excludeId) : FIRE_NPCS;
  return pool[Math.floor(Math.random() * pool.length)] || FIRE_NPCS[0];
}

function injectStyles() {
  if (document.getElementById("kw-fire-styles")) return;
  const s = document.createElement("style");
  s.id = "kw-fire-styles";
  s.textContent = `
    .kw-fire-fx {
      position: fixed; inset: 0; pointer-events: none; z-index: 66;
      width: 100vw; height: 100vh;
    }
    .kw-fire-vignette {
      position: fixed; inset: 0; pointer-events: none; z-index: 39;
      opacity: 0; transition: opacity 420ms ease;
    }
    .kw-fire-vignette.on { opacity: 1; }
    .kw-fire-roamer {
      position: fixed; z-index: 56; display: inline-flex; align-items: center; gap: 7px;
      padding: 6px 12px 6px 7px; border-radius: 999px; cursor: pointer;
      background: rgba(24, 14, 12, 0.86); color: #fff4ec;
      border: 1.5px solid var(--fire-color, #ff6b2b);
      box-shadow: 0 0 18px var(--fire-glow, rgba(255, 107, 43, 0.5)), 0 8px 24px rgba(0, 0, 0, 0.45);
      font: 600 12px/1 system-ui, -apple-system, sans-serif;
      backdrop-filter: blur(8px);
      transition: transform 160ms ease, box-shadow 200ms ease;
    }
    .kw-fire-roamer:hover { transform: scale(1.06); }
    .kw-fire-roamer[hidden] { display: none !important; }
    .kw-fire-roamer-ico {
      width: 26px; height: 26px; border-radius: 50%;
      display: inline-flex; align-items: center; justify-content: center; font-size: 15px;
      background: radial-gradient(circle, var(--fire-glow, rgba(255, 107, 43, 0.48)) 0%, rgba(255, 255, 255, 0.08) 72%);
    }
    .kw-fire-aura {
      position: absolute; inset: -4px; border-radius: 999px; pointer-events: none;
      border: 1px solid var(--fire-color, #ff6b2b); opacity: 0.55;
      animation: kwFirePulse 2.1s ease-in-out infinite;
    }
    @keyframes kwFirePulse {
      0%, 100% { transform: scale(1); opacity: 0.65; }
      50% { transform: scale(1.12); opacity: 0.14; }
    }
    .kw-fire-dock {
      position: fixed; right: 16px; bottom: 192px; z-index: 65;
      display: flex; flex-direction: column; align-items: flex-end; gap: 6px;
    }
    .kw-fire-chip {
      display: inline-flex; align-items: center; gap: 7px;
      padding: 8px 13px; border-radius: 999px; cursor: pointer;
      background: rgba(24, 14, 12, 0.84); color: #fff1e6;
      border: 1px solid rgba(255, 138, 66, 0.45);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.36); backdrop-filter: blur(12px);
      font: 600 12.5px/1 system-ui, -apple-system, sans-serif;
    }
    .kw-fire-chip:hover { background: rgba(44, 22, 16, 0.94); }
    .kw-fire-chip.active-trial {
      border-color: var(--fire-color, #ff6b2b);
      box-shadow: 0 0 18px var(--fire-glow, rgba(255, 107, 43, 0.52)), 0 8px 24px rgba(0, 0, 0, 0.42);
    }
    .kw-fire-banner {
      position: fixed; top: 112px; left: 50%; transform: translateX(-50%); z-index: 66;
      display: flex; align-items: center; gap: 12px; max-width: min(560px, calc(100vw - 24px));
      padding: 10px 14px; border-radius: 14px;
      background: rgba(28, 14, 10, 0.92); color: #fff5ec;
      border: 1px solid var(--fire-color, #ff6b2b);
      box-shadow: 0 0 24px var(--fire-glow, rgba(255, 107, 43, 0.42)), 0 12px 32px rgba(0, 0, 0, 0.48);
      backdrop-filter: blur(14px);
      font: 400 12.5px/1.35 system-ui, -apple-system, sans-serif;
    }
    .kw-fire-banner[hidden] { display: none !important; }
    .kw-fire-modal {
      position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%);
      width: min(440px, calc(100vw - 28px)); z-index: 82;
      padding: 18px; border-radius: 18px;
      background: rgba(22, 12, 10, 0.96); color: #fff4ec;
      border: 1.5px solid var(--fire-color, #ff6b2b);
      box-shadow: 0 0 42px var(--fire-glow, rgba(255, 107, 43, 0.42)), 0 22px 60px rgba(0, 0, 0, 0.65);
      backdrop-filter: blur(18px);
      font: 400 13.5px/1.45 system-ui, -apple-system, sans-serif;
    }
    .kw-fire-modal[hidden] { display: none !important; }
    .kw-fire-drawer {
      position: fixed; top: 14px; right: 14px; bottom: 14px; width: min(410px, calc(100vw - 28px));
      z-index: 79; display: flex; flex-direction: column; overflow: hidden;
      border-radius: 16px; background: rgba(22, 12, 10, 0.95);
      border: 1px solid rgba(255, 138, 66, 0.25);
      color: #fff4ec; backdrop-filter: blur(16px); box-shadow: 0 18px 48px rgba(0, 0, 0, 0.56);
      font: 400 13px/1.45 system-ui, -apple-system, sans-serif;
    }
    .kw-fire-drawer[hidden] { display: none !important; }
    .kw-fire-head {
      display: flex; align-items: center; justify-content: space-between;
      padding: 13px 16px; border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    .kw-fire-tabs {
      display: flex; gap: 4px; padding: 8px 10px; border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    .kw-fire-tab {
      border: 0; background: transparent; color: #d6b8a8; cursor: pointer;
      padding: 6px 11px; border-radius: 999px; font: 600 12px/1 system-ui, sans-serif;
    }
    .kw-fire-tab[aria-selected="true"] {
      background: rgba(255, 107, 43, 0.24); color: #ffd8c2;
    }
    .kw-fire-body {
      flex: 1; overflow-y: auto; padding: 13px 15px; display: flex; flex-direction: column; gap: 10px;
    }
    .kw-fire-card {
      padding: 12px; border-radius: 12px;
      background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .kw-fire-row { display: flex; gap: 7px; align-items: center; flex-wrap: wrap; }
    .kw-fire-btn {
      border: 1px solid rgba(255, 255, 255, 0.18); background: rgba(255, 255, 255, 0.09);
      color: #fff4ec; border-radius: 9px; padding: 7px 11px; cursor: pointer;
      font: 600 12px/1.1 system-ui, sans-serif;
    }
    .kw-fire-btn:hover { background: rgba(255, 255, 255, 0.18); }
    .kw-fire-btn.primary {
      background: var(--fire-color, #ff6b2b); border-color: rgba(255, 255, 255, 0.28); color: #fff;
    }
    .kw-fire-btn.primary:hover { filter: brightness(1.08); }
    .kw-fire-muted { color: #d1b3a2; font-size: 11.5px; }
    .kw-fire-progress {
      height: 6px; border-radius: 999px; background: rgba(255, 255, 255, 0.12); overflow: hidden; margin-top: 6px;
    }
    .kw-fire-progress > i {
      display: block; height: 100%; background: var(--fire-color, #ff6b2b); transition: width 240ms ease;
    }
    .kw-fire-badge {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600;
      background: rgba(255, 255, 255, 0.09); color: #ffe4d1;
    }
    .kw-fire-orb {
      width: 48px; height: 48px; margin: 0 auto 10px; border-radius: 50%;
      background: radial-gradient(circle at 38% 36%, #fff9db 0%, var(--fire-color, #ff6b2b) 48%, rgba(0, 0, 0, 0) 76%);
      box-shadow: 0 0 28px var(--fire-glow, rgba(255, 107, 43, 0.72));
      animation: kwFireOrb 1.4s ease-in-out infinite alternate;
    }
    @keyframes kwFireOrb {
      from { transform: scale(0.92); filter: brightness(0.96); }
      to   { transform: scale(1.1); filter: brightness(1.18); }
    }
    @media (max-width: 600px) {
      .kw-fire-dock { right: 12px; bottom: 176px; }
      .kw-fire-banner { top: 104px; }
    }
  `;
  document.head.appendChild(s);
}

export function mountFireNpcs(view) {
  injectStyles();
  let state = defaultState();
  let activeTab = "active";
  let disposed = false;
  let rafId = 0;
  let visitTimerId = 0;
  let roamerAnchor = { xPct: 0.68, yPct: 0.34 };
  let particles = [];
  let flashTimer = 0;

  const fxCanvas = document.createElement("canvas");
  fxCanvas.className = "kw-fire-fx";
  const fxCtx = fxCanvas.getContext("2d");

  const vignette = document.createElement("div");
  vignette.className = "kw-fire-vignette";

  const roamer = document.createElement("button");
  roamer.type = "button";
  roamer.className = "kw-fire-roamer";
  roamer.hidden = true;

  const dock = document.createElement("div");
  dock.className = "kw-fire-dock";
  dock.innerHTML = `<button type="button" class="kw-fire-chip" data-fire-open><span>🔥</span><span data-fire-chip-label>Fire NPCs</span></button>`;

  const banner = document.createElement("div");
  banner.className = "kw-fire-banner";
  banner.hidden = true;

  const modal = document.createElement("div");
  modal.className = "kw-fire-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-label", "Fire NPC Encounter");
  modal.hidden = true;

  const drawer = document.createElement("aside");
  drawer.className = "kw-fire-drawer";
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-label", "Fire-Powered NPCs");
  drawer.hidden = true;

  document.body.append(vignette, fxCanvas, roamer, dock, banner, modal, drawer);

  const resizeCanvas = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    fxCanvas.width = Math.floor(window.innerWidth * dpr);
    fxCanvas.height = Math.floor(window.innerHeight * dpr);
    fxCanvas.style.width = `${window.innerWidth}px`;
    fxCanvas.style.height = `${window.innerHeight}px`;
    fxCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  const save = () => { try { kvSet(KV_KEY, state); } catch {} };

  const addMon = (n) => {
    if (view?.__game?.state) {
      view.__game.state.mon = Math.max(0, (view.__game.state.mon || 0) + n);
      return true;
    }
    return false;
  };

  function addLog(text, color = "#ff922b") {
    state.log.unshift({ id: uid(), text, color, at: Date.now() });
    if (state.log.length > 24) state.log.length = 24;
  }

  function applyThemeVars(npc) {
    const color = npc?.color || "#ff6b2b";
    const glow = npc?.glow || "rgba(255, 107, 43, 0.52)";
    const tint = npc?.tint || "rgba(180, 56, 12, 0.14)";
    for (const el of [vignette, roamer, dock, banner, modal, drawer]) {
      el.style.setProperty("--fire-color", color);
      el.style.setProperty("--fire-glow", glow);
    }
    vignette.style.background = `radial-gradient(circle at 50% 48%, transparent 32%, ${tint} 100%)`;
  }

  function markMet(npc) {
    if (npc?.id && !state.metIds.includes(npc.id)) state.metIds.push(npc.id);
  }

  function spawnFireBurst(npc, originX = window.innerWidth * 0.5, originY = window.innerHeight * 0.48, count = 48) {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced || !fxCtx) return;
    const palette = npc?.sparkColors || ["#fff3bf", "#ffd43b", "#ff922b", "#ff5722"];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 1.6 + Math.random() * 4.8;
      particles.push({
        x: originX + (Math.random() - 0.5) * 20,
        y: originY + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        life: 1,
        decay: 0.012 + Math.random() * 0.016,
        size: 2.5 + Math.random() * 5.2,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }
    clearTimeout(flashTimer);
    vignette.classList.add("on");
    flashTimer = setTimeout(() => {
      if (!disposed) vignette.classList.remove("on");
    }, 900);
  }

  function summonNpc(specificNpc = null, openModal = false) {
    const npc = specificNpc || pickRandomNpc(state.activeNpcId);
    state.activeNpcId = npc.id;
    markMet(npc);
    roamerAnchor = {
      xPct: 0.16 + Math.random() * 0.62,
      yPct: 0.22 + Math.random() * 0.34,
    };
    save();
    renderAll();
    if (openModal) {
      startEncounter(npc);
    } else {
      toast(`${npc.avatar} ${npc.name} (${npc.power}) arrived in Kitsune World.`);
    }
  }

  function startEncounter(npc) {
    const target = npc || getNpc(state.activeNpcId) || pickRandomNpc();
    state.activeNpcId = target.id;
    state.pendingEncounterId = target.id;
    markMet(target);
    save();
    renderAll();
  }

  function castPowerDemo(npc) {
    if (!npc) return;
    markMet(npc);
    state.demosCast += 1;
    state.bonds[npc.id] = (state.bonds[npc.id] || 0) + 1;
    applyThemeVars(npc);
    const rect = modal.hidden ? roamer.getBoundingClientRect() : modal.getBoundingClientRect();
    const ox = rect.width ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const oy = rect.height ? rect.top + rect.height / 2 : window.innerHeight / 2;
    spawnFireBurst(npc, ox, oy, 58);
    addLog(`${npc.name} cast ${npc.signatureMove} (${npc.power})`, npc.color);
    toast(`${npc.avatar} ${npc.demoLine}`);
    save();
    renderAll();
  }

  function acceptTrial(npc) {
    if (!npc) return;
    const done = state.perNpcTrials[npc.id] || 0;
    const trial = npc.trials[done % npc.trials.length];
    state.pendingEncounterId = null;
    state.activeTrial = {
      npcId: npc.id,
      trial,
      stepIndex: 0,
      startedAt: Date.now(),
    };
    spawnFireBurst(npc, window.innerWidth / 2, window.innerHeight / 2, 36);
    addLog(`Accepted ${npc.name}'s trial: "${trial.title}"`, npc.color);
    toast(`${npc.avatar} Started trial: ${trial.title}`);
    save();
    renderAll();
  }

  function advanceTrialStep() {
    if (!state.activeTrial) return;
    const npc = getNpc(state.activeTrial.npcId) || FIRE_NPCS[0];
    const { trial } = state.activeTrial;
    state.activeTrial.stepIndex += 1;
    spawnFireBurst(npc, window.innerWidth / 2, 140, 28);
    if (state.activeTrial.stepIndex >= trial.steps.length) {
      state.trialsDone += 1;
      state.perNpcTrials[npc.id] = (state.perNpcTrials[npc.id] || 0) + 1;
      state.bonds[npc.id] = (state.bonds[npc.id] || 0) + 2;
      const monEarned = trial.rewardMon || 45;
      addMon(monEarned);
      state.totalMonEarned += monEarned;
      if (npc.keepsake && !state.keepsakes.includes(npc.keepsake)) {
        state.keepsakes.push(npc.keepsake);
      }
      spawnFireBurst(npc, window.innerWidth / 2, window.innerHeight * 0.45, 72);
      addLog(`Completed "${trial.title}" for ${npc.name} (+${monEarned} mon)`, npc.color);
      toast(`${npc.avatar} ${npc.completeLine} (+${monEarned} mon)`);
      state.activeTrial = null;
      save();
      renderAll();
      return;
    }
    toast(`${npc.avatar} Trial step ${state.activeTrial.stepIndex}/${trial.steps.length} complete!`);
    save();
    renderAll();
  }

  function cancelTrial() {
    if (!state.activeTrial) return;
    const npc = getNpc(state.activeTrial.npcId);
    addLog(`Paused trial for ${npc?.name || "fire NPC"}`, "#d1b3a2");
    state.activeTrial = null;
    save();
    renderAll();
  }

  function renderRoamer() {
    const npc = getNpc(state.activeNpcId);
    if (!npc || state.activeTrial) {
      roamer.hidden = true;
      return;
    }
    roamer.hidden = false;
    roamer.title = `${npc.name} — ${npc.power} (Click to talk)`;
    roamer.innerHTML = `
      <span class="kw-fire-aura"></span>
      <span class="kw-fire-roamer-ico">${esc(npc.avatar)}</span>
      <span>${esc(npc.name)}</span>
      <span style="opacity:.82;font-size:10.5px">${esc(npc.power)}</span>
    `;
  }

  function renderDock() {
    const chip = dock.querySelector(".kw-fire-chip");
    const label = dock.querySelector("[data-fire-chip-label]");
    if (!chip || !label) return;
    if (state.activeTrial) {
      chip.classList.add("active-trial");
      label.textContent = `Trial (${state.activeTrial.stepIndex}/${state.activeTrial.trial.steps.length})`;
    } else if (state.activeNpcId) {
      chip.classList.remove("active-trial");
      label.textContent = `Fire NPCs · 1`;
    } else {
      chip.classList.remove("active-trial");
      label.textContent = `Fire NPCs`;
    }
  }

  function renderBanner() {
    if (!state.activeTrial) {
      banner.hidden = true;
      return;
    }
    const npc = getNpc(state.activeTrial.npcId) || FIRE_NPCS[0];
    const { trial, stepIndex } = state.activeTrial;
    const stepText = trial.steps[stepIndex] || "Finish up";
    banner.hidden = false;
    banner.innerHTML = `
      <div style="min-width:0;flex:1">
        <div style="font-weight:700;display:flex;align-items:center;gap:6px">
          <span>${esc(npc.avatar)}</span>
          <span>${esc(npc.name)} · ${esc(trial.title)}</span>
          <span class="kw-fire-badge">${stepIndex + 1}/${trial.steps.length}</span>
        </div>
        <div class="kw-fire-muted" style="color:#ffe8d6;margin-top:2px">${esc(stepText)}</div>
      </div>
      <div class="kw-fire-row" style="flex-shrink:0">
        <button type="button" class="kw-fire-btn primary" data-fire-step>Do Step</button>
        <button type="button" class="kw-fire-btn" data-fire-cancel>Cancel</button>
      </div>
    `;
  }

  function renderModal() {
    const npc = getNpc(state.pendingEncounterId);
    if (!npc) {
      modal.hidden = true;
      return;
    }
    const bond = state.bonds[npc.id] || 0;
    modal.hidden = false;
    modal.innerHTML = `
      <div class="kw-fire-row" style="justify-content:space-between;margin-bottom:8px">
        <div style="display:flex;align-items:center;gap:9px">
          <span style="font-size:30px;line-height:1">${esc(npc.avatar)}</span>
          <div>
            <div style="font-weight:700;font-size:15.5px">${esc(npc.name)}</div>
            <div class="kw-fire-muted">${esc(npc.epithet)} · ${esc(npc.element)}</div>
          </div>
        </div>
        <button type="button" class="kw-fire-btn" data-fire-dismiss aria-label="Close">✕</button>
      </div>
      <div class="kw-fire-orb" aria-hidden="true"></div>
      <div class="kw-fire-row" style="justify-content:center;margin-bottom:10px">
        <span class="kw-fire-badge">🔥 ${esc(npc.power)}</span>
        <span class="kw-fire-badge">✦ ${esc(npc.signatureMove)}</span>
        <span class="kw-fire-badge">Bond ${bond}</span>
      </div>
      <p style="margin:0 0 8px;font-style:italic;color:#fff0e4">${esc(npc.greeting)}</p>
      <p class="kw-fire-muted" style="margin:0 0 14px">${esc(npc.bio)}</p>
      <div class="kw-fire-row" style="justify-content:flex-end">
        <button type="button" class="kw-fire-btn" data-fire-demo="${esc(npc.id)}">Cast Power</button>
        <button type="button" class="kw-fire-btn primary" data-fire-accept="${esc(npc.id)}">Accept Trial</button>
      </div>
    `;
  }

  function renderDrawer() {
    if (drawer.hidden) return;
    drawer.innerHTML = `
      <div class="kw-fire-head">
        <div>
          <div style="font-weight:700;font-size:15px">🔥 Fire-Powered NPCs</div>
          <div class="kw-fire-muted">${state.trialsDone} trials · ${state.demosCast} casts · ${state.totalMonEarned} mon</div>
        </div>
        <button type="button" class="kw-fire-btn" data-fire-close>Close</button>
      </div>
      <div class="kw-fire-tabs" role="tablist">
        <button type="button" class="kw-fire-tab" data-fire-tab="active" aria-selected="${activeTab === "active"}">Active</button>
        <button type="button" class="kw-fire-tab" data-fire-tab="roster" aria-selected="${activeTab === "roster"}">Roster (${FIRE_NPCS.length})</button>
        <button type="button" class="kw-fire-tab" data-fire-tab="log" aria-selected="${activeTab === "log"}">Log &amp; Settings</button>
      </div>
      <div class="kw-fire-body">
        ${activeTab === "active" ? renderActiveTab() : activeTab === "roster" ? renderRosterTab() : renderLogTab()}
      </div>
    `;
  }

  function renderActiveTab() {
    if (state.activeTrial) {
      const npc = getNpc(state.activeTrial.npcId) || FIRE_NPCS[0];
      const { trial, stepIndex } = state.activeTrial;
      const pct = Math.round((stepIndex / trial.steps.length) * 100);
      return `
        <div class="kw-fire-card" style="border-color:${esc(npc.color)}">
          <div class="kw-fire-row" style="justify-content:space-between">
            <strong>${esc(npc.avatar)} ${esc(trial.title)}</strong>
            <span class="kw-fire-badge">${esc(npc.power)}</span>
          </div>
          <p class="kw-fire-muted" style="margin:6px 0">With ${esc(npc.name)} — ${esc(npc.signatureMove)}</p>
          <div class="kw-fire-progress"><i style="width:${pct}%"></i></div>
          <ol style="margin:10px 0 12px;padding-left:18px;font-size:12.5px">
            ${trial.steps.map((s, i) => `<li style="margin:4px 0;opacity:${i < stepIndex ? 0.5 : 1};text-decoration:${i < stepIndex ? "line-through" : "none"}">${esc(s)}</li>`).join("")}
          </ol>
          <div class="kw-fire-row" style="justify-content:space-between">
            <span class="kw-fire-muted">Reward: +${trial.rewardMon} mon · ${esc(npc.keepsake)}</span>
            <div class="kw-fire-row">
              <button type="button" class="kw-fire-btn" data-fire-cancel>Cancel</button>
              <button type="button" class="kw-fire-btn primary" data-fire-step>Complete Step</button>
            </div>
          </div>
        </div>
      `;
    }

    const npc = getNpc(state.activeNpcId);
    return `
      ${npc ? `
        <div class="kw-fire-card" style="border-color:${esc(npc.color)}">
          <div class="kw-fire-row" style="justify-content:space-between">
            <div style="display:flex;align-items:center;gap:8px">
              <span style="font-size:26px">${esc(npc.avatar)}</span>
              <div>
                <div style="font-weight:700">${esc(npc.name)}</div>
                <div class="kw-fire-muted">${esc(npc.epithet)} · ${esc(npc.power)}</div>
              </div>
            </div>
            <span class="kw-fire-badge">In Town</span>
          </div>
          <p class="kw-fire-muted" style="margin:8px 0">${esc(npc.bio)}</p>
          <div class="kw-fire-row" style="justify-content:flex-end">
            <button type="button" class="kw-fire-btn" data-fire-demo="${esc(npc.id)}">Cast Demo</button>
            <button type="button" class="kw-fire-btn" data-fire-spawn>Someone Else</button>
            <button type="button" class="kw-fire-btn primary" data-fire-approach>Talk</button>
          </div>
        </div>
      ` : `
        <div class="kw-fire-card">
          <div style="font-weight:600;margin-bottom:4px">No fire-powered NPC nearby</div>
          <div class="kw-fire-muted" style="margin-bottom:10px">Invite a pyromancer, hearth-keeper, or foxfire smith into Kitsune World.</div>
          <div class="kw-fire-row">
            <button type="button" class="kw-fire-btn primary" data-fire-spawn>Random Fire NPC</button>
            <button type="button" class="kw-fire-btn" data-fire-summon="kagero">🔥 Call Kagero</button>
          </div>
        </div>
      `}
      <div class="kw-fire-card">
        <div style="font-weight:600;margin-bottom:6px">Keepsakes Collected (${state.keepsakes.length}/${FIRE_NPCS.length})</div>
        ${state.keepsakes.length ? `
          <div class="kw-fire-row">${state.keepsakes.map((k) => `<span class="kw-fire-badge">🔥 ${esc(k)}</span>`).join("")}</div>
        ` : `<div class="kw-fire-muted">Complete a fire NPC's trial to earn their ember keepsake.</div>`}
      </div>
    `;
  }

  function renderRosterTab() {
    return FIRE_NPCS.map((n) => {
      const done = state.perNpcTrials[n.id] || 0;
      const bond = state.bonds[n.id] || 0;
      const met = state.metIds.includes(n.id);
      return `
        <div class="kw-fire-card" style="border-left:3px solid ${esc(n.color)}">
          <div class="kw-fire-row" style="justify-content:space-between">
            <div style="display:flex;align-items:center;gap:8px">
              <span style="font-size:22px">${esc(n.avatar)}</span>
              <div>
                <div style="font-weight:700">${esc(n.name)}</div>
                <div class="kw-fire-muted">${esc(n.power)} · ${esc(n.element)}</div>
              </div>
            </div>
            <span class="kw-fire-badge">Bond ${bond} · ${done} done</span>
          </div>
          <p class="kw-fire-muted" style="margin:6px 0">${esc(n.bio)}</p>
          <div class="kw-fire-row" style="justify-content:space-between">
            <span class="kw-fire-muted">${met ? "Met in town" : "Not met yet"} · ${esc(n.signatureMove)}</span>
            <div class="kw-fire-row">
              <button type="button" class="kw-fire-btn" data-fire-demo="${esc(n.id)}">Cast</button>
              <button type="button" class="kw-fire-btn primary" data-fire-summon="${esc(n.id)}">Call Over</button>
            </div>
          </div>
        </div>
      `;
    }).join("");
  }

  function renderLogTab() {
    return `
      <div class="kw-fire-card">
        <label class="kw-fire-row" style="justify-content:space-between;cursor:pointer">
          <span>
            <strong style="display:block">Ambient Fire NPC Visits</strong>
            <span class="kw-fire-muted">Let fire-powered visitors occasionally drift into town</span>
          </span>
          <input type="checkbox" data-fire-auto ${state.autoVisits ? "checked" : ""}>
        </label>
      </div>
      <div class="kw-fire-card">
        <div style="font-weight:600;margin-bottom:6px">Flame Activity Log</div>
        ${state.log.length ? state.log.map((entry) => `
          <div style="padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:12px">
            <span style="color:${esc(entry.color)}">●</span> ${esc(entry.text)}
          </div>
        `).join("") : `<div class="kw-fire-muted">No flame sightings recorded yet.</div>`}
      </div>
      <div class="kw-fire-row" style="justify-content:flex-end">
        <button type="button" class="kw-fire-btn" data-fire-reset>Reset Stats</button>
      </div>
    `;
  }

  function renderAll() {
    const themeNpc =
      getNpc(state.activeTrial?.npcId) ||
      getNpc(state.pendingEncounterId) ||
      getNpc(state.activeNpcId) ||
      FIRE_NPCS[0];
    applyThemeVars(themeNpc);
    renderRoamer();
    renderDock();
    renderBanner();
    renderModal();
    renderDrawer();
  }

  function tick(t) {
    if (disposed) return;
    if (!roamer.hidden) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const phase = (t || 0) * 0.00065;
      const x = Math.max(18, Math.min(w - 200, w * roamerAnchor.xPct + Math.sin(phase) * 24));
      const y = Math.max(82, Math.min(h - 190, h * roamerAnchor.yPct + Math.cos(phase * 1.25) * 14));
      roamer.style.left = `${x}px`;
      roamer.style.top = `${y}px`;
    }

    if (fxCtx) {
      fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (particles.length) {
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.035;
          p.vx *= 0.985;
          p.life -= p.decay;
          if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
          }
          fxCtx.globalAlpha = Math.max(0, p.life);
          fxCtx.fillStyle = p.color;
          fxCtx.beginPath();
          fxCtx.arc(p.x, p.y, Math.max(0.8, p.size * p.life), 0, Math.PI * 2);
          fxCtx.fill();
        }
        fxCtx.globalAlpha = 1;
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  const onClick = (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.matches("[data-fire-open]")) {
      drawer.hidden = !drawer.hidden;
      if (!drawer.hidden) renderDrawer();
      return;
    }
    if (btn.matches("[data-fire-close]")) { drawer.hidden = true; return; }
    if (btn.matches("[data-fire-tab]")) {
      activeTab = btn.dataset.fireTab;
      renderDrawer();
      return;
    }
    if (btn.matches("[data-fire-spawn]")) {
      summonNpc(null, false);
      return;
    }
    if (btn.matches("[data-fire-summon]")) {
      const target = getNpc(btn.dataset.fireSummon);
      if (target) summonNpc(target, false);
      return;
    }
    if (btn.matches("[data-fire-approach]")) {
      startEncounter(getNpc(state.activeNpcId));
      return;
    }
    if (btn.matches("[data-fire-dismiss]")) {
      state.pendingEncounterId = null;
      save();
      renderModal();
      return;
    }
    if (btn.matches("[data-fire-demo]")) {
      const target = getNpc(btn.dataset.fireDemo);
      if (target) castPowerDemo(target);
      return;
    }
    if (btn.matches("[data-fire-accept]")) {
      const target = getNpc(btn.dataset.fireAccept);
      if (target) acceptTrial(target);
      return;
    }
    if (btn.matches("[data-fire-step]")) {
      advanceTrialStep();
      return;
    }
    if (btn.matches("[data-fire-cancel]")) {
      cancelTrial();
      return;
    }
    if (btn.matches("[data-fire-reset]")) {
      state = defaultState();
      save();
      renderAll();
      toast("Fire NPC log reset.");
    }
  };

  const onChange = (e) => {
    if (e.target.matches("[data-fire-auto]")) {
      state.autoVisits = Boolean(e.target.checked);
      save();
    }
  };

  roamer.addEventListener("click", () => {
    const npc = getNpc(state.activeNpcId);
    if (npc) startEncounter(npc);
  });
  dock.addEventListener("click", onClick);
  banner.addEventListener("click", onClick);
  modal.addEventListener("click", onClick);
  drawer.addEventListener("click", onClick);
  drawer.addEventListener("change", onChange);

  kvGet(KV_KEY).then((saved) => {
    if (disposed) return;
    if (saved && typeof saved === "object") {
      state = { ...defaultState(), ...saved };
    }
    if (!state.activeNpcId && !state.activeTrial && state.autoVisits) {
      const initial = Math.random() < 0.4 ? FIRE_NPCS[0] : pickRandomNpc();
      state.activeNpcId = initial.id;
      markMet(initial);
    }
    renderAll();
  }).catch(() => renderAll());

  visitTimerId = setInterval(() => {
    if (disposed || !state.autoVisits || state.activeTrial || state.pendingEncounterId) return;
    if (!drawer.hidden) return;
    if (Math.random() < 0.5) summonNpc(null, false);
  }, 110000);

  rafId = requestAnimationFrame(tick);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    clearInterval(visitTimerId);
    clearTimeout(flashTimer);
    window.removeEventListener("resize", resizeCanvas);
    vignette.remove();
    fxCanvas.remove();
    roamer.remove();
    dock.remove();
    banner.remove();
    modal.remove();
    drawer.remove();
  };
}
