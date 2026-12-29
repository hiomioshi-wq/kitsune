// Kitsune Soundscape — Procedural Web Audio Mixer + Live Atmospheric Canvas
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const CHANNELS = [
  { id: "rain", name: "Soft Rain", icon: "🌧️" },
  { id: "wind", name: "Night Wind", icon: "🌬️" },
  { id: "drone", name: "Warm Drone", icon: "🌌" },
  { id: "bell", name: "Temple Bell", icon: "🔔" },
  { id: "hearth", name: "Hearth", icon: "🔥" },
  { id: "binaural", name: "Alpha 10Hz", icon: "🧠" },
];

const PRESETS = {
  library: { rain: 55, wind: 20, drone: 35, bell: 25, hearth: 15, binaural: 0 },
  shrine:  { rain: 75, wind: 35, drone: 15, bell: 65, hearth: 0,  binaural: 0 },
  tea:     { rain: 20, wind: 45, drone: 40, bell: 35, hearth: 25, binaural: 15 },
  focus:   { rain: 30, wind: 0,  drone: 45, bell: 0,  hearth: 0,  binaural: 60 },
  newyear: { rain: 28, wind: 22, drone: 42, bell: 82, hearth: 48, binaural: 12 },
  hearth:  { rain: 15, wind: 10, drone: 25, bell: 0,  hearth: 85, binaural: 0 },
  off:     { rain: 0,  wind: 0,  drone: 0,  bell: 0,  hearth: 0,  binaural: 0 },
};

const store = {
  get(k, fb) { try { const v = localStorage.getItem(`kitsuneAmbient.${k}`); return v ? JSON.parse(v) : fb; } catch { return fb; } },
  set(k, v) { try { localStorage.setItem(`kitsuneAmbient.${k}`, JSON.stringify(v)); } catch {} },
};

const state = {
  levels: { ...PRESETS.library, ...store.get("levels", {}) },
  master: store.get("master", 65),
  audioOn: false,
  sessions: store.get("sessions", 0),
  durationSec: 25 * 60,
  remainingSec: 25 * 60,
  timerRunning: false,
  timerInt: 0,
  breathOn: false,
  breathPhase: 0,
  breathInt: 0,
  ctx: null,
  masterGain: null,
  gains: {},
  bellTimer: 0,
  crackleTimer: 0,
};

// ==================== WEB AUDIO ENGINE ====================
function makeNoiseBuffer(ctx, pink = false) {
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  if (!pink) {
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  } else {
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.95 * b2 + w * 0.048;
      d[i] = (b0 + b1 + b2 + w * 0.06) * 1.8;
    }
  }
  return buf;
}

function ringBell(vol = 0.14) {
  if (!state.ctx || !state.masterGain) return;
  const now = state.ctx.currentTime;
  const osc = state.ctx.createOscillator();
  const over = state.ctx.createOscillator();
  const g = state.ctx.createGain();
  osc.type = "sine"; osc.frequency.value = 396;
  over.type = "sine"; over.frequency.value = 792;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(vol, now + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);
  osc.connect(g); over.connect(g); g.connect(state.masterGain);
  osc.start(now); over.start(now);
  osc.stop(now + 4.4); over.stop(now + 4.4);
}

function ensureAudio() {
  if (state.ctx) { if (state.ctx.state === "suspended") state.ctx.resume(); return; }
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const master = ctx.createGain();
  master.gain.value = (state.master / 100) * 0.55;
  master.connect(ctx.destination);
  state.ctx = ctx; state.masterGain = master;

  const mkGain = (id) => {
    const g = ctx.createGain();
    g.gain.value = (state.levels[id] || 0) / 100;
    g.connect(master);
    state.gains[id] = g;
    return g;
  };

  // Rain
  const rainSrc = ctx.createBufferSource();
  rainSrc.buffer = makeNoiseBuffer(ctx, true); rainSrc.loop = true;
  const rainFilt = ctx.createBiquadFilter(); rainFilt.type = "lowpass"; rainFilt.frequency.value = 1150;
  rainSrc.connect(rainFilt); rainFilt.connect(mkGain("rain")); rainSrc.start();

  // Wind
  const windSrc = ctx.createBufferSource();
  windSrc.buffer = makeNoiseBuffer(ctx, false); windSrc.loop = true;
  const windFilt = ctx.createBiquadFilter(); windFilt.type = "bandpass"; windFilt.frequency.value = 280; windFilt.Q.value = 2.2;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 140;
  lfo.connect(lfoGain); lfoGain.connect(windFilt.frequency); lfo.start();
  windSrc.connect(windFilt); windFilt.connect(mkGain("wind")); windSrc.start();

  // Warm drone
  const droneG = mkGain("drone");
  [110, 164.81, 220].forEach((f, i) => {
    const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f;
    const og = ctx.createGain(); og.gain.value = i === 0 ? 0.14 : 0.06;
    o.connect(og); og.connect(droneG); o.start();
  });

  // Hearth rumble
  const hearthSrc = ctx.createBufferSource();
  hearthSrc.buffer = makeNoiseBuffer(ctx, true); hearthSrc.loop = true;
  const hearthFilt = ctx.createBiquadFilter(); hearthFilt.type = "lowpass"; hearthFilt.frequency.value = 210;
  hearthSrc.connect(hearthFilt); hearthFilt.connect(mkGain("hearth")); hearthSrc.start();

  // Alpha 10Hz binaural
  const binG = mkGain("binaural");
  const merger = ctx.createChannelMerger(2);
  const oL = ctx.createOscillator(), oR = ctx.createOscillator();
  const gBin = ctx.createGain(); gBin.gain.value = 0.08;
  oL.frequency.value = 200; oR.frequency.value = 210;
  oL.connect(merger, 0, 0); oR.connect(merger, 0, 1);
  merger.connect(gBin); gBin.connect(binG);
  oL.start(); oR.start();

  // Bell periodic chime
  state.gains.bell = mkGain("bell");
  clearInterval(state.bellTimer);
  state.bellTimer = setInterval(() => {
    if (!state.audioOn) return;
    const lv = (state.levels.bell || 0) / 100;
    if (lv > 0.05 && Math.random() < 0.55) ringBell(lv * 0.22);
  }, 5500);

  // Hearth crackle pops
  clearInterval(state.crackleTimer);
  state.crackleTimer = setInterval(() => {
    if (!state.audioOn || !state.levels.hearth) return;
    const lv = state.levels.hearth / 100;
    if (Math.random() < 0.45 * lv) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle"; o.frequency.value = 1400 + Math.random() * 2200;
      const now = ctx.currentTime;
      g.gain.setValueAtTime(0.05 * lv, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
      o.connect(g); g.connect(master); o.start(now); o.stop(now + 0.03);
    }
  }, 420);
}

function syncAudioLevels() {
  if (!state.masterGain) return;
  state.masterGain.gain.value = state.audioOn ? (state.master / 100) * 0.55 : 0;
  for (const ch of CHANNELS) {
    if (state.gains[ch.id]) state.gains[ch.id].gain.value = (state.levels[ch.id] || 0) / 100;
  }
}

function toggleAudio(force) {
  state.audioOn = force != null ? force : !state.audioOn;
  if (state.audioOn) ensureAudio();
  syncAudioLevels();
  const btn = $("#master-mute");
  btn.textContent = state.audioOn ? "Audio On" : "Audio Off";
  btn.classList.toggle("on", state.audioOn);
}

// ==================== MIXER UI ====================
function renderFaders() {
  $("#fader-list").innerHTML = CHANNELS.map((c) => `
    <div class="fader-row">
      <div class="fader-ico" aria-hidden="true">${c.icon}</div>
      <div class="fader-name">${c.name}</div>
      <input type="range" min="0" max="100" value="${state.levels[c.id] || 0}" data-ch="${c.id}" aria-label="${c.name} volume">
      <span class="fader-val" id="val-${c.id}">${state.levels[c.id] || 0}%</span>
    </div>
  `).join("");
  $$("[data-ch]").forEach((inp) => {
    inp.oninput = () => {
      const id = inp.dataset.ch;
      state.levels[id] = Number(inp.value);
      $(`#val-${id}`).textContent = `${state.levels[id]}%`;
      store.set("levels", state.levels);
      if (!state.audioOn && state.levels[id] > 0) toggleAudio(true);
      syncAudioLevels();
    };
  });
}

// ==================== TIMER & BREATHING ====================
const RING_CIRC = 729;
function updateTimerUI() {
  const m = Math.floor(state.remainingSec / 60);
  const s = state.remainingSec % 60;
  $("#orb-time").textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  const pct = 1 - state.remainingSec / Math.max(1, state.durationSec);
  $("#ring-fill").style.strokeDashoffset = String(RING_CIRC * (1 - pct));
  $("#session-stat").textContent = `${state.sessions} focus session${state.sessions === 1 ? "" : "s"} completed today`;
}

function toggleTimer() {
  if (state.timerRunning) {
    state.timerRunning = false;
    clearInterval(state.timerInt);
    $("#timer-toggle").textContent = "Resume Focus";
    return;
  }
  state.timerRunning = true;
  if (!state.audioOn) toggleAudio(true);
  $("#timer-toggle").textContent = "Pause";
  $("#orb-breath").textContent = "Stay soft and present";
  state.timerInt = setInterval(() => {
    state.remainingSec = Math.max(0, state.remainingSec - 1);
    updateTimerUI();
    if (state.remainingSec === 0) {
      clearInterval(state.timerInt);
      state.timerRunning = false;
      state.sessions++;
      store.set("sessions", state.sessions);
      ringBell(0.28);
      $("#timer-toggle").textContent = "Start Focus";
      $("#orb-breath").textContent = "Session complete";
      state.remainingSec = state.durationSec;
      updateTimerUI();
    }
  }, 1000);
}

function toggleBreathing() {
  state.breathOn = !state.breathOn;
  $("#breath-toggle").classList.toggle("active", state.breathOn);
  const core = $("#orb-core");
  const label = $("#orb-breath");
  clearInterval(state.breathInt);
  core.classList.remove("breathe-in", "breathe-out");
  if (!state.breathOn) { label.textContent = state.timerRunning ? "Stay soft and present" : "Press play to begin"; return; }
  const phases = [
    ["Inhale slowly…", "breathe-in"],
    ["Hold gently…", "breathe-in"],
    ["Exhale fully…", "breathe-out"],
    ["Rest empty…", "breathe-out"],
  ];
  state.breathPhase = 0;
  const run = () => {
    const [txt, cls] = phases[state.breathPhase % 4];
    label.textContent = txt;
    core.className = `orb-core ${cls}`;
    state.breathPhase++;
  };
  run();
  state.breathInt = setInterval(run, 4000);
}

// ==================== LIVE REACTIVE SKY CANVAS ====================
function startVisualizer() {
  const canvas = $("#sky-canvas"), ctx = canvas.getContext("2d");
  let W = 0, H = 0;
  const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
  resize(); window.addEventListener("resize", resize);

  const flies = Array.from({ length: 42 }, () => ({
    x: Math.random() * W, y: Math.random() * H, r: 1.2 + Math.random() * 2.4,
    vx: (Math.random() - 0.5) * 0.35, vy: -0.15 - Math.random() * 0.3, a: Math.random() * Math.PI * 2,
  }));
  const drops = Array.from({ length: 90 }, () => ({
    x: Math.random() * W, y: Math.random() * H, len: 10 + Math.random() * 18, sp: 6 + Math.random() * 5,
  }));

  const loop = () => {
    const g = ctx.createRadialGradient(W * 0.35, H * 0.42, 40, W * 0.5, H * 0.5, Math.max(W, H) * 0.8);
    g.addColorStop(0, "#151a30");
    g.addColorStop(0.55, "#0b0e1c");
    g.addColorStop(1, "#05070e");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // Rain intensity responds live to Soft Rain slider!
    const rainAlpha = Math.min(0.45, ((state.levels.rain || 0) / 100) * 0.42);
    if (rainAlpha > 0.02) {
      ctx.strokeStyle = `rgba(175, 210, 255, ${rainAlpha})`;
      ctx.lineWidth = 1;
      for (const d of drops) {
        d.y += d.sp; d.x -= 0.7;
        if (d.y > H) { d.y = -20; d.x = Math.random() * W; }
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 2, d.y + d.len); ctx.stroke();
      }
    }

    // Warm fireflies respond to Hearth/Drone
    const glowBoost = 0.5 + ((state.levels.hearth || 0) + (state.levels.drone || 0)) / 300;
    for (const f of flies) {
      f.a += 0.02; f.x += f.vx + Math.sin(f.a) * 0.15; f.y += f.vy;
      if (f.y < -10) { f.y = H + 10; f.x = Math.random() * W; }
      const alpha = (0.2 + Math.sin(f.a) * 0.18) * glowBoost;
      ctx.fillStyle = `rgba(242, 180, 100, ${Math.min(0.85, alpha)})`;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(loop);
  };
  loop();
}

// ==================== WIRE ====================
function wire() {
  renderFaders();
  updateTimerUI();
  startVisualizer();

  $("#master-mute").onclick = () => toggleAudio();
  $("#master-vol").value = String(state.master);
  $("#master-vol-v").textContent = `${state.master}%`;
  $("#master-vol").oninput = (e) => {
    state.master = Number(e.target.value);
    $("#master-vol-v").textContent = `${state.master}%`;
    store.set("master", state.master);
    syncAudioLevels();
  };

  $$(".preset-chip").forEach((b) => {
    b.onclick = () => {
      const p = PRESETS[b.dataset.preset];
      if (!p) return;
      state.levels = { ...p };
      store.set("levels", state.levels);
      $$(".preset-chip").forEach((x) => x.classList.toggle("active", x === b));
      renderFaders();
      if (b.dataset.preset !== "off" && !state.audioOn) toggleAudio(true);
      if (b.dataset.preset === "off") toggleAudio(false);
      syncAudioLevels();
    };
  });

  $("#timer-toggle").onclick = toggleTimer;
  $("#timer-reset").onclick = () => {
    clearInterval(state.timerInt); state.timerRunning = false;
    state.remainingSec = state.durationSec;
    $("#timer-toggle").textContent = "Start Focus";
    updateTimerUI();
  };
  $("#breath-toggle").onclick = toggleBreathing;

  $$(".mode-pill").forEach((b) => {
    b.onclick = () => {
      clearInterval(state.timerInt); state.timerRunning = false;
      state.durationSec = Number(b.dataset.min) * 60;
      state.remainingSec = state.durationSec;
      $("#orb-mode").textContent = b.textContent.replace(/^\d+m\s*/, "");
      $("#timer-toggle").textContent = "Start Focus";
      $$(".mode-pill").forEach((x) => x.classList.toggle("active", x === b));
      updateTimerUI();
    };
  });
}

wire();
