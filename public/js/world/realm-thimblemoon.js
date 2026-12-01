// Thimble Moon · The Seven-Moon Observatory: six silver-tide halls suspended between seven small moons.
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const THIMBLEMOON = {
  title: "Thimble Moon · The Seven-Moon Observatory",
  series: "thimble-moon",
  rpgKind: "delve",
  start: ["tm_pier", 9, 10],
  respawn: ["tm_pier", 9, 10],
  deathWord: "Tides missed",
  endStory: "orig-thimble-moon",
  doneGoal: "All seven thimble-moons chime in silver harmony across the pier.",
  deathBy: npc("tm_maren_d", null, "Maren", 0, 0, null, [], { look: { c: "#2b3b5a", a: "#d8ecff", st: 4, sk: 1, h: "#e8e8e8", e: "#222", f: "coat" } }),
  deathLine: (n, t) => `${t} Maren fishes you off the low-tide pilings with a brass moon-hook. That's ${n} missed tides.`,
  intro: "Six small silver moons orbit above Thimble Pier, towing the tide up into the bell-glass conservatory. Help Glasswright Orin mend the Seventh Thimble.",
  ending: "Seven silver moons settle into steady orbit. Orin hangs the last tide-glass thimble above the causeway, and every bell along the pier rings together.",
  scenes: {
    tm_pier: {
      name: "Thimble Pier · Low Tide",
      room: 1,
      w: 19,
      h: 12,
      base: "wood",
      bg: "#070b14",
      tint: "rgba(160,210,255,.08)",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["bench", 5, 8], ["bench", 13, 8]],
      npcs: [
        npc("tm_maren", null, "Maren", 9, 5, "orig-thimble-moon", [
          "The seventh thimble cracked in November, and now the third and fifth tides keep swapping Tuesday's high-water mark.",
          "Bring Glasswright Orin's Tide-Needle up from the kiln north-east before you cross the Crescent Causeway.",
        ], { look: { c: "#2b3b5a", a: "#d8ecff", st: 4, sk: 1, h: "#e8e8e8", e: "#222", f: "coat" } }),
        npc("tm_bram_boat", null, "Bram the Tide-Caller", 4, 5, "orig-thimble-moon-2", [
          "Half the moon-lanterns down the pier fill up with sea-fog whenever the Seventh Sovereign is restless.",
        ], { look: { c: "#344454", a: "#ffe8b0", st: 6, sk: 2, h: "#8a867c", e: "#222", f: "coat" } }),
      ],
      doors: [
        { x: 9, y: 0, to: "tm_courtyard", tx: 9, ty: 10, label: "Walk to Silver Thimble Courtyard" },
        { x: 18, y: 6, to: "tm_kiln", tx: 1, ty: 5, label: "East into Glasswright's Kiln" },
      ],
    },
    tm_courtyard: {
      name: "Silver Thimble Courtyard",
      room: 1,
      w: 19,
      h: 12,
      base: "stone",
      bg: "#090d1a",
      tint: "rgba(190,220,255,.08)",
      props: [["lampost", 4, 2], ["lampost", 14, 2], ["table", 9, 4], ["bench", 5, 8]],
      npcs: [
        npc("tm_orin", null, "Glasswright Orin", 9, 6, "orig-thimble-moon-3", [
          "I shaped six moons out of harbor glass, but the seventh came straight off a sleeping whale's tide.",
          "Fetch my Tide-Needle from the Glasswright's Kiln and meet the Keeper on Tide-Needle Tower.",
        ], { giveWeapon: "thimble_needle", look: { c: "#4a3860", a: "#bfe6f2", st: 5, sk: 2, h: "#d8d0c0", e: "#222", f: "apron" } }),
      ],
      doors: [
        { x: 9, y: 11, to: "tm_pier", tx: 9, ty: 1, label: "South back to Thimble Pier" },
        { x: 18, y: 6, to: "tm_causeway", tx: 1, ty: 5, label: "East onto The Crescent Causeway" },
        { x: 9, y: 0, to: "tm_tower", tx: 9, ty: 10, label: "Climb to Tide-Needle Tower" },
      ],
    },
    tm_kiln: {
      name: "Glasswright's Kiln",
      room: 1,
      w: 19,
      h: 11,
      base: "kiln",
      bg: "#120c14",
      tint: "rgba(255,170,90,.1)",
      monster: "follower",
      hounds: [[6, 3], [13, 3], [10, 7]],
      houndLine: "A kiln-glass cinder scorched your mittens.",
      props: [["kilnring", 9, 4], ["fire", 4, 2], ["fire", 14, 2], ["table", 9, 7]],
      npcs: [
        npc("tm_apprentice_pip", null, "Apprentice Lira", 4, 6, "orig-thimble-moon-4", [
          "Watch the floor annealers! The glass moths gather whenever all six moons rise over the pier.",
        ], { giveWeapon: "thimble_needle", look: { c: "#3a4f7a", a: "#ffe8b0", st: 3, sk: 1, h: "#6a4528", e: "#222", f: "apron" } }),
      ],
      doors: [{ x: 0, y: 5, to: "tm_pier", tx: 17, ty: 6, label: "West back to Thimble Pier" }],
    },
    tm_causeway: {
      name: "The Crescent Causeway",
      room: 1,
      w: 21,
      h: 11,
      base: "glass",
      bg: "#060b16",
      tint: "rgba(120,190,255,.1)",
      monster: "clump",
      hounds: [[7, 4], [14, 4], [10, 7]],
      houndLine: "A silver spring-tide washed straight over the low stones.",
      props: [["lampost", 3, 2], ["lampost", 17, 2], ["bench", 10, 8]],
      npcs: [
        npc("tm_tide_monk", null, "Causeway Lantern Keeper", 10, 3, "orig-thimble-moon-5", [
          "Don't stare into the seventh reflection—that moon always pulls three waves higher than the rocks.",
        ], { look: { c: "#2b3b5a", a: "#ffe8b0", st: 6, sk: 1, h: "#8a867c", e: "#222", f: "robe" } }),
      ],
      doors: [{ x: 0, y: 5, to: "tm_courtyard", tx: 17, ty: 6, label: "West to Silver Thimble Courtyard" }],
    },
    tm_tower: {
      name: "Tide-Needle Tower",
      room: 1,
      w: 19,
      h: 12,
      base: "stone",
      bg: "#080b18",
      tint: "rgba(180,210,255,.1)",
      props: [["screen", 4, 2], ["screen", 14, 2], ["bench", 4, 8], ["bench", 14, 8]],
      npcs: [
        npc("tm_astrologer", null, "Observatory Keeper Solis", 9, 5, "orig-thimble-moon-6", [
          "The seventh thimble waits through the northern arch. Align its orbit and Saltwick Shore stays gentle all winter.",
        ], { look: { c: "#28345a", a: "#9fe0ff", st: 5, sk: 2, h: "#d8dde8", e: "#222", f: "robe" } }),
      ],
      doors: [
        { x: 9, y: 11, to: "tm_courtyard", tx: 9, ty: 1, label: "Down to Courtyard" },
        { x: 9, y: 0, to: "tm_vault", tx: 10, ty: 10, label: "Into The Seventh Thimble Vault" },
      ],
    },
    tm_vault: {
      name: "The Seventh Thimble Vault",
      room: 1,
      w: 21,
      h: 12,
      base: "gold",
      bg: "#060812",
      tint: "rgba(160,220,255,.13)",
      props: [["kilnring", 10, 4], ["lampost", 4, 2], ["lampost", 16, 2]],
      npcs: [
        npc("tm_boss", null, "The Seventh Thimble Sovereign", 10, 5, "orig-thimble-moon-7", [], { art: "statue", verb: "Face", boss: "thimble_sovereign" }),
      ],
      doors: [{ x: 10, y: 11, to: "tm_tower", tx: 9, ty: 1, label: "Back down to Tide-Needle Tower" }],
    },
  },
  quest: [
    { id: "tm_maren", title: "Low Water on Pier One", who: "tm_maren", goal: "Speak to Maren on Thimble Pier.", say: "Go north into Silver Thimble Courtyard and check on Glasswright Orin.", btn: "Head north", story: "orig-thimble-moon" },
    { id: "tm_orin", title: "The Silver Tide-Needle", who: "tm_orin", goal: "Talk to Glasswright Orin in Silver Thimble Courtyard.", say: "Take this Tide-Needle, check the Crescent Causeway east, then climb Tide-Needle Tower.", btn: "Take Needle", story: "orig-thimble-moon-3" },
    { id: "tm_tide_monk", title: "Six Reflected Moons", who: "tm_tide_monk", goal: "Cross the Crescent Causeway and speak to the Keeper.", say: "Head back west and climb Tide-Needle Tower to meet Observatory Keeper Solis.", btn: "Climb Tower", story: "orig-thimble-moon-5" },
    { id: "tm_astrologer", title: "The Seventh Thimble", who: "tm_astrologer", goal: "Reach Observatory Keeper Solis in Tide-Needle Tower.", say: "Step north into The Seventh Thimble Vault and settle the last silver orbit.", btn: "Face the Sovereign", story: "orig-thimble-moon-7" },
  ],
  relics: [
    { id: "tm_r1", s: "tm_pier", x: 14, y: 8, name: "a Barnacled Tide-Almanac", text: "Six moon phases penciled in silver salt.", story: "orig-thimble-moon" },
    { id: "tm_r2", s: "tm_courtyard", x: 14, y: 8, name: "a Silver Blowpipe", text: "Still warm from shaping the fourth thimble.", story: "orig-thimble-moon-3" },
    { id: "tm_r3", s: "tm_kiln", x: 15, y: 7, name: "a Glass Moth Pin", text: "Spun from cooled kiln silica.", story: "orig-thimble-moon-4" },
    { id: "tm_r4", s: "tm_causeway", x: 16, y: 7, name: "a Crescent Causeway Stone", text: "Rings softly like tuned silver when tapped.", story: "orig-thimble-moon-5" },
    { id: "tm_r5", s: "tm_tower", x: 14, y: 7, name: "a Seven-Lens Sextant", text: "Calibrated for small, stubborn moons.", story: "orig-thimble-moon-6" },
    { id: "tm_r6", s: "tm_vault", x: 16, y: 8, name: "the Seventh Silver Thimble", text: "Now holding Tuesday's tide steady through winter.", story: "orig-thimble-moon-7" },
  ],
};
