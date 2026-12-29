// Random Hypnotic Civilian NPCs for Kitsune World
// Adds roaming civilian NPCs who can briefly mind-control you into doing
// town favors for them, including Sora Vance (loosely inspired by Simone
// Chesterman from Smallville's "Hypnotic", S5E16) and a rotating cast of
// civilians plus procedurally generated visitors.
//
// Mounts cleanly alongside requested-features.js and world-expansion.js
// without modifying the prebuilt world.bundle.js.

import { esc, toast, uid } from "../util.js";
import { kvGet, kvSet } from "../store.js";

const KV_KEY = "world_hypno_civilians_v1";

// Core named hypnotic civilian NPCs
const CORE_CIVILIANS = [
  {
    id: "sora-vance",
    name: "Simone Vance",
    epithet: "The Blue-Gem Con Artist",
    avatar: "💎",
    role: "Rogue Drifter",
    artifact: "Cerulean Hypnotist's Gem",
    color: "#2ea8ff",
    glow: "rgba(46, 168, 255, 0.52)",
    tint: "rgba(14, 68, 160, 0.28)",
    inspiredBy: "Inspired by Simone Chesterman (Smallville, S5E16 \"Hypnotic\")",
    bio: "A glamorous petty thief who lifted a glowing cerulean pendant from her late stage-hypnotist father. She locks eyes, tilts the stone to catch the light, and turns helpful strangers into devoted, stone-cold accomplices — right up until a rival notices.",
    greeting: "\"Eyes on the blue stone — don't blink. Good. You're stronger than anyone else in this town… and from now on, you only answer to me.\"",
    tranceLine: "A blinding cerulean glint floods your vision. Every hesitation drains out like static. You barely recognize your own voice — only the sudden, absolute need to obey Simone and prove you're hers.",
    resistLine: "A sharp emerald chime cuts through the glare. You wrench your gaze off the pendant. Simone's smile falters, then turns razor-sharp. \"Interesting. Nobody walks off the first command.\"",
    completeLine: "\"Just like that — not a single question.\" She traces the warm blue stone against her palm and tosses you a heavy purse while the town blurs around the edges.",
    memoryGap: "You blink under the lamppost. Ten minutes are missing, and your knuckles still sting from a task you barely remember doing.",
    keepsake: "Cracked Cerulean Pendant",
    signatureArc: true,
    favors: [
      {
        tier: 1,
        title: "Act I · The Unopened Delivery",
        steps: [
          "Lift a wax-sealed thief's envelope from behind the lantern post",
          "Walk it past the market corner without letting anyone catch your eye",
          "Slide it under the estate shutter and return straight to Simone",
        ],
        rewardMon: 45,
        rewardXp: 35,
      },
      {
        tier: 2,
        title: "Act II · The Cold Break",
        steps: [
          "Walk up to a close town ally while Simone watches silently from across the square",
          "Repeat the stiff, ice-cold goodbye Simone whispered in your ear — no softening it",
          "Turn and walk away before they can ask what's gotten into you",
        ],
        rewardMon: 55,
        rewardXp: 45,
      },
      {
        tier: 3,
        title: "Act III · Show Me What You Can Do",
        steps: [
          "Head to the quiet alley beside the clocktower where no one is looking",
          "Carry the heavy iron strongbox Simone wants moved — effortlessly, just to impress her",
          "Drop the velvet-wrapped prize at her boots and await her next command",
        ],
        rewardMon: 65,
        rewardXp: 50,
      },
      {
        tier: 4,
        title: "Act IV · The Rival's Study",
        steps: [
          "March into the wealthy collector's courtyard to retrieve the ledger Simone demands",
          "Hold your nerve as the estate lights flare and a sharp green chime rings out from the doorway",
          "Fight through the spell-break as the cerulean gem cracks across the cobblestones",
        ],
        rewardMon: 85,
        rewardXp: 65,
      },
    ],
  },
  {
    id: "maren-locke",
    name: "Maren Locke",
    epithet: "The Watchmaker",
    avatar: "🕰️",
    role: "Traveling Horologist",
    artifact: "Brass Pendulum Fob",
    color: "#e6b85c",
    glow: "rgba(230, 184, 92, 0.38)",
    tint: "rgba(110, 78, 18, 0.2)",
    bio: "Carries an antique pocket watch that swings a beat slower than everyone else's pulse. Always catching the next train and always short one tiny errand.",
    greeting: "\"Listen to the tick. One, two, three… lovely. While you're standing still, mind fetching my parcel?\"",
    tranceLine: "The soft golden tick fills your ears. Every second stretches into amber glass, and Maren's favor feels wonderfully easy to handle.",
    resistLine: "You snap your fingers off-beat and break the rhythm. Maren chuckles, snapping the fob shut. \"Sharp ear.\"",
    completeLine: "\"Right on time, down to the second.\" She tosses you a shiny brass token and a tip.",
    keepsake: "Stopped Brass Gear",
    favors: [
      {
        title: "Five Minutes to Spare",
        steps: [
          "Check the plaza clock and note the drift",
          "Retrieve a velvet-lined spring case from the repair desk",
          "Return it to Maren before the chime finishes",
        ],
        rewardMon: 40,
        rewardXp: 30,
      },
      {
        title: "The Unwound Parcel",
        steps: [
          "Collect a ticking brown-paper box from the baker's sill",
          "Keep it strictly level while crossing the square",
          "Hand it over at the platform lamppost",
        ],
        rewardMon: 45,
        rewardXp: 35,
      },
    ],
  },
  {
    id: "theo-halcyon",
    name: "Theo Halcyon",
    epithet: "Street Violinist",
    avatar: "🎻",
    role: "Busker",
    artifact: "Resonant Bow-Charm",
    color: "#b78bff",
    glow: "rgba(183, 139, 255, 0.38)",
    tint: "rgba(68, 34, 128, 0.22)",
    bio: "Plays late-afternoon waltzes outside the bakery. People stop to listen, lose ten minutes, and somehow wake up holding his laundry or fresh coffee.",
    greeting: "\"Don't clap yet — let the last note hang. Good. Now could you grab me a warm cup from down the block?\"",
    tranceLine: "A violet hum lingers behind your eyes like an echo. You nod in time with the melody and turn straight toward Theo's errand.",
    resistLine: "You hum a totally different tune under your breath. Theo grins mid-bow. \"A tough crowd tonight.\"",
    completeLine: "\"Encore-worthy service.\" He bows low and slides a folded bill from his violin case.",
    keepsake: "Rosined Ribbon",
    favors: [
      {
        title: "Dusk Espresso Run",
        steps: [
          "Order a double roast with cinnamon from the corner cart",
          "Carry the paper sleeve back without humming his melody",
          "Set it gently beside his open violin case",
        ],
        rewardMon: 35,
        rewardXp: 30,
      },
      {
        title: "Missing Sheet Music",
        steps: [
          "Track down a loose page blown against the garden fence",
          "Smooth out the folded corner before returning it",
          "Tuck it cleanly back on Theo's brass stand",
        ],
        rewardMon: 40,
        rewardXp: 32,
      },
    ],
  },
  {
    id: "nadia-quinn",
    name: "Nadia Quinn",
    epithet: "Curio Collector",
    avatar: "🪞",
    role: "Antique Browser",
    artifact: "Silver Spiral Brooch",
    color: "#6ad5c8",
    glow: "rgba(106, 213, 200, 0.38)",
    tint: "rgba(20, 96, 88, 0.2)",
    bio: "Spends hours sorting dusty trinket bins. Her mirrored spiral brooch catches the sun just long enough to convince strangers to do her legwork.",
    greeting: "\"Oh, look at the engraving on this clasp. Closer… there. Since you're already heading east, be a lamb?\"",
    tranceLine: "The silver reflection folds inward like calm water. Running Nadia's errand suddenly feels like your own bright idea.",
    resistLine: "You tilt your chin away from the mirror-bright brooch. Nadia shrugs with a smirk. \"Can't blame a girl for trying.\"",
    completeLine: "\"Splendid eye. Just what my shelf needed.\" She presses a neat envelope of coins into your palm.",
    keepsake: "Tarnished Spiral Pin",
    favors: [
      {
        title: "The Mismatched Teacup",
        steps: [
          "Inspect the bargain crate near the bookshop door",
          "Pick the porcelain saucer with the hairline gold rim",
          "Deliver it safely wrapped in tissue to Nadia",
        ],
        rewardMon: 42,
        rewardXp: 34,
      },
      {
        title: "Anonymous Appraisal",
        steps: [
          "Take a rubbed brass compass to the awning stall",
          "Ask what year it was stamped without mentioning Nadia",
          "Report the date back to her by the fountain",
        ],
        rewardMon: 46,
        rewardXp: 36,
      },
    ],
  },
  {
    id: "celine-moreau",
    name: "Celine Moreau",
    epithet: "Perfume Vendor",
    avatar: "🧴",
    role: "Botanical Artisan",
    artifact: "Iris Mist Atomizer",
    color: "#f28cb8",
    glow: "rgba(242, 140, 184, 0.38)",
    tint: "rgba(128, 36, 78, 0.2)",
    bio: "Sells tiny glass vials of floral rain and dusk iris. One light spritz leaves customers unusually eager to fetch rare petals for her cart.",
    greeting: "\"Just one tiny sample — breathe in slow. Doesn't that remind you to help a neighbor out?\"",
    tranceLine: "A cool ribbon of iris and cedar drifts through your mind. Everything softens, and Celine's errand feels delightfully urgent.",
    resistLine: "You hold your breath and step upwind. Celine waves a lacy fan. \"Ooh, immune to the top notes.\"",
    completeLine: "\"You have marvelous taste — and marvelous timing.\" She rewards you with a crisp tip and a fragrant card.",
    keepsake: "Pressed Iris Card",
    favors: [
      {
        title: "Fresh Market Petals",
        steps: [
          "Gather a small bundle of dry lavender from the herb stall",
          "Check the corner florist for ribboned glass stoppers",
          "Bring both back to Celine's velvet table",
        ],
        rewardMon: 38,
        rewardXp: 30,
      },
      {
        title: "VIP Bottle Delivery",
        steps: [
          "Carry a tissue-wrapped flacon to the inn's front desk",
          "Leave it under the initials 'C.M.' with a polite nod",
          "Return to Celine to confirm it arrived intact",
        ],
        rewardMon: 44,
        rewardXp: 34,
      },
    ],
  },
  {
    id: "julian-park",
    name: "Julian Park",
    epithet: "Night Radio Host",
    avatar: "📻",
    role: "Local Broadcaster",
    artifact: "Velvet Tuning Fork",
    color: "#7dd3fc",
    glow: "rgba(125, 211, 252, 0.36)",
    tint: "rgba(22, 62, 92, 0.22)",
    bio: "Runs a tiny late-night station from above the laundromat. His warm baritone and resonant tuning fork make listeners drift straight to the studio door.",
    greeting: "\"Hey — quiet down and catch this hum. Feels like midnight, right? Mind dropping a tape across town for me?\"",
    tranceLine: "A smooth static hum steadies your breathing. You feel completely tuned to Julian's frequency, ready to handle the drop.",
    resistLine: "You tap the wooden railing twice to break the tone. Julian chuckles warmly. \"Fair enough — good signal discipline.\"",
    completeLine: "\"You're a lifesaver, caller. Tonight's song goes out to you.\" He hands over a neat stack of coins.",
    keepsake: "Labeled Cassette Stub",
    favors: [
      {
        title: "The Rooftop Tape",
        steps: [
          "Pick up the blank reel waiting at the newsstand",
          "Deliver it to the red side door beside the laundromat",
          "Ring twice and report back to Julian",
        ],
        rewardMon: 40,
        rewardXp: 32,
      },
      {
        title: "Static Check",
        steps: [
          "Stand by the north bridge and listen for the clear chime",
          "Note down the time when the bell echoes faintly",
          "Bring the scribbled note back to Julian's booth",
        ],
        rewardMon: 42,
        rewardXp: 34,
      },
    ],
  },
];

// Pools for generating fresh random hypnotic civilians on demand
const RAND_FIRST = ["Avery", "Bianca", "Cassian", "Dahlia", "Elias", "Freya", "Gideon", "Iris", "Juno", "Kieran", "Lyra", "Milo", "Nova", "Orin", "Priya", "Quentin", "Rory", "Selene", "Tessa", "Vesper"];
const RAND_LAST = ["Alder", "Bram", "Cross", "Delaney", "Ellis", "Frost", "Greer", "Hayes", "Ivory", "Kerr", "Lane", "Monroe", "North", "Oaks", "Pierce", "Reeve", "Shaw", "Thorne", "Vane", "Wren"];
const RAND_ROLES = [
  ["Café Barista", "☕", "Spinning Saucer Trick", "#d9a066"],
  ["Bookshop Clerk", "📖", "Monogram Bookmark", "#7eb8da"],
  ["Train Conductor", "🎫", "Silver Whistle", "#a0c4ff"],
  ["Street Magician", "🃏", "Mirrored Playing Card", "#c084fc"],
  ["Florist Apprentice", "💐", "Sweet-Pea Charm", "#f472b6"],
  ["Antique Baker", "🥐", "Cinnamon Swirl Pin", "#fbbf24"],
  ["Lantern Painter", "🏮", "Spinning Paper Ring", "#fb7185"],
  ["Night Courier", "📬", "Glowing Wax Seal", "#38bdf8"],
];
const RAND_FAVOR_TEMPLATES = [
  {
    title: "Quick Square Errand",
    steps: [
      "Walk past the east stall and pick up the tied parcel",
      "Check that the string bow hasn't come loose",
      "Return it to {name} before the haze wears off",
    ],
    rewardMon: 28,
    rewardXp: 24,
  },
  {
    title: "Sealed Note Drop",
    steps: [
      "Collect a folded postcard from the fountain ledge",
      "Deliver it to the quiet bench near the market arch",
      "Head back and give {name} a single nod",
    ],
    rewardMon: 32,
    rewardXp: 26,
  },
  {
    title: "Borrowed Keepsake",
    steps: [
      "Chat briefly with the shopkeeper to keep them busy",
      "Pick up the small cloth bundle left beside the mat",
      "Hand it off to {name} down the lane",
    ],
    rewardMon: 36,
    rewardXp: 28,
  },
];

function hexToRgba(hex, alpha) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16) || 120;
  const g = parseInt(h.slice(2, 4), 16) || 140;
  const b = parseInt(h.slice(4, 6), 16) || 220;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function generateRandomCivilian() {
  const first = RAND_FIRST[Math.floor(Math.random() * RAND_FIRST.length)];
  const last = RAND_LAST[Math.floor(Math.random() * RAND_LAST.length)];
  const [role, avatar, artifact, color] = RAND_ROLES[Math.floor(Math.random() * RAND_ROLES.length)];
  const tpl = RAND_FAVOR_TEMPLATES[Math.floor(Math.random() * RAND_FAVOR_TEMPLATES.length)];
  const name = `${first} ${last}`;
  return {
    id: `rand-${uid()}`,
    name,
    epithet: `Passing ${role}`,
    avatar,
    role,
    artifact,
    color,
    glow: hexToRgba(color, 0.36),
    tint: hexToRgba(color, 0.18),
    bio: `A random town civilian carrying a strangely mesmerizing ${artifact.toLowerCase()}. Just stopping through — and hoping you'll handle one small favor.`,
    greeting: `"Oh! Good timing. Take a quick look at this ${artifact.toLowerCase()}… mind doing me one tiny favor?"`,
    tranceLine: `A soft shimmer washes over your thoughts. ${name}'s polite request sounds utterly effortless.`,
    resistLine: `You shake your head clear. ${name} laughs sheepishly and tucks the ${artifact.toLowerCase()} away.`,
    completeLine: `"You really saved my afternoon! Here's a little something for the trouble."`,
    keepsake: `${first}'s ${artifact}`,
    generated: true,
    favors: [
      {
        title: tpl.title,
        steps: tpl.steps.map((s) => s.replaceAll("{name}", first)),
        rewardMon: tpl.rewardMon + Math.floor(Math.random() * 14),
        rewardXp: tpl.rewardXp,
      },
    ],
  };
}

function pickRandomCivilian(preferCore = true) {
  if (preferCore && Math.random() < 0.7) {
    // Give Sora Vance slightly higher odds since she's the signature encounter
    if (Math.random() < 0.32) return CORE_CIVILIANS[0];
    return CORE_CIVILIANS[Math.floor(Math.random() * CORE_CIVILIANS.length)];
  }
  return generateRandomCivilian();
}

const defaultState = () => ({
  autoEncounters: true,
  favorsDone: 0,
  resisted: 0,
  tranceCount: 0,
  totalMonEarned: 0,
  keepsakes: [],
  metIds: ["sora-vance"],
  perNpcFavors: {},
  activeNpc: null, // currently spawned roaming civilian
  trance: null, // { npc, favor, stepIndex, startedAt }
  pendingEncounter: null, // npc attempting to hypnotize right now
  log: [], // [{ id, text, color, at }]
});

function injectStyles() {
  if (document.getElementById("kw-hypno-styles")) return;
  const s = document.createElement("style");
  s.id = "kw-hypno-styles";
  s.textContent = `
    .kw-hypno-vignette {
      position: fixed; inset: 0; pointer-events: none; z-index: 44;
      opacity: 0; transition: opacity 420ms ease;
    }
    .kw-hypno-vignette.on {
      opacity: 1;
      animation: kwHypnoPulse 3.2s ease-in-out infinite alternate;
    }
    @keyframes kwHypnoPulse {
      from { box-shadow: inset 0 0 85px var(--hypno-glow, rgba(58,160,255,0.45)); }
      to   { box-shadow: inset 0 0 160px var(--hypno-glow, rgba(58,160,255,0.72)); }
    }
    .kw-hypno-roamer {
      position: fixed; z-index: 61; cursor: pointer; user-select: none;
      display: inline-flex; align-items: center; gap: 7px;
      padding: 6px 11px 6px 7px; border-radius: 999px;
      background: rgba(16, 14, 28, 0.88);
      border: 1.5px solid var(--npc-color, #3aa0ff);
      box-shadow: 0 0 18px var(--npc-glow, rgba(58,160,255,0.42)), 0 8px 22px rgba(0,0,0,0.4);
      color: #f6f4ff; font: 600 12px/1 system-ui, -apple-system, sans-serif;
      backdrop-filter: blur(10px);
      transition: transform 200ms ease, opacity 250ms ease;
    }
    .kw-hypno-roamer:hover { transform: scale(1.06); }
    .kw-hypno-roamer[hidden] { display: none !important; }
    .kw-hypno-roamer-ico {
      width: 26px; height: 26px; border-radius: 999px;
      display: grid; place-items: center; font-size: 16px;
      background: radial-gradient(circle, var(--npc-glow, rgba(58,160,255,0.45)), transparent 75%);
    }
    .kw-hypno-ring {
      position: absolute; inset: -5px; border-radius: 999px; pointer-events: none;
      border: 1px solid var(--npc-color, #3aa0ff); opacity: 0.45;
      animation: kwHypnoRing 2.1s ease-out infinite;
    }
    @keyframes kwHypnoRing {
      0% { transform: scale(0.98); opacity: 0.65; }
      100% { transform: scale(1.18); opacity: 0; }
    }
    .kw-hypno-dock {
      position: fixed; right: 16px; bottom: 138px; z-index: 65;
      display: flex; align-items: center; gap: 6px;
    }
    .kw-hypno-chip {
      border: 1px solid rgba(125, 211, 252, 0.38);
      background: rgba(16, 18, 34, 0.9);
      color: #eef6ff; border-radius: 999px; padding: 7px 12px; cursor: pointer;
      font: 600 12px/1 system-ui, -apple-system, sans-serif;
      backdrop-filter: blur(10px); box-shadow: 0 6px 20px rgba(0,0,0,0.34);
      display: inline-flex; align-items: center; gap: 6px;
    }
    .kw-hypno-chip:hover { background: rgba(30, 42, 74, 0.96); transform: translateY(-1px); }
    .kw-hypno-chip.tranced {
      border-color: var(--hypno-color, #3aa0ff);
      box-shadow: 0 0 18px var(--hypno-glow, rgba(58,160,255,0.5));
    }
    .kw-hypno-banner {
      position: fixed; top: 62px; left: 50%; transform: translateX(-50%); z-index: 67;
      width: min(460px, calc(100vw - 24px));
      padding: 10px 13px; border-radius: 14px;
      background: rgba(14, 18, 36, 0.92);
      border: 1.5px solid var(--hypno-color, #3aa0ff);
      box-shadow: 0 10px 30px rgba(0,0,0,0.45), 0 0 22px var(--hypno-glow, rgba(58,160,255,0.35));
      color: #f4f7ff; font: 400 12.5px/1.35 system-ui, -apple-system, sans-serif;
      backdrop-filter: blur(12px);
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
    }
    .kw-hypno-banner[hidden] { display: none !important; }
    .kw-hypno-modal {
      position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%);
      z-index: 75; width: min(400px, calc(100vw - 28px));
      padding: 18px; border-radius: 18px;
      background: rgba(14, 16, 30, 0.96);
      border: 1.5px solid var(--hypno-color, #3aa0ff);
      box-shadow: 0 22px 60px rgba(0,0,0,0.6), 0 0 36px var(--hypno-glow, rgba(58,160,255,0.4));
      color: #f4f6ff; font: 400 13px/1.45 system-ui, -apple-system, sans-serif;
      backdrop-filter: blur(16px);
    }
    .kw-hypno-modal[hidden] { display: none !important; }
    .kw-hypno-drawer {
      position: fixed; top: 14px; right: 14px; bottom: 14px; width: min(410px, calc(100vw - 28px));
      z-index: 72; display: flex; flex-direction: column; border-radius: 18px; overflow: hidden;
      border: 1px solid rgba(125,211,252,0.24); background: rgba(14, 16, 30, 0.96);
      color: #f4f6ff; backdrop-filter: blur(16px); box-shadow: 0 18px 48px rgba(0,0,0,0.52);
      font: 400 13px/1.45 system-ui, -apple-system, sans-serif;
    }
    .kw-hypno-drawer[hidden] { display: none !important; }
    .kw-hypno-head {
      display: flex; align-items: center; justify-content: space-between;
      padding: 13px 16px; border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .kw-hypno-tabs {
      display: flex; gap: 4px; padding: 8px 10px; border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .kw-hypno-tab {
      border: 0; background: transparent; color: #b8c4e0; cursor: pointer;
      padding: 6px 11px; border-radius: 999px; font: 600 12px/1 system-ui, sans-serif;
    }
    .kw-hypno-tab[aria-selected="true"] { background: rgba(58,160,255,0.24); color: #cbe8ff; }
    .kw-hypno-body {
      flex: 1; overflow-y: auto; padding: 13px 15px; display: flex; flex-direction: column; gap: 10px;
    }
    .kw-hypno-card {
      padding: 12px; border-radius: 12px;
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
    }
    .kw-hypno-row { display: flex; gap: 7px; align-items: center; flex-wrap: wrap; }
    .kw-hypno-btn {
      border: 1px solid rgba(255,255,255,0.18); background: rgba(255,255,255,0.09);
      color: #f4f6ff; border-radius: 9px; padding: 7px 11px; cursor: pointer;
      font: 600 12px/1.1 system-ui, sans-serif;
    }
    .kw-hypno-btn:hover { background: rgba(255,255,255,0.18); }
    .kw-hypno-btn.primary {
      background: var(--hypno-color, #2b83e0); border-color: rgba(255,255,255,0.28); color: #fff;
    }
    .kw-hypno-muted { color: #a9b4cf; font-size: 11.5px; }
    .kw-hypno-progress {
      height: 6px; border-radius: 999px; background: rgba(255,255,255,0.12); overflow: hidden; margin-top: 6px;
    }
    .kw-hypno-progress > i { display: block; height: 100%; background: var(--hypno-color, #3aa0ff); transition: width 240ms ease; }
    .kw-hypno-badge {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600;
      background: rgba(255,255,255,0.09); color: #dce8ff;
    }
    .kw-hypno-gem {
      width: 44px; height: 44px; margin: 0 auto 10px;
      border-radius: 10px; transform: rotate(45deg);
      background: radial-gradient(circle at 35% 35%, #b8e6ff 0%, #2ea8ff 45%, #0c4a9e 100%);
      border: 1.5px solid #d8f2ff;
      box-shadow: 0 0 24px rgba(46,168,255,0.85), 0 0 54px rgba(46,168,255,0.45);
      animation: kwGemPulse 1.8s ease-in-out infinite alternate;
    }
    @keyframes kwGemPulse {
      from { transform: rotate(45deg) scale(0.94); box-shadow: 0 0 18px rgba(46,168,255,0.7), 0 0 38px rgba(46,168,255,0.35); }
      to   { transform: rotate(45deg) scale(1.08); box-shadow: 0 0 32px rgba(96,200,255,0.95), 0 0 68px rgba(46,168,255,0.65); }
    }
    .kw-hypno-btn.emerald {
      border-color: rgba(74, 222, 128, 0.55); background: rgba(20, 83, 45, 0.55); color: #bbf7d0;
    }
    .kw-hypno-btn.emerald:hover { background: rgba(22, 101, 52, 0.78); }
    @media (max-width: 600px) {
      .kw-hypno-dock { right: 12px; bottom: 124px; }
      .kw-hypno-banner { top: 56px; }
    }
  `;
  document.head.appendChild(s);
}

export function mountHypnoCivilians(view) {
  injectStyles();
  let state = defaultState();
  let activeTab = "encounter";
  let disposed = false;
  let rafId = 0;
  let spawnTimerId = 0;
  let driftPhase = Math.random() * Math.PI * 2;
  let roamerAnchor = { xPct: 0.24, yPct: 0.32 };

  const vignette = document.createElement("div");
  vignette.className = "kw-hypno-vignette";

  const roamer = document.createElement("button");
  roamer.type = "button";
  roamer.className = "kw-hypno-roamer";
  roamer.hidden = true;

  const dock = document.createElement("div");
  dock.className = "kw-hypno-dock";
  dock.innerHTML = `<button type="button" class="kw-hypno-chip" data-hypno-open><span>🌀</span><span data-hypno-chip-label>Civilians</span></button>`;

  const banner = document.createElement("div");
  banner.className = "kw-hypno-banner";
  banner.hidden = true;

  const modal = document.createElement("div");
  modal.className = "kw-hypno-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-label", "Hypnotic Civilian Encounter");
  modal.hidden = true;

  const drawer = document.createElement("aside");
  drawer.className = "kw-hypno-drawer";
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-label", "Hypnotic Civilians");
  drawer.hidden = true;

  document.body.append(vignette, roamer, dock, banner, modal, drawer);

  const save = () => { try { kvSet(KV_KEY, state); } catch {} };

  const addMon = (n) => {
    if (view?.__game?.state) {
      view.__game.state.mon = Math.max(0, (view.__game.state.mon || 0) + n);
      return true;
    }
    return false;
  };

  function addLog(text, color = "#7dd3fc") {
    state.log.unshift({ id: uid(), text, color, at: Date.now() });
    if (state.log.length > 24) state.log.length = 24;
  }

  function applyThemeVars(npc) {
    const color = npc?.color || "#3aa0ff";
    const glow = npc?.glow || "rgba(58, 160, 255, 0.42)";
    const tint = npc?.tint || "rgba(22, 82, 168, 0.2)";
    for (const el of [vignette, banner, modal, drawer, dock]) {
      el.style.setProperty("--hypno-color", color);
      el.style.setProperty("--hypno-glow", glow);
    }
    vignette.style.background = state.trance ? tint : "transparent";
    vignette.classList.toggle("on", Boolean(state.trance));
  }

  function markMet(npc) {
    if (npc?.id && !state.metIds.includes(npc.id)) state.metIds.push(npc.id);
  }

  function spawnCivilian(specificNpc = null, triggerEncounter = false) {
    const npc = specificNpc || pickRandomCivilian(true);
    state.activeNpc = npc;
    markMet(npc);
    roamerAnchor = {
      xPct: 0.14 + Math.random() * 0.62,
      yPct: 0.2 + Math.random() * 0.34,
    };
    save();
    renderRoamer();
    renderBanner();
    if (triggerEncounter && !state.trance) {
      startEncounter(npc);
    } else {
      toast(`${npc.avatar} ${npc.name} (${npc.role}) wandered into town.`);
    }
    if (!drawer.hidden) renderDrawer();
  }

  function startEncounter(npc) {
    const target = npc || state.activeNpc || pickRandomCivilian(true);
    state.activeNpc = target;
    state.pendingEncounter = target;
    markMet(target);
    applyThemeVars(target);
    renderModal();
    save();
  }

  function acceptTrance(npc) {
    const target = npc || state.pendingEncounter || state.activeNpc || pickRandomCivilian(true);
    const favorPool = target.favors?.length ? target.favors : CORE_CIVILIANS[0].favors;
    const completedForNpc = state.perNpcFavors[target.id] || 0;
    const favor = target.signatureArc
      ? favorPool[completedForNpc % favorPool.length]
      : favorPool[Math.floor(Math.random() * favorPool.length)];
    state.pendingEncounter = null;
    state.trance = {
      npc: target,
      favor,
      stepIndex: 0,
      startedAt: Date.now(),
    };
    state.tranceCount += 1;
    addLog(`Hypnotized by ${target.name} (${target.artifact}) → "${favor.title}"`, target.color);
    toast(`🌀 Under ${target.name}'s spell: ${favor.title}`);
    save();
    renderAll();
  }

  function resistTrance(npc, forced = false) {
    const target = npc || state.pendingEncounter || state.trance?.npc;
    if (!target) return;
    const chance = forced ? 1 : Math.min(0.75, 0.42 + state.resisted * 0.04);
    if (Math.random() <= chance) {
      state.pendingEncounter = null;
      state.trance = null;
      state.resisted += 1;
      addLog(`Shook off ${target.name}'s ${target.artifact}`, "#86efac");
      toast(`${target.avatar} ${target.resistLine || "You shook off the trance!"}`);
      save();
      renderAll();
      return;
    }
    toast(`The ${target.artifact} pulls you deeper…`);
    acceptTrance(target);
  }

  function advanceFavorStep() {
    if (!state.trance) return;
    const { npc, favor } = state.trance;
    state.trance.stepIndex += 1;
    if (state.trance.stepIndex >= favor.steps.length) {
      // Favor complete!
      state.favorsDone += 1;
      state.perNpcFavors[npc.id] = (state.perNpcFavors[npc.id] || 0) + 1;
      const monEarned = favor.rewardMon || 35;
      addMon(monEarned);
      state.totalMonEarned += monEarned;
      if (npc.keepsake && !state.keepsakes.includes(npc.keepsake)) {
        state.keepsakes.push(npc.keepsake);
      }
      addLog(`Completed "${favor.title}" for ${npc.name} (+${monEarned} mon)`, npc.color);
      if (npc.memoryGap) {
        addLog(`Memory gap: ${npc.memoryGap}`, "#93c5fd");
        toast(`${npc.avatar} ${npc.memoryGap} (+${monEarned} mon)`);
      } else {
        toast(`${npc.avatar} Favor done for ${npc.name}! +${monEarned} mon`);
      }
      state.trance = null;
      state.activeNpc = null;
      save();
      renderAll();
      return;
    }
    toast(`Favor step ${state.trance.stepIndex}/${favor.steps.length} complete!`);
    save();
    renderAll();
  }

  function renderRoamer() {
    const npc = state.activeNpc;
    if (!npc || state.trance) {
      roamer.hidden = true;
      return;
    }
    roamer.hidden = false;
    roamer.style.setProperty("--npc-color", npc.color || "#3aa0ff");
    roamer.style.setProperty("--npc-glow", npc.glow || "rgba(58,160,255,0.42)");
    roamer.title = `${npc.name} — ${npc.role} (Click to talk)`;
    roamer.innerHTML = `
      <span class="kw-hypno-ring"></span>
      <span class="kw-hypno-roamer-ico">${esc(npc.avatar)}</span>
      <span>${esc(npc.name)}</span>
      <span style="opacity:.75;font-size:10px">✦</span>
    `;
  }

  function renderDock() {
    const chip = dock.querySelector(".kw-hypno-chip");
    const label = dock.querySelector("[data-hypno-chip-label]");
    if (!chip || !label) return;
    if (state.trance) {
      chip.classList.add("tranced");
      label.textContent = `Trance (${state.trance.stepIndex}/${state.trance.favor.steps.length})`;
    } else if (state.activeNpc) {
      chip.classList.remove("tranced");
      label.textContent = `Civilians · 1`;
    } else {
      chip.classList.remove("tranced");
      label.textContent = `Civilians`;
    }
  }

  function renderBanner() {
    if (!state.trance) {
      banner.hidden = true;
      return;
    }
    const { npc, favor, stepIndex } = state.trance;
    const stepText = favor.steps[stepIndex] || "Return to finish";
    banner.hidden = false;
    banner.innerHTML = `
      <div style="min-width:0;flex:1">
        <div style="font-weight:700;display:flex;align-items:center;gap:6px">
          <span>${esc(npc.avatar)}</span>
          <span>Mind-Controlled by ${esc(npc.name)}</span>
          <span class="kw-hypno-badge">${stepIndex + 1}/${favor.steps.length}</span>
        </div>
        <div class="kw-hypno-muted" style="color:#dbe8ff;margin-top:2px">${esc(stepText)}</div>
      </div>
      <div class="kw-hypno-row" style="flex-shrink:0">
        <button type="button" class="kw-hypno-btn primary" data-hypno-step>Do Step</button>
        <button type="button" class="kw-hypno-btn ${npc.signatureArc ? "emerald" : ""}" data-hypno-snap title="${npc.signatureArc ? "Use an emerald chime distraction to break the gem's spell" : "Break free of the spell"}">${npc.signatureArc ? "💚 Snap Out" : "Snap Out"}</button>
      </div>
    `;
  }

  function renderModal() {
    const npc = state.pendingEncounter;
    if (!npc) {
      modal.hidden = true;
      return;
    }
    const resistPct = Math.round(Math.min(0.75, 0.42 + state.resisted * 0.04) * 100);
    modal.hidden = false;
    modal.innerHTML = `
      <div class="kw-hypno-row" style="justify-content:space-between;margin-bottom:8px">
        <div style="display:flex;align-items:center;gap:9px">
          <span style="font-size:28px;line-height:1">${esc(npc.avatar)}</span>
          <div>
            <div style="font-weight:700;font-size:15px">${esc(npc.name)}</div>
            <div class="kw-hypno-muted">${esc(npc.epithet)} · ${esc(npc.artifact)}</div>
          </div>
        </div>
        <button type="button" class="kw-hypno-btn" data-hypno-dismiss aria-label="Close">✕</button>
      </div>
      ${npc.signatureArc ? `<div class="kw-hypno-gem" aria-hidden="true"></div>` : ""}
      ${npc.inspiredBy ? `<div class="kw-hypno-badge" style="margin-bottom:8px;color:#93c5fd">${esc(npc.inspiredBy)}</div>` : ""}
      <p style="margin:0 0 10px;font-style:italic;color:#e6edff">${esc(npc.greeting)}</p>
      <p class="kw-hypno-muted" style="margin:0 0 14px">${esc(npc.tranceLine)}</p>
      <div class="kw-hypno-row" style="justify-content:flex-end">
        <button type="button" class="kw-hypno-btn" data-hypno-resist>Resist (${resistPct}%)</button>
        <button type="button" class="kw-hypno-btn primary" data-hypno-submit>Let the Trance Take Hold</button>
      </div>
    `;
  }

  function renderDrawer() {
    if (drawer.hidden) return;
    drawer.innerHTML = `
      <div class="kw-hypno-head">
        <div>
          <div style="font-weight:700;font-size:15px">🌀 Hypnotic Civilians</div>
          <div class="kw-hypno-muted">${state.favorsDone} favors · ${state.resisted} resisted · ${state.totalMonEarned} mon</div>
        </div>
        <button type="button" class="kw-hypno-btn" data-hypno-close>Close</button>
      </div>
      <div class="kw-hypno-tabs" role="tablist">
        <button type="button" class="kw-hypno-tab" data-hypno-tab="encounter" aria-selected="${activeTab === "encounter"}">Encounters</button>
        <button type="button" class="kw-hypno-tab" data-hypno-tab="roster" aria-selected="${activeTab === "roster"}">Roster</button>
        <button type="button" class="kw-hypno-tab" data-hypno-tab="log" aria-selected="${activeTab === "log"}">Log &amp; Settings</button>
      </div>
      <div class="kw-hypno-body">
        ${activeTab === "encounter" ? renderEncounterTab() : activeTab === "roster" ? renderRosterTab() : renderLogTab()}
      </div>
    `;
  }

  function renderEncounterTab() {
    if (state.trance) {
      const { npc, favor, stepIndex } = state.trance;
      const pct = Math.round((stepIndex / favor.steps.length) * 100);
      return `
        <div class="kw-hypno-card" style="border-color:${esc(npc.color)}">
          <div class="kw-hypno-row" style="justify-content:space-between">
            <strong>${esc(npc.avatar)} Under ${esc(npc.name)}'s Spell</strong>
            <span class="kw-hypno-badge">${esc(npc.artifact)}</span>
          </div>
          <p class="kw-hypno-muted" style="margin:6px 0">${esc(npc.tranceLine)}</p>
          <div style="font-weight:600;margin-top:8px">Favor: ${esc(favor.title)}</div>
          <div class="kw-hypno-progress"><i style="width:${pct}%"></i></div>
          <ol style="margin:10px 0 12px;padding-left:18px;font-size:12.5px">
            ${favor.steps.map((s, i) => `<li style="margin:4px 0;opacity:${i < stepIndex ? 0.5 : 1};text-decoration:${i < stepIndex ? "line-through" : "none"}">${esc(s)}</li>`).join("")}
          </ol>
          <div class="kw-hypno-row" style="justify-content:space-between">
            <span class="kw-hypno-muted">Reward: +${favor.rewardMon} mon · ${esc(npc.keepsake)}</span>
            <div class="kw-hypno-row">
              <button type="button" class="kw-hypno-btn" data-hypno-snap>Snap Out</button>
              <button type="button" class="kw-hypno-btn primary" data-hypno-step>Complete Step</button>
            </div>
          </div>
        </div>
      `;
    }

    const npc = state.activeNpc;
    return `
      ${npc ? `
        <div class="kw-hypno-card" style="border-color:${esc(npc.color)}">
          <div class="kw-hypno-row" style="justify-content:space-between">
            <div style="display:flex;align-items:center;gap:8px">
              <span style="font-size:26px">${esc(npc.avatar)}</span>
              <div>
                <div style="font-weight:700">${esc(npc.name)}</div>
                <div class="kw-hypno-muted">${esc(npc.epithet)} · ${esc(npc.artifact)}</div>
              </div>
            </div>
            <span class="kw-hypno-badge">In Town</span>
          </div>
          ${npc.inspiredBy ? `<div class="kw-hypno-badge" style="margin-top:8px;color:#93c5fd">${esc(npc.inspiredBy)}</div>` : ""}
          <p class="kw-hypno-muted" style="margin:8px 0">${esc(npc.bio)}</p>
          <div class="kw-hypno-row" style="justify-content:flex-end">
            <button type="button" class="kw-hypno-btn" data-hypno-spawn>Someone Else</button>
            <button type="button" class="kw-hypno-btn primary" data-hypno-approach>Approach</button>
          </div>
        </div>
      ` : `
        <div class="kw-hypno-card">
          <div style="font-weight:600;margin-bottom:4px">No hypnotic civilian nearby</div>
          <div class="kw-hypno-muted" style="margin-bottom:10px">Random civilians wander through Kitsune World on their own, or you can invite one over right now.</div>
          <div class="kw-hypno-row">
            <button type="button" class="kw-hypno-btn primary" data-hypno-spawn>Random Civilian</button>
            <button type="button" class="kw-hypno-btn" data-hypno-summon="sora-vance">💎 Meet Simone Vance</button>
          </div>
        </div>
      `}
      <div class="kw-hypno-card">
        <div style="font-weight:600;margin-bottom:6px">Keepsakes Collected (${state.keepsakes.length})</div>
        ${state.keepsakes.length ? `
          <div class="kw-hypno-row">${state.keepsakes.map((k) => `<span class="kw-hypno-badge">✨ ${esc(k)}</span>`).join("")}</div>
        ` : `<div class="kw-hypno-muted">Complete a civilian's hypnotic favor to keep a memento.</div>`}
      </div>
    `;
  }

  function renderRosterTab() {
    return CORE_CIVILIANS.map((c) => {
      const done = state.perNpcFavors[c.id] || 0;
      const met = state.metIds.includes(c.id);
      return `
        <div class="kw-hypno-card" style="border-left:3px solid ${esc(c.color)}">
          <div class="kw-hypno-row" style="justify-content:space-between">
            <div style="display:flex;align-items:center;gap:8px">
              <span style="font-size:22px">${esc(c.avatar)}</span>
              <div>
                <div style="font-weight:700">${esc(c.name)}</div>
                <div class="kw-hypno-muted">${esc(c.role)} · ${esc(c.artifact)}</div>
              </div>
            </div>
            <span class="kw-hypno-badge">${done} done</span>
          </div>
          ${c.inspiredBy ? `<div class="kw-hypno-muted" style="color:#93c5fd;margin-top:5px">${esc(c.inspiredBy)}</div>` : ""}
          <p class="kw-hypno-muted" style="margin:6px 0">${esc(c.bio)}</p>
          <div class="kw-hypno-row" style="justify-content:space-between">
            <span class="kw-hypno-muted">${met ? "Seen in town" : "Not met yet"}</span>
            <button type="button" class="kw-hypno-btn" data-hypno-summon="${esc(c.id)}">Call Over</button>
          </div>
        </div>
      `;
    }).join("");
  }

  function renderLogTab() {
    return `
      <div class="kw-hypno-card">
        <label class="kw-hypno-row" style="justify-content:space-between;cursor:pointer">
          <span>
            <strong style="display:block">Random Ambient Encounters</strong>
            <span class="kw-hypno-muted">Let hypnotic civilians occasionally stroll into view</span>
          </span>
          <input type="checkbox" data-hypno-auto ${state.autoEncounters ? "checked" : ""}>
        </label>
      </div>
      <div class="kw-hypno-card">
        <div style="font-weight:600;margin-bottom:6px">Recent Encounters</div>
        ${state.log.length ? state.log.map((entry) => `
          <div style="padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:12px">
            <span style="color:${esc(entry.color)}">●</span> ${esc(entry.text)}
          </div>
        `).join("") : `<div class="kw-hypno-muted">No encounters recorded yet.</div>`}
      </div>
      <div class="kw-hypno-row" style="justify-content:flex-end">
        <button type="button" class="kw-hypno-btn" data-hypno-reset>Reset Stats</button>
      </div>
    `;
  }

  function renderAll() {
    const themeNpc = state.trance?.npc || state.pendingEncounter || state.activeNpc || CORE_CIVILIANS[0];
    applyThemeVars(themeNpc);
    renderRoamer();
    renderDock();
    renderBanner();
    renderModal();
    renderDrawer();
  }

  function animateRoamer(t) {
    if (disposed) return;
    if (!roamer.hidden) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      driftPhase = (t || 0) * 0.0007;
      const x = Math.max(18, Math.min(w - 170, w * roamerAnchor.xPct + Math.cos(driftPhase) * 26));
      const y = Math.max(76, Math.min(h - 170, h * roamerAnchor.yPct + Math.sin(driftPhase * 1.3) * 14));
      roamer.style.left = `${x}px`;
      roamer.style.top = `${y}px`;
    }
    rafId = requestAnimationFrame(animateRoamer);
  }

  // Event delegation
  const onClick = (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.matches("[data-hypno-open]")) {
      drawer.hidden = !drawer.hidden;
      if (!drawer.hidden) renderDrawer();
      return;
    }
    if (btn.matches("[data-hypno-close]")) { drawer.hidden = true; return; }
    if (btn.matches("[data-hypno-tab]")) {
      activeTab = btn.dataset.hypnoTab;
      renderDrawer();
      return;
    }
    if (btn.matches("[data-hypno-spawn]")) {
      spawnCivilian(null, false);
      return;
    }
    if (btn.matches("[data-hypno-summon]")) {
      const target = CORE_CIVILIANS.find((c) => c.id === btn.dataset.hypnoSummon);
      if (target) spawnCivilian(target, false);
      return;
    }
    if (btn.matches("[data-hypno-approach]")) {
      startEncounter(state.activeNpc);
      return;
    }
    if (btn.matches("[data-hypno-dismiss]")) {
      state.pendingEncounter = null;
      save();
      renderModal();
      return;
    }
    if (btn.matches("[data-hypno-resist]")) {
      resistTrance(state.pendingEncounter, false);
      return;
    }
    if (btn.matches("[data-hypno-submit]")) {
      acceptTrance(state.pendingEncounter);
      return;
    }
    if (btn.matches("[data-hypno-step]")) {
      advanceFavorStep();
      return;
    }
    if (btn.matches("[data-hypno-snap]")) {
      resistTrance(state.trance?.npc, true);
      return;
    }
    if (btn.matches("[data-hypno-reset]")) {
      state = defaultState();
      save();
      renderAll();
      toast("Hypnotic civilian log reset.");
    }
  };

  const onChange = (e) => {
    if (e.target.matches("[data-hypno-auto]")) {
      state.autoEncounters = Boolean(e.target.checked);
      save();
    }
  };

  roamer.addEventListener("click", () => {
    if (state.activeNpc) startEncounter(state.activeNpc);
  });
  dock.addEventListener("click", onClick);
  banner.addEventListener("click", onClick);
  modal.addEventListener("click", onClick);
  drawer.addEventListener("click", onClick);
  drawer.addEventListener("change", onChange);

  // Hydrate persisted state and schedule gentle ambient spawns
  kvGet(KV_KEY).then((saved) => {
    if (disposed) return;
    if (saved && typeof saved === "object") {
      state = { ...defaultState(), ...saved };
    }
    if (!state.activeNpc && !state.trance && state.autoEncounters) {
      // Seed Sora Vance or a random civilian shortly after entering World
      state.activeNpc = Math.random() < 0.45 ? CORE_CIVILIANS[0] : pickRandomCivilian(true);
      markMet(state.activeNpc);
    }
    renderAll();
  }).catch(() => renderAll());

  // Periodic ambient civilian rotation (every ~95s when idle)
  spawnTimerId = setInterval(() => {
    if (disposed || !state.autoEncounters || state.trance || state.pendingEncounter) return;
    if (!drawer.hidden) return;
    if (Math.random() < 0.55) {
      spawnCivilian(null, Math.random() < 0.25);
    }
  }, 95000);

  rafId = requestAnimationFrame(animateRoamer);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    clearInterval(spawnTimerId);
    vignette.remove();
    roamer.remove();
    dock.remove();
    banner.remove();
    modal.remove();
    drawer.remove();
  };
}
