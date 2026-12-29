// Sunburst Meerkat Manor: desert sentries, golden-hour burrowers & ultra-rare Chase sovereigns. Pure data.
export default {
  slug: "meerkats",
  name: "Sunburst Meerkat Manor",
  icon: "🏜️",
  noun: "meerkats",
  pod: "Sandstone Burrow Box",
  blurb: "A sunlit red-sandstone manor laced with winding watch-towers where alert meerkats stand sentinel over warm oasis tunnels. Ultra-rare odds: each Chase is 1 in 8,000!",
  roam: "walk",
  tierPcts: { c: 30, r: 28, e: 27, l: 14.95, chase: 0.05 },
  theme: { wall: "#4a2c1c", floor: "#8c5634", plank: "rgba(255,228,184,.1)", rug: "#a84c2c", accent: "#ffb84c", roof: "#2c180e", front: "#fff7ec", window: ["#ffe09e", "#f49844"] },
  habitats: [
    { id: "mound", name: "Sunburst Sentry Mound", badge: "☀️", color: "#f4a448", sky: ["#ffda9e", "#c06c38"], decor: "rock", desc: "High terracotta perches where the whole mob scans the horizon together.", showcase: ["mk_sentry", "mk_ochre", "mk_pharaoh"] },
    { id: "oasis", name: "Palm-Shade Oasis Pool", badge: "🌴", color: "#58c498", sky: ["#b8f0d8", "#489884"], decor: "garden", desc: "Cool fig-shaded reeds and shallow splash bowls for afternoon naps.", showcase: ["mk_palm", "mk_turquoise", "mk_mirage"] },
    { id: "tunnel", name: "Lantern Burrow Maze", badge: "🕯️", color: "#e8844c", sky: ["#3a221c", "#6c3c28"], decor: "night", desc: "Cozy clay chambers glowing with amber beeswax wall sconces.", showcase: ["mk_ember", "mk_cinnabar", "mk_archivist"] },
    { id: "citadel", name: "Saffron Sun Citadel", badge: "👑", color: "#ffd258", sky: ["#261626", "#64342c"], decor: "night", desc: "The gilded rooftop gallery reserved for royal solar sentries and Chase sovereigns.", showcase: ["mk_solstice", "mk_eclipse", "mk_eternal"] },
  ],
  pets: [
    // Common (4) — 30% total (7.5% each)
    ["mk_sentry", "Classic Lookout Meerkat", "c", "mound", "#c49464", "#f8e4c8", "#5c3c24", "Suricata (custos)", "Front mound · dark eye masks", "Stands ramrod straight on tiptoes to greet every passing reader."],
    ["mk_dune", "Dune-Dust Scrambler", "c", "mound", "#d8aa78", "#fff0d8", "#8c5c34", "Suricata (arena)", "Warm slope · sandy stripes", "Kicks up tidy puffs of apricot dust whenever it dashes for cover."],
    ["mk_pebble", "Red-Pebble Digger", "c", "tunnel", "#a86c48", "#f0d4b8", "#683c24", "Suricata (calculus)", "Tunnel bend · clay paws", "Collects smooth heart-shaped pebbles along its sleeping ledge."],
    ["mk_palm", "Oasis-Shade Napper", "c", "oasis", "#b49868", "#f4ecd4", "#5c7848", "Suricata (palma)", "Reed mat · cool belly", "Sprawls flat on cool mossy tile the moment noon sunlight peaks."],

    // Rare (5) — 28% total (5.6% each)
    ["mk_ochre", "Sunset Ochre Scout", "r", "mound", "#d8783c", "#ffe8cc", "#7c2e1c", "Suricata (ochra)", "High spire · copper coat", "Turns bright marigold when perched directly beneath golden hour."],
    ["mk_saffron", "Saffron Tea-Keeper", "r", "tunnel", "#e0a444", "#fff4d8", "#9c5424", "Suricata (crocus)", "Tea niche · spiced scarf", "Guards a miniature brass kettle warmer beside the burrow gate."],
    ["mk_turquoise", "Turquoise Oasis-Step", "r", "oasis", "#68b0a8", "#e8faf6", "#2c686c", "Suricata (turcicus)", "Pool lip · aqua mask", "Dips its tail tip into cold spring water to flick cool drops at friends."],
    ["mk_canyon", "Painted Canyon Kit", "r", "mound", "#c06444", "#f8dcc8", "#e8b468", "Suricata (vallis)", "Layered rock · banded back", "Sports crisp striped rings matching the sandstone cliffs behind it."],
    ["mk_fig", "Honey-Fig Forager", "r", "oasis", "#946478", "#f4e0e8", "#f0b44c", "Suricata (ficus)", "Orchard arch · plum dusk", "Hides ripe sweet figs inside empty terracotta flowerpots."],

    // Epic (6) — 27% total (4.5% each)
    ["mk_ember", "Amber-Lantern Sentinel", "e", "tunnel", "#9c3c28", "#ffe4cc", "#ffae38", "Suricata (lucerna)", "Gate post · glowing tips", "Holds a gentle twilight chirp that cues all lanterns along the tunnel."],
    ["mk_cinnabar", "Cinnabar Scroll-Guard", "e", "tunnel", "#b83834", "#ffece8", "#ffd468", "Suricata (cinnabaris)", "Archive door · ink tail", "Keeps immaculate watch over the manor's pressed-flower guestbook."],
    ["mk_mirage", "Mirage Shimmer-Fox", "e", "oasis", "#a8d4e0", "#f4fcff", "#f098c8", "Suricata (miragium)", "Heat haze · opaline edge", "Fades politely into shimmering sky tones when playing hide-and-seek."],
    ["mk_nomad", "Starlight Nomad", "e", "citadel", "#484c78", "#e8ecf8", "#f8c858", "Suricata (nomadus)", "Night tower · compass cap", "Maps desert constellations across flat slate tiles every midnight."],
    ["mk_jasper", "Jasper Mosaic Guard", "e", "mound", "#7c4c38", "#f8e4d4", "#54c8a4", "Suricata (iaspis)", "Tile wall · inlaid spots", "Wears geometric teal-and-rust speckles like a mosaic courtyard."],
    ["mk_archivist", "Brass-Lens Archivist", "e", "tunnel", "#6c543c", "#f4ead4", "#d8a848", "Suricata (tabularius)", "Study nook · gilded collar", "Peers intently through tiny brass frames at every new visitor badge."],

    // Legendary (5) — 14.95% total (2.99% each)
    ["mk_pharaoh", "Gilded Sun Pharaoh", "l", "mound", "#d89c28", "#fff8dc", "#ff7838", "Suricata (solarius)", "Crown spire · gilt mask", "Stands haloed in warm sun-gold bands as chief lookout of the dunes."],
    ["mk_solstice", "Solstice Beacon Sovereign", "l", "citadel", "#f08834", "#fff4d8", "#ffe46c", "Suricata (solstitium)", "Summit arch · flare tail", "Its raised tail casts soft golden rays down every stairwell at dusk."],
    ["mk_opal_oasis", "Opal-Spring Empress", "l", "oasis", "#68c8d8", "#f0fcff", "#ffd888", "Suricata (opalus)", "Pool altar · prism mist", "Wherever it taps a paw, cool glittering mist springs over the sand."],
    ["mk_sandglass", "Hourglass Timekeeper", "l", "citadel", "#c8a468", "#fff8ec", "#9878e8", "Suricata (clepsydra)", "Clock tower · star sand", "Counts the quiet turning of pages with shimmering violet sand."],
    ["mk_rose_dune", "Rose-Quartz Horizon", "l", "mound", "#e498a8", "#fff4f8", "#ffd064", "Suricata (rosea)", "Dawn ridge · blush coat", "Glows with the exact soft pink of first sunlight across fresh dunes."],

    // Ultra-Rare Chase (4) — 0.05% total (0.0125% = 1 in 8,000 EACH!)
    ["mk_eclipse", "Corona Eclipse Sentry", "chase", "citadel", "#1c1828", "#fff0e4", "#ffaa38", "Suricata (eclipsis)", "Ultra Chase · 1 in 8,000", "Velvet-black fur ringed by a living golden solar corona."],
    ["mk_astral_mob", "Constellation High-Scout", "chase", "citadel", "#242c68", "#eef4ff", "#ffd858", "Suricata (astrum)", "Ultra Chase · 1 in 8,000", "Tiny orbiting star-beads trace the desert sky above its alert ears."],
    ["mk_prism_dunes", "Prism Mirage Sovereign", "chase", "citadel", "#68e4d8", "#fff8ff", "#ff68c4", "Suricata (prisma)", "Ultra Chase · 1 in 8,000", "Refracts warm desert air into sweeping ribbons of turquoise and rose."],
    ["mk_eternal", "Eternal Sunburst Monarch", "chase", "citadel", "#fff6e8", "#ffffff", "#f4a438", "Suricata (aeternus)", "Ultra Chase · 1 in 8,000", "The mythic guardian of Sunburst Manor — crowned in everlasting dawn."],
  ],
  behaviours: {
    mk_sentry: ["High lookout", "Chirp!", "Pops straight onto its tiptoes and scans the left, right, and sky."],
    mk_ochre: ["Sunset pose", "Gleam!", "Fluffs its copper ruff to catch the last warm beam of daylight."],
    mk_ember: ["Lantern tap", "Glow!", "Gives two crisp paw-taps that brighten every sconce in the burrow."],
    mk_pharaoh: ["Solar salute", "Huzzah!", "Raises both paws gracefully as golden sandstone sparkles drift by."],
    mk_eclipse: ["Corona watch", "Radiant!", "Projects a blazing golden eclipse ring behind its upright silhouette."],
    mk_eternal: ["Dawn blessing", "Shine!", "Breathes a warm wave of sunlit stardust across the entire terrace."],
  },
  treat: { name: "Toss a crunchy roasted fig", icon: "🥜", line: "The head sentry salutes and drops a sun-stamped token into your pocket:" },
  game: { name: "Lookout Scramble", icon: "🏜️", blurb: "Dart across 4 dune burrows collecting figs (🥜 +1) and golden scarabs (✨ +3), dodging tumbleweeds (🌾)!", unit: "figs", freeAt: 20, pay: 1 },
  ambassadors: ["mk_sentry", "mk_ochre", "mk_ember", "mk_pharaoh", "mk_eclipse", "mk_eternal"],
};
