// Nine-Tail Shrine Sanctum: rare multi-tailed kitsunes, foxfire spirits & ultra-rare Chase sovereigns. Pure data.
export default {
  slug: "kitsunes",
  name: "Nine-Tail Shrine Sanctum",
  icon: "🦊",
  noun: "kitsunes",
  pod: "Sacred Bell Box",
  blurb: "A misty vermilion shrine high above Pet Row where ancient multi-tailed kitsunes guard drifting foxfire. Ultra-rare odds: each Chase is 1 in 8,000!",
  roam: "walk",
  tierPcts: { c: 30, r: 28, e: 27, l: 14.95, chase: 0.05 },
  theme: { wall: "#3c1a24", floor: "#783834", plank: "rgba(255,220,180,.08)", rug: "#5c2028", accent: "#ff7898", roof: "#260f16", front: "#fff6f0", window: ["#ffd4a8", "#ff9ec4"] },
  habitats: [
    { id: "torii", name: "Vermilion Torii Steps", badge: "⛩️", color: "#e85444", sky: ["#ffcca8", "#9c4858"], decor: "garden", desc: "Stone stairs framed by scarlet gates where shrine kits greet travelers.", showcase: ["ks_kit", "ks_bell", "ks_emissary"] },
    { id: "sakura", name: "Sakura Bell Courtyard", badge: "🌸", color: "#f8a0c0", sky: ["#ffe0ec", "#b484a8"], decor: "garden", desc: "Pink blossoms swirl around painted porcelain masks and silk ribbons.", showcase: ["ks_sakura", "ks_porcelain", "ks_sakura_lord"] },
    { id: "foxfire", name: "Foxfire Bamboo Grove", badge: "🔥", color: "#68d8ff", sky: ["#243c54", "#18283c"], decor: "night", desc: "Cool jade stalks lit by hovering blue, violet, and amber kitsunebi.", showcase: ["ks_foxfire", "ks_ember", "ks_mist"] },
    { id: "altar", name: "Celestial Nine-Tail Altar", badge: "✨", color: "#ff80d4", sky: ["#181434", "#442868"], decor: "night", desc: "The inner sanctum reserved for rare nine-tailed and cosmic Chase kitsunes.", showcase: ["ks_ninetail", "ks_celestial", "ks_eternal"] },
  ],
  pets: [
    // Common (4) — 30% total (7.5% each)
    ["ks_kit", "Vermilion Shrine Kit", "c", "torii", "#e86844", "#fff4ec", "#f4c448", "Vulpes (inari)", "Torii gate · one tail", "Rings the rope bell softly whenever someone climbs the stone stairs."],
    ["ks_bell", "Brass-Bell Messenger", "c", "torii", "#f2f0ec", "#ffffff", "#e84840", "Vulpes (suzu)", "Step landing · red ribbon", "Ties a tiny lucky brass chime neatly around its fluffy neck."],
    ["ks_paper", "Ofuda Talisman Kit", "c", "torii", "#e8d8c4", "#fffaf4", "#d8443c", "Vulpes (ofuda)", "Lantern post · paper charm", "Carries a folded fortune slip tucked politely behind one ear."],
    ["ks_snow", "Frost-Tip Shrine Kit", "c", "sakura", "#eef4fc", "#ffffff", "#88b8e8", "Vulpes (yuki)", "Moss rail · pale paws", "Leaves delicate frosty pawprints across the morning courtyard."],

    // Rare (5) — 28% total (5.6% each)
    ["ks_emissary", "Twin-Tail Emissary", "r", "torii", "#f6ede4", "#ffffff", "#e84c3c", "Vulpes (ni-bi)", "Gate arch · twin tails", "Delivers sealed shrine letters faster than the evening wind."],
    ["ks_sakura", "Blossom-Mask Kitsune", "r", "sakura", "#f8bcc8", "#fff8fa", "#e85484", "Vulpes (sakura)", "Courtyard · petal mask", "Balances a painted festival mask just above its left ear."],
    ["ks_porcelain", "Porcelain Bell Kitsune", "r", "sakura", "#f2f0f4", "#ffffff", "#4874b8", "Vulpes (kintsugi)", "Tea terrace · cobalt trim", "Delicate indigo brush strokes curl along its gleaming ivory flanks."],
    ["ks_foxfire", "Blue-Flame Kitsune", "r", "foxfire", "#3e5488", "#e8f4ff", "#64e4ff", "Vulpes (kitsunebi)", "Bamboo path · cyan flame", "Coaxes three glowing blue wisps to orbit its raised shoulders."],
    ["ks_amber", "Autumn-Maple Kitsune", "r", "foxfire", "#d46c34", "#fff0dc", "#f4b838", "Vulpes (momiji)", "Shrine roof · maple fan", "Sheds drifting scarlet leaves every time it shakes its three tails."],

    // Epic (6) — 27% total (4.5% each)
    ["ks_ember", "Five-Tail Ember Fox", "e", "foxfire", "#c84434", "#ffead8", "#ffae38", "Vulpes (go-bi)", "Fire altar · warm aura", "Five bright ember-tipped tails warm the bamboo lane after snowfall."],
    ["ks_mist", "Jade-Mist Kitsune", "e", "foxfire", "#4c9888", "#eefaf6", "#a8f0c8", "Vulpes (hisui)", "Night grove · seafoam wisp", "Appears silently inside swirling green fog carrying lanterns."],
    ["ks_ink", "Sumi-Ink Brush Kitsune", "e", "sakura", "#2e3240", "#f4f2ec", "#e84848", "Vulpes (sumi)", "Scroll hall · ink tails", "Its five sweeping tails trail like wet calligraphy brushstrokes."],
    ["ks_plum", "Twilight-Plum Kitsune", "e", "sakura", "#6c3c74", "#f8eef8", "#f498c8", "Vulpes (ume)", "Dusk steps · five tails", "Blooms invisible plum-blossom fragrance wherever it pauses to bow."],
    ["ks_jade_oracle", "Seven-Tail Jade Seer", "e", "altar", "#3c7c74", "#e8faf4", "#ffd868", "Vulpes (nana-bi)", "Inner rail · seven tails", "Counts fallen raindrops across seven fanned tails to predict spring."],
    ["ks_crimson_moon", "Blood-Moon Kitsune", "e", "altar", "#682034", "#ffe4e8", "#ff5c6c", "Vulpes (tsuki)", "Eclipse step · scarlet fire", "Only wakes beneath the harvest moon to light the crimson lanterns."],

    // Legendary (5) — 14.95% total (2.99% each)
    ["ks_ninetail", "Sacred Nine-Tail Kitsune", "l", "altar", "#fff6ee", "#ffffff", "#e84438", "Vulpes (kyuubi)", "Main altar · nine tails", "Fans nine luminous vermilion-tipped tails like a rising sun."],
    ["ks_sakura_lord", "Empress Blossom Nine-Tail", "l", "sakura", "#f8b8cc", "#fff8fc", "#d83c78", "Vulpes (sakura-hime)", "Sacred bough · nine tails", "Commanding a whirlwind of cherry petals across all nine silken tails."],
    ["ks_gold_inari", "Golden Harvest Inari", "l", "torii", "#f4c444", "#fffce4", "#c86814", "Vulpes (inari-o)", "Sun gate · gilded tails", "Wears a radiant golden halo blessed by ten thousand shrine bells."],
    ["ks_kintsugi", "Kintsugi Ivory Nine-Tail", "l", "altar", "#f4f0e8", "#ffffff", "#e8a828", "Vulpes (kin-tsugi)", "Relic hall · gold seams", "Rare ivory porcelain fox mended with luminous veins of pure gold."],
    ["ks_moon_oracle", "Silver-Moon Nine-Tail", "l", "altar", "#c8d4f0", "#f8faff", "#88b4ff", "Vulpes (gin-tsuki)", "Mirror pool · moon halo", "Reflects the full moon cleanly across every one of its nine tails."],

    // Ultra-Rare Chase (4) — 0.05% total (0.0125% = 1 in 8,000 EACH!)
    ["ks_celestial", "Astral Star-Crown Nine-Tail", "chase", "altar", "#2c3480", "#eef4ff", "#ffd858", "Vulpes (astral kyuubi)", "Ultra Chase · 1 in 8,000", "Nine cosmic tails ripple with live constellations and golden stardust."],
    ["ks_eclipse", "Sovereign Eclipse Nine-Tail", "chase", "altar", "#1e1a30", "#f8eef8", "#ff68b4", "Vulpes (eclipse kyuubi)", "Ultra Chase · 1 in 8,000", "Wears a glowing corona halo of magenta light behind obsidian tails."],
    ["ks_aurora", "Prism Aurora Nine-Tail", "chase", "altar", "#58e4d4", "#fffaff", "#c874ff", "Vulpes (aurora kyuubi)", "Ultra Chase · 1 in 8,000", "Shifts every sweeping tail through shimmering mint, violet, and rose."],
    ["ks_eternal", "Eternal Shrine Sovereign", "chase", "altar", "#fff8f0", "#ffffff", "#ff5cb8", "Vulpes (kami kyuubi)", "Ultra Chase · 1 in 8,000", "The mythic guardian of all Pet Row — ringed in foxfire and starlight."],
  ],
  behaviours: {
    ks_kit: ["Shrine chime", "Rin~", "Shakes its tiny brass bell twice to wish you safe travels."],
    ks_foxfire: ["Kitsunebi orbit", "Fwoosh!", "Spins three glowing cyan foxfire orbs in a slow luminous ring."],
    ks_ember: ["Five-tail flare", "Crackle!", "Fans all five ember-tipped tails releasing warm golden sparks."],
    ks_ninetail: ["Nine-tail bloom", "Radiant!", "Unfurls all nine sacred tails like a blazing vermilion lotus."],
    ks_celestial: ["Starlight decree", "Twinkle!", "Draws a glowing golden torii halo across the midnight sky."],
    ks_eternal: ["Kami blessing", "Divine!", "Surrounds itself with drifting blossoms, foxfire, and stardust."],
  },
  treat: { name: "Offer sacred sweet inari tofu", icon: "🍱", line: "The shrine keeper bows deeply and places a rare fox-bell coin in your palm:" },
  game: { name: "Foxfire Offering", icon: "🔥", blurb: "Glide across 4 shrine lanes catching foxfire (🔥) and sacred bells (🔔 +2), dodging eclipse orbs (🌑)!", unit: "flames", freeAt: 20, pay: 1 },
  ambassadors: ["ks_kit", "ks_foxfire", "ks_ember", "ks_ninetail", "ks_celestial", "ks_eternal"],
};
