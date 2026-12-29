// Spirit Garden & Airship Voyages for Kitsune World
// Adds a 6-plot magical botanical garden (plant, water, harvest) and a
// 5-destination Skyship Voyage dispatcher with loot logs and persistent state.

import { esc, toast } from "../util.js";
import { kvGet, kvSet } from "../store.js";

const KV_KEY = "world_spirit_garden_v1";
const STYLE_ID = "kw-garden-style";

const SEEDS = [
  { id: "sakura", name: "Sakura Bulb", icon: "🌸", cost: 10, yieldMon: 28, yieldXp: 20, growSec: 20 },
  { id: "matcha", name: "Moonlit Matcha", icon: "🍵", cost: 15, yieldMon: 40, yieldXp: 28, growSec: 30 },
  { id: "clover", name: "Starlight Clover", icon: "🍀", cost: 20, yieldMon: 52, yieldXp: 35, growSec: 40 },
  { id: "foxfire", name: "Foxfire Pepper", icon: "🔥", cost: 28, yieldMon: 72, yieldXp: 46, growSec: 55 },
  { id: "lotus", name: "Aurora Lotus", icon: "🪷", cost: 40, yieldMon: 105, yieldXp: 65, growSec: 75 },
  { id: "comet", name: "Comet Blossom", icon: "🌠", cost: 55, yieldMon: 145, yieldXp: 90, growSec: 95 },
];

const VOYAGES = [
  { id: "brask", name: "Brask Cloudbank", icon: "☁️", sec: 20, rewardMon: 45, rewardXp: 35, loot: "Brass Cloud Compass" },
  { id: "coral", name: "Coral Causeway", icon: "🪸", sec: 30, rewardMon: 65, rewardXp: 48, loot: "Pearled Tide Shell" },
  { id: "crown", name: "Sovereign Crown", icon: "👑", sec: 45, rewardMon: 95, rewardXp: 68, loot: "Royal Sky Pennant" },
  { id: "meadow", name: "Moon Meadow", icon: "🌙", sec: 60, rewardMon: 130, rewardXp: 90, loot: "Silver Dewdrop Vial" },
  { id: "zenith", name: "Zenith Terminus", icon: "✨", sec: 80, rewardMon: 180, rewardXp: 125, loot: "Starfall Logbook" },
];

function defaultState() {
  return {
    coins: 80,
    xp: 0,
    harvests: 0,
    selectedSeed: "sakura",
    plots: Array.from({ length: 6 }, (_, i) => (
      i === 0 ? { seedId: "sakura", plantedAt: Date.now() - 25000, watered: true } : null
    )),
    voyage: null, // { id, startedAt, endsAt }
    souvenirs: [],
    activeTab: "garden",
  };
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const s = document.createElement("style");
  s.id = STYLE_ID;
  s.textContent = `
    .kw-garden-dock { display: none; }
    .kw-gd-backdrop {
      position: fixed; inset: 0; z-index: 963;
      background: rgba(6, 12, 22, 0.58);
      backdrop-filter: blur(8px);
      display: flex; align-items: center; justify-content: center; padding: 18px;
    }
    .kw-gd-modal {
      width: min(860px, 96vw); max-height: min(84vh, 760px);
      display: flex; flex-direction: column; overflow: hidden;
      border-radius: 22px; color: #f8fafc;
      background: linear-gradient(155deg, rgba(16, 36, 38, 0.97), rgba(14, 22, 42, 0.98));
      border: 1px solid rgba(52, 211, 153, 0.32);
      box-shadow: 0 28px 80px rgba(0,0,0,0.6);
      font-family: Inter, system-ui, sans-serif;
    }
    .kw-gd-head {
      padding: 16px 20px; display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
      background: linear-gradient(90deg, rgba(52,211,153,0.22), rgba(56,189,248,0.16), rgba(244,114,182,0.12));
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .kw-gd-head h2 { margin: 0; font-size: 1.16rem; font-weight: 800; }
    .kw-gd-head p { margin: 2px 0 0; font-size: 0.77rem; color: #cbd5e1; }
    .kw-gd-pills { display: flex; gap: 8px; margin-left: auto; flex-wrap: wrap; }
    .kw-gd-pill {
      padding: 5px 10px; border-radius: 999px; font-size: 0.74rem; font-weight: 700;
      background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14);
    }
    .kw-gd-close {
      width: 34px; height: 34px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.2);
      background: rgba(255,255,255,0.08); color: #fff; cursor: pointer; font-size: 1rem;
    }
    .kw-gd-tabs {
      display: flex; gap: 6px; padding: 10px 18px; background: rgba(0,0,0,0.2);
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    .kw-gd-tab {
      padding: 7px 14px; border-radius: 999px; border: 1px solid transparent;
      background: transparent; color: #cbd5e1; font-size: 0.8rem; font-weight: 700; cursor: pointer;
    }
    .kw-gd-tab.active {
      color: #fff; background: rgba(52,211,153,0.28); border-color: rgba(110,231,183,0.45);
    }
    .kw-gd-body { padding: 16px 20px 22px; overflow-y: auto; flex: 1; }
    .kw-gd-seeds { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px; }
    .kw-gd-seed {
      padding: 6px 11px; border-radius: 999px; font-size: 0.74rem; font-weight: 700;
      background: rgba(255,255,255,0.07); color: #e2e8f0;
      border: 1px solid rgba(255,255,255,0.12); cursor: pointer;
    }
    .kw-gd-seed.active { background: rgba(52,211,153,0.3); border-color: #6ee7b7; color: #fff; }
    .kw-gd-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
    .kw-gd-plot {
      padding: 16px; border-radius: 16px; text-align: center;
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12);
      display: flex; flex-direction: column; gap: 8px; align-items: center;
    }
    .kw-gd-bar { width: 100%; height: 6px; border-radius: 99px; background: rgba(255,255,255,0.1); overflow: hidden; }
    .kw-gd-bar > i { display: block; height: 100%; background: linear-gradient(90deg, #34d399, #38bdf8); transition: width .3s; }
    .kw-gd-btn {
      padding: 7px 12px; border-radius: 10px; font-size: 0.75rem; font-weight: 700;
      background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.18);
      color: #fff; cursor: pointer; width: 100%;
    }
    .kw-gd-btn.primary { background: linear-gradient(135deg, #10b981, #059669); border-color: rgba(110,231,183,0.4); }
    .kw-gd-btn.sky { background: linear-gradient(135deg, #0ea5e9, #6366f1); border-color: rgba(125,211,252,0.4); }
    .kw-gd-btn:disabled { opacity: 0.45; cursor: not-allowed; }
  `;
  document.head.appendChild(s);
}

export function mountSpiritGarden(rootEl) {
  injectStyles();
  const state = defaultState();
  let dirty = false;
  const persist = () => { dirty = true; kvSet(KV_KEY, state); };
  kvGet(KV_KEY, null).then((saved) => {
    if (dirty || !saved || typeof saved !== "object") return;
    Object.assign(state, saved);
    if (!Array.isArray(state.plots) || state.plots.length !== 6) state.plots = defaultState().plots;
    if (backdrop) renderBody();
  }).catch(() => {});

  let backdrop = null;
  let tickTimer = null;

  const dockBtn = document.createElement("button");
  dockBtn.type = "button";
  dockBtn.className = "kw-garden-dock";
  dockBtn.setAttribute("aria-label", "Open Spirit Garden & Airship");
  dockBtn.addEventListener("click", () => openModal());
  (rootEl || document.body).appendChild(dockBtn);

  function plotProgress(p) {
    if (!p) return { pct: 0, ready: false, leftSec: 0, seed: null };
    const seed = SEEDS.find((s) => s.id === p.seedId) || SEEDS[0];
    const effectiveMs = seed.growSec * (p.watered ? 600 : 1000);
    const elapsed = Date.now() - p.plantedAt;
    const pct = Math.min(100, Math.round((elapsed / effectiveMs) * 100));
    const leftSec = Math.max(0, Math.ceil((effectiveMs - elapsed) / 1000));
    return { pct, ready: elapsed >= effectiveMs, leftSec, seed };
  }

  function renderBody() {
    if (!backdrop) return;
    const pills = backdrop.querySelector(".kw-gd-pills");
    if (pills) {
      pills.innerHTML = `
        <span class="kw-gd-pill">🪙 ${state.coins}</span>
        <span class="kw-gd-pill">🌱 ${state.harvests} grown</span>
        <span class="kw-gd-pill">🎈 ${state.souvenirs.length}/${VOYAGES.length}</span>
      `;
    }
    backdrop.querySelectorAll(".kw-gd-tab").forEach((el) => {
      el.classList.toggle("active", el.dataset.tab === state.activeTab);
    });
    const body = backdrop.querySelector(".kw-gd-body");
    if (!body) return;

    if (state.activeTab === "garden") {
      body.innerHTML = `
        <div class="kw-gd-seeds">
          ${SEEDS.map((s) => `
            <button type="button" class="kw-gd-seed ${state.selectedSeed === s.id ? "active" : ""}" data-seed="${s.id}">
              ${s.icon} ${esc(s.name)} (${s.cost} 🪙 → +${s.yieldMon})
            </button>
          `).join("")}
        </div>
        <div class="kw-gd-grid">
          ${state.plots.map((p, idx) => {
            if (!p) {
              const sel = SEEDS.find((s) => s.id === state.selectedSeed) || SEEDS[0];
              return `
                <div class="kw-gd-plot">
                  <div style="font-size:2rem;opacity:.55">🪴</div>
                  <div style="font-weight:700;font-size:.86rem">Plot #${idx + 1} · Empty</div>
                  <div style="font-size:.72rem;color:#94a3b8">Ready to plant ${esc(sel.name)}</div>
                  <button type="button" class="kw-gd-btn primary" data-plant="${idx}">Plant (${sel.cost} 🪙)</button>
                </div>
              `;
            }
            const info = plotProgress(p);
            return `
              <div class="kw-gd-plot" style="${info.ready ? "border-color:#6ee7b7;background:rgba(52,211,153,0.12)" : ""}">
                <div style="font-size:2.1rem">${info.ready ? info.seed.icon : "🌿"}</div>
                <div style="font-weight:800;font-size:.88rem">${esc(info.seed.name)}</div>
                <div style="font-size:.72rem;color:#cbd5e1">${info.ready ? "✨ Ready to harvest!" : `${info.leftSec}s left${p.watered ? " (watered)" : ""}`}</div>
                <div class="kw-gd-bar"><i style="width:${info.pct}%"></i></div>
                ${info.ready
                  ? `<button type="button" class="kw-gd-btn primary" data-harvest="${idx}">Harvest (+${info.seed.yieldMon} 🪙)</button>`
                  : `<button type="button" class="kw-gd-btn" data-water="${idx}" ${p.watered ? "disabled" : ""}>${p.watered ? "💧 Watered" : "💧 Water (40% faster)"}</button>`}
              </div>
            `;
          }).join("")}
        </div>
      `;
      body.querySelectorAll("[data-seed]").forEach((btn) => {
        btn.addEventListener("click", () => { state.selectedSeed = btn.dataset.seed; persist(); renderBody(); });
      });
      body.querySelectorAll("[data-plant]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.plant);
          const seed = SEEDS.find((s) => s.id === state.selectedSeed) || SEEDS[0];
          if (state.coins < seed.cost) { toast(`Need ${seed.cost} 🪙 to plant ${seed.name}.`); return; }
          state.coins -= seed.cost;
          state.plots[idx] = { seedId: seed.id, plantedAt: Date.now(), watered: false };
          persist();
          toast(`${seed.icon} Planted ${seed.name} in Plot #${idx + 1}!`);
          renderBody();
        });
      });
      body.querySelectorAll("[data-water]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.water);
          if (!state.plots[idx]) return;
          state.plots[idx].watered = true;
          persist();
          toast("💧 Watered! Growing 40% faster.");
          renderBody();
        });
      });
      body.querySelectorAll("[data-harvest]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.harvest);
          const p = state.plots[idx];
          if (!p) return;
          const info = plotProgress(p);
          if (!info.ready) return;
          state.coins += info.seed.yieldMon;
          state.xp += info.seed.yieldXp;
          state.harvests += 1;
          state.plots[idx] = null;
          persist();
          toast(`${info.seed.icon} Harvested ${info.seed.name}! +${info.seed.yieldMon} 🪙 · +${info.seed.yieldXp} XP`);
          renderBody();
        });
      });
      return;
    }

    // Airship Voyages tab
    const active = state.voyage;
    let statusBanner = "";
    if (active) {
      const dest = VOYAGES.find((v) => v.id === active.id) || VOYAGES[0];
      const total = Math.max(1, active.endsAt - active.startedAt);
      const elapsed = Date.now() - active.startedAt;
      const pct = Math.min(100, Math.round((elapsed / total) * 100));
      const left = Math.max(0, Math.ceil((active.endsAt - Date.now()) / 1000));
      const done = left <= 0;
      statusBanner = `
        <div style="padding:14px;border-radius:14px;margin-bottom:14px;background:rgba(56,189,248,0.14);border:1px solid rgba(125,211,252,0.35);display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:.9rem">
            <span>${dest.icon} Skyship ${done ? "Returned from" : "Sailing to"} ${esc(dest.name)}</span>
            <span style="font-size:.76rem;color:#cbd5e1">${done ? "Ready!" : `${left}s left`}</span>
          </div>
          <div class="kw-gd-bar"><i style="width:${pct}%"></i></div>
          ${done ? `<button type="button" class="kw-gd-btn sky" id="kw-gd-claim-voyage">Claim Haul (+${dest.rewardMon} 🪙 &amp; ${esc(dest.loot)})</button>` : ""}
        </div>
      `;
    }
    body.innerHTML = `
      ${statusBanner}
      <div class="kw-gd-grid">
        ${VOYAGES.map((v) => {
          const got = state.souvenirs.includes(v.loot);
          return `
            <div class="kw-gd-plot">
              <div style="font-size:1.9rem">${v.icon}</div>
              <div style="font-weight:800;font-size:.9rem">${esc(v.name)}</div>
              <div style="font-size:.72rem;color:#94a3b8">${v.sec}s · +${v.rewardMon} 🪙 · ${esc(v.loot)} ${got ? "✓" : ""}</div>
              <button type="button" class="kw-gd-btn sky" data-launch="${v.id}" ${active ? "disabled" : ""}>
                ${active ? "Skyship Away" : "Launch Voyage"}
              </button>
            </div>
          `;
        }).join("")}
      </div>
    `;
    body.querySelector("#kw-gd-claim-voyage")?.addEventListener("click", () => {
      if (!state.voyage) return;
      const dest = VOYAGES.find((v) => v.id === state.voyage.id) || VOYAGES[0];
      state.coins += dest.rewardMon;
      state.xp += dest.rewardXp;
      if (!state.souvenirs.includes(dest.loot)) state.souvenirs.push(dest.loot);
      state.voyage = null;
      persist();
      toast(`🎈 Returned from ${dest.name}! +${dest.rewardMon} 🪙 · ${dest.loot}`);
      renderBody();
    });
    body.querySelectorAll("[data-launch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.voyage) return;
        const v = VOYAGES.find((x) => x.id === btn.dataset.launch);
        if (!v) return;
        const now = Date.now();
        state.voyage = { id: v.id, startedAt: now, endsAt: now + v.sec * 1000 };
        persist();
        toast(`🎈 Skyship departed for ${v.name}!`);
        renderBody();
      });
    });
  }

  function openModal() {
    if (backdrop) return;
    backdrop = document.createElement("div");
    backdrop.className = "kw-gd-backdrop";
    backdrop.innerHTML = `
      <div class="kw-gd-modal" role="dialog" aria-modal="true" aria-label="Spirit Garden and Airship">
        <div class="kw-gd-head">
          <div>
            <h2>🌱 Spirit Garden &amp; Airship</h2>
            <p>6-Plot Botanical Greenhouse · 5 Skyship Voyages &amp; Souvenirs</p>
          </div>
          <div class="kw-gd-pills"></div>
          <button type="button" class="kw-gd-close" aria-label="Close Spirit Garden">✕</button>
        </div>
        <div class="kw-gd-tabs">
          <button type="button" class="kw-gd-tab" data-tab="garden">🌿 Spirit Garden</button>
          <button type="button" class="kw-gd-tab" data-tab="airship">🎈 Airship Voyages</button>
        </div>
        <div class="kw-gd-body"></div>
      </div>
    `;
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeModal(); });
    backdrop.querySelector(".kw-gd-close")?.addEventListener("click", closeModal);
    backdrop.querySelectorAll(".kw-gd-tab").forEach((el) => {
      el.addEventListener("click", () => { state.activeTab = el.dataset.tab; persist(); renderBody(); });
    });
    document.body.appendChild(backdrop);
    renderBody();
    tickTimer = setInterval(() => { if (backdrop) renderBody(); }, 1000);
  }

  function closeModal() {
    if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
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
