// Cloning-Power NPCs for Kitsune World
// Adds roaming NPCs who can split into live floating duplicates across the
// screen, run "Spot the Original" challenges, and merge back together.
//
// Mounts cleanly alongside requested-features.js, world-expansion.js, and
// hypno-civilians.js without modifying the prebuilt world.bundle.js.

import { esc, toast, uid } from "../util.js";
import { kvGet, kvSet } from "../store.js";

const KV_KEY = "world_clone_npcs_v1";
const MAX_CLONES = 6;

// Core named cloning-power NPCs
const CLONE_NPCS = [
  {
    id: "juno-halstead",
    name: "Dr. Juno Halstead",
    epithet: "The Mirror-Cell Geneticist",
    avatar: "🧬",
    role: "Rogue Bio-Alchemist",
    power: "Mitosis Split",
    color: "#2dd4bf",
    glow: "rgba(45, 212, 191, 0.48)",
    tint: "rgba(13, 148, 136, 0.18)",
    maxSplits: 5,
    tell: "The real Juno wears a faint teal hairpin pulse instead of a cold static sheen.",
    bio: "A sleepless geneticist carrying a cracked glass helix vial. Whenever she needs an extra pair of hands—or wants to slip past the town guard—she divides cleanly into numbered copies who immediately start arguing over lab notes.",
    splitLines: [
      "\"Cell division complete! Copy #N, go hold my coffee.\"",
      "\"Two Junos are better than one. Three is a committee.\"",
      "\"Don't panic—only the original remembers where I hid the key.\"",
    ],
    cloneQuips: [
      "\"I'm Copy #N. I have all her memories, minus the patience.\"",
      "\"Wait… did I just blink out of sync with the original?\"",
      "\"Technically we're all authentic if you squint.\"",
    ],
    mergeLine: "\"Recombining! Whew—always feels like popping your knuckles in four dimensions.\"",
    winLine: "\"Sharp eyes! You spotted the original before my own copies agreed who it was.\"",
    missLine: "\"Poof! Just a spare mitosis twin. Try tracking the one who glows warmer.\"",
    keepsake: "Teal Helix Vial",
  },
  {
    id: "sable-echo",
    name: "Sable",
    epithet: "The Afterimage Acrobat",
    avatar: "🪞",
    role: "Rooftop Runner",
    power: "Afterimage Echo",
    color: "#a78bfa",
    glow: "rgba(167, 139, 250, 0.50)",
    tint: "rgba(91, 33, 182, 0.18)",
    maxSplits: 5,
    tell: "Only the true Sable breathes at a steady rhythm; her echoes flicker ever so slightly.",
    bio: "A silver-haired street acrobat who vaults across lantern wires so fast her shadow refuses to catch up—splitting into mischievous mirror-twins that finish her flips in opposite directions.",
    splitLines: [
      "\"Catch me if you can—no, seriously, pick a Sable!\"",
      "\"Left flank, right flank, rooftop! That's how you make an entrance.\"",
      "\"My echo just winked at me. Rude.\"",
    ],
    cloneQuips: [
      "\"Boo! Just an afterimage with great posture.\"",
      "\"Sable's real body is already three steps ahead of you.\"",
      "\"I only exist for the applause.\"",
    ],
    mergeLine: "\"Snap—all back in one shadow. Clean landing.\"",
    winLine: "\"Nice catch! Most folks chase the flashiest echo all the way to the bridge.\"",
    missLine: "\"Ha! Nothing but moonlight and momentum.\"",
    keepsake: "Silver Mirror Feather",
  },
  {
    id: "kuroha-ren",
    name: "Kuroha Ren",
    epithet: "The Paper-Double Master",
    avatar: "🪭",
    role: "Shrine Origami Artisan",
    power: "Shikigami Fold",
    color: "#f59e0b",
    glow: "rgba(245, 158, 11, 0.46)",
    tint: "rgba(180, 83, 9, 0.17)",
    maxSplits: 6,
    tell: "The original Ren holds a gold seal glint; paper doubles drift with crisp dry edges.",
    bio: "A wry shrine craftsman who folds talisman slips between his fingers and blows them awake. Each fluttering sheet unfolds into a polite, slightly sarcastic replica of Ren ready to sweep, brew tea, or prank tourists.",
    splitLines: [
      "\"One breath, one crease—welcome to the family, little double.\"",
      "\"I needed five helpers for the market rush. Folding them was faster than hiring.\"",
      "\"Mind the rain! My copies get grumpy when damp.\"",
    ],
    cloneQuips: [
      "\"Careful, I'm only two-ply and easily offended.\"",
      "\"I was folded from the good mulberry paper.\"",
      "\"Tell the master I'm taking a tea break.\"",
    ],
    mergeLine: "*rustle—* The replicas collapse into neat golden squares and tuck into his sleeve.",
    winLine: "\"Impressive eye. You didn't let the talismans fool you.\"",
    missLine: "\"Just crisp paper and a puff of ink! Look closer.\"",
    keepsake: "Gilded Origami Seal",
  },
  {
    id: "vespa-vance",
    name: "Vespa Vance",
    epithet: "The Hive-Choir Twin",
    avatar: "🐝",
    role: "Street Busker",
    power: "Harmonic Multiplication",
    color: "#f472b6",
    glow: "rgba(244, 114, 182, 0.48)",
    tint: "rgba(157, 23, 77, 0.18)",
    maxSplits: 5,
    tell: "The original Vespa hits the warm root note; her doubles ring a half-step bright.",
    bio: "A charismatic singer who refuses to perform solo. One hummed chord from her throat peels off glowing doppelgängers who harmonize in four-part canon and finish each other's sentences across the square.",
    splitLines: [
      "\"One, two, three—sopranos on the left, altos on the right!\"",
      "\"Why hire a choir when I can just divide on the chorus?\"",
      "\"Keep up with the tempo, duplicates!\"",
    ],
    cloneQuips: [
      "\"We're technically the backing vocals, though I think I'm the lead.\"",
      "\"La—la—wait, that was the other Vespa's cue.\"",
      "\"Don't pop me before the bridge!\"",
    ],
    mergeLine: "\"And—cut!\" Every duplicate snaps back into a single bright chord.",
    winLine: "\"Bravo! You heard the real voice right through the harmony.\"",
    missLine: "\"Ooh, sharp ear—just not sharp enough! That was my alto twin.\"",
    keepsake: "Rose Tuning Pin",
  },
  {
    id: "bram-okafor",
    name: "Bram Okafor",
    epithet: "The Simulacrum Smith",
    avatar: "⚙️",
    role: "Clockwork Tinkerer",
    power: "Brass Simulacra",
    color: "#fb923c",
    glow: "rgba(251, 146, 60, 0.48)",
    tint: "rgba(154, 52, 18, 0.17)",
    maxSplits: 4,
    tell: "The real Bram doesn't tick loudly—listen for the soft copper gleam at his crest.",
    bio: "A jovial blacksmith who keeps winding a miniature brass key in his palm. Every full turn spits out a polite clockwork replica of Bram that immediately offers to tighten every loose bolt in Kitsune World.",
    splitLines: [
      "\"Click-clack! Meet my newest shift worker.\"",
      "\"Never argue with a brass copy—it only knows how to double-check wrenches.\"",
      "\"Two turns for a helper, three turns for a bowling team.\"",
    ],
    cloneQuips: [
      "\"*whirr* Need a hinge oiled, traveler?\"",
      "\"Bram prime says I get Thursdays off.\"",
      "\"Don't magnetize me, please.\"",
    ],
    mergeLine: "\"All gears recalled!\" The simulacra telescope neatly back into his belt satchel.",
    winLine: "\"Hah! Found the flesh-and-blood smith on the nose.\"",
    missLine: "\"*sproing!* Just spare brass and elbow grease.\"",
    keepsake: "Wound Copper Key",
  },
  {
    id: "nyx-mireille",
    name: "Nyx Mireille",
    epithet: "The Prism Illusionist",
    avatar: "🔮",
    role: "Lantern Mirage Weaver",
    power: "Refraction Duplicate",
    color: "#60a5fa",
    glow: "rgba(96, 165, 250, 0.50)",
    tint: "rgba(30, 64, 175, 0.18)",
    maxSplits: 5,
    tell: "The real Nyx carries a steady sapphire halo; her refractions scatter into prisms.",
    bio: "A soft-spoken fortune-teller whose crystal monocle bends lantern light into solid, whispering clones. They linger at street corners repeating secrets you haven't quite decided to keep yet.",
    splitLines: [
      "\"Tilt the prism just so… and suddenly there's a crowd of me.\"",
      "\"Every facet gets its own perspective.\"",
      "\"Look at the reflections—one of us is telling the truth.\"",
    ],
    cloneQuips: [
      "\"I'm just bent starlight with opinions.\"",
      "\"Do I look more convincing from this angle?\"",
      "\"Careful, touch me and I shatter into sparkles.\"",
    ],
    mergeLine: "The scattered refractions fold swiftly back into her monocle with a glass chime.",
    winLine: "\"You see right past the glass. Rare talent in this town.\"",
    missLine: "\"A pretty mirage dissolves into blue mist. Try another facet.\"",
    keepsake: "Sapphire Prism Lens",
  },
];

function defaultState() {
  return {
    activeNpcId: CLONE_NPCS[0].id,
    metIds: [],
    keepsakes: [],
    totalSplits: 0,
    totalMerges: 0,
    challengesWon: 0,
    streak: 0,
    bestStreak: 0,
    perNpcWins: {},
    totalMonEarned: 0,
    autoSplits: true,
    log: [],
  };
}

function getNpc(id) {
  return CLONE_NPCS.find((n) => n.id === id) || CLONE_NPCS[0];
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function injectStyles() {
  if (document.getElementById("kw-clone-styles")) return;
  const s = document.createElement("style");
  s.id = "kw-clone-styles";
  s.textContent = `
    .kw-clone-tint {
      position: fixed; inset: 0; pointer-events: none; z-index: 41;
      opacity: 0; transition: opacity 320ms ease, background 320ms ease;
    }
    .kw-clone-tint.on { opacity: 1; }
    .kw-clone-entity {
      position: fixed; z-index: 64; cursor: pointer;
      display: flex; align-items: center; gap: 7px;
      padding: 6px 11px 6px 7px; border-radius: 999px;
      background: rgba(14, 18, 34, 0.90);
      border: 1.5px solid var(--clone-color, #2dd4bf);
      box-shadow: 0 8px 24px rgba(0,0,0,0.42), 0 0 18px var(--clone-glow, rgba(45,212,191,0.45));
      color: #f2f8ff; font: 600 12px/1.15 system-ui, -apple-system, sans-serif;
      backdrop-filter: blur(10px);
      transition: transform 200ms ease, opacity 220ms ease, border-color 220ms ease;
      user-select: none;
    }
    .kw-clone-entity:hover { transform: scale(1.07); }
    .kw-clone-entity.is-clone {
      border-style: dashed;
      opacity: 0.92;
    }
    .kw-clone-entity.challenge-mode {
      border-style: solid;
      opacity: 1;
    }
    .kw-clone-entity.challenge-real {
      box-shadow: 0 8px 24px rgba(0,0,0,0.42), 0 0 22px var(--clone-glow, rgba(45,212,191,0.62));
    }
    .kw-clone-entity.challenge-clone {
      animation: kwCloneShimmer 2.6s ease-in-out infinite;
    }
    @keyframes kwCloneShimmer {
      0%, 100% { opacity: 0.95; }
      50% { opacity: 0.78; }
    }
    .kw-clone-entity.poof {
      transform: scale(1.35) !important;
      opacity: 0 !important;
      pointer-events: none;
    }
    .kw-clone-avatar {
      width: 26px; height: 26px; border-radius: 999px;
      display: grid; place-items: center; font-size: 15px;
      background: radial-gradient(circle, var(--clone-glow, rgba(45,212,191,0.45)), transparent 76%);
      flex-shrink: 0;
    }
    .kw-clone-tag {
      font-size: 10px; font-weight: 700; padding: 2px 5px; border-radius: 999px;
      background: rgba(255,255,255,0.12); color: #dbeafe; letter-spacing: 0.02em;
    }
    .kw-clone-ring {
      position: absolute; inset: -5px; border-radius: 999px; pointer-events: none;
      border: 1px solid var(--clone-color, #2dd4bf); opacity: 0.45;
      animation: kwCloneRing 2.2s ease-out infinite;
    }
    @keyframes kwCloneRing {
      0% { transform: scale(0.98); opacity: 0.65; }
      100% { transform: scale(1.18); opacity: 0; }
    }
    .kw-clone-burst {
      position: fixed; z-index: 66; pointer-events: none;
      font-size: 18px; transform: translate(-50%, -50%);
      animation: kwCloneBurst 620ms ease-out forwards;
    }
    @keyframes kwCloneBurst {
      0% { opacity: 1; transform: translate(-50%, -50%) scale(0.7); }
      100% { opacity: 0; transform: translate(-50%, -84%) scale(1.55); }
    }
    .kw-clone-dock {
      position: fixed; right: 16px; bottom: 246px; z-index: 65;
      display: flex; align-items: center; gap: 6px;
    }
    .kw-clone-chip {
      border: 1px solid rgba(94, 234, 212, 0.42);
      background: rgba(14, 22, 34, 0.90);
      color: #ecfeff; border-radius: 999px; padding: 7px 12px; cursor: pointer;
      font: 600 12px/1 system-ui, -apple-system, sans-serif;
      backdrop-filter: blur(10px); box-shadow: 0 6px 20px rgba(0,0,0,0.34);
      display: inline-flex; align-items: center; gap: 6px;
    }
    .kw-clone-chip:hover { background: rgba(24, 42, 62, 0.96); transform: translateY(-1px); }
    .kw-clone-chip.splitting {
      border-color: var(--clone-color, #2dd4bf);
      box-shadow: 0 0 18px var(--clone-glow, rgba(45,212,191,0.5));
    }
    .kw-clone-banner {
      position: fixed; top: 164px; left: 50%; transform: translateX(-50%); z-index: 67;
      width: min(460px, calc(100vw - 24px));
      padding: 10px 13px; border-radius: 14px;
      background: rgba(12, 20, 34, 0.93);
      border: 1.5px solid var(--clone-color, #2dd4bf);
      box-shadow: 0 10px 30px rgba(0,0,0,0.45), 0 0 22px var(--clone-glow, rgba(45,212,191,0.35));
      color: #f2f8ff; font: 400 12.5px/1.35 system-ui, -apple-system, sans-serif;
      backdrop-filter: blur(12px);
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
    }
    .kw-clone-banner[hidden] { display: none !important; }
    .kw-clone-drawer {
      position: fixed; top: 14px; right: 14px; bottom: 14px; width: min(410px, calc(100vw - 28px));
      z-index: 73; display: flex; flex-direction: column; border-radius: 18px; overflow: hidden;
      border: 1px solid rgba(94, 234, 212, 0.25); background: rgba(12, 18, 30, 0.96);
      color: #f2f8ff; backdrop-filter: blur(16px); box-shadow: 0 18px 48px rgba(0,0,0,0.52);
      font: 400 13px/1.45 system-ui, -apple-system, sans-serif;
    }
    .kw-clone-drawer[hidden] { display: none !important; }
    .kw-clone-head {
      display: flex; align-items: center; justify-content: space-between;
      padding: 13px 16px; border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .kw-clone-tabs {
      display: flex; gap: 4px; padding: 8px 10px; border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .kw-clone-tab {
      border: 0; background: transparent; color: #b6c8dc; cursor: pointer;
      padding: 6px 11px; border-radius: 999px; font: 600 12px/1 system-ui, sans-serif;
    }
    .kw-clone-tab[aria-selected="true"] { background: rgba(45,212,191,0.22); color: #ccfbf1; }
    .kw-clone-body {
      flex: 1; overflow-y: auto; padding: 13px 15px; display: flex; flex-direction: column; gap: 10px;
    }
    .kw-clone-card {
      padding: 12px; border-radius: 12px;
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
    }
    .kw-clone-row { display: flex; gap: 7px; align-items: center; flex-wrap: wrap; }
    .kw-clone-btn {
      border: 1px solid rgba(255,255,255,0.18); background: rgba(255,255,255,0.09);
      color: #f2f8ff; border-radius: 9px; padding: 7px 11px; cursor: pointer;
      font: 600 12px/1.1 system-ui, sans-serif;
    }
    .kw-clone-btn:hover { background: rgba(255,255,255,0.18); }
    .kw-clone-btn.primary {
      background: var(--clone-color, #14b8a6); border-color: rgba(255,255,255,0.3); color: #071718;
    }
    .kw-clone-muted { color: #a7b8cc; font-size: 11.5px; }
    .kw-clone-badge {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600;
      background: rgba(255,255,255,0.09); color: #dcfce7;
    }
    .kw-clone-meter {
      display: flex; gap: 5px; margin-top: 8px;
    }
    .kw-clone-pip {
      flex: 1; height: 7px; border-radius: 999px;
      background: rgba(255,255,255,0.12); transition: background 200ms ease;
    }
    .kw-clone-pip.on { background: var(--clone-color, #2dd4bf); box-shadow: 0 0 8px var(--clone-glow, rgba(45,212,191,0.55)); }
    @media (max-width: 600px) {
      .kw-clone-dock { right: 12px; bottom: 228px; }
      .kw-clone-banner { top: 152px; }
    }
  `;
  document.head.appendChild(s);
}

export function mountCloneNpcs(view) {
  injectStyles();
  let state = defaultState();
  let activeTab = "encounter";
  let disposed = false;
  let rafId = 0;
  let autoTimerId = 0;
  let challenge = null; // { npcId, attempts, maxAttempts, rewardMon }
  let entities = []; // live floating NPC + clones: { key, isReal, num, xPct, yPct, phase, speed, ampX, ampY, el }

  const layer = document.createElement("div");
  layer.className = "kw-clone-layer";

  const tint = document.createElement("div");
  tint.className = "kw-clone-tint";

  const dock = document.createElement("div");
  dock.className = "kw-clone-dock";
  dock.innerHTML = `<button type="button" class="kw-clone-chip" data-clone-open><span>🧬</span><span data-clone-chip-label>Clones</span></button>`;

  const banner = document.createElement("div");
  banner.className = "kw-clone-banner";
  banner.hidden = true;

  const drawer = document.createElement("aside");
  drawer.className = "kw-clone-drawer";
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-label", "Cloning NPCs");
  drawer.hidden = true;

  document.body.append(tint, layer, dock, banner, drawer);

  const save = () => { try { kvSet(KV_KEY, state); } catch {} };

  const addMon = (n) => {
    if (view?.__game?.state) {
      view.__game.state.mon = Math.max(0, (view.__game.state.mon || 0) + n);
      return true;
    }
    return false;
  };

  function addLog(text, color = "#2dd4bf") {
    state.log.unshift({ id: uid(), text, color, at: Date.now() });
    if (state.log.length > 26) state.log.length = 26;
  }

  function markMet(npc) {
    if (npc?.id && !state.metIds.includes(npc.id)) state.metIds.push(npc.id);
  }

  function activeNpc() {
    return getNpc(state.activeNpcId);
  }

  function applyTheme(npc = activeNpc()) {
    const color = npc?.color || "#2dd4bf";
    const glow = npc?.glow || "rgba(45, 212, 191, 0.48)";
    const bg = npc?.tint || "rgba(13, 148, 136, 0.16)";
    for (const el of [tint, layer, dock, banner, drawer]) {
      el.style.setProperty("--clone-color", color);
      el.style.setProperty("--clone-glow", glow);
    }
    tint.style.background = bg;
    tint.classList.toggle("on", Boolean(challenge));
  }

  function spawnBurst(x, y, glyph = "✨") {
    const b = document.createElement("div");
    b.className = "kw-clone-burst";
    b.textContent = glyph;
    b.style.left = `${x}px`;
    b.style.top = `${y}px`;
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 650);
  }

  function clearEntities() {
    for (const ent of entities) ent.el?.remove();
    entities = [];
  }

  function randomAnchor(avoidExisting = true) {
    for (let attempt = 0; attempt < 18; attempt++) {
      const xPct = 0.12 + Math.random() * 0.62;
      const yPct = 0.22 + Math.random() * 0.48;
      if (!avoidExisting || entities.every((e) => Math.hypot(e.xPct - xPct, e.yPct - yPct) > 0.14)) {
        return { xPct, yPct };
      }
    }
    return { xPct: 0.18 + Math.random() * 0.56, yPct: 0.24 + Math.random() * 0.44 };
  }

  function buildEntityEl(ent, npc) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "kw-clone-entity";
    btn.dataset.cloneKey = ent.key;
    updateEntityEl(btn, ent, npc);
    return btn;
  }

  function updateEntityEl(btn, ent, npc) {
    const inChallenge = Boolean(challenge);
    btn.classList.toggle("is-clone", !ent.isReal && !inChallenge);
    btn.classList.toggle("challenge-mode", inChallenge);
    btn.classList.toggle("challenge-real", inChallenge && ent.isReal);
    btn.classList.toggle("challenge-clone", inChallenge && !ent.isReal);
    btn.style.setProperty("--clone-color", npc.color);
    btn.style.setProperty("--clone-glow", npc.glow);
    const label = inChallenge
      ? `${npc.name} ?`
      : ent.isReal
        ? `${npc.name}`
        : `${npc.name}`;
    const tag = inChallenge
      ? "REAL?"
      : ent.isReal
        ? "PRIME"
        : `CLONE #${ent.num}`;
    btn.innerHTML = `
      <span class="kw-clone-ring" aria-hidden="true"></span>
      <span class="kw-clone-avatar">${esc(npc.avatar)}</span>
      <span>${esc(label)}</span>
      <span class="kw-clone-tag">${esc(tag)}</span>
    `;
  }

  function ensurePrimeEntity(npc = activeNpc()) {
    if (entities.some((e) => e.isReal)) return;
    const { xPct, yPct } = randomAnchor(false);
    const ent = {
      key: `real-${uid()}`,
      isReal: true,
      num: 0,
      xPct,
      yPct,
      phase: Math.random() * Math.PI * 2,
      speed: 0.00072 + Math.random() * 0.00025,
      ampX: 22,
      ampY: 13,
      el: null,
    };
    ent.el = buildEntityEl(ent, npc);
    layer.appendChild(ent.el);
    entities.push(ent);
  }

  function refreshEntityVisuals() {
    const npc = activeNpc();
    for (const ent of entities) {
      if (ent.el) updateEntityEl(ent.el, ent, npc);
    }
  }

  function splitClone(count = 1, silent = false) {
    const npc = activeNpc();
    ensurePrimeEntity(npc);
    markMet(npc);
    const currentClones = entities.filter((e) => !e.isReal).length;
    const limit = Math.min(MAX_CLONES, npc.maxSplits || MAX_CLONES);
    const toAdd = Math.max(0, Math.min(count, limit - currentClones));
    if (toAdd === 0) {
      if (!silent) toast(`${npc.name} is already at max splits (${limit}).`);
      return 0;
    }

    const prime = entities.find((e) => e.isReal);
    const rect = prime?.el?.getBoundingClientRect();
    for (let i = 0; i < toAdd; i++) {
      const nextNum = currentClones + i + 1;
      const { xPct, yPct } = randomAnchor(true);
      const ent = {
        key: `clone-${uid()}`,
        isReal: false,
        num: nextNum,
        xPct,
        yPct,
        phase: Math.random() * Math.PI * 2,
        speed: 0.00068 + Math.random() * 0.00038,
        ampX: 20 + Math.random() * 14,
        ampY: 11 + Math.random() * 10,
        el: null,
      };
      ent.el = buildEntityEl(ent, npc);
      layer.appendChild(ent.el);
      entities.push(ent);
      state.totalSplits += 1;
      if (rect) spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, npc.avatar);
    }

    const line = pick(npc.splitLines).replace("#N", `#${currentClones + toAdd}`);
    addLog(`${npc.name} split +${toAdd} (${entities.length - 1}/${limit} clones).`, npc.color);
    save();
    renderAll();
    if (!silent) toast(line);
    return toAdd;
  }

  function mergeAll(silent = false) {
    const npc = activeNpc();
    const clones = entities.filter((e) => !e.isReal);
    if (!clones.length && !challenge) return;
    for (const c of clones) {
      const r = c.el?.getBoundingClientRect();
      if (r) spawnBurst(r.left + r.width / 2, r.top + r.height / 2, "✨");
      c.el?.remove();
    }
    entities = entities.filter((e) => e.isReal);
    if (clones.length) {
      state.totalMerges += clones.length;
      addLog(`${npc.name} merged ${clones.length} clone${clones.length === 1 ? "" : "s"} back.`, npc.color);
    }
    challenge = null;
    refreshEntityVisuals();
    save();
    renderAll();
    if (!silent) toast(npc.mergeLine);
  }

  function summonNpc(npcId, silent = false) {
    const npc = getNpc(npcId);
    challenge = null;
    clearEntities();
    state.activeNpcId = npc.id;
    markMet(npc);
    ensurePrimeEntity(npc);
    splitClone(2, true);
    addLog(`${npc.name} arrived with ${npc.power}.`, npc.color);
    save();
    renderAll();
    if (!silent) toast(`${npc.avatar} ${npc.name} stepped into view with ${npc.power}!`);
  }

  function startChallenge() {
    const npc = activeNpc();
    ensurePrimeEntity(npc);
    markMet(npc);
    const limit = Math.min(MAX_CLONES, npc.maxSplits || MAX_CLONES);
    const neededClones = Math.min(limit, 3 + (state.streak >= 3 ? 1 : 0));
    const current = entities.filter((e) => !e.isReal).length;
    if (current < neededClones) splitClone(neededClones - current, true);

    // Shuffle positions so the player can't memorize where the prime sat
    for (const ent of entities) {
      const a = randomAnchor(false);
      ent.xPct = a.xPct;
      ent.yPct = a.yPct;
    }

    challenge = {
      npcId: npc.id,
      attempts: 0,
      maxAttempts: 2,
      rewardMon: 45 + Math.min(40, state.streak * 10),
    };
    drawer.hidden = true;
    refreshEntityVisuals();
    renderAll();
    toast(`Spot the real ${npc.name}! ${npc.tell}`);
  }

  function handleEntityClick(key) {
    const ent = entities.find((e) => e.key === key);
    if (!ent) return;
    const npc = activeNpc();
    const rect = ent.el?.getBoundingClientRect();

    if (challenge) {
      if (ent.isReal) {
        const reward = challenge.rewardMon;
        state.challengesWon += 1;
        state.streak += 1;
        if (state.streak > state.bestStreak) state.bestStreak = state.streak;
        state.perNpcWins[npc.id] = (state.perNpcWins[npc.id] || 0) + 1;
        state.totalMonEarned += reward;
        const added = addMon(reward);
        if (!state.keepsakes.includes(npc.keepsake)) state.keepsakes.push(npc.keepsake);
        if (rect) spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, "🌟");
        addLog(`Spotted the real ${npc.name}! +${reward} mon (streak ${state.streak}).`, npc.color);
        challenge = null;
        mergeAll(true);
        save();
        renderAll();
        toast(`${npc.winLine} (+${reward} mon${added ? "" : " tracked"})`);
      } else {
        challenge.attempts += 1;
        if (rect) spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, "💨");
        ent.el?.classList.add("poof");
        setTimeout(() => ent.el?.remove(), 220);
        entities = entities.filter((e) => e.key !== key);
        if (challenge.attempts >= challenge.maxAttempts) {
          state.streak = 0;
          addLog(`Missed ${npc.name} in the crowd — streak reset.`, npc.color);
          challenge = null;
          mergeAll(true);
          save();
          renderAll();
          toast(`${npc.missLine} Out of guesses — streak reset.`);
        } else {
          renderAll();
          toast(`${npc.missLine} (${challenge.maxAttempts - challenge.attempts} guess left)`);
        }
      }
      return;
    }

    // Free-roam click
    if (ent.isReal) {
      drawer.hidden = false;
      renderDrawer();
    } else {
      const tip = 3;
      state.totalMonEarned += tip;
      addMon(tip);
      if (rect) spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, "✨");
      const quip = pick(npc.cloneQuips).replace("#N", `#${ent.num}`);
      ent.el?.classList.add("poof");
      setTimeout(() => ent.el?.remove(), 220);
      entities = entities.filter((e) => e.key !== key);
      addLog(`Popped ${npc.name} clone #${ent.num} (+${tip} mon).`, npc.color);
      save();
      renderAll();
      toast(`${quip} (+${tip} mon)`);
    }
  }

  function renderDock() {
    const npc = activeNpc();
    const clonesCount = entities.filter((e) => !e.isReal).length;
    const chip = dock.querySelector(".kw-clone-chip");
    const label = dock.querySelector("[data-clone-chip-label]");
    if (chip) chip.classList.toggle("splitting", clonesCount > 0 || Boolean(challenge));
    if (label) {
      label.textContent = challenge
        ? `Spot ${npc.name}!`
        : clonesCount > 0
          ? `Clones (${clonesCount})`
          : "Clones";
    }
  }

  function renderBanner() {
    if (!challenge) {
      banner.hidden = true;
      return;
    }
    const npc = activeNpc();
    const left = challenge.maxAttempts - challenge.attempts;
    banner.hidden = false;
    banner.innerHTML = `
      <div style="min-width:0;flex:1">
        <div style="font-weight:700;display:flex;align-items:center;gap:6px">
          <span>${esc(npc.avatar)}</span>
          <span>Spot the Real ${esc(npc.name)}</span>
          <span class="kw-clone-badge">${left} guess${left === 1 ? "" : "es"} left</span>
        </div>
        <div class="kw-clone-muted" style="color:#dbeafe;margin-top:2px">${esc(npc.tell)}</div>
      </div>
      <button type="button" class="kw-clone-btn" data-clone-merge>Cancel</button>
    `;
  }

  function renderDrawer() {
    if (drawer.hidden) return;
    drawer.innerHTML = `
      <div class="kw-clone-head">
        <div>
          <div style="font-weight:700;font-size:15px">🧬 Cloning NPCs</div>
          <div class="kw-clone-muted">${state.challengesWon} spotted · ${state.totalSplits} splits · streak ${state.streak}</div>
        </div>
        <button type="button" class="kw-clone-btn" data-clone-close>Close</button>
      </div>
      <div class="kw-clone-tabs" role="tablist">
        <button type="button" class="kw-clone-tab" data-clone-tab="encounter" aria-selected="${activeTab === "encounter"}">Active NPC</button>
        <button type="button" class="kw-clone-tab" data-clone-tab="roster" aria-selected="${activeTab === "roster"}">Roster (${CLONE_NPCS.length})</button>
        <button type="button" class="kw-clone-tab" data-clone-tab="log" aria-selected="${activeTab === "log"}">Lab &amp; Log</button>
      </div>
      <div class="kw-clone-body">
        ${activeTab === "encounter" ? renderEncounterTab() : activeTab === "roster" ? renderRosterTab() : renderLogTab()}
      </div>
    `;
  }

  function renderEncounterTab() {
    const npc = activeNpc();
    const limit = Math.min(MAX_CLONES, npc.maxSplits || MAX_CLONES);
    const clonesCount = entities.filter((e) => !e.isReal).length;
    const pips = Array.from({ length: limit }, (_, i) => `<i class="kw-clone-pip ${i < clonesCount ? "on" : ""}"></i>`).join("");
    return `
      <div class="kw-clone-card" style="border-color:${esc(npc.color)}">
        <div class="kw-clone-row" style="justify-content:space-between">
          <div style="display:flex;align-items:center;gap:9px">
            <span style="font-size:28px;line-height:1">${esc(npc.avatar)}</span>
            <div>
              <div style="font-weight:700;font-size:14.5px">${esc(npc.name)}</div>
              <div class="kw-clone-muted">${esc(npc.epithet)} · ${esc(npc.power)}</div>
            </div>
          </div>
          <span class="kw-clone-badge">${clonesCount}/${limit} clones</span>
        </div>
        <p class="kw-clone-muted" style="margin:8px 0">${esc(npc.bio)}</p>
        <div class="kw-clone-meter" aria-label="Active clones meter">${pips}</div>
        <div class="kw-clone-row" style="margin-top:10px">
          <button type="button" class="kw-clone-btn primary" data-clone-split="1">Split +1</button>
          <button type="button" class="kw-clone-btn" data-clone-split="3">Multiply ×3</button>
          <button type="button" class="kw-clone-btn" data-clone-merge>Merge All</button>
        </div>
        <div class="kw-clone-row" style="margin-top:8px">
          <button type="button" class="kw-clone-btn primary" data-clone-challenge>🎯 Spot the Real One</button>
          <button type="button" class="kw-clone-btn" data-clone-random>Someone Else</button>
        </div>
      </div>
      <div class="kw-clone-card">
        <div style="font-weight:600;margin-bottom:4px">Tell</div>
        <div class="kw-clone-muted">${esc(npc.tell)}</div>
      </div>
      <div class="kw-clone-card">
        <div style="font-weight:600;margin-bottom:6px">Keepsakes Collected (${state.keepsakes.length}/${CLONE_NPCS.length})</div>
        ${state.keepsakes.length
          ? `<div class="kw-clone-row">${state.keepsakes.map((k) => `<span class="kw-clone-badge">✨ ${esc(k)}</span>`).join("")}</div>`
          : `<div class="kw-clone-muted">Win a "Spot the Real One" challenge to collect an NPC's keepsake.</div>`}
      </div>
    `;
  }

  function renderRosterTab() {
    return CLONE_NPCS.map((n) => {
      const wins = state.perNpcWins[n.id] || 0;
      const met = state.metIds.includes(n.id);
      const isActive = state.activeNpcId === n.id;
      return `
        <div class="kw-clone-card" style="border-left:3px solid ${esc(n.color)}">
          <div class="kw-clone-row" style="justify-content:space-between">
            <div style="display:flex;align-items:center;gap:8px">
              <span style="font-size:24px">${esc(n.avatar)}</span>
              <div>
                <div style="font-weight:700">${esc(n.name)}</div>
                <div class="kw-clone-muted">${esc(n.role)} · ${esc(n.power)}</div>
              </div>
            </div>
            <span class="kw-clone-badge">${wins} win${wins === 1 ? "" : "s"}</span>
          </div>
          <p class="kw-clone-muted" style="margin:6px 0">${esc(n.bio)}</p>
          <div class="kw-clone-row" style="justify-content:space-between">
            <span class="kw-clone-muted">${isActive ? "In town now" : met ? "Previously seen" : "Not met yet"}</span>
            <button type="button" class="kw-clone-btn ${isActive ? "" : "primary"}" data-clone-summon="${esc(n.id)}">${isActive ? "Re-split" : "Call Over"}</button>
          </div>
        </div>
      `;
    }).join("");
  }

  function renderLogTab() {
    return `
      <div class="kw-clone-card">
        <div class="kw-clone-row" style="justify-content:space-between">
          <div>
            <strong>Cloning Stats</strong>
            <div class="kw-clone-muted">Mon earned: ${state.totalMonEarned} · Merges: ${state.totalMerges} · Best streak: ${state.bestStreak}</div>
          </div>
        </div>
      </div>
      <div class="kw-clone-card">
        <label class="kw-clone-row" style="justify-content:space-between;cursor:pointer">
          <span>
            <strong style="display:block">Ambient Random Splits</strong>
            <span class="kw-clone-muted">Let the active cloning NPC occasionally spawn a wandering duplicate</span>
          </span>
          <input type="checkbox" data-clone-auto ${state.autoSplits ? "checked" : ""}>
        </label>
      </div>
      <div class="kw-clone-card">
        <div style="font-weight:600;margin-bottom:6px">Recent Cloning Activity</div>
        ${state.log.length
          ? state.log.map((entry) => `<div style="padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:12px"><span style="color:${esc(entry.color)}">●</span> ${esc(entry.text)}</div>`).join("")
          : `<div class="kw-clone-muted">No splits recorded yet.</div>`}
      </div>
      <div class="kw-clone-row" style="justify-content:flex-end">
        <button type="button" class="kw-clone-btn" data-clone-reset>Reset Stats</button>
      </div>
    `;
  }

  function renderAll() {
    applyTheme(activeNpc());
    renderDock();
    renderBanner();
    renderDrawer();
  }

  function animateEntities(t) {
    if (disposed) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const now = t || 0;
    for (const ent of entities) {
      if (!ent.el) continue;
      const phase = now * ent.speed + ent.phase;
      const x = Math.max(18, Math.min(w - 190, w * ent.xPct + Math.cos(phase) * ent.ampX));
      const y = Math.max(76, Math.min(h - 175, h * ent.yPct + Math.sin(phase * 1.25) * ent.ampY));
      ent.el.style.left = `${x}px`;
      ent.el.style.top = `${y}px`;
    }
    rafId = requestAnimationFrame(animateEntities);
  }

  const onClick = (e) => {
    const entityBtn = e.target.closest("[data-clone-key]");
    if (entityBtn) {
      handleEntityClick(entityBtn.dataset.cloneKey);
      return;
    }
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.matches("[data-clone-open]")) {
      drawer.hidden = !drawer.hidden;
      if (!drawer.hidden) renderDrawer();
      return;
    }
    if (btn.matches("[data-clone-close]")) { drawer.hidden = true; return; }
    if (btn.matches("[data-clone-tab]")) {
      activeTab = btn.dataset.cloneTab;
      renderDrawer();
      return;
    }
    if (btn.matches("[data-clone-split]")) {
      splitClone(Number(btn.dataset.cloneSplit) || 1, false);
      return;
    }
    if (btn.matches("[data-clone-merge]")) {
      mergeAll(false);
      return;
    }
    if (btn.matches("[data-clone-challenge]")) {
      startChallenge();
      return;
    }
    if (btn.matches("[data-clone-summon]")) {
      summonNpc(btn.dataset.cloneSummon, false);
      return;
    }
    if (btn.matches("[data-clone-random]")) {
      const others = CLONE_NPCS.filter((n) => n.id !== state.activeNpcId);
      summonNpc(pick(others).id, false);
      return;
    }
    if (btn.matches("[data-clone-reset]")) {
      challenge = null;
      state = defaultState();
      clearEntities();
      ensurePrimeEntity(activeNpc());
      save();
      renderAll();
      toast("Cloning NPC stats reset.");
    }
  };

  const onChange = (e) => {
    if (e.target.matches("[data-clone-auto]")) {
      state.autoSplits = Boolean(e.target.checked);
      save();
    }
  };

  layer.addEventListener("click", onClick);
  dock.addEventListener("click", onClick);
  banner.addEventListener("click", onClick);
  drawer.addEventListener("click", onClick);
  drawer.addEventListener("change", onChange);

  kvGet(KV_KEY).then((saved) => {
    if (disposed) return;
    if (saved && typeof saved === "object") {
      state = { ...defaultState(), ...saved };
    }
    const npc = activeNpc();
    markMet(npc);
    ensurePrimeEntity(npc);
    if (state.autoSplits) splitClone(1, true);
    renderAll();
  }).catch(() => {
    if (disposed) return;
    ensurePrimeEntity(activeNpc());
    renderAll();
  });

  // Occasional ambient duplicate split when idle
  autoTimerId = setInterval(() => {
    if (disposed || !state.autoSplits || challenge || !drawer.hidden) return;
    const npc = activeNpc();
    const clones = entities.filter((e) => !e.isReal).length;
    if (clones < Math.min(3, npc.maxSplits || 3) && Math.random() < 0.45) {
      splitClone(1, true);
    }
  }, 65000);

  rafId = requestAnimationFrame(animateEntities);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    clearInterval(autoTimerId);
    clearEntities();
    tint.remove();
    layer.remove();
    dock.remove();
    banner.remove();
    drawer.remove();
  };
}
