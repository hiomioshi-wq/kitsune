// Kitsune Economy — Live Simulated Koban Exchange & Shrine Treasury
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = (n) => Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const ASSETS = [
  { sym: "KBN", name: "Koban Index", icon: "🪙", base: 100, vol: 0.025, color: "#eab354" },
  { sym: "INK", name: "Calligraphy Ink", icon: "🖌️", base: 42, vol: 0.032, color: "#7aa7f5" },
  { sym: "LTR", name: "Lantern Guild", icon: "🏮", base: 68, vol: 0.028, color: "#f59e42" },
  { sym: "SKR", name: "Sakura Futures", icon: "🌸", base: 29, vol: 0.042, color: "#f472b6" },
  { sym: "MTC", name: "Matcha Harvest", icon: "🍵", base: 54, vol: 0.022, color: "#34d399" },
  { sym: "STR", name: "Starlight Scroll", icon: "📜", base: 138, vol: 0.036, color: "#a78bfa" },
  { sym: "NY27", name: "2027 Festival Bond", icon: "🎆", base: 202.7, vol: 0.038, color: "#fbbf24" },
];

const store = {
  get(k, fb) { try { const v = localStorage.getItem(`kitsuneEconomy.${k}`); return v ? JSON.parse(v) : fb; } catch { return fb; } },
  set(k, v) { try { localStorage.setItem(`kitsuneEconomy.${k}`, JSON.stringify(v)); } catch {} },
};

const todayKey = () => new Date().toISOString().slice(0, 10);

function initialMarket() {
  const m = {};
  for (const a of ASSETS) {
    const hist = [];
    let p = a.base;
    for (let i = 0; i < 24; i++) {
      p = Math.max(5, p * (1 + (Math.random() - 0.49) * a.vol));
      hist.push(Number(p.toFixed(2)));
    }
    m[a.sym] = { price: hist[hist.length - 1], open: hist[0], hist };
  }
  return m;
}

const state = {
  cash: store.get("cash", 1000),
  vault: store.get("vault", 0),
  holdings: store.get("holdings", {}), // { [sym]: { qty, avg } }
  ledger: store.get("ledger", [{ text: "Initial treasury grant", amt: "+1,000.00 KBN", time: "Welcome" }]),
  lastStipend: store.get("lastStipend", ""),
  arcadeSynced: store.get("arcadeSynced", 0),
  nwHist: store.get("nwHist", [1000, 1000, 1000]),
  market: (() => {
    const saved = store.get("market", null);
    if (saved && ASSETS.every((a) => saved[a.sym] && Number.isFinite(saved[a.sym].price) && Array.isArray(saved[a.sym].hist))) return saved;
    return initialMarket();
  })(),
  selected: "KBN",
  tickCount: 0,
};

const saveAll = () => {
  store.set("cash", state.cash);
  store.set("vault", state.vault);
  store.set("holdings", state.holdings);
  store.set("ledger", state.ledger.slice(0, 40));
  store.set("lastStipend", state.lastStipend);
  store.set("arcadeSynced", state.arcadeSynced);
  store.set("nwHist", state.nwHist.slice(-40));
  store.set("market", state.market);
};

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg; el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, 2200);
}

function logTx(text, amt) {
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  state.ledger.unshift({ text, amt, time });
  if (state.ledger.length > 40) state.ledger.pop();
}

function sparkSvg(vals, color, w = 88, h = 28) {
  if (!vals.length) return "";
  const min = Math.min(...vals), max = Math.max(...vals);
  const span = Math.max(0.01, max - min);
  const pts = vals.map((v, i) => {
    const x = (i / Math.max(1, vals.length - 1)) * w;
    const y = h - 3 - ((v - min) / span) * (h - 6);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="${pts}"/></svg>`;
}

function investedValue() {
  return ASSETS.reduce((sum, a) => {
    const h = state.holdings[a.sym];
    return sum + (h ? h.qty * state.market[a.sym].price : 0);
  }, 0);
}

function netWorth() {
  return state.cash + state.vault + investedValue();
}

function renderNetWorthChart() {
  const vals = state.nwHist;
  const w = 640, h = 116;
  const min = Math.min(...vals) * 0.995, max = Math.max(...vals) * 1.005;
  const span = Math.max(1, max - min);
  const pts = vals.map((v, i) => {
    const x = (i / Math.max(1, vals.length - 1)) * w;
    const y = h - 8 - ((v - min) / span) * (h - 16);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const area = `0,${h} ${pts.join(" ")} ${w},${h}`;
  $("#nw-chart-wrap").innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="width:100%;height:100%">
      <defs>
        <linearGradient id="nwGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#eab354" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="#eab354" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <polygon points="${area}" fill="url(#nwGrad)"/>
      <polyline points="${pts.join(" ")}" fill="none" stroke="#eab354" stroke-width="2.4" stroke-linejoin="round"/>
    </svg>`;
}

function renderDonut() {
  const nw = Math.max(0.01, netWorth());
  const parts = [
    { label: "Cash", val: state.cash, col: "#eab354" },
    { label: "Vault", val: state.vault, col: "#34d399" },
    { label: "Market", val: investedValue(), col: "#7aa7f5" },
  ];
  let acc = 0;
  const r = 20, c = 2 * Math.PI * r;
  const segs = parts.map((p) => {
    const len = (p.val / nw) * c;
    const s = `<circle cx="24" cy="24" r="${r}" fill="none" stroke="${p.col}" stroke-width="7" stroke-dasharray="${len} ${c}" stroke-dashoffset="${-acc}"/>`;
    acc += len;
    return s;
  }).join("");
  $("#alloc-donut").innerHTML = `
    <svg width="48" height="48" viewBox="0 0 48 48" style="transform:rotate(-90deg);flex-shrink:0">${segs}</svg>
    <div style="font-size:11px;line-height:1.45;color:var(--ink-soft)">
      <div><span style="color:#eab354">●</span> Cash ${Math.round((state.cash / nw) * 100)}%</div>
      <div><span style="color:#34d399">●</span> Vault ${Math.round((state.vault / nw) * 100)}%</div>
      <div><span style="color:#7aa7f5">●</span> Assets ${Math.round((investedValue() / nw) * 100)}%</div>
    </div>`;
}

function render() {
  const nw = netWorth();
  const delta = nw - 1000;
  const deltaPct = (delta / 1000) * 100;
  $("#nw-value").innerHTML = `${fmt(nw)} <span class="unit">KBN</span>`;
  const nd = $("#nw-delta");
  nd.textContent = `${delta >= 0 ? "+" : ""}${fmt(delta)} (${delta >= 0 ? "+" : ""}${deltaPct.toFixed(2)}%) vs start`;
  nd.classList.toggle("down", delta < 0);

  $("#kpi-cash").textContent = fmt(state.cash);
  $("#kpi-invested").textContent = fmt(investedValue());
  $("#kpi-vault").textContent = fmt(state.vault);
  renderDonut();
  renderNetWorthChart();

  const claimed = state.lastStipend === todayKey();
  $("#stipend-btn").disabled = claimed;
  $("#stipend-btn").textContent = claimed ? "Daily Claimed ✓" : "Claim +250 Daily";

  // Ticker
  $("#ticker-track").innerHTML = ASSETS.map((a) => {
    const m = state.market[a.sym];
    const chg = ((m.price - m.open) / m.open) * 100;
    return `<span class="tick-item">${a.icon} <strong>${a.sym}</strong> ${fmt(m.price)} <span class="${chg >= 0 ? "tick-up" : "tick-down"}">${chg >= 0 ? "+" : ""}${chg.toFixed(2)}%</span></span>`;
  }).join("");

  // Sentiment
  const avgChg = ASSETS.reduce((s, a) => s + (state.market[a.sym].price - state.market[a.sym].open) / state.market[a.sym].open, 0) / ASSETS.length;
  const sent = $("#market-sentiment");
  sent.textContent = avgChg > 0.015 ? "Bullish" : avgChg < -0.015 ? "Cautious" : "Balanced";

  // Market table
  $("#market-body").innerHTML = ASSETS.map((a) => {
    const m = state.market[a.sym];
    const chg = ((m.price - m.open) / m.open) * 100;
    const h = state.holdings[a.sym]?.qty || 0;
    return `
      <tr class="${state.selected === a.sym ? "selected" : ""}" data-sym="${a.sym}">
        <td><div class="asset-cell"><div class="asset-ico">${a.icon}</div><div><strong>${a.name}</strong><span>${a.sym}</span></div></div></td>
        <td class="mono"><strong>${fmt(m.price)}</strong></td>
        <td>${sparkSvg(m.hist, chg >= 0 ? "#34d399" : "#f87171")}</td>
        <td><span class="chg-pill ${chg >= 0 ? "up" : "down"}">${chg >= 0 ? "+" : ""}${chg.toFixed(2)}%</span></td>
        <td class="mono">${h}</td>
        <td><button class="pill-btn" type="button" style="height:28px;font-size:11.5px;padding:0 10px">Trade</button></td>
      </tr>`;
  }).join("");
  $$("#market-body tr").forEach((tr) => tr.onclick = () => { state.selected = tr.dataset.sym; render(); });

  // Trade Desk
  const selAsset = ASSETS.find((a) => a.sym === state.selected) || ASSETS[0];
  const sm = state.market[selAsset.sym];
  const pos = state.holdings[selAsset.sym] || { qty: 0, avg: 0 };
  const pnl = pos.qty ? (sm.price - pos.avg) * pos.qty : 0;
  $("#trade-asset-name").textContent = `${selAsset.icon} ${selAsset.name}`;
  $("#trade-asset-meta").textContent = `${selAsset.sym} · Live Shrine Order`;
  $("#trade-asset-price").textContent = fmt(sm.price);
  $("#trade-pos").innerHTML = `
    <div>Owned<strong>${pos.qty} units</strong></div>
    <div>Avg Cost<strong>${pos.qty ? fmt(pos.avg) : "—"}</strong></div>
    <div>Value<strong>${fmt(pos.qty * sm.price)}</strong></div>
    <div>Unrealized P&amp;L<strong style="color:${pnl >= 0 ? "var(--up)" : "var(--down)"}">${pnl >= 0 ? "+" : ""}${fmt(pnl)}</strong></div>`;

  // Ledger
  $("#ledger-list").innerHTML = state.ledger.map((l) => `
    <div class="ledger-row"><div><strong>${esc(l.text)}</strong></div><div style="text-align:right"><strong class="mono">${esc(l.amt)}</strong><br><span>${esc(l.time)}</span></div></div>
  `).join("");
}

function trade(act, qtySpec) {
  const sym = state.selected;
  const price = state.market[sym].price;
  const pos = state.holdings[sym] || { qty: 0, avg: 0 };
  if (act === "buy") {
    const qty = qtySpec === "max" ? Math.floor(state.cash / price) : Number(qtySpec);
    if (qty <= 0 || state.cash < qty * price) { toast("Not enough Koban cash"); return; }
    const cost = qty * price;
    pos.avg = (pos.qty * pos.avg + cost) / (pos.qty + qty);
    pos.qty += qty;
    state.cash -= cost;
    state.holdings[sym] = pos;
    logTx(`Bought ${qty} ${sym} @ ${fmt(price)}`, `-${fmt(cost)} KBN`);
    toast(`Bought ${qty} ${sym}`);
  } else {
    const qty = qtySpec === "all" ? pos.qty : Math.min(pos.qty, Number(qtySpec));
    if (qty <= 0) { toast(`No ${sym} units to sell`); return; }
    const gain = qty * price;
    pos.qty -= qty;
    if (pos.qty <= 0) delete state.holdings[sym];
    else state.holdings[sym] = pos;
    state.cash += gain;
    logTx(`Sold ${qty} ${sym} @ ${fmt(price)}`, `+${fmt(gain)} KBN`);
    toast(`Sold ${qty} ${sym}`);
  }
  saveAll(); render();
}

function tickMarket() {
  state.tickCount++;
  for (const a of ASSETS) {
    const m = state.market[a.sym];
    const next = Math.max(5, Number((m.price * (1 + (Math.random() - 0.495) * a.vol)).toFixed(2)));
    m.price = next;
    m.hist.push(next);
    if (m.hist.length > 26) m.hist.shift();
  }
  // Vault passive yield every 4 ticks (~10s)
  if (state.vault > 0 && state.tickCount % 4 === 0) {
    const interest = Number((state.vault * 0.004).toFixed(2));
    if (interest > 0) state.vault += interest;
  }
  state.nwHist.push(Number(netWorth().toFixed(2)));
  if (state.nwHist.length > 40) state.nwHist.shift();
  if (state.tickCount % 4 === 0) saveAll();
  render();
}

function wire() {
  render();
  setInterval(tickMarket, 2500);

  $$("[data-act]").forEach((b) => b.onclick = () => trade(b.dataset.act, b.dataset.qty));

  $("#stipend-btn").onclick = () => {
    if (state.lastStipend === todayKey()) return;
    state.cash += 250;
    state.lastStipend = todayKey();
    logTx("Daily Shrine Stipend", "+250.00 KBN");
    saveAll(); render();
    toast("+250 Koban claimed!");
  };

  $("#sync-arcade-btn").onclick = () => {
    try {
      const arcKoban = JSON.parse(localStorage.getItem("kitsuneArcade.koban") || "0");
      const diff = Number(arcKoban) - Number(state.arcadeSynced || 0);
      if (diff <= 0) { toast("No new Arcade Koban to import"); return; }
      state.cash += diff;
      state.arcadeSynced = Number(arcKoban);
      logTx("Synced Kitsune Arcade winnings", `+${fmt(diff)} KBN`);
      saveAll(); render();
      toast(`Imported +${diff} Koban from Arcade!`);
    } catch { toast("Couldn't read Arcade balance"); }
  };

  $("#vault-dep-100").onclick = () => {
    if (state.cash < 100) { toast("Need at least 100 Koban"); return; }
    state.cash -= 100; state.vault += 100;
    logTx("Vault Deposit", "100.00 KBN");
    saveAll(); render();
  };
  $("#vault-dep-all").onclick = () => {
    if (state.cash <= 0) return;
    const amt = state.cash; state.vault += amt; state.cash = 0;
    logTx("Vault Deposit (All)", `${fmt(amt)} KBN`);
    saveAll(); render();
  };
  $("#vault-with-all").onclick = () => {
    if (state.vault <= 0) return;
    const amt = state.vault; state.cash += amt; state.vault = 0;
    logTx("Vault Withdrawal", `+${fmt(amt)} KBN`);
    saveAll(); render();
  };

  $("#reset-sim-btn").onclick = () => {
    state.cash = 1000; state.vault = 0; state.holdings = {};
    state.nwHist = [1000, 1000, 1000];
    state.market = initialMarket();
    state.ledger = [{ text: "Account reset grant", amt: "+1,000.00 KBN", time: "Now" }];
    saveAll(); render();
    toast("Treasury reset to 1,000 KBN");
  };
}

wire();
