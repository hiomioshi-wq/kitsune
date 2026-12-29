// Cloudpuff Chinchilla Lounge: velvet-eared dust-bath rollers, lavender tea clouds & ultra-rare Chase sovereigns. Pure data.
export default {
  slug: "chinchillas",
  name: "Cloudpuff Chinchilla Lounge",
  icon: "☁️",
  noun: "chinchillas",
  pod: "Velvet Dust-Bath Box",
  blurb: "A misty highland spa draped in lavender cushions where silky chinchillas spin joyfully in volcanic-ash clouds. Ultra-rare odds: each Chase is 1 in 8,000!",
  roam: "walk",
  tierPcts: { c: 30, r: 28, e: 27, l: 14.95, chase: 0.05 },
  theme: { wall: "#2e243e", floor: "#524468", plank: "rgba(240,224,255,.09)", rug: "#6c528c", accent: "#e4b0ff", roof: "#1d1628", front: "#fbf6ff", window: ["#e6ccff", "#ffa8d8"] },
  habitats: [
    { id: "ash", name: "Volcanic Dust Spa", badge: "🫧", color: "#b8a8d8", sky: ["#d8d0ec", "#6e6494"], decor: "rock", desc: "Warm ceramic basins heaped with silky silver pumice dust.", showcase: ["ch_silver", "ch_violet", "ch_moonpuff"] },
    { id: "hammock", name: "Lavender Hammock Loft", badge: "💜", color: "#d098f0", sky: ["#e8c8ff", "#7c4c9c"], decor: "garden", desc: "Tiered linen slings scented with dried mountain lavender.", showcase: ["ch_lilac", "ch_wisteria", "ch_dreamer"] },
    { id: "apple", name: "Apple-Twig Tea Nook", badge: "🍏", color: "#8cc898", sky: ["#ccecd4", "#4c7864"], decor: "garden", desc: "Crisp orchard-wood chew ledges beside steaming chamomile cups.", showcase: ["ch_matcha", "ch_rosehip", "ch_baron"] },
    { id: "aurora", name: "Andean Starlight Loft", badge: "✨", color: "#ffd868", sky: ["#181432", "#3e2c64"], decor: "night", desc: "The high glass skylight reserved for cloud-silk monarchs and Chase spirits.", showcase: ["ch_opalesce", "ch_nebula", "ch_eternal"] },
  ],
  pets: [
    // Common (4) — 30% total (7.5% each)
    ["ch_silver", "Standard Silver-Mist", "c", "ash", "#989cb0", "#f4f6fc", "#5c6078", "Chinchilla (argentea)", "Dust bowl · velvety coat", "Emerges from every spin bath looking twice as round as before."],
    ["ch_pearl", "Cloud-White Pearl", "c", "ash", "#e8e4f0", "#ffffff", "#b0a8c4", "Chinchilla (margarita)", "Warm shelf · pink ears", "Blends completely into the stack of folded guest towels."],
    ["ch_beige", "Toasted Biscuit Puff", "c", "apple", "#d4b494", "#fff6ea", "#946c4c", "Chinchilla (crustulum)", "Twig perch · cozy tan", "Nuzzles apple sticks neatly into a little pyramid before naps."],
    ["ch_slate", "Pebble-Slate Lounger", "c", "hammock", "#6c7084", "#dcdfec", "#44485c", "Chinchilla (ardesia)", "Lower sling · soft tail", "Snoores quietly with one oversized ear folded over its eyes."],

    // Rare (5) — 28% total (5.6% each)
    ["ch_violet", "Twilight Violet Plush", "r", "ash", "#9884c4", "#f4eeff", "#644c98", "Chinchilla (viola)", "Spa crest · lilac sheen", "Glows pale amethyst whenever sunlight crosses its dense fur."],
    ["ch_lilac", "Lavender Cloud-Puff", "r", "hammock", "#c0a0e4", "#faf2ff", "#8c64b8", "Chinchilla (lavandula)", "Linen swing · sweet scent", "Keeps a tiny sprig of dried lavender tucked beside its pillow."],
    ["ch_matcha", "Matcha-Leaf Nibbler", "r", "apple", "#8cb898", "#eefaf0", "#487c5c", "Chinchilla (thea)", "Tea shelf · mint ear trim", "Prefers crunchy green twigs dipped lightly in sunlit dew."],
    ["ch_rosehip", "Rosehip Cream Puff", "r", "apple", "#e0a4b8", "#fff2f6", "#b85c7c", "Chinchilla (rosa)", "Window sill · blush tip", "Shares its coziest corner generously with smaller kits."],
    ["ch_storm", "Raincloud Charcoal", "r", "hammock", "#4c5068", "#d8dce8", "#94a4d8", "Chinchilla (nimbus)", "Top hammock · silver rim", "Purrs softly like distant thunder when brushed behind the ears."],

    // Epic (6) — 27% total (4.5% each)
    ["ch_wisteria", "Wisteria Tassel-Tail", "e", "hammock", "#b48ce4", "#f8f0ff", "#e8a8d8", "Chinchilla (wisteria)", "Trellis beam · plumed tail", "Trails silky lavender fluff resembling hanging spring blooms."],
    ["ch_sapphire", "Sapphire Velvet Aristocrat", "e", "ash", "#5468a8", "#edf2ff", "#a8c8ff", "Chinchilla (sapphirus)", "Royal bowl · blue luster", "Only takes dust baths after the pumice has been freshly sifted."],
    ["ch_mocha", "Velvet Cocoa Truffle", "e", "apple", "#684438", "#f0e0d4", "#d4986c", "Chinchilla (cacao)", "Spice nook · satin coat", "Smells faintly of hot chocolate and curls into a neat truffle."],
    ["ch_mint_tea", "Glacier Mint Sprite", "e", "ash", "#88c8c8", "#f0fcfc", "#488898", "Chinchilla (glacies)", "Cool stone · frost tips", "Brings a crisp breezy hush to the warmest lounge cushion."],
    ["ch_gold_ear", "Sun-Dusted Marigold", "e", "apple", "#e8b468", "#fff8e8", "#f07c48", "Chinchilla (calendula)", "Sunbeam rug · gold ears", "Pounces happily at floating dust motes lit by afternoon beams."],
    ["ch_dreamer", "Crescent Lullaby", "e", "aurora", "#7464a8", "#f2eeff", "#ffd868", "Chinchilla (somnium)", "Night rail · star badge", "Rocks its hammock gently in time with the rooftop wind chimes."],

    // Legendary (5) — 14.95% total (2.99% each)
    ["ch_moonpuff", "Moonbeam Silk Sovereign", "l", "ash", "#dce4f8", "#ffffff", "#a8b8ff", "Chinchilla (luna)", "Silver basin · halo glow", "Its immaculate plush coat sheds real specks of soft moonlight."],
    ["ch_baron", "Andean Orchard Baron", "l", "apple", "#a86858", "#fff0e8", "#f4c858", "Chinchilla (baro)", "Twig throne · gilt collar", "Oversees every afternoon snack flight with regal whisker wiggles."],
    ["ch_opalesce", "Opal-Cloud Empress", "l", "aurora", "#c8e0f8", "#ffffff", "#f098e0", "Chinchilla (opalus)", "Skylight deck · rainbow", "Shifts smoothly from pearl pink to sky blue while spinning."],
    ["ch_starwool", "Starwool Weaver", "l", "aurora", "#4c3c88", "#eef0ff", "#ffe068", "Chinchilla (stella)", "Loom perch · comet tail", "Leaves delicate shimmering threads across the lounge blankets."],
    ["ch_sakura_puff", "Blossom-Fluff Seraph", "l", "hammock", "#f4c0d4", "#fff8fa", "#e0588c", "Chinchilla (sakura)", "Petal sling · blush halo", "Scatters paper-soft pink petals whenever it gives a happy hop."],

    // Ultra-Rare Chase (4) — 0.05% total (0.0125% = 1 in 8,000 EACH!)
    ["ch_nebula", "Nebula Dust-Bath Monarch", "chase", "aurora", "#342468", "#f8f0ff", "#ff78d8", "Chinchilla (nebula)", "Ultra Chase · 1 in 8,000", "Spins inside a miniature galaxy of glowing pastel star-dust."],
    ["ch_prism_plush", "Prism Halo Chinchilla", "chase", "aurora", "#88e8f0", "#ffffff", "#c878ff", "Chinchilla (prisma)", "Ultra Chase · 1 in 8,000", "Radiates soft prismatic rings with every twitch of its velvet ears."],
    ["ch_eclipse_silk", "Midnight Velvet Sovereign", "chase", "aurora", "#1c1830", "#f4eeff", "#ffd858", "Chinchilla (nox)", "Ultra Chase · 1 in 8,000", "Inky royal fleece crowned by floating crescent moons."],
    ["ch_eternal", "Eternal Cloudpuff Deity", "chase", "aurora", "#fff8ff", "#ffffff", "#d888ff", "Chinchilla (aeternus)", "Ultra Chase · 1 in 8,000", "The softest spirit in Kitsune World — floating on a pillow of starlight."],
  ],
  behaviours: {
    ch_silver: ["Dust spin", "Poof!", "Tumbles sideways twice and shakes out a cheerful puff of sparkling ash."],
    ch_lilac: ["Ear perk", "Twitch!", "Angles both giant velvet ears straight up to listen for treat jars."],
    ch_wisteria: ["Tail swish", "Swirl!", "Waves its plumed lavender tail like a calligraphy brush."],
    ch_moonpuff: ["Moon poof", "Shimmer!", "Releases a quiet halo of silver glow motes around its hammock."],
    ch_nebula: ["Starlight roll", "Twirl!", "Spins cleanly through a tiny swirling ribbon of rose nebula dust."],
    ch_eternal: ["Cloud blessing", "Float!", "Lifts gently on a glowing lavender cloud while soft petals drift down."],
  },
  treat: { name: "Offer a sweet apple-wood twig", icon: "🍏", line: "The lounge keeper smiles and slips a velvet-stamped token into your bag:" },
  game: { name: "Dust Bath Pop", icon: "☁️", blurb: "Hop across 4 plush cushions catching soap bubbles (🫧 +1) and star puffs (✨ +3), dodging prickly burrs (🌵)!", unit: "puffs", freeAt: 20, pay: 1 },
  ambassadors: ["ch_silver", "ch_lilac", "ch_wisteria", "ch_moonpuff", "ch_nebula", "ch_eternal"],
};
