// Curated Kitsune App Store catalog + starter templates for community submissions.

export const KIND_META = {
  app: { label: "Mini-App", plural: "Mini-Apps", icon: "grid", desc: "Interactive tools & widgets that run inside Kitsune's sandboxed App Runner." },
  userscript: { label: "Userscript", plural: "Userscripts", icon: "sliders", desc: "Greasemonkey-compatible scripts that enhance websites in Live Browser mode." },
  userstyle: { label: "Userstyle", plural: "Userstyles", icon: "type", desc: "Custom CSS stylesheets for cleaner, warmer, or high-contrast web reading." },
  source: { label: "Source", plural: "Sources", icon: "globe", desc: "Plug-and-play OPDS, RSS, JSON API, and IIIF catalogs for Kitsune Sources." },
  theme: { label: "Theme", plural: "Themes", icon: "spark", desc: "Full UI color palettes and typography themes for Kitsune itself." },
};

export const STORE_CATALOG = [
  // ==================== MINI-APPS ====================
  {
    id: "app-pomodoro-rain",
    kind: "app",
    name: "Kitsune Focus & Rain Timer",
    tagline: "Pomodoro reading sprint timer with synthesized lo-fi rain & bell chime.",
    description: "Stay in flow during long manga volumes or dense novels. Includes 25/5 and 50/10 sprint presets, a gentle WebAudio rain noise generator, session counter, and a 1-click toast notification via the Kitsune SDK.",
    author: "Kitsune Labs",
    version: "1.4.0",
    icon: "clock",
    accent: "#f2a03f",
    featured: true,
    verified: true,
    tags: ["productivity", "timer", "audio", "focus"],
    permissions: ["ui:toast", "audio:webaudio", "storage:local"],
    baseInstalls: 1840,
    baseRating: 4.9,
    baseReviews: [
      { id: "r1", author: "Hana", rating: 5, comment: "The WebAudio rain + chime is so cozy for late-night reading.", createdAt: 1764000000000 },
      { id: "r2", author: "Kenji", rating: 5, comment: "Clean, zero bloat, and works offline.", createdAt: 1764500000000 },
    ],
    code: `<!doctype html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box} body{margin:0;padding:24px;font-family:system-ui,sans-serif;background:var(--kt-bg,#11132a);color:var(--kt-ink,#ecebf6);display:grid;place-items:center;min-height:100vh}
  .card{width:100%;max-width:420px;background:var(--kt-surface,#1a1d39);border:1px solid var(--kt-line,#2b2f55);border-radius:16px;padding:28px;text-align:center;box-shadow:0 16px 40px rgba(0,0,0,.3)}
  .ring{font:700 56px/1 ui-monospace,monospace;letter-spacing:.04em;margin:18px 0;color:var(--kt-accent,#f2a03f)}
  .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:14px 0}
  button{border:1px solid var(--kt-line,#2b2f55);background:var(--kt-surface-2,#20244a);color:inherit;padding:9px 16px;border-radius:99px;cursor:pointer;font-weight:600}
  button.primary{background:var(--kt-accent,#f2a03f);color:var(--kt-accent-ink,#15172c);border-color:transparent}
  .meta{font-size:13px;opacity:.75;margin-top:14px}
</style></head><body><div class="card">
  <div style="font-size:12px;text-transform:uppercase;letter-spacing:.14em;opacity:.7" id="phase">Focus Sprint</div>
  <div class="ring" id="clock">25:00</div>
  <div class="row">
    <button class="primary" id="toggle">Start</button>
    <button id="reset">Reset</button>
    <button id="rain">Rain: Off</button>
  </div>
  <div class="row">
    <button data-min="25">25m Focus</button>
    <button data-min="50">50m Deep</button>
    <button data-min="5">5m Break</button>
  </div>
  <div class="meta">Completed sprints: <strong id="done">0</strong></div>
</div><script>
  let total = 25 * 60, left = total, timer = null, done = +(localStorage.getItem("kt_pomo_done") || 0);
  let ctx = null, rainNode = null, rainOn = false;
  const $ = (s) => document.querySelector(s);
  $("#done").textContent = done;
  const fmt = (s) => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  const draw = () => { $("#clock").textContent = fmt(left); };
  function chime() {
    try {
      const c = ctx || (ctx = new AudioContext());
      const o = c.createOscillator(), g = c.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(587.33, c.currentTime);
      o.frequency.exponentialRampToValueAtTime(880, c.currentTime + 0.18);
      g.gain.setValueAtTime(0.18, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 1.1);
      o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 1.15);
    } catch {}
  }
  $("#toggle").onclick = () => {
    if (timer) { clearInterval(timer); timer = null; $("#toggle").textContent = "Resume"; return; }
    $("#toggle").textContent = "Pause";
    timer = setInterval(() => {
      left--; draw();
      if (left <= 0) {
        clearInterval(timer); timer = null; $("#toggle").textContent = "Start";
        done++; localStorage.setItem("kt_pomo_done", done); $("#done").textContent = done;
        chime();
        window.parent.postMessage({ type: "kitsune:toast", text: "Sprint complete! Take a breather." }, "*");
        left = total; draw();
      }
    }, 1000);
  };
  $("#reset").onclick = () => { clearInterval(timer); timer = null; left = total; $("#toggle").textContent = "Start"; draw(); };
  document.querySelectorAll("[data-min]").forEach((b) => (b.onclick = () => {
    clearInterval(timer); timer = null; total = +b.dataset.min * 60; left = total;
    $("#phase").textContent = +b.dataset.min <= 10 ? "Rest Break" : "Focus Sprint";
    $("#toggle").textContent = "Start"; draw();
  }));
  $("#rain").onclick = () => {
    if (!rainOn) {
      ctx = ctx || new AudioContext();
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0);
      let last = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; d[i] = (last + 0.04 * w) / 1.04; last = d[i]; d[i] *= 1.8; }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const filt = ctx.createBiquadFilter(); filt.type = "lowpass"; filt.frequency.value = 900;
      const g = ctx.createGain(); g.gain.value = 0.25;
      src.connect(filt).connect(g).connect(ctx.destination); src.start();
      rainNode = src; rainOn = true; $("#rain").textContent = "Rain: On";
    } else {
      try { rainNode?.stop(); } catch {} rainNode = null; rainOn = false; $("#rain").textContent = "Rain: Off";
    }
  };
</script></body></html>`,
  },
  {
    id: "app-kanji-flashcards",
    kind: "app",
    name: "Kanji & Manga Vocab Deck",
    tagline: "Interactive Japanese reading flashcards with custom word saving.",
    description: "Practice common manga & light-novel vocabulary, sound effects (onomatopoeia), and JLPT kanji right inside Kitsune. Flip cards, mark Known / Review Again, and add your own words.",
    author: "Sora Tanaka",
    version: "2.1.0",
    icon: "star",
    accent: "#6ec5e9",
    featured: true,
    verified: true,
    tags: ["japanese", "study", "manga", "flashcards"],
    permissions: ["storage:local"],
    baseInstalls: 1420,
    baseRating: 4.8,
    baseReviews: [
      { id: "r3", author: "Mina", rating: 5, comment: "Having SFX like ドキドキ and シーン built in is awesome.", createdAt: 1764100000000 },
    ],
    code: `<!doctype html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box} body{margin:0;padding:22px;font-family:system-ui,sans-serif;background:var(--kt-bg,#11132a);color:var(--kt-ink,#ecebf6);display:grid;place-items:center;min-height:100vh}
  .wrap{width:100%;max-width:480px;display:grid;gap:14px}
  .card{background:var(--kt-surface,#1a1d39);border:1px solid var(--kt-line,#2b2f55);border-radius:16px;padding:34px 24px;text-align:center;cursor:pointer;min-height:210px;display:grid;place-content:center;gap:10px}
  .jp{font-size:44px;font-weight:700} .rd{font-size:18px;color:var(--kt-accent,#f2a03f)} .en{font-size:16px;opacity:.9}
  .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
  button,input{border:1px solid var(--kt-line,#2b2f55);background:var(--kt-surface-2,#20244a);color:inherit;padding:9px 14px;border-radius:10px}
  button{cursor:pointer;font-weight:600} button.pri{background:var(--kt-accent,#f2a03f);color:var(--kt-accent-ink,#15172c);border-color:transparent}
  form{display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:6px}
</style></head><body><div class="wrap">
  <div style="display:flex;justify-content:space-between;font-size:13px;opacity:.75"><span id="prog">1 / 8</span><span>Click card to flip</span></div>
  <div class="card" id="card"><div class="jp" id="jp"></div><div class="rd" id="rd" hidden></div><div class="en" id="en" hidden></div></div>
  <div class="row"><button id="again">Review Again</button><button class="pri" id="known">Got It</button></div>
  <form id="add"><input id="w" placeholder="Word (e.g. 栞)" required><input id="r" placeholder="Reading (しおり)"><input id="m" placeholder="Meaning (bookmark)" required><button class="pri">+</button></form>
</div><script>
  const SEED = [
    ["栞","しおり","Bookmark"],["冒険","ぼうけん","Adventure"],["魔法","まほう","Magic"],
    ["ドキドキ","dokidoki","Heartbeat / excitement"],["シーン","shiin","Dead silence (SFX)"],
    ["物語","ものがたり","Story / tale"],["図書館","としょかん","Library"],["表紙","ひょうし","Book cover"]
  ];
  let deck = SEED.map(([w,r,m])=>({w,r,m}));
  try { deck = JSON.parse(localStorage.getItem("kt_kanji_deck") || "null") || deck; } catch {}
  let idx = 0, flipped = false;
  const $ = (s) => document.querySelector(s);
  function show() {
    if (!deck.length) return;
    idx = (idx + deck.length) % deck.length;
    const c = deck[idx];
    $("#jp").textContent = c.w; $("#rd").textContent = c.r; $("#en").textContent = c.m;
    $("#rd").hidden = !flipped; $("#en").hidden = !flipped;
    $("#prog").textContent = (idx + 1) + " / " + deck.length;
  }
  $("#card").onclick = () => { flipped = !flipped; show(); };
  $("#again").onclick = () => { flipped = false; idx++; show(); };
  $("#known").onclick = () => { flipped = false; idx++; show(); };
  $("#add").onsubmit = (e) => {
    e.preventDefault();
    deck.unshift({ w: $("#w").value.trim(), r: $("#r").value.trim(), m: $("#m").value.trim() });
    localStorage.setItem("kt_kanji_deck", JSON.stringify(deck));
    e.target.reset(); idx = 0; flipped = false; show();
  };
  show();
</script></body></html>`,
  },
  {
    id: "app-pace-calculator",
    kind: "app",
    name: "Reading Pace & Finish Estimator",
    tagline: "Calculate exact finish dates for your manga series or novel backlog.",
    description: "Enter total pages or chapters, your reading speed, and daily minutes to see how many days it will take to finish a series—plus a live library summary pulled from Kitsune.",
    author: "Foxden Tools",
    version: "1.1.0",
    icon: "chart",
    accent: "#6fcf8f",
    featured: false,
    verified: true,
    tags: ["planning", "stats", "calculator"],
    permissions: ["library:read"],
    baseInstalls: 980,
    baseRating: 4.7,
    baseReviews: [],
    code: `<!doctype html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box} body{margin:0;padding:24px;font-family:system-ui,sans-serif;background:var(--kt-bg,#11132a);color:var(--kt-ink,#ecebf6)}
  .box{max-width:460px;margin:0 auto;background:var(--kt-surface,#1a1d39);border:1px solid var(--kt-line,#2b2f55);border-radius:14px;padding:22px;display:grid;gap:12px}
  label{display:grid;gap:4px;font-size:13px} input{padding:9px 11px;border-radius:8px;border:1px solid var(--kt-line,#2b2f55);background:var(--kt-surface-2,#20244a);color:inherit}
  .out{padding:16px;border-radius:10px;background:var(--kt-surface-2,#20244a);text-align:center}
  .big{font:700 28px/1.2 system-ui;color:var(--kt-accent,#f2a03f)}
</style></head><body><div class="box">
  <h2 style="margin:0;font-size:18px">Reading Pace Estimator</h2>
  <div id="lib" style="font-size:13px;opacity:.75">Loading library stats…</div>
  <label>Total pages left<input id="pages" type="number" value="420" min="1"></label>
  <label>Minutes per day<input id="mins" type="number" value="35" min="1"></label>
  <label>Pages per minute<input id="ppm" type="number" value="1.5" step="0.1" min="0.1"></label>
  <div class="out"><div class="big" id="res">—</div><div id="date" style="font-size:13px;opacity:.8;margin-top:4px"></div></div>
</div><script>
  const $ = (s) => document.querySelector(s);
  function calc() {
    const p = +$("#pages").value || 0, m = +$("#mins").value || 1, r = +$("#ppm").value || 1;
    const days = Math.max(1, Math.ceil(p / (m * r)));
    const dt = new Date(Date.now() + days * 86400000);
    $("#res").textContent = days + (days === 1 ? " day" : " days");
    $("#date").textContent = "Finish around " + dt.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  }
  ["pages","mins","ppm"].forEach(id => $("#"+id).addEventListener("input", calc));
  window.addEventListener("message", (e) => {
    if (e.data?.type === "kitsune:context") {
      $("#lib").textContent = "Your Kitsune shelf: " + (e.data.libraryCount || 0) + " titles";
    }
  });
  window.parent.postMessage({ type: "kitsune:getContext" }, "*");
  calc();
</script></body></html>`,
  },
  {
    id: "app-ink-sketchpad",
    kind: "app",
    name: "Margin Sketchpad",
    tagline: "Quick ink & brush doodle pad with PNG export for reading notes.",
    description: "Sketch character diagrams, map routes, or quick margin doodles while reading. Supports pen size, ink color presets, clear canvas, and 1-click PNG download.",
    author: "Inkwell Studio",
    version: "1.0.2",
    icon: "edit",
    accent: "#e288c6",
    featured: false,
    verified: true,
    tags: ["drawing", "notes", "art"],
    permissions: ["download:file"],
    baseInstalls: 760,
    baseRating: 4.6,
    baseReviews: [],
    code: `<!doctype html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box} body{margin:0;padding:16px;font-family:system-ui,sans-serif;background:var(--kt-bg,#11132a);color:var(--kt-ink,#ecebf6);display:grid;gap:10px}
  .bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  button,input{border:1px solid var(--kt-line,#2b2f55);background:var(--kt-surface-2,#20244a);color:inherit;padding:7px 12px;border-radius:8px;cursor:pointer}
  canvas{width:100%;height:340px;background:#fffdf7;border-radius:12px;touch-action:none;cursor:crosshair;border:1px solid var(--kt-line,#2b2f55)}
</style></head><body>
  <div class="bar">
    <input type="color" id="col" value="#1b1d33" title="Ink color">
    <input type="range" id="sz" min="1" max="18" value="4" title="Brush size">
    <button id="clr">Clear</button>
    <button id="dl">Save PNG</button>
  </div>
  <canvas id="c" width="760" height="420"></canvas>
<script>
  const c = document.getElementById("c"), g = c.getContext("2d");
  g.fillStyle = "#fffdf7"; g.fillRect(0, 0, c.width, c.height);
  let down = false;
  const pt = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
  c.onpointerdown = (e) => { down = true; c.setPointerCapture(e.pointerId); const [x,y] = pt(e); g.beginPath(); g.moveTo(x,y); };
  c.onpointermove = (e) => { if (!down) return; const [x,y] = pt(e); g.strokeStyle = col.value; g.lineWidth = +sz.value; g.lineCap = "round"; g.lineTo(x,y); g.stroke(); };
  c.onpointerup = () => { down = false; };
  clr.onclick = () => { g.fillStyle = "#fffdf7"; g.fillRect(0, 0, c.width, c.height); };
  dl.onclick = () => { const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = "kitsune-sketch.png"; a.click(); };
</script></body></html>`,
  },
  {
    id: "app-speed-rsvp",
    kind: "app",
    name: "RSVP Speed Reader",
    tagline: "Read any pasted passage at 200–800 WPM with focal-point highlighting.",
    description: "Paste an article, chapter excerpt, or essay and read it word-by-word at your chosen WPM with an amber focal letter.",
    author: "Kitsune Labs",
    version: "1.1.0",
    icon: "compass",
    accent: "#6ec5e9",
    featured: false,
    verified: true,
    tags: ["reading", "speed", "focus"],
    permissions: ["clipboard:paste"],
    baseInstalls: 1180,
    baseRating: 4.8,
    baseReviews: [],
    code: `<!doctype html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box} body{margin:0;padding:20px;font-family:system-ui,sans-serif;background:var(--kt-bg,#11132a);color:var(--kt-ink,#ecebf6);display:grid;gap:12px}
  .stage{background:var(--kt-surface,#1a1d39);border:1px solid var(--kt-line,#2b2f55);border-radius:14px;padding:34px 18px;text-align:center;font:700 34px/1.2 system-ui;min-height:110px;display:grid;place-items:center}
  .stage b{color:var(--kt-accent,#f2a03f)}
  .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  button,textarea{border:1px solid var(--kt-line,#2b2f55);background:var(--kt-surface-2,#20244a);color:inherit;border-radius:10px;padding:8px 12px}
  button{cursor:pointer;font-weight:600} button.pri{background:var(--kt-accent,#f2a03f);color:var(--kt-accent-ink,#15172c);border-color:transparent}
  textarea{width:100%;min-height:90px;resize:vertical}
</style></head><body>
  <div class="stage" id="word">Ready</div>
  <div class="row">
    <button class="pri" id="play">Play</button>
    <button id="rst">Reset</button>
    <label style="font-size:13px">WPM <input type="range" id="wpm" min="150" max="800" step="25" value="350"> <span id="wv">350</span></label>
  </div>
  <textarea id="txt">Kitsune is a cozy bookshop lit at night. Paste any chapter, essay, or article here and press Play to read word by word.</textarea>
<script>
  let i = 0, t = null;
  const $ = (s) => document.querySelector(s);
  const words = () => $("#txt").value.trim().split(/\\s+/).filter(Boolean);
  function show(w) {
    if (!w) { $("#word").textContent = "Done"; return; }
    const p = Math.min(w.length - 1, Math.floor(w.length / 3));
    $("#word").innerHTML = w.slice(0, p) + "<b>" + w[p] + "</b>" + w.slice(p + 1);
  }
  $("#wpm").oninput = () => { $("#wv").textContent = $("#wpm").value; if (t) { stop(); start(); } };
  function stop() { clearInterval(t); t = null; $("#play").textContent = "Play"; }
  function start() {
    const list = words(); if (!list.length) return;
    $("#play").textContent = "Pause";
    t = setInterval(() => {
      if (i >= list.length) { stop(); i = 0; return; }
      show(list[i++]);
    }, 60000 / (+$("#wpm").value || 350));
  }
  $("#play").onclick = () => (t ? stop() : start());
  $("#rst").onclick = () => { stop(); i = 0; $("#word").textContent = "Ready"; };
</script></body></html>`,
  },
  {
    id: "app-quote-poster",
    kind: "app",
    name: "Quote Poster Studio",
    tagline: "Turn favorite book quotes into typographic PNG posters.",
    description: "Type or paste a memorable line, pick a palette, and export a crisp 800×800 quote card PNG.",
    author: "Paper & Ink",
    version: "1.0.0",
    icon: "edit",
    accent: "#e288c6",
    featured: false,
    verified: true,
    tags: ["quotes", "poster", "export"],
    permissions: ["download:file"],
    baseInstalls: 840,
    baseRating: 4.7,
    baseReviews: [],
    code: `<!doctype html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box} body{margin:0;padding:16px;font-family:system-ui,sans-serif;background:var(--kt-bg,#11132a);color:var(--kt-ink,#ecebf6);display:grid;gap:10px}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  input,textarea,select,button{border:1px solid var(--kt-line,#2b2f55);background:var(--kt-surface-2,#20244a);color:inherit;border-radius:8px;padding:8px 10px}
  button.pri{background:var(--kt-accent,#f2a03f);color:var(--kt-accent-ink,#15172c);border-color:transparent;font-weight:700;cursor:pointer}
  canvas{width:100%;max-width:340px;justify-self:center;border-radius:12px;border:1px solid var(--kt-line,#2b2f55)}
</style></head><body>
  <textarea id="q" rows="2">“A room without books is like a body without a soul.”</textarea>
  <div class="grid">
    <input id="a" value="Marcus Tullius Cicero" placeholder="Author / Book">
    <select id="pal">
      <option value="#11132a,#ecebf6,#f2a03f">Indigo Night</option>
      <option value="#fbf8ef,#1f2b22,#3f7a53">Matcha Washi</option>
      <option value="#1b1426,#f7d6e0,#ff5c8a">Sakura Dusk</option>
    </select>
  </div>
  <canvas id="c" width="800" height="800"></canvas>
  <button class="pri" id="dl">Download Poster PNG</button>
<script>
  const c = document.getElementById("c"), g = c.getContext("2d");
  function draw() {
    const [bg, ink, acc] = pal.value.split(",");
    g.fillStyle = bg; g.fillRect(0, 0, 800, 800);
    g.strokeStyle = acc; g.lineWidth = 6; g.strokeRect(44, 44, 712, 712);
    g.fillStyle = acc; g.font = "700 64px Georgia,serif"; g.fillText("“", 90, 160);
    g.fillStyle = ink; g.font = "400 38px Georgia,serif";
    const words = q.value.split(/\\s+/); let line = "", y = 240;
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (g.measureText(test).width > 600) { g.fillText(line, 100, y); line = w; y += 54; }
      else line = test;
    }
    if (line) g.fillText(line, 100, y);
    g.fillStyle = acc; g.font = "600 24px system-ui,sans-serif";
    g.fillText("— " + (a.value || "Unknown"), 100, 690);
  }
  [q, a, pal].forEach(el => el.addEventListener("input", draw));
  dl.onclick = () => { const link = document.createElement("a"); link.href = c.toDataURL("image/png"); link.download = "kitsune-quote.png"; link.click(); };
  draw();
</script></body></html>`,
  },
  {
    id: "app-reading-bingo",
    kind: "app",
    name: "Reading Challenge Bingo",
    tagline: "Interactive 5×5 reading bingo card with persistent checkmarks.",
    description: "Track your yearly reading prompts on a 5×5 bingo grid. Click any square to stamp it complete—saved automatically.",
    author: "Kitsune Labs",
    version: "1.0.0",
    icon: "star",
    accent: "#f2a03f",
    featured: false,
    verified: true,
    tags: ["challenge", "bingo", "tracker"],
    permissions: ["storage:local"],
    baseInstalls: 920,
    baseRating: 4.8,
    baseReviews: [],
    code: `<!doctype html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box} body{margin:0;padding:16px;font-family:system-ui,sans-serif;background:var(--kt-bg,#11132a);color:var(--kt-ink,#ecebf6);display:grid;gap:10px}
  .grid{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
  .cell{aspect-ratio:1;padding:6px;border-radius:10px;border:1px solid var(--kt-line,#2b2f55);background:var(--kt-surface,#1a1d39);color:inherit;font-size:11px;display:grid;place-items:center;text-align:center;cursor:pointer}
  .cell.on{background:var(--kt-accent,#f2a03f);color:var(--kt-accent-ink,#15172c);font-weight:700;border-color:transparent}
</style></head><body>
  <div style="display:flex;justify-content:space-between;align-items:center"><strong>2026 Reading Bingo</strong><span id="cnt" style="font-size:12px;opacity:.8">0 / 25</span></div>
  <div class="grid" id="g"></div>
<script>
  const PROMPTS = ["Classic Pre-1920","Translated Manga","Under 150 Pages","Sci-Fi Novella","Folklore / Myth","Award Winner","Cozy Mystery","Non-Fiction","Short Stories","Debut Author","Set in Winter","One-Shot Manga","Free Space ★","Poetry Book","Historical","Found Family","Library Pick","Recommended","Audiobook","Re-read Favorite","Series Finale","Artbook / Zine","Epistolary","Botanical Cover","500+ Pages"];
  let on = new Set([12]);
  try { on = new Set(JSON.parse(localStorage.getItem("kt_bingo_26") || "[12]")); } catch {}
  function draw() {
    g.innerHTML = PROMPTS.map((p, i) => '<button type="button" class="cell' + (on.has(i) ? ' on' : '') + '" data-i="' + i + '">' + p + '</button>').join("");
    cnt.textContent = on.size + " / 25";
    g.querySelectorAll(".cell").forEach(b => b.onclick = () => {
      const i = +b.dataset.i; on.has(i) ? on.delete(i) : on.add(i);
      localStorage.setItem("kt_bingo_26", JSON.stringify([...on])); draw();
    });
  }
  draw();
</script></body></html>`,
  },

  // ==================== USERSCRIPTS ====================
  {
    id: "us-clean-reader",
    kind: "userscript",
    name: "Clean Webnovel & Article Mode",
    tagline: "Strips sticky headers, cookie popups, and sidebars in Live Browser.",
    description: "Automatically hides distracting sidebars, newsletter modals, comment boxes, and floating banners on webnovel and blog sites when browsing in Kitsune's Live Browser.",
    author: "Kitsune Labs",
    version: "1.3.0",
    icon: "sliders",
    accent: "#6ec5e9",
    featured: true,
    verified: true,
    tags: ["browser", "cleanup", "reader"],
    permissions: ["GM_addStyle", "Live Browser Sandbox"],
    baseInstalls: 2310,
    baseRating: 4.9,
    baseReviews: [
      { id: "r4", author: "Leo", rating: 5, comment: "Makes webnovels readable without 5 popups.", createdAt: 1764200000000 },
    ],
    code: `// ==UserScript==
// @name         Clean Webnovel & Article Mode
// @namespace    kitsune.store
// @version      1.3.0
// @description  Hides sticky banners, cookie modals, sidebars, and comment sections in Live Browser
// @author       Kitsune Labs
// @match        *://*/*
// @grant        GM_addStyle
// @run-at       document-start
// ==/UserScript==

GM_addStyle(\`
  aside, [class*="sidebar"], [id*="sidebar"], [class*="cookie"], [id*="cookie"],
  [class*="newsletter"], [class*="popup"], [class*="modal-backdrop"],
  [id*="comments"], .ad, .ads, [class*="advert"] {
    display: none !important;
  }
  article, main, .content, .entry-content {
    max-width: 74ch !important;
    margin-inline: auto !important;
    line-height: 1.75 !important;
  }
\`);`,
  },
  {
    id: "us-keyboard-scroll",
    kind: "userscript",
    name: "J / K Smooth Page Scroller",
    tagline: "Vim-style J/K and G shortcuts for smooth scrolling on any webpage.",
    description: "Adds snappy J (scroll down), K (scroll up), G (top), and Shift+G (bottom) keyboard navigation to every website inside Kitsune's Live Browser.",
    author: "Taro",
    version: "1.0.4",
    icon: "compass",
    accent: "#a594f9",
    featured: false,
    verified: true,
    tags: ["keyboard", "navigation", "shortcuts"],
    permissions: ["Live Browser Sandbox"],
    baseInstalls: 1120,
    baseRating: 4.7,
    baseReviews: [],
    code: `// ==UserScript==
// @name         J / K Smooth Page Scroller
// @namespace    kitsune.store
// @version      1.0.4
// @description  Press J/K to scroll smoothly, G for top, Shift+G for bottom
// @author       Taro
// @match        *://*/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  window.addEventListener("keydown", function (e) {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable) return;
    if (e.key === "j") window.scrollBy({ top: 220, behavior: "smooth" });
    else if (e.key === "k") window.scrollBy({ top: -220, behavior: "smooth" });
    else if (e.key === "g") window.scrollTo({ top: 0, behavior: "smooth" });
    else if (e.key === "G") window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  });
})();`,
  },
  {
    id: "us-reading-time",
    kind: "userscript",
    name: "Article Word & Time Pill",
    tagline: "Shows a subtle floating pill with word count and minutes to read.",
    description: "Counts the words in the main article body and displays an unobtrusive reading-time badge in the bottom-right corner.",
    author: "Mina",
    version: "1.1.0",
    icon: "book",
    accent: "#f2a03f",
    featured: false,
    verified: true,
    tags: ["reading", "words", "badge"],
    permissions: ["Live Browser Sandbox"],
    baseInstalls: 890,
    baseRating: 4.5,
    baseReviews: [],
    code: `// ==UserScript==
// @name         Article Word & Time Pill
// @namespace    kitsune.store
// @version      1.1.0
// @description  Displays a floating word count and estimated reading time badge
// @author       Mina
// @match        *://*/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  const txt = (document.querySelector("article, main") || document.body).innerText || "";
  const words = txt.trim().split(/\\s+/).filter(Boolean).length;
  if (words < 80) return;
  const mins = Math.max(1, Math.round(words / 220));
  const pill = document.createElement("div");
  pill.textContent = words.toLocaleString() + " words · ~" + mins + " min";
  pill.style.cssText = "position:fixed;right:14px;bottom:14px;z-index:99999;padding:6px 12px;border-radius:99px;background:#1a1d39;color:#f2a03f;border:1px solid #3a3f6c;font:600 12px system-ui;box-shadow:0 4px 16px rgba(0,0,0,.3);pointer-events:none";
  document.body.appendChild(pill);
})();`,
  },

  // ==================== USERSTYLES ====================
  {
    id: "st-midnight-sepia",
    kind: "userstyle",
    name: "Midnight Sepia Web",
    tagline: "Warm candlelit sepia palette for bright websites.",
    description: "Softens harsh white web backgrounds into warm dark sepia with gentle cream text—ideal for late-night reading in Kitsune Browser.",
    author: "Yuki",
    version: "1.2.0",
    icon: "moon",
    accent: "#d99b52",
    featured: false,
    verified: true,
    tags: ["dark-mode", "sepia", "eyes"],
    permissions: ["CSS Style"],
    baseInstalls: 1650,
    baseRating: 4.8,
    baseReviews: [],
    code: `/* ==UserStyle==
@name         Midnight Sepia Web
@namespace    kitsune.store
@version      1.2.0
@description  Warm dark sepia palette for bright websites
@author       Yuki
@match        *://*/*
==/UserStyle== */

html, body {
  background: #1b1714 !important;
  color: #e8dcc8 !important;
}
a { color: #f2a03f !important; }
p, li, td, th, blockquote { color: #e8dcc8 !important; }`,
  },
  {
    id: "st-minimal-wiki",
    kind: "userstyle",
    name: "Bookish Wikipedia",
    tagline: "Turns Wikipedia & Wikisource into a clean, wide-margin book.",
    description: "Hides Wikipedia sidebars and edit clutter while centering the article in a comfortable serif column.",
    author: "Kitsune Labs",
    version: "1.0.5",
    icon: "book",
    accent: "#6fcf8f",
    featured: false,
    verified: true,
    tags: ["wikipedia", "typography", "clean"],
    permissions: ["CSS Style"],
    baseInstalls: 1090,
    baseRating: 4.7,
    baseReviews: [],
    code: `/* ==UserStyle==
@name         Bookish Wikipedia
@namespace    kitsune.store
@version      1.0.5
@description  Clean book-like layout for Wikipedia & Wikisource
@author       Kitsune Labs
@match        https://*.wikipedia.org/*
@match        https://*.wikisource.org/*
==/UserStyle== */

#mw-panel, .vector-column-start, .vector-column-end, #siteNotice, .mw-editsection {
  display: none !important;
}
#content, .mw-body {
  max-width: 72ch !important;
  margin: 0 auto !important;
  font-family: Georgia, serif !important;
  font-size: 18px !important;
  line-height: 1.75 !important;
}`,
  },

  // ==================== CONTENT SOURCES ====================
  {
    id: "src-standard-ebooks",
    kind: "source",
    name: "Standard Ebooks Catalog",
    tagline: "Carefully typeset, free public-domain ebooks via OPDS.",
    description: "Adds the official Standard Ebooks OPDS feed to your Kitsune Sources so you can browse and open beautifully formatted classics.",
    author: "Standard Ebooks",
    version: "1.0.0",
    icon: "book",
    accent: "#7ec8a7",
    featured: true,
    verified: true,
    tags: ["ebooks", "opds", "classics", "free"],
    permissions: ["External OPDS Feed"],
    baseInstalls: 2150,
    baseRating: 4.9,
    baseReviews: [],
    code: JSON.stringify({ type: "opds", name: "Standard Ebooks", url: "https://standardebooks.org/feeds/opds" }, null, 2),
    sourceConfig: { type: "opds", name: "Standard Ebooks", url: "https://standardebooks.org/feeds/opds" },
  },
  {
    id: "src-pepper-carrot",
    kind: "source",
    name: "Pepper&Carrot Webcomic",
    tagline: "Open-source fantasy webcomic by David Revoy (RSS).",
    description: "Adds the Pepper&Carrot RSS feed directly into Kitsune Sources so every episode opens cleanly in Kitsune's page reader.",
    author: "David Revoy",
    version: "1.0.0",
    icon: "comics",
    accent: "#f28b66",
    featured: false,
    verified: true,
    tags: ["webcomic", "rss", "fantasy", "cc-by"],
    permissions: ["External RSS Feed"],
    baseInstalls: 1340,
    baseRating: 4.8,
    baseReviews: [],
    code: JSON.stringify({ type: "feed", name: "Pepper&Carrot", url: "https://www.peppercarrot.com/feed/en/rss" }, null, 2),
    sourceConfig: { type: "feed", name: "Pepper&Carrot", url: "https://www.peppercarrot.com/feed/en/rss" },
  },
  {
    id: "src-arxiv-ai",
    kind: "source",
    name: "arXiv AI & CS Papers",
    tagline: "Daily open-access computer science & AI preprints.",
    description: "Follow daily arXiv cs.AI preprints right inside Kitsune Sources.",
    author: "arXiv",
    version: "1.0.0",
    icon: "globe",
    accent: "#6ec5e9",
    featured: false,
    verified: true,
    tags: ["science", "papers", "rss", "ai"],
    permissions: ["External RSS Feed"],
    baseInstalls: 870,
    baseRating: 4.6,
    baseReviews: [],
    code: JSON.stringify({ type: "feed", name: "arXiv cs.AI", url: "https://rss.arxiv.org/rss/cs.AI" }, null, 2),
    sourceConfig: { type: "feed", name: "arXiv cs.AI", url: "https://rss.arxiv.org/rss/cs.AI" },
  },
  {
    id: "src-nasa-apod",
    kind: "source",
    name: "NASA Astronomy Picture of the Day",
    tagline: "Daily cosmos photography and astronomy notes.",
    description: "Adds NASA's Astronomy Picture of the Day RSS feed to Kitsune Sources.",
    author: "NASA",
    version: "1.0.0",
    icon: "star",
    accent: "#9b8afb",
    featured: false,
    verified: true,
    tags: ["space", "photography", "rss"],
    permissions: ["External RSS Feed"],
    baseInstalls: 940,
    baseRating: 4.8,
    baseReviews: [],
    code: JSON.stringify({ type: "feed", name: "NASA APOD", url: "https://science.nasa.gov/feed/apod-basic/" }, null, 2),
    sourceConfig: { type: "feed", name: "NASA APOD", url: "https://science.nasa.gov/feed/apod-basic/" },
  },
  {
    id: "src-openlibrary-folklore",
    kind: "source",
    name: "Open Library Folklore",
    tagline: "Searchable Open Library folklore & mythology shelf (JSON API).",
    description: "Adds Open Library's folklore subject catalog directly into Kitsune Sources.",
    author: "Open Library",
    version: "1.0.0",
    icon: "book",
    accent: "#d99b52",
    featured: false,
    verified: true,
    tags: ["folklore", "books", "json"],
    permissions: ["External JSON API"],
    baseInstalls: 730,
    baseRating: 4.6,
    baseReviews: [],
    code: JSON.stringify({
      type: "json",
      name: "Open Library Folklore",
      searchUrl: "https://openlibrary.org/search.json?q={q}+subject:folklore&page={page}&limit=24",
      items: "docs",
      title: "title",
      author: "author_name.0",
      meta: "first_publish_year",
      cover: "https://covers.openlibrary.org/b/id/{cover_i}-M.jpg",
      link: "https://openlibrary.org{key}",
      defaultQuery: "japanese",
    }, null, 2),
    sourceConfig: {
      type: "json",
      name: "Open Library Folklore",
      searchUrl: "https://openlibrary.org/search.json?q={q}+subject:folklore&page={page}&limit=24",
      items: "docs",
      title: "title",
      author: "author_name.0",
      meta: "first_publish_year",
      cover: "https://covers.openlibrary.org/b/id/{cover_i}-M.jpg",
      link: "https://openlibrary.org{key}",
      defaultQuery: "japanese",
    },
  },

  // ==================== KITSUNE THEMES ====================
  {
    id: "thm-shibuya-neon",
    kind: "theme",
    name: "Shibuya Neon 2099",
    tagline: "Electric coral & midnight cyber-indigo UI theme for Kitsune.",
    description: "Transforms Kitsune into a vibrant late-night Tokyo arcade with deep violet surfaces, neon coral accents, and crisp contrast.",
    author: "Akira",
    version: "1.2.0",
    icon: "spark",
    accent: "#ff5c8a",
    featured: true,
    verified: true,
    tags: ["dark", "neon", "cyber", "tokyo"],
    permissions: ["UI Theme CSS"],
    baseInstalls: 2050,
    baseRating: 4.9,
    baseReviews: [
      { id: "r5", author: "Kai", rating: 5, comment: "Instant favorite theme. Looks super sharp.", createdAt: 1764300000000 },
    ],
    themeConfig: { mode: "dark", accent: "#ff5c8a" },
    code: `:root[data-theme="dark"] {
  --bg: #0c0a1d;
  --bg-2: #080614;
  --surface: #151230;
  --surface-2: #1e1a42;
  --ink: #f5f2ff;
  --ink-2: #cbc4e8;
  --muted: #8c84b3;
  --line: #2b2458;
  --line-2: #3d3478;
  --accent: #ff5c8a;
  --accent-ink: #120914;
}`,
  },
  {
    id: "thm-kyoto-matcha",
    kind: "theme",
    name: "Kyoto Matcha Paper",
    tagline: "Warm washi-cream light theme with deep forest matcha ink.",
    description: "A calm daytime reading theme inspired by Kyoto teahouses, handmade washi paper, and ceremonial matcha.",
    author: "Aoi",
    version: "1.1.0",
    icon: "sun",
    accent: "#3f7a53",
    featured: false,
    verified: true,
    tags: ["light", "paper", "matcha", "calm"],
    permissions: ["UI Theme CSS"],
    baseInstalls: 1510,
    baseRating: 4.8,
    baseReviews: [],
    themeConfig: { mode: "light", accent: "#3f7a53" },
    code: `:root[data-theme="light"] {
  --bg: #f3efe2;
  --bg-2: #e9e3d1;
  --surface: #fbf8ef;
  --surface-2: #f0ead9;
  --ink: #1f2b22;
  --ink-2: #3b4b3f;
  --muted: #68786b;
  --line: #d6cfba;
  --line-2: #c2b99f;
  --accent: #3f7a53;
  --accent-ink: #ffffff;
}`,
  },
  {
    id: "thm-obsidian-gold",
    kind: "theme",
    name: "Obsidian & Fox Gold",
    tagline: "True OLED black ground with warm amber-gold accents.",
    description: "Designed for OLED screens and pitch-dark rooms. Pure black background, charcoal cards, and warm fox-amber highlights.",
    author: "Kitsune Labs",
    version: "1.0.0",
    icon: "moon",
    accent: "#f5b041",
    featured: false,
    verified: true,
    tags: ["oled", "dark", "gold", "minimal"],
    permissions: ["UI Theme CSS"],
    baseInstalls: 1790,
    baseRating: 4.9,
    baseReviews: [],
    themeConfig: { mode: "dark", accent: "#f5b041" },
    code: `:root[data-theme="dark"] {
  --bg: #050507;
  --bg-2: #000000;
  --surface: #111217;
  --surface-2: #181a22;
  --ink: #f4f3ef;
  --ink-2: #c9c7be;
  --muted: #84837c;
  --line: #23252f;
  --line-2: #343746;
  --accent: #f5b041;
  --accent-ink: #141006;
}`,
  },
  {
    id: "thm-sakura-dusk",
    kind: "theme",
    name: "Sakura Dusk",
    tagline: "Soft plum twilight theme with warm cherry-blossom accents.",
    description: "Gentle plum-violet background with sakura pink accents for cozy evening reading.",
    author: "Hana",
    version: "1.0.0",
    icon: "spark",
    accent: "#f08cae",
    featured: false,
    verified: true,
    tags: ["dark", "sakura", "plum"],
    permissions: ["UI Theme CSS"],
    baseInstalls: 1120,
    baseRating: 4.9,
    baseReviews: [],
    themeConfig: { mode: "dark", accent: "#f08cae" },
    code: `:root[data-theme="dark"] {
  --bg: #18111f;
  --bg-2: #120c18;
  --surface: #23192e;
  --surface-2: #2d203b;
  --ink: #f8eef5;
  --ink-2: #d8c3d2;
  --muted: #9e8699;
  --line: #3a2a4a;
  --line-2: #4e3963;
  --accent: #f08cae;
  --accent-ink: #1e0d16;
}`,
  },
  {
    id: "thm-nordic-frost",
    kind: "theme",
    name: "Nordic Frost",
    tagline: "Crisp daylight slate & glacial-blue UI theme.",
    description: "Clean, high-legibility cool daylight palette with deep fjord-blue accents.",
    author: "Soren",
    version: "1.0.0",
    icon: "sun",
    accent: "#2563eb",
    featured: false,
    verified: true,
    tags: ["light", "clean", "blue"],
    permissions: ["UI Theme CSS"],
    baseInstalls: 790,
    baseRating: 4.7,
    baseReviews: [],
    themeConfig: { mode: "light", accent: "#2563eb" },
    code: `:root[data-theme="light"] {
  --bg: #edf2f7;
  --bg-2: #e2e8f0;
  --surface: #ffffff;
  --surface-2: #f7fafc;
  --ink: #1a202c;
  --ink-2: #2d3748;
  --muted: #64748b;
  --line: #cbd5e1;
  --line-2: #94a3b8;
  --accent: #2563eb;
  --accent-ink: #ffffff;
}`,
  },
];

export const SUBMISSION_TEMPLATES = {
  app: {
    name: "My Kitsune Mini-App",
    tagline: "A custom interactive widget for Kitsune",
    description: "Describe what your mini-app does, how to use it, and any keyboard shortcuts.",
    tags: "utility, widget",
    icon: "spark",
    accent: "#f2a03f",
    code: `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
  body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; background: var(--kt-bg, #11132a); color: var(--kt-ink, #ecebf6); }
  .card { max-width: 440px; margin: 0 auto; padding: 24px; border-radius: 14px; background: var(--kt-surface, #1a1d39); border: 1px solid var(--kt-line, #2b2f55); }
  button { padding: 9px 16px; border-radius: 9px; border: 0; background: var(--kt-accent, #f2a03f); color: var(--kt-accent-ink, #15172c); font-weight: 700; cursor: pointer; }
</style>
</head>
<body>
  <div class="card">
    <h2 style="margin-top:0">Hello from Kitsune App!</h2>
    <p id="info">Click the button to test the Kitsune SDK bridge.</p>
    <button id="btn">Send Toast</button>
  </div>
  <script>
    document.getElementById("btn").onclick = () => {
      window.parent.postMessage({ type: "kitsune:toast", text: "Hello from your custom Mini-App!" }, "*");
    };
  </script>
</body>
</html>`,
  },
  userscript: {
    name: "My Browser Userscript",
    tagline: "Enhances matching websites in Kitsune Live Browser",
    description: "Runs inside Kitsune's Live Browser sandbox on matching URLs.",
    tags: "browser, automation",
    icon: "sliders",
    accent: "#6ec5e9",
    code: `// ==UserScript==
// @name         My Browser Userscript
// @namespace    kitsune.community
// @version      1.0.0
// @description  Adds a helpful enhancement on matching sites
// @match        https://*/*
// @grant        GM_addStyle
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';
  console.log("Kitsune userscript active on", location.href);
})();`,
  },
  userstyle: {
    name: "My Custom Userstyle",
    tagline: "Custom CSS styling for websites",
    description: "Applies custom typography, colors, or layout tweaks across matching websites.",
    tags: "css, style, reading",
    icon: "type",
    accent: "#a594f9",
    code: `/* ==UserStyle==
@name         My Custom Userstyle
@namespace    kitsune.community
@version      1.0.0
@description  Clean reading typography
@match        *://*/*
==/UserStyle== */

body {
  line-height: 1.7 !important;
}`,
  },
  source: {
    name: "My Custom RSS / OPDS Source",
    tagline: "A feed or catalog that opens inside Kitsune Sources",
    description: "Share an RSS/Atom webcomic feed, OPDS ebook catalog, or JSON API source with the community.",
    tags: "feed, catalog",
    icon: "globe",
    accent: "#6fcf8f",
    sourceType: "feed",
    sourceUrl: "https://xkcd.com/rss.xml",
    code: JSON.stringify({ type: "feed", name: "My Custom Feed", url: "https://xkcd.com/rss.xml" }, null, 2),
  },
  theme: {
    name: "My Kitsune Theme",
    tagline: "Custom color palette for the Kitsune interface",
    description: "Defines custom CSS variables for Kitsune's background, surfaces, ink, and accent color.",
    tags: "theme, colors",
    icon: "spark",
    accent: "#e288c6",
    themeMode: "dark",
    code: `:root[data-theme="dark"] {
  --bg: #13111c;
  --bg-2: #0d0b14;
  --surface: #1e1a2b;
  --surface-2: #282238;
  --ink: #f4effa;
  --ink-2: #cfc5df;
  --muted: #9287a8;
  --line: #342c49;
  --line-2: #463c63;
  --accent: #e288c6;
  --accent-ink: #170e16;
}`,
  },
};
