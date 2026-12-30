// Kitsune Audio (kitsune-audio & kitsune-audio-pro) — Local Conditional Flow-Matching Audio Generator
// Runs 100% in plain JavaScript with zero dependencies, zero WebGPU required, and int8 quantized weights.
//
// Binary format: KAM0 (header + per-row int8 quantized weights + float32 norms/biases)

const EPS = 1e-5;

export const KITSUNE_AUDIO_MODELS = {
  "kitsune-audio": {
    id: "kitsune-audio",
    name: "Kitsune Audio",
    sampleRate: 8000,
    durationSec: 0.5,
    weightsUrl: "/models/kitsune-audio.bin",
    approxMB: "2.2 MB",
  },
  "kitsune-audio-pro": {
    id: "kitsune-audio-pro",
    name: "Kitsune Audio Pro",
    sampleRate: 16000,
    durationSec: 0.75,
    weightsUrl: "/models/kitsune-audio-pro.bin",
    approxMB: "10.0 MB",
  },
  "kitsune-audio-ultra": {
    id: "kitsune-audio-ultra",
    name: "Kitsune Audio Ultra (1.5s)",
    sampleRate: 16000,
    durationSec: 1.5,
    weightsUrl: "/models/kitsune-audio-ultra.bin",
    approxMB: "9.4 MB",
  },
  "kitsune-audio-titan": {
    id: "kitsune-audio-titan",
    name: "Kitsune Audio Titan (3.0s · 25.2M)",
    sampleRate: 16000,
    durationSec: 3.0,
    weightsUrl: "/models/kitsune-audio-titan.bin",
    approxMB: "24.4 MB",
  },
  "kitsune-audio-colossus": {
    id: "kitsune-audio-colossus",
    name: "Kitsune Audio Colossus (6.0s · 49.9M)",
    sampleRate: 16000,
    durationSec: 6.0,
    weightsUrl: "/models/kitsune-audio-colossus.bin",
    approxMB: "48.2 MB",
  },
  "kitsune-audio-omega": {
    id: "kitsune-audio-omega",
    name: "Kitsune Audio Omega (6.0s · 50.2M · 6B)",
    sampleRate: 16000,
    durationSec: 6.0,
    weightsUrl: "/models/kitsune-audio-omega.bin",
    approxMB: "48.5 MB",
  },
};

export const KITSUNE_AUDIO_INFO = KITSUNE_AUDIO_MODELS["kitsune-audio"];

const modelCache = new Map();
const loadPromises = new Map();
let activeModelId = "kitsune-audio";

function resolveSpec(modelId) {
  return KITSUNE_AUDIO_MODELS[modelId] || KITSUNE_AUDIO_MODELS["kitsune-audio"];
}

const _TE = new TextEncoder();
function fnv1a(str) {
  let h = 2166136261 >>> 0;
  const bytes = _TE.encode(str);
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

export function encodePrompt(prompt, dim = 128) {
  const v = new Float32Array(dim);
  const clean = String(prompt || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if (!clean) return v;
  for (const w of clean.split(" ")) {
    if (!w) continue;
    const h = fnv1a("w:" + w);
    v[h % dim] += ((h >>> 8) & 1) === 0 ? 1.0 : -1.0;
    if (w.length >= 4) {
      for (let k = 0; k <= w.length - 3; k++) {
        const ht = fnv1a("c:" + w.slice(k, k + 3));
        v[ht % dim] += ((ht >>> 8) & 1) === 0 ? 0.35 : -0.35;
      }
    }
  }
  let ss = 0;
  for (let i = 0; i < dim; i++) ss += v[i] * v[i];
  const norm = Math.sqrt(ss);
  if (norm > 1e-6) {
    const inv = 1 / norm;
    for (let i = 0; i < dim; i++) v[i] *= inv;
  }
  return v;
}

function embedTime(t, out, tDim) {
  const half = tDim >> 1;
  const log1000 = Math.log(1000);
  const denom = half > 1 ? half - 1 : 1;
  for (let i = 0; i < half; i++) {
    const freq = Math.exp(-(i / denom) * log1000);
    const a = t * 6.283185307179586 * freq;
    out[i] = Math.sin(a);
    out[half + i] = Math.cos(a);
  }
}

function readQ8(view, bytes, offRef, rows, cols) {
  const scales = new Float32Array(rows);
  for (let r = 0; r < rows; r++) {
    scales[r] = view.getFloat32(offRef.off, true);
    offRef.off += 4;
  }
  const n = rows * cols;
  const q = new Int8Array(bytes.buffer, bytes.byteOffset + offRef.off, n);
  offRef.off += n;
  return { rows, cols, scales, q };
}

function readF32(view, offRef, n) {
  const arr = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    arr[i] = view.getFloat32(offRef.off, true);
    offRef.off += 4;
  }
  return arr;
}

function parseModelBinary(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);
  const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (magic !== "KAM0") throw new Error(`Invalid Kitsune Audio magic: ${magic}`);
  const version = view.getUint32(4, true);
  if (version !== 1) throw new Error(`Unsupported Kitsune Audio version: ${version}`);
  const nParams = view.getUint32(8, true);
  const xDim = view.getUint32(12, true);
  const sampleRate = view.getUint32(16, true);
  const condDim = view.getUint32(20, true);
  const tDim = view.getUint32(24, true);
  const hidden = view.getUint32(28, true);
  const nBlocks = view.getUint32(32, true);
  const inDim = xDim + condDim + tDim;

  const offRef = { off: 36 };
  const wIn = readQ8(view, bytes, offRef, hidden, inDim);
  const bIn = readF32(view, offRef, hidden);
  const blocks = [];
  for (let l = 0; l < nBlocks; l++) {
    const rms = readF32(view, offRef, hidden);
    const w1 = readQ8(view, bytes, offRef, hidden, hidden);
    const b1 = readF32(view, offRef, hidden);
    const w2 = readQ8(view, bytes, offRef, hidden, hidden);
    const b2 = readF32(view, offRef, hidden);
    blocks.push({ rms, w1, b1, w2, b2 });
  }
  const rmsOut = readF32(view, offRef, hidden);
  const wOut = readQ8(view, bytes, offRef, xDim, hidden);
  const bOut = readF32(view, offRef, xDim);

  return { nParams, xDim, sampleRate, condDim, tDim, hidden, nBlocks, inDim, sizeBytes: arrayBuffer.byteLength, wIn, bIn, blocks, rmsOut, wOut, bOut };
}

function matvecQ8Bias(out, mat, x, bias, add = false) {
  const { rows, cols, scales, q } = mat;
  for (let r = 0; r < rows; r++) {
    const ro = r * cols;
    let sum = 0;
    for (let c = 0; c < cols; c++) sum += q[ro + c] * x[c];
    const v = sum * scales[r] + bias[r];
    out[r] = add ? out[r] + v : v;
  }
}

function siluInPlace(x) {
  for (let i = 0; i < x.length; i++) x[i] = x[i] / (1 + Math.exp(-x[i]));
}

function rmsnorm(out, x, g) {
  const n = x.length;
  let ss = 0;
  for (let i = 0; i < n; i++) ss += x[i] * x[i];
  const inv = 1 / Math.sqrt(ss / n + EPS);
  for (let i = 0; i < n; i++) out[i] = x[i] * inv * g[i];
}

function forwardVelocity(m, x, cond, tEmb, buf) {
  const { xDim, condDim } = m;
  buf.xin.set(x, 0);
  if (cond) buf.xin.set(cond, xDim);
  else buf.xin.fill(0, xDim, xDim + condDim);
  buf.xin.set(tEmb, xDim + condDim);

  matvecQ8Bias(buf.h, m.wIn, buf.xin, m.bIn, false);
  siluInPlace(buf.h);
  for (const blk of m.blocks) {
    rmsnorm(buf.u, buf.h, blk.rms);
    matvecQ8Bias(buf.z, blk.w1, buf.u, blk.b1, false);
    siluInPlace(buf.z);
    matvecQ8Bias(buf.h, blk.w2, buf.z, blk.b2, true);
  }
  rmsnorm(buf.u, buf.h, m.rmsOut);
  const out = new Float32Array(xDim);
  matvecQ8Bias(out, m.wOut, buf.u, m.bOut, false);
  return out;
}

function makeRng(seed) {
  let s = (seed >>> 0) || 1337;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return () => Math.sqrt(-2 * Math.log(next() + 1e-7)) * Math.cos(6.283185307179586 * next());
}

export function isLoaded(modelId = activeModelId) {
  return modelCache.has(resolveSpec(modelId).id);
}

export function getInfo(modelId = activeModelId) {
  const spec = resolveSpec(modelId);
  const m = modelCache.get(spec.id);
  if (!m) return spec;
  return {
    ...spec,
    params: m.nParams,
    nSamples: m.xDim,
    sampleRate: m.sampleRate,
    durationSec: m.xDim / m.sampleRate,
    condDim: m.condDim,
    hidden: m.hidden,
    blocks: m.nBlocks,
    sizeBytes: m.sizeBytes,
  };
}

export function loadFromBuffer(arrayBuffer, modelId = "kitsune-audio") {
  const spec = resolveSpec(modelId);
  modelCache.set(spec.id, parseModelBinary(arrayBuffer));
  activeModelId = spec.id;
  return getInfo(spec.id);
}

export async function loadKitsuneAudio({ modelId = "kitsune-audio", weightsUrl } = {}) {
  const spec = resolveSpec(modelId);
  if (modelCache.has(spec.id)) {
    activeModelId = spec.id;
    return getInfo(spec.id);
  }
  if (!loadPromises.has(spec.id)) {
    const url = weightsUrl || spec.weightsUrl;
    const p = fetch(url).then(async (res) => {
      if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
      return loadFromBuffer(await res.arrayBuffer(), spec.id);
    }).catch((err) => {
      loadPromises.delete(spec.id);
      throw err;
    });
    loadPromises.set(spec.id, p);
  }
  return loadPromises.get(spec.id);
}

export async function generateAudio(
  prompt,
  { model = activeModelId, steps = 12, guidance = 2.0, noiseScale = 0.0, seed = Math.floor(Math.random() * 1e9) } = {}
) {
  const spec = resolveSpec(model);
  if (!modelCache.has(spec.id)) await loadKitsuneAudio({ modelId: spec.id });
  const m = modelCache.get(spec.id);
  activeModelId = spec.id;

  const { xDim, sampleRate, condDim, tDim, inDim, hidden } = m;
  const x = new Float32Array(xDim);
  if (noiseScale > 0) {
    const randn = makeRng(seed);
    for (let i = 0; i < xDim; i++) x[i] = randn() * noiseScale;
  }

  const cond = encodePrompt(prompt, condDim);
  const tEmb = new Float32Array(tDim);
  const buf = { xin: new Float32Array(inDim), h: new Float32Array(hidden), u: new Float32Array(hidden), z: new Float32Array(hidden) };
  const dt = 1 / steps;

  for (let s = 0; s < steps; s++) {
    embedTime(s * dt, tEmb, tDim);
    const vCond = forwardVelocity(m, x, cond, tEmb, buf);
    if (guidance > 1.0 && prompt && prompt.trim()) {
      const vUncond = forwardVelocity(m, x, null, tEmb, buf);
      for (let i = 0; i < xDim; i++) x[i] += (vUncond[i] + guidance * (vCond[i] - vUncond[i])) * dt;
    } else {
      for (let i = 0; i < xDim; i++) x[i] += vCond[i] * dt;
    }
  }

  // Remove DC offset and gently peak-normalize quiet waveforms (capped at 4x gain)
  let mean = 0;
  for (let i = 0; i < xDim; i++) mean += x[i];
  mean /= xDim;
  let peak = 0;
  for (let i = 0; i < xDim; i++) {
    x[i] -= mean;
    const a = Math.abs(x[i]);
    if (a > peak) peak = a;
  }
  const gain = peak > 1e-4 && peak < 0.72 ? Math.min(4.0, 0.72 / peak) : 1.0;
  for (let i = 0; i < xDim; i++) x[i] = Math.max(-1, Math.min(1, x[i] * gain));
  return { model: spec.id, prompt: String(prompt || ""), seed, steps, guidance, sampleRate, durationSec: xDim / sampleRate, samples: x };
}

export function encodeWav(result) {
  const { samples, sampleRate } = result;
  const dataBytes = samples.length * 2;
  const buf = new ArrayBuffer(44 + dataBytes);
  const v = new DataView(buf);
  const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i)); };
  writeStr(0, "RIFF");
  v.setUint32(4, 36 + dataBytes, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  writeStr(36, "data");
  v.setUint32(40, dataBytes, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Uint8Array(buf);
}

export function playAudio(result, volume = 0.7) {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  const ctx = new AC();
  const ab = ctx.createBuffer(1, result.samples.length, result.sampleRate);
  ab.getChannelData(0).set(result.samples);
  const src = ctx.createBufferSource();
  const gain = ctx.createGain();
  gain.gain.value = Math.max(0, Math.min(1, volume));
  src.buffer = ab;
  src.connect(gain).connect(ctx.destination);
  src.onended = () => ctx.close().catch(() => {});
  src.start();
  return src;
}
