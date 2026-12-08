// Little Weather Office — Borrowed Breezes, Snowglobe Forecasts & Unforecast Rainbow Book Realm
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const SKY_LOOK = (c, a, h = "#2a3848") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function officeArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#34546c"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#162434"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#1b2e42";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#9fe8ff"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(12,24,36,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#dff4ff"; g.fillText(b.name, x + w / 2, top + 5);
}

export const WEATHEROFFICE = {
  title: "Little Weather Office",
  series: "little-weather-office",
  start: ["lwo_courtyard", 18, 22],
  respawn: ["lwo_desk", 9, 8],
  building: officeArt,
  deathWord: "Barometer snapped early",
  endStory: "orig-little-weather-office-9",
  doneGoal: "Borrowed breezes return to the Wind Archive and an unforecast rainbow spans the orchard.",
  deathBy: npc("lwo_death", "Chief Forecaster Odo-Minor", 0, 0, "", [], { look: SKY_LOOK("#36566e", "#dff4ff") }),
  deathLine: (n, t) => `${t} Slip #${n + 1}. Keep your thumb off the storm-bell mercury while reading Tuesday's squalls.`,
  intro: "Whitewashed weathervanes spin gently over glass jars holding loaned clouds, orchard frost, and rain checks.",
  ending: "You open the Brass Wind Archive and sign off on Thursday's unforecast rainbow. Soft warm drizzle rinses the salt slate clean.",
  scenes: {
    lwo_courtyard: {
      name: "Little Weather Office · Anemometer Yard",
      w: 36,
      h: 26,
      base: "stone",
      bg: "#0e1a28",
      tint: "rgba(140,210,255,.09)",
      monster: "follower",
      hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "An unscheduled Squall Sprite spins your scarf three times around the weathervane.",
      r: [
        [2, 13, 32, 3, "road"],
        [8, 9, 2, 6, "path"],
        [17, 9, 3, 15, "path"],
        [26, 9, 2, 6, "path"],
        [8, 15, 2, 5, "path"],
        [26, 15, 2, 5, "path"],
      ],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Cloud Loan Counter", to: "lwo_desk", c: "#34546c", roof: "#1b2e42" },
        { x: 15, y: 4, w: 8, h: 5, name: "Orchard Snow Shed", to: "lwo_orchard_snow", c: "#435c6e", roof: "#1d2c38" },
        { x: 24, y: 4, w: 8, h: 5, name: "The Wind Archive", to: "lwo_wind_archive", c: "#2e545c", roof: "#12262a" },
        { x: 5, y: 18, w: 8, h: 5, name: "Forecast Conservatory", to: "lwo_forecast_garden", c: "#3a5c4a", roof: "#182b20" },
        { x: 23, y: 18, w: 9, h: 5, name: "Storm-Bell Tower", to: "lwo_rainbow_tower", c: "#2e3c68", roof: "#141a32" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["lampost", 32, 12], ["bench", 18, 16]],
      npcs: [
        npc("lwo_clerk_bree", "Breeze Clerk Bree", 17, 14, "orig-little-weather-office", [
          "Every cumulus cloud in Tray One is checked out on a two-week library card. Step inside the Cloud Loan Counter first.",
        ], { look: SKY_LOOK("#36566e", "#dff4ff") }),
      ],
      doors: [],
    },
    lwo_desk: {
      name: "Cloud Loan Counter · Borrowed Breezes",
      room: 1,
      w: 18,
      h: 10,
      base: "wood",
      bg: "#121e2c",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["cabinet", 14, 2], ["bench", 4, 7]],
      npcs: [
        npc("lwo_agent_wren", "Archivist Wren-W", 7, 4, "orig-little-weather-office-2", [
          "Carry this weighted Barometer Staff upstairs so runaway tradewinds settle before five.",
        ], { giveWeapon: "weather_barometer_staff", look: SKY_LOOK("#4a586a", "#ffe8b0") }),
      ],
      doors: [],
    },
    lwo_orchard_snow: {
      name: "Orchard Snow Shed · Late Frost Trays",
      room: 1,
      w: 17,
      h: 10,
      base: "frost",
      bg: "#0e1824",
      props: [["shelf", 3, 2], ["shelf", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("lwo_frost_tamsin", "Frost-Teller Tamsin", 8, 4, "orig-little-weather-office-3", [
          "Snow borrowed for April peach blossoms has to be returned in neat blue velvet tins before solstice.",
        ], { look: SKY_LOOK("#4a6684", "#dff4ff") }),
      ],
      doors: [],
    },
    lwo_wind_archive: {
      name: "The Wind Archive · Labelled Breezes",
      room: 1,
      w: 17,
      h: 10,
      base: "lino",
      bg: "#0e1d22",
      props: [["cabinet", 3, 2], ["cabinet", 13, 2], ["table", 8, 3]],
      npcs: [
        npc("lwo_keeper_nils", "Windkeeper Nils", 8, 5, "orig-little-weather-office-5", [
          "Row B holds gentle harbor zephyrs; Row C whistles whenever someone opens the Rain Check drawer.",
        ], { look: SKY_LOOK("#2f585e", "#d8f5f0") }),
      ],
      doors: [],
    },
    lwo_forecast_garden: {
      name: "Forecast Conservatory · Snowglobe Bench",
      room: 1,
      w: 17,
      h: 10,
      base: "lawn",
      bg: "#101e18",
      props: [["tree", 3, 2], ["tree", 13, 2], ["desk", 8, 3], ["bench", 5, 7]],
      npcs: [
        npc("lwo_botanist_mio", "Gardener Mio-Sky", 8, 5, "orig-little-weather-office-7", [
          "Glass snowglobes along the trellis only shake inside out once you write Thursday's rainbow onto the board.",
        ], { look: SKY_LOOK("#3a5c4a", "#d8ffe8") }),
      ],
      doors: [],
    },
    lwo_rainbow_tower: {
      name: "Storm-Bell Tower · Unforecast Zenith",
      room: 1,
      w: 19,
      h: 11,
      base: "stone",
      bg: "#0c1222",
      tint: "rgba(150,210,255,.1)",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("lwo_boss_npc", "The Unforecast Gale", 9, 4, "orig-little-weather-office-8", [
          "A towering barometric whirlwind trailing glass hailstones and overdue cloud library slips.",
        ], { art: "monument", verb: "Calm", boss: "weather_gale_boss" }),
        npc("lwo_finale_iris", "Signaller Odo-West", 14, 6, "orig-little-weather-office-9", [
          "Seven colors arch cleanly over the orchard roof once the barometer clicks home.",
        ], { look: SKY_LOOK("#2e3c68", "#dff4ff") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "lwo_q1", title: "Cloud Library Card", who: "lwo_clerk_bree", goal: "Meet Breeze Clerk Bree in the Anemometer Yard.", say: "Step into the Cloud Loan Counter first so Archivist Wren-W can issue your weighted Barometer Staff.", btn: "Take weather log", story: "orig-little-weather-office" },
    { id: "lwo_q2", title: "Snow for the Orchard", who: "lwo_frost_tamsin", goal: "Check Late Frost Trays with Frost-Teller Tamsin.", say: "Visit Windkeeper Nils inside the Wind Archive before checking the Forecast Conservatory.", btn: "Check frost tin", story: "orig-little-weather-office-4" },
    { id: "lwo_q3", title: "Snowglobe Forecast", who: "lwo_botanist_mio", goal: "Read Thursday's chart in the Forecast Conservatory.", say: "Now climb south to the Storm-Bell Tower and settle the Unforecast Gale.", btn: "Sign chart", story: "orig-little-weather-office-6" },
    { id: "lwo_q4", title: "The Unforecast Rainbow", who: "lwo_boss_npc", goal: "Confront the Unforecast Gale atop Storm-Bell Tower.", say: "Calm the runaway cyclone and open Thursday's rainbow across the courtyard.", btn: "Release rainbow", story: "orig-little-weather-office-9" },
  ],
  relics: [
    { id: "r_lwo_cloudslip", s: "lwo_courtyard", x: 18, y: 12, name: "Overdue Cloud Slip", text: "Stamped CUMULUS #04 · RETURN BY RAINFALL.", story: "orig-little-weather-office" },
    { id: "r_lwo_brassvane", s: "lwo_desk", x: 12, y: 6, name: "Miniature Weathervane", text: "Spins toward whichever window needs an afternoon breeze.", story: "orig-little-weather-office-2" },
    { id: "r_lwo_frostjar", s: "lwo_orchard_snow", x: 12, y: 6, name: "Velvet Frost Tin", text: "Smells faintly of orchard blossoms and January crispness.", story: "orig-little-weather-office-3" },
    { id: "r_lwo_zephyrtag", s: "lwo_wind_archive", x: 12, y: 6, name: "Corked Breeze Bottle", text: "Contains forty seconds of soft harbor mist.", story: "orig-little-weather-office-5" },
    { id: "r_lwo_snowglobe", s: "lwo_forecast_garden", x: 12, y: 6, name: "Tomorrow's Snowglobe", text: "Snows upward gently whenever rain approaches.", story: "orig-little-weather-office-8" },
    { id: "r_lwo_prismbell", s: "lwo_rainbow_tower", x: 13, y: 4, name: "Seven-Color Prism Clapper", text: "Rings once softly whenever clouds part over Hollow Pine.", story: "orig-little-weather-office-9" },
  ],
};
