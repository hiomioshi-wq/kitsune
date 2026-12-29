// Requested Cozy Reading-World Features for Kitsune World
// Grounded in top user requests across cozy virtual-town reading apps, Fable,
// StoryGraph, Literal, Hardcover, and self-hosted readers:
//   1. Ambient Sound Mixer & Mood Rooms (offline Web Audio API + visual tint)
//   2. Silent Book Club & Focus Timer (body-doubling + Reading XP / mon reward)
//   3. Gentle Streak & Cozy Freeze Passes (anti-stress reading streak)
//   4. Chapter-Locked Spoiler-Safe Discussion Notes (per-book spoiler shield)
//   5. Little Free Library ("Take-a-Book, Leave-a-Book" town box)
//   6. Moments Pinboard & World Landmarks (Literal-style quotes + fast travel)

import { esc, toast, uid } from "../util.js";
import { lib, kvGet, kvSet } from "../store.js";

const KV_KEY = "world_requested_v1";

const MOOD_PRESETS = [
  { id: "clear", label: "Clear Day", icon: "☀️", tint: "none", levels: { rain: 0, fire: 0, wind: 0, cafe: 0 } },
  { id: "academia", label: "Dark Academia", icon: "🕯️", tint: "rgba(38, 22, 12, 0.28)", levels: { rain: 0.2, fire: 0.65, wind: 0.15, cafe: 0 } },
  { id: "cafe", label: "Rainy Café", icon: "☕", tint: "rgba(18, 28, 42, 0.24)", levels: { rain: 0.6, fire: 0.15, wind: 0.05, cafe: 0.55 } },
  { id: "cottage", label: "Cottagecore", icon: "🌿", tint: "rgba(22, 46, 26, 0.16)", levels: { rain: 0.1, fire: 0.1, wind: 0.5, cafe: 0 } },
  { id: "midnight", label: "Lantern Night", icon: "🌙", tint: "rgba(12, 16, 48, 0.34)", levels: { rain: 0.35, fire: 0.45, wind: 0.35, cafe: 0 } },
];

const COMPANION_READERS = [
  { name: "Sora", icon: "🦊", book: "The Lantern Courier", ch: 3 },
  { name: "Mina", icon: "🐈", book: "Night Market Stories", ch: 7 },
  { name: "Hana", icon: "🦉", book: "Library Under the Lake", ch: 2 },
  { name: "Kenji", icon: "🦝", book: "Clock Town of Brask", ch: 5 },
];

const SEED_TOWN_BOX = [
  { id: "seed-1", title: "Kitsu Delivers, Chapter 1", author: "Kitsune Originals", mood: "Cozy", pitch: "A fox courier, lantern-lit rooftops, and an effortless Sunday read.", by: "Town Keeper" },
  { id: "seed-2", title: "The Lantern Courier", author: "Kitsune Originals", mood: "Atmospheric", pitch: "Warm dusk fiction for rainy-window evenings with tea.", by: "Sora" },
  { id: "seed-3", title: "The Library Under the Lake", author: "Kitsune Originals", mood: "Wonder", pitch: "Quiet, dreamlike shelves beneath still water.", by: "Hana" },
];

const defaultData = () => ({
  streak: { count: 0, lastDate: "", freezes: 2, totalMinutes: 0, sessions: 0, history: [] },
  audio: { preset: "clear", dayNightSync: false, levels: { rain: 0, fire: 0, wind: 0, cafe: 0 } },
  clubs: {}, // { [bookKey]: { myChapter: 1, notes: [{ id, ch, text, author, at }] } }
  littleBox: [...SEED_TOWN_BOX],
  moments: [], // [{ id, book, text, at }]
});

const todayIso = () => new Date().toISOString().slice(0, 10);
const daysBetween = (a, b) => {
  if (!a || !b) return 999;
  return Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 86400000);
};

// Lightweight offline procedural Web Audio API ambient sound engine.
function createAmbientEngine() {
  let ctx = null;
  let master = null;
  const gains = {};
  let started = false;

  function makeNoiseBuffer(type) {
    const sampleRate = ctx.sampleRate;
    const len = sampleRate * 2;
    const buf = ctx.createBuffer(1, len, sampleRate);
    const data = buf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      if (type === "brown") {
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.8;
      } else if (type === "pink") {
        lastOut = 0.94 * lastOut + white * 0.16;
        data[i] = lastOut * 1.6;
      } else {
        data[i] = white * 0.35;
      }
    }
    return buf;
  }

  function ensureStarted() {
    if (started) {
      if (ctx?.state === "suspended") ctx.resume().catch(() => {});
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);

    const layers = [
      ["rain", "white", "bandpass", 1200, 0.7],
      ["fire", "brown", "lowpass", 420, 0.9],
      ["wind", "pink", "bandpass", 340, 1.4],
      ["cafe", "pink", "bandpass", 780, 0.55],
    ];
    for (const [id, noiseType, filterType, freq, q] of layers) {
      const src = ctx.createBufferSource();
      src.buffer = makeNoiseBuffer(noiseType);
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.value = freq;
      filter.Q.value = q;
      const g = ctx.createGain();
      g.gain.value = 0;
      src.connect(filter);
      filter.connect(g);
      g.connect(master);
      src.start();
      gains[id] = g;
    }
    started = true;
    return true;
  }

  function setLevels(levels = {}) {
    const anyOn = Object.values(levels).some((v) => Number(v) > 0.005);
    if (anyOn && !ensureStarted()) return;
    if (!ctx) return;
    const now = ctx.currentTime;
    for (const id of ["rain", "fire", "wind", "cafe"]) {
      const target = Math.max(0, Math.min(1, Number(levels[id] || 0))) * 0.4;
      gains[id]?.gain.setTargetAtTime(target, now, 0.12);
    }
  }

  function dispose() {
    try { ctx?.close(); } catch {}
    ctx = null;
    master = null;
    started = false;
  }

  return { setLevels, dispose };
}

function injectStyles() {
  if (document.getElementById("kw-req-styles")) return;
  const s = document.createElement("style");
  s.id = "kw-req-styles";
  s.textContent = `
    .kw-req-tint {
      position: fixed; inset: 0; pointer-events: none; z-index: 40;
      transition: background 450ms ease;
    }
    .kw-req-dock {
      position: fixed; right: 16px; bottom: 84px; z-index: 65;
      display: flex; gap: 8px; align-items: center;
    }
    .kw-req-fab {
      display: inline-flex; align-items: center; gap: 7px;
      padding: 10px 14px; border-radius: 999px; cursor: pointer;
      border: 1px solid rgba(255,255,255,0.22);
      background: rgba(24, 20, 34, 0.88); color: #f8f4ff;
      backdrop-filter: blur(10px); font: 600 13px/1 system-ui, sans-serif;
      box-shadow: 0 8px 24px rgba(0,0,0,0.32);
    }
    .kw-req-fab:hover { transform: translateY(-1px); background: rgba(42, 32, 58, 0.94); }
    .kw-req-fab .kw-dot {
      width: 8px; height: 8px; border-radius: 50%; background: #ff9d5c;
      display: inline-block;
    }
    .kw-req-drawer {
      position: fixed; top: 14px; right: 14px; bottom: 14px; width: min(410px, calc(100vw - 28px));
      z-index: 70; display: flex; flex-direction: column;
      border-radius: 18px; overflow: hidden;
      border: 1px solid rgba(255,255,255,0.16);
      background: rgba(20, 18, 28, 0.94); color: #f5f2fb;
      backdrop-filter: blur(16px); box-shadow: 0 18px 48px rgba(0,0,0,0.48);
      font: 400 13.5px/1.45 system-ui, -apple-system, sans-serif;
    }
    .kw-req-drawer[hidden] { display: none !important; }
    .kw-req-head {
      display: flex; align-items: center; justify-content: space-between;
      padding: 14px 16px; border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .kw-req-title { margin: 0; font-size: 15px; font-weight: 700; }
    .kw-req-sub { margin: 2px 0 0; font-size: 11.5px; color: #bdb3cf; }
    .kw-req-tabs {
      display: flex; gap: 4px; padding: 8px 10px; overflow-x: auto;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .kw-req-tab {
      border: 0; background: transparent; color: #cbc2dc; cursor: pointer;
      padding: 6px 10px; border-radius: 999px; font: 600 12px/1 system-ui, sans-serif;
      white-space: nowrap;
    }
    .kw-req-tab[aria-selected="true"] {
      background: rgba(255, 157, 92, 0.22); color: #ffd4b3;
    }
    .kw-req-body { flex: 1; overflow-y: auto; padding: 14px 16px; display: flex; flex-direction: column; gap: 12px; }
    .kw-req-card {
      padding: 12px; border-radius: 12px;
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08);
    }
    .kw-req-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .kw-req-btn {
      border: 1px solid rgba(255,255,255,0.18); background: rgba(255,255,255,0.08);
      color: #f8f4ff; border-radius: 9px; padding: 6px 10px; cursor: pointer;
      font: 600 12px/1.1 system-ui, sans-serif;
    }
    .kw-req-btn:hover { background: rgba(255,255,255,0.15); }
    .kw-req-btn.primary { background: #e87a3d; border-color: #f08e56; color: #fff; }
    .kw-req-btn.primary:hover { background: #f28a4f; }
    .kw-req-input, .kw-req-select, .kw-req-textarea {
      width: 100%; box-sizing: border-box; border-radius: 9px;
      border: 1px solid rgba(255,255,255,0.16); background: rgba(10,8,16,0.55);
      color: #f8f4ff; padding: 8px 10px; font: inherit; font-size: 12.5px;
    }
    .kw-req-slider { width: 100%; accent-color: #ff9d5c; }
    .kw-req-muted { color: #b8adc9; font-size: 12px; }
    .kw-req-badge {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 3px 8px; border-radius: 999px; font-size: 11px; font-weight: 600;
      background: rgba(255,255,255,0.1); color: #efe8fb;
    }
    .kw-req-spoiler {
      filter: blur(5px); user-select: none; transition: filter 200ms ease;
    }
    .kw-req-timer {
      font: 700 34px/1 ui-monospace, SFMono-Regular, monospace;
      letter-spacing: 1px; text-align: center; padding: 8px 0;
    }
    .kw-req-pill-bar {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; text-align: center;
    }
    .kw-req-stat {
      padding: 8px; border-radius: 10px; background: rgba(255,255,255,0.06);
    }
    .kw-req-stat strong { display: block; font-size: 18px; color: #ffd4b3; }
    @media (max-width: 600px) {
      .kw-req-dock { bottom: 72px; right: 12px; }
    }
  `;
  document.head.appendChild(s);
}

function getBooksList() {
  try {
    const items = Array.isArray(lib?.items) ? lib.items : [];
    return items.slice(0, 60).map((it) => ({
      id: it.id || it.title,
      title: it.title || "Untitled",
      author: it.author || it.series || "",
      status: it.status || "",
    }));
  } catch {
    return [];
  }
}

export function mountWorldExtras(view) {
  injectStyles();
  const audio = createAmbientEngine();
  let state = defaultData();
  let activeTab = "ambient";
  let timerSec = 25 * 60;
  let timerDurationMin = 25;
  let timerRunning = false;
  let timerId = null;
  let selectedBook = "";
  let revealedNoteIds = new Set();
  let boxMoodFilter = "All";
  let disposed = false;

  const tint = document.createElement("div");
  tint.className = "kw-req-tint";
  const dock = document.createElement("div");
  dock.className = "kw-req-dock";
  dock.innerHTML = `
    <button type="button" class="kw-req-fab" data-kw-open aria-expanded="false">
      <span class="kw-dot" hidden data-kw-dot></span>
      <span>📚 Cozy Town Hub</span>
    </button>
  `;
  const drawer = document.createElement("aside");
  drawer.className = "kw-req-drawer";
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-label", "Cozy Town Reader Hub");
  drawer.hidden = true;
  document.body.append(tint, dock, drawer);

  const fabBtn = dock.querySelector("[data-kw-open]");
  const fabDot = dock.querySelector("[data-kw-dot]");

  const save = () => { try { kvSet(KV_KEY, state); } catch {} };

  function applyTint() {
    const preset = MOOD_PRESETS.find((p) => p.id === state.audio.preset) || MOOD_PRESETS[0];
    let bg = preset.tint;
    if (state.audio.dayNightSync) {
      const hr = new Date().getHours();
      if (hr >= 20 || hr < 6) bg = "rgba(10, 14, 42, 0.36)";
      else if (hr >= 17) bg = "rgba(68, 30, 18, 0.22)";
      else if (hr < 9) bg = "rgba(56, 44, 24, 0.12)";
    }
    tint.style.background = bg;
  }

  function updateDot() {
    const audioOn = Object.values(state.audio.levels || {}).some((v) => v > 0.01);
    fabDot.hidden = !(timerRunning || audioOn);
  }

  function updateStreakForSession(minutes) {
    const t = todayIso();
    const st = state.streak;
    if (st.lastDate !== t) {
      const gap = daysBetween(st.lastDate, t);
      if (gap === 1 || !st.lastDate) {
        st.count = (st.count || 0) + 1;
      } else if (gap > 1 && gap <= 3 && st.freezes > 0) {
        st.freezes -= 1;
        st.count = (st.count || 0) + 1;
        toast("Used 1 Cozy Freeze Pass to protect your streak! ❄️");
      } else {
        st.count = 1;
      }
      st.lastDate = t;
    }
    st.totalMinutes = (st.totalMinutes || 0) + minutes;
    st.sessions = (st.sessions || 0) + 1;
    st.history = [{ date: t, minutes, book: selectedBook || "Free reading" }, ...(st.history || [])].slice(0, 20);
    // Reward live World currency when available
    const monReward = Math.max(10, Math.round(minutes * 1.2));
    if (view?.__game?.state) {
      view.__game.state.mon = (view.__game.state.mon || 0) + monReward;
    }
    save();
    toast(`Silent Club session complete! +${minutes} min · +${monReward} mon 🍵`);
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function toggleTimer() {
    if (timerRunning) {
      timerRunning = false;
      clearInterval(timerId);
      timerId = null;
    } else {
      timerRunning = true;
      timerId = setInterval(() => {
        if (disposed) return;
        timerSec = Math.max(0, timerSec - 1);
        const el = drawer.querySelector("[data-kw-clock]");
        if (el) el.textContent = formatTime(timerSec);
        if (timerSec === 0) {
          timerRunning = false;
          clearInterval(timerId);
          timerId = null;
          updateStreakForSession(timerDurationMin);
          timerSec = timerDurationMin * 60;
          renderDrawer();
        }
      }, 1000);
    }
    updateDot();
    renderDrawer();
  }

  function renderAmbientTab() {
    const presetBtns = MOOD_PRESETS.map((p) =>
      `<button type="button" class="kw-req-btn ${state.audio.preset === p.id ? "primary" : ""}" data-kw-preset="${p.id}">${p.icon} ${esc(p.label)}</button>`
    ).join("");
    const sliders = [
      ["rain", "🌧️ Rain on Window"],
      ["fire", "🔥 Hearth Crackle"],
      ["wind", "🍃 Night Breeze"],
      ["cafe", "☕ Café Murmur"],
    ].map(([id, label]) => `
      <label style="display:block;margin-bottom:8px">
        <div class="kw-req-row" style="justify-content:space-between;margin-bottom:2px">
          <span>${label}</span>
          <span class="kw-req-muted">${Math.round((state.audio.levels[id] || 0) * 100)}%</span>
        </div>
        <input type="range" min="0" max="100" value="${Math.round((state.audio.levels[id] || 0) * 100)}" class="kw-req-slider" data-kw-vol="${id}">
      </label>
    `).join("");

    return `
      <div class="kw-req-card">
        <div class="kw-req-muted" style="margin-bottom:8px">Mood Room Presets (works 100% offline via Web Audio)</div>
        <div class="kw-req-row">${presetBtns}</div>
      </div>
      <div class="kw-req-card">
        ${sliders}
        <div class="kw-req-row" style="justify-content:space-between;margin-top:8px">
          <label class="kw-req-row" style="cursor:pointer;font-size:12px">
            <input type="checkbox" data-kw-daynight ${state.audio.dayNightSync ? "checked" : ""}> Sync tint to local time
          </label>
          <button type="button" class="kw-req-btn" data-kw-mute>Mute All</button>
        </div>
      </div>
    `;
  }

  function renderClubTab(books) {
    const options = `<option value="">Any book / manga</option>` + books.map((b) =>
      `<option value="${esc(b.title)}" ${selectedBook === b.title ? "selected" : ""}>${esc(b.title)}</option>`
    ).join("");
    const companions = COMPANION_READERS.map((c) => `
      <div class="kw-req-row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.06)">
        <span>${c.icon} <strong>${esc(c.name)}</strong> <span class="kw-req-muted">reading ${esc(c.book)}</span></span>
        <span class="kw-req-badge">Ch. ${c.ch}</span>
      </div>
    `).join("");
    const mon = view?.__game?.state?.mon;
    return `
      <div class="kw-req-card">
        <div class="kw-req-muted" style="text-align:center">Silent Book Club · Body-Doubling Timer</div>
        <div class="kw-req-timer" data-kw-clock>${formatTime(timerSec)}</div>
        <div class="kw-req-row" style="justify-content:center;margin-bottom:10px">
          ${[15, 25, 45, 60].map((m) => `<button type="button" class="kw-req-btn ${timerDurationMin === m ? "primary" : ""}" data-kw-dur="${m}">${m}m</button>`).join("")}
        </div>
        <select class="kw-req-select" data-kw-book-pick style="margin-bottom:10px">${options}</select>
        <div class="kw-req-row" style="justify-content:center">
          <button type="button" class="kw-req-btn primary" data-kw-timer-toggle>${timerRunning ? "Pause" : "Start Reading"}</button>
          <button type="button" class="kw-req-btn" data-kw-timer-reset>Reset</button>
          <button type="button" class="kw-req-btn" data-kw-log-now>Log +15m</button>
        </div>
        ${typeof mon === "number" ? `<p class="kw-req-muted" style="text-align:center;margin:8px 0 0">World wallet: <strong>${mon} mon</strong></p>` : ""}
      </div>
      <div class="kw-req-card">
        <div class="kw-req-pill-bar">
          <div class="kw-req-stat"><strong>${state.streak.count || 0}</strong><span class="kw-req-muted">Gentle Streak</span></div>
          <div class="kw-req-stat"><strong>${state.streak.freezes || 0}❄️</strong><span class="kw-req-muted">Freeze Passes</span></div>
          <div class="kw-req-stat"><strong>${state.streak.totalMinutes || 0}</strong><span class="kw-req-muted">Total Mins</span></div>
        </div>
        <div class="kw-req-row" style="justify-content:flex-end;margin-top:8px">
          <button type="button" class="kw-req-btn" data-kw-buy-freeze>Refill Freeze Pass (30 mon)</button>
        </div>
      </div>
      <div class="kw-req-card">
        <div style="font-weight:600;margin-bottom:4px">Reading Beside You</div>
        ${companions}
      </div>
    `;
  }

  function renderSpoilersTab(books) {
    const activeBook = selectedBook || books[0]?.title || "Shared Club Book";
    const key = activeBook.toLowerCase();
    const club = state.clubs[key] || { myChapter: 1, notes: [] };
    const options = (books.length ? books : [{ title: activeBook }]).map((b) =>
      `<option value="${esc(b.title)}" ${activeBook === b.title ? "selected" : ""}>${esc(b.title)}</option>`
    ).join("");
    const notesHtml = (club.notes || []).length
      ? [...club.notes].sort((a, b) => a.ch - b.ch).map((n) => {
          const locked = n.ch > (club.myChapter || 1) && !revealedNoteIds.has(n.id);
          return `
            <div style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.08)">
              <div class="kw-req-row" style="justify-content:space-between">
                <span class="kw-req-badge">Chapter ${n.ch}</span>
                ${locked ? `<button type="button" class="kw-req-btn" data-kw-reveal="${esc(n.id)}">Peek Spoiler</button>` : `<span class="kw-req-muted">${esc(n.author || "You")}</span>`}
              </div>
              <p style="margin:6px 0 0" class="${locked ? "kw-req-spoiler" : ""}">${esc(n.text)}</p>
            </div>
          `;
        }).join("")
      : `<p class="kw-req-muted" style="margin:0">No chapter notes yet. Add reactions tagged by chapter so spoilers stay shielded!</p>`;

    return `
      <div class="kw-req-card">
        <div class="kw-req-muted" style="margin-bottom:4px">Book Club Discussion Room</div>
        <select class="kw-req-select" data-kw-club-book style="margin-bottom:8px">${options}</select>
        <div class="kw-req-row" style="justify-content:space-between">
          <span>My spoiler shield: <strong>Up to Ch. ${club.myChapter || 1}</strong></span>
          <span class="kw-req-muted">Higher chapters stay blurred</span>
        </div>
        <input type="range" min="1" max="50" value="${club.myChapter || 1}" class="kw-req-slider" data-kw-shield>
      </div>
      <div class="kw-req-card">
        <div class="kw-req-row" style="margin-bottom:8px">
          <input type="number" min="1" max="999" value="${club.myChapter || 1}" class="kw-req-input" style="width:92px" data-kw-note-ch placeholder="Ch.">
          <span class="kw-req-muted">Post a chapter-locked note</span>
        </div>
        <textarea rows="2" class="kw-req-textarea" data-kw-note-text placeholder="What stood out in this chapter?"></textarea>
        <div class="kw-req-row" style="justify-content:space-between;margin-top:8px">
          <button type="button" class="kw-req-btn" data-kw-export-club>Export MD</button>
          <button type="button" class="kw-req-btn primary" data-kw-note-add>Post Note</button>
        </div>
      </div>
      <div class="kw-req-card">${notesHtml}</div>
    `;
  }

  function renderBoxTab() {
    const moods = ["All", "Cozy", "Atmospheric", "Wonder", "Thrilling", "Funny"];
    const filtered = state.littleBox.filter((x) => boxMoodFilter === "All" || x.mood === boxMoodFilter);
    return `
      <div class="kw-req-card">
        <div style="font-weight:600;margin-bottom:6px">Take-a-Book, Leave-a-Book Box</div>
        <input class="kw-req-input" data-kw-box-title placeholder="Book or manga title" style="margin-bottom:6px">
        <div class="kw-req-row" style="margin-bottom:6px">
          <select class="kw-req-select" data-kw-box-mood style="flex:1">
            ${moods.slice(1).map((m) => `<option value="${m}">${m}</option>`).join("")}
          </select>
          <button type="button" class="kw-req-btn primary" data-kw-box-add>Leave in Box</button>
        </div>
        <input class="kw-req-input" data-kw-box-pitch placeholder="One-line cozy pitch...">
      </div>
      <div class="kw-req-row">
        ${moods.map((m) => `<button type="button" class="kw-req-btn ${boxMoodFilter === m ? "primary" : ""}" data-kw-box-filter="${m}">${m}</button>`).join("")}
      </div>
      ${filtered.map((item) => `
        <div class="kw-req-card">
          <div class="kw-req-row" style="justify-content:space-between">
            <strong>${esc(item.title)}</strong>
            <span class="kw-req-badge">${esc(item.mood)}</span>
          </div>
          <p style="margin:5px 0">${esc(item.pitch)}</p>
          <div class="kw-req-row" style="justify-content:space-between">
            <span class="kw-req-muted">Left by ${esc(item.by || "Reader")}</span>
            ${String(item.id).startsWith("seed-") ? "" : `<button type="button" class="kw-req-btn" data-kw-box-del="${esc(item.id)}">Remove</button>`}
          </div>
        </div>
      `).join("")}
    `;
  }

  function renderMomentsTab() {
    const books = getBooksList();
    const finished = books.filter((b) => b.status === "completed").length;
    const landmarks = [
      ["🏘️ Town Square", () => { location.hash = "#world/town"; }],
      ["🌌 Nexus", () => { location.hash = "#world/nexus"; }],
      ["🏡 Village", () => { view?.__game?.goVillage ? view.__game.goVillage() : (location.hash = "#world/village"); }],
      ["📚 Library", () => { location.hash = "#library"; }],
      ["📊 Pro Suites", () => { location.hash = "#stats"; }],
      ["📖 Notebook", () => { location.hash = "#notebook"; }],
    ];
    return `
      <div class="kw-req-card">
        <div style="font-weight:600;margin-bottom:6px">Reader Constellation &amp; Fast Travel</div>
        <div class="kw-req-muted" style="margin-bottom:8px">✨ ${finished} completed · ${books.length} titles on your shelf</div>
        <div class="kw-req-row">
          ${landmarks.map(([label], i) => `<button type="button" class="kw-req-btn" data-kw-warp="${i}">${label}</button>`).join("")}
        </div>
      </div>
      <div class="kw-req-card">
        <div style="font-weight:600;margin-bottom:6px">Moments &amp; Quote Pinboard</div>
        <input class="kw-req-input" data-kw-mom-book placeholder="From which book?" style="margin-bottom:6px">
        <textarea rows="2" class="kw-req-textarea" data-kw-mom-text placeholder="Pin a favorite quote or reading moment..."></textarea>
        <div class="kw-req-row" style="justify-content:flex-end;margin-top:6px">
          <button type="button" class="kw-req-btn primary" data-kw-mom-add>Pin Moment</button>
        </div>
      </div>
      ${state.moments.length ? state.moments.map((m) => `
        <div class="kw-req-card">
          <p style="margin:0 0 6px;font-style:italic">“${esc(m.text)}”</p>
          <div class="kw-req-row" style="justify-content:space-between">
            <span class="kw-req-muted">— ${esc(m.book || "Reading journal")}</span>
            <button type="button" class="kw-req-btn" data-kw-mom-copy="${esc(m.id)}">Copy</button>
          </div>
        </div>
      `).join("") : `<div class="kw-req-card kw-req-muted">No pinned moments yet — drop a line that stayed with you.</div>`}
    `;
  }

  function renderDrawer() {
    const books = getBooksList();
    const tabs = [
      ["ambient", "🎧 Ambient"],
      ["club", "⏱️ Silent Club"],
      ["spoilers", "🛡️ Spoilers"],
      ["box", "📬 Book Box"],
      ["moments", "✨ Moments"],
    ];
    let bodyHtml = "";
    if (activeTab === "ambient") bodyHtml = renderAmbientTab();
    else if (activeTab === "club") bodyHtml = renderClubTab(books);
    else if (activeTab === "spoilers") bodyHtml = renderSpoilersTab(books);
    else if (activeTab === "box") bodyHtml = renderBoxTab();
    else bodyHtml = renderMomentsTab();

    drawer.innerHTML = `
      <div class="kw-req-head">
        <div>
          <h2 class="kw-req-title">Cozy Town Reader Hub</h2>
          <p class="kw-req-sub">Ambient rooms, Silent Book Club, spoiler shields &amp; town box</p>
        </div>
        <button type="button" class="kw-req-btn" data-kw-close aria-label="Close">✕</button>
      </div>
      <div class="kw-req-tabs" role="tablist">
        ${tabs.map(([id, label]) => `<button type="button" role="tab" class="kw-req-tab" data-kw-tab="${id}" aria-selected="${activeTab === id}">${label}</button>`).join("")}
      </div>
      <div class="kw-req-body">${bodyHtml}</div>
    `;

    drawer.querySelector("[data-kw-close]").onclick = () => setOpen(false);
    drawer.querySelectorAll("[data-kw-tab]").forEach((b) => {
      b.onclick = () => { activeTab = b.dataset.kwTab; renderDrawer(); };
    });

    // Ambient bindings
    drawer.querySelectorAll("[data-kw-preset]").forEach((b) => {
      b.onclick = () => {
        const p = MOOD_PRESETS.find((x) => x.id === b.dataset.kwPreset);
        if (!p) return;
        state.audio.preset = p.id;
        state.audio.levels = { ...p.levels };
        audio.setLevels(state.audio.levels);
        applyTint();
        updateDot();
        save();
        renderDrawer();
      };
    });
    drawer.querySelectorAll("[data-kw-vol]").forEach((inp) => {
      inp.oninput = () => {
        state.audio.levels[inp.dataset.kwVol] = Number(inp.value) / 100;
        audio.setLevels(state.audio.levels);
        updateDot();
        save();
      };
    });
    const dn = drawer.querySelector("[data-kw-daynight]");
    if (dn) dn.onchange = () => { state.audio.dayNightSync = dn.checked; applyTint(); save(); };
    const mute = drawer.querySelector("[data-kw-mute]");
    if (mute) mute.onclick = () => {
      state.audio.preset = "clear";
      state.audio.levels = { rain: 0, fire: 0, wind: 0, cafe: 0 };
      audio.setLevels(state.audio.levels);
      applyTint(); updateDot(); save(); renderDrawer();
    };

    // Silent club bindings
    drawer.querySelectorAll("[data-kw-dur]").forEach((b) => {
      b.onclick = () => {
        if (timerRunning) return;
        timerDurationMin = Number(b.dataset.kwDur);
        timerSec = timerDurationMin * 60;
        renderDrawer();
      };
    });
    const bp = drawer.querySelector("[data-kw-book-pick]");
    if (bp) bp.onchange = () => { selectedBook = bp.value; };
    const tt = drawer.querySelector("[data-kw-timer-toggle]");
    if (tt) tt.onclick = toggleTimer;
    const tr = drawer.querySelector("[data-kw-timer-reset]");
    if (tr) tr.onclick = () => { timerRunning = false; clearInterval(timerId); timerId = null; timerSec = timerDurationMin * 60; updateDot(); renderDrawer(); };
    const ln = drawer.querySelector("[data-kw-log-now]");
    if (ln) ln.onclick = () => { updateStreakForSession(15); renderDrawer(); };
    const bf = drawer.querySelector("[data-kw-buy-freeze]");
    if (bf) bf.onclick = () => {
      const gs = view?.__game?.state;
      if (gs && (gs.mon || 0) >= 30) {
        gs.mon -= 30;
        state.streak.freezes = (state.streak.freezes || 0) + 1;
        save();
        toast("Added 1 Cozy Freeze Pass! ❄️");
        renderDrawer();
      } else {
        toast("Need 30 mon in your World wallet (or finish a Silent Club timer!).");
      }
    };

    // Spoiler-safe club bindings
    const cb = drawer.querySelector("[data-kw-club-book]");
    if (cb) cb.onchange = () => { selectedBook = cb.value; renderDrawer(); };
    const sh = drawer.querySelector("[data-kw-shield]");
    if (sh) sh.onchange = () => {
      const activeTitle = selectedBook || books[0]?.title || "Shared Club Book";
      const k = activeTitle.toLowerCase();
      state.clubs[k] = state.clubs[k] || { myChapter: 1, notes: [] };
      state.clubs[k].myChapter = Number(sh.value);
      save(); renderDrawer();
    };
    drawer.querySelectorAll("[data-kw-reveal]").forEach((b) => {
      b.onclick = () => { revealedNoteIds.add(b.dataset.kwReveal); renderDrawer(); };
    });
    const na = drawer.querySelector("[data-kw-note-add]");
    if (na) na.onclick = () => {
      const activeTitle = selectedBook || books[0]?.title || "Shared Club Book";
      const k = activeTitle.toLowerCase();
      const ch = Math.max(1, Number(drawer.querySelector("[data-kw-note-ch]")?.value || 1));
      const text = (drawer.querySelector("[data-kw-note-text]")?.value || "").trim();
      if (!text) return toast("Write a quick note first.");
      state.clubs[k] = state.clubs[k] || { myChapter: ch, notes: [] };
      state.clubs[k].notes.push({ id: uid(), ch, text, author: "You", at: Date.now() });
      save(); toast(`Saved note for Chapter ${ch}`); renderDrawer();
    };
    const ec = drawer.querySelector("[data-kw-export-club]");
    if (ec) ec.onclick = () => {
      const activeTitle = selectedBook || books[0]?.title || "Shared Club Book";
      const k = activeTitle.toLowerCase();
      const notes = state.clubs[k]?.notes || [];
      const md = `# ${activeTitle} — Club Notes\n\n` + notes.map((n) => `- **Ch. ${n.ch}**: ${n.text}`).join("\n");
      navigator.clipboard?.writeText(md).then(() => toast("Copied Markdown notes!")).catch(() => toast("Could not copy clipboard."));
    };

    // Little Free Library bindings
    drawer.querySelectorAll("[data-kw-box-filter]").forEach((b) => {
      b.onclick = () => { boxMoodFilter = b.dataset.kwBoxFilter; renderDrawer(); };
    });
    const ba = drawer.querySelector("[data-kw-box-add]");
    if (ba) ba.onclick = () => {
      const title = (drawer.querySelector("[data-kw-box-title]")?.value || "").trim();
      const mood = drawer.querySelector("[data-kw-box-mood]")?.value || "Cozy";
      const pitch = (drawer.querySelector("[data-kw-box-pitch]")?.value || "").trim();
      if (!title || !pitch) return toast("Add both a title and a one-line pitch.");
      state.littleBox.unshift({ id: uid(), title, mood, pitch, by: "You" });
      save(); toast("Left in the Little Free Library!"); renderDrawer();
    };
    drawer.querySelectorAll("[data-kw-box-del]").forEach((b) => {
      b.onclick = () => {
        state.littleBox = state.littleBox.filter((x) => x.id !== b.dataset.kwBoxDel);
        save(); renderDrawer();
      };
    });

    // Moments & landmarks bindings
    const warps = [
      () => { location.hash = "#world/town"; },
      () => { location.hash = "#world/nexus"; },
      () => { view?.__game?.goVillage ? view.__game.goVillage() : (location.hash = "#world/village"); },
      () => { location.hash = "#library"; },
      () => { location.hash = "#stats"; },
      () => { location.hash = "#notebook"; },
    ];
    drawer.querySelectorAll("[data-kw-warp]").forEach((b) => {
      b.onclick = () => warps[Number(b.dataset.kwWarp)]?.();
    });
    const ma = drawer.querySelector("[data-kw-mom-add]");
    if (ma) ma.onclick = () => {
      const book = (drawer.querySelector("[data-kw-mom-book]")?.value || "").trim();
      const text = (drawer.querySelector("[data-kw-mom-text]")?.value || "").trim();
      if (!text) return toast("Enter a quote or moment first.");
      state.moments.unshift({ id: uid(), book, text, at: Date.now() });
      save(); toast("Pinned to Moments!"); renderDrawer();
    };
    drawer.querySelectorAll("[data-kw-mom-copy]").forEach((b) => {
      b.onclick = () => {
        const m = state.moments.find((x) => x.id === b.dataset.kwMomCopy);
        if (m) navigator.clipboard?.writeText(`“${m.text}” — ${m.book || "Kitsune"}`).then(() => toast("Quote copied!"));
      };
    });
  }

  function setOpen(open) {
    drawer.hidden = !open;
    fabBtn.setAttribute("aria-expanded", String(open));
    if (open) renderDrawer();
  }

  fabBtn.onclick = () => setOpen(drawer.hidden);

  (async () => {
    try {
      const loaded = await kvGet(KV_KEY, null);
      if (loaded && typeof loaded === "object") {
        state = {
          ...defaultData(),
          ...loaded,
          streak: { ...defaultData().streak, ...(loaded.streak || {}) },
          audio: { ...defaultData().audio, ...(loaded.audio || {}), levels: { ...defaultData().audio.levels, ...(loaded.audio?.levels || {}) } },
          littleBox: Array.isArray(loaded.littleBox) && loaded.littleBox.length ? loaded.littleBox : [...SEED_TOWN_BOX],
          moments: Array.isArray(loaded.moments) ? loaded.moments : [],
          clubs: loaded.clubs && typeof loaded.clubs === "object" ? loaded.clubs : {},
        };
      }
      // Pull a couple of recent Highlights into Moments on first launch
      if (!state.moments.length) {
        const hl = await kvGet("highlights", {});
        const seedMoments = [];
        for (const [id, list] of Object.entries(hl || {})) {
          const title = getBooksList().find((b) => b.id === id)?.title || "Library highlight";
          for (const h of list || []) {
            const t = (h.text || h.note || "").trim();
            if (t && seedMoments.length < 4) seedMoments.push({ id: uid(), book: title, text: t.slice(0, 180), at: Date.now() });
          }
        }
        if (seedMoments.length) state.moments = seedMoments;
      }
    } catch {}
    if (!disposed) {
      applyTint();
      updateDot();
    }
  })();

  return () => {
    disposed = true;
    clearInterval(timerId);
    audio.dispose();
    tint.remove();
    dock.remove();
    drawer.remove();
  };
}
