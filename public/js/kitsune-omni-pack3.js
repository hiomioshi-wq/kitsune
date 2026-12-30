// Kitsune Omni Pack-3 — 16 additional specialized models (72 -> 88 local .bin models)
// Story arcs, conflicts, endings, TTS voice/prosody, device tiers, error triage,
// task priority, email intent, domain topics, reading plans, manga SFX & color harmony.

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

export const loadPack3Buffer = loadModelBuffer;
export const classifyPlotArc = cls("plot-arc");
export const classifyConflictType = cls("conflict-type");
export const classifyEndingType = cls("ending-type");
export const pickVoiceTone = cls("voice-tone");
export const detectSfxTrigger = cls("sfx-trigger");
export const recommendDeviceTier = cls("device-tier");
export const classifyErrorType = cls("error-type");
export const classifyTaskPriority = cls("task-priority");
export const classifyEmailIntent = cls("email-intent");
export const classifyDomainTopic = cls("domain-topic");
export const estimateBookLength = cls("book-length");
export const classifyChapterHook = cls("chapter-hook");
export const pickMangaSfx = cls("manga-sfx");
export const pickColorHarmony = cls("color-harmony");

export async function predictTtsProsody(prompt) {
  const m = await loadSuiteModel("tts-prosody");
  const y = runRaw(m, hashVec(prompt, m.inDim));
  const cl = (v) => Math.max(0, Math.min(1, v));
  return {
    rate: Number((0.6 + cl(y[0]) * 0.8).toFixed(2)),
    pitch: Number((0.7 + cl(y[1]) * 0.6).toFixed(2)),
    volume: Number(cl(y[2]).toFixed(2)),
    pauseMs: Math.round(cl(y[3]) * 800),
  };
}

export async function predictReadingPlan(goalPrompt) {
  const m = await loadSuiteModel("reading-plan");
  const y = runRaw(m, hashVec(goalPrompt, m.inDim));
  const cl = (v) => Math.max(0, Math.min(1, v));
  return {
    dailyMinutes: Math.max(5, Math.round(cl(y[0]) * 120)),
    chaptersPerDay: Math.max(1, Math.round(cl(y[1]) * 10)),
    focusTimerMin: Math.max(10, Math.round(cl(y[2]) * 60)),
    breakMin: Math.max(0, Math.round(cl(y[3]) * 15)),
  };
}
