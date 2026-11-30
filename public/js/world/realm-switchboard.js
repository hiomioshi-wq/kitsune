// The Midnight Switchboard: after 1:00 a.m., disconnected copper lines still ring on Board 4.
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const SWITCHBOARD = {
  title: "The Midnight Switchboard",
  series: "midnight-switchboard",
  rpgKind: "delve",
  start: ["ms_stairs", 9, 10],
  respawn: ["ms_stairs", 9, 10],
  deathWord: "Calls dropped",
  endStory: "ms-ep02",
  doneGoal: "Trunk 19 goes quiet on Board 4, and Nora answers the morning shift on time.",
  deathBy: npc("ms_norad", "Nora", "Nora", 0, 0),
  deathLine: (n, t) => `${t} Nora pulls the copper plug on Board 4 and brings you back to the fourth-floor landing. That's ${n} dropped calls.`,
  intro: "After 1:00 a.m. on the fourth floor of the old exchange, disconnected copper lines still ring—connecting to Platform Zero and twenty minutes into the future.",
  ending: "The backward rotary dial stops at zero. Nora unplugs Trunk 19, and the morning sun hits the copper jacks.",
  scenes: {
    ms_stairs: {
      name: "Exchange Stairwell · 1:00 a.m.", room: 1, w: 19, h: 12, base: "stone", bg: "#0c0e14", tint: "rgba(255,154,58,.06)",
      props: [["lampost", 4, 2], ["lampost", 14, 2], ["bench", 9, 8]],
      npcs: [npc("ms_payphone", null, "Ringing Payphone", 9, 5, "ms-ep01", [
        "*Click-hum.* A disconnected line from Platform Zero is ringing four floors up.",
      ], { art: "lampost" })],
      doors: [{ x: 9, y: 0, to: "ms_board4", tx: 9, ty: 10, label: "Enter Board 4" }],
    },
    ms_board4: {
      name: "Board 4", room: 1, w: 19, h: 12, base: "wood", bg: "#141018", tint: "rgba(255,180,90,.09)",
      props: [["table", 9, 3], ["shelf", 3, 1], ["shelf", 15, 1], ["clock", 14, 8]],
      npcs: [
        npc("ms_nora", "Nora", "Nora", 7, 5, "ms-ep01", [
          "Every red lamp on Board 4 is supposed to be dead copper. Yet Platform Zero keeps calling at 1:00 a.m.",
          "Trunk 19 goes straight down into the flooded cellar—and at 2:14 a.m., it plays my own voice twenty minutes ahead.",
        ]),
        npc("ms_pzero", "Haru", "Platform Zero Voice", 12, 5, "ms-ep01", [
          "*Static over copper:* 'The half-moon train is on the track. Are you patching us through?'",
        ]),
        npc("ms_jack800", null, "Jack 800-0000", 15, 6, "ms-ep12", [
          "*Blinks once at 5:15 a.m.—slow and polite.* A new brass jack at the far right end of the upstairs pegboard.",
        ], { art: "clock", verb: "Patch" }),
      ],
      doors: [
        { x: 9, y: 11, to: "ms_stairs", tx: 9, ty: 1, label: "Down to the Exchange Stairwell" },
        { x: 0, y: 6, to: "ms_breakroom", tx: 17, ty: 5, label: "West to Night Operator's Breakroom" },
        { x: 18, y: 6, to: "ms_b2", tx: 1, ty: 5, label: "East to Basement B2 (1974 Hold Queue)" },
        { x: 9, y: 0, to: "ms_cellar", tx: 10, ty: 10, label: "Down to Trunk 19 Cellar" },
      ],
    },
    ms_b2: {
      name: "Basement B2 · 1974 Hold Queue", room: 1, w: 19, h: 11, base: "stone", bg: "#0a0e16", tint: "rgba(127,208,255,.09)",
      props: [["shelf", 3, 1], ["shelf", 15, 1], ["lampost", 9, 3], ["bench", 5, 8]],
      npcs: [
        npc("ms_wetcoat", null, "Wet-Coat Operator", 6, 5, "ms-ep06", ["Extension zero. I kept Basement B2 running for forty-eight years—here's the 1978 directory."], { look: { c: "#2b3848", a: "#9fe0ff", st: 5, sk: 1, h: "#4a4a52", e: "#222", f: "coat" } }),
        npc("ms_jack104", null, "Jack 104 · Springfield Trunk", 13, 5, "ms-ep04", ["Four hundred cords still plugged into a 1974 hold queue, and sixteen lamps lighting up at once."], { art: "lampost", verb: "Patch" }),
        npc("ms_valleyphone", null, "1961 Flooded Valley Payphone", 9, 8, "ms-ep10", ["At 5:58 a.m., all three payphones from the drowned valley below the reservoir ring at once—and finally settle to a clean dial tone."], { art: "bench", verb: "Answer" }),
      ],
      doors: [{ x: 0, y: 5, to: "ms_board4", tx: 17, ty: 6, label: "Back up to Board 4" }],
    },
    ms_breakroom: {
      name: "Night Operator's Breakroom", room: 1, w: 19, h: 11, base: "wood", bg: "#16141a", tint: "rgba(127,208,255,.07)",
      monster: "mini", hounds: [[5, 5], [13, 5]], houndLine: "A loose copper line sparked across the linoleum.",
      props: [["table", 9, 4], ["sofa", 4, 2], ["clock", 14, 2]],
      npcs: [npc("ms_supervisor", "Nora", "Night Logbook", 9, 6, "ms-ep02", [
        "Written in Nora's handwriting, dated twenty minutes from now: 'Take the Copper Patch-Cord before going into the cellar.'",
      ], { giveWeapon: "copperplug" })],
      doors: [{ x: 18, y: 5, to: "ms_board4", tx: 1, ty: 6, label: "Back to Board 4" }],
    },
    ms_cellar: {
      name: "Trunk 19 · Flooded Cellar", room: 1, w: 21, h: 12, base: "stone", bg: "#080c14", tint: "rgba(255,138,58,.11)",
      props: [["lampost", 4, 2], ["lampost", 16, 2], ["kilnring", 10, 3]],
      npcs: [npc("ms_boss", null, "The Trunk 19 Echo", 10, 5, "ms-ep02", [], { art: "kilnring", verb: "Unplug", boss: "trunk19_echo" })],
      doors: [{ x: 10, y: 11, to: "ms_board4", tx: 9, ty: 1, label: "Back to Board 4" }],
    },
  },
  quest: [
    { id: "ms_nora", title: "Dead Line", who: "ms_nora", goal: "Speak to Nora at Board 4.", say: "Check the Night Operator's Breakroom west for a Copper Patch-Cord before heading down to Trunk 19.", btn: "Check Breakroom", story: "ms-ep01" },
    { id: "ms_supervisor", title: "2:14 a.m.", who: "ms_supervisor", goal: "Read the Night Logbook in the Breakroom.", say: "Take the Copper Patch-Cord and descend into the Trunk 19 Cellar north of Board 4.", btn: "Take Patch-Cord", story: "ms-ep02" },
  ],
  relics: [
    { id: "ms_cord", s: "ms_board4", x: 14, y: 7, name: "a warm copper patch-cord", text: "Still humming with a call from Platform Zero." },
    { id: "ms_log", s: "ms_stairs", x: 5, y: 8, name: "a 1:00 a.m. shift log", text: "Every line listed as 'disconnected' has a checkmark." },
    { id: "ms_dial", s: "ms_breakroom", x: 14, y: 7, name: "a backward rotary dial", text: "Ticks from nine down to zero." },
    { id: "ms_tag", s: "ms_cellar", x: 15, y: 8, name: "a Trunk 19 brass tag", text: "Warm to the touch even in flooded water." },
    { id: "ms_dir78", s: "ms_b2", x: 14, y: 7, name: "a damp 1978 telephone directory", text: "Handed over by the operator in the wet wool coat at Extension Zero." },
    { id: "ms_payphone_coin", s: "ms_b2", x: 5, y: 7, name: "a 1961 flooded-valley dime", text: "Dropped into a payphone beneath the reservoir, forty-eight years ago." },
  ],
};
