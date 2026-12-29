// Kitsune Canvas — Freehand Ink, Thought Cards & Bezier Mind-Map Connectors
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const store = {
  get(k, fb) { try { const v = localStorage.getItem(`kitsuneCanvas.${k}`); return v ? JSON.parse(v) : fb; } catch { return fb; } },
  set(k, v) { try { localStorage.setItem(`kitsuneCanvas.${k}`, JSON.stringify(v)); } catch {} },
};

const defaultBoards = [
  {
    id: "story",
    name: "Story Plot",
    nodes: [
      { id: "n1", x: 140, y: 120, color: "#f59e42", text: "Opening Hook\nA lantern floats upriver carrying an unread letter." },
      { id: "n2", x: 430, y: 200, color: "#4ecdc4", text: "Turning Point\nThe courier realizes the seal belongs to her future self." },
      { id: "n3", x: 720, y: 125, color: "#f472b6", text: "Finale\nShe rings the shrine bell before high tide." },
    ],
    links: [["n1", "n2"], ["n2", "n3"]],
    strokes: [],
  },
  {
    id: "world",
    name: "World Map",
    nodes: [
      { id: "w1", x: 220, y: 160, color: "#7aa7f5", text: "Moonwake Bay\nFog bells & lantern ferries." },
      { id: "w2", x: 520, y: 190, color: "#f59e42", text: "Lantern Street\nBookbinders & night market." },
    ],
    links: [["w1", "w2"]],
    strokes: [],
  },
];

const state = {
  prefs: { theme: "dark", ...store.get("prefs", {}) },
  boards: store.get("boards", defaultBoards),
  activeId: null,
  tool: "select",
  color: "#f59e42",
  size: 4,
  linkFrom: null,
  drawing: false,
  curStroke: null,
};
if (!state.boards.length) state.boards = defaultBoards;
state.activeId = state.boards[0].id;

const saveAll = () => { store.set("boards", state.boards); store.set("prefs", state.prefs); };
const board = () => state.boards.find((b) => b.id === state.activeId) || state.boards[0];

function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => { el.hidden = true; }, 2000);
}

const canvas = $("#ink-canvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  const r = $("#cv-stage").getBoundingClientRect();
  canvas.width = r.width;
  canvas.height = r.height;
  renderStrokes();
}

function renderStrokes() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const s of board().strokes || []) {
    if (!s.pts?.length) continue;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = s.size;
    if (s.tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "rgba(0,0,0,1)";
    } else if (s.tool === "highlight") {
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = s.color;
    } else {
      ctx.strokeStyle = s.color;
    }
    ctx.beginPath();
    ctx.moveTo(s.pts[0][0], s.pts[0][1]);
    for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i][0], s.pts[i][1]);
    ctx.stroke();
    ctx.restore();
  }
}

function renderLinks() {
  const svg = $("#link-layer");
  const b = board();
  const map = new Map(b.nodes.map((n) => [n.id, n]));
  svg.innerHTML = (b.links || []).map(([fromId, toId]) => {
    const a = map.get(fromId), c = map.get(toId);
    if (!a || !c) return "";
    const x1 = a.x + 105, y1 = a.y + 56, x2 = c.x + 105, y2 = c.y + 56;
    const dx = Math.abs(x2 - x1) * 0.45;
    return `<path d="M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}" fill="none" stroke="${esc(a.color || "#f59e42")}" stroke-width="2.4" stroke-opacity="0.7" stroke-linecap="round"/>`;
  }).join("");
}

function renderNodes() {
  const layer = $("#node-layer");
  const b = board();
  layer.innerHTML = b.nodes.map((n) => `
    <div class="note-card ${state.linkFrom === n.id ? "linking" : ""}" data-nid="${esc(n.id)}" style="left:${n.x}px;top:${n.y}px;border-top-color:${esc(n.color || "#f59e42")}">
      <div class="note-head">
        <span>Card</span>
        <button class="note-del" data-del="${esc(n.id)}" type="button" aria-label="Delete card">×</button>
      </div>
      <textarea class="note-text" data-txt="${esc(n.id)}" spellcheck="false">${esc(n.text)}</textarea>
    </div>
  `).join("");

  $$(".note-card", layer).forEach((card) => {
    const id = card.dataset.nid;
    card.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      if (state.tool === "link") {
        e.stopPropagation();
        if (!state.linkFrom) { state.linkFrom = id; renderNodes(); toast("Now click another card to link"); }
        else if (state.linkFrom !== id) {
          const exists = (b.links || []).some(([a, c]) => (a === state.linkFrom && c === id) || (a === id && c === state.linkFrom));
          if (exists) {
            state.linkFrom = null;
            renderNodes();
            toast("Cards already linked");
            return;
          }
          b.links.push([state.linkFrom, id]);
          state.linkFrom = null;
          saveAll(); renderNodes(); renderLinks(); toast("Cards connected");
        } else { state.linkFrom = null; renderNodes(); }
        return;
      }
      if (e.target.tagName === "TEXTAREA") return;
      const n = b.nodes.find((x) => x.id === id);
      if (!n) return;
      const sx = e.clientX - n.x, sy = e.clientY - n.y;
      const onMove = (ev) => {
        n.x = Math.max(0, ev.clientX - sx);
        n.y = Math.max(0, ev.clientY - sy);
        card.style.left = `${n.x}px`;
        card.style.top = `${n.y}px`;
        renderLinks();
      };
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        saveAll();
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
  });

  $$("[data-txt]", layer).forEach((ta) => {
    ta.oninput = () => {
      const n = b.nodes.find((x) => x.id === ta.dataset.txt);
      if (n) { n.text = ta.value; saveAll(); }
    };
  });
  $$("[data-del]", layer).forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.del;
      b.nodes = b.nodes.filter((x) => x.id !== id);
      b.links = b.links.filter(([a, c]) => a !== id && c !== id);
      saveAll(); renderNodes(); renderLinks();
    };
  });
}

function renderTabs() {
  $("#board-tabs").innerHTML = state.boards.map((b) =>
    `<button class="btab ${b.id === state.activeId ? "active" : ""}" data-bid="${esc(b.id)}" type="button">${esc(b.name)}</button>`
  ).join("") + `<button class="btab" id="new-board-btn" type="button">+ Board</button>`;

  $$("[data-bid]").forEach((b) => b.onclick = () => {
    state.activeId = b.dataset.bid; state.linkFrom = null; renderAll();
  });
  $("#new-board-btn").onclick = () => {
    const name = prompt("New board name:", `Board ${state.boards.length + 1}`);
    if (!name) return;
    const nb = { id: `b-${Date.now()}`, name: name.trim(), nodes: [], links: [], strokes: [] };
    state.boards.push(nb); state.activeId = nb.id; saveAll(); renderAll();
  };
}

function setTool(t) {
  state.tool = t;
  state.linkFrom = null;
  $("#cv-stage").className = `cv-stage mode-${t}`;
  $$("[data-tool]").forEach((b) => b.classList.toggle("active", b.dataset.tool === t));
  const hints = {
    select: "Drag card headers to arrange · Type directly inside cards",
    note: "Click anywhere on the board to place a new thought card",
    link: "Click a first card, then a second card to draw a connector",
    pen: "Draw freely with smooth ink",
    highlight: "Highlight areas with translucent ink",
    eraser: "Erase ink strokes",
  };
  $("#mode-hint").textContent = hints[t] || "";
  renderNodes();
}

function renderAll() {
  document.documentElement.dataset.theme = state.prefs.theme;
  renderTabs();
  renderNodes();
  renderLinks();
  renderStrokes();
}

// Pointer interactions on stage / canvas
function wireDrawing() {
  const stage = $("#cv-stage");
  stage.addEventListener("pointerdown", (e) => {
    if (state.tool === "note" && !e.target.closest(".note-card,.tool-dock")) {
      const r = stage.getBoundingClientRect();
      board().nodes.push({
        id: `n-${Date.now()}`,
        x: Math.max(10, e.clientX - r.left - 100),
        y: Math.max(10, e.clientY - r.top - 40),
        color: state.color,
        text: "New thought…",
      });
      saveAll(); renderNodes(); setTool("select");
    }
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (!["pen", "highlight", "eraser"].includes(state.tool)) return;
    const r = canvas.getBoundingClientRect();
    state.drawing = true;
    state.curStroke = {
      tool: state.tool,
      color: state.color,
      size: state.tool === "highlight" ? state.size * 3.5 : state.tool === "eraser" ? state.size * 4 : state.size,
      pts: [[e.clientX - r.left, e.clientY - r.top]],
    };
    board().strokes.push(state.curStroke);
    renderStrokes();
  });
  window.addEventListener("pointermove", (e) => {
    if (!state.drawing || !state.curStroke) return;
    const r = canvas.getBoundingClientRect();
    state.curStroke.pts.push([e.clientX - r.left, e.clientY - r.top]);
    renderStrokes();
  });
  const endDraw = () => {
    if (state.drawing) { state.drawing = false; state.curStroke = null; saveAll(); }
  };
  window.addEventListener("pointerup", endDraw);
  window.addEventListener("pointercancel", endDraw);
}

function wire() {
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  renderAll();
  wireDrawing();

  $$("[data-tool]").forEach((b) => b.onclick = () => setTool(b.dataset.tool));
  $$("#swatch-row .swatch").forEach((s) => s.onclick = () => {
    state.color = s.dataset.color;
    $$("#swatch-row .swatch").forEach((x) => x.classList.toggle("active", x === s));
  });
  $("#brush-size").oninput = (e) => { state.size = Number(e.target.value); };
  $("#theme-btn").onclick = () => {
    state.prefs.theme = state.prefs.theme === "dark" ? "paper" : "dark";
    saveAll(); renderAll();
  };
  $("#undo-btn").onclick = () => { board().strokes.pop(); saveAll(); renderStrokes(); };
  $("#clear-btn").onclick = () => {
    if (!confirm(`Clear all cards and ink on "${board().name}"?`)) return;
    board().nodes = []; board().links = []; board().strokes = [];
    saveAll(); renderAll(); toast("Board cleared");
  };
  $("#export-btn").onclick = () => {
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `${board().name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "canvas"}.png`;
    a.click();
    toast("Exported ink canvas as PNG");
  };

  window.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea")) return;
    const k = e.key.toLowerCase();
    if (k === "v") setTool("select");
    else if (k === "n") setTool("note");
    else if (k === "l") setTool("link");
    else if (k === "p") setTool("pen");
    else if (k === "h") setTool("highlight");
    else if (k === "e") setTool("eraser");
    else if ((e.metaKey || e.ctrlKey) && k === "z") { e.preventDefault(); $("#undo-btn").click(); }
  });
}

wire();
