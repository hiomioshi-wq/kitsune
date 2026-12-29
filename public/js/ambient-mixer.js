// Kitsune Mood Mixer: 8-track live procedural Web Audio ambient sound studio
// with real-time AnalyserNode visualizer, 6 curated mood mixes, custom saved presets,
// sleep fade-out timer, and zero external audio files (100% offline-ready).
import { $, $$, esc, toast } from "./util.js";

const MIX_KEY = "kitsune.moodMixes.v1";

const TRACKS = [
  { id: "rain", label: "Rain", emoji: "🌧", desc: "Soft glass rain" },
  { id: "fire", label: "Fire", emoji: "🔥", desc: "Hearth & crackles" },
  { id: "ocean", label: "Ocean", emoji: "🌊", desc: "Rolling tide" },
  { id: "wind", label: "Wind", emoji: "🌬", desc: "Pine canopy breeze" },
  { id: "cafe", label: "Café", emoji: "☕", desc: "Warm room murmur" },
  { id: "train", label: "Train", emoji: "🚂", desc: "Night rail rhythm" },
  { id: "drone", label: "Astral", emoji: "🌌", desc: "Soft harmonic pad" },
  { id: "vinyl", label: "Vinyl", emoji: "💿", desc: "Lo-fi warm crackle" },
];

const MOODS = [
  { name: "Kyoto Rainy Café", levels: { rain: 65, cafe: 50, vinyl: 28 } },
  { name: "Midnight Express", levels: { train: 62, rain: 44, drone: 24 } },
  { name: "Fireside Novel", levels: { fire: 74, wind: 28, vinyl: 24 } },
  { name: "Starlit Shrine", levels: { drone: 58, wind: 38, ocean: 28 } },
  { name: "Deep Focus", levels: { rain: 42, ocean: 32, drone: 22 } },
  { name: "Coastal Morning", levels: { ocean: 72, wind: 34 } },
];

function loadCustom() {
  try { return JSON.parse(localStorage.getItem(MIX_KEY) || "[]"); } catch { return []; }
}
function saveCustom(list) {
  try { localStorage.setItem(MIX_KEY, JSON.stringify(list)); } catch {}
}

let A = {
  ctx: null,
  master: null,
  analyser: null,
  noiseBuf: null,
  gains: {},
  timers: [],
  levels: Object.fromEntries(TRACKS.map((t) => [t.id, 0])),
  masterVol: 70,
  panel: null,
  raf: 0,
  sleepTimer: 0,
  sleepEnd: 0,
};

function makeNoiseBuffer(ctx) {
  const len = ctx.sampleRate * 4;
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let last = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.0168980;
      const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.09;
      b6 = w * 0.115926;
      last = (last + 0.02 * w) / 1.02;
      d[i] = ch === 0 ? pink * 0.7 + last * 0.9 : pink * 0.8 + last * 0.8;
    }
  }
  return buf;
}

function makeLoop(ctx, buf, filterType, freq, q = 0.7) {
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const flt = ctx.createBiquadFilter();
  flt.type = filterType;
  flt.frequency.value = freq;
  flt.Q.value = q;
  src.connect(flt);
  src.start();
  return flt;
}

function ensureAudio() {
  if (A.ctx) {
    if (A.ctx.state === "suspended") A.ctx.resume().catch(() => {});
    return A.ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) { toast("Web Audio is not available in this browser."); return null; }
  const ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = (A.masterVol / 100) * 0.75;
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 64;
  analyser.smoothingTimeConstant = 0.82;
  master.connect(analyser);
  analyser.connect(ctx.destination);

  const buf = makeNoiseBuffer(ctx);
  A.ctx = ctx;
  A.master = master;
  A.analyser = analyser;
  A.noiseBuf = buf;

  const mkGain = (id) => {
    const g = ctx.createGain();
    g.gain.value = 0;
    g.connect(master);
    A.gains[id] = g;
    return g;
  };

  // Rain: warm bandpass hiss
  makeLoop(ctx, buf, "bandpass", 1350, 0.45).connect(mkGain("rain"));

  // Fire: deep rumble + crackles
  const fireG = mkGain("fire");
  makeLoop(ctx, buf, "lowpass", 240, 0.9).connect(fireG);
  A.timers.push(setInterval(() => {
    if (!A.levels.fire || !A.ctx) return;
    if (Math.random() > 0.45) return;
    const osc = ctx.createBufferSource();
    const b = ctx.createBuffer(1, 320, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
    osc.buffer = b;
    const f = ctx.createBiquadFilter();
    f.type = "highpass";
    f.frequency.value = 1800 + Math.random() * 2200;
    const p = ctx.createGain();
    p.gain.value = 0.16;
    osc.connect(f).connect(p).connect(fireG);
    osc.start();
  }, 190));

  // Ocean: slow LFO-modulated surf
  const oceanG = mkGain("ocean");
  const oceanF = makeLoop(ctx, buf, "lowpass", 520, 0.6);
  const lfo = ctx.createOscillator();
  const lfoG = ctx.createGain();
  lfo.frequency.value = 0.13;
  lfoG.gain.value = 260;
  lfo.connect(lfoG).connect(oceanF.frequency);
  lfo.start();
  oceanF.connect(oceanG);

  // Wind: sweeping bandpass
  const windG = mkGain("wind");
  const windF = makeLoop(ctx, buf, "bandpass", 420, 2.2);
  const wlfo = ctx.createOscillator();
  const wlfoG = ctx.createGain();
  wlfo.frequency.value = 0.08;
  wlfoG.gain.value = 190;
  wlfo.connect(wlfoG).connect(windF.frequency);
  wlfo.start();
  windF.connect(windG);

  // Café: soft warm mid-band
  makeLoop(ctx, buf, "bandpass", 620, 0.9).connect(mkGain("cafe"));

  // Train: rhythmic gentle rail clack
  const trainG = mkGain("train");
  makeLoop(ctx, buf, "lowpass", 190, 1.1).connect(trainG);
  let beat = 0;
  A.timers.push(setInterval(() => {
    if (!A.levels.train || !A.ctx) return;
    beat = (beat + 1) % 4;
    if (beat === 2 || beat === 3) return;
    const src = ctx.createBufferSource();
    const b = ctx.createBuffer(1, 900, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
    src.buffer = b;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = beat === 0 ? 150 : 210;
    const g = ctx.createGain();
    g.gain.value = beat === 0 ? 0.25 : 0.17;
    src.connect(f).connect(g).connect(trainG);
    src.start();
  }, 240));

  // Astral Drone: shimmering detuned C-G-D pad
  const droneG = mkGain("drone");
  [130.81, 196.0, 293.66].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = i === 0 ? "sine" : "triangle";
    osc.frequency.value = freq;
    osc.detune.value = (i - 1) * 6;
    const g = ctx.createGain();
    g.gain.value = i === 0 ? 0.12 : 0.06;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 620;
    osc.connect(f).connect(g).connect(droneG);
    osc.start();
  });

  // Vinyl Crackle: sparse warm dust pops
  const vinylG = mkGain("vinyl");
  makeLoop(ctx, buf, "bandpass", 900, 0.35).connect(vinylG);
  A.timers.push(setInterval(() => {
    if (!A.levels.vinyl || !A.ctx) return;
    if (Math.random() > 0.35) return;
    const src = ctx.createBufferSource();
    const b = ctx.createBuffer(1, 140, ctx.sampleRate);
    const d = b.getChannelData(0);
    d[0] = (Math.random() * 2 - 1) * 0.9;
    src.buffer = b;
    const g = ctx.createGain();
    g.gain.value = 0.22;
    src.connect(g).connect(vinylG);
    src.start();
  }, 140));

  return ctx;
}

function setTrackLevel(id, pct) {
  const v = Math.max(0, Math.min(100, +pct || 0));
  A.levels[id] = v;
  if (v > 0 && !A.ctx) ensureAudio();
  if (A.gains[id] && A.ctx) {
    A.gains[id].gain.setTargetAtTime((v / 100) * 0.72, A.ctx.currentTime, 0.09);
  }
}

function applyLevels(levels) {
  TRACKS.forEach((t) => setTrackLevel(t.id, levels[t.id] || 0));
  renderTracks();
}

function stopAll() {
  Object.keys(A.levels).forEach((id) => setTrackLevel(id, 0));
  clearTimeout(A.sleepTimer);
  A.sleepTimer = 0;
  A.sleepEnd = 0;
  renderTracks();
}

function startSleep(mins) {
  clearTimeout(A.sleepTimer);
  if (!mins) { A.sleepEnd = 0; toast("Sleep timer cleared."); return; }
  A.sleepEnd = Date.now() + mins * 60_000;
  A.sleepTimer = setTimeout(() => {
    if (A.master && A.ctx) {
      A.master.gain.setTargetAtTime(0.001, A.ctx.currentTime, 1.5);
    }
    setTimeout(() => {
      stopAll();
      if (A.master && A.ctx) A.master.gain.value = (A.masterVol / 100) * 0.75;
      toast("Mood Mixer faded out. Sweet dreams.");
    }, 3200);
  }, mins * 60_000);
  toast(`Fading out in ${mins} min.`);
}

function startVisualizer() {
  cancelAnimationFrame(A.raf);
  const cv = $("#mm-viz", A.panel);
  if (!cv) return;
  const g = cv.getContext("2d");
  const bins = new Uint8Array(A.analyser ? A.analyser.frequencyBinCount : 32);

  const draw = () => {
    if (!A.panel || !cv.isConnected) return;
    g.clearRect(0, 0, cv.width, cv.height);
    const anyOn = Object.values(A.levels).some((v) => v > 0);
    if (A.analyser && anyOn) {
      A.analyser.getByteFrequencyData(bins);
    } else {
      bins.fill(0);
    }
    const bars = 24;
    const bw = cv.width / bars;
    for (let i = 0; i < bars; i++) {
      const raw = anyOn ? (bins[i] || 0) / 255 : 0.04;
      const h = Math.max(4, raw * cv.height * 0.92);
      const grad = g.createLinearGradient(0, cv.height, 0, cv.height - h);
      grad.addColorStop(0, "rgba(224, 112, 47, 0.95)");
      grad.addColorStop(1, "rgba(255, 211, 107, 0.85)");
      g.fillStyle = grad;
      const x = i * bw + 2;
      g.beginPath();
      g.roundRect(x, cv.height - h, bw - 4, h, 3);
      g.fill();
    }
    A.raf = requestAnimationFrame(draw);
  };
  A.raf = requestAnimationFrame(draw);
}

function renderTracks() {
  if (!A.panel) return;
  const list = $("#mm-tracks", A.panel);
  if (list) {
    list.innerHTML = TRACKS.map((t) => {
      const v = A.levels[t.id] || 0;
      return `<div class="mm-row${v > 0 ? " on" : ""}">
        <span class="mm-em" aria-hidden="true">${t.emoji}</span>
        <div class="mm-lbl"><b>${t.label}</b><small>${t.desc}</small></div>
        <input type="range" min="0" max="100" value="${v}" data-tid="${t.id}" aria-label="${t.label} volume">
        <span class="mm-val">${v}%</span>
      </div>`;
    }).join("");
    list.querySelectorAll("input[data-tid]").forEach((inp) => {
      inp.oninput = (e) => {
        const id = e.target.dataset.tid;
        const v = +e.target.value;
        setTrackLevel(id, v);
        e.target.closest(".mm-row").classList.toggle("on", v > 0);
        e.target.nextElementSibling.textContent = `${v}%`;
      };
    });
  }
  const savedBox = $("#mm-saved", A.panel);
  if (savedBox) {
    const custom = loadCustom();
    savedBox.innerHTML = custom.length
      ? custom.map((c, i) => `<span class="rs-pin-pill"><button type="button" data-cm="${i}" style="all:unset;cursor:pointer">${esc(c.name)}</button><button type="button" data-cdel="${i}" aria-label="Delete ${esc(c.name)}">×</button></span>`).join("")
      : "";
  }
}

export function applyMoodPreset(levels, name = "") {
  applyLevels(levels || {});
  if (name) toast(`Playing “${name}”`);
}
export function stopMoodMixer() {
  stopAll();
}
export function openMoodMixer(force) {
  const open = force !== undefined ? force : !A.panel;
  if (!open) {
    cancelAnimationFrame(A.raf);
    A.panel?.remove();
    A.panel = null;
    return;
  }
  if (A.panel) return;

  const p = document.createElement("aside");
  p.className = "mm-panel";
  p.setAttribute("role", "dialog");
  p.setAttribute("aria-label", "Kitsune Mood Mixer");
  p.innerHTML = `
    <div class="rs-drawer-head">
      <span class="rs-drawer-title">Mood Mixer <span class="rs-badge">LIVE</span></span>
      <div style="display:flex;gap:5px">
        <button type="button" class="rs-btn rs-btn-sm" id="mm-stop">Mute All</button>
        <button type="button" class="rs-btn rs-btn-sm" id="mm-x">Hide</button>
      </div>
    </div>
    <canvas id="mm-viz" width="320" height="52" class="mm-viz" aria-hidden="true"></canvas>
    <div class="rs-sec">
      <div class="rs-sec-label"><span>Curated Mood Mixes</span></div>
      <div class="rs-chip-row" id="mm-moods">
        ${MOODS.map((m, i) => `<button type="button" class="rs-chip" data-mood="${i}">${esc(m.name)}</button>`).join("")}
      </div>
      <div class="rs-chip-row" id="mm-saved" style="margin-top:6px"></div>
    </div>
    <div class="rs-sec" id="mm-tracks"></div>
    <div class="rs-sec" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;justify-content:space-between">
      <div class="rs-chip-row">
        <button type="button" class="rs-chip" data-slp="15">15m</button>
        <button type="button" class="rs-chip" data-slp="30">30m</button>
        <button type="button" class="rs-chip" data-slp="60">60m</button>
      </div>
      <button type="button" class="rs-btn rs-btn-accent rs-btn-sm" id="mm-save">Save Mix</button>
    </div>
  `;
  document.body.append(p);
  A.panel = p;

  $("#mm-x", p).onclick = () => openMoodMixer(false);
  $("#mm-stop", p).onclick = stopAll;
  $("#mm-moods", p).onclick = (e) => {
    const b = e.target.closest("[data-mood]");
    if (!b) return;
    import("./ambience.js").then((a) => a.stopSoundscape?.()).catch(() => {});
    const mood = MOODS[+b.dataset.mood];
    applyLevels(mood.levels);
    toast(`Playing “${mood.name}”`);
  };
  p.addEventListener("click", (e) => {
    const slp = e.target.closest("[data-slp]");
    if (slp) { startSleep(+slp.dataset.slp); return; }
    const cm = e.target.closest("[data-cm]");
    if (cm) { const c = loadCustom()[+cm.dataset.cm]; if (c) { applyLevels(c.levels); toast(`Loaded “${c.name}”`); } return; }
    const del = e.target.closest("[data-cdel]");
    if (del) { const list = loadCustom(); list.splice(+del.dataset.cdel, 1); saveCustom(list); renderTracks(); return; }
  });
  $("#mm-save", p).onclick = () => {
    const active = Object.fromEntries(Object.entries(A.levels).filter(([, v]) => v > 0));
    if (!Object.keys(active).length) return toast("Turn up at least one track first.");
    const name = prompt("Name this custom mood mix:", "Late Night Reading")?.trim();
    if (!name) return;
    saveCustom([...loadCustom(), { name, levels: active }]);
    renderTracks();
    toast(`Saved “${name}”!`);
  };

  renderTracks();
  startVisualizer();
}
