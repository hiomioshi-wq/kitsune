// Kitsune Koto — 13-String Music Sanctuary & Lo-Fi Beat Desk
import { KotoAudio } from "/koto/audio.js";

const STORAGE_KEY = "kitsuneKoto.state.v1";

const SCALES = {
  hirajoshi: {
    name: "Hirajōshi Tuning",
    desc: "Classic evening mode — serene, crystalline, and contemplative.",
    notes: ["D3","G3","A3","Bb3","D4","Eb4","G4","A4","Bb4","D5","Eb5","G5","A5"],
    freqs: [146.83,196.00,220.00,233.08,293.66,311.13,392.00,440.00,466.16,587.33,622.25,783.99,880.00],
  },
  insen: {
    name: "In-Sen Tuning",
    desc: "Bright yet wistful — favored for moonlight ballads and rain.",
    notes: ["D3","G3","C4","D4","F4","G4","C5","D5","Eb5","G5","C6","D6","F6"],
    freqs: [146.83,196.00,261.63,293.66,349.23,392.00,523.25,587.33,622.25,783.99,1046.5,1174.7,1396.9],
  },
  yo: {
    name: "Yo Pentatonic",
    desc: "Open, joyful festival scale used in Edo folk songs.",
    notes: ["D3","G3","A3","C4","D4","E4","G4","A4","C5","D5","E5","G5","A5"],
    freqs: [146.83,196.00,220.00,261.63,293.66,329.63,392.00,440.00,523.25,587.33,659.25,783.99,880.00],
  },
  iwato: {
    name: "Iwato Tuning",
    desc: "Deep, misty twilight mode reminiscent of shrine caves.",
    notes: ["D3","Eb3","G3","Ab3","C4","D4","Eb4","G4","Ab4","C5","D5","Eb5","G5"],
    freqs: [146.83,155.56,196.00,207.65,261.63,293.66,311.13,392.00,415.30,523.25,587.33,622.25,783.99],
  },
  kumoi: {
    name: "Kumoi Tuning",
    desc: "Cloud-well harmony — gentle, lifted, and nostalgic.",
    notes: ["D3","E3","G3","A3","B3","D4","E4","G4","A4","B4","D5","E5","G5"],
    freqs: [146.83,164.81,196.00,220.00,246.94,293.66,329.63,392.00,440.00,493.88,587.33,659.25,783.99],
  },
};

const KEYS = ["A","S","D","F","G","H","J","K","L",";","'","[","]"];
const PERC_TRACKS = [
  { id: "taiko", name: "Taiko" },
  { id: "shime", name: "Shime" },
  { id: "wood", name: "Hyōshigi" },
  { id: "chime", name: "Wind Chime" },
];

const MELODIES = [
  { id: "sakura", name: "Sakura Mist", meta: "Hirajōshi · slow", scale: "hirajoshi", tempo: 420, seq: [6,6,7,6,6,7,6,7,8,7,6,7,6,5,4,4] },
  { id: "shrine", name: "Moonlit Shrine", meta: "In-Sen · meditative", scale: "insen", tempo: 380, seq: [4,6,7,8,7,6,4,3,4,6,7,9,7,6,4,2] },
  { id: "foxrain", name: "Fox Rain", meta: "Kumoi · lilting", scale: "kumoi", tempo: 300, seq: [5,7,8,10,8,7,5,4,5,7,9,11,9,8,7,5] },
  { id: "pier", name: "Midnight Pier", meta: "Iwato · atmospheric", scale: "iwato", tempo: 460, seq: [0,4,5,6,5,4,3,4,5,7,8,7,5,4,2,0] },
  { id: "bamboo", name: "Bamboo Drift", meta: "Yo · breezy", scale: "yo", tempo: 280, seq: [2,4,5,6,8,6,5,4,2,4,6,8,10,8,6,4] },
  { id: "newyear", name: "New Year Bell", meta: "Yo · ceremonial", scale: "yo", tempo: 340, seq: [8,8,6,8,10,8,6,4,6,8,10,12,10,8,6,4] },
];

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        scale: SCALES[p.scale] ? p.scale : "hirajoshi",
        notesPlayed: Number(p.notesPlayed) || 0,
        bpm: Number(p.bpm) || 78,
        beats: p.beats || defaultBeats(),
      };
    }
  } catch {}
  return { scale: "hirajoshi", notesPlayed: 0, bpm: 78, beats: defaultBeats() };
}

function defaultBeats() {
  return {
    taiko: [1,0,0,0,1,0,0,0],
    shime: [0,0,1,0,0,0,1,0],
    wood: [0,0,0,1,0,0,0,0],
    chime: [1,0,0,0,0,0,1,0],
  };
}

const state = loadState();
const audio = new KotoAudio();
const $ = (s) => document.querySelector(s);

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  $("#hud-notes").innerHTML = `♪ <b>${state.notesPlayed.toLocaleString()}</b>`;
}

// Ripple canvas FX
const canvas = $("#fx-canvas");
const ctx = canvas.getContext("2d");
let W = window.innerWidth, H = window.innerHeight;
const ripples = [];
function resize() {
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = W; canvas.height = H;
}
window.addEventListener("resize", resize);
resize();

function spawnRipple(x, y, hue = 38) {
  ripples.push({ x, y, r: 8, maxR: 120 + Math.random() * 50, a: 0.6, hue });
}
function loopFX() {
  ctx.clearRect(0, 0, W, H);
  for (let i = ripples.length - 1; i >= 0; i--) {
    const rp = ripples[i];
    rp.r += 2.6;
    rp.a *= 0.96;
    ctx.strokeStyle = `hsla(${rp.hue}, 90%, 72%, ${rp.a.toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
    ctx.stroke();
    if (rp.a < 0.02 || rp.r > rp.maxR) ripples.splice(i, 1);
  }
  requestAnimationFrame(loopFX);
}
requestAnimationFrame(loopFX);

// State flags
let oshide = false;
let recording = false;
let recEvents = [];
let recStart = 0;
let beatPlaying = false;
let beatTimer = null;
let beatStep = -1;
let melodyTimer = null;
let activeMelody = null;
let toastTimer = null;
let swiping = false;

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 1800);
}

function pluckString(idx, ev = null) {
  const sc = SCALES[state.scale];
  if (idx < 0 || idx >= sc.freqs.length) return;
  audio.pluck(sc.freqs[idx], oshide);
  state.notesPlayed += 1;
  saveState();

  const row = document.querySelector(`.koto-string[data-idx="${idx}"]`);
  if (row) {
    row.classList.remove("plucked");
    void row.offsetWidth;
    row.classList.add("plucked");
    const rect = row.getBoundingClientRect();
    spawnRipple(ev?.clientX ?? rect.left + rect.width * 0.5, rect.top + rect.height / 2, 34 + idx * 3);
  }

  if (recording) {
    recEvents.push({ t: performance.now() - recStart, idx });
  }
}

function renderStrings() {
  const sc = SCALES[state.scale];
  $("#scale-title").textContent = sc.name;
  $("#scale-desc").textContent = sc.desc;
  document.querySelectorAll(".scale-btn").forEach((b) => b.classList.toggle("active", b.dataset.scale === state.scale));

  const board = $("#koto-board");
  board.innerHTML = sc.notes.map((note, i) => {
    const bridgePos = 22 + (i / 12) * 56;
    return `
      <div class="koto-string" data-idx="${i}" role="button" tabindex="0" aria-label="String ${i + 1}, note ${note}">
        <span class="str-label">${note}</span>
        <span class="str-wire-wrap">
          <span class="str-wire"></span>
          <span class="str-bridge" style="left:${bridgePos}%"></span>
        </span>
        <span class="str-key">${KEYS[i] || ""}</span>
      </div>
    `;
  }).join("");

  board.querySelectorAll(".koto-string").forEach((el) => {
    const idx = Number(el.dataset.idx);
    el.addEventListener("pointerdown", (e) => {
      swiping = true;
      pluckString(idx, e);
    });
    el.addEventListener("pointerenter", (e) => {
      if (swiping) pluckString(idx, e);
    });
  });
}
window.addEventListener("pointerup", () => { swiping = false; });

function renderBeatGrid() {
  const wrap = $("#beat-grid");
  wrap.innerHTML = PERC_TRACKS.map((tr) => `
    <div class="beat-row">
      <span class="beat-name">${tr.name}</span>
      ${state.beats[tr.id].map((on, i) => `
        <button class="beat-cell ${on ? "on" : ""} ${i === beatStep ? "playhead" : ""}" data-track="${tr.id}" data-step="${i}" type="button" aria-label="${tr.name} beat ${i + 1}"></button>
      `).join("")}
    </div>
  `).join("");
  wrap.querySelectorAll(".beat-cell").forEach((cell) => {
    cell.onclick = () => {
      const tr = cell.dataset.track;
      const i = Number(cell.dataset.step);
      state.beats[tr][i] = state.beats[tr][i] ? 0 : 1;
      cell.classList.toggle("on", !!state.beats[tr][i]);
      if (state.beats[tr][i]) audio.playPerc(tr);
      saveState();
    };
  });
}

function toggleBeat() {
  beatPlaying = !beatPlaying;
  clearInterval(beatTimer);
  const btn = $("#btn-beat");
  if (beatPlaying) {
    btn.textContent = "■ Stop Beat";
    beatStep = -1;
    const ms = Math.round((60 / state.bpm / 2) * 1000);
    beatTimer = setInterval(() => {
      beatStep = (beatStep + 1) % 8;
      PERC_TRACKS.forEach((tr) => {
        if (state.beats[tr.id][beatStep]) audio.playPerc(tr.id);
      });
      document.querySelectorAll(".beat-cell").forEach((c) => c.classList.toggle("playhead", Number(c.dataset.step) === beatStep));
    }, ms);
  } else {
    btn.textContent = "▶ Play Beat";
    beatStep = -1;
    document.querySelectorAll(".beat-cell").forEach((c) => c.classList.remove("playhead"));
  }
}

function renderMelodies() {
  const wrap = $("#melody-list");
  wrap.innerHTML = MELODIES.map((m) => `
    <button class="mel-btn ${activeMelody === m.id ? "active" : ""}" data-mel="${m.id}" type="button">
      <span class="mel-name">${m.name}</span>
      <span class="mel-meta">${m.meta}</span>
    </button>
  `).join("");
  wrap.querySelectorAll(".mel-btn").forEach((btn) => {
    btn.onclick = () => {
      const m = MELODIES.find((x) => x.id === btn.dataset.mel);
      if (activeMelody === m.id) { stopMelody(); return; }
      playMelody(m);
    };
  });
}

function stopMelody() {
  clearInterval(melodyTimer);
  activeMelody = null;
  renderMelodies();
}

function playMelody(m) {
  stopMelody();
  state.scale = m.scale;
  renderStrings();
  activeMelody = m.id;
  renderMelodies();
  let i = 0;
  pluckString(m.seq[i++]);
  melodyTimer = setInterval(() => {
    if (i >= m.seq.length) { stopMelody(); return; }
    pluckString(m.seq[i++]);
  }, m.tempo);
  toast(`♪ Playing: ${m.name}`);
}

// Controls
document.querySelectorAll(".scale-btn").forEach((btn) => {
  btn.onclick = () => {
    state.scale = btn.dataset.scale;
    saveState();
    renderStrings();
    toast(`${SCALES[state.scale].name}`);
  };
});

$("#btn-strum").onclick = () => {
  for (let i = 0; i < 13; i++) setTimeout(() => pluckString(i), i * 55);
};
$("#btn-bend").onclick = (e) => {
  oshide = !oshide;
  e.currentTarget.classList.toggle("active", oshide);
  toast(oshide ? "Oshide pitch-bend ON" : "Oshide pitch-bend OFF");
};
$("#btn-record").onclick = (e) => {
  recording = !recording;
  $("#hud-rec").classList.toggle("on", recording);
  e.currentTarget.classList.toggle("active", recording);
  e.currentTarget.textContent = recording ? "■ Stop Rec" : "● Record";
  if (recording) {
    recEvents = [];
    recStart = performance.now();
    toast("Recording started — play some strings!");
  } else {
    $("#btn-play-rec").disabled = recEvents.length === 0;
    toast(`Saved ${recEvents.length} notes`);
  }
};
$("#btn-play-rec").onclick = () => {
  if (!recEvents.length) return;
  toast("Replaying your recording…");
  recEvents.forEach((ev) => setTimeout(() => pluckString(ev.idx), ev.t));
};
$("#btn-beat").onclick = toggleBeat;
$("#btn-stop-melody").onclick = stopMelody;
$("#bpm-input").value = state.bpm;
$("#bpm-val").textContent = state.bpm;
$("#bpm-input").oninput = (e) => {
  state.bpm = Number(e.target.value);
  $("#bpm-val").textContent = state.bpm;
  saveState();
  if (beatPlaying) { toggleBeat(); toggleBeat(); }
};

window.addEventListener("keydown", (e) => {
  if (e.repeat || e.target.matches("input, textarea, select")) return;
  if (e.code === "Space") { e.preventDefault(); toggleBeat(); return; }
  const upper = e.key.toUpperCase();
  const idx = KEYS.indexOf(upper);
  if (idx >= 0) { pluckString(idx); return; }
  const scaleIds = Object.keys(SCALES);
  if (e.key >= "1" && e.key <= "5") {
    state.scale = scaleIds[Number(e.key) - 1];
    saveState();
    renderStrings();
    toast(SCALES[state.scale].name);
  }
});

// Boot
saveState();
renderStrings();
renderBeatGrid();
renderMelodies();
