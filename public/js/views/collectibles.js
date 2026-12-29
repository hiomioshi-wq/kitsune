// Kitsune Collectibles Vault: 30 illustrated SVG curios across 5 themed sets,
// daily free capsules, Koban blind packs, duplicate stardust crafting, set bonuses,
// reading milestones, and a 5-slot pinned showcase.
import { $, $$, esc, icon, modal, toast, today } from "../util.js";
import { kvGet, kvSet, lib, settings, streak } from "../store.js";
import { loadCurrency, spendCurrency, earnCurrency } from "../currency.js";
import { setCrumbs } from "../main.js";

const KV_KEY = "collectibles";
const MAX_SHOWCASE = 5;
const SINGLE_COST = 40;
const PACK5_COST = 180;

const RARITY = {
  common: { label: "Common", weight: 56, dust: 10, craft: 35, color: "#8fa1c2" },
  rare:   { label: "Rare",   weight: 28, dust: 25, craft: 85, color: "#4aa8ff" },
  epic:   { label: "Epic",   weight: 12, dust: 60, craft: 190, color: "#b47aff" },
  mythic: { label: "Mythic", weight: 4,  dust: 140, craft: 420, color: "#ffb84d" },
};

const SETS = [
  { id: "shrine",    name: "Shrine Relics",        bonus: 120, desc: "Sacred keepsakes from the hillside fox shrine." },
  { id: "library",   name: "Library Curios",       bonus: 120, desc: "Pocket treasures found between well-loved pages." },
  { id: "botanical", name: "Botanical Pressings",  bonus: 110, desc: "Seasonal blooms preserved in cedar-scented albums." },
  { id: "celestial", name: "Celestial Charms",     bonus: 140, desc: "Night-sky instruments carried by lantern astronomers." },
  { id: "folklore",  name: "Folklore Artifacts",   bonus: 150, desc: "Handcrafted emblems spun from classic tales." },
];

// Compact geometric SVG artwork for each collectible (64×64 viewBox).
function artSvg(id) {
  const wrap = (inner) => `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  const map = {
    // Shrine Relics
    "sh-fox-mask": wrap(`<path d="M14 28 L18 10 L28 22 H36 L46 10 L50 28 C50 42 40 52 32 56 C24 52 14 42 14 28 Z" fill="#fff5ec" stroke="#e05a47" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 14 L25 22 L18 24 Z M44 14 L39 22 L46 24 Z" fill="#e05a47"/><path d="M22 33 q4 -4 8 0 M34 33 q4 -4 8 0" stroke="#2c1d21" stroke-width="2.5" stroke-linecap="round"/><circle cx="32" cy="43" r="3" fill="#2c1d21"/><path d="M21 40 q3 3 6 0 M37 40 q3 3 6 0" stroke="#e05a47" stroke-width="2" stroke-linecap="round"/>`),
    "sh-torii-charm": wrap(`<rect x="12" y="14" width="40" height="6" rx="3" fill="#e04f3e"/><rect x="16" y="25" width="32" height="5" rx="2" fill="#c93a2b"/><rect x="20" y="20" width="6" height="32" rx="1.5" fill="#d84535"/><rect x="38" y="20" width="6" height="32" rx="1.5" fill="#d84535"/><rect x="29" y="18" width="6" height="10" rx="1" fill="#2c1d21" stroke="#f7c85c" stroke-width="1.5"/><path d="M10 14 q22 -6 44 0" stroke="#2c1d21" stroke-width="2.5" stroke-linecap="round"/>`),
    "sh-suzu-bell": wrap(`<circle cx="32" cy="34" r="18" fill="#f7c85c" stroke="#9e6d1c" stroke-width="2.5"/><path d="M14 34 h36" stroke="#9e6d1c" stroke-width="2.5"/><path d="M22 34 c0 6 4 10 10 10 s10 -4 10 -10" stroke="#fff3c4" stroke-width="2.5" stroke-linecap="round"/><circle cx="32" cy="42" r="3.5" fill="#5e3a0a"/><path d="M27 16 a5 5 0 0 1 10 0" stroke="#d84535" stroke-width="3" stroke-linecap="round"/><rect x="24" y="11" width="16" height="5" rx="2.5" fill="#d84535"/>`),
    "sh-ema-plaque": wrap(`<path d="M12 22 L32 10 L52 22 V48 H12 Z" fill="#e7bf86" stroke="#8a5a2b" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="17" r="2.2" fill="#8a5a2b"/><path d="M32 17 c-8 -8 8 -14 0 -10" stroke="#d84535" stroke-width="2" stroke-linecap="round"/><path d="M22 31 h20 M22 37 h14 M22 43 h18" stroke="#6b4220" stroke-width="2.2" stroke-linecap="round"/>`),
    "sh-talisman": wrap(`<rect x="20" y="9" width="24" height="46" rx="3" fill="#fdf6e3" stroke="#d84535" stroke-width="2.5"/><rect x="23" y="12" width="18" height="40" rx="1.5" stroke="#e5897d" stroke-width="1"/><path d="M32 18 v26 M26 24 h12 M27 32 h10 M28 40 h8" stroke="#c93a2b" stroke-width="2.4" stroke-linecap="round"/><circle cx="32" cy="18" r="2" fill="#c93a2b"/>`),
    "sh-kitsune-statue": wrap(`<path d="M18 50 h28 v6 H18 Z" fill="#8c96a8" stroke="#475061" stroke-width="2"/><path d="M22 50 c0 -12 4 -18 10 -22 c-5 -6 -4 -14 0 -18 c4 4 5 12 0 18 c6 4 10 10 10 22 Z" fill="#e6eaf2" stroke="#5b6578" stroke-width="2" stroke-linejoin="round"/><path d="M25 22 l-4 -9 l8 5 M39 22 l4 -9 l-8 5" fill="#e6eaf2" stroke="#5b6578" stroke-width="2" stroke-linejoin="round"/><path d="M23 36 h18 l-2 5 h-14 Z" fill="#e04f3e"/><circle cx="32" cy="40" r="2.2" fill="#f7c85c"/>`),

    // Library Curios
    "lb-bookmark": wrap(`<path d="M21 8 H43 V54 L32 44 L21 54 Z" fill="#d94f63" stroke="#6e1d2b" stroke-width="2.5" stroke-linejoin="round"/><path d="M26 14 H38 V40 L32 35 L26 40 Z" stroke="#ffd89b" stroke-width="1.5"/><circle cx="32" cy="22" r="4" fill="#ffd89b"/>`),
    "lb-wax-seal": wrap(`<circle cx="32" cy="34" r="19" fill="#c43b4b" stroke="#6b1a26" stroke-width="2.5"/><circle cx="32" cy="34" r="13" fill="#de5262" stroke="#85202e" stroke-width="1.5"/><path d="M32 25 l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8Z" fill="#ffd2c9"/><path d="M29 10 h6 l-1 6 h-4 Z" fill="#f0c27d"/>`),
    "lb-ex-libris": wrap(`<rect x="13" y="10" width="38" height="44" rx="4" fill="#f5eedb" stroke="#7d5c38" stroke-width="2.5"/><rect x="17" y="14" width="30" height="36" rx="2" stroke="#b38d5e" stroke-width="1.5"/><path d="M22 36 v-12 c4 -2 7 -2 10 0 v12 c-3 -2 -6 -2 -10 0 Z M32 24 c3 -2 6 -2 10 0 v12 c-4 -2 -7 -2 -10 0" fill="#7d5c38" opacity=".8"/><path d="M22 43 h20" stroke="#7d5c38" stroke-width="2" stroke-linecap="round"/>`),
    "lb-lens": wrap(`<circle cx="28" cy="27" r="15" fill="#c7e8ff" fill-opacity=".45" stroke="#d4a759" stroke-width="4"/><circle cx="28" cy="27" r="11" stroke="#fff" stroke-opacity=".7" stroke-width="1.5"/><path d="M22 22 a8 8 0 0 1 8 -5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M39 38 L52 51" stroke="#7c4f28" stroke-width="6" stroke-linecap="round"/><path d="M39 38 L43 42" stroke="#d4a759" stroke-width="6" stroke-linecap="round"/>`),
    "lb-bookend": wrap(`<path d="M12 50 H52 V54 H12 Z" fill="#6b5239"/><path d="M18 16 H29 V50 H18 Z" fill="#4f6d9e" stroke="#223452" stroke-width="2"/><path d="M30 22 H41 V50 H30 Z" fill="#c96b59" stroke="#5e2a20" stroke-width="2"/><path d="M41 18 L50 18 L52 50 H41 Z" fill="#f0c262" stroke="#7a5614" stroke-width="2"/><path d="M21 24 h5 M33 29 h5" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>`),
    "lb-lantern": wrap(`<path d="M26 11 h12 M32 7 v4" stroke="#805e36" stroke-width="2.5" stroke-linecap="round"/><path d="M20 18 h24 l3 30 H17 Z" fill="#ffe194" stroke="#6e4f28" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 18 l12 -7 l12 7" fill="#6e4f28"/><rect x="15" y="48" width="34" height="6" rx="2" fill="#6e4f28"/><circle cx="32" cy="34" r="6" fill="#fff9d6"/>`),

    // Botanical Pressings
    "bt-sakura": wrap(`<g transform="translate(32 32)"><path d="M0 -4 C-8 -10 -10 -22 0 -24 C10 -22 8 -10 0 -4 Z" fill="#ffb7d5" stroke="#b85b86" stroke-width="1.5" transform="rotate(0)"/><path d="M0 -4 C-8 -10 -10 -22 0 -24 C10 -22 8 -10 0 -4 Z" fill="#ffb7d5" stroke="#b85b86" stroke-width="1.5" transform="rotate(72)"/><path d="M0 -4 C-8 -10 -10 -22 0 -24 C10 -22 8 -10 0 -4 Z" fill="#ffb7d5" stroke="#b85b86" stroke-width="1.5" transform="rotate(144)"/><path d="M0 -4 C-8 -10 -10 -22 0 -24 C10 -22 8 -10 0 -4 Z" fill="#ffb7d5" stroke="#b85b86" stroke-width="1.5" transform="rotate(216)"/><path d="M0 -4 C-8 -10 -10 -22 0 -24 C10 -22 8 -10 0 -4 Z" fill="#ffb7d5" stroke="#b85b86" stroke-width="1.5" transform="rotate(288)"/><circle r="5" fill="#ffd970"/></g>`),
    "bt-maple": wrap(`<path d="M32 8 L37 22 L49 18 L43 30 L54 36 L40 40 L42 49 L32 43 L22 49 L24 40 L10 36 L21 30 L15 18 L27 22 Z" fill="#e86843" stroke="#7d2514" stroke-width="2" stroke-linejoin="round"/><path d="M32 22 v34 M32 34 l-9 -5 M32 34 l9 -5" stroke="#7d2514" stroke-width="2" stroke-linecap="round"/>`),
    "bt-ginkgo": wrap(`<path d="M32 44 C14 40 8 24 14 14 C22 18 28 16 32 10 C36 16 42 18 50 14 C56 24 50 40 32 44 Z" fill="#f5c94c" stroke="#9e7216" stroke-width="2.2" stroke-linejoin="round"/><path d="M32 44 v12 M32 40 v-22 M32 40 l-10 -16 M32 40 l10 -16" stroke="#9e7216" stroke-width="1.8" stroke-linecap="round"/>`),
    "bt-wisteria": wrap(`<path d="M32 10 v44" stroke="#6c8f56" stroke-width="2.5" stroke-linecap="round"/><path d="M18 14 q14 6 28 0" stroke="#6c8f56" stroke-width="2.5" stroke-linecap="round"/><circle cx="24" cy="20" r="6" fill="#b993ff"/><circle cx="38" cy="22" r="6" fill="#a278f5"/><circle cx="28" cy="29" r="5.5" fill="#c9abff"/><circle cx="36" cy="32" r="5.5" fill="#9a6ded"/><circle cx="31" cy="39" r="4.5" fill="#cbb2ff"/><circle cx="32" cy="46" r="3.5" fill="#b28eff"/>`),
    "bt-camellia": wrap(`<circle cx="32" cy="32" r="18" fill="#d9465a" stroke="#6e1623" stroke-width="2"/><circle cx="32" cy="32" r="12" fill="#ed6477"/><circle cx="32" cy="32" r="7" fill="#ff99a7"/><circle cx="32" cy="32" r="3.5" fill="#ffd966"/><path d="M14 48 q4 -10 12 -6 M50 48 q-4 -10 -12 -6" fill="#4f8c5e" stroke="#284f32" stroke-width="1.8"/>`),
    "bt-moonflower": wrap(`<path d="M32 10 C42 18 52 24 52 34 C52 44 42 50 32 50 C22 50 12 44 12 34 C12 24 22 18 32 10 Z" fill="#e6f0ff" stroke="#7697cc" stroke-width="2"/><path d="M32 10 v40 M15 34 h34 M20 22 l24 24 M44 22 l-24 24" stroke="#a6c2f0" stroke-width="1.4"/><circle cx="32" cy="33" r="6" fill="#fff7b8" stroke="#c9b44a" stroke-width="1.5"/>`),

    // Celestial Charms
    "ce-crescent": wrap(`<path d="M39 12 A20 20 0 1 0 51 44 A15 15 0 1 1 39 12 Z" fill="#ffd970" stroke="#9e6d1c" stroke-width="2.2" stroke-linejoin="round"/><circle cx="44" cy="20" r="2.2" fill="#fff6cc"/><path d="M46 29 v4 M44 31 h4" stroke="#fff6cc" stroke-width="1.8" stroke-linecap="round"/>`),
    "ce-comet-vial": wrap(`<rect x="27" y="10" width="10" height="6" rx="2" fill="#b8844c"/><path d="M27 16 h10 l8 24 c2 8 -3 14 -13 14 s-15 -6 -13 -14 Z" fill="#2c3e80" stroke="#85a8ff" stroke-width="2.2"/><circle cx="34" cy="38" r="5" fill="#7cf0ff"/><path d="M24 29 l8 7 M26 35 l6 4" stroke="#d9fbff" stroke-width="2" stroke-linecap="round"/>`),
    "ce-astrolabe": wrap(`<circle cx="32" cy="32" r="21" stroke="#e8be5a" stroke-width="3"/><circle cx="32" cy="32" r="14" stroke="#e8be5a" stroke-width="1.8" stroke-dasharray="4 3"/><ellipse cx="32" cy="32" rx="20" ry="8" transform="rotate(-30 32 32)" stroke="#88b8ff" stroke-width="1.8"/><circle cx="32" cy="32" r="4" fill="#ffd970"/><path d="M32 6 v6 M32 52 v6" stroke="#e8be5a" stroke-width="2.5" stroke-linecap="round"/>`),
    "ce-compass": wrap(`<circle cx="32" cy="34" r="19" fill="#1f2c4a" stroke="#e0b453" stroke-width="3"/><path d="M27 10 h10 v6 h-10 Z" fill="#e0b453"/><path d="M32 18 L37 34 L32 38 L27 34 Z" fill="#ff6b6b"/><path d="M32 50 L27 34 L32 30 L37 34 Z" fill="#dbe6ff"/><circle cx="32" cy="34" r="2.8" fill="#ffd970"/>`),
    "ce-aurora-prism": wrap(`<polygon points="32,10 54,48 10,48" fill="#b89cff" fill-opacity=".28" stroke="#c8f7ff" stroke-width="2.5" stroke-linejoin="round"/><path d="M10 30 L30 30" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M36 30 L56 24 M36 33 L56 34 M36 36 L56 44" stroke="#76f5d5" stroke-width="2.4" stroke-linecap="round"/>`),
    "ce-eclipse-coin": wrap(`<circle cx="32" cy="32" r="20" fill="#ffb84d" stroke="#7a4c09" stroke-width="2.5"/><circle cx="36" cy="30" r="14" fill="#17142b"/><circle cx="32" cy="32" r="20" stroke="#fff0b8" stroke-width="1.2" stroke-dasharray="3 4"/>`),

    // Folklore Artifacts
    "fk-crane": wrap(`<path d="M10 30 L28 34 L38 14 L48 22 L38 30 L56 32 L36 42 L20 48 L24 36 Z" fill="#fff7f0" stroke="#c96547" stroke-width="2" stroke-linejoin="round"/><path d="M28 34 L38 30 L36 42 Z" fill="#f7c8b8" stroke="#c96547" stroke-width="1.5"/>`),
    "fk-daruma": wrap(`<circle cx="32" cy="34" r="20" fill="#d9382e" stroke="#661410" stroke-width="2.5"/><ellipse cx="32" cy="27" rx="12" ry="8" fill="#fff2db"/><circle cx="26" cy="27" r="3" fill="#2c1d21"/><circle cx="38" cy="27" r="3" fill="#fff2db" stroke="#2c1d21" stroke-width="1.8"/><path d="M26 33 q6 3 12 0" stroke="#2c1d21" stroke-width="2" stroke-linecap="round"/><path d="M20 44 q12 6 24 0" stroke="#f7c85c" stroke-width="2.5" stroke-linecap="round"/>`),
    "fk-tengu-fan": wrap(`<path d="M32 48 C14 48 10 24 32 10 C54 24 50 48 32 48 Z" fill="#fff2e6" stroke="#c93a2b" stroke-width="2.5"/><path d="M32 14 v42 M32 46 L18 28 M32 46 L46 28" stroke="#c93a2b" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="29" r="5" fill="#d9382e"/>`),
    "fk-kintsugi": wrap(`<path d="M12 24 h40 c0 16 -8 24 -20 26 c-12 -2 -20 -10 -20 -26 Z" fill="#2b374f" stroke="#131926" stroke-width="2.5"/><path d="M12 24 h40" stroke="#f7c85c" stroke-width="3"/><path d="M28 24 l-3 10 l6 6 l-2 10 M38 24 l-4 8" stroke="#ffd25a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><rect x="24" y="49" width="16" height="5" rx="2" fill="#1d2638"/>`),
    "fk-tea-whisk": wrap(`<rect x="26" y="38" width="12" height="16" rx="2" fill="#d9b475" stroke="#755524" stroke-width="2"/><path d="M26 38 C16 32 16 14 24 12 M38 38 C48 32 48 14 40 12 M29 38 C24 28 25 14 28 11 M35 38 C40 28 39 14 36 11 M32 38 V11" stroke="#c99f57" stroke-width="2.2" stroke-linecap="round"/>`),
    "fk-nine-tail": wrap(`<circle cx="32" cy="32" r="21" fill="#2b1433" stroke="#ffb84d" stroke-width="2.5"/><path d="M32 13 C38 20 42 26 38 34 C44 26 50 28 48 36 C44 46 36 50 32 50 C28 50 20 46 16 36 C14 28 20 26 26 34 C22 26 26 20 32 13 Z" fill="#ffb84d"/><circle cx="32" cy="36" r="5" fill="#fff4d6"/>`),
  };
  return map[id] || wrap(`<circle cx="32" cy="32" r="18" fill="var(--accent)"/>`);
}

const CATALOG = [
  // Shrine Relics
  { id: "sh-fox-mask",       set: "shrine",    rarity: "rare",   name: "Festival Fox Mask",    lore: "Hand-painted porcelain mask worn during lantern parades." },
  { id: "sh-torii-charm",    set: "shrine",    rarity: "common", name: "Vermilion Torii Charm",  lore: "A miniature gate said to guard quiet journeys." },
  { id: "sh-suzu-bell",      set: "shrine",    rarity: "common", name: "Brass Suzu Bell",        lore: "Rings with a bright chime whenever you turn a fresh chapter." },
  { id: "sh-ema-plaque",     set: "shrine",    rarity: "common", name: "Wish Ema Plaque",        lore: "Cedar board carrying a reader's hope for another sequel." },
  { id: "sh-talisman",       set: "shrine",    rarity: "epic",   name: "Quiet Margin Ofuda",     lore: "Brushed in crimson ink to banish distractions." },
  { id: "sh-kitsune-statue", set: "shrine",    rarity: "mythic", name: "Guardian Kitsune",       lore: "Weathered stone fox that watches over the archive steps." },

  // Library Curios
  { id: "lb-bookmark",       set: "library",   rarity: "common", name: "Silk Ribbon Marker",     lore: "Never bends a corner, never forgets a page." },
  { id: "lb-wax-seal",       set: "library",   rarity: "rare",   name: "Starburst Wax Seal",     lore: "Stamps crimson stars onto letters between book clubs." },
  { id: "lb-ex-libris",      set: "library",   rarity: "common", name: "Ex-Libris Plate",        lore: "Vintage bookplate proclaiming ownership of a treasured tome." },
  { id: "lb-lens",           set: "library",   rarity: "rare",   name: "Archivist's Lens",       lore: "Reveals tiny footnotes and hidden artist signatures." },
  { id: "lb-bookend",        set: "library",   rarity: "epic",   name: "Gilded Bookend",         lore: "Keeps towering manga stacks steady through late-night binges." },
  { id: "lb-lantern",        set: "library",   rarity: "epic",   name: "Midnight Study Lantern", lore: "Casts a soft amber glow that never strains the eyes." },

  // Botanical Pressings
  { id: "bt-sakura",         set: "botanical", rarity: "common", name: "Pressed Sakura",         lore: "Saved from the first spring walk under the shrine avenue." },
  { id: "bt-maple",          set: "botanical", rarity: "common", name: "Autumn Maple Leaf",      lore: "Crisp vermilion leaf tucked inside an old travelogue." },
  { id: "bt-ginkgo",         set: "botanical", rarity: "rare",   name: "Golden Ginkgo Fan",      lore: "Shimmering yellow fan representing patience and memory." },
  { id: "bt-wisteria",       set: "botanical", rarity: "rare",   name: "Wisteria Sprig",         lore: "Violet blossoms that carry a faint hint of rain." },
  { id: "bt-camellia",       set: "botanical", rarity: "epic",   name: "Winter Camellia",        lore: "Blooms brightly even when frost dusts the windowsill." },
  { id: "bt-moonflower",     set: "botanical", rarity: "mythic", name: "Luminous Moonflower",    lore: "Opens only after midnight beside an unfinished novel." },

  // Celestial Charms
  { id: "ce-crescent",       set: "celestial", rarity: "common", name: "Crescent Enamel Pin",    lore: "A tiny gilded moon clipped to every tote bag." },
  { id: "ce-comet-vial",     set: "celestial", rarity: "rare",   name: "Bottled Comet Dust",     lore: "Swirls gently when shook beneath a clear night sky." },
  { id: "ce-astrolabe",      set: "celestial", rarity: "epic",   name: "Brass Astrolabe",        lore: "Charts the seasons of classic serials and folklore." },
  { id: "ce-compass",        set: "celestial", rarity: "rare",   name: "Starlit Compass",        lore: "Points straight toward the next five-star read." },
  { id: "ce-aurora-prism",   set: "celestial", rarity: "epic",   name: "Aurora Prism",           lore: "Splits lamplight into soft ribbons of teal and violet." },
  { id: "ce-eclipse-coin",   set: "celestial", rarity: "mythic", name: "Eclipse Medallion",      lore: "Forged where sunlit pages meet midnight ink." },

  // Folklore Artifacts
  { id: "fk-crane",          set: "folklore",  rarity: "common", name: "Paper Crane",            lore: "Folded with crisp creases from a spare endpaper." },
  { id: "fk-daruma",         set: "folklore",  rarity: "common", name: "Reading Daruma",         lore: "Paint the second eye when you finish your yearly goal." },
  { id: "fk-tengu-fan",      set: "folklore",  rarity: "rare",   name: "Tengu Leaf Fan",         lore: "Sweeps away dust from high top-shelf volumes." },
  { id: "fk-kintsugi",       set: "folklore",  rarity: "epic",   name: "Kintsugi Tea Bowl",      lore: "Mended with gold lacquer so every story shines brighter." },
  { id: "fk-tea-whisk",      set: "folklore",  rarity: "rare",   name: "Bamboo Chasen",          lore: "Whips up cozy matcha for long Sunday reading sessions." },
  { id: "fk-nine-tail",      set: "folklore",  rarity: "mythic", name: "Nine-Tail Sigil",        lore: "The rarest emblem in Kitsune, bestowed on master collectors." },
];

const BY_ID = new Map(CATALOG.map((c) => [c.id, c]));
const SET_BY_ID = new Map(SETS.map((s) => [s.id, s]));

const MILESTONES = [
  { id: "ms-lib-1",   title: "First Shelf",       desc: "Add 1 title to your library",       rewardDust: 35,  rewardKoban: 25, check: (ctx) => ctx.libraryCount >= 1 },
  { id: "ms-lib-5",   title: "Cozy Bookcase",     desc: "Collect 5 titles in your library",  rewardDust: 60,  rewardKoban: 45, check: (ctx) => ctx.libraryCount >= 5 },
  { id: "ms-str-3",   title: "Warm Lantern",      desc: "Reach a 3-day reading streak",      rewardDust: 50,  rewardKoban: 40, check: (ctx) => ctx.streakDays >= 3 },
  { id: "ms-col-10",  title: "Curio Hunter",      desc: "Discover 10 unique collectibles",   rewardDust: 80,  rewardKoban: 65, check: (ctx) => ctx.ownedCount >= 10 },
  { id: "ms-col-20",  title: "Vault Keeper",      desc: "Discover 20 unique collectibles",   rewardDust: 140, rewardKoban: 110, check: (ctx) => ctx.ownedCount >= 20 },
  { id: "ms-col-30",  title: "Grand Curator",     desc: "Discover all 30 collectibles",      rewardDust: 250, rewardKoban: 250, check: (ctx) => ctx.ownedCount >= 30 },
];

function emptyState() {
  return {
    owned: {},          // id -> { count, firstAt }
    dust: 0,
    showcase: [],       // up to 5 ids
    claimedSets: [],    // set ids whose completion bonus was claimed
    claimedMs: [],      // milestone ids claimed
    daily: { day: "", pulls: 0 },
    totalPulls: 0,
  };
}

function normalize(raw) {
  const base = emptyState();
  if (!raw || typeof raw !== "object") return base;
  return {
    owned: raw.owned && typeof raw.owned === "object" ? { ...raw.owned } : {},
    dust: Math.max(0, Math.floor(Number(raw.dust) || 0)),
    showcase: Array.isArray(raw.showcase) ? raw.showcase.filter((id) => BY_ID.has(id)).slice(0, MAX_SHOWCASE) : [],
    claimedSets: Array.isArray(raw.claimedSets) ? raw.claimedSets.filter((id) => SET_BY_ID.has(id)) : [],
    claimedMs: Array.isArray(raw.claimedMs) ? [...raw.claimedMs] : [],
    daily: raw.daily && typeof raw.daily === "object" ? { day: String(raw.daily.day || ""), pulls: Math.max(0, Math.floor(Number(raw.daily.pulls) || 0)) } : { day: "", pulls: 0 },
    totalPulls: Math.max(0, Math.floor(Number(raw.totalPulls) || 0)),
  };
}

function rollItem(minRarity = null) {
  const order = ["common", "rare", "epic", "mythic"];
  const minIdx = minRarity ? order.indexOf(minRarity) : 0;
  const pool = order.slice(minIdx).map((r) => [r, RARITY[r].weight]);
  const total = pool.reduce((sum, [, w]) => sum + w, 0);
  let pick = Math.random() * total;
  let chosenRarity = pool[0][0];
  for (const [r, w] of pool) {
    pick -= w;
    if (pick <= 0) { chosenRarity = r; break; }
  }
  const candidates = CATALOG.filter((c) => c.rarity === chosenRarity);
  return candidates[Math.floor(Math.random() * candidates.length)] || CATALOG[0];
}

function applyDrops(state, items) {
  const results = [];
  for (const item of items) {
    const prev = state.owned[item.id];
    if (prev && prev.count > 0) {
      prev.count += 1;
      const gain = RARITY[item.rarity].dust;
      state.dust += gain;
      results.push({ item, isNew: false, dustGain: gain });
    } else {
      state.owned[item.id] = { count: 1, firstAt: Date.now() };
      results.push({ item, isNew: true, dustGain: 0 });
    }
    state.totalPulls += 1;
  }
  return results;
}

function fmtDate(ts) {
  try {
    return new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return "—";
  }
}

export async function render(view) {
  setCrumbs([["Tools", "hub"], ["Collectibles", "collectibles"]]);

  const filter = { set: "all", rarity: "all", status: "all", q: "" };
  const [rawCol, cur0, stats, strDays] = await Promise.all([
    kvGet(KV_KEY, null),
    loadCurrency(),
    kvGet("stats", { days: {} }),
    streak().catch(() => 0),
  ]);
  const state = normalize(rawCol);
  let balance = cur0?.balance ?? 0;

  const save = () => kvSet(KV_KEY, state);
  const pagesToday = stats?.days?.[today()]?.pages || 0;
  const goal = Math.max(1, settings.goal || 20);
  const goalMet = pagesToday >= goal;

  function dailyAllowed() { return goalMet ? 2 : 1; }
  function dailyUsed() { return state.daily.day === today() ? state.daily.pulls : 0; }
  function dailyLeft() { return Math.max(0, dailyAllowed() - dailyUsed()); }

  function ownedCount() { return CATALOG.filter((c) => (state.owned[c.id]?.count || 0) > 0).length; }

  function showPullModal(title, results) {
    modal({
      title,
      body: `
        <div class="col-pull-results">
          ${results.map((r, i) => `
            <div class="col-pull-result" data-rarity="${r.item.rarity}" style="animation-delay:${i * 70}ms">
              ${artSvg(r.item.id)}
              <span class="col-pull-tag">${r.isNew ? "NEW" : `+${r.dustGain} Dust`}</span>
              <span class="col-rarity" style="color:${RARITY[r.item.rarity].color}">${RARITY[r.item.rarity].label}</span>
              <strong style="font-size:12.5px;line-height:1.25">${esc(r.item.name)}</strong>
            </div>
          `).join("")}
        </div>
      `,
      actions: `<button class="btn btn-accent" type="button" data-close>Awesome</button>`,
    });
  }

  function openInspect(item) {
    const own = state.owned[item.id];
    const isOwned = (own?.count || 0) > 0;
    const isPinned = state.showcase.includes(item.id);
    const setObj = SET_BY_ID.get(item.set);
    const r = RARITY[item.rarity];
    const m = modal({
      title: isOwned ? item.name : "Undiscovered Collectible",
      body: `
        <div class="col-inspect" data-rarity="${item.rarity}">
          <div class="col-inspect-art ${isOwned ? "" : "is-missing"}">${artSvg(item.id)}</div>
          <div style="text-align:center">
            <span class="col-rarity" style="color:${r.color};font-size:11px">${r.label} · ${esc(setObj?.name || "")}</span>
          </div>
          <p class="col-inspect-lore">${esc(item.lore)}</p>
          <div class="col-inspect-facts">
            <div class="col-fact"><small>Status</small><strong>${isOwned ? `Owned ×${own.count}` : "Missing"}</strong></div>
            <div class="col-fact"><small>${isOwned ? "Found" : "Craft Cost"}</small><strong>${isOwned ? fmtDate(own.firstAt) : `${r.craft} Dust`}</strong></div>
            <div class="col-fact"><small>Dup. Value</small><strong>+${r.dust} Dust</strong></div>
          </div>
        </div>
      `,
      actions: isOwned
        ? `<button class="btn" type="button" data-pin>${isPinned ? "Unpin from Showcase" : "Pin to Showcase"}</button><button class="btn btn-accent" type="button" data-close>Close</button>`
        : `<button class="btn" type="button" data-close>Close</button><button class="btn btn-accent" type="button" data-craft ${state.dust < r.craft ? "disabled" : ""}>Craft (${r.craft} Dust)</button>`,
    });

    const pinBtn = $("[data-pin]", m.root);
    if (pinBtn) {
      pinBtn.onclick = () => {
        if (state.showcase.includes(item.id)) {
          state.showcase = state.showcase.filter((x) => x !== item.id);
          toast(`Removed ${item.name} from Showcase.`);
        } else {
          if (state.showcase.length >= MAX_SHOWCASE) {
            toast(`Showcase is full (${MAX_SHOWCASE} max). Unpin one first.`);
            return;
          }
          state.showcase.push(item.id);
          toast(`Pinned ${item.name} to Showcase.`);
        }
        save();
        m.close();
        draw();
      };
    }

    const craftBtn = $("[data-craft]", m.root);
    if (craftBtn) {
      craftBtn.onclick = () => {
        if (state.dust < r.craft) return;
        state.dust -= r.craft;
        state.owned[item.id] = { count: 1, firstAt: Date.now() };
        save();
        toast(`Crafted ${item.name}!`);
        m.close();
        draw();
      };
    }
  }

  function renderCards() {
    const q = filter.q.trim().toLowerCase();
    const list = CATALOG.filter((c) => {
      if (filter.set !== "all" && c.set !== filter.set) return false;
      if (filter.rarity !== "all" && c.rarity !== filter.rarity) return false;
      const owned = (state.owned[c.id]?.count || 0) > 0;
      if (filter.status === "owned" && !owned) return false;
      if (filter.status === "missing" && owned) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.lore.toLowerCase().includes(q)) return false;
      return true;
    });
    if (!list.length) return `<div class="col-empty">No collectibles match those filters.</div>`;
    return list.map((c) => {
      const own = state.owned[c.id];
      const isOwned = (own?.count || 0) > 0;
      const pinned = state.showcase.includes(c.id);
      const setName = SET_BY_ID.get(c.set)?.name || "";
      return `
        <button type="button" class="col-card ${isOwned ? "is-owned" : "is-missing"}" data-rarity="${c.rarity}" data-inspect="${c.id}">
          <div class="col-art">
            ${pinned ? `<span class="col-badge-pin">PIN</span>` : ""}
            ${isOwned && own.count > 1 ? `<span class="col-badge-qty">×${own.count}</span>` : ""}
            ${artSvg(c.id)}
          </div>
          <div class="col-meta">
            <span class="col-rarity">${RARITY[c.rarity].label}</span>
            <span class="col-name">${isOwned ? esc(c.name) : "???"}</span>
            <span class="col-set-tag">${esc(setName)}</span>
          </div>
        </button>
      `;
    }).join("");
  }

  function draw() {
    if (!view.isConnected) return;
    const found = ownedCount();
    const total = CATALOG.length;
    const pct = Math.round((found / total) * 100);
    const left = dailyLeft();
    const ctx = { libraryCount: lib.items.length, streakDays: strDays, ownedCount: found };

    view.innerHTML = `
      <div class="page col-page">
        <section class="col-hero">
          <div>
            <span class="col-eyebrow">${icon("gem")} Kitsune Curio Vault</span>
            <h1 class="col-title">Collectibles</h1>
            <p class="col-sub">Open daily mystery capsules, complete themed relic sets, craft missing curios with Stardust, and pin your top five favorites to the showcase shelf.</p>
            <div class="col-stats-row">
              <span class="col-pill">Collected <strong>${found}/${total}</strong> (${pct}%)</span>
              <span class="col-pill">${icon("coin")} Koban <strong>${balance}</strong></span>
              <span class="col-pill">${icon("spark")} Stardust <strong>${state.dust}</strong></span>
              <span class="col-pill">Pulls <strong>${state.totalPulls}</strong></span>
            </div>
            <div class="col-progress" style="margin-top:14px"><i style="width:${pct}%"></i></div>
          </div>

          <div class="col-actions-panel">
            <h2>
              <span>Capsule Dispenser</span>
              <span class="muted" style="font-size:11.5px;font-weight:400">${goalMet ? "Goal bonus active" : "Hit daily goal for +1 free"}</span>
            </h2>
            <div class="col-pull-grid">
              <button type="button" class="col-pull-btn is-daily" id="col-daily-btn" ${left <= 0 ? "disabled" : ""}>
                <strong>Claim Daily Mystery Capsule</strong>
                <small>${left > 0 ? `${left} free pull${left === 1 ? "" : "s"} remaining today` : "Come back tomorrow"}</small>
              </button>
              <button type="button" class="col-pull-btn" id="col-pull1-btn" ${balance < SINGLE_COST ? "disabled" : ""}>
                <strong>Open 1× Pack</strong>
                <small>${SINGLE_COST} Koban</small>
              </button>
              <button type="button" class="col-pull-btn" id="col-pull5-btn" ${balance < PACK5_COST ? "disabled" : ""}>
                <strong>Open 5× Pack</strong>
                <small>${PACK5_COST} Koban · 1 Rare+</small>
              </button>
            </div>
          </div>
        </section>

        <section class="col-section">
          <div class="col-section-head">
            <h2>Showcase Shelf</h2>
            <span class="muted" style="font-size:12.5px">${state.showcase.length}/${MAX_SHOWCASE} pinned</span>
          </div>
          <div class="col-showcase">
            ${Array.from({ length: MAX_SHOWCASE }, (_, i) => {
              const id = state.showcase[i];
              const item = id ? BY_ID.get(id) : null;
              if (!item) return `<div class="col-slot-empty">Empty Slot<br><small>Pin an owned curio</small></div>`;
              return `
                <button type="button" class="col-card is-owned" data-rarity="${item.rarity}" data-inspect="${item.id}">
                  <div class="col-art">${artSvg(item.id)}</div>
                  <div class="col-meta">
                    <span class="col-rarity">${RARITY[item.rarity].label}</span>
                    <span class="col-name">${esc(item.name)}</span>
                  </div>
                </button>
              `;
            }).join("")}
          </div>
        </section>

        <section class="col-section">
          <div class="col-section-head">
            <h2>Collections</h2>
            <span class="muted" style="font-size:12.5px">Click a set to filter · Complete all 6 to claim a Koban bonus</span>
          </div>
          <div class="col-sets">
            ${SETS.map((s) => {
              const items = CATALOG.filter((c) => c.set === s.id);
              const have = items.filter((c) => (state.owned[c.id]?.count || 0) > 0).length;
              const complete = have === items.length;
              const claimed = state.claimedSets.includes(s.id);
              return `
                <div class="col-set-card ${filter.set === s.id ? "is-active" : ""}" role="button" tabindex="0" data-set-filter="${s.id}">
                  <div class="col-set-top">
                    <strong>${esc(s.name)}</strong>
                    <span class="col-set-count">${have}/${items.length}</span>
                  </div>
                  <div class="col-progress"><i style="width:${Math.round((have / items.length) * 100)}%"></i></div>
                  <div class="col-set-foot">
                    <span>Bonus: ${s.bonus} Koban</span>
                    ${complete && !claimed
                      ? `<button type="button" class="btn btn-sm btn-accent" data-claim-set="${s.id}">Claim</button>`
                      : claimed ? `<span style="color:var(--ok,#4da874);font-weight:600">Claimed</span>` : `<span>${esc(s.desc.split(" ").slice(0, 3).join(" "))}…</span>`}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </section>

        <section class="col-section">
          <div class="col-section-head">
            <h2>Vault Catalog</h2>
          </div>
          <div class="col-filters">
            ${[["all", "All Sets"], ...SETS.map((s) => [s.id, s.name])].map(([id, label]) =>
              `<button type="button" class="col-chip ${filter.set === id ? "is-active" : ""}" data-set="${id}">${esc(label)}</button>`
            ).join("")}
            <span style="width:1px;height:18px;background:var(--line);margin:0 2px"></span>
            ${[["all", "Any Rarity"], ["common", "Common"], ["rare", "Rare"], ["epic", "Epic"], ["mythic", "Mythic"]].map(([id, label]) =>
              `<button type="button" class="col-chip ${filter.rarity === id ? "is-active" : ""}" data-rarity-f="${id}">${label}</button>`
            ).join("")}
            <span style="width:1px;height:18px;background:var(--line);margin:0 2px"></span>
            ${[["all", "All"], ["owned", "Owned"], ["missing", "Missing"]].map(([id, label]) =>
              `<button type="button" class="col-chip ${filter.status === id ? "is-active" : ""}" data-status="${id}">${label}</button>`
            ).join("")}
            <input type="search" class="field col-search" id="col-search" placeholder="Search curios…" value="${esc(filter.q)}" aria-label="Search collectibles">
          </div>
          <div class="col-grid" id="col-grid">${renderCards()}</div>
        </section>

        <section class="col-section">
          <div class="col-section-head">
            <h2>Milestones</h2>
            <span class="muted" style="font-size:12.5px">Earn Stardust and Koban from your reading progress</span>
          </div>
          <div class="col-milestones">
            ${MILESTONES.map((ms) => {
              const ready = ms.check(ctx);
              const claimed = state.claimedMs.includes(ms.id);
              return `
                <div class="col-ms">
                  <div>
                    <strong>${esc(ms.title)}</strong>
                    <small>${esc(ms.desc)} · +${ms.rewardDust} Dust, +${ms.rewardKoban} Koban</small>
                  </div>
                  ${claimed
                    ? `<span class="col-rarity" style="color:var(--ok,#4da874)">Claimed</span>`
                    : `<button type="button" class="btn btn-sm ${ready ? "btn-accent" : ""}" data-claim-ms="${ms.id}" ${ready ? "" : "disabled"}>${ready ? "Claim" : "Locked"}</button>`}
                </div>
              `;
            }).join("")}
          </div>
        </section>
      </div>
    `;

    // Bind pull actions
    $("#col-daily-btn", view)?.addEventListener("click", () => {
      if (dailyLeft() <= 0) return;
      state.daily = { day: today(), pulls: dailyUsed() + 1 };
      const results = applyDrops(state, [rollItem()]);
      save();
      draw();
      showPullModal("Daily Mystery Capsule", results);
    });

    $("#col-pull1-btn", view)?.addEventListener("click", async () => {
      const res = await spendCurrency(SINGLE_COST, "Collectible Capsule");
      if (!res.ok) { toast(res.error); return; }
      balance = res.state.balance;
      const results = applyDrops(state, [rollItem()]);
      save();
      draw();
      showPullModal("Curio Capsule", results);
    });

    $("#col-pull5-btn", view)?.addEventListener("click", async () => {
      const res = await spendCurrency(PACK5_COST, "Collectible 5-Pack");
      if (!res.ok) { toast(res.error); return; }
      balance = res.state.balance;
      const drops = [rollItem(), rollItem(), rollItem(), rollItem(), rollItem("rare")];
      const results = applyDrops(state, drops);
      save();
      draw();
      showPullModal("Curio 5-Pack", results);
    });

    const searchInput = $("#col-search", view);
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        filter.q = searchInput.value;
        const grid = $("#col-grid", view);
        if (grid) grid.innerHTML = renderCards();
      });
    }
  }

  // Event delegation on view for cards, filters, claims
  const onClick = async (e) => {
    const claimSetBtn = e.target.closest("[data-claim-set]");
    if (claimSetBtn) {
      e.stopPropagation();
      const setId = claimSetBtn.dataset.claimSet;
      const setObj = SET_BY_ID.get(setId);
      if (!setObj || state.claimedSets.includes(setId)) return;
      state.claimedSets.push(setId);
      save();
      const next = await earnCurrency(setObj.bonus, `${setObj.name} Set Bonus`);
      balance = next.balance;
      draw();
      return;
    }

    const claimMsBtn = e.target.closest("[data-claim-ms]");
    if (claimMsBtn) {
      const id = claimMsBtn.dataset.claimMs;
      const ms = MILESTONES.find((m) => m.id === id);
      if (!ms || state.claimedMs.includes(id)) return;
      state.claimedMs.push(id);
      state.dust += ms.rewardDust;
      save();
      const next = await earnCurrency(ms.rewardKoban, `Milestone: ${ms.title}`);
      balance = next.balance;
      draw();
      return;
    }

    const inspectBtn = e.target.closest("[data-inspect]");
    if (inspectBtn) {
      const item = BY_ID.get(inspectBtn.dataset.inspect);
      if (item) openInspect(item);
      return;
    }

    const setCard = e.target.closest("[data-set-filter]");
    if (setCard) {
      const id = setCard.dataset.setFilter;
      filter.set = filter.set === id ? "all" : id;
      draw();
      return;
    }

    const setChip = e.target.closest("[data-set]");
    if (setChip) { filter.set = setChip.dataset.set; draw(); return; }

    const rarChip = e.target.closest("[data-rarity-f]");
    if (rarChip) { filter.rarity = rarChip.dataset.rarityF; draw(); return; }

    const statusChip = e.target.closest("[data-status]");
    if (statusChip) { filter.status = statusChip.dataset.status; draw(); return; }
  };

  const onCurrency = (e) => {
    if (typeof e.detail?.balance === "number") {
      balance = e.detail.balance;
      draw();
    }
  };

  view.addEventListener("click", onClick);
  document.addEventListener("kitsune:currency", onCurrency);
  draw();

  return () => {
    view.removeEventListener("click", onClick);
    document.removeEventListener("kitsune:currency", onCurrency);
  };
}
