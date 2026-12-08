// Sunken Vaults: 10-floor tactical roguelite expedition for Foxfire Kingdom.
import { K_VAULT_ENEMIES, K_VAULT_BOSSES } from "./kingdomdata.js";

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function openVaultExpedition(panelEl, k, api, onUpdate) {
  const hasBlades = !!k.tech?.vault_blades;
  const maxHp = 90 + (k.vaultLv || 1) * 12 + (hasBlades ? 30 : 0);
  const maxMp = 24 + (k.vaultLv || 1) * 3;
  const baseAtk = 14 + (k.vaultLv || 1) * 3 + (hasBlades ? 8 : 0);

  const run = {
    floor: 1,
    hp: maxHp,
    maxHp,
    mp: maxMp,
    maxMp,
    atk: baseAtk,
    shield: 0,
    potions: 2,
    loot: { mon: 0, crystal: 0, essence: 0, shards: 0, relics: [] },
    phase: "choose", // choose | battle | victory | defeat
    enemy: null,
    stunned: false,
    log: ["You descend into the Sunken Vaults. Ancient foxfire flickers along the stone halls."],
  };

  const pushLog = (msg) => {
    run.log.unshift(msg);
    if (run.log.length > 6) run.log.length = 6;
  };

  function startBattle(isBoss) {
    const scale = 1 + (run.floor - 1) * 0.16;
    if (isBoss && K_VAULT_BOSSES[run.floor]) {
      const b = K_VAULT_BOSSES[run.floor];
      run.enemy = { ...b, maxHp: b.hp, boss: true };
      pushLog(`⚠️ Floor ${run.floor} Boss appears: ${b.icon} ${b.name}!`);
    } else {
      const base = K_VAULT_ENEMIES[Math.min(K_VAULT_ENEMIES.length - 1, Math.floor((run.floor - 1) / 2) + Math.floor(Math.random() * 2))];
      const hp = Math.round(base.hp * scale);
      run.enemy = { ...base, hp, maxHp: hp, atk: Math.round(base.atk * scale), boss: false };
      pushLog(`A wild ${run.enemy.icon} ${run.enemy.name} blocks the corridor!`);
    }
    run.phase = "battle";
    run.stunned = false;
    render();
  }

  function advanceFloor() {
    if (run.floor > (k.vaultBest || 0)) {
      k.vaultBest = run.floor;
    }
    if (run.floor >= 10) {
      run.phase = "victory";
      bankLoot();
      pushLog("🏆 You conquered all 10 floors of the Sunken Vaults!");
      render();
      return;
    }
    run.floor++;
    run.mp = Math.min(run.maxMp, run.mp + 6);
    run.phase = "choose";
    render();
  }

  function bankLoot() {
    api.addMon(run.loot.mon);
    k.res.crystal = (k.res.crystal || 0) + run.loot.crystal;
    k.res.essence = (k.res.essence || 0) + run.loot.essence;
    k.res.shards = (k.res.shards || 0) + run.loot.shards;
    k.relics ||= {};
    for (const r of run.loot.relics) k.relics[r] = (k.relics[r] || 0) + 1;
    k.vaultLv = Math.min(10, (k.vaultLv || 1) + (run.floor >= 4 ? 1 : 0));
    api.save();
    onUpdate?.();
  }

  function enemyTurn() {
    if (!run.enemy || run.enemy.hp <= 0) return;
    if (run.stunned) {
      run.stunned = false;
      pushLog(`${run.enemy.icon} ${run.enemy.name} is stunned and misses its turn!`);
      return;
    }
    const raw = Math.max(2, run.enemy.atk + Math.floor(Math.random() * 4) - 1);
    const blocked = Math.min(run.shield, raw);
    run.shield = Math.max(0, run.shield - raw);
    const dmg = raw - blocked;
    run.hp = Math.max(0, run.hp - dmg);
    pushLog(`${run.enemy.icon} ${run.enemy.name} strikes for ${dmg} dmg${blocked ? ` (${blocked} blocked)` : ""}!`);
    if (run.hp <= 0) {
      run.phase = "defeat";
      // Keep half of collected loot on retreat/defeat
      run.loot.mon = Math.floor(run.loot.mon * 0.5);
      run.loot.crystal = Math.floor(run.loot.crystal * 0.5);
      run.loot.essence = Math.floor(run.loot.essence * 0.5);
      bankLoot();
      pushLog("You retreat to Lantern Harbor with half your gathered spoils.");
    }
  }

  function winBattle() {
    const e = run.enemy;
    run.loot.mon += e.mon;
    run.loot.crystal += 4 + run.floor * 2;
    run.loot.essence += 5 + run.floor * 2;
    if (e.boss) {
      run.loot.shards += e.shards || 1;
      if (e.relic) run.loot.relics.push(e.relic);
      pushLog(`✨ Defeated ${e.name}! +${e.mon} Mon, +${e.shards} Aether Shard(s), Relic: ${e.relic}!`);
    } else {
      pushLog(`✨ Defeated ${e.name}! +${e.mon} Mon, +${4 + run.floor * 2} Crystal.`);
    }
    api.ping("done");
    run.enemy = null;
    advanceFloor();
  }

  function playerAction(act) {
    if (run.phase !== "battle" || !run.enemy) return;
    const e = run.enemy;
    if (act === "slash") {
      const dmg = Math.max(3, run.atk - e.def + Math.floor(Math.random() * 5));
      e.hp = Math.max(0, e.hp - dmg);
      run.mp = Math.min(run.maxMp, run.mp + 2);
      pushLog(`🦊 Foxfire Slash hits ${e.name} for ${dmg} dmg! (+2 MP)`);
    } else if (act === "ward") {
      if (run.mp < 4) return;
      run.mp -= 4;
      const heal = Math.round(run.maxHp * 0.22);
      run.hp = Math.min(run.maxHp, run.hp + heal);
      run.shield += 14 + run.floor * 2;
      pushLog(`🛡️ Spirit Ward restores ${heal} HP and grants +${14 + run.floor * 2} Shield!`);
    } else if (act === "bolt") {
      if (run.mp < 6) return;
      run.mp -= 6;
      const dmg = Math.round(run.atk * 1.45) + Math.floor(Math.random() * 5);
      e.hp = Math.max(0, e.hp - dmg);
      if (Math.random() < 0.45) run.stunned = true;
      pushLog(`⚡ Chrono-Bolt pierces ${e.name} for ${dmg} dmg${run.stunned ? " & STUNS!" : "!"}`);
    } else if (act === "nova") {
      if (run.mp < 10) return;
      run.mp -= 10;
      const dmg = Math.round(run.atk * 2.2) + Math.floor(Math.random() * 8);
      e.hp = Math.max(0, e.hp - dmg);
      pushLog(`🔥 Lantern Nova blasts ${e.name} for ${dmg} dmg!`);
    } else if (act === "potion") {
      if (run.potions <= 0) return;
      run.potions--;
      const heal = Math.round(run.maxHp * 0.45);
      run.hp = Math.min(run.maxHp, run.hp + heal);
      pushLog(`🧪 Saffron Elixir restores ${heal} HP!`);
    }

    if (e.hp <= 0) {
      winBattle();
    } else {
      enemyTurn();
      render();
    }
  }

  function chooseRoom(kind) {
    if (run.phase !== "choose") return;
    if (kind === "boss") {
      startBattle(true);
    } else if (kind === "battle") {
      startBattle(false);
    } else if (kind === "chest") {
      const mon = 25 + run.floor * 12;
      const cry = 6 + run.floor * 3;
      run.loot.mon += mon;
      run.loot.crystal += cry;
      if (Math.random() < 0.35) {
        run.loot.shards += 1;
        pushLog(`🎁 Ancient Chest! +${mon} Mon, +${cry} Crystal, and +1 Aether Shard!`);
      } else {
        pushLog(`🎁 Ancient Chest! +${mon} Mon and +${cry} Crystal.`);
      }
      api.ping("done");
      advanceFloor();
    } else if (kind === "shrine") {
      const heal = Math.round(run.maxHp * 0.4);
      run.hp = Math.min(run.maxHp, run.hp + heal);
      run.mp = run.maxMp;
      run.atk += 2;
      pushLog(`⛩️ Spirit Shrine! Restored ${heal} HP, full MP, and +2 Attack for this run.`);
      api.ping("blip");
      advanceFloor();
    } else if (kind === "extract") {
      bankLoot();
      pushLog("🚪 Extracted safely with all gathered treasure!");
      panelEl.hidden = true;
      panelEl.innerHTML = "";
    }
  }

  function render() {
    const isBossFloor = !!K_VAULT_BOSSES[run.floor];
    panelEl.hidden = false;
    panelEl.innerHTML = `
      <div class="kd-modal">
        <div class="kd-mhead">
          <div>
            <h3>🏛️ The Sunken Vaults — Floor ${run.floor}/10</h3>
            <p class="kd-sub">Highest Cleared: Floor ${k.vaultBest || 0} · Vault Rank Lv.${k.vaultLv || 1}</p>
          </div>
          <button type="button" class="kd-x" id="kv-close">✕</button>
        </div>
        <div class="kv-stats">
          <span>❤️ HP <b>${run.hp}/${run.maxHp}</b></span>
          <span>💧 MP <b>${run.mp}/${run.maxMp}</b></span>
          <span>🛡️ Shield <b>${run.shield}</b></span>
          <span>⚔️ ATK <b>${run.atk}</b></span>
          <span>🧪 Elixirs <b>${run.potions}</b></span>
        </div>
        <div class="kv-loot">
          Spoils: 🪙 ${run.loot.mon} · 💎 ${run.loot.crystal} · ✨ ${run.loot.essence} · 🔮 ${run.loot.shards} Shards
        </div>
        ${run.phase === "choose" ? `
          <div class="kv-rooms">
            ${isBossFloor ? `
              <button type="button" class="kv-room kv-boss" data-r="boss">
                <strong>${K_VAULT_BOSSES[run.floor].icon} Challenge Boss: ${esc(K_VAULT_BOSSES[run.floor].name)}</strong>
                <span>High danger · Drops Aether Shards & Relic!</span>
              </button>
            ` : `
              <button type="button" class="kv-room" data-r="battle">
                <strong>⚔️ Guardian Chamber</strong>
                <span>Fight a vault guardian for Mon, Crystal & Essence.</span>
              </button>
              <button type="button" class="kv-room" data-r="chest">
                <strong>🎁 Sealed Treasury</strong>
                <span>Loot Mon, Crystal & chance for an Aether Shard.</span>
              </button>
              <button type="button" class="kv-room" data-r="shrine">
                <strong>⛩️ Foxfire Shrine</strong>
                <span>Heal 40% HP, full MP & gain +2 Attack this run.</span>
              </button>
            `}
            <button type="button" class="kv-room kv-exit" data-r="extract">
              <strong>🚪 Extract to Kingdom</strong>
              <span>Bank all spoils safely right now.</span>
            </button>
          </div>
        ` : run.phase === "battle" && run.enemy ? `
          <div class="kv-arena">
            <div class="kv-foe">
              <div class="kv-foe-ic">${run.enemy.icon}</div>
              <div>
                <strong>${esc(run.enemy.name)}</strong>
                <div class="kv-bar"><i style="width:${Math.max(0, Math.round((run.enemy.hp / run.enemy.maxHp) * 100))}%"></i></div>
                <span>HP ${run.enemy.hp}/${run.enemy.maxHp} · ATK ${run.enemy.atk} · DEF ${run.enemy.def}</span>
              </div>
            </div>
            <div class="kv-acts">
              <button type="button" data-a="slash">🦊 Foxfire Slash<small>0 MP · +2 MP</small></button>
              <button type="button" data-a="ward" ${run.mp < 4 ? "disabled" : ""}>🛡️ Spirit Ward<small>4 MP · Heal & Shield</small></button>
              <button type="button" data-a="bolt" ${run.mp < 6 ? "disabled" : ""}>⚡ Chrono-Bolt<small>6 MP · Pierce & Stun</small></button>
              <button type="button" data-a="nova" ${run.mp < 10 ? "disabled" : ""}>🔥 Lantern Nova<small>10 MP · Huge DMG</small></button>
              <button type="button" data-a="potion" ${run.potions <= 0 ? "disabled" : ""}>🧪 Elixir (${run.potions})<small>Heal 45% HP</small></button>
            </div>
          </div>
        ` : `
          <div class="kv-end">
            <h4>${run.phase === "victory" ? "🏆 Vault Conquered!" : "💫 Expedition Ended"}</h4>
            <p>Banked 🪙 ${run.loot.mon} Mon, 💎 ${run.loot.crystal} Crystal, ✨ ${run.loot.essence} Essence, 🔮 ${run.loot.shards} Aether Shards.</p>
            <button type="button" class="kd-btn" id="kv-done">Return to Kingdom</button>
          </div>
        `}
        <div class="kv-log">${run.log.map((l) => `<p>${esc(l)}</p>`).join("")}</div>
      </div>
    `;
    panelEl.querySelector("#kv-close")?.addEventListener("click", () => {
      if (run.phase === "choose" && (run.loot.mon || run.loot.crystal || run.loot.shards)) bankLoot();
      panelEl.hidden = true;
      panelEl.innerHTML = "";
    });
    panelEl.querySelector("#kv-done")?.addEventListener("click", () => {
      panelEl.hidden = true;
      panelEl.innerHTML = "";
    });
    panelEl.querySelectorAll("[data-r]").forEach((b) => b.addEventListener("click", () => chooseRoom(b.dataset.r)));
    panelEl.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("click", () => playerAction(b.dataset.a)));
  }

  render();
}
