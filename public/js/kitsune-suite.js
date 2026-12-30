// Kitsune Multi-Modal Suite — Unified zero-dependency local AI runtime for 8 additional modalities:
//   sentiment, intent, genre, ocr, recommend, audiotag, palette, upscale

const cache = new Map();

const _TE = new TextEncoder();
function fnv1a(s) {
  let h = 2166136261 >>> 0;
  const b = _TE.encode(s);
  for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 16777619) >>> 0; }
  return h;
}

export function hashVec(text, dim) {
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

export function loadModelBuffer(key, arrayBuffer, labels = null) {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);
  const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  const nParams = view.getUint32(8, true);
  const inDim = view.getUint32(12, true);
  const hidden = view.getUint32(16, true);
  const outDim = view.getUint32(20, true);
  const ref = { off: 24 };
  const w1 = readQ8(view, bytes, ref, hidden, inDim);
  const b1 = readF32(view, ref, hidden);
  const w2 = readQ8(view, bytes, ref, outDim, hidden);
  const b2 = readF32(view, ref, outDim);
  const m = { key, magic, nParams, inDim, hidden, outDim, w1, b1, w2, b2, labels, sizeBytes: arrayBuffer.byteLength };
  cache.set(key, m);
  return { key, magic, params: nParams, sizeBytes: m.sizeBytes };
}

const NO_LABEL_MODELS = new Set([
  "palette", "upscale", "gradient", "denoise", "ambientmix", "fontstyle",
  "scene-score", "agent-budget", "tts-prosody", "reading-plan",
  "palette-temp", "agent-weights",
]);

export async function loadSuiteModel(key) {
  if (cache.has(key)) return cache.get(key);
  const hasLabels = !NO_LABEL_MODELS.has(key);
  const [wb, lb] = await Promise.all([
    fetch(`/models/kitsune-${key}.bin`).then((r) => {
      if (!r.ok) throw new Error(`Failed to load /models/kitsune-${key}.bin (${r.status})`);
      return r.arrayBuffer();
    }),
    hasLabels
      ? fetch(`/models/kitsune-${key}-labels.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null)
      : Promise.resolve(null),
  ]);
  loadModelBuffer(key, wb, lb);
  return cache.get(key);
}

function forward(m, x) {
  const h = new Float32Array(m.hidden);
  matvec(h, m.w1, x, m.b1);
  for (let i = 0; i < h.length; i++) h[i] = h[i] / (1 + Math.exp(-h[i]));
  const y = new Float32Array(m.outDim);
  matvec(y, m.w2, h, m.b2);
  return y;
}

function topSoftmax(logits, labels, topK = 3) {
  let mx = -Infinity;
  for (let i = 0; i < logits.length; i++) if (logits[i] > mx) mx = logits[i];
  const probs = new Float32Array(logits.length);
  let sum = 0;
  for (let i = 0; i < logits.length; i++) { probs[i] = Math.exp(logits[i] - mx); sum += probs[i]; }
  const inv = sum > 0 ? 1 / sum : 0;
  for (let i = 0; i < probs.length; i++) probs[i] *= inv;
  return Array.from(probs, (p, i) => ({ label: labels?.[i] || `${i}`, confidence: p }))
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, topK);
}

export function extractAudioFeatures(samples) {
  const n = samples?.length || 0;
  if (n < 8) return new Float32Array(16);
  let sq = 0, pk = 0, zcr = 0, d1 = 0, d2 = 0, d4 = 0;
  for (let i = 0; i < n; i++) {
    const v = samples[i], a = Math.abs(v);
    sq += v * v; if (a > pk) pk = a;
    if (i >= 1) { if ((v >= 0) !== (samples[i - 1] >= 0)) zcr++; const e = v - samples[i - 1]; d1 += e * e; }
    if (i >= 2) { const e = v - 2 * samples[i - 1] + samples[i - 2]; d2 += e * e; }
    if (i >= 4) { const e = v - samples[i - 4]; d4 += e * e; }
  }
  const rms = Math.sqrt(sq / n);
  const bkt = Math.floor(n / 8);
  const env = [];
  let envSum = 0;
  for (let k = 0; k < 8; k++) {
    let es = 0;
    for (let i = k * bkt; i < (k + 1) * bkt; i++) es += samples[i] * samples[i];
    const er = Math.sqrt(es / bkt); env.push(er * 3); envSum += er;
  }
  const crest = pk / (rms + 1e-5);
  return Float32Array.from([rms * 3, pk, (zcr / n) * 4, Math.sqrt(d1 / n) * 3, Math.sqrt(d2 / n) * 2, Math.sqrt(d4 / n) * 2, crest / 5, (envSum / 8) * 3, ...env]);
}

export async function classifySentiment(text, topK = 3) {
  const m = cache.get("sentiment") || (await loadSuiteModel("sentiment"));
  return topSoftmax(forward(m, hashVec(text, m.inDim)), m.labels, topK);
}
export async function classifyIntent(text, topK = 3) {
  const m = cache.get("intent") || (await loadSuiteModel("intent"));
  return topSoftmax(forward(m, hashVec(text, m.inDim)), m.labels, topK);
}
export async function classifyGenre(text, topK = 3) {
  const m = cache.get("genre") || (await loadSuiteModel("genre"));
  return topSoftmax(forward(m, hashVec(text, m.inDim)), m.labels, topK);
}
export async function recommendBooks(moodText, topK = 3) {
  const m = cache.get("recommend") || (await loadSuiteModel("recommend"));
  return topSoftmax(forward(m, hashVec(moodText, m.inDim)), m.labels, topK);
}
export async function recognizeGlyph(bitmap16x16, topK = 3) {
  const m = cache.get("ocr") || (await loadSuiteModel("ocr"));
  const x = Float32Array.from(bitmap16x16);
  return topSoftmax(forward(m, x), m.labels, topK);
}
export async function tagAudio(samples, topK = 3) {
  const m = cache.get("audiotag") || (await loadSuiteModel("audiotag"));
  return topSoftmax(forward(m, extractAudioFeatures(samples)), m.labels, topK);
}
export async function generatePalette(prompt) {
  const m = cache.get("palette") || (await loadSuiteModel("palette"));
  const y = forward(m, hashVec(prompt, m.inDim));
  const hex = (v) => Math.max(0, Math.min(255, Math.round((v + 1) * 127.5))).toString(16).padStart(2, "0");
  const colors = [];
  for (let i = 0; i < 5; i++) colors.push(`#${hex(y[i * 3])}${hex(y[i * 3 + 1])}${hex(y[i * 3 + 2])}`);
  return { model: "kitsune-palette", prompt, colors };
}
export async function upscaleImage16to32(rgb16) {
  const m = cache.get("upscale") || (await loadSuiteModel("upscale"));
  const x = new Float32Array(m.inDim);
  for (let i = 0; i < m.inDim; i++) x[i] = rgb16[i] / 127.5 - 1;
  const y = forward(m, x);
  const out = new Uint8ClampedArray(m.outDim);
  for (let i = 0; i < m.outDim; i++) out[i] = Math.max(0, Math.min(255, Math.round((y[i] + 1) * 127.5)));
  return { model: "kitsune-upscale", width: 32, height: 32, rgb: out };
}
