// Kitsune Quest — Standalone Spirit-Realm JRPG Engine
import { CLASSES, ITEMS, COMPANIONS, ENEMIES, REALMS, QUESTS, MATERIALS, RECIPES, SHRINE_EVENTS, TITLES, VICTORY_QUIPS } from "/rpg/data.js";
import { sfx, setAudioEnabled, isAudioEnabled } from "/rpg/audio.js";

const SAVE_KEY = "kitsuneRPG.save";
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

let state = null;
let combat = null;
let activeTab = "explore";
let shopSubTab = "market";
let autoBattle = false;
let autoTimer = null;

const DIFF_CONFIG = {
  story: { label: "Story", hp: 0.78, atk: 0.78, reward: 1.1 },
  standard: { label: "Standard", hp: 1.0, atk: 1.0, reward: 1.0 },
  master: { label: "Shrine Master", hp: 1.38, atk: 1.28, reward: 1.45 },
};

function ensureSaveDefaults(s) {
  if (!s) return null;
  if (!s.mats) s.mats = {};
  if (!s.reforge) s.reforge = { weapon: 0, armor: 0, charm: 0 };
  if (typeof s.burst !== "number") s.burst = 0;
  if (!s.companionRanks) s.companionRanks = { kitsu: 1, sora: 1, baku: 1 };
  if (!s.titleId) s.titleId = "t_wanderer";
  if (typeof s.reforges !== "number") s.reforges = 0;
  if (!s.metrics) s.metrics = { dmgDealt: 0, crits: 0, events: 0, steps: 0 };
  if (typeof s.streak !== "number") s.streak = 0;
  if (!s.difficulty) s.difficulty = "standard";
  if (typeof s.ngPlus !== "number") s.ngPlus = 0;
  if (!s.pagoda) s.pagoda = { floor: 1, best: 0 };
  if (!s.unlockedCompanions) s.unlockedCompanions = ["kitsu"];
  for (const cid of ["juniper", "esmi", "madison"]) {
    if (!s.unlockedCompanions.includes(cid)) s.unlockedCompanions.push(cid);
  }
  if (s.unlockedRealms?.includes("grove") && !s.unlockedCompanions.includes("death_hr")) s.unlockedCompanions.push("death_hr");
  if (s.defeatedBosses?.mizuchi && !s.unlockedRealms.includes("pier")) s.unlockedRealms.push("pier");
  if (!s.companionRanks) s.companionRanks = {};
  for (const cid of s.unlockedCompanions) if (!s.companionRanks[cid]) s.companionRanks[cid] = 1;
  return s;
}

// ---------- Persistence ----------
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? ensureSaveDefaults(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function persist() {
  if (!state) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {}
}

function xpForLevel(lv) {
  return Math.round(55 * Math.pow(lv, 1.38));
}

function createNewState(classId, heroName) {
  const cls = CLASSES[classId] || CLASSES.blade;
  const s = {
    version: 1,
    name: (heroName || "Ren").trim().slice(0, 18) || "Ren",
    classId: cls.id,
    level: 1,
    xp: 0,
    statPoints: 0,
    stats: { ...cls.stats },
    hp: 999,
    sp: 999,
    gold: 65,
    equip: { weapon: cls.starterWeapon, armor: "travel_haori", charm: null },
    bag: { herb_potion: 3, spirit_tea: 2, fire_talisman: 1, smoke_bomb: 1 },
    gearOwned: [],
    realmId: "shrine",
    pos: { x: 4, y: 5 },
    unlockedRealms: ["shrine", "grove"],
    visitedTiles: {},
    openedChests: {},
    defeatedBosses: {},
    talkedNpcs: {},
    companionId: "kitsu",
    unlockedCompanions: ["kitsu", "juniper", "esmi", "madison"],
    questProg: {},
    questClaimed: {},
    bestiary: {},
    wins: 0,
    mats: { bamboo_shard: 1, lantern_ember: 1 },
    reforge: { weapon: 0, armor: 0, charm: 0 },
    reforges: 0,
    burst: cls.id === "tim" ? 50 : 35,
    companionRanks: { kitsu: 1, juniper: 1, esmi: 1, madison: 1, death_hr: 1, sora: 1, baku: 1 },
    titleId: "t_wanderer",
    metrics: { dmgDealt: 0, crits: 0, events: 0, steps: 0 },
    logs: [],
  };
  const d = getDerived(s);
  s.hp = d.maxHp;
  s.sp = d.maxSp;
  revealAround(s, s.realmId, s.pos.x, s.pos.y);
  addLogTo(s, `You awaken at Foxfire Shrine as a ${cls.name}. Step north through the Torii Gate to begin.`, "quest");
  return s;
}

function getDerived(s = state) {
  const bonus = { hp: 0, sp: 0, atk: 0, def: 0, mag: 0, spd: 0, crit: 0 };
  for (const slot of ["weapon", "armor", "charm"]) {
    const id = s.equip[slot];
    const it = id ? ITEMS[id] : null;
    if (!it) continue;
    const lv = (s.reforge && s.reforge[slot]) || 0;
    const mult = 1 + lv * 0.14;
    bonus.hp += Math.round((it.hp || 0) * mult);
    bonus.sp += Math.round((it.sp || 0) * mult);
    bonus.atk += Math.round((it.atk || 0) * mult);
    bonus.def += Math.round((it.def || 0) * mult);
    bonus.mag += Math.round((it.mag || 0) * mult);
    bonus.spd += Math.round((it.spd || 0) * mult);
    bonus.crit += it.crit || 0;
  }
  const title = TITLES.find((t) => t.id === s.titleId);
  if (title) {
    bonus.hp += title.hp || 0;
    bonus.atk += title.atk || 0;
    bonus.def += title.def || 0;
    bonus.mag += title.mag || 0;
    bonus.spd += title.spd || 0;
    bonus.crit += title.crit || 0;
  }
  if (s.classId === "rogue" && s.level >= 2) bonus.crit += 8;
  if (s.classId === "lux" && s.level >= 4) bonus.crit += 8;
  if (s.classId === "velvette" && s.level >= 2) bonus.crit += 8;
  if (s.classId === "cosmi" && s.level >= 2) bonus.crit += 8;
  if (s.classId === "dolly" && s.level >= 2) bonus.crit += 8;
  if (s.companionId === "juniper") bonus.crit += 3 + ((s.companionRanks?.juniper || 1) - 1) * 2;
  const maxHp = 60 + s.stats.vit * 16 + (s.level - 1) * 14 + bonus.hp;
  const maxSp = 30 + s.stats.mag * 8 + (s.level - 1) * 5 + bonus.sp;
  const atk = 8 + s.stats.str * 3 + Math.floor(s.level * 1.6) + bonus.atk;
  const def = 3 + Math.floor(s.stats.vit * 1.4) + Math.floor(s.level * 0.9) + bonus.def;
  const mag = 8 + s.stats.mag * 3.4 + Math.floor(s.level * 1.5) + bonus.mag;
  const spd = 5 + s.stats.agi * 2 + bonus.spd;
  const crit = clamp(6 + Math.floor(s.stats.agi * 1.1) + bonus.crit, 5, 75);
  return { maxHp, maxSp, atk, def, mag, spd, crit };
}

function getRealm(id = state.realmId) {
  return REALMS.find((r) => r.id === id) || REALMS[0];
}

function addLogTo(s, text, kind = "normal") {
  s.logs.unshift({ text, kind, t: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) });
  if (s.logs.length > 60) s.logs.length = 60;
}

function log(text, kind = "normal") {
  addLogTo(state, text, kind);
  renderLog();
}

function toast(msg) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  $("#toast-stack").appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity 0.25s"; setTimeout(() => el.remove(), 260); }, 2800);
}

function revealAround(s, realmId, x, y) {
  if (!s.visitedTiles[realmId]) s.visitedTiles[realmId] = {};
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < 9 && ny >= 0 && ny < 7) s.visitedTiles[realmId][`${nx},${ny}`] = 1;
      }
    }
  }
}

function bumpQuest(eventKey, amount = 1) {
  for (const q of QUESTS) {
    if (q.event === eventKey && !state.questClaimed[q.id]) {
      const prev = state.questProg[q.id] || 0;
      const next = Math.min(q.goal, prev + amount);
      state.questProg[q.id] = next;
      if (prev < q.goal && next >= q.goal) {
        toast(`Quest Complete: ${q.title}`);
        log(`Quest ready to claim: ${q.title}!`, "quest");
      }
    }
  }
}

function gainXpAndGold(xp, gold) {
  state.xp += xp;
  state.gold += gold;
  let leveled = 0;
  while (state.xp >= xpForLevel(state.level)) {
    state.xp -= xpForLevel(state.level);
    state.level += 1;
    state.statPoints += 3;
    leveled += 1;
    const d = getDerived();
    state.hp = d.maxHp;
    state.sp = d.maxSp;
  }
  if (leveled > 0) {
    sfx.levelUp();
    toast(`Level Up! Now Lv ${state.level} (+${leveled * 3} Stat Points)`);
    log(`Reached Level ${state.level}! HP & SP restored. +${leveled * 3} stat points available.`, "quest");
  }
}

function addItemToInventory(itemId, qty = 1) {
  const it = ITEMS[itemId];
  if (!it) return;
  if (it.slot === "consumable") {
    state.bag[itemId] = (state.bag[itemId] || 0) + qty;
  } else {
    for (let i = 0; i < qty; i++) state.gearOwned.push(itemId);
  }
}

// ---------- Title Screen ----------
let originFilter = "all";
function renderTitle() {
  const saved = loadSave();
  if (saved && saved.classId) {
    const cls = CLASSES[saved.classId] || CLASSES.blade;
    const realm = REALMS.find((r) => r.id === saved.realmId) || REALMS[0];
    $("#continue-wrap").hidden = false;
    $("#continue-meta").textContent = `${saved.name} · Lv ${saved.level} ${cls.name} · ${realm.name} · ${saved.gold} KBN`;
  } else {
    $("#continue-wrap").hidden = true;
  }

  const origins = ["all", "Shrine", "Incarnate", "Calypso", "Blackwood"];
  const list = Object.values(CLASSES).filter((c) => originFilter === "all" || (c.origin || "Shrine") === originFilter);

  const filterHtml = `
    <div class="origin-filter" role="tablist" aria-label="Filter characters by original">
      ${origins.map((o) => `<button type="button" class="origin-pill ${originFilter === o ? "active" : ""}" data-origin="${o}">${o === "all" ? `All (${Object.keys(CLASSES).length})` : o}</button>`).join("")}
    </div>
  `;

  $("#class-grid").innerHTML = filterHtml + list.map((c) => `
    <button class="class-card" type="button" data-class="${c.id}" style="--c:${c.color}">
      <div class="class-top">
        <div class="class-ico" aria-hidden="true">${c.icon}</div>
        <div>
          <h3>${esc(c.name)}</h3>
          <span class="class-role">${esc(c.role)}</span>
        </div>
        <span class="origin-tag">${esc(c.origin || "Shrine")}</span>
      </div>
      <p>${esc(c.desc)}</p>
      <div class="class-stats">
        <div class="class-stat"><span>STR</span><b>${c.stats.str}</b></div>
        <div class="class-stat"><span>MAG</span><b>${c.stats.mag}</b></div>
        <div class="class-stat"><span>VIT</span><b>${c.stats.vit}</b></div>
        <div class="class-stat"><span>AGI</span><b>${c.stats.agi}</b></div>
      </div>
      <div class="class-skill">Signature: <b>${esc(c.skills[0].name)}</b> · Burst: <b>${esc(c.burst.name)}</b></div>
    </button>
  `).join("");

  $$("[data-origin]").forEach((btn) => {
    btn.onclick = () => { originFilter = btn.dataset.origin; renderTitle(); };
  });

  $$("#class-grid .class-card").forEach((btn) => {
    btn.onclick = () => {
      const cls = CLASSES[btn.dataset.class];
      const typed = $("#hero-name").value.trim();
      const heroName = (cls?.origin && (!typed || typed === "Ren")) ? cls.name : typed || cls?.name || "Ren";
      state = createNewState(btn.dataset.class, heroName);
      persist();
      sfx.gate();
      startGame();
    };
  });
}

function startGame() {
  $("#title-screen").hidden = true;
  $("#game-shell").hidden = false;
  $("#header-hud").hidden = false;
  switchTab("explore");
  renderAll();
}

// ---------- Rendering Core ----------
function renderAll() {
  if (!state) return;
  const d = getDerived();
  state.hp = clamp(state.hp, 0, d.maxHp);
  state.sp = clamp(state.sp, 0, d.maxSp);

  // Header HUD
  $("#hud-level").textContent = state.level;
  $("#hud-hp-text").textContent = `${Math.round(state.hp)}/${d.maxHp}`;
  $("#hud-hp-bar").style.width = `${clamp((state.hp / d.maxHp) * 100, 0, 100)}%`;
  $("#hud-sp-text").textContent = `${Math.round(state.sp)}/${d.maxSp}`;
  $("#hud-sp-bar").style.width = `${clamp((state.sp / d.maxSp) * 100, 0, 100)}%`;
  $("#hud-gold").textContent = state.gold.toLocaleString();

  // Badges
  const bp = $("#badge-points");
  bp.hidden = state.statPoints <= 0;
  bp.textContent = state.statPoints;
  const readyQ = QUESTS.filter((q) => !state.questClaimed[q.id] && (state.questProg[q.id] || 0) >= q.goal).length;
  const bq = $("#badge-quests");
  bq.hidden = readyQ <= 0;
  bq.textContent = readyQ;

  // Sidebar stats
  const needXp = xpForLevel(state.level);
  $("#side-xp-bar").style.width = `${clamp((state.xp / needXp) * 100, 0, 100)}%`;
  $("#side-xp-text").textContent = `${state.xp}/${needXp}`;
  $("#side-stats").innerHTML = `
    <div><span>ATK</span><b>${d.atk}</b></div>
    <div><span>MAG</span><b>${Math.round(d.mag)}</b></div>
    <div><span>DEF</span><b>${d.def}</b></div>
    <div><span>SPD</span><b>${d.spd}</b></div>
  `;

  // Realm Aurora
  const realm = getRealm();
  document.documentElement.style.setProperty("--realm-glow", realm.glow);

  renderLog();
  if (combat) renderCombat();
  else if (activeTab === "explore") renderExplore();
  else if (activeTab === "hero") renderHero();
  else if (activeTab === "bag") renderBag();
  else if (activeTab === "quests") renderQuests();
  else if (activeTab === "shop") renderShop();
  else if (activeTab === "bestiary") renderBestiary();
  else if (activeTab === "trials") renderTrials();
}

function renderLog() {
  $("#log-body").innerHTML = (state.logs || []).map((l) => `
    <div class="log-entry ${esc(l.kind)}">
      <span class="mono" style="font-size:10px;opacity:.55;margin-right:6px;">${esc(l.t)}</span>${esc(l.text)}
    </div>
  `).join("");
}

function switchTab(tab) {
  if (combat && tab !== "combat") {
    toast("Finish or flee the battle first!");
    return;
  }
  activeTab = tab;
  $$(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  $$(".view").forEach((v) => v.classList.remove("active"));
  const target = $(`#view-${tab}`);
  if (target) target.classList.add("active");
  renderAll();
}

// ---------- Explore View ----------
function renderExplore() {
  const realm = getRealm();
  $("#realm-tier").textContent = realm.tier;
  $("#realm-name").textContent = realm.name;
  $("#realm-desc").textContent = realm.desc;

  // Fast travel select
  const sel = $("#realm-select");
  sel.innerHTML = REALMS.filter((r) => state.unlockedRealms.includes(r.id)).map((r) =>
    `<option value="${r.id}" ${r.id === realm.id ? "selected" : ""}>${esc(r.name)}</option>`
  ).join("");

  // Realm Progress Atlas
  $("#realm-atlas").innerHTML = REALMS.map((r, idx) => {
    const unlocked = state.unlockedRealms.includes(r.id);
    const cleared = r.boss ? !!state.defeatedBosses[r.boss] : false;
    const chestOpen = Object.keys(state.openedChests).some((k) => k.startsWith(r.id + ":"));
    const visCount = Object.keys(state.visitedTiles[r.id] || {}).length;
    const pct = Math.min(100, Math.round((visCount / 63) * 100));
    return `
      <button class="atlas-node ${r.id === realm.id ? "active" : ""} ${cleared ? "cleared" : ""}" type="button" data-atlas="${r.id}" ${!unlocked ? "disabled" : ""}>
        <strong>${idx === 0 ? "⛩️" : cleared ? "✓" : unlocked ? "◈" : "🔒"} ${esc(r.name.split(" ")[0])}</strong>
        <span>${idx === 0 ? `${pct}% · ${chestOpen ? "Chest ✓" : "Sanctuary"}` : cleared ? `Cleared · ${pct}%` : unlocked ? `${pct}% · ${chestOpen ? "Chest ✓" : "Active"}` : "Locked"}</span>
      </button>
    `;
  }).join("");
  $$("[data-atlas]").forEach((b) => { b.onclick = () => travelTo(b.dataset.atlas); });

  // Map grid
  const visited = state.visitedTiles[realm.id] || {};
  const mapEl = $("#map-grid");
  mapEl.style.setProperty("--tile-floor", realm.tileFloor);
  mapEl.style.setProperty("--tile-wall", realm.tileWall);

  let html = "";
  for (let y = 0; y < realm.map.length; y++) {
    for (let x = 0; x < realm.map[y].length; x++) {
      const ch = realm.map[y][x];
      const isPlayer = state.pos.x === x && state.pos.y === y;
      const isVisited = !!visited[`${x},${y}`];
      const dist = Math.abs(state.pos.x - x) + Math.abs(state.pos.y - y);
      const isAdj = dist === 1 && ch !== "#" && ch !== "~";

      let cls = "tile floor";
      let glyph = "";
      if (ch === "#") { cls = "tile wall"; glyph = "▪"; }
      else if (ch === "~") { cls = "tile water"; glyph = "≈"; }
      else if (ch === "S") { cls = "tile shrine"; glyph = "⛩️"; }
      else if (ch === "C") {
        const opened = !!state.openedChests[`${realm.id}:${x},${y}`];
        cls = `tile chest ${opened ? "opened" : ""}`;
        glyph = opened ? "·" : "🧰";
      } else if (ch === "E") { cls = "tile foe"; glyph = "✦"; }
      else if (ch === "B") {
        const def = !!state.defeatedBosses[realm.boss];
        cls = `tile boss ${def ? "defeated" : ""}`;
        glyph = def ? "✓" : "👹";
      } else if (ch === "G") { cls = "tile gate"; glyph = "門"; }
      else if (ch === "N") { cls = "tile npc"; glyph = "☺"; }

      if (!isVisited && !isPlayer) cls = "tile fog";
      if (isAdj) cls += " adjacent";
      if (isPlayer) cls += " player";

      const content = isPlayer ? `<span class="tile-token">${esc(CLASSES[state.classId]?.icon || "狐")}</span>` : (isVisited ? glyph : "");
      html += `<button class="${cls}" type="button" data-x="${x}" data-y="${y}" aria-label="${isPlayer ? "Your position" : `Tile ${x},${y}`}">${content}</button>`;
    }
  }
  mapEl.innerHTML = html;

  $$("#map-grid .tile").forEach((btn) => {
    btn.onclick = () => {
      const tx = Number(btn.dataset.x), ty = Number(btn.dataset.y);
      const dx = tx - state.pos.x, dy = ty - state.pos.y;
      if (Math.abs(dx) + Math.abs(dy) === 1) movePlayer(dx, dy);
    };
  });

  // Companion card
  const comp = COMPANIONS.find((c) => c.id === state.companionId) || COMPANIONS[0];
  $("#companion-card").innerHTML = `
    <h3>Companion Spirit</h3>
    <div class="companion-row">
      <div class="companion-ico">${comp.icon}</div>
      <div>
        <strong>${esc(comp.name)}</strong>
        <div class="muted" style="font-size:11px;">${esc(comp.role)}</div>
      </div>
    </div>
    <p>${esc(comp.bonus)}</p>
  `;

  // Hunt button
  const huntBtn = $("#btn-hunt");
  huntBtn.disabled = !realm.enemies.length;
  huntBtn.textContent = realm.enemies.length ? `Seek Battle (${realm.name.split(" ")[0]})` : "Safe Sanctuary";

  // Context interact button
  const curTile = realm.map[state.pos.y]?.[state.pos.x];
  const actBtn = $("#btn-tile-act");
  if (["S", "C", "G", "N", "B"].includes(curTile)) {
    actBtn.hidden = false;
    actBtn.textContent = curTile === "S" ? "Pray at Altar" : curTile === "C" ? "Open Chest" : curTile === "G" ? "Enter Torii Gate" : curTile === "N" ? `Speak to ${realm.npc.name}` : "Challenge Boss";
    actBtn.onclick = () => handleTile(curTile, state.pos.x, state.pos.y, true);
  } else {
    actBtn.hidden = true;
  }
}

function movePlayer(dx, dy) {
  if (combat || activeTab !== "explore") return;
  const realm = getRealm();
  const nx = state.pos.x + dx;
  const ny = state.pos.y + dy;
  if (ny < 0 || ny >= realm.map.length || nx < 0 || nx >= realm.map[0].length) return;
  const tile = realm.map[ny][nx];
  if (tile === "#" || tile === "~") return;
  state.pos = { x: nx, y: ny };
  revealAround(state, realm.id, nx, ny);
  sfx.step();
  handleTile(tile, nx, ny, false);
  persist();
  renderAll();
}

function handleTile(tile, x, y, manual) {
  const realm = getRealm();
  if (tile === "S") {
    restAtShrine();
  } else if (tile === "C") {
    const key = `${realm.id}:${x},${y}`;
    if (!state.openedChests[key]) {
      state.openedChests[key] = 1;
      const loot = realm.chestLoot;
      state.gold += loot.gold;
      addItemToInventory(loot.item, 1);
      bumpQuest("chest_open", 1);
      sfx.chest();
      const itName = ITEMS[loot.item]?.name || loot.item;
      log(`Opened treasure chest! Found ${loot.gold} KBN and ${itName}.`, "loot");
      openModal("Treasure Chest", `<p>Inside the cedar box you discover <strong>${loot.gold} Koban</strong> and <strong>${esc(itName)}</strong>!</p><div class="modal-actions"><button class="btn-primary" id="m-ok">Claim</button></div>`);
      $("#m-ok").onclick = closeModal;
    } else if (manual) {
      toast("This chest is already empty.");
    }
  } else if (tile === "N" && realm.npc) {
    const first = !state.talkedNpcs[realm.id];
    let giftText = "";
    if (first) {
      state.talkedNpcs[realm.id] = 1;
      state.gold += realm.npc.rewardGold;
      giftText = `<p style="color:var(--gold)"><strong>+${realm.npc.rewardGold} KBN</strong> traveler's blessing received.</p>`;
      sfx.chest();
      log(`${realm.npc.name} gifted you ${realm.npc.rewardGold} KBN.`, "loot");
    }
    openModal(realm.npc.name, `<p>“${esc(realm.npc.line)}”</p>${giftText}<div class="modal-actions"><button class="btn-primary" id="m-ok">Farewell</button></div>`);
    $("#m-ok").onclick = closeModal;
  } else if (tile === "G") {
    const next = realm.nextGate ? REALMS.find((r) => r.id === realm.nextGate) : null;
    const prev = realm.prevGate ? REALMS.find((r) => r.id === realm.prevGate) : null;
    if (next && !state.unlockedRealms.includes(next.id)) {
      state.unlockedRealms.push(next.id);
      const unlockComp = COMPANIONS.find((c) => c.unlockRealm === next.id);
      if (unlockComp && !state.unlockedCompanions.includes(unlockComp.id)) {
        state.unlockedCompanions.push(unlockComp.id);
        toast(`New Spirit Companion: ${unlockComp.name}!`);
        log(`${unlockComp.name} (${unlockComp.role}) joined your party!`, "quest");
      }
    }
    const opts = [];
    if (next) opts.push(`<button class="btn-primary" data-travel="${next.id}">Travel to ${esc(next.name)}</button>`);
    if (prev) opts.push(`<button class="btn-ghost" data-travel="${prev.id}">Return to ${esc(prev.name)}</button>`);
    openModal("Torii Gate", `<p>Paper charms shimmer in the breeze. Where will you step?</p><div class="modal-actions">${opts.join("")}</div>`);
    $$("[data-travel]").forEach((b) => {
      b.onclick = () => {
        travelTo(b.dataset.travel);
        closeModal();
      };
    });
  } else if (tile === "E" && realm.enemies.length) {
    if (Math.random() < (manual ? 1 : 0.72)) {
      const eid = realm.enemies[rand(0, realm.enemies.length - 1)];
      startCombat(eid);
    }
  } else if (tile === "B" && realm.boss) {
    if (state.defeatedBosses[realm.boss] && !manual) {
      toast("The realm guardian rests here. Press Interact to rematch.");
      return;
    }
    startCombat(realm.boss);
  } else if (tile === "." && realm.id !== "shrine" && !manual) {
    state.metrics.steps += 1;
    if (Math.random() < 0.11) {
      triggerShrineEvent();
    }
  }
}

function triggerShrineEvent() {
  const ev = SHRINE_EVENTS[rand(0, SHRINE_EVENTS.length - 1)];
  openModal(ev.title, `
    <p>${esc(ev.text)}</p>
    <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px;">
      ${ev.choices.map((c, idx) => `<button class="modal-choice-btn" type="button" data-ev="${idx}">${esc(c.label)}</button>`).join("")}
    </div>
  `);
  $$("[data-ev]").forEach((b) => {
    b.onclick = () => {
      const ch = ev.choices[Number(b.dataset.ev)];
      applyEventEffect(ev.title, ch.effect);
      state.metrics.events += 1;
      bumpQuest("event_done", 1);
      closeModal();
      persist();
      renderAll();
    };
  });
}

function applyEventEffect(title, effect) {
  const d = getDerived();
  if (effect === "full_heal") {
    state.hp = d.maxHp;
    state.sp = d.maxSp;
    sfx.heal();
    log(`${title}: Restored full HP & SP.`, "heal");
    toast("HP & SP fully restored!");
  } else if (effect.startsWith("mat:")) {
    const [, matId, qty] = effect.split(":");
    state.mats[matId] = (state.mats[matId] || 0) + Number(qty);
    sfx.chest();
    log(`${title}: Gained ${qty}× ${MATERIALS[matId]?.name || matId}.`, "loot");
    toast(`+${qty} ${MATERIALS[matId]?.name || matId}`);
  } else if (effect === "tanuki_gamble") {
    if (state.gold < 40) { toast("Not enough Koban (need 40 KBN)."); return; }
    state.gold -= 40;
    addItemToInventory("greater_elixir", 1);
    const matKeys = Object.keys(MATERIALS);
    const picked = matKeys[rand(0, Math.min(2, matKeys.length - 1))];
    state.mats[picked] = (state.mats[picked] || 0) + 2;
    sfx.chest();
    log(`${title}: Traded 40 KBN for Golden Peach Elixir & 2× ${MATERIALS[picked].name}!`, "loot");
    toast(`Received Elixir + 2× ${MATERIALS[picked].name}!`);
  } else if (effect.startsWith("xp:")) {
    const amt = Number(effect.split(":")[1]);
    gainXpAndGold(amt, 0);
    log(`${title}: Gained +${amt} XP.`, "quest");
  } else if (effect.startsWith("gold:")) {
    const amt = Number(effect.split(":")[1]);
    state.gold += amt;
    sfx.chest();
    log(`${title}: Found ${amt} KBN!`, "loot");
    toast(`+${amt} KBN`);
  } else if (effect === "lantern_mend") {
    gainXpAndGold(35, 0);
    state.mats.lantern_ember = (state.mats.lantern_ember || 0) + 2;
    sfx.heal();
    log(`${title}: Mended lantern (+35 XP, +2 Lantern Ember).`, "quest");
  } else if (effect === "bell_ring") {
    const loss = Math.round(d.maxHp * 0.18);
    state.hp = Math.max(1, state.hp - loss);
    gainXpAndGold(65, 0);
    sfx.gate();
    log(`${title}: The echo rattled you (-${loss} HP) but granted +65 XP!`, "combat");
  } else if (effect.startsWith("burst:")) {
    const amt = Number(effect.split(":")[1]);
    state.burst = clamp((state.burst || 0) + amt, 0, 100);
    sfx.magic();
    log(`${title}: Burst gauge charged +${amt}%.`, "quest");
    toast(`Burst +${amt}%`);
  } else if (effect === "calypso_note") {
    state.mats.canal_pearl = (state.mats.canal_pearl || 0) + 2;
    state.burst = clamp((state.burst || 0) + 25, 0, 100);
    sfx.magic();
    log(`${title}: Sealed the 8:17 note (+2 Canal Pearls, +25% Burst).`, "loot");
    toast("+2 Canal Pearls & +25% Burst!");
  } else if (effect === "blackwood_bill") {
    const loss = Math.round(d.maxHp * 0.1);
    state.hp = Math.max(1, state.hp - loss);
    state.gold += 75;
    sfx.chest();
    log(`${title}: Billed the campus (+75 KBN, -${loss} HP).`, "loot");
    toast("+75 KBN!");
  } else if (effect === "blackwood_shred") {
    gainXpAndGold(40, 0);
    state.mats.oni_iron = (state.mats.oni_iron || 0) + 1;
    sfx.guard();
    log(`${title}: Shredded the memo (+40 XP, +1 Oni Iron).`, "quest");
  } else if (effect === "seam_absorb") {
    state.burst = clamp((state.burst || 0) + 35, 0, 100);
    state.sp = Math.min(d.maxSp, state.sp + 20);
    sfx.magic();
    log(`${title}: Absorbed red-gold static (+35% Burst, +20 SP).`, "quest");
    toast("+35% Burst & +20 SP!");
  } else if (effect === "seam_copy") {
    gainXpAndGold(55, 0);
    state.mats.lantern_ember = (state.mats.lantern_ember || 0) + 1;
    sfx.chest();
    log(`${title}: Copied margin notes (+55 XP, +1 Lantern Ember).`, "quest");
  }
}

function travelTo(realmId) {
  if (!state.unlockedRealms.includes(realmId)) return;
  const r = getRealm(realmId);
  state.realmId = r.id;
  state.pos = { x: r.start[0], y: r.start[1] };
  revealAround(state, r.id, state.pos.x, state.pos.y);
  sfx.gate();
  log(`Arrived at ${r.name}.`, "quest");
  persist();
  renderAll();
}

function restAtShrine() {
  const d = getDerived();
  state.hp = d.maxHp;
  state.sp = d.maxSp;
  let burstNote = "";
  if ((state.burst || 0) < 25) {
    state.burst = 25;
    burstNote = " Burst steadied to 25%.";
  }
  sfx.heal();
  toast("HP & SP fully restored!" + burstNote);
  log("Rested at the Shrine Altar. Wounds closed and spirit steadied." + burstNote, "heal");
  persist();
  renderAll();
}

// ---------- Combat Engine ----------
function startCombat(enemyId, opts = {}) {
  const tpl = ENEMIES[enemyId];
  if (!tpl) return;
  const diff = DIFF_CONFIG[state.difficulty] || DIFF_CONFIG.standard;
  const ngMult = 1 + (state.ngPlus || 0) * 0.45;
  const towerFloor = opts.pagodaFloor || 0;
  const towerMult = towerFloor ? 1 + (towerFloor - 1) * 0.22 : 1;
  const hpMult = diff.hp * ngMult * towerMult;
  const atkMult = diff.atk * (1 + (state.ngPlus || 0) * 0.35) * (towerFloor ? 1 + (towerFloor - 1) * 0.16 : 1);
  const rewMult = diff.reward * (1 + (state.ngPlus || 0) * 0.4) * (towerFloor ? 1 + (towerFloor - 1) * 0.25 : 1);

  const scaledHp = Math.round(tpl.hp * hpMult);
  combat = {
    enemyId: tpl.id,
    pagodaFloor: towerFloor,
    enemy: {
      ...tpl,
      boss: tpl.boss || (towerFloor > 0 && towerFloor % 5 === 0),
      hp: scaledHp,
      maxHp: scaledHp,
      atk: Math.round(tpl.atk * atkMult),
      xp: Math.round(tpl.xp * rewMult),
      gold: Math.round(tpl.gold * rewMult),
      statuses: {},
      charge: false,
      phase2: false,
    },
    heroStatuses: {},
    turn: 1,
    drawer: null,
    over: false,
    victory: false,
    loot: null,
  };
  if (!state.bestiary[tpl.id]) state.bestiary[tpl.id] = { seen: 0, defeated: 0 };
  state.bestiary[tpl.id].seen += 1;

  $$(".view").forEach((v) => v.classList.remove("active"));
  $("#view-combat").classList.add("active");
  log(towerFloor ? `Pagoda Floor ${towerFloor}: ${tpl.name} appears!` : `Encountered ${tpl.name}!`, "combat");
  renderCombat();
  if (autoBattle) scheduleAutoTurn();
}

function stopAutoBattle() {
  if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
}

function scheduleAutoTurn() {
  stopAutoBattle();
  if (!autoBattle || !combat || combat.over) return;
  autoTimer = setTimeout(() => {
    if (!autoBattle || !combat || combat.over) return;
    const d = getDerived();
    if (state.hp < d.maxHp * 0.28) {
      autoBattle = false;
      syncAutoBtn();
      toast("Auto-Battle paused (low HP).");
      return;
    }
    if ((state.burst || 0) >= 100) {
      useBurst();
      return;
    }
    const cls = CLASSES[state.classId] || CLASSES.blade;
    const weakSkill = cls.skills.find((sk) => (!sk.level || state.level >= sk.level) && sk.elem === combat.enemy.weak && state.sp >= sk.sp);
    if (weakSkill) {
      useSkill(weakSkill.id);
    } else {
      state.sp = Math.min(d.maxSp, state.sp + 8);
      dealToEnemy(d.atk, "physical", 0, "Auto Strike");
      finishPlayerAction();
    }
  }, 520);
}

function syncAutoBtn() {
  const b = $("#btn-auto-battle");
  if (!b) return;
  b.setAttribute("aria-pressed", String(autoBattle));
  b.textContent = autoBattle ? "Auto: On" : "Auto: Off";
}

function renderCombat() {
  if (!combat) return;
  const e = combat.enemy;
  const d = getDerived();
  const cls = CLASSES[state.classId] || CLASSES.blade;

  $("#combat-realm-label").textContent = e.boss ? "REALM BOSS BATTLE" : getRealm().name.toUpperCase();
  $("#combat-turn").textContent = `TURN ${combat.turn}`;
  $("#enemy-sigil").textContent = e.icon;
  $("#enemy-name").textContent = e.name;
  $("#enemy-weak").textContent = `WEAK: ${e.weak.toUpperCase()}`;
  $("#enemy-intent").textContent = e.charge ? "⚡ Heavy Strike Next!" : `Intent: ${e.intent}`;
  $("#enemy-hp-bar").style.width = `${clamp((e.hp / e.maxHp) * 100, 0, 100)}%`;
  $("#enemy-hp-text").textContent = `${Math.max(0, Math.round(e.hp))} / ${e.maxHp}`;

  $("#enemy-statuses").innerHTML = Object.entries(e.statuses)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => `<span class="status-pill ${k}">${k.toUpperCase()} (${v})</span>`).join("");

  $("#combat-hero-name").textContent = state.name;
  $("#combat-hero-class").textContent = `Lv ${state.level} ${cls.name}`;
  $("#hero-statuses").innerHTML = Object.entries(combat.heroStatuses)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => `<span class="status-pill ${k}">${k.toUpperCase()} (${v})</span>`).join("");
  $("#c-hp-bar").style.width = `${clamp((state.hp / d.maxHp) * 100, 0, 100)}%`;
  $("#c-hp-text").textContent = `${Math.round(state.hp)}/${d.maxHp}`;
  $("#c-sp-bar").style.width = `${clamp((state.sp / d.maxSp) * 100, 0, 100)}%`;
  $("#c-sp-text").textContent = `${Math.round(state.sp)}/${d.maxSp}`;
  const brPct = clamp(Math.round(state.burst || 0), 0, 100);
  $("#c-burst-bar").style.width = `${brPct}%`;
  $("#c-burst-text").textContent = `${brPct}%`;
  const burstBtn = $("#btn-burst");
  if (burstBtn) {
    burstBtn.disabled = brPct < 100;
    burstBtn.classList.toggle("ready", brPct >= 100);
    burstBtn.querySelector("span:last-child").textContent = brPct >= 100 ? cls.burst.name : `${brPct}% charged`;
  }

  $("#combat-actions").hidden = combat.over;
  const sub = $("#combat-sub");
  if (combat.over || !combat.drawer) {
    sub.hidden = true;
  } else if (combat.drawer === "skills") {
    sub.hidden = false;
    const unlockedSkills = cls.skills.filter((sk) => !sk.level || state.level >= sk.level);
    sub.innerHTML = unlockedSkills.map((sk) => `
      <button class="sub-btn" type="button" data-skill="${sk.id}" ${state.sp < sk.sp ? "disabled" : ""}>
        <div class="sub-btn-top"><span>${esc(sk.name)}</span><span class="mono" style="color:var(--spirit)">${sk.sp} SP</span></div>
        <small>${esc(sk.desc)}</small>
      </button>
    `).join("");
    $$("[data-skill]").forEach((b) => { b.onclick = () => useSkill(b.dataset.skill); });
  } else if (combat.drawer === "items") {
    sub.hidden = false;
    const entries = Object.entries(state.bag).filter(([, qty]) => qty > 0);
    sub.innerHTML = entries.length ? entries.map(([id, qty]) => {
      const it = ITEMS[id];
      return `
        <button class="sub-btn" type="button" data-use="${id}">
          <div class="sub-btn-top"><span>${esc(it.name)}</span><span class="mono">×${qty}</span></div>
          <small>${esc(it.desc)}</small>
        </button>
      `;
    }).join("") : `<div class="muted" style="font-size:13px;">No consumables left in your bag.</div>`;
    $$("[data-use]").forEach((b) => { b.onclick = () => useCombatItem(b.dataset.use); });
  }

  const out = $("#combat-outcome");
  if (combat.over) {
    out.hidden = false;
    out.className = `combat-outcome ${combat.victory ? "" : "defeat"}`;
    if (combat.victory) {
      const l = combat.loot;
      const quips = VICTORY_QUIPS[state.classId] || [];
      const quip = quips.length ? quips[combat.turn % quips.length] : "";
      const streakMult = Math.min(1.5, 1 + Math.max(0, (state.streak || 1) - 1) * 0.1).toFixed(1);
      out.innerHTML = `
        <h3>Victory over ${esc(e.name)}!</h3>
        ${quip ? `<p class="muted" style="margin:0;font-style:italic;font-family:var(--font-serif);font-size:15px;">${esc(quip)}</p>` : ""}
        <div class="loot-list">
          <span class="loot-pill">+${l.xp} XP</span>
          <span class="loot-pill">+${l.gold} KBN</span>
          ${state.streak > 1 ? `<span class="loot-pill" style="color:var(--gold);border-color:rgba(234,179,84,.45);">Streak ${state.streak} (×${streakMult})</span>` : ""}
          ${l.items.map((id) => `<span class="loot-pill">${esc(ITEMS[id]?.name || id)}</span>`).join("")}
        </div>
        <div><button class="btn-primary" id="btn-combat-done" type="button">Return to Map</button></div>
      `;
    } else {
      out.innerHTML = `
        <h3>Overwhelmed in Battle</h3>
        <p class="muted" style="margin:0;">Foxfire carries you back to Foxfire Shrine safely with your gear and progress intact.</p>
        <div><button class="btn-primary" id="btn-combat-done" type="button">Awaken at Shrine</button></div>
      `;
    }
    $("#btn-combat-done").onclick = endCombat;
  } else {
    out.hidden = true;
  }
}

function showFloatDmg(text, cls = "") {
  const wrap = $("#enemy-sprite-wrap");
  if (!wrap) return;
  const el = document.createElement("div");
  el.className = `float-dmg ${cls}`;
  el.textContent = text;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 920);
}

function shakeArena() {
  const a = $("#combat-arena");
  if (!a) return;
  a.classList.remove("shake");
  void a.offsetWidth;
  a.classList.add("shake");
}

function dealToEnemy(baseDmg, elem = "physical", critBonus = 0, label = "") {
  const d = getDerived();
  const e = combat.enemy;
  const isWeak = elem === e.weak;
  const isCrit = Math.random() * 100 < (d.crit + critBonus);
  let dmg = Math.max(4, Math.round(baseDmg - e.def * 0.45 + rand(-3, 4)));
  if (state.classId === "blade" && state.level >= 2 && elem === "physical" && state.hp < d.maxHp * 0.6) dmg = Math.round(dmg * 1.12);
  if (state.classId === "war" && state.level >= 2 && elem === "physical" && state.hp < d.maxHp * 0.6) dmg = Math.round(dmg * 1.12);
  if (state.classId === "velvette" && state.level >= 4 && elem === "physical" && state.hp < d.maxHp * 0.6) dmg = Math.round(dmg * 1.12);
  if (state.classId === "kevin" && state.level >= 4 && elem === "physical" && state.hp < d.maxHp * 0.6) dmg = Math.round(dmg * 1.12);
  if (state.classId === "ena" && state.level >= 2 && e.boss && (elem === "fire" || elem === "spirit")) dmg = Math.round(dmg * 1.12);
  if (isWeak) {
    const hasRes = (state.classId === "mystic" || state.classId === "ena" || state.classId === "calypso") && state.level >= 4;
    dmg = Math.round(dmg * (hasRes ? 1.68 : 1.5));
  }
  if (isCrit) {
    const compMult = state.companionId === "baku" ? 1.72 + ((state.companionRanks.baku || 1) - 1) * 0.06 : 1.55;
    dmg = Math.round(dmg * compMult);
    state.metrics.crits += 1;
  }
  if (elem === "fire" && state.companionId === "kitsu") {
    dmg = Math.round(dmg * (1.12 + ((state.companionRanks.kitsu || 1) - 1) * 0.04));
  }
  // Elemental Reactions
  let reaction = "";
  if (elem === "fire" && e.statuses.chill > 0) {
    dmg = Math.round(dmg * 1.35);
    e.statuses.chill = 0;
    reaction = "STEAM MELT!";
  } else if (elem === "water" && e.statuses.burn > 0) {
    dmg = Math.round(dmg * 1.35);
    e.statuses.burn = 0;
    reaction = "VAPORIZE!";
  } else if (elem === "wind" && (e.statuses.burn > 0 || e.statuses.chill > 0 || e.statuses.bleed > 0)) {
    dmg = Math.round(dmg * 1.25);
    reaction = "SPIRAL SPREAD!";
  } else if (elem === "spirit" && (e.statuses.burn > 0 || e.statuses.chill > 0 || e.statuses.bleed > 0)) {
    dmg = Math.round(dmg * 1.3);
    state.burst = clamp((state.burst || 0) + 12, 0, 100);
    reaction = "ECLIPSE SHATTER!";
  }
  e.hp = Math.max(0, e.hp - dmg);
  state.metrics.dmgDealt += dmg;
  state.burst = clamp((state.burst || 0) + (isWeak ? 14 : 9) + (isCrit ? 6 : 0), 0, 100);
  if (e.boss && !e.phase2 && e.hp > 0 && e.hp <= e.maxHp * 0.5) {
    e.phase2 = true;
    e.atk = Math.round(e.atk * 1.2);
    e.charge = true;
    shakeArena();
    sfx.gate();
    showFloatDmg("PHASE 2!", "crit");
    log(`${e.name} enters PHASE 2! Attack surges by 20%!`, "combat");
    toast(`${e.name} enraged — Phase 2!`);
  }
  if (isCrit || reaction) { sfx.crit(); shakeArena(); }
  else if (elem !== "physical") sfx.magic();
  else sfx.hit();
  showFloatDmg(`${reaction ? reaction + " " : isCrit ? "CRIT " : ""}-${dmg}${isWeak ? " WEAK" : ""}`, (isCrit || reaction) ? "crit" : isWeak ? "weak" : "");
  log(`${label || "Strike"} dealt ${dmg} ${elem} dmg to ${e.name}${isWeak ? " (WEAK!)" : ""}${isCrit ? " [CRIT]" : ""}${reaction ? ` ★ ${reaction}` : ""}.`, "combat");
}

function finishPlayerAction() {
  if (!combat || combat.over) return;
  combat.drawer = null;
  if (combat.enemy.hp <= 0) {
    handleVictory();
    return;
  }
  // Companion turn
  const cRank = state.companionRanks[state.companionId] || 1;
  if (state.companionId === "kitsu" && combat.turn % 2 === 1) {
    const nip = Math.max(6, Math.round(state.level * 4 + 8 + cRank * 5));
    combat.enemy.hp = Math.max(0, combat.enemy.hp - nip);
    log(`Kitsu (Rank ${cRank}) nips with ember flame for ${nip} dmg!`, "combat");
    if (combat.enemy.hp <= 0) { handleVictory(); return; }
  } else if (state.companionId === "sora" && combat.turn % 2 === 0) {
    const heal = Math.round(getDerived().maxHp * (0.08 + (cRank - 1) * 0.025));
    state.hp = Math.min(getDerived().maxHp, state.hp + heal);
    log(`Sora (Rank ${cRank}) rain mist heals ${heal} HP.`, "heal");
  } else if (state.companionId === "baku" && combat.turn % 3 === 0) {
    const spark = Math.max(10, Math.round(state.level * 6 + 10 + cRank * 7));
    combat.enemy.hp = Math.max(0, combat.enemy.hp - spark);
    log(`Baku (Rank ${cRank}) fires a dream spark for ${spark} dmg!`, "combat");
    if (combat.enemy.hp <= 0) { handleVictory(); return; }
  } else if (state.companionId === "juniper" && combat.turn % 2 === 1) {
    const draw = Math.max(8, Math.round(state.level * 4 + 9 + cRank * 5));
    combat.enemy.hp = Math.max(0, combat.enemy.hp - draw);
    log(`Juniper (Rank ${cRank}) flips an ash card for ${draw} Spirit dmg!`, "combat");
    if (combat.enemy.hp <= 0) { handleVictory(); return; }
  } else if (state.companionId === "esmi") {
    const spGain = 6 + (cRank - 1) * 2;
    state.sp = Math.min(getDerived().maxSp, state.sp + spGain);
    if (combat.turn % 2 === 0) {
      const pulse = Math.max(8, Math.round(state.level * 4 + 7 + cRank * 5));
      combat.enemy.hp = Math.max(0, combat.enemy.hp - pulse);
      log(`Esmi (Rank ${cRank}) Mind Link pulses ${pulse} dmg (+${spGain} SP).`, "combat");
      if (combat.enemy.hp <= 0) { handleVictory(); return; }
    }
  } else if (state.companionId === "madison" && combat.turn % 2 === 0) {
    const heal = Math.round(getDerived().maxHp * (0.1 + (cRank - 1) * 0.02));
    state.hp = Math.min(getDerived().maxHp, state.hp + heal);
    log(`Madison (Rank ${cRank}) passes a pumpkin cupcake (+${heal} HP)!`, "heal");
  } else if (state.companionId === "death_hr" && combat.turn % 3 === 0) {
    const fileDmg = Math.max(14, Math.round(state.level * 7 + 14 + cRank * 8));
    combat.enemy.hp = Math.max(0, combat.enemy.hp - fileDmg);
    log(`Death (Rank ${cRank}) files the foe under Monday (${fileDmg} dmg)!`, "combat");
    if (combat.enemy.hp <= 0) { handleVictory(); return; }
  }
  if ((state.classId === "mystic" || state.classId === "calypso") && state.level >= 2) {
    state.sp = Math.min(getDerived().maxSp, state.sp + 5);
  }
  if (state.classId === "cosmi" && state.level >= 4) {
    state.sp = Math.min(getDerived().maxSp, state.sp + 5);
  }

  // Enemy status DoT
  const e = combat.enemy;
  for (const st of ["burn", "bleed"]) {
    if (e.statuses[st] > 0) {
      const dot = Math.max(6, Math.round(e.maxHp * 0.055));
      e.hp = Math.max(0, e.hp - dot);
      e.statuses[st] -= 1;
      log(`${e.name} suffers ${dot} ${st} damage.`, "combat");
      if (e.hp <= 0) { handleVictory(); return; }
    }
  }

  // Enemy attack
  const d = getDerived();
  let raw = e.atk * (e.charge ? 1.55 : 1) + rand(-3, 5);
  if (e.statuses.chill > 0) { raw *= 0.78; e.statuses.chill -= 1; }
  let dmg = Math.max(3, Math.round(raw - d.def * 0.52));
  if (combat.heroStatuses.guard > 0) { dmg = Math.round(dmg * 0.5); combat.heroStatuses.guard -= 1; }
  state.hp = Math.max(0, state.hp - dmg);
  e.charge = e.boss && combat.turn % 3 === 2;
  sfx.enemyHit();
  log(`${e.name} uses ${e.intent} for ${dmg} damage!`, "combat");

  if (state.hp <= 0) {
    combat.over = true;
    combat.victory = false;
    state.streak = 0;
    stopAutoBattle();
    sfx.defeat();
    log("You were defeated and pulled back to Foxfire Shrine.", "combat");
  } else {
    combat.turn += 1;
    if (autoBattle) scheduleAutoTurn();
  }
  renderAll();
}

function handleVictory() {
  stopAutoBattle();
  const e = combat.enemy;
  const fromPagoda = combat.pagodaFloor || 0;
  combat.over = true;
  combat.victory = true;
  if (fromPagoda > 0) {
    state.pagoda.best = Math.max(state.pagoda.best || 0, fromPagoda);
    state.pagoda.floor = fromPagoda + 1;
    toast(`Pagoda Floor ${fromPagoda} Cleared!`);
  }
  const drops = [];
  for (const dr of e.drops || []) {
    if (Math.random() < dr.chance) {
      drops.push(dr.id);
      addItemToInventory(dr.id, 1);
    }
  }
  // Realm crafting material drops
  const realmMats = Object.values(MATERIALS).filter((m) => m.realm === e.realm);
  if (realmMats.length && (e.boss || Math.random() < 0.72)) {
    const mat = realmMats[rand(0, realmMats.length - 1)];
    const qty = e.boss ? 2 : 1;
    state.mats[mat.id] = (state.mats[mat.id] || 0) + qty;
    drops.push(`${mat.icon} ${mat.name} ×${qty}`);
  }
  state.streak = (state.streak || 0) + 1;
  const streakMult = Math.min(1.5, 1 + Math.max(0, state.streak - 1) * 0.1);
  const bonusXp = Math.round(e.xp * streakMult);
  const bonusGold = Math.round(e.gold * streakMult);
  combat.loot = { xp: bonusXp, gold: bonusGold, items: drops };
  state.wins += 1;
  state.bestiary[e.id].defeated += 1;
  bumpQuest("win_any", 1);
  bumpQuest(`kill:${e.id}`, 1);
  bumpQuest(`kill_realm:${e.realm}`, 1);

  if (e.boss && !state.defeatedBosses[e.id]) {
    state.defeatedBosses[e.id] = 1;
    const realm = getRealm(e.realm);
    if (realm.nextGate && !state.unlockedRealms.includes(realm.nextGate)) {
      state.unlockedRealms.push(realm.nextGate);
      const nextR = getRealm(realm.nextGate);
      toast(`New Realm Unlocked: ${nextR.name}!`);
      log(`Unsealed Torii Gate to ${nextR.name}!`, "quest");
    }
    if (e.id === "sovereign") {
      toast("Chronicle Complete! You restored dawn to Kitsune!");
      log("The Nine-Tailed Eclipse Sovereign falls. Dawn returns to every shrine!", "quest");
    }
  }

  sfx.chest();
  gainXpAndGold(bonusXp, bonusGold);
  log(`Defeated ${e.name}! +${bonusXp} XP, +${bonusGold} KBN${state.streak > 1 ? ` (Streak ×${streakMult.toFixed(1)})` : ""}.`, "loot");
  persist();
  renderAll();
}

function endCombat() {
  stopAutoBattle();
  const wasDefeat = combat && !combat.victory;
  const wasPagoda = combat && combat.pagodaFloor > 0;
  combat = null;
  if (wasDefeat) {
    state.realmId = "shrine";
    state.pos = { x: 4, y: 5 };
    const d = getDerived();
    state.hp = d.maxHp;
    state.sp = d.maxSp;
  }
  persist();
  switchTab(wasPagoda && !wasDefeat ? "trials" : "explore");
}

function useBurst() {
  if (!combat || combat.over || (state.burst || 0) < 100) return;
  const cls = CLASSES[state.classId] || CLASSES.blade;
  const b = cls.burst;
  const d = getDerived();
  state.burst = 0;
  sfx.levelUp();
  shakeArena();
  log(`UNLEASHED BURST: ${b.name}!`, "quest");
  const hits = b.hits || 1;
  const base = Math.max(d.atk, d.mag) * b.mult;
  for (let i = 0; i < hits; i++) {
    if (combat.enemy.hp <= 0) break;
    dealToEnemy(base, b.elem, 20, b.name);
  }
  if (b.status) combat.enemy.statuses[b.status] = 3;
  if (b.heal) {
    const h = Math.round(d.maxHp * b.heal);
    state.hp = Math.min(d.maxHp, state.hp + h);
    log(`${b.name} heals ${h} HP!`, "heal");
  }
  if (b.spRestore) {
    state.sp = Math.min(d.maxSp, state.sp + b.spRestore);
    log(`${b.name} restores ${b.spRestore} SP!`, "heal");
  }
  if (b.steal) {
    state.gold += b.steal;
    log(`${b.name} snatches ${b.steal} KBN!`, "loot");
  }
  finishPlayerAction();
}

function useSkill(skillId) {
  const cls = CLASSES[state.classId] || CLASSES.blade;
  const sk = cls.skills.find((x) => x.id === skillId);
  if (!sk || state.sp < sk.sp) return;
  state.sp -= sk.sp;
  const d = getDerived();
  if (sk.heal) {
    const amt = Math.round(d.maxHp * sk.heal);
    state.hp = Math.min(d.maxHp, state.hp + amt);
    sfx.heal();
    showFloatDmg(`+${amt} HP`, "heal");
    log(`${sk.name} restored ${amt} HP.`, "heal");
  }
  if (sk.guard) combat.heroStatuses.guard = 2;
  if (sk.mult) {
    const hits = sk.hits || 1;
    const base = sk.elem === "physical" ? d.atk * sk.mult : d.mag * sk.mult;
    for (let i = 0; i < hits; i++) {
      if (combat.enemy.hp <= 0) break;
      dealToEnemy(base, sk.elem, sk.hits ? 12 : 0, sk.name);
    }
    if (sk.status && Math.random() < (sk.chance || 0.5)) {
      combat.enemy.statuses[sk.status] = 3;
      log(`${combat.enemy.name} is afflicted with ${sk.status.toUpperCase()}!`, "combat");
    }
    if (sk.steal) {
      state.gold += sk.steal;
      if (state.classId === "rogue" && state.level >= 4) state.burst = clamp((state.burst || 0) + 18, 0, 100);
      if (state.classId === "lux" && state.level >= 2) state.burst = clamp((state.burst || 0) + 18, 0, 100);
      if (state.classId === "dolly" && state.level >= 4) state.burst = clamp((state.burst || 0) + 18, 0, 100);
      log(`Stole ${sk.steal} KBN from ${combat.enemy.name}!`, "loot");
    }
  }
  finishPlayerAction();
}

function useCombatItem(itemId) {
  const it = ITEMS[itemId];
  if (!it || (state.bag[itemId] || 0) <= 0) return;
  state.bag[itemId] -= 1;
  const d = getDerived();
  if (it.flee) {
    if (combat.enemy.boss) {
      toast("Cannot escape a Realm Boss!");
      state.bag[itemId] += 1;
      return;
    }
    combat = null;
    log(`Used ${it.name} and vanished into smoke!`, "normal");
    switchTab("explore");
    return;
  }
  if (it.healHp) { state.hp = Math.min(d.maxHp, state.hp + it.healHp); sfx.heal(); showFloatDmg(`+${it.healHp}`, "heal"); log(`Used ${it.name}: +${it.healHp} HP.`, "heal"); }
  if (it.healSp) { state.sp = Math.min(d.maxSp, state.sp + it.healSp); sfx.heal(); log(`Used ${it.name}: +${it.healSp} SP.`, "heal"); }
  if (it.dmg) {
    dealToEnemy(it.dmg + d.mag * 0.4, it.elem || "fire", 0, it.name);
    if (it.status) combat.enemy.statuses[it.status] = 3;
  }
  finishPlayerAction();
}

// ---------- Hero View ----------
function renderHero() {
  const cls = CLASSES[state.classId] || CLASSES.blade;
  const d = getDerived();
  const attrs = [
    ["str", "Strength (STR)", "Raises physical ATK & melee skills."],
    ["mag", "Spirit (MAG)", "Raises elemental MAG & max SP."],
    ["vit", "Vitality (VIT)", "Raises max HP & physical DEF."],
    ["agi", "Agility (AGI)", "Raises SPD, flee rate & CRIT chance."],
  ];
  $("#view-hero").innerHTML = `
    <div class="view-head">
      <div>
        <span class="eyebrow">${esc(cls.role)}</span>
        <h2>${esc(state.name)} — Lv ${state.level} ${esc(cls.name)}</h2>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <button class="btn-ghost" type="button" id="btn-switch-hero">Switch Hero</button>
        <div class="hud-chip gold"><span class="hud-label">POINTS</span><strong>${state.statPoints}</strong></div>
      </div>
    </div>
    <div class="grid-2">
      <div class="panel">
        <h3>Core Attributes</h3>
        ${attrs.map(([k, label, desc]) => `
          <div class="attr-row">
            <div><strong>${label}</strong><small>${desc}</small></div>
            <div class="attr-val">
              <b>${state.stats[k]}</b>
              <button class="plus-btn" type="button" data-stat="${k}" ${state.statPoints <= 0 ? "disabled" : ""}>+</button>
            </div>
          </div>
        `).join("")}
      </div>
      <div class="panel">
        <h3>Combat Ratings</h3>
        <div class="derived-grid">
          <div class="derived-box"><span>MAX HP</span><b>${d.maxHp}</b></div>
          <div class="derived-box"><span>MAX SP</span><b>${d.maxSp}</b></div>
          <div class="derived-box"><span>ATK</span><b>${d.atk}</b></div>
          <div class="derived-box"><span>MAG</span><b>${Math.round(d.mag)}</b></div>
          <div class="derived-box"><span>DEF</span><b>${d.def}</b></div>
          <div class="derived-box"><span>CRIT</span><b>${d.crit}%</b></div>
        </div>
        <h3 style="margin-top:18px;">Active Spirit Companion</h3>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${COMPANIONS.map((c) => {
            const unl = state.unlockedCompanions.includes(c.id);
            const active = state.companionId === c.id;
            const rank = state.companionRanks[c.id] || 1;
            const trainCost = 45 * rank;
            return `
              <div class="equip-slot">
                <div>
                  <strong>${c.icon} ${esc(c.name)} ${unl ? `<span class="mono" style="color:var(--gold);font-size:11px;">Rank ${rank}/5</span>` : ""}</strong>
                  <small>${esc(unl ? c.bonus : `Unlock by reaching ${c.unlockRealm}`)}</small>
                </div>
                <div style="display:flex;gap:6px;">
                  ${unl && rank < 5 ? `<button class="btn-ghost" type="button" data-train-comp="${c.id}" ${state.gold < trainCost ? "disabled" : ""}>Train (${trainCost})</button>` : ""}
                  <button class="btn-ghost" type="button" data-comp="${c.id}" ${!unl || active ? "disabled" : ""}>${active ? "Active" : unl ? "Summon" : "Locked"}</button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    </div>
    <div class="grid-2" style="margin-top:14px;">
      <div class="panel">
        <h3>Class Passives &amp; Burst Art</h3>
        <div class="passive-item"><strong>BURST · ${esc(cls.burst.name)}</strong><div class="muted">${esc(cls.burst.desc)}</div></div>
        ${(cls.passives || []).map((p) => {
          const ok = state.level >= p.level;
          return `<div class="passive-item ${ok ? "" : "locked"}"><strong>Lv ${p.level} · ${esc(p.name)}</strong><div class="muted">${esc(p.desc)}</div></div>`;
        }).join("")}
      </div>
      <div class="panel">
        <h3>Shrine Titles &amp; Chronicle Stats</h3>
        <div class="derived-grid" style="margin-bottom:12px;">
          <div class="derived-box"><span>WINS</span><b>${state.wins}</b></div>
          <div class="derived-box"><span>CRITS</span><b>${state.metrics.crits || 0}</b></div>
          <div class="derived-box"><span>EVENTS</span><b>${state.metrics.events || 0}</b></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${TITLES.map((t) => {
            const unlocked = t.req(state);
            const active = state.titleId === t.id;
            return `
              <div class="equip-slot" style="margin-bottom:0;opacity:${unlocked ? 1 : 0.45};">
                <div><strong>${esc(t.name)}</strong><small>${esc(unlocked ? t.bonus : t.desc)}</small></div>
                <button class="btn-ghost" type="button" data-title="${t.id}" ${!unlocked || active ? "disabled" : ""}>${active ? "Equipped" : unlocked ? "Equip" : "Locked"}</button>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    </div>
  `;
  if ($("#btn-switch-hero")) {
    $("#btn-switch-hero").onclick = () => {
      openModal("Switch Active Hero", `
        <p style="margin:0;">Keep your Level, gear, Koban, quests, forged ranks &amp; realms — swap freely between all ${Object.keys(CLASSES).length} heroes.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px;max-height:340px;overflow-y:auto;">
          ${Object.values(CLASSES).map((c) => `
            <button class="modal-choice-btn" type="button" data-swap-hero="${c.id}" ${c.id === state.classId ? "disabled style='opacity:.5;border-color:var(--gold);'" : ""}>
              <div>${c.icon} ${esc(c.name)}</div>
              <small class="muted" style="font-weight:400;">${esc(c.origin || "Shrine")} · ${esc(c.burst.name)}</small>
            </button>
          `).join("")}
        </div>
      `);
      $$("[data-swap-hero]").forEach((btn) => {
        btn.onclick = () => {
          const next = CLASSES[btn.dataset.swapHero];
          if (!next) return;
          const prev = CLASSES[state.classId];
          state.classId = next.id;
          if (state.name === prev?.name) state.name = next.name;
          const d = getDerived();
          state.hp = Math.min(d.maxHp, state.hp);
          state.sp = Math.min(d.maxSp, state.sp);
          sfx.gate();
          log(`Switched active hero to ${next.name} (${next.origin || "Shrine"}).`, "quest");
          toast(`Now playing as ${next.name}!`);
          persist();
          closeModal();
          renderAll();
        };
      });
    };
  }
  $$("[data-stat]").forEach((b) => {
    b.onclick = () => {
      if (state.statPoints <= 0) return;
      state.stats[b.dataset.stat] += 1;
      state.statPoints -= 1;
      const nd = getDerived();
      state.hp = Math.min(nd.maxHp, state.hp + (b.dataset.stat === "vit" ? 16 : 0));
      state.sp = Math.min(nd.maxSp, state.sp + (b.dataset.stat === "mag" ? 8 : 0));
      sfx.guard();
      persist();
      renderAll();
    };
  });
  $$("[data-comp]").forEach((b) => {
    b.onclick = () => {
      state.companionId = b.dataset.comp;
      persist();
      renderAll();
    };
  });
  $$("[data-train-comp]").forEach((b) => {
    b.onclick = () => {
      const cid = b.dataset.trainComp;
      const rank = state.companionRanks[cid] || 1;
      const cost = 45 * rank;
      if (rank >= 5 || state.gold < cost) return;
      state.gold -= cost;
      state.companionRanks[cid] = rank + 1;
      sfx.levelUp();
      toast(`Companion trained to Rank ${rank + 1}!`);
      log(`Bonded deeper with ${COMPANIONS.find((c) => c.id === cid)?.name} (Rank ${rank + 1}).`, "quest");
      persist();
      renderAll();
    };
  });
  $$("[data-title]").forEach((b) => {
    b.onclick = () => {
      state.titleId = b.dataset.title;
      sfx.guard();
      persist();
      renderAll();
    };
  });
}

// ---------- Bag & Gear View ----------
function statLine(it) {
  const parts = [];
  if (it.atk) parts.push(`+${it.atk} ATK`);
  if (it.mag) parts.push(`+${it.mag} MAG`);
  if (it.def) parts.push(`+${it.def} DEF`);
  if (it.hp) parts.push(`+${it.hp} HP`);
  if (it.sp) parts.push(`+${it.sp} SP`);
  if (it.spd) parts.push(`+${it.spd} SPD`);
  if (it.crit) parts.push(`+${it.crit}% CRIT`);
  return parts.join(" · ");
}

function renderBag() {
  const slots = ["weapon", "armor", "charm"];
  const consumables = Object.entries(state.bag).filter(([, q]) => q > 0);
  $("#view-bag").innerHTML = `
    <div class="view-head">
      <div><span class="eyebrow">INVENTORY</span><h2>Gear &amp; Satchel</h2></div>
      <button class="btn-primary gold" type="button" id="btn-auto-equip" ${!state.gearOwned.length ? "disabled" : ""}>Auto-Equip Best</button>
    </div>
    <div class="panel" style="margin-bottom:14px;">
      <h3>Equipped</h3>
      ${slots.map((slot) => {
        const it = state.equip[slot] ? ITEMS[state.equip[slot]] : null;
        const rv = state.reforge[slot] || 0;
        return `
          <div class="equip-slot">
            <div><small>${slot}</small><strong>${it ? `${esc(it.name)}${rv ? ` +${rv}` : ""}` : "Empty"}</strong> ${it ? `<span class="item-stats">${statLine(it)}</span>` : ""}</div>
            ${it ? `<button class="btn-ghost" type="button" data-unequip="${slot}">Unequip</button>` : ""}
          </div>
        `;
      }).join("")}
    </div>
    <h3 style="font-family:var(--font-mono);font-size:12px;color:var(--ink-faint);text-transform:uppercase;">Gear Pack (${state.gearOwned.length})</h3>
    <div class="grid-cards" style="margin-bottom:18px;">
      ${state.gearOwned.length ? state.gearOwned.map((id, idx) => {
        const it = ITEMS[id];
        const eq = state.equip[it.slot] ? ITEMS[state.equip[it.slot]] : null;
        const diffs = [];
        for (const [k, label] of [["atk", "ATK"], ["mag", "MAG"], ["def", "DEF"], ["hp", "HP"], ["sp", "SP"], ["spd", "SPD"], ["crit", "CRIT"]]) {
          const delta = (it[k] || 0) - (eq?.[k] || 0);
          if (delta !== 0) diffs.push(`<span class="${delta > 0 ? "diff-up" : "diff-down"}">${delta > 0 ? "+" : ""}${delta} ${label}</span>`);
        }
        return `
          <div class="item-card ${it.rarity}">
            <div class="item-head"><span class="item-title">${esc(it.name)}</span><span class="rarity-tag ${it.rarity}">${it.rarity}</span></div>
            <div class="item-stats">${statLine(it)}</div>
            ${diffs.length ? `<div class="mono" style="font-size:10.5px;">vs equipped: ${diffs.join(" · ")}</div>` : ""}
            <p class="item-desc">${esc(it.desc)}</p>
            <div class="item-foot">
              <button class="btn-primary" type="button" data-equip="${idx}">Equip</button>
              <button class="btn-ghost" type="button" data-sell="${idx}">Sell (${Math.round(it.price * 0.5)})</button>
            </div>
          </div>
        `;
      }).join("") : `<div class="muted" style="font-size:13px;">No spare equipment carried. Find relics in chests or buy them at the Shrine Market.</div>`}
    </div>
    <h3 style="font-family:var(--font-mono);font-size:12px;color:var(--ink-faint);text-transform:uppercase;">Consumables</h3>
    <div class="grid-cards">
      ${consumables.length ? consumables.map(([id, qty]) => {
        const it = ITEMS[id];
        return `
          <div class="item-card">
            <div class="item-head"><span class="item-title">${esc(it.name)}</span><span class="mono">×${qty}</span></div>
            <p class="item-desc">${esc(it.desc)}</p>
            <div class="item-foot">
              ${(it.healHp || it.healSp) ? `<button class="btn-ghost" type="button" data-bag-use="${id}">Use</button>` : `<span class="muted" style="font-size:11px;">Battle item</span>`}
            </div>
          </div>
        `;
      }).join("") : `<div class="muted" style="font-size:13px;">Bag is empty.</div>`}
    </div>
  `;

  if ($("#btn-auto-equip")) {
    $("#btn-auto-equip").onclick = () => {
      const score = (id) => {
        const it = ITEMS[id];
        if (!it || it.slot === "consumable") return -1;
        return (it.atk || 0) + (it.mag || 0) + (it.def || 0) + (it.hp || 0) * 0.2 + (it.sp || 0) * 0.3 + (it.spd || 0) + (it.crit || 0) * 1.5;
      };
      let swaps = 0;
      for (const slot of ["weapon", "armor", "charm"]) {
        const curScore = state.equip[slot] ? score(state.equip[slot]) : -1;
        let bestIdx = -1, bestScore = curScore;
        state.gearOwned.forEach((id, i) => {
          if (ITEMS[id]?.slot !== slot) return;
          const sc = score(id);
          if (sc > bestScore) { bestScore = sc; bestIdx = i; }
        });
        if (bestIdx >= 0) {
          const picked = state.gearOwned.splice(bestIdx, 1)[0];
          if (state.equip[slot]) state.gearOwned.push(state.equip[slot]);
          state.equip[slot] = picked;
          swaps += 1;
        }
      }
      if (swaps > 0) { sfx.guard(); toast(`Equipped ${swaps} upgrade${swaps > 1 ? "s" : ""}!`); persist(); renderAll(); }
      else toast("Already wearing your strongest gear!");
    };
  }
  $$("[data-unequip]").forEach((b) => {
    b.onclick = () => {
      const slot = b.dataset.unequip;
      if (!state.equip[slot]) return;
      state.gearOwned.push(state.equip[slot]);
      state.equip[slot] = null;
      persist();
      renderAll();
    };
  });
  $$("[data-equip]").forEach((b) => {
    b.onclick = () => {
      const idx = Number(b.dataset.equip);
      const id = state.gearOwned.splice(idx, 1)[0];
      const it = ITEMS[id];
      if (state.equip[it.slot]) state.gearOwned.push(state.equip[it.slot]);
      state.equip[it.slot] = id;
      sfx.guard();
      persist();
      renderAll();
    };
  });
  $$("[data-sell]").forEach((b) => {
    b.onclick = () => {
      const idx = Number(b.dataset.sell);
      const id = state.gearOwned.splice(idx, 1)[0];
      const gain = Math.round((ITEMS[id]?.price || 20) * 0.5);
      state.gold += gain;
      toast(`Sold for ${gain} KBN`);
      persist();
      renderAll();
    };
  });
  $$("[data-bag-use]").forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.bagUse;
      const it = ITEMS[id];
      const d = getDerived();
      state.bag[id] -= 1;
      if (it.healHp) state.hp = Math.min(d.maxHp, state.hp + it.healHp);
      if (it.healSp) state.sp = Math.min(d.maxSp, state.sp + it.healSp);
      sfx.heal();
      toast(`Used ${it.name}`);
      persist();
      renderAll();
    };
  });
}

// ---------- Quests View ----------
function renderQuests() {
  $("#view-quests").innerHTML = `
    <div class="view-head">
      <div><span class="eyebrow">SHRINE SCROLLS</span><h2>Quests &amp; Bounties</h2></div>
    </div>
    <div class="grid-cards">
      ${QUESTS.map((q) => {
        const prog = state.questProg[q.id] || 0;
        const claimed = !!state.questClaimed[q.id];
        const ready = !claimed && prog >= q.goal;
        return `
          <div class="quest-card ${ready ? "ready" : ""} ${claimed ? "done" : ""}">
            <div class="quest-head">
              <h4>${esc(q.title)}</h4>
              <span class="quest-tag ${q.kind}">${q.kind}</span>
            </div>
            <p class="item-desc">${esc(q.desc)}</p>
            <div class="quest-prog">
              <div class="bar-track"><div class="bar-fill xp" style="width:${clamp((prog / q.goal) * 100, 0, 100)}%"></div></div>
              <span>${prog}/${q.goal}</span>
            </div>
            <div class="item-foot">
              <span class="muted mono" style="font-size:11px;">${q.rewardXp} XP · ${q.rewardGold} KBN</span>
              ${claimed ? `<span class="mono" style="color:var(--jade);font-size:11px;">CLAIMED</span>` : ready ? `<button class="btn-primary gold" type="button" data-claim="${q.id}">Claim</button>` : ""}
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;
  $$("[data-claim]").forEach((b) => {
    b.onclick = () => {
      const q = QUESTS.find((x) => x.id === b.dataset.claim);
      if (!q) return;
      state.questClaimed[q.id] = 1;
      if (q.rewardItem) addItemToInventory(q.rewardItem, 1);
      gainXpAndGold(q.rewardXp, q.rewardGold);
      sfx.chest();
      log(`Claimed quest "${q.title}"! +${q.rewardXp} XP, +${q.rewardGold} KBN.`, "quest");
      persist();
      renderAll();
    };
  });
}

// ---------- Shop & Forge View ----------
function renderShop() {
  const catalog = ["herb_potion", "spirit_tea", "greater_elixir", "fire_talisman", "smoke_bomb", "bamboo_vest", "moss_glaive", "canal_fan", "kitsune_mask", "crimson_odachi", "oni_plate", "jade_magatama"];
  const matStrip = Object.values(MATERIALS).map((m) => `<span class="mat-pill">${m.icon} ${esc(m.name)}: <strong>${state.mats[m.id] || 0}</strong></span>`).join("");

  let bodyHtml = "";
  if (shopSubTab === "market") {
    bodyHtml = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        <button class="btn-ghost" type="button" data-bulk="herb_potion:5" ${state.gold < 100 ? "disabled" : ""}>Quick-Buy 5× Herb Tonic (100 KBN)</button>
        <button class="btn-ghost" type="button" data-bulk="spirit_tea:5" ${state.gold < 120 ? "disabled" : ""}>Quick-Buy 5× Spirit Tea (120 KBN)</button>
      </div>
      <div class="grid-cards">
        ${catalog.map((id) => {
          const it = ITEMS[id];
          return `
            <div class="item-card ${it.rarity}">
              <div class="item-head"><span class="item-title">${esc(it.name)}</span><span class="rarity-tag ${it.rarity}">${it.rarity}</span></div>
              ${statLine(it) ? `<div class="item-stats">${statLine(it)}</div>` : ""}
              <p class="item-desc">${esc(it.desc)}</p>
              <div class="item-foot">
                <span class="mono" style="color:var(--gold);">${it.price} KBN</span>
                <button class="btn-primary" type="button" data-buy="${id}" ${state.gold < it.price ? "disabled" : ""}>Buy</button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="mat-strip">${matStrip}</div>
      <div class="panel" style="margin-bottom:16px;">
        <h3>Reforge Equipped Gear (+14% stats per rank, max +5)</h3>
        ${["weapon", "armor", "charm"].map((slot) => {
          const it = state.equip[slot] ? ITEMS[state.equip[slot]] : null;
          const lv = state.reforge[slot] || 0;
          const cost = 50 * (lv + 1);
          return `
            <div class="equip-slot">
              <div>
                <small>${slot}</small>
                <strong>${it ? `${esc(it.name)} +${lv}` : "Empty Slot"}</strong>
              </div>
              ${it && lv < 5 ? `<button class="btn-primary gold" type="button" data-reforge="${slot}" ${state.gold < cost ? "disabled" : ""}>Reforge (${cost} KBN)</button>` : it ? `<span class="mono" style="color:var(--gold);font-size:11px;">MAX +5</span>` : ""}
            </div>
          `;
        }).join("")}
      </div>
      <div class="grid-cards">
        ${RECIPES.map((r) => {
          const res = ITEMS[r.result];
          const canMats = Object.entries(r.mats).every(([mid, q]) => (state.mats[mid] || 0) >= q);
          const canAfford = canMats && state.gold >= r.gold;
          const reqStr = Object.entries(r.mats).map(([mid, q]) => `${MATERIALS[mid]?.icon || ""}${q} ${MATERIALS[mid]?.name.split(" ").pop() || mid}`).join(" · ");
          return `
            <div class="item-card ${res.rarity}">
              <div class="item-head"><span class="item-title">${esc(res.name)}${r.qty > 1 ? ` ×${r.qty}` : ""}</span><span class="rarity-tag ${res.rarity}">${res.rarity}</span></div>
              ${statLine(res) ? `<div class="item-stats">${statLine(res)}</div>` : ""}
              <p class="item-desc">${esc(r.desc)}</p>
              <div class="mono" style="font-size:10.5px;color:var(--ink-soft);">Need: ${reqStr} + ${r.gold} KBN</div>
              <div class="item-foot">
                <button class="btn-primary" type="button" data-craft="${r.id}" ${!canAfford ? "disabled" : ""}>Craft</button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  $("#view-shop").innerHTML = `
    <div class="view-head">
      <div><span class="eyebrow">FOXFIRE MARKET</span><h2>Shrine Apothecary &amp; Forge</h2></div>
      <div style="display:flex;gap:8px;align-items:center;">
        <button class="btn-ghost" type="button" id="btn-sync-arcade">Sync Arcade KBN</button>
        <div class="hud-chip gold"><span class="hud-label">KBN</span><strong>${state.gold.toLocaleString()}</strong></div>
      </div>
    </div>
    <div class="sub-tabs">
      <button class="sub-tab-btn ${shopSubTab === "market" ? "active" : ""}" type="button" data-shoptab="market">Market</button>
      <button class="sub-tab-btn ${shopSubTab === "forge" ? "active" : ""}" type="button" data-shoptab="forge">Forge &amp; Alchemy</button>
    </div>
    ${bodyHtml}
  `;
  $$("[data-shoptab]").forEach((b) => { b.onclick = () => { shopSubTab = b.dataset.shoptab; renderShop(); }; });
  $$("[data-bulk]").forEach((b) => {
    b.onclick = () => {
      const [id, qStr] = b.dataset.bulk.split(":");
      const qty = Number(qStr);
      const it = ITEMS[id];
      const cost = (it?.price || 0) * qty;
      if (!it || state.gold < cost) return;
      state.gold -= cost;
      addItemToInventory(id, qty);
      sfx.chest();
      toast(`Bought ${qty}× ${it.name}`);
      persist();
      renderAll();
    };
  });
  $$("[data-buy]").forEach((b) => {
    b.onclick = () => {
      const it = ITEMS[b.dataset.buy];
      if (!it || state.gold < it.price) return;
      state.gold -= it.price;
      addItemToInventory(it.id, 1);
      sfx.chest();
      toast(`Bought ${it.name}`);
      persist();
      renderAll();
    };
  });
  $$("[data-reforge]").forEach((b) => {
    b.onclick = () => {
      const slot = b.dataset.reforge;
      const lv = state.reforge[slot] || 0;
      const cost = 50 * (lv + 1);
      if (lv >= 5 || state.gold < cost || !state.equip[slot]) return;
      state.gold -= cost;
      state.reforge[slot] = lv + 1;
      state.reforges = (state.reforges || 0) + 1;
      sfx.levelUp();
      toast(`Reforged ${ITEMS[state.equip[slot]].name} to +${lv + 1}!`);
      log(`Reforged ${ITEMS[state.equip[slot]].name} to +${lv + 1}.`, "loot");
      persist();
      renderAll();
    };
  });
  $$("[data-craft]").forEach((b) => {
    b.onclick = () => {
      const r = RECIPES.find((x) => x.id === b.dataset.craft);
      if (!r || state.gold < r.gold) return;
      if (!Object.entries(r.mats).every(([mid, q]) => (state.mats[mid] || 0) >= q)) return;
      state.gold -= r.gold;
      for (const [mid, q] of Object.entries(r.mats)) state.mats[mid] -= q;
      addItemToInventory(r.result, r.qty || 1);
      sfx.chest();
      toast(`Crafted ${ITEMS[r.result].name}!`);
      log(`Crafted ${r.qty > 1 ? r.qty + "× " : ""}${ITEMS[r.result].name} at the Shrine Forge.`, "loot");
      persist();
      renderAll();
    };
  });
  $("#btn-sync-arcade").onclick = () => {
    try {
      const arc = Number(JSON.parse(localStorage.getItem("kitsuneArcade.koban") || "0"));
      if (arc > 0 && !state.arcadeImported) {
        const bonus = Math.min(500, arc);
        state.gold += bonus;
        state.arcadeImported = 1;
        sfx.chest();
        toast(`Imported +${bonus} KBN from Kitsune Arcade!`);
        persist();
        renderAll();
      } else {
        toast(state.arcadeImported ? "Arcade bonus already synced." : "No Koban found in Kitsune Arcade yet.");
      }
    } catch { toast("No Arcade save detected."); }
  };
}

// ---------- Bestiary View ----------
let bestiaryFilter = "all";
function renderBestiary() {
  const all = Object.values(ENEMIES);
  const seenCount = all.filter((e) => state.bestiary[e.id]?.seen > 0).length;
  const list = all.filter((e) => {
    if (bestiaryFilter === "all") return true;
    if (bestiaryFilter === "boss") return !!e.boss;
    return e.weak === bestiaryFilter;
  });
  $("#view-bestiary").innerHTML = `
    <div class="view-head">
      <div><span class="eyebrow">SPIRIT COMPENDIUM</span><h2>Bestiary (${seenCount}/${all.length} Discovered)</h2></div>
    </div>
    <div class="sub-tabs" role="tablist" aria-label="Filter bestiary">
      ${[["all", "All"], ["boss", "Bosses"], ["fire", "Fire Weak"], ["water", "Water Weak"], ["wind", "Wind Weak"], ["spirit", "Spirit Weak"]].map(([id, label]) =>
        `<button class="sub-tab-btn ${bestiaryFilter === id ? "active" : ""}" type="button" data-bf="${id}">${label}</button>`
      ).join("")}
    </div>
    <div class="grid-cards">
      ${list.map((e) => {
        const rec = state.bestiary[e.id];
        if (!rec) {
          return `<div class="item-card" style="opacity:.45;"><div class="item-head"><span class="item-title">???</span><span class="rarity-tag">Unseen</span></div><p class="item-desc">Explore ${esc(getRealm(e.realm).name)} to record this spirit.</p></div>`;
        }
        return `
          <div class="item-card ${e.boss ? "mythic" : ""}">
            <div class="item-head"><span class="item-title">${e.icon} ${esc(e.name)}</span><span class="rarity-tag ${e.boss ? "mythic" : "rare"}">Weak: ${e.weak}</span></div>
            <div class="item-stats">HP ${e.hp} · ATK ${e.atk} · DEF ${e.def}</div>
            <p class="item-desc">Defeated: ${rec.defeated} · Reward: ${e.xp} XP / ${e.gold} KBN</p>
          </div>
        `;
      }).join("")}
    </div>
  `;
  $$("[data-bf]").forEach((b) => { b.onclick = () => { bestiaryFilter = b.dataset.bf; renderBestiary(); }; });
}

// ---------- Eclipse Pagoda (Endless Trials) ----------
function renderTrials() {
  const floor = state.pagoda.floor || 1;
  const best = state.pagoda.best || 0;
  const isBossFloor = floor % 5 === 0;
  const pool = isBossFloor
    ? Object.values(ENEMIES).filter((e) => e.boss).map((e) => e.id)
    : Object.values(ENEMIES).filter((e) => !e.boss).map((e) => e.id);
  const nextScale = Math.round((1 + (floor - 1) * 0.22) * 100);
  const rewScale = Math.round((1 + (floor - 1) * 0.25) * 100);

  $("#view-trials").innerHTML = `
    <div class="view-head">
      <div><span class="eyebrow">ENDLESS SHRINE TRIALS</span><h2>Eclipse Pagoda</h2></div>
      <div class="hud-chip gold"><span class="hud-label">BEST</span><strong>Floor ${best}</strong></div>
    </div>
    <div class="pagoda-hero">
      <div>
        <span class="eyebrow">${isBossFloor ? "GUARDIAN FLOOR" : "ASCENDING TRIAL"}</span>
        <h3>Floor ${floor} ${isBossFloor ? "— Boss Guardian" : "— Spirit Chamber"}</h3>
        <p class="muted" style="margin:0;max-width:460px;">
          Enemies scale to <strong>${nextScale}%</strong> strength with <strong>${rewScale}%</strong> XP, Koban, and material rewards. Every 5th floor spawns a Realm Boss!
        </p>
      </div>
      <div class="pagoda-floor-num">F${floor}</div>
    </div>
    <div class="grid-2">
      <div class="panel">
        <h3>Challenge</h3>
        <p class="item-desc" style="margin-bottom:14px;">Climb from your current floor or reset to Floor 1 to farm early materials and Burst charge.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn-primary lg" type="button" id="btn-pagoda-fight">Enter Floor ${floor}</button>
          <button class="btn-ghost" type="button" id="btn-pagoda-reset" ${floor <= 1 ? "disabled" : ""}>Reset to F1</button>
        </div>
      </div>
      <div class="panel">
        <h3>Chronicle Standing</h3>
        <div class="derived-grid">
          <div class="derived-box"><span>DIFFICULTY</span><b style="font-size:13px;">${esc((DIFF_CONFIG[state.difficulty] || DIFF_CONFIG.standard).label)}</b></div>
          <div class="derived-box"><span>CYCLE</span><b>NG+${state.ngPlus || 0}</b></div>
          <div class="derived-box"><span>BEST FLOOR</span><b>${best}</b></div>
        </div>
      </div>
    </div>
    <h3 style="font-family:var(--font-mono);font-size:12px;color:var(--ink-faint);text-transform:uppercase;margin:18px 0 10px;">Boss Rematch Hall</h3>
    <div class="grid-cards">
      ${Object.values(ENEMIES).filter((e) => e.boss).map((b) => {
        const beaten = !!state.defeatedBosses[b.id];
        const dropName = b.drops?.[0] ? (ITEMS[b.drops[0].id]?.name || b.drops[0].id) : "—";
        return `
          <div class="item-card mythic">
            <div class="item-head"><span class="item-title">${b.icon} ${esc(b.name)}</span><span class="rarity-tag mythic">${beaten ? "Cleared" : "Boss"}</span></div>
            <div class="item-stats">HP ${b.hp} · Weak: ${b.weak.toUpperCase()}</div>
            <p class="item-desc">Drop: ${esc(dropName)}</p>
            <div class="item-foot">
              <span class="muted mono" style="font-size:11px;">${b.xp} XP · ${b.gold} KBN</span>
              <button class="btn-primary" type="button" data-rematch="${b.id}">Challenge</button>
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;
  $$("[data-rematch]").forEach((btn) => {
    btn.onclick = () => startCombat(btn.dataset.rematch);
  });
  $("#btn-pagoda-fight").onclick = () => {
    const eid = pool[rand(0, pool.length - 1)];
    startCombat(eid, { pagodaFloor: floor });
  };
  $("#btn-pagoda-reset").onclick = () => {
    state.pagoda.floor = 1;
    persist();
    renderTrials();
  };
}

// ---------- Modal ----------
function openModal(title, html) {
  $("#modal-title").textContent = title;
  $("#modal-body").innerHTML = html;
  $("#modal-backdrop").hidden = false;
}
function closeModal() {
  $("#modal-backdrop").hidden = true;
}

// ---------- Events ----------
function wireEvents() {
  $("#btn-continue").onclick = () => {
    state = loadSave();
    if (state) { sfx.gate(); startGame(); }
  };
  $("#audio-toggle").onclick = (e) => {
    const next = !isAudioEnabled();
    setAudioEnabled(next);
    e.currentTarget.setAttribute("aria-pressed", String(next));
  };
  $$(".tab-btn").forEach((b) => { b.onclick = () => switchTab(b.dataset.tab); });
  $$("[data-move]").forEach((b) => {
    b.onclick = () => {
      const [dx, dy] = b.dataset.move.split(",").map(Number);
      movePlayer(dx, dy);
    };
  });
  $("#btn-wait").onclick = () => {
    const r = getRealm();
    handleTile(r.map[state.pos.y][state.pos.x], state.pos.x, state.pos.y, true);
  };
  $("#btn-camp").onclick = restAtShrine;
  $("#realm-select").onchange = (e) => travelTo(e.target.value);
  $("#btn-hunt").onclick = () => {
    const r = getRealm();
    if (!r.enemies.length) return;
    startCombat(r.enemies[rand(0, r.enemies.length - 1)]);
  };

  // Combat buttons
  $("#btn-elem-guide").onclick = () => {
    openModal("Elemental Reaction Guide", `
      <div class="passive-item"><strong>Steam Melt</strong> <span class="muted">· Fire on CHILL</span><div class="muted">+35% bonus damage &amp; clears Chill.</div></div>
      <div class="passive-item"><strong>Vaporize</strong> <span class="muted">· Water on BURN</span><div class="muted">+35% bonus damage &amp; clears Burn.</div></div>
      <div class="passive-item"><strong>Spiral Spread</strong> <span class="muted">· Wind on any status</span><div class="muted">+25% bonus damage.</div></div>
      <div class="passive-item"><strong>Eclipse Shatter</strong> <span class="muted">· Spirit on any status</span><div class="muted">+30% bonus damage &amp; +12% Burst charge.</div></div>
      <p style="margin:4px 0 0;font-size:12px;" class="muted">Chain victories without fleeing to build a <strong>Shrine Streak</strong> up to <strong>×1.5</strong> XP &amp; Koban.</p>
      <div class="modal-actions"><button class="btn-primary" id="m-ok">Got it</button></div>
    `);
    $("#m-ok").onclick = closeModal;
  };
  $("#btn-auto-battle").onclick = () => {
    autoBattle = !autoBattle;
    syncAutoBtn();
    if (autoBattle && combat && !combat.over) scheduleAutoTurn();
    else stopAutoBattle();
  };
  $$("#combat-actions .act-btn").forEach((b) => {
    b.onclick = () => {
      if (!combat || combat.over) return;
      const act = b.dataset.act;
      if (act === "attack") {
        const d = getDerived();
        state.sp = Math.min(d.maxSp, state.sp + 8);
        dealToEnemy(d.atk, "physical", 0, "Attack");
        finishPlayerAction();
      } else if (act === "skills") {
        combat.drawer = combat.drawer === "skills" ? null : "skills";
        renderCombat();
      } else if (act === "items") {
        combat.drawer = combat.drawer === "items" ? null : "items";
        renderCombat();
      } else if (act === "guard") {
        const d = getDerived();
        state.sp = Math.min(d.maxSp, state.sp + 20);
        if ((state.classId === "blade" && state.level >= 4) || (state.classId === "tim" && state.level >= 4) || (state.classId === "kevin" && state.level >= 2) || (state.classId === "war" && state.level >= 4)) {
          const h = Math.round(d.maxHp * 0.12);
          state.hp = Math.min(d.maxHp, state.hp + h);
          log(`Guard Passive restored ${h} HP!`, "heal");
        }
        combat.heroStatuses.guard = 1;
        sfx.guard();
        log("Braced in Guard stance (-50% damage, +20 SP).", "normal");
        finishPlayerAction();
      } else if (act === "burst") {
        useBurst();
      } else if (act === "flee") {
        if (combat.enemy.boss) { toast("Cannot flee from a Realm Boss!"); return; }
        const chance = clamp(0.45 + (getDerived().spd - combat.enemy.spd) * 0.04, 0.25, 0.9);
        if (Math.random() < chance) {
          combat = null;
          state.streak = 0;
          log("Successfully fled the battle! (Streak reset.)", "normal");
          switchTab("explore");
        } else {
          log("Failed to escape!", "combat");
          finishPlayerAction();
        }
      }
    };
  });

  // Save / Export modal
  $("#btn-save-menu").onclick = () => {
    const canNgPlus = !!state.defeatedBosses?.sovereign;
    openModal("Chronicle Save & Settings", `
      <div>
        <div class="eyebrow" style="margin-bottom:6px;">Difficulty</div>
        <div class="diff-row">
          ${Object.entries(DIFF_CONFIG).map(([id, cfg]) => `<button class="diff-btn ${state.difficulty === id ? "active" : ""}" type="button" data-diff="${id}">${esc(cfg.label)}</button>`).join("")}
        </div>
      </div>
      ${canNgPlus ? `
        <div class="panel" style="padding:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <div><strong>New Game+ (Cycle ${(state.ngPlus || 0) + 1})</strong><div class="muted" style="font-size:11.5px;">Reset realms &amp; bosses with stronger scaling. Keep level, gear, forged ranks &amp; titles!</div></div>
            <button class="btn-primary gold" type="button" id="m-ngplus">Begin NG+</button>
          </div>
        </div>
      ` : ""}
      <p style="margin:0;">Auto-stored in your browser under <code>${SAVE_KEY}</code>. Paste a backup JSON below to restore.</p>
      <textarea class="save-area" id="save-json">${esc(JSON.stringify(state))}</textarea>
      <div class="modal-actions">
        <button class="btn-ghost" id="m-import">Import JSON</button>
        <button class="btn-ghost" id="m-copy">Copy JSON</button>
        <button class="btn-ghost" id="m-reset" style="color:var(--danger);">New Game</button>
        <button class="btn-primary" id="m-ok">Done</button>
      </div>
    `);
    $("#m-import").onclick = () => {
      try {
        const parsed = JSON.parse($("#save-json").value);
        if (!parsed || !parsed.classId || !CLASSES[parsed.classId]) throw new Error("Invalid save");
        state = ensureSaveDefaults(parsed);
        persist();
        closeModal();
        toast("Save JSON imported!");
        renderAll();
      } catch {
        toast("Could not parse valid Kitsune Quest save JSON.");
      }
    };
    $$("[data-diff]").forEach((b) => {
      b.onclick = () => {
        state.difficulty = b.dataset.diff;
        $$("[data-diff]").forEach((x) => x.classList.toggle("active", x.dataset.diff === state.difficulty));
        persist();
        toast(`Difficulty set to ${DIFF_CONFIG[state.difficulty].label}`);
      };
    });
    if ($("#m-ngplus")) {
      $("#m-ngplus").onclick = () => {
        state.ngPlus = (state.ngPlus || 0) + 1;
        state.realmId = "shrine";
        state.pos = { x: 4, y: 5 };
        state.unlockedRealms = ["shrine", "grove"];
        state.defeatedBosses = {};
        state.openedChests = {};
        state.talkedNpcs = {};
        state.visitedTiles = {};
        state.questProg = {};
        state.questClaimed = {};
        const d = getDerived();
        state.hp = d.maxHp;
        state.sp = d.maxSp;
        revealAround(state, "shrine", 4, 5);
        log(`Began New Game+ Cycle ${state.ngPlus}! Realms & bosses renewed.`, "quest");
        sfx.levelUp();
        persist();
        closeModal();
        switchTab("explore");
      };
    }
    $("#m-copy").onclick = () => { navigator.clipboard?.writeText(JSON.stringify(state)); toast("Save JSON copied!"); };
    $("#m-reset").onclick = () => {
      if (confirm("Reset your Kitsune Quest chronicle and return to class selection?")) {
        localStorage.removeItem(SAVE_KEY);
        state = null;
        combat = null;
        closeModal();
        $("#game-shell").hidden = true;
        $("#header-hud").hidden = true;
        $("#title-screen").hidden = false;
        renderTitle();
      }
    };
    $("#m-ok").onclick = closeModal;
  };

  $("#modal-close").onclick = closeModal;
  $("#modal-backdrop").onclick = (e) => { if (e.target.id === "modal-backdrop") closeModal(); };

  window.addEventListener("keydown", (e) => {
    if (!state || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.matches("input, textarea, select") || e.target.id === "kitsune-os-dock-host") return;
    if (combat && !combat.over) {
      const keyMap = { "1": "attack", "2": "skills", "3": "items", "4": "guard", "5": "burst", "6": "flee" };
      const act = keyMap[e.key];
      if (act) {
        const btn = $(`#combat-actions .act-btn[data-act="${act}"]`);
        if (btn && !btn.disabled) btn.click();
      }
      return;
    }
    if (activeTab !== "explore") return;
    const map = { ArrowUp: [0, -1], w: [0, -1], W: [0, -1], ArrowDown: [0, 1], s: [0, 1], S: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0], ArrowRight: [1, 0], d: [1, 0], D: [1, 0] };
    if (map[e.key]) {
      e.preventDefault();
      movePlayer(map[e.key][0], map[e.key][1]);
    }
  });
}

wireEvents();
renderTitle();
