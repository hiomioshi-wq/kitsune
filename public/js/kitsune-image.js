// Kitsune Image (kitsune_image) — Local Conditional Flow-Matching Image Generator
// Runs 100% in plain JavaScript with zero dependencies, zero WebGPU required, and int8 quantized weights.
//
// Binary format: KIM0 (header + per-row int8 quantized weights + float32 norms/biases)
// Default weights: /models/kitsune-image.bin

const DEFAULT_WEIGHTS_URL = "/models/kitsune-image.bin";
const PRO_WEIGHTS_URL = "/models/kitsune-image-pro.bin";
const MAX_WEIGHTS_URL = "/models/kitsune-image-max.bin";
const ULTRA_WEIGHTS_URL = "/models/kitsune-image-ultra.bin";
const ANIMATE_WEIGHTS_URL = "/models/kitsune-animate.bin";
const ANIMATE_HD_WEIGHTS_URL = "/models/kitsune-animate-hd.bin";
const STORYBOARD_WEIGHTS_URL = "/models/kitsune-storyboard.bin";
const CINEMATIC_WEIGHTS_URL = "/models/kitsune-cinematic.bin";
const TILESET_WEIGHTS_URL = "/models/kitsune-tileset.bin";
const TITAN_WEIGHTS_URL = "/models/kitsune-image-titan.bin";
const COLOSSUS_WEIGHTS_URL = "/models/kitsune-image-colossus.bin";
const OMEGA_WEIGHTS_URL = "/models/kitsune-image-omega.bin";
const EPS = 1e-5;

export const KITSUNE_IMAGE_MODELS = {
  "kitsune-image": {
    id: "kitsune-image",
    name: "Kitsune Image",
    imgSize: 32,
    weightsUrl: DEFAULT_WEIGHTS_URL,
    approxMB: "2.0 MB",
  },
  "kitsune-image-pro": {
    id: "kitsune-image-pro",
    name: "Kitsune Image Pro",
    imgSize: 64,
    weightsUrl: PRO_WEIGHTS_URL,
    approxMB: "10.3 MB",
  },
  "kitsune-image-max": {
    id: "kitsune-image-max",
    name: "Kitsune Image Max",
    imgSize: 96,
    weightsUrl: MAX_WEIGHTS_URL,
    approxMB: "21.7 MB",
  },
  "kitsune-image-ultra": {
    id: "kitsune-image-ultra",
    name: "Kitsune Image Ultra",
    imgSize: 128,
    weightsUrl: ULTRA_WEIGHTS_URL,
    approxMB: "18.7 MB",
  },
  "kitsune-image-titan": {
    id: "kitsune-image-titan",
    name: "Kitsune Image Titan (192px · 57.4M)",
    imgSize: 192,
    weightsUrl: TITAN_WEIGHTS_URL,
    approxMB: "55.5 MB",
  },
  "kitsune-image-colossus": {
    id: "kitsune-image-colossus",
    name: "Kitsune Image Colossus (256px · 101.5M)",
    imgSize: 256,
    weightsUrl: COLOSSUS_WEIGHTS_URL,
    approxMB: "98.1 MB",
  },
  "kitsune-image-omega": {
    id: "kitsune-image-omega",
    name: "Kitsune Image Omega (256px · 101.8M · 6B)",
    imgSize: 256,
    weightsUrl: OMEGA_WEIGHTS_URL,
    approxMB: "98.4 MB",
  },
  "kitsune-animate": {
    id: "kitsune-animate",
    name: "Kitsune Animate (4-Frame 32px)",
    imgSize: 64,
    frames: 4,
    frameSize: 32,
    weightsUrl: ANIMATE_WEIGHTS_URL,
    approxMB: "10.0 MB",
  },
  "kitsune-animate-hd": {
    id: "kitsune-animate-hd",
    name: "Kitsune Animate HD (4-Frame 64px)",
    imgSize: 128,
    frames: 4,
    frameSize: 64,
    weightsUrl: ANIMATE_HD_WEIGHTS_URL,
    approxMB: "18.7 MB",
  },
  "kitsune-storyboard": {
    id: "kitsune-storyboard",
    name: "Kitsune Storyboard (4-Panel 64px)",
    imgSize: 128,
    frames: 4,
    frameSize: 64,
    weightsUrl: STORYBOARD_WEIGHTS_URL,
    approxMB: "18.7 MB",
  },
  "kitsune-cinematic": {
    id: "kitsune-cinematic",
    name: "Kitsune Cinematic (4-Beat Film Reel)",
    imgSize: 128,
    frames: 4,
    frameSize: 64,
    weightsUrl: CINEMATIC_WEIGHTS_URL,
    approxMB: "18.7 MB",
  },
  "kitsune-tileset": {
    id: "kitsune-tileset",
    name: "Kitsune Tileset (RPG Biome Atlas)",
    imgSize: 128,
    frames: 4,
    frameSize: 64,
    weightsUrl: TILESET_WEIGHTS_URL,
    approxMB: "18.7 MB",
  },
};

export const KITSUNE_IMAGE_INFO = KITSUNE_IMAGE_MODELS["kitsune-image"];

const modelCache = new Map();
const loadPromises = new Map();
let activeModelId = "kitsune-image";

function resolveImageSpec(modelId) {
  return KITSUNE_IMAGE_MODELS[modelId] || KITSUNE_IMAGE_MODELS["kitsune-image"];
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
  const clean = String(prompt || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  if (!clean) return v;
  const words = clean.split(" ");
  for (const w of words) {
    if (!w) continue;
    const h = fnv1a("w:" + w);
    v[h % dim] += ((h >>> 8) & 1) === 0 ? 1.0 : -1.0;
    if (w.length >= 4) {
      for (let k = 0; k <= w.length - 3; k++) {
        const tg = w.slice(k, k + 3);
        const ht = fnv1a("c:" + tg);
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
  if (magic !== "KIM0") throw new Error(`Invalid Kitsune Image magic: ${magic}`);
  const version = view.getUint32(4, true);
  if (version !== 1) throw new Error(`Unsupported Kitsune Image version: ${version}`);
  const nParams = view.getUint32(8, true);
  const imgSize = view.getUint32(12, true);
  const condDim = view.getUint32(16, true);
  const tDim = view.getUint32(20, true);
  const hidden = view.getUint32(24, true);
  const nBlocks = view.getUint32(28, true);
  const xDim = imgSize * imgSize * 3;
  const inDim = xDim + condDim + tDim;

  const offRef = { off: 32 };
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

  return {
    nParams,
    imgSize,
    condDim,
    tDim,
    hidden,
    nBlocks,
    xDim,
    inDim,
    sizeBytes: arrayBuffer.byteLength,
    wIn,
    bIn,
    blocks,
    rmsOut,
    wOut,
    bOut,
  };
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
  for (let i = 0; i < x.length; i++) {
    const v = x[i];
    x[i] = v / (1 + Math.exp(-v));
  }
}

function rmsnorm(out, x, g) {
  const n = x.length;
  let ss = 0;
  for (let i = 0; i < n; i++) ss += x[i] * x[i];
  const inv = 1 / Math.sqrt(ss / n + EPS);
  for (let i = 0; i < n; i++) out[i] = x[i] * inv * g[i];
}

function forwardVelocity(m, x, cond, tEmb, buf, out) {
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
  return () => {
    const u1 = next() + 1e-7;
    const u2 = next();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(6.283185307179586 * u2);
  };
}

export function isLoaded(modelId = activeModelId) {
  return modelCache.has(resolveImageSpec(modelId).id);
}

export function getInfo(modelId = activeModelId) {
  const spec = resolveImageSpec(modelId);
  const m = modelCache.get(spec.id);
  if (!m) return spec;
  return {
    ...spec,
    params: m.nParams,
    imgSize: m.imgSize,
    condDim: m.condDim,
    hidden: m.hidden,
    blocks: m.nBlocks,
    sizeBytes: m.sizeBytes,
  };
}

export function loadFromBuffer(arrayBuffer, modelId = "kitsune-image") {
  const spec = resolveImageSpec(modelId);
  modelCache.set(spec.id, parseModelBinary(arrayBuffer));
  activeModelId = spec.id;
  return getInfo(spec.id);
}

export async function loadKitsuneImage({ modelId = "kitsune-image", weightsUrl } = {}) {
  const spec = resolveImageSpec(modelId);
  if (modelCache.has(spec.id)) {
    activeModelId = spec.id;
    return getInfo(spec.id);
  }
  if (!loadPromises.has(spec.id)) {
    const url = weightsUrl || spec.weightsUrl;
    const p = fetch(url).then(async (res) => {
      if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
      const buf = await res.arrayBuffer();
      return loadFromBuffer(buf, spec.id);
    }).catch((err) => {
      loadPromises.delete(spec.id);
      throw err;
    });
    loadPromises.set(spec.id, p);
  }
  return loadPromises.get(spec.id);
}

export async function generateImage(
  prompt,
  { model = activeModelId, steps = 12, guidance = 2.0, noiseScale = 0.0, seed = Math.floor(Math.random() * 1e9) } = {}
) {
  const spec = resolveImageSpec(model);
  if (!modelCache.has(spec.id)) await loadKitsuneImage({ modelId: spec.id });
  const m = modelCache.get(spec.id);
  activeModelId = spec.id;
  const { imgSize, xDim, condDim, tDim, inDim, hidden } = m;
  const x = new Float32Array(xDim);
  if (noiseScale > 0) {
    const randn = makeRng(seed);
    for (let i = 0; i < xDim; i++) x[i] = randn() * noiseScale;
  }

  const cond = encodePrompt(prompt, condDim);
  const tEmb = new Float32Array(tDim);
  const buf = {
    xin: new Float32Array(inDim),
    h: new Float32Array(hidden),
    u: new Float32Array(hidden),
    z: new Float32Array(hidden),
    vCond: new Float32Array(xDim),
    vUncond: new Float32Array(xDim),
  };

  const dt = 1 / steps;
  for (let s = 0; s < steps; s++) {
    const t = s * dt;
    embedTime(t, tEmb, tDim);
    const vCond = forwardVelocity(m, x, cond, tEmb, buf, buf.vCond);
    if (guidance > 1.0 && prompt && prompt.trim()) {
      const vUncond = forwardVelocity(m, x, null, tEmb, buf, buf.vUncond);
      for (let i = 0; i < xDim; i++) {
        const v = vUncond[i] + guidance * (vCond[i] - vUncond[i]);
        x[i] += v * dt;
      }
    } else {
      for (let i = 0; i < xDim; i++) x[i] += vCond[i] * dt;
    }
  }

  const rgba = new Uint8ClampedArray(imgSize * imgSize * 4);
  for (let p = 0; p < imgSize * imgSize; p++) {
    const r = Math.max(0, Math.min(255, Math.round((x[p * 3] + 1) * 127.5)));
    const g = Math.max(0, Math.min(255, Math.round((x[p * 3 + 1] + 1) * 127.5)));
    const b = Math.max(0, Math.min(255, Math.round((x[p * 3 + 2] + 1) * 127.5)));
    rgba[p * 4] = r;
    rgba[p * 4 + 1] = g;
    rgba[p * 4 + 2] = b;
    rgba[p * 4 + 3] = 255;
  }

  return {
    model: spec.id,
    prompt: String(prompt || ""),
    seed,
    steps,
    guidance,
    width: imgSize,
    height: imgSize,
    pixels: rgba,
  };
}

export function drawToCanvas(canvas, result, scale = 4) {
  const { width, height, pixels } = result;
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  const tmp = document.createElement("canvas");
  tmp.width = width;
  tmp.height = height;
  const tctx = tmp.getContext("2d");
  tctx.putImageData(new ImageData(pixels, width, height), 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tmp, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export function splitSpriteSheetFrames(result, frameSize = 32) {
  const { width, height, pixels } = result;
  const cols = Math.floor(width / frameSize);
  const rows = Math.floor(height / frameSize);
  const frames = [];
  for (let ry = 0; ry < rows; ry++) {
    for (let cx = 0; cx < cols; cx++) {
      const rgba = new Uint8ClampedArray(frameSize * frameSize * 4);
      for (let y = 0; y < frameSize; y++) {
        const srcOff = ((ry * frameSize + y) * width + cx * frameSize) * 4;
        const dstOff = y * frameSize * 4;
        rgba.set(pixels.subarray(srcOff, srcOff + frameSize * 4), dstOff);
      }
      frames.push({ width: frameSize, height: frameSize, pixels: rgba });
    }
  }
  return frames;
}
