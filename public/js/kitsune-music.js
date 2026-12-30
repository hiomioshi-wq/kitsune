// Kitsune Music (kitsune-music) — Local Mood -> 16-Note Symbolic Melody Generator
// Runs 100% locally in plain JavaScript with zero dependencies.

const DEFAULT_WEIGHTS_URL = "/models/kitsune-music.bin";
const DEFAULT_META_URL = "/models/kitsune-music-meta.json";
let model = null;
let meta = null;

const _TE = new TextEncoder();
function fnv1a(s) {
  let h = 2166136261 >>> 0;
  const b = _TE.encode(s);
  for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 16777619) >>> 0; }
  return h;
}
function hashVec(text, dim) {
  const v = new Float32Array(dim);
  const clean = String(text || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if (!clean) return v;
  for (const w of clean.split(" ")) {
    const h = fnv1a("w:" + w);
    v[h % dim] += ((h >>> 8) & 1) === 0 ? 1 : -1;
    if (w.length >= 4) {
      for (let k = 0; k <= w.length - 3; k++) {
        const ht = fnv1a("c:" + w.slice(k, k + 3));
        v[ht % dim] += ((ht >>> 8) & 1) === 0 ? 0.35 : -0.35;
      }
    }
  }
  let ss = 0; for (let i = 0; i < dim; i++) ss += v[i] * v[i];
  const n = Math.sqrt(ss); if (n > 1e-6) { const inv = 1 / n; for (let i = 0; i < dim; i++) v[i] *= inv; }
  return v;
}
function readQ8(view, bytes, ref, rows, cols) {
  const scales = new Float32Array(rows);
  for (let r = 0; r < rows; r++) { scales[r] = view.getFloat32(ref.off, true); ref.off += 4; }
  const q = new Int8Array(bytes.buffer, bytes.byteOffset + ref.off, rows * cols);
  ref.off += rows * cols;
  return { rows, cols, scales, q };
}
function readF32(view, ref, n) {
  const a = new Float32Array(n);
  for (let i = 0; i < n; i++) { a[i] = view.getFloat32(ref.off, true); ref.off += 4; }
  return a;
}
function matvec(out, mat, x, bias) {
  for (let r = 0; r < mat.rows; r++) {
    let s = 0; const ro = r * mat.cols;
    for (let c = 0; c < mat.cols; c++) s += mat.q[ro + c] * x[c];
    out[r] = s * mat.scales[r] + bias[r];
  }
}
function randn(seed) {
  let s = (seed >>> 0) || 42;
  const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return () => Math.sqrt(-2 * Math.log(u() + 1e-7)) * Math.cos(6.283185307 * u());
}
const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const midiToName = (m) => `${NOTE_NAMES[m % 12]}${Math.floor(m / 12) - 1}`;
const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

export function loadFromBuffers(arrayBuffer, metaObj) {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);
  const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (magic !== "KMM0") throw new Error(`Invalid Kitsune Music magic: ${magic}`);
  const nParams = view.getUint32(8, true);
  const condDim = view.getUint32(12, true);
  const zDim = view.getUint32(16, true);
  const hidden = view.getUint32(20, true);
  const yDim = view.getUint32(24, true);
  const inDim = condDim + zDim;
  const ref = { off: 28 };
  const w1 = readQ8(view, bytes, ref, hidden, inDim);
  const b1 = readF32(view, ref, hidden);
  const w2 = readQ8(view, bytes, ref, hidden, hidden);
  const b2 = readF32(view, ref, hidden);
  const w3 = readQ8(view, bytes, ref, yDim, hidden);
  const b3 = readF32(view, ref, yDim);
  model = { nParams, condDim, zDim, hidden, yDim, inDim, w1, b1, w2, b2, w3, b3, sizeBytes: arrayBuffer.byteLength };
  meta = metaObj || null;
  return { id: "kitsune-music", params: nParams, moods: meta?.moods || [], sizeBytes: arrayBuffer.byteLength };
}

export async function loadKitsuneMusic({ weightsUrl = DEFAULT_WEIGHTS_URL, metaUrl = DEFAULT_META_URL } = {}) {
  if (model && meta) return { id: "kitsune-music", params: model.nParams, moods: meta.moods, sizeBytes: model.sizeBytes };
  const [wb, mb] = await Promise.all([
    fetch(weightsUrl).then((r) => { if (!r.ok) throw new Error(`Failed to fetch ${weightsUrl}: ${r.status}`); return r.arrayBuffer(); }),
    fetch(metaUrl).then((r) => { if (!r.ok) throw new Error(`Failed to fetch ${metaUrl}: ${r.status}`); return r.json(); }),
  ]);
  return loadFromBuffers(wb, mb);
}

export async function generateMelody(mood = "cozy", { seed = Math.floor(Math.random() * 1e9), variation = 0.25 } = {}) {
  if (!model) await loadKitsuneMusic();
  const x = new Float32Array(model.inDim);
  x.set(hashVec(mood, model.condDim), 0);
  const rn = randn(seed);
  for (let i = 0; i < model.zDim; i++) x[model.condDim + i] = rn() * variation;
  const z1 = new Float32Array(model.hidden);
  matvec(z1, model.w1, x, model.b1);
  for (let i = 0; i < z1.length; i++) z1[i] = z1[i] / (1 + Math.exp(-z1[i]));
  const z2 = new Float32Array(model.hidden);
  matvec(z2, model.w2, z1, model.b2);
  for (let i = 0; i < z2.length; i++) z2[i] = z2[i] / (1 + Math.exp(-z2[i]));
  const y = new Float32Array(model.yDim);
  matvec(y, model.w3, z2, model.b3);

  const nNotes = (model.yDim - 1) >> 1;
  const bpm = Math.max(50, Math.min(180, Math.round(y[model.yDim - 1] * 50 + 100)));
  const beatSec = 60 / bpm;
  const notes = [];
  let t = 0;
  for (let i = 0; i < nNotes; i++) {
    const idx = Math.max(1, Math.min(25, Math.round((y[i] + 1) * 12.5)));
    const midi = 59 + idx;
    const durBeats = Math.max(0.25, Math.min(1.0, Math.round(((y[nNotes + i] + 1) / 2) * 4) / 4));
    const dur = durBeats * beatSec;
    notes.push({ midi, name: midiToName(midi), hz: Number(midiToHz(midi).toFixed(2)), startSec: Number(t.toFixed(3)), durSec: Number(dur.toFixed(3)) });
    t += dur;
  }
  const timbre = meta?.timbres?.[String(mood).toLowerCase()] || "sine";
  return { model: "kitsune-music", mood, bpm, timbre, totalSec: Number(t.toFixed(2)), notes };
}

export function playMelody(result, volume = 0.25) {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC || !result?.notes?.length) return null;
  const ctx = new AC();
  const t0 = ctx.currentTime + 0.02;
  let endSec = 0;
  for (const n of result.notes) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = result.timbre || "sine";
    o.frequency.value = n.hz;
    g.gain.setValueAtTime(0.0001, t0 + n.startSec);
    g.gain.exponentialRampToValueAtTime(volume, t0 + n.startSec + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + n.startSec + Math.max(0.04, n.durSec * 0.95));
    o.connect(g).connect(ctx.destination);
    o.start(t0 + n.startSec);
    const stopAt = n.startSec + n.durSec + 0.02;
    o.stop(t0 + stopAt);
    if (stopAt > endSec) endSec = stopAt;
  }
  setTimeout(() => { if (ctx.state !== "closed") ctx.close().catch(() => {}); }, Math.ceil((endSec + 0.15) * 1000));
  return ctx;
}
