// Unified Focus & Reading Sprint Timer: one global countdown with pause/resume,
// session log, live tick listeners, and a floating pill visible in every view & reader.
import { toast, fmtDuration } from "./util.js";

const SPRINT_LOG_KEY = "kitsune.rs.sprints.v1";

let totalSec = 0;
let leftSec = 0;
let running = false;
let paused = false;
let iv = 0;
let pill = null;
const listeners = new Set();

function loadLog() {
  try {
    const v = JSON.parse(localStorage.getItem(SPRINT_LOG_KEY) || "[]");
    return Array.isArray(v) ? v : [];
  } catch { return []; }
}
function saveLog(list) {
  try { localStorage.setItem(SPRINT_LOG_KEY, JSON.stringify(list.slice(0, 100))); } catch {}
}

function chime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [660, 880, 990].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.28);
      g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + i * 0.28 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.28 + 0.9);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.28);
      o.stop(ctx.currentTime + i * 0.28 + 1);
    });
  } catch {}
}

function emit() {
  const st = getFocusState();
  for (const fn of listeners) {
    try { fn(st); } catch {}
  }
}

export function onFocusTick(fn) {
  if (typeof fn !== "function") return () => {};
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getFocusState() {
  const log = loadLog();
  return {
    totalSec,
    leftSec,
    running: running && !paused,
    paused,
    active: running,
    completedCount: log.length,
    totalMinutes: log.reduce((a, x) => a + (x.mins || 0), 0),
  };
}

function ensurePill() {
  if (pill) return pill;
  pill = document.createElement("button");
  pill.type = "button";
  pill.className = "focus-pill";
  pill.title = "Focus timer. Click to pause/resume (Shift-click to stop).";
  pill.innerHTML = `<i></i><span></span>`;
  pill.onclick = (e) => {
    if (e.shiftKey) stopFocus();
    else toggleFocusPause();
  };
  document.body.append(pill);
  return pill;
}

function draw() {
  if (!pill) return;
  const label = paused ? `${fmtDuration(leftSec)} ⏸` : fmtDuration(leftSec);
  pill.querySelector("span").textContent = label;
  pill.style.setProperty("--p", `${totalSec ? 100 - (leftSec / totalSec) * 100 : 0}%`);
}

let endAt = 0;
function tick() {
  if (!running || paused) return;
  leftSec = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
  draw();
  emit();
  if (leftSec <= 0) {
    const mins = Math.max(1, Math.round(totalSec / 60));
    const log = loadLog();
    log.unshift({ mins, at: new Date().toISOString() });
    saveLog(log);
    stopFocus(true);
    chime();
    toast(`Focus session done: ${mins} minutes (${log.length} completed). Stretch, then go again?`, {
      action: "Again",
      onAction: () => startFocus(mins),
      ms: 9000,
    });
  }
}

export function startFocus(minutes = 25, onTick) {
  if (onTick) listeners.add(onTick);
  clearInterval(iv);
  totalSec = Math.max(1, Math.round(minutes * 60));
  leftSec = totalSec;
  endAt = Date.now() + leftSec * 1000;
  running = true;
  paused = false;
  ensurePill();
  draw();
  iv = setInterval(tick, 1000);
  emit();
  toast(`Focus timer: ${minutes} minutes. Happy reading.`);
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && running && !paused) tick();
});

export function toggleFocusPause(onTick) {
  if (onTick) listeners.add(onTick);
  if (!running) return startFocus(Math.max(1, Math.round((totalSec || 25 * 60) / 60)));
  paused = !paused;
  if (paused) leftSec = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
  else endAt = Date.now() + leftSec * 1000;
  draw();
  emit();
  toast(paused ? "Focus timer paused." : "Focus timer resumed.");
}

export function stopFocus(silent = false) {
  clearInterval(iv);
  iv = 0;
  running = false;
  paused = false;
  leftSec = totalSec;
  if (pill) {
    pill.remove();
    pill = null;
    if (!silent) toast("Focus timer stopped.");
  }
  emit();
}

export const focusRunning = () => running;
