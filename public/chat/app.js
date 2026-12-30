// Kitsune Chat — Deep Local Omni AI Workbench
// Powered by the exact same local browser-native Kitsune neural models:
//   - LLMs (10K → 100M) via /js/kitsune-llm.js
//   - KOM2 Omni Router, Best-of-N, Deep Analysis, Planner, Image, Audio, Music, Memory via /js/kitsune-omni.js
//   - Multi-step cited Web Research via /js/kitsune-agent-search.js

import { KITSUNE_MODELS, generate as llmGenerate, formatChatPrompt, loadKitsuneLLM } from "/js/kitsune-llm.js";
import {
  OMNI_CATALOG, routePrompt, pickBestLLM, scoreResponse, omniChat,
  omniAnalyze, omniDeepAnalyze, omniPlan, omniCreate, omniGenerateVerifiedImage,
  omniExplainImage, omniExplainAudio, omniStats, omniSelfTest, omniWarmup, omni, remember, recallMemory, clearMemory,
  loadKitsuneEmbed, generateImage, generateAudio, generateMelody, encodeWav,
  verifyImage, verifyAudio, dominantColorName,
} from "/js/kitsune-omni.js";
import { deepAgentSearch } from "/js/kitsune-agent-search.js";
import { KITSUNE_IMAGE_MODELS, splitSpriteSheetFrames } from "/js/kitsune-image.js";
import { KITSUNE_AUDIO_MODELS } from "/js/kitsune-audio.js";
import {
  esc, fmtNum, fmtPct, drawPixelsToCanvas, drawWaveform, drawPianoRoll,
  playMelody, playWavBytes, downloadBlob, speakWithProsody,
  renderCandidatesHtml, renderPlanHtml, renderAnalysisHtml, renderPaletteHtml, renderSearchHtml,
} from "/chat/render.js";

// Only list models whose .bin weights exist on disk (skip missing kitsune-1k)
const AVAILABLE_LLM_IDS = [
  "kitsune-10k", "kitsune-50k", "kitsune-100k", "kitsune-500k",
  "kitsune-1m", "kitsune-2m", "kitsune-3m", "kitsune-5m",
  "kitsune-7m", "kitsune-10m", "kitsune-25m", "kitsune-50m", "kitsune-100m",
].filter((id) => KITSUNE_MODELS[id]);

const STORE_THREADS = "kitsuneChat.threads.v1";
const STORE_PARAMS = "kitsuneChat.params.v1";
const STORE_MEMORY = "kitsuneChat.memory.v1";
const STORE_ARENA = "kitsuneChat.arenaStats.v1";
const STORE_TEMPLATES = "kitsuneChat.templates.v1";

const DEFAULT_TEMPLATES = [
  { id: "t-lore", title: "World Lore Entry", mode: "chat", body: "Describe a quiet lantern-lit district in Saltwick and its local legend." },
  { id: "t-scene", title: "Cozy Multi-Modal Scene", mode: "scene", body: "Rainy cedar tea shop at dusk with warm amber lanterns and soft rain." },
  { id: "t-plan", title: "Research Architecture Plan", mode: "plan", body: "Plan a cited technical comparison of int8 quantized local transformers vs cloud LLMs." },
  { id: "t-analyze", title: "50-Model Narrative Audit", mode: "analyze", body: "At midnight the harbor bell rang twice through the silver fog while Kitsu unlocked the iron chartroom." },
  { id: "t-image", title: "Pixel Relic Icon", mode: "image", body: "glowing jade fox talisman icon with gold rim" },
  { id: "t-search", title: "Cited Web Brief", mode: "search", body: "Compare RoPE positional embeddings and ALiBi for long-context transformers" },
];

const PERSONAS = [
  { id: "default", name: "Balanced Omni", system: "" },
  { id: "sage", name: "Fox Sage (Warm & Mythic)", system: "Speak warmly like a thoughtful lantern-keeper sage." },
  { id: "coder", name: "Code Architect", system: "Be precise, technical, and structured." },
  { id: "analyst", name: "Research Analyst", system: "Compare evidence, cite tradeoffs, stay objective." },
  { id: "story", name: "Storyteller", system: "Use vivid sensory detail and concise narrative beats." },
  { id: "critic", name: "Critical Reviewer", system: "Spot weak assumptions and offer concrete fixes." },
  { id: "concise", name: "Ultra-Concise", system: "Answer briefly in 1–2 direct sentences." },
];

const DEFAULT_PARAMS = {
  persona: "default",
  systemNote: "",
  model: "auto",
  temperature: 0.70,
  topK: 32,
  topP: 0.90,
  repetitionPenalty: 1.15,
  maxTokens: 88,
  candidates: 3,
  pro: false,
  verify: true,
  preflight: true,
  useContext: true,
  useRag: true,
};

const SLASH_COMMANDS = [
  { cmd: "/auto", mode: "auto", desc: "Let KOM2 Omni Router pick the best pipeline" },
  { cmd: "/chat", mode: "chat", desc: "Direct streaming causal LLM reply" },
  { cmd: "/rerank", mode: "rerank", desc: "Generate N candidates and rerank with kitsune-embed" },
  { cmd: "/analyze", mode: "analyze", desc: "Run 50+ neural analyzers (Core + Packs 2/3/4)" },
  { cmd: "/plan", mode: "plan", desc: "Build an execution plan, budget & agent weights" },
  { cmd: "/image", mode: "image", desc: "Generate a local flow-matching image (32/64px)" },
  { cmd: "/image-pro", mode: "image", pro: true, desc: "Generate a 64×64 Kitsune Image Pro asset" },
  { cmd: "/audio", mode: "audio", desc: "Generate a local SFX waveform with verification" },
  { cmd: "/audio-pro", mode: "audio", pro: true, desc: "Generate 16kHz Kitsune Audio Pro waveform" },
  { cmd: "/music", mode: "music", desc: "Compose a 16-note symbolic melody & piano roll" },
  { cmd: "/palette", mode: "palette", desc: "Generate a harmonious color palette & gradient" },
  { cmd: "/scene", mode: "scene", desc: "Full multi-modal scene (text + image + audio + melody)" },
  { cmd: "/search", mode: "search", desc: "Multi-step cited web research via Kitsune Search" },
  { cmd: "/warmup", action: "warmup", desc: "Preload KOM2 router and core analyzer weights" },
  { cmd: "/arena", action: "arena", desc: "Toggle side-by-side LLM comparison arena" },
  { cmd: "/clear", action: "new", desc: "Start a fresh conversation thread" },
];

const STARTERS = [
  { tag: "Auto · Multi-Modal", mode: "auto", title: "Full creative prompt", desc: "Draw a cozy lantern fox, play a rainy melody, and recommend a book.", prompt: "draw a cozy lantern fox, play a rainy melody, and recommend a book" },
  { tag: "Best-of-N", mode: "rerank", title: "Reranked Kitsune chat", desc: "Sample multiple temperatures and pick the highest-scoring reply.", prompt: "Tell me about Kitsu and the lantern harbor in Saltwick" },
  { tag: "Deep Analyze", mode: "analyze", title: "50-model neural breakdown", desc: "Inspect sentiment, genre, biome, lighting, code lang, and prosody.", prompt: "A quiet rainy night in a cedar tea shop while solving a cryptic harbor mystery" },
  { tag: "Planner", mode: "plan", title: "Omni execution planner", desc: "See chosen LLM tier, safety gate, search scope, and agent weights.", prompt: "plan a deep research summary comparing local tiny transformers with citations" },
  { tag: "Image Gen", mode: "image", title: "Local flow-matching art", desc: "Synthesize an icon right in JS with Vision & color verification.", prompt: "glowing amber fox lantern icon at twilight" },
  { tag: "Web Search", mode: "search", title: "Cited agent research", desc: "Parallel multi-query retrieval with authority scoring & citations.", prompt: "what is reciprocal rank fusion in search" },
];

// ---------- State ----------
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

let params = loadJson(STORE_PARAMS, { ...DEFAULT_PARAMS });
let threads = loadJson(STORE_THREADS, []);
let activeThreadId = null;
let mode = "auto";
let arenaMode = false;
let busy = false;
let abortCtrl = null;
let slashIndex = 0;
let lastMedia = new Map(); // msgId -> ephemeral binary/pixel/audio payloads
let preflightTimer = null;
let pendingImage = null; // { width: 32, height: 32, pixels: Uint8ClampedArray, name: string }
let pendingAudio = null; // { samples: Float32Array, sampleRate: number, name: string }
let cmdkIndex = 0;
let arenaStats = loadJson(STORE_ARENA, {});
let customTemplates = loadJson(STORE_TEMPLATES, []);

function loadJson(k, fb) {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : fb;
  } catch {
    return fb;
  }
}
function saveJson(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch { /* quota */ }
}
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

function activeThread() {
  let t = threads.find((x) => x.id === activeThreadId);
  if (!t) {
    t = createThread();
  }
  return t;
}

function createThread(title = "New conversation", messages = [], isBranch = false) {
  const t = { id: uid(), title, messages, updatedAt: Date.now(), isBranch };
  threads.unshift(t);
  activeThreadId = t.id;
  saveThreads();
  renderThreadList();
  renderActiveThread();
  return t;
}

function saveThreads() {
  saveJson(STORE_THREADS, threads.slice(0, 60));
}

function toast(msg, ms = 2200) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, ms);
}

function setStatus(label, state = "idle") {
  $("#engine-label").textContent = label;
  const dot = $("#engine-dot");
  dot.className = "dot" + (state === "busy" ? " busy" : state === "err" ? " err" : "");
}

// ---------- Init Controls ----------
const FAMILY_LABELS = {
  router: "Routers (KOM2 / KOM1)",
  llm: "Language Models (Causal LLMs)",
  image: "Image Generation",
  audio: "Audio Generation",
  vision: "Vision & Image Enhancement",
  musicAndAudioAnalysis: "Music & Audio Analysis",
  nlpAndSafety: "NLP, Safety & Embeddings",
  worldAndDesign: "World, Style & Design",
  pack2Intelligence: "Pack 2 — Intelligence & Routing",
  pack3NarrativeAndOps: "Pack 3 — Narrative & Ops",
  pack4CreativeAndAgent: "Pack 4 — Creative & Agent",
};

const ALL_LOCAL_MODELS = Object.entries(OMNI_CATALOG).flatMap(([family, ids]) =>
  ids
    .filter((id) => id !== "kitsune-1k")
    .map((id) => ({ id, family, llm: KITSUNE_MODELS[id] || null }))
);

function findModelEntry(id) {
  return ALL_LOCAL_MODELS.find((m) => m.id === id) || null;
}

function buildGroupedModelOptions(filter = "") {
  const q = filter.trim().toLowerCase();
  const autoOpt = !q || "auto tier 100k 1m 5m".includes(q)
    ? `<option value="auto">Auto Tier (100K / 1M / 5M)</option>`
    : "";
  const groups = Object.entries(OMNI_CATALOG)
    .map(([fam, ids]) => {
      const famLabel = FAMILY_LABELS[fam] || fam;
      const opts = ids
        .filter((id) => id !== "kitsune-1k")
        .filter((id) => {
          if (!q) return true;
          const m = KITSUNE_MODELS[id] || KITSUNE_IMAGE_MODELS[id] || KITSUNE_AUDIO_MODELS[id];
          return `${id} ${m?.name || ""} ${m?.approxMB || ""} ${fam} ${famLabel}`.toLowerCase().includes(q);
        })
        .map((id) => {
          const m = KITSUNE_MODELS[id] || KITSUNE_IMAGE_MODELS[id] || KITSUNE_AUDIO_MODELS[id];
          const label = m ? `${m.name} (${m.approxMB})` : id;
          return `<option value="${esc(id)}">${esc(label)}</option>`;
        })
        .join("");
      return opts ? `<optgroup label="${esc(famLabel)}">${opts}</optgroup>` : "";
    })
    .filter(Boolean)
    .join("");
  return autoOpt + groups || `<option value="${esc(params.model || "auto")}">No models match "${esc(filter)}"</option>`;
}

function getSamplePromptForModel(id) {
  if (id === "kitsune-image-omega") return "sunset ocean horizon glowing sun starry mountain bokeh lantern";
  if (id === "kitsune-audio-omega") return "distant rolling thunder with gentle rain layered ambience";
  if (id === "kitsune-image-colossus") return "glowing amber fox lantern twilight";
  if (id === "kitsune-audio-colossus") return "temple harbor bell bronze ocean rain colossus";
  if (id === "kitsune-image-titan") return "glowing amber fox lantern shrine twilight night indigo";
  if (id === "kitsune-audio-titan") return "temple harbor bell bronze ocean rain long";
  if (id === "kitsune-cinematic") return "amber lantern film harbor twilight cinematic";
  if (id === "kitsune-tileset") return "lantern village dusk tileset atlas";
  if (id === "kitsune-audio-ultra") return "temple harbor bell bronze ocean rain";
  if (id === "kitsune-image-ultra") return "glowing amber fox lantern shrine twilight night indigo";
  if (id === "kitsune-animate-hd") return "fox lantern float";
  if (id === "kitsune-storyboard") return "lantern harbor day cycle dawn noon dusk night storyboard";
  if (id === "kitsune-image-max") return "glowing amber fox lantern shrine at twilight";
  if (id === "kitsune-animate") return "fox lantern float";
  if (id === "kitsune-image" || id === "kitsune-image-pro") return "glowing amber fox lantern icon at twilight";
  if (id === "kitsune-audio" || id === "kitsune-audio-pro") return "gentle rain hitting a wooden window pane";
  if (id === "kitsune-music") return "cozy rainy lantern harbor";
  if (id === "kitsune-palette" || id === "kitsune-gradient") return "autumn cedar tea shop at dusk";
  if (id === "kitsune-recommend") return "cozy harbor mystery with folklore";
  if (id === "kitsune-omni-pro" || id === "kitsune-omni") return "draw a cozy lantern fox, play a rainy melody, and recommend a book";
  if (id === "kitsune-vision" || id === "kitsune-iconstyle" || id === "kitsune-upscale" || id === "kitsune-denoise") return "Attach an image via + or drag-and-drop to inspect it directly";
  if (id === "code-lang") return "export async function fetchData(url) { return (await fetch(url)).json(); }";
  if (id === "math-type") return "integrate x^2 sin(x) dx from 0 to pi";
  if (id === "factcheck" || id === "source-trust") return "Compare peer-reviewed benchmarks for int8 quantized transformers";
  if (KITSUNE_MODELS[id] || id === "auto") return "Tell me about Kitsu and the lantern harbor in Saltwick";
  return "A quiet rainy night in a cedar tea shop while solving a cryptic harbor mystery";
}

function populateModelSelects() {
  const llmOptHtml = AVAILABLE_LLM_IDS.map((id) => {
    const m = KITSUNE_MODELS[id];
    return `<option value="${esc(id)}">${esc(m.name)} (${esc(m.approxMB)})</option>`;
  }).join("");

  $("#param-model").innerHTML = buildGroupedModelOptions("");
  $("#arena-model-a").innerHTML = llmOptHtml;
  $("#arena-model-b").innerHTML = llmOptHtml;

  const current = params.model || "auto";
  $("#param-model").value = current === "auto" || findModelEntry(current) ? current : "auto";
  $("#arena-model-a").value = "kitsune-100k";
  $("#arena-model-b").value = "kitsune-1m";
  updateModelInfoText();
}

function updateModelInfoText() {
  const val = $("#param-model").value;
  if (val === "auto") {
    $("#model-info-text").textContent = `Auto chooses 100K / 1M / 5M via difficulty. ${ALL_LOCAL_MODELS.length} local models in selector.`;
    $("#badge-model").textContent = "Auto LLM";
    return;
  }
  const m = KITSUNE_MODELS[val];
  if (m) {
    $("#model-info-text").textContent = `${m.params.toLocaleString()} params · ${m.approxMB} int8 quantized · causal RoPE/SwiGLU Transformer.`;
    $("#badge-model").textContent = m.name;
    return;
  }
  const im = KITSUNE_IMAGE_MODELS[val];
  if (im) {
    $("#model-info-text").textContent = `${im.imgSize}×${im.imgSize} RGB${im.frames ? ` (${im.frames}×${im.frameSize}px)` : ""} · ${im.approxMB} int8 flow-matching.`;
    $("#badge-model").textContent = im.name;
    return;
  }
  const am = KITSUNE_AUDIO_MODELS[val];
  if (am) {
    $("#model-info-text").textContent = `${am.sampleRate / 1000}kHz × ${am.durationSec.toFixed(2)}s · ${am.approxMB} int8 flow-matching.`;
    $("#badge-model").textContent = am.name;
    return;
  }
  const entry = findModelEntry(val);
  $("#model-info-text").textContent = entry
    ? `Local specialized model (${FAMILY_LABELS[entry.family] || entry.family}). Selecting auto-switches to its matching mode.`
    : `${val} (local model)`;
  $("#badge-model").textContent = val;
}

function applySelectedModelMode(val) {
  if (val === "auto") return;
  if (KITSUNE_MODELS[val]) {
    if (mode !== "chat" && mode !== "rerank" && mode !== "auto") setMode("chat");
    return;
  }
  if (val === "kitsune-omni-pro" || val === "kitsune-omni") { setMode("auto"); return; }
  if (val === "kitsune-image" || val === "kitsune-image-pro" || val === "kitsune-image-max" || val === "kitsune-image-ultra" || val === "kitsune-image-titan" || val === "kitsune-image-colossus" || val === "kitsune-image-omega" || val === "kitsune-animate" || val === "kitsune-animate-hd" || val === "kitsune-storyboard" || val === "kitsune-cinematic" || val === "kitsune-tileset") {
    params.pro = val === "kitsune-image-pro" || val === "kitsune-image-max" || val === "kitsune-image-ultra" || val === "kitsune-image-titan" || val === "kitsune-image-colossus" || val === "kitsune-image-omega";
    if ($("#param-pro")) $("#param-pro").checked = params.pro;
    setMode("image");
    return;
  }
  if (val === "kitsune-audio" || val === "kitsune-audio-pro" || val === "kitsune-audio-ultra" || val === "kitsune-audio-titan" || val === "kitsune-audio-colossus" || val === "kitsune-audio-omega") {
    params.pro = val === "kitsune-audio-pro" || val === "kitsune-audio-ultra" || val === "kitsune-audio-titan" || val === "kitsune-audio-colossus" || val === "kitsune-audio-omega";
    if ($("#param-pro")) $("#param-pro").checked = params.pro;
    setMode("audio");
    return;
  }
  if (val === "kitsune-music") { setMode("music"); return; }
  if (val === "kitsune-palette" || val === "kitsune-gradient") { setMode("palette"); return; }
  setMode("analyze");
}

function syncParamsUI() {
  if ($("#param-persona")) {
    $("#param-persona").innerHTML = PERSONAS.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("");
    $("#param-persona").value = params.persona || "default";
  }
  if ($("#param-system")) $("#param-system").value = params.systemNote || "";
  $("#param-model").value = params.model || "auto";
  $("#param-temp").value = params.temperature;
  $("#val-temp").textContent = fmtNum(params.temperature, 2);
  $("#param-topk").value = params.topK;
  $("#val-topk").textContent = String(params.topK);
  $("#param-topp").value = params.topP;
  $("#val-topp").textContent = fmtNum(params.topP, 2);
  $("#param-rep").value = params.repetitionPenalty;
  $("#val-rep").textContent = fmtNum(params.repetitionPenalty, 2);
  $("#param-maxtok").value = params.maxTokens;
  $("#val-maxtok").textContent = String(params.maxTokens);
  $("#param-candidates").value = params.candidates;
  $("#val-candidates").textContent = String(params.candidates);
  $("#param-pro").checked = Boolean(params.pro);
  $("#param-verify").checked = Boolean(params.verify);
  $("#param-preflight").checked = Boolean(params.preflight);
  $("#param-context").checked = Boolean(params.useContext);
  if ($("#param-rag")) $("#param-rag").checked = params.useRag !== false;
  updateModelInfoText();
}

function bindParams() {
  const save = () => saveJson(STORE_PARAMS, params);
  if ($("#param-persona")) {
    $("#param-persona").onchange = (e) => {
      params.persona = e.target.value;
      const p = PERSONAS.find((x) => x.id === params.persona);
      if (p && !params.systemNote) {
        $("#param-system").value = p.system;
        params.systemNote = p.system;
      }
      save();
      toast(`Persona: ${p?.name || params.persona}`);
    };
  }
  if ($("#param-system")) {
    $("#param-system").oninput = (e) => { params.systemNote = e.target.value; save(); };
  }
  $("#param-model").onchange = (e) => {
    params.model = e.target.value;
    applySelectedModelMode(params.model);
    updateModelInfoText();
    save();
  };
  if ($("#param-model-filter")) {
    $("#param-model-filter").oninput = (e) => {
      const prev = $("#param-model").value;
      $("#param-model").innerHTML = buildGroupedModelOptions(e.target.value);
      const stillThere = [...$("#param-model").options].some((o) => o.value === prev);
      if (stillThere) $("#param-model").value = prev;
    };
  }
  if ($("#btn-run-model-sample")) {
    $("#btn-run-model-sample").onclick = () => {
      const sel = $("#param-model").value || "auto";
      applySelectedModelMode(sel);
      const sample = getSamplePromptForModel(sel);
      handleSend(sample, mode);
    };
  }
  const bindRange = (id, key, valId, fmt) => {
    $(id).oninput = (e) => {
      params[key] = Number(e.target.value);
      $(valId).textContent = fmt(params[key]);
      save();
    };
  };
  bindRange("#param-temp", "temperature", "#val-temp", (v) => fmtNum(v, 2));
  bindRange("#param-topk", "topK", "#val-topk", String);
  bindRange("#param-topp", "topP", "#val-topp", (v) => fmtNum(v, 2));
  bindRange("#param-rep", "repetitionPenalty", "#val-rep", (v) => fmtNum(v, 2));
  bindRange("#param-maxtok", "maxTokens", "#val-maxtok", String);
  bindRange("#param-candidates", "candidates", "#val-candidates", String);

  $("#param-pro").onchange = (e) => { params.pro = e.target.checked; save(); };
  $("#param-verify").onchange = (e) => { params.verify = e.target.checked; save(); };
  $("#param-preflight").onchange = (e) => { params.preflight = e.target.checked; save(); };
  $("#param-context").onchange = (e) => { params.useContext = e.target.checked; save(); };
  if ($("#param-rag")) $("#param-rag").onchange = (e) => { params.useRag = e.target.checked; save(); };

  $("#btn-reset-params").onclick = () => {
    params = { ...DEFAULT_PARAMS };
    syncParamsUI();
    save();
    toast("Parameters reset to defaults");
  };
}

function setMode(next) {
  mode = next;
  $$("#mode-pills .pill").forEach((b) => b.classList.toggle("active", b.dataset.mode === next));
  const labelMap = {
    auto: "Auto (Omni)", chat: "Chat", rerank: "Best-of-N", analyze: "Deep Analyze",
    plan: "Plan", image: "Image", audio: "Audio", music: "Music",
    palette: "Palette", scene: "Full Scene", search: "Web Search",
  };
  $("#badge-mode").textContent = labelMap[next] || next;
}

// ---------- Threads ----------
function renderThreadList(filter = "") {
  const q = filter.trim().toLowerCase();
  const list = threads
    .filter((t) => t && (!q || String(t.title || "").toLowerCase().includes(q)))
    .slice()
    .sort((a, b) => (Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))) || ((b.updatedAt || 0) - (a.updatedAt || 0)));
  $("#thread-count").textContent = String(threads.length);
  if (!list.length) {
    $("#thread-list").innerHTML = `<div class="empty-note" style="padding:8px 6px">No conversations match.</div>`;
    return;
  }
  $("#thread-list").innerHTML = list
    .map(
      (t) => `
    <div class="thread-item ${t.id === activeThreadId ? "active" : ""}" data-tid="${esc(t.id)}" role="listitem">
      <div class="thread-meta">
        <div class="thread-name">${t.pinned ? "★ " : ""}${t.isBranch ? "↳ " : ""}${esc(t.title)}</div>
        <div class="thread-sub">${t.messages.length} msgs · ${new Date(t.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
      </div>
      <div class="thread-btns">
        <button class="thread-pin ${t.pinned ? "pinned" : ""}" data-pin-tid="${esc(t.id)}" title="${t.pinned ? "Unpin thread" : "Pin thread"}" aria-label="Pin thread">★</button>
        <button class="thread-del" data-del-tid="${esc(t.id)}" title="Delete thread" aria-label="Delete thread">✕</button>
      </div>
    </div>`
    )
    .join("");
}

function renderWelcome() {
  const cards = STARTERS.map(
    (s, i) => `
    <button type="button" class="starter-card" data-starter="${i}">
      <div class="starter-tag">${esc(s.tag)}</div>
      <div class="starter-title">${esc(s.title)}</div>
      <div class="starter-desc">${esc(s.desc)}</div>
    </button>`
  ).join("");
  return `
    <div class="welcome">
      <div class="welcome-badge" aria-hidden="true">狐</div>
      <h2>Kitsune Chat</h2>
      <p>An in-depth local AI workbench running the exact same Kitsune models right in your browser: causal LLMs (10K–100M), KOM2 Omni Router, Best-of-N reranking, image/audio/music synthesis, semantic memory, and cited research.</p>
      <div class="starter-grid">${cards}</div>
    </div>`;
}

function renderMessageHtml(m) {
  const isUser = m.role === "user";
  const badges = [];
  if (m.model) badges.push(`<span class="chip accent">${esc(m.model)}</span>`);
  if (m.route) badges.push(`<span class="chip teal">${esc(m.route)}</span>`);
  if (m.elapsedMs) badges.push(`<span class="chip subtle">${m.elapsedMs}ms</span>`);
  if (m.tps) badges.push(`<span class="chip subtle">${fmtNum(m.tps, 1)} tok/s</span>`);
  if (m.safety) {
    const cls = m.safety === "unsafe" ? "rose" : "emerald";
    badges.push(`<span class="chip ${cls}">${esc(m.safety)}</span>`);
  }
  if (m.tone) badges.push(`<span class="chip violet">${esc(m.tone)}</span>`);
  if (m.memoryHits > 0) badges.push(`<span class="chip subtle">mem:${m.memoryHits}</span>`);

  const media = lastMedia.get(m.id) || {};
  let rich = "";

  if (m.plan) rich += renderPlanHtml(m.plan);
  if (m.analysis) rich += renderAnalysisHtml(m.analysis);
  if (m.palette || m.gradient) rich += renderPaletteHtml(m.palette, m.gradient);
  if (m.searchResult) rich += renderSearchHtml(m.searchResult);
  if (m.candidates?.length) rich += renderCandidatesHtml(m.candidates);

  if (media.image) {
    const ver = media.imageVer || {};
    const vText = ver.vision?.map((v) => `${v.label} (${fmtPct(v.confidence)})`).join(", ");
    rich += `<div class="rich-block">
      <div class="rich-title"><span>Generated Image · ${media.image.width}×${media.image.height || media.image.width}</span>${media.imageSelfCorrected ? `<span>self-corrected ×${media.imageAttempts}</span>` : ""}</div>
      <div class="img-preview-wrap">
        <canvas data-img-canvas="${esc(m.id)}"></canvas>
        <div class="img-meta">
          ${vText ? `<div class="kv-cell"><span>Vision Verify</span><strong>${esc(vText)}</strong></div>` : ""}
          ${media.imageColor ? `<div class="kv-cell"><span>Dominant Color</span><strong>${esc(media.imageColor.name)} (${esc(media.imageColor.hex)})</strong></div>` : ""}
          ${ver.style?.label ? `<div class="kv-cell"><span>Style</span><strong>${esc(ver.style.label)}</strong></div>` : ""}
          <div class="row-gap">
            <button type="button" class="ghost-btn sm" data-toggle-pixel="${esc(m.id)}">Smooth/Pixel</button>
            <button type="button" class="ghost-btn sm" data-dl-img="${esc(m.id)}">↓ PNG</button>
          </div>
        </div>
      </div>
    </div>`;
  }

  if (media.wavBytes && media.audio) {
    const av = media.audioVer || {};
    rich += `<div class="rich-block audio-card">
      <div class="rich-title"><span>Generated Audio · ${media.audio.sampleRate || 8000} Hz</span><span>${esc(av.timbre?.[0]?.label || "")}</span></div>
      <canvas class="wave-canvas" data-wave-canvas="${esc(m.id)}"></canvas>
      <div class="audio-controls">
        <button type="button" class="btn-primary sm" data-play-wav="${esc(m.id)}">▶ Play WAV</button>
        <button type="button" class="ghost-btn sm" data-dl-wav="${esc(m.id)}">↓ Download .wav</button>
        ${av.tempo?.label ? `<span class="chip subtle">tempo: ${esc(av.tempo.label)}</span>` : ""}
      </div>
    </div>`;
  }

  if (media.melody) {
    rich += `<div class="rich-block audio-card">
      <div class="rich-title"><span>Melody · ${esc(media.melody.mood)} · ${media.melody.bpm} BPM</span><span>${media.melody.notes?.length || 0} notes</span></div>
      <canvas class="wave-canvas" data-roll-canvas="${esc(m.id)}"></canvas>
      <div class="audio-controls">
        <button type="button" class="btn-primary sm" data-play-mel="${esc(m.id)}">▶ Play Melody</button>
        <span class="chip subtle">${esc(media.melody.timbre || "triangle")}</span>
        <span class="chip subtle">${fmtNum(media.melody.totalSec, 1)}s</span>
      </div>
    </div>`;
  }

  if (m.recommend?.length) {
    const list = m.recommend.map((r) => kvChip(`${r.label || r.title || r}`, r.confidence)).join("");
    rich += `<div class="rich-block"><div class="rich-title"><span>Recommended Genres / Books</span></div><div class="chip-grid">${list}</div></div>`;
  }

  if (m.subtasks?.length) {
    rich += m.subtasks
      .map(
        (st) => `
      <div class="multi-subtask">
        <div class="rich-title"><span>Subtask: ${esc(st.route)}</span><span>${fmtPct(st.confidence)}</span></div>
        <div style="font-size:12.5px;color:var(--ink-soft)">${esc(st.part)}</div>
        ${typeof st.result === "string" ? `<div style="margin-top:4px">${esc(st.result)}</div>` : ""}
      </div>`
      )
      .join("");
  }

  const actions = isUser
    ? `<div class="msg-actions">
        <button class="act-btn" data-act="edit" data-id="${esc(m.id)}">edit</button>
        <button class="act-btn" data-act="copy" data-id="${esc(m.id)}">copy</button>
        <button class="act-btn" data-act="branch" data-id="${esc(m.id)}">branch</button>
        <button class="act-btn" data-act="del" data-id="${esc(m.id)}">delete</button>
      </div>`
    : `<div class="msg-actions">
        <button class="act-btn" data-act="copy" data-id="${esc(m.id)}">copy</button>
        <button class="act-btn" data-act="speak" data-id="${esc(m.id)}">speak</button>
        <button class="act-btn" data-act="inspect" data-id="${esc(m.id)}">inspect</button>
        <button class="act-btn" data-act="regen" data-id="${esc(m.id)}">regen</button>
        <button class="act-btn" data-act="branch" data-id="${esc(m.id)}">branch</button>
        <button class="act-btn ${m.rating === 1 ? "active" : ""}" data-act="up" data-id="${esc(m.id)}">↑</button>
        <button class="act-btn down ${m.rating === -1 ? "active" : ""}" data-act="down" data-id="${esc(m.id)}">↓</button>
        <button class="act-btn" data-act="del" data-id="${esc(m.id)}">delete</button>
      </div>`;

  return `
    <article class="msg ${isUser ? "user" : "assistant"}" data-mid="${esc(m.id)}">
      <div class="msg-meta">
        <strong>${isUser ? "You" : "Kitsune"}</strong>
        ${badges.join("")}
      </div>
      <div class="msg-bubble">
        <div class="msg-text ${m.streaming ? "streaming" : ""}">${esc(m.content || (m.streaming ? "" : ""))}</div>
        ${rich}
      </div>
      ${actions}
    </article>`;
}

function kvChip(label, conf) {
  return `<span class="chip violet">${esc(label)}${Number.isFinite(conf) ? ` · ${fmtPct(conf)}` : ""}</span>`;
}

function hydrateCanvases() {
  if (window._kitsuneAnimTimers) {
    window._kitsuneAnimTimers.forEach((id) => clearInterval(id));
  }
  window._kitsuneAnimTimers = [];
  $$("canvas[data-img-canvas]").forEach((c) => {
    const media = lastMedia.get(c.dataset.imgCanvas);
    if (media?.frames?.length >= 2) {
      let fi = 0;
      drawPixelsToCanvas(c, media.frames[0], !media.smooth);
      const t = setInterval(() => {
        if (!c.isConnected) return clearInterval(t);
        fi = (fi + 1) % media.frames.length;
        drawPixelsToCanvas(c, media.frames[fi], !media.smooth);
      }, 220);
      window._kitsuneAnimTimers.push(t);
    } else if (media?.image) {
      drawPixelsToCanvas(c, media.image, !media.smooth);
    }
  });
  $$("canvas[data-wave-canvas]").forEach((c) => {
    const media = lastMedia.get(c.dataset.waveCanvas);
    if (media?.audio?.samples) drawWaveform(c, media.audio.samples);
  });
  $$("canvas[data-roll-canvas]").forEach((c) => {
    const media = lastMedia.get(c.dataset.rollCanvas);
    if (media?.melody) drawPianoRoll(c, media.melody.notes, media.melody.totalSec);
  });
}

function renderActiveThread() {
  const t = activeThread();
  $("#active-thread-title").textContent = t.title;
  $("#badge-branch").hidden = !t.isBranch;
  const box = $("#messages");
  if (!t.messages.length) {
    box.innerHTML = renderWelcome();
    return;
  }
  box.innerHTML = t.messages.map(renderMessageHtml).join("");
  hydrateCanvases();
  scrollToBottom();
}

function scrollToBottom() {
  const vp = $("#chat-viewport");
  vp.scrollTop = vp.scrollHeight;
}

// ---------- Inspector Panels ----------
function renderSignals(routes, analysis, plan) {
  if (routes?.length) {
    $("#sig-routes").innerHTML = routes
      .map(
        (r) => `
      <div class="bar-row">
        <div class="bar-meta"><span>${esc(r.route)}</span><span>${fmtPct(r.confidence)}</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.max(2, (r.confidence || 0) * 100)}%"></div></div>
      </div>`
      )
      .join("");
  }
  if (analysis) {
    const tags = [
      ["sentiment", analysis.sentiment?.label, "accent"],
      ["emotion", analysis.emotion?.label, "violet"],
      ["intent", analysis.intent?.label, "teal"],
      ["safety", analysis.safety?.label, analysis.safety?.label === "unsafe" ? "rose" : "emerald"],
      ["genre", analysis.genre?.label, ""],
      ["diff", analysis.difficulty?.label, ""],
      ["lang", analysis.language?.label, ""],
      ["time", analysis.timeofday?.label, ""],
    ].filter(([, v]) => v);
    $("#sig-core").innerHTML = tags.map(([k, v, c]) => `<span class="chip ${c}">${esc(k)}: ${esc(v)}</span>`).join("");

    const intelRows = [
      ["Query Intent", analysis.intelligence?.queryIntent?.label],
      ["Domain", analysis.intelligence?.domainTopic?.label],
      ["Writing Style", analysis.intelligence?.writingStyle?.label],
      ["Code Lang", analysis.intelligence?.codeLang?.label],
      ["Math Type", analysis.intelligence?.mathType?.label],
      ["Study Mode", analysis.intelligence?.studyMode?.label],
      ["Plot Arc", analysis.narrative?.plotArc?.label],
      ["Voice Tone", analysis.direction?.voiceTone?.label],
      ["Art Medium", analysis.direction?.artMedium?.label],
      ["Biome", analysis.direction?.biome?.label],
    ].filter(([, v]) => v);
    if (intelRows.length) {
      $("#sig-intel").innerHTML = intelRows.map(([k, v]) => `<div class="kv-row"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join("");
    }
  }
  const weights = plan?.weights || analysis?.intelligence?.agentWeights;
  if (weights && typeof weights === "object") {
    $("#sig-budget").innerHTML = Object.entries(weights)
      .filter(([, v]) => Number.isFinite(v))
      .map(
        ([k, v]) => `
      <div class="bar-row">
        <div class="bar-meta"><span>${esc(k)}</span><span>${fmtNum(v, 2)}</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.max(2, Math.min(100, v * 100))}%"></div></div>
      </div>`
      )
      .join("");
  }
}

function renderMemory(query = "") {
  const saved = loadJson(STORE_MEMORY, []);
  let items = [];
  if (query.trim()) {
    try {
      items = recallMemory(query.trim(), 12);
    } catch {
      items = saved.filter((m) => (m.user + " " + m.reply).toLowerCase().includes(query.toLowerCase()));
    }
  } else {
    items = saved.slice().reverse().slice(0, 20);
  }
  $("#memory-count").textContent = `(${saved.length})`;
  if (!items.length) {
    $("#memory-list").innerHTML = `<div class="empty-note">${query ? "No matching memories." : "Send messages to populate local semantic memory."}</div>`;
    return;
  }
  $("#memory-list").innerHTML = items
    .map(
      (m) => `
    <div class="mem-item">
      <div class="mem-item-head">
        <span>${m.ts ? new Date(m.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "mem"}</span>
        ${Number.isFinite(m.score) ? `<span>sim ${fmtPct(m.score)}</span>` : ""}
      </div>
      <div class="mem-q">${esc(m.user)}</div>
      <div class="mem-a">${esc(m.reply)}</div>
    </div>`
    )
    .join("");
}

function persistMemory(userText, replyText) {
  try {
    remember(userText, replyText);
  } catch { /* embed may not be loaded */ }
  const saved = loadJson(STORE_MEMORY, []);
  saved.push({ user: String(userText), reply: String(replyText), ts: Date.now() });
  saveJson(STORE_MEMORY, saved.slice(-64));
  renderMemory($("#memory-query").value);
  refreshModelStats();
}

function refreshModelStats() {
  const st = omniStats();
  $("#omni-version").textContent = st.version;
  $("#stat-total-models").textContent = String(st.totalRegisteredModels);
  $("#stat-router-state").textContent = st.routerLoaded ? "KOM2" : "Cold";
  $("#stat-mem-entries").textContent = String(loadJson(STORE_MEMORY, []).length);
  $("#model-families").innerHTML = Object.entries(st.families)
    .map(([k, v]) => `<div class="fam-row"><span>${esc(k)}</span><strong>${v}</strong></div>`)
    .join("");
}

// ---------- Pre-flight Live Routing ----------
function schedulePreflight(text) {
  clearTimeout(preflightTimer);
  const chip = $("#preflight-chip");
  if (!params.preflight || !text.trim() || text.startsWith("/")) {
    chip.textContent = mode === "auto" ? "auto" : mode;
    return;
  }
  preflightTimer = setTimeout(async () => {
    try {
      const top = await routePrompt(text.trim(), 3);
      chip.textContent = `→ ${top[0].route} ${Math.round(top[0].confidence * 100)}%`;
      renderSignals(top, null, null);
    } catch {
      chip.textContent = "ready";
    }
  }, 240);
}

// ---------- Generation Pipeline ----------
async function handleSend(rawText, overrideMode = null, overridePro = null) {
  const text = String(rawText || "").trim();
  if ((!text && !pendingImage && !pendingAudio) || busy) return;

  // Slash command handling
  if (text.startsWith("/") && !overrideMode) {
    const [cmd, ...rest] = text.split(/\s+/);
    const hit = SLASH_COMMANDS.find((s) => s.cmd === cmd.toLowerCase());
    if (hit) {
      if (hit.action === "warmup") return runWarmup();
      if (hit.action === "arena") return toggleArena();
      if (hit.action === "new") return createThread();
      const arg = rest.join(" ").trim();
      setMode(hit.mode);
      if (!arg) {
        toast(`Switched mode to ${hit.mode}`);
        return;
      }
      return handleSend(arg, hit.mode, Boolean(hit.pro));
    }
  }

  if (arenaMode) return runArenaRound(text);

  const runMode = overrideMode || mode;
  const usePro = overridePro ?? params.pro;
  const t = activeThread();
  if (!t.messages.length && t.title === "New conversation") {
    t.title = text.slice(0, 44) + (text.length > 44 ? "…" : "");
  }

  const userMsg = { id: uid(), role: "user", content: text || (pendingImage ? `[Attached image: ${pendingImage.name}]` : pendingAudio ? `[Attached audio: ${pendingAudio.name}]` : ""), ts: Date.now() };
  t.messages.push(userMsg);
  t.updatedAt = Date.now();

  const aMsg = { id: uid(), role: "assistant", content: "", streaming: true, route: runMode, ts: Date.now() };
  t.messages.push(aMsg);
  saveThreads();
  renderThreadList($("#thread-search").value);
  renderActiveThread();

  busy = true;
  abortCtrl = new AbortController();
  $("#btn-send").disabled = true;
  $("#btn-stop").hidden = false;
  setStatus(`Running ${runMode}…`, "busy");
  const t0 = performance.now();

  try {
    // Handle attached image via Kitsune Vision + Style + ColorName
    if (pendingImage) {
      const imgObj = pendingImage;
      pendingImage = null;
      if ($("#attach-bar")) $("#attach-bar").hidden = true;
      setStatus("Analyzing image with Kitsune Vision…", "busy");
      const exp = await omniExplainImage(imgObj.pixels);
      lastMedia.set(aMsg.id, {
        image: { width: 32, height: 32, pixels: imgObj.pixels },
        imageVer: { vision: exp.vision, style: exp.style },
        imageColor: exp.color,
        smooth: false,
      });
      aMsg.model = "kitsune-vision";
      aMsg.route = "vision";
      aMsg.content = exp.caption;
      if (text) {
        const reply = await omniChat(`${text}\nContext: ${exp.caption}`, { llmModel: params.model === "auto" ? await pickBestLLM(text) : params.model, candidates: 1, maxTokens: params.maxTokens });
        aMsg.content = `${exp.caption}\n\n${reply.text}`;
      }
      persistMemory(text || `[image: ${imgObj.name}]`, aMsg.content);
      aMsg.elapsedMs = Math.round(performance.now() - t0);
      setStatus("Idle · Ready", "idle");
      return;
    }

    // Handle attached audio via Kitsune AudioTag + BPM
    if (pendingAudio) {
      const audObj = pendingAudio;
      pendingAudio = null;
      if ($("#attach-bar")) $("#attach-bar").hidden = true;
      setStatus("Analyzing audio timbre & BPM…", "busy");
      const exp = await omniExplainAudio(audObj.samples);
      const wavBytes = encodeWav({ samples: audObj.samples, sampleRate: audObj.sampleRate });
      lastMedia.set(aMsg.id, {
        audio: { samples: audObj.samples, sampleRate: audObj.sampleRate },
        wavBytes,
        audioVer: { timbre: exp.timbre, tempo: exp.tempo?.[0] },
      });
      aMsg.model = "kitsune-audiotag";
      aMsg.route = "audio-analyze";
      aMsg.content = exp.summary;
      persistMemory(text || `[audio: ${audObj.name}]`, aMsg.content);
      aMsg.elapsedMs = Math.round(performance.now() - t0);
      setStatus("Idle · Ready", "idle");
      return;
    }

    const resolvedLLM = params.model === "auto" || !KITSUNE_MODELS[params.model] ? await pickBestLLM(text) : params.model;

    if (runMode === "chat") {
      aMsg.model = resolvedLLM;
      setStatus(`Loading ${resolvedLLM}…`, "busy");
      const history = params.useContext
        ? t.messages.filter((m) => m.id !== aMsg.id).slice(-4).map((m) => ({ role: m.role, content: m.content }))
        : [{ role: "user", content: text }];
      const sysNote = (params.systemNote || "").trim();
      let ragHits = [];
      if (params.useRag !== false) {
        try {
          ragHits = recallMemory(text, 2).filter((m) => m.score > 0.25);
          aMsg.memoryHits = ragHits.length;
        } catch { /* embed not loaded */ }
      }
      let prompt = formatChatPrompt(history);
      if (sysNote) prompt = `<system>${sysNote.slice(0, 90)}\n${prompt}`;
      else if (ragHits.length) prompt = `<system>note: ${ragHits[0].user.slice(0, 60)}\n${prompt}`;
      let tokCount = 0;
      const out = await llmGenerate(prompt, {
        model: resolvedLLM,
        maxTokens: params.maxTokens,
        temperature: params.temperature,
        topK: params.topK,
        topP: params.topP,
        repetitionPenalty: params.repetitionPenalty,
        signal: abortCtrl.signal,
        onStatus: (s) => setStatus(typeof s === "string" ? s : s?.message || `Running ${resolvedLLM}…`, "busy"),
        onToken: (chunk) => {
          tokCount++;
          aMsg.content += chunk;
          const el = document.querySelector(`[data-mid="${aMsg.id}"] .msg-text`);
          if (el) el.textContent = aMsg.content;
          const secs = (performance.now() - t0) / 1000;
          $("#stream-stats").textContent = `${tokCount} tok · ${fmtNum(tokCount / Math.max(0.01, secs), 1)} tok/s`;
          scrollToBottom();
        },
      });
      aMsg.content = out || aMsg.content || (abortCtrl?.signal?.aborted ? "(Stopped)" : "(empty response)");
      aMsg.tps = tokCount / Math.max(0.01, (performance.now() - t0) / 1000);
      persistMemory(text, aMsg.content);
    } else if (runMode === "rerank") {
      aMsg.model = resolvedLLM;
      setStatus(`Best-of-${params.candidates} on ${resolvedLLM}…`, "busy");
      const res = await omniChat(text, { llmModel: resolvedLLM, candidates: params.candidates, maxTokens: params.maxTokens });
      aMsg.content = res.text || "(empty response)";
      aMsg.candidates = res.candidates;
      aMsg.tone = res.tone?.label;
      aMsg.safety = res.safety?.label;
      aMsg.memoryHits = res.memoryHits;
      persistMemory(text, aMsg.content);
    } else if (runMode === "analyze") {
      setStatus("Running 50+ neural analyzers…", "busy");
      const analysis = await omniDeepAnalyze(text);
      aMsg.analysis = analysis;
      aMsg.model = "omni-deep-analyze";
      aMsg.tone = analysis.sentiment?.label;
      aMsg.safety = analysis.safety?.label;
      aMsg.content = `Analyzed "${text.slice(0, 80)}${text.length > 80 ? "…" : ""}" — ${analysis.sentiment?.label || "?"} / ${analysis.emotion?.label || "?"}, intent: ${analysis.intent?.label || "?"}, safety: ${analysis.safety?.label || "?"}.`;
      renderSignals(null, analysis, null);
    } else if (runMode === "plan") {
      setStatus("Building execution plan…", "busy");
      const plan = await omniPlan(text);
      aMsg.plan = plan;
      aMsg.model = plan.llmModel;
      aMsg.safety = plan.safety?.label;
      aMsg.content = `Planned ${plan.pipeline.length}-step pipeline routed to "${plan.primaryRoute}" using ${plan.llmModel}.`;
      renderSignals(plan.routes, null, plan);
    } else if (runMode === "image") {
      const explicitImg = KITSUNE_IMAGE_MODELS[params.model] ? params.model : null;
      const modelId = explicitImg || (usePro ? "kitsune-image-pro" : "kitsune-image");
      aMsg.model = modelId;
      const sizeLabel =
        modelId === "kitsune-image-omega" ? "256px Omega (204M)" :
        modelId === "kitsune-image-colossus" ? "256px Colossus" :
        modelId === "kitsune-image-titan" ? "192px Titan" :
        modelId === "kitsune-image-ultra" ? "128px Ultra" :
        modelId === "kitsune-animate-hd" ? "4-frame 64px Animate HD" :
        modelId === "kitsune-storyboard" ? "4-panel 64px Storyboard" :
        modelId === "kitsune-image-max" ? "96px Max" :
        modelId === "kitsune-animate" ? "4-frame 32px Animate" :
        modelId === "kitsune-image-pro" ? "64px Pro" : "32px";
      setStatus(`Generating ${sizeLabel}…`, "busy");
      let img, ver = null, attempts = 1, selfCorrected = false;
      if (modelId === "kitsune-image" && params.verify) {
        const w = await omniGenerateVerifiedImage(text, { model: modelId, minConfidence: 0.65, maxAttempts: 2 });
        img = w.result; ver = w.verification; attempts = w.attempts; selfCorrected = w.selfCorrected;
      } else {
        img = await generateImage(text, { model: modelId, steps: 12, guidance: 2.2 });
        if (params.verify && img.width === 32) ver = await verifyImage(img);
      }
      const frames =
        modelId === "kitsune-animate" ? splitSpriteSheetFrames(img, 32) :
        (modelId === "kitsune-animate-hd" || modelId === "kitsune-storyboard" || modelId === "kitsune-cinematic") ? splitSpriteSheetFrames(img, 64) :
        null;
      const color = await dominantColorName(img.pixels).catch(() => null);
      lastMedia.set(aMsg.id, { image: img, frames, imageVer: ver, imageColor: color, imageAttempts: attempts, imageSelfCorrected: selfCorrected, smooth: false });
      aMsg.content = frames
        ? modelId === "kitsune-storyboard" || modelId === "kitsune-cinematic"
          ? `Generated 4-beat 64×64 ${modelId === "kitsune-cinematic" ? "cinematic film reel" : "storyboard"} for "${text}" (packed as 128×128 sheet)${color ? ` · dominant color: ${color.name} (${color.hex})` : ""}.`
          : `Generated ${frames.length}-frame animated ${frames[0].width}×${frames[0].height} sprite for "${text}"${color ? ` · dominant color: ${color.name} (${color.hex})` : ""}.`
        : modelId === "kitsune-tileset"
          ? `Generated 2×2 RPG biome tileset atlas (4×64×64 matched tiles) for "${text}"${color ? ` · dominant color: ${color.name} (${color.hex})` : ""}.`
          : `Rendered ${img.width}×${img.height || img.width} image for "${text}"${color ? ` · dominant color: ${color.name} (${color.hex})` : ""}.`;
    } else if (runMode === "audio") {
      const modelId = params.model === "kitsune-audio-omega" ? "kitsune-audio-omega" : params.model === "kitsune-audio-colossus" ? "kitsune-audio-colossus" : params.model === "kitsune-audio-titan" ? "kitsune-audio-titan" : params.model === "kitsune-audio-ultra" ? "kitsune-audio-ultra" : (usePro ? "kitsune-audio-pro" : "kitsune-audio");
      aMsg.model = modelId;
      const audLabel = modelId === "kitsune-audio-omega" ? "16kHz×6.0s Omega (101M)" : modelId === "kitsune-audio-colossus" ? "16kHz×6.0s Colossus" : modelId === "kitsune-audio-titan" ? "16kHz×3.0s Titan" : modelId === "kitsune-audio-ultra" ? "16kHz×1.5s Ultra" : modelId === "kitsune-audio-pro" ? "16kHz Pro" : "8kHz";
      setStatus(`Synthesizing ${audLabel} audio…`, "busy");
      const audio = await generateAudio(text, { model: modelId, steps: 12, guidance: 2.0 });
      const wavBytes = encodeWav(audio);
      const audioVer = params.verify ? await verifyAudio(audio).catch(() => null) : null;
      lastMedia.set(aMsg.id, { audio, wavBytes, audioVer });
      aMsg.content = `Generated ${audio.sampleRate || 8000} Hz waveform for "${text}"${audioVer?.timbre?.[0]?.label ? ` · timbre: ${audioVer.timbre[0].label}` : ""}.`;
    } else if (runMode === "music") {
      aMsg.model = "kitsune-music";
      setStatus("Composing melody…", "busy");
      const melody = await generateMelody(text);
      lastMedia.set(aMsg.id, { melody });
      aMsg.content = `Composed a ${melody.notes.length}-note "${melody.mood}" melody at ${melody.bpm} BPM (${fmtNum(melody.totalSec, 1)}s).`;
    } else if (runMode === "palette") {
      aMsg.model = "kitsune-palette";
      setStatus("Generating palette & gradient…", "busy");
      const res = await omniAnalyze(text);
      aMsg.palette = res.palette;
      aMsg.gradient = res.gradient;
      aMsg.content = `Generated color palette and gradient for "${text}" (theme: ${res.themepick?.label || "default"}).`;
    } else if (runMode === "scene") {
      aMsg.model = "kitsune-omni-pro-v6";
      setStatus("Creating full multi-modal scene…", "busy");
      const sc = await omniCreate(text, { pro: usePro, llmModel: params.model === "auto" || !KITSUNE_MODELS[params.model] ? undefined : params.model, maxTokens: Math.min(64, params.maxTokens), verify: params.verify, candidates: params.candidates });
      aMsg.content = sc.text || `Created full scene for "${text}".`;
      aMsg.palette = sc.palette;
      aMsg.gradient = sc.gradient;
      aMsg.recommend = sc.recommend;
      aMsg.tone = sc.verification?.textTone?.label;
      aMsg.safety = sc.verification?.textSafety?.label;
      lastMedia.set(aMsg.id, {
        image: sc.image,
        imageVer: sc.verification?.image,
        imageColor: sc.verification?.imageColor,
        imageAttempts: sc.verification?.imageAttempts,
        imageSelfCorrected: sc.verification?.imageSelfCorrected,
        audio: sc.audio,
        wavBytes: sc.wavBytes,
        audioVer: sc.verification?.audio,
        melody: sc.melody,
      });
      persistMemory(text, aMsg.content);
    } else if (runMode === "search") {
      aMsg.model = "kitsune-agent-search-v4";
      setStatus("Searching & synthesizing citations…", "busy");
      const sr = await deepAgentSearch(text, {
        depth: "balanced",
        maxSources: 8,
        maxIterations: 2,
        onStep: (ev) => setStatus(`Search: ${ev.type}…`, "busy"),
      });
      aMsg.searchResult = sr;
      aMsg.content = sr.answer;
      persistMemory(text, aMsg.content);
    } else {
      // Auto (Omni) router
      setStatus("Routing via KOM2 Omni Pro…", "busy");
      const routes = await routePrompt(text, 3);
      renderSignals(routes, null, null);
      const res = await omni(text, {
        llmModel: params.model === "auto" || !KITSUNE_MODELS[params.model] ? undefined : params.model,
        pro: usePro,
        verify: params.verify,
        candidates: params.candidates,
        maxTokens: params.maxTokens,
      });
      aMsg.route = res.multiIntent ? "multi-intent" : res.route;
      aMsg.model = res.llmModel || "kitsune-omni-pro";
      if (res.multiIntent) {
        aMsg.subtasks = res.subtasks;
        aMsg.content = `Executed ${res.subtasks.length} compound subtasks: ${res.summary}`;
        for (const st of res.subtasks) {
          if (st.route === "image" || st.route === "image_pro") {
            const existing = lastMedia.get(aMsg.id) || {};
            lastMedia.set(aMsg.id, { ...existing, image: st.result, imageVer: st.verification, imageAttempts: st.attempts, imageSelfCorrected: st.selfCorrected });
          } else if (st.route === "music") {
            const existing = lastMedia.get(aMsg.id) || {};
            lastMedia.set(aMsg.id, { ...existing, melody: st.result });
          } else if (st.route === "audio" || st.route === "audio_pro") {
            const existing = lastMedia.get(aMsg.id) || {};
            lastMedia.set(aMsg.id, { ...existing, audio: st.result, wavBytes: encodeWav(st.result), audioVer: st.verification });
          } else if (st.route === "recommend") {
            aMsg.recommend = st.result;
          }
        }
      } else if (res.route === "image" || res.route === "image_pro") {
        lastMedia.set(aMsg.id, { image: res.result, imageVer: res.verification, imageAttempts: res.attempts, imageSelfCorrected: res.selfCorrected });
        aMsg.content = `Routed to ${res.route} (${fmtPct(res.confidence)}) and generated ${res.result.width}×${res.result.height || res.result.width} image.`;
      } else if (res.route === "audio" || res.route === "audio_pro") {
        lastMedia.set(aMsg.id, { audio: res.result, wavBytes: encodeWav(res.result), audioVer: res.verification });
        aMsg.content = `Routed to ${res.route} (${fmtPct(res.confidence)}) and synthesized audio.`;
      } else if (res.route === "music") {
        lastMedia.set(aMsg.id, { melody: res.result });
        aMsg.content = `Routed to music (${fmtPct(res.confidence)}) · ${res.result.bpm} BPM "${res.result.mood}" melody.`;
      } else if (res.route === "palette" || res.route === "gradient") {
        aMsg.palette = res.route === "palette" ? res.result : undefined;
        aMsg.gradient = res.route === "gradient" ? res.result : undefined;
        aMsg.content = `Routed to ${res.route} (${fmtPct(res.confidence)}).`;
      } else if (res.route === "analyze") {
        aMsg.analysis = res.result;
        aMsg.content = `Deep analysis complete (${res.result?.sentiment?.label || "?"} / ${res.result?.intent?.label || "?"}).`;
        renderSignals(routes, res.result, null);
      } else if (res.route === "plan") {
        aMsg.plan = res.result;
        aMsg.content = `Execution plan ready (${res.result.pipeline.length} steps).`;
        renderSignals(routes, null, res.result);
      } else if (res.route === "recommend") {
        aMsg.recommend = res.result;
        aMsg.content = `Top book/genre recommendations for "${text}":`;
      } else {
        aMsg.content = typeof res.result === "string" ? res.result : JSON.stringify(res.result, null, 2);
        aMsg.tone = res.tone?.label;
        aMsg.safety = res.safety?.label;
        aMsg.memoryHits = res.memoryHits;
        persistMemory(text, aMsg.content);
      }
    }

    aMsg.elapsedMs = Math.round(performance.now() - t0);
    setStatus("Idle · Ready", "idle");
  } catch (err) {
    if (err?.name === "AbortError") {
      aMsg.content = aMsg.content || "(Stopped)";
      setStatus("Stopped", "idle");
    } else {
      aMsg.content = aMsg.content || `Error: ${err?.message || String(err)}`;
      setStatus("Error", "err");
    }
    aMsg.elapsedMs = Math.round(performance.now() - t0);
  } finally {
    aMsg.streaming = false;
    busy = false;
    abortCtrl = null;
    $("#btn-send").disabled = false;
    $("#btn-stop").hidden = true;
    saveThreads();
    renderThreadList($("#thread-search").value);
    renderActiveThread();
    refreshModelStats();
  }
}

// ---------- Arena Mode ----------
function toggleArena() {
  arenaMode = !arenaMode;
  $("#chat-viewport").hidden = arenaMode;
  $("#arena-viewport").hidden = !arenaMode;
  $("#btn-arena-toggle").classList.toggle("active", arenaMode);
  toast(arenaMode ? "Arena mode ON — comparing 2 LLMs side by side" : "Arena mode OFF");
}

function recordArenaResult(mA, mB, winner, scA, scB, tpsA, tpsB) {
  const ensure = (id) => (arenaStats[id] ||= { wins: 0, losses: 0, ties: 0, scoreSum: 0, tpsSum: 0, runs: 0 });
  const a = ensure(mA), b = ensure(mB);
  a.runs++; b.runs++;
  if (Number.isFinite(scA)) a.scoreSum += scA;
  if (Number.isFinite(scB)) b.scoreSum += scB;
  if (Number.isFinite(tpsA)) a.tpsSum += tpsA;
  if (Number.isFinite(tpsB)) b.tpsSum += tpsB;
  if (winner === "a") { a.wins++; b.losses++; }
  else if (winner === "b") { b.wins++; a.losses++; }
  else { a.ties++; b.ties++; }
  saveJson(STORE_ARENA, arenaStats);
  renderArenaLeaderboard();
}

function renderArenaLeaderboard() {
  const box = $("#arena-leaderboard");
  if (!box) return;
  const rows = Object.entries(arenaStats)
    .filter(([, s]) => s.runs > 0)
    .sort((a, b) => (b[1].wins / b[1].runs) - (a[1].wins / a[1].runs));
  box.innerHTML = rows.length
    ? rows
        .map(([id, s]) => {
          const wr = Math.round((s.wins / s.runs) * 100);
          return `<div class="lb-row"><strong>${esc(id)} · ${wr}% WR</strong><span>${s.wins}W / ${s.losses}L / ${s.ties}T</span><span>avg ${fmtNum(s.scoreSum / s.runs, 2)} · ${fmtNum(s.tpsSum / s.runs, 1)} tok/s</span></div>`;
        })
        .join("")
    : `<div class="empty-note">Run a round in Arena mode to populate win-rate stats.</div>`;
}

async function runArenaRound(prompt) {
  const mA = $("#arena-model-a").value;
  const mB = $("#arena-model-b").value;
  const grid = $("#arena-grid");
  const empty = grid.querySelector(".arena-empty");
  if (empty) empty.remove();

  const roundId = uid();
  const el = document.createElement("div");
  el.className = "arena-round";
  el.innerHTML = `
    <div class="arena-prompt">${esc(prompt)}</div>
    <div class="arena-cols">
      <div class="arena-col" id="ar-a-${roundId}">
        <div class="arena-col-head"><span class="arena-tag a">${esc(mA)}</span><span class="mono-dim" id="ar-sa-${roundId}">running…</span></div>
        <div class="msg-text streaming" id="ar-ta-${roundId}"></div>
      </div>
      <div class="arena-col" id="ar-b-${roundId}">
        <div class="arena-col-head"><span class="arena-tag b">${esc(mB)}</span><span class="mono-dim" id="ar-sb-${roundId}">running…</span></div>
        <div class="msg-text streaming" id="ar-tb-${roundId}"></div>
      </div>
    </div>
    <div class="arena-vote-row" id="ar-v-${roundId}" hidden>
      <button type="button" class="vote-btn" data-vote="a">← A Better</button>
      <button type="button" class="vote-btn" data-vote="tie">Tie</button>
      <button type="button" class="vote-btn" data-vote="b">B Better →</button>
    </div>`;
  grid.appendChild(el);
  grid.scrollTop = grid.scrollHeight;

  busy = true;
  abortCtrl = new AbortController();
  $("#btn-send").disabled = true;
  $("#btn-stop").hidden = false;
  setStatus(`Arena: ${mA} vs ${mB}`, "busy");

  const runSide = async (modelId, txtEl, statEl) => {
    const s0 = performance.now();
    let toks = 0;
    const out = await llmGenerate(`<U>${prompt}\n<A>`, {
      model: modelId,
      maxTokens: params.maxTokens,
      temperature: params.temperature,
      topK: params.topK,
      topP: params.topP,
      repetitionPenalty: params.repetitionPenalty,
      signal: abortCtrl.signal,
      onToken: (ch) => {
        toks++;
        txtEl.textContent += ch;
        grid.scrollTop = grid.scrollHeight;
      },
    });
    txtEl.classList.remove("streaming");
    txtEl.textContent = out || txtEl.textContent || "(empty response)";
    const ms = Math.round(performance.now() - s0);
    const tps = toks / Math.max(0.01, ms / 1000);
    const sc = scoreResponse(prompt, out || txtEl.textContent);
    statEl.textContent = `${ms}ms · ${fmtNum(tps, 1)} tok/s · score ${fmtNum(sc, 3)}`;
    return { sc, tps };
  };

  try {
    const [setA, setB] = await Promise.allSettled([
      runSide(mA, $(`#ar-ta-${roundId}`), $(`#ar-sa-${roundId}`)),
      runSide(mB, $(`#ar-tb-${roundId}`), $(`#ar-sb-${roundId}`)),
    ]);
    const resA = setA.status === "fulfilled" ? setA.value : null;
    const resB = setB.status === "fulfilled" ? setB.value : null;
    if (!resA) {
      const sa = $(`#ar-sa-${roundId}`), ta = $(`#ar-ta-${roundId}`);
      if (ta) { ta.classList.remove("streaming"); if (!ta.textContent) ta.textContent = setA.reason?.name === "AbortError" ? "(Stopped)" : `Error: ${setA.reason?.message || "Failed"}`; }
      if (sa) sa.textContent = setA.reason?.name === "AbortError" ? "stopped" : "error";
    }
    if (!resB) {
      const sb = $(`#ar-sb-${roundId}`), tb = $(`#ar-tb-${roundId}`);
      if (tb) { tb.classList.remove("streaming"); if (!tb.textContent) tb.textContent = setB.reason?.name === "AbortError" ? "(Stopped)" : `Error: ${setB.reason?.message || "Failed"}`; }
      if (sb) sb.textContent = setB.reason?.name === "AbortError" ? "stopped" : "error";
    }
    if (resA && resB) {
      const autoWin = resA.sc > resB.sc ? "a" : resB.sc > resA.sc ? "b" : "tie";
      if (autoWin === "a") $(`#ar-a-${roundId}`)?.classList.add("winner");
      else if (autoWin === "b") $(`#ar-b-${roundId}`)?.classList.add("winner");
      const voteRow = $(`#ar-v-${roundId}`);
      if (voteRow) {
        voteRow.hidden = false;
        voteRow.onclick = (ev) => {
          const b = ev.target.closest("[data-vote]");
          if (!b || voteRow.dataset.voted) return;
          voteRow.dataset.voted = "1";
          b.classList.add("active");
          recordArenaResult(mA, mB, b.dataset.vote, resA.sc, resB.sc, resA.tps, resB.tps);
          toast(`Vote recorded: ${b.dataset.vote.toUpperCase()}`);
        };
      }
      setStatus("Arena complete — vote below", "idle");
    } else {
      setStatus(abortCtrl?.signal?.aborted ? "Arena stopped" : "Arena finished with error", "idle");
    }
  } catch {
    setStatus("Arena stopped", "idle");
  } finally {
    busy = false;
    abortCtrl = null;
    $("#btn-send").disabled = false;
    $("#btn-stop").hidden = true;
  }
}

// ---------- Warmup & Self-Test ----------
async function runWarmup() {
  setStatus("Warming up core models…", "busy");
  try {
    await Promise.allSettled([omniWarmup(), loadKitsuneEmbed()]);
    refreshModelStats();
    setStatus("Core warmed · Ready", "idle");
    toast("KOM2 router, embed & analyzers ready");
  } catch (e) {
    setStatus("Warmup error", "err");
    toast("Warmup failed: " + (e?.message || e));
  }
}

async function runSelfTest() {
  $("#selftest-card").hidden = false;
  $("#selftest-summary").textContent = "running…";
  $("#selftest-list").innerHTML = "";
  try {
    const res = await omniSelfTest();
    $("#selftest-summary").textContent = `${res.passed}/${res.total} · ${res.elapsedMs}ms`;
    $("#selftest-list").innerHTML = res.checks
      .map(
        (c) => `
      <div class="kv-row">
        <span>${c.ok ? "✓" : "✕"} ${esc(c.name)}</span>
        <strong>${c.ok ? `${c.ms}ms` : esc(c.error || "fail")}</strong>
      </div>`
      )
      .join("");
  } catch (e) {
    $("#selftest-summary").textContent = "error";
    $("#selftest-list").innerHTML = `<div class="kv-row"><span>✕ Self-test failed</span><strong>${esc(e?.message || String(e))}</strong></div>`;
  }
  refreshModelStats();
}

// ---------- Slash Menu ----------
function updateSlashMenu() {
  const val = $("#prompt-input").value;
  const menu = $("#slash-menu");
  if (!val.startsWith("/") || val.includes(" ")) {
    menu.hidden = true;
    return;
  }
  const q = val.toLowerCase();
  const hits = SLASH_COMMANDS.filter((s) => s.cmd.startsWith(q));
  if (!hits.length) {
    menu.hidden = true;
    return;
  }
  slashIndex = Math.min(slashIndex, hits.length - 1);
  menu.hidden = false;
  menu.innerHTML = hits
    .map(
      (h, i) => `
    <div class="slash-item ${i === slashIndex ? "sel" : ""}" data-slash="${esc(h.cmd)}" role="option">
      <span class="slash-cmd">${esc(h.cmd)}</span>
      <span class="slash-desc">${esc(h.desc)}</span>
    </div>`
    )
    .join("");
}

// ---------- Exports ----------
function exportMarkdown() {
  const t = activeThread();
  const md = [
    `# ${t.title}`,
    "",
    ...t.messages.map((m) => `### ${m.role === "user" ? "You" : `Kitsune (${m.model || m.route || "omni"})`}\n\n${m.content}\n`),
  ].join("\n");
  downloadBlob(md, `${t.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "kitsune-chat"}.md`, "text/markdown");
}

function exportJson() {
  const t = activeThread();
  downloadBlob(JSON.stringify(t, null, 2), `${t.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "kitsune-chat"}.json`, "application/json");
}

// ---------- Backup / Restore ----------
function exportBackup() {
  const payload = {
    version: "kitsune-chat-backup-v1",
    exportedAt: new Date().toISOString(),
    params,
    threads,
    memory: loadJson(STORE_MEMORY, []),
  };
  downloadBlob(JSON.stringify(payload, null, 2), `kitsune-chat-backup-${new Date().toISOString().slice(0, 10)}.json`, "application/json");
  toast("Backup exported");
}

function importBackup(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result || "{}"));
      if (Array.isArray(data.threads)) {
        threads = data.threads
          .filter((t) => t && typeof t === "object" && t.id)
          .map((t) => ({
            ...t,
            title: String(t.title || "Untitled"),
            messages: Array.isArray(t.messages) ? t.messages.filter((m) => m && typeof m === "object") : [],
            updatedAt: Number(t.updatedAt) || Date.now(),
          }));
        saveThreads();
        activeThreadId = threads[0]?.id || null;
      }
      if (data.params && typeof data.params === "object") {
        params = { ...DEFAULT_PARAMS, ...data.params };
        saveJson(STORE_PARAMS, params);
        syncParamsUI();
      }
      if (Array.isArray(data.memory)) {
        saveJson(STORE_MEMORY, data.memory);
      }
      renderThreadList($("#thread-search").value);
      renderActiveThread();
      renderMemory();
      refreshModelStats();
      toast(`Restored ${threads.length} threads`);
    } catch (e) {
      toast("Invalid backup JSON");
    }
  };
  reader.onerror = () => toast("Couldn't read backup file");
  reader.readAsText(file);
}

// ---------- Command Palette (Cmd/Ctrl+K) ----------
function getCmdkItems(query = "") {
  const q = query.trim().toLowerCase();
  const items = [
    { label: "New conversation", group: "action", run: () => createThread() },
    { label: arenaMode ? "Exit Arena Mode" : "Open Arena (Side-by-Side Compare)", group: "action", run: () => toggleArena() },
    { label: "Warmup Core Neural Models", group: "action", run: () => runWarmup() },
    { label: "Run Live Omni Self-Test", group: "action", run: () => { $$(".insp-tab").forEach((x) => x.classList.toggle("active", x.dataset.tab === "models")); $$(".insp-pane").forEach((p) => p.classList.toggle("active", p.id === "pane-models")); runSelfTest(); } },
    { label: "Export Thread as Markdown", group: "export", run: () => exportMarkdown() },
    { label: "Export Full Backup JSON", group: "export", run: () => exportBackup() },
    ...["auto", "chat", "rerank", "analyze", "plan", "image", "audio", "music", "palette", "scene", "search"].map((m) => ({
      label: `Mode: ${m}`,
      group: "mode",
      run: () => { setMode(m); toast(`Mode set to ${m}`); },
    })),
    ...ALL_LOCAL_MODELS.map((entry) => ({
      label: `Model: ${entry.llm ? `${entry.llm.name} (${entry.llm.approxMB})` : entry.id}`,
      group: entry.llm ? "llm" : "model",
      run: () => {
        params.model = entry.id;
        applySelectedModelMode(entry.id);
        saveJson(STORE_PARAMS, params);
        syncParamsUI();
        toast(`Model: ${entry.llm ? entry.llm.name : entry.id}`);
      },
    })),
    ...threads.map((t) => ({
      label: `${t.pinned ? "★ " : ""}${t.title}`,
      group: "thread",
      run: () => { activeThreadId = t.id; renderThreadList($("#thread-search").value); renderActiveThread(); },
    })),
  ];
  return items.filter((it) => !q || `${it.label} ${it.group}`.toLowerCase().includes(q)).slice(0, 24);
}

function renderCmdk() {
  const inp = $("#cmdk-input");
  const list = $("#cmdk-list");
  if (!inp || !list) return;
  const items = getCmdkItems(inp.value);
  cmdkIndex = Math.max(0, Math.min(cmdkIndex, Math.max(0, items.length - 1)));
  list.innerHTML = items.length
    ? items.map((it, i) => `<div class="cmdk-item ${i === cmdkIndex ? "sel" : ""}" data-cmdk-i="${i}"><span class="cmdk-label">${esc(it.label)}</span><span class="cmdk-group">${esc(it.group)}</span></div>`).join("")
    : `<div class="empty-note" style="padding:14px">No matching commands or threads.</div>`;
  list._items = items;
}

function openCmdk() {
  const bd = $("#cmdk-backdrop");
  if (!bd) return;
  bd.hidden = false;
  cmdkIndex = 0;
  $("#cmdk-input").value = "";
  renderCmdk();
  $("#cmdk-input").focus();
}

function closeCmdk() {
  if ($("#cmdk-backdrop")) $("#cmdk-backdrop").hidden = true;
}

// ---------- Event Wiring ----------
function wireEvents() {
  // Sidebar & Inspector toggles
  $("#btn-toggle-sidebar").onclick = () => {
    const sh = $("#app-shell");
    if (window.innerWidth <= 780) sh.classList.toggle("mobile-sb");
    else sh.classList.toggle("hide-sidebar");
  };
  $("#btn-close-sidebar").onclick = () => $("#app-shell").classList.remove("mobile-sb");

  $("#btn-toggle-inspector").onclick = () => {
    const sh = $("#app-shell");
    const btn = $("#btn-toggle-inspector");
    if (window.innerWidth <= 1080) {
      sh.classList.toggle("mobile-insp");
    } else {
      const hidden = sh.classList.toggle("hide-inspector");
      btn.classList.toggle("active", !hidden);
    }
  };
  $("#btn-close-inspector").onclick = () => $("#app-shell").classList.remove("mobile-insp");

  // Threads
  $("#btn-new-chat").onclick = () => { createThread(); $("#app-shell").classList.remove("mobile-sb"); };
  $("#thread-search").oninput = (e) => renderThreadList(e.target.value);
  $("#thread-list").onclick = (e) => {
    const pin = e.target.closest("[data-pin-tid]");
    if (pin) {
      e.stopPropagation();
      const th = threads.find((t) => t.id === pin.dataset.pinTid);
      if (th) { th.pinned = !th.pinned; saveThreads(); renderThreadList($("#thread-search").value); }
      return;
    }
    const del = e.target.closest("[data-del-tid]");
    if (del) {
      e.stopPropagation();
      const id = del.dataset.delTid;
      const gone = threads.find((t) => t.id === id);
      if (gone?.messages) gone.messages.forEach((m) => lastMedia.delete(m.id));
      threads = threads.filter((t) => t.id !== id);
      if (activeThreadId === id) activeThreadId = threads[0]?.id || null;
      saveThreads();
      renderThreadList($("#thread-search").value);
      renderActiveThread();
      return;
    }
    const item = e.target.closest("[data-tid]");
    if (item) {
      activeThreadId = item.dataset.tid;
      renderThreadList($("#thread-search").value);
      renderActiveThread();
      $("#app-shell").classList.remove("mobile-sb");
    }
  };

  $("#active-thread-title").onblur = (e) => {
    const t = activeThread();
    t.title = e.target.textContent.trim() || "New conversation";
    saveThreads();
    renderThreadList($("#thread-search").value);
  };
  $("#active-thread-title").onkeydown = (e) => {
    if (e.key === "Enter") { e.preventDefault(); e.target.blur(); }
  };

  // Exports & Top buttons
  $("#btn-export-md").onclick = exportMarkdown;
  $("#btn-export-json").onclick = exportJson;
  $("#btn-arena-toggle").onclick = toggleArena;
  $("#btn-warmup").onclick = runWarmup;
  $("#btn-models-warmup").onclick = runWarmup;
  $("#btn-run-selftest").onclick = runSelfTest;

  // Mode pills
  $("#mode-pills").onclick = (e) => {
    const b = e.target.closest("[data-mode]");
    if (b) setMode(b.dataset.mode);
  };

  // Inspector tabs
  $$(".insp-tab").forEach((tab) => {
    tab.onclick = () => {
      $$(".insp-tab").forEach((x) => x.classList.toggle("active", x === tab));
      $$(".insp-pane").forEach((p) => p.classList.toggle("active", p.id === `pane-${tab.dataset.tab}`));
    };
  });

  // Analyze last button
  $("#btn-analyze-now").onclick = async () => {
    const t = activeThread();
    const last = [...t.messages].reverse().find((m) => m.role === "user");
    if (!last) return toast("Send a message first");
    try {
      const [routes, analysis, plan] = await Promise.all([
        routePrompt(last.content, 3),
        omniDeepAnalyze(last.content),
        omniPlan(last.content),
      ]);
      renderSignals(routes, analysis, plan);
      toast("Inspector signals updated");
    } catch (e) {
      toast("Analysis failed: " + (e?.message || e));
    }
  };

  // Memory
  $("#btn-memory-search").onclick = () => renderMemory($("#memory-query").value);
  $("#memory-query").oninput = (e) => renderMemory(e.target.value);
  $("#btn-clear-memory").onclick = () => {
    clearMemory();
    saveJson(STORE_MEMORY, []);
    renderMemory("");
    refreshModelStats();
    toast("Semantic memory cleared");
  };

  // Composer
  const input = $("#prompt-input");
  input.oninput = () => {
    input.style.height = "auto";
    input.style.height = Math.min(150, input.scrollHeight) + "px";
    updateSlashMenu();
    schedulePreflight(input.value);
  };
  input.onkeydown = (e) => {
    const menu = $("#slash-menu");
    if (!menu.hidden) {
      const items = [...menu.querySelectorAll(".slash-item")];
      if (e.key === "ArrowDown" && items.length) { e.preventDefault(); slashIndex = (slashIndex + 1) % items.length; updateSlashMenu(); return; }
      if (e.key === "ArrowUp" && items.length) { e.preventDefault(); slashIndex = (slashIndex - 1 + items.length) % items.length; updateSlashMenu(); return; }
      if (e.key === "Tab" || (e.key === "Enter" && !e.shiftKey)) {
        e.preventDefault();
        if (items[slashIndex]) {
          input.value = items[slashIndex].dataset.slash + " ";
          menu.hidden = true;
          input.focus();
        }
        return;
      }
      if (e.key === "Escape") { menu.hidden = true; return; }
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      $("#composer-form").requestSubmit();
    }
  };
  $("#slash-menu").onclick = (e) => {
    const it = e.target.closest("[data-slash]");
    if (it) {
      input.value = it.dataset.slash + " ";
      $("#slash-menu").hidden = true;
      input.focus();
    }
  };
  $("#composer-form").onsubmit = (e) => {
    e.preventDefault();
    const val = input.value;
    if (!val.trim()) return;
    input.value = "";
    input.style.height = "auto";
    $("#slash-menu").hidden = true;
    handleSend(val);
  };
  $("#btn-stop").onclick = () => {
    if (abortCtrl) abortCtrl.abort();
  };

  // Delegated message & rich card interactions
  $("#messages").onclick = async (e) => {
    const starter = e.target.closest("[data-starter]");
    if (starter) {
      const s = STARTERS[Number(starter.dataset.starter)];
      if (s) { setMode(s.mode); handleSend(s.prompt, s.mode); }
      return;
    }
    const follow = e.target.closest("[data-followup]");
    if (follow) {
      handleSend(follow.dataset.followup, "search");
      return;
    }
    const hexEl = e.target.closest("[data-copy-hex]");
    if (hexEl) {
      try { await navigator.clipboard.writeText(hexEl.dataset.copyHex); toast(`Copied ${hexEl.dataset.copyHex}`); }
      catch { toast("Couldn't copy"); }
      return;
    }
    const togPx = e.target.closest("[data-toggle-pixel]");
    if (togPx) {
      const m = lastMedia.get(togPx.dataset.togglePixel);
      if (m) { m.smooth = !m.smooth; hydrateCanvases(); }
      return;
    }
    const dlImg = e.target.closest("[data-dl-img]");
    if (dlImg) {
      const c = document.querySelector(`canvas[data-img-canvas="${dlImg.dataset.dlImg}"]`);
      if (c) c.toBlob((b) => b && downloadBlob(b, "kitsune-image.png", "image/png"));
      return;
    }
    const playW = e.target.closest("[data-play-wav]");
    if (playW) {
      const m = lastMedia.get(playW.dataset.playWav);
      if (m?.wavBytes) playWavBytes(m.wavBytes);
      return;
    }
    const dlW = e.target.closest("[data-dl-wav]");
    if (dlW) {
      const m = lastMedia.get(dlW.dataset.dlWav);
      if (m?.wavBytes) downloadBlob(m.wavBytes, "kitsune-audio.wav", "audio/wav");
      return;
    }
    const playM = e.target.closest("[data-play-mel]");
    if (playM) {
      const m = lastMedia.get(playM.dataset.playMel);
      if (m?.melody) playMelody(m.melody);
      return;
    }

    const actBtn = e.target.closest("[data-act]");
    if (!actBtn) return;
    const act = actBtn.dataset.act;
    const id = actBtn.dataset.id;
    const t = activeThread();
    const idx = t.messages.findIndex((m) => m.id === id);
    if (idx < 0) return;
    const msg = t.messages[idx];

    if (act === "edit") {
      if (busy) return toast("Stop generation first");
      const inp = $("#prompt-input");
      inp.value = msg.content || "";
      inp.focus();
      t.messages.splice(idx).forEach((m) => lastMedia.delete(m.id));
      saveThreads();
      renderActiveThread();
      toast("Editing turn — send to re-run");
    } else if (act === "copy") {
      try { await navigator.clipboard.writeText(msg.content || ""); toast("Copied message"); }
      catch { toast("Couldn't copy"); }
    } else if (act === "speak") {
      if (!speakWithProsody(msg.content)) toast("Speech synthesis unavailable");
    } else if (act === "inspect") {
      try {
        const [routes, analysis, plan] = await Promise.all([
          routePrompt(msg.content || "", 3),
          omniDeepAnalyze(msg.content || ""),
          omniPlan(msg.content || ""),
        ]);
        renderSignals(routes, analysis, plan);
        $$(".insp-tab").forEach((x) => x.classList.toggle("active", x.dataset.tab === "signals"));
        $$(".insp-pane").forEach((p) => p.classList.toggle("active", p.id === "pane-signals"));
        $("#app-shell").classList.remove("hide-inspector");
        if (window.innerWidth <= 1080) $("#app-shell").classList.add("mobile-insp");
      } catch (err) {
        toast("Inspect failed: " + (err?.message || err));
      }
    } else if (act === "branch") {
      const sliced = t.messages.slice(0, idx + 1).map((m) => ({ ...m, id: uid() }));
      createThread(`${t.title} (branch)`, sliced, true);
      toast("Branched conversation");
    } else if (act === "regen") {
      if (busy) return toast("Stop generation first");
      const prevUser = [...t.messages.slice(0, idx)].reverse().find((m) => m.role === "user");
      if (prevUser) {
        lastMedia.delete(msg.id);
        t.messages.splice(idx, 1);
        saveThreads();
        handleSend(prevUser.content, mode);
      }
    } else if (act === "up" || act === "down") {
      const nextR = act === "up" ? 1 : -1;
      msg.rating = msg.rating === nextR ? 0 : nextR;
      saveThreads();
      renderActiveThread();
    } else if (act === "del") {
      if (busy) return toast("Stop generation first");
      lastMedia.delete(msg.id);
      t.messages.splice(idx, 1);
      saveThreads();
      renderActiveThread();
    }
  };

  // Backup / Restore JSON
  if ($("#btn-backup-export")) $("#btn-backup-export").onclick = exportBackup;
  if ($("#btn-backup-import") && $("#backup-input")) {
    $("#btn-backup-import").onclick = () => $("#backup-input").click();
    $("#backup-input").onchange = (e) => {
      importBackup(e.target.files?.[0]);
      e.target.value = "";
    };
  }

  // Unified File Attachment (Image -> Vision 32x32, Audio -> AudioTag + BPM)
  const attachFile = async (file) => {
    if (!file) return;
    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const cv = $("#attach-preview");
        cv.width = 32; cv.height = 32;
        const ctx = cv.getContext("2d");
        ctx.clearRect(0, 0, 32, 32);
        ctx.drawImage(img, 0, 0, 32, 32);
        const id = ctx.getImageData(0, 0, 32, 32);
        pendingAudio = null;
        pendingImage = { width: 32, height: 32, pixels: new Uint8ClampedArray(id.data), name: file.name };
        $("#attach-label").textContent = `${file.name} (32×32 for Vision)`;
        $("#attach-bar").hidden = false;
        URL.revokeObjectURL(url);
        toast("Image attached — send to analyze with Kitsune Vision");
      };
      img.onerror = () => { URL.revokeObjectURL(url); toast("Couldn't read image"); };
      img.src = url;
    } else if (file.type.startsWith("audio/")) {
      let ctx = null;
      try {
        const buf = await file.arrayBuffer();
        const Ctx = window.AudioContext || window.webkitAudioContext;
        ctx = new Ctx();
        const decoded = await ctx.decodeAudioData(buf);
        const ch = decoded.getChannelData(0);
        const maxLen = Math.min(ch.length, decoded.sampleRate * 4);
        const samples = new Float32Array(maxLen);
        samples.set(ch.subarray(0, maxLen));
        pendingImage = null;
        pendingAudio = { samples, sampleRate: decoded.sampleRate, name: file.name };
        const cv = $("#attach-preview");
        cv.width = 32; cv.height = 32;
        const c = cv.getContext("2d");
        c.fillStyle = "#0b1020"; c.fillRect(0, 0, 32, 32);
        c.fillStyle = "#4ecdc4";
        for (let x = 0; x < 32; x++) {
          const v = Math.abs(samples[Math.floor((x / 32) * samples.length)] || 0);
          const h = Math.max(2, Math.round(v * 28));
          c.fillRect(x, 16 - Math.floor(h / 2), 1, h);
        }
        $("#attach-label").textContent = `${file.name} (${decoded.sampleRate}Hz audio)`;
        $("#attach-bar").hidden = false;
        toast("Audio attached — send to analyze timbre & BPM");
      } catch {
        toast("Couldn't decode audio file");
      } finally {
        ctx?.close?.().catch?.(() => {});
      }
    } else {
      toast("Attach an image or audio file");
    }
  };

  if ($("#btn-attach") && $("#attach-input")) {
    $("#btn-attach").onclick = () => $("#attach-input").click();
    $("#attach-input").onchange = (e) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      attachFile(file);
    };
  }
  if ($("#btn-attach-clear")) {
    $("#btn-attach-clear").onclick = () => {
      pendingImage = null;
      pendingAudio = null;
      $("#attach-bar").hidden = true;
    };
  }

  // Drag & Drop overlay for image/audio files
  let dragDepth = 0;
  window.addEventListener("dragenter", (e) => {
    if (!e.dataTransfer?.types?.includes("Files")) return;
    e.preventDefault(); dragDepth++;
    if ($("#drop-overlay")) $("#drop-overlay").hidden = false;
  });
  window.addEventListener("dragover", (e) => {
    if (e.dataTransfer?.types?.includes("Files")) e.preventDefault();
  });
  window.addEventListener("dragleave", () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0 && $("#drop-overlay")) $("#drop-overlay").hidden = true;
  });
  window.addEventListener("drop", (e) => {
    if (!e.dataTransfer?.files?.length) return;
    e.preventDefault();
    dragDepth = 0;
    if ($("#drop-overlay")) $("#drop-overlay").hidden = true;
    attachFile(e.dataTransfer.files[0]);
  });

  // Arena Leaderboard toggle
  if ($("#btn-arena-stats")) {
    $("#btn-arena-stats").onclick = () => {
      const box = $("#arena-leaderboard");
      box.hidden = !box.hidden;
      if (!box.hidden) renderArenaLeaderboard();
    };
  }

  // Prompt Templates Library Modal
  const renderTemplates = () => {
    const grid = $("#tpl-grid");
    if (!grid) return;
    const all = [
      ...DEFAULT_TEMPLATES.map((t) => ({ ...t, builtin: true })),
      ...customTemplates,
    ];
    grid.innerHTML = all
      .map(
        (t) => `
      <div class="tpl-card" data-tpl-id="${esc(t.id)}">
        <span class="tpl-card-tag">${esc(t.mode || "auto")}</span>
        <div class="tpl-card-title">${esc(t.title)}</div>
        <div class="tpl-card-body">${esc(t.body)}</div>
        ${!t.builtin ? `<button type="button" class="tpl-del" data-tpl-del="${esc(t.id)}" title="Delete template">✕</button>` : ""}
      </div>`
      )
      .join("");
  };
  if ($("#btn-templates") && $("#tpl-backdrop")) {
    $("#btn-templates").onclick = () => { renderTemplates(); $("#tpl-backdrop").hidden = false; };
    $("#btn-tpl-close").onclick = () => { $("#tpl-backdrop").hidden = true; };
    $("#tpl-backdrop").onclick = (e) => { if (e.target.id === "tpl-backdrop") $("#tpl-backdrop").hidden = true; };
    $("#tpl-grid").onclick = (e) => {
      const del = e.target.closest("[data-tpl-del]");
      if (del) {
        e.stopPropagation();
        customTemplates = customTemplates.filter((x) => x.id !== del.dataset.tplDel);
        saveJson(STORE_TEMPLATES, customTemplates);
        renderTemplates();
        return;
      }
      const card = e.target.closest("[data-tpl-id]");
      if (!card) return;
      const found = [...DEFAULT_TEMPLATES, ...customTemplates].find((x) => x.id === card.dataset.tplId);
      if (found) {
        setMode(found.mode || "auto");
        $("#prompt-input").value = found.body;
        $("#prompt-input").dispatchEvent(new Event("input"));
        $("#tpl-backdrop").hidden = true;
        $("#prompt-input").focus();
      }
    };
    $("#tpl-add-form").onsubmit = (e) => {
      e.preventDefault();
      const title = $("#tpl-new-title").value.trim();
      const tmode = $("#tpl-new-mode").value.trim() || "auto";
      const body = $("#tpl-new-body").value.trim();
      if (!title || !body) return;
      customTemplates.unshift({ id: uid(), title, mode: tmode, body });
      saveJson(STORE_TEMPLATES, customTemplates);
      e.target.reset();
      $("#tpl-new-mode").value = "auto";
      renderTemplates();
      toast("Template saved");
    };
  }

  // Live composer word/token estimator
  const origInput = $("#prompt-input").oninput;
  $("#prompt-input").oninput = (ev) => {
    if (origInput) origInput(ev);
    const v = ev.target.value;
    const words = v.trim() ? v.trim().split(/\s+/).length : 0;
    const approxTok = Math.ceil(v.length / 3.8);
    if ($("#composer-counts")) $("#composer-counts").textContent = words ? `${words}w · ~${approxTok}t` : "";
  };

  // Allow submit when image or audio is attached with empty text
  const form = $("#composer-form");
  form.onsubmit = (e) => {
    e.preventDefault();
    const inp = $("#prompt-input");
    const val = inp.value;
    if (!val.trim() && !pendingImage && !pendingAudio) return;
    inp.value = "";
    inp.style.height = "auto";
    if ($("#composer-counts")) $("#composer-counts").textContent = "";
    $("#slash-menu").hidden = true;
    handleSend(val);
  };

  // Command Palette (Cmd/Ctrl+K)
  if ($("#btn-cmdk")) $("#btn-cmdk").onclick = openCmdk;
  if ($("#cmdk-backdrop")) {
    $("#cmdk-backdrop").onclick = (e) => { if (e.target.id === "cmdk-backdrop") closeCmdk(); };
    $("#cmdk-input").oninput = () => { cmdkIndex = 0; renderCmdk(); };
    $("#cmdk-input").onkeydown = (e) => {
      const list = $("#cmdk-list");
      const items = list._items || [];
      if (e.key === "Escape") return closeCmdk();
      if (e.key === "ArrowDown" && items.length) { e.preventDefault(); cmdkIndex = (cmdkIndex + 1) % items.length; renderCmdk(); }
      if (e.key === "ArrowUp" && items.length) { e.preventDefault(); cmdkIndex = (cmdkIndex - 1 + items.length) % items.length; renderCmdk(); }
      if (e.key === "Enter" && items[cmdkIndex]) {
        e.preventDefault();
        const fn = items[cmdkIndex].run;
        closeCmdk();
        fn();
      }
    };
    $("#cmdk-list").onclick = (e) => {
      const el = e.target.closest("[data-cmdk-i]");
      const items = $("#cmdk-list")._items || [];
      if (el && items[Number(el.dataset.cmdkI)]) {
        const fn = items[Number(el.dataset.cmdkI)].run;
        closeCmdk();
        fn();
      }
    };
  }
  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if ($("#cmdk-backdrop")?.hidden) openCmdk();
      else closeCmdk();
    }
  });
}

// ---------- Boot ----------
function init() {
  populateModelSelects();
  syncParamsUI();
  bindParams();
  wireEvents();
  if (!threads.length) createThread();
  else {
    activeThreadId = threads[0].id;
    renderThreadList();
    renderActiveThread();
  }
  renderMemory();
  refreshModelStats();
  setStatus("Idle · Ready", "idle");
}

init();
