// Koban currency system: earn Koban across Kitsune by reading, finishing titles,
// claiming daily allowances, and completing Den quests. Spend Koban in the Treasury
// on streak freezes, exclusive fox coats, reader titles, and World/Winterfest pouches.
import { kvGet, kvSet, settings } from "./store.js";
import { today, toast } from "./util.js";
import { QUESTS } from "./den.js";

const KV_KEY = "currency";
const MAX_LEDGER = 60;
const STARTER_BALANCE = 50;
export const GOLD_FORGE_COST = 100;
export const GOLD_MELT_VALUE = 90;

export const SHOP_COATS = [
  ["celestial", "Celestial Indigo", "#4658c9", "#242c72", "#eef2ff", 180],
  ["matcha-cream", "Matcha Cream", "#689b6e", "#365c3b", "#f4f9ef", 150],
  ["kitsunebi", "Foxfire Ember", "#e85d3f", "#8a2214", "#fff0db", 240],
  ["obsidian", "Obsidian Ink", "#2a2b36", "#111218", "#e5e7f0", 210],
  ["sakuragold", "Sakura Gold", "#f29fb8", "#9e5c14", "#fff7df", 280],
  ["starlight", "Starlight Coat", "#635bff", "#2c227a", "#eef0ff", 320],
];

export const SHOP_THEMES = [
  { id: "theme-kobangold", preset: "kobangold", name: "Gilded Koban Theme", desc: "Obsidian dark theme accented with warm Koban gold.", cost: 160, swatch: "#f4c44e" },
  { id: "theme-shrinelacquer", preset: "shrinelacquer", name: "Shrine Lacquer Theme", desc: "Crisp cream paper with vermilion torii accents.", cost: 160, swatch: "#c93424" },
  { id: "theme-moonlitjade", preset: "moonlitjade", name: "Moonlit Jade Theme", desc: "Deep night teal paired with luminous jade highlights.", cost: 190, swatch: "#4fe0b5" },
];

export const SHOP_TITLES = [
  { id: "title-night-owl", name: "Night Owl", desc: "For readers who keep the lantern lit past midnight.", cost: 90, badge: "🦉" },
  { id: "title-archivist", name: "Archive Keeper", desc: "Curator of shelves, highlights, and lost chapters.", cost: 140, badge: "📜" },
  { id: "title-lantern-bearer", name: "Lantern Bearer", desc: "A steady light across Foxhold and the stacks.", cost: 200, badge: "🏮" },
  { id: "title-koban-baron", name: "Koban Collector", desc: "Keeper of a gleaming pouch of golden coins.", cost: 260, badge: "🪙" },
  { id: "title-world-walker", name: "World Walker", desc: "Traveler between Foxhold, Moonwake Bay, and Winterfest.", cost: 300, badge: "🧭" },
  { id: "title-nine-tail-patron", name: "Nine-Tail Patron", desc: "Honored supporter of the Kitsune Treasury.", cost: 350, badge: "🦊" },
  { id: "title-grand-archivist", name: "Grand Archivist", desc: "Master of every shelf, chronicle, and secret margin.", cost: 500, badge: "👑" },
];

export const SHOP_ITEMS = [
  {
    id: "streak-freeze",
    category: "boosts",
    name: "Streak Freeze",
    icon: "❄️",
    cost: 60,
    consumable: true,
    desc: "Protects your reading streak for one missed day (max 2 held).",
  },
  {
    id: "den-xp-scroll",
    category: "boosts",
    name: "Ancient Reading Scroll (+150 XP)",
    icon: "📜",
    cost: 95,
    consumable: true,
    desc: "Grants +150 XP directly toward your Fox's tails in the Den.",
  },
  {
    id: "omikuji-reroll",
    category: "boosts",
    name: "Shrine Fortune Reroll",
    icon: "🎋",
    cost: 30,
    consumable: true,
    desc: "Resets today's Omikuji draw so you can draw a fresh fortune at the Fox Shrine.",
  },
  {
    id: "world-luck",
    category: "boosts",
    name: "Foxfire Luck Charm (+5 Luck)",
    icon: "🍀",
    cost: 85,
    consumable: true,
    desc: "Adds +5 Luck to your Kitsune World explorer.",
  },
  {
    id: "world-mon-100",
    category: "exchange",
    name: "Foxhold Pouch (100 mon)",
    icon: "🪙",
    cost: 40,
    consumable: true,
    desc: "Converts 40 Koban into 100 mon for Kitsune World.",
  },
  {
    id: "world-mon-500",
    category: "exchange",
    name: "Foxhold Chest (500 mon)",
    icon: "💰",
    cost: 180,
    consumable: true,
    desc: "Converts 180 Koban into 500 mon for Kitsune World.",
  },
  {
    id: "bay-shells-150",
    category: "exchange",
    name: "Moonwake Shell Pouch (150 shells)",
    icon: "🐚",
    cost: 45,
    consumable: true,
    desc: "Converts 45 Koban into 150 shells for Moonwake Bay.",
  },
  {
    id: "siege-shards-3",
    category: "exchange",
    name: "Night Siege Ward Shards (3)",
    icon: "🛡️",
    cost: 70,
    consumable: true,
    desc: "Sends 3 Ward Shards to Night Siege in Kitsune World.",
  },
  {
    id: "xmas-bells-100",
    category: "exchange",
    name: "Winterfest Snowbells (100)",
    icon: "🔔",
    cost: 50,
    consumable: true,
    desc: "Converts 50 Koban into 100 Snowbells for Winterfest.",
  },
  {
    id: "xmas-bells-300",
    category: "exchange",
    name: "Winterfest Bell Bundle (300)",
    icon: "🎄",
    cost: 130,
    consumable: true,
    desc: "Converts 130 Koban into 300 Snowbells for Winterfest.",
  },
  {
    id: "mystery-fortune",
    category: "mystery",
    name: "Mystery Fortune Envelope",
    icon: "🧧",
    cost: 35,
    consumable: true,
    desc: "Open a gilded envelope for 15–100 Koban or 120 Foxhold mon.",
  },
  {
    id: "gilded-chest",
    category: "mystery",
    name: "Gilded Koban Chest",
    icon: "🧰",
    cost: 120,
    consumable: true,
    desc: "Open a treasure chest for 60–300 Koban, 400 Foxhold mon, or a Streak Freeze.",
  },
  ...SHOP_THEMES.map((t) => ({
    id: t.id,
    preset: t.preset,
    category: "themes",
    name: t.name,
    icon: "🎨",
    swatch: t.swatch,
    cost: t.cost,
    consumable: false,
    desc: t.desc,
  })),
  ...SHOP_COATS.map(([id, name, main, , , cost]) => ({
    id: `coat-${id}`,
    coatId: id,
    category: "coats",
    name: `${name} Coat`,
    icon: "🦊",
    swatch: main,
    cost,
    consumable: false,
    desc: `Unlocks the ${name} coat for your fox in the Den.`,
  })),
  ...SHOP_TITLES.map((t) => ({
    id: t.id,
    category: "titles",
    name: t.name,
    icon: t.badge,
    cost: t.cost,
    consumable: false,
    desc: t.desc,
  })),
  {
    id: "theme-imperialgold",
    preset: "imperialgold",
    category: "themes",
    gold: true,
    name: "Imperial Gold Theme",
    icon: "✨",
    swatch: "#ffd15c",
    cost: 3,
    consumable: false,
    desc: "Royal crimson-obsidian theme forged with Gold Koban.",
  },
  {
    id: "coat-imperial-aurora",
    coatId: "imperial-aurora",
    category: "coats",
    gold: true,
    name: "Imperial Gold Coat",
    icon: "🦊",
    swatch: "#f5c542",
    cost: 4,
    consumable: false,
    desc: "Exclusive Gold Koban coat for your fox in the Den.",
  },
  {
    id: "title-sovereign",
    category: "titles",
    gold: true,
    name: "Sovereign of Stacks",
    icon: "⚜️",
    cost: 5,
    consumable: false,
    desc: "Prestigious Gold Koban title for master readers.",
  },
  {
    id: "den-xp-tome",
    category: "gold",
    gold: true,
    name: "Master Reading Tome (+500 XP)",
    icon: "📕",
    cost: 2,
    consumable: true,
    desc: "Grants +500 XP directly toward your Fox's tails in the Den.",
  },
  {
    id: "world-mon-2000",
    category: "gold",
    gold: true,
    name: "Royal Foxhold Treasury (2,000 mon)",
    icon: "🏯",
    cost: 3,
    consumable: true,
    desc: "Sends 2,000 mon directly to Kitsune World.",
  },
  {
    id: "xmas-bells-1000",
    category: "gold",
    gold: true,
    name: "Solstice Bell Treasury (1,000)",
    icon: "🌟",
    cost: 3,
    consumable: true,
    desc: "Sends 1,000 Snowbells directly to Winterfest.",
  },
  {
    id: "cursor-kobancoin",
    cursorId: "kobancoin",
    category: "cursors",
    name: "Golden Koban Cursor",
    icon: "🖱️",
    cost: 75,
    consumable: false,
    desc: "Replaces your pointer with a gleaming oval Koban coin.",
  },
  {
    id: "cursor-foxfire",
    cursorId: "foxfire",
    category: "cursors",
    name: "Foxfire Spark Cursor",
    icon: "🔥",
    cost: 110,
    consumable: false,
    desc: "A spirit-blue foxfire flame cursor for night reading.",
  },
  {
    id: "cursor-imperialseal",
    cursorId: "imperialseal",
    category: "cursors",
    gold: true,
    name: "Imperial Seal Cursor",
    icon: "🏮",
    cost: 2,
    consumable: false,
    desc: "Crimson & gold shrine seal pointer from the Gold Koban Vault.",
  },
  {
    id: "wall-kobancoins",
    wallId: "kobancoins",
    category: "wallpapers",
    name: "Koban Coins Wallpaper",
    icon: "🖼️",
    cost: 90,
    consumable: false,
    desc: "Subtle repeating Koban coins and stars behind your library.",
  },
  {
    id: "wall-torii",
    wallId: "torii",
    category: "wallpapers",
    name: "Shrine Torii Wallpaper",
    icon: "⛩️",
    cost: 120,
    consumable: false,
    desc: "Quiet minimalist shrine gates patterned across the background.",
  },
  {
    id: "wall-ninetails",
    wallId: "ninetails",
    category: "wallpapers",
    gold: true,
    name: "Nine-Tail Crest Wallpaper",
    icon: "🦊",
    cost: 2,
    consumable: false,
    desc: "Exclusive Gold Koban Vault wallpaper with fox crests and stars.",
  },
  {
    id: "koban-boost-2x",
    category: "boosts",
    name: "2× Koban Reading Charm",
    icon: "⚡",
    cost: 80,
    consumable: true,
    desc: "Doubles all Koban earned from reading pages & minutes for the rest of today.",
  },
  {
    id: "gold-rush-charm",
    category: "gold",
    gold: true,
    name: "Gold Rush Blessing",
    icon: "🌟",
    cost: 1,
    consumable: true,
    desc: "Grants 2× Koban today AND +1 bonus Gold Koban on your next finished title.",
  },
];

export const CURRENCY_MILESTONES = [
  { id: "ms-earn-100", name: "First Pouch", desc: "Earn 100 lifetime Koban.", need: 100, metric: "lifetimeEarned", rewardKoban: 25, rewardGold: 0 },
  { id: "ms-earn-500", name: "Merchant's Ledger", desc: "Earn 500 lifetime Koban.", need: 500, metric: "lifetimeEarned", rewardKoban: 0, rewardGold: 1 },
  { id: "ms-earn-2000", name: "Treasury Patron", desc: "Earn 2,000 lifetime Koban.", need: 2000, metric: "lifetimeEarned", rewardKoban: 0, rewardGold: 3 },
  { id: "ms-unlock-5", name: "Collector", desc: "Unlock 5 permanent shop items.", need: 5, metric: "unlockedCount", rewardKoban: 75, rewardGold: 0 },
  { id: "ms-unlock-12", name: "Grand Collector", desc: "Unlock 12 permanent shop items.", need: 12, metric: "unlockedCount", rewardKoban: 0, rewardGold: 2 },
  { id: "ms-gold-5", name: "Master Alchemist", desc: "Earn 5 lifetime Gold Koban.", need: 5, metric: "lifetimeGoldEarned", rewardKoban: 150, rewardGold: 0 },
];

export const BOUNTIES = [
  { id: "wk-pages-50", name: "Page Turner", desc: "Read 50 pages in the last 7 days.", need: 50, rewardKoban: 45, rewardGold: 0, metric: "pages7" },
  { id: "wk-mins-60", name: "Deep Focus", desc: "Read or listen for 60 minutes in the last 7 days.", need: 60, rewardKoban: 55, rewardGold: 0, metric: "mins7" },
  { id: "wk-days-5", name: "Steady Habit", desc: "Read on 5 different days in the last 7 days.", need: 5, rewardKoban: 75, rewardGold: 1, metric: "days7" },
  { id: "wk-hl-5", name: "Margin Keeper", desc: "Save 5 highlights across your library.", need: 5, rewardKoban: 40, rewardGold: 0, metric: "highlights" },
  { id: "wk-fin-1", name: "Cover to Cover", desc: "Finish at least 1 book, manga, or audiobook.", need: 1, rewardKoban: 30, rewardGold: 1, metric: "finished" },
];

function defaultState() {
  return {
    balance: STARTER_BALANCE,
    lifetimeEarned: STARTER_BALANCE,
    lifetimeSpent: 0,
    goldBalance: 0,
    lifetimeGoldEarned: 0,
    lifetimeGoldSpent: 0,
    lastDailyClaim: "",
    dailyClaimStreak: 0,
    boostDay: "",
    goldRush: false,
    spins: 0,
    unlocked: [],
    milestonesClaimed: [],
    redeemedCodes: [],
    wager: null,
    equippedTitle: "",
    ledger: [
      { id: "init", type: "earn", amount: STARTER_BALANCE, unit: "koban", reason: "Welcome to the Kitsune Treasury", at: Date.now() },
    ],
    statsEarned: {
      pages: 0,
      mins: 0,
      finishedIds: [],
      questsDays: {},
      bounties: {},
    },
  };
}

let cached = null;
let listenersStarted = false;

function normalize(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== "object") return base;
  return {
    ...base,
    ...raw,
    balance: Math.max(0, Math.floor(Number(raw.balance) || 0)),
    lifetimeEarned: Math.max(0, Math.floor(Number(raw.lifetimeEarned) || 0)),
    lifetimeSpent: Math.max(0, Math.floor(Number(raw.lifetimeSpent) || 0)),
    goldBalance: Math.max(0, Math.floor(Number(raw.goldBalance) || 0)),
    lifetimeGoldEarned: Math.max(0, Math.floor(Number(raw.lifetimeGoldEarned) || 0)),
    lifetimeGoldSpent: Math.max(0, Math.floor(Number(raw.lifetimeGoldSpent) || 0)),
    boostDay: typeof raw.boostDay === "string" ? raw.boostDay : "",
    goldRush: !!raw.goldRush,
    spins: Math.max(0, Math.floor(Number(raw.spins) || 0)),
    unlocked: Array.isArray(raw.unlocked) ? [...new Set(raw.unlocked)] : [],
    milestonesClaimed: Array.isArray(raw.milestonesClaimed) ? [...new Set(raw.milestonesClaimed)] : [],
    redeemedCodes: Array.isArray(raw.redeemedCodes) ? [...new Set(raw.redeemedCodes)] : [],
    wager: raw.wager && typeof raw.wager === "object" ? raw.wager : null,
    ledger: Array.isArray(raw.ledger) ? raw.ledger.slice(0, MAX_LEDGER) : base.ledger,
    statsEarned: {
      pages: Math.max(0, Math.floor(Number(raw.statsEarned?.pages) || 0)),
      mins: Math.max(0, Math.floor(Number(raw.statsEarned?.mins) || 0)),
      finishedIds: Array.isArray(raw.statsEarned?.finishedIds) ? raw.statsEarned.finishedIds : [],
      questsDays: raw.statsEarned?.questsDays && typeof raw.statsEarned.questsDays === "object" ? raw.statsEarned.questsDays : {},
      bounties: raw.statsEarned?.bounties && typeof raw.statsEarned.bounties === "object" ? raw.statsEarned.bounties : {},
    },
  };
}

export async function loadCurrency() {
  const raw = await kvGet(KV_KEY, null);
  cached = normalize(raw);
  if (!raw) await kvSet(KV_KEY, cached);
  return cached;
}

async function saveCurrency(next) {
  cached = normalize(next);
  await kvSet(KV_KEY, cached);
  document.dispatchEvent(new CustomEvent("kitsune:currency", { detail: cached }));
  return cached;
}

export async function getBalance() {
  const st = cached || (await loadCurrency());
  return st.balance;
}

export async function earnCurrency(amount, reason = "Reward", { silent = false } = {}) {
  const n = Math.floor(Number(amount) || 0);
  if (n <= 0) return cached || (await loadCurrency());
  const st = cached || (await loadCurrency());
  const entry = { id: `e_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, type: "earn", amount: n, reason, at: Date.now() };
  const next = await saveCurrency({
    ...st,
    balance: st.balance + n,
    lifetimeEarned: st.lifetimeEarned + n,
    ledger: [entry, ...st.ledger].slice(0, MAX_LEDGER),
  });
  if (!silent) toast(`+${n} Koban · ${reason}`);
  return next;
}

export async function spendCurrency(amount, reason = "Purchase") {
  const n = Math.floor(Number(amount) || 0);
  const st = cached || (await loadCurrency());
  if (n <= 0) return { ok: false, error: "Invalid amount.", state: st };
  if (st.balance < n) return { ok: false, error: `Need ${n - st.balance} more Koban.`, state: st };
  const entry = { id: `s_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, type: "spend", amount: n, reason, at: Date.now() };
  const next = await saveCurrency({
    ...st,
    balance: st.balance - n,
    lifetimeSpent: st.lifetimeSpent + n,
    ledger: [entry, ...st.ledger].slice(0, MAX_LEDGER),
  });
  return { ok: true, state: next };
}

export async function earnGoldKoban(amount, reason = "Gold Reward", { silent = false } = {}) {
  const n = Math.floor(Number(amount) || 0);
  if (n <= 0) return cached || (await loadCurrency());
  const st = cached || (await loadCurrency());
  const entry = { id: `eg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, type: "earn", unit: "gold", amount: n, reason, at: Date.now() };
  const next = await saveCurrency({
    ...st,
    goldBalance: st.goldBalance + n,
    lifetimeGoldEarned: st.lifetimeGoldEarned + n,
    ledger: [entry, ...st.ledger].slice(0, MAX_LEDGER),
  });
  if (!silent) toast(`+${n} Gold Koban ✨ · ${reason}`);
  return next;
}

export async function spendGoldKoban(amount, reason = "Gold Vault Purchase") {
  const n = Math.floor(Number(amount) || 0);
  const st = cached || (await loadCurrency());
  if (n <= 0) return { ok: false, error: "Invalid amount.", state: st };
  if (st.goldBalance < n) return { ok: false, error: `Need ${n - st.goldBalance} more Gold Koban.`, state: st };
  const entry = { id: `sg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, type: "spend", unit: "gold", amount: n, reason, at: Date.now() };
  const next = await saveCurrency({
    ...st,
    goldBalance: st.goldBalance - n,
    lifetimeGoldSpent: st.lifetimeGoldSpent + n,
    ledger: [entry, ...st.ledger].slice(0, MAX_LEDGER),
  });
  return { ok: true, state: next };
}

export async function forgeGoldKoban(count = 1) {
  const n = Math.max(1, Math.floor(Number(count) || 1));
  const cost = n * GOLD_FORGE_COST;
  const st = cached || (await loadCurrency());
  if (st.balance < cost) return { ok: false, error: `Need ${cost - st.balance} more Koban to forge ${n} Gold Koban.` };
  const spendEntry = { id: `fg_s_${Date.now()}`, type: "spend", unit: "koban", amount: cost, reason: `Forged ${n} Gold Koban`, at: Date.now() };
  const earnEntry = { id: `fg_e_${Date.now()}`, type: "earn", unit: "gold", amount: n, reason: `Forged from ${cost} Koban`, at: Date.now() };
  const next = await saveCurrency({
    ...st,
    balance: st.balance - cost,
    lifetimeSpent: st.lifetimeSpent + cost,
    goldBalance: st.goldBalance + n,
    lifetimeGoldEarned: st.lifetimeGoldEarned + n,
    ledger: [earnEntry, spendEntry, ...st.ledger].slice(0, MAX_LEDGER),
  });
  return { ok: true, amount: n, cost, state: next };
}

export async function meltGoldKoban(count = 1) {
  const n = Math.max(1, Math.floor(Number(count) || 1));
  const gain = n * GOLD_MELT_VALUE;
  const st = cached || (await loadCurrency());
  if (st.goldBalance < n) return { ok: false, error: `Need ${n} Gold Koban to melt.` };
  const spendEntry = { id: `mt_s_${Date.now()}`, type: "spend", unit: "gold", amount: n, reason: `Melted into ${gain} Koban`, at: Date.now() };
  const earnEntry = { id: `mt_e_${Date.now()}`, type: "earn", unit: "koban", amount: gain, reason: `Melted ${n} Gold Koban`, at: Date.now() };
  const next = await saveCurrency({
    ...st,
    goldBalance: st.goldBalance - n,
    lifetimeGoldSpent: st.lifetimeGoldSpent + n,
    balance: st.balance + gain,
    lifetimeEarned: st.lifetimeEarned + gain,
    ledger: [earnEntry, spendEntry, ...st.ledger].slice(0, MAX_LEDGER),
  });
  return { ok: true, amount: gain, spent: n, state: next };
}

export async function claimDailyAllowance() {
  const st = cached || (await loadCurrency());
  const t = today();
  if (st.lastDailyClaim === t) {
    return { ok: false, error: "Already claimed today's Koban allowance.", state: st };
  }
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yStr = today(yesterday);
  const streak = st.lastDailyClaim === yStr ? st.dailyClaimStreak + 1 : 1;
  const bonus = Math.min(25, (streak - 1) * 5);
  const total = 25 + bonus;
  const goldBonus = streak > 0 && streak % 7 === 0 ? 2 : 0;
  const entry = {
    id: `d_${Date.now()}`,
    type: "earn",
    unit: "koban",
    amount: total,
    reason: streak > 1 ? `Daily allowance (Day ${streak} streak)` : "Daily allowance",
    at: Date.now(),
  };
  const entries = [entry];
  if (goldBonus) {
    entries.unshift({ id: `dg_${Date.now()}`, type: "earn", unit: "gold", amount: goldBonus, reason: `Day ${streak} streak Gold Koban bonus`, at: Date.now() });
  }
  const next = await saveCurrency({
    ...st,
    balance: st.balance + total,
    lifetimeEarned: st.lifetimeEarned + total,
    goldBalance: st.goldBalance + goldBonus,
    lifetimeGoldEarned: st.lifetimeGoldEarned + goldBonus,
    lastDailyClaim: t,
    dailyClaimStreak: streak,
    ledger: [...entries, ...st.ledger].slice(0, MAX_LEDGER),
  });
  return { ok: true, amount: total, goldBonus, streak, state: next };
}

export async function buyShopItem(itemId) {
  const item = SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) return { ok: false, error: "Item not found." };
  const st = cached || (await loadCurrency());
  if (!item.consumable && st.unlocked.includes(item.id)) {
    return { ok: false, error: "You already own this item." };
  }
  if (item.gold) {
    if (st.goldBalance < item.cost) return { ok: false, error: `Need ${item.cost - st.goldBalance} more Gold Koban.` };
  } else if (st.balance < item.cost) {
    return { ok: false, error: `Need ${item.cost - st.balance} more Koban.` };
  }

  // Handle item-specific side effects before deducting, or validate capacity
  let rewardText = `Purchased ${item.name}`;
  if (item.id === "streak-freeze") {
    const stats = await kvGet("stats", { days: {}, finished: [] });
    const fz = { have: 0, used: [], start: "", weeks: 0, ...(stats.freeze || {}) };
    if (fz.have >= 2) return { ok: false, error: "You already hold the maximum 2 Streak Freezes." };
    fz.have += 1;
    stats.freeze = fz;
    await kvSet("stats", { ...stats });
    rewardText = "Streak Freeze added to your reading streak shield!";
  } else if (item.id === "den-xp-scroll" || item.id === "den-xp-tome") {
    const xpGain = item.id === "den-xp-tome" ? 500 : 150;
    const prev = Math.max(0, Math.floor(Number(await kvGet("denBonusXp", 0)) || 0));
    await kvSet("denBonusXp", prev + xpGain);
    rewardText = `+${xpGain} XP added to your Fox in the Den!`;
  } else if (item.id === "omikuji-reroll") {
    const log = (await kvGet("omikuji", {})) || {};
    if (log.d !== today()) return { ok: false, error: "You haven't drawn today's Fox Shrine fortune yet." };
    await kvSet("omikuji", { ...log, d: "" });
    rewardText = "Today's Fox Shrine fortune is ready to draw again!";
  } else if (item.id === "world-luck") {
    const world = (await kvGet("world", null)) || {};
    world.luck = (Number(world.luck) || 0) + 5;
    await kvSet("world", world);
    rewardText = "Foxfire Luck Charm activated (+5 Luck in Kitsune World)!";
  } else if (item.id === "world-mon-100" || item.id === "world-mon-500" || item.id === "world-mon-2000") {
    const add = item.id === "world-mon-2000" ? 2000 : item.id === "world-mon-500" ? 500 : 100;
    const world = (await kvGet("world", null)) || {};
    world.mon = (Number(world.mon) || 0) + add;
    await kvSet("world", world);
    rewardText = `Sent +${add.toLocaleString()} mon to Kitsune World!`;
  } else if (item.id === "bay-shells-150") {
    const world = (await kvGet("world", null)) || {};
    world.bay ||= {};
    world.bay.shells = (Number(world.bay.shells ?? 150) || 0) + 150;
    await kvSet("world", world);
    rewardText = "Sent +150 shells to Moonwake Bay!";
  } else if (item.id === "siege-shards-3") {
    const world = (await kvGet("world", null)) || {};
    world.siege ||= {};
    world.siege.shards = (Number(world.siege.shards) || 0) + 3;
    await kvSet("world", world);
    rewardText = "Sent +3 Ward Shards to Night Siege!";
  } else if (item.id === "xmas-bells-100" || item.id === "xmas-bells-300" || item.id === "xmas-bells-1000") {
    const add = item.id === "xmas-bells-1000" ? 1000 : item.id === "xmas-bells-300" ? 300 : 100;
    const xmas = (await kvGet("xmas", null)) || {};
    xmas.bells = (Number(xmas.bells) || 0) + add;
    await kvSet("xmas", xmas);
    rewardText = `Sent +${add.toLocaleString()} Snowbells to Winterfest!`;
  } else if (item.id === "koban-boost-2x") {
    if (st.boostDay === today()) return { ok: false, error: "2× Koban Boost is already active today!" };
    const spendRes = await spendCurrency(item.cost, item.name);
    if (!spendRes.ok) return spendRes;
    const next = await saveCurrency({ ...spendRes.state, boostDay: today() });
    return { ok: true, message: "2× Koban Reading Charm activated for today!", state: next };
  } else if (item.id === "gold-rush-charm") {
    if (st.goldRush && st.boostDay === today()) return { ok: false, error: "Gold Rush Blessing is already active!" };
    const spendRes = await spendGoldKoban(item.cost, item.name);
    if (!spendRes.ok) return spendRes;
    const next = await saveCurrency({ ...spendRes.state, boostDay: today(), goldRush: true });
    return { ok: true, message: "Gold Rush Blessing active! 2× Koban today + bonus Gold Koban on next finish!", state: next };
  } else if (item.id === "mystery-fortune") {
    const spendRes = await spendCurrency(item.cost, item.name);
    if (!spendRes.ok) return spendRes;
    const roll = Math.random();
    if (roll < 0.72) {
      const prize = 15 + Math.floor(Math.random() * 86); // 15..100
      await earnCurrency(prize, "Mystery Fortune Envelope", { silent: true });
      rewardText = `The envelope held ${prize} Koban!`;
    } else {
      const world = (await kvGet("world", null)) || {};
      const monPrize = 120;
      world.mon = (Number(world.mon) || 0) + monPrize;
      await kvSet("world", world);
      rewardText = `The envelope held ${monPrize} Foxhold mon!`;
    }
    return { ok: true, message: rewardText, state: cached };
  } else if (item.id === "gilded-chest") {
    const spendRes = await spendCurrency(item.cost, item.name);
    if (!spendRes.ok) return spendRes;
    const roll = Math.random();
    if (roll < 0.22) {
      const goldPrize = Math.random() < 0.35 ? 2 : 1;
      await earnGoldKoban(goldPrize, "Gilded Koban Chest", { silent: true });
      rewardText = `Rare find! The chest held ${goldPrize} Gold Koban ✨!`;
    } else if (roll < 0.72) {
      const prize = 60 + Math.floor(Math.random() * 241); // 60..300
      await earnCurrency(prize, "Gilded Koban Chest", { silent: true });
      rewardText = `Jackpot! The chest held ${prize} Koban!`;
    } else if (roll < 0.90) {
      const world = (await kvGet("world", null)) || {};
      world.mon = (Number(world.mon) || 0) + 400;
      await kvSet("world", world);
      rewardText = "The chest held 400 Foxhold mon!";
    } else {
      const stats = await kvGet("stats", { days: {}, finished: [] });
      const fz = { have: 0, used: [], start: "", weeks: 0, ...(stats.freeze || {}) };
      if (fz.have < 2) {
        fz.have += 1;
        stats.freeze = fz;
        await kvSet("stats", { ...stats });
        rewardText = "The chest held a Streak Freeze!";
      } else {
        await earnCurrency(160, "Gilded Koban Chest", { silent: true });
        rewardText = "The chest held 160 Koban!";
      }
    }
    return { ok: true, message: rewardText, state: cached };
  }

  const spendRes = item.gold
    ? await spendGoldKoban(item.cost, item.name)
    : await spendCurrency(item.cost, item.name);
  if (!spendRes.ok) return spendRes;

  let next = spendRes.state;
  if (!item.consumable) {
    const unlocked = [...new Set([...next.unlocked, item.id])];
    const patch = { ...next, unlocked };
    if (item.category === "titles" && !next.equippedTitle) patch.equippedTitle = item.id;
    next = await saveCurrency(patch);
  }
  return { ok: true, message: rewardText, state: next };
}

export async function equipTitle(titleId) {
  const st = cached || (await loadCurrency());
  if (titleId && !st.unlocked.includes(titleId)) return { ok: false, error: "Title not unlocked yet." };
  const next = await saveCurrency({ ...st, equippedTitle: titleId || "" });
  return { ok: true, state: next };
}

export async function syncReadingRewards({ silent = true } = {}) {
  if (settings.incognito) return;
  const st = cached || (await loadCurrency());
  const stats = await kvGet("stats", { days: {}, finished: [] });
  const days = stats.days || {};
  const dayValues = Object.values(days);

  const totalPages = dayValues.reduce((a, v) => a + (v.pages || 0), 0);
  const totalMins = Math.floor(dayValues.reduce((a, v) => a + (v.secs || 0) + (v.listen || 0), 0) / 60);
  const finished = Array.isArray(stats.finished) ? stats.finished : [];

  const se = {
    pages: st.statsEarned.pages || 0,
    mins: st.statsEarned.mins || 0,
    finishedIds: [...(st.statsEarned.finishedIds || [])],
    questsDays: { ...(st.statsEarned.questsDays || {}) },
  };

  let earnedTotal = 0;
  let earnedGoldTotal = 0;
  const reasons = [];
  const mult = st.boostDay === today() ? 2 : 1;
  let usedGoldRush = false;

  // 1 Koban per page in batches of 5 pages (2x if boostDay active)
  const pageBucketsNow = Math.floor(totalPages / 5);
  const pageBucketsOld = Math.floor(se.pages / 5);
  if (pageBucketsNow > pageBucketsOld) {
    const gain = (pageBucketsNow - pageBucketsOld) * 5 * mult;
    earnedTotal += gain;
    reasons.push(`${(pageBucketsNow - pageBucketsOld) * 5} pages read${mult > 1 ? " (2×)" : ""}`);
  }
  se.pages = Math.max(se.pages, totalPages);

  // 10 Koban per 10 minutes reading/listening (2x if boostDay active)
  const minBucketsNow = Math.floor(totalMins / 10);
  const minBucketsOld = Math.floor(se.mins / 10);
  if (minBucketsNow > minBucketsOld) {
    const gain = (minBucketsNow - minBucketsOld) * 10 * mult;
    earnedTotal += gain;
    reasons.push(`${(minBucketsNow - minBucketsOld) * 10} min read${mult > 1 ? " (2×)" : ""}`);
  }
  se.mins = Math.max(se.mins, totalMins);

  // 50 Koban + 1 Gold Koban per newly finished title (+1 bonus Gold Koban if Gold Rush active)
  const knownFinished = new Set(se.finishedIds);
  const newlyFinished = finished.filter((f) => f?.id && !knownFinished.has(f.id));
  if (newlyFinished.length) {
    earnedTotal += newlyFinished.length * 50 * mult;
    earnedGoldTotal += newlyFinished.length;
    if (st.goldRush) {
      earnedGoldTotal += 1;
      usedGoldRush = true;
    }
    for (const f of newlyFinished) se.finishedIds.push(f.id);
    reasons.push(newlyFinished.length === 1 ? "Finished a title" : `Finished ${newlyFinished.length} titles`);
  }

  // 25 Koban per daily Den quest completed today
  const tKey = today();
  const tDay = days[tKey] || {};
  const claimedToday = new Set(se.questsDays[tKey] || []);
  for (const [qid, , fn] of QUESTS) {
    const [have, need] = fn(tDay);
    if (have >= need && !claimedToday.has(qid)) {
      claimedToday.add(qid);
      earnedTotal += 25;
      reasons.push("Daily quest");
    }
  }
  se.questsDays[tKey] = [...claimedToday];

  if (earnedTotal > 0 || earnedGoldTotal > 0 || JSON.stringify(se) !== JSON.stringify(st.statsEarned)) {
    const fresh = cached || st;
    const newEntries = [];
    if (earnedTotal > 0) newEntries.push({ id: `r_${Date.now()}`, type: "earn", unit: "koban", amount: earnedTotal, reason: reasons.join(" · ") || "Reading reward", at: Date.now() });
    if (earnedGoldTotal > 0) newEntries.push({ id: `rg_${Date.now()}`, type: "earn", unit: "gold", amount: earnedGoldTotal, reason: usedGoldRush ? "Finished title + Gold Rush" : "Finished title Gold Koban", at: Date.now() });
    const ledger = newEntries.length ? [...newEntries, ...fresh.ledger].slice(0, MAX_LEDGER) : fresh.ledger;
    await saveCurrency({
      ...fresh,
      balance: fresh.balance + earnedTotal,
      lifetimeEarned: fresh.lifetimeEarned + earnedTotal,
      goldBalance: fresh.goldBalance + earnedGoldTotal,
      lifetimeGoldEarned: fresh.lifetimeGoldEarned + earnedGoldTotal,
      goldRush: usedGoldRush ? false : fresh.goldRush,
      ledger,
      statsEarned: se,
    });
    if ((earnedTotal > 0 || earnedGoldTotal > 0) && !silent) {
      const goldTxt = earnedGoldTotal > 0 ? ` +${earnedGoldTotal} Gold Koban ✨` : "";
      toast(`+${earnedTotal} Koban${goldTxt} · ${reasons[0] || "Reading reward"}`);
    }
  }
}

function weekKey(d = new Date()) {
  const dt = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  dt.setDate(dt.getDate() - dt.getDay());
  return today(dt);
}

export async function bountiesStatus() {
  const [cur, stats, highlights] = await Promise.all([
    cached ? Promise.resolve(cached) : loadCurrency(),
    kvGet("stats", { days: {}, finished: [] }),
    kvGet("highlights", {}),
  ]);
  const days = stats.days || {};
  const cutoff = Date.now() - 7 * 86400_000;
  let pages7 = 0, secs7 = 0, days7 = 0;
  for (const [k, v] of Object.entries(days)) {
    const t = new Date(k).getTime();
    if (!Number.isNaN(t) && t >= cutoff) {
      pages7 += v.pages || 0;
      secs7 += (v.secs || 0) + (v.listen || 0);
      if (v.pages || v.secs > 60 || v.listen > 60) days7 += 1;
    }
  }
  const metrics = {
    pages7,
    mins7: Math.floor(secs7 / 60),
    days7,
    highlights: Object.values(highlights || {}).reduce((a, l) => a + (Array.isArray(l) ? l.length : 0), 0),
    finished: Array.isArray(stats.finished) ? stats.finished.length : 0,
  };
  const wk = weekKey();
  const claimed = new Set(cur.statsEarned?.bounties?.[wk] || []);
  return BOUNTIES.map((b) => {
    const have = metrics[b.metric] || 0;
    return {
      ...b,
      have: Math.min(have, b.need),
      done: have >= b.need,
      claimed: claimed.has(b.id),
      pct: Math.min(1, have / b.need),
    };
  });
}

export async function claimBounty(bountyId) {
  const list = await bountiesStatus();
  const b = list.find((x) => x.id === bountyId);
  if (!b) return { ok: false, error: "Bounty not found." };
  if (b.claimed) return { ok: false, error: "Already claimed this week." };
  if (!b.done) return { ok: false, error: "Bounty not completed yet." };

  const st = cached || (await loadCurrency());
  const wk = weekKey();
  const bounties = { ...(st.statsEarned?.bounties || {}) };
  bounties[wk] = [...new Set([...(bounties[wk] || []), b.id])];

  const entries = [];
  if (b.rewardKoban > 0) entries.push({ id: `bn_${Date.now()}`, type: "earn", unit: "koban", amount: b.rewardKoban, reason: `Bounty: ${b.name}`, at: Date.now() });
  if (b.rewardGold > 0) entries.push({ id: `bng_${Date.now()}`, type: "earn", unit: "gold", amount: b.rewardGold, reason: `Bounty: ${b.name}`, at: Date.now() });

  const next = await saveCurrency({
    ...st,
    balance: st.balance + b.rewardKoban,
    lifetimeEarned: st.lifetimeEarned + b.rewardKoban,
    goldBalance: st.goldBalance + b.rewardGold,
    lifetimeGoldEarned: st.lifetimeGoldEarned + b.rewardGold,
    ledger: [...entries, ...st.ledger].slice(0, MAX_LEDGER),
    statsEarned: { ...st.statsEarned, bounties },
  });
  return { ok: true, bounty: b, state: next };
}

export async function spinTreasuryWheel(mode = "koban") {
  const st = cached || (await loadCurrency());
  if (mode === "gold") {
    const spendRes = await spendGoldKoban(1, "Golden Shrine Wheel");
    if (!spendRes.ok) return spendRes;
    const roll = Math.random();
    let prizeText = "";
    if (roll < 0.30) {
      const k = 120 + Math.floor(Math.random() * 231); // 120..350
      await earnCurrency(k, "Golden Wheel Prize", { silent: true });
      prizeText = `🪙 ${k} Koban!`;
    } else if (roll < 0.55) {
      const g = Math.random() < 0.3 ? 3 : 2;
      await earnGoldKoban(g, "Golden Wheel Jackpot", { silent: true });
      prizeText = `✨ ${g} Gold Koban Jackpot!`;
    } else if (roll < 0.80) {
      const world = (await kvGet("world", null)) || {};
      world.mon = (Number(world.mon) || 0) + 500;
      await kvSet("world", world);
      prizeText = "🏮 500 Foxhold mon!";
    } else {
      const xmas = (await kvGet("xmas", null)) || {};
      xmas.bells = (Number(xmas.bells) || 0) + 250;
      await kvSet("xmas", xmas);
      prizeText = "🔔 250 Winterfest Snowbells!";
    }
    const fresh = cached || spendRes.state;
    const next = await saveCurrency({ ...fresh, spins: (fresh.spins || 0) + 1 });
    return { ok: true, prize: prizeText, state: next };
  }

  const spendRes = await spendCurrency(25, "Shrine Wheel Spin");
  if (!spendRes.ok) return spendRes;
  const roll = Math.random();
  let prizeText = "";
  if (roll < 0.14) {
    await earnGoldKoban(1, "Shrine Wheel Rare Drop", { silent: true });
    prizeText = "✨ 1 Gold Koban (Rare!)";
  } else if (roll < 0.64) {
    const k = 10 + Math.floor(Math.random() * 81); // 10..90
    await earnCurrency(k, "Shrine Wheel Prize", { silent: true });
    prizeText = `🪙 ${k} Koban!`;
  } else if (roll < 0.84) {
    const world = (await kvGet("world", null)) || {};
    world.mon = (Number(world.mon) || 0) + 90;
    await kvSet("world", world);
    prizeText = "🏮 90 Foxhold mon!";
  } else {
    const xmas = (await kvGet("xmas", null)) || {};
    xmas.bells = (Number(xmas.bells) || 0) + 80;
    await kvSet("xmas", xmas);
    prizeText = "🔔 80 Winterfest Snowbells!";
  }
  const fresh = cached || spendRes.state;
  const next = await saveCurrency({ ...fresh, spins: (fresh.spins || 0) + 1 });
  return { ok: true, prize: prizeText, state: next };
}

export async function milestonesStatus() {
  const st = cached || (await loadCurrency());
  const claimed = new Set(st.milestonesClaimed || []);
  const metrics = {
    lifetimeEarned: st.lifetimeEarned || 0,
    lifetimeGoldEarned: st.lifetimeGoldEarned || 0,
    unlockedCount: (st.unlocked || []).length,
  };
  return CURRENCY_MILESTONES.map((m) => {
    const have = metrics[m.metric] || 0;
    return {
      ...m,
      have: Math.min(have, m.need),
      done: have >= m.need,
      claimed: claimed.has(m.id),
      pct: Math.min(1, have / m.need),
    };
  });
}

export async function claimMilestone(id) {
  const list = await milestonesStatus();
  const m = list.find((x) => x.id === id);
  if (!m) return { ok: false, error: "Milestone not found." };
  if (m.claimed) return { ok: false, error: "Milestone already claimed." };
  if (!m.done) return { ok: false, error: "Milestone not reached yet." };
  const st = cached || (await loadCurrency());
  const entries = [];
  if (m.rewardKoban > 0) entries.push({ id: `ms_${Date.now()}`, type: "earn", unit: "koban", amount: m.rewardKoban, reason: `Milestone: ${m.name}`, at: Date.now() });
  if (m.rewardGold > 0) entries.push({ id: `msg_${Date.now()}`, type: "earn", unit: "gold", amount: m.rewardGold, reason: `Milestone: ${m.name}`, at: Date.now() });
  const next = await saveCurrency({
    ...st,
    balance: st.balance + m.rewardKoban,
    lifetimeEarned: st.lifetimeEarned + m.rewardKoban,
    goldBalance: st.goldBalance + m.rewardGold,
    lifetimeGoldEarned: st.lifetimeGoldEarned + m.rewardGold,
    milestonesClaimed: [...new Set([...(st.milestonesClaimed || []), m.id])],
    ledger: [...entries, ...st.ledger].slice(0, MAX_LEDGER),
  });
  return { ok: true, milestone: m, state: next };
}

export async function wagerStatus() {
  const [st, stats] = await Promise.all([
    cached ? Promise.resolve(cached) : loadCurrency(),
    kvGet("stats", { days: {} }),
  ]);
  const t = today();
  const pagesToday = stats?.days?.[t]?.pages || 0;
  const w = st.wager && st.wager.day === t ? st.wager : null;
  return {
    active: w,
    pagesToday,
    targetPages: w?.targetPages || 15,
    readyToSettle: !!(w && !w.settled && pagesToday >= w.targetPages),
  };
}

export async function placeReadingWager(stake = 25) {
  const amount = Math.floor(Number(stake) || 0);
  if (![20, 50, 100].includes(amount)) return { ok: false, error: "Choose a 20, 50, or 100 Koban wager." };
  const st = cached || (await loadCurrency());
  const t = today();
  if (st.wager && st.wager.day === t) return { ok: false, error: "You already placed today's reading wager." };
  const spendRes = await spendCurrency(amount, `Daily Reading Wager (${amount} Koban)`);
  if (!spendRes.ok) return spendRes;
  const next = await saveCurrency({
    ...spendRes.state,
    wager: { day: t, stake: amount, targetPages: 15, settled: false },
  });
  return { ok: true, state: next };
}

export async function settleReadingWager() {
  const ws = await wagerStatus();
  if (!ws.active) return { ok: false, error: "No active wager today." };
  if (ws.active.settled) return { ok: false, error: "Today's wager is already settled." };
  if (!ws.readyToSettle) return { ok: false, error: `Read ${ws.targetPages - ws.pagesToday} more pages today to win!` };
  const payout = ws.active.stake * 2;
  const st = cached || (await loadCurrency());
  const entry = { id: `wg_${Date.now()}`, type: "earn", unit: "koban", amount: payout, reason: `Won Reading Wager (2× ${ws.active.stake})`, at: Date.now() };
  const next = await saveCurrency({
    ...st,
    balance: st.balance + payout,
    lifetimeEarned: st.lifetimeEarned + payout,
    wager: { ...ws.active, settled: true },
    ledger: [entry, ...st.ledger].slice(0, MAX_LEDGER),
  });
  return { ok: true, payout, state: next };
}

const VOUCHER_CODES = {
  KITSUNE: { koban: 50, gold: 0, label: "Welcome Fox Voucher" },
  NINETAILS: { koban: 100, gold: 0, label: "Nine-Tail Blessing" },
  GOLDENFOX: { koban: 0, gold: 2, label: "Golden Fox Mint" },
  READMORE: { koban: 75, gold: 1, label: "Scholar's Pouch" },
};

export async function redeemKobanCode(rawCode) {
  const code = String(rawCode || "").trim().toUpperCase();
  if (!code) return { ok: false, error: "Enter a voucher code." };
  const reward = VOUCHER_CODES[code];
  if (!reward) return { ok: false, error: "That voucher code isn't valid." };
  const st = cached || (await loadCurrency());
  if ((st.redeemedCodes || []).includes(code)) return { ok: false, error: "You already redeemed this voucher." };
  const entries = [];
  if (reward.koban > 0) entries.push({ id: `vc_${Date.now()}`, type: "earn", unit: "koban", amount: reward.koban, reason: `Voucher ${code}: ${reward.label}`, at: Date.now() });
  if (reward.gold > 0) entries.push({ id: `vcg_${Date.now()}`, type: "earn", unit: "gold", amount: reward.gold, reason: `Voucher ${code}: ${reward.label}`, at: Date.now() });
  const next = await saveCurrency({
    ...st,
    balance: st.balance + reward.koban,
    lifetimeEarned: st.lifetimeEarned + reward.koban,
    goldBalance: st.goldBalance + reward.gold,
    lifetimeGoldEarned: st.lifetimeGoldEarned + reward.gold,
    redeemedCodes: [...(st.redeemedCodes || []), code],
    ledger: [...entries, ...st.ledger].slice(0, MAX_LEDGER),
  });
  return { ok: true, code, reward, state: next };
}

export async function playCoinFlip(choice = "fox", stake = 15, unit = "koban") {
  const side = choice === "moon" ? "moon" : "fox";
  const amount = Math.max(1, Math.floor(Number(stake) || 15));
  if (unit === "gold") {
    const spendRes = await spendGoldKoban(amount, `Coin Flip (${side})`);
    if (!spendRes.ok) return spendRes;
    const outcome = Math.random() < 0.5 ? "fox" : "moon";
    const won = outcome === side;
    if (won) {
      await earnGoldKoban(amount * 2, `Won Coin Flip (${outcome})`, { silent: true });
    }
    return { ok: true, won, outcome, payout: won ? amount * 2 : 0, unit: "gold", state: cached };
  }
  const spendRes = await spendCurrency(amount, `Coin Flip (${side})`);
  if (!spendRes.ok) return spendRes;
  const outcome = Math.random() < 0.5 ? "fox" : "moon";
  const won = outcome === side;
  if (won) {
    await earnCurrency(amount * 2, `Won Coin Flip (${outcome})`, { silent: true });
  }
  return { ok: true, won, outcome, payout: won ? amount * 2 : 0, unit: "koban", state: cached };
}

export async function depositWorldMon(monAmount = 250) {
  const n = Math.max(250, Math.floor(Number(monAmount) || 250));
  const world = (await kvGet("world", null)) || {};
  const have = Number(world.mon) || 0;
  if (have < n) return { ok: false, error: `Need ${n - have} more Foxhold mon in Kitsune World.` };
  world.mon = have - n;
  await kvSet("world", world);

  const st = cached || (await loadCurrency());
  if (n >= 1000) {
    const goldGain = Math.floor(n / 500);
    const entry = { id: `wm_${Date.now()}`, type: "earn", unit: "gold", amount: goldGain, reason: `Deposited ${n.toLocaleString()} Foxhold mon`, at: Date.now() };
    const next = await saveCurrency({
      ...st,
      goldBalance: st.goldBalance + goldGain,
      lifetimeGoldEarned: st.lifetimeGoldEarned + goldGain,
      ledger: [entry, ...st.ledger].slice(0, MAX_LEDGER),
    });
    return { ok: true, goldGain, kobanGain: 0, state: next };
  }
  const kobanGain = Math.floor(n / 5);
  const entry = { id: `wm_${Date.now()}`, type: "earn", unit: "koban", amount: kobanGain, reason: `Deposited ${n.toLocaleString()} Foxhold mon`, at: Date.now() };
  const next = await saveCurrency({
    ...st,
    balance: st.balance + kobanGain,
    lifetimeEarned: st.lifetimeEarned + kobanGain,
    ledger: [entry, ...st.ledger].slice(0, MAX_LEDGER),
  });
  return { ok: true, kobanGain, goldGain: 0, state: next };
}

export async function crossBalances() {
  const [cur, world, xmas] = await Promise.all([
    cached ? Promise.resolve(cached) : loadCurrency(),
    kvGet("world", null),
    kvGet("xmas", null),
  ]);
  return {
    koban: cur.balance,
    goldKoban: cur.goldBalance,
    mon: Number(world?.mon) || 0,
    shells: Number(world?.bay?.shells ?? 0) || 0,
    bells: Number(xmas?.bells) || 0,
  };
}

export function startCurrency() {
  if (listenersStarted) return loadCurrency();
  listenersStarted = true;
  document.addEventListener("kitsune:stat", () => { syncReadingRewards({ silent: false }).catch(() => {}); });
  document.addEventListener("kitsune:finished", () => { syncReadingRewards({ silent: false }).catch(() => {}); });
  document.addEventListener("kitsune:done", () => { syncReadingRewards({ silent: false }).catch(() => {}); });
  return loadCurrency().then(async (st) => {
    await syncReadingRewards({ silent: true });
    document.dispatchEvent(new CustomEvent("kitsune:currency", { detail: cached || st }));
    return cached || st;
  });
}
