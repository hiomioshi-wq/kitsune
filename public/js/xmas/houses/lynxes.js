// Frostpine Lynx Lodge: tufted-ear snowstalkers, hearthside bobtails & ultra-rare Chase sovereigns. Pure data.
export default {
  slug: "lynxes",
  name: "Frostpine Lynx Lodge",
  icon: "🌲",
  noun: "lynxes",
  pod: "Cedar Snowshoe Box",
  blurb: "A timbered northern lodge warmed by birch-log fires where ear-tufted lynxes prowl softly across powder drifts and glowing aurora windows. Ultra-rare odds: each Chase is 1 in 8,000!",
  roam: "walk",
  tierPcts: { c: 30, r: 28, e: 27, l: 14.95, chase: 0.05 },
  theme: { wall: "#1e2a36", floor: "#3b4c5e", plank: "rgba(216,238,255,.09)", rug: "#6c362e", accent: "#88e4f0", roof: "#121a22", front: "#f2f8ff", window: ["#c4f0ff", "#ffca78"] },
  habitats: [
    { id: "timber", name: "Birch Hearth Loft", badge: "🔥", color: "#e8944c", sky: ["#4a3228", "#241a18"], decor: "garden", desc: "Crackling cedar hearthstones strewn with woven wool throws and pine boughs.", showcase: ["lx_timber", "lx_amber", "lx_monarch"] },
    { id: "powder", name: "Frostpine Snow Deck", badge: "❄️", color: "#98d8f8", sky: ["#d4ecfc", "#6c98bc"], decor: "snow", desc: "Broad snow-dusted balconies where giant padded paws leave silent prints.", showcase: ["lx_snow", "lx_glacier", "lx_boreal"] },
    { id: "bough", name: "Misty Spruce Canopy", badge: "🌲", color: "#58b894", sky: ["#244038", "#162624"], decor: "garden", desc: "High moss-wrapped perches draped in silver icicles and quiet pine scent.", showcase: ["lx_moss", "lx_jade", "lx_emerald"] },
    { id: "aurora", name: "Aurora Ridge Watch", badge: "🌌", color: "#a888ff", sky: ["#141834", "#283868"], decor: "night", desc: "The northern glass observatory reserved for star-tufted monarchs and Chase spirits.", showcase: ["lx_aurora", "lx_eclipse", "lx_eternal"] },
  ],
  pets: [
    // Common (4) — 30% total (7.5% each)
    ["lx_timber", "Timberland Lynx", "c", "timber", "#a88464", "#f4eadc", "#4c3424", "Lynx (silva)", "Hearth mat · bold ear tufts", "Curls tightly against the hearth rug humming like a distant kettle."],
    ["lx_snow", "Powder-Paw Lynx", "c", "powder", "#dce4ec", "#ffffff", "#78889c", "Lynx (nivalis)", "Snow rail · wide paws", "Trots across fresh drifts effortlessly like wearing tiny wool snowshoes."],
    ["lx_moss", "Spruce-Needle Stalker", "c", "bough", "#7c8874", "#e8ece4", "#3c4c3c", "Lynx (picea)", "Lower branch · soft spots", "Peeks politely through pine boughs whenever new footsteps crunch by."],
    ["lx_birch", "Birch-Bark Bobtail", "c", "timber", "#c8b498", "#faf4ec", "#5c483c", "Lynx (betula)", "Log stack · pale coat", "Blends almost seamlessly into stacked white birch beside the door."],

    // Rare (5) — 28% total (5.6% each)
    ["lx_amber", "Hearth-Amber Lynx", "r", "timber", "#c87c44", "#fff0dc", "#68301c", "Lynx (succinum)", "Mantel rug · glowing eyes", "Its warm russet coat catches sparks from every evening log fire."],
    ["lx_glacier", "Glacier-Blue Prowler", "r", "powder", "#78a8cc", "#eef8ff", "#385c88", "Lynx (glacies)", "Drift lip · icy ear tips", "Blinks cool sapphire eyes out from behind frosted windowpanes."],
    ["lx_silver", "Silver-Frost Runner", "r", "powder", "#a4b0c4", "#f4f6fc", "#4c5c78", "Lynx (argenteus)", "Balcony edge · crisp ruff", "Bounds softly between wooden posts raising tiny plumes of glitter snow."],
    ["lx_spruce", "Silver-Pine Keeper", "r", "bough", "#588878", "#e8f4f0", "#c8dce4", "Lynx (abies)", "Canopy step · dew whiskers", "Carries faint crisp evergreen scent on its velvety cheek tufts."],
    ["lx_cinnamon", "Cinnamon Hearth-Cub", "r", "timber", "#b46848", "#f8e4d4", "#f0b868", "Lynx (cinnamomum)", "Tea bench · round paws", "Naps squarely on top of folded scarves freshly warmed by the stove."],

    // Epic (6) — 27% total (4.5% each)
    ["lx_jade", "Jade-Bough Sentinel", "e", "bough", "#448c74", "#e4f8f0", "#98f0c8", "Lynx (nephrites)", "High spruce · gem spots", "Dappled emerald markings glint softly whenever fog rolls past."],
    ["lx_frost_rose", "Alpenglow Lynx", "e", "powder", "#d898a8", "#fff4f8", "#88c8f0", "Lynx (alpenglow)", "Dawn peak · pastel coat", "Turns soft rose and sky blue during the first quiet hour of sunrise."],
    ["lx_obsidian", "Midnight Timber Guard", "e", "aurora", "#34384c", "#e4e8f4", "#ffd058", "Lynx (noctis)", "Night ridge · gold tufts", "Stands motionless beneath starry pines with razor-bright amber eyes."],
    ["lx_copper", "Copper-Lantern Bobtail", "e", "timber", "#b8643c", "#fff0e0", "#ffd468", "Lynx (cuprum)", "Porch beam · brass bell", "Bears a subtle metallic shimmer across its thick winter cheek ruffs."],
    ["lx_opal_snow", "Opal-Drift Stalker", "e", "powder", "#b8d8f0", "#ffffff", "#e098e8", "Lynx (opalus)", "Icicle arch · prism paw", "Reflects pastel rainbow glints across every footprint it leaves."],
    ["lx_runestone", "Runestone Watchman", "e", "aurora", "#586898", "#eef2ff", "#78f0d8", "Lynx (runa)", "Watch gate · glow marks", "Faint cyan swirls shimmer along its broad tufted shoulders at dusk."],

    // Legendary (5) — 14.95% total (2.99% each)
    ["lx_monarch", "Gilded Hearth Monarch", "l", "timber", "#d89c38", "#fff8dc", "#ff6838", "Lynx (imperator)", "Grand lodge · gilt collar", "Rests peacefully beside the central hearth warming every guest room."],
    ["lx_boreal", "Boreal Crown Lynx", "l", "powder", "#68c4d8", "#f0fcff", "#a8f0c0", "Lynx (borealis)", "Summit deck · aurora ruff", "Soft green-and-cyan ribbons dance above its snow-dusted ear tufts."],
    ["lx_emerald", "Imperial Spruce Sovereign", "l", "bough", "#2c7c64", "#e4faf0", "#ffd858", "Lynx (imperialis)", "Crown bough · gold tips", "Commands the silence of the whole timber forest with a gentle purr."],
    ["lx_starlight", "Starlit Timber Empress", "l", "aurora", "#404c98", "#eef2ff", "#ffe068", "Lynx (astrum)", "Glass peak · star crown", "Paints drifting silver constellations across the fogged lodge skylight."],
    ["lx_aurora", "Northern Lights Sovereign", "l", "aurora", "#54d8c8", "#f4fffc", "#c878ff", "Lynx (aurora)", "Ridge altar · silk wave", "Trails shimmering curtains of polar teal and violet with every leap."],

    // Ultra-Rare Chase (4) — 0.05% total (0.0125% = 1 in 8,000 EACH!)
    ["lx_eclipse", "Eclipse Solar-Tuft", "chase", "aurora", "#181828", "#eef4ff", "#ffaa38", "Lynx (eclipsis)", "Ultra Chase · 1 in 8,000", "Midnight velvet fur crowned by twin golden eclipse rings."],
    ["lx_prism_pine", "Prism Frostpine King", "chase", "aurora", "#78e8f8", "#ffffff", "#ff68c8", "Lynx (prisma)", "Ultra Chase · 1 in 8,000", "Crystal-frosted coat refracting northern starlight in every direction."],
    ["lx_cosmos", "Nebula Ridge Guardian", "chase", "aurora", "#2c2468", "#f4f0ff", "#ffd858", "Lynx (cosmos)", "Ultra Chase · 1 in 8,000", "Tiny orbiting stars float softly above its proud feathered ear tufts."],
    ["lx_eternal", "Eternal Frostpine Spirit", "chase", "aurora", "#fff8fc", "#ffffff", "#78d8ff", "Lynx (aeternus)", "Ultra Chase · 1 in 8,000", "The mythic guardian of Frostpine Lodge — pure snow, gold, and aurora."],
  ],
  behaviours: {
    lx_timber: ["Hearth loaf", "Purr~", "Tucks both oversized paws neatly underneath and lets out a cozy rumble."],
    lx_snow: ["Snowshoe hop", "Pounce!", "Springs playfully onto an invisible snowflake leaving soft prints."],
    lx_amber: ["Tuft flick", "Twitch!", "Gives its long ear tufts a sharp flick as hearth sparks drift past."],
    lx_boreal: ["Aurora blink", "Shimmer!", "Reflects sweeping waves of polar cyan across the lodge floorboards."],
    lx_eclipse: ["Corona stalk", "Radiant!", "Materializes a faint ring of blazing amber fire behind its proud head."],
    lx_eternal: ["Winter blessing", "Glow!", "Summons a quiet flurry of golden pine-needles and diamond snow."],
  },
  treat: { name: "Warm a spiced salmon biscuit", icon: "🐟", line: "The lodge keeper chuckles and stamps a frostpine token into your logbook:" },
  game: { name: "Snowpine Pounce", icon: "🌲", blurb: "Bound across 4 snowy ledges catching snowflakes (❄️ +1) and golden stars (✨ +3), dodging falling pinecones (🌰)!", unit: "flakes", freeAt: 20, pay: 1 },
  ambassadors: ["lx_timber", "lx_snow", "lx_amber", "lx_boreal", "lx_eclipse", "lx_eternal"],
};
