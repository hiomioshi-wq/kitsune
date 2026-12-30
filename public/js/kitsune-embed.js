// Kitsune Embed (kitsune-embed) — Local Contrastive Text -> 64-dim Semantic Embedding
// Runs 100% locally in plain JavaScript with zero dependencies.

const DEFAULT_WEIGHTS_URL = "/models/kitsune-embed.bin";
let model = null;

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

export function loadFromBuffer(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);
  const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (magic !== "KEM0") throw new Error(`Invalid Kitsune Embed magic: ${magic}`);
  const nParams = view.getUint32(8, true);
  const inDim = view.getUint32(12, true);
  const hidden = view.getUint32(16, true);
  const outDim = view.getUint32(20, true);
  const ref = { off: 24 };
  const w1 = readQ8(view, bytes, ref, hidden, inDim);
  const b1 = readF32(view, ref, hidden);
  const w2 = readQ8(view, bytes, ref, outDim, hidden);
  const b2 = readF32(view, ref, outDim);
  model = { nParams, inDim, hidden, outDim, w1, b1, w2, b2, sizeBytes: arrayBuffer.byteLength };
  return { id: "kitsune-embed", params: nParams, dim: outDim, sizeBytes: arrayBuffer.byteLength };
}

export async function loadKitsuneEmbed({ weightsUrl = DEFAULT_WEIGHTS_URL } = {}) {
  if (model) return { id: "kitsune-embed", params: model.nParams, dim: model.outDim, sizeBytes: model.sizeBytes };
  const r = await fetch(weightsUrl);
  if (!r.ok) throw new Error(`Failed to fetch ${weightsUrl}: ${r.status}`);
  return loadFromBuffer(await r.arrayBuffer());
}

export function embedText(text) {
  if (!model) throw new Error("Call loadKitsuneEmbed() or loadFromBuffer() first");
  const x = hashVec(text, model.inDim);
  const h = new Float32Array(model.hidden);
  matvec(h, model.w1, x, model.b1);
  for (let i = 0; i < h.length; i++) h[i] = h[i] / (1 + Math.exp(-h[i]));
  const e = new Float32Array(model.outDim);
  matvec(e, model.w2, h, model.b2);
  let ss = 0; for (let i = 0; i < e.length; i++) ss += e[i] * e[i];
  const n = Math.sqrt(ss); if (n > 1e-6) { const inv = 1 / n; for (let i = 0; i < e.length; i++) e[i] *= inv; }
  return e;
}

export function cosineSimilarity(a, b) {
  let dot = 0;
  const len = Math.min(a?.length || 0, b?.length || 0);
  for (let i = 0; i < len; i++) dot += a[i] * b[i];
  return dot;
}

export function rankBySimilarity(query, items) {
  const qv = embedText(query);
  return items
    .map((text) => ({ text, score: cosineSimilarity(qv, embedText(text)) }))
    .sort((a, b) => b.score - a.score);
}
