// Live In-World Expansion for Kitsune World
// Adds deep interactive systems directly onto the live #wd-c World viewport:
//   - Real-time canvas weather & particle layer (Rain, Sakura, Fireflies, Snow,
//     Autumn Leaves, Lantern Festival, Meteor Shower with clickable wish stars)
//   - Time-of-day sky lighting (Dawn, Day, Golden Hour, Dusk, Night, Auto)
//   - Adoptable animated Companion Pet with clickable gifts & mon drops
//   - Interactive Floating Wishing Lanterns released directly into the sky
//   - Live World Compass (coords, nearest unlit lantern, nearest NPC, mon)
//   - Compact in-world Quick Dock (Fast Travel, Warp, Weather, Pet, Postcard)
//   - Expansion Drawer tabs: Cottage Builder, Daily Quests & XP, Relics & Tea,
//     Town Radio (procedural Web Audio chimes), Postcard Snapshot, & Travel

import { esc, toast, uid } from "../util.js";
import { lib, kvGet, kvSet } from "../store.js";

const KV_KEY = "world_expansion_v1";

const WEATHERS = [
  { id: "clear", label: "Clear", icon: "☀️" },
  { id: "rain", label: "Rain", icon: "🌧️" },
  { id: "sakura", label: "Sakura", icon: "🌸" },
  { id: "fireflies", label: "Fireflies", icon: "✨" },
  { id: "snow", label: "Snow", icon: "❄️" },
  { id: "leaves", label: "Leaves", icon: "🍁" },
  { id: "lanterns", label: "Lanterns", icon: "🏮" },
  { id: "meteors", label: "Meteors", icon: "🌠" },
];

const TIMES_OF_DAY = [
  { id: "auto", label: "Auto", tint: "" },
  { id: "day", label: "Day", tint: "rgba(255,248,220,0.03)" },
  { id: "dawn", label: "Dawn", tint: "rgba(255,170,130,0.16)" },
  { id: "golden", label: "Golden", tint: "rgba(245,175,70,0.18)" },
  { id: "dusk", label: "Dusk", tint: "rgba(115,65,135,0.22)" },
  { id: "night", label: "Night", tint: "rgba(12,18,52,0.34)" },
];

const PETS = [
  { id: "fox", name: "Kitsune Pup", icon: "🦊", color: "#ff9b54", perk: "+Lantern luck" },
  { id: "cat", name: "Sakura Cat", icon: "🐈", color: "#f6a5c0", perk: "+Cozy vibes" },
  { id: "owl", name: "Lantern Owl", icon: "🦉", color: "#c9b38c", perk: "+Night sight" },
  { id: "tanuki", name: "Teacup Tanuki", icon: "🦝", color: "#b08a64", perk: "+Bonus mon" },
  { id: "koi", name: "Starlight Koi", icon: "🐟", color: "#6ecbff", perk: "+Wish boost" },
];

const FURNITURE = [
  { id: "shelf", name: "Oak Bookshelf", icon: "📚", cost: 0, slot: "back" },
  { id: "window", name: "Rainy Window", icon: "🪟", cost: 0, slot: "wall" },
  { id: "chair", name: "Plush Armchair", icon: "🪑", cost: 0, slot: "floor" },
  { id: "rug", name: "Woven Rug", icon: "🧶", cost: 20, slot: "floor" },
  { id: "fire", name: "Hearth Fire", icon: "🔥", cost: 35, slot: "back" },
  { id: "tea", name: "Low Tea Table", icon: "🍵", cost: 25, slot: "floor" },
  { id: "catbed", name: "Sleeping Cat", icon: "😴", cost: 40, slot: "floor" },
  { id: "bonsai", name: "Jade Bonsai", icon: "🪴", cost: 30, slot: "side" },
  { id: "lights", name: "Fairy Lights", icon: "💡", cost: 30, slot: "wall" },
  { id: "vinyl", name: "Vinyl Player", icon: "🎵", cost: 50, slot: "side" },
  { id: "scope", name: "Brass Telescope", icon: "🔭", cost: 65, slot: "side" },
  { id: "lantern", name: "Paper Lantern", icon: "🏮", cost: 20, slot: "wall" },
];

const RELICS = [
  { id: "fox_bell", name: "Shrine Brass Bell", icon: "🔔", desc: "Rings faintly whenever you finish a chapter.", cost: 35 },
  { id: "amber_ink", name: "Amber Inkwell", icon: "🖋️", desc: "Warm golden ink that never dries.", cost: 45 },
  { id: "moon_tea", name: "Moonwake Matcha", icon: "🍵", desc: "Steeped with bay mist at dusk.", cost: 25 },
  { id: "pressed_sakura", name: "Pressed Sakura", icon: "🌸", desc: "A bookmark from the first spring lantern.", cost: 20 },
  { id: "paper_crane", name: "Wishing Crane", icon: "🕊️", desc: "Folded from the back page of a favorite novel.", cost: 30 },
  { id: "star_compass", name: "Starlight Compass", icon: "🧭", desc: "Points toward the next unlit lantern.", cost: 60 },
  { id: "moss_lantern", name: "Moss Lantern", icon: "🕯️", desc: "Glows softly in Hollow Pine fog.", cost: 40 },
  { id: "clock_key", name: "Brask Brass Key", icon: "🗝️", desc: "Opens surplus Tuesdays by five minutes.", cost: 75 },
];

const RADIO_TRACKS = [
  { id: "off", name: "Radio Off", notes: [] },
  { id: "lullaby", name: "Starlight Lullaby", notes: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63] },
  { id: "waltz", name: "Lantern Waltz", notes: [293.66, 349.23, 440.0, 523.25, 440.0, 392.0] },
  { id: "bookshop", name: "Rainy Bookshop", notes: [220.0, 261.63, 329.63, 392.0, 349.23, 293.66] },
  { id: "temple", name: "Temple Bells", notes: [392.0, 440.0, 523.25, 659.25, 523.25] },
];

const RANKS = [
  [0, "Wandering Reader"],
  [100, "Lantern Keeper"],
  [250, "Village Archivist"],
  [500, "Storyweaver"],
  [900, "Kitsune Sage"],
  [1500, "Mythic Librarian"],
];

const todayIso = () => new Date().toISOString().slice(0, 10);

function makeDailyQuests(day) {
  return [
    { id: "q_lantern", title: "Release a Wishing Lantern", desc: "Float a wish into the World sky", target: 1, rewardMon: 30, rewardXp: 35, icon: "🏮" },
    { id: "q_pet", title: "Greet your Companion", desc: "Tap your pet in World twice", target: 2, rewardMon: 25, rewardXp: 25, icon: "🐾" },
    { id: "q_weather", title: "Shift the Skies", desc: "Change World weather or time of day", target: 1, rewardMon: 20, rewardXp: 20, icon: "🌦️" },
    { id: "q_travel", title: "Visit a Landmark", desc: "Use Fast Travel or Warp once", target: 1, rewardMon: 25, rewardXp: 30, icon: "🧭" },
    { id: "q_cottage", title: "Cozy Decorating", desc: "Arrange or unlock cottage decor", target: 1, rewardMon: 30, rewardXp: 35, icon: "🏡" },
  ].map((q) => ({ ...q, day, progress: 0, claimed: false }));
}

const defaultState = () => ({
  weather: "sakura",
  timeOfDay: "auto",
  petId: "fox",
  petOn: true,
  petMood: 100,
  xp: 0,
  wishes: [
    { id: "seed-w1", text: "May every story end somewhere warm.", at: Date.now() },
    { id: "seed-w2", text: "One more chapter before sleep.", at: Date.now() },
  ],
  cottageOwned: ["shelf", "window", "chair"],
  cottagePlaced: ["shelf", "window", "chair"],
  relics: ["pressed_sakura"],
  radio: "off",
  questsDay: todayIso(),
  quests: makeDailyQuests(todayIso()),
  hudOpen: true,
});

function getRank(xp) {
  let rank = RANKS[0][1];
  let nextXp = RANKS[1][0];
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i][0]) {
      rank = RANKS[i][1];
      nextXp = RANKS[i + 1]?.[0] || RANKS[i][0];
    }
  }
  return { rank, nextXp };
}

function createRadioPlayer() {
  let ctx = null;
  let timer = null;
  let step = 0;

  function playNote(freq) {
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.9);
  }

  function setTrack(trackId) {
    clearInterval(timer);
    timer = null;
    const track = RADIO_TRACKS.find((t) => t.id === trackId);
    if (!track || !track.notes.length) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    step = 0;
    playNote(track.notes[0]);
    timer = setInterval(() => {
      step = (step + 1) % track.notes.length;
      playNote(track.notes[step]);
    }, 1650);
  }

  function dispose() {
    clearInterval(timer);
    timer = null;
    try { ctx?.close(); } catch {}
    ctx = null;
  }

  return { setTrack, dispose };
}

function injectStyles() {
  if (document.getElementById("kw-exp-styles")) return;
  const s = document.createElement("style");
  s.id = "kw-exp-styles";
  s.textContent = `
    .kw-exp-fx {
      position: fixed; inset: 0; width: 100vw; height: 100vh;
      pointer-events: none; z-index: 38;
    }
    .kw-exp-hud {
      position: fixed; left: 16px; bottom: 84px; z-index: 64;
      display: flex; flex-direction: column; gap: 6px; max-width: min(360px, calc(100vw - 170px));
      font: 500 12px/1.25 system-ui, -apple-system, sans-serif; color: #f6f2ff;
    }
    .kw-exp-pill {
      display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
      padding: 7px 11px; border-radius: 999px;
      background: rgba(18, 16, 28, 0.84); border: 1px solid rgba(255,255,255,0.16);
      backdrop-filter: blur(10px); box-shadow: 0 6px 20px rgba(0,0,0,0.3);
    }
    .kw-exp-bar {
      display: flex; gap: 5px; flex-wrap: wrap;
    }
    .kw-exp-chip {
      border: 1px solid rgba(255,255,255,0.18); background: rgba(20, 18, 32, 0.88);
      color: #f4eeff; border-radius: 999px; padding: 6px 10px; cursor: pointer;
      font: 600 11.5px/1 system-ui, sans-serif; backdrop-filter: blur(8px);
      display: inline-flex; align-items: center; gap: 4px;
    }
    .kw-exp-chip:hover { background: rgba(48, 36, 68, 0.94); transform: translateY(-1px); }
    .kw-exp-chip.active { background: rgba(232, 122, 61, 0.92); border-color: #ffab78; color: #fff; }
    .kw-exp-pet {
      position: fixed; z-index: 62; cursor: pointer; user-select: none;
      font-size: 30px; line-height: 1; transition: transform 180ms ease;
      filter: drop-shadow(0 4px 10px rgba(0,0,0,0.45));
      background: none; border: 0; padding: 2px;
    }
    .kw-exp-pet:hover { transform: scale(1.2); }
    .kw-exp-drawer {
      position: fixed; top: 14px; left: 14px; bottom: 14px; width: min(410px, calc(100vw - 28px));
      z-index: 71; display: flex; flex-direction: column; border-radius: 18px; overflow: hidden;
      border: 1px solid rgba(255,255,255,0.16); background: rgba(18, 16, 28, 0.95);
      color: #f6f2ff; backdrop-filter: blur(16px); box-shadow: 0 18px 48px rgba(0,0,0,0.5);
      font: 400 13px/1.45 system-ui, -apple-system, sans-serif;
    }
    .kw-exp-drawer[hidden] { display: none !important; }
    .kw-exp-head {
      display: flex; align-items: center; justify-content: space-between;
      padding: 13px 16px; border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .kw-exp-tabs {
      display: flex; gap: 4px; padding: 8px 10px; overflow-x: auto;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .kw-exp-tab {
      border: 0; background: transparent; color: #cbc2dc; cursor: pointer;
      padding: 6px 10px; border-radius: 999px; font: 600 12px/1 system-ui, sans-serif;
      white-space: nowrap;
    }
    .kw-exp-tab[aria-selected="true"] { background: rgba(255,157,92,0.24); color: #ffd4b3; }
    .kw-exp-body { flex: 1; overflow-y: auto; padding: 13px 15px; display: flex; flex-direction: column; gap: 10px; }
    .kw-exp-card {
      padding: 11px; border-radius: 12px;
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.09);
    }
    .kw-exp-row { display: flex; gap: 7px; align-items: center; flex-wrap: wrap; }
    .kw-exp-btn {
      border: 1px solid rgba(255,255,255,0.18); background: rgba(255,255,255,0.08);
      color: #f8f4ff; border-radius: 9px; padding: 6px 10px; cursor: pointer;
      font: 600 12px/1.1 system-ui, sans-serif;
    }
    .kw-exp-btn:hover { background: rgba(255,255,255,0.16); }
    .kw-exp-btn.primary { background: #e87a3d; border-color: #f08e56; color: #fff; }
    .kw-exp-input {
      flex: 1; min-width: 140px; border-radius: 9px; border: 1px solid rgba(255,255,255,0.16);
      background: rgba(8,6,14,0.55); color: #fff; padding: 7px 10px; font: inherit; font-size: 12.5px;
    }
    .kw-exp-cottage {
      position: relative; height: 185px; border-radius: 12px; overflow: hidden;
      background: linear-gradient(180deg, #35273f 0%, #4d3744 58%, #6d4c3b 58%, #523728 100%);
      border: 1px solid rgba(255,255,255,0.16);
    }
    .kw-exp-cottage-item {
      position: absolute; font-size: 28px; line-height: 1;
      filter: drop-shadow(0 3px 6px rgba(0,0,0,0.45));
    }
    .kw-exp-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
    .kw-exp-muted { color: #b9afc9; font-size: 11.5px; }
    .kw-exp-progress { height: 6px; border-radius: 999px; background: rgba(255,255,255,0.12); overflow: hidden; margin-top: 4px; }
    .kw-exp-progress > i { display: block; height: 100%; background: linear-gradient(90deg, #ff9d5c, #ffd166); }
    .kw-exp-star {
      position: fixed; z-index: 63; border: 0; background: none; cursor: pointer;
      font-size: 22px; pointer-events: auto; filter: drop-shadow(0 0 10px #ffd166);
      animation: kwPulse 900ms ease-in-out infinite alternate;
    }
    @keyframes kwPulse { from { transform: scale(0.95); } to { transform: scale(1.22); } }
    @media (max-width: 600px) {
      .kw-exp-hud { left: 10px; bottom: 72px; max-width: calc(100vw - 140px); }
    }
  `;
  document.head.appendChild(s);
}

export function mountWorldExpansion(view) {
  injectStyles();
  const radio = createRadioPlayer();
  let state = defaultState();
  let activeTab = "sky";
  let disposed = false;
  let rafId = 0;
  let hudTickId = 0;
  let starTimerId = 0;
  let particles = [];
  let skyLanterns = [];
  let petAngle = 0;
  let petTapCooldown = 0;

  const fxCanvas = document.createElement("canvas");
  fxCanvas.className = "kw-exp-fx";
  const fxCtx = fxCanvas.getContext("2d");

  const petBtn = document.createElement("button");
  petBtn.type = "button";
  petBtn.className = "kw-exp-pet";
  petBtn.title = "Tap your companion for a cozy gift!";

  const hud = document.createElement("div");
  hud.className = "kw-exp-hud";

  const drawer = document.createElement("aside");
  drawer.className = "kw-exp-drawer";
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-label", "Kitsune World Expansion");
  drawer.hidden = true;

  document.body.append(fxCanvas, petBtn, hud, drawer);

  const save = () => { try { kvSet(KV_KEY, state); } catch {} };

  const getMon = () => (typeof view?.__game?.state?.mon === "number" ? view.__game.state.mon : null);
  const addMon = (n) => {
    if (view?.__game?.state) {
      view.__game.state.mon = Math.max(0, (view.__game.state.mon || 0) + n);
      return true;
    }
    return false;
  };
  const addXp = (n) => {
    const before = getRank(state.xp).rank;
    state.xp = (state.xp || 0) + n;
    const after = getRank(state.xp).rank;
    if (after !== before) toast(`Rank up! You are now ${after} ✨`);
  };
  const bumpQuest = (id, amount = 1) => {
    const today = todayIso();
    if (state.questsDay !== today) {
      state.questsDay = today;
      state.quests = makeDailyQuests(today);
    }
    const q = state.quests.find((x) => x.id === id);
    if (!q || q.claimed) return;
    q.progress = Math.min(q.target, (q.progress || 0) + amount);
    if (q.progress >= q.target) toast(`Quest ready to claim: ${q.title} 🎁`);
    save();
  };

  function resizeFx() {
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
  }
  resizeFx();
  window.addEventListener("resize", resizeFx);

  function seedParticles() {
    particles = [];
    const w = fxCanvas.width || window.innerWidth;
    const h = fxCanvas.height || window.innerHeight;
    const count = state.weather === "rain" ? 95 : state.weather === "clear" ? 0 : 42;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.5 + Math.random() * 3.5,
        vx: (Math.random() - 0.5) * 0.8,
        vy: state.weather === "rain" ? 7 + Math.random() * 6 : 0.4 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function launchLantern(text) {
    const w = fxCanvas.width || window.innerWidth;
    const h = fxCanvas.height || window.innerHeight;
    skyLanterns.push({
      x: 90 + Math.random() * Math.max(120, w - 180),
      y: h - 60,
      vy: 0.45 + Math.random() * 0.35,
      sway: Math.random() * Math.PI * 2,
      text: (text || "").slice(0, 48),
    });
    if (skyLanterns.length > 18) skyLanterns.shift();
  }

  function getActiveTint() {
    if (state.timeOfDay === "auto") {
      const hr = new Date().getHours();
      if (hr >= 21 || hr < 5) return "rgba(10,14,48,0.3)";
      if (hr >= 17) return "rgba(145,75,65,0.16)";
      if (hr < 8) return "rgba(255,180,130,0.12)";
      return "";
    }
    return TIMES_OF_DAY.find((t) => t.id === state.timeOfDay)?.tint || "";
  }

  function renderFrame(t) {
    if (disposed) return;
    const w = fxCanvas.width;
    const h = fxCanvas.height;
    fxCtx.clearRect(0, 0, w, h);

    // Time-of-day atmospheric tint
    const tint = getActiveTint();
    if (tint) {
      fxCtx.fillStyle = tint;
      fxCtx.fillRect(0, 0, w, h);
    }

    // Weather particles
    const kind = state.weather;
    if (kind === "rain") {
      fxCtx.strokeStyle = "rgba(190,220,255,0.45)";
      fxCtx.lineWidth = 1.25;
      for (const p of particles) {
        p.x -= 1.2;
        p.y += p.vy;
        if (p.y > h) { p.y = -12; p.x = Math.random() * (w + 100); }
        fxCtx.beginPath();
        fxCtx.moveTo(p.x, p.y);
        fxCtx.lineTo(p.x - 4, p.y + 14);
        fxCtx.stroke();
      }
    } else if (kind === "sakura" || kind === "leaves") {
      for (const p of particles) {
        p.phase += 0.025;
        p.x += Math.sin(p.phase) * 0.9 + 0.35;
        p.y += p.vy * 0.7;
        if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; }
        if (p.x > w + 10) p.x = -10;
        fxCtx.save();
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.phase);
        fxCtx.fillStyle = kind === "sakura" ? "rgba(255,188,210,0.82)" : (p.r > 3 ? "rgba(225,115,52,0.85)" : "rgba(240,175,65,0.82)");
        fxCtx.beginPath();
        fxCtx.ellipse(0, 0, p.r * 1.4, p.r * 0.75, 0, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
      }
    } else if (kind === "snow") {
      fxCtx.fillStyle = "rgba(255,255,255,0.85)";
      for (const p of particles) {
        p.phase += 0.02;
        p.x += Math.sin(p.phase) * 0.5;
        p.y += p.vy * 0.65;
        if (p.y > h + 8) { p.y = -8; p.x = Math.random() * w; }
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.r * 0.8, 0, Math.PI * 2);
        fxCtx.fill();
      }
    } else if (kind === "fireflies") {
      for (const p of particles) {
        p.phase += 0.035;
        p.x += Math.cos(p.phase * 0.7) * 0.5;
        p.y += Math.sin(p.phase) * 0.45;
        const alpha = 0.25 + 0.65 * Math.abs(Math.sin(p.phase));
        const grad = fxCtx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.r * 3.5);
        grad.addColorStop(0, `rgba(255,240,150,${alpha})`);
        grad.addColorStop(1, "rgba(255,220,90,0)");
        fxCtx.fillStyle = grad;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.r * 3.5, 0, Math.PI * 2);
        fxCtx.fill();
      }
    } else if (kind === "lanterns") {
      for (const p of particles) {
        p.phase += 0.015;
        p.x += Math.sin(p.phase) * 0.35;
        p.y -= p.vy * 0.4;
        if (p.y < -30) { p.y = h + 20; p.x = Math.random() * w; }
        drawLantern(p.x, p.y, 7 + p.r * 1.4, "");
      }
    } else if (kind === "meteors") {
      for (const p of particles) {
        p.x -= 4.2;
        p.y += 2.6;
        if (p.y > h + 20 || p.x < -40) {
          p.x = w * 0.35 + Math.random() * w * 0.85;
          p.y = -20 - Math.random() * 140;
        }
        const grad = fxCtx.createLinearGradient(p.x, p.y, p.x + 28, p.y - 16);
        grad.addColorStop(0, "rgba(255,248,200,0.92)");
        grad.addColorStop(1, "rgba(255,200,120,0)");
        fxCtx.strokeStyle = grad;
        fxCtx.lineWidth = 2;
        fxCtx.beginPath();
        fxCtx.moveTo(p.x, p.y);
        fxCtx.lineTo(p.x + 28, p.y - 16);
        fxCtx.stroke();
      }
    }

    // Floating user wishing lanterns
    for (let i = skyLanterns.length - 1; i >= 0; i--) {
      const L = skyLanterns[i];
      L.sway += 0.016;
      L.y -= L.vy;
      L.x += Math.sin(L.sway) * 0.45;
      drawLantern(L.x, L.y, 13, L.text);
      if (L.y < -60) skyLanterns.splice(i, 1);
    }

    // Animated companion pet floating gently near the lower-right play space
    const pet = PETS.find((x) => x.id === state.petId) || PETS[0];
    petBtn.hidden = !state.petOn;
    if (state.petOn) {
      petAngle = (t || 0) * 0.0018;
      const px = Math.max(24, w * 0.5 + 88 + Math.cos(petAngle) * 18);
      const py = Math.max(60, h * 0.56 + Math.sin(petAngle * 1.6) * 10);
      petBtn.style.left = `${px}px`;
      petBtn.style.top = `${py}px`;
      petBtn.textContent = pet.icon;
    }

    rafId = requestAnimationFrame(renderFrame);
  }

  function drawLantern(x, y, size, text) {
    const glow = fxCtx.createRadialGradient(x, y, 2, x, y, size * 2.5);
    glow.addColorStop(0, "rgba(255, 210, 120, 0.55)");
    glow.addColorStop(1, "rgba(255, 160, 70, 0)");
    fxCtx.fillStyle = glow;
    fxCtx.beginPath();
    fxCtx.arc(x, y, size * 2.5, 0, Math.PI * 2);
    fxCtx.fill();

    fxCtx.fillStyle = "#ffae5c";
    fxCtx.strokeStyle = "#fff1c9";
    fxCtx.lineWidth = 1;
    fxCtx.beginPath();
    fxCtx.roundRect(x - size * 0.6, y - size * 0.8, size * 1.2, size * 1.5, 4);
    fxCtx.fill();
    fxCtx.stroke();

    if (text) {
      fxCtx.font = "600 11px system-ui, sans-serif";
      fxCtx.fillStyle = "rgba(255,244,214,0.92)";
      fxCtx.textAlign = "center";
      fxCtx.fillText(text, x, y - size - 6);
    }
  }

  function spawnWishStar() {
    if (disposed || document.hidden || state.weather !== "meteors") return;
    const star = document.createElement("button");
    star.type = "button";
    star.className = "kw-exp-star";
    star.textContent = "⭐";
    star.title = "Catch the falling star!";
    star.style.left = `${80 + Math.random() * Math.max(100, window.innerWidth - 160)}px`;
    star.style.top = `${80 + Math.random() * Math.max(100, window.innerHeight - 240)}px`;
    star.onclick = () => {
      addMon(15);
      addXp(15);
      save();
      toast("Caught a wishing star! +15 mon · +15 XP ⭐");
      star.remove();
    };
    document.body.appendChild(star);
    setTimeout(() => star.remove(), 6500);
  }

  petBtn.onclick = () => {
    const now = Date.now();
    if (now < petTapCooldown) return;
    petTapCooldown = now + 2200;
    const pet = PETS.find((x) => x.id === state.petId) || PETS[0];
    const bonus = pet.id === "tanuki" ? 10 : 6;
    addMon(bonus);
    addXp(10);
    bumpQuest("q_pet", 1);
    save();
    toast(`${pet.icon} ${pet.name} chirps happily! +${bonus} mon · +10 XP`);
  };

  function getNearestLanternInfo() {
    const g = view?.__game;
    if (!g?.lamps?.length || !g?.state) return null;
    let best = null;
    let bestDist = Infinity;
    for (const lamp of g.lamps) {
      const lit = lamp.l?.id ? g.state.lit?.[lamp.l.id] : g.state.final;
      if (lit) continue;
      const d = Math.hypot(lamp.x - g.state.x, lamp.y - g.state.y);
      if (d < bestDist) { bestDist = d; best = { lamp, dist: Math.round(d) }; }
    }
    return best;
  }

  function renderHud() {
    const g = view?.__game;
    const mon = getMon();
    const { rank } = getRank(state.xp);
    const nearest = getNearestLanternInfo();
    const wx = WEATHERS.find((w) => w.id === state.weather) || WEATHERS[0];
    const coords = g?.state ? `${Math.round(g.state.x)}, ${Math.round(g.state.y)}` : "";
    const readyCount = (state.quests || []).filter((q) => q.progress >= q.target && !q.claimed).length;

    hud.innerHTML = `
      <div class="kw-exp-pill">
        <span><strong>${esc(rank)}</strong> · ${state.xp} XP</span>
        ${mon !== null ? `<span>🪙 <strong>${mon}</strong></span>` : ""}
        ${coords ? `<span class="kw-exp-muted">📍 ${coords}</span>` : ""}
        ${nearest ? `<span class="kw-exp-muted">🏮 ${nearest.dist}px</span>` : ""}
      </div>
      <div class="kw-exp-bar">
        <button type="button" class="kw-exp-chip" data-exp-open="sky">${wx.icon} World FX</button>
        <button type="button" class="kw-exp-chip" data-exp-open="cottage">🏡 Cottage</button>
        <button type="button" class="kw-exp-chip" data-exp-open="quests">🎯 Quests${readyCount ? ` (${readyCount})` : ""}</button>
        <button type="button" class="kw-exp-chip" data-exp-open="relics">🔮 Relics</button>
        <button type="button" class="kw-exp-chip" data-exp-open="travel">🧭 Travel</button>
        <button type="button" class="kw-exp-chip" data-exp-postcard>📸 Snap</button>
      </div>
    `;

    hud.querySelectorAll("[data-exp-open]").forEach((b) => {
      b.onclick = () => {
        activeTab = b.dataset.expOpen;
        drawer.hidden = false;
        renderDrawer();
      };
    });
    hud.querySelector("[data-exp-postcard]").onclick = capturePostcard;
  }

  function capturePostcard() {
    const src = document.querySelector("#wd-c");
    if (!src) return toast("World canvas not ready yet.");
    try {
      const out = document.createElement("canvas");
      out.width = src.width || 960;
      out.height = (src.height || 540) + 56;
      const ctx = out.getContext("2d");
      ctx.fillStyle = "#181422";
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.drawImage(src, 0, 0, out.width, out.height - 56);
      const tint = getActiveTint();
      if (tint) {
        ctx.fillStyle = tint;
        ctx.fillRect(0, 0, out.width, out.height - 56);
      }
      ctx.fillStyle = "#f7f1ff";
      ctx.font = "600 18px system-ui, sans-serif";
      const wx = WEATHERS.find((w) => w.id === state.weather);
      const { rank } = getRank(state.xp);
      ctx.fillText(`Kitsune World · ${wx?.icon || ""} ${wx?.label || ""} · ${rank} · ${todayIso()}`, 20, out.height - 22);
      const a = document.createElement("a");
      a.download = `kitsune-world-${todayIso()}.png`;
      a.href = out.toDataURL("image/png");
      a.click();
      toast("Saved World postcard PNG! 📸");
    } catch {
      toast("Could not capture postcard from canvas.");
    }
  }

  function renderDrawer() {
    const tabs = [
      ["sky", "🌦️ Sky & Wishes"],
      ["cottage", "🏡 Cottage"],
      ["quests", "🎯 Quests"],
      ["relics", "🔮 Relics"],
      ["radio", "📻 Radio"],
      ["travel", "🧭 Travel"],
    ];
    let body = "";
    if (activeTab === "sky") {
      body = `
        <div class="kw-exp-card">
          <div style="font-weight:600;margin-bottom:6px">Live World Weather</div>
          <div class="kw-exp-row">
            ${WEATHERS.map((w) => `<button type="button" class="kw-exp-btn ${state.weather === w.id ? "primary" : ""}" data-exp-wx="${w.id}">${w.icon} ${w.label}</button>`).join("")}
          </div>
        </div>
        <div class="kw-exp-card">
          <div style="font-weight:600;margin-bottom:6px">Time of Day Lighting</div>
          <div class="kw-exp-row">
            ${TIMES_OF_DAY.map((t) => `<button type="button" class="kw-exp-btn ${state.timeOfDay === t.id ? "primary" : ""}" data-exp-tod="${t.id}">${t.label}</button>`).join("")}
          </div>
        </div>
        <div class="kw-exp-card">
          <div style="font-weight:600;margin-bottom:6px">Companion Pet</div>
          <div class="kw-exp-row" style="margin-bottom:6px">
            ${PETS.map((p) => `<button type="button" class="kw-exp-btn ${state.petId === p.id ? "primary" : ""}" data-exp-pet="${p.id}">${p.icon} ${p.name}</button>`).join("")}
          </div>
          <label class="kw-exp-row" style="font-size:12px;cursor:pointer">
            <input type="checkbox" data-exp-pet-on ${state.petOn ? "checked" : ""}> Show companion floating in World
          </label>
        </div>
        <div class="kw-exp-card">
          <div style="font-weight:600;margin-bottom:6px">Release a Wishing Lantern</div>
          <div class="kw-exp-row">
            <input class="kw-exp-input" data-exp-wish-input placeholder="Write a wish or book dedication...">
            <button type="button" class="kw-exp-btn primary" data-exp-wish-send>Release 🏮</button>
          </div>
          <div class="kw-exp-muted" style="margin-top:8px">Recent sky wishes:</div>
          ${state.wishes.slice(0, 4).map((w) => `<div style="margin-top:4px;font-size:12px">🏮 ${esc(w.text)}</div>`).join("")}
        </div>
      `;
    } else if (activeTab === "cottage") {
      const positions = [
        { id: "window", x: "42%", y: "14%" },
        { id: "lights", x: "14%", y: "10%" },
        { id: "lantern", x: "78%", y: "12%" },
        { id: "shelf", x: "8%", y: "36%" },
        { id: "fire", x: "44%", y: "42%" },
        { id: "bonsai", x: "82%", y: "44%" },
        { id: "vinyl", x: "66%", y: "42%" },
        { id: "scope", x: "24%", y: "44%" },
        { id: "rug", x: "38%", y: "72%" },
        { id: "chair", x: "18%", y: "66%" },
        { id: "tea", x: "56%", y: "68%" },
        { id: "catbed", x: "76%", y: "72%" },
      ];
      const stageHtml = positions
        .filter((pos) => state.cottagePlaced.includes(pos.id))
        .map((pos) => {
          const item = FURNITURE.find((f) => f.id === pos.id);
          return item ? `<span class="kw-exp-cottage-item" style="left:${pos.x};top:${pos.y}" title="${esc(item.name)}">${item.icon}</span>` : "";
        }).join("");
      body = `
        <div class="kw-exp-card">
          <div style="font-weight:600;margin-bottom:6px">Your Cozy Reader Cottage</div>
          <div class="kw-exp-cottage">${stageHtml}</div>
          <p class="kw-exp-muted" style="margin:6px 0 0">Unlock decor with World mon and toggle items on/off inside your room.</p>
        </div>
        <div class="kw-exp-grid">
          ${FURNITURE.map((f) => {
            const owned = state.cottageOwned.includes(f.id);
            const placed = state.cottagePlaced.includes(f.id);
            return `
              <div class="kw-exp-card" style="padding:8px">
                <div><strong>${f.icon} ${esc(f.name)}</strong></div>
                <div style="margin-top:6px">
                  ${owned
                    ? `<button type="button" class="kw-exp-btn ${placed ? "primary" : ""}" data-exp-place="${f.id}">${placed ? "Placed" : "Place"}</button>`
                    : `<button type="button" class="kw-exp-btn" data-exp-buy-furn="${f.id}">Buy (${f.cost} mon)</button>`
                  }
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    } else if (activeTab === "quests") {
      const { rank, nextXp } = getRank(state.xp);
      const pct = Math.min(100, Math.round((state.xp / Math.max(1, nextXp)) * 100));
      body = `
        <div class="kw-exp-card">
          <div class="kw-exp-row" style="justify-content:space-between">
            <strong>${esc(rank)}</strong>
            <span class="kw-exp-muted">${state.xp} / ${nextXp} XP</span>
          </div>
          <div class="kw-exp-progress"><i style="width:${pct}%"></i></div>
        </div>
        ${state.quests.map((q) => {
          const done = q.progress >= q.target;
          return `
            <div class="kw-exp-card">
              <div class="kw-exp-row" style="justify-content:space-between">
                <strong>${q.icon} ${esc(q.title)}</strong>
                <span class="kw-exp-muted">${q.progress}/${q.target}</span>
              </div>
              <div class="kw-exp-muted">${esc(q.desc)} · +${q.rewardMon} mon, +${q.rewardXp} XP</div>
              <div style="margin-top:6px">
                ${q.claimed
                  ? `<span class="kw-exp-muted">✓ Claimed</span>`
                  : done
                    ? `<button type="button" class="kw-exp-btn primary" data-exp-claim="${q.id}">Claim Reward</button>`
                    : `<div class="kw-exp-progress"><i style="width:${Math.round((q.progress / q.target) * 100)}%"></i></div>`
                }
              </div>
            </div>
          `;
        }).join("")}
      `;
    } else if (activeTab === "relics") {
      const booksDone = (lib?.items || []).filter((i) => i.status === "completed").length;
      body = `
        <div class="kw-exp-card kw-exp-muted">
          Collected <strong>${state.relics.length}/${RELICS.length}</strong> relics · ${booksDone} completed books on shelf
        </div>
        <div class="kw-exp-grid">
          ${RELICS.map((r) => {
            const owned = state.relics.includes(r.id);
            return `
              <div class="kw-exp-card" style="padding:9px;opacity:${owned ? 1 : 0.78}">
                <div style="font-size:22px">${r.icon}</div>
                <div style="font-weight:600">${esc(r.name)}</div>
                <div class="kw-exp-muted" style="margin:3px 0 6px">${esc(r.desc)}</div>
                ${owned ? `<span class="kw-exp-muted">✓ In collection</span>` : `<button type="button" class="kw-exp-btn" data-exp-buy-relic="${r.id}">Collect (${r.cost} mon)</button>`}
              </div>
            `;
          }).join("")}
        </div>
      `;
    } else if (activeTab === "radio") {
      body = `
        <div class="kw-exp-card">
          <div style="font-weight:600;margin-bottom:6px">Town Music Box Radio (Offline Synth)</div>
          <p class="kw-exp-muted" style="margin:0 0 8px">Gentle procedural chime melodies that layer softly over your ambient rain &amp; hearth sounds.</p>
          <div class="kw-exp-row">
            ${RADIO_TRACKS.map((t) => `<button type="button" class="kw-exp-btn ${state.radio === t.id ? "primary" : ""}" data-exp-radio="${t.id}">${t.id === "off" ? "🔇" : "🎵"} ${esc(t.name)}</button>`).join("")}
          </div>
        </div>
      `;
    } else {
      const nearest = getNearestLanternInfo();
      body = `
        <div class="kw-exp-card">
          <div style="font-weight:600;margin-bottom:6px">Live In-World Fast Travel</div>
          <div class="kw-exp-row">
            <button type="button" class="kw-exp-btn" data-exp-go="village">🏡 Village</button>
            <button type="button" class="kw-exp-btn" data-exp-go="town">🏘️ Town Square</button>
            <button type="button" class="kw-exp-btn" data-exp-go="nexus">🌌 Nexus</button>
            <button type="button" class="kw-exp-btn" data-exp-go="bay">⚓ Bay</button>
            <button type="button" class="kw-exp-btn" data-exp-go="cards">🃏 Card Hall</button>
            <button type="button" class="kw-exp-btn" data-exp-go="world2">🗺️ World 2</button>
            <button type="button" class="kw-exp-btn" data-exp-go="world3">🏔️ World 3</button>
          </div>
        </div>
        <div class="kw-exp-card">
          <div style="font-weight:600;margin-bottom:6px">Wayfinder Warp</div>
          <div class="kw-exp-row">
            <button type="button" class="kw-exp-btn primary" data-exp-warp-lantern ${nearest ? "" : "disabled"}>
              🏮 Warp to Nearest Unlit Lantern${nearest ? ` (${nearest.dist}px)` : ""}
            </button>
            <button type="button" class="kw-exp-btn" data-exp-warp-npc>🦊 Visit Nearest NPC</button>
          </div>
        </div>
        <div class="kw-exp-card">
          <button type="button" class="kw-exp-btn primary" data-exp-snap2>📸 Save World Postcard PNG</button>
        </div>
      `;
    }

    drawer.innerHTML = `
      <div class="kw-exp-head">
        <div>
          <strong style="font-size:15px">Kitsune World Expansion</strong>
          <div class="kw-exp-muted">Weather, pets, wishes, cottage, quests &amp; travel</div>
        </div>
        <button type="button" class="kw-exp-btn" data-exp-close aria-label="Close">✕</button>
      </div>
      <div class="kw-exp-tabs" role="tablist">
        ${tabs.map(([id, label]) => `<button type="button" role="tab" class="kw-exp-tab" data-exp-tab="${id}" aria-selected="${activeTab === id}">${label}</button>`).join("")}
      </div>
      <div class="kw-exp-body">${body}</div>
    `;

    drawer.querySelector("[data-exp-close]").onclick = () => { drawer.hidden = true; };
    drawer.querySelectorAll("[data-exp-tab]").forEach((b) => {
      b.onclick = () => { activeTab = b.dataset.expTab; renderDrawer(); };
    });

    drawer.querySelectorAll("[data-exp-wx]").forEach((b) => {
      b.onclick = () => {
        state.weather = b.dataset.expWx;
        seedParticles();
        bumpQuest("q_weather");
        save(); renderHud(); renderDrawer();
      };
    });
    drawer.querySelectorAll("[data-exp-tod]").forEach((b) => {
      b.onclick = () => {
        state.timeOfDay = b.dataset.expTod;
        bumpQuest("q_weather");
        save(); renderDrawer();
      };
    });
    drawer.querySelectorAll("[data-exp-pet]").forEach((b) => {
      b.onclick = () => { state.petId = b.dataset.expPet; save(); renderDrawer(); };
    });
    const petToggle = drawer.querySelector("[data-exp-pet-on]");
    if (petToggle) petToggle.onchange = () => { state.petOn = petToggle.checked; save(); };

    const wishSend = drawer.querySelector("[data-exp-wish-send]");
    if (wishSend) wishSend.onclick = () => {
      const inp = drawer.querySelector("[data-exp-wish-input]");
      const text = (inp?.value || "").trim();
      if (!text) return toast("Write a wish first!");
      state.wishes.unshift({ id: uid(), text: text.slice(0, 80), at: Date.now() });
      state.wishes = state.wishes.slice(0, 20);
      launchLantern(text);
      addXp(10);
      bumpQuest("q_lantern");
      save(); toast("Released a wishing lantern into the sky! 🏮"); renderDrawer();
    };

    drawer.querySelectorAll("[data-exp-place]").forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.expPlace;
        if (state.cottagePlaced.includes(id)) state.cottagePlaced = state.cottagePlaced.filter((x) => x !== id);
        else state.cottagePlaced.push(id);
        bumpQuest("q_cottage");
        save(); renderDrawer();
      };
    });
    drawer.querySelectorAll("[data-exp-buy-furn]").forEach((b) => {
      b.onclick = () => {
        const item = FURNITURE.find((f) => f.id === b.dataset.expBuyFurn);
        if (!item) return;
        const mon = getMon();
        if (mon !== null && mon < item.cost) return toast(`Need ${item.cost} mon (you have ${mon}).`);
        addMon(-item.cost);
        state.cottageOwned.push(item.id);
        state.cottagePlaced.push(item.id);
        addXp(20);
        bumpQuest("q_cottage");
        save(); toast(`Unlocked ${item.name}! 🏡`); renderDrawer(); renderHud();
      };
    });

    drawer.querySelectorAll("[data-exp-claim]").forEach((b) => {
      b.onclick = () => {
        const q = state.quests.find((x) => x.id === b.dataset.expClaim);
        if (!q || q.claimed || q.progress < q.target) return;
        q.claimed = true;
        addMon(q.rewardMon);
        addXp(q.rewardXp);
        save(); toast(`Claimed +${q.rewardMon} mon & +${q.rewardXp} XP! 🎁`); renderDrawer(); renderHud();
      };
    });

    drawer.querySelectorAll("[data-exp-buy-relic]").forEach((b) => {
      b.onclick = () => {
        const r = RELICS.find((x) => x.id === b.dataset.expBuyRelic);
        if (!r) return;
        const mon = getMon();
        if (mon !== null && mon < r.cost) return toast(`Need ${r.cost} mon (you have ${mon}).`);
        addMon(-r.cost);
        state.relics.push(r.id);
        addXp(25);
        save(); toast(`Collected ${r.name}! 🔮`); renderDrawer(); renderHud();
      };
    });

    drawer.querySelectorAll("[data-exp-radio]").forEach((b) => {
      b.onclick = () => {
        state.radio = b.dataset.expRadio;
        radio.setTrack(state.radio);
        save(); renderDrawer();
      };
    });

    drawer.querySelectorAll("[data-exp-go]").forEach((b) => {
      b.onclick = () => {
        const dest = b.dataset.expGo;
        const g = view?.__game;
        bumpQuest("q_travel");
        if (dest === "village" && g?.goVillage) g.goVillage();
        else if (dest === "bay" && g?.enterBay) g.enterBay();
        else if (dest === "cards" && g?.enterCards) g.enterCards();
        else location.hash = `#world/${dest}`;
        drawer.hidden = true;
      };
    });

    const wl = drawer.querySelector("[data-exp-warp-lantern]");
    if (wl) wl.onclick = () => {
      const info = getNearestLanternInfo();
      if (info && view?.__game?.state) {
        view.__game.state.x = info.lamp.x;
        view.__game.state.y = info.lamp.y + 34;
        bumpQuest("q_travel");
        toast("Warped near the nearest unlit lantern! 🏮");
        drawer.hidden = true;
      }
    };
    const wn = drawer.querySelector("[data-exp-warp-npc]");
    if (wn) wn.onclick = () => {
      const g = view?.__game;
      if (g?.people?.length && g?.state) {
        const npc = g.people[Math.floor(Math.random() * Math.min(g.people.length, 10))];
        if (npc) {
          g.state.x = npc.x;
          g.state.y = npc.y + 34;
          bumpQuest("q_travel");
          toast(`Warped to ${npc.n?.[1] || "a villager"}!`);
          drawer.hidden = true;
        }
      }
    };
    const snap2 = drawer.querySelector("[data-exp-snap2]");
    if (snap2) snap2.onclick = capturePostcard;
  }

  (async () => {
    try {
      const saved = await kvGet(KV_KEY, null);
      if (saved && typeof saved === "object") {
        state = { ...defaultState(), ...saved };
        const today = todayIso();
        if (state.questsDay !== today || !Array.isArray(state.quests) || !state.quests.length) {
          state.questsDay = today;
          state.quests = makeDailyQuests(today);
        }
      }
    } catch {}
    if (disposed) return;
    seedParticles();
    state.wishes.slice(0, 2).forEach((w) => launchLantern(w.text));
    renderHud();
    rafId = requestAnimationFrame(renderFrame);
    hudTickId = setInterval(() => { if (!disposed) renderHud(); }, 1800);
    starTimerId = setInterval(spawnWishStar, 14000);
  })();

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    clearInterval(hudTickId);
    clearInterval(starTimerId);
    window.removeEventListener("resize", resizeFx);
    radio.dispose();
    fxCanvas.remove();
    petBtn.remove();
    hud.remove();
    drawer.remove();
  };
}
