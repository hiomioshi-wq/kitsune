// Lantern Arcade — 3 Playable Cozy Festival Mini-Games for Kitsune World
// Includes: Foxfire Catch (15s reflex game), Constellation Memory (pair match),
// and Wishing Dice (shrine dice booth) with persistent high scores & coins.

import { esc, toast } from "../util.js";
import { kvGet, kvSet } from "../store.js";

const KV_KEY = "world_lantern_arcade_v1";
const STYLE_ID = "kw-arcade-style";

const MEM_ICONS = ["🦊", "⛩️", "🏮", "🌌", "🍵", "☄️"];
const DICE_FACES = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

function defaultState() {
  return {
    coins: 60,
    catchBest: 0,
    memBestMoves: null,
    diceWins: 0,
    activeTab: "catch",
  };
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const s = document.createElement("style");
  s.id = STYLE_ID;
  s.textContent = `
    .kw-arcade-dock { display: none; }
    .kw-ar-backdrop {
      position: fixed; inset: 0; z-index: 964;
      background: rgba(12, 8, 28, 0.6); backdrop-filter: blur(8px);
      display: flex; align-items: center; justify-content: center; padding: 18px;
    }
    .kw-ar-modal {
      width: min(760px, 96vw); max-height: min(84vh, 720px);
      display: flex; flex-direction: column; overflow: hidden;
      border-radius: 22px; color: #f8fafc;
      background: linear-gradient(155deg, rgba(38, 18, 52, 0.97), rgba(18, 16, 40, 0.98));
      border: 1px solid rgba(244, 114, 182, 0.35);
      box-shadow: 0 28px 80px rgba(0,0,0,0.6);
      font-family: Inter, system-ui, sans-serif;
    }
    .kw-ar-head {
      padding: 16px 20px; display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
      background: linear-gradient(90deg, rgba(244,114,182,0.22), rgba(168,85,247,0.18), rgba(251,191,36,0.14));
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .kw-ar-head h2 { margin: 0; font-size: 1.16rem; font-weight: 800; }
    .kw-ar-head p { margin: 2px 0 0; font-size: 0.77rem; color: #cbd5e1; }
    .kw-ar-pills { display: flex; gap: 8px; margin-left: auto; flex-wrap: wrap; }
    .kw-ar-pill {
      padding: 5px 10px; border-radius: 999px; font-size: 0.74rem; font-weight: 700;
      background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14);
    }
    .kw-ar-close {
      width: 34px; height: 34px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.2);
      background: rgba(255,255,255,0.08); color: #fff; cursor: pointer; font-size: 1rem;
    }
    .kw-ar-tabs {
      display: flex; gap: 6px; padding: 10px 18px; background: rgba(0,0,0,0.22);
      border-bottom: 1px solid rgba(255,255,255,0.08); overflow-x: auto;
    }
    .kw-ar-tab {
      padding: 7px 14px; border-radius: 999px; border: 1px solid transparent;
      background: transparent; color: #cbd5e1; font-size: 0.8rem; font-weight: 700; cursor: pointer; white-space: nowrap;
    }
    .kw-ar-tab.active {
      color: #fff; background: rgba(244,114,182,0.3); border-color: rgba(249,168,212,0.45);
    }
    .kw-ar-body { padding: 18px 20px 22px; overflow-y: auto; flex: 1; }
    .kw-ar-btn {
      padding: 9px 16px; border-radius: 12px; font-size: 0.8rem; font-weight: 800;
      background: linear-gradient(135deg, #ec4899, #8b5cf6);
      border: 1px solid rgba(249,168,212,0.4); color: #fff; cursor: pointer;
    }
    .kw-ar-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .kw-ar-stage {
      position: relative; height: 280px; border-radius: 16px; overflow: hidden;
      background: radial-gradient(circle at 50% 20%, rgba(168,85,247,0.25), rgba(10,12,28,0.88));
      border: 1px solid rgba(255,255,255,0.14); margin-top: 12px;
    }
    .kw-ar-target {
      position: absolute; font-size: 2rem; cursor: pointer; user-select: none;
      transform: translate(-50%, -50%); transition: transform .08s;
      filter: drop-shadow(0 0 12px rgba(253,230,138,0.75));
      background: none; border: none; padding: 4px;
    }
    .kw-ar-target:active { transform: translate(-50%, -50%) scale(0.8); }
    .kw-ar-mem-grid {
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; max-width: 440px; margin: 14px auto 0;
    }
    .kw-ar-tile {
      height: 76px; border-radius: 14px; font-size: 1.9rem; cursor: pointer;
      background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16);
      color: #fff; transition: transform .12s, background .15s;
    }
    .kw-ar-tile.open { background: rgba(168,85,247,0.34); border-color: #c084fc; }
    .kw-ar-tile.matched { background: rgba(52,211,153,0.26); border-color: #6ee7b7; }
    .kw-ar-dice-row {
      display: flex; justify-content: center; gap: 16px; margin: 18px 0;
    }
    .kw-ar-die {
      width: 78px; height: 78px; border-radius: 18px;
      display: flex; align-items: center; justify-content: center; font-size: 3.1rem;
      background: rgba(255,255,255,0.1); border: 1px solid rgba(253,230,138,0.35);
      box-shadow: 0 8px 24px rgba(0,0,0,0.35);
    }
  `;
  document.head.appendChild(s);
}

export function mountLanternArcade(rootEl) {
  injectStyles();
  const state = defaultState();
  let dirty = false;
  const persist = () => { dirty = true; kvSet(KV_KEY, state); };
  kvGet(KV_KEY, null).then((saved) => {
    if (dirty || !saved || typeof saved !== "object") return;
    Object.assign(state, saved);
    if (backdrop) renderBody();
  }).catch(() => {});

  let backdrop = null;
  let catchTimer = null;
  let catchScore = 0;
  let catchLeft = 0;
  let catchRunning = false;

  // Memory game runtime state
  let memDeck = [];
  let memOpen = [];
  let memMatched = new Set();
  let memMoves = 0;
  let memBusy = false;

  // Dice runtime state
  let lastDice = [0, 2, 4];
  let lastDiceMsg = "Roll all 3 shrine dice — match a pair (+25 🪙) or triple (+90 🪙)!";

  const dockBtn = document.createElement("button");
  dockBtn.type = "button";
  dockBtn.className = "kw-arcade-dock";
  dockBtn.setAttribute("aria-label", "Open Lantern Arcade");
  dockBtn.addEventListener("click", () => openModal());
  (rootEl || document.body).appendChild(dockBtn);

  function stopCatch() {
    if (catchTimer) { clearInterval(catchTimer); catchTimer = null; }
    catchRunning = false;
  }

  function resetMemory() {
    const pairs = [...MEM_ICONS, ...MEM_ICONS];
    for (let i = pairs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
    }
    memDeck = pairs;
    memOpen = [];
    memMatched = new Set();
    memMoves = 0;
    memBusy = false;
  }
  resetMemory();

  function updatePills() {
    const pills = backdrop?.querySelector(".kw-ar-pills");
    if (!pills) return;
    pills.innerHTML = `
      <span class="kw-ar-pill">🪙 ${state.coins}</span>
      <span class="kw-ar-pill">🏮 Best: ${state.catchBest}</span>
      <span class="kw-ar-pill">🎲 Wins: ${state.diceWins}</span>
    `;
  }

  function renderBody() {
    if (!backdrop) return;
    updatePills();
    backdrop.querySelectorAll(".kw-ar-tab").forEach((el) => {
      el.classList.toggle("active", el.dataset.tab === state.activeTab);
    });
    const body = backdrop.querySelector(".kw-ar-body");
    if (!body) return;

    if (state.activeTab === "catch") {
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div style="font-size:.84rem;color:#e2e8f0">
            <strong>Foxfire Catch</strong> · Tap glowing lanterns &amp; star charms in 15s!
            <span id="kw-ar-cstats" style="margin-left:8px;color:#fde68a;font-weight:700">Score: ${catchScore} · ${catchRunning ? `${catchLeft}s` : "Ready"}</span>
          </div>
          <button type="button" class="kw-ar-btn" id="kw-ar-cstart">${catchRunning ? "Restart Round" : "Start 15s Round"}</button>
        </div>
        <div class="kw-ar-stage" id="kw-ar-stage">
          ${catchRunning ? "" : `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#cbd5e1;font-size:.9rem">Press Start to summon glowing foxfire lanterns!</div>`}
        </div>
      `;
      const stage = body.querySelector("#kw-ar-stage");
      const statsEl = body.querySelector("#kw-ar-cstats");
      const spawnTarget = () => {
        if (!catchRunning || !stage) return;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "kw-ar-target";
        const isStar = Math.random() < 0.25;
        btn.textContent = isStar ? "🌟" : "🏮";
        btn.style.left = `${10 + Math.random() * 80}%`;
        btn.style.top = `${16 + Math.random() * 68}%`;
        btn.addEventListener("click", () => {
          if (!catchRunning) return;
          catchScore += isStar ? 3 : 1;
          btn.remove();
          if (statsEl) statsEl.textContent = `Score: ${catchScore} · ${catchLeft}s`;
          spawnTarget();
        });
        stage.appendChild(btn);
        setTimeout(() => { if (btn.isConnected) { btn.remove(); if (catchRunning) spawnTarget(); } }, 1400);
      };
      body.querySelector("#kw-ar-cstart")?.addEventListener("click", () => {
        stopCatch();
        catchScore = 0;
        catchLeft = 15;
        catchRunning = true;
        renderBody();
        const st = backdrop?.querySelector("#kw-ar-stage");
        if (st) {
          for (let i = 0; i < 3; i++) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "kw-ar-target";
            const isStar = i === 0;
            btn.textContent = isStar ? "🌟" : "🏮";
            btn.style.left = `${18 + Math.random() * 64}%`;
            btn.style.top = `${20 + Math.random() * 60}%`;
            btn.addEventListener("click", () => {
              if (!catchRunning) return;
              catchScore += isStar ? 3 : 1;
              btn.remove();
              const sEl = backdrop?.querySelector("#kw-ar-cstats");
              if (sEl) sEl.textContent = `Score: ${catchScore} · ${catchLeft}s`;
              spawnTarget();
            });
            st.appendChild(btn);
          }
        }
        catchTimer = setInterval(() => {
          catchLeft -= 1;
          const sEl = backdrop?.querySelector("#kw-ar-cstats");
          if (sEl) sEl.textContent = `Score: ${catchScore} · ${catchLeft}s`;
          if (catchLeft <= 0) {
            stopCatch();
            const reward = catchScore * 2;
            state.coins += reward;
            if (catchScore > state.catchBest) state.catchBest = catchScore;
            persist();
            toast(`🏮 Caught ${catchScore}! Earned +${reward} 🪙`);
            renderBody();
          }
        }, 1000);
      });
      return;
    }

    if (state.activeTab === "memory") {
      const done = memMatched.size === memDeck.length;
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div style="font-size:.84rem;color:#e2e8f0">
            <strong>Constellation Memory</strong> · Moves: <b>${memMoves}</b>${state.memBestMoves ? ` · Best: ${state.memBestMoves}` : ""}
          </div>
          <button type="button" class="kw-ar-btn" id="kw-ar-mreset">↻ New Board</button>
        </div>
        <div class="kw-ar-mem-grid">
          ${memDeck.map((icon, i) => {
            const isMatched = memMatched.has(i);
            const isOpen = memOpen.includes(i) || isMatched;
            return `<button type="button" class="kw-ar-tile ${isMatched ? "matched" : isOpen ? "open" : ""}" data-mem="${i}" ${isMatched ? "disabled" : ""}>${isOpen ? icon : "✨"}</button>`;
          }).join("")}
        </div>
        ${done ? `<p style="text-align:center;color:#6ee7b7;font-weight:800;margin-top:14px">🎉 All pairs matched in ${memMoves} moves!</p>` : ""}
      `;
      body.querySelector("#kw-ar-mreset")?.addEventListener("click", () => { resetMemory(); renderBody(); });
      body.querySelectorAll("[data-mem]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (memBusy) return;
          const idx = Number(btn.dataset.mem);
          if (memMatched.has(idx) || memOpen.includes(idx)) return;
          memOpen.push(idx);
          if (memOpen.length === 2) {
            memMoves += 1;
            const [a, b] = memOpen;
            if (memDeck[a] === memDeck[b]) {
              memMatched.add(a);
              memMatched.add(b);
              memOpen = [];
              if (memMatched.size === memDeck.length) {
                state.coins += 45;
                if (!state.memBestMoves || memMoves < state.memBestMoves) state.memBestMoves = memMoves;
                persist();
                toast(`✨ Constellation cleared in ${memMoves} moves! +45 🪙`);
              }
            } else {
              memBusy = true;
              renderBody();
              setTimeout(() => { memOpen = []; memBusy = false; renderBody(); }, 550);
              return;
            }
          }
          renderBody();
        });
      });
      return;
    }

    // Wishing Dice tab
    body.innerHTML = `
      <div style="text-align:center;padding:8px 0">
        <div style="font-size:.86rem;color:#e2e8f0"><strong>Wishing Dice Booth</strong> · 10 🪙 per roll</div>
        <div class="kw-ar-dice-row">
          ${lastDice.map((d) => `<div class="kw-ar-die">${DICE_FACES[d]}</div>`).join("")}
        </div>
        <p style="font-size:.84rem;color:#fde68a;min-height:22px">${esc(lastDiceMsg)}</p>
        <button type="button" class="kw-ar-btn" id="kw-ar-roll">🎲 Roll Shrine Dice (10 🪙)</button>
      </div>
    `;
    body.querySelector("#kw-ar-roll")?.addEventListener("click", () => {
      if (state.coins < 10) { toast("Need 10 🪙 to roll shrine dice."); return; }
      state.coins -= 10;
      const r = [0, 1, 2].map(() => Math.floor(Math.random() * 6));
      lastDice = r;
      if (r[0] === r[1] && r[1] === r[2]) {
        state.coins += 90; state.diceWins += 1;
        lastDiceMsg = `🎉 TRIPLE ${DICE_FACES[r[0]]}! Jackpot +90 🪙!`;
        toast("🎉 Shrine Dice Triple Jackpot! +90 🪙");
      } else if (r[0] === r[1] || r[1] === r[2] || r[0] === r[2]) {
        state.coins += 25; state.diceWins += 1;
        lastDiceMsg = "✨ Matched a pair! Won +25 🪙!";
      } else {
        lastDiceMsg = "No match this time — the shrine smiles on the next roll!";
      }
      persist();
      renderBody();
    });
  }

  function openModal() {
    if (backdrop) return;
    backdrop = document.createElement("div");
    backdrop.className = "kw-ar-backdrop";
    backdrop.innerHTML = `
      <div class="kw-ar-modal" role="dialog" aria-modal="true" aria-label="Lantern Arcade">
        <div class="kw-ar-head">
          <div>
            <h2>🎮 Lantern Arcade</h2>
            <p>Foxfire Catch · Constellation Memory · Wishing Dice</p>
          </div>
          <div class="kw-ar-pills"></div>
          <button type="button" class="kw-ar-close" aria-label="Close Lantern Arcade">✕</button>
        </div>
        <div class="kw-ar-tabs">
          <button type="button" class="kw-ar-tab" data-tab="catch">🏮 Foxfire Catch</button>
          <button type="button" class="kw-ar-tab" data-tab="memory">✨ Memory Match</button>
          <button type="button" class="kw-ar-tab" data-tab="dice">🎲 Wishing Dice</button>
        </div>
        <div class="kw-ar-body"></div>
      </div>
    `;
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeModal(); });
    backdrop.querySelector(".kw-ar-close")?.addEventListener("click", closeModal);
    backdrop.querySelectorAll(".kw-ar-tab").forEach((el) => {
      el.addEventListener("click", () => { stopCatch(); state.activeTab = el.dataset.tab; persist(); renderBody(); });
    });
    document.body.appendChild(backdrop);
    renderBody();
  }

  function closeModal() {
    stopCatch();
    if (!backdrop) return;
    backdrop.remove();
    backdrop = null;
  }

  const onKey = (e) => { if (e.key === "Escape" && backdrop) closeModal(); };
  window.addEventListener("keydown", onKey);

  return () => {
    window.removeEventListener("keydown", onKey);
    closeModal();
    dockBtn.remove();
  };
}
