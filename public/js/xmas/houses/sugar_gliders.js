// Starlight Sugar-Glider Loft: moonlight eucalyptus flyers, honey-nectar pouches & ultra-rare Chase sovereigns. Pure data.
export default {
  slug: "sugar_gliders",
  name: "Starlight Sugar-Glider Loft",
  icon: "🌙",
  noun: "sugar gliders",
  pod: "Eucalyptus Nectar Box",
  blurb: "A glowing indigo treetop loft draped in paper-moon lanterns where big-eyed sugar gliders swoop gracefully from branch to branch. Ultra-rare odds: each Chase is 1 in 8,000!",
  roam: "fly",
  tierPcts: { c: 30, r: 28, e: 27, l: 14.95, chase: 0.05 },
  theme: { wall: "#1e2040", floor: "#383c68", plank: "rgba(216,224,255,.09)", rug: "#523c6c", accent: "#ffb888", roof: "#121428", front: "#f8f6ff", window: ["#c4c8ff", "#ffca94"] },
  habitats: [
    { id: "gum", name: "Silver-Gum Canopy", badge: "🍃", color: "#78c8b0", sky: ["#2c4c58", "#182c38"], decor: "garden", desc: "Fragrant pale-blue eucalyptus boughs buzzing with quiet nighttime gliding.", showcase: ["sg_classic", "sg_mint", "sg_empress"] },
    { id: "honey", name: "Blossom Nectar Bar", badge: "🍯", color: "#f4b458", sky: ["#5c3c34", "#2e1e26"], decor: "garden", desc: "Warm bamboo cups brimming with sweet eucalyptus honey and peach dew.", showcase: ["sg_honey", "sg_peach", "sg_baron"] },
    { id: "hammock", name: "Felt-Pouch Loft", badge: "💤", color: "#c498e8", sky: ["#3a2858", "#201838"], decor: "night", desc: "Dozens of cozy fleece pockets swinging gently beneath fairy lights.", showcase: ["sg_lilac", "sg_sakura", "sg_dreamer"] },
    { id: "moon", name: "Paper-Moon Skylight", badge: "✨", color: "#ffd868", sky: ["#141430", "#302860"], decor: "night", desc: "The high starlit balcony reserved for silk-wing monarchs and Chase spirits.", showcase: ["sg_aurora", "sg_eclipse", "sg_eternal"] },
  ],
  pets: [
    // Common (4) — 30% total (7.5% each)
    ["sg_classic", "Classic Silver-Stripe", "c", "gum", "#989cb4", "#f8f8fc", "#3c3c54", "Petaurus (breviceps)", "Gum arch · sleek stripe", "Spreads its velvety wings wide to swoop gently right onto your sleeve."],
    ["sg_cream", "Creamino Cloud-Glider", "c", "hammock", "#f0e4d4", "#ffffff", "#d0b498", "Petaurus (crema)", "Top pouch · ruby blush", "Tucks both paws neatly over its nose inside warm fleece pockets."],
    ["sg_honey", "Honey-Dew Nibbler", "c", "honey", "#d8a868", "#fff8e8", "#8c5c2c", "Petaurus (mel)", "Nectar cup · gold rim", "Licks sweet eucalyptus nectar with cheerful little happy chirps."],
    ["sg_moss", "Dew-Leaf Flyer", "c", "gum", "#7c9484", "#eef6f0", "#44584c", "Petaurus (folium)", "Branch tip · soft gray", "Clings playfully upside down peeking past silver gum leaves."],

    // Rare (5) — 28% total (5.6% each)
    ["sg_mint", "Eucalyptus Mint-Wing", "r", "gum", "#68b8a4", "#eefcf8", "#2c6864", "Petaurus (mentha)", "Canopy rail · aqua stripe", "Carries a crisp cool breeze across the warm twilight loft."],
    ["sg_peach", "Sunset Peach Glider", "r", "honey", "#f09c84", "#fff2ec", "#b84c5c", "Petaurus (persica)", "Blossom perch · coral coat", "Glows soft apricot whenever it dives past the paper lanterns."],
    ["sg_lilac", "Lavender Pouch-Sprite", "r", "hammock", "#b494d8", "#f8f2ff", "#6c4898", "Petaurus (lavandula)", "Swing row · plum tip", "Refuses to sleep without a fluffy lavender ribbon tucked beside it."],
    ["sg_cocoa", "Caramel Mocha Kit", "r", "honey", "#8c5c44", "#f8ece0", "#d89858", "Petaurus (cacao)", "Spice bar · satin tail", "Sports a rich chocolate racing stripe down its silky round back."],
    ["sg_mosaic", "Piebald Star-Patch", "r", "hammock", "#dce0ec", "#ffffff", "#5c688c", "Petaurus (macula)", "Felt sling · crisp spots", "Wears charming mismatched star patches along its gliding folds."],

    // Epic (6) — 27% total (4.5% each)
    ["sg_sakura", "Sakura Blossom Glider", "e", "hammock", "#f8b4cc", "#fff4f8", "#d84888", "Petaurus (sakura)", "Petal rail · pink cape", "Floats gently downward scattering soft cherry-blossom sparkles."],
    ["sg_sapphire", "Indigo Night-Swooper", "e", "moon", "#4454a4", "#eef2ff", "#88c8ff", "Petaurus (sapphirus)", "Skylight · blue glow", "Traces silent sapphire arcs between the high brass lantern hooks."],
    ["sg_opal", "Opal-Silk Glider", "e", "gum", "#b8dcf4", "#ffffff", "#f098d8", "Petaurus (opalus)", "Dew mist · rainbow rim", "Turns translucent pearl when gliding directly across moonbeams."],
    ["sg_amber", "Amber-Lantern Flyer", "e", "honey", "#e8983c", "#fff6dc", "#ffd858", "Petaurus (succinum)", "Lamp arch · warm wings", "Flaps softly beneath glowing sconces trailing golden honey dust."],
    ["sg_matcha", "Matcha-Cloud Acrobat", "e", "gum", "#78b888", "#f0fcf2", "#f4d068", "Petaurus (thea)", "Leaf rope · gilt tail", "Executes neat midair corkscrews before landing softly on moss."],
    ["sg_dreamer", "Moonbeam Lullaby", "e", "moon", "#6c58a4", "#f4efff", "#ffd868", "Petaurus (somnium)", "Night pouch · star cape", "Hums gently like wind chimes while curling up inside its pouch."],

    // Legendary (5) — 14.95% total (2.99% each)
    ["sg_empress", "Imperial Gum Empress", "l", "gum", "#2c8c78", "#e8fff8", "#ffd858", "Petaurus (imperialis)", "Crown branch · gold trim", "Every glide paints shimmering emerald ribbons through the loft air."],
    ["sg_baron", "Gilded Nectar Baron", "l", "honey", "#d8942c", "#fff8dc", "#ff6838", "Petaurus (baro)", "Honey throne · gilt stripe", "Oversees every midnight treat tasting with regal sparkling eyes."],
    ["sg_aurora", "Aurora Wing Sovereign", "l", "moon", "#48d8c8", "#f0fffc", "#b878ff", "Petaurus (aurora)", "Dome peak · silk wave", "Streams curtains of polar teal and orchid behind its wide wings."],
    ["sg_comet", "Tail-Star Comet Glider", "l", "moon", "#3c4c9c", "#eef4ff", "#ffe068", "Petaurus (cometa)", "Star rail · bright wake", "Leaves a glittering golden tail streak across every dark skylight."],
    ["sg_kintsugi", "Kintsugi Silk Seraph", "l", "hammock", "#f4eee8", "#ffffff", "#f0b42c", "Petaurus (kintsugi)", "Felt altar · gold seams", "Soft ivory wings veined elegantly with molten conservatory gold."],

    // Ultra-Rare Chase (4) — 0.05% total (0.0125% = 1 in 8,000 EACH!)
    ["sg_eclipse", "Eclipse Corona Glider", "chase", "moon", "#1c1828", "#fff0e4", "#ffaa38", "Petaurus (eclipsis)", "Ultra Chase · 1 in 8,000", "Velvet midnight wings edged in blazing golden eclipse fire."],
    ["sg_nebula", "Rose-Nebula Sky-Sprite", "chase", "moon", "#342468", "#f8f0ff", "#ff78d8", "Petaurus (nebula)", "Ultra Chase · 1 in 8,000", "Carries a swirling pastel galaxy painted inside its open wings."],
    ["sg_prism", "Prism Starlight Monarch", "chase", "moon", "#78f0f0", "#ffffff", "#c878ff", "Petaurus (prisma)", "Ultra Chase · 1 in 8,000", "Refracts paper-moon beams into delicate drifting rainbow halos."],
    ["sg_eternal", "Eternal Starlight Glider", "chase", "moon", "#fff8ff", "#ffffff", "#ffb478", "Petaurus (aeternus)", "Ultra Chase · 1 in 8,000", "The mythic spirit of the Treetop Loft — drifting on pure starlight."],
  ],
  behaviours: {
    sg_classic: ["Wide glide", "Swoop!", "Spreads its soft silk membrane wide and hovers cheerfully for a beat."],
    sg_honey: ["Nectar sip", "Chirp!", "Dabs its tiny pink nose into an invisible cup of sweet honey."],
    sg_sakura: ["Petal dive", "Flutter!", "Performs a tidy loop scattering glowing pink blossom confetti."],
    sg_aurora: ["Ribbon soar", "Shimmer!", "Trails a glowing wave of cyan and violet light across the ceiling."],
    sg_eclipse: ["Corona swoop", "Radiant!", "Unfurls dark velvet wings framed in living golden starlight."],
    sg_eternal: ["Sky blessing", "Float!", "Blesses the entire loft with gently falling golden paper-moons."],
  },
  treat: { name: "Spoon a drop of eucalyptus honey", icon: "🍯", line: "The loft keeper beams and tucks a moon-stamped token into your mitt:" },
  game: { name: "Nectar Glide", icon: "🌙", blurb: "Swoop across 4 moonlit lanes catching honey drops (🍯 +1) and stars (✨ +3), dodging prickly pine burs (🌰)!", unit: "drops", freeAt: 20, pay: 1 },
  ambassadors: ["sg_classic", "sg_peach", "sg_sakura", "sg_aurora", "sg_eclipse", "sg_eternal"],
};
