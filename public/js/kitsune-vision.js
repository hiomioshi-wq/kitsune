// Kitsune Vision (kitsune-vision) — Local 32x32 RGB Image -> Icon Concept Classifier
// Runs 100% locally in plain JavaScript with zero dependencies.

const DEFAULT_WEIGHTS_URL = "/models/kitsune-vision.bin";
const DEFAULT_LABELS_URL = "/models/kitsune-vision-labels.json";
let model = null;
let labels = null;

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

export function loadFromBuffers(arrayBuffer, labelList) {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);
  const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (magic !== "KVM0") throw new Error(`Invalid Kitsune Vision magic: ${magic}`);
  const nParams = view.getUint32(8, true);
  const xDim = view.getUint32(12, true);
  const hidden = view.getUint32(16, true);
  const nClasses = view.getUint32(20, true);
  const ref = { off: 24 };
  const w1 = readQ8(view, bytes, ref, hidden, xDim);
  const b1 = readF32(view, ref, hidden);
  const w2 = readQ8(view, bytes, ref, nClasses, hidden);
  const b2 = readF32(view, ref, nClasses);
  model = { nParams, xDim, hidden, nClasses, w1, b1, w2, b2, sizeBytes: arrayBuffer.byteLength };
  labels = labelList || null;
  return { id: "kitsune-vision", params: nParams, classes: nClasses, sizeBytes: arrayBuffer.byteLength };
}

export async function loadKitsuneVision({ weightsUrl = DEFAULT_WEIGHTS_URL, labelsUrl = DEFAULT_LABELS_URL } = {}) {
  if (model && labels) return { id: "kitsune-vision", params: model.nParams, classes: model.nClasses, sizeBytes: model.sizeBytes };
  const [wb, lb] = await Promise.all([
    fetch(weightsUrl).then((r) => { if (!r.ok) throw new Error(`Failed to fetch ${weightsUrl}: ${r.status}`); return r.arrayBuffer(); }),
    fetch(labelsUrl).then((r) => { if (!r.ok) throw new Error(`Failed to fetch ${labelsUrl}: ${r.status}`); return r.json(); }),
  ]);
  return loadFromBuffers(wb, lb);
}

// Accepts Uint8Array/Uint8ClampedArray of length 32*32*3 (RGB) or 32*32*4 (RGBA)
export async function classifyImage(pixels, { topK = 5 } = {}) {
  if (!model) await loadKitsuneVision();
  const x = new Float32Array(model.xDim);
  const isRGBA = pixels.length === (model.xDim / 3) * 4;
  if (isRGBA) {
    for (let p = 0, i = 0; i < model.xDim; p += 4, i += 3) {
      x[i] = pixels[p] / 127.5 - 1;
      x[i + 1] = pixels[p + 1] / 127.5 - 1;
      x[i + 2] = pixels[p + 2] / 127.5 - 1;
    }
  } else {
    for (let i = 0; i < model.xDim; i++) x[i] = pixels[i] / 127.5 - 1;
  }
  const h = new Float32Array(model.hidden);
  matvec(h, model.w1, x, model.b1);
  for (let i = 0; i < h.length; i++) h[i] = h[i] / (1 + Math.exp(-h[i]));
  const logits = new Float32Array(model.nClasses);
  matvec(logits, model.w2, h, model.b2);

  let mx = -Infinity;
  for (let i = 0; i < logits.length; i++) if (logits[i] > mx) mx = logits[i];
  const probs = new Float32Array(logits.length);
  let sum = 0;
  for (let i = 0; i < logits.length; i++) { probs[i] = Math.exp(logits[i] - mx); sum += probs[i]; }
  const inv = sum > 0 ? 1 / sum : 0;
  for (let i = 0; i < probs.length; i++) probs[i] *= inv;

  return Array.from(probs, (prob, idx) => ({
    label: labels?.[idx] || `class-${idx}`,
    index: idx,
    confidence: prob,
  }))
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, topK);
}
