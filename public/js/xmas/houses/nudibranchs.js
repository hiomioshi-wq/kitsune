// Prism Nudibranch Lagoon: jewel-bright sea slugs, ruffled tidepool dancers & ultra-rare Chase sovereigns. Pure data.
export default {
  slug: "nudibranchs",
  name: "Prism Nudibranch Lagoon",
  icon: "🪸",
  noun: "nudibranchs",
  pod: "Tidepool Glass Box",
  blurb: "A glowing coral-glass lagoon where ribboned sea slugs drift like living stained glass across sunlit kelp and midnight tidepools. Ultra-rare odds: each Chase is 1 in 8,000!",
  roam: "swim",
  tierPcts: { c: 30, r: 28, e: 27, l: 14.95, chase: 0.05 },
  theme: { wall: "#102838", floor: "#1c4458", plank: "rgba(184,244,255,.09)", rug: "#24586c", accent: "#64f0d8", roof: "#0a1824", front: "#effffe", window: ["#88f4e8", "#ff9cd8"] },
  habitats: [
    { id: "pool", name: "Sunlit Tidepool Arch", badge: "🫧", color: "#58d8e8", sky: ["#98ecf8", "#2c7c98"], decor: "reef", desc: "Clear shallow basins filled with smooth sea-glass pebbles and dappled caustics.", showcase: ["nd_blue", "nd_tangerine", "nd_royal"] },
    { id: "kelp", name: "Amber Kelp Curtain", badge: "🌿", color: "#68c898", sky: ["#4c8c7c", "#1c4440"], decor: "reef", desc: "Swaying golden ribbons where tiny fringed swimmers glide in slow motion.", showcase: ["nd_jade", "nd_citrus", "nd_empress"] },
    { id: "coral", name: "Rose Anemone Terrace", badge: "🌸", color: "#f498c8", sky: ["#5c2c50", "#2c1834"], decor: "reef", desc: "Soft glowing coral ledges rimmed in neon pink, peach, and lavender.", showcase: ["nd_sakura", "nd_magenta", "nd_opal"] },
    { id: "abyss", name: "Bioluminescent Trench", badge: "✨", color: "#a888ff", sky: ["#0e102c", "#24245c"], decor: "night", desc: "The velvet deep reserved for glowing lantern slugs and ultra-rare Chase monarchs.", showcase: ["nd_nebula", "nd_eclipse", "nd_eternal"] },
  ],
  pets: [
    // Common (4) — 30% total (7.5% each)
    ["nd_blue", "Blue-Dragon Glider", "c", "pool", "#4898e8", "#e8f8ff", "#1c3878", "Glaucus (atlanticus)", "Surface film · cobalt wings", "Floats upside down beneath calm ripples looking like a tiny paper plane."],
    ["nd_lemon", "Lemon-Drop Doris", "c", "kelp", "#f4d458", "#fffce4", "#987424", "Doris (citrina)", "Kelp shelf · soft dots", "Leaves a cheerful trail of golden sparkle bubbles along the glass."],
    ["nd_cream", "Sea-Bunny Puff", "c", "pool", "#f4f2ec", "#ffffff", "#2c2838", "Jorunna (parva)", "Pebble nook · fluffy ears", "Sports two velvety antenna-ears and a tiny spotted pom-pom tail."],
    ["nd_coral", "Peach-Frill Dancer", "c", "coral", "#f4a488", "#fff2ec", "#c84c5c", "Chromodoris (persica)", "Anemone lip · wavy rim", "Ripples its peach-colored skirt gracefully through gentle currents."],

    // Rare (5) — 28% total (5.6% each)
    ["nd_tangerine", "Tangerine Ribbon Slug", "r", "pool", "#f47c38", "#fff0dc", "#3888e8", "Hypselodoris (aurantia)", "Glass rim · blue stripes", "Electric cobalt pinstripes frame its glowing mandarin back."],
    ["nd_jade", "Jade-Leaf Nudibranch", "r", "kelp", "#48b88c", "#e8fcf4", "#ffd058", "Costasiella (viridis)", "Leaf bed · tiny eyes", "Looks exactly like a cheerful swimming mint leaf topped with gold tips."],
    ["nd_sakura", "Sakura-Petal Bunny", "r", "coral", "#f8b4cc", "#fff4f8", "#d84888", "Jorunna (sakura)", "Pink coral · blush ears", "Bobs softly in rose-lit tidepools like a drifting cherry blossom."],
    ["nd_citrus", "Yuzu-Glow Frill", "r", "kelp", "#e8e048", "#ffffe8", "#58c8a8", "Chromodoris (yuzu)", "Kelp rail · lime edge", "Radiates sunny citrus glow across shaded emerald fronds."],
    ["nd_cobalt", "Cobalt-Gold Crown", "r", "pool", "#3854b8", "#eef4ff", "#ffd448", "Tambja (coerulea)", "Arch pool · gilt ruff", "Deep royal blue velvet dotted with bright buttercup-gold flecks."],

    // Epic (6) — 27% total (4.5% each)
    ["nd_magenta", "Orchid-Flame Dancer", "e", "coral", "#d848a8", "#fff0fa", "#ffd058", "Flabellina (orchis)", "Coral ledge · neon fronds", "Fans fiery orchid cerata outward like an underwater fireworks bloom."],
    ["nd_opal", "Opal-Glass Glider", "e", "coral", "#b8e4f8", "#ffffff", "#f098e0", "Chromodoris (opalus)", "Mirror pool · sheen coat", "Shifts gently from pearl aqua to rose quartz beneath caustics."],
    ["nd_neon", "Neon-Mint Circuit", "e", "abyss", "#24b8a8", "#e8fffc", "#78f8ff", "Nembrotha (lux)", "Deep window · glow lines", "Traces bright electric-mint pinstripes across dark midnight tile."],
    ["nd_sunset", "Sunset Sherbet Slug", "e", "coral", "#f87868", "#fff4ec", "#c868f0", "Hypselodoris (crepusculum)", "Dusk arch · berry edge", "Blends coral pink, mango gold, and violet along its ruffled skirt."],
    ["nd_amethyst", "Amethyst Velvet Horn", "e", "abyss", "#7848b8", "#f4ecff", "#f898d8", "Chromodoris (amethysta)", "Trench rail · lilac tips", "Waves two glowing orchid horns gently toward approaching lanterns."],
    ["nd_prism_tail", "Seafoam Prism Runner", "e", "kelp", "#58d4c4", "#f0fffc", "#ffaa48", "Ceratosoma (prisma)", "Kelp arch · flame rim", "Wears bright tangerine trim along its flowing aqua silk mantle."],

    // Legendary (5) — 14.95% total (2.99% each)
    ["nd_royal", "Royal Stained-Glass Slug", "l", "pool", "#2c48a8", "#eef4ff", "#ff68c8", "Chromodoris (regalis)", "Lagoon crown · jewel dots", "Throws tiny jewel-toned reflections onto the sunlit pool floor."],
    ["nd_empress", "Imperial Kelp Empress", "l", "kelp", "#2c8c74", "#e8fff6", "#ffd858", "Costasiella (imperialis)", "Kelp altar · gold fronds", "Every waving cerata tip glimmers like hammered conservatory gold."],
    ["nd_starlight", "Starlight Sea-Bunny", "l", "abyss", "#dce8ff", "#ffffff", "#ffd868", "Jorunna (astrum)", "Deep dome · gilt spots", "Tiny golden stars twinkle softly across its velvety snow-white back."],
    ["nd_aurora", "Aurora Ribbon Sovereign", "l", "abyss", "#48d8c8", "#f0fffc", "#b878ff", "Glaucus (aurora)", "Trench balcony · silk", "Streams luminous curtains of polar teal and violet as it glides."],
    ["nd_kintsugi", "Kintsugi Pearl Doris", "l", "coral", "#f0e8e0", "#ffffff", "#f0b42c", "Doris (kintsugi)", "Coral altar · gold seams", "Porcelain-ivory mantle veined gracefully with molten gold lines."],

    // Ultra-Rare Chase (4) — 0.05% total (0.0125% = 1 in 8,000 EACH!)
    ["nd_nebula", "Nebula Reef Sovereign", "chase", "abyss", "#2c2068", "#f8f0ff", "#ff78d8", "Glaucus (nebula)", "Ultra Chase · 1 in 8,000", "A living cosmos of magenta dust and drifting star-sparks beneath the waves."],
    ["nd_eclipse", "Eclipse Corona Glider", "chase", "abyss", "#181828", "#eef4ff", "#ffae38", "Nembrotha (eclipsis)", "Ultra Chase · 1 in 8,000", "Velvet obsidian wings outlined in a blazing ring of solar gold."],
    ["nd_prism_king", "Iridescent Prism Monarch", "chase", "abyss", "#68f0e8", "#ffffff", "#d878ff", "Chromodoris (prisma)", "Ultra Chase · 1 in 8,000", "Refracts every stray lantern beam into sweeping underwater rainbows."],
    ["nd_eternal", "Eternal Lagoon Spirit", "chase", "abyss", "#fff8fc", "#ffffff", "#58f0d8", "Astra (nudibranchia)", "Ultra Chase · 1 in 8,000", "The mythic soul of Prism Lagoon — crowned in bioluminescent pearl."],
  ],
  behaviours: {
    nd_blue: ["Current glide", "Whoosh~", "Flattens its feathery cobalt wings and surfs a tiny bright ripple."],
    nd_cream: ["Bunny hop", "Fluff!", "Perks both velvety ear-horns straight up and gives a soft wiggle."],
    nd_jade: ["Leaf shimmer", "Glow!", "Fans its sparkling emerald fronds to soak up floating sunbeams."],
    nd_magenta: ["Flame bloom", "Flare!", "Opens a dazzling halo of glowing orchid ribbons along its back."],
    nd_nebula: ["Cosmos drift", "Twirl!", "Leaves a spiraling trail of tiny glowing pink stars in the water."],
    nd_eternal: ["Prism blessing", "Radiant!", "Lights the entire tidepool with shimmering rainbow caustics."],
  },
  treat: { name: "Drop a pearl-kelp wafer", icon: "🫧", line: "The tidepool keeper smiles and presses a sea-glass token into your palm:" },
  game: { name: "Current Drift", icon: "🪸", blurb: "Glide across 4 reef lanes catching pearls (🫧 +1) and prism shells (✨ +3), dodging sea urchins (🦔)!", unit: "pearls", freeAt: 20, pay: 1 },
  ambassadors: ["nd_blue", "nd_cream", "nd_jade", "nd_magenta", "nd_nebula", "nd_eternal"],
};
