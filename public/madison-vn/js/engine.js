// MADISON: DEAD AIR — Visual Novel Engine
import { CHARACTERS, BACKGROUNDS, CLUES, ENDINGS, CHAPTERS } from './data.js';
import { STORY_ACT1 } from './story-act1.js';
import { STORY_ACT2 } from './story-act2.js';
import { STORY_ACT3 } from './story-act3.js';
import { STORY_EXP_A } from './story-expansion-a.js';
import { STORY_EXP_B } from './story-expansion-b.js';
import { STORY_EXP_C } from './story-expansion-c.js';
import { STORY_ENDINGS } from './story-endings.js';
import { audio } from './audio.js';

const STORY = { ...STORY_ACT1, ...STORY_ACT2, ...STORY_ACT3, ...STORY_EXP_A, ...STORY_EXP_B, ...STORY_EXP_C, ...STORY_ENDINGS };
const TOTAL_ENDINGS = Object.keys(ENDINGS).length;
const TOTAL_CLUES = Object.keys(CLUES).length;
const SAVE_KEY = 'madison_deadair_saves_v1';
const META_KEY = 'madison_deadair_meta_v1';

const el = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ui = {
  app: el('app'),
  bgLayer: el('bgLayer'),
  bgTint: el('bgTint'),
  fxCanvas: el('fxCanvas'),
  hypnoRing: el('hypnoRing'),
  vignette: el('vignette'),
  stage: el('stage'),
  flashOverlay: el('flashOverlay'),
  epPill: el('epPill'),
  lucidityFill: el('lucidityFill'),
  lucidityVal: el('lucidityVal'),
  signalFill: el('signalFill'),
  signalVal: el('signalVal'),
  clueCount: el('clueCount'),
  choiceLayer: el('choiceLayer'),
  dialogueBox: el('dialogueBox'),
  speakerBadge: el('speakerBadge'),
  dialogueText: el('dialogueText'),
  locLabel: el('locLabel'),
  advanceInd: el('advanceInd'),
  titleScreen: el('titleScreen'),
  endingOverlay: el('endingOverlay'),
  endingTier: el('endingTier'),
  endingTitle: el('endingTitle'),
  endingDesc: el('endingDesc'),
  endingsCount: el('endingsCount'),
  toasts: el('toasts'),
  btnContinue: el('btnContinue'),
  btnAuto: el('btnAuto'),
  btnSkip: el('btnSkip'),
  btnMute: el('btnMute'),
  btnHide: el('btnHide'),
};

function defaultState() {
  return {
    sceneId: 'start',
    lineIdx: 0,
    lucidity: 100,
    signal: 12,
    trust: { madison: 0, sasha: 0, velvette: 0, lux: 0 },
    clues: [],
    flags: {},
    log: [],
    visited: ['start'],
    stage: [],
    bg: 'booth',
  };
}

let state = defaultState();
let typingTimer = null;
let fullCurrentText = '';
let isTyping = false;
let autoMode = false;
let skipMode = false;
let autoTimer = null;
let skipTimer = null;
let settings = { speed: 24, volume: 55, crt: true, fx: true };
let particleMode = 'scanlines';

// Meta persistence (unlocked endings across playthroughs)
function loadMeta() {
  try {
    return JSON.parse(localStorage.getItem(META_KEY) || '{"endings":[]}');
  } catch {
    return { endings: [] };
  }
}
function saveMeta(meta) {
  try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch {}
}
function loadSaves() {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
  } catch {
    return {};
  }
}
function writeSaves(saves) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(saves)); } catch {}
}

function stopTimers() {
  clearInterval(typingTimer);
  clearTimeout(autoTimer);
  clearInterval(skipTimer);
  isTyping = false;
}

function toast(msg, kind = '') {
  const node = document.createElement('div');
  node.className = `toast ${kind}`;
  node.textContent = msg;
  ui.toasts.appendChild(node);
  setTimeout(() => node.remove(), 3400);
}

// ==================== ATMOSPHERIC CANVAS ====================
const ctx = ui.fxCanvas.getContext('2d');
let particles = [];
function resizeCanvas() {
  ui.fxCanvas.width = window.innerWidth;
  ui.fxCanvas.height = window.innerHeight;
  particles = Array.from({ length: 48 }, () => ({
    x: Math.random() * ui.fxCanvas.width,
    y: Math.random() * ui.fxCanvas.height,
    vx: (Math.random() - 0.5) * 0.6,
    vy: 0.4 + Math.random() * 1.4,
    r: 1 + Math.random() * 2.2,
    a: 0.15 + Math.random() * 0.55,
  }));
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function drawFx() {
  const w = ui.fxCanvas.width;
  const h = ui.fxCanvas.height;
  ctx.clearRect(0, 0, w, h);

  if (settings.fx && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (particleMode === 'rain') {
      ctx.strokeStyle = 'rgba(180, 215, 255, 0.24)';
      ctx.lineWidth = 1;
      for (const p of particles) {
        p.y += p.vy * 8;
        p.x -= 1.4;
        if (p.y > h) { p.y = -20; p.x = Math.random() * (w + 120); }
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 4, p.y + 18);
        ctx.stroke();
      }
    } else if (particleMode === 'pink') {
      for (const p of particles) {
        p.y -= p.vy * 0.7;
        p.x += Math.sin(p.y * 0.02) * 0.5;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        ctx.fillStyle = `rgba(255, 77, 166, ${p.a * 0.7})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (particleMode === 'mist' || particleMode === 'spiral') {
      for (const p of particles) {
        p.x += p.vx * 1.4;
        p.y -= p.vy * 0.35;
        if (p.y < -20) { p.y = h + 20; p.x = Math.random() * w; }
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        ctx.fillStyle = particleMode === 'spiral'
          ? `rgba(184, 107, 255, ${p.a * 0.48})`
          : `rgba(46, 242, 214, ${p.a * 0.38})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (particleMode === 'static') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      for (let i = 0; i < 24; i++) {
        ctx.fillRect(Math.random() * w, Math.random() * h, 18 + Math.random() * 80, 1);
      }
    }
  }
  requestAnimationFrame(drawFx);
}
requestAnimationFrame(drawFx);

// ==================== FX & STAGE ====================
function triggerFx(fx) {
  if (!settings.fx || !fx || fx === 'none') return;
  if (fx === 'flash') {
    ui.flashOverlay.className = 'fx-flash-overlay flash-white';
    setTimeout(() => (ui.flashOverlay.className = 'fx-flash-overlay'), 180);
  } else if (fx === 'pulse-pink') {
    ui.flashOverlay.className = 'fx-flash-overlay flash-pink';
    setTimeout(() => (ui.flashOverlay.className = 'fx-flash-overlay'), 280);
  } else if (fx === 'glitch' || fx === 'static-burst') {
    ui.flashOverlay.className = 'fx-flash-overlay flash-glitch';
    ui.app.classList.remove('fx-shake');
    void ui.app.offsetWidth;
    ui.app.classList.add('fx-shake');
    setTimeout(() => (ui.flashOverlay.className = 'fx-flash-overlay'), 260);
  } else if (fx === 'shake') {
    ui.app.classList.remove('fx-shake');
    void ui.app.offsetWidth;
    ui.app.classList.add('fx-shake');
  } else if (fx === 'hypno') {
    ui.hypnoRing.classList.add('active');
    ui.vignette.classList.add('hypno');
  }
}

function renderStage(stageList, activeSpeaker) {
  ui.stage.innerHTML = '';
  for (const item of stageList || []) {
    const ch = CHARACTERS[item.id];
    if (!ch || !ch.sprites) continue;
    const src = ch.sprites[item.expr || 'default'] || ch.sprites.default;
    if (!src) continue;
    const slot = document.createElement('div');
    const speaking = activeSpeaker === item.id;
    const dim = activeSpeaker && activeSpeaker !== 'narrator' && activeSpeaker !== 'samira' && activeSpeaker !== 'system' && !speaking;
    slot.className = `sprite-slot pos-${item.pos || 'center'} ${item.fx ? `fx-${item.fx}` : ''} ${speaking ? 'is-speaking' : ''} ${dim ? 'is-dim' : ''}`;
    slot.style.setProperty('--slot-glow', ch.glow);
    const img = document.createElement('img');
    img.src = src;
    img.alt = ch.name;
    slot.appendChild(img);
    ui.stage.appendChild(slot);
  }
}

function updateHud() {
  state.lucidity = Math.max(0, Math.min(100, state.lucidity));
  state.signal = Math.max(0, Math.min(100, state.signal));
  ui.lucidityFill.style.width = `${state.lucidity}%`;
  ui.lucidityVal.textContent = `${state.lucidity}`;
  ui.signalFill.style.width = `${state.signal}%`;
  ui.signalVal.textContent = `${state.signal}`;
  ui.clueCount.textContent = `${state.clues.length}/${TOTAL_CLUES}`;
  ui.vignette.classList.toggle('danger', state.lucidity <= 30 || state.signal >= 78);
}

function grantClue(clueId) {
  if (!clueId || !CLUES[clueId] || state.clues.includes(clueId)) return;
  state.clues.push(clueId);
  audio.playSfx('clue');
  toast(`CLUE LOGGED · ${CLUES[clueId].title}`);
  updateHud();
}

function applyEffects(fx) {
  if (!fx) return;
  if (typeof fx.lucidity === 'number') state.lucidity += fx.lucidity;
  if (typeof fx.signal === 'number') state.signal += fx.signal;
  if (fx.trust) {
    for (const [k, v] of Object.entries(fx.trust)) {
      state.trust[k] = (state.trust[k] || 0) + v;
    }
  }
  if (fx.flag) state.flags[fx.flag] = true;
  if (fx.clue) grantClue(fx.clue);
  updateHud();
}

// ==================== SCENE RENDERING ====================
function applyBackground(bgKey) {
  const bg = BACKGROUNDS[bgKey] || BACKGROUNDS.black;
  state.bg = bgKey;
  ui.bgLayer.style.backgroundImage = bg.image ? `url('${bg.image}')` : 'none';
  ui.bgTint.style.background = bg.tint;
  ui.locLabel.textContent = bg.label;
  particleMode = bg.overlay || 'scanlines';
}

function enterScene(sceneId, lineIdx = 0) {
  const scene = STORY[sceneId];
  if (!scene) return;

  // Signal collapse / Dead Air check
  if (!scene.ending && (state.lucidity <= 0 || state.signal >= 100)) {
    enterScene('end_deadair', 0);
    return;
  }

  state.sceneId = sceneId;
  state.lineIdx = lineIdx;
  clearInterval(typingTimer);
  clearTimeout(autoTimer);
  isTyping = false;
  if (!state.visited.includes(sceneId)) state.visited.push(sceneId);
  ui.choiceLayer.classList.add('hidden');
  ui.endingOverlay.classList.add('hidden');
  ui.hypnoRing.classList.remove('active');
  ui.vignette.classList.remove('hypno');

  ui.epPill.textContent = `${scene.act} · ${scene.ep}`;
  applyBackground(scene.bg);
  if (scene.mood) audio.setMood(scene.mood);
  if (scene.sfx && lineIdx === 0) audio.playSfx(scene.sfx);
  if (scene.fx && lineIdx === 0) triggerFx(scene.fx);
  if (scene.clue) grantClue(scene.clue);

  state.stage = scene.stage ? scene.stage.map((s) => ({ ...s })) : [];
  updateHud();
  showLine();
  saveSlot('auto', true);
}

function normalizeLine(raw) {
  if (typeof raw === 'string') return { s: 'narrator', t: raw };
  return { s: 'narrator', ...raw };
}

function showLine() {
  const scene = STORY[state.sceneId];
  if (!scene) return;
  const raw = scene.lines[state.lineIdx];
  if (raw === undefined) {
    handleSceneEnd();
    return;
  }
  const line = normalizeLine(raw);
  const ch = CHARACTERS[line.s] || CHARACTERS.narrator;

  if (line.stage) state.stage = line.stage.map((s) => ({ ...s }));
  if (line.expr && state.stage.length) {
    const target = state.stage.find((s) => s.id === line.s) || state.stage[0];
    if (target) target.expr = line.expr;
  }
  if (line.sfx) audio.playSfx(line.sfx);
  if (line.fx) triggerFx(line.fx);

  renderStage(state.stage, line.s);

  ui.dialogueBox.style.setProperty('--speaker-color', ch.color);
  ui.dialogueBox.style.setProperty('--speaker-glow', ch.glow);

  if (ch.name) {
    ui.speakerBadge.textContent = ch.name;
    ui.speakerBadge.classList.remove('hidden');
  } else {
    ui.speakerBadge.classList.add('hidden');
  }

  ui.dialogueText.classList.toggle('is-system', line.s === 'system');
  fullCurrentText = line.t;

  // Record in backlog
  const lastLog = state.log[state.log.length - 1];
  if (!lastLog || lastLog.t !== line.t || lastLog.s !== line.s) {
    state.log.push({ s: line.s, name: ch.name || 'NARRATOR', color: ch.color, t: line.t });
    if (state.log.length > 260) state.log.shift();
  }

  startTypewriter(line.t, line.s);
}

function startTypewriter(text, speaker) {
  clearInterval(typingTimer);
  isTyping = true;
  ui.dialogueText.textContent = '';
  ui.advanceInd.textContent = '…';
  let i = 0;
  const interval = Math.max(8, 70 - settings.speed);
  typingTimer = setInterval(() => {
    i++;
    ui.dialogueText.textContent = text.slice(0, i);
    if (i % 3 === 0) audio.playTypeTick(speaker);
    if (i >= text.length) {
      finishTypewriter();
    }
  }, interval);
}

function finishTypewriter() {
  clearInterval(typingTimer);
  isTyping = false;
  ui.dialogueText.textContent = fullCurrentText;
  ui.advanceInd.textContent = 'CLICK / SPACE ▸';
  clearTimeout(autoTimer);
  if (autoMode && ui.choiceLayer.classList.contains('hidden')) {
    autoTimer = setTimeout(advance, 1900);
  }
}

function advance() {
  if (!ui.titleScreen.classList.contains('hidden')) return;
  if (!ui.endingOverlay.classList.contains('hidden')) return;
  if (!ui.choiceLayer.classList.contains('hidden')) return;
  if (document.querySelector('dialog[open]')) return;

  if (isTyping) {
    finishTypewriter();
    return;
  }
  state.lineIdx++;
  showLine();
}

function checkReq(req) {
  if (!req) return true;
  if (req.clue && !state.clues.includes(req.clue)) return false;
  if (typeof req.minLucidity === 'number' && state.lucidity < req.minLucidity) return false;
  if (req.trust) {
    for (const [k, minVal] of Object.entries(req.trust)) {
      if ((state.trust[k] || 0) < minVal) return false;
    }
  }
  return true;
}

function handleSceneEnd() {
  const scene = STORY[state.sceneId];
  if (scene.ending) {
    showEnding(scene.ending);
    return;
  }
  if (scene.choices && scene.choices.length) {
    skipMode = false;
    ui.btnSkip.classList.remove('active');
    clearInterval(skipTimer);
    renderChoices(scene.choices);
    return;
  }
  if (scene.next) {
    enterScene(scene.next, 0);
  }
}

function renderChoices(choices) {
  ui.choiceLayer.innerHTML = '';
  choices.forEach((c, idx) => {
    const unlocked = checkReq(c.req);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-btn';
    btn.disabled = !unlocked;
    btn.innerHTML = `
      <div class="choice-top">
        <span class="choice-key">${idx + 1}</span>
        <span>${esc(c.label)}</span>
      </div>
      <div class="choice-sub">${unlocked ? esc(c.sub || '') : `LOCKED · ${esc(c.lockText || 'Requirements not met')}`}</div>
    `;
    if (unlocked) {
      btn.addEventListener('click', () => {
        audio.playSfx('choice');
        ui.choiceLayer.classList.add('hidden');
        applyEffects(c.fx);
        enterScene(c.to, 0);
      });
    }
    ui.choiceLayer.appendChild(btn);
  });
  ui.choiceLayer.classList.remove('hidden');
}

function showEnding(endingId) {
  const end = ENDINGS[endingId];
  if (!end) return;
  stopTimers();
  autoMode = false;
  skipMode = false;
  ui.btnAuto.classList.remove('active');
  ui.btnSkip.classList.remove('active');
  const meta = loadMeta();
  if (!meta.endings.includes(endingId)) {
    meta.endings.push(endingId);
    saveMeta(meta);
    toast(`ENDING UNLOCKED · ${end.code}: ${end.title}`, 'pink');
  }
  ui.endingsCount.textContent = `${meta.endings.length}`;
  ui.endingTier.textContent = `${end.code} · ${end.tier}`;
  ui.endingTitle.textContent = end.title;
  ui.endingTitle.style.color = end.color;
  ui.endingDesc.textContent = end.desc;
  ui.endingOverlay.classList.remove('hidden');
}

// ==================== SAVE / LOAD ====================
function saveSlot(slotId, silent = false) {
  const saves = loadSaves();
  const scene = STORY[state.sceneId];
  saves[slotId] = {
    savedAt: Date.now(),
    label: scene ? `${scene.act} · ${scene.ep}` : state.sceneId,
    state: structuredClone(state),
  };
  writeSaves(saves);
  if (!silent) toast(`Saved to Slot ${slotId.toUpperCase()}`);
  refreshContinueBtn();
}

function loadSlot(slotId) {
  const saves = loadSaves();
  const rec = saves[slotId];
  if (!rec) return false;
  state = structuredClone(rec.state);
  ui.titleScreen.classList.add('hidden');
  enterScene(state.sceneId, state.lineIdx);
  toast(`Loaded Slot ${slotId.toUpperCase()}`);
  return true;
}

function refreshContinueBtn() {
  const saves = loadSaves();
  ui.btnContinue.disabled = !saves.auto;
  const meta = loadMeta();
  ui.endingsCount.textContent = `${meta.endings.length}`;
}

// ==================== MODALS ====================
function openModal(id, renderFn) {
  if (renderFn) renderFn();
  const dlg = el(id);
  if (dlg && !dlg.open) dlg.showModal();
}

function renderLog() {
  const body = el('bodyLog');
  body.innerHTML = state.log.slice(-80).reverse().map((entry) => `
    <div class="log-entry">
      <div class="log-speaker" style="color:${entry.color}">${esc(entry.name)}</div>
      <div class="log-text">${esc(entry.t)}</div>
    </div>
  `).join('') || '<p>No lines recorded yet.</p>';
}

function renderClues() {
  const body = el('bodyClues');
  body.innerHTML = `<div class="grid-cards">${Object.values(CLUES).map((c) => {
    const found = state.clues.includes(c.id);
    return `<div class="card" style="opacity:${found ? 1 : 0.45}">
      <div class="tag">${found ? c.tag : 'UNDISCOVERED'}</div>
      <h3>${found ? c.title : '■■■■■■■■■'}</h3>
      <p>${found ? c.desc : 'Explore more branches to recover this evidence file.'}</p>
    </div>`;
  }).join('')}</div>`;
}

function renderCast() {
  const body = el('bodyCast');
  const ids = ['madison', 'sasha', 'velvette', 'lux'];
  body.innerHTML = `<div class="grid-cards">${ids.map((id) => {
    const ch = CHARACTERS[id];
    const trust = state.trust[id] || 0;
    return `<div class="card cast-card">
      <img class="cast-thumb" src="${ch.sprites.default}" alt="${ch.name}" />
      <div>
        <div class="tag" style="color:${ch.color}">${ch.title}</div>
        <h3>${ch.name} · Trust ${trust}</h3>
        <p>${ch.bio}</p>
      </div>
    </div>`;
  }).join('')}</div>`;
}

function renderMap() {
  const body = el('bodyMap');
  const meta = loadMeta();
  const chaptersHtml = CHAPTERS.map((ch) => `
    <div class="slot-row">
      <div>
        <div class="tag" style="color:var(--accent-pink);font-family:var(--font-mono);font-size:0.68rem">${ch.act}</div>
        <strong>${ch.title}</strong>
        <div style="font-size:0.78rem;color:var(--text-dim)">${ch.desc}</div>
      </div>
      <button type="button" class="hud-btn" data-jump="${ch.id}">Jump</button>
    </div>
  `).join('');
  const endingsHtml = `<h3 style="margin:18px 0 10px;font-family:var(--font-mono);font-size:0.78rem;color:var(--accent-cyan)">ENDINGS (${meta.endings.length}/${TOTAL_ENDINGS})</h3>
    <div class="grid-cards">${Object.values(ENDINGS).map((e) => {
      const got = meta.endings.includes(e.id);
      return `<div class="card" style="opacity:${got ? 1 : 0.45}">
        <div class="tag" style="color:${e.color}">${e.code} · ${e.tier}</div>
        <h3>${got ? e.title : 'LOCKED'}</h3>
        <p>${got ? e.desc : 'Reach this ending to unlock its record.'}</p>
      </div>`;
    }).join('')}</div>`;
  body.innerHTML = chaptersHtml + endingsHtml;
  body.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-jump');
      el('dlgMap').close();
      ui.titleScreen.classList.add('hidden');
      if (state.lucidity < 40) state.lucidity = 65;
      if (target === 'finale_stage' && !state.clues.includes('copperKey')) {
        state.clues.push('copperKey');
      }
      enterScene(target, 0);
    });
  });
}

function renderSaves() {
  const body = el('bodySave');
  const saves = loadSaves();
  const slots = ['auto', '1', '2', '3', '4', '5'];
  body.innerHTML = slots.map((id) => {
    const rec = saves[id];
    const when = rec ? new Date(rec.savedAt).toLocaleString() : 'Empty';
    return `<div class="slot-row">
      <div>
        <strong style="font-family:var(--font-mono)">SLOT ${id.toUpperCase()}</strong>
        <div style="font-size:0.78rem;color:var(--text-dim)">${rec ? `${rec.label} · ${when}` : 'No saved broadcast'}</div>
      </div>
      <div style="display:flex;gap:6px">
        ${id !== 'auto' ? `<button type="button" class="hud-btn" data-save="${id}">Save</button>` : ''}
        <button type="button" class="hud-btn" data-load="${id}" ${rec ? '' : 'disabled'}>Load</button>
      </div>
    </div>`;
  }).join('');
  body.querySelectorAll('[data-save]').forEach((b) => b.addEventListener('click', () => {
    saveSlot(b.getAttribute('data-save'));
    renderSaves();
  }));
  body.querySelectorAll('[data-load]').forEach((b) => b.addEventListener('click', () => {
    loadSlot(b.getAttribute('data-load'));
    el('dlgSave').close();
  }));
}

// ==================== LIGHT-DISMISS FALLBACK FOR <dialog> ====================
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
    dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
  }
}

// ==================== EVENT WIRING ====================
ui.dialogueBox.addEventListener('click', advance);
ui.dialogueBox.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); advance(); }
});

el('btnNewGame').addEventListener('click', () => {
  audio.ensure();
  state = defaultState();
  ui.titleScreen.classList.add('hidden');
  enterScene('start', 0);
});
ui.btnContinue.addEventListener('click', () => {
  audio.ensure();
  loadSlot('auto');
});
el('btnTitleMap').addEventListener('click', () => openModal('dlgMap', renderMap));
el('btnTitleGallery').addEventListener('click', () => openModal('dlgMap', renderMap));

el('btnEndReplay').addEventListener('click', () => enterScene('finale_stage', 0));
el('btnEndMap').addEventListener('click', () => openModal('dlgMap', renderMap));
el('btnEndTitle').addEventListener('click', () => {
  stopTimers();
  autoMode = false;
  skipMode = false;
  ui.btnAuto.classList.remove('active');
  ui.btnSkip.classList.remove('active');
  ui.endingOverlay.classList.add('hidden');
  ui.titleScreen.classList.remove('hidden');
  refreshContinueBtn();
});

el('btnLog').addEventListener('click', () => openModal('dlgLog', renderLog));
el('btnClues').addEventListener('click', () => openModal('dlgClues', renderClues));
el('btnCast').addEventListener('click', () => openModal('dlgCast', renderCast));
el('btnMap').addEventListener('click', () => openModal('dlgMap', renderMap));
el('btnSave').addEventListener('click', () => openModal('dlgSave', renderSaves));
el('btnSettings').addEventListener('click', () => openModal('dlgSettings'));

ui.btnAuto.addEventListener('click', () => {
  autoMode = !autoMode;
  ui.btnAuto.classList.toggle('active', autoMode);
  clearTimeout(autoTimer);
  if (autoMode && !isTyping) autoTimer = setTimeout(advance, 1400);
});
ui.btnSkip.addEventListener('click', () => {
  skipMode = !skipMode;
  ui.btnSkip.classList.toggle('active', skipMode);
  clearInterval(skipTimer);
  if (skipMode) {
    skipTimer = setInterval(() => {
      if (!ui.choiceLayer.classList.contains('hidden') || !ui.endingOverlay.classList.contains('hidden')) {
        skipMode = false;
        ui.btnSkip.classList.remove('active');
        clearInterval(skipTimer);
        return;
      }
      if (isTyping) finishTypewriter();
      else advance();
    }, 140);
  }
});
ui.btnMute.addEventListener('click', () => {
  audio.setMuted(!audio.muted);
  ui.btnMute.textContent = audio.muted ? 'SFX Off' : 'SFX On';
});
ui.btnHide.addEventListener('click', () => {
  ui.app.classList.toggle('ui-hidden');
  ui.btnHide.textContent = ui.app.classList.contains('ui-hidden') ? 'Show' : 'Hide';
});

el('optSpeed').addEventListener('input', (e) => { settings.speed = Number(e.target.value); });
el('optVol').addEventListener('input', (e) => {
  settings.volume = Number(e.target.value);
  audio.setVolume(settings.volume / 100);
});
el('optCrt').addEventListener('change', (e) => {
  settings.crt = e.target.checked;
  ui.app.classList.toggle('no-crt', !settings.crt);
});
el('optFx').addEventListener('change', (e) => { settings.fx = e.target.checked; });

// Global keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (document.querySelector('dialog[open]')) return;
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) return;
  if (e.key === ' ' || e.key === 'Enter') {
    if (ui.titleScreen.classList.contains('hidden') && ui.choiceLayer.classList.contains('hidden')) {
      e.preventDefault();
      advance();
    }
  } else if (e.key >= '1' && e.key <= '9' && !ui.choiceLayer.classList.contains('hidden')) {
    const idx = Number(e.key) - 1;
    const btns = ui.choiceLayer.querySelectorAll('.choice-btn:not(:disabled)');
    if (btns[idx]) btns[idx].click();
  } else if (e.key.toLowerCase() === 'l') {
    openModal('dlgLog', renderLog);
  } else if (e.key.toLowerCase() === 's') {
    openModal('dlgSave', renderSaves);
  } else if (e.key.toLowerCase() === 'm') {
    audio.setMuted(!audio.muted);
    ui.btnMute.textContent = audio.muted ? 'SFX Off' : 'SFX On';
  } else if (e.key.toLowerCase() === 'h') {
    ui.app.classList.toggle('ui-hidden');
    ui.btnHide.textContent = ui.app.classList.contains('ui-hidden') ? 'Show' : 'Hide';
  }
});

// Init title backdrop & meta
applyBackground('stage');
refreshContinueBtn();
