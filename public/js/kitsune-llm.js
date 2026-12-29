// Kitsune Tiny LLMs (1M / 3M / 5M / 7M / 10M / 25M / 50M) — Real causal decoder-only
// Transformer LLMs running 100% locally in plain JavaScript with zero dependencies,
// zero WebGPU required, and int8 quantized weights.
//
// Architecture: RMSNorm · RoPE · Causal Multi-Head Attention · SwiGLU FFN · Tied LM head
// Tokenizer:    512-vocab byte-level BPE (256 raw bytes + 6 special tokens + 250 merges)

const DEFAULT_TOKENIZER_URL = "/models/kitsune-1m-tokenizer.json";
const EPS = 1e-5;
const ROPE_BASE = 10000;

export const KITSUNE_MODELS = {
  "kitsune-1k": {
    id: "kitsune-1k",
    name: "Kitsune 1K",
    params: 1070,
    approxMB: "0.003 MB",
    weightsUrl: "/models/kitsune-1k.bin",
    tokenizerUrl: DEFAULT_TOKENIZER_URL,
  },
  "kitsune-10k": {
    id: "kitsune-10k",
    name: "Kitsune 10K",
    params: 10032,
    approxMB: "0.01 MB",
    weightsUrl: "/models/kitsune-10k.bin",
    tokenizerUrl: DEFAULT_TOKENIZER_URL,
  },
  "kitsune-50k": {
    id: "kitsune-50k",
    name: "Kitsune 50K",
    params: 50080,
    approxMB: "0.05 MB",
    weightsUrl: "/models/kitsune-50k.bin",
    tokenizerUrl: DEFAULT_TOKENIZER_URL,
  },
  "kitsune-100k": {
    id: "kitsune-100k",
    name: "Kitsune 100K",
    params: 100944,
    approxMB: "0.1 MB",
    weightsUrl: "/models/kitsune-100k.bin",
    tokenizerUrl: DEFAULT_TOKENIZER_URL,
  },
  "kitsune-500k": {
    id: "kitsune-500k",
    name: "Kitsune 500K",
    params: 501600,
    approxMB: "0.5 MB",
    weightsUrl: "/models/kitsune-500k.bin",
    tokenizerUrl: DEFAULT_TOKENIZER_URL,
  },
  "kitsune-1m": {
    id: "kitsune-1m",
    name: "Kitsune 1M",
    params: 1009024,
    approxMB: "1.0 MB",
    weightsUrl: "/models/kitsune-1m.bin",
    tokenizerUrl: DEFAULT_TOKENIZER_URL,
  },
  "kitsune-2m": {
    id: "kitsune-2m",
    name: "Kitsune 2M",
    params: 2145120,
    approxMB: "2.1 MB",
    weightsUrl: "/models/kitsune-2m.bin",
    tokenizerUrl: DEFAULT_TOKENIZER_URL,
  },
  "kitsune-3m": {
    id: "kitsune-3m",
    name: "Kitsune 3M",
    params: 3068736,
    approxMB: "3.0 MB",
    weightsUrl: "/models/kitsune-3m.bin",
    tokenizerUrl: DEFAULT_TOKENIZER_URL,
  },
  "kitsune-5m": {
    id: "kitsune-5m",
    name: "Kitsune 5M",
    params: 5025024,
    approxMB: "4.9 MB",
    weightsUrl: "/models/kitsune-5m.bin",
    tokenizerUrl: DEFAULT_TOKENIZER_URL,
  },
  "kitsune-7m": {
    id: "kitsune-7m",
    name: "Kitsune 7M",
    params: 6918912,
    approxMB: "6.7 MB",
    weightsUrl: "/models/kitsune-7m.bin",
    tokenizerUrl: DEFAULT_TOKENIZER_URL,
  },
  "kitsune-10m": {
    id: "kitsune-10m",
    name: "Kitsune 10M",
    params: 10081600,
    approxMB: "9.8 MB",
    weightsUrl: "/models/kitsune-10m.bin",
    tokenizerUrl: DEFAULT_TOKENIZER_URL,
  },
  "kitsune-25m": {
    id: "kitsune-25m",
    name: "Kitsune 25M",
    params: 25040064,
    approxMB: "24.1 MB",
    weightsUrl: "/models/kitsune-25m.bin",
    tokenizerUrl: DEFAULT_TOKENIZER_URL,
  },
  "kitsune-50m": {
    id: "kitsune-50m",
    name: "Kitsune 50M",
    params: 50075712,
    approxMB: "48.1 MB",
    weightsUrl: "/models/kitsune-50m.bin",
    tokenizerUrl: DEFAULT_TOKENIZER_URL,
  },
  "kitsune-100m": {
    id: "kitsune-100m",
    name: "Kitsune 100M",
    params: 99505920,
    approxMB: "95.4 MB",
    weightsUrl: "/models/kitsune-100m.bin",
    tokenizerUrl: DEFAULT_TOKENIZER_URL,
  },
};

export const KITSUNE_LLM_INFO = KITSUNE_MODELS["kitsune-1m"];

const modelCache = new Map();
const loadingPromises = new Map();
let sharedTokenizer = null;
let sharedTokenizerPromise = null;
let activeModelId = "kitsune-1m";

function resolveModelSpec(modelId) {
  return KITSUNE_MODELS[modelId] || KITSUNE_MODELS["kitsune-1m"];
}

export function isLoaded(modelId = activeModelId) {
  return modelCache.has(resolveModelSpec(modelId).id);
}

export function getInfo(modelId = activeModelId) {
  const spec = resolveModelSpec(modelId);
  const st = modelCache.get(spec.id);
  if (!st) return spec;
  return {
    ...spec,
    params: st.paramCount,
    vocabSize: st.cfg.vocab,
    dim: st.cfg.dim,
    layers: st.cfg.layers,
    heads: st.cfg.heads,
    ffDim: st.cfg.ffDim,
    maxSeq: st.cfg.maxSeq,
    sizeBytes: st.sizeBytes,
  };
}

// ---------- Binary Weight Loader (K1M0 int8 per-row quantized) ----------
function parseModelBinary(arrayBuffer) {
  const view = new DataView(arrayBuffer);
  const magic = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
  if (magic !== "K1M0") throw new Error(`Invalid Kitsune 1M weights header: ${magic}`);
  const version = view.getUint32(4, true);
  if (version !== 1) throw new Error(`Unsupported Kitsune 1M weights version: ${version}`);
  const paramCount = view.getUint32(8, true);
  // uint32 n_tensors at offset 12
  const vocab = view.getUint32(16, true);
  const dim = view.getUint32(20, true);
  const layers = view.getUint32(24, true);
  const heads = view.getUint32(28, true);
  const ffDim = view.getUint32(32, true);
  const maxSeq = view.getUint32(36, true);
  let off = 40;

  const bytes = new Uint8Array(arrayBuffer);
  const readF32 = (len) => {
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      out[i] = view.getFloat32(off + i * 4, true);
    }
    off += len * 4;
    return out;
  };
  const readQ8Matrix = (rows, cols) => {
    const scales = new Float32Array(rows);
    for (let r = 0; r < rows; r++) {
      scales[r] = view.getFloat32(off + r * 4, true);
    }
    off += rows * 4;
    const out = new Float32Array(rows * cols);
    for (let r = 0; r < rows; r++) {
      const sc = scales[r];
      const base = r * cols;
      for (let c = 0; c < cols; c++) {
        // Interpret byte as signed int8 (-128..127)
        const v = bytes[off + base + c];
        out[base + c] = (v > 127 ? v - 256 : v) * sc;
      }
    }
    off += rows * cols;
    return out;
  };

  const tokEmb = readQ8Matrix(vocab, dim);
  const layerWeights = [];
  for (let l = 0; l < layers; l++) {
    layerWeights.push({
      rms1: readF32(dim),
      wq: readQ8Matrix(dim, dim),
      wk: readQ8Matrix(dim, dim),
      wv: readQ8Matrix(dim, dim),
      wo: readQ8Matrix(dim, dim),
      rms2: readF32(dim),
      w1: readQ8Matrix(ffDim, dim),
      w3: readQ8Matrix(ffDim, dim),
      w2: readQ8Matrix(dim, ffDim),
    });
  }
  const rmsFinal = readF32(dim);

  // Precompute RoPE tables
  const headDim = dim / heads;
  const half = headDim / 2;
  const ropeCos = new Float32Array(maxSeq * half);
  const ropeSin = new Float32Array(maxSeq * half);
  for (let pos = 0; pos < maxSeq; pos++) {
    for (let i = 0; i < half; i++) {
      const freq = 1 / Math.pow(ROPE_BASE, (2 * i) / headDim);
      const ang = pos * freq;
      ropeCos[pos * half + i] = Math.cos(ang);
      ropeSin[pos * half + i] = Math.sin(ang);
    }
  }

  return {
    paramCount,
    sizeBytes: arrayBuffer.byteLength,
    cfg: { vocab, dim, layers, heads, headDim, ffDim, maxSeq },
    tokEmb,
    layerWeights,
    rmsFinal,
    ropeCos,
    ropeSin,
  };
}

// ---------- Byte-Level BPE Tokenizer ----------
const _TE = new TextEncoder();
function buildTokenizer(tokMeta) {
  const { special, mergeStart, merges } = tokMeta;
  const encoder = _TE;
  const decoder = new TextDecoder("utf-8", { fatal: false });

  // Precompute byte expansion table for fast decoding
  const tokenBytes = new Array(tokMeta.vocabSize);
  for (let i = 0; i < 256; i++) tokenBytes[i] = [i];
  for (let i = 256; i < mergeStart; i++) tokenBytes[i] = [];
  for (let i = 0; i < merges.length; i++) {
    const [a, b] = merges[i];
    tokenBytes[mergeStart + i] = tokenBytes[a].concat(tokenBytes[b]);
  }

  // Merge rank map for fast encoding
  const mergeRank = new Map();
  for (let i = 0; i < merges.length; i++) {
    const [a, b] = merges[i];
    mergeRank.set((a << 10) | b, [i, mergeStart + i]);
  }

  function applyMerges(ids) {
    if (ids.length < 2) return ids;
    let arr = ids;
    // Greedy lowest-rank merge loop (exact match to training order)
    while (arr.length >= 2) {
      let bestRank = Infinity;
      let bestPos = -1;
      let bestNewId = -1;
      for (let i = 0; i < arr.length - 1; i++) {
        const a = arr[i];
        const b = arr[i + 1];
        if ((a >= 256 && a < mergeStart) || (b >= 256 && b < mergeStart)) continue;
        const hit = mergeRank.get((a << 10) | b);
        if (hit && hit[0] < bestRank) {
          bestRank = hit[0];
          bestPos = i;
          bestNewId = hit[1];
        }
      }
      if (bestPos < 0) break;
      const ba = arr[bestPos];
      const bb = arr[bestPos + 1];
      const next = [];
      for (let i = 0; i < arr.length; i++) {
        if (i < arr.length - 1 && arr[i] === ba && arr[i + 1] === bb) {
          next.push(bestNewId);
          i++;
        } else {
          next.push(arr[i]);
        }
      }
      arr = next;
    }
    return arr;
  }

  function encodeSegment(str) {
    const raw = encoder.encode(str);
    const ids = new Array(raw.length);
    for (let i = 0; i < raw.length; i++) ids[i] = raw[i];
    return applyMerges(ids);
  }

  function encode(text) {
    const out = [];
    const re = /(<U>|<A>|<E>)/g;
    let last = 0;
    let m;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) out.push(...encodeSegment(text.slice(last, m.index)));
      if (m[1] === "<U>") out.push(special.user);
      else if (m[1] === "<A>") out.push(special.assistant);
      else if (m[1] === "<E>") out.push(special.eos);
      last = re.lastIndex;
    }
    if (last < text.length) out.push(...encodeSegment(text.slice(last)));
    return out;
  }

  function decodeBytes(ids) {
    const flat = [];
    for (let i = 0; i < ids.length; i++) {
      const tb = tokenBytes[ids[i]];
      if (tb) for (let j = 0; j < tb.length; j++) flat.push(tb[j]);
    }
    return new Uint8Array(flat);
  }

  function decode(ids) {
    return decoder.decode(decodeBytes(ids));
  }

  return { special, encode, decode, decodeBytes, tokenBytes };
}

async function getTokenizer(tokenizerUrl = DEFAULT_TOKENIZER_URL, onStatus) {
  if (sharedTokenizer) return sharedTokenizer;
  if (sharedTokenizerPromise) return sharedTokenizerPromise;
  sharedTokenizerPromise = (async () => {
    onStatus?.("Loading Kitsune tokenizer…");
    const tokRes = await fetch(tokenizerUrl, { cache: "force-cache" });
    if (!tokRes.ok) throw new Error(`Failed to load Kitsune tokenizer (${tokRes.status})`);
    const tokMeta = await tokRes.json();
    sharedTokenizer = buildTokenizer(tokMeta);
    return sharedTokenizer;
  })().catch((err) => {
    sharedTokenizerPromise = null;
    throw err;
  });
  return sharedTokenizerPromise;
}

export async function loadKitsuneLLM({ modelId = "kitsune-1m", onStatus, weightsUrl, tokenizerUrl } = {}) {
  const spec = resolveModelSpec(modelId);
  const wUrl = weightsUrl || spec.weightsUrl;
  const tUrl = tokenizerUrl || spec.tokenizerUrl;
  activeModelId = spec.id;

  if (modelCache.has(spec.id)) return modelCache.get(spec.id);
  if (loadingPromises.has(spec.id)) return loadingPromises.get(spec.id);

  const p = (async () => {
    const tokenizer = await getTokenizer(tUrl, onStatus);
    onStatus?.(`Loading ${spec.name} weights (${spec.approxMB})…`);
    const wRes = await fetch(wUrl, { cache: "force-cache" });
    if (!wRes.ok) throw new Error(`Failed to load ${spec.name} weights (${wRes.status})`);
    const buf = await wRes.arrayBuffer();
    const model = parseModelBinary(buf);
    const loaded = { ...model, tokenizer, id: spec.id };
    modelCache.set(spec.id, loaded);
    onStatus?.("");
    return loaded;
  })().catch((err) => {
    loadingPromises.delete(spec.id);
    throw err;
  });

  loadingPromises.set(spec.id, p);
  return p;
}

// ---------- Direct initialization (used by Node test script) ----------
export function loadFromBuffers(weightsArrayBuffer, tokMeta, modelId = "kitsune-1m") {
  const spec = resolveModelSpec(modelId);
  const model = parseModelBinary(weightsArrayBuffer);
  const tokenizer = buildTokenizer(tokMeta);
  const loaded = { ...model, tokenizer, id: spec.id };
  sharedTokenizer = tokenizer;
  modelCache.set(spec.id, loaded);
  activeModelId = spec.id;
  return loaded;
}

// ---------- Forward Step with KV-Cache ----------
function rmsnorm(out, x, w, dim) {
  let ss = 0;
  for (let i = 0; i < dim; i++) ss += x[i] * x[i];
  const inv = 1 / Math.sqrt(ss / dim + EPS);
  for (let i = 0; i < dim; i++) out[i] = x[i] * inv * w[i];
}

function matvec(out, W, x, rows, cols) {
  for (let r = 0; r < rows; r++) {
    let sum = 0;
    const base = r * cols;
    for (let c = 0; c < cols; c++) sum += W[base + c] * x[c];
    out[r] = sum;
  }
}

function applyRoPE(vec, pos, heads, headDim, ropeCos, ropeSin) {
  const half = headDim >> 1;
  const roff = pos * half;
  for (let h = 0; h < heads; h++) {
    const base = h * headDim;
    for (let i = 0; i < half; i++) {
      const c = ropeCos[roff + i];
      const s = ropeSin[roff + i];
      const v0 = vec[base + 2 * i];
      const v1 = vec[base + 2 * i + 1];
      vec[base + 2 * i] = v0 * c - v1 * s;
      vec[base + 2 * i + 1] = v0 * s + v1 * c;
    }
  }
}

function createRuntime(model) {
  const { dim, layers, ffDim, maxSeq, vocab } = model.cfg;
  const kCache = Array.from({ length: layers }, () => new Float32Array(maxSeq * dim));
  const vCache = Array.from({ length: layers }, () => new Float32Array(maxSeq * dim));
  return {
    x: new Float32Array(dim),
    xn: new Float32Array(dim),
    q: new Float32Array(dim),
    att: new Float32Array(dim),
    scores: new Float32Array(maxSeq),
    tmp: new Float32Array(dim),
    g1: new Float32Array(ffDim),
    g3: new Float32Array(ffDim),
    logits: new Float32Array(vocab),
    kCache,
    vCache,
  };
}

function forwardToken(model, rt, tokenId, pos) {
  const { dim, layers, heads, headDim, ffDim, vocab } = model.cfg;
  const { tokEmb, layerWeights, rmsFinal, ropeCos, ropeSin } = model;
  const { x, xn, q, att, scores, tmp, g1, g3, logits, kCache, vCache } = rt;
  const scale = 1 / Math.sqrt(headDim);

  // Token embedding lookup
  const eoff = tokenId * dim;
  for (let i = 0; i < dim; i++) x[i] = tokEmb[eoff + i];

  for (let l = 0; l < layers; l++) {
    const lw = layerWeights[l];
    rmsnorm(xn, x, lw.rms1, dim);

    const kPos = kCache[l].subarray(pos * dim, (pos + 1) * dim);
    const vPos = vCache[l].subarray(pos * dim, (pos + 1) * dim);
    matvec(q, lw.wq, xn, dim, dim);
    matvec(kPos, lw.wk, xn, dim, dim);
    matvec(vPos, lw.wv, xn, dim, dim);

    applyRoPE(q, pos, heads, headDim, ropeCos, ropeSin);
    applyRoPE(kPos, pos, heads, headDim, ropeCos, ropeSin);

    // Causal multi-head attention against KV cache [0..pos]
    for (let h = 0; h < heads; h++) {
      const hBase = h * headDim;
      let maxv = -Infinity;
      for (let t = 0; t <= pos; t++) {
        const kOff = t * dim + hBase;
        let dot = 0;
        for (let d = 0; d < headDim; d++) dot += q[hBase + d] * kCache[l][kOff + d];
        const s = dot * scale;
        scores[t] = s;
        if (s > maxv) maxv = s;
      }
      let sum = 0;
      for (let t = 0; t <= pos; t++) {
        const e = Math.exp(scores[t] - maxv);
        scores[t] = e;
        sum += e;
      }
      const invSum = 1 / sum;
      for (let d = 0; d < headDim; d++) att[hBase + d] = 0;
      for (let t = 0; t <= pos; t++) {
        const w = scores[t] * invSum;
        const vOff = t * dim + hBase;
        for (let d = 0; d < headDim; d++) att[hBase + d] += w * vCache[l][vOff + d];
      }
    }

    matvec(tmp, lw.wo, att, dim, dim);
    for (let i = 0; i < dim; i++) x[i] += tmp[i];

    // SwiGLU FFN
    rmsnorm(xn, x, lw.rms2, dim);
    matvec(g1, lw.w1, xn, ffDim, dim);
    matvec(g3, lw.w3, xn, ffDim, dim);
    for (let i = 0; i < ffDim; i++) {
      const g = g1[i];
      g1[i] = (g / (1 + Math.exp(-g))) * g3[i];
    }
    matvec(tmp, lw.w2, g1, dim, ffDim);
    for (let i = 0; i < dim; i++) x[i] += tmp[i];
  }

  rmsnorm(xn, x, rmsFinal, dim);
  matvec(logits, tokEmb, xn, vocab, dim);
  return logits;
}

// ---------- Sampling (reusable scratch buffers to avoid per-token GC) ----------
let _sampBuf = { n: 0, adj: null, idx: null, probs: null, seen: null, gen: 0 };
function sampleToken(logits, recentIds, { temperature = 0.72, topK = 32, topP = 0.9, repetitionPenalty = 1.12 } = {}) {
  const n = logits.length;
  if (_sampBuf.n !== n) {
    _sampBuf = {
      n,
      adj: new Float32Array(n),
      idx: new Int32Array(n),
      probs: new Float32Array(n),
      seen: new Uint32Array(n),
      gen: 0,
    };
  }
  const { adj, idx, probs, seen } = _sampBuf;
  adj.set(logits);

  // Repetition penalty (zero-allocation generation stamp instead of new Set + slice)
  if (repetitionPenalty > 1.0 && recentIds.length) {
    let g = ++_sampBuf.gen;
    if (g >= 0xffffffff) { seen.fill(0); g = _sampBuf.gen = 1; }
    const start = Math.max(0, recentIds.length - 32);
    for (let i = start; i < recentIds.length; i++) {
      const id = recentIds[i];
      if (id >= 0 && id < n && seen[id] !== g) {
        seen[id] = g;
        adj[id] = adj[id] > 0 ? adj[id] / repetitionPenalty : adj[id] * repetitionPenalty;
      }
    }
  }

  if (temperature <= 0.01) {
    let best = 0;
    for (let i = 1; i < n; i++) if (adj[i] > adj[best]) best = i;
    return best;
  }

  // Sort candidate indices by logit descending
  for (let i = 0; i < n; i++) idx[i] = i;
  idx.sort((a, b) => adj[b] - adj[a]);
  const k = Math.min(n, Math.max(1, topK));

  const maxLogit = adj[idx[0]] / temperature;
  let sum = 0;
  for (let i = 0; i < k; i++) {
    const p = Math.exp(adj[idx[i]] / temperature - maxLogit);
    probs[i] = p;
    sum += p;
  }
  const invSum = sum > 0 ? 1 / sum : 0;
  for (let i = 0; i < k; i++) probs[i] *= invSum;

  // Nucleus (top-p) cutoff
  let cum = 0;
  let cutoff = k;
  for (let i = 0; i < k; i++) {
    cum += probs[i];
    if (cum >= topP) {
      cutoff = i + 1;
      break;
    }
  }

  const norm = cum > 0 ? cum : 1;
  let r = Math.random() * norm;
  for (let i = 0; i < cutoff; i++) {
    r -= probs[i];
    if (r <= 0) return idx[i];
  }
  return idx[cutoff - 1];
}

// ---------- Chat Prompt Formatting ----------
export function formatChatPrompt(messages) {
  const nonSys = messages.filter((m) => m.role === "user" || m.role === "assistant");
  const lastUser = [...nonSys].reverse().find((m) => m.role === "user");
  if (!lastUser) return "<U>hi\n<A>";
  // Keep prompt compact so it fits comfortably inside the 128-token context window
  const recent = nonSys.slice(-2);
  let out = "";
  for (const m of recent) {
    const clean = String(m.content || "").trim().slice(0, 140);
    if (m.role === "user") out += `<U>${clean.toLowerCase()}\n<A>`;
    else out += `${clean}<E>\n`;
  }
  if (!out.endsWith("<A>")) out += "<A>";
  return out;
}

// ---------- Streaming Text Generation ----------
export async function generate(promptText, opts = {}) {
  const {
    maxTokens = 88,
    temperature = 0.72,
    topK = 32,
    topP = 0.9,
    repetitionPenalty = 1.12,
    stopAtEos = true,
    onToken = () => {},
    signal,
  } = opts;

  const model = await loadKitsuneLLM({ modelId: opts.model || opts.modelId || activeModelId, onStatus: opts.onStatus });
  const { tokenizer, cfg } = model;
  const rt = createRuntime(model);
  const specialSet = new Set([tokenizer.special.pad, tokenizer.special.bos, tokenizer.special.eos, tokenizer.special.user, tokenizer.special.assistant, tokenizer.special.system]);

  let promptIds = tokenizer.encode(promptText);
  if (!promptIds.length) {
    promptIds = [tokenizer.special.bos ?? tokenizer.special.user ?? 0];
  }
  // Keep room to generate at least 32 tokens
  const maxPrompt = Math.max(1, cfg.maxSeq - Math.min(maxTokens, 64));
  if (promptIds.length > maxPrompt) {
    promptIds = promptIds.slice(promptIds.length - maxPrompt);
  }

  let logits = null;
  let pos = 0;
  for (let i = 0; i < promptIds.length; i++) {
    logits = forwardToken(model, rt, promptIds[i], pos++);
  }

  const recentIds = promptIds.slice();
  const decoder = new TextDecoder("utf-8", { fatal: false });
  let pendingBytes = [];
  let emitted = "";

  const budget = Math.min(maxTokens, cfg.maxSeq - pos);
  for (let step = 0; step < budget; step++) {
    if (signal?.aborted) break;
    // Mask out <U>, <A>, <pad>, <bos>, <system> during generation so it stays in answer mode
    logits[tokenizer.special.pad] = -1e9;
    logits[tokenizer.special.bos] = -1e9;
    logits[tokenizer.special.user] = -1e9;
    logits[tokenizer.special.assistant] = -1e9;
    logits[tokenizer.special.system] = -1e9;

    const nextId = sampleToken(logits, recentIds, { temperature, topK, topP, repetitionPenalty });
    if (stopAtEos && nextId === tokenizer.special.eos) break;

    recentIds.push(nextId);
    if (!specialSet.has(nextId)) {
      const tb = tokenizer.tokenBytes[nextId];
      if (tb && tb.length) {
        for (let i = 0; i < tb.length; i++) pendingBytes.push(tb[i]);
        // Flush valid UTF-8 chunk immediately so streaming never breaks multi-byte chars
        const text = decoder.decode(new Uint8Array(pendingBytes), { stream: true });
        if (text) {
          pendingBytes = [];
          emitted += text;
          onToken(text);
        }
      }
    }

    if (pos >= cfg.maxSeq) break;
    logits = forwardToken(model, rt, nextId, pos++);

    // Yield every token so browser UI stays silky smooth & AbortController responds instantly
    if (typeof requestAnimationFrame === "function" && step % 2 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  const tail = decoder.decode();
  if (tail) {
    emitted += tail;
    onToken(tail);
  }
  return emitted.trim();
}

export async function chat(messages, { onToken = () => {}, onStatus = () => {}, signal, temperature, model } = {}) {
  const prompt = formatChatPrompt(messages);
  return generate(prompt, {
    model: model || "kitsune-1m",
    maxTokens: 96,
    temperature: typeof temperature === "number" ? temperature : 0.7,
    topK: 28,
    topP: 0.9,
    repetitionPenalty: 1.15,
    stopAtEos: true,
    onToken,
    onStatus,
    signal,
  });
}
