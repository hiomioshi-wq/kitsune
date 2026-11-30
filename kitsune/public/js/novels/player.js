import { $, esc, ls, modal, topModal } from "../util.js";
import { advance, availableChoices, endingCount, opening, validPosition } from "./engine.js";

const HISTORY_LIMIT = 100;
const SETTINGS = "novels:reader";
const saveKey = (id) => "novel:" + id;

export const readNovelSave = (id) => ls.get(saveKey(id), {}) ?? {};
const atEnding = (scene, position) => scene.ending && position.beat === scene.beats.length - 1;
const displayBeat = (beat) => Array.isArray(beat) ? beat : [null, beat];

export function mountPlayer(host, novel, { id, exitPreview } = {}) {
  const preview = !id;
  let save = preview ? {} : readNovelSave(id);
  const valid = (snapshot) => validPosition(novel, snapshot?.position);
  let position, history;
  function restore(snapshot) {
    position = valid(snapshot) ? snapshot.position : opening(novel);
    history = valid(snapshot) && Array.isArray(snapshot.history)
      ? snapshot.history.filter((entry) => validPosition(novel, entry?.position)).slice(-HISTORY_LIMIT) : [];
  }
  restore(save.current);
  let settings = ls.get(SETTINGS, {}) ?? {};
  let auto = false, timer, dialog;
  const knownEndings = new Set(Object.values(novel.scenes).map((scene) => scene.ending).filter(Boolean));
  const endings = new Set(Array.isArray(save.endings) ? save.endings.filter((ending) => knownEndings.has(ending)) : []);
  const slots = [0, 1, 2].map((index) => valid(save.slots?.[index]) ? save.slots[index] : null);
  const controller = new AbortController();
  const snapshot = () => ({ position, history: [...history], date: Date.now() });
  function persist() {
    if (preview) return;
    save = { current: snapshot(), endings: [...endings], slots };
    ls.set(saveKey(id), save);
  }

  host.innerHTML = `<section class="vn-player" aria-label="Visual novel reader">
    <div class="vn-top"><div>${preview ? '<button type="button" class="vn-link" data-vn="exit">← Back to editor</button>' : '<a href="#novels">← Visual novels</a>'}
    <h1>${esc(novel.title)}</h1></div><span class="vn-kicker">${preview ? "Playtest" : esc(novel.genre || "Visual novel")}</span></div>
    <div class="vn-stage" tabindex="0" aria-label="Story. Right arrow to continue, left arrow to go back." data-mood="night">
      <div class="vn-scenery" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="vn-scene-caption"></div><div class="vn-dialogue"></div>
    </div>
    <div class="vn-controls" aria-label="Reader controls">
      <button type="button" data-vn="back">← Back</button>
      <button type="button" data-vn="auto" aria-pressed="false">Auto</button>
      <button type="button" data-vn="log">Transcript</button>
      ${preview ? "" : '<button type="button" data-vn="saves">Saves</button>'}
      <button type="button" data-vn="endings">Endings</button>
      <button type="button" data-vn="settings">Reading settings</button>
      <button type="button" data-vn="restart">Restart</button>
    </div>
    <div class="vn-status" role="status"></div>
  </section>`;
  const root = $(".vn-player", host), stage = $(".vn-stage", root);
  const dialogue = $(".vn-dialogue", stage), caption = $(".vn-scene-caption", stage);
  const status = $(".vn-status", root);
  const sceneNow = () => novel.scenes[position.id];
  const tell = (message) => { status.textContent = message; };

  function autoButton() {
    $('[data-vn="auto"]', root).setAttribute("aria-pressed", String(auto));
  }
  function schedule() {
    clearTimeout(timer);
    if (!auto || document.hidden || topModal()) return;
    const scene = sceneNow();
    if (!advance(novel, position)) { auto = false; autoButton(); return; }
    const [, line] = displayBeat(scene.beats[position.beat]);
    const speed = { relaxed: 12, normal: 20, quick: 32 }[settings.pace] || 20;
    timer = setTimeout(() => {
      if (!document.hidden && !topModal()) move();
    }, Math.max(2200, line.length / speed * 1000));
  }

  function draw(focus = false) {
    const scene = sceneNow(), last = position.beat === scene.beats.length - 1;
    const [speaker, line] = displayBeat(scene.beats[position.beat]);
    const choices = last ? availableChoices(scene, position) : [];
    const ending = atEnding(scene, position);
    if (ending) endings.add(ending);
    stage.dataset.mood = scene.mood;
    root.dataset.text = ["small", "large"].includes(settings.text) ? settings.text : "normal";
    caption.innerHTML = `<span>${esc(scene.title)}</span><span>${position.beat + 1} / ${scene.beats.length}</span>`;
    dialogue.innerHTML = `
      <div class="vn-line" aria-live="polite" aria-atomic="true">
        ${speaker ? `<span class="vn-speaker">${esc(speaker)}</span>` : ""}
        <p>${esc(line)}</p>
      </div>
      ${choices.length ? `<div class="vn-choices" aria-label="Choices">${choices.map((choice, index) =>
        `<button type="button" data-choice="${index}"><span aria-hidden="true">↳</span>${esc(choice.label)}</button>`).join("")}</div>`
        : ending ? `<div class="vn-ending"><div><span class="vn-kicker">Ending</span><strong>${esc(ending)}</strong></div><button type="button" data-vn="endings">View endings</button></div>`
        : '<button type="button" class="vn-continue" data-vn="continue">Continue <span aria-hidden="true">→</span></button>'}`;
    $('[data-vn="back"]', root).disabled = !history.length;
    autoButton();
    persist();
    if (focus) stage.focus({ preventScroll: true });
    schedule();
  }

  function move(index) {
    const next = advance(novel, position, index);
    if (!next) return;
    const label = availableChoices(sceneNow(), position)[index]?.label;
    history = [...history, { position, label }].slice(-HISTORY_LIMIT);
    position = next;
    draw(dialogue.contains(document.activeElement));
  }
  function back() {
    if (!history.length) return;
    auto = false;
    position = history.at(-1).position;
    history = history.slice(0, -1);
    draw(true);
  }
  function show(title, body, onClose) {
    clearTimeout(timer);
    dialog = modal({ title, body, wide: true, onClose: () => { dialog = null; onClose?.(); schedule(); } });
    return dialog.root;
  }
  function showLog() {
    const log = [...history, { position }].map(({ position: step, label }, i, entries) => {
      const scene = novel.scenes[step.id], [speaker, line] = displayBeat(scene.beats[step.beat]);
      const heading = entries[i - 1]?.position.id !== step.id;
      return `<li>${heading ? `<h3>${esc(scene.title)}</h3>` : ""}<p>${speaker ? `<strong>${esc(speaker)}</strong> ` : ""}${esc(line)}</p>
        ${label ? `<p class="vn-log-choice">Chose ${esc(label)}</p>` : ""}</li>`;
    }).join("");
    const box = show("Transcript", `<ol class="vn-log" tabindex="0" autofocus>${log}</ol>`);
    const list = $(".vn-log", box);
    list.scrollTop = list.scrollHeight;
  }
  function showEndings() {
    const locked = endingCount(novel) - endings.size;
    show(`Endings · ${endings.size} of ${endingCount(novel)}`, `<ul class="vn-ending-list">${[...endings].map((title) => `<li>${esc(title)}</li>`).join("")}
      ${Array.from({ length: locked }, () => '<li class="muted">Undiscovered ending</li>').join("")}</ul>`);
  }
  function showRestart() {
    const box = show("Restart story?", '<p>Return to the opening. Discovered endings and manual saves stay available.</p><button class="btn btn-accent" type="button" data-restart>Start again</button>');
    $("[data-restart]", box).onclick = () => {
      auto = false;
      restore(null);
      dialog.close();
      draw(true);
    };
  }
  function showSaves() {
    const box = show("Save slots", '<p class="muted">Your current place saves automatically. Use a slot to keep a separate checkpoint.</p><div class="vn-slots"></div><p role="status" class="vn-slot-status"></p>');
    const list = $(".vn-slots", box);
    function drawSlots() {
      list.innerHTML = slots.map((slot, i) => `<div class="vn-slot">
        <div><strong>Slot ${i + 1}</strong><small>${slot ? esc(novel.scenes[slot.position.id].title + " · " + new Date(slot.date).toLocaleString()) : "Empty"}</small></div>
        <button class="btn" type="button" data-save="${i}">${slot ? "Replace" : "Save"}</button>
        <button class="btn" type="button" data-load="${i}" ${slot ? "" : "disabled"}>Load</button>
      </div>`).join("");
    }
    drawSlots();
    list.onclick = (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button.dataset.save !== undefined) {
        const index = Number(button.dataset.save);
        slots[index] = snapshot();
        persist();
        drawSlots();
        $(`[data-save="${index}"]`, list).focus();
        $(".vn-slot-status", box).textContent = `Saved to slot ${index + 1}.`;
      } else {
        auto = false;
        restore(slots[Number(button.dataset.load)]);
        dialog.close();
        draw(true);
        tell("Save loaded.");
      }
    };
  }
  function showSettings() {
    const box = show("Reading settings", `<div class="form vn-pref">
      <label>Dialogue size<select class="field" name="text"><option value="small">Small</option><option value="normal">Standard</option><option value="large">Large</option></select></label>
      <label>Auto advance pace<select class="field" name="pace"><option value="relaxed">Relaxed</option><option value="normal">Standard</option><option value="quick">Quick</option></select></label>
    </div>`, () => draw());
    for (const select of box.querySelectorAll("select")) {
      select.value = settings[select.name] || "normal";
      select.onchange = () => {
        settings = { ...settings, [select.name]: select.value };
        ls.set(SETTINGS, settings);
        root.dataset.text = settings.text || "normal";
      };
    }
  }
  const actions = {
    continue: () => move(), back,
    auto: () => { auto = !auto; autoButton(); schedule(); },
    log: showLog, endings: showEndings, restart: showRestart,
    saves: showSaves, settings: showSettings, exit: exitPreview,
  };
  root.onclick = (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.choice !== undefined) move(Number(button.dataset.choice));
    else actions[button.dataset.vn]?.();
  };
  document.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey || topModal() ||
        event.target.closest?.("input, textarea, select, [contenteditable]")) return;
    if (!root.contains(document.activeElement) && document.activeElement !== document.body) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft" || (event.code === "Space" && document.activeElement === stage)) {
      event.preventDefault();
      if (event.key === "ArrowLeft") back(); else move();
    }
  }, { signal: controller.signal });
  document.addEventListener("visibilitychange", schedule, { signal: controller.signal });
  draw();
  return () => {
    auto = false;
    dialog?.close();
    clearTimeout(timer);
    controller.abort();
  };
}
