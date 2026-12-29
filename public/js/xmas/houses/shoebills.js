// Misty Shoebill Marsh: polite bowing storks, papyrus reed kings & ultra-rare Chase sovereigns. Pure data.
export default {
  slug: "shoebills",
  name: "Misty Shoebill Marsh",
  icon: "🌾",
  noun: "shoebills",
  pod: "Papyrus Reed Box",
  blurb: "A serene golden-reed sanctuary threaded with boardwalks where stately shoebills bow politely to every passing reader. Ultra-rare odds: each Chase is 1 in 8,000!",
  roam: "walk",
  tierPcts: { c: 30, r: 28, e: 27, l: 14.95, chase: 0.05 },
  theme: { wall: "#243038", floor: "#40525c", plank: "rgba(220,238,248,.09)", rug: "#5c6440", accent: "#f4cf68", roof: "#161e24", front: "#f2f8fc", window: ["#cce4ee", "#ffe08c"] },
  habitats: [
    { id: "reed", name: "Golden Papyrus Walk", badge: "🌾", color: "#d8b858", sky: ["#e8e0b8", "#746840"], decor: "garden", desc: "Tall sunlit reed corridors swaying softly over clear mirror water.", showcase: ["sb_slate", "sb_amber", "sb_monarch"] },
    { id: "lotus", name: "Lotus Mirror Pool", badge: "🪷", color: "#f0a0c4", sky: ["#f4d8e8", "#745470"], decor: "reef", desc: "Wide blooming pads where dignified birds bow before greeting friends.", showcase: ["sb_lotus", "sb_pearl", "sb_empress"] },
    { id: "fog", name: "Blue-Mist Boardwalk", badge: "🌫️", color: "#88b4cc", sky: ["#c4dce8", "#4c6c84"], decor: "reef", desc: "Quiet morning wooden piers humming with distant frog chorus.", showcase: ["sb_mist", "sb_cobalt", "sb_sage"] },
    { id: "spire", name: "Starlit Marsh Tower", badge: "✨", color: "#ffd868", sky: ["#161c34", "#323c64"], decor: "night", desc: "The high timber roost reserved for golden monarchs and ultra-rare Chase spirits.", showcase: ["shbl_aurora", "sb_eclipse", "sb_eternal"] },
  ],
  pets: [
    // Common (4) — 30% total (7.5% each)
    ["sb_slate", "Classic Slate Shoebill", "c", "reed", "#6c7c8c", "#d8e0e8", "#e8b858", "Balaeniceps (rex)", "Reed dock · regal crest", "Gives a solemn, wonderfully polite deep bow before accepting treats."],
    ["sb_mist", "Morning Mist Stork", "c", "fog", "#8ca4b8", "#edf4f8", "#d4b468", "Balaeniceps (nebula)", "Fog pier · soft plume", "Stands perfectly still like a carved driftwood statue in the haze."],
    ["sb_pebble", "River-Pebble Chick", "c", "lotus", "#8c8c98", "#eef0f4", "#c8a878", "Balaeniceps (pullus)", "Pad nest · fluffy tuft", "Sports a charming messy feather cowlick right on top of its crown."],
    ["sb_reed", "Papyrus Shade Guard", "c", "reed", "#7c8870", "#e8ece0", "#d4b054", "Balaeniceps (papyrus)", "Tall stalk · olive sheen", "Tucks one long leg gracefully up while watching drifting dragonflies."],

    // Rare (5) — 28% total (5.6% each)
    ["sb_amber", "Golden-Reed Shoebill", "r", "reed", "#c8984c", "#fff4dc", "#7c5424", "Balaeniceps (aureus)", "Sunlit walk · gilt beak", "Its oversized wooden-shoe bill gleams warm honey during sunset."],
    ["sb_lotus", "Lotus-Blush Bowing Bird", "r", "lotus", "#d898b0", "#fff2f6", "#f4c858", "Balaeniceps (lotus)", "Bloom pool · rose rim", "Balances a stray fallen lotus petal neatly on its wide crest."],
    ["sb_cobalt", "Indigo Pier Watcher", "r", "fog", "#4868a4", "#eef4ff", "#ffd068", "Balaeniceps (indicus)", "Blue rail · deep wing", "Gives a cheerful wooden bill-clatter whenever friends walk past."],
    ["sb_pearl", "Cloud-Pearl Aristocrat", "r", "lotus", "#dce4ec", "#ffffff", "#e0a858", "Balaeniceps (margarita)", "Glass pad · silver coat", "Refuses to step into puddles without politely inspecting the reflection."],
    ["sb_copper", "Copper-Marsh Sentinel", "r", "reed", "#b46c44", "#fae8dc", "#f0c858", "Balaeniceps (cuprum)", "Boardwalk · bronze tint", "Shimmers like hammered tea-kettle copper under lantern glow."],

    // Epic (6) — 27% total (4.5% each)
    ["shb_jade", "Jade-Reed Sovereign", "e", "fog", "#3c846c", "#e8faf2", "#f4d058", "Balaeniceps (nephrites)", "Moss bridge · gem wing", "Quiet emerald plumes flutter softly whenever the evening breeze turns."],
    ["sb_obsidian", "Midnight Clatter King", "e", "spire", "#2c3448", "#e8ecf8", "#ffd458", "Balaeniceps (noctis)", "Tower rail · gold eyes", "Rules the moonlit boardwalk with dramatic slow-motion bows."],
    ["sb_sakura", "Sakura-Pond Herald", "e", "lotus", "#f0b4cc", "#fff6fa", "#d84888", "Balaeniceps (sakura)", "Spring pad · pink bill", "Tosses a tiny shower of floating blossoms every time it nods."],
    ["sb_opal", "Opal-Fog Shoebill", "e", "fog", "#a8d8ec", "#ffffff", "#e898e0", "Balaeniceps (opalus)", "Mist arch · prism coat", "Changes softly from glacier blue to lilac haze as morning clears."],
    ["sb_sage", "Brass-Spectacle Sage", "e", "fog", "#587078", "#eef4f4", "#f0c048", "Balaeniceps (sapiens)", "Study pier · gilt rim", "Looks endlessly wise perched quietly beside stacked marsh journals."],
    ["sb_lacquer", "Vermilion Shrine Stork", "e", "reed", "#9c3434", "#ffecec", "#ffd468", "Balaeniceps (urushi)", "Torii dock · scarlet", "Wears lacquered temple-red wingtips framed in bright gold."],

    // Legendary (5) — 14.95% total (2.99% each)
    ["sb_monarch", "Gilded Papyrus Monarch", "l", "reed", "#d89c2c", "#fff8dc", "#ff7838", "Balaeniceps (monarcha)", "Grand dock · gold crest", "Every bow sends warm golden reed-sparks swirling across the pond."],
    ["sb_empress", "Imperial Lotus Empress", "l", "lotus", "#e084ac", "#fff4f8", "#ffd858", "Balaeniceps (imperialis)", "Lotus altar · halo bill", "Float-steps across blooming pads without rippling a single petal."],
    ["shbl_aurora", "Aurora Marsh Sovereign", "l", "spire", "#48c8c8", "#f0fffc", "#b878ff", "Balaeniceps (aurora)", "Spire peak · silk plume", "Ribbons of northern light drift gently above its royal crown tuft."],
    ["sb_starlight", "Starlit Reed Oracle", "l", "spire", "#384898", "#eef4ff", "#ffe068", "Balaeniceps (astrum)", "Night deck · star eyes", "Reads constellations mirrored in the still midnight marsh below."],
    ["sb_kintsugi", "Kintsugi Porcelain King", "l", "lotus", "#f0ece4", "#ffffff", "#f0b42c", "Balaeniceps (kintsugi)", "Shrine pad · gold seams", "Ivory ceramic plumage veined elegantly with molten marsh gold."],

    // Ultra-Rare Chase (4) — 0.05% total (0.0125% = 1 in 8,000 EACH!)
    ["sb_eclipse", "Eclipse Crown Shoebill", "chase", "spire", "#1c1824", "#fff0dc", "#ffae38", "Balaeniceps (eclipsis)", "Ultra Chase · 1 in 8,000", "Obsidian royal wings encircled by a blazing golden solar ring."],
    ["sb_cosmos", "Constellation High-King", "chase", "spire", "#242c68", "#eef4ff", "#ffd858", "Balaeniceps (cosmos)", "Ultra Chase · 1 in 8,000", "Tiny orbiting stars sparkle around its dignified bowed head."],
    ["sb_prism", "Prism Mist Sovereign", "chase", "spire", "#68f0e8", "#ffffff", "#ff68c8", "Balaeniceps (prisma)", "Ultra Chase · 1 in 8,000", "Turns morning marsh fog into shimmering pastel rainbow curtains."],
    ["sb_eternal", "Eternal Shoebill Deity", "chase", "spire", "#fff8fc", "#ffffff", "#ffd258", "Balaeniceps (aeternus)", "Ultra Chase · 1 in 8,000", "The mythic guardian of Misty Marsh — serene, towering, immortal."],
  ],
  behaviours: {
    sb_slate: ["Polite bow", "Clatter!", "Gives a wonderfully dignified deep bow and claps its bill twice."],
    sb_amber: ["Reed pose", "Gleam!", "Freezes proudly like a golden statue while reeds sway around it."],
    sb_lotus: ["Petal salute", "Dip~", "Dips its wide beak gently to float a pink lotus blossom your way."],
    sb_monarch: ["Royal clatter", "Bravo!", "Announces your arrival with three crisp golden bill chimes."],
    sb_eclipse: ["Corona bow", "Radiant!", "Unfurls dark majestic wings ringed in living amber light."],
    sb_eternal: ["Marsh blessing", "Peace!", "Calms the whole sanctuary beneath a shower of golden feathers."],
  },
  treat: { name: "Toss a gleaming silver minnow", icon: "🐟", line: "The shoebill bows deeply and places a reed-stamped token on the dock:" },
  game: { name: "Reed Snap", icon: "🌾", blurb: "Step across 4 misty docks catching minnows (🐟 +1) and golden lotus (✨ +3), dodging snapping twigs (🪵)!", unit: "fish", freeAt: 20, pay: 1 },
  ambassadors: ["sb_slate", "sb_amber", "sb_lotus", "sb_monarch", "sb_eclipse", "sb_eternal"],
};
