// Dusklight Caracal Pavilion: dramatic ear-tasseled desert leapers, rose-mesa lounges & ultra-rare Chase sovereigns. Pure data.
export default {
  slug: "caracals",
  name: "Dusklight Caracal Pavilion",
  icon: "🌅",
  noun: "caracals",
  pod: "Mesa Lantern Box",
  blurb: "A warm plum-and-terracotta cliffside pavilion where sleek caracals flick their famous long ear tassels against glowing twilight skies. Ultra-rare odds: each Chase is 1 in 8,000!",
  roam: "walk",
  tierPcts: { c: 30, r: 28, e: 27, l: 14.95, chase: 0.05 },
  theme: { wall: "#3c2234", floor: "#6c3c4c", plank: "rgba(255,216,224,.09)", rug: "#8c3834", accent: "#ffaa68", roof: "#24121e", front: "#fff5f0", window: ["#ffbe98", "#d488f0"] },
  habitats: [
    { id: "mesa", name: "Crimson Mesa Ledge", badge: "🌅", color: "#e87858", sky: ["#ffbe94", "#8c3c4c"], decor: "rock", desc: "Stepped red sandstone shelves bathed in long velvet twilight beams.", showcase: ["ca_tawny", "ca_copper", "ca_pharaoh"] },
    { id: "silk", name: "Plum Cushion Terrace", badge: "🪻", color: "#c484d8", sky: ["#5c3468", "#2c1838"], decor: "garden", desc: "Low embroidered rugs where caracals loaf with folded black ear-tufts.", showcase: ["ca_plum", "ca_rose", "ca_empress"] },
    { id: "oasis", name: "Date-Palm Courtyard", badge: "🌴", color: "#68c498", sky: ["#b8ebd0", "#3c7c68"], decor: "garden", desc: "Warm breeze-swept arches around a mirrored starlit fountain.", showcase: ["ca_jade", "ca_opal", "ca_mirage"] },
    { id: "zenith", name: "Starlight Leap Spire", badge: "✨", color: "#ffd858", sky: ["#181430", "#442454"], decor: "night", desc: "The high open cupola reserved for comet-tuft monarchs and Chase spirits.", showcase: ["ca_aurora", "ca_eclipse", "ca_eternal"] },
  ],
  pets: [
    // Common (4) — 30% total (7.5% each)
    ["ca_tawny", "Classic Tawny Caracal", "c", "mesa", "#c88858", "#fff0dc", "#1c1824", "Caracal (caracal)", "Mesa step · sleek tassels", "Flicks both tall black ear tufts like tiny velvet conductors."],
    ["ca_sand", "Warm Sandstone Kit", "c", "mesa", "#dca878", "#fff8ec", "#4c3024", "Caracal (arena)", "Sun shelf · apricot coat", "Curls tightly inside warm stone bowls the moment evening cools."],
    ["ca_plum", "Dusk-Plum Lounger", "c", "silk", "#885c78", "#f8eef4", "#2c1c30", "Caracal (prunus)", "Rug corner · calm purr", "Watches fluttering moths politely with half-closed amber eyes."],
    ["ca_palm", "Courtyard Shade Cat", "c", "oasis", "#a88464", "#f8f0e4", "#3c5444", "Caracal (palma)", "Fountain lip · soft paws", "Pads lightly around the cool tile rim balancing its curled tail."],

    // Rare (5) — 28% total (5.6% each)
    ["ca_copper", "Copper-Sunset Leaper", "r", "mesa", "#c85c38", "#ffeadc", "#ffd068", "Caracal (cuprum)", "Cliff edge · fiery coat", "Glows bright tangerine whenever twilight spills over the ridge."],
    ["ca_rose", "Rose-Quartz Caracal", "r", "silk", "#e094a8", "#fff4f8", "#6c3050", "Caracal (rosea)", "Velvet pillow · blush", "Sports soft pink whiskers and silky plum-tipped ear tassels."],
    ["ca_jade", "Oasis Jade Stalker", "r", "oasis", "#58a88c", "#ecfaf4", "#1c4844", "Caracal (nephrites)", "Arch step · cool sheen", "Brings a crisp breezy hush to the sun-baked stone courtyard."],
    ["ca_melan", "Velvet Panther Caracal", "r", "zenith", "#2c2838", "#d8dce8", "#f4b848", "Caracal (melas)", "High beam · gold gaze", "Rare sleek charcoal fur with gleaming lantern-amber eyes."],
    ["ca_saffron", "Saffron Silk Cat", "r", "silk", "#e4a444", "#fff8dc", "#94382c", "Caracal (crocus)", "Loom bench · bright coat", "Shares warm sunbeams generously with every passing reader."],

    // Epic (6) — 27% total (4.5% each)
    ["ca_opal", "Opal-Mist Caracal", "e", "oasis", "#b4dce8", "#ffffff", "#e888d8", "Caracal (opalus)", "Mirror pool · sheen", "Shifts smoothly between pale seafoam and lavender in dusklight."],
    ["ca_mirage", "Mirage Shimmer Leaper", "e", "oasis", "#a8c8f0", "#f4f8ff", "#ffaa68", "Caracal (miragium)", "Fountain arch · haze", "Vaults effortlessly higher than the pavilion banner poles."],
    ["ca_cinnabar", "Cinnabar Temple Guard", "e", "mesa", "#a83434", "#ffecec", "#ffd458", "Caracal (cinnabaris)", "Gate pillar · gilt tuft", "Deep lacquer-red coat edged with crisp golden ear tassels."],
    ["ca_amethyst", "Amethyst Twilight Cat", "e", "silk", "#7c4cb0", "#f4ecff", "#f898d8", "Caracal (amethysta)", "Cushion hall · lilac", "Radiates soft orchid shimmer while stretching beneath fairy lights."],
    ["ca_ember", "Hearth-Ember Caracal", "e", "mesa", "#8c2c24", "#ffe8d4", "#ff9c38", "Caracal (ignis)", "Brazier rail · glow tips", "Harmless golden sparks flicker quietly off its tall ear plumes."],
    ["ca_star", "Night-Watch Sentinel", "e", "zenith", "#384488", "#eef2ff", "#ffd868", "Caracal (stella)", "Spire ledge · star collar", "Tracks shooting stars across the open cupola ceiling all night."],

    // Legendary (5) — 14.95% total (2.99% each)
    ["ca_pharaoh", "Gilded Mesa Pharaoh", "l", "mesa", "#d8982c", "#fff8dc", "#ff6838", "Caracal (solarius)", "Crown cliff · gilt ruff", "Stands radiant atop the sunset ridge haloed in amber warmth."],
    ["ca_empress", "Imperial Plum Empress", "l", "silk", "#8c3c84", "#fff0fa", "#ffd858", "Caracal (imperialis)", "Silk throne · gold trim", "Commands every cushion in the pavilion with a graceful ear flick."],
    ["ca_aurora", "Aurora Leap Sovereign", "l", "zenith", "#48d8c8", "#f0fffc", "#c878ff", "Caracal (aurora)", "Dome peak · silk wake", "Trails shimmering curtains of polar light with every soaring leap."],
    ["ca_comet", "Comet-Tuft Monarch", "l", "zenith", "#3c4c9c", "#eef4ff", "#ffe068", "Caracal (cometa)", "Star rail · bright tail", "Sparks bright golden comet dust off both feathered ear tips."],
    ["ca_kintsugi", "Kintsugi Velvet Queen", "l", "silk", "#f0e8e0", "#ffffff", "#f0b42c", "Caracal (kintsugi)", "Lantern altar · gold", "Ivory porcelain velvet traced with radiant seams of molten gold."],

    // Ultra-Rare Chase (4) — 0.05% total (0.0125% = 1 in 8,000 EACH!)
    ["ca_eclipse", "Eclipse Corona Caracal", "chase", "zenith", "#1c1824", "#fff0dc", "#ffae38", "Caracal (eclipsis)", "Ultra Chase · 1 in 8,000", "Velvet black coat ringed by a blazing crown of golden solar light."],
    ["ca_nebula", "Rose-Nebula Sovereign", "chase", "zenith", "#342468", "#f8f0ff", "#ff78d8", "Caracal (nebula)", "Ultra Chase · 1 in 8,000", "Carries a swirling pastel galaxy shining across its sleek coat."],
    ["ca_prism", "Prism Dusklight King", "chase", "zenith", "#68f0e8", "#ffffff", "#d878ff", "Caracal (prisma)", "Ultra Chase · 1 in 8,000", "Refracts sunset beams into sweeping ribbons of aqua and rose."],
    ["ca_eternal", "Eternal Dusklight Spirit", "chase", "zenith", "#fff8fc", "#ffffff", "#ff9c68", "Caracal (aeternus)", "Ultra Chase · 1 in 8,000", "The mythic guardian of the Pavilion — sleek, proud, forever sunlit."],
  ],
  behaviours: {
    ca_tawny: ["Tuft flick", "Twitch!", "Gives both tall black ear tassels a crisp synchronized snap."],
    ca_copper: ["High leap", "Boing!", "Springs effortlessly upward batting at a glowing golden spark."],
    ca_rose: ["Cushion loaf", "Purr~", "Tucks every paw neatly beneath its silky blush-pink chest."],
    ca_pharaoh: ["Mesa salute", "Gleam!", "Raises its chin proudly as warm sandstone sparkles drift past."],
    ca_eclipse: ["Corona vault", "Radiant!", "Arcs through the air leaving a blazing golden eclipse ring."],
    ca_eternal: ["Dusk blessing", "Glow!", "Breathes a gentle shower of sunset gold across the terrace."],
  },
  treat: { name: "Serve a warm spice-glazed morsel", icon: "🥩", line: "The pavilion keeper smiles and presses a dusk-stamped token into your hand:" },
  game: { name: "Twilight Leap", icon: "🌅", blurb: "Bound across 4 sunset arches catching star sparks (✨ +3) and feather toys (🪶 +1), dodging dusty pots (🏺)!", unit: "sparks", freeAt: 20, pay: 1 },
  ambassadors: ["ca_tawny", "ca_copper", "ca_rose", "ca_pharaoh", "ca_eclipse", "ca_eternal"],
};
