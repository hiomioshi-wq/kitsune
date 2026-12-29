// Velvet Okapi Sanctuary: striped-leg rainforest ghosts, mahogany fern-browsers & ultra-rare Chase sovereigns. Pure data.
export default {
  slug: "okapis",
  name: "Velvet Okapi Sanctuary",
  icon: "🌿",
  noun: "okapis",
  pod: "Fern Canopy Box",
  blurb: "A misty emerald conservatory strung with moss lanterns where shy mahogany okapis step silently through sunlit fern arches. Ultra-rare odds: each Chase is 1 in 8,000!",
  roam: "walk",
  tierPcts: { c: 30, r: 28, e: 27, l: 14.95, chase: 0.05 },
  theme: { wall: "#1e3026", floor: "#3b5240", plank: "rgba(212,248,216,.09)", rug: "#5e362e", accent: "#a8e898", roof: "#121e18", front: "#f2fff4", window: ["#c4f8d0", "#ffe098"] },
  habitats: [
    { id: "fern", name: "Emerald Fern Terrace", badge: "🌿", color: "#68c888", sky: ["#c4f0d4", "#386c50"], decor: "garden", desc: "Soft sunlit fronds dappled with warm dew drops and mossy stepping stones.", showcase: ["ok_velvet", "ok_jade", "ok_empress"] },
    { id: "bark", name: "Mahogany Hollow Trail", badge: "🪵", color: "#c07c58", sky: ["#4c3428", "#261a14"], decor: "garden", desc: "Quiet cedar-scented paths where crisp white leg stripes glimmer in dusklight.", showcase: ["ok_mahogany", "ok_copper", "ok_monarch"] },
    { id: "stream", name: "Rain-Mist Brook", badge: "💧", color: "#68c4d8", sky: ["#b8e8f4", "#34687c"], decor: "reef", desc: "Cool shallow pebbles echoing with soft rain chimes and floating leaves.", showcase: ["ok_mist", "ok_opal", "ok_river"] },
    { id: "canopy", name: "Gilded Canopy Sanctum", badge: "✨", color: "#ffd858", sky: ["#16222c", "#2c443c"], decor: "night", desc: "The high glass dome reserved for lantern-lit monarchs and ultra-rare Chase spirits.", showcase: ["ok_aurora", "ok_eclipse", "ok_eternal"] },
  ],
  pets: [
    // Common (4) — 30% total (7.5% each)
    ["ok_velvet", "Classic Velvet Okapi", "c", "fern", "#6c3c34", "#f8f4ee", "#2c1c18", "Okapia (johnstoni)", "Fern arch · crisp stripes", "Steps so quietly across soft moss you only spot its bright white ankles."],
    ["ok_mahogany", "Mahogany Leaf-Browser", "c", "bark", "#7c3c2c", "#f4ebe4", "#3c1c14", "Okapia (mahogany)", "Trail bend · warm coat", "Reaches gently for tender fern tips with a tidy velvet muzzle."],
    ["ok_pebble", "Rain-Stripe Calf", "c", "stream", "#845848", "#faf6f0", "#4c342c", "Okapia (pluvia)", "Brook bank · soft ears", "Swivels both large radar ears toward every splashing frog."],
    ["ok_fern", "Moss-Saddle Okapi", "c", "fern", "#586848", "#eef4e8", "#2c3c28", "Okapia (muscus)", "Leaf nook · olive sheen", "Blends happily into dew-covered bushes until offered a sweet berry."],

    // Rare (5) — 28% total (5.6% each)
    ["ok_jade", "Jade-Canopy Strider", "r", "fern", "#447c5c", "#e8faf0", "#a8e898", "Okapia (nephrites)", "Top fern · mint stripes", "Soft pale-green leg bands shimmer gently under morning sunbeams."],
    ["ok_copper", "Copper-Bark Runner", "r", "bark", "#a85c38", "#fff0e4", "#f4b868", "Okapia (cuprum)", "Warm path · burnished", "Wears gleaming russet velvet warmed by golden afternoon light."],
    ["ok_mist", "Cloud-Mist Okapi", "r", "stream", "#7898a8", "#f0f8fc", "#d8ecf4", "Okapia (nebula)", "Brook lip · silver legs", "Trots silently through morning fog like a soft blue watercolor."],
    ["ok_cacao", "Espresso Velvet", "r", "bark", "#4c2c24", "#f4e8e0", "#c88858", "Okapia (cacao)", "Hollow nook · silk sheen", "Deep satin chocolate coat framed by immaculate ivory stockings."],
    ["ok_orchard", "Fig-Blossom Okapi", "r", "fern", "#9c5c6c", "#fff0f4", "#e8b488", "Okapia (ficus)", "Blossom arch · blush tint", "Nuzzles fallen ripe figs neatly along the garden railing."],

    // Epic (6) — 27% total (4.5% each)
    ["ok_opal", "Opal-Dew Spirit", "e", "stream", "#a8d8e8", "#ffffff", "#e898e0", "Okapia (opalus)", "Waterfall · prism sheen", "Its silky leg stripes shift gently from sky aqua to pale rose."],
    ["ok_emerald", "Emerald Lace Keeper", "e", "fern", "#2c7c58", "#e8fff2", "#ffd458", "Okapia (smaragdus)", "Vine gate · gold bands", "Carries faint glittering pollen rings along its velvet shoulders."],
    ["ok_lacquer", "Crimson Lacquer Okapi", "e", "bark", "#8c2834", "#ffecec", "#ffd064", "Okapia (urushi)", "Lantern post · gilt edge", "Deep shrine-red velvet accented with warm golden ankle rings."],
    ["ok_cobalt", "Midnight Brook Strider", "e", "stream", "#345498", "#eef4ff", "#78f0e8", "Okapia (noctis)", "Night pool · glow stripes", "Soft cyan ripples radiate beneath each step along the dark pebbles."],
    ["ok_amber", "Amber-Sap Sovereign", "e", "bark", "#c8782c", "#fff4dc", "#ffe068", "Okapia (succinum)", "Cedar hall · honey coat", "Glows warmly like polished forest resin beside brass sconces."],
    ["ok_wisteria", "Wisteria Mist Okapi", "e", "canopy", "#8468a8", "#f4efff", "#f4b8e8", "Okapia (wisteria)", "Dome rail · lilac velvet", "Trails faint sweet blossom scent across the evening conservatory."],

    // Legendary (5) — 14.95% total (2.99% each)
    ["ok_empress", "Imperial Fern Empress", "l", "fern", "#2c7c5c", "#f0fff6", "#ffd858", "Okapia (imperialis)", "Fern throne · gold crown", "Every delicate white leg stripe gleams with fine conservatory gold."],
    ["ok_monarch", "Gilded Bark Monarch", "l", "bark", "#b8742c", "#fff8dc", "#ff7838", "Okapia (monarcha)", "Cedar altar · gilt horn", "Walks with serene royal posture beneath hanging paper lanterns."],
    ["ok_river", "Moonlit Brook Sovereign", "l", "stream", "#4c88b8", "#f0faff", "#98f0ff", "Okapia (flumen)", "Pool altar · star stripes", "Reflects shimmering moonlight ripples across its entire satin coat."],
    ["ok_aurora", "Aurora Canopy Stag", "l", "canopy", "#48c8b8", "#f0fffc", "#b878ff", "Okapia (aurora)", "Glass dome · silk glow", "Soft teal-and-violet ribbons drift above its velvety ears at night."],
    ["ok_kintsugi", "Kintsugi Velvet Okapi", "l", "bark", "#f0e8e0", "#ffffff", "#f0b42c", "Okapia (kintsugi)", "Shrine arch · gold seams", "Ivory porcelain velvet mended with radiant molten forest gold."],

    // Ultra-Rare Chase (4) — 0.05% total (0.0125% = 1 in 8,000 EACH!)
    ["ok_eclipse", "Eclipse Solar Okapi", "chase", "canopy", "#1c1824", "#fff0dc", "#ffae38", "Okapia (eclipsis)", "Ultra Chase · 1 in 8,000", "Obsidian-velvet coat ringed by a blazing crown of golden solar light."],
    ["ok_cosmos", "Constellation Ghost", "chase", "canopy", "#242c68", "#eef4ff", "#ffd858", "Okapia (astrum)", "Ultra Chase · 1 in 8,000", "Tiny orbiting stars float above its luminous rainforest silhouette."],
    ["ok_prism", "Prism Dew Monarch", "chase", "canopy", "#68f0d8", "#ffffff", "#ff68c8", "Okapia (prisma)", "Ultra Chase · 1 in 8,000", "Refracts drifting conservatory mist into soft living rainbows."],
    ["ok_eternal", "Eternal Canopy Spirit", "chase", "canopy", "#fff8fc", "#ffffff", "#68e898", "Okapia (aeternus)", "Ultra Chase · 1 in 8,000", "The mythic soul of Velvet Okapi Sanctuary — quiet, radiant, timeless."],
  ],
  behaviours: {
    ok_velvet: ["Silent step", "Rustle~", "Tiptoes politely across moss without making a single pebble click."],
    ok_jade: ["Leaf reach", "Nibble!", "Stretches gracefully toward a fresh emerald fern frond."],
    ok_opal: ["Dew shake", "Sparkle!", "Shakes a tiny shimmering mist of rainbow droplets off its ears."],
    ok_empress: ["Canopy bow", "Serene!", "Dips its crowned head gently as golden fern-sparks drift down."],
    ok_eclipse: ["Corona stride", "Radiant!", "Projects a glowing amber ring behind its noble velvet silhouette."],
    ok_eternal: ["Forest blessing", "Bloom!", "Wakes a quiet shower of soft jade petals and golden stardust."],
  },
  treat: { name: "Offer a tender sweet-fern bundle", icon: "🌿", line: "The sanctuary keeper smiles and slips a leaf-stamped token into your bag:" },
  game: { name: "Canopy Reach", icon: "🌿", blurb: "Step across 4 mossy lanes catching fern leaves (🌿 +1) and golden figs (✨ +3), dodging thorny vines (🌵)!", unit: "leaves", freeAt: 20, pay: 1 },
  ambassadors: ["ok_velvet", "ok_jade", "ok_opal", "ok_empress", "ok_eclipse", "ok_eternal"],
};
