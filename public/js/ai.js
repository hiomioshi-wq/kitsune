// Kitsune AI: one small interface over five engines, all optional.
//  • Kitsune 1M (local, ~1 MB): a custom 1M-parameter Transformer LLM running in plain JS. Nothing leaves the device.
//  • Pollinations (pollinations.ai): free, no account. Your text goes to Pollinations.
//  • Puter (puter.com): sign in with a free Puter account for many big models. Your text goes to Puter.
//  • On this device (WebGPU): a small open model runs in your browser with WebLLM. Nothing leaves the device.
//  • Built into this browser: Chrome's on-device model, where available. Nothing leaves the device.
// Nothing is sent anywhere until you pick an engine. Pictures ("Imagine") are made by Pollinations.
import { $, $$, esc, icon, toast, modal, loadScript } from "./util.js";

const KEY = "kitsune.ai";
const WEBLLM = "https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.86/+esm";
const PUTER = "https://js.puter.com/v2/";

export const ENGINES = {
  kitsune1m: { name: "Kitsune Tiny (1M–50M)", where: "device", about: "Custom local Transformer LLMs (1M to 50M params, ~1 to 48 MB). Run offline in plain JS with no WebGPU, API key, or cloud." },
  browserqwen: { name: "Kitsune Qwen3-0.6B (Browser Download)", where: "device", about: "Download & run our fine-tuned Kitsune Qwen3-0.6B (4-bit ONNX) right in your browser via Transformers.js (WebGPU / WASM). Cached offline after first download (~960 MB)." },
  qwen35: { name: "Kitsune Qwen3.5-0.8B (Local MLX)", where: "device", about: "Our fine-tuned Qwen3.5-0.8B running privately via local mlx_lm.server (http://127.0.0.1:8080). Run tools/qwen3-0.6b-ft/serve.sh on Mac." },
  pollinations: { name: "Pollinations", where: "cloud", about: "Free, no account. What you ask is sent to pollinations.ai." },
  puter: { name: "Puter", where: "cloud", about: "Sign in with a free Puter account to use many large models. What you ask is sent to Puter. Loads Puter's script into Kitsune." },
  webgpu: { name: "On this device (WebGPU)", where: "device", about: "Private: a small open model runs on your graphics chip. Downloads the model once (about 0.4 to 2 GB)." },
  builtin: { name: "Built into this browser", where: "device", about: "Private: your browser's own on-device model (Chrome's Gemini Nano)." },
  byok: { name: "API Key (18 Providers)", where: "cloud", about: "Bring your own API key for OpenAI, Anthropic, Gemini, OpenRouter, Groq, DeepSeek, Mistral, xAI, Perplexity, Together, Fireworks, Cerebras, Cohere, Hugging Face, DeepInfra, SambaNova, NVIDIA NIM, or any custom endpoint." },
};

export function cfg() { try { return { provider: "", models: {}, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return { provider: "", models: {} }; } }
export function setCfg(patch) { const c = { ...cfg(), ...patch }; try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {} return c; }
export const engineName = (p = cfg().provider) => ENGINES[p]?.name || "None";

export async function availability() {
  const out = { kitsune1m: "ready", browserqwen: "download", qwen35: "ready", pollinations: "ready", puter: "ready", webgpu: "unavailable", builtin: "unavailable", byok: "ready" };
  try { if (navigator.gpu && (await navigator.gpu.requestAdapter())) out.webgpu = "ready"; } catch {}
  try { if (self.LanguageModel) { const a = await LanguageModel.availability(); out.builtin = a === "available" ? "ready" : a === "unavailable" ? "unavailable" : "download"; } } catch {}
  return out;
}

// ---------- engines ----------

async function viaPollinations(messages, { onToken, onReasoning, onStatus, signal, model, temperature }) {
  const body = { model: model || "openai", messages, stream: true, private: true, referrer: "kitsune-reader" };
  if (typeof temperature === "number") body.temperature = temperature;
  const r = await fetch("https://text.pollinations.ai/openai", { method: "POST", signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(r.status === 429 ? "Pollinations is busy. Wait a moment and try again." : `Pollinations answered ${r.status}.`);
  if (!/event-stream/.test(r.headers.get("content-type") || "")) { const j = await r.json().catch(() => null); const t = j?.choices?.[0]?.message?.content || ""; onToken(t); return t; }
  const rd = r.body.getReader(), dec = new TextDecoder(); let buf = "", full = "", thinking = false;
  for (;;) {
    const { done, value } = await rd.read(); if (done) break;
    buf += dec.decode(value, { stream: true });
    let i; while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim(); if (data === "[DONE]") return full;
      try {
        const d = JSON.parse(data).choices?.[0]?.delta || {};
        const rsn = d.reasoning ?? d.reasoning_content ?? "";
        if (rsn) {
          if (!thinking && !full) { thinking = true; onStatus("Thinking…"); }
          onReasoning?.(rsn);
        }
        if (d.content) { if (thinking) { thinking = false; onStatus(""); } full += d.content; onToken(d.content); }
      } catch {}
    }
  }
  return full;
}
export async function pollinationsModels() {
  try { const r = await fetch("https://text.pollinations.ai/models"); if (!r.ok) return [{ id: "openai", label: "openai" }]; const j = await r.json(); if (!Array.isArray(j) || !j.length) return [{ id: "openai", label: "openai" }]; return j.map((m) => ({ id: m.name, label: `${m.name} · ${m.description || ""}`.slice(0, 80) })); } catch { return [{ id: "openai", label: "openai" }]; }
}

async function viaPuter(messages, { onToken, onStatus, signal, model }) {
  if (!window.puter) { onStatus("Loading Puter…"); await loadScript(PUTER); }
  onStatus("Waiting for Puter (sign in if it asks)…");
  const res = await window.puter.ai.chat(messages, { stream: true, ...(model ? { model } : {}) });
  onStatus(""); let full = "";
  if (res && typeof res[Symbol.asyncIterator] === "function") { for await (const part of res) { if (signal?.aborted) break; const t = part?.text || ""; if (t) { full += t; onToken(t); } } }
  else { full = String(res?.message?.content ?? res ?? ""); onToken(full); }
  return full;
}
export const PUTER_MODELS = [
  "",
  "gpt-5-nano",
  "gpt-4o-mini",
  "claude-sonnet-4",
  "gemini-2.0-flash",
  "deepseek-chat",
  "mistral-large-latest",
  // ★ Premium Dec 2026 Flagship Tier
  "gpt-6-astra",
  "gpt-6-sol",
  "gpt-6-luna",
  "gpt-5.6-sol",
  "gpt-5.6-terra",
  "gpt-5.6-luna",
  "gpt-5.3-codex",
  "claude-fable-5-2",
  "claude-opus-5-6",
  "claude-sonnet-5-6",
  "claude-haiku-5-5",
  "gemini-4-carbon",
  "gemini-4-neon",
  "gemini-helium",
  "gemini-3.8-flash",
  "grok-4.7",
  "grok-4.6",
  "deepseek-v4-pro",
  "deepseek-v4.1-flash",
  "mistral-large-4",
  "mistral-5-flash",
  "qwen4-max",
  "qwen3.6-plus",
  "llama-4-maverick",
];

export const PREMIUM_PUTER_MODELS = new Set([
  "gpt-6-astra", "gpt-6-sol", "gpt-6-luna",
  "gpt-5.6-sol", "gpt-5.6-terra", "gpt-5.6-luna", "gpt-5.3-codex",
  "claude-fable-5-2", "claude-opus-5-6", "claude-sonnet-5-6", "claude-haiku-5-5",
  "gemini-4-carbon", "gemini-4-neon", "gemini-helium", "gemini-3.8-flash",
  "grok-4.7", "grok-4.6",
  "deepseek-v4-pro", "deepseek-v4.1-flash",
  "mistral-large-4", "mistral-5-flash",
  "qwen4-max", "qwen3.6-plus",
  "llama-4-maverick",
]);

const W = { lib: null, engine: null, id: "" };
const webllm = async () => (W.lib ||= await import(WEBLLM));
export async function webgpuModels() {
  const lib = await webllm();
  return lib.prebuiltAppConfig.model_list.filter((m) => /instruct|-it-|chat/i.test(m.model_id) && !/vision/i.test(m.model_id) && (m.vram_required_MB || 0) < 12000)
    .map((m) => ({ id: m.model_id, mb: Math.round(m.vram_required_MB || 0) })).sort((a, b) => a.mb - b.mb);
}
async function defaultWebgpuModel() {
  const list = await webgpuModels(), ids = new Set(list.map((m) => m.id));
  let f16 = false; try { f16 = (await navigator.gpu.requestAdapter())?.features.has("shader-f16"); } catch {}
  for (const base of [
    "Qwen2.5-7B-Instruct", "Llama-3.1-8B-Instruct", "gemma-2-9b-it",
    "Qwen3-4B", "Qwen2.5-3B-Instruct", "Llama-3.2-3B-Instruct",
    "Qwen2.5-1.5B-Instruct", "Llama-3.2-1B-Instruct", "Qwen2.5-0.5B-Instruct", "gemma-2-2b-it",
  ]) { const id = `${base}-${f16 ? "q4f16_1" : "q4f32_1"}-MLC`; if (ids.has(id)) return id; }
  return list[0]?.id;
}
async function viaWebgpu(messages, { onToken, onStatus, signal, model, temperature }) {
  if (!navigator.gpu) throw new Error("This browser doesn't have WebGPU. Try Chrome or Edge, or pick another engine.");
  onStatus("Loading WebLLM…");
  const lib = await webllm(), id = model || (await defaultWebgpuModel());
  if (!W.engine || W.id !== id) {
    if (W.engine) { try { await W.engine.unload(); } catch {} }
    W.engine = null;
    W.engine = await lib.CreateMLCEngine(id, { initProgressCallback: (p) => onStatus(`${p.text || "Loading model…"}`, p.progress) });
    W.id = id;
  }
  onStatus("");
  const chunks = await W.engine.chat.completions.create({ messages, stream: true, temperature: typeof temperature === "number" ? temperature : 0.6 });
  let full = "";
  for await (const c of chunks) { if (signal?.aborted) { try { W.engine.interruptGenerate(); } catch {} break; } const t = c.choices?.[0]?.delta?.content || ""; if (t) { full += t; onToken(t); } }
  return full;
}

async function viaBuiltin(messages, { onToken, onStatus, signal }) {
  if (!self.LanguageModel) throw new Error("This browser has no built-in AI model.");
  const sys = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n");
  const hist = messages.filter((m) => m.role !== "system"), last = hist.pop();
  if (!last) return "";
  const s = await LanguageModel.create({ signal, initialPrompts: [...(sys ? [{ role: "system", content: sys }] : []), ...hist], monitor(m) { m.addEventListener("downloadprogress", (e) => onStatus("Downloading the browser's model…", e.loaded)); } });
  onStatus(""); let full = "";
  try { for await (const ch of s.promptStreaming(last.content, { signal })) { full += ch; onToken(ch); } } finally { try { s.destroy(); } catch {} }
  return full;
}

async function viaKitsune1m(messages, { onToken, onStatus, signal, model, temperature }) {
  const K = await import("./kitsune-llm.js");
  return K.chat(messages, { onToken, onStatus, signal, model, temperature });
}

async function viaQwen35(messages, { onToken, onStatus, signal, temperature }) {
  const endpoint = "http://127.0.0.1:8080/v1/chat/completions";
  onStatus("Connecting to local Kitsune Qwen3.5-0.8B…");
  let r;
  try {
    r = await fetch(endpoint, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "kitsune-qwen3.5-0.8b",
        messages,
        stream: true,
        max_tokens: 256,
        temperature: typeof temperature === "number" ? temperature : 0.25,
        top_p: 0.9,
        repetition_penalty: 1.12,
        chat_template_kwargs: { enable_thinking: false },
      }),
    });
  } catch {
    throw new Error("Local Qwen3.5-0.8B server isn't running. Start it with: ./tools/qwen3-0.6b-ft/serve.sh");
  }
  if (!r.ok) throw new Error(`Local Qwen3.5-0.8B answered ${r.status}.`);
  onStatus("");
  if (!/event-stream/.test(r.headers.get("content-type") || "")) {
    const j = await r.json().catch(() => null);
    const t = j?.choices?.[0]?.message?.content || "";
    onToken(t);
    return t;
  }
  const rd = r.body.getReader(), dec = new TextDecoder();
  let buf = "", full = "";
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (data === "[DONE]") return full;
      try {
        const d = JSON.parse(data).choices?.[0]?.delta || {};
        if (d.content) { full += d.content; onToken(d.content); }
      } catch {}
    }
  }
  return full;
}

// Lightweight CORS-friendly Wikipedia mini-RAG for factual questions in small browser LLMs.
// Skips local Kitsune lore keywords so in-universe characters never pull unrelated Wiki pages.
const LOCAL_LORE_RE = /\b(kitsu|pell|odo\s*finch|hollow\s*pine|low\s*fennel|saltwick|blackwood|madison|ena|calypso|incarnate|corruption-?027|kitsune\s*original|kitsune\s*tiny|kitsune\s*app)\b/i;
const FACTUAL_RE = /^(?:who\s+(?:is|was|are)|what\s+(?:is|was|are)|where\s+(?:is|was)|when\s+(?:did|was)|explain|tell\s+me\s+about|history\s+of|define)\s+(.{2,80}?)[?.!]*$/i;
const WIKI_CACHE_KEY = "kitsune.wikiCache";
const WIKI_HEADERS = { "Api-User-Agent": "KitsuneReader/1.0 (https://kitsune-taupe-eight.vercel.app)" };
const wikiMemCache = new Map();
function readWikiCache(key) {
  if (wikiMemCache.has(key)) return wikiMemCache.get(key);
  try {
    const all = JSON.parse(localStorage.getItem(WIKI_CACHE_KEY) || "{}");
    if (all[key]) { wikiMemCache.set(key, all[key]); return all[key]; }
  } catch {}
  return null;
}
function writeWikiCache(key, val) {
  wikiMemCache.set(key, val);
  try {
    const all = JSON.parse(localStorage.getItem(WIKI_CACHE_KEY) || "{}");
    all[key] = val;
    const keys = Object.keys(all);
    if (keys.length > 80) for (const k of keys.slice(0, keys.length - 80)) delete all[k];
    localStorage.setItem(WIKI_CACHE_KEY, JSON.stringify(all));
  } catch {}
}
async function fetchWikiContext(userText, signal) {
  const q = String(userText || "").trim();
  if (!q || q.length > 120 || LOCAL_LORE_RE.test(q)) return null;
  const m = q.match(FACTUAL_RE);
  if (!m) return null;
  const topic = m[1].trim();
  const cKey = topic.toLowerCase();
  const hit = readWikiCache(cKey);
  if (hit) return hit;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 2500);
  const onAbort = () => ctl.abort();
  signal?.addEventListener("abort", onAbort, { once: true });
  try {
    const sRes = await fetch(
      `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(topic)}&limit=1&format=json&origin=*`,
      { signal: ctl.signal, headers: WIKI_HEADERS }
    );
    if (!sRes.ok) return null;
    const [, titles] = await sRes.json();
    const title = titles?.[0];
    if (!title) return null;
    const sumRes = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
      { signal: ctl.signal, headers: WIKI_HEADERS }
    );
    if (!sumRes.ok) return null;
    const data = await sumRes.json();
    const extract = String(data?.extract || "").replace(/\s+/g, " ").trim().slice(0, 420);
    if (!extract || data?.type === "disambiguation") return null;
    const pageTitle = data.title || title;
    const url = data?.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(pageTitle.replace(/\s+/g, "_"))}`;
    const entry = { title: pageTitle, url, text: `Wikipedia (${pageTitle}): ${extract}` };
    writeWikiCache(cKey, entry);
    return entry;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

const BQ = { mod: null, wllama: null, id: "", device: "wllama" };
const BROWSER_QWEN_MODELS = [
  {
    id: "denjiharumi2/kitsune-qwen3-0.6b-v2-gguf",
    url: "https://huggingface.co/denjiharumi2/kitsune-qwen3-0.6b-v2-gguf/resolve/main/kitsune-qwen3-0.6b-v2-q8_0.gguf",
    label: "Kitsune Qwen3-0.6B v2 · Best Browser (Q8_0 GGUF, 48% AVG / 46% GSM8K)",
  },
  {
    id: "denjiharumi2/kitsune-qwen3-0.6b-soup2-gguf",
    url: "https://huggingface.co/denjiharumi2/kitsune-qwen3-0.6b-soup2-gguf/resolve/main/kitsune-qwen3-0.6b-soup2-q8_0.gguf",
    label: "Kitsune Qwen3-0.6B SOUP2 v1 · Q8_0 GGUF (41% AVG / 38% GSM8K)",
  },
  {
    id: "Qwen/Qwen3-0.6B-GGUF",
    url: "https://huggingface.co/Qwen/Qwen3-0.6B-GGUF/resolve/main/Qwen3-0.6B-Q8_0.gguf",
    label: "Qwen3-0.6B Base · Q8_0 GGUF",
  },
  // ★ Premium Stronger In-Browser Models
  {
    id: "Qwen/Qwen3-1.7B-GGUF",
    url: "https://huggingface.co/Qwen/Qwen3-1.7B-GGUF/resolve/main/Qwen3-1.7B-Q4_K_M.gguf",
    label: "★ Premium · Qwen3-1.7B (Q4_K_M GGUF, ~3× stronger than 0.6B)",
    tier: "premium",
  },
  {
    id: "bartowski/Qwen2.5-3B-Instruct-GGUF",
    url: "https://huggingface.co/bartowski/Qwen2.5-3B-Instruct-GGUF/resolve/main/Qwen2.5-3B-Instruct-Q4_K_M.gguf",
    label: "★ Premium · Qwen2.5-3B Instruct (Q4_K_M GGUF, sharp reasoning)",
    tier: "premium",
  },
  {
    id: "bartowski/Llama-3.2-3B-Instruct-GGUF",
    url: "https://huggingface.co/bartowski/Llama-3.2-3B-Instruct-GGUF/resolve/main/Llama-3.2-3B-Instruct-Q4_K_M.gguf",
    label: "★ Premium · Llama-3.2-3B Instruct (Q4_K_M GGUF, strong chat)",
    tier: "premium",
  },
  {
    id: "Qwen/Qwen3-4B-GGUF",
    url: "https://huggingface.co/Qwen/Qwen3-4B-GGUF/resolve/main/Qwen3-4B-Q4_K_M.gguf",
    label: "★ Premium Flagship · Qwen3-4B (Q4_K_M GGUF, ~6.7× larger than 0.6B)",
    tier: "premium",
  },
];
async function loadWllamaModel(spec, onStatus) {
  onStatus("Loading wllama runtime (WASM)…");
  if (!BQ.mod) {
    const [{ Wllama }, { default: WasmFromCDN }] = await Promise.all([
      import("https://cdn.jsdelivr.net/npm/@wllama/wllama@4.1.0/esm/index.js"),
      import("https://cdn.jsdelivr.net/npm/@wllama/wllama@4.1.0/esm/wasm-from-cdn.js"),
    ]);
    BQ.mod = { Wllama, WasmFromCDN };
  }
  if (BQ.wllama) {
    try { await BQ.wllama.exit(); } catch {}
    BQ.wllama = null;
  }
  const wllama = new BQ.mod.Wllama(BQ.mod.WasmFromCDN);
  const loadOpts = (useCache) => ({
    n_ctx: 4096,
    useCache,
    progressCallback: ({ loaded, total }) => {
      if (total > 0) {
        const pct = loaded / total;
        const pctTxt = Math.round(pct * 100);
        onStatus(`Downloading ${spec.url.split("/").pop()} ${pctTxt}% (${(loaded / 1e6).toFixed(0)}/${(total / 1e6).toFixed(0)} MB)…`, pct);
      }
    },
  });
  try {
    await wllama.loadModelFromUrl(spec.url, loadOpts(true));
  } catch (e) {
    // Some browsers/webviews disallow OPFS removeEntry/writes; retry cleanly on a fresh instance without OPFS.
    onStatus("Retrying download without OPFS cache…");
    try { await wllama.exit(); } catch {}
    const fresh = new BQ.mod.Wllama(BQ.mod.WasmFromCDN);
    await fresh.loadModelFromUrl(spec.url, loadOpts(false));
    BQ.wllama = fresh;
    BQ.id = spec.id;
    onStatus(`${spec.id.split("/").pop()} ready (wllama)`);
    return;
  }
  BQ.wllama = wllama;
  BQ.id = spec.id;
  onStatus(`${spec.id.split("/").pop()} ready (wllama)`);
}
async function viaBrowserQwen(messages, { onToken, onStatus, signal, model, temperature }) {
  const spec = BROWSER_QWEN_MODELS.find((m) => m.id === model) || BROWSER_QWEN_MODELS[0];
  if (!BQ.wllama || BQ.id !== spec.id) {
    BQ.id = "";
    await loadWllamaModel(spec, onStatus);
  }
  if (signal?.aborted) return "";
  onStatus("Thinking…");

  const kitsuneSys =
    "You are Kitsune, a helpful, concise, and coherent reading companion built into the Kitsune reader app. " +
    "Kitsune Originals include Kitsu (lantern courier between Hollow Pine and Fold), Pell (bookbinder at the night market under the stone bridge in Low Fennel), " +
    "and Odo Finch (weather-mapper in Saltwick using silver ink). Answer clearly and honestly—say if you don't know instead of inventing facts.";
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content || "";
  let wiki = null;
  if (lastUser) {
    onStatus("Checking Wikipedia…");
    wiki = await fetchWikiContext(lastUser, signal);
  }
  const hasSys = messages.some((m) => m.role === "system");
  // Keep system prompt compact for <1B local models and preserve Kitsune Originals lore.
  const isLocalLore = /\b(kitsu|pell|odo finch|hollow pine|low fennel|saltwick|kitsune originals)\b/i.test(lastUser);
  const rawSys = hasSys && !isLocalLore ? String(messages.find((m) => m.role === "system").content || "") : kitsuneSys;
  const baseSys = rawSys.length > 1800 ? rawSys.slice(0, 1800) : rawSys;
  const finalSys = wiki ? `${baseSys}\n\nReference context (use if relevant, answer concisely):\n${wiki.text}` : baseSys;
  const msgs = [{ role: "system", content: finalSys }, ...messages.filter((m) => m.role !== "system").slice(-6)];
  onStatus("Thinking…");

  let full = "";
  const temp = typeof temperature === "number" ? temperature : 0.4;
  try {
    const stream = await BQ.wllama.createChatCompletion({
      messages: msgs,
      max_tokens: 256,
      temperature: temp,
      top_p: 0.9,
      chat_template_kwargs: { enable_thinking: false },
      stream: true,
    });
    for await (const chunk of stream) {
      if (signal?.aborted) break;
      const piece = chunk?.choices?.[0]?.delta?.content || chunk?.choices?.[0]?.text || "";
      if (piece) {
        onStatus("");
        full += piece;
        onToken(piece);
      }
    }
    if (!full.trim() && !signal?.aborted) {
      const res = await BQ.wllama.createChatCompletion({
        messages: msgs,
        max_tokens: 256,
        temperature: temp,
        top_p: 0.9,
        chat_template_kwargs: { enable_thinking: false },
        stream: false,
      });
      const text = String(res?.choices?.[0]?.message?.content ?? "").replace(/<think>[\s\S]*?<\/think>\s*/g, "").trim();
      if (text) {
        full = text;
        onToken(text);
      }
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    onStatus("");
    throw new Error(`Browser Qwen error (wllama): ${msg}`);
  }
  onStatus("");
  if (wiki?.url && full.trim() && !signal?.aborted) {
    const cite = `\n\nSource: [Wikipedia — ${wiki.title}](${wiki.url})`;
    full += cite;
    onToken(cite);
  }
  return full.replace(/<think>[\s\S]*?<\/think>\s*/g, "").trim();
}

const RUN = { kitsune1m: viaKitsune1m, browserqwen: viaBrowserQwen, qwen35: viaQwen35, pollinations: viaPollinations, puter: viaPuter, webgpu: viaWebgpu, builtin: viaBuiltin };
// chat(messages) → the whole answer; tokens stream to onToken as they arrive.
export async function chat(messages, { onToken = () => {}, onReasoning = () => {}, onStatus = () => {}, signal, provider, temperature } = {}) {
  const c = cfg(), p = provider || c.provider;
  if (!RUN[p]) throw new Error("Pick an AI engine first.");
  return RUN[p](messages, { onToken, onReasoning, onStatus, signal, model: c.models?.[p] || "", temperature });
}

// ---------- pictures (Pollinations) ----------
export const IMAGE_SIZES = { square: [1024, 1024, "Square"], cover: [832, 1216, "Book cover"], wide: [1216, 704, "Wide"], phone: [720, 1280, "Phone wallpaper"] };
export function imageUrl(prompt, { size = "square", seed = Math.floor(Math.random() * 1e9), model = "flux" } = {}) {
  const [w, h] = IMAGE_SIZES[size] || IMAGE_SIZES.square;
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${w}&height=${h}&seed=${seed}&model=${model}&nologo=true&private=true&referrer=kitsune-reader`;
}

// ---------- choosing an engine ----------
export async function setup() {
  const av = await availability(), c = cfg();
  return new Promise((done) => {
    const lbl = { ready: "", download: " · will download", unavailable: " · not available here" };
    const m = modal({ title: "Choose an AI engine", wide: true, onClose: () => done(cfg().provider || null), body: `<p class="muted" style="margin-top:0">AI in Kitsune is optional. Nothing is sent anywhere until you choose. You can change this any time in Settings.</p>
      <div class="ai-engines">${Object.entries(ENGINES).map(([k, e]) => `<button type="button" class="ai-engine" data-p="${k}" aria-pressed="${c.provider === k}" ${av[k] === "unavailable" ? "disabled" : ""}>
        <span class="ai-engine-top"><strong>${esc(e.name)}</strong><span class="chip ${e.where === "device" ? "chip-good" : ""}">${e.where === "device" ? "Private" : "Cloud"}</span></span>
        <small>${esc(e.about)}${esc(lbl[av[k]] || "")}</small></button>`).join("")}</div>`,
      actions: `<button class="btn btn-ghost" type="button" data-off style="margin-right:auto">Turn AI off</button><button class="btn" type="button" data-close>Close</button>` });
    m.root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-p]"); if (b && !b.disabled) { setCfg({ provider: b.dataset.p }); toast(`AI engine: ${ENGINES[b.dataset.p].name}.`); m.close(); }
      if (e.target.closest("[data-off]")) { setCfg({ provider: "" }); toast("AI is off."); m.close(); }
    });
  });
}
export async function ensure() { return cfg().provider || (await setup()); }

export async function modelPicker(anchorRoot) {
  const p = cfg().provider; let opts = [];
  if (p === "kitsune1m") opts = [
    ["kitsune-1k", "Kitsune 1K · ~3 KB (nano)"],
    ["kitsune-10k", "Kitsune 10K · ~12 KB (micro)"],
    ["kitsune-50k", "Kitsune 50K · ~53 KB (mini)"],
    ["kitsune-100k", "Kitsune 100K · ~0.1 MB (ultra-tiny)"],
    ["kitsune-500k", "Kitsune 500K · ~0.5 MB (tiny)"],
    ["kitsune-1m", "Kitsune 1M · ~1.0 MB (fastest)"],
    ["kitsune-2m", "Kitsune 2M · ~2.1 MB (compact)"],
    ["kitsune-3m", "Kitsune 3M · ~3.0 MB (light)"],
    ["kitsune-5m", "Kitsune 5M · ~4.9 MB (balanced)"],
    ["kitsune-7m", "Kitsune 7M · ~6.7 MB (sharper)"],
    ["kitsune-10m", "Kitsune 10M · ~9.8 MB (stronger)"],
    ["kitsune-25m", "Kitsune 25M · ~24 MB (large local)"],
    ["kitsune-50m", "Kitsune 50M · ~48 MB (extra large)"],
    ["kitsune-100m", "Kitsune 100M · ~95 MB (max local)"],
  ];
  else if (p === "browserqwen") opts = BROWSER_QWEN_MODELS.map((m) => [m.id, m.label]);
  else if (p === "qwen35") opts = [
    ["kitsune-qwen3.5-0.8b-v2", "Kitsune Qwen3.5-0.8B v2 · Best Overall (52% AVG / 48% GSM8K, Local MLX)"],
    ["kitsune-qwen3.5-0.8b", "Kitsune Qwen3.5-0.8B v1 (Local MLX)"],
    ["kitsune-boost-r8", "Kitsune Qwen3-0.6B Boost r=8 (Local MLX)"],
    ["kitsune-ena-rp", "Ena RP · Fictional (Local MLX)"],
    ["kitsune-calypso-rp", "Calypso RP · Fictional (Local MLX)"],
    ["kitsune-madison-rp", "Madison RP · Opt-In Fictional CW (Local MLX)"],
  ];
  else if (p === "pollinations") opts = (await pollinationsModels()).map((m) => [m.id, m.label]);
  else if (p === "puter") opts = PUTER_MODELS.map((x) => [x, x ? (PREMIUM_PUTER_MODELS.has(x) ? `★ Premium · ${x}` : x) : "Puter's default"]);
  else if (p === "webgpu") { try { opts = (await webgpuModels()).map((m) => [m.id, `${m.id} · ${m.mb ? (m.mb / 1024).toFixed(1) + " GB" : ""}`]); } catch { opts = []; } opts.unshift(["", "Recommended for this device"]); }
  else return null;
  const cur = cfg().models?.[p] || "";
  const sel = document.createElement("select"); sel.className = "field ai-model"; sel.setAttribute("aria-label", "Model");
  sel.innerHTML = opts.map(([v, l]) => `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(l)}</option>`).join("");
  sel.onchange = () => setCfg({ models: { ...cfg().models, [p]: sel.value } });
  anchorRoot?.append(sel);
  return sel;
}

// ---------- a safe, rich markdown renderer for answers ----------
export function md(text) {
  const inline = (s) => esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/~~([^~]+)~~/g, "<del>$1</del>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, t, u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`);

  const blocks = String(text ?? "").split(/```/);
  return blocks.map((b, i) => {
    if (i % 2) {
      const m = b.match(/^([\w.+#-]*)\r?\n([\s\S]*)$/);
      const lang = (m?.[1] || "").trim();
      const code = (m ? m[2] : b).replace(/\n$/, "");
      return `<div class="ai-code-wrap"><div class="ai-code-head"><span>${esc(lang || "code")}</span><button type="button" class="ai-code-copy" data-copy-code aria-label="Copy code">Copy</button></div><pre class="ai-code"><code>${esc(code)}</code></pre></div>`;
    }
    const lines = b.split("\n"), out = [];
    let list = null, quote = [], table = [];
    const flushList = () => { if (list) { out.push(`</${list}>`); list = null; } };
    const flushQuote = () => { if (quote.length) { out.push(`<blockquote>${quote.map((l) => `<p>${inline(l)}</p>`).join("")}</blockquote>`); quote = []; } };
    const flushTable = () => {
      if (!table.length) return;
      const rows = table.map((r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
      const isSep = rows.length > 1 && rows[1].every((c) => /^:?-{2,}:?$/.test(c));
      if (isSep) {
        const head = `<thead><tr>${rows[0].map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead>`;
        const body = rows.slice(2).map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("");
        out.push(`<div class="ai-table-wrap"><table>${head}${body ? `<tbody>${body}</tbody>` : ""}</table></div>`);
      } else {
        table.forEach((r) => out.push(`<p>${inline(r)}</p>`));
      }
      table = [];
    };

    for (const raw of lines) {
      const line = raw.trimEnd(), t = line.trim();
      if (/^\|.+\|$/.test(t)) { flushList(); flushQuote(); table.push(t); continue; }
      flushTable();
      if (/^[-*_]{3,}$/.test(t)) { flushList(); flushQuote(); out.push("<hr>"); continue; }
      const bq = line.match(/^\s*>\s?(.*)/);
      if (bq) { flushList(); quote.push(bq[1]); continue; }
      flushQuote();
      const li = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)/);
      if (li) {
        const tag = /^\s*\d/.test(line) ? "ol" : "ul";
        if (list !== tag) { flushList(); list = tag; out.push(`<${list}>`); }
        out.push(`<li>${inline(li[1])}</li>`);
        continue;
      }
      flushList();
      const h = line.match(/^(#{1,4})\s+(.*)/);
      if (h) { const lvl = Math.min(4, h[1].length + 1); out.push(`<h${lvl}>${inline(h[2])}</h${lvl}>`); }
      else if (t) out.push(`<p>${inline(line)}</p>`);
    }
    flushTable(); flushQuote(); flushList();
    return out.join("");
  }).join("");
}

// ---------- a ready-made "ask" panel used across Kitsune ----------
// askPanel({ title, system, prompt, context }) streams the answer and lets you ask follow-ups.
export async function askPanel({ title = "Ask AI", system = "", prompt = "", context = "", quote = "" } = {}) {
  if (!(await ensure())) return;
  const msgs = [{ role: "system", content: (system || "You are a helpful reading companion inside Kitsune, a reading app. Be clear and concise; use short paragraphs or lists.") + (context ? `\n\nContext:\n${context.slice(0, 14000)}` : "") }];
  let ctl = null;
  const m = modal({ title, wide: true, onClose: () => ctl?.abort(), body: `${quote ? `<blockquote class="ai-quote">${esc(quote.slice(0, 600))}${quote.length > 600 ? "…" : ""}</blockquote>` : ""}
    <div class="ai-thread" id="ai-th" aria-live="polite"></div>
    <form class="ai-compose" id="ai-f"><textarea class="field" id="ai-q" rows="1" placeholder="Ask a follow-up…" aria-label="Your question"></textarea><button class="btn btn-accent" type="submit" id="ai-send">Ask</button></form>
    <p class="ai-foot"><span>${esc(engineName())}</span> · <button type="button" class="linkish" id="ai-eng">change engine</button></p>` });
  const th = $("#ai-th", m.root);
  const send = async (q) => {
    msgs.push({ role: "user", content: q });
    th.insertAdjacentHTML("beforeend", `<div class="ai-msg ai-user">${esc(q.length > 400 && prompt === q ? q.slice(0, 160) + "…" : q)}</div><div class="ai-msg ai-bot"><span class="ai-status">Starting…</span><div class="ai-text"></div></div>`);
    const bot = th.lastElementChild, out = $(".ai-text", bot), st = $(".ai-status", bot); let text = "";
    ctl = new AbortController(); $("#ai-send", m.root).textContent = "Stop";
    try {
      text = await chat(msgs, { signal: ctl.signal, onToken: (t) => { text += t; st.textContent = ""; out.innerHTML = md(text); th.scrollTop = th.scrollHeight; }, onStatus: (s, p) => (st.textContent = s ? s + (p != null && p < 1 ? ` ${Math.round(p * 100)}%` : "") : "") });
      msgs.push({ role: "assistant", content: text });
    } catch (e) { if (e.name !== "AbortError") st.textContent = e.message; }
    if (!text && !st.textContent) st.textContent = "No answer.";
    ctl = null; $("#ai-send", m.root).textContent = "Ask";
    bot.insertAdjacentHTML("beforeend", text ? `<button type="button" class="btn btn-sm ai-copy">Copy</button>` : "");
  };
  m.root.addEventListener("click", (e) => {
    const cc = e.target.closest("[data-copy-code]");
    if (cc) { const code = cc.closest(".ai-code-wrap")?.querySelector("code")?.innerText || ""; navigator.clipboard?.writeText(code).then(() => { cc.textContent = "Copied"; setTimeout(() => { cc.textContent = "Copy"; }, 1400); }, () => toast("Couldn't copy.")); return; }
    const c = e.target.closest(".ai-copy"); if (c) navigator.clipboard?.writeText(c.parentElement?.querySelector(".ai-text")?.innerText || "").then(() => toast("Copied."), () => toast("Couldn't copy."));
  });
  $("#ai-eng", m.root).onclick = async () => { await setup(); $(".ai-foot span", m.root).textContent = engineName(); };
  $("#ai-f", m.root).onsubmit = (e) => { e.preventDefault(); if (ctl) return ctl.abort(); const q = $("#ai-q", m.root).value.trim(); if (!q) return; $("#ai-q", m.root).value = ""; send(q); };
  $("#ai-q", m.root).addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (e.isComposing || e.keyCode === 229) return; $("#ai-f", m.root).requestSubmit(); } });
  if (prompt) send(prompt); else $("#ai-q", m.root).focus();
}

// ---------- a picture of a passage ----------
const STYLE_WORDS = { "": "detailed storybook illustration", watercolor: "soft watercolor illustration", ink: "black ink drawing, cross-hatching", manga: "manga panel, clean ink lines, screentone", oil: "classical oil painting, rich light" };
const styleSeg = (id) => `<div class="seg" id="${id}">${[["", "Illustration"], ["watercolor", "Watercolor"], ["ink", "Ink"], ["manga", "Manga"], ["oil", "Oil painting"]].map(([v, n], i) => `<button type="button" data-v="${v}" aria-pressed="${i === 0}">${n}</button>`).join("")}</div>`;
async function loadInTurn(imgs) { for (const im of imgs) { const w = im.nextElementSibling; if (w) w.textContent = "Painting…"; await new Promise((ok) => { im.onload = im.onerror = ok; im.src = im.dataset.src; }); if (w) w.textContent = im.naturalWidth ? "" : "Couldn't make this one"; } }
export async function illustrate(text, { title = "" } = {}) {
  const base = String(text).replace(/\s+/g, " ").trim().slice(0, 600);
  const m = modal({ title: "Picture this", wide: true, body: `<blockquote class="ai-quote">${esc(base.slice(0, 300))}${base.length > 300 ? "…" : ""}</blockquote>${styleSeg("il-s")}<div class="ai-grid" id="il-g" style="margin-top:12px"><p class="hint">Imagining the scene…</p></div><p class="hint" style="margin:6px 0 0">Pictures by Pollinations: this passage is sent to pollinations.ai.</p>`,
    actions: `<button class="btn" type="button" id="il-again">Another</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
  let style = "", prompt = base.slice(0, 300);
  if (cfg().provider) { try { const t = await chat([{ role: "system", content: "Turn this book passage into one vivid image-generation prompt under 50 words: the setting, who is there, what is happening, mood and lighting. No text or letters in the image. Reply with the prompt only." }, { role: "user", content: base }]); if (t.trim()) prompt = t.trim().replace(/^["']|["']$/g, "").slice(0, 400); } catch {} }
  const make = () => { const u = imageUrl(`${prompt}, ${STYLE_WORDS[style]}${title ? `, scene from the book ${title}` : ""}, no text`, { size: "wide" }); $("#il-g", m.root).innerHTML = `<figure class="ai-pic" style="grid-column:1/-1"><img data-src="${esc(u)}" alt="An illustration of the passage"><span class="ai-wait"></span><figcaption><a class="icon-btn" href="${esc(u)}" target="_blank" rel="noopener" aria-label="Open full size">${icon("download")}</a></figcaption></figure>`; loadInTurn([...m.root.querySelectorAll("#il-g img")]); };
  m.root.addEventListener("click", (e) => { const b = e.target.closest("#il-s [data-v]"); if (b) { style = b.dataset.v; $$("#il-s [data-v]", m.root).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); make(); } if (e.target.closest("#il-again")) make(); });
  make();
}

// ---------- a cover for a book or manga ----------
export async function coverDialog(item, after = () => {}) {
  const kind = item.type === "manga" ? "manga volume cover art" : item.type === "comic" ? "comic book cover art" : "book cover illustration";
  const m = modal({ title: "Make a cover · " + item.title, wide: true, body: `<p class="muted" style="margin-top:0">Pick one to use as the cover in your library. The title${item.author ? " and author are" : " is"} sent to Pollinations (pollinations.ai) to make them.</p>${styleSeg("cv-s")}<div class="ai-grid" id="cv-g" style="margin-top:12px"></div>`,
    actions: `<button class="btn" type="button" id="cv-more">Make 4 more</button><button class="btn btn-accent" type="button" data-close>Done</button>` });
  let style = "";
  const make = () => {
    const prompt = `${kind} for "${item.title}"${item.author ? ` by ${item.author}` : ""}${item.series ? `, series ${item.series}` : ""}, ${STYLE_WORDS[style]}, striking composition, no text, no letters, no title`;
    $("#cv-g", m.root).innerHTML = Array.from({ length: 4 }, () => { const u = imageUrl(prompt, { size: "cover" }); return `<figure class="ai-pic ai-cover"><img data-src="${esc(u)}" alt="A cover choice"><span class="ai-wait">Waiting…</span><figcaption><button class="btn btn-sm btn-accent" type="button" data-use="${esc(u)}">Use this</button></figcaption></figure>`; }).join("");
    loadInTurn([...m.root.querySelectorAll("#cv-g img")]);
  };
  m.root.addEventListener("click", async (e) => {
    const b = e.target.closest("#cv-s [data-v]"); if (b) { style = b.dataset.v; $$("#cv-s [data-v]", m.root).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); make(); }
    if (e.target.closest("#cv-more")) make();
    const use = e.target.closest("[data-use]");
    if (use) {
      use.disabled = true; use.textContent = "Saving…";
      try {
        const r = await fetch("/api/browse/img?url=" + encodeURIComponent(use.dataset.use)); if (!r.ok) throw new Error();
        const { saveItem } = await import("./store.js");
        item.coverBlob = await r.blob(); item.aiCover = true; item.coverV = Date.now();
        await saveItem(item); m.close(); toast("New cover saved."); after();
      } catch { use.disabled = false; use.textContent = "Use this"; toast("Couldn't save that picture. Try another."); }
    }
  });
  make();
}
