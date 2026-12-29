// Kitsune BYOK API Key Support — 18 AI Providers (stored strictly locally in localStorage).
// Keys never leave the browser except directly in Authorization headers to the chosen provider.

const KEYS_STORAGE = "kitsune.ai.keys.v1";
const CUSTOM_URL_STORAGE = "kitsune.ai.customUrl.v1";

export const API_PROVIDERS = {
  openai: {
    id: "openai",
    name: "OpenAI",
    format: "openai",
    baseUrl: "https://api.openai.com/v1/chat/completions",
    placeholder: "sk-...",
    docsUrl: "https://platform.openai.com/api-keys",
    defaultModel: "gpt-5.6-terra",
    models: ["gpt-6-astra", "gpt-6-sol", "gpt-6-luna", "gpt-5.6-sol", "gpt-5.6-terra", "gpt-5.6-luna", "gpt-5.3-codex", "gpt-5", "gpt-4.1-mini"],
  },
  anthropic: {
    id: "anthropic",
    name: "Anthropic (Claude)",
    format: "anthropic",
    baseUrl: "https://api.anthropic.com/v1/messages",
    placeholder: "sk-ant-...",
    docsUrl: "https://console.anthropic.com/settings/keys",
    defaultModel: "claude-sonnet-5-6",
    models: ["claude-fable-5-2", "claude-opus-5-6", "claude-sonnet-5-6", "claude-haiku-5-5"],
  },
  gemini: {
    id: "gemini",
    name: "Google Gemini",
    format: "openai",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    placeholder: "AIza...",
    docsUrl: "https://aistudio.google.com/apikey",
    defaultModel: "gemini-4-neon",
    models: ["gemini-4-carbon", "gemini-4-neon", "gemini-helium", "gemini-3.8-flash", "gemini-3.5-flash-lite"],
  },
  openrouter: {
    id: "openrouter",
    name: "OpenRouter",
    format: "openai",
    baseUrl: "https://openrouter.ai/api/v1/chat/completions",
    placeholder: "sk-or-...",
    docsUrl: "https://openrouter.ai/keys",
    defaultModel: "anthropic/claude-sonnet-5-6",
    models: [
      "openai/gpt-6-astra",
      "openai/gpt-5.6-sol",
      "anthropic/claude-fable-5-2",
      "anthropic/claude-opus-5-6",
      "anthropic/claude-sonnet-5-6",
      "google/gemini-4-carbon",
      "google/gemini-4-neon",
      "google/gemini-helium",
      "x-ai/grok-4.7",
      "deepseek/deepseek-v4-pro",
      "deepseek/deepseek-v4.1-flash",
      "mistralai/mistral-large-4",
      "qwen/qwen4-max",
      "meta-llama/llama-4-maverick",
    ],
  },
  groq: {
    id: "groq",
    name: "Groq",
    format: "openai",
    baseUrl: "https://api.groq.com/openai/v1/chat/completions",
    placeholder: "gsk_...",
    docsUrl: "https://console.groq.com/keys",
    defaultModel: "llama-3.3-70b-versatile",
    models: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "deepseek-r1-distill-llama-70b", "qwen-qwq-32b", "gemma2-9b-it"],
  },
  deepseek: {
    id: "deepseek",
    name: "DeepSeek",
    format: "openai",
    baseUrl: "https://api.deepseek.com/v1/chat/completions",
    placeholder: "sk-...",
    docsUrl: "https://platform.deepseek.com/api_keys",
    defaultModel: "deepseek-v4.1-flash",
    models: ["deepseek-v4-pro", "deepseek-v4.1-flash", "deepseek-flash", "deepseek-chat", "deepseek-reasoner"],
  },
  mistral: {
    id: "mistral",
    name: "Mistral",
    format: "openai",
    baseUrl: "https://api.mistral.ai/v1/chat/completions",
    placeholder: "mistral-...",
    docsUrl: "https://console.mistral.ai/api-keys/",
    defaultModel: "mistral-large-4",
    models: ["mistral-large-4", "mistral-5-flash", "mistral-5-nano", "mistral-large-latest", "codestral-latest"],
  },
  xai: {
    id: "xai",
    name: "xAI (Grok)",
    format: "openai",
    baseUrl: "https://api.x.ai/v1/chat/completions",
    placeholder: "xai-...",
    docsUrl: "https://console.x.ai/",
    defaultModel: "grok-4.7",
    models: ["grok-4.7", "grok-4.6", "grok-4.3", "grok-4.20"],
  },
  perplexity: {
    id: "perplexity",
    name: "Perplexity",
    format: "openai",
    baseUrl: "https://api.perplexity.ai/chat/completions",
    placeholder: "pplx-...",
    docsUrl: "https://www.perplexity.ai/settings/api",
    defaultModel: "sonar-pro",
    models: ["sonar-pro", "sonar-reasoning-pro", "sonar"],
  },
  together: {
    id: "together",
    name: "Together AI",
    format: "openai",
    baseUrl: "https://api.together.xyz/v1/chat/completions",
    placeholder: "tgp_...",
    docsUrl: "https://api.together.ai/settings/api-keys",
    defaultModel: "meta-llama/Llama-4-Maverick-17B-128E-Instruct-FP8",
    models: ["meta-llama/Llama-4-Maverick-17B-128E-Instruct-FP8", "Qwen/Qwen3-235B-A22B-fp8-tput", "deepseek-ai/DeepSeek-R1"],
  },
  fireworks: {
    id: "fireworks",
    name: "Fireworks AI",
    format: "openai",
    baseUrl: "https://api.fireworks.ai/inference/v1/chat/completions",
    placeholder: "fw_...",
    docsUrl: "https://fireworks.ai/account/api-keys",
    defaultModel: "accounts/fireworks/models/llama4-maverick-instruct-basic",
    models: [
      "accounts/fireworks/models/llama4-maverick-instruct-basic",
      "accounts/fireworks/models/deepseek-r1",
      "accounts/fireworks/models/qwen3-235b-a22b",
    ],
  },
  cerebras: {
    id: "cerebras",
    name: "Cerebras",
    format: "openai",
    baseUrl: "https://api.cerebras.ai/v1/chat/completions",
    placeholder: "csk-...",
    docsUrl: "https://cloud.cerebras.ai/",
    defaultModel: "llama-3.3-70b",
    models: ["llama-3.3-70b", "llama3.1-8b", "qwen-3-32b"],
  },
  cohere: {
    id: "cohere",
    name: "Cohere",
    format: "openai",
    baseUrl: "https://api.cohere.ai/compatibility/v1/chat/completions",
    placeholder: "cohere-...",
    docsUrl: "https://dashboard.cohere.com/api-keys",
    defaultModel: "command-a-03-2025",
    models: ["command-a-03-2025", "command-r-plus-08-2024", "command-r-08-2024"],
  },
  huggingface: {
    id: "huggingface",
    name: "Hugging Face",
    format: "openai",
    baseUrl: "https://router.huggingface.co/v1/chat/completions",
    placeholder: "hf_...",
    docsUrl: "https://huggingface.co/settings/tokens",
    defaultModel: "Qwen/Qwen2.5-72B-Instruct",
    models: ["Qwen/Qwen2.5-72B-Instruct", "meta-llama/Llama-3.3-70B-Instruct", "mistralai/Mistral-Small-24B-Instruct-2501"],
  },
  deepinfra: {
    id: "deepinfra",
    name: "DeepInfra",
    format: "openai",
    baseUrl: "https://api.deepinfra.com/v1/openai/chat/completions",
    placeholder: "di-...",
    docsUrl: "https://deepinfra.com/dash/api_keys",
    defaultModel: "meta-llama/Llama-3.3-70B-Instruct",
    models: ["meta-llama/Llama-3.3-70B-Instruct", "deepseek-ai/DeepSeek-R1", "Qwen/Qwen2.5-72B-Instruct"],
  },
  sambanova: {
    id: "sambanova",
    name: "SambaNova",
    format: "openai",
    baseUrl: "https://api.sambanova.ai/v1/chat/completions",
    placeholder: "sn-...",
    docsUrl: "https://cloud.sambanova.ai/apis",
    defaultModel: "Meta-Llama-3.3-70B-Instruct",
    models: ["Meta-Llama-3.3-70B-Instruct", "DeepSeek-R1", "Qwen2.5-72B-Instruct"],
  },
  nvidia: {
    id: "nvidia",
    name: "NVIDIA NIM",
    format: "openai",
    baseUrl: "https://integrate.api.nvidia.com/v1/chat/completions",
    placeholder: "nvapi-...",
    docsUrl: "https://build.nvidia.com/",
    defaultModel: "meta/llama-3.3-70b-instruct",
    models: ["meta/llama-3.3-70b-instruct", "deepseek-ai/deepseek-r1", "nvidia/llama-3.1-nemotron-70b-instruct"],
  },
  custom: {
    id: "custom",
    name: "Custom OpenAI-Compatible",
    format: "openai",
    baseUrl: "",
    placeholder: "optional-key",
    docsUrl: "",
    defaultModel: "",
    models: [],
  },
};

function readKeys() {
  try { return JSON.parse(localStorage.getItem(KEYS_STORAGE) || "{}"); } catch { return {}; }
}
function writeKeys(obj) {
  try { localStorage.setItem(KEYS_STORAGE, JSON.stringify(obj)); } catch {}
}

export function getApiKey(providerId) {
  return String(readKeys()[providerId] || "").trim();
}
export function setApiKey(providerId, key) {
  const k = readKeys();
  const v = String(key || "").trim();
  if (v) k[providerId] = v;
  else delete k[providerId];
  writeKeys(k);
}
export function removeApiKey(providerId) {
  setApiKey(providerId, "");
}
export function getCustomEndpoint() {
  try { return String(localStorage.getItem(CUSTOM_URL_STORAGE) || "").trim(); } catch { return ""; }
}
export function setCustomEndpoint(url) {
  try { localStorage.setItem(CUSTOM_URL_STORAGE, String(url || "").trim()); } catch {}
}
export function maskKey(key) {
  const s = String(key || "").trim();
  if (!s) return "";
  if (s.length <= 8) return "••••";
  return `${s.slice(0, 4)}…${s.slice(-4)}`;
}
export function listConfiguredProviders() {
  const keys = readKeys();
  return Object.keys(API_PROVIDERS).filter((id) => Boolean(keys[id]));
}

export async function chatWithApiKey(
  providerId,
  messages,
  { model, maxTokens = 1024, temperature = 0.7, onToken, signal, baseUrl } = {}
) {
  const spec = API_PROVIDERS[providerId];
  if (!spec) throw new Error(`Unknown API provider: ${providerId}`);
  const apiKey = getApiKey(providerId);
  if (!apiKey && providerId !== "custom") {
    throw new Error(`No API key set for ${spec.name}. Add one via Kitsune AI Keys settings.`);
  }
  const url = baseUrl || (providerId === "custom" ? getCustomEndpoint() : spec.baseUrl);
  if (!url) throw new Error("Set a custom OpenAI-compatible endpoint URL first.");
  const chosenModel = model || spec.defaultModel;
  if (!chosenModel) throw new Error(`Choose a model for ${spec.name}.`);

  if (spec.format === "anthropic") {
    const sys = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n");
    const body = {
      model: chosenModel,
      max_tokens: maxTokens,
      temperature,
      ...(sys ? { system: sys } : {}),
      messages: messages.filter((m) => m.role !== "system"),
    };
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(body),
      signal,
    });
    if (!res.ok) throw new Error(`${spec.name} error (${res.status}): ${await res.text()}`);
    const data = await res.json();
    const text = (data?.content || []).map((c) => c?.text || "").join("");
    if (onToken && text) onToken(text);
    return text;
  }

  const headers = { "Content-Type": "application/json" };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  if (providerId === "openrouter") {
    headers["HTTP-Referer"] = typeof location !== "undefined" ? location.origin : "https://kitsune.app";
    headers["X-Title"] = "Kitsune";
  }

  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({ model: chosenModel, messages, max_tokens: maxTokens, temperature, stream: Boolean(onToken) }),
    signal,
  });
  if (!res.ok) throw new Error(`${spec.name} error (${res.status}): ${await res.text()}`);

  if (onToken && res.body) {
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "", full = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop() || "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const payload = trimmed.slice(5).trim();
        if (payload === "[DONE]") continue;
        try {
          const piece = JSON.parse(payload)?.choices?.[0]?.delta?.content || "";
          if (piece) { full += piece; onToken(piece); }
        } catch {}
      }
    }
    return full;
  }

  const data = await res.json();
  const text = String(data?.choices?.[0]?.message?.content ?? "");
  if (onToken && text) onToken(text);
  return text;
}
