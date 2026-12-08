// Undertone Stage & Bakery — 6 walkable scenes, 6 relics, 4 quests, 2 bosses, and 2 weapons.
// Covers orig-undertone-manga-1..3, orig-paper-dragon-post-7, orig-saltwind-kitchen-7, and orig-midnight-bakery-7.
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const UT_LOOK = (c, a, h = "#28142c") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function stageArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#4e224c"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#1c0a20"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#2d1230";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#ff9fd8"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(22,8,24,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffd0f0"; g.fillText(b.name, x + w / 2, top + 5);
}

export const UNDERTONE = {
  title: "Undertone Soundstage & Oven",
  series: "undertone-stage",
  start: ["ut_studio", 19, 22],
  respawn: ["ut_monitor_room", 9, 8],
  building: stageArt,
  deathWord: "Caught on hot feedback mic five",
  endStory: "orig-undertone-manga-3",
  doneGoal: "Balance the borrowed harmony booth, warm the Moonrise Oven, and ground the Fifth Mic Phantom.",
  deathBy: npc("ut_death", "Monitor Engineer Kade", 0, 0, "orig-undertone-manga-1", [], { look: UT_LOOK("#4e224c", "#ff9fd8") }),
  deathLine: (n, t) => `${t} Take #${n + 1}. Keep monitor channels below feedback threshold when crossing stage right.`,
  intro: "A late-night velvet soundstage sharing a brick back-alley with floating dragon mail, moon menus, and two-door ovens.",
  ending: "Channel Five hums crystal clear through Stage Left while hot crumb moons cool cleanly along the harbor rack.",
  scenes: {
    ut_studio: {
      name: "Undertone Lane · Soundstage Courtyard",
      w: 38, h: 26, base: "stone", bg: "#140a18", tint: "rgba(255,159,216,.08)",
      monster: "follower", hounds: [[11, 13], [27, 13], [14, 19], [24, 19]],
      houndLine: "An uncoiled microphone cable whipped out from Stage Door B.",
      r: [
        [2, 13, 34, 3, "path"],
        [7, 9, 2, 5, "path"], [18, 9, 3, 15, "path"], [28, 9, 2, 5, "path"],
        [9, 15, 2, 5, "path"], [27, 15, 2, 5, "path"],
      ],
      b: [
        { x: 4, y: 4, w: 7, h: 5, name: "The Quiet Monitor Room", to: "ut_monitor_room", c: "#4e224c" },
        { x: 15, y: 4, w: 8, h: 5, name: "Borrowed Harmony Booth", to: "ut_harmony_booth", c: "#3a245e" },
        { x: 26, y: 4, w: 8, h: 5, name: "Floating Letter & Moon Galley", to: "ut_floating_post", c: "#284c68" },
        { x: 7, y: 18, w: 7, h: 5, name: "The Oven with Two Doors", to: "ut_moonrise_oven", c: "#6a3420" },
        { x: 25, y: 18, w: 7, h: 5, name: "Channel Five Main Stage", to: "ut_fifth_stage", c: "#3c1432" },
      ],
      props: [["lampost", 4, 12], ["lampost", 16, 12], ["lampost", 22, 12], ["lampost", 34, 12], ["bench", 19, 16]],
      npcs: [
        npc("ut_host", "Vocalist Mei-Undertone", 19, 14, "orig-undertone-manga-1", [
          "The Fifth Mic started harmonizing before anyone plugged in—visit The Quiet Monitor Room first.",
        ], { look: UT_LOOK("#4e224c", "#ffd0f0") }),
      ],
      doors: [],
    },
    ut_monitor_room: {
      name: "Quiet Monitor Room · Desk 5",
      room: 1, w: 18, h: 10, base: "wood", bg: "#180e20",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["lampost", 14, 2]],
      npcs: [
        npc("ut_engineer", "Soundman Kai-Monitor", 7, 5, "orig-undertone-manga-1", [
          "Take our Shielded Fifth Mic Rod—it grounds phantom static cleanly without clipping vocal reverb.",
        ], { giveWeapon: "ut_fifth_mic_rod", look: UT_LOOK("#4e224c", "#ffe8b0") }),
      ],
      doors: [],
    },
    ut_harmony_booth: {
      name: "The Borrowed Harmony Booth",
      room: 1, w: 17, h: 10, base: "carpet", bg: "#141028",
      props: [["table", 8, 3], ["bench", 4, 6], ["lampost", 13, 2]],
      npcs: [
        npc("ut_chorus", "Mixer Hana-Booth", 8, 5, "orig-undertone-manga-2", [
          "Two voices recorded three streets apart fit this chord cleanly whenever Harbor Fog blows over brass rails.",
        ], { look: UT_LOOK("#3a245e", "#d8c8ff") }),
      ],
      doors: [],
    },
    ut_floating_post: {
      name: "Floating Letter & Moon Menu Parlor",
      room: 1, w: 18, h: 10, base: "marble", bg: "#0e1a28",
      props: [["table", 8, 3], ["cabinet", 3, 2], ["cabinet", 14, 2]],
      npcs: [
        npc("ut_dragon_clerk", "Courier Pip-Float", 6, 5, "orig-paper-dragon-post-7", [
          "Every paper envelope carried off the balcony floated dry until it met harbor tide light.",
        ], { look: UT_LOOK("#284c68", "#ffe08a") }),
        npc("ut_moon_chef", "Chef Toma-Moon", 12, 5, "orig-saltwind-kitchen-7", [
          "For late stage crews we plate silver kelpbuns strictly after the second moon clears the pier.",
        ], { look: UT_LOOK("#284c68", "#bfe8ff") }),
      ],
      doors: [],
    },
    ut_moonrise_oven: {
      name: "Midnight Bakery · Two-Door Oven",
      room: 1, w: 18, h: 10, base: "stone", bg: "#1e100c",
      props: [["lampost", 3, 2], ["lampost", 14, 2], ["table", 8, 3]],
      npcs: [
        npc("ut_baker_boss", "The Two-Door Oven Ghost", 6, 4, "orig-midnight-bakery-7", [
          "A crackling sourdough phantom guarding loaves baked simultaneously yesterday and midnight.",
        ], { art: "monument", verb: "Pull Loaves", boss: "ut_crumb_moon_baker" }),
        npc("ut_baker_helper", "Pastrycook Lin-Oven", 12, 5, "orig-midnight-bakery-7", [
          "Carry our Moonrise Cedar Peel—pulls red-hot hearth bread cleanly through both oven doors.",
        ], { giveWeapon: "ut_moonrise_peel", look: UT_LOOK("#6a3420", "#ffc470") }),
      ],
      doors: [],
    },
    ut_fifth_stage: {
      name: "Channel Five Main Stage",
      room: 1, w: 19, h: 11, base: "marble", bg: "#160814",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("ut_boss_npc", "The Fifth Microphone Phantom", 9, 4, "orig-undertone-manga-3", [
          "An electric brass condenser singing unattended fifth harmonies across velvet stage curtains.",
        ], { art: "monument", verb: "Fade Up", boss: "ut_fifth_mic_phantom" }),
        npc("ut_end_mei", "Mei-Mainstage", 14, 6, "orig-undertone-manga-3", [
          "Warm amber stage lights settle calmly over crisp guitars and buttered midnight crust.",
        ], { look: UT_LOOK("#3c1432", "#ffd0f0") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "ut_q1", title: "Balance Desk Five", who: "ut_host", goal: "Meet Vocalist Mei in Soundstage Courtyard.", say: "Grab the Fifth Mic Rod in The Quiet Monitor Room and visit Borrowed Harmony Booth.", btn: "Cue track", story: "orig-undertone-manga-1" },
    { id: "ut_q2", title: "Midnight Menu & Post", who: "ut_dragon_clerk", goal: "Visit Floating Letter & Moon Galley northeast.", say: "Speak with Courier Pip and Chef Toma, then check The Oven with Two Doors southwest.", btn: "Plate harmony", story: "orig-paper-dragon-post-7" },
    { id: "ut_q3", title: "Two-Door Loaf", who: "ut_baker_boss", goal: "Face The Two-Door Oven Ghost in Midnight Bakery.", say: "Grab the Moonrise Peel and step onto Channel Five Main Stage east.", btn: "Turn damper", story: "orig-midnight-bakery-7" },
    { id: "ut_q4", title: "The Fifth Harmony", who: "ut_boss_npc", goal: "Settle The Fifth Microphone Phantom on Channel Five.", say: "Pull channel five smoothly into harmony with the rest of Undertone Lane.", btn: "Drop fader", story: "orig-undertone-manga-3" },
  ],
  relics: [
    { id: "r_ut_jack", s: "ut_studio", x: 19, y: 12, name: "Copper Phantom Plug", text: "Rings softly whenever five singers share one bar.", story: "orig-undertone-manga-1" },
    { id: "r_ut_tape", s: "ut_harmony_booth", x: 12, y: 6, name: "Borrowed Harmony Reel", text: "Plays dry ocean acoustics under quiet rainy guitars.", story: "orig-undertone-manga-2" },
    { id: "r_ut_post", s: "ut_floating_post", x: 12, y: 6, name: "Waterproof Dragon Stamp", text: "Floated six leagues before opening dry at dusk.", story: "orig-paper-dragon-post-7" },
    { id: "r_ut_menu", s: "ut_floating_post", x: 6, y: 7, name: "Moon Tasting Card", text: "Printed exclusively on silver kelp vellum.", story: "orig-saltwind-kitchen-7" },
    { id: "r_ut_crumb", s: "ut_moonrise_oven", x: 12, y: 6, name: "Two-Door Crust Seal", text: "Still warm from midnight baking hours.", story: "orig-midnight-bakery-7" },
    { id: "r_ut_cap", s: "ut_fifth_stage", x: 13, y: 4, name: "Fifth Condenser Screen", text: "Keeps every velvet stage whisper crisp and balanced.", story: "orig-undertone-manga-3" },
  ],
};
