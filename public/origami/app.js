// Kitsune Origami — Guided Folding, Crease Pattern Lab & Personal Shelf
const STORAGE_KEY = "kitsuneOrigami.state.v1";

const PAPERS = [
  { id: "sakura", name: "Sakura Gold", bg: "linear-gradient(135deg,#fce7f3,#f472b6)", fill: "#f9a8d4", back: "#fdf2f8", line: "#be185d" },
  { id: "gold", name: "Kintsugi Gold", bg: "linear-gradient(135deg,#fef08a,#d97706)", fill: "#fbbf24", back: "#fef9c3", line: "#92400e" },
  { id: "indigo", name: "Indigo Wave", bg: "linear-gradient(135deg,#38bdf8,#1e3a8a)", fill: "#3b82f6", back: "#dbeafe", line: "#1e3a8a" },
  { id: "crimson", name: "Shrine Vermilion", bg: "linear-gradient(135deg,#fb7185,#be123c)", fill: "#f43f5e", back: "#ffe4e6", line: "#881337" },
  { id: "matcha", name: "Matcha Hemp", bg: "linear-gradient(135deg,#bef264,#15803d)", fill: "#86efac", back: "#ecfdf5", line: "#166534" },
  { id: "violet", name: "Wisteria Dusk", bg: "linear-gradient(135deg,#e9d5ff,#7e22ce)", fill: "#c084fc", back: "#f3e8ff", line: "#581c87" },
  { id: "midnight", name: "Starry Ink", bg: "linear-gradient(135deg,#475569,#0f172a)", fill: "#334155", back: "#cbd5e1", line: "#fbbf24" },
  { id: "opal", name: "Prism Foil", bg: "linear-gradient(135deg,#67e8f9,#f9a8d4,#fde047)", fill: "#67e8f9", back: "#f0f9ff", line: "#0e7490" },
];

const MODELS = [
  { id: "crane", icon: "🕊️", name: "Orizuru (Crane)", diff: "Classic", steps: [
    "Start with a square sheet of washi, color side down.",
    "Fold diagonally both ways to form an X crease, then unfold.",
    "Fold edge-to-edge vertically & horizontally, forming a waterbomb base.",
    "Pull top and bottom corners inward to shape the petal bird base.",
    "Fold the slender neck and tail upward at crisp angles.",
    "Crease the beak tip downward and spread both wings gracefully!"
  ]},
  { id: "fox", icon: "🦊", name: "Kitsune (Fox Mask)", diff: "Easy", steps: [
    "Place the square diamond-wise with the color side facing out.",
    "Fold the bottom corner up to the top corner to form a triangle.",
    "Fold left and right side tips inward to meet the center peak.",
    "Flip the model over gently and angle the outer tips as fox ears.",
    "Slightly tuck the top ear points to give them a crisp silhouette.",
    "Draw or imagine glowing amber eyes — your Kitsune mask is ready!"
  ]},
  { id: "kabuto", icon: "🪖", name: "Kabuto (Helmet)", diff: "Easy", steps: [
    "Fold the square sheet diagonally into a large crisp triangle.",
    "Fold left and right corners down to meet the bottom center point.",
    "Fold both lower flaps back upward so they point skyward.",
    "Angle the outer tips gracefully outward as samurai horns.",
    "Fold the bottom front strip halfway up to lock the brim.",
    "Open the base slightly — your Kabuto helmet stands proud!"
  ]},
  { id: "lotus", icon: "🪷", name: "Lotus Blossom", diff: "Medium", steps: [
    "Fold all four corners of the square neatly into the center point.",
    "Fold all four new corners into the center a second time.",
    "Flip the sheet over and fold all four corners inward once more.",
    "Gently pinch each corner pocket on the back outward as petals.",
    "Peel up the inner layer of petals to reveal the bloom depth.",
    "Fluff the center lightly — a serene paper lotus floats ready!"
  ]},
  { id: "shuriken", icon: "✦", name: "Shuriken (Star)", diff: "Medium", steps: [
    "Fold two halves lengthwise into crisp narrow strips.",
    "Fold the left end up and the right end down at 45° diagonals.",
    "Mirror the diagonal folds on the second strip.",
    "Turn both pieces over and crease the triangular flaps inward.",
    "Interlock both pieces at a right angle and tuck points into pockets.",
    "Flatten firmly — your four-pointed star shuriken is locked!"
  ]},
  { id: "boat", icon: "⛵", name: "Paper Boat", diff: "Easy", steps: [
    "Fold the sheet in half edge-to-edge, then fold both top corners in.",
    "Fold the bottom edge upward on both front and back sides.",
    "Open the triangle from underneath and flatten into a diamond.",
    "Fold the bottom corners upward toward the opposite top peak.",
    "Pull the two top corners gently outward to unfurl the hull.",
    "Set your little boat adrift across the quiet bay!"
  ]},
];

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        modelId: p.modelId || "crane",
        paperId: p.paperId || "sakura",
        shelf: Array.isArray(p.shelf) ? p.shelf : [],
      };
    }
  } catch {}
  return { modelId: "crane", paperId: "sakura", shelf: [] };
}

const state = loadState();
let step = 0;
let mode = "guide";
let creaseType = "mountain";
let actx = null;
let toastTimer = null;

const $ = (s) => document.querySelector(s);
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  $("#hud-folded").innerHTML = `鶴 <b>${state.shelf.length}</b> folded`;
}

function playFoldSound() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!actx) actx = new AC();
    if (actx.state === "suspended") actx.resume().catch(() => {});
    const now = actx.currentTime;
    const len = Math.floor(actx.sampleRate * 0.14);
    const buf = actx.createBuffer(1, len, actx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = actx.createBufferSource();
    src.buffer = buf;
    const bp = actx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1600, now);
    bp.frequency.exponentialRampToValueAtTime(640, now + 0.12);
    bp.Q.value = 1.6;
    const g = actx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    src.connect(bp).connect(g).connect(actx.destination);
    src.start(now);
  } catch {}
}

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 1900);
}

// Draw stylized animated step preview on fold-canvas
const fCanvas = $("#fold-canvas");
const fctx = fCanvas.getContext("2d");

function drawFoldStep() {
  const model = MODELS.find((m) => m.id === state.modelId) || MODELS[0];
  const paper = PAPERS.find((p) => p.id === state.paperId) || PAPERS[0];
  const W = fCanvas.width, H = fCanvas.height;
  fctx.clearRect(0, 0, W, H);

  const cx = W / 2, cy = H / 2, s = 140;

  // Soft shadow underneath sheet
  fctx.save();
  fctx.fillStyle = "rgba(0,0,0,0.35)";
  fctx.beginPath();
  fctx.ellipse(cx, cy + s * 0.92, s * 0.72, 16, 0, 0, Math.PI * 2);
  fctx.fill();
  fctx.restore();

  fctx.save();
  fctx.translate(cx, cy);
  fctx.lineJoin = "round";

  const drawPoly = (pts, fill, stroke = paper.line, lw = 2.5) => {
    fctx.beginPath();
    pts.forEach(([x, y], i) => (i ? fctx.lineTo(x, y) : fctx.moveTo(x, y)));
    fctx.closePath();
    fctx.fillStyle = fill;
    fctx.fill();
    fctx.strokeStyle = stroke;
    fctx.lineWidth = lw;
    fctx.stroke();
  };

  if (step === 0) {
    drawPoly([[-s,-s],[s,-s],[s,s],[-s,s]], paper.fill);
    fctx.setLineDash([7, 7]);
    fctx.strokeStyle = "rgba(255,255,255,0.65)";
    fctx.beginPath(); fctx.moveTo(-s, -s); fctx.lineTo(s, s); fctx.moveTo(s, -s); fctx.lineTo(-s, s); fctx.stroke();
    fctx.setLineDash([]);
  } else if (step === 1) {
    drawPoly([[-s,-s],[s,-s],[s,s],[-s,s]], paper.fill);
    drawPoly([[0,-s],[s,0],[0,s],[-s,0]], paper.back);
  } else if (step === 2) {
    drawPoly([[0,-s*1.08],[s*0.92,s*0.65],[-s*0.92,s*0.65]], paper.fill);
    drawPoly([[0,-s*1.08],[0,s*0.65],[-s*0.92,s*0.65]], paper.back);
  } else if (step === 3) {
    drawPoly([[0,-s*1.12],[s*0.76,0],[0,s*0.96],[-s*0.76,0]], paper.fill);
    drawPoly([[0,-s*1.12],[s*0.36,-s*0.25],[0,s*0.58],[-s*0.36,-s*0.25]], paper.back);
  } else if (step === 4) {
    drawPoly([[0,-s*0.42],[s*0.96,-s*0.82],[s*0.42,s*0.22],[0,s*0.72],[-s*0.42,s*0.22],[-s*0.96,-s*0.82]], paper.fill);
    drawPoly([[0,-s*0.42],[s*0.42,s*0.22],[0,s*0.72],[-s*0.42,s*0.22]], paper.back);
  } else {
    // Completed stylized emblem
    const grad = fctx.createLinearGradient(-s, -s, s, s);
    grad.addColorStop(0, paper.back);
    grad.addColorStop(1, paper.fill);
    if (model.id === "fox") {
      drawPoly([[-s*0.78,-s*0.92],[-s*0.22,-s*0.32],[s*0.22,-s*0.32],[s*0.78,-s*0.92],[s*0.92,s*0.02],[0,s*0.92],[-s*0.92,s*0.02]], grad);
      fctx.fillStyle = "#1f1024";
      fctx.beginPath(); fctx.arc(-s*0.32, 0, 8, 0, Math.PI*2); fctx.arc(s*0.32, 0, 8, 0, Math.PI*2); fctx.fill();
      fctx.beginPath(); fctx.moveTo(-10, s*0.58); fctx.lineTo(10, s*0.58); fctx.lineTo(0, s*0.72); fctx.fill();
    } else if (model.id === "crane") {
      drawPoly([[-s*1.12,-s*0.55],[-s*0.18,-s*0.1],[0,-s*0.95],[s*0.34,-s*0.72],[s*0.14,-s*0.52],[s*0.18,-s*0.08],[s*1.12,-s*0.55],[s*0.36,s*0.28],[0,s*0.65],[-s*0.36,s*0.28]], grad);
    } else if (model.id === "lotus") {
      for (let i = 0; i < 8; i++) {
        fctx.save();
        fctx.rotate((Math.PI * 2 * i) / 8);
        drawPoly([[0,0],[s*0.28,-s*0.42],[0,-s*0.92],[-s*0.28,-s*0.42]], i % 2 ? paper.fill : paper.back);
        fctx.restore();
      }
    } else if (model.id === "shuriken") {
      for (let i = 0; i < 4; i++) {
        fctx.save();
        fctx.rotate((Math.PI / 2) * i);
        drawPoly([[0,0],[s*0.34,-s*0.34],[0,-s*1.02],[-s*0.2,-s*0.22]], i % 2 ? paper.fill : paper.back);
        fctx.restore();
      }
    } else {
      drawPoly([[0,-s*0.9],[s*0.95,s*0.1],[s*0.6,s*0.72],[-s*0.6,s*0.72],[-s*0.95,s*0.1]], grad);
      drawPoly([[0,-s*0.9],[s*0.42,s*0.1],[-s*0.42,s*0.1]], paper.back);
    }
  }
  fctx.restore();

  $("#model-title").textContent = model.name;
  $("#step-caption").textContent = model.steps[step];
  $("#step-badge").textContent = `Step ${step + 1} / ${model.steps.length}`;
  $("#step-dots").innerHTML = model.steps.map((_, i) => `<span class="dot ${i <= step ? "on" : ""}"></span>`).join("");
  $("#btn-prev").disabled = step === 0;
  const done = step === model.steps.length - 1;
  $("#btn-next").hidden = done;
  $("#btn-save-fold").hidden = !done;
}

function renderLists() {
  $("#model-list").innerHTML = MODELS.map((m) => `
    <button class="model-btn ${state.modelId === m.id ? "active" : ""}" data-model="${m.id}" type="button">
      <span>${m.icon} ${m.name}</span>
      <small>${m.diff}</small>
    </button>
  `).join("");
  $("#model-list").querySelectorAll("[data-model]").forEach((btn) => {
    btn.onclick = () => {
      state.modelId = btn.dataset.model;
      step = 0;
      saveState();
      renderLists();
      drawFoldStep();
      playFoldSound();
    };
  });

  $("#paper-grid").innerHTML = PAPERS.map((p) => `
    <button class="paper-sw ${state.paperId === p.id ? "active" : ""}" data-paper="${p.id}" style="background:${p.bg}" title="${p.name}" type="button" aria-label="${p.name}"></button>
  `).join("");
  $("#paper-grid").querySelectorAll("[data-paper]").forEach((btn) => {
    btn.onclick = () => {
      state.paperId = btn.dataset.paper;
      saveState();
      renderLists();
      drawFoldStep();
      playFoldSound();
    };
  });
}

function renderShelf() {
  const wrap = $("#shelf-grid");
  if (!state.shelf.length) {
    wrap.innerHTML = `<p style="color:var(--muted);grid-column:1/-1;text-align:center;padding:24px">No folded pieces yet — complete a guided fold and place it here!</p>`;
    return;
  }
  wrap.innerHTML = state.shelf.map((item) => {
    const m = MODELS.find((x) => x.id === item.modelId) || MODELS[0];
    const p = PAPERS.find((x) => x.id === item.paperId) || PAPERS[0];
    return `
      <div class="shelf-card">
        <div class="shelf-ico" style="background:${p.bg}">${m.icon}</div>
        <div class="shelf-name">${m.name}</div>
        <div class="shelf-meta">${p.name}</div>
      </div>
    `;
  }).join("");
}

// Mode switching
document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.onclick = () => {
    mode = btn.dataset.mode;
    document.querySelectorAll(".mode-btn").forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));
    $("#view-guide").hidden = mode !== "guide";
    $("#view-crease").hidden = mode !== "crease";
    $("#view-shelf").hidden = mode !== "shelf";
    if (mode === "shelf") renderShelf();
  };
});

$("#btn-prev").onclick = () => { if (step > 0) { step--; drawFoldStep(); playFoldSound(); } };
$("#btn-next").onclick = () => {
  const m = MODELS.find((x) => x.id === state.modelId) || MODELS[0];
  if (step < m.steps.length - 1) { step++; drawFoldStep(); playFoldSound(); }
};
$("#btn-save-fold").onclick = () => {
  state.shelf.unshift({ modelId: state.modelId, paperId: state.paperId, ts: Date.now() });
  saveState();
  playFoldSound();
  toast("★ Added to your paper shelf!");
  step = 0;
  drawFoldStep();
};
$("#btn-clear-shelf").onclick = () => {
  state.shelf = [];
  saveState();
  renderShelf();
  toast("Shelf tidied.");
};

// Crease Pattern Lab
const cCanvas = $("#crease-canvas");
const cctx = cCanvas.getContext("2d");
let cDrawing = false, cStart = null;
const creases = [];

function redrawCrease(preview = null) {
  const W = cCanvas.width, H = cCanvas.height, cx = W / 2, cy = H / 2;
  cctx.fillStyle = "#fff9f0";
  cctx.fillRect(0, 0, W, H);
  // Subtle square grid
  cctx.strokeStyle = "rgba(180,140,110,0.22)";
  cctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    cctx.beginPath(); cctx.moveTo((W/4)*i, 0); cctx.lineTo((W/4)*i, H); cctx.stroke();
    cctx.beginPath(); cctx.moveTo(0, (H/4)*i); cctx.lineTo(W, (H/4)*i); cctx.stroke();
  }
  const drawSeg = (s) => {
    const sym = s.sym || 1;
    cctx.strokeStyle = s.type === "mountain" ? "#dc2626" : "#2563eb";
    cctx.lineWidth = 2.2;
    cctx.setLineDash(s.type === "mountain" ? [10, 6] : [3, 5]);
    for (let k = 0; k < sym; k++) {
      const ang = (Math.PI * 2 * k) / sym;
      const rot = (x, y) => {
        const dx = x - cx, dy = y - cy;
        return [cx + dx * Math.cos(ang) - dy * Math.sin(ang), cy + dx * Math.sin(ang) + dy * Math.cos(ang)];
      };
      const [x1, y1] = rot(s.x1, s.y1);
      const [x2, y2] = rot(s.x2, s.y2);
      cctx.beginPath(); cctx.moveTo(x1, y1); cctx.lineTo(x2, y2); cctx.stroke();
    }
    cctx.setLineDash([]);
  };
  creases.forEach(drawSeg);
  if (preview) drawSeg(preview);
}
redrawCrease();

document.querySelectorAll("[data-fold]").forEach((btn) => {
  btn.onclick = () => {
    creaseType = btn.dataset.fold;
    document.querySelectorAll("[data-fold]").forEach((b) => b.classList.toggle("active", b.dataset.fold === creaseType));
  };
});

const cPos = (e) => {
  const r = cCanvas.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * cCanvas.width, ((e.clientY - r.top) / r.height) * cCanvas.height];
};
cCanvas.addEventListener("pointerdown", (e) => {
  cDrawing = true;
  const [x, y] = cPos(e);
  cStart = { x, y };
});
cCanvas.addEventListener("pointermove", (e) => {
  if (!cDrawing || !cStart) return;
  const [x, y] = cPos(e);
  redrawCrease({ x1: cStart.x, y1: cStart.y, x2: x, y2: y, type: creaseType, sym: Number($("#sym-select").value) });
});
window.addEventListener("pointerup", (e) => {
  if (!cDrawing || !cStart) return;
  cDrawing = false;
  const [x, y] = cPos(e);
  creases.push({ x1: cStart.x, y1: cStart.y, x2: x, y2: y, type: creaseType, sym: Number($("#sym-select").value) });
  cStart = null;
  redrawCrease();
  playFoldSound();
});
$("#btn-clear-crease").onclick = () => { creases.length = 0; redrawCrease(); };
$("#btn-export-crease").onclick = () => {
  const a = document.createElement("a");
  a.href = cCanvas.toDataURL("image/png");
  a.download = `kitsune-crease-${Date.now()}.png`;
  a.click();
  toast("📷 Crease pattern saved!");
};

// Boot
saveState();
renderLists();
drawFoldStep();
