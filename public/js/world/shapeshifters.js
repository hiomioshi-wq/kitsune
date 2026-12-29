// Shapeshifting NPCs for Kitsune World
// Adds roaming shapeshifter NPCs who actively morph between multiple forms
// (human disguises, spirit beasts, and elemental/object silhouettes),
// complete with visual morph animations, "spot the tell" disguise clues,
// temporary borrowed-form auras, interactive 3-step favors, a Form Codex,
// and procedurally generated wandering shifters.
//
// Mounts cleanly alongside requested-features.js, world-expansion.js, and
// hypno-civilians.js without modifying the prebuilt world.bundle.js.

import { esc, toast, uid } from "../util.js";
import { kvGet, kvSet } from "../store.js";

const KV_KEY = "world_shapeshifters_v1";

// Core named shapeshifting NPCs (each with 3 distinct morphable forms)
const CORE_SHIFTERS = [
  {
    id: "renji-kurokawa",
    name: "Renji Kurokawa",
    epithet: "The Mirror-Skin",
    role: "Street Sketcher",
    power: "Reflection Mimicry",
    artifact: "Tarnished Silver Hand-Mirror",
    color: "#34d399",
    glow: "rgba(52, 211, 153, 0.48)",
    tint: "rgba(6, 78, 59, 0.28)",
    tell: "His puddle reflection always blinks half a second late and carries faint silver ears.",
    keepsake: "Silver-Backed Pocket Mirror",
    bio: "A soft-spoken charcoal artist who sketches strangers by the canal until his own silhouette quietly blurs into theirs. He collects second glances and rarely wears the same face past sunset.",
    forms: [
      {
        id: "human",
        label: "Street Sketcher",
        kind: "True Form",
        avatar: "🪞",
        line: "\"Hold still for two breaths—no, wait. My shadow is already copying your posture.\"",
      },
      {
        id: "fox",
        label: "Silver-Tailed Fox",
        kind: "Beast Form",
        avatar: "🦊",
        line: "With a crisp snap of glass, Renji folds onto four silver paws, tail brushing your sleeve like cold mist.",
      },
      {
        id: "mist",
        label: "Raindrop Wisp",
        kind: "Elemental Form",
        avatar: "🌫️",
        line: "His coat unravels into drifting beads of lantern-lit fog that curl around the signboard.",
      },
    ],
    favors: [
      {
        title: "Borrow a Shadow for the Canal",
        steps: [
          "Sketch the quiet silhouette standing beneath the cedar torii",
          "Let Renji reflect your lantern beam across the water",
          "Return the warm charcoal stick before the mist clears",
        ],
        rewardMon: 45,
        rewardXp: 35,
      },
      {
        title: "The Late Reflection",
        steps: [
          "Spot which shop window mirrors a fox instead of a traveler",
          "Tap the glass twice to cue Renji's shift back to human",
          "Accept his sketch from the folded silver sleeve",
        ],
        rewardMon: 55,
        rewardXp: 42,
      },
    ],
  },
  {
    id: "sable-voss",
    name: "Sable Voss",
    epithet: "The Crow-Stitched Courier",
    role: "Night Messenger",
    power: "Ink & Wing Shift",
    artifact: "Feather-Bound Wax Seal",
    color: "#a78bfa",
    glow: "rgba(167, 139, 250, 0.5)",
    tint: "rgba(67, 36, 128, 0.28)",
    tell: "Whenever she laughs, two wet ink-black feathers drift out from inside her collar.",
    keepsake: "Obsidian Quill Seal",
    bio: "Delivers letters that shouldn't exist to roofs nobody climbs. When a street gets too crowded, her trench coat simply opens into a scatter of glossy raven wings.",
    forms: [
      {
        id: "human",
        label: "Night Courier",
        kind: "True Form",
        avatar: "🧥",
        line: "\"I promised this envelope would arrive dry. Didn't promise I'd walk the stairs to do it.\"",
      },
      {
        id: "raven",
        label: "Obsidian Raven",
        kind: "Beast Form",
        avatar: "🐦‍⬛",
        line: "Her satchel tightens into dark plumage; two sharp wingbeats later she perches on the eaves.",
      },
      {
        id: "lantern",
        label: "Paper Shadow Lantern",
        kind: "Object Form",
        avatar: "🏮",
        line: "She tucks herself into a flickering indigo lantern swaying innocently beside the doorpost.",
      },
    ],
    favors: [
      {
        title: "Rooftop Express",
        steps: [
          "Tie the violet ribbon around a bundle of undelivered postcards",
          "Distract the baker while Sable shifts off the awning",
          "Catch the stamped receipt falling from the lantern hook",
        ],
        rewardMon: 50,
        rewardXp: 38,
      },
      {
        title: "Ink Between the Shingles",
        steps: [
          "Gather three loose raven feathers along the alley flagstones",
          "Warm them beneath the tea stall lamp until they curl",
          "Hand them to the humming lantern swaying at the corner",
        ],
        rewardMon: 60,
        rewardXp: 46,
      },
    ],
  },
  {
    id: "taro-mizuki",
    name: "Taro Mizuki",
    epithet: "The Tide-Turned",
    role: "Harbor Diver",
    power: "Tidal Flow",
    artifact: "Salt-Etched Shell Comb",
    color: "#22d3ee",
    glow: "rgba(34, 211, 238, 0.46)",
    tint: "rgba(14, 88, 114, 0.28)",
    tell: "His bootprints on dry stone always smell faintly of kelp and shimmer with sea-foam.",
    keepsake: "Iridescent Koi Scale",
    bio: "Raised where river meets bay, Taro treats solid form like a tide chart. He glides through canals as a lantern-koi and occasionally forgets to switch back before ordering tea.",
    forms: [
      {
        id: "human",
        label: "Harbor Diver",
        kind: "True Form",
        avatar: "🐚",
        line: "\"Dry land's fine, I guess—just takes a lot more effort to stay one shape.\"",
      },
      {
        id: "koi",
        label: "Lantern Koi",
        kind: "Beast Form",
        avatar: "🐟",
        line: "Ripples bloom through thin air and Taro arcs past as a glowing cyan koi trailing tiny bubbles.",
      },
      {
        id: "wave",
        label: "Sea-Foam Twin",
        kind: "Elemental Form",
        avatar: "🌊",
        line: "His shoulders soften into a curling crest of brine that bows politely before splashing flat.",
      },
    ],
    favors: [
      {
        title: "Lost Tide Comb",
        steps: [
          "Check the stone steps below the footbridge for glowing scales",
          "Dip the shell comb into the fountain so it remembers the sea",
          "Return it to Taro before the bubbles evaporate",
        ],
        rewardMon: 45,
        rewardXp: 34,
      },
      {
        title: "Upstream Shortcut",
        steps: [
          "Release a folded paper boat beside the willow dock",
          "Follow the cyan koi shadow darting beneath the planks",
          "Recover the salt-sealed coin waiting at the pier post",
        ],
        rewardMon: 52,
        rewardXp: 40,
      },
    ],
  },
  {
    id: "nadia-orlov",
    name: "Nadia Orlov",
    epithet: "The Porcelain Dollmaker",
    role: "Antique Restorer",
    power: "Kintsugi Reassembly",
    artifact: "Gold-Seamed Mask Shard",
    color: "#fb7185",
    glow: "rgba(251, 113, 133, 0.48)",
    tint: "rgba(136, 19, 55, 0.28)",
    tell: "Hairline seams of warm gold catch the lantern light whenever she tilts her chin.",
    keepsake: "Gilded Fox Mask Charm",
    bio: "Repairs broken curios by day and rearranges herself by night. With a gentle chime of kiln-fired porcelain, she can fold down into a painted mask or a ticking clockwork sparrow.",
    forms: [
      {
        id: "human",
        label: "Antique Restorer",
        kind: "True Form",
        avatar: "🧵",
        line: "\"A crack isn't the end of a shape. It's just a hinge waiting for gold leaf.\"",
      },
      {
        id: "mask",
        label: "Painted Fox Mask",
        kind: "Object Form",
        avatar: "🎭",
        line: "Gold seams flare across her cheeks until only a levitating porcelain mask remains, humming softly.",
      },
      {
        id: "sparrow",
        label: "Clockwork Sparrow",
        kind: "Beast Form",
        avatar: "🕊️",
        line: "With a crisp porcelain clink, Nadia reassembles into a tiny sparrow with gilded wing-joints.",
      },
    ],
    favors: [
      {
        title: "Gold-Leaf Mend",
        steps: [
          "Dust the velvet display tray outside the curio awning",
          "Line up the three gold-seamed shards in crescent order",
          "Watch Nadia snap herself back together with a chime",
        ],
        rewardMon: 55,
        rewardXp: 44,
      },
      {
        title: "A Sparrow on the Sill",
        steps: [
          "Leave a thimble of lacquer on the reading-room windowsill",
          "Listen for three brass wingbeats against the glass",
          "Collect the miniature painted mask tied to the ribbon",
        ],
        rewardMon: 62,
        rewardXp: 48,
      },
    ],
  },
  {
    id: "koji-tanabe",
    name: "Koji Tanabe",
    epithet: "The Hearth-Bear",
    role: "Bathhouse Stoker",
    power: "Leaf & Fur Morph",
    artifact: "Warm River Stone",
    color: "#f59e0b",
    glow: "rgba(245, 158, 11, 0.48)",
    tint: "rgba(120, 53, 15, 0.28)",
    tell: "He always keeps a single crisp maple leaf tucked behind his ear—even in mid-winter.",
    keepsake: "Maple-Leaf Tanuki Coin",
    bio: "Stokes the cedar bathhouse furnaces and keeps the square warm with old-school leaf tricks. Nobody is quite sure whether the mossy bear sleeping by the firewood is Koji or his nap disguise.",
    forms: [
      {
        id: "human",
        label: "Bathhouse Stoker",
        kind: "True Form",
        avatar: "🍁",
        line: "\"Put a maple leaf on your crown, puff out the chest—boom, instant firewood hauler.\"",
      },
      {
        id: "bear",
        label: "Moss-Backed Bear",
        kind: "Beast Form",
        avatar: "🐻",
        line: "A puff of cedar steam rolls out and Koji broadens into a gentle, mossy bear smelling of pine.",
      },
      {
        id: "tanuki",
        label: "Ember Tanuki",
        kind: "Beast Form",
        avatar: "🦝",
        line: "With a comic drum-tap on his belly, he pops down into a grinning tanuki balancing a tea kettle.",
      },
    ],
    favors: [
      {
        title: "Two Bundles of Cedar",
        steps: [
          "Stack three dry cedar logs beside the steaming bathhouse door",
          "Tap the maple leaf on the kettle lid to summon Koji's laugh",
          "Accept a warm river stone that never loses its heat",
        ],
        rewardMon: 48,
        rewardXp: 36,
      },
      {
        title: "The Sleeping Hearth-Bear",
        steps: [
          "Check behind the lantern shed for a snoring mound of moss",
          "Offer a roasted chestnut without waking the alley cats",
          "Follow the tanuki pawprints back to the tea bench",
        ],
        rewardMon: 56,
        rewardXp: 42,
      },
    ],
  },
  {
    id: "lyra-halvors",
    name: "Lyra Halvors",
    epithet: "The Glass-Stag",
    role: "Observatory Keeper",
    power: "Refraction Shift",
    artifact: "Frosted Lens Prism",
    color: "#93c5fd",
    glow: "rgba(147, 197, 253, 0.5)",
    tint: "rgba(30, 58, 138, 0.28)",
    tell: "Moonlight splits into tiny pale rainbows along the edge of her cuffs whenever she moves.",
    keepsake: "Frosted Antler Prism",
    bio: "Maps the astral canopy from the hill tower. By bending lantern light through her lens prism, she folds cleanly into a quiet frost stag or a drifting moth of stained glass.",
    forms: [
      {
        id: "human",
        label: "Observatory Keeper",
        kind: "True Form",
        avatar: "🔭",
        line: "\"Light doesn't care what outline you promise it. Bend the angle, change the shape.\"",
      },
      {
        id: "stag",
        label: "Frost-Glass Stag",
        kind: "Beast Form",
        avatar: "🦌",
        line: "Pale prisms snap into crystalline antlers as Lyra stands tall and still like a constellation.",
      },
      {
        id: "moth",
        label: "Prism Moth",
        kind: "Beast Form",
        avatar: "🦋",
        line: "She breaks into luminous glass wings, circling the highest streetlamp before drifting low.",
      },
    ],
    favors: [
      {
        title: "Angle of the North Lamp",
        steps: [
          "Align the pocket prism toward the brightest roof lantern",
          "Trace the rainbow arc left by Lyra's moth silhouette",
          "Return the cool glass lens before the chime ends",
        ],
        rewardMon: 54,
        rewardXp: 44,
      },
      {
        title: "Antlers in the Fog",
        steps: [
          "Place a folded star-chart on the stone parapet",
          "Wait quietly as frost prints appear beside your boots",
          "Claim the tiny crystalline prism glowing on the map",
        ],
        rewardMon: 65,
        rewardXp: 52,
      },
    ],
  },
];

// Pools for procedurally generated wandering shapeshifters
const GEN_FIRST = ["Aoi", "Bram", "Cleo", "Daisuke", "Eira", "Fumiko", "Hana", "Ivo", "Jun", "Kira", "Milo", "Nori", "Orin", "Sora", "Yuki"];
const GEN_LAST = ["Ashford", "Kaze", "Linden", "Morita", "Nyx", "Oka", "Sato", "Vane", "Wren", "Yama"];
const GEN_THEMES = [
  { role: "Leaf Acrobat", power: "Foliage Fold", color: "#4ade80", glow: "rgba(74,222,128,0.46)", tint: "rgba(20,83,45,0.28)", altA: ["🍃", "Whirlwind Leaf"], altB: ["🐿️", "Gliding Squirrel"] },
  { role: "Candle Peddler", power: "Wax & Flame Morph", color: "#fbbf24", glow: "rgba(251,191,36,0.46)", tint: "rgba(120,53,15,0.28)", altA: ["🕯️", "Floating Taper"], altB: ["🐈‍⬛", "Ember Cat"] },
  { role: "Cloud Cartographer", power: "Vapor Loom", color: "#7dd3fc", glow: "rgba(125,211,252,0.46)", tint: "rgba(12,74,110,0.28)", altA: ["☁️", "Drift Cloud"], altB: ["🦢", "Mist Swan"] },
  { role: "Bell Tuner", power: "Chime Resonance", color: "#c084fc", glow: "rgba(192,132,252,0.48)", tint: "rgba(88,28,135,0.28)", altA: ["🔔", "Brass Wind-Bell"], altB: ["🦉", "Dusk Owl"] },
  { role: "Tea Alchemist", power: "Steam Veil", color: "#f9a8d4", glow: "rgba(249,168,212,0.46)", tint: "rgba(131,24,67,0.28)", altA: ["🍵", "Steaming Teacup"], altB: ["🐇", "Cloud Rabbit"] },
];
const GEN_TELLS = [
  "Their shadow briefly sprouts whiskers whenever a wind-bell rings.",
  "Tiny sparks of color ripple across their cuffs when they stop walking.",
  "They never leave the same footprint pattern twice in a row.",
  "Their voice echoes slightly, as if spoken through an empty teacup.",
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateShifter() {
  const first = pick(GEN_FIRST);
  const last = pick(GEN_LAST);
  const theme = pick(GEN_THEMES);
  const name = `${first} ${last}`;
  return {
    id: `gen-${uid()}`,
    name,
    epithet: `Wandering ${theme.role}`,
    role: theme.role,
    power: theme.power,
    artifact: `${theme.role} Charm`,
    color: theme.color,
    glow: theme.glow,
    tint: theme.tint,
    tell: pick(GEN_TELLS),
    keepsake: `${first}'s Shifting Token`,
    bio: `A transient shapeshifter passing through Kitsune World, practicing ${theme.power.toLowerCase()} among the market lanterns.`,
    generated: true,
    forms: [
      {
        id: "human",
        label: theme.role,
        kind: "True Form",
        avatar: "✨",
        line: `"Don't blink—I'm still perfecting the landing on my second shape!"`,
      },
      {
        id: "alt-a",
        label: theme.altA[1],
        kind: "Disguise Form",
        avatar: theme.altA[0],
        line: `A shimmer ripples along the cobblestones and ${name} settles cleanly into a ${theme.altA[1].toLowerCase()}.`,
      },
      {
        id: "alt-b",
        label: theme.altB[1],
        kind: "Beast Form",
        avatar: theme.altB[0],
        line: `With a quiet pop of light, ${name} shifts into a ${theme.altB[1].toLowerCase()} watching you brightly.`,
      },
    ],
    favors: [
      {
        title: `Test Run: ${theme.altB[1]}`,
        steps: [
          `Watch ${name} hold their ${theme.altA[1].toLowerCase()} silhouette for three breaths`,
          `Signal when the lantern light hides their shifting outline`,
          `Wave them off as they return to their traveling form`,
        ],
        rewardMon: 38,
        rewardXp: 30,
      },
    ],
  };
}

function pickRandomShifter(preferCore = true) {
  if (preferCore && Math.random() < 0.72) {
    return pick(CORE_SHIFTERS);
  }
  return generateShifter();
}

const defaultState = () => ({
  autoEncounters: true,
  autoMorph: true,
  favorsDone: 0,
  shiftsWitnessed: 0,
  tellsSpotted: 0,
  totalMonEarned: 0,
  keepsakes: [],
  metIds: ["renji-kurokawa"],
  unlockedForms: ["renji-kurokawa:human"],
  spottedIds: [],
  perNpcFavors: {},
  activeNpc: null,
  activeFormIndex: 0,
  borrowedForm: null, // { npcId, npcName, label, avatar, color, glow }
  activeFavor: null, // { npc, favor, stepIndex }
  log: [], // [{ id, text, color, at }]
});

function injectStyles() {
  if (document.getElementById("kw-shift-styles")) return;
  const s = document.createElement("style");
  s.id = "kw-shift-styles";
  s.textContent = `
    .kw-shift-flash {
      position: fixed; inset: 0; pointer-events: none; z-index: 43;
      opacity: 0; transition: opacity 260ms ease;
      background: radial-gradient(circle at 25% 65%, var(--shift-glow, rgba(52,211,153,0.42)), transparent 58%);
    }
    .kw-shift-flash.on { opacity: 0.9; }
    .kw-shift-roamer {
      position: fixed; z-index: 60; cursor: pointer; user-select: none;
      display: inline-flex; align-items: center; gap: 7px;
      padding: 6px 11px 6px 7px; border-radius: 999px;
      background: rgba(14, 18, 28, 0.9);
      border: 1.5px solid var(--shift-color, #34d399);
      box-shadow: 0 0 18px var(--shift-glow, rgba(52,211,153,0.44)), 0 8px 22px rgba(0,0,0,0.42);
      color: #f3fdf9; font: 600 12px/1 system-ui, -apple-system, sans-serif;
      backdrop-filter: blur(10px);
      transition: transform 200ms ease, border-color 300ms ease, box-shadow 300ms ease;
    }
    .kw-shift-roamer:hover { transform: scale(1.06); }
    .kw-shift-roamer[hidden] { display: none !important; }
    .kw-shift-roamer.morphing {
      animation: kwShiftMorph 620ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    @keyframes kwShiftMorph {
      0%   { transform: scale(1) rotate(0deg); filter: brightness(1); }
      35%  { transform: scale(0.72, 1.18) rotate(-6deg); filter: brightness(1.85) blur(1.5px); }
      68%  { transform: scale(1.16, 0.88) rotate(4deg); filter: brightness(1.4); }
      100% { transform: scale(1) rotate(0deg); filter: brightness(1); }
    }
    .kw-shift-roamer-ico {
      width: 26px; height: 26px; border-radius: 999px;
      display: grid; place-items: center; font-size: 16px;
      background: radial-gradient(circle, var(--shift-glow, rgba(52,211,153,0.48)), transparent 76%);
    }
    .kw-shift-ring {
      position: absolute; inset: -5px; border-radius: 999px; pointer-events: none;
      border: 1px dashed var(--shift-color, #34d399); opacity: 0.55;
      animation: kwShiftRing 3.8s linear infinite;
    }
    @keyframes kwShiftRing {
      0%   { transform: scale(0.98) rotate(0deg); opacity: 0.6; }
      50%  { transform: scale(1.08) rotate(180deg); opacity: 0.25; }
      100% { transform: scale(0.98) rotate(360deg); opacity: 0.6; }
    }
    .kw-shift-dock {
      position: fixed; right: 16px; bottom: 300px; z-index: 65;
      display: flex; align-items: center; gap: 6px;
    }
    .kw-shift-chip {
      border: 1px solid rgba(110, 231, 183, 0.42);
      background: rgba(14, 22, 28, 0.9);
      color: #ecfdf5; border-radius: 999px; padding: 7px 12px; cursor: pointer;
      font: 600 12px/1 system-ui, -apple-system, sans-serif;
      backdrop-filter: blur(10px); box-shadow: 0 6px 20px rgba(0,0,0,0.34);
      display: inline-flex; align-items: center; gap: 6px;
      transition: transform 160ms ease, background 160ms ease;
    }
    .kw-shift-chip:hover { background: rgba(24, 46, 52, 0.96); transform: translateY(-1px); }
    .kw-shift-chip.borrowed {
      border-color: var(--borrow-color, #34d399);
      box-shadow: 0 0 16px var(--borrow-glow, rgba(52,211,153,0.48));
    }
    .kw-shift-banner {
      position: fixed; top: 112px; left: 50%; transform: translateX(-50%); z-index: 66;
      width: min(460px, calc(100vw - 24px));
      padding: 10px 13px; border-radius: 14px;
      background: rgba(12, 20, 28, 0.94);
      border: 1.5px solid var(--shift-color, #34d399);
      box-shadow: 0 10px 30px rgba(0,0,0,0.45), 0 0 22px var(--shift-glow, rgba(52,211,153,0.3));
      color: #ecfdf5; font: 400 12.5px/1.35 system-ui, -apple-system, sans-serif;
      backdrop-filter: blur(12px);
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
    }
    .kw-shift-banner[hidden] { display: none !important; }
    .kw-shift-drawer {
      position: fixed; top: 14px; right: 14px; bottom: 14px; width: min(410px, calc(100vw - 28px));
      z-index: 76; border-radius: 18px; display: flex; flex-direction: column; overflow: hidden;
      background: rgba(12, 16, 26, 0.96);
      border: 1px solid rgba(110, 231, 183, 0.28);
      box-shadow: 0 20px 56px rgba(0,0,0,0.58);
      color: #eefbf6; font: 400 13px/1.45 system-ui, -apple-system, sans-serif;
      backdrop-filter: blur(14px);
    }
    .kw-shift-drawer[hidden] { display: none !important; }
    .kw-shift-head {
      padding: 13px 16px; border-bottom: 1px solid rgba(255,255,255,0.1);
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
    }
    .kw-shift-tabs {
      display: flex; gap: 4px; padding: 8px 10px; border-bottom: 1px solid rgba(255,255,255,0.1);
      overflow-x: auto;
    }
    .kw-shift-tab {
      border: 1px solid transparent; background: transparent; color: #b7d8ce;
      border-radius: 999px; padding: 5px 11px; cursor: pointer; font: 600 12px/1 system-ui;
      white-space: nowrap;
    }
    .kw-shift-tab[aria-selected="true"] {
      background: rgba(52, 211, 153, 0.2); border-color: rgba(52, 211, 153, 0.55); color: #fff;
    }
    .kw-shift-body { padding: 14px 16px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 11px; }
    .kw-shift-card {
      padding: 11px 12px; border-radius: 12px;
      background: rgba(255,255,255,0.045); border: 1px solid rgba(255,255,255,0.09);
    }
    .kw-shift-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .kw-shift-btn {
      border: 1px solid rgba(255,255,255,0.18); background: rgba(255,255,255,0.08);
      color: #fff; border-radius: 9px; padding: 6px 11px; cursor: pointer; font: 600 12px/1 system-ui;
    }
    .kw-shift-btn:hover { background: rgba(255,255,255,0.16); }
    .kw-shift-btn.primary {
      background: var(--shift-color, #34d399); border-color: transparent; color: #051612;
    }
    .kw-shift-btn.primary:hover { filter: brightness(1.08); }
    .kw-shift-badge {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 3px 8px; border-radius: 999px; font-size: 11px; font-weight: 600;
      background: rgba(255,255,255,0.09); color: #d5f5e8;
    }
    .kw-shift-muted { color: #9dbab0; font-size: 12px; }
    .kw-shift-pips { display: flex; gap: 5px; margin-top: 6px; }
    .kw-shift-pip {
      width: 24px; height: 24px; border-radius: 8px;
      display: grid; place-items: center; font-size: 13px;
      background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.12);
    }
    .kw-shift-pip.active {
      border-color: var(--shift-color, #34d399);
      box-shadow: 0 0 10px var(--shift-glow, rgba(52,211,153,0.45));
      background: rgba(255,255,255,0.15);
    }
    .kw-shift-pip.locked { opacity: 0.35; filter: grayscale(1); }
    @media (max-width: 640px) {
      .kw-shift-dock { right: 12px; bottom: 280px; }
      .kw-shift-banner { top: 108px; }
    }
  `;
  document.head.appendChild(s);
}

export function mountShapeshifters(view) {
  if (!view || typeof document === "undefined") return () => {};
  injectStyles();

  let state = defaultState();
  let activeTab = "active";
  let disposed = false;
  let rafId = 0;
  let morphTimerId = 0;
  let spawnTimerId = 0;
  let flashTimerId = 0;
  let roamerAnchor = { xPct: 0.22, yPct: 0.62 };
  let driftPhase = 0;

  const flash = document.createElement("div");
  flash.className = "kw-shift-flash";

  const roamer = document.createElement("div");
  roamer.className = "kw-shift-roamer";
  roamer.hidden = true;
  roamer.title = "A shapeshifter is nearby — click to inspect or trigger a morph";

  const dock = document.createElement("div");
  dock.className = "kw-shift-dock";

  const banner = document.createElement("div");
  banner.className = "kw-shift-banner";
  banner.hidden = true;

  const drawer = document.createElement("aside");
  drawer.className = "kw-shift-drawer";
  drawer.hidden = true;
  drawer.setAttribute("aria-label", "Shapeshifters");

  document.body.append(flash, roamer, dock, banner, drawer);

  const save = () => { try { kvSet(KV_KEY, state); } catch {} };

  function addLog(text, color = "#34d399") {
    state.log.unshift({ id: uid(), text, color, at: Date.now() });
    if (state.log.length > 24) state.log.length = 24;
  }

  function currentForm(npc = state.activeNpc) {
    if (!npc?.forms?.length) return null;
    return npc.forms[state.activeFormIndex % npc.forms.length] || npc.forms[0];
  }

  function applyTheme(npc) {
    const color = npc?.color || "#34d399";
    const glow = npc?.glow || "rgba(52, 211, 153, 0.46)";
    const tint = npc?.tint || "rgba(6, 78, 59, 0.28)";
    for (const el of [flash, roamer, banner, drawer]) {
      el.style.setProperty("--shift-color", color);
      el.style.setProperty("--shift-glow", glow);
      el.style.setProperty("--shift-tint", tint);
    }
    if (state.borrowedForm) {
      dock.style.setProperty("--borrow-color", state.borrowedForm.color || "#34d399");
      dock.style.setProperty("--borrow-glow", state.borrowedForm.glow || "rgba(52,211,153,0.46)");
    }
  }

  function markMet(npc) {
    if (npc?.id && !state.metIds.includes(npc.id)) state.metIds.push(npc.id);
  }

  function unlockForm(npc, form) {
    if (!npc?.id || !form?.id) return false;
    const key = `${npc.id}:${form.id}`;
    if (!state.unlockedForms.includes(key)) {
      state.unlockedForms.push(key);
      return true;
    }
    return false;
  }

  function triggerVisualMorph() {
    roamer.classList.remove("morphing");
    void roamer.offsetWidth;
    roamer.classList.add("morphing");
    flash.classList.add("on");
    clearTimeout(flashTimerId);
    flashTimerId = setTimeout(() => flash.classList.remove("on"), 380);
  }

  function spawnShifter(specificNpc = null, announce = true) {
    const npc = specificNpc || pickRandomShifter(true);
    state.activeNpc = npc;
    state.activeFormIndex = Math.floor(Math.random() * npc.forms.length);
    const form = currentForm(npc);
    markMet(npc);
    unlockForm(npc, form);
    roamerAnchor = {
      xPct: 0.14 + Math.random() * 0.26,
      yPct: 0.42 + Math.random() * 0.34,
    };
    save();
    renderAll();
    triggerVisualMorph();
    if (announce && form) {
      addLog(`${npc.name} shifted into view as ${form.label}`, npc.color);
      toast(`${form.avatar} ${npc.name} arrived as ${form.label}!`);
    }
  }

  function shiftActiveForm(silent = false) {
    const npc = state.activeNpc;
    if (!npc?.forms?.length) return;
    state.activeFormIndex = (state.activeFormIndex + 1) % npc.forms.length;
    const form = currentForm(npc);
    const isNew = unlockForm(npc, form);
    state.shiftsWitnessed += 1;
    if (!silent) {
      addLog(`${npc.name} morphed into ${form.label} (${form.kind})`, npc.color);
      toast(`${form.avatar} ${npc.name} → ${form.label}${isNew ? " (Codex unlocked!)" : ""}`);
    }
    save();
    renderAll();
    triggerVisualMorph();
  }

  function spotTheTell() {
    const npc = state.activeNpc;
    if (!npc) return;
    const alreadySpotted = state.spottedIds.includes(npc.id);
    // Reveal their true form (index 0)
    state.activeFormIndex = 0;
    const trueForm = currentForm(npc);
    unlockForm(npc, trueForm);
    if (!alreadySpotted) {
      state.spottedIds.push(npc.id);
      state.tellsSpotted += 1;
      state.totalMonEarned += 25;
      addLog(`Saw through ${npc.name}'s disguise! (+25 mon)`, npc.color);
      toast(`${trueForm.avatar} Disguise revealed: ${npc.name} (${trueForm.label}) +25 mon`);
    } else {
      toast(`${trueForm.avatar} ${npc.name} grins: "Still sharp as ever."`);
    }
    save();
    renderAll();
    triggerVisualMorph();
  }

  function borrowForm(npc = state.activeNpc, form = currentForm(npc)) {
    if (!npc || !form) return;
    state.borrowedForm = {
      npcId: npc.id,
      npcName: npc.name,
      label: form.label,
      avatar: form.avatar,
      color: npc.color,
      glow: npc.glow,
    };
    addLog(`Borrowed ${npc.name}'s ${form.label} aura`, npc.color);
    toast(`${form.avatar} You borrowed the ${form.label} aura!`);
    save();
    renderAll();
  }

  function clearBorrowedForm() {
    state.borrowedForm = null;
    save();
    renderAll();
    toast("Returned to your natural form.");
  }

  function startFavor(npc = state.activeNpc) {
    if (!npc?.favors?.length) return;
    const doneCount = state.perNpcFavors[npc.id] || 0;
    const favor = npc.favors[doneCount % npc.favors.length];
    state.activeFavor = { npc, favor, stepIndex: 0 };
    addLog(`Accepted shifting favor "${favor.title}" from ${npc.name}`, npc.color);
    save();
    renderAll();
  }

  function advanceFavorStep() {
    if (!state.activeFavor) return;
    const { npc, favor } = state.activeFavor;
    state.activeFavor.stepIndex += 1;
    if (state.activeFavor.stepIndex >= favor.steps.length) {
      const mon = favor.rewardMon || 45;
      state.favorsDone += 1;
      state.totalMonEarned += mon;
      state.perNpcFavors[npc.id] = (state.perNpcFavors[npc.id] || 0) + 1;
      if (npc.keepsake && !state.keepsakes.includes(npc.keepsake)) {
        state.keepsakes.push(npc.keepsake);
      }
      // Unlock all forms for this shifter upon completing a favor
      npc.forms.forEach((f) => unlockForm(npc, f));
      addLog(`Finished "${favor.title}" for ${npc.name} (+${mon} mon)`, npc.color);
      toast(`${npc.forms[0].avatar} Favor complete for ${npc.name}! +${mon} mon`);
      state.activeFavor = null;
    }
    save();
    renderAll();
  }

  function renderRoamer() {
    const npc = state.activeNpc;
    const form = currentForm(npc);
    if (!npc || !form) {
      roamer.hidden = true;
      return;
    }
    roamer.hidden = false;
    const isDisguised = form.id !== "human";
    roamer.innerHTML = `
      <span class="kw-shift-ring"></span>
      <span class="kw-shift-roamer-ico">${esc(form.avatar)}</span>
      <span>
        <span style="display:block;font-size:11.5px;line-height:1.1">${esc(isDisguised ? form.label : npc.name)}</span>
        <span style="display:block;font-size:9.5px;opacity:0.76;line-height:1.1">${esc(isDisguised ? "Shifting disguise…" : npc.epithet)}</span>
      </span>
    `;
  }

  function renderDock() {
    const b = state.borrowedForm;
    dock.innerHTML = `
      <button type="button" class="kw-shift-chip ${b ? "borrowed" : ""}" data-shift-open>
        <span>${b ? esc(b.avatar) : "🪞"}</span>
        <span>${b ? esc(b.label) : "Shapeshifters"}</span>
      </button>
    `;
  }

  function renderBanner() {
    if (!state.activeFavor) {
      banner.hidden = true;
      return;
    }
    const { npc, favor, stepIndex } = state.activeFavor;
    const stepText = favor.steps[stepIndex] || "Wrap up with the shifter";
    banner.hidden = false;
    banner.innerHTML = `
      <div style="min-width:0">
        <div style="font-weight:700;font-size:12px">${esc(npc.forms[0].avatar)} ${esc(favor.title)} · Step ${stepIndex + 1}/${favor.steps.length}</div>
        <div class="kw-shift-muted" style="color:#d6f5e8;margin-top:2px">${esc(stepText)}</div>
      </div>
      <button type="button" class="kw-shift-btn primary" data-shift-step style="flex-shrink:0">Next Step</button>
    `;
  }

  function renderActiveTab() {
    const npc = state.activeNpc;
    const form = currentForm(npc);
    if (!npc || !form) {
      return `
        <div class="kw-shift-card">
          <div style="font-weight:600;margin-bottom:4px">No shapeshifter nearby</div>
          <div class="kw-shift-muted" style="margin-bottom:10px">Wandering shapeshifters drift into Kitsune World and shift shapes right in front of you.</div>
          <button type="button" class="kw-shift-btn primary" data-shift-spawn>Summon Random Shifter</button>
        </div>
      `;
    }
    const spotted = state.spottedIds.includes(npc.id);
    const pips = npc.forms.map((f, idx) => {
      const unlocked = state.unlockedForms.includes(`${npc.id}:${f.id}`);
      const isCur = idx === (state.activeFormIndex % npc.forms.length);
      return `<span class="kw-shift-pip ${isCur ? "active" : ""} ${unlocked ? "" : "locked"}" title="${esc(f.label)} (${esc(f.kind)})">${unlocked ? esc(f.avatar) : "?"}</span>`;
    }).join("");

    return `
      <div class="kw-shift-card" style="border-left:3px solid ${esc(npc.color)}">
        <div class="kw-shift-row" style="justify-content:space-between">
          <div class="kw-shift-row">
            <span style="font-size:28px">${esc(form.avatar)}</span>
            <div>
              <div style="font-weight:700;font-size:14px">${esc(npc.name)}</div>
              <div class="kw-shift-muted">${esc(npc.epithet)} · ${esc(npc.power)}</div>
            </div>
          </div>
          <span class="kw-shift-badge">${esc(form.kind)}</span>
        </div>
        <div style="margin-top:8px;font-weight:600;font-size:12.5px">Current Form: ${esc(form.label)}</div>
        <div class="kw-shift-pips">${pips}</div>
        <div style="margin-top:9px;font-style:italic;color:#e6fff6;font-size:12.5px">${esc(form.line)}</div>
        <div class="kw-shift-muted" style="margin-top:8px"><strong>Tell:</strong> ${esc(npc.tell)}</div>
        <div class="kw-shift-row" style="margin-top:11px">
          <button type="button" class="kw-shift-btn primary" data-shift-morph>Trigger Morph</button>
          <button type="button" class="kw-shift-btn" data-shift-spot>${spotted ? "True Form ✓" : "Spot Tell (+25m)"}</button>
          <button type="button" class="kw-shift-btn" data-shift-borrow>Borrow Aura</button>
        </div>
      </div>

      ${state.activeFavor ? `
        <div class="kw-shift-card">
          <div style="font-weight:600">${esc(state.activeFavor.favor.title)}</div>
          <div class="kw-shift-muted" style="margin-top:3px">Step ${state.activeFavor.stepIndex + 1} of ${state.activeFavor.favor.steps.length}: ${esc(state.activeFavor.favor.steps[state.activeFavor.stepIndex] || "")}</div>
          <div class="kw-shift-row" style="margin-top:8px">
            <button type="button" class="kw-shift-btn primary" data-shift-step>Complete Step</button>
          </div>
        </div>
      ` : `
        <div class="kw-shift-card">
          <div class="kw-shift-row" style="justify-content:space-between">
            <div>
              <div style="font-weight:600">Shifting Favor</div>
              <div class="kw-shift-muted">Help ${esc(npc.name)} to unlock all 3 forms & keepsake</div>
            </div>
            <button type="button" class="kw-shift-btn" data-shift-favor>Accept</button>
          </div>
        </div>
      `}

      ${state.borrowedForm ? `
        <div class="kw-shift-card">
          <div class="kw-shift-row" style="justify-content:space-between">
            <span><strong>Active Aura:</strong> ${esc(state.borrowedForm.avatar)} ${esc(state.borrowedForm.label)}</span>
            <button type="button" class="kw-shift-btn" data-shift-unborrow>Release</button>
          </div>
        </div>
      ` : ""}

      <div class="kw-shift-row" style="justify-content:flex-end">
        <button type="button" class="kw-shift-btn" data-shift-spawn>Call Another Shifter</button>
      </div>
    `;
  }

  function renderCastTab() {
    return CORE_SHIFTERS.map((c) => {
      const unlockedCount = c.forms.filter((f) => state.unlockedForms.includes(`${c.id}:${f.id}`)).length;
      const done = state.perNpcFavors[c.id] || 0;
      return `
        <div class="kw-shift-card" style="border-left:3px solid ${esc(c.color)}">
          <div class="kw-shift-row" style="justify-content:space-between">
            <div class="kw-shift-row">
              <span style="font-size:22px">${esc(c.forms[0].avatar)}</span>
              <div>
                <div style="font-weight:700">${esc(c.name)}</div>
                <div class="kw-shift-muted">${esc(c.epithet)} · ${esc(c.power)}</div>
              </div>
            </div>
            <button type="button" class="kw-shift-btn" data-shift-summon="${esc(c.id)}">Summon</button>
          </div>
          <div class="kw-shift-muted" style="margin-top:6px">${esc(c.bio)}</div>
          <div class="kw-shift-row" style="margin-top:7px">
            <span class="kw-shift-badge">Forms ${unlockedCount}/${c.forms.length}</span>
            <span class="kw-shift-badge">Favors ${done}</span>
            ${state.keepsakes.includes(c.keepsake) ? `<span class="kw-shift-badge">🏆 ${esc(c.keepsake)}</span>` : ""}
          </div>
        </div>
      `;
    }).join("");
  }

  function renderCodexTab() {
    const coreFormsTotal = CORE_SHIFTERS.reduce((acc, c) => acc + c.forms.length, 0);
    const coreFormsUnlocked = CORE_SHIFTERS.reduce(
      (acc, c) => acc + c.forms.filter((f) => state.unlockedForms.includes(`${c.id}:${f.id}`)).length,
      0
    );
    return `
      <div class="kw-shift-card">
        <div class="kw-shift-row" style="justify-content:space-between">
          <div><div class="kw-shift-muted">Core Forms</div><strong style="font-size:16px">${coreFormsUnlocked}/${coreFormsTotal}</strong></div>
          <div><div class="kw-shift-muted">Shifts Seen</div><strong style="font-size:16px">${state.shiftsWitnessed}</strong></div>
          <div><div class="kw-shift-muted">Tells Spotted</div><strong style="font-size:16px">${state.tellsSpotted}</strong></div>
          <div><div class="kw-shift-muted">Mon Earned</div><strong style="font-size:16px">${state.totalMonEarned}</strong></div>
        </div>
      </div>
      <div class="kw-shift-card">
        <div style="font-weight:600;margin-bottom:6px">Keepsakes (${state.keepsakes.length})</div>
        ${state.keepsakes.length
          ? `<div class="kw-shift-row">${state.keepsakes.map((k) => `<span class="kw-shift-badge">🏆 ${esc(k)}</span>`).join("")}</div>`
          : `<div class="kw-shift-muted">Complete shifting favors to collect keepsakes.</div>`}
      </div>
      ${CORE_SHIFTERS.map((c) => `
        <div class="kw-shift-card">
          <div style="font-weight:600;margin-bottom:6px">${esc(c.name)}</div>
          <div class="kw-shift-row">
            ${c.forms.map((f) => {
              const unlocked = state.unlockedForms.includes(`${c.id}:${f.id}`);
              return `<span class="kw-shift-badge" style="opacity:${unlocked ? 1 : 0.45}">${unlocked ? esc(f.avatar) : "❓"} ${unlocked ? esc(f.label) : "Locked"}</span>`;
            }).join("")}
          </div>
        </div>
      `).join("")}
    `;
  }

  function renderLogTab() {
    return `
      <div class="kw-shift-card">
        <label class="kw-shift-row" style="justify-content:space-between;cursor:pointer">
          <span>
            <strong style="display:block">Random Ambient Shifters</strong>
            <span class="kw-shift-muted">Let shapeshifters occasionally wander into town</span>
          </span>
          <input type="checkbox" data-shift-auto ${state.autoEncounters ? "checked" : ""}>
        </label>
      </div>
      <div class="kw-shift-card">
        <label class="kw-shift-row" style="justify-content:space-between;cursor:pointer">
          <span>
            <strong style="display:block">Live Auto-Morph</strong>
            <span class="kw-shift-muted">Watch the nearby shifter periodically change forms on their own</span>
          </span>
          <input type="checkbox" data-shift-automorph ${state.autoMorph ? "checked" : ""}>
        </label>
      </div>
      <div class="kw-shift-card">
        <div style="font-weight:600;margin-bottom:6px">Recent Shifts</div>
        ${state.log.length ? state.log.map((entry) => `
          <div style="padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:12px">
            <span style="color:${esc(entry.color)}">●</span> ${esc(entry.text)}
          </div>
        `).join("") : `<div class="kw-shift-muted">No shifts logged yet.</div>`}
      </div>
      <div class="kw-shift-row" style="justify-content:flex-end">
        <button type="button" class="kw-shift-btn" data-shift-reset>Reset Codex</button>
      </div>
    `;
  }

  function renderDrawer() {
    const content = activeTab === "cast"
      ? renderCastTab()
      : activeTab === "codex"
        ? renderCodexTab()
        : activeTab === "log"
          ? renderLogTab()
          : renderActiveTab();

    drawer.innerHTML = `
      <div class="kw-shift-head">
        <div>
          <div style="font-weight:700;font-size:15px">🪞 Shapeshifters</div>
          <div class="kw-shift-muted">Morphing NPCs, tells &amp; borrowed auras</div>
        </div>
        <button type="button" class="kw-shift-btn" data-shift-close>Close</button>
      </div>
      <div class="kw-shift-tabs" role="tablist">
        <button type="button" class="kw-shift-tab" data-shift-tab="active" aria-selected="${activeTab === "active"}">Active</button>
        <button type="button" class="kw-shift-tab" data-shift-tab="cast" aria-selected="${activeTab === "cast"}">Cast (${CORE_SHIFTERS.length})</button>
        <button type="button" class="kw-shift-tab" data-shift-tab="codex" aria-selected="${activeTab === "codex"}">Codex</button>
        <button type="button" class="kw-shift-tab" data-shift-tab="log" aria-selected="${activeTab === "log"}">Log</button>
      </div>
      <div class="kw-shift-body">${content}</div>
    `;
  }

  function renderAll() {
    applyTheme(state.activeNpc || CORE_SHIFTERS[0]);
    renderRoamer();
    renderDock();
    renderBanner();
    renderDrawer();
  }

  function animateRoamer(t) {
    if (disposed) return;
    if (!roamer.hidden) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      driftPhase = (t || 0) * 0.00055;
      const x = Math.max(18, Math.min(w - 180, w * roamerAnchor.xPct + Math.sin(driftPhase) * 28));
      const y = Math.max(76, Math.min(h - 170, h * roamerAnchor.yPct + Math.cos(driftPhase * 1.15) * 16));
      roamer.style.left = `${x}px`;
      roamer.style.top = `${y}px`;
    }
    rafId = requestAnimationFrame(animateRoamer);
  }

  const onClick = (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.matches("[data-shift-open]")) {
      drawer.hidden = !drawer.hidden;
      if (!drawer.hidden) renderDrawer();
      return;
    }
    if (btn.matches("[data-shift-close]")) { drawer.hidden = true; return; }
    if (btn.matches("[data-shift-tab]")) {
      activeTab = btn.dataset.shiftTab;
      renderDrawer();
      return;
    }
    if (btn.matches("[data-shift-spawn]")) { spawnShifter(null, true); return; }
    if (btn.matches("[data-shift-summon]")) {
      const target = CORE_SHIFTERS.find((c) => c.id === btn.dataset.shiftSummon);
      if (target) {
        activeTab = "active";
        spawnShifter(target, true);
      }
      return;
    }
    if (btn.matches("[data-shift-morph]")) { shiftActiveForm(false); return; }
    if (btn.matches("[data-shift-spot]")) { spotTheTell(); return; }
    if (btn.matches("[data-shift-borrow]")) { borrowForm(); return; }
    if (btn.matches("[data-shift-unborrow]")) { clearBorrowedForm(); return; }
    if (btn.matches("[data-shift-favor]")) { startFavor(); return; }
    if (btn.matches("[data-shift-step]")) { advanceFavorStep(); return; }
    if (btn.matches("[data-shift-reset]")) {
      state = defaultState();
      save();
      renderAll();
      toast("Shapeshifter codex reset.");
    }
  };

  const onChange = (e) => {
    if (e.target.matches("[data-shift-auto]")) {
      state.autoEncounters = Boolean(e.target.checked);
      save();
    } else if (e.target.matches("[data-shift-automorph]")) {
      state.autoMorph = Boolean(e.target.checked);
      save();
    }
  };

  roamer.addEventListener("click", () => {
    drawer.hidden = false;
    activeTab = "active";
    renderDrawer();
  });
  dock.addEventListener("click", onClick);
  banner.addEventListener("click", onClick);
  drawer.addEventListener("click", onClick);
  drawer.addEventListener("change", onChange);

  kvGet(KV_KEY).then((saved) => {
    if (disposed) return;
    if (saved && typeof saved === "object") {
      state = { ...defaultState(), ...saved };
    }
    if (!state.activeNpc && state.autoEncounters) {
      state.activeNpc = Math.random() < 0.55 ? CORE_SHIFTERS[0] : pickRandomShifter(true);
      state.activeFormIndex = Math.floor(Math.random() * state.activeNpc.forms.length);
      markMet(state.activeNpc);
      unlockForm(state.activeNpc, currentForm(state.activeNpc));
    }
    renderAll();
  }).catch(() => renderAll());

  // Live ambient morphing every ~18s while idle
  morphTimerId = setInterval(() => {
    if (disposed || !state.autoMorph || !state.activeNpc || state.activeFavor) return;
    shiftActiveForm(true);
  }, 18000);

  // Occasional rotation to a different wandering shapeshifter (~120s)
  spawnTimerId = setInterval(() => {
    if (disposed || !state.autoEncounters || state.activeFavor || !drawer.hidden) return;
    if (Math.random() < 0.5) {
      spawnShifter(null, true);
    }
  }, 120000);

  rafId = requestAnimationFrame(animateRoamer);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    clearInterval(morphTimerId);
    clearInterval(spawnTimerId);
    clearTimeout(flashTimerId);
    flash.remove();
    roamer.remove();
    dock.remove();
    banner.remove();
    drawer.remove();
  };
}
