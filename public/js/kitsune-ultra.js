// Kitsune Ultra Suite — Zero-dependency JS runtime for 14 additional local AI models:
//   pacing, pov, timeofday, season, setting, sfxpick, questtype, rarity,
//   foodmood, themepick, punctuation, agerating, ambientmix, fontstyle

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

export const loadUltraBuffer = loadModelBuffer;
export const classifyPacing = cls("pacing");
export const detectPov = cls("pov");
export const classifyTimeOfDay = cls("timeofday");
export const classifySeason = cls("season");
export const classifySetting = cls("setting");
export const pickSfxPack = cls("sfxpick");
export const classifyQuestType = cls("questtype");
export const classifyItemRarity = cls("rarity");
export const classifyFoodMood = cls("foodmood");
export const pickTheme = cls("themepick");
export const classifyPunctuation = cls("punctuation");
export const estimateAgeRating = cls("agerating");

export async function predictAmbientMix(scenePrompt) {
  const m = await loadSuiteModel("ambientmix");
  const y = runRaw(m, hashVec(scenePrompt, m.inDim));
  const cl = (v) => Number(Math.max(0, Math.min(1, v)).toFixed(2));
  return { rain: cl(y[0]), wind: cl(y[1]), fire: cl(y[2]), chimes: cl(y[3]), ocean: cl(y[4]), pages: cl(y[5]) };
}

export async function predictFontStyle(vibePrompt) {
  const m = await loadSuiteModel("fontstyle");
  const y = runRaw(m, hashVec(vibePrompt, m.inDim));
  return {
    sizeScale: Number(y[0].toFixed(2)),
    lineHeight: Number(y[1].toFixed(2)),
    letterSpacing: Number(y[2].toFixed(2)),
    warmth: Number(y[3].toFixed(2)),
  };
}
