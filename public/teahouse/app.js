// Kitsune Tea House — Ceremonial Matcha & Shrine Café Simulator
const STORAGE_KEY = "kitsuneTeaHouse.state.v1";

const BASES = [
  { id: "matcha", name: "Matcha", color: "linear-gradient(180deg,#86efac,#15803d)", icon: "🍵", desc: "Ceremonial Uji" },
  { id: "hojicha", name: "Hōjicha", color: "linear-gradient(180deg,#b45309,#451a03)", icon: "🍂", desc: "Roasted amber" },
  { id: "sencha", name: "Yuzu Sencha", color: "linear-gradient(180deg,#fde047,#65a30d)", icon: "🍋", desc: "Citrus green" },
  { id: "sakura", name: "Sakura Oolong", color: "linear-gradient(180deg,#fbcfe8,#be185d)", icon: "🌸", desc: "Floral blush" },
  { id: "genmai", name: "Genmaicha", color: "linear-gradient(180deg,#d9f99d,#713f12)", icon: "🌾", desc: "Toasted rice" },
  { id: "chai", name: "Midnight Chai", color: "linear-gradient(180deg,#fb923c,#3b0764)", icon: "🌙", desc: "Spiced dusk" },
];

const PREPS = [
  { id: "iced", name: "Iced", desc: "Chilled crisp" },
  { id: "warm", name: "Warm 70°C", desc: "Gentle steep" },
  { id: "hot", name: "Steaming 90°C", desc: "Bold & aromatic" },
  { id: "froth", name: "Whisked Froth", desc: "Silky foam cap" },
];

const TOPPINGS = [
  { id: "mochi", name: "Mochi", icon: "🍡" },
  { id: "honey", name: "Honey", icon: "🍯" },
  { id: "yuzu", name: "Yuzu Peel", icon: "🍊" },
  { id: "petal", name: "Sakura", icon: "🌸" },
  { id: "cinnamon", name: "Cinnamon", icon: "✨" },
  { id: "foam", name: "Milk Foam", icon: "☁️" },
];

const GUESTS = [
  { name: "Aoi the Stargazer", icon: "🔭", quote: "Something bright before I open the observatory dome." },
  { name: "Ren the Bookbinder", icon: "📚", quote: "A warm cup to pair with fresh washi spines." },
  { name: "Kuro the Lantern Keeper", icon: "🏮", quote: "Long evening by the bay — make it cozy!" },
  { name: "Momo the Poet", icon: "🪶", quote: "I need inspiration for a winter tanka." },
  { name: "Hana the Gardener", icon: "🌿", quote: "Just finished raking the moss courtyard." },
  { name: "Sora the Cartographer", icon: "🗺️", quote: "Charting the island piers takes steady hands." },
];

const DECOR = [
  { id: "chime", name: "Wind Chime", icon: "🎐", cost: 40 },
  { id: "bonsai", name: "Pine Bonsai", icon: "🪴", cost: 65 },
  { id: "lantern", name: "Shrine Lantern", icon: "🏮", cost: 90 },
  { id: "cat", name: "Lucky Cat", icon: "🐱", cost: 120 },
  { id: "scroll", name: "Moon Scroll", icon: "📜", cost: 160 },
];

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        koban: Number(p.koban) || 0,
        served: Number(p.served) || 0,
        streak: Number(p.streak) || 0,
        owned: Array.isArray(p.owned) ? p.owned : [],
      };
    }
  } catch {}
  return { koban: 25, served: 0, streak: 0, owned: [] };
}

const state = loadState();
let cup = { base: null, prep: "warm", toppings: [] };
let order = null;
let actx = null;
let toastTimer = null;

const $ = (s) => document.querySelector(s);
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  $("#hud-koban").innerHTML = `🪙 <b>${state.koban}</b> Koban`;
  $("#hud-served").innerHTML = `🍵 <b>${state.served}</b> served`;
  $("#hud-streak").innerHTML = `🔥 <b>${state.streak}</b> streak`;
}

function playClink(freq = 660, dur = 0.25) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!actx) actx = new AC();
    if (actx.state === "suspended") actx.resume().catch(() => {});
    const now = actx.currentTime;
    const osc = actx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    const g = actx.createGain();
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g).connect(actx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  } catch {}
}

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2000);
}

function nextOrder() {
  const guest = GUESTS[Math.floor(Math.random() * GUESTS.length)];
  const base = BASES[Math.floor(Math.random() * BASES.length)];
  const prep = PREPS[Math.floor(Math.random() * PREPS.length)];
  const shuffled = TOPPINGS.slice().sort(() => Math.random() - 0.5);
  const topCount = Math.random() < 0.65 ? 1 : 2;
  const tops = shuffled.slice(0, topCount).map((t) => t.id);
  order = { guest, base: base.id, prep: prep.id, tops, reward: 22 + topCount * 8 };
  renderOrder();
}

function renderOrder() {
  const b = BASES.find((x) => x.id === order.base);
  const p = PREPS.find((x) => x.id === order.prep);
  const ts = order.tops.map((id) => TOPPINGS.find((x) => x.id === id));
  $("#order-card").innerHTML = `
    <div class="order-top">
      <span class="order-guest">${order.guest.icon} ${order.guest.name}</span>
      <span class="order-reward">+${order.reward} Koban</span>
    </div>
    <div class="order-quote">“${order.guest.quote}”</div>
    <div class="order-chips">
      <span class="order-chip">${b.icon} ${b.name}</span>
      <span class="order-chip">${p.name}</span>
      ${ts.map((t) => `<span class="order-chip">${t.icon} ${t.name}</span>`).join("")}
    </div>
  `;
}

function renderCup() {
  const liq = $("#cup-liquid");
  const foam = $("#cup-foam");
  const tops = $("#cup-toppings");
  const b = BASES.find((x) => x.id === cup.base);
  if (b) {
    liq.style.height = "72%";
    liq.style.background = b.color;
  } else {
    liq.style.height = "0%";
  }
  foam.hidden = !(cup.prep === "froth" || cup.toppings.includes("foam"));
  tops.innerHTML = cup.toppings.map((id) => TOPPINGS.find((t) => t.id === id)?.icon || "").join("");

  const p = PREPS.find((x) => x.id === cup.prep);
  $("#cup-summary").textContent = b
    ? `${p.name} ${b.name}${cup.toppings.length ? " + " + cup.toppings.map((id) => TOPPINGS.find((t) => t.id === id)?.name).join(", ") : ""}`
    : "Choose a tea base to begin brewing.";
}

function renderControls() {
  $("#base-grid").innerHTML = BASES.map((b) => `
    <button class="pick-btn ${cup.base === b.id ? "active" : ""}" data-base="${b.id}" type="button">
      <b>${b.icon} ${b.name}</b>
      <span>${b.desc}</span>
    </button>
  `).join("");
  $("#base-grid").querySelectorAll("[data-base]").forEach((btn) => {
    btn.onclick = () => {
      cup.base = btn.dataset.base;
      playClink(520, 0.22);
      renderControls();
      renderCup();
    };
  });

  $("#prep-grid").innerHTML = PREPS.map((p) => `
    <button class="pick-btn ${cup.prep === p.id ? "active" : ""}" data-prep="${p.id}" type="button">
      <b>${p.name}</b>
      <span>${p.desc}</span>
    </button>
  `).join("");
  $("#prep-grid").querySelectorAll("[data-prep]").forEach((btn) => {
    btn.onclick = () => {
      cup.prep = btn.dataset.prep;
      playClink(610, 0.18);
      renderControls();
      renderCup();
    };
  });

  $("#top-grid").innerHTML = TOPPINGS.map((t) => `
    <button class="pick-btn ${cup.toppings.includes(t.id) ? "active" : ""}" data-top="${t.id}" type="button">
      <b>${t.icon} ${t.name}</b>
      <span>${cup.toppings.includes(t.id) ? "Added" : "Tap to add"}</span>
    </button>
  `).join("");
  $("#top-grid").querySelectorAll("[data-top]").forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.top;
      if (cup.toppings.includes(id)) cup.toppings = cup.toppings.filter((x) => x !== id);
      else if (cup.toppings.length < 2) cup.toppings.push(id);
      else { cup.toppings.shift(); cup.toppings.push(id); }
      playClink(740, 0.15);
      renderControls();
      renderCup();
    };
  });
}

function renderDecor() {
  $("#decor-bar").innerHTML = state.owned.length
    ? state.owned.map((id) => {
        const d = DECOR.find((x) => x.id === id);
        return d ? `<span class="decor-badge">${d.icon} ${d.name}</span>` : "";
      }).join("")
    : `<span class="decor-badge" style="color:var(--muted)">🍵 Quiet Shrine Counter</span>`;

  $("#shop-grid").innerHTML = DECOR.map((d) => {
    const owned = state.owned.includes(d.id);
    return `
      <button class="shop-btn ${owned ? "owned" : ""}" data-decor="${d.id}" type="button" ${owned ? "disabled" : ""}>
        ${d.icon} ${d.name}
        <small>${owned ? "Placed" : `${d.cost} Koban`}</small>
      </button>
    `;
  }).join("");
  $("#shop-grid").querySelectorAll("[data-decor]").forEach((btn) => {
    btn.onclick = () => {
      const d = DECOR.find((x) => x.id === btn.dataset.decor);
      if (state.owned.includes(d.id)) return;
      if (state.koban < d.cost) { toast(`Need ${d.cost} Koban!`); return; }
      state.koban -= d.cost;
      state.owned.push(d.id);
      saveState();
      renderDecor();
      playClink(880, 0.4);
      toast(`${d.icon} Placed ${d.name} in your tea house!`);
    };
  });
}

$("#btn-trash").onclick = () => {
  cup = { base: null, prep: "warm", toppings: [] };
  renderControls();
  renderCup();
};

$("#btn-serve").onclick = () => {
  if (!cup.base) { toast("Pick a tea base first!"); return; }
  let score = 0;
  if (cup.base === order.base) score += 2;
  if (cup.prep === order.prep) score += 1;
  const matchedTops = cup.toppings.filter((t) => order.tops.includes(t)).length;
  score += matchedTops;

  const targetScore = 3 + order.tops.length;
  if (score === targetScore) {
    state.streak += 1;
    const bonus = Math.min(20, state.streak * 2);
    const total = order.reward + bonus;
    state.koban += total;
    state.served += 1;
    playClink(784, 0.35);
    setTimeout(() => playClink(1046, 0.45), 90);
    toast(`✨ Perfect pour! +${total} Koban (${state.streak} streak)`);
  } else if (score >= 2) {
    const partial = Math.round(order.reward * 0.5);
    state.koban += partial;
    state.served += 1;
    state.streak = 0;
    playClink(523, 0.25);
    toast(`Nice try! +${partial} Koban`);
  } else {
    state.streak = 0;
    playClink(240, 0.25);
    toast("Oops — not quite what they ordered!");
  }
  cup = { base: null, prep: "warm", toppings: [] };
  saveState();
  renderControls();
  renderCup();
  nextOrder();
};

// Boot
saveState();
renderDecor();
renderControls();
renderCup();
nextOrder();
