// Kitsune Planner — Daily Rituals, Kanban Board & 28-Day Habit Heatmap
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const dayKey = (offset = 0) => {
  const d = new Date(); d.setDate(d.getDate() - offset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const store = {
  get(k, fb) { try { const v = localStorage.getItem(`kitsunePlanner.${k}`); return v ? JSON.parse(v) : fb; } catch { return fb; } },
  set(k, v) { try { localStorage.setItem(`kitsunePlanner.${k}`, JSON.stringify(v)); } catch {} },
};

const defaultTasks = [
  { id: "t1", title: "Read 20 pages in Folio", tag: "Read", status: "doing" },
  { id: "t2", title: "Write 300 words in Kitsune Studio", tag: "Write", status: "todo" },
  { id: "t3", title: "Sketch one scene on Kitsune Canvas", tag: "Create", status: "todo" },
  { id: "t4", title: "25m deep focus session in Soundscape", tag: "Focus", status: "done" },
];

const state = {
  prefs: { theme: "dark", ...store.get("prefs", {}) },
  tasks: store.get("tasks", defaultTasks),
  history: store.get("history", { [dayKey(0)]: 1 }),
  view: "today",
};

const saveAll = () => {
  store.set("prefs", state.prefs);
  store.set("tasks", state.tasks);
  store.set("history", state.history);
};

function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => { el.hidden = true; }, 1900);
}

function logCompletion(delta) {
  const k = dayKey(0);
  state.history[k] = Math.max(0, (state.history[k] || 0) + delta);
}

function renderHero() {
  const total = state.tasks.length;
  const done = state.tasks.filter((t) => t.status === "done").length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  $("#today-date").textContent = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  $("#today-summary").textContent = `${done} of ${total} rituals completed today.`;
  $("#r-pct").textContent = `${pct}%`;
  $("#r-fill").style.strokeDashoffset = String(264 * (1 - pct / 100));
}

function renderToday() {
  const el = $("#view-today");
  if (!state.tasks.length) {
    el.innerHTML = `<div class="habits-card" style="text-align:center"><p style="margin:0;color:var(--ink-soft)">Your desk is clear. Add a ritual or reading goal above!</p></div>`;
    return;
  }
  el.innerHTML = state.tasks.map((t) => `
    <div class="task-row ${t.status === "done" ? "done" : ""}">
      <button class="chk-btn" data-toggle="${esc(t.id)}" type="button" aria-label="Toggle done">${t.status === "done" ? "✓" : ""}</button>
      <span class="task-title">${esc(t.title)}</span>
      <span class="tag-pill">${esc(t.tag)}</span>
      <button class="del-btn" data-del="${esc(t.id)}" type="button" aria-label="Delete task">×</button>
    </div>
  `).join("");
  $$("[data-toggle]", el).forEach((b) => b.onclick = () => toggleTask(b.dataset.toggle));
  $$("[data-del]", el).forEach((b) => b.onclick = () => deleteTask(b.dataset.del));
}

function renderKanban() {
  const cols = [
    ["todo", "To Do"],
    ["doing", "In Progress"],
    ["done", "Completed"],
  ];
  const el = $("#view-kanban");
  el.innerHTML = cols.map(([status, label]) => {
    const list = state.tasks.filter((t) => t.status === status);
    return `
      <div class="k-col" data-col="${status}">
        <h3><span>${label}</span><span>${list.length}</span></h3>
        ${list.map((t) => `
          <div class="k-card" draggable="true" data-drag="${esc(t.id)}">
            <strong>${esc(t.title)}</strong>
            <div class="k-card-foot">
              <span class="tag-pill">${esc(t.tag)}</span>
              <div style="display:flex;gap:4px">
                ${status !== "todo" ? `<button class="k-move" data-move="${esc(t.id)}" data-to="${status === "done" ? "doing" : "todo"}" type="button">←</button>` : ""}
                ${status !== "done" ? `<button class="k-move" data-move="${esc(t.id)}" data-to="${status === "todo" ? "doing" : "done"}" type="button">→</button>` : ""}
              </div>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }).join("");

  $$("[data-move]", el).forEach((b) => b.onclick = () => moveTask(b.dataset.move, b.dataset.to));

  let dragId = null;
  $$("[data-drag]", el).forEach((c) => {
    c.ondragstart = () => { dragId = c.dataset.drag; };
  });
  $$("[data-col]", el).forEach((col) => {
    col.ondragover = (e) => e.preventDefault();
    col.ondrop = () => { if (dragId) { moveTask(dragId, col.dataset.col); dragId = null; } };
  });
}

function renderHabits() {
  const totalDone = Object.values(state.history).reduce((a, b) => a + Number(b || 0), 0);
  $("#streak-pill").textContent = `${totalDone} total done`;
  const cells = [];
  for (let i = 27; i >= 0; i--) {
    const k = dayKey(i);
    const n = state.history[k] || 0;
    const lvl = n >= 4 ? "l3" : n >= 2 ? "l2" : n >= 1 ? "l1" : "";
    cells.push(`<div class="hm-cell ${lvl}" title="${k}: ${n} completed">${n || ""}</div>`);
  }
  $("#heatmap").innerHTML = cells.join("");
}

function toggleTask(id) {
  const t = state.tasks.find((x) => x.id === id);
  if (!t) return;
  const wasDone = t.status === "done";
  t.status = wasDone ? "todo" : "done";
  logCompletion(wasDone ? -1 : 1);
  saveAll(); renderAll();
  if (!wasDone) toast("Ritual completed ✓");
}

function moveTask(id, to) {
  const t = state.tasks.find((x) => x.id === id);
  if (!t || t.status === to) return;
  if (t.status !== "done" && to === "done") logCompletion(1);
  else if (t.status === "done" && to !== "done") logCompletion(-1);
  t.status = to;
  saveAll(); renderAll();
}

function deleteTask(id) {
  state.tasks = state.tasks.filter((x) => x.id !== id);
  saveAll(); renderAll();
}

function renderAll() {
  document.documentElement.dataset.theme = state.prefs.theme;
  $$(".vtab").forEach((b) => b.classList.toggle("active", b.dataset.view === state.view));
  $("#view-today").hidden = state.view !== "today";
  $("#view-kanban").hidden = state.view !== "kanban";
  $("#view-habits").hidden = state.view !== "habits";
  renderHero();
  renderToday();
  renderKanban();
  renderHabits();
}

function wire() {
  renderAll();
  $$(".vtab").forEach((b) => b.onclick = () => { state.view = b.dataset.view; renderAll(); });
  $("#theme-btn").onclick = () => {
    state.prefs.theme = state.prefs.theme === "dark" ? "paper" : "dark";
    saveAll(); renderAll();
  };
  $("#add-form").onsubmit = (e) => {
    e.preventDefault();
    const title = $("#add-input").value.trim();
    if (!title) return;
    state.tasks.unshift({ id: `t-${Date.now()}`, title, tag: $("#add-tag").value, status: "todo" });
    $("#add-input").value = "";
    saveAll(); renderAll(); toast("Added to planner");
  };
}

wire();
