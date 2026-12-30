// Kitsune Omni Pack-2 — 16 additional specialized models (56 -> 72 local .bin models)
// Powers deep web-search intent, source trust, fact-checking, code/math detection,
// manga/music/camera/lighting planning, scene aesthetic scoring & agent budgets.

import { loadModelBuffer, loadSuiteModel, hashVec } from "./kitsune-suite.js";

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

const cls = (key) => async (text, topK = 3) => {
  const m = await loadSuiteModel(key);
  return softmaxTop(runRaw(m, hashVec(text, m.inDim)), m.labels, topK);
};

export const loadPack2Buffer = loadModelBuffer;
export const classifyQueryIntentNN = cls("query-intent");
export const scoreSourceTrust = cls("source-trust");
export const checkFactRelation = cls("factcheck");
export const pickSummarizeStyle = cls("summarize-style");
export const detectWritingStyle = cls("writing-style");
export const classifyCharacterRole = cls("character-role");
export const classifyDialogueAct = cls("dialogue-act");
export const detectCodeLang = cls("code-lang");
export const classifyMathType = cls("math-type");
export const pickStudyMode = cls("study-mode");
export const classifyMangaPanel = cls("manga-panel");
export const pickMusicKey = cls("music-key");
export const pickCameraAngle = cls("camera-angle");
export const pickLighting = cls("lighting");

export async function scoreSceneAesthetics(prompt) {
  const m = await loadSuiteModel("scene-score");
  const y = runRaw(m, hashVec(prompt, m.inDim));
  const cl = (v) => Number(Math.max(0, Math.min(1, v)).toFixed(2));
  return { warmth: cl(y[0]), brightness: cl(y[1]), mystery: cl(y[2]), energy: cl(y[3]), coziness: cl(y[4]), realism: cl(y[5]) };
}

export async function predictAgentBudget(query) {
  const m = await loadSuiteModel("agent-budget");
  const y = runRaw(m, hashVec(query, m.inDim));
  const cl = (v) => Math.max(0, Math.min(1, v));
  return {
    iterations: Math.max(1, Math.round(cl(y[0]) * 4)),
    maxSources: Math.max(2, Math.round(cl(y[1]) * 12)),
    temperature: Number(cl(y[2]).toFixed(2)),
    maxTokens: Math.max(64, Math.round(cl(y[3]) * 1024)),
  };
}
