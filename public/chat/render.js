// Kitsune Chat — Rich Multimodal & Telemetry Card Renderers
// Pure DOM/HTML helpers + Web Audio melody player + image/waveform canvas drawing.

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function fmtNum(n, d = 2) {
  const v = Number(n);
  return Number.isFinite(v) ? v.toFixed(d) : "—";
}

export function fmtPct(n) {
  const v = Number(n);
  return Number.isFinite(v) ? `${(v * 100).toFixed(1)}%` : "—";
}

export function kvCell(label, val) {
  if (val === null || val === undefined || val === "") return "";
  return `<div class="kv-cell"><span>${esc(label)}</span><strong>${esc(val)}</strong></div>`;
}

export function drawPixelsToCanvas(canvas, imgData, pixelated = true) {
  if (!canvas || !imgData?.pixels) return;
  const { width, height = width, pixels } = imgData;
  canvas.width = width;
  canvas.height = height;
  canvas.classList.toggle("smooth", !pixelated);
  const ctx = canvas.getContext("2d");
  const id = ctx.createImageData(width, height);
  if (pixels.length === width * height * 4) {
    id.data.set(pixels);
  } else {
    for (let i = 0; i < width * height; i++) {
      id.data[i * 4] = pixels[i * 3] || 0;
      id.data[i * 4 + 1] = pixels[i * 3 + 1] || 0;
      id.data[i * 4 + 2] = pixels[i * 3 + 2] || 0;
      id.data[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(id, 0, 0);
}

export function drawWaveform(canvas, samples) {
  if (!canvas || !samples?.length) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth || 420;
  const h = canvas.clientHeight || 64;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const mid = h / 2;
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.beginPath();
  ctx.moveTo(0, mid);
  ctx.lineTo(w, mid);
  ctx.stroke();

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, "#f2a65a");
  grad.addColorStop(0.5, "#4ecdc4");
  grad.addColorStop(1, "#a78bfa");
  ctx.strokeStyle = grad;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  const step = Math.max(1, Math.floor(samples.length / w));
  for (let x = 0; x < w; x++) {
    const start = x * step;
    let peak = 0;
    for (let i = 0; i < step && start + i < samples.length; i++) {
      const a = Math.abs(samples[start + i]);
      if (a > peak) peak = a;
    }
    const y = peak * (h * 0.44);
    ctx.moveTo(x, mid - y);
    ctx.lineTo(x, mid + y);
  }
  ctx.stroke();
}

export function drawPianoRoll(canvas, notes, totalSec) {
  if (!canvas || !notes?.length) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth || 420;
  const h = canvas.clientHeight || 64;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const dur = Math.max(0.5, totalSec || 4);
  const midis = notes.map((n) => n.midi);
  const lo = Math.min(...midis) - 1;
  const hi = Math.max(...midis) + 1;
  const span = Math.max(1, hi - lo);

  for (const n of notes) {
    const x = (n.startSec / dur) * (w - 8) + 4;
    const nw = Math.max(4, (n.durSec / dur) * (w - 8) - 2);
    const y = h - 8 - ((n.midi - lo) / span) * (h - 16);
    ctx.fillStyle = "rgba(78, 205, 196, 0.88)";
    ctx.beginPath();
    ctx.roundRect(x, y - 4, nw, 7, 3);
    ctx.fill();
  }
}

let sharedAudioCtx = null;
function getAudioCtx() {
  if (!sharedAudioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx?.state === "suspended") sharedAudioCtx.resume().catch(() => {});
  return sharedAudioCtx;
}

export function playMelody(melody) {
  const ctx = getAudioCtx();
  if (!ctx || !melody?.notes?.length) return false;
  const now = ctx.currentTime + 0.04;
  const type = ["sine", "triangle", "square", "sawtooth"].includes(melody.timbre) ? melody.timbre : "triangle";
  for (const n of melody.notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(n.hz, now + n.startSec);
    gain.gain.setValueAtTime(0.0001, now + n.startSec);
    gain.gain.linearRampToValueAtTime(0.14, now + n.startSec + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + n.startSec + Math.max(0.08, n.durSec));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + n.startSec);
    osc.stop(now + n.startSec + Math.max(0.1, n.durSec + 0.03));
  }
  return true;
}

export function playWavBytes(wavBytes) {
  if (!wavBytes) return;
  const blob = new Blob([wavBytes], { type: "audio/wav" });
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  const cleanup = () => URL.revokeObjectURL(url);
  audio.onended = cleanup;
  audio.onerror = cleanup;
  audio.play().catch(cleanup);
}

export function downloadBlob(data, filename, mime) {
  const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function speakWithProsody(text, prosody) {
  if (!("speechSynthesis" in window) || !text) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (prosody && typeof prosody === "object") {
    if (Number.isFinite(prosody.rate)) u.rate = Math.max(0.6, Math.min(1.6, prosody.rate));
    if (Number.isFinite(prosody.pitch)) u.pitch = Math.max(0.6, Math.min(1.5, prosody.pitch));
  }
  window.speechSynthesis.speak(u);
  return true;
}

export function renderCandidatesHtml(candidates) {
  if (!candidates?.length) return "";
  const items = candidates
    .map(
      (c, i) => `
    <div class="cand-item ${i === 0 ? "winner" : ""}">
      <div class="cand-head">
        <span>${i === 0 ? "★ WINNER" : `Candidate #${i + 1}`} · temp=${fmtNum(c.temperature, 2)}</span>
        <span>score ${fmtNum(c.score, 3)}</span>
      </div>
      <div>${esc(c.text || "(empty)")}</div>
    </div>`
    )
    .join("");
  return `<details class="candidates-box"><summary>Best-of-${candidates.length} Reranker Breakdown (top score ${fmtNum(candidates[0].score, 3)})</summary>${items}</details>`;
}

export function renderPlanHtml(plan) {
  if (!plan) return "";
  const nodes = (plan.pipeline || [])
    .map((p, i) => `${i > 0 ? `<span class="plan-arrow">→</span>` : ""}<span class="plan-node">${esc(p)}</span>`)
    .join("");
  const grid = [
    kvCell("Primary Route", `${plan.primaryRoute} (${fmtPct(plan.routes?.[0]?.confidence)})`),
    kvCell("Chosen LLM", plan.llmModel),
    kvCell("Query Intent", plan.queryIntent?.label),
    kvCell("Domain Topic", plan.domainTopic?.label),
    kvCell("Safety", plan.safety?.label),
    kvCell("Tool Choice", plan.toolChoice?.label),
    kvCell("Search Scope", plan.searchScope?.label),
    kvCell("Response Len", plan.responseLen?.label),
    kvCell("Summarize", plan.summarizeStyle?.label),
    kvCell("Citation Style", plan.citationStyle?.label),
    kvCell("Voice Tone", plan.voiceTone?.label),
    kvCell("Device Tier", plan.deviceTier?.label),
  ].join("");
  return `<div class="rich-block">
    <div class="rich-title"><span>Execution Plan · ${esc(plan.version || "omni")}</span></div>
    <div class="plan-flow">${nodes}</div>
    <div class="kv-grid">${grid}</div>
  </div>`;
}

export function renderAnalysisHtml(a) {
  if (!a) return "";
  const core = [
    kvCell("Sentiment", a.sentiment?.label),
    kvCell("Emotion", a.emotion?.label),
    kvCell("Intent", a.intent?.label),
    kvCell("Safety", a.safety?.label),
    kvCell("Genre", a.genre?.label),
    kvCell("Difficulty", a.difficulty?.label),
    kvCell("Language", a.language?.label),
    kvCell("Setting", a.setting?.label),
    kvCell("Time", a.timeofday?.label),
    kvCell("Season", a.season?.label),
    kvCell("Weather", a.weather?.label),
    kvCell("Theme", a.themepick?.label),
  ].join("");
  const intel = a.intelligence
    ? [
        kvCell("Query Intent", a.intelligence.queryIntent?.label),
        kvCell("Writing Style", a.intelligence.writingStyle?.label),
        kvCell("Code Lang", a.intelligence.codeLang?.label),
        kvCell("Math Type", a.intelligence.mathType?.label),
        kvCell("Study Mode", a.intelligence.studyMode?.label),
        kvCell("Domain", a.intelligence.domainTopic?.label),
      ].join("")
    : "";
  const dir = a.direction
    ? [
        kvCell("Art Medium", a.direction.artMedium?.label),
        kvCell("Camera", a.direction.cameraAngle?.label),
        kvCell("Lighting", a.direction.lighting?.label),
        kvCell("Biome", a.direction.biome?.label),
        kvCell("Music Key", a.direction.musicKey?.label),
        kvCell("Instrument", a.direction.instrument?.label),
        kvCell("Color Harmony", a.direction.colorHarmony?.label),
        kvCell("Voice Tone", a.direction.voiceTone?.label),
      ].join("")
    : "";
  return `<div class="rich-block">
    <div class="rich-title"><span>Deep Neural Analysis (${intel ? "Core + Packs 2/3/4" : "Core 25-Model"})</span></div>
    <div class="kv-grid">${core}</div>
    ${intel ? `<div class="rich-title" style="margin-top:10px"><span>Intelligence</span></div><div class="kv-grid">${intel}</div>` : ""}
    ${dir ? `<div class="rich-title" style="margin-top:10px"><span>Creative Direction</span></div><div class="kv-grid">${dir}</div>` : ""}
  </div>`;
}

export function renderPaletteHtml(palette, gradient) {
  const colors = Array.isArray(palette) ? palette : palette?.colors || palette?.palette || [];
  const sw = colors
    .map((c) => {
      const hex = typeof c === "string" ? c : c.hex || "#888888";
      return `<div class="swatch"><div class="swatch-box" data-copy-hex="${esc(hex)}" style="background:${esc(hex)}" title="Copy ${esc(hex)}"></div><span>${esc(hex)}</span></div>`;
    })
    .join("");
  let gradCss = "";
  if (gradient?.stops?.length >= 2) {
    gradCss = `linear-gradient(90deg, ${gradient.stops.join(", ")})`;
  } else if (colors.length >= 2) {
    const hexes = colors.map((c) => (typeof c === "string" ? c : c?.hex)).filter(Boolean);
    if (hexes.length >= 2) gradCss = `linear-gradient(90deg, ${hexes.join(", ")})`;
  }
  return `<div class="rich-block">
    <div class="rich-title"><span>Generated Palette &amp; Gradient</span><span>click swatch to copy</span></div>
    <div class="palette-swatches">${sw || `<span class="empty-note">No swatches returned.</span>`}</div>
    ${gradCss ? `<div class="gradient-bar" style="background:${esc(gradCss)}"></div>` : ""}
  </div>`;
}

export function renderSearchHtml(sr) {
  if (!sr) return "";
  const cites = (sr.citations || sr.sources || [])
    .slice(0, 8)
    .map(
      (c, i) => `
    <a class="cite-item" href="${esc(/^https?:\/\//i.test(String(c.url || "")) ? c.url : "#")}" target="_blank" rel="noopener noreferrer">
      <div class="cite-num">${c.index || i + 1}</div>
      <div>
        <div class="cite-title">${esc(c.title || c.url)}</div>
        <div class="cite-host">${esc(c.host || "")}${c.corroboratedBy > 1 ? ` · corroborated ×${c.corroboratedBy}` : ""}</div>
      </div>
    </a>`
    )
    .join("");
  const follow = (sr.followUps || [])
    .map((f) => `<button type="button" class="followup-btn" data-followup="${esc(f)}">↳ ${esc(f)}</button>`)
    .join("");
  return `<div class="rich-block">
    <div class="rich-title">
      <span>Agent Web Search · ${esc(sr.intent || "general")}</span>
      <span>${fmtPct(sr.confidence)} conf · ${sr.telemetry?.elapsedMs ?? 0}ms</span>
    </div>
    ${cites ? `<div class="cite-list">${cites}</div>` : `<div class="empty-note">No verified citations returned.</div>`}
    ${follow ? `<div class="followup-row">${follow}</div>` : ""}
  </div>`;
}
