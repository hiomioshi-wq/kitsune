// Kitsune Arcade & Card Sanctuary: 4 playable mini-games, 24 collectible Foxfire cards,
// rotating Daily Contracts synced with reading stats, and the 20-tier Lantern Season Pass.
import { $, $$, esc, icon, modal, toast, today } from "../util.js";
import { kvGet, lib, coverSrc, streak, settings } from "../store.js";
import { earnCurrency, spendCurrency, earnGoldKoban, loadCurrency } from "../currency.js";
import { setCrumbs } from "../main.js";

const KEY = "kitsune.arcade.v1";

/* ── Collectible Card Catalog (24 cards across 4 rarities) ─────────────────── */
const RARITY = {
  common: { label: "Common", color: "#8fa1c2", shards: 10, craft: 40, weight: 58 },
  rare:   { label: "Rare",   color: "#4aa8ff", shards: 25, craft: 90, weight: 28 },
  epic:   { label: "Epic",   color: "#b47aff", shards: 60, craft: 220, weight: 11 },
  mythic: { label: "Mythic", color: "#ffb84d", shards: 150, craft: 520, weight: 3 },
};

const CARDS = [
  // Common (8)
  { id: "c-paper-lantern", name: "Paper Lantern", rarity: "common", element: "Light", power: 18, c1: "#f6c177", c2: "#4b2c20", glyph: "🏮", lore: "Hung outside quiet bookshops to guide late-night readers home." },
  { id: "c-ink-brush", name: "Worn Ink Brush", rarity: "common", element: "Ink", power: 20, c1: "#90a4c7", c2: "#1f2a44", glyph: "🖌️", lore: "Its bristles remember every marginalia note ever scratched." },
  { id: "c-tea-cup", name: "Matcha Reading Cup", rarity: "common", element: "Calm", power: 16, c1: "#7fb685", c2: "#1c3324", glyph: "🍵", lore: "Stays gently warm for exactly one chapter." },
  { id: "c-origami-fox", name: "Folded Fox", rarity: "common", element: "Paper", power: 22, c1: "#ef8d52", c2: "#452319", glyph: "🦊", lore: "Tucked between pages as a bookmark that never loses your place." },
  { id: "c-rain-window", name: "Rain-Streaked Glass", rarity: "common", element: "Calm", power: 19, c1: "#76b0d6", c2: "#1b2e42", glyph: "🌧️", lore: "The finest reading soundtrack money cannot buy." },
  { id: "c-bookmark-ribbon", name: "Crimson Ribbon", rarity: "common", element: "Paper", power: 17, c1: "#df6070", c2: "#3b1721", glyph: "🔖", lore: "Marks the exact heartbeat where a plot twists." },
  { id: "c-brass-key", name: "Archive Key", rarity: "common", element: "Lore", power: 21, c1: "#d9b46c", c2: "#3b2c15", glyph: "🗝️", lore: "Opens the dusty drawer labeled 'Unread Classics'." },
  { id: "c-maple-leaf", name: "Pressed Maple", rarity: "common", element: "Calm", power: 15, c1: "#e06d53", c2: "#3d1e19", glyph: "🍁", lore: "Discovered flattened inside a forgotten secondhand novel." },
  // Rare (7)
  { id: "c-night-owl", name: "Midnight Archivist", rarity: "rare", element: "Lore", power: 42, c1: "#6aa8ff", c2: "#13264d", glyph: "🦉", lore: "Reads by moonlight and catalogs every footnote by memory." },
  { id: "c-koban-pouch", name: "Gilded Koban Pouch", rarity: "rare", element: "Fortune", power: 45, c1: "#f5c451", c2: "#47310e", glyph: "🪙", lore: "Clinks softly whenever a daily reading goal is completed." },
  { id: "c-shrine-bell", name: "Suzu Shrine Bell", rarity: "rare", element: "Spirit", power: 44, c1: "#ff8c73", c2: "#3f1b24", glyph: "🔔", lore: "One clear ring clears distraction from a wandering mind." },
  { id: "c-star-compass", name: "Atlas Compass", rarity: "rare", element: "Light", power: 47, c1: "#72d6c9", c2: "#13363b", glyph: "🧭", lore: "Points north toward the story you need most right now." },
  { id: "c-jade-scroll", name: "Jade Scroll", rarity: "rare", element: "Lore", power: 48, c1: "#5ed09b", c2: "#12382b", glyph: "📜", lore: "Unrolls endlessly with tales of wandering fox spirits." },
  { id: "c-crane-courier", name: "Ink-Winged Crane", rarity: "rare", element: "Paper", power: 43, c1: "#a8c7ff", c2: "#1c2d4f", glyph: "🕊️", lore: "Delivers postcards from fictional cities across the sea." },
  { id: "c-moon-teahouse", name: "Moonlit Teahouse", rarity: "rare", element: "Calm", power: 46, c1: "#8cb4f5", c2: "#1a2142", glyph: "🏮", lore: "Open only between midnight and the turning of the last page." },
  // Epic (6)
  { id: "c-twin-tail", name: "Twin-Tail Scribe", rarity: "epic", element: "Spirit", power: 72, c1: "#c084fc", c2: "#2d164a", glyph: "✨", lore: "Writes parallel endings at once so no reader leaves sad." },
  { id: "c-storm-ink", name: "Tempest Inkwell", rarity: "epic", element: "Ink", power: 76, c1: "#7a9cff", c2: "#161f47", glyph: "⛈️", lore: "Thunder crackles when a climax reaches its final line." },
  { id: "c-crimson-torii", name: "Eternal Torii Gate", rarity: "epic", element: "Spirit", power: 79, c1: "#ff6b6b", c2: "#42111f", glyph: "⛩️", lore: "Step beneath it to walk directly into your favorite chapter." },
  { id: "c-astronomer", name: "Constellation Keeper", rarity: "epic", element: "Light", power: 75, c1: "#9d8cff", c2: "#1c1845", glyph: "🔭", lore: "Names a star after every completed series." },
  { id: "c-clockwork-press", name: "Clockwork Press", rarity: "epic", element: "Paper", power: 74, c1: "#e8a87c", c2: "#3f2419", glyph: "⚙️", lore: "Prints golden editions of every story you read twice." },
  { id: "c-sakura-oracle", name: "Sakura Oracle", rarity: "epic", element: "Calm", power: 78, c1: "#ff9ed2", c2: "#421834", glyph: "🌸", lore: "Petals scatter into prophecies of your next great read." },
  // Mythic (3)
  { id: "c-nine-tail", name: "Nine-Tail Sovereign", rarity: "mythic", element: "Spirit", power: 120, c1: "#ffcf66", c2: "#4a1c17", glyph: "👑", lore: "Guardian of the Grand Kitsune Archive since the first printed page." },
  { id: "c-astral-library", name: "The Astral Library", rarity: "mythic", element: "Lore", power: 118, c1: "#9be7ff", c2: "#191c4d", glyph: "🌌", lore: "Every book ever written, dreamed, or unfinished glows on its shelves." },
  { id: "c-foxfire-crown", name: "Solstice Foxfire", rarity: "mythic", element: "Light", power: 125, c1: "#ff9d42", c2: "#3d122f", glyph: "🔥", lore: "An undying lantern lit by readers who kept their flame alive." },
];

/* ── Season Pass: 20 Tiers ("Lantern Season") ──────────────────────────────── */
const SEASON_XP_PER_TIER = 100;
const SEASON_TIERS = [
  { tier: 1,  label: "+30 Koban",       koban: 30,  gold: 0, shards: 0 },
  { tier: 2,  label: "+25 Shards",      koban: 0,   gold: 0, shards: 25 },
  { tier: 3,  label: "+45 Koban",       koban: 45,  gold: 0, shards: 0 },
  { tier: 4,  label: "+1 Free Card",    koban: 0,   gold: 0, shards: 0, freePull: "rare" },
  { tier: 5,  label: "+75 Koban",       koban: 75,  gold: 0, shards: 0 },
  { tier: 6,  label: "+40 Shards",      koban: 0,   gold: 0, shards: 40 },
  { tier: 7,  label: "+60 Koban",       koban: 60,  gold: 0, shards: 0 },
  { tier: 8,  label: "+1 Gold Koban",   koban: 0,   gold: 1, shards: 0 },
  { tier: 9,  label: "+90 Koban",       koban: 90,  gold: 0, shards: 0 },
  { tier: 10, label: "+1 Epic Card",    koban: 0,   gold: 0, shards: 0, freePull: "epic" },
  { tier: 11, label: "+60 Shards",      koban: 0,   gold: 0, shards: 60 },
  { tier: 12, label: "+100 Koban",      koban: 100, gold: 0, shards: 0 },
  { tier: 13, label: "+1 Gold Koban",   koban: 0,   gold: 1, shards: 0 },
  { tier: 14, label: "+120 Koban",      koban: 120, gold: 0, shards: 0 },
  { tier: 15, label: "+100 Shards",     koban: 0,   gold: 0, shards: 100 },
  { tier: 16, label: "+150 Koban",      koban: 150, gold: 0, shards: 0 },
  { tier: 17, label: "+2 Gold Koban",   koban: 0,   gold: 2, shards: 0 },
  { tier: 18, label: "+140 Shards",     koban: 0,   gold: 0, shards: 140 },
  { tier: 19, label: "+200 Koban",      koban: 200, gold: 0, shards: 0 },
  { tier: 20, label: "Mythic Card + 3 Gold", koban: 250, gold: 3, shards: 0, freePull: "mythic" },
];

/* ── Typing Passages (Inkwell Sprint) ──────────────────────────────────────── */
const PASSAGES = [
  { src: "Kitsune Folklore", text: "Under the lantern tree where ink meets starlight, a quiet fox gathers every unfinished story and keeps it warm until morning." },
  { src: "The Night Library", text: "Between the hush of rain and the turning of a crisp page, whole cities wake inside a single lamp-lit room." },
  { src: "Kitsu Delivers", text: "Every parcel carried across the sleeping rooftops holds a letter someone waited all autumn to read." },
  { src: "Classic Verse", text: "A room without books is like a sky without stars; turn one small page and the whole horizon opens wide." },
  { src: "Archive Note", text: "The best bookmarks are train tickets, dried maple leaves, and the quiet promise to return tomorrow night." },
  { src: "Winter Lanterns", text: "Snow softens the temple bells while the kettle hums gently beside an open volume of midnight adventures." },
];

/* ── Cipher Word Bank (Foxfire Cipher) ─────────────────────────────────────── */
const CIPHER_WORDS = [
  { word: "KITSUNE", hint: "Mythical Japanese fox spirit" },
  { word: "LIBRARY", hint: "A sanctuary full of stories" },
  { word: "LANTERN", hint: "Glowing paper light in the night" },
  { word: "CHAPTER", hint: "One division of a novel" },
  { word: "ORIGAMI", hint: "Art of folding paper" },
  { word: "COMPASS", hint: "Points you toward the right path" },
  { word: "PROLOGUE", hint: "Opening scene before chapter one" },
  { word: "EPILOGUE", hint: "Closing note after the finale" },
  { word: "BOOKMARK", hint: "Holds your exact page" },
  { word: "MANUSCRIPT", hint: "Author's draft before printing" },
  { word: "FOLKLORE", hint: "Traditional myths and tales" },
  { word: "INKWELL", hint: "Glass vessel for writing fluid" },
  { word: "MANGAKA", hint: "Creator of Japanese comics" },
  { word: "ARCHIVE", hint: "Vault preserving old records" },
  { word: "PARABLE", hint: "Short story with a moral" },
  { word: "CHRONICLE", hint: "Written record across time" },
  { word: "SONNET", hint: "Fourteen-line poem" },
  { word: "ODYSSEY", hint: "A long, wandering journey" },
  { word: "ALCHEMY", hint: "Turning ordinary ink into gold" },
  { word: "STARLIGHT", hint: "Soft glow over a quiet roof" },
];

/* ── Persistent State Helpers ──────────────────────────────────────────────── */
function defaultState() {
  return {
    xp: 0,
    shards: 30,
    pity: 0,
    pulls: 0,
    cards: {},         // { cardId: count }
    claimedTiers: [],  // [1, 2, ...]
    dailyDay: today(),
    daily: { games: 0, wins: 0, cipher: 0, dashBest: 0, kobanEarned: 0, claimed: [] },
    best: { matchEasy: 0, matchMed: 0, matchHard: 0, wpm: 0, cipherStreak: 0, dash: 0 },
    totals: { games: 0, wins: 0, wordsTyped: 0, ciphers: 0 },
  };
}

function loadState() {
  try {
    const d = today();
    const raw = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!raw || typeof raw !== "object") return defaultState();
    const st = { ...defaultState(), ...raw };
    st.best = { ...defaultState().best, ...(raw.best || {}) };
    st.totals = { ...defaultState().totals, ...(raw.totals || {}) };
    st.cards = { ...(raw.cards || {}) };
    st.claimedTiers = Array.isArray(raw.claimedTiers) ? raw.claimedTiers : [];
    if (st.dailyDay !== d) {
      st.dailyDay = d;
      st.daily = defaultState().daily;
    } else {
      st.daily = { ...defaultState().daily, ...(raw.daily || {}), claimed: Array.isArray(raw.daily?.claimed) ? raw.daily.claimed : [] };
    }
    return st;
  } catch {
    return defaultState();
  }
}

function saveState(st) {
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {}
}

function grantXP(st, amount) {
  st.xp = (st.xp || 0) + Math.max(0, Math.round(amount));
}

function currentTier(xp) {
  return Math.min(SEASON_TIERS.length, Math.floor((xp || 0) / SEASON_XP_PER_TIER));
}

function levelInfo(xp) {
  const lvl = 1 + Math.floor((xp || 0) / 100);
  const inLvl = (xp || 0) % 100;
  return { lvl, inLvl, pct: inLvl };
}

function cardById(id) {
  return CARDS.find((c) => c.id === id);
}

function rollCard(st, guaranteedMinRarity = null) {
  st.pulls = (st.pulls || 0) + 1;
  st.pity = (st.pity || 0) + 1;
  let rarity = guaranteedMinRarity;
  if (!rarity) {
    if (st.pity >= 10) {
      rarity = Math.random() < 0.2 ? "mythic" : "epic";
    } else {
      const total = Object.values(RARITY).reduce((s, r) => s + r.weight, 0);
      let roll = Math.random() * total;
      for (const [key, r] of Object.entries(RARITY)) {
        roll -= r.weight;
        if (roll <= 0) { rarity = key; break; }
      }
      rarity ||= "common";
    }
  }
  if (rarity === "epic" || rarity === "mythic") st.pity = 0;
  const pool = CARDS.filter((c) => c.rarity === rarity);
  const card = pool[Math.floor(Math.random() * pool.length)];
  const ownedBefore = st.cards[card.id] || 0;
  st.cards[card.id] = ownedBefore + 1;
  let shardsAdded = 0;
  if (ownedBefore > 0) {
    shardsAdded = RARITY[card.rarity].shards;
    st.shards = (st.shards || 0) + shardsAdded;
  }
  return { card, isNew: ownedBefore === 0, shardsAdded };
}

function buildContracts(st, readingPages, readingGoal, curStreak) {
  return [
    { id: "d-play1",   title: "Warm Up the Arcade",    desc: "Play any Arcade mini-game today.",          progress: st.daily.games,  target: 1,  koban: 20, xp: 25 },
    { id: "d-win2",    title: "Foxfire Victor",        desc: "Win or complete 2 Arcade runs today.",      progress: st.daily.wins,   target: 2,  koban: 35, xp: 40 },
    { id: "d-cipher3", title: "Word Weaver",           desc: "Solve 3 Foxfire Cipher words today.",       progress: st.daily.cipher, target: 3,  koban: 30, xp: 35 },
    { id: "d-dash150", title: "Rooftop Sprinter",      desc: "Score 150+ in Kitsune Dash today.",         progress: st.daily.dashBest, target: 150, koban: 45, xp: 50 },
    { id: "d-read",    title: "Daily Page Tribute",    desc: `Hit today's reading goal (${readingGoal} pages).`, progress: readingPages, target: Math.max(1, readingGoal), koban: 50, xp: 60 },
    { id: "d-streak",  title: "Keeper of the Flame",   desc: "Maintain a 2+ day reading streak.",         progress: curStreak,     target: 2,  koban: 40, xp: 45 },
  ];
}

// Exported so Home can show a live badge count of claimable Arcade rewards.
export function unclaimedArcadeCount() {
  try {
    const st = loadState();
    const tier = currentTier(st.xp);
    const passReady = SEASON_TIERS.filter((t) => t.tier <= tier && !st.claimedTiers.includes(t.tier)).length;
    const contracts = buildContracts(st, 0, settings.goal || 20, 0);
    const cReady = contracts.filter((c) => c.progress >= c.target && !st.daily.claimed.includes(c.id)).length;
    return passReady + cReady;
  } catch {
    return 0;
  }
}

function cardSvgArt(card) {
  return `<svg viewBox="0 0 180 120" class="arc-card-art" aria-hidden="true">
    <defs>
      <linearGradient id="g-${esc(card.id)}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${card.c1}"/>
        <stop offset="100%" stop-color="${card.c2}"/>
      </linearGradient>
      <radialGradient id="r-${esc(card.id)}" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stop-color="rgba(255,255,255,0.35)"/>
        <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
      </radialGradient>
    </defs>
    <rect width="180" height="120" rx="12" fill="url(#g-${esc(card.id)})"/>
    <circle cx="90" cy="56" r="44" fill="url(#r-${esc(card.id)})"/>
    <circle cx="90" cy="56" r="34" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.5" stroke-dasharray="4 4"/>
    <circle cx="28" cy="24" r="2" fill="rgba(255,255,255,0.6)"/>
    <circle cx="154" cy="20" r="1.5" fill="rgba(255,255,255,0.7)"/>
    <circle cx="144" cy="96" r="2.2" fill="rgba(255,255,255,0.5)"/>
    <circle cx="34" cy="92" r="1.4" fill="rgba(255,255,255,0.55)"/>
    <text x="90" y="70" text-anchor="middle" font-size="44">${card.glyph}</text>
  </svg>`;
}

function renderCardTile(card, owned = 0, { compact = false } = {}) {
  const r = RARITY[card.rarity];
  return `<button type="button" class="arc-card arc-r-${card.rarity}${owned > 0 ? " is-owned" : " is-locked"}${compact ? " is-compact" : ""}" data-card-id="${esc(card.id)}" style="--rc:${r.color}">
    <div class="arc-card-top">
      <span class="arc-rarity">${r.label}</span>
      <span class="arc-pwr mono">⚡${card.power}</span>
    </div>
    ${cardSvgArt(card)}
    <div class="arc-card-body">
      <strong>${esc(card.name)}</strong>
      <span class="arc-elem">${esc(card.element)}</span>
    </div>
    ${owned > 1 ? `<span class="arc-owned-badge mono">×${owned}</span>` : owned === 0 ? `<span class="arc-lock-badge">Locked</span>` : ""}
  </button>`;
}

/* ── Main View Render ──────────────────────────────────────────────────────── */
export async function render(view, sub = "") {
  setCrumbs([["Arcade & Cards", "arcade"]]);

  const initialTab = ["hub", "games", "cards", "contracts", "pass"].includes(sub)
    ? sub
    : ["match", "sprint", "cipher", "dash"].includes(sub)
      ? "games"
      : "hub";
  let activeGame = ["match", "sprint", "cipher", "dash"].includes(sub) ? sub : "dash";
  let activeTab = initialTab;
  let cardFilter = "all";
  let dashCleanup = null;
  let cipherTimer = null;

  const stopLoops = () => {
    if (dashCleanup) { dashCleanup(); dashCleanup = null; }
    if (cipherTimer) { clearInterval(cipherTimer); cipherTimer = null; }
  };

  const getContext = async () => {
    const st = loadState();
    const cur = await loadCurrency();
    const bal = { koban: cur?.balance ?? 0, goldKoban: cur?.goldBalance ?? 0 };
    const readingStats = await kvGet("stats", { days: {} });
    const pagesToday = readingStats?.days?.[today()]?.pages || 0;
    const goal = Math.max(1, settings.goal || 20);
    const curStreak = await streak();
    return { st, bal, pagesToday, goal, curStreak };
  };

  const showCardInspect = (cardId) => {
    const st = loadState();
    const card = cardById(cardId);
    if (!card) return;
    const r = RARITY[card.rarity];
    const owned = st.cards[card.id] || 0;
    const canCraft = st.shards >= r.craft;
    const m = modal({
      title: card.name,
      body: `<div class="arc-inspect" style="--rc:${r.color}">
        <div class="arc-inspect-art arc-r-${card.rarity}">${cardSvgArt(card)}</div>
        <div class="arc-inspect-meta">
          <div class="chips">
            <span class="chip" style="border-color:${r.color};color:${r.color}">${r.label}</span>
            <span class="chip">${esc(card.element)}</span>
            <span class="chip mono">Power ${card.power}</span>
            <span class="chip mono">${owned > 0 ? `Owned ×${owned}` : "Unowned"}</span>
          </div>
          <p class="arc-lore">“${esc(card.lore)}”</p>
          <p class="muted" style="margin:0;font-size:13px">Duplicate pulls convert to <strong>+${r.shards} Shards</strong>. Crafting costs <strong>${r.craft} Shards</strong> (you have ${st.shards}).</p>
        </div>
      </div>`,
      actions: `<button class="btn" type="button" data-close>Close</button>
        <button class="btn btn-accent" type="button" id="arc-craft-btn" ${canCraft ? "" : "disabled"}>Craft for ${r.craft} Shards</button>`,
    });
    $("#arc-craft-btn", m.root)?.addEventListener("click", () => {
      const cur = loadState();
      if (cur.shards < r.craft) return;
      cur.shards -= r.craft;
      cur.cards[card.id] = (cur.cards[card.id] || 0) + 1;
      grantXP(cur, 20);
      saveState(cur);
      m.close();
      toast(`Crafted ${card.glyph} ${card.name}! (+20 Season XP)`);
      draw();
    });
  };

  const showPackReveal = (results) => {
    const m = modal({
      title: results.length > 1 ? `Pack Opened (${results.length} Cards)` : "Card Summoned!",
      body: `<div class="arc-reveal-grid">
        ${results.map((res) => `<div class="arc-reveal-item">
          ${renderCardTile(res.card, loadState().cards[res.card.id] || 1)}
          <div class="arc-reveal-tag">
            ${res.isNew ? `<span class="arc-new">NEW!</span>` : `<span class="muted mono">Dupe → +${res.shardsAdded} Shards</span>`}
          </div>
        </div>`).join("")}
      </div>`,
      actions: `<button class="btn btn-accent" type="button" data-close>Awesome!</button>`,
    });
    m.root.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-card-id]");
      if (btn) showCardInspect(btn.dataset.cardId);
    });
  };

  /* ── Sub-renderers ─────────────────────────────────────────────────────── */
  const renderHub = ({ st, bal, pagesToday, goal, curStreak }) => {
    const lv = levelInfo(st.xp);
    const ownedCount = Object.keys(st.cards).filter((k) => st.cards[k] > 0).length;
    const contracts = buildContracts(st, pagesToday, goal, curStreak);
    const readyContracts = contracts.filter((c) => c.progress >= c.target && !st.daily.claimed.includes(c.id)).length;
    const tier = currentTier(st.xp);
    const readyPass = SEASON_TIERS.filter((t) => t.tier <= tier && !st.claimedTiers.includes(t.tier)).length;

    return `
      <div class="arc-hero-grid">
        <div class="arc-hero-card">
          <div class="arc-hero-top">
            <div>
              <p class="eyebrow">Lantern Season · Level ${lv.lvl}</p>
              <h2 class="h2" style="margin:2px 0 6px">Kitsune Arcade &amp; Card Sanctuary</h2>
              <p class="muted" style="margin:0;max-width:52ch">Play 4 fast mini-games, pull 24 collectible Foxfire cards, complete reading-linked Daily Contracts, and climb the 20-tier Season Pass.</p>
            </div>
            <div class="arc-hero-badges">
              <div class="arc-stat-pill"><span>Koban</span><strong class="mono">${bal.koban ?? 0}</strong></div>
              <div class="arc-stat-pill"><span>Gold</span><strong class="mono">${bal.goldKoban ?? 0}</strong></div>
              <div class="arc-stat-pill"><span>Shards</span><strong class="mono">${st.shards}</strong></div>
            </div>
          </div>
          <div class="arc-xp-row">
            <span class="mono">XP ${st.xp} · Tier ${tier}/${SEASON_TIERS.length}</span>
            <span class="mono">${lv.inLvl}/100 to Lv.${lv.lvl + 1}</span>
          </div>
          <div class="arc-xp-bar"><i style="width:${lv.pct}%"></i></div>
          <div class="arc-hero-actions">
            <button type="button" class="btn btn-accent" data-tab-jump="games" data-game="dash">${icon("play")}Play Kitsune Dash</button>
            <button type="button" class="btn" data-tab-jump="cards">${icon("star")}Open Card Packs (${ownedCount}/${CARDS.length})</button>
            ${readyContracts > 0 ? `<button type="button" class="btn" data-tab-jump="contracts">Claim ${readyContracts} Contract${readyContracts > 1 ? "s" : ""}</button>` : ""}
            ${readyPass > 0 ? `<button type="button" class="btn" data-tab-jump="pass">Claim ${readyPass} Pass Reward${readyPass > 1 ? "s" : ""}</button>` : ""}
          </div>
        </div>
      </div>

      <section class="arc-section">
        <div class="section-head"><h3 class="h3">Arcade Floor</h3><button class="link-btn" type="button" data-tab-jump="games">See all games ${icon("next")}</button></div>
        <div class="arc-tile-grid">
          <button type="button" class="arc-game-tile" data-tab-jump="games" data-game="dash">
            <span class="arc-gt-ico">🦊</span>
            <strong>Kitsune Dash</strong>
            <span class="muted">Endless canvas rooftop runner</span>
            <span class="arc-gt-meta mono">Best: ${st.best.dash || 0}</span>
          </button>
          <button type="button" class="arc-game-tile" data-tab-jump="games" data-game="match">
            <span class="arc-gt-ico">🃏</span>
            <strong>Story Match</strong>
            <span class="muted">Flip pairs from your library</span>
            <span class="arc-gt-meta mono">Wins: ${st.totals.wins || 0}</span>
          </button>
          <button type="button" class="arc-game-tile" data-tab-jump="games" data-game="sprint">
            <span class="arc-gt-ico">⌨️</span>
            <strong>Inkwell Sprint</strong>
            <span class="muted">Literary speed typing</span>
            <span class="arc-gt-meta mono">Best: ${st.best.wpm || 0} WPM</span>
          </button>
          <button type="button" class="arc-game-tile" data-tab-jump="games" data-game="cipher">
            <span class="arc-gt-ico">🔮</span>
            <strong>Foxfire Cipher</strong>
            <span class="muted">Unscramble lore &amp; book terms</span>
            <span class="arc-gt-meta mono">Best streak: ${st.best.cipherStreak || 0}</span>
          </button>
        </div>
      </section>

      <section class="arc-section">
        <div class="section-head"><h3 class="h3">Today's Snapshot</h3><button class="link-btn" type="button" data-tab-jump="contracts">All contracts ${icon("next")}</button></div>
        <div class="arc-kpi-row">
          <div class="arc-kpi"><span class="muted">Games Today</span><strong class="mono">${st.daily.games}</strong></div>
          <div class="arc-kpi"><span class="muted">Koban Earned</span><strong class="mono">+${st.daily.kobanEarned}</strong></div>
          <div class="arc-kpi"><span class="muted">Cards Collected</span><strong class="mono">${ownedCount} / ${CARDS.length}</strong></div>
          <div class="arc-kpi"><span class="muted">Reading Pages</span><strong class="mono">${pagesToday} / ${goal}</strong></div>
          <div class="arc-kpi"><span class="muted">Pity Counter</span><strong class="mono">${st.pity} / 10</strong></div>
        </div>
      </section>
    `;
  };

  const renderGamesShell = () => `
    <div class="arc-subtabs" role="tablist" aria-label="Arcade mini-games">
      <button type="button" class="arc-subtab${activeGame === "dash" ? " on" : ""}" data-game-tab="dash">🦊 Kitsune Dash</button>
      <button type="button" class="arc-subtab${activeGame === "match" ? " on" : ""}" data-game-tab="match">🃏 Story Match</button>
      <button type="button" class="arc-subtab${activeGame === "sprint" ? " on" : ""}" data-game-tab="sprint">⌨️ Inkwell Sprint</button>
      <button type="button" class="arc-subtab${activeGame === "cipher" ? " on" : ""}" data-game-tab="cipher">🔮 Foxfire Cipher</button>
    </div>
    <div id="arc-game-stage" class="arc-stage"></div>
  `;

  const renderCards = ({ st, bal }) => {
    const ownedCount = Object.keys(st.cards).filter((k) => st.cards[k] > 0).length;
    const filtered = cardFilter === "all"
      ? CARDS
      : cardFilter === "owned"
        ? CARDS.filter((c) => (st.cards[c.id] || 0) > 0)
        : CARDS.filter((c) => c.rarity === cardFilter);
    const totalPower = CARDS.reduce((s, c) => s + ((st.cards[c.id] || 0) > 0 ? c.power : 0), 0);

    return `
      <div class="arc-sanctuary-bar">
        <div>
          <h2 class="h3" style="margin:0 0 4px">Foxfire Card Sanctuary</h2>
          <p class="muted" style="margin:0">${ownedCount}/${CARDS.length} unique cards · Deck Power <strong class="mono">${totalPower}</strong> · Pity <strong class="mono">${st.pity}/10</strong> (guaranteed Epic+)</p>
        </div>
        <div class="arc-pull-actions">
          <span class="pill mono">🪙 ${bal.koban ?? 0}</span>
          <span class="pill mono">💎 ${st.shards} Shards</span>
          <button type="button" class="btn" id="arc-pull-1" ${(bal.koban ?? 0) < 30 ? "disabled" : ""}>Summon ×1 (30)</button>
          <button type="button" class="btn btn-accent" id="arc-pull-5" ${(bal.koban ?? 0) < 130 ? "disabled" : ""}>Summon ×5 (130)</button>
        </div>
      </div>
      <div class="chips" style="margin-bottom:14px">
        ${[["all", "All (24)"], ["owned", `Owned (${ownedCount})`], ["mythic", "Mythic"], ["epic", "Epic"], ["rare", "Rare"], ["common", "Common"]].map(([k, lbl]) =>
          `<button type="button" class="chip${cardFilter === k ? " on" : ""}" data-cfilter="${k}">${lbl}</button>`
        ).join("")}
      </div>
      <div class="arc-card-grid">
        ${filtered.length ? filtered.map((c) => renderCardTile(c, st.cards[c.id] || 0)).join("") : `<p class="muted">No cards match this filter yet. Summon a pack above!</p>`}
      </div>
    `;
  };

  const renderContracts = ({ st, pagesToday, goal, curStreak }) => {
    const contracts = buildContracts(st, pagesToday, goal, curStreak);
    return `
      <div class="arc-sanctuary-bar">
        <div>
          <h2 class="h3" style="margin:0 0 4px">Daily Contracts</h2>
          <p class="muted" style="margin:0">Resets daily. Powered by both your real Kitsune reading stats and your Arcade runs.</p>
        </div>
        <span class="pill mono">${contracts.filter((c) => st.daily.claimed.includes(c.id)).length}/${contracts.length} claimed</span>
      </div>
      <div class="arc-contract-grid">
        ${contracts.map((c) => {
          const pct = Math.min(100, Math.round((c.progress / c.target) * 100));
          const done = c.progress >= c.target;
          const claimed = st.daily.claimed.includes(c.id);
          return `<div class="arc-contract${done ? " is-ready" : ""}${claimed ? " is-claimed" : ""}">
            <div class="arc-contract-top">
              <strong>${esc(c.title)}</strong>
              <span class="arc-reward mono">+${c.koban}🪙 · +${c.xp} XP</span>
            </div>
            <p class="muted" style="margin:4px 0 10px;font-size:13px">${esc(c.desc)}</p>
            <div class="arc-bar"><i style="width:${pct}%"></i></div>
            <div class="arc-contract-foot">
              <span class="mono muted">${Math.min(c.progress, c.target)} / ${c.target}</span>
              ${claimed
                ? `<span class="arc-claimed-tag">Claimed ✓</span>`
                : `<button type="button" class="btn btn-sm${done ? " btn-accent" : ""}" data-claim-contract="${c.id}" ${done ? "" : "disabled"}>${done ? "Claim Reward" : "In Progress"}</button>`}
            </div>
          </div>`;
        }).join("")}
      </div>
    `;
  };

  const renderPass = ({ st }) => {
    const tier = currentTier(st.xp);
    const inTier = st.xp % SEASON_XP_PER_TIER;
    return `
      <div class="arc-sanctuary-bar">
        <div>
          <h2 class="h3" style="margin:0 0 4px">Lantern Season Pass</h2>
          <p class="muted" style="margin:0">Earn 100 XP per tier from Arcade games, Daily Contracts, and card crafting. Currently <strong>Tier ${tier}/${SEASON_TIERS.length}</strong> (${inTier}/100 XP to next).</p>
        </div>
        <span class="pill mono">Total XP: ${st.xp}</span>
      </div>
      <div class="arc-pass-grid">
        ${SEASON_TIERS.map((t) => {
          const unlocked = tier >= t.tier;
          const claimed = st.claimedTiers.includes(t.tier);
          return `<div class="arc-tier${unlocked ? " is-unlocked" : ""}${claimed ? " is-claimed" : ""}">
            <div class="arc-tier-num mono">T${t.tier}</div>
            <div class="arc-tier-label">${esc(t.label)}</div>
            <div class="arc-tier-xp mono">${t.tier * SEASON_XP_PER_TIER} XP</div>
            ${claimed
              ? `<span class="arc-claimed-tag">Claimed</span>`
              : `<button type="button" class="btn btn-sm${unlocked ? " btn-accent" : ""}" data-claim-tier="${t.tier}" ${unlocked ? "" : "disabled"}>${unlocked ? "Claim" : "Locked"}</button>`}
          </div>`;
        }).join("")}
      </div>
    `;
  };

  /* ── Game 1: Kitsune Dash (HTML5 Canvas Endless Runner) ────────────────── */
  const mountDash = (stage) => {
    const st0 = loadState();
    stage.innerHTML = `
      <div class="arc-game-head">
        <div>
          <h3 class="h3" style="margin:0">Kitsune Dash</h3>
          <p class="muted" style="margin:2px 0 0;font-size:13px">Leap over ink lanterns &amp; grab glowing orbs. <strong>Space / ↑ / Tap</strong> to jump (double-jump enabled!).</p>
        </div>
        <div class="arc-game-stats mono">
          <span>Score: <strong id="kd-score">0</strong></span>
          <span>Orbs: <strong id="kd-orbs">0</strong></span>
          <span>Best: <strong id="kd-best">${st0.best.dash || 0}</strong></span>
        </div>
      </div>
      <div class="arc-canvas-wrap">
        <canvas id="kd-canvas" width="760" height="270" aria-label="Kitsune Dash game canvas"></canvas>
        <div class="arc-canvas-overlay" id="kd-overlay">
          <div class="arc-overlay-box">
            <div style="font-size:36px">🦊</div>
            <strong id="kd-msg">Ready to sprint across the rooftops?</strong>
            <button type="button" class="btn btn-accent" id="kd-start">Start Run</button>
          </div>
        </div>
      </div>
    `;
    const canvas = $("#kd-canvas", stage);
    const ctx = canvas.getContext("2d");
    const overlay = $("#kd-overlay", stage);
    const msgEl = $("#kd-msg", stage);
    const scoreEl = $("#kd-score", stage);
    const orbsEl = $("#kd-orbs", stage);
    const bestEl = $("#kd-best", stage);

    const W = canvas.width, H = canvas.height, GROUND = H - 46;
    let raf = 0, running = false, speed = 5.2, score = 0, orbs = 0, frame = 0;
    let fox = { x: 86, y: GROUND, vy: 0, jumps: 0 };
    let obstacles = [], coins = [], particles = [], stars = Array.from({ length: 28 }, () => ({ x: Math.random() * W, y: Math.random() * (GROUND - 40), r: 1 + Math.random() * 1.6 }));

    const burst = (x, y, color, count = 8) => {
      for (let i = 0; i < count; i++) {
        particles.push({ x, y, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.8) * 5, life: 22, color });
      }
    };

    const jump = () => {
      if (!running) { start(); return; }
      if (fox.jumps < 2) {
        fox.vy = fox.jumps === 0 ? -12.6 : -10.8;
        fox.jumps++;
        burst(fox.x, fox.y, "#ffb86c", 5);
      }
    };

    const endRun = async () => {
      running = false;
      const finalScore = Math.floor(score);
      const reward = Math.min(60, Math.max(8, Math.floor(finalScore / 18) + orbs * 2));
      const xpGain = Math.min(50, Math.max(12, Math.floor(finalScore / 20) + orbs * 2));
      const st = loadState();
      st.daily.games++;
      st.totals.games++;
      if (finalScore >= 80) { st.daily.wins++; st.totals.wins++; }
      if (finalScore > st.daily.dashBest) st.daily.dashBest = finalScore;
      if (finalScore > st.best.dash) st.best.dash = finalScore;
      st.daily.kobanEarned += reward;
      grantXP(st, xpGain);
      saveState(st);
      await earnCurrency(reward, "Kitsune Dash", { silent: true });
      bestEl.textContent = String(st.best.dash);
      msgEl.textContent = `Score ${finalScore} · +${reward} Koban · +${xpGain} XP`;
      overlay.style.display = "flex";
      $("#kd-start", stage).textContent = "Run Again";
      updateBadge();
    };

    const drawFrame = () => {
      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#121735");
      sky.addColorStop(1, "#2a234f");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Moon & stars
      ctx.fillStyle = "rgba(255,244,214,0.9)";
      ctx.beginPath(); ctx.arc(W - 110, 58, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      for (const s of stars) {
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
        if (running) { s.x -= speed * 0.14; if (s.x < 0) s.x = W; }
      }

      // Rooftop ground
      ctx.fillStyle = "#18152b";
      ctx.fillRect(0, GROUND, W, H - GROUND);
      ctx.fillStyle = "#ff8f5c";
      ctx.fillRect(0, GROUND, W, 3);

      // Obstacles (Ink Lanterns)
      for (const o of obstacles) {
        ctx.fillStyle = "#df5467";
        ctx.fillRect(o.x, GROUND - o.h, o.w, o.h);
        ctx.fillStyle = "#ffcf70";
        ctx.fillRect(o.x + 5, GROUND - o.h + 8, o.w - 10, o.h - 18);
        ctx.fillStyle = "#1d1424";
        ctx.fillRect(o.x - 3, GROUND - o.h, o.w + 6, 5);
      }

      // Floating Foxfire Orbs
      for (const c of coins) {
        ctx.save();
        ctx.fillStyle = "#ffd166";
        ctx.shadowColor = "#ff9f1c";
        ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(c.x, c.y, 9, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Fox hero
      ctx.save();
      ctx.translate(fox.x, fox.y - 20);
      ctx.fillStyle = "#ff8c42";
      ctx.beginPath(); ctx.ellipse(0, 0, 18, 13, 0, 0, Math.PI * 2); ctx.fill();
      // Tail
      ctx.fillStyle = "#ffb067";
      ctx.beginPath(); ctx.ellipse(-20, -4 + Math.sin(frame * 0.35) * 3, 12, 6, -0.3, 0, Math.PI * 2); ctx.fill();
      // Ears
      ctx.fillStyle = "#ff7833";
      ctx.beginPath(); ctx.moveTo(8, -10); ctx.lineTo(12, -22); ctx.lineTo(17, -9); ctx.fill();
      ctx.beginPath(); ctx.moveTo(2, -10); ctx.lineTo(4, -21); ctx.lineTo(10, -10); ctx.fill();
      // Eye
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(11, -3, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Particles
      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life / 22);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 4, 4);
      }
      ctx.globalAlpha = 1;
    };

    const tick = () => {
      if (!running) { drawFrame(); return; }
      frame++;
      speed = Math.min(11.5, 5.2 + score / 220);
      score += 0.25 * (speed / 5);
      scoreEl.textContent = String(Math.floor(score));

      // Physics
      fox.vy += 0.68;
      fox.y += fox.vy;
      if (fox.y >= GROUND) { fox.y = GROUND; fox.vy = 0; fox.jumps = 0; }

      // Spawners
      if (frame % Math.max(48, Math.floor(88 - speed * 3)) === 0) {
        const h = 34 + Math.floor(Math.random() * 28);
        obstacles.push({ x: W + 20, w: 26, h });
      }
      if (frame % 62 === 0) {
        coins.push({ x: W + 30, y: GROUND - 55 - Math.random() * 75 });
      }

      // Move & collide obstacles
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i];
        o.x -= speed;
        if (o.x + o.w < -10) { obstacles.splice(i, 1); continue; }
        const hitX = fox.x + 12 > o.x && fox.x - 12 < o.x + o.w;
        const hitY = fox.y > GROUND - o.h + 4;
        if (hitX && hitY) {
          burst(fox.x, fox.y - 16, "#ff6b6b", 16);
          endRun();
          return;
        }
      }

      // Move & collect orbs
      for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i];
        c.x -= speed;
        if (c.x < -20) { coins.splice(i, 1); continue; }
        if (Math.hypot(fox.x - c.x, (fox.y - 18) - c.y) < 28) {
          orbs++;
          score += 12;
          orbsEl.textContent = String(orbs);
          burst(c.x, c.y, "#ffd166", 10);
          coins.splice(i, 1);
        }
      }

      // Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy; p.life--;
        if (p.life <= 0) particles.splice(i, 1);
      }

      drawFrame();
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      running = true; speed = 5.2; score = 0; orbs = 0; frame = 0;
      fox = { x: 86, y: GROUND, vy: 0, jumps: 0 };
      obstacles = []; coins = []; particles = [];
      scoreEl.textContent = "0"; orbsEl.textContent = "0";
      overlay.style.display = "none";
      raf = requestAnimationFrame(tick);
    };

    const onKey = (e) => {
      if (e.target?.closest?.("input, textarea, select, [contenteditable]") || document.querySelector(".modal")) return;
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener("keydown", onKey);
    canvas.addEventListener("pointerdown", jump);
    $("#kd-start", stage).addEventListener("click", start);
    drawFrame();

    dashCleanup = () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
    };
  };

  /* ── Game 2: Story Match (Memory Deck) ─────────────────────────────────── */
  const mountMatch = (stage) => {
    let diff = "easy"; // easy: 6 pairs, med: 8 pairs, hard: 10 pairs
    let deck = [], flipped = [], matched = new Set(), moves = 0, locked = false, combo = 0, t0 = 0;

    const buildDeck = () => {
      const pairs = diff === "hard" ? 10 : diff === "med" ? 8 : 6;
      const libCovers = lib.items
        .map((it) => ({ label: it.title, src: coverSrc(it), glyph: "📘" }))
        .filter((x) => x.label)
        .slice(0, pairs);
      const fallback = CARDS.map((c) => ({ label: c.name, src: "", glyph: c.glyph }));
      const picks = [...libCovers, ...fallback].slice(0, pairs);
      deck = [...picks, ...picks]
        .map((p, i) => ({ ...p, pairKey: p.label, uid: i, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort);
      flipped = []; matched = new Set(); moves = 0; locked = false; combo = 0; t0 = Date.now();
    };

    const drawMatch = () => {
      const cols = diff === "hard" ? 5 : 4;
      stage.innerHTML = `
        <div class="arc-game-head">
          <div>
            <h3 class="h3" style="margin:0">Story Match</h3>
            <p class="muted" style="margin:2px 0 0;font-size:13px">Match pairs from your library &amp; Kitsune deck. Higher difficulty = bigger Koban payout.</p>
          </div>
          <div class="chips">
            ${[["easy", "Easy (12)"], ["med", "Medium (16)"], ["hard", "Hard (20)"]].map(([k, l]) =>
              `<button type="button" class="chip${diff === k ? " on" : ""}" data-mdiff="${k}">${l}</button>`
            ).join("")}
            <button type="button" class="btn btn-sm" id="sm-reset">Shuffle</button>
          </div>
        </div>
        <div class="arc-game-stats mono" style="margin-bottom:10px">
          <span>Moves: <strong id="sm-moves">${moves}</strong></span>
          <span>Pairs: <strong id="sm-pairs">${matched.size}/${deck.length / 2}</strong></span>
          <span>Combo: <strong id="sm-combo">${combo}×</strong></span>
        </div>
        <div class="arc-match-grid" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">
          ${deck.map((c, idx) => {
            const isOpen = flipped.includes(idx) || matched.has(c.pairKey);
            return `<button type="button" class="arc-mcard${isOpen ? " is-open" : ""}${matched.has(c.pairKey) ? " is-matched" : ""}" data-midx="${idx}" aria-label="Memory card">
              <div class="arc-mcard-inner">
                <div class="arc-mcard-front">🦊</div>
                <div class="arc-mcard-back">${c.src ? `<img src="${esc(c.src)}" alt="">` : `<span class="arc-mglyph">${c.glyph}</span>`}<span>${esc(c.label.slice(0, 18))}</span></div>
              </div>
            </button>`;
          }).join("")}
        </div>
      `;
    };

    buildDeck();
    drawMatch();

    stage.onclick = async (e) => {
      const dBtn = e.target.closest("[data-mdiff]");
      if (dBtn) { diff = dBtn.dataset.mdiff; buildDeck(); drawMatch(); return; }
      if (e.target.closest("#sm-reset")) { buildDeck(); drawMatch(); return; }
      const cBtn = e.target.closest("[data-midx]");
      if (!cBtn || locked) return;
      const idx = Number(cBtn.dataset.midx);
      if (flipped.includes(idx) || matched.has(deck[idx].pairKey)) return;
      flipped.push(idx);
      drawMatch();
      if (flipped.length === 2) {
        moves++;
        const [a, b] = flipped;
        if (deck[a].pairKey === deck[b].pairKey) {
          matched.add(deck[a].pairKey);
          combo++;
          flipped = [];
          drawMatch();
          if (matched.size === deck.length / 2) {
            const secs = Math.max(1, Math.round((Date.now() - t0) / 1000));
            const base = diff === "hard" ? 55 : diff === "med" ? 38 : 24;
            const bonus = Math.max(0, 18 - Math.floor(moves / 2));
            const reward = base + bonus;
            const xp = diff === "hard" ? 45 : diff === "med" ? 32 : 22;
            const st = loadState();
            st.daily.games++; st.daily.wins++;
            st.totals.games++; st.totals.wins++;
            st.daily.kobanEarned += reward;
            grantXP(st, xp);
            saveState(st);
            await earnCurrency(reward, "Story Match", { silent: true });
            toast(`Matched all pairs in ${moves} moves (${secs}s)! +${reward} Koban · +${xp} XP`);
            updateBadge();
          }
        } else {
          combo = 0;
          locked = true;
          setTimeout(() => {
            flipped = [];
            locked = false;
            drawMatch();
          }, 560);
        }
      }
    };
  };

  /* ── Game 3: Inkwell Sprint (Typing Challenge) ─────────────────────────── */
  const mountSprint = (stage) => {
    let idx = Math.floor(Math.random() * PASSAGES.length);
    let startedAt = 0, finished = false;

    const renderSprint = (val = "") => {
      const p = PASSAGES[idx];
      const chars = [...p.text].map((ch, i) => {
        if (i >= val.length) return `<span>${esc(ch)}</span>`;
        return `<span class="${val[i] === ch ? "is-ok" : "is-err"}">${esc(ch)}</span>`;
      }).join("");
      stage.innerHTML = `
        <div class="arc-game-head">
          <div>
            <h3 class="h3" style="margin:0">Inkwell Sprint</h3>
            <p class="muted" style="margin:2px 0 0;font-size:13px">Passage: <strong>${esc(p.src)}</strong> · Type accurately to earn Koban &amp; XP.</p>
          </div>
          <button type="button" class="btn btn-sm" id="is-next">New Passage</button>
        </div>
        <div class="arc-game-stats mono" style="margin-bottom:10px">
          <span>WPM: <strong id="is-wpm">0</strong></span>
          <span>Accuracy: <strong id="is-acc">100%</strong></span>
          <span>Best WPM: <strong>${loadState().best.wpm || 0}</strong></span>
        </div>
        <div class="arc-passage" id="is-passage">${chars}</div>
        <textarea class="field arc-typebox" id="is-input" rows="3" placeholder="Start typing the passage above…" spellcheck="false" autocomplete="off"></textarea>
        <div id="is-result" class="arc-sprint-res"></div>
      `;
      const input = $("#is-input", stage);
      const passageEl = $("#is-passage", stage);
      const wpmEl = $("#is-wpm", stage);
      const accEl = $("#is-acc", stage);
      const resEl = $("#is-result", stage);

      input.addEventListener("input", async () => {
        if (finished) return;
        const v = input.value;
        if (!startedAt && v.length > 0) startedAt = Date.now();
        let ok = 0;
        passageEl.innerHTML = [...p.text].map((ch, i) => {
          if (i >= v.length) return `<span>${esc(ch)}</span>`;
          if (v[i] === ch) { ok++; return `<span class="is-ok">${esc(ch)}</span>`; }
          return `<span class="is-err">${esc(ch)}</span>`;
        }).join("");
        const mins = Math.max(0.01, (Date.now() - startedAt) / 60000);
        const wpm = Math.round((ok / 5) / mins);
        const acc = v.length ? Math.round((ok / v.length) * 100) : 100;
        wpmEl.textContent = String(wpm);
        accEl.textContent = `${acc}%`;

        if (v.length >= p.text.length && ok >= Math.floor(p.text.length * 0.9)) {
          finished = true;
          input.disabled = true;
          const reward = Math.min(60, 20 + Math.floor(wpm / 3));
          const xp = Math.min(50, 20 + Math.floor(wpm / 4));
          const st = loadState();
          st.daily.games++; st.daily.wins++;
          st.totals.games++; st.totals.wins++;
          st.totals.wordsTyped += p.text.split(" ").length;
          if (wpm > st.best.wpm) st.best.wpm = wpm;
          st.daily.kobanEarned += reward;
          grantXP(st, xp);
          saveState(st);
          await earnCurrency(reward, "Inkwell Sprint", { silent: true });
          resEl.innerHTML = `<div class="arc-win-banner">Completed at <strong>${wpm} WPM</strong> (${acc}% accuracy)! Earned <strong>+${reward} Koban</strong> &amp; <strong>+${xp} XP</strong>.</div>`;
          updateBadge();
        }
      });

      $("#is-next", stage).addEventListener("click", () => {
        idx = (idx + 1) % PASSAGES.length;
        startedAt = 0; finished = false;
        renderSprint("");
      });
    };
    renderSprint("");
  };

  /* ── Game 4: Foxfire Cipher (Word Scramble) ────────────────────────────── */
  const mountCipher = (stage) => {
    let cur = null, scrambled = "", streakCount = 0, solved = 0, showHint = false;
    const scramble = (w) => {
      const arr = [...w];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      const res = arr.join("");
      return res === w ? [...w].reverse().join("") : res;
    };
    const nextWord = () => {
      cur = CIPHER_WORDS[Math.floor(Math.random() * CIPHER_WORDS.length)];
      scrambled = scramble(cur.word);
      showHint = false;
    };
    const drawCipher = () => {
      const st = loadState();
      stage.innerHTML = `
        <div class="arc-game-head">
          <div>
            <h3 class="h3" style="margin:0">Foxfire Cipher</h3>
            <p class="muted" style="margin:2px 0 0;font-size:13px">Unscramble the literary &amp; Kitsune lore word. Streaks boost your Koban bonus!</p>
          </div>
          <div class="arc-game-stats mono">
            <span>Streak: <strong>${streakCount}</strong></span>
            <span>Solved: <strong>${solved}</strong></span>
            <span>Best: <strong>${st.best.cipherStreak || 0}</strong></span>
          </div>
        </div>
        <div class="arc-cipher-box">
          <div class="arc-cipher-tiles">${[...scrambled].map((ch) => `<span>${esc(ch)}</span>`).join("")}</div>
          ${showHint ? `<p class="arc-cipher-hint">Hint: ${esc(cur.hint)}</p>` : `<button type="button" class="btn btn-sm" id="fc-hint">Show Hint</button>`}
          <form class="arc-cipher-form" id="fc-form">
            <input class="field" id="fc-input" type="text" placeholder="Type the unscrambled word…" autocomplete="off" spellcheck="false" autofocus>
            <button type="submit" class="btn btn-accent">Submit</button>
            <button type="button" class="btn" id="fc-skip">Skip</button>
          </form>
          <p class="muted" id="fc-status" style="margin:0;min-height:1.2em"></p>
        </div>
      `;
      $("#fc-hint", stage)?.addEventListener("click", () => { showHint = true; drawCipher(); });
      $("#fc-skip", stage)?.addEventListener("click", () => { streakCount = 0; nextWord(); drawCipher(); });
      $("#fc-form", stage)?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const guess = ($("#fc-input", stage).value || "").trim().toUpperCase();
        if (!guess) return;
        if (guess === cur.word) {
          streakCount++; solved++;
          const reward = (showHint ? 10 : 16) + Math.min(20, streakCount * 2);
          const xp = showHint ? 10 : 15;
          const stNow = loadState();
          stNow.daily.games++; stNow.daily.cipher++;
          stNow.totals.ciphers++;
          if (streakCount >= 2) stNow.daily.wins++;
          if (streakCount > stNow.best.cipherStreak) stNow.best.cipherStreak = streakCount;
          stNow.daily.kobanEarned += reward;
          grantXP(stNow, xp);
          saveState(stNow);
          await earnCurrency(reward, "Foxfire Cipher", { silent: true });
          toast(`Correct: ${cur.word}! +${reward} Koban · +${xp} XP`);
          nextWord();
          drawCipher();
          updateBadge();
        } else {
          streakCount = 0;
          $("#fc-status", stage).textContent = `Not quite — try again or use a hint.`;
          $("#fc-input", stage).select();
        }
      });
    };
    nextWord();
    drawCipher();
  };

  /* ── Top Shell Draw ────────────────────────────────────────────────────── */
  const updateBadge = () => {
    const c = unclaimedArcadeCount();
    const b = $("#arc-nav-badge", view);
    if (b) { b.textContent = c > 0 ? String(c) : ""; b.hidden = c <= 0; }
  };

  const draw = async () => {
    stopLoops();
    const ctxData = await getContext();
    const badge = unclaimedArcadeCount();

    view.innerHTML = `
      <div class="arc-wrap">
        <div class="arc-tabs" role="tablist" aria-label="Arcade sections">
          <button type="button" class="arc-tab${activeTab === "hub" ? " on" : ""}" data-tab="hub">${icon("home")}Overview</button>
          <button type="button" class="arc-tab${activeTab === "games" ? " on" : ""}" data-tab="games">${icon("spark")}Mini-Games</button>
          <button type="button" class="arc-tab${activeTab === "cards" ? " on" : ""}" data-tab="cards">${icon("star")}Card Sanctuary</button>
          <button type="button" class="arc-tab${activeTab === "contracts" ? " on" : ""}" data-tab="contracts">${icon("check")}Contracts</button>
          <button type="button" class="arc-tab${activeTab === "pass" ? " on" : ""}" data-tab="pass">${icon("fire")}Season Pass <span class="arc-tab-badge" id="arc-nav-badge"${badge > 0 ? "" : " hidden"}>${badge > 0 ? badge : ""}</span></button>
        </div>
        <div id="arc-body"></div>
      </div>
    `;

    const body = $("#arc-body", view);
    if (activeTab === "hub") body.innerHTML = renderHub(ctxData);
    else if (activeTab === "games") {
      body.innerHTML = renderGamesShell();
      const stage = $("#arc-game-stage", body);
      if (activeGame === "dash") mountDash(stage);
      else if (activeGame === "match") mountMatch(stage);
      else if (activeGame === "sprint") mountSprint(stage);
      else if (activeGame === "cipher") mountCipher(stage);
    } else if (activeTab === "cards") body.innerHTML = renderCards(ctxData);
    else if (activeTab === "contracts") body.innerHTML = renderContracts(ctxData);
    else if (activeTab === "pass") body.innerHTML = renderPass(ctxData);
  };

  view.onclick = async (e) => {
    const tabBtn = e.target.closest("[data-tab]");
    if (tabBtn) {
      activeTab = tabBtn.dataset.tab;
      history.replaceState(null, "", `#arcade/${activeTab}`);
      draw();
      return;
    }
    const jumpBtn = e.target.closest("[data-tab-jump]");
    if (jumpBtn) {
      activeTab = jumpBtn.dataset.tabJump;
      if (jumpBtn.dataset.game) activeGame = jumpBtn.dataset.game;
      history.replaceState(null, "", `#arcade/${activeTab}`);
      draw();
      return;
    }
    const gBtn = e.target.closest("[data-game-tab]");
    if (gBtn) {
      activeGame = gBtn.dataset.gameTab;
      draw();
      return;
    }
    const fBtn = e.target.closest("[data-cfilter]");
    if (fBtn) {
      cardFilter = fBtn.dataset.cfilter;
      draw();
      return;
    }
    const cardBtn = e.target.closest("[data-card-id]");
    if (cardBtn) {
      showCardInspect(cardBtn.dataset.cardId);
      return;
    }
    if (e.target.closest("#arc-pull-1") || e.target.closest("#arc-pull-5")) {
      const count = e.target.closest("#arc-pull-5") ? 5 : 1;
      const cost = count === 5 ? 130 : 30;
      const res = await spendCurrency(cost, `Card Sanctuary ×${count}`);
      if (!res?.ok) { toast(res?.error || "Not enough Koban for that pack."); return; }
      const st = loadState();
      const results = [];
      for (let i = 0; i < count; i++) results.push(rollCard(st));
      grantXP(st, count * 10);
      saveState(st);
      await draw();
      showPackReveal(results);
      return;
    }
    const claimC = e.target.closest("[data-claim-contract]");
    if (claimC) {
      const { st, pagesToday, goal, curStreak } = await getContext();
      const c = buildContracts(st, pagesToday, goal, curStreak).find((x) => x.id === claimC.dataset.claimContract);
      if (!c || c.progress < c.target || st.daily.claimed.includes(c.id)) return;
      st.daily.claimed.push(c.id);
      st.daily.kobanEarned += c.koban;
      grantXP(st, c.xp);
      saveState(st);
      await earnCurrency(c.koban, `Contract: ${c.title}`, { silent: true });
      toast(`Claimed ${c.title}! +${c.koban} Koban · +${c.xp} XP`);
      draw();
      return;
    }
    const claimT = e.target.closest("[data-claim-tier]");
    if (claimT) {
      const num = Number(claimT.dataset.claimTier);
      const t = SEASON_TIERS.find((x) => x.tier === num);
      const st = loadState();
      if (!t || currentTier(st.xp) < num || st.claimedTiers.includes(num)) return;
      st.claimedTiers.push(num);
      if (t.shards) st.shards += t.shards;
      const pulled = [];
      if (t.freePull) pulled.push(rollCard(st, t.freePull));
      saveState(st);
      if (t.koban) await earnCurrency(t.koban, `Season Pass T${num}`, { silent: true });
      if (t.gold) await earnGoldKoban(t.gold, `Season Pass T${num}`, { silent: true });
      toast(`Claimed Season Tier ${num}: ${t.label}!`);
      await draw();
      if (pulled.length) showPackReveal(pulled);
    }
  };

  await draw();

  return () => stopLoops();
}
