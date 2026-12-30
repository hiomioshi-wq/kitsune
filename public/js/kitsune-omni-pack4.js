// Kitsune Omni Pack-4 — 24 additional specialized models (88 -> 112 local .bin models)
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

export const PACK4_CLASSIFIERS = [
  "art-medium", "art-era", "biome", "architecture", "creature", "plant",
  "drink", "snack", "instrument", "tempo-feel", "dialogue-tone", "humor-type",
  "mystery-clue", "magic-element", "ui-layout", "notification", "accessibility",
  "search-scope", "citation-style", "cache-policy", "response-len", "tool-choice",
];

export const loadPack4Buffer = loadModelBuffer;
export const classifyArtMedium = cls("art-medium");
export const classifyArtEra = cls("art-era");
export const classifyBiome = cls("biome");
export const classifyArchitecture = cls("architecture");
export const classifyCreature = cls("creature");
export const classifyPlant = cls("plant");
export const classifyDrink = cls("drink");
export const classifySnack = cls("snack");
export const classifyInstrument = cls("instrument");
export const classifyTempoFeel = cls("tempo-feel");
export const classifyDialogueTone = cls("dialogue-tone");
export const classifyHumorType = cls("humor-type");
export const classifyMysteryClue = cls("mystery-clue");
export const classifyMagicElement = cls("magic-element");
export const pickUiLayout = cls("ui-layout");
export const pickNotification = cls("notification");
export const pickAccessibility = cls("accessibility");
export const pickSearchScope = cls("search-scope");
export const pickCitationStyle = cls("citation-style");
export const pickCachePolicy = cls("cache-policy");
export const pickResponseLen = cls("response-len");
export const pickToolChoice = cls("tool-choice");

export async function predictPaletteTemp(prompt) {
  const m = await loadSuiteModel("palette-temp");
  const y = runRaw(m, hashVec(prompt, m.inDim));
  const cl = (v) => Number(Math.max(0, Math.min(1, v)).toFixed(2));
  return { warmth: cl(y[0]), saturation: cl(y[1]), contrast: cl(y[2]), lightness: cl(y[3]) };
}

export async function predictAgentWeights(prompt) {
  const m = await loadSuiteModel("agent-weights");
  const y = runRaw(m, hashVec(prompt, m.inDim));
  const cl = (v) => Number(Math.max(0, Math.min(1, v)).toFixed(2));
  return { search: cl(y[0]), verify: cl(y[1]), creative: cl(y[2]), safety: cl(y[3]) };
}
