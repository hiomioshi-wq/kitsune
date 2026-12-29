// Sky Chronicles — Interactive Branching Stories, Relic Museum & Daily Dispatch
// Mounts cleanly alongside Grand Nexus and existing Kitsune World expansions.

import { esc, toast } from "../util.js";
import { kvGet, kvSet } from "../store.js";

const KV_KEY = "world_sky_chronicles_v1";
const STYLE_ID = "kw-chron-style";

const CHAPTERS = [
  {
    id: "ch-orrery",
    title: "The Singing Orrery",
    icon: "🔭",
    npc: "Lyra Vane",
    rewardMon: 60,
    rewardXp: 55,
    prompt: "At midnight, the Observatory's brass rings begin humming in an unfamiliar chord. Lyra hands you a tuning fork.",
    choices: [
      { id: "harmonize", label: "Match the chord with the shrine bell", outcome: "The dome blooms with violet starlight! Every lantern in Hollow Pine brightens for a breath.", bonusMon: 25 },
      { id: "record", label: "Sketch the resonance pattern on vellum", outcome: "You uncover a hidden constellation pointing toward the far Moon Meadow.", bonusMon: 20 },
    ],
  },
  {
    id: "ch-mail",
    title: "The Unaddressed Parcel",
    icon: "📮",
    npc: "Mira Cogsworth",
    rewardMon: 55,
    rewardXp: 50,
    prompt: "A warm brass parcel arrives at Brask Harbor with no name — only a ticking heart and a ribbon of sakura silk.",
    choices: [
      { id: "listen", label: "Hold it near the Clockwork bell tower", outcome: "The chimes sync up and the clasp clicks open, revealing a pocket compass!", bonusMon: 20 },
      { id: "deliver", label: "Carry it straight to the Lantern Shrine", outcome: "The shrine fox statue nods softly; Mira stamps you an Honorary Express badge.", bonusMon: 30 },
    ],
  },
  {
    id: "ch-tea",
    title: "Midnight Mist Infusion",
    icon: "🍵",
    npc: "Hana Sorrel",
    rewardMon: 50,
    rewardXp: 45,
    prompt: "Hana brews two glowing cups from freshly gathered fog. One smells of rain and pine; the other, warm honey.",
    choices: [
      { id: "pine", label: "Sip the cedar-rain matcha", outcome: "Your footsteps feel lighter than air — the night sounds turn crisp and musical.", bonusMon: 15 },
      { id: "honey", label: "Share the firefly-honey blend", outcome: "Two curious shrine sparrows land on the windowsill to listen to your stories.", bonusMon: 25 },
    ],
  },
  {
    id: "ch-comet",
    title: "The Fallen Comet Fragment",
    icon: "☄️",
    npc: "Orion Kase",
    rewardMon: 75,
    rewardXp: 65,
    prompt: "A thumb-sized ember cools softly near the Emerald Gate, humming with faint stardust.",
    choices: [
      { id: "lantern", label: "Place it inside a paper sky lantern", outcome: "It rockets skyward into a dazzling aurora ribbon across the whole harbor!", bonusMon: 35 },
      { id: "forge", label: "Lend it to the town watchsmith", outcome: "It turns into a luminous bookmark charm that never loses its warmth.", bonusMon: 30 },
    ],
  },
  {
    id: "ch-bridge",
    title: "Echoes on the Skybridge",
    icon: "🌉",
    npc: "Vesper Lin",
    rewardMon: 65,
    rewardXp: 60,
    prompt: "High above the clouds, footsteps echo three seconds behind yours as translucent ribbons swirl past the railing.",
    choices: [
      { id: "wave", label: "Wave a glowing lantern across the mist", outcome: "A distant floating island flashes back three golden signals — you're not alone up here!", bonusMon: 25 },
      { id: "hum", label: "Hum the old Hollow Pine lullaby", outcome: "The wind calms instantly and a shower of silver petals drifts down over the plaza.", bonusMon: 30 },
    ],
  },
  {
    id: "ch-market",
    title: "The Secret 13th Stall",
    icon: "🏮",
    npc: "Mei Lanternleaf",
    rewardMon: 80,
    rewardXp: 70,
    prompt: "Between two cedar posts at the Night Market, a velvet curtain appears only when twelve lanterns align.",
    choices: [
      { id: "trade", label: "Trade a fond memory for a mystery charm", outcome: "You receive a shimmering Starlight Token warm with festival laughter.", bonusMon: 40 },
      { id: "bow", label: "Thank the keeper and leave a warm teacup", outcome: "The curtain bows back in golden light, blessing tomorrow's weather.", bonusMon: 30 },
    ],
  },
];

const RELICS = [
  { id: "rel-shrine", name: "Shrine Echo Bell", rarity: "Rare", icon: "🔔", loc: "Lantern Shrine", cost: 30, lore: "Rings softly whenever a new traveler arrives under rain." },
  { id: "rel-orrery", name: "Orrery Gear #7", rarity: "Mythic", icon: "⚙️", loc: "Sky Observatory", cost: 55, lore: "Keeps the floating islands perfectly aligned through autumn gales." },
  { id: "rel-aurora", name: "Aurora Silk Knot", rarity: "Celestial", icon: "🌌", loc: "North Ridge", cost: 75, lore: "Woven from a fallen ribbon during the longest winter night." },
  { id: "rel-tea", name: "Dewdrop Kettle", rarity: "Common", icon: "🫖", loc: "The Tea Shop", cost: 20, lore: "Always pours one extra cup before running dry." },
  { id: "rel-comet", name: "Amber Comet Core", rarity: "Celestial", icon: "☄️", loc: "Celestial Cape", cost: 90, lore: "Still warm to the touch centuries after crossing the sky." },
  { id: "rel-coin", name: "Lucky Fox Sen", rarity: "Common", icon: "🪙", loc: "Hollow Pine Plaza", cost: 15, lore: "Flip it by the Wishing Fountain and it almost always catches the sun." },
  { id: "rel-map", name: "Blank Atlas Folio", rarity: "Rare", icon: "🗺️", loc: "Great Shelf", cost: 40, lore: "New ink lines appear whenever you step onto uncharted tiles." },
  { id: "rel-lantern", name: "Twelfth Market Glow", rarity: "Mythic", icon: "🏮", loc: "Night Market", cost: 60, lore: "Paper that refuses to singe, glowing bright amber in the deepest fog." },
  { id: "rel-feather", name: "Ink-Raven Plume", rarity: "Rare", icon: "🪶", loc: "Blackwood Ridge", cost: 45, lore: "Writes crisper lines when dipped in twilight rain." },
  { id: "rel-crown", name: "Starlight Signet", rarity: "Celestial", icon: "👑", loc: "Sovereign Crown", cost: 110, lore: "Carried by Grand Cartographers who walked beyond the world's edge." },
];

const RARITY_COLOR = {
  Common: "#94a3b8",
  Rare: "#38bdf8",
  Mythic: "#c084fc",
  Celestial: "#fbbf24",
};

const DISPATCH_HEADLINES = [
  "Clear aurora forecasts over Hollow Pine — ideal night for sky lanterns!",
  "Clockwork Couriers report zero delays along Brask Harbor after spring oiling.",
  "Hana Sorrel unveils a limited-run Firefly Matcha by the Wishing Fountain.",
  "Observatory astronomers spotted five meteors arcing past the Emerald Gate.",
  "Night Market lantern-makers hanging an extra dozen gold charms tonight.",
];

const todayIso = () => new Date().toISOString().slice(0, 10);

function defaultState() {
  return {
    coins: 95,
    xp: 0,
    completed: {}, // chapterId -> choiceId
    museum: ["rel-coin"],
    lastDaily: "",
    activeTab: "stories",
  };
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const s = document.createElement("style");
  s.id = STYLE_ID;
  s.textContent = `
    .kw-chron-dock { display: none; }
    .kw-ch-backdrop {
      position: fixed; inset: 0; z-index: 962;
      background: rgba(8, 11, 26, 0.58);
      backdrop-filter: blur(8px);
      display: flex; align-items: center; justify-content: center; padding: 18px;
    }
    .kw-ch-modal {
      width: min(860px, 96vw); max-height: min(84vh, 760px);
      display: flex; flex-direction: column; overflow: hidden;
      border-radius: 22px; color: #f8fafc;
      background: linear-gradient(150deg, rgba(22, 26, 52, 0.97), rgba(13, 19, 38, 0.98));
      border: 1px solid rgba(251, 191, 36, 0.3);
      box-shadow: 0 28px 80px rgba(0,0,0,0.6);
      font-family: Inter, system-ui, sans-serif;
    }
    .kw-ch-head {
      padding: 16px 20px; display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
      background: linear-gradient(90deg, rgba(245,158,11,0.2), rgba(129,140,248,0.18), rgba(52,211,153,0.14));
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .kw-ch-head h2 { margin: 0; font-size: 1.16rem; font-weight: 800; }
    .kw-ch-head p { margin: 2px 0 0; font-size: 0.77rem; color: #cbd5e1; }
    .kw-ch-pills { display: flex; gap: 8px; margin-left: auto; flex-wrap: wrap; }
    .kw-ch-pill {
      padding: 5px 10px; border-radius: 999px; font-size: 0.74rem; font-weight: 700;
      background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14);
    }
    .kw-ch-close {
      width: 34px; height: 34px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.2);
      background: rgba(255,255,255,0.08); color: #fff; cursor: pointer; font-size: 1rem;
    }
    .kw-ch-tabs {
      display: flex; gap: 6px; padding: 10px 18px; background: rgba(0,0,0,0.2);
      border-bottom: 1px solid rgba(255,255,255,0.08); overflow-x: auto;
    }
    .kw-ch-tab {
      padding: 7px 14px; border-radius: 999px; border: 1px solid transparent;
      background: transparent; color: #cbd5e1; font-size: 0.8rem; font-weight: 700;
      cursor: pointer; white-space: nowrap;
    }
    .kw-ch-tab.active {
      color: #fff; background: rgba(245,158,11,0.28); border-color: rgba(251,191,36,0.45);
    }
    .kw-ch-body { padding: 16px 20px 22px; overflow-y: auto; flex: 1; }
    .kw-ch-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px; }
    .kw-ch-card {
      padding: 14px; border-radius: 16px; display: flex; flex-direction: column; gap: 9px;
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.11);
    }
    .kw-ch-btn {
      padding: 8px 10px; border-radius: 10px; font-size: 0.75rem; font-weight: 700;
      text-align: left; cursor: pointer; color: #fff;
      background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16);
      transition: background .15s, border-color .15s;
    }
    .kw-ch-btn:hover { background: rgba(251,191,36,0.22); border-color: rgba(251,191,36,0.5); }
    .kw-ch-btn.gold { background: linear-gradient(135deg, #f59e0b, #d97706); border-color: rgba(253,230,138,0.45); text-align: center; }
    .kw-ch-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .kw-ch-dispatch {
      padding: 16px; border-radius: 16px;
      background: linear-gradient(135deg, rgba(251,191,36,0.12), rgba(99,102,241,0.14));
      border: 1px solid rgba(251,191,36,0.28);
      display: flex; flex-direction: column; gap: 10px;
    }
  `;
  document.head.appendChild(s);
}

export function mountSkyChronicles(rootEl) {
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

  const dockBtn = document.createElement("button");
  dockBtn.type = "button";
  dockBtn.className = "kw-chron-dock";
  dockBtn.setAttribute("aria-label", "Open Sky Chronicles");
  dockBtn.addEventListener("click", () => openModal());
  (rootEl || document.body).appendChild(dockBtn);

  function renderBody() {
    if (!backdrop) return;
    const pills = backdrop.querySelector(".kw-ch-pills");
    if (pills) {
      const doneCount = Object.keys(state.completed).length;
      pills.innerHTML = `
        <span class="kw-ch-pill">🪙 ${state.coins}</span>
        <span class="kw-ch-pill">📖 ${doneCount}/${CHAPTERS.length}</span>
        <span class="kw-ch-pill">🏛️ ${state.museum.length}/${RELICS.length}</span>
      `;
    }
    backdrop.querySelectorAll(".kw-ch-tab").forEach((el) => {
      el.classList.toggle("active", el.dataset.tab === state.activeTab);
    });
    const body = backdrop.querySelector(".kw-ch-body");
    if (!body) return;

    if (state.activeTab === "stories") {
      body.innerHTML = `
        <div class="kw-ch-grid">
          ${CHAPTERS.map((ch) => {
            const chosenId = state.completed[ch.id];
            const chosen = ch.choices.find((c) => c.id === chosenId);
            return `
              <div class="kw-ch-card">
                <div style="display:flex;align-items:center;gap:10px">
                  <span style="font-size:1.45rem">${ch.icon}</span>
                  <div>
                    <div style="font-weight:800;font-size:.92rem">${esc(ch.title)}</div>
                    <div style="font-size:.72rem;color:#94a3b8">With ${esc(ch.npc)} · +${ch.rewardMon} 🪙</div>
                  </div>
                </div>
                <p style="margin:0;font-size:.79rem;line-height:1.42;color:#e2e8f0">${esc(ch.prompt)}</p>
                ${chosen
                  ? `<div style="padding:10px;border-radius:10px;background:rgba(52,211,153,0.12);border:1px solid rgba(52,211,153,0.3);font-size:.76rem;color:#d1fae5"><strong>✓ ${esc(chosen.label)}</strong><br>${esc(chosen.outcome)}</div>`
                  : `<div style="display:flex;flex-direction:column;gap:6px">${ch.choices.map((c) => `<button type="button" class="kw-ch-btn" data-ch="${ch.id}" data-choice="${c.id}">→ ${esc(c.label)}</button>`).join("")}</div>`}
              </div>
            `;
          }).join("")}
        </div>
      `;
      body.querySelectorAll("[data-ch]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ch = CHAPTERS.find((x) => x.id === btn.dataset.ch);
          const choice = ch?.choices.find((c) => c.id === btn.dataset.choice);
          if (!ch || !choice || state.completed[ch.id]) return;
          state.completed[ch.id] = choice.id;
          const totalMon = ch.rewardMon + (choice.bonusMon || 0);
          state.coins += totalMon;
          state.xp += ch.rewardXp;
          persist();
          toast(`${ch.icon} "${ch.title}" complete! +${totalMon} 🪙 · +${ch.rewardXp} XP`);
          renderBody();
        });
      });
      return;
    }

    if (state.activeTab === "museum") {
      body.innerHTML = `
        <div class="kw-ch-grid">
          ${RELICS.map((r) => {
            const owned = state.museum.includes(r.id);
            const col = RARITY_COLOR[r.rarity] || "#cbd5e1";
            return `
              <div class="kw-ch-card" style="border-color:${owned ? `${col}66` : "rgba(255,255,255,0.1)"}">
                <div style="display:flex;align-items:center;gap:10px">
                  <span style="font-size:1.5rem">${owned ? r.icon : "❔"}</span>
                  <div>
                    <div style="font-weight:800;font-size:.9rem">${esc(owned ? r.name : "Unclaimed Relic")}</div>
                    <div style="font-size:.7rem;font-weight:700;color:${col}">${esc(r.rarity)} · ${esc(r.loc)}</div>
                  </div>
                </div>
                <p style="margin:0;font-size:.77rem;color:#cbd5e1;line-height:1.4">${esc(owned ? r.lore : "Acquire this artifact to unveil its history in the museum.")}</p>
                ${owned
                  ? `<div style="font-size:.74rem;color:#6ee7b7;font-weight:700">✓ Exhibited in Museum</div>`
                  : `<button type="button" class="kw-ch-btn gold" data-buy="${r.id}">Acquire Relic (${r.cost} 🪙)</button>`}
              </div>
            `;
          }).join("")}
        </div>
      `;
      body.querySelectorAll("[data-buy]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const r = RELICS.find((x) => x.id === btn.dataset.buy);
          if (!r || state.museum.includes(r.id)) return;
          if (state.coins < r.cost) {
            toast(`Need ${r.cost} 🪙 to acquire ${r.name}.`);
            return;
          }
          state.coins -= r.cost;
          state.museum.push(r.id);
          state.xp += 35;
          persist();
          toast(`🏛️ Added ${r.icon} ${r.name} to the Relic Museum!`);
          renderBody();
        });
      });
      return;
    }

    // Daily Dispatch tab
    const today = todayIso();
    const claimed = state.lastDaily === today;
    const dayIdx = Math.abs(today.split("").reduce((a, c) => a + c.charCodeAt(0), 0)) % DISPATCH_HEADLINES.length;
    body.innerHTML = `
      <div class="kw-ch-dispatch">
        <div style="font-size:.72rem;letter-spacing:.08em;text-transform:uppercase;color:#fde68a;font-weight:800">Hollow Pine Morning Dispatch · ${esc(today)}</div>
        <h3 style="margin:0;font-size:1.15rem">${esc(DISPATCH_HEADLINES[dayIdx])}</h3>
        <p style="margin:0;font-size:.82rem;color:#e2e8f0;line-height:1.45">
          Check the <strong>Sky Observatory Spire</strong> in 3D mode for fresh Starlight Relics, launch a meteor burst with the <strong>☄️ Meteors</strong> button, or visit any roaming Guild NPC for a daily bond boost.
        </p>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:4px">
          <button type="button" class="kw-ch-btn gold" id="kw-ch-daily" ${claimed ? "disabled" : ""} style="padding:10px 18px">
            ${claimed ? "✓ Today's Bonus Claimed" : "🎁 Claim Daily Dispatch Bonus (+50 🪙)"}
          </button>
          <span style="font-size:.76rem;color:#94a3b8">Total Chronicle XP: ${state.xp}</span>
        </div>
      </div>
    `;
    body.querySelector("#kw-ch-daily")?.addEventListener("click", () => {
      if (state.lastDaily === today) return;
      state.lastDaily = today;
      state.coins += 50;
      state.xp += 30;
      persist();
      toast("🎁 Daily Dispatch bonus claimed! +50 🪙 · +30 XP");
      renderBody();
    });
  }

  function openModal() {
    if (backdrop) return;
    backdrop = document.createElement("div");
    backdrop.className = "kw-ch-backdrop";
    backdrop.innerHTML = `
      <div class="kw-ch-modal" role="dialog" aria-modal="true" aria-label="Sky Chronicles">
        <div class="kw-ch-head">
          <div>
            <h2>📜 Sky Chronicles</h2>
            <p>Branching Lore Chapters · 10-Piece Relic Museum · Daily Town Dispatch</p>
          </div>
          <div class="kw-ch-pills"></div>
          <button type="button" class="kw-ch-close" aria-label="Close Sky Chronicles">✕</button>
        </div>
        <div class="kw-ch-tabs">
          <button type="button" class="kw-ch-tab" data-tab="stories">📖 Lore Chapters (6)</button>
          <button type="button" class="kw-ch-tab" data-tab="museum">🏛️ Relic Museum (10)</button>
          <button type="button" class="kw-ch-tab" data-tab="dispatch">📰 Daily Dispatch</button>
        </div>
        <div class="kw-ch-body"></div>
      </div>
    `;
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeModal(); });
    backdrop.querySelector(".kw-ch-close")?.addEventListener("click", closeModal);
    backdrop.querySelectorAll(".kw-ch-tab").forEach((el) => {
      el.addEventListener("click", () => { state.activeTab = el.dataset.tab; persist(); renderBody(); });
    });
    document.body.appendChild(backdrop);
    renderBody();
  }

  function closeModal() {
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
