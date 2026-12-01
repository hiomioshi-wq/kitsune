// Paper Moon Divers — Origami Bathyspheres, Paper Reef & Wrecked Moon Bell Book Realm
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const DIVE_LOOK = (c, a, h = "#182436") => ({ c, a, st: 4, sk: 2, h, e: "#235", f: "coat" });

function divePavilion(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#264866"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#0b1624"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#13293d";
  g.beginPath(); g.arc(x + w / 2, top + 2, w / 2, Math.PI, 0); g.fill(); g.stroke();
  g.fillStyle = "#5a4224"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#bfe8ff"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(10,18,30,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#dff4ff"; g.fillText(b.name, x + w / 2, top + 5);
}

export const PAPERMOONDIVERS = {
  title: "Paper Moon Divers",
  series: "paper-moon-divers",
  start: ["pmd_jetty", 18, 22],
  respawn: ["pmd_suit_loft", 9, 8],
  building: divePavilion,
  deathWord: "Tethers parted",
  endStory: "orig-paper-moon-divers-6",
  doneGoal: "Waterproof paper lanterns bob calmly across the Paper Reef. Walk any pier.",
  deathBy: npc("pmd_death", "Diver-Captain Lio", 0, 0, "", [], { look: DIVE_LOOK("#285074", "#d8f4ff") }),
  deathLine: (n, t) => `${t} Resurfaced #${n + 1}. Check the wax seams on your suit before dropping past Fathom Four again.`,
  intro: "Folding divers sew waterproof vellum helmets coated in beeswax to walk safely beneath submerged paper lanterns.",
  ending: "You hook the Moon-Bell Buoy line to the far pier cleat. Paper carp glitter peacefully beneath calm crescent swell.",
  scenes: {
    pmd_jetty: {
      name: "Paper Moon Jetty · Crescent Quay",
      w: 36,
      h: 26,
      base: "stone",
      bg: "#0a121d",
      tint: "rgba(130,205,255,.08)",
      monster: "follower",
      hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A Origami Barbel drifts up from the kelp dock and snips your brass air-hose clean.",
      r: [
        [2, 13, 32, 3, "road"],
        [8, 9, 2, 6, "path"],
        [17, 9, 3, 15, "path"],
        [26, 9, 2, 6, "path"],
        [8, 15, 2, 5, "path"],
        [26, 15, 2, 5, "path"],
      ],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Waxed Suit Loft", to: "pmd_suit_loft", c: "#2c5070", roof: "#142738" },
        { x: 15, y: 4, w: 8, h: 5, name: "Origami Helmet Dock", to: "pmd_helmet_dock", c: "#434c66", roof: "#1e2230" },
        { x: 24, y: 4, w: 8, h: 5, name: "Coral Trench Lock", to: "pmd_coral_trench", c: "#2f545e", roof: "#14272c" },
        { x: 5, y: 18, w: 8, h: 5, name: "Paper Reef Conservatory", to: "pmd_paper_reef", c: "#4e3e5e", roof: "#261d2e" },
        { x: 23, y: 18, w: 9, h: 5, name: "Moon Bell Wreck Vault", to: "pmd_moon_bell_wreck", c: "#343666", roof: "#181a34" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["lampost", 32, 12], ["canoe", 3, 21], ["tank", 14, 12]],
      npcs: [
        npc("pmd_lio", "Diver-Captain Lio", 17, 14, "orig-paper-moon-divers", [
          "Nobody sinks if their origami folds hold three coats of beeswax. Grab a reef harpoon inside the Suit Loft before walking down to the Wreck.",
        ], { look: DIVE_LOOK("#285074", "#d8f4ff") }),
      ],
      doors: [],
    },
    pmd_suit_loft: {
      name: "Waxed Suit Loft · Sewing Tables",
      room: 1,
      w: 18,
      h: 10,
      base: "wood",
      bg: "#111722",
      props: [["desk", 4, 2], ["table", 11, 5], ["rack", 14, 2], ["lampost", 3, 7]],
      npcs: [
        npc("pmd_tailor_sue", "Outfitter Suki", 7, 4, "orig-paper-moon-divers-2", [
          "Keep this tempered reed-harpoon clipped beside your compass—works underwater just as neatly as on wet timber.",
        ], { giveWeapon: "papermoon_harpoon", look: DIVE_LOOK("#365678", "#f0f8ff") }),
      ],
      doors: [],
    },
    pmd_helmet_dock: {
      name: "Origami Helmet Dock · Bell Weights",
      room: 1,
      w: 17,
      h: 10,
      base: "stone",
      bg: "#0e141e",
      props: [["tank", 4, 2], ["tank", 12, 2], ["bench", 4, 6], ["bench", 12, 6]],
      npcs: [
        npc("pmd_helmet_smith", "Folder Ken", 8, 4, "orig-paper-moon-divers-3", [
          "Crease the ear vents neatly twice before dipping into hot wax—sound travels clearest through dry parchment.",
        ], { look: DIVE_LOOK("#434e6e", "#e8f2ff") }),
      ],
      doors: [],
    },
    pmd_coral_trench: {
      name: "Coral Trench Lock · Pressure Gate",
      room: 1,
      w: 17,
      h: 10,
      base: "glass",
      bg: "#0b171d",
      props: [["tank", 3, 2], ["tank", 13, 2], ["screen", 8, 2], ["canoe", 4, 7]],
      npcs: [
        npc("pmd_lock_tender", "Lockmaster Bo", 8, 4, "orig-paper-moon-divers-4", [
          "Air pressure balances at twenty paces—listen for origami whales passing overhead.",
        ], { look: DIVE_LOOK("#2f5866", "#d8f8f4") }),
      ],
      doors: [],
    },
    pmd_paper_reef: {
      name: "Paper Reef Conservatory · Folded Bloom",
      room: 1,
      w: 17,
      h: 10,
      base: "carpet",
      bg: "#12101d",
      props: [["plant", 4, 2], ["plant", 12, 2], ["book", 8, 2], ["table", 8, 6]],
      npcs: [
        npc("pmd_botanist", "Reef Botanist Yui", 8, 4, "orig-paper-moon-divers-5", [
          "Folded vellum anemones never wilt while the moon-buoys keep bobbing overhead.",
        ], { look: DIVE_LOOK("#523e68", "#f4e6ff") }),
      ],
      doors: [],
    },
    pmd_moon_bell_wreck: {
      name: "Moon Bell Wreck Vault · Sunken Stern",
      room: 1,
      w: 19,
      h: 11,
      base: "void",
      bg: "#090c18",
      tint: "rgba(130,200,255,.1)",
      props: [["monument", 3, 2], ["monument", 15, 2], ["kilnring", 9, 2], ["canoe", 4, 7]],
      npcs: [
        npc("pmd_boss_npc", "The Origami Reef-Kraken", 9, 4, "orig-paper-moon-divers-5", [
          "Eight long arms of folded blue rice-paper guarding the sunken crescent bell.",
        ], { art: "kilnring", verb: "Face", boss: "papermoon_kraken_boss" }),
        npc("pmd_wreck_captain", "Diver-Captain Lio (Wreck)", 14, 6, "orig-paper-moon-divers-6", [
          "Raise the buoy line gently once its folded tentacles relax.",
        ], { look: DIVE_LOOK("#285074", "#d8f4ff") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "pmd_q1", title: "Wax the Seams", who: "pmd_lio", goal: "Report to Diver-Captain Lio on Paper Moon Jetty.", say: "Visit Outfitter Suki in Waxed Suit Loft for a tempered harpoon before descending through the Trench Lock.", btn: "Enter Suit Loft", story: "orig-paper-moon-divers" },
    { id: "pmd_q2", title: "Reef Harpoon", who: "pmd_tailor_sue", goal: "Claim the tempered harpoon from Outfitter Suki.", say: "Balance your ear vents at the Origami Helmet Dock and inspect the Paper Reef Conservatory.", btn: "Pack harpoon", story: "orig-paper-moon-divers-2" },
    { id: "pmd_q3", title: "Twenty Fathoms Clean", who: "pmd_lock_tender", goal: "Check pressure gauges with Lockmaster Bo in Coral Trench Lock.", say: "Something large wrapped in blue rice-paper is coiled around the Moon Bell Wreck southeast.", btn: "Equalize gauge", story: "orig-paper-moon-divers-4" },
    { id: "pmd_q4", title: "Raise the Moon Bell", who: "pmd_boss_npc", goal: "Face the Origami Reef-Kraken in Moon Bell Wreck Vault.", say: "Calm the folded tentacles and float the sunken crescent buoy cleanly home.", btn: "Calm the reef", story: "orig-paper-moon-divers-6" },
  ],
  relics: [
    { id: "r_pmd_beeswax_cake", s: "pmd_jetty", x: 18, y: 12, name: "Harbor Beeswax Cake", text: "Seals cotton stitching waterproof down to thirty fathoms.", story: "orig-paper-moon-divers" },
    { id: "r_pmd_seam_needle", s: "pmd_suit_loft", x: 12, y: 6, name: "Curved Sail Needle", text: "Threads waxed linen evenly across wet rice-paper hems.", story: "orig-paper-moon-divers-2" },
    { id: "r_pmd_vellum_crest", s: "pmd_helmet_dock", x: 12, y: 6, name: "Origami Helmet Fin", text: "Holds balance upright when currents push sideways.", story: "orig-paper-moon-divers-3" },
    { id: "r_pmd_depth_card", s: "pmd_coral_trench", x: 12, y: 6, name: "Penciled Fathom Slate", text: "Marked: MOON BUOY — TWENTY FEET ABOVE THE KELP BED.", story: "orig-paper-moon-divers-4" },
    { id: "r_pmd_folded_coral", s: "pmd_paper_reef", x: 12, y: 6, name: "Pressed Folded Anemone", text: "Opens pale cyan whenever sea spray touches it.", story: "orig-paper-moon-divers-5" },
    { id: "r_pmd_crescent_bell", s: "pmd_moon_bell_wreck", x: 13, y: 4, name: "Crescent Paper Bell", text: "Chimes gently like dry rain inside submerged lanterns.", story: "orig-paper-moon-divers-6" },
  ],
};
