// Kitsune Arcade — Standalone Game Sanctuary (8 playable games, Web Audio SFX, local high scores & trophies)

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ==================== SCOPED STORAGE (kitsuneArcade.*) ====================
const store = {
  get(k, fb) { try { const v = localStorage.getItem(`kitsuneArcade.${k}`); return v ? JSON.parse(v) : fb; } catch { return fb; } },
  set(k, v) { try { localStorage.setItem(`kitsuneArcade.${k}`, JSON.stringify(v)); } catch {} },
};

const state = {
  prefs: { theme: "dark", muted: false, ...store.get("prefs", {}) },
  scores: store.get("scores", {}),
  koban: store.get("koban", 0),
  trophies: store.get("trophies", {}),
  activeGame: null,
  cleanup: null,
};

const savePrefs = () => store.set("prefs", state.prefs);
const saveScores = () => store.set("scores", state.scores);
const saveKoban = () => store.set("koban", state.koban);
const saveTrophies = () => store.set("trophies", state.trophies);

let toastT = 0;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => { el.hidden = true; }, 2200);
}

// ==================== WEB AUDIO SYNTH SFX ====================
let audioCtx = null;
function playTone(freq = 520, dur = 0.08, type = "triangle", vol = 0.08, slide = 0) {
  if (state.prefs.muted) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), audioCtx.currentTime + dur);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch {}
}
const sfx = {
  catch: () => playTone(660, 0.09, "triangle", 0.09, 260),
  miss: () => playTone(190, 0.16, "sawtooth", 0.07, -80),
  jump: () => playTone(360, 0.11, "sine", 0.08, 220),
  hit: () => playTone(520, 0.06, "square", 0.05, 80),
  flip: () => playTone(440, 0.05, "sine", 0.06, 90),
  key: () => playTone(740, 0.035, "sine", 0.035),
  win: () => { playTone(523, 0.12, "triangle", 0.09); setTimeout(() => playTone(659, 0.12, "triangle", 0.09), 90); setTimeout(() => playTone(784, 0.22, "triangle", 0.1), 180); },
};

// ==================== CATALOG & TROPHIES ====================
const GAMES = [
  { id: "lantern", title: "Lantern Catch", icon: "🏮", tag: "Reflex", hint: "Move mouse / touch or ← → arrows", desc: "Catch falling paper lanterns, dodge dark embers, and build fiery combo multipliers." },
  { id: "runner", title: "Kitsune Run", icon: "🦊", tag: "Runner", hint: "Space / ↑ / tap to jump", desc: "Leap across moonlit torii gates and gather floating foxfire orbs across endless rooftops." },
  { id: "breaker", title: "Foxfire Breaker", icon: "🧱", tag: "Classic", hint: "Move mouse / touch or ← → arrows", desc: "Shatter glowing lantern walls and obsidian bricks across escalating shrine stages." },
  { id: "sprint", title: "Inkwell Sprint", icon: "⌨️", tag: "Typing", hint: "Type the passage as fast as you can", desc: "Race through cozy Kitsune folklore lines with live WPM and accuracy scoring." },
  { id: "cipher", title: "Foxfire Cipher", icon: "📜", tag: "Word", hint: "Click letters or use your keyboard", desc: "Deduce hidden literary words before your six spirit flames fade out." },
  { id: "memory", title: "Shrine Memory", icon: "🎴", tag: "Puzzle", hint: "Match all spirit tile pairs", desc: "Flip and pair ornate Kitsune keepsakes with minimal moves for maximum Koban." },
  { id: "snake", title: "Lantern Snake", icon: "🐍", tag: "Classic", hint: "Arrow keys or WASD to steer", desc: "Guide the glowing lantern spirit through the shrine garden and grow longer." },
  { id: "tiles", title: "Spirit 2048", icon: "✨", tag: "Puzzle", hint: "Arrow keys / WASD to slide tiles", desc: "Merge matching spirit embers to climb from 2 toward the radiant 2048 lantern." },
];

const TROPHIES = [
  { id: "lantern-300", icon: "🏮", title: "Lantern Keeper", desc: "Score 300+ in Lantern Catch" },
  { id: "runner-400", icon: "🦊", title: "Rooftop Spirit", desc: "Score 400+ in Kitsune Run" },
  { id: "breaker-250", icon: "🧱", title: "Brick Mystic", desc: "Score 250+ in Foxfire Breaker" },
  { id: "sprint-60", icon: "⌨️", title: "Swift Brush", desc: "Finish Inkwell Sprint at 60+ WPM" },
  { id: "cipher-win", icon: "📜", title: "Cipher Scribe", desc: "Solve a Foxfire Cipher word" },
  { id: "memory-win", icon: "🎴", title: "Calm Mind", desc: "Clear Shrine Memory in 18 moves or fewer" },
  { id: "snake-120", icon: "🐍", title: "Garden Serpent", desc: "Score 120+ in Lantern Snake" },
  { id: "tiles-256", icon: "✨", title: "Radiant Merge", desc: "Reach a 256 tile in Spirit 2048" },
];

function recordScore(gameId, score) {
  const s = Math.max(0, Math.round(score));
  $("#stage-score").textContent = String(s);
  const prev = state.scores[gameId] || 0;
  if (s > prev) {
    state.scores[gameId] = s;
    saveScores();
    $("#stage-best").textContent = String(s);
  }
}

function isNewYearsEventActive() {
  const d = new Date();
  return (d.getFullYear() === 2026 && d.getMonth() === 11 && d.getDate() >= 26)
    || (d.getFullYear() === 2027 && d.getMonth() === 0 && d.getDate() <= 7);
}

function awardKoban(amount) {
  if (amount <= 0) return;
  const mult = isNewYearsEventActive() ? 2 : 1;
  state.koban += amount * mult;
  saveKoban();
  updateHud();
}

function unlockTrophy(id) {
  if (state.trophies[id]) return;
  state.trophies[id] = Date.now();
  saveTrophies();
  const t = TROPHIES.find((x) => x.id === id);
  if (t) toast(`Trophy unlocked: ${t.icon} ${t.title}!`);
  updateHud();
}

function updateHud() {
  $("#hud-koban").textContent = String(state.koban);
  $("#hud-trophies").textContent = `${Object.keys(state.trophies).length}/${TROPHIES.length}`;
}

function applyTheme() {
  document.documentElement.dataset.theme = state.prefs.theme;
  $("#sound-btn").innerHTML = `<svg><use href="#${state.prefs.muted ? "i-muted" : "i-sound"}"/></svg>`;
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", state.prefs.theme === "dark" ? "#0c0e18" : "#f6f1e7");
}

function renderLobby() {
  updateHud();
  $("#cabinet-grid").innerHTML = GAMES.map((g) => `
    <button class="cabinet-card" type="button" data-game="${g.id}">
      <div class="cab-top">
        <div class="cab-icon" aria-hidden="true">${g.icon}</div>
        <span class="cab-tag">${g.tag}</span>
      </div>
      <div>
        <h3 class="cab-title">${esc(g.title)}</h3>
        <p class="cab-desc">${esc(g.desc)}</p>
      </div>
      <div class="cab-foot">
        <span>Best <strong>${state.scores[g.id] || 0}</strong></span>
        <span class="cab-play">Play ›</span>
      </div>
    </button>
  `).join("");

  $$("[data-game]", $("#cabinet-grid")).forEach((b) => {
    b.onclick = () => launchGame(b.dataset.game);
  });

  $("#trophy-grid").innerHTML = TROPHIES.map((t) => {
    const ok = !!state.trophies[t.id];
    return `
      <div class="trophy-card ${ok ? "unlocked" : ""}">
        <div class="trophy-ico" aria-hidden="true">${t.icon}</div>
        <div>
          <strong>${esc(t.title)}</strong>
          <span>${esc(t.desc)}</span>
        </div>
      </div>
    `;
  }).join("");
}

function launchGame(id) {
  stopActiveGame();
  const g = GAMES.find((x) => x.id === id);
  if (!g) return;
  state.activeGame = id;
  $("#lobby-view").hidden = true;
  $("#stage-view").hidden = false;
  $("#stage-title").textContent = `${g.icon} ${g.title}`;
  $("#stage-hint").textContent = g.hint;
  $("#stage-score").textContent = "0";
  $("#stage-best").textContent = String(state.scores[id] || 0);

  const mount = $("#game-mount");
  mount.innerHTML = "";
  if (id === "lantern") state.cleanup = mountLanternCatch(mount);
  else if (id === "runner") state.cleanup = mountKitsuneRun(mount);
  else if (id === "breaker") state.cleanup = mountFoxfireBreaker(mount);
  else if (id === "sprint") state.cleanup = mountInkwellSprint(mount);
  else if (id === "cipher") state.cleanup = mountFoxfireCipher(mount);
  else if (id === "memory") state.cleanup = mountShrineMemory(mount);
  else if (id === "snake") state.cleanup = mountLanternSnake(mount);
  else if (id === "tiles") state.cleanup = mountSpirit2048(mount);
}

function stopActiveGame() {
  if (typeof state.cleanup === "function") {
    try { state.cleanup(); } catch {}
  }
  state.cleanup = null;
}

function backToLobby() {
  stopActiveGame();
  state.activeGame = null;
  $("#stage-view").hidden = true;
  $("#lobby-view").hidden = false;
  renderLobby();
}

// ==================== GAME 1: LANTERN CATCH ====================
function mountLanternCatch(mount) {
  const W = 720, H = 450;
  mount.innerHTML = `<div class="game-canvas-wrap"><canvas width="${W}" height="${H}"></canvas><div class="canvas-overlay" id="ov"><h3>Lantern Catch</h3><p>Catch glowing lanterns for points &amp; combos. Avoid dark embers!</p><button class="pill-btn primary" id="ov-start">Start Game</button></div></div>`;
  const canvas = $("canvas", mount), ctx = canvas.getContext("2d"), ov = $("#ov", mount);
  let raf = 0, running = false, score = 0, lives = 3, combo = 0, px = W / 2, items = [], parts = [], spawnT = 0, t = 0;
  const keys = {};

  const reset = () => {
    score = 0; lives = 3; combo = 0; items = []; parts = []; spawnT = 0; t = 0; px = W / 2;
    recordScore("lantern", 0);
    running = true; ov.hidden = true;
    loop();
  };

  const burst = (x, y, col) => {
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * Math.PI * 2, sp = 1.5 + Math.random() * 3.5;
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 2 + Math.random() * 3, life: 1, col });
    }
  };

  const loop = () => {
    if (!running) return;
    t++;
    if (keys.ArrowLeft) px -= 9;
    if (keys.ArrowRight) px += 9;
    px = clamp(px, 46, W - 46);

    spawnT--;
    if (spawnT <= 0) {
      const bad = Math.random() < Math.min(0.32, 0.16 + score / 2000);
      const gold = !bad && Math.random() < 0.18;
      items.push({ x: 30 + Math.random() * (W - 60), y: -24, vy: (bad ? 3.2 : 2.6) + Math.min(4.5, score / 220) + Math.random() * 1.4, bad, gold, r: bad ? 15 : 17 });
      spawnT = Math.max(18, 46 - Math.floor(score / 45));
    }

    ctx.fillStyle = "#0a0d1a";
    ctx.fillRect(0, 0, W, H);
    // subtle moon
    ctx.fillStyle = "rgba(255, 232, 185, 0.12)";
    ctx.beginPath(); ctx.arc(580, 90, 56, 0, Math.PI * 2); ctx.fill();

    // paddle basket
    ctx.fillStyle = "#f59e42";
    ctx.beginPath(); ctx.roundRect(px - 44, H - 46, 88, 16, 8); ctx.fill();
    ctx.fillStyle = "#ffdfaa";
    ctx.fillRect(px - 36, H - 44, 72, 4);

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.vy;
      if (it.y > H - 56 && it.y < H - 22 && Math.abs(it.x - px) < 52) {
        if (it.bad) {
          lives--; combo = 0; sfx.miss(); burst(it.x, it.y, "#ff5566");
        } else {
          combo++;
          const gain = (it.gold ? 35 : 15) + Math.min(25, combo * 2);
          score += gain; recordScore("lantern", score); sfx.catch();
          burst(it.x, it.y, it.gold ? "#ffe066" : "#f59e42");
          if (score >= 300) unlockTrophy("lantern-300");
        }
        items.splice(i, 1);
        continue;
      }
      if (it.y > H + 30) { items.splice(i, 1); continue; }

      if (it.bad) {
        ctx.fillStyle = "#2d1522"; ctx.strokeStyle = "#ff4d6d"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = it.gold ? "#ffd447" : "#f59e42";
        ctx.shadowColor = it.gold ? "#ffd447" : "#f59e42"; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.roundRect(it.x - 13, it.y - 16, 26, 32, 9); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#fff4d6";
        ctx.fillRect(it.x - 4, it.y - 10, 8, 20);
      }
    }

    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.x += p.vx; p.y += p.vy; p.life -= 0.04;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = p.life; ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = "#e8ecf5"; ctx.font = "600 14px 'IBM Plex Mono', monospace";
    ctx.fillText(`Lives: ${"♥".repeat(Math.max(0, lives))}`, 18, 28);
    if (combo > 1) ctx.fillText(`Combo ×${combo}`, 18, 50);

    if (lives <= 0) {
      running = false;
      const earned = Math.max(5, Math.floor(score / 25));
      awardKoban(earned);
      ov.innerHTML = `<h3>Game Over</h3><p>Score: <strong>${score}</strong> · Earned <strong>+${earned} Koban</strong></p><button class="pill-btn primary" id="ov-start">Play Again</button>`;
      ov.hidden = false;
      $("#ov-start", mount).onclick = reset;
      return;
    }
    raf = requestAnimationFrame(loop);
  };

  const onMove = (e) => {
    const r = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    px = ((clientX - r.left) / r.width) * W;
  };
  const onKd = (e) => { keys[e.key] = true; };
  const onKu = (e) => { keys[e.key] = false; };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("touchmove", onMove, { passive: true });
  window.addEventListener("keydown", onKd);
  window.addEventListener("keyup", onKu);
  $("#ov-start", mount).onclick = reset;

  return () => {
    running = false; cancelAnimationFrame(raf);
    window.removeEventListener("keydown", onKd);
    window.removeEventListener("keyup", onKu);
  };
}

// ==================== GAME 2: KITSUNE RUN ====================
function mountKitsuneRun(mount) {
  const W = 720, H = 450, GROUND = 365;
  mount.innerHTML = `<div class="game-canvas-wrap"><canvas width="${W}" height="${H}"></canvas><div class="canvas-overlay" id="ov"><h3>Kitsune Run</h3><p>Jump over torii barriers and collect glowing foxfire orbs. Press Space / ↑ or tap!</p><button class="pill-btn primary" id="ov-start">Start Run</button></div></div>`;
  const canvas = $("canvas", mount), ctx = canvas.getContext("2d"), ov = $("#ov", mount);
  let raf = 0, running = false, score = 0, speed = 5.6, y = GROUND, vy = 0, jumps = 0, obs = [], orbs = [], spawnT = 0, orbT = 40;

  const jump = () => {
    if (!running) return;
    if (jumps < 2) { vy = -13.2; jumps++; sfx.jump(); }
  };

  const reset = () => {
    score = 0; speed = 5.6; y = GROUND; vy = 0; jumps = 0; obs = []; orbs = []; spawnT = 50; orbT = 30;
    recordScore("runner", 0); running = true; ov.hidden = true; loop();
  };

  const loop = () => {
    if (!running) return;
    score += 0.22; speed = Math.min(11.5, 5.6 + score / 240);
    recordScore("runner", score);
    if (score >= 400) unlockTrophy("runner-400");

    vy += 0.68; y += vy;
    if (y >= GROUND) { y = GROUND; vy = 0; jumps = 0; }

    spawnT--;
    if (spawnT <= 0) {
      const h = 34 + Math.random() * 28;
      obs.push({ x: W + 20, w: 22, h });
      spawnT = Math.max(48, 92 - Math.floor(speed * 3.5) + Math.floor(Math.random() * 35));
    }
    orbT--;
    if (orbT <= 0) {
      orbs.push({ x: W + 20, y: GROUND - 70 - Math.random() * 75, r: 9 });
      orbT = 65 + Math.floor(Math.random() * 60);
    }

    ctx.fillStyle = "#0b0e1f"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#181d38"; ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.fillStyle = "#f59e42"; ctx.fillRect(0, GROUND, W, 3);

    // fox player
    ctx.fillStyle = "#f59e42";
    ctx.beginPath(); ctx.roundRect(110, y - 36, 36, 36, 8); ctx.fill();
    // fox ears
    ctx.beginPath(); ctx.moveTo(114, y - 34); ctx.lineTo(120, y - 48); ctx.lineTo(128, y - 34); ctx.fill();
    ctx.beginPath(); ctx.moveTo(128, y - 34); ctx.lineTo(136, y - 48); ctx.lineTo(142, y - 34); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillRect(134, y - 26, 6, 6);

    for (let i = obs.length - 1; i >= 0; i--) {
      const o = obs[i]; o.x -= speed;
      ctx.fillStyle = "#e0485a";
      ctx.fillRect(o.x, GROUND - o.h, o.w, o.h);
      ctx.fillRect(o.x - 5, GROUND - o.h, o.w + 10, 6);
      if (o.x < 142 && o.x + o.w > 114 && y > GROUND - o.h + 4) {
        running = false; sfx.miss();
        const earned = Math.max(5, Math.floor(score / 25)); awardKoban(earned);
        ov.innerHTML = `<h3>Run Complete</h3><p>Distance Score: <strong>${Math.round(score)}</strong> · Earned <strong>+${earned} Koban</strong></p><button class="pill-btn primary" id="ov-start">Run Again</button>`;
        ov.hidden = false; $("#ov-start", mount).onclick = reset;
        return;
      }
      if (o.x < -40) obs.splice(i, 1);
    }

    for (let i = orbs.length - 1; i >= 0; i--) {
      const o = orbs[i]; o.x -= speed;
      ctx.fillStyle = "#5eead4"; ctx.shadowColor = "#5eead4"; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      if (Math.hypot(o.x - 128, o.y - (y - 18)) < 28) {
        score += 25; sfx.catch(); orbs.splice(i, 1); continue;
      }
      if (o.x < -20) orbs.splice(i, 1);
    }

    raf = requestAnimationFrame(loop);
  };

  const onKd = (e) => { if (e.key === " " || e.key === "ArrowUp") { e.preventDefault(); jump(); } };
  canvas.addEventListener("pointerdown", jump);
  window.addEventListener("keydown", onKd);
  $("#ov-start", mount).onclick = reset;
  return () => { running = false; cancelAnimationFrame(raf); window.removeEventListener("keydown", onKd); };
}

// ==================== GAME 3: FOXFIRE BREAKER ====================
function mountFoxfireBreaker(mount) {
  const W = 720, H = 450;
  mount.innerHTML = `<div class="game-canvas-wrap"><canvas width="${W}" height="${H}"></canvas><div class="canvas-overlay" id="ov"><h3>Foxfire Breaker</h3><p>Bounce the foxfire orb to shatter all lantern bricks.</p><button class="pill-btn primary" id="ov-start">Start Game</button></div></div>`;
  const canvas = $("canvas", mount), ctx = canvas.getContext("2d"), ov = $("#ov", mount);
  let raf = 0, running = false, score = 0, px = W / 2, bx = W / 2, by = H - 80, bvx = 4.2, bvy = -4.6, bricks = [];
  const colors = ["#f59e42", "#ff6b6b", "#ffd447", "#4ecdc4", "#a78bfa"];

  const buildBricks = () => {
    bricks = [];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 9; c++) {
        bricks.push({ x: 38 + c * 72, y: 46 + r * 28, w: 64, h: 20, alive: true, col: colors[r] });
      }
    }
  };

  const reset = () => {
    score = 0; px = W / 2; bx = W / 2; by = H - 80; bvx = 4.2 * (Math.random() < 0.5 ? 1 : -1); bvy = -4.8;
    buildBricks(); recordScore("breaker", 0); running = true; ov.hidden = true; loop();
  };

  const loop = () => {
    if (!running) return;
    bx += bvx; by += bvy;
    if (bx < 10 || bx > W - 10) { bvx *= -1; sfx.hit(); }
    if (by < 10) { bvy *= -1; sfx.hit(); }
    if (by > H - 46 && by < H - 30 && Math.abs(bx - px) < 58 && bvy > 0) {
      bvy = -Math.abs(bvy);
      bvx = ((bx - px) / 50) * 6;
      sfx.hit();
    }

    let aliveCount = 0;
    for (const br of bricks) {
      if (!br.alive) continue;
      aliveCount++;
      if (bx > br.x && bx < br.x + br.w && by > br.y && by < br.y + br.h) {
        br.alive = false; bvy *= -1; score += 15; recordScore("breaker", score); sfx.catch();
        if (score >= 250) unlockTrophy("breaker-250");
      }
    }
    if (aliveCount === 0) { sfx.win(); buildBricks(); by = H - 100; bvy = -Math.min(7, Math.abs(bvy) + 0.5); }

    ctx.fillStyle = "#0a0c18"; ctx.fillRect(0, 0, W, H);
    for (const br of bricks) {
      if (!br.alive) continue;
      ctx.fillStyle = br.col;
      ctx.beginPath(); ctx.roundRect(br.x, br.y, br.w, br.h, 5); ctx.fill();
    }
    ctx.fillStyle = "#e8ecf5";
    ctx.beginPath(); ctx.roundRect(px - 52, H - 38, 104, 12, 6); ctx.fill();
    ctx.fillStyle = "#f59e42"; ctx.shadowColor = "#f59e42"; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    if (by > H + 10) {
      running = false; sfx.miss();
      const earned = Math.max(5, Math.floor(score / 20)); awardKoban(earned);
      ov.innerHTML = `<h3>Game Over</h3><p>Score: <strong>${score}</strong> · Earned <strong>+${earned} Koban</strong></p><button class="pill-btn primary" id="ov-start">Play Again</button>`;
      ov.hidden = false; $("#ov-start", mount).onclick = reset;
      return;
    }
    raf = requestAnimationFrame(loop);
  };

  const onMove = (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    px = clamp(((x - r.left) / r.width) * W, 56, W - 56);
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("touchmove", onMove, { passive: true });
  $("#ov-start", mount).onclick = reset;
  return () => { running = false; cancelAnimationFrame(raf); };
}

// ==================== GAME 4: INKWELL SPRINT ====================
const PASSAGES = [
  "Under the lantern tree where ink meets starlight, a quiet fox gathers every unfinished story and keeps it warm until morning.",
  "Between the hush of rain and the turning of a crisp page, whole cities wake inside a single lamp-lit room.",
  "Every parcel carried across the sleeping rooftops holds a letter someone waited all autumn to read.",
  "The best bookmarks are train tickets, dried maple leaves, and the quiet promise to return tomorrow night.",
];
function mountInkwellSprint(mount) {
  let target = PASSAGES[Math.floor(Math.random() * PASSAGES.length)];
  let started = 0, done = false;
  mount.innerHTML = `
    <div class="typing-box">
      <div class="typing-passage" id="tp-pass"></div>
      <input class="typing-input" id="tp-in" type="text" placeholder="Start typing the passage above…" autocomplete="off" spellcheck="false">
      <div class="typing-stats">
        <span>WPM: <strong id="tp-wpm">0</strong></span>
        <span>Accuracy: <strong id="tp-acc">100%</strong></span>
        <button class="pill-btn ghost" id="tp-new" type="button" style="margin-left:auto">New Passage</button>
      </div>
    </div>`;
  const passEl = $("#tp-pass", mount), inEl = $("#tp-in", mount);

  const draw = () => {
    const val = inEl.value;
    passEl.innerHTML = [...target].map((ch, i) => {
      if (i < val.length) return `<span class="${val[i] === ch ? "ch-ok" : "ch-bad"}">${esc(ch)}</span>`;
      if (i === val.length) return `<span class="ch-cur">${esc(ch)}</span>`;
      return esc(ch);
    }).join("");
  };

  const reset = () => {
    target = PASSAGES[Math.floor(Math.random() * PASSAGES.length)];
    started = 0; done = false; inEl.value = ""; inEl.disabled = false;
    $("#tp-wpm", mount).textContent = "0"; $("#tp-acc", mount).textContent = "100%";
    draw(); inEl.focus();
  };

  inEl.oninput = () => {
    if (done) return;
    if (!started) started = Date.now();
    sfx.key();
    const val = inEl.value;
    let ok = 0;
    for (let i = 0; i < val.length; i++) if (val[i] === target[i]) ok++;
    const acc = val.length ? Math.round((ok / val.length) * 100) : 100;
    const mins = Math.max(0.01, (Date.now() - started) / 60000);
    const wpm = Math.round((ok / 5) / mins);
    $("#tp-wpm", mount).textContent = String(wpm);
    $("#tp-acc", mount).textContent = `${acc}%`;
    draw();

    if (val === target) {
      done = true; inEl.disabled = true; sfx.win();
      recordScore("sprint", wpm);
      const earned = Math.max(10, Math.round(wpm / 4));
      awardKoban(earned);
      if (wpm >= 60) unlockTrophy("sprint-60");
      toast(`Finished at ${wpm} WPM · +${earned} Koban!`);
    }
  };
  $("#tp-new", mount).onclick = reset;
  draw(); inEl.focus();
  return () => {};
}

// ==================== GAME 5: FOXFIRE CIPHER ====================
const WORDS = [
  ["KITSUNE", "Mythical Japanese fox spirit"],
  ["LANTERN", "Glowing paper light in the night"],
  ["LIBRARY", "Sanctuary full of stories"],
  ["CHAPTER", "One division of a novel"],
  ["ORIGAMI", "Art of folding paper"],
  ["COMPASS", "Points toward your path"],
  ["INKWELL", "Glass vessel for writing ink"],
  ["ARCHIVE", "Vault preserving old records"],
  ["FOLKLORE", "Traditional myths and tales"],
];
function mountFoxfireCipher(mount) {
  let word = "", hint = "", guessed = new Set(), left = 6, streak = 0;
  const pick = () => {
    [word, hint] = WORDS[Math.floor(Math.random() * WORDS.length)];
    guessed = new Set(); left = 6; render();
  };
  const render = () => {
    const won = [...word].every((c) => guessed.has(c));
    const lost = left <= 0;
    mount.innerHTML = `
      <div class="cipher-box">
        <div class="cipher-hint">Hint: ${esc(hint)} · Flames: ${"🔥".repeat(Math.max(0, left))}</div>
        <div class="cipher-word">${[...word].map((c) => `<div class="cipher-tile ${guessed.has(c) || lost ? "revealed" : ""}">${guessed.has(c) || lost ? c : ""}</div>`).join("")}</div>
        ${won || lost ? `<p style="margin:0;color:var(--ink-soft)">${won ? `Solved! Streak: <strong>${streak}</strong>` : `The word was <strong>${word}</strong>.`}</p><button class="pill-btn primary" id="cp-next">Next Word</button>` : ""}
        <div class="cipher-kb">${"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((k) => {
          const used = guessed.has(k);
          const cls = used ? (word.includes(k) ? "hit" : "miss") : "";
          return `<button class="key-btn ${cls}" data-k="${k}" ${used || won || lost ? "disabled" : ""}>${k}</button>`;
        }).join("")}</div>
      </div>`;
    $$("[data-k]", mount).forEach((b) => b.onclick = () => guess(b.dataset.k));
    $("#cp-next", mount)?.addEventListener("click", pick);
  };
  const guess = (k) => {
    if (guessed.has(k) || left <= 0) return;
    guessed.add(k);
    if (word.includes(k)) sfx.catch();
    else { left--; sfx.miss(); }
    const won = [...word].every((c) => guessed.has(c));
    if (won) {
      streak++; recordScore("cipher", streak * 50); awardKoban(15); unlockTrophy("cipher-win"); sfx.win();
    } else if (left <= 0) { streak = 0; }
    render();
  };
  const onKd = (e) => { if (/^[a-z]$/i.test(e.key)) guess(e.key.toUpperCase()); };
  window.addEventListener("keydown", onKd);
  pick();
  return () => window.removeEventListener("keydown", onKd);
}

// ==================== GAME 6: SHRINE MEMORY ====================
const SYMS = ["🦊", "🏮", "⛩️", "🌸", "📜", "🍵", "🌙", "🔔"];
function mountShrineMemory(mount) {
  let cards = [], flipped = [], moves = 0, matched = 0, lock = false;
  const setup = () => {
    cards = [...SYMS, ...SYMS].sort(() => Math.random() - 0.5).map((s, i) => ({ id: i, s, matched: false }));
    flipped = []; moves = 0; matched = 0; lock = false; render();
  };
  const render = () => {
    mount.innerHTML = `
      <div class="mem-controls">
        <span class="hud-chip">Moves <strong>${moves}</strong></span>
        <span class="hud-chip">Pairs <strong>${matched}/${SYMS.length}</strong></span>
        <button class="pill-btn ghost" id="mem-reset" type="button">Shuffle</button>
      </div>
      <div class="mem-grid">${cards.map((c, i) => {
        const show = c.matched || flipped.includes(i);
        return `<button class="mem-card ${show ? "flipped" : ""} ${c.matched ? "matched" : ""}" data-mc="${i}" ${c.matched ? "disabled" : ""} aria-label="Tile ${i + 1}">${show ? c.s : "✦"}</button>`;
      }).join("")}</div>`;
    $("#mem-reset", mount).onclick = setup;
    $$("[data-mc]", mount).forEach((b) => b.onclick = () => flip(Number(b.dataset.mc)));
  };
  const flip = (i) => {
    if (lock || flipped.includes(i) || cards[i].matched) return;
    sfx.flip(); flipped.push(i); render();
    if (flipped.length === 2) {
      moves++; lock = true;
      const [a, b] = flipped;
      if (cards[a].s === cards[b].s) {
        cards[a].matched = cards[b].matched = true; matched++; flipped = []; lock = false; sfx.catch();
        if (matched === SYMS.length) {
          sfx.win();
          const sc = Math.max(50, 300 - moves * 8);
          recordScore("memory", sc); awardKoban(20);
          if (moves <= 18) unlockTrophy("memory-win");
          toast(`Cleared in ${moves} moves! +20 Koban`);
        }
        render();
      } else {
        setTimeout(() => { flipped = []; lock = false; render(); }, 620);
      }
    }
  };
  setup();
  return () => {};
}

// ==================== GAME 7: LANTERN SNAKE ====================
function mountLanternSnake(mount) {
  const COLS = 24, ROWS = 15, CELL = 30, W = COLS * CELL, H = ROWS * CELL;
  mount.innerHTML = `<div class="game-canvas-wrap"><canvas width="${W}" height="${H}"></canvas><div class="canvas-overlay" id="ov"><h3>Lantern Snake</h3><p>Guide the lantern spirit with arrows or WASD. Eat glowing orbs to grow!</p><button class="pill-btn primary" id="ov-start">Start Game</button></div></div>`;
  const canvas = $("canvas", mount), ctx = canvas.getContext("2d"), ov = $("#ov", mount);
  let timer = 0, running = false, score = 0, dir = { x: 1, y: 0 }, nextDir = { x: 1, y: 0 }, snake = [], food = { x: 16, y: 7 };

  const placeFood = () => {
    while (true) {
      const x = Math.floor(Math.random() * COLS), y = Math.floor(Math.random() * ROWS);
      if (!snake.some((s) => s.x === x && s.y === y)) { food = { x, y }; break; }
    }
  };
  const draw = () => {
    ctx.fillStyle = "#0a0d1a"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    for (let x = 0; x <= COLS; x++) { ctx.beginPath(); ctx.moveTo(x * CELL, 0); ctx.lineTo(x * CELL, H); ctx.stroke(); }
    for (let y = 0; y <= ROWS; y++) { ctx.beginPath(); ctx.moveTo(0, y * CELL); ctx.lineTo(W, y * CELL); ctx.stroke(); }
    ctx.fillStyle = "#ffd447"; ctx.shadowColor = "#ffd447"; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, 10, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    snake.forEach((s, i) => {
      ctx.fillStyle = i === 0 ? "#f59e42" : "#ffba75";
      ctx.beginPath(); ctx.roundRect(s.x * CELL + 3, s.y * CELL + 3, CELL - 6, CELL - 6, 7); ctx.fill();
    });
  };
  const step = () => {
    if (!running) return;
    dir = nextDir;
    const head = { x: (snake[0].x + dir.x + COLS) % COLS, y: (snake[0].y + dir.y + ROWS) % ROWS };
    if (snake.some((s) => s.x === head.x && s.y === head.y)) {
      running = false; clearInterval(timer); sfx.miss();
      const earned = Math.max(5, Math.floor(score / 15)); awardKoban(earned);
      ov.innerHTML = `<h3>Game Over</h3><p>Score: <strong>${score}</strong> · Earned <strong>+${earned} Koban</strong></p><button class="pill-btn primary" id="ov-start">Play Again</button>`;
      ov.hidden = false; $("#ov-start", mount).onclick = reset; return;
    }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 15; recordScore("snake", score); sfx.catch(); placeFood();
      if (score >= 120) unlockTrophy("snake-120");
    } else snake.pop();
    draw();
  };
  const reset = () => {
    score = 0; recordScore("snake", 0); dir = nextDir = { x: 1, y: 0 };
    snake = [{ x: 6, y: 7 }, { x: 5, y: 7 }, { x: 4, y: 7 }]; placeFood();
    running = true; ov.hidden = true; draw();
    clearInterval(timer); timer = setInterval(step, 115);
  };
  const onKd = (e) => {
    const map = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };
    const m = map[e.key];
    if (!m) return;
    e.preventDefault();
    if (m[0] !== -dir.x || m[1] !== -dir.y) nextDir = { x: m[0], y: m[1] };
  };
  window.addEventListener("keydown", onKd);
  $("#ov-start", mount).onclick = reset;
  draw();
  return () => { running = false; clearInterval(timer); window.removeEventListener("keydown", onKd); };
}

// ==================== GAME 8: SPIRIT 2048 ====================
function mountSpirit2048(mount) {
  let grid = [], score = 0;
  const colors = { 0: "var(--surface-2)", 2: "#2a2f4a", 4: "#393e61", 8: "#b85d2b", 16: "#d96b2b", 32: "#e0843c", 64: "#e0485a", 128: "#d9a441", 256: "#f5c451", 512: "#4ecdc4", 1024: "#7aa7f5", 2048: "#a78bfa" };
  const spawn = () => {
    const empties = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (!grid[r][c]) empties.push([r, c]);
    if (!empties.length) return;
    const [r, c] = empties[Math.floor(Math.random() * empties.length)];
    grid[r][c] = Math.random() < 0.9 ? 2 : 4;
  };
  const render = () => {
    mount.innerHTML = `<div style="display:flex;gap:10px;align-items:center"><button class="pill-btn ghost" id="t-reset" type="button">New Board</button><span style="font-size:12.5px;color:var(--ink-soft)">Use Arrow Keys or WASD</span></div>
      <div style="display:grid;grid-template-columns:repeat(4,78px);gap:10px;padding:12px;border-radius:14px;background:var(--bg);border:1px solid var(--border-strong)">
        ${grid.flat().map((v) => `<div style="width:78px;height:78px;border-radius:10px;background:${colors[v] || "#ff9d42"};color:${v === 0 ? "transparent" : "#fff"};display:grid;place-items:center;font-family:var(--font-display);font-size:${v >= 1024 ? 20 : 24}px;font-weight:700">${v || ""}</div>`).join("")}
      </div>`;
    $("#t-reset", mount).onclick = reset;
  };
  const slideRow = (row) => {
    const arr = row.filter(Boolean);
    for (let i = 0; i < arr.length - 1; i++) {
      if (arr[i] === arr[i + 1]) {
        arr[i] *= 2; score += arr[i];
        if (arr[i] >= 256) unlockTrophy("tiles-256");
        arr.splice(i + 1, 1);
      }
    }
    while (arr.length < 4) arr.push(0);
    return arr;
  };
  const move = (dir) => {
    const prev = JSON.stringify(grid);
    if (dir === "left") grid = grid.map(slideRow);
    else if (dir === "right") grid = grid.map((r) => slideRow([...r].reverse()).reverse());
    else if (dir === "up" || dir === "down") {
      for (let c = 0; c < 4; c++) {
        let col = [grid[0][c], grid[1][c], grid[2][c], grid[3][c]];
        col = dir === "up" ? slideRow(col) : slideRow(col.reverse()).reverse();
        for (let r = 0; r < 4; r++) grid[r][c] = col[r];
      }
    }
    if (JSON.stringify(grid) !== prev) { sfx.flip(); spawn(); recordScore("tiles", score); awardKoban(1); render(); }
  };
  const reset = () => {
    score = 0; recordScore("tiles", 0);
    grid = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
    spawn(); spawn(); render();
  };
  const onKd = (e) => {
    const map = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right", ArrowUp: "up", w: "up", ArrowDown: "down", s: "down" };
    if (map[e.key]) { e.preventDefault(); move(map[e.key]); }
  };
  window.addEventListener("keydown", onKd);
  reset();
  return () => window.removeEventListener("keydown", onKd);
}

// ==================== WIRE ====================
function wire() {
  applyTheme();
  renderLobby();
  $("#sound-btn").onclick = () => { state.prefs.muted = !state.prefs.muted; savePrefs(); applyTheme(); };
  $("#theme-btn").onclick = () => { state.prefs.theme = state.prefs.theme === "dark" ? "light" : "dark"; savePrefs(); applyTheme(); };
  $("#play-random-btn").onclick = () => launchGame(GAMES[Math.floor(Math.random() * GAMES.length)].id);
  $("#stage-back-btn").onclick = backToLobby;
  $("#stage-restart-btn").onclick = () => { if (state.activeGame) launchGame(state.activeGame); };
}

wire();
