// Pinecone Scale Conservatory: armored pinecone pangolins, jade-tile rollers & ultra-rare Chase sovereigns. Pure data.
export default {
  slug: "pangolins",
  name: "Pinecone Scale Conservatory",
  icon: "🪨",
  noun: "pangolins",
  pod: "Cedar Pinecone Box",
  blurb: "A warm cedar-and-terracotta mountain conservatory where armored pangolins curl into glowing pinecones beside roasted-chestnut braziers. Ultra-rare odds: each Chase is 1 in 8,000!",
  roam: "walk",
  tierPcts: { c: 30, r: 28, e: 27, l: 14.95, chase: 0.05 },
  theme: { wall: "#33221a", floor: "#5c3b28", plank: "rgba(255,216,164,.09)", rug: "#6e3824", accent: "#f4b04c", roof: "#21140e", front: "#fff6eb", window: ["#ffd694", "#f49854"] },
  habitats: [
    { id: "cedar", name: "Cedar-Pinecone Terrace", badge: "🌰", color: "#d88844", sky: ["#ffd49e", "#8c5434"], decor: "garden", desc: "Stepped cedar decks warmed by brass braziers and drifting toasted-chestnut steam.", showcase: ["pn_cedar", "pn_amber", "pn_goldcone"] },
    { id: "terracotta", name: "Terracotta Kiln Burrow", badge: "🏺", color: "#c86848", sky: ["#f4c09c", "#984c38"], decor: "rock", desc: "Sunlit clay arches where shy pangolins tuck cleanly into round teapot balls.", showcase: ["pn_clay", "pn_teacup", "pn_kintsugi"] },
    { id: "jade", name: "Jade-Scale Bamboo Hall", badge: "🎋", color: "#58b88c", sky: ["#24443c", "#182c28"], decor: "garden", desc: "Cool misted screens hung with moss lanterns and overlapping emerald-lacquer scales.", showcase: ["pn_jade", "pn_opaline", "pn_empress"] },
    { id: "hearth", name: "Gilded Hearth Vault", badge: "✨", color: "#f8c858", sky: ["#1c1626", "#442a22"], decor: "night", desc: "The inner obsidian vault reserved for stained-glass monarchs and cosmic Chase pangolins.", showcase: ["pn_glass", "pn_astrolabe", "pn_eternal"] },
  ],
  pets: [
    // Common (4) — 30% total (7.5% each)
    ["pn_cedar", "Cedar-Cone Pangolin", "c", "cedar", "#9c6844", "#f0d4b4", "#d89c54", "Manis (cedrus)", "Cedar deck · overlapping scales", "Snuffles happily along warm planks carrying dry cedar cones."],
    ["pn_chestnut", "Chestnut Curler", "c", "cedar", "#7c482c", "#e8c4a0", "#c8783c", "Manis (castanea)", "Brazier rail · glossy back", "Tucks nose to tail beside the stove until mistaken for a roasted nut."],
    ["pn_clay", "Clay-Tile Scuttler", "c", "terracotta", "#b86c4c", "#f4d8c4", "#e09c68", "Manis (terracotta)", "Kiln steps · matte plates", "Pats warm clay dust from its front claws before greeting visitors."],
    ["pn_moss", "Moss-Back Pebble", "c", "jade", "#587854", "#dce8d4", "#8cc878", "Manis (bryum)", "Stone ledge · soft lichen", "Sleeps so still under bamboo leaves that tiny moss tufts sprout on its tail."],

    // Rare (5) — 28% total (5.6% each)
    ["pn_amber", "Honey-Amber Pangolin", "r", "cedar", "#c87c30", "#fff0d0", "#ffd064", "Manis (succinum)", "Sunbeam deck · translucent rim", "Catches late afternoon light across honey-glazed diamond scales."],
    ["pn_lantern", "Lantern-Scale Scout", "r", "cedar", "#a85434", "#ffe8cc", "#ffbe48", "Manis (lucerna)", "Gate lantern · glowing edges", "Each scale edge warms slightly when twilight falls over the terrace."],
    ["pn_cinnamon", "Cinnamon Swirl Roller", "r", "terracotta", "#9c4e30", "#f8dcc4", "#f0b478", "Manis (cinnamomum)", "Spice niche · spiral tail", "Smells faintly of baked sugar and curls into a tidy cinnamon roll."],
    ["pn_teacup", "Teacup Terracotta", "r", "terracotta", "#c87458", "#fff0e4", "#70b4c8", "Manis (poculum)", "Kiln shelf · blue glaze trim", "Balances a cool cerulean rim painted along its curved back plates."],
    ["pn_copper", "Copper-Leaf Roller", "r", "jade", "#b8643c", "#f8e0c8", "#68c4a4", "Manis (cuprum)", "Moss wall · verdigris tips", "Wears burnished copper plates brushed with pale seafoam patina."],

    // Epic (6) — 27% total (4.5% each)
    ["pn_jade", "Jade-Tile Sentinel", "e", "jade", "#3c8468", "#dcf4e8", "#98f0c0", "Manis (nephrites)", "Pagoda arch · carved tiles", "Heavy smooth emerald scales clink softly like wind chimes when it walks."],
    ["pn_lacquer", "Lacquer-Ink Pangolin", "e", "hearth", "#28242c", "#eee4dc", "#e85444", "Manis (urushi)", "Scroll shelf · vermilion edge", "Gleaming midnight lacquer plates outlined in fine scarlet brush lines."],
    ["pn_rose", "Rose-Quartz Roller", "e", "terracotta", "#d48898", "#fff0f4", "#ffb8d0", "Manis (rosea)", "Warm kiln · pearled scales", "Shimmers softly like tumbled pink quartz under paper lantern light."],
    ["pn_opaline", "Opaline Mist Scale", "e", "jade", "#6898a8", "#edf8fc", "#c8f0ff", "Manis (opalus)", "Bamboo pool · iridescence", "Shifts between glacier blue and pale mint every time it shakes off dew."],
    ["pn_bronze", "Bronze-Bell Guardian", "e", "hearth", "#7c5c34", "#f4e4c4", "#f4c85c", "Manis (aes)", "Vault door · chime armor", "Gives a gentle double tap of its plated tail to announce every new guest."],
    ["pn_ember", "Ember-Pinecone", "e", "cedar", "#6e2e24", "#ffe0c8", "#ff9438", "Manis (ignis)", "Hearth stone · cinder tips", "Glowing orange fissures flicker safely between its charcoal-dark scales."],

    // Legendary (5) — 14.95% total (2.99% each)
    ["pn_goldcone", "Golden Pinecone Sovereign", "l", "cedar", "#d89c28", "#fff8d8", "#ffe46c", "Manis (aureus)", "Grand brazier · gilded armor", "Every overlapping scale gleams like beaten gold leaf fresh from the kiln."],
    ["pn_empress", "Imperial Jade Empress", "l", "jade", "#2e7c64", "#e4faf0", "#ffd868", "Manis (imperialis)", "Inner hall · gold-trimmed jade", "Rare royal jade armor laced with thin ceremonial threads of amber gold."],
    ["pn_kintsugi", "Kintsugi Clay Monarch", "l", "terracotta", "#e8dfd4", "#fffaf4", "#f0b42c", "Manis (kintsugi)", "Kiln altar · golden seams", "Ivory porcelain plates mended with radiant veins of molten conservatory gold."],
    ["pn_glass", "Stained-Glass Pangolin", "l", "hearth", "#3c5488", "#eef4ff", "#ff84c8", "Manis (vitrum)", "Vault window · prism plates", "Throws tiny jewel-colored diamond reflections across the dark floor."],
    ["pn_sunfire", "Sunfire Amber Scale", "l", "hearth", "#d86420", "#fff4d8", "#ffd448", "Manis (solis)", "Vault core · solar halo", "Carries a pocket of captured winter sunlight tucked beneath every plate."],

    // Ultra-Rare Chase (4) — 0.05% total (0.0125% = 1 in 8,000 EACH!)
    ["pn_astrolabe", "Starlight Astrolabe Pangolin", "chase", "hearth", "#242c64", "#e8f0ff", "#ffd858", "Manis (astrolabium)", "Ultra Chase · 1 in 8,000", "Rotating brass rings and live constellations orbit its midnight-blue pinecone armor."],
    ["pn_geode", "Prism Geode Sovereign", "chase", "hearth", "#443068", "#f8f0ff", "#64f0e4", "Manis (geoda)", "Ultra Chase · 1 in 8,000", "Cracked obsidian outer plates reveal glowing turquoise and amethyst crystal inside."],
    ["pn_eclipse", "Eclipse Molten-Gold Pangolin", "chase", "hearth", "#1c1824", "#fff0dc", "#ffae38", "Manis (eclipsis)", "Ultra Chase · 1 in 8,000", "Black-velvet scales edged in liquid solar corona flare brighter as it curls."],
    ["pn_eternal", "Eternal World-Cone", "chase", "hearth", "#fff6e8", "#ffffff", "#f4a848", "Manis (mundus)", "Ultra Chase · 1 in 8,000", "The mythic heart of the Conservatory — crowned in lantern glow and floating cedar gold."],
  ],
  behaviours: {
    pn_cedar: ["Pinecone tuck", "Rattle~", "Folds smoothly into a snug pinecone ball and rolls half a turn."],
    pn_amber: ["Amber gleam", "Clink!", "Tilts its honey-glazed back to bounce a warm stripe of sunlight."],
    pn_jade: ["Chime step", "Ding~", "Taps its smooth jade tail scales twice in a polite cedar-hall rhythm."],
    pn_ember: ["Cinder puff", "Crackle!", "Sheds three tiny harmless ember sparks while warming its paws."],
    pn_goldcone: ["Gilded curl", "Shing!", "Spins briefly as a radiant golden pinecone before uncurling with a bow."],
    pn_astrolabe: ["Chart orbit", "Whirr~", "Spins a faint golden astrolabe ring showing winter constellations."],
    pn_eternal: ["Hearth blessing", "Glow!", "Surrounds the deck in floating gilded scales, chestnuts, and lantern dust."],
  },
  treat: { name: "Share warm roasted chestnuts", icon: "🌰", line: "The conservatory keeper grins and tucks a stamped pinecone token into your mitt:" },
  game: { name: "Pinecone Curl", icon: "🪨", blurb: "Roll across the cedar ramp catching chestnuts (🌰 +1) and golden cones (✨ +3). Hold Space or tap Curl to bounce off icicles (🧊 +1 parry)!", unit: "cones", freeAt: 22, pay: 1 },
  ambassadors: ["pn_cedar", "pn_amber", "pn_jade", "pn_ember", "pn_goldcone", "pn_astrolabe", "pn_eternal"],
};
