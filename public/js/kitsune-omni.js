// Kitsune Omni — Smart Multi-Modal AI Orchestrator (113 registered local .bin models, zero deps, zero WebGPU).
// Features (v5):
//   - Deep 2-layer Omni Pro Router (KOM2: 256-dim word+trigram+bigram -> 192 -> 128 -> 12) + KOM1 fallback
//   - Pro-tier disambiguation (audio_pro / image_pro) for high-quality / realistic / HD prompts
//   - Unified Packs 2, 3, and 4 integration (56 additional specialized models)
//   - omniPlan() execution planner (budget, weights, tool choice, search scope, device tier)
//   - omniDeepAnalyze() combining Core + Pack-2/3/4 signals in parallel
//   - Multi-intent compound prompt splitting ("draw a cat, play a cozy melody, and recommend a book")
//   - Cross-modal self-verification (Image -> Vision/Style/Color, Audio -> Tag/BPM, Text -> Tone/Safety/TTS)
//   - Rolling semantic memory powered by kitsune-embed cosine similarity
//   - Context-aware omniCreate() with art, lighting, camera, music, biome & prosody direction

import { KITSUNE_MODELS, loadKitsuneLLM, generate as generateText } from "./kitsune-llm.js";
import { KITSUNE_IMAGE_MODELS, loadKitsuneImage, generateImage } from "./kitsune-image.js";
import { KITSUNE_AUDIO_MODELS, loadKitsuneAudio, generateAudio, encodeWav } from "./kitsune-audio.js";
import { loadKitsuneVision, classifyImage } from "./kitsune-vision.js";
import { loadKitsuneMusic, generateMelody } from "./kitsune-music.js";
import { loadKitsuneEmbed, embedText, cosineSimilarity, rankBySimilarity } from "./kitsune-embed.js";
import {
  loadModelBuffer, loadSuiteModel, hashVec, extractAudioFeatures,
  classifySentiment, classifyIntent, classifyGenre, recommendBooks,
  recognizeGlyph, tagAudio, generatePalette, upscaleImage16to32,
} from "./kitsune-suite.js";
import {
  classifyEmotion, classifySafety, detectLanguage, estimateDifficulty,
  classifyTrope, classifyNpcMood, classifyWeather, classifyBpm,
  classifyIconStyle, nameColor, generateGradient, denoiseImage16,
} from "./kitsune-mega.js";
import {
  classifyPacing, detectPov, classifyTimeOfDay, classifySeason,
  classifySetting, pickSfxPack, classifyQuestType, classifyItemRarity,
  classifyFoodMood, pickTheme, classifyPunctuation, estimateAgeRating,
  predictAmbientMix, predictFontStyle,
} from "./kitsune-ultra.js";
import {
  classifyQueryIntentNN, scoreSourceTrust, checkFactRelation, pickSummarizeStyle,
  detectWritingStyle, classifyCharacterRole, classifyDialogueAct, detectCodeLang,
  classifyMathType, pickStudyMode, classifyMangaPanel, pickMusicKey,
  pickCameraAngle, pickLighting, scoreSceneAesthetics, predictAgentBudget,
} from "./kitsune-omni-pack2.js";
import {
  classifyPlotArc, classifyConflictType, classifyEndingType, pickVoiceTone,
  detectSfxTrigger, recommendDeviceTier, classifyErrorType, classifyTaskPriority,
  classifyEmailIntent, classifyDomainTopic, estimateBookLength, classifyChapterHook,
  pickMangaSfx, pickColorHarmony, predictTtsProsody, predictReadingPlan,
} from "./kitsune-omni-pack3.js";
import {
  classifyArtMedium, classifyArtEra, classifyBiome, classifyArchitecture,
  classifyCreature, classifyPlant, classifyDrink, classifySnack,
  classifyInstrument, classifyTempoFeel, classifyDialogueTone, classifyHumorType,
  classifyMysteryClue, classifyMagicElement, pickUiLayout, pickNotification,
  pickAccessibility, pickSearchScope, pickCitationStyle, pickCachePolicy,
  pickResponseLen, pickToolChoice, predictPaletteTemp, predictAgentWeights,
} from "./kitsune-omni-pack4.js";

export const OMNI_CATALOG = {
  router: ["kitsune-omni-pro", "kitsune-omni"],
  llm: Object.keys(KITSUNE_MODELS),
  image: Object.keys(KITSUNE_IMAGE_MODELS),
  audio: Object.keys(KITSUNE_AUDIO_MODELS),
  vision: ["kitsune-vision", "kitsune-upscale", "kitsune-denoise", "kitsune-iconstyle"],
  musicAndAudioAnalysis: ["kitsune-music", "kitsune-audiotag", "kitsune-bpm"],
  nlpAndSafety: [
    "kitsune-embed", "kitsune-sentiment", "kitsune-intent", "kitsune-genre",
    "kitsune-recommend", "kitsune-emotion", "kitsune-safety", "kitsune-language",
    "kitsune-difficulty", "kitsune-punctuation", "kitsune-agerating",
  ],
  worldAndDesign: [
    "kitsune-trope", "kitsune-npcmood", "kitsune-weather", "kitsune-pacing",
    "kitsune-pov", "kitsune-timeofday", "kitsune-season", "kitsune-setting",
    "kitsune-sfxpick", "kitsune-questtype", "kitsune-rarity", "kitsune-foodmood",
    "kitsune-themepick", "kitsune-ambientmix", "kitsune-fontstyle",
    "kitsune-ocr", "kitsune-palette", "kitsune-gradient", "kitsune-colorname",
  ],
  pack2Intelligence: [
    "query-intent", "source-trust", "factcheck", "summarize-style",
    "writing-style", "character-role", "dialogue-act", "code-lang",
    "math-type", "study-mode", "manga-panel", "music-key",
    "camera-angle", "lighting", "scene-score", "agent-budget",
  ],
  pack3NarrativeAndOps: [
    "plot-arc", "conflict-type", "ending-type", "voice-tone",
    "sfx-trigger", "device-tier", "error-type", "task-priority",
    "email-intent", "domain-topic", "book-length", "chapter-hook",
    "manga-sfx", "color-harmony", "tts-prosody", "reading-plan",
  ],
  pack4CreativeAndAgent: [
    "art-medium", "art-era", "biome", "architecture", "creature", "plant",
    "drink", "snack", "instrument", "tempo-feel", "dialogue-tone", "humor-type",
    "mystery-clue", "magic-element", "ui-layout", "notification", "accessibility",
    "search-scope", "citation-style", "cache-policy", "response-len", "tool-choice",
    "palette-temp", "agent-weights",
  ],
};

// ---------------- Deep Omni Pro Router (KOM2) ----------------
let omniPro = null;

const _TE = new TextEncoder();
function fnv1a(s) {
  let h = 2166136261 >>> 0;
  const b = _TE.encode(s);
  for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 16777619) >>> 0; }
  return h;
}

export function hashVecV2(text, dim = 256) {
  const v = new Float32Array(dim);
  const clean = String(text || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if (!clean) return v;
  const words = clean.split(" ");
  for (const w of words) {
    const h = fnv1a("w:" + w);
    v[h % dim] += ((h >>> 8) & 1) === 0 ? 1 : -1;
    if (w.length >= 3) {
      for (let k = 0; k <= w.length - 3; k++) {
        const ht = fnv1a("c:" + w.slice(k, k + 3));
        v[ht % dim] += ((ht >>> 8) & 1) === 0 ? 0.35 : -0.35;
      }
    }
  }
  for (let i = 0; i < words.length - 1; i++) {
    const hb = fnv1a("bi:" + words[i] + "_" + words[i + 1]);
    v[hb % dim] += ((hb >>> 8) & 1) === 0 ? 0.75 : -0.75;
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
function matvecSilu(mat, x, b, act = true) {
  const out = new Float32Array(mat.rows);
  for (let r = 0; r < mat.rows; r++) {
    let s = 0; const ro = r * mat.cols;
    for (let c = 0; c < mat.cols; c++) s += mat.q[ro + c] * x[c];
    const v = s * mat.scales[r] + b[r];
    out[r] = act ? v / (1 + Math.exp(-v)) : v;
  }
  return out;
}
function softmaxSorted(logits, labels) {
  let mx = -Infinity; for (let i = 0; i < logits.length; i++) if (logits[i] > mx) mx = logits[i];
  const p = new Float32Array(logits.length); let sum = 0;
  for (let i = 0; i < logits.length; i++) { p[i] = Math.exp(logits[i] - mx); sum += p[i]; }
  const inv = sum > 0 ? 1 / sum : 0; for (let i = 0; i < p.length; i++) p[i] *= inv;
  return Array.from(p, (prob, i) => ({ route: labels[i], confidence: prob }))
    .sort((a, b) => b.confidence - a.confidence);
}

export function loadOmniProBuffer(arrayBuffer, labels) {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);
  const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (magic !== "KOM2") throw new Error(`Invalid Kitsune Omni Pro magic: ${magic}`);
  const inDim = view.getUint32(12, true);
  const h1 = view.getUint32(16, true);
  const h2 = view.getUint32(20, true);
  const outDim = view.getUint32(24, true);
  const ref = { off: 28 };
  const w1 = readQ8(view, bytes, ref, h1, inDim);
  const b1 = readF32(view, ref, h1);
  const w2 = readQ8(view, bytes, ref, h2, h1);
  const b2 = readF32(view, ref, h2);
  const w3 = readQ8(view, bytes, ref, outDim, h2);
  const b3 = readF32(view, ref, outDim);
  omniPro = { inDim, h1, h2, outDim, w1, b1, w2, b2, w3, b3, labels, sizeBytes: arrayBuffer.byteLength };
  return { id: "kitsune-omni-pro", inDim, routes: outDim, sizeBytes: omniPro.sizeBytes };
}

export function loadOmniRouterBuffer(arrayBuffer, labels) {
  const magic = String.fromCharCode(...new Uint8Array(arrayBuffer, 0, 4));
  if (magic === "KOM2") return loadOmniProBuffer(arrayBuffer, labels);
  return loadModelBuffer("omni", arrayBuffer, labels);
}

async function ensureRouter() {
  if (omniPro) return { pro: true };
  try {
    const [wb, lb] = await Promise.all([
      fetch("/models/kitsune-omni-pro.bin").then((r) => r.ok ? r.arrayBuffer() : null),
      fetch("/models/kitsune-omni-pro-labels.json").then((r) => r.ok ? r.json() : null),
    ]);
    if (wb && lb) { loadOmniProBuffer(wb, lb); return { pro: true }; }
  } catch { /* fallback to v1 KOM1 */ }
  await loadSuiteModel("omni");
  return { pro: false };
}

const PRO_HINT_RE = /\b(pro|hd|high[\s-]?quality|high[\s-]?res|ultra|detailed|realistic|rich|studio|hi[\s-]?fi|cinematic|lossless)\b/i;

function calibrateRoutes(prompt, ranked) {
  if (!ranked?.length || !PRO_HINT_RE.test(String(prompt || ""))) return ranked;
  const out = ranked.map((r) => ({ ...r }));
  const top = out[0];
  if (top.route === "audio" || top.route === "image") {
    const proRoute = top.route === "audio" ? "audio_pro" : "image_pro";
    const proEntry = out.find((r) => r.route === proRoute);
    if (proEntry) {
      const boosted = Math.max(proEntry.confidence, Math.min(0.95, top.confidence));
      proEntry.confidence = boosted;
      top.confidence = Math.max(0.05, Number((1 - boosted).toFixed(4)));
      out.sort((a, b) => b.confidence - a.confidence);
    } else {
      out.unshift({ route: proRoute, confidence: top.confidence });
    }
  }
  return out;
}

export async function routePrompt(prompt, topK = 3) {
  const status = await ensureRouter();
  if (status.pro && omniPro) {
    const x = hashVecV2(prompt, omniPro.inDim);
    const h1 = matvecSilu(omniPro.w1, x, omniPro.b1, true);
    const h2 = matvecSilu(omniPro.w2, h1, omniPro.b2, true);
    const lg = matvecSilu(omniPro.w3, h2, omniPro.b3, false);
    return calibrateRoutes(prompt, softmaxSorted(lg, omniPro.labels)).slice(0, topK);
  }
  const m = await loadSuiteModel("omni");
  const h = matvecSilu(m.w1, hashVec(prompt, m.inDim), m.b1, true);
  const lg = matvecSilu(m.w2, h, m.b2, false);
  return calibrateRoutes(prompt, softmaxSorted(lg, m.labels)).slice(0, topK);
}

// ---------------- Semantic Rolling Memory ----------------
const memory = [];
export function remember(userText, replyText) {
  let vec = null;
  try { vec = embedText(`${userText} ${replyText}`); } catch { /* embed not loaded */ }
  memory.push({ user: String(userText), reply: String(replyText), vec, ts: Date.now() });
  if (memory.length > 64) memory.shift();
}
export function recallMemory(query, topK = 3) {
  if (!memory.length) return [];
  try {
    const qv = embedText(query);
    return memory
      .filter((item) => item.vec)
      .map((item) => ({ ...item, score: cosineSimilarity(qv, item.vec) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  } catch {
    return memory.slice(-topK).reverse().map((item) => ({ ...item, score: 0 }));
  }
}
export function clearMemory() { memory.length = 0; }

// ---------------- Smart Best-of-N Response Reranker ----------------
function repetitionRatio(text) {
  const words = String(text || "").toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length < 4) return 0;
  const bigrams = new Map();
  let dupes = 0;
  for (let i = 0; i < words.length - 1; i++) {
    const k = words[i] + " " + words[i + 1];
    const c = (bigrams.get(k) || 0) + 1;
    bigrams.set(k, c);
    if (c > 1) dupes++;
  }
  return dupes / Math.max(1, words.length - 1);
}

const SCORE_STOP = new Set(["the", "and", "for", "with", "that", "this", "from", "what", "who", "are", "was", "about", "into", "your", "have"]);
const SCORE_ENTITIES = ["kitsu", "odo finch", "odo", "pell", "saltwick", "low fennel", "hollow pine", "frankenstein"];
export function scoreResponse(query, candidate) {
  const clean = String(candidate || "").trim();
  if (!clean) return -1;
  let relevance = 0;
  try {
    relevance = Math.max(0, cosineSimilarity(embedText(query), embedText(clean)));
  } catch { /* embed optional */ }
  const qLower = String(query || "").toLowerCase();
  const cLower = clean.toLowerCase();
  // Entity grounding bonus: reward answers that mention queried Kitsune entities
  let entityBonus = 0;
  for (const ent of SCORE_ENTITIES) {
    if (qLower.includes(ent)) entityBonus += cLower.includes(ent) ? 0.18 : -0.12;
  }
  const repPenalty = repetitionRatio(clean) * 0.8;
  const endsClean = /[.!?"]$/.test(clean) ? 0.12 : 0.0;
  const lenScore = Math.min(1, clean.length / 70) * 0.15;
  const shortPenalty = clean.length < 10 ? 0.3 : 0.0;
  // General lexical overlap bonus beyond hardcoded entity list
  const qTokens = new Set((qLower.match(/[a-z0-9]{3,}/g) || []).filter((t) => !SCORE_STOP.has(t)));
  let overlapHits = 0;
  for (const tok of qTokens) if (cLower.includes(tok)) overlapHits++;
  const overlapBonus = qTokens.size ? (overlapHits / qTokens.size) * 0.15 : 0;
  return Number((relevance + entityBonus + overlapBonus + endsClean + lenScore - repPenalty - shortPenalty).toFixed(4));
}

// Adaptive LLM tier picker combining lexical complexity + kitsune-difficulty
export async function pickBestLLM(prompt, preferred) {
  if (preferred) return preferred;
  const words = String(prompt || "").trim().split(/\s+/).filter(Boolean);
  const avgLen = words.length ? words.reduce((a, w) => a + w.replace(/[^a-z]/gi, "").length, 0) / words.length : 0;
  if (words.length <= 3 && avgLen <= 5) return "kitsune-100k";
  if (words.length <= 6 && avgLen <= 5.5) return "kitsune-100k";
  let tier = "intermediate";
  try { tier = (await estimateDifficulty(prompt, 1))[0].label; } catch {}
  if (avgLen >= 6.5 || tier === "literary" || tier === "advanced") return "kitsune-5m";
  if (tier === "beginner" || tier === "easy") return "kitsune-100k";
  return "kitsune-1m";
}

// Map analysis signals onto a real trained kitsune-music mood
const VALID_MUSIC_MOODS = new Set([
  "cozy", "rainy", "lantern", "fox", "night", "dawn", "bell", "koto",
  "musicbox", "tavern", "sea", "snow", "mystery", "joy", "sleepy", "victory",
]);
function pickMusicMood(prompt, analysis) {
  const pl = String(prompt || "").toLowerCase();
  for (const m of VALID_MUSIC_MOODS) if (pl.includes(m)) return m;
  if (pl.includes("book") || pl.includes("tea") || pl.includes("cat")) return "cozy";
  if (pl.includes("rain")) return "rainy";
  if (pl.includes("harbor") || pl.includes("ocean") || pl.includes("koi")) return "sea";
  if (analysis?.season?.label === "winter" || analysis?.weather?.label === "snow") return "snow";
  if (analysis?.timeofday?.label === "dawn") return "dawn";
  if (analysis?.timeofday?.label === "night" || analysis?.timeofday?.label === "midnight") return "night";
  if (analysis?.emotion?.label === "joy" || analysis?.emotion?.label === "excitement") return "joy";
  if (analysis?.genre?.label === "mystery") return "mystery";
  if (analysis?.sentiment?.label === "cozy") return "cozy";
  return "lantern";
}

// Dominant color extractor + kitsune-colorname grounding
export async function dominantColorName(pixels) {
  const isRGBA = pixels.length > 0 && pixels.length % 4 === 0 && Number.isInteger(Math.sqrt(pixels.length / 4));
  const stride = isRGBA ? 4 : 3;
  const count = Math.floor((pixels?.length || 0) / stride);
  if (!count) return { hex: "#000000", rgb: [0, 0, 0], name: "slate", confidence: 0 };
  let r = 0, g = 0, b = 0;
  for (let i = 0; i < count; i++) { r += pixels[i * stride]; g += pixels[i * stride + 1]; b += pixels[i * stride + 2]; }
  r = Math.round(r / count); g = Math.round(g / count); b = Math.round(b / count);
  const hx = (v) => v.toString(16).padStart(2, "0");
  let named = { label: "slate", confidence: 0 };
  try { named = (await nameColor(r, g, b, 1))?.[0] || named; } catch {}
  return { hex: `#${hx(r)}${hx(g)}${hx(b)}`, rgb: [r, g, b], name: named.label, confidence: named.confidence };
}

// Best-of-N grounded chat with reranking + tone/safety/voice/prosody metadata + memory
export async function omniChat(prompt, { llmModel = "kitsune-100k", candidates = 3, maxTokens = 48 } = {}) {
  const temps = [0.2, 0.4, 0.65, 0.85];
  const results = [];
  for (let i = 0; i < Math.max(1, candidates); i++) {
    const text = await generateText(`<U>${prompt}\n<A>`, {
      model: llmModel,
      maxTokens,
      temperature: temps[i % temps.length],
      topK: 20,
      topP: 0.9,
      repetitionPenalty: 1.15,
    });
    results.push({ text: text.trim(), score: scoreResponse(prompt, text), temperature: temps[i % temps.length] });
  }
  results.sort((a, b) => b.score - a.score);
  const best = results[0];
  const memories = recallMemory(prompt, 2);
  remember(prompt, best.text);
  const safeCall = (fn) => Promise.resolve().then(fn).catch(() => null);
  const [toneArr, safetyArr, voiceArr, prosody, responseLenArr] = await Promise.all([
    safeCall(() => classifySentiment(best.text, 1)),
    safeCall(() => classifySafety(best.text, 1)),
    safeCall(() => pickVoiceTone(best.text, 1)),
    safeCall(() => predictTtsProsody(best.text)),
    safeCall(() => pickResponseLen(prompt, 1)),
  ]);
  return {
    text: best.text,
    score: best.score,
    bestTemperature: best.temperature,
    candidates: results,
    memoryHits: memories.length,
    memories,
    tone: toneArr?.[0] || null,
    safety: safetyArr?.[0] || null,
    safetyGate: {
      allowed: safetyArr?.[0]?.label !== "unsafe",
      level: safetyArr?.[0]?.label || "unknown",
    },
    voiceTone: voiceArr?.[0] || null,
    ttsProsody: prosody || null,
    responseLen: responseLenArr?.[0] || null,
  };
}

// Self-correcting image generation: retries with stronger guidance if Vision confidence is low
export async function omniGenerateVerifiedImage(prompt, { model = "kitsune-image", minConfidence = 0.6, maxAttempts = 2 } = {}) {
  const guidances = [2.0, 3.0, 3.8];
  let best = null;
  let attempts = 0;
  for (let i = 0; i < maxAttempts; i++) {
    attempts++;
    const img = await generateImage(prompt, { model, steps: 12, guidance: guidances[i % guidances.length], noiseScale: 0.0 });
    const ver = await verifyImage(img);
    const conf = ver.vision?.[0]?.confidence ?? 1.0;
    const item = { result: img, verification: ver, confidence: conf, guidance: guidances[i % guidances.length] };
    if (!best || conf > best.confidence) best = item;
    if (conf >= minConfidence) break;
  }
  return { ...(best || {}), attempts, selfCorrected: attempts > 1 };
}

// Cross-modal captioning: factually grounded Image -> Vision + Style + ColorName (zero hallucination!)
export async function omniExplainImage(pixels) {
  const vision = await classifyImage(pixels, { topK: 3 });
  let style = null;
  if (pixels.length === 32 * 32 * 4) style = (await classifyIconStyle(imageColorStats16(pixels), 1))[0];
  const color = await dominantColorName(pixels);
  const top1 = vision[0] || { label: "icon", confidence: 0 };
  const top2 = vision[1];
  const mood = style?.label || "balanced";
  const pct = (top1.confidence * 100).toFixed(1);
  const caption = top2 && top2.confidence > 0.05
    ? `A ${mood}-toned ${color.name} (${color.hex}) icon depicting ${top1.label} (${pct}% confidence), with hints of ${top2.label}.`
    : `A ${mood}-toned ${color.name} (${color.hex}) icon depicting ${top1.label} (${pct}% confidence).`;
  return { vision, style, color, caption };
}

export function omniStats() {
  return {
    version: "kitsune-omni-pro-v6",
    routerLoaded: Boolean(omniPro),
    totalRegisteredModels: Object.values(OMNI_CATALOG).flat().length,
    memoryEntries: memory.length,
    families: Object.fromEntries(Object.entries(OMNI_CATALOG).map(([k, v]) => [k, v.length])),
  };
}

export async function omniSelfTest() {
  const t0 = Date.now();
  const checks = [];
  const run = async (name, fn) => {
    const s = Date.now();
    try {
      const detail = await fn();
      checks.push({ name, ok: true, ms: Date.now() - s, detail });
    } catch (err) {
      checks.push({ name, ok: false, ms: Date.now() - s, error: err?.message || String(err) });
    }
  };
  await run("router", async () => (await routePrompt("draw a cozy lantern fox", 1))[0]?.route);
  await run("router_pro_audio", async () => (await routePrompt("generate a rich realistic rain ambient audio", 1))[0]?.route);
  await run("analyze_core", async () => (await omniAnalyze("cozy rainy tea shop mystery")).genre?.label);
  await run("pack2_regressors", async () => [await scoreSceneAesthetics("warm library"), await predictAgentBudget("deep research")].length);
  await run("pack3_regressors", async () => [await predictTtsProsody("calm voice"), await predictReadingPlan("casual reading")].length);
  await run("pack4_regressors", async () => [await predictPaletteTemp("warm lantern"), await predictAgentWeights("fact check claim")].length);
  await run("planner", async () => (await omniPlan("plan a research report with citations")).pipeline.length);
  const passed = checks.filter((c) => c.ok).length;
  return { version: "kitsune-omni-pro-v6", ok: passed === checks.length, passed, total: checks.length, elapsedMs: Date.now() - t0, checks };
}

export async function omniWarmup() {
  const router = await ensureRouter();
  await Promise.allSettled([
    loadSuiteModel("sentiment"),
    loadSuiteModel("safety"),
    loadSuiteModel("intent"),
    loadSuiteModel("difficulty"),
    loadSuiteModel("query-intent"),
    loadSuiteModel("agent-budget"),
    loadSuiteModel("agent-weights"),
  ]);
  return { ready: true, proRouter: router.pro, stats: omniStats() };
}

// Cross-modal audio description: Waveform -> Timbre + Tempo -> summary
export async function omniExplainAudio(samples) {
  const feats = extractAudioFeatures(samples);
  const [timbre, tempo] = await Promise.all([tagAudio(samples, 3), classifyBpm(feats, 2)]);
  return {
    timbre,
    tempo,
    summary: `Detected ${timbre[0]?.label || "sound"} timbre (${((timbre[0]?.confidence || 0) * 100).toFixed(0)}%) at ${tempo[0]?.label || "moderate"} tempo.`,
  };
}

// ---------------- Multi-Intent Compound Splitter ----------------
export function splitCompoundPrompt(prompt) {
  const raw = String(prompt || "").trim();
  const normalized = raw.replace(/\s*;\s*/g, " and then ")
    .replace(/,\s*(?=(?:draw|paint|generate|create|play|make|compose|recommend|analyze|plan|summarize|find|write)\b)/gi, " and then ");
  const parts = normalized
    .split(/\s+(?:and\s+also|and\s+then|then|plus|with\s+an?|and)\s+/i)
    .map((s) => s.replace(/^[\s,;]+|[\s,;]+$/g, "").trim())
    .filter((s) => s.length >= 3);
  return parts.length > 1 ? parts : [raw];
}

// ---------------- Cross-Modal Self-Verification ----------------
function imageColorStats16(rgba32) {
  const n = 32 * 32;
  let mr = 0, mg = 0, mb = 0, sat = 0, maxR = 0, maxG = 0, maxB = 0, minR = 1, minG = 1, minB = 1, r2 = 0, b2 = 0;
  for (let i = 0; i < n; i++) {
    const r = rgba32[i * 4] / 255, g = rgba32[i * 4 + 1] / 255, b = rgba32[i * 4 + 2] / 255;
    mr += r; mg += g; mb += b;
    r2 += r * r; b2 += b * b;
    const hi = Math.max(r, g, b), lo = Math.min(r, g, b);
    sat += hi - lo;
    if (r > maxR) maxR = r; if (g > maxG) maxG = g; if (b > maxB) maxB = b;
    if (r < minR) minR = r; if (g < minG) minG = g; if (b < minB) minB = b;
  }
  mr /= n; mg /= n; mb /= n; sat /= n;
  const lum = 0.299 * mr + 0.587 * mg + 0.114 * mb;
  return [mr, mg, mb, lum, sat, mr - mb, mg - mb, mr - mg, maxR, maxG, maxB, minR, minG, minB, r2 / n, b2 / n];
}

export async function verifyImage(imgResult) {
  const out = {};
  if (imgResult.width === 32) {
    try { out.vision = await classifyImage(imgResult.pixels, { topK: 3 }); } catch {}
    try { out.style = (await classifyIconStyle(imageColorStats16(imgResult.pixels), 1))[0]; } catch {}
  }
  return out;
}

export async function verifyAudio(audioResult) {
  const out = {};
  try { out.timbre = (await tagAudio(audioResult.samples, 2)); } catch {}
  try {
    const feats = extractAudioFeatures(audioResult.samples);
    out.tempo = (await classifyBpm(feats, 1))[0];
  } catch {}
  return out;
}

// ---------------- Full 25-Model Analysis ----------------
export async function omniAnalyze(text) {
  const [
    sentiment, emotion, intent, genre, trope, safety, language, difficulty,
    pacing, pov, timeofday, season, setting, npcmood, weather, punctuation,
    agerating, sfxpick, themepick, foodmood, recommend, palette, gradient,
    ambientmix, fontstyle,
  ] = await Promise.all([
    classifySentiment(text, 1), classifyEmotion(text, 1), classifyIntent(text, 1),
    classifyGenre(text, 1), classifyTrope(text, 1), classifySafety(text, 1),
    detectLanguage(text, 1), estimateDifficulty(text, 1), classifyPacing(text, 1),
    detectPov(text, 1), classifyTimeOfDay(text, 1), classifySeason(text, 1),
    classifySetting(text, 1), classifyNpcMood(text, 1), classifyWeather(text, 1),
    classifyPunctuation(text, 1), estimateAgeRating(text, 1), pickSfxPack(text, 1),
    pickTheme(text, 1), classifyFoodMood(text, 1), recommendBooks(text, 2),
    generatePalette(text), generateGradient(text), predictAmbientMix(text),
    predictFontStyle(text),
  ]);
  return {
    text,
    sentiment: sentiment[0], emotion: emotion[0], intent: intent[0], genre: genre[0],
    trope: trope[0], safety: safety[0], language: language[0], difficulty: difficulty[0],
    pacing: pacing[0], pov: pov[0], timeofday: timeofday[0], season: season[0],
    setting: setting[0], npcmood: npcmood[0], weather: weather[0], punctuation: punctuation[0],
    agerating: agerating[0], sfxpick: sfxpick[0], themepick: themepick[0], foodmood: foodmood[0],
    recommend, palette, gradient, ambientmix, fontstyle,
  };
}

// ---------------- Execution Planner (Packs 2, 3 & 4) ----------------
export async function omniPlan(prompt) {
  const [
    routes, llmModel, queryIntent, budget, weights,
    toolChoice, searchScope, responseLen, summarizeStyle,
    citationStyle, deviceTier, cachePolicy, safety, domainTopic,
    voiceTone, ttsProsody,
  ] = await Promise.all([
    routePrompt(prompt, 3),
    pickBestLLM(prompt),
    classifyQueryIntentNN(prompt, 1),
    predictAgentBudget(prompt),
    predictAgentWeights(prompt),
    pickToolChoice(prompt, 1),
    pickSearchScope(prompt, 1),
    pickResponseLen(prompt, 1),
    pickSummarizeStyle(prompt, 1),
    pickCitationStyle(prompt, 1),
    recommendDeviceTier(prompt, 1),
    pickCachePolicy(prompt, 1),
    classifySafety(prompt, 1),
    classifyDomainTopic(prompt, 1),
    pickVoiceTone(prompt, 1),
    predictTtsProsody(prompt),
  ]);
  const pipeline = ["safety-check", "memory-recall"];
  if (weights.search >= 0.55) pipeline.push(`search:${searchScope[0]?.label || "local"}`);
  if (toolChoice[0]?.label) pipeline.push(`tool:${toolChoice[0].label}`);
  pipeline.push(`route:${routes[0]?.route || "chat"}`, `llm:${llmModel}`);
  if (weights.verify >= 0.55) pipeline.push("cross-modal-verify");
  pipeline.push("tts-prosody");
  return {
    version: "kitsune-omni-pro-v6",
    prompt,
    routes,
    primaryRoute: routes[0]?.route || "chat",
    llmModel,
    pipeline,
    queryIntent: queryIntent[0],
    domainTopic: domainTopic[0],
    safety: safety[0],
    budget,
    weights,
    toolChoice: toolChoice[0],
    searchScope: searchScope[0],
    responseLen: responseLen[0],
    summarizeStyle: summarizeStyle[0],
    citationStyle: citationStyle[0],
    deviceTier: deviceTier[0],
    cachePolicy: cachePolicy[0],
    voiceTone: voiceTone[0],
    ttsProsody,
  };
}

// ---------------- Deep Unified Analysis (Core + Packs 2/3/4) ----------------
export async function omniDeepAnalyze(text) {
  const [
    core,
    queryIntent, writingStyle, charRole, dialogueAct, codeLang, mathType,
    studyMode, mangaPanel, musicKey, cameraAngle, lighting, sceneScore, agentBudget,
    plotArc, conflictType, endingType, voiceTone, sfxTrigger, domainTopic,
    bookLength, chapterHook, mangaSfx, colorHarmony, ttsProsody,
    artMedium, artEra, biome, architecture, creature, plant,
    instrument, tempoFeel, dialogueTone, humorType, magicElement,
    paletteTemp, agentWeights,
  ] = await Promise.all([
    omniAnalyze(text),
    classifyQueryIntentNN(text, 1), detectWritingStyle(text, 1), classifyCharacterRole(text, 1),
    classifyDialogueAct(text, 1), detectCodeLang(text, 1), classifyMathType(text, 1),
    pickStudyMode(text, 1), classifyMangaPanel(text, 1), pickMusicKey(text, 1),
    pickCameraAngle(text, 1), pickLighting(text, 1), scoreSceneAesthetics(text), predictAgentBudget(text),
    classifyPlotArc(text, 1), classifyConflictType(text, 1), classifyEndingType(text, 1),
    pickVoiceTone(text, 1), detectSfxTrigger(text, 1), classifyDomainTopic(text, 1),
    estimateBookLength(text, 1), classifyChapterHook(text, 1), pickMangaSfx(text, 1),
    pickColorHarmony(text, 1), predictTtsProsody(text),
    classifyArtMedium(text, 1), classifyArtEra(text, 1), classifyBiome(text, 1),
    classifyArchitecture(text, 1), classifyCreature(text, 1), classifyPlant(text, 1),
    classifyInstrument(text, 1), classifyTempoFeel(text, 1), classifyDialogueTone(text, 1),
    classifyHumorType(text, 1), classifyMagicElement(text, 1),
    predictPaletteTemp(text), predictAgentWeights(text),
  ]);
  return {
    ...core,
    intelligence: {
      queryIntent: queryIntent[0], writingStyle: writingStyle[0], characterRole: charRole[0],
      dialogueAct: dialogueAct[0], codeLang: codeLang[0], mathType: mathType[0],
      studyMode: studyMode[0], domainTopic: domainTopic[0], agentBudget, agentWeights,
    },
    narrative: {
      plotArc: plotArc[0], conflictType: conflictType[0], endingType: endingType[0],
      bookLength: bookLength[0], chapterHook: chapterHook[0], dialogueTone: dialogueTone[0],
      humorType: humorType[0], magicElement: magicElement[0],
    },
    direction: {
      mangaPanel: mangaPanel[0], mangaSfx: mangaSfx[0], cameraAngle: cameraAngle[0],
      lighting: lighting[0], artMedium: artMedium[0], artEra: artEra[0],
      biome: biome[0], architecture: architecture[0], creature: creature[0], plant: plant[0],
      musicKey: musicKey[0], instrument: instrument[0], tempoFeel: tempoFeel[0],
      colorHarmony: colorHarmony[0], sfxTrigger: sfxTrigger[0],
      voiceTone: voiceTone[0], ttsProsody, sceneScore, paletteTemp,
    },
  };
}

// ---------------- Context-Aware Full Multi-Modal Creation ----------------
export async function omniCreate(prompt, { pro = false, llmModel, maxTokens = 48, verify = true, candidates = 3 } = {}) {
  const [
    analysis, chosenLLM,
    cameraAngle, lighting, artMedium, artEra, biome,
    musicKey, instrument, tempoFeel, colorHarmony, mangaSfx,
    sceneScore, paletteTemp, voiceTone, ttsProsody,
  ] = await Promise.all([
    omniAnalyze(prompt),
    pickBestLLM(prompt, llmModel),
    pickCameraAngle(prompt, 1),
    pickLighting(prompt, 1),
    classifyArtMedium(prompt, 1),
    classifyArtEra(prompt, 1),
    classifyBiome(prompt, 1),
    pickMusicKey(prompt, 1),
    classifyInstrument(prompt, 1),
    classifyTempoFeel(prompt, 1),
    pickColorHarmony(prompt, 1),
    pickMangaSfx(prompt, 1),
    scoreSceneAesthetics(prompt),
    predictPaletteTemp(prompt),
    pickVoiceTone(prompt, 1),
    predictTtsProsody(prompt),
  ]);
  const imgModel = pro ? "kitsune-image-pro" : "kitsune-image";
  const audModel = pro ? "kitsune-audio-pro" : "kitsune-audio";
  const musicMood = pickMusicMood(prompt, analysis);
  const sfxPrompt = analysis.sfxpick?.label ? `${analysis.sfxpick.label} success` : prompt;
  const [chatRes, imageWrap, audio, melody] = await Promise.all([
    omniChat(prompt, { llmModel: chosenLLM, candidates, maxTokens }),
    (!pro && verify)
      ? omniGenerateVerifiedImage(prompt, { model: imgModel, minConfidence: 0.7, maxAttempts: 2 })
      : generateImage(prompt, { model: imgModel, steps: 12, guidance: 2.0, noiseScale: 0.0 }).then((result) => ({ result, verification: null, attempts: 1, selfCorrected: false })),
    generateAudio(sfxPrompt, { model: audModel, steps: 12, guidance: 2.0, noiseScale: 0.0 }),
    generateMelody(musicMood, { seed: 42 }),
  ]);
  const image = imageWrap.result;
  const color = await dominantColorName(image.pixels);
  const verification = verify ? {
    image: imageWrap.verification || (await verifyImage(image)),
    imageAttempts: imageWrap.attempts,
    imageSelfCorrected: imageWrap.selfCorrected,
    imageColor: color,
    audio: await verifyAudio(audio),
    audioPromptUsed: sfxPrompt,
    musicMoodUsed: musicMood,
    llmModelUsed: chosenLLM,
    textScore: chatRes.score,
    textTone: chatRes.tone,
    textSafety: chatRes.safety,
  } : null;
  return {
    model: "kitsune-omni-pro-v6",
    prompt,
    context: {
      sentiment: analysis.sentiment.label,
      emotion: analysis.emotion.label,
      genre: analysis.genre.label,
      setting: analysis.setting.label,
      season: analysis.season.label,
      weather: analysis.weather.label,
      themepick: analysis.themepick.label,
      sfxpick: analysis.sfxpick.label,
    },
    direction: {
      cameraAngle: cameraAngle[0],
      lighting: lighting[0],
      artMedium: artMedium[0],
      artEra: artEra[0],
      biome: biome[0],
      musicKey: musicKey[0],
      instrument: instrument[0],
      tempoFeel: tempoFeel[0],
      colorHarmony: colorHarmony[0],
      mangaSfx: mangaSfx[0],
      voiceTone: voiceTone[0],
      ttsProsody,
      sceneScore,
      paletteTemp,
    },
    text: chatRes.text,
    image,
    audio,
    wavBytes: encodeWav(audio),
    melody,
    palette: analysis.palette,
    gradient: analysis.gradient,
    ambientmix: analysis.ambientmix,
    fontstyle: analysis.fontstyle,
    recommend: analysis.recommend,
    verification,
  };
}

async function runSingleRoute(route, prompt, opts) {
  if (route === "image") {
    const v = await omniGenerateVerifiedImage(prompt, { model: "kitsune-image", minConfidence: 0.65, maxAttempts: opts.verify === false ? 1 : 2 });
    return { route, result: v.result, verification: v.verification, attempts: v.attempts, selfCorrected: v.selfCorrected };
  }
  if (route === "image_pro") return { route, result: await generateImage(prompt, { model: "kitsune-image-pro" }) };
  if (route === "audio") { const r = await generateAudio(prompt, { model: "kitsune-audio" }); return { route, result: r, verification: opts.verify !== false ? await verifyAudio(r) : null }; }
  if (route === "audio_pro") return { route, result: await generateAudio(prompt, { model: "kitsune-audio-pro" }) };
  if (route === "music") return { route, result: await generateMelody(prompt) };
  if (route === "palette") return { route, result: await generatePalette(prompt) };
  if (route === "gradient") return { route, result: await generateGradient(prompt) };
  if (route === "ambient") return { route, result: await predictAmbientMix(prompt) };
  if (route === "recommend") return { route, result: await recommendBooks(prompt, 3) };
  if (route === "analyze") return { route, result: await omniDeepAnalyze(prompt) };
  if (route === "plan") return { route, result: await omniPlan(prompt) };
  if (route === "scene") return { route, result: await omniCreate(prompt, opts) };
  const llmModel = await pickBestLLM(prompt, opts.llmModel);
  const chat = await omniChat(prompt, { llmModel, candidates: opts.candidates || 3, maxTokens: opts.maxTokens || 48 });
  return { route: "chat", llmModel, result: chat.text, score: chat.score, tone: chat.tone, safety: chat.safety, voiceTone: chat.voiceTone, ttsProsody: chat.ttsProsody, memoryHits: chat.memoryHits };
}

// ---------------- Smart Single Entry Point ----------------
export async function omni(input, opts = {}) {
  const t0 = Date.now();
  if (typeof input === "object" && input !== null) {
    if (input.pixels) {
      const vision = await classifyImage(input.pixels, { topK: 3 });
      let style = null;
      if (input.pixels.length === 32 * 32 * 4) style = (await classifyIconStyle(imageColorStats16(input.pixels), 1))[0];
      const fused = input.prompt ? await omniChat(input.prompt, { llmModel: await pickBestLLM(input.prompt, opts.llmModel), candidates: opts.candidates || 1, maxTokens: opts.maxTokens || 32 }) : null;
      return { modality: fused ? "image+text" : "image", vision, style, ...(fused ? { reply: fused.text, tone: fused.tone, safety: fused.safety } : {}), elapsedMs: Date.now() - t0 };
    }
    if (input.samples) {
      const feats = extractAudioFeatures(input.samples);
      const [tag, tempo] = await Promise.all([tagAudio(input.samples, 3), classifyBpm(feats, 2)]);
      const fused = input.prompt ? await omniChat(input.prompt, { llmModel: await pickBestLLM(input.prompt, opts.llmModel), candidates: opts.candidates || 1, maxTokens: opts.maxTokens || 32 }) : null;
      return { modality: fused ? "audio+text" : "audio", tag, tempo, ...(fused ? { reply: fused.text, tone: fused.tone, safety: fused.safety } : {}), elapsedMs: Date.now() - t0 };
    }
    if (input.glyph) return { modality: "glyph", ocr: await recognizeGlyph(input.glyph, 3), elapsedMs: Date.now() - t0 };
  }
  const prompt = String(input || "");
  if (opts.route) {
    return { multiIntent: false, forcedRoute: true, confidence: 1.0, ...(await runSingleRoute(opts.route, prompt, opts)), elapsedMs: Date.now() - t0 };
  }
  const parts = splitCompoundPrompt(prompt);
  if (parts.length > 1) {
    const subtasks = await Promise.all(parts.map(async (part) => {
      const [top] = await routePrompt(part, 1);
      return { part, confidence: top.confidence, ...(await runSingleRoute(top.route, part, opts)) };
    }));
    // Deduplicate if all parts mapped to the exact same chat intent
    const distinct = new Set(subtasks.map((s) => s.route));
    if (distinct.size > 1) {
      return {
        multiIntent: true,
        prompt,
        subtasks,
        summary: subtasks.map((s) => `${s.route}(${s.part})`).join(" + "),
        elapsedMs: Date.now() - t0,
      };
    }
  }
  const [top] = await routePrompt(prompt, 1);
  return { multiIntent: false, confidence: top.confidence, ...(await runSingleRoute(top.route, prompt, opts)), elapsedMs: Date.now() - t0 };
}

export {
  loadKitsuneLLM, loadKitsuneImage, loadKitsuneAudio, loadKitsuneVision,
  loadKitsuneMusic, loadKitsuneEmbed, embedText, cosineSimilarity, rankBySimilarity,
  classifyImage, generateImage, generateAudio, generateMelody, encodeWav,
  upscaleImage16to32, denoiseImage16, classifyIconStyle, nameColor,
  classifyQuestType, classifyItemRarity,
  // Pack-2
  classifyQueryIntentNN, scoreSourceTrust, checkFactRelation, pickSummarizeStyle,
  detectWritingStyle, classifyCharacterRole, classifyDialogueAct, detectCodeLang,
  classifyMathType, pickStudyMode, classifyMangaPanel, pickMusicKey,
  pickCameraAngle, pickLighting, scoreSceneAesthetics, predictAgentBudget,
  // Pack-3
  classifyPlotArc, classifyConflictType, classifyEndingType, pickVoiceTone,
  detectSfxTrigger, recommendDeviceTier, classifyErrorType, classifyTaskPriority,
  classifyEmailIntent, classifyDomainTopic, estimateBookLength, classifyChapterHook,
  pickMangaSfx, pickColorHarmony, predictTtsProsody, predictReadingPlan,
  // Pack-4
  classifyArtMedium, classifyArtEra, classifyBiome, classifyArchitecture,
  classifyCreature, classifyPlant, classifyDrink, classifySnack,
  classifyInstrument, classifyTempoFeel, classifyDialogueTone, classifyHumorType,
  classifyMysteryClue, classifyMagicElement, pickUiLayout, pickNotification,
  pickAccessibility, pickSearchScope, pickCitationStyle, pickCachePolicy,
  pickResponseLen, pickToolChoice, predictPaletteTemp, predictAgentWeights,
};
