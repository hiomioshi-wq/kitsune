// Kitsune Studio — Standalone Writing & Notebook Desk
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const THEMES = ["dusk", "paper", "sepia", "matcha", "oled"];
const FONTS = {
  literata: '"Literata", Georgia, serif',
  newsreader: '"Newsreader", Georgia, serif',
  sans: '"Plus Jakarta Sans", system-ui, sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, monospace',
};

const store = {
  get(k, fb) { try { const v = localStorage.getItem(`kitsuneStudio.${k}`); return v ? JSON.parse(v) : fb; } catch { return fb; } },
  set(k, v) { try { localStorage.setItem(`kitsuneStudio.${k}`, JSON.stringify(v)); } catch {} },
};

const defaultDrafts = [
  {
    id: "welcome",
    title: "Welcome to Kitsune Studio",
    body: "# A Quiet Place to Write\n\nEverything you type here stays right on your device in `localStorage`. No accounts, no distractions.\n\n> Turn on **Split Preview** in the top bar to see your Markdown formatted live beside your draft.\n\n- Click **+ New Draft** to start a fresh story, chapter, or journal entry.\n- Pick an **Ambience** soundscape (Soft Rain, Night Wind, or Warm Tone).\n- Click **Export** to save your draft as `.md`, `.txt`, or `.html`.",
    updated: Date.now(),
  },
];

const state = {
  prefs: { theme: "dusk", font: "literata", size: 18, goal: 500, split: false, ...store.get("prefs", {}) },
  drafts: store.get("drafts", defaultDrafts),
  activeId: null,
  audioNodes: null,
};
if (!state.drafts.length) state.drafts = [...defaultDrafts];
state.activeId = state.drafts[0].id;

const savePrefs = () => store.set("prefs", state.prefs);
const saveDrafts = () => store.set("drafts", state.drafts);

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, 2100);
}

function activeDraft() {
  return state.drafts.find((d) => d.id === state.activeId) || state.drafts[0];
}

function countWords(txt) {
  const t = String(txt || "").trim();
  return t ? t.split(/\s+/).length : 0;
}

function renderMd(md) {
  const lines = String(md || "").replace(/\r\n?/g, "\n").split("\n");
  const out = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    let html = esc(line)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
    if (/^###\s+/.test(line)) out.push(`<h3>${html.replace(/^###\s+/, "")}</h3>`);
    else if (/^##\s+/.test(line)) out.push(`<h2>${html.replace(/^##\s+/, "")}</h2>`);
    else if (/^#\s+/.test(line)) out.push(`<h1>${html.replace(/^#\s+/, "")}</h1>`);
    else if (/^&gt;\s+/.test(html)) out.push(`<blockquote>${html.replace(/^&gt;\s+/, "")}</blockquote>`);
    else if (/^[-*]\s+/.test(line)) out.push(`<p>• ${html.replace(/^[-*]\s+/, "")}</p>`);
    else out.push(`<p>${html}</p>`);
  }
  return out.join("");
}

function applyPrefs() {
  document.documentElement.dataset.theme = state.prefs.theme;
  document.documentElement.style.setProperty("--ed-font", FONTS[state.prefs.font] || FONTS.literata);
  document.documentElement.style.setProperty("--ed-size", `${state.prefs.size}px`);
  $("#font-select").value = state.prefs.font;
  $("#size-range").value = String(state.prefs.size);
  $("#st-workspace").classList.toggle("split", !!state.prefs.split);
  $("#preview-pane").hidden = !state.prefs.split;
  $("#preview-toggle").classList.toggle("active", !!state.prefs.split);
  if (state.prefs.split) $("#preview-pane").innerHTML = renderMd($("#doc-body").value);
}

function renderDraftList() {
  $("#draft-list").innerHTML = state.drafts.map((d) => `
    <div class="draft-item ${d.id === state.activeId ? "active" : ""}" data-id="${esc(d.id)}" role="button" tabindex="0">
      <div style="min-width:0;flex:1">
        <strong>${esc(d.title || "Untitled draft")}</strong>
        <span>${countWords(d.body)} words</span>
      </div>
      ${state.drafts.length > 1 ? `<button class="draft-del" data-del="${esc(d.id)}" type="button" title="Delete draft" aria-label="Delete draft">×</button>` : ""}
    </div>
  `).join("");

  $$(".draft-item", $("#draft-list")).forEach((el) => {
    const open = (e) => {
      if (e.target.closest("[data-del]")) return;
      state.activeId = el.dataset.id;
      loadActiveDraft();
    };
    el.onclick = open;
    el.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        if (e.target.closest("[data-del]")) return;
        e.preventDefault();
        open(e);
      }
    };
  });
  $$("[data-del]", $("#draft-list")).forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const id = btn.dataset.del;
      state.drafts = state.drafts.filter((d) => d.id !== id);
      if (state.activeId === id) state.activeId = state.drafts[0]?.id;
      saveDrafts();
      loadActiveDraft();
    };
  });
}

function loadActiveDraft() {
  const d = activeDraft();
  $("#doc-title").value = d.title;
  $("#doc-body").value = d.body;
  renderDraftList();
  updateStats();
  if (state.prefs.split) $("#preview-pane").innerHTML = renderMd(d.body);
}

function updateStats() {
  const txt = $("#doc-body").value;
  const words = countWords(txt);
  $("#stat-words").textContent = `${words.toLocaleString()} word${words === 1 ? "" : "s"}`;
  $("#stat-chars").textContent = `${txt.length.toLocaleString()} chars`;
  $("#stat-eta").textContent = `${Math.max(1, Math.ceil(words / 240))} min read`;
  const totalWords = state.drafts.reduce((sum, d) => sum + countWords(d.body), 0);
  const pct = Math.min(100, Math.round((totalWords / state.prefs.goal) * 100));
  $("#goal-label").textContent = `${totalWords} / ${state.prefs.goal} words`;
  $("#goal-fill").style.width = `${pct}%`;
}

// Web Audio Ambience Generator
function stopAmbience() {
  if (state.audioNodes) {
    try { state.audioNodes.ctx.close(); } catch {}
    state.audioNodes = null;
  }
}
function setAmbience(kind) {
  stopAmbience();
  if (kind === "off") return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const master = ctx.createGain();
    master.gain.value = 0.08;
    master.connect(ctx.destination);
    if (kind === "drone") {
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      o1.type = "sine"; o1.frequency.value = 110;
      o2.type = "sine"; o2.frequency.value = 164.8;
      o1.connect(master); o2.connect(master);
      o1.start(); o2.start();
    } else {
      const bufSize = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = buf; noise.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = kind === "rain" ? "lowpass" : "bandpass";
      filter.frequency.value = kind === "rain" ? 950 : 320;
      noise.connect(filter); filter.connect(master); noise.start();
    }
    state.audioNodes = { ctx };
  } catch {}
}

function exportActive(fmt) {
  const d = activeDraft();
  const slug = (d.title || "draft").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "draft";
  let content = d.body, mime = "text/plain;charset=utf-8";
  if (fmt === "md") { content = `# ${d.title}\n\n${d.body}`; mime = "text/markdown;charset=utf-8"; }
  else if (fmt === "html") {
    content = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(d.title)}</title><style>body{max-width:680px;margin:48px auto;padding:0 20px;font:19px/1.7 Georgia,serif;color:#222}</style></head><body><h1>${esc(d.title)}</h1>${renderMd(d.body)}</body></html>`;
    mime = "text/html;charset=utf-8";
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type: mime }));
  a.download = `${slug}.${fmt}`;
  a.click();
  URL.revokeObjectURL(a.href);
  $("#export-dialog").close();
  toast(`Exported ${slug}.${fmt}`);
}

let saveT = 0;
function onEdit() {
  const d = activeDraft();
  d.title = $("#doc-title").value;
  d.body = $("#doc-body").value;
  d.updated = Date.now();
  $("#stat-saved").textContent = "Saving…";
  updateStats();
  if (state.prefs.split) $("#preview-pane").innerHTML = renderMd(d.body);
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    saveDrafts();
    renderDraftList();
    $("#stat-saved").textContent = "Saved";
  }, 300);
}

function wire() {
  applyPrefs();
  loadActiveDraft();

  $("#doc-title").oninput = onEdit;
  $("#doc-body").oninput = onEdit;
  $("#sidebar-toggle").onclick = () => $("#st-layout").classList.toggle("side-closed");
  $("#preview-toggle").onclick = () => { state.prefs.split = !state.prefs.split; savePrefs(); applyPrefs(); };
  $("#ambience-select").onchange = (e) => setAmbience(e.target.value);
  $("#theme-btn").onclick = () => {
    const i = THEMES.indexOf(state.prefs.theme);
    state.prefs.theme = THEMES[(i + 1) % THEMES.length];
    savePrefs(); applyPrefs();
    toast(`Theme: ${state.prefs.theme}`);
  };
  $("#font-select").onchange = (e) => { state.prefs.font = e.target.value; savePrefs(); applyPrefs(); };
  $("#size-range").oninput = (e) => { state.prefs.size = Number(e.target.value); savePrefs(); applyPrefs(); };

  const toggleZen = () => {
    const z = document.body.classList.toggle("zen");
    $("#zen-exit").hidden = !z;
  };
  $("#zen-toggle").onclick = toggleZen;
  $("#zen-exit").onclick = toggleZen;
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("zen")) toggleZen();
  });

  $("#new-draft-btn").onclick = () => {
    const d = { id: `d-${Date.now()}`, title: "Untitled Draft", body: "", updated: Date.now() };
    state.drafts.unshift(d);
    state.activeId = d.id;
    saveDrafts();
    loadActiveDraft();
    $("#doc-title").select();
  };

  $("#export-btn").onclick = () => $("#export-dialog").showModal();
  $("#exp-close").onclick = () => $("#export-dialog").close();
  $("#export-dialog").addEventListener("click", (e) => { if (e.target === $("#export-dialog")) $("#export-dialog").close(); });
  $$("[data-exp]").forEach((b) => b.onclick = () => exportActive(b.dataset.exp));
}

wire();
