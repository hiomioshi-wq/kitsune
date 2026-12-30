// Kitsune Mega Suite — Zero-dependency JS runtime for 12 additional local AI models:
//   emotion, safety, language, difficulty, trope, npcmood, weather,
//   bpm, iconstyle, colorname, gradient, denoise

import { loadModelBuffer, loadSuiteModel, hashVec } from "./kitsune-suite.js";

const _TE = new TextEncoder();
function fnv1a(s) {
  let h = 2166136261 >>> 0;
  const b = _TE.encode(s);
  for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 16777619) >>> 0; }
  return h;
}

export function hashVecUnicode(text, dim = 128) {
  const v = new Float32Array(dim);
  const bs = _TE.encode(String(text || "").toLowerCase().trim());
  for (let k = 0; k < bs.length - 1; k++) {
    const h = fnv1a(`b:${bs[k]}:${bs[k + 1]}`);
    v[h % dim] += ((h >>> 8) & 1) === 0 ? 1 : -1;
  }
  for (let k = 0; k < Math.max(0, bs.length - 2); k++) {
    const h = fnv1a(`t:${bs[k]}:${bs[k + 1]}:${bs[k + 2]}`);
    v[h % dim] += ((h >>> 8) & 1) === 0 ? 0.6 : -0.6;
  }
  let ss = 0; for (let i = 0; i < dim; i++) ss += v[i] * v[i];
  const n = Math.sqrt(ss); if (n > 1e-6) { const inv = 1 / n; for (let i = 0; i < dim; i++) v[i] *= inv; }
  return v;
}

function runRaw(m, x) {
  const h = new Float32Array(m.hidden);
  for (let r = 0; r < m.hidden; r++) {
    let s = 0; const ro = r * m.w1.cols;
    for (let c = 0; c < m.w1.cols; c++) s += m.w1.q[ro + c] * x[c];
    const v = s * m.w1.scales[r] + m.b1[r];
    h[r] = v / (1 + Math.exp(-v));
  }
  const y = new Float32Array(m.outDim);
  for (let r = 0; r < m.outDim; r++) {
    let s = 0; const ro = r * m.w2.cols;
    for (let c = 0; c < m.w2.cols; c++) s += m.w2.q[ro + c] * h[c];
    y[r] = s * m.w2.scales[r] + m.b2[r];
  }
  return y;
}

function softmaxTop(logits, labels, topK = 3) {
  let mx = -Infinity; for (let i = 0; i < logits.length; i++) if (logits[i] > mx) mx = logits[i];
  const p = new Float32Array(logits.length); let sum = 0;
  for (let i = 0; i < logits.length; i++) { p[i] = Math.exp(logits[i] - mx); sum += p[i]; }
  const inv = sum > 0 ? 1 / sum : 0; for (let i = 0; i < p.length; i++) p[i] *= inv;
  return Array.from(p, (prob, i) => ({ label: labels?.[i] || `${i}`, confidence: prob }))
    .sort((a, b) => b.confidence - a.confidence).slice(0, topK);
}

const get = async (k) => loadSuiteModel(k);
export const loadMegaBuffer = loadModelBuffer;

export async function classifyEmotion(text, topK = 3) { const m = await get("emotion"); return softmaxTop(runRaw(m, hashVec(text, m.inDim)), m.labels, topK); }
export async function classifySafety(text, topK = 3) { const m = await get("safety"); return softmaxTop(runRaw(m, hashVec(text, m.inDim)), m.labels, topK); }
export async function detectLanguage(text, topK = 3) { const m = await get("language"); return softmaxTop(runRaw(m, hashVecUnicode(text, m.inDim)), m.labels, topK); }
export async function estimateDifficulty(text, topK = 3) { const m = await get("difficulty"); return softmaxTop(runRaw(m, hashVec(text, m.inDim)), m.labels, topK); }
export async function classifyTrope(text, topK = 3) { const m = await get("trope"); return softmaxTop(runRaw(m, hashVec(text, m.inDim)), m.labels, topK); }
export async function classifyNpcMood(text, topK = 3) { const m = await get("npcmood"); return softmaxTop(runRaw(m, hashVec(text, m.inDim)), m.labels, topK); }
export async function classifyWeather(text, topK = 3) { const m = await get("weather"); return softmaxTop(runRaw(m, hashVec(text, m.inDim)), m.labels, topK); }
export async function classifyBpm(features16, topK = 3) { const m = await get("bpm"); return softmaxTop(runRaw(m, Float32Array.from(features16)), m.labels, topK); }
export async function classifyIconStyle(features16, topK = 3) { const m = await get("iconstyle"); return softmaxTop(runRaw(m, Float32Array.from(features16)), m.labels, topK); }
export async function nameColor(r, g, b, topK = 3) {
  const m = await get("colorname");
  return softmaxTop(runRaw(m, Float32Array.from([r / 127.5 - 1, g / 127.5 - 1, b / 127.5 - 1])), m.labels, topK);
}
export async function generateGradient(prompt) {
  const m = await get("gradient");
  const y = runRaw(m, hashVec(prompt, m.inDim));
  const hx = (v) => Math.max(0, Math.min(255, Math.round((v + 1) * 127.5))).toString(16).padStart(2, "0");
  const from = `#${hx(y[0])}${hx(y[1])}${hx(y[2])}`;
  const to = `#${hx(y[3])}${hx(y[4])}${hx(y[5])}`;
  return { model: "kitsune-gradient", prompt, from, to, css: `linear-gradient(135deg, ${from}, ${to})` };
}
export async function denoiseImage16(rgb16Noisy) {
  const m = await get("denoise");
  const x = new Float32Array(m.inDim);
  for (let i = 0; i < m.inDim; i++) x[i] = rgb16Noisy[i] / 127.5 - 1;
  const y = runRaw(m, x);
  const out = new Uint8ClampedArray(m.outDim);
  for (let i = 0; i < m.outDim; i++) out[i] = Math.max(0, Math.min(255, Math.round((y[i] + 1) * 127.5)));
  return { model: "kitsune-denoise", width: 16, height: 16, rgb: out };
}
