// Blue Hour Observatory — Listening Lenses, Star Almanacs & Unnamed Stars Book Realm
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const BLUE_LOOK = (c, a, h = "#162040") => ({ c, a, st: 5, sk: 2, h, e: "#113", f: "robe" });

function domeArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#243462"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#0e1630"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#142044";
  g.beginPath(); g.arc(x + w / 2, top + 2, w / 2 + 4, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe08a"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#9fe0ff"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(10,16,38,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#c8e6ff"; g.fillText(b.name, x + w / 2, top + 5);
}

export const BLUEHOUR = {
  title: "Blue Hour Observatory",
  series: "blue-hour-observatory",
  start: ["bho_terrace", 18, 22],
  respawn: ["bho_lensroom", 9, 8],
  building: domeArt,
  deathWord: "Starlight drifted out of focus",
  endStory: "orig-blue-hour-observatory-9",
  doneGoal: "The listening lenses align cleanly with twilight and the Unnamed Star enters the Almanac.",
  deathBy: npc("bho_death", "Director Astrid-Blue", 0, 0, "", [], { look: BLUE_LOOK("#243462", "#ffd878") }),
  deathLine: (n, t) => `${t} Observation log #${n + 1}. Wait until dusk softens before unlocking the equatorial mirror.`,
  intro: "Cobalt-slate domes rotate silently beneath twilight clouds while listening lenses catch meteors humming past rooftops.",
  ending: "You focus the seventh lens onto the horizon between blue hour and first starlight. An unnamed speck replies once in warm silver, and the Almanac turns its blank page.",
  scenes: {
    bho_terrace: {
      name: "Blue Hour Observatory · Twilight Terrace",
      w: 36,
      h: 26,
      base: "stone",
      bg: "#080f22",
      tint: "rgba(110,160,255,.1)",
      monster: "follower",
      hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A Twilight Stray Meteor-Wisp sweeps across your lens cap.",
      r: [
        [2, 13, 32, 3, "road"],
        [8, 9, 2, 6, "path"],
        [17, 9, 3, 15, "path"],
        [26, 9, 2, 6, "path"],
        [8, 15, 2, 5, "path"],
        [26, 15, 2, 5, "path"],
      ],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Listening Lens", to: "bho_lensroom", c: "#243462", roof: "#142044" },
        { x: 15, y: 4, w: 8, h: 5, name: "Constellation Vault", to: "bho_almanac", c: "#342a58", roof: "#1b1436" },
        { x: 24, y: 4, w: 8, h: 5, name: "Sky's Back Room", to: "bho_backroom", c: "#20405a", roof: "#102234" },
        { x: 5, y: 18, w: 8, h: 5, name: "Rooftop Meteor", to: "bho_meteor_deck", c: "#3c3252", roof: "#1c162e" },
        { x: 23, y: 18, w: 9, h: 5, name: "Moon Dial Dome", to: "bho_moondial", c: "#1d385c", roof: "#0e1d36" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["lampost", 32, 12], ["bench", 18, 16]],
      npcs: [
        npc("bho_watcher_soren", "Observer Orin-Blue", 17, 14, "orig-blue-hour-observatory", [
          "One star missed Tuesday's chart by four minutes. Step inside the Listening Lens room to fetch your brass glaive.",
        ], { look: BLUE_LOOK("#243462", "#c8e6ff") }),
      ],
      doors: [],
    },
    bho_lensroom: {
      name: "The Listening Lens · Acoustic Brass Mirror",
      room: 1,
      w: 18,
      h: 10,
      base: "wood",
      bg: "#0e162e",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["cabinet", 14, 2], ["bench", 4, 7]],
      npcs: [
        npc("bho_grinder_clara", "Lens-Grinder Clara", 7, 4, "orig-blue-hour-observatory-2", [
          "Keep this Blue Hour Lens Glaive steady—polished crown glass turns faint star whispers sharp enough to cleave fog.",
        ], { giveWeapon: "bluehour_lens_glaive", look: BLUE_LOOK("#344a7a", "#ffd878") }),
      ],
      doors: [],
    },
    bho_almanac: {
      name: "Constellation Keeper's Almanac Room",
      room: 1,
      w: 17,
      h: 10,
      base: "carpet",
      bg: "#120e24",
      props: [["shelf", 3, 2], ["shelf", 13, 2], ["table", 8, 3]],
      npcs: [
        npc("bho_keeper_almanac", "Star Keeper Helena", 8, 5, "orig-blue-hour-observatory-5", [
          "Half our constellations only show up during the twenty blue minutes before real night starts.",
        ], { look: BLUE_LOOK("#342a58", "#e8d8ff") }),
      ],
      doors: [],
    },
    bho_backroom: {
      name: "The Sky's Back Room · Unmounted Plates",
      room: 1,
      w: 17,
      h: 10,
      base: "stone",
      bg: "#0a1622",
      props: [["cabinet", 3, 2], ["cabinet", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("bho_clerk_ivo", "Plate Clerk Ivo", 8, 5, "orig-blue-hour-observatory-4", [
          "Unused Orion stars lean against the broom closet until astronomers finish naming the bright ones.",
        ], { look: BLUE_LOOK("#20405a", "#bfe8ff") }),
      ],
      doors: [],
    },
    bho_meteor_deck: {
      name: "Rooftop Meteor · Borrowed Telescope Platform",
      room: 1,
      w: 17,
      h: 10,
      base: "glass",
      bg: "#101426",
      props: [["lampost", 3, 2], ["lampost", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("bho_guest_nadia", "Astronomer Mara-Lens", 8, 5, "orig-blue-hour-observatory-7", [
          "We lent the pocket telescope to a rooftop cat last autumn; it returned two shooting stars wrapped in foil.",
        ], { look: BLUE_LOOK("#3c3252", "#ffd8f0") }),
      ],
      doors: [],
    },
    bho_moondial: {
      name: "Moon Dial Dome · Unnamed Star Meridian",
      room: 1,
      w: 19,
      h: 11,
      base: "stone",
      bg: "#070c1c",
      tint: "rgba(150,200,255,.11)",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("bho_boss_npc", "The Unnamed Star's Shadow", 9, 4, "orig-blue-hour-observatory-8", [
          "A spinning cobalt astrolabe eclipse orbiting the center gnomon of the Moon Dial Dome.",
        ], { art: "monument", verb: "Align", boss: "bluehour_eclipse_boss" }),
        npc("bho_finale_astrid", "Director Astrid-Blue (Gallery)", 14, 6, "orig-blue-hour-observatory-9", [
          "Mark the final degree once the eclipse ring unlocks cleanly.",
        ], { look: BLUE_LOOK("#243462", "#ffd878") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "bho_q1", title: "Blue Hour Lens", who: "bho_watcher_soren", goal: "Meet Observer Orin-Blue on the Twilight Terrace.", say: "Visit Lens-Grinder Clara in Listening Lens first for your crystal-edged glaive.", btn: "Log twilight", story: "orig-blue-hour-observatory" },
    { id: "bho_q2", title: "Constellation Pages", who: "bho_keeper_almanac", goal: "Check the Star Almanac with Star Keeper Helena.", say: "Inspect the Sky's Back Room before checking the Rooftop Meteor deck.", btn: "Verify chart", story: "orig-blue-hour-observatory-3" },
    { id: "bho_q3", title: "Borrowed Telescope", who: "bho_guest_nadia", goal: "Calibrate the Rooftop Meteor glass with Astronomer Mara-Lens.", say: "Step into the Moon Dial Dome south to focus the Unnamed Star.", btn: "Aim dome", story: "orig-blue-hour-observatory-6" },
    { id: "bho_q4", title: "The Unnamed Star", who: "bho_boss_npc", goal: "Align the Unnamed Star's Shadow inside Moon Dial Dome.", say: "Complete the equinox dial and welcome the Unnamed Star home.", btn: "Log star", story: "orig-blue-hour-observatory-9" },
  ],
  relics: [
    { id: "r_bho_glass", s: "bho_terrace", x: 18, y: 12, name: "Cobalt Filter Pane", text: "Turns noon sunlight into gentle 6:15 p.m. twilight.", story: "orig-blue-hour-observatory" },
    { id: "r_bho_earhorn", s: "bho_lensroom", x: 12, y: 6, name: "Brass Star-Listening Horn", text: "Captures faint meteor hums across three valleys.", story: "orig-blue-hour-observatory-2" },
    { id: "r_bho_almanac", s: "bho_almanac", x: 12, y: 6, name: "Page Zero of Star Almanac", text: "Reserved exclusively for dim stars nobody bothered to name.", story: "orig-blue-hour-observatory-5" },
    { id: "r_bho_plate4", s: "bho_backroom", x: 12, y: 6, name: "Unexposed Glass Negative", text: "Holds yesterday's sunset upside down in silver salt.", story: "orig-blue-hour-observatory-4" },
    { id: "r_bho_foilstar", s: "bho_meteor_deck", x: 12, y: 6, name: "Foil-Wrapped Micrometeor", text: "Warm as a freshly baked chestnut.", story: "orig-blue-hour-observatory-6" },
    { id: "r_bho_gnomon", s: "bho_moondial", x: 13, y: 4, name: "Silver Moon-Dial Needle", text: "Casts crisp shadows only under half-moonlight.", story: "orig-blue-hour-observatory-9" },
  ],
};
