// Gilded Kitsune Sanctuary — Premium-Exclusive Kitsune World Zone
// Features a gated obsidian-and-gold celestial realm with 3 explorable
// sub-locations, a daily Crown Shrine blessing, 10 Premium-exclusive pets
// with custom SVG art & bond leveling, a 3-tier Gilded Hatchery, a Codex,
// and a live floating companion badge inside Kitsune World.

import { esc, toast } from "../util.js";
import { kvGet, kvSet } from "../store.js";
import { hasTier, onMembershipChange } from "../membership.js";

const KV_KEY = "world_premium_sanctuary_v1";
const STYLE_ID = "kw-psanc-style";

const MOODS = [
  { id: "gold", label: "Obsidian Gold", icon: "👑", bg: "radial-gradient(circle at 20% 10%, rgba(232,192,104,0.22), transparent 45%), radial-gradient(circle at 82% 85%, rgba(168,85,247,0.16), transparent 50%), linear-gradient(155deg, rgba(16,13,20,0.98), rgba(10,9,14,0.99))" },
  { id: "sakura", label: "Sakura Foil", icon: "🌸", bg: "radial-gradient(circle at 18% 12%, rgba(244,114,182,0.24), transparent 45%), radial-gradient(circle at 80% 80%, rgba(232,192,104,0.18), transparent 50%), linear-gradient(155deg, rgba(28,15,28,0.98), rgba(14,10,18,0.99))" },
  { id: "astral", label: "Celestial Azure", icon: "🌌", bg: "radial-gradient(circle at 22% 10%, rgba(96,165,250,0.24), transparent 45%), radial-gradient(circle at 82% 82%, rgba(232,192,104,0.18), transparent 50%), linear-gradient(155deg, rgba(11,16,34,0.98), rgba(8,10,22,0.99))" },
];

const RARITY_META = {
  royal: { label: "Royal", color: "#fbbf24", bg: "rgba(251,191,36,0.16)", border: "rgba(251,191,36,0.45)", dupEssence: 35 },
  celestial: { label: "Celestial", color: "#7dd3fc", bg: "rgba(56,189,248,0.16)", border: "rgba(125,211,252,0.45)", dupEssence: 65 },
  mythic: { label: "Mythic", color: "#e879f9", bg: "rgba(217,70,239,0.18)", border: "rgba(232,121,249,0.5)", dupEssence: 110 },
  chase: { label: "Crown Chase", color: "#fff3b0", bg: "linear-gradient(135deg, rgba(251,191,36,0.28), rgba(244,114,182,0.24))", border: "rgba(253,224,71,0.75)", dupEssence: 220 },
};

const SUB_ZONES = [
  {
    id: "torii",
    name: "Gilded Torii Courtyard",
    icon: "⛩️",
    tagline: "Lacquer gates trimmed in spun gold leaf.",
    lore: "Warm amber lanterns hover along obsidian flagstones. Every footstep rings like a tiny brass shrine bell.",
    cooldownSec: 25,
    gems: 20,
    essence: 18,
    accent: "#fbbf24",
  },
  {
    id: "koi",
    name: "Starlit Koi Pavilion",
    icon: "🪷",
    tagline: "Mirror pools reflecting constellations.",
    lore: "Liquid starlight pools beneath cedar arches where golden spirit koi trace slow calligraphy circles across the surface.",
    cooldownSec: 40,
    gems: 32,
    essence: 28,
    accent: "#7dd3fc",
  },
  {
    id: "vault",
    name: "Astral Nine-Tail Vault",
    icon: "✨",
    tagline: "Private celestial chamber above the clouds.",
    lore: "Nine suspended ribbon-lanterns orbit a quiet crown pedestal reserved solely for Kitsune Premium guardians.",
    cooldownSec: 60,
    gems: 50,
    essence: 45,
    accent: "#e879f9",
  },
];

const SANCTUARY_PETS = [
  {
    id: "sovereign_fox",
    name: "Aurelia, Gilded Kitsune",
    species: "Crown Fox",
    rarity: "royal",
    element: "Solar Gold",
    cost: 0,
    starter: true,
    treat: "Honeyed Persimmon",
    perk: "+15% Sanctuary Gems from shrine visits",
    quote: "The gilded gates open only for those who carry quiet wonder.",
    colors: ["#fbbf24", "#fff3c4", "#b45309"],
    shape: "fox",
  },
  {
    id: "kintsugi_cat",
    name: "Mochi Kintsugi",
    species: "Gold-Seam Neko",
    rarity: "royal",
    element: "Porcelain",
    cost: 90,
    treat: "Matcha Mochi",
    perk: "+10% Bond XP when petting companions",
    quote: "Every mended crack glows brighter than before.",
    colors: ["#f5e6d3", "#e8c068", "#4a3b2c"],
    shape: "cat",
  },
  {
    id: "velvet_crane",
    name: "Vesper Crane",
    species: "Obsidian Origami Crane",
    rarity: "royal",
    element: "Dusk Wind",
    cost: 100,
    treat: "Candied Plum",
    perk: "Shortens courtyard visit cooldown gently",
    quote: "Folded from twilight, guided by lantern light.",
    colors: ["#a78bfa", "#fde68a", "#312e81"],
    shape: "crane",
  },
  {
    id: "starlight_koi",
    name: "Lumen Koi",
    species: "Celestial Lantern Koi",
    rarity: "celestial",
    element: "Star Water",
    cost: 160,
    treat: "Pearl Dewdrop",
    perk: "+20% Royal Essence from Starlit Koi Pavilion",
    quote: "It swims through air as smoothly as mirrored water.",
    colors: ["#38bdf8", "#fef08a", "#0c4a6e"],
    shape: "koi",
  },
  {
    id: "sakura_tanuki",
    name: "Hana Foil Tanuki",
    species: "Blossom Spirit",
    rarity: "celestial",
    element: "Foil Petal",
    cost: 175,
    treat: "Sakura Taiyaki",
    perk: "Extra sparkle bursts when visiting shrines",
    quote: "Taps a gold leaf on its head and giggles in petals.",
    colors: ["#f472b6", "#fce7f3", "#9d174d"],
    shape: "fox",
  },
  {
    id: "opal_moth",
    name: "Nocturne Opal Moth",
    species: "Moon-Silk Moth",
    rarity: "celestial",
    element: "Moon Glass",
    cost: 190,
    treat: "Starlight Nectar",
    perk: "+15% Hatchery luck aura (cosmetic charm)",
    quote: "Its wings shimmer like oil on midnight ink.",
    colors: ["#67e8f9", "#e9d5ff", "#1e3a8a"],
    shape: "moth",
  },
  {
    id: "aurora_kirin",
    name: "Solstice Kirin",
    species: "Mini Celestial Kirin",
    rarity: "mythic",
    element: "Prism Flame",
    cost: 300,
    treat: "Gilded Lotus Seed",
    perk: "+25% Crown Shrine daily blessing bonus",
    quote: "Leaves faint golden hoofprints on the sky itself.",
    colors: ["#e879f9", "#fde047", "#4c1d95"],
    shape: "kirin",
  },
  {
    id: "eclipse_owl",
    name: "Archivist Eclipse Owl",
    species: "Library Guardian Owl",
    rarity: "mythic",
    element: "Astral Ink",
    cost: 320,
    treat: "Cinnamon Fig",
    perk: "+20% Bond XP from feeding treats",
    quote: "Remembers every favorite chapter you ever bookmarked.",
    colors: ["#c084fc", "#fbbf24", "#1e1b4b"],
    shape: "owl",
  },
  {
    id: "emperor_ryu",
    name: "Kaguya Ribbon Dragon",
    species: "Cloud-Silk Dragon",
    rarity: "chase",
    element: "Crown Aura",
    cost: 520,
    treat: "Ambrosia Star",
    perk: "Dual radiant halo around companion badge",
    quote: "Only descends when the nine lanterns align in silence.",
    colors: ["#fde047", "#f472b6", "#7e22ce"],
    shape: "dragon",
  },
  {
    id: "celestial_ninetail",
    name: "Amaterasu Nine-Tail",
    species: "Eternal Sovereign Fox",
    rarity: "chase",
    element: "Pure Starlight",
    cost: 600,
    treat: "Sunbeam Peach",
    perk: "Ultimate golden aura & +35% Sanctuary Gems",
    quote: "Nine luminous tails sweep the cosmos clean of dusk.",
    colors: ["#fffbeb", "#fbbf24", "#db2777"],
    shape: "ninetail",
  },
];

const EGGS = [
  {
    id: "kintsugi",
    name: "Kintsugi Egg",
    icon: "🥚",
    cost: 65,
    desc: "Royal 70% · Celestial 25% · Mythic 5%",
    odds: [
      { rarity: "royal", w: 70 },
      { rarity: "celestial", w: 25 },
      { rarity: "mythic", w: 5 },
    ],
    accent: "#fbbf24",
  },
  {
    id: "astral",
    name: "Astral Egg",
    icon: "🔮",
    cost: 120,
    desc: "Royal 25% · Celestial 50% · Mythic 21% · Chase 4%",
    odds: [
      { rarity: "royal", w: 25 },
      { rarity: "celestial", w: 50 },
      { rarity: "mythic", w: 21 },
      { rarity: "chase", w: 4 },
    ],
    accent: "#7dd3fc",
  },
  {
    id: "sovereign",
    name: "Sovereign Egg",
    icon: "👑",
    cost: 220,
    desc: "Celestial 25% · Mythic 52% · Crown Chase 23%",
    odds: [
      { rarity: "celestial", w: 25 },
      { rarity: "mythic", w: 52 },
      { rarity: "chase", w: 23 },
    ],
    accent: "#e879f9",
  },
];

function petSvg(pet, size = 64) {
  const [c1, c2, c3] = pet.colors || ["#fbbf24", "#fff3c4", "#b45309"];
  const id = `ps-${pet.id}`;
  const crown = pet.rarity === "chase"
    ? `<path d="M22 14 L26 6 L32 11 L38 6 L42 14 Z" fill="#fde047" stroke="#92400e" stroke-width="1"/>`
    : pet.rarity === "mythic"
      ? `<circle cx="32" cy="8" r="3" fill="#fde047"/><path d="M26 11 Q32 7 38 11" stroke="#fde047" stroke-width="1.5" fill="none"/>`
      : "";
  let art = "";
  if (pet.shape === "fox" || pet.shape === "ninetail") {
    const tails = pet.shape === "ninetail"
      ? `<path d="M10 38 Q2 24 12 16 M14 44 Q4 36 8 24 M54 38 Q62 24 52 16 M50 44 Q60 36 56 24" stroke="${c2}" stroke-width="3.2" stroke-linecap="round" fill="none" opacity="0.9"/>`
      : `<path d="M46 44 Q60 36 54 20 Q46 28 42 38" fill="${c1}" opacity="0.9"/>`;
    art = `${tails}
      <polygon points="18,28 22,12 30,22" fill="${c1}"/>
      <polygon points="46,28 42,12 34,22" fill="${c1}"/>
      <polygon points="21,25 23,16 28,22" fill="${c2}"/>
      <polygon points="43,25 41,16 36,22" fill="${c2}"/>
      <ellipse cx="32" cy="36" rx="16" ry="13" fill="${c1}"/>
      <path d="M19 36 Q32 48 45 36 Q38 49 32 49 Q26 49 19 36 Z" fill="${c2}"/>
      <circle cx="26" cy="33" r="2.2" fill="${c3}"/>
      <circle cx="38" cy="33" r="2.2" fill="${c3}"/>
      <circle cx="25.3" cy="32.2" r="0.7" fill="#fff"/>
      <circle cx="37.3" cy="32.2" r="0.7" fill="#fff"/>
      <ellipse cx="32" cy="39" rx="2.5" ry="1.8" fill="${c3}"/>
      <path d="M29 42 Q32 44.5 35 42" stroke="${c3}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  } else if (pet.shape === "cat") {
    art = `<polygon points="17,28 21,13 29,23" fill="${c1}"/>
      <polygon points="47,28 43,13 35,23" fill="${c1}"/>
      <circle cx="32" cy="36" r="15" fill="${c1}"/>
      <path d="M21 27 Q28 34 24 46 M38 25 L41 37 L46 39" stroke="${c2}" stroke-width="2" fill="none"/>
      <circle cx="26" cy="34" r="2.2" fill="${c3}"/>
      <circle cx="38" cy="34" r="2.2" fill="${c3}"/>
      <circle cx="32" cy="38" r="1.8" fill="#f472b6"/>
      <path d="M28 42 Q32 44 36 42" stroke="${c3}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  } else if (pet.shape === "koi") {
    art = `<path d="M12 36 Q24 18 44 26 Q52 30 50 38 Q42 50 22 44 Z" fill="${c1}"/>
      <path d="M14 36 L6 26 L10 36 L6 46 Z" fill="${c2}" opacity="0.9"/>
      <path d="M28 22 Q34 15 40 23" fill="${c2}" opacity="0.8"/>
      <circle cx="42" cy="32" r="2.3" fill="${c3}"/>
      <circle cx="41.4" cy="31.3" r="0.8" fill="#fff"/>
      <circle cx="24" cy="34" r="4" fill="${c2}" opacity="0.65"/>`;
  } else if (pet.shape === "moth") {
    art = `<path d="M32 34 Q14 14 10 30 Q12 46 32 38 Z" fill="${c1}" opacity="0.9"/>
      <path d="M32 34 Q50 14 54 30 Q52 46 32 38 Z" fill="${c1}" opacity="0.9"/>
      <circle cx="19" cy="30" r="3.5" fill="${c2}"/>
      <circle cx="45" cy="30" r="3.5" fill="${c2}"/>
      <ellipse cx="32" cy="35" rx="4" ry="12" fill="${c3}"/>
      <path d="M30 23 Q26 15 22 14 M34 23 Q38 15 42 14" stroke="${c2}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  } else if (pet.shape === "crane") {
    art = `<polygon points="8,36 28,24 38,34 16,44" fill="${c1}"/>
      <polygon points="32,32 54,18 46,38 30,42" fill="${c2}"/>
      <polygon points="28,24 36,14 44,18 34,28" fill="${c1}"/>
      <circle cx="38" cy="18" r="1.4" fill="${c3}"/>`;
  } else if (pet.shape === "owl") {
    art = `<ellipse cx="32" cy="37" rx="14" ry="15" fill="${c1}"/>
      <polygon points="20,25 18,14 27,22" fill="${c3}"/>
      <polygon points="44,25 46,14 37,22" fill="${c3}"/>
      <circle cx="26" cy="32" r="5" fill="${c2}"/>
      <circle cx="38" cy="32" r="5" fill="${c2}"/>
      <circle cx="26" cy="32" r="2.2" fill="${c3}"/>
      <circle cx="38" cy="32" r="2.2" fill="${c3}"/>
      <polygon points="32,36 29,41 35,41" fill="#fbbf24"/>`;
  } else if (pet.shape === "kirin" || pet.shape === "dragon") {
    art = `<path d="M12 40 Q18 16 38 20 Q52 24 46 42 Q32 52 12 40 Z" fill="${c1}"/>
      <path d="M24 22 L28 10 L32 20 M38 21 L44 11 L44 24" stroke="${c2}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      <path d="M16 40 Q28 48 44 38" stroke="${c2}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>
      <circle cx="38" cy="30" r="2.4" fill="${c3}"/>
      <circle cx="37.4" cy="29.3" r="0.8" fill="#fff"/>`;
  }
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" class="kw-ps-svg" aria-hidden="true">
    <defs>
      <radialGradient id="${id}" cx="50%" cy="45%" r="52%">
        <stop offset="0%" stop-color="${c2}" stop-opacity="0.38"/>
        <stop offset="100%" stop-color="${c1}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="32" cy="34" r="28" fill="url(#${id})"/>
    ${art}
    ${crown}
  </svg>`;
}

function defaultState() {
  return {
    gems: 140,
    essence: 40,
    mood: "gold",
    activeTab: "sanctuary",
    owned: {
      sovereign_fox: { bondXp: 10, level: 1, pets: 1, fed: 0 },
    },
    activePetId: "sovereign_fox",
    lastVisit: {}, // zoneId -> timestamp
    lastDaily: "", // YYYY-MM-DD
    hatches: 0,
    visits: 0,
    lastHatchResult: null,
  };
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function xpForLevel(level) {
  return 30 + (level - 1) * 20;
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const s = document.createElement("style");
  s.id = STYLE_ID;
  s.textContent = `
    .kw-psanc-dock { display: none; }
    .kw-ps-backdrop {
      position: fixed; inset: 0; z-index: 970;
      background: rgba(6, 5, 10, 0.72);
      backdrop-filter: blur(10px);
      display: flex; align-items: center; justify-content: center; padding: 16px;
    }
    .kw-ps-modal {
      width: min(920px, 96vw); max-height: min(86vh, 790px);
      display: flex; flex-direction: column; overflow: hidden;
      border-radius: 24px; color: #fdf8ee;
      border: 1px solid rgba(232, 192, 104, 0.48);
      box-shadow: 0 32px 96px rgba(0,0,0,0.72), 0 0 0 1px rgba(255,255,255,0.06) inset;
      font-family: Inter, system-ui, sans-serif;
    }
    .kw-ps-head {
      padding: 16px 20px; display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
      background: linear-gradient(90deg, rgba(232,192,104,0.2), rgba(168,85,247,0.12), rgba(244,114,182,0.1));
      border-bottom: 1px solid rgba(232,192,104,0.25);
    }
    .kw-ps-head h2 { margin: 0; font-size: 1.2rem; font-weight: 800; letter-spacing: 0.01em; display: flex; align-items: center; gap: 8px; }
    .kw-ps-crown-tag {
      font-size: 0.65rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em;
      padding: 2px 8px; border-radius: 999px; color: #1b1407;
      background: linear-gradient(135deg, #fde68a, #f59e0b);
    }
    .kw-ps-head p { margin: 2px 0 0; font-size: 0.77rem; color: #d8ccb4; }
    .kw-ps-pills { display: flex; gap: 7px; margin-left: auto; flex-wrap: wrap; align-items: center; }
    .kw-ps-pill {
      padding: 5px 11px; border-radius: 999px; font-size: 0.74rem; font-weight: 700;
      background: rgba(255,255,255,0.07); border: 1px solid rgba(232,192,104,0.3); color: #fef3c7;
    }
    .kw-ps-close {
      width: 34px; height: 34px; border-radius: 50%;
      border: 1px solid rgba(232,192,104,0.35);
      background: rgba(255,255,255,0.07); color: #fef3c7; cursor: pointer; font-size: 1rem;
    }
    .kw-ps-close:hover { background: rgba(232,192,104,0.22); }
    .kw-ps-tabs {
      display: flex; gap: 6px; padding: 10px 18px;
      background: rgba(0,0,0,0.28); border-bottom: 1px solid rgba(255,255,255,0.08);
      overflow-x: auto;
    }
    .kw-ps-tab {
      padding: 7px 14px; border-radius: 999px; border: 1px solid transparent;
      background: transparent; color: #d6cbb5; font-size: 0.8rem; font-weight: 700;
      cursor: pointer; white-space: nowrap;
    }
    .kw-ps-tab.active {
      color: #1c1507; border-color: rgba(253,230,138,0.7);
      background: linear-gradient(135deg, #fde68a, #e8b84a);
    }
    .kw-ps-body { padding: 18px 20px 24px; overflow-y: auto; flex: 1; }
    .kw-ps-banner {
      position: relative; overflow: hidden; border-radius: 18px; padding: 20px;
      background: linear-gradient(135deg, rgba(232,192,104,0.16), rgba(88,28,135,0.22));
      border: 1px solid rgba(232,192,104,0.34); margin-bottom: 16px;
      display: flex; align-items: center; gap: 18px; flex-wrap: wrap;
    }
    .kw-ps-banner::after {
      content: ""; position: absolute; inset: 0; pointer-events: none;
      background: radial-gradient(circle at 80% 25%, rgba(253,224,71,0.18), transparent 45%);
    }
    .kw-ps-banner-text { flex: 1; min-width: 220px; position: relative; z-index: 1; }
    .kw-ps-banner-text h3 { margin: 0 0 6px; font-size: 1.08rem; color: #fef3c7; }
    .kw-ps-banner-text p { margin: 0; font-size: 0.82rem; color: #dfd4be; line-height: 1.45; }
    .kw-ps-moods { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 10px; }
    .kw-ps-mood {
      padding: 4px 10px; border-radius: 999px; font-size: 0.72rem; font-weight: 700;
      background: rgba(0,0,0,0.28); border: 1px solid rgba(255,255,255,0.14); color: #efe7d5; cursor: pointer;
    }
    .kw-ps-mood.on { border-color: #fde047; color: #fde047; background: rgba(253,224,71,0.14); }
    .kw-ps-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(245px, 1fr)); gap: 12px; }
    .kw-ps-card {
      padding: 15px; border-radius: 16px;
      background: rgba(255,255,255,0.045); border: 1px solid rgba(232,192,104,0.2);
      display: flex; flex-direction: column; gap: 8px;
      transition: transform 0.16s ease, border-color 0.16s ease;
    }
    .kw-ps-card:hover { transform: translateY(-2px); border-color: rgba(232,192,104,0.5); }
    .kw-ps-card.equipped { border-color: #fde047; box-shadow: 0 0 22px rgba(251,191,36,0.18); }
    .kw-ps-card-top { display: flex; align-items: center; gap: 10px; }
    .kw-ps-svg { flex: none; filter: drop-shadow(0 4px 10px rgba(0,0,0,0.4)); }
    .kw-ps-rarity {
      display: inline-block; padding: 2px 7px; border-radius: 999px;
      font-size: 0.66rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em;
    }
    .kw-ps-bar { width: 100%; height: 6px; border-radius: 99px; background: rgba(255,255,255,0.1); overflow: hidden; }
    .kw-ps-bar > i { display: block; height: 100%; background: linear-gradient(90deg, #fbbf24, #f472b6); transition: width 0.25s ease; }
    .kw-ps-row { display: flex; gap: 6px; flex-wrap: wrap; margin-top: auto; }
    .kw-ps-btn {
      padding: 7px 11px; border-radius: 10px; font-size: 0.74rem; font-weight: 700;
      border: 1px solid rgba(232,192,104,0.3); background: rgba(255,255,255,0.08);
      color: #fdf8ee; cursor: pointer; flex: 1; min-width: 72px;
    }
    .kw-ps-btn:hover:not(:disabled) { background: rgba(232,192,104,0.2); }
    .kw-ps-btn.gold {
      background: linear-gradient(135deg, #fde68a, #f59e0b);
      border-color: rgba(254,243,199,0.65); color: #1b1407;
    }
    .kw-ps-btn.gold:hover:not(:disabled) { filter: brightness(1.06); }
    .kw-ps-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .kw-ps-gate {
      text-align: center; padding: 26px 18px 18px; max-width: 680px; margin: 0 auto;
    }
    .kw-ps-gate h3 { font-size: 1.45rem; margin: 8px 0 8px; color: #fef3c7; }
    .kw-ps-gate p { color: #d8ccb4; font-size: 0.88rem; line-height: 1.5; margin: 0 auto 18px; max-width: 520px; }
    .kw-ps-teaser-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
      gap: 10px; margin: 18px 0 22px;
    }
    .kw-ps-teaser {
      padding: 12px 8px; border-radius: 14px;
      background: rgba(255,255,255,0.04); border: 1px solid rgba(232,192,104,0.22);
    }
    .kw-ps-teaser .kw-ps-svg { filter: brightness(0.28) contrast(1.15) drop-shadow(0 0 8px rgba(251,191,36,0.3)); }
    .kw-ps-teaser b { display: block; font-size: 0.72rem; color: #fef3c7; margin-top: 4px; }
    .kw-ps-teaser small { font-size: 0.64rem; color: #bfa97b; }
    /* Floating live companion inside Kitsune World */
    .kw-ps-companion {
      position: absolute; right: 14px; bottom: 58px; z-index: 28;
      display: flex; align-items: center; gap: 8px; padding: 6px 11px 6px 6px;
      border-radius: 999px; cursor: pointer; user-select: none;
      background: linear-gradient(135deg, rgba(20,16,24,0.88), rgba(36,24,14,0.86));
      border: 1px solid rgba(232,192,104,0.58);
      box-shadow: 0 10px 28px rgba(0,0,0,0.45), 0 0 18px rgba(251,191,36,0.18);
      backdrop-filter: blur(8px);
      animation: kwPsBob 3.2s ease-in-out infinite;
    }
    .kw-ps-companion.chase {
      border-color: rgba(253,224,71,0.9);
      box-shadow: 0 10px 30px rgba(0,0,0,0.5), 0 0 24px rgba(244,114,182,0.32), 0 0 12px rgba(253,224,71,0.45);
    }
    .kw-ps-companion b { display: block; font-size: 11px; color: #fef3c7; line-height: 1.15; }
    .kw-ps-companion small { display: block; font-size: 9.5px; color: #d9c598; line-height: 1.15; }
    @keyframes kwPsBob {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-4px); }
    }
    .kw-ps-hatch-pop {
      margin-bottom: 16px; padding: 16px; border-radius: 16px; text-align: center;
      background: linear-gradient(135deg, rgba(251,191,36,0.22), rgba(217,70,239,0.18));
      border: 1px solid rgba(253,224,71,0.65);
    }
  `;
  document.head.appendChild(s);
}

export function mountPremiumSanctuary(rootEl) {
  injectStyles();
  const state = defaultState();
  let dirty = false;
  const normalizeState = () => {
    if (!state.owned || typeof state.owned !== "object") state.owned = defaultState().owned;
    if (!state.owned.sovereign_fox) state.owned.sovereign_fox = { bondXp: 10, level: 1, pets: 1, fed: 0 };
    if (!state.lastVisit || typeof state.lastVisit !== "object") state.lastVisit = {};
  };
  normalizeState();
  const persist = () => { dirty = true; kvSet(KV_KEY, state); };
  kvGet(KV_KEY, null).then((saved) => {
    if (dirty || !saved || typeof saved !== "object") return;
    Object.assign(state, saved);
    normalizeState();
    if (backdrop) renderBody();
  }).catch(() => {});

  let backdrop = null;
  let tickTimer = null;
  let companionEl = null;

  const dockBtn = document.createElement("button");
  dockBtn.type = "button";
  dockBtn.className = "kw-psanc-dock";
  dockBtn.setAttribute("aria-label", "Open Gilded Kitsune Sanctuary");
  dockBtn.addEventListener("click", () => openModal());
  (rootEl || document.body).appendChild(dockBtn);

  function addBondXp(petId, amount) {
    const rec = state.owned[petId];
    if (!rec) return false;
    rec.bondXp += amount;
    let leveled = false;
    while (rec.bondXp >= xpForLevel(rec.level)) {
      rec.bondXp -= xpForLevel(rec.level);
      rec.level += 1;
      leveled = true;
    }
    return leveled;
  }

  function updateCompanion() {
    const worldHost = document.getElementById("wd") || rootEl || document.body;
    if (!hasTier("premium") || !state.activePetId || !state.owned[state.activePetId]) {
      if (companionEl) { companionEl.remove(); companionEl = null; }
      return;
    }
    const pet = SANCTUARY_PETS.find((p) => p.id === state.activePetId);
    if (!pet) return;
    const rec = state.owned[pet.id];
    if (!companionEl) {
      companionEl = document.createElement("div");
      companionEl.className = "kw-ps-companion";
      companionEl.setAttribute("role", "button");
      companionEl.setAttribute("tabindex", "0");
      companionEl.setAttribute("title", "Click to open Gilded Sanctuary or pet your companion");
      companionEl.addEventListener("click", () => openModal());
      companionEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal(); }
      });
      worldHost.appendChild(companionEl);
    }
    companionEl.classList.toggle("chase", pet.rarity === "chase");
    companionEl.innerHTML = `
      ${petSvg(pet, 34)}
      <div>
        <b>👑 ${esc(pet.name.split(",")[0])}</b>
        <small>Lv.${rec.level} · ${esc(RARITY_META[pet.rarity].label)}</small>
      </div>
    `;
  }

  function petBonusMultiplier() {
    if (state.activePetId === "celestial_ninetail") return 1.35;
    if (state.activePetId === "sovereign_fox") return 1.15;
    return 1.0;
  }

  function renderLockedGate(body) {
    const teasers = SANCTUARY_PETS.slice(0, 5);
    body.innerHTML = `
      <div class="kw-ps-gate">
        <div style="font-size:2.4rem">👑</div>
        <span class="kw-ps-crown-tag">Premium Exclusive Zone</span>
        <h3>Gilded Kitsune Sanctuary</h3>
        <p>Step beyond the obsidian-and-gold Torii gate into Kitsune World's private celestial realm — home to <strong>10 exclusive Sanctuary pets</strong>, a <strong>3-tier Gilded Hatchery</strong>, daily Crown Shrine blessings, and a live floating companion badge.</p>
        <div class="kw-ps-teaser-grid">
          ${teasers.map((p) => `
            <div class="kw-ps-teaser">
              ${petSvg(p, 54)}
              <b>${esc(p.name.split(",")[0])}</b>
              <small>${esc(RARITY_META[p.rarity].label)}</small>
            </div>
          `).join("")}
        </div>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button type="button" class="kw-ps-btn gold" style="flex:0 0 auto;padding:11px 22px;font-size:0.86rem" data-ps-upgrade>
            ✨ Upgrade to Premium to Unlock
          </button>
          <button type="button" class="kw-ps-btn" style="flex:0 0 auto;padding:11px 18px;font-size:0.84rem" data-ps-close>
            Maybe Later
          </button>
        </div>
      </div>
    `;
    body.querySelector("[data-ps-upgrade]")?.addEventListener("click", () => {
      closeModal();
      location.hash = "premium";
    });
    body.querySelector("[data-ps-close]")?.addEventListener("click", closeModal);
  }

  function renderSanctuaryTab(body) {
    const activeMood = MOODS.find((m) => m.id === state.mood) || MOODS[0];
    const dailyReady = state.lastDaily !== todayStr();
    const activePet = SANCTUARY_PETS.find((p) => p.id === state.activePetId);

    body.innerHTML = `
      <div class="kw-ps-banner">
        ${activePet ? petSvg(activePet, 78) : ""}
        <div class="kw-ps-banner-text">
          <h3>Welcome to the Gilded Sanctuary</h3>
          <p>Your private Premium realm floating above Kitsune World. Visit sub-zones to gather Sanctuary Gems &amp; Royal Essence, claim your daily Crown Shrine blessing, and raise 10 exclusive companions.</p>
          <div class="kw-ps-moods">
            ${MOODS.map((m) => `<button type="button" class="kw-ps-mood ${m.id === activeMood.id ? "on" : ""}" data-mood="${m.id}">${m.icon} ${esc(m.label)}</button>`).join("")}
          </div>
        </div>
        <div style="position:relative;z-index:1;min-width:160px">
          <button type="button" class="kw-ps-btn gold" data-daily ${dailyReady ? "" : "disabled"}>
            ${dailyReady ? "👑 Claim Daily Blessing" : "✓ Blessed Today"}
          </button>
          <div style="font-size:0.68rem;color:#d6c7a8;text-align:center;margin-top:5px">
            ${dailyReady ? "+45 Gems · +25 Essence · +15 XP" : "Resets at midnight"}
          </div>
        </div>
      </div>

      <div class="kw-ps-grid">
        ${SUB_ZONES.map((z) => {
          const cdMs = z.cooldownSec * (state.activePetId === "velvet_crane" ? 800 : 1000);
          const elapsed = Date.now() - (state.lastVisit[z.id] || 0);
          const leftSec = Math.max(0, Math.ceil((cdMs - elapsed) / 1000));
          const ready = leftSec === 0;
          return `
            <div class="kw-ps-card">
              <div class="kw-ps-card-top">
                <span style="font-size:1.75rem">${z.icon}</span>
                <div>
                  <div style="font-weight:800;font-size:0.92rem;color:#fef3c7">${esc(z.name)}</div>
                  <div style="font-size:0.72rem;color:${z.accent}">${esc(z.tagline)}</div>
                </div>
              </div>
              <div style="font-size:0.76rem;color:#d7cbb4;line-height:1.4">${esc(z.lore)}</div>
              <div style="font-size:0.72rem;color:#fde68a">Rewards: 💎 ${z.gems} Gems · ✨ ${z.essence} Essence</div>
              <button type="button" class="kw-ps-btn ${ready ? "gold" : ""}" data-visit="${z.id}" ${ready ? "" : "disabled"}>
                ${ready ? "Visit Sub-Zone" : `Resting (${leftSec}s)`}
              </button>
            </div>
          `;
        }).join("")}
      </div>
    `;

    body.querySelectorAll("[data-mood]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mood = btn.dataset.mood;
        persist();
        renderModal();
      });
    });

    body.querySelector("[data-daily]")?.addEventListener("click", () => {
      if (state.lastDaily === todayStr()) return;
      state.lastDaily = todayStr();
      const mult = state.activePetId === "aurora_kirin" ? 1.25 : 1;
      const g = Math.round(45 * mult);
      const e = Math.round(25 * mult);
      state.gems += g;
      state.essence += e;
      if (state.activePetId) addBondXp(state.activePetId, 15);
      persist();
      toast(`👑 Crown Shrine Blessing: +${g} Gems, +${e} Essence!`);
      renderModal();
    });

    body.querySelectorAll("[data-visit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const z = SUB_ZONES.find((x) => x.id === btn.dataset.visit);
        if (!z) return;
        const cdMs = z.cooldownSec * (state.activePetId === "velvet_crane" ? 800 : 1000);
        if (Date.now() - (state.lastVisit[z.id] || 0) < cdMs) return;
        state.lastVisit[z.id] = Date.now();
        state.visits += 1;
        const g = Math.round(z.gems * petBonusMultiplier());
        const e = Math.round(z.essence * (z.id === "koi" && state.activePetId === "starlight_koi" ? 1.2 : 1));
        state.gems += g;
        state.essence += e;
        if (state.activePetId) addBondXp(state.activePetId, 8);
        persist();
        toast(`${z.icon} Visited ${z.name}: +${g} Gems, +${e} Essence`);
        renderModal();
      });
    });
  }

  function renderPetsTab(body) {
    body.innerHTML = `
      <div class="kw-ps-grid">
        ${SANCTUARY_PETS.map((pet) => {
          const rm = RARITY_META[pet.rarity];
          const rec = state.owned[pet.id];
          const owned = !!rec;
          const equipped = state.activePetId === pet.id;
          const need = owned ? xpForLevel(rec.level) : 0;
          const pct = owned ? Math.min(100, Math.round((rec.bondXp / need) * 100)) : 0;
          return `
            <div class="kw-ps-card ${equipped ? "equipped" : ""}">
              <div class="kw-ps-card-top">
                ${petSvg(pet, 58)}
                <div style="min-width:0;flex:1">
                  <span class="kw-ps-rarity" style="color:${rm.color};background:${rm.bg};border:1px solid ${rm.border}">${esc(rm.label)}</span>
                  <div style="font-weight:800;font-size:0.9rem;color:#fef3c7;margin-top:3px">${esc(pet.name)}</div>
                  <div style="font-size:0.71rem;color:#cbbba0">${esc(pet.species)} · ${esc(pet.element)}</div>
                </div>
              </div>
              <div style="font-size:0.73rem;color:#dfd4be;line-height:1.35">${esc(pet.perk)}</div>
              ${owned ? `
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:0.68rem;color:#fde68a;margin-bottom:3px">
                    <span>Bond Lv.${rec.level}</span><span>${rec.bondXp}/${need} XP</span>
                  </div>
                  <div class="kw-ps-bar"><i style="width:${pct}%"></i></div>
                </div>
                <div class="kw-ps-row">
                  <button type="button" class="kw-ps-btn ${equipped ? "" : "gold"}" data-equip="${pet.id}" ${equipped ? "disabled" : ""}>
                    ${equipped ? "✓ Active" : "Equip"}
                  </button>
                  <button type="button" class="kw-ps-btn" data-pet="${pet.id}">💖 Pet</button>
                  <button type="button" class="kw-ps-btn" data-feed="${pet.id}" title="Feed ${esc(pet.treat)} (15 Essence)">🍡 Feed</button>
                </div>
              ` : `
                <div style="font-size:0.7rem;color:#bfa97b;font-style:italic">“${esc(pet.quote)}”</div>
                <div class="kw-ps-row">
                  <button type="button" class="kw-ps-btn gold" data-adopt="${pet.id}" ${state.gems >= pet.cost ? "" : "disabled"}>
                    Adopt · 💎 ${pet.cost}
                  </button>
                </div>
              `}
            </div>
          `;
        }).join("")}
      </div>
    `;

    body.querySelectorAll("[data-adopt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pet = SANCTUARY_PETS.find((p) => p.id === btn.dataset.adopt);
        if (!pet || state.owned[pet.id] || state.gems < pet.cost) return;
        state.gems -= pet.cost;
        state.owned[pet.id] = { bondXp: 0, level: 1, pets: 0, fed: 0 };
        state.activePetId = pet.id;
        persist();
        toast(`🎉 Adopted ${pet.name}!`);
        updateCompanion();
        renderModal();
      });
    });

    body.querySelectorAll("[data-equip]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!state.owned[btn.dataset.equip]) return;
        state.activePetId = btn.dataset.equip;
        const pet = SANCTUARY_PETS.find((p) => p.id === state.activePetId);
        persist();
        toast(`👑 ${pet?.name || "Pet"} is now walking with you!`);
        updateCompanion();
        renderModal();
      });
    });

    body.querySelectorAll("[data-pet]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.pet;
        const rec = state.owned[id];
        if (!rec) return;
        rec.pets += 1;
        const gain = state.activePetId === "kintsugi_cat" ? 11 : 10;
        const leveled = addBondXp(id, gain);
        const pet = SANCTUARY_PETS.find((p) => p.id === id);
        persist();
        toast(leveled ? `✨ ${pet?.name} reached Bond Lv.${rec.level}!` : `💖 ${pet?.name} loved that! (+${gain} XP)`);
        updateCompanion();
        renderModal();
      });
    });

    body.querySelectorAll("[data-feed]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.feed;
        const rec = state.owned[id];
        if (!rec) return;
        if (state.essence < 15) {
          toast("Need 15 Royal Essence to feed a treat!");
          return;
        }
        state.essence -= 15;
        rec.fed += 1;
        const gain = state.activePetId === "eclipse_owl" ? 26 : 22;
        const leveled = addBondXp(id, gain);
        const pet = SANCTUARY_PETS.find((p) => p.id === id);
        persist();
        toast(leveled ? `🌟 ${pet?.name} adored the ${pet?.treat} → Lv.${rec.level}!` : `🍡 Fed ${pet?.treat} to ${pet?.name} (+${gain} XP)`);
        updateCompanion();
        renderModal();
      });
    });
  }

  function rollEgg(egg) {
    const total = egg.odds.reduce((s, o) => s + o.w, 0);
    let r = Math.random() * total;
    let rarity = egg.odds[0].rarity;
    for (const o of egg.odds) {
      r -= o.w;
      if (r <= 0) { rarity = o.rarity; break; }
    }
    const pool = SANCTUARY_PETS.filter((p) => p.rarity === rarity);
    const chosen = pool[Math.floor(Math.random() * pool.length)] || SANCTUARY_PETS[0];
    return chosen;
  }

  function renderHatcheryTab(body) {
    const last = state.lastHatchResult;
    const lastPet = last ? SANCTUARY_PETS.find((p) => p.id === last.petId) : null;
    body.innerHTML = `
      ${lastPet ? `
        <div class="kw-ps-hatch-pop">
          <div style="display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap">
            ${petSvg(lastPet, 68)}
            <div style="text-align:left">
              <span class="kw-ps-rarity" style="color:${RARITY_META[lastPet.rarity].color};background:${RARITY_META[lastPet.rarity].bg};border:1px solid ${RARITY_META[lastPet.rarity].border}">
                ${last.duplicate ? "Duplicate → Essence" : "NEW Sanctuary Pet!"}
              </span>
              <div style="font-size:1.05rem;font-weight:800;color:#fef3c7;margin-top:4px">${esc(lastPet.name)}</div>
              <div style="font-size:0.76rem;color:#dfd4be">
                ${last.duplicate ? `Converted into +${last.essenceGain} Royal Essence ✨` : `Added to your Sanctuary & Codex!`}
              </div>
            </div>
          </div>
        </div>
      ` : ""}
      <div class="kw-ps-grid">
        ${EGGS.map((egg) => `
          <div class="kw-ps-card" style="text-align:center;align-items:center">
            <div style="font-size:2.6rem;filter:drop-shadow(0 0 14px ${egg.accent}66)">${egg.icon}</div>
            <div style="font-weight:800;font-size:1rem;color:#fef3c7">${esc(egg.name)}</div>
            <div style="font-size:0.72rem;color:#d6c7a8;line-height:1.4">${esc(egg.desc)}</div>
            <button type="button" class="kw-ps-btn gold" data-hatch="${egg.id}" ${state.gems >= egg.cost ? "" : "disabled"}>
              Hatch · 💎 ${egg.cost}
            </button>
          </div>
        `).join("")}
      </div>
      <div style="margin-top:14px;font-size:0.74rem;color:#bfa97b;text-align:center">
        Duplicate hatches automatically convert into Royal Essence for feeding &amp; bonding your companions.
      </div>
    `;

    body.querySelectorAll("[data-hatch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const egg = EGGS.find((e) => e.id === btn.dataset.hatch);
        if (!egg || state.gems < egg.cost) return;
        state.gems -= egg.cost;
        state.hatches += 1;
        const pet = rollEgg(egg);
        const dup = !!state.owned[pet.id];
        let essenceGain = 0;
        if (dup) {
          essenceGain = RARITY_META[pet.rarity].dupEssence;
          state.essence += essenceGain;
          addBondXp(pet.id, 12);
        } else {
          state.owned[pet.id] = { bondXp: 0, level: 1, pets: 0, fed: 0 };
          state.activePetId = pet.id;
        }
        state.lastHatchResult = { petId: pet.id, duplicate: dup, essenceGain };
        persist();
        toast(dup ? `🥚 Hatched ${pet.name} (duplicate) → +${essenceGain} Essence` : `🌟 Hatched NEW ${pet.name}!`);
        updateCompanion();
        renderModal();
      });
    });
  }

  function renderCodexTab(body) {
    const ownedIds = Object.keys(state.owned);
    const totalBond = ownedIds.reduce((s, id) => s + (state.owned[id]?.level || 1), 0);
    const pct = Math.round((ownedIds.length / SANCTUARY_PETS.length) * 100);
    body.innerHTML = `
      <div class="kw-ps-banner" style="padding:16px">
        <div class="kw-ps-banner-text">
          <h3>Sanctuary Codex · ${ownedIds.length}/${SANCTUARY_PETS.length} Collected (${pct}%)</h3>
          <p>Total Bond Level: <strong>${totalBond}</strong> · Shrine Visits: <strong>${state.visits}</strong> · Eggs Hatched: <strong>${state.hatches}</strong></p>
          <div class="kw-ps-bar" style="margin-top:10px;height:8px"><i style="width:${pct}%"></i></div>
        </div>
      </div>
      <div class="kw-ps-grid">
        ${SANCTUARY_PETS.map((pet) => {
          const rm = RARITY_META[pet.rarity];
          const rec = state.owned[pet.id];
          return `
            <div class="kw-ps-card" style="opacity:${rec ? 1 : 0.62}">
              <div class="kw-ps-card-top">
                <div style="${rec ? "" : "filter:grayscale(1) brightness(0.45)"}">${petSvg(pet, 48)}</div>
                <div>
                  <span class="kw-ps-rarity" style="color:${rm.color};background:${rm.bg};border:1px solid ${rm.border}">${esc(rm.label)}</span>
                  <div style="font-weight:800;font-size:0.86rem;color:#fef3c7;margin-top:2px">${rec ? esc(pet.name) : "???"}</div>
                  <div style="font-size:0.7rem;color:#cbbba0">${esc(pet.species)}</div>
                </div>
              </div>
              <div style="font-size:0.72rem;color:#dfd4be;font-style:italic">
                ${rec ? `“${esc(pet.quote)}”` : "Adopt directly or hatch from the Gilded Hatchery."}
              </div>
              <div style="font-size:0.69rem;color:#bfa97b">
                ${rec ? `Bond Lv.${rec.level} · Favorite: ${esc(pet.treat)}` : `Passive: ${esc(pet.perk)}`}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderModal() {
    if (!backdrop) return;
    const modal = backdrop.querySelector(".kw-ps-modal");
    const mood = MOODS.find((m) => m.id === state.mood) || MOODS[0];
    if (modal) modal.style.background = mood.bg;

    const premium = hasTier("premium");
    const pills = backdrop.querySelector(".kw-ps-pills");
    if (pills) {
      const ownedCount = Object.keys(state.owned).length;
      pills.innerHTML = premium ? `
        <span class="kw-ps-pill">💎 ${state.gems}</span>
        <span class="kw-ps-pill">✨ ${state.essence}</span>
        <span class="kw-ps-pill">🦊 ${ownedCount}/${SANCTUARY_PETS.length}</span>
      ` : `<span class="kw-ps-pill">🔒 Premium Required</span>`;
    }

    const tabsEl = backdrop.querySelector(".kw-ps-tabs");
    if (tabsEl) {
      tabsEl.style.display = premium ? "flex" : "none";
      tabsEl.querySelectorAll(".kw-ps-tab").forEach((el) => {
        el.classList.toggle("active", el.dataset.tab === state.activeTab);
      });
    }

    const body = backdrop.querySelector(".kw-ps-body");
    if (!body) return;
    if (!premium) {
      renderLockedGate(body);
      return;
    }
    if (state.activeTab === "pets") renderPetsTab(body);
    else if (state.activeTab === "hatchery") renderHatcheryTab(body);
    else if (state.activeTab === "codex") renderCodexTab(body);
    else renderSanctuaryTab(body);
  }

  function openModal() {
    if (backdrop) return;
    backdrop = document.createElement("div");
    backdrop.className = "kw-ps-backdrop";
    backdrop.innerHTML = `
      <div class="kw-ps-modal" role="dialog" aria-modal="true" aria-label="Gilded Kitsune Sanctuary">
        <div class="kw-ps-head">
          <div>
            <h2>👑 Gilded Kitsune Sanctuary <span class="kw-ps-crown-tag">Premium</span></h2>
            <p>Exclusive Celestial Realm · 10 Sanctuary Pets · Gilded Hatchery</p>
          </div>
          <div class="kw-ps-pills"></div>
          <button type="button" class="kw-ps-close" aria-label="Close Gilded Sanctuary">✕</button>
        </div>
        <div class="kw-ps-tabs">
          <button type="button" class="kw-ps-tab" data-tab="sanctuary">⛩️ Sanctuary</button>
          <button type="button" class="kw-ps-tab" data-tab="pets">🦊 Exclusive Pets</button>
          <button type="button" class="kw-ps-tab" data-tab="hatchery">🥚 Hatchery</button>
          <button type="button" class="kw-ps-tab" data-tab="codex">📖 Pet Codex</button>
        </div>
        <div class="kw-ps-body"></div>
      </div>
    `;
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeModal(); });
    backdrop.querySelector(".kw-ps-close")?.addEventListener("click", closeModal);
    backdrop.querySelectorAll(".kw-ps-tab").forEach((el) => {
      el.addEventListener("click", () => {
        state.activeTab = el.dataset.tab;
        persist();
        renderModal();
      });
    });
    document.body.appendChild(backdrop);
    renderModal();
    tickTimer = setInterval(() => {
      if (backdrop && hasTier("premium") && state.activeTab === "sanctuary") renderModal();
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
  const offMembership = onMembershipChange(() => {
    updateCompanion();
    if (backdrop) renderModal();
  });

  updateCompanion();

  return () => {
    window.removeEventListener("keydown", onKey);
    offMembership?.();
    closeModal();
    if (companionEl) { companionEl.remove(); companionEl = null; }
    dockBtn.remove();
  };
}
