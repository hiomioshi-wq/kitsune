// Archive of Rain — Unfiled Storms, Glass Jars & Weather Between Pages
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const ARCHIVE_LOOK = (c, a, h = "#1f2a38") => ({ c, a, st: 4, sk: 1, h, e: "#235", f: "coat" });

function rainBuilding(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#263c52"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#0b1420"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#132232";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 8); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#3f2c1f"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#aee6ff"; g.fillRect(x + 12, top + 12, 13, 15); g.fillRect(x + w - 25, top + 12, 13, 15);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(8,14,24,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#d8efff"; g.fillText(b.name, x + w / 2, top + 5);
}

export const ARCHIVERAIN = {
  title: "Archive of Rain",
  series: "archive-of-rain",
  start: ["ar_courtyard", 18, 22],
  respawn: ["ar_unfiled_hall", 9, 8],
  building: rainBuilding,
  deathWord: "Drops misfiled",
  endStory: "orig-archive-of-rain-7",
  doneGoal: "The glass index is dry inside every page margin. Walk the stacks in soft drizzle.",
  deathBy: npc("ar_death", "Curator Pell-Rain", 0, 0, "", [], { look: ARCHIVE_LOOK("#294a66", "#d8f0ff") }),
  deathLine: (n, t) => `${t} Slip #${n + 1}. Shake out your cuffs by the radiator before re-entering the Unfiled Storm stacks.`,
  intro: "Tall slate gables drain steady mist into copper cisterns numbered by century. Every storm the sky forgot gets corked inside the stacks.",
  ending: "You return the Last Empty Jar to the shelf between Chapters Six and Seven. Clean April sun breaks neatly along the folio gutter.",
  scenes: {
    ar_courtyard: {
      name: "Archive Courtyard · Slate Stacks",
      w: 36,
      h: 26,
      base: "stone",
      bg: "#0b131d",
      tint: "rgba(120,190,255,.09)",
      monster: "follower",
      hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A Misfiled Squall Cloud sweeps off the eaves and soaks your coat dry-clean.",
      r: [
        [2, 13, 32, 3, "road"],
        [8, 9, 2, 6, "path"],
        [17, 9, 3, 15, "path"],
        [26, 9, 2, 6, "path"],
        [8, 15, 2, 5, "path"],
        [26, 15, 2, 5, "path"],
      ],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Unfiled Storm Hall", to: "ar_unfiled_hall", c: "#2b4560", roof: "#142334" },
        { x: 15, y: 4, w: 8, h: 5, name: "Dry Page Bindery", to: "ar_dry_bindery", c: "#4e463a", roof: "#27221b" },
        { x: 24, y: 4, w: 8, h: 5, name: "Rainmaker's Index", to: "ar_index_room", c: "#2d4c54", roof: "#14262b" },
        { x: 5, y: 18, w: 8, h: 5, name: "Borrowed Drizzle Loft", to: "ar_drizzle_loft", c: "#34445e", roof: "#182130" },
        { x: 23, y: 18, w: 9, h: 5, name: "Last Empty Jar Vault", to: "ar_jar_vault", c: "#2c3456", roof: "#13172b" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["lampost", 32, 12], ["bench", 18, 16], ["tank", 14, 12]],
      npcs: [
        npc("ar_courtyard_warden", "Archivist Vera-Rain", 17, 14, "orig-archive-of-rain", [
          "Every storm from the past nine winters sits labeled inside the stacks—except the one loose inside the Jar Vault.",
        ], { look: ARCHIVE_LOOK("#284a68", "#dff4ff") }),
      ],
      doors: [],
    },
    ar_unfiled_hall: {
      name: "Unfiled Storm Hall · Cistern Aisle",
      room: 1,
      w: 18,
      h: 10,
      base: "glass",
      bg: "#0e1824",
      props: [["tank", 3, 2], ["tank", 6, 2], ["shelf", 11, 2], ["shelf", 14, 2], ["desk", 9, 5]],
      npcs: [
        npc("ar_storm_clerk", "Indexer Sol", 6, 4, "orig-archive-of-rain", [
          "Keep this brass-tipped umbrella pike—stops stray indoor hailstones right through the binding.",
        ], { giveWeapon: "rain_umbrella_pike", look: ARCHIVE_LOOK("#2f5674", "#e4f6ff") }),
      ],
      doors: [],
    },
    ar_dry_bindery: {
      name: "The Dry Page Bindery",
      room: 1,
      w: 17,
      h: 10,
      base: "wood",
      bg: "#171410",
      props: [["table", 4, 3], ["table", 12, 3], ["printer", 8, 2], ["book", 4, 6]],
      npcs: [
        npc("ar_dry_binder", "Binder Tamsin", 9, 5, "orig-archive-of-rain-2", [
          "Warm cedar boards press damp manuscripts flat in under seven minutes.",
        ], { look: ARCHIVE_LOOK("#5c4a38", "#f8eedc") }),
      ],
      doors: [],
    },
    ar_index_room: {
      name: "The Rainmaker's Index",
      room: 1,
      w: 17,
      h: 10,
      base: "office",
      bg: "#0e171b",
      props: [["cabinet", 3, 2], ["cabinet", 6, 2], ["cabinet", 10, 2], ["cabinet", 13, 2], ["desk", 8, 5]],
      npcs: [
        npc("ar_index_keeper", "Cataloguer Bram", 8, 4, "orig-archive-of-rain-4", [
          "Cross-reference drizzle by barometric pressure, roof pitch, or whose coat stayed damp till noon.",
        ], { look: ARCHIVE_LOOK("#2d525c", "#dcf2f6") }),
      ],
      doors: [],
    },
    ar_drizzle_loft: {
      name: "Borrowed Drizzle Loft",
      room: 1,
      w: 17,
      h: 10,
      base: "carpet",
      bg: "#101622",
      props: [["bench", 4, 3], ["bench", 12, 3], ["plant", 3, 7], ["lampost", 14, 7]],
      npcs: [
        npc("ar_drizzle_guest", "Reader Hana", 8, 4, "orig-archive-of-rain-3", [
          "We only borrowed fifteen minutes of overcast weather so the courtyard garden wouldn't bolt.",
        ], { look: ARCHIVE_LOOK("#3b4f70", "#e6f0ff") }),
      ],
      doors: [],
    },
    ar_jar_vault: {
      name: "Last Empty Jar Vault · Barometric Chamber",
      room: 1,
      w: 19,
      h: 11,
      base: "stone",
      bg: "#0c101d",
      tint: "rgba(130,200,255,.1)",
      props: [["tank", 3, 2], ["tank", 15, 2], ["monument", 4, 7], ["monument", 14, 7]],
      npcs: [
        npc("ar_curator_boss_npc", "The Unfiled Hurricane", 9, 4, "orig-archive-of-rain-6", [
          "A glass hurricane wheeling between numbered cisterns, waiting for an empty label.",
        ], { art: "kilnring", verb: "Face", boss: "rain_curator_boss" }),
        npc("ar_weather_keeper", "Keeper Noa", 14, 6, "orig-archive-of-rain-7", [
          "Seal the cork once the spinning winds calm and read the dry note inside.",
        ], { look: ARCHIVE_LOOK("#2e3c68", "#e8f2ff") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "ar_q1", title: "Cistern Check-In", who: "ar_courtyard_warden", goal: "Speak with Archivist Vera-Rain in the Archive Courtyard.", say: "Step into Unfiled Storm Hall first so Indexer Sol can issue your weather pike.", btn: "Enter the stacks", story: "orig-archive-of-rain" },
    { id: "ar_q2", title: "Umbrella Pike", who: "ar_storm_clerk", goal: "Claim the Brass-Tipped Umbrella Pike in Unfiled Storm Hall.", say: "Dry off your pages at the Dry Page Bindery and check the Rainmaker's Index.", btn: "Take the pike", story: "orig-archive-of-rain-2" },
    { id: "ar_q3", title: "Barometric Filing", who: "ar_index_keeper", goal: "Verify shelf coordinates with Cataloguer Bram in the Rainmaker's Index.", say: "Shelf Six reports an unsealed barometer gale inside the Last Empty Jar Vault.", btn: "Note the shelf", story: "orig-archive-of-rain-4" },
    { id: "ar_q4", title: "Cork the Unfiled Storm", who: "ar_curator_boss_npc", goal: "Face the Unfiled Hurricane inside the Last Empty Jar Vault.", say: "Calm the gale in the chamber and shelve the clean jar between pages.", btn: "Cork the storm", story: "orig-archive-of-rain-7" },
  ],
  relics: [
    { id: "r_ar_brass_funnel", s: "ar_courtyard", x: 18, y: 12, name: "Copper Cistern Funnel", text: "Collects only clean rooftop rainwater.", story: "orig-archive-of-rain" },
    { id: "r_ar_barometer", s: "ar_unfiled_hall", x: 13, y: 6, name: "Hand-Lettered Pocket Barometer", text: "Pointer drifts to CLEAR whenever an archive dispute settles.", story: "orig-archive-of-rain" },
    { id: "r_ar_blotting_sheet", s: "ar_dry_bindery", x: 9, y: 6, name: "Cedar Blotting Leaf", text: "Dries ink and damp memories at equal speed.", story: "orig-archive-of-rain-2" },
    { id: "r_ar_index_card", s: "ar_index_room", x: 12, y: 6, name: "Blue-Lined Storm Call Card", text: "Filed under: APRIL DRIZZLE / RETURN BY THURSDAY.", story: "orig-archive-of-rain-4" },
    { id: "r_ar_rain_stamp", s: "ar_drizzle_loft", x: 8, y: 6, name: "Borrowed Weather Stamp", text: "Leaves a small cloud mark on returned jackets.", story: "orig-archive-of-rain-3" },
    { id: "r_ar_empty_jar", s: "ar_jar_vault", x: 13, y: 4, name: "The Last Empty Jar", text: "Holds clean silence and the faint scent of dry paper.", story: "orig-archive-of-rain-7" },
  ],
};
