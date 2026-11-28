// Cyber Monday Neon Bazaar (#cybermonday): Lightning Flash Deals, Packet-Drop Synthwave Arcade,
// Price-Slasher Reflex Grid, Holo-Crate Gacha, Promo Code & Cipher Breaker, Reading Cashback, and 10 Synced Cyber Cosmetics.
import { $, $$, esc, toast, today } from "../util.js";
import { setCrumbs } from "../main.js";
import { kvGet, kvSet } from "../store.js";

const STORE_KEY = "kitsune.cybermonday.v1";

export const CYBER_DEALS = [
  { id: "foxfire_chest",  name: "Foxfire Mega-Chest",         icon: "🪙", was: 160, cost: 35,  desc: "Instantly deposits +250 Mon into your Kitsune World purse.", apply: (w) => { w.mon = (w.mon || 0) + 250; } },
  { id: "nexus_motes",    name: "Astral Nexus Mote Core",     icon: "✨", was: 190, cost: 40,  desc: "Grants +80 Astral Motes for Star-Forge Relics & Nine-Tail Zodiac.", apply: (w) => { (w.nexus ||= {}).motes = (w.nexus.motes || 0) + 80; } },
  { id: "angler_pack",    name: "Quantum Tacklebox",          icon: "🎣", was: 140, cost: 30,  desc: "Grants +12 Lucky Ripples (1.6× fishing reel bar) & +100 World Mon.", apply: (w) => { w.luck = (w.luck || 0) + 12; w.mon = (w.mon || 0) + 100; } },
  { id: "moonwake_vip",   name: "Moonwake Resort VIP Pass",   icon: "🐚", was: 220, cost: 45,  desc: "Adds +500 Shells & +40 Diamonds to your Moonwake Bay resort wallet.", apply: (w) => { const b = (w.bay ||= {}); b.shells = (b.shells ?? 150) + 500; b.gems = (b.gems || 0) + 40; } },
  { id: "world2_care",    name: "World 2 Canopy Care-Pack",   icon: "🌠", was: 240, cost: 50,  desc: "Packs 3× Terminus Seals, 3× Star-Amber, 3× Horizon Prisms & +150 Mon.", apply: (w) => { const bag = ((w.world2 ||= {}).bag ||= {}); bag.sovereignkey = (bag.sovereignkey || 0) + 3; bag.staramber = (bag.staramber || 0) + 3; bag.horizonshard = (bag.horizonshard || 0) + 3; w.mon = (w.mon || 0) + 150; } },
  { id: "siege_wards",    name: "Night Siege Ward Crate",     icon: "🛡️", was: 180, cost: 38,  desc: "Delivers +4 Ward Shards for Night Siege towers & +120 World Mon.", apply: (w) => { (w.siege ||= {}).shards = (w.siege.shards || 0) + 4; w.mon = (w.mon || 0) + 120; } },
  { id: "sky_deep_pack",  name: "Skyward & Abyss Bundle",     icon: "🚀", was: 210, cost: 44,  desc: "Grants +18 Sky Shards (Skyward Isles) & +18 Abyssal Pearls (Sunken Deep).", apply: (w) => { (w.sky ||= {}).shards = (w.sky.shards || 0) + 18; (w.deep ||= {}).pearls = (w.deep.pearls || 0) + 18; } },
  { id: "forager_bulk",   name: "Artisan Bulk Supply Crate",  icon: "💎", was: 200, cost: 42,  desc: "Adds 5× Gold, 5× Emerald, 5× Pearl & 5× Honey to your World 1 Bag.", apply: (w) => { const bag = ((w.x2 ||= {}).bag ||= {}); for (const k of ["gold", "emerald", "pearl", "honey"]) bag[k] = (bag[k] || 0) + 5; } },
  { id: "w2_overclock",   name: "Astral Rank Overclock",      icon: "⚡", was: 250, cost: 55,  desc: "Grants +350 World 2 XP & +180 Mon for climbing Astral Ranks.", apply: (w) => { const w2 = (w.world2 ||= {}); w2.xp = (w2.xp || 0) + 350; w.mon = (w.mon || 0) + 180; } },
  { id: "doorbuster_9",   name: "Nine-Tail Doorbuster Vault", icon: "👑", was: 500, cost: 95,  desc: "Massive +650 World Mon + 1🎫 Doorbuster Voucher!", voucherBonus: 1, apply: (w) => { w.mon = (w.mon || 0) + 650; } },
];

export const CYBER_REWARDS = [
  ["cyber_visor",      "hat",  "Neon Cyber Visor",        "🕶️", 50,  "Cyan-magenta HUD visor worn across World 1 & World 2."],
  ["cyber_headset",    "hat",  "RGB Fox-Ear Headset",     "🎧", 75,  "Glowing synthwave headphones fitted for fox ears."],
  ["cyber_vr",         "hat",  "Neural VR Goggles",       "🥽", 95,  "Dual-lens holo-goggles tuned to the Astral Canopy."],
  ["cyber_holocrown",  "hat",  "Hologram Glitch Crown",   "👑", 115, "Floating neon-cyan diadem that hums at 60 Hz."],
  ["cyber_sovereign",  "hat",  "Cyber Sovereign Halo",    "💠", 160, "Nine-node prismatic halo crowning the Cyber Monday champion."],
  ["cyber_sign",       "furn", "90%-OFF Neon Wall Sign",  "🪧", 65,  "Buzzing magenta & cyan neon sign for your House or Villa."],
  ["cyber_pc",         "furn", "RGB Battlestation Desk",  "🖥️", 85,  "Triple-monitor foxfire rig with mechanical keys."],
  ["cyber_cabinet",    "furn", "Neon Arcade Cabinet",     "🕹️", 95,  "Full-size synthwave cabinet running Packet-Drop."],
  ["cyber_server",     "furn", "Foxfire Server Rack",     "🗄️", 110, "Liquid-cooled lantern server blinking in the dark."],
  ["cyber_drone",      "furn", "Courier Delivery Drone",  "🛸", 130, "Hovering quad-rotor parcel drone on a charging pad."],
];

const PROMO_CODES = {
  KITSUNE9:     { credits: 45, mon: 120, vouchers: 0, msg: "Nine Lanterns discount applied!" },
  CYBERFOX:     { credits: 60, mon: 150, vouchers: 1, msg: "VIP Cyber Fox Doorbuster unlocked!" },
  BLACKWOOD83:  { credits: 40, mon: 100, vouchers: 0, msg: "East Stairwell student discount verified!" },
  STARFALL60:   { credits: 55, mon: 160, vouchers: 0, msg: "Sixty Star-Bells Astral rebate credited!" },
  MOONWAKE:     { credits: 40, mon: 110, vouchers: 0, msg: "Moonwake Resort coastal coupon redeemed!" },
  THREE3SEC:    { credits: 45, mon: 115, vouchers: 0, msg: "Brask Clockwork 3-second flash deal!" },
  CUPCAKE:      { credits: 35, mon: 90,  vouchers: 0, msg: "Madison's Bestie Frosting promo accepted!" },
  DOORBUSTER90: { credits: 75, mon: 200, vouchers: 1, msg: "90%-OFF Mega Doorbuster code redeemed!" },
};

const CRATES = [
  { id: "byte",    name: "Neon Byte Pod",         icon: "🟦", cost: 25,  voucher: 0, desc: "Common–Epic World Mon, Lucky Ripples & Astral Motes." },
  { id: "quantum", name: "Quantum Holo-Crate",    icon: "🟪", cost: 65,  voucher: 0, desc: "High-yield World Mon, World 2 Relics, Diamonds & Epic odds." },
  { id: "vault",   name: "Cyber Sovereign Vault", icon: "🟨", cost: 140, voucher: 2, desc: "Guaranteed huge haul + chance at unowned Cyber Boutique cosmetics!" },
];

function secretCipherFor(dayStr) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < dayStr.length; i++) h = Math.imul(h ^ dayStr.charCodeAt(i), 16777619) >>> 0;
  const digits = [];
  const pool = ["1", "2", "3", "4", "5", "6"];
  while (digits.length < 4) {
    h = (Math.imul(h ^ (h >>> 13), 1274126177) + 19) >>> 0;
    const pick = pool[h % pool.length];
    if (!digits.includes(pick)) digits.push(pick);
  }
  return digits.join("");
}

function loadState() {
  try {
    return {
      credits: 65,
      vouchers: 1,
      saved: 0,
      dealsBought: {},
      owned: {},
      codesUsed: {},
      cratesOpened: 0,
      bestArcade: 0,
      bestSlasher: 0,
      rebateClaimed: 0,
      loginDay: "",
      cipherDay: "",
      cipherTries: [],
      cipherWon: false,
      ...JSON.parse(localStorage.getItem(STORE_KEY) || "{}"),
    };
  } catch {
    return {
      credits: 65, vouchers: 1, saved: 0, dealsBought: {}, owned: {}, codesUsed: {},
      cratesOpened: 0, bestArcade: 0, bestSlasher: 0, rebateClaimed: 0,
      loginDay: "", cipherDay: "", cipherTries: [], cipherWon: false,
    };
  }
}

function saveState(st) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch {}
}

export async function render(view) {
  setCrumbs([["Cyber Monday Event", "cybermonday"]]);
  const st = loadState();
  const dStr = today();
  if (st.cipherDay !== dStr) {
    st.cipherDay = dStr;
    st.cipherTries = [];
    st.cipherWon = false;
    saveState(st);
  }

  let tab = "deals";
  let raf = 0;
  let slashTimer = 0;
  let lastCrateMsg = "";

  const mutateWorld = async (fn) => {
    try {
      const w = (await kvGet("world", null)) || { mon: 0, hats: [], furn: {} };
      w.hats ||= [];
      w.furn ||= {};
      fn(w);
      await kvSet("world", w);
      return w;
    } catch {
      return { mon: 0, hats: [], furn: {} };
    }
  };

  const cleanup = () => {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (slashTimer) { clearInterval(slashTimer); slashTimer = 0; }
  };

  const paint = async () => {
    cleanup();
    const worldSnap = (await kvGet("world", null)) || { mon: 0, hats: [], furn: {} };
    const statsSnap = (await kvGet("stats", { days: {}, finished: [] })) || { days: {}, finished: [] };
    if (!view.isConnected) return;

    const pagesRead = Object.values(statsSnap.days || {}).reduce((a, d) => a + (d.pages || 0), 0);
    const finishedCount = (statsSnap.finished || []).length;
    const totalRebate = Math.floor(pagesRead / 3) + finishedCount * 30;
    const dueRebate = Math.max(0, totalRebate - (st.rebateClaimed || 0));
    const ownedCount = CYBER_REWARDS.filter(([id, kind]) => st.owned[id] || (kind === "hat" ? worldSnap.hats?.includes(id) : (worldSnap.furn?.[id] || 0) > 0)).length;

    view.innerHTML = `
      <div class="page-head" style="border-bottom:1px solid rgba(0,240,255,.22);padding-bottom:12px">
        <div>
          <p class="eyebrow" style="color:#00f0ff;letter-spacing:.12em">⚡ NEON SEASONAL EVENT · UP TO 85% OFF</p>
          <h1 class="h1" style="background:linear-gradient(90deg,#00f0ff,#ff4fd8,#ffd84d);-webkit-background-clip:text;-webkit-text-fill-color:transparent">Cyber Monday Neon Bazaar</h1>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <span class="pill" style="border-color:#00f0ff;background:rgba(0,240,255,.1)">⚡ Cyber Credits: <strong id="cm-cred">${st.credits}</strong></span>
          <span class="pill" style="border-color:#ff4fd8;background:rgba(255,79,216,.1)">🎫 Vouchers: <strong>${st.vouchers}</strong></span>
          <span class="pill" style="border-color:#ffd84d">🪙 World Mon: <strong>${worldSnap.mon || 0}</strong></span>
          <a class="btn btn-sm" href="#world">World 1</a>
          <a class="btn btn-sm" href="#world/world2">World 2</a>
        </div>
      </div>

      <div class="chips" style="margin:14px 0">
        <button type="button" class="chip${tab === "deals" ? " on" : ""}" data-tab="deals">🔥 Flash Deals (${Object.keys(st.dealsBought).length}/${CYBER_DEALS.length})</button>
        <button type="button" class="chip${tab === "arcade" ? " on" : ""}" data-tab="arcade">🕹️ Packet-Drop (Best: ${st.bestArcade})</button>
        <button type="button" class="chip${tab === "slasher" ? " on" : ""}" data-tab="slasher">⚡ Price-Slasher (Best: ${st.bestSlasher})</button>
        <button type="button" class="chip${tab === "crates" ? " on" : ""}" data-tab="crates">📦 Holo-Crates (${st.cratesOpened})</button>
        <button type="button" class="chip${tab === "codes" ? " on" : ""}" data-tab="codes">🔐 Promo &amp; Cipher (${Object.keys(st.codesUsed).length}/${Object.keys(PROMO_CODES).length})</button>
        <button type="button" class="chip${tab === "rebate" ? " on" : ""}" data-tab="rebate">📚 Cashback &amp; Swap${dueRebate || st.loginDay !== dStr ? " •" : ""}</button>
        <button type="button" class="chip${tab === "shop" ? " on" : ""}" data-tab="shop">👑 Cyber Boutique (${ownedCount}/${CYBER_REWARDS.length})</button>
      </div>

      <div id="cm-body" class="settings"></div>
    `;

    $$("[data-tab]", view).forEach((b) => {
      b.onclick = () => { tab = b.dataset.tab; paint(); };
    });

    const body = $("#cm-body", view);

    if (tab === "deals") {
      body.innerHTML = `
        <div class="panel" style="border-color:rgba(0,240,255,.28)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <div>
              <h3 class="h3" style="margin:0">🔥 Doorbuster Flash Deals</h3>
              <p class="muted" style="margin:4px 0 0">Spend ⚡ Cyber Credits (or 1 🎫 Doorbuster Voucher for any deal!) to ship massive bundles directly to World 1 &amp; World 2. Total Saved: <strong>${st.saved} ⚡</strong></p>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(255px,1fr));gap:10px;margin-top:14px">
            ${CYBER_DEALS.map((d) => {
              const pct = Math.round((1 - d.cost / d.was) * 100);
              const bought = st.dealsBought[d.id] || 0;
              return `<article style="padding:12px;border-radius:12px;border:1px solid ${bought ? "#00f0ff" : "rgba(255,255,255,.16)"};background:rgba(14,18,38,.65);display:flex;flex-direction:column;gap:7px">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px">
                  <div style="display:flex;align-items:center;gap:8px">
                    <span style="font-size:28px">${d.icon}</span>
                    <div>
                      <strong>${esc(d.name)}</strong>
                      <small class="muted" style="display:block"><s style="opacity:.65">${d.was} ⚡</s> → <b style="color:#00f0ff">${d.cost} ⚡</b> ${bought ? `· Bought ${bought}×` : ""}</small>
                    </div>
                  </div>
                  <span class="pill" style="border-color:#ff4fd8;color:#ff9fe8;font-weight:800">-${pct}%</span>
                </div>
                <p class="muted" style="margin:0;font-size:13px">${esc(d.desc)}</p>
                <div style="display:flex;gap:6px;margin-top:auto;flex-wrap:wrap">
                  <button type="button" class="btn btn-sm btn-accent" data-deal="${d.id}" ${st.credits < d.cost ? "disabled" : ""}>Buy (${d.cost} ⚡)</button>
                  ${st.vouchers > 0 && !d.voucherBonus ? `<button type="button" class="btn btn-sm" data-vdeal="${d.id}">Use 1 🎫</button>` : ""}
                </div>
              </article>`;
            }).join("")}
          </div>
        </div>
      `;
      $$("[data-deal]", body).forEach((b) => {
        b.onclick = async () => {
          const d = CYBER_DEALS.find((x) => x.id === b.dataset.deal);
          if (!d || st.credits < d.cost) return;
          st.credits -= d.cost;
          st.saved += d.was - d.cost;
          if (d.voucherBonus) st.vouchers += d.voucherBonus;
          st.dealsBought[d.id] = (st.dealsBought[d.id] || 0) + 1;
          saveState(st);
          await mutateWorld(d.apply);
          toast(`⚡ Claimed ${d.name}! (Saved ${d.was - d.cost} ⚡)`);
          paint();
        };
      });
      $$("[data-vdeal]", body).forEach((b) => {
        b.onclick = async () => {
          const d = CYBER_DEALS.find((x) => x.id === b.dataset.vdeal);
          if (!d || st.vouchers < 1) return;
          st.vouchers--;
          st.saved += d.was;
          st.dealsBought[d.id] = (st.dealsBought[d.id] || 0) + 1;
          saveState(st);
          await mutateWorld(d.apply);
          toast(`🎫 Redeemed Voucher for ${d.name}!`);
          paint();
        };
      });
    } else if (tab === "arcade") {
      body.innerHTML = `
        <div class="panel" style="border-color:rgba(0,240,255,.3)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <div>
              <h3 class="h3" style="margin:0">🕹️ Packet-Drop Synthwave Arcade</h3>
              <p class="muted" style="margin:4px 0 0">Move with <strong>A / D</strong>, <strong>Arrow Keys</strong>, or drag/touch. Catch ⚡ Bytes (+1), 📦 Boxes (+3), 💎 90%-OFF Coupons (+5), and 🛡️ Shields — dodge 👾 Glitches!</p>
            </div>
            <button type="button" class="btn btn-accent" id="cm-run">Start 35s Cyber Run</button>
          </div>
          <canvas id="cm-canvas" width="760" height="360" style="width:100%;height:auto;border-radius:12px;background:#09081a;border:1px solid rgba(0,240,255,.35);display:block;touch-action:none"></canvas>
          <p class="muted" id="cm-hud" style="margin-top:8px">Score: 0 · Combo: 1× · Shield: OFF · Time: 35s</p>
        </div>
      `;
      const canvas = $("#cm-canvas", body);
      const g = canvas.getContext("2d");
      const hudEl = $("#cm-hud", body);
      let fx = 380, score = 0, combo = 1, shield = false, timeLeft = 35, active = false, items = [], spawnT = 0;
      const keys = new Set();

      const drawGrid = (now = 0) => {
        const grad = g.createLinearGradient(0, 0, 0, 360);
        grad.addColorStop(0, "#08061a");
        grad.addColorStop(0.7, "#160b36");
        grad.addColorStop(1, "#260d44");
        g.fillStyle = grad;
        g.fillRect(0, 0, 760, 360);
        // Neon sun
        g.fillStyle = "rgba(255,79,216,0.28)";
        g.beginPath(); g.arc(380, 260, 76, Math.PI, 0); g.fill();
        // Synthwave perspective floor
        g.strokeStyle = "rgba(0,240,255,0.28)";
        g.lineWidth = 1;
        for (let i = -8; i <= 8; i++) {
          g.beginPath(); g.moveTo(380 + i * 24, 260); g.lineTo(380 + i * 95, 360); g.stroke();
        }
        const off = (now / 28) % 20;
        for (let y = 260 + off; y < 360; y += 20) {
          g.beginPath(); g.moveTo(0, y); g.lineTo(760, y); g.stroke();
        }
      };

      const drawIdle = () => {
        drawGrid(0);
        g.fillStyle = "#00f0ff";
        g.font = "800 22px system-ui";
        g.textAlign = "center";
        g.fillText("Press 'Start 35s Cyber Run' to launch!", 380, 165);
        g.fillStyle = "#ffd84d";
        g.font = "600 14px system-ui";
        g.fillText("Every point earns ⚡ Cyber Credits + World Mon · Score 60+ wins +1 🎫 Voucher!", 380, 196);
      };
      drawIdle();

      const onKey = (e) => {
        if (!active) return;
        const k = e.key.toLowerCase();
        if (k === "a" || k === "arrowleft" || k === "d" || k === "arrowright") {
          e.preventDefault();
          if (e.type === "keydown") keys.add(k);
          else keys.delete(k);
        }
      };
      window.addEventListener("keydown", onKey);
      window.addEventListener("keyup", onKey);

      canvas.onpointermove = (e) => {
        if (!active) return;
        const r = canvas.getBoundingClientRect();
        fx = Math.max(32, Math.min(728, ((e.clientX - r.left) / r.width) * 760));
      };

      let last = performance.now();
      const loop = (now) => {
        if (!active || !canvas.isConnected) {
          window.removeEventListener("keydown", onKey);
          window.removeEventListener("keyup", onKey);
          return;
        }
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        timeLeft -= dt;

        if (keys.has("a") || keys.has("arrowleft")) fx -= 430 * dt;
        if (keys.has("d") || keys.has("arrowright")) fx += 430 * dt;
        fx = Math.max(32, Math.min(728, fx));

        if ((spawnT -= dt) <= 0) {
          spawnT = 0.28;
          const r = Math.random();
          const kind = r < 0.24 ? "glitch" : r < 0.32 ? "shield" : r < 0.44 ? "coupon" : r < 0.68 ? "box" : "byte";
          items.push({ x: 34 + Math.random() * 692, y: -20, vy: 165 + Math.random() * 155, kind });
        }

        drawGrid(now);

        // Draw Holo-Cart Fox
        g.fillStyle = shield ? "rgba(0,240,255,0.28)" : "rgba(255,79,216,0.2)";
        g.beginPath(); g.arc(fx, 312, 30, 0, 7); g.fill();
        if (shield) { g.strokeStyle = "#00f0ff"; g.lineWidth = 2.5; g.stroke(); }
        g.fillStyle = "#00f0ff";
        g.fillRect(fx - 24, 320, 48, 9);
        g.font = "28px system-ui";
        g.textAlign = "center";
        g.fillText("🦊", fx, 316);

        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i];
          it.y += it.vy * dt;
          g.font = "24px system-ui";
          g.textAlign = "center";
          const icon = it.kind === "glitch" ? "👾" : it.kind === "shield" ? "🛡️" : it.kind === "coupon" ? "💎" : it.kind === "box" ? "📦" : "⚡";
          g.fillText(icon, it.x, it.y);

          if (Math.hypot(it.x - fx, it.y - 310) < 34) {
            if (it.kind === "glitch") {
              if (shield) {
                shield = false;
              } else {
                combo = 1;
                score = Math.max(0, score - 4);
              }
            } else if (it.kind === "shield") {
              shield = true;
              score += 2;
            } else {
              const base = it.kind === "coupon" ? 5 : it.kind === "box" ? 3 : 1;
              score += base * Math.min(4, Math.floor(combo));
              combo = Math.min(5, combo + 0.35);
            }
            items.splice(i, 1);
            continue;
          }
          if (it.y > 375) items.splice(i, 1);
        }

        hudEl.textContent = `Score: ${score} · Combo: ${Math.min(4, Math.floor(combo))}× · Shield: ${shield ? "ACTIVE 🛡️" : "OFF"} · Time: ${Math.max(0, Math.ceil(timeLeft))}s`;

        if (timeLeft <= 0) {
          active = false;
          window.removeEventListener("keydown", onKey);
          window.removeEventListener("keyup", onKey);
          const credEarned = Math.max(8, Math.round(score * 0.55));
          const monEarned = Math.max(15, Math.round(score * 1.2));
          const gotVoucher = score >= 60 ? 1 : 0;
          st.credits += credEarned;
          st.vouchers += gotVoucher;
          if (score > st.bestArcade) st.bestArcade = score;
          saveState(st);
          mutateWorld((w) => { w.mon = (w.mon || 0) + monEarned; }).then(() => {
            toast(`🕹️ Run Complete! Score ${score} → +${credEarned} ⚡, +${monEarned} World Mon${gotVoucher ? " & +1 🎫 Voucher!" : "!"}`);
            paint();
          });
          return;
        }
        raf = requestAnimationFrame(loop);
      };

      $("#cm-run", body).onclick = () => {
        if (active) return;
        fx = 380; score = 0; combo = 1; shield = false; timeLeft = 35; items = []; spawnT = 0; active = true;
        last = performance.now();
        raf = requestAnimationFrame(loop);
      };
    } else if (tab === "slasher") {
      body.innerHTML = `
        <div class="panel" style="border-color:rgba(255,79,216,.3)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <div>
              <h3 class="h3" style="margin:0">⚡ Price-Slasher 25s Terminal Blitz</h3>
              <p class="muted" style="margin:4px 0 0">Click 🏷️ Price Tags (+2) &amp; 🎁 Doorbuster Gold Boxes (+5) to slash prices — avoid 💣 Scam Popups (-4)! Score 45+ wins a 🎫 Voucher!</p>
            </div>
            <button type="button" class="btn btn-accent" id="sl-start">Start 25s Blitz</button>
          </div>
          <p class="muted" id="sl-hud">Score: 0 · Time: 25s</p>
          <div id="sl-grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;max-width:560px;margin:12px auto">
            ${Array.from({ length: 12 }, (_, i) => `<button type="button" class="btn" data-cell="${i}" style="min-height:76px;font-size:26px;background:rgba(16,20,42,.8);border:1px solid rgba(0,240,255,.25)">—</button>`).join("")}
          </div>
        </div>
      `;
      const cells = $$("[data-cell]", body);
      const hudEl = $("#sl-hud", body);
      const board = Array(12).fill(null);
      let score = 0, left = 25, running = false;

      const renderCells = () => {
        cells.forEach((btn, i) => {
          const v = board[i];
          btn.textContent = !v ? "—" : v === "tag" ? "🏷️ -70%" : v === "gold" ? "🎁 -90%" : "💣 AD!";
          btn.style.borderColor = v === "gold" ? "#ffd84d" : v === "tag" ? "#00f0ff" : v === "bomb" ? "#ff4858" : "rgba(0,240,255,.25)";
        });
      };

      cells.forEach((btn, i) => {
        btn.onclick = () => {
          if (!running || !board[i]) return;
          const v = board[i];
          board[i] = null;
          if (v === "bomb") score = Math.max(0, score - 4);
          else if (v === "gold") score += 5;
          else score += 2;
          hudEl.textContent = `Score: ${score} · Time: ${left}s`;
          renderCells();
        };
      });

      $("#sl-start", body).onclick = () => {
        if (running) return;
        running = true;
        score = 0;
        left = 25;
        board.fill(null);
        renderCells();
        let ticks = 0;
        slashTimer = setInterval(() => {
          if (!body.isConnected) { clearInterval(slashTimer); slashTimer = 0; return; }
          ticks++;
          for (let k = 0; k < 2; k++) {
            const idx = Math.floor(Math.random() * 12);
            const r = Math.random();
            board[idx] = r < 0.2 ? "bomb" : r < 0.42 ? "gold" : "tag";
          }
          if (ticks % 2 === 0) {
            const clr = Math.floor(Math.random() * 12);
            if (board[clr] === "bomb") board[clr] = null;
          }
          if (ticks % 2 === 0) left--;
          hudEl.textContent = `Score: ${score} · Time: ${Math.max(0, left)}s`;
          renderCells();
          if (left <= 0) {
            running = false;
            clearInterval(slashTimer);
            slashTimer = 0;
            const cred = Math.max(8, Math.round(score * 0.7));
            const mon = Math.max(15, score * 2);
            const vch = score >= 45 ? 1 : 0;
            st.credits += cred;
            st.vouchers += vch;
            if (score > st.bestSlasher) st.bestSlasher = score;
            saveState(st);
            mutateWorld((w) => { w.mon = (w.mon || 0) + mon; }).then(() => {
              toast(`⚡ Blitz Over! Score ${score} → +${cred} ⚡, +${mon} Mon${vch ? " & +1 🎫 Voucher!" : "!"}`);
              paint();
            });
          }
        }, 500);
      };
    } else if (tab === "crates") {
      body.innerHTML = `
        <div class="panel" style="border-color:rgba(255,216,77,.3)">
          <h3 class="h3">📦 Cyber Holo-Crate Unboxer</h3>
          <p class="muted">Crack open neon tech pods for instant World Mon, Astral Motes, Lucky Ripples, World 2 Relics, and Jackpot Cyber Boutique cosmetics!</p>
          ${lastCrateMsg ? `<div style="padding:12px 14px;margin:10px 0;border-radius:10px;border:1px solid #00f0ff;background:rgba(0,240,255,.12)"><strong>Last Drop:</strong> ${lastCrateMsg}</div>` : ""}
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;margin-top:12px">
            ${CRATES.map((c) => `
              <article style="padding:14px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(16,18,38,.7);display:flex;flex-direction:column;gap:8px">
                <div style="font-size:34px">${c.icon}</div>
                <strong>${esc(c.name)}</strong>
                <p class="muted" style="margin:0;font-size:13px">${esc(c.desc)}</p>
                <div style="display:flex;gap:6px;margin-top:auto;flex-wrap:wrap">
                  <button type="button" class="btn btn-sm btn-accent" data-crate="${c.id}" ${st.credits < c.cost ? "disabled" : ""}>Open (${c.cost} ⚡)</button>
                  ${c.voucher && st.vouchers >= c.voucher ? `<button type="button" class="btn btn-sm" data-vcrate="${c.id}">Open (${c.voucher} 🎫)</button>` : ""}
                </div>
              </article>
            `).join("")}
          </div>
        </div>
      `;
      const openCrate = async (c, useVoucher) => {
        if (useVoucher) {
          if (st.vouchers < c.voucher) return;
          st.vouchers -= c.voucher;
        } else {
          if (st.credits < c.cost) return;
          st.credits -= c.cost;
        }
        st.cratesOpened++;
        const mult = c.id === "vault" ? 4.2 : c.id === "quantum" ? 2.2 : 1;
        const r = Math.random();
        let summary = "";
        await mutateWorld((w) => {
          if (c.id === "vault" && r < 0.45) {
            const unowned = CYBER_REWARDS.filter(([id, kind]) => !st.owned[id] && !(kind === "hat" ? w.hats?.includes(id) : w.furn?.[id]));
            if (unowned.length) {
              const pick = unowned[Math.floor(Math.random() * unowned.length)];
              st.owned[pick[0]] = 1;
              if (pick[1] === "hat") { if (!w.hats.includes(pick[0])) w.hats.push(pick[0]); w.hat = pick[0]; }
              else w.furn[pick[0]] = (w.furn[pick[0]] || 0) + 1;
              w.mon = (w.mon || 0) + 250;
              summary = `🌟 JACKPOT COSMETIC! Unboxed <strong>${esc(pick[2])}</strong> + 250 World Mon!`;
              return;
            }
          }
          if (r < 0.35) {
            const mon = Math.round((85 + Math.random() * 95) * mult);
            w.mon = (w.mon || 0) + mon;
            summary = `🪙 <strong>+${mon} World Mon</strong> wired directly to your purse!`;
          } else if (r < 0.65) {
            const motes = Math.round((25 + Math.random() * 30) * mult);
            const luck = Math.round(4 * mult);
            (w.nexus ||= {}).motes = (w.nexus.motes || 0) + motes;
            w.luck = (w.luck || 0) + luck;
            summary = `✨ <strong>+${motes} Astral Motes</strong> &amp; <strong>+${luck} Lucky Ripples</strong>!`;
          } else {
            const bag = ((w.world2 ||= {}).bag ||= {});
            const qty = Math.max(1, Math.round(2 * mult));
            bag.sovereignkey = (bag.sovereignkey || 0) + qty;
            bag.horizonshard = (bag.horizonshard || 0) + qty;
            const mon = Math.round(70 * mult);
            w.mon = (w.mon || 0) + mon;
            summary = `🌠 <strong>${qty}× Terminus Seals</strong>, <strong>${qty}× Horizon Prisms</strong> &amp; <strong>+${mon} Mon</strong>!`;
          }
        });
        saveState(st);
        lastCrateMsg = summary;
        toast("📦 Holo-Crate opened!");
        paint();
      };
      $$("[data-crate]", body).forEach((b) => (b.onclick = () => openCrate(CRATES.find((x) => x.id === b.dataset.crate), false)));
      $$("[data-vcrate]", body).forEach((b) => (b.onclick = () => openCrate(CRATES.find((x) => x.id === b.dataset.vcrate), true)));
    } else if (tab === "codes") {
      const secret = secretCipherFor(dStr);
      body.innerHTML = `
        <div class="panel" style="margin-bottom:14px">
          <h3 class="h3">🏷️ Cyber Monday Promo Code Terminal</h3>
          <p class="muted">Enter lore promo codes for instant ⚡ Cyber Credits, World Mon, and Vouchers! Hints: <code>KITSUNE9</code>, <code>CYBERFOX</code>, <code>BLACKWOOD83</code>, <code>STARFALL60</code>, <code>MOONWAKE</code>, <code>THREE3SEC</code>, <code>CUPCAKE</code>, <code>DOORBUSTER90</code>.</p>
          <form id="cm-code-form" style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
            <input type="text" class="field" id="cm-code-in" placeholder="Enter promo code…" style="max-width:260px;text-transform:uppercase">
            <button type="submit" class="btn btn-accent">Apply Code</button>
          </form>
          <div class="chips" style="margin-top:8px">
            ${Object.keys(PROMO_CODES).map((k) => `<span class="chip${st.codesUsed[k] ? " on" : ""}">${k} ${st.codesUsed[k] ? "✓" : ""}</span>`).join("")}
          </div>
        </div>

        <div class="panel">
          <h3 class="h3">🔐 Daily Vault Cipher Hack (+60 ⚡ &amp; +120 Mon)</h3>
          <p class="muted">Crack today's 4-digit security PIN (unique digits from <strong>1–6</strong>) in 7 tries! 🟢 = Exact spot · 🟡 = Right digit, wrong spot.</p>
          ${st.cipherWon ? `<p style="color:#7dff8a;font-weight:800">Vault Cracked Today! PIN was ${secret}. Come back tomorrow for a fresh vault!</p>`
            : st.cipherTries.length >= 7 ? `<p style="color:#ff6b8a;font-weight:800">Lockout! Today's PIN was ${secret}. Resets tomorrow.</p>`
            : `<form id="cm-pin-form" style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
                <input type="text" class="field" id="cm-pin-in" maxlength="4" placeholder="e.g. 1426" style="max-width:160px;letter-spacing:.2em;font-weight:800">
                <button type="submit" class="btn btn-accent">Hack (${7 - st.cipherTries.length} left)</button>
              </form>`}
          <div style="display:flex;flex-direction:column;gap:4px;margin-top:8px">
            ${st.cipherTries.map(([g, exact, near]) => `<div class="muted" style="font-family:monospace;font-size:14px"><strong>${esc(g)}</strong> → 🟢 ${exact} · 🟡 ${near}</div>`).join("")}
          </div>
        </div>
      `;
      const codeForm = $("#cm-code-form", body);
      if (codeForm) codeForm.onsubmit = async (ev) => {
        ev.preventDefault();
        const code = ($("#cm-code-in", body).value || "").trim().toUpperCase();
        const entry = PROMO_CODES[code];
        if (!entry) return toast("Invalid promo code!");
        if (st.codesUsed[code]) return toast("Promo code already redeemed!");
        st.codesUsed[code] = 1;
        st.credits += entry.credits;
        st.vouchers += entry.vouchers;
        saveState(st);
        await mutateWorld((w) => { w.mon = (w.mon || 0) + entry.mon; });
        toast(`✅ ${entry.msg} (+${entry.credits} ⚡, +${entry.mon} Mon${entry.vouchers ? `, +${entry.vouchers} 🎫` : ""})`);
        paint();
      };

      const pinForm = $("#cm-pin-form", body);
      if (pinForm) pinForm.onsubmit = async (ev) => {
        ev.preventDefault();
        const g = ($("#cm-pin-in", body).value || "").trim();
        if (!/^[1-6]{4}$/.test(g) || new Set(g).size !== 4) return toast("Enter 4 unique digits from 1 to 6!");
        let exact = 0, near = 0;
        for (let i = 0; i < 4; i++) {
          if (g[i] === secret[i]) exact++;
          else if (secret.includes(g[i])) near++;
        }
        st.cipherTries.push([g, exact, near]);
        if (exact === 4) {
          st.cipherWon = true;
          st.credits += 60;
          saveState(st);
          await mutateWorld((w) => { w.mon = (w.mon || 0) + 120; });
          toast("🔓 Vault Cracked! +60 ⚡ Cyber Credits & +120 World Mon!");
        } else {
          saveState(st);
        }
        paint();
      };
    } else if (tab === "rebate") {
      const canDaily = st.loginDay !== dStr;
      body.innerHTML = `
        <div class="panel" style="margin-bottom:14px">
          <h3 class="h3">🎁 Daily Cyber Doorbuster Check-In</h3>
          <p class="muted">Claim your free daily Cyber Monday Doorbuster envelope: <strong>+40 ⚡ Cyber Credits</strong> &amp; <strong>+1 🎫 Doorbuster Voucher</strong>!</p>
          <button type="button" class="btn btn-accent" id="cm-daily" ${canDaily ? "" : "disabled"}>${canDaily ? "Claim Daily Doorbuster (+40 ⚡ & +1 🎫)" : "Claimed Today ✓"}</button>
        </div>

        <div class="panel" style="margin-bottom:14px">
          <h3 class="h3">📚 Reading Cashback Rebate</h3>
          <p class="muted">Every 3 pages you read in Kitsune pays <strong>1 ⚡ Cyber Credit</strong>, and every finished book/manga pays <strong>30 ⚡</strong>!</p>
          <p><strong>${pagesRead.toLocaleString()}</strong> pages read · <strong>${finishedCount}</strong> finished · Available Rebate: <strong style="color:#00f0ff">${dueRebate} ⚡</strong></p>
          <button type="button" class="btn btn-accent" id="cm-rebate" ${dueRebate ? "" : "disabled"}>${dueRebate ? `Collect ${dueRebate} ⚡ Cashback` : "All Reading Cashback Collected ✓"}</button>
        </div>

        <div class="panel">
          <h3 class="h3">🔄 Currency Exchange Desk</h3>
          <p class="muted">Swap freely between your Kitsune World Mon purse (<strong>${worldSnap.mon || 0} mon</strong>) and Cyber Credits (<strong>${st.credits} ⚡</strong>).</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px">
            <button type="button" class="btn btn-accent" id="cm-buycred" ${(worldSnap.mon || 0) < 25 ? "disabled" : ""}>Trade 25 Mon → 20 ⚡</button>
            <button type="button" class="btn" id="cm-buymon" ${st.credits < 20 ? "disabled" : ""}>Trade 20 ⚡ → 25 Mon</button>
          </div>
        </div>
      `;
      const dailyBtn = $("#cm-daily", body);
      if (dailyBtn) dailyBtn.onclick = () => {
        if (st.loginDay === dStr) return;
        st.loginDay = dStr;
        st.credits += 40;
        st.vouchers += 1;
        saveState(st);
        toast("🎁 Claimed +40 ⚡ Cyber Credits & +1 🎫 Doorbuster Voucher!");
        paint();
      };
      const rebBtn = $("#cm-rebate", body);
      if (rebBtn) rebBtn.onclick = () => {
        if (!dueRebate) return;
        st.rebateClaimed = totalRebate;
        st.credits += dueRebate;
        saveState(st);
        toast(`📚 Collected +${dueRebate} ⚡ Reading Cashback!`);
        paint();
      };
      const bc = $("#cm-buycred", body);
      if (bc) bc.onclick = async () => {
        if ((worldSnap.mon || 0) < 25) return;
        await mutateWorld((w) => { w.mon = Math.max(0, (w.mon || 0) - 25); });
        st.credits += 20;
        saveState(st);
        paint();
      };
      const bm = $("#cm-buymon", body);
      if (bm) bm.onclick = async () => {
        if (st.credits < 20) return;
        st.credits -= 20;
        saveState(st);
        await mutateWorld((w) => { w.mon = (w.mon || 0) + 25; });
        paint();
      };
    } else if (tab === "shop") {
      body.innerHTML = `
        <div class="panel" style="border-color:rgba(255,79,216,.3)">
          <h3 class="h3">👑 Cyber Monday Exclusive Boutique</h3>
          <p class="muted">Limited-edition neon hats &amp; synthwave furniture — instantly synced to both <strong>World 1</strong> and <strong>World 2 (Starfall Villa)</strong>!</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-top:12px">
            ${CYBER_REWARDS.map(([id, kind, name, icon, cost, desc]) => {
              const isOwned = !!(st.owned[id] || (kind === "hat" ? worldSnap.hats?.includes(id) : (worldSnap.furn?.[id] || 0) > 0));
              return `<article style="padding:12px;border-radius:12px;border:1px solid ${isOwned ? "#7dff8a" : "rgba(255,255,255,.16)"};display:flex;flex-direction:column;gap:6px">
                <div style="display:flex;align-items:center;gap:8px">
                  <span style="font-size:28px">${icon}</span>
                  <div>
                    <strong>${esc(name)}</strong>
                    <small class="muted" style="display:block">${kind === "hat" ? "Wearable Fox Hat" : "House & Villa Furniture"}</small>
                  </div>
                </div>
                <p class="muted" style="margin:0;font-size:13px">${esc(desc)}</p>
                ${isOwned
                  ? `<span class="pill" style="margin-top:auto;border-color:#7dff8a;color:#7dff8a">Unlocked in World 1 &amp; 2 ✓</span>`
                  : `<button type="button" class="btn btn-sm btn-accent" data-buy="${id}" ${st.credits < cost ? "disabled" : ""} style="margin-top:auto">Unlock (${cost} ⚡)</button>`}
              </article>`;
            }).join("")}
          </div>
        </div>
      `;
      $$("[data-buy]", body).forEach((b) => {
        b.onclick = async () => {
          const r = CYBER_REWARDS.find((x) => x[0] === b.dataset.buy);
          if (!r || st.credits < r[4]) return;
          st.credits -= r[4];
          st.owned[r[0]] = 1;
          saveState(st);
          await mutateWorld((w) => {
            if (r[1] === "hat") {
              if (!w.hats.includes(r[0])) w.hats.push(r[0]);
              w.hat = r[0];
            } else {
              w.furn[r[0]] = (w.furn[r[0]] || 0) + 1;
            }
          });
          toast(`👑 Unlocked ${r[2]}! Equipped/added in Kitsune World 1 & 2!`);
          paint();
        };
      });
    }
  };

  await paint();
  return cleanup;
}
