// Potions, Items & Enchants — Apothecary & Enchanting Forge for Kitsune World
// Adds 8 brewable potions with live timed buffs, an equippable gear & materials
// inventory with 4 slots, an enchanting table (8 enchants, Tiers I–III), herb
// foraging, and a stat & discovery Almanac persisted via IndexedDB kvGet/kvSet.

import { esc, toast } from "../util.js";
import { kvGet, kvSet } from "../store.js";

const KV_KEY = "world_apothecary_v1";
const STYLE_ID = "kw-apoth-style";

const INGREDIENTS = [
  { id: "sakura_petal", name: "Sakura Petal", icon: "🌸", rarity: "common" },
  { id: "moon_dew", name: "Moon Dew", icon: "💧", rarity: "common" },
  { id: "foxfire_ash", name: "Foxfire Ash", icon: "🔥", rarity: "uncommon" },
  { id: "clover_leaf", name: "Starlight Clover", icon: "🍀", rarity: "uncommon" },
  { id: "frost_mint", name: "Frost Mint", icon: "❄️", rarity: "uncommon" },
  { id: "amber_resin", name: "Amber Resin", icon: "🍯", rarity: "rare" },
  { id: "astral_dust", name: "Astral Dust", icon: "✨", rarity: "rare" },
  { id: "void_pearl", name: "Void Pearl", icon: "🫧", rarity: "epic" },
];

const POTIONS = [
  {
    id: "swiftpaw", name: "Swiftpaw Tonic", icon: "💨", color: "#38bdf8",
    cost: 15, durationSec: 120,
    desc: "Quickens footsteps along every forest trail.",
    stats: { speed: 18, luck: 5 },
    recipe: { sakura_petal: 2, moon_dew: 1 },
  },
  {
    id: "foxfire_draught", name: "Foxfire Draught", icon: "🔥", color: "#fb923c",
    cost: 22, durationSec: 150,
    desc: "Ignites lantern warmth and sharpens strike power.",
    stats: { power: 22, mana: 8 },
    recipe: { foxfire_ash: 2, sakura_petal: 1 },
  },
  {
    id: "moonlit_recovery", name: "Moonlit Recovery", icon: "🌙", color: "#a78bfa",
    cost: 20, durationSec: 180,
    desc: "Wraps the traveler in calm silver ward-light.",
    stats: { defense: 20, mana: 14 },
    recipe: { moon_dew: 2, frost_mint: 1 },
  },
  {
    id: "clover_elixir", name: "Clover Luck Elixir", icon: "🍀", color: "#4ade80",
    cost: 28, durationSec: 180,
    desc: "Draws rare finds, koi, and fortunate encounters.",
    stats: { luck: 28, speed: 6 },
    recipe: { clover_leaf: 2, moon_dew: 1 },
  },
  {
    id: "frostward", name: "Frostward Brew", icon: "❄️", color: "#67e8f9",
    cost: 32, durationSec: 210,
    desc: "Steadies resolve through storm and mountain pass.",
    stats: { defense: 26, power: 10 },
    recipe: { frost_mint: 2, amber_resin: 1 },
  },
  {
    id: "starlight_focus", name: "Starlight Focus", icon: "🌟", color: "#facc15",
    cost: 38, durationSec: 240,
    desc: "Heightens insight and XP earned from all tasks.",
    stats: { mana: 30, luck: 12, xpBoost: 25 },
    recipe: { astral_dust: 1, clover_leaf: 2 },
  },
  {
    id: "aether_bloom", name: "Aether Bloom", icon: "🪷", color: "#f472b6",
    cost: 48, durationSec: 240,
    desc: "Balanced spirit infusion for seasoned explorers.",
    stats: { power: 18, speed: 16, defense: 18, mana: 18 },
    recipe: { sakura_petal: 2, amber_resin: 1, astral_dust: 1 },
  },
  {
    id: "golden_sovereign", name: "Golden Sovereign", icon: "👑", color: "#fde047",
    cost: 75, durationSec: 300,
    desc: "Royal elixir uniting power, fortune, and radiance.",
    stats: { power: 32, speed: 22, luck: 32, defense: 24, xpBoost: 40 },
    recipe: { amber_resin: 2, astral_dust: 2, void_pearl: 1 },
  },
];

const GEAR_CATALOG = [
  { id: "fox_blade", name: "Hollow Pine Katana", slot: "weapon", icon: "🗡️", rarity: "common", cost: 40, stats: { power: 12, speed: 4 } },
  { id: "paper_fan", name: "Origami Gale Fan", slot: "weapon", icon: "🪭", rarity: "uncommon", cost: 75, stats: { power: 16, speed: 10, mana: 6 } },
  { id: "ember_staff", name: "Foxfire Lantern Staff", slot: "weapon", icon: "🔱", rarity: "rare", cost: 130, stats: { power: 28, mana: 18 } },
  { id: "moss_cloak", name: "Moss-Woven Cloak", slot: "cloak", icon: "🧥", rarity: "common", cost: 35, stats: { defense: 10, speed: 5 } },
  { id: "sakura_mantle", name: "Sakura Silk Mantle", slot: "cloak", icon: "👘", rarity: "rare", cost: 110, stats: { defense: 18, luck: 12, mana: 10 } },
  { id: "brass_lantern", name: "Traveler's Brass Lantern", slot: "lantern", icon: "🏮", rarity: "common", cost: 30, stats: { mana: 10, luck: 6 } },
  { id: "star_lantern", name: "Astral Glass Lantern", slot: "lantern", icon: "🔮", rarity: "epic", cost: 165, stats: { mana: 30, luck: 18, xpBoost: 15 } },
  { id: "jade_charm", name: "Jade Fox Charm", slot: "charm", icon: "📿", rarity: "uncommon", cost: 60, stats: { luck: 14, defense: 6 } },
  { id: "comet_bell", name: "Comet Shrine Bell", slot: "charm", icon: "🔔", rarity: "rare", cost: 125, stats: { speed: 14, luck: 16, xpBoost: 10 } },
  { id: "sovereign_seal", name: "Nine-Tail Sovereign Seal", slot: "charm", icon: "💮", rarity: "epic", cost: 210, stats: { power: 20, defense: 20, luck: 22, xpBoost: 20 } },
];

const ENCHANT_CATEGORIES = [
  { id: "all", label: "All", icon: "✨" },
  { id: "combat", label: "Combat", icon: "⚔️" },
  { id: "defense", label: "Defense", icon: "🛡️" },
  { id: "mobility", label: "Mobility", icon: "💨" },
  { id: "fortune", label: "Fortune", icon: "🍀" },
  { id: "arcane", label: "Arcane", icon: "🔮" },
  { id: "spirit", label: "Spirit", icon: "🌸" },
];

const ENCHANTS = [
  // Combat (8)
  { id: "foxfire_edge", name: "Foxfire", cat: "combat", icon: "🔥", color: "#fb923c", stat: "power", perTier: 10, essenceCost: 2, monCost: 25, desc: "+10 Power per tier" },
  { id: "void_piercer", name: "Astral", cat: "combat", icon: "🌌", color: "#818cf8", stat: "power", perTier: 16, essenceCost: 5, monCost: 65, desc: "+16 Power per tier" },
  { id: "crimson_fang", name: "Crimson Fang", cat: "combat", icon: "🩸", color: "#f43f5e", stat: "power", perTier: 12, essenceCost: 3, monCost: 35, desc: "+12 Power per tier" },
  { id: "thunderclap", name: "Thunderclap", cat: "combat", icon: "⚡", color: "#facc15", stat: "power", perTier: 14, essenceCost: 4, monCost: 45, desc: "+14 Power per tier" },
  { id: "sunburst", name: "Sunburst", cat: "combat", icon: "☀️", color: "#fbbf24", stat: "power", perTier: 13, essenceCost: 3, monCost: 40, desc: "+13 Power per tier" },
  { id: "frostbite", name: "Frostbite", cat: "combat", icon: "🥶", color: "#38bdf8", stat: "power", perTier: 11, essenceCost: 3, monCost: 30, desc: "+11 Power per tier" },
  { id: "dragonsbane", name: "Dragonsbane", cat: "combat", icon: "🐉", color: "#ef4444", stat: "power", perTier: 18, essenceCost: 6, monCost: 80, desc: "+18 Power per tier" },
  { id: "duelist_edge", name: "Duelist's Edge", cat: "combat", icon: "🗡️", color: "#fda4af", stat: "power", perTier: 9, essenceCost: 2, monCost: 22, desc: "+9 Power per tier" },

  // Defense (8)
  { id: "moonward", name: "Moonward", cat: "defense", icon: "🛡️", color: "#a78bfa", stat: "defense", perTier: 10, essenceCost: 2, monCost: 25, desc: "+10 Defense per tier" },
  { id: "ironbark", name: "Ironbark", cat: "defense", icon: "🌳", color: "#4ade80", stat: "defense", perTier: 9, essenceCost: 2, monCost: 22, desc: "+9 Defense per tier" },
  { id: "glacier_veil", name: "Glacier Veil", cat: "defense", icon: "🧊", color: "#67e8f9", stat: "defense", perTier: 12, essenceCost: 3, monCost: 35, desc: "+12 Defense per tier" },
  { id: "aegis_pulse", name: "Aegis Pulse", cat: "defense", icon: "💠", color: "#38bdf8", stat: "defense", perTier: 15, essenceCost: 4, monCost: 55, desc: "+15 Defense per tier" },
  { id: "phoenix_ash", name: "Phoenix Ash", cat: "defense", icon: "🪹", color: "#fb923c", stat: "defense", perTier: 14, essenceCost: 4, monCost: 50, desc: "+14 Defense per tier" },
  { id: "mirror_shell", name: "Mirror Shell", cat: "defense", icon: "🪞", color: "#e2e8f0", stat: "defense", perTier: 13, essenceCost: 3, monCost: 42, desc: "+13 Defense per tier" },
  { id: "stonewall", name: "Stonewall", cat: "defense", icon: "🪨", color: "#94a3b8", stat: "defense", perTier: 11, essenceCost: 2, monCost: 28, desc: "+11 Defense per tier" },
  { id: "wardweaver", name: "Wardweaver", cat: "defense", icon: "🕸️", color: "#c084fc", stat: "defense", perTier: 17, essenceCost: 5, monCost: 72, desc: "+17 Defense per tier" },

  // Mobility (6)
  { id: "windstep", name: "Windstep", cat: "mobility", icon: "💨", color: "#38bdf8", stat: "speed", perTier: 8, essenceCost: 2, monCost: 25, desc: "+8 Speed per tier" },
  { id: "cloudstride", name: "Cloudstride", cat: "mobility", icon: "☁️", color: "#cbd5e1", stat: "speed", perTier: 10, essenceCost: 3, monCost: 32, desc: "+10 Speed per tier" },
  { id: "zephyr_surge", name: "Zephyr Surge", cat: "mobility", icon: "🌪️", color: "#22d3ee", stat: "speed", perTier: 12, essenceCost: 4, monCost: 44, desc: "+12 Speed per tier" },
  { id: "shadowslip", name: "Shadowslip", cat: "mobility", icon: "🌑", color: "#818cf8", stat: "speed", perTier: 11, essenceCost: 3, monCost: 38, desc: "+11 Speed per tier" },
  { id: "comet_dash", name: "Comet Dash", cat: "mobility", icon: "☄️", color: "#f97316", stat: "speed", perTier: 14, essenceCost: 5, monCost: 60, desc: "+14 Speed per tier" },
  { id: "skyrunner", name: "Skyrunner", cat: "mobility", icon: "🕊️", color: "#7dd3fc", stat: "speed", perTier: 16, essenceCost: 6, monCost: 75, desc: "+16 Speed per tier" },

  // Fortune (6)
  { id: "lucky_clover", name: "Fortune", cat: "fortune", icon: "🍀", color: "#4ade80", stat: "luck", perTier: 10, essenceCost: 2, monCost: 30, desc: "+10 Luck per tier" },
  { id: "ember_magnet", name: "Prosperity", cat: "fortune", icon: "🪙", color: "#fbbf24", stat: "luck", perTier: 14, essenceCost: 4, monCost: 50, desc: "+14 Luck per tier" },
  { id: "golden_tide", name: "Golden Tide", cat: "fortune", icon: "🌊", color: "#facc15", stat: "luck", perTier: 12, essenceCost: 3, monCost: 38, desc: "+12 Luck per tier" },
  { id: "merchants_eye", name: "Merchant's Eye", cat: "fortune", icon: "👁️", color: "#fde047", stat: "luck", perTier: 9, essenceCost: 2, monCost: 24, desc: "+9 Luck per tier" },
  { id: "midas_touch", name: "Midas Touch", cat: "fortune", icon: "👑", color: "#f59e0b", stat: "luck", perTier: 18, essenceCost: 6, monCost: 78, desc: "+18 Luck per tier" },
  { id: "treasure_sense", name: "Treasure Sense", cat: "fortune", icon: "🧭", color: "#34d399", stat: "luck", perTier: 15, essenceCost: 4, monCost: 56, desc: "+15 Luck per tier" },

  // Arcane (6)
  { id: "star_siphon", name: "Starlight", cat: "arcane", icon: "🌟", color: "#facc15", stat: "mana", perTier: 12, essenceCost: 3, monCost: 35, desc: "+12 Mana per tier" },
  { id: "sakura_grace", name: "Wisdom", cat: "arcane", icon: "🌸", color: "#f472b6", stat: "xpBoost", perTier: 10, essenceCost: 3, monCost: 40, desc: "+10% XP Boost per tier" },
  { id: "moonwell", name: "Moonwell", cat: "arcane", icon: "🌙", color: "#a78bfa", stat: "mana", perTier: 14, essenceCost: 3, monCost: 42, desc: "+14 Mana per tier" },
  { id: "astral_tide", name: "Astral Tide", cat: "arcane", icon: "🌀", color: "#60a5fa", stat: "mana", perTier: 17, essenceCost: 5, monCost: 62, desc: "+17 Mana per tier" },
  { id: "dreamcatcher", name: "Dreamcatcher", cat: "arcane", icon: "💫", color: "#e879f9", stat: "xpBoost", perTier: 12, essenceCost: 4, monCost: 52, desc: "+12% XP Boost per tier" },
  { id: "soul_conduit", name: "Soul Conduit", cat: "arcane", icon: "🔮", color: "#c084fc", stat: "mana", perTier: 20, essenceCost: 6, monCost: 82, desc: "+20 Mana per tier" },

  // Spirit (6)
  { id: "petal_ward", name: "Petal Grace", cat: "spirit", icon: "🌺", color: "#fb7185", stat: "defense", perTier: 11, essenceCost: 2, monCost: 28, desc: "+11 Defense per tier" },
  { id: "lantern_glow", name: "Lantern Glow", cat: "spirit", icon: "🏮", color: "#fb923c", stat: "mana", perTier: 13, essenceCost: 3, monCost: 34, desc: "+13 Mana per tier" },
  { id: "dawnbreaker", name: "Dawnbreaker", cat: "spirit", icon: "🌅", color: "#f59e0b", stat: "xpBoost", perTier: 14, essenceCost: 4, monCost: 54, desc: "+14% XP Boost per tier" },
  { id: "nightbloom", name: "Nightbloom", cat: "spirit", icon: "🪷", color: "#f472b6", stat: "luck", perTier: 13, essenceCost: 3, monCost: 40, desc: "+13 Luck per tier" },
  { id: "shrine_blessing", name: "Shrine Blessing", cat: "spirit", icon: "⛩️", color: "#ef4444", stat: "xpBoost", perTier: 16, essenceCost: 5, monCost: 68, desc: "+16% XP Boost per tier" },
  { id: "nine_tail_echo", name: "Nine-Tail Echo", cat: "spirit", icon: "🦊", color: "#fde047", stat: "power", perTier: 20, essenceCost: 7, monCost: 90, desc: "+20 Power per tier" },
];

const MAX_ENCHANTS_PER_ITEM = 3;

const SLOTS = [
  { id: "weapon", label: "Weapon", icon: "🗡️" },
  { id: "cloak", label: "Cloak", icon: "🧥" },
  { id: "lantern", label: "Lantern", icon: "🏮" },
  { id: "charm", label: "Charm", icon: "📿" },
];

const ROMAN = ["", "I", "II", "III"];

const RARITY_COLOR = {
  common: "#94a3b8",
  uncommon: "#4ade80",
  rare: "#38bdf8",
  epic: "#c084fc",
};

const STAT_META = {
  power: { label: "Power", icon: "⚔️", color: "#fb923c" },
  speed: { label: "Speed", icon: "💨", color: "#38bdf8" },
  luck: { label: "Luck", icon: "🍀", color: "#4ade80" },
  defense: { label: "Defense", icon: "🛡️", color: "#a78bfa" },
  mana: { label: "Mana", icon: "💧", color: "#67e8f9" },
  xpBoost: { label: "XP Boost", icon: "🌟", color: "#facc15", suffix: "%" },
};

function defaultState() {
  return {
    coins: 150,
    essence: 12,
    forageAt: 0,
    activeTab: "potions",
    itemFilter: "all",
    enchantCat: "all",
    enchantQuery: "",
    selectedGearId: "fox_blade",
    ingredients: {
      sakura_petal: 6,
      moon_dew: 5,
      foxfire_ash: 4,
      clover_leaf: 3,
      frost_mint: 3,
      amber_resin: 2,
      astral_dust: 1,
      void_pearl: 0,
    },
    potions: {
      swiftpaw: 1,
      foxfire_draught: 1,
    },
    activeBuffs: [], // [{ id, startedAt, endsAt }]
    ownedGear: ["fox_blade", "moss_cloak", "brass_lantern"],
    equipped: {
      weapon: "fox_blade",
      cloak: "moss_cloak",
      lantern: "brass_lantern",
      charm: null,
    },
    gearEnchants: {
      // gearId: [{ id, tier }]
      fox_blade: [{ id: "foxfire_edge", tier: 1 }],
    },
    discoveredPotions: ["swiftpaw", "foxfire_draught"],
    discoveredEnchants: ["foxfire_edge"],
    brewCount: 2,
    enchantCount: 1,
  };
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const s = document.createElement("style");
  s.id = STYLE_ID;
  s.textContent = `
    .kw-apoth-dock { display: none; }
    .kw-ap-backdrop {
      position: fixed; inset: 0; z-index: 966;
      background: rgba(8, 6, 20, 0.62);
      backdrop-filter: blur(10px);
      display: flex; align-items: center; justify-content: center; padding: 16px;
    }
    .kw-ap-modal {
      width: min(940px, 96vw); max-height: min(86vh, 790px);
      display: flex; flex-direction: column; overflow: hidden;
      border-radius: 22px; color: #f8fafc;
      background: linear-gradient(155deg, rgba(22, 16, 44, 0.98), rgba(12, 20, 38, 0.98));
      border: 1px solid rgba(192, 132, 252, 0.34);
      box-shadow: 0 30px 90px rgba(0, 0, 0, 0.65);
      font-family: Inter, system-ui, -apple-system, sans-serif;
    }
    .kw-ap-head {
      padding: 15px 20px; display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
      background: linear-gradient(90deg, rgba(168,85,247,0.24), rgba(56,189,248,0.16), rgba(251,146,60,0.14));
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .kw-ap-head h2 { margin: 0; font-size: 1.15rem; font-weight: 800; letter-spacing: -0.01em; }
    .kw-ap-head p { margin: 2px 0 0; font-size: 0.76rem; color: #cbd5e1; }
    .kw-ap-pills { display: flex; gap: 7px; margin-left: auto; flex-wrap: wrap; align-items: center; }
    .kw-ap-pill {
      padding: 5px 10px; border-radius: 999px; font-size: 0.73rem; font-weight: 700;
      background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14);
      white-space: nowrap;
    }
    .kw-ap-pill.essence { background: rgba(192,132,252,0.2); border-color: rgba(192,132,252,0.45); color: #e9d5ff; }
    .kw-ap-close {
      width: 34px; height: 34px; border-radius: 50%;
      border: 1px solid rgba(255,255,255,0.22);
      background: rgba(255,255,255,0.08); color: #fff; cursor: pointer; font-size: 1rem;
    }
    .kw-ap-close:hover { background: rgba(255,255,255,0.18); }
    .kw-ap-buffs {
      display: flex; gap: 8px; padding: 8px 20px; overflow-x: auto;
      background: rgba(168,85,247,0.1); border-bottom: 1px solid rgba(255,255,255,0.07);
      align-items: center; font-size: 0.72rem;
    }
    .kw-ap-buff-chip {
      display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px;
      border-radius: 999px; font-weight: 700; white-space: nowrap;
      background: rgba(15, 23, 42, 0.72); border: 1px solid rgba(255,255,255,0.16);
    }
    .kw-ap-tabs {
      display: flex; gap: 6px; padding: 10px 18px;
      background: rgba(0,0,0,0.22); border-bottom: 1px solid rgba(255,255,255,0.08);
      overflow-x: auto;
    }
    .kw-ap-tab {
      padding: 7px 14px; border-radius: 999px; border: 1px solid transparent;
      background: transparent; color: #cbd5e1; font-size: 0.8rem; font-weight: 700;
      cursor: pointer; white-space: nowrap;
    }
    .kw-ap-tab.active {
      color: #fff; background: rgba(168,85,247,0.34); border-color: rgba(216,180,254,0.5);
    }
    .kw-ap-body { padding: 16px 20px 22px; overflow-y: auto; flex: 1; }
    .kw-ap-toolbar {
      display: flex; align-items: center; justify-content: space-between;
      gap: 10px; flex-wrap: wrap; margin-bottom: 14px;
    }
    .kw-ap-chips { display: flex; gap: 6px; flex-wrap: wrap; }
    .kw-ap-chip {
      padding: 5px 11px; border-radius: 999px; font-size: 0.72rem; font-weight: 700;
      background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.12);
      color: #e2e8f0; cursor: pointer;
    }
    .kw-ap-chip.active { background: rgba(56,189,248,0.28); border-color: rgba(125,211,252,0.5); color: #fff; }
    .kw-ap-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(235px, 1fr)); gap: 12px;
    }
    .kw-ap-card {
      padding: 14px; border-radius: 16px;
      background: rgba(255,255,255,0.045); border: 1px solid rgba(255,255,255,0.11);
      display: flex; flex-direction: column; gap: 8px;
      transition: transform 0.14s ease, border-color 0.14s ease;
    }
    .kw-ap-card:hover { transform: translateY(-1px); border-color: rgba(255,255,255,0.24); }
    .kw-ap-card.selected { border-color: #c084fc; background: rgba(168,85,247,0.14); }
    .kw-ap-card-top { display: flex; align-items: flex-start; gap: 10px; }
    .kw-ap-ico {
      width: 42px; height: 42px; border-radius: 12px; flex: 0 0 42px;
      display: flex; align-items: center; justify-content: center; font-size: 1.45rem;
      background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12);
    }
    .kw-ap-title { font-size: 0.88rem; font-weight: 800; line-height: 1.2; }
    .kw-ap-sub { font-size: 0.71rem; color: #94a3b8; margin-top: 2px; line-height: 1.3; }
    .kw-ap-tags { display: flex; flex-wrap: wrap; gap: 4px; }
    .kw-ap-tag {
      padding: 2px 7px; border-radius: 999px; font-size: 0.67rem; font-weight: 700;
      background: rgba(255,255,255,0.08); color: #e2e8f0; border: 1px solid rgba(255,255,255,0.1);
    }
    .kw-ap-tag.ench {
      background: rgba(168,85,247,0.24); border-color: rgba(216,180,254,0.42); color: #f3e8ff;
    }
    .kw-ap-recipe {
      display: flex; flex-wrap: wrap; gap: 5px; font-size: 0.69rem; color: #cbd5e1;
      padding: 6px 8px; border-radius: 10px; background: rgba(0,0,0,0.2);
    }
    .kw-ap-recipe .miss { color: #fca5a5; }
    .kw-ap-actions { display: flex; gap: 6px; margin-top: auto; }
    .kw-ap-btn {
      padding: 7px 11px; border-radius: 10px; font-size: 0.74rem; font-weight: 700;
      background: rgba(255,255,255,0.09); border: 1px solid rgba(255,255,255,0.16);
      color: #fff; cursor: pointer; flex: 1; text-align: center;
    }
    .kw-ap-btn:hover:not(:disabled) { background: rgba(255,255,255,0.16); }
    .kw-ap-btn.brew { background: linear-gradient(135deg, #9333ea, #6366f1); border-color: rgba(216,180,254,0.4); }
    .kw-ap-btn.drink { background: linear-gradient(135deg, #0ea5e9, #10b981); border-color: rgba(110,231,183,0.4); }
    .kw-ap-btn.gold { background: linear-gradient(135deg, #d97706, #eab308); border-color: rgba(253,224,71,0.45); color: #1b1407; }
    .kw-ap-btn.danger { background: rgba(239,68,68,0.18); border-color: rgba(248,113,113,0.38); color: #fecaca; flex: 0 0 auto; }
    .kw-ap-btn:disabled { opacity: 0.42; cursor: not-allowed; }
    .kw-ap-slots {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(185px, 1fr)); gap: 10px;
      margin-bottom: 16px;
    }
    .kw-ap-slot {
      padding: 11px 12px; border-radius: 14px;
      background: rgba(255,255,255,0.05); border: 1px dashed rgba(255,255,255,0.2);
      display: flex; align-items: center; gap: 10px;
    }
    .kw-ap-slot.filled { border-style: solid; border-color: rgba(192,132,252,0.4); background: rgba(168,85,247,0.09); }
    .kw-ap-stats {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(135px, 1fr)); gap: 10px;
      margin-bottom: 16px;
    }
    .kw-ap-stat {
      padding: 12px; border-radius: 14px; text-align: center;
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12);
    }
    .kw-ap-stat b { display: block; font-size: 1.35rem; margin-top: 2px; }
    .kw-ap-stat small { font-size: 0.7rem; color: #cbd5e1; }
    .kw-ap-section-title {
      font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.08em;
      color: #cbd5e1; font-weight: 800; margin: 14px 0 8px;
    }
    .kw-ap-ench-layout {
      display: grid; grid-template-columns: minmax(220px, 280px) 1fr; gap: 14px;
    }
    @media (max-width: 700px) {
      .kw-ap-ench-layout { grid-template-columns: 1fr; }
    }
    .kw-ap-search {
      padding: 6px 11px; border-radius: 999px; font-size: 0.74rem;
      background: rgba(0,0,0,0.28); border: 1px solid rgba(255,255,255,0.16);
      color: #f8fafc; outline: none; min-width: 150px; flex: 1; max-width: 240px;
    }
    .kw-ap-search::placeholder { color: #94a3b8; }
    .kw-ap-search:focus { border-color: rgba(192,132,252,0.65); }
    .kw-ap-hud-buff {
      position: fixed; left: 14px; bottom: 56px; z-index: 80;
      display: flex; gap: 6px; flex-wrap: wrap; max-width: min(360px, 70vw);
      pointer-events: none;
    }
    .kw-ap-hud-pill {
      padding: 4px 9px; border-radius: 999px; font-size: 11px; font-weight: 700;
      color: #f8fafc; background: rgba(15, 23, 42, 0.78);
      border: 1px solid rgba(192,132,252,0.45); backdrop-filter: blur(6px);
      box-shadow: 0 4px 14px rgba(0,0,0,0.3);
    }
  `;
  document.head.appendChild(s);
}

export function mountApothecary(rootEl) {
  injectStyles();
  const state = defaultState();
  let hydrated = false;
  let dirtyBeforeHydrate = false;

  const persist = () => {
    if (!hydrated) dirtyBeforeHydrate = true;
    try { kvSet(KV_KEY, state); } catch {}
  };

  // Sync currency with Kitsune World's main game state when available
  const getCoins = () => {
    const gm = rootEl?.__game?.state?.mon;
    return typeof gm === "number" && Number.isFinite(gm) ? Math.floor(gm) : state.coins;
  };
  const spendCoins = (n) => {
    if (getCoins() < n) return false;
    if (typeof rootEl?.__game?.state?.mon === "number") {
      rootEl.__game.state.mon = Math.max(0, rootEl.__game.state.mon - n);
      try { rootEl.__game.save?.(); } catch {}
    } else {
      state.coins = Math.max(0, state.coins - n);
    }
    persist();
    return true;
  };
  const addCoins = (n) => {
    if (typeof rootEl?.__game?.state?.mon === "number") {
      rootEl.__game.state.mon = Math.max(0, rootEl.__game.state.mon + n);
      try { rootEl.__game.save?.(); } catch {}
    } else {
      state.coins += n;
    }
    persist();
  };

  // Clean expired buffs
  const pruneBuffs = () => {
    const now = Date.now();
    const before = state.activeBuffs.length;
    state.activeBuffs = state.activeBuffs.filter((b) => b && b.endsAt > now);
    if (state.activeBuffs.length !== before) persist();
  };

  // Compute total player stats from base + equipped gear + enchants + active potions
  function computeStats() {
    pruneBuffs();
    const total = { power: 10, speed: 10, luck: 10, defense: 10, mana: 10, xpBoost: 0 };
    for (const slot of SLOTS) {
      const gid = state.equipped[slot.id];
      if (!gid) continue;
      const g = GEAR_CATALOG.find((x) => x.id === gid);
      if (!g) continue;
      for (const [k, v] of Object.entries(g.stats || {})) total[k] = (total[k] || 0) + v;
      const encs = state.gearEnchants[gid] || [];
      for (const e of encs) {
        const def = ENCHANTS.find((x) => x.id === e.id);
        if (def) total[def.stat] = (total[def.stat] || 0) + def.perTier * (e.tier || 1);
      }
    }
    for (const b of state.activeBuffs) {
      const p = POTIONS.find((x) => x.id === b.id);
      if (!p) continue;
      for (const [k, v] of Object.entries(p.stats || {})) total[k] = (total[k] || 0) + v;
    }
    return total;
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m > 0 ? `${m}m ${String(r).padStart(2, "0")}s` : `${r}s`;
  }

  function canCraftPotion(p) {
    if (getCoins() < p.cost) return false;
    return Object.entries(p.recipe).every(([id, qty]) => (state.ingredients[id] || 0) >= qty);
  }

  function statTags(stats) {
    return Object.entries(stats || {}).map(([k, v]) => {
      const m = STAT_META[k] || { label: k, icon: "✦", suffix: "" };
      return `<span class="kw-ap-tag">${m.icon} +${v}${m.suffix || ""} ${esc(m.label)}</span>`;
    }).join("");
  }

  // Hidden dock button (opened via World Extras menu)
  const dockBtn = document.createElement("button");
  dockBtn.type = "button";
  dockBtn.className = "kw-apoth-dock";
  dockBtn.setAttribute("aria-label", "Open Potions, Items & Enchants");
  dockBtn.addEventListener("click", () => openModal());
  (rootEl || document.body).appendChild(dockBtn);

  // Subtle floating buff indicator while potions are active
  const hudBuffs = document.createElement("div");
  hudBuffs.className = "kw-ap-hud-buff";
  document.body.appendChild(hudBuffs);

  function renderHudBuffs() {
    pruneBuffs();
    if (!state.activeBuffs.length) { hudBuffs.innerHTML = ""; return; }
    const now = Date.now();
    hudBuffs.innerHTML = state.activeBuffs.map((b) => {
      const p = POTIONS.find((x) => x.id === b.id);
      if (!p) return "";
      return `<span class="kw-ap-hud-pill" style="border-color:${p.color}88">${p.icon} ${esc(p.name)} · ${fmtTime((b.endsAt - now) / 1000)}</span>`;
    }).join("");
  }

  let backdrop = null;
  let tickTimer = null;

  function brewPotion(id) {
    const p = POTIONS.find((x) => x.id === id);
    if (!p) return;
    if (!canCraftPotion(p)) { toast(`Need ingredients and ${p.cost} 🪙 to brew ${p.name}.`); return; }
    spendCoins(p.cost);
    for (const [ingId, qty] of Object.entries(p.recipe)) {
      state.ingredients[ingId] = Math.max(0, (state.ingredients[ingId] || 0) - qty);
    }
    state.potions[id] = (state.potions[id] || 0) + 1;
    state.brewCount += 1;
    if (!state.discoveredPotions.includes(id)) state.discoveredPotions.push(id);
    persist();
    toast(`${p.icon} Brewed ${p.name}!`);
    render();
  }

  function drinkPotion(id) {
    const p = POTIONS.find((x) => x.id === id);
    if (!p || !(state.potions[id] > 0)) return;
    state.potions[id] -= 1;
    const now = Date.now();
    const existing = state.activeBuffs.find((b) => b.id === id);
    if (existing && existing.endsAt > now) {
      existing.endsAt += p.durationSec * 1000;
    } else {
      state.activeBuffs = state.activeBuffs.filter((b) => b.id !== id);
      state.activeBuffs.push({ id, startedAt: now, endsAt: now + p.durationSec * 1000 });
    }
    persist();
    renderHudBuffs();
    toast(`${p.icon} Drank ${p.name}! Buff active for ${fmtTime(p.durationSec)}.`);
    render();
  }

  function forageHerbs() {
    const now = Date.now();
    const wait = Math.ceil((state.forageAt - now) / 1000);
    if (wait > 0) { toast(`Herbs regrowing… ready in ${wait}s.`); return; }
    const pool = INGREDIENTS.slice(0, 5);
    const rarePool = INGREDIENTS.slice(5);
    const gained = [];
    const pickCount = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < pickCount; i++) {
      const ing = pool[Math.floor(Math.random() * pool.length)];
      state.ingredients[ing.id] = (state.ingredients[ing.id] || 0) + 1;
      gained.push(`${ing.icon} ${ing.name}`);
    }
    if (Math.random() < 0.45) {
      const rare = rarePool[Math.floor(Math.random() * rarePool.length)];
      state.ingredients[rare.id] = (state.ingredients[rare.id] || 0) + 1;
      gained.push(`${rare.icon} ${rare.name}`);
    }
    state.essence += 2;
    state.forageAt = now + 20_000;
    persist();
    toast(`🌿 Foraged: ${gained.join(", ")} + 2 ✨ Essence!`);
    render();
  }

  function buyGear(id) {
    const g = GEAR_CATALOG.find((x) => x.id === id);
    if (!g || state.ownedGear.includes(id)) return;
    if (!spendCoins(g.cost)) { toast(`Need ${g.cost} 🪙 for ${g.name}.`); return; }
    state.ownedGear.push(id);
    persist();
    toast(`${g.icon} Acquired ${g.name}!`);
    render();
  }

  function equipGear(id) {
    const g = GEAR_CATALOG.find((x) => x.id === id);
    if (!g || !state.ownedGear.includes(id)) return;
    state.equipped[g.slot] = state.equipped[g.slot] === id ? null : id;
    persist();
    toast(state.equipped[g.slot] ? `Equipped ${g.name}.` : `Unequipped ${g.name}.`);
    render();
  }

  function buyEssence() {
    if (!spendCoins(30)) { toast("Need 30 🪙 to buy 4 Arcane Essence."); return; }
    state.essence += 4;
    persist();
    toast("✨ Acquired 4 Arcane Essence!");
    render();
  }

  function applyEnchant(gearId, enchId) {
    const g = GEAR_CATALOG.find((x) => x.id === gearId);
    const enc = ENCHANTS.find((x) => x.id === enchId);
    if (!g || !enc || !state.ownedGear.includes(gearId)) return;
    const list = state.gearEnchants[gearId] || (state.gearEnchants[gearId] = []);
    const existing = list.find((x) => x.id === enchId);
    const nextTier = existing ? existing.tier + 1 : 1;
    if (nextTier > 3) { toast(`${enc.name} is already at Tier III.`); return; }
    if (!existing && list.length >= MAX_ENCHANTS_PER_ITEM) { toast(`Each item can hold up to ${MAX_ENCHANTS_PER_ITEM} enchants. Disenchant one first.`); return; }
    const essCost = enc.essenceCost * nextTier;
    const monCost = enc.monCost * nextTier;
    if (state.essence < essCost) { toast(`Need ${essCost} ✨ Essence.`); return; }
    if (!spendCoins(monCost)) { toast(`Need ${monCost} 🪙.`); return; }
    state.essence -= essCost;
    if (existing) existing.tier = nextTier;
    else list.push({ id: enchId, tier: 1 });
    state.enchantCount += 1;
    if (!state.discoveredEnchants.includes(enchId)) state.discoveredEnchants.push(enchId);
    persist();
    toast(`✨ Enchanted ${g.name} with ${enc.name} ${ROMAN[nextTier]}!`);
    render();
  }

  function removeEnchant(gearId, enchId) {
    const list = state.gearEnchants[gearId];
    if (!list) return;
    const idx = list.findIndex((x) => x.id === enchId);
    if (idx < 0) return;
    const removed = list.splice(idx, 1)[0];
    const enc = ENCHANTS.find((x) => x.id === enchId);
    const refund = Math.max(1, Math.floor((enc?.essenceCost || 2) * (removed.tier || 1) * 0.5));
    state.essence += refund;
    persist();
    toast(`Disenchanted ${enc?.name || enchId} (+${refund} ✨ Essence).`);
    render();
  }

  function renderPotionsTab(body) {
    const forageLeft = Math.max(0, Math.ceil((state.forageAt - Date.now()) / 1000));
    body.innerHTML = `
      <div class="kw-ap-toolbar">
        <div class="kw-ap-chips">
          ${INGREDIENTS.map((i) => `<span class="kw-ap-chip" title="${esc(i.name)}">${i.icon} ${state.ingredients[i.id] || 0}</span>`).join("")}
        </div>
        <button type="button" class="kw-ap-btn drink" style="flex:0 0 auto" data-forage ${forageLeft > 0 ? "disabled" : ""}>
          ${forageLeft > 0 ? `🌿 Regrowing (${forageLeft}s)` : "🌿 Gather Herbs"}
        </button>
      </div>
      <div class="kw-ap-grid">
        ${POTIONS.map((p) => {
          const owned = state.potions[p.id] || 0;
          const craftable = canCraftPotion(p);
          return `
            <div class="kw-ap-card" style="border-color:${p.color}38">
              <div class="kw-ap-card-top">
                <div class="kw-ap-ico" style="border-color:${p.color}55;background:${p.color}1c">${p.icon}</div>
                <div style="flex:1;min-width:0">
                  <div class="kw-ap-title">${esc(p.name)}</div>
                  <div class="kw-ap-sub">${esc(p.desc)}</div>
                </div>
                <span class="kw-ap-tag">×${owned}</span>
              </div>
              <div class="kw-ap-tags">
                ${statTags(p.stats)}
                <span class="kw-ap-tag">⏱ ${fmtTime(p.durationSec)}</span>
              </div>
              <div class="kw-ap-recipe">
                ${Object.entries(p.recipe).map(([id, qty]) => {
                  const ing = INGREDIENTS.find((x) => x.id === id);
                  const have = state.ingredients[id] || 0;
                  return `<span class="${have < qty ? "miss" : ""}">${ing?.icon || "•"} ${have}/${qty}</span>`;
                }).join(" · ")}
                <span class="${getCoins() < p.cost ? "miss" : ""}"> · 🪙 ${p.cost}</span>
              </div>
              <div class="kw-ap-actions">
                <button type="button" class="kw-ap-btn brew" data-brew="${p.id}" ${craftable ? "" : "disabled"}>🧪 Brew</button>
                <button type="button" class="kw-ap-btn drink" data-drink="${p.id}" ${owned > 0 ? "" : "disabled"}>Drink (${owned})</button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
    body.querySelector("[data-forage]")?.addEventListener("click", forageHerbs);
    body.querySelectorAll("[data-brew]").forEach((b) => b.addEventListener("click", () => brewPotion(b.dataset.brew)));
    body.querySelectorAll("[data-drink]").forEach((b) => b.addEventListener("click", () => drinkPotion(b.dataset.drink)));
  }

  function renderItemsTab(body) {
    const f = state.itemFilter;
    const ownedList = GEAR_CATALOG.filter((g) => state.ownedGear.includes(g.id));
    const shopList = GEAR_CATALOG.filter((g) => !state.ownedGear.includes(g.id));
    const potionList = POTIONS.filter((p) => (state.potions[p.id] || 0) > 0);

    body.innerHTML = `
      <div class="kw-ap-slots">
        ${SLOTS.map((s) => {
          const gid = state.equipped[s.id];
          const g = gid ? GEAR_CATALOG.find((x) => x.id === gid) : null;
          const encs = gid ? (state.gearEnchants[gid] || []) : [];
          return `
            <div class="kw-ap-slot ${g ? "filled" : ""}">
              <div style="font-size:1.55rem">${g ? g.icon : s.icon}</div>
              <div style="min-width:0;flex:1">
                <div style="font-size:.66rem;text-transform:uppercase;letter-spacing:.06em;color:#94a3b8;font-weight:700">${s.label}</div>
                <div style="font-size:.82rem;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${g ? esc(g.name) : "Empty"}</div>
                ${encs.length ? `<div class="kw-ap-tags" style="margin-top:3px">${encs.map((e) => {
                  const def = ENCHANTS.find((x) => x.id === e.id);
                  return `<span class="kw-ap-tag ench">${def?.icon || "✨"} ${esc(def?.name || e.id)} ${ROMAN[e.tier]}</span>`;
                }).join("")}</div>` : ""}
              </div>
            </div>
          `;
        }).join("")}
      </div>

      <div class="kw-ap-toolbar">
        <div class="kw-ap-chips">
          ${[["all", "All"], ["gear", "Owned Gear"], ["shop", "Item Shop"], ["potions", "Potions"], ["mats", "Materials"]].map(([id, lbl]) => `
            <button type="button" class="kw-ap-chip ${f === id ? "active" : ""}" data-filter="${id}">${lbl}</button>
          `).join("")}
        </div>
        <button type="button" class="kw-ap-btn gold" style="flex:0 0 auto" data-buy-essence>✨ Buy 4 Essence (30 🪙)</button>
      </div>

      ${(f === "all" || f === "gear") ? `
        <div class="kw-ap-section-title">Owned Gear (${ownedList.length})</div>
        <div class="kw-ap-grid">
          ${ownedList.map((g) => {
            const isEq = state.equipped[g.slot] === g.id;
            const encs = state.gearEnchants[g.id] || [];
            return `
              <div class="kw-ap-card" style="border-color:${isEq ? "#c084fc" : RARITY_COLOR[g.rarity] + "44"}">
                <div class="kw-ap-card-top">
                  <div class="kw-ap-ico">${g.icon}</div>
                  <div style="flex:1;min-width:0">
                    <div class="kw-ap-title">${esc(g.name)}</div>
                    <div class="kw-ap-sub" style="color:${RARITY_COLOR[g.rarity]}">${g.rarity.toUpperCase()} · ${g.slot}</div>
                  </div>
                  ${isEq ? `<span class="kw-ap-tag ench">Equipped</span>` : ""}
                </div>
                <div class="kw-ap-tags">
                  ${statTags(g.stats)}
                  ${encs.map((e) => {
                    const def = ENCHANTS.find((x) => x.id === e.id);
                    return `<span class="kw-ap-tag ench">${def?.icon || "✨"} ${esc(def?.name || e.id)} ${ROMAN[e.tier]}</span>`;
                  }).join("")}
                </div>
                <div class="kw-ap-actions">
                  <button type="button" class="kw-ap-btn ${isEq ? "" : "brew"}" data-equip="${g.id}">${isEq ? "Unequip" : "Equip"}</button>
                  <button type="button" class="kw-ap-btn" data-go-ench="${g.id}">✨ Enchant</button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      ` : ""}

      ${(f === "all" || f === "shop") && shopList.length ? `
        <div class="kw-ap-section-title">Item Shop (${shopList.length})</div>
        <div class="kw-ap-grid">
          ${shopList.map((g) => `
            <div class="kw-ap-card" style="border-color:${RARITY_COLOR[g.rarity]}44">
              <div class="kw-ap-card-top">
                <div class="kw-ap-ico">${g.icon}</div>
                <div style="flex:1;min-width:0">
                  <div class="kw-ap-title">${esc(g.name)}</div>
                  <div class="kw-ap-sub" style="color:${RARITY_COLOR[g.rarity]}">${g.rarity.toUpperCase()} · ${g.slot}</div>
                </div>
              </div>
              <div class="kw-ap-tags">${statTags(g.stats)}</div>
              <div class="kw-ap-actions">
                <button type="button" class="kw-ap-btn gold" data-buy="${g.id}" ${getCoins() < g.cost ? "disabled" : ""}>Buy · ${g.cost} 🪙</button>
              </div>
            </div>
          `).join("")}
        </div>
      ` : ""}

      ${(f === "all" || f === "potions") ? `
        <div class="kw-ap-section-title">Potion Satchel (${potionList.length})</div>
        ${potionList.length ? `
          <div class="kw-ap-grid">
            ${potionList.map((p) => `
              <div class="kw-ap-card">
                <div class="kw-ap-card-top">
                  <div class="kw-ap-ico">${p.icon}</div>
                  <div style="flex:1">
                    <div class="kw-ap-title">${esc(p.name)}</div>
                    <div class="kw-ap-sub">${esc(p.desc)}</div>
                  </div>
                  <span class="kw-ap-tag">×${state.potions[p.id]}</span>
                </div>
                <div class="kw-ap-actions">
                  <button type="button" class="kw-ap-btn drink" data-drink="${p.id}">Drink Potion</button>
                </div>
              </div>
            `).join("")}
          </div>
        ` : `<p style="font-size:.8rem;color:#94a3b8;margin:4px 0 12px">Your satchel is empty. Brew a potion in the Potions tab!</p>`}
      ` : ""}

      ${(f === "all" || f === "mats") ? `
        <div class="kw-ap-section-title">Alchemical Materials</div>
        <div class="kw-ap-grid">
          ${INGREDIENTS.map((i) => `
            <div class="kw-ap-card" style="flex-direction:row;align-items:center">
              <div class="kw-ap-ico">${i.icon}</div>
              <div style="flex:1">
                <div class="kw-ap-title">${esc(i.name)}</div>
                <div class="kw-ap-sub" style="color:${RARITY_COLOR[i.rarity]}">${i.rarity.toUpperCase()}</div>
              </div>
              <b style="font-size:1.1rem">×${state.ingredients[i.id] || 0}</b>
            </div>
          `).join("")}
        </div>
      ` : ""}
    `;

    body.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => {
      state.itemFilter = b.dataset.filter;
      persist();
      render();
    }));
    body.querySelector("[data-buy-essence]")?.addEventListener("click", buyEssence);
    body.querySelectorAll("[data-equip]").forEach((b) => b.addEventListener("click", () => equipGear(b.dataset.equip)));
    body.querySelectorAll("[data-buy]").forEach((b) => b.addEventListener("click", () => buyGear(b.dataset.buy)));
    body.querySelectorAll("[data-drink]").forEach((b) => b.addEventListener("click", () => drinkPotion(b.dataset.drink)));
    body.querySelectorAll("[data-go-ench]").forEach((b) => b.addEventListener("click", () => {
      state.selectedGearId = b.dataset.goEnch;
      state.activeTab = "enchants";
      persist();
      render();
    }));
  }

  function renderEnchantsTab(body) {
    if (!state.ownedGear.includes(state.selectedGearId)) {
      state.selectedGearId = state.ownedGear[0] || null;
    }
    const sel = GEAR_CATALOG.find((g) => g.id === state.selectedGearId);
    const activeEncs = sel ? (state.gearEnchants[sel.id] || []) : [];
    const cat = state.enchantCat || "all";
    const q = (state.enchantQuery || "").trim().toLowerCase();
    const visibleEnchants = ENCHANTS.filter((enc) => {
      if (cat !== "all" && enc.cat !== cat) return false;
      if (q && !(`${enc.name} ${enc.desc} ${enc.cat} ${enc.stat}`).toLowerCase().includes(q)) return false;
      return true;
    });

    body.innerHTML = `
      <div class="kw-ap-ench-layout">
        <div>
          <div class="kw-ap-section-title" style="margin-top:0">Choose Gear</div>
          <div style="display:flex;flex-direction:column;gap:8px">
            ${state.ownedGear.map((gid) => {
              const g = GEAR_CATALOG.find((x) => x.id === gid);
              if (!g) return "";
              const encs = state.gearEnchants[gid] || [];
              return `
                <button type="button" class="kw-ap-card ${gid === state.selectedGearId ? "selected" : ""}" style="text-align:left;cursor:pointer;color:#f8fafc" data-pick-gear="${gid}">
                  <div class="kw-ap-card-top">
                    <div class="kw-ap-ico">${g.icon}</div>
                    <div style="flex:1;min-width:0">
                      <div class="kw-ap-title">${esc(g.name)}</div>
                      <div class="kw-ap-sub">${g.slot} · ${encs.length}/${MAX_ENCHANTS_PER_ITEM} enchants</div>
                    </div>
                  </div>
                  ${encs.length ? `<div class="kw-ap-tags">${encs.map((e) => {
                    const def = ENCHANTS.find((x) => x.id === e.id);
                    return `<span class="kw-ap-tag ench">${def?.icon || "✨"} ${esc(def?.name || e.id)} ${ROMAN[e.tier]}</span>`;
                  }).join("")}</div>` : ""}
                </button>
              `;
            }).join("")}
          </div>
        </div>

        <div>
          <div class="kw-ap-toolbar" style="margin-bottom:8px">
            <div class="kw-ap-section-title" style="margin:0">
              ${sel ? `Enchanting: ${sel.icon} ${esc(sel.name)} (${activeEncs.length}/${MAX_ENCHANTS_PER_ITEM} slots)` : "Select an item"}
            </div>
            <button type="button" class="kw-ap-btn gold" style="flex:0 0 auto" data-buy-essence>+4 Essence (30 🪙)</button>
          </div>
          ${activeEncs.length ? `
            <div class="kw-ap-tags" style="margin-bottom:10px">
              ${activeEncs.map((e) => {
                const def = ENCHANTS.find((x) => x.id === e.id);
                return `
                  <span class="kw-ap-tag ench" style="display:inline-flex;align-items:center;gap:6px;padding:4px 9px">
                    ${def?.icon || "✨"} ${esc(def?.name || e.id)} ${ROMAN[e.tier]}
                    <button type="button" data-disench="${e.id}" style="background:none;border:none;color:#fecaca;cursor:pointer;font-weight:900;padding:0 2px" title="Disenchant">×</button>
                  </span>
                `;
              }).join("")}
            </div>
          ` : ""}
          <div class="kw-ap-toolbar" style="margin-bottom:10px">
            <div class="kw-ap-chips">
              ${ENCHANT_CATEGORIES.map((c) => {
                const count = c.id === "all" ? ENCHANTS.length : ENCHANTS.filter((x) => x.cat === c.id).length;
                return `<button type="button" class="kw-ap-chip ${cat === c.id ? "active" : ""}" data-enc-cat="${c.id}">${c.icon} ${c.label} (${count})</button>`;
              }).join("")}
            </div>
            <input type="search" class="kw-ap-search" id="kw-ap-enc-q" placeholder="Search 40 enchants…" value="${esc(state.enchantQuery || "")}" aria-label="Search enchants" />
          </div>
          <div class="kw-ap-grid">
            ${visibleEnchants.length ? visibleEnchants.map((enc) => {
              const cur = activeEncs.find((x) => x.id === enc.id);
              const nextTier = cur ? cur.tier + 1 : 1;
              const maxed = nextTier > 3;
              const full = !cur && activeEncs.length >= MAX_ENCHANTS_PER_ITEM;
              const essCost = enc.essenceCost * nextTier;
              const monCost = enc.monCost * nextTier;
              const canApply = sel && !maxed && !full && state.essence >= essCost && getCoins() >= monCost;
              return `
                <div class="kw-ap-card" style="border-color:${enc.color}40">
                  <div class="kw-ap-card-top">
                    <div class="kw-ap-ico" style="border-color:${enc.color}55;background:${enc.color}1c">${enc.icon}</div>
                    <div style="flex:1">
                      <div class="kw-ap-title">${esc(enc.name)} ${cur ? ROMAN[cur.tier] : ""}</div>
                      <div class="kw-ap-sub">${esc(enc.desc)}</div>
                    </div>
                    <span class="kw-ap-tag" style="text-transform:capitalize">${esc(enc.cat)}</span>
                  </div>
                  <div class="kw-ap-recipe">
                    ${maxed
                      ? `<span style="color:#fde047">★ Maxed at Tier III</span>`
                      : `<span class="${state.essence < essCost ? "miss" : ""}">✨ ${essCost} Essence</span> · <span class="${getCoins() < monCost ? "miss" : ""}">🪙 ${monCost}</span>`}
                  </div>
                  <div class="kw-ap-actions">
                    <button type="button" class="kw-ap-btn brew" data-enchant="${enc.id}" ${canApply ? "" : "disabled"}>
                      ${maxed ? "Max Tier" : cur ? `Upgrade → ${ROMAN[nextTier]}` : full ? `Slots Full (${MAX_ENCHANTS_PER_ITEM}/${MAX_ENCHANTS_PER_ITEM})` : "Apply Enchant"}
                    </button>
                  </div>
                </div>
              `;
            }).join("") : `<p style="font-size:.8rem;color:#94a3b8;grid-column:1/-1;margin:8px 0">No enchants match "${esc(state.enchantQuery || "")}".</p>`}
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll("[data-pick-gear]").forEach((b) => b.addEventListener("click", () => {
      state.selectedGearId = b.dataset.pickGear;
      persist();
      render();
    }));
    body.querySelectorAll("[data-enc-cat]").forEach((b) => b.addEventListener("click", () => {
      state.enchantCat = b.dataset.encCat;
      persist();
      render();
    }));
    const searchEl = body.querySelector("#kw-ap-enc-q");
    searchEl?.addEventListener("input", () => {
      state.enchantQuery = searchEl.value;
      const pos = searchEl.selectionStart;
      render();
      const next = backdrop?.querySelector("#kw-ap-enc-q");
      if (next) {
        next.focus();
        try { next.setSelectionRange(pos, pos); } catch {}
      }
    });
    body.querySelector("[data-buy-essence]")?.addEventListener("click", buyEssence);
    body.querySelectorAll("[data-enchant]").forEach((b) => b.addEventListener("click", () => {
      if (state.selectedGearId) applyEnchant(state.selectedGearId, b.dataset.enchant);
    }));
    body.querySelectorAll("[data-disench]").forEach((b) => b.addEventListener("click", () => {
      if (state.selectedGearId) removeEnchant(state.selectedGearId, b.dataset.disench);
    }));
  }

  function renderAlmanacTab(body) {
    const st = computeStats();
    body.innerHTML = `
      <div class="kw-ap-section-title" style="margin-top:0">Live Traveler Stats (Gear + Enchants + Potions)</div>
      <div class="kw-ap-stats">
        ${Object.entries(STAT_META).map(([k, m]) => `
          <div class="kw-ap-stat" style="border-color:${m.color}44">
            <small>${m.icon} ${esc(m.label)}</small>
            <b style="color:${m.color}">${st[k] || 0}${m.suffix || ""}</b>
          </div>
        `).join("")}
      </div>

      <div class="kw-ap-section-title">Discovery &amp; Mastery</div>
      <div class="kw-ap-stats">
        <div class="kw-ap-stat"><small>🧪 Potions Discovered</small><b>${state.discoveredPotions.length}/${POTIONS.length}</b></div>
        <div class="kw-ap-stat"><small>✨ Enchants Learned</small><b>${state.discoveredEnchants.length}/${ENCHANTS.length}</b></div>
        <div class="kw-ap-stat"><small>🎒 Gear Collected</small><b>${state.ownedGear.length}/${GEAR_CATALOG.length}</b></div>
        <div class="kw-ap-stat"><small>⚗️ Total Brews</small><b>${state.brewCount}</b></div>
        <div class="kw-ap-stat"><small>🔮 Total Enchants</small><b>${state.enchantCount}</b></div>
      </div>
    `;
  }

  function render() {
    renderHudBuffs();
    if (!backdrop) return;
    pruneBuffs();
    const pills = backdrop.querySelector(".kw-ap-pills");
    if (pills) {
      pills.innerHTML = `
        <span class="kw-ap-pill">🪙 ${getCoins()}</span>
        <span class="kw-ap-pill essence">✨ ${state.essence} Essence</span>
        <span class="kw-ap-pill">🎒 ${state.ownedGear.length}/${GEAR_CATALOG.length}</span>
      `;
    }
    const buffBar = backdrop.querySelector(".kw-ap-buffs");
    if (buffBar) {
      if (state.activeBuffs.length) {
        buffBar.hidden = false;
        const now = Date.now();
        buffBar.innerHTML = `<span style="font-weight:800;color:#e9d5ff">Active:</span>` + state.activeBuffs.map((b) => {
          const p = POTIONS.find((x) => x.id === b.id);
          if (!p) return "";
          return `<span class="kw-ap-buff-chip" style="border-color:${p.color}88">${p.icon} ${esc(p.name)} <b>${fmtTime((b.endsAt - now) / 1000)}</b></span>`;
        }).join("");
      } else {
        buffBar.hidden = true;
      }
    }
    backdrop.querySelectorAll(".kw-ap-tab").forEach((el) => {
      el.classList.toggle("active", el.dataset.tab === state.activeTab);
    });
    const body = backdrop.querySelector(".kw-ap-body");
    if (!body) return;
    if (state.activeTab === "potions") renderPotionsTab(body);
    else if (state.activeTab === "items") renderItemsTab(body);
    else if (state.activeTab === "enchants") renderEnchantsTab(body);
    else renderAlmanacTab(body);
  }

  function openModal() {
    if (backdrop) return;
    backdrop = document.createElement("div");
    backdrop.className = "kw-ap-backdrop";
    backdrop.innerHTML = `
      <div class="kw-ap-modal" role="dialog" aria-modal="true" aria-label="Potions, Items and Enchants">
        <div class="kw-ap-head">
          <div>
            <h2>🧪 Potions, Items &amp; Enchants</h2>
            <p>Brew timed elixirs, equip gear, forage herbs &amp; enchant up to Tier III</p>
          </div>
          <div class="kw-ap-pills"></div>
          <button type="button" class="kw-ap-close" aria-label="Close Apothecary">✕</button>
        </div>
        <div class="kw-ap-buffs" hidden></div>
        <div class="kw-ap-tabs">
          <button type="button" class="kw-ap-tab" data-tab="potions">🧪 Potions</button>
          <button type="button" class="kw-ap-tab" data-tab="items">🎒 Items &amp; Gear</button>
          <button type="button" class="kw-ap-tab" data-tab="enchants">✨ Enchants</button>
          <button type="button" class="kw-ap-tab" data-tab="almanac">📖 Stats &amp; Codex</button>
        </div>
        <div class="kw-ap-body"></div>
      </div>
    `;
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeModal(); });
    backdrop.querySelector(".kw-ap-close")?.addEventListener("click", closeModal);
    backdrop.querySelectorAll(".kw-ap-tab").forEach((el) => {
      el.addEventListener("click", () => { state.activeTab = el.dataset.tab; persist(); render(); });
    });
    document.body.appendChild(backdrop);
    render();
    tickTimer = setInterval(() => {
      if (backdrop || state.activeBuffs.length) render();
    }, 1000);
  }

  function closeModal() {
    if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
    if (!backdrop) return;
    backdrop.remove();
    backdrop = null;
  }

  const onKey = (e) => { if (e.key === "Escape" && backdrop) closeModal(); };
  window.addEventListener("keydown", onKey);

  // Hydrate saved state asynchronously without clobbering early mutations
  kvGet(KV_KEY, null).then((saved) => {
    hydrated = true;
    if (saved && typeof saved === "object" && !dirtyBeforeHydrate) {
      Object.assign(state, defaultState(), saved);
      if (!state.equipped || typeof state.equipped !== "object") state.equipped = defaultState().equipped;
      if (!state.ingredients || typeof state.ingredients !== "object") state.ingredients = defaultState().ingredients;
      if (!state.potions || typeof state.potions !== "object") state.potions = defaultState().potions;
      if (!state.gearEnchants || typeof state.gearEnchants !== "object") state.gearEnchants = defaultState().gearEnchants;
      if (!Array.isArray(state.ownedGear)) state.ownedGear = defaultState().ownedGear;
      if (!Array.isArray(state.activeBuffs)) state.activeBuffs = [];
      if (!Array.isArray(state.discoveredPotions)) state.discoveredPotions = defaultState().discoveredPotions;
      if (!Array.isArray(state.discoveredEnchants)) state.discoveredEnchants = defaultState().discoveredEnchants;
      render();
    }
  }).catch(() => { hydrated = true; });

  const hudTimer = setInterval(() => {
    if (!backdrop && state.activeBuffs.length) renderHudBuffs();
  }, 1000);

  return () => {
    window.removeEventListener("keydown", onKey);
    clearInterval(hudTimer);
    closeModal();
    hudBuffs.remove();
    dockBtn.remove();
  };
}
