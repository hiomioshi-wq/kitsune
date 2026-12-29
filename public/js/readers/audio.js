// Persistent audiobook player (LibriVox).
import { $, $$, esc, icon, toast, fmtDuration, modal, menu, api, ls, coverHtml } from "../util.js";
import { settings, saveSettings, getProgress, setProgress, getItem, saveItem, coverSrc, sessionTimer, kvFlush } from "../store.js";

const A = {
  item: null, ch: 0, audio: null, timer: null, sleepAt: 0, sleepEnd: false,
  lastSave: 0, request: 0, pausedAt: 0, showRemaining: false, loopA: null, loopB: null,
  ctx: null, src: null, gain: null, comp: null, analyser: null, silenceBuf: null, silentSince: 0, skipping: false,
};
const RATES = [0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5];

function currentRate(item = A.item) {
  const per = item?.id && settings.audio.rates?.[item.id];
  return Number(per || settings.audio.rate || 1);
}
function ensureAudioGraph(a) {
  if (A.ctx || typeof AudioContext === "undefined") return;
  try {
    a.crossOrigin = "anonymous";
    const ctx = new AudioContext();
    const src = ctx.createMediaElementSource(a);
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -24; comp.knee.value = 18; comp.ratio.value = 6; comp.attack.value = 0.005; comp.release.value = 0.15;
    const gain = ctx.createGain();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    src.connect(comp);
    comp.connect(gain);
    gain.connect(analyser);
    analyser.connect(ctx.destination);
    A.ctx = ctx; A.src = src; A.comp = comp; A.gain = gain; A.analyser = analyser;
    A.silenceBuf = new Uint8Array(analyser.frequencyBinCount);
    applyAudioFx();
  } catch { /* cross-origin stream without CORS falls back cleanly */ }
}
function applyAudioFx() {
  if (!A.gain || !A.comp) return;
  const boost = Number(settings.audio.boost || 1);
  A.gain.gain.value = boost;
  A.comp.ratio.value = settings.audio.normalize ? 8 : 1;
  A.comp.threshold.value = settings.audio.normalize ? -28 : 0;
}
function bookSecsLeft() {
  const a = A.audio, chs = A.item?.source?.chapters || [];
  if (!a || !chs.length) return 0;
  const curDur = Number.isFinite(a.duration) ? a.duration : (chs[A.ch]?.secs || 0);
  let left = Math.max(0, curDur - (a.currentTime || 0));
  for (let i = A.ch + 1; i < chs.length; i++) left += Number(chs[i]?.secs || 0);
  return left / Math.max(0.25, currentRate());
}
function fmtLeft(secs) {
  if (!Number.isFinite(secs) || secs <= 0) return "";
  const h = Math.floor(secs / 3600), m = Math.ceil((secs % 3600) / 60);
  return h ? `${h}h ${m}m left` : `${m}m left`;
}

function audioEl() {
  if (!A.audio) {
    A.audio = new Audio();
    A.audio.preload = "metadata";
    A.audio.addEventListener("timeupdate", onTime);
    A.audio.addEventListener("ended", onEnded);
    A.audio.addEventListener("play", () => {
      if (A.ctx?.state === "suspended") A.ctx.resume().catch(() => {});
      // Smart rewind based on how long playback was paused
      if (settings.audio.smartRewind !== false && A.pausedAt && A.audio.currentTime > 2) {
        const away = (Date.now() - A.pausedAt) / 1000;
        const back = away > 7200 ? 15 : away > 1800 ? 10 : away > 300 ? 5 : away > 30 ? 2 : 0;
        if (back) A.audio.currentTime = Math.max(0, A.audio.currentTime - back);
      }
      A.pausedAt = 0;
      A.audio.volume = 1;
      draw(); A.timer ??= sessionTimer(A.item?.id, "listen");
    });
    A.audio.addEventListener("pause", () => {
      if (!A.audio.paused) return;
      A.pausedAt = Date.now();
      stopTimer();
      draw();
      save()?.catch(() => {});
    });
    A.audio.addEventListener("error", () => toast("This chapter didn't load. Check your connection, then press play again."));
    A.audio.addEventListener("loadedmetadata", draw);
  }
  return A.audio;
}

async function chaptersOf(item) {
  if (item.source.chapters?.length) return item.source.chapters;
  const b = await api("audio/" + item.source.lid);
  if (!b.chapters?.length) return [];
  const current = getItem(item.id);
  if (current) await saveItem({ ...current, source: { ...current.source, chapters: b.chapters } }).catch(() => {});
  return b.chapters;
}

function stopTimer() {
  A.timer?.stop();
  A.timer = null;
}

function loadChapter(item, chapters, index, time) {
  const chapter = Number.isInteger(index) && chapters[index]?.url ? index : chapters.findIndex((ch) => ch?.url);
  if (chapter < 0) return null;
  let url;
  try { url = new URL(chapters[chapter].url, document.baseURI).href; } catch { toast("This chapter has an invalid audio URL."); return null; }
  const a = audioEl();
  if (A.item && (A.item.id !== item.id || A.ch !== chapter)) {
    save()?.catch(() => {});
    stopTimer();
    a.pause();
  }
  A.item = { ...item, source: { ...item.source, chapters } };
  A.ch = chapter;
  A.lastSave = Date.now();
  A.loadedRequest = A.request;
  const seek = () => { a.currentTime = Math.min(Number.isFinite(a.duration) ? a.duration : Infinity, time); };
  a.onloadedmetadata = null;
  if (a.src !== url) a.src = url;
  if (a.readyState >= 1) seek();
  else a.onloadedmetadata = seek;
  a.playbackRate = currentRate(item);
  return a;
}

export async function playItem(item, opts = {}) {
  const request = ++A.request;
  const chapters = await chaptersOf(item).catch((e) => {
    if (request === A.request) toast(e.message);
    return null;
  });
  if (!chapters?.length || request !== A.request) return;
  const saved = await getProgress(item.id);
  if (request !== A.request) return;
  const same = A.item?.id === item.id;
  const chapter = opts.chapter ?? (same ? A.ch : saved?.pos ?? 0);
  const time = opts.t ?? (opts.chapter == null
    ? (same ? (A.audio?.currentTime || 0) : Math.max(0, (saved?.t || 0) - 3))
    : 0);
  const a = loadChapter(item, chapters, chapter, chapters[chapter]?.url ? time : 0);
  if (!a) return;
  ls.set("player", { id: item.id });
  mediaSession();
  draw();
  await a.play().catch(() => {});
}

function onTime() {
  const a = A.audio;
  const seek = $("#pl-seek");
  if (seek && !seek.matches(":active")) { seek.max = a.duration || 0; seek.value = a.currentTime; }
  const c = $("#pl-cur"); if (c) c.textContent = fmtDuration(a.currentTime);
  const tot = $("#pl-tot"); if (tot && A.showRemaining && Number.isFinite(a.duration)) tot.textContent = "-" + fmtDuration(Math.max(0, a.duration - a.currentTime));
  if (A.loopA != null && A.loopB != null && A.loopB > A.loopA && a.currentTime >= A.loopB) { a.currentTime = A.loopA; }
  const leftEl = $("#pl-left"); if (leftEl) leftEl.textContent = fmtLeft(bookSecsLeft());
  if (Date.now() - A.lastSave > 10_000) save()?.catch(() => {});
  // Skip-silence acceleration via Web Audio analyser
  if (settings.audio.skipSilence && A.analyser && A.silenceBuf && !a.paused) {
    A.analyser.getByteTimeDomainData(A.silenceBuf);
    let peak = 0;
    for (let i = 0; i < A.silenceBuf.length; i++) { const d = Math.abs(A.silenceBuf[i] - 128); if (d > peak) peak = d; }
    if (peak < 3) {
      if (!A.silentSince) A.silentSince = Date.now();
      if (Date.now() - A.silentSince > 350 && !A.skipping) { A.skipping = true; a.playbackRate = Math.min(3, currentRate() * 2.2); }
    } else {
      A.silentSince = 0;
      if (A.skipping) { A.skipping = false; a.playbackRate = currentRate(); }
    }
  } else if (A.skipping) { A.skipping = false; a.playbackRate = currentRate(); }
  // Sleep timer with smooth 30-second fade-out
  if (A.sleepAt) {
    const rem = A.sleepAt - Date.now();
    if (rem <= 0) { a.pause(); a.volume = 1; A.sleepAt = 0; toast("Sleep timer: paused."); draw(); }
    else if (settings.audio.sleepFade !== false && rem < 30_000) { a.volume = Math.max(0.05, rem / 30_000); }
    else if (a.volume !== 1) a.volume = 1;
  }
}
function save(ended = false) {
  const { item, ch, audio } = A;
  if (!item || audio.readyState < 1) return;
  A.lastSave = Date.now();
  const total = item.source.chapters.length;
  const t = (ended || audio.ended) && ch === total - 1 ? 0 : Math.floor(audio.currentTime);
  return setProgress(item.id, { pos: ch, total, t }, { finishedChapter: ended ? ch : null });
}
function onEnded() {
  const { item, ch } = A;
  if (!item) return;
  save(true)?.catch(() => {});
  if (A.sleepEnd) { A.sleepEnd = false; toast("Sleep timer: stopped at the end of the chapter."); draw(); return; }
  if (ch + 1 < item.source.chapters.length) {
    if (A.loadedRequest === A.request) playItem(item, { chapter: ch + 1 });
  } else { toast(`Finished ${item.title}.`); draw(); }
}

function draw() {
  const p = $("#player");
  if (!p) return;
  if (!A.item) { p.hidden = true; return; }
  const a = audioEl(), ch = A.item.source.chapters?.[A.ch];
  p.hidden = false;
  p.innerHTML = `
    <button class="card-hit" type="button" id="pl-open" aria-label="Show chapters" style="position:static;width:48px;height:48px;padding:0;border-radius:6px;overflow:hidden">${coverHtml(coverSrc(A.item), A.item.title)}</button>
    <div class="player-main"><strong>${esc(A.item.title)}</strong><span>${esc(ch ? `${ch.title} · ${A.ch + 1}/${A.item.source.chapters.length}` : "")}${A.sleepAt || A.sleepEnd ? " · sleep timer on" : ""} <em id="pl-left" style="font-style:normal;opacity:.75">${esc(fmtLeft(bookSecsLeft()))}</em></span>
      <div class="player-seek"><span id="pl-cur">${fmtDuration(a.currentTime)}</span><input type="range" id="pl-seek" min="0" max="${a.duration || 0}" step="1" value="${a.currentTime}" aria-label="Seek"><button type="button" id="pl-tot" title="Click to toggle remaining / total time" style="background:none;border:0;color:inherit;font:inherit;padding:0;cursor:pointer">${A.showRemaining && Number.isFinite(a.duration) ? "-" + fmtDuration(Math.max(0, a.duration - a.currentTime)) : fmtDuration(a.duration || ch?.secs || 0)}</button></div></div>
    <div class="player-ctl">
      <button class="icon-btn hide-sm" type="button" id="pl-prev" aria-label="Previous chapter">${icon("back")}</button>
      <button class="icon-btn hide-sm" type="button" id="pl-rew" aria-label="Back 15 seconds">${icon("rew")}</button>
      <button class="icon-btn play" type="button" id="pl-play" aria-label="${a.paused ? "Play" : "Pause"}">${icon(a.paused ? "play" : "pause")}</button>
      <button class="icon-btn" type="button" id="pl-fwd" aria-label="Forward 30 seconds">${icon("fwd")}</button>
      <button class="icon-btn hide-sm" type="button" id="pl-next" aria-label="Next chapter">${icon("next")}</button>
      <button class="icon-btn rate hide-sm" type="button" id="pl-rate" aria-label="Playback speed & audio controls" title="Speed, boost, normalize & skip silence">${currentRate()}×</button>
      <button class="icon-btn hide-sm" type="button" id="pl-rem" aria-label="Jump by time remaining" title="Jump by time remaining">${icon("clock")}</button>
      <button class="icon-btn hide-sm" type="button" id="pl-sleep" aria-label="Sleep timer" aria-pressed="${!!(A.sleepAt || A.sleepEnd)}">${icon("sleep")}</button>
      <button class="icon-btn hide-sm" type="button" id="pl-bm" aria-label="Bookmark or pin a note at this moment">${icon("bookmark")}</button>
      <button class="icon-btn" type="button" id="pl-x" aria-label="Close player">${icon("x")}</button>
    </div>`;
  $("#pl-play").onclick = () => (a.paused ? a.play().catch(() => {}) : a.pause());
  $("#pl-rew").onclick = () => (a.currentTime = Math.max(0, a.currentTime - 15));
  $("#pl-fwd").onclick = () => (a.currentTime = Math.min(a.duration || 1e9, a.currentTime + 30));
  $("#pl-prev").onclick = () => (a.currentTime > 5 || A.ch === 0 ? (a.currentTime = 0) : playItem(A.item, { chapter: A.ch - 1 }));
  $("#pl-next").onclick = () => A.item && A.ch + 1 < A.item.source.chapters.length && playItem(A.item, { chapter: A.ch + 1 });
  $("#pl-seek").oninput = (e) => {
    if (!A.undoSeek || Math.abs(Number(e.target.value) - a.currentTime) > 10) A.undoSeek = { ch: A.ch, t: Math.floor(a.currentTime) };
    a.currentTime = Number(e.target.value);
  };
  $("#pl-tot").onclick = () => { A.showRemaining = !A.showRemaining; draw(); };
  $("#pl-rem").onclick = () => {
    const chObj = A.item?.source?.chapters?.[A.ch];
    const dur = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : (chObj?.secs || 0);
    if (!dur) return toast("Chapter length isn't loaded yet.");
    const curRem = Math.max(0, dur - a.currentTime);
    const m = modal({
      title: "Jump by time remaining",
      body: `<p class="muted" style="margin:0 0 10px">Enter how much time is left in this chapter (e.g. <code>12:30</code> or <code>1:05:00</code>) — great when syncing from Audible, Libby, or Spotify.</p>
        <form id="pl-rem-form" class="form">
          <input class="field mono" id="pl-rem-in" value="${fmtDuration(curRem)}" placeholder="MM:SS or H:MM:SS" aria-label="Time remaining" required>
          <p class="hint" id="pl-rem-preview">Chapter length: ${fmtDuration(dur)} · Currently at ${fmtDuration(a.currentTime)}</p>
        </form>`,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" type="submit" form="pl-rem-form">Jump</button>`,
    });
    const parseSecs = (s) => {
      const parts = String(s).trim().split(":").map((x) => Number(x));
      if (parts.some((n) => !Number.isFinite(n) || n < 0)) return NaN;
      if (parts.length === 1) return parts[0] * 60;
      if (parts.length === 2) return parts[0] * 60 + parts[1];
      if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
      return NaN;
    };
    const inp = $("#pl-rem-in", m.root), prev = $("#pl-rem-preview", m.root);
    inp.addEventListener("input", () => {
      const rem = parseSecs(inp.value);
      if (!Number.isFinite(rem)) { prev.textContent = "Use MM:SS or H:MM:SS."; return; }
      const target = Math.max(0, Math.min(dur, dur - rem));
      prev.textContent = `Elapsed: ${fmtDuration(target)} (${Math.round((target / dur) * 100)}%) of ${fmtDuration(dur)}`;
    });
    $("#pl-rem-form", m.root).addEventListener("submit", (e) => {
      e.preventDefault();
      const rem = parseSecs(inp.value);
      if (!Number.isFinite(rem)) return toast("Enter a valid time like 12:30.");
      a.currentTime = Math.max(0, Math.min(dur, dur - rem));
      save()?.catch(() => {});
      m.close();
      toast(`Jumped to ${fmtDuration(a.currentTime)} (${fmtDuration(Math.max(0, dur - a.currentTime))} left).`);
    });
  };
  $("#pl-rate").onclick = audioControlsModal;
  $("#pl-sleep").onclick = sleepMenu;
  $("#pl-bm").onclick = async () => {
    const { item, ch } = A;
    const t = Math.floor(a.currentTime);
    const label = `${item.source.chapters[ch]?.title || "Chapter " + (ch + 1)} · ${fmtDuration(t)}`;
    const m = modal({
      title: "Pin timestamped note",
      body: `<p class="muted" style="margin:0 0 10px">${esc(label)}</p>
        <form id="pl-bm-form" class="form">
          <textarea class="field" id="pl-bm-note" rows="3" placeholder="Optional note or quote for this moment…" style="font-family:var(--f-body);font-size:14px"></textarea>
        </form>`,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" type="submit" form="pl-bm-form">Save bookmark</button>`,
    });
    $("#pl-bm-form", m.root).addEventListener("submit", async (e) => {
      e.preventDefault();
      const note = $("#pl-bm-note", m.root).value.trim();
      const { getMarks, setMarks } = await import("../store.js");
      const list = await getMarks("bookmarks", item.id);
      list.push({ pos: ch, t, label, ...(note ? { note } : {}), created: Math.floor(Date.now() / 1000) });
      await setMarks("bookmarks", item.id, list);
      m.close();
      toast(note ? "Timestamped note saved to your Notebook." : "Bookmarked this moment. Find it in your Notebook.");
    });
  };
  $("#pl-open").onclick = showChapters;
  $("#pl-x").onclick = () => {
    A.request++;
    save()?.catch(() => {});
    stopTimer();
    a.pause();
    A.item = null;
    A.sleepAt = 0;
    A.sleepEnd = false;
    a.onloadedmetadata = null;
    if ("mediaSession" in navigator) navigator.mediaSession.metadata = null;
    ls.set("player", null);
    draw();
  };
}

function audioControlsModal() {
  const a = audioEl(), id = A.item?.id;
  const r = currentRate();
  const m = modal({
    title: "Audio controls & speed",
    body: `<div style="display:grid;gap:14px">
      <div><div style="display:flex;justify-content:space-between;align-items:baseline"><strong>Playback speed</strong><span id="ac-rv" class="mono">${r}×</span></div>
        <input type="range" id="ac-r" min="0.5" max="3" step="0.05" value="${r}" style="width:100%">
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${RATES.map((v) => `<button class="btn btn-sm ${Math.abs(v - r) < 0.01 ? "btn-accent" : ""}" type="button" data-rate="${v}">${v}×</button>`).join("")}</div>
        <p class="hint" style="margin:6px 0 0">Saved per audiobook automatically. ${esc(fmtLeft(bookSecsLeft()))}</p></div>
      <div><div style="display:flex;justify-content:space-between;align-items:baseline"><strong>Volume boost</strong><span id="ac-bv" class="mono">${Math.round((settings.audio.boost || 1) * 100)}%</span></div>
        <input type="range" id="ac-b" min="1" max="2.5" step="0.1" value="${settings.audio.boost || 1}" style="width:100%">
        <p class="hint" style="margin:4px 0 0">Amplifies quiet recordings up to 250% (requires CORS-enabled audio).</p></div>
      <div style="display:grid;gap:8px">
        <label class="check"><input type="checkbox" id="ac-norm" ${settings.audio.normalize ? "checked" : ""}> Voice normalization (evens out loud &amp; quiet passages)</label>
        <label class="check"><input type="checkbox" id="ac-sil" ${settings.audio.skipSilence ? "checked" : ""}> Skip silence (speeds through pauses &gt; 0.35s)</label>
        <label class="check"><input type="checkbox" id="ac-rew" ${settings.audio.smartRewind !== false ? "checked" : ""}> Smart rewind after pausing (2–15s)</label>
        <label class="check"><input type="checkbox" id="ac-fade" ${settings.audio.sleepFade !== false ? "checked" : ""}> Fade out volume over last 30s of sleep timer</label>
      </div>
    </div>`,
  });
  const setRate = (val) => {
    const clamped = Math.max(0.5, Math.min(3, Math.round(Number(val) * 20) / 20));
    settings.audio.rate = clamped;
    if (id) { settings.audio.rates = { ...(settings.audio.rates || {}), [id]: clamped }; }
    a.playbackRate = clamped;
    saveSettings();
    $("#ac-r", m.root).value = clamped;
    $("#ac-rv", m.root).textContent = clamped + "×";
    $$("[data-rate]", m.root).forEach((b) => b.classList.toggle("btn-accent", Math.abs(Number(b.dataset.rate) - clamped) < 0.01));
    draw();
  };
  $("#ac-r", m.root).oninput = (e) => setRate(e.target.value);
  $$("[data-rate]", m.root).forEach((b) => (b.onclick = () => setRate(b.dataset.rate)));
  $("#ac-b", m.root).oninput = (e) => {
    settings.audio.boost = Number(e.target.value);
    ensureAudioGraph(a); applyAudioFx(); saveSettings();
    $("#ac-bv", m.root).textContent = Math.round(settings.audio.boost * 100) + "%";
  };
  $("#ac-norm", m.root).onchange = (e) => { settings.audio.normalize = e.target.checked; if (e.target.checked) ensureAudioGraph(a); applyAudioFx(); saveSettings(); };
  $("#ac-sil", m.root).onchange = (e) => { settings.audio.skipSilence = e.target.checked; if (e.target.checked) ensureAudioGraph(a); saveSettings(); };
  $("#ac-rew", m.root).onchange = (e) => { settings.audio.smartRewind = e.target.checked; saveSettings(); };
  $("#ac-fade", m.root).onchange = (e) => { settings.audio.sleepFade = e.target.checked; saveSettings(); };
}

function sleepMenu(e) {
  import("../util.js").then(({ openSleepMenu }) => openSleepMenu(e.currentTarget, {
    minutes: [5, 15, 30, 45, 60, 90],
    active: !!(A.sleepAt || A.sleepEnd),
    onSnooze: A.sleepAt ? () => { A.sleepAt = Math.max(Date.now(), A.sleepAt) + 5 * 60_000; audioEl().volume = 1; toast("Added 5 minutes to sleep timer."); draw(); } : null,
    onMinutes: (m) => { A.sleepAt = Date.now() + m * 60_000; A.sleepEnd = false; audioEl().volume = 1; toast(`Pausing in ${m} minutes${settings.audio.sleepFade !== false ? " with fade-out" : ""}.`); draw(); },
    onChapter: () => { A.sleepEnd = true; A.sleepAt = 0; audioEl().volume = 1; toast("Stopping at the end of this chapter."); draw(); },
    onOff: () => { A.sleepAt = 0; A.sleepEnd = false; audioEl().volume = 1; draw(); },
  }));
}

async function showChapters() {
  const item = A.item;
  const { getMarks, setMarks } = await import("../store.js");
  const [p, bms] = await Promise.all([getProgress(item.id), getMarks("bookmarks", item.id)]);
  if (A.item !== item) return;
  const done = new Set(p?.done || []);
  const rate = currentRate(item);
  const remSecsRaw = item.source.chapters.reduce((s, c, i) => {
    if (i < A.ch || done.has(i)) return s;
    const len = c.secs || 0;
    return s + (i === A.ch ? Math.max(0, len - (audioEl().currentTime || 0)) : len);
  }, 0);
  const remAdj = remSecsRaw / Math.max(0.5, rate);
  const finishAt = remAdj > 0 ? new Date(Date.now() + remAdj * 1000).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "";
  let tab = "ch", chQ = "", hideDone = false;
  const m = modal({ title: A.item.title, wide: true, body: `<p class="muted" style="margin:0 0 8px;font-size:12.5px">Book remaining: <strong>${fmtDuration(remSecsRaw)}</strong>${rate !== 1 ? ` · <strong>${fmtDuration(remAdj)}</strong> at ${rate}×` : ""}${finishAt ? ` · Finishes ~<strong>${finishAt}</strong>` : ""}${A.loopA != null || A.loopB != null ? ` · Loop: ${A.loopA != null ? fmtDuration(A.loopA) : "—"} → ${A.loopB != null ? fmtDuration(A.loopB) : "—"}` : ""}</p>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
      <button class="btn btn-sm" type="button" id="ac-la">Set A (${A.loopA != null ? fmtDuration(A.loopA) : "—"})</button>
      <button class="btn btn-sm" type="button" id="ac-lb">Set B (${A.loopB != null ? fmtDuration(A.loopB) : "—"})</button>
      ${A.loopA != null || A.loopB != null ? `<button class="btn btn-sm btn-ghost" type="button" id="ac-lc">Clear loop</button>` : ""}
    </div>
    <div class="tabs" role="tablist" style="margin-bottom:10px">
      <button role="tab" type="button" data-atab="ch" aria-selected="true">Chapters (${item.source.chapters.length})</button>
      <button role="tab" type="button" data-atab="bm" aria-selected="false">Bookmarks (${bms.length})</button>
    </div><div id="ac-body"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      ${A.undoSeek ? `<button class="btn btn-sm" type="button" id="ac-undo">Undo jump (${fmtDuration(A.undoSeek.t)})</button>` : ""}
      <a class="btn btn-ghost btn-sm" href="#item/${encodeURIComponent(A.item.id)}" data-close>Details</a>
    </div>` });
  const body = $("#ac-body", m.root);
  const drawTab = () => {
    $$("[data-atab]", m.root).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.atab === tab)));
    if (tab === "ch") {
      const q = chQ.toLowerCase().trim();
      const filteredCh = item.source.chapters.map((c, i) => ({ c, i })).filter(({ c, i }) => {
        if (hideDone && done.has(i) && i !== A.ch) return false;
        if (!q) return true;
        return `${c.n ?? i + 1} ${c.title || ""} ${(c.readers || []).join(" ")}`.toLowerCase().includes(q);
      });
      body.innerHTML = `<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap">
          <input class="field" type="search" id="ac-q" value="${esc(chQ)}" placeholder="Search chapters…" aria-label="Search chapters" style="flex:1 1 180px">
          <label class="check" style="font-size:13px;white-space:nowrap"><input type="checkbox" id="ac-hd" ${hideDone ? "checked" : ""}> Hide played</label>
          ${A.ch > 0 ? `<button class="btn btn-sm btn-ghost" type="button" id="ac-mark-prev" title="Mark all chapters before the current one as played">Mark prev played</button>` : ""}
        </div>
        <div class="chapters">${filteredCh.map(({ c, i }) => `<div class="chapter ${i === A.ch ? "current" : ""}" style="display:grid;grid-template-columns:30px minmax(0,1fr) auto auto;gap:8px;align-items:center">
        <button type="button" data-toggle-done="${i}" title="${done.has(i) ? "Mark unplayed" : "Mark played"}" aria-label="${done.has(i) ? "Mark unplayed" : "Mark played"}" style="all:unset;cursor:pointer;text-align:center">${done.has(i) ? `<span class="done">${icon("check")}</span>` : `<span class="n">${c.n ?? i + 1}</span>`}</button>
        <button type="button" data-ch="${i}" style="all:unset;cursor:pointer;min-width:0"><strong style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.title)}</strong><span class="muted" style="font-size:12px">${esc(c.readers?.join(", ") || "")}</span></button>
        <span class="t">${fmtDuration(c.secs)}</span>
      </div>`).join("") || `<p class="muted" style="margin:12px 0">No matching chapters.</p>`}</div>`;
      $("#ac-q", body)?.addEventListener("input", (e) => { chQ = e.target.value; drawTab(); const inp = $("#ac-q", body); if (inp) { inp.focus(); inp.setSelectionRange(chQ.length, chQ.length); } });
      $("#ac-hd", body)?.addEventListener("change", (e) => { hideDone = e.target.checked; drawTab(); });
      $("#ac-mark-prev", body)?.addEventListener("click", async () => {
        for (let i = 0; i < A.ch; i++) done.add(i);
        const curP = await getProgress(item.id) || { pos: A.ch, total: item.source.chapters.length, t: 0 };
        await setProgress(item.id, { ...curP, done: [...done] });
        toast(`Marked ${A.ch} previous chapter${A.ch === 1 ? "" : "s"} played.`);
        drawTab();
      });
      $$("[data-ch]", body).forEach((b) => (b.onclick = () => { m.close(); playItem(item, { chapter: Number(b.dataset.ch) }); }));
      $$("[data-toggle-done]", body).forEach((b) => (b.onclick = async () => {
        const idx = Number(b.dataset.toggleDone);
        if (done.has(idx)) done.delete(idx); else done.add(idx);
        const curP = await getProgress(item.id) || { pos: A.ch, total: item.source.chapters.length, t: 0 };
        await setProgress(item.id, { ...curP, done: [...done] });
        drawTab();
      }));
      $(".chapter.current", body)?.scrollIntoView({ block: "center" });
    } else {
      body.innerHTML = bms.length
        ? `<div style="display:flex;justify-content:flex-end;margin-bottom:6px"><button class="btn btn-sm" type="button" id="ac-bm-md">${icon("download")}Export Markdown</button></div>
          <div class="chapters">${bms.map((b, i) => `<div class="chapter" style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center">
            <button type="button" data-jump-bm="${i}" style="all:unset;cursor:pointer;min-width:0"><strong style="display:block">${esc(b.label || `Chapter ${(b.pos || 0) + 1}`)}</strong>${b.note ? `<span style="display:block;font-size:12.5px;margin:2px 0">${esc(b.note)}</span>` : ""}<span class="muted" style="font-size:12px">${esc(item.source.chapters[b.pos || 0]?.title || "")} · ${fmtDuration(b.t || 0)}</span></button>
            <button class="btn btn-sm btn-ghost" type="button" data-del-bm="${i}" aria-label="Delete bookmark">${icon("trash")}</button>
          </div>`).join("")}</div>`
        : `<p class="muted" style="margin:12px 0">No bookmarks yet. Press the bookmark button on the player to save a moment.</p>`;
      $("#ac-bm-md", body)?.addEventListener("click", () => {
        const md = `# ${item.title} — Audiobook Bookmarks\n\n` + bms.map((b) => `- **${item.source.chapters[b.pos || 0]?.title || `Chapter ${(b.pos || 0) + 1}`}** @ \`${fmtDuration(b.t || 0)}\` — ${b.label || "Bookmark"}${b.note ? `\n  > ${b.note}` : ""}`).join("\n") + "\n";
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
        a.download = `${String(item.title || "audiobook").replace(/[^\w\s-]/g, "").trim().slice(0, 50)}-bookmarks.md`;
        a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        toast(`Exported ${bms.length} bookmark${bms.length === 1 ? "" : "s"} as Markdown.`);
      });
      $$("[data-jump-bm]", body).forEach((b) => (b.onclick = () => {
        const bm = bms[Number(b.dataset.jumpBm)];
        A.undoSeek = { ch: A.ch, t: Math.floor(audioEl().currentTime) };
        m.close();
        playItem(item, { chapter: bm.pos || 0, t: bm.t || 0 });
      }));
      $$("[data-del-bm]", body).forEach((b) => (b.onclick = async () => {
        bms.splice(Number(b.dataset.delBm), 1);
        await setMarks("bookmarks", item.id, bms);
        $('[data-atab="bm"]', m.root).textContent = `Bookmarks (${bms.length})`;
        drawTab();
      }));
    }
  };
  $$("[data-atab]", m.root).forEach((b) => (b.onclick = () => { tab = b.dataset.atab; drawTab(); }));
  $("#ac-la", m.root)?.addEventListener("click", () => { A.loopA = Math.floor(audioEl().currentTime); toast(`Loop A set at ${fmtDuration(A.loopA)}.`); m.close(); showChapters(); });
  $("#ac-lb", m.root)?.addEventListener("click", () => { A.loopB = Math.floor(audioEl().currentTime); if (A.loopA != null && A.loopB <= A.loopA) A.loopA = Math.max(0, A.loopB - 5); toast(`Loop B set at ${fmtDuration(A.loopB)}.`); m.close(); showChapters(); });
  $("#ac-lc", m.root)?.addEventListener("click", () => { A.loopA = null; A.loopB = null; toast("A–B loop cleared."); m.close(); showChapters(); });
  $("#ac-undo", m.root)?.addEventListener("click", () => {
    const u = A.undoSeek; A.undoSeek = null; m.close();
    if (u) playItem(item, { chapter: u.ch, t: u.t });
  });
  drawTab();
}

function mediaSession() {
  if (!("mediaSession" in navigator) || typeof MediaMetadata === "undefined" || !A.item) return;
  const ch = A.item.source.chapters[A.ch];
  const art = coverSrc(A.item);
  navigator.mediaSession.metadata = new MediaMetadata({ title: ch?.title || A.item.title, artist: A.item.author || "", album: A.item.title, artwork: art ? [{ src: art, sizes: "512x512" }] : [] });
  const a = A.audio;
  const set = (k, fn) => { try { navigator.mediaSession.setActionHandler(k, fn); } catch {} };
  set("play", () => A.item && a.play().catch(() => {})); set("pause", () => a.pause());
  set("seekbackward", () => (a.currentTime -= 15)); set("seekforward", () => (a.currentTime += 30));
  set("previoustrack", () => A.item && A.ch > 0 && playItem(A.item, { chapter: A.ch - 1 }));
  set("nexttrack", () => A.item && A.ch + 1 < A.item.source.chapters.length && playItem(A.item, { chapter: A.ch + 1 }));
}

export async function restorePlayer() {
  if (A.request) return;
  const p = ls.get("player", null);
  if (!p?.id) return;
  const item = getItem(p.id);
  if (!item || item.type !== "audio") return;
  const request = ++A.request;
  const [saved, chapters] = await Promise.all([getProgress(item.id), chaptersOf(item).catch(() => null)]);
  if (!chapters?.length || request !== A.request) return;
  const chapter = saved?.pos ?? 0;
  if (!loadChapter(item, chapters, chapter, chapters[chapter]?.url ? Math.max(0, (saved?.t || 0) - 3) : 0)) return;
  mediaSession();
  draw();
}

addEventListener("pagehide", () => save()?.then(kvFlush).catch(() => {}));
document.addEventListener("keydown", (e) => {
  if (!A.item || settings.a11y.shortcuts === false || e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.("input, textarea, select, [contenteditable]") || document.querySelector(".modal") || ($("#reader") && !$("#reader").hidden) || ($("#book") && !$("#book").hidden)) return;
  const a = audioEl();
  const k = e.key;
  if (k === "k") { a.paused ? a.play().catch(() => {}) : a.pause(); }
  else if (k === "j") { a.currentTime = Math.max(0, a.currentTime - 15); }
  else if (k === "l") { a.currentTime = Math.min(a.duration || 1e9, a.currentTime + 30); }
  else if (k === "m") { a.muted = !a.muted; toast(a.muted ? "Audio muted." : "Audio unmuted."); }
  else if (k === "[" || k === "]") {
    const next = Math.max(0.5, Math.min(3, Math.round((currentRate() + (k === "]" ? 0.1 : -0.1)) * 10) / 10));
    settings.audio.rate = next;
    if (A.item?.id) settings.audio.rates = { ...(settings.audio.rates || {}), [A.item.id]: next };
    a.playbackRate = next; saveSettings(); draw(); toast(`Speed: ${next}×`);
  }
  else if (k === "N" && e.shiftKey && A.ch + 1 < A.item.source.chapters.length) { playItem(A.item, { chapter: A.ch + 1 }); }
  else if (k === "P" && e.shiftKey) { a.currentTime > 5 || A.ch === 0 ? (a.currentTime = 0) : playItem(A.item, { chapter: A.ch - 1 }); }
  else if (k === "b") { $("#pl-bm")?.click(); }
});
