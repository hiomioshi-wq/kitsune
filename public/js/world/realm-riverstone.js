// Riverstone Post & Ice Rescue — 6 walkable scenes, 6 relics, 4 quests, 1 boss, and 2 weapons.
// Covers orig-riverstone-runners..2, orig-starling-post..2, and orig-midnight-mountain-rescue..2.
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const RS_LOOK = (c, a, h = "#2a2018") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function riverstoneArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#4a4438"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#1c1812"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#2d2820";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#bfe8ff"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(18,16,14,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffe8b0"; g.fillText(b.name, x + w / 2, top + 5);
}

export const RIVERSTONE = {
  title: "Riverstone Post & Summit Rescue",
  series: "riverstone-post",
  start: ["rs_bridge", 19, 22],
  respawn: ["rs_moving_mile", 9, 8],
  building: riverstoneArt,
  deathWord: "Misrouted on a shifting river mile",
  endStory: "orig-midnight-mountain-rescue-2",
  doneGoal: "Trace the moving bridge mile, read the murmuration mail, and answer the Beacon Below the Ice.",
  deathBy: npc("rs_death", "Runner-Captain Gale", 0, 0, "orig-riverstone-runners", [], { look: RS_LOOK("#4a4438", "#ffe8b0") }),
  deathLine: (n, t) => `${t} Dispatch #${n + 1}. Clip your ice-crampons whenever a stone mile begins drifting uphill.`,
  intro: "Shifting stone footbridges carried south past starling roosts up toward midnight glacier beacons under blue snow.",
  ending: "Every wind-carried starling letter settles home; the ice-buried mountain beacon glows bright emerald across Whiteback.",
  scenes: {
    rs_bridge: {
      name: "Riverstone Crossing · Moving Span",
      w: 38, h: 26, base: "stone", bg: "#10141c", tint: "rgba(191,232,255,.08)",
      monster: "follower", hounds: [[11, 13], [27, 13], [14, 19], [24, 19]],
      houndLine: "A cobblestone mile-marker jogged sideways past the riverbank.",
      r: [
        [2, 13, 34, 3, "path"],
        [7, 9, 2, 5, "path"], [18, 9, 3, 15, "path"], [28, 9, 2, 5, "path"],
        [9, 15, 2, 5, "path"], [27, 15, 2, 5, "path"],
      ],
      b: [
        { x: 4, y: 4, w: 7, h: 5, name: "The Mile That Moved", to: "rs_moving_mile", c: "#5a4a36" },
        { x: 15, y: 4, w: 8, h: 5, name: "Starling Murmuration Loft", to: "rs_murmuration_loft", c: "#344662" },
        { x: 26, y: 4, w: 8, h: 5, name: "Letter in the Wind", to: "rs_wind_post", c: "#3c545a" },
        { x: 7, y: 18, w: 7, h: 5, name: "Beacon in the Snow", to: "rs_snow_beacon", c: "#2e4c6e" },
        { x: 25, y: 18, w: 7, h: 5, name: "The Ice-Bound Summit", to: "rs_ice_summit", c: "#1d3254" },
      ],
      props: [["lampost", 4, 12], ["lampost", 16, 12], ["lampost", 22, 12], ["lampost", 34, 12], ["bench", 19, 16]],
      npcs: [
        npc("rs_captain", "Runner Mira-Stone", 19, 14, "orig-riverstone-runners", [
          "Milepost Seven walked half a league upstream overnight—step north to The Mile That Moved for your post staff.",
        ], { look: RS_LOOK("#5a4a36", "#ffe8b0") }),
      ],
      doors: [],
    },
    rs_moving_mile: {
      name: "The Moving Mile Station",
      room: 1, w: 18, h: 10, base: "wood", bg: "#141218",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["lampost", 14, 2]],
      npcs: [
        npc("rs_dispatcher", "Dispatcher Bram-Mile", 6, 5, "orig-riverstone-runners", [
          "Carry this Starling Courier Staff—keeps your footing true even when riverbridges change counties.",
        ], { giveWeapon: "rs_starling_staff", look: RS_LOOK("#5a4a36", "#ffe8b0") }),
        npc("rs_surveyor", "Surveyor Lin-Mile", 12, 5, "orig-riverstone-runners-2", [
          "Every missing milepost still remembers its bridge abutments if you hum river-chimes aloud.",
        ], { look: RS_LOOK("#5a4a36", "#bfe8ff") }),
      ],
      doors: [],
    },
    rs_murmuration_loft: {
      name: "Starling Post · Murmuration Loft",
      room: 1, w: 17, h: 10, base: "carpet", bg: "#101624",
      props: [["table", 8, 3], ["lampost", 3, 2], ["lampost", 13, 2]],
      npcs: [
        npc("rs_birdkeeper", "Scribe Tessa-Flock", 8, 5, "orig-starling-post", [
          "Look closely at dusk bird-clouds—six hundred starlings spell clear postal directions for shy neighbors.",
        ], { look: RS_LOOK("#344662", "#ffe8b0") }),
      ],
      doors: [],
    },
    rs_wind_post: {
      name: "Letter in the Wind Pavilion",
      room: 1, w: 17, h: 10, base: "stone", bg: "#121a20",
      props: [["bench", 4, 5], ["bench", 12, 5], ["lampost", 8, 2]],
      npcs: [
        npc("rs_wind_clerk", "Postal Ranger Ren-Wind", 8, 5, "orig-starling-post-2", [
          "An envelope thrown off West Peak always lands safely at the right kitchen sill three miles down.",
        ], { look: RS_LOOK("#3c545a", "#d8f5ff") }),
      ],
      doors: [],
    },
    rs_snow_beacon: {
      name: "Midnight Rescue · Beacon in the Snow",
      room: 1, w: 18, h: 10, base: "white", bg: "#0c1828",
      props: [["cabinet", 3, 2], ["lampost", 14, 2], ["monument", 9, 2]],
      npcs: [
        npc("rs_rescuer", "Lead Climber Fenn-Snow", 7, 5, "orig-midnight-mountain-rescue", [
          "Clip our Rescue Ice-Axe before heading east—buried blizzard beacons still answer flares below ten feet of crust.",
        ], { giveWeapon: "rs_rescue_iceaxe", look: RS_LOOK("#2e4c6e", "#9fe8ff") }),
      ],
      doors: [],
    },
    rs_ice_summit: {
      name: "Beacon Below the Ice · Summit Hearth",
      room: 1, w: 19, h: 11, base: "marble", bg: "#081020",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("rs_boss_npc", "The Sub-Glacier Rescue Sentinel", 9, 4, "orig-midnight-mountain-rescue-2", [
          "A towering frost-clad alpine guardian ringing submerged glacier rescue chimes at three beats a minute.",
        ], { art: "monument", verb: "Sound Flare", boss: "rs_ice_beacon_warden" }),
        npc("rs_end_mira", "Mira-Summit", 14, 6, "orig-midnight-mountain-rescue-2", [
          "The deep ice beacon burns warm jade clear across every shifting crossing below.",
        ], { look: RS_LOOK("#1d3254", "#9fe8ff") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "rs_q1", title: "Track the Moving Mile", who: "rs_captain", goal: "Meet Runner Mira at Riverstone Crossing.", say: "Step north to The Mile That Moved for the Starling Staff and read the flock cipher.", btn: "Pace crossing", story: "orig-riverstone-runners" },
    { id: "rs_q2", title: "Post in the Murmuration", who: "rs_birdkeeper", goal: "Visit Starling Murmuration Loft.", say: "Check Letter in the Wind northeast, then head down toward Beacon in the Snow.", btn: "Read sky-post", story: "orig-starling-post" },
    { id: "rs_q3", title: "Equipment for the Drift", who: "rs_rescuer", goal: "Claim the Rescue Ice-Axe at Beacon in the Snow.", say: "Ascend east toward The Ice-Bound Summit with dry flares.", btn: "Chip frost", story: "orig-midnight-mountain-rescue" },
    { id: "rs_q4", title: "Beacon Below the Ice", who: "rs_boss_npc", goal: "Answer The Sub-Glacier Rescue Sentinel on The Ice-Bound Summit.", say: "Answer the submerged chime steadily so lost climbers trace warm amber home.", btn: "Light flare", story: "orig-midnight-mountain-rescue-2" },
  ],
  relics: [
    { id: "r_rs_mile", s: "rs_bridge", x: 19, y: 12, name: "Pocket Brass Milepost", text: "Always ticks softly when footpaths shift.", story: "orig-riverstone-runners" },
    { id: "r_rs_shoe", s: "rs_moving_mile", x: 12, y: 6, name: "Riverstone Crampon", text: "Grips both wet alder planks and blue glacier glass.", story: "orig-riverstone-runners-2" },
    { id: "r_rs_quill", s: "rs_murmuration_loft", x: 12, y: 6, name: "Starling Wing Badge", text: "Hums in chorus whenever six birds bank west.", story: "orig-starling-post" },
    { id: "r_rs_stamp", s: "rs_wind_post", x: 12, y: 6, name: "Updraft Cancellation Ink", text: "Smells crisp as October cedar pine.", story: "orig-starling-post-2" },
    { id: "r_rs_flare", s: "rs_snow_beacon", x: 12, y: 6, name: "Stormproof Foxfire Flare", text: "Stays lit beneath blue summit snowdrifts.", story: "orig-midnight-mountain-rescue" },
    { id: "r_rs_compass", s: "rs_ice_summit", x: 13, y: 4, name: "Glacier Rescue Bell", text: "Rings steady clarity down every alpine pass.", story: "orig-midnight-mountain-rescue-2" },
  ],
};
